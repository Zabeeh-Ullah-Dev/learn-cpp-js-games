import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ONE_LINE_CHALLENGES,
  computeNitroSpeed,
  computeRunnerScoreGain,
  getChallengesFor,
  validateOneLineCode,
} from './codingGameChallenges';
import {
  RACER_LANE_WIDTH,
  checkRacerCollision,
  checkRelicPickup,
  clampLane,
  computeJumpArcY,
  computeRaceProgressPct,
  isRivalOvertaken,
  laneToWorldX,
  resolveTempleHazard,
  shuffleQuickChips,
} from './gameSimulation';

test('Every Beginner, Fundamentals, and OOP tier has challenges for both C++ and JavaScript', () => {
  for (const lang of ['cpp', 'javascript'] as const) {
    for (const tier of ['beginner', 'fundamentals', 'oop'] as const) {
      const list = getChallengesFor(lang, tier);
      assert.ok(list.length >= 5, `Expected >= 5 challenges for ${lang}/${tier}, got ${list.length}`);
    }
  }
});

test('One-line code validator accepts flexible spacing and valid alternatives, rejects invalid code', () => {
  for (const ch of ONE_LINE_CHALLENGES) {
    assert.equal(
      validateOneLineCode(ch.exampleAnswer, ch),
      true,
      `Example answer failed for ${ch.id}`
    );
    assert.equal(
      validateOneLineCode('completely invalid syntax ???', ch),
      false,
      `Invalid input falsely accepted for ${ch.id}`
    );
  }

  const cppInt = ONE_LINE_CHALLENGES.find((c) => c.id === 'cpp-beg-1')!;
  assert.equal(validateOneLineCode('int   speed=100', cppInt), true);

  const jsDouble = ONE_LINE_CHALLENGES.find((c) => c.id === 'js-beg-4')!;
  assert.equal(validateOneLineCode('speed *= 2;', jsDouble), true);
});

test('Racing nitro speed and runner score scaling compute cleanly', () => {
  assert.ok(computeNitroSpeed(140, 3) > 140);
  assert.equal(computeNitroSpeed(320, 5), 340);
  assert.ok(computeRunnerScoreGain(4, true) > computeRunnerScoreGain(0, true));
});

test('3D Racer lane math, collision detection, and overtake checks are accurate', () => {
  assert.equal(clampLane(-2), 0);
  assert.equal(clampLane(5), 2);
  assert.equal(laneToWorldX(1, RACER_LANE_WIDTH), 0);
  assert.equal(laneToWorldX(0, RACER_LANE_WIDTH), -RACER_LANE_WIDTH);
  assert.equal(laneToWorldX(2, RACER_LANE_WIDTH), RACER_LANE_WIDTH);

  // Same lane inside collision Z window -> collision
  assert.equal(checkRacerCollision(0, 0.2, -1.2), true);
  // Adjacent lane -> no collision
  assert.equal(checkRacerCollision(0, RACER_LANE_WIDTH, -1.2), false);
  // Far ahead -> no collision
  assert.equal(checkRacerCollision(0, 0, -18), false);
  // Overtaken behind player
  assert.equal(isRivalOvertaken(4.5), true);
  assert.equal(isRivalOvertaken(-2.0), false);
  assert.equal(computeRaceProgressPct(1400, 2800), 50);
});

test('3D Runner jump arc, relic pickup, hazard resolution, and chip shuffle work accurately', () => {
  assert.equal(computeJumpArcY(0, 2.5), 0);
  assert.ok(Math.abs(computeJumpArcY(0.5, 2.5) - 2.5) < 0.0001);
  assert.ok(Math.abs(computeJumpArcY(1, 2.5)) < 0.0001);

  assert.equal(checkRelicPickup(0, 0.4, -0.5), true);
  assert.equal(checkRelicPickup(0, 2.35, -0.5), false);

  assert.equal(resolveTempleHazard(-8, false, false), 'none');
  assert.equal(resolveTempleHazard(0.1, false, false), 'hit');
  assert.equal(resolveTempleHazard(0.1, true, false), 'cleared-pass');
  assert.equal(resolveTempleHazard(0.1, false, true), 'none');

  const shuffled = shuffleQuickChips(['a', 'b', 'c'], 5);
  assert.equal(shuffled.length, 3);
  assert.deepEqual([...shuffled].sort(), ['a', 'b', 'c']);
});
