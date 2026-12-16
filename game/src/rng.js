// Deterministic decoration: every star, sparkle and snowflake is placed by a
// seeded PRNG, so screenshots reproduce pixel-for-pixel on every run and the
// two panels always share identical decoration outside the differences.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// n points in the unit square from a fixed seed, stable across runs.
export function seededPoints(seed, n) {
  const rand = mulberry32(seed);
  return Array.from({ length: n }, () => ({ x: rand(), y: rand(), s: rand() }));
}
