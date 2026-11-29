import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Code2, Menu, Search, Terminal, X } from 'lucide-react';
import { StreakCounter } from '../common/StreakCounter';

interface NavbarProps {
  onOpenSearch: () => void;
}

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/learn', label: 'Learn', end: false },
  { to: '/dsa', label: 'DSA 200', end: false },
  { to: '/visualizer', label: 'Visualizer', end: false },
  { to: '/dashboard', label: 'Dashboard', end: false },
  { to: '/profile', label: 'Profile', end: false },
] as const;

export const Navbar: React.FC<NavbarProps> = ({ onOpenSearch }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 bg-[#06090F]/80 backdrop-blur-xl border-b border-white/[0.07]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 text-slate-100 hover:text-white transition-colors shrink-0 whitespace-nowrap"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-b from-[#172236] to-[#0D1422] border border-white/[0.11] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] flex items-center justify-center group-hover:border-sky-400/40 transition-colors">
            <Code2 className="w-4 h-4 text-sky-400" />
          </div>
          <span className="font-display font-bold text-[15px] tracking-tight">CodeVerse</span>
        </Link>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative px-3.5 py-2 rounded-md text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-indicator"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-x-3 -bottom-[13px] h-[2px] rounded-full bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 shadow-[0_0_10px_rgba(56,189,248,0.55)]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Command Search + Streak + Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            data-testid="global-search-trigger"
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.18] hover:bg-white/[0.05] text-xs text-slate-400 hover:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            aria-label="Open global search"
          >
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden lg:inline-block font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] text-slate-400 border border-white/[0.08]">
              ⌘K
            </kbd>
          </button>

          <StreakCounter variant="header" />

          <button
            type="button"
            onClick={() => navigate('/problem/two-sum')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs cv-btn-primary cursor-pointer whitespace-nowrap shrink-0"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Start Coding</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg bg-white/[0.04] border border-white/[0.09] text-slate-300 hover:text-white cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden overflow-hidden border-t border-white/[0.07] bg-[#080C14]/98 backdrop-blur-xl"
          >
            <div className="px-4 py-3 space-y-1">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-white/[0.07] text-white'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.03]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="pt-2.5 mt-1 border-t border-white/[0.07] flex items-center gap-2">
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg text-xs cv-btn-secondary"
                >
                  Creator Profile
                </Link>
                <Link
                  to="/problem/two-sum"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg text-xs cv-btn-primary"
                >
                  Start Coding
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
