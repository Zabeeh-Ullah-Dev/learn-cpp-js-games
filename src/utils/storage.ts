import type { GameId, UserProgress } from '../types';

const STORAGE_KEY = 'axiom_code_progress_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  completedLessons: [],
  solvedProblems: [],
  xp: 0,
  gameBestScores: {
    'bot-navigator': 0,
    'syntax-striker': 0,
    'memory-matrix': 0,
  },
};

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
      solvedProblems: Array.isArray(parsed.solvedProblems) ? parsed.solvedProblems : [],
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      gameBestScores: {
        'bot-navigator': parsed.gameBestScores?.['bot-navigator'] ?? 0,
        'syntax-striker': parsed.gameBestScores?.['syntax-striker'] ?? 0,
        'memory-matrix': parsed.gameBestScores?.['memory-matrix'] ?? 0,
      },
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function recordGameScore(
  current: UserProgress,
  gameId: GameId,
  score: number,
  xpGain: number
): UserProgress {
  const prevBest = current.gameBestScores[gameId] ?? 0;
  const next: UserProgress = {
    ...current,
    xp: current.xp + Math.max(0, Math.round(xpGain)),
    gameBestScores: {
      ...current.gameBestScores,
      [gameId]: Math.max(prevBest, Math.round(score)),
    },
  };
  saveProgress(next);
  return next;
}
