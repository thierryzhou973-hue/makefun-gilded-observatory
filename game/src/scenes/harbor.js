// Scene 1 — Harbour Dawn (7 differences). Warm sunrise over a fishing harbour:
// lighthouse, sailboat, buoy, dock crates. Each difference is a different
// visual verb (shrinks, vanishes, recolours, flips, appears, recounts) and
// sits in its own region of the panel; none repeats in the other scenes.
import { sky, circle, rect, tri, line, cloud, roundRect } from '../paint.js';
import { seededPoints } from '../rng.js';

export const harbor = {
  id: 'harbour-dawn',
  title: 'Scene 1 · Harbour Dawn',
  seed: 101,
  differences: [
    { id: 'sun-shrinks', label: 'the sun shrinks and turns coral', verb: 'shrinks', x: 0.15, y: 0.17, r: 0.085 },
    { id: 'cloud-vanishes', label: 'a cloud vanishes', verb: 'vanishes', x: 0.83, y: 0.15, r: 0.085 },
    { id: 'lighthouse-recolours', label: 'the lighthouse stripes turn teal', verb: 'recolours', x: 0.30, y: 0.42, r: 0.085 },
    { id: 'sail-flips', label: 'the sail flips to the other side', verb: 'flips', x: 0.63, y: 0.40, r: 0.085 },
    { id: 'buoy-vanishes', label: 'the buoy is gone', verb: 'vanishes', x: 0.15, y: 0.72, r: 0.085 },
    { id: 'fish-appears', label: 'a fish leaps from the water', verb: 'appears', x: 0.47, y: 0.74, r: 0.085 },
    { id: 'crates-recount', label: 'three crates become two', verb: 'recounts', x: 0.85, y: 0.74, r: 0.085 },
  ],
  paint(ctx, w, h, altered) {
    sky(ctx, w, h, [[0, '#ffe3a3'], [0.45, '#ffb37a'], [0.62, '#ff8f6b'], [1, '#2a9d8f']]);
    // Sun (difference: shrinks + coral on the right).
    const sun = altered.has('sun-shrinks');
    circle(ctx, 0.15 * w, 0.17 * h, sun ? 30 : 46, sun ? '#ff6b4a' : '#ffd93d');
    circle(ctx, 0.15 * w, 0.17 * h, sun ? 44 : 62, 'rgba(255,217,61,0.25)');
    // Clouds; the right-hand one vanishes when altered.
    cloud(ctx, 0.45 * w, 0.13 * h, 0.9, 'rgba(255,255,255,0.9)');
    if (!altered.has('cloud-vanishes')) cloud(ctx, 0.83 * w, 0.15 * h, 1.05, '#ffffff');
    cloud(ctx, 0.62 * w, 0.26 * h, 0.65, 'rgba(255,244,214,0.85)');
    // Birds.
    for (const [bx, by] of [[0.36, 0.2], [0.42, 0.24], [0.72, 0.3]]) {
      line(ctx, bx * w - 12, by * h, bx * w, by * h - 7, '#5b3a29', 3);
      line(ctx, bx * w, by * h - 7, bx * w + 12, by * h, '#5b3a29', 3);
    }
    // Distant headland + sea.
    tri(ctx, 0, 0.62 * h, 0.34 * w, 0.44 * h, 0.58 * w, 0.62 * h, '#7f5539');
    rect(ctx, 0, 0.62 * h, w, 0.38 * h, '#177e89');
    rect(ctx, 0, 0.62 * h, w, 6, '#ffd93d');
    for (const p of seededPoints(this.seed, 46)) {
      const y = 0.66 * h + p.y * 0.3 * h;
      line(ctx, p.x * w, y, p.x * w + 16 + p.s * 22, y, 'rgba(255,255,255,0.5)', 3);
    }
    // Lighthouse on its rock (difference: stripe colour).
    const stripe = altered.has('lighthouse-recolours') ? '#0e7c86' : '#e63946';
    tri(ctx, 0.2 * w, 0.66 * h, 0.3 * w, 0.56 * h, 0.42 * w, 0.66 * h, '#6d6875');
    for (let i = 0; i < 4; i++) {
      const y = 0.30 * h + i * 0.075 * h;
      rect(ctx, 0.3 * w - 24 + i * 2, y, 48 - i * 4, 0.075 * h, i % 2 ? '#fff7e8' : stripe);
    }
    rect(ctx, 0.3 * w - 18, 0.255 * h, 36, 0.045 * h, '#17203a');
    circle(ctx, 0.3 * w, 0.277 * h, 9, '#ffe66d');
    tri(ctx, 0.3 * w, 0.215 * h, 0.3 * w - 24, 0.255 * h, 0.3 * w + 24, 0.255 * h, '#e63946');
    // Sailboat (difference: sail flips side).
    const flip = altered.has('sail-flips') ? -1 : 1;
    const bx = 0.63 * w, by = 0.52 * h;
    line(ctx, bx, by - 118, bx, by, '#5b3a29', 6);
    tri(ctx, bx, by - 116, bx, by - 8, bx + flip * 74, by - 8, '#fff7e8');
    tri(ctx, bx, by - 96, bx, by - 8, bx - flip * 48, by - 8, '#f4b942');
    tri(ctx, bx - 58, by, bx + 58, by, bx + 38, by + 30, '#9d4edd');
    rect(ctx, bx - 58, by - 6, 116, 10, '#5b3a29');
    // Buoy (difference: vanishes).
    if (!altered.has('buoy-vanishes')) {
      const ux = 0.15 * w, uy = 0.72 * h;
      tri(ctx, ux, uy - 42, ux - 26, uy + 22, ux + 26, uy + 22, '#e63946');
      rect(ctx, ux - 26, uy - 4, 52, 13, '#fff7e8');
      circle(ctx, ux, uy - 50, 10, '#ffd93d');
    }
    // Leaping fish (difference: appears only on the right).
    if (altered.has('fish-appears')) {
      const fx = 0.47 * w, fy = 0.74 * h;
      ctx.beginPath(); ctx.ellipse(fx, fy, 42, 20, -0.5, 0, Math.PI * 2);
      ctx.fillStyle = '#4361ee'; ctx.fill();
      tri(ctx, fx + 34, fy + 16, fx + 62, fy + 34, fx + 58, fy - 2, '#3a0ca3');
      circle(ctx, fx - 24, fy - 10, 5, '#ffffff');
      for (const dx of [-30, 0, 30]) circle(ctx, fx + dx, fy + 34, 5, 'rgba(255,255,255,0.8)');
    }
    // Dock + crates (difference: three crates become two).
    rect(ctx, 0.7 * w, 0.84 * h, 0.3 * w, 14, '#6b4226');
    for (let i = 0; i < 4; i++) rect(ctx, (0.72 + i * 0.08) * w, 0.84 * h, 9, 0.13 * h, '#54341e');
    const crates = altered.has('crates-recount') ? 2 : 3;
    for (let i = 0; i < crates; i++) {
      const cx = 0.85 * w + (i - 1) * 52, cy = 0.74 * h;
      roundRect(ctx, cx - 24, cy - 24, 48, 48, 5, i % 2 ? '#bc6c25' : '#dda15e');
      line(ctx, cx - 24, cy - 24, cx + 24, cy + 24, '#7f4f24', 4);
      line(ctx, cx + 24, cy - 24, cx - 24, cy + 24, '#7f4f24', 4);
    }
  },
};
