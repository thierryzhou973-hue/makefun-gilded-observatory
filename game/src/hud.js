// The single mid-hunt HUD: title, scene, found, left, timer and misses in
// one bar, in type large enough to read at contact-sheet size. Found and
// remaining are always both visible — the counter the rules ask for.
// v3.5: the three scene chips are numbered and no longer hidden under the
// gold rule (they used to sit on it, half cut by the panels).
import { STAGE, HUD, COLORS } from './config.js';
import { roundRect, text } from './paint.js';

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function drawHud(ctx, state) {
  const { scene, foundCount, total, seconds, misses, sceneIndex, solved = [] } = state;
  ctx.fillStyle = COLORS.navy;
  ctx.fillRect(0, 0, STAGE.width, HUD.height);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, HUD.height - 5, STAGE.width, 5);
  text(ctx, 'THE GILDED OBSERVATORY', 28, 34, 30, COLORS.cream, 'left');
  text(ctx, `${scene.title}  ·  spot ${total} differences`, 28, 70, 21, '#a8dadc', 'left', 700);
  const pills = [
    [`FOUND ${foundCount}/${total}`, COLORS.teal],
    [`LEFT ${total - foundCount}`, COLORS.red],
    [`TIME ${formatTime(seconds)}`, '#3a2a6b'],
    [`MISSES ${misses}`, '#6d3b6e'],
  ];
  let x = 520;
  for (const [label, color] of pills) {
    roundRect(ctx, x, 22, 148, 52, 26, color);
    text(ctx, label, x + 74, 49, 23, '#ffffff');
    x += 156;
  }
  // Numbered scene chips 1 · 2 · 3: active red, solved teal, pending navy.
  for (let i = 0; i < 3; i++) {
    const cx = 1166 + i * 44, cy = 48;
    const solvedYet = solved[i] !== null && solved[i] !== undefined;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.fillStyle = i === sceneIndex ? COLORS.red : (solvedYet ? COLORS.teal : '#2a3560');
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = i === sceneIndex ? '#ffffff' : 'rgba(255,255,255,0.45)';
    ctx.stroke();
    text(ctx, String(i + 1), cx, cy + 1, 17, '#ffffff');
  }
}
