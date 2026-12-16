#!/usr/bin/env node
// Executable preflight for The Gilded Observatory: exact difference counts
// (7/9/11 = 27), pairwise IoU 0, centroid separation, edge margins and
// applyDiffs determinism — all proven from scene data, no browser needed.
// Usage: node tools/preflight.mjs   (exit 1 on any problem)
import { preflightReport } from '../game/src/preflight.js';
import { SCENES } from '../game/src/scenes/index.js';

for (const scene of SCENES) {
  console.log(`${scene.title}: ${scene.differences.map((d) => d.id).join(', ')}`);
}
const report = preflightReport();
console.log(report.text);
process.exit(report.ok ? 0 : 1);
