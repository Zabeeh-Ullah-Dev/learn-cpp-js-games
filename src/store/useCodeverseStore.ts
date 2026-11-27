import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CodeLanguage, ProblemStatus, SubmissionRecord } from '../types/codeverse';

export interface WeeklyActivityPoint {
  day: string;
  problems: number;
  lessons: number;
  minutes: number;
}

export interface CodeverseState {
  problemStatus: Record<string, ProblemStatus>;
  bookmarkedProblems: string[];
  savedCode: Record<string, { cpp?: string; javascript?: string }>;
  submissions: Record<string, SubmissionRecord[]>;
  completedLessons: string[];
  completedMcqs: Record<string, number>;
  dailyHistory: string[];
  streak: {
    current: number;
    longest: number;
    lastDate: string | null;
  };
  xp: number;
  learningMinutes: number;
  recentProblemIds: string[];
  weeklyActivity: WeeklyActivityPoint[];

  // Actions
  markAttempted: (problemId: string) => void;
  markSolved: (problemId: string, xpReward: number, isDailyToday?: boolean, todayDate?: string) => void;
  toggleBookmark: (problemId: string) => void;
  saveEditorCode: (problemId: string, language: CodeLanguage, code: string) => void;
  addSubmission: (record: SubmissionRecord) => void;
  toggleLessonComplete: (lessonId: string, xpReward?: number) => void;
  recordMcqAnswer: (mcqId: string, selectedIndex: number, isCorrect: boolean) => void;
  touchRecentProblem: (problemId: string) => void;
  syncStreakVisit: (todayDate: string) => void;
  resetAllProgress: () => void;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  const da = Date.UTC(ay, am - 1, ad);
  const db = Date.UTC(by, bm - 1, bd);
  return Math.round((db - da) / 86_400_000);
}

const DEFAULT_WEEKLY: WeeklyActivityPoint[] = [
  { day: 'Mon', problems: 2, lessons: 1, minutes: 35 },
  { day: 'Tue', problems: 3, lessons: 2, minutes: 50 },
  { day: 'Wed', problems: 1, lessons: 1, minutes: 25 },
  { day: 'Thu', problems: 4, lessons: 1, minutes: 65 },
  { day: 'Fri', problems: 2, lessons: 2, minutes: 45 },
  { day: 'Sat', problems: 3, lessons: 1, minutes: 55 },
  { day: 'Sun', problems: 1, lessons: 1, minutes: 30 },
];

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function bumpTodayWeekly(
  list: WeeklyActivityPoint[],
  delta: { problems?: number; lessons?: number; minutes?: number }
): WeeklyActivityPoint[] {
  const todayLabel = DAY_NAMES[new Date().getDay()];
  return list.map((item) =>
    item.day === todayLabel
      ? {
          ...item,
          problems: item.problems + (delta.problems ?? 0),
          lessons: item.lessons + (delta.lessons ?? 0),
          minutes: item.minutes + (delta.minutes ?? 0),
        }
      : item
  );
}

export const useCodeverseStore = create<CodeverseState>()(
  persist(
    (set, get) => ({
      problemStatus: {},
      bookmarkedProblems: [],
      savedCode: {},
      submissions: {},
      completedLessons: [],
      completedMcqs: {},
      dailyHistory: [],
      streak: { current: 1, longest: 1, lastDate: getLocalDateKey() },
      xp: 0,
      learningMinutes: 305,
      recentProblemIds: [],
      weeklyActivity: DEFAULT_WEEKLY,

      syncStreakVisit: (todayDate) => {
        const { streak } = get();
        if (streak.lastDate === todayDate) return;
        if (!streak.lastDate) {
          set({ streak: { current: 1, longest: Math.max(1, streak.longest), lastDate: todayDate } });
          return;
        }
        const diff = daysBetween(streak.lastDate, todayDate);
        if (diff === 1) {
          const next = streak.current + 1;
          set({
            streak: {
              current: next,
              longest: Math.max(streak.longest, next),
              lastDate: todayDate,
            },
          });
        } else if (diff > 1) {
          set({
            streak: {
              current: 1,
              longest: Math.max(streak.longest, 1),
              lastDate: todayDate,
            },
          });
        }
      },

      touchRecentProblem: (problemId) =>
        set((state) => ({
          recentProblemIds: [
            problemId,
            ...state.recentProblemIds.filter((id) => id !== problemId),
          ].slice(0, 12),
        })),

      markAttempted: (problemId) =>
        set((state) => {
          const cur = state.problemStatus[problemId];
          const nextStatus = cur === 'solved' ? 'solved' : 'attempted';
          return {
            problemStatus: { ...state.problemStatus, [problemId]: nextStatus },
            recentProblemIds: [
              problemId,
              ...state.recentProblemIds.filter((id) => id !== problemId),
            ].slice(0, 12),
          };
        }),

      markSolved: (problemId, xpReward, isDailyToday = false, todayDate = getLocalDateKey()) =>
        set((state) => {
          const alreadySolved = state.problemStatus[problemId] === 'solved';
          const dailyAlreadyDone = state.dailyHistory.includes(todayDate);
          const bonusXp = isDailyToday && !dailyAlreadyDone ? 100 : 0;
          const baseXp = alreadySolved ? 0 : xpReward;

          return {
            problemStatus: { ...state.problemStatus, [problemId]: 'solved' },
            xp: state.xp + baseXp + bonusXp,
            learningMinutes: state.learningMinutes + (alreadySolved ? 2 : 12),
            dailyHistory:
              isDailyToday && !dailyAlreadyDone
                ? [...state.dailyHistory, todayDate]
                : state.dailyHistory,
            weeklyActivity: alreadySolved
              ? state.weeklyActivity
              : bumpTodayWeekly(state.weeklyActivity, { problems: 1, minutes: 12 }),
            recentProblemIds: [
              problemId,
              ...state.recentProblemIds.filter((id) => id !== problemId),
            ].slice(0, 12),
          };
        }),

      toggleBookmark: (problemId) =>
        set((state) => {
          const exists = state.bookmarkedProblems.includes(problemId);
          return {
            bookmarkedProblems: exists
              ? state.bookmarkedProblems.filter((id) => id !== problemId)
              : [...state.bookmarkedProblems, problemId],
          };
        }),

      saveEditorCode: (problemId, language, code) =>
        set((state) => ({
          savedCode: {
            ...state.savedCode,
            [problemId]: {
              ...state.savedCode[problemId],
              [language]: code,
            },
          },
        })),

      addSubmission: (record) =>
        set((state) => {
          const prev = state.submissions[record.problemId] ?? [];
          return {
            submissions: {
              ...state.submissions,
              [record.problemId]: [record, ...prev].slice(0, 20),
            },
          };
        }),

      toggleLessonComplete: (lessonId, xpReward = 60) =>
        set((state) => {
          const exists = state.completedLessons.includes(lessonId);
          return {
            completedLessons: exists
              ? state.completedLessons.filter((id) => id !== lessonId)
              : [...state.completedLessons, lessonId],
            xp: exists ? Math.max(0, state.xp - xpReward) : state.xp + xpReward,
            learningMinutes: exists ? state.learningMinutes : state.learningMinutes + 15,
            weeklyActivity: exists
              ? state.weeklyActivity
              : bumpTodayWeekly(state.weeklyActivity, { lessons: 1, minutes: 15 }),
          };
        }),

      recordMcqAnswer: (mcqId, selectedIndex, isCorrect) =>
        set((state) => {
          const alreadyAnswered = mcqId in state.completedMcqs;
          return {
            completedMcqs: { ...state.completedMcqs, [mcqId]: selectedIndex },
            xp: !alreadyAnswered && isCorrect ? state.xp + 15 : state.xp,
          };
        }),

      resetAllProgress: () =>
        set({
          problemStatus: {},
          bookmarkedProblems: [],
          savedCode: {},
          submissions: {},
          completedLessons: [],
          completedMcqs: {},
          dailyHistory: [],
          streak: { current: 1, longest: 1, lastDate: getLocalDateKey() },
          xp: 0,
          learningMinutes: 0,
          recentProblemIds: [],
          weeklyActivity: DEFAULT_WEEKLY.map((d) => ({ ...d, problems: 0, lessons: 0, minutes: 0 })),
        }),
    }),
    {
      name: 'codeverse-platform-v1',
    }
  )
);
