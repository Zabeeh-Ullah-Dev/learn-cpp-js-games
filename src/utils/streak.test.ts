import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarDaysBetween, computeUpdatedStreak } from './streak';

test('First visit initializes daily streak to 1 with today as lastLoginDate', () => {
  const s = computeUpdatedStreak(null, '2026-11-26');
  assert.deepEqual(s, {
    currentStreak: 1,
    longestStreak: 1,
    lastLoginDate: '2026-11-26',
  });
});

test('Same-day revisit preserves streak without double counting', () => {
  const existing = { currentStreak: 4, longestStreak: 7, lastLoginDate: '2026-11-26' };
  const s = computeUpdatedStreak(existing, '2026-11-26');
  assert.equal(s.currentStreak, 4);
  assert.equal(s.longestStreak, 7);
  assert.equal(s.lastLoginDate, '2026-11-26');
});

test('Consecutive next-day login increments currentStreak and updates longestStreak', () => {
  const existing = { currentStreak: 4, longestStreak: 4, lastLoginDate: '2026-11-30' };
  const s = computeUpdatedStreak(existing, '2026-12-01');
  assert.equal(calendarDaysBetween('2026-11-30', '2026-12-01'), 1);
  assert.equal(s.currentStreak, 5);
  assert.equal(s.longestStreak, 5);
  assert.equal(s.lastLoginDate, '2026-12-01');
});

test('Gap of 2 or more days resets currentStreak to 1 while preserving longestStreak', () => {
  const existing = { currentStreak: 9, longestStreak: 9, lastLoginDate: '2026-11-20' };
  const s = computeUpdatedStreak(existing, '2026-11-26');
  assert.equal(s.currentStreak, 1);
  assert.equal(s.longestStreak, 9);
  assert.equal(s.lastLoginDate, '2026-11-26');
});
