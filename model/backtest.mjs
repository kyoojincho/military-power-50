// Compares the model with real wars and published war games. Run with: node model/backtest.mjs
import { load, score } from './score.mjs';
import { prepare, odds, derive, play } from '../js/engine.js';
const { rows, geo } = load(); score(rows); const by = Object.fromEntries(rows.map(n => [n.iso, n]));
export function war(a, b, o = {}, n = 2000, mod) {
  const s = prepare(by[a], by[b], geo, { field: 'attackA', nuclear: false, ...o }); if (o.helpB) s.pb = derive(by[b], { help: true }); if (o.helpA) s.pa = derive(by[a], { help: true }); if (mod) mod(s);
  const c = odds(s, n, 9), k = {}; let x = 0, w = 0, sup = 0; for (const [, z] of c.runs) { k[z.how] = (k[z.how] || 0) + 1 / n; x += (z.x || 0) / n; w += z.week / n; sup += (z.sup || 0) / n; }
  return `${a} attacks ${b}`.padEnd(18) + Object.entries(k).sort((p, q) => q[1] - p[1]).map(([h, v]) => `${h} ${(v * 100).toFixed(0)}%`).join(', ').padEnd(46) + ` advance ${x.toFixed(0)} km, week ${w.toFixed(0)}, sky ${(sup * 100).toFixed(0)}%`;
}
console.log('With foreign aid to Ukraine:'); console.log(war('RUS', 'UKR', { helpB: true })); console.log(war('UKR', 'RUS', { helpA: true }));
console.log('The same war for up to five years:'); console.log(war('RUS', 'UKR', { helpB: true, weeks: 260 }));
console.log('Alone:'); for (const [a, b] of [['RUS', 'UKR'], ['AZE', 'ARM'], ['IND', 'PAK'], ['PAK', 'IND'], ['THA', 'KHM'], ['KHM', 'THA'], ['ISR', 'IRN'], ['IRN', 'ISR'], ['USA', 'IRN'], ['CHN', 'TWN'], ['KOR', 'PRK'], ['PRK', 'KOR'], ['DZA', 'MAR'], ['GRC', 'TUR'], ['TUR', 'GRC'], ['SAU', 'IRN'], ['ETH', 'SDN']]) console.log(war(a, b));
console.log('Taiwan with US and Japanese help:'); console.log(war('CHN', 'TWN', {}, 2000, s => { const u = derive(by.USA), j = derive(by.JPN), h = s.pb; h.A += .2 * u.A + .5 * j.A; h.D += .15 * u.D + .3 * j.D; h.M += .5 * u.M + .3 * j.M; h.Mp += .5 * u.Mp; h.nav += .33 * u.nav + .5 * j.nav; h.aw += 2; h.ap = .6; h.q = 1; }));
