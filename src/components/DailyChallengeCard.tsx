import React, { useEffect, useState } from 'react';
import { ArrowRight, Calendar, CheckCircle2, Clock, Sparkles, Trophy } from 'lucide-react';
import type { DailyChallengeInfo } from '../utils/dailyChallenge';
import { formatCountdownToMidnight, formatDisplayDate } from '../utils/dailyChallenge';
import { TRACK_META } from '../data/problems/index';
import { DifficultyBadge } from './DifficultyBadge';
import { Tilt3DCard } from './Tilt3DCard';

interface DailyChallengeCardProps {
  daily: DailyChallengeInfo;
  isCompletedToday: boolean;
  totalDailyCount: number;
  onStartDailyChallenge: (problemId: string) => void;
}

export const DailyChallengeCard: React.FC<DailyChallengeCardProps> = ({
  daily,
  isCompletedToday,
  totalDailyCount,
  onStartDailyChallenge,
}) => {
  const [countdown, setCountdown] = useState<string>(() => formatCountdownToMidnight(new Date()));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(formatCountdownToMidnight(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const { problem, bonusXp, totalXp, dateStr } = daily;

  return (
    <Tilt3DCard
      as="section"
      aria-label="Daily Challenge"
      data-testid="daily-challenge-card"
      maxTilt={2.6}
      className="overflow-hidden rounded-3xl p-6 sm:p-8"
    >
      <div className="grid items-center gap-6 lg:grid-cols-12">
        {/* Left: Daily Challenge Briefing */}
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#6D7E76]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#C27416]">
              <Calendar className="h-3.5 w-3.5" />
              Daily Challenge · {formatDisplayDate(dateStr)}
            </span>
            <span aria-hidden="true" className="text-[#CBD5C9]">
              /
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono font-medium text-[#4B5D55] tabular-nums">
              <Clock className="h-3.5 w-3.5 text-[#6D7E76]" />
              Resets in {countdown}
            </span>
            {isCompletedToday && (
              <>
                <span aria-hidden="true" className="text-[#CBD5C9]">
                  /
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#0B6E4F]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Completed Today
                </span>
              </>
            )}
          </div>

          <div className="mt-3.5 flex flex-wrap items-center gap-3">
            <span className="font-mono text-sm font-semibold text-[#6D7E76] tabular-nums">
              #{String(problem.number).padStart(3, '0')}
            </span>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#111C18] sm:text-[1.95rem]">
              {problem.title}
            </h2>
            <DifficultyBadge difficulty={problem.difficulty} size="sm" />
          </div>

          <p className="mt-2 text-xs font-medium text-[#6D7E76]">
            <span className="font-semibold text-[#0B6E4F]">
              {TRACK_META[problem.track].shortLabel}
            </span>
            <span aria-hidden="true" className="mx-2 text-[#CBD5C9]">
              ·
            </span>
            <span>{problem.topic}</span>
            <span aria-hidden="true" className="mx-2 text-[#CBD5C9]">
              ·
            </span>
            <span>C++ &amp; JavaScript</span>
          </p>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4B5D55]">
            {problem.description}
          </p>
        </div>

        {/* Right: Mineral Sage XP Ledger & Architectural CTA */}
        <div className="flex flex-col justify-between gap-4 border-t border-[#E2EAE0] pt-5 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-7">
          <div className="tray-3d space-y-2.5 rounded-2xl p-4">
            <div className="flex items-center justify-between text-xs text-[#4B5D55]">
              <span>Problem Base Reward</span>
              <span className="font-mono font-semibold text-[#111C18] tabular-nums">
                +{problem.xp} XP
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#B96D12]">
                <Sparkles className="h-3.5 w-3.5" />
                Daily Challenge Bonus
              </span>
              <span className="font-mono font-semibold text-[#B96D12] tabular-nums">
                +{bonusXp} XP
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[#D6DFD3] pt-2.5 text-sm">
              <span className="font-semibold text-[#111C18]">Total Today</span>
              <span className="font-mono text-base font-bold text-[#0B6E4F] tabular-nums">
                +{totalXp} XP
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onStartDailyChallenge(problem.id)}
              className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-sm whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6E4F] ${
                isCompletedToday
                  ? 'border border-[#0B6E4F]/30 bg-[#E6F4EE] font-semibold text-[#085A40] transition hover:bg-[#D7EEE4]'
                  : 'btn-3d-emerald'
              }`}
            >
              {isCompletedToday ? (
                <>
                  <Trophy className="h-4 w-4 text-[#0B6E4F]" />
                  Daily Bonus Claimed · Review
                </>
              ) : (
                <>
                  Solve Daily Challenge
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
            <p className="text-center font-mono text-[11px] font-medium text-[#6D7E76] tabular-nums">
              {totalDailyCount} daily challenge{totalDailyCount === 1 ? '' : 's'} completed all-time
            </p>
          </div>
        </div>
      </div>
    </Tilt3DCard>
  );
};
