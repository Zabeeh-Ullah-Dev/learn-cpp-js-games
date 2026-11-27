import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Code2, Flame, Menu, Search, Terminal, X } from 'lucide-react';
import { useCodeverseStore } from '../../store/useCodeverseStore';

interface NavbarProps {
  onOpenSearch: () => void;
}

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/learn', label: 'Learn', end: false },
  { to: '/dsa', label: 'DSA 200', end: false },
  { to: '/daily', label: 'Daily', end: false },
  { to: '/dashboard', label: 'Dashboard', end: false },
] as const;

export const Navbar: React.FC<NavbarProps> = ({ onOpenSearch }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const streak = useCodeverseStore((s) => s.streak.current);

  return (
    <header className="sticky top-0 z-40 bg-[#090C10]/95 border-b border-[#1E2736]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#E6EDF3] hover:opacity-95 transition-opacity shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-[#121A28] border border-[#2A3954] flex items-center justify-center">
            <Code2 className="w-4 h-4 text-[#3B82F6]" />
          </div>
          <span className="font-display font-bold text-base tracking-tight">CodeVerse</span>
        </Link>

        {/* Zone 2: Primary Navigation (5 concise links, single line) */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'text-[#E6EDF3] bg-[#141B27]'
                    : 'text-slate-400 hover:text-[#E6EDF3] hover:bg-[#101621]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Search + Streak + Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            data-testid="global-search-trigger"
            className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#0F141D] border border-[#1E2736] hover:border-[#33445E] text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            aria-label="Open global search"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden lg:inline-block font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#161E2C] text-slate-400 border border-[#253147]">
              ⌘K
            </kbd>
          </button>

          <Link
            to="/daily"
            title="Current Daily Streak"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#0F141D] border border-[#1E2736] hover:border-[#33445E] text-xs font-mono text-amber-400 tabular-nums"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>{streak}d</span>
          </Link>

          <button
            type="button"
            onClick={() => navigate('/problem/two-sum')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs cv-btn-primary cursor-pointer whitespace-nowrap"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Start Coding</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2 rounded-md bg-[#0F141D] border border-[#1E2736] text-slate-300 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#1E2736] bg-[#0B0F16] px-4 py-3 space-y-1">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-md text-sm font-medium ${
                  isActive ? 'bg-[#141B27] text-[#E6EDF3]' : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-2 border-t border-[#1E2736] flex items-center gap-2">
            <Link
              to="/profile"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center py-2 rounded-md text-xs cv-btn-secondary"
            >
              Creator Profile
            </Link>
            <Link
              to="/problem/two-sum"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center py-2 rounded-md text-xs cv-btn-primary"
            >
              Start Coding
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
