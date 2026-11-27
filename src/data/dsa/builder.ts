import type {
  Difficulty,
  DSAProblem,
  DSATopicId,
  HiddenTestMeta,
  SampleCase,
} from '../../types/codeverse';

export interface ProblemSeed {
  id: string;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  statement: string;
  description?: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  samples: SampleCase[];
  hiddenTestCases?: HiddenTestMeta[];
  hints: [string, string, string];
  fnName: string;
  jsParams: string;
  jsSolution: string;
  cppSignature?: string;
  cppSolution: string;
  explanation: string;
  dryRun: string;
  timeComplexity: string;
  spaceComplexity: string;
}

const XP_BY_DIFFICULTY: Record<Difficulty, number> = {
  Easy: 50,
  Medium: 100,
  Hard: 180,
};

export function buildTopicProblems(
  topicId: DSATopicId,
  topicName: string,
  startNumber: number,
  seeds: ProblemSeed[]
): DSAProblem[] {
  return seeds.map((seed, idx) => {
    const num = startNumber + idx;
    const cppStarter = `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
#include <unordered_map>
#include <unordered_set>
#include <queue>
#include <stack>
#include <cmath>
using namespace std;

// Problem #${num}: ${seed.title}
// ${seed.cppSignature ?? 'Implement your solution below and print the result.'}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    // Write your C++ solution here
    cout << "Ready to solve ${seed.title}" << "\\n";
    return 0;
}
`;

    const jsStarter = `/**
 * Problem #${num}: ${seed.title}
 * Difficulty: ${seed.difficulty} | Topic: ${topicName}
 * Return the expected answer directly from ${seed.fnName}.
 */
function ${seed.fnName}(${seed.jsParams}) {
  // Write your JavaScript solution here
  return null;
}
`;

    const defaultHidden: HiddenTestMeta[] =
      seed.hiddenTestCases && seed.hiddenTestCases.length > 0
        ? seed.hiddenTestCases
        : [
            {
              label: 'Boundary Case',
              category: 'boundary',
              description: `Minimum valid input constraints for ${seed.title}`,
              jsArgs: seed.samples[0]?.jsArgs,
              expectedOutput: seed.samples[0]?.output,
            },
            {
              label: 'Edge Case',
              category: 'edge',
              description: `Corner inputs (negatives, duplicates, or single-element structures) for ${seed.title}`,
              jsArgs: seed.samples[seed.samples.length - 1]?.jsArgs,
              expectedOutput: seed.samples[seed.samples.length - 1]?.output,
            },
            {
              label: 'Stress Complexity Check',
              category: 'stress',
              description: `Large N performance verification targeting ${seed.timeComplexity}`,
            },
          ];

    return {
      id: seed.id,
      number: num,
      title: seed.title,
      difficulty: seed.difficulty,
      topicId,
      topic: topicName,
      tags: seed.tags,
      statement: seed.statement,
      description: seed.description ?? seed.statement,
      inputFormat: seed.inputFormat,
      outputFormat: seed.outputFormat,
      constraints: seed.constraints,
      samples: seed.samples,
      hiddenTestCases: defaultHidden,
      hints: seed.hints,
      cppStarter,
      jsStarter,
      cppSolution: seed.cppSolution,
      jsSolution: seed.jsSolution,
      explanation: seed.explanation,
      dryRun: seed.dryRun,
      timeComplexity: seed.timeComplexity,
      spaceComplexity: seed.spaceComplexity,
      xp: XP_BY_DIFFICULTY[seed.difficulty],
      fnName: seed.fnName,
    };
  });
}
