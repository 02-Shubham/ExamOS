import React, { useState } from "react";
import { Search, Bell, Sparkles, User as UserIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const Navbar: React.FC = () => {
  const { dbUser } = useAuth();
  const [searchFocused, setSearchFocused] = useState(false);

  return (
    <header className="h-16 border-b border-[#334155] px-6 flex items-center justify-between glass-panel sticky top-0 z-40">
      {/* Search Input */}
      <div className="flex-1 max-w-md relative">
        <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${
          searchFocused ? "text-blue-400" : "text-slate-400"
        }`} />
        <input
          type="text"
          placeholder="Search subjects, chapters, notes... (Press ⌘K)"
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          className="w-full pl-10 pr-4 py-2 rounded-lg text-sm bg-slate-900/50 hover:bg-slate-900 border border-[#334155] focus:outline-none focus:border-blue-500 focus:bg-slate-950 text-white placeholder-slate-500 transition-all duration-200"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center space-x-0.5 pointer-events-none">
          <kbd className="bg-slate-800 border border-slate-700 text-slate-400 rounded px-1.5 py-0.5 text-[10px] font-mono leading-none">
            ⌘
          </kbd>
          <kbd className="bg-slate-800 border border-slate-700 text-slate-400 rounded px-1.5 py-0.5 text-[10px] font-mono leading-none">
            K
          </kbd>
        </div>
      </div>

      {/* Action items */}
      <div className="flex items-center space-x-4">
        {/* Exam Badge */}
        {dbUser?.examType && (
          <div className="flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 border border-blue-500/20 text-blue-400">
            <Sparkles size={12} />
            <span>Targeting {dbUser.examType}</span>
          </div>
        )}

        {/* Notifications */}
        <button className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all relative cursor-pointer">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
        </button>

        {/* Profile Info */}
        <div className="flex items-center space-x-3 pl-2 border-l border-[#334155]">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-white leading-none">
              {dbUser?.name || "Student"}
            </p>
            <p className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[120px]">
              {dbUser?.email}
            </p>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-[#334155] flex items-center justify-center text-slate-300 font-bold text-sm select-none shadow">
            {dbUser?.name ? dbUser.name.substring(0, 2).toUpperCase() : <UserIcon size={14} />}
          </div>
        </div>
      </div>
    </header>
  );
};
export default Navbar;
