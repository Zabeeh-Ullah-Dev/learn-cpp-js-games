import React, { useState } from 'react';
import { Flame, Menu, X } from 'lucide-react';
import type { NavSection, StreakState } from '../types';

interface TopBarProps {
  activeSection: NavSection;
  streak: StreakState;
  onNavigate: (section: NavSection) => void;
  onStartCoding: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'learn', label: 'Learn' },
  { id: 'problems', label: 'Problems' },
  { id: 'games', label: 'Games' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  streak,
  onNavigate,
  onStartCoding,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (section: NavSection) => {
    onNavigate(section);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-indigo-950/90 bg-[#060918]/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('overview')}
          className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
        >
          <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-400 bg-clip-text text-transparent">
            Axiom
          </span>{' '}
          <span className="text-white">Code</span>
        </button>

        {/* Zone 2: Clean single-line text navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400 ${
                  isActive ? 'text-cyan-300' : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-0.5 bg-gradient-to-r from-cyan-400 to-violet-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Daily Streak indicator + Primary CTA + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            data-testid="daily-streak"
            title={`Daily Streak: ${streak.currentStreak} day${streak.currentStreak === 1 ? '' : 's'} (Best: ${streak.longestStreak}d · Last login: ${streak.lastLoginDate})`}
            aria-label={`Daily streak: ${streak.currentStreak} ${streak.currentStreak === 1 ? 'day' : 'days'}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-orange-500/35 bg-orange-500/10 px-2.5 py-1.5 text-xs font-semibold text-orange-300 tabular-nums whitespace-nowrap shrink-0"
          >
            <Flame className="h-4 w-4 text-orange-400 fill-orange-400/30" />
            <span>{streak.currentStreak}d streak</span>
          </div>

          <button
            type="button"
            onClick={onStartCoding}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-cyan-400 to-sky-500 px-4 py-2 text-sm font-bold text-slate-950 transition hover:brightness-110 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            Start Coding
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 text-slate-200 hover:bg-slate-800/70 md:hidden focus-visible:outline-2 focus-visible:outline-cyan-400"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-800 bg-[#0E152B] px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex h-11 items-center rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-300'
                      : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onStartCoding();
              }}
              className="mt-2 flex h-11 items-center justify-center rounded-lg bg-gradient-to-r from-cyan-400 to-sky-500 px-4 text-sm font-bold text-slate-950"
            >
              Start Coding
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};
