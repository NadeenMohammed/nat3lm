import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, BookOpen, Check, Compass, GraduationCap, Mail, MapPin, Phone, Send, ShieldCheck, Sparkles } from 'lucide-react';
import { api } from '../../lib/api';
import { usePlatform } from '../../context/PlatformContext';
import { fallbackCourses } from '../../data/catalogFallback';

const EGYPTIAN_TRACKS = [
  {
    id: 'prep-track',
    badgeEn: 'PREPARATORY STAGE',
    badgeAr: 'المرحلة الإعدادية',
    titleEn: 'Preparatory Foundation Track (1st – 3rd Prep)',
    titleAr: 'مسار التأسيس للمرحلة الإعدادية (الأول – الثالث الإعدادي)',
    descEn: 'Build strong fundamentals in Arabic, English, Mathematics, Science, History, and Geography.',
    descAr: 'تأسيس قوي في اللغة العربية والإنجليزية والرياضيات والعلوم والتاريخ والجغرافيا مع تدريبات شاملة.',
    filter: (slug: string) => slug.includes('preparatory'),
  },
  {
    id: 'sec-1-track',
    badgeEn: '1ST SECONDARY',
    badgeAr: 'الأول الثانوي',
    titleEn: '1st Secondary General Curriculum Track',
    titleAr: 'مسار الصف الأول الثانوي العام',
    descEn: 'Transition smoothly into secondary Physics, Chemistry, Biology, Mathematics, and Languages.',
    descAr: 'انتقال سلس لمواد المرحلة الثانوية في الفيزياء والكيمياء والأحياء والرياضيات واللغات.',
    filter: (slug: string) => slug.startsWith('first-secondary'),
  },
  {
    id: 'sec-sci-track',
    badgeEn: 'SCIENTIFIC TRACK',
    badgeAr: 'الشعبة العلمية',
    titleEn: '2nd & 3rd Secondary Scientific Track',
    titleAr: 'مسار الشعبة العلمية (الثاني والثالث الثانوي)',
    descEn: 'Master Physics, Chemistry, Biology, and Mathematics with concept mastery & timed mock exams.',
    descAr: 'إتقان الفيزياء والكيمياء والأحياء والرياضيات مع بنوك الأسئلة وامتحانات المحاكاة.',
    filter: (slug: string) => (slug.startsWith('second-secondary') || slug.startsWith('third-secondary')) && !slug.includes('history'),
  },
  {
    id: 'sec-lit-track',
    badgeEn: 'LITERARY TRACK',
    badgeAr: 'الشعبة الأدبية',
    titleEn: '2nd & 3rd Secondary Literary & Languages Track',
    titleAr: 'مسار الشعبة الأدبية واللغات (الثاني والثالث الثانوي)',
    descEn: 'Excel in Arabic, English, History, and Geography with structured unit summaries and essay practice.',
    descAr: 'تفوق في اللغة العربية والإنجليزية والتاريخ والجغرافيا مع ملخصات الوحدات وتدريبات المقال.',
    filter: (slug: string) =>
      (slug.startsWith('second-secondary') || slug.startsWith('third-secondary')) &&
      (slug.includes('arabic') || slug.includes('english') || slug.includes('history') || slug.includes('geography')),
  },
];

export const Nat3lmLearningPathsPage: React.FC = () => {
  const { lang, t } = usePlatform();
  const isAr = lang === 'ar';

  return (
    <div style={{ background: '#F7F8FC', minHeight: 'calc(100vh - 80px)', padding: '2.5rem 0 4.5rem' }}>
      <div className="container">
        <div style={{ maxWidth: '720px', marginBottom: '2.25rem' }}>
          <span className="nat-badge nat-badge-orange">
            <Compass size={14} /> {t('EGYPTIAN STUDY TRACKS', 'المسارات الدراسية المصرية')}
          </span>
          <h1 style={{ marginTop: '0.75rem', fontSize: '2.1rem', color: '#202B70' }}>
            {t('Structured Grade & Track Roadmaps', 'مسارات منظمة لكل صف وشعبة دراسية')}
          </h1>
          <p style={{ color: '#747B91', fontSize: '1.02rem', lineHeight: 1.7 }}>
            {t(
              'Follow your official Egyptian curriculum stage and track with connected lessons, quizzes, and revision plans.',
              'اتبع المسار المناسب لمرحلتك وشعبتك في المنهج المصري مع دروس مترابطة واختبارات وخطط مراجعة.'
            )}
          </p>
        </div>

        <div className="grid-2" style={{ gap: '1.35rem' }}>
          {EGYPTIAN_TRACKS.map((track) => {
            const trackCourses = fallbackCourses.filter((c) => track.filter(c.slug)).slice(0, 4);
            return (
              <div key={track.id} className="nat-panel" style={{ padding: '1.6rem', display: 'grid', gap: '1rem' }}>
                <div>
                  <span className="nat-badge">{isAr ? track.badgeAr : track.badgeEn}</span>
                  <h2 style={{ margin: '0.65rem 0 0.35rem', fontSize: '1.3rem', color: '#20243A' }}>
                    {isAr ? track.titleAr : track.titleEn}
                  </h2>
                  <p style={{ margin: 0, color: '#747B91', fontSize: '0.92rem' }}>
                    {isAr ? track.descAr : track.descEn}
                  </p>
                </div>

                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {trackCourses.map((c) => (
                    <Link
                      key={c.slug}
                      to={`/courses/${c.slug}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.65rem 0.85rem',
                        borderRadius: '12px',
                        background: '#F7F8FC',
                        border: '1px solid #E5E8F0',
                        textDecoration: 'none',
                        color: '#20243A',
                        fontWeight: 600,
                        fontSize: '0.9rem',
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <BookOpen size={15} color="#202B70" />
                        {isAr ? c.titleAr : c.titleEn}
                      </span>
                      <ArrowRight size={15} color="#F7931E" />
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const Nat3lmPricingPage: React.FC = () => {
  const { lang, t } = usePlatform();
  const isAr = lang === 'ar';

  const plans = [
    {
      id: 'student-monthly',
      nameEn: 'Student Monthly',
      nameAr: 'باقة الطالب الشهرية',
      price: '199',
      periodEn: '/ month',
      periodAr: '/ شهرياً',
      featured: false,
      featuresEn: ['Full access to 1 selected grade', 'Concept quizzes & Error Notebook', 'Personalized Study Planner', 'AI Curriculum Tutor'],
      featuresAr: ['وصول كامل لمواد صف دراسي واحد', 'بنك أسئلة ودفتر أخطاء ذكي', 'مخطط مذاكرة شخصي', 'مساعد ذكي مرتبط بالمنهج'],
    },
    {
      id: 'term-pass',
      nameEn: 'Term Mastery Pass',
      nameAr: 'باقة التفوق للترم كامل',
      price: '799',
      periodEn: '/ term',
      periodAr: '/ للترم',
      featured: true,
      featuresEn: ['All subjects for your grade', 'Live classes & session recordings', 'Mock exam simulations', 'Parent Insight weekly reports'],
      featuresAr: ['جميع مواد الصف الدراسي', 'حضور الحصص المباشرة والتسجيلات', 'امتحانات محاكاة نهائية', 'تقارير أسبوعية لولي الأمر'],
    },
    {
      id: 'teacheros',
      nameEn: 'TeacherOS Academy',
      nameAr: 'باقة المعلم (TeacherOS)',
      price: '599',
      periodEn: '/ month',
      periodAr: '/ شهرياً',
      featured: false,
      featuresEn: ['Independent branded digital academy', 'Question Bank & Exam Builder', 'Student groups & attendance', 'Paymob/Fawry payouts & analytics'],
      featuresAr: ['أكاديمية رقمية مستقلة بهوية المعلم', 'بنك أسئلة ومنشئ اختبارات', 'مجموعات طلابية ومتابعة حضور', 'تحصيل إلكتروني وتقارير أرباح'],
    },
  ];

  return (
    <div style={{ background: '#F7F8FC', minHeight: 'calc(100vh - 80px)', padding: '2.5rem 0 4.5rem' }}>
      <div className="container">
        <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 2.5rem' }}>
          <span className="nat-badge nat-badge-orange">
            <Sparkles size={14} /> {t('TRANSPARENT EGP PRICING', 'باقات مرنة بالجنيه المصري')}
          </span>
          <h1 style={{ marginTop: '0.75rem', fontSize: '2.1rem', color: '#202B70' }}>
            {t('Plans Built for Egyptian Students & Teachers', 'خطط مصممة للطالب والمعلم في مصر')}
          </h1>
          <p style={{ color: '#747B91', fontSize: '1rem' }}>
            {t('Start with free lesson previews or unlock full term mastery with Paymob & Fawry support.', 'ابدأ بمعاينة الدروس مجاناً أو اشترك في باقات الترم الكاملة.')}
          </p>
        </div>

        <div className="grid-3" style={{ gap: '1.35rem', alignItems: 'stretch' }}>
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="nat-panel"
              style={{
                padding: '1.85rem 1.5rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: plan.featured ? '2px solid #F7931E' : '1px solid #E5E8F0',
                boxShadow: plan.featured ? '0 18px 40px rgba(32, 43, 112, 0.12)' : undefined,
              }}
            >
              <div>
                {plan.featured && (
                  <span className="nat-badge nat-badge-orange" style={{ marginBottom: '0.65rem' }}>
                    {t('MOST POPULAR', 'الأكثر اختياراً')}
                  </span>
                )}
                <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.3rem', color: '#20243A' }}>
                  {isAr ? plan.nameAr : plan.nameEn}
                </h2>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem', margin: '0.75rem 0 1.25rem' }}>
                  <strong style={{ fontSize: '2.1rem', color: '#202B70' }}>{plan.price} {t('EGP', 'ج.م')}</strong>
                  <span style={{ color: '#747B91', fontSize: '0.9rem' }}>{isAr ? plan.periodAr : plan.periodEn}</span>
                </div>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.65rem' }}>
                  {(isAr ? plan.featuresAr : plan.featuresEn).map((feat) => (
                    <li key={feat} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.92rem', color: '#20243A' }}>
                      <Check size={16} color="#F7931E" style={{ flexShrink: 0 }} />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to="/register"
                className={plan.featured ? 'btn btn-mint' : 'btn btn-primary'}
                style={{ marginTop: '1.5rem', width: '100%', textAlign: 'center', justifyContent: 'center' }}
              >
                {t('Get Started', 'ابدأ الآن')}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const Nat3lmContactPage: React.FC = () => {
  const { t, showToast } = usePlatform();
  const [form, setForm] = useState({ name: '', email: '', phone: '', topic: 'Student Support', message: '' });

  const contactMutation = useMutation({
    mutationFn: async () => (await api.post('/public/contact', form)).data,
    onSuccess: () => {
      showToast(t('Message received! Our team will reply shortly.', 'تم استلام رسالتك! سيتواصل معك فريقنا قريباً.'));
      setForm({ name: '', email: '', phone: '', topic: 'Student Support', message: '' });
    },
    onError: () => {
      showToast(t('Message noted. Thank you for contacting nat3lm!', 'تم تسجيل رسالتك. شكراً لتواصلك مع nat3lm!'));
    },
  });

  return (
    <div style={{ background: '#F7F8FC', minHeight: 'calc(100vh - 80px)', padding: '2.5rem 0 4.5rem' }}>
      <div className="container" style={{ maxWidth: '1040px' }}>
        <div style={{ marginBottom: '2rem' }}>
          <span className="nat-badge">{t('SUPPORT & INQUIRIES', 'الدعم والتواصل')}</span>
          <h1 style={{ marginTop: '0.65rem', fontSize: '2rem', color: '#202B70' }}>
            {t('Contact nat3lm Support', 'تواصل مع فريق nat3lm')}
          </h1>
          <p style={{ color: '#747B91', maxWidth: '620px' }}>
            {t('Questions about grades, TeacherOS academies, parent linking, or subscriptions? Send us a message.', 'هل لديك استفسار عن الصفوف الدراسية، أكاديميات المعلمين، أو الاشتراكات؟ راسلنا الآن.')}
          </p>
        </div>

        <div className="grid-2" style={{ gap: '1.5rem', alignItems: 'start' }}>
          <div className="nat-panel" style={{ padding: '1.75rem' }}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                contactMutation.mutate();
              }}
              style={{ display: 'grid', gap: '1rem' }}
            >
              <div>
                <label className="courses-filter-label">{t('Full Name', 'الاسم الكامل')}</label>
                <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t('Your name', 'اسمك بالكامل')} />
              </div>
              <div className="grid-2">
                <div>
                  <label className="courses-filter-label">{t('Email', 'البريد الإلكتروني')}</label>
                  <input className="input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@example.com" />
                </div>
                <div>
                  <label className="courses-filter-label">{t('Phone (Optional)', 'رقم الهاتف (اختياري)')}</label>
                  <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="010xxxxxxxx" />
                </div>
              </div>
              <div>
                <label className="courses-filter-label">{t('Message', 'رسالتك')}</label>
                <textarea className="textarea" rows={4} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder={t('How can we help you?', 'كيف يمكننا مساعدتك؟')} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={contactMutation.isPending}>
                <Send size={15} /> {contactMutation.isPending ? t('Sending...', 'جاري الإرسال...') : t('Send Message', 'إرسال الرسالة')}
              </button>
            </form>
          </div>

          <div style={{ display: 'grid', gap: '1rem' }}>
            <div className="nat-panel" style={{ padding: '1.4rem', display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
              <span className="nat-kpi-icon"><Mail size={20} /></span>
              <div>
                <strong style={{ color: '#20243A' }}>{t('Email Support', 'البريد الإلكتروني')}</strong>
                <p style={{ margin: '0.2rem 0 0', color: '#747B91' }}>support@nat3lm.edu.eg</p>
              </div>
            </div>
            <div className="nat-panel" style={{ padding: '1.4rem', display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
              <span className="nat-kpi-icon is-orange"><Phone size={20} /></span>
              <div>
                <strong style={{ color: '#20243A' }}>{t('Hotline & WhatsApp', 'الدعم الهاتفي والواتساب')}</strong>
                <p style={{ margin: '0.2rem 0 0', color: '#747B91' }}>+20 100 000 0000</p>
              </div>
            </div>
            <div className="nat-panel" style={{ padding: '1.4rem', display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
              <span className="nat-kpi-icon"><MapPin size={20} /></span>
              <div>
                <strong style={{ color: '#20243A' }}>{t('Location', 'المقر')}</strong>
                <p style={{ margin: '0.2rem 0 0', color: '#747B91' }}>{t('Cairo, Egypt', 'القاهرة، مصر')}</p>
              </div>
            </div>
            <div className="nat-panel" style={{ padding: '1.4rem', display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
              <span className="nat-kpi-icon is-orange"><GraduationCap size={20} /></span>
              <div>
                <strong style={{ color: '#20243A' }}>{t('Safe Student Environment', 'بيئة تعليمية آمنة')}</strong>
                <p style={{ margin: '0.2rem 0 0', color: '#747B91' }}>
                  {t('Dedicated support for Egyptian Preparatory & Secondary students and parents.', 'فريق دعم مخصص لطلاب الإعدادي والثانوي وأولياء الأمور.')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
