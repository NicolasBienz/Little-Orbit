# Does everything do what it says?

One long check in the players' version (DEV=0, a level 31 save), December 2026. "Measured" = in the running game, not read in the code.
Tools: `tools/worlds/check/` · `tree.py` buys every skill with the real mouse · `fx.js` measures skills, buffs, machines, professions (load after go.js) · `arms.js` weapons and guns against the crafting panel
· `xplog.js` = setup file for the test players: XP a minute and where it comes from · `run.sh` a queue for the browser.
**One place for the numbers**: `SKX` (12zs) holds what the skills do; the effects and the texts both read it. Change it there and nothing else.

## 1. Skills (1 point each)

All 41 unlock by real mouse, cost 1 point, and their tooltips stay on the screen: with no profession, killer, wizard + miner, Completionist.

| what | says | does | fixed? |
|---|---|---|---|
| Quick trigger w1 | 50% faster | .48 s → .32 s between shots, 1st and 3rd person | |
| Lock-on w2 | homes in from twice as far off | target 1.1 m off the crosshair at 7 m: missed without, hit with; .6 m always, 1.9 m never | |
| Big splash w3 | half damage within 2 m | second target 1.3 m away gets .5 | |
| Pressure nozzle w4 / Cannonball w5 | 50% harder / twice the damage | 1.5 / 2, 1st and 3rd person | |
| Swim e1 | 50% faster under water | ×1.50 bare, with flippers, with racers, 1st and 3rd person, Atlantis | |
| Trail runner e2 | 25% faster | ×1.25, 1st and 3rd person | on walls it was only 15%: fixed |
| Springy e3 | 30% higher | ×1.30, single and double | |
| m1 gathering | twice as much | sticks, rocks, leaves ×2 | |
| m2 / c1 | half the stamina / comfort lasts twice as long | ×.5 / ×.5 | |
| c2 | food fills 25% more | ×1.25 | |
| x1 | XP for building doubled | ×2 | |
| x3 | machines earn 20% more | ×1.2 on all 21 machines | |
| x4 / x5 | hoverboard 30% faster / city 25% cheaper | 15.6 m/s (12) / ×.75 | |
| teleporter pads | 1,000 energy a trip | none: stays where he is; 1,500: goes, 500 left | |
| profession changed | | free points go, your own come back (killer, explorer, wizard + miner, Completionist, killer again) | |
| saved and loaded again | | skills, free points, health and running buffs as before | |
| all machines | ₵ and stone every so many seconds | exactly that, all 21 (60 rounds each) | |
| moon potion | jump 30% higher | 69% higher (the 30% was the speed, height goes with its square) | the number is now the height |

## 2. Achievements and quests

| what | says | does | fixed? |
|---|---|---|---|
| Gotta catch them all, Fly me to the moon | recruit every helper, land on a moon | can't be done: no such things yet | not listed or counted until they exist (`soon:1`) |
| That was (Outer) wild | every planet | needed Provisional Home, which explodes; the store wasn't in it | fixed |
| Say plankton! | every kind | all kinds in the list live in the sea | |
| The other 26 | | every condition can be met (counts compared with what exists: 12 chests, 17 machines, 141 notes, 12 potions, 6 creatures); each comes once (`achieve`) | |
| Quests under the map | | every one has an end that can be reached; the materials named in them are the recipes' | |

Read in the code, not played to the end one by one.

## 3. Potions, buffs, armour

| what | says | does | fixed? |
|---|---|---|---|
| all 50 or so timed buffs | seconds | end exactly then (measured, together); the same again starts the time anew, never adds up; different ones multiply | |
| swift, lead, adrenaline, dishes | speed | swift ×1.25, lead ×.75, adrenaline ×1.2 and no stamina used | |
| stone skin, brittle | half / half as much again | ×.5 / ×1.5 | |
| might, weak | twice / half | ×2 / ×.5 (water shot; weapons and guns read the same number) | texts said "swings and water shots" only |
| extra health | +50 | 150, 100 again after it | |
| healing potion / bandage | +60 at once / +45 | 60 / 45 in 10 s | the bandage on his arm went twice as fast: fixed |
| armour | +30 50 75 120 health | the same | |
| Lucky | chests twice as much | yes | chests of Mecharis were left out: fixed. The one-off reward for freeing Lumbra stays as it is |
| Mirror potion | hits bounce back | only Lumbra's own creatures | now on every planet (the nearest one gets a fifth back, at least 2) |
| Winter, Giant, Dragon breath | | left out numbers, or promised burning | texts say what they do; freezing is Lumbra only and says so |

## 4. XP: how long for somebody who only does one thing

`xpNeed(L)=100+50L+6L²`: level 5 = 1,080 XP, 10 = 4,860, 20 = 26,220, 30 = 75,980.
Before: a War Zone player made 105 to 127 a minute, the Maze 50, Bolon and Pip 15, a cook nothing, a farm of 30 beds 2 to 3; a yard full of machines over 100 without playing.

| only does | XP a minute | level 5 | 10 | 20 | 30 | how known |
|---|---|---|---|---|---|---|
| War Zone | 70 | 15 min | 1 h 10 | 6 h | 18 h | test player, 15 min |
| Maze | 66 | 16 min | 1 h 15 | 6½ h | 19 h | test player: 78 before the last cut, reckoned after it |
| Bolon, shifts | 60 | 18 min | 1 h 20 | 7 h | 21 h | test player, 20 min (35 in the first five, while he learns) |
| Pip, jobs | 53 | 20 min | 1½ h | 8 h | 24 h | test player: 43 with 18 a star, now 22 |
| cooks | 50 | 22 min | 1½ h | 9 h | 25 h | reckoned: a dish 24 to 57 XP, one or two a minute |
| digs in the mine | 50 to 60 | 20 min | 1½ h | 8 h | 23 h | reckoned: 14 a vein, 40 a motherlode, contracts |
| chops, drills | 60 | 18 min | 1 h 20 | 7 h | 21 h | reckoned: 3 a blow, 8 a vein |
| builds | 45 to 60 | 21 min | 1½ h | 8 h | 24 h | reckoned: 3 a thing |
| contracts on Mecharis, Inkwell, store, Atlantis, Lumbra | 45 and what comes with it | 22 min | 1 h 45 | 9 h | 26 h | by the clock, at every rank |
| farms, machines | 45 at most (from 23 beds or machines on) | 25 min + growing up | 1 h 50 | 9½ h | 28 h | measured: 5 earn 11, 15 earn 35, 40 and 150 earn 45 |

Slowest to fastest 1.55. Rules: what earns by itself `XPS` (12v), contracts `PW.xp`/`XPW` (12zw), dishes `xpDish` (12v8). Beating the Spartan Champion or the Red Monster again gives a third of the first time.

## 5. The crafting panel's numbers

| what | says | does | fixed? |
|---|---|---|---|
| 23 weapons | damage, blows a second, held, jumping | all within 5% (knuckles 4.4 a second instead of 5 when you click like mad; nunchucks held: 8.2 with both ends hitting, 4 on one target) | |
| axe, pickaxe | 2dps | 2 | |
| guns | damage, shots a second, rounds, reload | shots within 3%; the reload time is until you can fire again, the rounds are in a bit earlier | |
| potions, dishes, armour | | read from the buffs themselves | |

## 6. Achievements, quests, dishes, looks (second round)

| what | result | fixed? |
|---|---|---|
| 29 achievements | each earned once in the players' version, one pop-up each; a script set the stage, the last step was the real one where it could be (see "Not checked") | "Under the sea": the Acropolis (31 m down) counts now, it wanted 34 m |
| quests under the map | wood, eat, 5 crystals, rocket to 10 done and ticked; Champion and Red Monster ticked by calling what their defeat calls | |
| goals and contracts | every counter they read is counted somewhere (`counters.py`, dynamic names looked up by hand) | |
| 28 dishes | cooked and eaten: food, comfort, buff as their rows say; one cooking gives 4 plates | |
| tool looks | 48 (axe, pickaxe, hammer, hoe, spear, hoverboard): closed before the landing, open after, a model each | |
| Warp cruise, World scout | flight 7.25 s instead of 15; one more world | |
| Factory skills | belt tests: the 23 that had finished all right, 0 wrong | |

Tools: `ach.js` (`ACHV('id')`), `quests.js`, `dishes.js`, `looks.js`, `counters.py`, `money.js`.

## Not checked

- Achievements whose last step was a call, not a key or click: atlmega, atxall, atxbook, bolfiesta, magfree, magfoes, magbrew (button clicked by script).
- Bolon's zoo and park trial shifts: the bot can't feed the animals, licences were taken at the hotel and the shop.
- Quests axe (the crafting film needs a real frame clock), drill, home, lot, house, farm, lv3, alien, world, store; the planets' own goals were not played.
- Tool looks: models built, not looked at in the hand.
- Penguin pool and the other businesses beyond their income. How far a throw or a shot really reaches.
- XP marked "reckoned" comes from how long a piece of work takes, not from a test player; test players only played the first ranks.
- MONEY: only begun, no numbers yet (tools/lead/open/items-decor.md).
