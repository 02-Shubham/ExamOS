"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const db_1 = require("../config/db");
const router = (0, express_1.Router)();
// GET /api/sprints - Get all sprints for user
router.get("/", auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId)
            return res.status(401).json({ error: "Unauthorized" });
        const sprints = await db_1.prisma.sprint.findMany({
            where: { userId },
            include: {
                chapters: {
                    include: {
                        subject: true
                    }
                }
            },
            orderBy: { startDate: "desc" }
        });
        return res.status(200).json({ sprints });
    }
    catch (error) {
        console.error("Get sprints error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
// POST /api/sprints - Create a new sprint
router.post("/", auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId)
            return res.status(401).json({ error: "Unauthorized" });
        const { name, startDate, endDate, goal } = req.body;
        if (!name || !startDate || !endDate) {
            return res.status(400).json({ error: "Name, startDate, and endDate are required" });
        }
        // Check if there is already an active sprint, if so, new sprint defaults to PLANNING
        const activeSprint = await db_1.prisma.sprint.findFirst({
            where: { userId, status: "ACTIVE" }
        });
        const sprint = await db_1.prisma.sprint.create({
            data: {
                name,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                goal: goal || "",
                status: activeSprint ? "PLANNING" : "ACTIVE", // Auto-activate if no active sprint
                userId
            }
        });
        // Log Activity
        await db_1.prisma.activity.create({
            data: {
                userId,
                type: "SPRINT_CREATE",
                description: `Created sprint: ${name}`
            }
        });
        return res.status(201).json({ sprint });
    }
    catch (error) {
        console.error("Create sprint error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
// PATCH /api/sprints/:id - Update sprint fields (e.g. status)
router.patch("/:id", auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId)
            return res.status(401).json({ error: "Unauthorized" });
        const { id } = req.params;
        const { name, startDate, endDate, goal, status } = req.body;
        const sprint = await db_1.prisma.sprint.findFirst({
            where: { id, userId }
        });
        if (!sprint) {
            return res.status(404).json({ error: "Sprint not found" });
        }
        // If active status is requested, set other active sprints to PLANNING
        if (status === "ACTIVE") {
            await db_1.prisma.sprint.updateMany({
                where: { userId, status: "ACTIVE" },
                data: { status: "PLANNING" }
            });
        }
        const updatedSprint = await db_1.prisma.sprint.update({
            where: { id },
            data: {
                name: name !== undefined ? name : sprint.name,
                startDate: startDate !== undefined ? new Date(startDate) : sprint.startDate,
                endDate: endDate !== undefined ? new Date(endDate) : sprint.endDate,
                goal: goal !== undefined ? goal : sprint.goal,
                status: status !== undefined ? status : sprint.status
            },
            include: {
                chapters: {
                    include: {
                        subject: true
                    }
                }
            }
        });
        // Log Activity on start or completion
        if (status === "ACTIVE" && sprint.status !== "ACTIVE") {
            await db_1.prisma.activity.create({
                data: {
                    userId,
                    type: "SPRINT_START",
                    description: `Started sprint: ${sprint.name}`
                }
            });
        }
        else if (status === "COMPLETED" && sprint.status !== "COMPLETED") {
            // Auto move all non-completed chapters of this sprint back to Backlog/Todo (or leave sprint assignment but status remains same)
            // Standard behavior: they go to backlog if not completed
            await db_1.prisma.chapter.updateMany({
                where: { sprintId: id, NOT: { status: "COMPLETED" } },
                data: { sprintId: null }
            });
            await db_1.prisma.activity.create({
                data: {
                    userId,
                    type: "SPRINT_COMPLETE",
                    description: `Completed sprint: ${sprint.name}`
                }
            });
        }
        return res.status(200).json({ sprint: updatedSprint });
    }
    catch (error) {
        console.error("Update sprint error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
// POST /api/sprints/:id/chapters - Add chapters to a sprint (or remove by setting sprintId to null)
router.post("/:id/chapters", auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId)
            return res.status(401).json({ error: "Unauthorized" });
        const { id } = req.params; // sprintId (can be "backlog" or a sprint UUID)
        const { chapterIds } = req.body; // array of chapter IDs
        if (!Array.isArray(chapterIds)) {
            return res.status(400).json({ error: "chapterIds must be an array" });
        }
        const actualSprintId = id === "backlog" ? null : id;
        if (actualSprintId) {
            const sprint = await db_1.prisma.sprint.findFirst({
                where: { id: actualSprintId, userId }
            });
            if (!sprint) {
                return res.status(404).json({ error: "Sprint not found" });
            }
        }
        // Update chapters
        await db_1.prisma.chapter.updateMany({
            where: {
                id: { in: chapterIds },
                subject: { userId } // security verification
            },
            data: {
                sprintId: actualSprintId,
                // If moving to active sprint, ensure the status isn't COMPLETED unless already completed. If moving from backlog, keep status.
            }
        });
        return res.status(200).json({ message: "Chapters updated successfully" });
    }
    catch (error) {
        console.error("Sprint chapters update error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
// DELETE /api/sprints/:id - Delete a sprint
router.delete("/:id", auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId)
            return res.status(401).json({ error: "Unauthorized" });
        const { id } = req.params;
        const sprint = await db_1.prisma.sprint.findFirst({
            where: { id, userId }
        });
        if (!sprint) {
            return res.status(404).json({ error: "Sprint not found" });
        }
        await db_1.prisma.sprint.delete({
            where: { id }
        });
        return res.status(200).json({ message: "Sprint deleted successfully" });
    }
    catch (error) {
        console.error("Delete sprint error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
exports.default = router;
