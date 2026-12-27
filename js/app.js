// Router: #ranking, #method, #nation-kor, #simulate, #simulate-kor-prk, #regional
import { $, $$, loadNations } from './util.js';
import { shy } from './header.js';
import { ranking } from './ranking.js';
import { nation } from './nation.js';
import { simulate } from './simulate.js';
import { regional } from './regional.js';

const views = ['ranking', 'nation', 'simulate', 'regional'], done = {}, seen = {}; let D, first = true, last = null, lastHash = '#ranking', origin = '#ranking';
async function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'ranking', [v, a, b] = h.split('-'), m = v === 'method', view = views.includes(v) ? v : 'ranking', iso = (a || '').toUpperCase();
  if (last) seen[last] = window.scrollY; if (view === 'nation' && last && last !== 'nation') origin = lastHash;       // Back returns to the page that led to the nation, at the same place
  const back = last === 'nation' && view !== 'nation' && location.hash === origin;
  if (view === 'nation' && !(D.by[iso]?.rank <= 50)) { location.replace('#ranking'); return; }
  views.forEach(x => { $('#v-' + x).hidden = x !== view; }); shy(view === 'simulate'); document.title = 'Military Power 50';
  $$('.top nav a').forEach(l => l.dataset.v === (view === 'nation' ? 'ranking' : view) ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'));
  if (view === 'ranking') { if (!done.ranking) { done.ranking = 1; await ranking($('#v-ranking'), D); } if (m && !back) $('#method').scrollIntoView(); else window.scrollTo(0, last && last !== 'ranking' ? seen.ranking || 0 : 0); }
  if (view === 'nation') { nation($('#v-nation'), D, iso); const b = $('#back'); b.setAttribute('aria-label', origin.startsWith('#simulate') ? 'Back to the war' : 'Back to the ranking'); b.addEventListener('click', () => { location.hash = origin; }); window.scrollTo(0, 0); }
  if (view === 'simulate') { await simulate($('#v-simulate'), D, iso, (b || '').toUpperCase()); document.title = '1v1 war | Military Power 50'; window.scrollTo(0, back ? seen.simulate || 0 : 0); }
  if (view === 'regional') { if (!done.regional) { done.regional = 1; regional($('#v-regional'), D); } document.title = 'Regional war | Military Power 50'; window.scrollTo(0, 0); }
  if (!first) $('#main').focus({ preventScroll: true }); first = false; last = view; lastHash = location.hash || '#ranking';
}
try { D = await loadNations(); $('#boot').remove(); addEventListener('hashchange', route); await route(); }
catch (e) { console.error(e); const b = $('#boot'); if (b) b.textContent = 'The ranking data did not load. Check your connection and reload the page.'; }
