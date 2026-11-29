import test from 'node:test';
import assert from 'node:assert/strict';
import { computeStrengthsAndWeaknesses } from "./strengths.js";
test('computeStrengthsAndWeaknesses returns core focus suggestions on empty workspace', () => {
    const result = computeStrengthsAndWeaknesses({
        problemStatus: {},
        submissions: {},
        completedDsaTopics: [],
    });
    assert.equal(result.allTopics.length, 14);
    assert.equal(result.strongAreas.length, 0);
    assert.ok(result.weakAreas.length >= 3);
    assert.equal(result.overallAccuracyPct, null);
    assert.equal(result.recommendedTopic.topicId, 'arrays');
});
test('computeStrengthsAndWeaknesses identifies strong and weak areas accurately from progress and submissions', () => {
    const result = computeStrengthsAndWeaknesses({
        problemStatus: {
            'two-sum': 'solved',
            'maximum-subarray-kadane': 'solved',
            'dijkstra-shortest-paths': 'attempted',
            'edit-distance-levenshtein': 'attempted',
        },
        submissions: {
            'two-sum': [
                {
                    id: 's1',
                    problemId: 'two-sum',
                    language: 'javascript',
                    status: 'Accepted',
                    mode: 'live-js',
                    passedCount: 3,
                    totalCount: 3,
                    runtimeMs: 12,
                    timestamp: '2026-11-29T00:00:00Z',
                    codePreview: 'return [0,1];',
                },
            ],
            'dijkstra-shortest-paths': [
                {
                    id: 's2',
                    problemId: 'dijkstra-shortest-paths',
                    language: 'javascript',
                    status: 'Wrong Answer',
                    mode: 'live-js',
                    passedCount: 1,
                    totalCount: 3,
                    runtimeMs: 18,
                    timestamp: '2026-11-29T00:01:00Z',
                    codePreview: 'return [];',
                },
                {
                    id: 's3',
                    problemId: 'dijkstra-shortest-paths',
                    language: 'javascript',
                    status: 'Runtime Error',
                    mode: 'live-js',
                    passedCount: 0,
                    totalCount: 3,
                    runtimeMs: 5,
                    timestamp: '2026-11-29T00:02:00Z',
                    codePreview: 'throw new Error();',
                },
            ],
        },
        completedDsaTopics: ['arrays'],
    });
    assert.ok(result.strongAreas.some((t) => t.topicId === 'arrays'));
    assert.ok(result.weakAreas.some((t) => t.topicId === 'graphs'));
    assert.ok(result.weakAreas.some((t) => t.topicId === 'dynamic-programming'));
    assert.equal(result.overallAccuracyPct, 33);
    assert.ok(result.recommendedTopic.topicId === 'graphs' ||
        result.recommendedTopic.topicId === 'dynamic-programming');
});
test('computeStrengthsAndWeaknesses respects user self-reported strong and weak areas', () => {
    const result = computeStrengthsAndWeaknesses({
        problemStatus: {},
        submissions: {},
        selfReportedStrongAreas: ['trees'],
        selfReportedWeakAreas: ['dynamic-programming'],
    });
    assert.ok(result.strongAreas.some((t) => t.topicId === 'trees'));
    assert.equal(result.weakAreas[0]?.topicId, 'dynamic-programming');
});
