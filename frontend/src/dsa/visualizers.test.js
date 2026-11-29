import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBst, generateBinarySearchSteps, generateBstSearchSteps, generateBstTraversalSteps, generateGraphTraversalSteps, generateLinkedListReverseSteps, generateSortingSteps, layoutBstNodes, } from './visualizers';
test('All 4 sorting algorithms sort unsorted input accurately', () => {
    const input = [42, 17, 89, 5, 63, 28, 11];
    const expected = [5, 11, 17, 28, 42, 63, 89];
    for (const algo of ['bubble', 'insertion', 'quick', 'merge']) {
        const steps = generateSortingSteps(algo, input);
        assert.ok(steps.length > 2, `${algo} should emit multiple animation frames`);
        assert.deepEqual(steps[steps.length - 1].array, expected, `${algo} final array must be sorted`);
    }
});
test('Binary search locates present target and reports missing target', () => {
    const arr = [4, 11, 18, 25, 34, 49, 62, 77];
    const foundSteps = generateBinarySearchSteps(arr, 49);
    assert.equal(foundSteps[foundSteps.length - 1].foundIndex, 5);
    const missingSteps = generateBinarySearchSteps(arr, 50);
    assert.equal(missingSteps[missingSteps.length - 1].foundIndex, null);
    assert.equal(missingSteps[missingSteps.length - 1].stateLabel, 'Not Found');
});
test('BST inorder traversal returns sorted values and search locates target', () => {
    const root = buildBst([50, 30, 70, 20, 40, 60, 80]);
    const layout = layoutBstNodes(root);
    assert.equal(layout.length, 7);
    const inorder = generateBstTraversalSteps(root, 'inorder');
    assert.deepEqual(inorder[inorder.length - 1].outputValues, [20, 30, 40, 50, 60, 70, 80]);
    const search = generateBstSearchSteps(root, 60);
    assert.equal(search[search.length - 1].stateLabel, 'Found');
});
test('Graph BFS and DFS visit all reachable nodes cleanly', () => {
    const bfs = generateGraphTraversalSteps('bfs', 'A');
    const dfs = generateGraphTraversalSteps('dfs', 'A');
    assert.equal(bfs[bfs.length - 1].order.length, 8);
    assert.equal(dfs[dfs.length - 1].order.length, 8);
    assert.equal(bfs[bfs.length - 1].order[0], 'A');
    assert.equal(dfs[dfs.length - 1].order[0], 'A');
});
test('Linked list reverse rewires all node pointers', () => {
    const steps = generateLinkedListReverseSteps([10, 20, 30, 40]);
    const last = steps[steps.length - 1];
    assert.equal(last.stateLabel, 'Reversed');
    assert.deepEqual(last.reversedEdges, [0, 1, 2, 3]);
    assert.equal(last.prevIdx, 3);
});
