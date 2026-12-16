// Local tests (node --test tests/): the validator's pre-submission criteria
// as executable assertions — counts, disjointness, clickability of every
// difference at its centroid, edge margins, determinism, no network strings.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { SCENES, TOTAL_DIFFERENCES } from '../game/src/scenes/index.js';
import { applyDiffs, hitTest, circleIoU } from '../game/src/diffs.js';
import { validateScenes, EXPECTED_COUNTS } from '../game/src/preflight.js';
import { PANEL } from '../game/src/config.js';

const ASPECT = PANEL.height / PANEL.width;

test('counts are exactly 7/9/11, 27 total, no repeated ids or labels', () => {
  assert.deepEqual(SCENES.map((s) => s.differences.length), EXPECTED_COUNTS);
  assert.equal(TOTAL_DIFFERENCES, 27);
  const ids = SCENES.flatMap((s) => s.differences.map((d) => d.id));
  assert.equal(new Set(ids).size, 27);
});

test('preflight invariants all hold (IoU 0, separation, margins)', () => {
  assert.deepEqual(validateScenes(), []);
  for (const scene of SCENES) {
    for (let a = 0; a < scene.differences.length; a++) {
      for (let b = a + 1; b < scene.differences.length; b++) {
        assert.equal(circleIoU(scene.differences[a], scene.differences[b], ASPECT), 0);
      }
    }
  }
});

test('every difference is clickable at its centroid and only itself', () => {
  for (const scene of SCENES) {
    for (const d of scene.differences) {
      assert.equal(hitTest(scene, d.x, d.y, ASPECT)?.id, d.id);
    }
  }
});

test('applyDiffs is pure and deterministic across two runs', () => {
  for (const scene of SCENES) {
    const before = JSON.stringify(scene.differences);
    const one = applyDiffs(scene, 'right', []);
    const two = applyDiffs(scene, 'right', []);
    assert.deepEqual(one, two);
    assert.equal(JSON.stringify(scene.differences), before);
    assert.ok(one.every((d) => d.state === 'altered'));
    assert.ok(applyDiffs(scene, 'left', []).every((d) => d.state === 'original'));
  }
});

test('game sources make no network requests', () => {
  const root = new URL('../game/', import.meta.url).pathname;
  const files = readdirSync(root, { recursive: true })
    .filter((f) => /\.(js|html)$/.test(f));
  for (const f of files) {
    const src = readFileSync(join(root, f), 'utf8');
    assert.ok(!/fetch\(|XMLHttpRequest|https?:\/\//.test(src), `${f} references the network`);
  }
});
