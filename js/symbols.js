// The symbols of the battle map. The key under the map is drawn with the same functions, so both always match.
const TAU = Math.PI * 2, path = s => new Path2D(s);
// Blue frames are square and red frames are pointed, so colour is never the only difference.
const FRAME = { a: path('M-12.5-8.5h25v17h-25z'), b: path('M-14.8 0L-9.5-9H9.5L14.8 0L9.5 9H-9.5Z') };
const ring = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const PICT = {
  men: path('M-4.3-2.3C-4.3-5.2-2.5-6.9 0-6.9S4.3-5.2 4.3-2.3H5.5V-1.1H-5.5V-2.3ZM-3-.3H3C3 1.6 1.8 2.6 0 2.6S-3 1.6-3-.3ZM-7.2 7.2C-7.2 4.6-5 3.4-2.5 3.2L0 4.6L2.5 3.2C5 3.4 7.2 4.6 7.2 7.2Z'),
  arm: path('M-5-1.3L-3.9-4.9H1.8L3.2-1.3ZM2.2-4.1H10V-2.7H2.7ZM-9-.6H7.9L9.2 1.5H-9.6ZM-9 2.2H8.6C10.6 2.2 10.4 6 8 6H-8.2C-10.8 6-10.8 2.2-9 2.2Z'),
  dro: path('M-5.4-4.6L-4.6-5.4L5.4 4.6L4.6 5.4ZM5.4-4.6L4.6-5.4L-5.4 4.6L-4.6 5.4ZM-2.6-1.8H2.6V1.8H-2.6Z' + [[-6, -4.4], [6, -4.4], [-6, 4.4], [6, 4.4]].map(([x, y]) => ring(x, y, 2.7) + ring(x, y, 1.5)).join('')),
};
const PLANE = path('M9 0L1.5-1.8L-3-7.8H-5.2L-3-1.7L-7.4-1.3L-9-4H-10.6L-9.5 0L-10.6 4H-9L-7.4 1.3L-3 1.7L-5.2 7.8H-3L1.5 1.8Z');
const SHIP = path('M-12 0H13L9 5.5H-10ZM-7-4H2V0H-7ZM-3.5-8.5H-1.5V-4H-3.5ZM4-2.4H9V-.6H4Z');
const STAR = path('M0-4.6L1.25-1.6L4.4-1.42L1.98.62L2.75 3.7L0 2L-2.75 3.7L-1.98.62L-4.4-1.42L-1.25-1.6Z');
const hash = (n, s) => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

/** Soldiers, tanks or drones: a frame in the colour of the side with a small picture inside. */
export function unit(x, c, X, Y, side, kind, alpha = 1, z = 1) {
  if (alpha <= .02) return; x.save(); x.translate(X, Y); x.scale(z, z); x.globalAlpha *= alpha; x.lineJoin = 'round'; x.lineWidth = 2.4; x.strokeStyle = c.paper; x.stroke(FRAME[side]); x.fillStyle = c[side]; x.fill(FRAME[side]);
  x.fillStyle = c.paper; if (side === 'b') x.scale(-1, 1); x.fill(PICT[kind], 'evenodd'); x.restore();
}
export function plane(x, c, X, Y, angle, side, alpha = 1, z = 1) { x.save(); x.translate(X, Y); x.rotate(angle); x.scale(z, z); x.globalAlpha *= alpha; x.lineJoin = 'round'; x.lineWidth = 2; x.strokeStyle = c.paper; x.stroke(PLANE); x.fillStyle = c[side]; x.fill(PLANE); x.restore(); }
export function ship(x, c, X, Y, side, alive = 1, z = 1) { if (alive <= 0) return; x.save(); x.translate(X, Y + (1 - alive) * 5); x.scale(side === 'a' ? z : -z, z); x.globalAlpha *= alive; x.lineJoin = 'round'; x.lineWidth = 1.6; x.strokeStyle = c.paper; x.stroke(SHIP); x.fillStyle = c[side]; x.fill(SHIP); x.restore(); }
/** Capital city: a star in a circle. It takes the colour of the attacker once the front has reached it. */
export function capital(x, c, X, Y, taken = null) { x.save(); x.translate(X, Y); x.lineWidth = 3.6; x.strokeStyle = c.paper; x.beginPath(); x.arc(0, 0, 7, 0, TAU); x.stroke(); x.fillStyle = taken ? c[taken] : c.ink; x.fill(); x.fillStyle = c.paper; x.fill(STAR); x.restore(); }
/** The scar of a strike that got through. `age` counts from 0 at impact; a fresh one glows. */
export function burn(x, c, X, Y, r, age = 9, alpha = 1, seed = 1) {
  x.save(); x.translate(X, Y); const g = x.createRadialGradient(0, 0, 0, 0, 0, r * 1.35); g.addColorStop(0, c.burn + 'd8'); g.addColorStop(.45, c.burn + '8c'); g.addColorStop(1, c.burn + '00'); x.globalAlpha = alpha; x.fillStyle = g; x.beginPath(); x.arc(0, 0, r * 1.35, 0, TAU); x.fill();
  x.fillStyle = c.burn; x.globalAlpha = alpha * .8; x.beginPath(); for (let i = 0; i < 5; i++) { const a = hash(i, seed) * TAU, d = r * (.35 + .75 * hash(i, seed + 7)), q = .7 + 1.1 * hash(i, seed + 3); x.moveTo(Math.cos(a) * d + q, Math.sin(a) * d); x.arc(Math.cos(a) * d, Math.sin(a) * d, q, 0, TAU); } x.fill();
  if (age < 1) { const f = 1 - age, h = x.createRadialGradient(0, 0, 0, 0, 0, r * 1.5); h.addColorStop(0, '#fff3c4'); h.addColorStop(.35, '#ffb03a'); h.addColorStop(1, '#e8501000'); x.globalAlpha = alpha * f; x.fillStyle = h; x.beginPath(); x.arc(0, 0, r * 1.5, 0, TAU); x.fill(); x.globalAlpha = alpha * f * .8; x.strokeStyle = '#e85010'; x.lineWidth = 1.6; x.beginPath(); x.arc(0, 0, r * (.6 + 1.6 * age), 0, TAU); x.stroke(); }
  x.restore();
}
export function cross(x, c, X, Y, alpha = 1, r = 4.5) { x.save(); x.globalAlpha *= alpha; x.lineCap = 'round'; for (const [w, col] of [[4, c.paper], [1.8, c.ink]]) { x.lineWidth = w; x.strokeStyle = col; x.beginPath(); x.moveTo(X - r, Y - r); x.lineTo(X + r, Y + r); x.moveTo(X + r, Y - r); x.lineTo(X - r, Y + r); x.stroke(); } x.restore(); }
/** A closed port: a no-entry sign in the colour of the fleet that closes it. */
export function lock(x, c, X, Y, side, alpha = 1, z = 1) { x.save(); x.translate(X, Y); x.scale(z, z); x.globalAlpha *= alpha; x.lineWidth = 2.6; x.strokeStyle = c.paper; x.fillStyle = c[side]; x.beginPath(); x.arc(0, 0, 8.5, 0, TAU); x.stroke(); x.fill(); x.fillStyle = c.paper; x.fillRect(-5, -1.7, 10, 3.4); x.restore(); }
export function peaks(x, c, pts) { x.strokeStyle = c.contour; x.lineWidth = 1.1; x.beginPath(); for (const [u, v, h] of pts) { x.moveTo(u - h, v + h * .8); x.lineTo(u, v - h * .6); x.lineTo(u + h, v + h * .8); } x.stroke(); }
export function frontLine(x, c, trace) { x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = c.paper; x.lineWidth = 6; x.beginPath(); trace(); x.stroke(); x.strokeStyle = c.ink; x.lineWidth = 2.8; x.beginPath(); trace(); x.stroke(); }

/** The city or port that the main attack is aimed at: the sight of a gun in the colour of the attacker. */
export function target(x, c, X, Y, side, r = 11.5) { for (const [w, col] of [[4.6, c.paper], [2, c[side]]]) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.arc(X, Y, r, 0, TAU); for (const v of [0, 1, 2, 3]) { const e = v * Math.PI / 2; x.moveTo(X + Math.cos(e) * (r - 3), Y + Math.sin(e) * (r - 3)); x.lineTo(X + Math.cos(e) * (r + 4), Y + Math.sin(e) * (r + 4)); } x.stroke(); } }
/** A city that has fallen: a dot in the colour of the army that holds it. */
export function held(x, c, X, Y, side) { x.save(); x.beginPath(); x.arc(X, Y, 5, 0, TAU); x.fillStyle = c[side]; x.strokeStyle = c.paper; x.lineWidth = 3; x.stroke(); x.fill(); x.restore(); }

/** One symbol in the colour of the text, 26 by 18 pixels, for the closed key. It stands for both sides. */
export function smallIcon(canvas, type, c) {
  const k = Math.min(3, window.devicePixelRatio || 1); canvas.width = 26 * k; canvas.height = 18 * k; const x = canvas.getContext('2d'), both = { ...c, a: c.ink }; x.setTransform(k, 0, 0, k, 13 * k, 9 * k);
  if (type === 'air') plane(x, both, 1, 0, 0, 'a', 1, .98); else if (type === 'sea') ship(x, both, 0, 2, 'a', 1, .86); else unit(x, both, 0, 0, 'a', type, 1, .84);
}
/** Draws one entry of the key on its own small canvas, 46 by 26 pixels. */
export function keyIcon(canvas, type, c, side = 'a') {
  const k = Math.min(3, window.devicePixelRatio || 1); canvas.width = 46 * k; canvas.height = 26 * k; const x = canvas.getContext('2d'); x.setTransform(k, 0, 0, k, 23 * k, 13 * k); const curve = (to) => { x.strokeStyle = c[side]; x.lineWidth = 2; x.lineCap = 'round'; x.beginPath(); x.moveTo(-19, 8); x.quadraticCurveTo(-4, -13, to, 1); x.stroke(); };
  if (type === 'men' || type === 'arm' || type === 'dro') { unit(x, c, -10, 0, 'a', type, 1, .74); unit(x, c, 11.5, 0, 'b', type, 1, .74); }
  if (type === 'air') { plane(x, c, -11, 0, 0, 'a', 1, .95); plane(x, c, 12, 0, Math.PI, 'b', 1, .95); } if (type === 'sea') { ship(x, c, -11, 2, 'a', 1, .8); ship(x, c, 12, 2, 'b', 1, .8); }
  if (type === 'hit') { curve(10); burn(x, c, 13, 3, 7, .35, 1, 4); } if (type === 'shot') { curve(8); cross(x, c, 12, 3); } if (type === 'burn') { burn(x, c, -11, 2, 7, 9, 1, 2); burn(x, c, 2, -3, 6, 9, 1, 5); burn(x, c, 14, 4, 6.5, 9, 1, 9); }
  if (type === 'front') frontLine(x, c, () => { x.moveTo(-19, 4); x.bezierCurveTo(-8, -9, 4, 11, 19, -4); }); if (type === 'taken') { x.fillStyle = c[side === 'a' ? 'bs' : 'as']; x.strokeStyle = c.ink; x.lineWidth = 1; x.beginPath(); x.roundRect(-18, -9, 36, 18, 3); x.fill(); x.globalAlpha = .46; x.fillStyle = c[side]; x.fill(); x.globalAlpha = 1; x.stroke(); }
  if (type === 'lock') lock(x, c, 0, 0, side); if (type === 'goal') target(x, c, 0, 0, side, 7.6); if (type === 'held') held(x, c, 0, 0, side); if (type === 'capital') capital(x, c, 0, 0); if (type === 'peaks') peaks(x, c, [[-12, 3, 5], [0, -2, 6], [12, 3, 5]]); if (type === 'part') { unit(x, c, -10, 0, 'a', 'men', 1, .74); unit(x, c, 11.5, 0, 'a', 'men', .42, .74); }
}
