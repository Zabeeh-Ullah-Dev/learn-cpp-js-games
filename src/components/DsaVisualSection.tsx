import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Binary,
  GitBranch,
  Layers,
  Link2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Trash2,
} from 'lucide-react';
import type { Language } from '../types';
import {
  BINARY_SEARCH_META,
  BST_META,
  GRAPH_META,
  LINKED_LIST_META,
  SAMPLE_GRAPH_EDGES,
  SAMPLE_GRAPH_NODES,
  SORTING_META,
  buildBst,
  generateBinarySearchSteps,
  generateBstSearchSteps,
  generateBstTraversalSteps,
  generateGraphTraversalSteps,
  generateLinkedListReverseSteps,
  generateSortingSteps,
  layoutBstNodes,
  type AlgorithmMeta,
  type BstTraversalOrder,
  type GraphTraversalMode,
  type SortingAlgorithmId,
} from '../dsa/visualizers';

type VisualizerModule = 'sorting' | 'binary-search' | 'bst' | 'graph' | 'stack-queue' | 'linked-list';

interface DsaVisualSectionProps {
  onPracticeDsa: () => void;
}

const MODULE_TABS: { id: VisualizerModule; label: string; icon: React.ReactNode }[] = [
  { id: 'sorting', label: 'Sorting', icon: <BarChart3 className="h-4 w-4" /> },
  { id: 'binary-search', label: 'Binary Search', icon: <Search className="h-4 w-4" /> },
  { id: 'bst', label: 'BST Tree', icon: <GitBranch className="h-4 w-4" /> },
  { id: 'graph', label: 'Graph BFS/DFS', icon: <Binary className="h-4 w-4" /> },
  { id: 'stack-queue', label: 'Stack & Queue', icon: <Layers className="h-4 w-4" /> },
  { id: 'linked-list', label: 'Linked List', icon: <Link2 className="h-4 w-4" /> },
];

const INITIAL_SORT_ARRAY = [64, 28, 86, 19, 52, 94, 37, 14, 73, 45];
const INITIAL_SEARCH_ARRAY = [7, 14, 21, 29, 36, 44, 53, 62, 71, 84, 93];
const INITIAL_BST_VALUES = [50, 28, 74, 16, 39, 62, 88, 22, 44];
const INITIAL_LIST_VALUES = [12, 24, 36, 48, 60];

const STACK_QUEUE_META: AlgorithmMeta = {
  title: 'Stack (LIFO) & Queue (FIFO)',
  timeBest: 'O(1)',
  timeAvg: 'O(1)',
  timeWorst: 'O(1)',
  space: 'O(n)',
  summary:
    'Stacks push and pop from the same top end (Last-In, First-Out), while Queues enqueue at the rear and dequeue from the front (First-In, First-Out).',
  relatedTopic: 'Stacks & Queues',
  cppLines: [
    'std::stack<int> st;   st.push(val);  st.pop();',
    'std::queue<int> q;    q.push(val);   q.pop();',
    '// Both execute core updates in O(1) time',
  ],
  jsLines: [
    'const stack = [];  stack.push(val);  stack.pop();',
    'const queue = [];  queue.push(val);  queue.shift();',
    '// Push/Pop operate on the end; Shift dequeues front',
  ],
};

export const DsaVisualSection: React.FC<DsaVisualSectionProps> = ({ onPracticeDsa }) => {
  const [activeModule, setActiveModule] = useState<VisualizerModule>('sorting');
  const [codeLang, setCodeLang] = useState<Language>('cpp');

  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [stepIndex, setStepIndex] = useState<number>(0);

  const [sortAlgo, setSortAlgo] = useState<SortingAlgorithmId>('quick');
  const [sortData, setSortData] = useState<number[]>(INITIAL_SORT_ARRAY);

  const [searchTarget, setSearchTarget] = useState<number>(62);

  const [bstValues, setBstValues] = useState<number[]>(INITIAL_BST_VALUES);
  const [bstMode, setBstMode] = useState<'traverse' | 'search'>('traverse');
  const [bstOrder, setBstOrder] = useState<BstTraversalOrder>('inorder');
  const [bstInput, setBstInput] = useState<string>('58');
  const [bstSearchTarget, setBstSearchTarget] = useState<number>(39);

  const [graphMode, setGraphMode] = useState<GraphTraversalMode>('bfs');
  const [graphStart, setGraphStart] = useState<string>('A');

  const [stackItems, setStackItems] = useState<number[]>([14, 27, 42]);
  const [queueItems, setQueueItems] = useState<number[]>([10, 22, 35]);
  const [sqInput, setSqInput] = useState<string>('55');
  const [sqLog, setSqLog] = useState<string>(
    'Try Push/Pop on the Stack or Enqueue/Dequeue on the Queue.'
  );

  const [listValues, setListValues] = useState<number[]>(INITIAL_LIST_VALUES);

  const sortSteps = useMemo(() => generateSortingSteps(sortAlgo, sortData), [sortAlgo, sortData]);
  const searchSteps = useMemo(
    () => generateBinarySearchSteps(INITIAL_SEARCH_ARRAY, searchTarget),
    [searchTarget]
  );
  const bstRoot = useMemo(() => buildBst(bstValues), [bstValues]);
  const bstLayout = useMemo(() => layoutBstNodes(bstRoot), [bstRoot]);
  const bstSteps = useMemo(
    () =>
      bstMode === 'traverse'
        ? generateBstTraversalSteps(bstRoot, bstOrder)
        : generateBstSearchSteps(bstRoot, bstSearchTarget),
    [bstRoot, bstMode, bstOrder, bstSearchTarget]
  );
  const graphSteps = useMemo(
    () => generateGraphTraversalSteps(graphMode, graphStart),
    [graphMode, graphStart]
  );
  const listSteps = useMemo(() => generateLinkedListReverseSteps(listValues), [listValues]);

  const totalSteps = useMemo(() => {
    switch (activeModule) {
      case 'sorting':
        return sortSteps.length;
      case 'binary-search':
        return searchSteps.length;
      case 'bst':
        return bstSteps.length;
      case 'graph':
        return graphSteps.length;
      case 'linked-list':
        return listSteps.length;
      default:
        return 1;
    }
  }, [activeModule, sortSteps.length, searchSteps.length, bstSteps.length, graphSteps.length, listSteps.length]);

  const safeStepIndex = Math.min(stepIndex, Math.max(0, totalSteps - 1));

  useEffect(() => {
    if (!isPlaying || activeModule === 'stack-queue') return;
    if (safeStepIndex >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const delayMs = Math.max(120, Math.round(720 / speed));
    const id = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, totalSteps - 1));
    }, delayMs);
    return () => window.clearTimeout(id);
  }, [isPlaying, safeStepIndex, totalSteps, speed, activeModule]);

  const resetPlayback = () => {
    setIsPlaying(false);
    setStepIndex(0);
  };

  const handleModuleSwitch = (mod: VisualizerModule) => {
    setActiveModule(mod);
    setIsPlaying(false);
    setStepIndex(0);
  };

  const handleRandomizeSort = () => {
    const next = Array.from({ length: 10 }, () => Math.floor(Math.random() * 84) + 12);
    setSortData(next);
    resetPlayback();
  };

  const handleBstInsert = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(bstInput);
    if (Number.isNaN(num) || num < 1 || num > 99) return;
    if (bstValues.includes(num) || bstValues.length >= 13) return;
    setBstValues((prev) => [...prev, num]);
    setBstInput(String(Math.floor(Math.random() * 85) + 10));
    resetPlayback();
  };

  const handleBstSearchSubmit = () => {
    const num = Number(bstInput);
    if (Number.isNaN(num)) return;
    setBstSearchTarget(num);
    setBstMode('search');
    resetPlayback();
  };

  const handleStackPush = () => {
    const val = Number(sqInput);
    if (Number.isNaN(val) || stackItems.length >= 7) return;
    setStackItems((prev) => [...prev, val]);
    setSqLog(`Stack.push(${val}) → added to top (size ${stackItems.length + 1}).`);
    setSqInput(String(Math.floor(Math.random() * 88) + 10));
  };

  const handleStackPop = () => {
    if (stackItems.length === 0) {
      setSqLog('Stack underflow — stack is already empty.');
      return;
    }
    const popped = stackItems[stackItems.length - 1];
    setStackItems((prev) => prev.slice(0, -1));
    setSqLog(`Stack.pop() → removed top element ${popped}.`);
  };

  const handleQueueEnqueue = () => {
    const val = Number(sqInput);
    if (Number.isNaN(val) || queueItems.length >= 7) return;
    setQueueItems((prev) => [...prev, val]);
    setSqLog(`Queue.enqueue(${val}) → joined rear (size ${queueItems.length + 1}).`);
    setSqInput(String(Math.floor(Math.random() * 88) + 10));
  };

  const handleQueueDequeue = () => {
    if (queueItems.length === 0) {
      setSqLog('Queue underflow — queue is already empty.');
      return;
    }
    const dequeued = queueItems[0];
    setQueueItems((prev) => prev.slice(1));
    setSqLog(`Queue.dequeue() → removed front element ${dequeued}.`);
  };

  const activeMeta: AlgorithmMeta = useMemo(() => {
    switch (activeModule) {
      case 'sorting':
        return SORTING_META[sortAlgo];
      case 'binary-search':
        return BINARY_SEARCH_META;
      case 'bst':
        return BST_META;
      case 'graph':
        return GRAPH_META[graphMode];
      case 'linked-list':
        return LINKED_LIST_META;
      case 'stack-queue':
        return STACK_QUEUE_META;
    }
  }, [activeModule, sortAlgo, graphMode]);

  const currentSortStep = sortSteps[Math.min(safeStepIndex, sortSteps.length - 1)];
  const currentSearchStep = searchSteps[Math.min(safeStepIndex, searchSteps.length - 1)];
  const currentBstStep = bstSteps[Math.min(safeStepIndex, bstSteps.length - 1)];
  const currentGraphStep = graphSteps[Math.min(safeStepIndex, graphSteps.length - 1)];
  const currentListStep = listSteps[Math.min(safeStepIndex, listSteps.length - 1)];

  const activeLine =
    activeModule === 'sorting'
      ? currentSortStep.activeLine
      : activeModule === 'binary-search'
        ? currentSearchStep.activeLine
        : activeModule === 'bst'
          ? currentBstStep.activeLine
          : activeModule === 'graph'
            ? currentGraphStep.activeLine
            : activeModule === 'linked-list'
              ? currentListStep.activeLine
              : 0;

  const currentStateLabel =
    activeModule === 'sorting'
      ? currentSortStep.stateLabel
      : activeModule === 'binary-search'
        ? currentSearchStep.stateLabel
        : activeModule === 'bst'
          ? currentBstStep.stateLabel
          : activeModule === 'graph'
            ? currentGraphStep.stateLabel
            : activeModule === 'linked-list'
              ? currentListStep.stateLabel
              : 'Interactive';

  const currentNote =
    activeModule === 'sorting'
      ? currentSortStep.note
      : activeModule === 'binary-search'
        ? currentSearchStep.note
        : activeModule === 'bst'
          ? currentBstStep.note
          : activeModule === 'graph'
            ? currentGraphStep.note
            : activeModule === 'linked-list'
              ? currentListStep.note
              : sqLog;

  const codeLines = codeLang === 'cpp' ? activeMeta.cppLines : activeMeta.jsLines;

  const bstNodeById = useMemo(() => {
    const map = new Map<number, (typeof bstLayout)[number]>();
    for (const n of bstLayout) map.set(n.id, n);
    return map;
  }, [bstLayout]);

  const graphNodeById = useMemo(() => {
    const map = new Map<string, (typeof SAMPLE_GRAPH_NODES)[number]>();
    for (const n of SAMPLE_GRAPH_NODES) map.set(n.id, n);
    return map;
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="border-b border-[#242932] pb-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E5B454]">
              01 · Visual Algorithm &amp; Data Structure Laboratory
            </p>
            <h1 className="mt-2 font-display text-3xl font-medium tracking-[-0.025em] text-[#F3F2EC] sm:text-4xl">
              Learn DSA <span className="italic text-[#E5B454]">Visually</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#99A1AC]">
              Watch sorting, binary search, binary search trees, graph traversals, stacks, queues,
              and pointer reversals execute step by step alongside live C++ and JavaScript code.
            </p>
          </div>

          <button
            type="button"
            onClick={onPracticeDsa}
            className="btn-3d-obsidian inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-lg px-4 text-xs lg:self-auto whitespace-nowrap"
          >
            Practice 150 DSA Problems
            <ArrowRight className="h-3.5 w-3.5 text-[#E5B454]" />
          </button>
        </div>

        {/* Visualizer Module Selector */}
        <div
          role="tablist"
          aria-label="DSA visualizer topics"
          className="tray-3d mt-6 flex flex-wrap gap-1.5 rounded-xl p-1.5"
        >
          {MODULE_TABS.map((tab) => {
            const active = activeModule === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleModuleSwitch(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-all whitespace-nowrap ${
                  active
                    ? 'bg-[#FF542E] text-white shadow-[0_2px_0_#9E240A]'
                    : 'text-[#99A1AC] hover:bg-[#1C2027] hover:text-[#F3F2EC]'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Zone Sandbox Layout: 65% Interactive Stage + 35% Concept & Code Deck */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* LEFT / PRIMARY INTERACTIVE VISUAL STAGE (8 cols) */}
        <section className="flex flex-col gap-5 lg:col-span-8">
          <div className="card-3d rounded-2xl p-5 sm:p-6">
            {/* Stage Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262C36] pb-4">
              <div>
                <h2 className="font-display text-xl font-medium tracking-[-0.015em] text-[#F3F2EC]">
                  {activeMeta.title}
                </h2>
                <p className="mt-0.5 text-xs font-medium text-[#8D96A3]">
                  State:{' '}
                  <span className="font-bold text-[#E5B454]">{currentStateLabel}</span>
                  {activeModule !== 'stack-queue' && (
                    <>
                      <span aria-hidden="true" className="mx-2 text-[#3A4250]">
                        ·
                      </span>
                      <span className="font-mono font-bold text-[#F3F2EC] tabular-nums">
                        Step {safeStepIndex + 1} / {totalSteps}
                      </span>
                    </>
                  )}
                </p>
              </div>

              {activeModule === 'sorting' && (
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="group"
                    aria-label="Sorting algorithm"
                    className="tray-3d inline-flex rounded-lg p-1"
                  >
                    {(['bubble', 'insertion', 'quick', 'merge'] as SortingAlgorithmId[]).map(
                      (algo) => (
                        <button
                          key={algo}
                          type="button"
                          onClick={() => {
                            setSortAlgo(algo);
                            resetPlayback();
                          }}
                          className={`rounded-md px-2.5 py-1 text-xs font-bold capitalize transition-all whitespace-nowrap ${
                            sortAlgo === algo
                              ? 'bg-[#FF542E] text-white shadow-[0_2px_0_#9E240A]'
                              : 'text-[#99A1AC] hover:text-[#F3F2EC]'
                          }`}
                        >
                          {algo}
                        </button>
                      )
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleRandomizeSort}
                    className="btn-3d-obsidian inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs whitespace-nowrap"
                  >
                    <Shuffle className="h-3.5 w-3.5 text-[#E5B454]" />
                    Randomize
                  </button>
                </div>
              )}

              {activeModule === 'binary-search' && (
                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor="bs-target" className="text-xs font-semibold text-[#99A1AC]">
                    Target:
                  </label>
                  <select
                    id="bs-target"
                    aria-label="Binary search target value"
                    value={searchTarget}
                    onChange={(e) => {
                      setSearchTarget(Number(e.target.value));
                      resetPlayback();
                    }}
                    className="h-8 rounded-lg border border-[#2C333E] bg-[#121519] px-2.5 font-mono text-xs font-bold text-[#F3F2EC] focus:border-[#FF542E] focus:outline-none"
                  >
                    {INITIAL_SEARCH_ARRAY.map((v) => (
                      <option key={v} value={v}>
                        {v} (in array)
                      </option>
                    ))}
                    <option value={50}>50 (not present)</option>
                  </select>
                </div>
              )}

              {activeModule === 'bst' && (
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="group"
                    aria-label="BST traversal order"
                    className="tray-3d inline-flex rounded-lg p-1"
                  >
                    {(['inorder', 'preorder', 'postorder'] as BstTraversalOrder[]).map((ord) => (
                      <button
                        key={ord}
                        type="button"
                        onClick={() => {
                          setBstMode('traverse');
                          setBstOrder(ord);
                          resetPlayback();
                        }}
                        className={`rounded-md px-2.5 py-1 text-xs font-bold capitalize transition-all whitespace-nowrap ${
                          bstMode === 'traverse' && bstOrder === ord
                            ? 'bg-[#FF542E] text-white shadow-[0_2px_0_#9E240A]'
                            : 'text-[#99A1AC] hover:text-[#F3F2EC]'
                        }`}
                      >
                        {ord}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeModule === 'graph' && (
                <div className="flex flex-wrap items-center gap-2">
                  <div
                    role="group"
                    aria-label="Graph traversal algorithm"
                    className="tray-3d inline-flex rounded-lg p-1"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setGraphMode('bfs');
                        resetPlayback();
                      }}
                      className={`rounded-md px-3 py-1 text-xs font-bold transition-all whitespace-nowrap ${
                        graphMode === 'bfs'
                          ? 'bg-[#FF542E] text-white shadow-[0_2px_0_#9E240A]'
                          : 'text-[#99A1AC] hover:text-[#F3F2EC]'
                      }`}
                    >
                      BFS (Queue)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGraphMode('dfs');
                        resetPlayback();
                      }}
                      className={`rounded-md px-3 py-1 text-xs font-bold transition-all whitespace-nowrap ${
                        graphMode === 'dfs'
                          ? 'bg-[#E5B454] text-[#101214] shadow-[0_2px_0_#8A6118]'
                          : 'text-[#99A1AC] hover:text-[#F3F2EC]'
                      }`}
                    >
                      DFS (Stack)
                    </button>
                  </div>
                  <select
                    aria-label="Start node"
                    value={graphStart}
                    onChange={(e) => {
                      setGraphStart(e.target.value);
                      resetPlayback();
                    }}
                    className="h-8 rounded-lg border border-[#2C333E] bg-[#121519] px-2.5 font-mono text-xs font-bold text-[#F3F2EC] focus:border-[#FF542E] focus:outline-none"
                  >
                    {SAMPLE_GRAPH_NODES.map((n) => (
                      <option key={n.id} value={n.id}>
                        Start: {n.id}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {activeModule === 'linked-list' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (listValues.length >= 7) return;
                      const nextVal = (listValues[listValues.length - 1] ?? 10) + 12;
                      setListValues((prev) => [...prev, nextVal]);
                      resetPlayback();
                    }}
                    className="btn-3d-obsidian inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#E5B454]" />
                    Add Node
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setListValues(INITIAL_LIST_VALUES);
                      resetPlayback();
                    }}
                    className="btn-3d-obsidian inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Default List
                  </button>
                </div>
              )}
            </div>

            {/* VISUALIZATION CANVAS */}
            <div
              data-testid="dsa-visual-stage"
              className="tray-3d mt-5 flex min-h-[340px] flex-col justify-between rounded-xl p-5"
            >
              {/* 1. SORTING STAGE WITH 3D EXTRUDED PILLARS */}
              {activeModule === 'sorting' && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#99A1AC]">
                    <div className="flex flex-wrap items-center gap-4">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-xs bg-[#E5B454]" />
                        Comparing
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-xs bg-[#FF542E]" />
                        Swapping / Writing
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-xs bg-[#F3F2EC]" />
                        Pivot / Mid
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-xs bg-[#22C58B]" />
                        Sorted
                      </span>
                    </div>
                    <div className="flex items-center gap-4 font-mono text-[#F3F2EC] tabular-nums">
                      <span>Comparisons: {currentSortStep.comparisons}</span>
                      <span>Swaps/Writes: {currentSortStep.swaps}</span>
                    </div>
                  </div>

                  <div className="mt-6 flex h-56 items-end justify-center gap-2 px-2 sm:gap-3">
                    {currentSortStep.array.map((val, idx) => {
                      const isSwapping = currentSortStep.swapping.includes(idx);
                      const isComparing = currentSortStep.comparing.includes(idx);
                      const isPivot = currentSortStep.pivot === idx;
                      const isSorted = currentSortStep.sorted.includes(idx);

                      let barClass =
                        'bg-gradient-to-b from-[#2B313C] to-[#1D222A] border-[#3B4352] shadow-[0_3px_0_#0A0C0F,0_8px_14px_-6px_rgba(0,0,0,0.45)]';
                      let barTextClass = 'text-[#F3F2EC]';
                      let tagColor = 'text-[#E5B454]';
                      let tag = '';
                      if (isSwapping) {
                        barClass =
                          'bg-gradient-to-b from-[#FF7555] to-[#FF542E] border-[#E03A16] shadow-[0_3px_0_#9E240A,0_10px_18px_-6px_rgba(255,84,46,0.45)]';
                        barTextClass = 'text-white';
                        tagColor = 'text-[#FF542E]';
                        tag = 'SWAP';
                      } else if (isPivot) {
                        barClass =
                          'bg-gradient-to-b from-[#F3F2EC] to-[#C8CCD4] border-[#99A1AC] shadow-[0_3px_0_#4E5562,0_10px_18px_-6px_rgba(243,242,236,0.3)]';
                        barTextClass = 'text-[#101214]';
                        tagColor = 'text-[#F3F2EC]';
                        tag = 'PIVOT';
                      } else if (isComparing) {
                        barClass =
                          'bg-gradient-to-b from-[#F0C76E] to-[#D9A33C] border-[#B78223] shadow-[0_3px_0_#7A5311,0_10px_18px_-6px_rgba(229,180,84,0.4)]';
                        barTextClass = 'text-[#101214]';
                        tagColor = 'text-[#E5B454]';
                        tag = 'CMP';
                      } else if (isSorted) {
                        barClass =
                          'bg-gradient-to-b from-[#3AD99F] to-[#22C58B] border-[#159E6D] shadow-[0_3px_0_#0B6B49,0_10px_18px_-6px_rgba(34,197,139,0.38)]';
                        barTextClass = 'text-[#071A13]';
                      }

                      const heightPct = Math.max(16, Math.min(100, Math.round((val / 100) * 100)));

                      return (
                        <div
                          key={idx}
                          className="flex h-full max-w-[54px] flex-1 flex-col items-center justify-end gap-1.5"
                        >
                          <span className={`h-4 font-mono text-[10px] font-extrabold ${tagColor}`}>
                            {tag}
                          </span>
                          <div
                            className={`flex w-full items-start justify-center rounded-t-lg border pt-1.5 transition-all duration-200 ${barClass}`}
                            style={{ height: `${heightPct}%` }}
                          >
                            <span
                              className={`font-mono text-[11px] font-extrabold tabular-nums ${barTextClass}`}
                            >
                              {val}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] font-semibold text-[#7A8493] tabular-nums">
                            [{idx}]
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              {/* 2. BINARY SEARCH STAGE WITH 3D KEYCAP TILES */}
              {activeModule === 'binary-search' && (
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#99A1AC]">
                    <span>
                      Target:{' '}
                      <strong className="font-mono text-[#E5B454] tabular-nums">
                        {searchTarget}
                      </strong>
                    </span>
                    <span className="font-mono text-[#F3F2EC] tabular-nums">
                      Active Window: [{currentSearchStep.low}..{currentSearchStep.high}] ·
                      Comparisons: {currentSearchStep.comparisons}
                    </span>
                  </div>

                  <div className="my-8 grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-11">
                    {currentSearchStep.array.map((val, idx) => {
                      const inWindow =
                        idx >= currentSearchStep.low && idx <= currentSearchStep.high;
                      const isMid = currentSearchStep.mid === idx;
                      const isFound = currentSearchStep.foundIndex === idx;

                      const pointerLabels: string[] = [];
                      if (idx === currentSearchStep.low) pointerLabels.push('L');
                      if (idx === currentSearchStep.mid) pointerLabels.push('M');
                      if (idx === currentSearchStep.high) pointerLabels.push('R');

                      return (
                        <div key={idx} className="flex flex-col items-center gap-1.5">
                          <span className="h-4 font-mono text-[10px] font-extrabold text-[#E5B454]">
                            {pointerLabels.join('/')}
                          </span>
                          <div
                            className={`flex h-14 w-full items-center justify-center rounded-xl border font-mono text-sm font-extrabold tabular-nums transition-all duration-200 ${
                              isFound
                                ? 'scale-105 border-[#159E6D] bg-[#22C58B] text-[#071A13] shadow-[0_3px_0_#0B6B49]'
                                : isMid
                                  ? 'scale-105 border-[#E03A16] bg-[#FF542E] text-white shadow-[0_3px_0_#9E240A]'
                                  : inWindow
                                    ? 'border-[#38404E] bg-[#1E232B] text-[#F3F2EC] shadow-[0_3px_0_#0A0C0F]'
                                    : 'border-[#1E232B] bg-[#111418] text-[#4A5260] opacity-65'
                            }`}
                          >
                            {val}
                          </div>
                          <span className="font-mono text-[10px] font-semibold text-[#7A8493] tabular-nums">
                            {idx}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs font-medium text-[#99A1AC]">
                    <span>
                      <strong className="font-mono text-[#E5B454]">L / R</strong> = active bounds
                    </span>
                    <span>
                      <strong className="font-mono text-[#FF542E]">M</strong> = midpoint inspected
                    </span>
                    <span>Dimmed keycaps = eliminated half</span>
                  </div>
                </div>
              )}

              {/* 3. BST TREE STAGE */}
              {activeModule === 'bst' && (
                <div className="flex flex-1 flex-col justify-between gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <form onSubmit={handleBstInsert} className="flex flex-wrap items-center gap-2">
                      <label htmlFor="bst-val-input" className="sr-only">
                        BST Node Value
                      </label>
                      <input
                        id="bst-val-input"
                        type="number"
                        min={1}
                        max={99}
                        value={bstInput}
                        onChange={(e) => setBstInput(e.target.value)}
                        className="h-8 w-20 rounded-lg border border-[#2C333E] bg-[#121519] px-2.5 font-mono text-xs font-bold text-[#F3F2EC] focus:border-[#FF542E] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="btn-3d-vermilion inline-flex h-8 items-center gap-1 rounded-lg px-3 text-xs"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Insert
                      </button>
                      <button
                        type="button"
                        onClick={handleBstSearchSubmit}
                        className="btn-3d-brass inline-flex h-8 items-center gap-1 rounded-lg px-3 text-xs"
                      >
                        <Search className="h-3.5 w-3.5" />
                        Search
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setBstValues(INITIAL_BST_VALUES);
                          setBstMode('traverse');
                          resetPlayback();
                        }}
                        className="btn-3d-obsidian inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs"
                      >
                        Reset Tree
                      </button>
                    </form>
                    <span className="font-mono text-xs font-bold text-[#99A1AC] tabular-nums">
                      Nodes: {bstLayout.length}
                    </span>
                  </div>

                  <svg
                    viewBox="0 0 600 310"
                    role="img"
                    aria-label="Binary Search Tree Visualization"
                    className="h-64 w-full"
                  >
                    {bstLayout.map((node) => {
                      if (node.parentId === null) return null;
                      const parent = bstNodeById.get(node.parentId);
                      if (!parent) return null;
                      const inPath =
                        currentBstStep.pathIds.includes(node.id) &&
                        currentBstStep.pathIds.includes(parent.id);
                      return (
                        <line
                          key={`e-${parent.id}-${node.id}`}
                          x1={parent.x}
                          y1={parent.y}
                          x2={node.x}
                          y2={node.y}
                          stroke={inPath ? '#FF542E' : '#495261'}
                          strokeWidth={inPath ? 3 : 2}
                        />
                      );
                    })}
                    {bstLayout.map((node) => {
                      const isFound = currentBstStep.foundId === node.id;
                      const isActive = currentBstStep.activeNodeId === node.id;
                      const isVisited = currentBstStep.visitedIds.includes(node.id);
                      const fill = isFound
                        ? '#22C58B'
                        : isActive
                          ? '#FF542E'
                          : isVisited
                            ? '#2B2418'
                            : '#1C2027';
                      const stroke = isFound
                        ? '#0B6B49'
                        : isActive
                          ? '#9E240A'
                          : isVisited
                            ? '#E5B454'
                            : '#525C6D';
                      const textFill = isFound
                        ? '#071A13'
                        : isActive
                          ? '#FFFFFF'
                          : isVisited
                            ? '#F3CA73'
                            : '#F3F2EC';

                      return (
                        <g key={node.id}>
                          <circle
                            cx={node.x}
                            cy={node.y + 3}
                            r={20}
                            fill="rgba(0, 0, 0, 0.45)"
                          />
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={20}
                            fill={fill}
                            stroke={stroke}
                            strokeWidth={2.5}
                          />
                          <text
                            x={node.x}
                            y={node.y + 5}
                            textAnchor="middle"
                            fill={textFill}
                            fontSize="13"
                            fontWeight="700"
                            fontFamily="IBM Plex Mono, monospace"
                          >
                            {node.value}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#99A1AC]">
                    <span className="font-semibold">Output Sequence:</span>
                    <span className="font-mono font-bold text-[#22C58B] tabular-nums">
                      {currentBstStep.outputValues.length > 0
                        ? currentBstStep.outputValues.join(' → ')
                        : '—'}
                    </span>
                  </div>
                </div>
              )}

              {/* 4. GRAPH BFS/DFS STAGE */}
              {activeModule === 'graph' && (
                <div className="grid items-center gap-4 md:grid-cols-12">
                  <div className="md:col-span-8">
                    <svg
                      viewBox="0 0 580 310"
                      role="img"
                      aria-label="Graph BFS and DFS Traversal Visualization"
                      className="h-64 w-full"
                    >
                      {SAMPLE_GRAPH_EDGES.map((edge) => {
                        const a = graphNodeById.get(edge.from);
                        const b = graphNodeById.get(edge.to);
                        if (!a || !b) return null;
                        const active =
                          currentGraphStep.activeEdge &&
                          ((currentGraphStep.activeEdge[0] === edge.from &&
                            currentGraphStep.activeEdge[1] === edge.to) ||
                            (currentGraphStep.activeEdge[0] === edge.to &&
                              currentGraphStep.activeEdge[1] === edge.from));
                        return (
                          <line
                            key={`${edge.from}-${edge.to}`}
                            x1={a.x}
                            y1={a.y}
                            x2={b.x}
                            y2={b.y}
                            stroke={active ? '#FF542E' : '#495261'}
                            strokeWidth={active ? 3.5 : 2}
                          />
                        );
                      })}
                      {SAMPLE_GRAPH_NODES.map((node) => {
                        const isCurrent = currentGraphStep.current === node.id;
                        const isFrontier = currentGraphStep.frontier.includes(node.id);
                        const isVisited = currentGraphStep.visited.includes(node.id);
                        const fill = isCurrent
                          ? '#FF542E'
                          : isFrontier
                            ? '#E5B454'
                            : isVisited
                              ? '#22C58B'
                              : '#1C2027';
                        const stroke = isCurrent
                          ? '#9E240A'
                          : isFrontier
                            ? '#8A6118'
                            : isVisited
                              ? '#0B6B49'
                              : '#525C6D';
                        const textFill = isCurrent
                          ? '#FFFFFF'
                          : isFrontier || isVisited
                            ? '#0D1012'
                            : '#F3F2EC';

                        return (
                          <g key={node.id}>
                            <circle
                              cx={node.x}
                              cy={node.y + 3}
                              r={22}
                              fill="rgba(0, 0, 0, 0.45)"
                            />
                            <circle
                              cx={node.x}
                              cy={node.y}
                              r={22}
                              fill={fill}
                              stroke={stroke}
                              strokeWidth={2.5}
                            />
                            <text
                              x={node.x}
                              y={node.y + 5}
                              textAnchor="middle"
                              fill={textFill}
                              fontSize="14"
                              fontWeight="700"
                              fontFamily="IBM Plex Mono, monospace"
                            >
                              {node.id}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div className="space-y-4 border-t border-[#262C36] pt-4 md:col-span-4 md:border-t-0 md:border-l md:pt-0 md:pl-4">
                    <div>
                      <p className="text-xs font-extrabold text-[#E5B454]">
                        {graphMode === 'bfs' ? 'FIFO Queue Frontier' : 'LIFO Stack Frontier'}
                      </p>
                      <div className="mt-2 flex min-h-[34px] flex-wrap gap-1.5">
                        {currentGraphStep.frontier.length === 0 ? (
                          <span className="font-mono text-xs text-[#7A8493]">(empty)</span>
                        ) : (
                          currentGraphStep.frontier.map((id, i) => (
                            <span
                              key={`${id}-${i}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5B454]/45 bg-[#262015] font-mono text-xs font-extrabold text-[#F3CA73] shadow-[0_2px_0_#0A0C0F]"
                            >
                              {id}
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-extrabold text-[#22C58B]">Visited Order</p>
                      <p className="mt-1.5 font-mono text-xs font-bold text-[#F3F2EC]">
                        {currentGraphStep.order.length > 0
                          ? currentGraphStep.order.join(' → ')
                          : '—'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* 5. STACK & QUEUE STAGE */}
              {activeModule === 'stack-queue' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor="sq-value-input" className="text-xs font-bold text-[#99A1AC]">
                      Value:
                    </label>
                    <input
                      id="sq-value-input"
                      type="number"
                      value={sqInput}
                      onChange={(e) => setSqInput(e.target.value)}
                      className="h-9 w-20 rounded-lg border border-[#2C333E] bg-[#121519] px-2.5 font-mono text-xs font-bold text-[#F3F2EC] focus:border-[#FF542E] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleStackPush}
                      className="btn-3d-vermilion h-9 rounded-lg px-3 text-xs"
                    >
                      Stack Push
                    </button>
                    <button
                      type="button"
                      onClick={handleStackPop}
                      className="btn-3d-obsidian h-9 rounded-lg px-3 text-xs"
                    >
                      Stack Pop
                    </button>
                    <button
                      type="button"
                      onClick={handleQueueEnqueue}
                      className="btn-3d-brass h-9 rounded-lg px-3 text-xs"
                    >
                      Queue Enqueue
                    </button>
                    <button
                      type="button"
                      onClick={handleQueueDequeue}
                      className="btn-3d-obsidian h-9 rounded-lg px-3 text-xs"
                    >
                      Queue Dequeue
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStackItems([14, 27, 42]);
                        setQueueItems([10, 22, 35]);
                        setSqLog('Reset Stack and Queue to initial values.');
                      }}
                      className="btn-3d-obsidian inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-xs"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    {/* LIFO Stack */}
                    <div className="rounded-xl border border-[#262C36] bg-[#16191E] p-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-extrabold text-[#FF542E]">Stack (LIFO)</span>
                        <span className="font-mono font-semibold text-[#8D96A3] tabular-nums">
                          size: {stackItems.length}
                        </span>
                      </div>
                      <div className="mt-4 flex min-h-[180px] flex-col-reverse items-center justify-start gap-2">
                        {stackItems.length === 0 ? (
                          <span className="my-auto font-mono text-xs text-[#7A8493]">
                            Stack is empty
                          </span>
                        ) : (
                          stackItems.map((val, idx) => {
                            const isTop = idx === stackItems.length - 1;
                            return (
                              <div
                                key={`${val}-${idx}`}
                                className={`flex h-9 w-full max-w-[200px] items-center justify-between rounded-lg border px-3 font-mono text-xs font-extrabold tabular-nums ${
                                  isTop
                                    ? 'border-[#E03A16] bg-[#FF542E] text-white shadow-[0_3px_0_#9E240A]'
                                    : 'border-[#343B48] bg-[#1E232B] text-[#F3F2EC] shadow-[0_2px_0_#0A0C0F]'
                                }`}
                              >
                                <span>{val}</span>
                                <span
                                  className={`font-sans text-[10px] font-bold ${
                                    isTop ? 'text-white/90' : 'text-[#8D96A3]'
                                  }`}
                                >
                                  {isTop ? 'TOP' : `[${idx}]`}
                                </span>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* FIFO Queue */}
                    <div className="rounded-xl border border-[#262C36] bg-[#16191E] p-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-extrabold text-[#E5B454]">Queue (FIFO)</span>
                        <span className="font-mono font-semibold text-[#8D96A3] tabular-nums">
                          size: {queueItems.length}
                        </span>
                      </div>
                      <div className="mt-4 flex min-h-[180px] flex-wrap items-center justify-start gap-2">
                        {queueItems.length === 0 ? (
                          <span className="mx-auto font-mono text-xs text-[#7A8493]">
                            Queue is empty
                          </span>
                        ) : (
                          queueItems.map((val, idx) => {
                            const isFront = idx === 0;
                            const isRear = idx === queueItems.length - 1;
                            return (
                              <div
                                key={`${val}-${idx}`}
                                className="flex flex-col items-center gap-1"
                              >
                                <span className="h-4 text-[10px] font-extrabold text-[#E5B454]">
                                  {isFront && isRear
                                    ? 'FRONT/REAR'
                                    : isFront
                                      ? 'FRONT'
                                      : isRear
                                        ? 'REAR'
                                        : ''}
                                </span>
                                <div
                                  className={`flex h-12 w-14 items-center justify-center rounded-lg border font-mono text-sm font-extrabold tabular-nums ${
                                    isFront
                                      ? 'border-[#B78223] bg-[#E5B454] text-[#101214] shadow-[0_3px_0_#8A6118]'
                                      : 'border-[#343B48] bg-[#1E232B] text-[#F3F2EC] shadow-[0_2px_0_#0A0C0F]'
                                  }`}
                                >
                                  {val}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 6. LINKED LIST REVERSAL STAGE */}
              {activeModule === 'linked-list' && (
                <div className="flex flex-1 flex-col justify-center">
                  <div className="flex flex-wrap items-center justify-center gap-2 py-8">
                    <span className="font-mono text-xs font-bold text-[#7A8493]">null</span>
                    {currentListStep.values.map((val, idx) => {
                      const isPrev = currentListStep.prevIdx === idx;
                      const isCurr = currentListStep.currIdx === idx;
                      const isNext = currentListStep.nextIdx === idx;
                      const isReversed = currentListStep.reversedEdges.includes(idx);

                      const ptrs: string[] = [];
                      if (isPrev) ptrs.push('prev');
                      if (isCurr) ptrs.push('curr');
                      if (isNext) ptrs.push('next');

                      return (
                        <React.Fragment key={idx}>
                          {idx === 0 ? (
                            isReversed ? (
                              <ArrowLeft className="h-4 w-4 text-[#22C58B]" />
                            ) : (
                              <span className="w-2" />
                            )
                          ) : (
                            <span className="inline-flex items-center px-1">
                              {isReversed ? (
                                <ArrowLeft className="h-5 w-5 text-[#22C58B]" />
                              ) : (
                                <ArrowRight className="h-5 w-5 text-[#7A8493]" />
                              )}
                            </span>
                          )}

                          <div className="flex flex-col items-center gap-1.5">
                            <span className="h-4 font-mono text-[11px] font-extrabold text-[#E5B454]">
                              {ptrs.join(' / ')}
                            </span>
                            <div
                              className={`flex h-14 w-20 items-center justify-between rounded-xl border px-3 font-mono text-sm font-extrabold tabular-nums transition-all ${
                                isCurr
                                  ? 'border-[#E03A16] bg-[#FF542E] text-white shadow-[0_3px_0_#9E240A]'
                                  : isPrev
                                    ? 'border-[#159E6D] bg-[#22C58B] text-[#071A13] shadow-[0_3px_0_#0B6B49]'
                                    : isNext
                                      ? 'border-[#B78223] bg-[#E5B454] text-[#101214] shadow-[0_3px_0_#8A6118]'
                                      : 'border-[#38404E] bg-[#1E232B] text-[#F3F2EC] shadow-[0_3px_0_#0A0C0F]'
                              }`}
                            >
                              <span>{val}</span>
                              <span className="h-2 w-2 rounded-full bg-current opacity-50" />
                            </div>
                            <span className="font-mono text-[10px] font-semibold text-[#7A8493]">
                              node[{idx}]
                            </span>
                          </div>
                        </React.Fragment>
                      );
                    })}
                    <ArrowRight
                      className={`h-4 w-4 ${
                        currentListStep.reversedEdges.includes(currentListStep.values.length - 1)
                          ? 'text-[#3A4250] opacity-40'
                          : 'text-[#7A8493]'
                      }`}
                    />
                    <span className="font-mono text-xs font-bold text-[#7A8493]">null</span>
                  </div>
                </div>
              )}

              {/* Live Step Narrative Banner */}
              <div className="mt-4 rounded-xl border border-[#2A3039] bg-[#16191E] px-4 py-3 text-xs leading-relaxed text-[#D9DCE1]">
                <span className="font-extrabold text-[#E5B454]">{currentStateLabel}: </span>
                {currentNote}
              </div>
            </div>

            {/* Playback Transport Controls */}
            {activeModule !== 'stack-queue' && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#262C36] pt-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Reset visualization"
                    onClick={resetPlayback}
                    className="btn-3d-obsidian inline-flex h-10 w-10 items-center justify-center rounded-lg"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Step backward"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIndex((prev) => Math.max(0, prev - 1));
                    }}
                    disabled={safeStepIndex <= 0}
                    className="btn-3d-obsidian inline-flex h-10 w-10 items-center justify-center rounded-lg disabled:opacity-40"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (safeStepIndex >= totalSteps - 1) {
                        setStepIndex(0);
                        setIsPlaying(true);
                      } else {
                        setIsPlaying((p) => !p);
                      }
                    }}
                    className="btn-3d-vermilion inline-flex h-10 items-center gap-2 rounded-lg px-5 text-xs whitespace-nowrap"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-4 w-4 fill-current" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 fill-current" />
                        {safeStepIndex >= totalSteps - 1 ? 'Replay' : 'Play'}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    aria-label="Step forward"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepIndex((prev) => Math.min(totalSteps - 1, prev + 1));
                    }}
                    disabled={safeStepIndex >= totalSteps - 1}
                    className="btn-3d-obsidian inline-flex h-10 w-10 items-center justify-center rounded-lg disabled:opacity-40"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <label
                    htmlFor="dsa-speed-slider"
                    className="font-mono text-xs font-bold text-[#F3F2EC] tabular-nums whitespace-nowrap"
                  >
                    Speed: {speed.toFixed(1)}x
                  </label>
                  <input
                    id="dsa-speed-slider"
                    type="range"
                    min={0.5}
                    max={3}
                    step={0.5}
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    className="w-28 accent-[#FF542E]"
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT: CONCEPT DECK, COMPLEXITY & SYNCHRONIZED CODE TRACE (4 cols) */}
        <aside className="flex flex-col gap-5 lg:col-span-4">
          {/* Synchronized C++ / JS Execution Trace inside crisp Dark Screen Bezel */}
          <div className="card-3d rounded-2xl p-5">
            <div className="flex items-center justify-between gap-3 border-b border-[#262C36] pb-3.5">
              <h3 className="text-sm font-bold text-[#F3F2EC]">Live Code Trace</h3>
              <div
                role="tablist"
                aria-label="Code trace language"
                className="tray-3d inline-flex rounded-lg p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={codeLang === 'cpp'}
                  onClick={() => setCodeLang('cpp')}
                  className={`rounded-md px-2.5 py-1 text-xs font-bold transition-all ${
                    codeLang === 'cpp'
                      ? 'bg-[#FF542E] text-white shadow-[0_2px_0_#9E240A]'
                      : 'text-[#99A1AC] hover:text-[#F3F2EC]'
                  }`}
                >
                  C++
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={codeLang === 'javascript'}
                  onClick={() => setCodeLang('javascript')}
                  className={`rounded-md px-2.5 py-1 text-xs font-bold transition-all ${
                    codeLang === 'javascript'
                      ? 'bg-[#E5B454] text-[#101214] shadow-[0_2px_0_#8A6118]'
                      : 'text-[#99A1AC] hover:text-[#F3F2EC]'
                  }`}
                >
                  JS
                </button>
              </div>
            </div>

            <div className="screen-3d-dark mt-3 overflow-x-auto rounded-xl p-3 font-mono text-[11px] leading-6">
              {codeLines.map((line, idx) => {
                const highlighted = idx === activeLine;
                return (
                  <div
                    key={idx}
                    className={`flex gap-3 rounded-md px-2 transition-colors ${
                      highlighted ? 'bg-[#FF542E]/25 font-semibold text-[#F3F2EC]' : 'text-[#8D96A3]'
                    }`}
                  >
                    <span className="w-4 select-none text-right text-[#565F6C] tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="whitespace-pre">{line}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Complexity & Intuition Card */}
          <div className="card-3d rounded-2xl p-5">
            <h3 className="text-sm font-bold text-[#F3F2EC]">Complexity &amp; Intuition</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#99A1AC]">{activeMeta.summary}</p>

            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#262C36] pt-4 text-xs">
              <div className="tray-3d rounded-lg p-2.5">
                <dt className="text-[11px] font-medium text-[#8D96A3]">Best Time</dt>
                <dd className="mt-0.5 font-mono font-extrabold text-[#22C58B] tabular-nums">
                  {activeMeta.timeBest}
                </dd>
              </div>
              <div className="tray-3d rounded-lg p-2.5">
                <dt className="text-[11px] font-medium text-[#8D96A3]">Average Time</dt>
                <dd className="mt-0.5 font-mono font-extrabold text-[#E5B454] tabular-nums">
                  {activeMeta.timeAvg}
                </dd>
              </div>
              <div className="tray-3d rounded-lg p-2.5">
                <dt className="text-[11px] font-medium text-[#8D96A3]">Worst Time</dt>
                <dd className="mt-0.5 font-mono font-extrabold text-[#FF542E] tabular-nums">
                  {activeMeta.timeWorst}
                </dd>
              </div>
              <div className="tray-3d rounded-lg p-2.5">
                <dt className="text-[11px] font-medium text-[#8D96A3]">Auxiliary Space</dt>
                <dd className="mt-0.5 font-mono font-extrabold text-[#F3F2EC] tabular-nums">
                  {activeMeta.space}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
};
