import test from 'node:test';
import assert from 'node:assert/strict';
import { PROBLEMS } from '../data/problems/index';
import { filterAndSortProblems, getDifficultyCounts } from './problemFilters';
test('filterAndSortProblems filters accurately by difficulty dropdown value', () => {
    const easyOnly = filterAndSortProblems(PROBLEMS, {
        track: 'all',
        topic: 'All',
        difficulty: 'Easy',
        searchQuery: '',
        sortBy: 'default',
    });
    const hardOnly = filterAndSortProblems(PROBLEMS, {
        track: 'all',
        topic: 'All',
        difficulty: 'Hard',
        searchQuery: '',
        sortBy: 'default',
    });
    assert.ok(easyOnly.length > 0);
    assert.ok(hardOnly.length > 0);
    assert.ok(easyOnly.every((p) => p.difficulty === 'Easy'));
    assert.ok(hardOnly.every((p) => p.difficulty === 'Hard'));
});
test('filterAndSortProblems sorts by difficulty ascending and descending', () => {
    const asc = filterAndSortProblems(PROBLEMS, {
        track: 'all',
        topic: 'All',
        difficulty: 'All',
        searchQuery: '',
        sortBy: 'difficulty-asc',
    });
    const desc = filterAndSortProblems(PROBLEMS, {
        track: 'all',
        topic: 'All',
        difficulty: 'All',
        searchQuery: '',
        sortBy: 'difficulty-desc',
    });
    assert.equal(asc[0].difficulty, 'Easy');
    assert.equal(asc[asc.length - 1].difficulty, 'Hard');
    assert.equal(desc[0].difficulty, 'Hard');
    assert.equal(desc[desc.length - 1].difficulty, 'Easy');
});
test('getDifficultyCounts sums to total problem bank size', () => {
    const counts = getDifficultyCounts(PROBLEMS, 'all');
    assert.equal(counts.Easy + counts.Medium + counts.Hard, counts.All);
    assert.equal(counts.All, PROBLEMS.length);
});
