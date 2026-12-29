// Builds data/nations.json: scores, match-ups, ranking, ranges and the text of the nation pages.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { load, score, arena, record, hold, baseOf, WEIGHTS, KEYS, TIE } from './score.mjs';
import { derive } from '../js/engine.js';
import { need, sanctions } from '../js/economy.js';
import notes from './notes.mjs';
import support, { LEFT_OUT } from './support.mjs';
import { fightAll } from './fight.mjs';

const RUNS = +(process.argv[2] || 400), WEEKS = 260, CAP = 3, { rows, geo } = load(); score(rows);
// Every match-up is fought alone, without weapons, money or intelligence from partners, for up to five years.
const idx = new Map(rows.map((n, i) => [n.iso, i])), pair = (a, b) => { const i = idx.get(a.iso), j = idx.get(b.iso); return Math.min(i, j) * 1000 + Math.max(i, j); }, by = f => [...rows].sort((a, b) => f(b) - f(a) || a.gfp - b.gfp), near = (l, k) => l.flatMap((a, i) => l.slice(i + 1, i + 1 + k).map(b => pair(a, b)));
const close = [...near(by(n => n.base), 9), ...near(by(n => n.own.base), 9), ...near(by(n => -n.gfp).slice(0, 56), 5)], best = by(n => n.base).slice(0, 53), every = near(best, 60), LEAGUE = Math.min(200, RUNS), memo = [new Map(), new Map(), new Map(), new Map()], began = Date.now(), tell = s => { console.log(s, Math.round((Date.now() - began) / 1000) + ' s'); if (process.env.MEMO) writeFileSync(process.env.MEMO, JSON.stringify(memo.map(m => [...m]))); };
// MEMO=file keeps the results of the match-ups, so that a change of texts does not need new wars.
const FILE = process.env.MEMO; if (FILE && existsSync(FILE)) JSON.parse(readFileSync(FILE, 'utf8')).forEach((l, i) => l.forEach(([k, m]) => memo[i].set(k, m)));
await fightAll(close, RUNS, { weeks: WEEKS }, memo[0]); tell('match-ups'); await fightAll(close, RUNS, { world: false, weeks: WEEKS }, memo[1]); tell('without the outside world'); await fightAll(every, LEAGUE, { weeks: WEEKS }, memo[2]); tell('league'); await fightAll(every, LEAGUE, { world: false, weeks: WEEKS }, memo[3]); tell('league without the outside world');
const fight = arena(rows, geo, RUNS, { weeks: WEEKS }, memo[0]), desc = f => (a, b) => f(b) - f(a) || a.gfp - b.gfp;
const first = [...rows].sort(desc(n => n.base)), r0 = record(first, fight);
rows.forEach(n => { const r = r0.get(n.iso); n.adj = Math.round(CAP * (r.w - r.l) / (r.w + r.l + r.t) * 100) / 100; n.total = Math.round((n.base + n.adj) * 100) / 100; });
const order = [...rows].sort(desc(n => n.total)), rec = record(order, fight), gfp = [...rows].sort((a, b) => a.gfp - b.gfp);
order.forEach((n, i) => { n.rank = i + 1; }); [...rows].sort(desc(n => n.base + 2 * n.adj)).forEach((n, i) => { n.twice = i + 1; });   // twice: the rank if the match-ups counted twice as much
// The same ranking without the help of partners
const bare = [...rows].sort((a, b) => b.own.base - a.own.base || a.gfp - b.gfp), rb = record(bare, fight); rows.forEach(n => { const r = rb.get(n.iso); n.own.adj = Math.round(CAP * (r.w - r.l) / (r.w + r.l + r.t) * 100) / 100; n.own.total = Math.round((n.own.base + n.own.adj) * 100) / 100; n.own.record = [r.w, r.t, r.l]; });
[...rows].sort((a, b) => b.own.total - a.own.total || a.gfp - b.gfp).forEach((n, i) => { n.own.rank = i + 1; }); console.log('Alone', [...rows].sort((a, b) => a.own.rank - b.own.rank).slice(0, 50).map(n => `${n.own.rank} ${n.iso} ${n.own.total.toFixed(1)} (${n.rank})`).join(', '));

// How far could the rank move? Scores +-1, weights +-30%, match-up points +-50%, 10,000 times.
let s = 20261226; const u = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }, R = rows.map(() => []), T = 10000; let same8 = 0, usa = 0; const top8 = new Set(order.slice(0, 8).map(n => n.iso));
for (let t = 0; t < T; t++) {
  const w = KEYS.map(k => WEIGHTS[k] * (.7 + .6 * u())), sw = w.reduce((a, b) => a + b), v = rows.map(n => KEYS.reduce((a, k, i) => a + Math.min(10, Math.max(0, n.scores[k] + 2 * u() - 1)) * w[i], 0) / sw * 10 + n.adj * (.5 + u()));
  const o = v.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]); o.forEach(([, i], k) => R[i].push(k + 1)); usa += rows[o[0][1]].iso === 'USA'; same8 += o.slice(0, 8).every(([, i]) => top8.has(rows[i].iso));
}
rows.forEach((n, i) => { const q = R[i].sort((a, b) => a - b); n.range = [q[T * .05 | 0], q[T * .95 | 0]]; });

// The league: every top 50 nation against the 49 others, same five battlefields
const top50 = order.slice(0, 50), lf = arena(rows, geo, LEAGUE, { weeks: WEEKS }, memo[2]), LG = new Map(top50.map(n => { let t = 0, w = 0, c = 0, l = 0; for (const m of top50) if (m !== n) { const p = lf(n, m); t += p; if (p > .5 + TIE) w++; else if (p < .5 - TIE) l++; else c++; } return [n.iso, { avg: t / 49, w, c, l }]; }));
[...LG.entries()].sort((a, b) => b[1].avg - a[1].avg).forEach(([, v], i) => { v.rank = i + 1; });
// Do blockades and sanctions change the ranking? The same steps again without the outside world, and once more with a 15th score.
const place = (adj, base = n => n.base) => { const m = new Map(rows.map(n => [n.iso, base(n) + adj(n)])); return new Map([...rows].sort((a, b) => m.get(b.iso) - m.get(a.iso) || a.gfp - b.gfp).map((n, i) => [n.iso, i + 1])); };
const adjOf = f => { const r = record(first, f), m = new Map(rows.map(n => { const q = r.get(n.iso); return [n.iso, CAP * (q.w - q.l) / (q.w + q.l + q.t)]; })); return n => m.get(n.iso); };
const without = place(adjOf(arena(rows, geo, RUNS, { world: false, weeks: WEEKS }, memo[1]))), ukr = rows.find(n => n.iso === 'UKR'), chn = rows.find(n => n.iso === 'CHN');
rows.forEach(n => { const worst = Math.max(sanctions(n, n === ukr ? chn : ukr, 1).lost, sanctions(n, chn, .5).lost * (n === chn ? 0 : 1)); n.safe = Math.max(0, Math.min(10, 10 * (1 - need(n) * (1 - (1 - .6 * n.econ.sea) * (1 - worst)) / .55))); });
const extra = place(n => n.adj, n => n.base * .95 + n.safe * .5), moves = m => top50.filter(n => m.get(n.iso) !== n.rank).map(n => [n.iso, m.get(n.iso), n.rank]);
const calm = arena(rows, geo, LEAGUE, { world: false, weeks: WEEKS }, memo[3]), gain = top50.map(n => { let t = 0; for (const m of top50) if (m !== n) t += calm(n, m); return [n.iso, Math.round((LG.get(n.iso).avg - t / 49) * 1000) / 10]; }).sort((a, b) => a[1] - b[1]);
const world = { moved: moves(without), extra: moves(extra), gain }; console.log('WORLD moved', JSON.stringify(world.moved), '\nextra', JSON.stringify(world.extra), '\ngain', JSON.stringify(gain.slice(0, 8)), JSON.stringify(gain.slice(-6)));
console.log('League', [...LG.entries()].sort((a, b) => a[1].rank - b[1].rank).slice(0, 20).map(([k, v]) => `${v.rank} ${k} ${(v.avg * 100).toFixed(0)} (${v.w}-${v.c}-${v.l})`).join(', '));

const rankBy = f => { const m = new Map(); [...rows].sort((a, b) => f(b) - f(a)).forEach((n, i) => m.set(n.iso, i + 1)); return m; };
const AK = ['act', 'res', 'tank', 'ifv', 'apc', 'arty', 'cbt', 'f5', 'cap', 'major', 'adn', 'lift'], AR = Object.fromEntries(AK.map(k => [k, rankBy(n => n.assets[k])]));
const tests = { gfp: hold(gfp, fight), criteria: hold(first, fight), final: hold(order, fight), top8: same8 / T, usa: usa / T, runs: RUNS, weeks: WEEKS };
console.log('GFP', tests.gfp, 'criteria', tests.criteria, 'final', tests.final, 'same top 8', tests.top8, 'US first', tests.usa);
console.log(order.slice(0, 56).map(n => { const r = rec.get(n.iso); return `${n.rank}\t${n.iso}\t${n.total.toFixed(1)}\t${n.adj >= 0 ? '+' : ''}${n.adj}\tGFP ${n.gfp} ${n.gfp - n.rank >= 0 ? '+' : ''}${n.gfp - n.rank}\t${r.w}-${r.t}-${r.l}\t${n.range.join('~')}`; }).join('\n'));

const PF = new URL('./profiles.mjs', import.meta.url), P = existsSync(PF) ? (await import(PF)).default : {};
const r1 = x => Math.round(x * 10 + 1e-9) / 10, r3 = x => Math.round(x * 1000) / 1000;
const out = order.map(n => {
  const v = derive(n, { today: true }), a = n.assets, j = n.judged, raw = a.tank + .55 * a.ifv + .2 * a.apc + .8 * a.arty, ready = n.ev.skill[0] / 100, r = rec.get(n.iso), top = n.rank <= 50;
  const o = { iso: n.iso, name: n.name, rank: n.rank, gfp: n.gfp, star: n.star, base: r1(n.base), adj: Math.sign(n.adj) * r1(Math.abs(n.adj)), total: r1(n.total), range: n.range, scores: n.scores, sub: n.sub.map(r3), assets: a, model: n.model, judged: j, budget: n.budget, pop: n.pop, help: n.help,
    will: n.will, context: n.context, youth: Math.round(n.youthRatio * 1e5) / 1e5, energy: n.energy ?? n.est.energy, food: n.food ?? n.est.food ?? null, polar: n.polar ?? n.est.polar, est: n.est, cyberRank: n.cyberRank, cyberTier: n.cyberTier, econ: n.econ, ev: n.ev, rel: n.rel, mobAdj: n.mobAdj, peopleAdj: n.peopleAdj, own: { input: n.own.input, scores: n.own.input.scores && { ...n.own.input.scores, mass: n.own.scores.mass }, base: r1(n.own.base), adj: Math.sign(n.own.adj) * r1(Math.abs(n.own.adj)), total: r1(n.own.total), rank: n.own.rank, record: n.own.record, ...(support[n.iso] && { text: support[n.iso].text, src: support[n.iso].src, why: support[n.iso].why }), ...(LEFT_OUT[n.iso] && { out: LEFT_OUT[n.iso] }) } };
  if (top) Object.assign(o, { league: (({ rank, avg, w, c, l }) => [rank, r3(avg), w, c, l])(LG.get(n.iso)), twice: n.twice, record: [r.w, r.t, r.l], vs: r.vs.map(([k, p]) => [k, r3(p)]), assetRank: Object.fromEntries(AK.map(k => [k, AR[k].get(n.iso)])), funnel: [raw, raw * ready, v.F, v.F * Math.max(v.ap, .06)].map(Math.round), ready: r3(ready), stock: r1(v.aw), made: r3(v.ap), notes: notes[n.iso] }, P[n.iso] || {});
  return o;
});
writeFileSync(new URL('../data/nations.json', import.meta.url), JSON.stringify({ built: '2026-12-27', weights: WEIGHTS, tests, world, land: [...geo.land], narrow: [...geo.narrow], aims: geo.aims, rows: out }));
