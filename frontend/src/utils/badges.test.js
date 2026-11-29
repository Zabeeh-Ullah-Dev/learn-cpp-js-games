import test from 'node:test';
import assert from 'node:assert/strict';
import { computeLanguageStats, evaluateAchievementBadges } from './badges';
const EMPTY_INPUT = {
    problemStatus: {},
    savedCode: {},
    submissions: {},
    completedLessons: [],
    completedDsaTopics: [],
    completedMcqs: {},
    streakCurrent: 0,
    streakLongest: 0,
    xp: 0,
};
test('empty store locks all achievement badges at 0% progress', () => {
    const badges = evaluateAchievementBadges(EMPTY_INPUT);
    assert.equal(badges.length, 12);
    assert.equal(badges.filter((b) => b.unlocked).length, 0);
    assert.equal(badges.every((b) => b.progressPct === 0), true);
});
test('C++ and JavaScript activity unlocks corresponding language badges and bilingual badge', () => {
    const input = {
        ...EMPTY_INPUT,
        problemStatus: {
            'two-sum': 'solved',
            'maximum-subarray-kadane': 'solved',
            'valid-anagram': 'solved',
        },
        savedCode: {
            'two-sum': { cpp: 'int main(){}', javascript: 'function solve(){}' },
        },
        submissions: {
            'two-sum': [
                {
                    id: 's1',
                    problemId: 'two-sum',
                    language: 'cpp',
                    status: 'Simulated Pass',
                    mode: 'simulated-cpp',
                    passedCount: 3,
                    totalCount: 3,
                    runtimeMs: 4,
                    timestamp: '2026-11-28T00:00:00Z',
                    codePreview: 'int main(){}',
                },
                {
                    id: 's2',
                    problemId: 'two-sum',
                    language: 'javascript',
                    status: 'Accepted',
                    mode: 'live-js',
                    passedCount: 3,
                    totalCount: 3,
                    runtimeMs: 2,
                    timestamp: '2026-11-28T00:01:00Z',
                    codePreview: 'function solve(){}',
                },
            ],
        },
        completedDsaTopics: ['arrays', 'graphs'],
        streakCurrent: 4,
        streakLongest: 4,
        xp: 450,
    };
    const stats = computeLanguageStats(input);
    assert.equal(stats.cppActivityCount, 1);
    assert.equal(stats.cppSolvedCount, 1);
    assert.equal(stats.jsSolvedCount, 3);
    assert.equal(stats.bilingualProblems, 1);
    const badges = evaluateAchievementBadges(input);
    const byId = new Map(badges.map((b) => [b.id, b]));
    assert.equal(byId.get('cpp-first-compile')?.unlocked, true);
    assert.equal(byId.get('js-ignition')?.unlocked, true);
    assert.equal(byId.get('js-algorithm-sprinter')?.unlocked, true);
    assert.equal(byId.get('polyglot-dual-track')?.unlocked, true);
    assert.equal(byId.get('dsa-visualizer-scholar')?.unlocked, true);
    assert.equal(byId.get('streak-momentum')?.unlocked, true);
    assert.equal(byId.get('js-v8-optimizer')?.unlocked, false);
    assert.equal(byId.get('js-v8-optimizer')?.progressPct, 30);
});
