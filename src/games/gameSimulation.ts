export const LANE_COUNT = 3;
export const RACER_LANE_WIDTH = 2.85;
export const RUNNER_LANE_WIDTH = 2.35;

export const RACE_DISTANCE_M = 2800;
export const RACE_TIME_SEC = 75;

/**
 * Converts a continuous lane coordinate in [0, 2] to world X centered at 0.
 * Lane 0 = Left (-laneWidth), Lane 1 = Center (0), Lane 2 = Right (+laneWidth).
 */
export function laneToWorldX(lane: number, laneWidth: number): number {
  return (lane - 1) * laneWidth;
}

/**
 * Clamps integer lane index safely within [0, LANE_COUNT - 1].
 */
export function clampLane(lane: number): number {
  return Math.max(0, Math.min(LANE_COUNT - 1, Math.round(lane)));
}

/**
 * Accurate 3D longitudinal + lateral AABB collision check for Turbo Code Racer.
 * Player car sits at z = 0 with half-width ~0.88 and half-length ~1.95.
 * Rival car approaches from negative Z toward positive Z.
 */
export function checkRacerCollision(
  playerX: number,
  rivalX: number,
  rivalZ: number,
  lateralThreshold = 1.48,
  zMin = -3.4,
  zMax = 3.1
): boolean {
  return (
    rivalZ >= zMin &&
    rivalZ <= zMax &&
    Math.abs(playerX - rivalX) < lateralThreshold
  );
}

/**
 * Returns true if the rival has been cleanly overtaken (passed behind player).
 */
export function isRivalOvertaken(rivalZ: number): boolean {
  return rivalZ > 3.6;
}

/**
 * Smooth parabolic jump height curve for progress t in [0, 1].
 * Returns 0 at start and end, peaking at maxHeight at t = 0.5.
 */
export function computeJumpArcY(progress01: number, maxHeight = 2.45): number {
  const t = Math.max(0, Math.min(1, progress01));
  return Math.sin(t * Math.PI) * maxHeight;
}

/**
 * Accurate 3D pickup detection for golden temple relics.
 * Runner sits at z = 0; relics approach from negative Z toward positive Z.
 */
export function checkRelicPickup(
  playerX: number,
  relicX: number,
  relicZ: number,
  lateralThreshold = 1.25,
  zMin = -1.6,
  zMax = 1.5
): boolean {
  return (
    relicZ >= zMin &&
    relicZ <= zMax &&
    Math.abs(playerX - relicX) < lateralThreshold
  );
}

export type HazardResolution = 'none' | 'cleared-pass' | 'hit';

/**
 * Resolves temple hazard interaction accurately as the obstacle reaches the runner at z = 0.
 */
export function resolveTempleHazard(
  hazardZ: number,
  cleared: boolean,
  alreadyHit: boolean
): HazardResolution {
  if (hazardZ < -0.55) return 'none';
  if (cleared) return 'cleared-pass';
  if (!alreadyHit && hazardZ >= -0.55 && hazardZ <= 1.2) return 'hit';
  return 'none';
}

/**
 * Computes race completion percentage as an integer in [0, 100].
 */
export function computeRaceProgressPct(distanceM: number, totalM = RACE_DISTANCE_M): number {
  if (totalM <= 0) return 100;
  return Math.max(0, Math.min(100, Math.round((distanceM / totalM) * 100)));
}

/**
 * Deterministic Fisher-Yates shuffle for quick-code chips so the valid option
 * is never stuck in slot 0.
 */
export function shuffleQuickChips(chips: string[], seed: number): string[] {
  const arr = [...chips];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.abs((seed * 31 + i * 17) % (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
