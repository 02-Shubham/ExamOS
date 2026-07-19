import { Router, Response } from "express";
import { authMiddleware, AuthenticatedRequest } from "../middleware/auth";
import { db } from "../config/db";
import * as crypto from "crypto";

const router = Router();

// POST /api/chapters - Create a new chapter under a subject
router.post("/", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { title, estimatedHours, difficulty, priority, subjectId, sprintId } = req.body;
    if (!title || !subjectId) {
      return res.status(400).json({ error: "Chapter title and subjectId are required" });
    }

    // Verify subject belongs to user
    const subjectDoc = await db.collection("subjects").doc(subjectId).get();
    if (!subjectDoc.exists || subjectDoc.data()?.userId !== userId) {
      return res.status(403).json({ error: "Invalid subject ID or unauthorized access" });
    }

    const chapterId = crypto.randomUUID();
    const newChapter = {
      id: chapterId,
      title,
      estimatedHours: estimatedHours ? parseFloat(estimatedHours) : 0,
      difficulty: difficulty || "MEDIUM",
      priority: priority || "MEDIUM",
      status: "BACKLOG",
      subjectId,
      sprintId: sprintId || null,
      notes: "",
      resources: "[]",
      checklist: JSON.stringify([
        { text: "Theory Concept", checked: false },
        { text: "Detailed Notes", checked: false },
        { text: "Practice Questions", checked: false },
        { text: "Revision", checked: false }
      ]),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await db.collection("chapters").doc(chapterId).set(newChapter);

    return res.status(201).json({ chapter: newChapter });
  } catch (error) {
    console.error("Create chapter error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// GET /api/chapters/:id - Get detailed chapter info
router.get("/:id", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params;

    const chapterDoc = await db.collection("chapters").doc(id).get();
    if (!chapterDoc.exists) {
      return res.status(404).json({ error: "Chapter not found" });
    }

    const chapterData = chapterDoc.data();

    // Verify subject belongs to user
    const subjectDoc = await db.collection("subjects").doc(chapterData?.subjectId).get();
    if (!subjectDoc.exists || subjectDoc.data()?.userId !== userId) {
      return res.status(404).json({ error: "Chapter not found" });
    }

    // Fetch sprint details if assigned
    let sprintData = null;
    if (chapterData?.sprintId) {
      const sprintDoc = await db.collection("sprints").doc(chapterData.sprintId).get();
      if (sprintDoc.exists) {
        sprintData = sprintDoc.data();
      }
    }

    const chapter = {
      ...chapterData,
      subject: subjectDoc.data(),
      sprint: sprintData
    };

    return res.status(200).json({ chapter });
  } catch (error) {
    console.error("Get chapter details error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// PATCH /api/chapters/:id - Update chapter fields
router.patch("/:id", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params;
    const updates = req.body;

    const chapterDocRef = db.collection("chapters").doc(id);
    const chapterDoc = await chapterDocRef.get();

    if (!chapterDoc.exists) {
      return res.status(404).json({ error: "Chapter not found" });
    }

    const chapterData = chapterDoc.data() || {};

    // Verify subject belongs to user
    const subjectDoc = await db.collection("subjects").doc(chapterData.subjectId).get();
    if (!subjectDoc.exists || subjectDoc.data()?.userId !== userId) {
      return res.status(404).json({ error: "Chapter not found" });
    }

    // Prepare update data
    const dataToUpdate: any = {};
    const updatableFields = [
      "title",
      "status",
      "difficulty",
      "priority",
      "notes",
      "resources",
      "checklist",
      "sprintId"
    ];

    updatableFields.forEach(field => {
      if (updates[field] !== undefined) {
        dataToUpdate[field] = updates[field];
      }
    });

    if (updates.estimatedHours !== undefined) {
      dataToUpdate.estimatedHours = parseFloat(updates.estimatedHours);
    }

    // Parse checklist if it is object or string to ensure it stores correctly
    if (updates.checklist && typeof updates.checklist !== "string") {
      dataToUpdate.checklist = JSON.stringify(updates.checklist);
    }

    // Parse resources if it is object or string to ensure it stores correctly
    if (updates.resources && typeof updates.resources !== "string") {
      dataToUpdate.resources = JSON.stringify(updates.resources);
    }

    dataToUpdate.updatedAt = new Date().toISOString();

    const mergedData = {
      ...chapterData,
      ...dataToUpdate
    };

    await chapterDocRef.set(mergedData, { merge: true });

    // Check if status changed to COMPLETED to log activity
    if (dataToUpdate.status === "COMPLETED" && chapterData.status !== "COMPLETED") {
      const activityId = crypto.randomUUID();
      await db.collection("activities").doc(activityId).set({
        id: activityId,
        userId,
        type: "CHAPTER_COMPLETE",
        description: `Completed chapter: ${chapterData.title} in ${subjectDoc.data()?.name}`,
        createdAt: new Date().toISOString()
      });
    }

    // Prepare final returning format
    let sprintData = null;
    if (mergedData.sprintId) {
      const sprintDoc = await db.collection("sprints").doc(mergedData.sprintId).get();
      if (sprintDoc.exists) sprintData = sprintDoc.data();
    }

    const chapter = {
      ...mergedData,
      subject: subjectDoc.data(),
      sprint: sprintData
    };

    return res.status(200).json({ chapter });
  } catch (error) {
    console.error("Update chapter error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// DELETE /api/chapters/:id - Delete a chapter
router.delete("/:id", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const { id } = req.params;

    const chapterDocRef = db.collection("chapters").doc(id);
    const chapterDoc = await chapterDocRef.get();

    if (!chapterDoc.exists) {
      return res.status(404).json({ error: "Chapter not found" });
    }

    const chapterData = chapterDoc.data();

    // Verify subject belongs to user
    const subjectDoc = await db.collection("subjects").doc(chapterData?.subjectId).get();
    if (!subjectDoc.exists || subjectDoc.data()?.userId !== userId) {
      return res.status(404).json({ error: "Chapter not found" });
    }

    await chapterDocRef.delete();

    return res.status(200).json({ message: "Chapter deleted successfully" });
  } catch (error) {
    console.error("Delete chapter error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
