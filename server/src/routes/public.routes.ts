import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import {
  computeCourseRating,
  computePublicPlatformStats,
  enrichCourseWithStats,
  getActivePromoBanner,
} from '../services/stats.service.js';

export const publicRouter = Router();

const SCHOOL_SUBJECT_SLUGS = [
  'arabic',
  'english',
  'mathematics',
  'science',
  'social-studies',
  'physics',
  'chemistry',
  'biology',
  'history',
  'geography',
  'programming-ai',
  'philosophy-logic',
  'psychology-sociology',
];

publicRouter.get('/home', async (_req, res, next) => {
  try {
    const [publishedCoursesRaw, rawCategories, learningPaths, instructorsRaw, blogPosts, stats, promoBanner] =
      await Promise.all([
        prisma.course.findMany({
          where: { status: 'PUBLISHED', category: { slug: { in: SCHOOL_SUBJECT_SLUGS } } },
          orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
          include: {
            category: true,
            instructor: { include: { profile: true, instructorProfile: true } },
            reviews: { where: { isVisible: true }, select: { rating: true, isVisible: true } },
            sections: { include: { lessons: { select: { durationSeconds: true } } } },
            _count: { select: { enrollments: true, reviews: true, sections: true } },
          },
        }),
        prisma.category.findMany({
          where: { slug: { in: SCHOOL_SUBJECT_SLUGS } },
          include: {
            courses: {
              where: { status: 'PUBLISHED', category: { slug: { in: SCHOOL_SUBJECT_SLUGS } } },
              orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
              select: {
                id: true,
                slug: true,
                titleEn: true,
                titleAr: true,
                level: true,
                price: true,
                discountPrice: true,
                isFree: true,
                publishedAt: true,
                createdAt: true,
                instructor: {
                  select: {
                    profile: { select: { firstName: true, lastName: true, displayName: true } },
                  },
                },
              },
            },
          },
        }),
        prisma.learningPath.findMany({
          where: {
            courses: {
              some: {
                course: {
                  status: 'PUBLISHED',
                  category: { slug: { in: SCHOOL_SUBJECT_SLUGS } },
                },
              },
            },
          },
          include: {
            courses: {
              where: {
                course: {
                  status: 'PUBLISHED',
                  category: { slug: { in: SCHOOL_SUBJECT_SLUGS } },
                },
              },
              include: { course: true },
              orderBy: { position: 'asc' },
            },
          },
        }),
        prisma.user.findMany({
          where: {
            role: 'INSTRUCTOR',
            status: 'ACTIVE',
            approvalStatus: 'APPROVED',
            coursesCreated: {
              some: {
                status: 'PUBLISHED',
                category: { slug: { in: SCHOOL_SUBJECT_SLUGS } },
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 24,
          select: {
            id: true,
            email: true,
            createdAt: true,
            profile: true,
            instructorProfile: true,
            coursesCreated: {
              where: { status: 'PUBLISHED', category: { slug: { in: SCHOOL_SUBJECT_SLUGS } } },
              include: {
                reviews: { where: { isVisible: true }, select: { rating: true, isVisible: true } },
                _count: { select: { enrollments: true } },
              },
            },
          },
        }),
        prisma.blogPost.findMany({
          where: { isPublished: true },
          take: 3,
          orderBy: { publishedAt: 'desc' },
          include: { author: { include: { profile: true } } },
        }),
        computePublicPlatformStats(),
        getActivePromoBanner(),
      ]);

    const publishedCourses = publishedCoursesRaw.map((c) => enrichCourseWithStats(c));

    const instructors = instructorsRaw.map((inst) => {
      const allReviews = inst.coursesCreated.flatMap((c) => c.reviews);
      const { rating: avgRating, reviewCount: totalReviews } = computeCourseRating(allReviews);
      const totalLearners = inst.coursesCreated.reduce((s, c) => s + c._count.enrollments, 0);
      return {
        ...inst,
        stats: {
          publishedCourses: inst.coursesCreated.length,
          totalLearners,
          totalReviews,
          avgRating,
        },
        _count: { coursesCreated: inst.coursesCreated.length },
      };
    });

    const categories = rawCategories.map((cat) => ({
      ...cat,
      publishedCourseCount: cat.courses.length,
      _count: { courses: cat.courses.length },
    }));

    res.json({
      featuredCourses: publishedCourses,
      publishedCourses,
      categories,
      learningPaths,
      instructors,
      blogPosts,
      stats,
      promoBanner,
    });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/courses', async (req, res, next) => {
  try {
    const { q, category, level, free } = req.query;
    const [courses, categories] = await Promise.all([
      prisma.course.findMany({
        where: {
          status: 'PUBLISHED',
          category: { slug: { in: SCHOOL_SUBJECT_SLUGS } },
          ...(typeof q === 'string' && q.trim()
            ? {
                OR: [
                  { titleEn: { contains: q } },
                  { titleAr: { contains: q } },
                  { descriptionEn: { contains: q } },
                ],
              }
            : {}),
          ...(typeof category === 'string' && category ? { category: { slug: category } } : {}),
          ...(typeof level === 'string' && level ? { level: level as never } : {}),
          ...(free === 'true' ? { isFree: true } : {}),
        },
        include: {
          category: true,
          instructor: { include: { profile: true, instructorProfile: true } },
          reviews: { where: { isVisible: true }, select: { rating: true, isVisible: true } },
          sections: { include: { lessons: { select: { durationSeconds: true } } } },
          _count: { select: { enrollments: true, sections: true, reviews: true } },
        },
        orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      }),
      prisma.category.findMany({
        where: { slug: { in: SCHOOL_SUBJECT_SLUGS } },
        orderBy: { nameEn: 'asc' },
      }),
    ]);
    res.json({ courses: courses.map((c) => enrichCourseWithStats(c)), categories });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/courses/:slug', async (req, res, next) => {
  try {
    const course = await prisma.course.findFirst({
      where: {
        slug: req.params.slug,
        status: 'PUBLISHED',
        category: { slug: { in: SCHOOL_SUBJECT_SLUGS } },
      },
      include: {
        category: true,
        instructor: { include: { profile: true, instructorProfile: true } },
        sections: {
          orderBy: { position: 'asc' },
          include: {
            lessons: {
              orderBy: { position: 'asc' },
              select: {
                id: true,
                titleEn: true,
                titleAr: true,
                type: true,
                durationSeconds: true,
                isFreePreview: true,
                videoUrl: true,
                position: true,
              },
            },
          },
        },
        reviews: {
          where: { isVisible: true },
          include: { user: { include: { profile: true } } },
          orderBy: { createdAt: 'desc' },
        },
        _count: { select: { enrollments: true, reviews: true } },
      },
    });
    if (!course) return res.status(404).json({ error: 'Course not found' });
    // Expose videoUrl only on free-preview lessons (or the first lesson) on the public page
    const safeSections = course.sections.map((sec, sIdx) => ({
      ...sec,
      lessons: sec.lessons.map((les, lIdx) => ({
        ...les,
        videoUrl: les.isFreePreview || (sIdx === 0 && lIdx === 0) ? les.videoUrl : null,
      })),
    }));
    res.json({ course: enrichCourseWithStats({ ...course, sections: safeSections }) });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/verify/:code', async (req, res, next) => {
  try {
    const [cert, settings] = await Promise.all([
      prisma.certificate.findUnique({
        where: { certificateCode: req.params.code.toUpperCase() },
        include: {
          user: { include: { profile: true } },
          course: { include: { instructor: { include: { profile: true } } } },
        },
      }),
      prisma.platformSettings.findUnique({ where: { id: 'default' } }),
    ]);
    if (!cert) return res.status(404).json({ error: 'Certificate ID not found' });
    res.json({ certificate: cert, platformSettings: settings });
  } catch (err) {
    next(err);
  }
});

publicRouter.post('/newsletter', async (req, res, next) => {
  try {
    const email = z.string().email().parse(req.body.email).toLowerCase();
    const language = req.body.language === 'ar' ? 'ar' : 'en';
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      create: { email, language },
      update: { language },
    });
    res.status(201).json({ message: 'Subscribed to CODLY newsletter' });
  } catch (err) {
    next(err);
  }
});

publicRouter.post('/contact', async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().min(2),
      email: z.string().email(),
      phone: z.string().optional(),
      company: z.string().optional(),
      subject: z.string().min(3),
      message: z.string().min(10),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });

    await Promise.all([
      prisma.crmLead.create({
        data: {
          name: parsed.data.name,
          email: parsed.data.email,
          phone: parsed.data.phone || null,
          company: parsed.data.company || null,
          topic: parsed.data.subject,
          notes: parsed.data.message,
          source: 'CONTACT_FORM',
          status: 'NEW',
        },
      }),
      prisma.auditLog.create({
        data: {
          action: 'PUBLIC_CONTACT_FORM',
          entityType: 'ContactInquiry',
          entityId: parsed.data.email,
          metadata: parsed.data,
        },
      }),
    ]);
    res.status(201).json({ message: 'Your inquiry has been received by CODLY Support.' });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/settings', async (_req, res, next) => {
  try {
    const settings = await prisma.platformSettings.upsert({
      where: { id: 'default' },
      create: { id: 'default' },
      update: {},
    });
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

publicRouter.get('/promo-banner', async (_req, res, next) => {
  try {
    const banner = await getActivePromoBanner();
    res.json({ banner });
  } catch (err) {
    next(err);
  }
});

publicRouter.post('/ai-assistant', async (req, res, next) => {
  try {
    const message = String(req.body.message || '').trim();
    const language = req.body.language === 'ar' ? 'ar' : 'en';
    if (!message) return res.status(400).json({ error: 'Message is required' });

    const [courses, categories, teachers] = await Promise.all([
      prisma.course.findMany({
        where: { status: 'PUBLISHED', category: { slug: { in: SCHOOL_SUBJECT_SLUGS } } },
        select: {
          slug: true,
          titleEn: true,
          titleAr: true,
          level: true,
          price: true,
          isFree: true,
          category: { select: { nameEn: true, nameAr: true } },
          instructor: { select: { profile: { select: { displayName: true } }, instructorProfile: { select: { headline: true, headlineAr: true } } } },
        },
        take: 15,
      }),
      prisma.category.findMany({
        where: { slug: { in: SCHOOL_SUBJECT_SLUGS } },
        select: { nameEn: true, nameAr: true },
      }),
      prisma.user.findMany({
        where: { role: 'INSTRUCTOR', status: 'ACTIVE', approvalStatus: 'APPROVED' },
        select: {
          profile: { select: { displayName: true } },
          instructorProfile: { select: { headline: true, headlineAr: true } },
        },
        take: 8,
      }),
    ]);

    const q = message.toLowerCase();
    const matched = courses.filter(
      (c) =>
        c.titleEn.toLowerCase().includes(q) ||
        c.titleAr.toLowerCase().includes(q) ||
        c.category?.nameEn.toLowerCase().includes(q) ||
        c.category?.nameAr.toLowerCase().includes(q) ||
        q.split(/\s+/).some((w) => w.length > 2 && (c.titleEn.toLowerCase().includes(w) || c.titleAr.toLowerCase().includes(w)))
    );

    let reply = '';
    if (q.includes('teacher') || q.includes('instructor') || q.includes('مدرس') || q.includes('معلم') || q.includes('أستاذ')) {
      const teacherList = teachers
        .map((t) => {
          const name = t.profile?.displayName || (language === 'ar' ? 'معلم نتعلم' : 'nat3lm Teacher');
          const headline = language === 'ar' ? t.instructorProfile?.headlineAr || t.instructorProfile?.headline : t.instructorProfile?.headline;
          return `• ${name}${headline ? ` (${headline})` : ''}`;
        })
        .join('\n');
      reply =
        language === 'ar'
          ? teachers.length > 0
            ? `نخبة من المعلمين المعتمدين على منصة nat3lm:\n${teacherList}\nيمكنك تصفح أكاديمياتهم ودوراتهم من صفحة /academies أو /courses.`
            : 'يمكنك تصفح قائمة المعلمين والأكاديميات المعتمدة من صفحة /academies واختيار الصف الدراسي المناسب.'
          : teachers.length > 0
            ? `Featured verified teachers on nat3lm:\n${teacherList}\nExplore their academies and courses at /academies or /courses.`
            : 'Explore our verified teachers and academies at /academies or /courses.';
    } else if (q.includes('subject') || q.includes('grade') || q.includes('curriculum') || q.includes('ماد') || q.includes('مواد') || q.includes('منهج') || q.includes('صف') || q.includes('إعدادي') || q.includes('ثانوي')) {
      const cats = categories.map((c) => (language === 'ar' ? c.nameAr : c.nameEn)).join(language === 'ar' ? '، ' : ', ');
      reply =
        language === 'ar'
          ? `تغطي منصة nat3lm المنهج المصري للمرحلة الإعدادية (الأول، الثاني، الثالث الإعدادي) والمرحلة الثانوية (الأول، الثاني، الثالث الثانوي) في المواد: ${cats}.\nاختر صفك الدراسي من الصفحة الرئيسية أو تصفح شجرة المنهج في /stages.`
          : `nat3lm covers the Egyptian curriculum for Preparatory (1st–3rd) and Secondary (1st–3rd) across: ${cats}.\nSelect your grade on the homepage or explore the curriculum tree at /stages.`;
    } else if (q.includes('exam') || q.includes('quiz') || q.includes('plan') || q.includes('امتحان') || q.includes('اختبار') || q.includes('مذاكرة') || q.includes('أخطاء')) {
      reply =
        language === 'ar'
          ? 'توفر منصة nat3lm اختبارات تقييمية ذكية مرتبطة بمفاهيم المنهج، مع مخطط مذاكرة شخصي ودفتر أخطاء للمراجعة المتكررة في صفحة /student/tools، وتقارير متابعة دقيقة لولي الأمر.'
          : 'nat3lm provides concept-linked smart exams, a personalized Study Planner, and an Error Notebook with spaced repetition at /student/tools, plus Parent Insight progress reports.';
    } else if (q.includes('price') || q.includes('pricing') || q.includes('سعر') || q.includes('اسعار') || q.includes('اشتراك') || q.includes('باقات')) {
      reply =
        language === 'ar'
          ? 'نوفر حصصاً مجانية ودورات وباقات شهرية وسنوية مناسبة لطلاب الإعدادي والثانوي. يمكنك استعراض الباقات في صفحة /pricing أو استخدام كود الخصم عند الاشتراك.'
          : 'We offer free previews, individual courses, and flexible monthly/term packages for Preparatory & Secondary students. Check /pricing for details.';
    } else if (matched.length > 0) {
      const list = matched
        .slice(0, 3)
        .map((c) => `• ${language === 'ar' ? c.titleAr : c.titleEn} (${c.isFree ? (language === 'ar' ? 'مجاني' : 'Free') : `${c.price} EGP`})`)
        .join('\n');
      reply =
        language === 'ar'
          ? `وجدت هذه المقررات المناسبة في منصة nat3lm:\n${list}`
          : `I found these matching courses on nat3lm:\n${list}`;
    } else {
      const cats = categories.map((c) => (language === 'ar' ? c.nameAr : c.nameEn)).join(language === 'ar' ? '، ' : ', ');
      reply =
        language === 'ar'
          ? `أهلاً بك في مساعد nat3lm الذكي! يمكنني مساعدتك في:\n• مواد ومناهج الإعدادي والثانوي (${cats})\n• المعلمين والأكاديميات المعتمدة\n• الامتحانات، خطط المذاكرة، والباقات.\nاكتب سؤالك أو اسم المادة والصف الدراسي!`
          : `Welcome to the nat3lm AI Assistant! I can help you with:\n• Preparatory & Secondary subjects (${cats})\n• Teachers & Academies\n• Exams, Study Plans, and Pricing.\nAsk me about any subject, grade, or teacher!`;
    }

    res.json({
      reply,
      suggestedCourses: (matched.length > 0 ? matched : courses).slice(0, 3),
    });
  } catch (err) {
    next(err);
  }
});
