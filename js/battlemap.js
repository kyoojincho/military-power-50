// Draws a war on a canvas: a real map around the border or landing place, or a mock battlefield.
// The number of symbols follows the numbers of the war model: one symbol always stands for the same amount on both sides.
import { unit, plane, ship, capital, burn, cross, peaks, frontLine, lock, target, held } from './symbols.js';
import { arrow, flash, missile, arcAt, pulse, plate, crate, chance } from './fx.js';
import { flank, atFront } from './engine.js';
import { clearance, lane, along, afloat } from './water.js';
const TAU = Math.PI * 2, RAD = Math.PI / 180, R = 6371;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
function hash(x, y, s) { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function noise(seed) { const f = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j); return lerp(lerp(hash(i, j, seed), hash(i + 1, j, seed), u), lerp(hash(i, j + 1, seed), hash(i + 1, j + 1, seed), u), v) * 2 - 1; }; return (x, y) => .6 * f(x, y) + .28 * f(x * 2.1 + 7, y * 2.1) + .12 * f(x * 4.3, y * 4.3 + 3); }
const dist = (a, b) => { const p = a[1] * RAD, q = b[1] * RAD, d = (a[0] - b[0]) * RAD; return R * Math.acos(clamp(Math.sin(p) * Math.sin(q) + Math.cos(p) * Math.cos(q) * Math.cos(d), -1, 1)); };
/** The point that lies km away in a compass direction. */
function dest(a, deg, km) { const d = km / R, p = a[1] * RAD, b = deg * RAD, q = Math.asin(Math.sin(p) * Math.cos(d) + Math.cos(p) * Math.sin(d) * Math.cos(b)); return [a[0] + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p), Math.cos(d) - Math.sin(p) * Math.sin(q)) / RAD, q / RAD]; }
function toward(a, b, km) { const f = d3.geoInterpolate(a, b), d = dist(a, b) || 1; return f(km / d); }

/** Marching squares: line pieces where the field crosses a level. */
function contour(F, w, h, level, ctx, g) {
  for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
    const i = y * w + x, a = F[i], b = F[i + 1], c = F[i + w + 1], d = F[i + w]; if (a === Infinity || b === Infinity || c === Infinity || d === Infinity) continue;
    const k = (a > level ? 1 : 0) | (b > level ? 2 : 0) | (c > level ? 4 : 0) | (d > level ? 8 : 0); if (!k || k === 15) continue;
    const T = () => [x + (level - a) / (b - a), y], Rr = () => [x + 1, y + (level - b) / (c - b)], B = () => [x + (level - d) / (c - d), y + 1], L = () => [x, y + (level - a) / (d - a)];
    const seg = (p, q) => { ctx.moveTo((p[0] + .5) * g, (p[1] + .5) * g); ctx.lineTo((q[0] + .5) * g, (q[1] + .5) * g); };
    switch (k) { case 1: case 14: seg(L(), T()); break; case 2: case 13: seg(T(), Rr()); break; case 4: case 11: seg(Rr(), B()); break; case 8: case 7: seg(B(), L()); break; case 3: case 12: seg(L(), Rr()); break; case 6: case 9: seg(T(), B()); break; case 5: seg(L(), T()); seg(Rr(), B()); break; case 10: seg(T(), Rr()); seg(B(), L()); break; }
  }
}

// ---------- sea routes: the shortest way over water on a one degree grid, with the main straits and canals opened by hand ----------
const PORTS = { USA: [[-117.4, 32.5], [-75.8, 36.9]], RUS: [[132, 42.9], [33.6, 69.6], [37.6, 44.5]], CHN: [[120.8, 35.8], [110.8, 20.9]], IND: [[72.4, 18.8], [83.6, 17.5]], FRA: [[5.9, 42.8], [-5, 48.2]], GBR: [[-1.2, 50.4]], ESP: [[-6.5, 36.4], [-.8, 37.4]], TUR: [[28.3, 36.7], [26.7, 38.3]], EGY: [[29.8, 31.4], [34, 26.9]], SAU: [[38.9, 21.4], [50.4, 26.9]], CAN: [[-63.3, 44.4], [-123.8, 48.4]], AUS: [[151.5, -33.9], [115.5, -32.2]], ISR: [[34.8, 32.8], [34.9, 29.4]], KOR: [[129.2, 34.9]], JPN: [[139.6, 34.9]], IRN: [[56.3, 26.9]], PAK: [[66.8, 24.6]], DEU: [[8, 54], [10.6, 54.6]], ITA: [[17.3, 40.3]], NOR: [[5, 60.3]], MAR: [[-7.9, 33.8]], IDN: [[106.9, -5.9]], MYS: [[103.6, 3.8]], THA: [[100.8, 12.5]], COL: [[-75.8, 10.5]] };
const OPEN = [[-6.5, 35.5], [-5.5, 35.5], [-4.5, 35.5], [32.5, 31.5], [32.5, 30.5], [32.5, 29.5], [33.5, 28.5], [33.5, 27.5], [34.5, 27.5], [42.5, 13.5], [43.5, 12.5], [44.5, 11.5], [56.5, 26.5], [57.5, 25.5], [55.5, 25.5], [98.5, 5.5], [99.5, 4.5], [100.5, 3.5], [101.5, 2.5], [102.5, 1.5], [103.5, 1.5], [104.5, 1.5], [25.5, 39.5], [26.5, 40.5], [27.5, 40.5], [28.5, 40.5], [29.5, 41.5], [11.5, 57.5], [11.5, 56.5], [11.5, 55.5], [11.5, 54.5], [12.5, 54.5], [1.5, 50.5], [2.5, 51.5], [-79.5, 9.5], [-80.5, 9.5], [-79.5, 8.5], [105.5, -5.5], [105.5, -6.5], [115.5, -8.5], [34.5, 29.5]];
let water = null; const cellOf = ([x, y]) => Math.min(179, Math.max(0, Math.floor(90 - y))) * 360 + ((Math.floor(x + 180) % 360) + 360) % 360, mid = i => [i % 360 - 179.5, 89.5 - (i / 360 | 0)];
function seaCells(world) {
  if (water) return water; const cv = document.createElement('canvas'); cv.width = 360; cv.height = 180; const x = cv.getContext('2d', { willReadFrequently: true }); x.beginPath();
  for (const f of Object.values(world)) for (const p of f.geometry.coordinates) for (const z of p) z.forEach(([a, b], i) => i ? x.lineTo(a + 180, 90 - b) : x.moveTo(a + 180, 90 - b)); x.fill('evenodd');
  const d = x.getImageData(0, 0, 360, 180).data; water = new Uint8Array(64800); for (let i = 0; i < 64800; i++) water[i] = d[i * 4 + 3] < 130 && i > 360 * 12 && i < 360 * 155 ? 1 : 0; for (const q of OPEN) water[cellOf(q)] = 1; return water;
}
/** The way from one of the attacker’s ports to the best landing coast: short at sea and close to the capital. Null when no way over water exists. */
function seaRoute(world, ports, goals, capital) {
  const w = seaCells(world), g = new Float64Array(64800).fill(Infinity), prev = new Int32Array(64800).fill(-1), heap = [], push = (c, i) => { heap.push([c, i]); let k = heap.length - 1; while (k && heap[(k - 1) >> 1][0] > heap[k][0]) { const p = (k - 1) >> 1; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } }, pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let k = 0; for (;;) { let m = 2 * k + 1; if (m >= heap.length) break; if (m + 1 < heap.length && heap[m + 1][0] < heap[m][0]) m++; if (heap[m][0] >= heap[k][0]) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return t; };
  const around = (p, ok) => { let b = -1, bd = Infinity; const c = cellOf(p), cy = c / 360 | 0, cx = c % 360; for (let dy = -6; dy <= 6; dy++) for (let dx = -8; dx <= 8; dx++) { const y = cy + dy; if (y < 0 || y > 179) continue; const i = y * 360 + (cx + dx + 360) % 360; if (!ok(i)) continue; const d = dist(p, mid(i)); if (d < bd) { bd = d; b = i; } } return b; };
  const size = i => { const seen = new Set([i]), st = [i]; while (st.length && seen.size < 500) { const c = st.pop(), y = c / 360 | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (y + b) * 360 + (c % 360 + a + 360) % 360; if (y + b >= 0 && y + b < 180 && w[j] && !seen.has(j)) { seen.add(j); st.push(j); } } } return seen.size; }, big = new Map(), ocean = i => { if (!w[i]) return false; if (!big.has(i)) big.set(i, size(i) >= 500); return big.get(i); };
  const home = new Map(); for (const p of ports) { const i = around(p, ocean); if (i >= 0) { g[i] = 0; home.set(i, p); push(0, i); } } if (!home.size) return null;
  while (heap.length) { const [c, i] = pop(); if (c > g[i]) continue; const y = i / 360 | 0, x = i % 360, a = mid(i); for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const Y = y + dy; if ((!dx && !dy) || Y < 0 || Y > 179) continue; const j = Y * 360 + (x + dx + 360) % 360; if (!w[j]) continue; const q = c + dist(a, mid(j)) * (Math.abs(90 - Y) > 71 ? 2.5 : 1); if (q < g[j]) { g[j] = q; prev[j] = i; push(q, j); } } }
  let best = null; for (const p of goals) { const i = around(p, k => g[k] < Infinity); if (i < 0) continue; const c = g[i] * .5 + dist(p, capital) + dist(p, mid(i)); if (!best || c < best[0]) best = [c, i, p]; } if (!best) return null;
  const line = [best[2]]; let q = best[1]; for (; q >= 0; q = prev[q]) { line.push(mid(q)); if (home.has(q)) { line.push(home.get(q)); break; } } line.reverse();
  const clear = (a, b) => { const f = d3.geoInterpolate(a, b), n = Math.max(2, Math.ceil(dist(a, b) / 55)); for (let k = 1; k < n; k++) if (!w[cellOf(f(k / n))]) return false; return true; }, out = [line[0]]; let i = 0; while (i < line.length - 1) { let j = Math.min(line.length - 1, i + 60); while (j > i + 1 && !clear(line[i], line[j])) j--; out.push(line[j]); i = j; } return out;
}
/** The point that lies a given number of kilometres before the end of a route. */
function before(path, km) { for (let i = path.length - 1; i > 0; i--) { const d = dist(path[i], path[i - 1]); if (d >= km && d > 0) return d3.geoInterpolate(path[i], path[i - 1])(km / d); km -= d; } return path[0]; }
const length = path => path.slice(1).reduce((t, p, i) => t + dist(path[i], p), 0);

export class BattleMap {
  constructor(canvas) { this.cv = canvas; this.ctx = canvas.getContext('2d'); }
  size() { const W = this.cv.clientWidth, H = this.cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1); if (this.W !== W || this.H !== H || this.dpr !== dpr) { this.W = W; this.H = H; this.dpr = dpr; this.z = W > 560 ? 1 : .82; this.cv.width = W * dpr; this.cv.height = H * dpr; return true; } return false; }
  colours() { const s = getComputedStyle(document.documentElement), v = n => s.getPropertyValue('--' + n).trim(); this.c = { paper: v('paper'), ink: v('ink'), soft: v('soft'), line: v('line'), land: v('land'), water: v('water'), waterl: v('water-l'), waterd: v('water-d'), contour: v('contour'), wood: v('wood'), burn: v('burn'), a: v('blue'), as: v('blue-s'), b: v('red'), bs: v('red-s') }; }
  layer(draw, g = 1) { const c = document.createElement('canvas'), k = g === 1 ? this.dpr * (this.W > 560 ? 1.25 : 1.5) : 1 / g; c.width = Math.max(1, Math.round(this.W * k)); c.height = Math.max(1, Math.round(this.H * k)); const x = c.getContext('2d', g === 1 ? undefined : { willReadFrequently: true }); x.setTransform(k, 0, 0, k, 0, 0); draw(x); return c; }

  /** war: { A, B, field, trace, end, reach, map }. For a real map the trace’s side a is the attacker. */
  load(war) {
    this.size(); this.colours(); this.war = war; this.seed = war.seed % 9973 + 1; this.scenes = []; const f = war.field; this.real = f === 'attackA' || f === 'attackB'; this.beat = Math.max(1, war.trace.length / 52); this.count();
    if (this.real) this.loadReal(); else if (f === 'sea') this.scenes = [this.seaScene()]; else this.scenes = [this.mockLand(f === 'mountains')]; if (!this.real) this.goals(this.scenes[0]);
    for (const S of this.scenes) { this.plan(S); if (S.sheet) this.gates(S); } this.cam = null;
  }
  /** The trace names the attacker a. On the map a is always the blue side. */
  row(s) { return !this.real || this.war.field === 'attackA' ? s : s === 'a' ? 'b' : 'a'; }

  // ---------- how many symbols ----------
  /** Picks round amounts for one symbol, the same for both sides, so that the larger side fits on the map. */
  count() {
    const w = this.war, T = w.trace, s0 = T.start, big = this.W > 560, sea = w.field === 'sea', ships = n => n.assets.major + n.assets.cap, nat = { a: w.A, b: w.B }, get = {};
    for (const s of ['a', 'b']) {
      const q = this.row(s), att = this.real && q === 'a', r = w.reach, fly = att ? r.air : 1, land = !this.real || r.type === 'land', fleet = ships(nat[s]) * (!this.real ? 1 : att ? r.navy : w.back?.fleet ?? 1), left = t => q === 'a' ? t.sx / t.sx0 : t.sy / t.sy0, wet = sea || (this.real && (land ? fleet >= .5 : r.navy > .02));
      get[s] = { men: t => sea ? 0 : t.a ? atFront(t[q].T) : att && !land ? 0 : s0[q].T, arm: t => sea ? 0 : t.a ? t[q].F : att && !land ? 0 : s0[q].F, dro: t => sea ? 0 : t.a ? t[q].Dr : att && !land ? 0 : s0[q].Dr, air: t => fly * (sea ? s0[q].A * (t.sx ? left(t) : 1) : t.a ? t[q].A : s0[q].A), sea: t => wet ? fleet * (t.sx ? left(t) : 1) : 0 };
    }
    this.fleetOf = Object.fromEntries(['a', 'b'].map(s => [s, get[s].sea({})])); const nice = v => { const p = 10 ** Math.floor(Math.log10(v)); return [1, 2, 2.5, 3, 4, 5, 10].find(k => k * p >= v * .93) * p; }, top = k => Math.max(1e-6, ...['a', 'b'].flatMap(s => [get[s][k]({}), ...T.map(get[s][k])])), heavy = Math.max(top('arm'), top('dro')), one = { men: Math.max(1, nice(top('men') / (big ? 12 : 8))), arm: Math.max(5, nice(heavy / (big ? 7 : 6))), air: Math.max(1, nice(top('air') / (big ? 8 : 6))), sea: Math.max(1, nice(top('sea') / (sea ? 13 : big ? 8 : 6))) }; one.dro = one.arm;
    this.one = one; this.n = (s, k, t) => { const n = T.length, u = clamp(t, 0, n), i = Math.min(n - 1, Math.floor(u)), f = u - i, was = i ? T[i - 1] : {}, v = lerp(get[s][k](was), get[s][k](T[i]), u >= n ? 1 : f) / one[k]; return v > .02 ? Math.max(.3, v) : 0; };
    this.has = k => top(k) > .05 * one[k] && top(k) > .01; this.most = Math.max(...['a', 'b'].map(s => ['men', 'arm', 'dro'].reduce((m, k) => m + Math.ceil(Math.max(get[s][k]({}), ...T.map(get[s][k])) / one[k]), 0)), 1);
    this.slots = Object.fromEntries(['a', 'b'].map(s => [s, ['men', 'arm', 'dro'].flatMap(k => { const m = Math.ceil(Math.max(get[s][k]({}), ...T.map(get[s][k])) / one[k]); return Array.from({ length: Math.min(m, 14) }, (_, i) => ({ k, i, at: (i + .5) / m })); }).sort((p, q) => p.at - q.at)]));
  }
  /** Entries for the key: only what this war shows. `amount` is what one symbol stands for. */
  key() {
    const o = this.one, f = this.war.field, real = this.real, n = x => Math.round(x).toLocaleString('en-CA'), out = [], s = real ? this.attSide : 'a', peak = real ? this.scenes.some(S => S.peaks) : false;
    if (this.has('men')) out.push(['men', `${n(o.men * 1000)} soldiers`, n(o.men * 1000)]); if (this.has('arm')) out.push(['arm', `${n(o.arm)} tanks and guns`, n(o.arm)]); if (this.has('dro')) out.push(['dro', `Drones worth ${n(o.dro)} tanks`, n(o.dro)]); if (this.has('air')) out.push(['air', o.air === 1 ? '1 aircraft' : `${n(o.air)} aircraft`, n(o.air)]); if (this.has('sea')) out.push(['sea', o.sea === 1 ? '1 warship' : `${n(o.sea)} warships`, n(o.sea)]);
    out.push(['hit', 'Strike that hits'], ['shot', 'Strike shot down']); if (f !== 'sea') out.push(['burn', 'Strike damage']); if (f !== 'sea') out.push(['front', 'Front line']); const aimed = this.war.trace.start?.goals ? this.scenes.flatMap(S => Object.values(S.goals || {})) : []; if (aimed.length) out.push(['goal', 'Goal of the main attack']); if (real) out.push(['taken', 'Land taken']); if (aimed.some(q => !q.cap)) out.push(['held', 'City that has fallen']); if (this.scenes.some(S => S.locks)) out.push(['lock', 'Ports closed by the other fleet']); out.push(['capital', 'Capital city']); if (peak) out.push(['peaks', 'Mountains']);
    return out.map(([type, text, amount]) => ({ type, text, amount, side: s }));
  }

  /** The goals of the main attacks in this war: each with its place, the point on the border from which the attack sets out, and the distance that the model counts. */
  targets() {
    const T = this.war.trace, g = T.start?.goals, used = new Set(), out = []; if (!g) return out; used.add('a' + g.k);
    for (const t of T) if (t.aim) { used.add(t.aim.by + t.aim.k); t.aim.fell.forEach((f, k) => f && used.add(t.aim.by + k)); }
    for (const by of ['a', 'b']) g[by].forEach((q, k) => { const D = by === 'a' ? T[0].Db : T[0].Da; if (used.has(by + k)) out.push({ by, k, id: by + k, name: q[0], at: [q[1], q[2]], km: q[3] > D * 1.1 ? q[3] : Math.min(q[3], .98 * D), pop: q[4], cap: q[5] & 1, from: [q[6], q[7]], first: by === 'a' && k === g.k }); });
    return out.sort((p, q) => q.first - p.first);
  }

  // ---------- real map ----------
  loadReal() {
    const w = this.war, M = w.map, att = w.field === 'attackA' ? w.A : w.B, def = w.field === 'attackA' ? w.B : w.A, r = w.reach, fa = M.shape(att.iso), fd = M.shape(def.iso), D = w.trace[0].D; this.attSide = w.field === 'attackA' ? 'a' : 'b'; this.defSide = this.attSide === 'a' ? 'b' : 'a'; this.back = -1;
    const area = p => d3.geoArea({ type: 'Polygon', coordinates: [p[0]] }), big = f => { const ps = f.geometry.coordinates.map(p => [area(p), p]).sort((x, y) => y[0] - x[0]), c = d3.geoCentroid({ type: 'Polygon', coordinates: ps[0][1] }); return { c, ps: ps.filter(([s, p]) => s > ps[0][0] * .07 && dist(p[0][0], c) < 3200).map(x => x[1]) }; };
    const ma = big(fa), md = big(fd), verts = ps => ps.flatMap(p => p[0]), va = verts(ma.ps), vd = verts(md.ps), thin = (v, n) => v.filter((_, i) => i % Math.ceil(v.length / n) === 0);
    let hit, from, path = null; const aims = r.type === 'land' ? this.targets() : [];
    const coast = (iso, v) => { const [a, b, x1, y1] = M.box[iso], own = new Set(), k = p => Math.round(p[0] * 500) + ',' + Math.round(p[1] * 500); for (const o of M.isos) { const q = M.box[o]; if (o === iso || q[0] > x1 + .1 || q[2] < a - .1 || q[1] > y1 + .1 || q[3] < b - .1) continue; for (const p of M.shape(o).geometry.coordinates) for (const z of p) for (const u of z) own.add(k(u)); } const c = v.filter(p => !own.has(k(p)) && !(p[0] > 46 && p[0] < 55.5 && p[1] > 36 && p[1] < 47.6)); return c.length ? c : v; };
    if (r.type === 'land') { // the point on the shared border that lies nearest to the line between the capitals
      const id = p => Math.round(p[0] * 500) + ',' + Math.round(p[1] * 500), own = new Set(verts(fa.geometry.coordinates).map(id)), all = verts(fd.geometry.coordinates), both = all.filter(p => own.has(id(p))); let nearP = null;
      if (both.length) { let best = Infinity; for (const p of both) { const t = dist(p, att.at) * .8 + dist(p, def.at); if (t < best) { best = t; hit = p; } } } // both sides use the same points along a shared border
      else { let m = Infinity; const pa = thin(va, 400); for (const p of thin(all, 400)) for (const q of pa) { const d = dist(p, q); if (d < m) { m = d; nearP = p; } } }
      hit = hit || nearP || toward(att.at, def.at, dist(att.at, def.at) / 2); if (aims.length) hit = aims[0].from; from = toward(hit, att.at, D * .5);
    } else ({ hit, from, path } = this.crossing(att, def, va, vd, r, D, coast, thin));
    path = path || [from, hit]; const info = { att, def, fa, fd, hit, from, path, D, r, aims };
    // The view shows both capitals. Where that would make the front too small to follow, a pointer at the edge shows the way to the capital.
    const far0 = Math.max(0, ...w.trace.map(t => Math.abs(t.x || 0))), step = aims.length ? clamp(Math.max(far0, .6 * aims[0].km), .13 * D, D) : D, small = aims.length ? (this.W > 560 ? 38 : 25) : this.W > 560 ? 50 : 34, ring = k => [0, 60, 120, 180, 240, 300].map(b => dest(hit, b, k)), scene = (must, extra, [c1, c2] = [def.at, att.at]) => { let v; for (const caps of [[c1, c2], [c1], [c2], []]) { v = this.view([...must, ...caps]); if (step * v.scale() / R >= small || v.scale() > .62 * this.view(must).scale()) break; } this.scenes.push(this.realScene(v, { ...info, ...extra })); };
    if (r.type === 'far') {
      const W8 = M.world, see = [...thin(va, 160), ...thin(vd, 160), ...(r.navy > .02 ? path : [])], lon = see.map(q => q[0]).sort((x, y) => x - y); let gapAt = [lon[0] + 360 - lon.at(-1), lon.at(-1)]; for (let i = 1; i < lon.length; i++) if (lon[i] - lon[i - 1] > gapAt[0]) gapAt = [lon[i] - lon[i - 1], lon[i - 1]];
      const p = d3.geoNaturalEarth1().rotate([180 - (gapAt[1] + gapAt[0] / 2), 0]).precision(.5); p.fitExtent([[22, 30], [this.W - 22, this.H - 24]], { type: 'MultiPoint', coordinates: see }); this.scenes.push(this.realScene(p, { ...info, fa: W8[att.iso] || fa, fd: W8[def.iso] || fd, wide: true }));
      if (w.trace.some(t => t.landed)) scene([hit, ...ring(clamp(.8 * D, 24, 420))], { landing: true });
    } else if (r.type === 'narrow') {
      scene([from, hit, ...ring(clamp(.45 * D, 20, 300))], { landing: true }); const v = this.scenes[0];
      if (D * v.pxkm < 34 && w.trace.some(t => t.landed)) scene([hit, ...ring(Math.max(D, 16))], { landing: true });                 // too small to see from afar
    } else { // the view also has to show how far the defender gets when the war turns round
      const low = Math.min(0, ...w.trace.map(t => t.x || 0)), top = Math.max(0, ...w.trace.map(t => t.x || 0)); scene([hit, ...ring(clamp(Math.max((aims.length ? .42 : .7) * D, low < 0 ? 1.15 * -low + 20 : 0, .7 * top + 10), 18, 460)), ...aims.flatMap(q => [q.at, q.from])], {});
    }
    if (r.type !== 'land' && w.trace.some(t => t.landed && t.soil === 'a')) { // the defender lands in the attacker's country
      const Da = w.trace[0].Da, q = this.crossing(def, att, vd, va, w.back || r, Da, coast, thin); this.back = this.scenes.length; hit = q.hit; scene([q.hit, ...ring(clamp(Math.max(.8 * Math.max(...w.trace.map(t => -(t.x || 0))) + 20, .45 * Da), 24, 420))], { ...q, att: def, def: att, fa: fd, fd: fa, D: Da, aims: [], landing: true, flip: true }, [att.at, def.at]);
    }
  }
  /** Where an army of att comes ashore in def: the landing place, the point where the ships gather and the way there. */
  crossing(att, def, va, vd, r, D, coast, thin) {
    const M = this.war.map; if (r.type === 'far') {
      const nearest = (v, at) => v.reduce((m, p) => { const d = dist(p, at); return d < m[0] ? [d, p] : m; }, [Infinity, v[0]])[1], shore = coast(def.iso, vd), port = PORTS[att.iso] || [nearest(coast(att.iso, va), att.at)], path = r.navy > .02 && seaRoute(M.world, port, [nearest(shore, def.at), ...thin(shore, 140)], def.at) || [port[0], nearest(shore, def.at)]; return { hit: path.at(-1), from: before(path, D), path };
    }
    const pa = thin(coast(att.iso, va), 260), pd = thin(coast(def.iso, vd), 420), w = seaCells(M.world), pairs = pd.map(p => { let m = Infinity, q0; for (const q of pa) { const s = dist(p, q); if (s < m) { m = s; q0 = q; } } return [m + .25 * dist(p, def.at), p, q0, m]; }).sort((x, y) => x[0] - y[0]);
    const open = ([, p, q, m]) => { const f = d3.geoInterpolate(p, q), n = Math.ceil(m / 40); for (let k = 1; k < n; k++) if (m * k / n > 75 && m * (1 - k / n) > 75 && !w[cellOf(f(k / n))]) return false; return true; }, [, hit, from] = pairs.find(open) || pairs[0]; return { hit, from, path: [from, hit] };
  }
  /** A map view that holds all given points, with room for names at the edges. */
  view(pts) {
    const { W, H } = this, pad = W > 560 ? [[58, 46], [W - 58, H - 52]] : H > 300 ? [[38, 42], [W - 38, H - 46]] : [[34, 30], [W - 34, H - 34]], mp = { type: 'MultiPoint', coordinates: pts }, mk = c => d3.geoAzimuthalEqualArea().rotate([-c[0], -c[1]]).precision(.5); let c = d3.geoCentroid(mp), p;
    for (let i = 0; i < 4; i++) { p = mk(c).fitExtent(pad, mp); c = p.invert([W / 2, H / 2]); } p = mk(c).scale(Math.min(p.scale(), 60000)).translate([W / 2, H / 2]); const half = Math.hypot(W, H) / 2 / p.scale(); p.clipAngle(Math.min(175, half / RAD + 4)); p.centre = c; p.half = half * R; return p;
  }
  realScene(proj, I) {
    const { W, H, c } = this, M = this.war.map, g = W > 560 ? 4 : 3, gw = Math.ceil(W / g), gh = Math.ceil(H / g), sa = I.flip ? this.defSide : this.attSide, sd = I.flip ? this.attSide : this.defSide, as = c[sa + 's'], ds = c[sd + 's'], path = d3.geoPath(proj), pxkm = proj.scale() * (I.wide ? .87 : 1) / R, S = { kind: 'real', I, g, gw, gh, pxkm, wide: I.wide, at: sa, de: sd, flip: !!I.flip };
    const feat = (type, coordinates) => ({ type, coordinates }), near = (x0, y0, x1, y1) => { if (I.wide) return true; const [X, Y] = proj.centre, dy = Math.max(0, y0 - Y, Y - y1), a = Math.abs(((x0 + x1) / 2 - X + 540) % 360 - 180), dx = Math.max(0, a - (x1 - x0) / 2); return dy * 111 < proj.half && dx * 111 * Math.max(.05, Math.cos((Math.abs(Y) + Math.min(dy, 20)) * RAD)) < proj.half * 1.15; };
    const nearRing = z => { let a = 1e9, b = 1e9, q = -1e9, d = -1e9; for (const [x, y] of z) { if (x < a) a = x; if (x > q) q = x; if (y < b) b = y; if (y > d) d = y; } return near(a, b, q, d); }, clipTo = f => I.wide ? f : feat('MultiPolygon', f.geometry.coordinates.filter(p => nearRing(p[0])));
    I = S.I = { ...I, fa: clipTo(I.fa), fd: clipTo(I.fd) }; const others = I.wide ? Object.values(M.world).filter(f => f.id !== I.att.iso && f.id !== I.def.iso) : M.isos.filter(k => k !== I.att.iso && k !== I.def.iso && near(...M.box[k])).map(k => clipTo(M.shape(k)));
    const draw = (x, f, fill, stroke, lw) => { x.beginPath(); path.context(x)(f); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); } };
    const mask = f => { const m = this.layer(x => { x.beginPath(); path.context(x)(f); x.fillStyle = '#000'; x.fill(); }, g), d = m.getContext('2d').getImageData(0, 0, m.width, m.height).data, o = new Uint8Array(gw * gh); for (let y = 0; y < Math.min(gh, m.height); y++) for (let x = 0; x < Math.min(gw, m.width); x++) o[y * gw + x] = d[(y * m.width + x) * 4 + 3] > 110 ? 1 : 0; return o; };
    S.clip = (x, own) => { x.beginPath(); path.context(x)(own ? I.fa : I.fd); x.clip(); }; S.P = p => proj(p);
    const L = p => { const q = proj(p); return q && q[0] > 12 && q[1] > 16 && q[0] < W - 12 && q[1] < H - 14 ? q : null; }, edge = p => { // where the way to a far capital leaves the map
      let q = proj(p); if (!q || I.wide === undefined && dist(p, proj.centre) > proj.half * 1.5) q = proj(toward(proj.centre, p, proj.half * .95)); const dx = q[0] - W / 2, dy = q[1] - H / 2, k = Math.min(1, (W / 2 - 14) / Math.abs(dx || 1), (H / 2 - 14) / Math.abs(dy || 1)); return [W / 2 + dx * k, H / 2 + dy * k]; };
    S.capA = L(I.att.at); S.capD = L(I.def.at); S.hit = proj(I.hit); S.from = proj(I.from); S.homeA = S.capA || edge(I.att.at); S.homeD = S.capD || edge(I.def.at);
    const md = S.md = mask(I.fd), ma = S.ma = mask(I.fa), targets = []; for (let i = 0; i < md.length; i++) if (md[i]) targets.push(i); S.targets = targets;
    if (!I.wide && targets.length) this.frontField(S); if (S.F && S.capD) { let m = Infinity; const a = S.capD[0] / g | 0, b = S.capD[1] / g | 0; for (let y = -2; y < 3; y++) for (let q = -2; q < 3; q++) m = Math.min(m, S.F[(b + y) * gw + a + q] ?? Infinity); S.fall = m; }
    if (this.has('sea') || this.war.trace.some(t => t.shut && Math.max(...t.shut) > .2)) S.sheet = mask({ type: 'GeometryCollection', geometries: others.map(f => f.geometry || f) });
    // the printed sheet: land, mountains, rivers, lakes, borders, names
    S.base = this.layer(x => {
      x.fillStyle = c.water; x.fillRect(0, 0, W, H); draw(x, d3.geoGraticule().step(I.wide ? [30, 30] : pxkm > 1 ? [1, 1] : pxkm > .4 ? [2, 2] : [5, 5])(), null, c.waterl, .5); x.lineJoin = 'round';
      const land = feat('GeometryCollection'); land.geometries = [...others, I.fa, I.fd].map(f => f.geometry || f); draw(x, land, c.land); draw(x, I.fa, as); draw(x, I.fd, ds);
      if (!I.wide) {
        const rg = M.ranges.filter(nearRing); if (rg.length) { S.peaks = true; x.save(); x.beginPath(); path.context(x)(land); x.clip(); x.globalAlpha = .13; draw(x, feat('MultiPolygon', rg.map(z => [z])), c.contour); x.globalAlpha = .8; const mk = mask(feat('MultiPolygon', rg.map(z => [z]))), st = 19; const top = []; for (let Y = 8, k = 0; Y < H; Y += st * .8, k++) for (let X = (k % 2) * st / 2; X < W; X += st) { const u = X + hash(X | 0, k, 5) * 7, v = Y + hash(X | 0, k, 6) * 5, i = (v / g | 0) * gw + (u / g | 0); if (u < W && v < H && mk[i] && hash(X | 0, k, 7) < .72) { const h = 3 + hash(X | 0, k, 8) * 2.6; top.push([u, v, h]); } } peaks(x, c, top); x.restore(); }
        x.lineCap = 'round'; for (const v of M.rivers) if (v.k <= (pxkm > .55 ? 7 : pxkm > .3 ? 6 : 5) && nearRing(v.line)) draw(x, feat('LineString', v.line), null, c.waterl, Math.max(.8, 2.5 - v.k * .24)); for (const z of M.lakes) if (nearRing(z)) draw(x, feat('Polygon', [z]), c.water, c.waterl, .8);
      }
      for (const f of others) draw(x, f, null, c.soft, .6); draw(x, I.fa, null, c.ink, 1.1); draw(x, I.fd, null, c.ink, 1.1); this.names(x, S);
    });
    if (S.sheet && I.r.type === 'land') this.anchor(S); else if (S.sheet) this.waters(S); return S;
  }
  /** Country, capital and city names, placed so that they do not cover each other or the front. */
  names(x, S) {
    const { W, H, c } = this, I = S.I, box = [], hits = (a, b, w, h) => box.some(q => a < q[0] + q[2] && q[0] < a + w && b < q[1] + q[3] && q[1] < b + h), low = this.W > 560 ? 0 : 1; S.caps = []; S.tag = {};
    const spot = (q, name, r, font, h) => { x.font = font; const w = x.measureText(name).width; for (const [dx, dy] of [[r + 5, h * .36], [-r - 5 - w, h * .36], [-w / 2, -r - 6], [-w / 2, r + h], [r + 4, -3], [-r - 4 - w, -3], [r + 4, h + 3], [-r - 4 - w, h + 3]]) { const X = q[0] + dx, Y = q[1] + dy; if (X < 5 || X + w > W - 5 || Y - h < 4 || Y > H - 6 || (!S.wide && X < 130 && Y > H - 34) || hits(X - 2, Y - h, w + 4, h + 4)) continue; box.push([X - 2, Y - h, w + 4, h + 4], [q[0] - r - 1, q[1] - r - 1, r * 2 + 2, r * 2 + 2]); return [X, Y]; } return null; };
    for (const q of [S.capD, S.capA]) if (q) box.push([q[0] - 7, q[1] - 7, 14, 14]);
    for (const [q, n, s] of [[S.capD, I.def, S.de], [S.capA, I.att, S.at]]) if (q) { const at = spot(q, n.capital, 7, '680 14px Archivo, sans-serif', 14) || [q[0] + 12, q[1] + 5]; S.caps.push({ x: q[0], y: q[1], lx: at[0], ly: at[1], name: n.capital, side: s, own: n === I.def ? 'd' : 'a' }); }
    if (!S.wide) for (const [q, n, s, at] of [[S.capD, I.def, S.de, S.homeD], [S.capA, I.att, S.at, S.homeA]]) if (!q) { // the capital lies outside the view: point to it
      const km = Math.round(dist(I.hit, n.at) / (dist(I.hit, n.at) > 1000 ? 100 : 10)) * (dist(I.hit, n.at) > 1000 ? 100 : 10), name = `${n.capital}, ${km >= 1000 ? `${Math.floor(km / 1000)},${String(km % 1000).padStart(3, '0')}` : km} km`, a = Math.atan2(at[1] - H / 2, at[0] - W / 2); x.font = '680 13px Archivo, sans-serif'; const w = x.measureText(name).width, fit = (u, v) => [clamp(u, 6 + w / 2 + 14, W - 6 - w / 2 - 14), clamp(v, 20, H - 40)], [X0, Y0] = fit(at[0] - Math.cos(a) * 16, at[1] - Math.sin(a) * 14), around = []; for (let v = -96; v <= 96; v += 8) for (let u = -220; u <= 220; u += 20) around.push([u, v]); around.sort((p, q) => Math.hypot(...p) - Math.hypot(...q));
      const [X, Y] = around.map(([u, v]) => fit(X0 + u, Y0 + v)).find(([u, v]) => !hits(u - w / 2 - 18, v - 14, w + 36, 22)) || [X0, Y0]; box.push([X - w / 2 - 18, Y - 14, w + 36, 22]); S.caps.push({ far: true, x: X, y: Y, w, a, name, side: s }); }
    if (S.axes) for (const a of S.axes) box.push([a.a[0] * S.g - 32, a.a[1] * S.g - 32, 64, 64]);
    const crowd = [S.hit, ...(S.axes || []).map(a => [a.a[0] * S.g, a.a[1] * S.g])], away = (X, Y) => Math.min(...crowd.map(q => Math.hypot(X - q[0], Y - q[1])));
    for (const [m, n, s] of [[S.md, I.def, S.de], [S.ma, I.att, S.at]]) { // the country name goes where its land is widest and the front is far
      const font = `720 ${low ? 15 : 16.5}px Archivo, sans-serif`; x.font = font; const w = Math.max(x.measureText(n.name).width, 78), ok = (X, Y) => X > 0 && Y > 0 && X < W && Y < H && m[(Y / S.g | 0) * S.gw + (X / S.g | 0)]; let best = -1, at = null;
      for (let Y = 24; Y < H - 26; Y += 11) for (let X = 8 + w / 2; X < W - 8 - w / 2; X += 13) { if (!ok(X, Y - 5) || hits(X - w / 2 - 4, Y - 16, w + 8, 38) || (X - w / 2 < 130 && Y > H - 62)) continue; let v = 0; for (const [a, b] of [[-.5, 0], [.5, 0], [-.25, 0], [.25, 0], [0, -14], [0, 18], [-.5, -14], [.5, -14], [-.5, 18], [.5, 18], [0, -32], [0, 36]]) v += ok(X + a * w, Y - 5 + b) ? 1 : 0; v += Math.min(2.4, away(X, Y) / 75) - Math.hypot(X - W / 2, Y - H / 2) / 900; if (v > best) { best = v; at = [X, Y]; } }
      if (S.wide && (!at || best <= 3)) { // a small country on a world map: its name goes next to its capital
        const h = s === S.at ? S.homeA : S.homeD, q = [[0, 28], [0, -30], [w / 2 + 12, 24], [-w / 2 - 12, 24], [w / 2 + 12, -26], [-w / 2 - 12, -26], [w / 2 + 12, 5], [-w / 2 - 12, 5]].map(([a, b]) => [h[0] + a, h[1] + b]).find(([X, Y]) => X - w / 2 > 6 && X + w / 2 < W - 6 && Y > 20 && Y < H - 24 && !hits(X - w / 2 - 2, Y - 14, w + 4, 34)); if (!q) continue; at = q;
      } else if (!at || best <= 3) { if (!m.some(v => v)) continue; const h = s === S.at ? S.homeA : S.homeD; at = [clamp(h[0], w / 2 + 8, W - w / 2 - 8), clamp(h[1] + 30, 24, H - 56)]; if (hits(at[0] - w / 2, at[1] - 14, w, 34)) continue; }
      box.push([at[0] - w / 2 - 4, at[1] - 16, w + 8, 38]); S.tag[s] = { x: at[0], y: at[1], name: n.name, font };
    }
    S.town = { a: [], b: [] }; for (const q of S.caps) if (!q.far) S.town[q.side].push([q.x, q.y], [q.x, q.y]);
    S.goals = {}; for (const q of S.T || []) { // the goals of the main attacks are always named
      const p = S.P(q.at), own = q.by === 'a' ? S.de : S.at, cap = q.cap && S.caps.find(v => v.name === q.name); if (!p) continue; if (cap) { S.goals[q.id] = { x: cap.x, y: cap.y, cap: true, name: q.name }; continue; } S.town[own].push(p, p); const free = spot(p, q.name, 7, '680 13px Archivo, sans-serif', 12), at = free || [p[0] + 13, p[1] + 5];
      S.goals[q.id] = { x: p[0], y: p[1], lx: at[0], ly: at[1], name: q.name }; box.push([p[0] - 10, p[1] - 10, 20, 20]); x.fillStyle = c.ink; x.beginPath(); x.arc(p[0], p[1], 2.8, 0, TAU); x.fill(); if (free) this.text(x, q.name, at[0], at[1], '680 13px Archivo, sans-serif', c.ink, 3.5);
    }
    S.boxes = box; if (S.wide) return; let k = 0; const most = low ? 4 : 8, named = new Set((S.T || []).map(q => q.name)); for (const q of this.war.map.cities) {
      if ((q.iso !== I.def.iso && q.iso !== I.att.iso) || q.name === I.def.capital || q.name === I.att.capital || named.has(q.name)) continue; const p = S.P(q.at); if (!p || p[0] < 8 || p[1] < 8 || p[0] > W - 8 || p[1] > H - 8) continue; const s = q.iso === I.def.iso ? S.de : S.at; if (S.town[s].length < 12) S.town[s].push(p);
      if (k >= most || hits(p[0] - 4, p[1] - 4, 8, 8)) continue; const at = spot(p, q.name, 2, '500 12px Archivo, sans-serif', 11); if (!at) continue; k++; x.fillStyle = c.ink; x.beginPath(); x.arc(p[0], p[1], 2.2, 0, TAU); x.fill(); this.text(x, q.name, at[0], at[1], '500 12px Archivo, sans-serif', c.soft, 3);
    }
  }
  text(x, t, X, Y, font, col, halo, align = 'left') { x.font = font; x.textAlign = align; x.lineJoin = 'round'; x.lineWidth = halo; x.strokeStyle = this.c.paper; const a = x.globalAlpha; x.globalAlpha = a * .92; x.strokeText(t, X, Y); x.globalAlpha = a; x.fillStyle = col; x.fillText(t, X, Y); x.textAlign = 'left'; }
  /** Distance from the border or landing place, measured through the defender’s land, and the axes along which the armies stand. */
  frontField(S) {
    const { I, g, gw, gh, md, ma, targets, pxkm } = S, land = I.r.type === 'land', kmc = g / pxkm, hx = S.hit[0] / g, hy = S.hit[1] / g, near = (i, m, r) => { const x = i % gw, y = i / gw | 0; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < gw && Y < gh && m(Y * gw + X)) return true; } return false; };
    const fw = land ? Math.max(80, I.D * 1.05) / kmc : clamp(this.most * 7, 52, 130) * this.z / g, starts = [[hx, hy], ...I.aims.map(q => { const v = S.P(q.from); return [v[0] / g, v[1] / g]; })], inside = targets.filter(i => starts.some(([u, v]) => Math.hypot(i % gw - u, (i / gw | 0) - v) < fw)); let src = inside.filter(i => near(i, land ? j => ma[j] : j => !md[j], land ? 2 : 1)); if (!src.length) src = [targets.reduce((m, i) => { const d = Math.hypot(i % gw - hx, (i / gw | 0) - hy); return d < m[0] ? [d, i] : m; }, [Infinity, targets[0]])[1]];
    if (land && src.length > 1) { // only the stretch of border around the starting point: islands that lie close to the other coast are not part of the land front
      const rest = new Set(src), first = src.reduce((m, i) => { const d = Math.hypot(i % gw - hx, (i / gw | 0) - hy); return d < m[0] ? [d, i] : m; }, [Infinity, src[0]])[1], keep = [first]; rest.delete(first);
      for (let k = 0; k < keep.length; k++) for (const j of rest) if (Math.hypot(j % gw - keep[k] % gw, (j / gw | 0) - (keep[k] / gw | 0)) <= 5) { keep.push(j); rest.delete(j); } src = keep;
    }
    const step = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]], spread = (seeds, mask) => { // distance in cells, measured through this land only
      const F = new Float32Array(gw * gh).fill(Infinity), Q = [[]]; for (const [i, v] of seeds) if (v < F[i]) { F[i] = v; (Q[Math.floor(v * 2)] ||= []).push(i); }
      for (let b = 0; b < Q.length; b++) for (const i of Q[b] || []) { if (F[i] < b * .5 - .51) continue; const x = i % gw, y = i / gw | 0; for (const [dx, dy, k] of step) { const X = x + dx, Y = y + dy, j = Y * gw + X; if (X < 0 || Y < 0 || X >= gw || Y >= gh || !mask[j]) continue; const d = F[i] + k; if (d < F[j] - 1e-4) { F[j] = d; (Q[Math.floor(d * 2)] ||= []).push(j); } } } return F;
    }, around = (i, r, f) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const X = i % gw + a, Y = (i / gw | 0) + b; if (X >= 0 && Y >= 0 && X < gw && Y < gh) f(Y * gw + X, Math.hypot(a, b)); } };
    const F = spread(src.map(i => { let v = 0; if (land) { v = 1.5; around(i, 2, (j, d) => { if (ma[j]) v = Math.min(v, d - .5); }); } return [i, v]; }), md); // the border itself is 0 km
    if (land) { const seeds = []; for (const i of src) around(i, 2, (j, d) => { if (ma[j]) seeds.push([j, d - .5]); }); S.B = spread(seeds, ma); }
    const n = noise(this.seed), s = 1 / Math.max(5, I.D * .28 / kmc); for (let i = 0; i < F.length; i++) if (F[i] < Infinity) F[i] = F[i] * kmc * (1 + .34 * n((i % gw) * s, (i / gw | 0) * s)); S.F = F;
    if (land) for (const i of src) around(i, 3, (j, d) => { // the attacker's side of the border counts as less than 0 km, so that the front starts exactly on the border
      if (md[j]) return; const v = ma[j] ? -(d - .5) * kmc : d < 1.5 && near(j, q => ma[q], 1) ? 0 : Infinity; if (v < Infinity && (F[j] === Infinity || v > F[j])) F[j] = v;
    });
    if (land) { const B = S.B; for (let i = 0; i < F.length; i++) if (ma[i] && F[i] === Infinity && B[i] < Infinity) F[i] = -Math.max(.5, B[i]) * kmc * (1 + .34 * n((i % gw) * s, (i / gw | 0) * s)); if (S.capA) { let m = Infinity; const a = S.capA[0] / g | 0, b = S.capA[1] / g | 0; for (let y = -2; y < 3; y++) for (let q = -2; q < 3; q++) { const v = F[(b + y) * gw + a + q]; if (v < 0) m = Math.min(m, -v); } S.fallA = m; } }
    // Each main attack is a line from the border (or the beach) to its goal. `f` corrects for the way over land, so that the front reaches the goal exactly when the model says so.
    const at = p => { const v = S.P(p); return [v[0] / g, v[1] / g]; }, road = ([u, v]) => { let m = Infinity; for (let r = 1; r < 7 && m === Infinity; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const X = Math.round(u) + a, Y = Math.round(v) + b; if (X >= 0 && Y >= 0 && X < gw && Y < gh) m = Math.min(m, Math.abs(F[Y * gw + X])); } return m; };
    S.T = (I.aims.length ? I.aims : [{ by: 'a', k: 0, id: 'a0', name: '', from: I.hit, at: I.def.at, km: Infinity }]).map(q => { const p0 = at(q.from), p1 = S.homeD && !q.name ? [S.homeD[0] / g, S.homeD[1] / g] : at(q.at), dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, w = q.name ? road(p1) : Infinity; return { ...q, p0, p1, u: [dx / l, dy / l], f: w < Infinity && q.km < Infinity ? clamp(w / q.km, .4, 2.6) : 1 }; });
    const dir = Math.atan2(S.homeD[1] / g - hy, S.homeD[0] / g - hx) || 0, px = -Math.sin(dir), py = Math.cos(dir), inView = src.filter(i => { const x = i % gw * g, y = (i / gw | 0) * g; return x > 34 && y > 34 && x < this.W - 34 && y < this.H - 40; }), pr = (inView.length > 5 ? inView : src).map(i => [(i % gw - hx) * px + ((i / gw | 0) - hy) * py, i]).sort((a, b) => a[0] - b[0]), span = pr.at(-1)[0] - pr[0][0], K = targets.length < 90 ? 1 : clamp(land ? Math.floor(span * g / (30 * this.z)) + 1 : 9, 1, clamp(Math.round(this.most / 2.6), 3, 9)), gapc = land ? clamp(span / K, 28 * this.z / g, 84 / g) : 28 * this.z / g, mid = land ? pr[pr.length >> 1][0] : 0; S.dir = [Math.cos(dir), Math.sin(dir)]; S.across = [px, py];
    S.K = K; S.gapc = gapc; S.axes = Array.from({ length: K }, (_, k) => { const o = mid + (k - (K - 1) / 2) * gapc, [t, i] = pr.reduce((m, q) => Math.abs(q[0] - o) < Math.abs(m[0] - o) ? q : m), miss = o - t; return { a: [i % gw + .5 + px * miss, (i / gw | 0) + .5 + py * miss], o: o + hx * px + hy * py }; });
  }
  /** The front of this moment as a field: 0 on the front, below 0 behind the attacker's lines and above 0 behind the defenders' lines, in kilometres.
      The main attack stands deepest. The land beside it lags behind, so that the front bends around the goal. */
  field(S, t, x) {
    const T = this.war.trace, n = T.length, u = clamp(t, 0, n), i = Math.min(n - 1, Math.floor(u)), f = u >= n ? 1 : ease(u - i), by = x < 0 && !S.flip ? 'b' : 'a', X = Math.abs(x), D = by === 'a' && !S.flip ? T[0].Db : T[0].Da, dep = q => q?.aim?.by === by ? q.aim.dep : null, was = i ? dep(T[i - 1]) : null, now = dep(T[i]), list = S.T.filter(q => q.by === by), goal = by === 'a' && !now ? T.start?.goals?.k : now ? T[i].aim.k : null;
    let d = list.map(q => T[0].aim ? lerp(was?.[q.k] ?? 0, now?.[q.k] ?? 0, f) : X); const top = Math.max(1e-9, ...d); d = d.map(v => v / top * X); if (X > .01 && !list.length) d = [];
    S.main = list.find(q => q.k === goal) || list[0] || S.T[0]; const key = [by, x, ...d]; if (S.key && S.key.length === key.length && S.key[0] === by && key.every((v, k) => !k || Math.abs(v - S.key[k]) * S.pxkm < .5)) return S.G; S.key = key; S.cols = null;
    const { F, gw, g } = S, G = S.G ||= new Float32Array(F.length), sg = by === 'a' ? 1 : -1, base = X * flank(X, D), kmc = g / S.pxkm, A = list.map((q, k) => { const h = d[k] * (1 + (q.f - 1) * clamp(d[k] / q.km, 0, 1)), L = Math.max((.3 * d[k] + .07 * D) / kmc, 30 * this.z / g); return [q.p0[0], q.p0[1], q.u[0], q.u[1], h, 1 / (L * L)]; }).filter(q => q[4] > base);
    for (let i = 0; i < F.length; i++) { if (F[i] === Infinity) { G[i] = Infinity; continue; } let H = base; if (A.length) { const px = i % gw, py = i / gw | 0; for (const q of A) { const l = (py - q[1]) * q[2] - (px - q[0]) * q[3], v = q[4] * Math.exp(-l * l * q[5]); if (v > H) H = v; } } G[i] = F[i] - sg * H; } return G;
  }
  /** Columns of units: points on the front. Most of them stand where the main attack goes, the others cover the front beside it. */
  columns(S) {
    if (S.cols) return S.cols; const { gw, gh, g, md, ma, K } = S, F = S.G, T = S.main, x = 0, z = this.z, across = [-T.u[1], T.u[0]], o0 = T.p0[0] * across[0] + T.p0[1] * across[1], sw0 = 28 * z / g, inner = Math.ceil(K * .6 / 2), axes = Array.from({ length: K }, (_, k) => { const j = k - (K - 1) / 2, a = Math.abs(j), o = Math.sign(j) * (Math.min(a, inner) * sw0 + Math.max(0, a - inner) * Math.max(sw0, S.gapc)); return { o: o0 + o, a: [T.p0[0] + across[0] * o, T.p0[1] + across[1] * o] }; });
    const kmc = g / S.pxkm, lo = x - .6 * kmc, hi = x + 1.7 * kmc, cand = [], m = 26 / g, val = (X, Y, f) => { if (X < 0 || Y < 0 || X >= gw || Y >= gh) return f; const i = Y * gw + X; return F[i] < Infinity ? F[i] : ma[i] ? -4 * kmc : f; };
    for (let i = 0; i < F.length; i++) if (F[i] >= lo && F[i] < hi) { const X = i % gw, Y = i / gw | 0; if (X > m && Y > m && X < gw - m && Y < gh - m - 2) cand.push([X, Y, X * across[0] + Y * across[1], F[i]]); }
    const old = S.was, used = [], out = [], mid = (axes.length - 1) / 2, sw = 28 * z / g, sh = 20 * z / g; for (const k of axes.map((_, k) => k).sort((p, q) => Math.abs(p - mid) - Math.abs(q - mid))) {
      const ax = axes[k], ref = old && old[k]; let best = Infinity, b = null; for (const q of cand) { let c = Math.abs(q[2] - ax.o) + .15 * Math.hypot(q[0] - ax.a[0], q[1] - ax.a[1]); if (ref) c += .5 * Math.hypot(q[0] - ref.x / g, q[1] - ref.y / g); if (c >= best) continue; for (const u of used) if (Math.abs(q[0] - u[0]) < sw && Math.abs(q[1] - u[1]) < sh) { c += 500; break; } if (c < best) { best = c; b = q; } }
      if (b && best >= 500) { out[k] = null; continue; } if (!b) { if (!used.length) { out[k] = ref || { x: ax.a[0] * g, y: ax.a[1] * g, ux: T.u[0], uy: T.u[1] }; used.push([out[k].x / g, out[k].y / g]); } else out[k] = null; continue; } used.push(b);
      let ux = 0, uy = 0; for (const d of [2, 4, 6]) { ux += (val(b[0] + d, b[1], b[3]) - val(b[0] - d, b[1], b[3])) / d; uy += (val(b[0], b[1] + d, b[3]) - val(b[0], b[1] - d, b[3])) / d; } const l = Math.hypot(ux, uy); out[k] = { x: (b[0] + .5) * g, y: (b[1] + .5) * g, ux: l < 1e-6 ? T.u[0] : ux / l, uy: l < 1e-6 ? T.u[1] : uy / l };
    }
    return (S.cols = S.was = out);
  }

  // ---------- mock battlefields ----------
  mockLand(mt) {
    const { W, H, c } = this, n = noise(this.seed * 7 + 3), g = 4, gw = Math.ceil(W / g) + 1, gh = Math.ceil(H / g) + 1, F = new Float32Array(gw * gh), k = mt ? .035 : .02, D = this.war.trace[0].D, S = { kind: 'land', mt, D, n: noise(this.seed + 11) };
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const v = n(x * k, y * k); F[y * gw + x] = mt ? (1 - Math.abs(v)) * 1.1 + .35 * n(x * .09, y * .09) : v; }
    S.base = this.layer(x => {
      x.fillStyle = c.land; x.fillRect(0, 0, W, H);
      if (mt) { for (let y = 0; y < gh - 1; y++) for (let i = 0; i < gw - 1; i++) { const s = clamp((F[y * gw + i] - F[y * gw + i + 1] + F[y * gw + i] - F[(y + 1) * gw + i]) * 2.2, -.5, .5); x.globalAlpha = Math.abs(s) * .34; x.fillStyle = s > 0 ? c.ink : c.paper; x.fillRect(i * g, y * g, g, g); } x.globalAlpha = 1; }
      else for (let i = 0; i < 26; i++) { const X = hash(i, 1, this.seed) * W, Y = hash(i, 2, this.seed) * H, w = 26 + hash(i, 3, this.seed) * 60, h = 18 + hash(i, 4, this.seed) * 34, a = (hash(i, 5, this.seed) - .5) * .5; x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = c.wood; x.globalAlpha = .95; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 5); x.fill(); x.restore(); }
      x.strokeStyle = c.contour; for (let i = 0; i < (mt ? 13 : 5); i++) { x.beginPath(); x.lineWidth = i % 4 === 0 ? 1.1 : .55; x.globalAlpha = mt ? .8 : .55; contour(F, gw, gh, mt ? .15 + i * .095 : -.6 + i * .3, x, g); x.stroke(); } x.globalAlpha = 1;
      const rv = (seed, off) => { x.beginPath(); for (let y = -5; y <= H + 5; y += 5) { const X = W * off + noise(seed)(y * .012, 1) * W * .13; y < 0 ? x.moveTo(X, y) : x.lineTo(X, y); } }; x.strokeStyle = c.waterl; x.lineWidth = mt ? 3 : 5; rv(this.seed + 5, .3); x.stroke(); if (!mt) { rv(this.seed + 6, .72); x.stroke(); }
      if (!mt) { x.strokeStyle = c.soft; x.lineWidth = 1.4; for (const q of [.3, .68]) { x.beginPath(); for (let X = 0; X <= W; X += 8) { const Y = H * q + noise(this.seed + 9)(X * .008, q * 9) * 20; X ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); } for (let i = 0; i < 11; i++) { const X = hash(i, 8, this.seed) * W, Y = hash(i, 9, this.seed) * H; x.fillStyle = c.ink; for (let j = 0; j < 5; j++) x.fillRect(X + hash(i, j + 20, 3) * 13, Y + hash(i, j + 40, 3) * 10, 3, 3); } }
      this.gridLines(x, 50 * (W * .84) / (2 * D));
    });
    S.pk = W * .84 / (2 * D); S.pxkm = S.pk; return S;
  }
  /** On neutral ground each capital stands where the front has to arrive for the other side to win. At sea it marks the coast. */
  goals(S) {
    const { W, H, ctx } = this, X = S.kind === 'sea' ? Math.max(15, W * .032) : W * .08; ctx.font = '680 14px Archivo, sans-serif';
    S.caps = [['a', this.war.A, X], ['b', this.war.B, W - X]].map(([s, n, x]) => ({ x, y: H * .5, lx: s === 'a' ? x + 12 : x - 12 - ctx.measureText(n.capital).width, ly: H * .5 + 5, name: n.capital, side: s }));
  }
  gridLines(x, s) { const { W, H, c } = this; x.strokeStyle = c.ink; x.globalAlpha = .13; x.lineWidth = .7; x.beginPath(); for (let X = W / 2 % s; X < W; X += s) { x.moveTo(X, 0); x.lineTo(X, H); } for (let Y = H / 2 % s; Y < H; Y += s) { x.moveTo(0, Y); x.lineTo(W, Y); } x.stroke(); x.globalAlpha = 1; }
  seaScene() {
    const { W, H, c } = this, n = noise(this.seed * 5 + 1), g = 4, gw = Math.ceil(W / g) + 1, gh = Math.ceil(H / g) + 1, F = new Float32Array(gw * gh), isl = [[.5, .2, .05], [.47, .57, .042], [.545, .84, .052], [.545, .4, .02], [.44, .86, .018]], m = Math.min(W, H * 1.3) / g;
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const u = x / gw, v = y / gh; let h = Math.max((.085 - u) * 5, (u - .915) * 5); for (const [a, b, r] of isl) h = Math.max(h, 1 - Math.hypot((u - a) * gw, (v - b) * gh) / (r * m * 1.5)); F[y * gw + x] = h + .32 * n(x * .06, y * .06); }
    const S = { kind: 'sea' }; S.base = this.layer(x => {
      x.fillStyle = c.water; x.fillRect(0, 0, W, H); x.strokeStyle = c.waterl; for (const l of [-3.2, -2.4, -1.7, -1.1, -.6, -.2]) { x.beginPath(); x.lineWidth = .7; contour(F, gw, gh, l, x, g); x.stroke(); }
      for (let y = 0; y < gh; y++) for (let i = 0; i < gw; i++) if (F[y * gw + i] > .12) { x.fillStyle = i / gw < .2 ? c.as : i / gw > .8 ? c.bs : c.land; x.fillRect(i * g - 1, y * g - 1, g + 1, g + 1); }
      x.strokeStyle = c.ink; x.lineWidth = 1.2; x.beginPath(); contour(F, gw, gh, .12, x, g); x.stroke(); x.strokeStyle = c.contour; x.lineWidth = .7; for (const l of [.4, .7]) { x.beginPath(); contour(F, gw, gh, l, x, g); x.stroke(); }
    }); return S;
  }

  // ---------- strikes and flights, planned once so that a replay looks the same ----------
  plan(S) {
    const T = this.war.trace, n = T.length, u = this.beat, K = S.per = this.W > 560 ? 44 : 28, sea = S.kind === 'sea'; S.marks = { a: [], b: [] }; S.arcs = []; S.crash = [];
    if (S.kind === 'real') { const p = q => [clamp(q[0], 24, this.W - 24), clamp(q[1], 30, this.H - 46)]; S.air = { [S.at]: p(S.homeA), [S.de]: p(S.homeD) }; if (S.I.r.type !== 'land' && S.I.r.navy > .02) S.air[S.at] = null; } else S.air = { a: [this.W * .05 + 14, this.H * .5], b: [this.W * .95 - 14, this.H * .5] };
    for (const v of ['a', 'b']) {
      const q = this.row(v), s = v === 'a' ? 'b' : 'a', e = this.row(s); let c = 0;
      if (sea) { T.forEach((t, i) => { const p = s === 'a' ? t.sx / t.sx0 : t.sy / t.sy0, k = Math.round(1 + 2 * p); for (let j = 0; j < k; j++) { const at = i + hash(i, j, s === 'a' ? 5 : 9); S.arcs.push({ s, t0: at, t1: at + 1.1, a: hash(i, j + 7, 3), b: hash(i, j + 17, 4), hit: hash(i, j, 77) < .45 }); } }); continue; }
      for (let i = 0; i < n; i++) { const now = T[i][q].blows * K, was = i ? T[i - 1][q].blows * K : 0; while (c + .5 <= now && c < 180) { const at = i + clamp((c + .5 - was) / Math.max(1e-6, now - was), 0, 1), p = this.aim(S, v, c); if (p) { S.marks[v].push({ w: at, x: p[0], y: p[1], r: (5.5 + 4.5 * hash(c, 3, 8)) * (S.wide ? .55 : this.z), j: c }); S.arcs.push({ s, t0: at - 1.3 * u, t1: at, to: p, a: hash(c, 21, 3), b: hash(c, 22, 4), hit: true }); } c++; } }
      for (let i = 0; i < n; i += u) { const r = T[Math.min(n - 1, Math.floor(i))][e], lost = Math.max(0, (r.use || 0) - (r.hit || 0)), k = Math.min(2, Math.round(Math.log2(1 + lost / 6))); for (let j = 0; j < k; j++) { const h = 500 + Math.round(i / u) * 5 + j, p = this.aim(S, v, h); if (p) S.arcs.push({ s, t0: i + hash(h, 1, 3) * u, t1: i + (hash(h, 1, 3) + 1.2) * u, to: p, a: hash(h, 21, 3), b: hash(h, 22, 4), hit: false }); } }
    }
    for (const s of ['a', 'b']) { let was = this.n(s, 'air', 0); for (let i = 1; i <= n; i++) { const now = this.n(s, 'air', i); for (let k = Math.floor(was - .5); k >= 0 && k + .5 > now; k--) S.crash.push({ s, t: i - hash(i, k, 6), h: i * 7 + k }); if (now < was) was = now; } }
  }
  /** A place that a strike hits: mostly near towns, some of it behind the front. Null when that side has no land in view. */
  aim(S, v, j) {
    const { W, H } = this, r = k => hash(j, k, v === 'a' ? 41 : 43); if (S.kind === 'land') { const d = .1 + .36 * r(1), y = H * (.08 + .84 * r(2)); return [v === 'a' ? W * (.5 - d) - 10 : W * (.5 + d) + 10, y]; }
    const m = v === S.de ? S.md : S.ma, g = S.g, ok = (x, y) => x > 6 && y > 6 && x < W - 6 && y < H - 6 && m[(y / g | 0) * S.gw + (x / g | 0)], town = S.town[v];
    for (let i = 0; i < 9; i++) { let x, y; const p = r(10 + i * 4), a = r(11 + i * 4) * TAU, d = Math.sqrt(r(12 + i * 4)); if (town.length && p < .62) { const q = town[Math.floor(r(13 + i * 4) * town.length)]; x = q[0] + Math.cos(a) * d * (S.wide ? 14 : 34 * this.z); y = q[1] + Math.sin(a) * d * (S.wide ? 10 : 30 * this.z); } else if (S.axes && p < .8) { const q = S.axes[Math.floor(r(13 + i * 4) * S.axes.length)]; x = q.a[0] * g + Math.cos(a) * d * 95 * this.z; y = q.a[1] * g + Math.sin(a) * d * 95 * this.z; } else { x = 8 + r(11 + i * 4) * (W - 16); y = 8 + r(12 + i * 4) * (H - 16); } if (ok(x, y)) return [x, y]; }
    if (v === S.de && S.targets.length) { const i = S.targets[Math.floor(r(3) * S.targets.length)]; return [(i % S.gw + .5) * g, ((i / S.gw | 0) + .5) * g]; } return null;
  }

  // ---------- one frame ----------
  /** week: the point in time. show: a key moment to look at closely { kind, side, tick (seconds), label, share }. Without it the whole map is in view. */
  render(week, show = null) {
    if (!this.war) return; if (this.size()) this.load(this.war);
    const { ctx, W, H, dpr } = this, T = this.war.trace, n = T.length, t = clamp(week, 0, n), i = Math.min(n - 1, Math.floor(t)), f = t >= n ? 1 : t - i, now = T[i], before = T[i - 1]; let x = lerp(before ? before.x || 0 : 0, now.x || 0, ease(f)); this.week = week;
    const landed = now.landed || now.thrown, gone = landed && now.soil === 'a' && this.back > 0, S = gone ? this.scenes[this.back] : this.scenes[1] && landed && this.back !== 1 ? this.scenes[1] : this.scenes[0]; if (gone) x = Math.abs(x);
    const last = this.last, jump = !last || last.S !== S || t < last.t - .001 || t - last.t > 1.5 * this.beat; this.last = { S, t };
    // the camera moves in on a key moment and out again afterwards
    const cam = this.cam ||= { k: 1, x: W / 2, y: H / 2 }, aim = show && this.spot(S, show), K = aim && !(S.port && show.kind === 'sea') ? S.wide ? 1.3 : S.kind === 'sea' ? 1.25 : 1.5 : 1; if (last?.S !== S) { cam.k = 1; cam.x = W / 2; cam.y = H / 2; }
    if (show?.calm) { cam.k = K; if (aim) [cam.x, cam.y] = aim; } else { cam.k += (K - cam.k) * .09; if (Math.abs(cam.k - K) < .003) cam.k = K; if (aim) { const near = cam.k < 1.04 ? 1 : .12; cam.x += (aim[0] - cam.x) * near; cam.y += (aim[1] - cam.y) * near; } }
    const k = cam.k, cx = clamp(cam.x, W / 2 / k, W - W / 2 / k), cy = clamp(cam.y, H / 2 / k, H - H / 2 / k); this.eye = { k, x: W / 2 - cx * k, y: H / 2 - cy * k };
    ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * this.eye.x, dpr * this.eye.y); ctx.globalAlpha = 1; ctx.drawImage(S.base, 0, 0, W, H);
    if (S.kind === 'land') this.drawLand(S, x, t, jump); else if (S.kind === 'sea') this.drawSea(S, t); else this.drawReal(S, x, now, t, landed, jump);
    if (S.locks) this.closedPorts(S, i, f, show); this.labels(S, x, Math.max(0, Math.ceil(t) - 1)); if (show) this.effects(S, x, t, show); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); if (S.port) this.harbour(S, t); this.drawScale(S, k);
  }
  /** Draws a ship. `probe` collects the places in tests. */
  vessel(X, Y, side, alive, z) { this.probe?.push([X, Y]); ship(this.ctx, this.c, X, Y, side, alive, z); }
  /** The place on the map where a key moment happens. */
  spot(S, { kind, side, id }) {
    const mark = id && S.goals?.[id]; if (mark && (kind === 'battle' || kind === 'fell')) return [mark.x, mark.y];
    const o = side === 'a' ? 'b' : 'a', cap = v => { const q = S.caps.find(p => p.side === v && !p.far); return q && [q.x, q.y]; }, front = () => { const q = (S.cols || []).filter(Boolean); return q.length ? [q.reduce((t, p) => t + p.x, 0) / q.length, q.reduce((t, p) => t + p.y, 0) / q.length] : S.hit || [this.W / 2, this.H / 2]; }, mid = [this.W / 2, this.H / 2];
    if (S.kind === 'sea') return mid; if (mark && kind === 'goal') { const f = front(); return [(mark.x + f[0]) / 2, (mark.y + f[1]) / 2]; } if (kind === 'cap') return cap(o) || front(); if (kind === 'land' || kind === 'thrown') return S.hit || front(); if (kind === 'sea') return S.ships || S.hit || front();
    if (kind === 'shut') { const q = (S.locks || []).filter(p => p.v === o); return q.length ? [q.reduce((t, p) => t + p.x, 0) / q.length, q.reduce((t, p) => t + p.y, 0) / q.length] : cap(o) || front(); }
    if (kind === 'trade') return cap(side) || S.tag?.[side] && [S.tag[side].x, S.tag[side].y] || mid; if (kind === 'strike' || kind === 'air') return S.wide || S.kind === 'land' ? null : cap(o) ? [(cap(o)[0] + front()[0]) / 2, (cap(o)[1] + front()[1]) / 2] : front(); return S.wide ? S.hit || mid : front();
  }
  /** Moving signs for a key moment: who does what to whom. side: the side that acts, or the side that is in trouble. */
  effects(S, x, t, show) {
    const { ctx, c, W, H, eye } = this, seen = [-eye.x / eye.k, -eye.y / eye.k, (W - eye.x) / eye.k, (H - eye.y) / eye.k], near = (l, t, r, b) => [(l - eye.x) / eye.k, (t - eye.y) / eye.k, (r - eye.x) / eye.k, (b - eye.y) / eye.k], ruler = this.scaleAt(S, eye.k), { kind, tick: s = 0, side: v = 'a', label, share = .5 } = show, o = v === 'a' ? 'b' : 'a', col = c[v], z = this.z, base = q => S.air?.[q] || S.ships || S.from || [q === 'a' ? 20 : W - 20, H / 2], grow = ease(clamp(s / 1.3, 0, 1)), all = (S.cols || []).filter(Boolean), step = Math.max(1, Math.ceil(all.length / 5)), cols = all.filter((_, i) => i % step === (step >> 1) || all.length < 4), spot = this.spot(S, show) || [W / 2, H / 2]; seen.avoid = [S.port && near(S.port.x, S.port.y, S.port.x + S.port.w, S.port.y + S.port.h), ruler && near(ruler.x - 2, ruler.y - 22, ruler.x + Math.max(ruler.w, 46), ruler.y + 6)].filter(Boolean);
    const sign = q => S.kind === 'land' ? (q === 'a' ? 1 : -1) : q === S.at ? 1 : -1, guns = (n, q, k = 1) => { for (let i = 0; i < n; i++) { const p = all[Math.floor(chance(i, 3) * all.length)]; if (!p) return; const at = s * 1.3 + chance(i, 5) * 1.6, u = at % 1.6 / .34, r = Math.floor(at / 1.6), d = -sign(q) * (12 + 22 * chance(i * 7 + r, 9)) * z, w = (chance(i * 5 + r, 11) - .5) * 40 * z; flash(ctx, p.x + p.ux * d - p.uy * w, p.y + p.uy * d + p.ux * w, (6 + 5 * chance(i + r, 13)) * z * k, u); } };
    const salvo = (q, n, hitShare, shift = 0) => { const to = q === 'a' ? 'b' : 'a', b = base(q); for (let i = 0; i < n; i++) { const at = s - shift - i * .34, P = 3.4, r = Math.floor(at / P), u = at < 0 ? -1 : (at % P) / 1.25, target = this.aim(S, to, 5000 + (i + r * n) % 40); if (!target || u < 0) continue; const from = [b[0] + (chance(i, 21) - .5) * 40, b[1] + (chance(i, 22) - .5) * 30], hit = chance(i + r * n, 31) < hitShare, stop = hit ? 1 : .72; if (u < 1) missile(ctx, c, from, target, c[q], u, stop); else if (u < 2.2) { if (hit) burn(ctx, c, target[0], target[1], 8 * z, u - 1, 1, i); else { const e = arcAt(from, target, stop); cross(ctx, c, e[0], e[1], clamp(2 - u, 0, 1), 5); } } } };
    const flight = (q, n, fall) => { const to = q === 'a' ? 'b' : 'a', b = base(q); for (let i = 0; i < n; i++) { const P = 3.6, at = s - i * .5, u = at < 0 ? -1 : (at % P) / 2.7; if (u < 0 || u > 1) continue; const target = this.aim(S, to, 6000 + i * 3) || spot, h = 24 * (i % 2 ? 1 : -1), dx = target[0] - b[0], dy = target[1] - b[1], L = Math.hypot(dx, dy) || 1, p = k => { const m = Math.sin(k * Math.PI), a = Math.sin(k * Math.PI / 2); return [b[0] + dx * m - dy / L * h * (a * 2 - 1), b[1] + dy * m + dx / L * h * (a * 2 - 1)]; }, A = p(u), B = p(Math.min(1, u + .02)); plane(ctx, c, A[0], A[1], Math.atan2(B[1] - A[1], B[0] - A[0]), q, fall ? 1 - clamp((u - .45) * 3, 0, 1) : 1, 1.15 * z); if (fall && u > .45 && u < .8) flash(ctx, A[0], A[1], 12 * z, (u - .45) / .35); } };
    const lanes = () => { // up to three places along the front, far enough apart for arrows
      if (!all.length) return []; let ux = all.reduce((t, p) => t + p.ux, 0), uy = all.reduce((t, p) => t + p.uy, 0); const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l; const mid = all.reduce((t, p) => t + (-p.x * uy + p.y * ux), 0) / all.length, row = all.map(p => [-p.x * uy + p.y * ux - mid, p]).sort((p, q) => Math.abs(p[0]) - Math.abs(q[0])), got = []; for (const [d, p] of row) if (got.length < 3 && got.every(q => Math.abs(q[0] - d) > 40 * z)) got.push([d, p]); return got.map(([, p]) => { const X = ux * .75 + p.ux * .25, Y = uy * .75 + p.uy * .25, m = Math.hypot(X, Y) || 1; return { x: p.x, y: p.y, ux: X / m, uy: Y / m }; });
    };
    const push = (q, len = 40) => { for (const p of lanes()) { const k = sign(q) * z, a = [p.x - p.ux * k * len * .5, p.y - p.uy * k * len * .5], b = [p.x + p.ux * k * len * .9, p.y + p.uy * k * len * .9], breath = 1 + .07 * Math.sin(s * 3 + p.x); arrow(ctx, c, a, [lerp(a[0], b[0], breath), lerp(a[1], b[1], breath)], c[q], grow, 10 * z, .06); } }, tag = (X, Y, q = v) => { if (label && s > .8) plate(ctx, c, X, Y, label, c[q], seen); };
    const mark = show.id && S.goals?.[show.id], fire = (n, X, Y, r) => { for (let i = 0; i < n; i++) { const at = s * 1.4 + chance(i, 61) * 1.6, u = at % 1.6 / .36, q = Math.floor(at / 1.6), a = chance(i * 3 + q, 62) * TAU, d = r * Math.sqrt(chance(i * 7 + q, 63)); flash(ctx, X + Math.cos(a) * d, Y + Math.sin(a) * d * .8, (7 + 6 * chance(i + q, 64)) * z, u); } };
    if (kind === 'goal' && mark) { // the main attack on its way to a city
      const tip = all.length ? all.reduce((m, p) => Math.hypot(p.x - mark.x, p.y - mark.y) < Math.hypot(m.x - mark.x, m.y - mark.y) ? p : m) : null, dx = tip ? mark.x - tip.x : 1, dy = tip ? mark.y - tip.y : 0, L = Math.hypot(dx, dy) || 1, far = Math.max(L, 40), A = tip ? [tip.x - dx / L * 44 * z, tip.y - dy / L * 44 * z] : base(v), B = show.stuck && tip && L > 34 ? [tip.x + dx / L * Math.min(L - 12, 26), tip.y + dy / L * Math.min(L - 12, 26)] : [mark.x - dx / far * 13, mark.y - dy / far * 13]; if (tip) fire(9, tip.x + dx / L * 14, tip.y + dy / L * 14, 34 * z); arrow(ctx, c, A, B, col, grow, 13 * z, .1); pulse(ctx, mark.x, mark.y, col, (s / 2) % 1, 28); tag(mark.x, mark.y + (dy > 0 ? 34 : -30) * z);
    } else if ((kind === 'battle' || kind === 'fell') && mark) { fire(kind === 'fell' ? 7 : 16, mark.x, mark.y, 36 * z); pulse(ctx, mark.x, mark.y, col, (s / 1.8) % 1, 36); tag(mark.x, mark.y - 32 * z); }
    else if (kind === 'strike') { salvo(v, 5, share); if (show.both) salvo(o, 4, show.other ?? .4, 1.5); } else if (kind === 'air') { flight(v, 4); flight(o, 2, true); tag(...(this.spot(S, { kind: 'strike', side: v }) || [W / 2, 40])); }
    else if (kind === 'push' || kind === 'cross') { guns(9, o); push(v, 46); const p = cols[cols.length >> 1]; if (p) tag(p.x + p.ux * sign(v) * 70 * z, p.y + p.uy * sign(v) * 70 * z - 16); }
    else if (kind === 'hold') { guns(8, v); guns(8, o); const p = cols[cols.length >> 1]; if (p && label && s > .8) plate(ctx, c, p.x, p.y - 34 * z, label, c.ink, seen); } else if (kind === 'near') { guns(16, v, 1.25); push(o, 24); const p = cols[cols.length >> 1]; if (p) tag(p.x - p.ux * sign(v) * 60 * z, p.y - p.uy * sign(v) * 60 * z - 14); }
    else if (kind === 'dry') { guns(14, v, 1.1); const p = cols[cols.length >> 1]; if (p) tag(p.x - p.ux * sign(v) * 56 * z, p.y - p.uy * sign(v) * 56 * z - 14); }
    else if (kind === 'land' || kind === 'thrown') { const a = S.ships || S.from || base(v), b = S.hit || spot, back = kind === 'thrown'; pulse(ctx, b[0], b[1], col, (s / 2) % 1); for (let i = 0; i < 6; i++) { const u = ((s * .32 + i / 6) % 1), k = back ? 1 - u : u, w = (i % 3 - 1) * 15 * z, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = S.lane ? along(S.lane, lerp(Math.max(0, 1 - 130 / S.lane.total), 1, k)) : [lerp(a[0], b[0], k) - (b[1] - a[1]) / L * w, lerp(a[1], b[1], k) + (b[0] - a[0]) / L * w]; this.vessel(q[0], q[1], back ? o : v, Math.min(1, 5 * u, 5 * (1 - u)), .62 * z); } arrow(ctx, c, back ? b : a, back ? a : b, back ? c[v] : col, grow, 13 * z, .14); for (let i = 0; i < 6; i++) flash(ctx, b[0] + (chance(i, 41) - .5) * 60 * z, b[1] + (chance(i, 42) - .5) * 46 * z, 9 * z, ((s * 1.2 + chance(i, 43)) % 1) / .45); tag(b[0], b[1] - 34 * z); }
    else if (kind === 'sea') { const P = S.kind === 'sea' ? S.at(1, 'a') : S.ships || spot, Q = S.kind === 'sea' ? S.at(1, 'b') : S.foe || S.hit || spot; for (let i = 0; i < 6; i++) { const from = i % 2 ? Q : P, to = i % 2 ? P : Q, u = ((s * .55 + i * .31) % 1.6), e = [to[0] + (chance(i, 51) - .5) * 50, to[1] + (chance(i, 52) - .5) * 60], b = [from[0] + (chance(i, 53) - .5) * 40, from[1] + (chance(i, 54) - .5) * 60]; missile(ctx, c, b, e, c[(i % 2 ? 1 : 0) === (S.kind === 'sea' ? 0 : S.at === 'a' ? 0 : 1) ? 'a' : 'b'], u); flash(ctx, e[0], e[1], 15 * z, (u - 1) / .4); } tag(spot[0], spot[1] - 44 * z); }
    else if (kind === 'cap') { pulse(ctx, spot[0], spot[1], col, (s / 1.8) % 1, 40); const p = cols.length && cols.reduce((m, q) => Math.hypot(q.x - spot[0], q.y - spot[1]) < Math.hypot(m.x - spot[0], m.y - spot[1]) ? q : m); if (p) guns(8, o); tag(spot[0], spot[1] - 34 * z); }
    else if (kind === 'shut' || kind === 'trade') { const own = kind === 'trade' ? v : o, goal = kind === 'trade' ? spot : S.locks?.find(q => q.v === own) || { x: spot[0], y: spot[1] }, G = Array.isArray(goal) ? goal : [goal.x, goal.y]; for (let i = 0; i < 4; i++) { const a = kind === 'trade' ? i * TAU / 4 + .6 : (goal.a ?? 0) + (i - 1.5) * .45, far = [G[0] + Math.cos(a) * 120, G[1] + Math.sin(a) * 100], u = (s * .4 + i / 4) % 1, k = u < .5 ? u * 1.5 : 1.5 - u * 1.5, X = lerp(far[0], G[0], k * .86), Y = lerp(far[1], G[1], k * .86); if (kind === 'shut' && S.open && !((S.open[(Y / S.g | 0) * S.gw + (X / S.g | 0)] ?? 0) * S.g >= 6)) continue; // merchant ships turn back on open water; goods that nobody sells any more are boxes
      ctx.save(); ctx.globalAlpha = Math.min(1, 6 * u, 6 * (1 - u)); if (kind === 'shut') ship(ctx, { ...c, a: c.soft, b: c.soft }, X, Y, u < .5 ? (Math.cos(a) < 0 ? 'a' : 'b') : Math.cos(a) < 0 ? 'b' : 'a', 1, .7 * z); else crate(ctx, c, X, Y, c.soft, z); if (u > .44 && u < .62) cross(ctx, c, X, Y, 1, 7); ctx.restore(); } pulse(ctx, G[0], G[1], c[kind === 'trade' ? o : v], (s / 2.4) % 1, 30); tag(G[0], G[1] - 32 * z, kind === 'trade' ? own : v); }
    else if (label) { const p = cols[cols.length >> 1]; tag(p ? p.x : W / 2, (p ? p.y : H / 2) - 34 * z); }
  }
  /** Places at sea in front of a coast that the other fleet has closed. */
  gates(S) {
    const T = this.war.trace, { gw, gh, g } = S, land = new Uint8Array(gw * gh); S.locks = null; const shut = v => Math.max(0, ...T.map(t => t.shut ? t.shut[this.row(v) === 'a' ? 0 : 1] : 0)); const list = ['a', 'b'].filter(v => shut(v) > .2); if (!list.length) return;
    const d = S.sheet; for (let i = 0; i < land.length; i++) land[i] = S.md[i] || S.ma[i] || d[i] ? 1 : 0; const out = [], box = [...S.caps.map(q => q.far ? [q.x - q.w / 2 - 20, q.y - 16, q.w + 40, 30] : [q.lx - 4, q.ly - 16, 90, 22]), ...Object.values(S.tag).map(q => [q.x - 45, q.y - 18, 90, 40]), ...(S.sea ? Object.values(S.sea).flatMap(q => q.slots.map(([X, Y]) => [X - 12, Y - 8, 24, 16])) : []), ...(S.port ? [[S.port.x, S.port.y, S.port.w, S.port.h]] : [])];
    for (const v of list) {
      const m = v === S.de ? S.md : S.ma, ring = S.wide ? [2, 5] : [Math.round(13 / g), Math.round(24 / g)], cand = []; if (!m.some(q => q)) continue;
      for (let y = 4; y < gh - 6; y += 2) for (let x = 4; x < gw - 4; x += 2) { if (land[y * gw + x]) continue; let near = Infinity, any = Infinity, ax = 0, ay = 0; for (let b = -ring[1]; b <= ring[1]; b++) for (let a = -ring[1]; a <= ring[1]; a++) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= gw || Y >= gh) continue; const i = Y * gw + X; if (!land[i]) continue; const q = Math.hypot(a, b); if (q < any) any = q; if (m[i] && q < near) { near = q; ax = a; ay = b; } } if (near > ring[1] || any < ring[0]) continue; const X = (x + .5) * g, Y = (y + .5) * g; if (X < 14 || Y < 14 || X > this.W - 14 || Y > this.H - 30 || box.some(q => X > q[0] - 9 && X < q[0] + q[2] + 9 && Y > q[1] - 9 && Y < q[1] + q[3] + 9)) continue; cand.push({ x: X, y: Y, a: Math.atan2(-ay, -ax) }); }
      if (!cand.length) continue; const home = S.wide ? (v === S.de ? S.homeD : S.homeA) : v === S.de && S.I.r.type !== 'land' ? S.hit : v === S.de ? S.homeD : S.homeA, got = [cand.reduce((p, q) => Math.hypot(q.x - home[0], q.y - home[1]) < Math.hypot(p.x - home[0], p.y - home[1]) ? q : p)]; while (got.length < (S.wide ? 2 : 4)) { let best = 0, at = null; for (const q of cand) { const w = Math.min(...got.map(p => Math.hypot(p.x - q.x, p.y - q.y))), e = Math.min(w, 130) - .22 * Math.hypot(q.x - home[0], q.y - home[1]); if (w > 46 * this.z && e > best) { best = e; at = q; } } if (!at) break; got.push(at); }
      out.push(...got.map((q, i) => ({ ...q, v, i })));
    }
    S.locks = out.length ? out : null;
  }
  /** The more trade the other fleet stops, the more of the signs are shown. */
  closedPorts(S, i, f) {
    const T = this.war.trace, val = v => { const q = this.row(v) === 'a' ? 0 : 1, g = k => T[k]?.shut?.[q] || 0; return this.week <= 0 ? 0 : lerp(i ? g(i - 1) : 0, g(i), f); }; for (const q of S.locks) { const n = S.locks.filter(p => p.v === q.v).length, on = clamp((val(q.v) - .12) * 2.2 * n - q.i, 0, 1); if (on > .05) lock(this.ctx, this.c, q.x, q.y, q.v === 'a' ? 'b' : 'a', on, (S.wide ? .8 : 1) * this.z); }
  }
  drawLand(S, x, t, jump) {
    const { ctx, W, H, c } = this, y0 = H * (.3 + .4 * hash(this.seed, x < 0 ? 2 : 1, 77)), fl = flank(x, S.D), deep = y => x * (fl + (1 - fl) * Math.exp(-(((y - y0) / (H * .19)) ** 2))), X = y => W / 2 + (deep(y) + S.n(y * .016, 3) * 14 + S.n(y * .05, t / this.beat * .12) * 4) * S.pk, line = () => { for (let y = -4; y <= H + 4; y += 6) y < 0 ? ctx.moveTo(X(y), y) : ctx.lineTo(X(y), y); };
    ctx.globalAlpha = .13; ctx.fillStyle = c.a; ctx.beginPath(); line(); ctx.lineTo(0, H + 4); ctx.lineTo(0, -4); ctx.fill(); ctx.fillStyle = c.b; ctx.beginPath(); line(); ctx.lineTo(W, H + 4); ctx.lineTo(W, -4); ctx.fill(); ctx.globalAlpha = 1; this.scars(S, t); frontLine(ctx, c, line);
    const K = clamp(Math.round(this.most / 2.4), 3, Math.floor((H - 70) / (24 * this.z))), cols = Array.from({ length: K }, (_, k) => { const y1 = 40 + (H - 84) * (k + .5) / K, y = lerp(y1, clamp(y0 + (k - (K - 1) / 2) * 25 * this.z, 30, H - 34), .5 * Math.min(1, Math.abs(x) / 15)); return { x: X(y), y, ux: 1, uy: 0 }; }); S.X = X; S.cols = cols;
    this.troops(S, cols, 'a', -1, t, jump, [-20, H / 2]); this.troops(S, cols, 'b', 1, t, jump, [W + 20, H / 2]); this.settle(S, jump); const v = x > 0 ? 1 : -1, cap = S.caps.find(q => q.side === (x > 0 ? 'b' : 'a')); if (Math.abs(x) > 4 && cap && Math.abs(cap.x - X(y0)) > 96) this.way([X(y0) + v * 46 * this.z, lerp(y0, cap.y, .35)], [cap.x - v * 20, cap.y], c[x > 0 ? 'a' : 'b']); this.missiles(S, t); this.planes(S, t);
  }
  drawSea(S, t) {
    const { W, H, ctx, c } = this, most = { a: Math.max(1, Math.ceil(this.n('a', 'sea', 0))), b: Math.max(1, Math.ceil(this.n('b', 'sea', 0))) }, b = t / this.beat; S.at = (k, s) => { const L = s === 'a', rows = Math.max(3, Math.ceil(most[s] / 3)), row = k % rows, col = k / rows | 0, adv = Math.min(1, t / 3) * W * .045; return [(L ? W * (.33 - col * .068) + adv : W * (.67 + col * .068) - adv) + (row % 2 ? 9 : 0), H * (.17 + .66 * (row + .5) / rows) + col * 9 + Math.sin(b * 1.6 + k * 2) * 2.2]; };
    this.missiles(S, t); for (const s of ['a', 'b']) for (let k = 0; k < most[s]; k++) { const [X, Y] = S.at(k, s); this.vessel(X, Y, s, clamp(this.n(s, 'sea', t) - k, 0, 1), this.W > 560 ? 1.15 : .95); } this.planes(S, t);
  }
  drawReal(S, x, now, t, landed, jump) {
    const { ctx, c, W, H } = this, I = S.I, at = S.at, de = S.de, sea = I.r.type !== 'land', on = !S.wide && (!sea || landed);
    const back = x < 0 && !sea; if (S.F) this.field(S, t, sea ? Math.max(0, x) : x); S.ashore = sea && landed && x * S.pxkm > 30 * this.z; if (on && S.F && (x > 0 || back)) {
      if (!S.ov) { S.ov = document.createElement('canvas'); S.ov.width = S.gw; S.ov.height = S.gh; S.ox = S.ov.getContext('2d'); S.im = S.ox.createImageData(S.gw, S.gh); const z = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); S.rgb = [at, de].map(q => { z.fillStyle = c[q]; z.fillRect(0, 0, 1, 1); return z.getImageData(0, 0, 1, 1).data; }); }
      const d = S.im.data, F = S.G, k = S.pxkm / S.g, col = S.rgb[back ? 1 : 0]; for (let i = 0; i < F.length; i++) { d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = (back ? S.ma[i] && F[i] < Infinity ? clamp(F[i] * k + .5, 0, 1) : 0 : clamp(-F[i] * k + .5, 0, 1)) * 118; } S.ox.putImageData(S.im, 0, 0);
      ctx.save(); S.clip(ctx, back); ctx.imageSmoothingEnabled = true; ctx.drawImage(S.ov, 0, 0, S.gw * S.g, S.gh * S.g); ctx.restore();
    }
    this.scars(S, t); if (on && S.F) frontLine(ctx, c, () => contour(S.G, S.gw, S.gh, sea ? Math.max(0, 1.5 * S.g / S.pxkm - x) : 0, ctx, S.g)); if (sea && (I.r.navy > .02 || !S.wide)) this.fleet(S, now, t);
    if (!S.wide && S.axes) { const cols = this.columns(S); if (on) this.troops(S, cols, at, -1, t, jump, sea ? S.ships || S.from : S.homeA); this.troops(S, cols, de, 1, t, jump, S.homeD); this.settle(S, jump); } if (!sea) { this.fleets(S, t); this.goal(S, t); } this.missiles(S, t); this.planes(S, t);
  }
  /** How many pixels a place lies behind the front, on land that this side holds. Below 0 when it does not hold the place. */
  held(S, s, X, Y) {
    const i = (Y / S.g | 0) * S.gw + (X / S.g | 0), x = 0, F = S.G[i] * S.pxkm, by = s === S.at;
    if (S.B) { if (!S.ma[i] && !S.md[i]) return -1; const f = F < Infinity ? F : S.ma[i] ? -900 : 900; return by ? x - f : f - x; }
    return by ? S.md[i] && F < Infinity ? -F : -1 : S.md[i] ? (F < Infinity ? F - x : 900) : -1;
  }
  /** Moves each symbol towards its place in the rows behind the front. New symbols walk up from the rear, lost ones fade. */
  /** True on islands that are too small for an army. Land units never stand there, unless the war itself is fought on such an island. */
  islet(S, X, Y) {
    const { gw, gh, g, md, ma } = S; if (!S.isle) {
      const n = gw * gh, id = new Int32Array(n), size = [0], stack = []; for (let i = 0; i < n; i++) if (!id[i] && (md[i] || ma[i])) { const k = size.length; size.push(0); id[i] = k; stack.push(i); while (stack.length) { const j = stack.pop(), x = j % gw; size[k]++; for (const q of [x > 0 ? j - 1 : -1, x < gw - 1 ? j + 1 : -1, j - gw, j + gw]) if (q >= 0 && q < n && !id[q] && (md[q] || ma[q])) { id[q] = k; stack.push(q); } } }
      const least = Math.min(3600 * this.z * this.z / (g * g), .5 * Math.max(...size)); S.isle = id.map(k => k && size[k] < least ? 1 : 0);
    }
    return S.isle[clamp(Y / g | 0, 0, gh - 1) * gw + clamp(X / g | 0, 0, gw - 1)] === 1;
  }
  troops(S, cols, s, sign, t, jump, rear) {
    const { z, W, H } = this, list = (S.sym ||= {})[s] ||= this.slots[s].map(q => ({ ...q, on: false, x: 0, y: 0 })), mid = (cols.length - 1) / 2, use = cols.map((q, k) => [q, k]).filter(q => q[0]).sort((p, q) => Math.abs(p[1] - mid) - Math.abs(q[1] - mid)).map(q => q[0]), count = {}, firm = S.F && (s === S.de || S.B || S.ashore), set = [], lost = [], show = []; let j = 0;
    // on a short border the units behind the first ones stand side by side, so that they form a block and not a queue
    const L = use.length, wide = L < 4 && S.kind === 'real', order = []; if (wide) for (let r = 0; order.length < 40; r++) { const n = Math.min(5, L + 2 * r); for (let k = 0; k < n; k++) { const o = (k % 2 ? 1 : -1) * Math.ceil(k / 2) + (n % 2 ? 0 : .5); order.push(r === 0 ? [use[k], 0, 0] : [use[0], r, o]); } }
    const place = j => wide ? order[j] : [use[j % L], j / L | 0, 0];
    for (const u of list) {
      const a = clamp((count[u.k] ??= this.n(s, u.k, t)) - u.i, 0, 1); u.a = a > 0 ? .34 + .66 * a : 0; if (!a) { u.on = false; continue; } const [q, r, side] = place(j++), gap = lerp(20.5, 29, Math.abs(q.ux)) * z, d = sign * (lerp(14, 19, Math.abs(q.ux)) * z + r * gap), w = side * lerp(20.5, 29, Math.abs(q.uy)) * z, X = q.x + q.ux * d - q.uy * w, Y = q.y + q.uy * d + q.ux * w; show.push(u);
      if (!firm || this.held(S, s, X, Y) >= 5 && !(S.F && this.islet(S, X, Y))) { u.to = [X, Y]; set.push(u.to); } else lost.push([u, q, X, Y]);
    }
    if (lost.length) { // no room behind this part of the front: take the nearest free place on land that this side holds
      const w = 29 * z, h = 20.5 * z, free = (X, Y) => { for (const p of set) if (Math.abs(p[0] - X) < w && Math.abs(p[1] - Y) < h) return false; return true; }, cost = (X, Y, q) => { const b = this.held(S, s, X, Y); return b < 9 * z || S.F && this.islet(S, X, Y) ? Infinity : Math.min(b, 120) + .5 * Math.hypot(X - q.x, Y - q.y); };
      for (const [u, q, X0, Y0] of lost) {
        let best = Infinity, at = null; for (let Y = 16; Y < H - 16; Y += 7) for (let X = 20; X < W - 20; X += 9) { const c = cost(X, Y, q); if (c < best && free(X, Y)) { best = c; at = [X, Y]; } }
        if (u.spot) { const c = cost(...u.spot, q); if (c < best + 30 && free(...u.spot)) at = u.spot; } u.spot = at; u.to = at || [X0, Y0]; set.push(u.to);
      }
    }
    for (const u of show) { const [X, Y] = u.to; if (!u.on) { u.on = true; if (jump) { u.x = X; u.y = Y; } else { u.x = clamp(rear[0], 14, W - 14) + (hash(u.i, 5, 2) - .5) * 30; u.y = clamp(rear[1], 14, H - 24) + (hash(u.i, 6, 2) - .5) * 20; } } else if (jump) { u.x = X; u.y = Y; } else { u.x += (X - u.x) * .09; u.y += (Y - u.y) * .09; } }
  }
  /** Pushes overlapping symbols apart and draws them. */
  settle(S, jump) {
    const { ctx, c, W, H, z } = this, all = ['a', 'b'].flatMap(s => (S.sym?.[s] || []).filter(u => u.on).map(u => (u.s = s, u))), sw = 28 * z, sh = 19.5 * z, push = (u, a, b) => { if (S.F && (u.s === S.de || S.B || S.ashore) && this.held(S, u.s, u.x + a, u.y + b) < 0 && this.held(S, u.s, u.x, u.y) >= 0) return; u.x += a; u.y += b; };
    for (let k = 0; k < (jump ? 40 : 4); k++) { for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const p = all[i], q = all[j], dx = q.x - p.x, dy = q.y - p.y, ox = sw - Math.abs(dx), oy = sh - Math.abs(dy); if (ox <= 0 || oy <= 0) continue; if (ox / sw < oy / sh) { const m = ox * .27 * (dx < 0 ? -1 : 1); push(p, -m, 0); push(q, m, 0); } else { const m = oy * .27 * (dy < 0 ? -1 : 1); push(p, 0, -m); push(q, 0, m); } } for (const u of all) { u.x = clamp(u.x, 15 * z + 1, W - 15 * z - 1); u.y = clamp(u.y, 11, H - 12); } }
    for (const u of all) unit(ctx, c, u.x, u.y, u.s, u.k, u.a, z);
  }
  /** Damage that strikes have left. Repaired places fade to a faint trace. */
  scars(S, t) {
    const T = this.war.trace, i = Math.min(T.length - 1, Math.floor(t)), f = clamp(t - i, 0, 1), { ctx, c } = this; for (const s of ['a', 'b']) { const q = this.row(s), g = k => lerp(i ? T[i - 1][q][k] : 0, T[i][q][k], f), mended = (g('blows') - g('hurt')) * S.per; for (const m of S.marks[s]) if (t >= m.w) burn(ctx, c, m.x, m.y, m.r, (t - m.w) / (this.beat * 1.6), m.j < mended ? .2 : 1, m.j); }
  }
  missiles(S, t) {
    if (t <= 0) return; const { ctx, c } = this; for (const a of S.arcs) { // nothing flies before the war starts
      if (t < a.t0 || t > a.t1 + this.beat) continue; let from, to = a.to; if (S.kind === 'sea') { const o = a.s === 'a' ? 'b' : 'a', k = s => Math.max(1, Math.ceil(this.n(s, 'sea', t))); from = S.at(Math.floor(a.a * k(a.s)), a.s); to = S.at(Math.floor(a.b * k(o)), o); } else { const h = S.air[a.s] || S.ships || S.from; from = [h[0] + (a.a - .5) * 60, h[1] + (a.b - .5) * 44]; }
      const u = clamp((t - a.t0) / (a.t1 - a.t0), 0, 1), stop = a.hit ? 1 : .5 + .3 * a.b, L = Math.hypot(to[0] - from[0], to[1] - from[1]), lift = Math.min(70, L * .28), P = q => [lerp(from[0], to[0], q), lerp(from[1], to[1], q) - lift * 4 * q * (1 - q)], after = (t - a.t1) / this.beat;
      if (u < 1) { const q = Math.min(stop, u * stop * 1.02), tail = Math.max(0, q - .2); ctx.lineCap = 'round'; for (const [w, col, al] of [[3.6, c.paper, .7], [1.9, c[a.s], .95]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.globalAlpha = al; ctx.beginPath(); for (let k = 0; k <= 6; k++) { const [X, Y] = P(lerp(tail, q, k / 6)); k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); } ctx.globalAlpha = 1; } else if (!a.hit) { const [X, Y] = P(stop); cross(ctx, c, X, Y, clamp(1 - after, 0, 1), 4); } else if (S.kind === 'sea') burn(ctx, c, to[0], to[1], 8, clamp(after, 0, .99), 1 - clamp(after, 0, 1), 3);
    }
  }
  /** Aircraft fly loops between their base and a target. Their number follows the air force that is left. Before the war they patrol at home. */
  planes(S, t) {
    const { ctx, c, W, H } = this, T = this.war.trace, now = T[Math.min(T.length - 1, Math.floor(t))], b = t / this.beat, z = (S.wide ? .8 : .95) * (W > 560 ? 1 : .88), out = lerp(S.wide ? .1 : .36, 1, clamp(b / .8, 0, 1)); if (S.kind === 'sea' && !S.at) return;
    for (const s of ['a', 'b']) {
      const n = this.n(s, 'air', t), o = s === 'a' ? 'b' : 'a', base = S.air[s] || S.ships || S.from, sup = S.kind === 'sea' ? .3 : now[this.row(s)].sup, side = s === 'a' ? 3 : 8;
      for (let i = 0; i < Math.ceil(n); i++) {
        const ph = b / (4.6 + 2 * hash(i, 1, side)) + hash(i, 2, side), k = Math.floor(ph), f = Math.min(1, (ph - k) / .94), x0 = clamp(base[0] + (i % 3 - 1) * 15, 12, W - 12), y0 = clamp(base[1] + ((i / 3 | 0) - .5) * 15, 14, H - 22); let to;
        if (S.kind === 'sea') to = S.at(Math.floor(hash(i, k, side) * Math.max(1, Math.ceil(this.n(o, 'sea', t)))), o); else if (sup > .5 || !S.cols) to = this.aim(S, o, 900 + i * 31 + k * 7); else { const q = S.cols.filter(Boolean), p = q[Math.floor(hash(i, k, side) * q.length)]; to = p && [p.x + (hash(i, k, 71) - .5) * 60, p.y + (hash(i, k, 72) - .5) * 60]; } if (S.kind === 'land' && sup <= .5) { const y = H * (.12 + .76 * hash(i, k, side)); to = [S.X(y) + (s === 'a' ? 26 : -26), y]; } if (!to) to = [W / 2, H / 2];
        const w = TAU * f, dx = (to[0] - x0) * out, dy = (to[1] - y0) * out, L = Math.hypot(dx, dy) || 1, h = clamp(L * .12, 8, 26) * (hash(i, 4, side) < .5 ? -1 : 1), q = (1 - Math.cos(w)) / 2, v = Math.sin(w) * h, X = x0 + dx * q - dy / L * v, Y = y0 + dy * q + dx / L * v, ax = dx * Math.sin(w) / 2 - dy / L * Math.cos(w) * h, ay = dy * Math.sin(w) / 2 + dx / L * Math.cos(w) * h; plane(ctx, c, X, Y, Math.atan2(ay, ax), s, .4 + .6 * clamp(n - i, 0, 1), z);
      }
    }
    for (const q of S.crash) { const u = (t - q.t) / (this.beat * 1.8); if (u < 0 || u > 1 || S.kind === 'sea') continue; const p = this.aim(S, q.s === 'a' ? 'b' : 'a', 3000 + q.h); if (!p) continue; const Y = p[1] - 16 + 16 * u; ctx.strokeStyle = c.soft; ctx.lineCap = 'round'; ctx.lineWidth = 3; ctx.globalAlpha = .5 * (1 - u); ctx.beginPath(); ctx.moveTo(p[0] - 14, p[1] - 28); ctx.quadraticCurveTo(p[0] - 5, p[1] - 20, p[0], Y); ctx.stroke(); ctx.globalAlpha = 1; plane(ctx, c, p[0], Y, 1.1, q.s, 1 - u, z); cross(ctx, c, p[0], Y, 1 - u, 5); }
  }
  fleet(S, now, t) {
    const { ctx, c } = this, I = S.I, at = S.at, de = S.de, total = S.len ||= length(I.path); if (I.r.navy <= .02 && I.r.type === 'far') return;
    if (!S.trail && S.lane) S.trail = S.lane.line; if (!S.trail) { S.trail = []; const n = S.wide ? 90 : 60, far = S.wide ? total : Math.min(total, S.I.D * 3 + 400); for (let k = 0; k <= n; k++) { const q = S.P(before(I.path, far * (1 - k / n))); if (q) S.trail.push(q); } }
    ctx.setLineDash([5, 5]); ctx.strokeStyle = c.waterd; ctx.lineWidth = 1.4; ctx.beginPath(); S.trail.forEach(([X, Y], k) => { const p = S.trail[k - 1]; p && Math.hypot(X - p[0], Y - p[1]) < 120 ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke(); ctx.setLineDash([]);
    const { W, H } = this, go = ease(clamp(t / 4, 0, 1)), px = k => k / S.pxkm, view = Math.min(W, H) * .42, spot = km => S.P(before(I.path, clamp(km, 0, total))) || S.from, L = S.lane, end = d => along(L, 1 - Math.min(1, d / L.total));
    const P = L ? end(Math.min(L.total * .8, lerp(view, 92, go))) : spot(S.wide ? lerp(total * .9, Math.max(px(95), total * .1), go) : Math.min(total * .62, px(lerp(view, 92, go)))), Q = L ? end(Math.min(L.total * .3, 36)) : spot(px(S.wide ? 42 : 36)), an = Math.atan2(Q[1] - P[1], Q[0] - P[0]) || 0, ux = Math.cos(an), uy = Math.sin(an), z = S.wide ? .78 : this.z, taken = []; S.ships = P; S.foe = Q;
    for (const [s, M, d] of [[at, P, -1], [de, Q, 1]]) { // every ship looks for open water near its place in the line
      const n = this.n(s, 'sea', t), N = Math.ceil(this.n(s, 'sea', 0)), wide = Math.min(4, N); for (let k = 0; k < N; k++) { const o = (k % 4 - (Math.min(wide, N - (k / 4 | 0) * 4) - 1) / 2) * (15 + 13 * Math.abs(uy)) * z, b = (k / 4 | 0) * (15 + 13 * Math.abs(ux)) * z * d, plan = [M[0] - uy * o + ux * b, M[1] + ux * o + uy * b], q = !S.open ? plan : afloat(S, plan, S.room, taken, 24 * z, 12.5 * z, [W, H], S.wide ? 16 : 34) || afloat(S, plan, 1, taken, 15 * z, 9 * z, [W, H], 34); if (q) this.vessel(q[0], q[1], s, clamp(n - k, 0, 1), z); }
    }
  }
  /** Open water in a war across the sea, and the way of the attacking fleet around the coasts. */
  waters(S) { const { g, gw, gh, md, ma, sheet } = S; S.open = clearance(gw, gh, i => md[i] || ma[i] || sheet[i]); S.room = Math.max(1.2, (S.wide ? 4 : 7) * this.z / g); S.lane = S.wide ? null : lane(S, S.from, S.hit, S.room, 80); }
  /** Finds open water for the fleets in a war across a land border. Ships never stand on land. A fleet whose coast is not in view goes into a small window at the edge of the map. */
  anchor(S) {
    const { W, H, z } = this, { g, gw, gh, md, ma, sheet, boxes } = S, N = { a: Math.min(8, Math.ceil(this.n('a', 'sea', 0))), b: Math.min(8, Math.ceil(this.n('b', 'sea', 0))) }; S.sea = null; if (!N.a && !N.b) return;
    const spread = on => clearance(gw, gh, on);
    const land = S.open = spread(i => md[i] || ma[i] || sheet[i]), coast = { [S.de]: spread(i => md[i]), [S.at]: spread(i => ma[i]) }, sea = {}, taken = [];
    for (const s of ['a', 'b'].sort((p, q) => N[q] - N[p])) {
      if (!N[s]) continue; const o = s === 'a' ? 'b' : 'a'; let best = -1e9, mid = null; for (let y = 4; y < gh - 4; y += 2) for (let x = 4; x < gw - 4; x += 2) { const i = y * gw + x, X = (x + .5) * g, Y = (y + .5) * g, open = land[i] * g, own = coast[s][i] * g; if (open < 13 || own > 170 || X < 24 || X > W - 24 || Y < 18 || Y > H - 24 || (X < 120 && Y > H - 40)) continue; let v = Math.min(open, 26) - .3 * Math.max(0, own - 26) - .3 * Math.min(160, coast[o][i] * g) - .55 * clamp(own - coast[o][i] * g, 0, 60); if (boxes.some(q => X > q[0] - 16 && X < q[0] + q[2] + 16 && Y > q[1] - 12 && Y < q[1] + q[3] + 12)) v -= 30; if (sea[o]) v -= Math.max(0, Math.min(78 - Math.abs(X - sea[o].mid[0]), (52 - Math.abs(Y - sea[o].mid[1])) * 1.5)) * 1.2; if (v > best) { best = v; mid = [X, Y]; } }
      if (!mid) continue; const free = []; for (let y = 3; y < gh - 3; y++) for (let x = 3; x < gw - 3; x++) { const X = (x + .5) * g, Y = (y + .5) * g; if (land[y * gw + x] * g >= 9.5 * z && X > 16 && X < W - 16 && Y > 13 && Y < H - 14 && !(X < 116 && Y > H - 36)) { const d = Math.hypot((X - mid[0]) * .72, Y - mid[1]); if (d < 130) free.push([d, X, Y]); } } free.sort((p, q) => p[0] - q[0]);
      const slots = []; for (const [, X, Y] of free) { if (slots.length >= N[s]) break; if (taken.some(q => Math.abs(q[0] - X) < 27 * z && Math.abs(q[1] - Y) < 16 * z)) continue; slots.push([X, Y]); taken.push([X, Y]); } if (slots.length >= N[s]) sea[s] = { mid, slots };
    }
    if (['a', 'b'].every(s => !N[s] || sea[s])) { S.sea = sea; S.ships = sea[S.at]?.mid || null; S.foe = sea[S.de]?.mid || null; if (!S.ships && S.foe) S.ships = S.foe; return; }
    const w = 122, h = 42, fits = [[W - w - 8, 8], [8, 8], [W - w - 8, H - h - 8], [W / 2 - w / 2, 8], [W / 2 - w / 2, H - h - 8], [W - w - 8, H / 2 - h / 2], [8, H / 2 - h / 2]].map(([x, y]) => [boxes.reduce((t, q) => t + Math.max(0, Math.min(x + w + 4, q[0] + q[2]) - Math.max(x - 4, q[0])) * Math.max(0, Math.min(y + h + 4, q[1] + q[3]) - Math.max(y - 4, q[1])), 0), x, y]).sort((p, q) => p[0] - q[0])[0];
    S.port = { x: fits[1], y: fits[2], w, h }; boxes.push([fits[1], fits[2], w, h]); S.ships = S.foe = [fits[1] + w / 2, fits[2] + h / 2];
  }
  /** The fleets in a war across a land border: at anchor on open water, or in the window at the edge. */
  fleets(S, t) {
    const { ctx, c, z } = this, b = t / this.beat; if (S.sea) for (const s of ['a', 'b']) (S.sea[s]?.slots || []).forEach(([X, Y], k) => this.vessel(X, Y + Math.sin(b * 1.5 + k * 1.9) * 1.4, s, clamp(this.n(s, 'sea', t) - k, 0, 1), .92 * z));
  }
  /** The window with the fleets that lie outside the map. It does not move when the camera comes closer. */
  harbour(S, t) {
    const { ctx, c } = this, q = S.port, war = this.war, T = war.trace, i = Math.max(0, Math.min(T.length - 1, Math.ceil(t) - 1)), row = t > 0 ? T[i] : null, count = s => { const r = this.row(s), left = !row ? 1 : r === 'a' ? row.sx / row.sx0 : row.sy / row.sy0; return Math.round(this.fleetOf[s] * left); };
    ctx.save(); ctx.fillStyle = c.water; ctx.strokeStyle = c.soft; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(q.x, q.y, q.w, q.h, 6); ctx.fill(); ctx.stroke(); ctx.restore(); this.text(ctx, 'Warships', q.x + q.w / 2, q.y + 14, '600 12px Archivo, sans-serif', c.soft, 0, 'center');
    for (const [s, k] of [['a', .27], ['b', .76]]) { const n = count(s); if (n) ship(ctx, c, q.x + q.w * k - 12, q.y + 29, s, 1, .72); this.text(ctx, String(n), q.x + q.w * k + (n ? 4 : -6), q.y + 34, '700 13px Archivo, sans-serif', c.ink, 0); }
  }
  /** A dashed arrow that shows where the main attack is heading. */
  way(P, Q, col) {
    const { ctx, c } = this, an = Math.atan2(Q[1] - P[1], Q[0] - P[0]); ctx.save(); ctx.lineCap = 'round'; for (const [w, cl, al] of [[5, c.paper, .75], [2.2, col, .95]]) { ctx.strokeStyle = cl; ctx.lineWidth = w; ctx.globalAlpha = al; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.moveTo(...P); ctx.lineTo(...Q); ctx.stroke(); }
    ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.translate(...Q); ctx.rotate(an); ctx.fillStyle = col; ctx.strokeStyle = c.paper; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-4, -5); ctx.lineTo(-4, 5); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
  }
  /** The goal of the main attack: a target sign on the place and a dashed line that shows the way there. Goals that have fallen take the colour of the army that holds them. */
  goal(S, t) {
    if (!S.goals) return; const { ctx, c, z } = this, T = this.war.trace, i = Math.max(0, Math.min(T.length - 1, Math.ceil(t) - 1)), aim = t > 0 ? T[i]?.aim : null, g0 = T.start?.goals; if (!g0) return; const by = aim ? aim.by : 'a', k = aim ? aim.k : g0.k, side = by === 'a' ? S.at : S.de;
    if (aim) for (const q of S.T) { const at = S.goals[q.id]; if (at && !at.cap && q.by === by && aim.fell[q.k]) held(ctx, c, at.x, at.y, side); }
    const q = S.goals[by + k]; if (!q || aim?.fell[k]) return; const tip = (S.cols || []).filter(Boolean).reduce((m, p) => { const d = Math.hypot(p.x - q.x, p.y - q.y); return d < m[0] ? [d, p] : m; }, [1e9, null])[1];
    if (tip) { const dx = q.x - tip.x, dy = q.y - tip.y, L = Math.hypot(dx, dy), a = 30 * z, b = 17; if (L > a + b + 14) this.way([tip.x + dx / L * a, tip.y + dy / L * a], [q.x - dx / L * b, q.y - dy / L * b], c[side]); }
    target(ctx, c, q.x, q.y, side, 11.5 + .8 * Math.sin(performance.now() / 420)); if (!q.cap) this.text(ctx, q.name, q.lx, q.ly, '680 13px Archivo, sans-serif', c.ink, 4);
  }
  /** Names, damage and capitals stay readable above everything that moves. */
  labels(S, x, i) {
    const { ctx, c, W, H } = this, T = this.war.trace, hurt = s => S.kind === 'sea' ? 0 : T[i][this.row(s)].hurt, note = s => { const v = hurt(s); return this.week > 0 && v >= .01 ? `Damage ${Math.min(100, Math.round(v * 100))}%` : ''; };
    if (S.kind !== 'real') { for (const [s, n, X, al] of [['a', this.war.A, 14, 'left'], ['b', this.war.B, W - 14, 'right']]) { this.text(ctx, n.name, X, 25, `720 ${W > 560 ? 17 : 15}px Archivo, sans-serif`, c[s], 5, al); const d = note(s); if (d) this.text(ctx, d, X, 43, '620 13px Archivo, sans-serif', c.ink, 4, al); }
      for (const q of S.caps) { capital(ctx, c, q.x, q.y, S.kind === 'land' && (q.side === 'b' ? x : -x) >= S.D * .985 ? (q.side === 'b' ? 'a' : 'b') : null); this.text(ctx, q.name, q.lx, q.ly, '680 14px Archivo, sans-serif', c.ink, 4); } return; }
    for (const s of ['a', 'b']) { const q = S.tag[s]; if (!q) continue; this.text(ctx, q.name, q.x, q.y, q.font, c[s], 4.5, 'center'); const d = note(s); if (d) this.text(ctx, d, q.x, q.y + 17, '620 13px Archivo, sans-serif', c.ink, 4, 'center'); }
    for (const q of S.caps) if (q.far) { const w = q.w / 2 + 8, r = Math.cos(q.a) > 0; this.text(ctx, q.name, q.x + (r ? -6 : 6), q.y + 4.5, '680 13px Archivo, sans-serif', c.ink, 4, 'center'); ctx.save(); ctx.translate(q.x + (r ? w : -w), q.y); ctx.rotate(q.a); ctx.fillStyle = c.ink; ctx.strokeStyle = c.paper; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-4, -5.5); ctx.lineTo(-4, 5.5); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); }
      else { capital(ctx, c, q.x, q.y, this.heldBy(S, q, x)); this.text(ctx, q.name, q.lx, q.ly, '680 14px Archivo, sans-serif', c.ink, 4); }
  }
  /** The side that holds a capital, when it is not its own. */
  heldBy(S, q, x) {
    const aim = this.war.trace[Math.max(0, Math.ceil(this.week) - 1)]?.aim, g = this.war.trace.start?.goals; if (S.wide || !x) return null;
    if (aim && this.week > 0) { const own = q.own === 'd' ? 'a' : 'b', k = g[own].findIndex(v => v[0] === q.name); if (k >= 0) return aim.by === own && aim.fell[k] ? (own === 'a' ? S.at : S.de) : null; }
    if (!S.G) return null; const a = q.x / S.g | 0, b = q.y / S.g | 0; let v = null; for (let y = -1; y < 2; y++) for (let u = -1; u < 2; u++) { const z = S.G[(b + y) * S.gw + a + u]; if (z < Infinity) v = q.own === 'd' ? Math.max(v ?? -1e9, z) : Math.min(v ?? 1e9, z); } return v === null ? null : q.own === 'd' ? (v < 0 ? S.at : null) : v > 0 ? S.de : null;
  }
  /** How far the front must move to reach the defender’s capital, in kilometres. */
  get capitalAt() { return this.scenes.findLast(S => !S.flip && S.F)?.fall ?? Infinity; }
  /** How far the front must move the other way to reach the attacker’s capital. */
  get homeAt() { const S = this.scenes[0]; return S?.fallA ?? (this.back > 0 ? this.scenes[this.back].fall ?? Infinity : Infinity); }
  /** The length of the scale and its place at the lower edge, on the side where no capital is named. */
  scaleAt(S, zoom = 1) { if (!S.pxkm || S.wide) return null; const { H } = this, px = S.pxkm * zoom, nice = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].filter(k => k * px < 110).at(-1) || 5, w = nice * px, e = this.eye || { k: 1, x: 0, y: 0 }, taken = (S.caps || []).some(q => { const X = e.x + Math.min(q.lx ?? q.x - 40, q.x) * e.k, Y = e.y + Math.max(q.ly ?? q.y, q.y) * e.k; return X < w + 40 && Y > H - 52; }), x = taken ? this.W - 14 - Math.max(w, 52) : 12, y = H - 13; return { x, y, w, nice }; }
  drawScale(S, zoom = 1) { const at = this.scaleAt(S, zoom); if (!at) return; const { ctx, c } = this, { x, y, w, nice } = at; ctx.lineWidth = 5; ctx.strokeStyle = c.paper; ctx.globalAlpha = .85; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); ctx.globalAlpha = 1; ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y - 4); ctx.stroke(); this.text(ctx, nice >= 1000 ? `${nice / 1000},000 km` : `${nice} km`, x, y - 8, '600 12px Archivo, sans-serif', c.ink, 3); }
}
/** Tools that the regional map shares with this one (js/regionmap.js). */
export const geo = { contour, noise, hash, dist, toward, dest, clamp, lerp, ease };
