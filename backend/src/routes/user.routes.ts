import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.authUser!.id },
    select: { id: true, email: true, name: true, role: true },
  });
  if (!user) return res.status(404).json({ message: "User not found." });
  res.json(user);
});

router.get("/me/progress", requireAuth, async (req, res) => {
  const [lessons, projects] = await Promise.all([
    prisma.lessonProgress.findMany({
      where: { userId: req.authUser!.id },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.projectProgress.findMany({
      where: { userId: req.authUser!.id },
      orderBy: { updatedAt: "desc" },
    }),
  ]);
  res.json({ lessons, projects });
});

export default router;

