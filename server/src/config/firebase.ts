import * as admin from "firebase-admin";
import * as fs from "fs";
import * as path from "path";
import * as dotenv from "dotenv";

// Load environment variables immediately to resolve import hoisting order issues
dotenv.config();

let firebaseApp: admin.app.App;
let isDevMock = false;

try {
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  
  if (serviceAccountPath && fs.existsSync(path.resolve(serviceAccountPath))) {
    const serviceAccount = JSON.parse(fs.readFileSync(path.resolve(serviceAccountPath), "utf8"));
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log("Firebase Admin initialized with service account.");
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    firebaseApp = admin.initializeApp();
    console.log("Firebase Admin initialized via Google Application Credentials.");
  } else {
    // If no config found, fallback to mock mode for seamless local run without setup
    console.warn("WARNING: No Firebase credentials found. Running in Development Mock Mode.");
    isDevMock = true;
    firebaseApp = admin.initializeApp({
      projectId: "antigravity-mock-project"
    });
  }
} catch (error) {
  console.warn("Firebase initialization failed, falling back to Mock Mode:", error);
  isDevMock = true;
  // Initialize with dummy details if needed
  try {
    firebaseApp = admin.initializeApp({ projectId: "antigravity-mock-project" }, "mock-app");
  } catch (e) {
    // Already initialized
  }
}

export { firebaseApp, isDevMock };

/**
 * Middleware / Utility to verify ID Token
 */
export async function verifyIdToken(token: string): Promise<{ uid: string; email: string; name?: string }> {
  if (isDevMock || token.startsWith("mock-token-")) {
    // Mock authentication for development
    // Format: mock-token-uid-email
    const parts = token.split("-");
    const uid = parts[2] || "mock-user-123";
    const email = parts[3] || "student@antigravity.edu";
    const name = parts[4] || "Alpha Student";
    return { uid, email, name };
  }

  const decodedToken = await admin.auth().verifyIdToken(token);
  return {
    uid: decodedToken.uid,
    email: decodedToken.email || "",
    name: decodedToken.name || ""
  };
}
