// Draws a war on a canvas: a real map around the border or landing place, or a mock battlefield.
// Blue rectangles and red diamonds follow the shapes of military map symbols, so colour is never the only difference.
const TAU = Math.PI * 2, RAD = Math.PI / 180, R = 6371;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
function hash(x, y, s) { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function noise(seed) { const f = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j); return lerp(lerp(hash(i, j, seed), hash(i + 1, j, seed), u), lerp(hash(i, j + 1, seed), hash(i + 1, j + 1, seed), u), v) * 2 - 1; }; return (x, y) => .6 * f(x, y) + .28 * f(x * 2.1 + 7, y * 2.1) + .12 * f(x * 4.3, y * 4.3 + 3); }
const dist = (a, b) => { const p = a[1] * RAD, q = b[1] * RAD, d = (a[0] - b[0]) * RAD; return R * Math.acos(clamp(Math.sin(p) * Math.sin(q) + Math.cos(p) * Math.cos(q) * Math.cos(d), -1, 1)); };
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
  size() { const W = this.cv.clientWidth, H = this.cv.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1); if (this.W !== W || this.H !== H || this.dpr !== dpr) { this.W = W; this.H = H; this.dpr = dpr; this.cv.width = W * dpr; this.cv.height = H * dpr; return true; } return false; }
  colours() { const s = getComputedStyle(document.documentElement), v = n => s.getPropertyValue('--' + n).trim(); this.c = { paper: v('paper'), ink: v('ink'), soft: v('soft'), line: v('line'), land: v('land'), water: v('water'), waterl: v('water-l'), waterd: v('water-d'), contour: v('contour'), wood: v('wood'), a: v('blue'), as: v('blue-s'), b: v('red'), bs: v('red-s') }; }
  layer(draw, g = 1) { const c = document.createElement('canvas'), k = g === 1 ? this.dpr : 1 / g; c.width = Math.max(1, Math.round(this.W * k)); c.height = Math.max(1, Math.round(this.H * k)); const x = c.getContext('2d', g === 1 ? undefined : { willReadFrequently: true }); x.setTransform(k, 0, 0, k, 0, 0); draw(x); return c; }

  /** war: { A, B, field, trace, end, reach, map }. For a real map the trace’s side a is the attacker. */
  load(war) {
    this.size(); this.colours(); this.war = war; this.seed = war.seed % 9973 + 1; this.scenes = []; const f = war.field;
    if (f === 'attackA' || f === 'attackB') this.loadReal(); else if (f === 'sea') this.scenes = [this.seaScene()]; else this.scenes = [this.mockLand(f === 'mountains')];
    this.arcs = this.planArcs();
  }

  // ---------- real map ----------
  loadReal() {
    const w = this.war, M = w.map, att = w.field === 'attackA' ? w.A : w.B, def = w.field === 'attackA' ? w.B : w.A, r = w.reach, fa = M.shape(att.iso), fd = M.shape(def.iso), D = w.trace[0].D; this.attSide = w.field === 'attackA' ? 'a' : 'b'; this.defSide = this.attSide === 'a' ? 'b' : 'a';
    const area = p => d3.geoArea({ type: 'Polygon', coordinates: [p[0]] }), big = f => { const ps = f.geometry.coordinates.map(p => [area(p), p]).sort((x, y) => y[0] - x[0]), c = d3.geoCentroid({ type: 'Polygon', coordinates: ps[0][1] }); return { c, ps: ps.filter(([s, p]) => s > ps[0][0] * .07 && dist(p[0][0], c) < 3200).map(x => x[1]) }; };
    const ma = big(fa), md = big(fd), verts = ps => ps.flatMap(p => p[0]), va = verts(ma.ps), vd = verts(md.ps), thin = (v, n) => v.filter((_, i) => i % Math.ceil(v.length / n) === 0);
    let hit, from, path;
    const coast = (iso, v) => { const [a, b, x1, y1] = M.box[iso], own = new Set(), k = p => Math.round(p[0] * 500) + ',' + Math.round(p[1] * 500); for (const o of M.isos) { const q = M.box[o]; if (o === iso || q[0] > x1 + .1 || q[2] < a - .1 || q[1] > y1 + .1 || q[3] < b - .1) continue; for (const p of M.shape(o).geometry.coordinates) for (const z of p) for (const u of z) own.add(k(u)); } const c = v.filter(p => !own.has(k(p)) && !(p[0] > 46 && p[0] < 55.5 && p[1] > 36 && p[1] < 47.6)); return c.length ? c : v; };
    if (r.type === 'land') { // the point on the shared border that lies nearest to the line between the capitals
      const id = p => Math.round(p[0] * 500) + ',' + Math.round(p[1] * 500), own = new Set(verts(fa.geometry.coordinates).map(id)), all = verts(fd.geometry.coordinates), both = all.filter(p => own.has(id(p))); let nearP = null;
      if (both.length) { let best = Infinity; for (const p of both) { const t = dist(p, att.at) * .8 + dist(p, def.at); if (t < best) { best = t; hit = p; } } } // both sides use the same points along a shared border
      else { let m = Infinity; const pa = thin(va, 400); for (const p of thin(all, 400)) for (const q of pa) { const d = dist(p, q); if (d < m) { m = d; nearP = p; } } }
      hit = hit || nearP || toward(att.at, def.at, dist(att.at, def.at) / 2); from = toward(hit, att.at, D * .5);
    } else if (r.type === 'far') {
      const nearest = (v, at) => v.reduce((m, p) => { const d = dist(p, at); return d < m[0] ? [d, p] : m; }, [Infinity, v[0]])[1], shore = coast(def.iso, vd), port = PORTS[att.iso] || [nearest(coast(att.iso, va), att.at)]; path = r.navy > .02 && seaRoute(M.world, port, [nearest(shore, def.at), ...thin(shore, 140)], def.at) || [port[0], nearest(shore, def.at)]; hit = path.at(-1); from = before(path, D);
    } else { const pa = thin(coast(att.iso, va), 260), pd = thin(coast(def.iso, vd), 420), w = seaCells(M.world), pairs = pd.map(p => { let m = Infinity, q0; for (const q of pa) { const s = dist(p, q); if (s < m) { m = s; q0 = q; } } return [m + .25 * dist(p, def.at), p, q0, m]; }).sort((x, y) => x[0] - y[0]);
      const open = ([, p, q, m]) => { const f = d3.geoInterpolate(p, q), n = Math.ceil(m / 40); for (let k = 1; k < n; k++) if (m * k / n > 75 && m * (1 - k / n) > 75 && !w[cellOf(f(k / n))]) return false; return true; }; [, hit, from] = pairs.find(open) || pairs[0]; }
    path = path || [from, hit]; const gap = dist(hit, from), mk = (centre, km) => { const p = d3.geoAzimuthalEqualArea().rotate([-centre[0], -centre[1]]).scale(Math.min(this.W, this.H * 1.25) / 2 / (2 * Math.sin(Math.min(2.6, km / R) / 2))).translate([this.W / 2, this.H / 2]).precision(.5); const half = Math.hypot(this.W, this.H) / 2 / p.scale(); p.clipAngle(Math.min(175, half / RAD + 4)); p.centre = centre; p.half = half * R; return p; };
    const info = { att, def, fa, fd, hit, from, path, D, r };
    if (r.type === 'far') {
      const W8 = M.world, see = [...thin(va, 160), ...thin(vd, 160), ...(r.navy > .02 ? path : [])], lon = see.map(q => q[0]).sort((x, y) => x - y); let gapAt = [lon[0] + 360 - lon.at(-1), lon.at(-1)]; for (let i = 1; i < lon.length; i++) if (lon[i] - lon[i - 1] > gapAt[0]) gapAt = [lon[i] - lon[i - 1], lon[i - 1]];
      const p = d3.geoNaturalEarth1().rotate([180 - (gapAt[1] + gapAt[0] / 2), 0]).precision(.5); p.fitExtent([[22, 30], [this.W - 22, this.H - 24]], { type: 'MultiPoint', coordinates: see }); this.scenes.push(this.realScene(p, { ...info, fa: W8[att.iso] || fa, fd: W8[def.iso] || fd, wide: true }));
      if (w.trace.some(t => t.landed)) this.scenes.push(this.realScene(mk(toward(hit, def.at, Math.min(D * .45, dist(hit, def.at))), clamp(1.6 * D, 42, 760)), { ...info, landing: true }));
    } else if (r.type === 'narrow') {
      const view = Math.max(gap * .8 + D * .8, 150); this.scenes.push(this.realScene(mk(d3.geoInterpolate(from, toward(hit, def.at, Math.min(D * .6, dist(hit, def.at))))(.55), view), { ...info, landing: true }));
      if (D * 4 < view && w.trace.some(t => t.landed)) this.scenes.push(this.realScene(mk(toward(hit, def.at, Math.min(D * .45, dist(hit, def.at))), Math.max(1.7 * D, 42)), { ...info, landing: true })); // too small to see from afar
    } else this.scenes.push(this.realScene(mk(toward(hit, def.at, Math.min(D * .38, dist(hit, def.at) * .8)), clamp(1.55 * D, 50, 820)), info));
  }
  realScene(proj, I) {
    const { W, H, c } = this, M = this.war.map, g = W > 560 ? 4 : 3, gw = Math.ceil(W / g), gh = Math.ceil(H / g), as = c[this.attSide + 's'], ds = c[this.defSide + 's'], path = d3.geoPath(proj), pxkm = proj.scale() * (I.wide ? .87 : 1) / R, S = { kind: 'real', I, g, gw, gh, pxkm, wide: I.wide };
    const feat = (type, coordinates) => ({ type, coordinates }), near = (x0, y0, x1, y1) => { if (I.wide) return true; const [X, Y] = proj.centre, dy = Math.max(0, y0 - Y, Y - y1), a = Math.abs(((x0 + x1) / 2 - X + 540) % 360 - 180), dx = Math.max(0, a - (x1 - x0) / 2); return dy * 111 < proj.half && dx * 111 * Math.max(.05, Math.cos((Math.abs(Y) + Math.min(dy, 20)) * RAD)) < proj.half * 1.15; };
    const nearRing = z => { let a = 1e9, b = 1e9, q = -1e9, d = -1e9; for (const [x, y] of z) { if (x < a) a = x; if (x > q) q = x; if (y < b) b = y; if (y > d) d = y; } return near(a, b, q, d); }, clipTo = f => I.wide ? f : feat('MultiPolygon', f.geometry.coordinates.filter(p => nearRing(p[0])));
    I = S.I = { ...I, fa: clipTo(I.fa), fd: clipTo(I.fd) }; const others = I.wide ? Object.values(M.world).filter(f => f.id !== I.att.iso && f.id !== I.def.iso) : M.isos.filter(k => k !== I.att.iso && k !== I.def.iso && near(...M.box[k])).map(k => clipTo(M.shape(k)));
    const draw = (x, f, fill, stroke, lw) => { x.beginPath(); path.context(x)(f); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); } };
    const mask = f => { const m = this.layer(x => { x.beginPath(); path.context(x)(f); x.fillStyle = '#000'; x.fill(); }, g), d = m.getContext('2d').getImageData(0, 0, m.width, m.height).data, o = new Uint8Array(gw * gh); for (let y = 0; y < Math.min(gh, m.height); y++) for (let x = 0; x < Math.min(gw, m.width); x++) o[y * gw + x] = d[(y * m.width + x) * 4 + 3] > 110 ? 1 : 0; return o; };
    S.clip = x => { x.beginPath(); path.context(x)(I.fd); x.clip(); }; S.P = p => proj(p);
    const L = p => { const q = proj(p); return q && q[0] > 12 && q[1] > 16 && q[0] < W - 12 && q[1] < H - 14 ? q : null; }, edge = p => { const q = proj(p) || [W / 2, H / 2], dx = q[0] - W / 2, dy = q[1] - H / 2, k = Math.min(1, (W / 2 - 14) / Math.abs(dx || 1), (H / 2 - 14) / Math.abs(dy || 1)); return [W / 2 + dx * k, H / 2 + dy * k]; };
    S.capA = L(I.att.at); S.capD = L(I.def.at); S.hit = proj(I.hit); S.from = proj(I.from); S.homeA = edge(I.att.at); S.homeD = edge(I.def.at);
    const md = S.md = mask(I.fd), ma = S.ma = mask(I.fa), targets = []; for (let i = 0; i < md.length; i++) if (md[i]) targets.push(i); S.targets = targets;
    if (!I.wide && targets.length) this.frontField(S);
    // the printed sheet: land, mountains, rivers, lakes, borders, names
    S.base = this.layer(x => {
      x.fillStyle = c.water; x.fillRect(0, 0, W, H); draw(x, d3.geoGraticule().step(I.wide ? [30, 30] : pxkm > 1 ? [1, 1] : pxkm > .4 ? [2, 2] : [5, 5])(), null, c.waterl, .5); x.lineJoin = 'round';
      const land = feat('GeometryCollection'); land.geometries = [...others, I.fa, I.fd].map(f => f.geometry || f); draw(x, land, c.land); draw(x, I.fa, as); draw(x, I.fd, ds);
      if (!I.wide) {
        const rg = M.ranges.filter(nearRing); if (rg.length) { x.save(); x.beginPath(); path.context(x)(land); x.clip(); x.globalAlpha = .13; draw(x, feat('MultiPolygon', rg.map(z => [z])), c.contour); x.globalAlpha = .8; const mk = mask(feat('MultiPolygon', rg.map(z => [z]))), st = 19; x.strokeStyle = c.contour; x.lineWidth = 1.1; x.beginPath(); for (let Y = 8, k = 0; Y < H; Y += st * .8, k++) for (let X = (k % 2) * st / 2; X < W; X += st) { const u = X + hash(X | 0, k, 5) * 7, v = Y + hash(X | 0, k, 6) * 5, i = (v / g | 0) * gw + (u / g | 0); if (u < W && v < H && mk[i] && hash(X | 0, k, 7) < .72) { const h = 3 + hash(X | 0, k, 8) * 2.6; x.moveTo(u - h, v + h * .8); x.lineTo(u, v - h * .6); x.lineTo(u + h, v + h * .8); } } x.stroke(); x.restore(); }
        x.lineCap = 'round'; for (const v of M.rivers) if (v.k <= (pxkm > .55 ? 7 : pxkm > .3 ? 6 : 5) && nearRing(v.line)) draw(x, feat('LineString', v.line), null, c.waterl, Math.max(.8, 2.5 - v.k * .24)); for (const z of M.lakes) if (nearRing(z)) draw(x, feat('Polygon', [z]), c.water, c.waterl, .8);
      }
      for (const f of others) draw(x, f, null, c.soft, .6); draw(x, I.fa, null, c.ink, 1.1); draw(x, I.fd, null, c.ink, 1.1); this.names(x, S);
    });
    return S;
  }
  /** Country, capital and city names, placed so that they do not cover each other or the front. */
  names(x, S) {
    const { W, H, c } = this, I = S.I, box = [], hits = (a, b, w, h) => box.some(q => a < q[0] + q[2] && q[0] < a + w && b < q[1] + q[3] && q[1] < b + h), text = (t, X, Y, font, col, halo) => { x.font = font; x.lineJoin = 'round'; x.lineWidth = halo; x.strokeStyle = c.paper; x.globalAlpha = .9; x.strokeText(t, X, Y); x.globalAlpha = 1; x.fillStyle = col; x.fillText(t, X, Y); };
    const place = (q, name, r, font, h, col, dot) => { x.font = font; const w = x.measureText(name).width; for (const [dx, dy] of [[r + 5, h * .36], [-r - 5 - w, h * .36], [-w / 2, -r - 6], [-w / 2, r + h]]) { const X = q[0] + dx, Y = q[1] + dy; if (X < 5 || X + w > W - 5 || Y - h < 4 || Y > H - 6 || (!S.wide && X < 130 && Y > H - 34) || hits(X - 2, Y - h, w + 4, h + 4)) continue; box.push([X - 2, Y - h, w + 4, h + 4], [q[0] - r - 1, q[1] - r - 1, r * 2 + 2, r * 2 + 2]); dot(); text(name, X, Y, font, col, 3); return true; } return false; };
    if (S.axes) for (const a of S.axes) box.push([a.a[0] * S.g - 34, a.a[1] * S.g - 34, 68, 68]);
    for (const [q, n] of [[S.capD, I.def], [S.capA, I.att]]) if (q) { const dot = () => { x.fillStyle = c.paper; x.strokeStyle = c.ink; x.lineWidth = 2; x.beginPath(); x.arc(q[0], q[1], 3.8, 0, TAU); x.fill(); x.stroke(); }; if (!place(q, n.capital, 4, '650 13.5px Archivo, sans-serif', 13, c.ink, dot)) dot(); }
    for (const [m, n, s] of [[S.md, I.def, this.defSide], [S.ma, I.att, this.attSide]]) { // the country name goes where its land is widest and the front is far
      x.font = '720 16px Archivo, sans-serif'; const w = x.measureText(n.name).width, ok = (X, Y) => X > 0 && Y > 0 && X < W && Y < H && m[(Y / S.g | 0) * S.gw + (X / S.g | 0)]; let best = -1, at = null;
      for (let Y = 24; Y < H - 12; Y += 11) for (let X = 8 + w / 2; X < W - 8 - w / 2; X += 13) { if (!ok(X, Y - 5) || hits(X - w / 2 - 4, Y - 16, w + 8, 22) || (X - w / 2 < 130 && Y > H - 40)) continue; let v = 0; for (const [a, b] of [[-.5, 0], [.5, 0], [-.25, 0], [.25, 0], [0, -14], [0, 14], [-.5, -14], [.5, -14], [-.5, 14], [.5, 14], [0, -32], [0, 32]]) v += ok(X + a * w, Y - 5 + b) ? 1 : 0; v += Math.min(1.5, Math.hypot(X - S.hit[0], Y - S.hit[1]) / 150) - Math.hypot(X - W / 2, Y - H / 2) / 900; if (v > best) { best = v; at = [X, Y]; } }
      if (at && best > 3) { box.push([at[0] - w / 2 - 4, at[1] - 16, w + 8, 22]); text(n.name, at[0] - w / 2, at[1], '720 16px Archivo, sans-serif', c[s], 4); } else if (!S.wide && I.r.type !== 'far' && m.some(v => v)) { const h = s === this.attSide ? S.homeA : S.homeD, X = clamp(h[0] - w / 2, 8, W - w - 8), Y = clamp(h[1] + 5, 22, H - 44); if (!hits(X, Y - 14, w, 18)) { box.push([X, Y - 16, w, 22]); text(n.name, X, Y, '720 16px Archivo, sans-serif', c[s], 4); } } }
    if (S.wide) return; let k = 0; const most = W > 560 ? 9 : 5; for (const q of this.war.map.cities) { if (k >= most) break; if ((q.iso !== I.def.iso && q.iso !== I.att.iso) || q.name === I.def.capital || q.name === I.att.capital) continue; const p = S.P(q.at); if (!p || p[0] < 8 || p[1] < 8 || p[0] > W - 8 || p[1] > H - 8) continue; const dot = () => { x.fillStyle = c.ink; x.beginPath(); x.arc(p[0], p[1], 2.2, 0, TAU); x.fill(); }; if (hits(p[0] - 4, p[1] - 4, 8, 8)) continue; if (place(p, q.name, 2, '500 12px Archivo, sans-serif', 11, c.soft, dot)) k++; }
  }
  /** Distance from the border or landing place, measured through the defender’s land, and the axes along which the armies stand. */
  frontField(S) {
    const { I, g, gw, gh, md, ma, targets, pxkm } = S, land = I.r.type === 'land', kmc = g / pxkm, hx = S.hit[0] / g, hy = S.hit[1] / g, near = (i, m, r) => { const x = i % gw, y = i / gw | 0; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < gw && Y < gh && m(Y * gw + X)) return true; } return false; };
    const fw = land ? Math.max(80, I.D * 1.05) / kmc : 52 / g, inside = targets.filter(i => Math.hypot(i % gw - hx, (i / gw | 0) - hy) < fw); let src = inside.filter(i => near(i, land ? j => ma[j] : j => !md[j], land ? 2 : 1)); if (!src.length) src = [targets.reduce((m, i) => { const d = Math.hypot(i % gw - hx, (i / gw | 0) - hy); return d < m[0] ? [d, i] : m; }, [Infinity, targets[0]])[1]];
    const F = new Float32Array(gw * gh).fill(Infinity), Q = [[]], step = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]]; for (const i of src) { F[i] = 0; Q[0].push(i); }
    for (let b = 0; b < Q.length; b++) for (const i of Q[b] || []) { if (F[i] < b * .5 - .51) continue; const x = i % gw, y = i / gw | 0; for (const [dx, dy, k] of step) { const X = x + dx, Y = y + dy, j = Y * gw + X; if (X < 0 || Y < 0 || X >= gw || Y >= gh || !md[j]) continue; const d = F[i] + k; if (d < F[j] - 1e-4) { F[j] = d; const q = Math.floor(d * 2); (Q[q] ||= []).push(j); } } }
    const n = noise(this.seed), s = 1 / Math.max(5, I.D * .28 / kmc); for (let i = 0; i < F.length; i++) if (F[i] < Infinity) F[i] = F[i] * kmc * (1 + .34 * n((i % gw) * s, (i / gw | 0) * s)); S.F = F;
    const dir = Math.atan2(S.homeD[1] / g - hy, S.homeD[0] / g - hx) || 0, px = -Math.sin(dir), py = Math.cos(dir), inView = src.filter(i => { const x = i % gw * g, y = (i / gw | 0) * g; return x > 34 && y > 34 && x < this.W - 34 && y < this.H - 40; }), pr = (inView.length > 5 ? inView : src).map(i => [(i % gw - hx) * px + ((i / gw | 0) - hy) * py, i]).sort((a, b) => a[0] - b[0]), K = targets.length < 90 ? 1 : land ? this.W > 560 ? 4 : 3 : 3, wide = pr.at(-1)[0] - pr[0][0], gapc = land ? clamp(wide / K, 38 / g, 110 / g) : 38 / g, mid = land ? pr[pr.length >> 1][0] : 0; S.dir = [Math.cos(dir), Math.sin(dir)]; S.across = [px, py];
    S.axes = Array.from({ length: K }, (_, k) => { const o = mid + (k - (K - 1) / 2) * gapc, [t, i] = pr.reduce((m, q) => Math.abs(q[0] - o) < Math.abs(m[0] - o) ? q : m), miss = o - t; return { a: [i % gw + .5 + px * miss, (i / gw | 0) + .5 + py * miss], o: o + hx * px + hy * py }; }); S.len = 0;
  }
  /** Where the units stand: on the front, spread out along it and facing across it. */
  stand(S, x, t) {
    if (S.pos && t === S.at) return S.pos; const { F, gw, gh, g, md, ma, axes, across } = S, kmc = g / S.pxkm, lo = x - .6 * kmc, hi = x + 1.7 * kmc, cand = [], m = 32 / g, val = (X, Y, f) => { if (X < 0 || Y < 0 || X >= gw || Y >= gh) return f; const i = Y * gw + X; return md[i] && F[i] < Infinity ? F[i] : ma[i] ? -4 * kmc : f; };
    for (let i = 0; i < F.length; i++) if (F[i] >= lo && F[i] < hi) { const X = i % gw, Y = i / gw | 0; if (X > m && Y > m && X < gw - m && Y < gh - m - 2) cand.push([X, Y, X * across[0] + Y * across[1], F[i]]); }
    const old = S.pos, near = old && t > S.at && t - S.at < 1.2, used = [], out = []; for (const k of axes.map((_, k) => k).sort((p, q) => Math.abs(p - (axes.length - 1) / 2) - Math.abs(q - (axes.length - 1) / 2))) {
      const ax = axes[k], ref = near ? old[k] : null; let best = Infinity, b = null; for (const q of cand) { let c = Math.abs(q[2] - ax.o) + .15 * Math.hypot(q[0] - ax.a[0], q[1] - ax.a[1]); if (ref) c += .5 * Math.hypot(q[0] - ref.x / g, q[1] - ref.y / g); if (c >= best) continue; for (const u of used) if (Math.hypot(q[0] - u[0], q[1] - u[1]) * g < 35) { c += 500; break; } if (c < best) { best = c; b = q; } }
      if (b && best >= 500 && used.length) { out[k] = null; continue; } // the front is too short for one more unit
      if (!b) { out[k] = old && old[k] ? old[k] : { x: ax.a[0] * g, y: ax.a[1] * g, ux: S.dir[0], uy: S.dir[1] }; used.push([out[k].x / g, out[k].y / g]); continue; } used.push(b);
      let ux = 0, uy = 0; for (const d of [2, 4, 6]) { ux += (val(b[0] + d, b[1], b[3]) - val(b[0] - d, b[1], b[3])) / d; uy += (val(b[0], b[1] + d, b[3]) - val(b[0], b[1] - d, b[3])) / d; } let l = Math.hypot(ux, uy); if (l < 1e-6) { [ux, uy] = S.dir; l = 1; } let q = { x: (b[0] + .5) * g, y: (b[1] + .5) * g, ux: ux / l, uy: uy / l };
      if (ref) { const e = .16, h = z => lerp(ref[z], q[z], e), v = Math.hypot(h('ux'), h('uy')) || 1; q = { x: h('x'), y: h('y'), ux: h('ux') / v, uy: h('uy') / v }; } out[k] = q;
    }
    S.at = t; return (S.pos = out);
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

  // ---------- missiles and aircraft, planned once so that a replay looks the same ----------
  planArcs() {
    const w = this.war, out = [], real = this.scenes[0].kind === 'real'; if (w.field === 'sea') { w.trace.forEach((t, i) => { for (const s of ['a', 'b']) { const p = s === 'a' ? t.sx / t.sx0 : t.sy / t.sy0, n = Math.round(1 + 3 * p); for (let k = 0; k < n; k++) out.push({ w: i + hash(i, k, s === 'a' ? 5 : 9), d: 1.1, s, k: hash(i, k + 7, 3), m: hash(i, k + 17, 4), leak: hash(i, k, 77) < .45, fly: false }); } }); return out; }
    w.trace.forEach((t, i) => { for (const s of ['a', 'b']) { const v = t[s], u = v.use || 0, side = real ? (s === 'a' ? this.attSide : this.defSide) : s, n = Math.min(4, Math.round(Math.log2(1 + u / 5))), leak = u > 0 ? v.hit / u : 0; for (let k = 0; k < n; k++) out.push({ w: i + (k + hash(i, k, s === 'a' ? 31 : 37)) / n, d: 1.5, s: side, by: s, k: hash(i, k + 50, 3), m: hash(i, k + 60, 4), leak: hash(i, k + 70, s === 'a' ? 5 : 6) < leak, fly: false }); const f = Math.min(3, Math.round(Math.log2(1 + v.A * (real && s === 'a' ? w.reach.air : 1) / 60))); for (let k = 0; k < f; k++) if (hash(i, k + 80, s === 'a' ? 1 : 2) < .75) out.push({ w: i + hash(i, k + 90, s === 'a' ? 1 : 2), d: 2, s: side, by: s, k: hash(i, k + 100, 3), m: hash(i, k + 110, 4), leak: true, fly: true, deep: .35 + .6 * v.sup }); } }); return out;
  }

  // ---------- one frame ----------
  render(week) {
    if (!this.war) return; if (this.size()) { const w = this.war; this.load(w); }
    const { ctx, W, H, dpr, c } = this, T = this.war.trace, n = T.length, t = clamp(week, 0, n), i = Math.min(n - 1, Math.floor(t)), f = t >= n ? 1 : t - i, now = T[i], before = T[i - 1], x = lerp(before ? before.x || 0 : 0, now.x || 0, ease(f)); this.week = week;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1;
    let S = this.scenes[0], landed = now.landed || (this.war.end.how === 'thrown' && i >= n - 1); if (this.scenes[1] && landed) S = this.scenes[1];
    ctx.drawImage(S.base, 0, 0, W, H);
    if (S.kind === 'land') this.drawLand(S, x, now, t); else if (S.kind === 'sea') this.drawSea(S, i, f, t); else this.drawReal(S, x, now, t, landed);
    this.drawScale(S);
  }
  drawLand(S, x, now, t) {
    const { ctx, W, H, c } = this, X = y => W / 2 + (x + S.n(y * .016, 3) * 14 + S.n(y * .05, t * .12) * 4) * S.pk, line = () => { for (let y = -4; y <= H + 4; y += 6) y < 0 ? ctx.moveTo(X(y), y) : ctx.lineTo(X(y), y); };
    ctx.globalAlpha = .13; ctx.fillStyle = c.a; ctx.beginPath(); line(); ctx.lineTo(0, H + 4); ctx.lineTo(0, -4); ctx.fill(); ctx.fillStyle = c.b; ctx.beginPath(); line(); ctx.lineTo(W, H + 4); ctx.lineTo(W, -4); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = c.paper; ctx.lineWidth = 6; ctx.beginPath(); line(); ctx.stroke(); ctx.strokeStyle = c.ink; ctx.lineWidth = 2.6; ctx.beginPath(); line(); ctx.stroke();
    this.drawArcs(t, a => { const L = a.s === 'a', y0 = H * (.12 + .76 * a.k), y1 = H * (.1 + .8 * a.m), dp = a.fly ? a.deep * .34 : .12 + a.k * .26; return [[L ? W * .05 : W * .95, y0], [X(y1) + (L ? 1 : -1) * W * dp, y1]]; });
    const rows = 4; for (let k = 0; k < rows; k++) { const y = H * (k + .5) / rows + 4, fx = X(y); this.unit(fx - 27, y, 'a', ['arm', 'inf', 'inf', 'arm'][k], 1 - now.a.strain); this.unit(fx + 27, y, 'b', ['inf', 'arm', 'inf', 'arm'][k], 1 - now.b.strain); }
    for (const k of [.28, .72]) { this.unit(X(H * k) - 74, H * k, 'a', 'art', now.a.m); this.unit(X(H * k) + 74, H * k, 'b', 'art', now.b.m); }
  }
  drawSea(S, i, f, t) {
    const { ctx, W, H, c } = this, T = this.war.trace, p = (k, k0) => { const a = i ? T[i - 1][k] : T[0][k0], b = T[i][k]; return lerp(a, b, f) / T[0][k0]; }, pa = p('sx', 'sx0'), pb = p('sy', 'sy0'), N = 9, ship = (k, s) => { const L = s === 'a', col = k % 3, row = (k / 3) | 0, bob = Math.sin(t * 1.6 + k * 2) * 2.2, adv = Math.min(1, t / 3) * W * .045; return [(L ? W * (.2 + col * .062) + adv : W * (.8 - col * .062) - adv) + (row % 2 ? 9 : 0), H * (.2 + row * .29) + col * 9 + bob]; };
    this.drawArcs(t, a => { const from = ship(Math.floor(a.k * N), a.s), to = ship(Math.floor(a.m * N), a.s === 'a' ? 'b' : 'a'); return [from, to]; });
    for (const s of ['a', 'b']) { const v = (s === 'a' ? pa : pb) * N; for (let k = 0; k < N; k++) { const q = clamp(v - k, 0, 1), [X, Y] = ship(k, s); this.ship(X, Y, s, q); } }
  }
  drawReal(S, x, now, t, landed) {
    const { ctx, W, H, c } = this, I = S.I, at = this.attSide, de = this.defSide;
    if (!S.wide && landed && S.F && x > 0) {
      if (!S.ov) { S.ov = document.createElement('canvas'); S.ov.width = S.gw; S.ov.height = S.gh; S.ox = S.ov.getContext('2d'); S.im = S.ox.createImageData(S.gw, S.gh); const z = document.createElement('canvas').getContext('2d'); z.fillStyle = c[at]; z.fillRect(0, 0, 1, 1); S.rgb = z.getImageData(0, 0, 1, 1).data; }
      const d = S.im.data, F = S.F; for (let i = 0; i < F.length; i++) { const v = clamp((x - F[i]) * S.pxkm / S.g + .5, 0, 1) * 118; d[i * 4] = S.rgb[0]; d[i * 4 + 1] = S.rgb[1]; d[i * 4 + 2] = S.rgb[2]; d[i * 4 + 3] = v; } S.ox.putImageData(S.im, 0, 0);
      ctx.save(); S.clip(ctx); ctx.imageSmoothingEnabled = true; ctx.drawImage(S.ov, 0, 0, S.gw * S.g, S.gh * S.g); ctx.restore();
      ctx.lineCap = 'round'; ctx.strokeStyle = c.paper; ctx.lineWidth = 6; ctx.beginPath(); contour(F, S.gw, S.gh, x, ctx, S.g); ctx.stroke(); ctx.strokeStyle = c.ink; ctx.lineWidth = 2.6; ctx.beginPath(); contour(F, S.gw, S.gh, x, ctx, S.g); ctx.stroke();
    }
    const sea = I.r.type !== 'land'; if (sea && (I.r.navy > .02 || !S.wide)) this.route(S, now, t);
    this.drawArcs(t, a => { const mine = a.s === at, tg = S.targets, q = tg.length ? tg[Math.floor(a.k * tg.length)] : 0, target = tg.length ? [(q % S.gw + .5) * S.g, ((q / S.gw | 0) + .5) * S.g] : S.homeD, base = S.wide ? [S.homeA[0] + (a.m - .5) * 30, S.homeA[1] + (a.k - .5) * 24] : [lerp(S.from[0], S.homeA[0], .3 + .5 * a.m), lerp(S.from[1], S.homeA[1], .3 + .5 * a.m) + (a.k - .5) * 40], home = S.capD || S.homeD; return mine ? [base, target] : [[lerp(home[0], S.hit[0], a.m * .4), lerp(home[1], S.hit[1], a.m * .4)], S.wide ? base : [lerp(S.hit[0], base[0], .3 + .8 * a.k), lerp(S.hit[1], base[1], .3 + .8 * a.k)]]; });
    if (!S.wide && S.axes) this.stand(S, Math.max(0, x), t).forEach((u, k) => {
      if (!u) return; const { x: X, y: Y, ux, uy } = u, kind = ['inf', 'arm', 'arm', 'inf'][k], off = 21;
      if (!sea || landed) this.unit(X - ux * off, Y - uy * off, at, kind, 1 - now.a.strain); this.unit(X + ux * off, Y + uy * off, de, ['arm', 'inf', 'inf', 'arm'][k], 1 - now.b.strain);
    });
  }
  route(S, now, t) {
    const { ctx, c } = this, I = S.I, at = this.attSide, de = this.defSide, a = clamp((now.sx || 0) / (now.sx0 || 1), 0, 1), b = clamp((now.sy || 0) / (now.sy0 || 1), 0, 1), total = S.len ||= length(I.path); if (I.r.navy <= .02 && I.r.type === 'far') return;
    if (!S.trail) { S.trail = []; const n = S.wide ? 90 : 60, far = S.wide ? total : Math.min(total, S.I.D * 3 + 400); for (let k = 0; k <= n; k++) { const q = S.P(before(I.path, far * (1 - k / n))); if (q) S.trail.push(q); } }
    ctx.setLineDash([5, 5]); ctx.strokeStyle = c.waterd; ctx.lineWidth = 1.4; ctx.beginPath(); S.trail.forEach(([X, Y], k) => { const p = S.trail[k - 1]; p && Math.hypot(X - p[0], Y - p[1]) < 120 ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke(); ctx.setLineDash([]);
    const go = ease(clamp(t / 4, 0, 1)), px = k => k / S.pxkm, view = Math.min(this.W, this.H) * .42, spot = km => S.P(before(I.path, clamp(km, 0, total))) || S.from, P = spot(S.wide ? lerp(total * .9, Math.max(px(95), total * .1), go) : Math.min(total * .62, px(lerp(view, 92, go)))), Q = spot(px(S.wide ? 42 : 36)), an = Math.atan2(Q[1] - P[1], Q[0] - P[0]) || 0, nx = -Math.sin(an), ny = Math.cos(an);
    for (let k = 0; k < 4; k++) { const o = (k - 1.5) * (S.wide ? 11 + 10 * Math.abs(nx) : 15 + 13 * Math.abs(nx)), z = S.wide ? .78 : 1; this.ship(P[0] + nx * o, P[1] + ny * o, at, clamp(a * 4.4 - k, 0, 1), z); this.ship(Q[0] + nx * o, Q[1] + ny * o, de, clamp(b * 4.4 - k, 0, 1), z); }
  }
  drawArcs(t, ends) {
    const { ctx, c } = this; for (const a of this.arcs) {
      if (t < a.w || t > a.w + a.d) continue; const u = (t - a.w) / a.d, e = ends(a); if (!e) continue; const [[x0, y0], [x1, y1]] = e, L = Math.hypot(x1 - x0, y1 - y0), lift = Math.min(70, L * .28), P = q => [lerp(x0, x1, q), lerp(y0, y1, q) - lift * 4 * q * (1 - q)], stop = a.leak ? 1 : .55 + .3 * a.m, col = c[a.s];
      if (a.fly) { const q = u < .5 ? ease(u * 2) : ease(2 - u * 2), [X, Y] = P(q), [X2, Y2] = P(clamp(q + (u < .5 ? .02 : -.02), 0, 1)); this.plane(X, Y, Math.atan2(Y2 - Y, X2 - X), a.s); continue; }
      const q = Math.min(stop, u * 1.35), tail = Math.max(0, q - .22); ctx.strokeStyle = col; ctx.lineWidth = 1.7; ctx.lineCap = 'round'; ctx.globalAlpha = .85; ctx.beginPath(); for (let k = 0; k <= 6; k++) { const [X, Y] = P(lerp(tail, q, k / 6)); k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } if (q < stop || u * 1.35 < stop + .1) ctx.stroke();
      if (q >= stop) { const v = clamp((u * 1.35 - stop) / (1.35 - stop), 0, 1), [X, Y] = P(stop); ctx.globalAlpha = 1 - v; if (a.leak) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X, Y, 3 + v * 9, 0, TAU); ctx.fill(); ctx.fillStyle = c.paper; ctx.beginPath(); ctx.arc(X, Y, 1.5 + v * 5, 0, TAU); ctx.fill(); } else { ctx.strokeStyle = c.ink; ctx.lineWidth = 1.6; const r = 4 + v * 2; ctx.beginPath(); ctx.moveTo(X - r, Y - r); ctx.lineTo(X + r, Y + r); ctx.moveTo(X + r, Y - r); ctx.lineTo(X - r, Y + r); ctx.stroke(); } }
      ctx.globalAlpha = 1;
    }
  }
  // ---------- symbols ----------
  unit(x, y, s, kind, strength) {
    const { ctx, c } = this, v = clamp(strength, 0, 1); x = clamp(x, 16, this.W - 16); y = clamp(y, 15, this.H - 22); ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.globalAlpha = .45 + .55 * Math.min(1, v * 2.2); ctx.lineWidth = 1.9; ctx.lineJoin = 'round'; ctx.strokeStyle = c[s]; ctx.fillStyle = c[s + 's'];
    ctx.beginPath(); if (s === 'a') ctx.rect(-12, -8, 24, 16); else { ctx.moveTo(0, -12.5); ctx.lineTo(12.5, 0); ctx.lineTo(0, 12.5); ctx.lineTo(-12.5, 0); ctx.closePath(); } ctx.fill(); ctx.stroke();
    ctx.beginPath(); if (kind === 'inf') { if (s === 'a') { ctx.moveTo(-12, -8); ctx.lineTo(12, 8); ctx.moveTo(12, -8); ctx.lineTo(-12, 8); } else { ctx.moveTo(-6.2, -6.2); ctx.lineTo(6.2, 6.2); ctx.moveTo(6.2, -6.2); ctx.lineTo(-6.2, 6.2); } ctx.stroke(); } else if (kind === 'arm') { ctx.ellipse(0, 0, 6.8, 3.6, 0, 0, TAU); ctx.stroke(); } else { ctx.arc(0, 0, 2.9, 0, TAU); ctx.fillStyle = c[s]; ctx.fill(); }
    ctx.globalAlpha = 1; const by = s === 'a' ? 11 : 15; ctx.fillStyle = c.paper; ctx.fillRect(-12, by, 24, 4); ctx.fillStyle = c[s]; ctx.fillRect(-12, by, 24 * v, 4); ctx.strokeStyle = c.ink; ctx.lineWidth = .7; ctx.strokeRect(-12, by, 24, 4); ctx.restore();
  }
  plane(x, y, a, s) { const { ctx, c } = this; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = c[s]; ctx.strokeStyle = c.paper; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(1, -1.6); ctx.lineTo(-3, -7); ctx.lineTo(-5, -7); ctx.lineTo(-3, -1.5); ctx.lineTo(-7, -1.2); ctx.lineTo(-8.5, -3.6); ctx.lineTo(-10, -3.6); ctx.lineTo(-9, 0); ctx.lineTo(-10, 3.6); ctx.lineTo(-8.5, 3.6); ctx.lineTo(-7, 1.2); ctx.lineTo(-3, 1.5); ctx.lineTo(-5, 7); ctx.lineTo(-3, 7); ctx.lineTo(1, 1.6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ship(x, y, s, q, z = 1) { if (q <= 0) return; const { ctx, c } = this, d = s === 'a' ? 1 : -1; ctx.save(); ctx.translate(x, y + (1 - q) * 5); ctx.scale(d * z, z); ctx.globalAlpha = q; ctx.fillStyle = c[s]; ctx.strokeStyle = c.paper; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(13, 0); ctx.lineTo(9, 5.5); ctx.lineTo(-10, 5.5); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.rect(-7, -4, 9, 4); ctx.rect(-3.5, -8.5, 2, 5); ctx.rect(4, -2.4, 5, 1.6); ctx.fill(); ctx.restore(); }
  drawScale(S) { if (!S.pxkm || S.wide) return; const { ctx, c, H } = this, nice = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].filter(k => k * S.pxkm < 110).at(-1) || 5, w = nice * S.pxkm, x = 12, y = H - 13; ctx.font = '600 12px Archivo, sans-serif'; ctx.lineWidth = 5; ctx.strokeStyle = c.paper; ctx.globalAlpha = .85; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); ctx.globalAlpha = 1; ctx.strokeStyle = c.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y - 4); ctx.stroke(); const t = nice >= 1000 ? `${nice / 1000},000 km` : `${nice} km`; ctx.lineWidth = 3; ctx.strokeStyle = c.paper; ctx.strokeText(t, x, y - 8); ctx.fillStyle = c.ink; ctx.fillText(t, x, y - 8); }
}
