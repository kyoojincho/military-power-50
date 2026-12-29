// The regional war: many nations on two sides. It uses the same rules as the war between two nations (engine.js),
// but every step adds up the forces of all nations that take part, and partners can join, arrive, get tired and leave.
import { derive, rng, kit, NUCLEAR } from './engine.js';
import { CAUSES, sanctions, inForce, closed } from './economy.js';
import { EXTRA, theatre } from './theatres.js';
const { clamp, teff, strain } = kit;

/** All nations by code, together with the participants that are not among the 82 scored nations. */
export function cast(by) {
  const out = { ...by }; for (const [iso, e] of Object.entries(EXTRA)) { const b = by[e.like], o = { ...b, iso, name: e.name, pop: e.pop, star: 0, rank: null, extra: true, group: !!e.group, allies: [] }; for (const [k, v] of Object.entries(e.set)) o[k] = { ...b[k], ...v }; out[iso] = o; } return out;
}
export const START = { weeks: 260, warning: 'surprise', far: 'open', nuclear: true, join: {}, extra: {} };

/** Prepares one scenario. `join`: per partner 'in', 'out' or nothing (then the chance decides). */
export function setUp(by, tid, sid, options = {}) {
  const T = theatre(tid), C = T.scenarios.find(q => q.id === sid) || T.scenarios[0], opt = { ...START, ...options }, c = CAUSES[C.cause], blame = [c.blame[0], c.blame[1]], main = [C.attacker, C.target], isos = Object.keys(T.who);
  const side = iso => T.who[iso].side, att = side(C.attacker), gives = s => isos.filter(i => side(i) === s && !main.includes(i) && T.who[i].gives && opt.join[i] !== 'out').reduce((t, i) => t + T.who[i].gives, 0);
  const N = isos.map(iso => {
    // with peace in Ukraine, Russia can send 1.8 times as many soldiers and 1.3 times as many aircraft and ships
    const who = T.who[iso], role = iso === C.attacker ? 'attacker' : iso === C.target ? 'target' : null, aid = role ? Math.min(1, gives(who.side)) * (1 - .7 * blame[role === 'attacker' ? 0 : 1]) : 0, war = iso === 'RUS' && T.extra && (opt.extra.ukr || 'on') === 'on', cut = (C.split?.[iso] || 1) * (C.boost?.[iso] || 1);
    return { iso, n: by[iso], who, role, side: who.side, att: who.side === att, help: who.kind === 'help', first: !!role || !!C.start?.includes(iso), p: derive(by[iso], { help: aid > 0, aid }), aid, cut, share: (iso === 'RUS' && T.extra && !war ? 1.3 : 1) * cut, mass: iso === 'RUS' && T.extra && !war ? 1.4 : 1 };
  });
  const A = N.find(q => q.role === 'attacker'), D = N.find(q => q.role === 'target'), san = N.map(q => q.role || q.help ? sanctions(q.n, q.att ? D.n : A.n, q.att ? blame[0] : blame[1]) : q.att ? sanctions(q.n, D.n, blame[0] * .8) : { lost: 0 });
  return { T, C, opt, N, A, D, blame, spirit: c.spirit, san };
}
/** Chance that a partner has joined by now. Several reasons can raise it during the war. */
export function willing(S, q, now) {
  const o = S.opt.join[q.iso]; if (o === 'in') return 1; if (o === 'out') return 0; const v = S.C.p[q.iso], p = typeof v === 'number' ? { base: v } : v || { base: 0 }; let x = p.base;
  for (const [i, k] of Object.entries(p.with || {})) if (now.in(i)) x = Math.max(x, k); if (p.struck && now.struck(q.iso)) x = Math.max(x, p.struck); if (p.deep && now.deep > .12) x = Math.max(x, p.deep * clamp(now.deep / .35, .4, 1)); if (p.close && now.close > .4) x = Math.max(x, p.close * clamp(now.close / .7, .5, 1));
  if (now.fall > .6 && p.base >= .3) x = Math.min(.97, x + (p.falling ?? .08)); return x;
}
const BOMBS = .036;                                                             // damage per aircraft. Lower than in a war of two, because the same aircraft also support the fronts of several nations.
const seaOf = (x, here) => kit.seaPower({ ...x.s, p: x.s.p, Dr: x.s.Dr * (x.q.who.abroad ? .15 : Math.max(x.q.who.a, x.q.who.n)) * (x.q.who.n ? x.q.who.wet ?? 1 : 0) }, x.q.who.n * x.q.share, x.q.who.a * x.q.share * .8 * (x.q.who.wet ?? 1), x.q.who.m * x.q.share * (x.q.who.wet ?? 1)) * here;

/** Fights one run. The trace gets one row per week with the state and the actions of every nation. */
export function fight(S, seed, tr = null, noise = 1) {
  const { C, opt: o, T } = S, r = rng(seed), g = kit.shakeRules(r, noise), even = () => 1 / (1 + Math.exp(-1.702 * r())), mood = [r(), r()], W = o.weeks, limited = o.far === 'limited', warned = o.warning === 'warning';
  const X = S.N.map((q, i) => { const s = kit.start(kit.shake(q.p, r, noise)), z = .7 * mood[q.att ? 0 : 1] + .714 * r(); return { i, q, iso: q.iso, s, u: 1 / (1 + Math.exp(-1.702 * z)), in: q.first, since: q.first ? 0 : -1, out: null, fl: 1, A0: s.A, D0: s.D, T0: s.T + s.pool, hit: 0, sup: 0, c: 0, act: [], san: S.san[i] }; }), by = Object.fromEntries(X.map(x => [x.iso, x])), A = by[C.attacker], D = by[C.target];
  if (tr) tr.start = X.map(x => ({ A: x.s.A, D: x.s.D, S: x.s.S }));
  A.s.spirit = S.spirit[0]; D.s.spirit = S.spirit[1]; for (const x of X) x.s.jam = kit.jam(x.s, x.q.att ? D.s : A.s);
  for (const x of X) { const f = C.shock?.[x.iso] ?? (x === D && !warned ? .12 : 0); if (f) { x.s.A *= 1 - f; x.s.D *= 1 - f; x.s.M *= 1 - .8 * f; x.shock = f; } if (warned && x.q.first) { const m = Math.min(x.s.pool, x.s.p.res * .4); x.s.T += m; x.s.pool -= m; } }
  const F = C.fronts.map(f => { const on = by[f.on], own = by[Object.keys(f.by)[0]], Dk = f.D || on.s.p.depth, back = f.back ?? own.s.p.depth; return { f, on, own, x: f.begun ? Dk : 0, D: Dk, back: limited ? 0 : back, open: !f.opens && !f.needs, u: even(), shore: null, week: 0, taken: 0, peak: 0, cross: even() < crossChance(S, on, own), cap: (Dk < 30 ? 45 : Dk < 100 ? 260 : 800) * g.cap, kind: f.kind, dir: 0, lost: [0, 0] }; });
  const strait = T.strait && C.strait ? { ...T.strait, on: false, u: even(), level: 0, clear: 0 } : null, side = a => X.filter(x => x.in && !x.out && x.q.att === a && !x.q.help), deep = () => Math.max(0, ...F.map(f => -f.x / f.D)), struck = new Set(C.bases || []); let ratio = 1, end = null, spread = false;

  for (let w = 0; w < W && !end; w++) {
    const y = kit.years(w), news = [];
    // ---- who joins, and how much has arrived. No government decides on the first day, so nobody joins in the first week.
    const now = { in: i => by[i]?.in && !by[i].out, struck: i => struck.has(i) && w > 0, deep: deep(), close: Math.max(0, ...F.filter(f => f.on === D).map(f => f.x / f.D)), fall: D.c };
    for (const x of X) if (!x.in && !x.out && !x.q.help) { const from = Math.max(1, (x.q.who.after || 0) + (C.late?.[x.iso] || 0) - (warned ? 2 : 0)); if (w >= from && x.u < (x.p = willing(S, x.q, now))) { x.in = true; x.since = w; news.push(['join', x.iso]); if (!C.start?.includes(x.iso)) spread = true; } }
    // aircraft need bases that are close enough: without the host nation, only a part of the partner's forces can take part
    for (const x of X) { const ramp = x.q.who.ramp || 1, there = r => x.q.first ? 1 : clamp((w - x.since + 1 + (warned ? r * .4 : 0)) / r, .12, 1), k = there(ramp); const host = x.q.who.base; const part = x.in && !x.out ? host && !now.in(host[0]) ? host[1] : 1 : 0; x.here = k * part; x.quick = there(Math.min(ramp, x.q.who.fly || ramp)) * part; x.act = []; }
    const G = [side(true), side(false)], heat = C.calm && !spread ? C.calm : limited ? .7 : 1;                         // a quarrel stays small until others join
    if (y) for (const x of [...G[0], ...G[1]]) kit.longwar(x.s, y, x.q.who.abroad || x === A);

    // ---- strikes: missiles and aircraft of one side are shared out among the targets of the other
    const air = [0, 0]; for (const k of [0, 1]) for (const x of G[k]) { const s = x.s, Mp = s.p.Mp * s.gr; let use = Math.min(s.M, s.p.M / 10 + Mp) * heat; s.M = Math.max(0, s.M + Mp - use); x.fire = use * x.q.who.m * x.q.share * x.quick * Math.sqrt(s.jam); x.fly = s.A * s.p.q * x.q.who.a * x.q.share * x.quick; air[k] += x.fly; }
    const targets = k => { const t = G[1 - k].map(x => [x, x.q.who.hit * (x === A && limited ? .25 : 1) * (x.q.who.abroad ? x.quick : 1)]); if (k === 0 && C.bases && w < 2) for (const i of C.bases) if (!by[i].in) t.push([by[i], by[i].q.who.hit]); const sum = t.reduce((a, q) => a + q[1], 0) || 1; return t.map(([x, v]) => [x, v / sum]); };
    for (const x of X) { x.hit = 0; x.sup = 0; x.on = 0; } const aim = [targets(0), targets(1)];
    for (const k of [0, 1]) { const fire = G[k].reduce((t, x) => t + x.fire, 0); for (const [v, part] of aim[k]) {
      const near = v.q.who.abroad ? .15 * v.quick : v.q.who.d ?? 1, own = v.s.D * near, friends = G[1 - k].filter(x => x !== v), D2 = own + friends.reduce((t, x) => t + x.s.D * .04 * x.quick, 0), U = fire * part; v.hit = U * U / (U + g.leak * D2 + 1e-9);
      const post = v === D || v === A ? .8 : .25, X1 = Math.pow(air[k] * Math.min(1, part * 1.25) + 1e-9, 1.5), Y1 = Math.pow(v.s.A * v.s.p.q * (v.q.who.abroad ? v.q.who.a * v.quick : 1) + friends.reduce((t, x) => t + x.fly * post, 0) + g.kad * D2 + 1e-9, 1.5); v.sup = X1 / (X1 + Y1); v.on = air[k] * part; v.def = D2; if (part * fire > .5 || part * air[k] > 5) { if (!struck.has(v.iso)) { struck.add(v.iso); if (!v.in) news.push(['bases', v.iso]); } } } }
    const over = k => aim[k].reduce((t, [v, part]) => t + v.sup * part, 0), sky = [over(0), over(1)];
    for (const k of [0, 1]) { const PA = air[k] + 1e-6, PB = air[1 - k] + 4 * aim[k].reduce((t, [v, part]) => t + v.def * part, 0) * sky[k], f = g.cair * Math.pow(PB / PA, .8) * (.25 + sky[k] * sky[k]) * heat; for (const x of G[k]) { const s = x.s; s.A *= 1 - clamp(Math.min(f, .35) * x.q.who.a * x.quick + .0009 * x.hit, 0, .35) * s.care; s.D *= 1 - clamp((.0010 * x.hit + .030 * x.sup * x.sup * Math.min(1, x.on / (x.fly + 1))) * (x.q.who.abroad ? .15 : 1), 0, .25) * s.care; } }

    // ---- the sea, the ports and the straits
    const full = [0, 0], sea = [0, 0]; for (const k of [0, 1]) for (const x of G[k]) { x.pow = seaOf(x, x.quick); full[k] += x.pow; sea[k] += x.pow * x.fl; } sea[0] += .3; sea[1] += .05 * D.s.D * D.s.p.q + .3;
    for (const k of [0, 1]) { const odds = sea[1 - k] / (full[k] + 1); for (const x of G[k]) if (x.q.who.n && !x.q.help) x.fl = Math.max(.05, x.fl - .05 * heat * (x.q.first ? Math.min(7, odds) : Math.min(2.2, odds) * x.quick * .95)); }   // partners do not sail into a battle that they would lose
    ratio = sea[0] / sea[1];
    if (strait) {
      const S0 = C.strait; if (!strait.on && w >= S0.week && strait.u < S0.p && by[strait.by].in) { strait.on = true; news.push(['strait', strait.by]); }
      if (strait.on) { const mine = by[strait.by], lead = mine.q.att ? 1 / ratio : ratio, arms = clamp(.25 + .75 * mine.s.M / (mine.s.p.M + 1e-9), 0, 1) * (1 - .5 * Math.min(1, mine.s.hurt)); strait.clear += .0065 * clamp(lead - 1, 0, 4) * (1.25 - arms) + (F.some(f => f.on === mine && f.x > .5 * f.D) ? .06 : 0); strait.level += (.95 * Math.exp(-strait.clear) - strait.level) * .45; }
    }
    for (const x of [...G[0], ...G[1]]) {
      const k = x.q.att ? 0 : 1, sent = o.world === false ? 0 : inForce(w - x.since) * x.san.lost, wall = strait?.on && strait.hits[x.iso] ? strait.hits[x.iso] * strait.level : 0, fleet = x.q.n.econ.sea * (x.q.who.sea || 0) * closed(sea[1 - k] / sea[k]) * (C.calm && !spread && !(C.shut && x === D) ? .4 : 1);
      x.shut = 1 - (1 - fleet) * (1 - wall * .8); x.sent = sent; x.wall = wall; x.fleet = fleet; if (x.bled !== w - 1) x.s.S = Math.min(60, x.s.S + .85); kit.supply(x.s, { hit: x.q.who.abroad ? 0 : x.hit }, w - x.since, 1 - (1 - sent) * (1 - x.shut));
      const ind = x.s.p.ind * 9 * x.s.p.bear, d = x.q.who.abroad ? 0 : (x.hit + BOMBS * x.on * x.sup * x.sup * heat) / ind; x.s.blows += d; x.s.hurt = (x.s.hurt + d) * (y ? kit.repair(x.s, y) : .997);
    }

    // ---- the fronts
    for (const f of F) {
      if (!f.open) { const q = f.f.opens, go = f.f.needs ? now.in(f.f.needs) || by[f.f.needs].in : w >= q.week && f.u < q.p; if (go && !end) { f.open = true; f.week = w + 1; news.push(['front', f.f.id]); } else continue; }
      const m = f.f.hill, arm = m ? .35 : 1, dr = m ? .75 : 1, aw = m ? .5 : 1, e = m ? .65 : .5, kA = f.own.q.att ? 0 : 1, over1 = f.on.sup, over2 = f.own.sup, was = f.x;
      const group = (part, k, cas) => { const l = Object.entries(part).map(([i, v]) => [by[i], v]).filter(([x]) => x?.in && !x.out).map(([x, v]) => [x, v * x.here * x.q.share * x.q.mass * (x.beaten ? .15 : 1)]); let T1 = 0, fp = 0, dp = 0, q = 0; for (const [x, v] of l) { const s = x.s; T1 += s.T * v; q += s.p.q * s.T * v; fp += s.F * s.m * arm * v; dp += s.Dr * (.5 + .5 * s.m) * g.dr * dr * s.jam * v; } return { l, T: T1, fp, dp, q: T1 ? q / T1 : 1, cas: g.kc * (f.f.D < 100 ? Math.min(cas, 260) : cas) * aw, k }; };          // a short front gives work to only so many aircraft
      const power = (z, T1 = z.T, more = 1) => (z.L = z.q * Math.pow(teff(T1, f.cap) + 1e-6, e) * Math.pow((z.fp + z.dp) * more + z.cas + 1e-6, 1 - e));
      const hurtBy = (z, lo, def, att) => { const rt = Math.pow(clamp(lo / (z.L * def + 1e-9), .05, 12), .8), l = Math.min(g.ct * teff(z.T, f.cap) * rt * att, .12 * z.T); for (const [x, v] of z.l) { const p = z.T ? x.s.T * v / z.T : 0; x.s.T -= l * p; x.s.cum += l * p; x.s.lost += l * p; x.lostNow = (x.lostNow || 0) + l * p; x.s.F *= 1 - clamp(.009 * rt * att, 0, .12) * Math.min(1, v); x.ground = true; if (T1of(z) > 1) x.bled = w; } f.lost[z.k] += l; };
      const inv = group(f.f.by, kA, air[kA] * .6 * over1 * over1), own = group(f.f.of, 1 - kA, air[1 - kA] * .6 * over2 * over2), at = sea[kA], de = sea[1 - kA]; f.sides = [inv, own];
      if (f.kind === 'isle') { // a small island goes to whoever controls the sea around it
        if (f.x < f.D && at > 1.3 * de && over1 > .3) f.x = Math.min(f.D, f.x + f.D * .75); else if (f.x > 0 && de > 1.2 * at && 1 - over1 > .4 && w - f.taken >= 3) f.x = Math.max(0, f.x - f.D * .5); if (f.x >= f.D * .99 && f.x !== was) f.taken = w; f.dir = Math.sign(f.x - was); f.peak = Math.max(f.peak, f.x); continue;
      }
      const dig = f.on.s.p.home * (m ? 1.12 : 1), speed = v => Math.min(70, g.v * (f.D < 100 ? .6 : 1) * (m ? .45 : 1) * Math.pow(v - g.thr, 1.3));
      if (f.kind === 'sea') {
        const lift = inv.l.reduce((t, [x, v]) => t + x.q.n.assets.lift * (x.q.who.abroad ? .9 * x.q.who.n : 3) * Math.min(1, v), 0); f.lift = lift;
        if (!f.shore) { if (!f.failed && w >= 3 && at > 2 * de && over1 > .45 && lift > .5) { inv.T = lift; inv.fp = Math.min(inv.fp * .35, lift * 7); power(inv, lift, 1.6); power(own); if (inv.L > .75 * own.L * dig) { f.shore = { T: lift, F: inv.fp, more: lift * .06, left: lift * 1.5, cum: 0, tot: lift * 2.5 }; f.week = w + 1; news.push(['land', f.f.id]); } } if (!f.shore) { f.dir = 0; continue; } }
        const p = f.shore; if (de > at) { const k = de > 2 * at ? .9 : .95; p.T *= k; p.F *= k * .97; } else if (p.left > 0) { p.T += p.more; p.left -= p.more; }   // an army whose ships are gone runs dry
        inv.T = p.T; inv.fp = p.F; power(inv, p.T); power(own); const r1 = inv.L / (own.L * dig), r2 = own.L / (inv.L * kit.BACK), room = f.D * Math.min(1, p.T / ((f.f.pop ?? f.on.s.p.pop) * kit.HOLD)); f.r = r1;
        if (r1 > g.thr) f.x += Math.min(speed(r1), Math.max(0, room - f.x)); else if (r1 < .45) { for (const [x, v] of inv.l) { x.s.lost += p.T * Math.min(1, v); } f.shore = null; f.failed = true; f.x = 0; news.push(['thrown', f.f.id]); continue; } else if (r2 > g.thr) f.x = Math.max(0, f.x - speed(r2));
        const rt = Math.pow(clamp(own.L / (inv.L + 1e-9), .05, 12), .8), rest = C.goal.hold && f.x >= f.D * .99 ? .25 : 1, l = Math.min(g.ct * teff(p.T, f.cap) * rt * 1.35, .12 * p.T) * rest; p.T -= l; p.cum += l; p.F *= 1 - clamp(.009 * rt * 1.35, 0, .12); for (const [x] of inv.l.slice(0, 1)) { x.s.lost += l; x.ground = true; x.bled = w; } f.lost[kA] += l; hurtBy(own, inv.L, dig, rest); if (p.cum / (p.tot * .45) > 1) { f.shore = null; f.failed = true; f.x = 0; news.push(['thrown', f.f.id]); }
      } else {
        power(inv); power(own); const inside = f.x < 0, a1 = inside ? own : inv, b1 = inside ? inv : own, digs = inside ? f.own.s.p.home : dig; if (inside) a1.L *= kit.FAR; const r1 = a1.L / (b1.L * digs + 1e-9), r2 = b1.L / (a1.L * kit.BACK + 1e-9), depth = inside ? f.back : f.D, pop = inside ? f.own.s.p.pop : f.f.pop ?? f.on.s.p.pop, room = depth * Math.min(1, a1.T / (pop * kit.HOLD)), dirr = inside ? -1 : 1, on = Math.abs(f.x); f.r = inside ? -r1 : r1; let push = false;
        if (r1 > g.thr) f.x += dirr * Math.min(speed(r1), Math.max(0, room - on)); else if (r2 > g.thr && on > 0) { push = true; f.x = dirr * Math.max(0, on - speed(r2)); }
        const calm = !push && C.goal.hold && f.x >= f.D * .99 ? .2 : 1;                                   // whoever has what it wanted digs in
        if (push) { hurtBy(a1, b1.L, kit.BACK, 1); hurtBy(b1, a1.L, 1, 1.35); } else { hurtBy(a1, b1.L, 1, 1.35 * calm); hurtBy(b1, a1.L, digs, calm); }
        if (!inside && f.x <= 0 && f.cross && f.back > 0 && own.L * kit.FAR / (inv.L * f.own.s.p.home) > g.thr) { f.x = -.01; f.own.s.soil = kit.GUARD; news.push(['over', f.f.id]); }
        f.x = clamp(f.x, -f.back, f.D);
      }
      f.dir = Math.abs(f.x - was) < .15 ? 0 : Math.sign(f.x - was); f.peak = Math.max(f.peak, f.x);
    }

    // ---- how close each nation is to giving up. Partners at its side make a nation hold on longer.
    for (const k of [0, 1]) for (const x of G[k]) x.back = Math.min(1, G[k].reduce((t, z) => t + (z !== x ? z.quick * Math.min(1, z.q.n.total / 60) : 0), 0) / 3);
    for (const x of [...G[0], ...G[1]]) {
      const s = x.s, home = !x.q.who.abroad, line = F.find(f => f.on === x && f.sides && f.sides[1].l.length > 1), others = line ? 1 - (line.sides[1].l.find(q => q[0] === x)?.[1] || 0) * s.T / Math.max(1e-6, line.sides[1].T) : 0, land = Math.max(0, ...F.filter(f => f.on === x && f.kind !== 'isle').map(f => f.x / f.D * Math.min(1, 1.3 * f.D / s.p.depth)), ...F.filter(f => f.own === x && f.back).map(f => -f.x / f.back)), army = x.ground ? strain(s) / (x.q.role || home && F.some(f => f.on === x) ? 1 + (others > .35 ? 1.5 : 0) : .55) : 0, firm = x.q.att ? 1 : .82, force = x.q.role || x.ground ? 0 : firm * Math.max(x.q.who.n * x.q.n.assets.major > 1 ? (1 - x.fl) / .95 : 0, x.A0 > 8 ? (1 - s.A / x.A0) / Math.max(.3, x.q.who.a) / 1.5 : 0);           // partners pull back once most of what they sent is lost
      if (x === D && C.goal.hold && army > 1) x.beaten = true;
      x.parts = { army, land, hurt: home ? s.hurt * (x.sup > .75 ? 1 : .6) / (1 + .6 * x.back) : 0, siege: s.siege / (1 + .3 * x.back), force }; x.c = Math.min(1.2, Math.max(...Object.values(x.parts)));
    }
    // ---- what every nation does this week
    if (tr) {
      const shutBy = k => ratio > 0 && (k ? 1 / ratio : ratio) > 1.25;
      for (const k of [0, 1]) for (const x of G[k]) {
        const act = x.act, foe = k ? A : D; if (x.since === w && !x.q.first) act.push(['join', null, 99]);
        for (const f of F) if (f.open && f.sides) { const mine = f.sides.find(z => z.l.some(([q, v]) => q === x && v * q.s.T > .05)); if (!mine) continue; const inv = mine === f.sides[0], up = inv ? f.dir : -f.dir, wet = f.kind === 'sea' && inv; if (wet && !f.shore) continue; if (f.kind === 'sea' && !f.shore) { if (!f.failed) act.push(['guard', f.f.id, 22]); continue; } act.push([news.some(q => q[0] === 'land' && q[1] === f.f.id) && inv ? 'land' : up > 0 ? 'push' : up < 0 ? 'fall' : 'hold', f.f.id, 60 + Math.min(20, mine.T)]); }
        const top = [...aim[k]].sort((a, b) => b[1] - a[1])[0]; if (top && x.fire + x.fly * .02 > .35) act.push(['strike', top[0].iso, 30 + Math.min(25, x.fire + x.fly * .02), aim[k].filter(q => q[1] > .12).map(q => q[0].iso)]);
        if (x.pow * x.fl > .06 * sea[k] && x.fl > .12 && (x.q.who.n || 0) * (x.q.n.assets.major + x.q.n.assets.cap) > .8) act.push([strait?.on && !by[strait.by].q.att === !k && strait.level > .25 && x.iso !== strait.by ? 'sweep' : C.goal.starve && k === 1 && x !== D ? 'convoy' : shutBy(k) && foe.shut > .2 ? 'shut' : 'sea', foe.iso, 28 + Math.min(25, 30 * x.pow * x.fl / sea[k])]);
        if (strait?.on && x.iso === strait.by && strait.level > .3) act.push(['strait', null, 58]); if (x.here < .85 && x.q.who.abroad) act.push(['move', null, 20 + 30 * (1 - x.here)]); act.sort((a, b) => b[2] - a[2]);
      }
      tr.push({ w: w + 1, news, sea: [sea[0], sea[1]], left: [G[0], G[1]].map((l, k) => full[k] ? l.reduce((t, x) => t + x.pow * x.fl, 0) / full[k] : 0), sky, ratio, strait: strait?.on ? strait.level : 0, fronts: F.map(f => ({ id: f.f.id, open: f.open, x: f.x, D: f.D, back: f.back, dir: f.dir, r: f.r || 0, ashore: !!f.shore || f.kind !== 'sea', T: f.sides ? f.sides.map(z => z.T) : [0, 0], who: f.sides ? f.sides.map(z => z.l.filter(q => q[1] * q[0].s.T > .05).map(q => q[0].iso)) : [[], []], lost: [...f.lost], lift: f.lift || 0 })),
        who: X.map(x => ({ in: x.in, out: x.out, here: x.here, quick: x.quick, T: x.s.T, lost: x.s.lost, A: x.s.A, fl: x.fl, D: x.s.D, M: x.s.M, S: x.s.S, m: x.s.m, hurt: x.s.hurt, hit: x.hit, sup: x.sup, shut: x.in ? x.shut || 0 : 0, sent: x.sent || 0, wall: x.wall || 0, siege: x.s.siege, long: x.s.short, c: x.c, parts: x.parts, act: x.act.map(a => [a[0], a[1], a[3]]), p: x.p })) });
    }
    // ---- partners who have had enough leave. Occupied nations are out.
    const exits = []; for (const x of [...G[0], ...G[1]]) if (!x.q.role && x.c >= 1) { x.out = x.parts.land >= 1 ? 'taken' : 'left'; exits.push([x.out === 'taken' ? 'fallen' : 'leave', x.iso]); } if (tr && exits.length) tr.at(-1).news.push(...exits);
    end = judge(S, { w: w + 1, X, by, A, D, F, strait, ratio, last: w + 1 >= W, spread, o });
    if (tr && end) tr.at(-1).end = true;
  }
  return end;
}
const T1of = z => z.T;
/** Chance that the side that is attacked carries the war over the border. */
function crossChance(S, on, own) { if (S.opt.far === 'limited') return 0; const c = { grab: .2, clash: 0, answer: -.1 }[S.C.cause]; return clamp(.5 + c + .04 * (on.q.n.scores.will - 5) - (own.q.n.star && S.opt.nuclear ? (on.q.n.star ? .2 : .3) : 0), .05, .95); }

/** Has one side reached its aim, or lost the means to go on? */
function judge(S, { w, X, A, D, F, strait, ratio, last, o }) {
  const goal = S.C.goal, done = (win, how, more = {}) => ({ win, how, week: w, fronts: F.map(f => f.x), joined: X.filter(x => x.in && !x.q.first).map(x => x.iso), left: X.filter(x => x.out).map(x => x.iso), lost: X.map(x => x.s.lost), hurt: X.map(x => Math.min(1, x.s.hurt)), ...more }), front = id => F.find(f => f.f.id === id), share = id => { const f = front(id); return f.x / f.D; };
  if (o.nuclear) for (const x of X) if (x.in && !x.out && x.q.n.star && !x.q.who.abroad) { const h = Math.max(x.parts?.land || 0, x.sup > .75 ? x.parts?.hurt || 0 : 0, x.s.siege); if (h >= NUCLEAR) return done(null, 'nuclear', { risk: x.iso }); }
  if (goal.take && goal.take.every(id => share(id) >= .999)) return done('att', 'taken'); if (goal.any && goal.any.some(id => share(id) >= .999)) return done('att', 'taken');
  const held = goal.hold ? [goal.hold].flat() : [], allied = held.length && X.some(x => x.in && !x.out && !x.q.att && !x.q.role && !x.q.help && x.q.n.total > 38), p = D.parts, q = A.parts; // for a piece of land, partners fight on even when the first army is beaten
  if (p && !allied) { if (p.army > 1) return done('att', 'broke'); if (p.land >= 1 && !goal.hold) return done('att', 'taken'); if (p.siege >= 1) return done('att', 'starved'); if (goal.damage < 1 ? D.s.hurt >= goal.damage : p.hurt >= 1 && D.sup > .7) return done('att', goal.damage < 1 ? 'punished' : 'subdued'); }
  if (q) { if (q.army > 1) return done('def', q.land > .05 ? 'overrun' : 'repelled'); if (q.land >= 1) return done('def', 'overrun'); if (q.siege >= 1) return done('def', 'quit'); if (q.hurt >= 1 && A.sup > .7) return done('def', 'backfire'); }

  if (held.length && w > 5 && held.every(id => front(id).open && front(id).x <= 0) && held.some(id => front(id).peak > 1) && F.every(f => held.includes(f.f.id) || !f.open)) return done('def', 'retaken');
  if (goal.strait && strait && w > 6 && strait.level < .3) return done('def', 'reopened');
  if (goal.starve && w > 8 && D.shut < .25) return done('def', 'opened');
  if (F.length && !goal.hold && !goal.damage && F.every(f => f.kind === 'sea') && F.every(f => f.failed)) return done('def', 'thrown');
  if (!last) return null;
  if (held.length) return Math.max(...held.map(share)) >= .5 ? done('att', 'kept') : Math.max(...held.map(share)) > .1 ? done(null, 'split') : done('def', F.some(f => f.x < -.02 * f.D) ? 'pushed' : held.some(id => front(id).peak > 1) ? 'retaken' : 'held'); if (goal.strait) return strait.level > .5 ? done('att', 'closed') : done('def', 'reopened');
  const best = Math.max(0, ...F.filter(f => (goal.take || goal.any || []).includes(f.f.id)).map(f => f.x / f.D)); if (best > .5) return done('att', 'half'); if (F.some(f => f.x < -.02 * f.D)) return done('def', 'pushed'); return done('def', goal.starve ? 'endured' : goal.damage ? 'endured' : 'held');
}
/** Fights a scenario many times and counts the results. */
export function many(S, n, seed = 1) { const runs = []; for (let i = 0; i < n; i++) runs.push([seed + i * 7919, fight(S, seed + i * 7919)]); return runs; }
