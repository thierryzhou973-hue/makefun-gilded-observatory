// The Gilded Observatory — spot-the-difference across three painted hunts.
// Click a difference in either picture; thick red rings mark the found ones,
// the HUD counts found / left / time / misses. H = hint pulse, R = restart
// the scene, N = next scene, 1-3 = jump to a scene. Screenshot states are
// frozen mid-hunt poses (?shot=cover|harbour|alpine|market) rendered from
// the same code path as play, with a fixed timer and found set.
import { STAGE, PANEL, RING, COLORS, SHOT_STATES } from './config.js';
import { SCENES } from './scenes/index.js';
import { applyDiffs, alteredIds, hitTest } from './diffs.js';
import { drawHud } from './hud.js';
import { roundRect, text, ring } from './paint.js';
import { sounds } from './audio.js';
import { preflightReport } from './preflight.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = STAGE.width;
canvas.height = STAGE.height;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const shot = shotName ? SHOT_STATES[shotName] : null;

const state = {
  sceneIndex: shot ? shot.scene : 0,
  found: new Set(),
  seconds: 0,
  misses: 0,
  hintId: null,
  hintUntil: 0,
  missMark: null,
  startedAt: performance.now(),
  frozen: Boolean(shot),
  message: '',
};
if (shot) {
  const scene = SCENES[state.sceneIndex];
  state.found = new Set(shot.found.map((i) => scene.differences[i].id));
  state.seconds = shot.seconds;
  state.misses = shot.misses;
}
console.log(preflightReport().text);

function scene() { return SCENES[state.sceneIndex]; }
function elapsed() {
  return state.frozen ? state.seconds
    : state.seconds + Math.floor((performance.now() - state.startedAt) / 1000);
}

function drawPanel(side, x) {
  const s = scene();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, PANEL.y, PANEL.width, PANEL.height, 18);
  ctx.clip();
  ctx.translate(x, PANEL.y);
  s.paint(ctx, PANEL.width, PANEL.height, alteredIds(s, side));
  // Thick rings on found differences, identical in both pictures.
  for (const d of applyDiffs(s, side, state.found)) {
    if (!d.ringed) continue;
    const cx = d.x * PANEL.width, cy = d.y * PANEL.height, r = d.r * PANEL.width;
    ring(ctx, cx, cy, r, RING.halo, RING.outer);
    ring(ctx, cx, cy, r, RING.color, RING.inner);
  }
  // Hint pulse around one unfound difference.
  if (state.hintId && performance.now() < state.hintUntil) {
    const d = s.differences.find((v) => v.id === state.hintId);
    if (d && !state.found.has(d.id)) {
      const pulse = 1 + 0.12 * Math.sin(performance.now() / 140);
      ring(ctx, d.x * PANEL.width, d.y * PANEL.height,
        d.r * PANEL.width * pulse, COLORS.gold, 6);
    }
  }
  ctx.restore();
  // Frame + ORIGINAL / ALTERED tag so the pair reads at a glance.
  ctx.beginPath();
  ctx.roundRect(x, PANEL.y, PANEL.width, PANEL.height, 18);
  ctx.strokeStyle = COLORS.navy; ctx.lineWidth = 5; ctx.stroke();
  roundRect(ctx, x + 16, PANEL.y + 14, 150, 36, 18,
    side === 'left' ? COLORS.teal : COLORS.red);
  text(ctx, side === 'left' ? 'ORIGINAL' : 'ALTERED', x + 91, PANEL.y + 33, 20, '#ffffff');
}

function draw() {
  ctx.fillStyle = '#f7ead2';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  const s = scene();
  drawHud(ctx, {
    scene: s, sceneIndex: state.sceneIndex,
    foundCount: state.found.size, total: s.differences.length,
    seconds: elapsed(), misses: state.misses,
  });
  drawPanel('left', PANEL.leftX);
  drawPanel('right', PANEL.rightX);
  if (state.missMark && performance.now() < state.missMark.until) {
    const { x, y } = state.missMark;
    ctx.strokeStyle = COLORS.red; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 16); ctx.lineTo(x + 16, y + 16);
    ctx.moveTo(x + 16, y - 16); ctx.lineTo(x - 16, y + 16);
    ctx.stroke();
  }
  const complete = state.found.size === s.differences.length;
  const footer = state.message || (complete
    ? (state.sceneIndex < 2
      ? `Scene complete — every difference found. Press N for ${SCENES[state.sceneIndex + 1].title}.`
      : 'All three hunts complete. The observatory is yours. Press R to play again.')
    : 'Click a difference in either picture  ·  H hint  ·  R restart  ·  N next scene  ·  1-3 choose scene');
  text(ctx, footer, STAGE.width / 2, 684, 23, COLORS.ink);
  if (complete && !state.frozen) {
    roundRect(ctx, STAGE.width / 2 - 330, 300, 660, 110, 24, 'rgba(20,33,61,0.92)');
    text(ctx, `★ ${s.title} complete ★`, STAGE.width / 2, 340, 36, COLORS.cream);
    text(ctx, `${s.differences.length}/${s.differences.length} found · ${state.misses} misses`,
      STAGE.width / 2, 382, 24, '#a8dadc', 'center', 700);
  }
}

function loadScene(index) {
  state.sceneIndex = Math.max(0, Math.min(SCENES.length - 1, index));
  state.found = new Set();
  state.misses = 0;
  state.seconds = 0;
  state.hintId = null;
  state.message = '';
  state.startedAt = performance.now();
}

function onClick(event) {
  if (state.frozen) return;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (STAGE.width / rect.width);
  const y = (event.clientY - rect.top) * (STAGE.height / rect.height);
  const panelX = x >= PANEL.rightX ? PANEL.rightX : PANEL.leftX;
  if (y < PANEL.y || y > PANEL.y + PANEL.height ||
      x < panelX || x > panelX + PANEL.width) return;
  const nx = (x - panelX) / PANEL.width;
  const ny = (y - PANEL.y) / PANEL.height;
  const hit = hitTest(scene(), nx, ny, PANEL.height / PANEL.width);
  if (hit && !state.found.has(hit.id)) {
    state.found.add(hit.id);
    state.message = `Found: ${hit.label}. ${scene().differences.length - state.found.size} left.`;
    if (state.found.size === scene().differences.length) sounds.win(); else sounds.found();
  } else if (!hit) {
    state.misses += 1;
    state.missMark = { x, y, until: performance.now() + 650 };
    state.message = 'Not there — keep looking.';
    sounds.miss();
  }
}
canvas.addEventListener('click', onClick);

window.addEventListener('keydown', (event) => {
  if (state.frozen) return;
  const key = event.key.toLowerCase();
  if (key === 'h') {
    const left = scene().differences.filter((d) => !state.found.has(d.id));
    if (left.length) {
      state.hintId = left[0].id;
      state.hintUntil = performance.now() + 2400;
      state.message = `Hint: look for where ${left[0].label}.`;
      sounds.hint();
    }
  } else if (key === 'r') loadScene(state.sceneIndex);
  else if (key === 'n') loadScene(state.sceneIndex + 1);
  else if (['1', '2', '3'].includes(key)) loadScene(Number(key) - 1);
});

// Test hook: lets the local UI test click every difference for real and read
// back found/misses, proving each of the 27 is detectable and clickable.
window.__game = {
  state, SCENES, PANEL,
  loadScene,
  foundCount: () => state.found.size,
};

function frame() {
  draw();
  if (!state.frozen) requestAnimationFrame(frame);
}
frame();
