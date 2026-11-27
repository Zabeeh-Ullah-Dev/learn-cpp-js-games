import type { Difficulty, Problem, UserProgress } from '../types';

export interface DailyChallengeInfo {
  dateStr: string;
  problem: Problem;
  bonusXp: number;
  totalXp: number;
}

export const DAILY_BONUS_BY_DIFFICULTY: Record<Difficulty, number> = {
  Easy: 75,
  Medium: 100,
  Hard: 150,
};

/**
 * Deterministic positive integer hash for a YYYY-MM-DD calendar string.
 * Ensures consecutive days rotate cleanly across tracks & topics without clustering.
 */
export function hashDateKey(dateStr: string): number {
  const parts = dateStr.split('-').map(Number);
  if (parts.length === 3 && !parts.some((n) => Number.isNaN(n))) {
    const [year, month, day] = parts;
    const dayIndex = Math.floor(Date.UTC(year, month - 1, day) / (24 * 60 * 60 * 1000));
    // Prime multiplier coprime with typical problem bank lengths (e.g. 190)
    // distributes consecutive dates across Fundamentals, OOP, and DSA.
    const mixed = Math.imul(dayIndex + 1013, 37) ^ Math.imul(year * 31 + month, 17);
    return Math.abs(mixed);
  }

  let hash = 2166136261;
  for (let i = 0; i < dateStr.length; i++) {
    hash ^= dateStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Selects one unique coding problem for the given local date (YYYY-MM-DD).
 */
export function getDailyChallenge(dateStr: string, problems: Problem[]): DailyChallengeInfo {
  if (problems.length === 0) {
    throw new Error('Cannot compute daily challenge from an empty problem list.');
  }
  const index = hashDateKey(dateStr) % problems.length;
  const problem = problems[index];
  const bonusXp = DAILY_BONUS_BY_DIFFICULTY[problem.difficulty];
  return {
    dateStr,
    problem,
    bonusXp,
    totalXp: problem.xp + bonusXp,
  };
}

/**
 * Computes updated progress when a user solves a problem, awarding base XP (first solve)
 * and extra Daily Challenge Bonus XP when solving today's daily challenge for the first time today.
 */
export function applyProblemSolveWithDailyBonus(
  prev: UserProgress,
  solvedProblem: Problem,
  daily: DailyChallengeInfo
): {
  next: UserProgress;
  earnedBaseXp: number;
  earnedDailyBonusXp: number;
} {
  const alreadySolved = prev.solvedProblems.includes(solvedProblem.id);
  const isTodaysDaily = solvedProblem.id === daily.problem.id;
  const alreadyClaimedDaily = prev.completedDailyChallenges.includes(daily.dateStr);

  const earnedBaseXp = alreadySolved ? 0 : solvedProblem.xp;
  const earnedDailyBonusXp = isTodaysDaily && !alreadyClaimedDaily ? daily.bonusXp : 0;

  if (earnedBaseXp === 0 && earnedDailyBonusXp === 0) {
    return { next: prev, earnedBaseXp: 0, earnedDailyBonusXp: 0 };
  }

  const next: UserProgress = {
    ...prev,
    solvedProblems: alreadySolved ? prev.solvedProblems : [...prev.solvedProblems, solvedProblem.id],
    completedDailyChallenges:
      earnedDailyBonusXp > 0
        ? [...prev.completedDailyChallenges, daily.dateStr]
        : prev.completedDailyChallenges,
    xp: prev.xp + earnedBaseXp + earnedDailyBonusXp,
  };

  return { next, earnedBaseXp, earnedDailyBonusXp };
}

/**
 * Returns formatted countdown string (HHh MMm SSs) until local midnight.
 */
export function formatCountdownToMidnight(now: Date): string {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
  const diffSec = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
  const hours = Math.floor(diffSec / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;
  return `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
}

/**
 * Formats YYYY-MM-DD into a human-readable date label (e.g., "Nov 26, 2026").
 */
export function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if ([y, m, d].some((n) => Number.isNaN(n))) return dateStr;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
