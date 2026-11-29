import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Calendar,
  Code2,
  ExternalLink,
  Flame,
  Github,
  Globe,
  Layers,
  Linkedin,
  Mail,
  Trophy,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { DifficultyBadge, StatusIndicator } from '../components/common/DifficultyBadge';
import { HeroCodeStudio } from '../components/home/HeroCodeStudio';
import {
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
  TiltCard,
} from '../components/ui/MotionPrimitives';
import { CREATOR_INFO, CREATOR_SOCIAL_LINKS } from '../data/creator';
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
      accentFrom: '#38BDF8',
      accentTo: '#0284C7',
      iconColor: 'text-sky-400',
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
      accentFrom: '#818CF8',
      accentTo: '#4F46E5',
      iconColor: 'text-indigo-400',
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
      accentFrom: '#60A5FA',
      accentTo: '#2563EB',
      iconColor: 'text-blue-400',
      difficulty: 'Easy · Medium · Hard',
      countLabel: `${DSA_PROBLEMS.length} Problems · ${DSA_TOPICS.length} Topics`,
      description:
        'Solve 200 curated algorithmic challenges in our split-screen Monaco IDE with live JavaScript execution, progressive hints, and dry runs.',
      completed: dsaSolved,
      total: DSA_PROBLEMS.length,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-20">
      {/* HERO SECTION */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 space-y-6"
        >
          <p className="text-xs font-medium tracking-wide text-sky-400">
            C++ &amp; JavaScript · Structured CS Curriculum &amp; Live Algorithm Visualizer
          </p>

          <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold leading-[1.07] tracking-tight text-white">
            Master the Art of{' '}
            <span className="cv-gradient-flow bg-gradient-to-r from-sky-300 via-blue-400 to-cyan-300 bg-clip-text text-transparent">
              Programming.
            </span>
          </h1>

          <p className="text-base sm:text-[17px] text-slate-400 leading-relaxed max-w-xl">
            Build deep engineering intuition from core fundamentals and OOP architecture to 200 curated DSA problems — complete with step-by-step code tracing and visual dry runs.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/learn"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm cv-btn-primary whitespace-nowrap"
            >
              <span>Start Learning</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/dsa"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm cv-btn-secondary whitespace-nowrap"
            >
              <span>Explore DSA 200</span>
            </Link>
            <Link
              to="/visualizer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm cv-btn-secondary whitespace-nowrap"
            >
              <Activity className="w-4 h-4 text-sky-400" />
              <span>Visualizer</span>
            </Link>
            <Link
              to="/daily"
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-sm text-amber-300 hover:text-amber-200 transition-colors font-medium whitespace-nowrap"
            >
              <Flame className="w-4 h-4" />
              <span>Daily Challenge</span>
            </Link>
          </div>

          {/* Crisp Architectural Metric Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/[0.07]">
            {[
              { label: 'DSA Problems', value: `${DSA_PROBLEMS.length}` },
              { label: 'DSA Topics', value: `${DSA_TOPICS.length}` },
              { label: 'Lesson Modules', value: `${FUNDAMENTALS_MODULES.length + OOP_MODULES.length}` },
              { label: 'Languages', value: 'C++ / JS' },
            ].map((stat) => (
              <div key={stat.label} className="space-y-0.5">
                <div className="font-mono text-xl font-bold text-slate-100 tabular-nums">
                  {stat.value}
                </div>
                <div className="text-xs text-slate-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.58, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <HeroCodeStudio />
        </motion.div>
      </section>

      {/* 3 STRUCTURED LEARNING PATHS */}
      <ScrollReveal>
        <section className="space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-sky-400">Curriculum Architecture</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Three Structured Learning Paths
              </h2>
            </div>
            <Link
              to="/learn"
              className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"
            >
              <span>View full roadmap</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {paths.map((path) => {
              const Icon = path.icon;
              const pct = Math.round((path.completed / Math.max(1, path.total)) * 100);
              return (
                <StaggerItem key={path.title} className="h-full">
                  <TiltCard className="h-full">
                    <Link
                      to={path.to}
                      className="group cv-surface hover:border-white/[0.16] rounded-xl p-6 h-full flex flex-col justify-between gap-6 transition-colors"
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="w-10 h-10 rounded-lg bg-white/[0.04] border border-white/[0.09] flex items-center justify-center group-hover:border-sky-400/35 transition-colors">
                            <Icon className={`w-5 h-5 ${path.iconColor}`} />
                          </div>
                          <span className="font-mono text-[11px] text-slate-400">{path.difficulty}</span>
                        </div>

                        <div className="space-y-2">
                          <h3 className="text-lg font-bold text-slate-100 group-hover:text-white transition-colors">
                            {path.title}
                          </h3>
                          <p className="text-xs font-mono text-slate-500">{path.countLabel}</p>
                          <p className="text-sm text-slate-400 leading-relaxed">{path.description}</p>
                        </div>
                      </div>

                      <div className="space-y-2.5 pt-4 border-t border-white/[0.06]">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="text-slate-500">Completion</span>
                          <span className="text-slate-200 tabular-nums">
                            {path.completed}/{path.total} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${pct}%`,
                              background: `linear-gradient(90deg, ${path.accentFrom}, ${path.accentTo})`,
                            }}
                          />
                        </div>
                      </div>
                    </Link>
                  </TiltCard>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </section>
      </ScrollReveal>

      {/* FEATURED PROBLEMS */}
      <ScrollReveal delay={0.04}>
        <section className="space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-sky-400">Interactive Practice</p>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                Featured Algorithmic Challenges
              </h2>
            </div>
            <Link
              to="/dsa"
              className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors"
            >
              <span>Browse all 200 problems</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" staggerSec={0.045}>
            {featuredProblems.map((prob) => {
              const st = problemStatus[prob.id] ?? 'not-started';
              return (
                <StaggerItem key={prob.id} className="h-full">
                  <TiltCard className="h-full">
                    <Link
                      to={`/problem/${prob.id}`}
                      className="group cv-surface hover:border-white/[0.16] rounded-xl p-5 h-full flex flex-col justify-between gap-4 transition-colors"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs text-slate-500">#{prob.number}</span>
                          <DifficultyBadge difficulty={prob.difficulty} compact />
                        </div>
                        <h3 className="text-[15.5px] font-semibold text-slate-100 group-hover:text-sky-300 transition-colors">
                          {prob.title}
                        </h3>
                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                          {prob.statement}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-white/[0.06] text-xs">
                        <StatusIndicator status={st} />
                        <span className="font-mono text-slate-500">{prob.topic}</span>
                      </div>
                    </Link>
                  </TiltCard>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </section>
      </ScrollReveal>

      {/* DAILY CHALLENGE & PROGRESS PREVIEW */}
      <ScrollReveal delay={0.05}>
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Daily Challenge Card */}
          <div className="lg:col-span-7 cv-surface rounded-xl p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Daily Challenge · {todayKey}</span>
                </div>
                <DifficultyBadge difficulty={dailyProblem.difficulty} compact />
              </div>

              <h3 className="text-xl font-bold text-white">
                #{dailyProblem.number} {dailyProblem.title}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">{dailyProblem.statement}</p>

              <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-400 pt-1">
                <span>Topic: {dailyProblem.topic}</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="text-emerald-400">+{dailyProblem.xp} XP + 100 Daily Bonus</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/[0.06]">
              <span className="text-xs text-slate-400">
                {isDailySolvedToday
                  ? 'Completed today — daily bonus unlocked.'
                  : 'Solve today to keep your coding streak alive.'}
              </span>
              <div className="flex items-center gap-2">
                <Link to="/daily" className="px-3.5 py-2 rounded-lg text-xs cv-btn-secondary">
                  Calendar &amp; History
                </Link>
                <Link
                  to={`/problem/${dailyProblem.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs cv-btn-primary"
                >
                  <span>Solve Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Live Learning Progress Card */}
          <div className="lg:col-span-5 cv-surface rounded-xl p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-medium text-sky-400">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Your Workspace Progress</span>
                </div>
                <Link to="/dashboard" className="text-xs text-slate-400 hover:text-white transition-colors">
                  Full Dashboard →
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="cv-inset rounded-lg p-3.5">
                  <div className="text-xs text-slate-400">DSA Solved</div>
                  <div className="font-mono text-2xl font-bold text-white tabular-nums mt-1">
                    {dsaSolved}
                    <span className="text-xs text-slate-500 font-normal"> / 200</span>
                  </div>
                </div>
                <div className="cv-inset rounded-lg p-3.5">
                  <div className="text-xs text-slate-400">Total XP</div>
                  <div className="font-mono text-2xl font-bold text-sky-400 tabular-nums mt-1">
                    {xp}
                  </div>
                </div>
                <div className="cv-inset rounded-lg p-3.5">
                  <div className="text-xs text-slate-400">Active Streak</div>
                  <div className="font-mono text-2xl font-bold text-amber-300 tabular-nums mt-1">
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
      </ScrollReveal>

      {/* CREATOR PROFILE SECTION */}
      <ScrollReveal delay={0.06}>
        <section className="cv-surface rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <span className="text-xs font-medium text-slate-500">Platform Creator</span>
            <h2 className="text-2xl font-bold text-white">{CREATOR_INFO.name}</h2>
            <p className="text-sm font-medium text-sky-400">{CREATOR_INFO.designation}</p>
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
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-white/[0.08] hover:border-sky-400/40 hover:bg-white/[0.06] text-xs font-medium text-slate-200 hover:text-white transition-all"
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-3.5 h-3.5 text-sky-400" />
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
