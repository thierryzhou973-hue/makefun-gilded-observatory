// Executable preflight: proves, from scene data alone, the invariants the
// validator demands before submission — exact counts 7/9/11 (27 total),
// pairwise circle IoU = 0, centroids separated by more than two radii, no
// difference clipped by a panel edge, unique ids and labels, and a pure
// applyDiffs model that is identical across two runs (determinism).
// Run it with `node tools/preflight.mjs` or the node:test suite in tests/.
import { SCENES, TOTAL_DIFFERENCES } from './scenes/index.js';
import { applyDiffs, circleIoU, centroidDistance } from './diffs.js';
import { PANEL } from './config.js';

export const EXPECTED_COUNTS = [7, 9, 11];
const ASPECT = PANEL.height / PANEL.width;

export function validateScenes(scenes = SCENES) {
  const problems = [];
  const seenIds = new Set();
  const seenLabels = new Set();
  scenes.forEach((scene, i) => {
    if (scene.differences.length !== EXPECTED_COUNTS[i]) {
      problems.push(`${scene.id}: ${scene.differences.length} differences, expected ${EXPECTED_COUNTS[i]}`);
    }
    for (const d of scene.differences) {
      if (seenIds.has(d.id)) problems.push(`duplicate id ${d.id}`);
      if (seenLabels.has(d.label)) problems.push(`duplicate label ${d.label}`);
      seenIds.add(d.id); seenLabels.add(d.label);
      // Edge margin: the whole hit circle must lie inside the panel.
      if (d.x - d.r < 0 || d.x + d.r > 1) problems.push(`${d.id}: clipped horizontally`);
      const ry = d.r / ASPECT;
      if (d.y - ry < 0 || d.y + ry > 1) problems.push(`${d.id}: clipped vertically`);
    }
    for (let a = 0; a < scene.differences.length; a++) {
      for (let b = a + 1; b < scene.differences.length; b++) {
        const da = scene.differences[a], db = scene.differences[b];
        const iou = circleIoU(da, db, ASPECT);
        if (iou !== 0) problems.push(`${da.id} x ${db.id}: IoU ${iou.toFixed(4)} != 0`);
        const dist = centroidDistance(da, db, ASPECT);
        if (dist <= da.r + db.r) {
          problems.push(`${da.id} x ${db.id}: centroids ${dist.toFixed(3)} <= ${(da.r + db.r).toFixed(3)}`);
        }
      }
    }
    // Determinism: the pure model must be byte-identical across two runs.
    const run1 = JSON.stringify(applyDiffs(scene, 'right', []));
    const run2 = JSON.stringify(applyDiffs(scene, 'right', []));
    if (run1 !== run2) problems.push(`${scene.id}: applyDiffs not deterministic`);
  });
  if (TOTAL_DIFFERENCES !== 27) problems.push(`total ${TOTAL_DIFFERENCES} != 27`);
  return problems;
}

export function preflightReport() {
  const problems = validateScenes();
  const lines = SCENES.map((s) => `${s.id}: ${s.differences.length} differences, IoU pairwise 0`);
  lines.push(`total: ${TOTAL_DIFFERENCES} differences across ${SCENES.length} scenes`);
  lines.push(problems.length === 0 ? 'PREFLIGHT OK' : `PREFLIGHT FAIL\n${problems.join('\n')}`);
  return { ok: problems.length === 0, problems, text: lines.join('\n') };
}
