# Automator, from an empty save (27 December 2026)
Played on Mecharis by the bot with real mouse and keys (tools/worlds/mecharis/play.py; `PS=name SETUP=file.js` puts it on the ruler of pace.js). The bot builds from a ready plan, without mistakes: a person is slower. The shared start (2.9 min, see miner.md) isn't in the minutes. One run each. The ends differ: C stopped at 33 min, A's browser died at 31 (out of memory, two browsers at once: my mistake), A2 stopped at 46. Round 2 below was played to the end.

| approach (cash taken + goods in the bag at Mecharis' prices) | min 5 | 10 | 15 | 30 | 45 | rank | level |
|---|---|---|---|---|---|---|---|
| A straight to Mecharis, before | 0 | 1,790 | 6,830 | 21,450 | not reached | 4 (min 21) | 8 (min 30) |
| A2 the same, orders pay less | 0 | 1,590 | 4,880 | 15,350 | 28,800 (20,000 of it cash) | 4 (min 23) | 8 (min 41) |
| C two turbines at home, then Mecharis, before | 0 | 1,240 | 3,600 | 18,990 | not reached | 4 (min 23) | 7 |
| B machines at home only, **reckoned, not played** (every credit into turbines, 500 × 1.15^n) | 520 | 1,100 | 1,740 | 3,960 | 6,640 (60: 9,780) | 1 | |

**When does the first machine really work for him?** 4 minutes after landing (iron bars into a Sell box), about 8 minutes after the title film for the bot. At home a turbine can stand after 3 to 4 minutes, but nothing is to be done with it: ₵20 a minute.
**Minute by minute**: 0 to 2 Mr. Rivett and the way to the works, 2 to 4 first line, 4 to 6 second smelter and first order (rank 2), 6 to 10 press and copper wire, 10 rank 3, 13 steam engine, 15 second plot, 21 rank 4, 28 glass, 31 gears, 39 lanterns, 42 to 45 steel, springs, pipes. Something new every 3 to 6 minutes, no empty stretch over 6 minutes.
**Same thing over and over**: walk and set 37 %, building 28 %, orders 16 %, menus 10 %. From rank 3 on every good is the same cell (loader, machine, box, belts). Rank 4 lasts from minute 23 to past 46 (rank 5 wants 8 kinds of goods).
**Against the goal**: he is far ahead. Goal 100 at rank 1, 215 at rank 4. Before: 560 a minute in cash over the first half hour, after: 370, and 440 over 46 minutes. The miner has 10,000 at minute 45, he has 20,000 in cash. Outside the 30 % still.

## Round 2 (27 December): full 60 minutes, cash taken (goods in the bag at full Mecharis prices in brackets; from round 2 on they are worth far less than that: orders want new goods, a full market pays ₵1)
| run | 15 | 30 | 45 | 60 | rank 4 / 5 at min |
|---|---|---|---|---|---|
| A2 before | 4,280 (600) | 10,720 (4,630) | 19,950 (8,850) | not reached | 23 / not by 46 |
| F orders want new goods | 3,760 (140) | 9,700 (5,360) | 17,930 (12,470) | 33,140 (13,550) | 23 / 52 |
| G market 42 %, orders 1.05 | 2,320 (1,770) | 9,030 (4,100) | 18,250 (10,710) | 24,680 (21,020) | 24 / 42 |
| H market 36 %, orders 1.05 | 2,340 (1,070) | 6,320 (3,880) | 14,830 (10,980) | 24,560 (19,680) | 29 / 59 |
| **I as it is now**: market 25 to 30 %, orders 1.0, Clockwork phases 1 to 3 pay .8 | 2,310 (850) | 7,420 (4,710) | 13,680 (10,160) | **20,980** (16,620) | 27 / 46 |

Of the 21,000: orders 8,500, ranks 4,000, Clockwork 1,150, market and the rest 7,300. The miner has 14,100 and 18,200 in cash (two runs): the automator is 15 % ahead of his better and 49 % ahead of his worse hour, 30 % on average. The bot builds without a mistake or a pause, a person is slower.

- Orders count only goods made after they were taken: "New goods" on an offer, "44 / 70 new" on a taken one (13r9 `mcrRoom`). By hand, hatch and belt.
- Copy area takes a part of a lot: machines, belts, boxes with their settings, real price, R turns it, one step back (13zy-cell-copy). The bot doesn't use it, so "walk and set 40 %, build 21 to 32 %" is still what the bot needs; a cell of 7 things is 3 clicks instead of 7 with setting.
- Market and orders: `mcop`, `mcfCap` (13zz9), only up to rank 5 to 7; from rank 8 on the market, at rank 10 the orders as before. Ranks 6 to 10 weren't played again.

## Fixed (Mecharis' own file, 13r9)
- Orders were most of the money of the first half hour: they paid 2.2 times what the goods are worth, and an order meant as 4 to 18 minutes of work is often handed in at once out of the storage box. Now 1.5 times (`MCOP`), "so many a minute" pays 0.8 instead of 1.2 of the fair pay. Points unchanged. Cash after 31 minutes 17,400 → 11,500, with goods 23,200 → 16,700. One run each and other orders came up, so part of that is chance.

## Proposed, shared numbers (13zz9)
- Mecharis' market: done in round 2.
- Business machines at home: an automator pays back a turbine in 25 minutes, everybody else in 75. Fine for him, but it is money without play.

## Ideas (the best two marked)
1. (built) Blueprint of a cell: copy loader, machine, box and belts in one go, at the real price (cures the same cell ten times, 65 % of the time).
2. ** A machine for his own planet with every rank (rank 2 a small press at home, rank 3 an assembler), fed by what Mecharis sends: home has no job for him now.
3. (built) Orders only take goods made after the order was taken (cures orders done in one second; then they could pay more again).
4. A breakdown now and then that you see and hear, mended by hand in ten seconds (cures only building, never minding the machines).
5. A ride on the belt from the extractor to the works (cures walking).
6. The order board on the telephone, so the way to Mr. Rivett isn't walked for every order.

Not tested: ranks 6 to 10, factory lines at home (drill, smelter, Sell box), the mixed way after the fix, a person's building mistakes.

## Round 3 (27 December): orders of other shapes (13r9e)
Rank 2: sets of two goods in a proportion · one good after the other from the same machine (new recipe) · quick ones for what runs at that moment (4 min). Rank 3: two goods a minute at once · only by Dispatch, off the belt. Only goods he makes or can make out of what he makes; no kind comes back before four others.
Paid per piece as before. Reckoned (`CAREER`, 40 careers to rank 4 each, the market and orders as in the game, not played): before 30.0 min and 168 a minute, after 31.7 min and 158. Every kind made 60 times at ranks 2, 3 and 6 (nothing impossible) and filled to the end by hand and by belt; one after the other also with a real smelter, belt and Dispatch: 400 s for 40 + 40 bars. Not played by the bot of play.py, so how it feels over an hour isn't known.
