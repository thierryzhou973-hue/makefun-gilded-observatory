// Scene 2 — Night Market (9 differences), the cover scene. Indigo night,
// paper lanterns, striped awnings, a sleeping cat and jars of spice. Nine
// differences on a loose 3x3 grid, each a verb used nowhere else: a lantern
// vanishes, a sign swaps moon for star, a lantern grows, awning stripes
// invert, the cat wakes, spice jars recolour, fruit recounts, a window goes
// dark, flowers appear in a bicycle basket.
import { sky, circle, rect, tri, line, star, lantern, roundRect, ring } from '../paint.js';
import { seededPoints } from '../rng.js';

export const market = {
  id: 'night-market',
  title: 'Scene 2 · Night Market',
  seed: 202,
  differences: [
    { id: 'lantern-vanishes', label: 'a paper lantern vanishes', verb: 'vanishes', x: 0.16, y: 0.17, r: 0.08 },
    { id: 'sign-swaps', label: 'the sign swaps its moon for a star', verb: 'swaps', x: 0.50, y: 0.17, r: 0.08 },
    { id: 'lantern-grows', label: 'the big lantern grows', verb: 'grows', x: 0.84, y: 0.17, r: 0.08 },
    { id: 'awning-inverts', label: 'the awning stripes invert', verb: 'inverts', x: 0.16, y: 0.48, r: 0.08 },
    { id: 'cat-wakes', label: 'the cat wakes up', verb: 'wakes', x: 0.50, y: 0.48, r: 0.08 },
    { id: 'jars-recolour', label: 'the spice jars change colour', verb: 'recolours', x: 0.84, y: 0.48, r: 0.08 },
    { id: 'fruit-recounts', label: 'the oranges lose one of their number', verb: 'recounts', x: 0.16, y: 0.78, r: 0.08 },
    { id: 'window-darkens', label: 'the lit window goes dark', verb: 'darkens', x: 0.50, y: 0.78, r: 0.08 },
    { id: 'flowers-appear', label: 'flowers appear in the bicycle basket', verb: 'appears', x: 0.84, y: 0.78, r: 0.08 },
  ],
  paint(ctx, w, h, altered) {
    sky(ctx, w, h, [[0, '#1b1b4b'], [0.55, '#3a2a6b'], [1, '#6d3b6e']]);
    for (const p of seededPoints(this.seed, 60)) {
      circle(ctx, p.x * w, p.y * 0.4 * h, 1.6 + p.s * 1.8, 'rgba(255,255,255,0.85)');
    }
    // Rooftop silhouettes.
    rect(ctx, 0, 0.34 * h, 0.24 * w, 0.3 * h, '#241b4d');
    rect(ctx, 0.76 * w, 0.3 * h, 0.24 * w, 0.34 * h, '#241b4d');
    tri(ctx, -10, 0.34 * h, 0.12 * w, 0.24 * h, 0.26 * w, 0.34 * h, '#171233');
    tri(ctx, 0.74 * w, 0.3 * h, 0.88 * w, 0.2 * h, 1.02 * w, 0.3 * h, '#171233');
    // String lights sagging across the street.
    for (const [y0, sag] of [[0.08, 0.06], [0.3, 0.05]]) {
      ctx.beginPath(); ctx.moveTo(0, y0 * h);
      ctx.quadraticCurveTo(w / 2, (y0 + sag * 2) * h, w, y0 * h);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
      for (let i = 1; i < 12; i++) {
        const t = i / 12;
        const x = t * w;
        const y = (y0 + 2 * sag * t * (1 - t) * 2) * h + 8;
        circle(ctx, x, y, 5, ['#ffd93d', '#ff6b9d', '#4cc9f0'][i % 3]);
      }
    }
    // Hanging lanterns (left vanishes, right grows when altered).
    line(ctx, 0.16 * w, 0, 0.16 * w, 0.1 * h, '#0f0c29', 3);
    if (!altered.has('lantern-vanishes')) lantern(ctx, 0.16 * w, 0.17 * h, 1.0, '#ff5964');
    line(ctx, 0.84 * w, 0, 0.84 * w, 0.08 * h, '#0f0c29', 3);
    lantern(ctx, 0.84 * w, 0.17 * h, altered.has('lantern-grows') ? 1.45 : 0.95, '#ffb703');
    lantern(ctx, 0.33 * w, 0.12 * h, 0.7, '#4cc9f0');
    lantern(ctx, 0.67 * w, 0.12 * h, 0.7, '#ff6b9d');
    // Market sign: moon becomes a star.
    roundRect(ctx, 0.5 * w - 62, 0.17 * h - 44, 124, 88, 14, '#2b1055');
    ring(ctx, 0.5 * w, 0.17 * h, 44, '#f4b942', 5);
    if (altered.has('sign-swaps')) {
      star(ctx, 0.5 * w, 0.17 * h, 30, '#ffd93d');
    } else {
      circle(ctx, 0.5 * w, 0.17 * h, 27, '#ffe66d');
      circle(ctx, 0.5 * w + 15, 0.17 * h - 8, 23, '#2b1055');
    }
    // Ground.
    rect(ctx, 0, 0.86 * h, w, 0.14 * h, '#2a1a3e');
    rect(ctx, 0, 0.86 * h, w, 5, '#f4b942');
    // Left stall with striped awning (stripes invert when altered).
    const invert = altered.has('awning-inverts');
    for (let i = 0; i < 6; i++) {
      const x = 0.02 * w + i * 0.047 * w;
      tri(ctx, x, 0.56 * h, x + 0.047 * w, 0.56 * h, x + 0.023 * w, 0.4 * h,
        (i % 2 === 0) !== invert ? '#e63946' : '#fff7e8');
    }
    rect(ctx, 0.04 * w, 0.56 * h, 0.24 * w, 0.3 * h, '#4a2c5a');
    // Oranges on the left counter (one fewer when altered).
    const oranges = altered.has('fruit-recounts') ? 4 : 6;
    for (let i = 0; i < oranges; i++) {
      const ox = 0.16 * w + (i % 3 - 1) * 34;
      const oy = 0.78 * h + (i > 2 ? 30 : -2);
      circle(ctx, ox, oy, 17, '#fb8500');
      circle(ctx, ox - 5, oy - 6, 5, 'rgba(255,255,255,0.55)');
    }
    rect(ctx, 0.05 * w, 0.845 * h, 0.22 * w, 12, '#6b4226');
    // Centre counter + cat (asleep: curled, eyes shut; awake: sitting, eyes open).
    rect(ctx, 0.36 * w, 0.58 * h, 0.28 * w, 0.28 * h, '#3d2b57');
    rect(ctx, 0.34 * w, 0.56 * h, 0.32 * w, 14, '#8a5a2b');
    const cx = 0.5 * w, cy = 0.48 * h;
    if (altered.has('cat-wakes')) {
      ctx.beginPath(); ctx.ellipse(cx, cy + 26, 30, 36, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f4a261'; ctx.fill();
      circle(ctx, cx, cy - 22, 27, '#f4a261');
      tri(ctx, cx - 24, cy - 38, cx - 12, cy - 62, cx - 2, cy - 40, '#f4a261');
      tri(ctx, cx + 24, cy - 38, cx + 12, cy - 62, cx + 2, cy - 40, '#f4a261');
      circle(ctx, cx - 10, cy - 24, 4.5, '#17203a');
      circle(ctx, cx + 10, cy - 24, 4.5, '#17203a');
      line(ctx, cx + 28, cy + 44, cx + 58, cy + 18, '#f4a261', 10);
    } else {
      ctx.beginPath(); ctx.ellipse(cx, cy + 22, 52, 30, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f4a261'; ctx.fill();
      circle(ctx, cx - 38, cy + 8, 24, '#f4a261');
      tri(ctx, cx - 56, cy - 6, cx - 48, cy - 28, cx - 34, cy - 10, '#f4a261');
      line(ctx, cx - 48, cy + 6, cx - 34, cy + 6, '#17203a', 4);
      line(ctx, cx + 46, cy + 30, cx + 20, cy + 44, '#e76f51', 10);
      ctx.font = '800 26px system-ui, sans-serif'; ctx.fillStyle = '#a8dadc';
      ctx.textAlign = 'center'; ctx.fillText('z z', cx + 44, cy - 26);
    }
    // Lit window under the centre counter (goes dark when altered).
    const lit = !altered.has('window-darkens');
    roundRect(ctx, 0.5 * w - 40, 0.78 * h - 42, 80, 84, 8, lit ? '#ffe66d' : '#241b4d');
    line(ctx, 0.5 * w, 0.78 * h - 42, 0.5 * w, 0.78 * h + 42, '#4a2c5a', 6);
    line(ctx, 0.5 * w - 40, 0.78 * h, 0.5 * w + 40, 0.78 * h, '#4a2c5a', 6);
    // Right stall: spice jars (recolour when altered).
    for (let i = 0; i < 6; i++) {
      const x = 0.72 * w + i * 0.047 * w;
      tri(ctx, x, 0.38 * h, x + 0.047 * w, 0.38 * h, x + 0.023 * w, 0.3 * h,
        i % 2 ? '#0e7c86' : '#fff7e8');
    }
    rect(ctx, 0.72 * w, 0.38 * h, 0.26 * w, 0.48 * h, '#4a2c5a');
    const jarColors = altered.has('jars-recolour')
      ? ['#4361ee', '#7209b7', '#3a0ca3'] : ['#e63946', '#fb8500', '#ffb703'];
    jarColors.forEach((color, i) => {
      const jx = 0.84 * w + (i - 1) * 52, jy = 0.48 * h;
      roundRect(ctx, jx - 20, jy - 34, 40, 72, 9, color);
      rect(ctx, jx - 22, jy - 44, 44, 12, '#6b4226');
      circle(ctx, jx - 7, jy - 12, 6, 'rgba(255,255,255,0.6)');
    });
    rect(ctx, 0.73 * w, 0.575 * h, 0.24 * w, 10, '#8a5a2b');
    // Bicycle with basket (flowers appear when altered).
    const bx = 0.84 * w, by = 0.78 * h;
    ring(ctx, bx - 52, by + 34, 30, '#e0e1dd', 6);
    ring(ctx, bx + 56, by + 34, 30, '#e0e1dd', 6);
    line(ctx, bx - 52, by + 34, bx - 6, by - 16, '#4cc9f0', 7);
    line(ctx, bx - 6, by - 16, bx + 56, by + 34, '#4cc9f0', 7);
    line(ctx, bx - 6, by - 16, bx + 34, by - 22, '#4cc9f0', 7);
    line(ctx, bx + 34, by - 22, bx + 56, by + 34, '#4cc9f0', 7);
    roundRect(ctx, bx + 30, by - 34, 52, 36, 6, '#bc6c25');
    if (altered.has('flowers-appear')) {
      for (const [dx, dy, c] of [[40, -44, '#ff5964'], [58, -54, '#ffd93d'], [74, -42, '#ff6b9d']]) {
        circle(ctx, bx + dx, by + dy, 13, c);
        circle(ctx, bx + dx, by + dy, 5, '#fff7e8');
      }
    }
  },
};
