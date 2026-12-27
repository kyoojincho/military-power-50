# Military Power 50

An interactive ranking of fifty militaries by what they could really use in a war, with a playable simulation of a war between any two of them.

**Open the site:** https://kyoojincho.github.io/military-power-50/

## What it does

1. **Ranking.** The scores of 50 nations, the difference against the 2026 Global Firepower ranking, and the full method. A second table shows all 14 scores, with the weight of each one in its header. Each score opens on a tap and explains itself. Select a nation to see the reasons for its rank, its forces, its trade, its alliances and the sources, in sections that open and close. Every score opens to a table that shows which measured values and which judgements add up to it.
2. **1v1 war.** Pick a pair from a menu of known rivalries or from a menu of neighbours sorted by continent, or choose any two nations. Set the battlefield, what sets off the war, a length of up to five years and further conditions, then press Go. The defender can turn the war around and invade the attacker. Fleets can close ports, and other countries can stop trading with the side they blame. The war stops at the opening phases and at the turning points: the map moves in and replays the moment slowly, and a card says what happened, shows the numbers before and after, and explains what follows. A tap on any number, or on “Why?”, shows what caused it. The page then explains the result, shows how 400 runs ended, and tests which advantage decided the war.
3. **Regional war.** A placeholder. It will let two groups of nations fight over a region.

## How the score is made

Each nation gets 14 scores from 0 to 10.

| Group | Scores and weights |
|---|---|
| What it has (32%) | Usable force 27, long-range strike 5 |
| How well it fights (41%) | Drones 13, combat record 8, operating skill 5, air defence 5, reconnaissance and command 5, cyber and electronic warfare 5 |
| How long it lasts (27%) | War production 8, people and money 7, will to fight 4, energy and food 3, political unity 3, military-age trend 2 |

The nation then fights the five nations above it and the five below it on five battlefields. The results move its total by up to 3 points.

## Wars that last longer than a year

The ranking uses wars of one year or less. In a longer war the model adds five things after the first year: factories grow, destroyed industry is repaired, both sides use their aircraft and air defences with more care, wounded soldiers return, and people grow tired of the war. New tanks and guns mainly replace losses, so an army never has more than two and a half times its first stock. The first year is the same as in a short war.

## A war can go both ways

On the real map the front can move in both directions (`real` in `js/engine.js`). An invader needs about 1.3 times the strength of the defenders to advance. If the defender gains the upper hand, the front returns to the border, and the defender may cross it or land on the other coast. Strikes can force either side to give in. An army that is small for the number of people in a country cannot take all of it.

## Blockade and sanctions

`js/economy.js` holds the rules, and `model/economy.mjs` holds the trade figures of 82 nations. What sets off the war decides how much of the outside world blames each side. Western countries, China, Russia and the rest then cut part of their trade, depending on how close they are to each side. The stronger fleet closes sea routes. Missing imports first use up the stocks, then slow down the factories and lower the losses that an army bears, and in the end they can force a country to give in.

## Where the explanations come from

While the war on the screen is played, the model keeps a record of every gain and loss and of what caused it (`tally` in `js/engine.js`). The sentences in `js/why.js` are written from that record. Keeping it never changes a result.

## Limits

- The site compares public numbers and stated judgements. It does not predict wars.
- Several scores are judged, because no public data covers them. The chance that an ally would fight is also an estimate by this site.
- No allies join in the 1v1 view, and nuclear strikes are never simulated. A run stops when a nuclear state is close to collapse, unless you switch that rule off.

## Files

| Path | Content |
|---|---|
| `index.html`, `css/`, `fonts/` | The page and its look |
| `js/engine.js`, `js/economy.js` | The war model with blockade and sanctions. The ranking and the simulation both use it |
| `js/reasons.js` | The rules behind the 14 scores. The model and the country pages both use them |
| `js/ranking.js`, `js/nation.js` | View 1 |
| `js/simulate.js`, `js/pairs.js` | View 2: the form, the two menus and the playback |
| `js/battlemap.js`, `js/fx.js`, `js/symbols.js` | View 2: the map, the moving signs for key moments, the symbols |
| `js/story.js`, `js/explain.js`, `js/why.js`, `js/worker.js` | View 2: the opening phases and turning points, the result, the cause behind each number, the calculations in the background |
| `js/regional.js` | View 3, not built yet |
| `model/` | Raw data, scoring, nation texts and checks. Not needed to show the site |
| `data/` | Files made by `model/build.mjs`, and the map outlines |

## Run it on your computer

```
python3 -m http.server 8000
```

Then open http://localhost:8000. There is nothing to install.

## Change the scores

Edit the counts in `model/raw.json`, the measured inputs and judgements in `model/evidence.mjs`, the weights in `model/score.mjs` or the texts in `model/profiles.mjs`. Then rebuild the data with Node 18 or newer. This takes about ten minutes.

```
npm run build
```

`node model/backtest.mjs` compares the model with real wars.

## Credits

Country outlines, rivers, lakes, mountains and cities come from [Natural Earth](https://www.naturalearthdata.com), which is in the public domain. Crimea is drawn as part of Ukraine, in line with the United Nations General Assembly. The site uses [D3](https://d3js.org) (ISC licence) and the [Archivo](https://github.com/Omnibus-Type/Archivo) typeface (SIL Open Font Licence). The data sources are listed on the site under "How the ranking works" and on each nation page.
