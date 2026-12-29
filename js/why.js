// Answers "why?" for every number below the map and for every key moment.
// Each sentence comes from the record of causes that the war model keeps for the run on the screen (see "tally" in engine.js).
import { the, The, num, pct, f1, list } from './util.js';
import { seaParts, atFront, ROOM } from './engine.js';
import { pos, Pos, k, isReal, roles } from './explain.js';
import { boycott } from './story.js';

const people = x => x >= 1000 ? `${(x / 1000).toFixed(2)} billion` : x >= 20 ? `${num(x)} million` : `${f1(x).replace('.0', '')} million`;
const part = x => x >= .095 ? pct(x) : x >= .001 ? `${f1(x * 100)}%` : x >= .0001 ? `${(x * 100).toFixed(2)}%` : 'less than 0.01%';   // a share of the people
const n0 = x => x < .5 ? 'none' : num(x >= 1000 ? Math.round(x / 10) * 10 : x);                                 // tanks, aircraft or batteries
export const times = r => r > 20 ? 'more than 20 times' : f1(r) === '2.0' ? 'twice' : r >= 9.5 ? `${Math.round(r)} times` : `${f1(r).replace('.0', '')} times`;
export const against = r => r > 1.12 ? `${times(r)} as strong as` : r > .89 ? 'about as strong as' : r > .55 ? `only ${pct(r)} as strong as` : r > .45 ? 'only half as strong as' : r > .02 ? `only ${pct(r)} as strong as` : 'far weaker than';
const weeks = x => x < .05 ? 'none' : x > 51.9 ? 'more than 52 weeks' : x < 1.05 && x > .95 ? '1 week' : `${x < 10 ? f1(x).replace('.0', '') : num(x)} weeks`;
const up = s => s[0].toUpperCase() + s.slice(1);
/** Turns amounts into shares of the whole, the largest first. */
const change = (a, b) => a === b ? b : `${a} → ${b}`;                                                                  // from the start to this week
const causes = parts => { const t = parts.reduce((a, p) => a + Math.max(0, p[1]), 0); return t > 1e-6 ? parts.map(([l, v]) => [l, Math.max(0, v) / t]).filter(p => p[1] >= .005).sort((p, q) => q[1] - p[1]) : []; };

export const TITLE = { pop: 'Population', men: 'Soldiers in the ground fight', lost: 'Casualties', guns: 'Tanks and artillery', dro: 'Drones', air: 'Combat aircraft', ships: 'Strength at sea', ammo: 'Ammunition', sky: 'Control of the sky', dmg: 'Damage from strikes', trade: 'Trade still open', end: 'How close to collapse', def: 'Air defences', front: 'The front line', land: 'Landing an army' };
const WHAT = {
  pop: z => `Everyone who lives in the country.${z.f === 'sea' ? ' The model does not count casualties in a war at sea.' : ''}`,
  men: z => z.far ? 'Soldiers in the country where the armies meet on the ground.' : 'Soldiers of the ground war who can fight this week.',
  lost: () => 'Soldiers killed, wounded or captured on the ground. The model does not count sailors, air crews or civilians.',
  guns: () => 'Tanks, armoured vehicles and artillery that work and can fire, counted as modern tanks.',
  dro: () => 'The firepower of attack drones, shown as the number of modern tanks that would hit as hard.',
  air: () => 'Aircraft that work today, counted as modern fighters.',
  ships: () => 'Ships, aircraft, missiles and drones that can fight over the water.',
  ammo: () => 'How long the guns could keep firing without new deliveries.',
  sky: z => `How freely a side can fly over the enemy.${z.real ? ' Above 75%, strikes can force a surrender.' : ''}`,
  dmg: z => `How much industry and infrastructure strikes have destroyed. ${z.real ? 'At 100% the country gives in, if the enemy also controls more than 75% of the sky.' : 'On neutral ground this does not decide the war.'}`,
  trade: () => 'Share of the foreign trade that still gets through. Sanctions and an enemy fleet can stop the rest. Stocks last about a month, then factories slow down.',
  end: z => `A side is beaten at 100%: ${z.real ? 'the army breaks, too much ground is lost, or strikes or shortages force the country to give in' : 'the army breaks, or too much ground is lost'}. The highest value counts.`,
  def: () => 'Air defence batteries, counted by quality.',
};

// One block of text for one side. X holds both nations (n and its enemy m), the week shown (v and e), the start (v0 and e0),
// the strengths used in this run (p and q) and the record of causes (K). z holds what both sides share.
const BLOCK = {
  pop({ n, p, v, K }) {
    const all = n.pop * 1000, army = p.T + p.res, lost = v?.lost || 0;
    return { head: people(n.pop), lines: [`The ground army and trained reserves come to ${k(army)}, or ${part(army / all)} of the people.`, K.recruits >= .5 && `The war has added ${k(K.recruits)} recruits.`, lost >= .5 && `Casualties so far are ${part(lost / all)} of the people.`] };
  },
  men({ n, m, v, v0, K, attacks }, z) {
    const ashore = z.t?.landed, abroad = z.far && ashore && (z.t.soil === 'a') !== attacks, q = attacks ? z.R : z.R2;
    if (z.far && attacks && !ashore) return { head: 'none', lines: [`No army has landed in ${the(m)}.`] };
    if (abroad) { const more = Math.min(1.5, Math.max(0, z.w - z.landing) * .06) * q.lift; return { head: k(v.T), lines: [`About ${k(q.lift)} soldiers came ashore ${z.on(z.landing)}.`, more >= .1 && `Ships have brought ${k(more)} more since then.`, v.lost >= .1 && `${k(v.lost)} were killed, wounded or captured.`] }; }
    const near = attacks && !z.far, sends = near && (z.t?.crossed ? 'The enemy is in the country, so the soldiers who had stayed at home now fight as well.' : 'About 70% of the army takes part. The rest guards the country.'); if (!v) return { head: k(v0.T), lines: [sends, v0.pool >= .5 ? `${k(v0.pool)} trained reservists can follow in the first ten weeks.` : 'There are almost no trained reserves.'] };
    const joined = [K.reserve >= .5 && `${k(K.reserve)} reservists`, K.recruits >= .5 && `${k(K.recruits)} recruits`].filter(Boolean);
    return { head: change(k(v0.T), k(atFront(v.T))), lines: [v.T > ROOM * 1.02 ? `${The(n)} now has ${k(v.T)} soldiers under arms. Not more than about three million fit on one front, and the others wait in reserve.` : sends, joined.length && `${list(joined)} joined.`, v.lost >= .1 ? `${k(v.lost)} were killed, wounded or captured.` : 'Hardly anyone has been lost yet.'] };
  },
  lost({ n, m, v, e, K, attacks }, z) {
    if (!v || v.lost < .1) return { head: 'none', lines: [z.far && !z.t?.landed ? 'The armies have not met on the ground.' : 'The fighting has hardly begun.'] };
    const r = v.lost / Math.max(e.lost, .01), fire = x => x.F + x.Dr + x.cas, abroad = z.real && (z.t.soil === 'a') !== attacks, why = r > 1.15 ? abroad ? 'Attacking prepared positions costs more soldiers than defending them.' : e.L > v.L ? `${Pos(m)} army is stronger at the front${fire(e) > fire(v) * 1.15 ? ' and has more firepower' : ''}.` : '' : r < .87 ? z.real && !abroad ? 'Soldiers who defend their own country fight from prepared positions, which protect them.' : v.L > e.L ? `${Pos(n)} army is stronger at the front.` : '' : '';
    return { head: k(v.lost), by: `Caused by ${pos(m)}`, bar: causes([['tanks and artillery', K.byGuns], ['drones', K.byDrones], ['aircraft', K.byPlanes]]), lines: [e.lost < .1 ? '' : r > 1.15 || r < .87 ? r >= 2.95 ? `That is ${times(r)} as many soldiers as ${the(m)} has lost.` : `That is ${r > .095 ? num(r * 10) : 'less than one'} ${r >= .15 ? 'soldiers' : 'soldier'} for every 10 that ${the(m)} has lost.` : `${The(m)} has lost about the same number.`, why] };
  },
  guns({ n, v, v0, K }, z) {
    const hill = z.f === 'mountains' && 'In the mountains only about a third of them can be used.'; if (!v) return { head: n0(v0.F * z.arm), lines: [`About ${n.ev.skill[0]}% of the equipment works today, and old models count for less.`, hill] };
    return { head: change(n0(v0.F * z.arm), n0(v.F)), lines: [`${up(n0(K.gunsLost))} were lost${K.gunsNew >= .5 ? `, and ${n0(K.gunsNew)} new or repaired ones arrived` : ''}.`, v.m < .97 && `Ammunition is short, so only ${pct(v.m)} of them can fire this week.`, hill] };
  },
  dro({ n, m, v, v0, p, attacks }, z) {
    if (!v || (z.far && !z.t.landed && attacks)) return { head: n0(v0.Dr * z.dro), lines: [z.far && attacks ? 'These drones fight at the front only after an army has landed.' : p.drMax > p.dr * 1.15 ? `Factories can raise this to ${n0(p.drMax * z.dro)} within a year.` : p.dr >= .5 && 'The factories already work at full speed.'] };
    const g = v.dr / Math.max(p.dr, 1e-6), out = .4 + .6 * v.struck * (1 - .7 * v.long);
    return { head: change(n0(v0.Dr * z.dro), n0(v.Dr)), lines: [g > 1.15 ? `Factories switched to drones and now make ${times(g)} as many.` : g < .87 ? `Factories can now make ${pct(1 - g)} fewer than at the start.` : 'Factories replace about as many as the army uses.', out < .95 && `${v.struck < .97 && v.long > .05 ? 'Strikes on factories and missing imports cut' : v.struck < .97 ? 'Strikes on factories cut' : 'Missing imports cut'} the output by ${pct(1 - out)}.`, v.jam < .97 ? `${Pos(m)} jamming stops about ${pct(1 - v.jam)} of them.` : v.jam > 1.03 && `${The(m)} is worse at jamming, so about ${pct(v.jam - 1)} more get through.`, v.m < .97 && 'Explosives are short, so some of them cannot attack.'] };
  },
  air({ n, m, v, v0, e0, p, q, K, attacks }, z) {
    if (!v) return { head: n0(v0.A), lines: [`${The(n)} owns ${num(n.assets.cbt)} combat aircraft. Those that do not work today are left out${n.assets.f5 ? ', and a stealth fighter counts as about two' : ', and old ones count for less'}.`] }; if (v0.A < .5) return { head: 'none', lines: ['There are almost no combat aircraft that work.'] };
    const lost = K.airFight + K.airDefence + K.airBase, bar = causes([[`${pos(m)} aircraft`, K.airFight], ['air defences on the ground', K.airDefence], ['strikes on air bases', K.airBase]]), r = e0.A * q.q / (v0.A * p.q), crew = q.q / p.q, top = bar[0]?.[0] || '', head = change(n0(v0.A), n0(v.A)), fresh = K.airNew >= 1 && `Factories have delivered ${n0(K.airNew)} new ones since the second year.`;
    if (lost < .06 * v0.A) return { head, lines: ['Very few were lost.', r < .8 && `The air force is ${times(Math.min(99, 1 / Math.max(r, 1e-6)))} as strong as ${pos(m)}.`, fresh] };
    const why = top.endsWith('aircraft') ? r > 1.2 ? e0.A > v0.A * 1.05 ? `${Pos(m)} air force was ${times(r)} as strong from the start, with ${n0(e0.A)} aircraft against ${n0(v0.A)}${crew > 1.1 ? ' and better trained crews' : ''}.` : `${The(m)} has no more aircraft, but better crews and upkeep make each one worth ${f1(crew)} of ${pos(n)}.` : r > .8 ? 'Both air forces are about equally strong, so both keep losing aircraft.' : `${Pos(n)} air force is stronger, but flying over enemy land still costs aircraft.` : top.startsWith('air def') ? e0.D >= 1 ? `The aircraft fly over ${pos(m)} land, which about ${n0(e0.D)} good air defence batteries protect.` : `The aircraft fly over ${pos(m)} land, where air defences can hit them.` : `${Pos(m)} missiles and long-range drones reach the air bases.`;
    return { head, by: `${up(n0(lost))} were lost to`, bar, lines: [why, fresh] };
  },
  def({ m, v, v0, e, K }) {
    if (!v) return { head: n0(v0.D), lines: ['This is the state before the first strike.'] };
    const lost = K.defStrike + K.defPlanes, bar = causes([[`${pos(m)} missiles and drones`, K.defStrike], [`${pos(m)} aircraft`, K.defPlanes]]);
    return { head: change(n0(v0.D), n0(v.D)), by: lost >= .5 ? `${up(n0(lost))} were lost to` : '', bar: lost >= .5 ? bar : [], lines: [lost < .5 ? 'Almost none were lost.' : bar[0]?.[0].endsWith('aircraft') ? `${The(m)} controls ${pct(e.sup)} of the sky, so aircraft can hunt the batteries.` : `${Pos(m)} missiles keep coming, and every battery that falls lets more of them through.`] };
  },
  ships({ n, m, v0, e0, p, q, attacks }, z) {
    const mine = (x, x0, att) => z.real ? att ? seaParts(x, x0.jam, z.R.navy, z.R.air, z.R.missile) : [...seaParts(x, x0.jam), .05 * x.D * x.q] : seaParts(x, x0.jam), sum = a => a.reduce((t, x) => t + x, 0) + .5, own = mine(p, v0, attacks), their = mine(q, e0, z.real && !attacks), r = sum(own) / sum(their), x = z.t ? (z.rec(n) === 'a' ? z.t.sx / z.t.sx0 : z.t.sy / z.t.sy0) : 1;
    return { head: z.t ? `${pct(x)} left` : '100%', own: true, by: 'At the start the strength came from', bar: causes([['ships', own[0]], ['aircraft', own[1]], ['missiles', own[2]], ['drones', own[3]], ['coastal defences', own[4] || 0]]), lines: [`${z.real ? `Near ${pos(z.de)} coast, ` : ''}${z.real ? the(n) : The(n)} began ${against(r)} ${the(m)}.`, r > 1.12 && z.t && 'The stronger side destroys more each week, so the lead grows.', z.real && attacks && z.R.navy < .9 && `Only ${pct(z.R.navy)} of the fleet and ${pct(z.R.air)} of the aircraft can fight this far from home.`] };
  },
  ammo({ n, v, v0, p }, z) {
    const help = z.help && (p.aid > 0 || n.iso === 'UKR') && 'Deliveries from partners are included.'; if (!v) return { head: weeks(v0.S), lines: [`Factories can make ${pct(p.ap)} of what the guns fire in heavy fighting.`, help] };
    const best = v.make / Math.max(.05, v.struck * (1 - .7 * v.long)), cut = [v.struck < .97 && 'without strikes on the factories', v.long > .05 && 'with normal imports'].filter(Boolean), dry = z.T.find(t => t[z.rec(n)].m < .97)?.w;
    return { head: change(weeks(v0.S), weeks(v.S)), lines: [v.m >= .97 ? v.make >= .995 ? v.make > 1.02 ? 'Factories make more than the guns fire, so the store grows.' : 'Factories make about as much as the guns fire, so the store hardly changes.' : `Factories make ${pct(v.make)} of what the guns fire, so the store shrinks. ${v.S / Math.max(.004, 1 - v.make) > 51.9 ? 'At this rate it still lasts for more than a year.' : `At this rate it is empty in about ${weeks(Math.max(1, Math.round(v.S / Math.max(.004, 1 - v.make))))}.`}` : `The store ran out ${z.on(dry)}. Factories make ${pct(v.make)} of what the guns need, so the rest stay silent.`, cut.length && v.make < .995 && best - v.make > .02 && `${up(list(cut))} they could make ${pct(best)}.`, help] };
  },
  sky({ n, m, v, attacks }, z) {
    if (!v) return { head: '0%', lines: ['The fight for the sky begins in the first week.'] }; const [own, planes, guns, near] = v.sky, r = own / (planes + guns + 1e-9);
    return { head: pct(v.sup), by: 'In the way stand', bar: causes([[`${pos(m)} aircraft`, planes], ['air defences on the ground', guns]]), lines: [v.A < .5 ? 'There are almost no aircraft left.' : `${Pos(n)} air force there is ${against(r)} what stands in the way.`, near < .95 && z.R.type === 'far' && attacks && `Only ${pct(near)} of the aircraft can reach that far.`] };
  },
  dmg({ m, v, e, K }) {
    if (!v || v.hurt < .005 && v.blows < .005) return { head: '0%', lines: ['No strike has done much damage.'] }; const stop = e.use > .5 ? 1 - e.hit / e.use : 0;
    return { head: pct(Math.min(1, v.hurt)), by: 'Done by', bar: causes([[`${pos(m)} missiles and long-range drones`, K.dmgMissiles], [`${pos(m)} aircraft`, K.dmgPlanes]]), lines: [stop > .03 && `Air defences now stop about ${pct(stop)} of the missiles.`, e.sup > .5 ? `${The(m)} controls ${pct(e.sup)} of the sky, so aircraft can strike often.` : e.sup < .12 && `${Pos(m)} aircraft can hardly fly there.`, K.repaired > .02 && `Repair crews have restored ${pct(Math.min(.99, K.repaired / (K.dmgMissiles + K.dmgPlanes)))} of everything that was hit so far.`] };
  },
  trade({ n, m, v, i, p }, z) {
    const E = n.econ, by = pct(E.sea), dep = `Foreign trade equals ${num(E.trade)}% of the economy, and ${by} of it goes by sea.`; if (!z.world) return { head: 'not counted', lines: ['Blockade and sanctions are left out of this war.'] };
    const S = z.s.san[n === z.s.A ? 0 : 1], guilt = z.real && z.s.blame[n === z.s.A ? 0 : 1]; if (!v) return { head: '100%', lines: [dep, z.real && S.lost > .01 ? `Sanctions would cut about ${pct(S.lost)} of the trade within two months.` : ''] };
    const t = z.t, sent = t.sent[i], shut = t.shut[i], who = boycott(S, n, m), g = S.lost > 0 ? sent / S.lost : 0;
    return { head: pct((1 - sent) * (1 - shut)), by: 'Stopped by', bar: sent + shut > .01 ? causes([...(z.real ? [['Western sanctions', S.west * g], ['China', S.china * g], ['Russia', S.russia * g], ['other countries', S.rest * g]] : [['traders who avoid the war', sent]]), [`${pos(m)} fleet and aircraft`, (1 - sent) * shut]]) : [], lines: [dep, shut > .02 ? `${The(m)} now closes ${pct(shut / Math.max(.01, E.sea))} of the sea routes.` : `${The(m)} is too weak at sea to close the ports.`, z.real && (guilt >= .8 ? `Most of the outside world blames ${the(n)} for this war.` : guilt >= .3 ? 'Other countries blame both sides, so sanctions stay limited.' : guilt > 0 && S.lost > .02 ? `Few countries blame ${the(n)}, so sanctions are small.` : ''), v.long > .02 ? `Shortages have reached ${pct(v.long)} of what the country needs. ${v.long > .35 ? 'Above 35% they slowly force a country to give in.' : 'Below 35% a country can live with them.'}` : z.w < 5 ? 'Stocks still cover what is missing.' : 'What is missing hardly hurts so far.'] };
  },
  end({ n, m, v, p, e, K, i, attacks }, z) {
    const t = z.t; if (!v) return { head: '0%', meters: [], lines: [`The army breaks when it has lost about ${pct(p.lim)} of all soldiers who were called up.`] };
    const x = t.x || 0, ground = !z.real ? (i ? x : -x) / t.D : attacks ? -x / t.Da : x / t.Db, home = z.real && (attacks ? t.soil === 'a' : true), afoot = !z.far || t.landed, free = attacks && z.real ? t.sky : e.sup, hurt = attacks ? t.dmgA : t.dmg, M = [];
    if (afoot) M.push(['Losses, against what the army can bear', v.strain]); if (afoot && (!z.real || home)) M.push(['Ground lost, against what decides the war', Math.max(0, ground)]); if (z.real && (hurt > .02 || !attacks)) M.push([`Strike damage${free > .75 ? '' : `, which counts once ${the(m)} controls more than 75% of the sky (now ${pct(free)})`}`, Math.min(1, hurt || 0), free > .75 ? 1 : 0]); if (z.real && z.world && (t.siege[i] > .01 || v.long > .3)) M.push(['Shortages, against what makes a country give in', Math.min(1, t.siege[i])]);
    const meters = M.map(([l, y, on = 1]) => [l, Math.min(1, Math.max(0, y)), on]), top = meters.filter(q => q[2]).sort((a, b) => b[1] - a[1])[0], low = [v.long > .05 && p.lim * .35 * v.long > .005 && 'shortages at home', v.tired > .01 && 'tiredness of the war'].filter(Boolean), high = v.limit > p.lim * 1.02;
    const army = afoot && v.lost >= .1 ? [K.healed >= .5 ? `${k(v.lost)} soldiers were lost, but ${k(K.healed)} of them have recovered. The rest are ${pct(v.cum / v.tot)} of all who were called up, and the army breaks at ${pct(v.limit)}.` : `${k(v.lost)} soldiers were lost, ${part(v.cum / v.tot)} of all who were called up. The army breaks at ${pct(v.limit)}.`, low.length && pct(p.lim) !== pct(v.limit) && !high ? `That limit was ${pct(p.lim)} at the start. ${up(list(low))} lowered it.` : `That limit comes from the will to fight (${f1(p.will)} out of 10) and political unity (${f1(p.unity)} out of 10)${high ? ', and is higher because people defend their own country' : ''}.`] : [];
    return { head: pct(top ? top[1] : 0), meters, lines: army.length ? army : [attacks && z.real ? 'The army is not in danger, because it is not fighting on the ground.' : ''] };
  },
};

/**
 * Why a number is what it is in week w of the run.
 * topic: a key of TITLE. Returns the meaning of the number and one block per side, or a table or a list of conditions.
 */
export function reason(s, run, topic, w) {
  const { A, B, opt: o } = s, f = o.field, T = run.T, S0 = T.start, t = w ? T[Math.min(w, T.length) - 1] : null, real = isReal(f), swap = f === 'attackB', { at, de, a: ia } = roles(A, B, f), R = swap ? s.rba : s.rab, R2 = swap ? s.rab : s.rba, far = real && R.type !== 'land';
  const rec = n => (n === A) !== swap ? 'a' : 'b', soil = t?.landed ? t.soil : null, z = { s, t, w, T, f, real, far, R, R2, at, de, rec, help: o.help, world: o.world, arm: f === 'mountains' ? .35 : 1, dro: f === 'mountains' ? .75 : 1, landing: T.find(q => q.landed && q.soil === soil)?.w || 0, on: x => o.weeks <= 52 ? `in week ${x}` : `in week ${(x - 1) % 52 + 1} of year ${Math.floor((x - 1) / 52) + 1}` };
  const X = (c, n, m) => { const i = rec(n), j = rec(m); return { c, n, m, i: i === 'a' ? 0 : 1, attacks: real && n === at, v: t?.[i], v0: S0[i], p: S0[i].p, e: t?.[j], e0: S0[j], q: S0[j].p, K: t?.[i]?.k || {} }; }, sides = [X('A', A, B), X('B', B, A)], clean = b => ({ bar: [], ...b, lines: b.lines.filter(Boolean) });
  if (topic === 'front') {
    const [a, b] = real && ia === 'B' ? [sides[1], sides[0]] : sides; if (!a.v?.L || !b.v?.L) return { title: TITLE.front, what: 'The armies have not met on the ground.', blocks: [] };
    const x = Math.abs(t.x || 0), [inv, own, dig] = !real ? [a, b, f === 'mountains' ? 1.45 : 1.2] : t.soil === 'a' ? [b, a, a.p.home] : [a, b, b.p.home], r1 = inv.v.L / (own.v.L * dig), r2 = own.v.L / (inv.v.L * (real ? 1.1 : dig)), [lead, hold, r, cover] = real ? r1 > 1.3 || r1 >= r2 || x < 1 ? [inv, own, r1, dig] : [own, inv, r2, 1.1] : r1 >= r2 ? [inv, own, r1, dig] : [own, inv, r2, dig], low = Math.min(a.p.q, b.p.q), row = fn => sides.map(fn);
    return { title: TITLE.front, blocks: [], what: `An army moves the front only while it is about 1.3 times as strong as an enemy in prepared positions. ${The(lead.n)} is ${against(r)} ${the(hold.n)}, so the front ${r > 1.3 ? 'moves' : 'does not move'}.`,
      table: [['Soldiers', ...row(q => k(atFront(q.v.T)))], ['Firepower, counted in tanks', ...row(q => n0(q.v.F + q.v.Dr + q.v.cas))], ['Advantage in skill', ...row(q => q.p.q > low * 1.015 ? pct(q.p.q / low - 1) : 'none')], ['Advantage of prepared positions', ...row(q => q.n === lead.n ? 'none' : pct(cover - 1))]],
      note: `Firepower adds up tanks, artillery, drones and aircraft. ${x >= 1 ? real ? `The front runs ${num(x)} km inside ${the((t.x || 0) > 0 ? de : at)}.` : `The front has moved ${num(x)} km so far.` : real ? 'The front runs at the border.' : 'The front has hardly moved so far.'}` };
  }
  const landing = () => {
    const back = t?.landed && t.soil === 'a', [me, foe, q] = back ? [de, at, R2] : [at, de, R], sea = t ? back ? t.ty / Math.max(t.tx, 1e-6) : t.sx / Math.max(t.sy, 1e-6) : 0, sky = back ? t.sky : t?.a.sup || 0, tests = [[`Control of the sky: at least 45%. ${The(me)} has ${pct(sky)}.`, sky > .45], [`Strength at sea: at least twice that of ${the(foe)}. ${The(me)} is ${times(sea)} as strong.`, sea > 2], [`Ships that can carry an army. ${q.lift < 1 ? `${The(me)} has almost none.` : `They carry about ${k(q.lift)} soldiers.`}`, q.lift > .5]];
    return { title: TITLE.land, blocks: [], what: `${The(me)} needs three things to land an army in ${the(foe)}.`, tests, note: t?.landed ? 'All three were true, so the army is ashore.' : tests.every(q => q[1]) ? w < 4 ? 'All three are true. The crossing takes time to prepare, so the first landing is possible in week 4.' : 'All three are true, but the ships carry too few soldiers to hold a beach against the defenders.' : '' };
  };
  if (topic === 'land') return landing(); if (topic === 'men' && far && w && !t.landed) { const l = landing(); return { title: TITLE.men, what: `No army has landed yet. ${l.what}`, tests: l.tests, note: l.note, blocks: [] }; }
  return { title: TITLE[topic], what: WHAT[topic](z), blocks: sides.map(q => ({ c: q.c, name: q.n.name, ...clean(BLOCK[topic](q, z)) })) };
}
