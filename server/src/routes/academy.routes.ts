import { Router } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { requireAcademyAccess, requireAuth, requireRoles } from '../middleware/rbac.middleware.js';

export const academyRouter = Router();

academyRouter.get('/', async (_req, res, next) => {
  try {
    const academies = await prisma.academy.findMany({
      where: { status: 'APPROVED' },
      include: {
        owner: { select: { id: true, profile: true, instructorProfile: true } },
        _count: { select: { courses: true, groups: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ academies });
  } catch (err) {
    next(err);
  }
});

academyRouter.get('/:slug', async (req, res, next) => {
  try {
    const academy = await prisma.academy.findUnique({
      where: { slug: req.params.slug },
      include: {
        owner: { select: { id: true, profile: true, instructorProfile: true } },
        courses: {
          where: { status: 'PUBLISHED' },
          include: { category: true, grade: true, subject: true },
        },
      },
    });
    if (!academy) return res.status(404).json({ error: 'Academy not found' });
    res.json({ academy });
  } catch (err) {
    next(err);
  }
});

const createAcademySchema = z.object({
  slug: z.string().min(3).regex(/^[a-z0-9-]+$/),
  nameEn: z.string().min(2),
  nameAr: z.string().min(2),
  bioEn: z.string().optional(),
  bioAr: z.string().optional(),
});

academyRouter.post(
  '/',
  requireAuth,
  requireRoles('INSTRUCTOR', 'ACADEMY_MANAGER', 'ADMIN', 'SUPER_ADMIN'),
  async (req, res, next) => {
    try {
      const parsed = createAcademySchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });

      const academy = await prisma.academy.create({
        data: {
          ...parsed.data,
          ownerId: req.user!.id,
          status: 'APPROVED',
          members: {
            create: {
              userId: req.user!.id,
              role: req.user!.role,
              permissions: ['ALL'],
            },
          },
        },
      });
      res.status(201).json({ academy });
    } catch (err) {
      next(err);
    }
  }
);

academyRouter.get('/:academyId/question-bank', requireAuth, requireAcademyAccess, async (req, res, next) => {
  try {
    const items = await prisma.questionBankItem.findMany({
      where: { academyId: req.params.academyId.toString() },
      include: { subject: true, grade: true, concept: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

const createQuestionSchema = z.object({
  subjectId: z.string().optional(),
  gradeId: z.string().optional(),
  conceptId: z.string().optional(),
  type: z.enum(['MCQ', 'TRUE_FALSE', 'MULTIPLE_SELECT', 'SHORT_ANSWER', 'ESSAY', 'IMAGE_MCQ', 'CODING']).default('MCQ'),
  promptEn: z.string().min(3),
  promptAr: z.string().min(3),
  imageUrl: z.string().optional(),
  optionsJson: z.array(z.any()).default([]),
  correctAnswer: z.string().optional(),
  explanationEn: z.string().optional(),
  explanationAr: z.string().optional(),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).default('MEDIUM'),
  tagsJson: z.array(z.string()).default([]),
});

academyRouter.post('/:academyId/question-bank', requireAuth, requireAcademyAccess, async (req, res, next) => {
  try {
    const parsed = createQuestionSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });

    const item = await prisma.questionBankItem.create({
      data: {
        ...parsed.data,
        academyId: req.params.academyId.toString(),
        authorId: req.user!.id,
      },
    });
    res.status(201).json({ item });
  } catch (err) {
    next(err);
  }
});

academyRouter.get('/:academyId/groups', requireAuth, requireAcademyAccess, async (req, res, next) => {
  try {
    const groups = await prisma.studentGroup.findMany({
      where: { academyId: req.params.academyId.toString() },
      include: {
        _count: { select: { members: true, announcements: true } },
        announcements: { orderBy: { createdAt: 'desc' }, take: 5 },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ groups });
  } catch (err) {
    next(err);
  }
});

academyRouter.post('/:academyId/groups', requireAuth, requireAcademyAccess, async (req, res, next) => {
  try {
    const nameEn = String(req.body.nameEn || '').trim();
    const nameAr = String(req.body.nameAr || '').trim();
    if (!nameEn || !nameAr) return res.status(400).json({ error: 'Group nameEn and nameAr are required' });

    const joinCode = `NAT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const group = await prisma.studentGroup.create({
      data: {
        academyId: req.params.academyId.toString(),
        teacherId: req.user!.id,
        courseId: req.body.courseId ? String(req.body.courseId) : undefined,
        nameEn,
        nameAr,
        joinCode,
        scheduleText: req.body.scheduleText ? String(req.body.scheduleText) : undefined,
      },
    });
    res.status(201).json({ group });
  } catch (err) {
    next(err);
  }
});
