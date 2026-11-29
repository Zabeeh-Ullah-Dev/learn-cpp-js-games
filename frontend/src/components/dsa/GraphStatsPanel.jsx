import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Clock, GitCommitHorizontal, Layers, Route } from 'lucide-react';
/**
 * Real-time traversal telemetry & calculation metrics panel for GraphAlgorithmVisualizer.
 * Displays live Big-O time/space complexity with current V/E bounds, visited node coverage,
 * highlighted path length (hops & vertices), and frontier / traversed edge counts.
 */
export const GraphStatsPanel = ({ stats }) => {
    return (<section data-testid="graph-stats-panel" aria-label="Real-time graph traversal metrics" className="rounded-xl cv-inset p-3.5 sm:p-4 space-y-3 border border-sky-400/15 bg-gradient-to-b from-[#0C1322]/90 to-[#080D18]/95">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-sky-500/15 border border-sky-400/30 flex items-center justify-center">
            <Activity className="w-3.5 h-3.5 text-sky-300"/>
          </div>
          <span className="text-xs font-semibold text-white tracking-tight">
            Live Traversal Metrics
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400">
          <span className="px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] tabular-nums">
            Space: <strong className="text-cyan-300">{stats.spaceComplexityBigO}</strong>{' '}
            <span className="text-slate-500">({stats.spaceComplexityExpanded})</span>
          </span>
          <span data-testid="graph-stats-progress" className="px-2 py-0.5 rounded bg-sky-500/10 border border-sky-400/25 text-sky-300 tabular-nums">
            {stats.stepProgressPct}% complete
          </span>
        </div>
      </div>

      {/* 4 Real-Time Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 font-mono">
        {/* 1. Time Complexity */}
        <div data-testid="graph-stat-complexity" className="rounded-lg bg-[#090F1B] border border-white/[0.07] p-3 space-y-1 hover:border-sky-400/35 transition-colors">
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>Time Complexity</span>
            <Clock className="w-3 h-3 text-sky-400"/>
          </div>
          <div className="text-base font-bold text-sky-300 leading-tight">
            {stats.timeComplexityBigO}
          </div>
          <div className="text-[10px] text-slate-500 tabular-nums">
            {stats.timeComplexityExpanded} · {stats.operationsExecuted}/{stats.complexityBound} ops
          </div>
        </div>

        {/* 2. Visited Nodes */}
        <div data-testid="graph-stat-visited" className="rounded-lg bg-[#090F1B] border border-white/[0.07] p-3 space-y-1.5 hover:border-emerald-400/35 transition-colors">
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>Visited Nodes</span>
            <GitCommitHorizontal className="w-3 h-3 text-emerald-400"/>
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <span className="text-base font-bold text-emerald-300 tabular-nums leading-tight">
              {stats.visitedCount} / {stats.vertexCount}
            </span>
            <span className="text-[10px] text-emerald-400/80 tabular-nums">
              {stats.visitedPct}%
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400" initial={false} animate={{ width: `${stats.visitedPct}%` }} transition={{ type: 'spring', stiffness: 260, damping: 28 }}/>
          </div>
        </div>

        {/* 3. Path Length */}
        <div data-testid="graph-stat-path-length" className="rounded-lg bg-[#090F1B] border border-white/[0.07] p-3 space-y-1 hover:border-cyan-400/35 transition-colors">
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>Path Length</span>
            <Route className="w-3 h-3 text-cyan-400"/>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-bold text-cyan-300 tabular-nums leading-tight">
              {stats.pathHops} {stats.pathHops === 1 ? 'hop' : 'hops'}
            </span>
            <span className="text-[10px] text-slate-500 tabular-nums">
              ({stats.pathNodeCount}V)
            </span>
          </div>
          <div className="text-[10px] text-slate-500 truncate" title={stats.pathLabel}>
            {stats.pathNodes.length > 0 ? stats.pathNodes.join(' → ') : stats.pathLabel}
          </div>
        </div>

        {/* 4. Frontier & Traversed Edges */}
        <div data-testid="graph-stat-frontier" className="rounded-lg bg-[#090F1B] border border-white/[0.07] p-3 space-y-1 hover:border-amber-400/35 transition-colors">
          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>{stats.frontierName}</span>
            <Layers className="w-3 h-3 text-amber-400"/>
          </div>
          <div className="flex items-baseline justify-between gap-1">
            <span className="text-base font-bold text-amber-300 tabular-nums leading-tight">
              {stats.frontierSize} queued
            </span>
            <span className="text-[10px] text-slate-500 tabular-nums">
              d={stats.maxDepthReached}
            </span>
          </div>
          <div className="text-[10px] text-slate-500 tabular-nums">
            Edges explored: {stats.traversedEdgesCount}/{stats.edgeCount}
          </div>
        </div>
      </div>
    </section>);
};
export default GraphStatsPanel;
