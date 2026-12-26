// View 1: the ranking, the world map and the explanation of the method.
import { $, $$, esc, f1, num, sign, pct, ord, flagEl, stars, the, The, list, CRIT, CK, GROUPS, BANDS, loadShapes } from './util.js';

const diff = n => n.gfp - n.rank;
const chip = d => `<span class="diff ${d > 0 ? 'up' : d < 0 ? 'down' : 'same'}">${d > 0 ? '▲' : d < 0 ? '▼' : ''}${d ? Math.abs(d) : 'same'}</span>`;
const heat = v => `style="--h:${Math.round(Math.min(100, Math.max(0, (v - 1) * 11.5)))}%"${v >= 7.2 ? ' class="hot"' : ''}`;
let state = { q: '', region: '', sort: 'rank', mode: 'list' };
const SORTS = { rank: ['Score', n => -n.rank], gain: ['Gain against GFP', diff], league: ['Simulated league', n => -n.league[0]] };

export async function ranking(root, D) {
  const T = D.top, up = [...T].sort((a, b) => diff(b) - diff(a)), regions = [...new Set(T.map(n => n.region))].sort(), mid = T.slice(3, 8), gap = mid[0].total - mid[4].total;
  root.innerHTML = `
  <div class="hero"><div class="wrap">
    <h1>Fifty militaries, ranked by what they could really use in a war</h1>
    <p class="lead">Rankings on the internet mostly count what a nation owns. This one counts what works, how well it is used and how long it would last. It then tests the order by letting neighbours in the ranking fight simulated wars.</p>
  </div></div>
  <div class="mapband"><div id="world" class="world" role="img" aria-label="World map. Darker green means a higher score."></div>
    <div class="wrap mapfoot"><div id="mapinfo" aria-live="polite">Tap a nation on the map, or pick one from the list.</div><div class="key" aria-hidden="true"><span>${Math.round(T[49].total)}</span><i></i><span>${Math.round(T[0].total)} points</span></div></div></div>
  <div class="wrap">
    <div class="finds">
      <div><h2>Three nations lead clearly</h2><p>${list(T.slice(0, 3).map(the)).replace(/^t/, 'T')} stay on top in both the scores and the simulated wars.</p></div>
      <div><h2>Fourth to eighth are close</h2><p>${list(mid.map(n => n.name))} sit within ${Math.round(gap)} points. In the simulated league, South Korea comes ${ord(D.by.KOR.league[0])}.</p></div>
      <div><h2>Big changes against GFP</h2><p>${up.slice(0, 2).map(n => `${n.name} (+${diff(n)})`).join(' and ')} gain the most places. ${up.slice(-2).reverse().map(n => `${n.name} (${sign(diff(n))})`).join(' and ')} lose the most.</p></div>
    </div>
    <div class="tools" role="search">
      <label class="f"><span>Find a nation</span><input id="q" type="search" autocomplete="off" placeholder="Name"></label>
      <label class="f"><span>Region</span><select id="region"><option value="">All regions</option>${regions.map(r => `<option>${esc(r)}</option>`).join('')}</select></label>
      <label class="f"><span>Order by</span><select id="sort">${Object.entries(SORTS).map(([k, [t]]) => `<option value="${k}">${t}</option>`).join('')}<optgroup label="One score">${CRIT.map(c => `<option value="${c.k}">${c.name}</option>`).join('')}</optgroup></select></label>
      <div class="seg" role="group" aria-label="Amount of detail"><button type="button" data-mode="list" aria-pressed="true">Summary</button><button type="button" data-mode="all" aria-pressed="false">All 14 scores</button></div>
    </div>
    <div id="table"></div>
    <p class="note">GFP is the 2026 Global Firepower ranking, the best-known list on the internet. The arrow shows how many places a nation gains or loses against it. W–D–L counts wins, draws and losses in simulated wars against the five nations above and the five below. ${stars({ star: 2 })} marks a large nuclear arsenal with worldwide reach, and ${stars({ star: 1 })} a small or regional one. Nuclear weapons are not part of the score.</p>
  </div>
  <div id="method" class="method"></div>`;
  const draw = () => { $('#table', root).innerHTML = table(D); };
  $('#q', root).addEventListener('input', e => { state.q = e.target.value.trim().toLowerCase(); draw(); });
  $('#region', root).addEventListener('change', e => { state.region = e.target.value; draw(); });
  $('#sort', root).addEventListener('change', e => { state.sort = e.target.value; draw(); });
  $$('.seg button', root).forEach(b => b.addEventListener('click', () => { state.mode = b.dataset.mode; $$('.seg button', root).forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }));
  $('#table', root).addEventListener('click', e => { const r = e.target.closest('tr[data-iso]'); if (r && !e.target.closest('a')) location.hash = 'nation-' + r.dataset.iso.toLowerCase(); });
  draw(); method($('#method', root), D); world($('#world', root), $('#mapinfo', root), D);
}

function table(D) {
  const s = state.sort, key = SORTS[s]?.[1] || (n => n.scores[s]), rows = D.top.filter(n => (!state.q || n.name.toLowerCase().includes(state.q) || n.capital.toLowerCase().includes(state.q)) && (!state.region || n.region === state.region)).sort((a, b) => key(b) - key(a) || a.rank - b.rank);
  if (!rows.length) return `<p class="empty">No nation in the top 50 matches. Clear the search or choose another region.</p>`;
  const name = n => `<td class="nm"><a href="#nation-${n.iso.toLowerCase()}">${flagEl(n.iso)}<span>${esc(n.name)}</span></a>${stars(n)}</td>`;
  if (state.mode === 'all') return `<div class="scroll"><table class="rank all"><thead><tr><th scope="col" class="no">#</th><th scope="col">Nation</th><th scope="col">Score</th>${CRIT.map(c => `<th scope="col" title="${esc(c.name)}">${c.short}</th>`).join('')}</tr></thead><tbody>${rows.map(n => `<tr data-iso="${n.iso}"><td class="no">${n.rank}</td>${name(n)}<td class="sc">${f1(n.total)}</td>${CRIT.map(c => `<td ${heat(n.scores[c.k])}>${f1(n.scores[c.k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const one = CK[s], lg = s === 'league', val = n => one ? n.scores[s] : lg ? n.league[1] * 100 : n.total, w = n => one ? n.scores[s] * 10 : lg ? n.league[1] * 100 : n.total;
  return `<table class="rank"><thead><tr><th scope="col" class="no">${lg ? 'League' : '#'}</th><th scope="col">Nation</th><th scope="col" class="r">${one ? one.short : lg ? 'Points' : 'Score'}</th><th scope="col" class="r">vs GFP</th><th scope="col" class="r">W–D–L</th></tr></thead><tbody>${rows.map(n => `<tr data-iso="${n.iso}"><td class="no">${lg ? n.league[0] : n.rank}</td>${name(n)}<td class="sc r"><b>${f1(val(n))}</b><i class="bar"><i style="width:${w(n)}%"></i></i></td><td class="r">${chip(diff(n))}</td><td class="r rec">${lg ? n.league.slice(2).join('–') : n.record.join('–')}</td></tr>`).join('')}</tbody></table>${lg ? '<p class="note">In the league every nation fights the 49 others on five battlefields. Points are the average result, where 100 would mean winning every battle.</p>' : ''}`;
}

async function world(box, info, D) {
  let S; try { S = await loadShapes(); } catch { box.remove(); return; }
  const lo = D.top[49].total, hi = D.top[0].total, shade = n => n && n.rank <= 50 ? `color-mix(in srgb,var(--map-hi) ${Math.round(8 + 92 * Math.pow((n.total - lo) / (hi - lo), .55))}%,var(--map-lo))` : 'var(--map-none)';
  const feats = Object.values(S); let sel = null;
  const draw = () => {
    const W = box.clientWidth; if (!W) return; const H = Math.round(W * (W < 640 ? .53 : .46)), p = d3.geoNaturalEarth1().fitExtent([[-W * .02, 4], [W * 1.02, H - 2]], { type: 'FeatureCollection', features: feats }), path = d3.geoPath(p);
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><path class="grat" d="${path(d3.geoGraticule().step([30, 30])())}"/>${feats.map(f => { const n = D.by[f.id], t = n && n.rank <= 50; return `<path d="${path(f)}" fill="${shade(n)}"${t ? ` data-iso="${f.id}" class="t"` : ''}/>`; }).join('')}${D.by.SGP ? (() => { const [x, y] = p(D.by.SGP.at); return `<circle cx="${x}" cy="${y}" r="3" fill="${shade(D.by.SGP)}" class="t" data-iso="SGP"/>`; })() : ''}</svg>`;
    if (sel) mark(sel);
  };
  const mark = iso => { sel = iso; $$('.sel', box).forEach(e => e.classList.remove('sel')); const e = $(`[data-iso="${iso}"]`, box); if (e) { e.classList.add('sel'); e.parentNode.appendChild(e); } const n = D.by[iso]; info.innerHTML = `<a class="mapsel" href="#nation-${iso.toLowerCase()}">${flagEl(iso)}<b>${esc(n.name)}</b><span>${ord(n.rank)} with ${f1(n.total)} points</span><em>Open its page</em></a>`; };
  box.addEventListener('click', e => { const t = e.target.closest('[data-iso]'); if (t) mark(t.dataset.iso); });
  box.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') { const t = e.target.closest('[data-iso]'); if (t && t.dataset.iso !== sel) mark(t.dataset.iso); } });
  let w0 = 0; const ro = new ResizeObserver(() => { if (box.clientWidth !== w0) { w0 = box.clientWidth; draw(); } }); ro.observe(box);
}

function method(root, D) {
  const W = D.weights, t = D.tests, N = 250, bar = (nm, x, note) => `<div class="tb"><span>${nm}</span><i class="bar3"><i class="ok" style="width:${x.hold / N * 100}%"></i><i class="mid" style="width:${x.close / N * 100}%"></i></i><b>${pct(x.hold / N)}</b><small>${note}</small></div>`;
  const sum = g => CRIT.filter(c => c.g === g).reduce((a, c) => a + W[c.k], 0);
  root.innerHTML = `<div class="wrap">
  <h2 class="big">How the ranking works</h2>
  <p class="lead">Each nation gets 14 scores from 0 to 10. Each score has a weight, and the weighted total runs from 0 to 100. Then the nation fights its neighbours in the ranking, and the results move its total by up to 3 points.</p>

  <h3>The 14 scores and their weights</h3>
  ${Object.entries(GROUPS).map(([g, t]) => `<div class="crit"><h4>${t} <span>${sum(g)}%</span></h4>${CRIT.filter(c => c.g === g).map(c => `<div class="cr"><div class="cw"><b>${W[c.k]}%</b><i class="bar"><i style="width:${W[c.k] / 27 * 100}%"></i></i></div><div><h5>${c.name}</h5><p>${c.ask}</p><p class="how">${c.how}</p></div></div>`).join('')}</div>`).join('')}

  <h3>How the order is tested</h3>
  <p>Every nation in the top 50 fights the five nations above it and the five below it. Each pair fights on five battlefields: open plains, mountains, sea and islands, and one attack on each homeland over the real distance and border. Each battle is repeated ${num(t.runs)} times with slightly different starting strength. No allies join, and nobody uses nuclear weapons.</p>
  <p>If the higher nation wins on average, the order holds. This is the share of 250 pairs in which it does:</p>
  <div class="tests">${bar('GFP 2026', t.gfp, 'the internet ranking')}${bar('The 14 scores alone', t.criteria, 'before any match-up points')}${bar('Final ranking', t.final, 'after match-up points of up to 3')}</div>
  <p class="note">Dark green: the order holds. Pale green: too close to call. The rest is reversed. Part of the last step is built in, because the match-up results feed into it.</p>
  <p>To see how firm the order is, the scores, weights and match-up points were also changed at random 10,000 times. The United States stayed first in ${pct(t.usa)} of these trials, and the same eight nations filled the top eight in ${pct(t.top8)}. Each nation page shows the range of ranks that covers nine of ten trials.</p>

  <h3>How a simulated war runs</h3>
  <ol class="steps"><li><b>Starting strength.</b> Soldiers, tanks, artillery, aircraft, ships and missiles are counted, then cut down for upkeep, age and training.</li><li><b>One week at a time.</b> Both sides fight for the sky, fire missiles and drones, fight at the front, use up ammunition, lose soldiers and call up reserves.</li><li><b>The end.</b> A side loses when its losses pass its breaking point or when the front has moved too far. After a year without a decision, the remaining strength decides, or the war counts as a draw.</li><li><b>Nuclear weapons.</b> In the 1v1 view a run stops and shows “nuclear risk” when a nuclear-armed nation is about to collapse. The site does not simulate nuclear strikes.</li></ol>

  <h3>Does it match real wars?</h3>
  <p>The model was compared with recent wars and published war games. It points in the same direction, but it is much simpler than reality.</p>
  <div class="stackt"><table class="plain"><thead><tr><th scope="col">War</th><th scope="col">In the model</th><th scope="col">In reality</th></tr></thead><tbody>
  <tr><td>Russia attacks Ukraine, with foreign aid</td><td>Russia fails to break through in 74% of runs and advances about 3 km in a year.</td><td>Russia gained only about 83 square kilometres in 2026 by one count.</td></tr>
  <tr><td>Azerbaijan attacks Armenia</td><td>Azerbaijan wins within weeks.</td><td>Azerbaijan won in 44 days in 2020.</td></tr>
  <tr><td>India attacks Pakistan</td><td>Pakistan holds in 95% of runs.</td><td>Four days of fighting in May 2025 moved no border.</td></tr>
  <tr><td>United States attacks Iran</td><td>It controls the sky but occupies Iran in only 7% of runs.</td><td>Iran lost its navy and air force in 2026, and the war goes on.</td></tr>
  <tr><td>China attacks Taiwan, with the United States and Japan helping</td><td>China occupies Taiwan in 12% of runs.</td><td>In most of 24 CSIS war games the invasion failed, with heavy losses on all sides.</td></tr></tbody></table></div>

  <h3>What the judged scores mean</h3>
  <p>Seven scores rest on judgement, because no public data covers them. These are the bands that were used.</p>
  <div class="bands">${Object.entries(BANDS).map(([k, b]) => `<details><summary>${CK[k].name}</summary><dl>${b.map(([v, tx], i) => `<div><dt>${i === 0 ? `${v} and up` : i === b.length - 1 ? `Below ${b[i - 1][0]}` : `${v} and up`}</dt><dd>${tx}</dd></div>`).join('')}</dl></details>`).join('')}</div>

  <h3>Keep in mind</h3>
  <ul class="caution"><li>Usable force, long-range strike, readiness and equipment quality contain judgement. Another analyst could move a nation by several places.</li><li>The open battlefields assume that both sides can bring everything they have. That favours large armies.</li><li>Ukraine’s score assumes that foreign aid continues. In the match-ups it fights without aid.</li><li>The wars in Ukraine, Iran and Yemen are still going on, and many loss figures come from the nations that are fighting.</li><li>The safety of a nation’s neighbourhood and the strength of its alliances are shown on its page, but they are not part of the score.</li><li>The military-age trend matters over decades. It does not change a one-year war in the simulation.</li></ul>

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
  ['SIPRI top 100 arms companies', 'https://www.sipri.org/sites/default/files/2026-12/fs_2612_top_100_2025.pdf', 'War production'],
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
