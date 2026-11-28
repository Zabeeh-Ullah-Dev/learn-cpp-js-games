import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Binary,
  Braces,
  CheckCircle2,
  Compass,
  Cpu,
  Crown,
  Flame,
  Layers,
  Lock,
  Rocket,
  Shield,
  Terminal,
  Zap,
} from 'lucide-react';
import { useCodeverseStore } from '../../store/useCodeverseStore';
import {
  evaluateAchievementBadges,
  type AchievementBadge,
  type BadgeIconId,
  type BadgeLanguageCategory,
  type BadgeTier,
} from '../../utils/badges';

const BADGE_ICONS: Record<BadgeIconId, React.ComponentType<{ className?: string }>> = {
  cpu: Cpu,
  terminal: Terminal,
  shield: Shield,
  zap: Zap,
  braces: Braces,
  rocket: Rocket,
  layers: Layers,
  flame: Flame,
  compass: Compass,
  award: Award,
  binary: Binary,
  crown: Crown,
};

const TIER_STYLES: Record<
  BadgeTier,
  {
    ring: string;
    iconBg: string;
    iconColor: string;
    bar: string;
    label: string;
  }
> = {
  bronze: {
    ring: 'border-amber-600/45',
    iconBg: 'bg-amber-500/12 border-amber-500/35',
    iconColor: 'text-amber-400',
    bar: 'bg-amber-400',
    label: 'Bronze',
  },
  silver: {
    ring: 'border-cyan-500/45',
    iconBg: 'bg-cyan-500/12 border-cyan-500/35',
    iconColor: 'text-cyan-300',
    bar: 'bg-cyan-400',
    label: 'Silver',
  },
  gold: {
    ring: 'border-blue-500/50',
    iconBg: 'bg-blue-500/15 border-blue-400/45',
    iconColor: 'text-blue-300',
    bar: 'bg-blue-400',
    label: 'Gold',
  },
  platinum: {
    ring: 'border-violet-500/55',
    iconBg: 'bg-violet-500/15 border-violet-400/45',
    iconColor: 'text-violet-300',
    bar: 'bg-violet-400',
    label: 'Platinum',
  },
};

type FilterTab = 'all' | BadgeLanguageCategory;

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All Milestones' },
  { id: 'cpp', label: 'C++' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'polyglot', label: 'Polyglot & DSA' },
];

export const AchievementBadges: React.FC = () => {
  const [filter, setFilter] = useState<FilterTab>('all');

  const problemStatus = useCodeverseStore((s) => s.problemStatus);
  const savedCode = useCodeverseStore((s) => s.savedCode);
  const submissions = useCodeverseStore((s) => s.submissions);
  const completedLessons = useCodeverseStore((s) => s.completedLessons);
  const completedDsaTopics = useCodeverseStore((s) => s.completedDsaTopics);
  const completedMcqs = useCodeverseStore((s) => s.completedMcqs);
  const streak = useCodeverseStore((s) => s.streak);
  const xp = useCodeverseStore((s) => s.xp);

  const allBadges = useMemo(
    () =>
      evaluateAchievementBadges({
        problemStatus,
        savedCode,
        submissions,
        completedLessons,
        completedDsaTopics: completedDsaTopics ?? [],
        completedMcqs,
        streakCurrent: streak?.current ?? 0,
        streakLongest: streak?.longest ?? 0,
        xp,
      }),
    [
      problemStatus,
      savedCode,
      submissions,
      completedLessons,
      completedDsaTopics,
      completedMcqs,
      streak,
      xp,
    ]
  );

  const visibleBadges = useMemo(
    () => (filter === 'all' ? allBadges : allBadges.filter((b) => b.language === filter)),
    [allBadges, filter]
  );

  const unlockedCount = allBadges.filter((b) => b.unlocked).length;
  const cppUnlocked = allBadges.filter((b) => b.language === 'cpp' && b.unlocked).length;
  const jsUnlocked = allBadges.filter((b) => b.language === 'javascript' && b.unlocked).length;

  return (
    <section
      data-testid="profile-badges"
      aria-label="Language Achievement Badges"
      className="cv-surface rounded-xl p-6 sm:p-8 space-y-6 scroll-mt-24"
    >
      {/* Header & Unlock Telemetry */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1A2230] pb-5">
        <div className="space-y-1.5">
          <span className="font-mono text-xs uppercase tracking-wider text-cyan-400">
            Language &amp; Algorithmic Milestones
          </span>
          <h2 className="text-2xl font-bold text-[#E6EDF3]">Achievement Badges</h2>
          <p className="text-sm text-slate-400">
            Dynamically earned as you solve challenges, write C++ &amp; JavaScript solutions, and master DSA topics.
          </p>
        </div>

        <div className="flex items-center gap-4 font-mono text-xs tabular-nums shrink-0">
          <div className="cv-inset rounded-lg px-3.5 py-2 text-center">
            <div className="text-slate-500 text-[10px] uppercase">Unlocked</div>
            <div data-testid="badges-unlocked-count" className="text-base font-bold text-emerald-400">
              {unlockedCount}/{allBadges.length}
            </div>
          </div>
          <div className="cv-inset rounded-lg px-3.5 py-2 text-center">
            <div className="text-slate-500 text-[10px] uppercase">C++</div>
            <div className="text-base font-bold text-blue-400">{cppUnlocked}/4</div>
          </div>
          <div className="cv-inset rounded-lg px-3.5 py-2 text-center">
            <div className="text-slate-500 text-[10px] uppercase">JavaScript</div>
            <div className="text-base font-bold text-amber-400">{jsUnlocked}/4</div>
          </div>
        </div>
      </div>

      {/* Interactive Category Tabs */}
      <div
        role="tablist"
        aria-label="Filter achievement badges by language"
        className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#0B0F16] border border-[#1A2230] w-fit"
      >
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              data-testid={`badge-filter-${tab.id}`}
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#182336] text-[#E6EDF3] border border-[#3B82F6]/45'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Animated Badges Grid (Framer Motion staggered entry) */}
      <motion.div
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        <AnimatePresence mode="popLayout">
          {visibleBadges.map((badge: AchievementBadge, index: number) => {
            const Icon = BADGE_ICONS[badge.icon];
            const tier = TIER_STYLES[badge.tier];
            return (
              <motion.article
                key={badge.id}
                layout
                data-testid={`badge-card-${badge.id}`}
                data-unlocked={badge.unlocked ? 'true' : 'false'}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{
                  duration: 0.28,
                  delay: Math.min(index * 0.04, 0.28),
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -3 }}
                className={`rounded-xl p-4 border flex flex-col justify-between gap-4 transition-colors ${
                  badge.unlocked
                    ? `bg-[#101826]/95 ${tier.ring}`
                    : 'bg-[#0B0F16]/90 border-[#1A2230] opacity-85'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {/* Achievement Emblem Icon */}
                  <div
                    className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 relative ${
                      badge.unlocked
                        ? tier.iconBg
                        : 'bg-[#111723] border-[#212D40] text-slate-500'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 ${badge.unlocked ? tier.iconColor : 'text-slate-500'}`}
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className={badge.unlocked ? tier.iconColor : 'text-slate-500'}>
                        {badge.languageLabel} · {tier.label}
                      </span>
                      {badge.unlocked ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Earned</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Lock className="w-3 h-3" />
                          <span>Locked</span>
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-[#E6EDF3] truncate">{badge.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{badge.description}</p>
                  </div>
                </div>

                {/* Progress Bar & Criteria */}
                <div className="space-y-1.5 pt-2.5 border-t border-[#182130]">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-500 truncate">{badge.criteria}</span>
                    <span className="text-slate-300 tabular-nums shrink-0 ml-2">
                      {Math.min(badge.current, badge.target)}/{badge.target}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-sm bg-[#161E2C] overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: badge.progressPct / 100 }}
                      transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.24) }}
                      style={{ transformOrigin: 'left center' }}
                      className={`h-full w-full ${badge.unlocked ? tier.bar : 'bg-slate-600'}`}
                    />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </section>
  );
};
