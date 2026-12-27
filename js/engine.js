// The war model. It runs in the browser (view 2) and in Node (the ranking), so both always use the same rules.
// One war is played week by week: air, long-range strikes, sea, ground, ammunition, losses.
// Nothing here is a forecast. It turns public counts and stated judgements into a consistent comparison.

// ---------- 1. Turning a nation's record into starting strength ----------
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

/** Starting strength of one nation. `opt.help`: partners send weapons, `opt.drones`: drone multiplier. */
export function derive(n, opt = {}) {
  const a = n.assets, m = n.model, j = n.judged, s = n.scores;
  const ready = 0.30 + 0.055 * j.operate;                                    // share of equipment that works today
  const q = Math.pow(0.6 + 0.04 * j.operate + 0.02 * (j.combat - 3) + 0.02 * (j.c2 - 5), 1.5); // skill of the force
  let T = a.act * m.gshare, res = a.res * m.ures;                             // thousand soldiers: active ground force, usable reserve
  let F = m.landq * (a.tank + 0.55 * a.ifv + 0.2 * a.apc + 0.8 * a.arty) * ready; // ground firepower, in modern tanks
  F = Math.min(F, 9 * (T + 0.5 * res));                                       // equipment without crews does not count
  let dr = 4 * Math.exp(0.93 * (j.drone - 3));                                // drone firepower, in modern tanks
  if (n.iso === 'UKR') dr = 2600; if (n.iso === 'RUS') dr = 2300;
  let drMax = Math.max(dr, dr * 0.5 + 9 * Math.pow(j.remake, 1.7) * Math.pow(n.budget / 50, 0.25));
  if (n.iso === 'UKR' || n.iso === 'RUS') drMax = dr;                          // already on a war footing
  let A = (a.f5 * 2.2 + (a.cbt - a.f5) * m.g4) * ready * (0.9 + 0.035 * j.c2); // combat aircraft, in modern fighters
  let D = a.adn * Math.pow(j.defend / 6, 2.5);                                // air defence batteries, by quality
  const M = 4 * Math.exp(0.5 * m.strike); let Mp = M * (0.004 + 0.003 * j.remake); // long-range missiles and drones, weekly output
  const nav = (a.cap * 25 + a.major * 6) * ready + 0.02 * dr + 1;
  let aw = Math.max(1.5, 1.5 + j.remake + m.ammoAdj), ap = Math.max(0.05, j.remake * 0.115 - 0.15); // weeks of ammunition in store, share of weekly need produced
  const lim = 0.20 + 0.05 * s.will + 0.008 * (s.unity - 5);                   // share of the army that can be lost before it breaks
  const ind = Math.sqrt(m.area * 1000) / 10 + 8 * j.remake + 4;
  const depth = Math.min(500, Math.max(8, 0.4 * Math.sqrt(m.area * 1000)));   // km an invader must advance
  let mob = 0.35 * Math.pow(n.pop, 0.7) * s.will / 5, Fr = F * (0.002 + 0.0018 * j.remake);
  if (n.iso === 'UKR' && !opt.help) { T *= 0.85; ap *= 0.55; dr *= 0.55; drMax *= 0.55; D *= 0.55; Fr *= 0.5; Mp *= 0.6; mob *= 0.8; } // foreign money and shells cut off
  else if (n.iso === 'UKR') { ap = 0.80; aw = 6; }
  else if (opt.help) { const h = n.help; ap += 0.30 * h; aw += 2 * h; D *= 1 + 0.3 * h; Fr += F * 0.004 * h; dr *= 1 + 0.15 * h; drMax *= 1 + 0.25 * h; }
  const k = opt.drones || 1;
  return { T, res, mob, F, Fr, dr: dr * k, drMax: drMax * k, A, D, M, Mp, nav, aw, ap, q, lim, ind, depth, home: 1.3 * m.terrain, ew: s.cyber, self: s.supply / 10, c2: j.c2, strike: m.strike, defend: j.defend, remake: j.remake, will: s.will, unity: s.unity, aid: opt.help ? n.help : 0, youth: n.youth, most: 90 * n.pop };
}

// Random spread around each starting value: public counts are uncertain, and so is war.
const SPREAD = { T: .08, res: .10, mob: .15, F: .18, Fr: .15, dr: .30, drMax: .30, A: .15, D: .25, M: .30, Mp: .20, nav: .15, aw: .30, ap: .20, q: .09, lim: .15, ind: .15 };
const RULES = { kad: 10, kc: 5, dr: 1, leak: 2.3, thr: 1.3, v: 25, ct: .0075, cair: .025, cap: 1 };
const RSPREAD = { kad: .25, kc: .25, dr: .30, leak: .25, thr: .05, v: .25, ct: .20, cair: .25, cap: .10 };
const SK = Object.keys(SPREAD), RK = Object.keys(RULES);

// ---------- 2. Distance and contact ----------
export function km(a, b) {
  const r = Math.PI / 180, p1 = a.model.lat * r, p2 = b.model.lat * r, d = (a.model.lon - b.model.lon) * r;
  return 6371 * Math.acos(Math.min(1, Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(d)));
}
export function contact(a, b, geo) {
  const k = [a.iso, b.iso].sort().join('-');
  if (geo.land.has(k)) return { type: 'land', d: Math.min(400, km(a, b)) };
  if (geo.narrow.has(k)) return { type: 'narrow', d: Math.min(500, Math.max(150, km(a, b) * 0.6)) };
  return { type: 'far', d: Math.max(500, km(a, b) - 0.35 * (Math.sqrt(a.model.area * 1000) + Math.sqrt(b.model.area * 1000))) };
}
/** What part of a's forces can reach b's homeland. */
export function reach(a, b, geo) {
  const { type, d } = contact(a, b, geo), A = a.assets, m = a.model, us = a.iso === 'USA', sea = m.sea && b.model.sea;
  let air = type === 'land' ? 1 : .85;
  if (type === 'far') air = Math.max(d < 700 ? 1 : Math.exp(-(d - 700) / (A.lift < 8 ? 900 : 1300)), us ? .30 : .05 * A.cap * m.bw);
  const missile = d <= A.rng ? 1 : Math.exp(-3 * (d - A.rng) / A.rng);
  let navy = !sea ? 0 : d < 800 ? 1 : m.bw * Math.exp(-(d - 800) / 12000);
  if (A.major + A.cap === 0 && type !== 'land') navy = Math.min(navy, .1);
  const lift = !sea ? 0 : A.lift * (type === 'narrow' ? 3 : d < 3000 ? 1 : us ? .9 : .5);
  return { type, d, share: .7, lift, air, missile, navy };
}

// ---------- 3. Random numbers that can be replayed ----------
export function rng(seed) {
  let a = seed >>> 0 || 1, b = 0x9E3779B9 ^ a, c = 0x243F6A88, d = 1, spare = null;
  const u = () => { const t = (((a + b) | 0) + d) | 0; d = (d + 1) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (c << 21) | (c >>> 11); c = (c + t) | 0; return (t >>> 0) / 4294967296; };
  for (let i = 0; i < 12; i++) u();
  return () => { // normal distribution
    if (spare !== null) { const s = spare; spare = null; return s; }
    let x, y, s; do { x = 2 * u() - 1; y = 2 * u() - 1; s = x * x + y * y; } while (s >= 1 || s === 0);
    s = Math.sqrt(-2 * Math.log(s) / s); spare = y * s; return x * s;
  };
}
function shake(p, r, noise) { const o = { ...p }; for (const k of SK) o[k] = p[k] * Math.exp(noise * SPREAD[k] * r()); return o; }
function shakeRules(r, noise) { const o = {}; for (const k of RK) o[k] = RULES[k] * Math.exp(noise * RSPREAD[k] * r()); return o; }
const start = p => ({ p, T: p.T, pool: p.res, F: p.F, Dr: p.dr, A: p.A, D: p.D, M: p.M, S: p.aw, m: 1, cum: 0, tot: p.T + p.res, cas: 0, sup: 0, L: 0, hit: 0, jam: 1, dry: 0, gr: 1, fill: 1, care: 1, tired: 0, hurt: 0, blows: 0, lost: 0 });

// ---------- 4. One week of war ----------
/** What caused each gain and loss so far. It is kept only for a run that is shown, and it never changes the result. */
const tally = () => ({ reserve: 0, recruits: 0, byGuns: 0, byDrones: 0, byPlanes: 0, healed: 0, gunsLost: 0, gunsNew: 0, airFight: 0, airDefence: 0, airBase: 0, airNew: 0, defStrike: 0, defPlanes: 0, dmgMissiles: 0, dmgPlanes: 0, repaired: 0 });
function air(a, b, g, rA, rM) {
  const Mp = a.p.Mp * a.gr; let use = Math.min(a.M, a.p.M / 10 + Mp); a.M = Math.max(0, a.M + Mp - use); use *= rM * Math.sqrt(a.jam); a.use = use;
  a.hit = use * (use / (use + g.leak * b.D + 1e-9));
  const X = a.A * a.p.q * rA, Y = b.A * b.p.q + g.kad * b.D, x = Math.pow(X + 1e-9, 1.5), y = Math.pow(Y + 1e-9, 1.5);
  a.sup = x / (x + y); a.cas = g.kc * X * a.sup * a.sup; if (a.k) a.sky = [X, b.A * b.p.q, g.kad * b.D, rA];
}
function airloss(a, b, g, exposed) {
  const PA = a.A * a.p.q + 1e-6, PB = b.A * b.p.q + 4 * b.D * a.sup;
  const f = g.cair * Math.pow(PB / PA, .8) * (.25 + a.sup * a.sup) * exposed + .0009 * b.hit;
  if (a.k) {
    const l = a.A * clamp(f, 0, .35) * a.care, base = .0009 * b.hit / (f + 1e-12), fight = b.A * b.p.q / (PB + 1e-12); a.k.airFight += l * (1 - base) * fight; a.k.airDefence += l * (1 - base) * (1 - fight); a.k.airBase += l * base;
    const m = .0010 * b.hit, n = .030 * b.sup * b.sup * Math.min(1, b.A * b.p.q / (PA + 1)), d = a.D * clamp(m + n, 0, .25) * a.care / (m + n + 1e-12); a.k.defStrike += d * m; a.k.defPlanes += d * n;
  }
  a.A *= 1 - clamp(f, 0, .35) * a.care; a.D *= 1 - clamp(.0010 * b.hit + .030 * b.sup * b.sup * Math.min(1, b.A * b.p.q / (PA + 1)), 0, .25) * a.care;
}
function supply(a, b, w, cut) {
  const long = clamp((w - 8) / 22, 0, 1) * cut * (1 - a.p.self);              // imports of fuel and food stop: felt after two months
  const pf = (1 / (1 + b.hit / a.p.ind)) * (1 - .5 * long), P = a.p.ap * pf * a.gr;
  a.S += P - 1; if (a.S > 0) a.m = 1; else { a.S = 0; a.m = clamp(P, .06, 1); if (!a.dry) a.dry = w + 1; }
  a.Dr = (a.p.dr + (a.p.drMax - a.p.dr) * (1 - Math.exp(-w / 26))) * (.4 + .6 * pf) * a.gr; a.F += a.p.Fr * pf * a.gr * a.fill; if (a.k) { a.k.gunsNew += a.p.Fr * pf * a.gr * a.fill; a.make = P; a.struck = 1 / (1 + b.hit / a.p.ind); a.long = long; }
  if (w >= 1 && w <= 10) { const add = Math.min(a.p.res / 10, a.pool); a.T += add; a.pool -= add; if (a.k) a.k.reserve += add; }
  if (w > 8) { const y = years(w), m = !y ? a.p.mob : a.tot < a.p.most ? a.p.mob * (1 + (a.p.youth - 1) * (1 + y) / 20) : 0; a.T += m; a.tot += m; if (a.k) a.k.recruits += m; }
  a.limit = a.p.lim * (1 - .25 * long) * (1 - a.tired);
}
// ---------- 4b. After the first year ----------
// Factories grow, destroyed industry is repaired, aircraft are used with more care, wounded soldiers return and people grow tired of the war.
// New tanks and guns mainly replace losses: an army that already has two and a half times its first stock takes no more.
const years = w => Math.max(0, (w - 52) / 52);                                // time beyond the first year, in years
function longwar(s, y, abroad) {
  const p = s.p, on = Math.min(1, 2 * y);
  s.gr = 1 + (.09 * p.remake + .25 * p.aid) * (1 - Math.exp(-y / 1.2)); s.care = 1 / (1 + 2 * y); s.fill = clamp(1 - (s.F / (p.F + 1e-9) - 1) / 1.5, 0, 1);
  if (s.k) { s.k.airNew += p.A * .00025 * p.remake * s.gr; s.k.healed += s.cum * .006 * on; }
  s.A += p.A * .00025 * p.remake * s.gr; s.D += p.D * (.0004 * p.remake + .002 * p.aid) * s.gr; s.cum *= 1 - .006 * on;
  s.tired = Math.min(.75, y * clamp((abroad ? .075 : .045) + .006 * (5 - p.will) + .006 * (5 - p.unity), .01, .16));
}
const repair = (s, y) => 1 - .035 * Math.min(1, 2 * y) * (.55 + .05 * s.p.remake + .3 * s.p.aid);   // share of the damage still there a week later
const teff = (T, cap) => cap * (1 - Math.exp(-T / cap));
function ground(a, arm, dr, aw, e, cap, g) {
  a.fp = a.F * a.m * arm; a.dp = a.Dr * (.5 + .5 * a.m) * g.dr * dr * a.jam; a.cp = a.cas * aw;
  a.L = a.p.q * Math.pow(teff(a.T, cap) + 1e-6, e) * Math.pow(a.fp + a.dp + a.cp + 1e-6, 1 - e);
}
function bleed(a, lo, def, g, cap, att, by) { // `by`: the side that causes the losses
  const r = Math.pow(clamp(lo / (a.L * def + 1e-9), .05, 12), .8), l = Math.min(g.ct * teff(a.T, cap) * r * att, .12 * a.T);
  if (a.k) { const f = l / (by.fp + by.dp + by.cp + 1e-9); a.k.byGuns += f * by.fp; a.k.byDrones += f * by.dp; a.k.byPlanes += f * by.cp; a.k.gunsLost += a.F * clamp(.009 * r * att, 0, .12); }
  a.T -= l; a.cum += l; a.lost += l; a.F *= 1 - clamp(.009 * r * att, 0, .12);
}
const jam = (a, b) => clamp(Math.exp(-.05 * (b.p.ew - a.p.ew)), .7, 1.25);      // electronic warfare: jamming the other side's drones
const strain = s => s.cum / (s.limit * s.tot);                                // 1 means the army breaks
const snap = s => ({ T: s.T, F: s.fp, Dr: s.dp, cas: s.cp, A: s.A, D: s.D, M: s.M, S: s.S, m: s.m, cum: s.cum, strain: strain(s), sup: s.sup, L: s.L, hit: s.hit, use: s.use, hurt: s.hurt, blows: s.blows, lost: s.lost, k: { ...s.k }, raw: s.F, dr: s.Dr, jam: s.jam, sky: s.sky, make: s.make, struck: s.struck, long: s.long, limit: s.limit, tot: s.tot, tired: s.tired });
function wound(a, b, rA, y) { const d = (b.hit + .05 * b.A * b.p.q * rA * b.sup * b.sup) / (a.p.ind * 9), left = y ? repair(a, y) : 1; a.k.dmgMissiles += b.hit / (a.p.ind * 9); a.k.dmgPlanes += d - b.hit / (a.p.ind * 9); a.k.repaired += (a.hurt + d) * (1 - left); a.blows += d; a.hurt = (a.hurt + d) * left; } // damage done by b to a
function surprise(s, v) { // a first strike catches part of the other side's aircraft and air defence on the ground
  const f = shock(s.p, v.p); v.A *= 1 - f; v.D *= 1 - f; v.M *= 1 - .8 * f; v.shock = f; }
export const shock = (p, q) => clamp(.10 + .015 * (p.c2 + p.strike - q.c2 - q.defend), .05, .25); // share lost by q when p strikes first

export const NUCLEAR = .85;                                                   // a nuclear state this close to collapse stops the run

// ---------- 5. The battlefields ----------
// Open plains or mountains: distance removed, both armies meet head on. Front > 0 means A has advanced (km).
function land(a, b, mt, g, o, tr) {
  const arm = mt ? .35 : 1, dr = mt ? .75 : 1, aw = mt ? .5 : 1, e = mt ? .65 : .5, cap = (mt ? 500 : 800) * g.cap, D = mt ? 90 : 150, k = mt ? 1.45 : 1.2; let x = 0;
  for (let w = 0; w < o.weeks; w++) {
    const y = years(w); if (y) { longwar(a, y, false); longwar(b, y, false); }
    air(a, b, g, 1, 1); air(b, a, g, 1, 1); if (tr) { wound(a, b, 1, y); wound(b, a, 1, y); } airloss(a, b, g, 1); airloss(b, a, g, 1); supply(a, b, w, .35); supply(b, a, w, .35);
    ground(a, arm, dr, aw, e, cap, g); ground(b, arm, dr, aw, e, cap, g);
    if (w < 4) { if (a.shock) a.L *= 1 - a.shock; if (b.shock) b.L *= 1 - b.shock; }
    const ra = a.L / (b.L * k), rb = b.L / (a.L * k), v = g.v * (mt ? .45 : 1);
    if (ra > g.thr) x += Math.min(120, v * Math.pow(ra - g.thr, 1.3)); else if (rb > g.thr) x -= Math.min(120, v * Math.pow(rb - g.thr, 1.3));
    const up = a.L >= b.L; bleed(a, b.L, up ? 1 : k, g, cap, up ? 1.35 : 1, b); bleed(b, a.L, up ? k : 1, g, cap, up ? 1 : 1.35, a);
    if (tr) tr.push({ w: w + 1, x: clamp(x, -D, D), D, a: snap(a), b: snap(b) });
    const ca = Math.max(strain(a), -x / D), cb = Math.max(strain(b), x / D); o.c = [ca, cb];                  // how close each side is to collapse
    const risk = !o.nuclear ? null : o.na && ca >= NUCLEAR && (!o.nb || ca >= cb) ? 'A' : o.nb && cb >= NUCLEAR ? 'B' : null;
    if (risk) return { win: null, how: 'nuclear', risk, week: w + 1, x, D };
    const ba = strain(a) > 1, bb = strain(b) > 1;
    if (x >= D || (bb && !ba)) return { win: 'A', how: x >= D ? 'front' : 'broke', week: w + 1, x, D };
    if (x <= -D || (ba && !bb)) return { win: 'B', how: x <= -D ? 'front' : 'broke', week: w + 1, x, D };
    if (ba && bb) return { win: null, how: 'bothbroke', week: w + 1, x, D };
  }
  const r = a.L / b.L, week = o.weeks;
  if (x > .3 * D || r > 1.7) return { win: 'A', how: 'ahead', week, x, D }; if (x < -.3 * D || r < 1 / 1.7) return { win: 'B', how: 'ahead', week, x, D };
  return { win: null, how: 'stalemate', week, x, D };
}
/** The parts of a side's strength at sea: ships, aircraft, missiles and drones. */
export const seaParts = (p, jam, rN = 1, rA = .8, rM = 1) => [p.q * p.nav * rN, p.q * .35 * p.A * rA, 1.2 * Math.min(p.M, p.M / 6) * rM * Math.sqrt(jam), .03 * p.dr * jam];
const seaPower = (s, rN, rA, rM) => s.p.q * (s.p.nav * rN + .35 * s.A * rA) + 1.2 * Math.min(s.M, s.p.M / 6) * rM * Math.sqrt(s.jam) + .03 * s.Dr * s.jam;
// Islands and sea: fleets, aircraft and missiles fight for control of the water.
function sea(a, b, g, o, tr) {
  let x = seaPower(a, 1, .8, 1) + 1, y = seaPower(b, 1, .8, 1) + 1; if (b.shock) y *= 1 - b.shock; if (a.shock) x *= 1 - a.shock; const x0 = x, y0 = y, W = Math.min(26, o.weeks);
  for (let w = 0; w < W; w++) {
    const dx = .07 * y, dy = .07 * x; x -= dx; y -= dy; o.c = [1 - x / x0, 1 - y / y0];
    if (tr) tr.push({ w: w + 1, sx: Math.max(0, x), sy: Math.max(0, y), sx0: x0, sy0: y0 });
    if (x < .3 * x0 && y < .3 * y0) return { win: null, how: 'bothsunk', week: w + 1 };
    if (y < .3 * y0 || x > 4 * y) return { win: 'A', how: 'navy', week: w + 1 }; if (x < .3 * x0 || y > 4 * x) return { win: 'B', how: 'navy', week: w + 1 };
  }
  const f = (x / x0) / (y / y0); return { win: f > 1.5 ? 'A' : f < 1 / 1.5 ? 'B' : null, how: f > 1.5 || f < 1 / 1.5 ? 'navyahead' : 'navystalemate', week: W };
}
// Real map: a attacks b's homeland over the real distance and border.
function invade(a0, b, r, g, o, tr) {
  const landed0 = r.type === 'land', D = b.p.depth, k = b.p.home, F0 = a0.F, cap = 800 * g.cap; let x = 0, dmg = 0, landed = landed0, tried = 0, landWeek = 0, sank = 0;
  const p = { ...a0.p }, a = { ...a0, p };
  if (landed0) { for (const f of ['res', 'mob', 'Fr']) p[f] *= r.share; a.T = a0.T * r.share; a.pool = a0.pool * r.share; a.F = F0 * r.share; a.tot = a.T + a.pool; }
  else { p.res = p.mob = p.Fr = 0; a.T = a.pool = a.F = 0; a.tot = 1e-3; }
  if (tr && landed0) Object.assign(tr.start.a, { T: a.T, pool: a.pool, F: a.F });     // the bars start with the army that takes part
  let sx = seaPower(a0, r.navy, r.air, r.missile) + .5, sy = seaPower(b, 1, .8, 1) + .05 * b.D * b.p.q + .5; const sx0 = sx, sy0 = sy;
  const blockB = r.navy * sx0 / (sx0 + sy0), blockA = landed0 ? .15 : .1;
  for (let w = 0; w < o.weeks; w++) {
    const y = years(w); if (y) { longwar(a, y, true); longwar(b, y, false); }
    air(a, b, g, r.air, r.missile); air(b, a, g, landed0 ? 1 : .8, landed0 ? 1 : Math.min(1, r.missile + .1)); airloss(a, b, g, r.air); airloss(b, a, g, r.air > .02 ? 1 : 0);
    supply(a, b, w, blockA); supply(b, a, w, blockB);
    if (!landed0 && r.navy + r.air + r.missile > .02) {
      const dx = .05 * sy * clamp(r.navy + r.air, 0, 1), dy = .05 * sx; sx = Math.max(.05 * sx0, sx - dx); sy = Math.max(.05 * sy0, sy - dy);
      if (!landed && w >= 3 && sx > 2.0 * sy && a.sup > .45 && r.lift > .5) {
        a.T = r.lift; a.F = Math.min(F0 * .35, r.lift * 7); ground(a, 1, 1, 1.6, .5, cap, g); ground(b, 1, 1, 1, .5, cap, g);
        if (a.L > .75 * b.L * k) { landed = true; tried = 1; landWeek = w + 1; a.tot = r.lift * 2.5; p.mob = r.lift * .06; } else { a.T = 0; a.F = 0; }
      }
    }
    dmg += (a.hit + .05 * a.A * a.p.q * r.air * a.sup * a.sup) / (b.p.ind * 9.0); if (y) dmg *= repair(b, y); if (tr) { wound(a, b, landed0 ? 1 : .5, y); wound(b, a, r.air, y); }
    if (landed) {
      ground(a, 1, 1, 1, .5, cap, g); ground(b, 1, 1, 1, .5, cap, g); const ra = a.L / (b.L * k); let thrown = false;
      if (ra > g.thr) x += Math.min(150, g.v * Math.pow(ra - g.thr, 1.3)); else if (ra < .45 && !landed0) thrown = true;
      if (!thrown) { bleed(a, b.L, 1, g, cap, 1.35, b); bleed(b, a.L, k, g, cap, 1, a); tried = 1; }
      if (thrown) { if (tr) { a.lost += a.T; a.T = 0; } if (tr) tr.push({ w: w + 1, x: 0, D, a: snap(a), b: snap(b), sx, sy, sx0, sy0, dmg, landed: false, thrown: true }); return { win: 'B', how: 'thrown', week: w + 1, x, D, dmg, landWeek, sup: a.sup }; }
    } else { a.fp = a.dp = a.cp = a.L = 0; ground(b, 1, 1, 1, .5, cap, g); }
    if (tr) tr.push({ w: w + 1, x: Math.min(x, D), D, a: snap(a), b: snap(b), sx, sy, sx0, sy0, dmg, landed });
    const cb = Math.max(landed ? strain(b) : 0, x / D, a.sup > .75 ? dmg : 0); o.c = [landed ? strain(a) : 0, cb];
    if (o.nuclear && o.nb && cb >= NUCLEAR) return { win: null, how: 'nuclear', risk: 'B', week: w + 1, x, D, dmg, landWeek, sup: a.sup };
    if (landed) {
      if (x >= D || strain(b) > 1) return { win: 'A', how: 'occupied', by: x >= D ? 'front' : 'broke', week: w + 1, x, D, dmg, landWeek, sup: a.sup };
      if (strain(a) > 1) return { win: 'B', how: 'repelled', by: 'broke', week: w + 1, x, D, dmg, landWeek, sup: a.sup };
    }
    if (dmg > 1.0 && a.sup > .75) return { win: 'A', how: 'subdued', week: w + 1, x, D, dmg, landWeek, sup: a.sup };
  }
  const end = { week: o.weeks, x, D, dmg, landWeek, sup: a.sup };
  if (landed0) return x > .5 * D ? { win: 'A', how: 'halfway', ...end } : { win: 'B', how: 'repelled', by: 'time', ...end };
  if (dmg > .8 && a.sup > .70) return { win: 'A', how: 'subdued', ...end };
  return tried ? { win: 'B', how: 'repelled', by: 'time', ...end } : { win: null, how: 'reach', ...end };
}

// ---------- 6. Playing a scenario ----------
export const FIELDS = ['plains', 'mountains', 'sea', 'attackA', 'attackB'];
/** Prepares two nations and the chosen options. Fields: plains, mountains, sea, attackA (A invades B), attackB (B invades A). */
export function prepare(A, B, geo, o = {}) {
  const opt = { field: 'plains', weeks: 52, first: null, help: false, drones: 1, nuclear: true, ...o };
  return { A, B, opt, pa: derive(A, opt), pb: derive(B, opt), rab: reach(A, B, geo), rba: reach(B, A, geo) };
}
export function play(s, seed, trace = null, noise = 1) {
  const r = rng(seed), g = shakeRules(r, noise), a = start(shake(s.pa, r, noise)), b = start(shake(s.pb, r, noise)), o = { weeks: s.opt.weeks, nuclear: s.opt.nuclear, na: s.A.star > 0, nb: s.B.star > 0 };
  a.jam = jam(a, b); b.jam = jam(b, a); const at = s.opt.field === 'attackB' ? b : a, de = at === a ? b : a;
  if (trace) { const first = q => { q.k = tally(); return { T: q.T, pool: q.pool, F: q.F, Dr: q.Dr, A: q.A, D: q.D, M: q.M, S: q.S, jam: q.jam, p: q.p }; }; trace.start = { a: first(at), b: first(de) }; }
  const f = s.opt.field; if (f === 'plains' || f === 'mountains' || f === 'sea') { if (s.opt.first === 'A') surprise(a, b); if (s.opt.first === 'B') surprise(b, a); }
  if (f === 'attackB') {                                                     // B is the attacker here, so swap the names back
    const q = { ...o, na: o.nb, nb: o.na }, z = invade(b, a, s.rba, g, q, trace);
    return { ...z, win: z.win && (z.win === 'A' ? 'B' : 'A'), risk: z.risk && 'A', c: [q.c[1], q.c[0]] };
  }
  const z = f === 'attackA' ? invade(a, b, s.rab, g, o, trace) : f === 'sea' ? sea(a, b, g, o, trace) : land(a, b, f === 'mountains', g, o, trace);
  z.c = o.c; return z;
}
/** How far the starting strengths of one run lie from the best estimate, counting the values that the page shows. */
export function offset(s, seed) {
  const r = rng(seed); shakeRules(r, 1); let d = 0; for (const p of [s.pa, s.pb]) { const q = shake(p, r, 1); for (const k of ['T', 'F', 'dr', 'A', 'D', 'aw', 'nav']) d += (Math.log(q[k] / p[k]) / SPREAD[k]) ** 2; } return d;
}
/** Points for side A: a full win 1, a loss 0. On the real map a repelled attack still costs the attacked side something. */
export function points(z, field) {
  if (field === 'attackA' || field === 'attackB') {
    const v = z.how === 'occupied' ? 1 : z.how === 'subdued' || z.how === 'halfway' ? .75 : z.how === 'reach' || z.how === 'nuclear' ? .5 : .3;
    return field === 'attackA' ? v : 1 - v;
  }
  return z.win === 'A' ? 1 : z.win === 'B' ? 0 : .5;
}
/** Repeats one scenario n times and counts how it ends. */
export function odds(s, n = 400, seed = 1) {
  const c = { A: 0, B: 0, draw: 0, nuclearA: 0, nuclearB: 0, points: 0, n, runs: [] };
  for (let i = 0; i < n; i++) {
    const sd = (seed * 7919 + i * 104729) >>> 0, z = play(s, sd);
    if (z.how === 'nuclear') c[z.risk === 'A' ? 'nuclearA' : 'nuclearB']++; else if (z.win) c[z.win]++; else c.draw++;
    c.points += points(z, s.opt.field) / n; c.runs.push([sd, z]);
  }
  return c;
}
/** The five-battlefield test behind the ranking: no allies, no nuclear weapons, no outside help. Average points for A. */
export function matchup(A, B, geo, n = 1000, seed = 1) {
  const out = {}; let t = 0;
  for (const field of FIELDS) { const c = odds(prepare(A, B, geo, { field, nuclear: false }), n, seed); out[field] = c.points; t += c.points / 5; }
  out.avg = t; return out;
}
