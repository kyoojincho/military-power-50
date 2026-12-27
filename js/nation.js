// The page of one nation. Every section opens and closes on its own, and its title already gives the main numbers.
import { $, $$, esc, f1, num, pct, ord, flagEl, stars, the, The, whose, CRIT, GROUPS, WARHEADS } from './util.js';
import { parts } from './reasons.js';
import { sanctions, need } from './economy.js';

const KIND = { pact: 'Promise to defend', partner: 'Partner, no duty to fight', none: 'No promise' }, K = 1000;
const open = new Set(['why']);                                                 // sections stay open or closed while the reader moves from nation to nation
const ICON = {
  why: '<path d="M4 20h16M7 20V9M12 20V4M17 20v-7"/>', scores: '<path d="M4 6h10M4 12h16M4 18h7"/>', arms: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>', trade: '<path d="M3 16l2 4h14l2-4zM12 13V4M12 4l5 6h-5"/>',
  allies: '<path d="M8 11a3 3 0 100-6 3 3 0 000 6zM16 11a3 3 0 100-6 3 3 0 000 6zM3 19c.5-3 2.500-5 5-5s4 1.500 4 1.500S13.500 14 16 14s4.500 2 5 5"/>', vs: '<path d="M4 4l16 16M20 4L4 20"/>', src: '<path d="M6 3h9l4 4v14H6zM9 12h6M9 16h6"/>',
};
const sec = (id, title, line, body) => `<details class="sec" data-sec="${id}"${open.has(id) ? ' open' : ''}><summary><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[id]}</svg><span class="st"><b>${title}</b><small>${line}</small></span></summary><div class="sb">${body}</div></details>`;
const many = (x, one, more = one + 's') => `${num(x)} ${x === 1 ? one : more}`;

export function nation(root, D, iso) {
  const n = D.by[iso], T = D.top, d = n.gfp - n.rank, a = n.assets, r = n.assetRank, W = D.weights, i = n.rank - 1, prev = T[i - 1], next = T[i + 1], total = D.rows.length, name = esc(the(n)), Name = esc(The(n)), of = esc(whose(n));
  const sorted = Object.fromEntries(CRIT.map(c => [c.k, T.map(m => m.scores[c.k]).sort((x, y) => y - x)])), med = k => (sorted[k][24] + sorted[k][25]) / 2, place = k => sorted[k].indexOf(n.scores[k]) + 1, best = k => T.reduce((m, q) => (q.scores[k] > m.scores[k] ? q : m));
  const byPlace = [...CRIT].sort((x, y) => place(x.k) - place(y.k) || W[y.k] - W[x.k]), up = byPlace[0], down = byPlace.at(-1);

  // ---------- strengths and weaknesses ----------
  const why = `<div class="two"><div class="plus"><h3>What helps ${name}</h3><ul>${n.up.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div><div class="minus"><h3>What holds ${name} back</h3><ul>${n.down.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div></div>`;

  // ---------- the 14 scores ----------
  const one = c => { const v = n.scores[c.k], m = med(c.k), o = parts(n, c.k), note = n.notes?.[c.k], b = best(c.k);
    return `<details class="sc1"><summary><span class="sn">${c.name}</span><i class="bar" aria-hidden="true"><i style="width:${v * 10}%"></i><u style="left:${m * 10}%"></u></i><strong>${f1(v)}</strong></summary><div class="wy">
      <h5>Why ${f1(v)}?</h5><p>${c.ask}</p>
      <table class="parts"><thead><tr><th scope="col">Part</th><th scope="col">${esc(n.name)}</th><th scope="col" class="r">Points</th></tr></thead><tbody>${o.map(p => `<tr><td>${esc(p.what)}</td><td>${esc(p.value)}${p.value ? `<small>${p.kind}</small>` : ''}</td><td class="r"><b>${p.pts < 0 ? '−' : ''}${f1(Math.abs(p.show))}</b>${p.of ? `<small>of ${f1(p.of).replace('.0', '')}</small>` : ''}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="2">Score</td><td class="r"><b>${f1(v)}</b></td></tr></tfoot></table>
      ${note ? `<p class="fact">${esc(note[0])}${note[1] ? ` <a href="${esc(note[1])}">Source</a>` : ''}</p>` : ''}
      <p class="rel">${place(c.k) === 1 ? `The best score in the top 50.` : `${ord(place(c.k))} of 50. The middle of the top 50 is ${f1(m)}, and the best is ${esc(the(b))} with ${f1(b.scores[c.k])}.`} With a weight of ${W[c.k]}%, this score adds ${f1(v * W[c.k] / 10)} points to the total.</p></div></details>`; };
  const scores = `<p class="note">Each score runs from 0 to 10. The small mark on each bar shows the middle of the top 50. Tap a score to see how it adds up.</p>
    ${Object.entries(GROUPS).map(([g, t]) => { const cs = CRIT.filter(c => c.g === g), w = cs.reduce((s, c) => s + W[c.k], 0), p = cs.reduce((s, c) => s + n.scores[c.k] * W[c.k] / 10, 0); return `<div class="grp"><h3>${t}<span>${f1(p)} of ${w} points</span></h3>${cs.map(one).join('')}</div>`; }).join('')}
    <table class="parts add"><tbody><tr><td>Weighted scores</td><td class="r"><b>${f1(n.base)}</b></td></tr><tr><td>Results of the simulated match-ups</td><td class="r"><b>${n.adj > 0 ? '+' : n.adj < 0 ? '−' : ''}${f1(Math.abs(n.adj))}</b></td></tr></tbody><tfoot><tr><td>Total${Math.abs(n.base + n.adj - n.total) > .05 ? ' after rounding' : ''}</td><td class="r"><b>${f1(n.total)}</b></td></tr></tfoot></table>`;

  // ---------- weapons and soldiers ----------
  const A = [['Active soldiers, all services', num(a.act * K), r.act], ['Reservists', a.res ? num(a.res * K) : 'None listed', a.res ? r.res : 0], ['Tanks', num(a.tank), a.tank ? r.tank : 0], ['Infantry fighting vehicles', num(a.ifv), a.ifv ? r.ifv : 0], ['Armoured personnel carriers', num(a.apc), a.apc ? r.apc : 0], ['Artillery and rocket launchers', num(a.arty), r.arty], ['Combat aircraft', num(a.cbt), r.cbt], ['Stealth fighters among them', num(a.f5), a.f5 ? r.f5 : 0], ['Aircraft carriers and helicopter carriers', num(a.cap), a.cap ? r.cap : 0], ['Destroyers, frigates and submarines', num(a.major), a.major ? r.major : 0], ['Air defence batteries, estimate', num(a.adn), a.adn ? r.adn : 0], ['Soldiers who could be sent overseas in two months, estimate', a.lift >= .3 ? num(a.lift * K) : 'Almost none', a.lift >= 1 ? r.lift : 0]];
  if (WARHEADS[iso]) A.push(['Nuclear warheads, estimate', num(WARHEADS[iso]), Object.values(WARHEADS).filter(x => x > WARHEADS[iso]).length + 1]);
  const [listed, work, modern, late] = n.funnel, share = late / listed, fl = [['Listed', listed, 'Everything on paper'], ['Working', work, `${Math.round(n.ready * 100)}% is ready today`], ['Counted as modern', modern, 'Older equipment counts for less'], ['Still supplied late in a long war', late, n.made >= 1 ? 'Factories make as much as is fired' : `Factories make ${Math.round(n.made * 100)}% of what is fired`]];
  const arms = `<h3>Counts</h3><table class="plain assets"><thead><tr><th scope="col">Asset</th><th scope="col" class="r">Count</th><th scope="col" class="r">Rank of ${total}</th></tr></thead><tbody>${A.map(([t, v, k]) => `<tr><td>${t}</td><td class="r">${v}</td><td class="r">${k ? ord(k) : '–'}</td></tr>`).join('')}</tbody></table>${n.note ? `<p class="note">${esc(n.note)}</p>` : ''}
    <h3>From the list to the battlefield</h3><p>Tanks, armoured vehicles and artillery, counted together as modern tanks. ${share >= .4 ? 'About' : 'Only about'} ${pct(share)} of the listed strength would still count late in a long war.</p>
    <div class="funnel">${fl.map(([t, v, s]) => `<div><span>${t}<small>${s}</small></span><i class="bar"><i style="width:${Math.max(1, v / listed * 100)}%"></i></i><b>${num(v)}</b></div>`).join('')}</div><p class="note">This site estimates that the stored ammunition lasts about ${many(Math.round(n.stock), 'week')} of heavy fighting.</p>`;

  // ---------- trade, blockade and sanctions ----------
  const e = n.econ, victim = iso === 'UKR' ? D.by.RUS : D.by.UKR, east = iso === 'CHN' ? D.by.IND : D.by.CHN, s1 = sanctions(n, victim, 1), hit = need(n), en = n.energy, fo = n.food, mix = [['The United States and its allies', e.mix[0]], ['China', e.mix[1]], ['Russia', e.mix[2]], ['Other nations', e.mix[3]]].filter(q => q[1] >= .005);
  const lean = hit > .55 ? ['very high', 'A long blockade would be a deadly danger.'] : hit > .4 ? ['high', 'A blockade would hurt within a few months.'] : hit > .22 ? ['moderate', 'A blockade would slow the war effort.'] : ['low', 'A blockade alone would change little.'];
  const trade = `<p>${Name} ${hit > .4 ? 'depends heavily on foreign trade' : hit > .22 ? 'depends on foreign trade to a degree' : 'could do without most foreign trade'} in a war. ${lean[1]}</p>
    <table class="plain"><tbody>
    <tr><td>Goods trade, compared with the size of the economy</td><td class="r">${Math.round(e.trade)}%</td></tr>
    <tr><td>Share of trade that a fleet off the coast could stop, estimate</td><td class="r">${e.sea ? pct(e.sea) : 'None'}</td></tr>
    <tr><td>Energy</td><td class="r">${en > 1 ? `${Math.min(100, Math.round(en))}% imported` : 'Own production is enough'}</td></tr>
    <tr><td>Food</td><td class="r">${fo == null ? 'Known to be short' : fo < -1 ? `Net imports equal ${Math.round(-fo)}% of supply` : 'Own production is enough'}</td></tr>
    <tr><td>Trade that sanctions would stop after an unprovoked attack on a partner of the West, estimate</td><td class="r">${pct(s1.lost)}</td></tr></tbody></table>
    <h3>Who ${name} trades with</h3><div class="mix4" aria-hidden="true">${mix.map(([, v], j) => `<i class="m${j}" style="flex-grow:${v}"></i>`).join('')}</div><ul class="mixl">${mix.map(([t, v], j) => `<li><i class="m${j}"></i>${t} <b>${pct(v)}</b></li>`).join('')}</ul>
    <p class="note">${e.out ? `${Name} is already under broad Western sanctions. New ones would change less, because much of that trade has already stopped. ` : ''}Trade figures are for 2025, from the World Bank. The shares by partner and by sea are this site’s own estimates. The simulated wars use the same numbers.</p>`;

  // ---------- allies, match-ups, sources ----------
  const strong = [...n.allies].sort((x, y) => y[4] - x[4])[0], pacts = n.allies.filter(q => q[1] === 'pact').length;
  const allies = `<p class="note">The percentage is this site’s own estimate of the chance that the partner would fight alongside ${name} if ${name} were attacked. For context, the safety of the neighbourhood is judged at ${f1(n.context.geo)} out of 10 and the strength of the alliances at ${f1(n.context.ally)}. Neither number is part of the score.</p>
    <div class="allies">${n.allies.map(([w, k, t, b, p]) => `<div class="al ${k}"><div class="ah"><b>${esc(w)}</b><span>${KIND[k]}</span></div><p>${esc(t)}</p><p class="beh">${esc(b)}</p><div class="ap"><i class="bar"><i style="width:${p}%"></i></i><b>${p}%</b></div></div>`).join('')}</div>`;
  const res = p => p > .525 ? ['Wins', 'win'] : p < .475 ? ['Loses', 'loss'] : ['Too close', 'tie'];
  const vs = `<p>${Name} fights the five nations above and the five below on five battlefields each: ${many(n.record[0], 'win')}, ${n.record[1]} too close to call and ${many(n.record[2], 'loss', 'losses')}. Against all 49 others ${name} comes ${ord(n.league[0])}, with ${many(n.league[2], 'win')}, ${n.league[3]} too close to call and ${many(n.league[4], 'loss', 'losses')}.</p>
    <div class="vs">${n.vs.map(([k, p]) => { const m = D.by[k], [t, c] = res(p), inTop = m.rank <= 50, body = `<span class="vn">${flagEl(k)}${esc(m.name)}</span><i class="bar2"><i style="width:${p * 100}%"></i></i><b class="${c}">${t}</b>`; return inTop ? `<a href="#simulate-${iso.toLowerCase()}-${k.toLowerCase()}" aria-label="${t} against ${esc(m.name)}. Open the simulation.">${body}</a>` : `<div>${body}</div>`; }).join('')}</div>
    <p class="note">The bar is the average result over five battlefields. Past the middle, ${name} wins more often than not. Tap a row to play that war.</p>`;
  const src = `${n.src.length ? `<h3>About ${name}</h3><ul class="srcs">${n.src.map(([t, u]) => `<li><a href="${esc(u)}">${esc(t)}</a></li>`).join('')}</ul>` : ''}
    <h3>Counts and surveys</h3><ul class="srcs small"><li><a href="https://en.wikipedia.org/wiki/List_of_countries_by_number_of_military_and_paramilitary_personnel">Soldiers and reservists, from the IISS</a></li><li><a href="https://www.globalmilitary.net/armies/">Tanks, vehicles and artillery</a></li><li><a href="https://www.globalmilitary.net/air_forces/">Combat aircraft</a></li><li><a href="https://www.globalmilitary.net/navies/">Warships and submarines</a></li><li><a href="https://www.sipri.org/sites/default/files/2026-04/2604_milex_2025.pdf">Defence budget, SIPRI</a></li><li><a href="https://www.sipri.org/node/8071">Sales of arms companies, SIPRI</a></li><li><a href="https://www.globalmilitary.net/news/only-20-air-forces-fly-airborne-early-warning-china-fields-more-than-usaf/">Early-warning aircraft</a></li><li><a href="https://ourworldindata.org/grapher/political-polarization-score">Political division, V-Dem</a></li><li><a href="https://data.worldbank.org/indicator/EG.IMP.CONS.ZS">Energy imports, World Bank</a></li><li><a href="https://statisticsoftheworld.com/series/WB.L.WDI.TG.VAL.TOTL.GD.ZS.A">Goods trade, World Bank</a></li></ul>
    <p class="note">Parts marked “published” come from these lists. Parts marked “estimate” are this site’s own numbers from public reports, and parts marked “judged” are opinions on a fixed scale. ${n.src.length ? 'Treaty names, dates and general statements without a link come from general knowledge and were not checked one by one.' : `No report about ${name} alone was used, so the text rests on these counts and on general knowledge that was not checked one by one.`} The full list of sources is under <a href="#method">How the ranking works</a>.</p>`;

  root.innerHTML = `
  <div class="backbar"><div class="wrap"><button type="button" class="back" id="back"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Back</button><span>${flagEl(iso)}${esc(n.name)}</span></div></div>
  <div class="nhead"><div class="wrap">
    <div class="nh"><div class="nrank" aria-label="Rank ${n.rank}">${n.rank}</div><div><h1>${flagEl(iso)} ${esc(n.name)} ${stars(n)}</h1>
    <p class="facts"><b>${f1(n.total)} points.</b> Global Firepower places ${name} ${ord(n.gfp)}, ${d > 0 ? `${many(d, 'place')} lower` : d < 0 ? `${many(-d, 'place')} higher` : 'the same place'}. With other reasonable weights the rank could lie between ${ord(n.range[0])} and ${ord(n.range[1])}.</p></div></div>
    <p class="why">${esc(n.why)}</p>
    <a class="btn" href="#simulate-${iso.toLowerCase()}-${(T.find(m => m.iso !== iso && n.vs.some(v => v[0] === m.iso)) || T[1]).iso.toLowerCase()}">Simulate a war with ${name}</a>
  </div></div>
  <div class="wrap nbody">
    <div class="secbar"><h2>${of} profile</h2><button type="button" id="all"></button></div>
    ${sec('why', 'Strengths and weaknesses', 'Three points that help and three that hurt', why)}
    ${sec('scores', 'The 14 scores and the reasons', `Best: ${up.name.toLowerCase()}, ${ord(place(up.k))} of 50. Lowest: ${down.name.toLowerCase()}, ${ord(place(down.k))}`, scores)}
    ${sec('arms', 'Soldiers and weapons', `${num(a.act * K)} active soldiers, ${many(a.tank, 'tank')}, ${many(a.cbt, 'combat aircraft', 'combat aircraft')}`, arms)}
    ${sec('trade', 'Trade, blockade and sanctions', `Dependence on foreign trade in a war: ${lean[0]}`, trade)}
    ${sec('allies', 'Allies', `${pacts ? many(pacts, 'promise') + ' to defend' : 'No promise to defend'}. Most likely to help: ${esc(strong[0].split(',')[0])}, ${strong[4]}%`, allies)}
    ${sec('vs', 'Match-ups with the nations ranked nearby', `${many(n.record[0], 'win')}, ${n.record[1]} too close, ${many(n.record[2], 'loss', 'losses')}`, vs)}
    ${sec('src', 'Sources', `${n.src.length + 10} links`, src)}
    <nav class="pn" aria-label="Other nations">${prev ? `<a href="#nation-${prev.iso.toLowerCase()}"><small>${ord(prev.rank)}</small>${flagEl(prev.iso)} ${esc(prev.name)}</a>` : '<span></span>'}${next ? `<a class="r" href="#nation-${next.iso.toLowerCase()}"><small>${ord(next.rank)}</small>${flagEl(next.iso)} ${esc(next.name)}</a>` : ''}</nav>
  </div>`;
  const all = $('#all', root), list = $$('.sec', root), label = () => { all.textContent = list.every(q => q.open) ? 'Close all' : 'Open all'; };
  for (const q of list) q.addEventListener('toggle', () => { q.open ? open.add(q.dataset.sec) : open.delete(q.dataset.sec); label(); });
  all.addEventListener('click', () => { const to = !list.every(q => q.open); for (const q of list) q.open = to; }); label();
  document.title = `${n.name} | Military Power 50`;
}
