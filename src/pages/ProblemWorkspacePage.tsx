import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { DSA_PROBLEMS, getDailyChallengeForDate, getProblemById } from '../data/dsa';
import type { CodeLanguage, ExecutionResult } from '../types/codeverse';
import { getLocalDateKey, useCodeverseStore } from '../store/useCodeverseStore';
import { executeProblemCode } from '../utils/codeExecutor';
import { MonacoWorkspacePanel } from '../components/editor/MonacoWorkspacePanel';
import { ProblemDescriptionPanel } from '../components/problems/ProblemDescriptionPanel';

export const ProblemWorkspacePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const problem = (id ? getProblemById(id) : undefined) ?? DSA_PROBLEMS[0];
  const problemIndex = DSA_PROBLEMS.findIndex((p) => p.id === problem.id);
  const prevProblem = problemIndex > 0 ? DSA_PROBLEMS[problemIndex - 1] : null;
  const nextProblem =
    problemIndex >= 0 && problemIndex < DSA_PROBLEMS.length - 1
      ? DSA_PROBLEMS[problemIndex + 1]
      : null;

  const todayKey = getLocalDateKey();
  const isDailyToday = getDailyChallengeForDate(todayKey).id === problem.id;

  const savedCodeMap = useCodeverseStore((s) => s.savedCode);
  const problemStatus = useCodeverseStore((s) => s.problemStatus);
  const bookmarkedProblems = useCodeverseStore((s) => s.bookmarkedProblems);
  const submissionsMap = useCodeverseStore((s) => s.submissions);
  const saveEditorCode = useCodeverseStore((s) => s.saveEditorCode);
  const markAttempted = useCodeverseStore((s) => s.markAttempted);
  const markSolved = useCodeverseStore((s) => s.markSolved);
  const addSubmission = useCodeverseStore((s) => s.addSubmission);
  const toggleBookmark = useCodeverseStore((s) => s.toggleBookmark);
  const touchRecentProblem = useCodeverseStore((s) => s.touchRecentProblem);

  const [language, setLanguage] = useState<CodeLanguage>('javascript');
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [leftRatio, setLeftRatio] = useState(55); // Desktop: Left Editor ~55%, Right Description ~45%
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'editor' | 'problem'>('editor');
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const isResizingRef = useRef(false);

  const currentCode =
    savedCodeMap[problem.id]?.[language] ??
    (language === 'cpp' ? problem.cppStarter : problem.jsStarter);

  useEffect(() => {
    touchRecentProblem(problem.id);
    setResult(null);
  }, [problem.id, touchRecentProblem]);

  // Drag-to-resize split pane on desktop
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!isResizingRef.current || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setLeftRatio(Math.max(35, Math.min(72, pct)));
    };
    const onUp = () => {
      isResizingRef.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  const handleCodeChange = (nextCode: string) => {
    saveEditorCode(problem.id, language, nextCode);
  };

  const handleResetCode = () => {
    const starter = language === 'cpp' ? problem.cppStarter : problem.jsStarter;
    saveEditorCode(problem.id, language, starter);
    setResult(null);
  };

  const handleRun = (customInput: string) => {
    markAttempted(problem.id);
    const res = executeProblemCode(problem, language, currentCode, {
      isSubmit: false,
      customInput,
    });
    setResult(res);
  };

  const handleSubmit = () => {
    markAttempted(problem.id);
    const res = executeProblemCode(problem, language, currentCode, {
      isSubmit: true,
    });
    setResult(res);

    addSubmission({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      problemId: problem.id,
      language,
      status: res.status,
      mode: res.mode,
      passedCount: res.passedCount,
      totalCount: res.totalCount,
      runtimeMs: res.runtimeMs,
      timestamp: new Date().toISOString(),
      codePreview: currentCode.slice(0, 140),
    });

    if (res.status === 'Accepted' || res.status === 'Simulated Pass') {
      markSolved(problem.id, problem.xp, isDailyToday, todayKey);
    }
  };

  const handleLoadSolutionIntoEditor = (lang: CodeLanguage, solCode: string) => {
    setLanguage(lang);
    saveEditorCode(problem.id, lang, solCode);
    setResult(null);
    setMobileTab('editor');
  };

  const status = problemStatus[problem.id] ?? 'not-started';
  const isBookmarked = bookmarkedProblems.includes(problem.id);
  const submissions = submissionsMap[problem.id] ?? [];

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-[#090C10]">
      {/* Compact Workspace Sub-Header */}
      <div className="h-11 px-4 bg-[#0B0F16] border-b border-[#1E2736] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/dsa"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Problem List</span>
          </Link>
          <span className="text-slate-700">/</span>
          <span className="text-xs font-mono text-slate-300 truncate">
            #{problem.number} {problem.title}
          </span>
          {isDailyToday && (
            <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 text-[11px] font-mono text-amber-300 shrink-0">
              <Flame className="w-3 h-3" />
              Daily Challenge (+100 Bonus XP)
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Mobile Panel Switcher */}
          {!isDesktop && (
            <div className="flex rounded-md bg-[#090C10] border border-[#1E2736] p-0.5">
              <button
                type="button"
                onClick={() => setMobileTab('editor')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded cursor-pointer ${
                  mobileTab === 'editor' ? 'bg-[#1D283B] text-white' : 'text-slate-400'
                }`}
              >
                Editor
              </button>
              <button
                type="button"
                onClick={() => setMobileTab('problem')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded cursor-pointer ${
                  mobileTab === 'problem' ? 'bg-[#1D283B] text-white' : 'text-slate-400'
                }`}
              >
                Problem
              </button>
            </div>
          )}

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!prevProblem}
              onClick={() => prevProblem && navigate(`/problem/${prevProblem.id}`)}
              title="Previous Problem"
              className="p-1.5 rounded bg-[#111722] border border-[#1E2736] text-slate-400 hover:text-white disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={!nextProblem}
              onClick={() => nextProblem && navigate(`/problem/${nextProblem.id}`)}
              title="Next Problem"
              className="p-1.5 rounded bg-[#111722] border border-[#1E2736] text-slate-400 hover:text-white disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Split-Screen (Left ~55% Editor | Resizable Handle | Right ~45% Problem Panel) */}
      {isDesktop ? (
        <div ref={splitContainerRef} className="flex flex-1 min-h-0 overflow-hidden">
          <div
            style={{ width: isFullscreen ? '100%' : `${leftRatio}%` }}
            className="h-full min-w-0"
          >
            <MonacoWorkspacePanel
              problem={problem}
              language={language}
              code={currentCode}
              onLanguageChange={setLanguage}
              onCodeChange={handleCodeChange}
              onResetCode={handleResetCode}
              onRun={handleRun}
              onSubmit={handleSubmit}
              result={result}
              isFullscreen={isFullscreen}
              onToggleFullscreen={() => setIsFullscreen((v) => !v)}
            />
          </div>

          {!isFullscreen && (
            <>
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize editor and problem panels"
                onMouseDown={() => {
                  isResizingRef.current = true;
                  document.body.style.cursor = 'col-resize';
                  document.body.style.userSelect = 'none';
                }}
                className="w-1.5 bg-[#121823] hover:bg-[#3B82F6] transition-colors cursor-col-resize shrink-0"
              />
              <div style={{ width: `${100 - leftRatio}%` }} className="h-full min-w-0">
                <ProblemDescriptionPanel
                  problem={problem}
                  status={status}
                  isBookmarked={isBookmarked}
                  submissions={submissions}
                  onToggleBookmark={() => toggleBookmark(problem.id)}
                  onLoadSolutionIntoEditor={handleLoadSolutionIntoEditor}
                />
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-hidden">
          {mobileTab === 'editor' ? (
            <MonacoWorkspacePanel
              problem={problem}
              language={language}
              code={currentCode}
              onLanguageChange={setLanguage}
              onCodeChange={handleCodeChange}
              onResetCode={handleResetCode}
              onRun={handleRun}
              onSubmit={handleSubmit}
              result={result}
              isFullscreen={false}
              onToggleFullscreen={() => {}}
            />
          ) : (
            <ProblemDescriptionPanel
              problem={problem}
              status={status}
              isBookmarked={isBookmarked}
              submissions={submissions}
              onToggleBookmark={() => toggleBookmark(problem.id)}
              onLoadSolutionIntoEditor={handleLoadSolutionIntoEditor}
            />
          )}
        </div>
      )}
    </div>
  );
};
