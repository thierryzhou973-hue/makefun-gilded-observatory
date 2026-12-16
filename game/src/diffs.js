// Pure difference logic: no canvas, no DOM, fully testable in Node.
// A difference is data: { id, label, verb, x, y, r } in panel-normalised
// coordinates (x,y = centroid, r = hit radius as a fraction of panel width).
// applyDiffs derives the render model for one panel from scene data alone:
// the left panel renders every difference in its original state, the right
// panel renders them altered. Found rings come from the same model, so what
// is clickable, what is ringed and what preflight validates cannot drift apart.

export function applyDiffs(scene, side, foundIds) {
  const found = new Set(foundIds);
  return scene.differences.map((d) => ({
    ...d,
    state: side === 'right' ? 'altered' : 'original',
    ringed: found.has(d.id),
  }));
}

export function alteredIds(scene, side) {
  return side === 'right' ? new Set(scene.differences.map((d) => d.id)) : new Set();
}

// Click rule: a click inside a difference's circle (either panel) finds it;
// the nearest centroid wins if circles ever overlapped (preflight forbids it).
export function hitTest(scene, nx, ny, panelAspect) {
  let best = null;
  let bestDist = Infinity;
  for (const d of scene.differences) {
    const dx = nx - d.x;
    const dy = (ny - d.y) * panelAspect;
    const dist = Math.hypot(dx, dy);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}

// Circle intersection-over-union, used by preflight to prove IoU = 0 pairwise.
export function circleIoU(a, b, panelAspect) {
  const d = Math.hypot(a.x - b.x, (a.y - b.y) * panelAspect);
  if (d >= a.r + b.r) return 0;
  if (d <= Math.abs(a.r - b.r)) {
    const small = Math.min(a.r, b.r) ** 2;
    return small / Math.max(a.r, b.r) ** 2;
  }
  const r0 = a.r, r1 = b.r;
  const part0 = r0 * r0 * Math.acos((d * d + r0 * r0 - r1 * r1) / (2 * d * r0));
  const part1 = r1 * r1 * Math.acos((d * d + r1 * r1 - r0 * r0) / (2 * d * r1));
  const part2 = 0.5 * Math.sqrt(Math.max(0,
    (-d + r0 + r1) * (d + r0 - r1) * (d - r0 + r1) * (d + r0 + r1)));
  const inter = part0 + part1 - part2;
  return inter / (Math.PI * (r0 * r0 + r1 * r1) - inter);
}

export function centroidDistance(a, b, panelAspect) {
  return Math.hypot(a.x - b.x, (a.y - b.y) * panelAspect);
}
