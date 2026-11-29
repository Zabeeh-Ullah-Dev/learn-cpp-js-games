import test from 'node:test';
import assert from 'node:assert/strict';
import { addPracticeDate, computeStreakSummary, formatUtcDateKey, parseDateKeyUtc, shiftDateKey, } from './streak';
test('date key UTC helpers shift across month and leap boundaries accurately', () => {
    assert.equal(formatUtcDateKey(parseDateKeyUtc('2026-11-28')), '2026-11-28');
    assert.equal(shiftDateKey('2026-11-01', -1), '2026-10-31');
    assert.equal(shiftDateKey('2024-03-01', -1), '2024-02-29');
    assert.equal(shiftDateKey('2026-12-31', 1), '2027-01-01');
});
test('addPracticeDate deduplicates and sorts chronologically', () => {
    const res = addPracticeDate(['2026-11-28', '2026-11-25'], '2026-11-27');
    assert.deepEqual(res, ['2026-11-25', '2026-11-27', '2026-11-28']);
    const dup = addPracticeDate(res, '2026-11-27');
    assert.deepEqual(dup, ['2026-11-25', '2026-11-27', '2026-11-28']);
});
test('computeStreakSummary handles empty practice history', () => {
    const summary = computeStreakSummary([], '2026-11-28');
    assert.equal(summary.current, 0);
    assert.equal(summary.longest, 0);
    assert.equal(summary.practicedToday, false);
    assert.equal(summary.atRisk, false);
    assert.equal(summary.totalPracticeDays, 0);
    assert.equal(summary.last7Days.length, 7);
    assert.equal(summary.last7Days[6].dateKey, '2026-11-28');
    assert.equal(summary.last7Days[6].isToday, true);
    assert.equal(summary.last7Days.every((d) => !d.practiced), true);
    assert.deepEqual(summary.milestone, { target: 3, remaining: 3, progressPct: 0 });
});
test('computeStreakSummary counts consecutive days ending today and milestone progress', () => {
    const dates = [
        '2026-11-24',
        '2026-11-25',
        '2026-11-26',
        '2026-11-27',
        '2026-11-28',
    ];
    const summary = computeStreakSummary(dates, '2026-11-28');
    assert.equal(summary.current, 5);
    assert.equal(summary.longest, 5);
    assert.equal(summary.practicedToday, true);
    assert.equal(summary.atRisk, false);
    assert.equal(summary.totalPracticeDays, 5);
    assert.equal(summary.last7Days.filter((d) => d.practiced).length, 5);
    assert.deepEqual(summary.milestone, { target: 7, remaining: 2, progressPct: 71 });
});
test('computeStreakSummary keeps streak alive and marks atRisk when practiced yesterday but not today', () => {
    const dates = ['2026-11-25', '2026-11-26', '2026-11-27'];
    const summary = computeStreakSummary(dates, '2026-11-28');
    assert.equal(summary.current, 3);
    assert.equal(summary.longest, 3);
    assert.equal(summary.practicedToday, false);
    assert.equal(summary.atRisk, true);
    assert.equal(summary.milestone.target, 7);
    assert.equal(summary.milestone.remaining, 4);
});
test('computeStreakSummary breaks current streak on 2-day gap while preserving longest historical run', () => {
    const dates = [
        '2026-11-10',
        '2026-11-11',
        '2026-11-12',
        '2026-11-13',
        '2026-11-14',
        '2026-11-15',
        '2026-11-28',
    ];
    const summary = computeStreakSummary(dates, '2026-11-28');
    assert.equal(summary.current, 1);
    assert.equal(summary.longest, 6);
    assert.equal(summary.practicedToday, true);
    assert.equal(summary.atRisk, false);
    assert.equal(summary.totalPracticeDays, 7);
});
test('computeStreakSummary resets current to 0 if last practice was 2+ days ago', () => {
    const dates = ['2026-11-24', '2026-11-25', '2026-11-26'];
    const summary = computeStreakSummary(dates, '2026-11-28');
    assert.equal(summary.current, 0);
    assert.equal(summary.longest, 3);
    assert.equal(summary.practicedToday, false);
    assert.equal(summary.atRisk, false);
});
