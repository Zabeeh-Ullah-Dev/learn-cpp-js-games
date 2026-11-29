import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/**
 * Guards routes that require an authenticated learner session, redirecting
 * unauthenticated visitors to /auth while preserving their intended destination.
 */
export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20">
        <div className="cv-surface cv-futuristic-card rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center">
          <div className="w-11 h-11 rounded-xl bg-sky-500/15 border border-sky-400/35 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-sky-400 animate-pulse" />
          </div>
          <p className="text-sm font-medium text-slate-200">Verifying your learner session…</p>
          <p className="text-xs text-slate-500 font-mono">Syncing account state</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const from = `${location.pathname}${location.search}`;
    return <Navigate to="/auth?mode=signin" state={{ from }} replace />;
  }

  return children ?? <Outlet />;
};
