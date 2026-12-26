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
- Parts as payment in Creative. A robot's real flight home. Friends don't see a car's add-ons. Tools: friends' avatars; hook on a gable roof. Looked at on 26 Dec: shields (guard, four of them), three suits, hoverboard with all upgrades (speed, three jumps, glide, first person), desk's hold switch, chainsaw on garden trees, class screen, its Controls section, skill tree.
- `tools/worlds/boards.js`: BOARDS(1) tries every contract of every planet at every rank (52,720 orders, no fault).

## Running now
Helpers: wip-biz (Store, Hotel, Zoo, Theme park as labels on lots), wip-war (generals' times, trophies, football), wip-bolon2 (careers hour by hour, special shifts). Next: Inkwell on foot (wip-cab's list in open/world-inkwell-cases.md), Atlantis, city, Pip.
Done 26 Dec: restaurant upstairs, guests of the planets, phone orders; Inkwell's cab; gun prices and rounds; bridges by parts, slide, drift boost, dark rooms, car camera.

- **Done and online (25 Dec, 15:13 UTC): belts, fabricators, advanced parts** (lead). Word for word:
  "I want conveyor belts to be more polished. it will be one of the most important features in the game. Make sure conveyor belts can connect like in satisfactory, change the angle at which they turn,, etc. make the fabricators bigger, to take up more space, and make them a little more realistic, with pistons that have animations to make it seem more real and detailed.
  Add parts that have to be combined to make more advanced items, and those advanced items can be used to make a lot of different things. Like a metal plate can go on cars, hoverboards, armour, shields, etc. then a chip can be used for hoverboards, computers, high rocket levels, etc. these advance materials have to require a lot of resources. like 500 metal ore. and the metal ore has to be smelted, then you can create a metal plate with metal ore and screws, for example. add a lot of different recipes for these advanced materials and a lot of different implementations for objects and tools, etc."
  Plan and state: `tools/belts/PLAN.md`.

## 1. Half done: started, not finished

| what | branch | what is missing |
|---|---|---|
| The city by real mouse, ranks 2 to 4 | items-city | read through: every wish can be met (3 or more things exist in each style asked, bed+shower+stove fit 6 tiles); only the clicking by hand is missing |
| Inkwell's cab: a "gently" fare to five stars | world-inkwell-cases | 4 and 2 stars at best; the rest gets 5 (tools/worlds/noir-you/cabman.js) |
| How long the rare weapons take in the Maze | wip-guns | War Zone measured (tools/weapons/README.md). The Maze's stand-in player gets stuck with a sword (nothing drawn: tools/guns/nodraw.js was on): lever at depth 5, then 36 minutes before a hall that "doesn't start" (depth 2, 1.9 m from the spot); player's fault or the game's not known |
| Atlantis: frame times | world-atlantis | a clean run with nothing beside it |
| A second visit to the online game | weapons-blades | whether the browser may keep the files there; title in 15 s |

## 2. Faults somebody has seen

- Eating twenty different dishes gives twenty buffs at once; nobody decided whether that's wanted.

## 3. Wishes of mine, not started (only when 1 and 2 are done)

- Wardrobe that opens Customize; record player, radio and music box (items-kitchen2).
- Car: mirrors show what's behind, wiped area and speedometers agree (items-roofs).
- The diner's name and sign, guests from every planet, phone orders (items-tools).
- Quests "Spend a skill point" and "Cook a meal" (items-bath).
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
