# Military Power 50

Paper strength does not win wars. This site ranks the 50 strongest militaries by what works today, what is proven in war, and how long each one could keep fighting. It also simulates a war between any two of them, and wars in six regions.

**Open the site:** https://kyoojincho.github.io/military-power-50/

## What it does

1. **Ranking.** The scores of 50 nations, the difference against the 2026 Global Firepower ranking, and the full method. A second table shows all 14 scores, with the weight of each one in its header. A switch shows the same ranking without weapons, money and intelligence from allies. Each score opens on a tap and explains itself. Select a nation to see the reasons for its rank, the scores that separate it from the nation one place higher, its forces, its trade, its alliances and the sources, in sections that open and close. Every score opens to a table that shows which measured values and which judgements add up to it.
2. **1v1 war.** Pick a pair from a menu of known rivalries or from a menu of neighbours sorted by continent, or choose any two nations. Set the battlefield, what sets off the war, a length of up to five years and further conditions, then press Go. In a war across a land border the attacker aims at one goal, such as the capital, a large city or a port, and the front bends toward it. The defender can turn the war around and invade the attacker. Both fleets are on the map, always on open water, and the stronger one can close ports, and other countries can stop trading with the side they blame. The war stops at the opening phases and at key moments: the map moves in and replays the moment slowly, and a card says what happened, shows the numbers before and after, and explains what follows. A switch below the map changes between the key moment and the stats without losing the place, and arrows lead to the moments before and after. A tap on any number, or on “Why?”, shows what caused it. The page then explains the result, shows how 400 runs ended, and tests which advantage decided the war.
3. **Regional war.** Choose one of six regions (the Taiwan Strait, Korea, NATO’s eastern border, the Gulf and Iran, South Asia, the South China Sea) and one of 23 ways in which a war could start. Set whether the attack is a surprise, how far the war may go, how long it lasts (up to five years) and who joins, or describe your own scenario in plain words. Partners join by chance, arrive after some weeks, get tired and leave. The map shows a flag for every nation, with a ring that closes as the nation comes closer to giving up. Below the map you can switch between the key moment, the nations and the stats. One row per nation says what it does this week, and a tap on it shows why it fights and what it has lost. The war stops at key moments, as in the 1v1 view. The result shows how 300 runs ended, how often the attacker wins with and without each partner, and what the war did to every nation.
4. **How a simulated war works.** The “i” button on both war pages opens a page with the rules, the inputs, the comparison with real wars and the limits of the simulation.

## How the score is made

Each nation gets 14 scores from 0 to 10.

| Group | Scores and weights |
|---|---|
| What it has (32%) | Usable force 27, long-range strike 5 |
| How well it fights (41%) | Drones 13, combat record 8, operating skill 5, air defence 5, reconnaissance and command 5, cyber and electronic warfare 5 |
| How long it lasts (27%) | War production 8, people and money 7, will to fight 4, energy and food 3, political unity 3, military-age trend 2 |

The nation then fights the five nations above it and the five below it on five battlefields. The results move its total by up to 3 points.

## Wars that last longer than a year

Every war can last up to five years, also in the match-ups of the ranking. After the first year the model adds five things: factories grow, destroyed industry is repaired, both sides use their aircraft and air defences with more care, wounded soldiers return, and people grow tired of the war. New tanks and guns mainly replace losses, so an army never has more than two and a half times its first stock. The first year is the same as in a short war.

## The main attack

Nobody attacks with equal force along a whole border. `model/aims.mjs` finds up to four goals for every pair of neighbours: the capital, large cities and ports, weighted by size, distance and mountains. In every run the attacker picks one of them (`thrust` in `js/engine.js`), is up to 12% stronger there for six weeks, and moves to another goal after ten weeks without progress. Large cities hold out for some weeks. When a city falls, the defenders lose part of their arms production, recruits and will to fight. The rest of the front follows at about a third of the depth of the main attack. The same rules apply to a defender who crosses the border.

## Help from allies

The 14 scores count the weapons, money and intelligence that a nation gets from partners today, but never allied soldiers. `model/support.mjs` holds the inputs that would be left without that help, with a reason and a source for each score. The match-ups are always fought alone, with those inputs. The second ranking on the site uses them for the scores as well.

## A war can go both ways

On the real map the front can move in both directions (`real` in `js/engine.js`). An invader needs about 1.3 times the strength of the defenders to advance. If the defender gains the upper hand, the front returns to the border, and the defender may cross it or land on the other coast. Strikes can force either side to give in. An army that is small for the number of people in a country cannot take all of it.

## How a regional war works

`js/region.js` uses the same rules as the war between two nations, but every week adds up the forces of all nations that take part.

- **Who can take part.** `js/theatres.js` lists the participants of each region, the share of their aircraft, ships, missiles and soldiers that could realistically get there, and the weeks that this takes. The Houthis, Hezbollah, the militias in Iraq and Latvia are not among the ranked nations. They are copies of a similar force with their own numbers.
- **Who joins.** Every partner has a chance to join, and it can rise during the war: when another partner joins, when bases on its land are hit, or when the attacked nation comes close to collapse. These chances are estimates by this site. The reasons for and against joining stand on the page.
- **What ends it.** Each scenario has its own goal, such as taking an island, holding a border town, closing a strait or starving a country of imports. A run also ends when a main nation gives up, or when a nuclear state is close to collapse.
- **Your own words.** `js/scenario.js` looks for names of nations and places and for a few verbs. It then lists what it understood, so you can correct it.

## Blockade and sanctions

`js/economy.js` holds the rules, and `model/economy.mjs` holds the trade figures of 82 nations. What sets off the war decides how much of the outside world blames each side. Western countries, China, Russia and the rest then cut part of their trade, depending on how close they are to each side. The stronger fleet closes sea routes. Missing imports first use up the stocks, then slow down the factories and lower the losses that an army bears, and in the end they can force a country to give in.

## Where the explanations come from

While the war on the screen is simulated, the model keeps a record of every gain and loss and of what caused it (`tally` in `js/engine.js`). The sentences in `js/why.js` are written from that record. Keeping it never changes a result.

## Limits

- The site compares public numbers and stated judgements. It does not predict wars.
- Several scores are judged, because no public data covers them. The chance that an ally would fight is also an estimate by this site.
- No allies join in the 1v1 view. In the regional view the shares of forces and the chances of partners are estimates.
- A regional war leaves out leaders, weather, terrorism and talks. A landing in Iran succeeds more often in the model than the long war of 2026 suggests.
- Nuclear strikes are never simulated. A run stops when a nuclear state is close to collapse, unless you switch that rule off.

## Files

| Path | Content |
|---|---|
| `index.html`, `css/`, `fonts/` | The page and its look |
| `js/engine.js`, `js/economy.js` | The war model with blockade and sanctions. The ranking and the simulation both use it |
| `js/reasons.js` | The rules behind the 14 scores. The model and the country pages both use them |
| `js/ranking.js`, `js/nation.js` | View 1 |
| `js/how.js` | The page that explains the simulation, and the comparison with real wars |
| `js/simulate.js`, `js/pairs.js` | View 2: the form, the two menus and the playback |
| `js/battlemap.js`, `js/fx.js`, `js/symbols.js` | View 2: the map, the moving signs for key moments, the symbols |
| `js/water.js` | Open water, sea routes and places for ships, used by both maps |
| `js/story.js`, `js/explain.js`, `js/why.js`, `js/worker.js` | View 2: the opening phases and key moments, the result, the cause behind each number, the calculations in the background |
| `js/regional.js`, `js/regionmap.js` | View 3: the form, the playback, the rows and the result, and the map |
| `js/theatres.js`, `js/region.js` | View 3: the six regions with their scenarios and participants, and the model of a war between many nations |
| `js/regionstory.js`, `js/scenario.js` | View 3: the texts for results, key moments and nations, and the reader for scenarios in your own words |
| `model/` | Raw data, scoring, nation texts and checks. Not needed to show the site |
| `data/` | Files made by `model/build.mjs`, and the map outlines |

## Run it on your computer

```
python3 -m http.server 8000
```

Then open http://localhost:8000. There is nothing to install.

## Change the scores

Edit the counts in `model/raw.json`, the measured inputs and judgements in `model/evidence.mjs`, the weights in `model/score.mjs` or the texts in `model/profiles.mjs`. Then rebuild the data with Node 18 or newer. This takes about half an hour on two processor cores.

```
npm run build
```

`node model/backtest.mjs` compares the model with real wars. `node model/check.mjs` makes sure that the ranking and the site use the same numbers and fight the same wars.

## Credits

Country outlines, rivers, lakes, mountains and cities come from [Natural Earth](https://www.naturalearthdata.com), which is in the public domain. Crimea is drawn as part of Ukraine, in line with the United Nations General Assembly. The site uses [D3](https://d3js.org) (ISC licence) and the [Archivo](https://github.com/Omnibus-Type/Archivo) typeface (SIL Open Font Licence). The data sources are listed on the site under "How the ranking works" and on each nation page.
