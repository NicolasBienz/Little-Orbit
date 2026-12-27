# Miner, from an empty save (27 December 2026)
Played by bots with a person's pace: the start with real mouse and keys (tools/worlds/new/first.py), the mine by tools/worlds/mining/play/life.js (walks, digs, reads and chooses 1.35 times as long as it needs, hits the glint half the time). One run each, chance in the contracts is worth about 20 %. He starts with ₵4,000.

**The start all share**: title film, axe, 12 wood, rocket ashore and repaired, scan, planet's specialization, first flight: 2.9 minutes for the bot, 5 to 6 for a person who reads. Nothing dead in it.

| approach | min 15 | min 30 | min 45 | min 60 | rank at 60 | level at 60 |
|---|---|---|---|---|---|---|
| C the mine with contracts (before) | 1,950 | 6,730 | 11,340 | 17,390 | 5 | 6 |
| C again (after: XP) | 1,890 | 4,310 | 8,540 | 13,940 | 4 | 7 |
| C third (after: XP, lighter repairs) | 1,300 | 4,790 | 9,820 | 15,290 | 5 | 7 |
| **F round 2, with contracts** (ore points, glowing vein) | 2,260 | 6,580 | 11,620 | **19,180** | 5 (min 46) | 8 |
| **H round 2, with contracts**, veins every 4 to 6 min below | 2,230 | 4,960 | 10,060 | **14,710** | 5 (min 49) | 7 |
| **G round 2, no contracts** | 1,690 | 3,000 | 5,870 | **9,070** | 3 (min 30) | 5 |
| D no contracts, only the Great Drill | 1,540 | 4,450 | 7,920 | 10,520 | 2 (min 53) | 4 |
| E raw ore only | 1,570 | 3,510 | 5,930 | 7,950 | 1 | 4 |
| B five excavators at home, then C, cash at the mine only | 2,300 | 5,190 | 10,000 | 14,140 | 4 | 6 |
| B with what the excavators brought (150 + 45 stone a minute, paid when he's home; reckoned from one measured minute, not counted in the run) | 4,450 | 10,300 | 18,000 | 25,000 | | |
| A home first: pickaxe and 90 stone in 3 min | 45 a minute | | | | | 2 (min 2) |

(cash taken + goods; C went on to 90 min: 37,500, rank 6, level 8.)

**When does he do what the profession promises?** Now in minute 2 after landing at home (unlock, fly), first ore in minute 4, first contract in 6, first repair of the Great Drill 7 to 10, furnace 8 to 15, claim 27, gold bar rank after 82.
Before: his goals were pickaxe, skill point, lot, house, farm, meal, rocket level 3 and only then "Unlock a story world": the mine wasn't named once (read from the list of goals, not played to the end).
**Against the goal** (100 a minute at rank 1): 130 a minute in the first 15 min, 290 in the hour with contracts (goal by his ranks about 165); raw ore 125 to 130.
**Same thing over and over**: a round (choose contract, lift, 4 to 6 veins, lift, furnace, shop) takes 4 min at the start and 7 to 9 from rank 3 on; walking 36 %, digging 33 %, menus 13 %. Level 1's four ores (coal, iron, copper, crystals) are all he sees until Level 2: minute 52, 38 and 36.5 in three runs. The longest gap without anything new was 13 min (rank 2 to rank 3).
**Fun**: rushes against the clock, the Great Drill's films, gem wheel. **Not**: 12 % of the hour in menus after each round; ignoring contracts leaves him at rank 1 for 52 minutes although he has 12,000 (points come only from contracts and first times; iron bars, and so the drill, wait for rank 2).

## Fixed
- Goals: the planet of your profession comes first ("Unlock Mining facilities", then "Fly to ..."): 12q8, for all professions.
- "Get a drill" stood above "Meet the foreman": now after the first contract.
- XP: 26 a minute in the first hour (goal 45 to 70), 12 for somebody who only digs. A vein 14 → 28, a motherlode 40 → 80, contracts ×.5 → ×.7 (`XPW.k.mining`): 46 a minute, level 7 instead of 6 after an hour.
- Repairs 2 and 3 of the Great Drill: 9 iron bars and 4 gears → 7 and 2. No effect shown: Level 2 came at minute 52 in run C, at 38 in C2 without this change and at 36.5 in C3 with it. The difference between 52 and 38 is the luck of the contracts.

## Proposed, shared numbers
- Excavator: brings 30 + 9 stone a minute for the price of one step (₵500 on a miner's planet): paid back in 13 minutes, twice what every other machine brings. A miner who does nothing but buy excavators makes about 590 a minute after an hour, somebody who mines as well 840 (reckoned: 500 × 1.15^n). Count it as 2 steps (`BIZ.mexcav:2`) → 270 a minute after an hour.
- Drill rig: 12 + 3 stone for the same price: nobody buys it. value 4 → 6 (18 + 3).
- The planet's specialization makes machines cost a third, so any machine is paid back in 25 min instead of 75. For machines that earn a third off would do.

## Round 2 (27 December): built
- Ore he digs gives career points: `MGV_PT` .06 a ₵ of raw worth, out of a purse that fills by .6 of a fair minute and holds 10 minutes (13g9l). Without contracts rank 2 comes at min 13.5 (before: 52), rank 3 at 30. Money without contracts stays about half of what it is with them.
- Glowing vein: the next level's ore in Levels 1 to 3, the first after 3.5 minutes below, then one every 4 to 6, stays 4 minutes, 13 to 32 m away. In run F (still every 6 to 8) he found 2 in the hour, the first at min 13.7: 6 or 7 silver, gold or gems each.
- "Again" after a pour (13g9m), "Sell all but contracts" at the shop: menus and selling 13 % → 15 % with contracts (no gain: the bot already pressed what a person has to look for), a person saves about three presses a round.
- The ore cart to ride: furnace, lift, assay office, 39 m in 11 s over a trestle, ten bells to ring by leaning (13g7c). The bot doesn't ride, so walking is still 37 %.

## Ideas (the best two marked)
1. (built) Ore that you dig gives the career a point for every 5 lumps: somebody who just likes digging climbs too (cures 52 min at rank 1).
2. (built) A strike: once in every 10 minutes or so a wall glows further in, a vein of the next level's ore (silver, amethyst) in Level 1; first come, a taste of what's below (cures the same four ores for 40 min).
3. (built) "Do it again" on the furnace and a "Sell all but what the contracts need" button at Penny's: three presses less a round (menus 13 %).
4. (built) A mine cart on the rails from the lift to the furnace and the shop, to ride (walking 36 %).
5. Your own mine at home: the mine entrance (mentrance) opens a small shaft with coal, iron and copper that comes back every day; now it's decoration.
6. A canary cage, lamps and a name plate for every level reached, for the miner's own house.

Not tested: the hand drill (the bot digs with the pickaxe, a player gets the drill from the crate in the first minutes and is faster), dynamite, Boris, ranks 7 to 10, the house in A.

## Variety (27 Dec, later)
- Levels 1 to 3 change from shift to shift (13g9n): the ores swap places (seams, mixed, as laid out), the gas moves; five small finds take turns with the glowing vein: geodes in a vein, gas out of the wall, an ore thief, a museum piece come loose, a lost sack. First after about 2 minutes below, then every 1.7 to 2.6 (after a glowing vein 4 to 6). Rushes: double, soft rock, geodes.
- Bot life.js, 45 minutes, one run each, sales + contracts: before 3,222 at minute 15, 5,965 at 30, 9,222 at 45; after 3,618 · 5,311 · 8,305 and 1,274 · 3,164 · 7,919 (contracts make the difference between runs). Not more than before. It met a small find or a glowing vein 3 to 4 times in the 15 minutes it is really below.
- Contracts page: "Hand in all", "Take n", "Sell: all but contracts" on one page: a round of 2 to hand in, 2 to take and selling is 3 clicks in place of 6 and a change of page.
- Played by hand (27 Dec, bone.py: real W and clicks): a bone that came loose 47 m of passages away, there and out of the stone in 22 s with six blows; one that lies free 10 m away in 5 s, by right click. Nothing to fix.
