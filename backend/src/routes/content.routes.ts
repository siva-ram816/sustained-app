import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/auth";
import { z } from "zod";

const router = Router();

router.get("/lessons", async (req, res) => {
  const topic = typeof req.query.topic === "string" ? req.query.topic : undefined;
  const lessons = await prisma.lesson.findMany({
    where: { isPublished: true, ...(topic ? { topic } : {}) },
    orderBy: { createdAt: "desc" },
  });
  res.json(lessons);
});

router.get("/lessons/:id", async (req, res) => {
  const lessonId = String(req.params.id);
  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson || !lesson.isPublished) return res.status(404).json({ message: "Lesson not found." });
  return res.json(lesson);
});

const quizSchema = z.object({ answers: z.array(z.number().int().nonnegative()) });
router.post("/lessons/:id/quiz/submit", requireAuth, async (req, res) => {
  const parsed = quizSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid quiz payload." });

  const lessonId = String(req.params.id);
  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson || !lesson.quiz) return res.status(404).json({ message: "Quiz not found for lesson." });

  const quiz: any = lesson.quiz;
  const questions = Array.isArray(quiz?.questions) ? quiz.questions : [];
  if (questions.length === 0) return res.status(400).json({ message: "Quiz has no questions." });

  const answers = parsed.data.answers;
  let score = 0;
  questions.forEach((q: any, idx: number) => {
    if (answers[idx] === q.correctIndex) score += 1;
  });

  await prisma.lessonProgress.upsert({
    where: {
      userId_lessonId: {
        userId: req.authUser!.id,
        lessonId: lesson.id,
      },
    },
    update: {
      quizScore: score,
      quizMaxScore: questions.length,
      completedAt: new Date(),
    },
    create: {
      userId: req.authUser!.id,
      lessonId: lesson.id,
      quizScore: score,
      quizMaxScore: questions.length,
      completedAt: new Date(),
    },
  });

  await prisma.engagementLog.create({
    data: {
      userId: req.authUser!.id,
      eventType: "LESSON_QUIZ_SUBMIT",
      lessonId: lesson.id,
      eventData: { score, maxScore: questions.length },
    },
  });

  return res.json({ score, maxScore: questions.length });
});

router.get("/projects", async (_req, res) => {
  const projects = await prisma.project.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: "desc" },
  });
  res.json(projects);
});

router.post("/projects/:id/start", requireAuth, async (req, res) => {
  const projectId = String(req.params.id);
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project || !project.isPublished) return res.status(404).json({ message: "Project not found." });

  await prisma.projectProgress.upsert({
    where: { userId_projectId: { userId: req.authUser!.id, projectId: project.id } },
    update: { status: "IN_PROGRESS" },
    create: { userId: req.authUser!.id, projectId: project.id, status: "IN_PROGRESS" },
  });

  await prisma.engagementLog.create({
    data: { userId: req.authUser!.id, eventType: "PROJECT_START", projectId: project.id },
  });

  res.json({ ok: true });
});

const submitProjectSchema = z.object({
  notes: z.string().max(5000).optional(),
  completionProofUrl: z.url().optional(),
});
router.post("/projects/:id/submit", requireAuth, async (req, res) => {
  const parsed = submitProjectSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid submit payload." });

  const projectId = String(req.params.id);
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project || !project.isPublished) return res.status(404).json({ message: "Project not found." });

  await prisma.projectProgress.upsert({
    where: { userId_projectId: { userId: req.authUser!.id, projectId: project.id } },
    update: {
      status: "SUBMITTED",
      notes: parsed.data.notes,
      completionProofUrl: parsed.data.completionProofUrl,
    },
    create: {
      userId: req.authUser!.id,
      projectId: project.id,
      status: "SUBMITTED",
      notes: parsed.data.notes,
      completionProofUrl: parsed.data.completionProofUrl,
    },
  });

  await prisma.engagementLog.create({
    data: { userId: req.authUser!.id, eventType: "PROJECT_SUBMIT", projectId: project.id },
  });

  res.json({ ok: true });
});

router.get("/resources", async (req, res) => {
  const topic = typeof req.query.topic === "string" ? req.query.topic : undefined;
  const resources = await prisma.resource.findMany({
    where: { isPublished: true, ...(topic ? { topic } : {}) },
    orderBy: { createdAt: "desc" },
  });
  res.json(resources);
});

router.post("/engagement/lesson-view", requireAuth, async (req, res) => {
  const body = z.object({ lessonId: z.string().min(1) }).safeParse(req.body);
  if (!body.success) return res.status(400).json({ message: "Invalid payload." });
  await prisma.engagementLog.create({
    data: {
      userId: req.authUser!.id,
      eventType: "LESSON_VIEW",
      lessonId: body.data.lessonId,
    },
  });
  res.json({ ok: true });
});

export default router;

