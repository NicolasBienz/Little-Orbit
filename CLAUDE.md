# Working on Little Orbit

A Sims-like building game on a tiny spherical planet, in a 1930s rubber-hose cartoon style, built with three.js (r160) as one self-contained page; every other planet is a game of its own. It is published as a claude.ai artifact
(slug 6a952877-fb93-4380-b988-e4069b27e447) and kept on GitHub (NicolasBienz/Little-Orbit, branch `main`).

This file is short on purpose (it is loaded into every session). How each part works stands in **`notes/`** (table below) and in the header comment of each file in `src/js`.
**Before touching a part: `grep -rn "<file number or name>" notes/`, read those lines and the header of the file.** New knowledge goes there, not here; here only rules for everybody.

## Rules

- Never edit `index.html` or `game.js` directly (both are generated); edit `src/` and run `python3 build.py`. Commit them too.
- `src/js/*.js` are concatenated, in file-name order, into one module, `game.js`; they share top-level scope. Find code with grep and read only the section you need (files have long lines).
- Builds (build.py): plain = the test build in the repo root; `--release` = the game for players in `dist/`; `--artifact` = what goes on claude.ai, in `dist-artifact/` (code, models, pictures, sounds packed in `packs/*.json`). dist* aren't committed.
- `DEV_BUILD` (00) is false in every build, also on claude.ai: normal play gives nothing for free. Only the test copy made by `tools/test_build.py` switches it on; `DEV=0 python3 tools/test_build.py` = the game as players get it.
- Files are fetched by `src/loader.js` (`ASSET`). Models: `models/*.glb`, listed in `models/ORDER`, asked for with `useModel(name,cb)`. Sounds: `sounds/*.mp3`, `smpLoad`/`sample`. Pictures: `images/*.webp`, `imgUri(name)`. A new file is picked up by the build.
- Saved data goes only through `STORE` (00; never localStorage directly). Never rename a save key. A save is never lost; before an update that changes how something is saved, named or drawn: tools/saves.
- Nothing may be loaded from another site: three.js is in `vendor/three` (a new addon must be copied there), fonts in `fonts/`.
- The artifact holds 64 MiB in all, at most 256 files. After `--artifact` run `node tools/check_slim.mjs game.js dist-artifact/packs/code.json` and `python3 tools/lead/artcheck.py`.
- Before the artifact is updated: `sh tools/lead/after.sh` (lint, build, syntax), then `sh tools/lead/gate.sh TESTPORT PLAYERPORT` (lands on every planet). Get the live version with get_artifact right before, pass shared_live as it says. To the user say "updated the artifact", not "published".
- A new call in the frame (13-loop) goes through `safe(fn,...)`. Materials: ask `have(need)` and `needPay(need)`. Account documents: `udoc(id)`. XP: `PW.xp(w,pts)` or `xpSelf`.

## The user's rules for the game (never undo one; the newest wins)

Look
- Everything in high detail, everything in styles; the first style of an old thing is how it looked before. Cartoon, exaggerated: the axe swings from right to left. No simple walls.
- The user's own models (Little, Cool Ass Monkey, the alien helper, jukebox, roadrunner, purple and red monster, Beetle, telephone, rifle statue, glove hands) keep shape and colours; animations may be added. The old stretchy sofa (style 'own') stays exactly as it is.
- Little is never too dark, his eyes are black on every skin (white ones are a choice, with pupils to choose; nothing black may show round them), his mouth is always the big grin, shoes keep their own colour on every skin. The level badge is a plain number. Menu icons: flat fill, one ink outline, no faces.
- Placing shows the real thing, never a hologram. Nothing that stands upstairs shows from below. A roof makes no floor or ceiling; roof and wall are solid. Pipes show only in build mode with pipes in hand. Oak boards are the only free floor and stay as they are, like the metal tread plate.
- Paintings are always square (`paintings/` on GitHub), every png in `flags/` works on every flag. Look at each picture before it goes in: nothing sexual, no real person made to look bad.
- Sounds are finished recordings, never beeps or home-made chimes (`cue(name)`, 10c); each kind of event has its own; rain, thunder and steps in snow realistic and quiet.
- The map (corner, M, inventory) is a drawing, never a picture from above. The popcorn is the user's tall yellow bag, LITTLECINES. The Esc menu stays centred, see-through, hand-drawn.
- Texts: stats only, no descriptions (the user writes those), no emojis as icons (font "Orbit Icons"), "skill" for a branch of the tree, a drawn mouse `<kbd class="rc" aria-label="Right click"></kbd>` for using something.

Playing
- Normal play gives nothing for free: no gifts, no endless money. Creative is a game of its own with its own saves. A farm the player didn't build gives nothing. New games start wild. Play goes to the player's own planet, unless he chose another one or space on the rocket screen (13zy-play-lands).
- Right click = Interact, E = crafting alone, I = the inventory. A right click on a tree never swaps what you hold: axe = chop, else 2 leaves. Ctrl does nothing on land (no roll). Whoever gives the right button another meaning asks `useHere()` (08) first.
- Clicking a thing selects it; its looks open only with Customize on. What a click does stands in the thing's own panel, not in a hint line. The copy icon and pasting cost the real price; 50 blueprints.
- Building goes over nature: trees, bushes, rocks, flowers step aside for what is put there and come back when it goes (13zy-nature-aside). In the house menu a click on a thing in the picture shows all its types and styles.
- Three build menus (conveyor belt, house picture, workbench), chosen in Settings; none is ever removed.
- Weather and seasons change slowly (a year at home lasts 3 h). Letters lie in a real mailbox by the first lot, no inbox in the Tab menu. Every label can be taken off its lot. In third person the camera goes under water with him. Looking at a planet for 5 s shows plain text beside it. Energy made and used per hour stands under the health, only on the player's own planet.
- Closing the building menu: he stands where he was when it was opened. Raised view on lots: off until the player switches it on (L); WASD only, never click to walk; stepping on or off counts after 3 s; the map stays still. Pausing never moves the view, in first person his body isn't drawn then. Sleep is until a full hour, never a number of hours.
- Skills cost 1 point each and unlock abilities and things that do something; walls, stairs, buildings, decorations of a planet come with the first landing there; house things need no skill. Teleporting takes 1,000 energy.
- Everything in the build menu costs only coins, except cars. On Mecharis belts and machines are free and earn nothing: only its quests pay. Belts there are the ordinary ones, taught step by step; a belt stays at the height it starts at; belts come in sections (delete or edit one, several, all).
- Food lasts 24 real hours, not in a fridge with electricity (12 slots); expired food disappears with a small message; the same food 5 times in a row fills less. Needs last 5 times as long, stamina 3 times. Every dish needs its station. Only level 3 dishes give buffs, and they take the hardest, dearest ingredients. Crops grow 10 times slower. Crop DNA as in 12v3.
- Bushes give leaves like trees, about half of them berries too (right click). Poisonous ones are a stack of their own with a small "Poisonous" under the name (`ITEM_SUB`, 12q7b); 8 of them, 6 leaves and a crystal make the Night Owl potion: no energy lost for 24 real hours.
- Armour is worn only in the War Zone and the Maze, chosen in the class screen (13zy-class-5armor); everywhere else he wears clothes (13zy-cl-*). An item sorter reaches every storage its water pipes touch (13zy-sort-*).
- A gauge panel needs pipes to a lake. No pipes = 24 in-game hours between uses. Oxygen 45 s. Statues up to 4 times bigger, lamps only as big as real ones.
- Wall riding: always at running speed, costs stamina, the hand on the wall doesn't move. The drill is ridden like Club Penguin's.
- Restaurant: a label on the lot (click the lot, switch Restaurant), never a premade building; guests spawn outside, come in, sit down and all the rest, walls or none; a closed room can be Private; it opens by itself when all is there; workers are bought once, each dearer than the last, no wages; price follows the food's level, buffs and ingredients; it earns on any planet while you're online; one cooking film makes a batch that is stored as one plate.
- Nothing of a shop, hotel, zoo or fair pays by standing there (`TRADE`, 12v): money comes only from customers who came in and paid. Store, Hotel, Zoo are labels on lots like the restaurant, never premade buildings.
- Every animal is solid, eats with an animation (the food in the picture) and lives like one of its kind in its habitat; feeding by hand earns nothing. Big planets are as full of trees, rocks, bushes and flowers as small ones (12p5).
- Basketball: he dribbles with either hand, looks straight ahead (never at the ball), the free arm hangs loose, every move key answers, one spin and then a dribble; replays after baskets, and he is never stuck after one (nor after a miss); Space without the ball always jumps.
- A court placed off a lot follows the ground like a skin, never a flat platform. Its camera turns with the mouse alone, never by itself to a basket; the basket looked at is the one played at. What would block the view in a game (basket, net, trees, walls) goes see-through (00c). The net swishes, and never goes wild.
- The planets in the sky never stand in one line and never move at one speed: the outer ones are slower. The alien helper asks for nothing but coins. The Orbit Stopper, switched on, holds the own planet in its season.
- The iceberg: 60 minutes of drilling shared by everyone. Cool Ass Monkey lives on New Home only and is never a companion.

Fights
- Red Monster: every beat you hear is a slap, another hand each time, always the same two spots, left, right. No red circles or marks on the floor, 20 damage a blow on Easy (the Maze has Easy, Normal and Hard, 13h0), nobody falls through a hand, super jump instead of low gravity, angrier with every eye; then a hand grabs and throws you and the super jump is gone for 10 s;
  every second eye enemies come out of gaps; the doors close. Upright hands to wall-ride, two hands that clap. The fight is really hard.
- Purple monsters: no hits through walls, on walls as often as on the ground, a leg comes off in one melee hit, red "CRITICAL" on the head, hitmarker on a kill, the red beam over the boss's hall. Mini bosses are big and humanoid, their doors close; some chests bite.
- Every weapon has its own attacks, speed and animations.

Friends away from home (the user's answers, 2 January 2027; plan: tools/friends/TRIPS.md)
- Every friend flies freely, each may be on another planet. Together they stand in the version of whoever got there first; everybody's own mine, factory and city stay untouched in his own game.
- They work as a team. Money, XP, rank and finds go in full to everyone who helped at least a little: no damage to a boss or mini boss, or not one job or task done = nothing. Nobody is paid for standing near (War Zone and Maze too).
- A planet or level he hasn't unlocked: only when a friend who has takes him along in his own rocket, never alone.
- First Mining, Atlantis, the city, Inkwell, Bolon, Mecharis. Lumbra and Pip's planet were not chosen. Released piece by piece: free flying and being together everywhere first, then teamwork planet by planet.

## Where to read (notes/)

| you touch | read |
|---|---|
| 00, 01, 04b, 04c, loader.js, build.py, 13pa, 13pb, sounds, tests, speed | `core.md` |
| 03, 12p2, 12p3, 12q9, 12w8 paths, 13d, 13e, far copies | `land-sky.md` |
| 13zy-bmenu-*, 13zy-grip-*, 01c, 04, 05, 05b, 10, 10b, 12w to 12w9, 12wa, 12wb, 13zx-stairs, -bridges, -roofs | `building.md` |
| 02, 12o, 12w8b, 13zx-* furniture, decoration, plants, telephone; the user's own models | `items.md` |
| 12q4 to 12q8, 12q61, 12v to 12v9, 12zt2, 13n5f, 13zx-kitchen, -farm, -store, -food2, -pline (power lines), 13zy-sort-* | `home-food-farm.md` |
| 13zy-co-* (friends: playing together) | `friends.md`, `tools/friends/PLAN.md` |
| 12zs, 12zt, 13zz | `skills-factory.md` |
| 13zy-cl-* (clothes, the wardrobe) | `clothes.md`, `tools/clothes/README.md` |
| 08, 09, 11, 11b, 12 to 12f2, 12n, 12r, 12s, 12u, 12x, 12y, 12z4, 12z5, 13zx-tools | `character-tools.md` |
| 06, 06b, 07, 07b, 12h, 12k, 12t, 12z, 13j, 13jb, 13k, 13q, 13z, 13z2, 13zy-use-*, 13zy-diary-* | `rocket-menus.md` |
| 13h, 13i, 13l, 13zx-weapons, 13zx-guns, 13zx-maze-marks, -spray | `fights.md` |
| 12zw, 13c, 13f, 13g, 13h4-10, 13m, 13r, 13s | `planets.md`, then `tools/worlds/MAP.md` and `RULES.md` |
| 13n | `bolon.md` |
| 13o | `lumbra.md` |
| 13zx-car, 13zy-car, 13zy-inkwell-taxi | `car.md` |
| animals: 11c, 12v6b, 13zx-farmlife, 13zx-creatures, 13zy-zoo, 13zy-fish, 13m5, 13m9v | `animals-farm.md`, `animals-zoo.md`, `animals-sea.md`, `animals-small.md` (13zy-ani-*) |

What is still open, and who works on it: `tools/lead/OPEN.md`. Several sessions at once: `tools/lead/README.md` (few at a time, each finishes its task first).

## Setup in a fresh workspace

`sh tools/setup.sh` from the repo root: installs the glb packers' deps, Playwright's Chromium and Blender (`bpy`, at `/tmp/bl/bin/python`), builds, makes the test copy and serves it on :8765.

Each change after that:

    sh tools/lead/after.sh && python3 tools/test_build.py . /tmp/t
    python3 tools/shoot.py /tmp/a.jpg --js "<setup JS>"      # look at it; prints page errors
    git add -A src index.html game.js models images sounds fonts vendor blender tools notes && git commit -m "..." && git push

- `tools/test_build.py` writes a test copy (links to the repo's files, and a game.js) with `window.__t` exposing internals.
- `tools/shoot.py` starts a game in third person and renders from in front of the player (`--ang/--dist/--h`) or screenshots the page (`--page`).
- A browser that stays open, with real mouse and keys, film strips and contact sheets: `tools/items/README.md`. Build mode by hand: `tools/build/README.md`. A planet at once: `tools/worlds/go.js` (`GOTO('mining')`).
- Shader compile errors show up only as console errors. `node --check` needs an **.mjs** copy.

## Traps already hit

- A panel that opens while still `visibility:hidden` (the inventory in first person, until the hands have pulled it up) must count as open in `mousePanel()` (11), or letting go of the mouse opens the Esc menu.
- The game's code sits inside one block: `{` opened at the top of 00 (after the imports) and closed at the very end of
  14-other-worlds.js. A new file must sort before that end (13j, not 14b): code after it sees none of the game's names.
- Files run in order, so a top-level `const` used from an earlier file's top level throws (TDZ). Use `var`, a
  function, or build lists inside functions (e.g. the Diary's creature list needs `FRIEND` from file 14).
- Same-named top-level variables in two files break the whole module (`inkMat`, `_pt` happened). Grep first.
- A name put on `window` in one file and declared in another is hidden: assign the bare name too (tools/lead/shadow.sh finds such names, gate.sh runs it). gate.sh tests the build that the browsers have loaded: reload them first.
- When pasting numbers into GLSL with `.replace`, wrap them in parentheses: `x-` + `-0.4` gives `x--0.4`.
- three.js `flipY` does nothing for glTF ImageBitmap textures: flip the UVs instead.
- `mergeGeometries` returns null when indexed and non-indexed geometries are mixed (`toNonIndexed()` first).
- SwiftShader (headless tests) crashed the page with `for` loops holding `fwidth` in the rocket hull shader: unroll such loops.
- Picture thumbnails: the Diary renders models with its own small WebGLRenderer and crops to the drawn pixels.
