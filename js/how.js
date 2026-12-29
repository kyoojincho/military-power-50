// The page behind the "i" button: how a simulated war works, what goes in, what is checked and what is left out.
// Every number on this page is a rule of js/engine.js, js/economy.js or js/region.js. Change them together.
import { $$, esc } from './util.js';

/** The model against real wars and published war games. Run model/backtest.mjs to repeat it. */
export const CHECKS = [
  ['Russia attacks Ukraine, with foreign aid', 'Ukraine holds in 97% of runs, and the main attack gets about 35 km deep in a year. Over five years Ukraine still holds in 91% of runs.', 'After almost five years, Russia has not broken through. By one count the Russian army gained only about 83 square kilometres in 2026.'],
  ['Azerbaijan attacks Armenia', 'Azerbaijan wins within weeks.', 'Azerbaijan won in 44 days in 2020.'],
  ['India attacks Pakistan', 'Pakistan holds in 98% of runs.', 'Four days of fighting in May 2025 moved no border.'],
  ['Cambodia attacks Thailand', 'The attack fails, and in 55% of runs Thailand then occupies parts of Cambodia that decide the war.', 'In 2025 Thailand took most of the disputed ground.'],
  ['United States attacks Iran', 'American aircraft control the sky, and strikes force Iran to give in after about eight months.', 'Iran lost its navy and air force in 2026 but still fights after ten months. The simulation is too hopeful for the attacker.'],
  ['China attacks Taiwan, with half of the American fleet, a third of the American aircraft and most of Japan’s forces helping', 'China occupies Taiwan in 11% of runs and starves the island out within a year in 34%. In the other runs Taiwan holds.', 'In most of 24 CSIS war games the invasion failed, with heavy losses on all sides.'],
];
export const checks = () => `<div class="stackt"><table class="plain"><thead><tr><th scope="col">War</th><th scope="col">In the simulation</th><th scope="col">In reality</th></tr></thead><tbody>${CHECKS.map(r => `<tr>${r.map(t => `<td>${esc(t)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/** The "i" button that leads to this page. */
export const info = `<a class="info" href="#how" aria-label="How a simulated war works" title="How a simulated war works"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="7.4" r="1.45" fill="currentColor"/><path d="M12 11v6.400" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/></svg></a>`;

const WEEK = [
  ['Aircraft fight for the sky', 'Combat aircraft meet the aircraft and the air defences of the other side. Numbers, the share of aircraft that works and the skill of the crews decide who controls how much of the sky.'],
  ['Missiles and drones strike', 'Each side fires at air bases, air defences, factories and power stations. Air defences shoot part of it down. What gets through slows the factories. Bombing alone forces a country to give in only when the attacker controls more than 75% of the sky for a long time.'],
  ['The fleets fight', 'Ships, aircraft, missiles and drones wear each other down near both coasts. The stronger fleet closes ports. An equal fleet stops about a third of the enemy’s trade by sea, and a fleet that is twice as strong stops almost two thirds.'],
  ['Trade and supplies run', 'Sanctions grow over eight weeks and hit the side that the world blames. Shortages of fuel, food and parts start after a month and are fully felt after half a year. An army without stored ammunition can fire only what the factories make in that week.'],
  ['The armies fight', 'The attacker throws the best units at one goal. The next section explains how that goal is chosen and when an attack succeeds.'],
  ['Losses are counted and replaced', 'Trained reservists arrive in the first ten weeks, and new recruits after that. Not more than about three million soldiers fit on one front, so any others wait in reserve. Factories replace a part of the lost weapons.'],
  ['Can both sides go on?', 'An army breaks when its losses reach between 35% and 64% of everyone who was called up, depending on the will to fight. The war also ends when the main attack is deep enough to break the defence, when strikes or shortages force a country to give in, or when a nuclear state comes close to collapse.'],
];
const sec = (title, line, body, open) => `<details class="sec plainsec"${open ? ' open' : ''}><summary><span class="st"><b>${title}</b><small>${line}</small></span></summary><div class="sb">${body}</div></details>`;
const list = l => `<ul class="caution">${l.map(t => `<li>${t}</li>`).join('')}</ul>`;

export function how(root, D) {
  root.innerHTML = `
  <div class="backbar"><div class="wrap"><button type="button" class="back" id="hback"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Back</button><span>How it works</span></div></div>
  <div class="wrap nbody how1">
    <h1>How a simulated war works</h1>
    <p class="lead">The simulation fights a war week by week, for up to five years, with the same numbers that the ranking uses. It compares nations under equal rules. It does not predict the future.</p>
    ${list(['<b>One set of rules.</b> The 1v1 wars, the regional wars and the match-ups behind the ranking all use the same model.', '<b>Many runs, not one.</b> Every 1v1 war is fought 400 times and every regional war 300 times, each time with different luck. The map shows a typical run, and the page under it shows how all runs ended.', '<b>Checked against real wars.</b> The rules were adjusted until recent wars came out roughly as they did. The table below also shows where the simulation is wrong.', '<b>Open to everyone.</b> <a href="https://github.com/kyoojincho/military-power-50/blob/main/js/engine.js">All rules</a> and <a href="https://github.com/kyoojincho/military-power-50/blob/main/model/evidence.mjs">all inputs</a> can be read on GitHub.'])}

    ${sec('One week of war', 'Seven steps that repeat until one side cannot go on', `<ol class="week">${WEEK.map(([t, x]) => `<li><b>${t}</b><p>${x}</p></li>`).join('')}</ol>`, true)}
    ${sec('Where the main attack goes', 'One goal at a time: the capital, a large city or a port', `<p>Nobody attacks with equal force along a whole border. In every war across a land border the attacker picks one goal and gathers the best units on the way there. The map marks the goal with a target sign.</p>${list([
      '<b>How the goal is chosen.</b> Capitals, large cities and ports count more. Distance and mountains count against a goal. Chance decides between good goals, so another run can take another road.',
      '<b>When an attack breaks through.</b> The attackers need 1.3 times the strength of defenders in prepared positions, and more in mountains. In the first six weeks a new attack is up to 12% stronger, until the defenders have moved their reserves.',
      '<b>What a weaker army can do.</b> At the one point where it gathers its forces, even a weaker army can gain some ground, but at most about 30 km.',
      '<b>The rest of the front</b> follows at about a third of that depth. When the defence collapses, the whole front moves.',
      '<b>Cities take time.</b> A small town falls at once. A very large city can hold out for up to 16 weeks. When a city falls, the defenders lose part of their arms production, recruits and will to fight. A capital weighs most.',
      '<b>When an attack gets stuck.</b> After ten weeks without progress the main attack moves to another goal.',
      '<b>When the defenders win.</b> They push the invaders back, and they can cross the border and aim at a goal of their own. Their will to fight, the cause of the war and nuclear weapons decide whether they do.',
      '<b>Across the sea.</b> A landing needs twice the defenders’ strength at sea near that coast, control of 45% of the sky and enough ships to carry an army. It takes place where the crossing is short and the capital is close.'])}`)}
    ${sec('What goes in', 'Public counts, surveys, real maps and marked estimates', `<div class="stackt"><table class="plain"><thead><tr><th scope="col">Input</th><th scope="col">Where it comes from</th></tr></thead><tbody>${[
      ['Soldiers, reservists, tanks, artillery, aircraft and warships', 'Published counts, reduced to the share that works today. That share is an estimate.'],
      ['Drones, missiles, air defences and ammunition', 'Estimates from public reports, because no complete counts exist.'],
      ['Skill, practice in war and command', 'The scores of the ranking. Every nation page shows how they add up.'],
      ['Will to fight and political unity', 'Surveys and the V-Dem index.'],
      ['Trade, energy and food', 'World Bank figures. The shares by partner and by sea are estimates.'],
      ['Borders, coasts, cities, mountains and distances', 'The map data of Natural Earth, the same that you see on the screen.'],
    ].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div><p>Without help from partners, a nation fights only with what it has itself. That matters most for Ukraine and Israel. On the 1v1 page you decide whether partners send weapons.</p>`)}
    ${sec('Why the same war can end in different ways', 'Every run changes the luck and the true strength of both sides', `<p>Public counts are uncertain, and so is war. Every run therefore changes the starting values a little at random: soldiers by about 8%, aircraft by 15%, tanks and artillery by 18%, drones, missiles and ammunition by about 30%. In rare cases the change is twice as large.</p><p>The page groups all runs by the way they ended. The run on the map comes from the most common group and lies close to its middle. If a nation wins 97% of the runs, the gap is large in this model. That does not make the result certain in reality.</p>`)}
    ${sec('Wars that last longer than a year', 'Factories grow, damage is repaired and people get tired', list(['Factories grow, faster in nations with a strong arms industry.', 'Damaged power stations and factories are repaired.', 'Aircraft are used with more care, so losses fall.', 'Part of the wounded soldiers returns.', 'People get tired of the war, faster in the nation that attacked. Armies then bear fewer losses than at the start.']) + '<p>If nobody has won after five years, the run ends and the page says who is ahead.</p>')}
    ${sec('Regional wars', 'Partners decide by chance whether they join', `${list([
      '<b>Who joins.</b> Every partner has a chance of joining, based on treaties and past behaviour. The chances are estimates by this site. They rise when friends join or when the partner itself is attacked. You can also decide for each partner.',
      '<b>When help arrives.</b> Aircraft and ships come within weeks, large armies only after months.',
      '<b>How much arrives.</b> Each partner sends the share of its forces that could realistically reach the region. The rest stays at home.',
      '<b>What each partner changes.</b> The page fights the war 150 times with a partner and 150 times without, and compares how often the attacker reaches its goal.'])}`)}
    ${sec('Has it been checked?', `${CHECKS.length} real wars and war games beside the simulation`, `<p>The simulated wars point in the same direction as these real ones, but they are much simpler than reality.</p>${checks()}`)}
    ${sec('What it cannot do', 'Leaders, weather, terrorism, talks and surprises', list(['Leaders, weather, terrorism, peace talks and what happens after the fighting ends are left out.', 'Nuclear strikes are never simulated. With the rule switched on, a run stops when a nuclear state is close to collapse.', 'New weapons and secret plans are unknown, so nobody can count them.', 'Civilian victims are not counted.', 'Alliances in the 1v1 war are left out on purpose. The regional war covers them.', 'Many inputs are estimates. Another analyst could reach other results with other estimates.']))}
    <p class="links">Now simulate <a href="#simulate">a war between two nations</a> or <a href="#regional">a war in a region</a>, or read <a href="#method">how the ranking works</a>.</p>
  </div>`;
  document.title = 'How a simulated war works | Military Power 50'; return $$('details', root);
}
