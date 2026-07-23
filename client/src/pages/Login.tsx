import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Sparkles, ArrowRight, Loader2 } from "lucide-react";

export const Login: React.FC = () => {
  const { login, register, updateExamType } = useAuth();
  const toast = useToast();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Exam Selection step (after registration/login if user doesn't have an examType set)
  const [showExamSelect, setShowExamSelect] = useState(false);
  const [selectedExam, setSelectedExam] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        if (!name) {
          setError("Name is required");
          toast.error("Name is required");
          setLoading(false);
          return;
        }
        await register(email, password, name);
        toast.success("Account created! Please select your target exam.");
        setShowExamSelect(true);
      } else {
        await login(email, password);
        toast.success("Logged in successfully!");
      }
    } catch (err: any) {
      console.error(err);
      const errMsg = err.message || "Authentication failed. Check your credentials.";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleExamSubmit = async () => {
    if (!selectedExam) return;
    setLoading(true);
    try {
      await updateExamType(selectedExam);
      toast.success(`Targeting ${selectedExam}. Syllabus imported!`);
    } catch (err: any) {
      const errMsg = err.message || "Failed to save exam selection";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  if (showExamSelect) {
    const exams = ["GATE", "UPSC", "JEE", "NEET", "CAT"];
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4">
        <div className="w-full max-w-xl p-8 rounded-2xl glass-panel border border-[#334155] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
          
          <div className="text-center mb-8">
            <div className="inline-flex p-2.5 rounded-lg bg-blue-500/10 text-blue-400 mb-3">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Select your target exam</h2>
            <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">
              AntiGravity will automatically import a structured syllabus roadmap for your exam.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            {exams.map((exam) => (
              <button
                key={exam}
                type="button"
                onClick={() => setSelectedExam(exam)}
                className={`p-6 rounded-xl border text-center font-bold tracking-wide transition-all duration-200 cursor-pointer ${
                  selectedExam === exam
                    ? "bg-blue-500/20 border-blue-500 text-blue-400 shadow-lg shadow-blue-500/10 scale-[1.02]"
                    : "bg-slate-900/50 border-[#334155] text-slate-400 hover:border-slate-500 hover:bg-slate-800/40"
                }`}
              >
                {exam}
              </button>
            ))}
          </div>

          <button
            onClick={handleExamSubmit}
            disabled={!selectedExam || loading}
            className="w-full py-3 px-4 rounded-lg font-semibold bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center space-x-2 transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <span>Import syllabus & Continue</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4">
      {/* Background radial effects */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-blue-500/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md p-8 rounded-2xl glass-panel border border-[#334155] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 to-indigo-500"></div>

        <div className="text-center mb-8">
          <div className="inline-flex w-10 h-10 rounded-xl bg-blue-500 items-center justify-center font-bold text-xl text-white shadow-lg shadow-blue-500/20 mb-3">
            AG
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            {isRegister ? "Create your account" : "Welcome back"}
          </h2>
          <p className="text-xs text-slate-400 mt-2">
            The project management operating system for exam prep
          </p>
        </div>

        {error && (
          <div className="p-3 mb-6 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Shubham"
                required
                className="w-full px-4 py-2.5 rounded-lg text-sm bg-slate-900 border border-[#334155] focus:outline-none focus:border-blue-500 text-white placeholder-slate-600 transition-all duration-200"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full px-4 py-2.5 rounded-lg text-sm bg-slate-900 border border-[#334155] focus:outline-none focus:border-blue-500 text-white placeholder-slate-600 transition-all duration-200"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Password
              </label>
              {!isRegister && (
                <a href="#" className="text-[11px] text-blue-400 hover:underline">
                  Forgot?
                </a>
              )}
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full px-4 py-2.5 rounded-lg text-sm bg-slate-900 border border-[#334155] focus:outline-none focus:border-blue-500 text-white placeholder-slate-600 transition-all duration-200"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg font-semibold bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center space-x-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <span>{isRegister ? "Create account" : "Log in"}</span>
            )}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-[#334155] pt-6">
          <p className="text-xs text-slate-400">
            {isRegister ? "Already have an account?" : "New to AntiGravity?"}{" "}
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
              }}
              className="text-blue-400 font-semibold hover:underline bg-transparent border-none cursor-pointer"
            >
              {isRegister ? "Log in instead" : "Sign up now"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
export default Login;
