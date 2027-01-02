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

## Zoo, skill k5 (31 Dec): the eight enclosures, seven things for visitors and keepers and the feeding show are in, this is still missing
- Vet's corner, shaded bench. Each 4 styles; what they sell comes out of the ticket's price (`V.xs`).
- A second row of colours for the enclosures (fence and house); now only the coats, and who lives there (lions, petting pen).
- Small things seen: the ball toys have gaps between their stripes, the crown of the baobab is thin, the edge of the striped arch, one corner of the elephants' palace, the gate roofs of the red pandas' grove and pagoda are plain, the ship's monkey may sit beside the crow's nest. Not looked at: being hit (`ZOX.hurt`). By hand (30 Dec): all six placed, turned, copied, stored, sold (bm.py), every animal fed (ZH.all).

## Lights (31 Dec): LED lamps and strip lights are in (notes/items.md), this could still come
- Strips and light shapes on curved walls (nothing at all hangs there yet; idea: bend the strip along the curve, `w.cv`), "Round the room" with one click.
- Seen, left as it is: a right click on the bare floor inside a light ring switches the ring.

## Running now
2 January, 14:05 UTC: online (1798898561-c372) and in main (a9fe874): nature steps aside for what is built, basketball (straight head, both hands, every key, 13 dunks, replays), planets on their own orbits, the house menu shows types and styles, the alien asks for nothing, a detailed moon (02m), the Orbit Stopper, Tab menu and friends window in the Esc menu's look (13zy-tabmenu). Nobody is at work. The artifact is at 63.30 of 64 MiB. Waiting for the user's choice: end goal (#146) or trips to the other planets together. Friends' trips and the new menus were never tried with real people.
1 January, 21:15 UTC: online (1798837960-b87f) and in main (a639f9a): everything of household.md, the last being pool, table tennis and darts. Nobody is at work. The artifact is at 62.97 of 64 MiB: before anything with new models, sounds or pictures goes in, make room. Waiting for the user's choice: the giant portal ring, or trips to other planets together.
1 January, 18:45 UTC: online (1798829047-12dd) and in main: speakers, bench press, pull-up bar, and **building with handles** (13zy-grip-*: roofs, stairs, walls, whole rooms). Walls still stand on the 2 m squares; finer steps (an offset on the wall: wallP, wallLocal, the perpendicular walls, floors, rooms' light, lotFits, pulling) only if the user wants them.
1 January, 17:45 UTC: **household things and basketball** (the user's wish; plan and his words: tools/lead/open/household.md). Two helper sessions: basketball (branch claude/items-basketball, session_019CYbhRvv3zGVZ28rMrcHLV), home things (claude/items-homethings, session_019CYbhTYrK3iCpH9vfum4dK). The lead does part 4 (13zy-dev-*): smoke alarm and camera are left. Part 2 (pool, table tennis, darts: 13zy-game-*) comes after one of them is done. Then: merge, all checks, online and main.
1 January, 15:56 UTC. Online (1798818939-55a2) and in main (a95b6c1): everything up to there; playing with friends is complete: visits, building together, the War Zone, the Maze, the Depths and the Red Monster together, friends on the map.
Nobody is working on anything. Not together yet when friends fly out: the arena and chance encounters of the War Zone (13f9g), bounties, recruits, smoke, the weekly order (each player's own); friends on the inventory's own map. Never tried: the public meeting points and two real homes (the first evening with a friend is the test), four or more in the War Zone, a passenger in the host's car, the taxi.

Done and merged: the direct line (13zy-co-0line), the planet at a friend's and the visit (-1core to -3visit; the host's window may be covered: -2zhide), seeing each other (-4people), the screens with "Copy report" (-7screen), the script folder (`script/`, tools/script), 24 new dishes (13zx-food2-*), power lines (13zx-pline-*), the restaurant's menu card (13zx-biz-rest-8-menu*).

Discord has its number (1 January); not yet seen on a real Discord.

Waiting for the user: which end goal the game gets (nothing is built until they pick); a ten-minute test with one friend (if it doesn't connect: "Copy report" on both sides; about one pair of homes in four or five needs a relay).
Left over from the finished helpers: hotel, restaurant, zoo (sections here), clothes (notes/clothes.md: small flaws), newcomers (tools/lead/open/newcomer1.md, newcomer2.md: what they saw and left).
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

- **The skill Restaurant (k3), 30 December** (13zx-biz-rest-0 to -7): 16 things work, the Stage with its musician and the bookings with the host's stand too. Not made: a chef's table. The owner himself can't cook at the pizza oven and the griddle, only his cooks do (the cooking films are drawn for the old oven). The cook puts things into the pizza oven with his hands, no peel. A booking is never saved: after loading the game the book is empty. Not looked at: a restaurant on several storeys or in the open with the other 15 things (the Stage was tried in both), what the closed game earns with a pizza oven only, the six dishes and children's places in each of the other styles in use, sounds by ear.

## 2. Faults somebody has seen

- The skill Hotel (30 Dec, wk-biz-hotel, 13zx-biz-hotel-*; tools/biz/hotel-things.js): everything was looked at in use (30 Dec); of every thing only the first style was tried by guests; the search in the build menu with the new things.
  Not tested: a real save from before this version (new optional fields only: `prog`, `day.ht`, `day.ln` of the hotel), upstairs, on other planets, on a lot in the city, with friends. By hand only bar, shoe shine and concierge (massage and barber not), and not the player's own right click on the free things.
  Heavy (meshes, the worst style of each): treadmill 68, minibar 41, sauna 38, laundry 33, bar 'tiki' 45,400 triangles: all sixteen in one picture add about 185 draws. The back of the bar's style 'club' is plain.

- Food buffs (the user decides): all 15 dishes with a buff work at the same time, each lasts 4 to 15 minutes, a full stomach doesn't stop him, and what is alike multiplies.
  Strongest three (eaten and read in the game, 31 Dec): Carrot cake + Churros with chocolate + Seco de pavo = damage x2.37, speed x1.2, health 140 instead of 100, enemies see him 40% less far, about 4 minutes. For running: Banana split + Sushi + Churros = speed x1.87, damage x1.3.
  All 15: damage x2.96, speed x2.31, health 265, 19% less damage taken, enemy sight -82%, loot x1.3. Suggestion: two food buffs at a time, the newest replaces the oldest.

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
