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
