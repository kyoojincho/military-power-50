// View 1: the ranking and the explanation of the scores.
import { $, $$, esc, f1, flagEl, stars, the, list, CRIT, CK, GROUPS } from './util.js';

const diff = n => n.gfp - n.rank;
const chip = d => `<span class="diff ${d > 0 ? 'up' : d < 0 ? 'down' : 'same'}">${d > 0 ? '▲' : d < 0 ? '▼' : ''}${d ? Math.abs(d) : 'same'}</span>`;
const heat = v => `style="--h:${Math.round(Math.min(100, Math.max(0, (v - 1) * 11.5)))}%"${v >= 7.2 ? ' class="hot"' : ''}`;
let state = { q: '', region: '', sort: 'rank', mode: 'list' };
const SORTS = { rank: ['Score', n => -n.rank], gain: ['Gain against GFP', diff], league: ['Simulated league', n => -n.league[0]] };

export async function ranking(root, D) {
  const regions = [...new Set(D.top.map(n => n.region))].sort();
  root.innerHTML = `
  <div class="hero"><div class="wrap"><h1>Fifty militaries, ranked by what they could really use in a war</h1>
    <p class="lead">Most rankings count what a nation owns. This one counts which weapons work, how well they are used and how long they would last.</p></div></div>
  <div class="wrap">
    <ul class="how">
      <li><b>vs GFP</b> shows the places gained <span class="diff up">▲</span> or lost <span class="diff down">▼</span> against Global Firepower, the best-known military ranking on the internet.</li>
      <li><b>${stars({ star: 2 })}</b> marks a large nuclear arsenal with worldwide reach, and <b>${stars({ star: 1 })}</b> a small or regional one. Nuclear weapons do not count in the score.</li>
      <li><b>W–D–L</b> counts wins, draws and losses in simulated wars against the five nations above and the five below.</li>
    </ul>
    <div class="tools" role="search">
      <label class="f"><span>Find a nation</span><input id="q" type="search" autocomplete="off" placeholder="Name"></label>
      <label class="f"><span>Region</span><select id="region"><option value="">All regions</option>${regions.map(r => `<option>${esc(r)}</option>`).join('')}</select></label>
      <label class="f"><span>Order by</span><select id="sort">${Object.entries(SORTS).map(([k, [t]]) => `<option value="${k}">${t}</option>`).join('')}<optgroup label="One score">${CRIT.map(c => `<option value="${c.k}">${c.name}</option>`).join('')}</optgroup></select></label>
      <div class="seg" role="group" aria-label="Amount of detail"><button type="button" data-mode="list" aria-pressed="true">Summary</button><button type="button" data-mode="all" aria-pressed="false">All 14 scores</button></div>
    </div>
    <div id="table"></div>
  </div>
  <div id="method" class="method"></div>`;
  const draw = () => { $('#table', root).innerHTML = table(D); const a = $('.heads', root), b = $('.scroll', root); if (a) b.addEventListener('scroll', () => { a.scrollLeft = b.scrollLeft; }, { passive: true }); };
  $('#q', root).addEventListener('input', e => { state.q = e.target.value.trim().toLowerCase(); draw(); });
  $('#region', root).addEventListener('change', e => { state.region = e.target.value; draw(); });
  $('#sort', root).addEventListener('change', e => { state.sort = e.target.value; draw(); });
  $$('.seg button', root).forEach(b => b.addEventListener('click', () => { state.mode = b.dataset.mode; $$('.seg button', root).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }));
  $('#table', root).addEventListener('click', e => { const r = e.target.closest('tr[data-iso]'); if (r && !e.target.closest('a')) location.hash = 'nation-' + r.dataset.iso.toLowerCase(); });
  draw(); method($('#method', root), D);
}

function table(D) {
  const s = state.sort, key = SORTS[s]?.[1] || (n => n.scores[s]), rows = D.top.filter(n => (!state.q || n.name.toLowerCase().includes(state.q) || n.capital.toLowerCase().includes(state.q)) && (!state.region || n.region === state.region)).sort((a, b) => key(b) - key(a) || a.rank - b.rank);
  if (!rows.length) return `<p class="empty">No nation in the top 50 matches. Clear the search or choose another region.</p>`;
  const name = n => `<td class="nm"><a href="#nation-${n.iso.toLowerCase()}">${flagEl(n.iso)}<span>${esc(n.name)}</span></a>${stars(n)}</td>`;
  if (state.mode === 'all') { // the header is drawn twice: once for the eye, staying in view, and once inside the table for screen readers
    const W = D.weights, most = Math.max(...Object.values(W)), cols = `<colgroup><col class="c0"><col class="c1"><col class="c2">${'<col class="c3">'.repeat(CRIT.length)}</colgroup>`, first = '<th scope="col" class="no">#</th><th scope="col" class="nm">Nation</th><th scope="col">Score</th>';
    return `<p class="note wnote">The percentage under each name is its weight in the total score. All 14 add up to 100%.</p>
    <div class="heads" aria-hidden="true"><table class="rank all">${cols}<thead><tr>${first}${CRIT.map(c => `<th title="${esc(c.name)}"${s === c.k ? ' class="on"' : ''}><span>${c.short}</span><b>${W[c.k]}%</b><i style="width:${W[c.k] / most * 100}%"></i></th>`).join('')}</tr></thead></table></div>
    <div class="scroll"><table class="rank all">${cols}<thead><tr>${first}${CRIT.map(c => `<th scope="col">${esc(c.name)}, weight ${W[c.k]}%</th>`).join('')}</tr></thead><tbody>${rows.map(n => `<tr data-iso="${n.iso}"><td class="no">${n.rank}</td>${name(n)}<td class="sc">${f1(n.total)}</td>${CRIT.map(c => `<td ${heat(n.scores[c.k])}>${f1(n.scores[c.k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
  const one = CK[s], lg = s === 'league', val = n => one ? n.scores[s] : lg ? n.league[1] * 100 : n.total, w = n => one ? n.scores[s] * 10 : lg ? n.league[1] * 100 : n.total;
  return `<table class="rank"><thead><tr><th scope="col" class="no">${lg ? 'League' : '#'}</th><th scope="col">Nation</th><th scope="col" class="r">${one ? `${one.short} <b class="wt">${D.weights[s]}%</b>` : lg ? 'Points' : 'Score'}</th><th scope="col" class="r">vs GFP</th><th scope="col" class="r">W–D–L</th></tr></thead><tbody>${rows.map(n => `<tr data-iso="${n.iso}"><td class="no">${lg ? n.league[0] : n.rank}</td>${name(n)}<td class="sc r"><b>${f1(val(n))}</b><i class="bar"><i style="width:${w(n)}%"></i></i></td><td class="r">${chip(diff(n))}</td><td class="r rec">${lg ? n.league.slice(2).join('–') : n.record.join('–')}</td></tr>`).join('')}</tbody></table>${lg ? '<p class="note">In the league every nation fights the 49 others on five battlefields. Points are the average result, where 100 would mean winning every battle.</p>' : ''}`;
}

/** What the outside world changes: the ranking test was run with and without blockades and sanctions, and with trade as a 15th score. */
function worldTest(D) {
  const w = D.world, nm = k => esc(the(D.by[k])), big = [...w.extra].map(([k, to, from]) => [k, from - to]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])), most = Math.max(0, ...w.gain.map(g => Math.abs(g[1]))), step = ([k, d]) => `${nm(k)} ${d > 0 ? 'would rise' : 'would fall'} by ${Math.abs(d)} ${Math.abs(d) === 1 ? 'place' : 'places'}`;
  const moved = w.moved.length ? `${w.moved.length} of the 50 nations change places: ${list(w.moved.slice(0, 8).map(([k, , to]) => `${nm(k)} (now ${to})`))}${w.moved.length > 8 ? ' and others' : ''}.` : 'No nation in the top 50 changes its place.';
  return `<p>They are part of every simulated war now. A stronger navy closes the enemy’s ports, and other states stop trading with the side that they blame. To see what this does to the ranking, all match-ups were fought twice, once with and once without the outside world.</p>
  <ul class="caution"><li><b>In the match-ups the effect is small.</b> ${moved} The average result of a nation against the 49 others moves by at most ${f1(most)} points out of 100.</li>
  <li><b>The reason is time.</b> The match-ups last one year at most. Shortages start after about a month and are fully felt after half a year, when many wars are already decided. The strongest nations also produce most of their own energy and food.</li>
  <li><b>In single wars the effect can be large.</b> In a long war an island such as Taiwan, Japan or Singapore can be starved into giving in without a landing. The 1v1 page shows this.</li>
  <li><b>As a separate score it would matter more.</b> If safety from blockades and sanctions were a 15th score with a weight of 5%, ${w.extra.length} of the 50 nations would move, most of them by one place. The largest moves: ${list(big.slice(0, 5).map(step))}. This site keeps 14 scores, because “Energy and food” already measures much of the same thing.</li></ul>`;
}
function method(root, D) {
  const W = D.weights, sum = g => CRIT.filter(c => c.g === g).reduce((a, c) => a + W[c.k], 0);
  root.innerHTML = `<div class="wrap">
  <h2 class="big">How the ranking works</h2>
  <p class="lead">Each nation gets 14 scores from 0 to 10. Each score has a weight, and the weighted total runs from 0 to 100. Then every nation fights the five nations above and the five below, and the results move the total by up to 3 points.</p>

  <h3>The 14 scores and their weights</h3><p class="note">Tap a score to see the question behind it and the parts that add up to 10 points. The page of each nation shows the same parts with its own numbers.</p>
  ${Object.entries(GROUPS).map(([g, t]) => `<div class="crit"><h4>${t} <span>${sum(g)}%</span></h4>${CRIT.filter(c => c.g === g).map(c => `<details class="cr"><summary><b>${W[c.k]}%</b><span>${c.name}</span><i class="bar"><i style="width:${W[c.k] / 27 * 100}%"></i></i></summary><div><p>${c.ask}</p><p class="how">${c.how}</p></div></details>`).join('')}</div>`).join('')}

  <h3>Do blockades and sanctions change the ranking?</h3>
  ${worldTest(D)}

  <h3>Does it match real wars?</h3>
  <p>The simulated wars were compared with recent wars and published war games. They point in the same direction, but they are much simpler than reality.</p>
  <div class="stackt"><table class="plain"><thead><tr><th scope="col">War</th><th scope="col">In the simulation</th><th scope="col">In reality</th></tr></thead><tbody>
  <tr><td>Russia attacks Ukraine, with foreign aid</td><td>Ukraine holds in 97% of runs, and the front moves by about 10 km in a year. Over five years Ukraine still holds in 96% of runs.</td><td>Russia gained only about 83 square kilometres in 2026 by one count.</td></tr>
  <tr><td>Azerbaijan attacks Armenia</td><td>Azerbaijan wins within weeks.</td><td>Azerbaijan won in 44 days in 2020.</td></tr>
  <tr><td>India attacks Pakistan</td><td>Pakistan holds in 98% of runs.</td><td>Four days of fighting in May 2025 moved no border.</td></tr>
  <tr><td>Cambodia attacks Thailand</td><td>The attack fails, and in 55% of runs Thailand then occupies parts of Cambodia that decide the war.</td><td>In 2025 Thailand took most of the disputed ground.</td></tr>
  <tr><td>United States attacks Iran</td><td>American aircraft control the sky, and strikes force Iran to give in after about eight months.</td><td>Iran lost its navy and air force in 2026 but still fights after ten months. The simulation is too hopeful for the attacker.</td></tr>
  <tr><td>China attacks Taiwan, with half of the American fleet, a third of the American aircraft and most of Japan’s forces helping</td><td>China occupies Taiwan in 10% of runs and starves the island out within a year in 33%. In the other runs Taiwan holds.</td><td>In most of 24 CSIS war games the invasion failed, with heavy losses on all sides.</td></tr></tbody></table></div>

  <h3>Keep in mind</h3>
  <ul class="caution"><li>Parts of a score that are marked “estimate” or “judged” rest on this site’s own reading of public reports. Another analyst could move a nation by several places.</li><li>The open battlefields assume that both sides can bring everything they have. That favours large armies.</li><li>Ukraine’s score assumes that foreign aid continues. In the match-ups Ukraine fights without aid.</li><li>The wars in Ukraine, Iran and Yemen are still going on, and many loss figures come from the nations that are fighting.</li><li>The safety of a nation’s neighbourhood and the strength of its alliances are shown on its page, but they are not part of the score.</li><li>The military-age trend matters over decades. The effect on a simulated war of five years is small, and there is none in the first year.</li></ul>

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
