import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Boxes,
  Check,
  CheckCircle2,
  Code2,
  Cpu,
  Edit3,
  ExternalLink,
  Flame,
  Gamepad2,
  Github,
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
  SocialLinks,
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

interface OverviewSectionProps {
  progress: UserProgress;
  streak: StreakState;
  socialLinks: SocialLinks;
  onUpdateSocialLinks: (links: SocialLinks) => void;
  onNavigate: (section: NavSection) => void;
  onOpenTrack: (language: Language) => void;
  onOpenProblemTrack: (track: ProblemTrack) => void;
  onOpenProblem: (problemId: string) => void;
  onLaunchGame: (gameId: GameId) => void;
}

const HERO_IMG = '/src/assets/images/hero_code_architecture_1795695634806.jpg';
const RACER_IMG = '/src/assets/images/game_turbo_racer_1795711333915.jpg';
const RUNNER_IMG = '/src/assets/images/game_cipher_runner_1795711334626.jpg';

const LIVE_SNIPPETS: Record<Language, { title: string; code: string; output: string }> = {
  cpp: {
    title: 'turbo_racer.cpp',
    code: `#include <iostream>
#include <vector>

class Racer {
public:
    int speed;
    Racer(int s) { this->speed = s; }
    void nitro(int boost) { this->speed += boost; }
};

int main() {
    Racer gt(180);
    gt.nitro(65);
    std::cout << "Speed: " << gt.speed << " km/h" << std::endl;
}`,
    output: 'Speed: 245 km/h',
  },
  javascript: {
    title: 'cipher_runner.js',
    code: `class Runner {
  constructor(name, relics = 0) {
    this.name = name;
    this.relics = relics;
  }
  collect(n) {
    this.relics += n;
    return \`\${this.name}: \${this.relics} relics\`;
  }
}

console.log(new Runner("Kai", 12).collect(8));`,
    output: 'Kai: 20 relics',
  },
};

export const OverviewSection: React.FC<OverviewSectionProps> = ({
  progress,
  streak,
  socialLinks,
  onUpdateSocialLinks,
  onNavigate,
  onOpenTrack,
  onOpenProblemTrack,
  onOpenProblem,
  onLaunchGame,
}) => {
  const [previewLang, setPreviewLang] = useState<Language>('cpp');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedGames, setFailedGames] = useState<Record<string, boolean>>({});
  const [editingLinks, setEditingLinks] = useState(false);
  const [githubDraft, setGithubDraft] = useState(socialLinks.github);
  const [linkedinDraft, setLinkedinDraft] = useState(socialLinks.linkedin);

  const cppLessons = LESSONS.filter((l) => l.language === 'cpp');
  const jsLessons = LESSONS.filter((l) => l.language === 'javascript');
  const cppCompleted = cppLessons.filter((l) => progress.completedLessons.includes(l.id)).length;
  const jsCompleted = jsLessons.filter((l) => progress.completedLessons.includes(l.id)).length;

  const fundSolved = FUNDAMENTALS_PROBLEMS.filter((p) =>
    progress.solvedProblems.includes(p.id)
  ).length;
  const oopSolved = OOP_PROBLEMS.filter((p) => progress.solvedProblems.includes(p.id)).length;
  const dsaSolved = DSA_PROBLEMS.filter((p) => progress.solvedProblems.includes(p.id)).length;

  const snippet = LIVE_SNIPPETS[previewLang];

  const curriculumTracks: {
    id: ProblemTrack;
    solved: number;
    total: number;
    accentText: string;
    accentBar: string;
    accentBorder: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'fundamentals',
      solved: fundSolved,
      total: FUNDAMENTALS_PROBLEMS.length,
      accentText: 'text-amber-300',
      accentBar: 'bg-gradient-to-r from-amber-400 to-orange-400',
      accentBorder: 'border-amber-500/25 hover:border-amber-400/60',
      icon: <BookOpen className="h-5 w-5 text-amber-400" />,
    },
    {
      id: 'oop',
      solved: oopSolved,
      total: OOP_PROBLEMS.length,
      accentText: 'text-violet-300',
      accentBar: 'bg-gradient-to-r from-violet-400 to-fuchsia-400',
      accentBorder: 'border-violet-500/25 hover:border-violet-400/60',
      icon: <Boxes className="h-5 w-5 text-violet-400" />,
    },
    {
      id: 'dsa',
      solved: dsaSolved,
      total: DSA_PROBLEMS.length,
      accentText: 'text-emerald-300',
      accentBar: 'bg-gradient-to-r from-emerald-400 to-cyan-400',
      accentBorder: 'border-emerald-500/25 hover:border-emerald-400/60',
      icon: <Layers className="h-5 w-5 text-emerald-400" />,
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
    ctaClass: string;
    borderClass: string;
  }[] = [
    {
      id: 'turbo-racer',
      title: 'Turbo Code Racer',
      genre: 'Car Racing · C++ & JS',
      concept: 'Beginner · Fundamentals · OOP',
      description:
        'Write 1 line of Beginner, Fundamentals, or OOP code to fire Nitro Boost, dodge neon rivals, and cross the finish line at 300+ km/h.',
      image: RACER_IMG,
      best: progress.gameBestScores['turbo-racer'],
      ctaClass: 'bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950',
      borderClass: 'border-cyan-500/25 hover:border-cyan-400/60',
    },
    {
      id: 'cipher-runner',
      title: 'Cipher Runner',
      genre: 'Temple Run · C++ & JS',
      concept: 'Beginner · Fundamentals · OOP',
      description:
        'Sprint across an illuminated temple causeway. Type 1 line of code to Jump chasms, Slide under stone arches, and Dash through rune gates.',
      image: RUNNER_IMG,
      best: progress.gameBestScores['cipher-runner'],
      ctaClass: 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950',
      borderClass: 'border-amber-500/25 hover:border-amber-400/60',
    },
  ];

  const spotlightProblems = [
    FUNDAMENTALS_PROBLEMS[0],
    OOP_PROBLEMS[0],
    DSA_PROBLEMS[0],
    DSA_PROBLEMS[60],
  ].filter(Boolean);

  const handleSaveLinks = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanGh = githubDraft.trim() || 'https://github.com/';
    const cleanLi = linkedinDraft.trim() || 'https://www.linkedin.com/';
    onUpdateSocialLinks({ github: cleanGh, linkedin: cleanLi });
    setEditingLinks(false);
  };

  return (
    <div className="aurora-canvas">
      {/* HERO SECTION */}
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-16 lg:pb-20">
        <div className="grid items-stretch gap-10 lg:grid-cols-12">
          {/* Left Column */}
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-semibold tracking-wide text-cyan-400">
              C++ &amp; JavaScript Interactive Studio · 190 Challenges
            </p>
            <h1 className="mt-4 max-w-2xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
              Master{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-400 bg-clip-text text-transparent">
                Fundamentals, OOP &amp; DSA
              </span>{' '}
              with live code and racing games
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
              Write and run real C++ and JavaScript in your browser across 20 Fundamentals, 20 OOP,
              and 150 DSA problems—plus fuel car racing and temple run coding games with single-line
              code combos.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('problems')}
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-6 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 whitespace-nowrap"
              >
                Explore 190 Problems
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('games')}
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-violet-500/40 bg-violet-500/10 px-6 text-sm font-semibold text-violet-200 transition hover:border-violet-400 hover:bg-violet-500/20 whitespace-nowrap"
              >
                <Gamepad2 className="h-4 w-4 text-violet-300" />
                Play Racing &amp; Temple Run
              </button>
            </div>
          </div>

          {/* Right Column: Hero Artwork + Live C++/JS Preview */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-indigo-900/70 bg-[#0E152B] shadow-2xl lg:col-span-6">
            <div className="relative h-48 w-full overflow-hidden border-b border-indigo-950 sm:h-56">
              {!heroImgFailed ? (
                <img
                  src={HERO_IMG}
                  alt="Isometric architectural logic pathways rendered in obsidian glass and cyan-violet light"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950">
                  <Cpu className="h-12 w-12 text-cyan-400" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E152B] via-transparent to-transparent"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-xs text-cyan-300">{snippet.title}</span>
                <div
                  role="tablist"
                  aria-label="Preview code language"
                  className="inline-flex rounded-lg border border-slate-800 bg-[#060918] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={previewLang === 'cpp'}
                    onClick={() => setPreviewLang('cpp')}
                    className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      previewLang === 'cpp'
                        ? 'bg-cyan-400 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    C++
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={previewLang === 'javascript'}
                    onClick={() => setPreviewLang('javascript')}
                    className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      previewLang === 'javascript'
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    JavaScript
                  </button>
                </div>
              </div>

              <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-800/80 bg-[#060918] p-4 font-mono text-xs leading-relaxed text-slate-200">
                <code>{snippet.code}</code>
              </pre>

              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="font-mono text-emerald-400">Output: {snippet.output}</span>
                <button
                  type="button"
                  onClick={() => onOpenTrack(previewLang)}
                  className="inline-flex items-center gap-1.5 font-semibold text-cyan-300 hover:text-cyan-200 whitespace-nowrap"
                >
                  Open in Studio
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Metrics Strip */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-y border-indigo-950/90 py-6 lg:grid-cols-4">
          <div>
            <p className="font-mono text-2xl font-bold text-white tabular-nums">
              {progress.solvedProblems.length}/{PROBLEMS.length}
            </p>
            <p className="mt-1 text-sm text-slate-400">C++ &amp; JS Problems Solved</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold text-white tabular-nums">
              {progress.completedLessons.length}/{LESSONS.length}
            </p>
            <p className="mt-1 text-sm text-slate-400">Interactive Studio Lessons</p>
          </div>
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-2xl font-bold text-orange-400 tabular-nums">
              <Flame className="h-5 w-5 fill-orange-400/25" />
              {streak.currentStreak} {streak.currentStreak === 1 ? 'Day' : 'Days'}
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Daily Coding Streak · Best {streak.longestStreak}d
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold text-cyan-300 tabular-nums">
              {progress.xp} XP
            </p>
            <p className="mt-1 text-sm text-slate-400">Earned Mastery Points</p>
          </div>
        </div>
      </section>

      {/* THREE CURRICULUM PILLARS: FUNDAMENTALS (20) · OOP (20) · DSA (150) */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-400">
              Complete Dual-Language Roadmap
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Fundamentals, OOP &amp; Full DSA Curriculum
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Every single question supports both C++ and JavaScript with instant browser-side test
              verification—structured from zero to interview mastery.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('problems')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-cyan-200 whitespace-nowrap self-start sm:self-auto"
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
              <article
                key={t.id}
                className={`flex flex-col justify-between rounded-2xl border bg-[#0E152B] p-6 transition ${t.accentBorder}`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#060918] border border-slate-800">
                      {t.icon}
                    </div>
                    <span className={`font-mono text-xs font-semibold tabular-nums ${t.accentText}`}>
                      {t.total} Questions · C++ &amp; JS
                    </span>
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-white">{meta.label}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{meta.description}</p>

                  <div className="mt-5">
                    <div className="flex items-center justify-between text-xs text-slate-400 tabular-nums">
                      <span>Progress</span>
                      <span className="font-mono">
                        {t.solved}/{t.total} solved ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full ${t.accentBar} transition-all duration-200`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => onOpenProblemTrack(t.id)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#060918] border border-slate-700/80 px-4 py-2.5 text-xs font-semibold text-white transition hover:border-cyan-400/60 hover:text-cyan-200"
                  >
                    Practice {meta.shortLabel} ({t.total})
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* CODING GAMES SHOWCASE: CAR RACING & TEMPLE RUN */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 border-t border-indigo-950/80">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
              Beginner · Fundamentals · OOP Only
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Code One Line to Race &amp; Run
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Two high-energy 60fps arcade games where writing a single line of Beginner,
              Fundamentals, or OOP code powers nitro boosts and temple parkour.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 hover:text-amber-200 whitespace-nowrap self-start sm:self-auto"
          >
            Enter Arcade
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {featuredGames.map((game) => (
            <article
              key={game.id}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-[#0E152B] transition ${game.borderClass}`}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-slate-800/80 bg-[#060918]">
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
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950">
                    <Gamepad2 className="h-10 w-10 text-cyan-400" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="text-xs text-slate-400">
                    {game.genre} <span aria-hidden="true">·</span> {game.concept}
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-white">{game.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{game.description}</p>
                </div>

                <div className="mt-5 flex items-center justify-between pt-4 border-t border-slate-800/80">
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    Best: <strong className="text-white">{game.best}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onLaunchGame(game.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition hover:brightness-110 whitespace-nowrap ${game.ctaClass}`}
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Play Now
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* INTERACTIVE LANGUAGE TRACKS */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 border-t border-indigo-950/80">
        <div className="grid gap-6 md:grid-cols-2">
          <article className="flex flex-col justify-between rounded-2xl border border-cyan-500/20 bg-[#0E152B] p-6">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="text-cyan-300 font-medium">C++ Core, OOP &amp; STL</span>
                <span className="font-mono tabular-nums">
                  {cppCompleted}/{cppLessons.length} completed
                </span>
              </div>
              <h3 className="mt-2 text-xl font-bold text-white">C++ Interactive Studio</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Learn static types, pointers, vectors, OOP classes, and sliding-window STL patterns
                with live execution right inside your browser.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-800/80">
              <span className="text-xs text-slate-400">{cppLessons.length} guided lessons</span>
              <button
                type="button"
                onClick={() => onOpenTrack('cpp')}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-400/15 border border-cyan-400/35 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-400 hover:text-slate-950 transition"
              >
                <Code2 className="h-3.5 w-3.5" />
                Open C++ Lessons
              </button>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-2xl border border-amber-500/20 bg-[#0E152B] p-6">
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="text-amber-300 font-medium">JavaScript ES2024 &amp; Algorithms</span>
                <span className="font-mono tabular-nums">
                  {jsCompleted}/{jsLessons.length} completed
                </span>
              </div>
              <h3 className="mt-2 text-xl font-bold text-white">JavaScript Interactive Studio</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Build fluency with closures, map/filter/reduce, destructuring, Maps/Sets, ES6
                classes, and dynamic programming patterns.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-800/80">
              <span className="text-xs text-slate-400">{jsLessons.length} guided lessons</span>
              <button
                type="button"
                onClick={() => onOpenTrack('javascript')}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400/15 border border-amber-400/35 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-400 hover:text-slate-950 transition"
              >
                <Terminal className="h-3.5 w-3.5" />
                Open JS Lessons
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* SPOTLIGHT PROBLEMS + LINKEDIN & GITHUB CONNECT SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-14 pb-20 sm:px-6 lg:px-8 border-t border-indigo-950/80">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Quick-Start Problems
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Jump directly into a Fundamentals, OOP, or DSA problem in C++ or JavaScript.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('problems')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-cyan-200 whitespace-nowrap"
          >
            Browse all {PROBLEMS.length} problems
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-[#0E152B] divide-y divide-slate-800/80">
          {spotlightProblems.map((problem) => {
            const solved = progress.solvedProblems.includes(problem.id);
            return (
              <div
                key={problem.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center hover:bg-indigo-950/35 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono tabular-nums">
                      #{String(problem.number).padStart(3, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize text-cyan-300">{problem.track}</span>
                    <span aria-hidden="true">·</span>
                    <span>{problem.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={
                        problem.difficulty === 'Easy'
                          ? 'text-emerald-400'
                          : problem.difficulty === 'Medium'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                      }
                    >
                      {problem.difficulty}
                    </span>
                    {solved && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Solved
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-white">{problem.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenProblem(problem.id)}
                  className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200 sm:self-auto whitespace-nowrap"
                >
                  Solve
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* CREATOR CONNECT: LINKEDIN & GITHUB LINKS */}
        <div className="mt-12 rounded-2xl border border-indigo-900/70 bg-gradient-to-r from-[#0E152B] via-[#131A38] to-[#0E152B] p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                Connect &amp; Open Source
              </p>
              <h2 className="mt-1.5 text-xl font-bold text-white sm:text-2xl">
                Connect on LinkedIn &amp; GitHub
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-slate-300">
                Explore repositories, share your progress, or customize your personal GitHub and
                LinkedIn profile links below.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={socialLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0A66C2] px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:brightness-110 transition whitespace-nowrap"
              >
                <Linkedin className="h-4 w-4" />
                LinkedIn
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </a>
              <a
                href={socialLinks.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-[#060918] px-5 py-2.5 text-sm font-semibold text-white hover:border-cyan-400/60 hover:text-cyan-200 transition whitespace-nowrap"
              >
                <Github className="h-4 w-4" />
                GitHub
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setGithubDraft(socialLinks.github);
                  setLinkedinDraft(socialLinks.linkedin);
                  setEditingLinks((v) => !v);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#0E152B] px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:border-violet-400/60 hover:text-white transition whitespace-nowrap"
              >
                <Edit3 className="h-3.5 w-3.5" />
                {editingLinks ? 'Close' : 'Set My URLs'}
              </button>
            </div>
          </div>

          {editingLinks && (
            <form
              onSubmit={handleSaveLinks}
              className="mt-6 grid gap-4 border-t border-slate-800/80 pt-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              <div>
                <label
                  htmlFor="linkedin-url-input"
                  className="block text-xs font-medium text-slate-300"
                >
                  LinkedIn Profile URL
                </label>
                <input
                  id="linkedin-url-input"
                  type="url"
                  value={linkedinDraft}
                  onChange={(e) => setLinkedinDraft(e.target.value)}
                  placeholder="https://www.linkedin.com/in/your-handle"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#060918] px-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="github-url-input"
                  className="block text-xs font-medium text-slate-300"
                >
                  GitHub Profile URL
                </label>
                <input
                  id="github-url-input"
                  type="url"
                  value={githubDraft}
                  onChange={(e) => setGithubDraft(e.target.value)}
                  placeholder="https://github.com/your-username"
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#060918] px-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-5 text-xs font-bold text-slate-950 hover:brightness-110 transition"
                >
                  <Check className="h-3.5 w-3.5" />
                  Save Profile Links
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
