// The header with the three views. It stays at the top, except on a phone while a war fills the screen.
/** Height of the part of the header that stays on screen while scrolling. */
export const stuck = () => { const h = document.querySelector('.top'); return h.classList.contains('away') && innerWidth < 700 ? 0 : h.offsetHeight + Math.min(0, parseFloat(getComputedStyle(h).top) || 0); };
/** On a phone the header makes room for the war: it leaves when the page moves down and returns when it moves up. */
let last = 0, held = 0; const bar = () => document.querySelector('.top');
export function shy(on) { document.body.classList.toggle('war', on); if (!on) bar().classList.remove('away'); }
export function aside() { held = performance.now() + 1600; bar().classList.add('away'); }                       // keeps it away while the page moves to the map
addEventListener('scroll', () => { const y = window.scrollY; if (Math.abs(y - last) < 8) return; if (document.body.classList.contains('war') && performance.now() > held) bar().classList.toggle('away', y > last && y > 90); last = y; }, { passive: true });
