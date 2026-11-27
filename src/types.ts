export type Language = 'cpp' | 'javascript';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type ProblemTrack = 'fundamentals' | 'oop' | 'dsa';

export type NavSection = 'overview' | 'learn' | 'dsa-visual' | 'problems' | 'games';

export type ProblemSortOption = 'default' | 'difficulty-asc' | 'difficulty-desc' | 'xp-desc';

export type GameId = 'turbo-racer' | 'cipher-runner';

export type GameTier = 'beginner' | 'fundamentals' | 'oop';

export interface LessonDiagramNode {
  label: string;
  value: string;
  detail: string;
  accent?: 'sky' | 'emerald' | 'amber';
}

export interface Lesson {
  id: string;
  language: Language;
  track: ProblemTrack;
  order: number;
  title: string;
  subtitle: string;
  durationMinutes: number;
  xp: number;
  summary: string;
  keyPoints: string[];
  syntaxRows: { construct: string; example: string; purpose: string }[];
  diagramTitle: string;
  diagramNodes: LessonDiagramNode[];
  starterCode: string;
  challengePrompt: string;
  expectedOutputContains: string;
  solutionCode: string;
}

export interface ProblemTestCase {
  id: string;
  inputLabel: string;
  args: unknown[];
  expected: unknown;
}

export interface Problem {
  id: string;
  number: number;
  track: ProblemTrack;
  topic: string;
  title: string;
  difficulty: Difficulty;
  category: string;
  xp: number;
  functionName: string;
  description: string;
  constraints: string[];
  examples: { input: string; output: string; explanation?: string }[];
  hints: string[];
  starterCode: {
    javascript: string;
    cpp: string;
  };
  solutionCode: {
    javascript: string;
    cpp: string;
  };
  testCases: ProblemTestCase[];
}

export interface ExecutionResult {
  stdout: string[];
  error: string | null;
  durationMs: number;
}

export interface TestCaseResult {
  id: string;
  inputLabel: string;
  expected: string;
  actual: string;
  passed: boolean;
  error?: string;
}

export interface ProblemRunResult {
  results: TestCaseResult[];
  allPassed: boolean;
  error: string | null;
  durationMs: number;
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastLoginDate: string; // YYYY-MM-DD local date
}

export interface SocialLinks {
  github: string;
  linkedin: string;
}

export interface UserProgress {
  completedLessons: string[];
  solvedProblems: string[];
  completedDailyChallenges: string[];
  xp: number;
  gameBestScores: {
    'turbo-racer': number;
    'cipher-runner': number;
  };
}
