// Answers "why?" for every number below the map and for every key moment.
// Each sentence comes from the record of causes that the war model keeps for the run on the screen (see "tally" in engine.js).
import { the, The, num, pct, f1, list } from './util.js';
import { seaParts } from './engine.js';
import { pos, Pos, k, isReal, roles } from './explain.js';

const people = x => x >= 1000 ? `${(x / 1000).toFixed(2)} billion` : x >= 20 ? `${num(x)} million` : `${f1(x).replace('.0', '')} million`;
const part = x => x >= .095 ? pct(x) : x >= .001 ? `${f1(x * 100)}%` : x >= .0001 ? `${(x * 100).toFixed(2)}%` : 'less than 0.01%';   // a share of the people
const n0 = x => x < .5 ? 'none' : num(x >= 1000 ? Math.round(x / 10) * 10 : x);                                 // tanks, aircraft or batteries
const times = r => r >= 9.5 ? `${Math.round(r)} times` : `${f1(r).replace('.0', '')} times`;
const against = r => r > 1.12 ? `${times(r)} as strong as` : r > .89 ? 'about as strong as' : r > .55 ? `only ${pct(r)} as strong as` : r > .45 ? 'only half as strong as' : r > .02 ? `only ${pct(r)} as strong as` : 'far weaker than';
const weeks = x => x < .05 ? 'none' : x > 51.9 ? 'more than 52 weeks' : x < 1.05 && x > .95 ? '1 week' : `${x < 10 ? f1(x).replace('.0', '') : num(x)} weeks`;
/** Turns amounts into shares of the whole, the largest first. */
const change = (a, b) => a === b ? b : `${a} → ${b}`;                                                                  // from the start to this week
const causes = parts => { const t = parts.reduce((a, p) => a + Math.max(0, p[1]), 0); return t > 1e-6 ? parts.map(([l, v]) => [l, Math.max(0, v) / t]).filter(p => p[1] >= .005).sort((p, q) => q[1] - p[1]) : []; };

export const TITLE = { pop: 'Population', men: 'Soldiers', lost: 'Casualties', guns: 'Tanks and artillery', dro: 'Drones', air: 'Combat aircraft', ships: 'Strength at sea', ammo: 'Ammunition', sky: 'Control of the sky', dmg: 'Damage from strikes', end: 'How close to collapse', def: 'Air defences', front: 'The front line', land: 'Landing an army' };
const WHAT = {
  pop: z => `Everyone who lives in the country.${z.f === 'sea' ? ' The model does not count casualties in a war at sea.' : ''}`,
  men: z => z.far ? 'Soldiers of the ground war who are in the country that is attacked.' : 'Soldiers of the ground war who can fight this week.',
  lost: () => 'Soldiers killed, wounded or captured on the ground. The model does not count sailors, air crews or civilians.',
  guns: () => 'Tanks, armoured vehicles and artillery that work and can fire, counted as modern tanks.',
  dro: () => 'The firepower of attack drones, shown as the number of modern tanks that would hit as hard.',
  air: () => 'Aircraft that work today, counted as modern fighters.',
  ships: () => 'Ships, aircraft, missiles and drones that can fight over the water.',
  ammo: () => 'How long the guns could keep firing without new deliveries.',
  sky: z => `How freely a side can fly over the enemy.${z.real ? ' Above 75%, its strikes can force a surrender.' : ''}`,
  dmg: z => `How much industry and infrastructure strikes have destroyed. ${z.real ? 'At 100% the country gives in, if the attacker also controls more than 75% of the sky.' : 'On neutral ground this does not decide the war.'}`,
  end: z => `A side is beaten at 100%: ${z.real ? 'its army breaks, it loses too much ground, or strikes force it to give in' : 'its army breaks, or it loses too much ground'}. The highest value counts.`,
  def: () => 'Air defence batteries, counted by quality.',
};

// One block of text for one side. X holds both nations (n and its enemy m), the week shown (v and e), the start (v0 and e0),
// the strengths used in this run (p and q) and the record of causes (K). z holds what both sides share.
const BLOCK = {
  pop({ n, p, v, K }) {
    const all = n.pop * 1000, army = p.T + p.res, lost = v?.lost || 0;
    return { head: people(n.pop), lines: [`Its ground army and trained reserves come to ${k(army)}, or ${part(army / all)} of the people.`, K.recruits >= .5 && `The war has added ${k(K.recruits)} recruits.`, lost >= .5 && `Its casualties so far are ${part(lost / all)} of the people.`] };
  },
  men({ n, m, v, v0, K, attacks }, z) {
    if (z.far && attacks) {
      if (!z.t?.landed) return { head: 'none', lines: [`Its army has not landed in ${the(m)}.`] };
      return { head: k(v.T), lines: [`About ${k(z.R.lift)} soldiers came ashore ${z.on(z.landing)}.`, K.recruits >= .1 && `Ships have brought ${k(K.recruits)} more since then.`, v.lost >= .1 && `${k(v.lost)} were killed, wounded or captured.`] };
    }
    const sends = attacks && 'It sends about 70% of its army. The rest guards the country.'; if (!v) return { head: k(v0.T), lines: [sends, v0.pool >= .5 ? `It can add ${k(v0.pool)} trained reservists in the first ten weeks.` : 'It has almost no trained reserves.'] };
    const joined = [K.reserve >= .5 && `${k(K.reserve)} reservists`, K.recruits >= .5 && `${k(K.recruits)} recruits`].filter(Boolean);
    return { head: change(k(v0.T), k(v.T)), lines: [sends, joined.length && `${list(joined)} joined.`, v.lost >= .1 ? `${k(v.lost)} were killed, wounded or captured.` : 'It has hardly lost anyone yet.'] };
  },
  lost({ n, m, v, e, K, attacks }, z) {
    if (!v || v.lost < .1) return { head: 'none', lines: [z.far && !z.t?.landed ? 'The armies have not met on the ground.' : 'The fighting has hardly begun.'] };
    const r = v.lost / Math.max(e.lost, .01), fire = x => x.F + x.Dr + x.cas, why = r > 1.15 ? attacks ? 'Attacking prepared positions costs more soldiers than defending them.' : e.L > v.L ? `${Pos(m)} army is stronger at the front${fire(e) > fire(v) * 1.15 ? ' and has more firepower' : ''}.` : '' : r < .87 ? z.real && !attacks ? 'It fights from prepared positions, which protect its soldiers.' : v.L > e.L ? 'Its army is stronger at the front.' : '' : '';
    return { head: k(v.lost), by: `Caused by ${pos(m)}`, bar: causes([['tanks and artillery', K.byGuns], ['drones', K.byDrones], ['aircraft', K.byPlanes]]), lines: [e.lost < .1 ? '' : r > 1.15 || r < .87 ? r >= 2.95 ? `It has lost ${times(r)} as many soldiers as ${the(m)}.` : `It has lost ${r > .095 ? num(r * 10) : 'less than one'} ${r >= .15 ? 'soldiers' : 'soldier'} for every 10 that ${the(m)} lost.` : `${The(m)} has lost about the same number.`, why] };
  },
  guns({ n, v, v0, K }, z) {
    const hill = z.f === 'mountains' && 'In the mountains only about a third of them can be used.'; if (!v) return { head: n0(v0.F * z.arm), lines: [`About ${pct(.30 + .055 * n.judged.operate)} of its equipment works today, and old models count for less.`, hill] };
    return { head: change(n0(v0.F * z.arm), n0(v.F)), lines: [`It lost ${n0(K.gunsLost)}${K.gunsNew >= .5 ? ` and received ${n0(K.gunsNew)} new or repaired ones` : ''}.`, v.m < .97 && `Ammunition is short, so only ${pct(v.m)} of them can fire this week.`, hill] };
  },
  dro({ n, m, v, v0, p }, z) {
    if (!v || (z.far && !z.t.landed && n === z.at)) return { head: n0(v0.Dr * z.dro), lines: [z.far && n === z.at ? 'Its drones fight at the front only after its army has landed.' : p.drMax > p.dr * 1.15 ? `Its factories can raise this to ${n0(p.drMax * z.dro)} within a year.` : p.dr >= .5 && 'Its factories already work at full speed.'] };
    const g = v.dr / Math.max(p.dr, 1e-6), out = .4 + .6 * v.struck * (1 - .5 * v.long);
    return { head: change(n0(v0.Dr * z.dro), n0(v.Dr)), lines: [g > 1.15 ? `Its factories switched to drones and now make ${times(g)} as many.` : g < .87 ? `It can now make ${pct(1 - g)} fewer than at the start.` : 'Its factories replace about as many as it uses.', out < .95 && `${v.struck < .97 && v.long > .05 ? 'Strikes on factories and missing imports cut' : v.struck < .97 ? 'Strikes on factories cut' : 'Missing imports cut'} the output by ${pct(1 - out)}.`, v.jam < .97 ? `${Pos(m)} jamming stops about ${pct(1 - v.jam)} of them.` : v.jam > 1.03 && `${The(m)} is worse at jamming, so about ${pct(v.jam - 1)} more get through.`, v.m < .97 && 'Explosives are short, so some of them cannot attack.'] };
  },
  air({ n, m, v, v0, e0, p, q, K, attacks }, z) {
    if (!v) return { head: n0(v0.A), lines: [`It owns ${num(n.assets.cbt)} combat aircraft. Those that do not work today are left out${n.assets.f5 ? ', and a stealth fighter counts as about two' : ', and old ones count for less'}.`] }; if (v0.A < .5) return { head: 'none', lines: ['It has almost no combat aircraft that work.'] };
    const lost = K.airFight + K.airDefence + K.airBase, bar = causes([[`${pos(m)} aircraft`, K.airFight], ['air defences on the ground', K.airDefence], ['strikes on air bases', K.airBase]]), r = e0.A * q.q / (v0.A * p.q), crew = q.q / p.q, top = bar[0]?.[0] || '', head = change(n0(v0.A), n0(v.A)), fresh = K.airNew >= 1 && `It has received ${n0(K.airNew)} new ones since the second year.`;
    if (lost < .06 * v0.A) return { head, lines: ['It has lost very few.', r < .8 && `Its air force is ${times(Math.min(99, 1 / Math.max(r, 1e-6)))} as strong as ${pos(m)}.`, fresh] };
    const why = top.endsWith('aircraft') ? r > 1.2 ? e0.A > v0.A * 1.05 ? `${Pos(m)} air force was ${times(r)} as strong from the start. It had ${n0(e0.A)} aircraft against ${n0(v0.A)}${crew > 1.1 ? ', and better trained crews' : ''}.` : `${The(m)} has no more aircraft, but better crews and upkeep make each one worth ${f1(crew)} of its own.` : r > .8 ? 'Both air forces are about equally strong, so both keep losing aircraft.' : 'Its air force is stronger, but flying over enemy land still costs aircraft.' : top.startsWith('air def') ? e0.D >= 1 ? `It flies over ${pos(m)} land, which about ${n0(e0.D)} good air defence batteries protect.` : `It flies over ${pos(m)} land, where air defences can hit it.` : `${Pos(m)} missiles and long-range drones reach its air bases.`;
    return { head, by: `It lost ${n0(lost)} to`, bar, lines: [why, fresh] };
  },
  def({ m, v, v0, e, K }) {
    const lost = K.defStrike + K.defPlanes, bar = causes([[`${pos(m)} missiles and drones`, K.defStrike], [`${pos(m)} aircraft`, K.defPlanes]]);
    return { head: change(n0(v0.D), n0(v.D)), by: lost >= .5 ? `It lost ${n0(lost)} to` : '', bar, lines: [lost < .5 ? 'It has lost almost none.' : bar[0]?.[0].endsWith('aircraft') ? `${The(m)} controls ${pct(e.sup)} of the sky, so its aircraft can hunt the batteries.` : `${Pos(m)} missiles keep coming, and every battery that falls lets more of them through.`] };
  },
  ships({ n, m, v0, e0, p, q, attacks }, z) {
    const mine = (x, x0, att) => { const a = z.real ? att ? seaParts(x, x0.jam, z.R.navy, z.R.air, z.R.missile) : [...seaParts(x, x0.jam), .05 * x.D * x.q] : seaParts(x, x0.jam); return a; }, sum = a => a.reduce((t, x) => t + x, 0) + .5, own = mine(p, v0, attacks), their = mine(q, e0, z.real && !attacks), r = sum(own) / sum(their), x = z.t ? (z.rec(n) === 'a' ? z.t.sx / z.t.sx0 : z.t.sy / z.t.sy0) : 1;
    return { head: z.t ? `${pct(x)} left` : '100%', own: true, by: 'At the start it came from', bar: causes([['ships', own[0]], ['aircraft', own[1]], ['missiles', own[2]], ['drones', own[3]], ['coastal defences', own[4] || 0]]), lines: [`It began ${against(r)} ${the(m)}.`, r > 1.12 && z.t && 'The stronger side destroys more each week, so its lead grows.', z.real && attacks && z.R.navy < .9 && `Only ${pct(z.R.navy)} of its fleet and ${pct(z.R.air)} of its aircraft can fight this far from home.`] };
  },
  ammo({ n, v, v0, p }, z) {
    const help = z.help && (p.aid > 0 || n.iso === 'UKR') && 'Deliveries from partners are included.'; if (!v) return { head: weeks(v0.S), lines: [`Its factories can make ${pct(p.ap)} of what its guns fire in heavy fighting.`, help] };
    const best = v.make / Math.max(.05, v.struck * (1 - .5 * v.long)), cut = [v.struck < .97 && 'without strikes on its factories', v.long > .05 && 'with normal imports'].filter(Boolean), dry = z.T.find(t => t[z.rec(n)].m < .97)?.w;
    return { head: change(weeks(v0.S), weeks(v.S)), lines: [v.m >= .97 ? v.make >= .995 ? v.make > 1.02 ? 'Its factories make more than its guns fire, so the store grows.' : 'Its factories make about as much as its guns fire, so the store hardly changes.' : `Its factories make ${pct(v.make)} of what its guns fire, so the store shrinks. ${v.S / Math.max(.004, 1 - v.make) > 51.9 ? 'It still lasts for more than a year.' : `At this rate it is empty in about ${weeks(Math.max(1, Math.round(v.S / Math.max(.004, 1 - v.make))))}.`}` : `The store ran out ${z.on(dry)}. Its factories make ${pct(v.make)} of what its guns need, so the rest stay silent.`, cut.length && v.make < .995 && best - v.make > .02 && `${cut[0][0].toUpperCase() + list(cut).slice(1)} they could make ${pct(best)}.`, help] };
  },
  sky({ n, m, v, attacks }, z) {
    if (!v) return { head: '0%', lines: ['The fight for the sky begins in the first week.'] }; const [own, planes, guns, near] = v.sky, r = own / (planes + guns + 1e-9);
    return { head: pct(v.sup), by: 'In its way stand', bar: causes([[`${pos(m)} aircraft`, planes], ['air defences on the ground', guns]]), lines: [v.A < .5 ? 'It has almost no aircraft left.' : `Its air force there is ${against(r)} what stands in its way.`, near < .95 && z.R.type === 'far' && attacks && `Only ${pct(near)} of its aircraft can reach that far.`] };
  },
  dmg({ m, v, e, K }) {
    if (!v || v.hurt < .005 && v.blows < .005) return { head: '0%', lines: ['No strike has done much damage.'] }; const stop = e.use > .5 ? 1 - e.hit / e.use : 0;
    return { head: pct(Math.min(1, v.hurt)), by: 'Done by', bar: causes([[`${pos(m)} missiles and long-range drones`, K.dmgMissiles], [`${pos(m)} aircraft`, K.dmgPlanes]]), lines: [stop > .03 && `Its air defences now stop about ${pct(stop)} of the missiles.`, e.sup > .5 ? `${The(m)} controls ${pct(e.sup)} of the sky, so its aircraft can strike often.` : e.sup < .12 && `${Pos(m)} aircraft can hardly fly there.`, K.repaired > .02 && `Repair crews have restored ${pct(Math.min(.99, K.repaired / (K.dmgMissiles + K.dmgPlanes)))} of everything that was hit so far.`] };
  },
  end({ n, m, v, v0, p, e, K, attacks }, z) {
    const t = z.t; if (!v) return { head: '0%', meters: [], lines: [`Its army breaks when it has lost about ${pct(p.lim)} of all the soldiers it has called up.`] };
    const x = (t.x || 0) / t.D, ground = !z.real ? (z.rec(n) === 'a' ? -x : x) : attacks ? 0 : x, afoot = !z.far || t.landed, M = [];
    if (afoot) M.push(['Losses, against what its army can bear', v.strain]); if (!z.real || (!attacks && afoot)) M.push(['Ground lost, against what decides the war', Math.max(0, ground)]); if (z.real && !attacks) M.push([`Strike damage${e.sup > .75 ? '' : `, which counts once ${the(m)} controls more than 75% of the sky (now ${pct(e.sup)})`}`, Math.min(1, t.dmg || 0), e.sup > .75 ? 1 : 0]);
    const meters = M.map(([l, y, on = 1]) => [l, Math.min(1, Math.max(0, y)), on]), top = meters.filter(q => q[2]).sort((a, b) => b[1] - a[1])[0], low = [v.long > .05 && p.lim * .25 * v.long > .005 && 'shortages at home', v.tired > .01 && 'tiredness of the war'].filter(Boolean);
    const army = afoot && v.lost >= .1 ? [K.healed >= .5 ? `It has lost ${k(v.lost)} soldiers, but ${k(K.healed)} of them have recovered. The rest are ${pct(v.cum / v.tot)} of all it has called up, and its army breaks at ${pct(v.limit)}.` : `It has lost ${k(v.lost)} soldiers, ${part(v.cum / v.tot)} of all it has called up. Its army breaks at ${pct(v.limit)}.`, low.length && pct(p.lim) !== pct(v.limit) ? `That limit was ${pct(p.lim)} at the start. ${low[0][0].toUpperCase() + list(low).slice(1)} lowered it.` : `That limit comes from its will to fight (${f1(p.will)} out of 10) and its political unity (${f1(p.unity)} out of 10).`] : [];
    return { head: pct(top ? top[1] : 0), meters, lines: army.length ? army : [attacks ? 'Its army is not in danger, because it is not fighting on the ground.' : ''] };
  },
};

/**
 * Why a number is what it is in week w of the run.
 * topic: a key of TITLE. Returns the meaning of the number and one block per side, or a table or a list of conditions.
 */
export function reason(s, run, topic, w) {
  const { A, B, opt: o } = s, f = o.field, T = run.T, S0 = T.start, t = w ? T[Math.min(w, T.length) - 1] : null, real = isReal(f), swap = f === 'attackB', { at, de, a: ia } = roles(A, B, f), R = swap ? s.rba : s.rab, far = real && R.type !== 'land';
  const rec = n => (n === A) !== swap ? 'a' : 'b', z = { s, t, w, T, f, real, far, R, at, de, rec, help: o.help, arm: f === 'mountains' ? .35 : 1, dro: f === 'mountains' ? .75 : 1, landing: T.find(q => q.landed)?.w || 0, on: x => o.weeks <= 52 ? `in week ${x}` : `in week ${(x - 1) % 52 + 1} of year ${Math.floor((x - 1) / 52) + 1}` };
  const X = (c, n, m) => { const i = rec(n), j = rec(m); return { c, n, m, attacks: real && n === at, v: t?.[i], v0: S0[i], p: S0[i].p, e: t?.[j], e0: S0[j], q: S0[j].p, K: t?.[i]?.k || {} }; }, sides = [X('A', A, B), X('B', B, A)], clean = b => ({ bar: [], ...b, lines: b.lines.filter(Boolean) });
  if (topic === 'front') {
    const [a, b] = real && ia === 'B' ? [sides[1], sides[0]] : sides, dig = real ? b.p.home : f === 'mountains' ? 1.45 : 1.2; if (!a.v?.L) return { title: TITLE.front, what: 'The armies have not met on the ground.', blocks: [] };
    const ra = a.v.L / (b.v.L * dig), rb = b.v.L / (a.v.L * dig), [lead, hold, r] = real || ra >= rb ? [a, b, ra] : [b, a, rb], x = Math.abs(t.x || 0), low = Math.min(a.p.q, b.p.q), row = fn => sides.map(fn);
    return { title: TITLE.front, blocks: [], what: `An army moves the front only while it is about 1.3 times as strong as defenders in prepared positions. ${The(lead.n)} is ${against(r)} ${the(hold.n)}, so the front ${r > 1.3 ? 'moves' : 'does not move'}.`,
      table: [['Soldiers', ...row(q => k(q.v.T))], ['Firepower, counted in tanks', ...row(q => n0(q.v.F + q.v.Dr + q.v.cas))], ['Advantage in skill', ...row(q => q.p.q > low * 1.015 ? pct(q.p.q / low - 1) : 'none')], ['Advantage of prepared positions', ...row(q => q.n === lead.n ? 'none' : pct(dig - 1))]],
      note: `Firepower adds up tanks, artillery, drones and aircraft. ${x >= 1 ? `The front has moved ${num(x)} km so far.` : 'The front has hardly moved so far.'}` };
  }
  const landing = () => {
    const a = real && ia === 'B' ? sides[1] : sides[0], sea = t ? t.sx / Math.max(t.sy, 1e-6) : 0, sky = a.v?.sup || 0, tests = [[`Control of the sky: at least 45%. It has ${pct(sky)}.`, sky > .45], [`Strength at sea: at least twice that of ${the(de)}. It is ${times(sea)} as strong.`, sea > 2], [`Ships that can carry an army. ${R.lift < 1 ? 'It has almost none.' : `Its ships carry about ${k(R.lift)} soldiers.`}`, R.lift > .5]];
    return { title: TITLE.land, blocks: [], what: `${The(at)} needs three things to land an army in ${the(de)}.`, tests, note: t?.landed ? 'All three were true, so its army is ashore.' : tests.every(q => q[1]) ? w < 4 ? 'All three are true. The crossing takes time to prepare, so the first landing is possible in week 4.' : 'All three are true, but its ships carry too few soldiers to hold a beach against the defenders.' : '' };
  };
  if (topic === 'land') return landing(); if (topic === 'men' && far && w && !t.landed) { const l = landing(); return { title: TITLE.men, what: `No army has landed yet. ${l.what}`, tests: l.tests, note: l.note, blocks: [] }; }
  return { title: TITLE[topic], what: WHAT[topic](z), blocks: sides.map(q => ({ c: q.c, name: q.n.name, ...clean(BLOCK[topic](q, z)) })) };
}
