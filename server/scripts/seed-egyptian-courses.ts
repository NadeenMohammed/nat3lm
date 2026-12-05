import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const EGYPTIAN_SUBJECTS = [
  {
    slug: 'arabic',
    nameEn: 'Arabic Language',
    nameAr: 'اللغة العربية',
    icon: 'BookOpen',
    branches: [
      { en: 'First: Reading', ar: 'أولًا: القراءة' },
      { en: 'Second: Literature & Texts', ar: 'ثانيًا: النصوص والأدب' },
      { en: 'Third: Grammar (Nahw)', ar: 'ثالثًا: النحو' },
      { en: 'Fourth: Morphology (Sarf)', ar: 'رابعًا: الصرف' },
      { en: 'Fifth: Expression & Writing', ar: 'خامسًا: التعبير والكتابة' },
      { en: 'Sixth: Spelling & Punctuation', ar: 'سادسًا: الإملاء' },
      { en: 'Seventh: Listening & Speaking', ar: 'سابعًا: الاستماع والتحدث' },
      { en: 'Eighth: Story (Novel)', ar: 'ثامنًا: القصة' },
    ],
  },
  {
    slug: 'english',
    nameEn: 'English Language',
    nameAr: 'اللغة الإنجليزية',
    icon: 'Globe',
    branches: [
      { en: 'Vocabulary', ar: 'المفردات (Vocabulary)' },
      { en: 'Grammar', ar: 'القواعد (Grammar)' },
      { en: 'Reading', ar: 'القراءة (Reading)' },
      { en: 'Writing', ar: 'الكتابة (Writing)' },
      { en: 'Listening & Speaking', ar: 'الاستماع والتحدث (Listening & Speaking)' },
    ],
  },
  {
    slug: 'mathematics',
    nameEn: 'Mathematics',
    nameAr: 'الرياضيات',
    icon: 'Calculator',
    branches: [
      { en: 'Algebra', ar: 'الجبر (Algebra)' },
      { en: 'Geometry', ar: 'الهندسة (Geometry)' },
      { en: 'Statistics', ar: 'الإحصاء (Statistics)' },
      { en: 'Calculus', ar: 'التفاضل والتكامل (Calculus)' },
    ],
  },
  {
    slug: 'science',
    nameEn: 'Science',
    nameAr: 'العلوم',
    icon: 'Atom',
    branches: [
      { en: 'Physics', ar: 'الفيزياء (Physics)' },
      { en: 'Chemistry', ar: 'الكيمياء (Chemistry)' },
      { en: 'Biology', ar: 'الأحياء (Biology)' },
      { en: 'Earth Science', ar: 'علوم الأرض (Earth Science)' },
    ],
  },
  {
    slug: 'social-studies',
    nameEn: 'Social Studies',
    nameAr: 'الدراسات الاجتماعية',
    icon: 'Landmark',
    branches: [
      { en: 'History', ar: 'التاريخ (History)' },
      { en: 'Geography', ar: 'الجغرافيا (Geography)' },
      { en: 'National Identity', ar: 'الهوية الوطنية (National Identity)' },
    ],
  },
  {
    slug: 'physics',
    nameEn: 'Physics',
    nameAr: 'الفيزياء',
    icon: 'Zap',
    branches: [
      { en: 'Mechanics', ar: 'الميكانيكا (Mechanics)' },
      { en: 'Waves', ar: 'الموجات (Waves)' },
      { en: 'Electricity', ar: 'الكهربية (Electricity)' },
      { en: 'Modern Physics', ar: 'الفيزياء الحديثة (Modern Physics)' },
    ],
  },
  {
    slug: 'chemistry',
    nameEn: 'Chemistry',
    nameAr: 'الكيمياء',
    icon: 'FlaskConical',
    branches: [
      { en: 'Atomic Structure', ar: 'بنية الذرة (Atomic Structure)' },
      { en: 'Chemical Bonding', ar: 'الروابط الكيميائية (Chemical Bonding)' },
      { en: 'Reactions', ar: 'التفاعلات الكيميائية (Reactions)' },
      { en: 'Organic Chemistry', ar: 'الكيمياء العضوية (Organic Chemistry)' },
    ],
  },
  {
    slug: 'biology',
    nameEn: 'Biology',
    nameAr: 'الأحياء',
    icon: 'Dna',
    branches: [
      { en: 'Cell Biology', ar: 'بيولوجيا الخلية (Cell Biology)' },
      { en: 'Genetics', ar: 'الوراثة (Genetics)' },
      { en: 'Human Biology', ar: 'بيولوجيا الإنسان (Human Biology)' },
      { en: 'Ecology', ar: 'علم البيئة (Ecology)' },
    ],
  },
  {
    slug: 'history',
    nameEn: 'History',
    nameAr: 'التاريخ',
    icon: 'Landmark',
    branches: [
      { en: 'Historical Eras', ar: 'العصور التاريخية' },
      { en: 'Key Events', ar: 'الأحداث التاريخية' },
      { en: 'Historical Figures', ar: 'الشخصيات التاريخية' },
      { en: 'Historical Analysis', ar: 'التحليل التاريخي' },
    ],
  },
  {
    slug: 'geography',
    nameEn: 'Geography',
    nameAr: 'الجغرافيا',
    icon: 'Map',
    branches: [
      { en: 'Physical Geography', ar: 'الجغرافيا الطبيعية' },
      { en: 'Human Geography', ar: 'الجغرافيا البشرية' },
      { en: 'Economic & Political Geography', ar: 'الجغرافيا الاقتصادية والسياسية' },
    ],
  },
  {
    slug: 'programming-ai',
    nameEn: 'Programming & AI',
    nameAr: 'البرمجة والذكاء الاصطناعي',
    icon: 'Code2',
    branches: [
      { en: 'Programming', ar: 'البرمجة (Programming)' },
      { en: 'Algorithms', ar: 'الخوارزميات (Algorithms)' },
      { en: 'Computational Thinking', ar: 'التفكير الحسابي (Computational Thinking)' },
      { en: 'AI Concepts', ar: 'مفاهيم الذكاء الاصطناعي (AI Concepts)' },
    ],
  },
  {
    slug: 'philosophy-logic',
    nameEn: 'Philosophy & Logic',
    nameAr: 'الفلسفة والمنطق',
    icon: 'Brain',
    branches: [
      { en: 'Philosophy', ar: 'الفلسفة' },
      { en: 'Critical Thinking', ar: 'التفكير النقدي' },
      { en: 'Logic & Reasoning', ar: 'المنطق والاستدلال' },
    ],
  },
  {
    slug: 'psychology-sociology',
    nameEn: 'Psychology & Sociology',
    nameAr: 'علم النفس والاجتماع',
    icon: 'Users',
    branches: [
      { en: 'Psychology', ar: 'علم النفس' },
      { en: 'Human Behavior', ar: 'السلوك الإنساني' },
      { en: 'Sociology & Social Phenomena', ar: 'علم الاجتماع والظواهر الاجتماعية' },
    ],
  },
];

const EGYPTIAN_COURSES = [
  {
    slug: 'first-preparatory-arabic',
    categorySlug: 'arabic',
    titleEn: '1st Preparatory Arabic Language',
    titleAr: 'اللغة العربية - الصف الأول الإعدادي',
    subtitleEn: '1st Preparatory • Grammar, Reading & Literature',
    subtitleAr: 'الصف الأول الإعدادي • النحو والقراءة والنصوص',
    price: 249,
    videoUrl: 'https://www.youtube.com/watch?v=kJQP7kiw5Fk',
  },
  {
    slug: 'second-preparatory-mathematics',
    categorySlug: 'mathematics',
    titleEn: '2nd Preparatory Mathematics',
    titleAr: 'الرياضيات - الصف الثاني الإعدادي',
    subtitleEn: '2nd Preparatory • Algebra & Geometry',
    subtitleAr: 'الصف الثاني الإعدادي • الجبر والهندسة',
    price: 249,
    videoUrl: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
  },
  {
    slug: 'third-preparatory-science',
    categorySlug: 'science',
    titleEn: '3rd Preparatory Science',
    titleAr: 'العلوم - الصف الثالث الإعدادي',
    subtitleEn: '3rd Preparatory • Chemical Reactions, Optics & Genetics',
    subtitleAr: 'الصف الثالث الإعدادي • التفاعلات الكيميائية والضوء والوراثة',
    price: 279,
    videoUrl: 'https://www.youtube.com/watch?v=FSyAehMdpyI',
  },
  {
    slug: 'first-secondary-physics',
    categorySlug: 'physics',
    titleEn: '1st Secondary Physics',
    titleAr: 'الفيزياء - الصف الأول الثانوي',
    subtitleEn: '1st Secondary • Motion, Force & Work',
    subtitleAr: 'الصف الأول الثانوي • الحركة والقوة والشغل',
    price: 349,
    videoUrl: 'https://www.youtube.com/watch?v=ZM8ECpBuQYE',
  },
  {
    slug: 'second-secondary-chemistry',
    categorySlug: 'chemistry',
    titleEn: '2nd Secondary Chemistry',
    titleAr: 'الكيمياء - الصف الثاني الثانوي',
    subtitleEn: '2nd Secondary • Atomic Structure & Periodic Table',
    subtitleAr: 'الصف الثاني الثانوي • بنية الذرة والجدول الدوري',
    price: 379,
    videoUrl: 'https://www.youtube.com/watch?v=bka20Q9TN6M',
  },
  {
    slug: 'third-secondary-english',
    categorySlug: 'english',
    titleEn: '3rd Secondary English',
    titleAr: 'اللغة الإنجليزية - الصف الثالث الثانوي',
    subtitleEn: '3rd Secondary • Grammar, Vocabulary & Exam Practice',
    subtitleAr: 'الصف الثالث الثانوي • القواعد والمفردات والتدريب على الامتحان',
    price: 449,
    videoUrl: 'https://www.youtube.com/watch?v=O-6f5wQXSu8',
  },
  {
    slug: 'third-secondary-mathematics',
    categorySlug: 'mathematics',
    titleEn: '3rd Secondary Mathematics',
    titleAr: 'الرياضيات - الصف الثالث الثانوي',
    subtitleEn: '3rd Secondary • Calculus, Algebra & Dynamics',
    subtitleAr: 'الصف الثالث الثانوي • التفاضل والتكامل والجبر والديناميكا',
    price: 499,
    videoUrl: 'https://www.youtube.com/watch?v=WUvTyaaNkzM',
  },
  {
    slug: 'third-secondary-physics',
    categorySlug: 'physics',
    titleEn: '3rd Secondary Physics',
    titleAr: 'الفيزياء - الصف الثالث الثانوي',
    subtitleEn: '3rd Secondary • Electricity, Magnetism & Modern Physics',
    subtitleAr: 'الصف الثالث الثانوي • الكهربية والمغناطيسية والفيزياء الحديثة',
    price: 499,
    videoUrl: 'https://www.youtube.com/watch?v=ZM8ECpBuQYE',
  },
  {
    slug: 'third-secondary-biology',
    categorySlug: 'biology',
    titleEn: '3rd Secondary Biology',
    titleAr: 'الأحياء - الصف الثالث الثانوي',
    subtitleEn: '3rd Secondary • Support, Movement, Hormones & DNA',
    subtitleAr: 'الصف الثالث الثانوي • الدعامة والحركة والهرمونات والحمض النووي',
    price: 449,
    videoUrl: 'https://www.youtube.com/watch?v=8kK2zwjRV0M',
  },
];

async function main() {
  const allowedSlugs = EGYPTIAN_SUBJECTS.map((s) => s.slug);

  // 1. Archive/unpublish any non-Egyptian courses
  const archived = await prisma.course.updateMany({
    where: {
      category: { slug: { notIn: allowedSlugs } },
      status: 'PUBLISHED',
    },
    data: { status: 'REJECTED' },
  });
  console.log(`Archived ${archived.count} non-Egyptian courses.`);

  // 2. Ensure AcademicYear, EducationalStages, CurriculumGrades, Tracks, Categories & Subjects exist
  await prisma.academicYear.upsert({
    where: { code: '2026-2027' },
    create: { code: '2026-2027', nameEn: '2026–2027 Academic Year', nameAr: 'العام الدراسي 2026–2027', isCurrent: true },
    update: { isCurrent: true },
  });

  const prepStage = await prisma.educationalStage.upsert({
    where: { slug: 'preparatory' },
    create: { slug: 'preparatory', nameEn: 'Preparatory Stage', nameAr: 'المرحلة الإعدادية', position: 1 },
    update: { nameEn: 'Preparatory Stage', nameAr: 'المرحلة الإعدادية' },
  });

  const secStage = await prisma.educationalStage.upsert({
    where: { slug: 'secondary' },
    create: { slug: 'secondary', nameEn: 'Secondary Stage', nameAr: 'المرحلة الثانوية', position: 2 },
    update: { nameEn: 'Secondary Stage', nameAr: 'المرحلة الثانوية' },
  });

  const gradesSeed = [
    { slug: 'first-preparatory', stageId: prepStage.id, nameEn: '1st Preparatory', nameAr: 'الأول الإعدادي', position: 1 },
    { slug: 'second-preparatory', stageId: prepStage.id, nameEn: '2nd Preparatory', nameAr: 'الثاني الإعدادي', position: 2 },
    { slug: 'third-preparatory', stageId: prepStage.id, nameEn: '3rd Preparatory', nameAr: 'الثالث الإعدادي', position: 3 },
    { slug: 'first-secondary', stageId: secStage.id, nameEn: '1st Secondary', nameAr: 'الأول الثانوي', position: 4 },
    { slug: 'second-secondary', stageId: secStage.id, nameEn: '2nd Secondary', nameAr: 'الثاني الثانوي', position: 5 },
    { slug: 'third-secondary', stageId: secStage.id, nameEn: '3rd Secondary', nameAr: 'الثالث الثانوي', position: 6 },
  ];
  for (const g of gradesSeed) {
    await prisma.curriculumGrade.upsert({
      where: { slug: g.slug },
      create: g,
      update: { stageId: g.stageId, nameEn: g.nameEn, nameAr: g.nameAr, position: g.position },
    });
  }

  for (const tr of [
    { slug: 'general', nameEn: 'General', nameAr: 'عام' },
    { slug: 'scientific', nameEn: 'Scientific Track', nameAr: 'الشعبة العلمية' },
    { slug: 'literary', nameEn: 'Literary Track', nameAr: 'الشعبة الأدبية' },
  ]) {
    await prisma.track.upsert({
      where: { slug: tr.slug },
      create: tr,
      update: { nameEn: tr.nameEn, nameAr: tr.nameAr },
    });
  }

  for (const sub of EGYPTIAN_SUBJECTS) {
    await prisma.category.upsert({
      where: { slug: sub.slug },
      create: { slug: sub.slug, nameEn: sub.nameEn, nameAr: sub.nameAr, icon: sub.icon },
      update: { nameEn: sub.nameEn, nameAr: sub.nameAr, icon: sub.icon },
    });
    await prisma.subject.upsert({
      where: { slug: sub.slug },
      create: { slug: sub.slug, nameEn: sub.nameEn, nameAr: sub.nameAr, icon: sub.icon },
      update: { nameEn: sub.nameEn, nameAr: sub.nameAr, icon: sub.icon },
    });
  }

  // 3. Find an instructor to own the Egyptian courses
  const instructor =
    (await prisma.user.findFirst({ where: { role: 'INSTRUCTOR', status: 'ACTIVE' } })) ||
    (await prisma.user.findFirst({ where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } } }));

  if (!instructor) {
    console.log('No instructor/admin user found; skipping course creation.');
    return;
  }

  // 4. Upsert Egyptian courses with real YouTube lessons & internal subject branches
  for (const c of EGYPTIAN_COURSES) {
    const subjectMeta = EGYPTIAN_SUBJECTS.find((s) => s.slug === c.categorySlug);
    const category = await prisma.category.findUnique({ where: { slug: c.categorySlug } });
    if (!category || !subjectMeta) continue;

    const existing = await prisma.course.findUnique({
      where: { slug: c.slug },
      include: { sections: true },
    });
    if (!existing) {
      await prisma.course.create({
        data: {
          slug: c.slug,
          instructorId: instructor.id,
          categoryId: category.id,
          titleEn: c.titleEn,
          titleAr: c.titleAr,
          subtitleEn: c.subtitleEn,
          subtitleAr: c.subtitleAr,
          descriptionEn: `${c.subtitleEn} — Structured Egyptian curriculum lessons with video explanations and exam practice.`,
          descriptionAr: `${c.subtitleAr} — شرح منظم للمنهج المصري مع فيديوهات توضيحية وتدريبات امتحانية.`,
          price: c.price,
          status: 'PUBLISHED',
          isFeatured: true,
          publishedAt: new Date(),
          sections: {
            create: subjectMeta.branches.map((branch, idx) => ({
              titleEn: branch.en,
              titleAr: branch.ar,
              position: idx + 1,
              lessons: {
                create: [
                  {
                    titleEn: `${branch.en} — Core Lesson`,
                    titleAr: `${branch.ar} — الشرح الأساسي`,
                    type: 'VIDEO',
                    position: 1,
                    durationSeconds: 900,
                    isFreePreview: idx === 0,
                    videoUrl: c.videoUrl,
                  },
                ],
              },
            })),
          },
        },
      });
    } else {
      await prisma.course.update({
        where: { id: existing.id },
        data: { status: 'PUBLISHED', isFeatured: true },
      });
      // Sync internal branches if course only had the placeholder 1 section
      if (existing.sections.length <= 1 && subjectMeta.branches.length > 1) {
        await prisma.courseSection.deleteMany({ where: { courseId: existing.id } });
        for (let idx = 0; idx < subjectMeta.branches.length; idx++) {
          const branch = subjectMeta.branches[idx];
          await prisma.courseSection.create({
            data: {
              courseId: existing.id,
              titleEn: branch.en,
              titleAr: branch.ar,
              position: idx + 1,
              lessons: {
                create: [
                  {
                    titleEn: `${branch.en} — Core Lesson`,
                    titleAr: `${branch.ar} — الشرح الأساسي`,
                    type: 'VIDEO',
                    position: 1,
                    durationSeconds: 900,
                    isFreePreview: idx === 0,
                    videoUrl: c.videoUrl,
                  },
                ],
              },
            },
          });
        }
      }
    }
  }

  console.log('Egyptian curriculum courses synced with YouTube video links!');

  // 5. Ensure every published Egyptian course has a real Quiz and Assignment
  const publishedCourses = await prisma.course.findMany({
    where: { status: 'PUBLISHED', category: { slug: { in: allowedSlugs } } },
    include: { category: true, _count: { select: { quizzes: true, assignments: true } } },
  });

  for (const course of publishedCourses) {
    if (course._count.quizzes === 0) {
      await prisma.quiz.create({
        data: {
          courseId: course.id,
          titleEn: `${course.titleEn} — Unit 1 Assessment`,
          titleAr: `اختبار الوحدة الأولى — ${course.titleAr}`,
          passingScorePct: 70,
          timeLimitMinutes: 20,
          questions: {
            create: [
              {
                type: 'MCQ',
                promptEn: `Which statement best summarizes the core concept of ${course.category.nameEn} Unit 1?`,
                promptAr: `أي عبارة تلخص المفهوم الأساسي في الوحدة الأولى لمادة ${course.category.nameAr}؟`,
                points: 5,
                position: 1,
                options: {
                  create: [
                    { textEn: 'Understanding foundational rules and applying them step by step', textAr: 'فهم القواعد الأساسية وتطبيقها خطوة بخطوة', isCorrect: true },
                    { textEn: 'Memorizing without solving practice problems', textAr: 'الحفظ بدون حل تدريبات تطبيقية', isCorrect: false },
                    { textEn: 'Skipping concept definitions completely', textAr: 'تجاهل تعريفات المفاهيم بالكامل', isCorrect: false },
                  ],
                },
              },
              {
                type: 'TRUE_FALSE',
                promptEn: `Consistent practice on ${course.category.nameEn} exam questions improves concept mastery.`,
                promptAr: `التدريب المستمر على أسئلة الامتحانات في ${course.category.nameAr} يرفع مستوى الإتقان.`,
                points: 5,
                position: 2,
                options: {
                  create: [
                    { textEn: 'True', textAr: 'صحيح', isCorrect: true },
                    { textEn: 'False', textAr: 'خطأ', isCorrect: false },
                  ],
                },
              },
            ],
          },
        },
      });
    }

    if (course._count.assignments === 0) {
      await prisma.assignment.create({
        data: {
          courseId: course.id,
          titleEn: `${course.titleEn} — Practice Worksheet`,
          titleAr: `واجب تطبيقي — ${course.titleAr}`,
          instructions: `Solve the Unit 1 summary questions for ${course.titleAr} and submit your solution link or notes.`,
          maxScore: 100,
          dueDate: new Date(Date.now() + 7 * 86400000),
        },
      });
    }
  }
  console.log(`Verified quizzes and assignments for ${publishedCourses.length} Egyptian courses!`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
