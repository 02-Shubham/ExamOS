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
// GET /api/sprints - Get all sprints for user with their chapters
router.get("/", auth_1.authMiddleware, async (req, res) => {
    try {
        const userId = req.user?.id;
        if (!userId)
            return res.status(401).json({ error: "Unauthorized" });
        const sprintsSnap = await db_1.db.collection("sprints")
            .where("userId", "==", userId)
            .get();
        const sprints = [];
        for (const doc of sprintsSnap.docs) {
            const sprintData = doc.data();
            // Fetch chapters assigned to this sprint
            const chaptersSnap = await db_1.db.collection("chapters")
                .where("sprintId", "==", sprintData.id)
                .get();
            const chapters = [];
            for (const chDoc of chaptersSnap.docs) {
                const chData = chDoc.data();
                // Fetch subject details for chapter
                const subjectDoc = await db_1.db.collection("subjects").doc(chData.subjectId).get();
                chData.subject = subjectDoc.exists ? subjectDoc.data() : null;
                chapters.push(chData);
            }
            sprintData.chapters = chapters;
            sprints.push(sprintData);
        }
        // Sort sprints by startDate desc
        sprints.sort((a, b) => new Date(b.startDate || 0).getTime() - new Date(a.startDate || 0).getTime());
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
        // Check if there is already an active sprint
        const activeSprintsSnap = await db_1.db.collection("sprints")
            .where("userId", "==", userId)
            .where("status", "==", "ACTIVE")
            .limit(1)
            .get();
        const sprintId = crypto.randomUUID();
        const newSprint = {
            id: sprintId,
            name,
            startDate: new Date(startDate).toISOString(),
            endDate: new Date(endDate).toISOString(),
            goal: goal || "",
            status: activeSprintsSnap.empty ? "ACTIVE" : "PLANNING",
            userId,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        await db_1.db.collection("sprints").doc(sprintId).set(newSprint);
        // Log Activity
        const activityId = crypto.randomUUID();
        await db_1.db.collection("activities").doc(activityId).set({
            id: activityId,
            userId,
            type: "SPRINT_CREATE",
            description: `Created sprint: ${name}`,
            createdAt: new Date().toISOString()
        });
        return res.status(201).json({ sprint: newSprint });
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
        const sprintDocRef = db_1.db.collection("sprints").doc(id);
        const sprintDoc = await sprintDocRef.get();
        if (!sprintDoc.exists || sprintDoc.data()?.userId !== userId) {
            return res.status(404).json({ error: "Sprint not found" });
        }
        const sprintData = sprintDoc.data() || {};
        // If active status is requested, set other active sprints to PLANNING
        if (status === "ACTIVE") {
            const activeSprintsSnap = await db_1.db.collection("sprints")
                .where("userId", "==", userId)
                .where("status", "==", "ACTIVE")
                .get();
            const batch = db_1.db.batch();
            activeSprintsSnap.docs.forEach(doc => {
                if (doc.id !== id) {
                    batch.set(doc.ref, { status: "PLANNING", updatedAt: new Date().toISOString() }, { merge: true });
                }
            });
            await batch.commit();
        }
        const updatedSprintData = {
            ...sprintData,
            name: name !== undefined ? name : sprintData.name,
            startDate: startDate !== undefined ? new Date(startDate).toISOString() : sprintData.startDate,
            endDate: endDate !== undefined ? new Date(endDate).toISOString() : sprintData.endDate,
            goal: goal !== undefined ? goal : sprintData.goal,
            status: status !== undefined ? status : sprintData.status,
            updatedAt: new Date().toISOString()
        };
        await sprintDocRef.set(updatedSprintData, { merge: true });
        // Log Activity on start or completion
        if (status === "ACTIVE" && sprintData.status !== "ACTIVE") {
            const activityId = crypto.randomUUID();
            await db_1.db.collection("activities").doc(activityId).set({
                id: activityId,
                userId,
                type: "SPRINT_START",
                description: `Started sprint: ${sprintData.name}`,
                createdAt: new Date().toISOString()
            });
        }
        else if (status === "COMPLETED" && sprintData.status !== "COMPLETED") {
            // Auto move all non-completed chapters of this sprint back to Backlog (sprintId = null)
            const chaptersSnap = await db_1.db.collection("chapters")
                .where("sprintId", "==", id)
                .get();
            const batch = db_1.db.batch();
            chaptersSnap.docs.forEach(doc => {
                const ch = doc.data();
                if (ch.status !== "COMPLETED") {
                    batch.set(doc.ref, { sprintId: null, updatedAt: new Date().toISOString() }, { merge: true });
                }
            });
            await batch.commit();
            const activityId = crypto.randomUUID();
            await db_1.db.collection("activities").doc(activityId).set({
                id: activityId,
                userId,
                type: "SPRINT_COMPLETE",
                description: `Completed sprint: ${sprintData.name}`,
                createdAt: new Date().toISOString()
            });
        }
        // Fetch chapters for returning sprint
        const chaptersSnap = await db_1.db.collection("chapters").where("sprintId", "==", id).get();
        const finalChapters = [];
        for (const chDoc of chaptersSnap.docs) {
            const chData = chDoc.data();
            const subjectDoc = await db_1.db.collection("subjects").doc(chData.subjectId).get();
            chData.subject = subjectDoc.exists ? subjectDoc.data() : null;
            finalChapters.push(chData);
        }
        const sprint = {
            ...updatedSprintData,
            chapters: finalChapters
        };
        return res.status(200).json({ sprint });
    }
    catch (error) {
        console.error("Update sprint error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
// POST /api/sprints/:id/chapters - Add chapters to a sprint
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
            const sprintDoc = await db_1.db.collection("sprints").doc(actualSprintId).get();
            if (!sprintDoc.exists || sprintDoc.data()?.userId !== userId) {
                return res.status(404).json({ error: "Sprint not found" });
            }
        }
        // Update chapters in a Firestore batch
        const batch = db_1.db.batch();
        for (const chId of chapterIds) {
            const chDocRef = db_1.db.collection("chapters").doc(chId);
            const chDoc = await chDocRef.get();
            if (chDoc.exists) {
                // Double check security
                const subjectDoc = await db_1.db.collection("subjects").doc(chDoc.data()?.subjectId).get();
                if (subjectDoc.exists && subjectDoc.data()?.userId === userId) {
                    batch.set(chDocRef, { sprintId: actualSprintId, updatedAt: new Date().toISOString() }, { merge: true });
                }
            }
        }
        await batch.commit();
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
        const sprintDocRef = db_1.db.collection("sprints").doc(id);
        const sprintDoc = await sprintDocRef.get();
        if (!sprintDoc.exists || sprintDoc.data()?.userId !== userId) {
            return res.status(404).json({ error: "Sprint not found" });
        }
        await sprintDocRef.delete();
        // Set chapters of this sprint to backlog (sprintId = null)
        const chaptersSnap = await db_1.db.collection("chapters").where("sprintId", "==", id).get();
        const batch = db_1.db.batch();
        chaptersSnap.docs.forEach(doc => {
            batch.set(doc.ref, { sprintId: null, updatedAt: new Date().toISOString() }, { merge: true });
        });
        await batch.commit();
        return res.status(200).json({ message: "Sprint deleted successfully" });
    }
    catch (error) {
        console.error("Delete sprint error:", error);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});
exports.default = router;
