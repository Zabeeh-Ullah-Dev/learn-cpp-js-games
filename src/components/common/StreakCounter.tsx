import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Flame, Trophy } from 'lucide-react';
import { getLocalDateKey, useCodeverseStore } from '../../store/useCodeverseStore';
import { computeStreakSummary } from '../../utils/streak';
import { getDailyChallengeForDate } from '../../data/dsa';

interface StreakCounterProps {
  variant: 'header' | 'dashboard';
}

export const StreakCounter: React.FC<StreakCounterProps> = ({ variant }) => {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const practiceDates = useCodeverseStore((s) => s.practiceDates);
  const dailyHistory = useCodeverseStore((s) => s.dailyHistory);
  const storedStreak = useCodeverseStore((s) => s.streak);

  const todayKey = getLocalDateKey();
  const dailyProblem = useMemo(() => getDailyChallengeForDate(todayKey), [todayKey]);

  const summary = useMemo(() => {
    const merged = Array.from(
      new Set([
        ...(practiceDates ?? []),
        ...(dailyHistory ?? []),
        ...(storedStreak?.lastDate ? [storedStreak.lastDate] : []),
      ])
    );
    return computeStreakSummary(merged, todayKey, storedStreak?.longest ?? 0);
  }, [practiceDates, dailyHistory, storedStreak, todayKey]);

  useEffect(() => {
    if (!popoverOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopoverOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [popoverOpen]);

  const dayUnit = summary.current === 1 ? 'day' : 'days';

  if (variant === 'header') {
    return (
      <div ref={containerRef} className="relative">
        <button
          type="button"
          data-testid="header-streak-counter"
          onClick={() => setPopoverOpen((v) => !v)}
          aria-expanded={popoverOpen}
          aria-label={`Practice streak: ${summary.current} consecutive ${dayUnit}`}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-mono tabular-nums transition-colors cursor-pointer ${
            summary.current > 0
              ? 'bg-[#121620] border-amber-500/35 text-amber-300 hover:border-amber-400/60'
              : 'bg-[#0F141D] border-[#1E2736] text-slate-400 hover:border-[#33445E]'
          }`}
        >
          <Flame
            className={`w-3.5 h-3.5 shrink-0 ${
              summary.current > 0 ? 'text-amber-400 fill-amber-400/20' : 'text-slate-500'
            }`}
          />
          <span className="font-semibold">{summary.current}</span>
          <span className="hidden lg:inline text-[11px] text-slate-400">{dayUnit}</span>
          {summary.practicedToday && (
            <Check className="w-3 h-3 text-emerald-400 stroke-[2.5] hidden sm:inline" />
          )}
        </button>

        {popoverOpen && (
          <div
            data-testid="header-streak-popover"
            role="dialog"
            aria-label="Practice Streak Summary"
            className="absolute right-0 mt-2 w-80 cv-surface-elevated rounded-xl p-4 space-y-4 z-50"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  Practice Streak
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-bold text-amber-400 tabular-nums">
                    {summary.current}
                  </span>
                  <span className="text-xs text-slate-300">
                    consecutive {dayUnit}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="font-mono text-[10px] uppercase text-slate-500 block">Best</span>
                <span className="font-mono text-sm font-semibold text-[#E6EDF3] tabular-nums">
                  {summary.longest}d
                </span>
              </div>
            </div>

            {/* 7-Day Visual Cadence Strip */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span>Last 7 Days</span>
                <span className={summary.practicedToday ? 'text-emerald-400' : 'text-amber-300'}>
                  {summary.practicedToday
                    ? 'Practiced Today'
                    : summary.atRisk
                      ? 'Practice today to extend'
                      : 'Start a streak today'}
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {summary.last7Days.map((day) => (
                  <div
                    key={day.dateKey}
                    title={`${day.dateKey}${day.practiced ? ' — Practiced' : ''}`}
                    className={`flex flex-col items-center py-1.5 rounded-md border text-[10px] font-mono ${
                      day.practiced
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : day.isToday
                          ? 'bg-[#121A28] border-[#3B82F6]/60 text-slate-200'
                          : 'bg-[#0B0F15] border-[#1A2230] text-slate-500'
                    }`}
                  >
                    <span>{day.dayShort.slice(0, 1)}</span>
                    <div className="mt-1 h-3.5 flex items-center justify-center">
                      {day.practiced ? (
                        <Check className="w-3 h-3 text-amber-400 stroke-[2.5]" />
                      ) : (
                        <span className="text-[9px] text-slate-600">{day.dayNumber}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Milestone Progress */}
            <div className="space-y-1.5 pt-2 border-t border-[#1D2738]">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-400">Next Milestone ({summary.milestone.target}d)</span>
                <span className="text-cyan-400 tabular-nums">{summary.milestone.progressPct}%</span>
              </div>
              <div className="h-1.5 rounded-sm bg-[#161E2C] overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${summary.milestone.progressPct}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <Link
                to="/dashboard"
                onClick={() => setPopoverOpen(false)}
                className="text-xs text-slate-400 hover:text-white transition-colors"
              >
                View Dashboard
              </Link>
              <Link
                to={`/problem/${dailyProblem.id}`}
                onClick={() => setPopoverOpen(false)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs cv-btn-primary"
              >
                <span>Daily Problem</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Dashboard Variant — Full Visual Practice Streak Banner
  return (
    <section
      data-testid="dashboard-streak-counter"
      aria-label="Practice Streak Counter"
      className="cv-surface rounded-xl p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
    >
      {/* Left: Consecutive Day Readout */}
      <div className="lg:col-span-4 flex items-center gap-4">
        <div
          className={`w-14 h-14 rounded-xl border flex items-center justify-center shrink-0 ${
            summary.current > 0
              ? 'bg-amber-500/12 border-amber-500/35 text-amber-400'
              : 'bg-[#111723] border-[#223047] text-slate-500'
          }`}
        >
          <Flame
            className={`w-7 h-7 ${summary.current > 0 ? 'fill-amber-400/20 text-amber-400' : ''}`}
          />
        </div>
        <div className="space-y-1 min-w-0">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400 block">
            Consecutive Practice Streak
          </span>
          <div className="flex items-baseline gap-2">
            <span
              data-testid="dashboard-streak-count"
              className="font-mono text-3xl font-extrabold text-amber-400 tabular-nums"
            >
              {summary.current}
            </span>
            <span className="text-sm font-semibold text-[#E6EDF3]">
              {summary.current === 1 ? 'Day' : 'Days'}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
            <span className="inline-flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-cyan-400" />
              Best: <strong className="text-slate-200 tabular-nums">{summary.longest}d</strong>
            </span>
            <span>·</span>
            <span className={summary.practicedToday ? 'text-emerald-400' : 'text-amber-300'}>
              {summary.practicedToday ? 'Active Today' : 'Pending Today'}
            </span>
          </div>
        </div>
      </div>

      {/* Center: 7-Day Visual Cadence Strip */}
      <div className="lg:col-span-5 space-y-2">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span>7-Day Practice Cadence</span>
          <span className="text-slate-500 tabular-nums">
            {summary.totalPracticeDays} total {summary.totalPracticeDays === 1 ? 'day' : 'days'} logged
          </span>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {summary.last7Days.map((day) => (
            <div
              key={day.dateKey}
              title={`${day.dateKey}${day.practiced ? ' — Practiced' : ' — No activity'}`}
              className={`rounded-lg border px-1.5 py-2 flex flex-col items-center justify-between gap-1.5 font-mono transition-colors ${
                day.practiced
                  ? 'bg-amber-500/12 border-amber-500/40 text-amber-300'
                  : day.isToday
                    ? 'bg-[#121A28] border-[#3B82F6]/65 text-slate-200'
                    : 'bg-[#0B0F15] border-[#1A2230] text-slate-500'
              }`}
            >
              <span className="text-[10px] uppercase">{day.dayShort}</span>
              <div
                className={`w-6 h-6 rounded-md flex items-center justify-center text-[11px] ${
                  day.practiced
                    ? 'bg-amber-500/20 text-amber-300'
                    : day.isToday
                      ? 'bg-[#1B2A42] text-blue-300'
                      : 'bg-[#111620] text-slate-500'
                }`}
              >
                {day.practiced ? (
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                ) : (
                  <span>{day.dayNumber}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Next Milestone + CTA */}
      <div className="lg:col-span-3 cv-inset rounded-lg p-3.5 space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">Milestone: {summary.milestone.target}d</span>
            <span className="text-amber-300 tabular-nums">{summary.milestone.progressPct}%</span>
          </div>
          <div className="h-1.5 rounded-sm bg-[#161E2C] overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${summary.milestone.progressPct}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500">
            {summary.milestone.remaining === 0
              ? 'Milestone reached!'
              : `${summary.milestone.remaining} more ${summary.milestone.remaining === 1 ? 'day' : 'days'} to reach ${summary.milestone.target}d`}
          </p>
        </div>

        <Link
          to={`/problem/${dailyProblem.id}`}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs cv-btn-secondary hover:border-amber-500/45"
        >
          <span>{summary.practicedToday ? 'Practice More' : 'Keep Streak Alive'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
};
