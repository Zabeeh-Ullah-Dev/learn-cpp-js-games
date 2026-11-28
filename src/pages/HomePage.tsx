import React, { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Box,
  Calendar,
  Code2,
  ExternalLink,
  Flame,
  Github,
  Globe,
  Layers,
  Linkedin,
  Mail,
  Terminal,
  Trophy,
} from 'lucide-react';
import { DifficultyBadge, StatusIndicator } from '../components/common/DifficultyBadge';
import { ParallaxLayer, ScrollReveal, TiltCard } from '../components/ui/MotionPrimitives';
import { CREATOR_INFO, CREATOR_SOCIAL_LINKS } from '../data/creator';

const Hero3DCanvas = lazy(() => import('../components/3d/Hero3DCanvas'));
import {
  DSA_PROBLEMS,
  DSA_TOPICS,
  FEATURED_PROBLEM_IDS,
  getDailyChallengeForDate,
  getProblemById,
} from '../data/dsa';
import { FUNDAMENTALS_MODULES } from '../data/fundamentals/modules';
import { OOP_MODULES, OOP_SYSTEM_BLUEPRINTS } from '../data/oop/modules';
import { getLocalDateKey, useCodeverseStore } from '../store/useCodeverseStore';

const SOCIAL_ICON = {
  github: Github,
  linkedin: Linkedin,
  portfolio: Globe,
  email: Mail,
} as const;

export const HomePage: React.FC = () => {
  const completedLessons = useCodeverseStore((s) => s.completedLessons);
  const problemStatus = useCodeverseStore((s) => s.problemStatus);
  const streak = useCodeverseStore((s) => s.streak);
  const xp = useCodeverseStore((s) => s.xp);
  const dailyHistory = useCodeverseStore((s) => s.dailyHistory);

  const todayKey = getLocalDateKey();
  const dailyProblem = getDailyChallengeForDate(todayKey);
  const isDailySolvedToday = dailyHistory.includes(todayKey);

  const fundCompleted = FUNDAMENTALS_MODULES.filter((m) => completedLessons.includes(m.id)).length;
  const oopCompleted = OOP_MODULES.filter((m) => completedLessons.includes(m.id)).length;
  const dsaSolved = Object.values(problemStatus).filter((st) => st === 'solved').length;
  const dsaAttempted = Object.values(problemStatus).filter((st) => st === 'attempted').length;

  const featuredProblems = FEATURED_PROBLEM_IDS.map((id) => getProblemById(id)).filter(
    (p): p is NonNullable<typeof p> => Boolean(p)
  );

  const paths = [
    {
      title: 'Programming Fundamentals',
      to: '/fundamentals',
      icon: BookOpen,
      accent: '#22D3EE',
      difficulty: 'Beginner → Core',
      countLabel: `${FUNDAMENTALS_MODULES.length} Modules · 33 MCQs · 33 Exercises`,
      description:
        'Build durable intuition for memory, control flow, functions, arrays, strings, pointers, and complexity in both C++ and JavaScript.',
      completed: fundCompleted,
      total: FUNDAMENTALS_MODULES.length,
    },
    {
      title: 'Object-Oriented Programming',
      to: '/oop',
      icon: Layers,
      accent: '#8B5CF6',
      difficulty: 'Core → Architecture',
      countLabel: `${OOP_MODULES.length} Modules · ${OOP_SYSTEM_BLUEPRINTS.length} System Blueprints`,
      description:
        'Master classes, encapsulation, polymorphism, SOLID principles, and real-world system designs with C++ vs JavaScript comparisons.',
      completed: oopCompleted,
      total: OOP_MODULES.length,
    },
    {
      title: 'Data Structures & Algorithms',
      to: '/dsa',
      icon: Code2,
      accent: '#3B82F6',
      difficulty: 'Easy · Medium · Hard',
      countLabel: `${DSA_PROBLEMS.length} Problems · ${DSA_TOPICS.length} Topics`,
      description:
        'Solve 200 curated algorithmic challenges in our split-screen Monaco IDE with live JavaScript execution, progressive hints, and dry runs.',
      completed: dsaSolved,
      total: DSA_PROBLEMS.length,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-16">
      {/* HERO SECTION */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-cyan-400">
            <Terminal className="w-3.5 h-3.5" />
            <span>CodeVerse Engineering Platform · C++ &amp; JavaScript</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold text-[#E6EDF3] leading-[1.06] tracking-tight">
            MASTER THE ART OF PROGRAMMING.
          </h1>

          <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-xl">
            Learn programming fundamentals, master object-oriented concepts, and solve real-world algorithmic challenges.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              to="/learn"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md text-[13px] cv-btn-primary"
            >
              <span>Start Learning</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/dsa"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md text-[13px] cv-btn-secondary"
            >
              <span>Explore DSA</span>
            </Link>
            <Link
              to="/visualizer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-md text-[13px] cv-btn-secondary border-cyan-500/35 text-cyan-200 hover:border-cyan-400/60"
            >
              <Box className="w-3.5 h-3.5 text-cyan-400" />
              <span>3D Visualizer</span>
            </Link>
            <Link
              to="/daily"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-md text-[13px] bg-[#121824] border border-[#243147] text-amber-300 hover:border-amber-500/45 transition-colors font-medium"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Daily Challenge</span>
            </Link>
          </div>

          {/* Platform Metric Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#1A2230]">
            {[
              { label: 'DSA Problems', value: `${DSA_PROBLEMS.length}` },
              { label: 'DSA Topics', value: `${DSA_TOPICS.length}` },
              { label: 'Lesson Modules', value: `${FUNDAMENTALS_MODULES.length + OOP_MODULES.length}` },
              { label: 'Languages', value: 'C++ / JS' },
            ].map((stat) => (
              <div key={stat.label} className="space-y-0.5">
                <div className="font-mono text-xl font-bold text-[#E6EDF3] tabular-nums">
                  {stat.value}
                </div>
                <div className="text-xs text-slate-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <ParallaxLayer className="lg:col-span-6" offset={22}>
          <Suspense
            fallback={
              <div className="cv-surface rounded-xl h-[410px] sm:h-[450px] lg:h-[480px] flex items-center justify-center font-mono text-xs text-cyan-400">
                Loading interactive 3D core...
              </div>
            }
          >
            <Hero3DCanvas />
          </Suspense>
        </ParallaxLayer>
      </section>

      {/* 3 STRUCTURED LEARNING PATHS */}
      <ScrollReveal>
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-mono uppercase tracking-wider text-[#3B82F6]">
                Curriculum Architecture
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#E6EDF3]">
                Three Structured Learning Paths
              </h2>
            </div>
            <Link
              to="/learn"
              className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-[#E6EDF3] transition-colors"
            >
              <span>View full roadmap</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {paths.map((path) => {
              const Icon = path.icon;
              const pct = Math.round((path.completed / Math.max(1, path.total)) * 100);
              return (
                <TiltCard key={path.title} className="h-full">
                  <Link
                    to={path.to}
                    className="group cv-surface hover:border-[#38BDF8]/45 rounded-xl p-6 h-full flex flex-col justify-between gap-5 transition-colors"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-lg bg-[#111826] border border-[#223047] flex items-center justify-center">
                          <Icon className="w-5 h-5" style={{ color: path.accent }} />
                        </div>
                        <span className="font-mono text-[11px] text-slate-400">{path.difficulty}</span>
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-lg font-bold text-[#E6EDF3] group-hover:text-white">
                          {path.title}
                        </h3>
                        <p className="text-xs font-mono text-slate-400">{path.countLabel}</p>
                        <p className="text-sm text-slate-400 leading-relaxed">{path.description}</p>
                      </div>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-[#1A2230]">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-slate-400">Progress</span>
                        <span className="text-[#E6EDF3] tabular-nums">
                          {path.completed}/{path.total} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-sm bg-[#161E2C] overflow-hidden">
                        <div
                          className="h-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: path.accent }}
                        />
                      </div>
                    </div>
                  </Link>
                </TiltCard>
              );
            })}
          </div>
        </section>
      </ScrollReveal>

      {/* FEATURED PROBLEMS */}
      <ScrollReveal delay={0.05}>
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-mono uppercase tracking-wider text-cyan-400">
                Interactive Practice
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#E6EDF3]">
                Featured Algorithmic Challenges
              </h2>
            </div>
            <Link
              to="/dsa"
              className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-[#E6EDF3] transition-colors"
            >
              <span>Browse all 200 problems</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredProblems.map((prob) => {
              const st = problemStatus[prob.id] ?? 'not-started';
              return (
                <TiltCard key={prob.id} maxDeg={3.5} className="h-full">
                  <Link
                    to={`/problem/${prob.id}`}
                    className="group cv-surface hover:border-[#38BDF8]/40 rounded-xl p-5 h-full flex flex-col justify-between gap-4 transition-colors"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-slate-500">#{prob.number}</span>
                        <DifficultyBadge difficulty={prob.difficulty} compact />
                      </div>
                      <h3 className="text-base font-semibold text-[#E6EDF3] group-hover:text-cyan-300 transition-colors">
                        {prob.title}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {prob.statement}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#1A2230] text-xs">
                      <StatusIndicator status={st} />
                      <span className="font-mono text-slate-400">{prob.topic}</span>
                    </div>
                  </Link>
                </TiltCard>
              );
            })}
          </div>
        </section>
      </ScrollReveal>

      {/* DAILY CHALLENGE & PROGRESS PREVIEW */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Challenge Card */}
        <div className="lg:col-span-7 cv-surface rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400">
                <Calendar className="w-3.5 h-3.5" />
                <span>Daily Challenge · {todayKey}</span>
              </div>
              <DifficultyBadge difficulty={dailyProblem.difficulty} compact />
            </div>

            <h3 className="text-xl font-bold text-[#E6EDF3]">
              #{dailyProblem.number} {dailyProblem.title}
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">{dailyProblem.statement}</p>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400 pt-1">
              <span>Topic: {dailyProblem.topic}</span>
              <span>·</span>
              <span className="text-emerald-400">+{dailyProblem.xp} XP + 100 Daily Bonus</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#1A2230]">
            <span className="text-xs text-slate-400">
              {isDailySolvedToday
                ? 'Completed today — daily bonus unlocked.'
                : 'Solve today to keep your coding streak alive.'}
            </span>
            <div className="flex items-center gap-2">
              <Link to="/daily" className="px-3.5 py-2 rounded-md text-xs cv-btn-secondary">
                Calendar &amp; History
              </Link>
              <Link
                to={`/problem/${dailyProblem.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs cv-btn-primary"
              >
                <span>Solve Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Live Learning Progress Card */}
        <div className="lg:col-span-5 cv-surface rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-blue-400">
                <Trophy className="w-3.5 h-3.5" />
                <span>Your Workspace Progress</span>
              </div>
              <Link to="/dashboard" className="text-xs text-cyan-400 hover:underline">
                Full Dashboard →
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="cv-inset rounded-lg p-3.5">
                <div className="text-xs text-slate-400">DSA Solved</div>
                <div className="font-mono text-2xl font-bold text-[#E6EDF3] tabular-nums mt-1">
                  {dsaSolved}
                  <span className="text-xs text-slate-500 font-normal"> / 200</span>
                </div>
              </div>
              <div className="cv-inset rounded-lg p-3.5">
                <div className="text-xs text-slate-400">Total XP</div>
                <div className="font-mono text-2xl font-bold text-cyan-400 tabular-nums mt-1">
                  {xp}
                </div>
              </div>
              <div className="cv-inset rounded-lg p-3.5">
                <div className="text-xs text-slate-400">Active Streak</div>
                <div className="font-mono text-2xl font-bold text-amber-400 tabular-nums mt-1">
                  {streak.current}d
                </div>
              </div>
              <div className="cv-inset rounded-lg p-3.5">
                <div className="text-xs text-slate-400">Attempted</div>
                <div className="font-mono text-2xl font-bold text-slate-200 tabular-nums mt-1">
                  {dsaAttempted}
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            All saved code, solved status, bookmarks, and lesson completions persist automatically in your browser.
          </p>
        </div>
      </section>

      {/* CREATOR PROFILE SECTION */}
      <ScrollReveal delay={0.06}>
        <section className="cv-surface rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-500">
              Platform Creator
            </span>
            <h2 className="text-2xl font-bold text-[#E6EDF3]">{CREATOR_INFO.name}</h2>
            <p className="text-sm font-medium text-cyan-400">{CREATOR_INFO.designation}</p>
            <p className="text-sm text-slate-400 leading-relaxed">{CREATOR_INFO.bio}</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 shrink-0 lg:w-80">
            {CREATOR_SOCIAL_LINKS.map((link) => {
              const Icon = SOCIAL_ICON[link.id];
              const external = link.id !== 'email';
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-md bg-[#111723] border border-[#223047] hover:border-[#3B82F6]/55 text-xs font-medium text-slate-200 hover:text-white transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-3.5 h-3.5 text-[#3B82F6]" />
                    <span>{link.label}</span>
                  </span>
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              );
            })}
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
};
