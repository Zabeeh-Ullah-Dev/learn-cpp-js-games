import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, CheckCircle2, Flame, Lightbulb, Trophy } from 'lucide-react';
import { getDailyChallengeForDate } from '../data/dsa';
import { getLocalDateKey, useCodeverseStore } from '../store/useCodeverseStore';
import { DifficultyBadge } from '../components/common/DifficultyBadge';

export const DailyChallengePage: React.FC = () => {
  const today = useMemo(() => new Date(), []);
  const todayKey = getLocalDateKey(today);
  const todayProblem = getDailyChallengeForDate(todayKey);

  const streak = useCodeverseStore((s) => s.streak);
  const dailyHistory = useCodeverseStore((s) => s.dailyHistory);
  const problemStatus = useCodeverseStore((s) => s.problemStatus);
  const xp = useCodeverseStore((s) => s.xp);

  const isCompletedToday =
    dailyHistory.includes(todayKey) || problemStatus[todayProblem.id] === 'solved';

  // Build current month calendar grid
  const year = today.getFullYear();
  const month = today.getMonth();
  const monthLabel = today.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarCells = useMemo(() => {
    const cells: { day: number | null; dateKey?: string; problemId?: string }[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push({ day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const dateObj = new Date(year, month, d);
      const dk = getLocalDateKey(dateObj);
      const p = getDailyChallengeForDate(dk);
      cells.push({ day: d, dateKey: dk, problemId: p.id });
    }
    return cells;
  }, [year, month, firstDayOfWeek, daysInMonth]);

  // Recent 7 days schedule
  const recentDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dk = getLocalDateKey(d);
      const p = getDailyChallengeForDate(dk);
      return { dateKey: dk, problem: p, isToday: i === 0 };
    });
  }, [today]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header + Streak Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 cv-surface rounded-xl p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400">
              <Flame className="w-4 h-4" />
              <span>Daily Challenge · {todayKey}</span>
            </div>
            <div className="flex items-center gap-2">
              <DifficultyBadge difficulty={todayProblem.difficulty} />
              <span className="font-mono text-xs text-emerald-400">
                +{todayProblem.xp} XP + 100 Bonus
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#E6EDF3]">
              #{todayProblem.number} {todayProblem.title}
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">{todayProblem.statement}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="cv-inset rounded-lg p-3">
              <span className="text-slate-500 font-mono block text-[11px]">Topic</span>
              <span className="text-slate-200 font-medium">{todayProblem.topic}</span>
            </div>
            <div className="cv-inset rounded-lg p-3">
              <span className="text-slate-500 font-mono block text-[11px]">Target Time</span>
              <span className="text-cyan-400 font-mono">{todayProblem.timeComplexity}</span>
            </div>
            <div className="cv-inset rounded-lg p-3">
              <span className="text-slate-500 font-mono block text-[11px]">Status</span>
              <span className={isCompletedToday ? 'text-emerald-400 font-semibold' : 'text-amber-300'}>
                {isCompletedToday ? 'Completed Today' : 'Ready to Solve'}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-[#0D1420] border border-[#203048] flex items-start gap-2.5 text-xs text-slate-300">
            <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-amber-300 mr-1.5">Starter Hint:</span>
              {todayProblem.hints[0]}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to={`/problem/${todayProblem.id}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md text-xs cv-btn-primary"
            >
              <span>{isCompletedToday ? 'Review Solution in Workspace' : "Solve Today's Challenge"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/dsa"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-xs cv-btn-secondary"
            >
              <span>Browse All 200 Problems</span>
            </Link>
          </div>
        </div>

        {/* Streak & XP Panel */}
        <div className="lg:col-span-4 cv-surface rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-400">
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>Consistency Metrics</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="cv-inset rounded-lg p-4">
                <div className="text-xs text-slate-400">Current Streak</div>
                <div className="font-mono text-2xl font-bold text-amber-400 tabular-nums mt-1">
                  {streak.current}d
                </div>
              </div>
              <div className="cv-inset rounded-lg p-4">
                <div className="text-xs text-slate-400">Longest Streak</div>
                <div className="font-mono text-2xl font-bold text-[#E6EDF3] tabular-nums mt-1">
                  {streak.longest}d
                </div>
              </div>
              <div className="cv-inset rounded-lg p-4">
                <div className="text-xs text-slate-400">Daily Clears</div>
                <div className="font-mono text-2xl font-bold text-emerald-400 tabular-nums mt-1">
                  {dailyHistory.length}
                </div>
              </div>
              <div className="cv-inset rounded-lg p-4">
                <div className="text-xs text-slate-400">Total XP</div>
                <div className="font-mono text-2xl font-bold text-cyan-400 tabular-nums mt-1">
                  {xp}
                </div>
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Each day deterministically highlights one unique challenge from the 200-problem DSA bank with +100 bonus XP.
          </p>
        </div>
      </div>

      {/* Interactive Monthly Calendar + 7-Day Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 cv-surface rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#3B82F6]" />
              <h2 className="text-base font-bold text-[#E6EDF3]">{monthLabel}</h2>
            </div>
            <span className="text-xs text-slate-500 font-mono">Click any day to open its problem</span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-mono text-slate-500 pb-1">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell, idx) => {
              if (!cell.day || !cell.dateKey || !cell.problemId) {
                return <div key={`empty-${idx}`} className="h-11 rounded-md bg-[#0B0E14]/40" />;
              }
              const isToday = cell.dateKey === todayKey;
              const done = dailyHistory.includes(cell.dateKey);
              return (
                <Link
                  key={cell.dateKey}
                  to={`/problem/${cell.problemId}`}
                  title={`Open daily problem for ${cell.dateKey}`}
                  className={`h-11 rounded-md border flex flex-col items-center justify-center font-mono text-xs transition-colors ${
                    done
                      ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300'
                      : isToday
                        ? 'bg-[#17253B] border-[#3B82F6] text-white font-bold'
                        : 'bg-[#0C1018] border-[#1A2230] text-slate-400 hover:border-[#33445E] hover:text-white'
                  }`}
                >
                  <span>{cell.day}</span>
                  {done && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Past 7 Days History */}
        <div className="lg:col-span-5 cv-surface rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 bg-[#0D121A] border-b border-[#1E2736]">
            <h2 className="text-sm font-bold text-[#E6EDF3]">Recent 7-Day Challenge Log</h2>
          </div>
          <div className="divide-y divide-[#171F2C]">
            {recentDays.map(({ dateKey, problem, isToday }) => {
              const solved =
                dailyHistory.includes(dateKey) || problemStatus[problem.id] === 'solved';
              return (
                <Link
                  key={dateKey}
                  to={`/problem/${problem.id}`}
                  className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#121926] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
                      <span>{dateKey}</span>
                      {isToday && <span className="text-amber-400">TODAY</span>}
                    </div>
                    <div className="text-xs font-medium text-[#E6EDF3] truncate mt-0.5">
                      #{problem.number} {problem.title}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <DifficultyBadge difficulty={problem.difficulty} compact />
                    {solved && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
