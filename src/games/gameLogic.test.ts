import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ONE_LINE_CHALLENGES,
  computeNitroSpeed,
  computeRunnerScoreGain,
  getChallengesFor,
  validateOneLineCode,
} from './codingGameChallenges';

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
  assert.equal(computeNitroSpeed(320, 5), 340); // capped at max speed
  assert.ok(computeRunnerScoreGain(4, true) > computeRunnerScoreGain(0, true));
});
