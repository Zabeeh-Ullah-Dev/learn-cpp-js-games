import test from 'node:test';
import assert from 'node:assert/strict';
import { DSA_PROBLEMS, DSA_TOPICS, getDailyChallengeForDate } from "./dsa/index.js";
import { FUNDAMENTALS_MODULES } from "./fundamentals/modules.js";
import { OOP_MODULES, OOP_SYSTEM_BLUEPRINTS } from "./oop/modules.js";
import { executeProblemCode } from "../utils/codeExecutor.js";
test('DSA bank has exactly 200 unique problems across all 14 topics', () => {
    assert.equal(DSA_PROBLEMS.length, 200, `Expected 200 problems, found ${DSA_PROBLEMS.length}`);
    assert.equal(DSA_TOPICS.length, 14, `Expected 14 topics, found ${DSA_TOPICS.length}`);
    const ids = new Set();
    const titles = new Set();
    const topicsSeen = new Set();
    DSA_PROBLEMS.forEach((p, idx) => {
        assert.equal(p.number, idx + 1, `Problem ${p.id} has wrong number ${p.number}`);
        assert.ok(!ids.has(p.id), `Duplicate problem id: ${p.id}`);
        assert.ok(!titles.has(p.title), `Duplicate problem title: ${p.title}`);
        ids.add(p.id);
        titles.add(p.title);
        topicsSeen.add(p.topicId);
        assert.equal(p.hints.length, 3, `Problem ${p.id} must have 3 hints`);
        assert.ok(p.cppStarter.includes('#include'), `Problem ${p.id} cppStarter missing #include`);
        assert.ok(p.jsStarter.includes('function'), `Problem ${p.id} jsStarter missing function`);
        assert.ok(p.samples.length >= 1, `Problem ${p.id} missing sample cases`);
    });
    assert.equal(topicsSeen.size, 14, 'All 14 DSA topics must have at least one problem');
});
test('All 200 DSA JavaScript reference solutions pass 100% of their live sample test cases', () => {
    const failures = [];
    for (const p of DSA_PROBLEMS) {
        const res = executeProblemCode(p, 'javascript', p.jsSolution, { isSubmit: false });
        if (res.mode !== 'live-js' || res.status !== 'Accepted' || res.passedCount !== res.totalCount) {
            failures.push(`#${p.number} ${p.id}: status=${res.status}, passed=${res.passedCount}/${res.totalCount}, summary=${res.summary}`);
        }
    }
    assert.equal(failures.length, 0, `${failures.length} JS solutions failed:\n${failures.slice(0, 15).join('\n')}`);
});
test('Simulated C++ runner is transparently labeled and detects starter vs solution code', () => {
    const twoSum = DSA_PROBLEMS.find((p) => p.id === 'two-sum');
    assert.ok(twoSum, 'two-sum problem must exist');
    const starterRun = executeProblemCode(twoSum, 'cpp', twoSum.cppStarter, { isSubmit: false });
    assert.equal(starterRun.mode, 'simulated-cpp');
    assert.equal(starterRun.status, 'Simulated Review Needed');
    const solRun = executeProblemCode(twoSum, 'cpp', twoSum.cppSolution, { isSubmit: true });
    assert.equal(solRun.mode, 'simulated-cpp');
    assert.equal(solRun.status, 'Simulated Pass');
    assert.ok(solRun.modeLabel.toLowerCase().includes('simulated'));
});
test('Fundamentals (11), OOP (9), and OOP System Blueprints (6) are complete', () => {
    assert.equal(FUNDAMENTALS_MODULES.length, 11);
    assert.equal(OOP_MODULES.length, 9);
    assert.equal(OOP_SYSTEM_BLUEPRINTS.length, 6);
    for (const m of [...FUNDAMENTALS_MODULES, ...OOP_MODULES]) {
        assert.ok(m.mcqs.length >= 3, `Module ${m.id} should have at least 3 MCQs`);
        assert.ok(m.exercises.length >= 3, `Module ${m.id} should have at least 3 exercises`);
        for (const q of m.mcqs) {
            assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
        }
    }
});
test('Daily challenge selector deterministically maps dates into the 200 DSA bank', () => {
    const a = getDailyChallengeForDate('2026-11-27');
    const b = getDailyChallengeForDate('2026-11-27');
    assert.equal(a.id, b.id);
    assert.ok(DSA_PROBLEMS.some((p) => p.id === a.id));
});
