import type { Problem, ProblemTrack } from '../../types';
import { FUNDAMENTALS_PROBLEMS } from './fundamentals';
import { OOP_PROBLEMS } from './oop';
import { DSA_PART1_PROBLEMS } from './dsaPart1';
import { DSA_PART2_PROBLEMS } from './dsaPart2';
import { DSA_PART3_PROBLEMS } from './dsaPart3';

export const DSA_PROBLEMS: Problem[] = [
  ...DSA_PART1_PROBLEMS,
  ...DSA_PART2_PROBLEMS,
  ...DSA_PART3_PROBLEMS,
];

export const PROBLEMS: Problem[] = [
  ...FUNDAMENTALS_PROBLEMS,
  ...OOP_PROBLEMS,
  ...DSA_PROBLEMS,
];

export { FUNDAMENTALS_PROBLEMS, OOP_PROBLEMS };

export const TRACK_META: Record<
  ProblemTrack,
  { label: string; shortLabel: string; description: string; count: number }
> = {
  fundamentals: {
    label: 'Fundamentals of Programming',
    shortLabel: 'Fundamentals',
    description:
      'Variables, operators, control flow, loops, functions, arrays, strings, and recursion in C++ & JavaScript.',
    count: FUNDAMENTALS_PROBLEMS.length,
  },
  oop: {
    label: 'Object-Oriented Programming',
    shortLabel: 'OOP',
    description:
      'Classes, constructors, encapsulation, inheritance, polymorphism, composition, and classic design patterns.',
    count: OOP_PROBLEMS.length,
  },
  dsa: {
    label: 'Data Structures & Algorithms',
    shortLabel: 'DSA',
    description:
      'Arrays, Two Pointers, Sliding Window, Hashing, Stacks, Queues, Binary Search, Intervals, Linked Lists, Trees, Heaps, Backtracking, DP, and Graphs.',
    count: DSA_PROBLEMS.length,
  },
};
