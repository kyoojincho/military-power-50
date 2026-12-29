// Turns the raw data into 14 scores, a base score, the neighbor match-ups and the final ranking.
// Run with: node model/build.mjs
import { readFileSync } from 'node:fs';
import { derive, matchup } from '../js/engine.js';
import { value, jamming } from '../js/reasons.js';
import economy from './economy.mjs';
import profiles from './profiles.mjs';
import { aims } from './aims.mjs';
import evidence from './evidence.mjs';
import support from './support.mjs';

export const WEIGHTS = {
  mass: 27, strike: 5,                                                             // what it has
  drone: 13, combat: 8, operate: 5, defend: 5, c2: 5, cyber: 5,                    // how well it fights
  remake: 8, people: 7, will: 4, supply: 3, unity: 3, youth: 2,                    // how long it lasts
};
export const KEYS = Object.keys(WEIGHTS);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), r1 = x => Math.round(x * 10 + 1e-9) / 10, r2 = x => Math.round(x * 100) / 100;

export function load(path = new URL('./raw.json', import.meta.url)) {
  const d = JSON.parse(readFileSync(path, 'utf8')); d.rows.forEach(n => { n.econ = economy[n.iso]; n.ev = evidence[n.iso]; });
  const towns = d.rows.map(n => ({ iso: n.iso, model: n.model, ...profiles[n.iso] })), land = d.land.filter(k => k.split('-').every(q => profiles[q]));
  return { rows: d.rows, geo: { land: new Set(d.land), narrow: new Set(d.narrow), aims: aims(towns, land) } };
}

/** The same nation without the help of partners: its inputs, its scores and what is left of each score. */
function onItsOwn(n) {
  const h = support[n.iso] || {}, ev = { ...n.ev, recon: [n.ev.recon[0], 0, n.ev.recon[2], n.ev.recon[3]], ...h.ev }, o = { ...n, ev, assets: h.adn ? { ...n.assets, adn: n.assets.adn * h.adn } : n.assets, budget: n.budget * (h.budget || 1) - (h.less || 0), own: null };
  o.scores = plainScores(o); const diff = (x, y) => Object.fromEntries(Object.keys(x).filter(k => JSON.stringify(x[k]) !== JSON.stringify(y[k])).map(k => [k, x[k]]));
  n.own = { input: { ev: diff(ev, n.ev), judged: diff(o.judged, n.judged), scores: diff(o.scores, n.scores), ...(h.adn && { assets: { adn: o.assets.adn } }), ...(o.budget !== n.budget && { budget: o.budget }) }, scores: { ...o.scores } }; return n.own;
}

// ---- 13 scores: each is the sum of the parts in js/reasons.js ----
export function plainScores(n) {
  n.youthRatio = n.est.youthRatio ?? n.youth[0] / n.youth[1]; const s = {}; for (const k of KEYS) if (k !== 'mass') s[k] = value(n, k);
  // The war model was fitted to real wars on an older scale. These straight lines turn the new scores into that scale.
  n.judged = { combat: s.combat, operate: r2(1.17 + .66 * s.operate), defend: r2(1.23 + .69 * s.defend), c2: r2(2 + .82 * s.c2), remake: r2(1.29 + .70 * s.remake), strike: r2(.52 + .94 * s.strike), ew: jamming(n) };
  return s;
}
// ---- usable force: land 50%, air 30%, sea 20%, each on a log scale against the strongest nation ----
export function massScores(rows) {
  const size = (n, o) => { const v = derive(n, o); return [Math.sqrt((v.T + .4 * v.res) * v.F), v.A, v.nav]; }, P = rows.map(n => size(n, { today: true }));
  const mx = [0, 1, 2].map(i => Math.max(...P.map(p => p[i]))), k = [1.75, 1.45, 1.35], f = [.5, .3, .2], grade = p => r1(p.reduce((t, v, i) => t + clamp(10 + k[i] * Math.log(Math.max(v, 1e-3) / mx[i]), 1, 10) * f[i], 0));
  rows.forEach(n => { n.own.scores.mass = grade(size(n, {})); });
  rows.forEach((n, r) => { n.sub = P[r].map((v, i) => clamp(10 + k[i] * Math.log(Math.max(v, 1e-3) / mx[i]), 1, 10)); n.rel = P[r].map((v, i) => Math.round(v / mx[i] * 1000) / 1000); n.scores.mass = r1(n.sub.reduce((t, v, i) => t + v * f[i], 0)); });
}
export function score(rows, w = WEIGHTS) { rows.forEach(n => { n.scores = plainScores(n); onItsOwn(n); }); massScores(rows); rows.forEach(n => { n.base = baseOf(n, w); n.own.base = baseOf(n.own, w); }); return rows; }
export const baseOf = (n, w = WEIGHTS) => { let s = 0, t = 0; for (const k in w) { s += n.scores[k] * w[k]; t += w[k]; } return s / t * 10; };

// ---- neighbor match-ups: each nation against the five above and the five below ----
export const TIE = .025;
export function arena(rows, geo, runs = 1000, opt = {}, memo = new Map()) {
  const idx = new Map(rows.map((n, i) => [n.iso, i]));
  return (a, b) => { const i = idx.get(a.iso), j = idx.get(b.iso), flip = i > j, k = flip ? j * 1000 + i : i * 1000 + j;
    if (!memo.has(k)) memo.set(k, matchup(rows[Math.min(i, j)], rows[Math.max(i, j)], geo, runs, k, opt)); const m = memo.get(k); return flip ? 1 - m.avg : m.avg; };
}
export function record(order, fight, k = 5) {
  return new Map(order.map((n, i) => { const r = { w: 0, t: 0, l: 0, vs: [] };
    for (let j = Math.max(0, i - k); j <= Math.min(order.length - 1, i + k); j++) { if (j === i) continue; const p = fight(n, order[j]); r[p > .5 + TIE ? 'w' : p < .5 - TIE ? 'l' : 't']++; r.vs.push([order[j].iso, p]); }
    return [n.iso, r]; }));
}
export function hold(order, fight, top = 50, k = 5) { let H = 0, T = 0, U = 0; for (let i = 0; i < top; i++) for (let j = i + 1; j <= i + k && j < order.length; j++) { const p = fight(order[i], order[j]); if (p > .5 + TIE) H++; else if (p < .5 - TIE) U++; else T++; } return { hold: H, close: T, flip: U }; }
