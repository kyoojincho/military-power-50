// Fights a list of match-ups on several processor cores at once. Used by model/build.mjs.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';

/** Fills `memo` with the results of all pairs. A pair is the number i * 1000 + j of two rows, i < j. */
export function fightAll(pairs, runs, opt, memo, cores = availableParallelism()) {
  const todo = [...new Set(pairs)].filter(k => !memo.has(k)), lists = Array.from({ length: cores }, () => []); todo.forEach((k, i) => lists[i % cores].push(k));
  return Promise.all(lists.filter(l => l.length).map(list => new Promise((done, fail) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { list, runs, opt } }); w.on('message', ([k, m]) => memo.set(k, m)); w.on('error', fail); w.on('exit', done); })));
}
if (!isMainThread && workerData?.list) {
  const { load, score } = await import('./score.mjs'), { matchup } = await import('../js/engine.js'), { rows, geo } = load(); score(rows);
  for (const k of workerData.list) parentPort.postMessage([k, matchup(rows[k / 1000 | 0], rows[k % 1000], geo, workerData.runs, k, workerData.opt)]);
}
