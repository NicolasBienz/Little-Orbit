# Wizard (27 Dec 2026, bots with real keys: tools/worlds/magic/person.js + person2.js; helpers wizard.js, potions.js here)
Money = what came in + goods, without the 4,000 of the start. A person needs 1.4 to 2 times a bot's time. The shared start (about 2.2 min by bot) isn't counted.

| minute | Story, then orders | Orders first, no towers | Potions as a trade |
|---|---|---|---|
| 5 | 0 · level 1 · rank 1 | 1,050 · 2 · 2 | 0 · 1 · 1 |
| 10 | 4,662 · 4 · 3 | 2,000 · 3 · 2 | 0 |
| 15 | 7,761 · 4 · 3 | 4,225 · 5 · 3 | 0 |
| 20 | 8,121 · 5 · 3 | 5,650 · 6 · 3 | 0 |
| 21 | | 6,650 · 6 · 4 (stopped) | |
| 25 | 29,154 · 8 · 3 | | 0 |
| 30 | 29,654 (then the bot stood still) | | 2,800 for the first 4 bottles |
One run each. The story's 25 minutes were played with the old finale; with the new one about 17,450 (computed). The potion run lost about 5 minutes to the bot (it couldn't find the front of the cauldron).

## What he goes through (story)
- 1.4 on Lumbra, a film and two talks, the wand at 3.5, the first spells right after (a person: about 6 to 7). His profession starts soon, but the first 5 minutes pay nothing.
- 5 to 9: four towers, 90 to 124 s each, each another climb, a new spell with each. The best part.
- 12 to 17: the Snuffer: three tries, knocked out twice; he starts each try weaker (115, 101, 87 health). Five minutes on one foe, the longest stretch of the same.
- 23.9: the finale. Then only orders: rank 3 still, seven free points.

## Orders first
Each order takes 1 to 20 s and pays 150 to 300. The board runs dry: 26 % of the time "nothing on the board", up to 104 s in one go.

## Potions
A bottle takes 3 minutes in the cauldron and sells for 700 (city, potion shop; 560 elsewhere), one after the other: at most about 230 a minute, and he is free meanwhile. As the only trade it's waiting; beside orders it is a good second income. Rank stays 1: a brew gives 8 points.

## At home
The wand works on New Home (light, spark and shove cast there). The first brew unlocks Zarza's spare cauldron (900) for home. But the goal list at home says "Make a pickaxe": nothing there is about magic.

## Fixed
| what | before | after | checked |
|---|---|---|---|
| finale of the story (13og) | 15,000 + 6 starmetal | 6,000 + 3 starmetal | code only |
| order for a potion (13oq) | 4.5 minutes' pay, less than the bottle is worth | at least 1.15 times the bottle | in the game |
| the haunted oven (13oq) | walked into the player, couldn't be hit there, burnt him down 12 times in a row | stops 2.2 m off, lets him get up first | played: done, no knock-out |

## Too repetitive
- The Snuffer when you lose: the same climb and the same moves again.
- Orders: "Light lanterns", "runaway shadow", "moths" come over and over in the first 20 minutes, a few seconds each.

## Ideas
1. **Magic at home** (best): after the first tower, goals on New Home for a wizard: water your field with Rain, light the garden with Glow, put up Zarza's cauldron. Everything needed is there already.
2. **Something to do while the cauldron boils** (best): stir it: three drawn signs at the right moments make a "perfect" bottle that is worth more or lasts longer. Cures three minutes of waiting.
3. Longer orders with a small story from rank 3 (a house haunted in three rooms, a lost child at night) in place of two short ones.
4. When the board is empty, somebody in the village waves with a wish of his own.
5. The Snuffer: after a defeat Lila names the spell that works on his next move, and he has another one.
6. A magic shop label for a lot at home: customers who want bottles, like the restaurant.

## Proposed, shared files (not changed)
- 12q8: "Unlock Lumbra" as first quest on New Home while the profession's planet is locked.
- 12zs: seven free points and nothing in the wizard's own branch to spend them on.
- the board's refill (shared PW code): faster while fewer than two orders hang.
- points for a brew 8 to 20, so a potion maker rises too.

## Not tested
The finale after the change, ranks 5 and up, duels, rifts, dream doors, the tower of your own, the cauldron and fields at home (only the wand), selling in the real shop (computed with the shop's own prices), potions made at the home bench, multiplayer.

## Second round (27 Dec 2026): the pace of the styles, 5,000 to 7,000 at minute 30, 15,000 to 20,000 at 60
Story, then orders; money = cash + goods.

| minute | before round 1 | round 2, first try | now |
|---|---|---|---|
| 5 | 0 · rank 1 | 0 · 1 | 0 · 1 |
| 10 | 4,662 · 3 | 1,472 · 2 | 1,517 · 3 |
| 15 | 7,761 · 3 | 3,186 · 3 | 1,886 · 3 |
| 20 | 8,121 · 3 | 7,350 · 3 | 2,121 · 3 |
| 25 | 29,154 · 3 | 9,680 · 4 | 5,205 · 3 |
| 30 | 29,654, then the bot stood still | 12,415 · 4 | 7,080 · 4 |
| 40 | | 17,770 (39, stopped) · 5 | 12,687 · 5 |
| 55 | | | 19,122 · 6 |
**The right column is one game in three pieces** (0 to 30, 10 minutes, 15 minutes): three times the bot stood still for 10 to 35 minutes and that time is cut out. It can't mix spells on purpose, it can't draw perfectly, and it fought the soot round a little star for ever. 60 minutes in one go were not played. After it the orders of ranks 5 and 6 were cut by about 12 percent: computed about 20,000 at 60.

- Money: towers 300 each, finale 1,500 + 1 starmetal; orders at ranks 1 to 4 half of `PW.fair` (`eco` in 13oq). A brew gives 20 points.
- The board was empty 4 percent of the time in the last piece (26 percent before): under two orders it refills after 6 s.
- New orders cat, song and trail: solved with real keys, 5, 13 and 20 s in all by bot. They came up again and again among the others.
- Stirring: three signs drawn with the real mouse, 3 stars, the bottle lasts 144 s in place of 90. "Let it boil" skips it.
- Magic at home: Glow three times, Rain over 5 plants, a brew, each done once at home with the real wand and mouse. Field and cauldron were put there by the test, not bought and built.
- The Snuffer: Lila's tip after a defeat was seen on screen. Measured on his hand: thunderbolt 11.7 and he is dizzy, flame 3.8, spark 2.4, frost 1.9, shove 0.
- He won against the Snuffer at the first try in both runs of this round that got to him.


## Variety (27 Dec, later)
- Orders (13oq3): the first of a kind is plain, after that a twist or plain, never the same twice: on legs, floating, one at a time, big ones, they blink. The same pay; job.js `JOBTW(rank,types)` reckons 7 to 23 s each against 7 to 35 plain.
- The Snuffer (13od), bot with real keys (magic/snuffer.js), one fight each: a shot every .9 s: 153 s, before 190 s. A shot every 2.2 s and always hit: he falls at 125 to 166 s without having won, before at 205 and 219 s; see notes/planets.md. The same slow bot kept alive so that the fight is played to the end: before 318 s, now 144 s.
- Played with real mouse and keys (27 Dec, magic/twists.js, rank 4, one each): lanterns on legs 37 s, pots in the air 19, big moths 3, beds one at a time 14, blinking boxes about 20. All done, Lila says what is odd, paid the same. Nothing to fix.
