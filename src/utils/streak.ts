export interface StreakDayCell {
  dateKey: string;
  dayShort: string;
  dayNumber: number;
  practiced: boolean;
  isToday: boolean;
}

export interface StreakMilestone {
  target: number;
  remaining: number;
  progressPct: number;
}

export interface StreakSummary {
  current: number;
  longest: number;
  practicedToday: boolean;
  atRisk: boolean;
  totalPracticeDays: number;
  last7Days: StreakDayCell[];
  milestone: StreakMilestone;
}

const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MILESTONES = [3, 7, 14, 30, 60, 100, 365] as const;

export function parseDateKeyUtc(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

export function formatUtcDateKey(utcMs: number): string {
  const dt = new Date(utcMs);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  return formatUtcDateKey(parseDateKeyUtc(dateKey) + deltaDays * 86_400_000);
}

export function addPracticeDate(existing: readonly string[], dateKey: string): string[] {
  if (existing.includes(dateKey)) return [...existing].sort();
  return [...existing, dateKey].sort();
}

export function computeStreakSummary(
  practiceDates: readonly string[],
  todayKey: string,
  fallbackLongest = 0
): StreakSummary {
  const uniqueSorted = Array.from(new Set(practiceDates)).sort();
  const dateSet = new Set(uniqueSorted);

  const practicedToday = dateSet.has(todayKey);
  const yesterdayKey = shiftDateKey(todayKey, -1);
  const practicedYesterday = dateSet.has(yesterdayKey);

  // Current consecutive streak:
  // If user practiced today, walk backwards from today.
  // Else if user practiced yesterday, walk backwards from yesterday (streak alive, at risk until today logged).
  let current = 0;
  let cursor: string | null = practicedToday
    ? todayKey
    : practicedYesterday
      ? yesterdayKey
      : null;

  while (cursor && dateSet.has(cursor)) {
    current += 1;
    cursor = shiftDateKey(cursor, -1);
  }

  // Longest consecutive run across all recorded practice dates
  let longest = Math.max(fallbackLongest, current);
  let run = 0;
  let prevUtc: number | null = null;
  for (const dk of uniqueSorted) {
    const curUtc = parseDateKeyUtc(dk);
    if (prevUtc !== null && Math.round((curUtc - prevUtc) / 86_400_000) === 1) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longest) longest = run;
    prevUtc = curUtc;
  }

  // Last 7 days rolling window (oldest -> today)
  const last7Days: StreakDayCell[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const dk = shiftDateKey(todayKey, offset);
    const dt = new Date(parseDateKeyUtc(dk));
    last7Days.push({
      dateKey: dk,
      dayShort: SHORT_DAYS[dt.getUTCDay()],
      dayNumber: dt.getUTCDate(),
      practiced: dateSet.has(dk),
      isToday: offset === 0,
    });
  }

  // Next streak milestone
  const target = MILESTONES.find((m) => m > current) ?? current + 30;
  const remaining = Math.max(0, target - current);
  const progressPct = Math.min(100, Math.round((current / Math.max(1, target)) * 100));

  return {
    current,
    longest,
    practicedToday,
    atRisk: !practicedToday && practicedYesterday,
    totalPracticeDays: uniqueSorted.length,
    last7Days,
    milestone: { target, remaining, progressPct },
  };
}
