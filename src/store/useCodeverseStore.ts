import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CodeLanguage, ProblemStatus, SubmissionRecord } from '../types/codeverse';
import { addPracticeDate, computeStreakSummary } from '../utils/streak';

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
  completedDsaTopics: string[];
  recentDsaTopics: string[];
  completedMcqs: Record<string, number>;
  dailyHistory: string[];
  practiceDates: string[];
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
  toggleDsaTopicComplete: (topicId: string, xpReward?: number) => void;
  touchDsaTopic: (topicId: string) => void;
  recordMcqAnswer: (mcqId: string, selectedIndex: number, isCorrect: boolean) => void;
  touchRecentProblem: (problemId: string) => void;
  logPracticeActivity: (todayDate?: string) => void;
  syncStreakVisit: (todayDate: string) => void;
  resetAllProgress: () => void;
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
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

function recordPracticeForState(
  state: Pick<CodeverseState, 'practiceDates' | 'dailyHistory' | 'streak'>,
  dateKey: string
) {
  const merged = addPracticeDate(
    [...(state.practiceDates ?? []), ...(state.dailyHistory ?? [])],
    dateKey
  );
  const summary = computeStreakSummary(merged, dateKey, state.streak?.longest ?? 0);
  return {
    practiceDates: merged,
    streak: {
      current: summary.current,
      longest: summary.longest,
      lastDate: dateKey,
    },
  };
}

export const useCodeverseStore = create<CodeverseState>()(
  persist(
    (set, get) => ({
      problemStatus: {},
      bookmarkedProblems: [],
      savedCode: {},
      submissions: {},
      completedLessons: [],
      completedDsaTopics: [],
      recentDsaTopics: [],
      completedMcqs: {},
      dailyHistory: [],
      practiceDates: [getLocalDateKey()],
      streak: { current: 1, longest: 1, lastDate: getLocalDateKey() },
      xp: 0,
      learningMinutes: 305,
      recentProblemIds: [],
      weeklyActivity: DEFAULT_WEEKLY,

      syncStreakVisit: (todayDate) => {
        const state = get();
        const baseDates = Array.from(
          new Set([
            ...(state.practiceDates ?? []),
            ...(state.dailyHistory ?? []),
            ...(state.streak?.lastDate ? [state.streak.lastDate] : []),
          ])
        ).sort();
        const isLegacyStore = !Array.isArray(state.practiceDates);
        const seeded =
          baseDates.length > 0 ? baseDates : isLegacyStore ? [todayDate] : [];
        const summary = computeStreakSummary(seeded, todayDate, state.streak?.longest ?? 0);
        set({
          practiceDates: seeded,
          streak: {
            current: summary.current,
            longest: summary.longest,
            lastDate: summary.practicedToday ? todayDate : state.streak?.lastDate ?? null,
          },
        });
      },

      logPracticeActivity: (todayDate = getLocalDateKey()) =>
        set((state) => recordPracticeForState(state, todayDate)),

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
          const practiceUpdate = recordPracticeForState(state, getLocalDateKey());
          return {
            ...practiceUpdate,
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
          const practiceUpdate = recordPracticeForState(state, todayDate);

          return {
            ...practiceUpdate,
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
          const practiceUpdate = recordPracticeForState(state, getLocalDateKey());
          return {
            ...practiceUpdate,
            submissions: {
              ...state.submissions,
              [record.problemId]: [record, ...prev].slice(0, 20),
            },
          };
        }),

      toggleLessonComplete: (lessonId, xpReward = 60) =>
        set((state) => {
          const exists = state.completedLessons.includes(lessonId);
          const practiceUpdate = exists ? {} : recordPracticeForState(state, getLocalDateKey());
          return {
            ...practiceUpdate,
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

      toggleDsaTopicComplete: (topicId, xpReward = 80) =>
        set((state) => {
          const current = state.completedDsaTopics ?? [];
          const exists = current.includes(topicId);
          const practiceUpdate = exists ? {} : recordPracticeForState(state, getLocalDateKey());
          return {
            ...practiceUpdate,
            completedDsaTopics: exists
              ? current.filter((id) => id !== topicId)
              : [...current, topicId],
            recentDsaTopics: [
              topicId,
              ...(state.recentDsaTopics ?? []).filter((id) => id !== topicId),
            ].slice(0, 8),
            xp: exists ? Math.max(0, state.xp - xpReward) : state.xp + xpReward,
            learningMinutes: exists ? state.learningMinutes : state.learningMinutes + 20,
            weeklyActivity: exists
              ? state.weeklyActivity
              : bumpTodayWeekly(state.weeklyActivity, { lessons: 1, minutes: 20 }),
          };
        }),

      touchDsaTopic: (topicId) =>
        set((state) => ({
          recentDsaTopics: [
            topicId,
            ...(state.recentDsaTopics ?? []).filter((id) => id !== topicId),
          ].slice(0, 8),
        })),

      recordMcqAnswer: (mcqId, selectedIndex, isCorrect) =>
        set((state) => {
          const alreadyAnswered = mcqId in state.completedMcqs;
          const practiceUpdate = recordPracticeForState(state, getLocalDateKey());
          return {
            ...practiceUpdate,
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
          completedDsaTopics: [],
          recentDsaTopics: [],
          completedMcqs: {},
          dailyHistory: [],
          practiceDates: [],
          streak: { current: 0, longest: 0, lastDate: null },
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
