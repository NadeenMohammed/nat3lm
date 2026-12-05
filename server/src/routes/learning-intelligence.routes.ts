import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { requireAuth } from '../middleware/rbac.middleware.js';
import { computeVideoCoveragePct, mergeWatchRanges, recordConceptAssessment } from '../services/mastery.service.js';

export const learningRouter = Router();
learningRouter.use(requireAuth);

learningRouter.get('/onboarding', async (req, res, next) => {
  try {
    const academicProfile = await prisma.studentAcademicProfile.findUnique({
      where: { userId: req.user!.id },
      include: { grade: { include: { stage: true } }, track: true },
    });
    res.json({ academicProfile });
  } catch (err) {
    next(err);
  }
});

learningRouter.post('/onboarding', async (req, res, next) => {
  try {
    const gradeId = req.body.gradeId ? String(req.body.gradeId) : undefined;
    const trackId = req.body.trackId ? String(req.body.trackId) : undefined;
    const academicYearId = req.body.academicYearId ? String(req.body.academicYearId) : undefined;
    const governorate = req.body.governorate ? String(req.body.governorate) : undefined;

    const academicProfile = await prisma.studentAcademicProfile.upsert({
      where: { userId: req.user!.id },
      create: { userId: req.user!.id, gradeId, trackId, academicYearId, governorate },
      update: { gradeId, trackId, academicYearId, governorate },
      include: { grade: { include: { stage: true } }, track: true },
    });
    res.json({ academicProfile });
  } catch (err) {
    next(err);
  }
});

const videoEventSchema = z.object({
  lessonId: z.string().min(1),
  eventType: z.enum(['PLAY', 'PAUSE', 'SEEK', 'ENDED', 'HEARTBEAT']),
  positionSeconds: z.number().int().min(0),
  playbackRate: z.number().min(0.25).max(4).default(1),
  rangeStart: z.number().int().min(0).optional(),
  rangeEnd: z.number().int().min(0).optional(),
});

learningRouter.post('/video-events', async (req, res, next) => {
  try {
    const parsed = videoEventSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message });

    const { lessonId, eventType, positionSeconds, playbackRate, rangeStart, rangeEnd } = parsed.data;
    const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
    if (!lesson) return res.status(404).json({ error: 'Lesson not found' });

    await prisma.videoEvent.create({
      data: { userId: req.user!.id, lessonId, eventType, positionSeconds, playbackRate },
    });

    if (rangeStart !== undefined && rangeEnd !== undefined && rangeEnd > rangeStart) {
      await prisma.watchRange.create({
        data: { userId: req.user!.id, lessonId, startSecond: rangeStart, endSecond: rangeEnd },
      });
    }

    const ranges = await prisma.watchRange.findMany({
      where: { userId: req.user!.id, lessonId },
      select: { startSecond: true, endSecond: true },
    });
    const mergedRanges = mergeWatchRanges(ranges);
    const videoCoveragePct = computeVideoCoveragePct(mergedRanges, lesson.durationSeconds);

    res.json({
      lessonId,
      videoCoveragePct,
      mergedRanges,
      note: 'Video coverage is tracked separately from concept mastery.',
    });
  } catch (err) {
    next(err);
  }
});

learningRouter.get('/mastery', async (req, res, next) => {
  try {
    const records = await prisma.masteryRecord.findMany({
      where: { userId: req.user!.id },
      include: { concept: { include: { curriculumLesson: { include: { unit: { include: { subject: true } } } } } } },
      orderBy: { masteryScore: 'asc' },
    });
    res.json({ records });
  } catch (err) {
    next(err);
  }
});

learningRouter.post('/mastery/assess', async (req, res, next) => {
  try {
    const conceptId = String(req.body.conceptId || '');
    const scorePct = Number(req.body.scorePct ?? 0);
    if (!conceptId) return res.status(400).json({ error: 'conceptId is required' });
    const record = await recordConceptAssessment(req.user!.id, conceptId, scorePct);
    res.json({ record });
  } catch (err) {
    next(err);
  }
});

learningRouter.get('/study-plan', async (req, res, next) => {
  try {
    const plans = await prisma.learningPlan.findMany({
      where: { userId: req.user!.id, isActive: true },
      include: { tasks: { orderBy: { dueDate: 'asc' } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ plans });
  } catch (err) {
    next(err);
  }
});

learningRouter.post('/study-plan', async (req, res, next) => {
  try {
    const title = String(req.body.title || 'My Weekly Study Plan');
    const dailyMinutes = Math.max(30, Math.min(360, Number(req.body.dailyMinutes || 90)));
    const preferredDaysJson = Array.isArray(req.body.preferredDays) && req.body.preferredDays.length > 0
      ? req.body.preferredDays
      : ['SAT', 'SUN', 'TUE', 'THU'];
    const subjectPrioritiesJson = Array.isArray(req.body.subjectPriorities) ? req.body.subjectPriorities : [];
    const focusSubject = subjectPrioritiesJson[0] ? String(subjectPrioritiesJson[0]) : 'Core Subjects';
    const chunk = Math.max(20, Math.round(dailyMinutes / 2));

    const plan = await prisma.learningPlan.create({
      data: {
        userId: req.user!.id,
        title,
        dailyMinutes,
        preferredDaysJson,
        subjectPrioritiesJson,
        tasks: {
          create: [
            {
              userId: req.user!.id,
              titleEn: `New Lesson: ${focusSubject} Core Concepts`,
              titleAr: `درس جديد: المفاهيم الأساسية (${focusSubject})`,
              taskType: 'LESSON',
              dueDate: new Date(Date.now() + 1 * 86400000),
              durationMinutes: chunk,
            },
            {
              userId: req.user!.id,
              titleEn: 'Practice Questions & Concept Drills',
              titleAr: 'حل أسئلة وتدريبات على المفاهيم',
              taskType: 'PRACTICE',
              dueDate: new Date(Date.now() + 2 * 86400000),
              durationMinutes: chunk,
            },
            {
              userId: req.user!.id,
              titleEn: 'Error Notebook Spaced Repetition',
              titleAr: 'مراجعة دفتر الأخطاء (التكرار المتباعد)',
              taskType: 'ERROR_REVIEW',
              dueDate: new Date(Date.now() + 3 * 86400000),
              durationMinutes: Math.max(20, Math.round(chunk * 0.7)),
            },
            {
              userId: req.user!.id,
              titleEn: 'Unit Revision Summary',
              titleAr: 'مراجعة شاملة على الوحدة',
              taskType: 'REVISION',
              dueDate: new Date(Date.now() + 4 * 86400000),
              durationMinutes: chunk,
            },
            {
              userId: req.user!.id,
              titleEn: 'Timed Exam Simulation',
              titleAr: 'محاكاة امتحان موقوت',
              taskType: 'EXAM_PREP',
              dueDate: new Date(Date.now() + 5 * 86400000),
              durationMinutes: dailyMinutes,
            },
          ],
        },
      },
      include: { tasks: { orderBy: { dueDate: 'asc' } } },
    });
    res.status(201).json({ plan });
  } catch (err) {
    next(err);
  }
});

learningRouter.patch('/study-plan/tasks/:taskId', async (req, res, next) => {
  try {
    const status = req.body.status === 'COMPLETED' ? 'COMPLETED' : 'PENDING';
    const updated = await prisma.studyTask.updateMany({
      where: { id: req.params.taskId, userId: req.user!.id },
      data: { status },
    });
    res.json({ updated: updated.count, status });
  } catch (err) {
    next(err);
  }
});

learningRouter.get('/error-notebook', async (req, res, next) => {
  try {
    const entries = await prisma.errorNotebookEntry.findMany({
      where: { userId: req.user!.id },
      include: { concept: true },
      orderBy: { updatedAt: 'desc' },
    });
    res.json({ entries });
  } catch (err) {
    next(err);
  }
});

learningRouter.post('/error-notebook', async (req, res, next) => {
  try {
    const promptText = String(req.body.promptText || '').trim();
    if (!promptText) return res.status(400).json({ error: 'promptText is required' });

    const entry = await prisma.errorNotebookEntry.create({
      data: {
        userId: req.user!.id,
        questionId: req.body.questionId ? String(req.body.questionId) : undefined,
        conceptId: req.body.conceptId ? String(req.body.conceptId) : undefined,
        lessonId: req.body.lessonId ? String(req.body.lessonId) : undefined,
        promptText,
        userNote: req.body.userNote ? String(req.body.userNote) : undefined,
        status: 'NEEDS_REVIEW',
        nextReviewAt: new Date(Date.now() + 86400000),
      },
    });
    res.status(201).json({ entry });
  } catch (err) {
    next(err);
  }
});

learningRouter.patch('/error-notebook/:entryId', async (req, res, next) => {
  try {
    const status = String(req.body.status || 'RETRY');
    const days = status === 'MASTERED' ? 14 : status === 'RETRY' ? 3 : 1;
    const entry = await prisma.errorNotebookEntry.updateMany({
      where: { id: req.params.entryId, userId: req.user!.id },
      data: {
        status,
        userNote: req.body.userNote !== undefined ? String(req.body.userNote) : undefined,
        reviewCount: { increment: 1 },
        nextReviewAt: new Date(Date.now() + days * 86400000),
      },
    });
    res.json({ updated: entry.count });
  } catch (err) {
    next(err);
  }
});
