import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  CalendarRange, 
  Flame, 
  Layers, 
  BookOpen, 
  Settings, 
  LogOut,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const Sidebar: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { logout, dbUser } = useAuth();

  const navItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Planner", path: "/planner", icon: CalendarRange },
    { name: "Sprint Board", path: "/sprint", icon: Flame },
    { name: "Syllabus Backlog", path: "/backlog", icon: Layers },
    { name: "Subjects", path: "/subjects", icon: BookOpen },
    { name: "Profile & settings", path: "/profile", icon: Settings },
  ];

  return (
    <div 
      className={`h-screen flex flex-col glass-panel border-r border-[#334155] transition-all duration-300 ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      {/* Brand logo header */}
      <div className="p-4 flex items-center justify-between border-b border-[#334155]">
        {!collapsed && (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center font-bold text-lg text-white shadow-lg shadow-blue-500/20">
              AG
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-wide text-white m-0 leading-none">AntiGravity</h1>
              <span className="text-[10px] text-blue-400 font-medium uppercase tracking-wider">{dbUser?.examType || "EXAM OS"}</span>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center font-bold text-lg text-white mx-auto">
            A
          </div>
        )}
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition-colors absolute -right-3 top-8 bg-slate-900 border border-[#334155] z-50 cursor-pointer"
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>
      </div>

      {/* Navigation list */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group relative ${
                isActive 
                  ? "bg-blue-500/10 text-blue-400 border-l-2 border-blue-500" 
                  : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              <Icon size={18} className={`${isActive ? "text-blue-400" : "text-slate-400 group-hover:text-white"} transition-colors`} />
              {!collapsed && <span className="ml-3 truncate">{item.name}</span>}
              {collapsed && (
                <div className="absolute left-16 bg-slate-950 border border-slate-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-50 whitespace-nowrap">
                  {item.name}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer / logout */}
      <div className="p-3 border-t border-[#334155]">
        <button
          onClick={logout}
          className="w-full flex items-center px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200 group relative cursor-pointer"
        >
          <LogOut size={18} className="group-hover:text-red-400 transition-colors" />
          {!collapsed && <span className="ml-3">Log out</span>}
          {collapsed && (
            <div className="absolute left-16 bg-slate-950 border border-slate-800 text-red-400 text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-50 whitespace-nowrap">
              Log out
            </div>
          )}
        </button>
      </div>
    </div>
  );
};
export default Sidebar;
