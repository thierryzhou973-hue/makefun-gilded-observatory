// Pure run bookkeeping for The Gilded Observatory: which of the three hunts
// are solved, in how many seconds and with how many misses, and the summary
// shown when all three are done. No DOM, no canvas — tested in Node by
// tests/run.test.mjs.
export function newRun(sceneCount) {
  return { times: Array(sceneCount).fill(null), misses: Array(sceneCount).fill(0) };
}

export function recordScene(run, index, seconds, misses) {
  run.times[index] = Math.max(0, Math.round(seconds));
  run.misses[index] = Math.max(0, misses);
  return run;
}

export function clearScene(run, index) {
  run.times[index] = null;
  run.misses[index] = 0;
  return run;
}

export function allDone(run) {
  return run.times.length > 0 && run.times.every((t) => t !== null);
}

export function summarize(run) {
  if (!allDone(run)) return null;
  return {
    scenes: run.times.length,
    seconds: run.times.reduce((a, b) => a + b, 0),
    misses: run.misses.reduce((a, b) => a + b, 0),
  };
}
