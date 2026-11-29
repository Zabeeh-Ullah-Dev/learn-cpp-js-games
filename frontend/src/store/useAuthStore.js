import { create } from 'zustand';
import { accountApi, authApi, } from '../services/api';
import { computeStrengthsAndWeaknesses } from '../utils/strengths';
import { useCodeverseStore } from './useCodeverseStore';
function buildLearningSnapshot(user) {
    const s = useCodeverseStore.getState();
    const analysis = computeStrengthsAndWeaknesses({
        problemStatus: s.problemStatus,
        submissions: s.submissions,
        completedDsaTopics: s.completedDsaTopics,
        selfReportedStrongAreas: user?.selfReportedStrongAreas,
        selfReportedWeakAreas: user?.selfReportedWeakAreas,
    });
    return {
        problemStatus: s.problemStatus,
        bookmarkedProblems: s.bookmarkedProblems,
        savedCode: s.savedCode,
        submissions: s.submissions,
        completedLessons: s.completedLessons,
        completedDsaTopics: s.completedDsaTopics,
        recentDsaTopics: s.recentDsaTopics,
        completedMcqs: s.completedMcqs,
        dailyHistory: s.dailyHistory,
        practiceDates: s.practiceDates,
        streak: s.streak,
        xp: s.xp,
        learningMinutes: s.learningMinutes,
        recentProblemIds: s.recentProblemIds,
        weeklyActivity: s.weeklyActivity,
        strongAreasSummary: analysis.strongAreas.map((t) => t.topicId),
        weakAreasSummary: analysis.weakAreas.map((t) => t.topicId),
    };
}
let isHydratingFromServer = false;
export const useAuthStore = create((set, get) => ({
    token: null,
    user: null,
    isAuthenticated: false,
    storageMode: null,
    loading: false,
    error: null,
    syncStatus: 'idle',
    lastSyncedAt: null,
    clearError: () => set({ error: null }),
    signUp: async (payload) => {
        set({ loading: true, error: null });
        try {
            const initialLearningData = buildLearningSnapshot(null);
            const { ok, data } = await authApi.signUp({ ...payload, initialLearningData });
            if (!ok || !data.token || !data.user) {
                set({ loading: false, error: data.error ?? 'Could not create account.' });
                return false;
            }
            set({
                token: data.token,
                user: data.user,
                isAuthenticated: true,
                storageMode: data.storage ?? 'local-file',
                loading: false,
                error: null,
                syncStatus: 'saved',
                lastSyncedAt: new Date().toISOString(),
            });
            return true;
        }
        catch {
            set({ loading: false, error: 'Unable to reach server. Please try again.' });
            return false;
        }
    },
    signIn: async (email, password) => {
        set({ loading: true, error: null });
        try {
            const { ok, data } = await authApi.signIn(email, password);
            if (!ok || !data.token || !data.user) {
                set({ loading: false, error: data.error ?? 'Invalid email or password.' });
                return false;
            }
            if (data.learningData) {
                isHydratingFromServer = true;
                try {
                    useCodeverseStore.getState().hydrateFromAccount(data.learningData);
                }
                finally {
                    isHydratingFromServer = false;
                }
            }
            set({
                token: data.token,
                user: data.user,
                isAuthenticated: true,
                storageMode: data.storage ?? 'local-file',
                loading: false,
                error: null,
                syncStatus: 'saved',
                lastSyncedAt: data.learningData?.syncedAt ?? new Date().toISOString(),
            });
            return true;
        }
        catch {
            set({ loading: false, error: 'Unable to reach server. Please try again.' });
            return false;
        }
    },
    signOut: async () => {
        const { token } = get();
        try {
            await authApi.signOut(token);
        }
        catch {
            // Ignore network errors during local token teardown
        }
        set({
            token: null,
            user: null,
            isAuthenticated: false,
            loading: false,
            error: null,
            syncStatus: 'idle',
            lastSyncedAt: null,
        });
    },
    updateProfile: async (patch) => {
        const { token } = get();
        if (!token)
            return false;
        set({ syncStatus: 'syncing', error: null });
        try {
            const { ok, data } = await accountApi.updateProfile(token, patch);
            if (!ok || !data.user) {
                set({ syncStatus: 'error', error: data.error ?? 'Could not update profile.' });
                return false;
            }
            set({
                user: data.user,
                syncStatus: 'saved',
                lastSyncedAt: new Date().toISOString(),
            });
            void get().syncProgressNow();
            return true;
        }
        catch {
            set({ syncStatus: 'error', error: 'Network error while saving profile.' });
            return false;
        }
    },
    syncProgressNow: async () => {
        const { token, user } = get();
        if (!token || !user)
            return;
        set({ syncStatus: 'syncing' });
        try {
            const snapshot = buildLearningSnapshot(user);
            const { ok, data } = await accountApi.syncProgress(token, snapshot);
            if (!ok) {
                set({ syncStatus: 'error' });
                return;
            }
            set({
                syncStatus: 'saved',
                lastSyncedAt: data.syncedAt ?? new Date().toISOString(),
            });
        }
        catch {
            set({ syncStatus: 'error' });
        }
    },
}));
// Auto-sync CodeVerse progress whenever an authenticated user practices on the platform
let syncTimer = null;
useCodeverseStore.subscribe(() => {
    if (isHydratingFromServer)
        return;
    const auth = useAuthStore.getState();
    if (!auth.isAuthenticated || !auth.token)
        return;
    if (syncTimer)
        clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
        void useAuthStore.getState().syncProgressNow();
    }, 650);
});
