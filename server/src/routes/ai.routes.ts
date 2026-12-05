import { Router } from 'express';
import { requireAuth, requireRoles } from '../middleware/rbac.middleware.js';
import { prisma } from '../config/prisma.js';
import { runStudentTutorTurn, sanitizeAiPrompt } from '../services/ai.service.js';

export const aiRouter = Router();
aiRouter.use(requireAuth);

// Student AI Tutor — strictly scoped to STUDENT (parents and support agents cannot read private AI conversations)
aiRouter.get('/conversations', requireRoles('STUDENT'), async (req, res, next) => {
  try {
    const conversations = await prisma.aIConversation.findMany({
      where: { userId: req.user!.id },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
      orderBy: { updatedAt: 'desc' },
    });
    res.json({ conversations });
  } catch (err) {
    next(err);
  }
});

aiRouter.post('/tutor', requireRoles('STUDENT'), async (req, res, next) => {
  try {
    const prompt = String(req.body.prompt || '').trim();
    if (!prompt) return res.status(400).json({ error: 'Prompt is required' });

    const result = await runStudentTutorTurn({
      userId: req.user!.id,
      conversationId: req.body.conversationId ? String(req.body.conversationId) : undefined,
      courseId: req.body.courseId ? String(req.body.courseId) : undefined,
      lessonId: req.body.lessonId ? String(req.body.lessonId) : undefined,
      prompt,
      lang: req.body.lang === 'en' ? 'en' : 'ar',
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});

// Teacher AI Copilot — generates drafts only (must be reviewed/approved by teacher before publishing)
aiRouter.post('/copilot/draft', requireRoles('INSTRUCTOR', 'TEACHING_ASSISTANT', 'ACADEMY_MANAGER', 'ADMIN'), async (req, res, next) => {
  try {
    const topic = String(req.body.topic || '').trim();
    const kind = String(req.body.kind || 'LESSON_OUTLINE');
    const lang = req.body.lang === 'en' ? 'en' : 'ar';
    if (!topic) return res.status(400).json({ error: 'Topic is required' });

    const { safeText, flagged } = sanitizeAiPrompt(topic);
    if (flagged) return res.status(400).json({ error: 'Invalid prompt input' });

    const draft =
      lang === 'ar'
        ? {
            isDraft: true,
            requiresTeacherApproval: true,
            kind,
            title: `مسودة مقترحة: ${safeText}`,
            objectives: [
              `فهم المفهوم الأساسي لـ ${safeText}`,
              'تطبيق الخطوات العملية على أمثلة من المنهج المصري',
              'حل 3 أسئلة تقويمية للتأكد من الإتقان',
            ],
          }
        : {
            isDraft: true,
            requiresTeacherApproval: true,
            kind,
            title: `Suggested Draft: ${safeText}`,
            objectives: [
              `Understand the core concept of ${safeText}`,
              'Apply step-by-step problem solving on Egyptian curriculum examples',
              'Complete 3 formative concept questions',
            ],
          };

    res.json({ draft });
  } catch (err) {
    next(err);
  }
});
