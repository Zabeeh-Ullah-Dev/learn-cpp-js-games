import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Code2,
  Flame,
  Layers,
  RefreshCw,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { useProfileData } from '../../hooks/useProfileData';
import { AnimatedCounter, AnimatedProgressRing, ScrollReveal, StaggerGrid, StaggerItem, TiltCard } from '../ui/MotionPrimitives';

/**
 * Displays authenticated user progress statistics—including learned topics,
 * algorithm mastery streaks, and recent activity history—styled with the
 * platform's futuristic glassmorphic card system.
 */
export const UserDashboard = () => {
  const {
    profile,
    loading,
    error,
    syncStatus,
    refetch,
    progressStats,
  } = useProfileData();

  const {
    solvedCount,
    attemptedCount,
    totalProblems,
    xp,
    learningMinutes,
    completedLessonsCount,
    totalLessons,
    fundamentals,
    oop,
    dsaTopics,
    streakSummary,
    recentActivity,
  } = progressStats;

  const kpis = [
    {
      label: 'Learned Topics',
      num: completedLessonsCount + dsaTopics.completed,
      suffix: '',
      sub: `${completedLessonsCount}/${totalLessons} lessons · ${dsaTopics.completed}/${dsaTopics.total} DSA guides`,
      color: 'text-cyan-300',
      icon: BookOpen,
      glow: 'from-cyan-500/20 to-sky-500/5 border-cyan-400/30',
    },
    {
      label: 'DSA Solved',
      num: solvedCount,
      suffix: `/${totalProblems}`,
      sub: `${attemptedCount} in progress`,
      color: 'text-emerald-300',
      icon: Target,
      glow: 'from-emerald-500/20 to-teal-500/5 border-emerald-400/30',
    },
    {
      label: 'Mastery Streak',
      num: streakSummary.current,
      suffix: 'd',
      sub: `Best ${streakSummary.longest}d · Next ${streakSummary.nextMilestone}d`,
      color: 'text-amber-300',
      icon: Flame,
      glow: 'from-amber-500/20 to-orange-500/5 border-amber-400/30',
    },
    {
      label: 'Total XP & Time',
      num: xp,
      suffix: ' XP',
      sub: `${(learningMinutes / 60).toFixed(1)}h focused study`,
      color: 'text-violet-300',
      icon: Zap,
      glow: 'from-violet-500/20 to-indigo-500/5 border-violet-400/30',
    },
  ];

  return (
    <section
      data-testid="user-dashboard-section"
      className="space-y-6"
      aria-label="User Progress Dashboard"
    >
      {/* Header Bar */}
      <ScrollReveal>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-sky-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Personal Learning Telemetry</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              {profile?.fullName ? `${profile.fullName.split(' ')[0]}'s Progress Overview` : 'Progress Overview'}
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            {error && (
              <span className="text-xs text-rose-300 font-mono">{error}</span>
            )}
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cv-btn-secondary cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-sky-400 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Refreshing…' : syncStatus === 'syncing' ? 'Syncing…' : 'Refresh Stats'}</span>
            </button>
          </div>
        </div>
      </ScrollReveal>

      {/* 1. Primary Futuristic KPI Cards */}
      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" staggerSec={0.05}>
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <StaggerItem key={kpi.label}>
              <TiltCard maxDeg={1.8}>
                <div className="cv-surface cv-futuristic-card rounded-2xl p-5 h-full flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                      {kpi.label}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-lg bg-gradient-to-br ${kpi.glow} border flex items-center justify-center`}
                    >
                      <Icon className={`w-4 h-4 ${kpi.color}`} />
                    </div>
                  </div>
                  <div>
                    <div className={`font-display text-2xl font-bold tabular-nums ${kpi.color}`}>
                      <AnimatedCounter value={kpi.num} suffix={kpi.suffix} />
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">{kpi.sub}</p>
                  </div>
                </div>
              </TiltCard>
            </StaggerItem>
          );
        })}
      </StaggerGrid>

      {/* 2. Algorithm Mastery Streak & Track Completion */}
      <ScrollReveal delay={0.05}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Algorithm Mastery Streak Card */}
          <div className="lg:col-span-5 cv-surface cv-futuristic-card rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400">
                  <Flame className="w-4 h-4" />
                  <span>Algorithm Mastery Streak</span>
                </div>
                <p className="text-xs text-slate-400">
                  Daily consistency across problem solving &amp; curriculum drills
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-md font-mono text-[10px] uppercase border ${
                  streakSummary.practicedToday
                    ? 'bg-emerald-500/12 border-emerald-400/35 text-emerald-300'
                    : streakSummary.atRisk
                    ? 'bg-amber-500/12 border-amber-400/35 text-amber-300'
                    : 'bg-slate-500/12 border-slate-500/30 text-slate-300'
                }`}
              >
                {streakSummary.practicedToday
                  ? 'Active Today'
                  : streakSummary.atRisk
                  ? 'Practice Today'
                  : 'Ready'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="cv-inset rounded-xl p-4">
                <span className="text-[11px] font-mono text-slate-500 block">Current Streak</span>
                <span className="font-display text-2xl font-bold text-amber-300 tabular-nums">
                  {streakSummary.current} days
                </span>
              </div>
              <div className="cv-inset rounded-xl p-4">
                <span className="text-[11px] font-mono text-slate-500 block">Longest Run</span>
                <span className="font-display text-2xl font-bold text-sky-300 tabular-nums">
                  {streakSummary.longest} days
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  <span>Milestone: {streakSummary.nextMilestone}-Day Streak</span>
                </span>
                <span className="text-slate-200 tabular-nums">
                  {streakSummary.progressToMilestonePct}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#131B29] overflow-hidden border border-white/[0.05]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 via-orange-400 to-yellow-300 transition-all duration-500"
                  style={{ width: `${streakSummary.progressToMilestonePct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Learned Tracks Summary */}
          <div className="lg:col-span-7 cv-surface cv-futuristic-card rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
                  <Layers className="w-4 h-4" />
                  <span>Learned Topics &amp; Tracks</span>
                </div>
                <p className="text-xs text-slate-400">
                  Mastery across Fundamentals, Object-Oriented Design, and 14 DSA Domains
                </p>
              </div>
              <Link
                to="/learn"
                className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 font-medium"
              >
                <span>Curriculum</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3.5">
              {[
                {
                  label: 'Programming Fundamentals',
                  done: fundamentals.completed,
                  total: fundamentals.total,
                  pct: fundamentals.pct,
                  ringColor: '#22D3EE',
                  bar: 'from-cyan-400 to-sky-500',
                  to: '/fundamentals',
                },
                {
                  label: 'Object-Oriented Programming (OOP)',
                  done: oop.completed,
                  total: oop.total,
                  pct: oop.pct,
                  ringColor: '#A78BFA',
                  bar: 'from-violet-400 to-indigo-500',
                  to: '/oop',
                },
                {
                  label: 'DSA Topic Guides (A–N)',
                  done: dsaTopics.completed,
                  total: dsaTopics.total,
                  pct: dsaTopics.pct,
                  ringColor: '#38BDF8',
                  bar: 'from-blue-400 to-cyan-400',
                  to: '/dsa',
                },
              ].map((track) => (
                <Link
                  key={track.label}
                  to={track.to}
                  className="cv-inset rounded-xl p-3.5 cv-hover-lift hover:border-sky-400/30 flex items-center gap-3.5"
                >
                  <AnimatedProgressRing value={track.done} max={track.total} size={46} strokeWidth={4.5} color={track.ringColor} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-medium text-slate-200 truncate">{track.label}</span>
                      <span className="font-mono text-slate-400 tabular-nums shrink-0 ml-2">
                        {track.done}/{track.total}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#161F2E] overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${track.bar} transition-all duration-500`}
                        style={{ width: `${track.pct}%` }}
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* 3. DSA Topic Mastery Grid + Recent Activity History */}
      <ScrollReveal delay={0.08}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* 14 DSA Topics Mastery */}
          <div className="lg:col-span-7 cv-surface cv-futuristic-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-400">
                <Code2 className="w-4 h-4" />
                <span>DSA Topic Mastery</span>
              </div>
              <Link to="/dsa" className="text-xs text-sky-400 hover:text-sky-300 font-medium">
                Explore all 200 →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {dsaTopics.items.map((topic) => (
                <Link
                  key={topic.id}
                  to={`/dsa/topic/${topic.id}`}
                  className="cv-inset rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 cv-hover-lift hover:border-sky-400/35"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] text-sky-400">{topic.code}.</span>
                      <span className="text-xs font-medium text-slate-200 truncate">
                        {topic.title}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1 w-24 rounded-full bg-[#161F2E] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                        style={{ width: `${topic.pct}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 font-mono text-[11px] tabular-nums text-slate-400">
                    <span>
                      {topic.solved}/{topic.total}
                    </span>
                    {topic.guideCompleted && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Activity History */}
          <div className="lg:col-span-5 cv-surface cv-futuristic-card rounded-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 bg-[#0D131F]/80 border-b border-white/[0.07] flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400">
                <Activity className="w-4 h-4" />
                <span>Recent Activity History</span>
              </div>
              <span className="font-mono text-[11px] text-slate-500">
                {recentActivity.length} entries
              </span>
            </div>

            {recentActivity.length === 0 ? (
              <div className="p-8 text-center space-y-3 flex-1 flex flex-col items-center justify-center">
                <Clock className="w-7 h-7 text-slate-600" />
                <p className="text-xs text-slate-400 max-w-xs">
                  No recent activity recorded yet. Solve a DSA problem or complete a topic guide to build your history.
                </p>
                <Link
                  to="/problem/two-sum"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs cv-btn-primary"
                >
                  <span>Start First Problem</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06] flex-1">
                {recentActivity.map((item) => (
                  <Link
                    key={item.id}
                    to={item.route}
                    className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.03] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg cv-inset flex items-center justify-center shrink-0">
                        {item.type === 'problem' ? (
                          <Code2 className="w-4 h-4 text-sky-400" />
                        ) : item.type === 'daily' ? (
                          <CalendarCheck className="w-4 h-4 text-amber-400" />
                        ) : (
                          <BookOpen className="w-4 h-4 text-violet-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-100 truncate">{item.title}</p>
                        <p className="text-[11px] text-slate-400 truncate">{item.subtitle}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] border ${
                          item.status === 'Solved' || item.status === 'Completed'
                            ? 'bg-emerald-500/12 border-emerald-400/30 text-emerald-300'
                            : 'bg-sky-500/12 border-sky-400/30 text-sky-300'
                        }`}
                      >
                        {item.status}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
};
