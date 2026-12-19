// v3.5 run bookkeeping: pure logic, no DOM — a fresh run is empty, three
// recorded scenes complete it with summed time and misses, clearing one
// scene makes it incomplete again, and the HUD format stays mm:ss.
import test from 'node:test';
import assert from 'node:assert/strict';
import { newRun, recordScene, clearScene, allDone, summarize } from '../game/src/run.js';
import { formatTime } from '../game/src/hud.js';
import { VERSION } from '../game/src/config.js';

test('a fresh run has one empty slot per scene and is not done', () => {
  const run = newRun(3);
  assert.deepEqual(run.times, [null, null, null]);
  assert.deepEqual(run.misses, [0, 0, 0]);
  assert.equal(allDone(run), false);
  assert.equal(summarize(run), null);
});

test('recording the three scenes completes the run with exact totals', () => {
  const run = newRun(3);
  recordScene(run, 0, 47.4, 1);
  assert.equal(allDone(run), false);
  recordScene(run, 1, 83, 2);
  recordScene(run, 2, 156.9, 3);
  assert.equal(allDone(run), true);
  assert.deepEqual(run.times, [47, 83, 157]);
  assert.deepEqual(summarize(run), { scenes: 3, seconds: 287, misses: 6 });
});

test('clearing a solved scene makes the run incomplete again', () => {
  const run = newRun(3);
  recordScene(run, 0, 30, 0);
  recordScene(run, 1, 40, 1);
  recordScene(run, 2, 50, 2);
  clearScene(run, 1);
  assert.deepEqual(run.times, [30, null, 50]);
  assert.equal(allDone(run), false);
  recordScene(run, 1, 65, 0);
  assert.deepEqual(summarize(run), { scenes: 3, seconds: 145, misses: 2 });
});

test('negative or fractional inputs are normalised', () => {
  const run = newRun(1);
  recordScene(run, 0, 12.6, -4);
  assert.deepEqual(run.times, [13]);
  assert.deepEqual(run.misses, [0]);
});

test('formatTime is mm:ss', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(83), '01:23');
  assert.equal(formatTime(156), '02:36');
  assert.equal(formatTime(3600), '60:00');
});

test('VERSION is the v3.5 line', () => {
  assert.equal(VERSION, '3.5');
});
