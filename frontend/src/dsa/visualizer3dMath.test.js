import test from 'node:test';
import assert from 'node:assert/strict';
import { computeCardTilt } from '../utils/webgl';
import { computeBst3DLayout, computeLinearRowPositions, computeSortingBarLayouts, projectGraphNodeTo3D, } from './visualizer3dMath';
import { buildBst } from './visualizers';
test('computeCardTilt returns centered zero tilt and clamps out-of-bounds pointers', () => {
    const rect = { left: 100, top: 200, width: 400, height: 200 };
    const center = computeCardTilt(300, 300, rect, 6);
    assert.equal(center.rotateX, 0);
    assert.equal(center.rotateY, 0);
    assert.equal(center.glowX, 50);
    assert.equal(center.glowY, 50);
    const farCorner = computeCardTilt(999, -50, rect, 6);
    assert.equal(farCorner.rotateY, 6);
    assert.equal(farCorner.rotateX, 6);
    assert.equal(farCorner.glowX, 100);
    assert.equal(farCorner.glowY, 0);
});
test('computeSortingBarLayouts centers pillars symmetrically and scales heights monotonically', () => {
    const bars = computeSortingBarLayouts([10, 50, 100]);
    assert.equal(bars.length, 3);
    assert.equal(bars[0].x, -bars[2].x);
    assert.equal(bars[1].x, 0);
    assert.ok(bars[0].height < bars[1].height && bars[1].height < bars[2].height);
});
test('computeLinearRowPositions spaces slots symmetrically around origin', () => {
    const slots = computeLinearRowPositions(5, 1.2);
    assert.deepEqual(slots, [-2.4, -1.2, 0, 1.2, 2.4]);
});
test('computeBst3DLayout places root above children with distinct spatial coordinates', () => {
    const root = buildBst([50, 30, 70, 20, 40]);
    const nodes = computeBst3DLayout(root);
    assert.equal(nodes.length, 5);
    const rootNode = nodes.find((n) => n.value === 50);
    const leftChild = nodes.find((n) => n.value === 30);
    const rightChild = nodes.find((n) => n.value === 70);
    assert.ok(rootNode.pos.y > leftChild.pos.y);
    assert.ok(leftChild.pos.x < rootNode.pos.x);
    assert.ok(rightChild.pos.x > rootNode.pos.x);
});
test('projectGraphNodeTo3D maps graph nodes into bounded 3D space with z depth', () => {
    const p0 = projectGraphNodeTo3D({ id: 'A', x: 90, y: 150 }, 0);
    const p1 = projectGraphNodeTo3D({ id: 'B', x: 490, y: 150 }, 1);
    assert.ok(p0.x < 0 && p1.x > 0);
    assert.notEqual(p0.z, p1.z);
});
