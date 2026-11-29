import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { DSA_PROBLEMS, getProblemById } from '../data/dsa';
import { DSA_TOPIC_GUIDES, getDsaTopicGuide } from '../data/dsa/topicGuides';
import { FUNDAMENTALS_MODULES } from '../data/fundamentals/modules';
import { OOP_MODULES } from '../data/oop/modules';
import { accountApi } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { getLocalDateKey, useCodeverseStore } from '../store/useCodeverseStore';
import { computeStreakSummary } from '../utils/streak';

/**
 * Profile-specific data fetching hook that retrieves the authenticated learner's
 * backend profile & learning snapshot via `/api/account/me` and derives structured
 * progress statistics, learned topics, mastery streaks, and recent activity history.
 */
export function useProfileData() {
  const { token, user, isAuthenticated, storageMode, syncStatus, lastSyncedAt } = useAuth();

  const [serverProfile, setServerProfile] = useState(user);
  const [serverLearningData, setServerLearningData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastFetchedAt, setLastFetchedAt] = useState(null);

  // Live reactive progress state from CodeVerse store
  const problemStatus = useCodeverseStore((s) => s.problemStatus);
  const completedLessons = useCodeverseStore((s) => s.completedLessons);
  const completedDsaTopics = useCodeverseStore((s) => s.completedDsaTopics) ?? [];
  const recentDsaTopics = useCodeverseStore((s) => s.recentDsaTopics) ?? [];
  const recentProblemIds = useCodeverseStore((s) => s.recentProblemIds) ?? [];
  const dailyHistory = useCodeverseStore((s) => s.dailyHistory) ?? [];
  const practiceDates = useCodeverseStore((s) => s.practiceDates) ?? [];
  const streak = useCodeverseStore((s) => s.streak);
  const xp = useCodeverseStore((s) => s.xp);
  const learningMinutes = useCodeverseStore((s) => s.learningMinutes);
  const submissions = useCodeverseStore((s) => s.submissions);

  const fetchProfile = useCallback(async () => {
    if (!isAuthenticated || !token) {
      setServerProfile(null);
      setServerLearningData(null);
      setError(null);
      return null;
    }
    setLoading(true);
    setError(null);
    try {
      const { ok, data } = await accountApi.getMe(token);
      if (!ok || !data?.user) {
        setError(data?.error ?? 'Could not fetch profile data.');
        setLoading(false);
        return null;
      }
      setServerProfile(data.user);
      setServerLearningData(data.learningData ?? null);
      setLastFetchedAt(new Date().toISOString());
      if (data.learningData) {
        useCodeverseStore.getState().hydrateFromAccount(data.learningData);
      }
      useAuthStore.setState({
        user: data.user,
        storageMode: data.storage ?? storageMode,
      });
      setLoading(false);
      return data;
    } catch {
      setError('Unable to reach server to refresh profile.');
      setLoading(false);
      return null;
    }
  }, [isAuthenticated, token, storageMode]);

  useEffect(() => {
    if (isAuthenticated && token) {
      void fetchProfile();
    } else {
      setServerProfile(null);
      setServerLearningData(null);
    }
  }, [isAuthenticated, token, fetchProfile]);

  useEffect(() => {
    if (user) {
      setServerProfile(user);
    }
  }, [user]);

  const progressStats = useMemo(() => {
    let solvedCount = 0;
    let attemptedCount = 0;
    const perTopicSolved = {};

    for (const p of DSA_PROBLEMS) {
      if (!perTopicSolved[p.topicId]) {
        perTopicSolved[p.topicId] = { total: 0, solved: 0 };
      }
      perTopicSolved[p.topicId].total += 1;
      const status = problemStatus[p.id];
      if (status === 'solved') {
        solvedCount += 1;
        perTopicSolved[p.topicId].solved += 1;
      } else if (status === 'attempted') {
        attemptedCount += 1;
      }
    }

    const fundamentalsDone = FUNDAMENTALS_MODULES.filter((m) => completedLessons.includes(m.id));
    const oopDone = OOP_MODULES.filter((m) => completedLessons.includes(m.id));
    const totalLessons = FUNDAMENTALS_MODULES.length + OOP_MODULES.length;
    const completedLessonsCount = fundamentalsDone.length + oopDone.length;

    const topicProgress = DSA_TOPIC_GUIDES.map((guide) => {
      const counts = perTopicSolved[guide.id] ?? { total: 0, solved: 0 };
      const guideCompleted = completedDsaTopics.includes(guide.id);
      const pct = counts.total > 0 ? Math.round((counts.solved / counts.total) * 100) : 0;
      return {
        id: guide.id,
        code: guide.categoryCode,
        title: guide.title,
        guideCompleted,
        solved: counts.solved,
        total: counts.total,
        pct,
      };
    });

    const todayKey = getLocalDateKey();
    const mergedDates = Array.from(new Set([...practiceDates, ...dailyHistory])).sort();
    const streakSummary = computeStreakSummary(mergedDates, todayKey, streak?.longest ?? 0);

    // Build unified recent activity history
    const activityItems = [];

    for (const pid of recentProblemIds.slice(0, 6)) {
      const prob = getProblemById(pid);
      if (!prob) continue;
      const latestSub = Array.isArray(submissions?.[pid]) ? submissions[pid][0] : null;
      activityItems.push({
        id: `prob-${pid}`,
        type: 'problem',
        title: `#${prob.number} ${prob.title}`,
        subtitle: `${prob.topic} · ${prob.difficulty}`,
        status: problemStatus[pid] === 'solved' ? 'Solved' : 'Attempted',
        timestamp: latestSub?.timestamp ?? null,
        route: `/problem/${prob.id}`,
      });
    }

    for (const tid of recentDsaTopics.slice(0, 4)) {
      const guide = getDsaTopicGuide(tid);
      if (!guide) continue;
      activityItems.push({
        id: `topic-${tid}`,
        type: 'topic',
        title: `${guide.categoryCode}. ${guide.title}`,
        subtitle: 'DSA Topic Guide',
        status: completedDsaTopics.includes(tid) ? 'Completed' : 'In Progress',
        timestamp: null,
        route: `/dsa/topic/${guide.id}`,
      });
    }

    for (const dk of dailyHistory.slice(-3).reverse()) {
      activityItems.push({
        id: `daily-${dk}`,
        type: 'daily',
        title: `Daily Challenge (${dk})`,
        subtitle: 'Streak & +100 Bonus XP',
        status: 'Completed',
        timestamp: dk,
        route: '/daily',
      });
    }

    return {
      solvedCount,
      attemptedCount,
      totalProblems: DSA_PROBLEMS.length,
      xp,
      learningMinutes,
      completedLessonsCount,
      totalLessons,
      fundamentals: {
        completed: fundamentalsDone.length,
        total: FUNDAMENTALS_MODULES.length,
        pct: Math.round((fundamentalsDone.length / Math.max(1, FUNDAMENTALS_MODULES.length)) * 100),
      },
      oop: {
        completed: oopDone.length,
        total: OOP_MODULES.length,
        pct: Math.round((oopDone.length / Math.max(1, OOP_MODULES.length)) * 100),
      },
      dsaTopics: {
        completed: completedDsaTopics.length,
        total: DSA_TOPIC_GUIDES.length,
        pct: Math.round((completedDsaTopics.length / Math.max(1, DSA_TOPIC_GUIDES.length)) * 100),
        items: topicProgress,
      },
      streakSummary,
      recentActivity: activityItems.slice(0, 10),
    };
  }, [
    problemStatus,
    completedLessons,
    completedDsaTopics,
    recentDsaTopics,
    recentProblemIds,
    dailyHistory,
    practiceDates,
    streak,
    xp,
    learningMinutes,
    submissions,
  ]);

  return {
    profile: serverProfile ?? user,
    learningData: serverLearningData,
    loading,
    error,
    storageMode,
    syncStatus,
    lastSyncedAt,
    lastFetchedAt,
    refetch: fetchProfile,
    progressStats,
  };
}
