// Scene 3 — Alpine Observatory (11 differences). The hardest hunt: a domed
// observatory above a snowy cabin, telescope, pines and a snowman. Eleven
// differences in three rows, verbs used nowhere else: the moon waxes, a
// bright star vanishes, a comet appears, the flag recolours, the dome slit
// opens, the telescope tilts, a pine vanishes, the snowman's hat swaps, the
// cabin window darkens, icicles grow, an owl appears on its branch.
import { sky, circle, rect, tri, line, star, pine, roundRect } from '../paint.js';
import { seededPoints } from '../rng.js';

export const alpine = {
  id: 'alpine-observatory',
  title: 'Scene 3 · Alpine Observatory',
  seed: 303,
  differences: [
    { id: 'moon-waxes', label: 'the crescent moon waxes full', verb: 'waxes', x: 0.12, y: 0.15, r: 0.075 },
    { id: 'star-vanishes', label: 'the brightest star vanishes', verb: 'vanishes', x: 0.38, y: 0.15, r: 0.075 },
    { id: 'comet-appears', label: 'a comet streaks in', verb: 'appears', x: 0.64, y: 0.15, r: 0.075 },
    { id: 'flag-recolours', label: 'the summit flag turns gold', verb: 'recolours', x: 0.88, y: 0.15, r: 0.075 },
    { id: 'dome-opens', label: 'the observatory dome slit opens', verb: 'opens', x: 0.18, y: 0.45, r: 0.075 },
    { id: 'telescope-tilts', label: 'the telescope tilts skyward', verb: 'tilts', x: 0.50, y: 0.45, r: 0.075 },
    { id: 'pine-vanishes', label: 'a pine tree vanishes', verb: 'vanishes', x: 0.82, y: 0.45, r: 0.075 },
    { id: 'hat-swaps', label: "the snowman's hat becomes a scarf", verb: 'swaps', x: 0.12, y: 0.78, r: 0.075 },
    { id: 'cabin-darkens', label: 'the cabin window goes dark', verb: 'darkens', x: 0.38, y: 0.78, r: 0.075 },
    { id: 'icicles-grow', label: 'the icicles grow long', verb: 'grows', x: 0.64, y: 0.78, r: 0.075 },
    { id: 'owl-appears', label: 'an owl appears on the branch', verb: 'appears', x: 0.88, y: 0.78, r: 0.075 },
  ],
  paint(ctx, w, h, altered) {
    sky(ctx, w, h, [[0, '#0b1026'], [0.5, '#1d3557'], [1, '#457b9d']]);
    for (const p of seededPoints(this.seed, 90)) {
      circle(ctx, p.x * w, p.y * 0.55 * h, 1.4 + p.s * 1.8, 'rgba(255,255,255,0.9)');
    }
    // Moon: crescent waxes to full.
    const mx = 0.12 * w, my = 0.15 * h;
    circle(ctx, mx, my, 34, '#f1fa8c');
    if (!altered.has('moon-waxes')) circle(ctx, mx + 20, my - 10, 30, '#101736');
    circle(ctx, mx - 10, my + 8, 6, 'rgba(0,0,0,0.12)');
    // Brightest star (vanishes).
    if (!altered.has('star-vanishes')) star(ctx, 0.38 * w, 0.15 * h, 30, '#ffffff');
    star(ctx, 0.26 * w, 0.3 * h, 12, '#a8dadc');
    star(ctx, 0.55 * w, 0.3 * h, 10, '#a8dadc');
    // Comet (appears).
    if (altered.has('comet-appears')) {
      const cx = 0.64 * w, cy = 0.15 * h;
      for (let i = 0; i < 5; i++) {
        line(ctx, cx, cy, cx + 66, cy - 40 + i * 14, `rgba(168,218,220,${0.75 - i * 0.13})`, 6 - i);
      }
      circle(ctx, cx, cy, 17, '#e0fbfc');
      circle(ctx, cx, cy, 26, 'rgba(168,218,220,0.35)');
    }
    // Mountains + summit flag (recolours).
    tri(ctx, -20, 0.62 * h, 0.3 * w, 0.3 * h, 0.62 * w, 0.62 * h, '#33526e');
    tri(ctx, 0.42 * w, 0.62 * h, 0.78 * w, 0.26 * h, 1.05 * w, 0.62 * h, '#26415c');
    tri(ctx, 0.3 * w, 0.3 * h, 0.24 * w, 0.4 * h, 0.37 * w, 0.4 * h, '#ffffff');
    tri(ctx, 0.78 * w, 0.26 * h, 0.71 * w, 0.37 * h, 0.86 * w, 0.37 * h, '#ffffff');
    line(ctx, 0.88 * w, 0.22 * h, 0.88 * w, 0.08 * h, '#e0e1dd', 5);
    tri(ctx, 0.88 * w, 0.08 * h, 0.88 * w, 0.17 * h, 0.88 * w + 46, 0.125 * h,
      altered.has('flag-recolours') ? '#ffb703' : '#e63946');
    // Snowfield.
    rect(ctx, 0, 0.62 * h, w, 0.38 * h, '#eaf6fb');
    ctx.beginPath(); ctx.ellipse(0.3 * w, 0.66 * h, 0.42 * w, 34, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    // Observatory: tower + dome, slit opens when altered.
    const ox = 0.18 * w, oy = 0.45 * h;
    rect(ctx, ox - 52, oy + 20, 104, 0.24 * h, '#8d99ae');
    rect(ctx, ox - 52, oy + 20, 104, 12, '#edf2f4');
    ctx.beginPath(); ctx.arc(ox, oy + 22, 62, Math.PI, 0);
    ctx.fillStyle = '#edf2f4'; ctx.fill();
    if (altered.has('dome-opens')) {
      tri(ctx, ox - 6, oy - 40, ox + 30, oy + 22, ox - 34, oy + 22, '#14213d');
      line(ctx, ox - 2, oy - 6, ox - 44, oy - 52, '#f4b942', 13);
      circle(ctx, ox - 48, oy - 56, 11, '#17203a');
    } else {
      line(ctx, ox, oy - 40, ox, oy + 22, '#8d99ae', 5);
    }
    roundRect(ctx, ox - 16, oy + 0.13 * h, 32, 46, 6, '#5b3a29');
    // Telescope on a tripod (tilts when altered).
    const tx = 0.5 * w, ty = 0.45 * h;
    line(ctx, tx, ty + 18, tx - 38, ty + 86, '#5b3a29', 8);
    line(ctx, tx, ty + 18, tx + 38, ty + 86, '#5b3a29', 8);
    line(ctx, tx, ty + 18, tx, ty + 88, '#5b3a29', 8);
    ctx.save(); ctx.translate(tx, ty);
    ctx.rotate(altered.has('telescope-tilts') ? -0.85 : -0.25);
    roundRect(ctx, -58, -16, 116, 32, 14, '#f4b942');
    roundRect(ctx, 40, -20, 26, 40, 8, '#e63946');
    roundRect(ctx, -74, -10, 20, 20, 6, '#17203a');
    ctx.restore();
    // Pines; the tall right one vanishes when altered.
    pine(ctx, 0.36 * w, 0.66 * h, 0.85);
    pine(ctx, 0.66 * w, 0.64 * h, 0.7);
    if (!altered.has('pine-vanishes')) pine(ctx, 0.82 * w, 0.52 * h, 1.15);
    pine(ctx, 0.94 * w, 0.68 * h, 0.8);
    // Snowman: top hat swaps for a scarf.
    const sx = 0.12 * w, sy = 0.78 * h;
    circle(ctx, sx, sy + 44, 38, '#ffffff');
    circle(ctx, sx, sy - 8, 27, '#ffffff');
    circle(ctx, sx - 9, sy - 14, 4, '#17203a');
    circle(ctx, sx + 9, sy - 14, 4, '#17203a');
    tri(ctx, sx, sy - 6, sx + 30, sy - 1, sx, sy + 4, '#fb8500');
    circle(ctx, sx, sy + 34, 5, '#17203a');
    circle(ctx, sx, sy + 54, 5, '#17203a');
    if (altered.has('hat-swaps')) {
      roundRect(ctx, sx - 28, sy + 12, 56, 16, 8, '#e63946');
      roundRect(ctx, sx + 12, sy + 24, 16, 42, 7, '#e63946');
    } else {
      rect(ctx, sx - 30, sy - 40, 60, 9, '#17203a');
      rect(ctx, sx - 19, sy - 72, 38, 34, '#17203a');
      rect(ctx, sx - 19, sy - 48, 38, 9, '#e63946');
    }
    // Cabin with lit window (darkens) and roof icicles (grow).
    const kx = 0.38 * w, ky = 0.78 * h;
    rect(ctx, kx - 74, ky - 34, 148, 96, '#7f4f24');
    for (let i = 0; i < 4; i++) line(ctx, kx - 74, ky - 10 + i * 24, kx + 74, ky - 10 + i * 24, '#5b3a29', 4);
    tri(ctx, kx, ky - 88, kx - 92, ky - 30, kx + 92, ky - 30, '#5b3a29');
    tri(ctx, kx, ky - 88, kx - 92, ky - 30, kx + 92, ky - 30, 'rgba(255,255,255,0.0)');
    line(ctx, kx - 92, ky - 30, kx, ky - 88, '#ffffff', 9);
    line(ctx, kx, ky - 88, kx + 92, ky - 30, '#ffffff', 9);
    roundRect(ctx, kx - 34, ky - 22, 68, 62, 7,
      altered.has('cabin-darkens') ? '#26415c' : '#ffe66d');
    line(ctx, kx, ky - 22, kx, ky + 40, '#5b3a29', 6);
    line(ctx, kx - 34, ky + 9, kx + 34, ky + 9, '#5b3a29', 6);
    rect(ctx, kx + 44, ky + 2, 36, 60, '#4a2c14');
    const ice = altered.has('icicles-grow') ? 58 : 18;
    for (let i = 0; i < 5; i++) {
      const ix = 0.64 * w + (i - 2) * 26;
      tri(ctx, ix - 8, ky - 46, ix + 8, ky - 46, ix, ky - 46 + ice + (i % 2) * 12, '#caf0f8');
    }
    rect(ctx, 0.64 * w - 74, ky - 58, 148, 14, '#5b3a29');
    // Branch + owl (appears).
    line(ctx, w, 0.7 * h, 0.8 * w, 0.82 * h, '#5b3a29', 12);
    if (altered.has('owl-appears')) {
      const wx = 0.88 * w, wy = 0.78 * h;
      ctx.beginPath(); ctx.ellipse(wx, wy, 30, 40, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#9c6644'; ctx.fill();
      circle(ctx, wx - 12, wy - 18, 11, '#fff7e8');
      circle(ctx, wx + 12, wy - 18, 11, '#fff7e8');
      circle(ctx, wx - 12, wy - 18, 5, '#17203a');
      circle(ctx, wx + 12, wy - 18, 5, '#17203a');
      tri(ctx, wx, wy - 8, wx - 6, wy + 2, wx + 6, wy + 2, '#ffb703');
      tri(ctx, wx - 26, wy - 34, wx - 16, wy - 52, wx - 6, wy - 36, '#9c6644');
      tri(ctx, wx + 26, wy - 34, wx + 16, wy - 52, wx + 6, wy - 36, '#9c6644');
    }
  },
};
