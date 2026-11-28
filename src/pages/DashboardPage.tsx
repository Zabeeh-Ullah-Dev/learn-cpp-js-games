import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Bookmark, BookOpen, Clock, Flame, Layers, Target, Trophy } from 'lucide-react';
import { DSA_PROBLEMS, getProblemById } from '../data/dsa';
import { FUNDAMENTALS_MODULES } from '../data/fundamentals/modules';
import { OOP_MODULES } from '../data/oop/modules';
import { useCodeverseStore } from '../store/useCodeverseStore';
import { DifficultyBadge, StatusIndicator } from '../components/common/DifficultyBadge';
import { StreakCounter } from '../components/common/StreakCounter';

export const DashboardPage: React.FC = () => {
  const problemStatus = useCodeverseStore((s) => s.problemStatus);
  const bookmarkedProblems = useCodeverseStore((s) => s.bookmarkedProblems);
  const completedLessons = useCodeverseStore((s) => s.completedLessons);
  const recentProblemIds = useCodeverseStore((s) => s.recentProblemIds);
  const weeklyActivity = useCodeverseStore((s) => s.weeklyActivity);
  const streak = useCodeverseStore((s) => s.streak);
  const xp = useCodeverseStore((s) => s.xp);
  const learningMinutes = useCodeverseStore((s) => s.learningMinutes);

  const metrics = useMemo(() => {
    let solved = 0;
    let attempted = 0;
    let easySolved = 0;
    let mediumSolved = 0;
    let hardSolved = 0;
    let easyTotal = 0;
    let mediumTotal = 0;
    let hardTotal = 0;

    for (const p of DSA_PROBLEMS) {
      if (p.difficulty === 'Easy') easyTotal += 1;
      else if (p.difficulty === 'Medium') mediumTotal += 1;
      else hardTotal += 1;

      const st = problemStatus[p.id];
      if (st === 'solved') {
        solved += 1;
        if (p.difficulty === 'Easy') easySolved += 1;
        else if (p.difficulty === 'Medium') mediumSolved += 1;
        else hardSolved += 1;
      } else if (st === 'attempted') {
        attempted += 1;
      }
    }

    const totalLessons = FUNDAMENTALS_MODULES.length + OOP_MODULES.length;
    const fundDone = FUNDAMENTALS_MODULES.filter((m) => completedLessons.includes(m.id)).length;
    const oopDone = OOP_MODULES.filter((m) => completedLessons.includes(m.id)).length;
    const rate = solved + attempted > 0 ? Math.round((solved / (solved + attempted)) * 100) : 0;

    return {
      solved,
      attempted,
      remaining: DSA_PROBLEMS.length - solved,
      rate,
      totalLessons,
      completedLessonsCount: fundDone + oopDone,
      fundDone,
      oopDone,
      difficultyChart: [
        {
          name: 'Easy',
          solved: easySolved,
          total: easyTotal,
          pct: Math.round((easySolved / Math.max(1, easyTotal)) * 100),
          color: '#10B981',
        },
        {
          name: 'Medium',
          solved: mediumSolved,
          total: mediumTotal,
          pct: Math.round((mediumSolved / Math.max(1, mediumTotal)) * 100),
          color: '#F59E0B',
        },
        {
          name: 'Hard',
          solved: hardSolved,
          total: hardTotal,
          pct: Math.round((hardSolved / Math.max(1, hardTotal)) * 100),
          color: '#F43F5E',
        },
      ],
    };
  }, [problemStatus, completedLessons]);

  const recentProblems = recentProblemIds
    .map((id) => getProblemById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 6);

  const bookmarkedList = bookmarkedProblems
    .map((id) => getProblemById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 6);

  const recommendedLessons = [
    ...FUNDAMENTALS_MODULES.filter((m) => !completedLessons.includes(m.id)).slice(0, 2),
    ...OOP_MODULES.filter((m) => !completedLessons.includes(m.id)).slice(0, 2),
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-mono uppercase tracking-wider text-[#3B82F6]">
            Engineering Telemetry
          </p>
          <h1 className="text-3xl font-bold text-[#E6EDF3]">Learning Dashboard</h1>
          <p className="text-sm text-slate-400">
            Track curriculum mastery, problem-solving velocity, streak consistency, and bookmarks.
          </p>
        </div>
        <Link to="/dsa" className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs cv-btn-primary">
          <span>Continue Practice</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </header>

      {/* Visual Consecutive Practice Streak Counter */}
      <StreakCounter variant="dashboard" />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {[
          {
            label: 'Lessons Completed',
            value: `${metrics.completedLessonsCount}/${metrics.totalLessons}`,
            color: 'text-cyan-400',
            icon: BookOpen,
          },
          {
            label: 'DSA Solved',
            value: `${metrics.solved}/200`,
            color: 'text-emerald-400',
            icon: Target,
          },
          {
            label: 'Attempted',
            value: `${metrics.attempted}`,
            color: 'text-amber-400',
            icon: Layers,
          },
          {
            label: 'Success Rate',
            value: `${metrics.rate}%`,
            color: 'text-blue-400',
            icon: Trophy,
          },
          {
            label: 'Active Streak',
            value: `${streak.current}d`,
            color: 'text-amber-400',
            icon: Flame,
          },
          {
            label: 'Study Time',
            value: `${(learningMinutes / 60).toFixed(1)}h`,
            color: 'text-[#E6EDF3]',
            icon: Clock,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="cv-surface rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-mono uppercase">{kpi.label}</span>
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className={`font-mono text-xl font-bold tabular-nums ${kpi.color}`}>
                {kpi.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 cv-surface rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#E6EDF3]">Weekly Coding Activity</h2>
              <p className="text-xs text-slate-400">Problems &amp; lessons completed across the week</p>
            </div>
            <span className="font-mono text-xs text-cyan-400">{xp} Total XP</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyActivity} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#1A2230" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F141D',
                    border: '1px solid #263348',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#E6EDF3',
                  }}
                />
                <Bar dataKey="problems" name="Problems" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="lessons" name="Lessons" fill="#22D3EE" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Difficulty Breakdown + Track Bars */}
        <div className="lg:col-span-5 cv-surface rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div>
              <h2 className="text-base font-bold text-[#E6EDF3]">Difficulty Breakdown</h2>
              <p className="text-xs text-slate-400">Completion percentage vs total bank per tier</p>
            </div>
            <div className="h-36 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={metrics.difficultyChart}
                  layout="vertical"
                  margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
                >
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    stroke="#94A3B8"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    width={58}
                  />
                  <Tooltip
                    formatter={(_val, _name, item) => {
                      const p = item?.payload as { solved: number; total: number; pct: number } | undefined;
                      return p ? [`${p.solved}/${p.total} (${p.pct}%)`, 'Solved'] : ['', 'Solved'];
                    }}
                    contentStyle={{
                      backgroundColor: '#0F141D',
                      border: '1px solid #263348',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#E6EDF3',
                    }}
                  />
                  <Bar
                    dataKey="pct"
                    name="Completion %"
                    radius={[0, 4, 4, 0]}
                    barSize={16}
                    background={{ fill: '#161E2C', radius: 4 }}
                  >
                    {metrics.difficultyChart.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-[#1A2230]">
            {[
              {
                label: 'Fundamentals Track',
                done: metrics.fundDone,
                total: FUNDAMENTALS_MODULES.length,
                color: '#22D3EE',
              },
              {
                label: 'OOP Track',
                done: metrics.oopDone,
                total: OOP_MODULES.length,
                color: '#8B5CF6',
              },
              {
                label: 'DSA 200 Bank',
                done: metrics.solved,
                total: DSA_PROBLEMS.length,
                color: '#3B82F6',
              },
            ].map((bar) => {
              const pct = Math.round((bar.done / Math.max(1, bar.total)) * 100);
              return (
                <div key={bar.label} className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-300">{bar.label}</span>
                    <span className="text-slate-400 tabular-nums">
                      {bar.done}/{bar.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-sm bg-[#161E2C] overflow-hidden">
                    <div
                      className="h-full"
                      style={{ width: `${pct}%`, backgroundColor: bar.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Lists: Recently Attempted, Bookmarks, Recommended Next Lessons */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="cv-surface rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 bg-[#0D121A] border-b border-[#1E2736] text-sm font-bold text-[#E6EDF3]">
            Recently Opened Problems
          </div>
          <div className="divide-y divide-[#171F2C]">
            {recentProblems.length === 0 ? (
              <div className="p-6 text-xs text-slate-500">
                Open any problem from the DSA 200 bank to see it tracked here.
              </div>
            ) : (
              recentProblems.map((p) => (
                <Link
                  key={p.id}
                  to={`/problem/${p.id}`}
                  className="px-5 py-3 flex items-center justify-between gap-2 hover:bg-[#121926]"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#E6EDF3] truncate">
                      #{p.number} {p.title}
                    </div>
                    <div className="mt-1">
                      <StatusIndicator status={problemStatus[p.id] ?? 'not-started'} />
                    </div>
                  </div>
                  <DifficultyBadge difficulty={p.difficulty} compact />
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="cv-surface rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 bg-[#0D121A] border-b border-[#1E2736] flex items-center gap-2 text-sm font-bold text-[#E6EDF3]">
            <Bookmark className="w-4 h-4 text-amber-400" />
            <span>Bookmarked Problems ({bookmarkedProblems.length})</span>
          </div>
          <div className="divide-y divide-[#171F2C]">
            {bookmarkedList.length === 0 ? (
              <div className="p-6 text-xs text-slate-500">
                Bookmark tricky problems inside the workspace or DSA table for quick revision.
              </div>
            ) : (
              bookmarkedList.map((p) => (
                <Link
                  key={p.id}
                  to={`/problem/${p.id}`}
                  className="px-5 py-3 flex items-center justify-between gap-2 hover:bg-[#121926]"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#E6EDF3] truncate">
                      #{p.number} {p.title}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{p.topic}</div>
                  </div>
                  <DifficultyBadge difficulty={p.difficulty} compact />
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="cv-surface rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 bg-[#0D121A] border-b border-[#1E2736] text-sm font-bold text-[#E6EDF3]">
            Recommended Next Lessons
          </div>
          <div className="divide-y divide-[#171F2C]">
            {recommendedLessons.length === 0 ? (
              <div className="p-6 text-xs text-emerald-400">
                All 20 Fundamentals &amp; OOP curriculum modules completed.
              </div>
            ) : (
              recommendedLessons.map((m) => (
                <Link
                  key={m.id}
                  to={`/${m.path}?module=${m.id}`}
                  className="px-5 py-3 flex items-center justify-between gap-2 hover:bg-[#121926]"
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono uppercase text-slate-500">
                      {m.path === 'fundamentals' ? 'Fundamentals' : 'OOP'} · Module {m.number}
                    </div>
                    <div className="text-xs font-medium text-[#E6EDF3] truncate mt-0.5">
                      {m.title}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
