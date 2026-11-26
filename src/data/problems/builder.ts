import type { Difficulty, Problem, ProblemTestCase, ProblemTrack } from '../../types';

export interface CompactProblemSpec {
  id: string;
  track: ProblemTrack;
  topic: string;
  title: string;
  difficulty: Difficulty;
  functionName: string;
  description: string;
  hint: string;
  exampleInput: string;
  exampleOutput: string;
  jsStarter: string;
  cppStarter: string;
  jsSolution: string;
  cppSolution: string;
  cases: [string, unknown[], unknown][];
}

export function buildProblemList(specs: CompactProblemSpec[], startNumber: number): Problem[] {
  return specs.map((s, idx) => {
    const xp = s.difficulty === 'Hard' ? 180 : s.difficulty === 'Medium' ? 130 : 85;
    const testCases: ProblemTestCase[] = s.cases.map(([inputLabel, args, expected], cIdx) => ({
      id: `${s.id}-c${cIdx + 1}`,
      inputLabel,
      args,
      expected,
    }));

    return {
      id: s.id,
      number: startNumber + idx,
      track: s.track,
      topic: s.topic,
      title: s.title,
      difficulty: s.difficulty,
      category: s.topic,
      xp,
      functionName: s.functionName,
      description: s.description,
      constraints: [
        `Implement ${s.functionName}() without modifying its signature`,
        'Return the exact expected type and value for all edge cases',
      ],
      examples: [{ input: s.exampleInput, output: s.exampleOutput }],
      hints: [s.hint],
      starterCode: {
        javascript: s.jsStarter,
        cpp: s.cppStarter,
      },
      solutionCode: {
        javascript: s.jsSolution,
        cpp: s.cppSolution,
      },
      testCases,
    };
  });
}
