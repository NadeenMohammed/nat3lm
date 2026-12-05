import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowDownLeft,
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  Clock3,
  GraduationCap,
  Languages,
  Lightbulb,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Video,
} from 'lucide-react';
import { api } from '../../lib/api';
import { usePlatform } from '../../context/PlatformContext';
import { fallbackCategories, fallbackCourses, subjectsByGrade } from '../../data/catalogFallback';
import { CourseCard } from '../../components/courses/CourseCard';

const grades = [
  { id: 'first-preparatory', en: '1st Preparatory', ar: 'الأول الإعدادي' },
  { id: 'second-preparatory', en: '2nd Preparatory', ar: 'الثاني الإعدادي' },
  { id: 'third-preparatory', en: '3rd Preparatory', ar: 'الثالث الإعدادي' },
  { id: 'first-secondary', en: '1st Secondary', ar: 'الأول الثانوي' },
  { id: 'second-secondary', en: '2nd Secondary', ar: 'الثاني الثانوي' },
  { id: 'third-secondary', en: '3rd Secondary', ar: 'الثالث الثانوي' },
];

const subjectIcons = [
  <BookOpen size={21} />,
  <Languages size={21} />,
  <Lightbulb size={21} />,
  <Brain size={21} />,
  <Sparkles size={21} />,
  <ClipboardCheck size={21} />,
  <Award size={21} />,
  <GraduationCap size={21} />,
  <CircleHelp size={21} />,
];

export const HomePage: React.FC = () => {
  const { lang, t } = usePlatform();
  const navigate = useNavigate();
  const isArabic = lang === 'ar';
  const [selectedGrade, setSelectedGrade] = useState('third-secondary');
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'preparatory' | 'secondary'>('all');

  const { data, isLoading } = useQuery({
    queryKey: ['public-home'],
    queryFn: async () => (await api.get('/public/home')).data,
    staleTime: 30_000,
    retry: false,
  });

  const schoolCourses = useMemo(() => {
    const subjects = new Set(fallbackCategories.map((subject) => subject.slug));
    const apiCourses: Record<string, any>[] = data?.publishedCourses ?? data?.featuredCourses ?? [];
    const curriculumCourses = apiCourses.filter((course) =>
      subjects.has(course.category?.slug)
      || String(course.slug || '').includes('secondary')
      || String(course.slug || '').includes('preparatory')
    );
    return curriculumCourses.length ? curriculumCourses : fallbackCourses;
  }, [data]);

  const handleSelectGrade = (gradeId: string) => {
    setSelectedGrade(gradeId);
    setActiveTab(gradeId.includes('preparatory') ? 'preparatory' : 'secondary');
  };

  const selectedGradeLabel = grades.find((grade) => grade.id === selectedGrade);

  const matchesSelectedGrade = (course: Record<string, any>, gradeId: string) => {
    const gradeObj = grades.find((g) => g.id === gradeId);
    const slug = String(course.slug || '').toLowerCase();
    const titleEn = String(course.titleEn || '').toLowerCase();
    const subtitleEn = String(course.subtitleEn || '').toLowerCase();
    const titleAr = String(course.titleAr || '');
    const subtitleAr = String(course.subtitleAr || '');
    return (
      slug.includes(gradeId) ||
      subtitleEn.includes(gradeId.replace('-', ' ')) ||
      (gradeObj
        ? titleEn.includes(gradeObj.en.toLowerCase()) ||
          subtitleEn.includes(gradeObj.en.toLowerCase()) ||
          titleAr.includes(gradeObj.ar) ||
          subtitleAr.includes(gradeObj.ar)
        : false)
    );
  };

  const gradeCourses = useMemo(() => {
    const apiMatched = schoolCourses.filter((course) => matchesSelectedGrade(course, selectedGrade));
    if (apiMatched.length > 0) return apiMatched;
    return fallbackCourses.filter((course) => matchesSelectedGrade(course, selectedGrade));
  }, [schoolCourses, selectedGrade]);

  const gradeSubjects = useMemo(() => {
    const allowedSlugs = new Set<string>(subjectsByGrade[selectedGrade] || []);
    for (const c of gradeCourses) {
      if (c.category?.slug) allowedSlugs.add(c.category.slug);
    }
    const filtered = fallbackCategories.filter((cat) => allowedSlugs.has(cat.slug));
    return filtered.length ? filtered : fallbackCategories;
  }, [selectedGrade, gradeCourses]);

  const gradeTeachers = useMemo(() => {
    const map = new Map<string, { id: string; name: string; subject: string }>();
    for (const c of gradeCourses) {
      const name =
        (isArabic ? c.instructor?.profile?.displayNameAr || c.instructor?.profile?.displayName : c.instructor?.profile?.displayName) ||
        `${c.instructor?.profile?.firstName || ''} ${c.instructor?.profile?.lastName || ''}`.trim();
      const subject = isArabic ? c.category?.nameAr : c.category?.nameEn;
      if (name) {
        const key = `${name}-${subject || ''}`;
        if (!map.has(key)) {
          map.set(key, { id: key, name, subject: subject || '' });
        }
      }
    }
    return Array.from(map.values()).slice(0, 6);
  }, [gradeCourses, isArabic]);

  const featuredCourses = useMemo(() => {
    let filtered = schoolCourses;
    if (activeTab === 'preparatory') {
      filtered = schoolCourses.filter((course) =>
        String(course.slug || '').includes('preparatory')
        || String(course.titleEn || '').toLowerCase().includes('preparatory')
      );
    } else if (activeTab === 'secondary') {
      filtered = schoolCourses.filter((course) =>
        String(course.slug || '').includes('secondary')
        || String(course.titleEn || '').toLowerCase().includes('secondary')
      );
    }

    const byGrade = filtered.filter((course) => matchesSelectedGrade(course, selectedGrade));
    return (byGrade.length ? byGrade : gradeCourses.length ? gradeCourses : filtered.length ? filtered : schoolCourses).slice(0, 8);
  }, [activeTab, schoolCourses, selectedGrade, gradeCourses]);

  const heroPrimarySubject = gradeSubjects[0];

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const query = [search.trim(), selectedGradeLabel?.[isArabic ? 'ar' : 'en']].filter(Boolean).join(' ');
    navigate(`/courses${query ? `?q=${encodeURIComponent(query)}` : ''}`);
  };

  return (
    <div className="nat-home">
      <section className="nat-hero">
        <div className="nat-hero-orbit nat-hero-orbit-one" aria-hidden="true" />
        <div className="nat-hero-orbit nat-hero-orbit-two" aria-hidden="true" />
        <div className="courses-container nat-hero-layout">
          <div className="nat-hero-copy">
            <div className="nat-eyebrow">
              <span className="nat-eyebrow-dot" />
              {t('EGYPTIAN CURRICULUM · 2026–2027', 'المناهج المصرية · 2026–2027')}
            </div>
            <h1>
              {isArabic ? (
                <>كل المنهج في مكان واحد.<br /><span>والتفوق أقرب.</span></>
              ) : (
                <>One place for your<br /><span>whole school year.</span></>
              )}
            </h1>
            <p className="nat-hero-lead">
              {t(
                'Lessons, live classes, homework and smart exams—organized around the Egyptian school curriculum, from Preparatory to Secondary.',
                'دروس وحصص مباشرة وواجبات وامتحانات ذكية، مرتبة حسب المنهج المصري من المرحلة الإعدادية إلى الثانوية.'
              )}
            </p>

            <form className="nat-search" onSubmit={submitSearch}>
              <Search size={19} aria-hidden="true" />
              <input
                aria-label={t('Search a subject or teacher', 'ابحث عن مادة أو مدرس')}
                placeholder={t('Search a subject, lesson or teacher…', 'ابحث عن مادة أو درس أو مدرس...')}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <button type="submit">{t('Search', 'ابحث')}</button>
            </form>

            <div className="nat-hero-actions">
              <Link to="/courses" className="nat-button nat-button-orange">
                {t('Explore the curriculum', 'استكشف المنهج')} <ArrowRight size={17} />
              </Link>
              <Link to="/register" className="nat-button nat-button-text">
                {t('Create a free account', 'أنشئ حساباً مجانياً')}
              </Link>
            </div>

            <div className="nat-trust-note">
              <div className="nat-avatar-stack" aria-hidden="true">
                <span>م</span><span>س</span><span>ع</span><span>+</span>
              </div>
              <span>{t('Made for students, teachers and parents', 'مصممة للطالب والمدرس وولي الأمر')}</span>
            </div>
          </div>

          <div className="nat-hero-visual" aria-label={t('Nat3lm student progress preview', 'معاينة تقدم الطالب على نتعلم')}>
            <div className="nat-progress-card">
              <div className="nat-progress-top">
                <div>
                  <span className="nat-card-kicker">{t('YOUR STUDY SNAPSHOT', 'ملخص مذاكرتك')}</span>
                  <h2>{t('You’re on your way', 'أنت على الطريق الصحيح')}</h2>
                </div>
                <span className="nat-progress-avatar"><GraduationCap size={24} /></span>
              </div>

              <div className="nat-grade-label">
                <span>{t('CURRENT GRADE', 'الصف الدراسي')}</span>
                <strong>{selectedGradeLabel?.[isArabic ? 'ar' : 'en']}</strong>
                <ChevronDown size={16} aria-hidden="true" />
                <select
                  aria-label={t('Choose your grade', 'اختر صفك الدراسي')}
                  value={selectedGrade}
                  onChange={(event) => handleSelectGrade(event.target.value)}
                >
                  {grades.map((grade) => (
                    <option key={grade.id} value={grade.id}>{grade[isArabic ? 'ar' : 'en']}</option>
                  ))}
                </select>
              </div>

              <div className="nat-progress-summary">
                <div className="nat-progress-ring"><span>72<small>%</small></span></div>
                <div className="nat-progress-summary-copy">
                  <strong>{t('Great progress this week', 'تقدم ممتاز هذا الأسبوع')}</strong>
                  <span>{t('You studied 5 out of 7 days', 'ذاكرت 5 أيام من أصل 7')}</span>
                  <div className="nat-mini-bars" aria-hidden="true">
                    {[38, 72, 54, 88, 62, 100, 46].map((height, index) => (
                      <i key={index} style={{ height: `${height}%` }} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="nat-next-lesson">
                <span className="nat-next-icon"><BookOpen size={18} /></span>
                <div>
                  <span>{t('PICK UP WHERE YOU LEFT OFF', 'أكمل من حيث توقفت')}</span>
                  <strong>
                    {heroPrimarySubject ? heroPrimarySubject[isArabic ? 'nameAr' : 'nameEn'] : t('Mathematics', 'الرياضيات')} ·{' '}
                    {selectedGradeLabel?.[isArabic ? 'ar' : 'en']}
                  </strong>
                </div>
                <button type="button" aria-label={t('Browse lessons', 'تصفح الدروس')} onClick={() => navigate('/courses')}>
                  <ArrowRight size={17} />
                </button>
              </div>
            </div>

            <div className="nat-floating-note">
              <span><Check size={16} /></span>
              <div><strong>{t('Exam ready!', 'أنت جاهز للامتحان!')}</strong><small>{t('Your revision plan is on track', 'خطة مراجعتك ماشية تمام')}</small></div>
            </div>
            <div className="nat-visual-caption">
              <span className="nat-caption-star">✳</span>
              {t('A clearer way to learn', 'طريقة أوضح للتعلم')}
            </div>
          </div>
        </div>
      </section>

      <section className="nat-grade-section">
        <div className="courses-container">
          <div className="nat-section-intro">
            <div>
              <span className="nat-section-kicker">{t('START WITH YOUR GRADE', 'ابدأ باختيار صفك')}</span>
              <h2>{t('Your year. Your curriculum.', 'صفك. منهجك. خطتك.')}</h2>
              <p>{t('Pick your grade to find the right subjects, lessons and revision plan.', 'اختار صفك عشان تلاقي موادك ودروسك وخطة المراجعة المناسبة.')}</p>
            </div>
            <span className="nat-year-badge"><CalendarDays size={16} /> {t('Academic year 2026–2027', 'العام الدراسي 2026–2027')}</span>
          </div>

          <div className="nat-grade-grid">
            {grades.map((grade, index) => (
              <button
                key={grade.id}
                type="button"
                className={`nat-grade-tile${selectedGrade === grade.id ? ' is-selected' : ''}`}
                onClick={() => handleSelectGrade(grade.id)}
              >
                <span className="nat-grade-index">0{index + 1}</span>
                <strong>{grade[isArabic ? 'ar' : 'en']}</strong>
                <span className="nat-grade-arrow"><ArrowRight size={16} /></span>
              </button>
            ))}
          </div>

          <div className="nat-term-note">
            <span className="nat-term-mark"><BookOpen size={17} /></span>
            <span>{t('Every subject follows the official curriculum, organized by term, unit and lesson.', 'كل مادة متقسمة حسب المنهج الرسمي: ترم، وحدة، ودرس.')}</span>
            <Link to="/courses">{t('Browse all subjects', 'كل المواد')} <ArrowRight size={14} /></Link>
          </div>
        </div>
      </section>

      <section className="nat-subject-section">
        <div className="courses-container">
          <div className="nat-section-intro">
            <div>
              <span className="nat-section-kicker">
                {t('SUBJECTS FOR', 'مواد')} · {selectedGradeLabel?.[isArabic ? 'ar' : 'en']}
              </span>
              <h2>{t('A stronger start in every subject.', 'ابدأ أقوى في كل مادة.')}</h2>
              <p>{t('Learn from trusted teachers with clear explanations and practice built around your curriculum.', 'اتعلم مع مدرسين متخصصين، شرح واضح، وتدريبات على منهجك.')}</p>
            </div>
            <Link to={`/courses?q=${encodeURIComponent(selectedGradeLabel?.[isArabic ? 'ar' : 'en'] || '')}`} className="nat-inline-link">
              {t('View grade subjects', 'عرض مواد الصف')} <ArrowRight size={16} />
            </Link>
          </div>

          <div className="nat-subject-grid">
            {gradeSubjects.map((subject, index) => (
              <Link
                to={`/courses?category=${encodeURIComponent(subject.slug)}&q=${encodeURIComponent(selectedGradeLabel?.[isArabic ? 'ar' : 'en'] || '')}`}
                className={`nat-subject-card nat-subject-${index % 4}`}
                key={subject.id}
              >
                <span className="nat-subject-icon">{subjectIcons[index % subjectIcons.length]}</span>
                <span className="nat-subject-arrow"><ArrowDownLeft size={17} /></span>
                <strong>{subject[isArabic ? 'nameAr' : 'nameEn']}</strong>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#202B70', opacity: 0.8 }}>
                  {selectedGradeLabel?.[isArabic ? 'ar' : 'en']}
                </span>
                <span className="nat-subject-detail">{subject[isArabic ? 'descriptionAr' : 'descriptionEn']}</span>
                <span className="nat-subject-footer">
                  {t('Explore subject', 'استكشف المادة')} <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>

          <div style={{ marginTop: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.3rem', color: '#20243A' }}>
                  {t('Courses for', 'مواد وكورسات')} {selectedGradeLabel?.[isArabic ? 'ar' : 'en']}
                </h3>
                <p style={{ margin: '0.25rem 0 0', color: '#747B91', fontSize: '0.9rem' }}>
                  {t(
                    'Automatically updated based on the grade selected above.',
                    'تتغير تلقائياً حسب الصف الدراسي المختار من القائمة.'
                  )}
                </p>
              </div>
              <span className="nat-course-grade">
                <GraduationCap size={16} /> {gradeCourses.length} {t('subjects', 'مادة')}
              </span>
            </div>
            {isLoading ? (
              <div className="home-courses-grid">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="skeleton" style={{ height: 330 }} />
                ))}
              </div>
            ) : (
              <div className="home-courses-grid">
                {gradeCourses.map((course: Record<string, any>) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            )}
          </div>

          {gradeTeachers.length > 0 && (
            <div style={{ marginTop: '2rem', padding: '1.25rem', borderRadius: '16px', background: '#FFFFFF', border: '1px solid #E5E8F0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.9rem' }}>
                <strong style={{ color: '#202B70', fontSize: '1rem' }}>
                  {t('Teachers for', 'مدرسو')} {selectedGradeLabel?.[isArabic ? 'ar' : 'en']}
                </strong>
                <span className="nat-badge nat-badge-orange">{gradeTeachers.length} {t('teachers', 'مدرسين')}</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                {gradeTeachers.map((teacher) => (
                  <Link
                    key={teacher.id}
                    to={`/courses?q=${encodeURIComponent(teacher.name)}`}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.5rem 0.85rem',
                      borderRadius: '999px',
                      background: '#F7F8FC',
                      border: '1px solid #E5E8F0',
                      textDecoration: 'none',
                      color: '#20243A',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                    }}
                  >
                    <GraduationCap size={15} color="#202B70" />
                    <span>{teacher.name}</span>
                    {teacher.subject && <span style={{ color: '#747B91', fontWeight: 500 }}>· {teacher.subject}</span>}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="nat-feature-band">
        <div className="courses-container nat-feature-layout">
          <div className="nat-feature-heading">
            <span className="nat-section-kicker">{t('MORE THAN LESSONS', 'مش مجرد دروس')}</span>
            <h2>{isArabic ? <>سنة دراسية كاملة،<br />كلها في مكان واحد.</> : <>A whole school year,<br />working together.</>}</h2>
            <p>{t('From the first lesson to the final exam, everything connects.', 'من أول درس لحد آخر امتحان، كل حاجة متصلة ببعض.')}</p>
            <Link to="/register" className="nat-button nat-button-orange">{t('Get started', 'ابدأ دلوقتي')} <ArrowRight size={16} /></Link>
          </div>

          <div className="nat-feature-list">
            {[
              { icon: <Video size={20} />, en: 'Live classes', ar: 'حصص مباشرة', subEn: 'Learn face-to-face with your teacher.', subAr: 'اتعلم مع مدرسك بشكل مباشر.' },
              { icon: <ClipboardCheck size={20} />, en: 'Smart exams & homework', ar: 'امتحانات وواجبات ذكية', subEn: 'Practice, submit, and understand every result.', subAr: 'حل وسلّم وافهم نتيجة كل امتحان.' },
              { icon: <TrendingUp size={20} />, en: 'Real progress tracking', ar: 'متابعة حقيقية للتقدم', subEn: 'See strengths and what to work on next.', subAr: 'اعرف نقاط قوتك وإيه اللي تراجعه بعد كده.' },
              { icon: <Users size={20} />, en: 'One place for your family', ar: 'مكان واحد للأسرة كلها', subEn: 'Students, teachers and parents stay connected.', subAr: 'الطالب والمدرس وولي الأمر على تواصل.' },
            ].map((item, index) => (
              <article className="nat-feature-row" key={item.en}>
                <span className={`nat-feature-icon tone-${index}`} aria-hidden="true">{item.icon}</span>
                <div><h3>{isArabic ? item.ar : item.en}</h3><p>{isArabic ? item.subAr : item.subEn}</p></div>
                <Check size={17} className="nat-feature-check" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="nat-courses-section">
        <div className="courses-container">
          <div className="nat-section-intro">
            <div>
              <span className="nat-section-kicker">{t('LEARN AT YOUR PACE', 'ذاكر بطريقتك')}</span>
              <h2>{t('Popular lessons & courses.', 'دروس وكورسات عليها إقبال.')}</h2>
              <p>{t('Choose a grade and explore lessons made for the Egyptian curriculum.', 'اختار صفك واستكشف دروس معمولة على المنهج المصري.')}</p>
            </div>
            <Link to="/courses" className="nat-inline-link">{t('Browse the library', 'تصفح المكتبة')} <ArrowRight size={16} /></Link>
          </div>

          <div className="nat-course-controls">
            <div className="nat-course-tabs" role="tablist" aria-label={t('Filter by school stage', 'تصفية حسب المرحلة الدراسية')}>
              {([
                { id: 'all', en: 'All lessons', ar: 'كل الدروس' },
                { id: 'preparatory', en: 'Preparatory', ar: 'إعدادي' },
                { id: 'secondary', en: 'Secondary', ar: 'ثانوي' },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={activeTab === tab.id ? 'is-active' : ''}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab[isArabic ? 'ar' : 'en']}
                </button>
              ))}
            </div>
            <span className="nat-course-grade"><GraduationCap size={16} /> {selectedGradeLabel?.[isArabic ? 'ar' : 'en']}</span>
          </div>

          {isLoading ? (
            <div className="home-courses-grid">{[1, 2, 3, 4].map((n) => <div key={n} className="skeleton" style={{ height: 330 }} />)}</div>
          ) : featuredCourses.length ? (
            <div className="home-courses-grid">{featuredCourses.map((course: Record<string, any>) => <CourseCard key={course.id} course={course} />)}</div>
          ) : (
            <div className="nat-empty-courses">
              <BookOpen size={24} />
              <strong>{t('More lessons are on the way', 'دروس أكتر قريباً')}</strong>
              <span>{t('Browse all subjects to find what you need.', 'تصفح المواد عشان تلاقي اللي محتاجه.')}</span>
              <Link to="/courses">{t('Explore subjects', 'استكشف المواد')} <ArrowRight size={14} /></Link>
            </div>
          )}
        </div>
      </section>

      <section className="nat-roles-section">
        <div className="courses-container">
          <div className="nat-roles-heading">
            <span className="nat-section-kicker">{t('BETTER TOGETHER', 'التعلم أحلى مع بعض')}</span>
            <h2>{t('Made for every part of your school life.', 'نتعلم معمولة لكل حد في رحلتك الدراسية.')}</h2>
          </div>
          <div className="nat-role-grid">
            <Link to="/student" className="nat-role-card">
              <span className="nat-role-number">01 / {t('STUDENT', 'الطالب')}</span>
              <GraduationCap size={25} />
              <h3>{t('Your learning, in one place.', 'مذاكرتك كلها في مكان واحد.')}</h3>
              <p>{t('Lessons, exams, homework and a clear picture of your progress.', 'دروس وامتحانات وواجبات وصورة واضحة عن تقدمك.')}</p>
              <span>{t('Student dashboard', 'لوحة الطالب')} <ArrowRight size={15} /></span>
            </Link>
            <Link to="/instructor" className="nat-role-card">
              <span className="nat-role-number">02 / {t('TEACHER', 'المدرس')}</span>
              <BookOpen size={25} />
              <h3>{t('Teach with impact.', 'خلّي شرحك يفرق.')}</h3>
              <p>{t('Create lessons, manage classes, and follow each student’s results.', 'أنشئ دروسك، أدر فصولك، وتابع نتيجة كل طالب.')}</p>
              <span>{t('Teacher dashboard', 'لوحة المدرس')} <ArrowRight size={15} /></span>
            </Link>
            <Link to="/parent" className="nat-role-card">
              <span className="nat-role-number">03 / {t('PARENT', 'ولي الأمر')}</span>
              <ShieldCheck size={25} />
              <h3>{t('Stay close to their progress.', 'خليك قريب من تقدم ابنك.')}</h3>
              <p>{t('Keep up with attendance, grades and upcoming work.', 'تابع الحضور والدرجات والواجبات اللي جاية.')}</p>
              <span>{t('Parent dashboard', 'لوحة ولي الأمر')} <ArrowRight size={15} /></span>
            </Link>
          </div>
        </div>
      </section>

      <section className="nat-final-cta">
        <div className="courses-container">
          <div className="nat-final-card">
            <div className="nat-final-decoration" aria-hidden="true">ن</div>
            <div>
              <span className="nat-section-kicker">{t('YOUR NEXT CHAPTER STARTS HERE', 'بدايتك الجديدة من هنا')}</span>
              <h2>{t('Ready to make this your best school year?', 'جاهز تخلي السنة دي أحسن سنة دراسية؟')}</h2>
              <p>{t('Create your free account and start with your grade, your subjects, your goals.', 'أنشئ حسابك المجاني وابدأ بصفك وموادك وأهدافك.')}</p>
            </div>
            <Link to="/register" className="nat-button nat-button-orange">{t('Join Nat3lm for free', 'انضم لنتعلم مجاناً')} <ArrowRight size={17} /></Link>
          </div>
          <div className="nat-footnote">
            <span><Clock3 size={14} /> {t('Study on your schedule', 'ذاكر في الوقت اللي يناسبك')}</span>
            <span><ShieldCheck size={14} /> {t('A safe space to learn', 'مساحة آمنة للتعلم')}</span>
            <span><Sparkles size={14} /> {t('Arabic & English', 'عربي وإنجليزي')}</span>
          </div>
        </div>
      </section>
    </div>
  );
};
