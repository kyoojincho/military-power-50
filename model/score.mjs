// Turns the raw data into 14 scores, a base score, the neighbor match-ups and the final ranking.
// Run with: node model/build.mjs
import { readFileSync } from 'node:fs';
import { derive, matchup } from '../js/engine.js';

export const WEIGHTS = {
  mass: 27, strike: 5,                                                             // what it has
  drone: 13, combat: 8, operate: 5, defend: 5, c2: 5, cyber: 5,                    // how well it fights
  remake: 8, people: 7, will: 4, supply: 3, unity: 3, youth: 2,                    // how long it lasts
};
export const KEYS = Object.keys(WEIGHTS);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), r1 = x => Math.round(x * 10 + 1e-9) / 10;

export function load(path = new URL('./raw.json', import.meta.url)) {
  const d = JSON.parse(readFileSync(path, 'utf8'));
  return { rows: d.rows, geo: { land: new Set(d.land), narrow: new Set(d.narrow) } };
}

// ---- scores that come straight from public data ----
const money = b => (b > 1 ? Math.max(0, 10 * Math.log(b) / Math.log(954)) : 0);
const popScore = p => Math.min(10, 10 * Math.log(p) / Math.log(1450));
export function plainScores(n) {
  const j = n.judged, e = n.est, s = { drone: j.drone, combat: j.combat, operate: j.operate, defend: j.defend, c2: j.c2, remake: j.remake, strike: Math.max(.5, n.model.strike) };
  s.people = r1(clamp(.5 * money(n.budget) + .5 * Math.min(10, popScore(n.pop) + n.mobAdj) + n.peopleAdj, 0, 10));
  s.will = r1(clamp(2 + .08 * n.will.pct + n.will.adj, 0, 10));
  // Cyber and electronic warfare: half published cyber index, half judged electronic warfare strength
  const cy = n.cyberRank ? 10 - (n.cyberRank - 1) * 5.5 / 29 : e.cyber ?? { 1: 4, 2: 3.5, 3: 2.5, 4: 1.5, 5: 1 }[n.cyberTier];
  s.cyber = r1(.5 * cy + .5 * j.ew);
  // Energy and food: 5 points for producing all the energy it uses, 5 points for producing all the food it eats
  const en = 5 * clamp(1 - (n.energy ?? e.energy) / 100, 0, 1), fo = e.foodScore ?? 5 * clamp(1 + (n.food ?? e.food) / 100, 0, 1);
  s.supply = r1(en + fo);
  // Military-age trend: boys aged 0 to 4 for every man aged 20 to 24
  n.youthRatio = e.youthRatio ?? n.youth[0] / n.youth[1]; s.youth = r1(clamp(10 * (n.youthRatio - .35), .5, 10));
  // Unity at home: the published polarization score, turned around
  s.unity = r1(clamp(5 - 1.25 * (n.polar ?? e.polar), .5, 9.5));
  return s;
}
// ---- usable force: land 50%, air 30%, sea 20%, each on a log scale against the strongest nation ----
export function massScores(rows) {
  const P = rows.map(n => { const v = derive(n, { help: n.iso === 'UKR' }); return [Math.sqrt((v.T + .4 * v.res) * v.F), v.A, v.nav]; });
  const mx = [0, 1, 2].map(i => Math.max(...P.map(p => p[i]))), k = [1.75, 1.45, 1.35], f = [.5, .3, .2];
  rows.forEach((n, r) => { n.sub = P[r].map((v, i) => clamp(10 + k[i] * Math.log(Math.max(v, 1e-3) / mx[i]), 1, 10)); n.scores.mass = r1(n.sub.reduce((t, v, i) => t + v * f[i], 0)); });
}
export function score(rows, w = WEIGHTS) { rows.forEach(n => { n.scores = plainScores(n); }); massScores(rows); rows.forEach(n => { n.base = baseOf(n, w); }); return rows; }
export const baseOf = (n, w = WEIGHTS) => { let s = 0, t = 0; for (const k in w) { s += n.scores[k] * w[k]; t += w[k]; } return s / t * 10; };

// ---- neighbor match-ups: each nation against the five above and the five below ----
export const TIE = .025;
export function arena(rows, geo, runs = 1000) {
  const idx = new Map(rows.map((n, i) => [n.iso, i])), memo = new Map();
  return (a, b) => { const i = idx.get(a.iso), j = idx.get(b.iso), flip = i > j, k = flip ? j * 1000 + i : i * 1000 + j;
    if (!memo.has(k)) memo.set(k, matchup(rows[Math.min(i, j)], rows[Math.max(i, j)], geo, runs, k)); const m = memo.get(k); return flip ? 1 - m.avg : m.avg; };
}
export function record(order, fight, k = 5) {
  return new Map(order.map((n, i) => { const r = { w: 0, t: 0, l: 0, vs: [] };
    for (let j = Math.max(0, i - k); j <= Math.min(order.length - 1, i + k); j++) { if (j === i) continue; const p = fight(n, order[j]); r[p > .5 + TIE ? 'w' : p < .5 - TIE ? 'l' : 't']++; r.vs.push([order[j].iso, p]); }
    return [n.iso, r]; }));
}
export function hold(order, fight, top = 50, k = 5) { let H = 0, T = 0, U = 0; for (let i = 0; i < top; i++) for (let j = i + 1; j <= i + k && j < order.length; j++) { const p = fight(order[i], order[j]); if (p > .5 + TIE) H++; else if (p < .5 - TIE) U++; else T++; } return { hold: H, close: T, flip: U }; }
