import type { Difficulty, Problem, ProblemSortOption, ProblemTrack } from '../types';

export const DIFFICULTY_RANK: Record<Difficulty, number> = {
  Easy: 1,
  Medium: 2,
  Hard: 3,
};

export interface ProblemFilterOptions {
  track: 'all' | ProblemTrack;
  topic: string;
  difficulty: 'All' | Difficulty;
  searchQuery: string;
  sortBy: ProblemSortOption;
}

export function filterAndSortProblems(
  problems: Problem[],
  options: ProblemFilterOptions
): Problem[] {
  const q = options.searchQuery.trim().toLowerCase();

  const filtered = problems.filter((p) => {
    if (options.track !== 'all' && p.track !== options.track) return false;
    if (options.topic !== 'All' && p.topic !== options.topic) return false;
    if (options.difficulty !== 'All' && p.difficulty !== options.difficulty) return false;
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.topic.toLowerCase().includes(q) ||
      p.difficulty.toLowerCase().includes(q) ||
      String(p.number).includes(q)
    );
  });

  if (options.sortBy === 'default') {
    return filtered;
  }

  return [...filtered].sort((a, b) => {
    if (options.sortBy === 'difficulty-asc') {
      const diff = DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
      return diff !== 0 ? diff : a.number - b.number;
    }
    if (options.sortBy === 'difficulty-desc') {
      const diff = DIFFICULTY_RANK[b.difficulty] - DIFFICULTY_RANK[a.difficulty];
      return diff !== 0 ? diff : a.number - b.number;
    }
    // xp-desc
    const xpDiff = b.xp - a.xp;
    return xpDiff !== 0 ? xpDiff : a.number - b.number;
  });
}

export function getDifficultyCounts(
  problems: Problem[],
  track: 'all' | ProblemTrack = 'all'
): Record<'All' | Difficulty, number> {
  const pool = track === 'all' ? problems : problems.filter((p) => p.track === track);
  const counts: Record<'All' | Difficulty, number> = {
    All: pool.length,
    Easy: 0,
    Medium: 0,
    Hard: 0,
  };
  for (const p of pool) {
    counts[p.difficulty] += 1;
  }
  return counts;
}
