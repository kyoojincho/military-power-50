// View 3: choose a region, how the war starts and who joins, press Go, and follow what every nation does.
import { $, $$, esc, pct, num, loadTheatre } from './util.js';
import { stuck, aside } from './header.js';
import { when, span } from './explain.js';
import { THEATRES } from './theatres.js';
import { cast, setUp, fight, START } from './region.js';
import { verdict, moments, doing, detail, the, The, cap, many } from './regionstory.js';
import { RegionMap, banner } from './regionmap.js';
import { keyIcon, smallIcon } from './symbols.js';
import { read } from './scenario.js';
import { jobs } from './worker.js';

const RUNS = 300, SPEEDS = [.25, .5, 1, 2, 4], still = matchMedia('(prefers-reduced-motion: reduce)');
let D, by, root, map, atlas, pick = { theatre: 'taiwan', scenario: 'invasion' }, opt = { ...START, join: {}, extra: {} }, S, run = null, ends = null, partners = null, t = 0, playing = false, speed = 1, last = 0, clock = 0, seen = -1, stop = null, asked = null, held = 0, job = 0, calls = 0, worker, stops = true; const waiting = new Map();
try { stops = localStorage.getItem('stops') !== 'off'; } catch { /* private window: the choice is not kept */ }
const T = () => THEATRES.find(q => q.id === pick.theatre), C = () => T().scenarios.find(q => q.id === pick.scenario);

export async function regional(el, data) { if (map) { redraw(); return; } D = data; root = el; by = cast(D.by); build(); await choose(); }

// ---------- the form ----------
const seg = (name, items) => `<div class="seg opts">${items.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}"><span>${l}</span></label>`).join('')}</div>`;
function build() {
  root.innerHTML = `
  <div class="wrap simhead"><h1>Play a war in a region</h1><p class="lead">Choose a region and how the war starts, then press Go. Partners can join on both sides, and you see what every nation does and what the war does to it.</p></div>
  <div class="wrap sim">
    <form class="setup" id="rset">
      <div class="menus one"><label class="f"><span>Region</span><select id="rt">${THEATRES.map(q => `<option value="${q.id}">${esc(q.name)}</option>`).join('')}</select></label></div><p class="hint" id="rlead"></p>
      <fieldset><legend>How the war starts</legend><div class="cards" id="rsc"></div></fieldset>
      <fieldset><legend>Before the first shot</legend>${seg('warning', [['surprise', 'A surprise'], ['warning', 'Weeks of warning']])}<p class="hint" data-h="warning"></p></fieldset>
      <fieldset id="rextra"></fieldset>
      <fieldset><legend>How far it goes</legend>${seg('far', [['open', 'No limits'], ['limited', 'Limited war']])}<p class="hint" data-h="far"></p></fieldset>
      <fieldset><legend>Length of the war</legend>${seg('weeks', [[13, '3 months'], [26, '6 months'], [52, '1 year'], [104, '2 years']])}</fieldset>
      <details class="more" id="rwho"><summary><b>Who joins</b><small id="rws"></small></summary><div id="rjoin"></div></details>
      <details class="more"><summary><b>Describe your own scenario</b><small>Type what happens in plain words.</small></summary><div><textarea id="rtext" rows="3" maxlength="400" aria-label="Your scenario" placeholder="For example: China blockades Taiwan for six months. Japan joins, but the United States stays out."></textarea><button type="button" class="btn ghost" id="rread">Use this text</button><div id="rfound" aria-live="polite"></div></div></details>
      <details class="more"><summary><b>More conditions</b><small id="rms"></small></summary><div><fieldset><legend>Sanctions</legend>${seg('world', [['1', 'Included'], ['', 'Left out']])}</fieldset><fieldset><legend>Nuclear weapons</legend>${seg('nuclear', [['1', 'Stop at nuclear risk'], ['', 'Leave them out']])}<p class="hint">Nuclear strikes are never simulated. With the rule on, a run stops when a nuclear state is close to collapse.</p></fieldset></div></details>
      <div class="gobar"><button class="btn go" type="submit">Go</button></div>
    </form>
    <section class="theatre reg" id="rth" aria-label="The regional war">
      <div class="tt"><h2 id="rtt"></h2></div>
      <details class="key"><summary><span class="k1"><i class="ring"></i>Ring and bar: how close to giving up</span><b>Key</b></summary><div class="kb" id="rkb"></div></details>
      <div class="stage"><canvas id="rcv" role="img"></canvas></div>
      <div class="ctl"><div class="line"><div class="ticks" id="rticks" aria-hidden="true"></div><input type="range" id="rsl" min="0" max="1" step="0.02" value="0" aria-label="Week of the war"></div><button type="button" class="pp" id="rpp"></button><b class="wk" id="rwk"></b><div class="seg sp" role="group" aria-label="Speed">${SPEEDS.map(x => `<button type="button" data-x="${x}" aria-pressed="${x === 1}">${x}×</button>`).join('')}</div></div>
      <div class="board" id="rboard"><div class="now" id="rnow" aria-live="polite"></div><div class="rows" id="rrows"></div><div class="strip" id="rstrip"></div><div class="stop" id="rstop" tabindex="-1" role="region" aria-label="Key moment"></div><div class="ask" id="rask" tabindex="-1" role="region" aria-label="One nation"></div></div>
    </section>
  </div>
  <div class="wrap"><section id="rres" class="result" tabindex="-1" hidden></section></div>`;
  map = new RegionMap($('#rcv', root)); const f = $('#rset', root);
  $('#rt', root).addEventListener('change', e => { pick = { theatre: e.target.value, scenario: THEATRES.find(q => q.id === e.target.value).scenarios[0].id }; opt = { ...opt, join: {}, extra: {} }; choose(); });
  f.addEventListener('change', e => { const { name, value } = e.target; if (!name) return; if (name === 'scenario') { pick.scenario = value; opt.join = {}; } else if (name.startsWith('join-')) { const i = name.slice(5); if (value) opt.join[i] = value; else delete opt.join[i]; } else if (name.startsWith('extra-')) opt.extra = { ...opt.extra, [name.slice(6)]: value }; else opt[name] = name === 'weeks' ? +value : ['nuclear', 'world'].includes(name) ? !!value : value; choose(); });
  f.addEventListener('submit', e => { e.preventDefault(); go(); }); $('#rtext', root).addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#rread', root).click(); } });
  $('#rread', root).addEventListener('click', () => { const q = read($('#rtext', root).value, by), out = $('#rfound', root); if (!q) { out.innerHTML = '<p class="hint">No region of this page fits this text. The page has six regions: Taiwan, Korea, the Baltic states and Finland, the Gulf and Iran, India and Pakistan, and the South China Sea. For a war between two other nations, use the <a href="#simulate">1v1 page</a>.</p>'; return; } pick = { theatre: q.theatre, scenario: q.scenario }; opt = { ...START, ...q.opt, join: q.opt.join || {}, extra: q.opt.extra || {} }; choose(); out.innerHTML = `<p class="hint">This is what the page understood. Change anything above, or press Go.</p><ul class="found">${q.found.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; });
  $('#rpp', root).addEventListener('click', () => { if (!run) return go(); if (stop) return resume(); if (playing) return pause(); if (t >= run.T.length) { t = 0; run.next = 0; } start(); });
  $('#rsl', root).addEventListener('input', e => { pause(); if (asked) shut(false); if (stop) leave(); t = +e.target.value; aim(); frame(); }); $$('.sp button', root).forEach(b => b.addEventListener('click', () => { speed = +b.dataset.x; $$('.sp button', root).forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  $('#rboard', root).addEventListener('click', e => { const b = e.target.closest('[data-nation],[data-ev],[data-go],.x'); if (!b) return; if (b.classList.contains('x')) shut(); else if (b.dataset.go) resume(); else if (b.dataset.ev) look(run.ev[b.dataset.ev], playing); else open(b.dataset.nation, b); });
  $('#rboard', root).addEventListener('change', e => { if (!e.target.matches('.sw input')) return; stops = e.target.checked; try { localStorage.setItem('stops', stops ? 'on' : 'off'); } catch { /* not kept */ } }); $('#rboard', root).addEventListener('keydown', e => { if (e.key === 'Escape') { if (asked) shut(); else if (stop) resume(); } });
  $('#rboard', root).addEventListener('pointerdown', e => { if (!e.button && e.target.closest('.nr,.whyb')) held = performance.now() + 4000; }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { if (held) held = performance.now() + 250; });
  $('#rcv', root).addEventListener('click', e => { const r = e.target.getBoundingClientRect(), i = map.hit(e.clientX - r.left, e.clientY - r.top); if (i) open(i, $(`[data-nation="${i}"]`, root)); });
  $('#rres', root).addEventListener('click', e => { const b = e.target.closest('[data-end],[data-again],[data-watch],[data-nation]'); if (!b) return; if (b.dataset.watch) { toMap(); return look(run.ev[b.dataset.watch], false); } if (b.dataset.nation) { toMap(); return open(b.dataset.nation, b); } const g = b.dataset.end ? ends.list.find(q => q.key === b.dataset.end).seeds : ends.list.flatMap(q => q.seeds); show(g[Math.floor(Math.random() * g.length)]); });
  let w0 = 0; const st = $('.stage', root); new ResizeObserver(() => { const w = st.clientWidth; if (w && w !== w0) { w0 = w; redraw(); } }).observe(st); addEventListener('resize', () => { if (S && !asked && st.clientWidth === w0 && w0 && Math.abs(room() - st.offsetHeight) > 24) redraw(); }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
}
/** Shows the choices, the partners with their chances, and the region before the war. */
async function choose() {
  pause(); if (stop) leave(); if (asked) shut(false); const q = T(), c = C(); S = setUp(by, q.id, c.id, opt); run = null; ends = null; partners = null; t = 0; job++; $('#rres', root).hidden = true; $('#rth', root).classList.remove('ended');
  $('#rt', root).value = q.id; $('#rlead', root).textContent = q.lead; $('#rsc', root).innerHTML = q.scenarios.map(s => `<label><input type="radio" name="scenario" value="${s.id}"${s === c ? ' checked' : ''}><span><b>${esc(s.name)}</b><small>${esc(s.text)}</small></span></label>`).join('');
  const x = $('#rextra', root); x.hidden = !q.extra; if (q.extra) x.innerHTML = `<legend>${esc(q.extra.name)}</legend>${seg('extra-' + q.extra.id, q.extra.items)}<p class="hint">${esc(q.extra.hint[opt.extra[q.extra.id] || q.extra.items[0][0]])}</p>`;
  const set = (name, v) => $$(`input[name="${name}"]`, root).forEach(i => { i.checked = i.value === String(v); }); set('warning', opt.warning); set('far', opt.far); set('weeks', opt.weeks); set('world', opt.world === false ? '' : '1'); set('nuclear', opt.nuclear ? '1' : ''); if (q.extra) set('extra-' + q.extra.id, opt.extra[q.extra.id] || q.extra.items[0][0]);
  $('[data-h="warning"]', root).textContent = opt.warning === 'surprise' ? `${The(S.D.n)} ${many(S.D.n) ? 'lose' : 'loses'} some aircraft and air defences on the ground, and partners start from their bases at home.` : 'Reservists are already called up, and partners have sent the first ships and aircraft.'; $('[data-h="far"]', root).textContent = opt.far === 'open' ? 'Strikes can hit the homeland of every nation, and the attacked side may cross the border.' : 'Both sides spare the attacker’s homeland, and no army crosses into it.';
  const P = S.N.filter(n => !n.role && !n.help), base = n => { const v = c.p[n.iso]; return typeof v === 'number' ? v : v?.base || 0; }, chance = n => { const v = c.p[n.iso]; return n.first ? 'In the war from the start' : `Chance of joining: ${pct(base(n))}${v?.with ? ', higher if others join' : v?.struck || v?.deep || v?.close ? ', higher as the war goes on' : ''}`; };
  $('#rjoin', root).innerHTML = [['blue', `On ${the(S.N.find(n => n.role && n.side === 'blue').n)}’s side`], ['red', `On ${the(S.N.find(n => n.role && n.side === 'red').n)}’s side`]].map(([side, title]) => { const l = P.filter(n => n.side === side); return l.length ? `<h4 class="${side === 'blue' ? 'a' : 'b'}"><i class="sym ${side === 'blue' ? 'a' : 'b'}"></i>${esc(title.replace('s’s', 's’'))}</h4>${l.map(n => `<div class="jn"><span><b>${banner(n.iso)} ${esc(cap(the(n.n)))}</b><small>${esc(chance(n))}</small></span>${n.first ? '' : seg('join-' + n.iso, [['', 'By chance'], ['in', 'Joins'], ['out', 'Stays out']])}</div>`).join('')}` : ''; }).join(''); for (const n of P) if (!n.first) set('join-' + n.iso, opt.join[n.iso] || '');
  const ins = Object.keys(opt.join).filter(i => opt.join[i] === 'in').map(i => by[i].name), outs = Object.keys(opt.join).filter(i => opt.join[i] === 'out').map(i => by[i].name); $('#rws', root).textContent = [ins.length && `Joins: ${ins.join(', ')}.`, outs.length && `Stays out: ${outs.join(', ')}.`].filter(Boolean).join(' ') || `${P.filter(n => !n.first).length} partners decide by chance. You can decide for them.`;
  $('#rms', root).textContent = `${opt.world === false ? 'No sanctions' : 'Sanctions count'}, ${opt.nuclear ? 'the run stops at nuclear risk' : 'nuclear weapons are left out'}.`;
  $('#rtt', root).textContent = c.name; $('#rcv', root).setAttribute('aria-label', `Map of ${q.name}`); $('#rticks', root).innerHTML = ''; $('#rsl', root).disabled = true; $('#rsl', root).value = 0; $('#rsl', root).style.setProperty('--x', 0); $('#rwk', root).textContent = 'Start'; rows(true); fit();
  if (!atlas) { try { atlas = await loadTheatre(); } catch { $('#rnow', root).innerHTML = '<p>The map did not load. Check your connection and reload the page.</p>'; return; } }
  map.load(S, null, atlas); key(); $('#rnow', root).innerHTML = '<p>Press Go to start the war, or tap a flag to see why that nation might join.</p>'; seen = -1; frame();
}
function redraw() { if (!S || !atlas || !$('.stage', root).clientWidth) return; if (stop) leave(); fit(); map.load(S, run, atlas); key(); seen = -1; frame(); }
let ruler;
/** The height that is left for the map, so that title, map, controls, banner and all nations fit on one screen. */
function room() {
  if (!ruler) { ruler = document.createElement('div'); ruler.className = 'ruler'; document.body.append(ruler); } const st = $('.stage', root), small = innerWidth < 700, screen = small ? Math.min(ruler.offsetHeight, innerWidth * 1.82) : ruler.offsetHeight, kb = $('#rkb', root), rest = Math.max(small ? 0 : 415, $('#rth', root).offsetHeight - st.offsetHeight - (kb.parentNode.open ? kb.offsetHeight : 0)); return Math.round(Math.max(small ? 236 : 300, Math.min(small ? Math.max(236, Math.min(innerWidth * .8, screen - 460)) : 560, screen - (small ? 8 : stuck() + 20) - rest)));
}
function fit() { if (asked) shut(false); $('.stage', root).style.height = room() + 'px'; }
function key() {
  const l = [['flag', 'A nation. Dashed ring: not in the war'], ['men', 'Soldiers at a front', 'a'], ['sea', 'Warships. More ships: stronger at sea', 'a'], ['hit', 'Strike that hits', 'a'], ['shot', 'Strike shot down', 'a'], ['burn', 'Strike damage'], ['front', 'Front line'], ['taken', 'Land taken', 'b'], ['lock', 'Ports or straits closed', 'b'], ['crate', 'Weapons and goods from a friend']], k = $('#rkb', root);
  k.innerHTML = `<ul>${l.map(([a, b, s]) => `<li>${a === 'flag' ? '<i class="ring big"></i>' : a === 'crate' ? '<i class="crate"></i>' : `<canvas data-k="${a}" data-s="${s || 'a'}" aria-hidden="true"></canvas>`}<span>${b}</span></li>`).join('')}</ul>`; $$('canvas', k).forEach(c => keyIcon(c, c.dataset.k, map.c, c.dataset.s));
}

// ---------- running ----------
function ask(name, args) {
  const id = ++calls, here = () => new Promise(done => setTimeout(() => done(jobs[name](args)), 40)); if (worker === null) return here();
  try { if (!worker) { worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); worker.onmessage = e => { waiting.get(e.data.id)?.done(e.data.out); waiting.delete(e.data.id); }; worker.onerror = () => { worker = null; for (const q of waiting.values()) q.again(); waiting.clear(); }; } return new Promise(done => { waiting.set(id, { done, again: () => here().then(done) }); worker.postMessage({ id, job: name, ...args }); }); } catch { worker = null; return here(); }
}
const people = () => Object.fromEntries(S.N.map(q => [q.iso, q.n]));
async function go() {
  await choose(); const id = job, args = { nations: people(), tid: pick.theatre, sid: pick.scenario, opt: structuredClone(opt), runs: RUNS }; $('#rnow', root).innerHTML = `<p>Fighting this war ${RUNS} times to find a typical run…</p>`; toMap();
  const r = await ask('region', args); if (id !== job) return; ends = r; ask('partners', args).then(p => { if (id !== job) return; partners = p; if (!$('#rres', root).hidden) result(); }); play(r.list[0].seed);
}
function show(seed) { pause(); $('#rres', root).hidden = true; toMap(); play(seed); }
function play(seed) {
  const TR = [], z = fight(S, seed, TR); run = { T: TR, z, seed, ev: moments(S, TR, z), next: 0 }; t = 0; seen = -1; clock = 0; $('#rth', root).classList.remove('ended'); if (stop) leave(); if (asked) shut(false); const n = TR.length, sl = $('#rsl', root); sl.max = n; sl.disabled = false; rows(true); fit(); map.load(S, run, atlas);
  $('#rticks', root).innerHTML = run.ev.filter(e => e.w && !e.end).map(e => `<i class="${e.s === 'a' ? 'A' : e.s === 'b' ? 'B' : 'n'}${e.stop ? ' st' : ''}" style="--x:${((e.w - .5) / n).toFixed(4)}"></i>`).join(''); if (still.matches) { t = n; frame(); finish(); } else start();
}
function toMap() { if (innerWidth < 700) aside(); const r = $('#rth', root).getBoundingClientRect(), top = stuck(); if (r.top < top - 1 || r.bottom > innerHeight + 2 || innerWidth < 700) window.scrollTo({ top: scrollY + r.top - top - 6, behavior: still.matches ? 'auto' : 'smooth' }); }
const icon = p => p ? '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M7 5h4v14H7zM14 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M7 4.5v15l13-7.5z"/></svg>';
function button() { const b = $('#rpp', root); b.innerHTML = icon(playing); b.setAttribute('aria-label', playing ? 'Pause' : stop ? 'Continue' : 'Play'); }
function start() { playing = true; last = 0; button(); requestAnimationFrame(loop); }
function pause() { playing = false; if (map) button(); }
function loop(now) {
  if (!playing || !run) return; if (root.hidden) return pause(); if (held > now) { last = 0; return requestAnimationFrame(loop); } const n = run.T.length, ms = Math.min(1200, Math.max(n > 60 ? 260 : 420, 22000 / n)), dt = last ? Math.min(60, now - last) : 0; last = now; clock += dt / 1000; t = Math.min(n, t + dt * speed / ms);
  const e = stops && run.ev.slice(run.next).find(q => q.stop); if (e && t >= slowFrom(e)) { t = Math.max(0, slowFrom(e)); run.next = run.ev.indexOf(e) + 1; return look(e, true); } frame(); if (t >= n) { pause(); finish(); } else requestAnimationFrame(loop);
}
function frame() {
  if (!S || !atlas || !$('.stage', root).clientWidth) return; map.render(t, clock, stop?.show); if (!stop && !playing && map.cam && map.cam.k !== 1) requestAnimationFrame(() => { if (!stop && !playing) frame(); }); if (!run) return;
  const n = run.T.length, w = Math.min(n, Math.ceil(t)), sl = $('#rsl', root); sl.value = t; sl.style.setProperty('--x', t / n); if (w === seen) return; seen = w; const at = w ? when(w, opt.weeks) : 'Start'; $('#rwk', root).textContent = at; sl.setAttribute('aria-valuetext', at); rows(false, w); if (asked) answer();
  const i = run.ev.findLastIndex(e => e.w <= w && !e.end), e = run.ev[i]; if (!e || t >= n) return; const p = $('#rnow p', root); if (p?.ev === e) return; $('#rnow', root).innerHTML = `<p class="${e.s === 'a' ? 'A' : e.s === 'b' ? 'B' : 'n'}">${e.w ? `<b>${when(e.w, opt.weeks)}</b> ` : ''}${esc(e.t)}</p>${e.stop ? `<button type="button" class="whyb" data-ev="${i}" aria-label="Look closer: ${esc(e.t)}">Look closer</button>` : ''}`; const q = $('#rnow p', root); q.ev = e; if (q.scrollHeight > q.clientHeight + 2) q.classList.add('sm');
}
function finish() {
  const v = verdict(S, run.z, run.T); $('#rth', root).classList.add('ended'); $('#rnow', root).innerHTML = `<div class="done ${v.side === 'blue' ? 'A' : v.side === 'red' ? 'B' : 'n'}"><strong>${esc(v.head)}</strong><button type="button" class="btn" id="rwhy">See why</button></div>`; const h = $('#rnow strong', root); if (h.offsetHeight > $('#rnow', root).clientHeight - 2) h.classList.add('sm');
  $('#rwhy', root).addEventListener('click', () => { const q = $('#rres', root); q.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' }); q.focus({ preventScroll: true }); }); result(); $('#rres', root).hidden = false;
}

// ---------- key moments ----------
const slowFrom = e => { const was = run.ev.slice(0, run.ev.indexOf(e)).findLast(q => q.stop)?.w || 0; return Math.max(e.w - (run.T.length > 60 ? 4 : 2), Math.min(was, e.w - .5), 0); };
function aim() { const i = run.ev.findIndex(e => e.stop && slowFrom(e) >= t - .01); run.next = i < 0 ? run.ev.length : i; }
function look(e, go) {
  pause(); if (asked) shut(false); const all = run.ev.filter(q => q.stop), first = all.filter(q => q.stop.part), turns = all.filter(q => !q.stop.part), Q = e.stop, n = run.T.length, at = w => w ? when(w, opt.weeks) : 'Start', names = ['blue', 'red'].map(s => `${the(S.N.find(q => q.role && q.side === s).n)}`); run.next = run.ev.indexOf(e) + 1; stop = { e, a: slowFrom(e), go, t0: 0, show: { ...Q.focus, tick: 0 } };
  $('#rstop', root).innerHTML = `<div class="ah"><div><small>${at(e.w)}. ${Q.part ? `The opening, part ${first.indexOf(e) + 1} of ${first.length}` : `Turning point ${turns.indexOf(e) + 1} of ${turns.length}`}</small><h3>${esc(Q.title)}</h3></div><button type="button" class="btn" data-go="1">Continue</button></div><div class="sg"><p>${esc(Q.text)}</p>
    <table class="ft"><thead><tr><th scope="col">${opt.weeks > 52 && Q.from ? 'Last stop → now' : Q.from ? `Week ${Q.from} → ${e.w}` : `Start → week ${e.w}`}</th>${names.map((x, i) => `<th scope="col"><i class="sym ${i ? 'b' : 'a'}"></i>${esc(cap(x))}</th>`).join('')}</tr></thead><tbody>${Q.facts.map(([l, a0, a1, b0, b1]) => `<tr><th scope="row">${l}</th>${[[a0, a1], [b0, b1]].map(([u, v]) => `<td>${u === v ? `<b>${esc(v)}</b>` : `<span>${esc(u)} →</span> <b>${esc(v)}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table>
    <p class="nx"><b>What follows.</b> ${esc(Q.next)}</p></div><div class="sf"><span class="hint">Numbers include partners</span><label class="sw"><input type="checkbox"${stops ? ' checked' : ''}><span>Stop at key moments</span></label></div>`;
  $('#rth', root).classList.add('stopping'); trim(); $('#rstop', root).focus({ preventScroll: true }); button(); if (still.matches) { t = Math.min(n, e.w); stop.show = { ...Q.focus, tick: 1.4, calm: true }; frame(); } else requestAnimationFrame(replay);
}
/** On a small screen the card leaves out the least important rows, so that map and card fit together. */
function trim() { if (innerWidth >= 700) return; const box = $('#rstop', root), top = $('#rth', root).getBoundingClientRect().top, l = $$('tbody tr', box); while (l.length > 2 && box.getBoundingClientRect().bottom - top > ruler.offsetHeight - 8) l.splice(-2, 1)[0].remove(); }
function replay(now) { if (!stop || root.hidden) return; const q = stop; q.t0 ||= now; const s = (now - q.t0) / 1000, u = Math.min(1, s / 3.4), end = Math.min(run.T.length - .001, q.e.w); t = q.a + (end - q.a) * u * u * (3 - 2 * u); clock += q.last ? Math.min(.06, s - q.last) : 0; q.last = s; q.show.tick = s; frame(); if (s < 90) requestAnimationFrame(replay); }
function leave() { stop = null; $('#rth', root).classList.remove('stopping'); button(); }
function resume() { const q = stop; if (!q) return; if (asked) shut(false); t = Math.min(run.T.length - .001, q.e.w); leave(); if (q.go || t < run.T.length - 1) start(); else frame(); }

// ---------- one row per nation ----------
let R = []; const rh = () => innerWidth < 700 ? R.top > 10 ? 22 : R.top > 8 ? 24 : R.top > 5 ? 28 : 32 : 29;
function rows(first, w = 0) {
  const row = run && w ? run.T[w - 1] : null; if (first || !R.length || R.S !== S) {
    const rank = q => (q.role ? 0 : q.first ? 1 : q.help ? 3 : 2) * 1000 - q.n.total * Math.max(q.who.a || 0, q.who.n || 0); const L = ['blue', 'red'].flatMap(s => S.N.map((q, i) => [q, i]).filter(([q]) => q.side === s).sort((a, b) => rank(a[0]) - rank(b[0])));
    $('#rrows', root).innerHTML = L.map(([q]) => `<button type="button" class="nr ${q.side === 'blue' ? 'a' : 'b'}" data-nation="${q.iso}"><span class="fl">${banner(q.iso)}</span><b>${esc(short(q.n.name))}</b><span class="do"></span><i class="gg"><i></i></i></button>`).join(''); R = $$('.nr', root).map((e, j) => ({ e, i: L[j][1], q: L[j][0] })); R.S = S;
    $('#rstrip', root).innerHTML = '<span></span>' + L.map(([q]) => `<button type="button" data-nation="${q.iso}" class="${q.side === 'blue' ? 'a' : 'b'}" aria-label="${esc(q.n.name)}">${banner(q.iso)}</button>`).join(''); R.wait = $$('#rstrip button', root); R.word = $('#rstrip span', root);
  }
  if (first) { const ever = q => q.first || (run ? run.T.at(-1).who[S.N.indexOf(q)].in : opt.join[q.iso] === 'in'); const n = ['blue', 'red'].map(s => R.filter(x => x.q.side === s && ever(x.q)).length); R.top = innerWidth < 900 ? n[0] + n[1] : n[0] + n[1] === 2 ? 1 : Math.ceil(n[0] / 2) + Math.ceil(n[1] / 2); $('#rrows', root).style.setProperty('--rh', rh() + 'px'); $('#rrows', root).style.minHeight = R.top * (rh() + 2) - 2 + 'px'; }
  let waiting = 0; const long = []; for (const [j, { e, i, q }] of R.entries()) { const x = row?.who[i], on = x ? x.in && !x.out : q.first, c = x ? Math.min(1, x.c || 0) : 0; const seenHere = x ? x.in : q.first || opt.join[q.iso] === 'in'; e.hidden = !seenHere; R.wait[j].hidden = seenHere; if (!seenHere) waiting++; e.classList.toggle('off', !on); e.classList.toggle('gone', !!x?.out); const s = row ? doing(S, row, i) : q.role === 'attacker' ? 'Attacks' : q.role ? 'Is attacked' : q.first ? 'In the war from the start' : q.help ? 'Sends weapons and goods' : opt.join[q.iso] === 'in' ? 'Will join' : opt.join[q.iso] === 'out' ? 'Will stay out' : 'Could join', d = $('.do', e); if (d.full !== s) { d.full = s; d.textContent = s; if (row && s.includes(', ')) long.push([d, i]); } const g = $('.gg', e); g.firstChild.style.width = c * 100 + '%'; g.hidden = !on; e.setAttribute('aria-label', `${q.n.name}. ${s}.${on ? ` ${pct(c)} of the way to giving up.` : ''}`); }
  const shown = R.filter(x => !x.e.hidden), red = shown.find(x => x.q.side === 'red'); for (const x of R) x.e.classList.toggle('turn', x === red && shown.length > 2);
  const wide = d => { const g = document.createRange(); g.selectNodeContents(d); return g.getBoundingClientRect().width > d.getBoundingClientRect().width + .1; }; for (const [d, i] of long.filter(([d]) => wide(d))) d.textContent = doing(S, row, i, 1);      // too long for this screen: only the main action
  R.word.textContent = run ? 'Not fighting:' : 'Could join or help:'; $('#rstrip', root).hidden = !waiting;
}
/** Opens one nation in the place of the rows. The war waits. */
function open(iso, from) { held = 0; const resumeIt = playing || asked?.resume; pause(); if (stop) leave(); asked = { iso, resume: resumeIt }; answer(); $('#rboard', root).classList.add('asking'); $('#rask', root).focus({ preventScroll: true }); }
function shut(go = true) { if (!asked) return; const { resume: r, iso } = asked; asked = null; $('#rboard', root).classList.remove('asking'); if (!go) return; $$(`#rboard [data-nation="${iso}"]`, root).find(e => !e.hidden)?.focus({ preventScroll: true }); if (r && run && t < run.T.length) start(); }
function answer() {
  const w = run ? Math.min(run.T.length, Math.ceil(t)) : 0, d = detail(S, run?.T || [], w, asked.iso, run?.ev || []), c = d.q.side === 'blue' ? 'A' : 'B', p = d.chance ?? (d.q.first || d.q.help ? null : (v => typeof v === 'number' ? v : v?.base || 0)(S.C.p[d.q.iso]));
  $('#rask', root).innerHTML = `<div class="ah"><h3>${banner(d.q.iso)} ${esc(d.name)}</h3><button type="button" class="x">Close</button></div><p class="what"><b>${w ? when(w, opt.weeks) : 'Start'}.</b> ${esc(d.status)}${d.acts.length ? ' ' + esc(d.acts.join(' ')) : ''}</p>
    ${d.pro || d.reason || d.doubts ? `<dl class="pc">${d.reason ? `<div><dt>Why it fights</dt><dd>${esc(d.reason)}</dd></div>`.replace('Why it fights', d.q.help ? 'Why this side' : 'Reason') : ''}${d.pro ? `<div><dt>For joining</dt><dd>${esc(d.pro)}</dd></div>` : ''}${d.doubts ? `<div><dt>Against</dt><dd>${esc(d.doubts)}</dd></div>` : ''}${p != null && d.pro ? `<div><dt>Chance</dt><dd>${opt.join[d.q.iso] === 'out' ? 'You decided that this nation stays out.' : opt.join[d.q.iso] === 'in' ? 'You decided that this nation joins.' : `${pct(p)} ${w ? 'by this week' : 'at the start'}, an estimate by this site.`}</dd></div>` : ''}</dl>` : ''}
    ${d.rows.length ? `<table class="ft nt ${c}"><thead><tr><th scope="col">Start → ${w ? when(w, opt.weeks).toLowerCase() : 'now'}</th><th scope="col">Before</th><th scope="col">Now</th></tr></thead><tbody>${d.rows.map(([l, a, b]) => `<tr><th scope="row">${esc(l)}</th><td><span>${esc(a)}</span></td><td><b>${esc(b)}</b></td></tr>`).join('')}</tbody></table>` : ''}${d.why ? `<p class="note">${esc(d.why)}</p>` : ''}${d.q.who.from ? `<p class="note">These forces come from ${esc(d.q.who.from)}.</p>` : ''}${d.moments.length ? `<ul class="mm">${d.moments.slice(-4).map(([a, b]) => `<li><b>${when(a, opt.weeks)}</b> ${esc(b)}</li>`).join('')}</ul>` : ''}`;
}

// ---------- the explanation ----------
/** What every nation lost. Columns without any loss are left out. */
function toll(out) {
  const l = R.filter(({ i }) => out.who[i].in).map(({ i, q }) => { const x = out.who[i], A0 = run.T.start[i].A, ships = (q.n.assets.major + q.n.assets.cap) * q.who.n * q.share; return { q, v: [x.lost < .1 ? 0 : Math.round(x.lost >= 10 ? x.lost : x.lost * 10) * (x.lost >= 10 ? 1000 : 100), Math.max(0, Math.round((A0 - x.A) * q.who.a * q.share)), Math.round(ships * (1 - x.fl)), q.who.abroad ? null : Math.min(1, x.hurt), (1 - x.shut) * (1 - x.sent)] }; });
  const cols = [['Soldiers lost', num], ['Aircraft lost', num], ['Warships lost', num], ['Strike damage', pct], ['Trade left', pct]].map((c, j) => [...c, j]).filter(([, , j]) => l.some(x => x.v[j] != null && (j === 4 ? x.v[j] < .995 : x.v[j] > .004)));
  if (!cols.length) return '<p class="note">No nation lost much in this war.</p>'; return `<div class="tab"><table class="plain toll"><thead><tr><th scope="col">Nation</th>${cols.map(([t]) => `<th scope="col" class="r">${t}</th>`).join('')}</tr></thead><tbody>${l.map(({ q, v }) => `<tr><td>${banner(q.iso)} ${esc(short(q.n.name))}</td>${cols.map(([, f, j]) => `<td class="r">${v[j] == null ? 'safe' : f(v[j])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${l.some(x => x.v[3] == null) && cols.some(c => c[2] === 3) ? '<p class="note">“Safe” means that the country itself is out of reach. Only the forces that it sent can be hit.</p>' : ''}`;
}
/** The effect of every partner. The first measure that shows a clear difference is used. */
function allies(W, side) {
  if (!partners) return '<p class="note">Working it out…</p>'; const P = partners.filter(p => p.in), A = S.A.n, d = the(S.D.n), few = many(S.D.n), goal = `${esc(The(A))} ${W > .995 ? 'reaches the goal in every run' : W < .005 ? 'reaches the goal in none of the runs' : `reaches the goal in ${pct(W)} of all runs`}.`, how = 'if one nation always joins or always stays out, while all others still decide by chance'; if (!P.length) return `<p class="note">${goal} You have decided for all partners.</p>`;
  const top = Math.max(...P.flatMap(p => [p.in.lost, p.out.lost])), M = [
    { get: x => x.win, max: 1, big: .3, clear: x => Math.abs(x) >= .05, text: pct, lead: `${goal} The bars show this share ${how}.`, say: (l, w) => `${The(A)} succeeds ${l ? 'far ' : ''}${w} often` },
    { get: x => x.lost, max: top, big: .4 * top, clear: x => top > 3 && Math.abs(x) >= .08 * top, text: x => num(Math.round(x) * 1000), lead: `${goal} The bars show how many soldiers ${esc(d)} ${few ? 'lose' : 'loses'} on average ${how}.`, say: (l, w) => `${cap(d)} ${few ? 'lose' : 'loses'} ${l ? 'far ' : ''}${w === 'less' ? 'fewer' : 'more'} soldiers` },
    { get: x => x.hurt, max: 1, big: .3, clear: x => Math.abs(x) >= .03, text: pct, lead: `${goal} The bars show how much damage strikes do in ${esc(d)} on average ${how}. 100% means that the country gives in.`, say: (l, w) => `Strikes do ${l ? 'far ' : ''}${w} damage in ${d}` },
  ], m = M.find(q => P.some(p => q.clear(q.get(p.in) - q.get(p.out)))); if (!m) return `<p class="note">${goal} None of the partners changes much in this war.</p>`;
  const gap = p => m.get(p.in) - m.get(p.out), l = P.filter(p => m.clear(gap(p))).sort((a, b) => Math.abs(gap(b)) - Math.abs(gap(a))), rest = P.filter(p => !l.includes(p)), N = i => S.N.find(q => q.iso === i).n;
  return `<p class="note">${m.lead}</p><div class="pt">${l.slice(0, 7).map(p => `<button type="button" data-nation="${p.iso}"><span class="pn1">${banner(p.iso)} <b>${esc(N(p.iso).name)}</b><small>joins in ${pct(p.share)} of runs</small></span>${[['joins', p.in], ['stays out', p.out]].map(([t, x]) => `<span class="pl">${t}</span><i class="bar"><i class="${side}" style="width:${Math.max(.8, m.get(x) / m.max * 100)}%"></i></i><b>${m.get(x) < .005 ? '0' + (m.max === 1 ? '%' : '') : m.text(m.get(x))}</b>`).join('')}<em>${esc(m.say(Math.abs(gap(p)) > m.big, gap(p) < 0 ? 'less' : 'more'))} when ${esc(the(N(p.iso)))} ${many(N(p.iso)) ? 'join' : 'joins'}.</em></button>`).join('')}</div>${rest.length ? `<p class="note">Hardly any difference: ${esc(rest.map(p => the(N(p.iso))).join(', '))}.</p>` : ''}`;
}
const short = s => s.replace('United Arab Emirates', 'Emirates').replace('Militias in Iraq', 'Iraqi militias').replace('United Kingdom', innerWidth < 900 ? 'UK' : 'United Kingdom');
function result() {
  const z = run.z, v = verdict(S, z, run.T), E = ends.list, mine = E.find(e => e.seeds.includes(run.seed)), top = E[0], A = S.A, sure = top.share > .995, W = ends.win, side = A.side === 'blue' ? 'A' : 'B', out = run.T.at(-1);
  $('#rres', root).innerHTML = `
  <div class="verdict"><h2>${esc(v.head)}</h2><p class="lead">${esc(v.body)}</p><p class="note">${mine === top ? sure ? `All ${RUNS} runs ended this way.` : `This is the most common ending, in ${pct(top.share)} of ${RUNS} runs. The run shown is a typical one.` : `This is a less common ending, in ${mine.share < .005 ? 'fewer than 1%' : pct(mine.share)} of ${RUNS} runs. The most common one is: ${esc(top.label)} (${pct(top.share)}).`}</p></div>
  <div class="rgrid"><div>
    <section><h3>What each partner changes</h3>${allies(W, side)}</section>
    <section><h3>How ${RUNS} runs ended</h3><p class="note">Each run changes the luck, the true strength of all nations and the decisions of the partners. Tap an ending to watch a run that ends that way.</p><div class="ends">${E.map(e => `<button type="button" data-end="${e.key}"><span>${esc(e.label)}</span><b>${e.share < .005 ? '<1%' : pct(e.share)}</b><i class="bar"><i class="${e.side === 'blue' ? 'A' : e.side === 'red' ? 'B' : e.key.startsWith('nuclear') ? 'nuke' : 'none'}" style="width:${Math.max(.6, e.share * 100)}%"></i></i></button>`).join('')}</div><p><button type="button" class="btn ghost" data-again="1">Play another run</button></p></section>
  </div><div>
    <section><h3>Key moments</h3><ol class="tl${opt.weeks > 52 ? ' long' : ''}">${run.ev.map((e, i) => `<li class="${e.s === 'a' ? 'A' : e.s === 'b' ? 'B' : 'n'}"><b>${e.w ? when(e.w, opt.weeks) : 'Start'}</b><div><span>${esc(e.t)}</span>${e.stop ? `<button type="button" class="watch" data-watch="${i}">Watch this moment</button><details class="deep"><summary>More</summary><div><p>${esc(e.stop.text)} ${esc(e.stop.next)}</p></div></details>` : ''}</div></li>`).join('')}</ol></section>
    <section><h3>What the war did to each nation</h3>${toll(out)}</section>
    <section><h3>What this leaves out</h3><p class="note">The chances that partners join are estimates by this site. The model leaves out leaders, weather, terrorism, talks and what happens after the fighting ends. Civilians, sailors and air crews are not counted among the losses. Only the forces that could realistically reach this region take part. ${S.T.id === 'gulf' ? 'In reality Iran has fought on for ten months in 2026. ' : ''}None of this is a forecast.</p></section>
  </div></div><p class="links">Play a <a href="#simulate">war between two nations</a>, or read <a href="#method">how the scores are made</a>.</p>`;
}
