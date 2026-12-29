// Moving signs that explain a key moment: arrows, gunfire, missiles, landing craft and closed ports. Both war maps use them.
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
export const chance = (n, s = 1) => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

/** A broad arrow along a bent line from p to q. grow: how much of it has been drawn, 0 to 1. */
export function arrow(x, c, p, q, col, grow = 1, width = 11, bend = .16, alpha = .92) {
  const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy); if (L < 6 || grow <= .02) return; const m = [(p[0] + q[0]) / 2 - dy * bend, (p[1] + q[1]) / 2 + dx * bend], at = t => [(1 - t) ** 2 * p[0] + 2 * (1 - t) * t * m[0] + t * t * q[0], (1 - t) ** 2 * p[1] + 2 * (1 - t) * t * m[1] + t * t * q[1]];
  const N = 22, end = clamp(grow, 0, 1), head = Math.min(width * 2.1, L * .45), left = [], right = []; let tip = at(end), back = Math.max(0, end - head / L);
  for (let i = 0; i <= N; i++) { const t = back * i / N, a = at(t), b = at(Math.min(1, t + .02)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = width * lerp(.28, .5, t / Math.max(.01, end)), nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; left.push([a[0] + nx, a[1] + ny]); right.push([a[0] - nx, a[1] - ny]); }
  const a = at(back), l = Math.hypot(tip[0] - a[0], tip[1] - a[1]) || 1, nx = -(tip[1] - a[1]) / l * width * 1.12, ny = (tip[0] - a[0]) / l * width * 1.12;
  x.save(); x.globalAlpha *= alpha; x.beginPath(); left.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.lineTo(a[0] + nx, a[1] + ny); x.lineTo(...tip); x.lineTo(a[0] - nx, a[1] - ny); for (const q of right.reverse()) x.lineTo(...q); x.closePath(); x.lineJoin = 'round'; x.lineWidth = 3.4; x.strokeStyle = c.paper; x.stroke(); x.fillStyle = col; x.fill(); x.restore();
}
/** A short flash, such as a gun that fires. age 0 to 1. */
export function flash(x, X, Y, r, age) { if (age < 0 || age > 1) return; const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, '#fff6d0'); g.addColorStop(.4, '#ffb43c'); g.addColorStop(1, '#e8501000'); x.save(); x.globalAlpha *= 1 - age; x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); x.restore(); }
/** A missile on its way, with a bright head and a fading tail. u: 0 at launch, 1 at the end. stop: how far it gets. */
export function missile(x, c, from, to, col, u, stop = 1) {
  if (u <= 0 || u >= 1) return; const L = Math.hypot(to[0] - from[0], to[1] - from[1]), lift = Math.min(80, L * .3), P = q => [lerp(from[0], to[0], q), lerp(from[1], to[1], q) - lift * 4 * q * (1 - q)], q = u * stop, tail = Math.max(0, q - .24);
  x.save(); x.lineCap = 'round'; for (const [w, cl, al] of [[4, c.paper, .7], [2.2, col, .95]]) { x.strokeStyle = cl; x.lineWidth = w; x.globalAlpha = al; x.beginPath(); for (let k = 0; k <= 7; k++) { const [X, Y] = P(lerp(tail, q, k / 7)); k ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); } const h = P(q); x.fillStyle = col; x.globalAlpha = 1; x.beginPath(); x.arc(h[0], h[1], 2.4, 0, TAU); x.fill(); x.restore(); return h;
}
export const arcAt = (from, to, q) => { const L = Math.hypot(to[0] - from[0], to[1] - from[1]), lift = Math.min(80, L * .3); return [lerp(from[0], to[0], q), lerp(from[1], to[1], q) - lift * 4 * q * (1 - q)]; };
/** A ring that spreads from a place, to draw the eye there. */
export function pulse(x, X, Y, col, u, r = 34) { for (const k of [0, .5]) { const t = (u + k) % 1; x.save(); x.globalAlpha = .75 * (1 - t); x.strokeStyle = col; x.lineWidth = 2.4; x.beginPath(); x.arc(X, Y, 8 + r * t, 0, TAU); x.stroke(); x.restore(); } }
/** A small label on a plate, such as "+12 km". It stays inside the picture: W and H, or a box [left, top, right, bottom] when the camera is close. `box.avoid` lists boxes that it must not cover. */
export function plate(x, c, X, Y, text, col, W, H) {
  const [x0, y0, x1, y1] = Array.isArray(W) ? W : [0, 0, W, H];
  x.save(); x.font = '700 13px Archivo, sans-serif'; const w = x.measureText(text).width + 14, h = 21; X = clamp(X, x0 + w / 2 + 4, x1 - w / 2 - 4); Y = clamp(Y, y0 + h / 2 + 4, y1 - h / 2 - 4);
  for (const [l, t, r, b] of W.avoid || []) if (X + w / 2 > l - 4 && X - w / 2 < r + 4 && Y + h / 2 > t - 4 && Y - h / 2 < b + 4) { const q = [[X, b + h / 2 + 6], [X, t - h / 2 - 6], [l - w / 2 - 6, Y], [r + w / 2 + 6, Y]].filter(([u, v]) => u - w / 2 >= x0 + 3 && u + w / 2 <= x1 - 3 && v - h / 2 >= y0 + 3 && v + h / 2 <= y1 - 3).sort((m, n) => Math.hypot(m[0] - X, m[1] - Y) - Math.hypot(n[0] - X, n[1] - Y))[0]; if (q) [X, Y] = q; }
  x.fillStyle = col; x.strokeStyle = c.paper; x.lineWidth = 3; x.beginPath(); x.roundRect(X - w / 2, Y - h / 2, w, h, 5); x.stroke(); x.fill(); x.fillStyle = c.paper; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, X, Y + .5); x.restore();
}
/** A box of goods. */
export function crate(x, c, X, Y, col, z = 1) { const s = 11 * z; x.save(); x.fillStyle = col; x.strokeStyle = c.paper; x.lineWidth = 1.8; x.beginPath(); x.rect(X - s / 2, Y - s / 2, s, s); x.stroke(); x.fill(); x.lineWidth = 1.3; x.beginPath(); x.moveTo(X - s / 2, Y); x.lineTo(X + s / 2, Y); x.moveTo(X, Y - s / 2); x.lineTo(X, Y); x.stroke(); x.restore(); }
