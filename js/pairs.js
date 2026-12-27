// The two lists of pairs on the war page: known rivalries, and neighbours sorted by continent.
/** Rivalries. o: the conditions that a choice sets. about: one sentence of background. */
export const RIVALS = [
  ['At war, or close to it', [
    ['RUS', 'UKR', { field: 'attackA', cause: 'grab', help: true }, 'Russia invaded Ukraine in February 2022.'],
    ['ISR', 'IRN', { field: 'attackA', cause: 'clash' }, 'Israel and the United States attacked Iran in February 2026, after a war of twelve days in June 2025.'],
    ['USA', 'IRN', { field: 'attackA', cause: 'clash' }, 'The United States has blockaded Iranian ports since the spring of 2026.'],
    ['KOR', 'PRK', { field: 'attackB', cause: 'grab' }, 'The Korean War stopped in 1953 with a ceasefire. A peace treaty was never signed.'],
    ['CHN', 'TWN', { field: 'attackA', cause: 'grab', help: true }, 'China claims Taiwan, and rehearsed a blockade of the island’s main ports in December 2025.'],
    ['IND', 'PAK', { field: 'attackA', cause: 'answer', weeks: 26 }, 'An attack that killed 26 people in Kashmir led to four days of fighting in May 2025.']]],
  ['Disputed land or sea', [
    ['CHN', 'IND', { field: 'attackA', cause: 'clash' }, 'The border in the Himalayas is disputed. Soldiers of both countries died there in a clash in 2020.'],
    ['CHN', 'JPN', { field: 'sea', cause: 'clash', weeks: 26 }, 'Both claim the islands that Japan calls Senkaku and China calls Diaoyu.'],
    ['CHN', 'VNM', { field: 'attackA', cause: 'clash' }, 'They fought a border war in 1979, and both claim islands in the South China Sea.'],
    ['GRC', 'TUR', { field: 'sea', cause: 'clash', weeks: 26 }, 'Both are members of NATO, but they dispute islands, airspace and sea borders in the Aegean.'],
    ['DZA', 'MAR', { field: 'attackA', cause: 'clash' }, 'Their border has been closed since 1994, and they support opposite sides in Western Sahara.'],
    ['EGY', 'ETH', { field: 'attackA', cause: 'clash' }, 'Ethiopia’s new dam on the Nile controls water on which Egypt depends.'],
    ['RUS', 'JPN', { field: 'sea', cause: 'clash', weeks: 26 }, 'Both claim the southern Kuril Islands, and they never signed a peace treaty after 1945.'],
    ['KOR', 'JPN', { field: 'sea', cause: 'clash', weeks: 26 }, 'Both claim the islands that South Korea calls Dokdo and Japan calls Takeshima.']]],
  ['Great powers and tense neighbours', [
    ['USA', 'CHN', { field: 'sea', cause: 'clash', weeks: 26 }, 'The two strongest nations compete for control of the western Pacific.'],
    ['USA', 'RUS', { field: 'plains', cause: 'clash' }, 'Together they own most of the nuclear warheads in the world.'],
    ['RUS', 'POL', { field: 'attackA', cause: 'grab' }, 'Poland has borders with the Russian region of Kaliningrad and with Belarus, an ally of Russia.'],
    ['RUS', 'FIN', { field: 'attackA', cause: 'grab' }, 'Finland has a border of more than 1,300 km with Russia, and joined NATO in 2023.'],
    ['RUS', 'TUR', { field: 'sea', cause: 'clash', weeks: 26 }, 'Türkiye shot down a Russian aircraft in 2015, and controls the way into the Black Sea.'],
    ['IRN', 'SAU', { field: 'attackA', cause: 'clash' }, 'They compete for influence in the Gulf, and the Houthis, who are backed by Iran, have attacked Saudi Arabia.'],
    ['ISR', 'TUR', { field: 'sea', cause: 'clash', weeks: 26 }, 'Their relations broke down over the war in Gaza, and both have forces active in Syria.'],
    ['ISR', 'EGY', { field: 'attackA', cause: 'clash' }, 'They fought four wars between 1948 and 1973, and have been at peace since 1979.'],
    ['PRK', 'JPN', { field: 'attackA', cause: 'grab' }, 'North Korean test missiles have flown over Japan several times.']]],
].map(([group, items]) => ({ group, items: items.map(([a, b, o, about]) => ({ a, b, o, about })) }));

const IN = {
  Europe: 'RUS UKR FRA GBR DEU ITA GRC POL ESP FIN SWE NOR NLD BLR CHE ROU DNK SRB BEL CZE HUN PRT',
  'Asia and the Pacific': 'CHN IND KOR PAK PRK JPN TWN SGP VNM IDN THA MMR BGD MYS KAZ AUS PHL UZB',
  'Middle East and the Caucasus': 'ISR IRN SAU ARE JOR TUR AZE EGY IRQ QAT KWT',
  Africa: 'DZA MAR ETH ZAF AGO NGA SDN', 'The Americas': 'USA CAN BRA COL CHL MEX PER ARG',
};
const HOME = {}; for (const [name, l] of Object.entries(IN)) for (const i of l.split(' ')) HOME[i] = name;
/** All pairs of the fifty nations that share a border or are separated by a narrow stretch of sea, sorted by continent. */
export function neighbours(D) {
  const out = Object.fromEntries([...Object.keys(IN), 'Between two continents'].map(k => [k, []])), rank = i => D.by[i]?.rank ?? 99;
  for (const [set, sea] of [[D.geo.land, false], [D.geo.narrow, true]]) for (const key of set) { let [a, b] = key.split('-'); if (rank(a) > 50 || rank(b) > 50) continue; if (rank(b) < rank(a)) [a, b] = [b, a]; out[HOME[a] === HOME[b] ? HOME[a] : 'Between two continents'].push({ a, b, sea }); }
  if (rank('EGY') <= 50 && rank('ETH') <= 50) out.Africa.push({ a: 'EGY', b: 'ETH' });             // Sudan lies between them, but the Nile connects them
  return Object.entries(out).filter(q => q[1].length).map(([group, items]) => ({ group, items: items.sort((p, q) => D.by[p.a].name.localeCompare(D.by[q.a].name) || D.by[p.b].name.localeCompare(D.by[q.b].name)) }));
}
/** The rivalry between two nations, if it is on the list. */
export const rivalry = (a, b) => RIVALS.flatMap(g => g.items).find(q => (q.a === a && q.b === b) || (q.a === b && q.b === a));
/** Conditions that a rivalry sets, seen from the side that is chosen as blue. */
export function preset(q, blue) { const o = { ...q.o }; if (q.a !== blue) o.field = { attackA: 'attackB', attackB: 'attackA' }[o.field] || o.field; return o; }
