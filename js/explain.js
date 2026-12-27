// Turns the numbers of a simulated war into plain sentences: the result, the key moments, what decided it and what is left out.
import { the, The, num, pct, list } from './util.js';
import { odds, shock, offset } from './engine.js';

export const pos = n => the(n) + (/s$/.test(n.name) ? '’' : '’s'); const cap = s => s[0].toUpperCase() + s.slice(1); export const Pos = n => cap(pos(n));
const round = x => x >= 1000 ? Math.round(x / 100) * 100 : x >= 200 ? Math.round(x / 10) * 10 : x >= 20 ? Math.round(x / 5) * 5 : Math.round(x);
export const k = x => { const v = x * 1000; return num(v >= 100000 ? Math.round(v / 10000) * 10000 : v >= 10000 ? Math.round(v / 1000) * 1000 : Math.round(v / 100) * 100); };   // thousands of soldiers, rounded
const months = m => m === 1 ? 'one month' : `${m} months`;
/** A length of time in words, such as "9 weeks", "about 8 months" or "2 years and 3 months". */
export const span = w => { if (w === 13) return 'three months'; if (w === 26) return 'six months'; if (w <= 16) return w === 1 ? 'one week' : `${w} weeks`; if (w < 50) return `about ${months(Math.round(w / 4.35))}`; let y = Math.floor(w / 52), m = Math.round(w % 52 / 4.35); if (m === 12 || y === 0) { y++; m = 0; } return (y === 1 ? 'a year' : `${{ 2: 'two', 3: 'three', 4: 'four', 5: 'five' }[y] || y} years`) + (m ? ` and ${months(m)}` : ''); };
/** A point in time for the clock and the list of events. */
export const when = (w, n) => n <= 52 ? `Week ${w}` : `Year ${Math.floor((w - 1) / 52) + 1}, week ${(w - 1) % 52 + 1}`;
const inWeek = w => w <= 52 ? `in week ${w}` : `after ${span(w)}`, weary = w => w > 70 ? ' By then its people were also tired of the war.' : '';
export const isReal = f => f === 'attackA' || f === 'attackB';
export const roles = (A, B, f) => f === 'attackB' ? { at: B, de: A, a: 'B', b: 'A' } : { at: A, de: B, a: 'A', b: 'B' };
export const FIELD = { plains: 'Open plains', mountains: 'Mountains', sea: 'Islands and sea' };
export const fieldName = (A, B, f) => isReal(f) ? `Real map, ${the(roles(A, B, f).at)} attacks` : FIELD[f];
const seaSpan = o => span(Math.min(26, o.weeks));

/** The result of one run in a headline and a short explanation. */
export function outcome(s, z) {
  const { A, B, opt: o } = s, f = o.field, r = f === 'attackB' ? s.rba : s.rab, { at, de } = roles(A, B, f), W = z.win === 'A' ? A : z.win === 'B' ? B : null, L = W === A ? B : A, x = Math.abs(z.x || 0), D = z.D, wk = z.week, full = f === 'sea' ? seaSpan(o) : span(o.weeks), gained = x < 1 ? 'less than 1 km' : `${num(x)} km`;
  if (z.how === 'nuclear') { const R = z.risk === 'A' ? A : B; return { head: 'The run stops at nuclear risk', body: `After ${span(wk)}, ${the(R)} is close to collapse, and it has nuclear weapons. A government in that position might use them, so the simulation stops here and names no winner.` }; }
  if (f === 'plains' || f === 'mountains') return {
    front: () => ({ head: `${The(W)} wins in ${span(wk)}`, body: `Its army pushed the front ${num(D)} km forward, right across the battlefield to ${L.capital}. ${Pos(L)} army could not stop it.` }),
    broke: () => ({ head: `${The(W)} wins in ${span(wk)}`, body: `${Pos(L)} army broke. It lost more soldiers than it could bear, while ${pos(W)} army held together.${weary(wk)}` }),
    bothbroke: () => ({ head: 'Both armies break', body: `After ${span(wk)} both armies had lost more soldiers than they could bear. Nobody was left to win.` }),
    ahead: () => ({ head: `${The(W)} is ahead when time runs out`, body: x > .3 * D ? `After ${full} its army had moved the front ${num(x)} km forward, but it had not finished the war.` : `After ${full} the front had not moved far, but its army had clearly more fighting strength left.` }),
    stalemate: () => ({ head: 'Neither side wins', body: `After ${full} ${x < 1 ? 'the front had hardly moved' : `the front had moved only ${num(x)} km`}, and neither army was clearly stronger.` }) }[z.how]();
  if (f === 'sea') return {
    navy: () => ({ head: `${The(W)} controls the sea in ${span(wk)}`, body: `${The(L)} lost most of the ships, aircraft and missiles that it could use at sea.` }),
    navyahead: () => ({ head: `${The(W)} is ahead at sea when time runs out`, body: `After ${full} it had lost clearly less of its strength at sea than ${the(L)}.` }),
    navystalemate: () => ({ head: 'Neither side controls the sea', body: `After ${full} both had lost about the same share of their strength at sea.` }),
    bothsunk: () => ({ head: 'Both fleets are used up', body: `After ${span(wk)} each side had lost more than two thirds of its strength at sea.` }) }[z.how]();
  return {
    occupied: () => ({ head: `${The(at)} conquers ${the(de)} in ${span(wk)}`, body: z.by === 'front' ? `Its army advanced ${num(D)} km. The model treats that depth as enough to hold the heart of the country.` : `Its army had advanced ${gained} when ${pos(de)} army broke. The defenders had lost more soldiers than they could bear.${weary(wk)}` }),
    subdued: () => ({ head: `${The(at)} forces ${the(de)} to give in from the air`, body: `It controlled the sky, and its strikes destroyed so much industry and infrastructure that the model counts it as a surrender. ${x >= 1 ? `Its army had advanced ${num(x)} km on the ground.` : z.landWeek ? 'Its army had landed but had gained almost no ground.' : 'It did not occupy the country.'}` }),
    halfway: () => ({ head: `${The(at)} takes much of the country but cannot finish`, body: `After ${full} it had advanced ${num(x)} km of the ${num(D)} km it needed. The model counts that as a win, but not a full one.` }),
    repelled: () => z.by === 'broke' ? ({ head: `${The(de)} holds, and the attack collapses`, body: `The invading army broke ${inWeek(wk)}. It had advanced ${gained} of the ${num(D)} km it needed and had lost more soldiers than it could bear.${weary(wk)}` }) : ({ head: `${The(de)} holds out`, body: `After ${full}, ${the(at)} had advanced ${x < 1 ? '' : 'only '}${gained} of the ${num(D)} km it needed.` }),
    thrown: () => ({ head: `${The(de)} throws the landing back into the sea`, body: `The landing force came ashore ${inWeek(z.landWeek || wk)}, but it was too weak to hold its beach.` }),
    reach: () => ({ head: `${The(at)} cannot finish this war`, body: z.sup > .6 ? 'It won control of the sky, but it could not land an army that would hold, and its strikes did not do enough damage to force a surrender.' : z.sup > .15 ? 'It could strike from afar, but it could not control the sky or land an army that would hold.' : r.type === 'far' && r.navy + r.air + r.missile < .6 ? 'The two are too far apart. Very little of its strength reaches the other country.' : `It never controlled the sky${r.type === 'land' ? '' : ' or the sea'}, so it could not land an army that would hold.` }) }[z.how]();
}

/** Groups many runs by the way they ended. Each group keeps its runs, so that one of them can be shown. */
export function endings(s, runs) {
  const { A, B, opt: o } = s, f = o.field, { at, de } = roles(A, B, f), m = new Map(), full = f === 'sea' ? seaSpan(o) : span(o.weeks);
  for (const [seed, z] of runs) { const key = [z.how, z.win, z.risk, isReal(f) && z.how === 'repelled' ? z.by : ''].join(); if (!m.has(key)) m.set(key, { z, key, runs: [] }); m.get(key).runs.push([seed, z]); }
  const label = z => { const W = z.win === 'A' ? A : B, L = W === A ? B : A; return {
    nuclear: () => `Stopped, because ${the(z.risk === 'A' ? A : B)} might use nuclear weapons`, front: () => `${The(W)} wins by breaking through`, broke: () => `${The(W)} wins, because ${pos(L)} army breaks`, ahead: () => `${The(W)} is ahead after ${full}`, stalemate: () => 'Neither side wins', bothbroke: () => 'Both armies break',
    navy: () => `${The(W)} controls the sea`, navyahead: () => `${The(W)} is ahead at sea after ${full}`, navystalemate: () => 'Neither side controls the sea', bothsunk: () => 'Both fleets are used up',
    occupied: () => `${The(at)} conquers ${the(de)}`, subdued: () => `${The(at)} forces a surrender from the air`, halfway: () => `${The(at)} takes much of the country`, repelled: () => z.by === 'broke' ? `${The(de)} holds, and the attack collapses` : `${The(de)} holds out`, thrown: () => `${The(de)} throws back the landing`, reach: () => `${The(at)} cannot finish the war` }[z.how](); };
  return [...m.values()].map(e => { e.runs.sort((p, q) => p[1].week - q[1].week || Math.abs(p[1].x || 0) - Math.abs(q[1].x || 0) || (p[1].dmg || 0) - (q[1].dmg || 0)); const n = e.runs.length, half = e.runs.slice(n >> 2, n - (n >> 2)), typical = half.map(q => [offset(s, q[0]), q]).sort((p, q) => p[0] - q[0])[0][1]; return { ...e, seed: typical[0], typical: typical[1], share: e.runs.length / runs.length, label: label(e.z), side: e.z.how === 'nuclear' ? 'nuke' : e.z.win || 'none' }; }).sort((p, q) => q.share - p.share);
}

/** What happened when. Each event: week w, side s, text t, a shorter text b for the line below the map, and y = [topic, side], the question that explains it (see why.js). */
export function events(s, T, z) {
  const { A, B, opt: o } = s, f = o.field, real = isReal(f), { at, de, a: ia, b: ib } = roles(A, B, f), N = { a: at, b: de }, I = { a: ia, b: ib }, r = f === 'attackB' ? s.rba : s.rab, S0 = T.start, out = [], done = new Set();
  const add = (w, side, t, p = 1, y = null, b = null) => out.push({ w, s: side ? I[side] : null, t, p, y: y && [y, y === 'dmg' ? ib : side ? I[side] : null], b }), once = (key, fn) => { if (!done.has(key)) { done.add(key); fn(); } };
  if (o.first && !real) { const X = o.first === 'A' ? A : B, Y = X === A ? B : A; out.push({ w: 0, s: o.first, t: `${The(X)} strikes first. ${The(Y)} loses about ${pct(shock(X === A ? s.pa : s.pb, X === A ? s.pb : s.pa))} of its aircraft and air defences on the ground.`, p: 9 }); }
  else add(0, real ? 'a' : null, f === 'sea' ? 'Two fleets, with aircraft and missiles behind them, fight for control of the water.' : !real ? 'The two armies meet head on.' : r.type === 'land' ? `${Pos(at)} army crosses the border.` : r.navy + r.air + r.missile < .1 ? `${The(at)} is about ${num(round(r.d))} km away. Very little of its strength can get there.` : `${The(at)} sends ${list([r.navy > .05 && 'ships', r.air > .05 && 'aircraft', r.missile > .05 && 'missiles'].filter(Boolean))}${r.type === 'far' ? ` across about ${num(round(r.d))} km` : ' across the water'}.`, 9);
  T.forEach((t, i) => {
    if (f === 'sea') { for (const [c, v, v0] of [['a', t.sx, t.sx0], ['b', t.sy, t.sy0]]) for (const [q, w] of [[.5, 'half'], [.75, 'a quarter']]) if (v / v0 < q) once(c + q, () => { done.add(c + .75); add(t.w, c, `${The(N[c])} has lost ${w} of its strength at sea.`, q < .6 ? 3 : 1, 'ships'); }); return; }
    const nx = T[i + 1] || t;
    for (const c of ['a', 'b']) {
      const v = t[c], n = N[c], z0 = S0[c];
      if (v.sup > .7 && nx[c].sup > .7) once('sky' + c, () => add(t.w, c, `${The(n)} wins control of the sky.`, 4, 'sky')); else if (v.sup < .5 && done.has('sky' + c)) once('lost' + c, () => add(t.w, c, `${The(n)} loses control of the sky again.`, 3, 'sky'));
      if (z0.A >= 12 && v.A < z0.A * .5) once('air' + c, () => add(t.w, c, `${The(n)} has lost half of its combat aircraft.`, 3, 'air'));
      if (z0.D >= 4 && v.D < z0.D * .5) once('def' + c, () => add(t.w, c, `${The(n)} has lost half of its air defences.`, 2, 'def'));
      if (v.m < .97 && (c === 'b' || !real || r.type === 'land' || t.landed)) once('dry' + c, () => add(t.w, c, `${The(n)} has used up its stored ammunition. Its factories supply about ${pct(v.m)} of what it needs.`, 4, 'ammo', `${The(n)} has used up its stored ammunition.`));
      const st = v.strain; if (v.cum > 1 && st > .5) once('half' + c, () => add(t.w, c, `${The(n)} has lost about ${k(v.lost)} soldiers, killed, wounded or captured. ${t.w > 52 ? 'Its army is halfway to breaking, although recruits and recovered soldiers keep filling the gaps.' : 'That is half of what its army can bear.'}`, 4, 'end', `${Pos(n)} army is halfway to breaking.`)); if (v.cum > 1 && st > .85) once('near' + c, () => add(t.w, c, `${Pos(n)} army is close to breaking.`, 3, 'end'));
    }
    const x = t.x || 0, D = t.D, sg = Math.sign(x), X = x > 0 ? at : de; let told = false;
    for (const [q, w, p] of [[.75, 'three quarters', 2], [.5, 'half', 4], [.25, 'a quarter', 2]]) if (Math.abs(x) >= q * D && Math.abs(x) < D) { if (!done.has('x' + q + sg) && !told) add(t.w, x > 0 ? 'a' : 'b', `${The(X)} has advanced ${num(Math.abs(x))} km, ${w} of the distance it needs.`, p, 'front'); told = true; done.add('x' + q + sg); }
    if (Math.abs(x) >= 8) once('move' + sg, () => { if (!told) add(t.w, x > 0 ? 'a' : 'b', `${The(X)} pushes the front forward.`, 3, 'front'); });
    if (T.length > 60 && t.w % 52 === 0 && t.w < T.length - 6 && (!real || r.type === 'land' || t.landed)) add(t.w, null, `${cap(span(t.w))} into the war the front has moved ${Math.abs(x) < 1 ? 'less than 1 km' : `${num(Math.abs(x))} km`}. Soldiers lost: ${at.name} ${k(t.a.lost)}, ${de.name} ${k(t.b.lost)}.`, 6, 'front', `In ${span(t.w)} the front has moved ${Math.abs(x) < 1 ? 'less than 1 km' : `${num(Math.abs(x))} km`}.`);
    if (real) {
      if (t.landed && r.type !== 'land') once('land', () => add(t.w, 'a', `${The(at)} lands about ${k(r.lift)} soldiers.`, 8, 'land')); if (r.type !== 'land') for (const [c, v, v0] of [['a', t.sx, t.sx0], ['b', t.sy, t.sy0]]) if (v0 > 4 && v < v0 * .5) once('sea' + c, () => add(t.w, c, `${The(N[c])} has lost half of its strength at sea.`, 3, 'ships'));
      for (const [q, w] of [[.75, 'three quarters'], [.5, 'half'], [.25, 'a quarter']]) if (t.dmg > q) { if (!done.has('dmg' + q)) add(t.w, 'a', `${Pos(at)} strikes have done ${w} of the damage that would force a surrender.`, q === .5 ? 4 : 2, 'dmg'); for (const v of [.25, .5, .75]) if (v <= q) done.add('dmg' + v); break; }
      if (r.type !== 'land' && t.w === 12 && !T.some(q => q.landed) && r.navy + r.air > .1) add(t.w, 'a', r.lift < 1 ? `${The(at)} has almost no ships that can carry an army across the water.` : `${The(at)} still cannot land. ${t.a.sup < .45 ? 'It does not control the sky.' : t.sx < 2 * t.sy ? 'It does not control the sea.' : `Its ships can carry only about ${k(r.lift)} soldiers, too few to hold a beach.`}`, 5, 'land', `${The(at)} still cannot land an army.`);
    }
  });
  const end = outcome(s, z); let mid = out.filter(e => e.w > 0 && (e.w < z.week || e.p >= 8)); const most = T.length > 60 ? 13 : 9; if (mid.length > most) { const keep = new Set([...mid].sort((p, q) => q.p - p.p || p.w - q.w).slice(0, most)); mid = mid.filter(e => keep.has(e)); }
  return [...out.filter(e => e.w === 0), ...mid.sort((p, q) => p.w - q.w || q.p - p.p), { w: z.week, s: z.win, t: end.head + '.', p: 9, end: true }];
}

// Each strength that can be handed to the other side, one at a time, to see what it was worth.
const ratio = r => r >= 9.5 ? `${Math.round(r)} times` : r >= 1.9 ? `${Math.round(r * 2) / 2} times` : `${r.toFixed(1)} times`;
const G = [
  { id: 'fire', keys: ['F', 'Fr'], name: 'Ground firepower', v: p => p.F, land: 1, same: 'the same ground firepower', say: (w, l, W, L) => `${Pos(W)} working tanks, armoured vehicles and artillery are worth about ${num(round(w.F))} modern tanks. ${Pos(L)} are worth ${num(round(l.F))}.` },
  { id: 'men', keys: ['T', 'res', 'mob'], name: 'Number of soldiers', v: p => p.T + p.res, land: 1, same: 'as many soldiers', say: (w, l, W, L) => `${The(W)} can send about ${k(w.T + w.res)} trained soldiers into a ground war. ${The(L)} can send ${k(l.T + l.res)}.` },
  { id: 'air', keys: ['A'], name: 'Combat aircraft', v: p => p.A, land: 1, sea: 1, same: 'an equal air force', say: (w, l, W, L) => `${Pos(W)} working combat aircraft are worth about ${num(round(w.A))} modern fighters. ${Pos(L)} are worth ${num(round(l.A))}.` },
  { id: 'def', keys: ['D'], name: 'Air defence', v: p => p.D, land: 1, same: 'the same air defence', say: (w, l, W, L) => `${The(W)} has air defences worth about ${num(Math.max(1, round(w.D)))} good batteries. ${The(L)} has ${l.D < 1 ? 'less than one' : num(round(l.D))}.` },
  { id: 'drone', keys: ['dr', 'drMax'], name: 'Drones', v: p => p.dr + p.drMax, land: 1, sea: 1, same: 'the same drones', say: (w, l, W, L) => `${Pos(W)} drones hit as hard as about ${num(round(w.dr))} modern tanks at the start${w.drMax > w.dr * 1.1 ? ` and ${num(round(w.drMax))} once production has grown` : ''}. ${Pos(L)} start at ${num(round(l.dr))}${l.drMax > l.dr * 1.1 ? ` and grow to ${num(round(l.drMax))}` : ''}.` },
  { id: 'missile', keys: ['M', 'Mp'], name: 'Long-range missiles', v: p => p.M, land: 1, sea: 1, same: 'the same missiles', say: (w, l, W, L) => `${Pos(W)} stock of long-range missiles and drones is about ${ratio(w.M / l.M)} that of ${the(L)}.` },
  { id: 'ammo', keys: ['aw', 'ap'], name: 'Ammunition', v: p => p.aw + 26 * p.ap, land: 1, same: 'the same ammunition supply', say: (w, l, W, L) => `${The(W)} has about ${round(w.aw)} weeks of ammunition in store, and its factories make ${pct(w.ap)} of what it fires. ${The(L)} has about ${round(l.aw)} weeks, and its factories make ${pct(l.ap)}.` },
  { id: 'skill', keys: ['q', 'c2', 'ew'], name: 'Skill', v: p => p.q, land: 1, sea: 1, same: 'equally skilled forces', say: (w, l, W) => `Better upkeep, training and command make each unit of ${the(W)} about ${pct(w.q / l.q - 1)} more effective.` },
  { id: 'hold', keys: ['lim'], name: 'Will to keep fighting', v: p => p.lim, land: 1, same: 'the same will to fight', say: (w, l, W, L) => `${Pos(W)} army can lose ${pct(w.lim)} of its soldiers before it breaks. ${Pos(L)} army can lose ${pct(l.lim)}.` },
  { id: 'fleet', keys: ['nav'], name: 'Warships', v: p => p.nav, sea: 1, same: 'an equal fleet', say: (w, l, W, L) => `${Pos(W)} working warships and submarines are about ${ratio(w.nav / l.nav)} as strong as ${pos(L)}.` },
];
/** Whether the nuclear rule can stop this scenario at all. */
export const ruled = ({ A, B, opt }) => opt.nuclear && (opt.field === 'sea' ? false : isReal(opt.field) ? roles(A, B, opt.field).de.star > 0 : A.star > 0 || B.star > 0);
const lower = s => s[0].toLowerCase() + s.slice(1), inRuns = p => p < .005 ? 'in none of the runs' : p > .995 ? 'in every run' : `in ${pct(p)} of runs`, instead = p => p < .005 ? 'none' : pct(p), only = p => p < .005 ? 'in none of the runs' : `in only ${pct(p)} of runs`;

/** What decided the war: hand the losing side one of the winner's strengths at a time and see how the result changes. The same 400 seeds as in the main list, so that the percentages agree. */
export function factors(s, z, n = 400) {
  const { A, B, opt } = s, f = opt.field, real = isReal(f), { at, de, a: ia } = roles(A, B, f), base = { ...s, opt: { ...opt, nuclear: false } }, kR = f === 'attackB' ? 'rba' : 'rab', r = s[kR], P = { A: 'pa', B: 'pb' }, nat = { A, B }, oth = c => c === 'A' ? 'B' : 'A', limit = f === 'sea' ? Math.min(26, opt.weeks) : opt.weeks;
  let win = z.how === 'nuclear' ? oth(z.risk) : z.win; if (z.how === 'reach') win = oth(ia); const o0 = odds(base, n, 1), pool = G.filter(g => f === 'sea' ? g.sea : real && r.type !== 'land' ? true : g.land);
  // good: how often the side reaches its aim. grit: how long it lasts and how much it hurts the other side, for wars that always end the same way.
  const good = (o, c) => real ? (c === ia ? o[c] / n : 1 - o[ia] / n) : win ? 1 - o[oth(c)] / n : o[c] / n, grit = (o, c) => o.runs.reduce((t, [, q]) => t + q.c[c === 'A' ? 1 : 0] - .3 * q.c[c === 'A' ? 0 : 1] + (q.win === oth(c) ? q.week / limit : 1), 0) / n, weeks = (o, c) => { const l = o.runs.filter(q => q[1].win === oth(c)); return l.length ? l.reduce((t, q) => t + q[1].week, 0) / l.length : limit; };
  const given = (st, c, g) => { const p = { ...st[P[c]] }, q = s[P[oth(c)]]; for (const key of g.keys) p[key] = Math.max(p[key], q[key]); return { ...st, [P[c]]: p }; };
  const aim = (c, p0, p1) => { const X = nat[c], e = `${inRuns(p1)} instead of ${instead(p0)}.`; return real ? c === ia ? `the attack would succeed ${e}` : `${the(X)} would hold out ${e}` : win ? `${the(X)} would avoid defeat ${e}` : `${the(X)} would win ${e}`; };
  const still = c => real && c === ia ? 'the attack would still fail' : win ? `${the(nat[c])} would still lose` : `the result would hardly change`, tests = [], strong = {};
  const test = (c, st, g, gap, text, lead) => { const o = odds(st, n, 1), p0 = good(o0, c), p1 = good(o, c), w0 = weeks(o0, c), w1 = weeks(o, c), gain = p1 - p0; tests.push({ id: g.id, own: !!g.keys, name: g.name, side: c, gap, gain, grit: grit(o, c) - grit(o0, c), text, what: `${lead}, ${gain >= .03 ? aim(c, p0, p1) : still(c) + (win && w1 > w0 * 1.2 && w1 - w0 >= 1 && !(real && c === ia) ? `, but the war would last about ${Math.round(w1)} weeks instead of ${Math.round(w0)}.` : '.')}` }); };
  for (const c of win ? [oth(win)] : ['A', 'B']) {
    const d = oth(c), me = s[P[c]], you = s[P[d]]; strong[c] = [];
    for (const g of pool) { const a = g.v(you), b = g.v(me); if (b > a * 1.15) strong[c].push(g); if (a > b * 1.05) test(c, given(base, c, g), g, a / Math.max(b, 1e-6), g.say(you, me, nat[d], nat[c]), `With ${g.same}`); }
    if (real && c === ia) {
      if (r.type !== 'land') test(c, { ...base, [kR]: { ...r, type: 'land', share: .7, air: 1, missile: 1, d: 300 } }, { id: 'far', name: r.type === 'far' ? 'Distance' : 'The water between them' }, 20, `${r.type === 'far' ? `About ${num(round(r.d))} km separate the two countries.` : 'The attack has to cross the sea.'} ${r.lift < 1 ? `${The(at)} has almost no ships that could carry an army there.` : `${The(at)} can bring about ${k(r.lift)} soldiers ashore, and ${the(de)} can field ${k(you.T + you.res)}.`}`, 'With a shared land border');
      test(c, { ...base, [P[d]]: { ...you, home: 1 } }, { id: 'home', name: 'Home ground' }, you.home, `Defenders fight from prepared positions${de.model.terrain >= 1.15 ? ' and in difficult terrain' : ''}. In the model this makes ${pos(de)} army ${pct(you.home - 1)} stronger.`, 'Without that advantage');
    }
  }
  if (opt.weeks < 260 && f !== 'sea') for (const c of win ? [oth(win)] : ['A', 'B']) { const n0 = tests.length, more = opt.weeks < 52 ? 52 : 260; test(c, { ...base, opt: { ...base.opt, weeks: more } }, { id: 'time', name: 'Time' }, 0, `The war ends after ${span(opt.weeks)}. A longer war gives factories, reserves and tiredness more time to matter.`, more === 52 ? 'With a full year' : 'With five years'); if (tests[n0].gain < .03) tests.length = n0; }
  tests.sort((p, q) => Math.round((q.gain - p.gain) * 25) || q.grit - p.grit); const top = tests.filter(t => t.gain >= .03 || t.grit > .01).slice(0, 3), list3 = top.length ? top : [...tests].sort((p, q) => q.gap - p.gap).slice(0, 3);
  if (!win) return { intro: tests.some(t => t.gain >= .03) ? 'Neither side has a large enough advantage. These changes would do the most to break the deadlock.' : 'Neither side has a large enough advantage, and no single change would break the deadlock.', top: tests.filter(t => t.gain >= .03).slice(0, 3), but: '', need: '', base: share(o0) };
  const c = oth(win), Wn = nat[win], Ln = nat[c], own = strong[c], matched = tests.filter(t => t.own).map(t => G.find(g => g.id === t.id)); let st = base, got = [], p = good(o0, c);
  for (const g of matched) { st = given(st, c, g); got.push(g); p = good(odds(st, n, 1), c); if (p >= .5) break; }
  const goal = real && c === ia ? 'the attack to succeed' : `${the(Ln)} to ${real ? 'hold out' : 'avoid defeat'}`, need = !matched.length || top[0]?.gain >= .5 ? '' : p >= .5 ? got.length > 4 ? `Only by matching ${the(Wn)} in almost everything would ${real && c === ia ? 'the attack succeed' : `${the(Ln)} ${real ? 'hold out' : 'avoid defeat'}`} in more than half of the runs.` : got.length > 1 ? `It would take all of these together for ${goal} in more than half of the runs: ${list(got.map(g => g.same))}.` : '' : `Even if ${the(Ln)} matched ${the(Wn)} in everything, ${real && c === ia ? `the attack would succeed ${only(p)}. Defending a home country is easier than attacking it` : `it would ${real ? 'hold out' : 'avoid defeat'} ${only(p)}`}.`;
  return { intro: `The simulation gives ${the(Ln)} one of ${pos(Wn)} advantages at a time and fights the war again ${n} times each.${ruled(s) ? ' The nuclear rule is switched off here.' : ''}`, top: list3, but: own.length ? `${The(Ln)} was ahead in ${list(own.slice(0, 4).map(g => lower(g.name)))}, but that was not enough.` : '', need, base: share(o0) };
}
const share = o => ({ A: o.A / o.n, B: o.B / o.n, none: o.draw / o.n });

/** Chances on all five battlefields with the same options. */
export function everywhere(s, prepare, geo, n = 400) {
  return ['plains', 'mountains', 'sea', 'attackA', 'attackB'].map(field => { const c = odds(prepare(s.A, s.B, geo, { ...s.opt, field }), n, 1); return { field, A: c.A / n, none: c.draw / n, nuke: (c.nuclearA + c.nuclearB) / n, B: c.B / n }; });
}

const NATO = new Set('USA TUR FRA GBR DEU ITA GRC POL FIN ESP SWE NOR CAN NLD ROU DNK'.split(' '));
// Results of model/backtest.mjs, where the partners fight as well
const TESTED = { 'CHN-TWN': 'A separate test let part of the American and Japanese forces fight for Taiwan. China then occupied Taiwan in 12% of runs and forced a surrender from the air in 25%.' };
const ALLY = { 'NATO, 32 members': 'NATO', 'Armed groups: Houthis, Hezbollah, Iraqi militias': 'Armed groups such as the Houthis' };
/** What the model leaves out: who might join, and whether the two are partners in reality. */
export function leftOut({ A, B, opt: o }) {
  const f = o.field, real = isReal(f), { de } = roles(A, B, f), both = NATO.has(A.iso) && NATO.has(B.iso), direct = A.allies.find(p => p[1] !== 'none' && p[0].includes(B.name)) || B.allies.find(p => p[1] !== 'none' && p[0].includes(A.name));
  const note = both ? `${The(A)} and ${the(B)} are both members of NATO. A war between them would split the alliance, and the simulation ignores that.` : direct ? `In reality ${the(A)} and ${the(B)} are ${direct[1] === 'pact' ? 'allies' : 'partners'}, so this is a thought experiment.` : '';
  return { note, tested: real ? TESTED[roles(A, B, f).at.iso + '-' + de.iso] || '' : '', sides: (real ? [de] : [A, B]).map(n => { const m = n === A ? B : A, al = n.allies.filter(p => p[4] >= 20 && !p[0].includes(m.name) && !(p[0].startsWith('NATO') && NATO.has(m.iso))).sort((x, y) => y[4] - x[4]).slice(0, 4).map(p => [ALLY[p[0]] || p[0], p[4]]); return { text: al.length ? `If ${the(m)} attacked ${the(n)}, these partners might fight for ${the(n)}:` : `No partner is likely to send soldiers to ${the(n)} if ${the(m)} attacks it.`, al }; }) };
}
