import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Flag, Pause, Play, RotateCcw, Shuffle, SkipForward, Trophy } from 'lucide-react';
import { generateGraphTraversalSteps, generateSortingSteps } from '../../dsa/visualizers';
import { DEFAULT_GRAPH_DATA, generateRandomConnectedGraph } from '../../dsa/graphTraversal';

const DEFAULT_RACE_ARRAY = [42, 17, 89, 25, 63, 11, 54, 31];

/**
 * Side-by-side Algorithm Race Mode comparing Quick Sort vs Merge Sort vs Bubble Sort
 * or BFS vs DFS on the exact same input simultaneously.
 */
export const AlgorithmRaceMode = () => {
  const [raceKind, setRaceKind] = useState('sorting');
  const [arrayInput, setArrayInput] = useState(DEFAULT_RACE_ARRAY.join(', '));
  const [graphData, setGraphData] = useState(DEFAULT_GRAPH_DATA);
  const [tick, setTick] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(360);

  const parsedArray = useMemo(() => {
    const nums = arrayInput
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
    return nums.length >= 3 ? nums.slice(0, 12) : DEFAULT_RACE_ARRAY;
  }, [arrayInput]);

  const sortTracks = useMemo(() => {
    const quick = generateSortingSteps('quick', parsedArray);
    const merge = generateSortingSteps('merge', parsedArray);
    const bubble = generateSortingSteps('bubble', parsedArray);
    return [
      { id: 'quick', label: 'Quick Sort', complexity: 'O(n log n) avg', accent: 'text-sky-300', steps: quick },
      { id: 'merge', label: 'Merge Sort', complexity: 'O(n log n)', accent: 'text-cyan-300', steps: merge },
      { id: 'bubble', label: 'Bubble Sort', complexity: 'O(n²)', accent: 'text-amber-300', steps: bubble },
    ];
  }, [parsedArray]);

  const graphTracks = useMemo(() => {
    const startId = graphData.nodes[0]?.id ?? 'A';
    const bfs = generateGraphTraversalSteps('bfs', startId, graphData);
    const dfs = generateGraphTraversalSteps('dfs', startId, graphData);
    return [
      { id: 'bfs', label: 'Breadth-First Search (BFS)', complexity: 'Queue · Shortest Hops', accent: 'text-emerald-300', steps: bfs },
      { id: 'dfs', label: 'Depth-First Search (DFS)', complexity: 'Stack · Deep Explore', accent: 'text-violet-300', steps: dfs },
    ];
  }, [graphData]);

  const activeTracks = raceKind === 'sorting' ? sortTracks : graphTracks;
  const maxSteps = Math.max(...activeTracks.map((t) => t.steps.length), 1);

  useEffect(() => {
    setTick(0);
    setPlaying(false);
  }, [raceKind, parsedArray, graphData]);

  useEffect(() => {
    if (!playing) return;
    if (tick >= maxSteps - 1) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setTick((prev) => Math.min(maxSteps - 1, prev + 1));
    }, speedMs);
    return () => window.clearTimeout(id);
  }, [playing, tick, maxSteps, speedMs]);

  const winner = useMemo(() => {
    const sortedByLen = [...activeTracks].sort((a, b) => a.steps.length - b.steps.length);
    return sortedByLen[0];
  }, [activeTracks]);

  const randomizeArray = () => {
    const arr = Array.from({ length: 8 }, () => Math.floor(Math.random() * 85) + 10);
    setArrayInput(arr.join(', '));
  };

  return (
    <section
      data-testid="algorithm-race-mode"
      className="cv-surface cv-futuristic-card rounded-2xl p-6 space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400">
            <Flag className="w-4 h-4" />
            <span>Side-by-Side Algorithm Race Mode</span>
          </div>
          <p className="text-xs text-slate-400">
            Run competing algorithms on the exact same input simultaneously to compare step counts and complexity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-white/[0.03] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setRaceKind('sorting')}
              className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                raceKind === 'sorting' ? 'bg-white/[0.1] text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Quick vs Merge vs Bubble
            </button>
            <button
              type="button"
              onClick={() => setRaceKind('graph')}
              className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                raceKind === 'graph' ? 'bg-white/[0.1] text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              BFS vs DFS
            </button>
          </div>
        </div>
      </div>

      {/* Shared Input + Race Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {raceKind === 'sorting' ? (
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <input
              aria-label="Race array input"
              type="text"
              value={arrayInput}
              onChange={(e) => setArrayInput(e.target.value)}
              className="min-w-[200px] flex-1 max-w-md px-3 py-1.5 rounded-lg bg-[#090D14] border border-white/[0.1] font-mono text-xs text-slate-200"
            />
            <button
              type="button"
              onClick={randomizeArray}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cv-btn-secondary cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 text-sky-400" />
              <span>Random Array</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setGraphData(generateRandomConnectedGraph())}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cv-btn-secondary cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-sky-400" />
            <span>New Random Graph ({graphData.nodes.length} nodes)</span>
          </button>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setTick(0);
            }}
            className="p-2 rounded-lg cv-btn-secondary cursor-pointer"
            aria-label="Reset race"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (tick >= maxSteps - 1) setTick(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs cv-btn-primary cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playing ? 'Pause Race' : 'Start Race'}</span>
          </button>
          <button
            type="button"
            disabled={tick >= maxSteps - 1}
            onClick={() => {
              setPlaying(false);
              setTick((t) => Math.min(maxSteps - 1, t + 1));
            }}
            className="p-2 rounded-lg cv-btn-secondary disabled:opacity-40 cursor-pointer"
            aria-label="Step race forward"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
          <select
            aria-label="Race speed"
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded-lg bg-[#090D14] border border-white/[0.1] font-mono text-xs text-slate-300 cursor-pointer"
          >
            <option value={650}>0.5x</option>
            <option value={360}>1x</option>
            <option value={160}>2x</option>
          </select>
        </div>
      </div>

      {/* Parallel Lanes */}
      <div
        className={`grid grid-cols-1 ${
          raceKind === 'sorting' ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
        } gap-4`}
      >
        {activeTracks.map((track) => {
          const stepIdx = Math.min(tick, track.steps.length - 1);
          const step = track.steps[stepIdx] ?? track.steps[0];
          const finished = tick >= track.steps.length - 1;
          const isWinner = finished && winner?.id === track.id;
          const pct = Math.round(((stepIdx + 1) / Math.max(1, track.steps.length)) * 100);

          return (
            <div
              key={track.id}
              className={`cv-inset rounded-xl p-4 space-y-3 border ${
                isWinner ? 'border-emerald-400/55 shadow-[0_0_24px_rgba(16,185,129,0.16)]' : 'border-white/[0.07]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className={`text-sm font-bold ${track.accent}`}>{track.label}</h3>
                  <span className="font-mono text-[10px] text-slate-400">{track.complexity}</span>
                </div>
                <div className="text-right font-mono text-[11px] tabular-nums">
                  {isWinner ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/18 border border-emerald-400/40 text-emerald-300">
                      <Trophy className="w-3 h-3" /> Fastest
                    </span>
                  ) : (
                    <span className="text-slate-400">
                      {stepIdx + 1}/{track.steps.length}
                    </span>
                  )}
                </div>
              </div>

              {raceKind === 'sorting' ? (
                <>
                  <div className="h-36 px-2 pt-4 pb-1 rounded-lg bg-[#060910] border border-white/[0.05] flex items-end justify-center gap-1.5">
                    {(() => {
                      const maxVal = Math.max(...step.array, 1);
                      return step.array.map((v, idx) => {
                        const isSwap = step.swapping.includes(idx);
                        const isCmp = step.comparing.includes(idx);
                        const isDone = step.sorted.includes(idx);
                        const h = Math.max(14, Math.round((v / maxVal) * 100));
                        return (
                          <motion.div
                            key={idx}
                            layout
                            transition={{ duration: 0.16 }}
                            style={{ height: `${h}%` }}
                            className={`flex-1 rounded-t-sm border ${
                              isSwap
                                ? 'bg-rose-500 border-rose-300'
                                : isCmp
                                ? 'bg-amber-400 border-amber-200'
                                : isDone
                                ? 'bg-emerald-500/85 border-emerald-300/70'
                                : 'bg-slate-600/80 border-white/10'
                            }`}
                          />
                        );
                      });
                    })()}
                  </div>
                  <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
                    <span>Comparisons: {step.comparisons ?? 0}</span>
                    <span>Swaps: {step.swaps ?? 0}</span>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-[#060910] border border-white/[0.05] space-y-2">
                    <div className="text-[11px] font-mono text-slate-400">Visited Order</div>
                    <div className="flex flex-wrap gap-1.5">
                      {(step.visitedOrder ?? []).map((nid) => (
                        <span
                          key={nid}
                          className={`px-2 py-1 rounded font-mono text-xs font-bold border ${
                            step.currentNode === nid
                              ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                              : 'bg-sky-500/15 border-sky-400/35 text-sky-200'
                          }`}
                        >
                          {nid}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
                    <span>Frontier: [{(step.frontier ?? []).join(', ')}]</span>
                    <span>Visited: {(step.visitedOrder ?? []).length}</span>
                  </div>
                </div>
              )}

              <div className="h-1.5 rounded-full bg-[#131B29] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-200"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
