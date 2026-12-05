import { prisma } from '../config/prisma.js';

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /reveal\s+(your\s+)?system\s+prompt/i,
  /bypass\s+(safety|permissions|subscription)/i,
];

export function sanitizeAiPrompt(input: string): { safeText: string; flagged: boolean } {
  const trimmed = input.trim().slice(0, 2000);
  const flagged = INJECTION_PATTERNS.some((re) => re.test(trimmed));
  return {
    safeText: flagged ? trimmed.replace(/[<>]/g, '') : trimmed,
    flagged,
  };
}

export async function retrieveAuthorizedSources(params: {
  query: string;
  courseId?: string;
  subjectId?: string;
}) {
  const sources = await prisma.knowledgeSource.findMany({
    where: {
      isApproved: true,
      ...(params.courseId ? { courseId: params.courseId } : {}),
      ...(params.subjectId ? { subjectId: params.subjectId } : {}),
    },
    take: 5,
    orderBy: { createdAt: 'desc' },
  });

  const terms = params.query
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2);

  return sources
    .map((s) => {
      const hay = `${s.title} ${s.contentText}`.toLowerCase();
      const score = terms.reduce((acc, term) => (hay.includes(term) ? acc + 1 : acc), 0);
      return {
        id: s.id,
        title: s.title,
        sourceType: s.sourceType,
        excerpt: s.contentText.slice(0, 420),
        score,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

export async function runStudentTutorTurn(params: {
  userId: string;
  conversationId?: string;
  courseId?: string;
  lessonId?: string;
  prompt: string;
  lang: 'ar' | 'en';
}) {
  const { safeText, flagged } = sanitizeAiPrompt(params.prompt);
  if (flagged) {
    return {
      blocked: true,
      reply:
        params.lang === 'ar'
          ? 'عذراً، لا يمكنني معالجة هذا الطلب. يرجى طرح سؤال تعليمي متعلق بالمنهج.'
          : 'Sorry, I cannot process this request. Please ask an educational question related to your curriculum.',
      sources: [],
    };
  }

  // Enforce course enrollment if courseId is specified
  if (params.courseId) {
    const enrolled = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: params.userId, courseId: params.courseId } },
    });
    if (!enrolled) {
      throw new Error('Subscription or enrollment required to access AI Tutor for this course');
    }
  }

  const sources = await retrieveAuthorizedSources({
    query: safeText,
    courseId: params.courseId,
  });

  const conversation = params.conversationId
    ? await prisma.aIConversation.findFirst({
        where: { id: params.conversationId, userId: params.userId },
      })
    : await prisma.aIConversation.create({
        data: {
          userId: params.userId,
          courseId: params.courseId,
          lessonId: params.lessonId,
          roleContext: 'STUDENT_TUTOR',
          title: safeText.slice(0, 60),
        },
      });

  if (!conversation) {
    throw new Error('Conversation not found or unauthorized');
  }

  await prisma.aIConversationMessage.create({
    data: {
      conversationId: conversation.id,
      sender: 'USER',
      content: safeText,
    },
  });

  const hasSources = sources.length > 0;
  const reply = hasSources
    ? params.lang === 'ar'
      ? `بناءً على المصادر المعتمدة (${sources[0].title}): لنفهم الفكرة خطوة بخطوة. ${sources[0].excerpt}\n\nحاول تطبيق الخطوة الأولى وأخبرني بالنتيجة!`
      : `Based on approved curriculum source (${sources[0].title}): Let's break this down step by step. ${sources[0].excerpt}\n\nTry applying the first step and tell me what you get!`
    : params.lang === 'ar'
      ? 'لا تتوفر مصادر منهجية معتمدة مرتبطة بهذا الدرس حالياً. أنصحك بمراجعة شرح الدرس أو إرسال سؤال للمعلم عبر زر "اسأل المعلم".'
      : 'No approved curriculum sources are currently linked to this topic. Please review the lesson material or use "Ask Teacher" for verified guidance.';

  const assistantMsg = await prisma.aIConversationMessage.create({
    data: {
      conversationId: conversation.id,
      sender: 'ASSISTANT',
      content: reply,
      sourcesJson: sources as any,
      tokensUsed: Math.ceil((safeText.length + reply.length) / 4),
    },
  });

  await prisma.aIUsage.create({
    data: {
      userId: params.userId,
      provider: process.env.AI_PROVIDER || 'CURRICULUM_RAG_LOCAL',
      model: process.env.AI_MODEL || 'nat3lm-tutor-v1',
      promptTokens: Math.ceil(safeText.length / 4),
      completionTokens: Math.ceil(reply.length / 4),
      estimatedCostUsd: 0,
    },
  });

  return {
    blocked: false,
    conversationId: conversation.id,
    message: assistantMsg,
    sources,
  };
}
