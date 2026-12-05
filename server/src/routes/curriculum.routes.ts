import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { requireAuth, requireRoles } from '../middleware/rbac.middleware.js';

export const curriculumRouter = Router();

curriculumRouter.get('/tree', async (_req, res, next) => {
  try {
    const [years, stages, tracks, terms, subjects, versions] = await Promise.all([
      prisma.academicYear.findMany({ orderBy: { code: 'desc' } }),
      prisma.educationalStage.findMany({
        orderBy: { position: 'asc' },
        include: { grades: { orderBy: { position: 'asc' } } },
      }),
      prisma.track.findMany({ orderBy: { slug: 'asc' } }),
      prisma.term.findMany({ orderBy: { position: 'asc' } }),
      prisma.subject.findMany({ orderBy: { nameEn: 'asc' } }),
      prisma.curriculumVersion.findMany({ where: { isActive: true } }),
    ]);

    res.json({ years, stages, tracks, terms, subjects, versions });
  } catch (err) {
    next(err);
  }
});

curriculumRouter.get('/units', async (req, res, next) => {
  try {
    const gradeId = req.query.gradeId ? String(req.query.gradeId) : undefined;
    const subjectId = req.query.subjectId ? String(req.query.subjectId) : undefined;
    const termId = req.query.termId ? String(req.query.termId) : undefined;

    const units = await prisma.unit.findMany({
      where: {
        ...(gradeId ? { gradeId } : {}),
        ...(subjectId ? { subjectId } : {}),
        ...(termId ? { termId } : {}),
      },
      orderBy: { position: 'asc' },
      include: {
        grade: true,
        subject: true,
        term: true,
        track: true,
        lessons: {
          orderBy: { position: 'asc' },
          include: { concepts: true },
        },
      },
    });
    res.json({ units });
  } catch (err) {
    next(err);
  }
});

const createUnitSchema = z.object({
  curriculumVersionId: z.string().min(1),
  gradeId: z.string().min(1),
  subjectId: z.string().min(1),
  termId: z.string().optional(),
  trackId: z.string().optional(),
  governorate: z.string().optional(),
  titleEn: z.string().min(2),
  titleAr: z.string().min(2),
  position: z.number().int().positive().default(1),
});

curriculumRouter.post(
  '/units',
  requireAuth,
  requireRoles('ADMIN', 'SUPER_ADMIN', 'ACADEMIC_REVIEWER'),
  async (req, res, next) => {
    try {
      const parsed = createUnitSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });

      const unit = await prisma.unit.create({ data: parsed.data });
      await prisma.auditLog.create({
        data: {
          actorId: req.user!.id,
          action: 'CURRICULUM_UNIT_CREATED',
          entityType: 'Unit',
          entityId: unit.id,
        },
      });
      res.status(201).json({ unit });
    } catch (err) {
      next(err);
    }
  }
);

const createConceptSchema = z.object({
  curriculumLessonId: z.string().min(1),
  code: z.string().min(2),
  titleEn: z.string().min(2),
  titleAr: z.string().min(2),
  descriptionEn: z.string().optional(),
  descriptionAr: z.string().optional(),
});

curriculumRouter.post(
  '/concepts',
  requireAuth,
  requireRoles('ADMIN', 'SUPER_ADMIN', 'ACADEMIC_REVIEWER'),
  async (req, res, next) => {
    try {
      const parsed = createConceptSchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });

      const concept = await prisma.concept.create({ data: parsed.data });
      res.status(201).json({ concept });
    } catch (err) {
      next(err);
    }
  }
);
