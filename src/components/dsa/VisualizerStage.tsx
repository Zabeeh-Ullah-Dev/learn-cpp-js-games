import React from 'react';
import { motion } from 'framer-motion';
import { Crown } from 'lucide-react';
import {
  SAMPLE_GRAPH_EDGES,
  SAMPLE_GRAPH_NODES,
  layoutBstNodes,
  type BinarySearchStep,
  type BstNode,
  type BstStep,
  type GraphStep,
  type LinkedListStep,
  type SortStep,
} from '../../dsa/visualizers';
import {
  WEIGHTED_GRAPH_EDGES,
  WEIGHTED_GRAPH_NODES,
  type DijkstraStep,
  type KnapsackDpStep,
  type NQueensStep,
  type QueueStep,
  type StackStep,
} from '../../dsa/advancedVisualizers';

export type VisualizerAlgoId =
  | 'bubble'
  | 'selection'
  | 'insertion'
  | 'merge'
  | 'quick'
  | 'heap'
  | 'binary-search'
  | 'linked-list'
  | 'stack-parens'
  | 'queue-fifo'
  | 'bst'
  | 'bfs'
  | 'dfs'
  | 'dijkstra'
  | 'knapsack'
  | 'n-queens';

interface VisualizerStageProps {
  algoId: VisualizerAlgoId;
  step: unknown;
  bstRoot: BstNode | null;
}

export const VisualizerStage: React.FC<VisualizerStageProps> = ({ algoId, step, bstRoot }) => {
  // 1) SORTING ALGORITHMS (Bubble, Selection, Insertion, Merge, Quick, Heap)
  if (
    algoId === 'bubble' ||
    algoId === 'selection' ||
    algoId === 'insertion' ||
    algoId === 'merge' ||
    algoId === 'quick' ||
    algoId === 'heap'
  ) {
    const s = step as SortStep;
    const maxVal = Math.max(...s.array, 1);

    return (
      <div data-testid="visualizer-2d-stage" className="space-y-4">
        <div className="cv-stage-canvas h-72 sm:h-80 px-4 pt-8 pb-3 rounded-xl flex items-end justify-center gap-2.5 sm:gap-3.5">
          {s.array.map((val, idx) => {
            const isSwapping = s.swapping.includes(idx);
            const isComparing = s.comparing.includes(idx);
            const isSorted = s.sorted.includes(idx);
            const isPivot = s.pivot === idx;
            const heightPct = Math.max(14, Math.round((val / maxVal) * 100));

            let barStyle =
              'bg-gradient-to-b from-slate-600/80 to-slate-800/95 border-white/[0.12]';
            let labelColor = 'text-slate-300';
            if (isSwapping) {
              barStyle =
                'bg-gradient-to-b from-rose-400 to-rose-600/85 border-rose-300/70 shadow-[0_0_20px_rgba(244,63,94,0.3)]';
              labelColor = 'text-rose-200';
            } else if (isComparing) {
              barStyle =
                'bg-gradient-to-b from-amber-300 to-amber-500/85 border-amber-200/75 shadow-[0_0_20px_rgba(245,158,11,0.28)]';
              labelColor = 'text-amber-200';
            } else if (isPivot) {
              barStyle =
                'bg-gradient-to-b from-sky-300 to-blue-600/90 border-sky-200/75 shadow-[0_0_20px_rgba(56,189,248,0.32)]';
              labelColor = 'text-sky-200';
            } else if (isSorted) {
              barStyle =
                'bg-gradient-to-b from-emerald-400/90 to-emerald-600/80 border-emerald-300/60 shadow-[0_0_16px_rgba(16,185,129,0.22)]';
              labelColor = 'text-emerald-200';
            }

            return (
              <motion.div
                key={`${idx}-${s.array.length}`}
                layout
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="flex-1 max-w-[66px] h-full flex flex-col items-center justify-end gap-2"
              >
                <span className={`font-mono text-xs tabular-nums font-semibold ${labelColor}`}>
                  {val}
                </span>
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`relative w-full rounded-t-lg border transition-all duration-200 overflow-hidden ${barStyle}`}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] bg-white/35"
                  />
                </div>
                <span className="font-mono text-[10px] text-slate-500 tabular-nums">[{idx}]</span>
              </motion.div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-5 text-[11px] font-mono text-slate-400 px-1">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-400" /> Comparing
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" /> Swapping
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-sky-400" /> Pivot / Key
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-400" /> Sorted
          </span>
        </div>
      </div>
    );
  }

  // 2) BINARY SEARCH
  if (algoId === 'binary-search') {
    const s = step as BinarySearchStep;
    return (
      <div data-testid="visualizer-2d-stage" className="space-y-4">
        <div className="cv-stage-canvas min-h-64 p-6 rounded-xl flex flex-wrap items-center justify-center gap-3">
          {s.array.map((val, idx) => {
            const inWindow = idx >= s.low && idx <= s.high;
            const isMid = s.mid === idx;
            const isFound = s.foundIndex === idx;
            return (
              <div key={idx} className="flex flex-col items-center gap-2">
                <div className="h-4 font-mono text-[10px] font-semibold flex items-center gap-1">
                  {idx === s.low && <span className="text-sky-400">L</span>}
                  {isMid && <span className="text-amber-300">M</span>}
                  {idx === s.high && <span className="text-indigo-400">H</span>}
                </div>
                <div
                  className={`w-13 h-13 rounded-xl border font-mono text-sm font-bold flex items-center justify-center tabular-nums transition-all duration-200 ${
                    isFound
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 scale-105 shadow-[0_0_20px_rgba(16,185,129,0.28)]'
                      : isMid
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200 scale-105 shadow-[0_0_20px_rgba(245,158,11,0.25)]'
                        : inWindow
                          ? 'bg-gradient-to-b from-[#172235] to-[#0F1624] border-sky-400/30 text-slate-100'
                          : 'bg-[#090D16]/70 border-white/[0.05] text-slate-600 opacity-40'
                  }`}
                >
                  {val}
                </div>
                <span className="font-mono text-[10px] text-slate-500">[{idx}]</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 3) LINKED LIST REVERSAL
  if (algoId === 'linked-list') {
    const s = step as LinkedListStep;
    return (
      <div
        data-testid="visualizer-2d-stage"
        className="cv-stage-canvas p-6 rounded-xl overflow-x-auto"
      >
        <div className="min-w-[480px] py-8 flex items-center justify-center gap-2">
          <div className="px-2.5 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] font-mono text-[11px] text-slate-500">
            null
          </div>
          {s.values.map((val, idx) => {
            const isPrev = s.prevIdx === idx;
            const isCurr = s.currIdx === idx;
            const isNext = s.nextIdx === idx;
            const isReversed = s.reversedEdges.includes(idx);

            return (
              <React.Fragment key={idx}>
                <span
                  className={`font-mono text-base font-bold px-1 transition-colors ${
                    isReversed ? 'text-emerald-400' : 'text-sky-400/55'
                  }`}
                >
                  {isReversed ? '←' : idx === 0 ? '·' : '→'}
                </span>
                <div className="flex flex-col items-center gap-2">
                  <div className="h-4 font-mono text-[10px] font-semibold flex gap-1.5">
                    {isPrev && <span className="text-emerald-400">prev</span>}
                    {isCurr && <span className="text-amber-300">curr</span>}
                    {isNext && <span className="text-sky-400">next</span>}
                  </div>
                  <div
                    className={`rounded-xl border font-mono text-sm font-bold flex items-center overflow-hidden transition-all duration-200 ${
                      isCurr
                        ? 'bg-amber-500/18 border-amber-400 text-amber-200 shadow-[0_0_18px_rgba(245,158,11,0.24)] scale-105'
                        : isPrev
                          ? 'bg-emerald-500/15 border-emerald-400/75 text-emerald-200'
                          : isNext
                            ? 'bg-sky-500/15 border-sky-400/75 text-sky-200'
                            : 'bg-gradient-to-b from-[#162133] to-[#0E1522] border-white/[0.1] text-slate-100'
                    }`}
                  >
                    <span className="px-3.5 py-2.5 tabular-nums">{val}</span>
                    <span className="px-2 py-2.5 border-l border-white/[0.08] text-[10px] text-slate-500">
                      ptr
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-500">node {idx}</span>
                </div>
              </React.Fragment>
            );
          })}
          <span className="font-mono text-base text-slate-600 px-1">→</span>
          <div className="px-2.5 py-1.5 rounded-lg border border-white/[0.08] bg-white/[0.02] font-mono text-[11px] text-slate-500">
            null
          </div>
        </div>
      </div>
    );
  }

  // 4) STACK: BALANCED PARENTHESES
  if (algoId === 'stack-parens') {
    const s = step as StackStep;
    return (
      <div
        data-testid="visualizer-2d-stage"
        className="cv-stage-canvas grid grid-cols-1 md:grid-cols-12 gap-5 p-5 rounded-xl"
      >
        <div className="md:col-span-7 space-y-3">
          <div className="font-mono text-xs text-slate-400">Input Token Stream</div>
          <div className="flex flex-wrap gap-2">
            {s.expression.split('').map((ch, idx) => {
              const isCur = idx === s.index;
              const isPast = idx < s.index;
              return (
                <div
                  key={idx}
                  className={`w-11 h-12 rounded-lg border font-mono text-base font-bold flex items-center justify-center transition-all ${
                    isCur
                      ? s.valid === false
                        ? 'bg-rose-500/20 border-rose-400 text-rose-200 scale-105 shadow-[0_0_16px_rgba(244,63,94,0.28)]'
                        : 'bg-amber-500/20 border-amber-400 text-amber-200 scale-105 shadow-[0_0_16px_rgba(245,158,11,0.25)]'
                      : isPast
                        ? 'bg-emerald-500/12 border-emerald-500/35 text-emerald-300'
                        : 'bg-white/[0.03] border-white/[0.09] text-slate-300'
                  }`}
                >
                  {ch}
                </div>
              );
            })}
          </div>
        </div>

        <div className="md:col-span-5 space-y-2.5">
          <div className="font-mono text-xs text-sky-400">LIFO Stack (Top ↑)</div>
          <div className="min-h-48 p-3 rounded-xl bg-[#0A101B]/90 border border-white/[0.08] flex flex-col-reverse justify-start gap-2">
            {s.stack.length === 0 ? (
              <div className="text-center text-xs font-mono text-slate-500 py-10">
                [ empty stack ]
              </div>
            ) : (
              s.stack.map((sym, i) => {
                const isTop = i === s.stack.length - 1;
                return (
                  <motion.div
                    key={`${i}-${sym}`}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`px-3.5 py-2 rounded-lg border font-mono text-sm font-bold flex items-center justify-between ${
                      isTop
                        ? 'bg-sky-500/18 border-sky-400/70 text-sky-200 shadow-[0_0_14px_rgba(56,189,248,0.2)]'
                        : 'bg-white/[0.04] border-white/[0.09] text-slate-300'
                    }`}
                  >
                    <span>&apos;{sym}&apos;</span>
                    <span className="text-[10px] text-slate-400">{isTop ? 'TOP' : `idx ${i}`}</span>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  }

  // 4B) QUEUE (FIFO OPERATIONS)
  if (algoId === 'queue-fifo') {
    const s = step as QueueStep;
    return (
      <div
        data-testid="visualizer-2d-stage"
        className="cv-stage-canvas space-y-4 p-5 rounded-xl"
      >
        <div className="flex items-center justify-between font-mono text-xs">
          <span className="text-emerald-400">← FRONT (Dequeue)</span>
          <span className="text-sky-400">REAR (Enqueue) ←</span>
        </div>
        <div className="min-h-32 p-4 rounded-xl bg-[#0A101B]/90 border border-white/[0.08] flex items-center justify-center gap-3 overflow-x-auto">
          {s.queue.length === 0 ? (
            <span className="font-mono text-xs text-slate-500">[ empty FIFO queue ]</span>
          ) : (
            s.queue.map((val, idx) => {
              const isFront = idx === 0;
              const isRear = idx === s.queue.length - 1;
              return (
                <motion.div
                  layout
                  key={`${idx}-${val}`}
                  className={`w-15 h-15 rounded-xl border font-mono text-sm font-bold flex flex-col items-center justify-center shrink-0 transition-all ${
                    isFront
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200 shadow-[0_0_16px_rgba(16,185,129,0.22)]'
                      : isRear && s.operation === 'enqueue'
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200 shadow-[0_0_16px_rgba(56,189,248,0.22)]'
                        : 'bg-gradient-to-b from-[#162133] to-[#0E1522] border-white/[0.1] text-slate-200'
                  }`}
                >
                  <span className="tabular-nums">{val}</span>
                  <span className="text-[9px] text-slate-400 mt-0.5">
                    {isFront ? 'FRONT' : isRear ? 'REAR' : `#${idx}`}
                  </span>
                </motion.div>
              );
            })
          )}
        </div>
        <div className="px-3.5 py-2 rounded-lg cv-inset font-mono text-xs text-emerald-300">
          Dequeued Output: [{s.dequeued.join(' → ')}]
        </div>
      </div>
    );
  }

  // 5) BINARY SEARCH TREE
  if (algoId === 'bst') {
    const s = step as BstStep;
    const nodes = layoutBstNodes(bstRoot);
    const byId = new Map(nodes.map((n) => [n.id, n]));

    return (
      <div data-testid="visualizer-2d-stage" className="space-y-3">
        <div className="cv-stage-canvas rounded-xl p-4 overflow-x-auto">
          <svg viewBox="0 0 600 285" className="w-full h-72 min-w-[440px]">
            <defs>
              <filter id="bst-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {nodes.map((node) => {
              if (node.parentId === null) return null;
              const parent = byId.get(node.parentId);
              if (!parent) return null;
              const active = s.pathIds.includes(node.id) && s.pathIds.includes(parent.id);
              return (
                <line
                  key={`edge-${node.id}`}
                  x1={parent.x}
                  y1={parent.y}
                  x2={node.x}
                  y2={node.y}
                  stroke={active ? '#38BDF8' : 'rgba(148,163,184,0.24)'}
                  strokeWidth={active ? 2.8 : 1.6}
                />
              );
            })}
            {nodes.map((node) => {
              const isFound = s.foundId === node.id;
              const isActive = s.activeNodeId === node.id;
              const isVisited = s.visitedIds.includes(node.id);
              const fill = isFound
                ? '#059669'
                : isActive
                  ? '#D97706'
                  : isVisited
                    ? '#1D4ED8'
                    : '#111827';
              const stroke = isFound
                ? '#6EE7B7'
                : isActive
                  ? '#FDE68A'
                  : isVisited
                    ? '#60A5FA'
                    : 'rgba(148,163,184,0.34)';
              return (
                <g key={node.id} filter={isActive || isFound ? 'url(#bst-glow)' : undefined}>
                  <circle cx={node.x} cy={node.y} r={21} fill={fill} stroke={stroke} strokeWidth={2.2} />
                  <text
                    x={node.x}
                    y={node.y + 4.5}
                    textAnchor="middle"
                    className="font-mono text-xs font-bold fill-white"
                  >
                    {node.value}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        {s.outputValues.length > 0 && (
          <div className="px-3.5 py-2.5 rounded-lg cv-inset font-mono text-xs text-sky-300">
            Output Sequence: [{s.outputValues.join(' → ')}]
          </div>
        )}
      </div>
    );
  }

  // 6) GRAPH BFS / DFS
  if (algoId === 'bfs' || algoId === 'dfs') {
    const s = step as GraphStep;
    const byId = new Map(SAMPLE_GRAPH_NODES.map((n) => [n.id, n]));
    return (
      <div data-testid="visualizer-2d-stage" className="space-y-3">
        <div className="cv-stage-canvas rounded-xl p-4 overflow-x-auto">
          <svg viewBox="0 0 580 300" className="w-full h-72 min-w-[440px]">
            <defs>
              <filter id="graph-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {SAMPLE_GRAPH_EDGES.map((e) => {
              const a = byId.get(e.from)!;
              const b = byId.get(e.to)!;
              const isAct =
                s.activeEdge &&
                ((s.activeEdge[0] === e.from && s.activeEdge[1] === e.to) ||
                  (s.activeEdge[1] === e.from && s.activeEdge[0] === e.to));
              return (
                <line
                  key={`${e.from}-${e.to}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={isAct ? '#38BDF8' : 'rgba(148,163,184,0.22)'}
                  strokeWidth={isAct ? 3.2 : 1.7}
                />
              );
            })}
            {SAMPLE_GRAPH_NODES.map((n) => {
              const isCur = s.current === n.id;
              const isVis = s.visited.includes(n.id);
              const inFrontier = s.frontier.includes(n.id);
              const fill = isCur
                ? '#D97706'
                : isVis
                  ? '#2563EB'
                  : inFrontier
                    ? '#0284C7'
                    : '#111827';
              const stroke = isCur
                ? '#FDE68A'
                : isVis
                  ? '#93C5FD'
                  : inFrontier
                    ? '#7DD3FC'
                    : 'rgba(148,163,184,0.34)';
              return (
                <g key={n.id} filter={isCur ? 'url(#graph-glow)' : undefined}>
                  <circle cx={n.x} cy={n.y} r={22} fill={fill} stroke={stroke} strokeWidth={2.2} />
                  <text
                    x={n.x}
                    y={n.y + 5}
                    textAnchor="middle"
                    className="font-mono text-sm font-bold fill-white"
                  >
                    {n.id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono text-xs">
          <div className="px-3.5 py-2.5 rounded-lg cv-inset text-sky-300">
            {algoId === 'bfs' ? 'Queue' : 'Stack'}: [{s.frontier.join(', ')}]
          </div>
          <div className="px-3.5 py-2.5 rounded-lg cv-inset text-emerald-300">
            Order: [{s.order.join(' → ')}]
          </div>
        </div>
      </div>
    );
  }

  // 7) DIJKSTRA WEIGHTED SHORTEST PATH
  if (algoId === 'dijkstra') {
    const s = step as DijkstraStep;
    const byId = new Map(WEIGHTED_GRAPH_NODES.map((n) => [n.id, n]));
    return (
      <div data-testid="visualizer-2d-stage" className="space-y-3">
        <div className="cv-stage-canvas rounded-xl p-4 overflow-x-auto">
          <svg viewBox="0 0 580 295" className="w-full h-68 min-w-[440px]">
            <defs>
              <filter id="dij-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="4.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {WEIGHTED_GRAPH_EDGES.map((e) => {
              const a = byId.get(e.from)!;
              const b = byId.get(e.to)!;
              const isAct =
                s.activeEdge &&
                ((s.activeEdge[0] === e.from && s.activeEdge[1] === e.to) ||
                  (s.activeEdge[1] === e.from && s.activeEdge[0] === e.to));
              const isTreeEdge =
                s.previous[e.to] === e.from || s.previous[e.from] === e.to;
              const mx = (a.x + b.x) / 2;
              const my = (a.y + b.y) / 2;
              return (
                <g key={`${e.from}-${e.to}`}>
                  <line
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={isAct ? '#F59E0B' : isTreeEdge ? '#38BDF8' : 'rgba(148,163,184,0.22)'}
                    strokeWidth={isAct ? 3.5 : isTreeEdge ? 2.5 : 1.6}
                  />
                  <rect
                    x={mx - 12}
                    y={my - 10}
                    width={24}
                    height={20}
                    rx={5}
                    fill="#0A0F1A"
                    stroke={isAct ? '#F59E0B' : 'rgba(148,163,184,0.26)'}
                  />
                  <text
                    x={mx}
                    y={my + 4}
                    textAnchor="middle"
                    className="font-mono text-[11px] font-bold fill-slate-200"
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
              const fill = isCur
                ? '#D97706'
                : isRelaxed
                  ? '#0284C7'
                  : isSettled
                    ? '#059669'
                    : '#111827';
              const stroke = isCur
                ? '#FDE68A'
                : isRelaxed
                  ? '#7DD3FC'
                  : isSettled
                    ? '#6EE7B7'
                    : 'rgba(148,163,184,0.34)';
              return (
                <g key={n.id} filter={isCur || isRelaxed ? 'url(#dij-glow)' : undefined}>
                  <circle cx={n.x} cy={n.y} r={24} fill={fill} stroke={stroke} strokeWidth={2.2} />
                  <text
                    x={n.x}
                    y={n.y + 1}
                    textAnchor="middle"
                    className="font-mono text-xs font-bold fill-white"
                  >
                    {n.id}
                  </text>
                  <text
                    x={n.x}
                    y={n.y + 14}
                    textAnchor="middle"
                    className="font-mono text-[10px] fill-slate-200"
                  >
                    {dist === Infinity ? '∞' : dist}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 font-mono text-xs">
          {WEIGHTED_GRAPH_NODES.map((n) => (
            <div
              key={n.id}
              className={`px-2.5 py-2 rounded-lg border text-center tabular-nums ${
                s.settled.includes(n.id)
                  ? 'bg-emerald-500/12 border-emerald-400/40 text-emerald-300'
                  : 'cv-inset text-slate-300'
              }`}
            >
              {n.id}: <strong>{s.distances[n.id] === Infinity ? '∞' : s.distances[n.id]}</strong>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 8) 0/1 KNAPSACK DP TABLE
  if (algoId === 'knapsack') {
    const s = step as KnapsackDpStep;
    const isSource = (r: number, c: number) =>
      s.sourceCells.some(([sr, sc]) => sr === r && sc === c);

    return (
      <div data-testid="visualizer-2d-stage" className="space-y-3">
        <div className="cv-stage-canvas rounded-xl p-4 overflow-x-auto">
          <table className="w-full text-center font-mono text-xs border-collapse">
            <thead>
              <tr className="text-slate-400">
                <th className="p-2 text-left border-b border-white/[0.08]">Item (wt, val)</th>
                {Array.from({ length: s.capacity + 1 }, (_, w) => (
                  <th key={w} className="p-2 border-b border-white/[0.08] tabular-nums">
                    W={w}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s.dp.map((row, i) => (
                <tr key={i} className="border-b border-white/[0.05]">
                  <td className="p-2 text-left text-slate-400 whitespace-nowrap">
                    {i === 0
                      ? 'Base (0)'
                      : `${s.items[i - 1].name} (${s.items[i - 1].weight}kg, $${s.items[i - 1].value})`}
                  </td>
                  {row.map((cell, w) => {
                    const active = s.activeCell?.[0] === i && s.activeCell?.[1] === w;
                    const src = isSource(i, w);
                    return (
                      <td
                        key={w}
                        className={`p-2 tabular-nums font-semibold rounded transition-colors ${
                          active
                            ? 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400'
                            : src
                              ? 'bg-sky-500/20 text-sky-200'
                              : cell > 0
                                ? 'text-slate-100'
                                : 'text-slate-600'
                        }`}
                      >
                        {cell}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-3.5 py-2.5 rounded-lg cv-inset font-mono text-xs text-sky-300">
          Transition: {s.decision}
        </div>
      </div>
    );
  }

  // 9) N-QUEENS BACKTRACKING BOARD
  const s = step as NQueensStep;
  return (
    <div
      data-testid="visualizer-2d-stage"
      className="cv-stage-canvas flex flex-col items-center justify-center gap-4 p-6 rounded-xl"
    >
      <div
        className="grid gap-1.5 p-2.5 rounded-xl bg-[#0B111E] border border-white/[0.09]"
        style={{ gridTemplateColumns: `repeat(${s.n}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: s.n }).map((_, r) =>
          Array.from({ length: s.n }).map((__, c) => {
            const hasQueen = s.queens[r] === c;
            const isTesting = s.testingCell?.[0] === r && s.testingCell?.[1] === c;
            const darkSquare = (r + c) % 2 === 1;
            let cellCls = darkSquare ? 'bg-[#101827]' : 'bg-[#192438]';
            if (isTesting && s.conflict) cellCls = 'bg-rose-500/30 ring-2 ring-rose-400';
            else if (isTesting) cellCls = 'bg-amber-500/25 ring-2 ring-amber-400';
            else if (hasQueen && s.solved) cellCls = 'bg-emerald-500/20 ring-1 ring-emerald-400';
            else if (hasQueen) cellCls = 'bg-sky-500/20 ring-1 ring-sky-400';

            return (
              <div
                key={`${r}-${c}`}
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-lg flex items-center justify-center transition-colors ${cellCls}`}
              >
                {hasQueen ? (
                  <Crown
                    className={`w-6 h-6 ${s.solved ? 'text-emerald-300' : 'text-sky-300'}`}
                  />
                ) : isTesting && s.conflict ? (
                  <span className="font-mono text-xs font-bold text-rose-300">×</span>
                ) : null}
              </div>
            );
          })
        )}
      </div>
      <div className="font-mono text-xs text-slate-400 tabular-nums">
        Board: {s.n}×{s.n} · Backtracks: <strong className="text-amber-300">{s.backtracks}</strong>
      </div>
    </div>
  );
};
