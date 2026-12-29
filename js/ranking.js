// View 1: the ranking and the explanation of the scores.
import { $, $$, esc, f1, ord, flagEl, stars, the, The, list, CRIT, CK, GROUPS } from './util.js';
import { checks } from './how.js';

const diff = n => n.gfp - n.rank;
const chip = d => `<span class="diff ${d > 0 ? 'up' : d < 0 ? 'down' : 'same'}">${d > 0 ? '▲' : d < 0 ? '▼' : ''}${d ? Math.abs(d) : 'same'}</span>`;
const heat = v => `style="--h:${Math.round(Math.min(100, Math.max(0, (v - 1) * 11.5)))}%"${v >= 7.2 ? ' class="hot"' : ''}`;
let state = { q: '', region: '', sort: 'rank', mode: 'list', help: true };
const SORTS = { rank: ['Score', n => -n.rank], gain: ['Gain against GFP', diff], league: ['Simulated league', n => -n.league[0]] };

export async function ranking(root, D) {
  const regions = [...new Set(D.top.map(n => n.region))].sort();
  root.innerHTML = `
  <div class="hero"><div class="wrap"><h1>Paper strength does not win wars</h1>
    <p class="lead">The 50 strongest militaries, ranked by what works today, what is proven in war, and how long each one could keep fighting.</p></div></div>
  <div class="wrap">
    <ul class="how">
      <li><b>vs GFP</b> shows the places gained <span class="diff up">▲</span> or lost <span class="diff down">▼</span> against Global Firepower, the best-known military ranking on the internet.</li>
      <li><b>${stars({ star: 2 })}</b> marks a large nuclear arsenal with worldwide reach, and <b>${stars({ star: 1 })}</b> a small or regional one. Nuclear weapons do not count in the score.</li>
      <li><b>W–D–L</b> counts wins, draws and losses in simulated wars against the five nations above and the five below. They last up to five years, and every nation fights alone.</li>
      <li><b>Help from allies</b> counts in the score as it is today: weapons, money and shared intelligence, but never allied soldiers. ${helped(D)}</li>
    </ul>
    <div class="tools" role="search">
      <label class="f"><span>Find a nation</span><input id="q" type="search" autocomplete="off" placeholder="Name"></label>
      <label class="f"><span>Region</span><select id="region"><option value="">All regions</option>${regions.map(r => `<option>${esc(r)}</option>`).join('')}</select></label>
      <label class="f"><span>Order by</span><select id="sort">${Object.entries(SORTS).map(([k, [t]]) => `<option value="${k}">${t}</option>`).join('')}<optgroup label="One score">${CRIT.map(c => `<option value="${c.k}">${c.name}</option>`).join('')}</optgroup></select></label>
      <div class="f"><span id="t1">Help from allies</span><div class="seg" role="group" aria-labelledby="t1"><button type="button" data-help="1" aria-pressed="true">Counted</button><button type="button" data-help="" aria-pressed="false">Left out</button></div></div>
      <div class="f"><span id="t2">Detail</span><div class="seg" role="group" aria-labelledby="t2"><button type="button" data-mode="list" aria-pressed="true">Summary</button><button type="button" data-mode="all" aria-pressed="false">All 14 scores</button></div></div>
    </div>
    <div id="table"></div>
  </div>
  <div id="method" class="method"></div>`;
  const draw = () => { $('#table', root).innerHTML = table(D); const a = $('.heads', root), b = $('.scroll', root); if (a) b.addEventListener('scroll', () => { a.scrollLeft = b.scrollLeft; }, { passive: true }); };
  $('#q', root).addEventListener('input', e => { state.q = e.target.value.trim().toLowerCase(); draw(); });
  $('#region', root).addEventListener('change', e => { state.region = e.target.value; draw(); });
  $('#sort', root).addEventListener('change', e => { state.sort = e.target.value; draw(); });
  $$('.seg button', root).forEach(b => b.addEventListener('click', () => { if ('help' in b.dataset) state.help = !!b.dataset.help; else state.mode = b.dataset.mode; $$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }));
  $('#table', root).addEventListener('click', e => { const r = e.target.closest('tr[data-iso]'); if (r && !e.target.closest('a')) location.hash = 'nation-' + r.dataset.iso.toLowerCase(); });
  draw(); method($('#method', root), D);
}

/** The two nations that gain most from their partners, in one sentence. */
const helped = D => { const l = D.top.filter(n => n.own?.why && n.own.rank > n.rank).sort((a, b) => (b.total - b.own.total) - (a.total - a.own.total)); return l.length ? `Without it ${list(l.map(n => `${the(n)} would fall from ${ord(n.rank)} to ${ord(n.own.rank)}`)).replace(/ and (\S+) would fall/, ' and $1')}.` : ''; };
/** The nation as the table shows it: with the help of allies, or without. */
const face = n => state.help ? n : { ...n, was: n.rank, rank: n.own.rank, total: n.own.total, record: n.own.record, scores: { ...n.scores, ...n.own.scores } };
function table(D) {
  const s = state.sort, key = SORTS[s]?.[1] || (n => n.scores[s]), rows = D.top.map(face).filter(n => (!state.q || n.name.toLowerCase().includes(state.q) || n.capital.toLowerCase().includes(state.q)) && (!state.region || n.region === state.region)).sort((a, b) => key(b) - key(a) || a.rank - b.rank);
  if (!rows.length) return `<p class="empty">No nation in the top 50 matches. Clear the search or choose another region.</p>`;
  const name = n => `<td class="nm"><a href="#nation-${n.iso.toLowerCase()}">${flagEl(n.iso)}<span>${esc(n.name)}</span></a>${stars(n)}</td>`;
  if (state.mode === 'all') { // the header is drawn twice: once for the eye, staying in view, and once inside the table for screen readers
    const W = D.weights, most = Math.max(...Object.values(W)), cols = `<colgroup><col class="c0"><col class="c1"><col class="c2">${'<col class="c3">'.repeat(CRIT.length)}</colgroup>`, first = '<th scope="col" class="no">#</th><th scope="col" class="nm">Nation</th><th scope="col">Score</th>';
    return `<p class="note wnote">The percentage under each name is its weight in the total score. All 14 add up to 100%.</p>
    <div class="heads" aria-hidden="true"><table class="rank all">${cols}<thead><tr>${first}${CRIT.map(c => `<th title="${esc(c.name)}"${s === c.k ? ' class="on"' : ''}><span>${c.short}</span><b>${W[c.k]}%</b><i style="width:${W[c.k] / most * 100}%"></i></th>`).join('')}</tr></thead></table></div>
    <div class="scroll"><table class="rank all">${cols}<thead><tr>${first}${CRIT.map(c => `<th scope="col">${esc(c.name)}, weight ${W[c.k]}%</th>`).join('')}</tr></thead><tbody>${rows.map(n => `<tr data-iso="${n.iso}"><td class="no">${n.rank}</td>${name(n)}<td class="sc">${f1(n.total)}</td>${CRIT.map(c => `<td ${heat(n.scores[c.k])}>${f1(n.scores[c.k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
  const one = CK[s], lg = s === 'league', val = n => one ? n.scores[s] : lg ? n.league[1] * 100 : n.total, w = n => one ? n.scores[s] * 10 : lg ? n.league[1] * 100 : n.total;
  return `${state.help ? '' : '<p class="note">This is the ranking without weapons, money and intelligence from partners. “Change” shows the places gained or lost against the ranking with that help.</p>'}<table class="rank"><thead><tr><th scope="col" class="no">${lg ? 'League' : '#'}</th><th scope="col">Nation</th><th scope="col" class="r">${one ? `${one.short} <b class="wt">${D.weights[s]}%</b>` : lg ? 'Points' : 'Score'}</th><th scope="col" class="r">${state.help ? 'vs GFP' : 'Change'}</th><th scope="col" class="r">W–D–L</th></tr></thead><tbody>${rows.map(n => `<tr data-iso="${n.iso}"><td class="no">${lg ? n.league[0] : n.rank}</td>${name(n)}<td class="sc r"><b>${f1(val(n))}</b><i class="bar"><i style="width:${w(n)}%"></i></i></td><td class="r">${chip(state.help ? diff(n) : n.was - n.rank)}</td><td class="r rec">${lg ? n.league.slice(2).join('–') : n.record.join('–')}</td></tr>`).join('')}</tbody></table>${lg ? '<p class="note">In the league every nation fights the 49 others on five battlefields. Points are the average result, where 100 would mean winning every battle.</p>' : ''}`;
}

/** What the outside world changes: the ranking test was run with and without blockades and sanctions, and with trade as a 15th score. */
function worldTest(D) {
  const w = D.world, nm = k => esc(the(D.by[k])), big = [...w.extra].map(([k, to, from]) => [k, from - to]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])), most = Math.max(0, ...w.gain.map(g => Math.abs(g[1]))), step = ([k, d]) => `${nm(k)} ${d > 0 ? 'would rise' : 'would fall'} by ${Math.abs(d)} ${Math.abs(d) === 1 ? 'place' : 'places'}`;
  const moved = w.moved.length ? `${w.moved.length} of the 50 nations change places: ${w.moved.length > 6 ? `${w.moved.slice(0, 5).map(([k, , to]) => `${nm(k)} (now ${to})`).join(', ')} and ${w.moved.length - 5} others` : list(w.moved.map(([k, , to]) => `${nm(k)} (now ${to})`))}.` : 'No nation in the top 50 changes its place.';
  return `<p>They are part of every simulated war now. A stronger navy closes the enemy’s ports, and other states stop trading with the side that they blame. To see what this does to the ranking, all match-ups were fought twice, once with and once without the outside world.</p>
  <ul class="caution"><li><b>In the match-ups the effect is small.</b> ${moved} The average result of a nation against the 49 others moves by at most ${f1(most)} points out of 100.</li>
  <li><b>The reason is time.</b> A match-up can last up to five years, but many wars are decided earlier. Shortages start after about a month and are fully felt only after half a year. The strongest nations also produce most of their own energy and food.</li>
  <li><b>In single wars the effect can be large.</b> In a long war an island such as Taiwan, Japan or Singapore can be starved into giving in without a landing. The 1v1 page shows this.</li>
  <li><b>As a separate score it would matter more.</b> If safety from blockades and sanctions were a 15th score with a weight of 5%, ${w.extra.length} of the 50 nations would move, ${w.extra.filter(([, to, from]) => Math.abs(to - from) === 1).length} of them by only one place. The largest moves: ${list(big.slice(0, 5).map(step))}. This site keeps 14 scores, because “Energy and food” already measures much of the same thing.</li></ul>`;
}
/** What counts as help from allies, and what it changes. */
function helpTest(D) {
  const l = D.top.filter(n => n.own?.why).sort((a, b) => a.rank - b.rank), row = n => `<tr><td>${esc(n.name)}</td><td class="r">${ord(n.rank)}, ${f1(n.total)}</td><td class="r">${ord(n.own.rank)}, ${f1(n.own.total)}</td></tr>`, up = D.top.filter(n => !n.own.why && n.own.rank < n.rank).sort((a, b) => a.rank - b.rank).slice(0, 4), rest = D.top.filter(n => !n.own.why && n.own.scores.c2 !== undefined).length;
  return `<p>Yes, as it is today. The 14 scores count weapons and money that a nation receives, and intelligence that stronger allies share. They never count allied soldiers. The simulated match-ups are always fought alone, without any help.</p>
  <table class="plain"><thead><tr><th scope="col">Nation</th><th scope="col" class="r">With help</th><th scope="col" class="r">Alone</th></tr></thead><tbody>${l.map(row).join('')}</tbody></table>
  <ul class="caution"><li><b>Only two nations gain much.</b> ${esc(list(l.map(The)))} would lose ${list(l.map(n => f1(n.total - n.own.total)))} points without partners. Their pages show every score with and without help.</li>${up.length ? `<li><b>Others would move up.</b> ${esc(list(up.map(n => `${the(n)} to ${ord(n.own.rank)}`)))}.</li>` : ''}<li><b>For ${rest} more nations the difference is small.</b> They see part of what American satellites and aircraft see, and that is worth half a point at most.</li><li>The switch above the table shows the whole ranking without help.</li></ul>`;
}
/** Why wins in the match-ups move a nation so little. */
function overTest(D) {
  const n = D.top.filter(x => x.rank > 3 && x.rank <= 15).sort((a, b) => (b.record[0] - b.record[2]) - (a.record[0] - a.record[2]) || a.rank - b.rank)[0], m = D.top[n.rank - 2], W = D.weights, cost = (W.drone * (m.scores.drone - n.scores.drone) + W.combat * (m.scores.combat - n.scores.combat)) / 10;
  return `<p>Yes. ${esc(The(n))} is the clearest case, with ${n.record[0]} wins in ${n.record.reduce((a, b) => a + b)} match-ups and rank ${n.rank}. The two parts measure different things.</p>
  <ul class="caution"><li><b>A match-up starts from what is in the arsenal.</b> Soldiers, working weapons, ammunition and factories decide most of it. Proof in war and practice with drones hardly count there, because nobody can measure them in a war that never happened.</li>
  <li><b>The 14 scores also ask what is proven.</b> Drones and combat record together make up ${W.drone + W.combat}% of the score. Here ${esc(the(n))} is ${f1(cost)} points behind ${esc(the(m))}, the nation one place higher.</li>
  <li><b>That is on purpose.</b> Strength on paper has misled experts before. In 2022 many expected Russia to beat Ukraine within days or weeks. So the match-ups move a nation by at most 3 points, and ${esc(the(n))} already gets ${n.adj >= 2.95 ? 'all of them' : f1(n.adj)}.</li>
  <li><b>If the match-ups counted twice as much, ${esc(the(n))} would rank ${ord(n.twice)}.</b> Then wars that never happened could move a nation by 6 points, almost as much as the ${W.combat} points for results in real wars.</li>
  <li><b>Counting only simulated wars, ${esc(the(n))} would rank ${ord(n.league[0])}.</b> Order the table by “Simulated league” to see that ranking.</li></ul>`;
}
function method(root, D) {
  const W = D.weights, sum = g => CRIT.filter(c => c.g === g).reduce((a, c) => a + W[c.k], 0);
  root.innerHTML = `<div class="wrap">
  <h2 class="big">How the ranking works</h2>
  <p class="lead">Each nation gets 14 scores from 0 to 10. Each score has a weight, and the weighted total runs from 0 to 100. Then every nation fights the five nations above and the five below, and the results move the total by up to 3 points. <a href="#how">How a simulated war works</a></p>

  <h3>The 14 scores and their weights</h3><p class="note">Tap a score to see the question behind it and the parts that add up to 10 points. The page of each nation shows the same parts with its own numbers.</p>
  ${Object.entries(GROUPS).map(([g, t]) => `<div class="crit"><h4>${t} <span>${sum(g)}%</span></h4>${CRIT.filter(c => c.g === g).map(c => `<details class="cr"><summary><b>${W[c.k]}%</b><span>${c.name}</span><i class="bar"><i style="width:${W[c.k] / 27 * 100}%"></i></i></summary><div><p>${c.ask}</p><p class="how">${c.how}</p></div></details>`).join('')}</div>`).join('')}

  <h3>Does the help of allies count?</h3>
  ${helpTest(D)}

  <h3>Can a nation win its match-ups and still rank lower?</h3>
  ${overTest(D)}

  <h3>Do blockades and sanctions change the ranking?</h3>
  ${worldTest(D)}

  <h3>Does it match real wars?</h3>
  <p>The simulated wars were compared with recent wars and published war games. They point in the same direction, but they are much simpler than reality.</p>
  ${checks()}

  <h3>Keep in mind</h3>
  <ul class="caution"><li>Parts of a score that are marked “estimate” or “judged” rest on this site’s own reading of public reports. Another analyst could move a nation by several places.</li><li>The open battlefields assume that both sides can bring everything they have. That favours large armies.</li><li>The wars in Ukraine, Iran and Yemen are still going on, and many loss figures come from the nations that are fighting.</li><li>The safety of a nation’s neighbourhood and the strength of its alliances are shown on its page, but they are not part of the score.</li><li>The military-age trend matters over decades. The effect on a simulated war of five years is small, and there is none in the first year.</li></ul>

  <h3>Main sources</h3>
  <ul class="srcs">${SOURCES.map(([a, u, b]) => `<li><a href="${esc(u)}">${esc(a)}</a><span>${esc(b)}</span></li>`).join('')}</ul>
  <p class="note">Ranks 51 to ${D.rows.length} were scored to set the edge of the top 50: ${D.rows.slice(50, 62).map(n => `${n.rank} ${n.name}`).join(', ')} and ${D.rows.length - 62} more.</p>
  </div>`;
}
export const SOURCES = [
  ['Military personnel by country', 'https://en.wikipedia.org/wiki/List_of_countries_by_number_of_military_and_paramilitary_personnel', 'Soldiers and reservists, from the IISS Military Balance'],
  ['Global Military: armies', 'https://www.globalmilitary.net/armies/', 'Tanks, armoured vehicles and artillery, December 2026'],
  ['Global Military: air forces', 'https://www.globalmilitary.net/air_forces/', 'Combat aircraft, December 2026'],
  ['Global Military: navies', 'https://www.globalmilitary.net/navies/', 'Warships and submarines, December 2026'],
  ['Fifth-generation fighters by country', 'https://migflug.com/afterburner/wp-content/uploads/sites/4/2026/08/fifth-generation-fighters-by-country-2026.html', 'Stealth fighters, August 2026'],
  ['SIPRI military spending 2025', 'https://www.sipri.org/sites/default/files/2026-04/2604_milex_2025.pdf', 'Defence budgets'],
  ['SIPRI Yearbook 2026', 'https://www.sipri.org/sites/default/files/2026-06/yb26_summary_en_1.pdf', 'Nuclear warheads, January 2026'],
  ['SIPRI Top 100 arms companies, 2025', 'https://www.sipri.org/node/8071', 'Sales of arms companies, published on 7 December 2026'],
  ['Arms revenue by country', 'https://www.mappr.co/arms-industry-revenue-by-country/', 'The SIPRI list with the country of each company'],
  ['Early-warning aircraft by country', 'https://www.globalmilitary.net/news/only-20-air-forces-fly-airborne-early-warning-china-fields-more-than-usaf/', 'Count of 20 air forces, 2026'],
  ['Military satellites by country', 'https://aerocorner.com/blog/military-satellites/', 'Counts of the Union of Concerned Scientists'],
  ['Goods trade by country', 'https://statisticsoftheworld.com/series/WB.L.WDI.TG.VAL.TOTL.GD.ZS.A', 'Trade compared with the size of the economy, 2025, from the World Bank'],
  ['Sanctions on trade with Russia', 'https://www.aeaweb.org/doi/10.1257/pandp.20251085', 'Export bans covered 33% of Russia’s earlier imports. Used to set the strength of sanctions'],
  ['China’s share of Russia’s imports', 'https://themoscowtimes.com/2026/05/01/china-now-supplies-90-of-russias-sanctioned-tech-imports-bloomberg-a92662', 'How trade finds new routes after sanctions, 2026'],
  ['Gallup International, 2024', 'https://www.gallup-international.com/fileadmin/user_upload/surveys_and_news/2024/Fewer_people_are_willing_to_fight_for_their_country_compared_to_ten_years_ago/Fighting_for_the_country.pdf', 'Will to fight, surveys of late 2023'],
  ['WIN/Gallup International, 2015', 'https://gallup.com.pk/bb_old_site/Polls/180315.pdf', 'Will to fight, for nations without a newer survey'],
  ['National Cyber Power Index 2022', 'https://www.belfercenter.org/publication/national-cyber-power-index-2022', 'Cyber strength of 30 nations, Belfer Center'],
  ['Global Cybersecurity Index 2024', 'https://www.itu.int/en/ITU-D/Cybersecurity/Documents/GCIv5/2401416_1b_Global-Cybersecurity-Index-E.pdf', 'Cyber tier for the other nations, United Nations ITU'],
  ['World Bank: energy imports', 'https://data.worldbank.org/indicator/EG.IMP.CONS.ZS', 'Net energy imports, 2024'],
  ['Our World in Data: food trade', 'https://ourworldindata.org/grapher/net-food-trade-as-a-share-of-domestic-supply', 'Net food trade, 2024, from United Nations FAO data'],
  ['Our World in Data: political polarization', 'https://ourworldindata.org/grapher/political-polarization-score', 'Political division, 2025, from V-Dem'],
  ['World Bank: population by age', 'https://data.worldbank.org/indicator/SP.POP.2024.MA.5Y', 'Boys and young men, 2025'],
  ['Global Firepower 2026 ranking', 'https://worldpopulationreview.com/country-rankings/military-strength-index-by-country', 'The internet ranking used for comparison'],
];
