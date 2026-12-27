// Data loading, wording and small helpers shared by all views.
export const $ = (s, r = document) => r.querySelector(s);
/** Height of the part of the header that stays on screen while scrolling. */
export const stuck = () => { const h = document.querySelector('.top'); return h.offsetHeight + Math.min(0, parseFloat(getComputedStyle(h).top) || 0); };
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
/** Safe text for the page. A number and “km” stay on one line. */
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])).replace(/(\d) km\b/g, '$1\u00a0km');
const nf = new Intl.NumberFormat('en-CA'); export const num = x => nf.format(Math.round(x));
export const f1 = x => (Math.round(x * 10 + 1e-9) / 10).toFixed(1).replace('-', '−');
export const sign = x => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x);
export const pct = x => Math.round(x * 100) + '%';
export const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
export const the = n => (/^(United|Netherlands|Philippines)/.test(n.name) ? 'the ' : '') + n.name;
export const The = n => { const s = the(n); return s[0].toUpperCase() + s.slice(1); };
export const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);

const A2 = 'USAUS CHNCN RUSRU ISRIL UKRUA INDIN KORKR TURTR PAKPK PRKKP FRAFR JPNJP TWNTW GBRGB IRNIR EGYEG VNMVN DEUDE ITAIT GRCGR SGPSG POLPL FINFI ESPES DZADZ SAUSA AUSAU AZEAZ AREAE SWESE BRABR MARMA NORNO THATH IDNID CANCA NLDNL ETHET BLRBY CHECH COLCO MMRMM CHLCL BGDBD MYSMY IRQIQ ROURO DNKDK JORJO SRBRS PHLPH QATQA ZAFZA KAZKZ BELBE AGOAO'.split(' ').reduce((o, s) => (o[s.slice(0, 3)] = s.slice(3), o), {});
export const flag = iso => A2[iso] ? String.fromCodePoint(...[...A2[iso]].map(c => 0x1F1A5 + c.charCodeAt(0))) : '';
export const flagEl = iso => `<span class="flag" aria-hidden="true">${flag(iso)}</span>`;
export const stars = (n, label = true) => n.star ? `<span class="stars" role="img" aria-label="${n.star === 2 ? 'Large nuclear arsenal with worldwide reach' : 'Nuclear weapons, small or regional'}">${'<svg viewBox="0 0 20 20" width="12" height="12"><path d="M10 1.2l2.7 5.7 6.2.8-4.6 4.3 1.2 6.2L10 15.1l-5.5 3.1 1.2-6.2L1.1 7.7l6.2-.8z"/></svg>'.repeat(n.star)}</span>` : '';

export const GROUPS = { has: 'What it has', skill: 'How well it fights', last: 'How long it lasts' };
export const CRIT = [
  { k: 'mass', g: 'has', name: 'Usable force', short: 'Force', ask: 'How much working, modern strength does it have on land, in the air and at sea?', how: 'A count of soldiers, tanks, artillery, aircraft and ships, cut down for upkeep, age and missing crews. Land counts 50%, air 30% and sea 20%.', by: 'Counted' },
  { k: 'strike', g: 'has', name: 'Long-range strike', short: 'Strike', ask: 'Can it hit distant targets with missiles, long-range drones or bombers?', how: 'Judged from range, stocks and use in war.', by: 'Judged' },
  { k: 'drone', g: 'skill', name: 'Drones', short: 'Drones', ask: 'How many attack drones and anti-drone weapons can it make, and how well does it use them?', how: 'Judged from output and use in war. Making millions a year earns 10.', by: 'Judged' },
  { k: 'combat', g: 'skill', name: 'Combat record', short: 'Record', ask: 'What did it achieve in recent wars, and at what cost?', how: 'Judged. A nation without a recent war gets 3. A failed war can earn less.', by: 'Judged' },
  { k: 'operate', g: 'skill', name: 'Operating skill', short: 'Skill', ask: 'Can it repair, train for and fully use its own equipment?', how: 'Judged. Nations that depend on foreign crews get about 3.', by: 'Judged' },
  { k: 'defend', g: 'skill', name: 'Air defence', short: 'Air def.', ask: 'Can it stop missiles and drones, and does it still have interceptors?', how: 'Judged from layers proven in war and from remaining stocks.', by: 'Judged' },
  { k: 'c2', g: 'skill', name: 'Reconnaissance and command', short: 'Recon', ask: 'Does it find targets first and pass them quickly to those who shoot?', how: 'Judged from satellites, early-warning aircraft and networks.', by: 'Judged' },
  { k: 'cyber', g: 'skill', name: 'Cyber and electronic warfare', short: 'Cyber', ask: 'Can it jam drones and missiles, attack networks and protect its own?', how: 'Half from a published index of cyber power, half judged from its jamming units.', by: 'Half and half' },
  { k: 'remake', g: 'last', name: 'War production', short: 'Industry', ask: 'Can it replace lost weapons and ammunition during a war?', how: 'Judged from the output of shells and drones and the sales of its arms companies.', by: 'Judged' },
  { k: 'people', g: 'last', name: 'People and money', short: 'People', ask: 'How long can it supply soldiers and pay for a war?', how: 'Calculated from the defence budget, the population and the reserve system.', by: 'Calculated' },
  { k: 'will', g: 'last', name: 'Will to fight', short: 'Will', ask: 'Would its citizens fight?', how: 'Calculated from opinion surveys and adjusted for behaviour in recent wars.', by: 'Calculated' },
  { k: 'supply', g: 'last', name: 'Energy and food', short: 'Supply', ask: 'Could it keep going if imports stopped?', how: 'Calculated from net imports of energy and of food, half each.', by: 'Calculated' },
  { k: 'unity', g: 'last', name: 'Political unity', short: 'Unity', ask: 'Is the country split into hostile political camps?', how: 'Calculated from the V-Dem polarization score, turned around so that less division earns more.', by: 'Calculated' },
  { k: 'youth', g: 'last', name: 'Military-age trend', short: 'Youth', ask: 'Will there be more or fewer young men in 20 years?', how: 'Calculated: boys aged 0 to 4 for every 100 men aged 20 to 24.', by: 'Calculated' },
];
export const CK = Object.fromEntries(CRIT.map(c => [c.k, c]));

// What a judged score means, in words. The first band that the score reaches applies.
export const BANDS = {
  strike: [[9, 'It can strike other continents.'], [7, 'It has a large stock that covers its region and beyond.'], [5, 'It can strike deep into neighbouring states.'], [3, 'It has a limited number of missiles or long-range drones.'], [0, 'It has almost no long-range weapons.']],
  drone: [[9, 'It makes drones by the million and uses them along a whole front.'], [8, 'It mass-produces drones or exports them on a large scale.'], [7, 'It has a large programme that is used in war or close to it.'], [5.5, 'Its output is growing, with some use in combat.'], [4, 'Its programme is modern, but numbers are small.'], [0, 'It has few combat drones.']],
  combat: [[8.5, 'It fought a large recent war with success.'], [5.5, 'Its recent combat brought mixed results.'], [4, 'Its recent combat was limited or costly.'], [3, 'It has no recent war against another state.'], [0, 'Its recent war went badly.']],
  operate: [[8, 'It keeps most equipment ready and trains at a high level.'], [6.5, 'Its upkeep and training are good.'], [5, 'Its upkeep and training are average.'], [3.6, 'Its upkeep and training fall short.'], [0, 'Much of its equipment does not work, or foreign crews keep it running.']],
  defend: [[7, 'It has several layers, proven in war or very dense.'], [5.5, 'It has solid modern layers.'], [4, 'It has some modern batteries, with gaps.'], [2.6, 'Its air defence is thin.'], [0, 'It has almost no air defence.']],
  c2: [[9, 'Its satellites, early-warning aircraft and networks work as one.'], [7, 'Its sensors and networks are strong.'], [5.5, 'Its sensors are good, with some gaps.'], [4, 'Its sensors and links are limited.'], [0, 'It has few sensors of its own.']],
  remake: [[9, 'It can replace losses on a large scale.'], [7, 'It has a strong war industry.'], [5, 'It makes many of its own weapons, in limited numbers.'], [3.5, 'It has some production, with key parts imported.'], [0, 'It imports most weapons and ammunition.']],
};
const band = (k, v) => BANDS[k].find(b => v >= b[0])[1];
/** One sentence of evidence behind a score. */
export function fact(n, k) {
  const s = n.scores;
  if (k === 'mass') return `Land ${f1(n.sub[0])}, air ${f1(n.sub[1])} and sea ${f1(n.sub[2])} out of 10.`;
  if (k === 'cyber') return (n.cyberRank ? `Ranked ${ord(n.cyberRank)} of 30 in the cyber power index.` : n.cyberTier ? `Not in the cyber power index. It is in tier ${n.cyberTier} of 5 for cyber security commitments.` : 'Cyber strength is estimated, because neither index covers it.') + ` Jamming strength is judged at ${f1(n.judged.ew)} out of 10.`;
  if (k === 'people') return `A defence budget of ${n.budget >= 100 ? num(n.budget) : f1(n.budget).replace('.0', '')} billion US dollars and ${n.pop >= 20 ? num(n.pop) : f1(n.pop).replace('.0', '')} million people.`;
  if (k === 'will') {
    const p = n.will.pct, t = { G24: `${p}% said in late 2023 that they would fight.`, G15: `${p}% said in 2015 that they would fight.`, 'G24+': `${p}% is used, the average of 23% in 2023 and 43% in 2026.`, 'G15+': `${p}% is used: 37% in 2015, raised for a recent increase.`, 'G15-': `${p}% is used, lowered from an old survey in 2015.`, 'G24-': `${p}% is used: 68% in late 2023, lowered for a recent fall.` }[n.will.src] || `No survey covers it. ${p}% is estimated from similar nations.`;
    return t + (n.will.adj > 0 ? ' Raised for behaviour in war.' : n.will.adj < 0 ? ' Lowered for behaviour in recent wars.' : '');
  }
  if (k === 'supply') {
    const e = n.energy, f = n.food, est = n.est, a = e >= 100 ? 'It imports all of its energy.' : e > 1 ? `It imports ${Math.round(e)}% of its energy.` : 'It produces more energy than it uses.';
    const b = est.foodScore !== undefined ? 'No food trade figure exists. Food is known to be short.' : f <= -1 ? `Food imports equal ${Math.round(-f)}% of its supply.` : f < 1 ? 'Its food trade is balanced.' : 'It exports more food than it imports.';
    return a + ' ' + b + (est.energy !== undefined || est.food !== undefined ? ' Part of this is an estimate.' : '');
  }
  if (k === 'unity') return n.est.polar !== undefined ? 'V-Dem has no figure for 2025. The score is an estimate.' : `Its polarization score is ${n.polar.toFixed(2).replace('-', '−')}. Zero is the world average, and higher means more divided.`;
  if (k === 'youth') return `${Math.round(n.youth * 100)} boys aged 0 to 4 for every 100 men aged 20 to 24.` + (n.iso === 'ARE' || n.iso === 'SGP' ? ' Foreign workers inflate the number of men.' : n.iso === 'TWN' ? ' Estimated from birth records.' : '');
  if (k === 'strike') return `${band(k, s[k])} The model uses a reach of about ${num(n.assets.rng)} km.`;
  return band(k, s[k]);
}
export const WARHEADS = { RUS: 5420, USA: 5042, CHN: 620, FRA: 370, GBR: 225, IND: 190, PAK: 170, ISR: 90, PRK: 60 };

let D = null;
export async function loadNations() {
  if (D) return D;
  const r = await fetch('data/nations.json'); if (!r.ok) throw new Error('nations.json ' + r.status);
  D = await r.json(); D.top = D.rows.slice(0, 50); D.by = Object.fromEntries(D.rows.map(n => [n.iso, n])); D.geo = { land: new Set(D.land), narrow: new Set(D.narrow) };
  return D;
}
const cache = {};
/** Undo the compact storage: each ring is a list of steps on a grid of 1/q degree. */
const walk = (z, q, close) => { let x = 0, y = 0; const o = []; for (let i = 0; i < z.length; i += 2) { x += z[i]; y += z[i + 1]; o.push([x / q, y / q]); } if (close && (o[0][0] !== o.at(-1)[0] || o[0][1] !== o.at(-1)[1])) o.push([...o[0]]); return o; };
const outline = (iso, name, polys, q) => { // drawn clockwise, as d3-geo expects
  const coordinates = polys.map(p => p.map(z => walk(z, q, true))); for (const p of coordinates) if (d3.geoArea({ type: 'Polygon', coordinates: [p[0]] }) > 2 * Math.PI) p.forEach(r => r.reverse());
  return { type: 'Feature', id: iso, properties: { name }, geometry: { type: 'MultiPolygon', coordinates } }; };
async function get(file) { const r = await fetch(`data/${file}.json`); if (!r.ok) throw new Error(file + ' ' + r.status); return r.json(); }
/** Coarse outlines of all countries for world maps. */
async function loadShapes() { if (!cache.world) { const { q, c } = await get('world'); cache.world = Object.fromEntries(Object.entries(c).map(([iso, [name, polys]]) => [iso, outline(iso, name, polys, q)])); } return cache.world; }
/** Fine map for the battle view: outlines, rivers, lakes, mountain ranges and cities. Outlines are unpacked only when they are needed. */
export async function loadTheatre() {
  if (cache.fine) return cache.fine; const [t, world] = await Promise.all([get('theatre'), loadShapes()]), made = {}, q = t.q;
  return (cache.fine = { world, isos: Object.keys(t.c), shape: iso => made[iso] ||= outline(iso, t.c[iso][0], t.c[iso][1], q), box: Object.fromEntries(Object.entries(t.c).map(([iso, [, polys]]) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of polys) { let x = 0, y = 0; const z = p[0]; for (let i = 0; i < z.length; i += 2) { x += z[i]; y += z[i + 1]; if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; } } return [iso, [a / q, b / q, c / q, d / q]]; })),
    rivers: t.r.map(([k, ...z]) => ({ k, line: walk(z, q) })), lakes: t.l.map(z => walk(z, q, true)), ranges: t.m.map(z => walk(z, q, true)), cities: t.p.map(([iso, name, x, y, pop]) => ({ iso, name, at: [x, y], pop })) });
}
