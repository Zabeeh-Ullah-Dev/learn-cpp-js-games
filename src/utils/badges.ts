import type { ProblemStatus, SubmissionRecord } from '../types/codeverse';

export type BadgeLanguageCategory = 'cpp' | 'javascript' | 'polyglot';
export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export type BadgeIconId =
  | 'cpu'
  | 'terminal'
  | 'shield'
  | 'zap'
  | 'braces'
  | 'rocket'
  | 'layers'
  | 'flame'
  | 'compass'
  | 'award'
  | 'binary'
  | 'crown';

export interface BadgeEvaluationInput {
  problemStatus: Record<string, ProblemStatus>;
  savedCode: Record<string, { cpp?: string; javascript?: string }>;
  submissions: Record<string, SubmissionRecord[]>;
  completedLessons: string[];
  completedDsaTopics: string[];
  completedMcqs: Record<string, number>;
  streakCurrent: number;
  streakLongest: number;
  xp: number;
}

export interface AchievementBadge {
  id: string;
  title: string;
  language: BadgeLanguageCategory;
  languageLabel: string;
  tier: BadgeTier;
  icon: BadgeIconId;
  description: string;
  criteria: string;
  current: number;
  target: number;
  progressPct: number;
  unlocked: boolean;
}

export interface LanguageMilestoneStats {
  cppActivityCount: number;
  cppSolvedCount: number;
  jsActivityCount: number;
  jsSolvedCount: number;
  totalSolved: number;
  completedLessonsCount: number;
  completedDsaTopicsCount: number;
  mcqCount: number;
  bilingualProblems: number;
}

export function computeLanguageStats(input: BadgeEvaluationInput): LanguageMilestoneStats {
  const cppProblemIds = new Set<string>();
  const cppSolvedIds = new Set<string>();
  const jsProblemIds = new Set<string>();
  const jsSolvedIds = new Set<string>();

  for (const [problemId, codeMap] of Object.entries(input.savedCode ?? {})) {
    if (codeMap?.cpp && codeMap.cpp.trim().length > 0) cppProblemIds.add(problemId);
    if (codeMap?.javascript && codeMap.javascript.trim().length > 0) jsProblemIds.add(problemId);
  }

  for (const [problemId, records] of Object.entries(input.submissions ?? {})) {
    for (const rec of records ?? []) {
      const isPassing = rec.status === 'Accepted' || rec.status === 'Simulated Pass';
      if (rec.language === 'cpp') {
        cppProblemIds.add(problemId);
        if (isPassing) cppSolvedIds.add(problemId);
      } else if (rec.language === 'javascript') {
        jsProblemIds.add(problemId);
        if (isPassing) jsSolvedIds.add(problemId);
      }
    }
  }

  let totalSolved = 0;
  for (const [problemId, status] of Object.entries(input.problemStatus ?? {})) {
    if (status === 'solved') {
      totalSolved += 1;
      // If solved without explicit language submission record, credit JS default runner
      if (!cppSolvedIds.has(problemId) && !jsSolvedIds.has(problemId)) {
        jsSolvedIds.add(problemId);
        jsProblemIds.add(problemId);
      }
    }
  }

  let bilingualProblems = 0;
  for (const pid of cppProblemIds) {
    if (jsProblemIds.has(pid)) bilingualProblems += 1;
  }

  return {
    cppActivityCount: cppProblemIds.size,
    cppSolvedCount: cppSolvedIds.size,
    jsActivityCount: jsProblemIds.size,
    jsSolvedCount: jsSolvedIds.size,
    totalSolved,
    completedLessonsCount: (input.completedLessons ?? []).length,
    completedDsaTopicsCount: (input.completedDsaTopics ?? []).length,
    mcqCount: Object.keys(input.completedMcqs ?? {}).length,
    bilingualProblems,
  };
}

function makeBadge(
  def: Omit<AchievementBadge, 'progressPct' | 'unlocked'>
): AchievementBadge {
  const clampedCurrent = Math.max(0, def.current);
  const progressPct = Math.min(100, Math.round((clampedCurrent / Math.max(1, def.target)) * 100));
  return {
    ...def,
    current: clampedCurrent,
    progressPct,
    unlocked: clampedCurrent >= def.target,
  };
}

export function evaluateAchievementBadges(input: BadgeEvaluationInput): AchievementBadge[] {
  const stats = computeLanguageStats(input);
  const bestStreak = Math.max(input.streakCurrent ?? 0, input.streakLongest ?? 0);
  const oopLessons = (input.completedLessons ?? []).filter((id) => id.startsWith('oop-')).length;
  const fundLessons = (input.completedLessons ?? []).filter((id) => id.startsWith('fund-')).length;

  return [
    // C++ Language Milestones
    makeBadge({
      id: 'cpp-first-compile',
      title: 'C++ Systems Spark',
      language: 'cpp',
      languageLabel: 'C++',
      tier: 'bronze',
      icon: 'cpu',
      description: 'Write or run your first C++ algorithm template in the coding workspace.',
      criteria: '1 C++ workspace solution or run',
      current: stats.cppActivityCount,
      target: 1,
    }),
    makeBadge({
      id: 'cpp-stl-tactician',
      title: 'STL & Pointer Tactician',
      language: 'cpp',
      languageLabel: 'C++',
      tier: 'silver',
      icon: 'binary',
      description: 'Build strong low-level intuition across 3 C++ algorithmic problems or Fundamentals lessons.',
      criteria: '3 C++ solutions / fundamentals modules',
      current: stats.cppActivityCount + fundLessons,
      target: 3,
    }),
    makeBadge({
      id: 'cpp-oop-architect',
      title: 'C++ Architecture Master',
      language: 'cpp',
      languageLabel: 'C++',
      tier: 'gold',
      icon: 'shield',
      description: 'Combine C++ problem mastery with Object-Oriented design modules.',
      criteria: '5 C++ accepted runs or OOP modules',
      current: stats.cppSolvedCount + oopLessons,
      target: 5,
    }),
    makeBadge({
      id: 'cpp-grandmaster',
      title: 'Zero-Overhead Vanguard',
      language: 'cpp',
      languageLabel: 'C++',
      tier: 'platinum',
      icon: 'crown',
      description: 'Reach elite systems proficiency across 12 C++ algorithm challenges.',
      criteria: '12 C++ accepted runs',
      current: stats.cppSolvedCount,
      target: 12,
    }),

    // JavaScript Language Milestones
    makeBadge({
      id: 'js-ignition',
      title: 'JavaScript Runtime Ignition',
      language: 'javascript',
      languageLabel: 'JavaScript',
      tier: 'bronze',
      icon: 'braces',
      description: 'Solve or execute your first JavaScript challenge in the live sandbox.',
      criteria: '1 JavaScript problem solved or executed',
      current: stats.jsActivityCount,
      target: 1,
    }),
    makeBadge({
      id: 'js-algorithm-sprinter',
      title: 'ESNext Algorithm Sprinter',
      language: 'javascript',
      languageLabel: 'JavaScript',
      tier: 'silver',
      icon: 'zap',
      description: 'Solve 3 DSA problems using clean, optimal JavaScript patterns.',
      criteria: '3 JavaScript problems solved',
      current: stats.jsSolvedCount,
      target: 3,
    }),
    makeBadge({
      id: 'js-v8-optimizer',
      title: 'V8 Complexity Optimizer',
      language: 'javascript',
      languageLabel: 'JavaScript',
      tier: 'gold',
      icon: 'rocket',
      description: 'Pass all test suites across 10 JavaScript algorithmic problems.',
      criteria: '10 JavaScript problems solved',
      current: stats.jsSolvedCount,
      target: 10,
    }),
    makeBadge({
      id: 'js-grand-architect',
      title: 'JavaScript DSA Virtuoso',
      language: 'javascript',
      languageLabel: 'JavaScript',
      tier: 'platinum',
      icon: 'award',
      description: 'Conquer 25 JavaScript problems across core interview topics.',
      criteria: '25 JavaScript problems solved',
      current: stats.jsSolvedCount,
      target: 25,
    }),

    // Polyglot & DSA Platform Milestones
    makeBadge({
      id: 'polyglot-dual-track',
      title: 'C++ × JS Bilingual Coder',
      language: 'polyglot',
      languageLabel: 'C++ & JS',
      tier: 'silver',
      icon: 'terminal',
      description: 'Practice the same algorithmic challenge in both C++ and JavaScript.',
      criteria: '1 problem practiced in both C++ and JS',
      current: stats.bilingualProblems,
      target: 1,
    }),
    makeBadge({
      id: 'dsa-visualizer-scholar',
      title: 'Algorithm Curriculum Explorer',
      language: 'polyglot',
      languageLabel: 'DSA Track',
      tier: 'bronze',
      icon: 'compass',
      description: 'Complete your first structured DSA curriculum topic guide.',
      criteria: '1 DSA topic guide completed',
      current: stats.completedDsaTopicsCount,
      target: 1,
    }),
    makeBadge({
      id: 'streak-momentum',
      title: 'Consistent Engineer',
      language: 'polyglot',
      languageLabel: 'Streak',
      tier: 'silver',
      icon: 'flame',
      description: 'Maintain an active coding practice streak across consecutive days.',
      criteria: '3 consecutive practice days',
      current: bestStreak,
      target: 3,
    }),
    makeBadge({
      id: 'dsa-master-tier',
      title: 'Curriculum Polymath',
      language: 'polyglot',
      languageLabel: 'DSA Track',
      tier: 'gold',
      icon: 'layers',
      description: 'Master 5 DSA curriculum topics and verify knowledge via quizzes.',
      criteria: '5 DSA topics completed',
      current: stats.completedDsaTopicsCount,
      target: 5,
    }),
  ];
}
