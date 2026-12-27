# Killer (27 Dec 2026, bots with real keys: tools/worlds/sparta/person.js, maze/person.js; helpers killer.js, killer-maze.js here)
Money = cash + goods. A person needs 1.4 to 2 times a bot's time. The start all share (axe, wood, rocket, own planet) took 2.2 min by bot, about 6 by a person, and isn't counted; unlock, class screen and flight are (1.3 min).

| minute | War Zone, goals (before the fixes) | Champion first (after) | Maze on Easy (before) | War Zone, goals (after the fixes) |
|---|---|---|---|---|
| 5 | 1,393 · level 2 · rank 2 | 1,311 · 2 · 2 | 850 · 2 · 2 | 2,828 · level 2 · rank 3 |
| 10 | 5,989 · 4 · 3 | 3,790 · 3 · 3 | 4,900 · 4 · 3 | 5,069 · 4 · 3 |
| 15 | 7,876 · 4 · 4 | 4,660 (min 13) · 4 · 3 | 7,100 · 5 · 3 | 7,796 · 5 · 4 |
| 21 | 10,900 · 5 · 4 | | 9,374 · 6 · 3 | 9,421 · 5 · 5 |
| 30 | 11,113 · 5 · 4 | | | 18,639 · 7 · 5 |
| 45 | 27,604 · 7 · 5 | | | not played (stopped at 31) |
| 60 | 36,579 · 8 · 6 | | | not played |
Others after 60 minutes: 15,000 to 23,000.

## What he goes through (War Zone, goals)
- 0:00 the War Zone's page says exactly what a Killer does. 1:10 the class screen: "You have no weapon room yet": he goes with the finger gun. 1:25 on the ground, 1:35 the first soldier wet: his profession begins at once, the quickest of all.
- 2 to 16: seven places, each another task (camp, flag, water cart, cages, hill, tower, temple), 1 to 3 minutes each; a weapon or an upgrade every 2 to 3 minutes. The best quarter of an hour of the three.
- 16 to 33 (a person who takes contracts: 16 to 22): the ring wants rank 5, he has 4. The goal said "Beat the Champion", 480 m away, and nothing about the rank. The planet was empty: 14 to 16 soldiers left.
- 35 the Champion falls (the plan says two hours), then the Coop wants rank 7: 3,000 to 6,600 points at about 50 a minute, that is an hour of contracts, bounties and arena. Nothing new in it but two weapon levels.
- From minute 13 on he is dirty and uncomfortable; bath and bed stand on the plaza, nobody says so.

## Maze on Easy
- First chest after 1:45, first floor done in 2, guardian of floor 3 after 5: three floors are one run of about 6 minutes, new relics, riddles and rooms in each. No stretch of the same longer than 1 minute. 
- The first guardian (73 health): beaten in 7, 7 and 6 s with 30 to 57 health lost, by a Killer. His profession gives him the whole War Zone skill, five times the finger gun.

## Champion as a beginner
He stands there from the first landing on, 565 m from the plaza. A beginner gets there in 3 to 5 minutes and loses in 10 s when he stands within 3 m (2 of 2; three blows of 24); from 5 m on he only storms. Each time one landed he was back, with the chest of 6,000 and goods for 3,300: about 1,800 a minute at any rank.

## Fixed (single prizes read from the code and checked in the game; what they do together is under the table)
| what | before | after |
|---|---|---|
| Champion beaten before it is his turn, or again in the same campaign (13f) | 6,000 + goods for 3,300, 900 XP, each landing | 3 minutes' pay of his rank (300 at rank 1, 850 at rank 5), 2 gold, 60 XP; the big chest once a campaign |
| his chest | 6,000 + goods | 3,500 + goods, 1 starmetal instead of 3 |
| a place taken (13f4) | 320 to 1,170 | 240 to 740 |
| bounty at rank 4 (13f9b) | 1,650 for half a minute of fight | 1,060 |
| rank prizes 6, 8, 9 (13f8) | 6,000 · 15,000 · 25,000 | 3,000 · 9,000 · 15,000 |
| goal when the ring or the Coop is still shut | "Beat the Champion", 480 m off, "rank 5 first" at the door | "Reach rank 5 · Contracts, bounties, the arena" |
| contract "Win a place at the front" while the next place is shut | offered, can't be done | not offered |
| soldiers on the planet once seven places are taken (13f4) | 14 to 16 | about 40, whole squads |
| Maze chests at depth 1 to 3 (13h5) | 56 · 72 · 88 | 40 · 57 · 75; from depth 8 on the same |

## Too repetitive
- After the Champion: contracts, bounties and arena until rank 7, the same three things for an hour.
- "Soak n soldiers" is offered nearly always and is done by itself.

## Ideas
1. **A weapon of your own as a goal** (best): on the class screen the empty slot shows the first pistol and what it takes (34 iron · 2 copper · 4 leaves, he has it after 8 minutes of War Zone), and the list says "Build the weapon room". Cures: own crafting plays no part in his first hour, the finger gun does it all.
2. **The night raid** (best): between rank 5 and 7, every ten minutes a taken place blows its horn and he chooses which of three to defend, with his recruits, and what he wins (a helmet, a weapon part, water). Cures the hour before the Coop.
3. Champion's rematch, once a day, with a rule of the day (only bubbles, no jumping, two shields) and a mark on the arena's wall: cures "beaten once, never again".
4. War Zone skills for a Killer: he has all six at level 1 and seven free points by minute 45 with nothing of his to spend them on. Second levels for the branch of your profession.
5. The Maze's explorers he has led out come to the War Zone as recruits: ties his two planets together.
6. Bath and bed: when he smells for the first time, a small mark over the tub on the plaza.

After the fixes (one run of 31 minutes each way, same clock): rank 4 at 10.3 (before 11.2), rank 5 at 18.8 (before 30), Champion at 22.8 (before 34.6), since the goal now sends him to rank 5 instead of the shut ring. **He is richer at minute 30 than before (18,639 against 11,113)**: each prize is smaller, but the Champion comes twelve minutes sooner. The fixes cured the idle stretch, not the lead: the other styles have 2,300 to 6,700 at minute 30 (one Automator run 21,454). Of the 18,639 about 6,900 is the Champion's chest, 2,700 of that its 3 starmetal; it now holds 1 (would be ~16,800, computed, not played). He is still two to three times ahead. Minutes 31 to 60 were not played after the fixes.

## Proposed, shared files (not changed)
- 12q8: while the profession's own planet is locked, "Unlock the War Zone / Lumbra ..." is the first quest on New Home; today he is told "Make a pickaxe".
- 12zs: skills of a profession's own branch are all given at level 1, so points have no use in it. Second levels, or points go to another branch by a hint.

## Not tested
Own guns and armour at the workbench (only the prices), the Coop and the Red Monster, the arena's ten waves, multiplayer, Normal and Hard in the Maze, the Maze after the chest change (only computed), the new goal texts on screen.

## Second round (27 Dec 2026): the pace of the styles, 5,000 to 7,000 at minute 30, 15,000 to 20,000 at 60
One bot run each, War Zone, goals; money = cash + goods. Between round 1 and this run also: the first pistol, contracts with a condition, the raids.

| minute | before round 1 | after round 1 | now |
|---|---|---|---|
| 5 | 1,393 · rank 2 | 2,828 · 3 | 1,308 · 3 |
| 10 | 5,989 · 3 | 5,069 · 3 | 2,442 · 4 |
| 15 | 7,876 · 4 | 7,796 · 4 | 3,383 · 4 |
| 20 | 10,900 · 4 | 9,421 · 5 | 4,047 · 5 |
| 30 | 11,113 · 4 | 18,639 · 5 | 8,120 · 5 |
| 45 | 27,604 · 5 | | 12,085 · 6 |
| 60 | 36,579 · 6 | | 20,725 · 7 |
After that run the Champion's chest went from 1,500 to 1,000, the page "The front" of the album from 5,000 to 3,500, rank 3 from 400 to 300: computed 7,500 at 30 and 18,600 at 60, not played again.

- Less money a win, not fewer things to do: `WZ_ECO` by rank (.3 at rank 1, .56 at 6, 1 from 8 on); the points are as before.
- First pistol made at minute 7 (iron comes from soldiers and captains); a person at 10 to 15. Sooner than the 25 to 40 that were asked for: the pistol costs 34 iron, and that belongs to the gun list.
- Between the ring and the Coop: 5 raids in 23 minutes, 3 won (1, 1 and 2 stars), 2 lost; made a little kinder after that (sacks are carried off slower, heaps burn longer, fewer soldiers come to the horn). In daylight they are called "Raid": all seven places lie on one side of the planet.
- Rank 7 at 56, then the Coop: the bot was still fighting the Rooster at minute 64.
- Bot fixed: it stood before the Coop while a taken place was being attacked.


## Variety (27 Dec, later): bounties and arena (13f9i)
- A bounty has another twist each time: five men, big men, runs away, in 75 seconds, 3 hits at most, last shot on the plume, finger gun only, or none; and another place (field, shore, beside a place of the front, near the plaza). 990 at rank 6 as before; with a condition 810 for him and 180 if it's kept.
- Arena: every wave from the second on has soldiers of one kind (spears, swords, stones and arrows, big bellies, shield wall, officers, the big one) and comes from another side; as much health together as before, the shield wall three quarters. Three more cards: Reckless, Company, Big gulp.
- Played by play.py + sparta/bounties.js with real keys, 25 minutes from rank 6: seven bounties beaten in 47 to 107 s of play each (one took 304 s with a front in between), one given up (he went to a raid instead). Arena at rank 6, three rounds each, its own pay: before 480, 610, 610 in 236 s (432 a minute), now 640, 680, 1,020 in 370 s (379 a minute).
- "Officers" played with real mouse and keys (27 Dec, rank 8, one run): as the second wave 5 s, as the fourth 18 s, health from 95 to 100; he fell in the fifth. Shown and named right. Easier than the fifth, which has dogs besides.
