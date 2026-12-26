// View 3: a placeholder. It shows what the regional war will offer once it is built.
import { esc, flag } from './util.js';
const PRESETS = ['Taiwan Strait', 'Korean Peninsula', 'Baltic states', 'Persian Gulf', 'South Asia'];
export function regional(root, D) {
  const g = l => l.map(i => `<li>${flag(i)} ${esc(D.by[i].name)}</li>`).join('');
  root.innerHTML = `<div class="wrap regional"><h1>A war between two groups of nations</h1><p class="lead">This view is not built yet. Below is what it will offer. Until then, you can <a href="#simulate">play a war between two nations</a>.</p>
  <ol class="plan"><li><h2>Form two groups</h2><p>Put several nations on each side. Partners can join by themselves, using the chances on each nation page, or you can decide for them.</p></li><li><h2>Choose a region</h2><p>Start from a prepared scenario with real borders, bases and distances.</p></li><li><h2>Describe your own scenario</h2><p>Type what happens in plain words, and the simulation turns it into starting conditions.</p></li></ol>
  <fieldset class="mock" disabled aria-label="Preview of the regional view, not available yet"><legend>Preview, not available yet</legend><div class="gr"><div class="a"><h3>Blue group</h3><ul>${g(['USA', 'JPN', 'TWN', 'AUS'])}</ul></div><div class="b"><h3>Red group</h3><ul>${g(['CHN', 'PRK', 'RUS'])}</ul></div></div>
  <div class="chips">${PRESETS.map((p, i) => `<button type="button"${i ? '' : ' class="on"'}>${p}</button>`).join('')}</div><label>Your scenario<textarea rows="3" placeholder="For example: China blockades Taiwan, and Japan lets the United States use its bases."></textarea></label><button type="button" class="btn">Go</button></fieldset></div>`;
}
