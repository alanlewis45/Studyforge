import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  LayoutDashboard, CheckSquare, BookOpen, Calendar, 
  GraduationCap, Layers, Sparkles, BarChart3, 
  Flame, Sun, Moon, LogOut, Menu, X, Trophy
} from 'lucide-react';

export const Layout = ({ activeTab, setActiveTab, children }) => {
  const { theme, toggleTheme, user, logout } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'notes', label: 'Notes', icon: BookOpen },
    { id: 'planner', label: 'Study Planner', icon: Calendar },
    { id: 'examprep', label: 'Exam Prep', icon: GraduationCap },
    { id: 'flashcards', label: 'Flashcards', icon: Layers },
    { id: 'aiassistant', label: 'AI Tutor', icon: Sparkles },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  // Calculate percentage of XP to next level (every 500 XP is a level)
  const xpInCurrentLevel = user ? user.xp % 500 : 0;
  const levelProgressPercent = (xpInCurrentLevel / 500) * 100;

  const NavContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-colors duration-200">
      {/* Brand Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-violet-600 text-white shadow-lg shadow-violet-500/20">
          <span className="text-xl font-bold font-display">SF</span>
        </div>
        <div>
          <h1 className="text-lg font-bold font-display tracking-tight text-slate-800 dark:text-slate-100">StudyForge</h1>
          <span className="text-xs text-slate-400 font-medium">Your Study Engine</span>
        </div>
      </div>

      {/* Gamification Streak & XP */}
      {user && (
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 bg-orange-50 dark:bg-orange-500/10 px-2.5 py-1 rounded-full text-orange-600 border border-orange-100 dark:border-orange-500/20">
              <Flame className="w-4 h-4 fill-orange-500 text-orange-500 animate-pulse" />
              <span className="text-xs font-bold font-display">{user.streak} Day Streak</span>
            </div>
            <div className="flex items-center gap-1 text-xs font-semibold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-500/10 px-2 py-1 rounded-full border border-violet-100 dark:border-violet-500/20">
              <Trophy className="w-3.5 h-3.5" />
              <span>Lvl {user.level}</span>
            </div>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <span>XP Progress</span>
              <span>{xpInCurrentLevel} / 500 XP</span>
            </div>
            <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-violet-600 rounded-full transition-all duration-300"
                style={{ width: `${levelProgressPercent}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150 border border-transparent ${
                isActive 
                  ? 'bg-violet-500 text-white shadow-md shadow-violet-500/15 font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-900'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer Controls */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
        {/* Toggle Theme */}
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800 transition-all duration-150"
        >
          {theme === 'light' ? (
            <>
              <Moon className="w-4 h-4 text-slate-500" />
              <span>Dark Mode</span>
            </>
          ) : (
            <>
              <Sun className="w-4 h-4 text-amber-500" />
              <span>Light Mode</span>
            </>
          )}
        </button>

        {/* User Card & Logout */}
        {user && (
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <img 
                src={user.avatar} 
                alt={user.name} 
                className="w-8 h-8 rounded-full border border-violet-200/60"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{user.name}</p>
                <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
              </div>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all duration-150"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 flex-shrink-0 h-screen sticky top-0">
        <NavContent />
      </aside>

      {/* Mobile Top Navbar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 z-40">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-violet-600 text-white font-bold font-display text-sm">
            SF
          </div>
          <span className="text-md font-bold font-display text-slate-800 dark:text-slate-100">StudyForge</span>
        </div>
        <div className="flex items-center gap-3">
          {user && (
            <div className="flex items-center gap-1 bg-orange-50 dark:bg-orange-500/10 px-2 py-0.5 rounded-full text-orange-600 text-xs font-bold border border-orange-100 dark:border-orange-500/20">
              <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
              <span>{user.streak}d</span>
            </div>
          )}
          <button
            onClick={() => setMobileMenuOpen(prev => !prev)}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Side Menu Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-30 pt-16 flex">
          <div className="w-72 h-full shadow-2xl">
            <NavContent />
          </div>
          <div 
            className="flex-1 bg-slate-900/40 backdrop-blur-xs" 
            onClick={() => setMobileMenuOpen(false)}
          ></div>
        </div>
      )}

      {/* Main Workspace Frame */}
      <main className="flex-1 flex flex-col min-w-0 pt-16 lg:pt-0">
        <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
};
