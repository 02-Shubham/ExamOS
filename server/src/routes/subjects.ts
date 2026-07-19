import { Router, Response } from "express";
import { authMiddleware, AuthenticatedRequest } from "../middleware/auth";
import { prisma } from "../config/db";

const router = Router();

// GET /api/subjects - Get all subjects with their chapters
router.get("/", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const subjects = await prisma.subject.findMany({
      where: { userId },
      include: {
        chapters: {
          orderBy: { createdAt: "asc" }
        }
      },
      orderBy: { name: "asc" }
    });

    return res.status(200).json({ subjects });
  } catch (error) {
    console.error("Get subjects error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// POST /api/subjects - Create a new custom subject
router.post("/", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { name, code } = req.body;
    if (!name || !code) {
      return res.status(400).json({ error: "Subject name and code are required" });
    }

    const currentUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    const subject = await prisma.subject.create({
      data: {
        name,
        code,
        examType: currentUser?.examType || "Custom",
        userId
      }
    });

    // Log Activity
    await prisma.activity.create({
      data: {
        userId,
        type: "SUBJECT_CREATE",
        description: `Created subject: ${name} (${code})`
      }
    });

    return res.status(201).json({ subject });
  } catch (error) {
    console.error("Create subject error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// DELETE /api/subjects/:id - Delete a subject
router.delete("/:id", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params;

    const subject = await prisma.subject.findFirst({
      where: { id, userId }
    });

    if (!subject) {
      return res.status(404).json({ error: "Subject not found" });
    }

    await prisma.subject.delete({
      where: { id }
    });

    // Log Activity
    await prisma.activity.create({
      data: {
        userId,
        type: "SUBJECT_DELETE",
        description: `Deleted subject: ${subject.name}`
      }
    });

    return res.status(200).json({ message: "Subject deleted successfully" });
  } catch (error) {
    console.error("Delete subject error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
