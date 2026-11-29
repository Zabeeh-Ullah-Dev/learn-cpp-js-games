import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GitBranch, Pause, Play, RotateCcw, SkipBack, SkipForward, Sparkles } from 'lucide-react';

function buildRecursionTrace(problem, n, memoized) {
  const nodes = [];
  const steps = [];
  const memo = new Map();
  let nextId = 1;

  function recordStep(activeId, stack, note, cacheSnapshot) {
    steps.push({
      activeId,
      stack: [...stack],
      note,
      nodes: nodes.map((nd) => ({ ...nd })),
      cache: Array.from(cacheSnapshot.entries()),
    });
  }

  function solve(val, parentId, depth, stack) {
    const id = `n-${nextId++}`;
    const label = problem === 'climb' ? `climb(${val})` : `fib(${val})`;
    const node = {
      id,
      parentId,
      val,
      depth,
      label,
      status: 'calling',
      result: null,
      cacheHit: false,
    };
    nodes.push(node);
    const nextStack = [...stack, { id, label }];

    if (memoized && memo.has(val)) {
      const cached = memo.get(val);
      node.status = 'cached';
      node.result = cached;
      node.cacheHit = true;
      recordStep(id, nextStack, `Cache HIT for ${label} → returned ${cached} in O(1)`, memo);
      return cached;
    }

    recordStep(id, nextStack, `Calling ${label}`, memo);

    if (problem === 'fib' && val <= 1) {
      node.status = 'done';
      node.result = val;
      if (memoized) memo.set(val, val);
      recordStep(id, nextStack, `Base case ${label} = ${val}`, memo);
      return val;
    }

    if (problem === 'climb' && val <= 2) {
      const baseRes = val <= 0 ? 1 : val;
      node.status = 'done';
      node.result = baseRes;
      if (memoized) memo.set(val, baseRes);
      recordStep(id, nextStack, `Base case ${label} = ${baseRes}`, memo);
      return baseRes;
    }

    const left = solve(val - 1, id, depth + 1, nextStack);
    const right = solve(val - 2, id, depth + 1, nextStack);
    const res = left + right;
    node.status = 'done';
    node.result = res;
    if (memoized) memo.set(val, res);
    recordStep(id, nextStack, `Resolved ${label} = ${left} + ${right} = ${res}`, memo);
    return res;
  }

  solve(n, null, 0, []);
  return steps;
}

function layoutTree(nodes) {
  if (!nodes || nodes.length === 0) return [];
  const childrenMap = new Map();
  for (const n of nodes) {
    if (!childrenMap.has(n.parentId)) childrenMap.set(n.parentId, []);
    childrenMap.get(n.parentId).push(n);
  }

  let leafCounter = 0;
  const coords = new Map();

  function assign(node) {
    const kids = childrenMap.get(node.id) ?? [];
    if (kids.length === 0) {
      const x = leafCounter++;
      coords.set(node.id, { x, y: node.depth });
      return x;
    }
    const xs = kids.map(assign);
    const mid = (xs[0] + xs[xs.length - 1]) / 2;
    coords.set(node.id, { x: mid, y: node.depth });
    return mid;
  }

  const root = nodes[0];
  assign(root);

  const totalLeaves = Math.max(1, leafCounter);
  const maxDepth = Math.max(1, ...nodes.map((n) => n.depth));
  const width = 760;
  const height = Math.max(260, (maxDepth + 1) * 72);

  return {
    width,
    height,
    positioned: nodes.map((n) => {
      const c = coords.get(n.id) ?? { x: 0, y: 0 };
      const px = totalLeaves === 1 ? width / 2 : 56 + (c.x / (totalLeaves - 1)) * (width - 112);
      const py = 38 + c.y * 68;
      return { ...n, px, py };
    }),
  };
}

/**
 * Interactive Recursion & Memoization Call-Stack Tree Visualizer.
 */
export const RecursionTreeVisualizer = () => {
  const [problem, setProblem] = useState('fib');
  const [nVal, setNVal] = useState(5);
  const [memoized, setMemoized] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const steps = useMemo(() => buildRecursionTrace(problem, nVal, memoized), [problem, nVal, memoized]);

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [problem, nVal, memoized]);

  useEffect(() => {
    if (!playing) return;
    if (stepIdx >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setStepIdx((p) => Math.min(steps.length - 1, p + 1));
    }, 520);
    return () => window.clearTimeout(id);
  }, [playing, stepIdx, steps.length]);

  const cur = steps[Math.min(stepIdx, steps.length - 1)] ?? steps[0];
  const layout = useMemo(() => layoutTree(cur?.nodes ?? []), [cur]);
  const byId = useMemo(
    () => new Map((layout.positioned ?? []).map((n) => [n.id, n])),
    [layout]
  );

  const cacheHits = (cur?.nodes ?? []).filter((n) => n.cacheHit).length;

  return (
    <section
      data-testid="recursion-tree-visualizer"
      className="cv-surface cv-futuristic-card rounded-2xl p-6 space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-400">
            <GitBranch className="w-4 h-4" />
            <span>Recursion Call-Stack &amp; Memoization Tree</span>
          </div>
          <p className="text-xs text-slate-400">
            Compare redundant naive recursion against DP memoization (cached hits glow in emerald green).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Recursion problem"
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-[#090D14] border border-white/[0.1] font-mono text-xs text-slate-200 cursor-pointer"
          >
            <option value="fib">Fibonacci fib(n)</option>
            <option value="climb">Climbing Stairs climb(n)</option>
          </select>

          <select
            aria-label="Input n"
            value={nVal}
            onChange={(e) => setNVal(Number(e.target.value))}
            className="px-3 py-1.5 rounded-lg bg-[#090D14] border border-white/[0.1] font-mono text-xs text-cyan-300 cursor-pointer"
          >
            {[3, 4, 5, 6].map((v) => (
              <option key={v} value={v}>
                n = {v}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setMemoized((m) => !m)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition-colors ${
              memoized
                ? 'bg-emerald-500/18 border-emerald-400/50 text-emerald-200'
                : 'bg-amber-500/12 border-amber-400/35 text-amber-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{memoized ? 'Memoized DP: ON' : 'Naive Recursion'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* SVG Call Tree */}
        <div className="lg:col-span-8 cv-stage-canvas rounded-xl p-4 overflow-x-auto">
          <svg
            viewBox={`0 0 ${layout.width ?? 760} ${layout.height ?? 280}`}
            className="w-full min-w-[540px] h-72"
          >
            {(layout.positioned ?? []).map((node) => {
              if (!node.parentId) return null;
              const parent = byId.get(node.parentId);
              if (!parent) return null;
              const isHitEdge = node.cacheHit;
              return (
                <line
                  key={`edge-${node.id}`}
                  x1={parent.px}
                  y1={parent.py}
                  x2={node.px}
                  y2={node.py}
                  stroke={isHitEdge ? '#34D399' : 'rgba(148, 163, 184, 0.28)'}
                  strokeWidth={isHitEdge ? 2.4 : 1.5}
                  strokeDasharray={isHitEdge ? '4 3' : undefined}
                />
              );
            })}

            {(layout.positioned ?? []).map((node) => {
              const isActive = cur?.activeId === node.id;
              const isHit = node.cacheHit;
              const isDone = node.status === 'done';

              const fill = isHit
                ? '#065F46'
                : isActive
                ? '#1E3A8A'
                : isDone
                ? '#0F172A'
                : '#111827';
              const stroke = isHit
                ? '#34D399'
                : isActive
                ? '#38BDF8'
                : isDone
                ? '#60A5FA'
                : 'rgba(148, 163, 184, 0.35)';

              return (
                <g key={node.id}>
                  <rect
                    x={node.px - 36}
                    y={node.py - 16}
                    width={72}
                    height={32}
                    rx={8}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isActive || isHit ? 2.2 : 1.4}
                  />
                  <text
                    x={node.px}
                    y={node.py + 3}
                    textAnchor="middle"
                    className="font-mono text-[11px] font-semibold"
                    fill={isHit ? '#A7F3D0' : '#F1F5F9'}
                  >
                    {node.label}
                    {node.result !== null ? `=${node.result}` : ''}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Live Call Stack & Memo Cache */}
        <div className="lg:col-span-4 space-y-4">
          <div className="cv-inset rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-sky-400">Active Call Stack</span>
              <span className="text-slate-500">{cur?.stack.length ?? 0} frames</span>
            </div>
            <div className="space-y-1.5 min-h-[120px] flex flex-col-reverse justify-start">
              <AnimatePresence mode="popLayout">
                {(cur?.stack ?? []).map((frame, i) => (
                  <motion.div
                    layout
                    key={frame.id}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className={`px-3 py-1.5 rounded-lg border font-mono text-xs flex items-center justify-between ${
                      i === cur.stack.length - 1
                        ? 'bg-sky-500/18 border-sky-400/50 text-sky-200'
                        : 'bg-white/[0.03] border-white/[0.08] text-slate-300'
                    }`}
                  >
                    <span>{frame.label}</span>
                    <span className="text-[10px] text-slate-400">depth {i}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

          <div className="cv-inset rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-emerald-400">Memoization Cache</span>
              <span className="text-emerald-300 tabular-nums">{cacheHits} hits</span>
            </div>
            <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
              {(cur?.cache ?? []).length === 0 ? (
                <span className="text-slate-500">Cache empty</span>
              ) : (
                cur.cache.map(([k, v]) => (
                  <span
                    key={k}
                    className="px-2 py-1 rounded bg-emerald-500/15 border border-emerald-400/35 text-emerald-200"
                  >
                    [{k}] → {v}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Step Note & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.07]">
        <div className="text-xs font-mono text-slate-300">
          <span className="text-sky-400 mr-2">
            Step {stepIdx + 1}/{steps.length}:
          </span>
          {cur?.note}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
            aria-label="Reset recursion tree"
            className="p-2 rounded-lg cv-btn-secondary cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            aria-label="Previous recursion step"
            className="p-2 rounded-lg cv-btn-secondary disabled:opacity-40 cursor-pointer"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (stepIdx >= steps.length - 1) setStepIdx(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs cv-btn-primary cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            disabled={stepIdx >= steps.length - 1}
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.min(steps.length - 1, i + 1));
            }}
            aria-label="Next recursion step"
            className="p-2 rounded-lg cv-btn-secondary disabled:opacity-40 cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
