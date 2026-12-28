# Skills, XP, factory, belts

Part of the project notes (index in CLAUDE.md). Newer lines stand further down and win over older ones; the headers of the source files are the manuals.

- 12q8 also: Quests page of the Tab menu (`qBoxRender`, `profile.qOff`). `staUse` divides by 3 (stamina lasts 3×, the user's rule)
- Skill tree panel (12zs): full-screen SVG in Path of Exile 2 style (`skLayout`: a branch per `SK_ANG` angle running out from the
  medallion's sockets, `skRender`, pan/zoom `SKV`, tooltip `skTip`). The medallion is a live portrait (`portDraw`, ~12 fps): the
  avatar drawn alone on layer `PORT_L` into a float target, read back and tone mapped in JS, over a painted planet for the branch
  with most points (`skMainBranch`, `portBg`). Opening the tree makes you meditate (`zenWanted`) and skips the world's render.
  (branch and skills x1..x5 deleted on 27 Dec, see the end of this file) Neon City branch (x1..x5) and its items (`XITEMS`: LED bars/arch, vending machine, LED screens, highway section/ramp, store
  front) are defined at the end of 13c with the city's materials; home-built screens play via `adObj(..).home` in `cityTick`.
- 12zs skills (K): XP (`xpGain`; from `sfx` chop/mine/built/craft, `xpBuildCheck` in commit, `autoHarvest`, buying a store
  lot), levels (`xpLevel`, 80+40·L XP each, a point per level), `SKILL_TREES` Factory/Mining/Magic/Cartoon, all open, each
  node needs the one above (`skillBuy`, `profile.skills`, `profile.skillFree` for Inkwell builds grandfathered from
  `profile.noir`). Items with `.skill` only pass `avail` once unlocked; their belt rooms are in `BROOMS` factory/mining/magic/
  cartoon. The Drill rig, Wind turbine and Coal generator are Blender models (`blender/machines/make_machines.py` with
  `mkit.py`: flat vertex colours per part, moving parts with pivot/axis node extras; `models/m_drill|m_wind|m_gen`), shown by
  `machineModel(name,g)` (toon + ink, Glow unlit) and animated with `machSpin`/`machSlide`/`machGlow`. Machines (`machine:1`, `grow`, `value`, `yield:{stone}`) earn through `autoHarvest`. Teleporter pads (`teleNear`/
  `teleGo` from `fpInteract` E), spring pads (`springTick`). House things are always free (the user's rule).
  War Zone's skills (w1..w5) make the water shot better (12y reads them through `wgSk`): Quick trigger (fires faster), Lock-on (homes
  in from twice as far off the crosshair), Big splash (bigger drops, half damage to other enemies within 2 m), Pressure nozzle
  (faster, ×1.5 damage), Cannonball (one ball, always; the user's rule). Skills with no build items: `items:[]`, `icon` (a key of `SK_ICON_SVG`, drawn by
  `skIconUri`), `got` (what the unlock toast and tooltip say).
  Professions (the user's rules; `PLAYSTYLES`, `PS_BY` in the code; Killer → War Zone, Automator → Factory, Wizard → Magic, Miner → Resource gathering (`mining`), Explorer → Exploration (`atlantis`),
  Manager → Food (`food`; Management comes with it: `mix`, and shares its free points: `pool`), Roleplayer → Roleplaying (`cartoon`)): `profile.styles` with one id gives that whole branch while you have it (`psWhole`, inside `skillHas`: never read `profile.skills` directly), a mix of two gives `PS_FREE` (5) free
  points each, only for that branch; Completionist gives `PS_ALL` (8) for any, at most `PS_ALLMAX` (2) in each. Changed at any time in Customize (`psSet`: what free points bought goes, your own points come back). `profile.psUsed[skill]` = free points it took.
  The user calls a branch a "skill". Skills that came with the profession wear a gold outline (`skGoldB`)
- 12zt factory (Factory nodes f6 belts, f7 Fabricator): pieces `fbelt`/`fturnl`/`fturnr`/`fsplit2`/`fsplit3`/`floader`/`fsell`/`fstore`/`ffab`
  (`facItem`, models from `blender/machines/make_factory.py` → `models/m_belt_s|l|r`, `m_split2|3`, `m_loader|sell|store|fab`). `facIndex` maps
  lot small squares → nodes every .5 s (belts need whole quarter turns, `def.quarter` makes rotateItem turn them 90°); a belt's
  front is grid dir `FAC_D[rot]`, its left `rot+1`. `facTick` moves cargo (`R.items` {t,p,o}, routes from `facRoutes`), `facTake`
  hands it on; drills put stone on a belt leading away (`facFed` stops autoHarvest's stone for them). Products planks/bricks/bolts/
  glass/chips (`FAC_GOODS`, `FAC_RECIPES`, `rec.recipe`; loader `rec.res`), E opens `facOpen`. Cargo isn't saved. Factory pieces are centred on
  their squares (`footRect` gives them dx=dy=0). Two levels: ramps `frampu`/`frampd` (kinds u/d, 1x2 squares, `FAC_E` .7 up) go between the floor and the upper level; a belt
  placed where an upper-level piece hands out gets `rec.el` (`facElevFor`, from placement in 05), floats (Legs part hidden, model raised)
  and may share squares with floor belts (`facApart` in lotFits; key ends '|e'). Nodes have `lin`/`lout` levels, `occ` keys carry the level,
  machines only trade on level 0. Splitter arrows are parts `Arr0..2` (left, ahead, right) lit green from `R.lit`.
  All factory pieces use the metal finish (`machineModel(..,{metal:true})`, `machMetal`). The Storage box is 3x3.
- Skill tree branches round the circle (`SK_ANG`, the user's order): Resource gathering (id mining), Factory, Food (id food), Management (id manage), Roleplaying (id
  cartoon), Magic, Exploration (id atlantis), War Zone (id warzone); the hoverboard branch sits between Magic and Exploration (`T.between`). Their build menu tabs keep the short names (`skTab`). Exploration's skills e1..e5 (swim, run, jump, flight
  time, one more world to unlock) are read with `skillHas` in 11, 06 and 14. Management (12zs2-management.js, `blender/machines/make_manage.py`): park things and
  businesses that earn (`machine:1`). The note at the bottom explains the points-spent counts under each branch
  (`SKSPEND`, the user's text)
- 13zz visit builds (the user's rule): walls, stairs, buildings and decorations of a planet unlock with the first landing there (`x.from`, `been(world)`, `VISIT_ITEMS`); skills unlock only abilities and things that do something. This replaces what the notes above say about skill items (x1, x3..x5, m1, m2, g1, g3, c1, c2, k1 are abilities now; f3, m3, g2, g4, c3 are gone).
- 12zt Combiner (`fcomb`, kind 'comb', the user's wish; with the Fabricator in skill f7): a belt into the middle of its left side and one into its right (`N.inSq`), two different materials (`COMB_RECIPES`) → a new one at the front. `facRec(kind,rec)` = what a Fabricator or Combiner makes; metal and plastic
  come from the Fabricator. A new good: a row in `FAC_GOODS`, its drawing in the icon list below it (no emojis), its little shape in `FAC_SHAPE`.
- Belts: shapes and drawing 12zt1, running and who meets whom 12zt1b, laying and changing 12zt1c (`BT`), cargo looks 12zt1d (a new good = a row in `FCG`). `fwalk` (walkway) = a run without cargo (`N.walk`). A belt's record changes only through `facRemake`, which keeps cargo and money right. Tests: tools/belts/README.md.
- Belts: `sh tools/belts/all.sh` after any change to 12zt*, `sh tools/belts/reload.sh` after changes to saving. The hint line under the build tabs is hidden (the user's wish): what a click does goes in the thing's own panel (`btSay`, 12zt1c). A Fabricator or Combiner with no `rec.recipe` starts on what it's brought (`facJam`).
- Skills (the user's rules): every skill costs 1 point. Magic = Potions level 1, 2, Teleporter pads, Potions level 3 (`gp gp2 g5 gp3`; the potions of 2 and 3 are `VPOT`, 12q7: a new one = a row there, a bottle in 13zx-tools5, a picture with tools/nature/icons.py).
  Food level 1..3 (`fd1..fd3`) teach the dishes. Management (k2..k5: Store, Restaurant, Hotel, Zoo) is a branch of its own beside Food. `skillFix` (12zs, once a save, `profile.skV`) carries old saves over; the old keys k1, g1, g3 stay in `profile.skills` and cost nothing.
- Teleporting takes 1,000 energy (the user's rule): the planet's spare electricity fills `profile.tele[world]` (`teleStore/teleSpend`, 12zs), one trip stored a pad.
- What a skill does in numbers: `SKX` (12zs), read by the effect and by the text. XP: about 45-70 a minute for every way of playing (tools/worlds/CHECK.md = what the game says against what it does); contracts give it through `PW.xp(w,pts)`, what earns by itself through `xpSelf` (12v).
- 13r9e: more kinds of orders on Mr. Rivett's board (sets in a proportion, one good after the other, two a minute at once, only by Dispatch, small ones for what runs now); paid per piece like the plain ones, no kind again before four others. `mcrLim(c,k,…)` says how much may go in, `mcrDev('sets')` puts one on the board, tools/worlds/mecharis/orders.js makes and fills every kind at a rank, econ.js `CAREER` (window.OLDORD=1 = without them) compares the money.
- Mecharis' orders count only goods made since they were taken (13r9: `c.m0`, `c.u`, `mcrRoom(c,k)`; by hand, hatch and belt alike). Boards of other planets can do the same with `board:{took, room, put, only, note}` (12zw). Goods made while he was away go through `mcrAwayMade`.
- `rec.kp` / `FAC_ORD` = what a Loader keeps back for the open orders.
- The big machines (13zx-machines, header = manual): `bsmelt` `bfab` `bcomb` `bmanu`, three styles each, `def.io` = their ways in and out in squares from the middle (PLAN.md 2). `BIGM` = their kit (base, port, line, hyd = a hydraulic cylinder whose rod is a part, hoseM, arm/armTo, stack, desk …) and `BIGM.run(cfg)`,
  the film tied to `R.busy`: what a style reads is `S`. Small moving parts are drawn in Z's own colours (one draw each) and cast no shadow (`NOSH`). To see them work in a test: feed `N.R.inv`, and `_sfF.intersectsSphere=()=>true` (things out of the main camera's sight sleep). Recipes: 13zw-parts.
- Also in 13zx-machines: `bdrill` (kind dig), `bpump` (pump), `brefi` (brefi), three styles each. Machines without raw goods use `cfg.flow`: no strokes, a row of goods in one InstancedMesh walks along, one arriving with every piece made (`out(i,n,S,o,p)`, p 0..1 its way); `cfg.geo` = an own shape (`FCMB.g._barrel`). `beat()` = one sound a round of a wheel.
- Belts, how they are laid (12zt1c, 12zt1e = angles, arrows, handles): `rec.path={m,P,w,...}`, m 'a' any angle (the first and default way; arcs as wide as `w`, BELT_W, bends no tighter than BEND_MIN), 'r' round corners, 's' straight, 'c' curved. A point of P may have a 4th number: the way the belt goes there, in degrees (0 along x, 90 along y); `beltBend(Q)` makes the line out of it.
- Height (12zt1c): a belt stays level with where it starts (`BT.h`, over the ground of its start), only raised ground lifts it. Started = the wheel is height and Shift + wheel zooms; before the first click the other way round. `btReset` puts BT.h back to 0.
- Sections (12zt1f, `BSEC`): every run is cut in thought every 4 squares (`bscCuts`), nothing of it is saved. A click selects the section, Shift + click more of them (on any belt), Whole belt / Whole line in its menu; store, sell, speed work on what's selected (`bscDo`, `bscSpeed`, `bscCut` makes the real pieces); the handles (12zt1e) show for a whole belt only. Bulldozer: the section under the mouse, Shift the whole (`bscHit`). Test t30.
- Mecharis: belts, machines, extractors, vents cost nothing there (`mcfFree`: the items' `price` is a getter) and nothing a machine does pays; money only from orders, full ships (paid once, when full), favours, ranks, lessons (`cr` in MCO.goals). No Sell box there (noMec; one from an old save only gives career points). Ore comes by tube, by itself: `mcfLink`, `mcfTo_`, drawn by `mcfTubes`; the carried overland belts are gone, old saves are changed over in mcfLink. The first steps teach the ordinary belts, `lay()` in 13r6 says the next click.
  Machines with `def.io` give and take only at their openings (`N.io`, metres on the lot, `in`), the small old ones and all belts as before. The arrows (`bwList`) show both; `BT.T.io`/`BT.T.dir` = what the end in your hand has snapped to. A selected belt's handles = `BHN` (kinds e end, p point, + new point, t turns a free end): every change goes through `facRemake`, so the difference is paid or given back.
- Belt rubber and everything that lies on belts has `defines.NOSNOW` (13e3).
- Advanced parts = 13zw-parts.js: `PRTS` the goods, `PREC` recipes by kind of machine (dig, pump, forge, bfab, brefi, bcomb, manu), `PRAW[k]` raw pieces in one (every tier 1 part = 500; a new recipe must keep to that), `PMK` credits a minute a Sell box pays for one good (`prtDemand`, profile.prtMk; empty = `prtLow`), panel `FAC_KINDS[k].open`. A thing made of parts that is no recipe says so with `partUse(k,name)`, so the panel's list "For" knows it; items with `parts:{}`, RECIPES and RK_PART (07, rocket levels 6 to 10) are found by themselves.
  The old keys keep their place in saves, only their names changed: `chips` = Silicon wafers, `plate` = Metal sheets (Mecharis' plates are these too); the new ones are `mchip`, `mplate`.
- 13zy-parts-use.js: what is in the build menu (`hide` on the small Fabricator and Combiner: they stay in saves, Storage and blueprints), skills f7 Machines and f8 Oil & assembly, Mecharis' ranks for the big ones (MCF_BR in 13r5b).

## The economy: 13zz9-economy.js (header = manual; plan and measurements: tools/economy/PLAN.md)
- One price rule: a thing = its materials + minutes of work × what the rank that makes it earns. A new recipe on the machines gets its worth by itself (`ECO_W`); a new weapon, armour or potion from the lists there (`WKB` = seconds at the workbench; `wkPut`, `wkTick`, profile.wkq, three may wait; half as fast on a planet that has nothing to do with it).
- `FAC_GOODS[k].w` and `ITEM_WORTH[k]` of factory goods are getters: on Mecharis the old worths, everywhere else the home ones. Never assign them.
- Business: `BIZ` = steps of each machine or stall; `ITEM_BY[t].price` is a getter = `bizSum(bizOwn(), steps)` = 1,500 × 1.15^n, one count over both home planets, storage and diner workers (profile.eco.b). A new earning thing goes into `BIZ`. Several at once: `bizMany([types])` is what comes on top of n × price. `bizLab` refreshes the labels under the build belt.
- Away on another planet: Sell boxes go on at half of what they brought by themselves (`ecoTick`, profile.eco.r), the diner earns half (`awRate`).
- Corner Store: `shpAt(k)` whose goods, `shpQuote(k,n,shop)` what n bring as the price falls, `shpSell`, `shpSwap`, `SHW` tab. All cooked dishes share one falling price (`shpKey`). A thing made in no time must not be worth much more than what's in it, or it's free money: compare worth and materials of every recipe without `WKB`.
- Belt tests count pieces of ore: `ORE_PC`, `oreHas` in tools/belts/led.js.

## Computers: 13zx-computers (models), 13zy-computers (panel), css z-computers
- `dcomp` desk computer (6 styles), `dctrl` control desk (4; can hold Sell boxes back, rec.hold), `dsrv` server rack (4; each +20 % speed, up to 5). Right click opens Machines, Planner, Market (`cptOpen(k,page)`). All screens share one canvas (`CMSC`).

## Parts in the build menu
- Until Dec 27 some things in it cost parts; they cost coins now (items.md). Parts go into tools, the car, the rocket, better parts, and the market.
- Smallest line that makes a metal plate, built by mouse from an empty lot: Loader (iron), Smelter, splitter, two Fabricators (sheets, screws), Combiner (plates), Storage box, 7 belts; the first plate after about 25 game minutes, some 107 iron.

- 27 Dec, the user: the profession Builder is gone, the Manager has everything that was his (planet specialization: floors, doors, furniture, axe, the city's workshop), and Neon City's five skills are deleted (Master builder, Vending machine, Advertising, Fast lane, VIP card). `psFix` (12zs, once a save, `profile.psV`) turns 'builder' into 'manager' in `styles`, `spec`, `spH`; points spent on x1..x5 are free again because `SKILL_BY` doesn't know them. The vending machine comes with the first landing in the city (13zz-visit-builds). Management is a branch of its own now, where Neon City stood, open without Food level 1. Seven professions and the Completionist.
- Proposed for Roleplaying (cartoon), not made (music, 13zx-music-*): Street performer (passers-by stop from 10 m instead of 7, `ring`/7 in -5), Encore (the same song again tires a crowd half as fast, .45 in -5), Bandleader (`MUS.REACH` 9 to 16 m), Record label (two cassettes for the material of one, `CAS.COST`), Big jukebox (`CAS.SLOTS` 6 to 12).
- **The Automator's goals at home** (13zz9b, header = manual): `FAG.STEP` = twelve steps from the first Ore drill to an engine, each paid once (9,800 in all), in the quest list and in build mode; the line under a goal is the next thing missing (`FAG.lack(good)`: no machine · wrong recipe · a way in without a belt). A new step = a row there. `prtFrom` = the line in a big machine's panel: goods no belt brings, "no belt out". Test: tools/belts/goals.js (`FACRUN(secs)` = only the factory runs, no pictures).
- 12zt4b: a third belt laid from the closed side of a 2-way splitter makes it a 3-way one (costs the difference, one step of undo); test tools/belts/t31-grow.js. Goals after the metal plate: tools/belts/goals2.js follows every hint to circuit boards.
- Squash and stretch: big machines in `B.run` (13zx-machines, after cfg.act: `q`), Loader, Sell box and Storage box in `boxRun` (13zx-factory; started by `R.blink`, which a sale sets too).
