// Fights the many repeated wars in the background, so that the page stays smooth.
import { prepare, odds } from './engine.js';
import { endings, factors, everywhere } from './explain.js';
import { setUp, many } from './region.js';
import { label, verdict } from './regionstory.js';
export const jobs = {
  /** Fights the war many times and groups the runs by the way they ended. */
  run({ A, B, geo, opt, runs }) { const s = prepare(A, B, geo, opt), o = odds(s, runs, 1); return { odds: o, ends: endings(s, o.runs) }; },
  /** Fights a regional war many times and groups the runs by the way they ended. */
  region({ nations, tid, sid, opt, runs }) {
    const S = setUp(nations, tid, sid, opt), R = many(S, runs), m = new Map(); for (const [seed, z] of R) { const key = [z.how, z.risk || ''].join('-'); if (!m.has(key)) m.set(key, { key, z, runs: [] }); m.get(key).runs.push([seed, z]); }
    // the typical run of a group: joined by the usual partners, and of middle length
    const usual = l => { const c = {}; for (const [, z] of l) for (const i of z.joined) c[i] = (c[i] || 0) + 1; const mid = [...l].sort((a, b) => a[1].week - b[1].week)[l.length >> 1][1].week, off = z => Object.entries(c).reduce((t, [i, n]) => t + Math.abs((z.joined.includes(i) ? 1 : 0) - n / l.length), 0) + Math.abs(z.week - mid) / 12; return [...l].sort((a, b) => off(a[1]) - off(b[1])).map(q => q[0]); };
    const list = [...m.values()].map(e => { const seeds = usual(e.runs); return { key: e.key, share: e.runs.length / runs, label: label(S, e.z), side: verdict(S, e.z).side, seed: seeds[0], seeds }; }).sort((a, b) => b.share - a.share); return { list, win: R.filter(q => q[1].win === 'att').length / runs };
  },
  /** What changes when one partner always joins, and when it always stays out: how often the attacker succeeds, and what the attacked nation loses. */
  partners({ nations, tid, sid, opt, runs }) {
    const S = setUp(nations, tid, sid, opt), n = Math.min(150, runs), d = S.N.findIndex(q => q.role === 'target'), mean = (l, f) => l.reduce((t, q) => t + f(q[1]), 0) / n, wins = o => { const l = many(setUp(nations, tid, sid, o), n); return { win: mean(l, z => z.win === 'att' ? 1 : 0), lost: mean(l, z => z.lost[d]), hurt: mean(l, z => z.hurt[d]) }; }, base = many(S, n);
    return S.N.filter(q => !q.role && !q.first && !q.help).map(q => { const share = base.filter(r => r[1].joined.includes(q.iso)).length / n; if (opt.join[q.iso]) return { iso: q.iso, share, in: null, out: null }; return { iso: q.iso, share, in: wins({ ...opt, join: { ...opt.join, [q.iso]: 'in' } }), out: wins({ ...opt, join: { ...opt.join, [q.iso]: 'out' } }) }; });
  },
  /** What decided the war, and the chances on the other battlefields. */
  why({ A, B, geo, opt, runs, z }) { const s = prepare(A, B, geo, opt); return { factors: factors(s, z, runs), fields: everywhere(s, prepare, geo, runs) }; },
};
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) onmessage = e => postMessage({ id: e.data.id, out: jobs[e.data.job](e.data) });
