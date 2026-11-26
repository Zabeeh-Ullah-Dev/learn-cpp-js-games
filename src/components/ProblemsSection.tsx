import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import type {
  Difficulty,
  Language,
  Problem,
  ProblemRunResult,
  ProblemTrack,
} from '../types';
import {
  DSA_PROBLEMS,
  FUNDAMENTALS_PROBLEMS,
  OOP_PROBLEMS,
  PROBLEMS,
} from '../data/problems/index';
import { runCppProblemTests } from '../engine/cppInterpreter';
import { runJsProblemTests } from '../engine/jsRunner';
import { CodeEditor } from './CodeEditor';

interface ProblemsSectionProps {
  initialProblemId: string | null;
  initialTrack?: 'all' | ProblemTrack;
  solvedProblems: string[];
  onSolveProblem: (problem: Problem) => void;
}

const TRACK_TABS: {
  id: 'all' | ProblemTrack;
  label: string;
  count: number;
  activeClass: string;
}[] = [
  { id: 'all', label: 'All Problems', count: PROBLEMS.length, activeClass: 'bg-cyan-400 text-slate-950' },
  {
    id: 'fundamentals',
    label: 'Fundamentals',
    count: FUNDAMENTALS_PROBLEMS.length,
    activeClass: 'bg-amber-400 text-slate-950',
  },
  { id: 'oop', label: 'OOP', count: OOP_PROBLEMS.length, activeClass: 'bg-violet-400 text-slate-950' },
  { id: 'dsa', label: 'DSA', count: DSA_PROBLEMS.length, activeClass: 'bg-emerald-400 text-slate-950' },
];

export const ProblemsSection: React.FC<ProblemsSectionProps> = ({
  initialProblemId,
  initialTrack = 'all',
  solvedProblems,
  onSolveProblem,
}) => {
  const [trackFilter, setTrackFilter] = useState<'all' | ProblemTrack>(initialTrack);
  const [topicFilter, setTopicFilter] = useState<string>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | Difficulty>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProblemId, setSelectedProblemId] = useState<string>(
    initialProblemId ?? PROBLEMS[0].id
  );
  const [language, setLanguage] = useState<Language>('cpp');
  const [codeDrafts, setCodeDrafts] = useState<Record<string, string>>({});
  const [runResult, setRunResult] = useState<ProblemRunResult | null>(null);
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

  const filteredProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PROBLEMS.filter((p) => {
      if (trackFilter !== 'all' && p.track !== trackFilter) return false;
      if (topicFilter !== 'All' && p.topic !== topicFilter) return false;
      if (difficultyFilter !== 'All' && p.difficulty !== difficultyFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.topic.toLowerCase().includes(q) ||
        String(p.number).includes(q)
      );
    });
  }, [trackFilter, topicFilter, difficultyFilter, searchQuery]);

  const activeProblem =
    PROBLEMS.find((p) => p.id === selectedProblemId) ?? filteredProblems[0] ?? PROBLEMS[0];

  const draftKey = `${activeProblem.id}:${language}`;
  const currentCode = codeDrafts[draftKey] ?? activeProblem.starterCode[language];
  const isSolved = solvedProblems.includes(activeProblem.id);

  const handleTrackChange = (nextTrack: 'all' | ProblemTrack) => {
    setTrackFilter(nextTrack);
    setTopicFilter('All');
    const first =
      nextTrack === 'all' ? PROBLEMS[0] : PROBLEMS.find((p) => p.track === nextTrack);
    if (first) {
      setSelectedProblemId(first.id);
      setRunResult(null);
      setRevealedHints(0);
    }
  };

  const handleSelectProblem = (problemId: string) => {
    setSelectedProblemId(problemId);
    setRunResult(null);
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
      onSolveProblem(activeProblem);
    }
  };

  const handleReset = () => {
    setCodeDrafts((prev) => ({ ...prev, [draftKey]: activeProblem.starterCode[language] }));
    setRunResult(null);
  };

  const handleLoadSolution = () => {
    setCodeDrafts((prev) => ({ ...prev, [draftKey]: activeProblem.solutionCode[language] }));
    setRunResult(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Track Selector */}
      <div className="border-b border-indigo-950/90 pb-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
              Dual-Language Practice Bank · C++ &amp; JavaScript
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Problem Arena ({PROBLEMS.length} Questions)
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              20 Fundamentals, 20 OOP, and 150 DSA questions covering every topic with instant
              in-browser C++ and JavaScript test runners.
            </p>
          </div>

          {/* Track Tabs */}
          <div
            role="tablist"
            aria-label="Filter by curriculum track"
            className="inline-flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-[#0E152B] p-1"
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
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap tabular-nums ${
                    active ? tab.activeClass : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Secondary Filter Bar: Search + Topic + Difficulty */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              aria-label="Search problems"
              placeholder="Search title, topic, or #..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-800 bg-[#0E152B] pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by topic"
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value)}
            className="h-10 rounded-xl border border-slate-800 bg-[#0E152B] px-3 text-xs font-medium text-slate-200 focus:border-cyan-400 focus:outline-none"
          >
            {availableTopics.map((topic) => (
              <option key={topic} value={topic}>
                {topic === 'All' ? 'All Topics' : topic}
              </option>
            ))}
          </select>

          <div
            role="group"
            aria-label="Filter by difficulty"
            className="inline-flex rounded-xl border border-slate-800 bg-[#0E152B] p-1"
          >
            {(['All', 'Easy', 'Medium', 'Hard'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficultyFilter(level)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  difficultyFilter === level
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Workspace: Scrollable List + Prompt + Solver */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Left: Scrollable Problem List */}
        <aside className="lg:col-span-3" aria-label="Problem list">
          <div className="rounded-2xl border border-slate-800 bg-[#0E152B] p-3">
            <div className="flex items-center justify-between px-2 pb-2 text-xs font-medium text-slate-400">
              <span className="tabular-nums">Showing {filteredProblems.length}</span>
              <span className="font-mono tabular-nums text-emerald-400">
                {solvedProblems.length}/{PROBLEMS.length} solved
              </span>
            </div>

            {filteredProblems.length === 0 ? (
              <p className="px-2 py-8 text-center text-xs text-slate-500">
                No problems match your current filters.
              </p>
            ) : (
              <div className="max-h-[640px] space-y-1 overflow-y-auto pr-1">
                {filteredProblems.map((problem) => {
                  const selected = problem.id === activeProblem.id;
                  const solved = solvedProblems.includes(problem.id);
                  return (
                    <button
                      key={problem.id}
                      type="button"
                      onClick={() => handleSelectProblem(problem.id)}
                      aria-current={selected ? 'true' : undefined}
                      className={`flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        selected
                          ? 'bg-cyan-500/15 text-white ring-1 ring-cyan-400/35'
                          : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {problem.number}. {problem.title}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-slate-400">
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
                          </span>{' '}
                          <span aria-hidden="true">·</span> {problem.topic}
                        </p>
                      </div>
                      {solved && (
                        <CheckCircle2
                          aria-label="Solved"
                          className="mt-1 h-4 w-4 shrink-0 text-emerald-400"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Center: Problem Description, Examples & Hints */}
        <section className="lg:col-span-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0E152B] p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-mono tabular-nums">
                #{String(activeProblem.number).padStart(3, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="capitalize text-cyan-300 font-medium">{activeProblem.track}</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  activeProblem.difficulty === 'Easy'
                    ? 'text-emerald-400'
                    : activeProblem.difficulty === 'Medium'
                      ? 'text-amber-400'
                      : 'text-rose-400'
                }
              >
                {activeProblem.difficulty}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">+{activeProblem.xp} XP</span>
              {isSolved && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Solved
                  </span>
                </>
              )}
            </div>

            <h2 className="mt-2 text-xl font-bold text-white">{activeProblem.title}</h2>
            <p className="mt-1 text-xs font-medium text-violet-300">{activeProblem.topic}</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {activeProblem.description}
            </p>

            {/* Worked Examples */}
            <div className="mt-6 space-y-3">
              <h3 className="text-sm font-semibold text-white">Examples</h3>
              {activeProblem.examples.map((ex, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-800 bg-[#060918] p-3.5 font-mono text-xs"
                >
                  <p className="text-slate-300">
                    <span className="text-slate-500">Input: </span>
                    {ex.input}
                  </p>
                  <p className="mt-1 text-emerald-300">
                    <span className="text-slate-500">Output: </span>
                    {ex.output}
                  </p>
                </div>
              ))}
            </div>

            {/* Constraints */}
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-white">Constraints</h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-400">
                {activeProblem.constraints.map((c, idx) => (
                  <li key={idx} className="font-mono">
                    - {c}
                  </li>
                ))}
              </ul>
            </div>

            {/* Progressive Hints */}
            <div className="mt-6 border-t border-slate-800/80 pt-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Hint</h3>
                {revealedHints < activeProblem.hints.length && (
                  <button
                    type="button"
                    onClick={() => setRevealedHints((h) => h + 1)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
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
                      className="rounded-xl border border-slate-800 bg-[#060918] p-3 text-xs leading-relaxed text-slate-300"
                    >
                      <span className="font-semibold text-amber-400">Hint: </span>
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
          <div className="rounded-2xl border border-slate-800 bg-[#0E152B] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div
                role="tablist"
                aria-label="Solution language"
                className="inline-flex rounded-xl border border-slate-800 bg-[#060918] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={language === 'cpp'}
                  onClick={() => handleLanguageSwitch('cpp')}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                    language === 'cpp'
                      ? 'bg-cyan-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  C++
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={language === 'javascript'}
                  onClick={() => handleLanguageSwitch('javascript')}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap ${
                    language === 'javascript'
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  JavaScript
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 px-3 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-white whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleLoadSolution}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 px-3 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-white whitespace-nowrap"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Solution
                </button>
                <button
                  type="button"
                  onClick={handleRunTests}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-400 to-sky-500 px-4 text-xs font-bold text-slate-950 transition hover:brightness-110 whitespace-nowrap"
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
            <div className="mt-4 rounded-xl border border-slate-800 bg-[#060918] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white">Test Suite</span>
                {runResult && (
                  <span className="font-mono text-slate-400 tabular-nums">
                    {runResult.results.filter((r) => r.passed).length}/
                    {activeProblem.testCases.length} passed · {runResult.durationMs} ms
                  </span>
                )}
              </div>

              {!runResult ? (
                <p className="mt-3 text-xs text-slate-500">
                  Click Run Tests to execute all {activeProblem.testCases.length} test cases against{' '}
                  <code className="text-slate-300">{activeProblem.functionName}()</code>.
                </p>
              ) : runResult.error ? (
                <div
                  role="alert"
                  className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-950/30 p-3 font-mono text-xs text-rose-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{runResult.error}</span>
                </div>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {runResult.allPassed && (
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-950/30 px-3.5 py-2.5 text-xs font-semibold text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      All test cases passed — Problem Solved!
                    </div>
                  )}

                  {runResult.results.map((tc, idx) => (
                    <div
                      key={tc.id}
                      className="rounded-lg border border-slate-800/90 bg-[#0E152B] p-3 font-mono text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-300">
                          Case {idx + 1}: {tc.inputLabel}
                        </span>
                        {tc.passed ? (
                          <span className="inline-flex items-center gap-1 font-sans font-semibold text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Passed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-sans font-semibold text-rose-400">
                            <XCircle className="h-3.5 w-3.5" />
                            Failed
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 grid gap-1 text-[11px] text-slate-400 sm:grid-cols-2">
                        <span>
                          Expected: <strong className="text-slate-200">{tc.expected}</strong>
                        </span>
                        <span>
                          Actual:{' '}
                          <strong className={tc.passed ? 'text-emerald-300' : 'text-rose-300'}>
                            {tc.actual}
                          </strong>
                        </span>
                      </div>
                      {tc.error && <p className="mt-1 text-[11px] text-rose-400">{tc.error}</p>}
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
