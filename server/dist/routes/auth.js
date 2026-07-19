"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const db_1 = require("../config/db");
const syllabusTemplates_1 = require("../utils/syllabusTemplates");
const crypto = __importStar(require("crypto"));
const router = (0, express_1.Router)();
// Helper to import syllabus template
async function importSyllabusForUser(userId, examType) {
    const templates = syllabusTemplates_1.SYLLABUS_TEMPLATES[examType];
    if (!templates)
        return;
    const subjectsRef = db_1.db.collection("subjects");
    const chaptersRef = db_1.db.collection("chapters");
    for (const subjectTemplate of templates) {
        // Check if subject already exists for this user
        const existingSubjects = await subjectsRef
            .where("userId", "==", userId)
            .where("name", "==", subjectTemplate.name)
            .limit(1)
            .get();
        let subjectId;
        if (existingSubjects.empty) {
            subjectId = crypto.randomUUID();
            await subjectsRef.doc(subjectId).set({
                id: subjectId,
                name: subjectTemplate.name,
                code: subjectTemplate.code,
                examType: examType,
                userId: userId,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
        }
        else {
            subjectId = existingSubjects.docs[0].id;
        }
        // Add chapters as tasks
        for (const chapterTemplate of subjectTemplate.chapters) {
            const existingChapters = await chaptersRef
                .where("subjectId", "==", subjectId)
                .where("title", "==", chapterTemplate.title)
                .limit(1)
                .get();
            if (existingChapters.empty) {
                const chapterId = crypto.randomUUID();
                await chaptersRef.doc(chapterId).set({
                    id: chapterId,
                    title: chapterTemplate.title,
                    estimatedHours: chapterTemplate.estimatedHours,
                    difficulty: chapterTemplate.difficulty,
                    priority: chapterTemplate.priority,
                    status: "BACKLOG",
                    subjectId: subjectId,
                    sprintId: null,
                    checklist: JSON.stringify([
                        { text: "Theory Concept", checked: false },
                        { text: "Detailed Notes", checked: false },
                        { text: "Practice Questions", checked: false },
                        { text: "Revision", checked: false }
                    ]),
                    notes: "",
                    resources: "[]",
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                });
            }
        }
    }
    // Log activity
    const activityId = crypto.randomUUID();
    await db_1.db.collection("activities").doc(activityId).set({
        id: activityId,
        userId,
        type: "SYLLABUS_IMPORT",
        description: `Imported standard syllabus template for ${examType} with ${templates.length} subjects.`,
        createdAt: new Date().toISOString()
    });
}
// POST /api/auth/sync - Sync Firebase User in Firestore
router.post("/sync", auth_1.authMiddleware, async (req, res) => {
    try {
        const userPayload = req.user;
        if (!userPayload) {
            return res.status(401).json({ error: "Unauthorized" });
        }
        const userDocRef = db_1.db.collection("users").doc(userPayload.id);
        const userDoc = await userDocRef.get();
        let userData;
        if (!userDoc.exists) {
            userData = {
                id: userPayload.id,
                email: userPayload.email,
                name: userPayload.name || userPayload.email.split("@")[0],
                examType: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            await userDocRef.set(userData);
            // Log activity
            const activityId = crypto.randomUUID();
            await db_1.db.collection("activities").doc(activityId).set({
                id: activityId,
                userId: userPayload.id,
                type: "USER_REGISTER",
                description: "Registered account on AntiGravity.",
                createdAt: new Date().toISOString()
            });
        }
        else {
            userData = userDoc.data();
        }
        return res.status(200).json({ user: userData });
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
        const userDoc = await db_1.db.collection("users").doc(userPayload.id).get();
        if (!userDoc.exists)
            return res.status(404).json({ error: "User not found" });
        const userData = userDoc.data();
        // Fetch subjects and sprints for this user
        const subjectsSnap = await db_1.db.collection("subjects").where("userId", "==", userPayload.id).get();
        const subjectsList = [];
        for (const doc of subjectsSnap.docs) {
            const sub = doc.data();
            const chaptersSnap = await db_1.db.collection("chapters").where("subjectId", "==", sub.id).get();
            sub.chapters = chaptersSnap.docs.map(d => d.data());
            subjectsList.push(sub);
        }
        const sprintsSnap = await db_1.db.collection("sprints").where("userId", "==", userPayload.id).get();
        const sprintsList = sprintsSnap.docs.map(doc => doc.data());
        const user = {
            ...userData,
            subjects: subjectsList,
            sprints: sprintsList
        };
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
        const userDocRef = db_1.db.collection("users").doc(userPayload.id);
        const userDoc = await userDocRef.get();
        if (!userDoc.exists)
            return res.status(404).json({ error: "User not found" });
        const currentUserData = userDoc.data() || {};
        const updatedData = {
            ...currentUserData,
            name: name !== undefined ? name : currentUserData.name,
            examType: examType !== undefined ? examType : currentUserData.examType,
            updatedAt: new Date().toISOString()
        };
        await userDocRef.set(updatedData, { merge: true });
        // If examType is changed and user has no subjects, automatically import syllabus template
        if (examType && examType !== currentUserData.examType) {
            const subjectsSnap = await db_1.db.collection("subjects")
                .where("userId", "==", userPayload.id)
                .limit(1)
                .get();
            if (subjectsSnap.empty) {
                await importSyllabusForUser(userPayload.id, examType);
            }
        }
        return res.status(200).json({ user: updatedData });
    }
    catch (error) {
        console.error("Update profile error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
exports.default = router;
