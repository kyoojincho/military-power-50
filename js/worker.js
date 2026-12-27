// Fights the many repeated wars in the background, so that the page stays smooth.
import { prepare, odds } from './engine.js';
import { endings, factors, everywhere } from './explain.js';
export const jobs = {
  /** Fights the war many times and groups the runs by the way they ended. */
  run({ A, B, geo, opt, runs }) { const s = prepare(A, B, geo, opt), o = odds(s, runs, 1); return { odds: o, ends: endings(s, o.runs) }; },
  /** What decided the war, and the chances on the other battlefields. */
  why({ A, B, geo, opt, runs, z }) { const s = prepare(A, B, geo, opt); return { factors: factors(s, z, runs), fields: everywhere(s, prepare, geo, runs) }; },
};
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) onmessage = e => postMessage({ id: e.data.id, out: jobs[e.data.job](e.data) });
