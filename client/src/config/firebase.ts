import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  updateProfile
} from "firebase/auth";
import type { User as FirebaseUser } from "firebase/auth";

// Environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const isRealFirebase = !!firebaseConfig.apiKey;

let app;
let auth: any;

if (isRealFirebase) {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  auth = getAuth(app);
} else {
  console.warn("WARNING: VITE_FIREBASE_API_KEY is not defined. Using client-side mock Authentication.");
  
  // Custom mock auth implementation to keep the app working offline
  const mockListeners: any[] = [];
  let currentUser: any = localStorage.getItem("mock_user") 
    ? JSON.parse(localStorage.getItem("mock_user")!) 
    : null;

  const triggerAuthChange = () => {
    mockListeners.forEach(listener => listener(currentUser));
  };

  auth = {
    currentUser,
    onAuthStateChanged: (callback: any) => {
      mockListeners.push(callback);
      // Immediately invoke with current state
      setTimeout(() => callback(currentUser), 50);
      return () => {
        const index = mockListeners.indexOf(callback);
        if (index > -1) mockListeners.splice(index, 1);
      };
    },
    signInWithEmailAndPassword: async (email: string) => {
      const uid = "mock-uid-" + email.replace(/[^a-zA-Z0-9]/g, "");
      currentUser = {
        uid,
        email,
        displayName: email.split("@")[0],
        async getIdToken() {
          return `mock-token-${uid}-${email}-${email.split("@")[0]}`;
        }
      };
      localStorage.setItem("mock_user", JSON.stringify(currentUser));
      triggerAuthChange();
      return { user: currentUser };
    },
    createUserWithEmailAndPassword: async (email: string) => {
      const uid = "mock-uid-" + email.replace(/[^a-zA-Z0-9]/g, "");
      currentUser = {
        uid,
        email,
        displayName: email.split("@")[0],
        async getIdToken() {
          return `mock-token-${uid}-${email}-${email.split("@")[0]}`;
        }
      };
      localStorage.setItem("mock_user", JSON.stringify(currentUser));
      triggerAuthChange();
      return { user: currentUser };
    },
    signOut: async () => {
      currentUser = null;
      localStorage.removeItem("mock_user");
      triggerAuthChange();
    },
    updateProfile: async (_user: any, profile: { displayName?: string }) => {
      if (currentUser) {
        currentUser.displayName = profile.displayName || currentUser.displayName;
        localStorage.setItem("mock_user", JSON.stringify(currentUser));
        triggerAuthChange();
      }
    }
  };
}

export { auth, isRealFirebase };
export type { FirebaseUser };

// Helper to get raw methods
export const firebaseSignIn = async (email: string, pass: string) => {
  if (isRealFirebase) {
    return signInWithEmailAndPassword(auth, email, pass);
  } else {
    return auth.signInWithEmailAndPassword(email, pass);
  }
};

export const firebaseSignUp = async (email: string, pass: string, name: string) => {
  if (isRealFirebase) {
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    await updateProfile(cred.user, { displayName: name });
    return cred;
  } else {
    const cred = await auth.createUserWithEmailAndPassword(email, pass);
    await auth.updateProfile(cred.user, { displayName: name });
    return cred;
  }
};

export const firebaseSignOut = async () => {
  if (isRealFirebase) {
    return signOut(auth);
  } else {
    return auth.signOut();
  }
};
