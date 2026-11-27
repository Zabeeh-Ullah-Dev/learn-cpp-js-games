import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  Calendar,
  CheckCircle2,
  Eye,
  Filter,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type {
  Difficulty,
  Language,
  Problem,
  ProblemRunResult,
  ProblemSortOption,
  ProblemTrack,
} from '../types';
import {
  DSA_PROBLEMS,
  FUNDAMENTALS_PROBLEMS,
  OOP_PROBLEMS,
  PROBLEMS,
  TRACK_META,
} from '../data/problems/index';
import type { DailyChallengeInfo } from '../utils/dailyChallenge';
import { filterAndSortProblems, getDifficultyCounts } from '../utils/problemFilters';
import { runCppProblemTests } from '../engine/cppInterpreter';
import { runJsProblemTests } from '../engine/jsRunner';
import { CodeEditor } from './CodeEditor';
import { DifficultyBadge } from './DifficultyBadge';

interface ProblemsSectionProps {
  initialProblemId: string | null;
  initialTrack?: 'all' | ProblemTrack;
  solvedProblems: string[];
  dailyChallenge: DailyChallengeInfo;
  isDailyCompletedToday: boolean;
  onSolveProblem: (problem: Problem) => { earnedBaseXp: number; earnedDailyBonusXp: number };
}

const TRACK_TABS: {
  id: 'all' | ProblemTrack;
  label: string;
  count: number;
  activeClass: string;
}[] = [
  {
    id: 'all',
    label: 'All Problems',
    count: PROBLEMS.length,
    activeClass: 'bg-[#FF542E] text-white shadow-[0_2px_0_#9E240A]',
  },
  {
    id: 'fundamentals',
    label: 'Fundamentals',
    count: FUNDAMENTALS_PROBLEMS.length,
    activeClass: 'bg-[#E5B454] text-[#14120D] shadow-[0_2px_0_#8A6118]',
  },
  {
    id: 'oop',
    label: 'OOP',
    count: OOP_PROBLEMS.length,
    activeClass: 'bg-[#FF542E] text-white shadow-[0_2px_0_#9E240A]',
  },
  {
    id: 'dsa',
    label: 'DSA',
    count: DSA_PROBLEMS.length,
    activeClass: 'bg-[#22C58B] text-[#071912] shadow-[0_2px_0_#0B6B49]',
  },
];

export const ProblemsSection: React.FC<ProblemsSectionProps> = ({
  initialProblemId,
  initialTrack = 'all',
  solvedProblems,
  dailyChallenge,
  isDailyCompletedToday,
  onSolveProblem,
}) => {
  const [trackFilter, setTrackFilter] = useState<'all' | ProblemTrack>(initialTrack);
  const [topicFilter, setTopicFilter] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | Difficulty>('All');
  const [sortBy, setSortBy] = useState<ProblemSortOption>('default');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProblemId, setSelectedProblemId] = useState<string>(
    initialProblemId ?? PROBLEMS[0].id
  );
  const [language, setLanguage] = useState<Language>('cpp');
  const [codeDrafts, setCodeDrafts] = useState<Record<string, string>>({});
  const [runResult, setRunResult] = useState<ProblemRunResult | null>(null);
  const [lastXpAward, setLastXpAward] = useState<{ base: number; bonus: number } | null>(null);
  const [revealedHints, setRevealedHints] = useState<number>(0);

  useEffect(() => {
    if (initialTrack) {
      setTrackFilter(initialTrack);
      setTopicFilter('All');
      if (!initialProblemId) {
        const firstInTrack =
          initialTrack === 'all'
            ? PROBLEMS[0]
            : PROBLEMS.find((p) => p.track === initialTrack);
        if (firstInTrack) {
          setSelectedProblemId(firstInTrack.id);
          setRunResult(null);
          setLastXpAward(null);
          setRevealedHints(0);
        }
      }
    }
  }, [initialTrack, initialProblemId]);

  useEffect(() => {
    if (initialProblemId) {
      const target = PROBLEMS.find((p) => p.id === initialProblemId);
      if (target) {
        setSelectedProblemId(target.id);
        setRunResult(null);
        setLastXpAward(null);
        setRevealedHints(0);
      }
    }
  }, [initialProblemId]);

  const availableTopics = useMemo(() => {
    const pool =
      trackFilter === 'all' ? PROBLEMS : PROBLEMS.filter((p) => p.track === trackFilter);
    const set = new Set<string>();
    for (const p of pool) set.add(p.topic);
    return ['All', ...Array.from(set)];
  }, [trackFilter]);

  const difficultyCounts = useMemo(
    () => getDifficultyCounts(PROBLEMS, trackFilter),
    [trackFilter]
  );

  const filteredProblems = useMemo(
    () =>
      filterAndSortProblems(PROBLEMS, {
        track: trackFilter,
        topic: topicFilter,
        difficulty: difficultyFilter,
        searchQuery,
        sortBy,
      }),
    [trackFilter, topicFilter, difficultyFilter, searchQuery, sortBy]
  );

  const activeProblem =
    PROBLEMS.find((p) => p.id === selectedProblemId) ?? filteredProblems[0] ?? PROBLEMS[0];

  const draftKey = `${activeProblem.id}:${language}`;
  const currentCode = codeDrafts[draftKey] ?? activeProblem.starterCode[language];
  const isSolved = solvedProblems.includes(activeProblem.id);
  const isTodaysDaily = activeProblem.id === dailyChallenge.problem.id;

  const handleTrackChange = (nextTrack: 'all' | ProblemTrack) => {
    setTrackFilter(nextTrack);
    setTopicFilter('All');
    const first =
      nextTrack === 'all' ? PROBLEMS[0] : PROBLEMS.find((p) => p.track === nextTrack);
    if (first) {
      setSelectedProblemId(first.id);
      setRunResult(null);
      setLastXpAward(null);
      setRevealedHints(0);
    }
  };

  const handleSelectProblem = (problemId: string) => {
    setSelectedProblemId(problemId);
    setRunResult(null);
    setLastXpAward(null);
    setRevealedHints(0);
  };

  const handleLanguageSwitch = (nextLang: Language) => {
    setLanguage(nextLang);
    setRunResult(null);
  };

  const handleRunTests = () => {
    const res =
      language === 'cpp'
        ? runCppProblemTests(currentCode, activeProblem.functionName, activeProblem.testCases)
        : runJsProblemTests(currentCode, activeProblem.functionName, activeProblem.testCases);
    setRunResult(res);
    if (res.allPassed) {
      const award = onSolveProblem(activeProblem);
      setLastXpAward({ base: award.earnedBaseXp, bonus: award.earnedDailyBonusXp });
    } else {
      setLastXpAward(null);
    }
  };

  const handleReset = () => {
    setCodeDrafts((prev) => ({ ...prev, [draftKey]: activeProblem.starterCode[language] }));
    setRunResult(null);
    setLastXpAward(null);
  };

  const handleLoadSolution = () => {
    setCodeDrafts((prev) => ({ ...prev, [draftKey]: activeProblem.solutionCode[language] }));
    setRunResult(null);
    setLastXpAward(null);
  };

  const handleClearFilters = () => {
    setTrackFilter('all');
    setTopicFilter('All');
    setDifficultyFilter('All');
    setSortBy('default');
    setSearchQuery('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Track Selector */}
      <div className="border-b border-[#242932] pb-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="font-mono text-xs font-medium text-[#E5B454]">
              Dual-Language Practice Bank · C++ &amp; JavaScript
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#F3F2EC] sm:text-4xl">
              Problem Arena ({PROBLEMS.length} Questions)
            </h1>
            <p className="mt-1.5 text-sm text-[#99A1AC]">
              20 Fundamentals, 20 OOP, and 150 DSA problems with visual difficulty levels, instant
              filtering, and in-browser C++ and JavaScript test execution.
            </p>
          </div>

          {/* Track Tabs */}
          <div
            role="tablist"
            aria-label="Filter by curriculum track"
            className="tray-3d inline-flex shrink-0 flex-wrap gap-1 rounded-xl p-1 lg:flex-nowrap"
          >
            {TRACK_TABS.map((tab) => {
              const active = trackFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleTrackChange(tab.id)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap tabular-nums ${
                    active ? tab.activeClass : 'text-[#99A1AC] hover:text-[#F3F2EC]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Secondary Filter & Sort Bar */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[200px] max-w-xs flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#788290]" />
            <input
              type="search"
              aria-label="Search problems"
              placeholder="Search title, topic, or #..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-lg border border-[#2C333F] bg-[#14171C] pl-9 pr-3 text-sm text-[#F3F2EC] placeholder:text-[#68717D] focus:border-[#FF542E] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by topic"
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="h-10 rounded-lg border border-[#2C333F] bg-[#14171C] px-3 text-xs font-semibold text-[#F3F2EC] focus:border-[#FF542E] focus:outline-none"
          >
            {availableTopics.map((topic) => (
              <option key={topic} value={topic}>
                {topic === 'All' ? 'All Topics' : topic}
              </option>
            ))}
          </select>

          <div className="relative inline-flex items-center">
            <Filter
              aria-hidden="true"
              className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#E5B454]"
            />
            <select
              aria-label="Filter by difficulty"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as 'All' | Difficulty)}
              className="h-10 rounded-lg border border-[#2C333F] bg-[#14171C] pl-8 pr-7 text-xs font-semibold text-[#F3F2EC] focus:border-[#FF542E] focus:outline-none"
            >
              <option value="All">All Difficulties ({difficultyCounts.All})</option>
              <option value="Easy">Easy ({difficultyCounts.Easy})</option>
              <option value="Medium">Medium ({difficultyCounts.Medium})</option>
              <option value="Hard">Hard ({difficultyCounts.Hard})</option>
            </select>
          </div>

          <div className="relative inline-flex items-center">
            <ArrowUpDown
              aria-hidden="true"
              className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#FF542E]"
            />
            <select
              aria-label="Sort problems by difficulty"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ProblemSortOption)}
              className="h-10 rounded-lg border border-[#2C333F] bg-[#14171C] pl-8 pr-7 text-xs font-semibold text-[#F3F2EC] focus:border-[#FF542E] focus:outline-none"
            >
              <option value="default">Sort: Default (#1 → #{PROBLEMS.length})</option>
              <option value="difficulty-asc">Sort: Difficulty (Easy → Hard)</option>
              <option value="difficulty-desc">Sort: Difficulty (Hard → Easy)</option>
              <option value="xp-desc">Sort: XP Reward (High → Low)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => handleSelectProblem(dailyChallenge.problem.id)}
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition whitespace-nowrap ${
              isTodaysDaily ? 'btn-3d-brass' : 'btn-3d-obsidian text-[#E5B454]'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            Today&apos;s Daily (+{dailyChallenge.bonusXp} XP)
          </button>
        </div>
      </div>

      {/* Main Workspace: Scrollable List + Prompt + Solver */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Scrollable Problem List */}
        <aside className="lg:col-span-3" aria-label="Problem list">
          <div className="card-3d rounded-2xl p-3.5">
            <div className="flex items-center justify-between px-2 pb-2.5 text-xs font-semibold text-[#8D96A3]">
              <span className="tabular-nums">Showing {filteredProblems.length}</span>
              <span className="font-mono font-semibold text-[#22C58B] tabular-nums">
                {solvedProblems.length}/{PROBLEMS.length} solved
              </span>
            </div>

            {filteredProblems.length === 0 ? (
              <div className="px-2 py-8 text-center">
                <p className="text-xs text-[#8D96A3]">No problems match your current filters.</p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="btn-3d-obsidian mt-3 rounded-lg px-3.5 py-1.5 text-xs"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="max-h-[650px] space-y-1.5 overflow-y-auto pr-1">
                {filteredProblems.map((problem) => {
                  const selected = problem.id === activeProblem.id;
                  const solved = solvedProblems.includes(problem.id);
                  const isDaily = problem.id === dailyChallenge.problem.id;
                  return (
                    <button
                      key={problem.id}
                      type="button"
                      onClick={() => handleSelectProblem(problem.id)}
                      aria-current={selected ? 'true' : undefined}
                      className={`flex w-full flex-col gap-1.5 rounded-xl px-3 py-2.5 text-left transition-all ${
                        selected
                          ? 'bg-[#222730] text-[#F3F2EC] ring-1 ring-[#FF542E]/55'
                          : 'text-[#A9B1BC] hover:bg-[#1E222A] hover:text-[#F3F2EC]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-semibold">
                          <span className="font-mono text-xs text-[#788290] tabular-nums">
                            {problem.number}.
                          </span>{' '}
                          {problem.title}
                        </p>
                        {solved && (
                          <CheckCircle2
                            aria-label="Solved"
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#22C58B]"
                          />
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <DifficultyBadge difficulty={problem.difficulty} size="xs" />
                          <span className="truncate text-[11px] font-medium text-[#8D96A3]">
                            {problem.topic}
                          </span>
                        </div>
                        {isDaily && (
                          <span className="shrink-0 font-mono text-[10px] font-semibold text-[#E5B454]">
                            DAILY
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Center: Problem Description, Examples & Hints */}
        <section className="lg:col-span-4">
          <div className="card-3d rounded-2xl p-6">
            {isTodaysDaily && (
              <div
                data-testid="daily-problem-banner"
                className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-[#E5B454]/35 bg-[#E5B454]/10 px-3.5 py-2.5 text-xs"
              >
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#F3CA73]">
                  <Sparkles className="h-4 w-4 text-[#E5B454]" />
                  Daily Challenge Active
                </span>
                <span className="font-mono font-semibold text-[#E5B454] tabular-nums">
                  {isDailyCompletedToday
                    ? 'Bonus Claimed'
                    : `+${dailyChallenge.bonusXp} Bonus XP`}
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#8D96A3]">
              <span className="font-mono font-semibold tabular-nums">
                #{String(activeProblem.number).padStart(3, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#E5B454]">
                {TRACK_META[activeProblem.track].shortLabel}
              </span>
              <span aria-hidden="true">·</span>
              <DifficultyBadge difficulty={activeProblem.difficulty} size="sm" />
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-[#F3F2EC] tabular-nums">
                +{activeProblem.xp} XP
              </span>
              {isSolved && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#22C58B]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Solved
                  </span>
                </>
              )}
            </div>

            <h2 className="mt-3 font-display text-2xl font-semibold text-[#F3F2EC]">
              {activeProblem.title}
            </h2>
            <p className="mt-1 text-xs font-semibold text-[#FF785A]">{activeProblem.topic}</p>
            <p className="mt-3 text-sm leading-relaxed text-[#A9B1BC]">
              {activeProblem.description}
            </p>

            {/* Worked Examples */}
            <div className="mt-6 space-y-3">
              <h3 className="font-sans text-sm font-semibold text-[#F3F2EC]">Examples</h3>
              {activeProblem.examples.map((ex, idx) => (
                <div
                  key={idx}
                  className="tray-3d rounded-xl p-3.5 font-mono text-xs"
                >
                  <p className="text-[#F3F2EC]">
                    <span className="font-medium text-[#788290]">Input: </span>
                    {ex.input}
                  </p>
                  <p className="mt-1 font-semibold text-[#5EEAD4]">
                    <span className="font-medium text-[#788290]">Output: </span>
                    {ex.output}
                  </p>
                </div>
              ))}
            </div>

            {/* Constraints */}
            <div className="mt-6">
              <h3 className="font-sans text-sm font-semibold text-[#F3F2EC]">Constraints</h3>
              <ul className="mt-2 space-y-1.5 text-xs text-[#A9B1BC]">
                {activeProblem.constraints.map((c, idx) => (
                  <li key={idx} className="font-mono">
                    - {c}
                  </li>
                ))}
              </ul>
            </div>

            {/* Progressive Hints */}
            <div className="mt-6 border-t border-[#262C36] pt-5">
              <div className="flex items-center justify-between">
                <h3 className="font-sans text-sm font-semibold text-[#F3F2EC]">Hint</h3>
                {revealedHints < activeProblem.hints.length && (
                  <button
                    type="button"
                    onClick={() => setRevealedHints((h) => h + 1)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5B454] hover:text-[#F3CA73]"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    Reveal Hint
                  </button>
                )}
              </div>
              {revealedHints > 0 && (
                <div className="mt-3 space-y-2">
                  {activeProblem.hints.slice(0, revealedHints).map((hint, idx) => (
                    <p
                      key={idx}
                      className="rounded-xl border border-[#E5B454]/30 bg-[#E5B454]/10 p-3 text-xs leading-relaxed text-[#F3F2EC]"
                    >
                      <span className="font-semibold text-[#E5B454]">Hint: </span>
                      {hint}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right: Code Editor & Automated Test Suite */}
        <section className="lg:col-span-5">
          <div className="card-3d rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262C36] pb-4">
              <div
                role="tablist"
                aria-label="Solution language"
                className="tray-3d inline-flex rounded-lg p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={language === 'cpp'}
                  onClick={() => handleLanguageSwitch('cpp')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                    language === 'cpp'
                      ? 'bg-[#FF542E] text-white shadow-[0_2px_0_#9E240A]'
                      : 'text-[#99A1AC] hover:text-[#F3F2EC]'
                  }`}
                >
                  C++
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={language === 'javascript'}
                  onClick={() => handleLanguageSwitch('javascript')}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                    language === 'javascript'
                      ? 'bg-[#E5B454] text-[#14120D] shadow-[0_2px_0_#8A6118]'
                      : 'text-[#99A1AC] hover:text-[#F3F2EC]'
                  }`}
                >
                  JavaScript
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn-3d-obsidian inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleLoadSolution}
                  className="btn-3d-obsidian inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs whitespace-nowrap"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Solution
                </button>
                <button
                  type="button"
                  onClick={handleRunTests}
                  className="btn-3d-vermilion inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Run Tests
                </button>
              </div>
            </div>

            <div className="mt-4">
              <CodeEditor
                label={`${activeProblem.title} ${language} solution editor`}
                value={currentCode}
                onChange={(next) =>
                  setCodeDrafts((prev) => ({ ...prev, [draftKey]: next }))
                }
                onRun={handleRunTests}
                minHeight="280px"
              />
            </div>

            {/* Test Results Panel */}
            <div className="tray-3d mt-4 rounded-xl p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#F3F2EC]">Test Suite</span>
                {runResult && (
                  <span className="font-mono font-medium text-[#99A1AC] tabular-nums">
                    {runResult.results.filter((r) => r.passed).length}/
                    {activeProblem.testCases.length} passed · {runResult.durationMs} ms
                  </span>
                )}
              </div>

              {!runResult ? (
                <p className="mt-3 text-xs text-[#8D96A3]">
                  Click Run Tests to execute all {activeProblem.testCases.length} test cases against{' '}
                  <code className="font-semibold text-[#E5B454]">{activeProblem.functionName}()</code>.
                </p>
              ) : runResult.error ? (
                <div
                  role="alert"
                  className="mt-3 flex items-start gap-2 rounded-lg border border-[#FF542E]/40 bg-[#FF542E]/14 p-3 font-mono text-xs text-[#FFB3A2]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF542E]" />
                  <span>{runResult.error}</span>
                </div>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {runResult.allPassed && (
                    <div
                      data-testid="problem-passed-banner"
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#22C58B]/40 bg-[#22C58B]/14 px-3.5 py-2.5 text-xs font-semibold text-[#5EEAD4]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#22C58B]" />
                        All test cases passed — Problem Solved!
                      </span>
                      {lastXpAward && (lastXpAward.base > 0 || lastXpAward.bonus > 0) && (
                        <span className="font-mono text-[#E5B454] tabular-nums">
                          {lastXpAward.base > 0 ? `+${lastXpAward.base} XP` : ''}
                          {lastXpAward.base > 0 && lastXpAward.bonus > 0 ? ' · ' : ''}
                          {lastXpAward.bonus > 0
                            ? `+${lastXpAward.bonus} Daily Bonus XP!`
                            : ''}
                        </span>
                      )}
                    </div>
                  )}

                  {runResult.results.map((tc, idx) => (
                    <div
                      key={tc.id}
                      className="rounded-lg border border-[#262C36] bg-[#16191E] p-3 font-mono text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#F3F2EC]">
                          Case {idx + 1}: {tc.inputLabel}
                        </span>
                        {tc.passed ? (
                          <span className="inline-flex items-center gap-1 font-sans font-semibold text-[#22C58B]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Passed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-sans font-semibold text-[#FF542E]">
                            <XCircle className="h-3.5 w-3.5" />
                            Failed
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 grid gap-1 text-[11px] text-[#8D96A3] sm:grid-cols-2">
                        <span>
                          Expected: <strong className="text-[#F3F2EC]">{tc.expected}</strong>
                        </span>
                        <span>
                          Actual:{' '}
                          <strong className={tc.passed ? 'text-[#22C58B]' : 'text-[#FF542E]'}>
                            {tc.actual}
                          </strong>
                        </span>
                      </div>
                      {tc.error && <p className="mt-1 text-[11px] text-[#FF8A6F]">{tc.error}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
