import React, { useEffect, useState } from "react";
import { api } from "../utils/api";
import { BookOpen, Plus, Trash2, Clock, Book } from "lucide-react";

export const Subjects: React.FC = () => {
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSubject, setActiveSubject] = useState<any | null>(null);

  // Custom subject inputs
  const [newSubName, setNewSubName] = useState("");
  const [newSubCode, setNewSubCode] = useState("");
  const [showAddSub, setShowAddSub] = useState(false);

  // Custom chapter inputs under active subject
  const [newChapTitle, setNewChapTitle] = useState("");
  const [newChapHours, setNewChapHours] = useState("4");
  const [newChapDiff, setNewChapDiff] = useState("MEDIUM");
  const [newChapPrio, setNewChapPrio] = useState("MEDIUM");
  const [showAddChap, setShowAddChap] = useState(false);

  const fetchSubjects = async () => {
    try {
      const res = await api.get("/subjects");
      setSubjects(res.subjects || []);
      if (res.subjects && res.subjects.length > 0) {
        // Keep active subject reference updated or select first
        if (activeSubject) {
          const updated = res.subjects.find((s: any) => s.id === activeSubject.id);
          setActiveSubject(updated || res.subjects[0]);
        } else {
          setActiveSubject(res.subjects[0]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName || !newSubCode) return;
    try {
      await api.post("/subjects", { name: newSubName, code: newSubCode });
      setNewSubName("");
      setNewSubCode("");
      setShowAddSub(false);
      await fetchSubjects();
    } catch (err) {
      console.error("Failed to add subject", err);
    }
  };

  const handleDeleteSubject = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}? This will delete all its chapters.`)) return;
    try {
      await api.delete(`/subjects/${id}`);
      if (activeSubject?.id === id) {
        setActiveSubject(null);
      }
      await fetchSubjects();
    } catch (err) {
      console.error("Failed to delete subject", err);
    }
  };

  const handleAddChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChapTitle || !activeSubject) return;
    try {
      await api.post("/chapters", {
        title: newChapTitle,
        estimatedHours: parseFloat(newChapHours) || 0,
        difficulty: newChapDiff,
        priority: newChapPrio,
        subjectId: activeSubject.id
      });
      setNewChapTitle("");
      setShowAddChap(false);
      await fetchSubjects();
    } catch (err) {
      console.error("Failed to add chapter", err);
    }
  };

  const handleDeleteChapter = async (id: string) => {
    if (!confirm("Are you sure you want to delete this chapter?")) return;
    try {
      await api.delete(`/chapters/${id}`);
      await fetchSubjects();
    } catch (err) {
      console.error("Failed to delete chapter", err);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-6 flex flex-col justify-center items-center space-y-3">
        <div className="w-10 h-10 border-4 border-blue-500/25 border-t-blue-500 rounded-full animate-spin"></div>
        <p className="text-sm text-slate-400">Loading subjects catalog...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 max-w-7xl mx-auto w-full flex flex-col md:flex-row space-y-6 md:space-y-0 md:space-x-6 overflow-hidden h-[calc(100vh-4rem)]">
      {/* Left Column: Subjects List */}
      <div className="w-full md:w-80 flex flex-col h-full border-b md:border-b-0 md:border-r border-[#334155] pb-6 md:pb-0 md:pr-6">
        <div className="flex items-center justify-between mb-4 flex-shrink-0">
          <div>
            <h2 className="text-base font-bold text-white leading-none">Subjects</h2>
            <p className="text-[10px] text-slate-400 mt-1">Course modules and syllabi</p>
          </div>
          <button
            onClick={() => setShowAddSub(!showAddSub)}
            className="p-1.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition-colors cursor-pointer"
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Create Subject Form */}
        {showAddSub && (
          <form onSubmit={handleAddSubject} className="p-4 rounded-xl bg-slate-900 border border-[#334155] mb-4 space-y-3 flex-shrink-0">
            <div>
              <label className="block text-[10px] uppercase font-semibold tracking-wider text-slate-400 mb-1">Name</label>
              <input
                type="text"
                placeholder="e.g. Operating Systems"
                value={newSubName}
                onChange={e => setNewSubName(e.target.value)}
                required
                className="w-full px-3 py-1.5 rounded bg-slate-950 border border-[#334155] text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-semibold tracking-wider text-slate-400 mb-1">Subject Code</label>
              <input
                type="text"
                placeholder="e.g. CS-OS"
                value={newSubCode}
                onChange={e => setNewSubCode(e.target.value)}
                required
                className="w-full px-3 py-1.5 rounded bg-slate-950 border border-[#334155] text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex space-x-2 pt-1">
              <button
                type="submit"
                className="flex-1 py-1.5 rounded bg-blue-500 hover:bg-blue-600 text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => setShowAddSub(false)}
                className="flex-1 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Subjects List Scrollable */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {subjects.map((sub) => {
            const isActive = activeSubject?.id === sub.id;
            const completedCount = sub.chapters.filter((c: any) => c.status === "COMPLETED").length;
            const totalCount = sub.chapters.length;
            const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

            return (
              <div
                key={sub.id}
                onClick={() => setActiveSubject(sub)}
                className={`p-3.5 rounded-xl border transition-all duration-200 cursor-pointer group relative flex flex-col justify-between h-24 select-none ${
                  isActive
                    ? "bg-slate-800/40 border-blue-500/50 shadow-md"
                    : "bg-slate-900/40 border-[#334155] hover:bg-slate-800/20"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div className="truncate">
                    <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">
                      {sub.code}
                    </span>
                    <h3 className="text-xs font-bold text-white truncate mt-0.5">{sub.name}</h3>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteSubject(sub.id, sub.name);
                    }}
                    className="p-1 rounded text-slate-500 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                <div className="mt-3 flex justify-between items-center text-[10px] text-slate-400">
                  <span>{totalCount} chapters</span>
                  <span className="font-semibold text-slate-300">{pct}% Complete</span>
                </div>
                {/* Visual tiny progress bar at the bottom card edge */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800 rounded-b-xl overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 transition-all duration-500" 
                    style={{ width: `${pct}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: Chapters Detail & Manage */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {activeSubject ? (
          <>
            {/* Subject Banner Header */}
            <div className="pb-4 border-b border-[#334155] flex-shrink-0 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                  Subject Details ({activeSubject.code})
                </span>
                <h2 className="text-lg font-bold text-white mt-1">{activeSubject.name}</h2>
              </div>
              <button
                onClick={() => setShowAddChap(!showAddChap)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-[#334155] text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
              >
                <Plus size={14} />
                <span>Add Chapter</span>
              </button>
            </div>

            {/* Add Chapter Form */}
            {showAddChap && (
              <form onSubmit={handleAddChapter} className="p-4 rounded-xl bg-slate-900 border border-[#334155] my-4 space-y-4 flex-shrink-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase font-semibold tracking-wider text-slate-400 mb-1">Chapter Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Normalization Theory"
                      value={newChapTitle}
                      onChange={e => setNewChapTitle(e.target.value)}
                      required
                      className="w-full px-3 py-2 rounded bg-slate-950 border border-[#334155] text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase font-semibold tracking-wider text-slate-400 mb-1">Hours</label>
                      <input
                        type="number"
                        min="1"
                        value={newChapHours}
                        onChange={e => setNewChapHours(e.target.value)}
                        className="w-full px-3 py-2 rounded bg-slate-950 border border-[#334155] text-xs text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold tracking-wider text-slate-400 mb-1">Diff</label>
                      <select
                        value={newChapDiff}
                        onChange={e => setNewChapDiff(e.target.value)}
                        className="w-full px-3 py-2 rounded bg-slate-950 border border-[#334155] text-xs text-white focus:outline-none focus:border-blue-500"
                      >
                        <option value="EASY">Easy</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HARD">Hard</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-semibold tracking-wider text-slate-400 mb-1">Priority</label>
                      <select
                        value={newChapPrio}
                        onChange={e => setNewChapPrio(e.target.value)}
                        className="w-full px-3 py-2 rounded bg-slate-950 border border-[#334155] text-xs text-white focus:outline-none focus:border-blue-500"
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2 justify-end">
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded bg-blue-500 hover:bg-blue-600 text-white font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Add Task
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddChap(false)}
                    className="px-4 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Chapters Table / List Scrollable */}
            <div className="flex-1 overflow-y-auto py-4 space-y-2">
              {activeSubject.chapters && activeSubject.chapters.length > 0 ? (
                activeSubject.chapters.map((ch: any) => {
                  const diffColor =
                    ch.difficulty === "HARD" ? "text-red-400 bg-red-500/10 border-red-500/20" :
                    ch.difficulty === "MEDIUM" ? "text-amber-400 bg-amber-500/10 border-amber-500/20" :
                    "text-green-400 bg-green-500/10 border-green-500/20";

                  const prioColor = 
                    ch.priority === "HIGH" ? "text-red-400 bg-red-500/10 border-red-500/20" :
                    ch.priority === "MEDIUM" ? "text-amber-400 bg-amber-500/10 border-amber-500/20" :
                    "text-blue-400 bg-blue-500/10 border-blue-500/20";

                  return (
                    <div
                      key={ch.id}
                      className="p-4 rounded-xl bg-[#1E293B] border border-[#334155] hover:border-slate-600 transition-all flex flex-col sm:flex-row sm:items-center justify-between space-y-3 sm:space-y-0 group"
                    >
                      <div className="truncate">
                        <h4 className="text-xs font-bold text-white">{ch.title}</h4>
                        <div className="flex items-center space-x-3 text-[10px] text-slate-400 mt-1.5">
                          <span className="flex items-center">
                            <Clock size={10} className="mr-1 text-slate-500" />
                            {ch.estimatedHours}h estimated
                          </span>
                          <span>•</span>
                          <span className="uppercase font-semibold">{ch.status.replace("_", " ")}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 sm:space-x-3">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${diffColor}`}>
                          {ch.difficulty}
                        </span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${prioColor}`}>
                          {ch.priority}
                        </span>
                        <button
                          onClick={() => handleDeleteChapter(ch.id)}
                          className="p-1 rounded text-slate-500 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-24 text-center">
                  <BookOpen className="w-12 h-12 text-slate-700 mx-auto mb-3 animate-pulse" />
                  <p className="text-sm text-slate-400">No chapters under this subject yet.</p>
                  <button
                    onClick={() => setShowAddChap(true)}
                    className="mt-3 text-xs text-blue-400 hover:underline"
                  >
                    Add the first chapter task
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <Book className="w-16 h-16 text-slate-700 mb-3 animate-pulse" />
            <h3 className="text-base font-bold text-white">No subject selected</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              Create a custom subject or click on an existing one to manage its syllabus chapters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
export default Subjects;
