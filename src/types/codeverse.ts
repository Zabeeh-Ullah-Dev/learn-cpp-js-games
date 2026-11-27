export type CodeLanguage = 'cpp' | 'javascript';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type ProblemStatus = 'not-started' | 'attempted' | 'solved';

export type DSATopicId =
  | 'complexity'
  | 'arrays'
  | 'strings'
  | 'searching-sorting'
  | 'linked-lists'
  | 'stacks-queues'
  | 'recursion'
  | 'hashing'
  | 'trees'
  | 'heaps'
  | 'graphs'
  | 'greedy'
  | 'dynamic-programming'
  | 'advanced';

export interface DSATopicMeta {
  id: DSATopicId;
  name: string;
  shortName: string;
  description: string;
  order: number;
  accent: string;
}

export interface SampleCase {
  input: string;
  output: string;
  explanation: string;
  jsArgs?: unknown[];
}

export interface HiddenTestMeta {
  label: string;
  category: 'edge' | 'stress' | 'randomized' | 'boundary';
  description: string;
  jsArgs?: unknown[];
  expectedOutput?: string;
}

export interface DSAProblem {
  id: string;
  number: number;
  title: string;
  difficulty: Difficulty;
  topicId: DSATopicId;
  topic: string;
  tags: string[];
  statement: string;
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  samples: SampleCase[];
  hiddenTestCases: HiddenTestMeta[];
  hints: [string, string, string];
  cppStarter: string;
  jsStarter: string;
  cppSolution: string;
  jsSolution: string;
  explanation: string;
  dryRun: string;
  timeComplexity: string;
  spaceComplexity: string;
  xp: number;
  fnName?: string;
}

export interface LessonMcq {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface LessonExercise {
  id: string;
  level: 'Short' | 'Intermediate' | 'Advanced';
  title: string;
  prompt: string;
  expectedOutput: string;
  hint: string;
  cppSolution: string;
  jsSolution: string;
  complexity: string;
}

export interface CodeLineNote {
  line: string;
  note: string;
}

export interface LearningModule {
  id: string;
  path: 'fundamentals' | 'oop';
  number: number;
  title: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  subtopics: string[];
  explanation: string;
  definitions: { term: string; meaning: string }[];
  realWorldExamples: string[];
  cppExample: string;
  jsExample: string;
  lineByLine: CodeLineNote[];
  expectedOutput: string;
  commonMistakes: string[];
  cppVsJsNote?: string;
  mcqs: LessonMcq[];
  exercises: LessonExercise[];
}

export interface OopSystemBlueprint {
  id: string;
  title: string;
  summary: string;
  conceptsUsed: string[];
  classes: { name: string; responsibility: string; methods: string[] }[];
  cppSnippet: string;
  jsSnippet: string;
  debugChallenge: {
    buggyCode: string;
    question: string;
    answer: string;
  };
  outputPrediction: {
    code: string;
    predictedOutput: string;
    why: string;
  };
}

export interface TestCaseRunResult {
  index: number;
  label: string;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  isHidden?: boolean;
}

export interface ExecutionResult {
  mode: 'live-js' | 'simulated-cpp';
  modeLabel: string;
  status: 'Accepted' | 'Wrong Answer' | 'Runtime Error' | 'Simulated Pass' | 'Simulated Review Needed';
  summary: string;
  runtimeMs: number;
  passedCount: number;
  totalCount: number;
  consoleOutput: string;
  cases: TestCaseRunResult[];
}

export interface SubmissionRecord {
  id: string;
  problemId: string;
  language: CodeLanguage;
  status: ExecutionResult['status'];
  mode: ExecutionResult['mode'];
  passedCount: number;
  totalCount: number;
  runtimeMs: number;
  timestamp: string;
  codePreview: string;
}
