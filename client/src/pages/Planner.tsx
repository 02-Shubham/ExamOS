import React, { useEffect, useState } from "react";
import { api } from "../utils/api";
import { Clock, Calendar } from "lucide-react";

export const Planner: React.FC = () => {
  const [plannerData, setPlannerData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlanner = async () => {
      try {
        const res = await api.get("/dashboard");
        setPlannerData(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchPlanner();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 p-6 flex flex-col justify-center items-center space-y-3">
        <div className="w-10 h-10 border-4 border-blue-500/25 border-t-blue-500 rounded-full animate-spin"></div>
        <p className="text-sm text-slate-400">Assembling study timeline...</p>
      </div>
    );
  }

  // Generate mock slots for the daily timeline schedule
  const timeSlots = [
    { time: "08:00 AM", label: "Morning Session" },
    { time: "11:00 AM", label: "Late Morning Session" },
    { time: "02:00 PM", label: "Afternoon Session" },
    { time: "05:00 PM", label: "Evening Recall Session" },
    { time: "08:00 PM", label: "Revision & Mock Questions" }
  ];

  // Distribute active upcoming tasks into time slots for visual premium schedule
  const tasks = plannerData?.upcomingChapters || [];

  return (
    <div className="flex-1 p-6 max-w-7xl mx-auto w-full flex flex-col lg:flex-row lg:space-x-6 overflow-hidden h-[calc(100vh-4rem)]">
      
      {/* Left Column: Daily Timeline Schedule */}
      <div className="flex-1 flex flex-col h-full overflow-hidden pr-2">
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <div>
            <h1 className="text-lg font-bold text-white leading-none">Daily Timeline</h1>
            <p className="text-xs text-slate-400 mt-1">Today's structured study block layout</p>
          </div>
          <div className="text-xs font-semibold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded border border-blue-500/20">
            {new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
          </div>
        </div>

        {/* Timeline Scroll List */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {timeSlots.map((slot, idx) => {
            const taskForSlot = tasks[idx];
            return (
              <div key={idx} className="flex space-x-4">
                {/* Time Indicator */}
                <div className="w-20 pt-1 flex-shrink-0 text-right">
                  <span className="text-[10px] font-bold text-slate-400 tracking-wide">{slot.time}</span>
                  <span className="text-[9px] text-slate-500 block uppercase font-medium mt-0.5">{slot.label}</span>
                </div>

                {/* Timeline connector circle & line */}
                <div className="flex flex-col items-center flex-shrink-0">
                  <div className="w-3 h-3 rounded-full bg-blue-500/20 border border-blue-500/40 z-10 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                  </div>
                  <div className="flex-1 w-0.5 bg-slate-800 my-1"></div>
                </div>

                {/* Session Card */}
                <div className="flex-1 pb-4">
                  {taskForSlot ? (
                    <div className="p-4 rounded-xl bg-[#1E293B] border border-[#334155] hover:border-slate-500 transition-all flex justify-between items-start">
                      <div className="truncate">
                        <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">
                          {taskForSlot.subjectName}
                        </span>
                        <h4 className="text-xs font-bold text-white truncate mt-0.5">{taskForSlot.title}</h4>
                        <span className="flex items-center text-[10px] text-slate-400 mt-2">
                          <Clock size={10} className="mr-1 text-slate-500" />
                          Recommended block: {taskForSlot.estimatedHours}h
                        </span>
                      </div>
                      <span className="text-[9px] px-2 py-0.5 rounded border border-blue-500/20 text-blue-400 bg-blue-500/10 font-bold uppercase">
                        {taskForSlot.priority}
                      </span>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-slate-900/20 border border-dashed border-[#334155] text-center py-6">
                      <span className="text-[10px] text-slate-500 block">Open study block</span>
                      <span className="text-[9px] text-slate-600 block mt-1">Self-study / revisions or solve backlog tasks</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: Weekly Overview Calendar */}
      <div className="w-full lg:w-96 flex flex-col h-full border-t lg:border-t-0 lg:border-l border-[#334155] pt-6 lg:pt-0 lg:pl-6 flex-shrink-0">
        <div className="mb-4">
          <h2 className="text-sm font-bold text-white flex items-center">
            <Calendar className="w-4 h-4 text-blue-400 mr-2" />
            <span>Weekly Focus</span>
          </h2>
          <p className="text-[10px] text-slate-400 mt-1">Task completions & target goals for this week</p>
        </div>

        {/* Study Hours metrics */}
        <div className="p-4 rounded-xl bg-slate-900 border border-[#334155] space-y-4 mb-4">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400 font-semibold">Weekly Target</span>
            <span className="text-white font-bold">{plannerData?.studyHours?.total || 0}h</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400 font-semibold">Completed Study</span>
            <span className="text-green-400 font-bold">{plannerData?.studyHours?.completed || 0}h</span>
          </div>
          <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
            <div 
              className="h-full bg-green-500 transition-all duration-500"
              style={{ 
                width: `${plannerData?.studyHours?.total > 0 
                  ? Math.round((plannerData.studyHours.completed / plannerData.studyHours.total) * 100) 
                  : 0}%` 
              }}
            ></div>
          </div>
        </div>

        {/* Calendar details */}
        <div className="flex-1 overflow-y-auto space-y-3">
          {timeSlots.map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() + i);
            const dayName = d.toLocaleDateString(undefined, { weekday: "short" });
            const dayNum = d.getDate();
            const active = i === 0;

            return (
              <div 
                key={i} 
                className={`p-3.5 rounded-xl border flex items-center justify-between ${
                  active ? "bg-slate-800/40 border-blue-500/30" : "bg-[#1E293B] border-[#334155]"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-9 h-9 rounded-lg flex flex-col items-center justify-center font-bold border ${
                    active ? "bg-blue-500 text-white border-blue-600" : "bg-slate-900 text-slate-300 border-[#334155]"
                  }`}>
                    <span className="text-[9px] uppercase leading-none font-medium">{dayName}</span>
                    <span className="text-xs leading-none mt-1">{dayNum}</span>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white">
                      {active ? "Active session block" : `Plan for ${dayName}`}
                    </h4>
                    <span className="text-[9px] text-slate-500 font-semibold block mt-0.5">
                      {active ? `${tasks.length} remaining tasks` : "No events scheduled"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
export default Planner;
