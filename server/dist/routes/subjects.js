"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const db_1 = require("../config/db");
const router = (0, express_1.Router)();
// GET /api/subjects - Get all subjects with their chapters
router.get("/", auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId)
            return res.status(401).json({ error: "Unauthorized" });
        const subjects = await db_1.prisma.subject.findMany({
            where: { userId },
            include: {
                chapters: {
                    orderBy: { createdAt: "asc" }
                }
            },
            orderBy: { name: "asc" }
        });
        return res.status(200).json({ subjects });
    }
    catch (error) {
        console.error("Get subjects error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
// POST /api/subjects - Create a new custom subject
router.post("/", auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId)
            return res.status(401).json({ error: "Unauthorized" });
        const { name, code } = req.body;
        if (!name || !code) {
            return res.status(400).json({ error: "Subject name and code are required" });
        }
        const currentUser = await db_1.prisma.user.findUnique({
            where: { id: userId }
        });
        const subject = await db_1.prisma.subject.create({
            data: {
                name,
                code,
                examType: currentUser?.examType || "Custom",
                userId
            }
        });
        // Log Activity
        await db_1.prisma.activity.create({
            data: {
                userId,
                type: "SUBJECT_CREATE",
                description: `Created subject: ${name} (${code})`
            }
        });
        return res.status(201).json({ subject });
    }
    catch (error) {
        console.error("Create subject error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
// DELETE /api/subjects/:id - Delete a subject
router.delete("/:id", auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId)
            return res.status(401).json({ error: "Unauthorized" });
        const { id } = req.params;
        const subject = await db_1.prisma.subject.findFirst({
            where: { id, userId }
        });
        if (!subject) {
            return res.status(404).json({ error: "Subject not found" });
        }
        await db_1.prisma.subject.delete({
            where: { id }
        });
        // Log Activity
        await db_1.prisma.activity.create({
            data: {
                userId,
                type: "SUBJECT_DELETE",
                description: `Deleted subject: ${subject.name}`
            }
        });
        return res.status(200).json({ message: "Subject deleted successfully" });
    }
    catch (error) {
        console.error("Delete subject error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
exports.default = router;
