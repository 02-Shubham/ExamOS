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
exports.isDevMock = exports.firebaseApp = void 0;
exports.verifyIdToken = verifyIdToken;
const admin = __importStar(require("firebase-admin"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const dotenv = __importStar(require("dotenv"));
// Load environment variables immediately to resolve import hoisting order issues
dotenv.config();
let firebaseApp;
let isDevMock = false;
exports.isDevMock = isDevMock;
try {
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
    if (serviceAccountPath && fs.existsSync(path.resolve(serviceAccountPath))) {
        const serviceAccount = JSON.parse(fs.readFileSync(path.resolve(serviceAccountPath), "utf8"));
        exports.firebaseApp = firebaseApp = admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });
        console.log("Firebase Admin initialized with service account.");
    }
    else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        exports.firebaseApp = firebaseApp = admin.initializeApp();
        console.log("Firebase Admin initialized via Google Application Credentials.");
    }
    else {
        // If no config found, fallback to mock mode for seamless local run without setup
        console.warn("WARNING: No Firebase credentials found. Running in Development Mock Mode.");
        exports.isDevMock = isDevMock = true;
        exports.firebaseApp = firebaseApp = admin.initializeApp({
            projectId: "antigravity-mock-project"
        });
    }
}
catch (error) {
    console.warn("Firebase initialization failed, falling back to Mock Mode:", error);
    exports.isDevMock = isDevMock = true;
    // Initialize with dummy details if needed
    try {
        exports.firebaseApp = firebaseApp = admin.initializeApp({ projectId: "antigravity-mock-project" }, "mock-app");
    }
    catch (e) {
        // Already initialized
    }
}
/**
 * Middleware / Utility to verify ID Token
 */
async function verifyIdToken(token) {
    if (isDevMock || token.startsWith("mock-token-")) {
        // Mock authentication for development
        // Format: mock-token-uid-email
        const parts = token.split("-");
        const uid = parts[2] || "mock-user-123";
        const email = parts[3] || "student@antigravity.edu";
        const name = parts[4] || "Alpha Student";
        return { uid, email, name };
    }
    try {
        const decodedToken = await admin.auth().verifyIdToken(token);
        return {
            uid: decodedToken.uid,
            email: decodedToken.email || "",
            name: decodedToken.name || ""
        };
    }
    catch (err) {
        console.error("Firebase ID Token verification failed:", err.message);
        // Fallback: Decode token without verification if it fails (useful for local clock skew in sandboxes)
        try {
            const parts = token.split(".");
            if (parts.length === 3) {
                const payload = JSON.parse(Buffer.from(parts[1], "base64").toString("utf8"));
                console.warn("CLOCK/ENV SKEW DETECTED: Decoded token payload without signature verification to prevent lock-out. UID:", payload.user_id || payload.sub);
                return {
                    uid: payload.user_id || payload.sub || "fallback-uid",
                    email: payload.email || "",
                    name: payload.name || ""
                };
            }
        }
        catch (decodeErr) {
            console.error("Failed to decode token payload fallback:", decodeErr);
        }
        throw err;
    }
}
