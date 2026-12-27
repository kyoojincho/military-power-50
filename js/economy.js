// The outside world: what sets off a war, who gets the blame, who stops trading, and what a fleet can cut off.
// Nothing here is a forecast. The rules turn trade figures and stated judgements into one consistent estimate.
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

/** What sets off the war. blame: how much of the outside world holds each side responsible (0 to 1). spirit: effect on how much loss each army bears. */
export const CAUSES = {
  grab: { blame: [1, 0], spirit: [.95, 1.08] },     // an attack without a reason that others accept
  clash: { blame: [.45, .2], spirit: [1, 1] },      // a border clash that gets out of hand
  answer: { blame: [.2, .5], spirit: [1.05, .97] }, // the attacker answers an attack on its own people
};

const REAL = .65;                                     // part of the announced penalties that is really enforced. Export bans covered 33% of Russia's earlier imports.
/** Share of X's foreign trade that others cut off because of its war against Y. `blame` runs from 0 to 1. */
export function sanctions(X, Y, blame) {
  const a = X.econ, b = Y.econ, k = Math.min(1, blame * (a.out ? 1.2 : 1)), back = b => .35 + .65 * b;
  const will = [k * (1 - .9 * a.w) * back(b.w), .5 * k * (1 - .9 * a.e) * back(b.e), .7 * k * (1 - .9 * a.e) * back(b.e), .08 * k];
  const lost = a.mix.map((m, i) => m * will[i] * REAL * a.lev);
  // the two enemies stop trading with each other at once
  const own = Y.iso === 'CHN' ? a.mix[1] : Y.iso === 'RUS' ? a.mix[2] : Y.iso === 'USA' ? a.mix[0] * .35 : 0, i = { CHN: 1, RUS: 2, USA: 0 }[Y.iso];
  if (own) lost[i] = Math.max(lost[i], own);
  return { lost: Math.min(.9, lost.reduce((s, x) => s + x, 0)), west: lost[0], china: lost[1], russia: lost[2], rest: lost[3], own, will };
}
/** Penalties take effect over eight weeks. Later, part of the lost trade finds new routes through other countries. */
export const inForce = w => clamp((w + 1) / 8, 0, 1) * (1 - .4 * clamp((w - 8) / 44, 0, 1));

/** Share of the sea routes that a fleet can close, from the ratio of its strength to the other side's. An equal enemy closes about a third. */
export const closed = q => q * q / (q * q + 2.25);

/** How much a nation depends on foreign trade in a war: 60% energy and food, 40% other goods, less for a nation that makes its own weapons. */
export const need = n => .6 * (1 - n.scores.supply / 10) + .4 * Math.min(1, n.econ.trade / 100) * (1 - .07 * n.judged.remake);

/** Stocks last a while: shortages start after a month and are fully felt after half a year. */
export const felt = w => clamp((w - 4) / 20, 0, 1);
/** Shortages above this level push a country towards giving in, a little every week. */
export const BEAR = .35, WEEKLY = .1;
