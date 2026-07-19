import React, { useEffect, useState } from "react";
import { api } from "../utils/api";
import ProgressRing from "../components/ProgressRing";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip 
} from "recharts";
import { 
  Flame, 
  Clock, 
  Layers, 
  CheckCircle2, 
  Calendar, 
  ArrowUpRight,
  TrendingUp,
  Activity as ActivityIcon
} from "lucide-react";
import { Link } from "react-router-dom";

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get("/dashboard");
        setData(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 p-6 flex flex-col justify-center items-center space-y-3">
        <div className="w-10 h-10 border-4 border-blue-500/25 border-t-blue-500 rounded-full animate-spin"></div>
        <p className="text-sm text-slate-400">Loading your preparation space...</p>
      </div>
    );
  }

  // Summary Metrics
  const metrics = [
    {
      title: "Overall Syllabus",
      value: `${data?.overallProgress || 0}%`,
      sub: `${data?.completedChapters || 0} / ${data?.totalChapters || 0} chapters complete`,
      icon: CheckCircle2,
      color: "text-green-400 bg-green-500/10 border-green-500/20"
    },
    {
      title: "Active Sprint",
      value: data?.activeSprint ? `${data.activeSprint.progress}%` : "No active sprint",
      sub: data?.activeSprint ? `${data.activeSprint.name} goal in progress` : "Create a sprint to start",
      icon: Flame,
      color: "text-blue-400 bg-blue-500/10 border-blue-500/20"
    },
    {
      title: "Syllabus Backlog",
      value: data?.backlogCount || 0,
      sub: "Chapters needing planning",
      icon: Layers,
      color: "text-amber-400 bg-amber-500/10 border-amber-500/20"
    },
    {
      title: "Estimated Study Hours",
      value: `${data?.studyHours?.completed || 0}h`,
      sub: `${data?.studyHours?.remaining || 0}h remaining in syllabus`,
      icon: Clock,
      color: "text-purple-400 bg-purple-500/10 border-purple-500/20"
    }
  ];

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto max-w-7xl mx-auto w-full">
      {/* Title Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white m-0">Prep Dashboard</h1>
          <p className="text-xs text-slate-400 mt-1">Manage your syllabus roadmap, sprints, and study focus.</p>
        </div>
        {data?.activeSprint && (
          <div className="flex items-center space-x-2 text-xs bg-slate-900 border border-slate-800 rounded-lg p-2.5">
            <Calendar className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-slate-300 font-medium">
              Sprint Ends: {new Date(data.activeSprint.endDate).toLocaleDateString()}
            </span>
          </div>
        )}
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, idx) => (
          <div key={idx} className="p-5 rounded-xl bg-[#1E293B] border border-[#334155] hover:border-slate-600 transition-all duration-200 shadow-sm flex flex-col justify-between h-36">
            <div className="flex justify-between items-start">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{m.title}</span>
              <div className={`p-1.5 rounded-lg border ${m.color}`}>
                <m.icon className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-4">
              <h2 className="text-2xl font-bold text-white leading-none tracking-tight">{m.value}</h2>
              <p className="text-xs text-slate-400 mt-1.5">{m.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts & Goals Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly study hours chart */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-[#1E293B] border border-[#334155] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-bold text-white">Study Velocity</h3>
                <p className="text-[11px] text-slate-400">Total estimated study hours completed daily</p>
              </div>
              <div className="flex items-center space-x-1.5 text-xs text-blue-400 font-medium bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Steady</span>
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.weeklyData || []}>
                  <defs>
                    <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155" }}
                    labelStyle={{ color: "#fff", fontWeight: "bold" }}
                    itemStyle={{ color: "#3b82f6" }}
                  />
                  <Area type="monotone" dataKey="hours" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorHours)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Progress Ring & Active Sprint details */}
        <div className="p-5 rounded-xl bg-[#1E293B] border border-[#334155] shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-sm font-bold text-white">Active Focus</h3>
              <p className="text-[11px] text-slate-400">Current sprint goal and progress</p>
            </div>
          </div>
          {data?.activeSprint ? (
            <div className="flex flex-col items-center justify-center flex-1 space-y-5">
              <ProgressRing radius={76} stroke={8} progress={data.activeSprint.progress} />
              <div className="text-center">
                <h4 className="text-sm font-semibold text-white">{data.activeSprint.name}</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-[200px] italic">
                  "{data.activeSprint.goal || "No goals defined for this sprint"}"
                </p>
                <div className="mt-4 flex items-center justify-center space-x-4 text-xs font-medium text-slate-400 bg-slate-900 border border-slate-800 p-2 rounded-lg">
                  <div>
                    <span className="text-white font-semibold block">{data.activeSprint.completedHours}h</span>
                    <span>Done</span>
                  </div>
                  <div className="border-l border-slate-800 h-6"></div>
                  <div>
                    <span className="text-white font-semibold block">{data.activeSprint.totalHours}h</span>
                    <span>Total</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center flex-1 text-center py-6">
              <Flame className="w-12 h-12 text-slate-600 mb-3 animate-pulse" />
              <h4 className="text-sm font-bold text-white">No Active Sprint</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-[200px]">
                Create a study sprint to focus on subjects and schedule chapters.
              </p>
              <Link
                to="/sprint"
                className="mt-4 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-500 hover:bg-blue-600 text-white transition-all shadow"
              >
                Plan a Sprint
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Grid: Tasks & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Chapters (Tasks) */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-[#1E293B] border border-[#334155] shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-sm font-bold text-white">Upcoming Tasks</h3>
                <p className="text-[11px] text-slate-400">Chapters prioritized for your current study plan</p>
              </div>
              <Link to="/sprint" className="text-xs text-blue-400 hover:underline flex items-center">
                <span>View board</span>
                <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
              </Link>
            </div>
            {data?.upcomingChapters && data.upcomingChapters.length > 0 ? (
              <div className="space-y-3">
                {data.upcomingChapters.map((ch: any) => {
                  const prioColor = 
                    ch.priority === "HIGH" ? "text-red-400 bg-red-500/10 border-red-500/20" :
                    ch.priority === "MEDIUM" ? "text-amber-400 bg-amber-500/10 border-amber-500/20" :
                    "text-blue-400 bg-blue-500/10 border-blue-500/20";
                  return (
                    <div key={ch.id} className="p-3.5 rounded-lg bg-slate-900/40 border border-[#334155] flex justify-between items-center hover:bg-slate-900/75 transition-all">
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-500">
                          {ch.subjectName}
                        </span>
                        <h4 className="text-xs font-semibold text-white">{ch.title}</h4>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`text-[10px] px-2 py-0.5 rounded border ${prioColor}`}>
                          {ch.priority}
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold px-2 py-0.5 rounded bg-slate-800 border border-slate-700 uppercase">
                          {ch.status.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center">
                <p className="text-xs text-slate-400">No upcoming chapters. You're fully caught up!</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity Log */}
        <div className="p-5 rounded-xl bg-[#1E293B] border border-[#334155] shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white mb-4 flex items-center">
              <ActivityIcon className="w-4 h-4 text-blue-400 mr-2" />
              <span>Activity Log</span>
            </h3>
            {data?.recentActivities && data.recentActivities.length > 0 ? (
              <div className="space-y-4">
                {data.recentActivities.map((act: any) => (
                  <div key={act.id} className="flex items-start space-x-3 text-xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0"></div>
                    <div className="space-y-0.5 flex-1">
                      <p className="text-slate-300 font-medium leading-normal">{act.description}</p>
                      <span className="text-[10px] text-slate-500 font-semibold">
                        {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(act.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center">
                <p className="text-xs text-slate-400">No activities logged yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
