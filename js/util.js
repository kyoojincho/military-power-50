// Data loading, wording and small helpers shared by all views.
export const $ = (s, r = document) => r.querySelector(s);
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

const A2 = 'CZECZ UZBUZ MEXMX PERPE PRTPT NGANG BGRBG SDNSD KWTKW ARMAM HUNHU AUTAT ARGAR SVKSK LKALK ECUEC KHMKH CUBCU BHRBH HRVHR GEOGE VENVE SYRSY CODCD USAUS CHNCN RUSRU ISRIL UKRUA INDIN KORKR TURTR PAKPK PRKKP FRAFR JPNJP TWNTW GBRGB IRNIR EGYEG VNMVN DEUDE ITAIT GRCGR SGPSG POLPL FINFI ESPES DZADZ SAUSA AUSAU AZEAZ AREAE SWESE BRABR MARMA NORNO THATH IDNID CANCA NLDNL ETHET BLRBY CHECH COLCO MMRMM CHLCL BGDBD MYSMY IRQIQ ROURO DNKDK JORJO SRBRS PHLPH QATQA ZAFZA KAZKZ BELBE AGOAO ESTEE LTULT'.split(' ').reduce((o, s) => (o[s.slice(0, 3)] = s.slice(3), o), {});
export const flag = iso => A2[iso] ? String.fromCodePoint(...[...A2[iso]].map(c => 0x1F1A5 + c.charCodeAt(0))) : '';
export const flagEl = iso => `<span class="flag" aria-hidden="true">${flag(iso)}</span>`;
export const stars = (n, label = true) => n.star ? `<span class="stars" role="img" aria-label="${n.star === 2 ? 'Large nuclear arsenal with worldwide reach' : 'Nuclear weapons, small or regional'}">${'<svg viewBox="0 0 20 20" width="12" height="12"><path d="M10 1.2l2.7 5.7 6.2.8-4.6 4.3 1.2 6.2L10 15.1l-5.5 3.1 1.2-6.2L1.1 7.7l6.2-.8z"/></svg>'.repeat(n.star)}</span>` : '';

export const GROUPS = { has: 'Forces and weapons', skill: 'Fighting quality', last: 'Staying power' };
/** The 14 scores. ask: the question behind a score. how: the parts that add up to 10 points (js/reasons.js calculates them). */
export const CRIT = [
  { k: 'mass', g: 'has', name: 'Usable force', short: 'Force', ask: 'How much working, modern strength is there on land, in the air and at sea?', how: 'Soldiers, tanks, artillery, aircraft and ships are counted and then cut down for upkeep, age and missing crews. The result is compared with the strongest nation. Land gives up to 5 points, air up to 3 and sea up to 2.', by: 'Calculated' },
  { k: 'strike', g: 'has', name: 'Long-range strike', short: 'Strike', ask: 'Can missiles, long-range drones or bombers hit distant targets?', how: 'Reach of the longest weapon, up to 4 points. Number of weapons that reach beyond 250 km, up to 4.5. Use in war, up to 1.5.', by: 'Estimated' },
  { k: 'drone', g: 'skill', name: 'Drones', short: 'Drones', ask: 'How many attack drones are made, how well are they used, and what stops the enemy’s?', how: 'Attack drones made in a year, up to 5 points, where every tenfold increase is worth about 1.1 points and 10 million earns all of them. Use in war, up to 3. Defence against drones, up to 2.', by: 'Estimated' },
  { k: 'combat', g: 'skill', name: 'Combat record', short: 'Record', ask: 'What was achieved in recent wars, and at what cost?', how: 'Every nation starts with 3 points. Recent experience adds up to 3. Results add up to 3.5 or take away up to 2. Heavy losses take away up to 2.', by: 'Judged' },
  { k: 'operate', g: 'skill', name: 'Operating skill', short: 'Skill', ask: 'Is the equipment repaired, crewed and fully used?', how: 'Share of equipment that works today, up to 4 points: 30% earns nothing and 80% earns all. Flying hours of a fighter pilot in a year, up to 4: one point for every 50 hours. Repairs without foreign help, up to 2.', by: 'Estimated' },
  { k: 'defend', g: 'skill', name: 'Air defence', short: 'Air def.', ask: 'Can missiles and drones be stopped, and are interceptors left?', how: 'Layers from short range to ballistic missiles, up to 3 points. Batteries for the size of the country, up to 3. Quality, proof in war and remaining interceptors, up to 4.', by: 'Estimated' },
  { k: 'c2', g: 'skill', name: 'Reconnaissance and command', short: 'Recon', ask: 'Are targets found first and passed quickly to those who shoot?', how: 'Military satellites, up to 3.5 points. Access to the picture that stronger allies have, 1. Early-warning aircraft, up to 2. Links between sensors and weapons, up to 3.5.', by: 'Half counted' },
  { k: 'cyber', g: 'skill', name: 'Cyber and electronic warfare', short: 'Cyber', ask: 'Can drones and missiles be jammed, networks attacked and the own ones protected?', how: 'Half comes from a published index of cyber power. The other half is judged: own jamming systems, up to 2 points, practice in war, up to 2, and jamming aircraft, up to 1.', by: 'Half and half' },
  { k: 'remake', g: 'last', name: 'War production', short: 'Industry', ask: 'Can lost weapons and ammunition be replaced during a war?', how: 'Sales of the arms companies, up to 3 points. Artillery shells made in a year, up to 3.5, where 3 million earns all. Weapon types made at home, up to 3.5: armour, artillery, aircraft, ships, missiles and drones.', by: 'Half counted' },
  { k: 'people', g: 'last', name: 'People and money', short: 'People', ask: 'How long can soldiers be supplied and the war be paid for?', how: 'The defence budget gives up to 5 points and the population up to 5, both on a scale where every doubling is worth the same. Conscription and a trained reserve can add points.', by: 'Calculated' },
  { k: 'will', g: 'last', name: 'Will to fight', short: 'Will', ask: 'Would the citizens fight?', how: 'Two points, plus 0.8 for every 10% of citizens who say in surveys that they would fight. Behaviour in recent wars can move the score.', by: 'Calculated' },
  { k: 'supply', g: 'last', name: 'Energy and food', short: 'Supply', ask: 'Could the country keep going if imports stopped?', how: 'Five points for producing all the energy that is used and five for producing all the food. Imports take points away in proportion.', by: 'Calculated' },
  { k: 'unity', g: 'last', name: 'Political unity', short: 'Unity', ask: 'Is the country split into hostile political camps?', how: 'Five points, minus 1.25 for every point on the V-Dem scale of political division. Zero on that scale is the world average.', by: 'Calculated' },
  { k: 'youth', g: 'last', name: 'Military-age trend', short: 'Youth', ask: 'Will there be more or fewer young men in 20 years?', how: 'Boys aged 0 to 4 are compared with men aged 20 to 24. A ratio of 0.35 or less earns almost nothing, and 1.35 or more earns 10.', by: 'Calculated' },
];
export const CK = Object.fromEntries(CRIT.map(c => [c.k, c]));
/** “South Korea’s”, “the United States’” */
export const whose = n => { const s = the(n); return s + (/s$/.test(s) ? '’' : '’s'); };
export const WARHEADS = { RUS: 5420, USA: 5042, CHN: 620, FRA: 370, GBR: 225, IND: 190, PAK: 170, ISR: 90, PRK: 60 };

let D = null;
export async function loadNations() {
  if (D) return D;
  const r = await fetch('data/nations.json'); if (!r.ok) throw new Error('nations.json ' + r.status);
  D = await r.json(); D.top = D.rows.slice(0, 50); D.by = Object.fromEntries(D.rows.map(n => [n.iso, n])); D.geo = { land: new Set(D.land), narrow: new Set(D.narrow), aims: D.aims };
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
