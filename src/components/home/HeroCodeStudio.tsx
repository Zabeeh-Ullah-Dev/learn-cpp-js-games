import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import {
  BST_META,
  SORTING_META,
  buildBst,
  generateBstTraversalSteps,
  generateSortingSteps,
  layoutBstNodes,
  type BstStep,
  type SortStep,
} from '../../dsa/visualizers';
import {
  DIJKSTRA_META,
  WEIGHTED_GRAPH_EDGES,
  WEIGHTED_GRAPH_NODES,
  generateDijkstraSteps,
  type DijkstraStep,
} from '../../dsa/advancedVisualizers';

type HeroDemoId = 'quick' | 'bst' | 'dijkstra';

const HERO_TABS: { id: HeroDemoId; label: string; algoQuery: string; time: string; space: string }[] = [
  { id: 'quick', label: 'Quick Sort', algoQuery: 'quick', time: 'O(n log n)', space: 'O(log n)' },
  { id: 'bst', label: 'Binary Tree', algoQuery: 'bst', time: 'O(n)', space: 'O(h)' },
  { id: 'dijkstra', label: 'Shortest Path', algoQuery: 'dijkstra', time: 'O((V+E) log V)', space: 'O(V)' },
];

const HERO_SORT_INPUT = [44, 19, 68, 27, 56, 13, 39];
const HERO_BST_INPUT = [50, 30, 70, 20, 40, 60, 80];

export const HeroCodeStudio: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [activeTab, setActiveTab] = useState<HeroDemoId>('quick');
  const [lang, setLang] = useState<'js' | 'cpp'>('js');
  const [playing, setPlaying] = useState(false);

  const bstRoot = useMemo(() => buildBst(HERO_BST_INPUT), []);
  const bstNodes = useMemo(() => layoutBstNodes(bstRoot), [bstRoot]);
  const bstById = useMemo(() => new Map(bstNodes.map((n) => [n.id, n])), [bstNodes]);

  const demoData = useMemo(() => {
    const quickSteps = generateSortingSteps('quick', HERO_SORT_INPUT);
    const bstSteps = generateBstTraversalSteps(bstRoot, 'inorder');
    const dijkstraSteps = generateDijkstraSteps('A');
    return {
      quick: {
        steps: quickSteps,
        defaultStep: Math.min(5, quickSteps.length - 1),
        jsLines: SORTING_META.quick.jsLines.slice(0, 7),
        cppLines: SORTING_META.quick.cppLines.slice(0, 7),
      },
      bst: {
        steps: bstSteps,
        defaultStep: Math.min(3, bstSteps.length - 1),
        jsLines: BST_META.jsLines.slice(0, 7),
        cppLines: BST_META.cppLines.slice(0, 7),
      },
      dijkstra: {
        steps: dijkstraSteps,
        defaultStep: Math.min(6, dijkstraSteps.length - 1),
        jsLines: DIJKSTRA_META.jsLines.slice(0, 7),
        cppLines: DIJKSTRA_META.cppLines.slice(0, 7),
      },
    };
  }, [bstRoot]);

  const [stepIdx, setStepIdx] = useState<number>(demoData.quick.defaultStep);

  const currentDemo = demoData[activeTab];
  const currentTabMeta = HERO_TABS.find((t) => t.id === activeTab) ?? HERO_TABS[0];
  const safeIdx = Math.min(stepIdx, currentDemo.steps.length - 1);
  const currentStep = currentDemo.steps[safeIdx] ?? currentDemo.steps[0];
  const codeLines = lang === 'js' ? currentDemo.jsLines : currentDemo.cppLines;
  const activeLine = Math.min(
    codeLines.length - 1,
    Math.max(0, typeof currentStep?.activeLine === 'number' ? currentStep.activeLine : 0)
  );

  // Switch tab cleanly to a meaningful mid-algorithm showcase frame
  const handleSelectTab = (tab: HeroDemoId) => {
    setPlaying(false);
    setActiveTab(tab);
    setStepIdx(demoData[tab].defaultStep);
  };

  // Gentle auto-play only when user clicks Play
  useEffect(() => {
    if (!playing || prefersReduced) return;
    const id = window.setTimeout(() => {
      setStepIdx((prev) => (prev + 1) % currentDemo.steps.length);
    }, 1100);
    return () => window.clearTimeout(id);
  }, [playing, prefersReduced, stepIdx, currentDemo.steps.length]);

  return (
    <div
      data-testid="hero-code-studio"
      className="relative"
    >
      {/* Subtle ambient glow behind studio frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-3xl opacity-70 blur-2xl"
        style={{
          background:
            'radial-gradient(60% 50% at 50% 30%, rgba(56, 189, 248, 0.14), rgba(37, 99, 235, 0.08) 55%, transparent 80%)',
        }}
      />

      <div className="relative cv-surface-elevated rounded-2xl overflow-hidden flex flex-col">
        {/* Studio Window Header */}
        <div className="px-4 py-3 bg-[#090D16]/90 border-b border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
          {/* Interactive Algorithm Tabs */}
          <div
            role="tablist"
            aria-label="Interactive algorithm preview"
            className="flex items-center gap-1 p-0.5 rounded-lg bg-white/[0.03] border border-white/[0.06]"
          >
            {HERO_TABS.map((tab) => {
              const selected = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-testid={`hero-tab-${tab.id}`}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-white/[0.09] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Language Toggle + Step Controls */}
          <div className="flex items-center gap-1.5">
            <div className="flex items-center rounded-md bg-white/[0.03] border border-white/[0.07] p-0.5 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => setLang('js')}
                className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  lang === 'js' ? 'bg-sky-500/20 text-sky-300 font-semibold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                JS
              </button>
              <button
                type="button"
                onClick={() => setLang('cpp')}
                className={`px-2 py-0.5 rounded cursor-pointer transition-colors ${
                  lang === 'cpp' ? 'bg-blue-500/20 text-blue-300 font-semibold' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                C++
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause preview' : 'Play preview'}
              data-testid="hero-preview-play"
              className="p-1.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-slate-300 hover:text-white hover:border-sky-400/40 transition-colors cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIdx((prev) => (prev + 1) % currentDemo.steps.length);
              }}
              aria-label="Next preview step"
              data-testid="hero-preview-step"
              className="p-1.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-slate-300 hover:text-white hover:border-sky-400/40 transition-colors cursor-pointer"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIdx(0);
              }}
              aria-label="Reset preview"
              className="p-1.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Visual Execution Stage */}
        <div className="p-4 space-y-3.5">
          <div className="cv-stage-canvas rounded-xl p-4 h-[215px] flex flex-col justify-between overflow-hidden">
            {/* Step status line */}
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
              <span className="text-sky-300 truncate">{currentStep?.note}</span>
              <span className="text-slate-500 tabular-nums shrink-0">
                {safeIdx + 1}/{currentDemo.steps.length}
              </span>
            </div>

            {/* 1) QUICK SORT VISUAL */}
            {activeTab === 'quick' && (() => {
              const s = currentStep as SortStep;
              const maxVal = Math.max(...s.array, 1);
              return (
                <div className="flex-1 flex items-end justify-center gap-2.5 pt-4 pb-1 px-1">
                  {s.array.map((val, idx) => {
                    const isSwapping = s.swapping.includes(idx);
                    const isComparing = s.comparing.includes(idx);
                    const isPivot = s.pivot === idx;
                    const isSorted = s.sorted.includes(idx);
                    const pct = Math.max(20, Math.round((val / maxVal) * 100));

                    const barClasses = isSwapping
                      ? 'from-rose-400 to-rose-600/80 border-rose-300/60 shadow-[0_0_16px_rgba(244,63,94,0.3)]'
                      : isComparing
                        ? 'from-amber-300 to-amber-500/85 border-amber-200/70 shadow-[0_0_16px_rgba(245,158,11,0.28)]'
                        : isPivot
                          ? 'from-cyan-300 to-sky-500/85 border-cyan-200/70 shadow-[0_0_16px_rgba(56,189,248,0.32)]'
                          : isSorted
                            ? 'from-emerald-400/90 to-emerald-600/75 border-emerald-300/50'
                            : 'from-slate-600/80 to-slate-800/90 border-white/[0.12]';

                    return (
                      <motion.div
                        key={`${idx}-${s.array.length}`}
                        layout
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        className="flex-1 max-w-[54px] h-full flex flex-col items-center justify-end gap-1.5"
                      >
                        <span className="font-mono text-[11px] font-semibold text-slate-200 tabular-nums">
                          {val}
                        </span>
                        <div
                          style={{ height: `${pct}%` }}
                          className={`w-full rounded-t-md bg-gradient-to-b border transition-all duration-200 ${barClasses}`}
                        />
                        <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                          {isPivot ? 'piv' : `[${idx}]`}
                        </span>
                      </motion.div>
                    );
                  })}
                </div>
              );
            })()}

            {/* 2) BINARY SEARCH TREE VISUAL */}
            {activeTab === 'bst' && (() => {
              const s = currentStep as BstStep;
              return (
                <div className="flex-1 flex items-center justify-center">
                  <svg viewBox="40 16 520 230" className="w-full h-[160px]">
                    <defs>
                      <filter id="hero-node-glow" x="-40%" y="-40%" width="180%" height="180%">
                        <feGaussianBlur stdDeviation="4" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>
                    {bstNodes.map((n) => {
                      if (n.parentId === null) return null;
                      const p = bstById.get(n.parentId);
                      if (!p) return null;
                      const active = s.pathIds.includes(n.id) && s.pathIds.includes(p.id);
                      return (
                        <line
                          key={`e-${n.id}`}
                          x1={p.x}
                          y1={p.y}
                          x2={n.x}
                          y2={n.y}
                          stroke={active ? '#38BDF8' : 'rgba(148,163,184,0.22)'}
                          strokeWidth={active ? 2.5 : 1.5}
                        />
                      );
                    })}
                    {bstNodes.map((n) => {
                      const isActive = s.activeNodeId === n.id;
                      const isVisited = s.visitedIds.includes(n.id);
                      return (
                        <g key={n.id} filter={isActive ? 'url(#hero-node-glow)' : undefined}>
                          <circle
                            cx={n.x}
                            cy={n.y}
                            r={19}
                            fill={isActive ? '#0EA5E9' : isVisited ? '#1E3A5F' : '#111827'}
                            stroke={isActive ? '#BAE6FD' : isVisited ? '#38BDF8' : 'rgba(148,163,184,0.3)'}
                            strokeWidth={isActive ? 2.4 : 1.6}
                          />
                          <text
                            x={n.x}
                            y={n.y + 4}
                            textAnchor="middle"
                            className="font-mono text-[12px] font-bold fill-slate-100"
                          >
                            {n.value}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              );
            })()}

            {/* 3) DIJKSTRA SHORTEST PATH VISUAL */}
            {activeTab === 'dijkstra' && (() => {
              const s = currentStep as DijkstraStep;
              const byId = new Map(WEIGHTED_GRAPH_NODES.map((n) => [n.id, n]));
              return (
                <div className="flex-1 flex items-center justify-center">
                  <svg viewBox="35 28 510 245" className="w-full h-[160px]">
                    {WEIGHTED_GRAPH_EDGES.map((e) => {
                      const a = byId.get(e.from)!;
                      const b = byId.get(e.to)!;
                      const isAct =
                        s.activeEdge &&
                        ((s.activeEdge[0] === e.from && s.activeEdge[1] === e.to) ||
                          (s.activeEdge[1] === e.from && s.activeEdge[0] === e.to));
                      const isTree = s.previous[e.to] === e.from || s.previous[e.from] === e.to;
                      const mx = (a.x + b.x) / 2;
                      const my = (a.y + b.y) / 2;
                      return (
                        <g key={`${e.from}-${e.to}`}>
                          <line
                            x1={a.x}
                            y1={a.y}
                            x2={b.x}
                            y2={b.y}
                            stroke={isAct ? '#F59E0B' : isTree ? '#38BDF8' : 'rgba(148,163,184,0.22)'}
                            strokeWidth={isAct ? 3 : isTree ? 2.2 : 1.4}
                          />
                          <rect
                            x={mx - 11}
                            y={my - 9}
                            width={22}
                            height={18}
                            rx={4}
                            fill="#090E18"
                            stroke={isAct ? '#F59E0B' : 'rgba(148,163,184,0.25)'}
                          />
                          <text
                            x={mx}
                            y={my + 4}
                            textAnchor="middle"
                            className="font-mono text-[10px] font-bold fill-slate-200"
                          >
                            {e.weight}
                          </text>
                        </g>
                      );
                    })}
                    {WEIGHTED_GRAPH_NODES.map((n) => {
                      const isCur = s.current === n.id;
                      const isSettled = s.settled.includes(n.id);
                      const isRelaxed = s.relaxedNode === n.id;
                      const dist = s.distances[n.id];
                      return (
                        <g key={n.id}>
                          <circle
                            cx={n.x}
                            cy={n.y}
                            r={21}
                            fill={
                              isCur
                                ? '#D97706'
                                : isRelaxed
                                  ? '#0284C7'
                                  : isSettled
                                    ? '#059669'
                                    : '#111827'
                            }
                            stroke={
                              isCur
                                ? '#FDE68A'
                                : isRelaxed
                                  ? '#7DD3FC'
                                  : isSettled
                                    ? '#6EE7B7'
                                    : 'rgba(148,163,184,0.32)'
                            }
                            strokeWidth={2}
                          />
                          <text
                            x={n.x}
                            y={n.y + 1}
                            textAnchor="middle"
                            className="font-mono text-[11px] font-bold fill-white"
                          >
                            {n.id}
                          </text>
                          <text
                            x={n.x}
                            y={n.y + 13}
                            textAnchor="middle"
                            className="font-mono text-[9px] fill-slate-200"
                          >
                            {dist === Infinity ? '∞' : dist}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              );
            })()}
          </div>

          {/* Synchronized Code Trace Panel */}
          <div className="rounded-xl bg-[#070B13] border border-white/[0.06] py-2.5 px-2 font-mono text-[11.5px] leading-relaxed overflow-x-auto">
            {codeLines.map((line, i) => {
              const isHighlighted = i === activeLine;
              return (
                <div
                  key={i}
                  className={`flex items-center gap-3 px-2.5 py-0.5 rounded-md transition-colors ${
                    isHighlighted
                      ? 'bg-sky-500/[0.13] text-white border-y border-sky-400/20'
                      : 'text-slate-400 border-y border-transparent'
                  }`}
                >
                  <span className="w-4 text-right text-[10px] text-slate-600 select-none tabular-nums">
                    {i + 1}
                  </span>
                  <pre className="whitespace-pre font-mono">{line}</pre>
                </div>
              );
            })}
          </div>
        </div>

        {/* Studio Footer Bar */}
        <div className="px-4 py-2.5 bg-[#080C14]/90 border-t border-white/[0.07] flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
            <span>
              Time <span className="text-slate-200">{currentTabMeta.time}</span>
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span>
              Space <span className="text-slate-200">{currentTabMeta.space}</span>
            </span>
          </div>

          <Link
            to={`/visualizer?algo=${currentTabMeta.algoQuery}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap"
          >
            <span>Open full visualizer</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default HeroCodeStudio;
