// The map of a regional war: countries in the colour of their side, one flag per nation, fronts, fleets, and arrows for what every nation does.
import { geo } from './battlemap.js';
import { unit, ship, plane, capital, burn, cross, peaks, frontLine, lock } from './symbols.js';
import { clearance, lane, along, afloat } from './water.js';
import { arrow, flash, missile, arcAt, pulse, plate, chance } from './fx.js';
import { flag } from './util.js';
import { EXTRA } from './theatres.js';
const { contour, noise, hash, dist, toward, clamp, lerp, ease } = geo, TAU = Math.PI * 2, R = 6371;
/** The flag of a nation or group as text. */
export const banner = iso => EXTRA[iso] ? String.fromCodePoint(...[...EXTRA[iso].flag].map(c => 0x1F1A5 + c.charCodeAt(0))) : flag(iso);
const LAND = { south: ['LVA', 'LTU'], gap: ['LTU', 'POL'] }, FROM = { south: ['RUS', 'BLR'], gap: ['RUS', 'BLR'], north: ['RUS'], narva: ['RUS'], karelia: ['RUS'] }, REACH = { gap: 52, narva: 60 };

export class RegionMap {
  constructor(canvas) { this.cv = canvas; this.ctx = canvas.getContext('2d'); }
  size() { const W = this.cv.clientWidth, H = this.cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1); if (this.W !== W || this.H !== H || this.dpr !== dpr) { this.W = W; this.H = H; this.dpr = dpr; this.z = W > 560 ? 1.12 : .86; this.cv.width = W * dpr; this.cv.height = H * dpr; return true; } return false; }
  colours() { const s = getComputedStyle(document.documentElement), v = n => s.getPropertyValue('--' + n).trim(); this.c = { paper: v('paper'), ink: v('ink'), soft: v('soft'), line: v('line'), land: v('land'), water: v('water'), waterl: v('water-l'), waterd: v('water-d'), contour: v('contour'), wood: v('wood'), burn: v('burn'), a: v('blue'), as: v('blue-s'), b: v('red'), bs: v('red-s') }; }
  layer(draw, k = this.dpr * (this.W > 560 ? 1.3 : 1.7)) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(this.W * k)); c.height = Math.max(1, Math.round(this.H * k)); const x = c.getContext('2d', k < 1 ? { willReadFrequently: true } : undefined); x.setTransform(k, 0, 0, k, 0, 0); draw(x); return c; }
  /** S: the prepared scenario. run: { T, z } or null before the war. atlas: outlines, rivers and cities. */
  load(S, run, atlas) {
    this.size(); this.colours(); Object.assign(this, { S, run, atlas }); this.cam = null; const { W, H, c } = this, key = [S.T.id, W, H, this.dpr, c.paper].join(); this.col = q => q.side === 'blue' ? 'a' : 'b';
    if (this.key !== key) { this.key = key; this.sheet(); } this.fronts(); this.places(); this.tintKey = null; this.lanes = {}; this.berth = this.berths(); for (const o of this.F) o.way = o.Q ? this.lane([o.Q[0], o.Q[1]], [o.P[0], o.P[1]]) : null;
  }
  // ---------- the printed sheet ----------
  sheet() {
    const { W, H, c, atlas: M } = this, T = this.S.T, [[a, b], [d, e]] = T.view, pts = []; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) pts.push([lerp(a, d, i / 6), lerp(b, e, j / 6)]); const mid = [(a + d) / 2, (b + e) / 2], pad = W > 560 ? 16 : 6;
    const p = this.proj = d3.geoAzimuthalEqualArea().rotate([-mid[0], -mid[1]]).precision(.4).fitExtent([[pad, pad], [W - pad, H - pad]], { type: 'MultiPoint', coordinates: pts }), half = Math.hypot(W, H) / 2 / p.scale() / (Math.PI / 180); p.clipAngle(Math.min(170, half + 4)); this.pxkm = p.scale() / R; const path = d3.geoPath(p), centre = p.invert([W / 2, H / 2]);
    const near = ([x0, y0, x1, y1]) => { const dy = Math.max(0, y0 - centre[1], centre[1] - y1), dx = Math.max(0, Math.abs(((x0 + x1) / 2 - centre[0] + 540) % 360 - 180) - (x1 - x0) / 2); return dy < half + 1 && dx * Math.max(.2, Math.cos(Math.min(80, Math.abs(centre[1]) + dy) * Math.PI / 180)) < half + 1; };
    const box = z => { let a = 1e9, b = 1e9, q = -1e9, d = -1e9; for (const [x, y] of z) { if (x < a) a = x; if (x > q) q = x; if (y < b) b = y; if (y > d) d = y; } return [a, b, q, d]; }, cut = f => ({ type: 'MultiPolygon', coordinates: f.geometry.coordinates.filter(q => near(box(q[0]))) }), isos = M.isos.filter(i => near(M.box[i])); this.shape = Object.fromEntries(isos.map(i => [i, cut(M.shape(i))])); this.path2 = {}; for (const i of isos) { const d = path(this.shape[i]); if (d) this.path2[i] = new Path2D(d); }
    this.base = this.layer(x => {
      x.fillStyle = c.water; x.fillRect(0, 0, W, H); x.strokeStyle = c.waterl; x.lineWidth = .5; x.beginPath(); path.context(x)(d3.geoGraticule().step([5, 5])()); x.stroke(); path.context(null); x.lineJoin = 'round'; x.fillStyle = c.land; for (const q of Object.values(this.path2)) x.fill(q);
      const rg = M.ranges.filter(z => near(box(z))); if (rg.length) { x.save(); x.beginPath(); for (const q of Object.values(this.path2)) { x.fillStyle = c.land; } x.globalAlpha = .16; x.fillStyle = c.contour; for (const z of rg) { const d = path({ type: 'Polygon', coordinates: [z] }); if (d) x.fill(new Path2D(d)); } x.restore(); }
      x.lineCap = 'round'; x.strokeStyle = c.waterl; for (const v of M.rivers) if (v.k <= 5 && near(box(v.line))) { const d = path({ type: 'LineString', coordinates: v.line }); if (d) { x.lineWidth = Math.max(.6, 1.9 - v.k * .22); x.stroke(new Path2D(d)); } } x.fillStyle = c.water; for (const z of M.lakes) if (near(box(z))) { const d = path({ type: 'Polygon', coordinates: [z] }); if (d) x.fill(new Path2D(d)); }
    });
    this.borders = this.layer(x => { x.strokeStyle = c.soft; x.lineWidth = .7; x.lineJoin = 'round'; for (const q of Object.values(this.path2)) x.stroke(q); });
    const g = this.g = W > 560 ? 4 : 3, gw = this.gw = Math.ceil(W / g), gh = this.gh = Math.ceil(H / g); this.masks = {}; const grid = this.layer(x => { x.fillStyle = '#000'; for (const q of Object.values(this.path2)) x.fill(q); }, 1 / g).getContext('2d', { willReadFrequently: true }), d8 = grid.getImageData(0, 0, grid.canvas.width, grid.canvas.height), wet = this.wet = new Uint8Array(gw * gh).fill(1); for (let y = 0; y < Math.min(gh, d8.height); y++) for (let X = 0; X < Math.min(gw, d8.width); X++) if (d8.data[(y * d8.width + X) * 4 + 3] > 110) wet[y * gw + X] = 0; this.open = clearance(gw, gh, i => !wet[i]);
  }
  /** The way of a ship over open water between two places on the map. Null when there is none. */
  lane(from, to) { return lane(this, from, to, Math.max(1.6, 6.5 * this.z / this.g), Math.max(70, this.W * .2)); }
  /** Places for the two fleets, on open water around the point where they meet. */
  berths() {
    const { g, z, W, H } = this, F = this.fight, ux = Math.cos(F.an), uy = Math.sin(F.an), taken = [], out = { a: [], b: [] }, room = Math.max(1.6, 6.5 * z / g);
    for (let i = 0; i < 6; i++) for (const [s, sg] of [['b', -1], ['a', 1]]) { const w = ((i % 3) - 1) * 16 * z, d = sg * (22 + (i / 3 | 0) * 14) * z, at = afloat(this, [F.x + ux * d - uy * w, F.y + uy * d + ux * w], room, taken, 17 * z, 10 * z, [W, H], 60); if (at) out[s].push(at); }
    return out;
  }
  /** Draws a ship. `probe` collects the places in tests. */
  vessel(X, Y, side, alive, z) { this.probe?.push([X, Y, this.eye.k]); ship(this.ctx, this.c, X, Y, side, alive, z); }
  mask(isos) {
    const key = isos.join(); if (this.masks[key]) return this.masks[key]; const { gw, gh, g } = this, cv = this.layer(x => { x.fillStyle = '#000'; for (const i of isos) if (this.path2[i]) x.fill(this.path2[i]); }, 1 / g), d = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, cv.width, cv.height), o = new Uint8Array(gw * gh); for (let y = 0; y < Math.min(gh, d.height); y++) for (let x = 0; x < Math.min(gw, d.width); x++) o[y * gw + x] = d.data[(y * d.width + x) * 4 + 3] > 110 ? 1 : 0; return (this.masks[key] = o);
  }
  // ---------- fronts: distance from the border or beach through the land that is fought over ----------
  fronts() {
    const { gw, gh, g, pxkm, S } = this, kmc = g / pxkm; this.F = S.C.fronts.map(f => {
      const own = Object.keys(f.by)[0], on = LAND[f.id] || [f.on], from = FROM[f.id] || [own], P = this.proj(f.at), Q = f.from && this.proj(f.from), o = { f, own, on, P, Q, side: this.col(S.T.who[own]), field: null, D: f.D }; if (f.kind === 'isle') return o;
      const m = this.mask(on), a = this.mask(from), D = f.D || S.N.find(q => q.iso === f.on).p.depth, back = f.back === 0 ? 0 : f.back || S.N.find(q => q.iso === own).p.depth, hx = P[0] / g, hy = P[1] / g, R0 = (REACH[f.id] || Math.max(90, D * 1.1)) / kmc; o.D = D;
      const seeds = [], other = []; for (let y = 1; y < gh - 1; y++) for (let x = 1; x < gw - 1; x++) { const i = y * gw + x; if (Math.hypot(x - hx, y - hy) > R0) continue; if (m[i] && (f.kind === 'sea' ? Math.hypot(x - hx, y - hy) < Math.max(2.2, 14 / kmc) : a[i + 1] || a[i - 1] || a[i + gw] || a[i - gw])) seeds.push(i); if (a[i] && f.kind !== 'sea' && (m[i + 1] || m[i - 1] || m[i + gw] || m[i - gw])) other.push(i); }
      if (!seeds.length) { let b = Infinity, at = -1; for (let i = 0; i < m.length; i++) if (m[i]) { const d = Math.hypot(i % gw - hx, (i / gw | 0) - hy); if (d < b) { b = d; at = i; } } if (at < 0) return o; seeds.push(at); }
      const spread = (from, land) => { const F = new Float32Array(gw * gh).fill(Infinity), Q = [[]], st = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]]; for (const i of from) { F[i] = .5; Q[1] ||= []; Q[1].push(i); } for (let b = 0; b < Q.length; b++) for (const i of Q[b] || []) { if (F[i] < b * .5 - .51) continue; const x = i % gw, y = i / gw | 0; for (const [dx, dy, k] of st) { const X = x + dx, Y = y + dy, j = Y * gw + X; if (X < 0 || Y < 0 || X >= gw || Y >= gh || !land[j]) continue; const d = F[i] + k; if (d < F[j] - 1e-4) { F[j] = d; (Q[Math.floor(d * 2)] ||= []).push(j); } } } return F; };
      const n = noise(f.id.length * 7 + 3), F = spread(seeds, m), far = REACH[f.id] ? REACH[f.id] / kmc : Infinity, two = f.id === 'gap' ? 2 : 1, s = 1 / Math.max(3, D * .3 / kmc); for (let i = 0; i < F.length; i++) if (F[i] < Infinity) { const x = i % gw, y = i / gw | 0; F[i] = Math.hypot(x - hx, y - hy) > far ? Infinity : F[i] * kmc * two * (1 + .3 * n(x * s, y * s)); }
      if (back && other.length) { const B = spread(other, a); for (let i = 0; i < B.length; i++) if (B[i] < Infinity) F[i] = -B[i] * kmc * (1 + .3 * n((i % gw) * s, (i / gw | 0) * s)); } else for (const i of other) F[i] = -.5 * kmc; o.field = F; return o;
    });
  }
  /** Positions of the flags, their names and the closed-port signs. */
  places() {
    const { W, H, ctx, S, z, g, gw, gh } = this, r = this.r = 13.5 * z, box = []; this.at = {}; const hits = (x, y, w, h) => box.some(q => x < q[0] + q[2] && q[0] < x + w && y < q[1] + q[3] && q[1] < y + h);
    for (const q of S.N) { const p = this.proj(q.who.at) || [W / 2, H / 2]; this.at[q.iso] = { x: clamp(p[0], r + 5, W - r - 5), y: clamp(p[1], r + 5, H - r - 8), q, pin: q.who.pin && this.proj(q.who.pin) }; } const all = Object.values(this.at); // flags never cover each other
    for (let k = 0; k < 60; k++) for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = all[i], b = all[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .1, m = 2 * r + 7 - d; if (m > 0) { a.x -= dx / d * m / 2; a.y -= dy / d * m / 2; b.x += dx / d * m / 2; b.y += dy / d * m / 2; for (const q of [a, b]) { q.x = clamp(q.x, r + 5, W - r - 5); q.y = clamp(q.y, r + 5, H - r - 8); } } }
    for (const a of all) box.push([a.x - r - 2, a.y - r - 2, 2 * r + 4, 2 * r + 4]); for (const o of this.F) if (o.P) box.push([o.P[0] - 16, o.P[1] - 12, 32, 24]);
    const font = this.font = `680 ${W > 560 ? 13 : 11.5}px Archivo, sans-serif`; ctx.font = font; for (const a of all.sort((p, q) => !!q.q.role - !!p.q.role || (p.q.help - q.q.help))) { const w = ctx.measureText(a.q.n.name).width, h = 13; a.label = null; for (const [dx, dy] of [[-w / 2, r + h], [r + 4, 4], [-r - 4 - w, 4], [-w / 2, -r - 5], [r - 2, r + h], [-r - w + 2, r + h]]) { const X = clamp(a.x + dx, 3, W - w - 3), Y = a.y + dy; if (Y < 11 || Y > H - 4 || hits(X, Y - h + 2, w, h)) continue; a.label = [X, Y]; box.push([X, Y - h + 2, w, h]); break; } }
    this.ports = {}; for (const a of all) { const m = this.path2[a.q.iso] && this.mask([a.q.iso]); if (!m) continue; let best = Infinity, at = null; for (let y = 4; y < gh - 4; y += 2) for (let x = 4; x < gw - 4; x += 2) { const i = y * gw + x; if (!this.wet[i] || !this.wet[i + 2] || !this.wet[i - 2] || !this.wet[i + 2 * gw] || !this.wet[i - 2 * gw]) continue; let ok = false; for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, 3], [3, -3], [-3, -3]]) if (m[i + dy * gw + dx]) { ok = true; break; } if (!ok) continue; const X = x * g, Y = y * g; if (X < 12 || Y < 12 || X > W - 12 || Y > H - 12 || hits(X - 9, Y - 9, 18, 18)) continue; const d = Math.hypot(X - a.x, Y - a.y); if (d < best) { best = d; at = [X, Y]; } } if (at) { this.ports[a.q.iso] = at; box.push([at[0] - 9, at[1] - 9, 18, 18]); } }
    this.scars = {}; for (const a of all) { const m = this.path2[a.q.iso] && !a.q.who.abroad && this.mask([a.q.iso]); this.scars[a.q.iso] = []; if (!m) continue; for (let k = 0, n = 0; k < 400 && n < 14; k++) { const t = hash(k, 3, 5) * TAU, d = r + 4 + Math.sqrt(hash(k, 4, 6)) * 62 * z, X = a.x + Math.cos(t) * d, Y = a.y + Math.sin(t) * d; if (X > 4 && Y > 4 && X < W - 4 && Y < H - 4 && m[(Y / g | 0) * gw + (X / g | 0)]) { this.scars[a.q.iso].push([X, Y, (4 + 3.5 * hash(k, 7, 8)) * z]); n++; } } }
    const f = this.proj(S.T.fight), A = this.at[S.C.attacker], D = this.at[S.C.target], e = [f[0], f[1]], red = Object.values(this.at).filter(q => q.q.side === 'red')[0] || A, an = Math.atan2(e[1] - red.y, e[0] - red.x); this.fight = { x: clamp(e[0], 40, W - 40), y: clamp(e[1], 30, H - 30), an }; this.straitAt = S.T.strait && this.proj(S.T.strait.at);
  }
  /** The nation whose flag is at this place of the canvas. */
  hit(X, Y) { const e = this.eye || { k: 1, x: 0, y: 0 }, x = (X - e.x) / e.k, y = (Y - e.y) / e.k; let best = null, d = this.r + 9; for (const a of Object.values(this.at || {})) { const q = Math.hypot(a.x - x, a.y - y); if (q < d) { d = q; best = a.q.iso; } } return best; }

  // ---------- one frame ----------
  /** week: point in time. clock: seconds for moving signs. show: a key moment { kind, who, front, label } or null. */
  render(week, clock = 0, show = null) {
    if (!this.S) return; if (this.size()) this.load(this.S, this.run, this.atlas); const { ctx, c, W, H, dpr, S } = this, T = this.run?.T, n = T?.length || 0, t = clamp(week, 0, n), i = clamp(Math.ceil(t) - 1, 0, Math.max(0, n - 1)), f = clamp(t - i, 0, 1), now = n ? T[i] : null, was = i > 0 ? T[i - 1] : null, idle = !now || t <= 0;
    const state = q => { const k = S.N.indexOf(q), a = now?.who[k], b = was?.who[k]; if (idle) return { in: q.first, out: null, c: 0, hurt: 0, act: [], here: q.first ? 1 : 0, shut: 0 }; return { ...a, c: lerp(b?.c || 0, a.c, f), hurt: lerp(b?.hurt || 0, a.hurt, f), shut: lerp(b?.shut || 0, a.shut, f), act: a.act }; }, st = Object.fromEntries(S.N.map(q => [q.iso, state(q)])); this.st = st;
    const cam = this.cam ||= { k: 1, x: W / 2, y: H / 2 }, aim = show && this.spot(show), K = aim ? show.kind === 'front' ? show.close || 1.9 : 1.45 : 1; if (show?.calm) { cam.k = K; if (aim) [cam.x, cam.y] = aim; } else { cam.k += (K - cam.k) * .09; if (Math.abs(cam.k - K) < .003) cam.k = K; if (aim) { const v = cam.k < 1.05 ? 1 : .12; cam.x += (aim[0] - cam.x) * v; cam.y += (aim[1] - cam.y) * v; } }
    const k = cam.k, cx = clamp(cam.x, W / 2 / k, W - W / 2 / k), cy = clamp(cam.y, H / 2 / k, H - H / 2 / k); this.eye = { k, x: W / 2 - cx * k, y: H / 2 - cy * k }; ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * this.eye.x, dpr * this.eye.y); ctx.globalAlpha = 1; ctx.drawImage(this.base, 0, 0, W, H);
    // countries take the colour of their side when they fight, and a pale one when they only might
    const key = S.N.map(q => st[q.iso].out ? 'o' : st[q.iso].in ? 'i' : 'n').join(''); if (this.tintKey !== key) { this.tintKey = key; this.tint = this.layer(x => { for (const q of S.N) { const p = this.path2[q.iso]; if (!p || q.n.group) continue; const e = st[q.iso]; x.fillStyle = c[this.col(q)]; x.globalAlpha = e.out === 'taken' ? .12 : e.in && !e.out ? .3 : q.help ? .1 : .07; x.fill(p); } }, dpr); }
    ctx.drawImage(this.tint, 0, 0, W, H); for (const [j, o] of this.F.entries()) this.taken(o, now?.fronts[j], was?.fronts[j], f, idle); ctx.drawImage(this.borders, 0, 0, W, H);
    for (const q of S.N) { const m = this.scars[q.iso], v = st[q.iso].hurt * 14; for (let j = 0; j < m.length; j++) if (v > j + .15) burn(ctx, c, m[j][0], m[j][1], m[j][2], 9, clamp(v - j, 0, 1), j); }
    for (const [j, o] of this.F.entries()) this.front(o, now?.fronts[j], was?.fronts[j], f, idle, clock);
    if (!idle) { this.sea(now, was, f, clock); this.actions(st, clock, now); for (const q of S.N) { const e = st[q.iso], p = this.ports[q.iso]; if (p && e.in && !e.out && e.shut > .22) lock(ctx, c, p[0], p[1], this.col(q) === 'a' ? 'b' : 'a', clamp((e.shut - .15) * 2.4, 0, 1), .92 * this.z); } if (this.straitAt && now.strait > .06) { const l = lerp(was?.strait || 0, now.strait, f); lock(ctx, c, this.straitAt[0], this.straitAt[1], this.col({ side: S.T.who[S.T.strait.by].side }), clamp(l * 1.5, .25, 1), 1.15 * this.z); } }
    this.flags(st, clock); if (show) this.close(show, st, clock); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  spot({ kind, who, front }) { if (kind === 'front') { const o = this.F.find(q => q.f.id === front); return o?.P && [o.P[0], o.P[1]]; } if (kind === 'sea') return [this.fight.x, this.fight.y]; if (kind === 'strait') return this.straitAt; if (kind === 'port') { const p = this.ports[who], a = this.at[who]; return p || a && [a.x, a.y]; } const a = this.at[who]; return a ? [a.x, a.y] : null; }
  /** Land that has changed hands. */
  taken(o, a, b, f, idle) {
    if (!o.field || idle || !a?.open) return; const x = lerp(b?.x || 0, a.x, f); if (Math.abs(x) < 1) return; const { gw, gh, g, pxkm, ctx, c } = this; if (!o.cv) { o.cv = document.createElement('canvas'); o.cv.width = gw; o.cv.height = gh; o.cx = o.cv.getContext('2d'); o.im = o.cx.createImageData(gw, gh); }
    const col = c[x > 0 ? o.side : o.side === 'a' ? 'b' : 'a'], q = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); if (o.at !== col) { q.fillStyle = col; q.fillRect(0, 0, 1, 1); o.rgb = q.getImageData(0, 0, 1, 1).data; o.at = col; }
    const d = o.im.data, F = o.field, k = pxkm / g; for (let i = 0; i < F.length; i++) { const v = x > 0 ? F[i] > 0 && F[i] < Infinity ? clamp((x - F[i]) * k + .5, 0, 1) : 0 : F[i] < 0 ? clamp((F[i] - x) * k + .5, 0, 1) : 0; d[i * 4] = o.rgb[0]; d[i * 4 + 1] = o.rgb[1]; d[i * 4 + 2] = o.rgb[2]; d[i * 4 + 3] = v * 150; } o.cx.putImageData(o.im, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(o.cv, 0, 0, gw * g, gh * g);
  }
  front(o, a, b, f, idle, clock) {
    const { ctx, c, gw, gh, g } = this, z = this.z * Math.pow(this.eye.k, -.6), P = o.P; if (!P || (!idle && !a.open)) return; if (idle && (o.f.opens || o.f.needs)) return; const x = idle ? (o.f.begun ? o.D : 0) : lerp(b?.open ? b.x : o.f.begun ? o.D : 0, a.x, f), me = o.side, foe = me === 'a' ? 'b' : 'a';
    if (o.f.kind === 'isle') { const own = x > o.D * .5 ? me : foe; ctx.save(); ctx.translate(P[0], P[1]); ctx.fillStyle = c[own]; ctx.strokeStyle = c.paper; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 8.5 * z, 6 * z, -.3, 0, TAU); ctx.stroke(); ctx.fill(); ctx.restore(); return; }
    if (o.f.kind === 'sea' && !a?.ashore) return; if (o.field) { ctx.save(); frontLine(ctx, c, () => contour(o.field, gw, gh, Math.abs(x) < .5 ? 0 : x, ctx, g)); ctx.restore(); }
    if (!idle && a.T) { // soldiers on both sides of the front, more symbols for the larger army
      const top = Math.max(...a.T, 1), way = Math.atan2((o.Q ? P[1] - o.Q[1] : this.at[o.f.on].y - this.at[o.own].y) || 0, (o.Q ? P[0] - o.Q[0] : this.at[o.f.on].x - this.at[o.own].x) || 1), ux = Math.cos(way), uy = Math.sin(way), go = (x > 0 ? 1 : -1) * Math.min(Math.abs(x) * this.pxkm, 60) * (o.f.id === 'gap' ? .3 : 1), X = P[0] + ux * go, Y = P[1] + uy * go; o.now = [X, Y, ux, uy];
      for (const [s, T, sg] of [[me, a.T[0], -1], [foe, a.T[1], 1]]) { const n = clamp(Math.round(3 * T / top), T > .5 ? 1 : 0, 3); for (let i = 0; i < n; i++) { const w = (i - (n - 1) / 2) * 25 * z, d = sg * 15 * z; unit(ctx, c, X + ux * d - uy * w, Y + uy * d + ux * w, s, i % 2 ? 'arm' : 'men', 1, .8 * z); } }
      if (a.dir) { const s = a.dir > 0 ? 1 : -1, w = 1 + .1 * Math.sin(clock * 3); arrow(ctx, c, [X - ux * s * 26 * z, Y - uy * s * 26 * z], [X + ux * s * 34 * z * w, Y + uy * s * 34 * z * w], c[s > 0 ? me : foe], 1, 8 * z, .1, .9); } else for (let i = 0; i < 3; i++) flash(ctx, X + (hash(i, 2, 3) - .5) * 50 * z, Y + (hash(i, 3, 4) - .5) * 40 * z, 8 * z, ((clock * .9 + hash(i, 5, 6)) % 1) / .4);
    }
  }
  /** Both fleets near the place where they meet. The number of ships follows the strength at sea. */
  sea(a, b, f, clock) {
    const { ctx, c, z, S } = this, F = this.fight, top = Math.max(1, ...this.run.T.map(t => Math.max(...t.sea))), red = S.N.find(q => q.role === 'attacker').side === 'red' ? 0 : 1, v = k => lerp(b?.sea[k] ?? a.sea[k], a.sea[k], f) / top, ux = Math.cos(F.an), uy = Math.sin(F.an), busy = Math.min(v(0), v(1)) > .05; if (Math.max(...a.sea) < 8) return;
    for (const [k, s, sg] of [[red, 'b', -1], [1 - red, 'a', 1]]) { const n = v(k) * 6, l = this.berth[s]; for (let i = 0; i < Math.min(l.length, Math.ceil(n)); i++) this.vessel(l[i][0], l[i][1] + Math.sin(clock * 1.6 + i * 2 + sg) * .8, s, clamp(n - i, .25, 1), .62 * z); }
    if (busy) for (let i = 0; i < 2; i++) { const s = i ? 'b' : 'a', sg = i ? -1 : 1, u = (clock * .5 + i * .5) % 1.4, r = Math.floor(clock * .5 + i), B = this.berth, pickOf = (l, h) => l[Math.floor(hash(r, h, 2) * Math.min(3, l.length))] || [F.x, F.y], p = pickOf(B[s], 1), q = pickOf(B[i ? 'a' : 'b'], 5); missile(ctx, c, p, q, c[s], u); flash(ctx, q[0], q[1], 9 * z, (u - 1) / .35); }
  }
  /** Arrows and missiles for the main action of every nation. */
  actions(st, clock, row) {
    const { ctx, c, S, z } = this; let shots = 0; for (const [i, q] of S.N.entries()) {
      const e = st[q.iso], a = this.at[q.iso], col = c[this.col(q)]; if (q.help || (!e.in && q.who.gives && !S.opt.join?.[q.iso])) { const m = S.N.find(p => p.role && p.side === q.side), b = m && this.at[m.iso]; if (!b || q.aid || (!q.help && this.run.T.length < 3)) continue; if (!q.help) continue; this.supply(a, b, col, clock, i); continue; } if (!e.in || e.out) continue;
      const hit = e.act.find(x => x[0] === 'strike'); if (hit) for (const [j, iso] of (hit[2]?.length ? hit[2] : [hit[1]]).slice(0, 2).entries()) { const b = this.at[iso]; if (!b || shots > 13) continue; shots++; const P = 2.6 + hash(i, j, 3) * 1.4, at = clock + hash(i, j, 9) * P, r = Math.floor(at / P), u = at % P / 1.5, m = this.scars[iso], to = m?.length ? m[Math.floor(hash(r, i, 7) * m.length)] : [b.x + (hash(r, i, 7) - .5) * 30, b.y + (hash(r, i, 8) - .5) * 30], good = hash(r, i, 11) < .55; if (u < 1) missile(ctx, c, [a.x, a.y], to, col, u, good ? 1 : .75); else if (u < 1.5) { if (good) burn(ctx, c, to[0], to[1], 6.5 * z, (u - 1) * 2, 1 - (u - 1) * 2, i); else { const s = arcAt([a.x, a.y], to, .75); cross(ctx, c, s[0], s[1], 1.5 - u, 4); } } }
      if (e.act.some(x => x[0] === 'move') || (e.here < .7 && q.who.abroad)) { // forces on their way: ships over water, aircraft where there is no sea route or no fleet
        const m = this.at[S.C.target], u = (clock * .3 + hash(i, 1, 2)) % 1, fade = Math.min(1, 6 * u, 6 * (1 - u)), sails = (q.n.assets.major + q.n.assets.cap) * q.who.n >= 1.5 && q.who.wet !== 0; if (!(q.iso in this.lanes)) { const o = this.F.find(v => v.f.on === S.C.target && v.Q), from = this.ports[q.iso] || [a.x, a.y], to = o ? o.P : this.ports[S.C.target] || [m.x, m.y]; this.lanes[q.iso] = sails ? this.lane(from, to) : null; } const L = this.lanes[q.iso];
        if (L && L.total > 30) { const [x, y] = along(L, u * .86); this.vessel(x, y, this.col(q), fade, .55 * z); } else { const k = .12 + u * .62; plane(ctx, c, lerp(a.x, m.x, k), lerp(a.y, m.y, k), Math.atan2(m.y - a.y, m.x - a.x), this.col(q), fade, .72 * z); } }
    }
  }
  /** A dotted line with small crates: weapons or goods from a friend that does not fight. */
  supply(a, b, col, clock, i) { const { ctx, c, z } = this; ctx.save(); ctx.strokeStyle = col; ctx.globalAlpha = .6; ctx.lineWidth = 1.6; ctx.setLineDash([2, 5]); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; for (let k = 0; k < 2; k++) { const u = (clock * .16 + k / 2 + i * .13) % 1, x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u), s = 7.5 * z; ctx.fillStyle = col; ctx.strokeStyle = c.paper; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.rect(x - s / 2, y - s / 2, s, s); ctx.stroke(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - s / 2, y); ctx.lineTo(x + s / 2, y); ctx.lineWidth = 1; ctx.stroke(); } ctx.restore(); }
  /** One flag per nation. The dark ring closes as the nation comes closer to giving up. */
  flags(st, clock) {
    const { ctx, c, r, z } = this, zoom = Math.pow(this.eye.k, -.75); for (const a of Object.values(this.at)) {
      const q = a.q, e = st[q.iso], on = e.in && !e.out, col = c[this.col(q)]; if (a.pin) { ctx.save(); ctx.globalAlpha = .9; for (const [w, s] of [[3.4, c.paper], [1.5, col]]) { ctx.lineWidth = w * zoom; ctx.strokeStyle = s; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.pin[0], a.pin[1]); ctx.stroke(); } ctx.fillStyle = col; ctx.beginPath(); ctx.arc(a.pin[0], a.pin[1], 2.6 * zoom, 0, TAU); ctx.fill(); ctx.restore(); }
      ctx.save(); ctx.translate(a.x, a.y); ctx.scale(zoom, zoom); ctx.globalAlpha = on ? 1 : q.help ? .85 : .62; ctx.fillStyle = c.paper; ctx.beginPath(); ctx.arc(0, 0, r + 2.4, 0, TAU); ctx.fill(); ctx.lineWidth = on ? 3.6 * z : 1.8; ctx.strokeStyle = col; if (!on) ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      if (on && e.c > .02) { ctx.strokeStyle = c.ink; ctx.lineWidth = 3.8 * z; ctx.beginPath(); ctx.arc(0, 0, r, -TAU / 4, -TAU / 4 + TAU * Math.min(1, e.c)); ctx.stroke(); } ctx.font = `${Math.round(r * 1.18)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = c.ink; ctx.fillText(banner(q.iso), 0, r * .08); if (e.out) cross(ctx, c, 0, 0, 1, r * .6); ctx.restore();
      if (a.label) { const [lx, ly] = [a.label[0] - a.x, a.label[1] - a.y]; ctx.save(); ctx.translate(a.x, a.y); ctx.scale(zoom, zoom); ctx.font = this.font; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.lineWidth = 3.4; ctx.strokeStyle = c.paper; ctx.globalAlpha = on || q.help ? 1 : .8; ctx.strokeText(q.n.name, lx, ly); ctx.fillStyle = on ? col : c.soft; ctx.fillText(q.n.name, lx, ly); ctx.restore(); }
    }
  }
  /** A place beside a nation for the label of a key moment, chosen so that the label covers as few other nations as possible. */
  beside(p, show) {
    if (this.put?.show === show) return this.put.at; const { ctx, r, z, W, H } = this, k = Math.pow(this.eye.k, -.75), R = (r + 3) * k; ctx.save(); ctx.font = '700 13px Archivo, sans-serif'; const w = ctx.measureText(show.label).width + 14, h = 21; ctx.font = this.font; let best = null, least = Infinity;
    [[0, -R - 18 * z], [0, R + 20 * z], [R + w / 2 + 6, -R], [-R - w / 2 - 6, -R], [R + w / 2 + 6, R], [-R - w / 2 - 6, R], [0, -3 * R - 18 * z], [0, 3 * R + 20 * z]].forEach(([dx, dy], i) => {
      const x = clamp(p[0] + dx, w / 2 + 4, W - w / 2 - 4), y = clamp(p[1] + dy, h / 2 + 4, H - h / 2 - 4); let cost = .02 * i; const over = (l, t, q, b) => { const u = Math.min(x + w / 2, q) - Math.max(x - w / 2, l), v = Math.min(y + h / 2, b) - Math.max(y - h / 2, t); return u > 0 && v > 0 ? u * v / ((q - l) * (b - t)) : 0; };
      for (const a of Object.values(this.at)) { cost += 2 * over(a.x - R, a.y - R, a.x + R, a.y + R); if (a.label) { const m = ctx.measureText(a.q.n.name).width * k, X = a.x + (a.label[0] - a.x) * k, Y = a.y + (a.label[1] - a.y) * k; cost += over(X, Y - 11 * k, X + m, Y + 3 * k); } } if (cost < least) { least = cost; best = [x, y]; }
    }); ctx.restore(); this.put = { show, at: best }; return best;
  }
  /** Extra signs while a key moment is looked at. */
  close(show, st, clock) {
    const { ctx, c, W, H, z } = this, s = show.tick ?? clock, side = show.side || 'a', p = this.spot(show); if (!p) return; const col = c[side], tag = (x, y) => { if (show.label && s > .7) plate(ctx, c, x, y, show.label, col, W, H); };
    if (show.kind === 'front') { const o = this.F.find(q => q.f.id === show.front), a = o.now || [p[0], p[1], 1, 0]; if (show.land && o.Q) { for (let i = 0; i < 5; i++) { const u = (s * .3 + i / 5) % 1; if (o.way) { const [x, y] = along(o.way, u); this.vessel(x, y, side, Math.min(1, 5 * u, 5 * (1 - u)), .55 * z); } } arrow(ctx, c, o.Q, p, col, ease(clamp(s / 1.4, 0, 1)), 9 * z, .15); } for (let i = 0; i < 5; i++) flash(ctx, a[0] + (chance(i, 4) - .5) * 60 * z, a[1] + (chance(i, 5) - .5) * 46 * z, 8 * z, ((s * 1.1 + chance(i, 6)) % 1) / .4); if (o.f.kind === 'isle') pulse(ctx, p[0], p[1], col, (s / 2) % 1, 30); tag(a[0], a[1] - 34 * z); }
    else if (show.kind === 'nation' || show.kind === 'port' || show.kind === 'strait') { pulse(ctx, p[0], p[1], col, (s / 2) % 1, 36); for (const i of show.also || []) if (i !== show.who) pulse(ctx, this.at[i].x, this.at[i].y, col, (s / 2) % 1, 24); if (show.label && s > .7) tag(...this.beside(p, show)); } else tag(p[0], p[1] - 40 * z);
  }
}
