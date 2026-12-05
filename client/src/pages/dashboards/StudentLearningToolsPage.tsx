import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Award,
  Bell,
  BookMarked,
  BookOpen,
  Brain,
  Calendar,
  CheckCircle2,
  FileText,
  GraduationCap,
  Heart,
  MessageSquare,
  Send,
  Settings,
  Terminal,
  Video,
} from 'lucide-react';
import { api } from '../../lib/api';
import { usePlatform } from '../../context/PlatformContext';
import { Nat3lmLogo } from '../../components/common/Nat3lmLogo';

const GOVERNORATES = [
  { en: 'Cairo', ar: 'القاهرة' },
  { en: 'Giza', ar: 'الجيزة' },
  { en: 'Alexandria', ar: 'الإسكندرية' },
  { en: 'Qalyubia', ar: 'القليوبية' },
  { en: 'Dakahlia', ar: 'الدقهلية' },
  { en: 'Sharqia', ar: 'الشرقية' },
  { en: 'Gharbia', ar: 'الغربية' },
  { en: 'Monufia', ar: 'المنوفية' },
  { en: 'Beheira', ar: 'البحيرة' },
  { en: 'Asyut', ar: 'أسيوط' },
  { en: 'Minya', ar: 'المنيا' },
  { en: 'Sohag', ar: 'سوهاج' },
];

const STUDY_DAYS = [
  { id: 'SAT', en: 'Sat', ar: 'السبت' },
  { id: 'SUN', en: 'Sun', ar: 'الأحد' },
  { id: 'MON', en: 'Mon', ar: 'الإثنين' },
  { id: 'TUE', en: 'Tue', ar: 'الثلاثاء' },
  { id: 'WED', en: 'Wed', ar: 'الأربعاء' },
  { id: 'THU', en: 'Thu', ar: 'الخميس' },
  { id: 'FRI', en: 'Fri', ar: 'الجمعة' },
];

export const StudentLearningToolsPage: React.FC = () => {
  const { user, lang, setLang, theme, setTheme, t, showToast, openDirectChat, logout } = usePlatform();
  const isAr = lang === 'ar';
  const queryClient = useQueryClient();

  const [gradeId, setGradeId] = useState('');
  const [trackId, setTrackId] = useState('');
  const [governorate, setGovernorate] = useState('Cairo');
  const [planMinutes, setPlanMinutes] = useState(90);
  const [planSubject, setPlanSubject] = useState('Mathematics');
  const [preferredDays, setPreferredDays] = useState<string[]>(['SAT', 'SUN', 'TUE', 'THU']);
  const [mistakePrompt, setMistakePrompt] = useState('');
  const [mistakeNote, setMistakeNote] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiReply, setAiReply] = useState<string | null>(null);

  const displayName =
    user?.profile?.displayName ||
    `${user?.profile?.firstName || ''} ${user?.profile?.lastName || ''}`.trim() ||
    user?.email ||
    t('Student', 'طالب');

  const { data: treeData } = useQuery({
    queryKey: ['curriculum-tree'],
    queryFn: async () => (await api.get('/curriculum/tree')).data,
    retry: false,
  });

  const { data: onboardingData } = useQuery({
    queryKey: ['student-onboarding'],
    queryFn: async () => (await api.get('/learning/onboarding')).data,
    retry: false,
  });

  useEffect(() => {
    const prof = onboardingData?.academicProfile;
    if (prof) {
      if (prof.gradeId) setGradeId(prof.gradeId);
      if (prof.trackId) setTrackId(prof.trackId);
      if (prof.governorate) setGovernorate(prof.governorate);
    }
  }, [onboardingData]);

  const { data: masteryData } = useQuery({
    queryKey: ['student-mastery'],
    queryFn: async () => (await api.get('/learning/mastery')).data,
    retry: false,
  });

  const { data: planData } = useQuery({
    queryKey: ['student-study-plan'],
    queryFn: async () => (await api.get('/learning/study-plan')).data,
    retry: false,
  });

  const { data: errorData } = useQuery({
    queryKey: ['student-error-notebook'],
    queryFn: async () => (await api.get('/learning/error-notebook')).data,
    retry: false,
  });

  const onboardingMutation = useMutation({
    mutationFn: async () =>
      (await api.post('/learning/onboarding', {
        gradeId: gradeId || undefined,
        trackId: trackId || undefined,
        governorate,
      })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-onboarding'] });
      showToast(t('Academic profile saved!', 'تم حفظ بياناتك الدراسية بنجاح!'));
    },
  });

  const planMutation = useMutation({
    mutationFn: async () =>
      (await api.post('/learning/study-plan', {
        title: isAr ? `خطة ${planSubject}` : `${planSubject} Study Plan`,
        dailyMinutes: planMinutes,
        preferredDays,
        subjectPriorities: [planSubject],
      })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-study-plan'] });
      showToast(t('Study plan generated!', 'تم إنشاء خطة المذاكرة بنجاح!'));
    },
  });

  const toggleTaskMutation = useMutation({
    mutationFn: async ({ taskId, nextStatus }: { taskId: string; nextStatus: 'COMPLETED' | 'PENDING' }) =>
      (await api.patch(`/learning/study-plan/tasks/${taskId}`, { status: nextStatus })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['student-study-plan'] }),
  });

  const errorMutation = useMutation({
    mutationFn: async () =>
      (await api.post('/learning/error-notebook', { promptText: mistakePrompt, userNote: mistakeNote })).data,
    onSuccess: () => {
      setMistakePrompt('');
      setMistakeNote('');
      queryClient.invalidateQueries({ queryKey: ['student-error-notebook'] });
      showToast(t('Saved to Error Notebook', 'تم الحفظ في دفتر الأخطاء'));
    },
  });

  const errorStatusMutation = useMutation({
    mutationFn: async ({ entryId, status }: { entryId: string; status: string }) =>
      (await api.patch(`/learning/error-notebook/${entryId}`, { status })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['student-error-notebook'] }),
  });

  const aiMutation = useMutation({
    mutationFn: async () => (await api.post('/ai/tutor', { prompt: aiPrompt, lang })).data,
    onSuccess: (res) => {
      setAiReply(res?.message?.content || res?.reply || '');
      setAiPrompt('');
    },
  });

  const grades: any[] = (treeData?.stages || []).flatMap((s: any) => s.grades || []);
  const tracks: any[] = treeData?.tracks ?? [];
  const subjects: any[] = treeData?.subjects ?? [];
  const masteryRecords: any[] = masteryData?.records ?? [];
  const plans: any[] = planData?.plans ?? [];
  const errors: any[] = errorData?.entries ?? [];

  const toggleDay = (dayId: string) => {
    setPreferredDays((prev) => (prev.includes(dayId) ? prev.filter((d) => d !== dayId) : [...prev, dayId]));
  };

  return (
    <div className="nat-student-shell">
      {/* Persistent Student Dashboard Sidebar */}
      <aside className="nat-student-sidebar" aria-label={t('Student Navigation', 'قائمة الطالب')}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.25rem 0.5rem 1.25rem', borderBottom: '1px solid var(--border)', marginBottom: '1rem' }}>
            <Nat3lmLogo compact />
            <span className="nat-badge nat-badge-orange">{t('STUDENT', 'طالب')}</span>
          </div>

          <nav style={{ display: 'grid', gap: '0.3rem' }}>
            <Link to="/student" className="nat-student-nav-item">
              <BookOpen size={17} /> {t('Overview', 'نظرة عامة')}
            </Link>
            <Link to="/student?section=learning" className="nat-student-nav-item">
              <Video size={17} /> {t('My Subjects', 'موادي المسجلة')}
            </Link>
            <Link to="/student/tools" className="nat-student-nav-item is-active">
              <Terminal size={17} /> {t('Study Planner & Error Book', 'خطط المذاكرة والأخطاء')}
            </Link>
            <button type="button" className="nat-student-nav-item" onClick={() => openDirectChat()}>
              <MessageSquare size={17} /> {t('Live & Chat', 'الشات واللايف')}
            </button>
            <Link to="/student?section=grades" className="nat-student-nav-item">
              <FileText size={17} /> {t('Exams & Grades', 'الاختبارات والدرجات')}
            </Link>
            <Link to="/student?section=wishlist" className="nat-student-nav-item">
              <Heart size={17} /> {t('Wishlist', 'قائمة المفضلة')}
            </Link>
            <Link to="/student?section=certificates" className="nat-student-nav-item">
              <Award size={17} /> {t('Certificates', 'الشهادات')}
            </Link>
            <Link to="/student?section=notifications" className="nat-student-nav-item">
              <Bell size={17} /> {t('Notifications', 'الإشعارات')}
            </Link>
            <Link to="/student?section=settings" className="nat-student-nav-item">
              <Settings size={17} /> {t('Account Settings', 'الإعدادات')}
            </Link>
          </nav>
        </div>

        <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border)', display: 'grid', gap: '0.35rem' }}>
          <Link to="/courses" className="nat-student-nav-item">
            <BookOpen size={17} /> {t('Browse Subjects', 'تصفح المواد الدراسية')}
          </Link>
          <button type="button" className="nat-student-nav-item" style={{ color: '#DC2626' }} onClick={() => logout()}>
            <ArrowLeft size={17} /> {t('Sign Out', 'تسجيل الخروج')}
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main style={{ padding: '1.75rem 1.75rem 3.5rem', minWidth: 0, display: 'grid', gap: '1.5rem', alignContent: 'start' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.6rem', color: 'var(--text)' }}>
              {t('Study Planner, Error Notebook & AI Tutor', 'مخطط المذاكرة، دفتر الأخطاء، والمعلم الذكي')}
            </h1>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)', fontSize: '0.92rem' }}>
              {t('Set your Egyptian curriculum grade, build a weekly study schedule, and track concept mastery.', 'حدد صفك الدراسي، أنشئ جدول مذاكرتك الأسبوعي، وتابع إتقان المفاهيم.')}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline lp-btn-sm" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>
              {lang === 'ar' ? 'EN' : 'عربي'}
            </button>
            <button type="button" className="btn btn-outline lp-btn-sm" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
              {theme === 'light' ? '☾' : '☀'}
            </button>
            <span className="nat-badge" style={{ padding: '0.4rem 0.75rem' }}>{displayName} •</span>
          </div>
        </header>

        {/* 1. Dynamic Academic Onboarding */}
        <section className="nat-panel" style={{ padding: '1.5rem' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 0, fontSize: '1.15rem' }}>
            <GraduationCap size={20} color="#F7931E" />
            {t('Academic Onboarding', 'الملف الدراسي والصف')}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', alignItems: 'end' }}>
            <div>
              <label className="courses-filter-label">{t('Grade', 'الصف الدراسي')}</label>
              <select value={gradeId} onChange={(e) => setGradeId(e.target.value)} className="select">
                <option value="">{t('Select Grade', 'اختر الصف الدراسي')}</option>
                {grades.map((g) => (
                  <option key={g.id} value={g.id}>{isAr ? g.nameAr : g.nameEn}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="courses-filter-label">{t('Track', 'الشعبة')}</label>
              <select value={trackId} onChange={(e) => setTrackId(e.target.value)} className="select">
                <option value="">{t('General / All', 'عام')}</option>
                {tracks.map((tr) => (
                  <option key={tr.id} value={tr.id}>{isAr ? tr.nameAr : tr.nameEn}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="courses-filter-label">{t('Governorate', 'المحافظة')}</label>
              <select value={governorate} onChange={(e) => setGovernorate(e.target.value)} className="select">
                {GOVERNORATES.map((gov) => (
                  <option key={gov.en} value={gov.en}>{isAr ? gov.ar : gov.en}</option>
                ))}
              </select>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => onboardingMutation.mutate()} disabled={onboardingMutation.isPending}>
              {onboardingMutation.isPending ? t('Saving...', 'جاري الحفظ...') : t('Save Profile', 'حفظ البيانات')}
            </button>
          </div>
        </section>

        {/* 2. Interactive Study Planner */}
        <section className="nat-panel" style={{ padding: '1.5rem' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 0, fontSize: '1.15rem' }}>
            <Calendar size={20} color="#202B70" />
            {t('Personalized Study Planner', 'مخطط المذاكرة الشخصي')}
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', alignItems: 'end', marginBottom: '1rem' }}>
            <div>
              <label className="courses-filter-label">{t('Focus Subject', 'المادة المستهدفة')}</label>
              <select value={planSubject} onChange={(e) => setPlanSubject(e.target.value)} className="select">
                {(subjects.length > 0 ? subjects : [{ slug: 'Mathematics', nameEn: 'Mathematics', nameAr: 'الرياضيات' }]).map((s: any) => (
                  <option key={s.slug} value={isAr ? s.nameAr : s.nameEn}>
                    {isAr ? s.nameAr : s.nameEn}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="courses-filter-label">{t('Daily Minutes', 'الدقائق اليومية')}</label>
              <input type="number" min={30} max={360} value={planMinutes} onChange={(e) => setPlanMinutes(Number(e.target.value))} className="input" />
            </div>
            <button type="button" className="btn btn-primary" onClick={() => planMutation.mutate()} disabled={planMutation.isPending}>
              {planMutation.isPending ? t('Generating...', 'جاري الإنشاء...') : t('Generate 5-Day Plan', 'إنشاء خطة 5 أيام')}
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            {STUDY_DAYS.map((d) => {
              const active = preferredDays.includes(d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => toggleDay(d.id)}
                  className={active ? 'btn btn-primary lp-btn-sm' : 'btn btn-outline lp-btn-sm'}
                >
                  {isAr ? d.ar : d.en}
                </button>
              );
            })}
          </div>

          {plans.length === 0 ? (
            <div className="nat-empty-state">{t('No active study plan yet. Generate one above!', 'لا توجد خطة مذاكرة نشطة بعد. أنشئ خطتك الآن!')}</div>
          ) : (
            <div style={{ display: 'grid', gap: '0.6rem' }}>
              {(plans[0]?.tasks || []).map((task: any) => {
                const done = task.status === 'COMPLETED';
                return (
                  <div
                    key={task.id}
                    style={{
                      padding: '0.85rem 1rem',
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem',
                      background: done ? 'rgba(16, 185, 129, 0.06)' : 'transparent',
                    }}
                  >
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', flex: 1 }}>
                      <input
                        type="checkbox"
                        checked={done}
                        onChange={() =>
                          toggleTaskMutation.mutate({ taskId: task.id, nextStatus: done ? 'PENDING' : 'COMPLETED' })
                        }
                      />
                      <span style={{ textDecoration: done ? 'line-through' : 'none', fontWeight: 600 }}>
                        {isAr ? task.titleAr : task.titleEn}
                      </span>
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <span className="nat-badge nat-badge-orange">{task.taskType}</span>
                      <span className="nat-badge">{task.durationMinutes} {t('min', 'دقيقة')}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. Error Notebook & Concept Mastery */}
        <div className="grid-2">
          <section className="nat-panel" style={{ padding: '1.5rem' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 0, fontSize: '1.15rem' }}>
              <BookMarked size={20} color="#F7931E" />
              {t('Error Notebook', 'دفتر الأخطاء والمراجعة')}
            </h2>
            <div style={{ display: 'grid', gap: '0.65rem', marginBottom: '1rem' }}>
              <input value={mistakePrompt} onChange={(e) => setMistakePrompt(e.target.value)} className="input" placeholder={t('Question or concept you missed...', 'السؤال أو المفهوم الذي أخطأت فيه...')} />
              <input value={mistakeNote} onChange={(e) => setMistakeNote(e.target.value)} className="input" placeholder={t('Personal study note...', 'ملاحظتك الشخصية...')} />
              <button type="button" className="btn btn-primary" onClick={() => errorMutation.mutate()} disabled={!mistakePrompt.trim() || errorMutation.isPending}>
                {t('Add to Error Notebook', 'إضافة إلى دفتر الأخطاء')}
              </button>
            </div>
            {errors.length === 0 ? (
              <div className="nat-empty-state">{t('No saved mistakes yet.', 'لا توجد أخطاء محفوظة بعد.')}</div>
            ) : (
              <div style={{ display: 'grid', gap: '0.6rem' }}>
                {errors.map((entry) => (
                  <div key={entry.id} style={{ padding: '0.85rem', border: '1px solid var(--border)', borderRadius: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                      <strong>{entry.promptText}</strong>
                      <select
                        value={entry.status}
                        onChange={(e) => errorStatusMutation.mutate({ entryId: entry.id, status: e.target.value })}
                        className="select"
                        style={{ width: 'auto', padding: '0.2rem 0.5rem', fontSize: '0.78rem' }}
                      >
                        <option value="NEEDS_REVIEW">{t('Needs Review', 'يحتاج مراجعة')}</option>
                        <option value="RETRY">{t('Retry', 'إعادة حل')}</option>
                        <option value="MASTERED">{t('Mastered', 'تم الإتقان')}</option>
                      </select>
                    </div>
                    {entry.userNote && <p style={{ margin: '0.35rem 0 0', color: 'var(--muted)', fontSize: '0.86rem' }}>{entry.userNote}</p>}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="nat-panel" style={{ padding: '1.5rem' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 0, fontSize: '1.15rem' }}>
              <CheckCircle2 size={20} color="#202B70" />
              {t('Concept Mastery (Assessment-Based)', 'إتقان المفاهيم (بناءً على التقييمات)')}
            </h2>
            {masteryRecords.length === 0 ? (
              <div className="nat-empty-state">{t('Complete concept quizzes or exams to see your mastery levels.', 'أكمل الاختبارات والتقييمات لعرض مستوى إتقان المفاهيم.')}</div>
            ) : (
              <div style={{ display: 'grid', gap: '0.6rem' }}>
                {masteryRecords.map((rec) => (
                  <div key={rec.id} style={{ padding: '0.75rem', border: '1px solid var(--border)', borderRadius: '10px', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{isAr ? rec.concept?.titleAr : rec.concept?.titleEn}</span>
                    <span className="nat-badge">{rec.masteryScore}% — {rec.status}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* 4. Curriculum AI Tutor */}
        <section className="nat-panel" style={{ padding: '1.5rem' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 0, fontSize: '1.15rem' }}>
            <Brain size={20} color="#F7931E" />
            {t('Curriculum AI Tutor', 'المعلم الذكي المربوط بالمنهج')}
          </h2>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <input value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} className="input" style={{ flex: 1 }} placeholder={t('Ask a curriculum question...', 'اسأل سؤالاً في منهجك الدراسي...')} />
            <button type="button" className="btn btn-primary" onClick={() => aiMutation.mutate()} disabled={!aiPrompt.trim() || aiMutation.isPending}>
              <Send size={16} /> {t('Ask', 'اسأل')}
            </button>
          </div>
          {aiReply && (
            <div style={{ marginTop: '1rem', padding: '1rem', borderRadius: '12px', background: 'var(--surface-alt)', border: '1px solid var(--border)' }}>
              {aiReply}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
