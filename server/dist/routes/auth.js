"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const db_1 = require("../config/db");
const syllabusTemplates_1 = require("../utils/syllabusTemplates");
const router = (0, express_1.Router)();
// Helper to import syllabus template
async function importSyllabusForUser(userId, examType) {
    const templates = syllabusTemplates_1.SYLLABUS_TEMPLATES[examType];
    if (!templates)
        return;
    for (const subjectTemplate of templates) {
        // Check if subject already exists for this user to avoid duplicates
        let subject = await db_1.prisma.subject.findFirst({
            where: { userId, name: subjectTemplate.name }
        });
        if (!subject) {
            subject = await db_1.prisma.subject.create({
                data: {
                    name: subjectTemplate.name,
                    code: subjectTemplate.code,
                    examType: examType,
                    userId: userId
                }
            });
        }
        // Add chapters as tasks
        for (const chapterTemplate of subjectTemplate.chapters) {
            const chapterExists = await db_1.prisma.chapter.findFirst({
                where: {
                    subjectId: subject.id,
                    title: chapterTemplate.title
                }
            });
            if (!chapterExists) {
                await db_1.prisma.chapter.create({
                    data: {
                        title: chapterTemplate.title,
                        estimatedHours: chapterTemplate.estimatedHours,
                        difficulty: chapterTemplate.difficulty,
                        priority: chapterTemplate.priority,
                        status: "BACKLOG", // Default to backlog
                        subjectId: subject.id,
                        checklist: JSON.stringify([
                            { text: "Theory Concept", checked: false },
                            { text: "Detailed Notes", checked: false },
                            { text: "Practice Questions", checked: false },
                            { text: "Revision", checked: false }
                        ])
                    }
                });
            }
        }
    }
    // Log activity
    await db_1.prisma.activity.create({
        data: {
            userId,
            type: "SYLLABUS_IMPORT",
            description: `Imported standard syllabus template for ${examType} with ${templates.length} subjects.`
        }
    });
}
// POST /api/auth/sync - Sync Firebase User in Sqlite DB
router.post("/sync", auth_1.authMiddleware, async (req, res) => {
    try {
        const userPayload = req.user;
        if (!userPayload) {
            return res.status(401).json({ error: "Unauthorized" });
        }
        let user = await db_1.prisma.user.findUnique({
            where: { id: userPayload.id },
            include: { subjects: true }
        });
        if (!user) {
            user = await db_1.prisma.user.create({
                data: {
                    id: userPayload.id,
                    email: userPayload.email,
                    name: userPayload.name || userPayload.email.split("@")[0],
                    examType: null
                },
                include: { subjects: true }
            });
            // Log activity
            await db_1.prisma.activity.create({
                data: {
                    userId: user.id,
                    type: "USER_REGISTER",
                    description: "Registered account on AntiGravity."
                }
            });
        }
        return res.status(200).json({ user });
    }
    catch (error) {
        console.error("Auth sync error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
// GET /api/auth/profile - Get profile data
router.get("/profile", auth_1.authMiddleware, async (req, res) => {
    try {
        const userPayload = req.user;
        if (!userPayload)
            return res.status(401).json({ error: "Unauthorized" });
        const user = await db_1.prisma.user.findUnique({
            where: { id: userPayload.id },
            include: {
                subjects: {
                    include: {
                        chapters: true
                    }
                },
                sprints: true
            }
        });
        if (!user)
            return res.status(404).json({ error: "User not found" });
        return res.status(200).json({ user });
    }
    catch (error) {
        console.error("Get profile error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
// PUT /api/auth/profile - Update profile/exam selection
router.put("/profile", auth_1.authMiddleware, async (req, res) => {
    try {
        const userPayload = req.user;
        if (!userPayload)
            return res.status(401).json({ error: "Unauthorized" });
        const { name, examType } = req.body;
        const currentUser = await db_1.prisma.user.findUnique({
            where: { id: userPayload.id }
        });
        if (!currentUser)
            return res.status(404).json({ error: "User not found" });
        const updatedUser = await db_1.prisma.user.update({
            where: { id: userPayload.id },
            data: {
                name: name !== undefined ? name : currentUser.name,
                examType: examType !== undefined ? examType : currentUser.examType
            }
        });
        // If examType is changed and user has no subjects, automatically import syllabus template
        if (examType && examType !== currentUser.examType) {
            const subjectCount = await db_1.prisma.subject.count({
                where: { userId: userPayload.id }
            });
            if (subjectCount === 0) {
                await importSyllabusForUser(userPayload.id, examType);
            }
        }
        return res.status(200).json({ user: updatedUser });
    }
    catch (error) {
        console.error("Update profile error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
exports.default = router;
