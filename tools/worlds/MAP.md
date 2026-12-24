# Map of the planets' games

Every planet is a playstyle and works by itself, on the kit `PW` (src/js/12zw, rules: tools/worlds/RULES.md). The header of each file is its manual; the plan (what's done, what isn't, ideas) is in tools/worlds/<planet>/PLAN*.md.
All that a planet's game keeps is in `PW.S('<id>')` (= `profile.pw[id]`), unless said otherwise. New top-level names start with the planet's prefix: the files share one scope, and two files with the same name overwrite each other without a word (`sh tools/lead/lint.sh`: "declared twice" must be 0).

**Mining facilities** (`mining`) · under the ground 13g1-13g5, prefix MN (`MN`, on only while `MW.on&&state.mine.shaft`): levels, digging, lift, cart, risks (13g4: loose roofs, props, gas, dynamite, vents). `PW.S('mining').drill` 0..10 opens Level 2 (3), Level 3 (6), the Heart (10).
· the camp 13g6-13g9e, prefix CMP (older names `MC`, `mc*`): people, hand jobs, the Great Drill, museum (`cmpFind(kind)` = a find from the deep mine), claims, treasure maps, events, Chip the canary. Counters: ore, ore_<id>, veins, clean, blasts, finds, carts, deep.

**Mecharis** (`mecharis`) · land 13r-13r3b `MEC` (names `MECC`...), kit 13r1 · factory 13r4-13r6 + 13zx-mecharis `MCF` (`MCFX.pw` power, `MCF_REC` recipes) · robots 13r7-13r9d `MCR` (people, story, ships, the Clockwork, the derby). `PW.S('mecharis').phase` 0..10; `mcrWant/mcrTake/mcrHatches` = what the robots want at the dock.
A new kind of machine: `FAC_KINDS`, `FAC_HOOK`, `facRate`, `facPrice`, `facEv`, `facGood`, `facList` (comment above them in 12zt).

**Bolon** (`bolon`) · 13n5g the career: `BRC.def` a shift, `BRC.event` a special one, `BRC.perk`, `BRC.good/bad/tip`, `BRC.lv(place)` 0..5; ranks are PW's. 13n5h dishwasher, waiter, `BRR` (guests, plates, the staff's break) · 13n5i cook (`CKR` recipes), cashier, leader · 13n5j board, offers, events, La Gran Sarten (`PAN`), `BRC.fiesta()`
· 13n5k(2) what he takes home to his own diner: `HOM` = Bolon dish -> the player's plate; a RECIPES row with `learn` is locked until learned on Bolon; `BRC.wl/wk(role)` training; 'bgsarten' the sign · hotel and store 13n6b-13n6e `BHS`/`BHF` · zoo and park 13n6f-13n6g2 `BZP`.
`BOL.job` also holds the generator that builds Bolon: ask `BOL.job&&BOL.job.id`. `AUD` (Bolon's day) needs a fresh page: GOTO freezes the planet's clock. `FILM('f_seco',[0,8],20)` (tools/worlds/bolon/film.js) = a cooking film as one sheet.

**War Zone** (`sparta`) · 13f1-13f9 + 13zy-war-*, `WZ`/`wz*`: weapons (13f1: `WZG`, bought from the Quartermaster, three levels), soldiers in squads (`wzSquad`), beasts, the front (seven places, a mission each), friends, camp, career, arena.

**The Maze** (`maze`) · 13h4-13h9 `MZR*`: runs below the Hatch (13h4 floors from a seed, 13h5 rooms, 13h6 relics, 13h7 monsters and guardians), camp and career 13h8, 13h9. A run in progress is saved.

**Atlantis** (`atlantis`) · 13m9* `ATX`: a core (`ATX.sp` things to use, `ATX.F` build steps during the flight, `ATX.tick`), b camp and Commodore Blubb (`atxFloor` = deck and jetty), c chart, journal, pictures, d/e the 17 machines (`S.m[id]`), f treasure and Pico, h gate and star whale (`ATXW`, not in `GNT.list`), i career.
What stands in the camp is in `ATXC.items`, each made once during the flight, or arriving stutters. Tests: re.sh, then all.sh, `CAR() WALK() TRE() PIC() GAT() RID()`.

**Lumbra** (`magic`) · 13om-13os `LUX`/`lux*`: wand (keys R and G), spells by drawing, three classes, star map (13op), career and orders (13oq), school and duels (13or).

**Inkwell** (`noir`) · town 13s-13s4 `INK`/`ink*` (streets, 36 people, rooms, tram, train, rain) · the player 13s5*-13s9* `INR`: cast, faces, core, hats and wardrobe; the case engine `INRC` (13s6, pure logic: after a change `node tools/worlds/noir-you/solve.mjs`), glass, board, talk, reporter, musician `INRJ`, ranks, letters and home, the story (13s9d), following (`INR.tail`), `INR.red`.
A new hat = `INR.roles` {n, w, hat, first, key, goal} + contracts in 13s9b. More to say: `INR.extra`; a talk that takes over: `INR.hook`. `INR.day()` = the town's day. The player's portrait is drawn in paper tone, never a black face with white eyes and mouth (a minstrel caricature).

**Corner Store** (`store`) · 13c3-13c9 `NCB` (own STORE key `neon-orbit-ncb-album`): the builder's district: rooms read as what they are used for (`NCB.reads`, `ncbUnits()`), people, growth, public works, commissions, joy, career.

**Pip's planet** (`pip`) · 13t-13t6 `PIP`: planet and buildings, Pip and the day, job engine (in a job's `J`, `J.D` is its definition: never store in it), friendship and career, 13 jobs, plans (`PIP_PLANS`, `pipUp(id)` = stage), scenes (`PIP_SCENE[heart]`, `pipFest`, `PIP_LES`, `PIPV` his visit at home). `GRS.no(dir)` (12q9) = no grass there.

**Every planet**: the sheet of signs `bkAtlas` (13n1) is shared by all worlds; when they don't fit, all are drawn smaller (warning under 70%). A world's flag (`MW.on`, `BOL.on`...) can be a frame late when you go from one world to the next: ask `state.mine`, `state.bolV`... too.
A varying or uniform added to every material (00b) needs a name nobody else uses (a clash made all of Atlantis' fish invisible).

## Checks after a merge (tools/lead)

`lint.sh` (names, 8 s) · `gate.sh TESTPORT PLAYERPORT` lands on all 12 planets, before every update of the artifact · `bots.sh PORT id...` each planet's own test player · `tour.sh PORT out.jpg id...` a picture of each · `newgame.js` a new player from the title to standing · `strip.js` a film as one sheet · `fprof.js` which functions cost what · `hookmerge.py` merges conflicts in one-line hooks.
