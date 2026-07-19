"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
const firebase_1 = require("../config/firebase");
async function authMiddleware(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ error: "Unauthorized: No token provided" });
        }
        const token = authHeader.split("Bearer ")[1];
        if (!token) {
            return res.status(401).json({ error: "Unauthorized: Invalid token format" });
        }
        const decoded = await (0, firebase_1.verifyIdToken)(token);
        req.user = {
            id: decoded.uid,
            email: decoded.email,
            name: decoded.name
        };
        next();
    }
    catch (error) {
        console.error("Auth Middleware Error:", error);
        return res.status(401).json({ error: "Unauthorized: Invalid or expired token" });
    }
}
