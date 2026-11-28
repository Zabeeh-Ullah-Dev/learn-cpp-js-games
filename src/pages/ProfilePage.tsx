import React, { useState } from 'react';
import { ExternalLink, Github, Globe, Linkedin, Mail, RotateCcw, ShieldCheck } from 'lucide-react';
import { CREATOR_INFO, CREATOR_SOCIAL_LINKS } from '../data/creator';
import { useCodeverseStore } from '../store/useCodeverseStore';
import { AchievementBadges } from '../components/profile/AchievementBadges';

const ICONS = {
  github: Github,
  linkedin: Linkedin,
  portfolio: Globe,
  email: Mail,
} as const;

export const ProfilePage: React.FC = () => {
  const [confirmReset, setConfirmReset] = useState(false);
  const xp = useCodeverseStore((s) => s.xp);
  const completedLessons = useCodeverseStore((s) => s.completedLessons);
  const problemStatus = useCodeverseStore((s) => s.problemStatus);
  const streak = useCodeverseStore((s) => s.streak);
  const resetAllProgress = useCodeverseStore((s) => s.resetAllProgress);

  const solvedCount = Object.values(problemStatus).filter((s) => s === 'solved').length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Creator Identity Card */}
      <section className="cv-surface rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1A2230] pb-6">
          <div className="space-y-2">
            <span className="font-mono text-xs uppercase tracking-wider text-cyan-400">
              Creator &amp; Lead Engineer
            </span>
            <h1 className="text-3xl font-bold text-[#E6EDF3]">{CREATOR_INFO.name}</h1>
            <p className="text-sm font-medium text-slate-300">{CREATOR_INFO.designation}</p>
          </div>
          <div className="w-16 h-16 rounded-xl bg-[#131B2A] border border-[#283852] flex items-center justify-center font-display text-xl font-bold text-[#3B82F6] shrink-0">
            ZU
          </div>
        </div>

        <p className="text-sm text-slate-400 leading-relaxed max-w-3xl">{CREATOR_INFO.bio}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {CREATOR_SOCIAL_LINKS.map((link) => {
            const Icon = ICONS[link.id];
            const external = link.id !== 'email';
            return (
              <a
                key={link.id}
                href={link.url}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
                className="cv-inset hover:border-[#3B82F6]/55 rounded-lg p-4 flex items-start justify-between gap-3 transition-colors group"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#E6EDF3] group-hover:text-cyan-300">
                    <Icon className="w-4 h-4 text-[#3B82F6]" />
                    <span>{link.label}</span>
                  </div>
                  <p className="text-xs font-mono text-slate-400 truncate">{link.displayValue}</p>
                  <p className="text-xs text-slate-500">{link.description}</p>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              </a>
            );
          })}
        </div>
      </section>

      {/* Dynamic Language Achievement Badges (Framer Motion) */}
      <AchievementBadges />

      {/* Local Workspace Data & Reset */}
      <section className="cv-surface rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Local Browser Storage Summary</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="cv-inset rounded-lg p-4">
            <div className="text-xs text-slate-400">DSA Solved</div>
            <div className="font-mono text-xl font-bold text-emerald-400 tabular-nums mt-1">
              {solvedCount} / 200
            </div>
          </div>
          <div className="cv-inset rounded-lg p-4">
            <div className="text-xs text-slate-400">Lessons Done</div>
            <div className="font-mono text-xl font-bold text-cyan-400 tabular-nums mt-1">
              {completedLessons.length} / 20
            </div>
          </div>
          <div className="cv-inset rounded-lg p-4">
            <div className="text-xs text-slate-400">Total XP</div>
            <div className="font-mono text-xl font-bold text-[#E6EDF3] tabular-nums mt-1">{xp}</div>
          </div>
          <div className="cv-inset rounded-lg p-4">
            <div className="text-xs text-slate-400">Current Streak</div>
            <div className="font-mono text-xl font-bold text-amber-400 tabular-nums mt-1">
              {streak.current}d
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-[#1A2230] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Progress is stored locally in your browser via localStorage and is ready for future MERN API sync.
          </p>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Local Progress</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-md text-xs cv-btn-secondary cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAllProgress();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 rounded-md text-xs bg-rose-600 text-white font-semibold hover:bg-rose-500 cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
