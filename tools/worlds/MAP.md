# Map of the planets' games

Every planet is a playstyle and works by itself, on the kit `PW` (src/js/12zw, rules: tools/worlds/RULES.md). The header of each file is its manual; the plan (what's done, what isn't, ideas) is in tools/worlds/<planet>/PLAN*.md.
All that a planet's game keeps is in `PW.S('<id>')` (= `profile.pw[id]`), unless said otherwise. New top-level names start with the planet's prefix: the files share one scope, and two files with the same name overwrite each other without a word (`sh tools/lead/lint.sh`: "declared twice" must be 0).

**Mining facilities** (`mining`) · under the ground 13g1-13g5, prefix MN (`MN`, on only while `MW.on&&state.mine.shaft`): levels, digging, lift, cart, risks (13g4: loose roofs, props, gas, dynamite, vents). `PW.S('mining').drill` 0..10 opens Level 2 (3), Level 3 (6), the Heart (10).
  13g1 levels, drawing only what's near (`mnThin/mnNear`) · 13g2 veins (`MN_ORE`, `MND`; a stone's `l.ix` is -1 while it isn't drawn) · 13g3 lift, gates, cart (`MN.cg`, `MN.ct`) · 13g4 dangers (a new one = an entry in `MN_RISKS`) · 13g5 finds and animals (`MN_FINDS`, `mnFindMake(id)`; the ids of bones and curiosities are the museum's, 13g9b).
  Hooks: `MN_TICK MN_ENTER MN_LEAVE MN_BUILT MN_SPOT` (right click) `MN_AT` (what a pickaxe can hit) `MN_BURST` (a lump breaks) `MN_BOOM` (a blast). Ask `MN.on` before `state.mine`; `MN.lv` 0..4.
 
· the camp 13g6-13g9e, prefix CMP (older names `MC`, `mc*`): people, hand jobs, the Great Drill, museum (`cmpFind(kind)` = a find from the deep mine), claims, treasure maps, events, Chip the canary. Counters: ore, ore_<id>, veins, clean, blasts, finds, carts, deep.
  13g9g the small map down there and the marks. `hurt` and `renderMap` are wrapped in it.

**Mecharis** (`mecharis`) · land 13r-13r3b `MEC` (names `MECC`...), kit 13r1 · factory 13r4-13r6 + 13zx-mecharis `MCF` (`MCFX.pw` power, `MCF_REC` recipes) · robots 13r7-13r9d `MCR` (people, story, ships, the Clockwork, the derby). `PW.S('mecharis').phase` 0..10; `mcrWant/mcrTake/mcrHatches` = what the robots want at the dock.
A new kind of machine: `FAC_KINDS`, `FAC_HOOK`, `facRate`, `facPrice`, `facEv`, `facGood`, `facList` (comment above them in 12zt). 13r4 goods, recipes, market (`MCF_REC`, `MCF_GOODS`, `MCF_CAP`) · 13r5 machines and electricity (`MCM`) · 13r5b plots, deposits, long belts (`MCFW`, `MCFD`) · 13r6 rates, awards, cards, goals, what it earned while you were away (`MCO`). Tests: tools/worlds/mecharis (fac.js first, then recipes, events, trip, big, dispatch).
  Robots: 13r7 `mcrNew`, 13r8 spots `mcrPut`, `N.life`, `mcrOn(event)`, 13r9a ships by the real clock `mshAt(p)`, 13r9c the Clockwork `mclkFeed(good,n)`, 13r9d the Derby (`mdrOpen`; one round is `MEC.day`, about 26 min). For tests `MEC.dayDev/phDev/noFirst`, `MCSHS.dt`, derby.js `DERBY(60)`.
  Belts and machines of one kind are drawn together (13zy-factory-batch, `FBT.on=false` to compare); orders for Mecharis' goods on other planets 13zy-mecharis-trade (`MCT_ORD`); `MCF_LOW` (13r4) = what a full market still pays. `facThru(kind)` (12zt1c) = what may sit in the middle of a belt.

**Bolon** (`bolon`) · 13n5g the career: `BRC.def` a shift, `BRC.event` a special one, `BRC.perk`, `BRC.good/bad/tip`, `BRC.lv(place)` 0..5; ranks are PW's. 13n5h dishwasher, waiter, `BRR` (guests, plates, the staff's break) · 13n5i cook (`CKR` recipes), cashier, leader · 13n5j board, offers, events, La Gran Sarten (`PAN`), `BRC.fiesta()`
· 13n5k(2) what he takes home to his own diner: `HOM` = Bolon dish -> the player's plate; a RECIPES row with `learn` is locked until learned on Bolon; `BRC.wl/wk(role)` training; 'bgsarten' the sign · hotel and store 13n6b-13n6e `BHS`/`BHF` (your level there: +15% each on your own hotel and store at home) · zoo and park 13n6f-13n6g2 `BZP`.
`BOL.job` also holds the generator that builds Bolon: ask `BOL.job&&BOL.job.id`. `AUD` (Bolon's day) needs a fresh page: GOTO freezes the planet's clock. `FILM('f_seco',[0,8],20)` (tools/worlds/bolon/film.js) = a cooking film as one sheet.
  Zoo and park shifts 13n6f-j, 13n6h2 (headers = manual; hands-on scenes = `bzpAct({...})`). Talking and hands 13n6k: `BRC.look(N,secs)` turns the view to somebody, `bolWho(N)` name and job, `brcHands()` his gloves during `BRC.verb`. Pay: `BRC.payK` is the only place that multiplies it, `BRC.tip` levels off. Play a shift by script with real keys: tools/bolon/play.md.
  Never preventDefault on pointerdown: the browser then sends no mouse moves while the button is held. Test every hold-and-drag with the real mouse (`hand`, tools/items), bots don't notice.

**War Zone** (`sparta`) · 13f1-13f9 + 13zy-war-*, `WZ`/`wz*`: weapons (13f1: `WZG`, bought from the Quartermaster, three levels), soldiers in squads (`wzSquad`), beasts, the front (seven places, a mission each), friends, camp, career, arena. Tests in tools/worlds/sparta: `WMIS(i)` puts you before place i, `WBOT(secs)` plays.
  13f9b wanted soldiers, 13f9c the Bronze Rooster. Whatever flies and hits must leave `ENEMIES` when it's used up (dead targets there swallowed the shots).

**The Maze** (`maze`) · 13h4-13h9 `MZR*`: runs below the Hatch (13h4 floors from a seed, 13h5 rooms, 13h6 relics, 13h7 monsters and guardians), camp and career 13h8, 13h9; 13h8b explorers, merchant, mural. A run in progress is saved. `MZRN` = everything, `MZRD` = the run now (`.on .run .F`). Later by game time: `MZRN.after(f,ms)`, never setTimeout; people find their way with `MZRN.way(a,b)`. Tests: tools/worlds/maze/bot.js `RUN({d:1,to:3,secs:500})`; solve.js `SOLVE(1500)` after any change to floors.
  The purple monsters: 13h1 (body, feet, tail, parts, death `mzDead`, `MZHIT` told of every hit, `mzSees` no blow through a wall), 13h1b running on walls (`E.wl`, `MZW` how long; header = manual).
  Above ground: rooms `MZRM` (13h9b header = manual; a new kind = a row in `MZRM.K`): 13h9c the mini bosses' lairs, 13h9d special rooms, 13h9e chests, mimics, groups of monsters. `MZRM.go(kind,n)` takes you there, `MZRM.check(n)` checks n mazes.
  Mini bosses `MBS` (13h10a header = manual; a boss = `MBS.D[id]`: body, rig, poses, moves): king, bones, cook, nest, boxer; `MBS.make(id,{c,r,f,lv,g})` → {start,tick,dead,remove}; the chest with teeth 13h10b; hooks into the Maze 13h9z. A tail strike needs `B.ts` 2.5-3 while it hits.

**Atlantis** (`atlantis`) · 13m9* `ATX`: a core (`ATX.sp` things to use, `ATX.F` build steps during the flight, `ATX.tick`), b camp and Commodore Blubb (`atxFloor` = deck and jetty), c chart, journal, pictures, d/e the 17 machines (`S.m[id]`), f treasure and Pico, h gate and star whale (`ATXW`, not in `GNT.list`), i career.
What stands in the camp is in `ATXC.items`, each made once during the flight, or arriving stutters. Tests: re.sh, then all.sh, `CAR() WALK() TRE() PIC() GAT() RID()`.
  Pilot fish that shows the way: `ATX_NEXT[id](m)` (13m9g).

**Lumbra** (`magic`) · 13om-13os `LUX`/`lux*`: wand (keys R and G), spells by drawing, three classes, star map (13op), career and orders (13oq), school and duels (13or), rifts, storms, the lost spell, your own tower (13os).

**Inkwell** (`noir`) · town 13s-13s4 `INK`/`ink*` (streets, 36 people, rooms; 13s4 `INKT` vehicles, `inkReach/inkUse`, `inkRainDev(0..1|null)`; 13s4b sound, storms, strays `INKA`, the house band `inkBand`) · the player 13s5*-13s9* `INR`: cast, faces, core, hats and wardrobe; the case engine `INRC` (13s6, pure logic: after a change `node tools/worlds/noir-you/solve.mjs`), glass, board, talk, reporter, musician `INRJ`, stage magician `INRM` (13s9e: a trick = a row in `INRM.TR` of phases from `INRM.PH`; test tools/worlds/noir-you/playmagic.js), the chase over the roofs `INRX` (13s9f: `INRX.way` lays a run over the houses of `INRX.CH`, which have flat roofs, `L.rt`; test tools/worlds/noir-you/playroofs.js), ranks, letters and home, the story (13s9d), following (`INR.tail`), `INR.red`. · the taxi 13zy-inkwell-taxi `INRK` (a `beetle` with `rec.tmp`+`rec.taxi`; N calls it, N standing still in it = back on the street). Parked cars never stand across from each other: streets stay open for driving.
A new hat = `INR.roles` {n, w, hat, first, key, goal} + contracts in 13s9b. More to say: `INR.extra`; a talk that takes over: `INR.hook`. `INR.day()` = the town's day. The player's portrait is drawn in paper tone, never a black face with white eyes and mouth (a minstrel caricature).
  Lost items `INR.drops`, what the player is after `INR.tgt`, a hat's goal `INR.roles[r].goal()`, a story that is due `S.due`; the hidden back room 13s4c.

**Corner Store** (`store`) · 13c3-13c9 `NCB` (own STORE key `neon-orbit-ncb-album`): the builder's district: rooms read as what they are used for (`NCB.reads`, `ncbUnits()`), people, growth, public works, commissions, joy, career. 13c8b far shapes of the houses; the Landmark is on the far copy too.

**Pip's planet** (`pip`) · 13t-13t6 `PIP`: planet and buildings, Pip and the day, job engine (in a job's `J`, `J.D` is its definition: never store in it), friendship and career, 13 jobs, plans (`PIP_PLANS`, `pipUp(id)` = stage), scenes (`PIP_SCENE[heart]`, `pipFest`, `PIP_LES`, `PIPV` his visit at home). `GRS.no(dir)` (12q9) = no grass there. 13t7 the fair, every sixth day. `pipDark(d)` = night there.
  13t7 the fair (every 6th day, `pipFairOn`), 13t8 letters and neighbours, `pipToday()` = the day's job. After changing pay or rests: tools/worlds/pip/play.py WEBPORT 30 out.txt (a player with real mouse and keys).

**The player's own diner** (home, nhome) · 13n5f0-13n5f6: 13n5f6 ranks of dishes by how many were sold (more tips, never a dearer dish) and the dish of the day · 13n5f5 stars, regulars, busy times, report, goals (`RSC` = what each cause is worth; `rslPlace(V)` counts what stands near a chair: a new kind of decoration goes in there; `rslEvent('rush'|'bus'|'bday'|'critic')`, `RSL_REG`, `GO` the goals, `RSL.tabs` the pages).
  `RSP.leave(root)` frees a place's plates: call it when a place with its own root is taken down. Tests: tools/restaurant/lot (stars.js, events.js, talk.js, stacks.js).

**Fountains and plants** · 13zx-fountains: `FNT` = the water kit (drawn in the shader from one clock, at most 3 draws a fountain; no backticks in its shader comments), -2 `FNT.item(id,name,price,{styles:[{build(K,L,rec),water(W,L,rec)}]})`, -3 the small ones, -4 what they do (right click, coins, sitting, drinking, birds); saved `rec.fof` = off, `rec.lk.sh` = show; -4 wraps functions: rebuild, never load it twice.
  Plants: `PLN` is shared by all its files: a new helper's name must not exist yet.

**Every planet**: the sheet of signs `bkAtlas` (13n1) is shared by all worlds; when they don't fit, all are drawn smaller (warning under 70%). A world's flag (`MW.on`, `BOL.on`...) can be a frame late when you go from one world to the next: ask `state.mine`, `state.bolV`... too.
A varying or uniform added to every material (00b) needs a name nobody else uses (a clash made all of Atlantis' fish invisible).

## Checks after a merge (tools/lead)

`lint.sh` (names, 8 s) · `gate.sh TESTPORT PLAYERPORT` lands on all 12 planets, before every update of the artifact · `bots.sh PORT id...` each planet's own test player · `tour.sh PORT out.jpg id...` a picture of each · `newgame.js` a new player from the title to standing · `strip.js` a film as one sheet · `fprof.js` which functions cost what · `hookmerge.py` merges conflicts in one-line hooks.
