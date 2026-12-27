# Economy plan. The user said yes on 25 December ("Build the economy"); built in src/js/13zz9-economy.js. What differs from the plan stands at the end
- Target for every playstyle: ₵100 a minute × 10^((rank-1)/9), ×1.29 a rank: 6,000 an hour at rank 1, 60,000 at rank 10 (after ~7.4 h).
- Businesses (factory, restaurant, hotel, zoo, park): one unit = ₵1,500 × 1.15^(units owned), earns ₵20 a minute by itself; own work there pays half the target. Fits the target within 6 % on average (econ2.py).
- One count for all kinds of business: machine or hotel room 1, restaurant worker 2, enclosure 3, ride or assembly line 4. Five separate counts = 132,000 an hour instead of 58,000 at 7.4 h.
- Factory goods then pay about a quarter (metal plate 1,200 → 300). Home market today: at most 5,722 a minute (sum of PMK), payback of a metal plate line about 32 min.
- To correct: Bolon's jobs up to ×1.9 at the top (RATE 85..520), Pip up to ×1.5 (pipRate 100..650), Mecharis rank 10 ÷1.5. The Maze has never been measured.
- Open: does a business earn in full while he works elsewhere? (full: a miner with a business makes 91,000 at 7.4 h)

## Second round: resources count too (the user's wish, 26 Dec UTC). Replaces "goods pay a quarter" above
- An hour = cash + what the resources sell for; the target is for both together. Cash part: mining 40 %, farming 30 %, magic 30 %, killer 50 %.
- One price rule: a made thing = its materials at market price + minutes of work × the target of the rank that can make it. So buying, digging or making all pay the same.
- Iron, copper, coal, sand, stone ₵1 everywhere (iron is 8 in the bag and 1 on a belt today); a lump dug by hand gives about 8 times as many. Big machines a third as fast; metal plate ₵1,060 (500 ore, 53 machine minutes at ₵20).
- V8 ~4,700, processor ~5,200, fusion core ~8,400. Lumbra's potions ~1,600 (260 today). Big Bertha ~8,500 with 3 metal plates in it (18,000 from ₵764 of material today).
- Market planet = the user's name for the Corner Store city (`store`, 13c), which is built: eight alien shopkeepers (`MSHOPS`, `#mshop`). They only sell, at 15 times the worth or more; they buy nothing yet.
  To add: each buys the goods of its planet at full price, the others at 80 %; buying 20 % dearer than selling; a price falls as he sells and comes back; no counter for weapons and potions made by him yet; swapping.

## As built (25 Dec), and where it differs from what was planned
- Ore: a lump in the bag keeps its worth (iron 8, copper 9, coal 5) and breaks into that many pieces on a belt (`ORE_PC`, profile.orePc), instead of 8 times more ore in the bag. Same value, old saves stay as they are.
- Measured by test players (cash + goods a minute; goal 100 at rank 1, 278 at rank 5, 600 at rank 8, 1,000 at rank 10):
  Pip rank 1 127, rank 8 1,390 with pipRate 10^ (planned) → base 4 now, which works out at about 820 for a player who never fails.
  Bolon, five stars, without the time between shifts: dishwasher 124 / 541 / 1,177, cook 125 / 416 / 1,031, porter 143 / 646 / 1,438 at levels 0 / 3 / 5.
  Mining with contracts at 40 %: ranks 1 to 3 173, rank 5 141, rank 8 286 → so 40 % only at rank 1, rising to 140 % at rank 10. After that: ranks 1 to 4 212, rank 8 460 (the test player only digs near the lift; somebody who goes for gold and gems gets more).
  Pip rank 8 after the cut: 530 a minute.
  Pip again on 26 Dec with a stand-in who never idles and nearly always gets three stars (play.py): ranks 1 / 2 / 3 jobs 118 / 220 / 320 → `w` of the quick jobs cut to what they take, pipRate base 5, wage .66: 118 / 127+ / 230 and the fair (650, once a week). Rank 5 390 before the change, rank 10 about 1,050 with contracts before it; after it only 14 minutes seen (jobs and contracts about 1,600, one big order of 5,590 in it).
  Mecharis (econ.js, sold only): 140 / 242 / 356 / 870 at ranks 1 / 3 / 6 / 10; a full market pays 40 % of what it did from rank 3 on (before that 1,425 at the top, 677 at rank 6).
  War Zone: 914 at the start and 1,330 to 1,950 at rank 8 → contracts at .7 of `fair` (was 1.5), beaten soldiers at .4. After that, without one-time prizes: 170 + 124 in goods at ranks 1 to 4, 610 + 124 at rank 8.
  Maze ranks 1 to 2: 177. Its rank 8 can't be measured with a player who has none of the upgrades.
  Lumbra ranks 1 to 3: 570 + 194, nearly all of it one-time prizes of the story.
  Bolon, a whole career with a bot (career.js, 85 % skill, 35 s between shifts): restaurant levels 3 / 8 / 19 / 24 / 53 min, ₵352 a minute over 2 h; hotel 3 / 7 / 10 / 23 min, ₵339 a minute in the first 44 min (the bot can't do the hotel's exam).
  Atlantis (auto.js, knows every answer): ranks 2 to 6 760 a minute → cash of a job halved: ranks 1 to 4 320, rank 5 230 (goal 278).
  Atlantis, ranks 8 and 9 (auto.js + auto2.js, knows every answer, never frightened), 26 Dec: 700 a minute without the rank's own pay, which put 600 a minute on top → rank pay 65,700 to 26,900 in all, chart prizes 29,600 to 13,300, pearls by `ecoGoal`, 860 a minute with that; pictures and pearl contracts a third less → 690 a minute at rank 8 over 26 min, 6 of them stuck in the hut (870 without those; goal 600, a person is slower). To buy: five upgrades, 184,000 in all.
  The mine, a whole career (life.js): ranks 2 / 3 / 4 / 5 / 6 / 7 at about 5 / 20 / 41 / 65 / 103 / 158 min; rank 7 200 a minute → contracts 140 % from rank 6 on, 160 % at 10; rank 8 then 700 a minute (a big order of 35,630 in it), 80 min to rank 9. Ranks 9 and 10: 140 to 700 a minute, by how well the jobs taken fit one trip → they ask for a quarter less (mcCount .42).
  Inkwell: a case is meant for 10 to 12 minutes and takes a stand-in 72 to 87 talks; pays the fair price for them. 26 Dec: full proof ×1.1 (was 1.35), partly .95, hat evenings +15 % (was 30), name up to half as much, weather +10 %: ranks 1 to 5 pay about 111 / 147 / 190 / 228 / 295 a minute before bonuses (goal 100 / 129 / 166 / 215 / 278).
- Fusion core comes out at 7,000 by the rule (8,400 planned).
- Not built: grades for farm ingredients (jobs pay in cash instead). Not measured: the Maze at high ranks, Lumbra after its story, the city, a whole business over hours.
- Bolon, special shifts of zoo and park, stand-in player with real keys at the level each comes with, wage + tips a minute of shift (goal of the rank): zobus 167 (155; 3 stars), zostorm 320 (208), zomud 421 (271), zonight 786 (361), pafair 257 (164), pabus 524 (278), paboom 727 (359); 3 to 5 stars. The pay of an offer, a special shift and a busy hour is capped at 1.4 together, so cutting `pay` from 1.6 to 1.45 did nothing; since then those of level 4 have a cap of their own (`max`): zonight and paboom 1.27, the restaurant's critic 1.1. Shift leader with the critic, perfect player, level 5: 2.4 times the goal before, 1.9 to 2.0 now with the way (without the critic in a busy hour 1.9).
- Bolon's hotel and store careers (career.js, good stand-in player, 35 s between shifts, a person needs 1.4 times as long): hotel level 5 after 60 min, 114 min bring ₵51,103; store level 5 after 57 min, 83 min bring ₵33,892. Restaurant (walks by itself, not by keys): level 5 after 86 min, 103 min bring ₵31,183. Theme park and zoo by real keys (career-zoo.js, about 10 s between shifts, no special shifts): park level 5 after 65 min, ₵46,923 in 94 min, 107 to 890 a minute with the way (goal 100 to 478); zoo level 5 after 81 min, ₵33,194 in 94 min, 95 to 690 (goal 100 to 415), with 4 of 29 shifts lost because the stand-in player got caught in a pen (gates work by hand). About ₵100 a minute at the start, 400 to 450 at the end, goal 100 to 495.
- Maze, rank 8, bot that can't faint, loot alone: depth 4 466 a minute, depth 8 440, depth 12 770; contracts pay by PW.fair on top. A player who faints now and then loses bags: about the goal (600). Left as it is.
- Your own diner (26 Dec, dishes of level 1 to 3, 137 a dish on average, 8 seats; tools/restaurant/lot: road.js, evenings.js, away.js, hand.py). Cash an hour, ingredients not taken off:

  | workers | you do nothing | a bot that works along, no films | real mouse and keys, with the films |
  |---|---|---|---|
  | 0 | 0 | 41,000 | 21,800 (2.4 stars) |
  | 2 (waiter, cook) | 0 without a cashier: nobody takes the money | 45,000 | 42,000 (3.75 stars, first evening) |
  | 4 (one of each) | 29,300 | | |
  | 5 | 28,000 to 39,000 (four runs of 8 minutes) | 44,000 | |
  | 6 | 34,700 | | |

  Workers cost 3,250 / 4,250 / 5,650 / 7,450 / 9,850 / 13,050 once (43,500 for all six), no wages: all six are paid back after about 75 minutes. Guests, not hands, are the limit from four workers on.
  Against the goal: the plan gives a worker 2 units = 40 a minute, so 5 workers 200 a minute (12,000 an hour) by themselves; measured 470 to 660. Working along earns 700 to 750 a minute, the goal of rank 8 to 9. The user finds the price a guest pays fine, so nothing was changed.
  On another planet it earns half (`awRate` .5): 200 a minute with one worker each, 250 with all six; nothing with the game closed, nothing without a waiter or plates.
- 26 Dec, the user's word: NPC shops are only there in case no player sells a thing, so they ask ten times the price (`SHP_X` = 10). What they pay for your goods is unchanged.

- 26 Dec, after the storeys, planet guests and phone orders (one run each, evenings.js and away.js): one of each 31,300 an hour, all six workers 35,800; away 9,800 and 15,900. Phone orders come on top, only while he is there and packs them himself.
- Guns (26 Dec): price = about half of what he has earned by the time he should have it, iron the same way (tools/guns/README.md "Prices"); worth = materials + bench minutes (2 + .45 a rank) × the rank's target, so making and selling guns pays no more than any other work. Test: `LOOPS()` in tools/economy/loops.js: everything made only of things a shop sells must be worth less than it costs.
- 26 Dec, store, hotel, zoo, park as labels on lots (tools/biz/balance.js, 20 minutes each at rank 1, goal 100 a minute; before that the bare things paid 7,000 an hour with nobody coming). A minute:

  | | he serves himself | with workers | from another planet (BALFAR, 30 minutes) |
  |---|---|---|---|
  | store, 2 / 3 / 5 / 10 shelves | 11 / 21 | 5: 55, 10: 88 | 10: 37 |
  | hotel, 2 bare / 4 good / 8 good rooms | 20 | 84 / 84 (the cap) | 8: 32 |
  | zoo, penguins / + llamas / 5 habitats | 4 | 2: 14, 5: 72 | 5: 34 |
  | park, 1 / 2 / 4 rides | 8 / 44 | 4: 65 | 4: 33 |

  27 Dec, after small ones paid too little to begin with (15 minutes each, rank 1, coins a minute, before → after):

  | | he serves himself | with workers |
  |---|---|---|
  | store, 2 / 3 shelves · 5 / 10 | 7 → 20 / 16 → 37 | 46 → 84 / 73 → 123 |
  | hotel, 1 / 2 bare rooms · 2 bare / 4 good / 8 good | 9 → 9 / 21 → 19 | 19 → 19 / 88 → 87 / 80 → 92 |
  | zoo, penguins / farm pen · 1 / 2 / 5 habitats | 4 → 20 / 13 → 34 | 4 → 20 / 14 → 35 / 73 → 93 |
  | park, 1 ride · 2 / 4 rides | 8 → 52 | 44 → 106 / 63 → 90 |

  From another planet (BALFAR): store 55, hotel 33, zoo 45, park 41. All four big ones with 9 workers, standing by: 663 a minute in the first hour, paid back in about 5 hours. The restaurant is unchanged (595).
  Nothing but business from ₵4,000 (tools/biz/grow.js, a model: best payback first, goods count as 45 % of the store's takings): 59 a minute after 1 hour, 99 after 3, 196 after 6, 273 after 8; each next buy is back in 1 to 4 hours, workers alone in 10 to 11 (they free his hands).
  The caps follow ecoGoal of his best rank or, if larger, what his businesses have taken so far (`BZV.top`). A store's takings are not all profit: the goods are worth about 70 % of them.
- 27 Dec, playstyles from scratch (tools/playstyles): cooked plates sell at the full price for 1,800 (or four of the dish) instead of 6,000; an hour brings back twice that. Before: ceviche for 57 a pan of four, 150 each, 40 plates = 6,000 from minute 15 on.
- 27 Dec: a new restaurant isn't known yet (`rslKnown`, 13n5f2: .4 at the first guest to 1 after 180 served; how many guests come, how often the bus comes, also from afar; "Known" in its panel). One of each worker, 10 minutes: 290 a minute at the start, 525 after 60 served, 713 after 180 (was about 640 from the first minute). Measured with tools/restaurant/lot/known.js.
- 27 Dec: an excavator counts as two steps of the business price (it brought 39 a minute for a machine meant to bring 20: buying nothing else made 590 a minute after an hour, now about 270 by the same sum); the drill rig brings 18 instead of 12. Mecharis' orders pay 1.5 times the goods (was 2.2).
- 27 Dec, the Manager at the common pace (13n5fd0 to 2, numbers in tools/playstyles/manager.md): first limit 270 a minute instead of 100, shared by several open businesses; the owner's own work counts (BZV.care). Restaurant with four workers, eight minutes: unknown place 436 playing, 88 standing still; known place (400 served) 534 and 368 (before: 640 and 643). Finished places with staff, he far off, first five minutes: store 317 (goods not taken off), hotel 192, zoo 213, park 236. Replaces the tables of 26 Dec above.
- 27 Dec, round two: first limit 255 a minute (was 270); three staffed businesses with an idle owner about 240 a minute together (was 450), two about 200, the same three with him working in one of them about 680. The bus at the start pays about 280 a visit, three at most. Stone: 5 blows on the cracks give 15 instead of 5 (12f; 80 to 118 a minute by hand against 53 to 68). The restaurant is held near .95 of the limit by fewer guests (it made 23,400 to 26,800 in the first hour with the earlier start, 21,000 now).
