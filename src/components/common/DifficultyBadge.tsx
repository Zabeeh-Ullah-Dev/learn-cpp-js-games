import React from 'react';
import type { Difficulty, ProblemStatus } from '../../types/codeverse';
import { Check, CircleDashed } from 'lucide-react';

interface DifficultyBadgeProps {
  difficulty: Difficulty;
  compact?: boolean;
}

export const DifficultyBadge: React.FC<DifficultyBadgeProps> = ({ difficulty, compact = false }) => {
  const styles: Record<Difficulty, string> = {
    Easy: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
    Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/25',
    Hard: 'text-rose-400 bg-rose-500/10 border-rose-500/25',
  };

  return (
    <span
      className={`inline-flex items-center font-mono font-medium border rounded-md tracking-tight ${styles[difficulty]} ${
        compact ? 'text-[11px] px-1.5 py-0.5' : 'text-xs px-2 py-0.5'
      }`}
    >
      {difficulty}
    </span>
  );
};

interface StatusIndicatorProps {
  status: ProblemStatus;
  showLabel?: boolean;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status, showLabel = true }) => {
  if (status === 'solved') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 whitespace-nowrap">
        <Check className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
        {showLabel && <span>Solved</span>}
      </span>
    );
  }
  if (status === 'attempted') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 whitespace-nowrap">
        <CircleDashed className="w-3.5 h-3.5 shrink-0" />
        {showLabel && <span>Attempted</span>}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 whitespace-nowrap">
      <span className="w-2.5 h-2.5 rounded-sm border border-slate-600 inline-block shrink-0" />
      {showLabel && <span>Not Started</span>}
    </span>
  );
};
