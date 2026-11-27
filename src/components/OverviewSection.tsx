import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Boxes,
  CheckCircle2,
  Code2,
  FileText,
  Flame,
  Gamepad2,
  Github,
  Globe,
  Layers,
  Linkedin,
  Play,
  Terminal,
} from 'lucide-react';
import type {
  GameId,
  Language,
  NavSection,
  ProblemTrack,
  StreakState,
  UserProgress,
} from '../types';
import { LESSONS } from '../data/lessons';
import {
  DSA_PROBLEMS,
  FUNDAMENTALS_PROBLEMS,
  OOP_PROBLEMS,
  PROBLEMS,
  TRACK_META,
} from '../data/problems/index';
import { CREATOR_PROFILE, PERMANENT_CREATOR_LINKS } from '../data/creatorLinks';
import type { DailyChallengeInfo } from '../utils/dailyChallenge';
import { Hero3DScene } from './Hero3DScene';
import { DailyChallengeCard } from './DailyChallengeCard';
import { DifficultyBadge } from './DifficultyBadge';
import { Tilt3DCard } from './Tilt3DCard';

interface OverviewSectionProps {
  progress: UserProgress;
  streak: StreakState;
  dailyChallenge: DailyChallengeInfo;
  isDailyCompletedToday: boolean;
  onNavigate: (section: NavSection) => void;
  onOpenTrack: (language: Language) => void;
  onOpenProblemTrack: (track: ProblemTrack) => void;
  onOpenProblem: (problemId: string, dailyMode?: boolean) => void;
  onLaunchGame: (gameId: GameId) => void;
}

const RACER_IMG = '/src/assets/images/game_turbo_racer_1795711333915.jpg';
const RUNNER_IMG = '/src/assets/images/game_cipher_runner_1795711334626.jpg';

const CREATOR_LINK_STYLES = {
  portfolio: { icon: Globe, cubeClass: 'icon-3d-emerald', index: '01' },
  resume: { icon: FileText, cubeClass: 'icon-3d-amber', index: '02' },
  github: { icon: Github, cubeClass: 'icon-3d-slate', index: '03' },
  linkedin: { icon: Linkedin, cubeClass: 'icon-3d-crimson', index: '04' },
} as const;

export const OverviewSection: React.FC<OverviewSectionProps> = ({
  progress,
  streak,
  dailyChallenge,
  isDailyCompletedToday,
  onNavigate,
  onOpenTrack,
  onOpenProblemTrack,
  onOpenProblem,
  onLaunchGame,
}) => {
  const [failedGames, setFailedGames] = useState<Record<string, boolean>>({});

  const cppLessons = LESSONS.filter((l) => l.language === 'cpp');
  const jsLessons = LESSONS.filter((l) => l.language === 'javascript');
  const cppCompleted = cppLessons.filter((l) => progress.completedLessons.includes(l.id)).length;
  const jsCompleted = jsLessons.filter((l) => progress.completedLessons.includes(l.id)).length;

  const fundSolved = FUNDAMENTALS_PROBLEMS.filter((p) =>
    progress.solvedProblems.includes(p.id)
  ).length;
  const oopSolved = OOP_PROBLEMS.filter((p) => progress.solvedProblems.includes(p.id)).length;
  const dsaSolved = DSA_PROBLEMS.filter((p) => progress.solvedProblems.includes(p.id)).length;

  const studioPages: {
    index: string;
    section: NavSection;
    title: string;
    metric: string;
    description: string;
    cta: string;
    icon: React.ReactNode;
    cubeClass: string;
    ctaColor: string;
  }[] = [
    {
      index: '01.',
      section: 'dsa-visual',
      title: 'Learn DSA Visually',
      metric: '6 Visualizers',
      description:
        'Step through Sorting, Binary Search, BST trees, Graph BFS/DFS, Stack & Queue, and Linked List pointer reversals.',
      cta: 'Open Visualizer Lab',
      icon: <BarChart3 className="h-5 w-5" />,
      cubeClass: 'icon-3d-emerald',
      ctaColor: 'text-[#0B6E4F]',
    },
    {
      index: '02.',
      section: 'learn',
      title: 'Interactive Learn Studio',
      metric: `${progress.completedLessons.length}/${LESSONS.length} Lessons`,
      description:
        'Guided C++ and JavaScript lessons with syntax tables, memory diagrams, and live browser execution.',
      cta: 'Open Learn Studio',
      icon: <Code2 className="h-5 w-5" />,
      cubeClass: 'icon-3d-amber',
      ctaColor: 'text-[#B96D12]',
    },
    {
      index: '03.',
      section: 'problems',
      title: 'Problem Arena',
      metric: `${progress.solvedProblems.length}/${PROBLEMS.length} Solved`,
      description:
        '190 dual-language problems across Fundamentals, OOP, and DSA with Difficulty badges, sorting, and instant test suites.',
      cta: 'Open Problem Arena',
      icon: <Layers className="h-5 w-5" />,
      cubeClass: 'icon-3d-slate',
      ctaColor: 'text-[#111C18]',
    },
    {
      index: '04.',
      section: 'games',
      title: 'One-Line Code Arcade',
      metric: '2 Playable 3D Games',
      description:
        'Write 1 line of Beginner, Fundamentals, or OOP code to power 3D supercar nitro boosts and temple parkour.',
      cta: 'Enter Code Arcade',
      icon: <Gamepad2 className="h-5 w-5" />,
      cubeClass: 'icon-3d-crimson',
      ctaColor: 'text-[#B32D39]',
    },
  ];

  const curriculumTracks: {
    id: ProblemTrack;
    solved: number;
    total: number;
    accentText: string;
    accentBar: string;
    cubeClass: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'fundamentals',
      solved: fundSolved,
      total: FUNDAMENTALS_PROBLEMS.length,
      accentText: 'text-[#B96D12]',
      accentBar: 'bg-[#C87A19]',
      cubeClass: 'icon-3d-amber',
      icon: <BookOpen className="h-5 w-5" />,
    },
    {
      id: 'oop',
      solved: oopSolved,
      total: OOP_PROBLEMS.length,
      accentText: 'text-[#B32D39]',
      accentBar: 'bg-[#B8323F]',
      cubeClass: 'icon-3d-crimson',
      icon: <Boxes className="h-5 w-5" />,
    },
    {
      id: 'dsa',
      solved: dsaSolved,
      total: DSA_PROBLEMS.length,
      accentText: 'text-[#0B6E4F]',
      accentBar: 'bg-[#0B6E4F]',
      cubeClass: 'icon-3d-emerald',
      icon: <Layers className="h-5 w-5" />,
    },
  ];

  const featuredGames: {
    id: GameId;
    title: string;
    genre: string;
    concept: string;
    description: string;
    image: string;
    best: number;
    btnClass: string;
  }[] = [
    {
      id: 'turbo-racer',
      title: 'Turbo Code Racer 3D',
      genre: '3D WebGL Grand Prix · C++ & JS',
      concept: 'Beginner · Fundamentals · OOP',
      description:
        'Write 1 line of Beginner, Fundamentals, or OOP code to ignite 3D Nitro Boost, blast past rival supercars, and cross the 2,800m finish gantry.',
      image: RACER_IMG,
      best: progress.gameBestScores['turbo-racer'],
      btnClass: 'btn-3d-emerald',
    },
    {
      id: 'cipher-runner',
      title: 'Cipher Runner 3D',
      genre: '3D WebGL Temple Run · C++ & JS',
      concept: 'Beginner · Fundamentals · OOP',
      description:
        'Sprint across a sunlit ancient sandstone temple causeway. Type 1 line of code to Jump chasms, Slide under stone arches, and Dash through rune gates.',
      image: RUNNER_IMG,
      best: progress.gameBestScores['cipher-runner'],
      btnClass: 'btn-3d-amber',
    },
  ];

  const spotlightProblems = [
    FUNDAMENTALS_PROBLEMS[0],
    OOP_PROBLEMS[0],
    DSA_PROBLEMS[0],
    DSA_PROBLEMS[60],
  ].filter(Boolean);

  return (
    <div className="overflow-x-clip">
      {/* ARCHITECTURAL NORDIC HERO + SUNLIT BOTANICAL EMERALD 3D WEBGL SCULPTURE */}
      <section className="mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 lg:px-8 lg:pt-14 lg:pb-14">
        <div className="grid items-stretch gap-10 lg:grid-cols-12">
          {/* Left Column: Crisp Geometric Display Headline & Rounded Architectural CTAs */}
          <div className="flex min-w-0 flex-col justify-center lg:col-span-6">
            <p className="font-mono text-xs font-semibold tracking-[0.04em] text-[#0B6E4F]">
              C++ &amp; JavaScript 3D Engineering Studio
            </p>
            <h1 className="mt-4 max-w-2xl font-display text-4xl font-bold tracking-tight text-[#111C18] sm:text-5xl lg:text-[3.75rem] lg:leading-[1.03]">
              Master Algorithms &amp; <span className="text-[#0B6E4F]">Code in 3D</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4B5D55]">
              Explore sculptural 3D algorithmic models, step through six visual DSA laboratories,
              conquer 190 dual-language C++ and JavaScript challenges, and race inside live 3D
              one-line coding games.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('problems')}
                className="btn-3d-emerald inline-flex h-12 items-center gap-2 rounded-full px-7 text-sm whitespace-nowrap"
              >
                Explore 190 Problems
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dsa-visual')}
                className="btn-3d-paper inline-flex h-12 items-center gap-2 rounded-full px-6 text-sm whitespace-nowrap"
              >
                <BarChart3 className="h-4 w-4 text-[#0B6E4F]" />
                Learn DSA Visually
              </button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 text-xs font-medium text-[#6D7E76]">
              <span>In-browser C++ &amp; JS runtime</span>
              <span aria-hidden="true">·</span>
              <span>6 interactive DSA labs</span>
              <span aria-hidden="true">·</span>
              <span>2 Three.js 3D coding games</span>
            </div>
          </div>

          {/* Right Column: Interactive Sunlit Emerald & Brass 3D WebGL Sculpture */}
          <div className="min-w-0 lg:col-span-6">
            <Hero3DScene />
          </div>
        </div>

        {/* Unified 4-Column Architectural Telemetry Bar */}
        <div className="card-3d mt-12 grid grid-cols-2 divide-y divide-[#E2EAE0] overflow-hidden rounded-3xl lg:grid-cols-4 lg:divide-x lg:divide-y-0">
          <div className="px-6 py-5">
            <p className="font-mono text-2xl font-bold text-[#111C18] tabular-nums">
              {progress.solvedProblems.length}
              <span className="text-base font-medium text-[#81918A]">/{PROBLEMS.length}</span>
            </p>
            <p className="mt-1 text-xs font-medium text-[#5A6C64]">C++ &amp; JS Problems Solved</p>
          </div>
          <div className="px-6 py-5">
            <p className="font-mono text-2xl font-bold text-[#111C18] tabular-nums">
              {progress.completedLessons.length}
              <span className="text-base font-medium text-[#81918A]">/{LESSONS.length}</span>
            </p>
            <p className="mt-1 text-xs font-medium text-[#5A6C64]">Interactive Studio Lessons</p>
          </div>
          <div className="px-6 py-5" data-testid="daily-streak">
            <p className="inline-flex items-center gap-1.5 font-mono text-2xl font-bold text-[#0B6E4F] tabular-nums">
              <Flame className="h-5 w-5 fill-[#0B6E4F]/20" />
              {streak.currentStreak} {streak.currentStreak === 1 ? 'Day' : 'Days'}
            </p>
            <p className="mt-1 text-xs font-medium text-[#5A6C64]">
              Daily Coding Streak · Best {streak.longestStreak}d
            </p>
          </div>
          <div className="px-6 py-5">
            <p
              data-testid="total-xp-value"
              className="font-mono text-2xl font-bold text-[#B96D12] tabular-nums"
            >
              {progress.xp} XP
            </p>
            <p className="mt-1 text-xs font-medium text-[#5A6C64]">Earned Mastery Points</p>
          </div>
        </div>
      </section>

      {/* DAILY CHALLENGE FEATURE BAND */}
      <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <DailyChallengeCard
          daily={dailyChallenge}
          isCompletedToday={isDailyCompletedToday}
          totalDailyCount={progress.completedDailyChallenges.length}
          onStartDailyChallenge={(problemId) => onOpenProblem(problemId, true)}
        />
      </div>

      {/* DEDICATED WORKSPACE STUDIOS */}
      <section className="mx-auto max-w-7xl border-t border-[#DCE4DA] px-4 py-14 sm:px-6 lg:px-8">
        <div>
          <p className="font-mono text-xs font-semibold text-[#0B6E4F]">Dedicated Workspace Pages</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111C18] sm:text-4xl">
            Four Focused Studios for Complete Mastery
          </h2>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#4B5D55]">
            Every discipline lives on its own dedicated page so you can study language mechanics,
            visualize algorithms, solve problems, or race in 3D without distraction.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {studioPages.map((page) => (
            <Tilt3DCard
              key={page.section}
              as="article"
              maxTilt={5}
              className="flex flex-col justify-between rounded-3xl p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`${page.cubeClass} flex h-11 w-11 items-center justify-center rounded-2xl`}
                  >
                    {page.icon}
                  </div>
                  <span className="font-mono text-[11px] font-medium text-[#6D7E76] tabular-nums">
                    {page.metric}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-[#111C18]">
                  <span className="mr-1.5 font-mono text-xs text-[#81918A]">{page.index}</span>
                  {page.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4B5D55]">{page.description}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(page.section)}
                className={`mt-6 inline-flex items-center gap-1.5 text-xs font-bold transition-transform hover:translate-x-0.5 whitespace-nowrap ${page.ctaColor}`}
              >
                {page.cta}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </Tilt3DCard>
          ))}
        </div>
      </section>

      {/* THREE CURRICULUM PILLARS: FUNDAMENTALS (20) · OOP (20) · DSA (150) */}
      <section className="mx-auto max-w-7xl border-t border-[#DCE4DA] px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold text-[#0B6E4F]">
              Complete Dual-Language Roadmap
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111C18] sm:text-4xl">
              Fundamentals, OOP &amp; Full DSA Curriculum
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#4B5D55]">
              Every question supports both C++ and JavaScript with instant browser-side test
              verification—structured from core syntax to interview mastery.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('problems')}
            className="inline-flex items-center gap-1.5 self-start text-sm font-bold text-[#0B6E4F] transition-colors hover:text-[#08583F] sm:self-auto whitespace-nowrap"
          >
            Open Problem Arena
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {curriculumTracks.map((t) => {
            const meta = TRACK_META[t.id];
            const pct = t.total > 0 ? Math.round((t.solved / t.total) * 100) : 0;
            return (
              <Tilt3DCard
                key={t.id}
                as="article"
                maxTilt={4.5}
                className="flex flex-col justify-between rounded-3xl p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className={`${t.cubeClass} flex h-11 w-11 items-center justify-center rounded-2xl`}
                    >
                      {t.icon}
                    </div>
                    <span className={`font-mono text-xs font-semibold tabular-nums ${t.accentText}`}>
                      {t.total} Questions · C++ &amp; JS
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-[#111C18]">
                    {meta.label}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B5D55]">{meta.description}</p>

                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs font-medium text-[#6D7E76] tabular-nums">
                      <span>Progress</span>
                      <span className="font-mono font-semibold text-[#111C18]">
                        {t.solved}/{t.total} solved ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E5EBE3]">
                      <div
                        className={`h-full rounded-full ${t.accentBar} transition-all duration-200`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 border-t border-[#E6EDE4] pt-4">
                  <button
                    type="button"
                    onClick={() => onOpenProblemTrack(t.id)}
                    className="btn-3d-paper inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs"
                  >
                    Practice {meta.shortLabel} ({t.total})
                    <ArrowRight className="h-3.5 w-3.5 text-[#0B6E4F]" />
                  </button>
                </div>
              </Tilt3DCard>
            );
          })}
        </div>
      </section>

      {/* 3D CODING ARCADE SHOWCASE */}
      <section className="mx-auto max-w-7xl border-t border-[#DCE4DA] px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold text-[#B96D12]">
              Beginner · Fundamentals · OOP 3D Arcade
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111C18] sm:text-4xl">
              Code One Line to Race &amp; Run in 3D
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#4B5D55]">
              Two playable Three.js 3D WebGL arcade games where writing a single line of C++ or
              JavaScript ignites nitro boosts and clears temple obstacles.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="inline-flex items-center gap-1.5 self-start text-sm font-bold text-[#0B6E4F] transition-colors hover:text-[#08583F] sm:self-auto whitespace-nowrap"
          >
            Enter Arcade
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {featuredGames.map((game) => (
            <Tilt3DCard
              key={game.id}
              as="article"
              maxTilt={3.8}
              className="flex flex-col overflow-hidden rounded-3xl"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#E2EAE0] bg-[#ECF0EA]">
                {!failedGames[game.id] ? (
                  <img
                    src={game.image}
                    alt={`${game.title} — ${game.genre}`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedGames((prev) => ({ ...prev, [game.id]: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#ECF0EA]">
                    <Gamepad2 className="h-10 w-10 text-[#0B6E4F]" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="text-xs font-medium text-[#6D7E76]">
                    {game.genre} <span aria-hidden="true">·</span> {game.concept}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-[#111C18]">
                    {game.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B5D55]">{game.description}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#E6EDE4] pt-4">
                  <span className="font-mono text-xs font-medium text-[#6D7E76] tabular-nums">
                    Best: <strong className="text-[#111C18]">{game.best}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onLaunchGame(game.id)}
                    className={`${game.btnClass} inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs whitespace-nowrap`}
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Play Now
                  </button>
                </div>
              </div>
            </Tilt3DCard>
          ))}
        </div>
      </section>

      {/* LANGUAGE TRACKS + QUICK-START PROBLEMS + PERMANENT CREATOR HUB */}
      <section className="mx-auto max-w-7xl border-t border-[#DCE4DA] px-4 py-14 pb-20 sm:px-6 lg:px-8">
        <div className="mb-14 grid gap-6 md:grid-cols-2">
          <Tilt3DCard
            as="article"
            maxTilt={4}
            className="flex flex-col justify-between rounded-3xl p-6"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-[#6D7E76]">
                <span className="font-semibold text-[#0B6E4F]">C++ Core, OOP &amp; STL</span>
                <span className="font-mono font-medium tabular-nums">
                  {cppCompleted}/{cppLessons.length} completed
                </span>
              </div>
              <h3 className="mt-2.5 font-display text-2xl font-bold text-[#111C18]">
                C++ Interactive Studio
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5D55]">
                Learn static types, pointers, vectors, OOP classes, and sliding-window STL patterns
                with live execution right inside your browser.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-[#E6EDE4] pt-4">
              <span className="text-xs font-medium text-[#6D7E76]">
                {cppLessons.length} guided lessons
              </span>
              <button
                type="button"
                onClick={() => onOpenTrack('cpp')}
                className="btn-3d-emerald inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs"
              >
                <Code2 className="h-3.5 w-3.5" />
                Open C++ Lessons
              </button>
            </div>
          </Tilt3DCard>

          <Tilt3DCard
            as="article"
            maxTilt={4}
            className="flex flex-col justify-between rounded-3xl p-6"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-[#6D7E76]">
                <span className="font-semibold text-[#B96D12]">
                  JavaScript ES2024 &amp; Algorithms
                </span>
                <span className="font-mono font-medium tabular-nums">
                  {jsCompleted}/{jsLessons.length} completed
                </span>
              </div>
              <h3 className="mt-2.5 font-display text-2xl font-bold text-[#111C18]">
                JavaScript Interactive Studio
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5D55]">
                Build fluency with closures, map/filter/reduce, destructuring, Maps/Sets, ES6
                classes, and dynamic programming patterns.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-[#E6EDE4] pt-4">
              <span className="text-xs font-medium text-[#6D7E76]">
                {jsLessons.length} guided lessons
              </span>
              <button
                type="button"
                onClick={() => onOpenTrack('javascript')}
                className="btn-3d-amber inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs"
              >
                <Terminal className="h-3.5 w-3.5" />
                Open JS Lessons
              </button>
            </div>
          </Tilt3DCard>
        </div>

        {/* Quick-Start Problems Ledger */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#111C18]">
              Quick-Start Problems
            </h2>
            <p className="mt-1.5 text-sm text-[#4B5D55]">
              Jump directly into a Fundamentals, OOP, or DSA problem in C++ or JavaScript.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('problems')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B6E4F] transition-colors hover:text-[#08583F] whitespace-nowrap"
          >
            Browse all {PROBLEMS.length} problems
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="card-3d mt-6 overflow-hidden rounded-3xl divide-y divide-[#E6EDE4]">
          {spotlightProblems.map((problem) => {
            const solved = progress.solvedProblems.includes(problem.id);
            return (
              <div
                key={problem.id}
                className="flex flex-col justify-between gap-3 px-6 py-4 transition-colors hover:bg-[#F7FAF6] sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#6D7E76]">
                    <span className="font-mono font-semibold tabular-nums">
                      #{String(problem.number).padStart(3, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#0B6E4F]">
                      {TRACK_META[problem.track].shortLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{problem.topic}</span>
                    <span aria-hidden="true">·</span>
                    <DifficultyBadge difficulty={problem.difficulty} size="xs" />
                    {solved && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#0B6E4F]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Solved
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-1.5 font-sans text-base font-bold text-[#111C18]">
                    {problem.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenProblem(problem.id)}
                  className="btn-3d-paper inline-flex items-center gap-1.5 self-start rounded-full px-4 py-2 text-xs sm:self-auto whitespace-nowrap"
                >
                  Solve
                  <ArrowRight className="h-3.5 w-3.5 text-[#0B6E4F]" />
                </button>
              </div>
            );
          })}
        </div>

        {/* PERMANENT CREATOR HUB — ZABEEH ULLAH */}
        <Tilt3DCard
          as="section"
          maxTilt={2.2}
          aria-label="Built by Zabeeh Ullah"
          data-testid="creator-links-hub"
          className="mt-14 overflow-hidden rounded-3xl p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 border-b border-[#E6EDE4] pb-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs font-semibold text-[#0B6E4F]">
                Creator &amp; Engineering Profile
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111C18]">
                Built by <span className="text-[#0B6E4F]">{CREATOR_PROFILE.name}</span>
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4B5D55]">
                {CREATOR_PROFILE.role}. Explore the live portfolio, view the interactive resume,
                browse open-source repositories on GitHub, or connect directly on LinkedIn.
              </p>
            </div>
            <p className="font-mono text-xs font-medium text-[#6D7E76] whitespace-nowrap">
              Permanent Creator Links · 4 Channels
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PERMANENT_CREATOR_LINKS.map((link) => {
              const cfg = CREATOR_LINK_STYLES[link.id];
              const Icon = cfg.icon;
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-2xl border border-[#DCE4DA] bg-[#F8FAF7] p-5 transition-all duration-150 hover:-translate-y-1 hover:border-[#0B6E4F]/50 hover:bg-[#FFFFFF] hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`${cfg.cubeClass} flex h-10 w-10 items-center justify-center rounded-xl`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-[#81918A] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0B6E4F]" />
                  </div>
                  <div className="mt-4">
                    <p className="text-sm font-bold text-[#111C18] transition-colors group-hover:text-[#0B6E4F]">
                      {link.label}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#5A6C64]">
                      {link.description}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </Tilt3DCard>
      </section>
    </div>
  );
};
