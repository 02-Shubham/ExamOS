import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Sparkles, CheckCircle2, ShieldAlert } from "lucide-react";

export const Profile: React.FC = () => {
  const { dbUser, updateExamType } = useAuth();
  const [examType, setExamType] = useState(dbUser?.examType || "");
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examType) return;
    setLoading(true);
    setIsSaved(false);
    try {
      await updateExamType(examType);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const exams = ["GATE", "UPSC", "JEE", "NEET", "CAT"];

  return (
    <div className="flex-1 p-6 max-w-2xl mx-auto w-full space-y-6 overflow-y-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white m-0">Profile & Settings</h1>
        <p className="text-xs text-slate-400 mt-1">Manage target credentials and application configurations.</p>
      </div>

      {/* User profile card */}
      <div className="p-6 rounded-xl bg-[#1E293B] border border-[#334155] shadow-sm flex items-center space-x-4">
        <div className="w-16 h-16 rounded-full bg-slate-900 border border-[#334155] flex items-center justify-center text-slate-300 font-bold text-xl select-none">
          {dbUser?.name ? dbUser.name.substring(0, 2).toUpperCase() : "ST"}
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-bold text-white leading-none">{dbUser?.name || "Student User"}</h2>
          <p className="text-xs text-slate-400 leading-none">{dbUser?.email}</p>
          <span className="text-[10px] text-slate-500 block font-mono">UID: {dbUser?.id}</span>
        </div>
      </div>

      {/* Settings Form */}
      <form onSubmit={handleSave} className="p-6 rounded-xl bg-[#1E293B] border border-[#334155] shadow-sm space-y-6">
        <div>
          <h3 className="text-sm font-bold text-white mb-2 flex items-center">
            <Sparkles className="w-4 h-4 text-blue-400 mr-2" />
            <span>Target Exam Path</span>
          </h3>
          <p className="text-[11px] text-slate-400 mb-4">
            Changing your exam target selection updates your workspace defaults.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {exams.map(ex => (
              <button
                key={ex}
                type="button"
                onClick={() => setExamType(ex)}
                className={`py-3 px-4 rounded-lg font-bold border text-xs tracking-wide transition-all cursor-pointer ${
                  examType === ex
                    ? "bg-blue-500/20 border-blue-500 text-blue-400"
                    : "bg-slate-900/50 border-[#334155] text-slate-400 hover:bg-slate-800/40"
                }`}
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        {isSaved && (
          <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20 text-xs text-green-400 flex items-center space-x-2">
            <CheckCircle2 size={14} />
            <span>Target exam settings saved successfully.</span>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading || examType === dbUser?.examType}
            className="px-5 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold disabled:opacity-50 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            {loading ? "Saving settings..." : "Save Selection"}
          </button>
        </div>
      </form>

      {/* Developer note widget */}
      <div className="p-5 rounded-xl bg-slate-900 border border-blue-500/10 flex items-start space-x-3 text-xs">
        <ShieldAlert className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-white font-bold">Local Auth & Offline Workspace</h4>
          <p className="text-slate-400 leading-normal">
            Your workspace detects if a live Firebase configuration is available. If missing, it safely falls back to local simulation data so you can study offline.
          </p>
        </div>
      </div>
      
    </div>
  );
};
export default Profile;
