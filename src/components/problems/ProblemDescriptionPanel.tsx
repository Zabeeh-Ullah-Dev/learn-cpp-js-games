import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  Code2,
  Copy,
  Eye,
  HelpCircle,
  History,
  Lightbulb,
  Lock,
  ShieldAlert,
} from 'lucide-react';
import type { CodeLanguage, DSAProblem, ProblemStatus, SubmissionRecord } from '../../types/codeverse';
import { DifficultyBadge, StatusIndicator } from '../common/DifficultyBadge';

type RightTab = 'description' | 'examples' | 'constraints' | 'hints' | 'solution' | 'submissions';

interface ProblemDescriptionPanelProps {
  problem: DSAProblem;
  status: ProblemStatus;
  isBookmarked: boolean;
  submissions: SubmissionRecord[];
  onToggleBookmark: () => void;
  onLoadSolutionIntoEditor: (lang: CodeLanguage, code: string) => void;
}

const HINT_TITLES = [
  'Hint 1 — Understand the Problem',
  'Hint 2 — Think About the Approach',
  'Hint 3 — Step-by-Step Logic',
] as const;

export const ProblemDescriptionPanel: React.FC<ProblemDescriptionPanelProps> = ({
  problem,
  status,
  isBookmarked,
  submissions,
  onToggleBookmark,
  onLoadSolutionIntoEditor,
}) => {
  const [activeTab, setActiveTab] = useState<RightTab>('description');
  const [revealedHints, setRevealedHints] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [solutionGateStep, setSolutionGateStep] = useState<'locked' | 'confirming' | 'unlocked'>(
    'locked'
  );
  const [solutionLang, setSolutionLang] = useState<CodeLanguage>('cpp');
  const [copiedSol, setCopiedSol] = useState(false);

  // Reset hints & solution lock when switching problems
  useEffect(() => {
    setActiveTab('description');
    setRevealedHints([false, false, false]);
    setSolutionGateStep('locked');
  }, [problem.id]);

  const handleImStuck = () => {
    setActiveTab('hints');
    setRevealedHints((prev) => [true, prev[1], prev[2]]);
  };

  const toggleHint = (index: 0 | 1 | 2) => {
    setRevealedHints((prev) => {
      const next: [boolean, boolean, boolean] = [...prev];
      next[index] = !next[index];
      return next;
    });
  };

  const handleCopySolution = async () => {
    const code = solutionLang === 'cpp' ? problem.cppSolution : problem.jsSolution;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedSol(true);
      setTimeout(() => setCopiedSol(false), 1500);
    } catch {
      setCopiedSol(false);
    }
  };

  const tabs: { id: RightTab; label: string }[] = [
    { id: 'description', label: 'Description' },
    { id: 'examples', label: 'Examples' },
    { id: 'constraints', label: 'Constraints' },
    { id: 'hints', label: 'Hints' },
    { id: 'solution', label: 'Solution' },
    { id: 'submissions', label: `Submissions (${submissions.length})` },
  ];

  return (
    <aside
      data-testid="workspace-problem-panel"
      className="flex flex-col h-full bg-[#0A0E14] min-w-0"
    >
      {/* Problem Header */}
      <div className="px-5 py-4 bg-[#0E131C] border-b border-[#1E2736] space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono text-slate-400">#{problem.number}</span>
              <DifficultyBadge difficulty={problem.difficulty} compact />
              <span className="text-slate-400 font-medium">{problem.topic}</span>
              <span className="font-mono text-cyan-400">+{problem.xp} XP</span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-[#E6EDF3] leading-snug">
              {problem.title}
            </h1>
          </div>

          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark problem'}
            className={`p-2 rounded-md border transition-colors cursor-pointer shrink-0 ${
              isBookmarked
                ? 'bg-amber-500/15 border-amber-500/35 text-amber-400'
                : 'bg-[#121926] border-[#223047] text-slate-400 hover:text-slate-200'
            }`}
          >
            {isBookmarked ? (
              <BookmarkCheck className="w-4 h-4" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusIndicator status={status} />

          <button
            type="button"
            data-testid="im-stuck-btn"
            onClick={handleImStuck}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/15 text-xs font-medium transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>I&apos;m Stuck</span>
          </button>
        </div>
      </div>

      {/* 6 Navigation Tabs */}
      <div className="flex items-center overflow-x-auto border-b border-[#1E2736] bg-[#0C1018] px-2">
        {tabs.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              data-testid={`problem-tab-${t.id}`}
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-[#3B82F6] text-[#E6EDF3]'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5 text-sm">
        {activeTab === 'description' && (
          <>
            <div className="space-y-2.5">
              <p className="text-[#E6EDF3] leading-relaxed">{problem.statement}</p>
              {problem.description && problem.description !== problem.statement && (
                <p className="text-slate-400 text-[13px] leading-relaxed">{problem.description}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="cv-inset rounded-lg p-3.5 space-y-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                  Input Format
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">{problem.inputFormat}</p>
              </div>
              <div className="cv-inset rounded-lg p-3.5 space-y-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                  Output Format
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">{problem.outputFormat}</p>
              </div>
            </div>

            {/* Quick Sample Preview */}
            {problem.samples[0] && (
              <div className="cv-inset rounded-lg p-4 space-y-2">
                <span className="text-xs font-mono text-cyan-400">Sample Example 1</span>
                <div className="space-y-1.5 font-mono text-xs">
                  <div>
                    <span className="text-slate-500">Input: </span>
                    <span className="text-slate-200">{problem.samples[0].input}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Output: </span>
                    <span className="text-emerald-400">{problem.samples[0].output}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {problem.samples[0].explanation}
                </p>
              </div>
            )}

            {/* Topic Tags */}
            <div className="space-y-2 pt-2 border-t border-[#1A2230]">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                Algorithmic Patterns
              </span>
              <div className="flex flex-wrap gap-1.5">
                {problem.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-0.5 rounded bg-[#121925] border border-[#202B3D] text-[11px] font-mono text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === 'examples' && (
          <div className="space-y-4">
            {problem.samples.map((sample, idx) => (
              <div key={idx} className="cv-inset rounded-lg p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold text-cyan-400">
                    Example {idx + 1}
                  </span>
                </div>
                <div className="space-y-1.5 font-mono text-xs bg-[#080B10] border border-[#192231] rounded p-3">
                  <div>
                    <span className="text-slate-500">Input: </span>
                    <span className="text-slate-200">{sample.input}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Output: </span>
                    <span className="text-emerald-400">{sample.output}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  <span className="text-slate-300 font-medium">Explanation: </span>
                  {sample.explanation}
                </p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'constraints' && (
          <div className="space-y-5">
            <div className="cv-inset rounded-lg p-4 space-y-2.5">
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Input Constraints
              </h3>
              <ul className="space-y-2 font-mono text-xs text-slate-200 list-disc pl-4">
                {problem.constraints.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>

            <div className="cv-inset rounded-lg p-4 space-y-2.5">
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Target Complexity Budget
              </h3>
              <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                <div className="p-2.5 rounded bg-[#080B10] border border-[#192231]">
                  <span className="text-slate-500 block text-[10px]">Time</span>
                  <span className="text-cyan-400">{problem.timeComplexity}</span>
                </div>
                <div className="p-2.5 rounded bg-[#080B10] border border-[#192231]">
                  <span className="text-slate-500 block text-[10px]">Space</span>
                  <span className="text-violet-400">{problem.spaceComplexity}</span>
                </div>
              </div>
            </div>

            <div className="cv-inset rounded-lg p-4 space-y-2.5">
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Hidden Evaluation Suite ({problem.hiddenTestCases.length} suites)
              </h3>
              <div className="space-y-2">
                {problem.hiddenTestCases.map((h, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-2 text-xs p-2 rounded bg-[#080B10] border border-[#192231]"
                  >
                    <span className="text-slate-300">{h.label}</span>
                    <span className="font-mono text-[10px] uppercase text-slate-500">
                      {h.category}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'hints' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-lg bg-[#0E1522] border border-[#22334D] text-xs text-slate-300 leading-relaxed">
              Reveal one hint at a time so you retain problem-solving intuition before looking at the full solution.
            </div>

            {([0, 1, 2] as const).map((idx) => {
              const open = revealedHints[idx];
              return (
                <div key={idx} className="cv-inset rounded-lg overflow-hidden">
                  <button
                    type="button"
                    data-testid={`reveal-hint-${idx + 1}`}
                    onClick={() => toggleHint(idx)}
                    className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#121926] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2 text-xs font-semibold text-[#E6EDF3]">
                      <Lightbulb
                        className={`w-3.5 h-3.5 ${open ? 'text-amber-400' : 'text-slate-500'}`}
                      />
                      <span>{HINT_TITLES[idx]}</span>
                    </span>
                    <span className="text-[11px] font-mono text-cyan-400">
                      {open ? 'Hide' : 'Reveal'}
                    </span>
                  </button>
                  {open && (
                    <div className="px-4 py-3 border-t border-[#1A2332] bg-[#0D131D] text-xs text-slate-300 leading-relaxed">
                      {problem.hints[idx]}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setActiveTab('solution')}
                className="text-xs text-slate-400 hover:text-cyan-400 underline underline-offset-4 cursor-pointer"
              >
                Still stuck? Go to the Solution tab →
              </button>
            </div>
          </div>
        )}

        {activeTab === 'solution' && (
          <>
            {solutionGateStep !== 'unlocked' ? (
              <div className="cv-inset rounded-xl p-6 text-center space-y-4">
                <div className="w-11 h-11 rounded-lg bg-[#141C2B] border border-[#26354E] flex items-center justify-center mx-auto">
                  {solutionGateStep === 'locked' ? (
                    <Lock className="w-5 h-5 text-slate-400" />
                  ) : (
                    <ShieldAlert className="w-5 h-5 text-amber-400" />
                  )}
                </div>

                {solutionGateStep === 'locked' ? (
                  <>
                    <div className="space-y-1.5">
                      <h3 className="text-base font-semibold text-[#E6EDF3]">
                        Reference Solution Locked
                      </h3>
                      <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                        Try solving with Hints 1–3 first. Unlocking reveals the full explanation, C++ & JavaScript implementations, complexity analysis, and step-by-step dry run.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={handleImStuck}
                        className="px-3.5 py-2 rounded-md text-xs cv-btn-secondary cursor-pointer"
                      >
                        Try Hints First
                      </button>
                      <button
                        type="button"
                        data-testid="show-solution-btn"
                        onClick={() => setSolutionGateStep('confirming')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs cv-btn-primary cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Show Solution</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      <h3 className="text-base font-semibold text-amber-300">
                        Confirm Solution Reveal
                      </h3>
                      <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                        Are you sure you want to view the complete reference code and dry run for{' '}
                        <span className="text-slate-200 font-medium">{problem.title}</span>?
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSolutionGateStep('locked')}
                        className="px-3.5 py-2 rounded-md text-xs cv-btn-secondary cursor-pointer"
                      >
                        Keep Solving
                      </button>
                      <button
                        type="button"
                        data-testid="confirm-show-solution-btn"
                        onClick={() => setSolutionGateStep('unlocked')}
                        className="px-3.5 py-2 rounded-md text-xs bg-amber-500/20 border border-amber-500/45 text-amber-200 hover:bg-amber-500/30 font-semibold cursor-pointer"
                      >
                        Yes, Reveal Full Solution
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div data-testid="solution-unlocked-content" className="space-y-4">
                {/* Explanation */}
                <div className="cv-inset rounded-lg p-4 space-y-1.5">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-400">
                    Algorithm Explanation
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{problem.explanation}</p>
                </div>

                {/* Complexity */}
                <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                  <div className="cv-inset rounded-lg p-3">
                    <span className="text-slate-500 block text-[10px]">Time Complexity</span>
                    <span className="text-emerald-400 font-semibold">{problem.timeComplexity}</span>
                  </div>
                  <div className="cv-inset rounded-lg p-3">
                    <span className="text-slate-500 block text-[10px]">Space Complexity</span>
                    <span className="text-violet-400 font-semibold">{problem.spaceComplexity}</span>
                  </div>
                </div>

                {/* C++ & JS Solution Viewer */}
                <div className="rounded-lg border border-[#1E2736] overflow-hidden bg-[#080B10]">
                  <div className="px-3 py-2 bg-[#0E131C] border-b border-[#1E2736] flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex rounded bg-[#090C10] border border-[#1E2736] p-0.5">
                      <button
                        type="button"
                        onClick={() => setSolutionLang('cpp')}
                        className={`px-2.5 py-1 text-[11px] font-mono rounded cursor-pointer ${
                          solutionLang === 'cpp'
                            ? 'bg-[#1D283B] text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        C++ Solution
                      </button>
                      <button
                        type="button"
                        onClick={() => setSolutionLang('javascript')}
                        className={`px-2.5 py-1 text-[11px] font-mono rounded cursor-pointer ${
                          solutionLang === 'javascript'
                            ? 'bg-[#1D283B] text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        JavaScript Solution
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleCopySolution}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] bg-[#131B28] border border-[#233044] text-slate-300 hover:text-white cursor-pointer"
                      >
                        {copiedSol ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedSol ? 'Copied' : 'Copy'}</span>
                      </button>
                      <button
                        type="button"
                        data-testid="load-solution-btn"
                        onClick={() =>
                          onLoadSolutionIntoEditor(
                            solutionLang,
                            solutionLang === 'cpp' ? problem.cppSolution : problem.jsSolution
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] bg-[#1D2D46] border border-[#3B82F6]/45 text-blue-300 hover:text-white cursor-pointer"
                      >
                        <Code2 className="w-3 h-3" />
                        <span>Load in Editor</span>
                      </button>
                    </div>
                  </div>
                  <pre className="p-3.5 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
                    <code>{solutionLang === 'cpp' ? problem.cppSolution : problem.jsSolution}</code>
                  </pre>
                </div>

                {/* Step-by-Step Dry Run */}
                <div className="cv-inset rounded-lg p-4 space-y-1.5">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-blue-400">
                    Step-by-Step Dry Run
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed font-mono">{problem.dryRun}</p>
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'submissions' && (
          <div className="space-y-3">
            {submissions.length === 0 ? (
              <div className="cv-inset rounded-lg p-8 text-center space-y-2">
                <History className="w-5 h-5 text-slate-500 mx-auto" />
                <p className="text-xs text-slate-400">
                  No submissions yet for this problem. Click Submit Solution in the editor to record your runs.
                </p>
              </div>
            ) : (
              submissions.map((sub) => (
                <div
                  key={sub.id}
                  className="cv-inset rounded-lg p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          sub.status === 'Accepted' || sub.status === 'Simulated Pass'
                            ? 'text-emerald-400'
                            : 'text-rose-400'
                        }`}
                      >
                        {sub.status}
                      </span>
                      <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#141C2B] text-slate-300">
                        {sub.language === 'cpp' ? 'C++' : 'JS'}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-500">
                      {new Date(sub.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right font-mono text-xs tabular-nums">
                    <div className="text-slate-200">
                      {sub.passedCount}/{sub.totalCount} cases
                    </div>
                    <div className="text-[11px] text-slate-500">{sub.runtimeMs} ms</div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
