# The Maze: plan

**What was there**: a planet of corridors, new on every visit, dark until walked; 116 purple monsters, 14 chests, 5 monoliths, halls with landmarks, the Red Monster's hall, the Heart (a chest on the far side).
**What was missing**: a first thing to do, any growth, any decision, any reason to come back; nowhere to sleep, eat or wash; nothing that lives beside the monsters.

**The loop**: *the Depths*. In the camp at the landing stands the Hatch. Under it lies one floor after another, each a compact maze of its own (7x7 cells at first, 13x13 at the end), made from a seed.
Every floor: find the way to the hatch room (often a key, a lever, a guard), pick up what you find into the **bag**, choose one of three **relics**, then decide: *home with the bag* or *deeper*. Faint = the bag is lost, nothing you own.
Three floors a part: Mossy Ruins 1-3, Flooded Halls 4-6, Bones & Vines 7-9, Clockwork 10-12, Crystal Deep 13-15, then the Endless (parts mixed, twists). The third floor of a part has its guardian.
A run is kept at each hatch, so closing the game costs one floor at most.

- 13h4 runs: floors from a seed, walls/ceiling/light a part, bag, HUD, hatch, keeping a run. The Depths use the same grid, walls (13zx-maze) and monster body as the surface; they lie in the middle of one face of the cube grid, where the surface keeps no landmarks.
- 13h5 rooms: keys, doors, levers, spikes, rolling stones, pendulums, jets, cracked walls, riddles, shrines, merchant, explorers, ambush halls, mimics' chests.
- 13h6 relics: about 36, they stack.
- 13h7 monsters: runts, shield bearer, spitter, lantern bearer, mimic, thief, five guardians; noise and light.
- 13h8 camp: tents, fire, map table, quartermaster, storyteller, bed, pot, tub; the explorers you led out live there afterwards.
- 13h9 career: Maze Runner, 10 ranks, contracts, workshop, shop, collection, goals, the mural in 12 pieces (the last one behind the Red Monster), Endless record.

**Money**: a floor takes about 3 minutes and holds 300 + 150 x depth credits; Maze amber (only down there, more the deeper) pays for the workshop.
**The surface stays** as it is (chests, monoliths, boss, Heart), and counts for contracts and the mural.

**The mural's story**: the Red Monster could not sleep. Eight eyes, and one always open. The masons built him walls so thick and corridors so crooked that every noise loses its way. The purple ones came for his warmth and stayed as his nightwatch. He isn't locked in. He's tucked in.

**Tests**: `tools/worlds/maze/bot.js` (`RUN({d:1,to:3,secs:500})` plays floors like a player, `x:{pick:2}` = relics to start with), `tools/worlds/maze/solve.js` (`SOLVE(1500)`: can every floor be finished?).
**Growth** (worked out from the points): about 5 1/2 hours of pure play with every contract to rank 10, so 6 to 8 in practice; then stars, depth 25 and the record.
