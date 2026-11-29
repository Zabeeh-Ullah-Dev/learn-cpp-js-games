import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGraphAdjacency, generateGraphTraversalSteps } from './visualizers';
import { BASE_STEP_DELAY_MS, DEFAULT_GRAPH_DATA, MAX_PLAYBACK_SPEED, MIN_PLAYBACK_SPEED, computeGraphAnimationTimings, computeGraphTraversalStats, computeNodeEntranceDelay, delayMsToSpeedMultiplier, formatPlaybackSpeed, generateRandomConnectedGraph, getUndirectedEdgeKey, inspectGraphNode, isGraphConnected, reconstructTraversalPath, speedMultiplierToDelayMs, } from './graphTraversal';
test('getUndirectedEdgeKey normalizes edge direction', () => {
    assert.equal(getUndirectedEdgeKey('B', 'A'), 'A-B');
    assert.equal(getUndirectedEdgeKey('A', 'B'), 'A-B');
});
test('BFS traversal builds shortest-hop parentMap and reconstructs exact paths', () => {
    const steps = generateGraphTraversalSteps('bfs', 'A');
    const finalStep = steps[steps.length - 1];
    assert.equal(finalStep.parentMap.A, null);
    assert.equal(finalStep.depthMap.A, 0);
    assert.equal(finalStep.depthMap.B, 1);
    assert.equal(finalStep.depthMap.C, 1);
    assert.equal(finalStep.depthMap.E, 2);
    assert.equal(finalStep.depthMap.H, 3);
    const pathToH = reconstructTraversalPath('H', finalStep.parentMap);
    assert.equal(pathToH.nodes[0], 'A');
    assert.equal(pathToH.nodes[pathToH.nodes.length - 1], 'H');
    assert.equal(pathToH.nodes.length, 4); // 3 hops
    assert.equal(pathToH.edgeKeys.size, 3);
});
test('DFS traversal tracks discovery parents and traversed edges cleanly', () => {
    const steps = generateGraphTraversalSteps('dfs', 'A');
    const finalStep = steps[steps.length - 1];
    assert.equal(finalStep.order.length, 8);
    assert.equal(finalStep.traversedEdges.length, 7); // spanning tree has V - 1 = 7 edges
    const pathToG = reconstructTraversalPath('G', finalStep.parentMap);
    assert.equal(pathToG.nodes[0], 'A');
    assert.equal(pathToG.nodes[pathToG.nodes.length - 1], 'G');
    assert.ok(pathToG.edgeKeys.size >= 2);
});
test('inspectGraphNode returns accurate live status, neighbors, depth, and path', () => {
    const adj = buildGraphAdjacency();
    const steps = generateGraphTraversalSteps('bfs', 'A');
    // Mid-traversal step where B is dequeued (active)
    const activeBStep = steps.find((s) => s.current === 'B');
    assert.ok(activeBStep);
    const infoB = inspectGraphNode('B', activeBStep, adj);
    assert.equal(infoB.state, 'active');
    assert.equal(infoB.parent, 'A');
    assert.equal(infoB.depth, 1);
    assert.equal(infoB.visitOrder, 2);
    assert.deepEqual(infoB.pathFromStart, ['A', 'B']);
    assert.deepEqual(infoB.neighbors.map((n) => n.id), ['A', 'D', 'E']);
    // Unvisited node at the same early step
    const infoH = inspectGraphNode('H', activeBStep, adj);
    assert.equal(infoH.state, 'unvisited');
    assert.equal(infoH.visitOrder, null);
    assert.deepEqual(infoH.pathFromStart, []);
});
test('playback speed conversions clamp bounds and round-trip accurately', () => {
    assert.equal(speedMultiplierToDelayMs(1), BASE_STEP_DELAY_MS);
    assert.equal(speedMultiplierToDelayMs(0.25), 2200);
    assert.equal(speedMultiplierToDelayMs(2), 275);
    assert.equal(speedMultiplierToDelayMs(4), 138);
    // Out-of-bounds values clamp cleanly
    assert.equal(speedMultiplierToDelayMs(0.01), speedMultiplierToDelayMs(MIN_PLAYBACK_SPEED));
    assert.equal(speedMultiplierToDelayMs(99), speedMultiplierToDelayMs(MAX_PLAYBACK_SPEED));
    // Round-trip from ms back to snapped 0.25x increments
    assert.equal(delayMsToSpeedMultiplier(2200), 0.25);
    assert.equal(delayMsToSpeedMultiplier(1100), 0.5);
    assert.equal(delayMsToSpeedMultiplier(550), 1);
    assert.equal(delayMsToSpeedMultiplier(275), 2);
    assert.equal(delayMsToSpeedMultiplier(138), 4);
    assert.equal(formatPlaybackSpeed(0.25), '0.25x');
    assert.equal(formatPlaybackSpeed(1), '1.0x');
    assert.equal(formatPlaybackSpeed(2.5), '2.5x');
});
test('computeGraphAnimationTimings scales transitions monotonically with delayMs', () => {
    const fast = computeGraphAnimationTimings(138);
    const normal = computeGraphAnimationTimings(550);
    const slow = computeGraphAnimationTimings(2200);
    assert.ok(fast.transitionMs < normal.transitionMs);
    assert.ok(normal.transitionMs < slow.transitionMs);
    assert.ok(fast.dashDurationMs < normal.dashDurationMs);
    assert.ok(normal.dashDurationMs < slow.dashDurationMs);
});
test('generateRandomConnectedGraph always produces valid connected graphs traversable by BFS and DFS', () => {
    // Deterministic LCG PRNG across 25 distinct seeds
    for (let seed = 1; seed <= 25; seed++) {
        let s = seed * 1664525 + 1013904223;
        const rng = () => {
            s = (s * 1664525 + 1013904223) >>> 0;
            return s / 0x100000000;
        };
        const g = generateRandomConnectedGraph({ minNodes: 6, maxNodes: 9, rng });
        assert.ok(g.nodes.length >= 6 && g.nodes.length <= 9);
        assert.ok(g.edges.length >= g.nodes.length - 1);
        assert.equal(isGraphConnected(g.nodes, g.edges), true);
        // No self-loops and no duplicate undirected edges
        const seen = new Set();
        const nodeIds = new Set(g.nodes.map((n) => n.id));
        for (const e of g.edges) {
            assert.notEqual(e.from, e.to);
            assert.ok(nodeIds.has(e.from) && nodeIds.has(e.to));
            const key = getUndirectedEdgeKey(e.from, e.to);
            assert.equal(seen.has(key), false);
            seen.add(key);
        }
        // Both BFS and DFS must visit every single vertex cleanly
        const bfsSteps = generateGraphTraversalSteps('bfs', g.nodes[0].id, g);
        const dfsSteps = generateGraphTraversalSteps('dfs', g.nodes[0].id, g);
        assert.equal(bfsSteps[bfsSteps.length - 1].order.length, g.nodes.length);
        assert.equal(dfsSteps[dfsSteps.length - 1].order.length, g.nodes.length);
    }
});
test('computeGraphTraversalStats calculates live time complexity, visited count, and path length', () => {
    const bfsSteps = generateGraphTraversalSteps('bfs', 'A', DEFAULT_GRAPH_DATA);
    const firstStep = bfsSteps[0];
    const finalStep = bfsSteps[bfsSteps.length - 1];
    const startPath = reconstructTraversalPath('A', firstStep.parentMap);
    const startStats = computeGraphTraversalStats({
        mode: 'bfs',
        step: firstStep,
        graph: DEFAULT_GRAPH_DATA,
        highlightedPath: startPath,
        stepIndex: 0,
        totalSteps: bfsSteps.length,
    });
    assert.equal(startStats.timeComplexityBigO, 'O(V + E)');
    assert.equal(startStats.timeComplexityExpanded, 'O(8 + 10)');
    assert.equal(startStats.spaceComplexityBigO, 'O(V)');
    assert.equal(startStats.visitedCount, 1);
    assert.equal(startStats.pathHops, 0);
    assert.equal(startStats.pathNodeCount, 1);
    assert.equal(startStats.stepProgressPct, 0);
    const endPath = reconstructTraversalPath('H', finalStep.parentMap);
    const endStats = computeGraphTraversalStats({
        mode: 'bfs',
        step: finalStep,
        graph: DEFAULT_GRAPH_DATA,
        highlightedPath: endPath,
        stepIndex: bfsSteps.length - 1,
        totalSteps: bfsSteps.length,
    });
    assert.equal(endStats.visitedCount, 8);
    assert.equal(endStats.visitedPct, 100);
    assert.equal(endStats.pathHops, 3); // A -> C -> F -> H or A -> B -> E -> H
    assert.equal(endStats.pathNodeCount, 4);
    assert.equal(endStats.stepProgressPct, 100);
    assert.ok(endStats.traversedEdgesCount >= 7);
});
test('computeNodeEntranceDelay produces monotonic, bounded stagger delays for graph nodes', () => {
    assert.equal(computeNodeEntranceDelay(-3), 0);
    assert.equal(computeNodeEntranceDelay(0), 0);
    assert.equal(computeNodeEntranceDelay(1), 0.05);
    assert.equal(computeNodeEntranceDelay(4), 0.2);
    assert.ok(computeNodeEntranceDelay(2) < computeNodeEntranceDelay(5));
    assert.equal(computeNodeEntranceDelay(20), 0.45);
});
