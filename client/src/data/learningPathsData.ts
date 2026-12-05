import { fallbackCourses, FallbackCourse } from './catalogFallback';

export interface LearningPathCourseItem {
  position: number;
  courseId: string;
  milestoneEn: string;
  milestoneAr: string;
  course: FallbackCourse;
}

export interface LearningPathData {
  id: string;
  slug: string;
  badgeEn: string;
  badgeAr: string;
  accent: 'indigo' | 'mint' | 'violet' | 'sky' | 'amber' | 'emerald';
  titleEn: string;
  titleAr: string;
  subtitleEn: string;
  subtitleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'KIDS';
  estimatedHrs: number;
  weeksEstimate: number;
  projectsCount: number;
  enrolledCount: number;
  rating: number;
  targetRolesEn: string[];
  targetRolesAr: string[];
  skillsEn: string[];
  skillsAr: string[];
  outcomesEn: string[];
  outcomesAr: string[];
  goalKey: 'web' | 'ai' | 'mobile-design' | 'cloud-sec' | 'kids';
  courses: LearningPathCourseItem[];
}

const course = (id: string) => fallbackCourses.find((item) => item.id === id) ?? fallbackCourses[0];

export const fallbackLearningPaths: LearningPathData[] = [
  {
    id: 'lp-preparatory',
    slug: 'preparatory-program',
    badgeEn: 'PREPARATORY',
    badgeAr: 'المرحلة الإعدادية',
    accent: 'indigo',
    titleEn: 'Preparatory Study Program',
    titleAr: 'برنامج المرحلة الإعدادية',
    subtitleEn: 'A complete route for Arabic, English, mathematics, science, history, and geography.',
    subtitleAr: 'مسار متكامل للغة العربية والإنجليزية والرياضيات والعلوم والتاريخ والجغرافيا.',
    descriptionEn: 'Study every subject according to grade and term with lessons, homework, revision, and parent reports.',
    descriptionAr: 'ذاكر كل مادة حسب الصف والترم مع الدروس والواجبات والمراجعة وتقارير ولي الأمر.',
    level: 'BEGINNER',
    estimatedHrs: 120,
    weeksEstimate: 18,
    projectsCount: 12,
    enrolledCount: 3200,
    rating: 4.9,
    targetRolesEn: ['Preparatory Student'],
    targetRolesAr: ['طالب إعدادي'],
    skillsEn: ['Arabic', 'English', 'Mathematics', 'Science'],
    skillsAr: ['اللغة العربية', 'الإنجليزية', 'الرياضيات', 'العلوم'],
    outcomesEn: ['Master grade-level subjects', 'Complete term homework', 'Prepare for each exam'],
    outcomesAr: ['إتقان مواد الصف', 'إنجاز واجبات الترم', 'الاستعداد لكل امتحان'],
    goalKey: 'kids',
    courses: [
      { position: 1, courseId: 'history-3prep', milestoneEn: 'History by term', milestoneAr: 'التاريخ حسب الترم', course: course('history-3prep') },
      { position: 2, courseId: 'geo-3prep', milestoneEn: 'Geography by term', milestoneAr: 'الجغرافيا حسب الترم', course: course('geo-3prep') },
    ],
  },
  {
    id: 'lp-secondary-science',
    slug: 'secondary-science-program',
    badgeEn: 'SECONDARY · SCIENTIFIC',
    badgeAr: 'الثانوي العلمي',
    accent: 'mint',
    titleEn: 'Secondary Scientific Program',
    titleAr: 'برنامج الثانوي العلمي',
    subtitleEn: 'Mathematics, physics, chemistry, and biology for the secondary stage.',
    subtitleAr: 'الرياضيات والفيزياء والكيمياء والأحياء للمرحلة الثانوية.',
    descriptionEn: 'Follow a structured term-based study plan with daily challenges and ministry exam simulations.',
    descriptionAr: 'اتبع خطة مذاكرة منظمة حسب الترم مع تحديات يومية ومحاكاة امتحانات الوزارة.',
    level: 'ADVANCED',
    estimatedHrs: 180,
    weeksEstimate: 28,
    projectsCount: 20,
    enrolledCount: 4100,
    rating: 4.9,
    targetRolesEn: ['Secondary Science Student'],
    targetRolesAr: ['طالب ثانوي علمي'],
    skillsEn: ['Mathematics', 'Physics', 'Chemistry', 'Biology'],
    skillsAr: ['الرياضيات', 'الفيزياء', 'الكيمياء', 'الأحياء'],
    outcomesEn: ['Master scientific units', 'Improve exam accuracy', 'Detect weak points'],
    outcomesAr: ['إتقان الوحدات العلمية', 'تحسين دقة الامتحانات', 'اكتشاف نقاط الضعف'],
    goalKey: 'ai',
    courses: [
      { position: 1, courseId: 'math-3sec', milestoneEn: 'Mathematics', milestoneAr: 'الرياضيات', course: course('math-3sec') },
      { position: 2, courseId: 'physics-3sec', milestoneEn: 'Physics', milestoneAr: 'الفيزياء', course: course('physics-3sec') },
      { position: 3, courseId: 'chemistry-3sec', milestoneEn: 'Chemistry', milestoneAr: 'الكيمياء', course: course('chemistry-3sec') },
      { position: 4, courseId: 'biology-3sec', milestoneEn: 'Biology', milestoneAr: 'الأحياء', course: course('biology-3sec') },
    ],
  },
  {
    id: 'lp-secondary-literary',
    slug: 'secondary-literary-program',
    badgeEn: 'SECONDARY · LITERARY',
    badgeAr: 'الثانوي الأدبي',
    accent: 'amber',
    titleEn: 'Secondary Literary Program',
    titleAr: 'برنامج الثانوي الأدبي',
    subtitleEn: 'Arabic, English, history, geography, and social subjects.',
    subtitleAr: 'اللغة العربية والإنجليزية والتاريخ والجغرافيا والمواد الاجتماعية.',
    descriptionEn: 'Study with organized units, essay practice, previous exams, and detailed progress reports.',
    descriptionAr: 'ذاكر بوحدات منظمة وتدريبات مقالات وامتحانات سابقة وتقارير تقدم تفصيلية.',
    level: 'ADVANCED',
    estimatedHrs: 160,
    weeksEstimate: 26,
    projectsCount: 18,
    enrolledCount: 2900,
    rating: 4.8,
    targetRolesEn: ['Secondary Literary Student'],
    targetRolesAr: ['طالب ثانوي أدبي'],
    skillsEn: ['Arabic', 'English', 'History', 'Geography'],
    skillsAr: ['العربية', 'الإنجليزية', 'التاريخ', 'الجغرافيا'],
    outcomesEn: ['Improve essay writing', 'Master literary units', 'Practice previous exams'],
    outcomesAr: ['تحسين مهارة المقال', 'إتقان الوحدات الأدبية', 'حل الامتحانات السابقة'],
    goalKey: 'mobile-design',
    courses: [
      { position: 1, courseId: 'arabic-3sec', milestoneEn: 'Arabic', milestoneAr: 'اللغة العربية', course: course('arabic-3sec') },
      { position: 2, courseId: 'english-3sec', milestoneEn: 'English', milestoneAr: 'اللغة الإنجليزية', course: course('english-3sec') },
      { position: 3, courseId: 'history-3prep', milestoneEn: 'History', milestoneAr: 'التاريخ', course: course('history-3prep') },
      { position: 4, courseId: 'geo-3prep', milestoneEn: 'Geography', milestoneAr: 'الجغرافيا', course: course('geo-3prep') },
    ],
  },
];
