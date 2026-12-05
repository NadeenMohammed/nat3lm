import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Award, BookOpen, Building2, ChevronLeft, ChevronRight, GraduationCap, HelpCircle, Layers, ShieldCheck } from 'lucide-react';
import { api } from '../../lib/api';
import { usePlatform } from '../../context/PlatformContext';
import { withLangPrefix } from '../../i18n/translations';

export const StagesAndCurriculumPage: React.FC = () => {
  const { lang, t } = usePlatform();
  const isAr = lang === 'ar';
  const ArrowIcon = isAr ? ChevronLeft : ChevronRight;

  const { data, isLoading } = useQuery({
    queryKey: ['curriculum-tree'],
    queryFn: async () => (await api.get('/curriculum/tree')).data,
    retry: false,
  });

  const stages: any[] = data?.stages ?? [];
  const subjects: any[] = data?.subjects ?? [];

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <span className="nat-badge">{t('Egyptian National Curriculum', 'المنهج المصري المعتمد')}</span>
        <h1 style={{ marginTop: '0.75rem', fontSize: '2rem', color: 'var(--nat-navy)' }}>
          {t('Educational Stages, Grades & Subjects', 'المراحل والصفوف والمواد الدراسية')}
        </h1>
        <p style={{ color: 'var(--muted)', maxWidth: '680px' }}>
          {t(
            'Explore structured preparatory and secondary learning paths connected to official curriculum concepts.',
            'استكشف مسارات المرحلة الإعدادية والثانوية المرتبطة مباشرة بمفاهيم ووحدات المنهج الرسمي.'
          )}
        </p>
      </div>

      {isLoading ? (
        <div className="skeleton" style={{ height: '220px', borderRadius: '16px' }} />
      ) : stages.length === 0 ? (
        <div className="nat-empty-state">
          <Layers size={32} color="#202B70" />
          <strong>{t('Curriculum tree is ready to be populated', 'شجرة المنهج جاهزة للإعداد')}</strong>
          <p style={{ margin: 0 }}>
            {t(
              'Administrators and academic reviewers can add stages, grades, and subjects from the Admin Curriculum Manager.',
              'يمكن لمديري المنصة والمراجعين الأكاديميين إضافة المراحل والصفوف والمواد من لوحة الإدارة.'
            )}
          </p>
          <Link to={withLangPrefix('/courses', lang)} className="btn btn-primary">
            {t('Browse Available Courses', 'تصفح الدورات المتاحة')} <ArrowIcon size={16} />
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {stages.map((stage) => (
            <div key={stage.id} className="card" style={{ padding: '1.5rem' }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 0 }}>
                <GraduationCap size={22} color="#F7931E" />
                {isAr ? stage.nameAr : stage.nameEn}
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.9rem', marginTop: '1rem' }}>
                {(stage.grades || []).map((grade: any) => (
                  <Link
                    key={grade.id}
                    to={`${withLangPrefix('/courses', lang)}?grade=${grade.slug}`}
                    className="card"
                    style={{ padding: '1rem', textDecoration: 'none', color: 'inherit', border: '1px solid var(--border)' }}
                  >
                    <strong>{isAr ? grade.nameAr : grade.nameEn}</strong>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {subjects.length > 0 && (
        <div style={{ marginTop: '2.5rem' }}>
          <h2>{t('Subjects', 'المواد الدراسية')}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            {subjects.map((sub) => (
              <div key={sub.id} className="card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <BookOpen size={18} color="#202B70" />
                <span>{isAr ? sub.nameAr : sub.nameEn}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const AcademiesDirectoryPage: React.FC = () => {
  const { lang, t } = usePlatform();
  const isAr = lang === 'ar';

  const { data, isLoading } = useQuery({
    queryKey: ['public-academies'],
    queryFn: async () => (await api.get('/academies')).data,
    retry: false,
  });

  const academies: any[] = data?.academies ?? [];

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem' }}>
      <span className="nat-badge nat-badge-orange">TeacherOS</span>
      <h1 style={{ marginTop: '0.75rem', fontSize: '2rem', color: 'var(--nat-navy)' }}>
        {t('Verified Teacher Academies', 'أكاديميات المعلمين المعتمدة')}
      </h1>
      <p style={{ color: 'var(--muted)', maxWidth: '640px', marginBottom: '2rem' }}>
        {t(
          'Each teacher runs an independent digital academy with structured courses, exams, and student groups.',
          'يدير كل معلم أكاديميته الرقمية المستقلة بمحتوى منظم وامتحانات ومجموعات طلابية.'
        )}
      </p>

      {isLoading ? (
        <div className="skeleton" style={{ height: '200px', borderRadius: '16px' }} />
      ) : academies.length === 0 ? (
        <div className="nat-empty-state">
          <Building2 size={32} color="#202B70" />
          <strong>{t('No verified academies listed yet', 'لا توجد أكاديميات معتمدة منشورة بعد')}</strong>
          <p style={{ margin: 0 }}>
            {t('Teachers can create and publish their digital academy from TeacherOS.', 'يمكن للمعلمين إنشاء ونشر أكاديمياتهم من لوحة TeacherOS.')}
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
          {academies.map((ac) => (
            <Link
              key={ac.id}
              to={withLangPrefix(`/academies/${ac.slug}`, lang)}
              className="card"
              style={{ padding: '1.5rem', textDecoration: 'none', color: 'inherit' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <Building2 size={22} color="#202B70" />
                {ac.isVerified && <span className="nat-badge"><ShieldCheck size={14} /> {t('Verified', 'معتمدة')}</span>}
              </div>
              <h3 style={{ margin: '0 0 0.4rem' }}>{isAr ? ac.nameAr : ac.nameEn}</h3>
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: 0 }}>
                {isAr ? ac.bioAr || '' : ac.bioEn || ''}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export const AcademyPublicProfilePage: React.FC = () => {
  const { slug } = useParams();
  const { lang, t } = usePlatform();
  const isAr = lang === 'ar';

  const { data, isLoading } = useQuery({
    queryKey: ['public-academy', slug],
    queryFn: async () => (await api.get(`/academies/${slug}`)).data,
    enabled: Boolean(slug),
    retry: false,
  });

  if (isLoading) return <div className="container" style={{ padding: '3rem' }}><div className="skeleton" style={{ height: '240px' }} /></div>;
  const academy = data?.academy;
  if (!academy) {
    return (
      <div className="container" style={{ padding: '3rem 1.25rem' }}>
        <div className="nat-empty-state">
          <Building2 size={32} />
          <strong>{t('Academy not found', 'الأكاديمية غير موجودة')}</strong>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem' }}>
      <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <h1 style={{ margin: '0 0 0.5rem', color: 'var(--nat-navy)' }}>{isAr ? academy.nameAr : academy.nameEn}</h1>
        <p style={{ color: 'var(--muted)' }}>{isAr ? academy.bioAr : academy.bioEn}</p>
      </div>
      <h2>{t('Published Courses', 'الدورات المنشورة')}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
        {(academy.courses || []).map((c: any) => (
          <Link key={c.id} to={withLangPrefix(`/courses/${c.slug}`, lang)} className="card" style={{ padding: '1.25rem', textDecoration: 'none', color: 'inherit' }}>
            <h3 style={{ marginTop: 0 }}>{isAr ? c.titleAr : c.titleEn}</h3>
            <span className="nat-badge">{c.isFree ? t('Free', 'مجاني') : `${c.price} EGP`}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const AboutNat3lmPage: React.FC = () => {
  const { t } = usePlatform();
  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem', maxWidth: '880px' }}>
      <span className="nat-badge">{t('About nat3lm', 'عن منصة نتعلم')}</span>
      <h1 style={{ marginTop: '0.75rem', color: 'var(--nat-navy)' }}>
        {t('Egypt’s Connected Educational Operating System', 'منظومة التعليم المصري المتصلة')}
      </h1>
      <p style={{ fontSize: '1.05rem', lineHeight: 1.8, color: 'var(--text)' }}>
        {t(
          'nat3lm connects preparatory and secondary students, independent teacher academies (TeacherOS), and parents (Parent Insight) in one measurable learning ecosystem.',
          'تربط منصة nat3lm طلاب المرحلتين الإعدادية والثانوية، وأكاديميات المعلمين المستقلة (TeacherOS)، وأولياء الأمور (Parent Insight) في بيئة تعليمية واحدة تقيس الفهم الفعلي وإتقان المفاهيم.'
        )}
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginTop: '2rem' }}>
        <div className="card" style={{ padding: '1.5rem' }}>
          <Award size={24} color="#F7931E" />
          <h3>{t('Student Academy', 'أكاديمية الطالب')}</h3>
          <p style={{ color: 'var(--muted)' }}>{t('Concept mastery, study planner, error notebook, and curriculum-grounded AI tutor.', 'إتقان المفاهيم، مخطط المذاكرة، دفتر الأخطاء، والمساعد الذكي المربوط بالمنهج.')}</p>
        </div>
        <div className="card" style={{ padding: '1.5rem' }}>
          <Building2 size={24} color="#202B70" />
          <h3>TeacherOS</h3>
          <p style={{ color: 'var(--muted)' }}>{t('Isolated teacher academies with courses, question banks, groups, and payouts.', 'أكاديمية رقمية مستقلة لكل معلم لإدارة الدورات وبنوك الأسئلة والمجموعات.')}</p>
        </div>
        <div className="card" style={{ padding: '1.5rem' }}>
          <ShieldCheck size={24} color="#F7931E" />
          <h3>Parent Insight</h3>
          <p style={{ color: 'var(--muted)' }}>{t('Transparent progress reports distinguishing video watching from real exam mastery.', 'تقارير متابعة دقيقة لولي الأمر تفرق بين مشاهدة الفيديو وإتقان الامتحانات.')}</p>
        </div>
      </div>
    </div>
  );
};

export const FaqPage: React.FC = () => {
  const { t } = usePlatform();
  const items = [
    {
      q: t('How is nat3lm different from a regular video website?', 'ما الفرق بين nat3lm ومنصات الدروس التقليدية؟'),
      a: t(
        'nat3lm separates video watching from concept mastery, connecting lessons, question banks, error notebooks, and parent reports.',
        'منصة nat3lm لا تقيس التعلم بنسبة مشاهدة الفيديو فقط، بل تربط كل درس بمفاهيم المنهج وبنك الأسئلة ودفتر الأخطاء وتقارير ولي الأمر.'
      ),
    },
    {
      q: t('Can teachers manage their own independent academy?', 'هل يمتلك كل معلم أكاديمية مستقلة؟'),
      a: t(
        'Yes, TeacherOS gives each teacher an isolated academy with their own students, groups, courses, and revenue reports.',
        'نعم، يوفر نظام TeacherOS لكل معلم أكاديمية مستقلة ببيانات طلابه ومجموعاته ودوراته وتقاريره المالية.'
      ),
    },
    {
      q: t('Are private student AI conversations visible to parents or support?', 'هل محادثات الطالب مع المساعد الذكي مرئية لأولياء الأمور أو الدعم؟'),
      a: t(
        'No. Private student AI conversations are protected and never exposed to parents or support staff by default.',
        'لا، محادثات الطالب مع المساعد الذكي خاصة ومحمية ولا يتم كشفها تلقائياً لأولياء الأمور أو فريق الدعم.'
      ),
    },
  ];
  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem', maxWidth: '820px' }}>
      <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--nat-navy)' }}>
        <HelpCircle size={26} color="#F7931E" />
        {t('Frequently Asked Questions', 'الأسئلة الشائعة')}
      </h1>
      <div style={{ display: 'grid', gap: '1rem', marginTop: '1.5rem' }}>
        {items.map((item, i) => (
          <div key={i} className="card" style={{ padding: '1.35rem' }}>
            <h3 style={{ marginTop: 0 }}>{item.q}</h3>
            <p style={{ marginBottom: 0, color: 'var(--muted)' }}>{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
