import React, { useEffect, useState } from "react";
import { api } from "../utils/api";
import { Layers, Plus, Clock } from "lucide-react";

export const Backlog: React.FC = () => {
  const [backlog, setBacklog] = useState<any[]>([]);
  const [sprints, setSprints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Sprint Form Inputs
  const [showAddSprint, setShowAddSprint] = useState(false);
  const [sprintName, setSprintName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [goal, setGoal] = useState("");

  // Checkbox state for moving bulk items
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);

  const fetchBacklogData = async () => {
    try {
      // Sync with dashboard triggers or fetch subjects directly
      const subjectsRes = await api.get("/subjects");
      const allChapters = (subjectsRes.subjects || []).flatMap((s: any) => 
        s.chapters.map((c: any) => ({ ...c, subjectName: s.name }))
      );
      
      const filteredBacklog = allChapters.filter((c: any) => !c.sprintId && c.status !== "COMPLETED");
      setBacklog(filteredBacklog);

      const sprintsRes = await api.get("/sprints");
      setSprints(sprintsRes.sprints || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBacklogData();
  }, []);

  const handleCreateSprint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sprintName || !startDate || !endDate) return;
    try {
      await api.post("/sprints", {
        name: sprintName,
        startDate,
        endDate,
        goal
      });
      setSprintName("");
      setStartDate("");
      setEndDate("");
      setGoal("");
      setShowAddSprint(false);
      await fetchBacklogData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMoveToSprint = async (sprintId: string) => {
    if (selectedChapters.length === 0) return;
    try {
      await api.post(`/sprints/${sprintId}/chapters`, { chapterIds: selectedChapters });
      setSelectedChapters([]);
      await fetchBacklogData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectChapter = (id: string) => {
    setSelectedChapters(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedChapters.length === backlog.length) {
      setSelectedChapters([]);
    } else {
      setSelectedChapters(backlog.map(c => c.id));
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-6 flex flex-col justify-center items-center space-y-3">
        <div className="w-10 h-10 border-4 border-blue-500/25 border-t-blue-500 rounded-full animate-spin"></div>
        <p className="text-sm text-slate-400">Loading backlog workspace...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 p-6 max-w-7xl mx-auto w-full flex flex-col lg:flex-row lg:space-x-6 overflow-hidden h-[calc(100vh-4rem)]">
      {/* Left Area: Backlog tasks */}
      <div className="flex-1 flex flex-col h-full overflow-hidden pr-2">
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <div>
            <h1 className="text-lg font-bold text-white leading-none">Syllabus Backlog</h1>
            <p className="text-xs text-slate-400 mt-1">Chapters not assigned to any active study sprints</p>
          </div>
          {backlog.length > 0 && (
            <button
              onClick={handleSelectAll}
              className="text-xs text-blue-400 font-medium hover:underline bg-transparent border-none cursor-pointer"
            >
              {selectedChapters.length === backlog.length ? "Deselect All" : "Select All"}
            </button>
          )}
        </div>

        {/* Backlog List scrollable */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {backlog.length > 0 ? (
            backlog.map((ch) => {
              const diffColor =
                ch.difficulty === "HARD" ? "text-red-400 bg-red-500/10 border-red-500/20" :
                ch.difficulty === "MEDIUM" ? "text-amber-400 bg-amber-500/10 border-amber-500/20" :
                "text-green-400 bg-green-500/10 border-green-500/20";
              const isSelected = selectedChapters.includes(ch.id);

              return (
                <div
                  key={ch.id}
                  onClick={() => handleSelectChapter(ch.id)}
                  className={`p-3.5 rounded-xl border flex items-center justify-between transition-all duration-200 cursor-pointer select-none ${
                    isSelected
                      ? "bg-blue-500/10 border-blue-500"
                      : "bg-[#1E293B] border-[#334155] hover:border-slate-500"
                  }`}
                >
                  <div className="flex items-center space-x-3 truncate">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {}} // handled by parent onClick
                      className="rounded border-[#334155] bg-slate-900 text-blue-500 focus:ring-0 focus:ring-offset-0 w-4 h-4 cursor-pointer"
                    />
                    <div className="truncate">
                      <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">
                        {ch.subjectName}
                      </span>
                      <h4 className="text-xs font-semibold text-white truncate mt-0.5">{ch.title}</h4>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 flex-shrink-0">
                    <span className="flex items-center text-[10px] text-slate-400">
                      <Clock size={10} className="mr-1 text-slate-500" />
                      {ch.estimatedHours}h
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${diffColor}`}>
                      {ch.difficulty}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-24 text-center">
              <Layers className="w-12 h-12 text-slate-700 mx-auto mb-3 animate-pulse" />
              <p className="text-sm text-slate-400">Your backlog is completely empty.</p>
              <p className="text-xs text-slate-500 mt-1">Excellent! All chapters are in active sprints or completed.</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Area: Sprint Planning Panel */}
      <div className="w-full lg:w-96 flex flex-col h-full border-t lg:border-t-0 lg:border-l border-[#334155] pt-6 lg:pt-0 lg:pl-6">
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <div>
            <h2 className="text-sm font-bold text-white">Sprints Planning</h2>
            <p className="text-[10px] text-slate-400 mt-1">Plan upcoming study cycles</p>
          </div>
          <button
            onClick={() => setShowAddSprint(!showAddSprint)}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-semibold text-xs transition-colors cursor-pointer"
          >
            <Plus size={12} />
            <span>New Sprint</span>
          </button>
        </div>

        {/* Create Sprint Modal Form */}
        {showAddSprint && (
          <form onSubmit={handleCreateSprint} className="p-4 rounded-xl bg-slate-900 border border-[#334155] mb-4 space-y-3 flex-shrink-0">
            <div>
              <label className="block text-[10px] uppercase font-semibold tracking-wider text-slate-400 mb-1">Sprint Name</label>
              <input
                type="text"
                placeholder="e.g. Week 1: Core Algebra"
                value={sprintName}
                onChange={e => setSprintName(e.target.value)}
                required
                className="w-full px-3 py-1.5 rounded bg-slate-950 border border-[#334155] text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] uppercase font-semibold tracking-wider text-slate-400 mb-1">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  required
                  className="w-full px-3 py-1.5 rounded bg-slate-950 border border-[#334155] text-xs text-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-semibold tracking-wider text-slate-400 mb-1">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  required
                  className="w-full px-3 py-1.5 rounded bg-slate-950 border border-[#334155] text-xs text-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] uppercase font-semibold tracking-wider text-slate-400 mb-1">Sprint Goal</label>
              <input
                type="text"
                placeholder="e.g. Master all quadratic equation patterns"
                value={goal}
                onChange={e => setGoal(e.target.value)}
                className="w-full px-3 py-1.5 rounded bg-slate-950 border border-[#334155] text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex space-x-2 pt-1">
              <button
                type="submit"
                className="flex-1 py-1.5 rounded bg-blue-500 hover:bg-blue-600 text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Create Sprint
              </button>
              <button
                type="button"
                onClick={() => setShowAddSprint(false)}
                className="flex-1 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Bulk Action Widget */}
        {selectedChapters.length > 0 && (
          <div className="p-3.5 rounded-xl bg-slate-900 border border-blue-500/30 mb-4 flex-shrink-0 animate-fade-in">
            <span className="text-[10px] font-semibold text-slate-300 block">
              {selectedChapters.length} chapters selected
            </span>
            <div className="mt-2.5 space-y-1.5">
              <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Move to:</span>
              <div className="flex flex-wrap gap-1.5">
                {sprints.filter(s => s.status !== "COMPLETED").map(s => (
                  <button
                    key={s.id}
                    onClick={() => handleMoveToSprint(s.id)}
                    className="px-2.5 py-1 rounded bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 font-semibold text-[10px] transition-colors cursor-pointer"
                  >
                    {s.name}
                  </button>
                ))}
                {sprints.filter(s => s.status !== "COMPLETED").length === 0 && (
                  <span className="text-[10px] text-slate-500">Create a sprint to assign tasks</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Sprints Scroll List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {sprints.map((sp) => {
            const isActive = sp.status === "ACTIVE";
            const isCompleted = sp.status === "COMPLETED";
            const progress = sp.chapters.length > 0 
              ? Math.round((sp.chapters.filter((c: any) => c.status === "COMPLETED").length / sp.chapters.length) * 100)
              : 0;

            return (
              <div
                key={sp.id}
                className={`p-4 rounded-xl border ${
                  isActive
                    ? "bg-slate-800/40 border-blue-500/30 shadow-md"
                    : "bg-[#1E293B] border-[#334155]"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center space-x-1.5">
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
                      )}
                      <h4 className="text-xs font-bold text-white leading-none">{sp.name}</h4>
                    </div>
                    <span className="text-[9px] text-slate-500 font-semibold block mt-1">
                      {new Date(sp.startDate).toLocaleDateString()} - {new Date(sp.endDate).toLocaleDateString()}
                    </span>
                  </div>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${
                    isActive ? "text-blue-400 bg-blue-500/10 border-blue-500/20" :
                    isCompleted ? "text-green-400 bg-green-500/10 border-green-500/20" :
                    "text-slate-400 bg-slate-800 border-slate-700"
                  }`}>
                    {sp.status}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 italic mt-2.5">
                  "{sp.goal || "No goals defined"}"
                </p>

                <div className="mt-4 flex justify-between items-center text-[10px] text-slate-400 font-medium">
                  <span>{sp.chapters.length} chapter tasks</span>
                  <span className="text-slate-300">{progress}% Complete</span>
                </div>
                
                {/* Progress bar */}
                <div className="mt-2 w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${isActive ? "bg-blue-500" : "bg-slate-500"}`} 
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
export default Backlog;
