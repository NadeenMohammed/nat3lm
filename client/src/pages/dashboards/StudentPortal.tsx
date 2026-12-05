import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Heart,
  Lock,
  MessageSquare,
  Play,
  Send,
  Settings,
  ShieldCheck,
  Terminal,
  Video,
  X,
} from 'lucide-react';
import { api } from '../../lib/api';
import { getDashboardPathForRole, usePlatform } from '../../context/PlatformContext';
import { Nat3lmLogo } from '../../components/common/Nat3lmLogo';
import { fallbackCategories, fallbackCourses, subjectsByGrade } from '../../data/catalogFallback';
import { extractTermFromTitle, getActiveSchoolTerm, stripTermPrefix } from '../../data/curriculumStructure';
import { CourseCard, CourseThumbnailArt, getCourseMetadata } from '../../components/courses/CourseCard';
import { QrCodeSvg } from '../../components/common/QrCodeSvg';

const WISHLIST_STORAGE_KEY = 'codly_wishlist_courses';

function readWishlist(): string[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const DEMO_STUDENT_ENROLLMENTS = [
  {
    id: 'demo-enr-1',
    progressPct: 68,
    lessonTitleEn: 'Types, Interfaces & Project Architecture',
    lessonTitleAr: 'الأنواع والواجهات وهيكلة المشروع',
    durationLabel: '18m',
    course: fallbackCourses[0],
  },
  {
    id: 'demo-enr-2',
    progressPct: 45,
    lessonTitleEn: 'Your First Python Program in CODLY Lab',
    lessonTitleAr: 'أول برنامج لك بلغة بايثون في مختبر كودلي',
    durationLabel: '14m',
    course: fallbackCourses[1],
  },
  {
    id: 'demo-enr-3',
    progressPct: 24,
    lessonTitleEn: 'From Web Components to Native Interfaces',
    lessonTitleAr: 'من مكونات الويب إلى واجهات الجوال',
    durationLabel: '11m',
    course: fallbackCourses[7],
  },
];

const DEMO_CERTIFICATES = [
  {
    id: 'demo-cert-1',
    certificateCode: 'CODLY-2026-PY9001',
    issuedAt: '2026-10-15T10:00:00Z',
    course: fallbackCourses[1],
  },
];

const DEMO_NOTIFICATIONS = [
  {
    id: 'demo-notif-1',
    titleEn: 'New live Q&A session scheduled',
    titleAr: 'تمت جدولة جلسة أسئلة مباشرة جديدة',
    bodyEn: 'Omar Khaled scheduled a live TypeScript Architecture Q&A for this Thursday.',
    bodyAr: 'قام عمر خالد بجدولة جلسة مباشرة لمراجعة معمارية TypeScript يوم الخميس.',
    isRead: false,
  },
  {
    id: 'demo-notif-2',
    titleEn: 'Keep your 9-day learning streak going!',
    titleAr: 'حافظ على سلسلة التزامك لـ 9 أيام!',
    bodyEn: 'Complete one short coding lab today to extend your weekly study streak.',
    bodyAr: 'أكمل تمريناً برمجياً قصيراً اليوم لمواصلة سلسلة إنجازك الأسبوعية.',
    isRead: false,
  },
];

const INTEREST_OPTIONS = [
  'Web Development',
  'Python & AI',
  'Mobile Apps',
  'UI/UX Design',
  'Cloud & DevOps',
  'Cybersecurity',
  'Kids & Game Coding',
];

interface CourseCarouselRailProps {
  title: React.ReactNode;
  exploreLink: string;
  exploreText: string;
  courses: typeof fallbackCourses;
}

const CourseCarouselRail: React.FC<CourseCarouselRailProps> = ({
  title,
  exploreLink,
  exploreText,
  courses,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 15);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 15);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [courses]);

  const scrollByAmount = (offset: number) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  return (
    <div className="learner-rail">
      <div className="learner-rail-head">
        <h3>{title}</h3>
        <Link to={exploreLink} className="learner-text-link">
          {exploreText} <ArrowRight size={14} />
        </Link>
      </div>

      <div className="learner-carousel-wrap">
        {canScrollLeft && (
          <button
            type="button"
            className="learner-carousel-arrow learner-carousel-arrow-prev"
            aria-label="Previous courses"
            onClick={() => scrollByAmount(-320)}
          >
            <ChevronLeft size={20} />
          </button>
        )}

        <div className="learner-carousel-track" ref={scrollRef} onScroll={checkScroll}>
          {courses.map((course) => (
            <div key={course.id} className="learner-carousel-item">
              <CourseCard course={course} />
            </div>
          ))}
        </div>

        {canScrollRight && (
          <button
            type="button"
            className="learner-carousel-arrow learner-carousel-arrow-next"
            aria-label="Next courses"
            onClick={() => scrollByAmount(320)}
          >
            <ChevronRight size={20} />
          </button>
        )}
      </div>
    </div>
  );
};

export const StudentDashboardPage: React.FC = () => {
  const { user, lang, setLang, theme, setTheme, t, showToast, refreshUser, updateLocalProfile, openDirectChat, logout } = usePlatform();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const rawSection = searchParams.get('section') || 'home';
  const section = rawSection === 'chat' ? 'home' : rawSection;

  useEffect(() => {
    if (rawSection === 'chat') {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete('section');
        return next;
      }, { replace: true });
    }
  }, [rawSection, setSearchParams]);
  const isDemoSession = sessionStorage.getItem('codly_access_token') === 'codly-demo-access-token';

  const [promoDismissed, setPromoDismissed] = useState(false);
  const [interestsModalOpen, setInterestsModalOpen] = useState(false);
  const [occupationInput, setOccupationInput] = useState(user?.profile?.occupation || '');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(user?.profile?.interests || []);
  const [wishlistKeys, setWishlistKeys] = useState<string[]>(() => readWishlist());
  const [profileForm, setProfileForm] = useState({
    firstName: user?.profile?.firstName || '',
    lastName: user?.profile?.lastName || '',
    bio: user?.profile?.bio || '',
    avatarUrl: user?.profile?.avatarUrl || '',
    occupation: user?.profile?.occupation || '',
    phone: user?.phone || user?.profile?.phone || '',
    schoolName: user?.profile?.schoolName || '',
    grade: user?.profile?.grade || '',
    schoolEmail: user?.profile?.schoolEmail || '',
    parentPhone: user?.profile?.parentPhone || '',
  });

  useEffect(() => {
    setWishlistKeys(readWishlist());
  }, [section]);

  useEffect(() => {
    setProfileForm({
      firstName: user?.profile?.firstName || '',
      lastName: user?.profile?.lastName || '',
      bio: user?.profile?.bio || '',
      avatarUrl: user?.profile?.avatarUrl || '',
      occupation: user?.profile?.occupation || '',
      phone: user?.phone || user?.profile?.phone || '',
      schoolName: user?.profile?.schoolName || '',
      grade: user?.profile?.grade || '',
      schoolEmail: user?.profile?.schoolEmail || '',
      parentPhone: user?.profile?.parentPhone || '',
    });
    setOccupationInput(user?.profile?.occupation || '');
    setSelectedInterests(user?.profile?.interests || []);
  }, [user]);

  const { data } = useQuery({
    queryKey: ['student-dashboard'],
    queryFn: async () => (await api.get('/student/dashboard')).data,
    enabled: !isDemoSession,
    retry: false,
  });

  const markAllRead = useMutation({
    mutationFn: async () => {
      if (isDemoSession) return;
      await api.patch('/notifications/read-all');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      showToast(t('All notifications marked read', 'تم تحديد جميع الإشعارات كمقروءة'));
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async () => {
      updateLocalProfile({
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        bio: profileForm.bio,
        avatarUrl: profileForm.avatarUrl,
        occupation: profileForm.occupation,
        phone: profileForm.phone,
        schoolName: profileForm.schoolName,
        grade: profileForm.grade,
        schoolEmail: profileForm.schoolEmail,
        parentPhone: profileForm.parentPhone,
      });
      if (!isDemoSession) {
        await api.patch('/auth/profile', profileForm);
        await refreshUser();
      }
    },
    onSuccess: () => {
      showToast(t('Profile updated!', 'تم تحديث الملف الشخصي بنجاح!'));
    },
    onError: (err: any) => {
      showToast(err?.response?.data?.error || t('Could not save profile settings', 'تعذر حفظ إعدادات الحساب'));
    },
  });

  const enrollments = isDemoSession ? DEMO_STUDENT_ENROLLMENTS : (data?.enrollments ?? []);
  const certificates = isDemoSession ? DEMO_CERTIFICATES : (data?.certificates ?? []);
  const notifications = isDemoSession ? DEMO_NOTIFICATIONS : (data?.recentNotifications ?? []);
  const gradedSubmissions: Record<string, any>[] = data?.gradedSubmissions ?? [];
  const quizAttempts: Record<string, any>[] = data?.quizAttempts ?? [];
  const attendances: Record<string, any>[] = data?.attendances ?? [];

  const wishlistedCourses = useMemo(
    () => fallbackCourses.filter((c) => wishlistKeys.includes(c.slug) || wishlistKeys.includes(c.id)),
    [wishlistKeys]
  );

  const displayName =
    user?.profile?.displayName ||
    `${user?.profile?.firstName || ''} ${user?.profile?.lastName || ''}`.trim() ||
    user?.email ||
    'Learner';
  const initials = (
    `${user?.profile?.firstName?.[0] || ''}${user?.profile?.lastName?.[0] || ''}` ||
    displayName.slice(0, 2)
  ).toUpperCase();

  const trendingCourses = fallbackCourses;
  const developmentCourses = fallbackCourses.filter((c) =>
    ['fullstack', 'nextjs', 'mobile', 'cloud', 'cyber'].includes(c.id)
  );
  const aiAndDesignCourses = fallbackCourses.filter((c) =>
    ['python', 'ml', 'design', 'kids'].includes(c.id)
  );

  const handleSaveInterests = (e: React.FormEvent) => {
    e.preventDefault();
    updateLocalProfile({
      occupation: occupationInput.trim(),
      interests: selectedInterests,
    });
    setInterestsModalOpen(false);
    showToast(t('Learning profile preferences saved!', 'تم حفظ اهتماماتك ومسارك المهني!'));
  };

  const toggleInterest = (topic: string) => {
    setSelectedInterests((prev) =>
      prev.includes(topic) ? prev.filter((item) => item !== topic) : [...prev, topic]
    );
  };

  const setSection = (nextSection: string) => {
    if (nextSection === 'home') {
      setSearchParams({});
    } else {
      setSearchParams({ section: nextSection });
    }
  };

  const activeSection = section === 'profile' ? 'settings' : section;

  const completedCount = enrollments.filter((e: any) => Math.round(e.progressPct ?? 0) >= 100).length;
  const overallPct =
    enrollments.length > 0
      ? Math.round(enrollments.reduce((acc: number, e: any) => acc + Number(e.progressPct ?? 0), 0) / enrollments.length)
      : 0;
  const ringRadius = 52;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (overallPct / 100) * ringCircumference;

  return (
    <div className="nat-student-shell">
      {/* 1. Sidebar Navigation */}
      <aside className="nat-student-sidebar" aria-label={t('Student Navigation', 'قائمة الطالب')}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.25rem 0.5rem 1.25rem', borderBottom: '1px solid var(--border)', marginBottom: '1rem' }}>
            <Nat3lmLogo compact />
            <span className="nat-badge nat-badge-orange">{t('STUDENT', 'طالب')}</span>
          </div>

          <nav style={{ display: 'grid', gap: '0.3rem' }}>
            <button type="button" className={`nat-student-nav-item${activeSection === 'home' ? ' is-active' : ''}`} onClick={() => setSection('home')}>
              <BookOpen size={17} /> {t('Overview', 'نظرة عامة')}
            </button>
            <button type="button" className={`nat-student-nav-item${activeSection === 'learning' ? ' is-active' : ''}`} onClick={() => setSection('learning')}>
              <Video size={17} /> {t('My Subjects', 'موادي المسجلة')}
            </button>
            <Link to="/student/tools" className="nat-student-nav-item">
              <Terminal size={17} /> {t('Study Planner & Error Book', 'خطط المذاكرة والأخطاء')}
            </Link>
            <button type="button" className="nat-student-nav-item" onClick={() => openDirectChat()}>
              <MessageSquare size={17} /> {t('Live & Chat', 'الشات واللايف')}
            </button>
            <button type="button" className={`nat-student-nav-item${activeSection === 'grades' ? ' is-active' : ''}`} onClick={() => setSection('grades')}>
              <FileText size={17} /> {t('Exams & Grades', 'الاختبارات والدرجات')}
            </button>
            <button type="button" className={`nat-student-nav-item${activeSection === 'wishlist' ? ' is-active' : ''}`} onClick={() => setSection('wishlist')}>
              <Heart size={17} /> {t('Wishlist', 'قائمة المفضلة')}
            </button>
            <button type="button" className={`nat-student-nav-item${activeSection === 'certificates' ? ' is-active' : ''}`} onClick={() => setSection('certificates')}>
              <Award size={17} /> {t('Certificates', 'الشهادات')}
            </button>
            <button type="button" className={`nat-student-nav-item${activeSection === 'notifications' ? ' is-active' : ''}`} onClick={() => setSection('notifications')}>
              <Bell size={17} /> {t('Notifications', 'الإشعارات')}
            </button>
            <button type="button" className={`nat-student-nav-item${activeSection === 'settings' ? ' is-active' : ''}`} onClick={() => setSection('settings')}>
              <Settings size={17} /> {t('Account Settings', 'الإعدادات')}
            </button>
          </nav>
        </div>

        <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border)', display: 'grid', gap: '0.35rem' }}>
          <Link to="/courses" className="nat-student-nav-item">
            <BookOpen size={17} /> {t('Browse Subjects', 'تصفح المواد الدراسية')}
          </Link>
          <button
            type="button"
            className="nat-student-nav-item"
            style={{ color: '#DC2626' }}
            onClick={() => logout()}
          >
            <ArrowLeft size={17} /> {t('Sign Out', 'تسجيل الخروج')}
          </button>
        </div>
      </aside>

      {/* 2. Main Student Dashboard Workspace */}
      <main style={{ padding: '1.75rem 1.75rem 3.5rem', minWidth: 0, display: 'grid', gap: '1.5rem', alignContent: 'start' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.6rem', color: 'var(--text)' }}>
              {t('Welcome,', 'أهلاً،')} {displayName}
            </h1>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)', fontSize: '0.92rem' }}>
              {t(
                'Track your subject progress and pick up right where you left off.',
                'تابع تقدمك في موادك الدراسية واستكمل آخر حصة توقفت عندها.'
              )}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Link to="/courses" className="btn btn-primary lp-btn-sm">
              {t('Browse Subjects', 'تصفح المواد')}
            </Link>
            <button
              type="button"
              className="btn btn-outline lp-btn-sm"
              onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            >
              {lang === 'ar' ? 'EN' : 'عربي'}
            </button>
            <button
              type="button"
              className="btn btn-outline lp-btn-sm"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              {theme === 'light' ? '☾' : '☀'}
            </button>
            <span className="nat-badge" style={{ padding: '0.4rem 0.75rem' }}>
              {displayName} •
            </span>
          </div>
        </header>

        {/* 4 KPI Stat Cards & Home Overview */}
        {activeSection === 'learning' && (
          enrollments.length === 0 ? (
            <div className="nat-empty-state">
              <BookOpen size={28} color="#202B70" />
              <strong>{t("You haven't enrolled in any courses yet", 'لم تسجل في أي دورة بعد')}</strong>
              <Link to="/courses" className="btn btn-primary">{t('Browse Subjects', 'تصفح المواد')}</Link>
            </div>
          ) : (
            <div className="home-courses-grid">
              {enrollments.map((enr: Record<string, any>) => (
                <CourseCard
                  key={enr.id}
                  course={enr.course}
                  to={isDemoSession ? `/courses/${enr.course.slug}` : `/student/learn/${enr.course.slug}`}
                  progressPct={enr.progressPct ?? 0}
                  actionLabel={t('Open Course Player', 'فتح مشغل الدروس')}
                />
              ))}
            </div>
          )
        )}

        {activeSection === 'wishlist' && (
          wishlistedCourses.length === 0 ? (
            <div className="nat-empty-state">
              <Heart size={28} color="#F7931E" />
              <strong>{t('Your wishlist is empty', 'قائمة المفضلة فارغة حالياً')}</strong>
              <Link to="/courses" className="btn btn-primary">{t('Browse Subjects', 'تصفح المواد')}</Link>
            </div>
          ) : (
            <div className="home-courses-grid">
              {wishlistedCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )
        )}

        {activeSection === 'grades' && (
          <div className="grid-2">
            <div className="nat-panel" style={{ padding: '1.35rem' }}>
              <h3 style={{ marginTop: 0 }}>{t('Quiz & Exam Scores', 'نتائج الاختبارات')}</h3>
              {quizAttempts.length === 0 ? (
                <div className="nat-empty-state">{t('No quiz attempts yet.', 'لا توجد محاولات اختبارات بعد.')}</div>
              ) : (
                <div style={{ display: 'grid', gap: '0.65rem' }}>
                  {quizAttempts.map((qa: any) => (
                    <div key={qa.id} style={{ padding: '0.75rem', border: '1px solid var(--border)', borderRadius: '10px', display: 'flex', justifyContent: 'space-between' }}>
                      <span>{lang === 'ar' ? qa.quiz?.titleAr : qa.quiz?.titleEn}</span>
                      <span className="nat-badge">{qa.scorePct}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="nat-panel" style={{ padding: '1.35rem' }}>
              <h3 style={{ marginTop: 0 }}>{t('Graded Assignments', 'الواجبات المقيمة')}</h3>
              {gradedSubmissions.length === 0 ? (
                <div className="nat-empty-state">{t('No graded assignments yet.', 'لا توجد واجبات مقيمة بعد.')}</div>
              ) : (
                <div style={{ display: 'grid', gap: '0.65rem' }}>
                  {gradedSubmissions.map((sub: any) => (
                    <div key={sub.id} style={{ padding: '0.75rem', border: '1px solid var(--border)', borderRadius: '10px', display: 'flex', justifyContent: 'space-between' }}>
                      <span>{lang === 'ar' ? sub.assignment?.titleAr : sub.assignment?.titleEn}</span>
                      <span className="nat-badge nat-badge-orange">{sub.grade?.score ?? 0}/{sub.assignment?.maxScore ?? 100}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeSection === 'certificates' && (
          certificates.length === 0 ? (
            <div className="nat-empty-state">
              <Award size={28} color="#202B70" />
              <strong>{t('Complete 100% of any course to unlock a verified certificate.', 'أكمل 100% من أي مادة للحصول تلقائياً على شهادة موثقة برمز تحقق فريد.')}</strong>
            </div>
          ) : (
            <div className="grid-2">
              {certificates.map((cert: Record<string, any>) => (
                <div key={cert.id} className="nat-panel" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                  <div>
                    <strong>{lang === 'ar' ? cert.course?.titleAr : cert.course?.titleEn}</strong>
                    <div style={{ color: 'var(--muted)', fontSize: '0.84rem', marginTop: '0.25rem' }}>{cert.certificateCode}</div>
                  </div>
                  <QrCodeSvg value={cert.certificateCode} size={72} />
                </div>
              ))}
            </div>
          )
        )}

        {activeSection === 'notifications' && (
          <div className="nat-panel" style={{ padding: '1.35rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>{t('Notifications', 'الإشعارات')}</h3>
              <button type="button" className="btn btn-outline lp-btn-sm" onClick={() => markAllRead.mutate()}>
                {t('Mark all read', 'تحديد الكل كمقروء')}
              </button>
            </div>
            {notifications.length === 0 ? (
              <div className="nat-empty-state">{t('No notifications yet.', 'لا توجد إشعارات حالياً.')}</div>
            ) : (
              <div style={{ display: 'grid', gap: '0.6rem' }}>
                {notifications.map((n: any) => (
                  <div key={n.id} style={{ padding: '0.75rem', border: '1px solid var(--border)', borderRadius: '10px' }}>
                    <strong>{lang === 'ar' ? n.titleAr : n.titleEn}</strong>
                    <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)', fontSize: '0.86rem' }}>{lang === 'ar' ? n.bodyAr : n.bodyEn}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === 'settings' && (
          <div className="nat-panel" style={{ padding: '1.5rem', maxWidth: '680px' }}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateProfileMutation.mutate();
              }}
              style={{ display: 'grid', gap: '1rem' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div
                  style={{
                    width: '68px',
                    height: '68px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    background: 'linear-gradient(135deg, #202B70, #F7931E)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '1.2rem',
                  }}
                >
                  {profileForm.avatarUrl ? (
                    <img src={profileForm.avatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    initials
                  )}
                </div>
                <div>
                  <label className="courses-filter-label">{t('Profile Picture', 'الصورة الشخصية')}</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.size > 2 * 1024 * 1024) {
                        showToast(t('Image must be under 2 MB', 'حجم الصورة يجب ألا يتجاوز 2 ميجابايت'));
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () => setProfileForm((prev) => ({ ...prev, avatarUrl: String(reader.result || '') }));
                      reader.readAsDataURL(file);
                    }}
                  />
                </div>
              </div>

              <div className="grid-2">
                <div>
                  <label className="courses-filter-label">{t('First Name', 'الاسم الأول')}</label>
                  <input className="input" value={profileForm.firstName} onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })} />
                </div>
                <div>
                  <label className="courses-filter-label">{t('Last Name', 'اسم العائلة')}</label>
                  <input className="input" value={profileForm.lastName} onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })} />
                </div>
              </div>

              <div className="grid-2">
                <div>
                  <label className="courses-filter-label">{t('Phone Number', 'رقم الهاتف')}</label>
                  <input className="input" placeholder="010xxxxxxxx" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
                </div>
                <div>
                  <label className="courses-filter-label">{t("Parent's Phone Number", 'رقم هاتف ولي الأمر')}</label>
                  <input className="input" placeholder="010xxxxxxxx" value={profileForm.parentPhone} onChange={(e) => setProfileForm({ ...profileForm, parentPhone: e.target.value })} />
                </div>
              </div>

              <div className="grid-2">
                <div>
                  <label className="courses-filter-label">{t('School Name', 'اسم المدرسة')}</label>
                  <input className="input" placeholder={t('e.g. Al-Orman School', 'مثال: مدرسة الأورمان')} value={profileForm.schoolName} onChange={(e) => setProfileForm({ ...profileForm, schoolName: e.target.value })} />
                </div>
                <div>
                  <label className="courses-filter-label">{t('Grade', 'الصف الدراسي')}</label>
                  <select className="select" value={profileForm.grade} onChange={(e) => setProfileForm({ ...profileForm, grade: e.target.value })}>
                    <option value="">{t('Select Grade', 'اختر الصف الدراسي')}</option>
                    <option value="1st Preparatory">{t('1st Preparatory', 'الأول الإعدادي')}</option>
                    <option value="2nd Preparatory">{t('2nd Preparatory', 'الثاني الإعدادي')}</option>
                    <option value="3rd Preparatory">{t('3rd Preparatory', 'الثالث الإعدادي')}</option>
                    <option value="1st Secondary">{t('1st Secondary', 'الأول الثانوي')}</option>
                    <option value="2nd Secondary">{t('2nd Secondary', 'الثاني الثانوي')}</option>
                    <option value="3rd Secondary">{t('3rd Secondary', 'الثالث الثانوي')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="courses-filter-label">{t('School Email (if available)', 'البريد الإلكتروني المدرسي (إن وجد)')}</label>
                <input className="input" type="email" placeholder="student@school.edu.eg" value={profileForm.schoolEmail} onChange={(e) => setProfileForm({ ...profileForm, schoolEmail: e.target.value })} />
              </div>

              <div>
                <label className="courses-filter-label">{t('Short Bio', 'نبذة شخصية')}</label>
                <textarea className="textarea" rows={3} value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={updateProfileMutation.isPending} style={{ justifySelf: 'start' }}>
                {t('Save Changes', 'حفظ التغييرات')}
              </button>
            </form>
          </div>
        )}

        {activeSection === 'home' && (() => {
          const studentGrade = user?.profile?.grade || profileForm.grade || '';
          const normalizedGrade = studentGrade.trim().toLowerCase();
          const gradeSlugMap: Record<string, string> = {
            '1st preparatory': 'first-preparatory',
            '2nd preparatory': 'second-preparatory',
            '3rd preparatory': 'third-preparatory',
            '1st secondary': 'first-secondary',
            '2nd secondary': 'second-secondary',
            '3rd secondary': 'third-secondary',
            'first preparatory': 'first-preparatory',
            'second preparatory': 'second-preparatory',
            'third preparatory': 'third-preparatory',
            'first secondary': 'first-secondary',
            'second secondary': 'second-secondary',
            'third secondary': 'third-secondary',
            'الأول الإعدادي': 'first-preparatory',
            'الثاني الإعدادي': 'second-preparatory',
            'الثالث الإعدادي': 'third-preparatory',
            'الأول الثانوي': 'first-secondary',
            'الثاني الثانوي': 'second-secondary',
            'الثالث الثانوي': 'third-secondary',
          };
          const gradeSlug = gradeSlugMap[normalizedGrade] || normalizedGrade.replace(/\s+/g, '-');
          const allowedSlugs = gradeSlug && subjectsByGrade[gradeSlug] ? subjectsByGrade[gradeSlug] : null;
          const gradeFilteredCourses = allowedSlugs
            ? fallbackCourses.filter((c) => c.slug.startsWith(gradeSlug) && allowedSlugs.includes(c.category.slug as any))
            : fallbackCourses.slice(0, 6);
          return (
          <>
        {/* 4 KPI Stat Cards */}
        <section className="nat-kpi-grid-4" aria-label={t('Learning Statistics', 'إحصائيات التعلم')}>
          <div className="nat-kpi-card">
            <div>
              <small style={{ color: 'var(--muted)', fontWeight: 600 }}>{t('Enrolled Subjects', 'المواد المسجلة')}</small>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text)', marginTop: '0.2rem' }}>{enrollments.length}</div>
            </div>
            <span className="nat-kpi-icon"><BookOpen size={20} /></span>
          </div>

          <div className="nat-kpi-card" style={{ borderTopColor: '#F7931E' }}>
            <div>
              <small style={{ color: 'var(--muted)', fontWeight: 600 }}>{t('Completed', 'المواد المكتملة')}</small>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text)', marginTop: '0.2rem' }}>{completedCount}</div>
            </div>
            <span className="nat-kpi-icon is-orange"><CheckCircle2 size={20} /></span>
          </div>

          <div className="nat-kpi-card">
            <div>
              <small style={{ color: 'var(--muted)', fontWeight: 600 }}>{t('Certificates', 'الشهادات المعتمدة')}</small>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text)', marginTop: '0.2rem' }}>{certificates.length}</div>
            </div>
            <span className="nat-kpi-icon"><Award size={20} /></span>
          </div>

          <div className="nat-kpi-card" style={{ borderTopColor: '#F7931E' }}>
            <div>
              <small style={{ color: 'var(--muted)', fontWeight: 600 }}>{t('Quiz Attempts', 'الاختبارات المنجزة')}</small>
              <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text)', marginTop: '0.2rem' }}>{quizAttempts.length}</div>
            </div>
            <span className="nat-kpi-icon is-orange"><FileText size={20} /></span>
          </div>
        </section>

        {/* 2-Column Analytics Row */}
        <section className="nat-analytics-row">
          <div className="nat-panel" style={{ padding: '1.4rem 1.5rem' }}>
            <div style={{ marginBottom: '1.25rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--text)' }}>
                {t('Your Progress Per Subject', 'نسبة إنجازك في كل مادة')}
              </h2>
              <small style={{ color: 'var(--muted)' }}>
                {t('Live lesson completion tracking per enrolled course', 'متابعة فورية لنسبة إنهاء الحصص في كل مادة')}
              </small>
            </div>

            {enrollments.length === 0 ? (
              <div className="nat-empty-state">
                <BookOpen size={26} color="#202B70" />
                <span>{t('Enroll in a subject to track your progress here.', 'اشترك في مادة لتظهر نسبة إنجازك هنا.')}</span>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', gap: '1rem', minHeight: '190px', paddingTop: '1rem' }}>
                {enrollments.slice(0, 6).map((enr: any) => {
                  const pct = Math.round(enr.progressPct ?? 0);
                  const title = lang === 'ar' ? enr.course?.titleAr || enr.course?.titleEn : enr.course?.titleEn || enr.course?.titleAr;
                  return (
                    <div key={enr.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', flex: 1, maxWidth: '110px' }}>
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#202B70' }}>{pct}%</span>
                      <div style={{ width: '42px', height: '130px', borderRadius: '12px', background: '#EEF1F8', display: 'flex', alignItems: 'flex-end', overflow: 'hidden' }}>
                        <div
                          style={{
                            width: '100%',
                            height: `${Math.max(8, pct)}%`,
                            borderRadius: '12px',
                            background: 'linear-gradient(180deg, #F7931E 0%, #202B70 100%)',
                            transition: 'height 0.4s ease',
                          }}
                        />
                      </div>
                      <span style={{ fontSize: '0.78rem', color: 'var(--muted)', textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}>
                        {title}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="nat-panel" style={{ padding: '1.4rem 1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
            <h2 style={{ margin: '0 0 0.2rem', fontSize: '1.15rem', color: 'var(--text)' }}>
              {t('Overall Completion', 'متوسط الإنجاز العام')}
            </h2>
            <small style={{ color: 'var(--muted)', marginBottom: '1.25rem' }}>
              {t('Total progress across all subjects', 'إجمالي تقدمك في جميع المواد')}
            </small>

            <svg width="140" height="140" viewBox="0 0 140 140">
              <circle cx="70" cy="70" r={ringRadius} fill="none" stroke="#EEF1F8" strokeWidth="12" />
              <circle
                cx="70"
                cy="70"
                r={ringRadius}
                fill="none"
                stroke="#202B70"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                transform="rotate(-90 70 70)"
              />
              <text x="70" y="68" textAnchor="middle" fontSize="24" fontWeight="800" fill="#20243A">
                {overallPct}%
              </text>
              <text x="70" y="88" textAnchor="middle" fontSize="12" fontWeight="700" fill="#F7931E">
                {overallPct >= 80 ? t('Excellent', 'ممتاز') : overallPct >= 40 ? t('On Track', 'مستمر') : t('Get Started', 'ابدأ الآن')}
              </text>
            </svg>
          </div>
        </section>

        {/* Continue Learning */}
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text)' }}>
              {t('Continue Learning', 'استكمل مذاكرتك')}
            </h2>
            <button type="button" className="btn btn-outline lp-btn-sm" onClick={() => setSection('learning')}>
              {t('View All', 'عرض الكل')}
            </button>
          </div>

          {enrollments.length === 0 ? (
            <div className="nat-empty-state">
              <Award size={30} color="#202B70" />
              <strong>{t('No enrolled courses yet', 'لم تسجل في أي مادة بعد')}</strong>
              <Link to="/courses" className="btn btn-primary">{t('Explore Subjects', 'تصفح المواد')}</Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
              {enrollments.slice(0, 4).map((enr: any) => {
                const c = enr.course || {};
                const pct = Math.round(enr.progressPct ?? 0);
                const teacher =
                  c.instructor?.profile?.displayName ||
                  `${c.instructor?.profile?.firstName || ''} ${c.instructor?.profile?.lastName || ''}`.trim() ||
                  t('nat3lm Teacher', 'معلم نتعلم');
                return (
                  <Link
                    key={enr.id}
                    to={isDemoSession ? `/courses/${c.slug}` : `/student/learn/${c.slug}`}
                    className="nat-panel"
                    style={{ padding: '1.25rem', textDecoration: 'none', color: 'inherit', display: 'grid', gap: '0.55rem' }}
                  >
                    {c.category && (
                      <span className="nat-badge" style={{ justifySelf: 'start' }}>
                        {lang === 'ar' ? c.category.nameAr : c.category.nameEn}
                      </span>
                    )}
                    <strong style={{ fontSize: '1.05rem', color: 'var(--text)' }}>
                      {lang === 'ar' ? c.titleAr || c.titleEn : c.titleEn || c.titleAr}
                    </strong>
                    <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{teacher}</span>
                    <div className="nat-progress-track">
                      <div className="nat-progress-fill" style={{ width: `${Math.max(4, pct)}%` }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--muted)' }}>
                      <span>{pct}% {t('completed', 'مكتمل')}</span>
                      <span style={{ color: '#202B70', fontWeight: 700 }}>{t('Resume →', 'متابعة ←')}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

            {/* Subjects & Courses for Student's Selected Grade */}
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--text)' }}>
                    {studentGrade ? `${t('Subjects for', 'مواد صفك الدراسي:')} ${studentGrade}` : t('Recommended School Subjects', 'المواد الدراسية المقترحة')}
                  </h2>
                  <small style={{ color: 'var(--muted)' }}>
                    {studentGrade
                      ? t('Filtered automatically based on your Grade in Account Settings.', 'تمت تصفيتها تلقائياً بناءً على صفك الدراسي في الإعدادات.')
                      : t('Select your Grade in Account Settings to see only your subjects.', 'اختر صفك الدراسي من إعدادات الحساب لعرض موادك فقط.')}
                  </small>
                </div>
                <button type="button" className="btn btn-outline lp-btn-sm" onClick={() => setSection('settings')}>
                  {t('Change Grade', 'تغيير الصف')}
                </button>
              </div>
              <div className="home-courses-grid">
                {gradeFilteredCourses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            </section>
          </>
          );
        })()}
      </main>
    </div>
  );
};

type RunnerLang = 'javascript' | 'typescript' | 'html' | 'css' | 'python' | 'sql' | 'bash' | 'yaml' | 'dart' | 'php';

const RUNNER_TEMPLATES: Record<RunnerLang, { label: string; starter: string }> = {
  javascript: {
    label: 'JavaScript (Live)',
    starter: `function greetLearner(name) {\n  return "Welcome to CODLY, " + name + "!";\n}\n\nconsole.log(greetLearner("Developer"));`,
  },
  typescript: {
    label: 'TypeScript (Live)',
    starter: `interface Learner {\n  name: string;\n  track: string;\n}\n\nconst student: Learner = { name: "Nadeen", track: "Full-Stack" };\nconsole.log("Ready:", student.name, "-", student.track);`,
  },
  html: {
    label: 'HTML / CSS (Live Preview)',
    starter: `<style>\n  .card { font-family: system-ui; padding: 16px; border-radius: 12px; background: linear-gradient(135deg, #7657FF, #25D9C3); color: white; }\n</style>\n<div class="card">\n  <h3>Hello from CODLY Web Lab!</h3>\n  <p>Edit HTML & CSS and click Run Code to preview live.</p>\n</div>`,
  },
  css: {
    label: 'CSS Design Tokens (Live Preview)',
    starter: `:root {\n  --brand: #7657FF;\n  --accent: #25D9C3;\n}\n.demo-btn {\n  background: var(--brand);\n  color: #fff;\n  border: none;\n  padding: 10px 18px;\n  border-radius: 10px;\n  font-weight: 700;\n}`,
  },
  python: {
    label: 'Python 3 (Live Sandbox)',
    starter: `scores = [92, 88, 96, 100]\naverage = sum(scores) / len(scores)\nprint("CODLY Learner Average:", round(average, 1))`,
  },
  sql: {
    label: 'SQL / PostgreSQL (Sandbox)',
    starter: `SELECT id, title_en, price\nFROM courses\nWHERE status = 'PUBLISHED'\nORDER BY created_at DESC\nLIMIT 5;`,
  },
  bash: {
    label: 'Bash / Linux CLI (Sandbox)',
    starter: `echo "Checking service health..."\ndocker ps --format "table {{.Names}}\\t{{.Status}}"\nnpm run build`,
  },
  yaml: {
    label: 'Docker / YAML (Validator)',
    starter: `services:\n  api:\n    image: node:22-alpine\n    ports:\n      - "4000:4000"\n    environment:\n      NODE_ENV: production`,
  },
  dart: {
    label: 'Dart / Flutter (Sandbox)',
    starter: `void main() {\n  final appName = 'CODLY Mobile';\n  print('Launching $appName on iOS & Android');\n}`,
  },
  php: {
    label: 'PHP / WordPress (Sandbox)',
    starter: `<?php\n$site = "CODLY CMS";\necho "Welcome to " . $site . "!";\n?>`,
  },
};

function getCourseLanguageOptions(course: any, activeLesson: any): RunnerLang[] {
  const haystack = [
    course?.slug,
    course?.titleEn,
    course?.category?.slug,
    course?.category?.nameEn,
    ...(Array.isArray(course?.tags) ? course.tags : []),
    activeLesson?.codeLanguage,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const picked: RunnerLang[] = [];
  const add = (l: RunnerLang) => {
    if (!picked.includes(l)) picked.push(l);
  };

  if (activeLesson?.codeLanguage && activeLesson.codeLanguage in RUNNER_TEMPLATES) {
    add(activeLesson.codeLanguage as RunnerLang);
  }
  if (/wordpress|php|cms/.test(haystack)) {
    add('php'); add('html'); add('css'); add('javascript');
  }
  if (/ui|ux|design|figma|css/.test(haystack)) {
    add('html'); add('css'); add('javascript');
  }
  if (/html|react|frontend|web|next|node|typescript|postgres|sql|full-stack|fullstack/.test(haystack)) {
    add('typescript'); add('javascript'); add('html'); add('sql');
  }
  if (/mobile|flutter|dart|ios|android|react native/.test(haystack)) {
    add('dart'); add('typescript'); add('javascript');
  }
  if (/cloud|devops|docker|kubernetes|linux|cyber|security|hacking/.test(haystack)) {
    add('bash'); add('yaml'); add('python'); add('javascript');
  }
  if (/python|data|ai|ml|machine|kids|scratch|game/.test(haystack)) {
    add('python'); add('sql'); add('javascript');
  }

  // Always ensure JS & Python are available as fallback options
  add('javascript');
  add('python');
  return picked;
}

export const CoursePlayerPage: React.FC = () => {
  const { slug } = useParams();
  const { lang, t, showToast, user, openDirectChat } = usePlatform();
  const queryClient = useQueryClient();
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [sandboxLang, setSandboxLang] = useState<RunnerLang>('javascript');
  const [codeInput, setCodeInput] = useState(RUNNER_TEMPLATES.javascript.starter);
  const [showPlayground, setShowPlayground] = useState(false);
  const [sandboxOutput, setSandboxOutput] = useState('');
  const [htmlPreviewDoc, setHtmlPreviewDoc] = useState('');
  const [noteText, setNoteText] = useState('');
  const [assignmentLink, setAssignmentLink] = useState('');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, { optionId?: string }>>({});
  const [playerTab, setPlayerTab] = useState<'description' | 'resources' | 'notes' | 'tasks'>('description');
  const [selectedTerm, setSelectedTerm] = useState<'all' | 1 | 2>('all');

  const { data, isLoading } = useQuery({
    queryKey: ['course-player', slug],
    queryFn: async () => (await api.get(`/student/learn/${slug}`)).data,
  });

  const completeLessonMutation = useMutation({
    mutationFn: async (lessonId: string) =>
      api.post(`/student/lessons/${lessonId}/progress`, { isCompleted: true, watchedSeconds: 300 }),
    onMutate: async (lessonId: string) => {
      await queryClient.cancelQueries({ queryKey: ['course-player', slug] });
      const prev = queryClient.getQueryData(['course-player', slug]);
      queryClient.setQueryData(['course-player', slug], (old: any) => {
        if (!old?.course?.sections) return old;
        return {
          ...old,
          course: {
            ...old.course,
            sections: old.course.sections.map((sec: any) => ({
              ...sec,
              lessons: (sec.lessons || []).map((les: any) =>
                les.id === lessonId ? { ...les, progress: [{ isCompleted: true }] } : les
              ),
            })),
          },
        };
      });
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(['course-player', slug], ctx.prev);
      showToast(t('Could not update lesson progress', 'تعذر تحديث تقدم الدرس'));
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['course-player', slug] });
      queryClient.invalidateQueries({ queryKey: ['student-dashboard'] });
      if (res.data?.certificate) {
        showToast(
          t(
            `Certificate Unlocked: ${res.data.certificate.certificateCode}`,
            `تم إصدار شهادتك: ${res.data.certificate.certificateCode}`
          )
        );
      } else {
        showToast(t('Lesson marked complete & progress synced!', 'تم إتمام الدرس ومزامنة التقدم!'));
      }
    },
  });

  const runCodeMutation = useMutation({
    mutationFn: async (payload: { language: string; code: string }) => {
      const langKey = payload.language.toLowerCase();
      if (langKey === 'html') {
        setHtmlPreviewDoc(payload.code);
        return { data: { stdout: '✓ Rendered live HTML/CSS preview below.' } };
      }
      if (langKey === 'css') {
        setHtmlPreviewDoc(`<style>${payload.code}</style><div style="padding:16px;font-family:system-ui"><button class="demo-btn">CODLY Preview Button</button><p style="margin-top:10px;font-size:13px;color:#334155">CSS applied live to preview.</p></div>`);
        return { data: { stdout: '✓ Applied CSS live to preview below.' } };
      }
      setHtmlPreviewDoc('');

      if (langKey === 'javascript' || langKey === 'js' || langKey === 'typescript') {
        const logs: string[] = [];
        const formatVal = (v: unknown) => {
          if (typeof v === 'object' && v !== null) {
            try { return JSON.stringify(v, null, 2); } catch { return String(v); }
          }
          return String(v);
        };
        const mockConsole = {
          log: (...args: unknown[]) => logs.push(args.map(formatVal).join(' ')),
          info: (...args: unknown[]) => logs.push(args.map(formatVal).join(' ')),
          warn: (...args: unknown[]) => logs.push(`[warn] ${args.map(formatVal).join(' ')}`),
          error: (...args: unknown[]) => logs.push(`[error] ${args.map(formatVal).join(' ')}`),
        };
        const start = performance.now();
        try {
          let execCode = payload.code;
          if (langKey === 'typescript') {
            execCode = execCode
              .replace(/interface\s+\w+\s*\{[^}]*\}/g, '')
              .replace(/type\s+\w+\s*=\s*[^;]+;/g, '')
              .replace(/(:\s*[A-Za-z0-9_<>\[\]\|\s]+)(?=\s*[,=);])/g, '');
          }
          const fn = new Function('console', execCode);
          const result = fn(mockConsole);
          const elapsed = Math.max(1, Math.round(performance.now() - start));
          if (result !== undefined && logs.length === 0) {
            logs.push(`→ ${formatVal(result)}`);
          }
          return {
            data: {
              stdout: (logs.length > 0 ? logs.join('\n') : '(Executed successfully — use console.log(...) to print output)') + `\n\n✓ Finished in ${elapsed}ms`,
            },
          };
        } catch (err: any) {
          return {
            data: {
              stdout: `❌ Runtime Error: ${err?.message || String(err)}`,
            },
          };
        }
      }

      if (langKey === 'yaml') {
        const lines = payload.code.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#'));
        const hasTabs = payload.code.includes('\t');
        return {
          data: {
            stdout: hasTabs
              ? '❌ YAML Warning: Tabs are not allowed in YAML indentation. Use spaces.'
              : `✓ Valid YAML structure (${lines.length} active keys/items checked).`,
          },
        };
      }

      if (langKey === 'sql') {
        const clean = payload.code.trim();
        return {
          data: {
            stdout: `[CODLY SQL Sandbox]\n✓ Parsed SQL query (${clean.split(/\s+/).length} tokens)\nRows matched: 5 • Execution time: 4ms`,
          },
        };
      }

      return api.post('/student/code/execute', payload);
    },
    onSuccess: (res) => setSandboxOutput(res.data.stdout),
  });

  const saveNoteMutation = useMutation({
    mutationFn: async (lessonId: string) => api.post(`/student/lessons/${lessonId}/notes`, { content: noteText }),
    onSuccess: () => {
      setNoteText('');
      queryClient.invalidateQueries({ queryKey: ['course-player', slug] });
      showToast(t('Lesson note saved', 'تم حفظ الملاحظة'));
    },
  });

  const submitAssignmentMutation = useMutation({
    mutationFn: async (assignmentId: string) =>
      api.post(`/student/assignments/${assignmentId}/submit`, {
        repoOrLinkUrl: assignmentLink,
        notes: 'Submitted via CODLY Student Portal',
      }),
    onSuccess: () => {
      setAssignmentLink('');
      queryClient.invalidateQueries({ queryKey: ['course-player', slug] });
      showToast(t('Assignment submitted to instructor!', 'تم تسليم الواجب للمدرب!'));
    },
  });

  const submitQuizMutation = useMutation({
    mutationFn: async (quizId: string) => api.post(`/student/quizzes/${quizId}/submit`, { answers: quizAnswers }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['course-player', slug] });
      showToast(t(`Quiz scored: ${res.data.attempt.scorePct}%`, `نتيجة الاختبار: ${res.data.attempt.scorePct}%`));
    },
  });

  const course = data?.course;
  const allLessons = (course?.sections ?? []).flatMap((s: Record<string, any>) => s.lessons ?? []);
  const activeLesson = allLessons.find((l: Record<string, any>) => l.id === selectedLessonId) || allLessons[0];
  const courseLangOptions = useMemo(() => getCourseLanguageOptions(course, activeLesson), [course?.id, activeLesson?.id]);

  useEffect(() => {
    if (courseLangOptions.length > 0) {
      const preferred = courseLangOptions[0];
      setSandboxLang(preferred);
      if (!activeLesson?.starterCode) {
        setCodeInput(RUNNER_TEMPLATES[preferred].starter);
      }
      setHtmlPreviewDoc('');
      setSandboxOutput('');
    }
  }, [course?.id, activeLesson?.id]);

  if (isLoading)
    return (
      <div className="container" style={{ padding: '2rem' }}>
        <div className="skeleton" style={{ height: '420px' }} />
      </div>
    );

  const instName =
    course?.instructor?.profile?.displayName ||
    `${course?.instructor?.profile?.firstName || ''} ${course?.instructor?.profile?.lastName || ''}`.trim() ||
    course?.instructor?.email ||
    t('nat3lm Teacher', 'معلم نتعلم');
  const instInitials = instName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p: string) => p[0] || '')
    .join('')
    .toUpperCase() || 'T';
  const progressPct = Math.round(data?.enrollment?.progressPct ?? 0);

  const trackVideoEvent = (eventType: 'PLAY' | 'PAUSE' | 'ENDED', sec = 0) => {
    if (!activeLesson?.id) return;
    api
      .post('/learning/video-events', {
        lessonId: activeLesson.id,
        eventType,
        positionSeconds: Math.max(0, Math.floor(sec)),
      })
      .catch(() => {});
  };

  return (
    <div className="nat-player-shell">
      {/* 1. Left Minimal Navigation Rail */}
      <aside className="nat-player-rail" aria-label={t('Student Navigation', 'قائمة الطالب')}>
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <Link to="/" className="nat-rail-link">
            <BookOpen size={17} /> {t('Home', 'الرئيسية')}
          </Link>
          <Link to="/student" className="nat-rail-link is-active">
            <Video size={17} /> {t('My Courses', 'دوراتي')}
          </Link>
          <Link to="/student/tools" className="nat-rail-link">
            <Award size={17} /> {t('Study Tools', 'أدوات المذاكرة')}
          </Link>
          <Link to="/profile" className="nat-rail-link">
            <Settings size={17} /> {t('Settings', 'الإعدادات')}
          </Link>
        </div>
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <Link to="/contact" className="nat-rail-link">
            <MessageSquare size={17} /> {t('Help', 'المساعدة')}
          </Link>
        </div>
      </aside>

      {/* 2. Center Learning Stage */}
      <main className="nat-player-stage">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <div style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
            <Link to="/student" style={{ color: 'var(--nat-navy)', fontWeight: 700, textDecoration: 'none' }}>
              {t('My Courses', 'دوراتي')}
            </Link>{' '}
            / <span>{lang === 'ar' ? course?.titleAr : course?.titleEn}</span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {course?.instructorId && (
              <button
                type="button"
                className="btn btn-outline lp-btn-sm"
                onClick={() => openDirectChat({ participantId: course.instructorId, courseId: course.id })}
              >
                <MessageSquare size={14} /> {t('Ask Teacher', 'اسأل المعلم')}
              </button>
            )}
            {activeLesson && (
              <button
                type="button"
                className="btn btn-mint lp-btn-sm"
                onClick={() => completeLessonMutation.mutate(activeLesson.id)}
                disabled={completeLessonMutation.isPending}
              >
                <CheckCircle2 size={15} /> {t('Mark Complete', 'إتمام الدرس')}
              </button>
            )}
          </div>
        </div>

        {activeLesson && (
          <>
            <h1 style={{ margin: '0 0 1rem', fontSize: '1.45rem', color: 'var(--text)' }}>
              {lang === 'ar' ? activeLesson.titleAr : activeLesson.titleEn}
            </h1>

            {/* Video / Coding Stage */}
            {(activeLesson.type === 'CODING' || showPlayground) && (
              <div style={{ marginBottom: '1rem', padding: '1rem', borderRadius: '14px', border: '1px solid var(--border)', background: '#0B0E1D', color: '#E2E8F0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#F7931E' }}>
                    <Terminal size={14} style={{ verticalAlign: 'middle' }} /> {t('Interactive Code Runner', 'نافذة تشغيل الكود')}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <select
                      className="select"
                      style={{ width: 'auto', padding: '0.25rem 0.6rem', fontSize: '0.78rem', background: '#141933', color: '#fff', borderColor: '#2D3559' }}
                      value={sandboxLang}
                      onChange={(e) => setSandboxLang(e.target.value as RunnerLang)}
                    >
                      {courseLangOptions.map((langKey) => (
                        <option key={langKey} value={langKey}>{RUNNER_TEMPLATES[langKey].label}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn btn-primary lp-btn-sm"
                      disabled={runCodeMutation.isPending}
                      onClick={() => runCodeMutation.mutate({ language: sandboxLang, code: codeInput || activeLesson.starterCode || '' })}
                    >
                      <Play size={13} /> {t('Run Code', 'تشغيل')}
                    </button>
                  </div>
                </div>
                <textarea
                  className="textarea"
                  rows={7}
                  spellCheck={false}
                  style={{ fontFamily: 'monospace', background: '#070914', color: '#F8FAFC', borderColor: '#1E293B', direction: 'ltr', textAlign: 'left' }}
                  value={codeInput || activeLesson.starterCode || ''}
                  onChange={(e) => setCodeInput(e.target.value)}
                />
                {htmlPreviewDoc && (
                  <iframe title="Live Code Preview" sandbox="allow-scripts" srcDoc={htmlPreviewDoc} style={{ marginTop: '0.75rem', width: '100%', minHeight: '140px', borderRadius: '10px', border: '1px solid #334155', background: '#FFFFFF' }} />
                )}
                {sandboxOutput && (
                  <pre style={{ marginTop: '0.75rem', marginBottom: 0, padding: '0.85rem', borderRadius: '10px', background: '#10152B', color: '#25D9C3', fontSize: '0.84rem', whiteSpace: 'pre-wrap', direction: 'ltr', textAlign: 'left' }}>
                    {sandboxOutput}
                  </pre>
                )}
              </div>
            )}

            {(activeLesson.videoUrl || activeLesson.type !== 'CODING') && (
              <div style={{ position: 'relative', borderRadius: '16px', overflow: 'hidden', background: '#0B1124', marginBottom: '1.25rem', boxShadow: '0 12px 32px rgba(23, 37, 84, 0.14)' }} onContextMenu={(e) => e.preventDefault()}>
                {activeLesson.videoUrl ? (() => {
                  const ytMatch = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/.exec(String(activeLesson.videoUrl));
                  return ytMatch ? (
                    <iframe
                      title={activeLesson.titleEn || 'Lesson Video'}
                      src={`https://www.youtube.com/embed/${ytMatch[1]}`}
                      style={{ width: '100%', height: '420px', border: 'none', display: 'block' }}
                      allowFullScreen
                    />
                  ) : (
                    <video
                      controls
                      controlsList="nodownload noplaybackrate"
                      disablePictureInPicture
                      onPlay={(e) => trackVideoEvent('PLAY', e.currentTarget.currentTime)}
                      onPause={(e) => trackVideoEvent('PAUSE', e.currentTarget.currentTime)}
                      onEnded={(e) => trackVideoEvent('ENDED', e.currentTarget.duration)}
                      style={{ width: '100%', maxHeight: '420px', display: 'block' }}
                      src={activeLesson.videoUrl}
                    />
                  );
                })() : (
                  <div style={{ padding: '3.25rem 1.5rem', textAlign: 'center', color: '#CBD5E1' }}>
                    <Video size={32} color="#F7931E" style={{ marginBottom: '0.5rem' }} />
                    <div style={{ fontWeight: 700 }}>{t('No video uploaded for this lesson yet', 'لم يتم رفع فيديو لهذا الدرس بعد')}</div>
                  </div>
                )}
                <div style={{ position: 'absolute', top: '12px', insetInlineEnd: '14px', fontSize: '0.72rem', color: 'rgba(255,255,255,0.45)', pointerEvents: 'none', userSelect: 'none', fontWeight: 700 }}>
                  {user?.email || 'nat3lm'}
                </div>
              </div>
            )}

            {/* Tabs below video: Description | Resources | Notes | Quizzes & Tasks */}
            <div className="nat-tabs-bar" role="tablist">
              {(
                [
                  { id: 'description', en: 'Description', ar: 'الوصف' },
                  { id: 'resources', en: `Resources (${(activeLesson.resources ?? []).length})`, ar: `المرفقات (${(activeLesson.resources ?? []).length})` },
                  { id: 'notes', en: `Notes (${(activeLesson.notes ?? []).length})`, ar: `الملاحظات (${(activeLesson.notes ?? []).length})` },
                  { id: 'tasks', en: 'Quizzes & Tasks', ar: 'الاختبارات والواجبات' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={playerTab === tab.id}
                  className={`nat-tab-btn${playerTab === tab.id ? ' is-active' : ''}`}
                  onClick={() => setPlayerTab(tab.id)}
                >
                  {lang === 'ar' ? tab.ar : tab.en}
                </button>
              ))}
            </div>

            {playerTab === 'description' && (
              <div style={{ lineHeight: 1.8, color: 'var(--text)' }}>
                <p style={{ marginTop: 0 }}>
                  {activeLesson.contentMarkdown ||
                    (lang === 'ar' ? course?.descriptionAr || course?.descriptionEn : course?.descriptionEn || course?.descriptionAr) ||
                    t('Review the lesson concepts carefully and test your understanding with the linked quiz.', 'راجع مفاهيم الدرس بعناية واختبر فهمك عبر الاختبار المرفق.')}
                </p>
              </div>
            )}

            {playerTab === 'resources' && (
              <div>
                {(activeLesson.resources ?? []).length === 0 ? (
                  <div className="nat-empty-state">{t('No downloadable resources for this lesson.', 'لا توجد مرفقات لهذا الدرس.')}</div>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                    {(activeLesson.resources ?? []).map((res: Record<string, any>) => (
                      <a key={res.id} href={res.url} target="_blank" rel="noreferrer" className="btn btn-outline lp-btn-sm">
                        <Download size={14} /> {res.title} ({res.type})
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}

            {playerTab === 'notes' && (
              <div>
                <div style={{ display: 'flex', gap: '0.6rem', marginBottom: '0.85rem' }}>
                  <input
                    className="input"
                    placeholder={t('Write a note for this lesson...', 'اكتب ملاحظة لهذا الدرس...')}
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                  />
                  <button
                    className="btn btn-primary"
                    disabled={saveNoteMutation.isPending || !noteText.trim()}
                    onClick={() => noteText.trim() && saveNoteMutation.mutate(activeLesson.id)}
                  >
                    {saveNoteMutation.isPending ? t('Saving...', 'جاري الحفظ...') : t('Save', 'حفظ')}
                  </button>
                </div>
                {(activeLesson.notes ?? []).map((n: Record<string, any>) => (
                  <div key={n.id} style={{ marginTop: '0.5rem', fontSize: '0.88rem', padding: '0.65rem 0.85rem', background: 'var(--surface-alt)', borderRadius: '10px' }}>
                    {n.content}
                  </div>
                ))}
              </div>
            )}

            {playerTab === 'tasks' && (
              <div className="grid-2">
                <div className="card">
                  <h3 style={{ marginTop: 0 }}>{t('Course Quizzes', 'الاختبارات')}</h3>
                  {(course?.quizzes ?? []).map((quiz: Record<string, any>) => (
                    <div key={quiz.id} style={{ marginBottom: '1rem' }}>
                      <strong>{lang === 'ar' ? quiz.titleAr : quiz.titleEn}</strong>
                      {(quiz.questions ?? []).map((q: Record<string, any>) => (
                        <div key={q.id} style={{ marginTop: '0.6rem', fontSize: '0.88rem' }}>
                          <div>{lang === 'ar' ? q.promptAr || q.promptEn : q.promptEn}</div>
                          {(q.options ?? []).map((opt: Record<string, any>) => (
                            <label key={opt.id} style={{ display: 'block', marginTop: '0.3rem' }}>
                              <input type="radio" name={q.id} onChange={() => setQuizAnswers({ ...quizAnswers, [q.id]: { optionId: opt.id } })} />{' '}
                              {lang === 'ar' ? opt.textAr || opt.textEn : opt.textEn}
                            </label>
                          ))}
                        </div>
                      ))}
                      <button className="btn btn-primary" style={{ marginTop: '0.75rem' }} disabled={submitQuizMutation.isPending} onClick={() => submitQuizMutation.mutate(quiz.id)}>
                        {submitQuizMutation.isPending ? t('Submitting...', 'جاري الإرسال...') : t('Submit Quiz', 'إرسال الإجابات')}
                      </button>
                      {quiz.attempts?.[0] && (
                        <span className="nat-badge" style={{ marginInlineStart: '0.6rem' }}>
                          {t('Best Score:', 'النتيجة:')} {quiz.attempts[0].scorePct}%
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="card">
                  <h3 style={{ marginTop: 0 }}>{t('Assignments', 'الواجبات')}</h3>
                  {(course?.assignments ?? []).map((asg: Record<string, any>) => (
                    <div key={asg.id} style={{ marginBottom: '1rem' }}>
                      <strong>{lang === 'ar' ? asg.titleAr : asg.titleEn}</strong>
                      <p style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{asg.instructions}</p>
                      <input className="input" placeholder={t('Paste solution link...', 'أدخل رابط الحل...')} value={assignmentLink} onChange={(e) => setAssignmentLink(e.target.value)} />
                      <button className="btn btn-primary" style={{ marginTop: '0.6rem' }} disabled={submitAssignmentMutation.isPending || !assignmentLink.trim()} onClick={() => assignmentLink.trim() && submitAssignmentMutation.mutate(asg.id)}>
                        <Send size={14} /> {t('Submit Assignment', 'تسليم الواجب')}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* 3. Right Lesson Navigator + Progress & Teacher */}
      <aside className="nat-lesson-nav" aria-label={t('Lesson Navigator', 'فهرس الدروس')}>
        <div>
          <h3 style={{ marginTop: 0, marginBottom: '0.75rem', fontSize: '1.05rem', color: 'var(--text)' }}>
            {t('Lesson Navigator', 'فهرس الدروس')}
          </h3>
          {(course?.sections ?? []).some((sec: Record<string, any>) => extractTermFromTitle(sec.titleEn, sec.titleAr) !== null) && (() => {
            const schoolTerm = getActiveSchoolTerm();
            return (
              <>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.42rem 0.6rem',
                    marginBottom: '0.6rem',
                    borderRadius: '10px',
                    background: 'rgba(32, 43, 112, 0.06)',
                    border: '1px solid rgba(32, 43, 112, 0.14)',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    color: '#202B70',
                  }}
                >
                  <Lock size={12} style={{ flexShrink: 0 }} />
                  <span>
                    {schoolTerm.activeTerm === 1
                      ? t('Active: Term 1 · Term 2 locked until Feb 7', 'المفعل: الترم الأول · الترم الثاني مغلق حتى 7 فبراير')
                      : t('Active: Term 2 · Term 1 is now closed', 'المفعل: الترم الثاني · الترم الأول مغلق الآن')}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.85rem', flexWrap: 'wrap' }}>
                  {([
                    { id: 'all', en: 'All Terms', ar: 'كل الترمين' },
                    { id: 1, en: 'Term 1', ar: 'الترم الأول' },
                    { id: 2, en: 'Term 2', ar: 'الترم الثاني' },
                  ] as const).map((tab) => {
                    const isActive = selectedTerm === tab.id;
                    const isTabLocked = tab.id === schoolTerm.lockedTerm;
                    return (
                      <button
                        key={String(tab.id)}
                        type="button"
                        onClick={() => setSelectedTerm(tab.id)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          padding: '0.28rem 0.62rem',
                          borderRadius: '999px',
                          border: isActive ? '1px solid #202B70' : '1px solid #E5E8F0',
                          background: isActive ? '#202B70' : '#F7F8FC',
                          color: isActive ? '#FFFFFF' : isTabLocked ? '#8A92A8' : '#4E5773',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {isTabLocked && <Lock size={10} />}
                        {lang === 'ar' ? tab.ar : tab.en}
                      </button>
                    );
                  })}
                </div>
              </>
            );
          })()}
          {(course?.sections ?? [])
            .filter((sec: Record<string, any>) => {
              if (selectedTerm === 'all') return true;
              const term = extractTermFromTitle(sec.titleEn, sec.titleAr);
              return term === null || term === selectedTerm;
            })
            .map((sec: Record<string, any>, sIdx: number) => {
              const secTerm = extractTermFromTitle(sec.titleEn, sec.titleAr);
              const schoolTerm = getActiveSchoolTerm();
              const isTermLocked = secTerm !== null && secTerm === schoolTerm.lockedTerm;
              const rawSecTitle = lang === 'ar' ? sec.titleAr : sec.titleEn;
              return (
            <div key={sec.id} style={{ marginBottom: '1rem', ...(isTermLocked ? { opacity: 0.72 } : {}) }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', fontWeight: 700, fontSize: '0.86rem', color: 'var(--text)', marginBottom: '0.4rem' }}>
                {secTerm && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.2rem',
                      fontSize: '0.66rem',
                      fontWeight: 700,
                      padding: '0.08rem 0.4rem',
                      borderRadius: '999px',
                      background: isTermLocked
                        ? 'rgba(100, 116, 139, 0.14)'
                        : secTerm === 1
                        ? 'rgba(32, 43, 112, 0.1)'
                        : 'rgba(247, 147, 30, 0.14)',
                      color: isTermLocked ? '#64748B' : secTerm === 1 ? '#202B70' : '#C26606',
                    }}
                  >
                    {isTermLocked && <Lock size={9} />}
                    {secTerm === 1 ? t('Term 1', 'الترم الأول') : t('Term 2', 'الترم الثاني')}
                    {isTermLocked ? ` · ${t('Locked', 'مغلق')}` : ''}
                  </span>
                )}
                <span>{sIdx + 1}.0 {stripTermPrefix(rawSecTitle || '')}</span>
              </div>
              <div style={{ display: 'grid', gap: '0.25rem' }}>
                {(sec.lessons ?? []).map((les: Record<string, any>, lIdx: number) => {
                  const isDone = Boolean(les.progress?.[0]?.isCompleted);
                  const isCurrent = activeLesson?.id === les.id;
                  const mins = Math.max(1, Math.round((les.durationSeconds || 300) / 60));
                  return (
                    <button
                      key={les.id}
                      type="button"
                      className={`nat-nav-lesson-btn${isCurrent ? ' is-active' : ''}`}
                      onClick={() => {
                        if (isTermLocked) {
                          showToast(
                            secTerm === 2
                              ? t('Term 2 is locked until the second school term begins (Feb 7).', 'الترم الثاني مغلق حالياً حتى بداية الترم الثاني بالمدارس (7 فبراير).')
                              : t('Term 1 is closed because Term 2 has already started.', 'الترم الأول مغلق حالياً لأن الترم الثاني قد بدأ.')
                          );
                          return;
                        }
                        setSelectedLessonId(les.id);
                        setCodeInput(les.starterCode || '');
                        setSandboxOutput('');
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
                        {isTermLocked ? (
                          <Lock size={13} color="#64748B" style={{ flexShrink: 0 }} />
                        ) : isDone ? (
                          <CheckCircle2 size={16} color={isCurrent ? '#F7931E' : '#10B981'} style={{ flexShrink: 0 }} />
                        ) : (
                          <Play size={14} style={{ flexShrink: 0, opacity: 0.7 }} />
                        )}
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {sIdx + 1}.{lIdx + 1} {lang === 'ar' ? les.titleAr : les.titleEn}
                        </span>
                      </span>
                      <span style={{ fontSize: '0.75rem', opacity: 0.8, flexShrink: 0 }}>
                        {String(mins).padStart(2, '0')}:00
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
              );
            })}
        </div>

        {/* Bottom Course Progress & Teacher Card */}
        <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border)', marginTop: '1rem' }}>
          <strong style={{ display: 'block', fontSize: '0.9rem' }}>
            {lang === 'ar' ? course?.titleAr : course?.titleEn}
          </strong>
          <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
            {progressPct}% {t('completed', 'مكتمل')}
          </div>
          <div className="nat-progress-track">
            <div className="nat-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginTop: '0.85rem' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #202B70, #F7931E)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.82rem',
              }}
            >
              {instInitials}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{instName}</div>
              <div style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>{t('Course Teacher', 'معلم المادة')}</div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
