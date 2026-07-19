"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const db_1 = require("../config/db");
const router = (0, express_1.Router)();
// POST /api/chapters - Create a new chapter under a subject
router.post("/", auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId)
            return res.status(401).json({ error: "Unauthorized" });
        const { title, estimatedHours, difficulty, priority, subjectId, sprintId } = req.body;
        if (!title || !subjectId) {
            return res.status(400).json({ error: "Chapter title and subjectId are required" });
        }
        // Verify subject belongs to user
        const subject = await db_1.prisma.subject.findFirst({
            where: { id: subjectId, userId }
        });
        if (!subject) {
            return res.status(403).json({ error: "Invalid subject ID" });
        }
        const chapter = await db_1.prisma.chapter.create({
            data: {
                title,
                estimatedHours: estimatedHours ? parseFloat(estimatedHours) : 0,
                difficulty: difficulty || "MEDIUM",
                priority: priority || "MEDIUM",
                status: "BACKLOG",
                subjectId,
                sprintId: sprintId || null,
                checklist: JSON.stringify([
                    { text: "Theory Concept", checked: false },
                    { text: "Detailed Notes", checked: false },
                    { text: "Practice Questions", checked: false },
                    { text: "Revision", checked: false }
                ])
            }
        });
        return res.status(201).json({ chapter });
    }
    catch (error) {
        console.error("Create chapter error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
// GET /api/chapters/:id - Get detailed chapter info
router.get("/:id", auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId)
            return res.status(401).json({ error: "Unauthorized" });
        const { id } = req.params;
        const chapter = await db_1.prisma.chapter.findUnique({
            where: { id },
            include: {
                subject: true,
                sprint: true
            }
        });
        if (!chapter || chapter.subject.userId !== userId) {
            return res.status(404).json({ error: "Chapter not found" });
        }
        return res.status(200).json({ chapter });
    }
    catch (error) {
        console.error("Get chapter details error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
// PATCH /api/chapters/:id - Update chapter fields
router.patch("/:id", auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId)
            return res.status(401).json({ error: "Unauthorized" });
        const { id } = req.params;
        const updates = req.body;
        const chapter = await db_1.prisma.chapter.findUnique({
            where: { id },
            include: { subject: true }
        });
        if (!chapter || chapter.subject.userId !== userId) {
            return res.status(404).json({ error: "Chapter not found" });
        }
        // Prepare update data
        const dataToUpdate = {};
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
        const updatedChapter = await db_1.prisma.chapter.update({
            where: { id },
            data: dataToUpdate,
            include: {
                subject: true,
                sprint: true
            }
        });
        // Check if status changed to COMPLETED to log activity
        if (dataToUpdate.status === "COMPLETED" && chapter.status !== "COMPLETED") {
            await db_1.prisma.activity.create({
                data: {
                    userId,
                    type: "CHAPTER_COMPLETE",
                    description: `Completed chapter: ${chapter.title} in ${chapter.subject.name}`
                }
            });
        }
        return res.status(200).json({ chapter: updatedChapter });
    }
    catch (error) {
        console.error("Update chapter error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
// DELETE /api/chapters/:id - Delete a chapter
router.delete("/:id", auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId)
            return res.status(401).json({ error: "Unauthorized" });
        const { id } = req.params;
        const chapter = await db_1.prisma.chapter.findUnique({
            where: { id },
            include: { subject: true }
        });
        if (!chapter || chapter.subject.userId !== userId) {
            return res.status(404).json({ error: "Chapter not found" });
        }
        await db_1.prisma.chapter.delete({
            where: { id }
        });
        return res.status(200).json({ message: "Chapter deleted successfully" });
    }
    catch (error) {
        console.error("Delete chapter error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
exports.default = router;
