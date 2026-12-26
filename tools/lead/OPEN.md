# What is still open (one list for the whole game)

The user's rule since 25 December: few helpers at a time (about three), each one finishes its task and reports what is missing before the next one starts. Half-done things come first, new things last.
Details of every line: `tools/lead/open/<branch>.md` on that branch (what is written, what is missing, how to check it). Sessions that are not named under "Running now" are asleep and stay asleep.
When a line is done: take it out here, and out of the branch's own file.


## The user's order (26 Dec, 01:55 UTC): only these, most important first; everything else is ON HOLD until the user says so
1. Customize menu in front of the inventory: real click check · 2. Sparta cinematic: last shot like the video · 3. Belts, parts, tools and house things made of parts: last checks
4. Arms in his own colour (done, online) · 5. A roof limits a thing's height only where the roof really is · 6. Corals and more plants in the home planet's lakes · 7. Flying fish without a mouth
8. Hold a fish in the hand (animation), fish in inventory or storage, one a slot · 9. Chicken statue (done, online) · 10. Chairs at tables: last checks (mouse, first person, diner guests)
11. The player's diner: last checks · 12. Mining: exams, pay at the top ranks · 13. Mecharis · 14. The Maze · 15. Red Monster: last details · 16. Speed and memory · 17. Newcomer play-throughs
18. Last check of everything, then copy to `main` (the user said yes on 26 Dec: no need to ask)
Added on 26 Dec: pulling walls, lots and lowered tiles bigger or smaller (done, 12wa7); no explosion warning in Creative (done); 5 done (12wa8).
Newest wishes (26 Dec, user's words), before the numbered list goes on:
- "when the map is open with M, pressing left click, right click, tab, M or esc should close it" (06b).
- Maze: "the boss wall shouldnt be touching any other walls … open path"; "one corridor is fine. enemies can be there. the maze should open onto it from many sides"; "too many dead ends … not enough chest rooms" (13h mzCarve, 13h9b).
- "add a feature, that before going to sparta or the maze, you edit your class. here you can choose which weapons you are gonna have. You won't have an inventory here. Instead you choose 3 weapons or melee weapons which you can swap around with mouse wheel or 1 2 3, and then you can also choose grenades, potions or healing items which you choose by pressing the mouse wheel and a item wheel appears, for you to choose the item you want. You can edit the controls in a different section in controls specifically for weapon classes. You have to have the weapons in a weapon room storage in your main world for you to be able to choose these. The weapon room is free and unlocked as the first passive skill point in the killer category."
- "Space looks beautiful in the main menu. Make it look like that in game too when its night or when you are traveling in space"
- "the outside texture of the rocket needs a better texture and a lot more detail. Like the body of it"
On hold: Bolon careers, War Zone, Atlantis, Inkwell, Corner Store city, Pip, melee weapons and firearms, Beetle, paintings and restyled items, Lumbra.

## Now (25 Dec, 23:15 UTC): artifact 1798240422-80a1 holds the economy, computers, robots at home, tools and house things made of parts
Not checked yet, first in line:
- Economy: not measured yet: the Maze at high ranks, Lumbra after its story, the city, a whole business over hours (tools/economy/PLAN.md). Older saves than d6bd462 and a Creative save.
- Parts as payment: blueprint ok (structure.py blueparts); left: Creative. Robots: big machines ok; copying a lot can't copy one (nothing about them is in the thing); left: a real flight home. Friends don't see a car's add-ons. Tools: sounds, real mouse, avatars; both drill upgrades give 36 %. (Elevator and reactor: ok in bm.py; the elevator was BAD only while its model was still being made. bm.py needs parts in the bag.)
- Belts: all.sh right everywhere (25 Dec), turned belts in blueprints too (t29); compact panel right (26 Dec).

## Running now
(26 Dec, 02:40 UTC; the user asked for five agents, one session each, branch claude/items-<name>, report in tools/lead/open/<name>.md)
- weaponclass session_019CYbhQiSSG6AsPdw1Wdezf · space session_019CYbhQtRDYmnkDvkDYayb5 · rockethull session_019CYbhSonif5pS6RzA3QnjW · fish session_019CYbhQRdeitMUfKg1w7MmG · diner (and chairs) session_019CYbhQMQA2JoArK9Y86Mik

- **The user's newest wish, top of the list (25 Dec, 15:13 UTC): belts, fabricators, advanced parts** (lead). Word for word:
  "I want conveyor belts to be more polished. it will be one of the most important features in the game. Make sure conveyor belts can connect like in satisfactory, change the angle at which they turn,, etc. make the fabricators bigger, to take up more space, and make them a little more realistic, with pistons that have animations to make it seem more real and detailed.
  Add parts that have to be combined to make more advanced items, and those advanced items can be used to make a lot of different things. Like a metal plate can go on cars, hoverboards, armour, shields, etc. then a chip can be used for hoverboards, computers, high rocket levels, etc. these advance materials have to require a lot of resources. like 500 metal ore. and the metal ore has to be smelted, then you can create a metal plate with metal ore and screws, for example. add a lot of different recipes for these advanced materials and a lot of different implementations for objects and tools, etc."
  Plan and state: `tools/belts/PLAN.md`.

## 1. Half done: started, not finished

| what | branch | what is missing |
|---|---|---|
| Price of guns after the new iron table; ammunition | items-magic | first pistol about an hour, best guns 6 hours and more; time to earn the rounds |
| The city by real mouse, ranks 2 to 4 | items-city | read through: every wish can be met (3 or more things exist in each style asked, bed+shower+stove fit 6 tiles); only the clicking by hand is missing |
| Inkwell's cab: five stars by hand | world-inkwell-cases | why it bumps so often; sitting down before the car's model is there |
| War Zone: a run to rank 10 | items-sparta-maze | stopped at rank 8 |
| How long the rare weapons take to get | world-mining-deep | tools/weapons/rare.js |
| Atlantis: frame times | world-atlantis | a clean run with nothing beside it |
| A second visit to the online game | weapons-blades | whether the browser may keep the files there; title in 15 s |

## 2. Faults somebody has seen

- A hedge on a strip one tile wide sticks through the fence.
- fiddler: the left hand jumps 11 cm while drawing. The rose bush's far shape is paler than the near one.
- Eating twenty different dishes gives twenty buffs at once; nobody decided whether that's wanted.
- Red Monster: one slap in 92 not quite flat.

## 3. Wishes of mine, not started (only when 1 and 2 are done)

- Wardrobe that opens Customize; record player, radio and music box (items-kitchen2).
- Car: mirrors show what's behind, wiped area and speedometers agree (items-roofs).
- The diner's name and sign, guests from every planet, phone orders (items-tools).
- War Zone football and duels without weapons in hand (items-sparta-maze).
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
