import { SAMPLE_GRAPH_EDGES, SAMPLE_GRAPH_NODES, buildGraphAdjacency, } from './visualizers';
export const DEFAULT_GRAPH_DATA = {
    id: 'default-graph',
    nodes: SAMPLE_GRAPH_NODES,
    edges: SAMPLE_GRAPH_EDGES,
};
/**
 * Canonical undirected edge key so [A, B] and [B, A] match deterministically.
 */
export function getUndirectedEdgeKey(a, b) {
    return a < b ? `${a}-${b}` : `${b}-${a}`;
}
/**
 * Resolves the live state of any graph vertex from the current BFS/DFS step.
 */
export function resolveGraphNodeState(nodeId, step) {
    if (step.current === nodeId)
        return 'active';
    if (step.visited.includes(nodeId))
        return 'visited';
    if (step.frontier.includes(nodeId))
        return 'frontier';
    return 'unvisited';
}
/**
 * Walks parent pointers from targetId back to the traversal root, returning both
 * the ordered vertex path [start, ..., targetId] and the set of undirected edge keys.
 */
export function reconstructTraversalPath(targetId, parentMap) {
    const edgeKeys = new Set();
    if (!targetId || !parentMap || !(targetId in parentMap)) {
        return { nodes: [], edgeKeys };
    }
    const reversed = [];
    const seen = new Set();
    let curr = targetId;
    while (curr !== null && !seen.has(curr)) {
        seen.add(curr);
        reversed.push(curr);
        const parent = parentMap[curr] ?? null;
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
export function inspectGraphNode(nodeId, step, adjacency) {
    const state = resolveGraphNodeState(nodeId, step);
    const orderIdx = step.order.indexOf(nodeId);
    const visitOrder = orderIdx >= 0 ? orderIdx + 1 : null;
    const parent = nodeId in step.parentMap ? step.parentMap[nodeId] : null;
    const depth = nodeId in step.depthMap ? step.depthMap[nodeId] : null;
    const neighborIds = adjacency[nodeId] ?? [];
    const neighbors = neighborIds.map((id) => ({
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
export function clampPlaybackSpeed(multiplier) {
    if (!Number.isFinite(multiplier))
        return 1;
    return Math.min(MAX_PLAYBACK_SPEED, Math.max(MIN_PLAYBACK_SPEED, multiplier));
}
/**
 * Converts a playback speed multiplier (e.g. 0.5x, 1x, 2x, 4x) to step interval delay in ms.
 */
export function speedMultiplierToDelayMs(multiplier) {
    const clamped = clampPlaybackSpeed(multiplier);
    return Math.round(BASE_STEP_DELAY_MS / clamped);
}
/**
 * Converts a step delay in ms back into a snapped playback speed multiplier (0.25x steps).
 */
export function delayMsToSpeedMultiplier(delayMs) {
    if (!Number.isFinite(delayMs) || delayMs <= 0)
        return 1;
    const raw = BASE_STEP_DELAY_MS / delayMs;
    const snapped = Math.round(raw / PLAYBACK_SPEED_STEP) * PLAYBACK_SPEED_STEP;
    return Number(clampPlaybackSpeed(snapped).toFixed(2));
}
/**
 * Formats speed multiplier cleanly for monospace HUD badges (e.g. 0.25x, 1.0x, 2.5x).
 */
export function formatPlaybackSpeed(multiplier) {
    const clamped = clampPlaybackSpeed(multiplier);
    const formatted = Number.isInteger(clamped * 2) ? clamped.toFixed(1) : clamped.toFixed(2);
    return `${formatted}x`;
}
/**
 * Computes responsive CSS transition and SVG dash durations scaled to the active playback cadence.
 */
export function computeGraphAnimationTimings(delayMs) {
    const safeDelay = Number.isFinite(delayMs) && delayMs > 0 ? delayMs : BASE_STEP_DELAY_MS;
    const transitionMs = Math.min(340, Math.max(70, Math.round(safeDelay * 0.34)));
    const dashDurationMs = Math.min(1400, Math.max(220, Math.round(safeDelay * 0.9)));
    return { transitionMs, dashDurationMs };
}
const VERTEX_ALPHABET = 'ABCDEFGHIJKL';
/**
 * Verifies via BFS whether an undirected graph has all vertices in a single connected component.
 */
export function isGraphConnected(nodes, edges) {
    if (nodes.length <= 1)
        return true;
    const adj = buildGraphAdjacency(nodes, edges);
    const visited = new Set([nodes[0].id]);
    const queue = [nodes[0].id];
    while (queue.length > 0) {
        const u = queue.shift();
        for (const v of adj[u] ?? []) {
            if (!visited.has(v)) {
                visited.add(v);
                queue.push(v);
            }
        }
    }
    return visited.size === nodes.length;
}
let randomGraphCounter = 0;
/**
 * Generates a new valid, connected, well-spaced undirected graph with 6–9 vertices
 * and a spanning tree plus 2–5 realistic nearby cycle edges.
 */
export function generateRandomConnectedGraph(options) {
    const rng = options?.rng ?? Math.random;
    const minNodes = Math.max(4, Math.min(10, options?.minNodes ?? 6));
    const maxNodes = Math.max(minNodes, Math.min(10, options?.maxNodes ?? 9));
    const count = minNodes + Math.floor(rng() * (maxNodes - minNodes + 1));
    const ids = Array.from({ length: count }, (_, i) => VERTEX_ALPHABET[i]);
    // Lay out nodes across 3–4 organic layered columns with safe vertical separation
    const cols = count >= 8 ? 4 : 3;
    const xMin = 88;
    const xMax = 492;
    const yMin = 56;
    const yMax = 258;
    const colBuckets = Array.from({ length: cols }, () => []);
    // Place start vertex A on the far left for natural left-to-right visual flow
    colBuckets[0].push(ids[0]);
    for (let i = 1; i < count; i++) {
        // Distribute remaining vertices evenly across columns 1..cols-1 (or 0..cols-1)
        const bucketIdx = i === count - 1 ? cols - 1 : 1 + ((i - 1) % (cols - 1));
        colBuckets[bucketIdx].push(ids[i]);
    }
    const nodes = [];
    for (let c = 0; c < cols; c++) {
        const bucket = colBuckets[c];
        const baseX = xMin + (c / Math.max(1, cols - 1)) * (xMax - xMin);
        for (let r = 0; r < bucket.length; r++) {
            const baseY = bucket.length === 1
                ? (yMin + yMax) / 2
                : yMin + (r / (bucket.length - 1)) * (yMax - yMin);
            const jitterX = Math.round((rng() - 0.5) * 34);
            const jitterY = Math.round((rng() - 0.5) * 26);
            nodes.push({
                id: bucket[r],
                x: Math.round(Math.min(xMax + 10, Math.max(xMin - 10, baseX + jitterX))),
                y: Math.round(Math.min(yMax + 8, Math.max(yMin - 8, baseY + jitterY))),
            });
        }
    }
    // Sort nodes by ID so A..I stay in canonical order
    nodes.sort((a, b) => a.id.localeCompare(b.id));
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const distBetween = (aId, bId) => {
        const a = byId.get(aId);
        const b = byId.get(bId);
        return Math.hypot(a.x - b.x, a.y - b.y);
    };
    // Step 1: Build a guaranteed connected random spanning tree (preferring spatially close parents for clarity)
    const edgeKeys = new Set();
    const edges = [];
    const addEdge = (u, v) => {
        if (u === v)
            return false;
        const key = getUndirectedEdgeKey(u, v);
        if (edgeKeys.has(key))
            return false;
        edgeKeys.add(key);
        const [from, to] = u < v ? [u, v] : [v, u];
        edges.push({ from, to });
        return true;
    };
    // Fisher-Yates shuffle of non-start vertices
    const shuffled = [...ids];
    for (let i = shuffled.length - 1; i > 1; i--) {
        const j = 1 + Math.floor(rng() * i);
        const tmp = shuffled[i];
        shuffled[i] = shuffled[j];
        shuffled[j] = tmp;
    }
    const connected = [shuffled[0]];
    for (let i = 1; i < shuffled.length; i++) {
        const currId = shuffled[i];
        // Pick among the 3 closest already-connected vertices for clean, readable planar-ish topology
        const candidates = [...connected].sort((a, b) => distBetween(currId, a) - distBetween(currId, b));
        const poolSize = Math.min(candidates.length, 3);
        const parentId = candidates[Math.floor(rng() * poolSize)];
        addEdge(parentId, currId);
        connected.push(currId);
    }
    // Step 2: Add 2–5 realistic cycle/shortcut edges preferring shorter spatial distances
    const allPossiblePairs = [];
    for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
            const key = getUndirectedEdgeKey(ids[i], ids[j]);
            if (!edgeKeys.has(key)) {
                allPossiblePairs.push({
                    u: ids[i],
                    v: ids[j],
                    dist: distBetween(ids[i], ids[j]),
                });
            }
        }
    }
    allPossiblePairs.sort((a, b) => a.dist - b.dist);
    const extraCount = 2 + Math.floor(rng() * Math.min(4, Math.max(1, count - 3)));
    const topPool = allPossiblePairs.slice(0, Math.min(allPossiblePairs.length, extraCount * 3));
    for (let k = 0; k < extraCount && topPool.length > 0; k++) {
        const pickIdx = Math.floor(rng() * topPool.length);
        const picked = topPool.splice(pickIdx, 1)[0];
        addEdge(picked.u, picked.v);
    }
    randomGraphCounter += 1;
    return {
        id: `random-graph-${Date.now()}-${randomGraphCounter}`,
        nodes,
        edges,
    };
}
/**
 * Computes real-time calculation metrics for the GraphAlgorithmVisualizer stats panel
 * (time/space complexity with live V & E counts, visited node coverage, active path length,
 * frontier load, traversed edges, and max traversal depth).
 */
export function computeGraphTraversalStats(params) {
    const { mode, step, graph, highlightedPath, stepIndex, totalSteps } = params;
    const vertexCount = Math.max(1, graph.nodes.length);
    const edgeCount = graph.edges.length;
    const complexityBound = vertexCount + edgeCount;
    const uniqueVisited = new Set(step.visited);
    const visitedCount = Math.min(vertexCount, uniqueVisited.size);
    const visitedPct = Math.round((visitedCount / vertexCount) * 100);
    const pathNodes = highlightedPath.nodes;
    const pathNodeCount = pathNodes.length;
    const pathHops = Math.max(0, pathNodeCount - 1);
    const pathLabel = mode === 'bfs' ? 'Shortest Path (BFS)' : 'Discovery Path (DFS)';
    const uniqueTraversedEdges = new Set();
    for (const [u, v] of step.traversedEdges ?? []) {
        uniqueTraversedEdges.add(getUndirectedEdgeKey(u, v));
    }
    const traversedEdgesCount = uniqueTraversedEdges.size;
    const frontierSize = step.frontier.length;
    const frontierName = mode === 'bfs' ? 'FIFO Queue' : 'LIFO Stack';
    let maxDepthReached = 0;
    for (const depth of Object.values(step.depthMap ?? {})) {
        if (typeof depth === 'number' && depth > maxDepthReached) {
            maxDepthReached = depth;
        }
    }
    const operationsExecuted = visitedCount + traversedEdgesCount;
    const stepProgressPct = typeof stepIndex === 'number' && typeof totalSteps === 'number' && totalSteps > 1
        ? Math.round((Math.min(totalSteps - 1, Math.max(0, stepIndex)) / (totalSteps - 1)) * 100)
        : visitedPct;
    return {
        timeComplexityBigO: 'O(V + E)',
        timeComplexityExpanded: `O(${vertexCount} + ${edgeCount})`,
        spaceComplexityBigO: 'O(V)',
        spaceComplexityExpanded: `O(${vertexCount})`,
        vertexCount,
        edgeCount,
        complexityBound,
        visitedCount,
        visitedPct,
        pathHops,
        pathNodeCount,
        pathNodes,
        pathLabel,
        traversedEdgesCount,
        frontierSize,
        frontierName,
        maxDepthReached,
        operationsExecuted,
        stepProgressPct,
    };
}
/**
 * Computes a bounded staggered Framer Motion entrance delay (in seconds) for each
 * vertex in a newly generated graph so nodes ripple cleanly onto the canvas.
 */
export function computeNodeEntranceDelay(nodeIndex) {
    const safeIndex = Math.max(0, Math.floor(nodeIndex));
    return Number(Math.min(0.45, safeIndex * 0.05).toFixed(3));
}
