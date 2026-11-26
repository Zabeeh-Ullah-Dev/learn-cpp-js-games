export type Language = 'cpp' | 'javascript';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type NavSection = 'overview' | 'learn' | 'problems' | 'games';

export type GameId = 'bot-navigator' | 'syntax-striker' | 'memory-matrix';

export interface LessonDiagramNode {
  label: string;
  value: string;
  detail: string;
  accent?: 'sky' | 'emerald' | 'amber';
}

export interface Lesson {
  id: string;
  language: Language;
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

export interface UserProgress {
  completedLessons: string[];
  solvedProblems: string[];
  xp: number;
  gameBestScores: {
    'bot-navigator': number;
    'syntax-striker': number;
    'memory-matrix': number;
  };
}
