// What changes when partners stop helping. The ranking counts the help that a nation gets today: weapons, money and shared intelligence, never soldiers.
// This file holds the inputs that would be left without that help. The second ranking ("On their own") and all match-ups use them.
// Same order of values as in model/evidence.mjs. Every number is this site's own estimate; `why` gives the reason for each score and a source.
// Every other nation only loses the picture that stronger allies share with it (the second value of `recon`).
export default {
  UKR: {
    ev: { drones: [3900000, 3, 1.5], strike: [9000, 1.5], skill: [52, 130, .5], air: [3, 1], recon: [1, 0, 0, 2.5], industry: [9, 500000, 3.5] }, adn: .55, budget: .6,
    text: 'Foreign money and weapons keep the army at its present size. Ukraine says that its own companies now supply more than half of the weapons. Defences against ballistic missiles, fighter jets and many key parts still come from abroad.',
    src: ['Ukraine’s own weapons production and what still comes from allies (Frontliner)', 'https://frontliner.ua/en/made-in-ukraine-how-kyiv-is-cutting-its-reliance-on-allies-on-weapons/'],
    why: {
      defend: 'Patriot and similar missiles come from abroad. Without them, nothing stops ballistic missiles, and most modern batteries run out of ammunition.',
      operate: 'Western tanks, guns and fighter jets need foreign parts, and part of the money for training and repair comes from abroad.',
      c2: 'Allies pass on satellite pictures and warnings, and many units depend on foreign satellite internet.',
      drone: 'Foreign money pays for a large part of the drones. Without it, Ukraine would make about 3.9 million attack drones a year in place of 7 million, close to the output of 2025.',
      remake: 'Without foreign money and material, Ukraine makes about half as many shells.',
      strike: 'Foreign cruise missiles are gone, and there is less money for long-range drones.', mass: 'The state can pay for fewer soldiers, and less of the equipment works.', people: 'Allies cover about 40% of the money that the war costs.',
    },
  },
  ISR: {
    ev: { drones: [100000, 2.5, 1.5], skill: [68, 180, 1.5], air: [4, 1], recon: [12, 0, 4, 3.5] }, less: 8.5,
    text: 'The United States gives money and weapons, and its own ships and batteries shot down a large part of the missiles that Iran fired at Israel.',
    src: ['How many interceptors the United States fired for Israel (Stephen Semler)', 'https://www.stephensemler.com/p/us-fired-over-600-missile-interceptors'],
    why: {
      defend: 'American forces fired about 600 interceptors for Israel from October 2023 to September 2026, more than half of all that were used against Iranian missiles. Israel’s own stock would run out much sooner.',
      operate: 'About two thirds of the imported weapons come from the United States. Without American parts, fewer fighter jets fly.',
      c2: 'American satellites and radars no longer give early warning of missile launches.', drone: 'American aircraft and ships helped to stop the large drone attacks from Iran.', mass: 'Fewer aircraft and tanks work without American parts.',
      people: 'The United States gave at least 25.5 billion dollars of military aid in the fiscal years 2024 to 2026, about 8.5 billion a year.',
    },
  },
};
/** Help that the scores leave out on purpose, because they count only what a nation makes itself. */
export const LEFT_OUT = {
  RUS: ['Ukrainian military intelligence says that North Korea supplies 25% to 40% of the shells that Russia fires. The scores count only shells that Russia makes itself.', 'North Korean shells for Russia (Kyiv Post)', 'https://www.kyivpost.com/post/79862'],
};
/** Every nation that sees what stronger allies see loses that picture. */
export const SEES = 'Stronger allies no longer share what their satellites and aircraft see.';
