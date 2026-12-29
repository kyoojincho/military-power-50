// Open water on a map: how far every cell lies from land, the way of a ship around the coasts, and free places for ships.
// Both war maps use it, so that no ship ever stands on land or sails across it.
const STEP = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]], lerp = (a, b, t) => a + (b - a) * t;

/** Distance of every cell from the nearest cell for which `land` is true, in cells. */
export function clearance(gw, gh, land) {
  const d = new Float32Array(gw * gh), at = (x, y) => x < 0 || y < 0 || x >= gw || y >= gh ? 1e6 : d[y * gw + x]; for (let i = 0; i < d.length; i++) d[i] = land(i) ? 0 : 1e6;
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const i = y * gw + x; if (d[i]) d[i] = Math.min(d[i], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.414, at(x + 1, y - 1) + 1.414); }
  for (let y = gh - 1; y >= 0; y--) for (let x = gw - 1; x >= 0; x--) { const i = y * gw + x; if (d[i]) d[i] = Math.min(d[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.414, at(x - 1, y + 1) + 1.414); } return d;
}
/** The shortest way over open water between two places, as a list of points with their distances. `room`: cells that a ship keeps from the coast. `reach`: how far a place may lie from open water, in pixels. */
export function lane({ gw, gh, g, open }, from, to, room, reach) {
  const snap = ([X, Y]) => { let b = Infinity, at = -1; for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) { const i = y * gw + x; if (open[i] < room) continue; const q = Math.hypot((x + .5) * g - X, (y + .5) * g - Y); if (q < b) { b = q; at = i; } } return b < reach ? at : -1; }, a = snap(from), z = snap(to); if (a < 0 || z < 0 || a === z) return null;
  const D = new Float32Array(gw * gh).fill(Infinity), back = new Int32Array(gw * gh).fill(-1), Q = [[a]]; D[a] = 0;
  for (let b = 0; b < Q.length && D[z] === Infinity; b++) for (const i of Q[b] || []) { if (D[i] < b * .5 - .51) continue; const x = i % gw, y = i / gw | 0; for (const [dx, dy, k] of STEP) { const X = x + dx, Y = y + dy, j = Y * gw + X; if (X < 1 || Y < 1 || X >= gw - 1 || Y >= gh - 1 || open[j] < room) continue; const q = D[i] + k * (1 + 1.6 / open[j]); if (q < D[j] - 1e-4) { D[j] = q; back[j] = i; (Q[Math.floor(q * 2)] ||= []).push(j); } } } if (D[z] === Infinity) return null;
  const line = []; for (let i = z; i >= 0; i = back[i]) line.push([(i % gw + .5) * g, ((i / gw | 0) + .5) * g]); line.reverse();
  // straight courses in place of the steps of the grid, as long as no coast is in the way
  const clear = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / g); for (let k = 1; k < n; k++) { const x = lerp(p[0], q[0], k / n) / g | 0, y = lerp(p[1], q[1], k / n) / g | 0; if (!(open[y * gw + x] >= room)) return false; } return true; }, all = line.splice(0); line.push(all[0]); for (let i = 0; i < all.length - 1;) { let j = all.length - 1; while (j > i + 1 && !clear(all[i], all[j])) j--; line.push(all[j]); i = j; }
  const len = [0]; for (let i = 1; i < line.length; i++) len.push(len[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); return { line, len, total: len.at(-1) };
}
/** The point after a share u of the way. */
export function along(L, u) { const d = Math.min(1, Math.max(0, u)) * L.total; let i = 1; while (i < L.len.length - 1 && L.len[i] < d) i++; const k = (d - L.len[i - 1]) / Math.max(1e-6, L.len[i] - L.len[i - 1]); return [lerp(L.line[i - 1][0], L.line[i][0], k), lerp(L.line[i - 1][1], L.line[i][1], k)]; }
/** The planned place if it is free and on open water, otherwise the nearest one that is. `taken` holds the places of other ships and grows by the result. */
export function afloat({ gw, gh, g, open }, [X, Y], room, taken, dx, dy, [W, H], reach = 30) {
  const free = (x, y) => x > 11 && y > 9 && x < W - 11 && y < H - 11 && !taken.some(q => Math.abs(q[0] - x) < dx && Math.abs(q[1] - y) < dy), cx = X / g | 0, cy = Y / g | 0;
  if (cx >= 0 && cy >= 0 && cx < gw && cy < gh && open[cy * gw + cx] >= room && free(X, Y)) { taken.push([X, Y]); return [X, Y]; }
  let b = reach, at = null; for (let y = Math.max(0, cy - reach); y <= Math.min(gh - 1, cy + reach); y++) for (let x = Math.max(0, cx - reach); x <= Math.min(gw - 1, cx + reach); x++) { if (open[y * gw + x] < room) continue; const q = Math.hypot(x - cx, y - cy); if (q < b && free((x + .5) * g, (y + .5) * g)) { b = q; at = [(x + .5) * g, (y + .5) * g]; } } if (at) taken.push(at); return at;
}
