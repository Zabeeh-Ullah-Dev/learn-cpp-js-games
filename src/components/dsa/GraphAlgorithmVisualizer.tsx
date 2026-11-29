import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  Position,
  ReactFlow,
  useNodesInitialized,
  useNodesState,
  useReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Compass, Crosshair, Gauge, GitBranch, Layers, RotateCcw, Shuffle, X } from 'lucide-react';
import {
  buildGraphAdjacency,
  generateGraphTraversalSteps,
  type GraphStep,
  type GraphTraversalMode,
} from '../../dsa/visualizers';
import {
  BASE_STEP_DELAY_MS,
  DEFAULT_GRAPH_DATA,
  MAX_PLAYBACK_SPEED,
  MIN_PLAYBACK_SPEED,
  PLAYBACK_SPEED_STEP,
  computeGraphAnimationTimings,
  delayMsToSpeedMultiplier,
  formatPlaybackSpeed,
  generateRandomConnectedGraph,
  getUndirectedEdgeKey,
  inspectGraphNode,
  reconstructTraversalPath,
  resolveGraphNodeState,
  speedMultiplierToDelayMs,
  type GraphData,
  type GraphNodeState,
} from '../../dsa/graphTraversal';

interface VertexNodeData extends Record<string, unknown> {
  label: string;
  state: GraphNodeState;
  isStart: boolean;
  isSelected: boolean;
  isOnPath: boolean;
  visitOrder: number | null;
  depth: number | null;
}

type GraphFlowNode = Node<VertexNodeData, 'graphVertex'>;

const STATE_LABEL: Record<GraphNodeState, { text: string; className: string }> = {
  active: {
    text: 'Active',
    className: 'text-amber-300 bg-amber-500/15 border-amber-400/40',
  },
  visited: {
    text: 'Visited',
    className: 'text-blue-300 bg-blue-500/15 border-blue-400/40',
  },
  frontier: {
    text: 'In Frontier',
    className: 'text-sky-300 bg-sky-500/15 border-sky-400/40',
  },
  unvisited: {
    text: 'Unvisited',
    className: 'text-slate-400 bg-white/[0.04] border-white/[0.1]',
  },
};

/**
 * Custom React Flow Vertex Node with live BFS/DFS state styling, path halo,
 * visit order badge, and click-to-inspect selection ring.
 */
const GraphVertexNode: React.FC<NodeProps<GraphFlowNode>> = ({ data }) => {
  const { label, state, isStart, isSelected, isOnPath, visitOrder } = data;

  const surfaceClass =
    state === 'active'
      ? 'bg-gradient-to-b from-amber-500/90 to-amber-600/85 border-amber-200 text-slate-950 shadow-[0_0_24px_rgba(245,158,11,0.45)]'
      : isOnPath
        ? 'bg-gradient-to-b from-sky-500/85 to-blue-600/85 border-sky-200 text-white shadow-[0_0_20px_rgba(56,189,248,0.4)]'
        : state === 'visited'
          ? 'bg-gradient-to-b from-blue-600/80 to-blue-700/80 border-blue-300/70 text-white shadow-[0_0_14px_rgba(59,130,246,0.28)]'
          : state === 'frontier'
            ? 'bg-gradient-to-b from-sky-700/75 to-sky-900/85 border-sky-400/70 text-sky-100'
            : 'bg-gradient-to-b from-[#162032] to-[#0D1320] border-white/[0.16] text-slate-200 hover:border-sky-400/45';

  return (
    <div
      data-testid={`rf-node-${label}`}
      data-node-state={state}
      data-on-path={isOnPath ? 'true' : 'false'}
      aria-label={`Graph node ${label}, status ${state}`}
      className={`relative w-14 h-14 rounded-full border-2 flex flex-col items-center justify-center font-mono select-none cursor-pointer transition-all duration-200 ${surfaceClass} ${
        isSelected ? 'ring-4 ring-sky-400/55 ring-offset-2 ring-offset-[#070B13] scale-105' : ''
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-1.5 !h-1.5 !opacity-0 !border-0 !left-1/2 !top-1/2 !-translate-x-1/2 !-translate-y-1/2"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="!w-1.5 !h-1.5 !opacity-0 !border-0 !left-1/2 !top-1/2 !-translate-x-1/2 !-translate-y-1/2"
      />

      <span className="text-sm font-bold leading-none">{label}</span>

      {visitOrder !== null ? (
        <span
          className={`text-[9px] font-semibold mt-0.5 leading-none tabular-nums ${
            state === 'active' ? 'text-slate-900/85' : 'text-white/80'
          }`}
        >
          #{visitOrder}
        </span>
      ) : isStart ? (
        <span className="text-[8px] font-semibold mt-0.5 leading-none tracking-wider text-sky-300">
          SRC
        </span>
      ) : null}
    </div>
  );
};

const NODE_TYPES = { graphVertex: GraphVertexNode };

/** Smoothly re-fits React Flow viewport whenever a newly generated graph loads or container resizes */
const GraphViewportSync: React.FC<{
  graphId: string;
  containerRef: React.RefObject<HTMLDivElement | null>;
}> = ({ graphId, containerRef }) => {
  const { fitView } = useReactFlow();
  const nodesInitialized = useNodesInitialized();

  useEffect(() => {
    if (!nodesInitialized) return;
    let rafId = 0;
    const timer = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(() => {
        fitView({ padding: 0.24, minZoom: 0.4, maxZoom: 1.0, duration: 240 });
      });
    }, 35);
    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(rafId);
    };
  }, [graphId, nodesInitialized, fitView]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let timer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        fitView({ padding: 0.24, minZoom: 0.4, maxZoom: 1.0, duration: 180 });
      }, 60);
    });
    ro.observe(el);
    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
    };
  }, [containerRef, fitView]);

  return null;
};

export interface GraphAlgorithmVisualizerProps {
  mode: GraphTraversalMode;
  step?: GraphStep;
  startNodeId?: string;
  onSelectStartNode?: (nodeId: string) => void;
  playbackSpeedMs?: number;
  onPlaybackSpeedChange?: (delayMs: number) => void;
  graphData?: GraphData;
  onGenerateRandomGraph?: () => void;
  onResetDefaultGraph?: () => void;
}

export const GraphAlgorithmVisualizer: React.FC<GraphAlgorithmVisualizerProps> = ({
  mode,
  step: externalStep,
  startNodeId = 'A',
  onSelectStartNode,
  playbackSpeedMs,
  onPlaybackSpeedChange,
  graphData: externalGraphData,
  onGenerateRandomGraph,
  onResetDefaultGraph,
}) => {
  const [internalGraphData, setInternalGraphData] = useState<GraphData>(DEFAULT_GRAPH_DATA);
  const activeGraph = externalGraphData ?? internalGraphData;
  const isCustomGraph = activeGraph.id !== DEFAULT_GRAPH_DATA.id;

  const handleGenerateRandom = () => {
    if (onGenerateRandomGraph) {
      onGenerateRandomGraph();
    } else {
      setInternalGraphData(generateRandomConnectedGraph());
    }
  };

  const handleResetDefault = () => {
    if (onResetDefaultGraph) {
      onResetDefaultGraph();
    } else {
      setInternalGraphData(DEFAULT_GRAPH_DATA);
    }
  };

  const adjacency = useMemo(
    () => buildGraphAdjacency(activeGraph.nodes, activeGraph.edges),
    [activeGraph]
  );

  // Controlled or standalone playback speed state (ms per traversal step)
  const [internalSpeedMs, setInternalSpeedMs] = useState(BASE_STEP_DELAY_MS);
  const activeSpeedMs = playbackSpeedMs ?? internalSpeedMs;
  const speedMultiplier = useMemo(
    () => delayMsToSpeedMultiplier(activeSpeedMs),
    [activeSpeedMs]
  );
  const { transitionMs } = useMemo(
    () => computeGraphAnimationTimings(activeSpeedMs),
    [activeSpeedMs]
  );

  const speedBucketClass =
    speedMultiplier >= 2.75
      ? 'cv-rf-speed-turbo'
      : speedMultiplier >= 1.5
        ? 'cv-rf-speed-fast'
        : speedMultiplier <= 0.6
          ? 'cv-rf-speed-slow'
          : 'cv-rf-speed-normal';

  const handleSpeedMultiplierChange = (nextMultiplier: number) => {
    const nextDelayMs = speedMultiplierToDelayMs(nextMultiplier);
    if (onPlaybackSpeedChange) {
      onPlaybackSpeedChange(nextDelayMs);
    } else {
      setInternalSpeedMs(nextDelayMs);
    }
  };

  // Fallback internal step if rendered standalone without external step state
  const fallbackStep = useMemo(() => {
    const generated = generateGraphTraversalSteps(mode, startNodeId, activeGraph);
    return generated[Math.min(4, generated.length - 1)] ?? generated[0];
  }, [mode, startNodeId, activeGraph]);

  const step = externalStep ?? fallbackStep;

  // Optional user-pinned node for inspection; defaults to active vertex or start vertex
  const [pinnedNodeId, setPinnedNodeId] = useState<string | null>(null);

  // Clear pin if start vertex, mode, or graph topology changes
  useEffect(() => {
    setPinnedNodeId(null);
  }, [startNodeId, mode, activeGraph.id]);

  const safeStartId = adjacency[startNodeId] ? startNodeId : (activeGraph.nodes[0]?.id ?? 'A');
  const candidateInspected = pinnedNodeId ?? step.current ?? safeStartId;
  const inspectedNodeId = adjacency[candidateInspected] ? candidateInspected : safeStartId;

  const inspection = useMemo(
    () => inspectGraphNode(inspectedNodeId, step, adjacency),
    [inspectedNodeId, step, adjacency]
  );

  // Highlighted discovery path: follows inspected node if discovered, otherwise current active node
  const highlightedPath = useMemo(() => {
    const pinnedPath = reconstructTraversalPath(inspectedNodeId, step.parentMap);
    if (pinnedPath.nodes.length > 0) return pinnedPath;
    return reconstructTraversalPath(step.current, step.parentMap);
  }, [inspectedNodeId, step.parentMap, step.current]);

  const highlightedNodeSet = useMemo(
    () => new Set(highlightedPath.nodes),
    [highlightedPath.nodes]
  );

  const traversedEdgeSet = useMemo(() => {
    const set = new Set<string>();
    for (const [u, v] of step.traversedEdges ?? []) {
      set.add(getUndirectedEdgeKey(u, v));
    }
    return set;
  }, [step.traversedEdges]);

  const activeEdgeKey = step.activeEdge
    ? getUndirectedEdgeKey(step.activeEdge[0], step.activeEdge[1])
    : null;

  const canvasContainerRef = useRef<HTMLDivElement | null>(null);

  // Build scaled React Flow nodes for the current graph topology
  const buildFlowNodes = (graph: GraphData): GraphFlowNode[] =>
    graph.nodes.map((n) => {
      const orderIdx = step.order.indexOf(n.id);
      return {
        id: n.id,
        type: 'graphVertex',
        position: { x: Math.round((n.x - 56) * 1.12), y: Math.round((n.y - 36) * 0.94) },
        data: {
          label: n.id,
          state: resolveGraphNodeState(n.id, step),
          isStart: n.id === safeStartId,
          isSelected: n.id === inspectedNodeId,
          isOnPath: highlightedNodeSet.has(n.id),
          visitOrder: orderIdx >= 0 ? orderIdx + 1 : null,
          depth: n.id in step.depthMap ? step.depthMap[n.id] : null,
        },
      };
    });

  const initialNodes = useMemo<GraphFlowNode[]>(
    () => buildFlowNodes(activeGraph),
    // Seed initial layout once; topology updates handled below
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [nodes, setNodes, onNodesChange] = useNodesState<GraphFlowNode>(initialNodes);
  const lastGraphIdRef = useRef(activeGraph.id);

  // Sync live step state & path highlights; re-seed positions cleanly when graph topology changes
  useEffect(() => {
    const topologyChanged = lastGraphIdRef.current !== activeGraph.id;
    lastGraphIdRef.current = activeGraph.id;

    if (topologyChanged) {
      setNodes(buildFlowNodes(activeGraph));
      return;
    }

    setNodes((prev) =>
      prev.map((node) => {
        const orderIdx = step.order.indexOf(node.id);
        return {
          ...node,
          data: {
            label: node.id,
            state: resolveGraphNodeState(node.id, step),
            isStart: node.id === safeStartId,
            isSelected: node.id === inspectedNodeId,
            isOnPath: highlightedNodeSet.has(node.id),
            visitOrder: orderIdx >= 0 ? orderIdx + 1 : null,
            depth: node.id in step.depthMap ? step.depthMap[node.id] : null,
          },
        };
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setNodes, activeGraph, step, safeStartId, inspectedNodeId, highlightedNodeSet]);

  // Compute live React Flow edges with real-time path & discovery highlighting
  const edges = useMemo<Edge[]>(
    () =>
      activeGraph.edges.map((e) => {
        const key = getUndirectedEdgeKey(e.from, e.to);
        const isActive = activeEdgeKey === key;
        const isOnPath = highlightedPath.edgeKeys.has(key);
        const isTraversed = traversedEdgeSet.has(key);

        const stroke = isActive
          ? '#F59E0B'
          : isOnPath
            ? '#38BDF8'
            : isTraversed
              ? '#3B82F6'
              : 'rgba(148, 163, 184, 0.25)';

        return {
          id: `${activeGraph.id}-${e.from}-${e.to}`,
          source: e.from,
          target: e.to,
          type: 'straight',
          animated: isActive || isOnPath,
          style: {
            stroke,
            strokeWidth: isActive ? 3.4 : isOnPath ? 2.8 : isTraversed ? 2.2 : 1.5,
            transition: `stroke ${transitionMs}ms ease, stroke-width ${transitionMs}ms ease`,
          },
        };
      }),
    [activeGraph, activeEdgeKey, highlightedPath.edgeKeys, traversedEdgeSet, transitionMs]
  );

  const frontierLabel = mode === 'bfs' ? 'FIFO Queue' : 'LIFO Stack';
  const statusBadge = STATE_LABEL[inspection.state];

  return (
    <div data-testid="graph-algorithm-visualizer" className="space-y-3.5">
      {/* React Flow Interactive Node-and-Edge Canvas */}
      <div className="cv-stage-canvas rounded-xl overflow-hidden">
        {/* Dedicated Compact Legend & Random Graph Toolbar — Never Overlaps Graph Nodes */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2 border-b border-white/[0.06] bg-[#090E18]/90 font-mono text-[10px] text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" /> Active
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-400" /> Path
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500" /> Visited
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-700 border border-sky-400/70" /> Frontier
            </span>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <span
              data-testid="graph-topology-stats"
              className="hidden sm:inline text-slate-500 tabular-nums"
            >
              {activeGraph.nodes.length}V · {activeGraph.edges.length}E
            </span>
            {isCustomGraph && (
              <button
                type="button"
                data-testid="reset-default-graph-btn"
                onClick={handleResetDefault}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium bg-white/[0.03] border border-white/[0.08] text-slate-300 hover:text-white hover:border-white/[0.18] transition-colors cursor-pointer"
                title="Restore default 8-node graph"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Default</span>
              </button>
            )}
            <button
              type="button"
              data-testid="generate-random-graph-btn"
              onClick={handleGenerateRandom}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-sky-500/15 border border-sky-400/35 text-sky-200 hover:bg-sky-500/25 hover:border-sky-300/60 hover:text-white transition-all cursor-pointer active:scale-[0.98]"
            >
              <Shuffle className="w-3 h-3 text-sky-300" />
              <span>Generate Random Graph</span>
            </button>
          </div>
        </div>

        <div ref={canvasContainerRef} className="relative h-[300px] sm:h-[325px]">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={NODE_TYPES}
            onNodesChange={onNodesChange}
            onNodeClick={(_, node) => setPinnedNodeId(node.id)}
            fitView
            fitViewOptions={{ padding: 0.24, minZoom: 0.4, maxZoom: 1.0 }}
            minZoom={0.38}
            maxZoom={1.65}
            nodesConnectable={false}
            elementsSelectable={false}
            className={`cv-reactflow ${speedBucketClass}`}
          >
            <GraphViewportSync graphId={activeGraph.id} containerRef={canvasContainerRef} />
            <Background
              variant={BackgroundVariant.Dots}
              gap={22}
              size={1.2}
              color="rgba(148, 163, 184, 0.16)"
            />
            <Controls
              showInteractive={false}
              position="bottom-left"
              className="cv-rf-controls"
            />
          </ReactFlow>
        </div>

        {/* Playback Speed Slider Bar for BFS / DFS Traversal Animations */}
        <div
          data-testid="graph-speed-control"
          className="flex flex-wrap items-center gap-3 px-3.5 py-2.5 border-t border-white/[0.06] bg-[#090E18]/92 font-mono text-[11px]"
        >
          <label
            htmlFor="graph-speed-slider"
            className="inline-flex items-center gap-1.5 text-slate-400 shrink-0"
          >
            <Gauge className="w-3.5 h-3.5 text-sky-400" />
            <span>Animation Speed</span>
          </label>

          <div className="flex items-center gap-2 flex-1 min-w-[140px]">
            <span className="text-[10px] text-slate-500 tabular-nums shrink-0">
              {MIN_PLAYBACK_SPEED}x
            </span>
            <input
              id="graph-speed-slider"
              data-testid="graph-speed-slider"
              type="range"
              min={MIN_PLAYBACK_SPEED}
              max={MAX_PLAYBACK_SPEED}
              step={PLAYBACK_SPEED_STEP}
              value={speedMultiplier}
              onChange={(e) => handleSpeedMultiplierChange(Number(e.target.value))}
              aria-label="BFS and DFS traversal playback speed"
              aria-valuetext={`${formatPlaybackSpeed(speedMultiplier)} (${activeSpeedMs} milliseconds per step)`}
              className="cv-range-slider flex-1 min-w-0 cursor-pointer"
            />
            <span className="text-[10px] text-slate-500 tabular-nums shrink-0">
              {MAX_PLAYBACK_SPEED}x
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              data-testid="graph-speed-readout"
              className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-400/35 text-sky-300 font-semibold tabular-nums"
            >
              {formatPlaybackSpeed(speedMultiplier)}
            </span>
            <span
              data-testid="graph-speed-ms"
              className="text-[10px] text-slate-500 tabular-nums w-[46px] text-right"
            >
              {activeSpeedMs}ms
            </span>
            {speedMultiplier !== 1 && (
              <button
                type="button"
                data-testid="graph-speed-reset"
                onClick={() => handleSpeedMultiplierChange(1)}
                className="px-1.5 py-0.5 rounded text-[10px] text-slate-400 hover:text-white bg-white/[0.04] border border-white/[0.08] transition-colors cursor-pointer"
              >
                1.0x
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Real-Time Node Inspection Panel */}
      <div
        data-testid="graph-node-inspector"
        className="rounded-xl cv-inset p-4 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-sky-500/15 border border-sky-400/35 flex items-center justify-center font-mono text-xs font-bold text-sky-300">
              {inspection.id}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-white">
                  Node {inspection.id} Inspector
                </span>
                <span
                  data-testid="inspector-node-status"
                  className={`px-2 py-0.5 rounded text-[10px] font-mono border ${statusBadge.className}`}
                >
                  {statusBadge.text}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                {pinnedNodeId
                  ? 'Pinned node inspection · click another vertex to compare'
                  : 'Following active traversal vertex · click any node to pin'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {onSelectStartNode && inspection.id !== startNodeId && (
              <button
                type="button"
                data-testid="inspector-set-start"
                onClick={() => onSelectStartNode(inspection.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-white/[0.04] border border-white/[0.09] text-sky-300 hover:bg-sky-500/15 hover:border-sky-400/40 transition-colors cursor-pointer"
              >
                <Compass className="w-3 h-3" />
                <span>Set as Start</span>
              </button>
            )}
            {pinnedNodeId && (
              <button
                type="button"
                onClick={() => setPinnedNodeId(null)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] text-slate-400 hover:text-white bg-white/[0.03] border border-white/[0.07] transition-colors cursor-pointer"
                aria-label="Unpin node inspection"
              >
                <X className="w-3 h-3" />
                <span>Auto-follow</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 Structured Node Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
          <div className="px-2.5 py-2 rounded-lg bg-[#090E18] border border-white/[0.06]">
            <div className="text-[10px] text-slate-500">Parent</div>
            <div className="text-slate-100 font-semibold mt-0.5">
              {inspection.parent ?? (inspection.id === startNodeId ? 'root' : '—')}
            </div>
          </div>
          <div className="px-2.5 py-2 rounded-lg bg-[#090E18] border border-white/[0.06]">
            <div className="text-[10px] text-slate-500">Depth / Hops</div>
            <div className="text-sky-300 font-semibold mt-0.5 tabular-nums">
              {inspection.depth !== null ? inspection.depth : '—'}
            </div>
          </div>
          <div className="px-2.5 py-2 rounded-lg bg-[#090E18] border border-white/[0.06]">
            <div className="text-[10px] text-slate-500">Visit Order</div>
            <div className="text-emerald-300 font-semibold mt-0.5 tabular-nums">
              {inspection.visitOrder !== null ? `#${inspection.visitOrder}` : 'Pending'}
            </div>
          </div>
          <div className="px-2.5 py-2 rounded-lg bg-[#090E18] border border-white/[0.06]">
            <div className="text-[10px] text-slate-500">Degree</div>
            <div className="text-slate-200 font-semibold mt-0.5 tabular-nums">
              {inspection.degree} edges
            </div>
          </div>
        </div>

        {/* Real-Time Highlighted Path + Clickable Neighbors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
              <GitBranch className="w-3.5 h-3.5 text-sky-400" />
              <span>Highlighted Path from {startNodeId}</span>
            </div>
            <div
              data-testid="inspector-path-readout"
              className="flex flex-wrap items-center gap-1 font-mono text-xs min-h-[26px]"
            >
              {inspection.pathFromStart.length > 0 ? (
                inspection.pathFromStart.map((nodeId, idx) => (
                  <React.Fragment key={nodeId}>
                    {idx > 0 && <span className="text-slate-600">→</span>}
                    <button
                      type="button"
                      onClick={() => setPinnedNodeId(nodeId)}
                      className={`px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                        nodeId === inspection.id
                          ? 'bg-sky-500/20 border-sky-400/50 text-sky-200 font-bold'
                          : 'bg-white/[0.04] border-white/[0.08] text-slate-300 hover:border-sky-400/40'
                      }`}
                    >
                      {nodeId}
                    </button>
                  </React.Fragment>
                ))
              ) : (
                <span className="text-slate-500 text-[11px]">
                  Not yet reached from {startNodeId}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
              <Crosshair className="w-3.5 h-3.5 text-slate-400" />
              <span>Adjacent Neighbors</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
              {inspection.neighbors.map((nb) => (
                <button
                  key={nb.id}
                  type="button"
                  onClick={() => setPinnedNodeId(nb.id)}
                  className={`px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                    nb.state === 'active'
                      ? 'bg-amber-500/18 border-amber-400/45 text-amber-200'
                      : nb.state === 'visited'
                        ? 'bg-blue-500/15 border-blue-400/40 text-blue-200'
                        : nb.state === 'frontier'
                          ? 'bg-sky-500/15 border-sky-400/40 text-sky-200'
                          : 'bg-white/[0.03] border-white/[0.08] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {nb.id}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Frontier (Queue / Stack) & Traversal Order Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono text-xs">
        <div className="px-3.5 py-2.5 rounded-lg cv-inset flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-slate-400 shrink-0">
            <Layers className="w-3.5 h-3.5 text-sky-400" />
            <span>{frontierLabel}:</span>
          </span>
          <div className="flex flex-wrap justify-end gap-1">
            {step.frontier.length === 0 ? (
              <span className="text-slate-500">empty</span>
            ) : (
              step.frontier.map((id, i) => (
                <button
                  key={`${id}-${i}`}
                  type="button"
                  onClick={() => setPinnedNodeId(id)}
                  className="px-1.5 py-0.5 rounded bg-sky-500/15 border border-sky-400/35 text-sky-300 hover:border-sky-300 cursor-pointer"
                >
                  {id}
                </button>
              ))
            )}
          </div>
        </div>

        <div className="px-3.5 py-2.5 rounded-lg cv-inset flex items-center justify-between gap-2">
          <span className="text-slate-400 shrink-0">Order:</span>
          <div className="flex flex-wrap justify-end items-center gap-1 text-emerald-300">
            {step.order.length === 0 ? (
              <span className="text-slate-500">—</span>
            ) : (
              step.order.map((id, idx) => (
                <React.Fragment key={id}>
                  {idx > 0 && <span className="text-slate-600">→</span>}
                  <button
                    type="button"
                    onClick={() => setPinnedNodeId(id)}
                    className="hover:underline cursor-pointer"
                  >
                    {id}
                  </button>
                </React.Fragment>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GraphAlgorithmVisualizer;
