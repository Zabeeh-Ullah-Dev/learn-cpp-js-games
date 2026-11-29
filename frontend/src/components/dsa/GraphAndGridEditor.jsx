import React, { useCallback, useMemo, useState } from 'react';
import {
  Background,
  Controls,
  MarkerType,
  ReactFlow,
  addEdge,
  useEdgesState,
  useNodesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Compass, Eraser, Network, Play, Plus, RotateCcw } from 'lucide-react';

const INITIAL_NODES = [
  { id: 'A', position: { x: 60, y: 110 }, data: { label: 'A (Start)' } },
  { id: 'B', position: { x: 240, y: 40 }, data: { label: 'B' } },
  { id: 'C', position: { x: 240, y: 190 }, data: { label: 'C' } },
  { id: 'D', position: { x: 430, y: 110 }, data: { label: 'D (Target)' } },
];

const INITIAL_EDGES = [
  { id: 'e-A-B', source: 'A', target: 'B', label: '4', data: { weight: 4 } },
  { id: 'e-A-C', source: 'A', target: 'C', label: '2', data: { weight: 2 } },
  { id: 'e-C-B', source: 'C', target: 'B', label: '1', data: { weight: 1 } },
  { id: 'e-B-D', source: 'B', target: 'D', label: '3', data: { weight: 3 } },
  { id: 'e-C-D', source: 'C', target: 'D', label: '7', data: { weight: 7 } },
];

function computeDijkstraOnGraph(nodes, edges, startId, targetId) {
  const dist = new Map();
  const prev = new Map();
  const unvisited = new Set(nodes.map((n) => n.id));
  for (const id of unvisited) dist.set(id, Infinity);
  if (!dist.has(startId)) return { path: [], distance: Infinity };
  dist.set(startId, 0);

  while (unvisited.size > 0) {
    let cur = null;
    let best = Infinity;
    for (const id of unvisited) {
      const d = dist.get(id) ?? Infinity;
      if (d < best) {
        best = d;
        cur = id;
      }
    }
    if (cur === null || best === Infinity) break;
    unvisited.delete(cur);
    if (cur === targetId) break;

    for (const e of edges) {
      const w = Number(e.data?.weight ?? e.label ?? 1) || 1;
      if (e.source === cur && unvisited.has(e.target)) {
        const alt = best + w;
        if (alt < (dist.get(e.target) ?? Infinity)) {
          dist.set(e.target, alt);
          prev.set(e.target, cur);
        }
      } else if (e.target === cur && unvisited.has(e.source)) {
        const alt = best + w;
        if (alt < (dist.get(e.source) ?? Infinity)) {
          dist.set(e.source, alt);
          prev.set(e.source, cur);
        }
      }
    }
  }

  const totalDist = dist.get(targetId) ?? Infinity;
  if (totalDist === Infinity) return { path: [], distance: Infinity };
  const path = [];
  let crawl = targetId;
  while (crawl) {
    path.unshift(crawl);
    crawl = prev.get(crawl);
  }
  return { path, distance: totalDist };
}

const GRID_ROWS = 8;
const GRID_COLS = 14;

function runGridPathfinding(algo, walls, start, goal) {
  const key = (r, c) => `${r},${c}`;
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const gScore = new Map([[key(start[0], start[1]), 0]]);
  const parent = new Map();
  const visited = [];
  const open = [{ r: start[0], c: start[1], f: 0 }];
  const closed = new Set();

  while (open.length > 0) {
    open.sort((a, b) => a.f - b.f);
    const cur = open.shift();
    const k = key(cur.r, cur.c);
    if (closed.has(k)) continue;
    closed.add(k);
    visited.push(k);
    if (cur.r === goal[0] && cur.c === goal[1]) break;

    const gCur = gScore.get(k) ?? Infinity;
    for (const [dr, dc] of dirs) {
      const nr = cur.r + dr;
      const nc = cur.c + dc;
      if (nr < 0 || nr >= GRID_ROWS || nc < 0 || nc >= GRID_COLS) continue;
      const nk = key(nr, nc);
      if (walls.has(nk) || closed.has(nk)) continue;
      const tentativeG = gCur + 1;
      if (tentativeG < (gScore.get(nk) ?? Infinity)) {
        gScore.set(nk, tentativeG);
        parent.set(nk, k);
        const h = algo === 'astar' ? Math.abs(nr - goal[0]) + Math.abs(nc - goal[1]) : 0;
        open.push({ r: nr, c: nc, f: tentativeG + h });
      }
    }
  }

  const path = [];
  let curKey = key(goal[0], goal[1]);
  if (parent.has(curKey) || curKey === key(start[0], start[1])) {
    while (curKey) {
      path.unshift(curKey);
      curKey = parent.get(curKey);
    }
  }
  return { visited, path };
}

/**
 * Interactive Draw-Your-Own Weighted Graph Editor (React Flow) and
 * Obstacle Grid Pathfinding Sandbox (Dijkstra & A*).
 */
export const GraphAndGridEditor = () => {
  const [mode, setMode] = useState('graph');

  // Graph editor state
  const [nodes, setNodes, onNodesChange] = useNodesState(INITIAL_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState(INITIAL_EDGES);
  const [edgeWeightInput, setEdgeWeightInput] = useState(3);
  const [startNode, setStartNode] = useState('A');
  const [targetNode, setTargetNode] = useState('D');
  const [dijkstraResult, setDijkstraResult] = useState(null);

  // Grid pathfinding state
  const [gridAlgo, setGridAlgo] = useState('astar');
  const [walls, setWalls] = useState(() => new Set(['1,4', '2,4', '3,4', '4,4', '5,8', '4,8', '3,8']));
  const [isPainting, setIsPainting] = useState(false);
  const startCell = [3, 1];
  const goalCell = [4, 12];
  const [gridResult, setGridResult] = useState(() =>
    runGridPathfinding('astar', new Set(['1,4', '2,4', '3,4', '4,4', '5,8', '4,8', '3,8']), [3, 1], [4, 12])
  );

  const onConnect = useCallback(
    (params) => {
      const w = Math.max(1, Math.min(99, Number(edgeWeightInput) || 1));
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            label: String(w),
            data: { weight: w },
            markerEnd: { type: MarkerType.ArrowClosed, color: '#38BDF8' },
          },
          eds
        )
      );
      setDijkstraResult(null);
    },
    [edgeWeightInput, setEdges]
  );

  const addNode = () => {
    const nextChar = String.fromCharCode(65 + (nodes.length % 26));
    const id = nodes.some((n) => n.id === nextChar) ? `N${nodes.length + 1}` : nextChar;
    setNodes((nds) => [
      ...nds,
      {
        id,
        position: { x: 120 + (nds.length % 4) * 110, y: 60 + Math.floor(nds.length / 4) * 90 },
        data: { label: id },
      },
    ]);
  };

  const styledEdges = useMemo(() => {
    const pathPairs = new Set();
    if (dijkstraResult?.path?.length > 1) {
      for (let i = 0; i < dijkstraResult.path.length - 1; i++) {
        const a = dijkstraResult.path[i];
        const b = dijkstraResult.path[i + 1];
        pathPairs.add(`${a}-${b}`);
        pathPairs.add(`${b}-${a}`);
      }
    }
    return edges.map((e) => {
      const inPath = pathPairs.has(`${e.source}-${e.target}`);
      return {
        ...e,
        animated: inPath,
        style: {
          stroke: inPath ? '#34D399' : '#475569',
          strokeWidth: inPath ? 3 : 1.6,
        },
        labelStyle: { fill: '#E2E8F0', fontWeight: 700, fontSize: 11 },
        labelBgStyle: { fill: '#0B111C', fillOpacity: 0.9 },
      };
    });
  }, [edges, dijkstraResult]);

  const styledNodes = useMemo(() => {
    const pathSet = new Set(dijkstraResult?.path ?? []);
    return nodes.map((n) => {
      const inPath = pathSet.has(n.id);
      return {
        ...n,
        style: {
          background: inPath ? '#064E3B' : '#0F172A',
          color: '#F1F5F9',
          border: inPath ? '2px solid #34D399' : '1px solid rgba(56,189,248,0.45)',
          borderRadius: 10,
          fontSize: 12,
          fontFamily: 'JetBrains Mono, monospace',
          padding: '6px 12px',
        },
      };
    });
  }, [nodes, dijkstraResult]);

  const toggleWall = (r, c) => {
    if ((r === startCell[0] && c === startCell[1]) || (r === goalCell[0] && c === goalCell[1])) {
      return;
    }
    const k = `${r},${c}`;
    setWalls((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      setGridResult(runGridPathfinding(gridAlgo, next, startCell, goalCell));
      return next;
    });
  };

  return (
    <section
      data-testid="graph-grid-editor"
      className="cv-surface cv-futuristic-card rounded-2xl p-6 space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-sky-400">
            <Network className="w-4 h-4" />
            <span>Interactive Graph &amp; Pathfinding Sandbox</span>
          </div>
          <p className="text-xs text-slate-400">
            Draw custom weighted graphs on React Flow or paint grid obstacles for Dijkstra &amp; A* pathfinding.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-white/[0.03] border border-white/[0.08]">
          <button
            type="button"
            onClick={() => setMode('graph')}
            className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
              mode === 'graph' ? 'bg-white/[0.1] text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Weighted Graph Editor
          </button>
          <button
            type="button"
            onClick={() => setMode('grid')}
            className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition-colors ${
              mode === 'grid' ? 'bg-white/[0.1] text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Dijkstra / A* Grid
          </button>
        </div>
      </div>

      {mode === 'graph' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={addNode}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cv-btn-secondary cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-sky-400" />
                <span>Add Node</span>
              </button>
              <label className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                <span>New Edge Weight:</span>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={edgeWeightInput}
                  onChange={(e) => setEdgeWeightInput(Number(e.target.value))}
                  className="w-16 px-2 py-1 rounded bg-[#090D14] border border-white/[0.1] text-cyan-300"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Dijkstra start node"
                value={startNode}
                onChange={(e) => setStartNode(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-[#090D14] border border-white/[0.1] font-mono text-xs text-slate-200"
              >
                {nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    From {n.id}
                  </option>
                ))}
              </select>
              <select
                aria-label="Dijkstra target node"
                value={targetNode}
                onChange={(e) => setTargetNode(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-[#090D14] border border-white/[0.1] font-mono text-xs text-slate-200"
              >
                {nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    To {n.id}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setDijkstraResult(computeDijkstraOnGraph(nodes, edges, startNode, targetNode))}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs cv-btn-primary cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Run Dijkstra</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setNodes(INITIAL_NODES);
                  setEdges(INITIAL_EDGES);
                  setDijkstraResult(null);
                }}
                className="p-2 rounded-lg cv-btn-secondary cursor-pointer"
                aria-label="Reset custom graph"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="h-72 rounded-xl overflow-hidden border border-white/[0.08] bg-[#070B13] cv-reactflow">
            <ReactFlow
              nodes={styledNodes}
              edges={styledEdges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              fitView
            >
              <Background color="rgba(148, 163, 184, 0.14)" gap={20} />
              <Controls />
            </ReactFlow>
          </div>

          {dijkstraResult && (
            <div className="cv-inset rounded-xl px-4 py-2.5 font-mono text-xs text-emerald-300">
              {dijkstraResult.path.length > 0
                ? `Shortest path: ${dijkstraResult.path.join(' → ')} (Total weight: ${dijkstraResult.distance})`
                : `No path found between ${startNode} and ${targetNode}.`}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setGridAlgo('astar');
                  setGridResult(runGridPathfinding('astar', walls, startCell, goalCell));
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer border ${
                  gridAlgo === 'astar'
                    ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                    : 'bg-white/[0.03] border-white/[0.08] text-slate-400'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>A* (Manhattan)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setGridAlgo('dijkstra');
                  setGridResult(runGridPathfinding('dijkstra', walls, startCell, goalCell));
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono cursor-pointer border ${
                  gridAlgo === 'dijkstra'
                    ? 'bg-violet-500/20 border-violet-400/50 text-violet-200'
                    : 'bg-white/[0.03] border-white/[0.08] text-slate-400'
                }`}
              >
                <span>Dijkstra Grid</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-slate-400">
                Visited: <strong className="text-sky-300">{gridResult.visited.length}</strong> · Path:{' '}
                <strong className="text-emerald-300">{gridResult.path.length}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  const empty = new Set();
                  setWalls(empty);
                  setGridResult(runGridPathfinding(gridAlgo, empty, startCell, goalCell));
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cv-btn-secondary cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Clear Walls</span>
              </button>
            </div>
          </div>

          <div
            onMouseLeave={() => setIsPainting(false)}
            onMouseUp={() => setIsPainting(false)}
            className="cv-stage-canvas rounded-xl p-4 overflow-x-auto select-none"
          >
            <div
              className="grid gap-1 mx-auto w-fit"
              style={{ gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: GRID_ROWS }, (_, r) =>
                Array.from({ length: GRID_COLS }, (_, c) => {
                  const k = `${r},${c}`;
                  const isStart = r === startCell[0] && c === startCell[1];
                  const isGoal = r === goalCell[0] && c === goalCell[1];
                  const isWall = walls.has(k);
                  const isPath = gridResult.path.includes(k);
                  const isVisited = gridResult.visited.includes(k);

                  return (
                    <button
                      key={k}
                      type="button"
                      onMouseDown={() => {
                        setIsPainting(true);
                        toggleWall(r, c);
                      }}
                      onMouseEnter={() => {
                        if (isPainting) toggleWall(r, c);
                      }}
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-md border font-mono text-[10px] font-bold transition-colors cursor-pointer ${
                        isStart
                          ? 'bg-sky-500 border-sky-200 text-white'
                          : isGoal
                          ? 'bg-amber-500 border-amber-200 text-slate-950'
                          : isWall
                          ? 'bg-slate-700 border-slate-500 text-slate-400'
                          : isPath
                          ? 'bg-emerald-500/80 border-emerald-300 text-white'
                          : isVisited
                          ? 'bg-sky-500/20 border-sky-400/35 text-sky-300'
                          : 'bg-[#090D16] border-white/[0.06] hover:border-white/[0.2]'
                      }`}
                    >
                      {isStart ? 'S' : isGoal ? 'T' : ''}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
