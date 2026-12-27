# The planets as games of their own (Bolon and Lumbra have files of their own)

Part of the project notes (index in CLAUDE.md). Newer lines stand further down and win over older ones; the headers of the source files are the manuals.

## All planets

- 12zw the planet kit `PW` (header = manual; tools/worlds/RULES.md = how a planet becomes a whole game of its own): careers with ranks, contracts, shop, workshop, collection, talk, marks, goals, all saved in `profile.pw[world]` (`PW.S(w)`). Every planet's mechanics go through it, so they feel like one game.
  Try it: tools/worlds/go.js (`GOTO('mining')`), tools/worlds/kit.js (`PWDEMO()`). Things bought or won away from home wait in `profile.pwBox` and arrive in the storage at home.
- The planets as games of their own (13c3-9, 13f1-9, 13g1-9, 13h4-9, 13m9*, 13n5g-k, 13n6*, 13om-r, 13r*, 13s*, 13t*): **tools/worlds/MAP.md** says what is where, the prefixes and the traps; read it before touching one. Before every update of the artifact: `sh tools/lead/lint.sh`, then `sh tools/lead/gate.sh TESTPORT PLAYERPORT` (lands on all planets).
- A planet that gets something new where an old save has something built: never delete it, move it (`cmpMakeRoom`, 13g6: lots with everything on them, connectors, things in the open; test tools/worlds/mining/oldsaves.js).

## The city (store)

- 13c Intergalactic Corner Store: a cyberpunk city all round (theme key still 'desert'; no water; storeV 6: lots for sale 4×4 to 10×10 tiles (`SIZES`, `AV_SIZES`); upgrading from v5 keeps the lot you own and everything on it (`storeKeepLot`), storage and credits carry over; storeV 5: fewer towers (~500 in st.sky), ~230 lots:
  round the districts and along both sides of every avenue). Towers: 5 neutral building styles (`TOWER_STYLE`: glass, concrete flats, steel panels,
  old brick, megablock; picture + separate light picture) × 2 neon colours = `TOWER_M` (10, `towerNeon(v)`); colour comes from light: `sizedUV(..,wash)`
  adds the neon's glow near the strips (top/bottom of each block, corners; `WASH_U` strength). `towerBuild` adds per-style detail (fins, balconies,
  ledges, fire escape, AC units, pipes), roof clutter, light-box signs sticking out (`LBOX_MS` atlas) and rooftop hologram adverts (`holoMat`). Windows are
  interior-mapped rooms (`towerRooms`, `ROOM_SPEC` per style: window grid, room depth, share lit; the hash seed is a `flat` varying, or interpolation noise scrambles it). Rocket car park downtown (storeV 7: 36 bays, 4 rows of `PARK_COLS` along `PARK_ROWS`): 'cpark' item (`parkMake`: deck bent to the planet,
  `parkTex`, landing plates, service posts, lamp posts, kerb, gate `parkGateMat`, control tower with a turning radar dish), `st.park`/`st.bays`, you land in bay P1 (`st.landing`), visitors' rockets come and go (`parkAnim`). For-sale sign pictures shared (`SALE_M`). Five avenues are great
  circles (`CITY_AVE`, `aveDist`; the planet shader's uDesert branch paints roads, pavements, puddles with the same axes); districts
  sit where two cross (plaza ringed by `ctower` things with screens, billboards `cboard`, lots for sale with `csale` signs bought with E,
  `storeSignNear`/`storeBuy`, one per player; `storeCheck` puts back changes outside your lot). The skyline (`st.sky`, ~1400 compact
  towers) and the ctower things are drawn instanced by `skyGroup` (towerBuild parts → InstancedMesh per patch+geometry+material;
  facades get UVs from instance scale, `sizedUV`), mounted by `skyTick` (`CSKY`), bumped into via `cityPen` (in fpBlocked); minis
  get a lite version. Drawing only what you can see: on its own planet the skyline is 54 patches (cube side 3×3) × full/plain versions (`skyGroup` cells;
  `skyCull` each frame hides patches below your horizon (`hzAngle`) and shows full detail only within `SKY_FULL` 130 m); `hzItems` hides items, walls,
  floors and lots below the horizon on any planet with R ≥ 60, and per-type beyond `HZ_FAR` metres; adverts redraw only if drawn in the last .5 s
  (`a.seen` from the material's onBeforeRender), ~12×/s, two per frame. Screens: canvases `ADS` (640×360) / `ADSP` (portrait), `adObj` with an LED sub-pixel shader, redrawn round
  robin in `cityTick`; `cityScreen` adds bezel/seams/catwalk; blade signs `BLADE_MS`. Helpers there are functions/vars: commit runs at boot
- 13c2 the iceberg in the city's lake (the user's rules: 60 minutes of drilling in all, shared by everyone, and it turns over; whoever is on it is thrown up and lands on the other side; back after 30 minutes;
  achievement "Berg Drill!" with NO description). `bergPlace(st)` puts the lake in a save once (`st.bergV`, `st.berg` {c,f}; from `storeState`), clear of avenues, plazas and lots. A lake with a 5th number (`[x,y,z,r,1]`) is a perfect round (03).
  `BERG.f` its frame while you're there, `bergXZ(d)` metres from its middle, `bergTopH(q,'ice'|'deck')` what you stand on (heights read off the models), `bergPen`, `bergRay` (camera), `bergPierH` pier and gangway. `BERG.S` {n turns, at, mine {r,s}} in STORE
  `neon-orbit-berg-v1`; shared: my seconds in `skillspend/<uid>.b` (so whoever writes that document keeps `...bergMine()`), the turn in `skilltotals/berg` {n,at}; no extra database rules. Everything shown comes from the clock: `bergPhase()`.
  · 13c2b looks (`bergBuild`, `bergShow`, `BGM` materials, `bergBurst` spray, lamps through the `potLamps` list, party colour on the water `uBg`, the city's neon in `waterMat` under `uDesert`). · 13c2c play: `bergStart/bergStop` (12f2's `drillHoldStart`),
  the flight `bergFling/bergFlyTick`, dancing `bergMoves`, tune `bergMusic` (on the same clock as the lights, `BG_BPM`), HUD `#bergHud`, `bergEvents`. Models blender/iceberg (`make_iceberg.py`, `make_deck.py`; `tools/pack_plain.mjs`), tune tools/music/berg_swing.py.
  Test: `bergDev(minutes)`, `bergDev('flip')`, `bergDev('back')`, `bergDev('ice')`
- The keepers sell at `SHP_X` = 10 times the worth (13zz9; the user's rule: only there in case no player sells it), swaps and things for storage too; they buy at the worth. La Crocante on Bolon (kitchen food) stays at 1.2.
- Market shops (end of 13c): a 'cshop' counter in front of every plaza tower (`storeShops`, added once per save, `st.shopsV`), kind `rec.shop`
  → `MSHOPS` (8 shops, one per planet/theme: name, icon, colour, keeper tint, greeting, `res` materials, `items` things). The keeper is the alien
  model with its green hue-rotated at the end of the fragment shader (`mshopKeeper`, drawn within 45 m). E at a counter (`mshopNear` in `fpInteract`)
  opens `#mshop`; prices `mshopResPrice` (`MSHOP_RES`, at least worth×15) and `mshopItemPrice` (price×6, at least 800); materials go to `profile.res`,
  things to this world's `state.storage`.
- The city as the builder's game: 13c7b (list beside you and labels over the rooms in build mode, `NCB.weak(u)`), 13c9b (`LIFE` = calls, inspections, festival; a new call = a row in `CALL`; test `LIFE.go('leak'|'fuse'|'parcel'|'lamp'|'insp'|'fest')`), 13c7 `ncbTaste` = what clients like besides (a new kind = a row in `NCB_RQ` too).

## War Zone (sparta)

- 13f Sparta (story world 'War Zone', id 'sparta', `live`): 500 m, `spartaNew()` makes it fresh on every arrival (arrive in 14; `spartaState` caches one for the sky copy and boot);
  `st.sparta` → planet `uDry` (sun-baked ground); safe spot 'ssafe' (plaza bent to the planet, 8 columns, braziers, glowing ring, `SP_SAFE_R` 13 m, `st.landing`),
  column ruins 'scol', boss ring at `st.spBoss`. Enemies aren't saved: `spartaTick` (loop) spawns `SP_N` (140) soldiers + one boss on arrival, clears on leaving.
  Models `spModel` share materials/shapes (`spInk`, `SP_MAT/SP_GEO`); only soldiers within 110 m (boss 160) are in the scene. AI: wander, chase within 18 m
  (boss 28) when you're off the plaza and not meditating, never step on the plaza (`spMove`), knock you back (`spBonk`); water shot via `ENEMIES` (3 hits, boss 30);
  beaten soldiers topple and respawn elsewhere after 40 s
- 13zx-sparta: soldiers (`SPX.K`), champion (`spb*`), plaza and ruins; its helpers (`zxKit/zxGeo/zxMesh/zxInked/zxLod`, `zxJobs` = shapes made during the flight) serve 13zx-maze too: walls as real blocks near you (`MZXK`, `mzxLay`, `mzxTick`; the plain boxes stay for far, shadows and camera), landmarks `MZX_LM`,
  what monsters do when left alone (`MZXM`), the Red Monster's moods (`MZXB`). A test browser empties `miniContent`: the real one is `window.__mc`.
- War Zone, newest: 13f9f the enemy's generals, one a campaign from the second on (`WZT` = the trick his soldiers know, test `wzGenDev('umb')`) and the order of the week (`wzWeekDev(n)`). `E.gbr` = a blow no guard holds; a new kind of blow of a soldier goes in BUSY and ATK (13f2) and HIT (13zx-weapons-d-guard).

## The mine (mining)

- 13g Mining facilities (story world, `live`, saved under `MKEY`, `st.mineV` 2): 140 m, real land with an open pit and a cave system under it.
  Everything comes from `st.mine.seed`: `mineRaw` (height at a direction: warped ridged mountains, ledges, dunes, level round landing/water/exits, the pit with
  one road winding down it) → a cube of heights (`mineField`, 6 faces of `MINE_N`², filled on demand; `mineTex` cube texture) read the same way by `mineH` (JS)
  and `hillH` (planet shader). Caves are a distance field: `st.mine.segs` {a,b,ra,rb} (metres from the planet's middle; a hall has a==b), `mineCave(p)`,
  flat floors .55 r under the axis; `mineFree(p)` = how far from rock (land and caves together), used for the mesh, walking and bumping, so there are no gaps.
  `mineMesh` (surface nets, a generator; blocks round caves, pit and mouths) also carries the ground of round patches `st.mine.mouths`, which the planet shader
  leaves out (`inMouth`, `uMo`). Heights and mesh are worked out during the flight there (`mineJob`/`mineWork`, 5 ms a frame), shared by seed. Map helper: points
  are laid out round the pit as [x, y, depth]. `groundH`/`fpBlocked` are wrapped (`mineFloorAt`, `minePen`, `MW.spike` stumps); `MW.inT`/`MW.deep` (0..1) =
  underground: daylight, sky reflections and hemisphere light fade (13e), lanterns shine at full strength (`LIT_MINE`), mushroom clumps are lamps too (`MW.glow`).
  Look: planet shader's uMine branch (also compiled with `MINE_CAVE` for the cave mesh, `mineCaveMat`); its patterns are look-ups in a 64³ texture (`mineN3`:
  r noise, g cracks, b id, a stones) with the mip level worked out by hand (`P3`), cheap and no shimmer. `mineShade`: coarse land on layer 2 that only casts shadows.
  Tests: /tmp/tests/mgo.js (MGO, MP, MFLY), mwalk.js + mw1-3.js (walk every passage), mleak.js (holes, sky painted magenta), mrim.js (seams round the mouths)
- 13g9g the mine from the player's side: `cmpMap` draws the level's passages in place of renderMap while `MW.inT`; `cmpWhy(text)` just before a hurt() names what did it, so every new danger there needs one. A right click on a motherlode is dynamite, the pickaxe is left click.
- The mine for the miner (27 Dec, tools/playstyles/miner.md): 13g9l ore he digs gives career points (bounded: `S.opb`) and the glowing vein of the next level's ore (`mgvDev()` starts one, `MGV`); 13g9m "Again" after a pour; the shop's "sell all but what contracts need" = `D.shop.keep` / `rest()` (12zw, filled in 13g9);
- **No two shifts alike** (13g9n, `MSM`): the ores of Levels 1 to 3 change places among the untouched veins (`home`, `seams`, `mixed`; as many veins of each as before, so lumps differ by a tenth) on landing and when he comes back down after 3 minutes; the gas of Levels 1 and 2 moves. The glowing vein's turn (13g9l, `mgvPick`) now brings six things: glow, nest, gas, thief, bone, sack; never the same twice in a row, small ones every 1.7 to 2.6 minutes below, a glowing vein keeps 4 to 6. Rushes: double, soft rock, geodes (`MNF.rush.k`).
  Tests: tools/worlds/mining/play/small.js (`ATV(1)`, `MSMALL('gas')`, `TOSM()`), `msmDev(kind)`, `MSM.next=[kind]`, `msmShuffle()`. `life.js` goes to them.
  13g7c the camp's railway, one cart to ride furnace, lift, assay office (`MRY.go(0|1|2)`, points `MRY_P`; the track itself is `mnTrackOf` of 13g3, also used below ground). Whoever moves a building of the camp looks at `MRY_P`.
- The mine, newest: 13g9j Boris the worm (`borDev('come'|'leap'|'feed'|'end')`), 13g9k cave-ins (`mnkDev()`). Mecharis' town: 13r8c wishes of the robots, 13r8d the town's thanks, 13r8e Penny's goods. The city: 13c9c traffic (`NCR.go()`). At home: 13zy-use-open doors and drawers, 13zy-use-small books, screens, clocks (tests tools/build/open.js, small.js).

## The Maze

- 13h2 Maze: the map is dark until walked (`MZF`, `mzFogShow` round the map render), vines `mzVines` (decoration). Walls `MZ_H` 8 m, 88+28 monsters
- 13h The Maze (its own story world, id 'maze', outermost ring; split from War Zone, which is now always Sparta. `mazeState()` keeps the one in the
  sky, you land on that one, `st.used` makes the next trip a new one; `mzMini` draws its walls on far copies; whoever had War Zone before the split
  has it unlocked: `mazeSplit`/`profile.mazeFree`): 200 m,
  cube-sphere cell grid (`mzGrid`, `mzCarve` seeded DFS + loops + rooms), instanced stone walls `MZ.wg` (camera ray list in 05), `mazePen` collision,
  purple monsters (`models/monster.glb`, from blender/purple_monster: anims Idle/Walk/Crawl/Sting/Bite/Jump/JumpBite, SkeletonUtils clones,
  modes wander/chase/attack/jump/wall lurkers), treasure 'mzchest' at the antipode. Its body: 13h1 (feet planted like a spider's, health per part: legs, tail, head come off). 13h3: halls with landmarks, monoliths (random buff or debuff), chests in dead ends
- Maze: the monsters take turns (`mzTurn`, `mzRanks`, 13h1), the order of the depths `MZRN.ord`, twists `MZRN.TW` (13h4), over the top of a wall `MZW` (13h1b); a test player tools/worlds/maze/play.py. Lumbra: 13ot falling stars, 13ot2 dream rooms. The diner's dishes: 13n5f6 (`RSL.rank/hot/dishTip`; a card from the diner goes through `RSL.say`).

## Atlantis

- 13m* Atlantis (story world 'atlantis', R 160, `live`, one island at the north pole, the rest is sea up to 60 m deep; made fresh from a seed, nothing saved but
  `profile.atlF`/`atlN`). In creative mode and the test copy every finished story world is open to fly to.
  · 13m the sea: `atlRaw/atlCity/atlDepth(d)` (depth of the floor; `atlDir(u,v)`/`atlUV` = metres round the city's middle `ATL_C0`), `atlField` cube of heights shared by JS and the
  planet shader, `atlTop` (the surface seen from below), `atlLook()` (fog, rays, colour under water: uniforms uUw.. of farBlur in 00), `atlWork(ms)` (everything is made
  during the flight there, 7 ms a frame), `atlCull` (city in chunks: full copy near, plain copy far and for shadows), `atlRay(o,dir,len)` (distance to the city's solids).
  Light under water for every lit material: `seaSun`/`seaAmb` (SEA in 00, caustics `uCau`).
  · 13m2 the kit: `atlBuild(u,v,yaw,y,seed,o)` → K with walls, columns (d/i/c/p/s), arches, steps, beams, gables, tiles, crystals, rubble… (solids are collected on the way); `AM`
  material ids, `atlStone` GLSL (weathering, algae, sand). 13m2s statues (`atlSculpt(K)`). 13m3 the city: 17 quarters (`ATL_BLD`), wrecks (`ATL_WR`), `K.chest`.
  · 13m3a alive: Heart (`ATLA.heart`, beats through the crystals), orrery, lighthouse beam, smokers, `atlBubble(p,n,spread)`, glass helmet `atlHelmet`, dive lamp.
  · 13m4 plants: 16 kinds, ~13,800 sown, the near ones streamed into instanced draws; clams shut when you rush (`k.g`). 13m5/13m5b 25 kinds of fish (`FSH.sc` schools: S.P/S.F/S.L arrays,
  fear, hunting, day and night). 13m6/13m6b giants (`GNT.list`: whale squid croc mega asquid sword; states in `G.mode`, `GNT_DO[kind]`, stats `GNT_IN`, `gntHit/gntDie`,
  skin in `GNT_FS`, body motion in the vertex shader). They leave you alone within 46 m of the island (`gntMe`). Whales dive and eat squids by themselves.
  · 13m7 what you can do (E: `atlReach`/`atlUse`): 12 chests, pearls, the Heart (heal + buff), holding on to turtles, mantas, dolphins, sunfish and whales (`ATL.ride`), sounds
  (`sounds/atl-*`, tools/atlantis/voices.py), the map under water. The water shot is a straight jet of bubbles under water (`wgWet`, 12y). `swimV()` (11): Shift swims faster.
  Test helpers: tools/headless (atlin.sh, atl0.js, gfilm.js, fight.js…).
- 13m5a-atlantis-skins (header: the file format) + 13m6c: the sea creatures come from `models/far/sea_<name>.bin`, made by `python3 blender/atlantis/make_sea.py [names] --view <folder>`; rebuild after changing one. The old shapes in JS stand in until a file has arrived. `seaSleep` frees their pictures when you leave, `seaWake` brings them back in flight.
- 12q9b oxygen (header): 45 s a breath (`OX_LUNG`, the user's rule) plus `oxTankCap()`; `oxUnder`, `oxPause`, `OX.free` = air where he is; bubbles `oxBub`; other avatars `st.ox`.
- 13m8 water gear: `OGD` the things, `OGV` the numbers, `ogSet/ogWorn/ogAct/ogWear`, saved in `profile.dive`; armour and gear never together. 13m8b looks (`OG_TP` body, `OG_FP` first person). 13m8c the remote (`SEAC`), `RECIPES` with `at:'sea'`, finds `SEA_GET`, air columns `SEA_WELLS` (check: tools/headless/dvwells.js), the tent.
  Models blender/dive, icons `python3 tools/headless/dvicons.py PORT [key ...] --put`. `ogGet(name,cb)` calls back at once when the file is there: never pass a callback that asks for it again.
- Atlantis, more: 13m9j Granny Moss the turtle (`ATXG`, `S.gran`; she needs `S.loop=null`, or 13m5b moves her while you're away), 13m9k currents (`ACU`, `atxCurAt`) and storms (`ASTO`, test `stormDev(1)`), journal plants `ATX_PL` 13m9c, drawings 13m9d; the submarine blender/sub/make_sub.py (its header names the moving parts).
  Inkwell: 13s9h the word on the street = a row in `INR.word`. First steps of a new game: 13e5 (`firstSpring`, `FST`). Bolon's stand-in player: `WORLD=bolon [CREATIVE=1] python3 tools/worlds/pip/play.py WEBPORT minutes out.txt [setup.js]` (tools/worlds/bolon/person.js); AUD doesn't run a shift: pass {each:t=>BRC.tick(.05,t)}.
- The submarine, 13m9l to 13m9q (headers = manual; model blender/sub/make_sub.py): `atxS().sub` 1 told of · 2 at the jetty · 9 yours, `atxS().sup` = the parts that are mended; tests `subDev(1)`, `subQuest(stage,{parts})`, `subVisit(kind)`. A new material on the giants keeps the cut-out for its cabin (`gntMat`, wrapped in 13m9q). Whatever sits in `fp.board` must live through `enterWorld` with `fp` null.

## Inkwell (noir)

- Inkwell: 13s9e the stage magician (`INRM`): a trick = a row in `INRM.TR` made of phases from `INRM.PH`; 13s9f the chase over the roofs (`INRX`). Tests tools/worlds/noir-you. Never preventDefault on pointerdown in a dragging game: the browser then sends no mousemove while the button is held.
- Inkwell: no new lot on streets, the square or in houses (13s4, end: `lotWhy`). A followed one, prints and strays walk `INR.way` (13s9d), which goes round what is solid (`round`). `INR.first()` (13s5c): somebody or a clue right in front comes before the chair or cat beside it. A panel over which letters must stay quiet: add its id in 13s5d (`keysHold`). A player with real keys, mouse and clicks: tools/worlds/noir-you/foot.js, footcase.js, footroles.js; checks of ways and walls: ways.js, walls.js.
- Inkwell: a new kind of case 13s9g (`C.kind`), stake-outs 13s9j (`SKO`; `INR.lens.show(title,{paint,down,end})` = any drawn scene in the lens panel), small surprises 13s9i (`INREV.dev('word'|'rumour'|'sky')`, a new rumour = a row in `RUM`); `INR.busy()` = a chase or a fare is on, `INR.cr(text)` for labels with a sum.

## Mecharis

- 13r8c a new kind of wish = a row in `MCWK`; 13r8d `mctHeart(n)`, `mcrOn('party')`; 13r8e `PNY` = the deals of the hour. A `PW.mark` with `map:1` = only on the big map. 13zy-use-rides: rides at home, a closer look at pictures (`RID`, `CLO`). 12w-lot-grid `BACKED` = things that turn their back to the wall until turned by hand. The Diary's people and creatures: `DCF` (13zy-diary-folk), portraits tools/diary/portraits.js.

## Newest, all planets

- 12zw: a tab with `hid()` hides itself; `PW.hand(w,c)` = who hands a contract over. In the mine money goes through `mcPr(k)` (13g9, never `mcW`). `BOR/MNK/CMPR.wait=9999` = no worm, cave-in or runner during a test.
- War Zone: 13f9g `WZH`, what happens between the places (a new one = a row in `HAP`, `wzHapDev('drop'|'cook'|'duel'|'match')`); helmets = a row in `HATS` (13f5b); lights after dark 13zy-war-places2 (`lamp:1, lh`).
- War Zone, trophies for home: 13zy-war-trophies (a general = a row in its `G6` and `ids`; lic `wz:<album id>`, sent home once by `wzTrophy(album id)`). A soldier's weapon hangs on a bone of its own, `wL` (his shield on `shd`): `P.sc('wL',.001,.001,.001)` = empty hand; 13f9g `free(E,on)` does both, `E.lean` = leaning on the spear, `E.play` in a clay dog (13f3) = a tame one. Test player from rank 8: `play.py WEBPORT minutes out.txt [at.js] tools/worlds/sparta/rank8.js`, at.js = `window.AT={k:campaign-1,t:places taken}`. `SHT` is a name of the game's: don't put test pictures there.
- Atlantis: contracts 13m9i: `tpl` + `ATX_WHERE` (where to look), `on:atxChore, end:atxChDone`.
- Mecharis: speaking tube 13r8f (`MCTB`), golden pieces 13zy-mecharis-golden (`gldDev()`), `MCKIN/MCAT` = kinds of goods a rank asks for, `MCFX.dance` = machines on the beat.
- The city: 13c8b furniture in houses shows from 8 m; `ncbShell/ncbLotValue` = what a house is worth (`c.nv` 2: once a save).
- The city pays materials (`ncbLotValue`) and its grant (`ncbValue`) at the lowest price he has ever had (`SPZ.sold`): with the usual price a Manager got three times his materials back, and another specialization on one's planet made the district worth twice as much overnight. `ncbS().vc` = `vp` has been reckoned anew once.
- Robots of Cogtown who come home with you: 13zy-robot-home (header = manual; `rbDev('porter'|'hand'|'sweeper'|'lamp'|'courier')`, `rbDev('dusk'|'night'|'day'|'off')`), saved in `PW.S('mecharis').hm`. A new job = a row in `RBJ` and `RBJN`, a little scene = one in `RBSC`. At home they are drawn with a set of their own: anything that uses MCR, MCLIFE or MCSP there must run inside `rbIn(f)`.
  What they bring is a tenth of what the factory sells at most, all of them together (`N.led`, fed by sales only). `facPrice` uses up the market when asked: for a look at a price take `FAC_GOODS[g].w`. Their charging place 'mcnest' (13zx-robotnest, five styles) keeps nothing about them.
- **Rainbow film in Sparta** (13f7c, `wzRainbow`): seven talking shots, then one last shot like in the user's video: `grade(1)` = cold light (a CSS filter on the canvas), you at `p2` behind on the left, the general big on the right; `endT` turns your head (`P.yaw`, `P.pit` through zenSt), closes your eyes halfway (`uLid`, 12s-little) and moves your mouth 1.2 s; then black (`grade(2)`). `done` puts everything back, also when it's skipped. Film strip: tools/worlds: `wzRainbow(general)`, then `CIN.i`/`CIN.t`.
- The Maze above ground (13h `mzCarve`, 13h9b `MZRcarve`), the user's rules: a way one cell wide goes round the Red Monster's hall (`C.ring`), no other wall touches his, the maze opens onto it on all sides (every 9 m); no dead end without a chest in it (`C.ends` = those that get opened), the Depths too (13h4). `mzRmV` 2 = rooms planned with that; raise it when the plan of rooms changes. Test: tools/worlds/maze/ways.js `WAYS(12)`.
- Market planet: every lot you own has a pin of its own (`pinLots`, 08; id 'lot:<lot>', fixed: only hidden, never removed).

## Atlantis, 26 December

- 13m9r the strip at a machine: `ATX_STRIP[id](m)` → [words, share, seconds], says goal and count at the nearest unsolved machine, never the answer. A new machine needs its row there.
- 12zw: a contract's `can(c,S)` = it can still be done. Asked when the offer is made (`c.tp` is set by then) and every half second: an offer that can't goes off the board. Atlantis: `atxCan`, `atxLeft(kind)` = what is left without what taken contracts will use. Giants (`ATX_COME`) never count and are never asked for. The loop over ranks 1 to 10 and 0 to 60 notes, 32,450 offers, found none that asks for too much.
- The mark for a note (`atxNewFind`) says whose it is; a camera = only its picture is missing. Third notes of plants: at night, or below 38 m (he may hang 2 m above, `atxDark`).
- Marks to the nearest thing an errand asks for (end of 13m9i, `short(k)`). 12zw: two marks at the edge never lie on each other.
- Air: the bar goes red as soon as the way up (2 m a second, measured 1.8) is longer than the air (12q9b `oxHud`). Bubbles in first person come at the sides (`ATL.brS`, `OX.vs`): in the middle they covered what you look at.
- `atxNear`: a spot of a machine looked straight at may be 1 m further away than its reach, or a coral before it takes the click.
- Workshop 13m9s: fins, lens, air, cells, prop; `atxUpK(id)` = the factor. Rank pay cut to 27,000 in all; pearls `atxPearlPay()`; a chest opened again pays 40 %.
- Speed: the city's stone (`atlMat`, 13m2) was half of the frame. `atlPre` draws its depth first (a child of every patch, 13m3 `atlFlushJ`): -25 %, the picture stays the same. Its patches lie at the planet's middle, so three.js can't sort them by distance. No grain on Low (`uBp`). To find a dear thing: hide the children of the scene in halves and time STEP + readPixels.
- Submarine: `body.insub` puts the bag bar small into the corner (dials); rain rings are left out inside the hull (`uHl` in 13e4's splash shader).
- Tests: a helper that fills the lungs every frame hides every fault of the air bar: turn it off before looking at oxygen.
- **Pip, not the same day twice** (27 Dec, 13t2b): `PIP_TW` = twists of a job (first time plain, then never the same twice in a row), what they pay stays the same (J.max = J.of). A job comes back after `PIP_OTHER()` other jobs (0 at rank 1, 4 from rank 4 on), at the latest after three times its rest (`pipRest`). His orders ask only for goods `pipGets(k,n)` says he can have: in the bag, growing or seed in the bag, sold on a planet he has been to, cooked at a station he owns.
  Kit: `board.again:n` (12zw) = n other templates first (history `B.h`). Tests: tools/worlds/pip/twists.js (`TWISTS()`, `TWIST('weed','legs')`). Same bot, 30 minutes each: jobs paid 5,830 before, 5,318 after; the same job again after 2 to 4 others before, after 4 and more now (rank 3).
- **Pip's planet, playing it** (26 Dec): while a job runs its marks come from `pipJobMarks(J)` (13t2): `J.mk()` if the job has its own (well, barn, turkey), else the nearest place still to do when it's more than 2.6 m away. Two mouse buttons on the screen: `pipPad()`, `pipPadLit(e,l,r,me)` (whistle, show). `w` of a job = the seconds it's paid for: keep it near what the job takes with the walk there.
  Test player: `RANK=1..10 PICS=5 python3 tools/worlds/pip/play.py WEBPORT minutes out.txt tools/worlds/pip/rank.js` (PICS = a picture so many seconds into each job and film).
- **What the sign says is what a right click does**, on every planet: the pebble for the well and the other little pokes (13zy-use-poke `own()`) and opening things (13zy-use-open `other()`) only answer when their own sign is the one shown; a planet's job that runs must be named in both (`PIPJ.on`). Before, a right click at Pip's well while watering threw a pebble and the can stayed empty.
- **New Home begins in spring** (13e5 `homeSpring()`, called by createNewHome, 14): whole days are added when you launch, so the season is right and the hour stays. `firstSpring()` can't do it: New Home has no orbit yet then.
- First hour on New Home by hand (tools/worlds/new, `UP_PORT=`): axe to landing about 3 min for the stand-in, lot at 4, house right after; fields, fruit trees and farm animals push tufts, sticks and pebbles aside (`weeds`, 13zy-car-build); until `profile.qHouse` the labels (Restaurant, Store …) stand behind the roof in Structure (13n5f8).
  First dish: Food level 1, an oven (no electricity), an omelette (chicken, dairy cow, onions and peppers set to inventory with U). The microwave needs electricity (₵1,500), Humita is learned on Bolon.

## Playing planets as a stranger, 26 and 27 December

- What a newcomer goes through on each planet stands at the end of its `tools/worlds/<planet>/PLAN.md`. Tools in `tools/worlds/stranger/`: `signs.js` (does a right click do what the sign says; reads `#bpTip`, Inkwell's `#inrTip` and the Maze's `#mzTip`), `people.js` (does anybody walk in walls), `marks.js`, `fly.js`, `pl.py` (a player from the command line: `UP_PORT=8792 python3 pl.py setup`, then `key:b go:2 xy:640,360 rc tip ui shot:a`; pictures in `PICS=`).
- **While flying, the global `R` is still the radius of the world you left**, and the next one is prepared then (`worldWork`). Whatever is prepared must run through `stepR(radius, job)` (13n), or floors, ways and walls are worked out with the wrong size: in Inkwell 4 of 10 floor spots of the bar stood in walls. A page that starts on the planet doesn't show it.
- Signs at the edge: pins (08) and marks (12zw) go through `hudKeep` (clear of map, goals, bars) and `hudApart` (never on each other). No pins in the Depths.
- The general quests (12q8) must not stand over a planet's own first goals: 'store' waits for rank 3 there, 'champ' isn't shown in the War Zone.
- One mark at the edge for the thing the goal names, not for another one. City: `NCB.rentBox()`; a finished commission's mark goes to the client.
- Mecharis: `icDraw` (12zt), `BT.soft` = straight belts (12zt1c), a walk's `until` (13r8). Inkwell: `INR.see(a,b)` = no wall between, `myRoom(p)`.
- A blow can be `mild` (`hurt(d,{mild:.12})`): what it costs in hygiene and comfort.
- A new game has ₵4,000.
- After `stepR` (27 December): Lumbra reached by a real flight has the same parts, walls and places as opened directly; Atlantis the same ground and walls. To fly in a test: GOTO("nhome") first (it ends the title), then STFLY.
- Inkwell's other hats (27 December, wip-ink), measured with `footroles.js` at ranks 1, 3 and 8 against the planet's fair pay (100 a minute at rank 1, 166 at 3, 600 at 8): a page about 2.5 minutes, `INR.fee2` = 2.1 minutes' pay; a song and a show about 1.1 to 1.5 times fair for faultless play. Contracts of every hat add about a third (each pays .4 to 1.3 minutes' pay for what it asks): the board refills at once, so a dear contract doubles a job.
- Reporter: `S.sf.L` always holds three stories (no waiting for tomorrow), `S.sk` the last 14 kinds, `S.sp` the last 3 people; `S.st.lf` = milliseconds left, counted only while you are on the planet (old saves had `dl`, a time of day). 20 kinds of story in `INRN.ST`.
- Ranks' `gets` are read for the hat worn (`GETS` in 13s9b). Bills and set lists promise `pay * INR.nameK()`, what is really paid.
- The story's end: `film(k, done)` in 13s9d (cinPlay); money and `S.end` are saved before it starts. Repeat it in a test: `delete INR.S().end; INR.S().sty={n:7,st:0,day:0}`, rank 9. A film needs drawn frames (`pl.py dr:1`) before a picture is taken.
- `inkBench(st)` (14, every load): Slim's bench off the way into his alley, once per save trees off the streets (`st.inkB`).
- Corner Store: ready dishes (popcorn, omelette, cheeseburger, fish & chips, ten times their worth) on top of Pip's Farm Market's list (13p), 70 m from the landing; the plain apple (₵10) was there already.
- **Pip, 27 December** (rank 10, `play.py` with real keys, a stand-in who never idles and nearly always gets three stars, 30 minutes each): jobs alone 840 a minute; everything but the one-time festival 1,160 (list read every 4 minutes) and 1,350 (every 45 s). A dozen apples from the bag paid 4,940 to 6,500: orders for goods now pay cash x (1 - .055 a rank above 1), points too; not measured again. The board gets stuck on orders for goods he hasn't got: three contracts in 30 minutes. `window.LISTW` = seconds between two looks at the list.
- Pip's birthday (13t6 `pipCake`): every tenth day from the seventh after you met (`S.b0`, real days) a cake stands in the yard all day, candles once (`S.bc` = the day). Test: `PW.S('pip').b0=Date.now()-7.2*864e5`. While a job runs (`PIPJ.on`) no other sign answers and the pins are hidden; somebody else's plants don't say what they'd sell for.
- Played from an empty save, minute by minute (27 December): tools/playstyles/explorer.md (Atlantis) and roleplayer.md (Inkwell). A current (13m9k) must not begin within 15 m of a place he has to reach. Marks for portrait and crate contracts: end of 13m9i. A contract row with `can` leaves the board when it no longer fits (Inkwell: the hat, 13s9b).
- Atlantis: the shell telephone (13m9t, `dvshell`, rank 3) opens the contracts with `PW.open(w,'contracts',{far:2})`; `board.tel` (.4) = the share of the ₵ a contract taken that way loses, points stay whole. Without it he earned 505 a minute, twice any other trade. A picture that a contract asks for pays half its own price (`atxPicK`, 13m9c). New Diary page 15 XP, first landing 60 (13zy-discover-xp; what an old save has counts as given).
- Inkwell: from the third ordinary case on `INR.brief(C)` (13s7) is true: short talk, the first open question comes with the right click, pay for 4.3 + 1.05 a suspect minutes instead of 5 + 1.2 (`mins`, 13s6c). Story cases (`C.sty`) stay long. Naming early (`INR.soon`: two clues against the same one): half the fee, a wrong name costs a quarter. A page for the Blot has `o.f` 0 two voices, 1 a second witness, 2 a thing to picture (13s8, `INRN.W2`, `INRN.PIC`); `INR.stops()` = what is still open, in any order. A new story needs a W2 line and a PIC.
- Pico (13m9f) lies in front of what you want to pick when you don't aim at it: a stand-in must aim first, or close his talk.
- Corner Store, big lots (13cb-big-lots.js): `BIGL.S` = 16x16, 14x14, 12x12, 18x14, 16x14, placed once per save after the city is made (`st.bigV`), background flats (skyline) make way, nothing else moves; 162 ordinary lots stay for sale. `one:1` on the lot = one floor: a change with a wall, floor or thing on an upper storey is taken back by the wrapped storeCheck; roofs and a high room are allowed. One big and one ordinary lot may be owned (storeBuy). Tests: anything with a lot that a second script deletes looks like storeCheck throwing it out; look for your own leftovers first.
- **One click a round** (12zw, contracts page): "Hand in all" (from two that take something of what you carry), "Take n" (as long as there's room; never those with a clock) and, where the shop has `keep`, "Sell: all but contracts" stand beside the headings.
- **War Zone, bounties and arena** (13f9i): `BTX` = what is different about a wanted one (kept in the contract as c.kd, place c.pl; `c.x` is the kit's own, extra progress in PW.prog: a word there and the contract never ends); those with a condition pay `BTX_PAY` (.82) for him and the rest only when it's kept, so never more than before. Arena waves: `arWave(A,n,lv)`, soldiers of one kind with as much health together as the plain wave (`wzMix`) and another side each time; three more cards. Test: `wzBtxDev('flee')`, `WF.arena.nx='swd'`.
- **Lumbra orders** (13oq3): `LXTW_OK` = twists that fit a scene (legs, air, row, big, blink), kept in c.tw; first time plain, then never the same twice; `board.again:5`. Test: `luxTwDev='legs'`. **The Snuffer** (13od): openings = the hand after a pinch, his fist while the bell sticks in the floor, 2 s dizzy when you jump his arm, the breath; where he can be hit he glitters. `BOS.ft` counts the fight: from `BOS_TIRE` on he gets tired (`bosTr()` 0..1): longer openings and rests, up to 3 times the harm there.
- **Corner Store, the other players** (13cp0 to 13cp4, 13zzz-players-use; made-up players, user's wish): `NPL.L` = 24 {id, nm, sh, k shop|restaurant|hotel|zoo|park, st trade, lv, w x h}, each on a lot of his own (`state.lots[k].npc`; an ordinary one or one of two big ones, three big ones stay for sale). What stands there (13cp1*, plans written with the kit K) is the game's own walls and furniture, put into state when you come near and taken out when you go; `toJSON` on state.* leaves it out of every save. **Anything that loops over state.items/walls and means "the player's": skip `state.lots[r.lot]?.npc`** (done: facIndex, powerList, needThing, labCropAt, ripeAt, the finders in 13zzz, racks).
  Tests: `NPL.on1(id)` stands?, `NPL.fit(id)` = remarks on a plan (things in walls, in each other), `NPL.off=1` nobody. tools/worlds/store/players/README.md.
- The other players' prices: `NPL.price(p,k)` never below 1.09 x worth nor below any buyer in the game; what they buy at most .945 of the cheapest seller. After a change to prices, orders or worths: `tools/worlds/store/players/proof.js`, `PROOF()` must say bad 0. Dishes are only eaten on the spot (orders pay more than a menu may cost). What was bought from them counts in `profile.npl._g`; your own store pays no profit on it.
- Their day (13cp2): `NPL.day(p,t)` from the clock alone, slots of 6 minutes; `NPL.shift` (ms) moves it for tests. At most 9 are drawn, only where a place stands or in the car park (bays 2 to 25 are theirs, `B.npl`).
- Little with another mouth than the grin: the skin painted round the mouth now stops at the eyes (12s, `ey`); before, it ate the lower half of them on light skins.
- Speed of the other players' places (13cp1g): nothing of theirs is edited, so near by too everything that stands still is one mesh a kind of material (floors and outside, walls, doors shut, rooms, upstairs); rooms are drawn from 4.6 m on (glass houses 9), upstairs only inside. What moves is noticed and left out (`NPL.mvd` lists it). In front of a place some 350 to 480 draws instead of 740 to 1,190. `NPL.mgOff=1` shows the real things: a picture with and without must look the same.
- Light on them (13cp1f), no real lamp: a layer before the walls, on the ground and on the roof that multiplies what is there; lit rooms painted behind the windows, fading from 4.4 to 2.4 m; bulbs or neon along the eaves. A front too dark: `BOOST`, a black one: `DARK`. `NPL.rooms(P)` = which squares are inside; no box for a shop means that a wall is missing.
- Their caps and woolly hats sit higher (`hatUp` in LOOK, 09 dressHat); the player's own stay as they are. Rugs: `Q.rug` (13cp1a).
- Pictures of all of them: tools/worlds/store/players/people.js `SHA(id)` by day, `SHB` at night, `SHC` inside.
