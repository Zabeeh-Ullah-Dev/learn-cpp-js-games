import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { accountApi } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useCodeverseStore } from '../store/useCodeverseStore';

const SESSION_TOKEN_KEY = 'codeverse-session-token';

const AuthContext = createContext(null);

/**
 * Provides unified authentication state (signed-in / signed-out), session restoration,
 * and auth actions across the React component tree.
 */
export const AuthProvider = ({ children }) => {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const storageMode = useAuthStore((s) => s.storageMode);
  const loading = useAuthStore((s) => s.loading);
  const error = useAuthStore((s) => s.error);
  const syncStatus = useAuthStore((s) => s.syncStatus);
  const lastSyncedAt = useAuthStore((s) => s.lastSyncedAt);

  const storeSignIn = useAuthStore((s) => s.signIn);
  const storeSignUp = useAuthStore((s) => s.signUp);
  const storeSignOut = useAuthStore((s) => s.signOut);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const syncProgressNow = useAuthStore((s) => s.syncProgressNow);
  const clearError = useAuthStore((s) => s.clearError);

  const [initializing, setInitializing] = useState(() => {
    try {
      return Boolean(window.sessionStorage.getItem(SESSION_TOKEN_KEY)) && !useAuthStore.getState().isAuthenticated;
    } catch {
      return false;
    }
  });

  // Persist or clear session token in sessionStorage when auth state changes
  useEffect(() => {
    try {
      if (isAuthenticated && token) {
        window.sessionStorage.setItem(SESSION_TOKEN_KEY, token);
      } else if (!initializing) {
        window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }, [isAuthenticated, token, initializing]);

  // Restore active session on mount if a token exists in sessionStorage
  useEffect(() => {
    let cancelled = false;
    async function restoreSession() {
      let savedToken = null;
      try {
        savedToken = window.sessionStorage.getItem(SESSION_TOKEN_KEY);
      } catch {
        savedToken = null;
      }
      if (!savedToken || useAuthStore.getState().isAuthenticated) {
        if (!cancelled) setInitializing(false);
        return;
      }
      try {
        const { ok, data } = await accountApi.getMe(savedToken);
        if (cancelled) return;
        if (ok && data?.user) {
          if (data.learningData) {
            useCodeverseStore.getState().hydrateFromAccount(data.learningData);
          }
          useAuthStore.setState({
            token: savedToken,
            user: data.user,
            isAuthenticated: true,
            storageMode: data.storage ?? 'local-file',
            syncStatus: 'saved',
            lastSyncedAt: data.learningData?.syncedAt ?? new Date().toISOString(),
          });
        } else {
          try {
            window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
          } catch {
            // Ignore
          }
        }
      } catch {
        // Keep user signed out if server is unreachable
      } finally {
        if (!cancelled) setInitializing(false);
      }
    }
    void restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const signOut = useCallback(async () => {
    try {
      window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
    } catch {
      // Ignore
    }
    await storeSignOut();
  }, [storeSignOut]);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated,
      authStatus: isAuthenticated ? 'signed-in' : 'signed-out',
      storageMode,
      loading,
      initializing,
      error,
      syncStatus,
      lastSyncedAt,
      signIn: storeSignIn,
      signUp: storeSignUp,
      signOut,
      updateProfile,
      syncProgressNow,
      clearError,
    }),
    [
      token,
      user,
      isAuthenticated,
      storageMode,
      loading,
      initializing,
      error,
      syncStatus,
      lastSyncedAt,
      storeSignIn,
      storeSignUp,
      signOut,
      updateProfile,
      syncProgressNow,
      clearError,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Accesses the current AuthContext state and authentication actions.
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
