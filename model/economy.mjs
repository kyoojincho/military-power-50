// Trade and standing of each nation, used for blockades and sanctions.
// trade: goods trade as % of the economy in 2025 (World Bank; North Korea, Taiwan, Cuba, Syria and Venezuela are estimates).
// All other columns are this site's own estimates, rounded:
//   west, east: how close the nation stands to the United States and its allies, and to China and Russia (0 to 100)
//   sea: share of its foreign trade that a fleet off its coast could stop
//   W, C, R: share of its trade with the United States and its allies, with China, and with Russia. The rest is with other countries.
//   lev: how much of a planned penalty others would really impose, given what it would cost them (100 = all of it)
//   out: 1 = already under broad Western sanctions today
const T = `
USA 100 0 60 55 8 0 60 0 18.5
CHN 0 100 75 45 100 4 65 0 32.6
RUS 0 100 50 15 34 100 85 1 28.4
ISR 90 10 95 72 14 1 100 0 25.1
UKR 90 0 45 65 14 0 100 0 57.9
IND 55 35 90 40 11 6 85 0 30.7
KOR 100 10 98 47 21 1 90 0 71.3
TUR 60 30 65 55 8 9 95 0 39.8
PAK 35 75 75 37 24 1 100 0 24.0
PRK 0 95 30 0 95 4 100 1 15
FRA 100 0 35 78 7 1 85 0 43.7
JPN 100 0 99 40 20 1 85 0 33.7
TWN 85 0 99 45 22 1 80 0 105
GBR 100 0 85 72 8 0 90 0 37.5
IRN 0 75 65 5 32 5 90 1 40.0
EGY 50 40 85 42 13 6 100 0 40.9
VNM 45 40 75 52 26 2 95 0 180.0
DEU 100 0 30 77 8 1 85 0 64.5
ITA 100 0 50 73 7 1 90 0 54.5
GRC 100 0 70 64 9 1 100 0 52.8
SGP 75 25 75 42 20 0 90 0 177.6
POL 100 0 30 82 9 0 95 0 80.2
FIN 100 0 80 80 7 0 100 0 53.2
ESP 100 0 50 72 8 0 90 0 50.5
DZA 30 55 80 62 13 2 95 0 33.3
SAU 60 40 75 38 20 1 80 0 44.4
AUS 100 0 99 45 27 0 90 0 35.9
AZE 45 35 15 62 6 11 95 0 65.1
ARE 65 40 80 27 12 2 90 0 217.5
SWE 100 0 70 82 4 0 95 0 60.5
BRA 45 45 85 37 27 2 90 0 28.2
MAR 70 15 85 68 8 2 100 0 74.6
NOR 100 0 75 90 4 0 90 0 52.5
THA 50 40 75 42 21 1 95 0 118.7
IDN 40 35 98 37 27 2 95 0 36.3
CAN 100 0 30 85 8 0 90 0 48.8
NLD 100 0 35 78 8 0 90 0 140.8
ETH 35 45 60 32 22 1 100 0 24.2
BLR 0 95 0 8 12 62 100 1 96.1
CHE 90 0 0 76 6 0 90 0 102.0
COL 60 20 85 50 18 0 100 0 26.4
MMR 5 70 55 18 33 2 100 1 35.1
CHL 60 25 85 42 33 0 100 0 56.9
BGD 40 40 85 52 20 1 100 0 25.8
MYS 45 35 85 40 17 1 95 0 151.4
IRQ 40 35 70 27 27 1 95 0 77.1
ROU 100 0 40 80 5 0 100 0 59.1
DNK 100 0 55 82 5 0 100 0 60.8
JOR 70 10 50 40 12 1 100 0 74.9
SRB 40 50 0 68 9 5 100 0 83.3
PHL 80 10 99 48 22 0 100 0 46.3
QAT 65 25 95 35 20 0 85 0 58.6
ZAF 35 50 80 45 16 0 95 0 54.4
KAZ 35 65 0 38 24 20 95 0 46.8
BEL 100 0 35 82 5 0 95 0 152.8
AGO 35 45 95 35 40 0 100 0 41.6
PER 50 30 85 42 32 1 100 0 42.8
UZB 35 50 0 20 22 20 100 0 39.1
SDN 15 35 80 15 18 1 100 1 15.2
CZE 100 0 0 85 8 0 100 0 137.6
NGA 40 35 90 48 16 0 95 0 34.5
MEX 65 15 30 82 11 0 90 0 73.5
KWT 70 20 90 35 18 0 90 0 71.4
PRT 100 0 55 80 4 0 100 0 61.8
HUN 85 25 0 84 6 3 100 0 133.4
ARG 60 20 70 33 18 0 100 0 23.8
BGR 100 0 40 75 6 2 100 0 95
EST 100 0 50 85 5 0 100 0 95
ARM 45 40 0 22 10 35 100 0 90
CUB 0 70 100 30 10 5 100 1 15
AUT 95 0 0 82 4 1 100 0 78
LTU 100 0 40 80 4 0 100 0 110
LKA 40 45 100 45 15 1 100 0 38
SVK 90 15 0 85 6 1 100 0 160
KHM 25 65 50 45 30 0 100 0 110
HRV 100 0 40 80 4 0 100 0 75
ECU 50 25 85 50 20 1 100 0 50
VEN 10 50 90 20 40 2 100 1 30
SYR 30 30 50 15 5 2 100 0 45
BHR 75 15 90 30 15 0 100 0 90
GEO 55 20 60 30 8 14 100 0 70
COD 35 40 50 25 45 0 100 0 75`;
export default Object.fromEntries(T.trim().split('\n').map(l => { const [iso, ...v] = l.trim().split(/\s+/), [west, east, sea, W, C, R, lev, out, trade] = v.map(Number);
  // China's and Russia's own rows list their trade with each other; the home column is not trade with itself.
  const c = iso === 'CHN' ? 0 : C, r = iso === 'RUS' ? 0 : R; return [iso, { w: west / 100, e: east / 100, sea: sea / 100, mix: [W, c, r, 100 - W - c - r].map(x => x / 100), lev: lev / 100, out: !!out, trade }]; }));
