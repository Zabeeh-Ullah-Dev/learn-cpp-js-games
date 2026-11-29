import test from 'node:test';
import assert from 'node:assert/strict';
import { PROBLEMS } from '../data/problems/index';
import { DEFAULT_PROGRESS } from './storage';
import { applyProblemSolveWithDailyBonus, formatCountdownToMidnight, getDailyChallenge, } from './dailyChallenge';
test('getDailyChallenge returns deterministic unique problem for a given date', () => {
    const d1a = getDailyChallenge('2026-11-26', PROBLEMS);
    const d1b = getDailyChallenge('2026-11-26', PROBLEMS);
    const d2 = getDailyChallenge('2026-11-27', PROBLEMS);
    const d3 = getDailyChallenge('2026-11-28', PROBLEMS);
    assert.equal(d1a.problem.id, d1b.problem.id);
    assert.notEqual(d1a.problem.id, d2.problem.id);
    assert.notEqual(d2.problem.id, d3.problem.id);
    assert.ok(d1a.bonusXp >= 75);
    assert.equal(d1a.totalXp, d1a.problem.xp + d1a.bonusXp);
});
test('applyProblemSolveWithDailyBonus awards base XP + extra daily bonus once per date', () => {
    const daily = getDailyChallenge('2026-11-26', PROBLEMS);
    // First solve of today's daily challenge awards both base XP and bonus XP
    const first = applyProblemSolveWithDailyBonus(DEFAULT_PROGRESS, daily.problem, daily);
    assert.equal(first.earnedBaseXp, daily.problem.xp);
    assert.equal(first.earnedDailyBonusXp, daily.bonusXp);
    assert.equal(first.next.xp, daily.problem.xp + daily.bonusXp);
    assert.ok(first.next.solvedProblems.includes(daily.problem.id));
    assert.ok(first.next.completedDailyChallenges.includes('2026-11-26'));
    // Re-running tests on the same date does not double-award XP
    const repeat = applyProblemSolveWithDailyBonus(first.next, daily.problem, daily);
    assert.equal(repeat.earnedBaseXp, 0);
    assert.equal(repeat.earnedDailyBonusXp, 0);
    assert.equal(repeat.next.xp, first.next.xp);
    // If user solved the problem on an earlier day, solving it as today's daily still awards daily bonus
    const previouslySolved = {
        ...DEFAULT_PROGRESS,
        solvedProblems: [daily.problem.id],
        xp: 200,
    };
    const bonusOnly = applyProblemSolveWithDailyBonus(previouslySolved, daily.problem, daily);
    assert.equal(bonusOnly.earnedBaseXp, 0);
    assert.equal(bonusOnly.earnedDailyBonusXp, daily.bonusXp);
    assert.equal(bonusOnly.next.xp, 200 + daily.bonusXp);
});
test('formatCountdownToMidnight formats remaining time cleanly', () => {
    const sample = new Date(2026, 10, 26, 22, 30, 15); // 1h 29m 45s left
    assert.equal(formatCountdownToMidnight(sample), '01h 29m 45s');
});
