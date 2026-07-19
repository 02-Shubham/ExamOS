import React, { useEffect, useState } from "react";
import { api } from "../utils/api";
import { 
  Clock, 
  Trash2, 
  ChevronRight, 
  ChevronLeft, 
  BookOpen, 
  FileText, 
  Link as LinkIcon, 
  CheckSquare, 
  Square
} from "lucide-react";

export const SprintBoard: React.FC = () => {
  const [activeSprint, setActiveSprint] = useState<any>(null);
  const [allSprints, setAllSprints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Drawer / Detail View Chapter State
  const [selectedChapter, setSelectedChapter] = useState<any | null>(null);
  const [chapNotes, setChapNotes] = useState("");
  const [chapChecklist, setChapChecklist] = useState<any[]>([]);
  const [newResourceText, setNewResourceText] = useState("");
  const [newResourceUrl, setNewResourceUrl] = useState("");
  const [chapResources, setChapResources] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const fetchSprintData = async () => {
    try {
      const sprintsRes = await api.get("/sprints");
      setAllSprints(sprintsRes.sprints || []);
      const active = sprintsRes.sprints?.find((s: any) => s.status === "ACTIVE");
      
      if (active) {
        setActiveSprint(active);
      } else if (sprintsRes.sprints && sprintsRes.sprints.length > 0) {
        setActiveSprint(sprintsRes.sprints[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSprintData();
  }, []);

  // Update chapter details drawer state when selected
  useEffect(() => {
    if (selectedChapter) {
      setChapNotes(selectedChapter.notes || "");
      try {
        setChapChecklist(
          selectedChapter.checklist 
            ? (typeof selectedChapter.checklist === "string" ? JSON.parse(selectedChapter.checklist) : selectedChapter.checklist)
            : []
        );
      } catch (e) {
        setChapChecklist([]);
      }
      try {
        setChapResources(
          selectedChapter.resources 
            ? (typeof selectedChapter.resources === "string" ? JSON.parse(selectedChapter.resources) : selectedChapter.resources)
            : []
        );
      } catch (e) {
        setChapResources([]);
      }
    }
  }, [selectedChapter]);

  const handleUpdateStatus = async (chapterId: string, newStatus: string) => {
    try {
      await api.patch(`/chapters/${chapterId}`, { status: newStatus });
      await fetchSprintData();
      
      // Update drawer preview if open
      if (selectedChapter && selectedChapter.id === chapterId) {
        setSelectedChapter((prev: any) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveChapterDetails = async () => {
    if (!selectedChapter) return;
    setIsSaving(true);
    try {
      const updated = await api.patch(`/chapters/${selectedChapter.id}`, {
        notes: chapNotes,
        checklist: chapChecklist,
        resources: chapResources
      });
      setSelectedChapter(updated.chapter);
      await fetchSprintData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleChecklist = (index: number) => {
    const updated = [...chapChecklist];
    updated[index].checked = !updated[index].checked;
    setChapChecklist(updated);
  };

  const handleAddResource = () => {
    if (!newResourceText || !newResourceUrl) return;
    const updated = [...chapResources, { name: newResourceText, url: newResourceUrl }];
    setChapResources(updated);
    setNewResourceText("");
    setNewResourceUrl("");
  };

  const handleRemoveResource = (index: number) => {
    const updated = chapResources.filter((_, i) => i !== index);
    setChapResources(updated);
  };

  const handleCompleteSprint = async () => {
    if (!activeSprint) return;
    if (!confirm("Are you sure you want to complete this study sprint? Uncompleted chapters will be returned to the backlog.")) return;
    try {
      await api.patch(`/sprints/${activeSprint.id}`, { status: "COMPLETED" });
      setActiveSprint(null);
      await fetchSprintData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 p-6 flex flex-col justify-center items-center space-y-3">
        <div className="w-10 h-10 border-4 border-blue-500/25 border-t-blue-500 rounded-full animate-spin"></div>
        <p className="text-sm text-slate-400">Loading Kanban board...</p>
      </div>
    );
  }

  const columns = [
    { title: "Backlog", key: "BACKLOG", bg: "bg-slate-950/20" },
    { title: "To Do", key: "TODO", bg: "bg-slate-950/40" },
    { title: "In Progress", key: "IN_PROGRESS", bg: "bg-blue-500/5 border-blue-500/10" },
    { title: "Completed", key: "COMPLETED", bg: "bg-green-500/5 border-green-500/10" }
  ];

  const sprintChapters = activeSprint?.chapters || [];

  return (
    <div className="flex-1 p-6 max-w-7xl mx-auto w-full flex flex-col overflow-hidden h-[calc(100vh-4rem)]">
      {/* Board Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#334155] mb-6 flex-shrink-0 space-y-4 sm:space-y-0">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-bold text-white leading-none">Sprint Board</h1>
            {activeSprint?.status === "ACTIVE" && (
              <span className="px-2 py-0.5 text-[9px] font-bold text-blue-400 bg-blue-500/10 border border-blue-500/20 rounded uppercase tracking-wider">
                Active Sprint
              </span>
            )}
          </div>
          {activeSprint ? (
            <p className="text-xs text-slate-400 mt-1 max-w-xl truncate">
              Goal: "{activeSprint.goal || "Focus on sprint tasks"}"
            </p>
          ) : (
            <p className="text-xs text-slate-400 mt-1">No active sprint. Please select or plan one in Backlog.</p>
          )}
        </div>

        {/* Sprint selector / controls */}
        <div className="flex items-center space-x-3">
          <select
            value={activeSprint?.id || ""}
            onChange={(e) => setActiveSprint(allSprints.find(s => s.id === e.target.value))}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-[#334155] text-xs text-white focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            {allSprints.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({s.status})</option>
            ))}
            {allSprints.length === 0 && <option value="">No Sprints Available</option>}
          </select>

          {activeSprint?.status === "ACTIVE" && (
            <button
              onClick={handleCompleteSprint}
              className="px-3.5 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              Complete Sprint
            </button>
          )}
        </div>
      </div>

      {/* Main Board Columns */}
      <div className="flex-1 flex space-x-4 overflow-x-auto overflow-y-hidden pb-4">
        {columns.map((col) => {
          const colChapters = sprintChapters.filter((c: any) => c.status === col.key);

          return (
            <div
              key={col.key}
              className={`w-72 flex-shrink-0 flex flex-col rounded-xl border border-[#334155] ${col.bg} p-3 h-full overflow-hidden`}
            >
              {/* Column Title */}
              <div className="flex justify-between items-center mb-3 flex-shrink-0">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wide">
                  {col.title}
                </span>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-bold">
                  {colChapters.length}
                </span>
              </div>

              {/* Cards area scrollable */}
              <div className="flex-1 overflow-y-auto space-y-2 pr-0.5">
                {colChapters.map((ch: any) => {
                  return (
                    <div
                      key={ch.id}
                      onClick={() => setSelectedChapter(ch)}
                      className="p-3.5 rounded-lg bg-[#1E293B] border border-[#334155] hover:border-slate-500 transition-all duration-150 cursor-pointer shadow-sm relative group flex flex-col justify-between h-28"
                    >
                      <div className="truncate">
                        <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">
                          {ch.subject?.name}
                        </span>
                        <h4 className="text-xs font-bold text-white truncate mt-0.5">{ch.title}</h4>
                      </div>

                      {/* Card Footer controls */}
                      <div className="mt-3 flex justify-between items-center text-[10px] text-slate-400 flex-shrink-0">
                        <span className="flex items-center">
                          <Clock size={10} className="mr-1 text-slate-500" />
                          {ch.estimatedHours}h
                        </span>
                        
                        {/* Status Shift Buttons */}
                        <div className="flex items-center space-x-1">
                          {col.key !== "BACKLOG" && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const statusSeq = ["BACKLOG", "TODO", "IN_PROGRESS", "COMPLETED"];
                                const idx = statusSeq.indexOf(col.key);
                                handleUpdateStatus(ch.id, statusSeq[idx - 1]);
                              }}
                              className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
                            >
                              <ChevronLeft size={10} />
                            </button>
                          )}
                          {col.key !== "COMPLETED" && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const statusSeq = ["BACKLOG", "TODO", "IN_PROGRESS", "COMPLETED"];
                                const idx = statusSeq.indexOf(col.key);
                                handleUpdateStatus(ch.id, statusSeq[idx + 1]);
                              }}
                              className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
                            >
                              <ChevronRight size={10} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed Sliding Drawer Panel */}
      {selectedChapter && (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-end">
          <div 
            onClick={() => setSelectedChapter(null)}
            className="flex-1"
          ></div>
          <div className="w-full max-w-xl h-full bg-[#1E293B] border-l border-[#334155] p-6 flex flex-col justify-between overflow-y-auto">
            
            {/* Header info */}
            <div>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                    {selectedChapter.subject?.name}
                  </span>
                  <h3 className="text-base font-bold text-white mt-1">{selectedChapter.title}</h3>
                </div>
                <button
                  onClick={() => setSelectedChapter(null)}
                  className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800 border border-slate-700 cursor-pointer"
                >
                  Close
                </button>
              </div>

              {/* Estimate stats */}
              <div className="grid grid-cols-3 gap-3 mb-6 p-3.5 bg-slate-900/40 rounded-xl border border-[#334155] text-xs">
                <div>
                  <span className="text-slate-400 block mb-1">Hours</span>
                  <span className="font-bold text-white">{selectedChapter.estimatedHours}h</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">Difficulty</span>
                  <span className="font-bold text-white uppercase">{selectedChapter.difficulty}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">Status</span>
                  <span className="font-bold text-white uppercase">{selectedChapter.status.replace("_", " ")}</span>
                </div>
              </div>

              {/* Study Checklist */}
              <div className="mb-6 space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wide flex items-center">
                  <CheckSquare className="w-4 h-4 text-blue-400 mr-2" />
                  <span>Preparation Checklist</span>
                </h4>
                <div className="space-y-2">
                  {chapChecklist.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleToggleChecklist(idx)}
                      className="p-3 rounded-lg bg-slate-900/40 border border-[#334155] flex items-center space-x-3 cursor-pointer select-none hover:bg-slate-900/80 transition-all"
                    >
                      {item.checked ? (
                        <CheckSquare className="w-4 h-4 text-blue-400" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-600" />
                      )}
                      <span className={`text-xs ${item.checked ? "text-slate-500 line-through" : "text-slate-300"}`}>
                        {item.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes Textarea */}
              <div className="mb-6 space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wide flex items-center">
                  <FileText className="w-4 h-4 text-blue-400 mr-2" />
                  <span>Markdown Study Notes</span>
                </h4>
                <textarea
                  rows={6}
                  value={chapNotes}
                  onChange={e => setChapNotes(e.target.value)}
                  placeholder="Paste formula sheets, conceptual insights, notes, or active recall questions..."
                  className="w-full p-4 rounded-xl bg-slate-900 border border-[#334155] focus:outline-none focus:border-blue-500 text-xs text-white placeholder-slate-600 font-mono"
                />
              </div>

              {/* Resources Link List */}
              <div className="mb-6 space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wide flex items-center">
                  <LinkIcon className="w-4 h-4 text-blue-400 mr-2" />
                  <span>Resources & Study Material</span>
                </h4>
                
                {/* Add resource mini-form */}
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Resource name"
                    value={newResourceText}
                    onChange={e => setNewResourceText(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded bg-slate-900 border border-[#334155] text-xs text-white placeholder-slate-600"
                  />
                  <input
                    type="text"
                    placeholder="URL (e.g. PDF link)"
                    value={newResourceUrl}
                    onChange={e => setNewResourceUrl(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded bg-slate-900 border border-[#334155] text-xs text-white placeholder-slate-600"
                  />
                  <button
                    type="button"
                    onClick={handleAddResource}
                    className="px-3 py-1.5 rounded bg-slate-800 text-white text-xs font-semibold hover:bg-slate-700 cursor-pointer"
                  >
                    Add
                  </button>
                </div>

                {/* Resource List */}
                <div className="space-y-2 pt-2">
                  {chapResources.map((res, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-slate-900/40 border border-[#334155] flex justify-between items-center">
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-blue-400 hover:underline flex items-center"
                      >
                        <BookOpen className="w-3.5 h-3.5 mr-2" />
                        <span>{res.name}</span>
                      </a>
                      <button
                        onClick={() => handleRemoveResource(idx)}
                        className="text-slate-500 hover:text-red-400 p-1 cursor-pointer"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                  {chapResources.length === 0 && (
                    <p className="text-[10px] text-slate-500 italic">No resources added yet. Add a class lecture PDF or youtube guide above.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Save Buttons Footer */}
            <div className="pt-4 border-t border-[#334155] flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setSelectedChapter(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveChapterDetails}
                disabled={isSaving}
                className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold flex items-center space-x-2 cursor-pointer"
              >
                {isSaving ? "Saving..." : "Save details"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
export default SprintBoard;
