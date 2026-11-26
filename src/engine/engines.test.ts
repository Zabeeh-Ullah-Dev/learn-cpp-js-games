import test from 'node:test';
import assert from 'node:assert/strict';
import { runCppCode, runCppProblemTests } from './cppInterpreter';
import { runJsCode, runJsProblemTests } from './jsRunner';
import { LESSONS } from '../data/lessons';
import { PROBLEMS, FUNDAMENTALS_PROBLEMS, OOP_PROBLEMS, DSA_PROBLEMS } from '../data/problems/index';

test('Curriculum contains 20 Fundamentals, 20 OOP, and 150 DSA problems (190 total)', () => {
  assert.equal(FUNDAMENTALS_PROBLEMS.length, 20);
  assert.equal(OOP_PROBLEMS.length, 20);
  assert.equal(DSA_PROBLEMS.length, 150);
  assert.equal(PROBLEMS.length, 190);
});

test('JS runner captures console.log output and protects against infinite loops', () => {
  const ok = runJsCode('const x = 21; console.log("Answer:", x * 2);');
  assert.equal(ok.error, null);
  assert.deepEqual(ok.stdout, ['Answer: 42']);

  const infinite = runJsCode('while (true) {}');
  assert.ok(infinite.error && infinite.error.includes('150,000'));
});

test('C++ interpreter executes cout, vectors, pointers, and classes', () => {
  const res = runCppCode(`
    #include <iostream>
    #include <vector>
    int main() {
      int x = 10;
      int* p = &x;
      *p = 25;
      std::vector<int> v = {3, 1, 2};
      v.push_back(x);
      std::cout << "Val=" << x << " Len=" << v.size() << std::endl;
      return 0;
    }
  `);
  assert.equal(res.error, null);
  assert.deepEqual(res.stdout, ['Val=25 Len=4']);
});

test('All 14 lesson solutions execute cleanly and satisfy expected output check', () => {
  for (const lesson of LESSONS) {
    const result =
      lesson.language === 'cpp'
        ? runCppCode(lesson.solutionCode)
        : runJsCode(lesson.solutionCode);
    assert.equal(result.error, null, `Lesson ${lesson.id} failed with error: ${result.error}`);
    const joined = result.stdout.join('\n');
    assert.ok(
      joined.includes(lesson.expectedOutputContains),
      `Lesson ${lesson.id} output "${joined}" did not contain "${lesson.expectedOutputContains}"`
    );
  }
});

test('All 190 algorithmic problems pass every test case in both JavaScript and C++', () => {
  for (const problem of PROBLEMS) {
    const jsRes = runJsProblemTests(
      problem.solutionCode.javascript,
      problem.functionName,
      problem.testCases
    );
    assert.equal(jsRes.error, null, `JS error on ${problem.id}: ${jsRes.error}`);
    assert.equal(
      jsRes.allPassed,
      true,
      `JS tests failed on ${problem.id}: ${JSON.stringify(jsRes.results)}`
    );

    const cppRes = runCppProblemTests(
      problem.solutionCode.cpp,
      problem.functionName,
      problem.testCases
    );
    assert.equal(cppRes.error, null, `C++ error on ${problem.id}: ${cppRes.error}`);
    assert.equal(
      cppRes.allPassed,
      true,
      `C++ tests failed on ${problem.id}: ${JSON.stringify(cppRes.results)}`
    );
  }
});
