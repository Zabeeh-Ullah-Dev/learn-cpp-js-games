import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Eye,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { ExecutionResult, Language, Lesson } from '../types';
import { LESSONS } from '../data/lessons';
import { runCppCode } from '../engine/cppInterpreter';
import { runJsCode } from '../engine/jsRunner';
import { CodeEditor } from './CodeEditor';

interface LearnSectionProps {
  initialLanguage: Language;
  completedLessons: string[];
  onCompleteLesson: (lesson: Lesson) => void;
}

export const LearnSection: React.FC<LearnSectionProps> = ({
  initialLanguage,
  completedLessons,
  onCompleteLesson,
}) => {
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const trackLessons = LESSONS.filter((l) => l.language === language);
  const [activeLessonId, setActiveLessonId] = useState<string>(trackLessons[0].id);

  const activeLesson =
    trackLessons.find((l) => l.id === activeLessonId) ?? trackLessons[0];

  const [codeByLesson, setCodeByLesson] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [challengeStatus, setChallengeStatus] = useState<'idle' | 'passed' | 'incomplete'>('idle');

  useEffect(() => {
    setLanguage(initialLanguage);
    const first = LESSONS.find((l) => l.language === initialLanguage);
    if (first) setActiveLessonId(first.id);
  }, [initialLanguage]);

  const currentCode = codeByLesson[activeLesson.id] ?? activeLesson.starterCode;
  const isCompleted = completedLessons.includes(activeLesson.id);

  const handleSelectLanguage = (nextLang: Language) => {
    setLanguage(nextLang);
    const first = LESSONS.find((l) => l.language === nextLang);
    if (first) {
      setActiveLessonId(first.id);
      setResult(null);
      setChallengeStatus('idle');
    }
  };

  const handleSelectLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    setResult(null);
    setChallengeStatus('idle');
  };

  const handleCodeChange = (next: string) => {
    setCodeByLesson((prev) => ({ ...prev, [activeLesson.id]: next }));
  };

  const handleRun = () => {
    const exec =
      activeLesson.language === 'cpp'
        ? runCppCode(currentCode)
        : runJsCode(currentCode);
    setResult(exec);

    if (!exec.error) {
      const combined = exec.stdout.join('\n');
      if (combined.includes(activeLesson.expectedOutputContains)) {
        setChallengeStatus('passed');
        onCompleteLesson(activeLesson);
      } else {
        setChallengeStatus('incomplete');
      }
    } else {
      setChallengeStatus('incomplete');
    }
  };

  const handleReset = () => {
    setCodeByLesson((prev) => ({ ...prev, [activeLesson.id]: activeLesson.starterCode }));
    setResult(null);
    setChallengeStatus('idle');
  };

  const handleLoadSolution = () => {
    setCodeByLesson((prev) => ({ ...prev, [activeLesson.id]: activeLesson.solutionCode }));
    setResult(null);
    setChallengeStatus('idle');
  };

  const activeIdx = trackLessons.findIndex((l) => l.id === activeLesson.id);
  const nextLesson = trackLessons[activeIdx + 1] ?? null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Toolbar: Language Switcher & Track Progress */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Interactive Learning Studio
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Read the concept, edit the live program, and run your code directly in the browser.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Choose programming language"
          className="inline-flex self-start rounded-xl border border-slate-800 bg-[#0E152B] p-1 sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={language === 'cpp'}
            onClick={() => handleSelectLanguage('cpp')}
            className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap ${
              language === 'cpp'
                ? 'bg-cyan-400 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            C++ Track
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={language === 'javascript'}
            onClick={() => handleSelectLanguage('javascript')}
            className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap ${
              language === 'javascript'
                ? 'bg-amber-400 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            JavaScript Track
          </button>
        </div>
      </div>

      {/* Main Split: Curriculum Sidebar + Lesson Content + Interactive Editor */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Curriculum Sidebar */}
        <aside className="lg:col-span-3" aria-label="Lesson list">
          <div className="rounded-2xl border border-slate-800 bg-[#0E152B] p-3">
            <div className="flex items-center justify-between px-2 pb-2 text-xs font-medium text-slate-400">
              <span>{language === 'cpp' ? 'C++ Curriculum' : 'JavaScript Curriculum'}</span>
              <span className="font-mono tabular-nums text-emerald-400">
                {trackLessons.filter((l) => completedLessons.includes(l.id)).length}/
                {trackLessons.length}
              </span>
            </div>
            <div className="space-y-1">
              {trackLessons.map((lesson) => {
                const selected = lesson.id === activeLesson.id;
                const done = completedLessons.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => handleSelectLesson(lesson.id)}
                    aria-current={selected ? 'true' : undefined}
                    className={`flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      selected
                        ? 'bg-cyan-500/15 text-white ring-1 ring-cyan-400/35'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] text-slate-400 tabular-nums">
                        {String(lesson.order).padStart(2, '0')} ·{' '}
                        <span className="uppercase text-cyan-300">{lesson.track}</span> ·{' '}
                        {lesson.durationMinutes}m
                      </p>
                      <p className="mt-0.5 truncate text-sm font-medium">{lesson.title}</p>
                    </div>
                    {done && (
                      <CheckCircle2
                        aria-label="Completed"
                        className="mt-1 h-4 w-4 shrink-0 text-emerald-400"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Lesson Guide & Visual Diagram */}
        <section className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0E152B] p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>{language === 'cpp' ? 'C++' : 'JavaScript'}</span>
              <span aria-hidden="true">·</span>
              <span className="uppercase font-semibold text-violet-300">{activeLesson.track}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Lesson {activeLesson.order}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">+{activeLesson.xp} XP</span>
              {isCompleted && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Completed
                  </span>
                </>
              )}
            </div>

            <h2 className="mt-2 text-xl font-bold text-white">{activeLesson.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{activeLesson.summary}</p>

            <ul className="mt-4 space-y-2 text-sm text-slate-300">
              {activeLesson.keyPoints.map((pt, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span className="font-mono text-xs text-sky-400 mt-1 tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            {/* Syntax Reference Table */}
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-white">Syntax Reference</h3>
              <div className="mt-2 overflow-x-auto rounded-lg border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#070B14] text-slate-400">
                    <tr>
                      <th className="px-3 py-2 font-medium">Construct</th>
                      <th className="px-3 py-2 font-medium">Example</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {activeLesson.syntaxRows.map((row) => (
                      <tr key={row.construct}>
                        <td className="px-3 py-2 font-medium text-slate-200 whitespace-nowrap">
                          {row.construct}
                        </td>
                        <td className="px-3 py-2 font-mono text-sky-300">{row.example}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Visual Execution / Memory Concept Diagram */}
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-white">{activeLesson.diagramTitle}</h3>
              <div className="mt-3 space-y-2.5">
                {activeLesson.diagramNodes.map((node) => (
                  <div
                    key={node.label}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#090E1A] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-medium text-white">{node.label}</p>
                      <p className="text-[11px] text-slate-400">{node.detail}</p>
                    </div>
                    <span
                      className={`font-mono text-xs font-semibold whitespace-nowrap ${
                        node.accent === 'emerald'
                          ? 'text-emerald-400'
                          : node.accent === 'amber'
                            ? 'text-amber-400'
                            : 'text-sky-400'
                      }`}
                    >
                      {node.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Code Sandbox & Output Console */}
        <section className="flex flex-col gap-5 lg:col-span-5">
          <div className="rounded-xl border border-slate-800 bg-[#0D1321] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
              <div>
                <h3 className="text-sm font-semibold text-white">Live Code Sandbox</h3>
                <p className="text-xs text-slate-400">Press Ctrl+Enter or click Run Code</p>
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
                  onClick={handleRun}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-sky-500 px-4 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5" />
                  Run Code
                </button>
              </div>
            </div>

            {/* Hands-on Challenge Instruction */}
            <div className="mt-4 rounded-lg border border-slate-800 bg-[#090E1A] p-3.5">
              <p className="text-xs font-semibold text-sky-400">Practice Task</p>
              <p className="mt-1 text-sm text-slate-200">{activeLesson.challengePrompt}</p>
            </div>

            <div className="mt-4">
              <CodeEditor
                label={`${activeLesson.title} code editor`}
                value={currentCode}
                onChange={handleCodeChange}
                onRun={handleRun}
                minHeight="290px"
              />
            </div>

            {/* Execution Console */}
            <div className="mt-4 rounded-lg border border-slate-800 bg-[#070B14] p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-medium text-slate-200">Console Output</span>
                {result && (
                  <span className="font-mono tabular-nums">{result.durationMs} ms</span>
                )}
              </div>

              {!result ? (
                <p className="mt-3 font-mono text-xs text-slate-500">
                  Run your code to inspect live output here.
                </p>
              ) : result.error ? (
                <div
                  role="alert"
                  className="mt-3 flex items-start gap-2 rounded-md border border-rose-500/30 bg-rose-950/30 p-3 font-mono text-xs text-rose-300"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>Error: {result.error}</span>
                </div>
              ) : (
                <pre className="mt-3 overflow-x-auto font-mono text-xs leading-6 text-emerald-300">
                  {result.stdout.length > 0
                    ? result.stdout.join('\n')
                    : '(Program finished with no output)'}
                </pre>
              )}

              {/* Task Verification Banner */}
              {challengeStatus === 'passed' && (
                <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-emerald-500/30 bg-emerald-950/30 px-3.5 py-2.5 text-xs text-emerald-300">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    Task verified — Lesson completed!
                  </span>
                  {nextLesson && (
                    <button
                      type="button"
                      onClick={() => handleSelectLesson(nextLesson.id)}
                      className="inline-flex items-center gap-1 font-semibold text-white hover:text-sky-300 whitespace-nowrap"
                    >
                      Next Lesson
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}

              {challengeStatus === 'incomplete' && result && !result.error && (
                <p className="mt-3 text-xs text-amber-300">
                  Output ran cleanly. Update the code to match the practice task target ({activeLesson.expectedOutputContains}) to complete this lesson.
                </p>
              )}
            </div>

            {!isCompleted && (
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => onCompleteLesson(activeLesson)}
                  className="text-xs font-medium text-slate-400 hover:text-sky-300 transition-colors"
                >
                  Mark lesson as complete
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
