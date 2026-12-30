# What is still open (one list for the whole game)

The user's rule since 25 December: few helpers at a time (about three), each one finishes its task and reports what is missing before the next one starts. Half-done things come first, new things last.
Details of every line: `tools/lead/open/<branch>.md` on that branch (what is written, what is missing, how to check it). Sessions that are not named under "Running now" are asleep and stay asleep.
When a line is done: take it out here, and out of the branch's own file.


## The user's order (26 Dec, 01:55 UTC): only these; everything else is ON HOLD until the user says so
Done and online: Customize, Sparta film, belts and parts, arms' colour, roof limits, lake plants, flying fish, fish in hand, chicken, chairs at tables, the diner, mining, Mecharis, the Maze, Red Monster, pulling walls and lots, weapon classes and weapon room, space in game, rocket hull, market prices x10 (`SHP_X`).
Last: speed and memory (tour of 11 planets: no leak, 81 to 201 MB heap with every planet kept, flights 1.5 to 14 ms a frame), newcomer play-throughs, last check, copy to `main` (the user said yes on 26 Dec: no need to ask).
26 Dec, 19:12 UTC: the user took everything off hold: restaurant first, then all the rest (War Zone, Inkwell, weapons, then Bolon, Atlantis, city, Pip, Beetle, paintings, Lumbra; new planets last).

## Small things nobody has looked at yet (parts, tools, robots)
- Economy: the Maze at high ranks, Lumbra after its story, the city, a whole business over hours (tools/economy/PLAN.md); saves older than d6bd462.
- No friend's car is drawn anywhere yet; what one would need (pose, look, add-ons: `carUnpack`, `carDress`) is there. Looked at on 27 Dec: parts in Creative (free), a robot's real flight home, friends' avatars with drill, hook, saw and scanner, the hook at gable roofs. Looked at on 26 Dec: shields (guard, four of them), three suits, hoverboard with all upgrades (speed, three jumps, glide, first person), desk's hold switch, chainsaw on garden trees, class screen, its Controls section, skill tree.
- `tools/worlds/boards.js`: BOARDS(1) tries every contract of every planet at every rank (52,720 orders, no fault).

## Zoo, skill k5 (30 Dec, branch wk-biz-zoo): the eight enclosures are in, this is still missing
- Things for visitors and keepers, none is begun (hooks are ready: `BZV.zooStop`, `V.quick`, `V.slow`, `V.grow`; notes/home-food-farm.md): feed dispenser, keeper's hut with buckets, viewing platform, info board, souvenir stand, photo wall, vet's corner, ice-cream cart (into `W.bar`), shaded bench. Each 4 styles; the extra sales come out of the ticket's price.
- Abilities in the zoo's panel, not begun: a feeding show at a fixed hour, naming an animal. (Young animals work.)
- A second row of colours for the enclosures (fence and house); now only the coats, and who lives there (lions, petting pen).
- Looked at too little: the young ones close up, the sea lions' leap through the hoop, red pandas on the rope bridge, the lions' mane while eating, a red panda's twig (not seen). Measured: all eight in view are 41 draws and 178,000 triangles more, their animals 0.4 ms a frame; placing one works in slices, on the loaded test machine single slices of 25 to 120 ms (to be measured again on a quiet one).
- The animals' rule (hitbox, eating, 8 habits, reactions) for these nine kinds: hitboxes, eating, habits are there; missing: they don't come to his hand (right click with food), shy or curious towards him, rain and thunder, playing with each other.

## Running now
30 December, 02:15 UTC. Online and in main: everything up to 8e17eb9 (animals of the zoo, farm and sea, full big planets, hotel, restaurant and zoo skills, no freezes at landing and crafting, sounds, minimap, mailbox, bag, slow seasons, Discord and window choice in the app).
Cloud helpers (own machines, branch claude/items-NAME, briefs in tools/lead/briefs): clothes-base; cl-tops, cl-coats, cl-bottoms, cl-shoes, cl-outfits, cl-extras (start from clothes-base); classarmor; an-small; sorter. Merged and not yet online: berries.
Waiting for the user: the Discord application ID (`DISCORD_ID` in 13zy-app-discord is empty, then it is an ordinary update of the game); which end goal the game gets (nothing is built until he picks).
Left over from the finished helpers: hotel, restaurant (sections below) and zoo; the nine new kinds in the zoo skill don't come to his hand yet, aren't shy or curious, don't mind rain and don't play with each other (13zx-biz-zoo-*; the way is in 13zy-zoo-live).
Left over from the evening of 28 December: the Red Monster on Hard was never beaten by a test player (5 of 8 eyes at best; the user's x3 enemies and x4 damage kill him: the user decides); 1 drop of 800 fell through a hand; the Automator's first plate with one drill takes 10 minutes, and nobody checked that a real newcomer can pay for each step in time.
Forbidden Forest and Intergalactic Trading Facilities are deleted (the user, 27 December): Lumbra is the wizard planet, the Corner Store city the trading one. No new planet unless the user asks.
Done 26 Dec: restaurant upstairs, guests of the planets, phone orders; Inkwell's cab; gun prices and rounds; bridges by parts, slide, drift boost, dark rooms, car camera.

- **Done and online (25 Dec, 15:13 UTC): belts, fabricators, advanced parts** (lead). Word for word:
  "I want conveyor belts to be more polished. it will be one of the most important features in the game. Make sure conveyor belts can connect like in satisfactory, change the angle at which they turn,, etc. make the fabricators bigger, to take up more space, and make them a little more realistic, with pistons that have animations to make it seem more real and detailed.
  Add parts that have to be combined to make more advanced items, and those advanced items can be used to make a lot of different things. Like a metal plate can go on cars, hoverboards, armour, shields, etc. then a chip can be used for hoverboards, computers, high rocket levels, etc. these advance materials have to require a lot of resources. like 500 metal ore. and the metal ore has to be smelted, then you can create a metal plate with metal ore and screws, for example. add a lot of different recipes for these advanced materials and a lot of different implementations for objects and tools, etc."
  Plan and state: `tools/belts/PLAN.md`.

## 1. Half done: started, not finished

| what | branch | what is missing |
|---|---|---|
| A second visit to the online game | weapons-blades | whether the browser may keep the files there; title in 15 s |

- **The skill Restaurant (k3), 30 December** (13zx-biz-rest-0 to -5): 15 things work. Not made: the three abilities it was meant to have (table reservations with the host's stand, a chef's table, live music) and with them the Stage, whose four styles are drawn (13zx-biz-rest-3, `rqstage`; not in `RXB.L`, so nobody can buy it: it would do nothing). The owner himself can't cook at the pizza oven and the griddle, only his cooks do (the cooking films are drawn for the old oven). The cook puts things into the pizza oven with his hands, no peel. Not looked at: the things in the house picture and the workbench menu (they come from `BROOMS.manage` by themselves), a restaurant on several storeys or in the open with them, what the closed game earns with a pizza oven only, the six dishes and children's places in each of the other styles in use, sounds by ear.

## 2. Faults somebody has seen

- The skill Hotel (30 Dec, wk-biz-hotel, 13zx-biz-hotel-*; tools/biz/hotel-things.js): not looked at in pictures while in use: concierge, coffee, minibar, lounger, laundry, the trolley being pushed, exercise and dance; of every thing only the first style was tried by guests; the pictures in the build menu (all of them, old things too, stayed empty in the test browser: look in the real game), the search there and the other two build menus with the new things.
  Not tested: a real save from before this version (new optional fields only: `prog`, `day.ht`, `day.ln` of the hotel), upstairs, on other planets, on a lot in the city, with friends. By hand only bar, shoe shine and concierge (massage and barber not), and not the player's own right click on the free things.
  Heavy (meshes, the worst style of each): treadmill 68, minibar 41, sauna 38, laundry 33, bar 'tiki' 45,400 triangles: all sixteen in one picture add about 185 draws. The back of the bar's style 'club' is plain. A masseur was not to be seen in the one film of the massage (one bellhop, busy): look again.

- Eating twenty different dishes gives twenty buffs at once; nobody decided whether that's wanted.

## Sounds: for later (no good free recording found; the user, 29 December: "put it on a list and leave it for later")

Every chime and beep of the game is a recording now (322 of them, tables in 10c-cues, 10d-cues-*, and /*cues*/ in single files). What is still missing or made by the game itself:
- Not found: a real old car klaxon, a real heartbeat, one recording of a whole tree falling, a slide whistle, a roadrunner's and an ostrich's voice, a stone slab dragged over stone (the Maze boss's doors and gaps), a hard slap of a big hand, a second voice for Bolon's people.
- Silent moments that would like a sound: the silver lid and the trays of room service (13n5fb3b, 13n6d), the scrubbing brush in the mine's bath.
- Still made by the game (running sounds that follow a speed or a place, not chimes): rocket engine and its start (12z-rocket-sound), the ostrich's steps, hoverboard, shower water, fridge hum (12v5), the telephone's tones, the radio's hiss between stations, a noise layer under the recordings in the Red Monster fight (13i, 13i6, 13i9, 13l2).
- Refused by this network: freesound.org, commons.wikimedia.org (both have many of these).

## 3. Wishes of mine, not started (only when 1 and 2 are done)

- Bolon's hotel and store careers hour by hour; the rest of the mine by hand; a long play as a completionist.

## 4. Lumbra: for later

The user on 25 December: "details on lumbra can be left for later, finish any important features and stop working on lumbra". So nobody works on Lumbra until they ask for it.

- The wizard's career by a test player: ranks 4 to 10, rifts, little stars, dream doors, lessons, duels, star points, potions (seen up to rank 3; tools/worlds/magic/person2.js).
- The last film's sunrise looks pale in test pictures. The Snuffer's new shadow, the new Observatory shot and Lila's place while climbing have not been looked at.
- The same 19 s film plays for each of the four towers (it can be skipped).
- Low and Medium; the lantern night on Low and in Creative; the bot line in tools/lead/bots.sh.
- An idea: land on the sleeping moon with Farolito.

## Done since the stop

- 25 December 14:36: lighter crowds and gardens, achievements with milestones, goods for Mecharis' ranks, Atlantis' contracts with a "where", the Crossroads flag keeps its progress (tested: part of the flag stays 4 minutes, not longer): gate OK.
- 14:52: right click with a weapon in hand uses what you face (Mungo, doors, chests), a crafting film cut short still gives the thing, boxer's guard, calm after waking by the Red Monster's door, no needs messages in a boss fight: gate OK, online.
- `sh tools/belts/reload.sh`: 8 right, 0 wrong, twice (Mecharis had seen one wrong).
- The project notes are split: CLAUDE.md is short, everything else in notes/.
- 25 December 15:13: the diner's first hour by hand (bed to first paid guests), as many guests as chairs and food, chairs turn to the table: merged. Not checked: the 58 minutes to five stars after it.
- 25 December, Lumbra's night of lanterns finished: starts at a real sunset, the old night comes back for it, clouds make room, six pictures glow, your own lantern by real mouse, 0.2 ms a frame. Fountains on the build belt show real water.
- 25 December, what animals and businesses earn: a hen lays every 5 minutes (was 45 s), everything has paid for itself after 30 to 70 minutes; with the game closed animals and crops go on for 8 hours, machines and shops for 1; card "While you were away". Tried by closing and opening the page: paid once.
- 27 December: wardrobe, record player, radio, music box; the clothes rack as a store's shelf; machines keep their colours in snow; elevator panel with 4 storeys, reactor's right click, wall television and gun rack in a real room looked at; the Champion's loot and the Depths' hatch room survive a reload; Inkwell's chapters 1 to 7 and the three endings played in a row (no fault), a case goes on after a reload; first hour of Killer, Manager and Automator measured (tools/playstyles/REPORT.md).
