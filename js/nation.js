// The page of one nation: reasons, scores, assets, alliances, match-ups and sources.
import { $, esc, f1, num, sign, pct, ord, flagEl, stars, the, The, CRIT, GROUPS, fact, WARHEADS } from './util.js';

const KIND = { pact: 'Promise to defend', partner: 'Partner, no duty to fight', none: 'No promise' };
const THOUSAND = 1000;
export function nation(root, D, iso) {
  const n = D.by[iso], T = D.top, d = n.gfp - n.rank, a = n.assets, r = n.assetRank, W = D.weights, i = n.rank - 1, prev = T[i - 1], next = T[i + 1], total = D.rows.length;
  const med = k => { const v = T.map(m => m.scores[k]).sort((x, y) => x - y); return (v[24] + v[25]) / 2; };
  const A = [['Active soldiers, all services', num(a.act * THOUSAND), r.act], ['Reservists', a.res ? num(a.res * THOUSAND) : 'None listed', a.res ? r.res : 0], ['Tanks', num(a.tank), a.tank ? r.tank : 0], ['Infantry fighting vehicles', num(a.ifv), a.ifv ? r.ifv : 0], ['Armoured personnel carriers', num(a.apc), a.apc ? r.apc : 0], ['Artillery and rocket launchers', num(a.arty), r.arty], ['Combat aircraft', num(a.cbt), r.cbt], ['Stealth fighters among them', num(a.f5), a.f5 ? r.f5 : 0], ['Aircraft carriers and helicopter carriers', num(a.cap), a.cap ? r.cap : 0], ['Destroyers, frigates and submarines', num(a.major), a.major ? r.major : 0], ['Air defence batteries, estimate', num(a.adn), a.adn ? r.adn : 0], ['Soldiers it could send overseas in two months, estimate', a.lift >= .3 ? num(a.lift * THOUSAND) : 'Almost none', a.lift >= 1 ? r.lift : 0]];
  if (WARHEADS[iso]) A.push(['Nuclear warheads, estimate', num(WARHEADS[iso]), Object.values(WARHEADS).filter(x => x > WARHEADS[iso]).length + 1]);
  const [listed, work, modern, late] = n.funnel, share = late / listed, fl = [['Listed', listed, 'Everything on paper'], ['Working', work, `${Math.round(n.ready * 100)}% is ready today`], ['Counted as modern', modern, 'Older equipment counts for less'], ['Still supplied late in a long war', late, n.made >= 1 ? 'Factories make as much as it fires' : `Factories make ${Math.round(n.made * 100)}% of what it fires`]];
  const res = p => p > .525 ? ['Wins', 'win'] : p < .475 ? ['Loses', 'loss'] : ['Too close', 'tie'];
  root.innerHTML = `
  <div class="backbar"><div class="wrap"><button type="button" class="back" id="back"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Back</button><span>${flagEl(iso)}${esc(n.name)}</span></div></div>
  <div class="nhead"><div class="wrap">
    <div class="nh"><div class="nrank" aria-label="Rank ${n.rank}">${n.rank}</div><div><h1>${flagEl(iso)} ${esc(n.name)} ${stars(n)}</h1>
    <p class="facts">${f1(n.total)} points. GFP places it ${ord(n.gfp)}, so it ${d > 0 ? `gains ${d} ${d > 1 ? 'places' : 'place'}` : d < 0 ? `loses ${-d} ${d < -1 ? 'places' : 'place'}` : 'keeps its place'} here. With other reasonable weights it could rank between ${ord(n.range[0])} and ${ord(n.range[1])}.</p></div></div>
    <p class="why">${esc(n.why)}</p>
    <a class="btn" href="#simulate-${iso.toLowerCase()}-${(D.top.find(m => m.iso !== iso && n.vs.some(v => v[0] === m.iso)) || T[1]).iso.toLowerCase()}">Simulate a war with ${esc(the(n))}</a>
  </div></div>
  <div class="wrap nbody">
    <div class="two"><section class="plus"><h2>What lifts it</h2><ul>${n.up.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section><section class="minus"><h2>What holds it back</h2><ul>${n.down.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section></div>

    <section><h2>The 14 scores</h2><p class="note">Each score runs from 0 to 10. The small mark shows the middle of the top 50. The percentage is the weight in the total.</p>
    ${Object.entries(GROUPS).map(([g, t]) => `<h3>${t}</h3><div class="scores">${CRIT.filter(c => c.g === g).map(c => { const v = n.scores[c.k], m = med(c.k); return `<div class="s"><div class="sh"><b>${c.name}</b><span>${W[c.k]}%</span><strong>${f1(v)}</strong></div><i class="bar"><i style="width:${v * 10}%"></i><u style="left:${m * 10}%"></u></i><p>${esc(fact(n, c.k))}</p></div>`; }).join('')}</div>`).join('')}
    <p class="sum">Weighted scores give ${f1(n.base)} points. The match-ups ${n.adj > 0 ? 'add' : n.adj < 0 ? 'take away' : 'add'} ${f1(Math.abs(n.adj))}. The total is ${f1(n.total)}${Math.abs(n.base + n.adj - n.total) > .05 ? ' after rounding' : ''}.</p>
    <p class="note">Shown but not scored: the safety of its neighbourhood is judged at ${f1(n.context.geo)} out of 10, and the strength of its alliances at ${f1(n.context.ally)} out of 10.</p></section>

    <section><h2>Assets</h2><div class="pair2"><div><table class="plain assets"><thead><tr><th scope="col">Asset</th><th scope="col" class="r">Count</th><th scope="col" class="r">Rank of ${total}</th></tr></thead><tbody>${A.map(([t, v, k]) => `<tr><td>${t}</td><td class="r">${v}</td><td class="r">${k ? ord(k) : '–'}</td></tr>`).join('')}</tbody></table>
    ${n.note ? `<p class="note">${esc(n.note)}</p>` : ''}
    </div><div><h3>From the list to the battlefield</h3><p>Tanks, armoured vehicles and artillery, counted together as modern tanks. ${share >= .4 ? `About ${pct(share)} of the listed strength would still count late in a long war.` : `Only about ${pct(share)} of the listed strength would still count late in a long war.`}</p>
    <div class="funnel">${fl.map(([t, v, s]) => `<div><span>${t}<small>${s}</small></span><i class="bar"><i style="width:${Math.max(1, v / listed * 100)}%"></i></i><b>${num(v)}</b></div>`).join('')}</div>
    <p class="note">This site estimates that its stored ammunition lasts about ${n.stock.toFixed(0)} weeks of heavy fighting.</p></div></div></section>

    <section><h2>Alliances</h2><p class="note">The percentage is this site’s own estimate of the chance that the partner would fight on its side if ${esc(the(n))} were attacked.</p>
    <div class="allies">${n.allies.map(([w, k, t, b, p]) => `<div class="al ${k}"><div class="ah"><b>${esc(w)}</b><span>${KIND[k]}</span></div><p>${esc(t)}</p><p class="beh">${esc(b)}</p><div class="ap"><i class="bar"><i style="width:${p}%"></i></i><b>${p}%</b></div></div>`).join('')}</div></section>

    <section><h2>Match-ups with its neighbours</h2><p>${n.record[0]} wins, ${n.record[1]} too close to call and ${n.record[2]} losses across five battlefields each. Against all 49 others it comes ${ord(n.league[0])}, with ${n.league[2]} wins, ${n.league[3]} too close to call and ${n.league[4]} losses.</p>
    <div class="vs">${n.vs.map(([k, p]) => { const m = D.by[k], [t, c] = res(p), inTop = m.rank <= 50, body = `<span class="vn">${flagEl(k)}${esc(m.name)}</span><i class="bar2"><i style="width:${p * 100}%"></i></i><b class="${c}">${t}</b>`; return inTop ? `<a href="#simulate-${iso.toLowerCase()}-${k.toLowerCase()}" aria-label="${t} against ${esc(m.name)}. Open the simulation.">${body}</a>` : `<div>${body}</div>`; }).join('')}</div>
    <p class="note">The bar is the average result over five battlefields. Past the middle, ${esc(the(n))} wins more than it loses. Tap a row to play that war.</p></section>

    <section><h2>Key sources</h2>${n.src.length ? `<h3>About ${esc(the(n))}</h3><ul class="srcs">${n.src.map(([t, u]) => `<li><a href="${esc(u)}">${esc(t)}</a></li>`).join('')}</ul>` : ''}
    <h3>Counts and surveys</h3><ul class="srcs small"><li><a href="https://en.wikipedia.org/wiki/List_of_countries_by_number_of_military_and_paramilitary_personnel">Soldiers and reservists, from the IISS</a></li><li><a href="https://www.globalmilitary.net/armies/">Tanks, vehicles and artillery</a></li><li><a href="https://www.globalmilitary.net/air_forces/">Combat aircraft</a></li><li><a href="https://www.globalmilitary.net/navies/">Warships and submarines</a></li><li><a href="https://www.sipri.org/sites/default/files/2026-04/2604_milex_2025.pdf">Defence budget, SIPRI</a></li><li><a href="https://ourworldindata.org/grapher/political-polarization-score">Political division, V-Dem</a></li><li><a href="https://data.worldbank.org/indicator/EG.IMP.CONS.ZS">Energy imports, World Bank</a></li></ul>
    <p class="note">${n.src.length ? 'Treaty names, dates and general statements without a link here come from general knowledge and were not checked one by one.' : 'No report about this nation alone was used. The text rests on the counts below and on general knowledge that was not checked one by one.'} The full list of sources is under <a href="#method">How the ranking works</a>.</p></section>

    <nav class="pn" aria-label="Other nations">${prev ? `<a href="#nation-${prev.iso.toLowerCase()}"><small>${ord(prev.rank)}</small>${flagEl(prev.iso)} ${esc(prev.name)}</a>` : '<span></span>'}${next ? `<a class="r" href="#nation-${next.iso.toLowerCase()}"><small>${ord(next.rank)}</small>${flagEl(next.iso)} ${esc(next.name)}</a>` : ''}</nav>
  </div>`;
  document.title = `${n.name} | Military Power 50`;
}
