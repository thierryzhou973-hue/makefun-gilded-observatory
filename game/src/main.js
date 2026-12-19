// The Gilded Observatory — spot-the-difference across three painted hunts.
// Click a difference in either picture; thick red rings mark the found ones,
// the HUD counts found / left / time / misses. H = hint pulse, R = restart
// the scene (or a fresh run once all three are complete), N = next scene,
// 1-3 = jump to a scene. Screenshot states are frozen mid-hunt poses
// (?shot=cover|harbor|alpine|market) rendered from the same code path as
// play, with a fixed timer and found set.
//
// v3.5: HUD scene chips are numbered and visible; transient messages expire
// and restore the footer hint; the timer freezes when a scene is complete;
// clicks after completion no longer count misses; N wraps; a finish card
// sums all three hunts (time + misses); gold hairline on the panels; ring
// pop on every find; screen-reader status line is kept up to date.
import { STAGE, PANEL, RING, COLORS, SHOT_STATES, VERSION } from './config.js';
import { SCENES } from './scenes/index.js';
import { applyDiffs, alteredIds, hitTest } from './diffs.js';
import { drawHud, formatTime } from './hud.js';
import { roundRect, text, ring } from './paint.js';
import { sounds } from './audio.js';
import { preflightReport } from './preflight.js';
import { newRun, recordScene, clearScene, allDone, summarize } from './run.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = STAGE.width;
canvas.height = STAGE.height;
const statusEl = document.getElementById('status');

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
  flash: null,           // { id, at } — ring pop on a find
  startedAt: performance.now(),
  doneAt: null,
  frozen: Boolean(shot),
  message: '',
  messageUntil: 0,
  run: newRun(SCENES.length),
};
if (shot) {
  const scene = SCENES[state.sceneIndex];
  state.found = new Set(shot.found.map((i) => scene.differences[i].id));
  state.seconds = shot.seconds;
  state.misses = shot.misses;
}
console.log(preflightReport().text);

function scene() { return SCENES[state.sceneIndex]; }
function isComplete() { return state.found.size === scene().differences.length; }

function sceneElapsed() {
  if (state.frozen) return state.seconds;
  if (state.doneAt != null) return Math.max(0, Math.floor((state.doneAt - state.startedAt) / 1000));
  return Math.max(0, Math.floor((performance.now() - state.startedAt) / 1000));
}

function announce(msg) { if (statusEl) statusEl.textContent = msg; }
function say(msg, ms = 2600) {
  state.message = msg;
  state.messageUntil = performance.now() + ms;
  announce(msg);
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
    // Ring pop: one expanding halo that fades out over 420 ms.
    if (!state.frozen && state.flash && state.flash.id === d.id) {
      const k = (performance.now() - state.flash.at) / 420;
      if (k >= 0 && k < 1) {
        ring(ctx, cx, cy, r * (1 + 0.55 * k), `rgba(125,255,154,${(0.85 * (1 - k)).toFixed(3)})`, 6);
      }
    }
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
  // Gilded double frame: navy outer stroke, gold hairline inside, then the
  // ORIGINAL / ALTERED tag so the pair reads at a glance.
  ctx.beginPath();
  ctx.roundRect(x, PANEL.y, PANEL.width, PANEL.height, 18);
  ctx.strokeStyle = COLORS.navy; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x + 4, PANEL.y + 4, PANEL.width - 8, PANEL.height - 8, 15);
  ctx.strokeStyle = 'rgba(244,185,66,0.85)'; ctx.lineWidth = 2; ctx.stroke();
  roundRect(ctx, x + 16, PANEL.y + 14, 150, 36, 18,
    side === 'left' ? COLORS.teal : COLORS.red);
  text(ctx, side === 'left' ? 'ORIGINAL' : 'ALTERED', x + 91, PANEL.y + 33, 20, '#ffffff');
}

function draw() {
  const now = performance.now();
  ctx.fillStyle = '#f7ead2';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  const s = scene();
  const seconds = sceneElapsed();
  drawHud(ctx, {
    scene: s, sceneIndex: state.sceneIndex,
    foundCount: state.found.size, total: s.differences.length,
    seconds, misses: state.misses, solved: state.run.times,
  });
  drawPanel('left', PANEL.leftX);
  drawPanel('right', PANEL.rightX);
  if (state.missMark && now < state.missMark.until) {
    const { x, y } = state.missMark;
    ctx.strokeStyle = COLORS.red; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 16); ctx.lineTo(x + 16, y + 16);
    ctx.moveTo(x + 16, y - 16); ctx.lineTo(x - 16, y + 16);
    ctx.stroke();
  }
  const complete = isComplete();
  const runDone = allDone(state.run) && !state.frozen;
  const live = state.message && now < state.messageUntil ? state.message : '';
  const footer = live || (complete
    ? (state.sceneIndex < 2
      ? `Scene complete — every difference found. Press N for ${SCENES[state.sceneIndex + 1].title}.`
      : 'All three hunts complete. The observatory is yours. Press R to play again.')
    : 'Click a difference in either picture  ·  H hint  ·  R restart  ·  N next scene  ·  1-3 choose scene');
  text(ctx, footer, STAGE.width / 2, 684, 23, COLORS.ink);
  text(ctx, `v${VERSION}`, 1262, 684, 17, '#8a93b5', 'right', 700);
  if (complete && !state.frozen && !runDone) {
    roundRect(ctx, STAGE.width / 2 - 330, 300, 660, 110, 24, 'rgba(20,33,61,0.92)');
    text(ctx, `★ ${s.title} complete ★`, STAGE.width / 2, 340, 36, COLORS.cream);
    text(ctx, `${s.differences.length}/${s.differences.length} found · ${state.misses} misses · ${formatTime(seconds)}`,
      STAGE.width / 2, 382, 24, '#a8dadc', 'center', 700);
  }
  if (runDone) {
    const sum = summarize(state.run);
    const cx = STAGE.width / 2;
    roundRect(ctx, cx - 380, 226, 760, 252, 26, 'rgba(20,33,61,0.96)');
    ctx.beginPath(); ctx.roundRect(cx - 380, 226, 760, 252, 26);
    ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 4; ctx.stroke();
    text(ctx, '★ THE OBSERVATORY IS YOURS ★', cx, 274, 36, COLORS.gold);
    text(ctx, 'All three hunts complete — 27 differences found', cx, 322, 25, COLORS.cream);
    text(ctx, `Total time ${formatTime(sum.seconds)}  ·  ${sum.misses} misses in all`, cx, 364, 25, '#a8dadc');
    text(ctx, `Scene times: ${state.run.times.map((t) => formatTime(t)).join('  ·  ')}`, cx, 400, 21, '#a8dadc', 'center', 700);
    text(ctx, 'Press R for a fresh run  ·  1-3 to revisit a hunt', cx, 444, 21, COLORS.cream, 'center', 700);
  }
}

function loadScene(index) {
  state.sceneIndex = Math.max(0, Math.min(SCENES.length - 1, index));
  state.found = new Set();
  state.misses = 0;
  state.seconds = 0;
  state.hintId = null;
  state.flash = null;
  state.missMark = null;
  state.message = '';
  state.messageUntil = 0;
  state.doneAt = null;
  state.startedAt = performance.now();
  clearScene(state.run, state.sceneIndex);
  announce(`Scene ${state.sceneIndex + 1} of ${SCENES.length}: ${SCENES[state.sceneIndex].title}. Spot ${SCENES[state.sceneIndex].differences.length} differences.`);
}

function onClick(event) {
  if (state.frozen || isComplete()) return;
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
    state.flash = { id: hit.id, at: performance.now() };
    const left = scene().differences.length - state.found.size;
    if (left === 0) {
      state.doneAt = performance.now();
      recordScene(state.run, state.sceneIndex, sceneElapsed(), state.misses);
      if (allDone(state.run)) say('Every difference found — all three hunts complete!', 4200);
      else say(`Found: ${hit.label}. Scene complete!`, 3600);
      sounds.win();
    } else {
      say(`Found: ${hit.label}. ${left} left.`);
      sounds.found();
    }
  } else if (!hit) {
    state.misses += 1;
    state.missMark = { x, y, until: performance.now() + 650 };
    say(`Not there — keep looking. ${state.misses} misses.`);
    sounds.miss();
  }
}
canvas.addEventListener('click', onClick);

window.addEventListener('keydown', (event) => {
  if (state.frozen) return;
  const key = event.key.toLowerCase();
  if (key === 'h') {
    const left = scene().differences.filter((d) => !state.found.has(d.id));
    if (left.length && !isComplete()) {
      state.hintId = left[0].id;
      state.hintUntil = performance.now() + 2400;
      say(`Hint: look for where ${left[0].label}.`);
      sounds.hint();
    }
  } else if (key === 'r') {
    if (allDone(state.run)) {
      state.run = newRun(SCENES.length);
      loadScene(0);
      say('Fresh run — Scene 1.', 3000);
    } else loadScene(state.sceneIndex);
  } else if (key === 'n') {
    loadScene((state.sceneIndex + 1) % SCENES.length);
  } else if (['1', '2', '3'].includes(key)) loadScene(Number(key) - 1);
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