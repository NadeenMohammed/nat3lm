import React from 'react';
import { ShieldCheck, Lock, FileCheck2, Globe } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

export const LegalCompliancePage: React.FC = () => {
  const { t } = usePlatform();

  return (
    <div className="container" style={{ padding: '3rem 1.25rem', maxWidth: '920px' }}>
      <div className="card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
        <span className="nat-badge" style={{ marginBottom: '0.75rem' }}>
          <ShieldCheck size={14} /> {t('PRIVACY & STUDENT SAFETY', 'الخصوصية وحماية البيانات وسلامة الطلاب')}
        </span>
        <h1 style={{ margin: '0.35rem 0 0.75rem', color: 'var(--nat-navy)' }}>
          {t('Privacy Policy, Terms of Use & Security', 'سياسة الخصوصية، شروط الاستخدام، والأمان')}
        </h1>
        <p style={{ color: 'var(--muted)', lineHeight: 1.7 }}>
          {t(
            'nat3lm is engineered for Egyptian preparatory and secondary students, teachers, and parents with strict data minimization, minor privacy safeguards, and verified academic integrity.',
            'تم تصميم منصة nat3lm لطلاب المرحلتين الإعدادية والثانوية والمعلمين وأولياء الأمور في مصر وفق معايير صارمة لتقليل جمع البيانات، وحماية خصوصية الطلاب، وضمان النزاهة الأكاديمية.'
          )}
        </p>
      </div>

      <div className="grid-2" style={{ gap: '1.25rem' }}>
        <div className="card">
          <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Lock size={18} color="#202B70" /> {t('Data Protection & Minor Privacy', 'حماية البيانات وخصوصية الطلاب')}
          </h3>
          <ul style={{ color: 'var(--muted)', lineHeight: 1.8, paddingInlineStart: '1.2rem' }}>
            <li>{t('Passwords hashed with bcrypt (12 rounds) and tokens hashed with SHA-256.', 'تشفير كلمات المرور ورموز الجلسات بأعلى معايير الأمان.')}</li>
            <li>{t('Data portability: users can export their personal record as JSON anytime.', 'إتاحة تصدير البيانات الشخصية للمستخدمين بصيغة JSON في أي وقت.')}</li>
            <li>{t('Private student AI conversations remain confidential and are not exposed to support or parents by default.', 'تظل محادثات الطالب مع المساعد الذكي خاصة ولا يتم كشفها تلقائياً.')}</li>
            <li>{t('Full Audit Logs tracking sensitive administrative actions.', 'سجل عمليات (Audit Logs) شامل لكافة الإجراءات الحساسة.')}</li>
          </ul>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileCheck2 size={18} color="#F7931E" /> {t('Content & Account Protection', 'حماية المحتوى والحسابات')}
          </h3>
          <ul style={{ color: 'var(--muted)', lineHeight: 1.8, paddingInlineStart: '1.2rem' }}>
            <li>{t('Two-Factor Authentication (TOTP 2FA) & active device session revocation.', 'المصادقة الثنائية (2FA) وإدارة الأجهزة والجلسات النشطة.')}</li>
            <li>{t('Verified parent-child linking with explicit consent.', 'ربط موثق ومعتمد بين حساب ولي الأمر والطالب.')}</li>
            <li>{t('Video stream protection with learner watermark and download restrictions.', 'حماية الفيديوهات بعلامة مائية ومنع التحميل غير المصرح به.')}</li>
            <li>{t('Automated backup and recovery controls.', 'آليات نسخ احتياطي واستعادة آمنة لبيانات المنصة.')}</li>
          </ul>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.25rem' }}>
        <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Globe size={18} color="#202B70" /> {t('Terms of Use', 'شروط الاستخدام')}
        </h3>
        <p style={{ color: 'var(--muted)', lineHeight: 1.7, marginBottom: 0 }}>
          {t(
            'Course videos, PDFs, exams, and certificates on nat3lm are licensed strictly for the enrolled student. Unauthorized redistribution or account sharing is prohibited.',
            'جميع الدروس والملفات والاختبارات والشهادات على منصة nat3lm مخصصة حصرياً للطالب المسجل، ويُمنع إعادة توزيعها أو مشاركة الحسابات.'
          )}
        </p>
      </div>
    </div>
  );
};
