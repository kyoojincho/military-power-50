// The war model. It runs in the browser (view 2) and in Node (the ranking), so both always use the same rules.
// One war is fought week by week: air, long-range strikes, sea, ground, ammunition, losses.
// Nothing here is a forecast. It turns public counts and stated judgements into a consistent comparison.

import { CAUSES, sanctions, inForce, closed, need, felt, BEAR, WEEKLY } from './economy.js';

// ---------- 1. Turning a nation's record into starting strength ----------
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

/** The nation with the inputs that are left when partners stop helping. Only the differences are stored. */
const lonely = n => { const i = n.own.input; return { ...n, ev: { ...n.ev, ...i.ev }, judged: { ...n.judged, ...i.judged }, scores: { ...n.scores, ...i.scores }, assets: { ...n.assets, ...i.assets }, budget: i.budget ?? n.budget }; };
/** Starting strength of one nation. `opt.help`: partners send weapons, `opt.aid`: how willing they are (0 to 1), `opt.drones`: drone multiplier. `opt.today`: with the help that it gets now. Without both, it fights alone (n.own, from model/support.mjs). */
export function derive(n, opt = {}) {
  const alone = n.own && !opt.help && !opt.today; if (alone) n = lonely(n);
  const a = n.assets, m = n.model, j = n.judged, s = n.scores;
  const ready = n.ev.skill[0] / 100;                                         // share of equipment that works today
  const q = Math.pow(0.6 + 0.04 * j.operate + 0.02 * (j.combat - 3) + 0.02 * (j.c2 - 5), 1.5); // skill of the force
  let T = a.act * m.gshare, res = a.res * m.ures;                             // thousand soldiers: active ground force, usable reserve
  let F = m.landq * (a.tank + 0.55 * a.ifv + 0.2 * a.apc + 0.8 * a.arty) * ready; // ground firepower, in modern tanks
  F = Math.min(F, 9 * (T + 0.5 * res));                                       // equipment without crews does not count
  const [made, used] = n.ev.drones; let dr = 2600 * Math.pow(made / 7e6, 0.6) * (0.35 + 0.65 * used / 3); // drone firepower, in modern tanks: from output, and less without practice
  if (n.iso === 'RUS') dr = 2300;
  let drMax = Math.max(dr, dr * 0.5 + 9 * Math.pow(j.remake, 1.7) * Math.pow(n.budget / 50, 0.25));
  if (n.iso === 'UKR' || n.iso === 'RUS') drMax = dr;                          // already on a war footing
  let A = (a.f5 * 2.2 + (a.cbt - a.f5) * m.g4) * ready * (0.9 + 0.035 * j.c2); // combat aircraft, in modern fighters
  let D = a.adn * Math.pow(j.defend / 6, 2.5);                                // air defence batteries, by quality
  const M = 4 * Math.exp(0.5 * j.strike); let Mp = M * (0.004 + 0.003 * j.remake); // long-range missiles and drones, weekly output
  const nav = (a.cap * 25 + a.major * 6) * ready + 0.02 * dr + 1;
  let aw = Math.max(1.5, 1.5 + j.remake + m.ammoAdj), ap = Math.max(0.05, j.remake * 0.115 - 0.15); // weeks of ammunition in store, share of weekly need produced
  const lim = 0.20 + 0.05 * s.will + 0.008 * (s.unity - 5);                   // share of the army that can be lost before it breaks
  const ind = Math.sqrt(m.area * 1000) / 10 + 8 * j.remake + 4;
  const depth = Math.min(500, Math.max(8, 0.4 * Math.sqrt(m.area * 1000)));   // km an invader must advance
  let mob = 0.35 * Math.pow(n.pop, 0.7) * s.will / 5, Fr = F * (0.002 + 0.0018 * j.remake);
  if (n.iso === 'UKR' && alone) { T *= .92; mob *= .9; ap *= .8; Fr *= .7; Mp *= .85; dr *= .9; drMax = dr; D *= 1.9; } // no more donated tanks, guns, shells and money. The fall in number and quality of the batteries counts once.
  else if (n.iso === 'UKR') { ap = 0.80; aw = 6; }
  else if (opt.help) { const h = n.help * (opt.aid ?? 1); ap += 0.30 * h; aw += 2 * h; D *= 1 + 0.3 * h; Fr += F * 0.004 * h; dr *= 1 + 0.15 * h; drMax *= 1 + 0.25 * h; }
  const k = opt.drones || 1;
  return { T, res, mob, F, Fr, dr: dr * k, drMax: drMax * k, A, D, M, Mp, nav, aw, ap, q, lim, ind, depth, home: 1.3 * m.terrain, ew: s.cyber, self: s.supply / 10, c2: j.c2, strike: j.strike, defend: j.defend, remake: j.remake, will: s.will, unity: s.unity, aid: opt.help ? n.help * (opt.aid ?? 1) : 0, youth: n.youthRatio ?? n.youth, most: 90 * n.pop, need: need(n), coast: n.econ.sea, pop: n.pop, bear: BEND + .1 * (s.will - 5) };
}

// How much strikes must destroy before a country gives in. Bombing alone rarely ends a war: Ukraine and Iran have fought on for years and months.
const BEND = 1.6;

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
/** Russia's navy is split between seas that lie far apart. This is the share that can fight each opponent. */
const SEAS = { UKR: .2, TUR: .2, ROU: .2, BGR: .2, GEO: .2, AZE: .05, KAZ: .05, CHN: .4, PRK: .4, KOR: .4, JPN: .4, TWN: .4, FIN: .6, NOR: .6, SWE: .6, DNK: .6, DEU: .6, POL: .6, EST: .6, LVA: .6, LTU: .6, BLR: 0 };
/** What part of a's forces can reach b's homeland. `fleet`: the share of a's navy that is in this part of the world. */
export function reach(a, b, geo) {
  const { type, d } = contact(a, b, geo), A = a.assets, m = a.model, us = a.iso === 'USA', sea = m.sea && b.model.sea;
  let air = type === 'land' ? 1 : .85;
  if (type === 'far') air = Math.max(d < 700 ? 1 : Math.exp(-(d - 700) / (A.lift < 8 ? 900 : 1300)), us ? .30 : .05 * A.cap * m.bw);
  const missile = d <= A.rng ? 1 : Math.exp(-3 * (d - A.rng) / A.rng);
  let navy = !sea ? 0 : d < 800 ? 1 : m.bw * Math.exp(-(d - 800) / 12000);
  if (A.major + A.cap === 0 && type !== 'land') navy = Math.min(navy, .1);
  const fleet = a.iso === 'RUS' ? SEAS[b.iso] ?? 1 : 1; navy *= fleet;
  const lift = !sea ? 0 : A.lift * (type === 'narrow' ? 3 : d < 3000 ? 1 : us ? .9 : .5);
  return { type, d, share: .7, lift, air, missile, navy, fleet };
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
const start = p => ({ p, T: p.T, pool: p.res, F: p.F, Dr: p.dr, A: p.A, D: p.D, M: p.M, S: p.aw, m: 1, cum: 0, tot: p.T + p.res, cas: 0, sup: 0, L: 0, hit: 0, jam: 1, dry: 0, gr: 1, fill: 1, care: 1, tired: 0, hurt: 0, blows: 0, lost: 0, short: 0, siege: 0, spirit: 1, soil: 1 });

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
/** `cut`: share of a's foreign trade that no longer arrives. */
function supply(a, b, w, cut) {
  const long = felt(w) * cut * a.p.need, pf = (1 / (1 + b.hit / a.p.ind)) * (1 - .7 * long), P = a.p.ap * pf * a.gr; a.short = long;
  a.siege = clamp(a.siege + (long - BEAR) * WEEKLY, 0, 1.2);                   // hunger and darkness wear a country down
  a.S += P - 1; if (a.S > 0) a.m = 1; else { a.S = 0; a.m = clamp(P, .06, 1); if (!a.dry) a.dry = w + 1; }
  a.Dr = (a.p.dr + (a.p.drMax - a.p.dr) * (1 - Math.exp(-w / 26))) * (.4 + .6 * pf) * a.gr; a.F += a.p.Fr * pf * a.gr * a.fill; if (a.k) { a.k.gunsNew += a.p.Fr * pf * a.gr * a.fill; a.make = P; a.struck = 1 / (1 + b.hit / a.p.ind); a.long = long; }
  if (w >= 1 && w <= 10) { const add = Math.min(a.p.res / 10, a.pool); a.T += add; a.pool -= add; if (a.k) a.k.reserve += add; }
  if (w > 8) { const y = years(w), m = !y ? a.p.mob : a.tot < a.p.most ? a.p.mob * (1 + (a.p.youth - 1) * (1 + y) / 20) : 0; a.T += m; a.tot += m; if (a.k) a.k.recruits += m; }
  a.limit = a.p.lim * (1 - .35 * long) * (1 - a.tired) * a.spirit * a.soil;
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
/** Not more than about three million soldiers (in thousands) fit on one front. In the model any more add next to nothing (see teff), and the page counts them as a reserve that waits. */
export const ROOM = 3000, atFront = T => Math.min(T, ROOM);
function ground(a, arm, dr, aw, e, cap, g) {
  a.fp = a.F * a.m * arm; a.dp = a.Dr * (.5 + .5 * a.m) * g.dr * dr * a.jam; a.cp = a.cas * aw;
  a.L = a.p.q * Math.pow(teff(a.T, cap) + 1e-6, e) * Math.pow(a.fp + a.dp + a.cp + 1e-6, 1 - e);
}
function bleed(a, lo, def, g, cap, att, by) { // `by`: the side that causes the losses
  const r = Math.pow(clamp(lo / (a.L * def + 1e-9), .05, 12), .8), l = Math.min(g.ct * teff(a.T, cap) * r * att, .12 * a.T);
  if (a.k) { const f = l / (by.fp + by.dp + by.cp + 1e-9); a.k.byGuns += f * by.fp; a.k.byDrones += f * by.dp; a.k.byPlanes += f * by.cp; a.k.gunsLost += a.F * clamp(.009 * r * att, 0, .12); }
  a.T -= l; a.cum += l; a.lost += l; a.F *= 1 - clamp(.009 * r * att, 0, .12); return l;
}
const jam = (a, b) => clamp(Math.exp(-.05 * (b.p.ew - a.p.ew)), .7, 1.25);      // electronic warfare: jamming the other side's drones
const strain = s => s.cum / (s.limit * s.tot);                                // 1 means the army breaks
const snap = s => ({ T: s.T, F: s.fp, Dr: s.dp, cas: s.cp, A: s.A, D: s.D, M: s.M, S: s.S, m: s.m, cum: s.cum, strain: strain(s), sup: s.sup, L: s.L, hit: s.hit, use: s.use, hurt: s.hurt, blows: s.blows, lost: s.lost, k: { ...s.k }, raw: s.F, dr: s.Dr, jam: s.jam, sky: s.sky, make: s.make, struck: s.struck, long: s.long, limit: s.limit, tot: s.tot, tired: s.tired });
/** Damage that b does to a's country this week. rA, rM: share of b's aircraft and missiles that can reach it. sky: b's control of the sky there. */
function wound(a, b, rA, y, rM = 1, sky = b.sup) {
  const f = a.p.ind * 9 * a.p.bear, m = b.hit * rM / f, d = m + .05 * b.A * b.p.q * rA * sky * sky / f, left = y ? repair(a, y) : 1;
  if (a.k) { a.k.dmgMissiles += m; a.k.dmgPlanes += d - m; a.k.repaired += (a.hurt + d) * (1 - left); }
  a.blows += d; a.hurt = (a.hurt + d) * left;
}
function surprise(s, v) { // a first strike catches part of the other side's aircraft and air defence on the ground
  const f = shock(s.p, v.p); v.A *= 1 - f; v.D *= 1 - f; v.M *= 1 - .8 * f; v.shock = f; }
export const shock = (p, q) => clamp(.10 + .015 * (p.c2 + p.strike - q.c2 - q.defend), .05, .25); // share lost by q when p strikes first

export const NUCLEAR = .85;                                                   // a nuclear state this close to collapse stops the run

// ---------- 5. The battlefields ----------
// Open plains or mountains: distance removed, both armies meet head on. Front > 0 means A has advanced (km).
// The stronger navy can stop up to 80% of the other side's sea trade.
function land(a, b, mt, g, o, tr) {
  const arm = mt ? .35 : 1, dr = mt ? .75 : 1, aw = mt ? .5 : 1, e = mt ? .65 : .5, cap = (mt ? 500 : 800) * g.cap, D = mt ? 90 : 150, k = mt ? 1.45 : 1.2; let x = 0;
  for (let w = 0; w < o.weeks; w++) {
    const y = years(w); if (y) { longwar(a, y, false); longwar(b, y, false); }
    air(a, b, g, 1, 1); air(b, a, g, 1, 1); wound(a, b, 1, y); wound(b, a, 1, y); airloss(a, b, g, 1); airloss(b, a, g, 1);
    const na = seaPower(a, 1, .8, 1), nb = seaPower(b, 1, .8, 1), shut = [[a, nb / na], [b, na / nb]].map(([s, q]) => o.world ? .8 * s.p.coast * closed(q) : 0), cut = i => o.world ? 1 - .85 * (1 - shut[i]) : .35; supply(a, b, w, cut(0)); supply(b, a, w, cut(1));
    ground(a, arm, dr, aw, e, cap, g); ground(b, arm, dr, aw, e, cap, g);
    if (w < 4) { if (a.shock) a.L *= 1 - a.shock; if (b.shock) b.L *= 1 - b.shock; }
    const ra = a.L / (b.L * k), rb = b.L / (a.L * k), v = g.v * (mt ? .45 : 1);
    if (ra > g.thr) x += Math.min(120, v * Math.pow(ra - g.thr, 1.3)); else if (rb > g.thr) x -= Math.min(120, v * Math.pow(rb - g.thr, 1.3));
    const up = a.L >= b.L; bleed(a, b.L, up ? 1 : k, g, cap, up ? 1.35 : 1, b); bleed(b, a.L, up ? k : 1, g, cap, up ? 1 : 1.35, a);
    const ca = Math.max(strain(a), -x / D), cb = Math.max(strain(b), x / D); o.c = [ca, cb];                  // how close each side is to collapse
    if (tr) tr.push({ w: w + 1, x: clamp(x, -D, D), D, a: snap(a), b: snap(b), sent: [o.world ? .15 : 0, o.world ? .15 : 0], shut, c: o.c });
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
// Real map: a attacks b over the real distance and border. The defender can push the front back, cross into a's country or land there.
// Both sides can also be forced to give in by strikes, or by a blockade that starves them.
// ra: what of a's forces reaches b's country. rb: what of b's forces reaches a's country. The front x is above 0 in b's country and below 0 in a's.
const FAR = .85, BACK = 1.1;                                                   // an army abroad is stretched; an army in captured ground has some cover
const HOLD = 5;                                                                // soldiers needed for every 1,000 inhabitants. An army that is too small cannot take the whole country.
const GUARD = 1.2;                                                             // people bear more losses for their own country
/** Control of the sky over the other side's country, for the part of the aircraft that gets there. */
const above = (s, v, g, rA) => { const x = Math.pow(s.A * s.p.q * rA + 1e-9, 1.5), y = Math.pow(v.A * v.p.q + g.kad * v.D + 1e-9, 1.5); return x / (x + y); };
/** An army on foreign shores. It shares everything with its nation except its own soldiers, guns and losses. */
function party(s, lift) { const x = Object.create(s); x.T = lift; x.F = Math.min(s.F * .35, lift * 7); x.cum = 0; x.tot = lift * 2.5; x.more = lift * .06; x.left = lift * 1.5; return x; }
// The main attack. Nobody attacks with equal force along a whole border. The attacker picks a goal (model/aims.mjs: the capital, a large city or a port),
// gathers the best units on the way there and is stronger at that point for some weeks, until the defenders have moved reserves.
// The rest of the front follows at about a third of that depth. After ten weeks without progress the main attack moves to another goal.
/** How far the rest of the front has come, as a share of the main attack. When a defence collapses, the whole front moves. */
export const flank = (x, D) => .35 + .65 * clamp((Math.abs(x) / D - .7) / .3, 0, 1);
const FOCUS = .12, SETTLE = 6, STALL = 10, LONG = .10;                          // the extra strength at the start, how many weeks it lasts, when an attack counts as stuck, and how much long flanks help the defenders
// Even an army that is too weak for a breakthrough gains some ground at the one point where it gathers its forces, and the defenders strike back there.
const LOCAL = 1.9, REPLY = 1.2;                                                // how much stronger each side is at that point than along the whole front
/** Kilometres gained or lost at the point of the main attack in a week without a breakthrough. */
const bite = (t, r1, r2, g, D) => { if (!t.g[0].n) return 0; const up = r1 * LOCAL - g.thr, back = r2 * REPLY - g.thr, d = Math.max(t.dep[t.k], flank(Math.max(...t.dep), t.D) * Math.max(...t.dep)), most = Math.min(30, .12 * D) * clamp(up / .4, 0, 1); return (up > 0 && d < most ? .11 * g.v * Math.pow(up, .8) : 0) - (back > 0 && d > 0 ? .05 * g.v * Math.pow(back, .8) : 0); };
const choose = (t, not = -1) => { const l = t.g.map((q, i) => i === not || t.fell[i] ? 0 : q.w), sum = l.reduce((p, q) => p + q, 0); if (!sum) return t.k; let v = t.u() * sum; for (let i = 0; i < l.length; i++) if ((v -= l[i]) < 0) return i; return t.k; };
function thrust(list, D, pop, u, pick) {
  const g = (list?.length ? list : [['', 0, 0, 1e9, 0, 0, 0, 0, 1]]).map(q => ({ n: q[0], km: q[3] > D * 1.1 ? q[3] : Math.min(q[3], .98 * D), w: q[8], cost: clamp((q[5] & 1 ? .08 : 0) + .01 + .9 * q[4] / 1000 / pop, 0, .22), hard: Math.min(10, 3 * Math.sqrt(q[4] / 1000)) }));
  const t = { g, D, k: 0, dep: g.map(() => 0), fell: g.map(() => false), siege: g.map(() => 0), age: 0, mark: 0, idle: 0, moves: 0, u, news: [] }; t.k = pick != null && g[pick] ? pick : choose(t); return t;
}
const edge = t => t.g[0].n && t.age < SETTLE ? 1 + FOCUS * (1 - t.age / SETTLE) : 1;
/** The main attack gains ground. Where it has moved to a new goal, it first catches up with the old depth. */
function gain(t, step, room) { const x = Math.max(...t.dep), d = Math.max(t.dep[t.k], flank(x, t.D) * x), q = t.g[t.k]; if (!t.fell[t.k] && d <= q.km) room = Math.min(room, q.km); t.dep[t.k] = Math.max(d, Math.min(room, d + (d < x ? 1.6 : 1) * step)); return Math.max(x, t.dep[t.k]); }
/** The defenders win ground back where the enemy stands deepest. */
function pull(t, step) { const x = Math.max(0, Math.max(...t.dep) - step); t.dep = t.dep.map(d => Math.min(d, x)); return x; }
/** A fallen city costs the defenders industry, recruits and courage. Half of that comes back when they free it. */
const toll = (s, f) => { for (const k of ['ap', 'Mp', 'mob', 'Fr', 'dr', 'drMax']) s.p[k] *= f; s.spirit *= 1 + .6 * (f - 1); };
function goals(t, own, inv, w, W, r1) {
  const x = Math.max(...t.dep); t.age++;
  t.g.forEach((q, i) => {
    const d = Math.max(t.dep[i], flank(x, t.D) * x);
    if (!t.fell[i] && d >= q.km && i === t.k && ++t.siege[i] <= q.hard * clamp(2.4 - r1, 0, 1.6)) { if (t.siege[i] === 1) t.news.push(['battle', i]); t.idle = 0; } // a large city is not taken in a day
    else if (!t.fell[i] && d >= q.km) { t.fell[i] = true; toll(own, 1 - q.cost); t.news.push(['fell', i]); if (i === t.k) { const n = choose(t, i); if (n !== i) { t.k = n; t.age = 2; t.news.push(['next', n]); } t.idle = 0; t.mark = t.dep[t.k]; } }
    else if (t.fell[i] && d < q.km * .9 - 1) { t.fell[i] = false; toll(own, 1 / (1 - .5 * q.cost)); t.news.push(['freed', i]); }
  });
  const d = t.dep[t.k]; if (d > t.mark + 2) { t.mark = d; t.idle = 0; } else { t.mark = Math.min(t.mark, d); t.idle++; }
  if (t.idle >= STALL && t.moves <= w / 26 && w + 6 < W && strain(inv) < .8) { const n = choose(t, t.k); if (n !== t.k) { t.k = n; t.age = 0; t.moves++; t.mark = t.dep[n]; t.news.push(['shift', n]); } t.idle = 0; }
}
function real(a, b, ra, rb, g, o, tr, aims) {
  const near = ra.type === 'land', Da = a.p.depth, Db = b.p.depth, ka = a.p.home, kb = b.p.home, cap = 800 * g.cap, W = o.weeks; let x = 0, crossed = false, cross = o.cross, failed = false, landWeek = 0, tried = false, end = 0;
  // By land the attacker sends 70% of its army and keeps the rest at home.
  const full = a.p, home = { T: 0, pool: 0, F: 0 }; a.p = { ...full }; b.p = { ...b.p };
  if (near) { for (const f of ['T', 'pool', 'F']) { home[f] = a[f] * (1 - ra.share); a[f] *= ra.share; } for (const f of ['res', 'mob', 'Fr']) a.p[f] *= ra.share; a.tot = a.T + a.pool; if (tr) Object.assign(tr.start.a, { T: a.T, pool: a.pool, F: a.F }); }
  a.spirit = o.spirit[0]; b.spirit = o.spirit[1]; let shore = null, who = null;    // an army that has landed, and whose it is
  // Strength at sea near each coast. Fleets wear each other down; the share that is left counts at both coasts.
  const sx0 = seaPower(a, ra.navy, ra.air, ra.missile) + .5, sy0 = seaPower(b, rb.fleet, .8, 1) + .05 * b.D * b.p.q + .5, tx0 = seaPower(a, ra.fleet, .8, 1) + .05 * a.D * a.p.q + .5, ty0 = seaPower(b, rb.navy, rb.air, rb.missile) + .5; let fa = 1, fb = 1;
  const reaches = ra.navy + ra.air + ra.missile > .02 || rb.navy + rb.air + rb.missile > .02;
  const out = thrust(near ? aims.ab : null, Db, b.p.pop, aims.u, aims.goal); let into = null; if (tr) tr.start.goals = near ? { a: aims.ab || [], b: aims.ba || [], k: out.k } : null;  // a's main attack in b's country, and b's in a's
  const homeward = () => { // a's people rise to defend their own country
    if (crossed) return; crossed = true; a.soil = GUARD; b.soil = 1; into = thrust(near ? aims.ba : null, Da, a.p.pop, aims.u); if (near) { a.p.res = full.res; a.p.mob = full.mob * 1.25; a.p.Fr = full.Fr; a.tot += home.T + home.pool; } };
  const join = () => { if (home.T > 0 || home.F > 0) for (const f of ['T', 'pool', 'F']) { const q = home[f] > 1e-3 ? Math.max(home[f] * .3, .001) : home[f]; a[f] += q; home[f] -= q; } };
  const over = (win, how, more) => ({ win, how, week: end, x: clamp(x, -Da, Db), D: x < 0 ? Da : Db, Da, Db, dmg: b.hurt, dmgA: a.hurt, landWeek, crossed, sup: a.sup, short: [a.short, b.short], would: !!o.cross, cities: [out, into].map(q => q && q.g[0].n ? q.g.filter((_, i) => q.fell[i]).map(v => v.n) : []), ...more });
  for (let w = 0; w < W; w++) {
    end = w + 1; const y = years(w); if (y) { longwar(a, y, !crossed); longwar(b, y, crossed); }
    air(a, b, g, ra.air, ra.missile); air(b, a, g, near ? 1 : .8, near ? 1 : Math.min(1, ra.missile + .1)); const sky = near ? b.sup : above(b, a, g, rb.air), rM = near ? 1 : rb.missile / Math.min(1, ra.missile + .1);
    airloss(a, b, g, ra.air); airloss(b, a, g, ra.air > .02 || rb.air > .02 ? 1 : 0);
    // trade: what others refuse to sell, and what the enemy's fleet stops
    const sx = Math.max(.05 * sx0, sx0 * fa), sy = Math.max(.05 * sy0, sy0 * fb), tx = Math.max(.05 * tx0, tx0 * fa), ty = Math.max(.05 * ty0, ty0 * fb), t = o.world ? inForce(w) : 0;
    const ga = t * o.lost[0], gb = t * o.lost[1], ba = o.world ? a.p.coast * rb.navy * closed(ty / tx) : 0, bb = o.world ? b.p.coast * ra.navy * closed(sx / sy) : 0;
    supply(a, b, w, 1 - (1 - ga) * (1 - ba)); supply(b, a, w, 1 - (1 - gb) * (1 - bb));
    if (reaches) { const k = near ? .03 : .05, at = clamp(ra.navy + ra.air, 0, 1), la = at > .1 ? k * sy * at / sx0 : k * ty / tx0, lb = at > .1 ? k * sx / sy0 : k * tx * clamp(rb.navy + rb.air, 0, 1) / ty0; fa = Math.max(.05, fa - la); fb = Math.max(.05, fb - lb); }
    wound(b, a, ra.air, y); wound(a, b, near ? 1 : rb.air, y, rM, sky);
    let thrown = null;
    if (!near && !shore) { // landings
      if (!failed && w >= 3 && sx > 2 * sy && a.sup > .45 && ra.lift > .5) {
        const e = party(a, ra.lift); ground(e, 1, 1, 1.6, .5, cap, g); ground(b, 1, 1, 1, .5, cap, g); if (e.L > .75 * b.L * kb) { shore = e; who = 'a'; tried = true; landWeek = w + 1; }
      } else if (cross && w >= 5 && ty > 2 * tx && sky > .45 && rb.lift > .5) {
        const e = party(b, rb.lift); ground(e, 1, 1, 1.6, .5, cap, g); ground(a, 1, 1, 1, .5, cap, g); if (e.L > .75 * a.L * ka) { shore = e; who = 'b'; landWeek = w + 1; homeward(); }
      }
    }
    const inv = near ? (crossed ? b : a) : shore, own = near ? (crossed ? a : b) : who === 'a' ? b : a, k = own === a ? ka : kb, dir = own === a ? -1 : 1, Dk = own === a ? Da : Db;
    if (inv) {
      if (crossed && near) join(); if (!near && inv.left > 0) { inv.T += inv.more; inv.left -= inv.more; }
      ground(inv, 1, 1, 1, .5, cap, g); ground(own, 1, 1, 1, .5, cap, g); if (near && crossed) inv.L *= FAR;
      const t = own === a ? into : out, r1 = inv.L * edge(t) / (own.L * k), r2 = own.L * (1 + (t.g[0].n ? LONG : 0) * Math.abs(x) / Dk) / (inv.L * BACK), v = q => Math.min(150, g.v * Math.pow(q - g.thr, 1.3)), on = Math.abs(x), room = Dk * Math.min(1, inv.T / (own.p.pop * HOLD)); let push = false;
      if (r1 > g.thr) x = dir * gain(t, v(r1), Math.max(on, room)); else if (!near && r1 < .45) thrown = inv; else if (r2 > g.thr && on > 0) { push = true; x = dir * pull(t, v(r2)); }
      else if (near) { const q = bite(t, r1, r2, g, Dk); if (q > 0) x = dir * gain(t, q, Math.max(on, room)); else if (q < 0 && on > 0) x = dir * pull(t, -q); }
      if (near) goals(t, own, inv, w, W, r1); if (x === 0) x = 0;
      if (thrown) { const l = inv.T; if (who === 'a') a.lost += l; else b.lost += l; }
      else { // whoever pushes loses more
        const l1 = push ? bleed(inv, own.L, BACK, g, cap, 1, own) : bleed(inv, own.L, 1, g, cap, 1.35, own); bleed(own, inv.L, push ? 1 : k, g, cap, push ? 1.35 : 1, inv);
        if (!near) { const s = who === 'a' ? a : b; s.lost += l1; } tried = true;
      }
      // the defender goes over the border
      if (near && !crossed && cross && x <= 0 && r2 * BACK * FAR / ka > g.thr) { homeward(); landWeek = landWeek || w + 1; }
      else if (near && crossed && x >= 0 && a.L / (b.L * kb) > g.thr) { crossed = false; cross = false; a.soil = b.soil = 1; x = 0; into = null; Object.assign(out, { dep: out.dep.map(() => 0), age: 0, idle: 0, mark: 0 }); }
    } else { for (const s of [a, b]) { ground(s, 1, 1, 1, .5, cap, g); s.fp = s === a ? 0 : s.fp; } a.dp = a.cp = a.L = 0; }
    // how close each side is to collapse
    const fightA = near || who === 'a' ? strain(who === 'a' ? shore : a) : 0, atHome = near ? crossed : who === 'b';
    const hA = Math.max(atHome ? Math.max(strain(a), -x / Da) : 0, sky > .75 ? a.hurt : 0, a.siege), cA = Math.max(near && !crossed || who === 'a' ? fightA : 0, hA);
    const cB = Math.max(near && !crossed || who === 'a' ? strain(b) : 0, near && crossed ? strain(b) : who === 'b' ? strain(shore) : 0, x / Db, a.sup > .75 ? b.hurt : 0, b.siege); o.c = [cA, cB];
    if (tr) {
      const A = snap(a), B = snap(b); if (!near) { const e = shore; const abroad = q => ({ T: q.T, F: q.fp, Dr: q.dp, cas: q.cp, L: q.L, strain: strain(q), cum: q.cum, tot: q.tot }); Object.assign(A, who === 'a' && !thrown ? abroad(e) : who === 'b' ? {} : { T: 0, F: 0, strain: 0 }); if (who === 'b' && !thrown) Object.assign(B, abroad(e)); }
      tr.push({ w: w + 1, x: clamp(x, -Da, Db), D: x < 0 ? Da : Db, Da, Db, soil: near ? (crossed ? 'a' : 'b') : who === 'b' ? 'a' : 'b', crossed, a: A, b: B, sx, sy, sx0, sy0, tx, ty, dmg: b.hurt, dmgA: a.hurt, sky, aim: near ? { by: crossed ? 'b' : 'a', k: (crossed ? into : out).k, dep: [...(crossed ? into : out).dep], fell: [...(crossed ? into : out).fell], news: [...out.news.splice(0).map(q => ['a', ...q]), ...(into?.news.splice(0) || []).map(q => ['b', ...q])] } : null, landed: near || (!!shore && !thrown), thrown: !!thrown, sent: [ga, gb], shut: [ba, bb], siege: [a.siege, b.siege], c: o.c });
    }
    if (o.nuclear) { if (o.nb && Math.max(x / Db, near && !crossed || who === 'a' ? strain(b) : 0, a.sup > .75 ? b.hurt : 0, b.siege) >= NUCLEAR) return over(null, 'nuclear', { risk: 'B' }); if (o.na && hA >= NUCLEAR) return over(null, 'nuclear', { risk: 'A' }); }
    if (thrown) { if (who === 'b') return over('B', 'repelled', { by: 'backlanding' }); shore = null; who = null; failed = true; if (!(cross && rb.lift > .5 && ty > 1.2 * tx)) return over('B', 'thrown'); }
    if (x >= Db) return over('A', 'occupied', { by: 'front' }); if (x <= -Da) return over('B', 'overrun', { by: 'front' });
    if (near && !crossed) {
      if (strain(b) > 1) return over('A', 'occupied', { by: 'broke' });
      if (strain(a) > 1) { // the invading army falls apart. Does the defender follow it home?
        const left = { T: a.T * .45 + home.T, F: a.F * .45 + home.F }, q = Object.create(a); q.T = left.T; q.F = left.F; ground(q, 1, 1, 1, .5, cap, g);
        if (!cross || FAR * b.L / (q.L * ka) < g.thr || w + 1 >= W) return over('B', 'repelled', { by: 'broke' });
        a.T *= .45; a.F *= .45; x = 0; homeward(); landWeek = w + 1; if (tr) tr.at(-1).fled = true;
      }
    } else if (near) { if (strain(a) > 1) return over('B', 'overrun', { by: 'broke' }); if (strain(b) > 1) return over('B', 'repelled', { by: 'spent' }); }
    else if (shore) { const e = strain(shore) > 1; if (who === 'a') { if (strain(b) > 1) return over('A', 'occupied', { by: 'broke' }); if (e) return over('B', 'repelled', { by: 'broke' }); } else { if (strain(a) > 1) return over('B', 'overrun', { by: 'broke' }); if (e) return over('B', 'repelled', { by: 'backlanding' }); } }
    if (b.hurt > 1 && a.sup > .75) return over('A', 'subdued'); if (a.hurt > 1 && sky > .75) return over('B', 'backfire');
    if (b.siege >= 1 && b.siege >= a.siege) return over('A', 'starved'); if (a.siege >= 1) return over('B', 'starved');
  }
  if (x > .5 * Db) return over('A', 'halfway'); if (x < -.5 * Da) return over('B', 'farther');
  if (!near && b.hurt > .8 && a.sup > .70) return over('A', 'subdued');
  if (x < -.02 * Da || crossed) return over('B', 'repelled', { by: 'edge' });
  return tried || failed ? over('B', 'repelled', { by: 'time' }) : over(null, 'reach');
}

// ---------- 6. Running a scenario ----------
export const FIELDS = ['plains', 'mountains', 'sea', 'attackA', 'attackB'];
/** Prepares two nations and the chosen options. Fields: plains, mountains, sea, attackA (A invades B), attackB (B invades A). */
export function prepare(A, B, geo, o = {}) {
  const opt = { field: 'plains', weeks: 52, first: null, help: false, drones: 1, nuclear: true, cause: 'clash', counter: 'auto', world: true, goal: null, ...o }, real = opt.field === 'attackA' || opt.field === 'attackB';
  const c = CAUSES[opt.cause], away = opt.field === 'attackB', blame = !real ? [0, 0] : away ? [c.blame[1], c.blame[0]] : c.blame, spirit = !real || !opt.world ? [1, 1] : away ? [c.spirit[1], c.spirit[0]] : c.spirit, none = { lost: 0, west: 0, china: 0, russia: 0, rest: 0, own: 0, will: [0, 0, 0, 0] };
  const san = real && opt.world ? [sanctions(A, B, blame[0]), sanctions(B, A, blame[1])] : [none, none], aid = k => real && opt.world ? 1 - .7 * blame[k] : 1;
  return { A, B, opt, blame, spirit, san, pa: derive(A, { ...opt, aid: aid(0) }), pb: derive(B, { ...opt, aid: aid(1) }), rab: reach(A, B, geo), rba: reach(B, A, geo), aims: { ab: geo.aims?.[A.iso + '-' + B.iso], ba: geo.aims?.[B.iso + '-' + A.iso] } };
}
/** Chance that the defender carries the war into the attacker's country once it has the upper hand. */
export function crossing(D, A, opt) {
  if (opt.counter === 'yes') return 1; if (opt.counter === 'no') return 0;
  const bomb = opt.nuclear && A.star ? (D.star ? .2 : .35) : 0; return clamp(.5 + { grab: .2, clash: 0, answer: -.1 }[opt.cause] + .04 * (D.scores.will - 5) - bomb, .05, .95);
}
export function play(s, seed, trace = null, noise = 1) {
  const r = rng(seed), g = shakeRules(r, noise), a = start(shake(s.pa, r, noise)), b = start(shake(s.pb, r, noise)), o = { weeks: s.opt.weeks, nuclear: s.opt.nuclear, na: s.A.star > 0, nb: s.B.star > 0, world: s.opt.world, lost: s.san.map(q => q.lost), spirit: s.spirit };
  a.jam = jam(a, b); b.jam = jam(b, a); const at = s.opt.field === 'attackB' ? b : a, de = at === a ? b : a;
  if (trace) { const first = q => { q.k = tally(); return { T: q.T, pool: q.pool, F: q.F, Dr: q.Dr, A: q.A, D: q.D, M: q.M, S: q.S, jam: q.jam, p: q.p }; }; trace.start = { a: first(at), b: first(de) }; }
  const f = s.opt.field; if (f === 'plains' || f === 'mountains' || f === 'sea') { if (s.opt.first === 'A') surprise(a, b); if (s.opt.first === 'B') surprise(b, a); }
  if (f === 'attackA' || f === 'attackB') {
    const away = f === 'attackB', u = 1 / (1 + Math.exp(-1.702 * r())); o.cross = u < (away ? crossing(s.A, s.B, s.opt) : crossing(s.B, s.A, s.opt));
    const chance = () => 1 / (1 + Math.exp(-1.702 * r())), aims = { ab: away ? s.aims.ba : s.aims.ab, ba: away ? s.aims.ab : s.aims.ba, u: chance, goal: s.opt.goal };
    if (!away) { const z = real(a, b, s.rab, s.rba, g, o, trace, aims); z.c = o.c; return z; }
    const q = { ...o, na: o.nb, nb: o.na, lost: [o.lost[1], o.lost[0]], spirit: [o.spirit[1], o.spirit[0]] }, z = real(b, a, s.rba, s.rab, g, q, trace, aims); // B is the attacker here, so swap the names back
    return { ...z, win: z.win && (z.win === 'A' ? 'B' : 'A'), risk: z.risk && (z.risk === 'A' ? 'B' : 'A'), short: [z.short[1], z.short[0]], c: [q.c[1], q.c[0]] };
  }
  const z = f === 'sea' ? sea(a, b, g, o, trace) : land(a, b, f === 'mountains', g, o, trace);
  z.c = o.c; return z;
}
/** How far the starting strengths of one run lie from the best estimate, counting the values that the page shows. */
export function offset(s, seed) {
  const r = rng(seed); shakeRules(r, 1); let d = 0; for (const p of [s.pa, s.pb]) { const q = shake(p, r, 1); for (const k of ['T', 'F', 'dr', 'A', 'D', 'aw', 'nav']) d += (Math.log(q[k] / p[k]) / SPREAD[k]) ** 2; } return d;
}
/** Points for side A: a full win 1, a loss 0. On the real map a repelled attack still costs the attacked side something, and an attacker can lose its own country. */
const WORTH = { occupied: 1, subdued: .75, halfway: .75, reach: .5, nuclear: .5, repelled: .3, thrown: .3, farther: .15, backfire: .15, overrun: 0 };
export function points(z, field) {
  if (field === 'attackA' || field === 'attackB') {
    const mine = (z.win === 'A') === (field === 'attackA'), v = z.how === 'starved' ? (mine ? .75 : .15) : z.how === 'repelled' && z.by === 'edge' ? .25 : WORTH[z.how];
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
export function matchup(A, B, geo, n = 1000, seed = 1, opt = {}) {
  const out = {}; let t = 0;
  for (const field of FIELDS) { const c = odds(prepare(A, B, geo, { field, nuclear: false, ...opt }), n, seed); out[field] = c.points; t += c.points / 5; }
  out.avg = t; return out;
}
/** Parts of the model that the regional war shares with this one (js/region.js). */
export const kit = { clamp, start, shake, shakeRules, supply, longwar, repair, teff, strain, years, jam, seaPower, GUARD, HOLD, BACK, FAR };
