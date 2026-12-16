// Shared painting helpers. Every scene is painted in code — no images, no
// fonts, no network. Coordinates are panel pixels; scene painters receive a
// context already translated to the panel origin and clipped to its frame.
export function sky(ctx, w, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}
export function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
export function ring(ctx, x, y, r, color, width) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}
export function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
}
export function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
}
export function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
export function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}
export function star(ctx, x, y, r, fill, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
export function cloud(ctx, x, y, s, fill) {
  circle(ctx, x, y, 26 * s, fill);
  circle(ctx, x + 30 * s, y + 4 * s, 20 * s, fill);
  circle(ctx, x - 30 * s, y + 6 * s, 18 * s, fill);
  roundRect(ctx, x - 44 * s, y, 92 * s, 20 * s, 10 * s, fill);
}
export function pine(ctx, x, y, s, green = '#14532d', snow = '#ffffff') {
  rect(ctx, x - 4 * s, y - 14 * s, 8 * s, 16 * s, '#6b4226');
  tri(ctx, x, y - 92 * s, x - 30 * s, y - 34 * s, x + 30 * s, y - 34 * s, green);
  tri(ctx, x, y - 70 * s, x - 36 * s, y - 8 * s, x + 36 * s, y - 8 * s, green);
  tri(ctx, x, y - 92 * s, x - 13 * s, y - 66 * s, x + 13 * s, y - 66 * s, snow);
}
export function lantern(ctx, x, y, s, body, glow = 'rgba(255,196,64,0.35)') {
  circle(ctx, x, y, 34 * s, glow);
  ctx.beginPath(); ctx.ellipse(x, y, 20 * s, 26 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = body; ctx.fill();
  line(ctx, x - 20 * s, y, x + 20 * s, y, 'rgba(0,0,0,0.25)', 2 * s);
  rect(ctx, x - 8 * s, y - 32 * s, 16 * s, 7 * s, '#7c2d12');
  rect(ctx, x - 8 * s, y + 25 * s, 16 * s, 7 * s, '#7c2d12');
  line(ctx, x, y + 32 * s, x, y + 46 * s, '#f4b942', 3 * s);
}
export function text(ctx, str, x, y, size, fill, align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = fill; ctx.fillText(str, x, y);
}
