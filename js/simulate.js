// View 2: choose two nations and the conditions, press Go, watch a typical run and read why it ended that way.
import { $, $$, esc, f1, num, pct, ord, flag, flagEl, the, The, loadTheatre } from './util.js';
import { prepare, play, odds } from './engine.js';
import { outcome, endings, events, factors, everywhere, leftOut, isReal, roles, fieldName, span } from './explain.js';
import { BattleMap } from './battlemap.js';

const RUNS = 400, still = matchMedia('(prefers-reduced-motion: reduce)');
const FAMOUS = [['KOR', 'PRK', { field: 'attackB' }], ['CHN', 'TWN', { field: 'attackA', help: true }], ['IND', 'PAK', { field: 'attackA', weeks: 26 }], ['RUS', 'UKR', { field: 'attackA', help: true }], ['ISR', 'IRN', { field: 'attackA' }], ['USA', 'CHN', { field: 'sea', weeks: 26 }], ['GRC', 'TUR', { field: 'sea', weeks: 26 }], ['DZA', 'MAR', { field: 'attackA' }]];
const DEFAULT = { field: 'plains', weeks: 52, first: null, help: false, drones: 1, nuclear: true };
let D, root, map, atlas, A, B, opt = { ...DEFAULT }, S = null, run = null, t = 0, playing = false, speed = 1, lastTime = 0, pairKey = '', job = 0, worker, seenWeek = -1;

export async function simulate(el, data, isoA, isoB) {
  D = data; root = el; const fresh = !map; if (fresh) build();
  const a = D.by[isoA], b = D.by[isoB], ok = n => n && n.rank <= 50, key = isoA + isoB;
  if (fresh && !ok(a)) { A = D.by.KOR; B = D.by.PRK; opt = { ...DEFAULT, field: 'attackB' }; await setup(); }
  else if (ok(a) && key !== pairKey) { A = a; B = ok(b) && b !== a ? b : D.top.find(n => n !== a); opt = usual(); await setup(); }
  else requestAnimationFrame(frameNow);
  pairKey = key;
}
const usual = () => ({ ...DEFAULT, field: near() ? 'attackA' : 'plains', help: A.iso === 'UKR' || B.iso === 'UKR' }); // Ukraine fights with foreign weapons today
const near = () => D.geo.land.has([A.iso, B.iso].sort().join('-')) || D.geo.narrow.has([A.iso, B.iso].sort().join('-'));

// ---------- the form ----------
function build() {
  const names = [...D.top].sort((x, y) => x.name.localeCompare(y.name)).map(n => `<option value="${n.iso}">${flag(n.iso)} ${esc(n.name)}</option>`).join('');
  const seg = (name, items) => `<div class="seg opts">${items.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}"><span>${l}</span></label>`).join('')}</div>`;
  root.innerHTML = `
  <div class="wrap simhead"><h1>Play a war between two nations</h1><p class="lead">Choose two nations, a battlefield and the conditions, then press Go. You will see a typical run, week by week, and read why it ended that way.</p></div>
  <div class="wrap sim">
    <form class="setup" id="setup">
      <div class="pair"><label class="pick a"><span><i class="sym a"></i>Blue side</span><select id="sa">${names}</select><small id="ra"></small></label>
        <button type="button" class="swap" id="swap" aria-label="Swap the two sides"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/></svg></button>
        <label class="pick b"><span><i class="sym b"></i>Red side</span><select id="sb">${names}</select><small id="rb"></small></label></div>
      <fieldset><legend>Or start with a known rivalry</legend><div class="chips">${FAMOUS.map(([x, y], i) => `<button type="button" data-i="${i}">${esc(D.by[x].name)} v ${esc(D.by[y].name)}</button>`).join('')}</div></fieldset>
      <fieldset><legend>Battlefield</legend><div class="cards">${['attackA', 'attackB', 'plains', 'mountains', 'sea'].map(f => `<label><input type="radio" name="field" value="${f}"><span><b data-t="${f}"></b><small data-d="${f}"></small></span></label>`).join('')}</div></fieldset>
      <fieldset><legend>Length of the war</legend>${seg('weeks', [[13, '3 months'], [26, '6 months'], [52, '1 year']])}<p class="hint" data-h="weeks"></p></fieldset>
      <fieldset data-f="first"><legend>First strike</legend>${seg('first', [['', 'Both ready'], ['A', '<i data-n="A"></i>'], ['B', '<i data-n="B"></i>']])}<p class="hint" data-h="first"></p></fieldset>
      <fieldset><legend>Help from partners</legend>${seg('help', [['', 'None'], ['1', 'Weapons, no soldiers']])}<p class="hint" data-h="help"></p></fieldset>
      <fieldset><legend>Number of drones</legend>${seg('drones', [[1, 'As today'], [2, 'Twice as many']])}</fieldset>
      <fieldset data-f="nuclear"><legend>Nuclear weapons</legend>${seg('nuclear', [['1', 'Stop at nuclear risk'], ['', 'Leave them out']])}<p class="hint" data-h="nuclear"></p></fieldset>
      <div class="gobar"><button class="btn go" type="submit">Go</button></div>
    </form>
    <section class="theatre" id="theatre" aria-label="The war">
      <div class="tt"><h2 id="tt"></h2><p id="ts"></p><b id="wk"></b></div>
      <div class="stage"><canvas id="cv" role="img"></canvas></div>
      <div class="ctl"><button type="button" id="pp"></button><input type="range" id="sl" min="0" max="1" step="0.02" value="0" aria-label="Week of the war"><div class="seg sp" role="group" aria-label="Speed">${[1, 2, 4].map(x => `<button type="button" data-x="${x}" aria-pressed="${x === 1}">${x}×</button>`).join('')}</div></div>
      <div class="now" id="now" aria-live="polite"></div>
      <div class="bars" id="bars"></div>
      <details class="symbols"><summary>What the symbols mean</summary><p>Rectangles belong to the blue side and diamonds to the red side. A cross marks infantry, an oval marks tanks and a dot marks artillery. The small bar under each symbol shows how much of its staying power the army has left. Curved lines are missiles and long-range drones. A line that ends in a small cross was shot down, and one that ends in a ring got through. The black line is the front.</p></details>
    </section>
  </div>
  <div class="wrap"><section id="result" class="result" tabindex="-1" hidden></section></div>`;
  map = new BattleMap($('#cv', root)); const f = $('#setup', root);
  $('#sa', root).addEventListener('change', e => { const n = D.by[e.target.value]; if (n === B) B = A; A = n; picked(); }); $('#sb', root).addEventListener('change', e => { const n = D.by[e.target.value]; if (n === A) A = B; B = n; picked(); });
  $('#swap', root).addEventListener('click', () => { [A, B] = [B, A]; opt.field = { attackA: 'attackB', attackB: 'attackA' }[opt.field] || opt.field; if (opt.first) opt.first = opt.first === 'A' ? 'B' : 'A'; changed(); });
  $$('.chips button', root).forEach(b => b.addEventListener('click', () => { const [x, y, o] = FAMOUS[b.dataset.i]; A = D.by[x]; B = D.by[y]; opt = { ...DEFAULT, ...o }; changed(); }));
  f.addEventListener('change', e => { const { name, value } = e.target; if (!name) return; opt[name] = name === 'weeks' || name === 'drones' ? +value : name === 'first' ? value || null : name === 'field' ? value : !!value; setup(); });
  f.addEventListener('submit', e => { e.preventDefault(); go(); });
  $('#pp', root).addEventListener('click', () => { if (!run) return go(); if (playing) return pause(); if (t >= run.T.length) t = 0; start(); });
  $('#sl', root).addEventListener('input', e => { pause(); t = +e.target.value; frameNow(); }); $$('.sp button', root).forEach(b => b.addEventListener('click', () => { speed = +b.dataset.x; $$('.sp button', root).forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  $('#result', root).addEventListener('click', e => { const b = e.target.closest('[data-end],[data-again],[data-field]'); if (!b) return; if (b.dataset.field) { opt.field = b.dataset.field; setup().then(() => go()); return; } const r = b.dataset.end ? S.ends.find(q => q.key === b.dataset.end) : null, seed = r ? r.runs[Math.floor(Math.random() * r.runs.length)][0] : S.odds.runs[Math.floor(Math.random() * RUNS)][0]; show(seed, true); });
  let w0 = 0; new ResizeObserver(() => { const w = $('.stage', root).clientWidth; if (w && w !== w0) { w0 = w; if (run) { map.load(run.war); frameNow(); } } }).observe($('.stage', root));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (run) { map.load(run.war); frameNow(); } });
}
/** New nations keep the chosen conditions, but help is switched on where it is the normal state today. */
function picked() { if (A.iso === 'UKR' || B.iso === 'UKR') opt.help = true; changed(); }
function changed() { history.replaceState(null, '', `#simulate-${A.iso.toLowerCase()}-${B.iso.toLowerCase()}`); pairKey = A.iso + B.iso; setup(); }

/** Writes the current choices into the form and shows the battlefield before the war. */
async function setup() {
  pause(); $('#sa', root).value = A.iso; $('#sb', root).value = B.iso; for (const [q, n] of [['#ra', A], ['#rb', B]]) $(q, root).textContent = `${ord(n.rank)} with ${f1(n.total)} points`; const f = opt.field, real = isReal(f), { at, de } = roles(A, B, f), nA = A.star > 0, nB = B.star > 0;
  const T = { attackA: `Real map: ${the(A)} attacks`, attackB: `Real map: ${the(B)} attacks`, plains: 'Open plains', mountains: 'Mountains', sea: 'Islands and sea' }, X = { attackA: `It invades ${the(B)} across the real border and distance.`, attackB: `It invades ${the(A)} across the real border and distance.`, plains: 'Flat, neutral ground. The two armies meet head on.', mountains: 'Neutral high ground. Tanks count for less and soldiers for more.', sea: 'Neutral water. Ships, aircraft and missiles fight for control.' };
  for (const k in T) { $(`[data-t="${k}"]`, root).textContent = T[k]; $(`[data-d="${k}"]`, root).textContent = X[k]; } $('[data-n="A"]', root).textContent = A.name; $('[data-n="B"]', root).textContent = B.name;
  if (real) opt.first = null; const val = { field: f, weeks: opt.weeks, first: opt.first || '', help: opt.help ? '1' : '', drones: opt.drones, nuclear: opt.nuclear ? '1' : '' }; for (const k in val) $$(`input[name="${k}"]`, root).forEach(i => { i.checked = i.value === String(val[k]); });
  const hint = (k, s) => { const h = $(`[data-h="${k}"]`, root); h.textContent = s; h.hidden = !s; }, noNuke = f === 'sea' ? 'A battle at sea does not threaten a home country, so this choice has no effect here.' : real ? (de.star ? '' : `${The(de)} has no nuclear weapons, and its home country is the one at risk. This choice has no effect here.`) : nA || nB ? '' : 'Neither nation has nuclear weapons.';
  $('[data-f="first"]', root).disabled = real; hint('first', real ? `On the real map ${the(at)} starts the war.` : 'The other side loses some aircraft and air defences on the ground.'); if (!real && !opt.first) hint('first', ''); $('[data-f="nuclear"]', root).disabled = !!noNuke; hint('nuclear', noNuke || (opt.nuclear ? 'The run stops when a nuclear state is close to collapse.' : ''));
  hint('weeks', f === 'sea' && opt.weeks === 52 ? 'The model ends a war at sea after six months at the latest.' : ''); hint('help', [A, B].some(n => n.iso === 'UKR') && !opt.help ? 'Without help, Ukraine also loses the foreign money and shells it relies on today.' : '');
  S = prepare(A, B, D.geo, { ...opt }); $('#result', root).hidden = true; $('#theatre', root).classList.remove('ended'); await stage(1, true); $('#now', root).innerHTML = `<p>The forces are in place. Press Go to start the war.</p>`;
}
/** Plays one run in the model and prepares the map and the bars for it. */
async function stage(seed, preview) {
  const T = [], s = S, z = play(s, seed, T, preview ? 0 : 1), f = s.opt.field; if (isReal(f) && !atlas) { try { atlas = await loadTheatre(); } catch { $('#now', root).innerHTML = '<p>The map did not load. Check your connection, or choose another battlefield.</p>'; return false; } } if (s !== S) return false;
  const war = { A: s.A, B: s.B, field: f, trace: T, end: z, reach: f === 'attackB' ? s.rba : s.rab, map: atlas, seed }; run = { T, z, war, seed, preview, ev: preview ? [] : events(s, T, z) }; t = 0; seenWeek = -1; map.load(war);
  $('#sl', root).max = T.length; $('#tt', root).innerHTML = `${esc(A.name)} v ${esc(B.name)}`; $('#ts', root).textContent = fieldName(A, B, f); $('#cv', root).setAttribute('aria-label', `Map of the war between ${the(A)} and ${the(B)}. ${fieldName(A, B, f)}.`); $('#theatre', root).classList.toggle('preview', preview); bars(true); frameNow(); return true;
}

// ---------- running ----------
async function go() {
  const id = ++job; pause(); S = prepare(A, B, D.geo, { ...opt }); S.odds = odds(S, RUNS, 1); S.ends = endings(S, S.odds.runs); S.more = null; $('#result', root).hidden = true;
  deeper(id, S.ends[0].typical); if (!(await stage(S.ends[0].seed, false))) return; run.other = false; begin(true);
}
async function show(seed, other) { pause(); $('#result', root).hidden = true; if (!(await stage(seed, false))) return; run.other = other; begin(true); }
function begin(scroll) {
  $('#theatre', root).classList.remove('ended'); if (scroll) { const r = $('#theatre', root).getBoundingClientRect(), top = $('.top').offsetHeight; if (r.top < top || r.top > innerHeight * .35) window.scrollTo({ top: scrollY + r.top - top - 6, behavior: still.matches ? 'auto' : 'smooth' }); }
  if (still.matches) { t = run.T.length; frameNow(); finish(); } else start();
}
function deeper(id, z) {
  const S0 = S, take = d => { if (id !== job) return; S0.more = d; if (!$('#result', root).hidden) result(); }, here = () => setTimeout(() => take({ factors: factors(S0, z), fields: everywhere(S0, prepare, D.geo) }), 60);
  try { worker ||= new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); worker.onmessage = e => { if (e.data.id === job) take(e.data); }; worker.onerror = () => { worker = null; here(); }; worker.postMessage({ id, A, B, geo: D.geo, opt: { ...opt }, z }); } catch { here(); }
}
const icon = p => p ? '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M7 5h4v14H7zM14 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M7 4.5v15l13-7.5z"/></svg>';
function button() { const b = $('#pp', root); b.innerHTML = icon(playing); b.setAttribute('aria-label', playing ? 'Pause' : 'Play'); }
function start() { playing = true; lastTime = 0; button(); requestAnimationFrame(loop); }
function pause() { playing = false; if (map) button(); }
function loop(now) {
  if (!playing || !run) return; if (root.hidden) return pause(); const n = run.T.length, ms = Math.min(1100, Math.max(330, 16000 / n)), dt = lastTime ? Math.min(60, now - lastTime) : 0; lastTime = now; t = Math.min(n, t + dt * speed / ms); frameNow();
  if (t >= n) { pause(); finish(); } else requestAnimationFrame(loop);
}
function frameNow() {
  if (!run || !$('.stage', root).clientWidth) return; map.render(t); const w = Math.min(run.T.length, Math.ceil(t)); $('#sl', root).value = t; if (w === seenWeek) return; seenWeek = w;
  $('#wk', root).textContent = w ? `Week ${w}` : ''; bars(false, w); if (run.preview) return; const past = run.ev.filter(e => e.w <= w && !e.end), e = past.at(-1); if (e && t < run.T.length) $('#now', root).innerHTML = `<p class="${e.s || 'n'}">${e.w ? `<b>Week ${e.w}</b> ` : ''}${esc(e.t)}</p>`;
}
function finish() {
  const r = outcome(S, run.z); $('#theatre', root).classList.add('ended'); $('#now', root).innerHTML = `<div class="done ${run.z.win || 'n'}"><strong>${esc(r.head)}</strong><button type="button" class="btn" id="why">See why</button></div>`; $('#why', root).addEventListener('click', () => { const q = $('#result', root); q.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' }); q.focus({ preventScroll: true }); }); result(); $('#result', root).hidden = false;
}

// ---------- bars ----------
const thousand = x => x >= 1 ? num(x >= 100 ? Math.round(x / 10) * 10 : x) + ',000' : x > .05 ? num(x * 1000) : '0';
function metrics() {
  const f = run.war.field, T = run.T, s0 = T.start; if (f === 'sea') return [['Strength at sea', r => [r.sx, r.sy], v => num(v), [T[0].sx0, T[0].sy0]], ['Share of it left', r => [r.sx / r.sx0, r.sy / r.sy0], pct, [1, 1], 1]];
  const real = isReal(f), far = real && run.war.reach.type !== 'land', sw = f === 'attackB', two = (g, r) => sw ? [g(r.b), g(r.a)] : [g(r.a), g(r.b)], st = g => sw ? [g(s0.b), g(s0.a)] : [g(s0.a), g(s0.b)], ashore = r => far && !r.landed;
  const close = r => { const x = (r.x || 0) / r.D, a = real ? (ashore(r) ? 0 : r.a.strain) : Math.max(r.a.strain, -x), b = Math.max(ashore(r) ? 0 : r.b.strain, x, real && r.a.sup > .75 ? r.dmg : 0); return (sw ? [b, a] : [a, b]).map(v => Math.min(1, Math.max(0, v))); }, m = [];
  m.push([far ? 'Soldiers on the ground there' : 'Soldiers in the fight', r => far ? (sw ? [r.b.T, ashore(r) ? 0 : r.a.T] : [ashore(r) ? 0 : r.a.T, r.b.T]) : two(q => q.T, r), thousand, far ? (sw ? [s0.b.T, 0] : [0, s0.b.T]) : st(q => q.T)]);
  if (!far) m.push(['Tanks and artillery', r => two(q => q.F, r), v => num(v), st(q => q.F)]); m.push([far ? 'Drone firepower on the ground there' : 'Drone firepower', r => two(q => q.Dr, r), v => num(v), far ? (sw ? [s0.b.Dr, 0] : [0, s0.b.Dr]) : st(q => q.Dr)], ['Combat aircraft', r => two(q => q.A, r), v => num(v), st(q => q.A)]);
  if (far) m.push(['Strength at sea', r => sw ? [r.sy, r.sx] : [r.sx, r.sy], v => num(v), sw ? [T[0].sy0, T[0].sx0] : [T[0].sx0, T[0].sy0]]);
  m.push(['Weeks of ammunition in store', r => two(q => q.S, r), v => v < .05 ? 'none' : v < 10 ? v.toFixed(1) : num(v), st(q => q.S)], ['Control of the sky', r => two(q => q.sup, r), pct, [0, 0], 1], ['How close to collapse', close, pct, [0, 0], 1]); return m;
}
let M = [];
function bars(first, w = 0) {
  if (first) { M = metrics().map(m => { let top = m[4] || Math.max(1e-6, ...(m[3] || [0])); if (!m[4]) for (const r of run.T) top = Math.max(top, ...m[1](r)); return [...m.slice(0, 4), top]; });
    $('#bars', root).innerHTML = `<div class="bh"><b><i class="sym a"></i>${esc(A.name)}</b><b>${esc(B.name)}<i class="sym b"></i></b></div>` + M.map(([l]) => `<div class="b2"><b class="va"></b><span>${l}</span><b class="vb"></b><i class="ba"><i></i></i><i class="bb"><i></i></i></div>`).join(''); }
  const row = w ? run.T[w - 1] : null; $$('.b2', root).forEach((e, i) => { const [, get, fmt, st, top] = M[i], v = row ? get(row) : st; e.children[0].textContent = fmt(v[0]); e.children[2].textContent = fmt(v[1]); e.children[3].firstChild.style.width = Math.min(100, v[0] / top * 100) + '%'; e.children[4].firstChild.style.width = Math.min(100, v[1] / top * 100) + '%'; });
}

// ---------- the explanation ----------
function result() {
  const z = run.z, r = outcome(S, z), E = S.ends, mine = E.find(e => e.runs.some(q => q[0] === run.seed)), top = E[0], L = leftOut(S), m = S.more, f = opt.field, sure = top.share > .995;
  const sideName = c => c === 'A' ? A : B, stack = o => `<i class="stk" role="img" aria-label="${esc(A.name)} ${pct(o.A)}, no winner ${pct(o.none)}, stopped for nuclear risk ${pct(o.nuke)}, ${esc(B.name)} ${pct(o.B)}"><i class="A" style="width:${o.A * 100}%"></i><i class="n" style="width:${o.none * 100}%"></i><i class="k" style="width:${o.nuke * 100}%"></i><i class="B" style="width:${o.B * 100}%"></i></i>`;
  const verdict = o => { const best = [['A', o.A], ['B', o.B], ['none', o.none], ['nuke', o.nuke]].sort((p, q) => q[1] - p[1])[0], real = isReal(o.field), { a } = roles(A, B, o.field); return best[0] === 'nuke' ? `Stops at nuclear risk in ${pct(best[1])}` : best[0] === 'none' ? `No winner in ${pct(best[1])}` : real && best[0] !== a ? `${sideName(best[0]).name} holds in ${pct(best[1])}` : `${sideName(best[0]).name} wins ${pct(best[1])}`; };
  $('#result', root).innerHTML = `
  <div class="verdict"><h2>${esc(r.head)}</h2><p class="lead">${esc(r.body)}</p>
    <p class="note">${mine === top ? (sure ? `All ${RUNS} runs ended this way.` : `This is the most common ending, in ${pct(top.share)} of ${RUNS} runs. The run shown is a typical one.`) : `This is a less common ending, in ${mine.share < .005 ? 'fewer than 1%' : pct(mine.share)} of ${RUNS} runs. The most common one is: ${esc(top.label)} (${pct(top.share)}).`}</p></div>
  <div class="rgrid"><div>
    <section><h3>What decided it</h3>${!m ? '<p class="note">Working it out…</p>' : `${mine !== top ? '<p class="note">This part explains the most common ending.</p>' : ''}<p class="note">${esc(m.factors.intro)}</p><ol class="why2">${m.factors.top.map(q => `<li><b>${esc(q.name)}</b><p>${esc(q.text)}</p>${q.what ? `<p class="wh">${esc(q.what)}</p>` : ''}</li>`).join('')}</ol>${[m.factors.but, m.factors.need].filter(Boolean).map(q => `<p>${esc(q)}</p>`).join('')}`}</section>
    <section><h3>How ${RUNS} runs ended</h3><p class="note">Each run changes the luck and the true strength of both sides a little, because public counts are uncertain. Tap an ending to watch a run that ends that way.</p>
      <div class="ends">${E.map(e => `<button type="button" data-end="${e.key}"><span>${esc(e.label)}</span><b>${e.share < .005 ? '<1%' : pct(e.share)}</b><i class="bar"><i class="${e.side}" style="width:${Math.max(.6, e.share * 100)}%"></i></i></button>`).join('')}</div>
      <p><button type="button" class="btn ghost" data-again="1">Play another run</button></p>${E.filter(e => e.side === top.side).reduce((t, e) => t + e.share, 0) > .95 ? '<p class="note">Almost every run has the same winner. That means the gap is large in this model. It does not make the result certain in reality.</p>' : ''}</section>
  </div><div>
    <section><h3>Key moments</h3><ol class="tl">${run.ev.map(e => `<li class="${e.s || 'n'}"><b>${e.w ? 'Week ' + e.w : 'Start'}</b><span>${esc(e.t)}</span></li>`).join('')}</ol></section>
    <section><h3>The same two on other battlefields</h3>${!m ? '<p class="note">Working it out…</p>' : `<div class="flds">${m.fields.filter(o => o.field !== f).map(o => `<button type="button" data-field="${o.field}"><span>${esc(fieldName(A, B, o.field))}</span><b>${esc(verdict(o))}</b>${stack(o)}</button>`).join('')}</div><p class="note">Blue shows wins for ${esc(the(A))}, red wins for ${esc(the(B))}. Grey means no winner${S.odds.nuclearA + S.odds.nuclearB || m.fields.some(o => o.nuke) ? ', and stripes mean that the run stopped at nuclear risk' : ''}. Tap a battlefield to play it.</p>`}</section>
    <section><h3>What this leaves out</h3>${L.note ? `<p>${esc(L.note)}</p>` : ''}${L.sides.map(q => `<p>${esc(q.text)}</p>${q.al.length ? `<ul class="who">${q.al.map(([n, p]) => `<li>${esc(n)} <b>${p}%</b></li>`).join('')}</ul>` : ''}`).join('')}${L.tested ? `<p>${esc(L.tested)}</p>` : ''}<p class="note">${L.sides.some(q => q.al.length) ? 'The percentages are this site’s own estimates. ' : ''}The model also ignores leaders, weather, terrorism, sanctions and what happens after the fighting ends.</p></section>
  </div></div>
  <p class="links">More about <a href="#nation-${A.iso.toLowerCase()}">${esc(the(A))}</a>, <a href="#nation-${B.iso.toLowerCase()}">${esc(the(B))}</a> and <a href="#method">how the model works</a>.</p>`;
}
