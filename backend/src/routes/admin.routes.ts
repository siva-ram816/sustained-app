import { Router } from "express";
import { requireAdmin, requireAuth } from "../middleware/auth";
import { prisma } from "../lib/prisma";
import { z } from "zod";

const router = Router();
router.use(requireAuth, requireAdmin);

const resourceSchema = z.object({
  title: z.string().min(2),
  url: z.url(),
  topic: z.string().min(2).optional().nullable(),
  description: z.string().max(1000).optional().nullable(),
});

const lessonSchema = z.object({
  title: z.string().min(2),
  slug: z.string().min(2),
  topic: z.string().min(2).optional().nullable(),
  level: z.string().min(2).optional().nullable(),
  contentMarkdown: z.string().min(10),
  quiz: z.any().optional().nullable(),
});

const projectSchema = z.object({
  title: z.string().min(2),
  topic: z.string().min(2).optional().nullable(),
  descriptionMarkdown: z.string().min(10),
  instructionsMarkdown: z.string().min(10),
});

router.get("/engagement", async (req, res) => {
  const limitRaw = Number(req.query.limit ?? 50);
  const limit = Number.isFinite(limitRaw) ? Math.min(Math.max(limitRaw, 1), 200) : 50;
  const events = await prisma.engagementLog.findMany({
    take: limit,
    orderBy: { createdAt: "desc" },
    include: { user: { select: { id: true, email: true, name: true } } },
  });
  res.json({ events });
});

router.get("/resources", async (_req, res) => {
  res.json(await prisma.resource.findMany({ orderBy: { createdAt: "desc" } }));
});
router.post("/resources", async (req, res) => {
  const parsed = resourceSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid resource payload." });
  const created = await prisma.resource.create({ data: parsed.data });
  res.status(201).json(created);
});

router.get("/lessons", async (_req, res) => {
  res.json(await prisma.lesson.findMany({ orderBy: { createdAt: "desc" } }));
});
router.post("/lessons", async (req, res) => {
  const parsed = lessonSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid lesson payload." });
  try {
    const created = await prisma.lesson.create({ data: parsed.data });
    res.status(201).json(created);
  } catch {
    res.status(409).json({ message: "Lesson slug already exists." });
  }
});

router.get("/projects", async (_req, res) => {
  res.json(await prisma.project.findMany({ orderBy: { createdAt: "desc" } }));
});
router.post("/projects", async (req, res) => {
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid project payload." });
  const created = await prisma.project.create({ data: parsed.data });
  res.status(201).json(created);
});

export default router;

