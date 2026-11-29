import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_KNAPSACK_ITEMS, generateBalancedParensSteps, generateDijkstraSteps, generateHeapSortSteps, generateKnapsackSteps, generateNQueensSteps, generateQueueSteps, generateSelectionSortSteps, } from './advancedVisualizers';
test('Selection Sort and Heap Sort accurately sort custom arrays', () => {
    const input = [42, 11, 89, 5, 27, 63, 19];
    const expected = [...input].sort((a, b) => a - b);
    const selSteps = generateSelectionSortSteps(input);
    assert.deepEqual(selSteps[selSteps.length - 1].array, expected);
    const heapSteps = generateHeapSortSteps(input);
    assert.deepEqual(heapSteps[heapSteps.length - 1].array, expected);
});
test('Dijkstra computes exact shortest distances from A', () => {
    const steps = generateDijkstraSteps('A');
    const finalStep = steps[steps.length - 1];
    // A->C (2), C->B (1)=>B=3, B->D (5)=>D=8, D->E (2)=>E=10, E->F (3)=>F=13
    assert.equal(finalStep.distances.A, 0);
    assert.equal(finalStep.distances.C, 2);
    assert.equal(finalStep.distances.B, 3);
    assert.equal(finalStep.distances.D, 8);
    assert.equal(finalStep.distances.E, 10);
    assert.equal(finalStep.distances.F, 13);
});
test('Balanced Parentheses stack visualizer detects valid and invalid expressions', () => {
    const validSteps = generateBalancedParensSteps('{[()]}');
    assert.equal(validSteps[validSteps.length - 1].valid, true);
    const invalidSteps = generateBalancedParensSteps('([)]');
    assert.equal(invalidSteps[invalidSteps.length - 1].valid, false);
});
test('Queue FIFO visualizer drains items in strict arrival order', () => {
    const input = [11, 22, 33, 44, 55];
    const steps = generateQueueSteps(input);
    const last = steps[steps.length - 1];
    assert.deepEqual(last.queue, []);
    assert.deepEqual(last.dequeued, input);
});
test('0/1 Knapsack DP computes exact optimal value', () => {
    const steps = generateKnapsackSteps(DEFAULT_KNAPSACK_ITEMS, 7);
    const finalStep = steps[steps.length - 1];
    // Best for cap 7: Item 1 (wt 2, val 3) + Item 4 (wt 5, val 8) = 11
    assert.equal(finalStep.dp[DEFAULT_KNAPSACK_ITEMS.length][7], 11);
});
test('N-Queens Backtracking finds conflict-free solution for 4-Queens and 5-Queens', () => {
    for (const size of [4, 5]) {
        const steps = generateNQueensSteps(size);
        const last = steps[steps.length - 1];
        assert.equal(last.solved, true);
        assert.equal(last.queens.length, size);
        assert.equal(last.queens.every((c) => c !== null), true);
        // Verify no conflicts
        for (let r1 = 0; r1 < size; r1++) {
            for (let r2 = r1 + 1; r2 < size; r2++) {
                const c1 = last.queens[r1];
                const c2 = last.queens[r2];
                assert.notEqual(c1, c2);
                assert.notEqual(Math.abs(c1 - c2), Math.abs(r1 - r2));
            }
        }
    }
});
