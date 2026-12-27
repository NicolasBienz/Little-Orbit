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

## A stranger's first quarter of an hour (Easy)
- Mungo, three contracts, the Hatch, first floor in under 2 minutes; floor 2 at 2 to 4, the guardian of depth 3 at 4 to 6. `play.py` fainted at the guardian in all of 3 fights with 3 to 12 % of its hearts left, nothing bought in the workshop yet: only the bag is lost. About ₵130 a minute, all of it from contracts and goals.
- Fixed: the first goal says "Talk to Mungo" but only the Hatch had a mark: Mungo has it (with his name) until he's met, then the Hatch (13h9).
- Fixed: "Rocket 140 m" pointed into the walls of the Depths, the only direction on the screen: no pins down there (`pinList`, 08).
- Fixed: dirty and uncomfortable (tripping) after 3 minutes, both bars at 0 after 10, by the many small blows and kills. In the Depths a blow counts a fifth and a small one's end 15 % (12q7, 13h6), like in the War Zone: 58 % after 10 minutes. `play.py` prints the needs now.
- Checked: camp signs (Mungo, Tuva, stew, bed); reload and flying back in the middle of a floor: contracts, goals and the run at its hatch are kept, the floor starts afresh.
- Open: the small map shows the old picture for some seconds after going down (test browser; not looked at on a real screen). Not played: above ground, the Red Monster, deeper than 3.
