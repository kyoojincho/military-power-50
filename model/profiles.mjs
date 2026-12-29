// Text of the nation pages: capital, short summary, strengths, weaknesses, allies and sources.
// allies: [partner, kind, what the agreement says, how the partner has behaved, chance in % that it would fight on this side]
export default {
  USA: {
    capital: "Washington", at: [-77.04,38.9], region: "North America",
    why: "The United States is the only nation that can fight a large war far from home. American forces struck more than 11,000 targets in the first month of the 2026 Iran war. That war also used up much of the stock of interceptors, and only 41% of Americans say they would fight for their country.",
    up: [
      "No other air force has as many combat aircraft, no other navy has as many carriers, and American weapons reach every continent.",
      "American satellites, early-warning aircraft and command networks earn the only full score for reconnaissance and command.",
      "About 150,000 soldiers could cross an ocean within two months, by this site’s estimate. No other nation comes close."
    ],
    down: [
      "The stock of Patriot interceptors was estimated at fewer than 1,000 in July 2026.",
      "Political division at home is among the highest in the top 50.",
      "The active ground force is smaller than those of China, India, North Korea and Russia."
    ],
    allies: [
      ["NATO, 32 members", "pact", "North Atlantic Treaty, 1949. An attack on one member is an attack on all, and each member decides what help to send.", "Allies came to America’s aid after the attacks of 2001. In 2026 several refused to join or support the Iran war.", 70],
      ["Australia", "pact", "ANZUS Treaty, 1951, and the AUKUS submarine and technology partnership, 2021.", "Australian forces have joined almost every major American war for a century.", 85],
      ["Japan", "pact", "Security Treaty, 1960. The United States must defend Japan. Japan’s duty is narrower.", "Japan hosts American bases and is preparing to act if a war over Taiwan threatens Japanese territory.", 60],
      ["South Korea", "pact", "Mutual Defense Treaty, 1953.", "South Korea hosts 28,500 American soldiers and focuses on North Korea.", 50],
      ["Philippines", "pact", "Mutual Defense Treaty, 1951.", "The Philippines has opened more bases to American forces since 2023.", 60],
      ["Israel", "partner", "No defence treaty. Close cooperation in arms and intelligence.", "The two attacked Iran together in 2026.", 50]
    ],
    src: [
      ["The 2026 Iran war (Wikipedia)", "https://en.wikipedia.org/wiki/2026_Iran_war"],
      ["US interceptor stocks after the Iran war (Stimson Center)", "https://www.stimson.org/2026/the-future-of-us-basing-in-the-gulf-after-the-2026-iran-war/"],
      ["US National Defense Strategy, January 2026", "https://media.defense.gov/2026/Jan/23/2003864773/-1/-1/0/2026-NATIONAL-DEFENSE-STRATEGY.PDF"],
      ["NATO: issues for the July 2026 summit (US Congressional Research Service)", "https://www.everycrsreport.com/reports/R49018.html"]
    ],
  },
  CHN: {
    capital: "Beijing", at: [116.41,39.9], region: "East Asia",
    why: "China has the factories to build more drones, ships and ammunition than any other nation, and the usable force of its armed services is second only to that of the United States. The Chinese army has not fought a war since 1979, and large purges have removed many experienced officers.",
    up: [
      "War production earns the only full score. No nation could replace its losses faster.",
      "The Chinese navy has the most major warships and submarines in this count.",
      "China has the second largest fleet of military satellites and early-warning aircraft."
    ],
    down: [
      "No combat since 1979 holds the combat record at 3 out of 10.",
      "The number of young men is shrinking quickly.",
      "About a quarter of the energy is imported, much of it by sea."
    ],
    allies: [
      ["North Korea", "pact", "Treaty of Friendship, 1961. It is China’s only defence treaty.", "North Korea sent troops to help Russia in 2024, so help for China is possible.", 40],
      ["Russia", "partner", "“No limits” partnership, 2022. No duty to fight.", "The two hold joint patrols and trade parts and energy. Neither has fought for the other.", 10],
      ["Pakistan", "partner", "No defence treaty.", "Most of Pakistan’s major weapons are Chinese. They worked well against India in 2025.", 10]
    ],
    src: [
      ["Doubts about China’s combat readiness (Dispatch Times)", "https://dispatchtimes.com/chinas-military-lacks-combat-readiness-despite-huge-arms-budget/"],
      ["Taiwan war games (CSIS)", "https://www.csis.org/analysis/first-battle-next-war-wargaming-chinese-invasion-taiwan"]
    ],
  },
  RUS: {
    capital: "Moscow", at: [37.62,55.75], region: "Eastern Europe",
    why: "Russia has lost about 1.7 million killed and wounded by Ukraine’s count without reaching its goals. The country keeps third place because its factories build an estimated 19,000 small attack drones a day and more than 3 million artillery shells a year.",
    up: [
      "Russian factories make more artillery shells than all of Europe together.",
      "Russia produces its own energy and exports food, so a blockade hurts less than it would hurt most nations.",
      "Electronic warfare units have years of battlefield practice."
    ],
    down: [
      "Russian troops gained only about 83 square kilometres of Ukraine in 2026, by the Institute for the Study of War’s count to 10 December.",
      "In late 2023 only 32% of Russians told a pollster that they would fight.",
      "Years of losses have left the army with older tanks and fewer trained crews."
    ],
    allies: [
      ["North Korea", "pact", "Comprehensive Strategic Partnership Treaty, 2024. Help if either is attacked.", "North Korean soldiers fought in Russia’s Kursk region, and North Korea ships shells and missiles.", 90],
      ["Belarus", "pact", "Union State, and a treaty on security guarantees, 2024. Russian nuclear weapons are based there.", "Belarus let Russia attack Ukraine from its land in 2022 but did not send its own army.", 50],
      ["Collective Security Treaty Organization", "pact", "Belarus, Kazakhstan, Kyrgyzstan and Tajikistan, 1992. Armenia has frozen its part.", "No member has sent troops to Ukraine.", 10],
      ["China", "partner", "“No limits” partnership, 2022. No duty to fight.", "China supplies parts and buys oil, but has not fought.", 5],
      ["Iran", "partner", "Partnership treaty, 2025. It contains no duty to defend.", "Iran supplied drones. Russia did not fight for Iran in 2026.", 5]
    ],
    src: [
      ["Russian losses, December 2026 (RBC-Ukraine)", "https://newsukraine.rbc.ua/news/russia-s-losses-in-ukraine-as-of-december-1798205970.html"],
      ["Russian weapons production (Defense and Tech)", "https://defenseandtech.com/russia-weapons-production-tanks-missiles-drones/"],
      ["Shell production in the United States, Europe and Russia (Defense and Tech)", "https://defenseandtech.com/155mm-shell-production-race-us-eu-russia/"],
      ["Ground gained in 2026 (Euromaidan Press, citing ISW)", "https://euromaidanpress.com/2026/12/11/putins-war-math-8100-km%C2%B2-claimed-about-83-km%C2%B2-by-isws-count/"],
      ["Why Iran’s allies stayed away (Yahoo News)", "https://www.yahoo.com/news/articles/where-iran-allies-why-moscow-085802403.html"]
    ],
  },
  ISR: {
    capital: "Jerusalem", at: [35.21,31.77], region: "Middle East",
    why: "Israel controlled the sky over Iran in 2026 and has one of the most skilled forces in the world. By March 2026 the air defence had used an estimated 81% of its Arrow long-range interceptors, a shortage that the Israeli army disputes. With about 10 million people, the country is weak in a long ground war.",
    up: [
      "Only Ukraine has a better combat record, and no nation scores higher for operating skill.",
      "Israeli firms build air defence, drones and missiles that have been proven in war.",
      "There are more young boys than young men, which is rare among rich nations."
    ],
    down: [
      "The army depends on reservists, who cannot leave their jobs for years.",
      "Israel loses most match-ups against nations of a similar rank, because open land battles reward larger armies.",
      "Interceptors run out sooner than an enemy’s cheap drones and missiles."
    ],
    allies: [
      ["United States", "partner", "No defence treaty. A ten-year aid agreement runs to 2028.", "American forces attacked Iran together with Israel in 2026 and have shot down missiles aimed at Israel.", 80],
      ["Egypt and Jordan", "none", "Peace treaties, 1979 and 1994. No duty to help.", "Jordan has shot down Iranian drones and missiles that crossed its sky.", 5],
      ["United Arab Emirates, Bahrain and Morocco", "none", "Abraham Accords, 2020. Normal relations, not a defence pact.", "All three share some warnings and buy Israeli weapons.", 3]
    ],
    src: [
      ["Questions over Israel’s interceptor stocks (France 24)", "https://www.france24.com/en/live-news/20260328-questions-over-israel-s-interceptor-stockpiles-as-mideast-war-drags-on"],
      ["The 2026 Iran war (Wikipedia)", "https://en.wikipedia.org/wiki/2026_Iran_war"]
    ],
  },
  UKR: {
    capital: "Kyiv", at: [30.52,50.45], region: "Eastern Europe",
    why: "Ukraine has held off a much larger Russian army since 2022 and gave up very little ground in 2026. No other nation makes and uses drones as well. The score assumes that foreign aid continues. The match-ups do not, and alone Ukraine loses most of them.",
    up: [
      "No nation scores higher for drones or for its combat record.",
      "Ukrainian forces change their drones, jamming and tactics within weeks, not years.",
      "The people have shown the will to fight, not only told pollsters about it."
    ],
    down: [
      "Partners pay for much of the war and supply most interceptors.",
      "Losses and emigration have cut the number of young men.",
      "No nation has a treaty duty to defend Ukraine."
    ],
    allies: [
      ["Coalition of the Willing, more than 30 nations", "partner", "Paris Declaration, January 2026. It promises binding guarantees once the fighting stops.", "Its members send weapons, money and training, but no combat troops.", 5],
      ["United States", "partner", "No defence treaty. Guarantees are still being negotiated.", "In late 2026 Washington ruled out American troops and bases in Ukraine after the war.", 2],
      ["United Kingdom", "partner", "100-Year Partnership, 2025.", "Britain trains Ukrainian soldiers and builds drones with Ukraine.", 5]
    ],
    src: [
      ["War report card, 23 December 2026 (Russia Matters)", "https://www.russiamatters.org/news/russia-ukraine-war-report-card/russia-ukraine-war-report-card-dec-23-2026"],
      ["Drone production (Drones Era)", "https://dronesera.com/ukraine-fpv-drone-production-scale-economics-2026/"],
      ["Paris Declaration, 6 January 2026 (Polish government)", "https://www.gov.pl/attachment/88c1e58c-440a-431e-8a5c-693c8d593562"],
      ["US rules out troops and bases (Kyiv Independent)", "https://kyivindependent.com/exclusive-us-rules-out-troops-military-bases-in-ukraine-under-post-war-security-guarantees-falling-short-of-kyivs-expectations/"]
    ],
  },
  IND: {
    capital: "New Delhi", at: [77.21,28.61], region: "South Asia",
    why: "India has a very large army, population and budget, and 76% of Indians say they would fight. On the first day of fighting with Pakistan in May 2025, the Indian air force is assessed to have lost at least three fighter jets. Indian planners must also be ready to face China and Pakistan at the same time.",
    up: [
      "The armed forces have 1.5 million active soldiers and one of the largest tank and artillery parks.",
      "BrahMos missiles got through Pakistan’s air defence in 2025.",
      "India grows about as much food as its people eat."
    ],
    down: [
      "Weapons from Russia, France, Israel and the United States are hard to connect and maintain.",
      "Political division at home is high.",
      "Much of the ground equipment is older than that of India’s rivals."
    ],
    allies: [
      ["Russia", "partner", "A long partnership in arms. No duty to fight.", "Russia supplies jets, tanks and air defence, but would not fight China for India.", 3],
      ["United States", "partner", "Major Defense Partner since 2016.", "The United States sells aircraft and shares intelligence. Washington pressed both sides to stop in May 2025.", 5],
      ["The Quad: Australia, Japan and the United States", "none", "A forum for talks and exercises, not an alliance.", "The members avoid calling the group a defence pact.", 3],
      ["France", "partner", "Strategic partnership, 1998.", "France sold India its Rafale jets.", 2]
    ],
    src: [
      ["What India and Pakistan learned a year after the 2025 war (Al Jazeera)", "https://www.aljazeera.com/news/2026/5/10/two-wins-two-losses-what-india-pakistan-have-learned-a-year-after-war"],
      ["How Pakistan’s network surprised India (London Dialogue)", "https://londondialogue.org/the-trap-india-walked-into-pakistans-networked-surprise-of-may-2025/"],
      ["US commission on the May 2025 air battle (Defense News Today)", "https://defensenewstoday.info/us-commission-pakistan-beats-india-in-may-2025-clash/"]
    ],
  },
  KOR: {
    capital: "Seoul", at: [126.98,37.57], region: "East Asia",
    why: "Only China and the United States have more modern, working tank and artillery power than South Korea, and Korean factories make shells quickly. South Korea wins most match-ups against nations of a similar rank. The score is held down by a lack of recent combat, a small drone force and a fast-shrinking number of young men.",
    up: [
      "Usable ground firepower ranks third in the world in this count.",
      "Korean firms build tanks, howitzers, missiles, jets and warships, and export them.",
      "Cheongung-II interceptors reportedly hit 29 of 30 targets over the United Arab Emirates in 2026."
    ],
    down: [
      "There are fewer than half as many young boys as young men. Only Singapore falls faster in the top 50.",
      "83% of the energy is imported, and food imports equal half of the supply.",
      "The drone force is small for such a wealthy country."
    ],
    allies: [
      ["United States", "pact", "Mutual Defense Treaty, 1953.", "28,500 American soldiers are based in South Korea. The 2026 US strategy gives Seoul the main role against the North.", 90],
      ["United Nations Command", "partner", "Members declared in 1953 that they would respond together if war returned.", "The members train in Korea, but each government would still decide.", 35],
      ["Japan", "none", "No defence treaty.", "The two share missile warnings through the United States.", 15]
    ],
    src: [
      ["Cheongung-II results (Korea Times)", "https://www.koreatimes.co.kr/world/20260420/will-south-koreas-goldilocks-missile-dent-chinas-middle-east-arms-ambitions"],
      ["Ammunition production (Ukraine War Analytics)", "https://ukraine-war-analytics.com/weapons/nato-ammo-production-scale-2026.html"],
      ["War plans and the transfer of command (Korea Times)", "https://www.koreatimes.co.kr/southkorea/defense/20261223/defense-minister-says-wartime-contingency-plan-certainly-needs-updating-following-opcon-transfer"],
      ["US National Defense Strategy, January 2026", "https://media.defense.gov/2026/Jan/23/2003864773/-1/-1/0/2026-NATIONAL-DEFENSE-STRATEGY.PDF"],
      ["No defence treaty covers Taiwan, nor Japan and South Korea (The Economy)", "https://economy.ac/review/2026/12/202612300839"]
    ],
  },
  TUR: {
    capital: "Ankara", at: [32.85,39.93], region: "Middle East",
    why: "Türkiye exports more armed drones than any other nation and was the first to put an unmanned fighter jet into service. In August 2026 Ankara signed the Mecca defence pact with Saudi Arabia and Pakistan. The pact raises Turkish influence and the risk of being drawn into other wars.",
    up: [
      "Turkish drones shaped the wars in Libya, Karabakh and Ethiopia.",
      "Turkish industry builds most of the country’s ships, armour, drones and missiles.",
      "The army is the second largest in NATO."
    ],
    down: [
      "Political division at home is the second highest of the 82 nations scored.",
      "The fighter jets are ageing, and their replacements are late.",
      "70% of the energy is imported."
    ],
    allies: [
      ["NATO, 32 members", "pact", "Member since 1952. An attack on one member is an attack on all, and each member decides what help to send.", "The purchase of Russian air defence missiles cost Türkiye a place in the F-35 programme. The Turkish army still matters to the alliance.", 60],
      ["Saudi Arabia and Pakistan", "pact", "Mecca pact, August 2026. An attack on one is an attack on all.", "The pact was used for the first time in October 2026, for Saudi Arabia.", 40],
      ["Azerbaijan", "pact", "Shusha Declaration, 2021. Help if either is attacked.", "Turkish drones and advisers helped Azerbaijan win in 2020.", 70]
    ],
    src: [
      ["First unmanned fighter jet in service (Daily Sabah)", "https://www.dailysabah.com/business/economy/turkiye-becomes-1st-to-add-unmanned-fighter-jet-to-military-inventory"],
      ["Mecca pact used for the first time, October 2026 (Al Jazeera)", "https://www.aljazeera.com/news/2026/10/5/mecca-alliance-agrees-to-activate-collective-deterrence-measures"],
      ["Turkish parliament ratifies the Mecca pact, November 2026 (Al Jazeera)", "https://www.aljazeera.com/news/2026/11/6/turkiyes-parliament-ratifies-mecca-defence-agreement"]
    ],
  },
  PAK: {
    capital: "Islamabad", at: [73.05,33.68], region: "South Asia",
    why: "In May 2025 Pakistan linked Chinese jets, missiles and radars into one network and shot down Indian fighters. 86% of Pakistanis say they would fight. Pakistani air defence could not stop India’s BrahMos missiles, and the economy is weak.",
    up: [
      "The air force hit Indian jets from about 200 km away by connecting radars, aircraft and missiles.",
      "The population is young and growing.",
      "The army is large for its budget."
    ],
    down: [
      "Air defence could not protect the air bases from Indian missiles.",
      "India spends almost eight times as much on defence.",
      "The best weapons depend on supplies from China."
    ],
    allies: [
      ["Saudi Arabia and Türkiye", "pact", "Mecca pact, August 2026. An attack on one is an attack on all.", "Pakistan agreed to send troops to Saudi Arabia in October 2026. Help in the other direction is untested.", 35],
      ["China", "partner", "No defence treaty. Close partners since the 1960s.", "China supplies most of Pakistan’s major weapons.", 15],
      ["United States", "partner", "Major non-NATO ally since 2004. No duty to defend.", "The United States sells parts and mediates with India.", 2]
    ],
    src: [
      ["What India and Pakistan learned a year after the 2025 war (Al Jazeera)", "https://www.aljazeera.com/news/2026/5/10/two-wins-two-losses-what-india-pakistan-have-learned-a-year-after-war"],
      ["US commission on the May 2025 air battle (Defense News Today)", "https://defensenewstoday.info/us-commission-pakistan-beats-india-in-may-2025-clash/"],
      ["Mecca pact used for the first time, October 2026 (Al Jazeera)", "https://www.aljazeera.com/news/2026/10/5/mecca-alliance-agrees-to-activate-collective-deterrence-measures"]
    ],
  },
  PRK: {
    capital: "Pyongyang", at: [125.75,39.03], region: "East Asia",
    note: "The equipment database lists no artillery for North Korea. The count here follows the size published by the IISS, about 14,100.",
    why: "Most of North Korea’s equipment is old. After discounts for upkeep and quality, only a small part of the listed ground firepower counts. The list is so long that what remains still ranks high. North Korean soldiers fought in Russia’s Kursk region, and more than one million shells a year go to Russia.",
    up: [
      "No nation in this count has more artillery.",
      "North Korean missiles can reach all of South Korea and Japan.",
      "Soldiers gained real combat experience in Russia."
    ],
    down: [
      "The aircraft are decades old and could not contest the sky.",
      "There are almost no satellites or early-warning aircraft.",
      "Food is short, and the tanks date from the Cold War."
    ],
    allies: [
      ["Russia", "pact", "Comprehensive Strategic Partnership Treaty, 2024. Help if either is attacked.", "Russia trades food, money and technology for North Korean troops and shells.", 60],
      ["China", "pact", "Treaty of Friendship, 1961.", "Many readings hold that China owes nothing if North Korea attacks first. In that case this site uses 20%.", 70]
    ],
    src: [
      ["North Korean missile crews with a Russian brigade (Tech Times)", "https://www.techtimes.com/articles/323696/20260810/north-korea-embeds-missile-crews-russian-brigade-gaining-combat-launch-experience.htm"],
      ["Shells sent to Russia (Ukraine War Analytics)", "https://ukraine-war-analytics.com/weapons/ukraine-artillery-shell-shortage-2026.html"]
    ],
  },
  FRA: {
    capital: "Paris", at: [2.35,48.86], region: "Western Europe",
    why: "France builds its own jets, submarines, missiles and nuclear weapons and has long experience of fighting abroad. In a major war, analysts think that Paris could send only one brigade of 7,000 to 8,000 soldiers at a time.",
    up: [
      "France can act without permission from others, because nearly all French weapons are made at home.",
      "The French navy has a nuclear-powered aircraft carrier. Only the United States has others.",
      "France exports food, and nuclear plants supply much of the power."
    ],
    down: [
      "Ammunition would last about six weeks of heavy fighting, by this site’s estimate.",
      "There are 225 tanks for a country of 67 million.",
      "In 2015 only 29% said that they would fight."
    ],
    allies: [
      ["NATO, 32 members", "pact", "North Atlantic Treaty, 1949. An attack on one member is an attack on all, and each member decides what help to send.", "France commands NATO’s battlegroup in Romania.", 90],
      ["Germany", "pact", "Treaty of Aachen, 2019. Help by all means, including armed force.", "The two plan together but disagree on joint weapons projects.", 90],
      ["United Kingdom", "pact", "Lancaster House treaties, 2010, and a 2025 declaration on coordinating nuclear forces.", "The two share a joint expeditionary force.", 85],
      ["Poland", "pact", "Treaty of Nancy, 2025. Help if either is attacked.", "Paris has offered Poland a role in French nuclear deterrence.", 75],
      ["Greece", "pact", "Defence agreement, 2021. Help if either is attacked.", "Greece bought French jets and frigates.", 50]
    ],
    src: [
      ["Europe’s readiness for war (M. Feldman)", "https://mfeldman.substack.com/p/europe-is-saber-rattling-but-in-no"],
      ["Nancy Treaty and the French nuclear offer to Poland (New Eastern Europe)", "https://neweasterneurope.eu/2026/06/18/nancy-and-the-politics-of-deterrence-reading-the-french-nuclear-offer-to-poland/"]
    ],
  },
  JPN: {
    capital: "Tokyo", at: [139.69,35.68], region: "East Asia",
    why: "Japan’s usable navy ranks behind only those of the United States and China, and its missile defence is among the best. Only 9% of Japanese say they would fight, the lowest share of any nation surveyed, and the forces are 12% short of their planned strength.",
    up: [
      "A large modern navy and air force protect the islands.",
      "A strategy adopted in December 2026 raises spending and adds long-range missiles.",
      "Political division at home is low."
    ],
    down: [
      "Japan has not fought since 1945.",
      "87% of the energy is imported, and food imports equal half of the supply.",
      "The forces struggle to recruit, and the number of young men is shrinking."
    ],
    allies: [
      ["United States", "pact", "Security Treaty, 1960.", "Tens of thousands of American troops are based in Japan.", 90],
      ["Australia", "partner", "Joint declaration, 2022. They consult on threats.", "The two train together, and Australia chose Japanese frigates.", 25],
      ["Philippines", "partner", "Agreement on visiting troops, in force since 2025.", "Japan gives patrol ships and radars.", 5],
      ["South Korea", "none", "No defence treaty.", "The two share missile warnings through the United States.", 10]
    ],
    src: [
      ["National Security Strategy, December 2026 (Japanese Ministry of Defense)", "https://www.mod.go.jp/j/policy/agenda/guideline/strategy/pdf/strategy_en.pdf"],
      ["Forces at 88% of planned strength (Fashion Times)", "https://www.fashiontimes.co.uk/japan-considers-cutting-ground-self-defence-force-positions-1768982"],
      ["No defence treaty covers Taiwan, nor Japan and South Korea (The Economy)", "https://economy.ac/review/2026/12/202612300839"]
    ],
  },
  TWN: {
    capital: "Taipei", at: [121.57,25.03], region: "East Asia",
    why: "Taiwan has 330 combat aircraft, about 1,000 tanks, dense air defence and a long list of reservists. The army has fewer than 10,000 combat drones of its own, almost all energy is imported, and no formal ally stands with the island against China.",
    up: [
      "Air defence is among the densest in the world.",
      "A mountainous island behind 130 km of sea is hard to invade.",
      "Taiwan makes its own long-range missiles."
    ],
    down: [
      "A budget cut in 2026 hit the drone programme of the armed forces.",
      "A blockade would hurt quickly, because energy and most food arrive by ship. Stocks of liquid gas last about 11 days.",
      "The army has no combat experience in decades."
    ],
    allies: [
      ["United States", "partner", "Taiwan Relations Act, 1979. It sells arms and makes no promise to fight.", "Most war games assume that the United States joins. Washington leaves the question open.", 50],
      ["Japan", "none", "No treaty.", "Japan’s prime minister said in 2025 that a war over Taiwan could threaten Japan’s survival.", 40]
    ],
    src: [
      ["Cost of the drone budget cut (The Diplomat)", "https://thediplomat.com/2026/05/taiwans-special-defense-budget-cut-will-cost-its-drone-capabilities/"],
      ["Taiwan war games (CSIS)", "https://www.csis.org/analysis/first-battle-next-war-wargaming-chinese-invasion-taiwan"],
      ["No defence treaty covers Taiwan, nor Japan and South Korea (The Economy)", "https://economy.ac/review/2026/12/202612300839"]
    ],
  },
  GBR: {
    capital: "London", at: [-0.13,51.51], region: "Western Europe",
    why: "The United Kingdom builds drones with Ukraine and learns from that war faster than most. In an exercise that assumed a major war, British ammunition ran out in eight days. The regular army has only about 74,000 soldiers.",
    up: [
      "Britain ranks fourth in the Belfer Center’s index of cyber power.",
      "Submarines, two aircraft carriers and overseas bases give the country reach.",
      "A submarine with nuclear missiles is always at sea."
    ],
    down: [
      "There is little ground-based air defence to protect the cities.",
      "The army has fewer than 300 tanks and fewer than 200 artillery pieces.",
      "Food imports equal more than 40% of the supply."
    ],
    allies: [
      ["NATO, 32 members", "pact", "North Atlantic Treaty, 1949. An attack on one member is an attack on all, and each member decides what help to send.", "Britain leads NATO’s battlegroup in Estonia.", 90],
      ["United States", "pact", "NATO, the AUKUS partnership and shared nuclear technology since 1958.", "The two share intelligence more closely than any other pair.", 70],
      ["Germany", "pact", "Kensington Treaty, 2025. Help if either is attacked.", "The two develop long-range missiles together.", 85],
      ["Poland", "pact", "Treaty on Security and Defence Partnership, May 2026. Help if either is attacked.", "The treaty was signed but not yet in force when it was published.", 80],
      ["Five Power Defence Arrangements", "partner", "Australia, Malaysia, New Zealand, Singapore and the United Kingdom, 1971. They consult if Malaysia or Singapore is attacked.", "The members train together every year. No member has had to act on the agreement.", 5]
    ],
    src: [
      ["Eight days of ammunition (Tom Tugendhat)", "https://thereset.tomtugendhat.org/p/eight-days-then-its-over"],
      ["Kensington Treaty, July 2025 (Al Jazeera)", "https://www.aljazeera.com/news/2025/7/17/uk-and-germany-sign-first-bilateral-treaty-since-ww2-with-focus-on-defence"],
      ["United Kingdom and Poland treaty, May 2026 (UK government)", "https://assets.publishing.service.gov.uk/media/6a391f460bea238415c9a3a6/CS_Poland_1.2026_Treaty_Security_Defence_Partnership.pdf"],
      ["Europe’s readiness for war (M. Feldman)", "https://mfeldman.substack.com/p/europe-is-saber-rattling-but-in-no"]
    ],
  },
  IRN: {
    capital: "Tehran", at: [51.39,35.69], region: "Middle East",
    note: "Combat aircraft are set at 50 to reflect losses in the 2026 war. Public lists still show about 255.",
    why: "Iran lost most of its navy and air force in the 2026 war and has kept fighting for ten months with cheap drones and missiles. Russia and China condemned the attacks on Iran but did not fight at its side.",
    up: [
      "By early May 2026 Iranian forces had fired more than 2,800 missiles and drones at the United Arab Emirates alone.",
      "Iran produces its own energy and most of its food.",
      "Mountains and 92 million people make the country very hard to occupy."
    ],
    down: [
      "The air force is almost gone. This count allows Iran 50 combat aircraft.",
      "Air defence could not protect the cities and bases.",
      "Factories are damaged, and few nations will supply Tehran."
    ],
    allies: [
      ["Armed groups: Houthis, Hezbollah, Iraqi militias", "partner", "No treaty. Iran arms and funds them.", "The Houthis attacked Saudi Arabia from September 2026.", 75],
      ["Russia", "partner", "Partnership treaty, 2025. It contains no duty to defend.", "Moscow condemned the 2026 attacks and stayed out.", 5],
      ["China", "partner", "25-year cooperation plan, 2021. No duty to defend.", "Beijing condemned the 2026 attacks and stayed out.", 5]
    ],
    src: [
      ["The Iran war after ten months (R. Blasi)", "https://rickblasi.substack.com/p/the-iran-war-ten-months-after-trumps"],
      ["Where are Iran’s allies? (Al Jazeera)", "https://www.aljazeera.com/amp/features/2026/3/5/where-are-irans-allies-why-moscow-beijing-are-keeping-their-distance"],
      ["Lessons of the 2026 missile and drone attacks (Defence Arabia)", "https://defencearabia.com/en/middle-east-missile-drone-attacks-lessons-2026-en/"],
      ["The 2026 Iran war (Wikipedia)", "https://en.wikipedia.org/wiki/2026_Iran_war"]
    ],
  },
  EGY: {
    capital: "Cairo", at: [31.24,30.04], region: "Middle East",
    why: "Egypt lists 2,000 tanks and more than 570 combat aircraft. After discounts for upkeep and quality only a part of the ground firepower counts, because weapons from many suppliers are hard to maintain. What remains is still more than most nations ranked close to Egypt have.",
    up: [
      "The army is the largest in the Arab world.",
      "There is a dense network of air defence batteries.",
      "The population is young and growing."
    ],
    down: [
      "Weapons from the United States, Russia, France and others do not work well together.",
      "Egypt has not fought a large war since 1973.",
      "A quarter of the energy and much of the wheat are imported."
    ],
    allies: [
      ["United States", "partner", "Major non-NATO ally, with yearly military aid since the 1979 peace with Israel.", "The aid buys access and calm, not a promise to defend Egypt.", 5],
      ["Arab League", "pact", "Joint Defence Treaty, 1950.", "The treaty has rarely led to joint action.", 15],
      ["Saudi Arabia and the Gulf states", "partner", "No defence treaty.", "The Gulf states support Egypt with money. Türkiye has said that Egypt could join the Mecca pact.", 10]
    ],
    src: [
      ["Military strength in Africa (Silent Dossier)", "https://silentdossier.com/military-strength/africa"],
      ["Why Egypt leads in Africa (Envanter Medya)", "https://envantermedya.com/en/en-why-egypt-strongest-military-africa/"],
      ["What a major non-NATO ally is, and who they are (Anadolu)", "https://aa.com.tr/en/world/explainer-major-non-nato-allies-who-are-they-and-what-does-the-status-mean/3749370"]
    ],
  },
  VNM: {
    capital: "Hanoi", at: [105.85,21.03], region: "Southeast Asia",
    why: "Vietnam lists 5 million reservists and has a long record of outlasting stronger invaders. The tanks and artillery are old, and a policy of joining no alliance means that Vietnam would fight alone.",
    up: [
      "No other nation in this count lists as many reservists.",
      "Jungle, mountains and a long coast favour a patient defender.",
      "Vietnam ranked eighth in the Belfer Center’s index of cyber power."
    ],
    down: [
      "Most ground equipment is Soviet-era.",
      "The air force has only about 70 combat aircraft.",
      "New weapons used to come from Russia, and Moscow now keeps them."
    ],
    allies: [
      ["None, by policy", "none", "The “four no’s”: no alliances, no siding with one country against another, no foreign bases, no use of force in relations.", "Hanoi keeps good relations with China, Russia, the United States, Japan and India at the same time.", 2]
    ],
    src: [],
  },
  DEU: {
    capital: "Berlin", at: [13.4,52.52], region: "Western Europe",
    why: "Germany raised defence spending by 24% in 2025, to the fourth highest in the world, and is expanding its shell factories quickly. That money has not yet become units that are ready to fight.",
    up: [
      "The budget and industry can rebuild the forces faster than most of Europe can.",
      "German firms make some of the best tanks, howitzers and air defence systems in use.",
      "Political division is close to the world average."
    ],
    down: [
      "Germany has not fought a large war since 1945, and much equipment waits for repair.",
      "70% of the energy is imported.",
      "The army has fewer than 300 tanks and about 170 artillery pieces."
    ],
    allies: [
      ["NATO, 32 members", "pact", "Member since 1955. An attack on one member is an attack on all, and each member decides what help to send.", "Germany is stationing a full brigade in Lithuania.", 90],
      ["France", "pact", "Treaty of Aachen, 2019. Help by all means, including armed force.", "The two plan together but disagree on joint weapons projects.", 90],
      ["United Kingdom", "pact", "Kensington Treaty, 2025. Help if either is attacked.", "The two develop long-range missiles together.", 85],
      ["United States", "pact", "NATO, with American nuclear weapons stored in Germany.", "Washington announced troop cuts in Germany in May 2026.", 60]
    ],
    src: [
      ["Military spending in 2025 (SIPRI)", "https://www.sipri.org/sites/default/files/2026-04/2604_milex_2025.pdf"],
      ["New German shell plant (Bulgarian Military)", "https://bulgarianmilitary.com/2025/04/22/germanys-new-plant-to-flood-nato-with-350k-artillery-shells/"],
      ["Kensington Treaty, July 2025 (Al Jazeera)", "https://www.aljazeera.com/news/2025/7/17/uk-and-germany-sign-first-bilateral-treaty-since-ww2-with-focus-on-defence"],
      ["US troop cuts in Germany, May 2026 (Reuters, via Al-Monitor)", "https://www.al-monitor.com/index%2Ephp/originals/2026/05/analysis-trumps-germany-troop-cuts-show-limits-nato-efforts-keep-us-board"]
    ],
  },
  ITA: {
    capital: "Rome", at: [12.5,41.9], region: "Southern Europe",
    why: "Italy has a strong navy and solid shipbuilding and aircraft industries. The army has only 113 tanks, and 14% of Italians say they would fight, the second lowest share of the nations surveyed.",
    up: [
      "The Italian navy is one of the most capable in the Mediterranean.",
      "Italian firms build warships, helicopters and missiles for export.",
      "Italian troops have long experience of peacekeeping missions abroad."
    ],
    down: [
      "Few citizens say that they would fight.",
      "79% of the energy is imported.",
      "There is little heavy equipment for a land war."
    ],
    allies: [
      ["NATO, 32 members", "pact", "North Atlantic Treaty, 1949. An attack on one member is an attack on all, and each member decides what help to send.", "Italy hosts American bases and leads NATO’s battlegroup in Bulgaria.", 90],
      ["United Kingdom and Japan", "partner", "A joint programme to build a new fighter jet, 2022.", "The programme ties their industries together. It is not a defence pact.", 5],
      ["United States", "pact", "NATO, with American bases and nuclear weapons in Italy.", "Doubts about American help have grown across Europe in 2026.", 60]
    ],
    src: [
      ["NATO: issues for the July 2026 summit (US Congressional Research Service)", "https://www.everycrsreport.com/reports/R49018.html"]
    ],
  },
  GRC: {
    capital: "Athens", at: [23.73,37.98], region: "Southern Europe",
    why: "Greece spends about 3% of its economy on defence and has almost 1,300 tanks, many of them old models. Much of the Greek force is tied to watching Türkiye, which is also a member of NATO.",
    up: [
      "No other European Union member has more tanks and artillery.",
      "Conscription gives Greece a large trained reserve for its size.",
      "French jets and frigates are renewing the air force and navy."
    ],
    down: [
      "Many tanks and guns date from the Cold War.",
      "94% of the energy is imported.",
      "Few weapons are made in Greece."
    ],
    allies: [
      ["NATO, 32 members", "pact", "Member since 1952. An attack on one member is an attack on all, and each member decides what help to send.", "The treaty does not say what happens if two members fight each other.", 50],
      ["France", "pact", "Defence agreement, 2021. Help if either is attacked.", "France sent ships and jets during the 2020 dispute with Türkiye.", 60],
      ["United States", "pact", "NATO, and an agreement on bases such as Souda Bay in Crete.", "Washington uses the bases but avoids taking sides against Türkiye.", 25],
      ["Israel and Cyprus", "partner", "Three-way military cooperation.", "The three train together and buy each other’s weapons.", 5]
    ],
    src: [],
  },
  SGP: {
    capital: "Singapore", at: [103.82,1.35], region: "Southeast Asia",
    why: "Singapore is rated the best trained and maintained force in Southeast Asia and can call up about 250,000 reservists quickly. The whole country is the size of one city, so there is no room to retreat.",
    up: [
      "Upkeep and training are close to the best in the world.",
      "Modern jets, submarines and air defence cover a very small area.",
      "National service provides a large reserve."
    ],
    down: [
      "All of the energy and nearly all of the food are imported.",
      "The number of young men will fall faster than in any other top 50 nation.",
      "An invader needs to advance only a few kilometres."
    ],
    allies: [
      ["Five Power Defence Arrangements", "partner", "Australia, Malaysia, New Zealand, Singapore and the United Kingdom, 1971. They consult if Malaysia or Singapore is attacked.", "The members train together every year. No member has had to act on the agreement.", 25],
      ["United States", "partner", "Agreement on the use of bases, 1990, renewed to 2035.", "American ships and aircraft use bases in Singapore. There is no duty to defend.", 15],
      ["Australia", "partner", "Comprehensive partnership and shared training areas.", "Singapore trains its army in Queensland.", 15]
    ],
    src: [],
  },
  POL: {
    capital: "Warsaw", at: [21.01,52.23], region: "Eastern Europe",
    why: "Poland spends about 4.5% of its economy on defence and has raised its tank fleet to more than 940. With few reserves and only about 80 combat aircraft, Polish forces are still worn down by nations with larger reserves.",
    up: [
      "The tank fleet is one of the largest and newest in Europe.",
      "New rocket artillery reaches deep behind a front.",
      "Poland borders Ukraine and learns from the war every day."
    ],
    down: [
      "Political division at home is the third highest of the 82 nations scored.",
      "The reserve is small, so losses are hard to replace.",
      "The air force is thin until new F-35 jets arrive."
    ],
    allies: [
      ["NATO, 32 members", "pact", "Member since 1999. An attack on one member is an attack on all, and each member decides what help to send.", "Poland is the main route for aid to Ukraine and the likely front line in a war with Russia.", 85],
      ["France", "pact", "Treaty of Nancy, 2025. Help if either is attacked.", "Paris has offered Poland a role in French nuclear deterrence.", 75],
      ["United Kingdom", "pact", "Treaty on Security and Defence Partnership, May 2026. Help if either is attacked.", "The treaty was signed but not yet in force when it was published.", 80],
      ["United States", "pact", "NATO, with American troops and a missile defence base in Poland.", "Poland is one of Washington’s favoured allies in Europe.", 60]
    ],
    src: [
      ["Nancy Treaty and the French nuclear offer to Poland (New Eastern Europe)", "https://neweasterneurope.eu/2026/06/18/nancy-and-the-politics-of-deterrence-reading-the-french-nuclear-offer-to-poland/"],
      ["United Kingdom and Poland treaty, May 2026 (UK government)", "https://assets.publishing.service.gov.uk/media/6a391f460bea238415c9a3a6/CS_Poland_1.2026_Treaty_Security_Defence_Partnership.pdf"],
      ["NATO: issues for the July 2026 summit (US Congressional Research Service)", "https://www.everycrsreport.com/reports/R49018.html"]
    ],
  },
  FIN: {
    capital: "Helsinki", at: [24.94,60.17], region: "Northern Europe",
    why: "Finland has the largest artillery force in western Europe and about 233,000 reservists. In a Finnish survey 83% said that they would defend the country. The air force and navy are small, and the Finnish army was late to adopt drones.",
    up: [
      "Conscription and yearly training keep the reserve ready.",
      "Forests, lakes and winter favour the defender.",
      "Finns show one of the strongest wills to defend their country in Europe."
    ],
    down: [
      "The active force is only about 24,000.",
      "The border with Russia is more than 1,300 km long.",
      "New F-35 jets are still arriving."
    ],
    allies: [
      ["NATO, 32 members", "pact", "Member since 2023. An attack on one member is an attack on all, and each member decides what help to send.", "Finland hosts a new NATO land headquarters.", 85],
      ["Sweden, Norway and Denmark", "pact", "NATO and Nordic Defence Cooperation.", "The Nordic nations plan to run their air forces as one.", 90],
      ["United States", "pact", "NATO, and an agreement on the use of Finnish bases, 2023.", "Doubts about American help have grown across Europe in 2026.", 60]
    ],
    src: [
      ["Finnish Defence Forces (Wikipedia)", "https://en.wikipedia.org/wiki/Finnish_Defence_Forces"],
      ["NATO’s eastern flank prepares (Yahoo News)", "https://www.yahoo.com/news/world/articles/natos-eastern-flank-prepares-fend-080101772.html"],
      ["Nordic nations unite their air power, December 2026 (US News)", "https://www.usnews.com/news/world/articles/2026-12-17/peacemakers-turned-preppers-nordics-unite-air-power-to-deter-russia"]
    ],
  },
  ESP: {
    capital: "Madrid", at: [-3.7,40.42], region: "Southern Europe",
    why: "Spain raised defence spending by 50% in 2025 and has one of the largest shell factories in Europe. The armed forces have no recent experience of a major war, and the drone force is still small.",
    up: [
      "A Spanish plant can make about 450,000 artillery shells a year.",
      "The navy is balanced and modern.",
      "Political division is close to the world average."
    ],
    down: [
      "Spain has not fought a large war in living memory.",
      "78% of the energy is imported.",
      "In late 2023 only 29% said that they would fight."
    ],
    allies: [
      ["NATO, 32 members", "pact", "Member since 1982. An attack on one member is an attack on all, and each member decides what help to send.", "Spain leads NATO’s battlegroup in Slovakia but rejected the alliance’s spending target.", 85],
      ["United States", "pact", "NATO, and shared bases at Rota and Morón.", "Madrid refused to let the United States use the bases for the Iran war in 2026.", 45]
    ],
    src: [
      ["SIPRI Yearbook 2026, summary", "https://www.sipri.org/sites/default/files/2026-06/yb26_summary_en_1.pdf"],
      ["Shell plants in Spain and Germany (Bulgarian Military)", "https://bulgarianmilitary.com/2025/04/22/germanys-new-plant-to-flood-nato-with-350k-artillery-shells/"],
      ["Spain refuses use of bases (NPR)", "https://www.opb.org/article/2026/05/08/iran-war-is-changing-u-s-role-in-nato/"]
    ],
  },
  DZA: {
    capital: "Algiers", at: [3.06,36.75], region: "North Africa",
    why: "Algeria has the largest defence budget in Africa, 25.4 billion US dollars, and almost 1,500 tanks. Arms imports have fallen by 78%, because Russia keeps weapons for its own war.",
    up: [
      "The armed forces have modern Russian air defence and missiles.",
      "Algeria exports large amounts of gas and oil.",
      "The population is young and growing."
    ],
    down: [
      "New weapons and parts depend on Russia.",
      "The army has little recent combat experience.",
      "Food imports equal more than 40% of the supply."
    ],
    allies: [
      ["Russia", "partner", "Strategic partnership. No duty to fight.", "Russia was the main supplier until its own war took priority.", 2],
      ["Arab League", "pact", "Joint Defence Treaty, 1950.", "The treaty has rarely led to joint action, and Algeria’s rival Morocco is also a member.", 10]
    ],
    src: [
      ["Who received the most weapons (Escudo Digital)", "https://www.escudodigital.com/en/latest-reports/rearmament-2026-countries-received-most-weapons-placed-largest-orders.html"],
      ["Military spending in 2025 (SIPRI)", "https://www.sipri.org/sites/default/files/2026-04/2604_milex_2025.pdf"]
    ],
  },
  SAU: {
    capital: "Riyadh", at: [46.72,24.69], region: "Middle East",
    why: "Saudi Arabia buys advanced weapons and has more than 900 tanks and 380 combat aircraft. The score for operating them is low, and only a small part of the listed ground firepower would still be supplied late in a long war. The Houthis have attacked Saudi cities and oil sites with missiles and drones since September 2026.",
    up: [
      "The defence budget is one of the ten largest in the world.",
      "The fighter jets are modern.",
      "What remains after deep discounts still beats many nations ranked close to Saudi Arabia."
    ],
    down: [
      "The war in Yemen from 2015 did not defeat the Houthis.",
      "The armed forces depend on foreign crews, parts and ammunition.",
      "Food imports equal almost three quarters of the supply."
    ],
    allies: [
      ["Pakistan", "pact", "Defence agreement, 2025, widened into the Mecca pact in August 2026.", "Pakistan already had thousands of soldiers there and agreed to send more in October 2026.", 70],
      ["Türkiye", "pact", "Mecca pact, August 2026. An attack on one is an attack on all.", "Türkiye agreed to deploy forces in October 2026, and its parliament ratified the pact in November.", 50],
      ["United States", "partner", "Major non-NATO ally since January 2026. No duty to defend.", "American forces helped to defend Gulf skies in the Iran war.", 45],
      ["Gulf Cooperation Council", "pact", "Joint Defence Agreement, 2000.", "Members share warnings but rarely fight together.", 25]
    ],
    src: [
      ["Mecca pact used for the first time, October 2026 (Al Jazeera)", "https://www.aljazeera.com/news/2026/10/5/mecca-alliance-agrees-to-activate-collective-deterrence-measures"],
      ["Turkish parliament ratifies the Mecca pact, November 2026 (Al Jazeera)", "https://www.aljazeera.com/news/2026/11/6/turkiyes-parliament-ratifies-mecca-defence-agreement"],
      ["Allies line up support for Saudi Arabia, September 2026 (Al Jazeera)", "https://aljazeera.com/news/2026/9/25/saudi-arabia-allies-line-up-support-as-houthi-attacks-mount"],
      ["US designation, January 2026 (Federal Register)", "https://www.federalregister.gov/documents/2026/01/23/2026-01421/presidential-determination-on-designation-of-the-kingdom-of-saudi-arabia-as-a-major-non-nato-ally"],
      ["Gaps in Saudi air defence (Eye on Diplomacy)", "https://eyeondiplomacy.substack.com/p/strategic-watch-a-dome-with-holes"]
    ],
  },
  AUS: {
    capital: "Canberra", at: [149.13,-35.28], region: "Oceania",
    why: "Australia is far from any likely enemy and has a modern navy, air force and uncrewed aircraft programme. The army is small and little ammunition is made at home, so Australia cannot fight alone for long.",
    up: [
      "Australia ranks fifth in the Belfer Center’s index of cyber power.",
      "The air force flies 72 F-35 jets.",
      "Australia exports both energy and food."
    ],
    down: [
      "The army has fewer than 60 tanks and fewer than 60 artillery pieces.",
      "There is little ground-based air defence.",
      "Nuclear-powered submarines are years away."
    ],
    allies: [
      ["United States", "pact", "ANZUS Treaty, 1951, and the AUKUS partnership, 2021.", "American marines and submarines use Australian bases.", 80],
      ["New Zealand", "pact", "ANZUS and close defence relations.", "The two fight and train together.", 85],
      ["Japan", "partner", "Joint declaration, 2022. They consult on threats.", "Australia chose Japanese frigates.", 25],
      ["Indonesia", "partner", "Treaty on Common Security, February 2026. They consult if either is threatened.", "Indonesia describes the treaty as consultation, not an alliance.", 5],
      ["Five Power Defence Arrangements", "partner", "Australia, Malaysia, New Zealand, Singapore and the United Kingdom, 1971. They consult if Malaysia or Singapore is attacked.", "The members train together every year. No member has had to act on the agreement.", 10]
    ],
    src: [
      ["Treaty on Common Security, Australia and Indonesia, 2026 (DFAT)", "https://www.dfat.gov.au/countries/indonesia/australia-indonesia-treaty-common-security"],
      ["What a major non-NATO ally is, and who they are (Anadolu)", "https://aa.com.tr/en/world/explainer-major-non-nato-allies-who-are-they-and-what-does-the-status-mean/3749370"]
    ],
  },
  AZE: {
    capital: "Baku", at: [49.87,40.41], region: "Caucasus",
    why: "Azerbaijan won in Karabakh in 2020 and 2023 with drones in the lead, and 88% say they would fight. The air force and navy are small, and most weapons are imported.",
    up: [
      "The army has recent experience of winning a war against another state.",
      "Israeli and Turkish drones and missiles give Azerbaijan reach.",
      "Oil and gas exports pay for the forces."
    ],
    down: [
      "The air force has fewer than 40 combat aircraft.",
      "Few weapons are made in Azerbaijan.",
      "Political division at home is high."
    ],
    allies: [
      ["Türkiye", "pact", "Shusha Declaration, 2021. Help if either is attacked.", "Turkish drones and advisers helped Azerbaijan win in 2020.", 80],
      ["Israel", "partner", "No defence treaty.", "Israel is a main supplier of missiles and drones.", 3],
      ["Pakistan", "partner", "No defence treaty.", "Pakistan sells jets and gives political support.", 5]
    ],
    src: [],
  },
  ARE: {
    capital: "Abu Dhabi", at: [54.37,24.47], region: "Middle East",
    why: "The United Arab Emirates faced 549 ballistic missiles and 2,260 drones from Iran by 4 May 2026 and proved its air defence. The armed forces have about 63,000 soldiers and depend on foreign interceptors and specialists.",
    up: [
      "Air defence worked in a real war.",
      "The jets and tanks are modern.",
      "Energy exports bring in a great deal of money."
    ],
    down: [
      "The force is small and would tire quickly.",
      "Nearly all of the food is imported.",
      "The country cannot replace interceptors on its own."
    ],
    allies: [
      ["United States", "partner", "Major Defense Partner since 2024. No treaty duty to defend.", "American forces helped to shoot down Iranian missiles in 2026.", 50],
      ["France", "pact", "Defence agreement, 1995, renewed in 2009, with a French base in Abu Dhabi.", "French jets have flown to protect Emirati skies.", 45],
      ["Gulf Cooperation Council", "pact", "Joint Defence Agreement, 2000.", "Members share warnings but rarely fight together.", 25],
      ["South Korea", "partner", "Military cooperation agreements.", "South Korea supplies the Cheongung-II interceptors.", 3]
    ],
    src: [
      ["Lessons of the 2026 missile and drone attacks (Defence Arabia)", "https://defencearabia.com/en/middle-east-missile-drone-attacks-lessons-2026-en/"],
      ["Cheongung-II results (Korea Times)", "https://www.koreatimes.co.kr/world/20260420/will-south-koreas-goldilocks-missile-dent-chinas-middle-east-arms-ambitions"]
    ],
  },
  SWE: {
    capital: "Stockholm", at: [18.07,59.33], region: "Northern Europe",
    why: "Sweden designs its own fighter jets and submarines, which few nations of its size can do. The army has about 110 tanks and 70 artillery pieces, too few to hold ground alone. Sweden is strongest inside NATO.",
    up: [
      "Gripen jets and quiet submarines suit the Baltic Sea.",
      "The defence industry is strong for a country of ten million people.",
      "Upkeep and training are among the best in the world."
    ],
    down: [
      "Alone, Sweden rarely wins a match-up against a nation of a similar rank.",
      "The active force is about 15,000.",
      "Sweden has not fought a war for two centuries."
    ],
    allies: [
      ["NATO, 32 members", "pact", "Member since 2024. An attack on one member is an attack on all, and each member decides what help to send.", "Sweden sends soldiers to Latvia and guards the Baltic Sea.", 85],
      ["Finland, Norway and Denmark", "pact", "NATO and Nordic Defence Cooperation.", "The Nordic nations plan to run their air forces as one.", 95],
      ["United States", "pact", "NATO, and an agreement on the use of Swedish bases, 2023.", "Doubts about American help have grown across Europe in 2026.", 60]
    ],
    src: [
      ["Nordic nations unite their air power, December 2026 (US News)", "https://www.usnews.com/news/world/articles/2026-12-17/peacemakers-turned-preppers-nordics-unite-air-power-to-deter-russia"],
      ["Risk assessment for Sweden and Finland (CES Intelligence)", "https://www.ces-intelligence.com/analysis/sweden-finland-2026-geopolitical-risk-assessment"]
    ],
  },
  BRA: {
    capital: "Brasília", at: [-47.88,-15.79], region: "South America",
    why: "Brazil has a very large territory and population and about 375,000 active troops. Most of the budget pays salaries and pensions, which leaves little for drones, air defence or weapons that reach far.",
    up: [
      "The size of the country makes an occupation nearly impossible.",
      "Brazil produces its own energy and exports food.",
      "Brazilian industry builds transport aircraft and submarines."
    ],
    down: [
      "There is almost no long-range strike.",
      "Air defence is among the thinnest in the top 50.",
      "Political division at home is very high."
    ],
    allies: [
      ["Rio Treaty, states of the Americas", "pact", "Inter-American Treaty of Reciprocal Assistance, 1947. An attack on one is an attack on all.", "The treaty has never led to a joint defence of South America.", 15],
      ["United States", "partner", "Major non-NATO ally since 2019. No duty to defend.", "Relations became tense in 2025.", 3]
    ],
    src: [
      ["What a major non-NATO ally is, and who they are (Anadolu)", "https://aa.com.tr/en/world/explainer-major-non-nato-allies-who-are-they-and-what-does-the-status-mean/3749370"]
    ],
  },
  MAR: {
    capital: "Rabat", at: [-6.84,34.02], region: "North Africa",
    why: "Morocco has added American rocket artillery, Israeli air defence and Turkish drones and has narrowed the gap with Algeria. Nearly all weapons are imported, which makes a long war hard.",
    up: [
      "The new weapons are more modern than those of most rivals.",
      "Moroccan troops train every year with the United States.",
      "A high share of citizens say that they would fight."
    ],
    down: [
      "Few weapons and little ammunition are made at home.",
      "94% of the energy is imported.",
      "Much of the army is tied down in Western Sahara."
    ],
    allies: [
      ["United States", "partner", "Major non-NATO ally since 2004. No duty to defend.", "Morocco hosts Africa’s largest American-led exercise.", 8],
      ["Israel", "partner", "Defence agreement, 2021.", "Israel sells drones and air defence.", 2],
      ["Arab League", "pact", "Joint Defence Treaty, 1950.", "The treaty has rarely led to joint action, and Morocco’s rival Algeria is also a member.", 10]
    ],
    src: [
      ["Morocco’s forces (Defence MENA)", "https://defencemena.com/morocco-military-strength/"],
      ["What a major non-NATO ally is, and who they are (Anadolu)", "https://aa.com.tr/en/world/explainer-major-non-nato-allies-who-are-they-and-what-does-the-status-mean/3749370"]
    ],
  },
  NOR: {
    capital: "Oslo", at: [10.75,59.91], region: "Northern Europe",
    why: "Norway flies 52 F-35 jets and builds its own air defence and precision missiles. With about 25,000 active soldiers, Norway cannot hold ground alone for long.",
    up: [
      "Every Norwegian fighter jet is an F-35.",
      "Norwegian missiles and air defence systems are used around the world.",
      "Norway exports seven times the energy used at home."
    ],
    down: [
      "The army has fewer than 40 tanks for a very long country.",
      "The reserve is small.",
      "The defence plan depends on allies arriving in time."
    ],
    allies: [
      ["NATO, 32 members", "pact", "North Atlantic Treaty, 1949. An attack on one member is an attack on all, and each member decides what help to send.", "Norway watches Russia’s northern fleet for the alliance.", 90],
      ["Sweden, Finland and Denmark", "pact", "NATO and Nordic Defence Cooperation.", "The Nordic nations plan to run their air forces as one.", 95],
      ["United Kingdom", "pact", "NATO and the Joint Expeditionary Force.", "British marines train in Norway every winter.", 85]
    ],
    src: [
      ["Nordic nations unite their air power, December 2026 (US News)", "https://www.usnews.com/news/world/articles/2026-12-17/peacemakers-turned-preppers-nordics-unite-air-power-to-deter-russia"]
    ],
  },
  THA: {
    capital: "Bangkok", at: [100.5,13.75], region: "Southeast Asia",
    why: "Thailand took most of the disputed ground in its 2025 border war with Cambodia. Most weapons are imported, and air defence is weak.",
    up: [
      "The forces have fresh combat experience, including air strikes.",
      "Thailand exports food.",
      "The forces are larger than those of most neighbours."
    ],
    down: [
      "There is little protection against missiles and drones.",
      "More than half of the energy is imported.",
      "The army’s role in politics divides the country."
    ],
    allies: [
      ["United States", "pact", "Manila Pact, 1954, and a joint statement from 1962. Major non-NATO ally.", "Thailand hosts Asia’s oldest American-led exercise. Washington pressed both sides to stop in 2025.", 20],
      ["China", "partner", "No defence treaty.", "China sells tanks and a submarine to Thailand.", 2]
    ],
    src: [
      ["The 2025 border crisis (Wikipedia)", "https://en.wikipedia.org/wiki/2025_Cambodian%E2%80%93Thai_border_crisis"],
      ["The Thai air force in the 2025 clashes (The Diplomat)", "https://thediplomat.com/2026/10/trial-by-fire-the-2025-thai-cambodian-border-clashes-and-the-royal-thai-air-force/"],
      ["What a major non-NATO ally is, and who they are (Anadolu)", "https://aa.com.tr/en/world/explainer-major-non-nato-allies-who-are-they-and-what-does-the-status-mean/3749370"]
    ],
  },
  IDN: {
    capital: "Jakarta", at: [106.85,-6.21], region: "Southeast Asia",
    why: "Indonesia has 286 million people spread over thousands of islands, which makes the country very hard to occupy. Only about 1% of the economy goes to defence, and the weapons come from many suppliers.",
    up: [
      "Geography protects Indonesia better than any weapon.",
      "Indonesia exports large amounts of energy.",
      "Political division is close to the world average."
    ],
    down: [
      "Mixed equipment from many nations is hard to maintain.",
      "There is very little air defence for a country of this size.",
      "The navy is small for so many islands."
    ],
    allies: [
      ["Australia", "partner", "Treaty on Common Security, February 2026. They consult if either is threatened.", "Indonesia describes the treaty as consultation, not an alliance.", 10],
      ["ASEAN, Southeast Asian nations", "none", "A political and trade group without a defence duty.", "The group avoids taking sides, even among members.", 2]
    ],
    src: [
      ["Treaty on Common Security, Australia and Indonesia, 2026 (DFAT)", "https://www.dfat.gov.au/countries/indonesia/australia-indonesia-treaty-common-security"],
      ["Military spending in 2025 (SIPRI)", "https://www.sipri.org/sites/default/files/2026-04/2604_milex_2025.pdf"]
    ],
  },
  CAN: {
    capital: "Ottawa", at: [-75.7,45.42], region: "North America",
    why: "Canada is protected by three oceans and has raised its budget. There are about 62,000 active troops and almost no ground-based air defence, and relations with the United States are strained.",
    up: [
      "The location makes an invasion very unlikely.",
      "Canada exports energy and food.",
      "Canada shares early warning and intelligence with its closest allies."
    ],
    down: [
      "There are almost no air defence batteries.",
      "The air force has fewer than 100 combat aircraft for the second largest country on earth.",
      "Few citizens say that they would fight."
    ],
    allies: [
      ["NATO, 32 members", "pact", "North Atlantic Treaty, 1949. An attack on one member is an attack on all, and each member decides what help to send.", "Canada leads NATO’s brigade in Latvia.", 85],
      ["United States", "pact", "NATO, and joint air defence of North America since 1958.", "President Trump has spoken of making Canada part of the United States.", 80],
      ["European Union", "partner", "Security and Defence Partnership, 2025.", "The partnership opens joint buying of weapons.", 10]
    ],
    src: [
      ["Military spending in 2025 (SIPRI)", "https://www.sipri.org/sites/default/files/2026-04/2604_milex_2025.pdf"],
      ["NATO: issues for the July 2026 summit (US Congressional Research Service)", "https://www.everycrsreport.com/reports/R49018.html"]
    ],
  },
  NLD: {
    capital: "Amsterdam", at: [4.9,52.37], region: "Western Europe",
    why: "The Netherlands flies only F-35 jets and invests heavily in drones. The army has 18 tanks and the forces have about 34,000 active troops, and in 2015 only 15% said that they would fight.",
    up: [
      "All 52 Dutch fighter jets are F-35s.",
      "The Netherlands ranks sixth in the Belfer Center’s index of cyber power.",
      "Dutch radars and frigates are among the best in Europe."
    ],
    down: [
      "There are almost no tanks and few artillery pieces.",
      "The stated will to fight is one of the lowest in the world.",
      "88% of the energy is imported."
    ],
    allies: [
      ["NATO, 32 members", "pact", "North Atlantic Treaty, 1949. An attack on one member is an attack on all, and each member decides what help to send.", "The Netherlands supports Ukraine with jets, air defence and drones.", 90],
      ["Germany", "pact", "NATO, with Dutch brigades inside German divisions.", "No two armies in Europe are more closely joined.", 95],
      ["United Kingdom", "pact", "NATO, the Joint Expeditionary Force and a joint landing force.", "Their marines have trained as one force since 1973.", 85]
    ],
    src: [],
  },
  ETH: {
    capital: "Addis Ababa", at: [38.75,9.02], region: "East Africa",
    why: "Ethiopia has grown its army to about 500,000 through its war with Tigray and its conflict with Eritrea, and Ethiopian commanders rely on drones. The army depends on forced recruitment, and the country has no coast.",
    up: [
      "Ethiopian forces have fought large battles in recent years.",
      "The population is young and grows fast.",
      "Drones have given the army an edge over its opponents."
    ],
    down: [
      "Many soldiers are recruited by force and trained quickly.",
      "Nearly all modern weapons are imported.",
      "There are conflicts at home and on the borders."
    ],
    allies: [
      ["Kenya", "pact", "Defence pact, 1963.", "The pact was aimed at Somalia and has not been used in a war.", 5],
      ["United Arab Emirates and Türkiye", "partner", "Arms and training agreements.", "Both supplied drones during the Tigray war.", 2]
    ],
    src: [
      ["Army of 500,000 through forced conscription (Military Africa)", "https://www.military.africa/2026/11/ethiopia-army-swells-to-500000-through-forced-conscription/"],
      ["Fire on the Eritrean border (Military Africa)", "https://www.military.africa/2026/12/ethiopia-eritrea-drone-artillery-fire-badme/"]
    ],
  },
  BLR: {
    capital: "Minsk", at: [27.57,53.9], region: "Eastern Europe",
    why: "Belarus has almost 500 tanks, Russian air defence and Iskander missiles. The army has no recent combat experience and depends on Russia, and the people show little will to fight.",
    up: [
      "Air defence is dense for a small country.",
      "There is a large stock of Soviet-era equipment, with factories that repair it.",
      "Russian missiles based in Belarus extend the reach."
    ],
    down: [
      "Political division at home is very high.",
      "Belarus has never fought a war as a modern state.",
      "71% of the energy is imported, nearly all from Russia."
    ],
    allies: [
      ["Russia", "pact", "Union State, and a treaty on security guarantees, 2024. Russian nuclear weapons are based there.", "Russia treats Belarus as part of its own defence.", 95],
      ["Collective Security Treaty Organization", "pact", "Armenia, frozen, Kazakhstan, Kyrgyzstan, Russia and Tajikistan, 1992.", "Members other than Russia avoid each other’s wars.", 10]
    ],
    src: [],
  },
  CHE: {
    capital: "Bern", at: [7.45,46.95], region: "Western Europe",
    why: "Switzerland has mountains, conscription and about 200,000 trained reservists. As a neutral nation the country has no allies to call on, and air defence is thin.",
    up: [
      "The Alps are among the best defensive terrain in Europe.",
      "Regular training keeps the reserve ready.",
      "Political division is low."
    ],
    down: [
      "No nation has promised to help Switzerland.",
      "There are few air defence batteries, and the jets are old until the F-35 arrives.",
      "Switzerland has not fought a war since 1847."
    ],
    allies: [
      ["None, by policy", "none", "Permanent neutrality since 1815.", "Switzerland buys air defence together with European partners and trains with NATO.", 5]
    ],
    src: [],
  },
  COL: {
    capital: "Bogotá", at: [-74.07,4.71], region: "South America",
    why: "Colombia has fought armed groups for decades and has 285,000 active troops. The army has no tanks and little air defence for a war against another state.",
    up: [
      "Infantry and helicopter crews have long combat experience.",
      "Mountains and jungle favour the defender.",
      "Colombia exports large amounts of energy."
    ],
    down: [
      "The army has no tanks.",
      "The air force has about 40 older combat aircraft.",
      "There is almost no way to strike far away."
    ],
    allies: [
      ["Rio Treaty, states of the Americas", "pact", "Inter-American Treaty of Reciprocal Assistance, 1947. An attack on one is an attack on all.", "The treaty has never led to a joint defence of South America.", 15],
      ["United States", "partner", "Major non-NATO ally since 2022. No duty to defend.", "The United States was the main partner for decades. Relations worsened in 2025.", 10]
    ],
    src: [
      ["What a major non-NATO ally is, and who they are (Anadolu)", "https://aa.com.tr/en/world/explainer-major-non-nato-allies-who-are-they-and-what-does-the-status-mean/3749370"]
    ],
  },
  MMR: {
    capital: "Naypyidaw", at: [96.13,19.75], region: "Southeast Asia",
    note: "Tanks, vehicles, artillery and aircraft are cut to about the size published by the IISS, because public lists are far higher than what the army can use.",
    why: "Myanmar’s army has retaken 22 of the 101 towns that it lost in the civil war, but the army still does not control half of the country. Public lists overstate the equipment, so this count is cut.",
    up: [
      "The army has years of combat experience, with drones on both sides.",
      "Myanmar produces its own food and energy.",
      "China and Russia keep the army supplied."
    ],
    down: [
      "Political division is the highest of all 82 nations scored.",
      "Conscripts replace soldiers who deserted or were lost.",
      "The army controls only part of the country."
    ],
    allies: [
      ["Russia", "partner", "No defence treaty.", "Russia supplies jets, helicopters and training.", 2],
      ["China", "partner", "No defence treaty.", "China presses rebel groups near its border to stop fighting the army.", 5]
    ],
    src: [
      ["How the army is regaining ground (Al Jazeera)", "https://www.aljazeera.com/news/2026/8/30/air-raids-conscripts-and-china-how-myanmars-military-is-regaining-ground"],
      ["China’s role in the civil war (Warfronts)", "https://warfronts.pub/article/myanmar-civil-war-strange-resolution-china-wins"]
    ],
  },
  CHL: {
    capital: "Santiago", at: [-70.67,-33.45], region: "South America",
    why: "Chile maintains and trains its forces well by South American standards and has a balanced fleet. The forces have no recent war experience, few drones and thin air defence.",
    up: [
      "The tanks and jets are modern for the region.",
      "The Andes and the Atacama Desert protect the borders.",
      "Political division is low."
    ],
    down: [
      "Chile has not fought another state since 1883.",
      "62% of the energy is imported.",
      "The country is long and narrow, which makes a defence in depth hard."
    ],
    allies: [
      ["Rio Treaty, states of the Americas", "pact", "Inter-American Treaty of Reciprocal Assistance, 1947. An attack on one is an attack on all.", "The treaty has never led to a joint defence of South America.", 15],
      ["United States", "partner", "No separate defence treaty.", "The two train together and share equipment.", 3]
    ],
    src: [],
  },
  BGD: {
    capital: "Dhaka", at: [90.41,23.81], region: "South Asia",
    why: "Bangladesh has more than 170 million people and a high stated will to fight. The equipment is old, and the forces lack drones and air defence.",
    up: [
      "There is a large population to draw on.",
      "Rivers and wet ground slow an invader.",
      "The army gains experience in United Nations missions."
    ],
    down: [
      "Most of the equipment is old and imported.",
      "The air force has very few modern jets.",
      "Political division at home is high."
    ],
    allies: [
      ["China", "partner", "No defence treaty.", "China supplies most of the country’s weapons.", 2],
      ["Mecca pact members", "none", "Not a member.", "A government adviser spoke positively about joining in 2026.", 3]
    ],
    src: [
      ["Mecca Defence Alliance (Wikipedia)", "https://en.wikipedia.org/wiki/Mecca_Defence_Alliance"]
    ],
  },
  MYS: {
    capital: "Kuala Lumpur", at: [101.69,3.14], region: "Southeast Asia",
    why: "Malaysia faces few direct threats, and 68% said in late 2023 that they would fight. The defence budget is small, and the jets and ships are ageing.",
    up: [
      "Malaysia produces most of its own energy.",
      "Sea and jungle make an invasion hard.",
      "Kuala Lumpur keeps good relations with all large powers."
    ],
    down: [
      "The air force has about 27 combat aircraft.",
      "There is little air defence and few artillery pieces.",
      "Political division at home is high."
    ],
    allies: [
      ["Five Power Defence Arrangements", "partner", "Australia, Malaysia, New Zealand, Singapore and the United Kingdom, 1971. They consult if Malaysia or Singapore is attacked.", "The members train together every year. No member has had to act on the agreement.", 25],
      ["United States", "partner", "No defence treaty.", "The two navies train together at sea.", 3],
      ["ASEAN, Southeast Asian nations", "none", "A political and trade group without a defence duty.", "The group avoids taking sides, even among members.", 2]
    ],
    src: [],
  },
  IRQ: {
    capital: "Baghdad", at: [44.37,33.31], region: "Middle East",
    note: "Tanks, vehicles and artillery are cut to about the size published by the IISS, because public lists are far higher.",
    why: "Iraq defeated the Islamic State group and has 193,000 active soldiers. Much of the equipment does not work, and the government does not fully control militias backed by Iran. The last American troops left in September 2026.",
    up: [
      "Iraqi soldiers have years of combat experience.",
      "Iraq exports large amounts of oil.",
      "The population is young and growing."
    ],
    down: [
      "Upkeep is poor, and parts are short.",
      "Armed groups answer to other leaders.",
      "There is almost no war industry."
    ],
    allies: [
      ["United States", "partner", "Strategic Framework Agreement, 2008. No duty to defend.", "The last American troops left on 30 September 2026. Cooperation continues between the governments.", 8],
      ["Iran", "none", "No defence treaty.", "Tehran arms militias inside Iraq, which can help or hurt the government.", 10]
    ],
    src: [
      ["US withdrawal from Iraq complete (PBS and AP)", "https://www.pbs.org/newshour/world/u-s-military-says-its-withdrawal-of-troops-from-iraq-for-islamic-state-fight-is-complete"],
      ["US forces complete their departure (Long War Journal)", "https://longwarjournal.org/archives/2026/09/us-forces-complete-departure-from-iraq-as-anti-islamic-state-mission-in-iraq-ends.php"]
    ],
  },
  ROU: {
    capital: "Bucharest", at: [26.1,44.43], region: "Eastern Europe",
    why: "Romania guards the Black Sea and the border with Ukraine and is adding air defence quickly. The army is replacing old equipment, so its strength is uneven.",
    up: [
      "Patriot batteries protect the main bases.",
      "Romania exports food and produces most of its own energy.",
      "The army has many artillery pieces for its size."
    ],
    down: [
      "Many vehicles are Soviet designs.",
      "Political division at home is high.",
      "The navy is small and old."
    ],
    allies: [
      ["NATO, 32 members", "pact", "Member since 2004. An attack on one member is an attack on all, and each member decides what help to send.", "A battlegroup led by France is based in Romania.", 85],
      ["United States", "pact", "NATO, with a missile defence base at Deveselu.", "Washington cut some of its troops there in late 2025.", 50],
      ["France", "pact", "NATO. France leads the allied force in Romania.", "The French force can grow from a battlegroup to a brigade.", 85]
    ],
    src: [
      ["NATO: issues for the July 2026 summit (US Congressional Research Service)", "https://www.everycrsreport.com/reports/R49018.html"]
    ],
  },
  DNK: {
    capital: "Copenhagen", at: [12.57,55.68], region: "Northern Europe",
    why: "Denmark flies F-35 jets and gave most of its artillery to Ukraine. There are about 13,000 active troops. The United States, Denmark’s most powerful ally, has demanded Greenland, which strains the alliance.",
    up: [
      "All 27 Danish fighter jets are F-35s.",
      "Political division is very low.",
      "Denmark gives more to Ukraine for its size than almost any other nation."
    ],
    down: [
      "The armed forces are among the smallest in the top 50.",
      "There is almost no ground-based air defence.",
      "Danish forces must also protect Greenland, 3,000 km away."
    ],
    allies: [
      ["NATO, 32 members", "pact", "North Atlantic Treaty, 1949. An attack on one member is an attack on all, and each member decides what help to send.", "The dispute over Greenland was calmed in January 2026 but not resolved.", 80],
      ["Sweden, Norway and Finland", "pact", "NATO and Nordic Defence Cooperation.", "The Nordic nations plan to run their air forces as one.", 95],
      ["United States", "pact", "NATO, and an agreement on bases in Greenland, 1951.", "Washington threatened to take Greenland from Denmark.", 45]
    ],
    src: [
      ["Nordic nations unite their air power, December 2026 (US News)", "https://www.usnews.com/news/world/articles/2026-12-17/peacemakers-turned-preppers-nordics-unite-air-power-to-deter-russia"],
      ["Greenland and trust in NATO (PBS NewsHour)", "https://pbs.org/newshour/world/natos-credibility-as-a-unified-force-under-u-s-leadership-has-taken-a-hit-under-trump"],
      ["US troop cuts in Germany, May 2026 (Reuters, via Al-Monitor)", "https://www.al-monitor.com/index%2Ephp/originals/2026/05/analysis-trumps-germany-troop-cuts-show-limits-nato-efforts-keep-us-board"]
    ],
  },
  JOR: {
    capital: "Amman", at: [35.93,31.95], region: "Middle East",
    note: "Tanks and artillery are cut to about the size published by the IISS, because public lists include retired equipment.",
    why: "Jordan’s army and special forces are rated well trained, and Jordanian air defence has shot down Iranian drones and missiles. The budget is small, and the forces depend on American support.",
    up: [
      "Training is among the best in the Arab world.",
      "The forces have real experience against drones and missiles.",
      "Political division is low."
    ],
    down: [
      "There is almost no war industry.",
      "82% of the energy is imported, and food imports equal 60% of the supply.",
      "Jordan sits between Israel, Iraq, Syria and Saudi Arabia."
    ],
    allies: [
      ["United States", "partner", "Defense Cooperation Agreement, 2021. Major non-NATO ally.", "American jets and air defence are based in Jordan.", 40],
      ["Israel", "none", "Peace treaty, 1994.", "The two cooperate quietly on the border and in the sky.", 5],
      ["Arab League", "pact", "Joint Defence Treaty, 1950.", "The treaty has rarely led to joint action.", 10]
    ],
    src: [
      ["What a major non-NATO ally is, and who they are (Anadolu)", "https://aa.com.tr/en/world/explainer-major-non-nato-allies-who-are-they-and-what-does-the-status-mean/3749370"],
      ["The 2026 Iran war (Wikipedia)", "https://en.wikipedia.org/wiki/2026_Iran_war"]
    ],
  },
  SRB: {
    capital: "Belgrade", at: [20.46,44.79], region: "Southern Europe",
    why: "Serbia has Chinese air defence missiles and makes its own artillery and drones, which puts Serbia ahead of most Balkan neighbours in equipment. There are about 28,000 active soldiers, no coast and no allies.",
    up: [
      "Serbian factories make ammunition, howitzers and drones.",
      "Air defence is strong for the region.",
      "Serbia exports food."
    ],
    down: [
      "No nation has promised to help Serbia.",
      "Most neighbours are members of NATO.",
      "The number of young men is falling."
    ],
    allies: [
      ["None, by policy", "none", "Military neutrality since 2007.", "Serbia buys weapons from China, Russia and France and trains with NATO as a partner.", 2]
    ],
    src: [],
  },
  ZAF: {
    capital: "Pretoria", at: [28.19,-25.75], region: "Southern Africa",
    why: "South Africa exports coal and food, makes its own artillery shells and has a growing number of young people. The armed forces are worn out. Defence gets only about 0.7% of the economy, and most of the large warships and many aircraft wait for repairs.",
    up: [
      "Coal mines and farms produce more than the country needs.",
      "The arms industry makes artillery shells, armoured vehicles and drones.",
      "No strong army stands on any border."
    ],
    down: [
      "The defence budget of 2026/27 is smaller than the one of the year before.",
      "The four frigates and three submarines are not available at the planned level, because the money for repairs is missing.",
      "South Africa lost 14 soldiers in eastern Congo in January 2025 and brought the troops home a few months later."
    ],
    allies: [
      ["Southern African Development Community (SADC), 16 members", "pact", "Mutual Defence Pact, 2003. An attack on one member calls for joint action, and each member decides how to take part.", "Members have fought together in Mozambique and in eastern Congo. South Africa has the largest economy and arms industry among them, so the others could add little.", 30],
      ["China and Russia", "none", "No defence treaty. All three belong to the BRICS group.", "The navies have trained together off the South African coast.", 1]
    ],
    src: [
      ["Frigates and submarines not available, answer of the defence minister, December 2026 (Parliamentary Monitoring Group)", "https://pmg.org.za/committee-question/42199/"],
      ["The defence budget of 2026/27 and the state of the forces (Eyewitness News)", "https://www.ewn.co.za/2026/12/22/sandf-readiness-under-scrutiny-as-maintenance-falls-by-the-wayside"],
      ["Defence spending of about 0.7% of the economy (Financial Mail)", "https://www.financialmail.businessday.co.za/features/2026-03-12-sandf-welfare-over-warfare/"],
      ["The SADC Mutual Defence Pact (SADC)", "https://www.sadc.int/pillars/defence"],
      ["Losses in eastern Congo in January 2025 (allAfrica)", "https://allafrica.com/stories/202503170010.html"]
    ],
  },
  KAZ: {
    capital: "Astana", at: [71.43,51.13], region: "Central Asia",
    why: "Kazakhstan is the ninth largest country in the world and has a large stock of Soviet-era tanks, artillery and air defence. Oil, gas and grain are exported. The active force is small for the size of the country, and nearly all weapons are Russian designs.",
    up: [
      "Oil, gas and uranium exports mean that Kazakhstan does not depend on imported energy.",
      "The steppe is wide, so an invader must cross very long distances.",
      "Air defence batteries are numerous for the region."
    ],
    down: [
      "The forces have no recent war experience.",
      "Most equipment dates from the Soviet Union.",
      "The country has no coast, and most trade routes cross Russia or China."
    ],
    allies: [
      ["Collective Security Treaty Organization", "pact", "Belarus, Kazakhstan, Kyrgyzstan, Russia and Tajikistan, 1992. Armenia has frozen its part.", "Russian-led troops came to Kazakhstan for about two weeks during unrest in January 2022. Members avoid each other’s wars with other states.", 35],
      ["China", "partner", "No defence treaty.", "China is a main trading partner and has declared support for Kazakhstan’s independence and borders.", 5],
      ["Türkiye", "partner", "Organization of Turkic States and arms cooperation.", "Kazakhstan has agreed to make Turkish drones at home.", 5]
    ],
    src: [],
  },
};
