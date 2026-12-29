// View 2: choose two nations and the conditions, press Go, watch a typical run and read why it ended that way.
import { $, $$, esc, f1, num, pct, ord, flag, the, The, loadTheatre } from './util.js';
import { stuck, aside } from './header.js';
import { prepare, play, crossing, atFront } from './engine.js';
import { outcome, events, leftOut, isReal, roles, fieldName, when } from './explain.js';
import { capitalFalls, chain, store, open as openTrade } from './story.js';
import { RIVALS, neighbours, rivalry, preset } from './pairs.js';
import { BattleMap } from './battlemap.js';
import { keyIcon, smallIcon } from './symbols.js';
import { reason } from './why.js';
import { pos, Pos, k } from './explain.js';
import { jobs } from './worker.js';
import { info } from './how.js';

const RUNS = 400, SPEEDS = [.25, .5, 1, 2, 4], still = matchMedia('(prefers-reduced-motion: reduce)');
const DEFAULT = { field: 'plains', weeks: 260, first: null, help: false, drones: 1, nuclear: true, cause: 'clash', counter: 'auto', world: true };
let D, root, map, atlas, A, B, opt = { ...DEFAULT }, S = null, run = null, t = 0, playing = false, speed = 1, lastTime = 0, pairKey = '', job = 0, calls = 0, worker, seenWeek = -1, asked = null, held = 0, stop = null, stops = true; const waiting = new Map();
try { stops = localStorage.getItem('stops') !== 'off'; } catch { /* private window: the choice is not kept */ }

export async function simulate(el, data, isoA, isoB) {
  D = data; root = el; const fresh = !map; if (fresh) build();
  const a = D.by[isoA], b = D.by[isoB], ok = n => n && n.rank <= 50, key = isoA + isoB;
  if (fresh && !ok(a)) { A = D.by.KOR; B = D.by.PRK; opt = usual(); await setup(); }
  else if (ok(a) && key !== pairKey) { A = a; B = ok(b) && b !== a ? b : D.top.find(n => n !== a); opt = usual(); await setup(); }
  else requestAnimationFrame(frameNow);
  pairKey = key;
}
/** The conditions a pair starts with: those of a known rivalry, or an attack across the border between neighbours. Ukraine fights with foreign weapons today. */
const usual = () => { const q = rivalry(A.iso, B.iso); return { ...DEFAULT, field: near() ? 'attackA' : 'plains', help: A.iso === 'UKR' || B.iso === 'UKR', ...(q ? preset(q, A.iso) : {}) }; };
const near = () => D.geo.land.has([A.iso, B.iso].sort().join('-')) || D.geo.narrow.has([A.iso, B.iso].sort().join('-'));

// ---------- the form ----------
function build() {
  const names = [...D.top].sort((x, y) => x.name.localeCompare(y.name)).map(n => `<option value="${n.iso}">${flag(n.iso)} ${esc(n.name)}</option>`).join('');
  const seg = (name, items) => `<div class="seg opts">${items.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}"><span>${l}</span></label>`).join('')}</div>`, menu = groups => groups.map(g => `<optgroup label="${esc(g.group)}">${g.items.map(q => `<option value="${q.a}-${q.b}">${esc(D.by[q.a].name)} v ${esc(D.by[q.b].name)}</option>`).join('')}</optgroup>`).join('');
  root.innerHTML = `
  <div class="wrap simhead"><h1>Simulate a war between two nations ${info}</h1><p class="lead">Choose two nations, then press Go. The war can last up to five years, and it stops at the key moments to show what happened, why, and what follows.</p></div>
  <div class="wrap sim">
    <form class="setup" id="setup">
      <div class="menus"><label class="f"><span>Known rivalries</span><select id="rv"><option value="">Choose a rivalry</option>${menu(RIVALS)}</select></label>
        <label class="f"><span>Neighbours, by continent</span><select id="nb"><option value="">Choose two neighbours</option>${menu(neighbours(D))}</select></label></div>
      <div class="pair"><label class="pick a"><span><i class="sym a"></i>Blue side</span><select id="sa">${names}</select><small id="ra"></small></label>
        <button type="button" class="swap" id="swap" aria-label="Swap the two sides"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/></svg></button>
        <label class="pick b"><span><i class="sym b"></i>Red side</span><select id="sb">${names}</select><small id="rb"></small></label><p class="hint about" data-h="about"></p></div>
      <fieldset><legend>Battlefield</legend><div class="cards">${['attackA', 'attackB', 'plains', 'mountains', 'sea'].map(f => `<label><input type="radio" name="field" value="${f}"><span><b data-t="${f}"></b><small data-d="${f}"></small></span></label>`).join('')}</div></fieldset>
      <fieldset data-f="cause"><legend>What sets off the war</legend>${seg('cause', [['grab', 'An unprovoked attack'], ['clash', 'A clash that grows'], ['answer', 'An answer to an attack']])}<p class="hint" data-h="cause"></p></fieldset>
      <fieldset><legend>Length of the war</legend>${seg('weeks', [[13, '3 months'], [26, '6 months'], [52, '1 year'], [104, '2 years'], [260, '5 years']])}<p class="hint" data-h="weeks"></p></fieldset>
      <details class="more"><summary><b>More conditions</b><small id="ms"></small></summary><div>
        <fieldset data-f="counter"><legend>If the defender gains the upper hand</legend>${seg('counter', [['auto', 'The model decides'], ['yes', 'Invades back'], ['no', 'Stops at the border']])}<p class="hint" data-h="counter"></p></fieldset>
        <fieldset><legend>Blockade and sanctions</legend>${seg('world', [['1', 'Included'], ['', 'Left out']])}<p class="hint" data-h="world"></p></fieldset>
        <fieldset><legend>Help from partners</legend>${seg('help', [['', 'None'], ['1', 'Weapons, no soldiers']])}<p class="hint" data-h="help"></p></fieldset>
        <fieldset data-f="first"><legend>First strike</legend>${seg('first', [['', 'Both ready'], ['A', '<i data-n="A"></i>'], ['B', '<i data-n="B"></i>']])}<p class="hint" data-h="first"></p></fieldset>
        <fieldset><legend>Number of drones</legend>${seg('drones', [[1, 'As today'], [2, 'Twice as many']])}</fieldset>
        <fieldset data-f="nuclear"><legend>Nuclear weapons</legend>${seg('nuclear', [['1', 'Stop at nuclear risk'], ['', 'Leave them out']])}<p class="hint" data-h="nuclear"></p></fieldset>
      </div></details>
      <div class="gobar"><button class="btn go" type="submit">Go</button></div>
    </form>
    <section class="theatre" id="theatre" aria-label="The war">
      <div class="tt"><h2 id="tt"></h2><p id="ts"></p>${info}</div>
      <details class="key"><summary id="ks"></summary><div class="kb" id="kb"></div></details>
      <div class="stage"><canvas id="cv" role="img"></canvas></div>
      <div class="ctl">
        <div class="line"><div class="ticks" id="ticks" aria-hidden="true"></div><input type="range" id="sl" min="0" max="1" step="0.02" value="0" aria-label="Week of the war"></div>
        <button type="button" class="pp" id="pp"></button><b class="wk" id="wk"></b>
        <select class="sp" id="sp" aria-label="Speed">${SPEEDS.map(x => `<option value="${x}"${x === 1 ? ' selected' : ''}>${x}×</option>`).join('')}</select>
        <div class="vt" id="vt" role="group" aria-label="Show below the map"><button type="button" data-tab="moment" aria-pressed="false" disabled>Key moment</button><button type="button" data-tab="stats" aria-pressed="true">Stats</button></div>
      </div>
      <div class="board" id="board">
        <div class="now" id="now" aria-live="polite"></div>
        <div class="bars" id="bars"></div>
        <div class="stop" id="stop" tabindex="-1" role="region" aria-label="Key moment"></div>
        <div class="ask" id="ask" tabindex="-1" role="region" aria-label="Explanation"></div>
      </div>
    </section>
  </div>
  <div class="wrap"><section id="result" class="result" tabindex="-1" hidden></section></div>`;
  map = new BattleMap($('#cv', root)); const f = $('#setup', root);
  $('#sa', root).addEventListener('change', e => { const n = D.by[e.target.value]; if (n === B) B = A; A = n; picked(); }); $('#sb', root).addEventListener('change', e => { const n = D.by[e.target.value]; if (n === A) A = B; B = n; picked(); });
  $('#swap', root).addEventListener('click', () => { [A, B] = [B, A]; opt.field = { attackA: 'attackB', attackB: 'attackA' }[opt.field] || opt.field; if (opt.first) opt.first = opt.first === 'A' ? 'B' : 'A'; changed(); });
  for (const id of ['#rv', '#nb']) $(id, root).addEventListener('change', e => { e.stopPropagation(); if (!e.target.value) return setup(); const [x, y] = e.target.value.split('-'); A = D.by[x]; B = D.by[y]; opt = usual(); changed(); });
  f.addEventListener('change', e => { const { name, value } = e.target; if (!name) return; opt[name] = name === 'weeks' || name === 'drones' ? +value : name === 'first' ? value || null : ['field', 'cause', 'counter'].includes(name) ? value : !!value; setup(); });
  f.addEventListener('submit', e => { e.preventDefault(); go(); });
  $('#pp', root).addEventListener('click', () => { if (!run || run.preview) return go(); if (stop) return resume(); if (playing) return pause(); if (t >= run.T.length) { t = 0; run.next = 0; } start(); });
  $('#sl', root).addEventListener('input', e => { pause(); if (asked?.ev) shut(false); if (stop) leave(); t = +e.target.value; aim(); frameNow(); }); $('#sp', root).addEventListener('change', e => { speed = +e.target.value; });
  $('#vt', root).addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) tab(b.dataset.tab); });
  $('#result', root).addEventListener('click', e => { const b = e.target.closest('[data-end],[data-again],[data-field],[data-watch]'); if (!b) return; if (b.dataset.watch) { toMap(); return look(run.ev[b.dataset.watch], false); } if (b.dataset.field) { opt.field = b.dataset.field; setup().then(() => go()); return; } const r = b.dataset.end ? S.ends.find(q => q.key === b.dataset.end) : null, seed = r ? r.runs[Math.floor(Math.random() * r.runs.length)][0] : S.odds.runs[Math.floor(Math.random() * RUNS)][0]; show(seed); });
  $('#board', root).addEventListener('click', e => { const b = e.target.closest('[data-why],[data-ev],[data-step],.x'); if (!b) return; if (b.classList.contains('x')) shut(); else if (b.dataset.step) step(+b.dataset.step); else if (b.dataset.ev) { const ev = run.ev[b.dataset.ev]; open(ev.y[0], b, ev); } else open(b.dataset.why, b); });
  $('#board', root).addEventListener('change', e => { if (!e.target.matches('.sw input')) return; stops = e.target.checked; try { localStorage.setItem('stops', stops ? 'on' : 'off'); } catch { /* not kept */ } });
  $('#board', root).addEventListener('pointerdown', e => { if (!e.button && e.target.closest('.b2,.whyb')) held = performance.now() + 4000; }); // the war stands still while a finger rests on a number or on "Why?"
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { if (held) held = performance.now() + 250; });
  $('#board', root).addEventListener('keydown', e => { if (e.key === 'Escape') { if (asked) shut(); else if (stop) resume(); } });
  let w0 = 0; const st = $('.stage', root); new ResizeObserver(() => { const w = st.clientWidth; if (w && w !== w0) { w0 = w; redraw(); } }).observe(st);
  addEventListener('resize', () => { if (run && !asked && st.clientWidth === w0 && Math.abs(room() - st.offsetHeight) > 24) redraw(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
}
function redraw() { if (run) { if (stop) leave(); fit(); map.load(run.war); key(); seenWeek = -1; frameNow(); } }
let ruler;
/** The height that is left for the map, so that title, map, controls, banner and all numbers fit on one screen. */
function room() {
  if (!ruler) { ruler = document.createElement('div'); ruler.className = 'ruler'; document.body.append(ruler); }
  const st = $('.stage', root), small = innerWidth < 700, screen = small ? Math.min(ruler.offsetHeight, innerWidth * 1.82) : ruler.offsetHeight, kb = $('#kb', root), rest = $('#theatre', root).offsetHeight - st.offsetHeight - (kb.parentNode.open ? kb.offsetHeight : 0), least = small ? 200 : screen < 600 ? 200 : 236, most = small ? innerWidth * .82 : 560;
  return Math.round(Math.max(least, Math.min(most, screen - (small ? 8 : stuck() + 20) - rest)));
}
function fit() { if (asked) shut(false); $('.stage', root).style.height = room() + 'px'; }
/** New nations keep the chosen conditions, but help is switched on where it is the normal state today. */
function picked() { if (A.iso === 'UKR' || B.iso === 'UKR') opt.help = true; changed(); }
function changed() { history.replaceState(null, '', `#simulate-${A.iso.toLowerCase()}-${B.iso.toLowerCase()}`); pairKey = A.iso + B.iso; setup(); }

/** Writes the current choices into the form and shows the battlefield before the war. */
async function setup() {
  pause(); if (stop) leave(); $('#sa', root).value = A.iso; $('#sb', root).value = B.iso; for (const [q, n] of [['#ra', A], ['#rb', B]]) $(q, root).textContent = `${ord(n.rank)} with ${f1(n.total)} points`; const f = opt.field, real = isReal(f), { at, de } = roles(A, B, f), nA = A.star > 0, nB = B.star > 0;
  for (const id of ['#rv', '#nb']) { const l = $(id, root), v = [A.iso + '-' + B.iso, B.iso + '-' + A.iso].find(k => $(`option[value="${k}"]`, l)); l.value = v || ''; }
  const T = { attackA: `Real map: ${the(A)} attacks`, attackB: `Real map: ${the(B)} attacks`, plains: 'Open plains', mountains: 'Mountains', sea: 'Islands and sea' }, X = { attackA: `${The(B)} is invaded across the real border and distance, and can strike back.`, attackB: `${The(A)} is invaded across the real border and distance, and can strike back.`, plains: 'Flat, neutral ground. The two armies meet head on.', mountains: 'Neutral high ground. Tanks count for less and soldiers for more.', sea: 'Neutral water. Ships, aircraft and missiles fight for control.' };
  for (const k in T) { $(`[data-t="${k}"]`, root).textContent = T[k]; $(`[data-d="${k}"]`, root).textContent = X[k]; } $('[data-n="A"]', root).textContent = A.name; $('[data-n="B"]', root).textContent = B.name;
  if (real) opt.first = null; const val = { field: f, cause: opt.cause, counter: opt.counter, world: opt.world ? '1' : '', weeks: opt.weeks, first: opt.first || '', help: opt.help ? '1' : '', drones: opt.drones, nuclear: opt.nuclear ? '1' : '' }; for (const k in val) $$(`input[name="${k}"]`, root).forEach(i => { i.checked = i.value === String(val[k]); });
  const hint = (k, s) => { const h = $(`[data-h="${k}"]`, root); h.textContent = s; h.hidden = !s; }, noNuke = f === 'sea' ? 'A battle at sea does not threaten a home country, so this choice has no effect here.' : nA || nB ? '' : 'Neither nation has nuclear weapons.';
  $('[data-f="first"]', root).disabled = real; hint('first', real ? `On the real map ${the(at)} starts the war.` : 'The other side loses some aircraft and air defences on the ground.'); if (!real && !opt.first) hint('first', ''); $('[data-f="nuclear"]', root).disabled = !!noNuke; hint('nuclear', noNuke || (opt.nuclear ? 'The run stops when a nuclear state is close to collapse.' : ''));
  hint('weeks', f === 'sea' && opt.weeks > 26 ? 'The model ends a war at sea after six months at the latest.' : opt.weeks > 52 ? 'After the first year factories grow, damage is repaired and people grow tired of the war.' : ''); const lose = { UKR: 'Without help, Ukraine also loses the foreign money, missiles and shells that keep the army going today.', ISR: 'Without help, Israel also loses the American interceptors and early warnings that stop many missiles today.' }; hint('help', [A, B].some(n => lose[n.iso]) && !opt.help ? [A, B].map(n => lose[n.iso]).filter(Boolean).join(' ') : opt.help && real && opt.world && opt.cause === 'grab' ? `Partners do not help ${the(at)} much after an unprovoked attack.` : '');
  S = prepare(A, B, D.geo, { ...opt }); const cut = n => pct(S.san[n === A ? 0 : 1].lost), q = rivalry(A.iso, B.iso), k2 = [A.iso, B.iso].sort().join('-');
  hint('about', q ? q.about : D.geo.land.has(k2) ? 'They have a common border.' : D.geo.narrow.has(k2) ? 'A narrow stretch of sea lies between them.' : `About ${num(Math.round(S.rab.d / 100) * 100)} km lie between them.`);
  for (const k of ['cause', 'counter']) $(`[data-f="${k}"]`, root).disabled = !real; const guilt = { grab: `Most of the world blames ${the(at)}. Sanctions are strong, and the defenders fight with more determination.`, clash: 'Other countries blame both sides, so sanctions stay limited.', answer: `${The(at)} strikes back after an attack on its own people. Many countries understand that, and part of the blame falls on ${the(de)}.` }[opt.cause];
  hint('cause', !real ? 'This counts only on the real map, where one side attacks the other.' : opt.world ? `${guilt} In this war, sanctions would stop about ${cut(at)} of ${pos(at)} foreign trade and ${cut(de)} of ${pos(de)}.` : guilt);
  const odds = crossing(de, at, { ...opt }); hint('counter', !real ? 'On neutral ground both sides can advance.' : opt.counter === 'no' ? `${Pos(de)} army never enters ${the(at)}.` : opt.counter === 'yes' ? `${Pos(de)} army enters ${the(at)} as soon as it is strong enough.` : `${The(de)} would then invade ${the(at)} in about ${pct(odds)} of the runs. The will to fight, the cause of the war${at.star && opt.nuclear ? ' and the nuclear weapons of the attacker' : ''} decide that.`);
  hint('world', opt.world ? real ? 'The stronger fleet closes the enemy’s ports, and other countries stop trading with the side they blame.' : 'The stronger navy stops part of the other side’s trade by sea.' : 'Trade goes on as in peace, apart from a general loss.');
  $('#ms', root).textContent = [real && { auto: 'the defender may invade back', yes: 'the defender invades back', no: 'the defender stops at the border' }[opt.counter], opt.world ? 'blockade and sanctions count' : 'no blockade or sanctions', opt.help ? 'partners send weapons' : 'no help from partners', opt.first && `${(opt.first === 'A' ? A : B).name} strikes first`, opt.drones > 1 && 'twice as many drones', !noNuke && (opt.nuclear ? 'the run stops at nuclear risk' : 'nuclear weapons are left out')].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase());
  $('#result', root).hidden = true; $('#theatre', root).classList.remove('ended'); await stage(1, true); $('#now', root).innerHTML = '<p>The forces are in place. Press Go to start the war, or tap a number to see what is behind it.</p>';
}
/** Fights one run in the model and prepares the map and the bars for it. */
async function stage(seed, preview) {
  const T = [], s = S, set = s.opt.goal; if (preview) s.opt.goal = set ?? 0; const z = play(s, seed, T, preview ? 0 : 1), f = s.opt.field; s.opt.goal = set; if (isReal(f) && !atlas) { try { atlas = await loadTheatre(); } catch { $('#now', root).innerHTML = '<p>The map did not load. Check your connection, or choose another battlefield.</p>'; return false; } } if (s !== S) return false;
  const war = { A: s.A, B: s.B, field: f, trace: T, end: z, reach: f === 'attackB' ? s.rba : s.rab, back: f === 'attackB' ? s.rab : s.rba, map: atlas, seed }, { at, de } = roles(A, B, f), n = T.length; run = { T, z, war, seed, preview, ev: preview ? [] : events(s, T, z), next: 0 }; t = 0; seenWeek = -1; if (stop) leave();
  $('#sl', root).max = n; $('#sl', root).disabled = preview; $('#tt', root).textContent = isReal(f) ? `${The(at)} attacks ${the(de)}` : `${A.name} v ${B.name}`; $('#ts', root).textContent = isReal(f) ? '' : fieldName(A, B, f); $('#cv', root).setAttribute('aria-label', `Map of the war between ${the(A)} and ${the(B)}. ${fieldName(A, B, f)}.`);
  bars(true); fit(); map.load(war); key(); if (!preview && isReal(f)) fallen(); $('#ticks', root).innerHTML = run.ev.filter(e => e.w && !e.end).map(e => `<i class="${e.s || 'n'}${e.stop ? ' st' : ''}" style="--x:${((e.w - .5) / n).toFixed(4)}"></i>`).join(''); frameNow(); return true;
}

// ---------- running ----------
async function go() {
  if (worker && waiting.size) { worker.terminate(); worker = undefined; waiting.clear(); } const id = ++job, args = { A, B, geo: D.geo, opt: { ...opt }, runs: RUNS }; pause(); const s = S = prepare(A, B, D.geo, { ...opt }); $('#result', root).hidden = true; $('#theatre', root).classList.remove('ended'); $('#now', root).innerHTML = `<p>Fighting this war ${RUNS} times to find a typical run…</p>`; toMap();
  const r = await ask('run', args); if (id !== job || s !== S) return; Object.assign(S, r, { more: null }); ask('why', { ...args, z: S.ends[0].typical }).then(d => { if (id !== job) return; s.more = d; if (!$('#result', root).hidden) result(); });
  if (await stage(S.ends[0].seed, false)) begin();
}
async function show(seed) { pause(); $('#result', root).hidden = true; toMap(); if (await stage(seed, false)) begin(); }
/** Brings the whole war into view. On a phone it fills the screen, so the header steps aside. */
function toMap() { if (innerWidth < 700) aside(); const r = $('#theatre', root).getBoundingClientRect(), top = stuck(); if (r.top < top - 1 || r.bottom > innerHeight + 2 || innerWidth < 700) window.scrollTo({ top: scrollY + r.top - top - 6, behavior: still.matches ? 'auto' : 'smooth' }); }
function begin() {
  $('#theatre', root).classList.remove('ended'); run.next = 0; if (still.matches) { t = run.T.length; frameNow(); finish(); } else start();
}
/** Hands a long calculation to the background. Browsers without that feature do it on this page. */
function ask(name, args) {
  const id = ++calls, here = () => new Promise(done => setTimeout(() => done(jobs[name](args)), 40)); if (worker === null) return here();
  try { if (!worker) { worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); worker.onmessage = e => { waiting.get(e.data.id)?.done(e.data.out); waiting.delete(e.data.id); }; worker.onerror = () => { worker = null; for (const q of waiting.values()) q.again(); waiting.clear(); }; }
    return new Promise(done => { waiting.set(id, { done, again: () => here().then(done) }); worker.postMessage({ id, job: name, ...args }); }); } catch { worker = null; return here(); }
}
const arrow = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
const icon = p => p ? '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M7 5h4v14H7zM14 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M7 4.5v15l13-7.5z"/></svg>';
function button() { const b = $('#pp', root); b.innerHTML = icon(playing) + (stop ? '<span>Continue</span>' : ''); b.setAttribute('aria-label', playing ? 'Pause' : stop ? 'Continue' : 'Start'); }
function start() { playing = true; lastTime = 0; button(); requestAnimationFrame(loop); }
function pause() { playing = false; if (map) button(); }
function loop(now) {
  if (!playing || !run) return; if (root.hidden) return pause(); if (held > now) { lastTime = 0; return requestAnimationFrame(loop); } const n = run.T.length, ms = n > 52 ? (16000 + (n - 52) * 50) / n : Math.min(1100, Math.max(330, 16000 / n)), dt = lastTime ? Math.min(60, now - lastTime) : 0; lastTime = now; t = Math.min(n, t + dt * speed / ms);
  const e = stops && run.ev.slice(run.next).find(q => q.stop); if (e && t >= slowFrom(e)) { t = Math.max(slowFrom(e), 0); run.next = run.ev.indexOf(e) + 1; return look(e, true); }
  frameNow(); if (t >= n) { pause(); finish(); } else requestAnimationFrame(loop);
}
function frameNow() {
  if (!run || !$('.stage', root).clientWidth) return; map.render(t, stop?.show); if (!stop && !playing && map.cam && map.cam.k !== 1) requestAnimationFrame(() => { if (!stop && !playing) frameNow(); }); const n = run.T.length, w = Math.min(n, Math.ceil(t)), sl = $('#sl', root); sl.value = t; sl.style.setProperty('--x', t / n); if (w === seenWeek) return; seenWeek = w;
  const len = S.opt.weeks, now = w ? when(w, len) : 'Start'; $('#wk', root).textContent = now; sl.setAttribute('aria-valuetext', now); bars(false, w); if (asked && !asked.ev) answer(); $('[data-tab="moment"]', root).disabled = !stop && !lastStop(w); if (run.preview) return;
  const i = run.ev.findLastIndex(e => e.w <= w && !e.end), e = run.ev[i]; if (!e || t >= n) return; let p = $('#now p', root);
  if (p?.ev !== e) { // the line is rebuilt only when the event changes, so that the "Why?" button never vanishes under a finger
    $('#now', root).innerHTML = `<p class="${e.s || 'n'}">${e.w ? `<b>${when(e.w, len)}</b> ` : ''}${esc(e.b || e.t)}</p>${e.y ? `<button type="button" class="whyb" data-ev="${i}" aria-label="Why? ${esc(e.b || e.t)}">Why?</button>` : ''}`; p = $('#now p', root); p.ev = e; }
  p.classList.remove('sm'); if (p.scrollHeight > p.clientHeight + 2) p.classList.add('sm');
}
function finish() {
  const r = outcome(S, run.z); $('#theatre', root).classList.add('ended'); $('#now', root).innerHTML = `<div class="done ${run.z.win || 'n'}"><strong>${esc(r.head)}</strong><button type="button" class="btn" id="why">See why</button></div>`; const h = $('#now strong', root); if (h.offsetHeight > $('#now', root).clientHeight - 2) h.classList.add('sm'); $('#why', root).addEventListener('click', () => { const q = $('#result', root); q.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' }); q.focus({ preventScroll: true }); }); result(); $('#result', root).hidden = false;
}

// ---------- the key moments: the war slows down, the map moves in, and a card explains what happened ----------
/** The map starts to replay a key moment a little before it is reached. */
const slowFrom = e => { const i = run.ev.indexOf(e), was = run.ev.slice(0, i).findLast(q => q.stop)?.w || 0, n = run.T.length; return Math.max(e.w - (n > 60 ? 5 : 2), Math.min(was, e.w - .5), 0); };
/** Pauses that lie ahead of the point in time on the screen. */
function aim() { const i = run.ev.findIndex(e => e.stop && slowFrom(e) >= t - .01); run.next = i < 0 ? run.ev.length : i; }
/** The last key moment that the war has reached. */
const lastStop = w => run && !run.preview ? run.ev.findLast(q => q.stop && q.w <= w) : null;
/** Switches the space below the map between the key moment and the stats. The war stays where it is. */
function tab(v) {
  if (v === 'moment' && !stop) { const e = lastStop(Math.min(run.T.length, Math.ceil(t))); if (e) look(e, true, t); return; }
  if (asked) shut(false); $('#theatre', root).classList.toggle('moment', !!stop && v === 'moment'); $$('#vt button', root).forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === (stop ? v : 'stats'))); if (stop && v === 'moment') trim();
}
/** Goes to the key moment before or after this one. `back` remembers how far the war had come. */
function step(d) { const all = run.ev.filter(q => q.stop), e = all[all.indexOf(stop.e) + d], far = Math.max(stop.back || 0, stop.go ? stop.e.w : 0); if (e) look(e, stop.go, e.w < far ? far : 0); }
function look(e, go, back = 0) {
  pause(); if (asked) shut(false); if (!$('#theatre', root).classList.contains('ended')) $('#theatre', root).classList.remove('ended'); const all = run.ev.filter(q => q.stop), first = all.filter(q => q.stop.part), S1 = e.stop, a = slowFrom(e), n = run.T.length; run.next = run.ev.indexOf(e) + 1;
  stop = { e, a, go, back, t0: 0, show: { ...S1.focus, tick: 0 } }; const turns = all.filter(q => !q.stop.part), place = S1.part ? `The opening, part ${first.indexOf(e) + 1} of ${first.length}` : `Key moment ${turns.indexOf(e) + 1} of ${turns.length}`, at = w => w ? when(w, S.opt.weeks) : 'Start';
  $('#stop', root).innerHTML = `<div class="ah"><div><small>${at(e.w)}. ${place}</small><h3>${esc(S1.title)}</h3></div><div class="steps"><button type="button" data-step="-1" aria-label="Key moment before this one"${all[0] === e ? ' disabled' : ''}>${arrow(-1)}</button><button type="button" data-step="1" aria-label="Next key moment"${all.at(-1) === e ? ' disabled' : ''}>${arrow(1)}</button></div></div><div class="sg"><p>${esc(S1.text)}</p>
    <table class="ft"><thead><tr><th scope="col">${S.opt.weeks > 52 && S1.from ? 'Last stop → now' : S1.from ? `Week ${S1.from} → ${e.w}` : `Start → week ${e.w}`}</th><th scope="col"><i class="sym a"></i>${esc(A.name)}</th><th scope="col"><i class="sym b"></i>${esc(B.name)}</th></tr></thead><tbody>${S1.facts.map(([l, a0, a1, b0, b1]) => `<tr><th scope="row">${l}</th>${[[a0, a1], [b0, b1]].map(([u, v]) => `<td>${u === v ? `<b>${esc(v)}</b>` : `<span>${esc(u)} →</span> <b>${esc(v)}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table>
    <p class="nx"><b>What follows.</b> ${esc(S1.next)}</p></div><div class="sf">${e.y ? `<button type="button" class="whyb" data-ev="${run.ev.indexOf(e)}">Why?</button>` : ''}<label class="sw"><input type="checkbox"${stops ? ' checked' : ''}><span>Stop at key moments</span></label></div>`;
  $('#theatre', root).classList.add('stopping'); button(); tab('moment'); $('#stop', root).focus({ preventScroll: true }); if (still.matches) { t = e.w; stop.show = { ...S1.focus, tick: 1.4, calm: true }; frameNow(); } else requestAnimationFrame(replay);
  if (e.w > n) t = n;
}
/** Shows the weeks before the moment in slow motion. Then the scene stays alive until the reader goes on. */
/** On a small screen the card leaves out the least important rows, so that map and card fit together. */
function trim() { if (innerWidth >= 700) return; const box = $('#stop', root); box.classList.remove('tight'); const top = $('#theatre', root).getBoundingClientRect().top, l = $$('tbody tr', box); while (l.length > 1 && box.getBoundingClientRect().bottom - top > ruler.offsetHeight - 8) l.splice(-2, 1)[0].remove(); box.classList.toggle('tight', box.getBoundingClientRect().bottom - top > ruler.offsetHeight - 8); }
function replay(now) {
  if (!stop || root.hidden) return; const q = stop; q.t0 ||= now; const s = (now - q.t0) / 1000, u = Math.min(1, s / 3.6), T = Math.min(run.T.length - .001, q.e.w); t = q.a + (T - q.a) * u * u * (3 - 2 * u); q.show.tick = s; frameNow(); if (s < 90) requestAnimationFrame(replay);
}
function leave() { stop = null; $('#theatre', root).classList.remove('stopping', 'moment'); tab('stats'); button(); }
function resume() { const q = stop; if (!q) return; if (asked) shut(false); t = Math.min(run.T.length - .001, Math.max(q.e.w, q.back)); aim(); leave(); if (q.go || t < run.T.length - 1) start(); else frameNow(); }

// ---------- the numbers ----------
const thousand = x => x < .05 ? '0' : k(x), crowd = x => x >= 1000 ? `${(x / 1000).toFixed(2)} billion` : `${x >= 20 ? num(x) : f1(x).replace('.0', '')} million`;
/** The rows below the map. id: the question in why.js that explains the row. get: the two values in a week. first: the values at the start. top: a fixed full length of the bar. */
function metrics() {
  const f = run.war.field, T = run.T, s0 = T.start, ships = n => n.assets.major + n.assets.cap, less = (n, r) => [n[0] * r.sx / r.sx0, n[1] * r.sy / r.sy0], people = { id: 'pop', name: 'Population', get: () => [A.pop, B.pop], show: crowd, first: [A.pop, B.pop] };
  if (f === 'sea') { const n = [ships(A), ships(B)], a = [s0.a.A, s0.b.A]; return [people, { id: 'ships', name: 'Warships and submarines', get: r => less(n, r), show: num, first: n }, { id: 'ships', name: 'Combat aircraft', get: r => less(a, r), show: num, first: a }, { id: 'ships', name: 'Strength at sea that is left', get: r => [r.sx / r.sx0, r.sy / r.sy0], show: pct, first: [1, 1], top: 1 }]; }
  const real = isReal(f), far = real && run.war.reach.type !== 'land', hill = f === 'mountains', sw = f === 'attackB', two = (g, r) => sw ? [g(r.b), g(r.a)] : [g(r.a), g(r.b)], st = g => two(g, s0), away = r => far && !r.landed, side = (a, b) => sw ? [b, a] : [a, b];
  const close = r => side(...r.c).map(v => Math.min(1, Math.max(0, v))), m = [people];
  m.push({ id: 'men', name: 'Soldiers in the ground fight', get: r => side(away(r) ? 0 : atFront(r.a.T), atFront(r.b.T)), show: thousand, first: side(far ? 0 : s0.a.T, s0.b.T) }, { id: 'lost', name: 'Casualties', get: r => two(q => q.lost, r), show: thousand, first: [0, 0] });
  if (!far) m.push({ id: 'guns', name: 'Tanks and artillery', get: r => two(q => q.F, r), show: num, first: st(q => q.F * (hill ? .35 : 1)) }); m.push({ id: 'dro', name: 'Drones, counted in tanks', get: r => side(away(r) ? 0 : r.a.Dr, r.b.Dr), show: num, first: side(far ? 0 : s0.a.Dr * (hill ? .75 : 1), s0.b.Dr * (hill ? .75 : 1)) }, { id: 'air', name: 'Combat aircraft', get: r => two(q => q.A, r), show: num, first: st(q => q.A) });
  if (real) { const { at, de } = roles(A, B, f), n = [ships(at) * run.war.reach.navy, ships(de) * run.war.back.fleet], g = v => side(v[0], v[1]); if (n[0] + n[1] > .5 && (!far || run.war.reach.navy > .02)) m.push({ id: 'ships', name: 'Warships and submarines', get: r => g(less(n, r)), show: num, first: g(n) }); }
  m.push({ id: 'ammo', name: 'Weeks of ammunition in store', get: r => two(q => Math.min(52, q.S), r), show: store, first: st(q => q.S) }, { id: 'sky', name: 'Control of the sky', get: r => two(q => q.sup, r), show: pct, first: [0, 0], top: 1 }, { id: 'dmg', name: 'Damage from strikes', get: r => two(q => Math.min(1, q.hurt), r), show: pct, first: [0, 0], top: 1 }, ...(S.opt.world ? [{ id: 'trade', name: 'Trade still open', get: r => side(openTrade(r, 0), openTrade(r, 1)), show: pct, first: [1, 1], top: 1 }] : []), { id: 'end', name: 'How close to collapse', get: close, show: pct, first: [0, 0], top: 1 }); return m;
}
/** The key uses the same drawings as the map. Closed, it shows what one symbol stands for. Open, it explains every sign. */
function key() {
  const K = map.key(), amount = K.filter(q => q.amount), signs = K.filter(q => !q.amount), item = q => `<li><canvas data-k="${q.type}" data-s="${q.side}" aria-hidden="true"></canvas><span>${esc(q.text)}</span></li>`;
  $('#ks', root).innerHTML = amount.map(q => `<span class="k1"><canvas data-m="${q.type}" role="img" aria-label="One symbol: ${esc(q.text)}"></canvas><span aria-hidden="true"><span class="eq">= </span>${q.amount}</span></span>`).join('') + '<b>Key</b>';
  $('#kb', root).innerHTML = `<h3>One symbol on the map stands for</h3><ul>${amount.map(item).join('')}${amount.some(q => q.type === 'men') ? item({ type: 'part', side: 'a', text: 'Pale: part of that' }) : ''}</ul><h3>Other signs on the map</h3><ul>${signs.map(item).join('')}</ul>`;
  $$('#kb canvas', root).forEach(c => keyIcon(c, c.dataset.k, map.c, c.dataset.s)); $$('#ks canvas', root).forEach(c => smallIcon(c, c.dataset.m, map.c));
}
/** Adds the moments when the front reaches a capital. Where the capital is a goal of the main attack, the story already tells how it falls. */
function fallen() {
  const goals = run.T.start?.goals;
  for (const [c, soil, at] of [['a', 'b', map.capitalAt], ['b', 'a', map.homeAt]]) {
    if (goals?.[c]?.some(q => q[5] & 1)) continue;
    const r = run.T.find(q => q.landed && q.soil === soil && Math.abs(q.x) >= at && (c === 'a' ? q.x > 0 : q.x < 0)); if (!r) continue; const e = capitalFalls(S, run.T, r.w, c, r.D), gap = run.T.length > 60 ? 6 : 2; if (r.w >= run.z.week || run.ev.some(q => q.stop && Math.abs(q.w - r.w) < gap)) e.stop = null;
    const i = run.ev.findIndex(q => q.w > r.w || q.end); run.ev.splice(i < 0 ? run.ev.length : i, 0, e);
  } chain(S, run.T, run.ev);
}
let M = [];
function bars(first, w = 0) {
  if (first) {
    M = metrics().map(m => { let top = m.top || Math.max(1e-6, ...m.first); if (!m.top) for (const r of run.T) top = Math.max(top, ...m.get(r)); return { ...m, top }; });
    $('#bars', root).innerHTML = `<div class="bh"><b><i class="sym a"></i>${esc(A.name)}</b><small><span>Tap to see why</span></small><b>${esc(B.name)}<i class="sym b"></i></b></div>` + M.map(m => `<button type="button" class="b2" data-why="${m.id}"><i class="ba"></i><i class="bb"></i><b></b><span>${m.name}</span><b class="vb"></b></button>`).join('');
    $$('.b2', root).forEach((e, i) => { M[i].el = [...e.children]; });
  }
  const row = w ? run.T[w - 1] : null; for (const { get, show, first: v0, top, el } of M) { const v = row ? get(row) : v0; el[0].style.width = Math.min(50, v[0] / top * 50) + '%'; el[1].style.width = Math.min(50, v[1] / top * 50) + '%'; el[2].textContent = show(v[0]); el[4].textContent = show(v[1]); }
}

// ---------- why? ----------
/** Opens the explanation of a number or of a key moment in the place of the numbers. The war waits until it is closed. */
function open(topic, from, ev = null) { held = 0; const resume = playing || asked?.resume; pause(); asked = { topic, ev, resume, back: from.dataset.why ? `[data-why="${topic}"]` : '.whyb' }; answer(); $('#board', root).classList.add('asking'); $('#ask', root).focus({ preventScroll: true }); }
function shut(go = true) { if (!asked) return; const { resume, back } = asked; asked = null; $('#board', root).classList.remove('asking'); if (!go) return; $((stop && $('#theatre', root).classList.contains('moment') ? '#stop ' : '#bars,#now ').split(',').map(q => q.trim() + ' ' + back).join(','), root)?.focus({ preventScroll: true }); if (resume && !stop && t < run.T.length) start(); }
function answer() {
  const { topic, ev } = asked, w = ev ? ev.w : Math.min(run.T.length, Math.ceil(t)), q = reason(S, run, topic, w), side = ev?.y[1]; if (side) q.blocks.sort((a, b) => (b.c === side) - (a.c === side));
  $('#ask', root).innerHTML = `<div class="ah"><h3>${ev ? esc(ev.b || ev.t) : q.title}</h3><button type="button" class="x">Close</button></div><p class="what"><b>${w ? when(w, S.opt.weeks) : 'Start'}.</b> ${esc(q.what)}</p>${causes(q)}`;
}
/** The body of an explanation: one block per side, a table that compares both, or a list of conditions. */
function causes(q, only = null) {
  const bar = (l, i) => `<i style="flex-grow:${l[1].toFixed(4)}" class="s${i + 1}"></i>`, block = b => `<section class="${b.c}${b.own ? ' own' : ''}"><h4><i class="sym ${b.c.toLowerCase()}"></i>${esc(b.name)}<b>${esc(b.head)}</b></h4>${b.bar.length ? `<p class="by">${esc(b.by)}:</p><div class="mix" aria-hidden="true">${b.bar.map(bar).join('')}</div><ul class="leg">${b.bar.map(([l, v], i) => `<li><i class="s${i + 1}"></i>${esc(l)} <b>${pct(v)}</b></li>`).join('')}</ul>` : ''}${(b.meters || []).map(([l, v, on]) => `<div class="met${on ? '' : ' off'}"><span>${esc(l)}</span><b>${pct(v)}</b><i><i style="width:${v * 100}%"></i></i></div>`).join('')}${b.lines.length ? `<p>${esc(b.lines.join(' '))}</p>` : ''}</section>`;
  const list = q.blocks.filter(b => !only || b.c === only);
  return `${q.tests ? `<ul class="tests">${q.tests.map(([l, ok]) => `<li class="${ok ? 'yes' : 'no'}"><b>${ok ? 'Yes' : 'No'}</b>${esc(l)}</li>`).join('')}</ul>` : ''}${q.table ? `<table class="cmp"><thead><tr><td></td><th scope="col">${esc(A.name)}</th><th scope="col">${esc(B.name)}</th></tr></thead><tbody>${q.table.map(([l, a, b]) => `<tr><th scope="row">${esc(l)}</th><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table>` : ''}${list.length ? `<div class="sides">${list.map(block).join('')}</div>` : ''}${q.note ? `<p class="note">${esc(q.note)}</p>` : ''}`;
}

// ---------- the explanation ----------
/** The reason behind a key moment, closed until it is asked for. */
function deeper(e, i) { const q = reason(S, run, e.y[0], e.w), n = e.stop; return `${n ? `<button type="button" class="watch" data-watch="${i}">Watch this moment</button>` : ''}<details class="deep"><summary>Why?</summary><div>${n ? `<p>${esc(n.text)} ${esc(n.next)}</p>` : ''}${q.table || q.tests ? `<p>${esc(q.what)}</p>` : ''}${causes(q, e.y[1])}</div></details>`; }
function result() {
  const z = run.z, r = outcome(S, z), E = S.ends, mine = E.find(e => e.runs.some(q => q[0] === run.seed)), top = E[0], L = leftOut(S), m = S.more, f = opt.field, sure = top.share > .995;
  const sideName = c => c === 'A' ? A : B, stack = o => `<i class="stk" role="img" aria-label="${esc(A.name)} ${pct(o.A)}, no winner ${pct(o.none)}, stopped for nuclear risk ${pct(o.nuke)}, ${esc(B.name)} ${pct(o.B)}"><i class="A" style="width:${o.A * 100}%"></i><i class="n" style="width:${o.none * 100}%"></i><i class="k" style="width:${o.nuke * 100}%"></i><i class="B" style="width:${o.B * 100}%"></i></i>`;
  const verdict = o => { const best = [['A', o.A], ['B', o.B], ['none', o.none], ['nuke', o.nuke]].sort((p, q) => q[1] - p[1])[0], real = isReal(o.field), { a } = roles(A, B, o.field); return best[0] === 'nuke' ? `Stops at nuclear risk in ${pct(best[1])}` : best[0] === 'none' ? `No winner in ${pct(best[1])}` : real && best[0] !== a ? `${sideName(best[0]).name} prevails in ${pct(best[1])}` : `${sideName(best[0]).name} wins ${pct(best[1])}`; };
  $('#result', root).innerHTML = `
  <div class="verdict"><h2>${esc(r.head)}</h2><p class="lead">${esc(r.body)}</p>
    <p class="note">${mine === top ? (sure ? `All ${RUNS} runs ended this way.` : `This is the most common ending, in ${pct(top.share)} of ${RUNS} runs. The run shown is a typical one.`) : `This is a less common ending, in ${mine.share < .005 ? 'fewer than 1%' : pct(mine.share)} of ${RUNS} runs. The most common one is: ${esc(top.label)} (${pct(top.share)}).`}</p></div>
  <div class="rgrid"><div>
    <section><h3>What decided it</h3>${!m ? '<p class="note">Working it out…</p>' : `${mine !== top ? '<p class="note">This part explains the most common ending.</p>' : ''}<p class="note">${esc(m.factors.intro)}</p><ol class="why2">${m.factors.top.map(q => `<li><b>${esc(q.name)}</b><p>${esc(q.text)}</p>${q.what ? `<p class="wh">${esc(q.what)}</p>` : ''}</li>`).join('')}</ol>${[m.factors.but, m.factors.need].filter(Boolean).map(q => `<p>${esc(q)}</p>`).join('')}`}</section>
    <section><h3>How ${RUNS} runs ended</h3><p class="note">Each run changes the luck and the true strength of both sides a little, because public counts are uncertain. Tap an ending to watch a run that ends that way.</p>
      <div class="ends">${E.map(e => `<button type="button" data-end="${e.key}"><span>${esc(e.label)}</span><b>${e.share < .005 ? '<1%' : pct(e.share)}</b><i class="bar"><i class="${e.side}" style="width:${Math.max(.6, e.share * 100)}%"></i></i></button>`).join('')}</div>
      <p><button type="button" class="btn ghost" data-again="1">Simulate another run</button></p>${E.filter(e => e.side === top.side).reduce((t, e) => t + e.share, 0) > .95 ? '<p class="note">Almost every run has the same winner. That means the gap is large in this model. It does not make the result certain in reality.</p>' : ''}</section>
  </div><div>
    <section><h3>Key moments</h3><ol class="tl${S.opt.weeks > 52 ? ' long' : ''}">${run.ev.map((e, i) => `<li class="${e.s || 'n'}"><b>${e.w ? when(e.w, S.opt.weeks) : 'Start'}</b><div><span>${esc(e.t)}</span>${e.y ? deeper(e, i) : ''}</div></li>`).join('')}</ol></section>
    <section><h3>The same two on other battlefields</h3>${!m ? '<p class="note">Working it out…</p>' : `<div class="flds">${m.fields.filter(o => o.field !== f).map(o => `<button type="button" data-field="${o.field}"><span>${esc(fieldName(A, B, o.field))}</span><b>${esc(verdict(o))}</b>${stack(o)}</button>`).join('')}</div><p class="note">Blue shows wins for ${esc(the(A))}, red wins for ${esc(the(B))}. Grey means no winner${S.odds.nuclearA + S.odds.nuclearB || m.fields.some(o => o.nuke) ? ', and stripes mean that the run stopped at nuclear risk' : ''}. Tap a battlefield to simulate that war.</p>`}</section>
    <section><h3>What this leaves out</h3>${L.note ? `<p>${esc(L.note)}</p>` : ''}${L.sides.map(q => `<p>${esc(q.text)}</p>${q.al.length ? `<ul class="who">${q.al.map(([n, p]) => `<li>${esc(n)} <b>${p}%</b></li>`).join('')}</ul>` : ''}`).join('')}${L.tested ? `<p>${esc(L.tested)}</p>` : ''}<p class="note">${L.sides.some(q => q.al.length) ? 'The percentages are this site’s own estimates. ' : ''}The model also ignores leaders, weather, terrorism and what happens after the fighting ends.</p></section>
  </div></div>
  <p class="links">More about <a href="#nation-${A.iso.toLowerCase()}">${esc(the(A))}</a>, <a href="#nation-${B.iso.toLowerCase()}">${esc(the(B))}</a> and <a href="#how">how a simulated war works</a>.</p>`;
}
