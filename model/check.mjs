// Makes sure that the ranking and the site fight the same wars. Run with: node model/check.mjs
// The ranking uses the raw data, the site uses data/nations.json. Every value of the war model and the course of some wars are compared, and no value may be missing.
import { readFileSync } from 'node:fs';
import { load, score } from './score.mjs';
import { derive, prepare, play } from '../js/engine.js';

const { rows, geo } = load(); score(rows); const D = JSON.parse(readFileSync(new URL('../data/nations.json', import.meta.url), 'utf8')), raw = Object.fromEntries(rows.map(n => [n.iso, n])), site = Object.fromEntries(D.rows.map(n => [n.iso, n])), map = { land: new Set(D.land), narrow: new Set(D.narrow), aims: D.aims };
let values = 0, wars = 0; const wrong = [];
const same = (x, y, path) => {
  if (x && typeof x === 'object' || y && typeof y === 'object') { for (const k of new Set([...Object.keys(x || {}), ...Object.keys(y || {})])) same(x?.[k], y?.[k], `${path}.${k}`); return; }
  values++; if (typeof x === 'number' && typeof y === 'number' ? !(Math.abs(x - y) <= .012 * Math.max(1, Math.abs(x), Math.abs(y))) : x !== y) wrong.push(`${path}: ${x} in the ranking, ${y} on the site`);
};
const missing = (o, path) => { for (const k in o) if (typeof o[k] === 'number' ? Number.isNaN(o[k]) : o[k] && typeof o[k] === 'object' && missing(o[k], `${path}.${k}`)) return true; return false; };
for (const iso in raw) for (const [name, o] of [['alone', {}], ['with help', { help: true }], ['today', { today: true }]]) same(derive(raw[iso], o), derive(site[iso], o), `${iso} ${name}`);
for (const [a, b] of [['IND', 'PAK'], ['KOR', 'PRK'], ['RUS', 'UKR'], ['FRA', 'DEU'], ['DZA', 'MAR'], ['CHN', 'TWN'], ['USA', 'IRN'], ['ISR', 'EGY'], ['GRC', 'TUR']]) for (const field of ['attackA', 'attackB', 'plains', 'mountains', 'sea']) {
  const opt = { field, weeks: 260, help: false, nuclear: false, cause: 'clash', counter: 'auto', world: true, drones: 1, first: null }, s = prepare(raw[a], raw[b], geo, opt), t = prepare(site[a], site[b], map, opt);
  for (let seed = 1; seed < 9; seed++) { const T = [], x = play(s, seed, T), y = play(t, seed); wars++; if (x.how !== y.how || x.win !== y.win || Math.abs(x.week - y.week) > 4) wrong.push(`${a} v ${b}, ${field}, run ${seed}: ${x.how} in week ${x.week}, but ${y.how} in week ${y.week} on the site`); if (T.some(q => missing(q, ''))) wrong.push(`${a} v ${b}, ${field}, run ${seed}: a value is not a number`); }
}
console.log(`${values} values and ${wars} wars of up to five years compared. ${wrong.length ? `${wrong.length} differ:` : 'All agree.'}`); wrong.slice(0, 20).forEach(q => console.log('  ' + q)); process.exitCode = wrong.length ? 1 : 0;
