// Tiny WebAudio feedback, created on the first user gesture (autoplay-safe).
// No audio files, no network: three oscillator blips for found / miss / win.
let ctx = null;
function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function blip(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ac.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + at + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur);
}
export const sounds = {
  found() { blip(880, 0, 0.16); blip(1318, 0.09, 0.22); },
  miss() { blip(196, 0, 0.2, 'triangle', 0.1); },
  hint() { blip(1174, 0, 0.14, 'sine', 0.08); },
  win() { [659, 880, 1046, 1318].forEach((f, i) => blip(f, i * 0.13, 0.3)); },
};
