import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Lightbulb,
  Terminal,
} from 'lucide-react';
import type { CodeLanguage, LearningModule } from '../../types/codeverse';
import { useCodeverseStore } from '../../store/useCodeverseStore';
import { DifficultyBadge } from '../common/DifficultyBadge';

interface ModuleCurriculumViewProps {
  trackTitle: string;
  trackSubtitle: string;
  modules: readonly LearningModule[];
  accentHex: string;
}

export const ModuleCurriculumView: React.FC<ModuleCurriculumViewProps> = ({
  trackTitle,
  trackSubtitle,
  modules,
  accentHex,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('module');
  const [activeId, setActiveId] = useState<string>(() => {
    if (initialId && modules.some((m) => m.id === initialId)) return initialId;
    return modules[0]?.id ?? '';
  });
  const [codeLang, setCodeLang] = useState<CodeLanguage>('cpp');
  const [copied, setCopied] = useState(false);
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});

  const completedLessons = useCodeverseStore((s) => s.completedLessons);
  const completedMcqs = useCodeverseStore((s) => s.completedMcqs);
  const toggleLessonComplete = useCodeverseStore((s) => s.toggleLessonComplete);
  const recordMcqAnswer = useCodeverseStore((s) => s.recordMcqAnswer);

  useEffect(() => {
    const paramId = searchParams.get('module');
    if (paramId && modules.some((m) => m.id === paramId)) {
      setActiveId(paramId);
    }
  }, [searchParams, modules]);

  const activeIndex = Math.max(
    0,
    modules.findIndex((m) => m.id === activeId)
  );
  const activeModule = modules[activeIndex] ?? modules[0];

  const completedCount = modules.filter((m) => completedLessons.includes(m.id)).length;
  const pct = Math.round((completedCount / Math.max(1, modules.length)) * 100);
  const isCompleted = completedLessons.includes(activeModule.id);

  const selectModule = (id: string) => {
    setActiveId(id);
    setSearchParams({ module: id });
  };

  const handleCopyCode = async () => {
    const snippet = codeLang === 'cpp' ? activeModule.cppExample : activeModule.jsExample;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Track Summary Header */}
      <div className="cv-surface rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-400">
            <BookOpen className="w-3.5 h-3.5" style={{ color: accentHex }} />
            <span>Structured Engineering Track · {modules.length} Modules</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#E6EDF3]">{trackTitle}</h1>
          <p className="text-sm text-slate-400 leading-relaxed">{trackSubtitle}</p>
        </div>

        <div className="w-full lg:w-72 cv-inset rounded-lg p-4 space-y-2.5 shrink-0">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Track Completion</span>
            <span className="font-mono font-semibold text-[#E6EDF3] tabular-nums">
              {completedCount}/{modules.length} ({pct}%)
            </span>
          </div>
          <div className="h-2 rounded-sm bg-[#161E2C] overflow-hidden">
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${pct}%`, backgroundColor: accentHex }}
            />
          </div>
          <p className="text-[11px] text-slate-500">
            Complete lessons & MCQs to earn XP and build mastery.
          </p>
        </div>
      </div>

      {/* Sidebar + Active Module Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Module Index */}
        <aside className="lg:col-span-4 xl:col-span-3 cv-surface rounded-xl overflow-hidden lg:sticky lg:top-20">
          <div className="px-4 py-3 border-b border-[#1E2736] bg-[#0D121A] flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Curriculum Modules
            </span>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {completedCount}/{modules.length}
            </span>
          </div>
          <div className="divide-y divide-[#171F2C] max-h-[68vh] overflow-y-auto">
            {modules.map((mod) => {
              const active = mod.id === activeModule.id;
              const done = completedLessons.includes(mod.id);
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => selectModule(mod.id)}
                  className={`w-full px-4 py-3 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#151F30] text-[#E6EDF3]'
                      : 'text-slate-400 hover:bg-[#111722] hover:text-slate-200'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center text-[11px] font-mono shrink-0 border ${
                      done
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                        : active
                          ? 'bg-[#1D2B42] border-[#3B82F6]/50 text-[#60A5FA]'
                          : 'bg-[#0C1018] border-[#202A3C] text-slate-500'
                    }`}
                  >
                    {done ? <Check className="w-3 h-3" /> : mod.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-snug">{mod.title}</p>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500 font-mono">
                      <span>{mod.difficulty}</span>
                      <span>·</span>
                      <span>{mod.estimatedMinutes}m</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Lesson Content */}
        <article className="lg:col-span-8 xl:col-span-9 space-y-6">
          {/* Lesson Header */}
          <div className="cv-surface rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="font-mono text-slate-400">
                    MODULE {String(activeModule.number).padStart(2, '0')}
                  </span>
                  <DifficultyBadge difficulty={activeModule.difficulty} compact />
                  <span className="inline-flex items-center gap-1 font-mono text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    {activeModule.estimatedMinutes} min
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-[#E6EDF3]">{activeModule.title}</h2>
              </div>

              <button
                type="button"
                onClick={() => toggleLessonComplete(activeModule.id)}
                data-testid="toggle-lesson-complete"
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  isCompleted
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/20'
                    : 'cv-btn-primary'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isCompleted ? 'Completed (+60 XP)' : 'Mark Module Complete'}</span>
              </button>
            </div>

            {/* Subtopics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {activeModule.subtopics.map((sub, i) => (
                <div
                  key={sub}
                  className="px-3 py-2 rounded-md bg-[#0B0F15] border border-[#1B2433] text-xs text-slate-300 flex items-center gap-2"
                >
                  <span className="font-mono text-[10px] text-slate-500">0{i + 1}</span>
                  <span>{sub}</span>
                </div>
              ))}
            </div>

            {/* Core Concept Explanation */}
            <div className="space-y-3 pt-2 border-t border-[#1A2230]">
              <h3 className="text-sm font-semibold text-[#E6EDF3]">Core Concept</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{activeModule.explanation}</p>
            </div>

            {/* Key Definitions & Real-World Engineering Examples */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="cv-inset rounded-lg p-4 space-y-2.5">
                <h4 className="text-xs font-mono uppercase tracking-wider text-cyan-400">
                  Key Definitions
                </h4>
                <dl className="space-y-2">
                  {activeModule.definitions.map((d) => (
                    <div key={d.term}>
                      <dt className="text-xs font-semibold text-[#E6EDF3]">{d.term}</dt>
                      <dd className="text-xs text-slate-400 leading-relaxed">{d.meaning}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="cv-inset rounded-lg p-4 space-y-2.5">
                <h4 className="text-xs font-mono uppercase tracking-wider text-blue-400">
                  Real-World Engineering Applications
                </h4>
                <ul className="space-y-2 text-xs text-slate-300 leading-relaxed list-disc pl-4">
                  {activeModule.realWorldExamples.map((ex) => (
                    <li key={ex}>{ex}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Code Walkthrough Card (C++ & JavaScript Side-by-Side Switch) */}
          <div className="cv-surface rounded-xl overflow-hidden">
            <div className="px-5 py-3 bg-[#0D121A] border-b border-[#1E2736] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#3B82F6]" />
                <span className="text-sm font-semibold text-[#E6EDF3]">Code Example & Walkthrough</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-md bg-[#090C10] border border-[#1E2736] p-0.5">
                  <button
                    type="button"
                    onClick={() => setCodeLang('cpp')}
                    className={`px-3 py-1 text-xs font-mono rounded transition-colors cursor-pointer ${
                      codeLang === 'cpp'
                        ? 'bg-[#1D283B] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    C++
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeLang('javascript')}
                    className={`px-3 py-1 text-xs font-mono rounded transition-colors cursor-pointer ${
                      codeLang === 'javascript'
                        ? 'bg-[#1D283B] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    JavaScript
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#131A26] border border-[#233044] text-xs text-slate-300 hover:text-white cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <pre className="p-5 overflow-x-auto bg-[#0A0E14] text-xs sm:text-[13px] leading-relaxed text-slate-200 font-mono">
              <code>{codeLang === 'cpp' ? activeModule.cppExample : activeModule.jsExample}</code>
            </pre>

            <div className="p-5 border-t border-[#1E2736] grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className="md:col-span-8 space-y-2.5">
                <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Line-by-Line Breakdown
                </h4>
                <div className="space-y-2">
                  {activeModule.lineByLine.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-md bg-[#0B0F15] border border-[#1B2331] space-y-1"
                    >
                      <code className="text-xs text-cyan-300 block">{item.line}</code>
                      <p className="text-xs text-slate-400">{item.note}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="md:col-span-4 space-y-3">
                <div className="p-3.5 rounded-md bg-[#0B0F15] border border-[#1B2331] space-y-1.5">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
                    Expected Output
                  </span>
                  <pre className="text-xs font-mono text-emerald-300 whitespace-pre-wrap">
                    {activeModule.expectedOutput}
                  </pre>
                </div>

                {activeModule.cppVsJsNote && (
                  <div className="p-3.5 rounded-md bg-[#0E1522] border border-[#24344E] space-y-1.5">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-blue-400">
                      C++ vs JavaScript
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">{activeModule.cppVsJsNote}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Common Mistakes */}
            <div className="px-5 py-4 bg-[#120F14] border-t border-[#2A1F2A] space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Common Pitfalls to Avoid</span>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-5">
                {activeModule.commonMistakes.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Interactive Knowledge Check (MCQs) */}
          <div className="cv-surface rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#E6EDF3]">
                  Concept Check ({activeModule.mcqs.length} Questions)
                </h3>
                <p className="text-xs text-slate-400">
                  Instant verification with engineering rationale (+15 XP per correct first attempt).
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {activeModule.mcqs.map((mcq, qIdx) => {
                const chosen = completedMcqs[mcq.id];
                const answered = chosen !== undefined;
                return (
                  <div key={mcq.id} className="cv-inset rounded-lg p-4 space-y-3">
                    <p className="text-sm font-medium text-[#E6EDF3]">
                      <span className="font-mono text-slate-500 mr-2">Q{qIdx + 1}.</span>
                      {mcq.question}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {mcq.options.map((opt, oIdx) => {
                        const isSelected = chosen === oIdx;
                        const isCorrect = oIdx === mcq.correctIndex;
                        let btnStyle =
                          'bg-[#101621] border-[#1E2736] text-slate-300 hover:border-[#354663]';
                        if (answered) {
                          if (isCorrect) {
                            btnStyle = 'bg-emerald-500/15 border-emerald-500/45 text-emerald-300';
                          } else if (isSelected && !isCorrect) {
                            btnStyle = 'bg-rose-500/15 border-rose-500/45 text-rose-300';
                          } else {
                            btnStyle = 'bg-[#0C1018] border-[#18202D] text-slate-500';
                          }
                        }
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => recordMcqAnswer(mcq.id, oIdx, oIdx === mcq.correctIndex)}
                            className={`px-3 py-2.5 rounded-md border text-left text-xs transition-colors cursor-pointer ${btnStyle}`}
                          >
                            <span className="font-mono mr-2 opacity-70">
                              {String.fromCharCode(65 + oIdx)}.
                            </span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {answered && (
                      <p className="text-xs text-slate-300 bg-[#121926] border border-[#212D42] rounded-md px-3 py-2">
                        <span className="font-semibold text-cyan-400 mr-1.5">Explanation:</span>
                        {mcq.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tiered Practice Exercises */}
          <div className="cv-surface rounded-xl p-6 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#E6EDF3]">
                Practice Exercises (Short · Intermediate · Advanced)
              </h3>
              <p className="text-xs text-slate-400">
                Attempt each exercise independently before unlocking hints or the dual-language reference solution.
              </p>
            </div>

            <div className="space-y-4">
              {activeModule.exercises.map((ex) => {
                const showHint = !!revealedHints[ex.id];
                const showSol = !!revealedSolutions[ex.id];
                return (
                  <div key={ex.id} className="cv-inset rounded-lg p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#161F2E] border border-[#27354D] text-cyan-300">
                          {ex.level}
                        </span>
                        <h4 className="text-sm font-semibold text-[#E6EDF3]">{ex.title}</h4>
                      </div>
                      <span className="font-mono text-[11px] text-slate-500">{ex.complexity}</span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{ex.prompt}</p>
                    <p className="text-xs font-mono text-slate-400">
                      Expected output: <span className="text-emerald-400">{ex.expectedOutput}</span>
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedHints((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs cv-btn-secondary cursor-pointer"
                      >
                        <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                        <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setRevealedSolutions((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs cv-btn-secondary cursor-pointer"
                      >
                        {showSol ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span>{showSol ? 'Hide Solution' : 'Reveal C++ / JS Solution'}</span>
                      </button>
                    </div>

                    {showHint && (
                      <div className="p-3 rounded-md bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200">
                        {ex.hint}
                      </div>
                    )}

                    {showSol && (
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 pt-1">
                        <div className="rounded-md bg-[#090C11] border border-[#1D2636] overflow-hidden">
                          <div className="px-3 py-1.5 text-[11px] font-mono text-slate-400 border-b border-[#1D2636]">
                            C++ Reference
                          </div>
                          <pre className="p-3 text-xs font-mono text-slate-200 overflow-x-auto">
                            <code>{ex.cppSolution}</code>
                          </pre>
                        </div>
                        <div className="rounded-md bg-[#090C11] border border-[#1D2636] overflow-hidden">
                          <div className="px-3 py-1.5 text-[11px] font-mono text-slate-400 border-b border-[#1D2636]">
                            JavaScript Reference
                          </div>
                          <pre className="p-3 text-xs font-mono text-slate-200 overflow-x-auto">
                            <code>{ex.jsSolution}</code>
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Previous / Next Module Navigation */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={activeIndex <= 0}
              onClick={() => activeIndex > 0 && selectModule(modules[activeIndex - 1].id)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs cv-btn-secondary disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Module</span>
            </button>
            <button
              type="button"
              disabled={activeIndex >= modules.length - 1}
              onClick={() =>
                activeIndex < modules.length - 1 && selectModule(modules[activeIndex + 1].id)
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs cv-btn-primary disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Next Module</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </article>
      </div>
    </div>
  );
};
