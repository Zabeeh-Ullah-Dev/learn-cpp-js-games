import type { StreakState } from '../types';

const STREAK_STORAGE_KEY = 'axiom_code_daily_streak_v1';

/**
 * Formats a Date into YYYY-MM-DD in local time.
 */
export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Computes whole-day calendar difference (target - prev) between two YYYY-MM-DD strings.
 */
export function calendarDaysBetween(prevDateStr: string, currentDateStr: string): number {
  const [py, pm, pd] = prevDateStr.split('-').map(Number);
  const [cy, cm, cd] = currentDateStr.split('-').map(Number);
  if ([py, pm, pd, cy, cm, cd].some((n) => Number.isNaN(n))) return 999;
  const prevUtc = Date.UTC(py, pm - 1, pd);
  const currUtc = Date.UTC(cy, cm - 1, cd);
  return Math.round((currUtc - prevUtc) / (24 * 60 * 60 * 1000));
}

/**
 * Pure daily streak state transition.
 */
export function computeUpdatedStreak(
  existing: StreakState | null,
  todayStr: string
): StreakState {
  if (!existing || !existing.lastLoginDate) {
    return {
      currentStreak: 1,
      longestStreak: 1,
      lastLoginDate: todayStr,
    };
  }

  const diffDays = calendarDaysBetween(existing.lastLoginDate, todayStr);

  if (diffDays <= 0) {
    // Same day (or clock adjusted backward): keep existing streak
    const safeCurrent = Math.max(1, existing.currentStreak);
    return {
      currentStreak: safeCurrent,
      longestStreak: Math.max(safeCurrent, existing.longestStreak),
      lastLoginDate: existing.lastLoginDate,
    };
  }

  if (diffDays === 1) {
    // Consecutive day login!
    const nextCurrent = Math.max(1, existing.currentStreak) + 1;
    return {
      currentStreak: nextCurrent,
      longestStreak: Math.max(nextCurrent, existing.longestStreak),
      lastLoginDate: todayStr,
    };
  }

  // Gap of 2+ days: reset streak to 1, preserve longestStreak
  return {
    currentStreak: 1,
    longestStreak: Math.max(1, existing.longestStreak),
    lastLoginDate: todayStr,
  };
}

/**
 * Loads streak from localStorage, applies today's login check, persists, and returns it.
 */
export function loadAndSyncDailyStreak(now: Date = new Date()): StreakState {
  const todayStr = formatLocalDate(now);
  if (typeof window === 'undefined') {
    return computeUpdatedStreak(null, todayStr);
  }

  let stored: StreakState | null = null;
  try {
    const raw = window.localStorage.getItem(STREAK_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StreakState>;
      if (typeof parsed.lastLoginDate === 'string' && typeof parsed.currentStreak === 'number') {
        stored = {
          currentStreak: parsed.currentStreak,
          longestStreak:
            typeof parsed.longestStreak === 'number'
              ? parsed.longestStreak
              : parsed.currentStreak,
          lastLoginDate: parsed.lastLoginDate,
        };
      }
    }
  } catch {
    stored = null;
  }

  const updated = computeUpdatedStreak(stored, todayStr);
  try {
    window.localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota issues
  }
  return updated;
}
