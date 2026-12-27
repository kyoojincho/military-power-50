// Why a score is what it is. Every score is the sum of a few parts, and each part turns one measured value or one stated judgement into points.
// The ranking (model/score.mjs) and the nation pages use the same functions, so the page always shows the real calculation.
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const nf = new Intl.NumberFormat('en-CA'), num = x => nf.format(Math.round(x)), one = x => (Math.round(x * 10 + 1e-9) / 10).toFixed(1).replace('.0', '');
const big = x => x >= 1e6 ? `${one(x / 1e6)} million` : num(x);
/** Points on a scale where every tenfold increase is worth the same: `lo` earns nothing and `hi` earns all points. */
const scale = (x, lo, hi, pts) => (x <= lo ? 0 : Math.min(pts, pts * Math.log(x / lo) / Math.log(hi / lo)));
const say = (map, v) => map[Object.keys(map).map(Number).sort((a, b) => b - a).find(k => v >= k)];

export const SAY = {
  use: { 0: 'None', .5: 'Trials and small operations', 1: 'Now and then', 1.5: 'Regular, in small numbers', 2: 'Regular, in many attacks', 2.5: 'Central to a recent war', 3: 'Every day along a whole front' },
  anti: { 0: 'Almost none', .5: 'First systems', 1: 'Modern systems in service', 1.5: 'Several modern layers', 2: 'Many layers, proven in war' },
  proof: { 0: 'Never used in war', .5: 'Tested, or used once', 1: 'Used in several attacks', 1.5: 'Used on a large scale' },
  exp: { 0: 'No war in the last ten years', .5: 'Small missions', 1: 'Limited fighting', 1.5: 'A short war or long operations', 2: 'Years of fighting', 2.5: 'Large battles', 3: 'A large war' },
  res: { '-2': 'Failed', '-1.5': 'Mostly failed', '-1': 'Poor', 0: 'No clear result', .5: 'Small gains', 1: 'Partial success', 1.5: 'Success against a larger enemy', 2: 'Won', 2.5: 'Clear success', 3.5: 'Held off a much larger enemy' },
  cost: { 0: 'Bearable', .5: 'High', 1: 'Heavy', 1.5: 'Very heavy', 2: 'Out of proportion to the result' },
  alone: { 0: 'Foreign crews keep them running', .5: 'With many foreign specialists', 1: 'Mostly, with foreign parts', 1.5: 'Nearly all of them', 2: 'All of them, and can upgrade them' },
  air: { 0: 'Old or out of use', .5: 'Weak and never tested', 1: 'Partly modern, never tested', 1.5: 'Modern, little tested', 2: 'Good, with limits', 2.5: 'Strong', 3: 'Proven on a large scale', 4: 'Proven and fully stocked' },
  ally: { 0: 'No', .5: 'In part', 1: 'Yes' },
  links: { 0: 'None', .5: 'Radio and telephone', 1: 'Basic', 1.5: 'Some shared networks', 2: 'Good within each service', 2.5: 'Good across services', 3: 'Fast across land, air and sea', 3.5: 'Fast, and proven in war' },
  jam: { 0: 'None', .5: 'Very few', 1: 'A few, imported', 1.5: 'Some, partly home-made', 2: 'Several home-made systems', 3: 'A wide home-made range', 4: 'A full range, among the best' },
  practice: { 0: 'None', .5: 'Exercises only', 1: 'Limited use', 2: 'Regular use in conflicts', 3: 'Used in a large war', 4: 'Daily use in a large war' },
  planes: { 0: 'None', .5: 'Equipment on fighter jets', 1: 'A few', 1.5: 'Several', 2: 'A fleet' },
};
const P = (what, value, pts, of, kind) => ({ what, value, pts, of, kind }), EST = 'estimate', JUD = 'judged', CNT = 'published', CALC = 'calculated';
const SAT = new Set('USA CHN RUS FRA ISR ITA IND DEU GBR ESP'.split(' ')), EYES = new Set('USA CHN JPN PAK RUS SAU EGY THA AUS TWN ARE KOR TUR IND CHL FRA GRC POL GBR SWE'.split(' ')), SIPRI = new Set('USA CHN GBR RUS ISR ITA JPN KOR TUR IND SWE CZE ARE POL NOR TWN SGP CAN FIN'.split(' '));
const money = b => (b > 1 ? Math.max(0, 10 * Math.log(b) / Math.log(954)) : 0), heads = p => Math.min(10, 10 * Math.log(p) / Math.log(1450));

/** The jamming half of the cyber score, 0 to 10. */
export const jamming = n => n.ev.jam.reduce((a, b) => a + b, 0);
export const PARTS = {
  mass: n => [['On land', .5], ['In the air', .3], ['At sea', .2]].map(([t, w], i) => P(t, `${n.rel[i] > .995 ? 'The strongest force in this count' : `${n.rel[i] < .01 ? 'Less than 1' : Math.round(n.rel[i] * 100)}% of the strongest force`}`, n.sub[i] * w, 10 * w, CALC)),
  strike(n) { const [stock, proof] = n.ev.strike, r = n.assets.rng; return [P('Reach of its longest weapon', `${num(r)} km`, scale(r, 100, 10000, 4), 4, EST), P('Weapons that reach beyond 250 km', stock ? `About ${num(stock)}` : 'None', scale(stock, 10, 20000, 4.5), 4.5, EST), P('Use in war', say(SAY.proof, proof), proof, 1.5, JUD)]; },
  drone(n) { const [made, use, anti] = n.ev.drones; return [P('Attack drones made in a year', made > 300 ? `About ${big(made)}` : 'Almost none', scale(made, 300, 1e7, 5), 5, EST), P('Use in war', say(SAY.use, use), use, 3, JUD), P('Defence against drones', say(SAY.anti, anti), anti, 2, JUD)]; },
  combat(n) { const [e, r, c] = n.ev.combat; return [P('Starting value for every nation', 'Trained, but not tested', 3, 3, JUD), P('Recent experience', say(SAY.exp, e), e, 3, JUD), ...(e || r ? [P('Result', say(SAY.res, r), r, 3.5, JUD), P('Cost', say(SAY.cost, c), -c, 0, JUD)] : [])]; },
  operate(n) { const [ready, hours, alone] = n.ev.skill; return [P('Equipment that works today', `About ${ready}%`, clamp((ready - 30) / 12.5, 0, 4), 4, EST), P('Flying hours of a fighter pilot in a year', `About ${hours}`, Math.min(4, hours / 50), 4, EST), P('Can maintain its weapons alone', say(SAY.alone, alone), alone, 2, JUD)]; },
  defend(n) { const [layers, proof] = n.ev.air, b = n.assets.adn, d = b / n.model.area * 100; return [P('Layers: short, medium and long range, ballistic missiles', `${layers} of 4`, layers * .75, 3, EST), P('Batteries for every 100,000 square kilometres', b ? `${d >= 10 ? num(d) : one(d)}, from about ${num(b)} in total` : 'None', Math.min(3, 1.5 * Math.log10(1 + d)), 3, EST), P('Quality, proof in war and interceptors left', say(SAY.air, proof), proof, 4, JUD)]; },
  c2(n) { const [sat, ally, eyes, links] = n.ev.recon; return [P('Military satellites', sat ? num(sat) : 'None', 3.5 * Math.min(1, Math.log(1 + sat) / Math.log(248)), 3.5, SAT.has(n.iso) ? CNT : EST), P('Sees what stronger allies see', say(SAY.ally, ally), ally, 1, JUD), P('Early-warning aircraft', eyes ? num(eyes) : 'None', 2 * Math.min(1, Math.log(1 + eyes) / Math.log(99)), 2, EYES.has(n.iso) || !eyes ? CNT : EST), P('Links between sensors and weapons', say(SAY.links, links), links, 3.5, JUD)]; },
  cyber(n) { const e = n.est, cy = n.cyberRank ? 10 - (n.cyberRank - 1) * 5.5 / 29 : e.cyber ?? { 1: 4, 2: 3.5, 3: 2.5, 4: 1.5, 5: 1 }[n.cyberTier], [own, use, air] = n.ev.jam; return [P(n.cyberRank ? 'Place in the cyber power index' : 'Cyber security', n.cyberRank ? `${n.cyberRank} of 30` : n.cyberTier ? `Not in the index. Tier ${n.cyberTier} of 5 for security commitments` : 'Not covered by an index', cy / 2, 5, n.cyberRank ? CNT : EST), P('Own jamming systems', say(SAY.jam, own), own / 2, 2, JUD), P('Practice in war', say(SAY.practice, use), use / 2, 2, JUD), P('Jamming aircraft', say(SAY.planes, air), air / 2, 1, JUD)]; },
  remake(n) { const [rev, shells, kinds] = n.ev.industry; return [P('Sales of its arms companies in a year', rev >= .1 ? `${rev >= 10 ? Math.round(rev) : one(rev)} billion US dollars` : 'Almost none', 3 * Math.min(1, Math.log(1 + 2 * rev) / Math.log(201)), 3, SIPRI.has(n.iso) ? CNT : EST), P('Artillery shells made in a year', shells >= 5000 ? `About ${big(shells)}` : 'Almost none', scale(shells, 5000, 3e6, 3.5), 3.5, EST), P('Weapon types made at home', `${one(kinds)} of 6`, kinds / 6 * 3.5, 3.5, EST)]; },
  people(n) { const b = n.budget, p = n.pop, m = n.mobAdj || 0, x = .5 * Math.min(10, heads(p) + m) - .5 * heads(p), o = [P('Defence budget', `${b >= 100 ? num(b) : one(b)} billion US dollars`, .5 * money(b), 5, CNT), P('Population', `${p >= 20 ? num(p) : one(p)} million`, .5 * heads(p), 5, CNT)]; if (Math.abs(x) >= .05) o.push(P(x > 0 ? 'Conscription and a trained reserve' : 'Too few soldiers trained', x > 0 ? 'Raises the score' : 'Lowers the score', x, 0, JUD)); if (n.peopleAdj) o.push(P(n.peopleAdj > 0 ? 'Special strength' : 'Special weakness', '', n.peopleAdj, 0, JUD)); return o; },
  will(n) { const w = n.will, o = [P('Starting value for every nation', '', 2, 2, CALC), P('Citizens who say they would fight', `${w.pct}%`, .08 * w.pct, 8, /^G/.test(w.src) ? CNT : EST)]; if (w.adj) o.push(P('Behaviour in recent wars', w.adj > 0 ? 'Fought harder than surveys suggest' : 'Fought less than surveys suggest', w.adj, 0, JUD)); return o; },
  supply(n) { const e = n.est, en = n.energy ?? e.energy, fo = n.food ?? e.food; return [P('Energy', en > 1 ? `${Math.min(100, Math.round(en))}% imported` : 'Produces all it uses', 5 * clamp(1 - en / 100, 0, 1), 5, n.energy == null || e.energy !== undefined ? EST : CNT), P('Food', e.foodScore !== undefined ? 'Known to be short' : fo < -1 ? `Net imports equal ${Math.round(-fo)}% of supply` : 'Produces all it needs', e.foodScore ?? 5 * clamp(1 + fo / 100, 0, 1), 5, n.food == null || e.food !== undefined ? EST : CNT)]; },
  unity(n) { const p = n.polar ?? n.est.polar; return [P('Middle of the scale', 'World average', 5, 5, CALC), P('Division into hostile political camps', `${p > 0 ? one2(p) + ' above' : one2(-p) + ' below'} the world average`, -1.25 * p, 5, n.est.polar !== undefined ? EST : CNT)]; },
  youth(n) { const r = n.youth?.length ? n.youth[0] / n.youth[1] : n.youth, q = n.youthRatio ?? r; return [P('Boys aged 0 to 4 for every 100 men aged 20 to 24', `${Math.round(q * 100)}`, 10 * (q - .35), 10, n.est.youthRatio !== undefined ? EST : CNT)]; },
};
const one2 = x => x.toFixed(2);
const LIMIT = { will: [0, 10], people: [0, 10], youth: [.5, 10], unity: [.5, 9.5], strike: [.5, 10] };
const r1 = x => Math.round(x * 10 + 1e-9) / 10;
/** The score itself: the sum of its parts, rounded to one decimal and kept between 0 and 10. */
export function value(n, k) { const s = PARTS[k](n).reduce((a, p) => a + p.pts, 0), [lo, hi] = LIMIT[k] || [0, 10]; return r1(clamp(s, lo, hi)); }
/** The parts with points rounded so that they add up to the score on the page. */
export function parts(n, k) {
  const o = PARTS[k](n).map(p => ({ ...p, show: r1(p.pts) })), v = value(n, k), sum = o.reduce((a, p) => a + p.pts, 0), out = Math.abs(sum - v) > .06; let d = Math.round((v - o.reduce((a, p) => a + p.show, 0)) * 10);
  if (out) { o.push({ what: sum > v ? 'No score goes above the top of the scale' : 'Lowest score on this scale', value: '', pts: v - sum, show: r1(v - sum), of: 0, kind: CALC }); d = Math.round((v - o.reduce((a, p) => a + p.show, 0)) * 10); }
  const byGap = o.map((p, i) => [p.pts - p.show, i]).sort((a, b) => d > 0 ? b[0] - a[0] : a[0] - b[0]); for (let i = 0; i < Math.abs(d) && i < byGap.length; i++) o[byGap[i][1]].show = r1(o[byGap[i][1]].show + Math.sign(d) * .1);
  return o;
}
