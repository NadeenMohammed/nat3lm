export interface FallbackCategory {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  topicsEn: string[];
  topicsAr: string[];
}

export type SchoolSubjectSlug =
  | 'arabic'
  | 'english'
  | 'mathematics'
  | 'science'
  | 'social-studies'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'history'
  | 'geography'
  | 'programming-ai'
  | 'philosophy-logic'
  | 'psychology-sociology';

export interface FallbackCourse {
  id: string;
  slug: string;
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'KIDS';
  price: number;
  discountPrice?: number;
  isFree: boolean;
  isFeatured?: boolean;
  durationHours: number;
  durationMinutes: number;
  enrolledCount: number;
  rating: number;
  reviewCount: number;
  badge?: 'BEST_SELLER' | 'POPULAR' | 'TRENDING';
  coverTheme: SchoolSubjectSlug;
  category: FallbackCategory;
  instructor: { profile: { displayName: string; displayNameAr?: string } };
  _count: { enrollments: number };
}

export const fallbackCategories: FallbackCategory[] = [
  {
    id: 'arabic',
    slug: 'arabic',
    nameEn: 'Arabic Language',
    nameAr: 'اللغة العربية',
    descriptionEn: 'Reading, Literature, Grammar (Nahw), Morphology (Sarf), Writing, Spelling, Listening & Story.',
    descriptionAr: 'القراءة، النصوص والأدب، النحو، الصرف، التعبير والكتابة، الإملاء، الاستماع والتحدث، القصة.',
    topicsEn: ['Reading', 'Literature & Texts', 'Grammar (Nahw)', 'Morphology (Sarf)', 'Writing', 'Spelling', 'Listening & Speaking', 'Story'],
    topicsAr: ['القراءة', 'النصوص والأدب', 'النحو', 'الصرف', 'التعبير والكتابة', 'الإملاء', 'الاستماع والتحدث', 'القصة'],
  },
  {
    id: 'english',
    slug: 'english',
    nameEn: 'English Language',
    nameAr: 'اللغة الإنجليزية',
    descriptionEn: 'Vocabulary, Grammar, Reading, Writing, Listening, and Speaking.',
    descriptionAr: 'المفردات، القواعد، القراءة، الكتابة، الاستماع، والتحدث.',
    topicsEn: ['Vocabulary', 'Grammar', 'Reading', 'Writing', 'Listening', 'Speaking'],
    topicsAr: ['Vocabulary', 'Grammar', 'Reading', 'Writing', 'Listening', 'Speaking'],
  },
  {
    id: 'math',
    slug: 'mathematics',
    nameEn: 'Mathematics',
    nameAr: 'الرياضيات',
    descriptionEn: 'Algebra, Geometry, Statistics, and Calculus by grade.',
    descriptionAr: 'الجبر، الهندسة، الإحصاء، والتفاضل والتكامل حسب الصف.',
    topicsEn: ['Algebra', 'Geometry', 'Statistics', 'Calculus'],
    topicsAr: ['Algebra', 'Geometry', 'Statistics', 'Calculus'],
  },
  {
    id: 'science',
    slug: 'science',
    nameEn: 'Science',
    nameAr: 'العلوم',
    descriptionEn: 'Physics, Chemistry, Biology, and Earth Science.',
    descriptionAr: 'الفيزياء، الكيمياء، الأحياء، وعلوم الأرض حسب المقرر.',
    topicsEn: ['Physics', 'Chemistry', 'Biology', 'Earth Science'],
    topicsAr: ['Physics', 'Chemistry', 'Biology', 'Earth Science'],
  },
  {
    id: 'social-studies',
    slug: 'social-studies',
    nameEn: 'Social Studies',
    nameAr: 'الدراسات الاجتماعية',
    descriptionEn: 'History, Geography, and National Identity.',
    descriptionAr: 'التاريخ، الجغرافيا، والهوية الوطنية.',
    topicsEn: ['History', 'Geography', 'National Identity'],
    topicsAr: ['History', 'Geography', 'National Identity'],
  },
  {
    id: 'physics',
    slug: 'physics',
    nameEn: 'Physics',
    nameAr: 'الفيزياء',
    descriptionEn: 'Mechanics, Waves, Electricity, and Modern Physics.',
    descriptionAr: 'الميكانيكا، الموجات، الكهربية، والفيزياء الحديثة حسب المنهج.',
    topicsEn: ['Mechanics', 'Waves', 'Electricity', 'Modern Physics'],
    topicsAr: ['Mechanics', 'Waves', 'Electricity', 'Modern Physics'],
  },
  {
    id: 'chemistry',
    slug: 'chemistry',
    nameEn: 'Chemistry',
    nameAr: 'الكيمياء',
    descriptionEn: 'Atomic Structure, Chemical Bonding, Reactions, and Organic Chemistry.',
    descriptionAr: 'بنية الذرة، الروابط الكيميائية، التفاعلات، والكيمياء العضوية.',
    topicsEn: ['Atomic Structure', 'Chemical Bonding', 'Reactions', 'Organic Chemistry'],
    topicsAr: ['Atomic Structure', 'Chemical Bonding', 'Reactions', 'Organic Chemistry'],
  },
  {
    id: 'biology',
    slug: 'biology',
    nameEn: 'Biology',
    nameAr: 'الأحياء',
    descriptionEn: 'Cell Biology, Genetics, Human Biology, and Ecology.',
    descriptionAr: 'بيولوجيا الخلية، الوراثة، بيولوجيا الإنسان، وعلم البيئة.',
    topicsEn: ['Cell Biology', 'Genetics', 'Human Biology', 'Ecology'],
    topicsAr: ['Cell Biology', 'Genetics', 'Human Biology', 'Ecology'],
  },
  {
    id: 'history',
    slug: 'history',
    nameEn: 'History',
    nameAr: 'التاريخ',
    descriptionEn: 'Historical Eras, Key Events, Figures, and Historical Analysis.',
    descriptionAr: 'العصور التاريخية، الأحداث، الشخصيات، والتحليل التاريخي.',
    topicsEn: ['Historical Eras', 'Events', 'Figures', 'Analysis'],
    topicsAr: ['العصور التاريخية', 'الأحداث', 'الشخصيات', 'التحليل التاريخي'],
  },
  {
    id: 'geography',
    slug: 'geography',
    nameEn: 'Geography',
    nameAr: 'الجغرافيا',
    descriptionEn: 'Physical, Human, Economic, and Political Geography.',
    descriptionAr: 'الجغرافيا الطبيعية، البشرية، الاقتصادية والسياسية.',
    topicsEn: ['Physical Geography', 'Human Geography', 'Economic & Political'],
    topicsAr: ['الجغرافيا الطبيعية', 'البشرية', 'الاقتصادية والسياسية'],
  },
  {
    id: 'programming-ai',
    slug: 'programming-ai',
    nameEn: 'Programming & AI',
    nameAr: 'البرمجة والذكاء الاصطناعي',
    descriptionEn: 'Programming, Algorithms, Computational Thinking, and AI Concepts.',
    descriptionAr: 'البرمجة، الخوارزميات، التفكير الحسابي، ومفاهيم الذكاء الاصطناعي.',
    topicsEn: ['Programming', 'Algorithms', 'Computational Thinking', 'AI Concepts'],
    topicsAr: ['Programming', 'Algorithms', 'Computational Thinking', 'AI Concepts'],
  },
  {
    id: 'philosophy-logic',
    slug: 'philosophy-logic',
    nameEn: 'Philosophy & Logic',
    nameAr: 'الفلسفة والمنطق',
    descriptionEn: 'Philosophy, Critical Thinking, Logic, and Reasoning.',
    descriptionAr: 'الفلسفة، التفكير النقدي، المنطق والاستدلال.',
    topicsEn: ['Philosophy', 'Critical Thinking', 'Logic & Reasoning'],
    topicsAr: ['الفلسفة', 'التفكير النقدي', 'المنطق والاستدلال'],
  },
  {
    id: 'psychology-sociology',
    slug: 'psychology-sociology',
    nameEn: 'Psychology & Sociology',
    nameAr: 'علم النفس والاجتماع',
    descriptionEn: 'Psychology, Behavior, Sociology, and Social Phenomena.',
    descriptionAr: 'علم النفس، السلوك، علم الاجتماع والظواهر الاجتماعية.',
    topicsEn: ['Psychology', 'Behavior', 'Sociology & Social Phenomena'],
    topicsAr: ['علم النفس', 'السلوك', 'علم الاجتماع والظواهر الاجتماعية'],
  },
];

const grades = [
  { id: 'first-preparatory', en: '1st Preparatory', ar: 'الأول الإعدادي', stage: 'preparatory', price: 249 },
  { id: 'second-preparatory', en: '2nd Preparatory', ar: 'الثاني الإعدادي', stage: 'preparatory', price: 249 },
  { id: 'third-preparatory', en: '3rd Preparatory', ar: 'الثالث الإعدادي', stage: 'preparatory', price: 249 },
  { id: 'first-secondary', en: '1st Secondary', ar: 'الأول الثانوي', stage: 'secondary', price: 399 },
  { id: 'second-secondary', en: '2nd Secondary', ar: 'الثاني الثانوي', stage: 'secondary', price: 399 },
  { id: 'third-secondary', en: '3rd Secondary', ar: 'الثالث الثانوي', stage: 'secondary', price: 499 },
];

const subjectBySlug = Object.fromEntries(
  fallbackCategories.map((category) => [category.slug, category])
) as Record<SchoolSubjectSlug, FallbackCategory>;

export const subjectsByGrade: Record<string, SchoolSubjectSlug[]> = {
  'first-preparatory': ['arabic', 'english', 'mathematics', 'science', 'social-studies', 'programming-ai'],
  'second-preparatory': ['arabic', 'english', 'mathematics', 'science', 'social-studies', 'programming-ai'],
  'third-preparatory': ['arabic', 'english', 'mathematics', 'science', 'social-studies', 'programming-ai'],
  'first-secondary': ['arabic', 'english', 'mathematics', 'physics', 'chemistry', 'biology', 'history', 'geography', 'philosophy-logic', 'programming-ai'],
  'second-secondary': ['arabic', 'english', 'mathematics', 'physics', 'chemistry', 'biology', 'history', 'geography', 'philosophy-logic', 'psychology-sociology'],
  'third-secondary': ['arabic', 'english', 'mathematics', 'physics', 'chemistry', 'biology', 'history', 'geography', 'philosophy-logic', 'psychology-sociology'],
};

export const fallbackCourses: FallbackCourse[] = grades.flatMap((grade) =>
  subjectsByGrade[grade.id].map((subjectSlug) => {
    const category = subjectBySlug[subjectSlug];
    return {
      id: `${grade.id}-${subjectSlug}`,
      slug: `${grade.id}-${subjectSlug}`,
      titleEn: `${grade.en} ${category.nameEn}`,
      titleAr: `${category.nameAr} - ${grade.ar}`,
      subtitleEn: `${grade.en} • 2026–2027 • First & Second Term`,
      subtitleAr: `${grade.ar} • 2026–2027 • الترم الأول والثاني`,
      level: 'INTERMEDIATE',
      price: grade.price,
      discountPrice: Math.max(99, grade.price - 100),
      isFree: false,
      isFeatured: true,
      durationHours: 2,
      durationMinutes: 120,
      enrolledCount: 0,
      rating: 0,
      reviewCount: 0,
      coverTheme: subjectSlug,
      category,
      instructor: { profile: { displayName: 'Ahmed El-Sayed', displayNameAr: 'أحمد السيد' } },
      _count: { enrollments: 0 },
    };
  })
);
