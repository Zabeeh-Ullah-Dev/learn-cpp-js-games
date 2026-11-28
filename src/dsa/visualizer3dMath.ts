import type { BstNode } from './visualizers';
import { layoutBstNodes } from './visualizers';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface SortingBarLayout {
  index: number;
  value: number;
  x: number;
  height: number;
  width: number;
}

/**
 * Computes centered 3D pillar positions & calibrated heights for sorting arrays.
 */
export function computeSortingBarLayouts(
  values: number[],
  maxHeight = 3.4,
  minHeight = 0.42
): SortingBarLayout[] {
  if (values.length === 0) return [];
  const maxVal = Math.max(...values.map((v) => Math.abs(v)), 1);
  const count = values.length;
  const span = Math.min(8.6, Math.max(4.4, count * 0.92));
  const step = count > 1 ? span / (count - 1) : 0;
  const width = Math.max(0.38, Math.min(0.72, (span / Math.max(count, 1)) * 0.68));

  return values.map((val, idx) => {
    const ratio = Math.max(0, Math.abs(val) / maxVal);
    const height = Number((minHeight + ratio * (maxHeight - minHeight)).toFixed(3));
    const x = Number((-span / 2 + idx * step).toFixed(3));
    return { index: idx, value: val, x, height, width };
  });
}

/**
 * Computes centered horizontal 3D slot coordinates for arrays, binary search,
 * linked lists, and FIFO queues.
 */
export function computeLinearRowPositions(count: number, spacing = 1.25): number[] {
  if (count <= 0) return [];
  const total = (count - 1) * spacing;
  return Array.from({ length: count }, (_, i) => Number((-total / 2 + i * spacing).toFixed(3)));
}

export interface BstNode3D {
  id: number;
  value: number;
  parentId: number | null;
  pos: Vec3Tuple;
}

/**
 * Maps the 2D BST layout onto a sculpted 3D spatial hierarchy with depth layering
 * so orbiting reveals clean 3D structure without branch overlap.
 */
export function computeBst3DLayout(root: BstNode | null): BstNode3D[] {
  const flat = layoutBstNodes(root);
  return flat.map((n) => {
    const level = Math.max(0, (n.y - 42) / 68);
    const x = Number((((n.x - 300) / 300) * 4.4).toFixed(3));
    const y = Number((2.2 - ((n.y - 42) / 240) * 3.4).toFixed(3));
    const z = Number((Math.sin(n.value * 0.13) * 0.45 - level * 0.18).toFixed(3));
    return {
      id: n.id,
      value: n.value,
      parentId: n.parentId,
      pos: { x, y, z },
    };
  });
}

/**
 * Projects 2D graph diagram node coordinates into a sculpted 3D geodesic stage
 * with deliberate z-depth variation for spatial legibility.
 */
export function projectGraphNodeTo3D(
  node: { id: string; x: number; y: number },
  index: number
): Vec3Tuple {
  const x = Number((((node.x - 290) / 260) * 4.1).toFixed(3));
  const y = Number((1.45 - ((node.y - 60) / 210) * 2.55).toFixed(3));
  const z = Number((((index % 3) - 1) * 0.72).toFixed(3));
  return { x, y, z };
}
