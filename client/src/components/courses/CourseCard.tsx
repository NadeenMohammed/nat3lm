import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Heart, Play, Star, Users } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { fallbackCourses, type SchoolSubjectSlug } from '../../data/catalogFallback';

export type CourseCoverTheme = SchoolSubjectSlug
  | 'fullstack'
  | 'python'
  | 'kids'
  | 'mobile'
  | 'cyber'
  | 'cloud'
  | 'ml'
  | 'design';

export interface CourseMetadata {
  coverTheme: CourseCoverTheme;
  durationMinutes: number;
  durationHours: number;
  enrolledCount: number;
  rating: number | null;
  reviewCount: number;
  badge?: 'BEST_SELLER' | 'POPULAR' | 'TRENDING';
}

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

export function resolveCoverTheme(course: Record<string, any>): CourseCoverTheme {
  const schoolThemes: SchoolSubjectSlug[] = [
    'arabic',
    'english',
    'mathematics',
    'science',
    'physics',
    'chemistry',
    'biology',
    'history',
    'geography',
  ];
  if (schoolThemes.includes(course.category?.slug)) return course.category.slug;
  if (schoolThemes.includes(course.coverTheme)) return course.coverTheme;
  const slug = `${course.slug || ''} ${course.category?.slug || ''} ${course.titleEn || ''}`.toLowerCase();
  if (slug.includes('python')) return 'python';
  if (slug.includes('machine') || slug.includes('ml') || slug.includes('ai') || slug.includes('data')) return 'ml';
  if (slug.includes('kid') || slug.includes('game') || slug.includes('young')) return 'kids';
  if (slug.includes('mobile') || slug.includes('react-native') || slug.includes('ios') || slug.includes('android')) return 'mobile';
  if (slug.includes('cyber') || slug.includes('security') || slug.includes('hack')) return 'cyber';
  if (slug.includes('cloud') || slug.includes('docker') || slug.includes('kubernetes') || slug.includes('devops')) return 'cloud';
  if (slug.includes('design') || slug.includes('ui-ux') || slug.includes('figma')) return 'design';
  return 'fullstack';
}

export function getCourseMetadata(course: Record<string, any>): CourseMetadata {
  const enrolled =
    typeof course.enrolledCount === 'number'
      ? course.enrolledCount
      : typeof course._count?.enrollments === 'number'
        ? course._count.enrollments
        : 0;

  let durationMinutes = typeof course.durationMinutes === 'number' ? course.durationMinutes : 0;
  if (durationMinutes === 0 && Array.isArray(course.sections) && course.sections.length > 0) {
    const totalSeconds = course.sections.reduce((secSum: number, sec: Record<string, any>) => {
      const lessons = Array.isArray(sec.lessons) ? sec.lessons : [];
      return (
        secSum +
        lessons.reduce((lSum: number, l: Record<string, any>) => {
          const secs = typeof l.durationSeconds === 'number' && l.durationSeconds > 0 ? l.durationSeconds : 0;
          return lSum + secs;
        }, 0)
      );
    }, 0);
    durationMinutes = Math.round(totalSeconds / 60);
  }

  const computedHours = Math.round((durationMinutes / 60) * 10) / 10;
  const reviewCount =
    typeof course.reviewCount === 'number'
      ? course.reviewCount
      : typeof course._count?.reviews === 'number'
        ? course._count.reviews
        : Array.isArray(course.reviews)
          ? course.reviews.length
          : 0;

  const rating =
    reviewCount > 0 && typeof course.rating === 'number'
      ? course.rating
      : reviewCount > 0 && Array.isArray(course.reviews) && course.reviews.length > 0
        ? Math.round((course.reviews.reduce((s: number, r: any) => s + Number(r.rating || 0), 0) / course.reviews.length) * 10) / 10
        : null;

  return {
    coverTheme: resolveCoverTheme(course),
    durationMinutes,
    durationHours: typeof course.durationHours === 'number' ? course.durationHours : computedHours,
    enrolledCount: enrolled,
    rating,
    reviewCount,
    badge: course.badge,
  };
}

export function formatCoursePrice(amount: number, lang: 'en' | 'ar'): string {
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-EG', {
    style: 'currency',
    currency: 'EGP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCourseDuration(minutes: number, lang: 'en' | 'ar'): string {
  if (!minutes || minutes <= 0) {
    return lang === 'ar' ? '0 د' : '0m';
  }
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return lang === 'ar' ? `${mins} د` : `${mins}m`;
  if (mins === 0) return lang === 'ar' ? `${hrs} س` : `${hrs}h`;
  return lang === 'ar' ? `${hrs} س ${mins} د` : `${hrs}h ${mins}m`;
}

export function formatEnrolledCount(count: number, lang: 'en' | 'ar'): string {
  if (count >= 1000) {
    const compact = (count / 1000).toFixed(count % 1000 === 0 ? 0 : 1);
    return lang === 'ar' ? `${compact}K` : `${compact}K`;
  }
  return String(count);
}

export function getShortCategoryLabel(course: Record<string, any>, lang: 'en' | 'ar'): string {
  const slug = course.category?.slug;
  if (lang === 'ar') {
    switch (slug) {
      case 'arabic': return 'اللغة العربية';
      case 'english': return 'اللغة الإنجليزية';
      case 'mathematics': return 'الرياضيات';
      case 'science': return 'العلوم';
      case 'physics': return 'الفيزياء';
      case 'chemistry': return 'الكيمياء';
      case 'biology': return 'الأحياء';
      case 'history': return 'التاريخ';
      case 'geography': return 'الجغرافيا';
      default:
        return course.category?.nameAr || course.category?.nameEn || 'مادة دراسية';
    }
  }
  switch (slug) {
    case 'arabic': return 'Arabic';
    case 'english': return 'English';
    case 'mathematics': return 'Mathematics';
    case 'science': return 'Science';
    case 'physics': return 'Physics';
    case 'chemistry': return 'Chemistry';
    case 'biology': return 'Biology';
    case 'history': return 'History';
    case 'geography': return 'Geography';
    default:
      return course.category?.nameEn || course.category?.nameAr || 'Subject';
  }
}

export function getLevelLabel(level: string | undefined, lang: 'en' | 'ar'): string {
  switch (level) {
    case 'BEGINNER':
      return lang === 'ar' ? 'مبتدئ' : 'Beginner';
    case 'INTERMEDIATE':
      return lang === 'ar' ? 'متوسط' : 'Intermediate';
    case 'ADVANCED':
      return lang === 'ar' ? 'متقدم' : 'Advanced';
    case 'KIDS':
      return lang === 'ar' ? 'للأطفال' : 'Kids';
    default:
      return level || (lang === 'ar' ? 'عام' : 'All Levels');
  }
}

export function getBadgeLabel(badge: CourseMetadata['badge'], lang: 'en' | 'ar'): { text: string; variant: string } | null {
  if (badge === 'BEST_SELLER') {
    return { text: lang === 'ar' ? 'الأكثر مبيعاً' : 'BEST SELLER', variant: 'is-bestseller' };
  }
  if (badge === 'POPULAR') {
    return { text: lang === 'ar' ? 'الأكثر طلباً' : 'POPULAR', variant: 'is-popular' };
  }
  if (badge === 'TRENDING') {
    return { text: lang === 'ar' ? 'رائج الآن' : 'TRENDING', variant: 'is-trending' };
  }
  return null;
}

export const CourseThumbnailArt: React.FC<{ theme: CourseCoverTheme; compact?: boolean }> = ({ theme, compact = false }) => {
  if (
    theme === 'arabic' || theme === 'english' || theme === 'mathematics' || theme === 'science'
    || theme === 'social-studies' || theme === 'physics' || theme === 'chemistry' || theme === 'biology'
    || theme === 'history' || theme === 'geography' || theme === 'programming-ai'
    || theme === 'philosophy-logic' || theme === 'psychology-sociology'
  ) {
    const subjects: Record<SchoolSubjectSlug, { mark: string; label: string; arabic: string }> = {
      arabic: { mark: 'ض', label: 'LANGUAGE & LITERATURE', arabic: 'اللغة العربية' },
      english: { mark: 'Aa', label: 'READING & WRITING', arabic: 'اللغة الإنجليزية' },
      mathematics: { mark: 'π', label: 'THINK · SOLVE · PROVE', arabic: 'الرياضيات' },
      science: { mark: 'H₂O', label: 'DISCOVER THE WORLD', arabic: 'العلوم' },
      'social-studies': { mark: '🌍', label: 'HISTORY · GEOGRAPHY · CIVICS', arabic: 'الدراسات الاجتماعية' },
      physics: { mark: 'λ', label: 'MATTER · ENERGY · MOTION', arabic: 'الفيزياء' },
      chemistry: { mark: '⚛', label: 'ATOMS & REACTIONS', arabic: 'الكيمياء' },
      biology: { mark: '✳', label: 'LIFE & LIVING SYSTEMS', arabic: 'الأحياء' },
      history: { mark: '𓂀', label: 'EGYPT THROUGH TIME', arabic: 'التاريخ' },
      geography: { mark: '◎', label: 'PEOPLE · PLACE · PLANET', arabic: 'الجغرافيا' },
      'programming-ai': { mark: '</>', label: 'ALGORITHMS & AI', arabic: 'البرمجة والذكاء الاصطناعي' },
      'philosophy-logic': { mark: 'Φ', label: 'CRITICAL THINKING & LOGIC', arabic: 'الفلسفة والمنطق' },
      'psychology-sociology': { mark: 'Ψ', label: 'MIND & SOCIETY', arabic: 'علم النفس والاجتماع' },
    };
    const subject = subjects[theme];

    return (
      <svg viewBox="0 0 360 190" className={`course-art-svg${compact ? ' is-compact' : ''}`} aria-hidden="true">
        <rect width="360" height="190" fill="#F6F2E9" />
        <path d="M0 148C78 122 131 186 224 155s96-22 136-9v44H0z" fill="#E8E1D2" />
        <circle cx="294" cy="50" r="44" fill="#F28A32" opacity=".16" />
        <circle cx="66" cy="135" r="5" fill="#F28A32" />
        <circle cx="84" cy="153" r="3" fill="#162A72" opacity=".45" />
        <rect x="54" y="37" width="112" height="112" rx="26" fill="#162A72" />
        <path d="M71 55h78v75H71z" fill="#FFFFFF" opacity=".1" />
        {(theme === 'arabic' || theme === 'english') && (
          <>
            <path d="M83 69c13-7 25-7 37 0v48c-12-7-24-7-37 0zm37 0c12-7 24-7 37 0v48c-13-7-25-7-37 0z" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round" />
            <path d="M90 81h20m-20 9h20m17-9h22m-22 9h22" stroke="#F28A32" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
        {theme === 'mathematics' && (
          <>
            <path d="M88 118 106 75l18 43m-29-12h22m14-30 20 48m-19-48 18 48" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="145" cy="66" r="5" fill="#F28A32" />
          </>
        )}
        {(theme === 'science' || theme === 'physics' || theme === 'chemistry' || theme === 'biology') && (
          <>
            <circle cx="110" cy="93" r="26" fill="none" stroke="#FFFFFF" strokeWidth="3" />
            <ellipse cx="110" cy="93" rx="43" ry="15" fill="none" stroke="#F28A32" strokeWidth="3" transform="rotate(-35 110 93)" />
            <circle cx="110" cy="93" r="7" fill="#F28A32" />
            <circle cx="145" cy="72" r="5" fill="#FFFFFF" />
          </>
        )}
        {(theme === 'history' || theme === 'geography') && (
          <>
            <circle cx="110" cy="92" r="34" fill="none" stroke="#FFFFFF" strokeWidth="3" />
            <path d="M77 92h66M110 58c15 15 15 53 0 68m0-68c-15 15-15 53 0 68M86 72c14 8 34 8 48 0m-48 40c14-8 34-8 48 0" fill="none" stroke="#F28A32" strokeWidth="2.5" />
          </>
        )}
        <text x="220" y="99" textAnchor="middle" fill="#162A72" fontSize={theme === 'english' ? 45 : 56} fontWeight="800" fontFamily="Georgia, serif">
          {subject.mark}
        </text>
        <text x="220" y="128" textAnchor="middle" fill="#162A72" fontSize="9" fontWeight="800" letterSpacing="1.3" fontFamily="sans-serif">
          {subject.label}
        </text>
        <rect x="191" y="145" width="58" height="4" rx="2" fill="#F28A32" />
        <text x="180" y="177" textAnchor="middle" fill="#162A72" fontSize="11" fontWeight="700" fontFamily="sans-serif">
          {subject.arabic}
        </text>
      </svg>
    );
  }

  switch (theme) {
    case 'python':
      return (
        <svg viewBox="0 0 360 190" className={`course-art-svg${compact ? ' is-compact' : ''}`} aria-hidden="true">
          <defs>
            <linearGradient id="art-py-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#071326" />
              <stop offset="60%" stopColor="#0C2447" />
              <stop offset="100%" stopColor="#081A33" />
            </linearGradient>
            <linearGradient id="art-py-blue" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id="art-py-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect width="360" height="190" fill="url(#art-py-bg)" />
          <circle cx="180" cy="95" r="78" fill="#2563EB" opacity="0.16" />
          <g opacity="0.22" stroke="#60A5FA" strokeWidth="1">
            <line x1="20" y1="36" x2="105" y2="36" />
            <line x1="20" y1="54" x2="82" y2="54" />
            <line x1="255" y1="138" x2="340" y2="138" />
            <line x1="272" y1="156" x2="340" y2="156" />
          </g>
          <path d="M180 42c-22 0-21 10-21 10v11h22v4h-30s-15-2-15 21 13 22 13 22h8v-11s0-13 13-13h21s12 0 12-12V54s2-12-23-12zm-12 7a4 4 0 1 1 0 8 4 4 0 0 1 0-8z" fill="url(#art-py-blue)" />
          <path d="M182 148c22 0 21-10 21-10v-11h-22v-4h30s15 2 15-21-13-22-13-22h-8v11s0 13-13 13h-21s-12 0-12 12v20s-2 12 23 12zm12-7a4 4 0 1 1 0-8 4 4 0 0 1 0 8z" fill="url(#art-py-gold)" />
        </svg>
      );

    case 'ml':
      return (
        <svg viewBox="0 0 360 190" className={`course-art-svg${compact ? ' is-compact' : ''}`} aria-hidden="true">
          <defs>
            <linearGradient id="art-ml-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#14072E" />
              <stop offset="55%" stopColor="#2A1163" />
              <stop offset="100%" stopColor="#0E173B" />
            </linearGradient>
          </defs>
          <rect width="360" height="190" fill="url(#art-ml-bg)" />
          <circle cx="245" cy="95" r="74" fill="#38BDF8" opacity="0.16" />
          <circle cx="105" cy="95" r="64" fill="#A855F7" opacity="0.2" />
          <g stroke="#C084FC" strokeOpacity="0.45" strokeWidth="1.5">
            <line x1="72" y1="54" x2="152" y2="42" />
            <line x1="72" y1="54" x2="152" y2="95" />
            <line x1="72" y1="95" x2="152" y2="42" />
            <line x1="72" y1="95" x2="152" y2="95" />
            <line x1="72" y1="95" x2="152" y2="148" />
            <line x1="72" y1="136" x2="152" y2="95" />
            <line x1="72" y1="136" x2="152" y2="148" />
            <line x1="152" y1="42" x2="232" y2="68" />
            <line x1="152" y1="95" x2="232" y2="68" />
            <line x1="152" y1="95" x2="232" y2="122" />
            <line x1="152" y1="148" x2="232" y2="122" />
          </g>
          {[54, 95, 136].map((y) => (
            <circle key={`l-${y}`} cx="72" cy={y} r="7" fill="#E879F9" />
          ))}
          {[42, 95, 148].map((y) => (
            <circle key={`m-${y}`} cx="152" cy={y} r="8" fill="#818CF8" />
          ))}
          {[68, 122].map((y) => (
            <circle key={`r-${y}`} cx="232" cy={y} r="8" fill="#25D9C3" />
          ))}
          <rect x="262" y="64" width="66" height="62" rx="14" fill="rgba(56,189,248,0.16)" stroke="#38BDF8" strokeOpacity="0.55" />
          <text x="295" y="106" textAnchor="middle" fill="#E0F2FE" fontSize="30" fontWeight="800" fontFamily="Inter, sans-serif">
            AI
          </text>
        </svg>
      );

    case 'cloud':
      return (
        <svg viewBox="0 0 360 190" className={`course-art-svg${compact ? ' is-compact' : ''}`} aria-hidden="true">
          <defs>
            <linearGradient id="art-cl-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#061630" />
              <stop offset="60%" stopColor="#0B2A5B" />
              <stop offset="100%" stopColor="#071A38" />
            </linearGradient>
          </defs>
          <rect width="360" height="190" fill="url(#art-cl-bg)" />
          <ellipse cx="148" cy="64" rx="46" ry="15" fill="#38BDF8" />
          <path d="M102 64v26c0 8 21 15 46 15s46-7 46-15V64" fill="#0284C7" opacity="0.92" />
          <ellipse cx="148" cy="90" rx="46" ry="15" fill="#0EA5E9" />
          <path d="M102 90v26c0 8 21 15 46 15s46-7 46-15V90" fill="#0369A1" opacity="0.94" />
          <ellipse cx="148" cy="116" rx="46" ry="15" fill="#0284C7" />
          <path d="M102 116v22c0 8 21 15 46 15s46-7 46-15v-22" fill="#075985" />
          <g fill="#25D9C3" opacity="0.85">
            <rect x="224" y="114" width="18" height="36" rx="4" />
            <rect x="250" y="92" width="18" height="58" rx="4" />
            <rect x="276" y="72" width="18" height="78" rx="4" />
            <rect x="302" y="54" width="18" height="96" rx="4" />
          </g>
        </svg>
      );

    case 'kids':
      return (
        <svg viewBox="0 0 360 190" className={`course-art-svg${compact ? ' is-compact' : ''}`} aria-hidden="true">
          <defs>
            <linearGradient id="art-kd-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#064E3B" />
              <stop offset="55%" stopColor="#047857" />
              <stop offset="100%" stopColor="#022C22" />
            </linearGradient>
          </defs>
          <rect width="360" height="190" fill="url(#art-kd-bg)" />
          <circle cx="95" cy="95" r="56" fill="#34D399" opacity="0.18" />
          <rect x="64" y="52" width="84" height="84" rx="18" fill="#10B981" stroke="#A7F3D0" strokeWidth="2.5" />
          <path d="M98 78v32M82 94h32" stroke="#ECFDF5" strokeWidth="8" strokeLinecap="round" />
          <circle cx="128" cy="84" r="5" fill="#FDE047" />
          <circle cx="136" cy="100" r="5" fill="#38BDF8" />
          <g fill="#34D399" opacity="0.85">
            <rect x="190" y="118" width="22" height="32" rx="6" />
            <rect x="224" y="98" width="22" height="52" rx="6" />
            <rect x="258" y="76" width="22" height="74" rx="6" />
            <rect x="292" y="54" width="22" height="96" rx="6" />
          </g>
          <path d="M196 106L235 84L268 66L302 44" fill="none" stroke="#A7F3D0" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'cyber':
      return (
        <svg viewBox="0 0 360 190" className={`course-art-svg${compact ? ' is-compact' : ''}`} aria-hidden="true">
          <defs>
            <linearGradient id="art-cy-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="50%" stopColor="#1E1B4B" />
              <stop offset="100%" stopColor="#090D1F" />
            </linearGradient>
          </defs>
          <rect width="360" height="190" fill="url(#art-cy-bg)" />
          <circle cx="180" cy="96" r="70" fill="#7657FF" opacity="0.2" />
          <path d="M180 34l54 20v38c0 34-23 62-54 72-31-10-54-38-54-72V54l54-20z" fill="rgba(118,87,255,0.28)" stroke="#25D9C3" strokeWidth="3" />
          <rect x="163" y="88" width="34" height="28" rx="6" fill="#25D9C3" />
          <path d="M170 88v-9a10 10 0 0 1 20 0v9" fill="none" stroke="#E2E8F0" strokeWidth="3.5" />
          <circle cx="180" cy="102" r="3.5" fill="#0F172A" />
        </svg>
      );

    case 'design':
      return (
        <svg viewBox="0 0 360 190" className={`course-art-svg${compact ? ' is-compact' : ''}`} aria-hidden="true">
          <defs>
            <linearGradient id="art-ds-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#D97706" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#FBBF24" />
            </linearGradient>
          </defs>
          <rect width="360" height="190" fill="url(#art-ds-bg)" />
          <circle cx="290" cy="40" r="65" fill="#FEF3C7" opacity="0.24" />
          <rect x="44" y="42" width="120" height="106" rx="16" fill="#1E1B4B" opacity="0.92" />
          <rect x="60" y="60" width="44" height="12" rx="6" fill="#25D9C3" />
          <rect x="60" y="82" width="88" height="24" rx="8" fill="#7657FF" />
          <rect x="60" y="114" width="60" height="16" rx="6" fill="#FDE68A" />
          <text x="255" y="106" textAnchor="middle" fill="#1E1B4B" fontSize="34" fontWeight="900" fontFamily="Inter, sans-serif">
            UI/UX
          </text>
        </svg>
      );

    case 'mobile':
      return (
        <svg viewBox="0 0 360 190" className={`course-art-svg${compact ? ' is-compact' : ''}`} aria-hidden="true">
          <defs>
            <linearGradient id="art-mb-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1E1B4B" />
              <stop offset="60%" stopColor="#312E81" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="360" height="190" fill="url(#art-mb-bg)" />
          <circle cx="180" cy="95" r="76" fill="#818CF8" opacity="0.22" />
          <rect x="132" y="24" width="96" height="142" rx="18" fill="#0B1026" stroke="#818CF8" strokeWidth="3" />
          <rect x="164" y="34" width="32" height="5" rx="2.5" fill="#475569" />
          <rect x="146" y="52" width="68" height="36" rx="10" fill="#7657FF" />
          <rect x="146" y="98" width="68" height="14" rx="6" fill="#25D9C3" opacity="0.85" />
          <rect x="146" y="120" width="46" height="12" rx="6" fill="#64748B" />
          <circle cx="80" cy="64" r="18" fill="rgba(37,217,195,0.22)" stroke="#25D9C3" />
          <circle cx="282" cy="126" r="22" fill="rgba(118,87,255,0.26)" stroke="#A78BFA" />
        </svg>
      );

    case 'fullstack':
    default:
      return (
        <svg viewBox="0 0 360 190" className={`course-art-svg${compact ? ' is-compact' : ''}`} aria-hidden="true">
          <defs>
            <linearGradient id="art-fs-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0B1136" />
              <stop offset="55%" stopColor="#261B7A" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="360" height="190" fill="url(#art-fs-bg)" />
          <circle cx="255" cy="56" r="72" fill="#7657FF" opacity="0.28" />
          <rect x="44" y="38" width="168" height="114" rx="14" fill="#0D1433" stroke="#6366F1" strokeOpacity="0.6" strokeWidth="2" />
          <circle cx="62" cy="54" r="4" fill="#F87171" />
          <circle cx="76" cy="54" r="4" fill="#FBBF24" />
          <circle cx="90" cy="54" r="4" fill="#34D399" />
          <rect x="60" y="72" width="76" height="8" rx="4" fill="#818CF8" />
          <rect x="60" y="88" width="118" height="8" rx="4" fill="#25D9C3" />
          <rect x="60" y="104" width="92" height="8" rx="4" fill="#C084FC" />
          <rect x="60" y="120" width="60" height="8" rx="4" fill="#38BDF8" />
          <rect x="228" y="62" width="88" height="66" rx="14" fill="rgba(118,87,255,0.32)" stroke="#A78BFA" strokeWidth="2" />
          <text x="272" y="106" textAnchor="middle" fill="#FFFFFF" fontSize="30" fontWeight="900" fontFamily="Inter, sans-serif">
            {'</>'}
          </text>
        </svg>
      );
  }
};

export interface CourseCardProps {
  course: Record<string, any>;
  to?: string;
  progressPct?: number;
  actionLabel?: string;
}

const FALLBACK_ACCENTS = ['#162A72', '#F28A32', '#203F9A', '#D67224', '#596DAA', '#E6A064'];
function getCourseAccent(key: string): string {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return FALLBACK_ACCENTS[h % FALLBACK_ACCENTS.length];
}

export const CourseCard: React.FC<CourseCardProps> = ({ course, to, progressPct, actionLabel }) => {
  const { lang, t } = usePlatform();
  const [wishlisted, setWishlisted] = useState(false);

  const courseKey = String(course.slug || course.id);
  const meta = getCourseMetadata(course);
  const badgeInfo = getBadgeLabel(meta.badge, lang);

  useEffect(() => {
    setWishlisted(readWishlist().includes(courseKey));
  }, [courseKey]);

  const toggleWishlist = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const list = readWishlist();
    const next = list.includes(courseKey) ? list.filter((item) => item !== courseKey) : [...list, courseKey];
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setWishlisted(next.includes(courseKey));
  };

  const targetUrl = to || `/courses/${course.slug}`;
  const title = lang === 'ar' ? course.titleAr || course.titleEn : course.titleEn || course.titleAr;
  const categoryName = getShortCategoryLabel(course, lang);
  const levelLabel = getLevelLabel(course.level, lang);
  const instructorName =
    (lang === 'ar'
      ? course.instructor?.profile?.displayNameAr || course.instructor?.profile?.displayName
      : course.instructor?.profile?.displayName) || (lang === 'ar' ? 'فريق نَتعلّم' : 'Nat3lm Teachers');
  const effectivePrice = course.discountPrice ?? course.price ?? 0;
  const isFree = Boolean(course.isFree) || Number(effectivePrice) === 0;
  const accentColor = getCourseAccent(course.slug || course.id || title);

  const rawTags = [
    categoryName,
    levelLabel,
    ...(Array.isArray(course.tags) ? course.tags.map((x: unknown) => String(x || '').trim()) : []),
  ].filter(Boolean);
  const uniqueTags: string[] = [];
  const seenTagKeys = new Set<string>();
  for (const tag of rawTags) {
    const key = tag.toLowerCase();
    if (!seenTagKeys.has(key)) {
      seenTagKeys.add(key);
      uniqueTags.push(tag);
    }
  }

  return (
    <Link to={targetUrl} className="unified-course-card">
      <div className="unified-course-cover" style={{ position: 'relative' }}>
        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt={title}
            className="course-art-svg"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <>
            <CourseThumbnailArt theme={meta.coverTheme} />
            <div
              style={{
                position: 'absolute',
                insetInline: 0,
                bottom: 0,
                padding: '0.45rem 0.7rem',
                background: 'linear-gradient(180deg, transparent, rgba(6,10,24,0.88))',
                borderBottom: `3px solid ${accentColor}`,
                color: '#FFFFFF',
                fontSize: '0.72rem',
                fontWeight: 700,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                pointerEvents: 'none',
              }}
            >
              {title}
            </div>
          </>
        )}

        {badgeInfo && (
          <span className={`unified-course-badge ${badgeInfo.variant}`}>
            {badgeInfo.text}
          </span>
        )}

        <button
          type="button"
          className={`unified-course-wishlist${wishlisted ? ' is-saved' : ''}`}
          aria-label={wishlisted ? t('Remove from saved courses', 'إزالة من المحفوظات') : t('Save course', 'حفظ الدورة')}
          aria-pressed={wishlisted}
          onClick={toggleWishlist}
        >
          <Heart size={15} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="unified-course-body">
        <div className="unified-course-tags">
          {uniqueTags.map((tag) => (
            <span key={tag} className="unified-course-tag">{tag}</span>
          ))}
          <span className={`unified-course-tag${isFree ? ' is-free' : ''}`}>
            {isFree ? t('Free', 'مجاني') : t('Paid', 'مدفوع')}
          </span>
        </div>

        <h3 className="unified-course-title">{title}</h3>
        <div className="unified-course-instructor">{instructorName}</div>

        <div className="unified-course-meta">
          <span>
            <Clock size={13} />
            {formatCourseDuration(meta.durationMinutes, lang)}
          </span>
          <span>
            <Users size={13} />
            {formatEnrolledCount(meta.enrolledCount, lang)} {t('enrolled', 'طالب')}
          </span>
        </div>

        {typeof progressPct === 'number' && (
          <div className="unified-course-progress">
            <div className="unified-course-progress-row">
              <span>{t('Progress', 'نسبة الإنجاز')}</span>
              <strong>{Math.round(progressPct)}%</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }} />
            </div>
          </div>
        )}

        <div className="unified-course-footer">
          <div className="unified-course-rating">
            {meta.reviewCount > 0 && meta.rating !== null ? (
              <>
                <Star size={14} fill="#F59E0B" color="#F59E0B" />
                <strong>{meta.rating.toFixed(1)}</strong>
                <span>({meta.reviewCount} {t('reviews', 'تقييم')})</span>
              </>
            ) : (
              <span className="badge badge-mint" style={{ fontSize: '0.72rem', padding: '0.18rem 0.55rem' }}>
                {t('New', 'جديد')}
              </span>
            )}
          </div>

          {actionLabel ? (
            <span className="unified-course-cta">
              <Play size={12} /> {actionLabel}
            </span>
          ) : isFree ? (
            <span className="unified-course-price is-free">{t('Free', 'مجاني')}</span>
          ) : (
            <span className="unified-course-price">
              {course.discountPrice && Number(course.price) > Number(course.discountPrice) && (
                <del>{formatCoursePrice(Number(course.price), lang)}</del>
              )}
              {formatCoursePrice(Number(effectivePrice), lang)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};
