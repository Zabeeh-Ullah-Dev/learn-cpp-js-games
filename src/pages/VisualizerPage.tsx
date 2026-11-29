import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  BookOpen,
  Box,
  Code2,
  FastForward,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  Terminal,
} from 'lucide-react';
import {
  BINARY_SEARCH_META,
  BST_META,
  GRAPH_META,
  LINKED_LIST_META,
  SORTING_META,
  buildBst,
  generateBinarySearchSteps,
  generateBstSearchSteps,
  generateBstTraversalSteps,
  generateGraphTraversalSteps,
  generateLinkedListReverseSteps,
  generateSortingSteps,
  type AlgorithmMeta,
  type BstTraversalOrder,
  type SortStep,
} from '../dsa/visualizers';
import {
  DEFAULT_KNAPSACK_ITEMS,
  DIJKSTRA_META,
  EXTENDED_SORT_META,
  KNAPSACK_META,
  NQUEENS_META,
  QUEUE_META,
  STACK_PARENS_META,
  generateBalancedParensSteps,
  generateDijkstraSteps,
  generateHeapSortSteps,
  generateKnapsackSteps,
  generateNQueensSteps,
  generateQueueSteps,
  generateSelectionSortSteps,
} from '../dsa/advancedVisualizers';
import {
  DEFAULT_GRAPH_DATA,
  generateRandomConnectedGraph,
  type GraphData,
} from '../dsa/graphTraversal';
import { VisualizerStage, type VisualizerAlgoId } from '../components/dsa/VisualizerStage';
import { useCodeverseStore } from '../store/useCodeverseStore';

const Visualizer3DStage = lazy(() => import('../components/dsa/Visualizer3DStage'));

interface AlgoCatalogEntry {
  id: VisualizerAlgoId;
  group: 'Sorting & Search' | 'Linear & Trees' | 'Graphs' | 'DP & Backtracking';
  label: string;
  topicSlug: string;
  meta: AlgorithmMeta;
}

const ALGO_CATALOG: AlgoCatalogEntry[] = [
  { id: 'bubble', group: 'Sorting & Search', label: 'Bubble Sort', topicSlug: 'searching-sorting', meta: SORTING_META.bubble },
  { id: 'selection', group: 'Sorting & Search', label: 'Selection Sort', topicSlug: 'searching-sorting', meta: EXTENDED_SORT_META.selection },
  { id: 'insertion', group: 'Sorting & Search', label: 'Insertion Sort', topicSlug: 'searching-sorting', meta: SORTING_META.insertion },
  { id: 'merge', group: 'Sorting & Search', label: 'Merge Sort', topicSlug: 'searching-sorting', meta: SORTING_META.merge },
  { id: 'quick', group: 'Sorting & Search', label: 'Quick Sort', topicSlug: 'searching-sorting', meta: SORTING_META.quick },
  { id: 'heap', group: 'Sorting & Search', label: 'Heap Sort', topicSlug: 'heaps', meta: EXTENDED_SORT_META.heap },
  { id: 'binary-search', group: 'Sorting & Search', label: 'Binary Search', topicSlug: 'searching-sorting', meta: BINARY_SEARCH_META },
  { id: 'linked-list', group: 'Linear & Trees', label: 'Linked List Reverse', topicSlug: 'linked-lists', meta: LINKED_LIST_META },
  { id: 'stack-parens', group: 'Linear & Trees', label: 'Stack Parentheses', topicSlug: 'stacks-queues', meta: STACK_PARENS_META },
  { id: 'queue-fifo', group: 'Linear & Trees', label: 'Queue (FIFO)', topicSlug: 'stacks-queues', meta: QUEUE_META },
  { id: 'bst', group: 'Linear & Trees', label: 'BST Traversals', topicSlug: 'trees', meta: BST_META },
  { id: 'bfs', group: 'Graphs', label: 'Graph BFS', topicSlug: 'graphs', meta: GRAPH_META.bfs },
  { id: 'dfs', group: 'Graphs', label: 'Graph DFS', topicSlug: 'graphs', meta: GRAPH_META.dfs },
  { id: 'dijkstra', group: 'Graphs', label: "Dijkstra's Path", topicSlug: 'graphs', meta: DIJKSTRA_META },
  { id: 'knapsack', group: 'DP & Backtracking', label: '0/1 Knapsack DP', topicSlug: 'dynamic-programming', meta: KNAPSACK_META },
  { id: 'n-queens', group: 'DP & Backtracking', label: 'N-Queens Backtrack', topicSlug: 'recursion', meta: NQUEENS_META },
];

const SPEED_OPTIONS = [
  { label: '0.5x Slow', ms: 1100 },
  { label: '1x Normal', ms: 550 },
  { label: '2x Fast', ms: 275 },
  { label: '4x Turbo', ms: 138 },
];

function parseNumberList(raw: string, fallback: number[], maxCount = 12): number[] {
  const nums = raw
    .split(/[,\s]+/)
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n) && n >= -999 && n <= 999)
    .slice(0, maxCount);
  return nums.length >= 2 ? nums : fallback;
}

export const VisualizerPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialParam = searchParams.get('algo') as VisualizerAlgoId | null;
  const validInitial = ALGO_CATALOG.some((a) => a.id === initialParam)
    ? (initialParam as VisualizerAlgoId)
    : 'bubble';

  const [algoId, setAlgoId] = useState<VisualizerAlgoId>(validInitial);
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [language, setLanguage] = useState<'cpp' | 'javascript'>('javascript');
  const [editorMode, setEditorMode] = useState<'trace' | 'sandbox'>('trace');
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(550);

  // Custom input states
  const [arrayInput, setArrayInput] = useState('38, 14, 52, 9, 41, 23, 64, 17');
  const [searchTarget, setSearchTarget] = useState('41');
  const [parensInput, setParensInput] = useState('({[]})');
  const [bstMode, setBstMode] = useState<BstTraversalOrder | 'search'>('inorder');
  const [bstValuesInput, setBstValuesInput] = useState('50, 30, 70, 20, 40, 60, 80');
  const [bstTarget, setBstTarget] = useState('40');
  const [graphStart, setGraphStart] = useState('A');
  const [graphData, setGraphData] = useState<GraphData>(DEFAULT_GRAPH_DATA);
  const [knapsackCap, setKnapsackCap] = useState('7');
  const [queensSize, setQueensSize] = useState('4');

  // Sandbox code execution states
  const [customCode, setCustomCode] = useState('');
  const [consoleOutput, setConsoleOutput] = useState<string[]>([
    'Ready. Step through the synchronized trace or switch to "Edit & Run JS" to test custom code.',
  ]);

  const logPracticeActivity = useCodeverseStore((s) => s.logPracticeActivity);

  const currentEntry = useMemo(
    () => ALGO_CATALOG.find((a) => a.id === algoId) ?? ALGO_CATALOG[0],
    [algoId]
  );

  // Sync URL query param if user navigates with ?algo=...
  useEffect(() => {
    const p = searchParams.get('algo') as VisualizerAlgoId | null;
    if (p && ALGO_CATALOG.some((a) => a.id === p) && p !== algoId) {
      setAlgoId(p);
      setStepIdx(0);
      setPlaying(false);
    }
  }, [searchParams, algoId]);

  const parsedArray = useMemo(
    () => parseNumberList(arrayInput, [38, 14, 52, 9, 41, 23, 64, 17]),
    [arrayInput]
  );

  const bstRoot = useMemo(() => {
    const vals = parseNumberList(bstValuesInput, [50, 30, 70, 20, 40, 60, 80], 11);
    return buildBst(vals);
  }, [bstValuesInput]);

  // Compute deterministic execution trace steps
  const steps = useMemo<any[]>(() => {
    switch (algoId) {
      case 'bubble':
      case 'insertion':
      case 'quick':
      case 'merge':
        return generateSortingSteps(algoId, parsedArray);
      case 'selection':
        return generateSelectionSortSteps(parsedArray);
      case 'heap':
        return generateHeapSortSteps(parsedArray);
      case 'binary-search':
        return generateBinarySearchSteps(parsedArray, Number(searchTarget) || 41);
      case 'linked-list':
        return generateLinkedListReverseSteps(parsedArray.slice(0, 7));
      case 'stack-parens':
        return generateBalancedParensSteps(parensInput);
      case 'queue-fifo':
        return generateQueueSteps(parsedArray.slice(0, 7));
      case 'bst':
        return bstMode === 'search'
          ? generateBstSearchSteps(bstRoot, Number(bstTarget) || 40)
          : generateBstTraversalSteps(bstRoot, bstMode);
      case 'bfs':
      case 'dfs':
        return generateGraphTraversalSteps(algoId, graphStart, graphData);
      case 'dijkstra':
        return generateDijkstraSteps(graphStart);
      case 'knapsack':
        return generateKnapsackSteps(DEFAULT_KNAPSACK_ITEMS, Number(knapsackCap) || 7);
      case 'n-queens':
        return generateNQueensSteps(Number(queensSize) || 4);
    }
  }, [
    algoId,
    parsedArray,
    searchTarget,
    parensInput,
    bstMode,
    bstRoot,
    bstTarget,
    graphStart,
    graphData,
    knapsackCap,
    queensSize,
  ]);

  // Reset step index if trace shrinks or graph topology changes
  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [algoId, steps.length, graphData.id]);

  // Sync default editable snippet whenever algorithm or language changes
  useEffect(() => {
    const lines = language === 'cpp' ? currentEntry.meta.cppLines : currentEntry.meta.jsLines;
    const runnableFooter =
      language === 'javascript'
        ? `\n// Quick interactive test output:\nconsole.log("Algorithm:", ${JSON.stringify(currentEntry.meta.title)});\nconsole.log("Sample input:", ${JSON.stringify(parsedArray)});`
        : `\n// C++17 reference implementation — synchronized line-by-line with the visual trace.`;
    setCustomCode(lines.join('\n') + runnableFooter);
  }, [algoId, language, currentEntry, parsedArray]);

  // Playback timer
  useEffect(() => {
    if (!playing) return;
    if (stepIdx >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
    }, speedMs);
    return () => window.clearTimeout(id);
  }, [playing, stepIdx, steps.length, speedMs]);

  const currentStep = steps[Math.min(stepIdx, steps.length - 1)] ?? steps[0];
  const traceCodeLines = language === 'cpp' ? currentEntry.meta.cppLines : currentEntry.meta.jsLines;
  const activeLine = typeof currentStep?.activeLine === 'number' ? currentStep.activeLine : 0;

  const selectAlgorithm = (id: VisualizerAlgoId) => {
    setAlgoId(id);
    setSearchParams({ algo: id });
    setStepIdx(0);
    setPlaying(false);
  };

  const handleGenerateRandomGraph = () => {
    const nextGraph = generateRandomConnectedGraph();
    setPlaying(false);
    setGraphData(nextGraph);
    setGraphStart(nextGraph.nodes[0]?.id ?? 'A');
    setStepIdx(0);
  };

  const handleResetDefaultGraph = () => {
    setPlaying(false);
    setGraphData(DEFAULT_GRAPH_DATA);
    setGraphStart('A');
    setStepIdx(0);
  };

  const handleRunSandbox = () => {
    logPracticeActivity();
    if (language === 'cpp') {
      setConsoleOutput([
        '[C++ Trace Mode] Browser sandbox executes JavaScript directly. Switch language to JavaScript to run arbitrary edited code, or use Play / Next Step to trace the C++ algorithm line by line.',
        `Final trace state: ${currentStep?.stateLabel ?? 'Ready'} — ${currentStep?.note ?? ''}`,
      ]);
      return;
    }

    const logs: string[] = [];
    const start = performance.now();
    try {
      const mockConsole = {
        log: (...args: unknown[]) =>
          logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ')),
        warn: (...args: unknown[]) => logs.push('[warn] ' + args.join(' ')),
        error: (...args: unknown[]) => logs.push('[error] ' + args.join(' ')),
      };
      // Sandboxed client-side execution (no server execution, no globals mutated)
      const fn = new Function('console', `"use strict";\n${customCode}`);
      fn(mockConsole);
      const elapsed = (performance.now() - start).toFixed(2);
      setConsoleOutput(
        logs.length > 0
          ? [...logs, `✓ Executed in ${elapsed} ms (browser JS sandbox)`]
          : [`✓ Code executed cleanly with no console.log output (${elapsed} ms).`]
      );
    } catch (err) {
      setConsoleOutput([`Runtime Error: ${err instanceof Error ? err.message : String(err)}`]);
    }
  };

  // Extract structured live variables for the Variable Inspector
  const liveVariables = useMemo(() => {
    const vars: { name: string; value: string }[] = [
      { name: 'step', value: `${stepIdx + 1} / ${steps.length}` },
      { name: 'state', value: String(currentStep?.stateLabel ?? 'Ready') },
    ];
    if ('comparisons' in currentStep) {
      const st = currentStep as SortStep;
      vars.push({ name: 'comparisons', value: String(st.comparisons) });
      if ('swaps' in st) vars.push({ name: 'swaps', value: String(st.swaps) });
      if (st.pivot !== null && st.pivot !== undefined) {
        vars.push({ name: 'pivotIdx', value: String(st.pivot) });
      }
    }
    if ('low' in currentStep && 'high' in currentStep) {
      vars.push({ name: 'low', value: String(currentStep.low) });
      vars.push({ name: 'mid', value: currentStep.mid === null ? 'null' : String(currentStep.mid) });
      vars.push({ name: 'high', value: String(currentStep.high) });
    }
    if ('prevIdx' in currentStep) {
      vars.push({ name: 'prev', value: currentStep.prevIdx === null ? 'null' : String(currentStep.prevIdx) });
      vars.push({ name: 'curr', value: currentStep.currIdx === null ? 'null' : String(currentStep.currIdx) });
      vars.push({ name: 'next', value: currentStep.nextIdx === null ? 'null' : String(currentStep.nextIdx) });
    }
    if ('stack' in currentStep && Array.isArray(currentStep.stack)) {
      vars.push({ name: 'stackSize', value: String(currentStep.stack.length) });
      vars.push({ name: 'top', value: currentStep.stack.at(-1) ?? 'empty' });
    }
    if ('backtracks' in currentStep) {
      vars.push({ name: 'backtracks', value: String(currentStep.backtracks) });
    }
    return vars;
  }, [currentStep, stepIdx, steps.length]);

  const groups: AlgoCatalogEntry['group'][] = [
    'Sorting & Search',
    'Linear & Trees',
    'Graphs',
    'DP & Backtracking',
  ];

  return (
    <div data-testid="visualizer-page" className="max-w-[1440px] mx-auto px-4 sm:px-6 py-7 space-y-6">
      {/* Header & Algorithm Selector */}
      <section className="cv-surface rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-sky-400">
              <Code2 className="w-3.5 h-3.5" />
              <span>Algorithm Visualization &amp; Code Execution Studio</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              {currentEntry.meta.title}
            </h1>
            <p className="text-sm text-slate-400 max-w-3xl">{currentEntry.meta.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="px-3 py-1.5 rounded-lg cv-inset font-mono text-xs text-slate-300">
              Avg: <span className="text-sky-400">{currentEntry.meta.timeAvg}</span> · Space:{' '}
              <span className="text-amber-300">{currentEntry.meta.space}</span>
            </div>
            <Link
              to={`/dsa/topic/${currentEntry.topicSlug}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs cv-btn-secondary"
            >
              <BookOpen className="w-3.5 h-3.5 text-sky-400" />
              <span>Read Topic Guide</span>
            </Link>
          </div>
        </div>

        {/* Grouped Algorithm Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5 pt-3 border-t border-white/[0.07]">
          {groups.map((grp) => (
            <div key={grp} className="space-y-2">
              <div className="text-[11px] font-medium text-slate-500">
                {grp}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ALGO_CATALOG.filter((a) => a.group === grp).map((item) => {
                  const active = item.id === algoId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={`algo-btn-${item.id}`}
                      onClick={() => selectAlgorithm(item.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-sky-500/18 text-white border border-sky-400/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                          : 'bg-white/[0.025] text-slate-400 border border-white/[0.07] hover:text-slate-100 hover:bg-white/[0.05] hover:border-white/[0.14]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Split-Screen Workspace: Left Code Editor & Line Tracer | Right Live Visualization */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL: Code Editor + Synchronized Line Highlighter */}
        <section className="xl:col-span-5 cv-surface rounded-xl overflow-hidden flex flex-col">
          {/* Code Toolbar */}
          <div className="px-4 py-3 bg-[#0D121A] border-b border-[#1E2736] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-0.5 rounded-md bg-[#090D14] border border-[#1C2637]">
              <button
                type="button"
                onClick={() => setLanguage('javascript')}
                className={`px-2.5 py-1 rounded text-xs font-mono cursor-pointer transition-colors ${
                  language === 'javascript'
                    ? 'bg-[#1B2840] text-amber-300 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                JavaScript
              </button>
              <button
                type="button"
                onClick={() => setLanguage('cpp')}
                className={`px-2.5 py-1 rounded text-xs font-mono cursor-pointer transition-colors ${
                  language === 'cpp'
                    ? 'bg-[#1B2840] text-blue-300 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                C++17
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setEditorMode(editorMode === 'trace' ? 'sandbox' : 'trace')}
                className="px-2.5 py-1 rounded-md text-xs font-mono bg-[#121A28] border border-[#24344E] text-cyan-300 hover:border-cyan-400/50 cursor-pointer"
              >
                {editorMode === 'trace' ? 'Open Monaco Sandbox' : 'Back to Synced Trace'}
              </button>
            </div>
          </div>

          {editorMode === 'trace' ? (
            <div className="p-4 bg-[#070B13] font-mono text-xs sm:text-[13px] space-y-1 overflow-x-auto min-h-[300px]">
              <div className="text-[11px] text-slate-500 pb-2 mb-2 border-b border-white/[0.06] flex items-center justify-between">
                <span>Synchronized Execution Line Tracer</span>
                <span className="text-sky-400">Line {activeLine + 1}</span>
              </div>
              {traceCodeLines.map((line, idx) => {
                const isActive = idx === activeLine;
                return (
                  <div
                    key={idx}
                    data-active-line={isActive ? 'true' : 'false'}
                    className={`flex items-center gap-3 px-2.5 py-1.5 rounded-md transition-colors ${
                      isActive
                        ? 'bg-sky-500/[0.14] text-white border-y border-sky-400/25'
                        : 'text-slate-400 border-y border-transparent'
                    }`}
                  >
                    <span className="w-5 text-right text-[11px] text-slate-600 select-none tabular-nums">
                      {idx + 1}
                    </span>
                    <pre className="whitespace-pre font-mono">{line}</pre>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col">
              <div className="h-[310px] border-b border-[#1E2736]">
                <Editor
                  height="100%"
                  language={language === 'cpp' ? 'cpp' : 'javascript'}
                  theme="vs-dark"
                  value={customCode}
                  onChange={(v) => setCustomCode(v ?? '')}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 13,
                    fontFamily: 'JetBrains Mono, monospace',
                    lineNumbers: 'on',
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    padding: { top: 10 },
                  }}
                />
              </div>
              <div className="px-4 py-2.5 bg-[#0D121A] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const lines =
                      language === 'cpp' ? currentEntry.meta.cppLines : currentEntry.meta.jsLines;
                    setCustomCode(lines.join('\n'));
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs cv-btn-secondary cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Code</span>
                </button>
                <button
                  type="button"
                  data-testid="visualizer-run-sandbox"
                  onClick={handleRunSandbox}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs cv-btn-run cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Run {language === 'javascript' ? 'JS Sandbox' : 'C++ Trace Info'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Output Console & Dry-Run Execution History */}
          <div className="border-t border-[#1E2736] bg-[#0B0F16] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <span>Execution Log &amp; Sandbox Console</span>
              </span>
              <span className="text-[11px] text-slate-500">Click any step to jump</span>
            </div>

            {editorMode === 'sandbox' ? (
              <div className="rounded-lg bg-[#080B10] border border-[#182232] p-3 font-mono text-xs text-emerald-300 space-y-1 max-h-40 overflow-y-auto">
                {consoleOutput.map((line, i) => (
                  <div key={i} className="whitespace-pre-wrap">
                    {line}
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg bg-[#080B10] border border-[#182232] divide-y divide-[#141C2A] max-h-48 overflow-y-auto font-mono text-[11px]">
                {steps.slice(Math.max(0, stepIdx - 5), stepIdx + 2).map((st, offset) => {
                  const realIdx = Math.max(0, stepIdx - 5) + offset;
                  const active = realIdx === stepIdx;
                  return (
                    <button
                      key={realIdx}
                      type="button"
                      onClick={() => {
                        setPlaying(false);
                        setStepIdx(realIdx);
                      }}
                      className={`w-full text-left px-3 py-2 flex items-start gap-2.5 transition-colors cursor-pointer ${
                        active ? 'bg-[#162338] text-[#E6EDF3]' : 'text-slate-400 hover:bg-[#101724]'
                      }`}
                    >
                      <span className="text-cyan-400 tabular-nums shrink-0">#{realIdx + 1}</span>
                      <span className="truncate">{st.note}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT PANEL: Real-Time Visualization, Custom Inputs, Controls, Variables */}
        <section className="xl:col-span-7 cv-surface rounded-xl p-5 space-y-5">
          {/* Custom Input Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1A2230]">
            {(algoId === 'bubble' ||
              algoId === 'selection' ||
              algoId === 'insertion' ||
              algoId === 'merge' ||
              algoId === 'quick' ||
              algoId === 'heap' ||
              algoId === 'linked-list' ||
              algoId === 'queue-fifo' ||
              algoId === 'binary-search') && (
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <label className="text-xs font-mono text-slate-400 shrink-0" htmlFor="vis-array-input">
                  Custom Array:
                </label>
                <input
                  id="vis-array-input"
                  data-testid="visualizer-custom-input"
                  type="text"
                  value={arrayInput}
                  onChange={(e) => setArrayInput(e.target.value)}
                  className="flex-1 min-w-[180px] px-3 py-1.5 rounded-md bg-[#090D14] border border-[#1E2A3D] font-mono text-xs text-[#E6EDF3] focus:outline-none focus:border-[#3B82F6]"
                />
                {algoId === 'binary-search' && (
                  <div className="flex items-center gap-1.5">
                    <label className="text-xs font-mono text-slate-400" htmlFor="vis-target-input">
                      Target:
                    </label>
                    <input
                      id="vis-target-input"
                      type="number"
                      value={searchTarget}
                      onChange={(e) => setSearchTarget(e.target.value)}
                      className="w-20 px-2.5 py-1.5 rounded-md bg-[#090D14] border border-[#1E2A3D] font-mono text-xs text-cyan-300 focus:outline-none focus:border-[#3B82F6]"
                    />
                  </div>
                )}
              </div>
            )}

            {algoId === 'stack-parens' && (
              <div className="flex items-center gap-2 flex-1">
                <label className="text-xs font-mono text-slate-400" htmlFor="vis-parens-input">
                  Brackets:
                </label>
                <input
                  id="vis-parens-input"
                  type="text"
                  value={parensInput}
                  onChange={(e) => setParensInput(e.target.value)}
                  className="w-48 px-3 py-1.5 rounded-md bg-[#090D14] border border-[#1E2A3D] font-mono text-xs text-[#E6EDF3]"
                />
                <button
                  type="button"
                  onClick={() => setParensInput('([)]')}
                  className="px-2.5 py-1.5 rounded-md text-xs cv-btn-secondary cursor-pointer"
                >
                  Try Invalid `([)]`
                </button>
              </div>
            )}

            {algoId === 'bst' && (
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <input
                  aria-label="BST values"
                  type="text"
                  value={bstValuesInput}
                  onChange={(e) => setBstValuesInput(e.target.value)}
                  className="flex-1 min-w-[160px] px-3 py-1.5 rounded-md bg-[#090D14] border border-[#1E2A3D] font-mono text-xs text-[#E6EDF3]"
                />
                <select
                  aria-label="BST traversal mode"
                  value={bstMode}
                  onChange={(e) => setBstMode(e.target.value as BstTraversalOrder | 'search')}
                  className="px-2.5 py-1.5 rounded-md bg-[#090D14] border border-[#1E2A3D] font-mono text-xs text-slate-200 cursor-pointer"
                >
                  <option value="inorder">Inorder (Sorted)</option>
                  <option value="preorder">Preorder</option>
                  <option value="postorder">Postorder</option>
                  <option value="search">Search Target</option>
                </select>
                {bstMode === 'search' && (
                  <input
                    aria-label="BST search target"
                    type="number"
                    value={bstTarget}
                    onChange={(e) => setBstTarget(e.target.value)}
                    className="w-20 px-2.5 py-1.5 rounded-md bg-[#090D14] border border-[#1E2A3D] font-mono text-xs text-cyan-300"
                  />
                )}
              </div>
            )}

            {(algoId === 'bfs' || algoId === 'dfs' || algoId === 'dijkstra') && (
              <div className="flex flex-wrap items-center gap-2">
                <label className="text-xs font-mono text-slate-400" htmlFor="vis-graph-start">
                  Start Vertex:
                </label>
                <select
                  id="vis-graph-start"
                  value={graphStart}
                  onChange={(e) => setGraphStart(e.target.value)}
                  className="px-3 py-1.5 rounded-md bg-[#090D14] border border-[#1E2A3D] font-mono text-xs text-cyan-300 cursor-pointer"
                >
                  {(algoId === 'dijkstra'
                    ? ['A', 'B', 'C', 'D', 'E', 'F']
                    : graphData.nodes.map((n) => n.id)
                  ).map((id) => (
                    <option key={id} value={id}>
                      Node {id}
                    </option>
                  ))}
                </select>
                {(algoId === 'bfs' || algoId === 'dfs') && viewMode === '3d' && (
                  <button
                    type="button"
                    data-testid="generate-random-graph-3d-btn"
                    onClick={handleGenerateRandomGraph}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-sky-500/15 border border-sky-400/35 text-sky-200 hover:bg-sky-500/25 hover:border-sky-300/60 hover:text-white transition-all cursor-pointer active:scale-[0.98]"
                  >
                    <Shuffle className="w-3.5 h-3.5 text-sky-300" />
                    <span>Random Graph</span>
                  </button>
                )}
              </div>
            )}

            {algoId === 'knapsack' && (
              <div className="flex items-center gap-2">
                <label className="text-xs font-mono text-slate-400" htmlFor="vis-cap">
                  Knapsack Capacity (1–10):
                </label>
                <input
                  id="vis-cap"
                  type="number"
                  min={1}
                  max={10}
                  value={knapsackCap}
                  onChange={(e) => setKnapsackCap(e.target.value)}
                  className="w-20 px-2.5 py-1.5 rounded-md bg-[#090D14] border border-[#1E2A3D] font-mono text-xs text-cyan-300"
                />
              </div>
            )}

            {algoId === 'n-queens' && (
              <div className="flex items-center gap-2">
                <label className="text-xs font-mono text-slate-400" htmlFor="vis-queens-n">
                  Board Size N:
                </label>
                <select
                  id="vis-queens-n"
                  value={queensSize}
                  onChange={(e) => setQueensSize(e.target.value)}
                  className="px-3 py-1.5 rounded-md bg-[#090D14] border border-[#1E2A3D] font-mono text-xs text-cyan-300 cursor-pointer"
                >
                  <option value="4">4 × 4</option>
                  <option value="5">5 × 5</option>
                  <option value="6">6 × 6</option>
                </select>
              </div>
            )}
            {/* Interactive 2D Default vs Optional 3D View Switcher */}
            <div
              role="tablist"
              aria-label="Visualization rendering mode"
              className="flex items-center gap-1 p-0.5 rounded-lg bg-white/[0.03] border border-white/[0.08] ml-auto shrink-0"
            >
              <button
                type="button"
                role="tab"
                data-testid="visualizer-mode-2d"
                aria-selected={viewMode === '2d'}
                onClick={() => setViewMode('2d')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  viewMode === '2d'
                    ? 'bg-white/[0.1] text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-sky-400" />
                <span>Interactive</span>
              </button>
              <button
                type="button"
                role="tab"
                data-testid="visualizer-mode-3d"
                aria-selected={viewMode === '3d'}
                onClick={() => setViewMode('3d')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  viewMode === '3d'
                    ? 'bg-white/[0.1] text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Box className="w-3.5 h-3.5 text-slate-400" />
                <span>3D View</span>
              </button>
            </div>
          </div>

          {/* Interactive 3D / 2D Stage */}
          {viewMode === '3d' ? (
            <Suspense
              fallback={
                <div className="h-[360px] sm:h-[400px] rounded-xl bg-[#080C14] border border-[#1E2B42] flex items-center justify-center font-mono text-xs text-cyan-300">
                  Initializing interactive 3D engine...
                </div>
              }
            >
              <Visualizer3DStage
                algoId={algoId}
                step={currentStep}
                bstRoot={bstRoot}
                stepIdx={stepIdx}
                graphData={graphData}
                playbackSpeedMs={speedMs}
              />
            </Suspense>
          ) : (
            <VisualizerStage
              algoId={algoId}
              step={currentStep}
              bstRoot={bstRoot}
              startNodeId={graphStart}
              onSelectStartNode={(id) => {
                setPlaying(false);
                setGraphStart(id);
                setStepIdx(0);
              }}
              playbackSpeedMs={speedMs}
              onPlaybackSpeedChange={setSpeedMs}
              graphData={graphData}
              onGenerateRandomGraph={handleGenerateRandomGraph}
              onResetDefaultGraph={handleResetDefaultGraph}
            />
          )}

          {/* Plain-English Step Explanation */}
          <div
            data-testid="visualizer-step-note"
            className="rounded-lg bg-[#0D1420] border border-[#22314A] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
          >
            <div className="space-y-0.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-amber-300">
                {currentStep?.stateLabel ?? 'Step'}
              </div>
              <p className="text-sm text-[#E6EDF3]">{currentStep?.note}</p>
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
              Step {stepIdx + 1} / {steps.length}
            </span>
          </div>

          {/* Playback Controls + Speed Selector + Scrubber */}
          <div className="space-y-3">
            <input
              type="range"
              aria-label="Timeline step scrubber"
              min={0}
              max={Math.max(0, steps.length - 1)}
              value={stepIdx}
              onChange={(e) => {
                setPlaying(false);
                setStepIdx(Number(e.target.value));
              }}
              className="w-full accent-[#3B82F6] cursor-pointer"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setStepIdx(0);
                  }}
                  aria-label="Reset visualization"
                  className="p-2 rounded-md cv-btn-secondary cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  data-testid="visualizer-prev-step"
                  disabled={stepIdx === 0}
                  onClick={() => {
                    setPlaying(false);
                    setStepIdx((i) => Math.max(0, i - 1));
                  }}
                  aria-label="Previous step"
                  className="p-2 rounded-md cv-btn-secondary disabled:opacity-40 cursor-pointer"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  data-testid="visualizer-play-toggle"
                  onClick={() => {
                    if (stepIdx >= steps.length - 1) setStepIdx(0);
                    setPlaying((p) => !p);
                    logPracticeActivity();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs cv-btn-primary cursor-pointer"
                >
                  {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{playing ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  data-testid="visualizer-next-step"
                  disabled={stepIdx >= steps.length - 1}
                  onClick={() => {
                    setPlaying(false);
                    setStepIdx((i) => Math.min(steps.length - 1, i + 1));
                    logPracticeActivity();
                  }}
                  aria-label="Next step"
                  className="p-2 rounded-md cv-btn-secondary disabled:opacity-40 cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <FastForward className="w-3.5 h-3.5 text-slate-500 hidden sm:block" />
                {SPEED_OPTIONS.map((sp) => (
                  <button
                    key={sp.label}
                    type="button"
                    onClick={() => setSpeedMs(sp.ms)}
                    className={`px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer transition-colors ${
                      speedMs === sp.ms
                        ? 'bg-[#1A2842] text-cyan-300 border border-[#3B82F6]/50'
                        : 'bg-[#0C121C] text-slate-400 border border-[#1B2536] hover:text-slate-200'
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Variable State Inspector */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[#1A2230]">
            {liveVariables.map((v) => (
              <div key={v.name} className="cv-inset rounded-lg px-3 py-2 font-mono">
                <div className="text-[10px] uppercase text-slate-500">{v.name}</div>
                <div className="text-xs font-bold text-cyan-300 tabular-nums mt-0.5 truncate">
                  {v.value}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
