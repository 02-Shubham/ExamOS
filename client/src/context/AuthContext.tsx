import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  auth, 
  firebaseSignIn, 
  firebaseSignUp, 
  firebaseSignOut 
} from "../config/firebase";
import { api } from "../utils/api";

interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  examType: string | null;
}

interface AuthContextType {
  currentUser: any | null;
  dbUser: UserProfile | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  syncProfile: () => Promise<void>;
  updateExamType: (examType: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [dbUser, setDbUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Sync profile details from our SQL backend
  const syncProfile = async () => {
    try {
      const response = await api.post("/auth/sync", {});
      setDbUser(response.user);
    } catch (e) {
      console.error("Failed to sync profile with database:", e);
    }
  };

  const updateExamType = async (examType: string) => {
    try {
      const response = await api.put("/auth/profile", { examType });
      setDbUser(response.user);
    } catch (e) {
      console.error("Failed to update exam type:", e);
      throw e;
    }
  };

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user: any) => {
      setCurrentUser(user);
      if (user) {
        // Sync user in database when authenticated
        try {
          const syncRes = await api.post("/auth/sync", {});
          setDbUser(syncRes.user);
        } catch (err) {
          console.error("Sync on auth state change failed:", err);
        }
      } else {
        setDbUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (email: string, pass: string) => {
    setLoading(true);
    try {
      await firebaseSignIn(email, pass);
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const register = async (email: string, pass: string, name: string) => {
    setLoading(true);
    try {
      await firebaseSignUp(email, pass, name);
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await firebaseSignOut();
      setCurrentUser(null);
      setDbUser(null);
    } catch (err) {
      console.error("Sign out error:", err);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    currentUser,
    dbUser,
    loading,
    login,
    register,
    logout,
    syncProfile,
    updateExamType
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
