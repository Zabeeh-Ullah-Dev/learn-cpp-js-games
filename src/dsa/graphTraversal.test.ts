import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGraphAdjacency, generateGraphTraversalSteps } from './visualizers';
import {
  getUndirectedEdgeKey,
  inspectGraphNode,
  reconstructTraversalPath,
} from './graphTraversal';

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
  assert.deepEqual(
    infoB.neighbors.map((n) => n.id),
    ['A', 'D', 'E']
  );

  // Unvisited node at the same early step
  const infoH = inspectGraphNode('H', activeBStep, adj);
  assert.equal(infoH.state, 'unvisited');
  assert.equal(infoH.visitOrder, null);
  assert.deepEqual(infoH.pathFromStart, []);
});
