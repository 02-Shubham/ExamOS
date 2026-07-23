import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Sparkles, ArrowRight, Loader2 } from "lucide-react";

export const OnboardingExamSelect: React.FC = () => {
  const { updateExamType } = useAuth();
  const toast = useToast();
  const [selectedExam, setSelectedExam] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleExamSubmit = async () => {
    if (!selectedExam) return;
    setLoading(true);
    try {
      await updateExamType(selectedExam);
      toast.success(`Targeting ${selectedExam}. Syllabus imported!`);
    } catch (err: any) {
      toast.error(err.message || "Failed to save exam selection");
    } finally {
      setLoading(false);
    }
  };

  const exams = ["GATE", "UPSC", "JEE", "NEET", "CAT"];

  return (
    <div className="flex-1 flex items-center justify-center p-6 bg-[#0F172A]">
      <div className="w-full max-w-xl p-8 rounded-2xl glass-panel border border-[#334155] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
        
        <div className="text-center mb-8">
          <div className="inline-flex p-2.5 rounded-lg bg-blue-500/10 text-blue-400 mb-3">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Select your target exam</h2>
          <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">
            Welcome to AntiGravity! Let's get started by importing a structured syllabus roadmap for your exam.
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
};
export default OnboardingExamSelect;
