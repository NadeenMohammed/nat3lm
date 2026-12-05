import crypto from 'crypto';
import { prisma } from '../config/prisma.js';

export type PaymentProviderName = 'PAYMOB' | 'FAWRY' | 'SANDBOX';

export interface PaymentIntentResult {
  provider: PaymentProviderName;
  providerPaymentId: string;
  checkoutUrl: string;
  referenceNumber?: string;
  testMode: boolean;
}

export interface PaymentGatewayAdapter {
  provider: PaymentProviderName;
  isConfigured(): boolean;
  createPaymentIntent(params: {
    orderId: string;
    orderNumber: string;
    amount: number;
    currency: string;
    customerEmail: string;
  }): Promise<PaymentIntentResult>;
  verifyWebhookSignature(rawBody: string, signatureHeader: string | undefined): boolean;
}

class PaymobAdapter implements PaymentGatewayAdapter {
  provider: PaymentProviderName = 'PAYMOB';

  isConfigured(): boolean {
    return Boolean(process.env.PAYMOB_API_KEY && process.env.PAYMOB_HMAC_SECRET);
  }

  async createPaymentIntent(params: {
    orderId: string;
    orderNumber: string;
    amount: number;
    currency: string;
    customerEmail: string;
  }): Promise<PaymentIntentResult> {
    const testMode = !this.isConfigured();
    const providerPaymentId = `pmob_${params.orderNumber}_${Date.now()}`;
    return {
      provider: 'PAYMOB',
      providerPaymentId,
      checkoutUrl: `/checkout?order=${params.orderNumber}&provider=paymob&testMode=${testMode}`,
      testMode,
    };
  }

  verifyWebhookSignature(rawBody: string, signatureHeader: string | undefined): boolean {
    const secret = process.env.PAYMOB_HMAC_SECRET;
    if (!secret) return false;
    if (!signatureHeader) return false;
    const expected = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader));
  }
}

class FawryAdapter implements PaymentGatewayAdapter {
  provider: PaymentProviderName = 'FAWRY';

  isConfigured(): boolean {
    return Boolean(process.env.FAWRY_MERCHANT_CODE && process.env.FAWRY_SECURITY_KEY);
  }

  async createPaymentIntent(params: {
    orderId: string;
    orderNumber: string;
    amount: number;
    currency: string;
    customerEmail: string;
  }): Promise<PaymentIntentResult> {
    const testMode = !this.isConfigured();
    const providerPaymentId = `fwry_${params.orderNumber}_${Date.now()}`;
    const referenceNumber = `9${String(Date.now()).slice(-9)}`;
    return {
      provider: 'FAWRY',
      providerPaymentId,
      checkoutUrl: `/checkout?order=${params.orderNumber}&provider=fawry&ref=${referenceNumber}&testMode=${testMode}`,
      referenceNumber,
      testMode,
    };
  }

  verifyWebhookSignature(rawBody: string, signatureHeader: string | undefined): boolean {
    const secret = process.env.FAWRY_SECURITY_KEY;
    if (!secret || !signatureHeader) return false;
    const expected = crypto.createHash('sha256').update(rawBody + secret).digest('hex');
    return expected === signatureHeader;
  }
}

export function getPaymentAdapter(provider: PaymentProviderName): PaymentGatewayAdapter {
  if (provider === 'FAWRY') return new FawryAdapter();
  return new PaymobAdapter();
}

/**
 * Idempotent server-side payment completion:
 * Ensures duplicate webhooks never activate duplicate entitlements or ledger credits.
 */
export async function finalizeOrderPayment(params: {
  orderId: string;
  provider: PaymentProviderName;
  providerPaymentId: string;
  amount: number;
  currency: string;
  rawPayload?: Record<string, unknown>;
}) {
  return prisma.$transaction(async (tx) => {
    const existingPayment = await tx.payment.findUnique({
      where: { providerPaymentId: params.providerPaymentId },
    });

    if (existingPayment?.status === 'PAID') {
      return { alreadyProcessed: true, payment: existingPayment };
    }

    const order = await tx.order.findUnique({
      where: { id: params.orderId },
      include: { items: { include: { course: true } } },
    });
    if (!order) throw new Error('Order not found');

    const payment = existingPayment
      ? await tx.payment.update({
          where: { id: existingPayment.id },
          data: { status: 'PAID', rawWebhookPayload: (params.rawPayload ?? {}) as any },
        })
      : await tx.payment.create({
          data: {
            orderId: order.id,
            userId: order.userId,
            provider: params.provider,
            providerPaymentId: params.providerPaymentId,
            amount: params.amount,
            currency: params.currency,
            status: 'PAID',
            rawWebhookPayload: (params.rawPayload ?? {}) as any,
          },
        });

    await tx.order.update({
      where: { id: order.id },
      data: { status: 'PAID' },
    });

    for (const item of order.items) {
      if (item.courseId && item.course) {
        await tx.enrollment.upsert({
          where: { userId_courseId: { userId: order.userId, courseId: item.courseId } },
          create: { userId: order.userId, courseId: item.courseId },
          update: {},
        });

        await tx.entitlement.create({
          data: {
            userId: order.userId,
            courseId: item.courseId,
            academyId: item.course.academyId,
            status: 'ACTIVE',
          },
        });

        if (item.course.academyId) {
          const platformFee = Math.round(item.unitPrice * 0.2 * 100) / 100;
          const netAmount = Math.round((item.unitPrice - platformFee) * 100) / 100;
          await tx.teacherShare.create({
            data: {
              academyId: item.course.academyId,
              orderId: order.id,
              grossAmount: item.unitPrice,
              platformFee,
              netAmount,
              status: 'PENDING',
            },
          });
          await tx.ledgerEntry.create({
            data: {
              academyId: item.course.academyId,
              orderId: order.id,
              type: 'CREDIT',
              amount: netAmount,
              currency: params.currency,
              description: `Course sale settlement for order ${order.orderNumber}`,
            },
          });
        }
      }
    }

    return { alreadyProcessed: false, payment };
  });
}
