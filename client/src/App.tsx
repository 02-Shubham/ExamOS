import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

// Pages
import Dashboard from "./pages/Dashboard";
import Subjects from "./pages/Subjects";
import Backlog from "./pages/Backlog";
import SprintBoard from "./pages/SprintBoard";
import Planner from "./pages/Planner";
import Profile from "./pages/Profile";
import Login from "./pages/Login";

import ToastProvider from "./context/ToastContext";

const queryClient = new QueryClient();

// Layout wrapper for authenticated dashboard pages
const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#0F172A] text-[#F8FAFC]">
      {/* Collapsible Left Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navbar */}
        <Navbar />

        {/* Dynamic page content */}
        <main className="flex-1 overflow-hidden flex flex-col">
          {children}
        </main>
      </div>
    </div>
  );
};

import OnboardingExamSelect from "./components/OnboardingExamSelect";

// Route wrapper to check authentication
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, dbUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex flex-col justify-center items-center space-y-3">
        <div className="w-10 h-10 border-4 border-blue-500/25 border-t-blue-500 rounded-full animate-spin"></div>
        <p className="text-sm text-slate-400">Loading AntiGravity OS...</p>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // If user is authenticated but has not selected an exam template yet, redirect to onboarding
  if (dbUser && !dbUser.examType) {
    return (
      <div className="flex h-screen w-screen bg-[#0F172A] text-[#F8FAFC]">
        <OnboardingExamSelect />
      </div>
    );
  }

  return <AppLayout>{children}</AppLayout>;
};

// Main routing container
const MainApp: React.FC = () => {
  const { currentUser } = useAuth();

  return (
    <Router>
      <Routes>
        {/* Auth routes */}
        <Route 
          path="/login" 
          element={currentUser ? <Navigate to="/" replace /> : <Login />} 
        />

        {/* Dashboard routes */}
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/planner" 
          element={
            <ProtectedRoute>
              <Planner />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/sprint" 
          element={
            <ProtectedRoute>
              <SprintBoard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/backlog" 
          element={
            <ProtectedRoute>
              <Backlog />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/subjects" 
          element={
            <ProtectedRoute>
              <Subjects />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <MainApp />
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
