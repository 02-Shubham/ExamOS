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
const crypto = __importStar(require("crypto"));
const router = (0, express_1.Router)();
// GET /api/subjects - Get all subjects with their chapters
router.get("/", auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId)
            return res.status(401).json({ error: "Unauthorized" });
        const subjectsSnap = await db_1.db.collection("subjects")
            .where("userId", "==", userId)
            .get();
        const subjects = [];
        for (const doc of subjectsSnap.docs) {
            const sub = doc.data();
            const chaptersSnap = await db_1.db.collection("chapters")
                .where("subjectId", "==", sub.id)
                .get();
            const chapters = chaptersSnap.docs.map(d => d.data());
            // Sort chapters by creation time (simulating orderBy)
            chapters.sort((a, b) => {
                return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
            });
            sub.chapters = chapters;
            subjects.push(sub);
        }
        // Sort subjects by name
        subjects.sort((a, b) => a.name.localeCompare(b.name));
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
        // Fetch user details to get exam type
        const userDoc = await db_1.db.collection("users").doc(userId).get();
        const userData = userDoc.data();
        // Check uniqueness (uniqueness is simulated: search by name)
        const existing = await db_1.db.collection("subjects")
            .where("userId", "==", userId)
            .where("name", "==", name)
            .limit(1)
            .get();
        if (!existing.empty) {
            return res.status(400).json({ error: "Subject with this name already exists" });
        }
        const subjectId = crypto.randomUUID();
        const newSubject = {
            id: subjectId,
            name,
            code,
            examType: userData?.examType || "Custom",
            userId,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        await db_1.db.collection("subjects").doc(subjectId).set(newSubject);
        // Log Activity
        const activityId = crypto.randomUUID();
        await db_1.db.collection("activities").doc(activityId).set({
            id: activityId,
            userId,
            type: "SUBJECT_CREATE",
            description: `Created subject: ${name} (${code})`,
            createdAt: new Date().toISOString()
        });
        return res.status(201).json({ subject: newSubject });
    }
    catch (error) {
        console.error("Create subject error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
// DELETE /api/subjects/:id - Delete a subject and its chapters
router.delete("/:id", auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId)
            return res.status(401).json({ error: "Unauthorized" });
        const { id } = req.params;
        const subjectDocRef = db_1.db.collection("subjects").doc(id);
        const subjectDoc = await subjectDocRef.get();
        if (!subjectDoc.exists || subjectDoc.data()?.userId !== userId) {
            return res.status(404).json({ error: "Subject not found" });
        }
        const subjectName = subjectDoc.data()?.name;
        // Delete subject
        await subjectDocRef.delete();
        // Delete associated chapters
        const chaptersSnap = await db_1.db.collection("chapters").where("subjectId", "==", id).get();
        const batch = db_1.db.batch();
        chaptersSnap.docs.forEach(doc => {
            batch.delete(doc.ref);
        });
        await batch.commit();
        // Log Activity
        const activityId = crypto.randomUUID();
        await db_1.db.collection("activities").doc(activityId).set({
            id: activityId,
            userId,
            type: "SUBJECT_DELETE",
            description: `Deleted subject: ${subjectName}`,
            createdAt: new Date().toISOString()
        });
        return res.status(200).json({ message: "Subject deleted successfully" });
    }
    catch (error) {
        console.error("Delete subject error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
exports.default = router;
