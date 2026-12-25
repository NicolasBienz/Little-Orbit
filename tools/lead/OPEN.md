# What is still open (one list for the whole game)

The user's rule since 25 December: few helpers at a time (about three), each one finishes its task and reports what is missing before the next one starts. Half-done things come first, new things last.
Details of every line: `tools/lead/open/<branch>.md` on that branch (what is written, what is missing, how to check it). Sessions that are not named under "Running now" are asleep and stay asleep.
When a line is done: take it out here, and out of the branch's own file.


## Now (25 Dec, 23:15 UTC): artifact 1798240422-80a1 holds the economy, computers, robots at home, tools and house things made of parts
Not checked yet, first in line:
- Economy: Maze, War Zone, Atlantis, Lumbra, Inkwell, the city and a whole business over hours not measured; Pip rank 8 not measured again after the cut (reckoned 820, goal 600); mine at ranks 9 and 10; crafting menu and price label under the build belt by eye; small window; older saves than d6bd462 and a Creative save.
- Computers: checked by mouse in all styles and views (25 Dec). Left: the desk's hold switch and planner with a running factory, small window.
- Parts as payment: blueprint paste, doors, Creative. Robots: flight home, copying a lot, big machines. Tools: sounds, real mouse, avatars; both drill upgrades give 36 %. (Elevator and reactor: ok in bm.py; the elevator was BAD only while its model was still being made. bm.py needs parts in the bag.)
- Belts: t25, t28 corrected but not run again; compact panel; blueprint paste of a turned belt.

## Running now

- **The user's newest wish, top of the list (25 Dec, 15:13 UTC): belts, fabricators, advanced parts** (lead). Word for word:
  "I want conveyor belts to be more polished. it will be one of the most important features in the game. Make sure conveyor belts can connect like in satisfactory, change the angle at which they turn,, etc. make the fabricators bigger, to take up more space, and make them a little more realistic, with pistons that have animations to make it seem more real and detailed.
  Add parts that have to be combined to make more advanced items, and those advanced items can be used to make a lot of different things. Like a metal plate can go on cars, hoverboards, armour, shields, etc. then a chip can be used for hoverboards, computers, high rocket levels, etc. these advance materials have to require a lot of resources. like 500 metal ore. and the metal ore has to be smelted, then you can create a metal plate with metal ore and screws, for example. add a lot of different recipes for these advanced materials and a lot of different implementations for objects and tools, etc."
  Plan and state: `tools/belts/PLAN.md`.
- Mini bosses of the Maze: how strong they are (items-creatures).
- Three rivals, real mirrors, wipers and speedometers of the car (items-roofs).

## 1. Half done: started, not finished

| what | branch | what is missing |
|---|---|---|
| Mini bosses of the Maze, how strong they are | items-creatures (WIP commits) | chef to about 197 health; 6 fights each with the mace for chef, One-Two, Longarms, Mother Lump, 4 each with a pistol (`hide` is untested); how early their blows are seen; gate |
| Three rivals to race against on your own track | items-roofs (WIP) | they drive through each other, how fast they are, winning and the prize, real keys, first person, saving |
| Robots who come home with you, their charging place | items-business (WIP) | asking one along, night and dusk, buying the place by mouse, save and reload, Creative, the 10 % limit on what they earn |
| Money for every way of playing | lead | measured: Pip, Bolon, mine (tools/economy/PLAN.md). Not yet: Maze, War Zone, Atlantis, Lumbra, Inkwell, city, a business over hours; grades for farm ingredients not built |
| Price of guns after the new iron table; ammunition | items-magic | first pistol about an hour, best guns 6 hours and more; time to earn the rounds |
| Bolon: last level of the restaurant too long | world-mining-camp (WIP) | an exam shortens it: untested; exams after the last change; three pictures |
| Bolon: 7 special shifts of zoo and park | items-farm | their money and time are guesses, a test player has to run each |
| Mecharis: ranks 5 to 10 with the new rules | items-machines | not measured, 9 and 10 never reached by the test player |
| The city by real mouse, ranks 2 to 4 | items-city | "The smallest house" and "round" not finished by hand |
| Inkwell's cab: five stars by hand | world-inkwell-cases | why it bumps so often; sitting down before the car's model is there |
| War Zone: a run to rank 10 | items-sparta-maze | stopped at rank 8 |
| How long the rare weapons take to get | world-mining-deep | tools/weapons/rare.js |
| Atlantis: frame times | world-atlantis | a clean run with nothing beside it |
| A second visit to the online game | weapons-blades | whether the browser may keep the files there; title in 15 s |

## 2. Faults somebody has seen

- A hedge on a strip one tile wide sticks through the fence.
- Ammunition: snipers find more than they fire.
- Mecharis: orders pay far more than the market with two or three cheap goods.
- The mine: rank 7 pays half of what ranks 6 and 8 pay, the top 590 a minute (goal 1,000).
- fiddler: the left hand jumps 11 cm while drawing. The rose bush's far shape is paler than the near one.
- Eating twenty different dishes gives twenty buffs at once; nobody decided whether that's wanted.
- A big home seen from above: 5,500 draws (each plant a pot and a plant of its own).
- Red Monster: one slap in 92 not quite flat; whether the two biggest hands can be dodged is not checked.

## 3. Wishes of mine, not started (only when 1 and 2 are done)

- Wardrobe that opens Customize; record player, radio and music box (items-kitchen2).
- Car: mirrors show what's behind, wiped area and speedometers agree (items-roofs).
- The diner's name and sign, guests from every planet, phone orders (items-tools).
- War Zone football and duels without weapons in hand (items-sparta-maze).
- Quests "Spend a skill point" and "Cook a meal" (items-bath).
- Bolon's hotel and store careers hour by hour; the rest of the mine by hand; a long play as a completionist.
- tools/lead/bots.sh: the lines for Atlantis, the store, the mine and Pip.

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
