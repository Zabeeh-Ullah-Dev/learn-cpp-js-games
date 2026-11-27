import React from 'react';
import type { Difficulty } from '../types';

interface DifficultyBadgeProps {
  difficulty: Difficulty;
  size?: 'xs' | 'sm';
}

const DIFFICULTY_STYLES: Record<
  Difficulty,
  {
    container: string;
    activeBar: string;
    inactiveBar: string;
    bars: number;
  }
> = {
  Easy: {
    container: 'border-[#0B6E4F]/25 bg-[#E6F4EE] text-[#085A40]',
    activeBar: 'bg-[#0B6E4F]',
    inactiveBar: 'bg-[#0B6E4F]/20',
    bars: 1,
  },
  Medium: {
    container: 'border-[#C27416]/25 bg-[#FDF3E3] text-[#9A5A0D]',
    activeBar: 'bg-[#C27416]',
    inactiveBar: 'bg-[#C27416]/20',
    bars: 2,
  },
  Hard: {
    container: 'border-[#B8323F]/25 bg-[#FCECEF] text-[#99222F]',
    activeBar: 'bg-[#B8323F]',
    inactiveBar: 'bg-[#B8323F]/20',
    bars: 3,
  },
};

export const DifficultyBadge: React.FC<DifficultyBadgeProps> = ({ difficulty, size = 'xs' }) => {
  const style = DIFFICULTY_STYLES[difficulty];
  const sizeClass =
    size === 'sm' ? 'px-2.5 py-1 text-xs gap-1.5' : 'px-2 py-0.5 text-[11px] gap-1.5';

  return (
    <span
      data-difficulty={difficulty}
      className={`inline-flex shrink-0 items-center rounded-md border font-semibold tracking-tight whitespace-nowrap ${sizeClass} ${style.container}`}
    >
      <span aria-hidden="true" className="inline-flex h-2.5 items-end gap-[2px]">
        <span
          className={`h-1.5 w-[2.5px] rounded-[1px] ${style.bars >= 1 ? style.activeBar : style.inactiveBar}`}
        />
        <span
          className={`h-2 w-[2.5px] rounded-[1px] ${style.bars >= 2 ? style.activeBar : style.inactiveBar}`}
        />
        <span
          className={`h-2.5 w-[2.5px] rounded-[1px] ${style.bars >= 3 ? style.activeBar : style.inactiveBar}`}
        />
      </span>
      <span>{difficulty}</span>
    </span>
  );
};
