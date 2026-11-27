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
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#242932] pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs font-medium text-[#E5B454]">
            Guided Dual-Language Curriculum
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#F3F2EC] sm:text-4xl">
            Interactive Learning Studio
          </h1>
          <p className="mt-1.5 text-sm text-[#99A1AC]">
            Read the concept, edit the live program, and run your code directly in the browser.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Choose programming language"
          className="tray-3d inline-flex self-start rounded-xl p-1 sm:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={language === 'cpp'}
            onClick={() => handleSelectLanguage('cpp')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all whitespace-nowrap ${
              language === 'cpp'
                ? 'bg-[#FF542E] text-white shadow-[0_2px_0_#9E240A]'
                : 'text-[#99A1AC] hover:text-[#F3F2EC]'
            }`}
          >
            C++ Track
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={language === 'javascript'}
            onClick={() => handleSelectLanguage('javascript')}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all whitespace-nowrap ${
              language === 'javascript'
                ? 'bg-[#E5B454] text-[#14120D] shadow-[0_2px_0_#8A6118]'
                : 'text-[#99A1AC] hover:text-[#F3F2EC]'
            }`}
          >
            JavaScript Track
          </button>
        </div>
      </div>

      {/* Main Split */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Curriculum Sidebar */}
        <aside className="lg:col-span-3" aria-label="Lesson list">
          <div className="card-3d rounded-2xl p-3.5">
            <div className="flex items-center justify-between px-2 pb-2.5 text-xs font-semibold text-[#8D96A3]">
              <span>{language === 'cpp' ? 'C++ Curriculum' : 'JavaScript Curriculum'}</span>
              <span className="font-mono font-semibold text-[#22C58B] tabular-nums">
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
                    className={`flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition-all ${
                      selected
                        ? 'bg-[#222730] text-[#F3F2EC] ring-1 ring-[#FF542E]/55'
                        : 'text-[#A9B1BC] hover:bg-[#1E222A] hover:text-[#F3F2EC]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] text-[#788290] tabular-nums">
                        {String(lesson.order).padStart(2, '0')} ·{' '}
                        <span className="font-semibold uppercase text-[#E5B454]">{lesson.track}</span> ·{' '}
                        {lesson.durationMinutes}m
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold">{lesson.title}</p>
                    </div>
                    {done && (
                      <CheckCircle2
                        aria-label="Completed"
                        className="mt-1 h-4 w-4 shrink-0 text-[#22C58B]"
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
          <div className="card-3d rounded-2xl p-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#8D96A3]">
              <span className="font-semibold text-[#F3F2EC]">
                {language === 'cpp' ? 'C++' : 'JavaScript'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold uppercase text-[#E5B454]">{activeLesson.track}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-medium tabular-nums">Lesson {activeLesson.order}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono font-semibold text-[#FF542E] tabular-nums">
                +{activeLesson.xp} XP
              </span>
              {isCompleted && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#22C58B]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Completed
                  </span>
                </>
              )}
            </div>

            <h2 className="mt-2.5 font-display text-2xl font-semibold text-[#F3F2EC]">
              {activeLesson.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A9B1BC]">{activeLesson.summary}</p>

            <ul className="mt-4 space-y-2 text-sm text-[#D9DCE1]">
              {activeLesson.keyPoints.map((pt, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span className="mt-1 font-mono text-xs font-semibold text-[#FF542E] tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            {/* Syntax Reference Table */}
            <div className="mt-6">
              <h3 className="font-sans text-sm font-semibold text-[#F3F2EC]">Syntax Reference</h3>
              <div className="mt-2 overflow-x-auto rounded-xl border border-[#262C36]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#262C36] bg-[#121519] text-[#8D96A3]">
                    <tr>
                      <th className="px-3 py-2 font-semibold">Construct</th>
                      <th className="px-3 py-2 font-semibold">Example</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#222730] bg-[#16191E]">
                    {activeLesson.syntaxRows.map((row) => (
                      <tr key={row.construct}>
                        <td className="px-3 py-2 font-medium text-[#F3F2EC] whitespace-nowrap">
                          {row.construct}
                        </td>
                        <td className="px-3 py-2 font-mono font-medium text-[#E5B454]">
                          {row.example}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Visual Execution / Memory Concept Diagram */}
            <div className="mt-6">
              <h3 className="font-sans text-sm font-semibold text-[#F3F2EC]">
                {activeLesson.diagramTitle}
              </h3>
              <div className="mt-3 space-y-2.5">
                {activeLesson.diagramNodes.map((node) => (
                  <div
                    key={node.label}
                    className="tray-3d flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-[#F3F2EC]">{node.label}</p>
                      <p className="text-[11px] text-[#8D96A3]">{node.detail}</p>
                    </div>
                    <span
                      className={`font-mono text-xs font-semibold whitespace-nowrap ${
                        node.accent === 'emerald'
                          ? 'text-[#22C58B]'
                          : node.accent === 'amber'
                            ? 'text-[#E5B454]'
                            : 'text-[#FF785A]'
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
          <div className="card-3d rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262C36] pb-4">
              <div>
                <h3 className="font-sans text-sm font-semibold text-[#F3F2EC]">Live Code Sandbox</h3>
                <p className="text-xs text-[#8D96A3]">Press Ctrl+Enter or click Run Code</p>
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
                  onClick={handleRun}
                  className="btn-3d-vermilion inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Run Code
                </button>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#E5B454]/30 bg-[#E5B454]/10 p-3.5">
              <p className="font-mono text-xs font-semibold text-[#E5B454]">Practice Task</p>
              <p className="mt-1 text-sm font-medium text-[#F3F2EC]">
                {activeLesson.challengePrompt}
              </p>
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
            <div className="screen-3d-dark mt-4 rounded-xl p-4">
              <div className="flex items-center justify-between text-xs text-[#8D96A3]">
                <span className="font-semibold text-[#F3F2EC]">Console Output</span>
                {result && (
                  <span className="font-mono tabular-nums">{result.durationMs} ms</span>
                )}
              </div>

              {!result ? (
                <p className="mt-3 font-mono text-xs text-[#68717D]">
                  Run your code to inspect live output here.
                </p>
              ) : result.error ? (
                <div
                  role="alert"
                  className="mt-3 flex items-start gap-2 rounded-lg border border-[#FF542E]/40 bg-[#FF542E]/14 p-3 font-mono text-xs text-[#FFB3A2]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF542E]" />
                  <span>Error: {result.error}</span>
                </div>
              ) : (
                <pre className="mt-3 overflow-x-auto font-mono text-xs leading-6 text-[#5EEAD4]">
                  {result.stdout.length > 0
                    ? result.stdout.join('\n')
                    : '(Program finished with no output)'}
                </pre>
              )}

              {challengeStatus === 'passed' && (
                <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-[#22C58B]/40 bg-[#22C58B]/14 px-3.5 py-2.5 text-xs text-[#5EEAD4]">
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="h-4 w-4 text-[#22C58B]" />
                    Task verified — Lesson completed!
                  </span>
                  {nextLesson && (
                    <button
                      type="button"
                      onClick={() => handleSelectLesson(nextLesson.id)}
                      className="inline-flex items-center gap-1 font-semibold text-[#F3F2EC] hover:text-[#E5B454] whitespace-nowrap"
                    >
                      Next Lesson
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}

              {challengeStatus === 'incomplete' && result && !result.error && (
                <p className="mt-3 text-xs text-[#F3CA73]">
                  Output ran cleanly. Update the code to match the practice task target (
                  {activeLesson.expectedOutputContains}) to complete this lesson.
                </p>
              )}
            </div>

            {!isCompleted && (
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => onCompleteLesson(activeLesson)}
                  className="text-xs font-semibold text-[#8D96A3] transition-colors hover:text-[#E5B454]"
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
