import type { GraphStep } from './visualizers';

export type GraphNodeState = 'active' | 'visited' | 'frontier' | 'unvisited';

export interface ReconstructedPath {
  nodes: string[];
  edgeKeys: Set<string>;
}

export interface NeighborInspection {
  id: string;
  state: GraphNodeState;
}

export interface GraphNodeInspection {
  id: string;
  state: GraphNodeState;
  visitOrder: number | null;
  depth: number | null;
  parent: string | null;
  degree: number;
  neighbors: NeighborInspection[];
  pathFromStart: string[];
}

/**
 * Canonical undirected edge key so [A, B] and [B, A] match deterministically.
 */
export function getUndirectedEdgeKey(a: string, b: string): string {
  return a < b ? `${a}-${b}` : `${b}-${a}`;
}

/**
 * Resolves the live state of any graph vertex from the current BFS/DFS step.
 */
export function resolveGraphNodeState(nodeId: string, step: GraphStep): GraphNodeState {
  if (step.current === nodeId) return 'active';
  if (step.visited.includes(nodeId)) return 'visited';
  if (step.frontier.includes(nodeId)) return 'frontier';
  return 'unvisited';
}

/**
 * Walks parent pointers from targetId back to the traversal root, returning both
 * the ordered vertex path [start, ..., targetId] and the set of undirected edge keys.
 */
export function reconstructTraversalPath(
  targetId: string | null,
  parentMap: Record<string, string | null> | undefined
): ReconstructedPath {
  const edgeKeys = new Set<string>();
  if (!targetId || !parentMap || !(targetId in parentMap)) {
    return { nodes: [], edgeKeys };
  }

  const reversed: string[] = [];
  const seen = new Set<string>();
  let curr: string | null = targetId;

  while (curr !== null && !seen.has(curr)) {
    seen.add(curr);
    reversed.push(curr);
    const parent: string | null = parentMap[curr] ?? null;
    if (parent !== null) {
      edgeKeys.add(getUndirectedEdgeKey(curr, parent));
    }
    curr = parent;
  }

  return {
    nodes: reversed.reverse(),
    edgeKeys,
  };
}

/**
 * Builds complete real-time inspection telemetry for a clicked graph vertex.
 */
export function inspectGraphNode(
  nodeId: string,
  step: GraphStep,
  adjacency: Record<string, string[]>
): GraphNodeInspection {
  const state = resolveGraphNodeState(nodeId, step);
  const orderIdx = step.order.indexOf(nodeId);
  const visitOrder = orderIdx >= 0 ? orderIdx + 1 : null;
  const parent = nodeId in step.parentMap ? step.parentMap[nodeId] : null;
  const depth = nodeId in step.depthMap ? step.depthMap[nodeId] : null;
  const neighborIds = adjacency[nodeId] ?? [];
  const neighbors: NeighborInspection[] = neighborIds.map((id) => ({
    id,
    state: resolveGraphNodeState(id, step),
  }));
  const { nodes: pathFromStart } = reconstructTraversalPath(nodeId, step.parentMap);

  return {
    id: nodeId,
    state,
    visitOrder,
    depth,
    parent,
    degree: neighborIds.length,
    neighbors,
    pathFromStart,
  };
}

export const MIN_PLAYBACK_SPEED = 0.25;
export const MAX_PLAYBACK_SPEED = 4.0;
export const PLAYBACK_SPEED_STEP = 0.25;
export const BASE_STEP_DELAY_MS = 550;

/**
 * Clamps a speed multiplier into [MIN_PLAYBACK_SPEED, MAX_PLAYBACK_SPEED].
 */
export function clampPlaybackSpeed(multiplier: number): number {
  if (!Number.isFinite(multiplier)) return 1;
  return Math.min(MAX_PLAYBACK_SPEED, Math.max(MIN_PLAYBACK_SPEED, multiplier));
}

/**
 * Converts a playback speed multiplier (e.g. 0.5x, 1x, 2x, 4x) to step interval delay in ms.
 */
export function speedMultiplierToDelayMs(multiplier: number): number {
  const clamped = clampPlaybackSpeed(multiplier);
  return Math.round(BASE_STEP_DELAY_MS / clamped);
}

/**
 * Converts a step delay in ms back into a snapped playback speed multiplier (0.25x steps).
 */
export function delayMsToSpeedMultiplier(delayMs: number): number {
  if (!Number.isFinite(delayMs) || delayMs <= 0) return 1;
  const raw = BASE_STEP_DELAY_MS / delayMs;
  const snapped = Math.round(raw / PLAYBACK_SPEED_STEP) * PLAYBACK_SPEED_STEP;
  return Number(clampPlaybackSpeed(snapped).toFixed(2));
}

/**
 * Formats speed multiplier cleanly for monospace HUD badges (e.g. 0.25x, 1.0x, 2.5x).
 */
export function formatPlaybackSpeed(multiplier: number): string {
  const clamped = clampPlaybackSpeed(multiplier);
  const formatted = Number.isInteger(clamped * 2) ? clamped.toFixed(1) : clamped.toFixed(2);
  return `${formatted}x`;
}

/**
 * Computes responsive CSS transition and SVG dash durations scaled to the active playback cadence.
 */
export function computeGraphAnimationTimings(delayMs: number): {
  transitionMs: number;
  dashDurationMs: number;
} {
  const safeDelay = Number.isFinite(delayMs) && delayMs > 0 ? delayMs : BASE_STEP_DELAY_MS;
  const transitionMs = Math.min(340, Math.max(70, Math.round(safeDelay * 0.34)));
  const dashDurationMs = Math.min(1400, Math.max(220, Math.round(safeDelay * 0.9)));
  return { transitionMs, dashDurationMs };
}

