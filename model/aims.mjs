// Finds the places that an attacker would aim for in every pair of nations with a common border: the capital, large cities and ports.
// Each target has a distance from the border (km) and a weight. The war model picks one of them as the goal of the main attack.
// Input: data/theatre.json (outlines and cities). Output: { "KOR-PRK": [[name, longitude, latitude, km, people in thousands, kind, start longitude, start latitude, weight], ...] }
// kind: 1 capital, 2 port, 3 both, 0 neither. The start is the place on the border from which the attack sets out.
import { readFileSync } from 'node:fs';

const RAD = Math.PI / 180, dist = (a, b) => { const s = Math.sin((b[1] - a[1]) * RAD / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin((b[0] - a[0]) * RAD / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(s))); };
const key = p => Math.round(p[0] * 500) + ',' + Math.round(p[1] * 500);
const walk = (z, q) => { let x = 0, y = 0; const o = []; for (let i = 0; i < z.length; i += 2) { x += z[i]; y += z[i + 1]; o.push([x / q, y / q]); } return o; };
const inside = (p, ring) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [u, v] = ring[j]; if (b > p[1] !== v > p[1] && p[0] < (u - a) * (p[1] - b) / (v - b) + a) c = !c; } return c; };

/** Places with a military value that population and distance do not show. */
const KNOWN = { 'CHN-IND': { Siliguri: 5 }, 'ISR-EGY': { Suez: 5, 'El Arish': 1.6 }, 'RUS-POL': { 'Suwałki': 1.8 } };
export function aims(rows, land) {
  const t = JSON.parse(readFileSync(new URL('../data/theatre.json', import.meta.url), 'utf8')), by = new Map(rows.map(n => [n.iso, n])), made = {}, out = {};
  const shape = iso => made[iso] ||= (t.c[iso] ? t.c[iso][1].map(p => walk(p[0], t.q)) : []), all = new Map();
  for (const iso of Object.keys(t.c)) for (const r of shape(iso)) for (const p of r) { const k = key(p); all.set(k, (all.get(k) || new Set()).add(iso)); }
  const peaks = t.m.map(z => walk(z, t.q)), towns = {}; for (const [iso, name, x, y, pop] of t.p) (towns[iso] ||= []).push({ name, at: [x, y], pop });
  for (const pair of land) for (const [A, B] of [pair.split('-'), pair.split('-').reverse()]) {
    const att = by.get(A), def = by.get(B); if (!att || !def || !t.c[A] || !t.c[B] || !def.at) continue;
    const own = new Set(shape(A).flat().map(key)), polys = shape(B), border = polys.map(r => r.filter(p => own.has(key(p)))), main = border.map((b, i) => [b.length, i]).sort((x, y) => y[0] - x[0])[0]; if (!main[0]) continue;
    const ring = polys[main[1]], edge = border[main[1]], shore = ring.filter(p => all.get(key(p)).size === 1), D = Math.min(500, Math.max(8, .4 * Math.sqrt(def.model.area * 1000))), list = (towns[B] || []).map(c => ({ ...c }));
    if (!list.some(c => c.name === def.capital || dist(c.at, def.at) < 12)) list.push({ name: def.capital, at: def.at, pop: 500 });
    const near = c => edge.reduce((m, p) => { const d = dist(p, c.at); return d < m[0] ? [d, p] : m; }, [1e9, null]), good = [], high = (p, q) => { let n = 0; for (let i = 1; i < 12; i++) { const z = [p[0] + (q[0] - p[0]) * i / 12, p[1] + (q[1] - p[1]) * i / 12]; if (peaks.some(r => inside(z, r))) n++; } return n / 11; };
    for (const c of list) { // a capital that lies a little deeper than the land that decides the war is still a goal, even if the war ends before the army gets there
      const cap = c.name === def.capital || dist(c.at, def.at) < 12, [km, from] = near(c); if (cap) { c.name = def.capital; c.at = def.at; } if (km < 3 || km > D * (cap ? 1.7 : .97)) continue;
      if (!inside(c.at, ring) && ring.reduce((m, p) => Math.min(m, dist(p, c.at)), 1e9) > 12) continue;     // on an island or outside
      const port = shore.length > 5 && shore.reduce((m, p) => Math.min(m, dist(p, c.at)), 1e9) < 14, v = Math.sqrt(c.pop / 1000 + .06) * (cap ? 2.4 : 1) * (port ? 1.15 : 1) * Math.exp(-km / (.55 * D) - km / 300 - 2 * high(from, c.at)) * Math.min(1, Math.max(.3, km / 15)) * (KNOWN[A + '-' + B]?.[c.name] || 1);
      good.push({ ...c, km, from, kind: (cap ? 1 : 0) + (port ? 2 : 0), v });
    }
    good.sort((x, y) => y.v - x.v); const pick = []; for (const c of good) if (pick.length < 4 && pick.every(q => dist(q.at, c.at) > Math.max(22, .16 * D)) && (!pick[0] || dist(pick[0].at, c.at) < Math.max(250, 1.5 * D))) pick.push(c); // one army cannot fight in two corners of a large country at once
    if (!pick.length) { const c = list.map(c => ({ ...c, n: near(c) })).filter(c => inside(c.at, ring)).sort((x, y) => x.n[0] - y.n[0])[0]; if (c) pick.push({ ...c, km: c.n[0], from: c.n[1], kind: c.name === def.capital ? 1 : 0, v: 1 }); }
    const top = pick[0]?.v || 1, r2 = x => Math.round(x * 100) / 100; out[A + '-' + B] = pick.map(c => [c.name, r2(c.at[0]), r2(c.at[1]), Math.round(c.km), Math.round(c.pop), c.kind, r2(c.from[0]), r2(c.from[1]), r2((c.v / top) ** 1.6)]);
  }
  return out;
}
