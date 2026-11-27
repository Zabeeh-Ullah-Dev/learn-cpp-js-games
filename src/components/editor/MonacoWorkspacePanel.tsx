import React, { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  Check,
  CheckCircle2,
  Copy,
  Maximize2,
  Minimize2,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Terminal,
  XCircle,
} from 'lucide-react';
import type { CodeLanguage, DSAProblem, ExecutionResult } from '../../types/codeverse';

interface MonacoWorkspacePanelProps {
  problem: DSAProblem;
  language: CodeLanguage;
  code: string;
  onLanguageChange: (lang: CodeLanguage) => void;
  onCodeChange: (code: string) => void;
  onResetCode: () => void;
  onRun: (customInput: string) => void;
  onSubmit: () => void;
  result: ExecutionResult | null;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export const MonacoWorkspacePanel: React.FC<MonacoWorkspacePanelProps> = ({
  problem,
  language,
  code,
  onLanguageChange,
  onCodeChange,
  onResetCode,
  onRun,
  onSubmit,
  result,
  isFullscreen,
  onToggleFullscreen,
}) => {
  const [fontSize, setFontSize] = useState(14);
  const [copied, setCopied] = useState(false);
  const [bottomTab, setBottomTab] = useState<'results' | 'custom' | 'console'>('results');
  const [customInput, setCustomInput] = useState('');
  const [monacoMounted, setMonacoMounted] = useState(false);
  const [useFallbackEditor, setUseFallbackEditor] = useState(false);

  // If Monaco CDN fails to mount within 4s (e.g. offline sandbox), seamlessly switch to native code textarea
  useEffect(() => {
    if (monacoMounted) return;
    const timer = window.setTimeout(() => {
      setUseFallbackEditor(true);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [monacoMounted]);

  useEffect(() => {
    if (result) {
      setBottomTab('results');
    }
  }, [result]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const handleFormat = () => {
    // Clean indentation & trailing whitespace formatter
    const formatted = code
      .split('\n')
      .map((line) => line.replace(/\s+$/g, ''))
      .join('\n')
      .trimEnd();
    onCodeChange(`${formatted}\n`);
  };

  return (
    <section
      data-testid="workspace-editor-panel"
      className="flex flex-col h-full bg-[#0C1017] border-r border-[#1E2736] min-w-0"
    >
      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#0E131C] border-b border-[#1E2736]">
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-md bg-[#090C10] border border-[#1E2736] p-0.5">
            <button
              type="button"
              data-testid="lang-switch-javascript"
              onClick={() => onLanguageChange('javascript')}
              className={`px-2.5 py-1 text-xs font-mono rounded transition-colors cursor-pointer ${
                language === 'javascript'
                  ? 'bg-[#1D283B] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              JavaScript
            </button>
            <button
              type="button"
              data-testid="lang-switch-cpp"
              onClick={() => onLanguageChange('cpp')}
              className={`px-2.5 py-1 text-xs font-mono rounded transition-colors cursor-pointer ${
                language === 'cpp'
                  ? 'bg-[#1D283B] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              C++
            </button>
          </div>

          <span
            data-testid="execution-mode-banner"
            className={`hidden xl:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono border ${
              language === 'javascript'
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                : 'bg-amber-500/10 border-amber-500/25 text-amber-300'
            }`}
          >
            {language === 'javascript'
              ? 'Live In-Browser JS Engine'
              : 'Simulated C++ Preview (Backend Ready)'}
          </span>
        </div>

        {/* Utility Controls */}
        <div className="flex items-center gap-1">
          <div className="flex items-center rounded-md bg-[#090C10] border border-[#1E2736]">
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.max(11, s - 1))}
              title="Decrease font size"
              className="p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="px-1.5 font-mono text-[11px] text-slate-400 tabular-nums">
              {fontSize}px
            </span>
            <button
              type="button"
              onClick={() => setFontSize((s) => Math.min(22, s + 1))}
              title="Increase font size"
              className="p-1.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleFormat}
            title="Format code"
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-[#171F2E] cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleCopy}
            title="Copy code"
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-[#171F2E] cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onResetCode}
            title="Reset starter template"
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-[#171F2E] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'Exit fullscreen editor' : 'Fullscreen editor'}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-[#171F2E] cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Main Code Editor Area */}
      <div className="flex-1 min-h-[260px] relative bg-[#1E1E1E]">
        {!useFallbackEditor ? (
          <Editor
            height="100%"
            language={language === 'cpp' ? 'cpp' : 'javascript'}
            theme="vs-dark"
            value={code}
            onChange={(val) => onCodeChange(val ?? '')}
            onMount={() => setMonacoMounted(true)}
            loading={
              <div className="h-full w-full flex items-center justify-center bg-[#0C1017] text-xs font-mono text-slate-500">
                Initializing Monaco Editor...
              </div>
            }
            options={{
              fontSize,
              fontFamily: "'JetBrains Mono', ui-monospace, monospace",
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 2,
              padding: { top: 14, bottom: 14 },
              lineNumbersMinChars: 3,
              renderLineHighlight: 'line',
            }}
          />
        ) : (
          <textarea
            aria-label="Code editor"
            value={code}
            onChange={(e) => onCodeChange(e.target.value)}
            spellCheck={false}
            style={{ fontSize: `${fontSize}px` }}
            className="w-full h-full resize-none bg-[#0C1017] text-[#E6EDF3] font-mono p-4 leading-relaxed focus:outline-none"
          />
        )}
      </div>

      {/* Action Bar: Run & Submit */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#0E131C] border-t border-b border-[#1E2736]">
        <div className="flex items-center gap-1">
          {(
            [
              ['results', 'Test Results'],
              ['custom', 'Custom Input'],
              ['console', 'Console'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setBottomTab(id)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                bottomTab === id
                  ? 'bg-[#1A2333] text-[#E6EDF3]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="run-code-btn"
            onClick={() => onRun(bottomTab === 'custom' ? customInput : '')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs cv-btn-run cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run Code</span>
          </button>

          <button
            type="button"
            data-testid="submit-code-btn"
            onClick={onSubmit}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs cv-btn-primary cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Submit Solution</span>
          </button>
        </div>
      </div>

      {/* Bottom Output / Custom Input Drawer */}
      <div
        data-testid="workspace-output-panel"
        className="h-52 overflow-y-auto bg-[#090C11] px-4 py-3 text-xs"
      >
        {bottomTab === 'custom' && (
          <div className="space-y-2">
            <label className="block font-mono text-[11px] text-slate-400">
              Custom JavaScript arguments (comma-separated JSON values matching{' '}
              <span className="text-cyan-400">{problem.fnName || 'solve'}</span>)
            </label>
            <textarea
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder={
                problem.samples[0]?.jsArgs
                  ? problem.samples[0].jsArgs.map((a) => JSON.stringify(a)).join(', ')
                  : '[2, 7, 11, 15], 9'
              }
              rows={4}
              className="w-full rounded-md bg-[#0F141D] border border-[#1E2736] p-2.5 font-mono text-xs text-slate-200 focus:outline-none focus:border-[#3B82F6]"
            />
          </div>
        )}

        {bottomTab === 'console' && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-slate-400 font-mono text-[11px]">
              <Terminal className="w-3.5 h-3.5" />
              <span>stdout / console.log stream</span>
            </div>
            <pre className="p-3 rounded-md bg-[#0E131B] border border-[#1B2433] font-mono text-slate-300 whitespace-pre-wrap">
              {result?.consoleOutput || 'Run your code to inspect console output here.'}
            </pre>
          </div>
        )}

        {bottomTab === 'results' && (
          <>
            {!result ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 space-y-1.5">
                <p className="font-mono text-xs text-slate-400">
                  Ready · {problem.samples.length} sample cases + {problem.hiddenTestCases.length} hidden cases
                </p>
                <p className="text-[11px]">
                  Click <span className="text-emerald-400 font-medium">Run Code</span> to test against sample cases or{' '}
                  <span className="text-blue-400 font-medium">Submit Solution</span> to evaluate all tests.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Status Banner */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#192231]">
                  <div className="flex items-center gap-2">
                    {result.status === 'Accepted' || result.status === 'Simulated Pass' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400" />
                    )}
                    <span
                      data-testid="execution-status-label"
                      className={`font-semibold text-sm ${
                        result.status === 'Accepted' || result.status === 'Simulated Pass'
                          ? 'text-emerald-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {result.status}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      ({result.passedCount}/{result.totalCount} passed · {result.runtimeMs} ms)
                    </span>
                  </div>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#121926] border border-[#223047] text-slate-300">
                    {result.modeLabel}
                  </span>
                </div>

                <p className="text-slate-300 leading-relaxed">{result.summary}</p>

                {/* Individual Test Cases */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {result.cases.map((tc) => (
                    <div
                      key={tc.index}
                      className={`p-2.5 rounded-md border space-y-1 font-mono text-[11px] ${
                        tc.passed
                          ? 'bg-emerald-500/5 border-emerald-500/25'
                          : 'bg-rose-500/5 border-rose-500/25'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-200">{tc.label}</span>
                        <span className={tc.passed ? 'text-emerald-400' : 'text-rose-400'}>
                          {tc.passed ? 'PASS' : 'FAIL'}
                        </span>
                      </div>
                      <div className="text-slate-400 truncate" title={tc.input}>
                        in: {tc.input}
                      </div>
                      <div className="text-slate-300 truncate" title={tc.expectedOutput}>
                        exp: {tc.expectedOutput}
                      </div>
                      <div
                        className={`truncate ${tc.passed ? 'text-emerald-300' : 'text-rose-300'}`}
                        title={tc.actualOutput}
                      >
                        out: {tc.actualOutput}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
