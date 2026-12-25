# Working on Little Orbit

A Sims-like building game on a tiny spherical planet, in a 1930s rubber-hose cartoon style, built with three.js
(r160) as one self-contained page. It is published as a claude.ai artifact
(slug 6a952877-fb93-4380-b988-e4069b27e447) and kept on GitHub (NicolasBienz/Little-Orbit, branch `main`).

## Rules

- Never edit `index.html` or `game.js` directly (both are generated); edit `src/` and run `python3 build.py`. Commit them too.
- Find code with grep in `src/js/` and read only the section you need (files have long lines).
- `src/js/*.js` are concatenated, in file-name order, into one module, `game.js`; they share top-level scope.
- Builds (build.py): plain = the test build in the repo root (index.html + game.js, using models/, images/, sounds/, fonts/, vendor/ as they are); `--release` = the game for players in `dist/`; `--artifact` = what goes on claude.ai, in `dist-artifact/` (models, pictures and sounds packed as base64 in `packs/*.json`, because claude.ai answers 415 for `.glb`). dist* aren't committed.
- `DEV_BUILD` (00) is false in every build, also on claude.ai (the user's rule: normal play gives nothing for free). Only the test copy made by `tools/test_build.py` switches it on (endless credits, all skills, all finished worlds); `DEV=0 python3 tools/test_build.py` = the game as players get it.
- The game's files are fetched by `src/loader.js` (`ASSET`, see its header): models and pictures before the game starts, sounds and far copies in the background, the boss song only when wanted.
  Models: `models/*.glb`, listed in `models/ORDER`, read with `loadModel(name, ...)`, then `MODEL[name]`. Sounds: `sounds/*.mp3` (64 kbps mono), `smpLoad`/`sample`.
  Pictures: `images/*.webp` (playstyle badges `ps_*`, Exploration skill pictures `pk_*`, rendered in `blender/playstyles`; item icons `ic_*`; Diary portraits `dc_*`), `imgUri(name)`. A new file is picked up by the build.
- Saved data goes only through `STORE` (00; never localStorage directly): `STORE.get/set/text/put`. A desktop version puts save files behind it with `window.orbitSaves`. Never rename a save key.
- Nothing may be loaded from another site: three.js is in `vendor/three` (r160, the addons used; a new addon must be copied there), the menu font in `fonts/`.
- The artifact holds 64 MiB in all, at most 256 files a publish; build.py prints the size and stops if there are too many files. The copies that go online carry no comments (`slim` in build.py); after `--artifact` run `node tools/check_slim.mjs game.js dist-artifact/packs/code.json` (same code, token by token).
- After building: `node --check` on a **.mjs** copy (`/tmp/m.mjs`; on game.js itself it misses errors), test in headless Chromium, `python3 build.py --artifact`, then republish the artifact with publish_files (every file in `dist-artifact/`, `mode:"replace"`;
  get its live version with get_artifact; it may be shared, so pass shared_live as it says) and push.
- When telling the user, say "updated the artifact", not "published".

## Setup in a fresh workspace

`sh tools/setup.sh` from the repo root: installs the glb packers' deps, Playwright's
Chromium and Blender (`bpy`, at `/tmp/bl/bin/python`), builds, makes the test copy and serves it on :8765.

Each change after that:

    python3 build.py && python3 tools/test_build.py && node --check /tmp/m.mjs
    python3 tools/shoot.py /tmp/a.jpg --js "<setup JS>"      # look at it; prints page errors
    git add -A src index.html game.js models images sounds fonts vendor blender tools && git commit -m "..." && git push origin main

- `tools/test_build.py` writes `/tmp/t` (links to the repo's files, and a game.js) with `window.__t` exposing internals (state, fp, avatar, TOON,
  profile, shot(eye,target,fov) → JPEG dataURL, toonAnim, ...). Add a getter there when a test needs one.
- `tools/shoot.py` starts a game in third person and renders from in front of the player (`--ang/--dist/--h`) or
  screenshots the page (`--page`). Restart the server (see setup.sh) if you get "connection refused".
- To pose a character for a shot, call `__t.toonAnim(A, .02, {speed:3})` n times in the same evaluate as `shot`,
  so the game loop can't overwrite the pose in between.
- Shader compile errors show up only as console errors: read them from shoot.py's output.

## The user's own models (blender/<name>/)

Each has the user's source file, a `prep.py` (run with `/tmp/bl/bin/python prep.py -- out.glb`: usually shrinks
the texture to 1024 JPEG and names the mesh), then `node tools/pack_textured.mjs out.glb models/<name>.glb`
(`pack_plain.mjs` for models the game paints itself). Add the name to `models/ORDER` and load it with
`loadModel('<name>','<name>.json',sc=>{bake world matrices into geometry; ...})`. Models with no skeleton (monkey,
alien, Little) are animated in the vertex shader with `onBeforeCompile`.

Nine separate glove hands (open, point, peace, fist, spread, finger_gun, grab, thumbs_up, crossed_fingers) are in
`models/hands/*.glb`, split from the user's sheet by `blender/hands9/split_hands.py` (see its README). Not embedded yet.

## Map of src/js

- 00 renderer, sky · 01 textures · 02 models + item catalog `ITEM_BY` `{id,name,cat,th,price,make(rec)}`, `MODEL`
- 03 planet, lots, water; clouds (`cloudGeo`: smooth union of blobs with a flat base as a distance field, an icosphere pushed out to it; toon `cloudMat` + ink `cloudInk`, 3 shapes instanced in `CLOUD_IM`; they cast shadows, don't receive) · 04 world state, saves, `RAD`/`radRec`/`freeOk` (lot collision), fine floor grid (`SUB`)
- Lakes and rivers (03; the user's rules: smooth, and the smaller the shallower): `waterDist` (JS) and `waterD` (shader `WG`) are the same formula, change both. Joins are smooth minimums (`wJoin`), rivers curves through
  their points (`riverPts`/`riverLine`; never read `rv` for where a river is), and it leaves in `WPR`/`wPr` how deep it gets there (lake .85·r-.35 m, river .55+.7·half width), which `bedDepth`/`wDepth` read right after, for
  the same spot. `waterFit`: rounder joins only where nothing the player built would get wet. `shoreMesh` (from rebuild) cuts the ground finer along the shores. Banks and beds are marked alpha .98 (no AO, like grass). Over 1.3 m of water he swims, less he
  wades; fish need .7 m. Bolon's pond (`uCof`) keeps the old formula, Atlantis its own sea. Saved `water` is unchanged (v 6)
- 05 builder camera, tools, object popups, floating 📦/₵ icons, the wall tool's comic pillar on the corner (`comicPillar`, `markerTick`) · 06 input, HUD, key bindings (I, J, P, Esc...)
- 06b key bindings (Esc menu → Controls, `kbRender`): a capture listener rewrites each key event's `code` (`kbRemap`: a bound key reports its action's
  default code, a moved default reports 'Unbound'), so the rest of the game keeps checking default codes. `KB_ACTIONS`, `SET.keys` (only changes), `KB_SAME` (E and C shared by walking and the editor).
- 07 profile (`profile`, `PKEY`, `MAXLEVEL`), rocket levels/upgrades, hoe · 08 blueprints, alien helper, pins, fish
- 09 avatars: `newToon`/`toonAnim`/`dressToon`, Customize (`#charSet`, `lookGroups`). Little is the only player character (`TOON.cfg.model` forced to 'little' at load);
  Classic and Guy stay in the code for future NPCs, their Customize options are gone. Hats: `dressHat` (colour `cfg.hatCol`, design `cfg.hatDes` plain/twotone/stripes/panels/propeller;
  panels and stripes are separate inked pieces; the cap's bill is an extruded shape tipped up; `hatProp` spins a propeller, faster when moving); the hat rows hide with no hat (`.hatgrp`); picking a double jump plays it 3× on the preview (`charDjPreview`/`charDjStep`, `CDJ` in 08's `charLoop`: side on for the somersault, front on for spin/star). Little's double jumps are posed for him in littleAnim (12s): somersault tuck (`T.tuck`), spin with arms out and one knee up, star with arms and legs wide (limbs through uAbR/uAbL (+ uSwim gate)/uPi/uKick/uFlut/uSpread; `st.dj` overrides `TOON.cfg.dj`); his walk follows the user's Mickey reference (arm swing through uPiR/uPiL, bounce `q2`)
- 10 pentagon grid, bridges, storage, copy/paste: the Copy area tool drags a rectangle corner to corner (`selBasis` at the press, sides along the camera's right; `selRect`/`selIn`/`selContents(S)`,
  drawn bent to the planet by `selBoxShow`; `selArea` is that rectangle, `makeClip(selArea)`) · 11 walking (`fp`), first/third person, sitting, `fpInteract` (E); bumping into things slides you along them (`fpSlide`: open side from `fpBlocked` depth either side, the step turned up to 80° that way, length × cos); `groundH` → `bridgeAt`
  reads a cached bridge list (`bridgeItems`, refreshed at most 10×/s): scanning every item per call made big worlds slow to enter
- 11b wall riding (the user's rules: always at running speed and it costs stamina; not running he slides down quickly; no going round corners by itself;
  after a jump or double jump he can catch a wall again, also turned round, going the other way): `wrTick` (from updateCamera) follows one straight wall
  (`wrField` only melts together the pieces in line with his, `h.fn`), a wall across the way stops him (`wrFront`), its end or an outside corner = he leaps
  (`wrEnd('end')`), one-tile gaps are crossed. `WRA.hop` = just jumped off a wall: holding forward he drifts back to it (`wrTick`), looking away he kicks
  clear. `fp.wr` is the ride, `WRA` what the view and avatar need, eased in and out. 12s3 `littleWall`: his animation, worked out every frame: feet planted in
  the world (`wrSpot`), legs and arms as curves in the shader (`uWl`, `uLg`/`uLq` legs, `uAg`/`uAq` arms: shoulder, two shaping points, wrist, the glove's
  turn). Hands (the user's rule): the one at the wall lies flat on it and doesn't move, the other hangs still. Spine/head (`uUb`, `uHr`, copied in JS by
  `littleUb`). Little's shadow comes from the same moving body (`littleDepth`). Tests: /tmp/tests/wrt1.js, wrt2.js (logs), wcur*.js (film strips)
- 12 inventory, crafting (`RECIPES`), hotbar, intro · 12b log builds · 12c axe · 12d build belt · 12f pickaxe
- Swinging the axe and pickaxe (12c, shared by both; the user's rules): left click with one in hand always swings it (`toolClick` → `toolSwing(kind,want)`),
  from the right shoulder across to the left (`AXE_VM/PICK_VM` first person, `AXE_TP/PICK_TP` body, keys made with `sk(right°,up°,…)`), with the body turning along
  (`SW_TW`/`SW_LN`). What it hits is decided where the stroke ends (`toolImpact`): the boss's eye, then `ENEMIES` whose hitbox is within `MELEE_REACH` in front
  (`meleeHit`, 2 damage), then the tree or boulder you're looking at or facing from close enough (`toolTarget`: crosshair, else a cone), which counts towards
  felling it; `C.stuck` holds the head in the wood for a moment, else it carries through. First-person arms are one curve leaving the wrist (12m).
  Test: /tmp/tests/sw.js (strips), hit.js (hit rules)
- 12f2 the drill: a jackhammer he rides, like Club Penguin's (the user's wish). `models/drill.glb` from `blender/drill/make_drill.py` (1 tall, chisel tip at the origin, rider at -z; moving parts Chisel, Spring, Needle, Flap,
  Lever, Glow), `drillModel()` → group with `userData.P` posed by `drillPose(g,lift,rev,on)`. Crafted (`RECIPES`, `one:1` = never a second one) or from the crate 'mdrillbox' (`drillBoxOpen`, `profile.drillBox`; ore instead if you made yours, `profile.drillMade`).
  One clock for everything: `drillBeat(t,dur)` → {ride, on, hop, b (thrown up by the blow), n (blow number)}. First person `drillVM` (both fists on the handles). E/click on a ripe vein → `harvest` → `drillStart` → `DRILL.on` {t,dur}, `drillTick` (from spearUpdate),
  `DRILL_T` s, `drillEnd` pays. Chips `drillFx`, inked puffs `drillPuff`/`drillSmoke`, recorded sounds `drillHitSound`/`drillPutt`.
  Without an end or payout (the iceberg): `drillHoldStart({p: ground point (world), tint: chip colour, tick(dt), end()})` → true if it started (needs the drill in hand), `drillHoldEnd()` hops off, `DRILL.hold` true while running; it also ends by itself
  (walking off, jump, swim, sit, down, flight, a panel, drill put away: `drillCant`). Another player's avatar: `st.held='drill'`, `st.swing=drillSwing()` {kind,t,dur (null = no end yet),face}.
  12s7 is Little carrying and riding it (both arms `T.drC`, legs through `uWl/uLg/uLq` like 12s3).
  `makeMiningWorld` (13g) adds the crate and veins ('mvein', `rec.min` iron/copper/gold/crystal, `MINERALS`, regrows like a crop; shapes in 13zx-nature). Headless tests: the mining world can run
  SwiftShader out of memory; test the drill on the home world (put a crate and veins in `state.items` and `addObj` them)
- 12g sea caves · 12h story · 12i achievements · 12j main menu galaxy · 12k rocket window · 12l flight paths
- 12m first-person hands · 12o stretchy sofa + sitting · 12p wild plants · 12q paintings
- 12n Cool Ass Monkey: the user's clothed monkey (blender/monkey2/prep.py → `models/monkey.glb`, ~18k triangles, 1024 JPEG; baggy
  trousers, bandana, hands in pockets), a third of your height, wandering your home planet. No skeleton: `MK_GLSL` walks him in the
  vertex shader, normals included (`mkDeform` from `beginnormal_vertex`): per leg the foot stays flat about the ankle, the knee bends
  just after toe-off (`MK_KNEE`), the hip swings (`MK_SWING`), the swinging leg lifts; the body drops while the legs are apart; a
  hands-in-pockets strut on top (hip roll, lean, shoulder twist, head bob), looking about (`uLook`) and breathing when he stops.
  Speed comes from the stride (`MK_LEG`, `MK_PERIOD`) so his feet don't slide; he turns toward his heading at 3.2 rad/s (`M.face`).
  Test: /tmp/tests/mkbig.py (his own little scene, phases side or front)
- 12q3 rocket parking lot ('rkpark', build mode → Rockets room): one per planet (`onePerPlanet`), open ground only (`freeOnly`), `rec.bays`
  size `rec.pk` from `RKP_SIZES` (1×1 … 6×6, the user's list; mouse wheel while placing `rkpWheel`, slider in its menu), goes over wild things and clears them (`rkpFits`, `rkpClearNature`), never over water, deck bent to the planet. `rkparkBay(st)` → first bay with no other rocket
  (`rec.rocketOf` items) in it; `startFlight` lands there (`flight.bay`, `landF`), else the usual dry spot. `radRec` sizes it from the bay count
- 12q7 health, buffs, things to use (`VIT` state; `hurt(dmg,{big})`, `heal`, `hpMax()`; at 0 `hpDown` = cartoon iris, wake at the landing spot; `BUFFS`, `buffAdd(id,secs)`, `buffList()`, `buffMul('speed'|'dmg'|'take'|
  'jump'|'notice'|'loot')`; `useItem(id)`, `VIT.use`; `lootGive`/`lootCard`; item drawings are inline SVG in `ICON`). 12q8 quests under the map (`QUESTS`), buffs in the inventory (`ivBuffs`), crafting search (`CSR`).
  XP: `xpNeed` = 100+50L+6L² (`xpFix` carries old saves over), `xpKill(n)`. Only tools go to the hotbar by themselves (`HOT_TOOLS`)
- New games start wild: `starter(size,theme,farm)` (04) gives the cabin and farm only with `farm` true (Pip's planet). Cool Ass Monkey lives on New Home only. The user's rules.
- Sleeping (12q61) is until a full hour you pick (`sleepSecs(d,h)`), never for a number of hours (the user's rule)
- 12q9 grass: a tuft takes the sun shadow where it stands (`vRt`), and is drawn with alpha .98 as a mark so the half-res AO (`grs` in `aoMat`, 00) leaves it out: AO between blades looked pixelated. `planetShadow` (03) is a 4×4 cubic blend
- 12q9 grass (`grassTick`, green worlds only): tufts at fixed places, chunks of 8×8 on a cube sphere worked out a couple a frame (`grChunk`), packed into three
  instanced draws (`grPack`: near, far with 3 blades, flowers); far and density per quality `GR_Q`; `commit` marks it dirty. Colour: `grassTone` in the planet's fragment
  shader, shared with the blades. Door sounds: `doorSound` (11), recorded samples (the user hates beeps for real things)
- 12s1 Little's arms, one set of maths for every pose: `laAng` (shoulder angles uAbR/uPiR/uPiL + elbow, turn-in, wrist in `T.arm[i]`), `laReach` (hand position + elbow
  direction: swimming strokes `laSwim`, wall riding), `laWalk` (walk, run, jump), `laCalm` (something else wants his hands), `laNow` (the arm as it is now; `littleHandR` uses it),
  `laPut` writes the hose curves `uAg`/`uAq` the shader draws. The elbow is halfway down and only folds forward. `uTw` = shoulders against hips. Carried tools: `a.hq` holds
  the head up and out to his right (12s2). Film strips: /tmp/tests/strip.js (`STRIP([{st,ang,...}])` on a plain background with light skin)
- 12w8 painted paths (Build → Structure → Paths; replaced the old pieces `pdirt/prock/pbrick`, `hide:1`, still drawn in old saves): strokes in `state.paths` ({m,w,s side 0/1 stone/2 wood,f softness,g straight,p points as text} or {e:1,w,p} = eraser, in order).
  The planet's own shader paints them (02z: `PATH_M` the 12 materials, `PATH_U` uniforms, `PATH_GLSL` `pathAt`): a cube map `uPm` says for each spot which piece of stroke and how far inside the edge, `uPs` lists the pieces, the pictures are two texture arrays
  (`pathTex2`, loaded when first needed). `pathSync()` after any change to strokes (only the tiles that changed are redone: `pathSet`, `pathRaster`, `pathEval` = the outline of everything together), `pathEnv` (from commit) when lots, bridges or water changed.
  Edges are real geometry along that outline (`pathTrace` → `pathRuns` → `pathLoopMake`), none across open ends, water, lots, bridges; `pathStep`: a low step, stepping off isn't a fall. `pathMini` for far copies. Grass (12q9) reads the same map. Tool `PB`, panel `pathPan` (z-paths.css).
  Pictures `images/pt_<id>.webp` + `pt_<id>_n.webp` (lean + height), edges `pt_kstone/pt_kwood`: made by `tools/paths/make_paths.py [names] [--sheet out.jpg]`. A new material: a function there, a row at the END of `PATH_M`
- Floors: 01c is the list (`FL`: a row each with section, price, metres its picture covers, metal; sections `FLOOR_SETS`) and their material (`flMat`), 12w9 is laying and paying. The user's rules: Oak boards are the only free ones and stay
  as they are, so does the Metal tread plate (both drawn in 01); the split-log floor is gone (old ones become `fpine` on load, `noLogFloor`). The others are pictures `images/fl_<id>.webp`, `_n` (lean ×2.5 + roughness), `_g` (glow), painted by
  `tools/floors/make_floors.py [id ...] [--sheet out.jpg]` (kit in `kit.py`), fetched when a floor is first drawn within `FL_NEAR` m; after any change run it with `--icons` (menu sheet `fl_icons`, average colours 01b). A new floor: `@fl` function + a row in `FL`.
  A floor's uv are lot tiles (makeFloor wrapped in 12w9, `gc` in 10's connectors), so patterns run on over several tiles. Paid: `floor.pd`, connectors `fill.fp`/`fill.pt[tile]`; the same comes back. Floors from before have no mark and give nothing back
- 12w2 roofs (Roof tool, replaced the ceiling tiles; old `|c` tiles in saves still draw): things of type 'roof' (`ROOFS` shapes, `ROOF_MATS` tiles, ht/cv/ov/rw/rd), `roofModel`, `roofAuto`
  (a click covers the whole building), panel `roofPop`/`roofWire`, walkable `roofTops`. `maxLv()` = 5 storeys everywhere; `lvl===maxLv()` is the roof-only level
- 12q8 also: Quests page of the Tab menu (`qBoxRender`, `profile.qOff`). `staUse` divides by 3 (stamina lasts 3×, the user's rule)
- 13h2 Maze: the map is dark until walked (`MZF`, `mzFogShow` round the map render), vines `mzVines` (decoration). Walls `MZ_H` 8 m, 88+28 monsters
- Hitboxes: `itemPen` (11) uses the model's real outline between ankle and head (`itemHull`, 16 half planes, cached by type/length/size); `HULL_NO` = walk through, `HULL_R` = trunk radius.
  Creature noises go through `hearK(point, reach)` (12z): 1 beside you, 0 past reach
- 12r alien's whistled tune; his pose (`alienPose`, called at the end of alienUpdate): the head turns on the neck (`uHeadM`, pivot (0,.36,.02),
  looks round in flicks, drifts, cocks, follows the camera within 5.5 m) and each arm swings from its shoulder (`uArmRM`/`uArmLM`, capsule weights
  `apArm` in `AP_GLSL`, normals turned too). Arms point along directions (`tgt`, right-arm x; the left mirrors) for idle/walk/whistle/groom/sit-up/
  hammering, and he waves (`AP.wave`) when you come up (25 s cooldown). The hammer and the antenna glow follow (`alienHeadPt`) · 12s Little (character model, strut, smooth skin; `aPart`/`aSide` label his separate
  pieces and legs, `littleLeg` blends both legs' motion, single-jump pose, `littleSwim`: breaststroke under water, treading
  at the surface, head-up front crawl, `uRun` run cycle: heel kick, knee drive, flight phase, pumping arms; `st.run` 0..1 from
  speed over 3.6 m/s, also used by Classic/Guy in `toonAnim`); his wave is an occasional idle gesture (`T.gt`, `uArmDn`)
- Little is never too dark (the user's rule): `HERO` (12s, set in 13e for the exposure) is the least light he gets, `HERO_GLSL` in his shader and `heroWear` on his clothes. His eyes are black on every skin; white ones with pie-cut pupils are a choice in Customize (`TOON.cfg.leye`, `uEye`)
- On the hoverboard his head stops at floors and roofs: `boardHover` (12u).
- 12s2 held items in third person (`littleHeld`, end of `littleAnim`): `st.held` (inventory key; your own avatar uses `heldItem`) and
  `st.swing` {kind,t,face} (yours: AXE.chop/PICK.mine started in third person); other players' avatars will pass theirs. `littleHandR` puts
  his right glove where the shader does (same arm maths); models from `lhMake` (grip at the origin, +y handle, +x edge), children of `T.mov`;
  swings drive `uAbR`/`uPiR` from keys `LH_AXE`/`LH_PICK` through `axePose`
- 12t Diary (J): planets show a real photo (`diaryPlanetPhoto`: `buildMini` of the world through `diaryShot`, the current one retaken on open; debris for the blown-up home) and a page the player writes (`.dNote` → `profile.diaryNotes`); rockets show only when they were unlocked
- Paths, shore bridge, lamps (how they behave; their shapes are now in 13zx-bridges, 13zx-lamps*): `pathMake` dirt/rock/brick (2 m pieces, `over:1` so things stand on them and they take no
  room (`lotFits`, `freeOk`), walkable via `STAND`), 'shorebridge' (`shoreBridge`, flat walkable jetty: `BR.shorebridge` [5,0], deck at .18), modern lamps
  `mlampf`/`mlampt`/`mlampa` (`lampMake`, scaled from the floor) and ceiling lights `clight`/`cspot` (`ceilMake`: hang from `WALL_H`, only the fitting scales;
  `ceil:1`, `over:1`). Size sliders for any type in `SIZE_OPT` (05: min/max, h = height at size 1 or w = width; lamps capped at real-lamp sizes, the user's rule);
  `LIT_LAMP` heights follow the size. Little's mouths: `TOON.cfg.mouth` → `uMouth` (index in `LITTLE_MOUTHS`; 0 = the model's grin), drawn in LITTLE_SKIN over
  the skin patch that also closes his mouth when meditating
- Cartoon wood furniture: `blender/table` (wood_tex.py paints the grain), `blender/chair`, `blender/bed` (both use
  `blender/woodkit.py`), only the sources are left: the models in the game are drawn by 13zx-tables, -seats, -beds.
  The Log cabin wall ('log' style) is built from cartoon logs (`blender/logs_cartoon`, `LOGC` in 12b, with an ink shell);
  log floors (the Log wall is gone; old ones became Log cabin) keep the realistic logs (`LOGM`). Chairs can be sat on (`sofaSeatAt`, `CHAIR_SIT_Y`). Selected things' popup/buttons close when the camera moves (`popCamCheck`)
- 12o2 the user's rifle statue 'hlrifle' (its header explains it; `models/deco`, loader kind 'deco'), looks in `def.skins` → `rec.skin` (`skinPop`, shown while customizing, works for any item). `STATUES` = types that behave like the Statue (stand on tables, need room to grow). Display stone with/without (the user's wish): `lk.p:'none'` on the Statue (`STN` = each style's stone height, 13zx-ornaments2; a new style on a stone needs a row there), `skin` ending in 'bare' on the rifle
- 12u hoverboard (ride with E, `BOARD`; Space jumps once `boardJump`/`BOARD.jy`; quiet hover hum `boardHum`/`boardHumTick`; hzItems never hides the ridden board;
  crafted, not bought: `craftOnly`, recipe needs chips 3 + iron 4 and skill 'hb' (tree 'hover' with `between:['gp','e1']`, node `prevAny`: open from Magic or Exploration)) · 12v farm auto-sell, stack sizes (`stackTxt`, `stackCls`, 1T max)
- 12v2 crops (its header explains the data): plants from `blender/crops/make_crops.py` (kit `plantkit.py`, numpy; `sh blender/crops/build.sh [name,...]` → `models/crop_*.glb`: 4 stages × 2 variants × 3 details, `f…` = the harvested part),
  set out over a bed by `cropGeo` (shared per kind/stage/detail: one draw a bed, plus ink within `CROP_INK` m). `CROP_DEF` places, heights, limpness; `cropStage` = what shows at which growth; wind, feet, stage spring, ripe bob and shadow in `CROP_GLSL`.
  A bed's own numbers travel in its mesh's scale (y/x growth, z/x spring), so never scale that mesh. `cropHarvest(key,mine)` before `t0` is reset: plants fly out (`CROP_FX`), `cropBits`, sounds. Apple trees stay standing; `rec.yt` = planted, not picked yet.
- 12v3 crop DNA (the user's rules): the six plants have `rec.dna` = 8 digits 0..8 (F D C- C+ B- B+ A- A+ S+), best first; a harvest pays their sum (`cropPays`, not `value`). E on a growing one gives its seed `sd_<crop>_<dna>` in
  `profile.res` (`seedReg` makes it known to INV/ICON...), click with a seed in hand plants it (`seedSpot/seedPlant`). Crops in storage keep theirs (`state.stDna`). The Lab ('dnalab', `models/m_lab`, blender/machines/make_lab.py; `labOpen/labMix/labCopy`):
  4 random values from each of two seeds (both used up), a copy costs ₵100. Seeds are in the bag, not the world, so picking and planting empties the undo list (`dnaNoUndo`)
- 12v4 cooking (its header explains the data): `PLATES` (7 dishes: ingredients, Food skill fd1..fd3, needs filled, buff), `FOOD_ING`/`FOOD_SRC` ingredients and where they come from, `foodYield` (wheat, corn, eggs with a harvest), eating
  (`plateAt`), held with both hands (`PTP` third person, `plateVM` first). Models `models/food/*.glb` (`blender/food/make_plates.py`, `make_ingredients.py`, then `tools/pack_plain.mjs`) are kind 'food' in the loader, fetched when first wanted (`foodGet`). Shops that sell ingredients: 13p.
  The crafting panel's sections (`CRAFT_SEC`: recipe id → tools/armour/crafting/healing/food) and the numbers under a thing (`CRAFT_STAT`: id → list of short texts from the game's own values). The user's rule: stats only, no descriptions. Recipes a skill still has to teach are shown greyed (`craftLocked`)
- 12v5 food going off, the fridge, electricity (its header explains the data). The user's rules: food lasts 24 real hours, in a fridge with electricity it doesn't age, a fridge has 12 slots. `freshSync` keeps the clocks (`profile.fresh`) by comparing them with the real counts, so code that gives or
  takes food needs nothing; dry goods `FOOD_DRY` keep; what goes off is `fspoiled` (compost for a growing crop). A fridge's food is in `profile.fridges[rec.fid]`, not in the item, so undo, moving or removing can't copy or lose it (`frTick` gives it back to the bag).
  Electricity is for the whole planet: `PWR_GIVE` (hmill 1, fwind 4, fcoalgen 6), `PWR_USE`, `powerAt(rec)` → {on, have, need}; a new electric thing: one entry in `PWR_USE`. Models `m_fridge`, `m_mill` from blender/fridge/make_fridge.py
- 12w lot things on the 3×3 small squares: `rec.gx/gy` (tile units; none = tile middle), `footRect` (squares covered,
  from the model's measured size), `snapOrigin`, `lotFits` (lot edge, walls, other things), `itemKeyFor` (always use it
  for lot item keys), `paintSpot` (paintings slide along walls), `gridMigrateNow` (old saves, once models are loaded)
- 12x meditating: while the Esc menu is open (walking only) the player floats up cross-legged (`ZEN.e` 0..1 → `st.zen` for
  `toonAnim`; Little uses the shader uniform `uZen`), a glow ring under him; the player's view does NOT change (the user's rule: `zenCam` is a no-op unless `ZEN_CAM`, which keeps the old
  orbit out front with `setViewOffset`).
  Little's lotus (12s `littleLeg`): legs on cubic curves to raised knees, shins crossing, shoes under the opposite knees rolled onto their outer edges (soles to
  the sides); hands raised clear of the shoes; his grin closes: `littleMouthPatch` (a skin cap over the mouth, aPart -1, collapsed unless uZen) + a calm line drawn in LITTLE_SKIN.
  Lot camera (12x2, Sims 4 style): in third person on a lot (`lotCamWanted`) the pointer unlocks, the camera rises behind you (`lotCam` blends it in after the walking camera, `LOTCAM.dir/pitch/dist`), right drag turns, wheel zooms,
  WASD walk camera-relative (`lotCamWalk`; never click to walk, the user's rule), left click uses what's under the pointer (`aimCenter`); walls cut on the near side (`viewMode` 'up' + `wallCutStep`), upper storeys/ceilings hide. Stepping on or off a lot counts
  after `LOT_WAIT` 3 s (the user's rule) and the heading is kept across the switch, or S walked you back and forth over the edge. On/off: button `#lotB`, L, Settings (`SET.lotcam`). `lotCamLeave` restores everything and relocks.
  For future enemies: `playerIgnored()` is true after `ZEN_IGNORE_DELAY` (5) seconds of meditating, false once the menu closes
- 12y water shot: left click with an empty hotbar slot (hold = keep firing; on Bolon's ground 13n9b breaks off a snack). The hand is the user's `point` glove (`PSG`, 13j) as a
  finger gun: first person `wgVM`/`wgPose` (cel shaded `gunGlove`, rubber-hose arm, the thumb drops like a hammer via `uTh`, kick about the wrist, `WGUN_AT`);
  third person and other players `littleGun(T,st)` from littleHeld with `st.gun` {k raised, kick, pitch} (his own right glove hidden by `uGun`), the drops leave
  from the fingertip (`wgTipTP`). Each shot kicks; cel-shaded water blobs (`waterBlob`) arc to the crosshair and splash (`wgSplash`). Held tools hide while it's out.
  Enemies: push `{pos:()=>V3, r, hit(o)}` onto `ENEMIES`; blobs home in within `WATER_AIM` and call `hit({dmg:WATER_DMG,p,dir})`
- 12z rocket engine sound: noise synthesis (brown-noise roar through an opening low-pass + overdrive, hiss, flame crackle,
  sub-bass, flicker LFOs), `rengIgnite()`, `rengSet(level,secs)`, `rengStop(secs)`; used by flights (`flightCam` throttle curve,
  stopped in `arrive`/`debrisLand`), the engine test after feeding and the main-menu take-off. Other sfx are still simple
  oscillator beeps (`tone`/`ctone`/`noise` in 10), except the porthole squeeze in and out of the rocket: `PSND` in 12z, built from
  recorded samples. Recorded sounds: `sounds/*.mp3` (CC0, SFX Kit by Wyzowl, cloned to /home/claude/wyzowl/sfx-kit: 320 WAVs,
  see its catalogue.md), played with `sample(name,{at,rate,g,off,dur})`
- The engine bird is the user's roadrunner (`models/roadrunner.glb`, blender/roadrunner): `makeEngineBird` (07) plays its rigged
  actions Idle/Run (blender/roadrunner/rig_run.py: feet on the wheel's tread, never through it), mixed by `setLegs(ph,run)`, which also sets
  `wheelW` (the wheel turns at the planted foot's speed); head pitch from `U.head.rotation.x` turns the Head bone after the mixer; the old procedural ostrich is kept as `makeEngineOstrich`. Jukebox (12q2, `models/jukebox.glb`, blender/jukebox): song-select
  screen on a canvas (`jbDraw`, `JB_SONGS`), E picks and plays the next song (`jbPick`/`jbPlay`, `jbTick` in the loop)
- 12z2 the engine ostrich's run (`OSR`): footfalls `osrStep` on its leg cycle (engineUpdate in 07), `osrHonk`, `osrScramble`, wheel `osrStart/osrSet/osrStop`; its own compressor and small metal-room reverb (`osrBus`). `tools/sfx/catalogue.py` `OSTRICH_RUN` schedules the same for the mp3s (`SFX_ONLY=name,...` renders just those)
- Skill tree panel (12zs): full-screen SVG in Path of Exile 2 style (`skLayout`: a branch per `SK_ANG` angle running out from the
  medallion's sockets, `skRender`, pan/zoom `SKV`, tooltip `skTip`). The medallion is a live portrait (`portDraw`, ~12 fps): the
  avatar drawn alone on layer `PORT_L` into a float target, read back and tone mapped in JS, over a painted planet for the branch
  with most points (`skMainBranch`, `portBg`). Opening the tree makes you meditate (`zenWanted`) and skips the world's render.
  Neon City branch (x1..x5) and its items (`XITEMS`: LED bars/arch, vending machine, LED screens, highway section/ramp, store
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
  Professions (the user's rules; `PLAYSTYLES`, `PS_BY` in the code; Killer → War Zone, Builder → Neon City, Automator → Factory, Wizard → Magic, Miner → Resource gathering (`mining`), Explorer → Exploration (`atlantis`),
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
- Floors 'Factory floor' (`ffloor`) and 'Metal tread plate' (`fmetal`) in 01: 1024 px canvases with a height picture turned into a
  normal map (`floorFactory`, `floorMetal`, `hgtNormal`, `floorMake`; a FLOORS entry with `make`).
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
- Market shops (end of 13c): a 'cshop' counter in front of every plaza tower (`storeShops`, added once per save, `st.shopsV`), kind `rec.shop`
  → `MSHOPS` (8 shops, one per planet/theme: name, icon, colour, keeper tint, greeting, `res` materials, `items` things). The keeper is the alien
  model with its green hue-rotated at the end of the fragment shader (`mshopKeeper`, drawn within 45 m). E at a counter (`mshopNear` in `fpInteract`)
  opens `#mshop`; prices `mshopResPrice` (`MSHOP_RES`, at least worth×15) and `mshopItemPrice` (price×6, at least 800); materials go to `profile.res`,
  things to this world's `state.storage`.
- Rocket look (12k2, 🎨 Customize on the rocket screen `#bigCust` → `rkcOpen`): `profile.rkLook` {model, body, paint, wings, win, ant,
  st:[{k,a,y,s}]}. `rkFixedKind` = chosen shell if unlocked, `rkTopKind` = best level (features: two decks, rescue). `myRocket()` is the
  player's rocket everywhere (wreck item, flights, rescue); `rkApplyLook` recolours via the hull shader's `uRkBody/uRkPaint` uniforms
  (per material `userData.rk`, defaults `RK_DEFU`), `rkCutMat` discards the model's fins (r > .433 below y .5) / antenna (above hull top),
  then adds new fins (3, at the old fins' angles π, ±π/3), window frames/portholes, antenna, sticker decals (curved strips, `rkProfile`
  radius by height). `rkLookRefit` rebuilds the parked rocket after saving (deferred while inside). Old saves: `homeBoomCheck` (14)
  explodes Provisional Home once you've been to your new home, cutscene or not.
- Rocket models: `rocket_level_0` junk, `_1` patched, `_2` intact, `_3` 'big' (level 3+, `blender/rocket_level_3/make_level3.py` stretches level 2's
  tube by .85 between the decks). `rkFixedKind`, `rkTwo(mdl)`, `RK_UP_Y` in 02; `rkWindow` cuts a second
  porthole when the hull is taller than 2. Rocket loaders bake node matrices first (packed glbs keep a quantization scale on the node).
  Inside (07): `cabUpperDeck` builds the passenger deck, Space → `rkClimb` (eye from `rkEyeNow`, view from `rkClimbLook`), `CAB.deck` 0/1;
  the screen and engine only answer on the lower deck. Light `cabUp`.
- 07b the walkable cockpit (`RI`): its own scene `riScene` (metres × `RI_K` in the rocket model's frame, `riPass()` draws it after the composer with a cleared
  depth buffer; flat baked colours from `models/ck_low|ck_up.glb`, `blender/cockpit`). `riStep` walking (`riCollide`), `riTargets/riUse` (E or click), `riSit/riStand`, `rkClimb`
  (ladder), `rocketCam`, screen `renderCock` (1280×960, `CK.btns`; left click acts, right click opens the big menu), `recentWorlds` (four rows: pinned planets `profile.pinW` on top, then the latest `profile.trips`; the user's rule), `launchTo`
  (standing: remembers `RI.dest`, sitting launches). The engine sits in `RI.root`. The first-Play scene (13j) uses the same room. (Old names `cabUpperDeck`, `CAB.deck`, `cabUp` are gone.)
- Alien rescue (12h): at the debris with the big rocket, `rescueStart`/`rescueCam` (steps wave, come, hop, wave2, go) → `profile.alienSaved`;
  he then lives on New Home (`alienHere` in 08, `alienMoveIn` gives him his hammer once, `profile.alienMoved`). `DEB.freeze` stops his orbit.
- The alien helper (08): `blender/alien/prep.py` repaints his skin one even green (the texture had baked shading per unwrap piece);
  his normals are smoothed across seams; his idle (breathing, ear flaps and twitches, tail swish, antenna wobble) is in the vertex
  shader of `alienNodPatch` (12r), driven by `AT.U.uIdle`. The hammer sits in his right hand nub (`U.hm`, model (-.19,.2,.27)). Squirrel moods (`SQ`, `squirrel(dt)` in 08): quick darts (`alienStep` speed 4.6) round `SQ.anchor`, freezes with head flicks, grooming, standing up; hops from distance moved (`SQ.hop`), squash on landing. Skin look: `alienSkin` (MeshPhysical with sheen and a little clear coat;
  on skin-green texels: mottling, fine pores, rim and thin-part glow, saturated shadow fill).
- 13d orbits: every world circles one sun (`ORB.S`) on its own ring in one flat plane, inner to outer `ORB_ORDER` (home, pip, nhome, noir, mining,
  sparta, store, maze), rings spaced by world radius `ORB_R` + `ORB_GAP` (New Home's ring kept even before it exists), innermost period `ORB_T0`, period ∝ r^1.5,
  Settings `SET.orbits` draws the rings (`orbLinesTick`), real clock `orbNow` and spins on a tilted axis (`orbSpin`, `ORB_SPIN` periods). `posOf(id)` = `orbRel` (relative to the world you're on, which
  stays at the centre). Far copies (`buildMini(st,cull,face)`) are built only on the side facing you (`MINI_CULL` -.45 past the edge, content in
  `g.userData.cont` via the `miniContent` generator inside `miniCtx`); `orbTick` rebuilds one a few things per frame once `orbFace` turns
  `ORB_REB` away. Sky snapshots retaken every `MINI_EVERY` (20 s, per-world timers), `impPose` keeps them on the moving world. Lite city skylines
  are built all round, one batch per material.
- Lamps (13e): `LAMP_DECAY/LAMP_REACH/LAMP_K` (reach far, same brightness 1.4 m from the bulb), pool lights keep their lamp and fade when they change it; the ground shader
  gets the same lamps (`uLmP/uLmC/uLmN`, `lampL` in 03). `LIT_LAMP` = [colour, strength, distance, height, flicker, x offset]
- Placing things (05): `ghostReal` shows the real item (the user's rule: never a blue hologram), with a red glaze where it can't go. Walls/floors stay in hand after building.
  Clicking a selected thing again deselects it (`downSel`/`sameSel` in 06). Lots have only the stone edge (earth/log foundations removed at the user's request)
- Connectors (10): `fillShape` lays them out as a sheet of lot A's own grid (`S.base(s metres, v, Y)`), cut to an outline `S.sL/S.sR(v)` (`f.shape` taper/big/small, `f.sharp` 0 soft … 1 square,
  `f.turn` boards a quarter turn); `S.at(u,v,Y)` stays inside it. Collisions use the outline as lines (`fillNear`). Panel: `renderFillPanel`, live preview `fillPreview`
- Windows can be stretched: `state.windows[key]` {type,w,h,x,y} (`winFit`), over neighbouring pieces of a straight wall (`winHoles` = openings in one piece; redraw with `wallRedraw`);
  handles `WSEL`/`winHandles`/`winDrag*` (05). `winStretch` keeps frame bars their thickness
- `lotSnap` false/'grid'/'mid' (middle to middle, `snapLotRec`, `lotCentre`). Removing water: `waterAt/openWaterPop/drainWater` (05), tool 'drain' or a click on the water; ₵5k, big lakes ₵20k
- Parking: `rkparkMine(st)` (12q3) picks the bay for every landing. Hoverboard is an inventory tool (12u `boardRide/boardOff/boardPick`). Diary photos come from the sky copies (`diarySkyShot`)
- Headless tests: hundreds of rendered frames in one evaluate fill SwiftShader's memory; stub `renderer.render` for logic tests
- 13e lighting (`lightTick` before every composer render): sun shadow map (PCF soft, box round the focus sized from camera distance, texel
  snapped; `GFX_Q` sizes) with `litSweep` (every .5 s: lit solid meshes cast and receive; ink, see-through, additive, custom shaders don't;
  transparent lines stop writing depth; Standard materials get `envMapIntensity`); the planet ground samples the same map itself
  (`planetShadow` in 03, uniforms `uShMap/uShM/uShOn`). Sun strength/colour follow its height in YOUR sky (`dayK`, warm near the horizon)
  on top of setTheme's per-planet base (captured in `LIT.base` on theme change); `HemisphereLight` along the local up (sky colour / `LIT_GROUND`);
  PMREM environment of the local sky (`litEnvBuild`, rebuilt as you move round); lamp pool (`LIT_LAMP` types → nearest N point lights,
  brighter at night); city towers cast shadows through box stand-ins on layer 2 (`litTowerShadows`), the skyline batches don't.
  Post (farBlur in 00): half-res depth AO (`aoMat`, lookups snapped to depth texel centres or rows stripe; off-screen samples skipped; edge-aware 3×3 blur), haze to the sky colour, sun shafts, debug `uDbg` 1 AO /2 raw;
  exposure adapts from a 16×16 log-luminance read-back (`litMeasure`, `LIT_KEY` per theme, limited at night). Water reflects the sky
  (Fresnel) with a sun glint. Settings → Graphics quality (`SET.gfx`, `gfxSet`). Test harness renders: /tmp/tests/lit.py (GFX=medium env for
  the city: SwiftShader runs out of memory on big shadow passes)
- 13f Sparta (story world 'War Zone', id 'sparta', `live`): 500 m, `spartaNew()` makes it fresh on every arrival (arrive in 14; `spartaState` caches one for the sky copy and boot);
  `st.sparta` → planet `uDry` (sun-baked ground); safe spot 'ssafe' (plaza bent to the planet, 8 columns, braziers, glowing ring, `SP_SAFE_R` 13 m, `st.landing`),
  column ruins 'scol', boss ring at `st.spBoss`. Enemies aren't saved: `spartaTick` (loop) spawns `SP_N` (140) soldiers + one boss on arrival, clears on leaving.
  Models `spModel` share materials/shapes (`spInk`, `SP_MAT/SP_GEO`); only soldiers within 110 m (boss 160) are in the scene. AI: wander, chase within 18 m
  (boss 28) when you're off the plaza and not meditating, never step on the plaza (`spMove`), knock you back (`spBonk`); water shot via `ENEMIES` (3 hits, boss 30);
  beaten soldiers topple and respawn elsewhere after 40 s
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
- Shadow pass: three r160 asks the main camera's layers, so 13e wraps `renderer.shadowMap.render` to add the sun camera's layers (2: tower and mountain
  stand-ins, 7: your own figure in first person); without it nothing on those layers cast a shadow.
- 13h The Maze (its own story world, id 'maze', outermost ring; split from War Zone, which is now always Sparta. `mazeState()` keeps the one in the
  sky, you land on that one, `st.used` makes the next trip a new one; `mzMini` draws its walls on far copies; whoever had War Zone before the split
  has it unlocked: `mazeSplit`/`profile.mazeFree`): 200 m,
  cube-sphere cell grid (`mzGrid`, `mzCarve` seeded DFS + loops + rooms), instanced stone walls `MZ.wg` (camera ray list in 05), `mazePen` collision,
  purple monsters (`models/monster.glb`, from blender/purple_monster: anims Idle/Walk/Crawl/Sting/Bite/Jump/JumpBite, SkeletonUtils clones,
  modes wander/chase/attack/jump/wall lurkers), treasure 'mzchest' at the antipode. Its body: 13h1 (feet planted like a spider's, health per part: legs, tail, head come off). 13h3: halls with landmarks, monoliths (random buff or debuff), chests in dead ends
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
- 13n* Bolon (story world 'bolon', R 80, `live`, `st.bolV`): a fried plantain ball with cheese and crackling. Nothing about its people is saved; `profile.bolM[id]` {st 0 not met, 1 on trial, 2 licensed, n, done},
  `profile.bolR` (rides ridden). `BOL` holds it all; places `BOL_AT` {c degrees from the plaza, a azimuth, r}: plaza, food, hotel, store, zoo, park; `bolP(id,x,z)` = a direction in a place's own metres, `bolXZ` back,
  roads `BOL_RD`, landmarks `BOL_EGG/BOL_BITE/BOL_POND` (coffee, `uCof` in 03). `bolRaw` → [height, paving, cheese, green] in a cube (`cubeField4`, shared by JS and the planet's own material `bolGround()`).
  Everything is made during the flight there (`bolWork(ms)`), a step at a time.
  · 13n1 the building kit (reusable for any world): `BM` patterns, `bm(pattern,colour)`, `bkMat()`/`bkGlass()`, signs `BK_ART.push([name,w,h,draw])` on one 2048×4096 picture (`K.sg(name,w)`), `bkExt(K,C)`: walls with
    openings `K.pw`, windows with furnished rooms, awnings, rails, lamps, plants, chairs... Extend it by wrapping `bkExt`. Things are bent onto the ball (`K.V`), so cut long pieces to 2.3 m.
  · 13n2 town (`bolMake(place,x,z,yaw,opts,f(K,C))` draws a structure twice, full and plain; `K.spot(kind,x,y,z,yaw)` → `BOL.spots[place]`), 13n3 zoo (`CRIT` animals, one instanced mesh per kind, parts turned in the
    shader), 13n4 park (`RIDES`: seats are Object3Ds, `R.move(dt,t)`), 13n7 the wild (`WILD` kinds, instanced, `wildTick` streams the near ones; `wildSet` one-off landmarks).
  · 13n5 people: `PPL` = one instanced mesh a level of detail + ink, numbers through a float texture (`uPT`, row `aRow`); `NAV` grids per place; `bolClock()` [0 sunrise .5 sunset, day]; the chiva brings the visitors at sunrise and takes them home in the evening; staff `bolStaff`, managers `MGR_DEF/MGR`.
    13n5 walks, sits and hops (`pplStep`); `pplFront` = where he stops before a bench, `pplNear` = close enough counts as there. 13n5a bodies (`pplGeo(level)`, flags `PPF`, mouths `PPM`, tools `PPT`), 13n5a2 poses (`POSE[name](T,a,u,N,Y)`, `GAITS`; a new one = a row there, and in `PSEAT` if it's for sitting: never give one of
    those to somebody standing), 13n5a3 looks (`pplLook`, `pplDress(N,job)`, `pplMgr`). `pplHand(N,'r'|'l',v,q)` = where a hand is (q: +y out of the palm, +z along the fingers). Poses draw fork, knife, pencil, pan themselves; `N.toolL/toolR` override them. In tests the people's clock is performance.now(): step `VC.t`.
    13n5b, b2, b3 what they do all day (headers explain): generator scripts, visitors in groups `N.grp`, `DAYS[place]` = an errand, `DAY_MIN` = the least of the day it needs and `DAY_WANT` = how many visitors that place wants (a new errand needs all three, or people miss the chiva; groups go where most are missing, `gPick/gNext`), `gMeal` = each group's meal time, `gRoom` = room at the restaurant, `dyLast` = the chiva is here, finish up, `N.re` = an interruption while the script waits, `dyRing/dyTalk` chats, `dyStall` gets people out of a jam.
    After any change to Bolon's people or places run `AUD(.05,.93)` and `PLC(.05)` (tools/bolon/DAYS.md): late 0, stuck under 20, about 50 restaurant guests a day of 60 visitors.
  · 13n5c the restaurant (header = manual; it knows nothing of Bolon): `rstNew(V)` a place, `rstTick`, `rstHire(V,N,role)`, `rstVisit` = a guest's script (order, pay, sit, eat, tip, leave a dirty plate); all work is jobs (`rstFind/rstTake/rstDone`), for staff or the player ({me:1}). 13n5d Bolon's: places are spots `r*`/`g*` in 13n2,
    owner and staff `rsbOpen`, the board HOY, the player's shift `rsbShift*`. 13n5e dishes: `RSP.put(id,p,f,root)` → h, `h.k` 0 served .. 1 dirty plate; a new dish = a row in `RSP.menu` + a recipe in `DISH` + its picture `images/ds_<id>.webp` (`python3 tools/restaurant/pics.py PORT`: drawing one in the game stops it for over a second); the player's 22 come from `PLATES` by themselves. Tests: `sh tools/restaurant/init.sh`, then RDAY(0,.95,.1[,'one'|'rush']), RCHECK, RFILM.
    13n5f* the same on the player's own lot, SWITCHED OFF (`RST_LOT`; the user adds it later): `rstDev(lot)` runs it in a test (tools/restaurant/lot). `rslMake(id)` makes the engine's V from the furniture, 13n5f2 guests, larder, money (`profile.rst[world]`), 13n5f3 the player's jobs and the screen `#rstPan`.
  · After moving anything on Bolon: `CLASH('<place>')` (tools/bolon/clash.js, header explains) = what goes through walls. A 'monger' spot gets a member of staff by itself: leave .7 m behind its counter. A new thing in a zoo pen needs a solid (`K.cb/K.cc`), or the animals walk through it. `pkGate` = the barrier at a ride's entrance.
  · 13n6 what you do: `bolReach`/`bolUse` (E), rides and seats `BOL.ride`, shifts `BJOBS` (carry a thing three times) → licence → items with `x.lic` (`bolLic`), dialogs with answers `bolSay(id,lines,[[text,fn]])`.
  · 13n8 the licensed items for your own planets (`BG_ITEMS`, shapes `MGB`, `mgGeo` cache; icons are pictures `images/ic_*`). 13n9 sounds (`bolLoop`, `bolShot`), tunes written as text played on sampled piano/organ
    (`TUNE`, `tunePlay`), fireworks after dark. Sounds come from tools/bolon/sounds.py.
  Test helpers: tools/headless (bolin.sh, bol0.js, ptime.js `BTIME(c)`, own.js `OWN/SHEET/SOUT`, flb.js a real flight, wk.js walks).
- 13o* Lumbra (story world 'magic', R 110, `live`): night that never ends, until you end it. Only the player's part is saved: `magPro()` = `profile.mag` {st 0 new · 1 go to Ambrosio · 2 the four towers · 3 up the candle · 4 the boss ·
  5 the four chains (`cut`) · 6 over (`free`), lit[4], spark, met, zar, br (potions brewed), key...}. Site names: villa vela flor tinta hora astro (`MAG_AT`, `MAG_TW` the four towers in order, `MAG_HEX` their colours); `magP(site,x,z)` a direction,
  `magXZ(site,d)` back, `magOffR(site,d)` metres from its middle, `magH(d)` the ground. Everything is made during the flight there (`magWork(ms)` → 13o7 `magBuild`). Heights in a structure are true metres, sideways it's stretched by (R+y)/R.
  · 13o the planet, sky (aurora; day once it's free: `MAG.dy`, `MAG.veil` 1 night .. 0), floors and walls; `bkCeil` + the `fpRise` wrapper: a floor over your head stops a jump (Lumbra and Bolon). 13o1 the kit (`K.book/xtal/drips/candle/wick/lant/gwin/firedoor...`,
    `K.in` things only drawn near). 13o2 the Great Candle (`MCA.at(u)` its path, `MCA.out(y)` how far it swings out round the rim near the top, `MCA.DU` front doors, `MCA.body` the wax). 13o3 the village (`magVilla(COL)` also draws its houses as items).
  · 13o4/13o5 the towers: moving platforms `magPlat(K,hx,hy,hz,mesh,t=>[x,y,z,a])`, springs `MAG.spring`, `MAG.tow[i]` {p flame, s where you stand, f fire door, y, open(k,t,dt)}, and `MAG.way[i]`: the way up step by step ({p} | {P: platform} | {L: platforms}; `wayP`).
    Use it: `magWayTick` makes the next steps twinkle, `magCatch` (13og) lets Lila catch you when you fall and put you back on your last step (not if the tower is lit; jump off again at once and she lets you), the climbing bot reads it too.
    After changing a tower run tools/headless/climb.js on it: `CL.go(i,{secs:220});CL.run(6600)` must end on the last step. 13o5b wild things (`MAG_WILD`), 13o6 air, 13o6b the moon with a nightcap.
  · 13o8 puppets (`class Pup`: one skinned mesh from a drawing with bones by name; pose = `P.T`, springs, `sw` chains that swing). 13o9 the people (`FOLK`), 13o9b gestures `ACT` and `class MagActor` (go, turn, y, hold), the candle people's day `mechaTick`.
    13oa enemies (`FOES`, `FK` numbers, `class Foe`), 13ob gathering, Zarza's cauldron and 12 potions (`MPOT`, each a buff and a debuff), 13oc small life.
  · 13od the Snuffer (`BOS`): `bosStart/bosEnd/bosTick/bosPose`; the bell is thick (×.35), a hand on the floor ×1.6, dizzy (`bosDaze`: enough hits on the hand, or out of breath) ×1.2; his health goes with your finger's skills (`bosPower`) and drops a little each time he beats you.
  · 13oe the film director: `cinPlay([{T,in,out,cam(k,t)→{e,t,fov},say:[who,what],do,tick,end}],{done,skip})`, `cinCam`, `cinAt(actor,x,y,z)`, `cinSub(who,s,secs)` a line without stopping the game. Holding Space skips: every shot's `do` and `end` still run, so put what must happen there.
    13of the pop-up book (`magBook(done)`). 13og the story: `MT[id](P)` what each says, `magReach/magUse` (E), `magLight(i)`, `magTop`, `magBossDown`, `magCut(i)`, `magDawn`, `magAfter`, `magCheer` (candle people at their doors on your way up).
  · 13oh the music is played live from one file of notes (`MNT` table, sounds/lum-notes.mp3): scores `MSC` as text, layers that come in with the towers or the boss's phases; `magMusic(id)`, voices `magVoice(who,secs)`, noises `magSnd(name,{at,far,g})`. All from tools/lumbra/sounds.py.
  · 13oi things for your own planets (`LU_ITEMS`, `x.lic` mg0..mg3 = that tower lit, mg4 = the story done, mg5 = first potion). 13oj the Diary (portraits `images/dc_*`, made with tools/headless/dcp.js).
  Test helpers: stin.sh (from the very start, like a new player) with story.js (`ST()`, `SUNTIL(f)`, a log of all that's said), talk.js, climb.js, cway.js (the candle's path as way 4), chain.js, bossbot.js (`BF()`, `BB(secs,{dodge:1})`); menter.sh (straight there, story at the towers); cto.js
  (`CTO(shot,secs)`), pgs.py (a sheet of page pictures), see.js (`SEE(tower,step,{tp})`), bsee.js, flm.js (a real flight), backm.js (home and back), nh.js + luh.js (the things on New Home), mus.py (a score to wav and its loudness), smoke.js (every world once).
- 13ok far copies: Lumbra's and Bolon's buildings as you see them from another world, in flight and on the rocket's screen (`farMini`, in `buildMini` and `glbMake`): models/far/*.bin, baked from the real thing. When a tower or a big building
  changes shape: in the test browser on that world set `window.__far='magic'|'bolon'`, `__farSkip` (chunks to leave out: magic top<8, bolon top<5), `__farBig` (moving things at least so big: 5, 8), `__farWild` ({kind: how many}), run tools/far/collect.js to a file, then
  `cd tools && node far/bake.mjs in.b64 ../models/far/NAME.bin 9000 .55` (Bolon 7000 .8). The star and the towers' flames are added live (`farStar`).
- 13ol Farolito, the lamplighter's lantern dragon (`DRG`, `FOLK.farolito`): asleep in his nest (`DRG_AT`, beside the road from the candle to the Library; `drgN(x,z,y)` a place there) until the story is over (`P.free`), then you can ride him.
  His body is a path: `DRG.tr` (points behind his head, every .25 m) or, in a film, `DRG.path(u,out)`; `drgAt(s)` = s metres behind his neck, `drgPose` hangs 30 spine bones on it (swell with his breath, lift of the neck, swimming, wagging) and the legs paddle.
  Modes `DRG.mode`: sleep, rest, ride (`drgOn/drgOff`; he flies where you look, `drgFly(dt,yaw,pitch,speed)` keeps him out of the towers `drgStones` and above `drgFloor`), wait (circles above you), come (you whistled), film (`drgFilm(f)`, `drgLine(points,u0,speed)`, `drgFilmEnd`).
  Jumping off: `MAG.gli`, a paper lantern you float down on (C: faster). Look: kit pattern `BM.lampion` (51), lit from inside by the uniform `uLb` (how bright, how much the breath changes it, its phase, running lights; one dragon at a time). E: `drgReach/drgUse`. In the last film (`magDawn`) he wakes (`drgWaking`), takes off and flies over everybody.
  Voice: tools/lumbra/dragon.py. Helpers: fgo.js + fly1.js (`FDAY(); FON(); FLS(secs,{turn,pitch,keys})`, `SIDE(...)`), crash.js (he can't be flown into a tower), dawn.js (the last film from its start), dcf.js (portrait), fv.sh.
- 13i the Red Monster, the Maze's boss (`models/redboss.glb` from blender/red_monster, see its README): his hall `st.mzBoss` (set in
  `mazeNew` a quarter of the way round from the landing; `mzCarve` leaves its cells out of the walk, opens it with two doors `MZ.doors`
  ([0] faces the landing, he faces it); walls and pillars `mzWallH` = `BOSS_WALL` 34 m, taller than him, hall `BOSS_ROOM` 42 m round him; `mazePen(d,rad,y)` checks each
  wall/pillar up to its own height, and only corners that really have a pillar (`MZ.pilH`); monsters keep out, `mzNoGo`). Scale
  `BOSS_S` 50 (model units → m), head centre `BOSS_HC` 16 m up. His frame: `BOSS.X/C/F` (right, up, facing); `bossWorld(x,y,z)` takes
  x,z in his frame and y up the planet's radius, `bossToLocal` back. Head: textured toon with a jaw in the vertex shader (`aJaw` from
  `bossJawW`, hinge `BOSS_HINGE`, uniform `BOSS.jaw`), ink `bossInk`; height field `bossHF` for standing on it / bumping into it.
  Eyes: own spheres (`bossEyeTex`, +y pole = pupil) turned to look within 55° of their socket, upper/lower lid half shells
  (`e.lids`), blinks, `e.shut`. His hands are 13i2's.
  Clouds: instanced `cloudGeo` puffs in rings + core (`bossClouds`), solid within `BOSS_CLOUD_R`. Fight: `bossTick` (from mazeTick),
  hearts `BOSS.hp` of `BOSS_HP`, `bossFling`, roars `bossRoar`, melee `bossMelee` (hooked at the top of `fpInteract('click')`: the open eye in reach
  you look at) → `bossHitEye` (lunge + fling), `bossKO` (+ `bossKOMove` on game time), `bossDie`/`bossPay`. HUD `#bossHud`.
  Sky clouds skip his hall (03 `updateSky`). Shown within 100 m of the camera; shaders built 4 s after landing (`renderer.compile`).
  Tests: /tmp/tests/boss.py (shots) and bossA.py (slam | climb | eyes | ko), the loop stopped and frames stepped; launch the
  test browser with `--single-process` (the maze plus the boss runs it out of memory otherwise)
- 13l boss fights: `bossFight()` says who you're fighting; `bossBar` (health bar `#bossBar`: name, segments, trail, your hearts) and the song (`BMUS`, `sounds/music-boss.mp3` + `-end`, `BMUS_LOOP`,
  rendered by `tools/music/boss_rock.py`). War Zone fight state `SP.fight` (`spFightTick`). The song is only decoded on the Maze and the War Zone
- Skill tree branches round the circle (`SK_ANG`, the user's order): Resource gathering (id mining), Factory, Food (id food), Neon City (id city), Roleplaying (id
  cartoon), Magic, Exploration (id atlantis), War Zone (id warzone); the hoverboard branch sits between Magic and Exploration (`T.between`). Their build menu tabs keep the short names (`skTab`). Exploration's skills e1..e5 (swim, run, jump, flight
  time, one more world to unlock) are read with `skillHas` in 11, 06 and 14. Management (12zs2-management.js, `blender/machines/make_manage.py`): park things and
  businesses that earn (`machine:1`). The note at the bottom explains the points-spent counts under each branch
  (`SKSPEND`, the user's text)
- Little's left arm (12s `littleArmSwap` at load): above the waist the left half of his body is a mirror copy of the right half, cut cleanly along his middle
  (`mid`), run into his own left side at the waist, and the left glove is the mirrored right one, so both arms are mirror images (cutting only the arm off by
  centroid left a torn stub at the shoulder: look at him with a light skin colour, on black it doesn't show); the arm shader block bends both elbows the same way (walk/run/swim); `littleHandR` follows the same maths
- (See 12c for tool swings: right to left.)
- 12z5 inventory crafting: the left panel is an icon grid (`craftGridRender`, `.cIcon`, green dot = affordable); picking one shows it in the map's
  place on the right (`craftShow(id|null)`, `#invItem`: the thing turning (`ivpModel`: `lhMake(id)` / `boardMake`, drawn by `ivpFrame` with the main
  renderer into `#invItemPic`'s rect from `invMapFrame`, no tone mapping; nothing opaque may cover that box), its note, Craft (`craftDo` in 12), cost
  (`craftCostHTML`, red when short, `credits` shown as ₵). The YOU box (character + ✎) sits under the map; the corner minimap hides while the inventory is open
- 12z4 inventory animation (`invaOpen`/`invaClose` from openInv/closeInv), the user's script for first person: the tool in hand is flicked away to
  the right (tumbling out of frame), the hands open (the user's `glove_open`, blender/gloves), reach up and grab the hotbar's top edge (`glove_grab`),
  press it down a touch, then yank it up (that's when 'invopen' is added); they let go part way and drop out of view. Closing: the inventory slides
  down on its own, then the tool comes back up from the lower right in the hands. The hands are drawn on their own canvas above the page
  (`INVH.cv`, own WebGLRenderer, z-index 9; arms in the player's skin colour `fpArmCol()` = `TOON.cfg.lskin`, also used by the walking arms `ARM_M`) so they can be in front of the hotbar; poses `INVH_POSE`, cuff points `INVH.wrist`, sequence
  `invhStep` (timings tR0/tR1/tG1/tP1/tE). The tool's drop/away/pick moves the view model itself: `invaVMProj` takes over each visible vmCam
  child's matrix for one frame (handed back by `invaVMDone` after the draw). Tests freeze it with `INVH.tFix` (open) / `INVH.pFix` (pick-up).
  Third person (and `st.inv` for other players): a sack in front of Little and both arms digging (`invaLittle`, called from littleHeld). XP bar
  fixed at the bottom (the inventory sits 30px up to leave it room); the level badge is a plain number (the user's rule)
- 12q4 Swiss first-aid kit ('swisskit', wall item, Bathroom room): E opens `#swissKit`, a small 3D scene with its own renderer (`KIT`, `kitDraw`; models `models/swisskit.glb`, `models/marmot.glb` from
  `blender/marmot/make_marmot.py`): cheese/chocolate eaten on click, back after `SWK.regrow` (1 hour); the marmot freed with E → `profile.marmot` {w,p,h,home,stay}, only one ever. `marmotPose` (waddle, yodel, held),
  `marmotTick` (never through walls/furniture: `marmotFree`), Diary creature 'marmot' (`mk`). `swissYodel(g,which)` plays `sounds/yodel-1..3` (a real CC0 voice re-sung, tools/yodel/make_yodel.py); his mouth follows the recording (`marmotLips`)
- 12q5 pets: X picks up / puts down the marmot or the alien helper (`PET.carry`, `petDrop`), N = stay / wander, sign over their head `#petTip`. Alien's spot: `state.alien` {at,h,stay}
- Diagonal walls: `rec.d` 2 (i+1,j+1) and 3 (i+1,j-1) besides 0/1. Always use `wallP/wallLen/wallLocal/wallNrm` (04) instead of reading d; straight runs `runSeg/runPar/runOff` (05);
  rooms are filled on quarter tiles (`roomTris`), floors under a diagonal wall are half tiles (`floorHalf`). The wall tool goes diagonal when dragged corner to corner (`wallPath`)
- 12q6 needs (`profile.needs` food/wash/rest/cozy 0..100, `NEED_LAST` seconds each lasts; HUD `#needs`, `#stam`): `needAdd`, `needHurt(big)`/`needKill(big)` (called by 13f, 13h, 13i),
  `needNotice()` (how much further enemies notice you: Sparta 18/28 m, Maze 17 m × it), `needSocial()` (.4..1, for the social interactions the user will add), stamina `NEED.st`/`staMax()`
  (35..100 with energy; running `NEED.run`, `needSwing()` per melee swing), E on bed/bathtub/sink (`NEED_USE`, `needUse`; lying and bathing are `fp.sit` with `.bed`/`.bath`), click with food
  held eats, comfort under 25 → `needTrip` every 60-120 s (`tripPose`, 1 s). Hungry (<25): stamina comes back half as fast
- Newer files whose header comment explains them (read it before touching them): 12w2b pillars, fences, chimneys · 12w3 raising and lowering lot tiles (`lvH`, `LEVEL`; a new height replaces the old) · 12w4 doors (`doorProto`, `state.doors[key]` {type,x,fin,fr,hw,gl,flip,turn},
  `doorMap`) and 12w5 their list · 12w6 the fences · 12w7 the bathroom · 12s4 armour · 12s5 drinking, bandages, injections · 12s6 the dive in and out of the rocket · 12k3 your head in the window's bubble while flying · 12q61 bed, bath, toilet, washstand acted out ·
  13d orbits (you too go round the sun; `profile.skyT` = time slept) · 13e2 light in rooms (`RM`; lamps go off by themselves) · 13z the little worlds on the rocket's screen
- `camSky(focus,cf)` (05): sky, sun and planet uniforms for wherever the camera is; call it when you place the camera yourself (the film director does). `selfNoHead(h)` (11): first person hides his head. Panels that need the mouse: `MOUSE_PANELS` (11).
  `RM` (light in rooms) and `SEA` (light under water) are the two extra light terms in every lit material (00)
- toast(s, good, hold): `hold` ms keeps a message up and queues the ones after it. Worlds with no `live` can't be unlocked
- Playing headless like a player: /tmp/tests/vclock.js (virtual clock), plock.js (pointer lock), pt.js (RUNQ/GO/TAP/CLICK), bot*.js; call FLUSH in long runs or the browser runs out of memory
- Volumes: `SET.vol` (masterGain), `SET.music` (`musGain`), `SET.sfx` (`sfxGain`), `SET.npc` (`npcGain`: creatures and people), `SET.foe` (`foeGain`: enemies), `SET.rck` (`rckGain`: the rocket's engine), `SET.wx` (`wxGain`: weather), `setVols()` (10).
  A sound goes to a bus with `busIn('npc'|'foe'|'rck'|'wx', fn)`; tone, noise and sample play on whichever is set (`AUB`)
- 13j professions (nine: `PLAYSTYLES` in 12zs), the first Play's cockpit scene: on Play with no `profile.styles` (`psNeed`), `playFromTitle`
  (wrapped) runs `psCockStart` before the landing or the first crash: the camera flies in through the porthole (the rocket
  turns so it faces you), the hull hides and the cabin and screen mount as when you climb in (07; `mountCabin(mdl,{fixed})`
  gives the clean cabin before the first crash), you look out, turn to the screen (`psScreen` draws its pages on `CK.cv`:
  boot/pick/done), your right glove (the user's `point` glove, `models/glove_point.glb`, `PSG.tip/cuff`, rubber-hose arm
  in `fpArmCol()`) presses TOUCH, you lean in and `#psPick` (cards, pick one or a mix of two, Confirm) comes up over the screen; then back
  out (`psGoOutside` → the original Play). It runs inside `introUpdate` (wrapped) while `intro.cock`; `intro.menu` stays
  true (galaxy, music, Escape ignored). `#psFade` does the dips to black. Customize has a Profession row (`psCuRender`, kept on Confirm: `psCuCommit`). A toast after landing points at K (`psAfterToast`).
  Tests: /tmp/tests/cock.py (first Play, PICK=1 picks and confirms), cock2.py (returning player, tree, Customize)
- 13jb the opening film (`intro.op`, acts fly → rock → fall → sea; `openingOut`): narrators Bers (blue) and Yuni (green), the lines are the user's; thought bubble with Little's parents, asteroid (`models/asteroid.glb`,
  blender/asteroid; close-up pits in `opRockMat`), inked smoke `opPuff`, `lightTick` wrapped for a rim light. Its end: `startClimbOut(mdl,{wet,then})` (07; 12s6 `D.wet`: the wreck lies on its side, so the camera's up is the
  planet's; `body.wetout` hides the panels) puts Little in the sea, never in the rocket's menu. Little's frown = mouth 6
- 13k your profile (what friends see): Tab menu → 👤 Profile (`pinTab` wrapped, `profOpenMine`, editable) and Friends (F) → View
  profile for yourself, Pip (`profPip`) and other players (`profFriendsList`, opened in `#profView`). `profRender(el,P)` draws one page:
  a card over a painted background (`PROF_BGS`, `portPaint(id,W,H)` from 12zs, plus 'space' and 'sunset'), the name (from the
  account: `profNames` → `user.profiles(ids)` with the user capability's "profile" scope, never stored), level (`roman`), playstyles,
  the held tool (`profile.card.tool`, only while owned: `profTool`), the pinned achievement (`profile.card.pin`), and a live 3D picture
  (`PFR`: own WebGLRenderer, `newToon` with the page's look + `st.held`, `myRocket(look,kind)` stood up by `pfrFitRocket`). Its
  Achievements tab compares with yours (`profAchHTML`; pin buttons on your own). Published as `profiles/<uid>` (`profPublic`,
  `profPush` every 20 s and after edits, only when changed; db rules: profiles read view / write owner, profiles/{self} write
  interact); others' docs go through `profClean` (known keys, hex colours, enums, stickers from `RK_STK`) before use.
  Test: /tmp/tests/prof.py (a stand-in `cloud` with one other player)
- 13 main loop · 14 other worlds: Pip's planet (`FRIEND`) and Inkwell (noir; `STORY_WORLDS`, `flats`)
  At boot (14) Play takes you to your own planet: Provisional Home, or New Home once `profile.homeBoom` (the user wants Play to go to the player's planet, not the last world).
  Worlds with no water (the market planet) give the title rocket a spot a quarter round from the parked rocket (`startIntro`).

## Controls and rules added later (each file's header explains it)

- Controls (the user's rules, 06c): right click = Interact, sent as the key event 'Use' (`fpInteract('key')`); wherever these notes say E for using something it's that. E opens the crafting menu alone (`openCraft`, body class `craftonly`), I the whole inventory.
  In texts write `<kbd class="rc" aria-label="Right click"></kbd>` (a drawn mouse), never "E" or "press".
- 13zz visit builds (the user's rule): walls, stairs, buildings and decorations of a planet unlock with the first landing there (`x.from`, `been(world)`, `VISIT_ITEMS`); skills unlock only abilities and things that do something. This replaces what the notes above say about skill items (x1, x3..x5, m1, m2, g1, g3, c1, c2, k1 are abilities now; f3, m3, g2, g4, c3 are gone).
- 12w3b pools (header explains): Raise & lower → Fill with water / Drain; `state.lots[id].wt`, `poolTop(d)` = the water's height there or null (ask it wherever code uses the lakes' -.35). Lots can be lowered to 2.5 m.
- Right click on a tree never swaps what you hold (the user's rule): axe in hand = chop, anything else = 2 leaves (`harvest`, 10).
- 05b costs: Log cabin wall 10 wood a piece, a lot 10 stone a square; given back when removed. 13p landing: you arrive inside the rocket while the world is built ("Checking if O2 levels are safe"), never a white screen.
- 12z6 splash (size by drop height). In lots' raised view the map stays still and the arrow turns (`mapUp`, 08); the wheel zooms the inventory's map. `FARW`/`farWalls` (04) = the view with the two far sides of a building up.
- 12q7 `foodFill(id,v)`: everything eaten goes through it. The same food 5 times in a row fills 25% less, up to 5 levels, multiplied (the user's rule); other food ends it.
- Saves (04b's header; the user's rule: a save is never lost): browser and Claude account both keep it; `bakRestore`/`gameSwap` bring one back without reloading the page (a reload on claude.ai can come back with the old game), `profile.rs` = when that was: the later one always wins (`cpBeats`).
  Dates of saves go through `saveDate` (04b), never `Date.now()`: merely opening the page is not playing. tools/saves (README = manual): real saves of older versions opened in today's game, and browser against account (cloud.py): run it before every update that changes how something is saved, named or drawn.
- 12q5b companions (Tab → Companion, `profile.comp` marmot|alien; Cool Ass Monkey never): marmot 20% more stamina, alien blocks one hit every 5 min; N makes him wait (no buff then).
- 12q62 beds 1–3 wide × 3–4 long, `COMFORT` per hour slept; sofas and chairs 10 a minute. 12s8 spin and star double jumps (arms are one straight line, never folding; replaces what 09's note says about them).
- Crops and trees grow 10× slower (`cropSlow` carries old saves over once). Key U on the plant you look at: autosell (money only) or inventory (`rec.inv`: food or seeds, no money).
- Destroy tool also clears wild trees, bushes, rocks (`canClear`, 05; nothing in return) and stays selected.
- Rocket: its storage and repairs only from inside, on its screen; Repairs (`renderRocket`) is one big upgrade button with its cost, no text; Esc inside opens the Esc menu.
- 12zt Combiner (`fcomb`, kind 'comb', the user's wish; with the Fabricator in skill f7): a belt into the middle of its left side and one into its right (`N.inSq`), two different materials (`COMB_RECIPES`) → a new one at the front. `facRec(kind,rec)` = what a Fabricator or Combiner makes; metal and plastic
  come from the Fabricator. A new good: a row in `FAC_GOODS`, its drawing in the icon list below it (no emojis), its little shape in `FAC_SHAPE`.
- Needs bars last 5× as long as at first (`NEED_LAST`, the user's rule). Sprites are never hit by aiming (00): a raycaster without a camera crashed on them.
- 12v4 has 22 dishes. The last 15 can be made from the farm alone: `FOOD_FROM` = what one harvest of a crop, tree or animal gives the kitchen; a new ingredient = `FOOD_ING`, `FOOD_FROM` or a recipe, `FOOD_SRC`, a mesh in models/food/bits2.glb (`FOOD_B2`) and `images/ic_<key>.webp`.
- 12v2 crops: potato, strawberry, tomato, pepper, lettuce, onion, banana, cocoa come from `blender/crops/make_crops2.py` (run by `make_crops.py`). A tree's own measures are in its `CROP_DEF` row (`hts`, `trunk`, `hit`, `fall`); ask `cropTree(type)`, never `==='apple'`.
  A new crop needs a row in 02, `CROP_DEF`, `CROP_BIT`, `RAD` (04), `BPCOST` (08), `FOOD` (10), `HULL_R` (11), `SEED_T` (12v3), `FOOD_FROM` (12v4) and `models/ORDER`; not in `SEED_OLD`. Rebuild after changing a `.glb` (the page checks file sizes).
- 12v6 farm animals (its header explains it): cow, bull, turkey, beehive, each ONE skinned mesh plus ink shared by its kind (`anKind`, bones from the parts' pivots, `AN_SPEC`), posed by `AN_DO[kind](A,p,dt)`; `AN_NEAR/AN_INK/AN_FAR` set detail by distance. Models blender/animals/make_animals.py, sounds tools/farm/sounds.py.
  Traps: `pack_plain` lets equal parts share one geometry (clone before baking a node's matrix); set `g.userData.anim` at once in `make()`, not inside `useModel` (at boot the model comes later).
- In the artifact build models are gzipped inside the packs, without the normals the game works out itself (`bare` in build.py; a loader that READS a file's normals must not be added to that list), written by `text` (base85; `DENSE` = a denser writing never tried on claude.ai), undone by `bin` (loader.js). `python3 tools/test_build.py dist-artifact FOLDER` = a test copy of the online build.
- When a file is fetched: `NEED` in build.py (start, soon, home, a planet, floor, late; the first line that fits). Only 'start' holds up the title. `ASSET.uri(n)` may give a clear dot that heals itself on the page: never keep that address; for a canvas or a texture use `ASSET.when(n,f)`.
  Models come when they're asked for: `MODEL[name]` is undefined until then, so go through `useModel(name,cb)` or `modelThen(f)` (02). A new kind of thing with a model of its own = a row in `MODEL_OF`, a planet's own models = `MODEL_AT`, so landings wait for them. Something worked out from a model is kept only
  while `modelMiss.n` hasn't changed. Test it as players get it: `LATE=1 python3 tools/test_build.py`; with the line cut after the title: tools/perf/latehome.py.
- 12zt2 supply (its header explains rules and data): crate 'fcrate', sacks 'fpallet', pipes 'fwpipe' (key ends '|p'), gauge panel 'fgauge', small belts 'sbelt/sbturnl/sbturnr' (plates only, kept in `profile.sbelts[world][item key]`). `supTick` runs every frame (13-loop).
  Water: a new thing that wants water = an entry in `WATER_USE`; if it isn't used through `needUse`, also call `tapReady`/`tapUsed`. No pipes = 24 in-game hours between uses (`rec.wt`; the user's rule). `tapIndex` works out what is fed.
  12v5: `FR_BOX` lists the storage boxes (fridge, crate, sacks: what fits, electricity, ageing). Seeds go off after `SEED_LASTS` (7 real days) outside sacks. 12zs: a tree with `between` and `mix:[a,b]` (Supply) is drawn between two branches and comes whole with either profession.
- 12k4 the inside of the rocket (Customize → Inside, `profile.rkIn`): colours per part (`riRoles` finds which paint a point has, `riPaint`), things (`RD`, spots in `RI_PUT`), lights, rug pictures; `riDress` in the real room, `RKI` the customizer's copy.
- 12w8b things in styles (its header is the manual: `styled(id,{styles,fins,top,seat,lamp,...})`, the drawing kit `stKit`, finishes `finAdd`/`FSETS`): one item, many looks. The look is `rec.lk` {s style, a b c... finishes}, read only through `styLook(def,rec)`; ask `styTopOf`, `stySeat`,
  `styLampOf`, `styRad` instead of `TOP_H`, `LIT_LAMP`, `RAD`. Panel `#styPan` while placing, `#popS` in the menu of a placed one (z-styles.css). The first style is what old things turn into; `from:'<world>'` = opens with the first landing there; one price per item. Example: 12w8c nightstands.
  Work on items with tools/items (RULES.md, README.md: a browser that stays open, contact sheets). Never load 12w8b a second time into a running page: it wraps functions.
- 13zx-* = things redrawn in code, one file a group (headers explain them). 13zx-creatures the kit for animals (`CRK`: shape, bones, `CRK.one` one animal, `CRK.herd` many in one draw), 2 the chickens (five breeds as styles, `HENS`), 3 Bolon's zoo and the animals its licence lets you keep, 4 more to do for the monkey, the alien
  helper, the marmot and Little when left alone (`PLAY`, `MKA`, `ALA`, `MMA`, `LIA`; the user's own models: never touch their shape or colours), 5 more detail on Lumbra's gargoyle, Cerón and the moth. A yodel ends by the sound's clock, so a test that runs time fast can leave the marmot yodelling.
- 13zx groups (each header is the manual; the first style is always about the old look; a planet's style has `from`): 13zx-a-forms `FRM` = shapes for furniture (lath, tub, slab, pad, loft; `FRM.dab(hex,rough)` any number of plain colours in one draw; `oldWood/oldCloth` colours from
  before styles) and how he sits: a style's `seat` {h, z, xs|at, fr front edge, legs, ft, rock, arm wrists on the armrests, up <0 = gets up backwards}; -seats, -tables, -benches, -sofas (`own:1`, metres for `rec.len`, ends flush), -beds (`after` lays 12q61's bedCloth, part `cush` hides while someone lies there).
  Test him on them: tools/items/sit.js (SIT, LIE, STAND). -lamps, -lamps2 (ceiling lights, lanterns, fires), -lamps3, -ornaments, -ornaments2 (statues): `SHP.zl` lamp helpers (`ZL.make` = styled() + the glow; put what glows in part 'shade' or name it in `glow`; a fire needs `auto:0`), `ZL.clay` the sculptor.
- 13zx-stairs, -bridges: `stLay(kind,H)` is both what you walk on (`stairBox` in 11) and what is drawn; `flush(kind)` puts the last tread on the tile's edge. A bridge's walking line is `brg(type).y` = `bridgeAt` (11): change both or neither; `bend` lays its shapes round the planet (pieces along z under .5 m).
  -roofs, -roofs2: a material is a row in `RFM` (picture, relief, real tiles near by; change `roofv5`/`rfcap3` when their shader text changes). -pillars, -pillars2 (chimneys): `pil()`, heights near the top as H-x; `PXK` shapes, `PXG` garden shapes. -garden, -garden2, -garden3 (rocket parking lot: `deck(K,rec)`, laid on the planet's curve).
- 13zx-nature: rocks, pebbles, sticks, veins, wild plants, flower beds, rock piles: shape from the place (`NAT.seed`), rock from the world (`rockOf`), three details by distance (`NAT.thing`). New: a row in `BOULD`, `FLOWER`+`FCOL`+`WILDV`, `ROCKS`, `BEDS`, `PILES`. A leaf needs its underside, or the ink shell covers it.
- 13zx-tools*: tools and hoverboards in looks (`TGL.T[tool]` = {id,name,from}, first = stone; `tkModel(tool,id)`, `tkLook(tool)`, `profile.toolLook`, sent to friends as `tl`): grip at the origin, +y to the head, +x the edge. Chosen in the inventory's item panel. -tools7 (kit), 8, 9 the suits of armour
  (`armorSuit(id)`, moved by Little's own shader; rules stay in 12s4).
- 13zx-0machkit: `zxStyled(id,o)` = styled() whose builds also get a machine kit Z (`zxMachKit`); used by 13zx-mining, -power, -factory, -bolon. 13zx-glow: `MGK` kit for magic things, `MGK.sty(id,{…})` = styled() with plain colours in one draw; used by 13zx-magic, -toons, -lumbra…6.
- 13zx-neon: neon furniture and its kit `NX`. 13zx-city: city pieces; every highway style shares the road line `hwyY`, which walking and riding read. 13zx-shops: goods for shelves, xshop, market counters, street fronts, `parkDress`. -city and -shops wrap functions: rebuild, never load them twice.
- 13zx-bath (header = manual), -bath1..4: bathroom styles; `sc` = a style's places for water, steam and him (`userData.bath.at`, read by `hsAt` in 12q61). 13zx-ink, -ink1..3: Inkwell's things and hatched finishes. 13zx-kitchen: cupboards and fridges (fridge style `face` is still drawn by 12v5's make).
- 13m5a-atlantis-skins (header: the file format) + 13m6c: the sea creatures come from `models/far/sea_<name>.bin`, made by `python3 blender/atlantis/make_sea.py [names] --view <folder>`; rebuild after changing one. The old shapes in JS stand in until a file has arrived. `seaSleep` frees their pictures when you leave, `seaWake` brings them back in flight.
- `make:LATER` (02) = a row whose drawing comes from `styled()` in a later file. `NX.lod(ids,{cell,far})` at the end of 13zx-shops gives neon/city things their light far version: a new one goes in one of its lists (thin things a small cell).
- Roofs: `roofWings` makes several roofs over an L, T or U house (one undo step); `rec.cut`/`rec.trim` = where a roof ends against another or a storey; `roofHug`/`fpCross` = walking on them. Pillars take their height from the tile they stand on (`hAt`), `chimStart` = how tall a new chimney starts.
  `glbLite`'s key (13z) must hold everything that changes a thing's look. tools/items/serve.py `/do` = real mouse and keys.
- Belts: shapes and drawing 12zt1, running and who meets whom 12zt1b, laying and changing 12zt1c (`BT`), cargo looks 12zt1d (a new good = a row in `FCG`). `fwalk` (walkway) = a run without cargo (`N.walk`). A belt's record changes only through `facRemake`, which keeps cargo and money right. Tests: tools/belts/README.md.
- 13zx-toolswing: strikes of hammer, hoe, spear (`SWT.K[tool]` .vm/.tp = a track of [time, key, easing] and its keys); anything that sets `spearThrust` starts one; `SWT.wait` = what shows only at the blow.
- `fenceAt()` (05) = the fence under the mouse as a closed face (rays slip between bars): use it in building tools. `makeClip` (10) copies only named fields of lots and free things: a new field must be added there, in `clipPlan`, and for free things in `applyPaste`.
- The stretchy sofa's first style ('own', "Classic") is the user's own model, exactly as it was (`sofa_stretch`, `sofaMake`, `sofaBuild`, `sofaSeats`): never change or remove it (the user's rule).
- Smooth flights and landings: the number of lights never changes and the sun always casts shadows, or every lit shader is made again (`ALIEN_PL`, 08). `gpuAsk(o)` (13pa) queues what comes into view all at once. `ITMV` (04) goes up when a thing is added or removed. A short ray (`far` < 60) asks `groups.items` only for near things, once a frame (`AIMCUT`, `aimR`, 13pa).
  `landY(d,st)` (04) = land height for a parked rocket. Atlantis' fish keep off floor and walls in 13m5a-atlantis-keep (sizes from the models). `SEA.v`: the sea's light counts only while the world itself is drawn; the hands get theirs in `vmRenderPass`.
- 12w8b2 (header explains): what a thing keeps in the storage (`state.stLk`; always `stash(type,n,rec)` with the record) and what stands on a table (`topsOn/topsCarry/topsDrop`); `tableAimOut` (04) aims at an outdoor table. Fields copied for outdoor things: `CLIP_F` (10).
- Wall things on diagonal walls: `rec.rot` .5/2.5 (d 3) and 1.5/3.5 (d 2): ask `wallTurn(rec)`, never `Math.round(rec.rot)`. `popPlace(x,y)` (05) places a thing's menu.
- 12w8s, end of file: a `littleHeld` wrapper puts Little's shoes on the real steps of a spiral stair (`wstG`, `wstFoot`; legs through `uWl/uLg/uLq` like 12s3, state in `T.stp`). `rod` (12w7b) takes `w` > 1 to pack its segments towards the end, for curls.
- Pipes run under the floor (the user's rule): seen only in build mode with pipes in hand or a pipe selected (`plumbShow`, 13zx-plumb; `WTR.show`). Everything in `WATER_USE` gets a connector beside it (`plumbSpot` finds the place on the model), and the nearest pipe that touches the thing is drawn to it.
  Right click with pipes in hand takes a piece out, a click on a laid pipe opens its menu.
- Food that expires disappears with a small "Food expired" message (the user's rule; `spoilSay`, 12v5). Nothing makes 'fspoiled' any more.
- Raised view, two farthest walls (`farWalls`, 04): along an axis where the camera stands within the building's own length the way it looks decides (`farLook`), and nothing stands between the camera and you (`farClear`). `wallCutStep` compares with how a wall was built (`userData.cutLow`).
- Far copies: make things with `miniItem(rec)` (14), never `makeItem` under `STY.thin`: it also melts big shapes (`miniLow`, `MINI_TRIS`, `MINI_CELL`). A material that takes its colours from a small palette picture must be named bxpal* or nx_*, or its colours smear.
- Belts: `sh tools/belts/all.sh` after any change to 12zt*, `sh tools/belts/reload.sh` after changes to saving. The hint line under the build tabs is hidden (the user's wish): what a click does goes in the thing's own panel (`btSay`, 12zt1c). A Fabricator or Combiner with no `rec.recipe` starts on what it's brought (`facJam`).
- Skills (the user's rules): every skill costs 1 point. Magic = Potions level 1, 2, Teleporter pads, Potions level 3 (`gp gp2 g5 gp3`; the potions of 2 and 3 are `VPOT`, 12q7: a new one = a row there, a bottle in 13zx-tools5, a picture with tools/nature/icons.py).
  Food level 1..3 (`fd1..fd3`) teach the dishes. Management (k2..k5: Store, Restaurant, Hotel, Zoo) is a path between Food and Neon City. `skillFix` (12zs, once a save, `profile.skV`) carries old saves over; the old keys k1, g1, g3 stay in `profile.skills` and cost nothing.
- Teleporting takes 1,000 energy (the user's rule): the planet's spare electricity fills `profile.tele[world]` (`teleStore/teleSpend`, 12zs), one trip stored a pad.
- Pausing never moves the view, and in first person his body isn't drawn then (the user's rule; the skill tree's portrait still needs it: `skTreeUp`).
- Mirrors: `MIR_Q` (12w7) = how many, how far, how often and how sharp by graphics quality; Ultra draws up to 3 every frame at up to 2048 px.
- 12c swing: right to left, cartoony (the user's rule), the blow lands at .43 s (`CH`). `toolBend/bentPt` = the rubber handle: a new axe or pickaxe model goes through `toolBend` in both `fill` and `lhMake` (13zx-tools6). `smearMake/Set/Span` the smear, `SWH/toolNext` holding chains strokes. 12s2 `lhSwing/lhFists`.
- 12z4 timings are `INVH_Q` (replaces tR0.. above); the left hand comes from the left edge, the right one stays. Nothing may be created while the inventory opens: `invWarmTick` (`INVW_STEPS`) prepares it in quiet moments.
- 12s6/12k the dive through the window: `dvWin/dvThru/dvMid` its middle, `SQZ` the squeeze, `dvPlug` fills the hole. 13q (stage) and 13q2 (scenes): the alien's upgrade films, `upgradeRocket` → `upWatch` → `upFilm(from)`, one scene a level `UPS[1..10]`; from level 4 each adds a part to the rocket (`rkKit/rkMelt`).
- The rocket's screen: nothing is built in `openBigScreen`; it's a queue of small steps (13z `scrPlan/scrWork/scrWarm`, `glbSig`, `glbKeep`), the world isn't drawn behind it (`scrCovers`).
- 12q9b oxygen (header): 45 s a breath (`OX_LUNG`, the user's rule) plus `oxTankCap()`; `oxUnder`, `oxPause`, `OX.free` = air where he is; bubbles `oxBub`; other avatars `st.ox`.
- 13m8 water gear: `OGD` the things, `OGV` the numbers, `ogSet/ogWorn/ogAct/ogWear`, saved in `profile.dive`; armour and gear never together. 13m8b looks (`OG_TP` body, `OG_FP` first person). 13m8c the remote (`SEAC`), `RECIPES` with `at:'sea'`, finds `SEA_GET`, air columns `SEA_WELLS` (check: tools/headless/dvwells.js), the tent.
  Models blender/dive, icons `python3 tools/headless/dvicons.py PORT [key ...] --put`. `ogGet(name,cb)` calls back at once when the file is there: never pass a callback that asks for it again.
- `BX.light(id,{near,ink,far,twigs})` (13zx-bath): lighter near shapes and far versions; `BX.far(root,max)` = one-mesh far copy of a model from a file. 12w7 holds only names, prices, helpers and mirrors.
- Customize (`CUZ.on`, the palette in the top bar, 05/06; the user's rule): choosing a thing in the build menu or clicking a placed one only selects it; its looks (`#styPan`, `#popS`, colours, a roof's shape) open only with Customize on. `#pop.plain` hides those rows otherwise: a new row of looks uses `.dfr/.dsw/.dop` or joins that CSS rule.
- 12w8b2-styles-fast (header = manual): everything in styles is built in slices and gets its light shapes by itself; no far versions of your own. In a build choose shapes with `K.rnd`, never Math.random or an outside counter. Big shape: `SL.long(function*(){...})`; own shape makers: `SL.memoize(obj,[names])`.
  In a style: `awake:1` its anim runs unseen, `tight:.3` a thin coat on a round shape, `warm:function*(p)` heavy work ahead of after(). Finishes with their own shader are never simplified; glowing or boldly patterned ones keep the finer light shape (`STY.bold`). Meshes with `userData.sty` are light shapes: leave their material alone.
- Speed of a home: `sh tools/items/bench.sh out.txt` (1080p: detail goes by pixels), then `BENCH.whos()` = who costs what; `tools/items/lodcheck.py out.jpg from to` = full against light. What costs most now is wild nature in the shadow pass.
- `farmTheirs(key)` (12v; the user's rule): a farm the player didn't build gives nothing, by itself or by hand (Pip's; the one older starting planets came with).
- A gauge panel gives water only when pipes join it to a lake or river (the user's rule; in the city it always does). Pipes over open ground are 'fwline' (12zt2, `wl*`), laid by dragging with pipes in hand.
- A new call in the frame (13-loop) goes through `safe(fn,...)`: an error that leaves the loop stops the game for good (that was the Destroy tool's freeze). Never put things with loops in them (classes, meshes) into `userData` where a clone would copy them (`Object.defineProperty(..., {enumerable:false})`).
- 12w9b-floor-slab (header): upper floors are slabs of `SLAB` 6 cm, so nothing that stands upstairs shows from below; what reaches deeper is lifted (`slabLift`). `makeFloor` returns any flat shape, the wrapper makes the slab. Test: tools/items/below.js (`BFL(); BALL(ids)`).
- 13e4: what falls is added up frame by frame (`uFl`), never time × speed (snow went up when the wind changed).
- Walls: the kit `WL` in 12wa-walls (header = manual; tools/walls/BRIEF.md): `WL.add(id,{name,set,col,build(K)})`, one straight description drawn on both faces, with openings, corners, half and third heights and lengths, far version. Designs 12wb-walls-*; look with tools/walls/look.js (`WSHEET('id')`, `WROW([...])`), pictures tools/walls/make_walls_*.py (at most 90 KB a wall).
  The user's rule: walls must be highly detailed; plank, fieldstone and timber frame are gone (`WL_OLD`). 12wb-walls-modern: `run(K).at/bar/box` = patterns that run on from piece to piece, `pb()` = a box with the wall's picture; wl_*_far = flat far pictures, change them with the shapes.
- Walls, more: sizes 12wa2 (`w.h` 2|3, `w.a/w.b` in sixths), curves 12wa3 (`d` 4, `cv`, `cg`; ask `wallP/wallLen/wallLocal/wallH`, never read `d`), the list, sections and old walls 12wa4 (`WL_OLD`: plank → wplnk), building made easier 12wa5. Three versions `w.v[1 near|3 middle|2 far]`, a shadow slab on layer 2; card pictures tools/walls/icons.py; `K.cuts` = real openings only;
  tools/walls/redo.js compares a partial redo with a full one. Things on low walls: `rec.wt` 1, `rec.y` = the wall's height (`wallTopsCheck` in commit). Room light: a square a curve runs through has its own dividing line (`cvSquares`). -toon: `lift`, `at/on`, make_walls_toon.py; -wood: `tale(K,n,p)`, `free(K,a,b,y0,y1,m)`, `along(K,d,o)`; `K.lift(outline,n,colour)`.
- Statues (05): `shapeMap(rec)`, `headOk(rec,v)`, `headFit`, `headAll` = the real free height above the very spot; largest 8.88 (the user's rule: four times bigger than before). `ogSubject(tight)` (13m8b) = what you look at under water, `ogHid(o,v,l)` = hidden by the sea floor or the city.
- 13zx-roofs3 (header = manual): what is solid about a roof (`roofSkin/roofGables/roofIn/roofRay`), `roofRoomAt(lot,gi,gj,l)` = room under it, cutting where roofs meet, its wall through WL (`rec.wl`). A roof makes no floor or ceiling (the user's rule). Tests tools/roofs: set.js RHOUSE/RVIEW, solid.js RSOLID, rays.js, mouse.py.
- 13h1b the purple monsters on walls (header = manual): `E.wl` is set while one is on a wall, `mzWorld(E)` is always where it is; about half their running is on walls (the user's rule). `MZHIT(E,{part,leg,dmg,lost,kill,weapon,own,at})` (13h1) is told of every hit; `mzSees/mzClear2` = no blow through a wall: every new attack in the Maze checks it when it lands.
  13zx-maze-marks: CRITICAL, hitmarker, `MZBEAM` the red beam over the boss's hall. 13h10a1 thins a mini boss to 20,000/6,200 triangles, `Boss.take` = their hide against guns, 13h10e their music. 13zx-fish: the winged fish (`WFSH_K` kinds, `fishMake/fishPose/fishShow`); where they swim stays in 08.
- 13zx-spray (header = manual): shark spray and the crafting section Gadgets (`CRAFT_SEC[id]='gadgets'`): `SPR` numbers and state, `sprUse()` what the hand does, `SPRC` the cloud, `sprWhiff(G)` a hunter's first whiff, `profile.sprLeft` seconds left in the open can.
- 13zy-phone-use (header = manual) using the telephone: `PHU.X` = the call, `phuTake/phuBack/phuDrop`, the hand is worked out from the receiver; both views on one timeline. 13zy-phone-life: what he does while he talks (`PHL`, acts of the free hand `LH`, the line's sounds); other avatars `st.ph={k,t}`. Tests: tools/phone/README.md (`PSET`, `PFILM`, `PCHK`, `PHL.do`).
- The car: 13zx-car (3 draws, three details, parts turned in the shader: a new material = a row in `CAR_M`, a new moving part = its name in `CARP`); 13zy-car-cabin his pose at the wheel (`CARF`, `carFig`, `carWheelMan`; `fit` presses him under the roof, `HK` = how far each hat may be squashed: a new hat needs a row; `carPack/carUnpack` = the pose as text for friends);
  Its looks: `rec.lk` rows p q d w y r v o t i (`carLook`), ten styles at the end of 13zx-car; parts to choose = 'where+name' in blender/beetle/extras.py; what's painted on it = a function in `ART`; `lk.m` = materials of its own for a car of a story (Inkwell's cab).
  -inout getting in and out: tracks of keys in the car's frame, `carScene`; `CARF.sd=1|-1` forces a door in tests; -sound: files from tools/cars/sounds.py, when a loop's length changes copy its LEN into `LOOP`; -passenger the companion (`CM`). `jbNotes(A,song,to,reps)` (12q2) plays a jukebox song into any audio node.
- Inkwell: 13s9e the stage magician (`INRM`): a trick = a row in `INRM.TR` made of phases from `INRM.PH`; 13s9f the chase over the roofs (`INRX`). Tests tools/worlds/noir-you. Never preventDefault on pointerdown in a dragging game: the browser then sends no mousemove while the button is held.
- Guns: after changing a gun's tracks `sh tools/items/r.sh file tools/guns/strip.js`, then `GCHK('<id>')` (hands off the gun, leaps), `GFP/GTP` for film strips. Weapons 13zx-weapons-c0..c4: `WPN.rope`, `WPN.back`, `WPN.arc/shock/zapTo`, `WPN.toss`, `profile.wpOut`; a weapon with `many` is made that many at a time.
- 13g9g the mine from the player's side: `cmpMap` draws the level's passages in place of renderMap while `MW.inT`; `cmpWhy(text)` just before a hurt() names what did it, so every new danger there needs one. A right click on a motherlode is dynamite, the pickaxe is left click.
- 13zy-use-aim (header = manual): the thing you look at is the thing that answers a right click: `useAim()`; whatever answers to standing near goes in its list. `useSmall()` closes a thing's small panel first.
- `pickSide/pickEdge` (05) = the upright side of a sunken tile, a lot's edge from outside. 12wa6 turns plank houses that became white brown again (once a planet, `state.wplk`; test tools/saves/white.py).
- A game on a planet whose controls are letter keys gets them before every other listener through `keysFirst(h)`; `keysHold(on)` = the keys that open menus do nothing while a game against the clock runs (06b). Try K, J, F, I, B with real key presses.
- Inkwell: a new kind of case 13s9g (`C.kind`), stake-outs 13s9j (`SKO`; `INR.lens.show(title,{paint,down,end})` = any drawn scene in the lens panel), small surprises 13s9i (`INREV.dev('word'|'rumour'|'sky')`, a new rumour = a row in `RUM`); `INR.busy()` = a chase or a fare is on, `INR.cr(text)` for labels with a sum.
- Maze: the monsters take turns (`mzTurn`, `mzRanks`, 13h1), the order of the depths `MZRN.ord`, twists `MZRN.TW` (13h4), over the top of a wall `MZW` (13h1b); a test player tools/worlds/maze/play.py. Lumbra: 13ot falling stars, 13ot2 dream rooms. The diner's dishes: 13n5f6 (`RSL.rank/hot/dishTip`; a card from the diner goes through `RSL.say`).
- The city as the builder's game: 13c7b (list beside you and labels over the rooms in build mode, `NCB.weak(u)`), 13c9b (`LIFE` = calls, inspections, festival; a new call = a row in `CALL`; test `LIFE.go('leak'|'fuse'|'parcel'|'lamp'|'insp'|'fest')`), 13c7 `ncbTaste` = what clients like besides (a new kind = a row in `NCB_RQ` too).
- Guns and friends: `GUN.sent()` = what to send of your shots, `st.gunfire` = where it goes on their avatar; tools/guns/gunner.py plays any gun on any world. The whole build mode by real mouse: tools/build and tools/items/buildcheck (READMEs).
- Working with several sessions: `sh tools/lead/merge.sh [words]` merges the agents' branches up to their newest finished commit (commits named "WIP" stay out), `sh tools/lead/after.sh` = lint, build, syntax. The online copy: `OWN` in build.py = how many big files go up as files of their own, `python3 tools/lead/artcheck.py` compares every packed file with the original. Memory after long tours: tools/perf/back.sh.
- 12w8d copy and turn (header = manual; the user's wishes): the copy icon beside storage and sell (`copyThing`: a move with `moving.copy` = the price of one, stays in the hand); a selected thing turns by the degree while the right button is held on it (`drag.type==='turn'`: `turnStart/turnMove/turnEnd`, `turnStep` = who only turns by 45 or 90).
  Something a thing keeps for itself alone (a planted time, a fridge's food) goes in `COPY_NO`.
- Creative mode (04c, header = manual; the user's wish): the title's second button, a game of its own where everything is free and unlocked (`CREATIVE`). Its saves have their own keys ('neon-orbit-c~...', `STORE` in 00; `SAME` = what both games share: settings, looks, blueprints) and
  account documents (`udoc(id)` puts `c-` in front: always use it, never `data/users/...` by hand, and take the path when a save is queued). `modeGo(on)`/`modeSwitch(on)`. Something new that costs materials: ask `have(need)` and `needPay(need)` (12), never `profile.res` yourself; money goes through `state.credits`. Texts there say nothing of prices: `crTxt` (04c) cleans every toast, a label with a cost asks CREATIVE.
  A snapshot of the account goes through `cloudSeen(docs,cached)` (04). `profile.devReal` = the credits somebody had before the time of endless money; `profReal` gives them back. `giftsOut` (10) takes the old test gifts out of the storage once.
- Blueprints (10b, header = manual; the user's wish): a lot's menu → Copy blueprint keeps the whole lot, at most `BPR_MAX` 50; Structure → Blueprints places, renames, deletes them. Both modes share them (`neon-orbit-bprints`, `neon-orbit-bprint-<id>`, account documents `bp-<id>`). Placing is a paste and costs what everything
  on it costs (`clipNeed`); things you haven't unlocked keep it from being placed (`clipLocked`). `diaryShoot({c,dir,rb,up})` (12t) = a photo of what's on layer `DIARY_L`, on nothing.
- 12p2/12p3 the wild trees ('pine' = five cartoon trees, `ctMake`): `blender/tree/make_tree.py`, then `node tools/pack_bare.mjs in.glb models/ctree.glb 13` (no normals in the file, `ctNormals` works them out at load). `CT_YEAR` what a tree wears through the year, `CT_LOOK` its colours, `CTW` wind, leaves that
  fall, chopping. The old tree is 'gtree' "Garden tree" (build menu, never changes with the seasons).
- 13e3 seasons (header = manual; only home and nhome, read off the planet's place on its ring, nothing saved): `season(id)`, `seasonDev('winter')`. Snow and wet lie on every lit material (00b): alive or held things need `snwOff(root)` or `NOSNOW` in their defines; `cvOver(p)`, `skyTop(d)` = what is under a roof.
  13e4 weather: `WX`, `WX_P` (chances), pieces of 70 s, `weatherDev('storm')`, `wxOff`; drawn on layer `WX_L` 11. Sounds tools/weather/sounds.py.
- Shores (03): `shoreJob(W,R)` makes the shape, `shoreWork(st,ms)` a little a frame in flight and while landing, `shoreMesh()` at once anywhere else; `SHORE_G.key==='?'` = still the plain ball.
- 13pa: `STL` = things that stand still aren't worked out every frame, only looked at twice a second (`STL.on=false` switches it off); `gqGone` = a disposed shape is sent to the graphics card again.
- 13pb: the shapes of a big planet you have left (Mecharis, Bolon, Lumbra, Atlantis, Inkwell) are taken off the graphics card and zipped, and come back during the next flight there. A shape whose numbers are read while you're away needs `geometry.userData.keep=1`.
- Far copies: `buildMiniJob`/`miniField` build one in parts, `snapJob` takes its sky picture in parts; its radius must cover the tallest thing on the world, and water on it writes alpha for that picture.
- Tests: with `GLW.draw=false` or a stubbed `renderer.render`, pictures come out empty and matrices aren't updated: draw again before judging looks. After a merge look for names used but never defined (eslint `no-undef` on an .mjs copy of game.js; names set as `globalThis.x=` are fine).
- Things on a wall (header in 12w-lot-grid): `rec.hy` = metres above or below the usual height, part of the item's key (`hangTag`, always through `itemKeyFor`); `hangWhy(rec,self)` says why one can't hang there, `hangLim`, `hangFit`, `hangSnap`; a new wall thing (`wall:1`) gets it all by itself, its size is measured from the model.
- Rain and thunder are real CC0 recordings (tools/weather/rec), quiet: never above the wind (the user's rules: realistic, no splashes, not strong). They play on `wxGain` (`busIn('wx')`, Settings → Sound → Weather). To compare loudness use dB(A): steps, tools and birds in the game lie between -31 and -45, the menu music at -17.
- 13i2 the Red Monster's hands (header = manual; the user's rules): 76 floating hands in six sizes (`BH_SIZE`, `BH_N`) all over the hall, never a stair; another hand for every slap of the song; attacks by 2-3 at once. Places in floor coordinates (x, z, y): `bhP`, `bhMe`. `bhLayout` = platforms at the eyes, ways up, the rest anywhere;
  `h.nb` = hands one jump away. `h.a` = what it's doing: 'beat', attack 0..5 (`BH_ATK`, one a size) or {k:'grab'} (a film has it; give it back with `bhHome(h)`), placed from the time left to its beat. `bhRound` starts attacks. Second round (13i3, header = manual; the user's rules, they replace "76 hands", low gravity and marks on the
  floor): 105 hands; every beat another hand, always on the same two places (`BH_SPOT`), left, right, left, right; nobody falls through a hand (`bhCatch`, `bhCarry`); a super jump instead of low gravity (13i6-boss-superjump, `fp.sj`; `BOSS.noSJ` = seconds without it); every blow 20 damage, no red circles; `BOSS.anger` 0..1 grows with every eye (13i7
  shows it). 13i4 the eyes, 13i5 a hand grabs you and throws you down after an eye (`bossGrab`, `BOSS.held`), 13i6-boss-hall the doors close, gaps open in the wall after every second eye. After a change: `BDROP(350)` 0 falls, `BBEATS(0,20)`, `BGRAPH(25)`; the fight is REALLY hard (the user's rule: better weapons, potions, stats and armour come later), `BBOT` shuts 2-5 of 8 eyes and loses. 13i8-boss-walls: upright orange hands you must wall-ride and leap off (the only ways up), 13i9-boss-clap: two hands squash you (the user's rules). Tests: tools/items/war/boss.js (`BGO`, `BFIGHT(t)`, `BBEATS`, `BGRAPH`, `BBOT`, `BATK([sizes])`). Protect a test player by refilling `profile.hp`, never with `VIT.inv`: that makes enemies ignore them.
- Long stops after a landing: time a real flight with a clock that runs inside a frame (not tools/headless/vclock.js, whose clock stands still there, so sliced work comes all at once). What is needed only once (shapes, plans, shaders) is made during the flight or in a frame of its own (`BOSS.pend`, `MZX.w`, `mk` in mazeTick = bodies a frame).
- 12zw the planet kit `PW` (header = manual; tools/worlds/RULES.md = how a planet becomes a whole game of its own): careers with ranks, contracts, shop, workshop, collection, talk, marks, goals, all saved in `profile.pw[world]` (`PW.S(w)`). Every planet's mechanics go through it, so they feel like one game.
  Try it: tools/worlds/go.js (`GOTO('mining')`), tools/worlds/kit.js (`PWDEMO()`). Things bought or won away from home wait in `profile.pwBox` and arrive in the storage at home.
- The online copy (`--artifact`) has no game.js: the code is in `packs/code.json` (gzip + base85) and `ASSET.code()` (loader.js) runs it. Check it with `node tools/check_slim.mjs game.js dist-artifact/packs/code.json`.
- 13zx-kitchen2 (header = manual): worktop, corner cupboard, oven, microwave in styles: KS = the styles the first three share (cn, ov), MS = the microwaves, KO[style] = an oven's fire and rings. A new style keeps the parts the cooking scenes move (drw, door, k0..k3; microwave B, door, pl, dial, b0..b3, tray) and the
  pan's height; a new moving part must be named in the idle([...]) list. K.plate with a hole: the bevel eats into both edges, keep it well under half of the narrowest rim.
- 13zx-farm (header = manual): breeds of cow, bull, turkey = a row in `BRD[kind]`, one shared mesh on 12v6's bones; -farm2 the beehives; -farm3 pens in styles, scenery only (Bolon's kit; the animals stay 13n8's: `no(x,z)` = where llamas may not go, `ks` its birds, `tn` its coats); -farm4 the Lab (every style needs Helix, Gear, SeedA, SeedB, Glow).
  12v6 feet: `anFoot` plants each foot on the ground it stands on; `anWalk`'s L = metres for a whole round of the legs, times the animal's size.
- 13zx-business, -business2 (header = manual): styles of the counters, penguin pool, businesses and rides. A new one = an entry in more(id,[...]) with parts (Bolon's kit) and put(add,g) => its animation. Shapes are kept in MGC as bz<id><style>_<part>: clear those when loading the file again into a running page.
- 13n5f* the player's diner (headers explain; the user's rules, they replace "SWITCHED OFF" above): a room with closed walls that he labels Diner (13n5f0: `state.lots[id].rm`; click its floor in build mode), one lot a planet, only home and nhome. Workers are unlocked once (`rslCost`: 500, doubling, six at most), no wages.
  Price = `rslWorth(id)`: Food level + `dishBuff` + ingredients. It earns on any planet while the game is open (13n5f4 `awTick`), with a cashier, a waiter and a dishwasher. 12v4: a higher Food level must have the better buffs (`dishBuff`: level 1 up to 50, level 2 from 53, level 3 from 70).
  12v8c: cooking makes a batch (up to 8) for one cooking film; it stands on the station as one plate with a number (`rec.ks`, `profile.stacks`): right click takes one, left click all. Tests: tools/restaurant/lot/README.md.
- The planets as games of their own (13c3-9, 13f1-9, 13g1-9, 13h4-9, 13m9*, 13n5g-k, 13n6*, 13om-r, 13r*, 13s*, 13t*): **tools/worlds/MAP.md** says what is where, the prefixes and the traps; read it before touching one. Before every update of the artifact: `sh tools/lead/lint.sh`, then `sh tools/lead/gate.sh TESTPORT PLAYERPORT` (lands on all planets).
- Atlantis, more: 13m9j Granny Moss the turtle (`ATXG`, `S.gran`; she needs `S.loop=null`, or 13m5b moves her while you're away), 13m9k currents (`ACU`, `atxCurAt`) and storms (`ASTO`, test `stormDev(1)`), journal plants `ATX_PL` 13m9c, drawings 13m9d; the submarine blender/sub/make_sub.py (its header names the moving parts).
  Inkwell: 13s9h the word on the street = a row in `INR.word`. First steps of a new game: 13e5 (`firstSpring`, `FST`). Bolon's stand-in player: `WORLD=bolon [CREATIVE=1] python3 tools/worlds/pip/play.py WEBPORT minutes out.txt [setup.js]` (tools/worlds/bolon/person.js); AUD doesn't run a shift: pass {each:t=>BRC.tick(.05,t)}.
- 13zx-plants* (header = manual) plants for the house and the garden: `PLN.add(room,id,name,price,{styles})`, a style's grow(F,r,L,rec) draws leaves with NAT.Flora; `w` in|ever|deci|gold = how it takes the seasons; leaves are `userData.soft` (take no room, stop nobody); water plants `wet:1`, `PLN.wetOk/wetY`. 13zx-fountains* fountains: `FNT` (jets, water that falls and foams, sounds), `fntFrame` in 13-loop.
- 13zx-flag: the flag (American, Ecuadorian), its cloth moved in the vertex shader. Every flags/*.png is a picture that goes in the middle of any flag (the user's rule; on the Ecuadorian one it takes the place of the coat of arms; build.py → images/fs_*.webp; needs Pillow). The user uploads them on GitHub, perhaps on `main`: fetch, look at each picture before it goes in (nothing sexual), build, update the artifact. Its rows in Customize: size (`FZ`), one or two poles, height of the poles (`FT`); `userData.posts` = the poles you bump into (`itemPen`, 11), `it.radBy(rec)` = the room it takes (`styRad`).
- 12w8s/12w8t spiral stairs: `wstPlan(H,en)` is the one set of numbers for the model, the steps (`wstTops`), what you bump into (`wstPen`) and the walk.
- 13l2 the boss is the beat (the user's rule: every beat you hear in the boss song is a slap of his hand): `BEAT.t` = seconds of the song you hear, `DRUMMERS[id]` who drums (the Champion with his own fists, `drmPose`; the Red Monster's slaps are 13i2's hands); `BEAT.test=seconds` holds the clock in a test. The song is 4 bars of slaps, 4 with guitar, then a loop (`BSCORE.loop`, which
  replaces `BMUS_LOOP`). The table 13k9 is written by tools/music/boss_rock.py: never by hand, commit it with the mp3s, check with tools/music/check_score.py.
- Emojis in texts are drawn by our own font "Orbit Icons": tools/icons/make_font.py (a row in G per picture), then build; a new emoji needs a row there. Item pictures: tools/nature/icons.py.
- 13pa: work for the graphics card and the next planet is prepared ahead, a bit a frame (header explains it); no second rebuild on Play.
- 13zx-sparta: soldiers (`SPX.K`), champion (`spb*`), plaza and ruins; its helpers (`zxKit/zxGeo/zxMesh/zxInked/zxLod`, `zxJobs` = shapes made during the flight) serve 13zx-maze too: walls as real blocks near you (`MZXK`, `mzxLay`, `mzxTick`; the plain boxes stay for far, shadows and camera), landmarks `MZX_LM`,
  what monsters do when left alone (`MZXM`), the Red Monster's moods (`MZXB`). A test browser empties `miniContent`: the real one is `window.__mc`.
- 12w7b mirrors (`mir(id,name,price,{...},K=>...)`): on walls and standing; they reflect through `mirrorTick` (12w7). Shapes shared with the styles kit in `SHP`.
- 12v7 kitchen (the user's rule: every dish needs its station): `KC_ST` (worktop, oven = the old id 'stove', microwave), `KC_OF` dish → station, within `KC_REACH` m, `kcNear/kcWhy`; right click on one opens the crafting menu with its dishes (`KCF`). `onTopOk` = what may stand on tables and worktops. Flour,
  butter, cheese, chocolate are made anywhere. · 12v8 cooking acted out: `kcCook(id)` runs a script as home scene 'cook' (12q61); `kcPay` is the only place that takes the ingredients and gives the dish. · 12v8b tools and bigger verbs · 12v9 one script a dish, `DISH_ACT[id]=K=>{...}`, ending with `kcTada`.
  A new dish = its `PLATES` row, `KC_OF`, `DISH_ACT`. Sounds `ck-*`: tools/kitchen/sounds.py.
- Planet's name over both maps (`mapNameSet`); I works over the Esc and Tab menus; shoe colour `cfg.lshoe`; the Tab menu has one box size for every page.
- 13z2 leaving Provisional Home: until you've been to New Home (`homeLeft`) `worldRow` lets you fly nowhere else and the rocket's screens show one big button (`leaveState/leaveGo`), which opens the planet scanner `#scanScr` (`SCN`).
  It shows the real planet (`makeNewHome` → `createNewHome({state})`), revealed line by line over a hologram. `WORLD_SKILL` = the badge of the skill on a world's card (the store has the community one, your own planets none).
  Cards carry stats only: the user writes the descriptions (`WORLD_DESC`, 14).
- Melee weapons (the user's wish: many, each with its own attacks, speeds and animations): engine `WPN` in 13zx-weapons-0 (header = manual): a weapon = `WPN.add(id,{...})`, its strokes are keys, first person is worked out from the third-person keys. -a* blades, -b* heavy and cartoon, -c* chains, taser, throws. Look at one and test it: tools/weapons/README.md
  13zx-weapons-d-feel (header = manual): what a hit looks and sounds like, `WPN.FEEL` by kind of weapon (one without a row in `OF` is a 'blade'), `WPN.MAT/matOf(E)` = what somebody is made of, `WPF.react(E,'nod'|'lean'|'spin',dir,k)`. -d-guard: held right click = guard, just before the blow = parry. Loudness: tools/weapons/loud.py.
  (`WFIGHT`, `DPS`; early weapons 5-6 damage a second, rare ones 9-10). The user's words for the Red Monster's second round: tools/weapons/BOSS.md, for the Maze's mini bosses, chests with teeth and rooms (13h9b-e, 13h10*): tools/weapons/MAZE.md: no red circles on the floor, 20 damage a blow.
- 13zy-melee-home (header = manual): weapon rack and stand, `rec.wp` = {place: id}, only shows what you own. 13zx-weapons-0: `A.el` = how far a stroke tilts with the view; `ALSO` = the Held/Running/Jumping numbers in the crafting panel, measure again (tools/weapons/dummy.js `WPLAY`) after changing a weapon. Tests: tools/weapons/high.js, rack.js.
- Firearms (54): engine `GUN` 13zx-guns-1, drawing kit and hands 13zx-guns-0kit (headers = manual), guns in -a* pistols and ammunition, -b* fast ones, -c* shotguns, marksman and sniper rifles, -d* machine guns and bazookas; `GUN.add(id,{...})` makes recipe, bag entry and numbers by itself; picture: tools/guns/icons.py PORT id --put. A gun's make() runs once a slice
- Armory and shooting range on the War Zone: 13f9d, 13f9e (`GUN.loan` = a gun tried but not yours); for home 13zy-gun-home (`GHM`): cabinet, rack, targets. The boss of a Lumbra fight takes at most a steady rate from guns and blades (13osb); 13oma shows the shapes of your spells while you hold the wand still.
  (13zx-guns-warm), so it must draw the same every time (`K.rnd`, never Math.random). Tests tools/guns/README.md (`GRACK`, `GFP`, `GTP`, `GPLAY`), sounds and licences tools/guns/sounds.md. Hits in front of the player go through `ENEMIES`, like the water shot.
- The user's car, an orange Beetle ('beetle', room Cars): 13zx-car the model (`CARM` its measures), 13zy-car-drive* driving, 13zy-car-cabin, -inout, -sound, -passenger; words shared by the files: tools/cars/BRIEF.md; model made by blender/beetle. `CAR` = the car you're in; ask the world about things near it only through near(f); a parked car's place is `rec.at`; `rec.tmp` = a borrowed copy, never saved.
- Car, more: 13zy-car-games (header = manual): laps (`LAP`, `TRK`, `profile.laps[world]`), cones, jump ramp, dust by ground, the camera under a covered bridge. `bridgeOk(dir,r,f,type)` (04): a road bridge needs both ends on land (`bridgeWhy`). `BR` (11) = [length, rise, half width you can walk, length of the end slopes, width]; the last three only for road bridges (railings `roadRail`).
  13zy-car-world (header = manual): grip `CAR.gk` by ground and weather, dirt `rec.dt`, wipers and drops, who steps aside (`BEINGS`), horn, swinging signs; test garden tools/cars/garden.js. 13zx-road: signs, traffic lights (one clock `TL`), barriers. `pathAtDir(d).i` = the stroke, its material `PATH_M[PMAP.C[i].mat&15]`;
  a path material with `pic` shares another's picture (`PATH_LAY`), `mk` = the paint on it (`pMark`, 02z). `userData.car.real` = the model is there: nobody can get in before.
  13zy-inkwell-taxi (`INRK`, header = manual): a 'beetle' with `rec.tmp` + `rec.taxi`; a new kind of passenger = a row in `KIND`. A beetle in other paint: `rec.lk.m` = {paint, wing: [hex, rough, metal]}.
- The user's telephone ('phone', House → Decorations): 13zx-telephone (header = manual), painted after their photo by blender/phone; using it 13zy-phone-*, tools/phone/BRIEF.md. `tools/pack_lods.mjs in.glb out.glb .3 .07` = a model with two lighter versions sharing its points.
- Car, newest: 13zy-car-scenic (header = manual): what only happens to slow drivers (ducks, a stop at sunset); anything that crosses the road goes in `CAR.walk` ({p,set,o}) and hops aside by itself. 13zy-car-lift: Pip thumbs a lift (`LFT.start()` in a test). 13zy-car-lids: `carLid(key,'hood'|'lid')`; the boot is `FR_BOX.beetle` (12v5), its contents
  in `profile.fridges[rec.fid]`. 13zy-car-picnic: `carPicnic/picEnd`, `PCN`. `LOAD` (13zy-car-drive) = the outline of what's on the roof, against branches. A new hat also needs a row in `DW` (13zy-car-inout). `ground:1` on an item = only on the ground. carPack's text ends "~<mud><slush>.<look>". Tests tools/cars: lids.js, boot.js, picnic.js, hats.js, styles.js.
- The submarine, 13m9l to 13m9q (headers = manual; model blender/sub/make_sub.py): `atxS().sub` 1 told of · 2 at the jetty · 9 yours, `atxS().sup` = the parts that are mended; tests `subDev(1)`, `subQuest(stage,{parts})`, `subVisit(kind)`. A new material on the giants keeps the cut-out for its cabin (`gntMat`, wrapped in 13m9q). Whatever sits in `fp.board` must live through `enterWorld` with `fp` null.
- The Maze's mini bosses (13h10a): `MBS.sees(B)` before every blow (none through a wall), `dm()` caps a blow at 20, harder = `pace` and hp in the kind's row, never the damage; hearts 13h10f. A room's light = a row in `RL` + a shape 'rl_<kind>' (13h9f).
- Guard and parry (13zx-weapons-d-guard): `GRD`, poses `GP`; an enemy whose blow should be parried in time calls through mzBonk / Foe.bite / spBonk; `GRD.meet(X,E)` for whoever strikes without hurting (13zy-training, the dummy at home). Tests tools/weapons/player.js (PBOT), train.js.
- The diner: `spare(id,M)`, `swap`, `room()` in 13n5f2; the Gazette's evening and dishes with medals in 13n5f6. 13zx-guns-tins: a style = put(K,T), in `ENEMIES` only while you're near.
- War Zone, newest: 13f9f the enemy's generals, one a campaign from the second on (`WZT` = the trick his soldiers know, test `wzGenDev('umb')`) and the order of the week (`wzWeekDev(n)`). `E.gbr` = a blow no guard holds; a new kind of blow of a soldier goes in BUSY and ATK (13f2) and HIT (13zx-weapons-d-guard).
- The mine, newest: 13g9j Boris the worm (`borDev('come'|'leap'|'feed'|'end')`), 13g9k cave-ins (`mnkDev()`). Mecharis' town: 13r8c wishes of the robots, 13r8d the town's thanks, 13r8e Penny's goods. The city: 13c9c traffic (`NCR.go()`). At home: 13zy-use-open doors and drawers, 13zy-use-small books, screens, clocks (tests tools/build/open.js, small.js).
- 12v8c: one set of ingredients cooks `KCB.SET` (4) plates everywhere, `KCB.sets(n)` = sets for n plates; tools/restaurant/lot/farm.js = how much farm a diner eats. 13n5f5: the Gazette's evening is event 'eve', at most 4.7 stars before it.
- Windows over several storeys (04): a window belongs to its lowest wall, `winFit(...).U` = storeys it goes on up, `winUps/winParts` = what each storey's wall draws of it; test tools/walls/tallwin.js.
- What a skill does in numbers: `SKX` (12zs), read by the effect and by the text. XP: about 45-70 a minute for every way of playing (tools/worlds/CHECK.md = what the game says against what it does); contracts give it through `PW.xp(w,pts)`, what earns by itself through `xpSelf` (12v).
- 13r8c a new kind of wish = a row in `MCWK`; 13r8d `mctHeart(n)`, `mcrOn('party')`; 13r8e `PNY` = the deals of the hour. A `PW.mark` with `map:1` = only on the big map. 13zy-use-rides: rides at home, a closer look at pictures (`RID`, `CLO`). 12w-lot-grid `BACKED` = things that turn their back to the wall until turned by hand. The Diary's people and creatures: `DCF` (13zy-diary-folk), portraits tools/diary/portraits.js.
- What answers a right click: 13zy-use-aim, small reactions = a row in `POKE` (13zy-use-poke). `softAt` (05) = a thin thing under the mouse, `SOFT_HIT[type]` = picked by its closed box while building; `hangsFrom(lot,gi,gj,l)` = is there something to hang from; `reachFar/reachOk`: the raised view measures reach from his eyes.
- 13zy-diary-all (header = manual) the Diary's Collections: every planet's finds in one place, read from `PW.S(w)`; a planet that gets a new collection needs a row there. What the skills change stands in one list, `SKX` (12zs): the game counts with it and the texts show it.
- `keysHold(on,but)` (06b): the letters in `but` still work while a game holds the keys. tools/test_build.py stops when game.js isn't what src/js gives: run build.py first.
- Paintings: every picture in `paintings/` on GitHub becomes a painting (build.py cuts it to a square by itself, `paintings/README.md`); all paintings are square, also future ones (the user's rule). 12q-painting `PNT`.
- A planet that gets something new where an old save has something built: never delete it, move it (`cmpMakeRoom`, 13g6: lots with everything on them, connectors, things in the open; test tools/worlds/mining/oldsaves.js).

## Music

Main menu soundtrack: `sounds/music-menu-flute.mp3` (128 kbps stereo), rendered by `tools/music/menu_flute.py` from the CC0 VSCO 2 samples (see tools/music/README.md); played looped by 12z3 (`mmusTick`) while `intro.menu`.

## Menu buttons

Main menu Customization (`tiChar`): `CUST.menu` shows the Character | Rocket tabs (`.cuTabs`, `custTab`) in `#custom` (made big, `.big`) and in the rocket customizer (`rkcOpen({menu:1})`, `rkcExit` back to the title); changing tab saves the tab you leave.
Title screen (`.tiNav`) and Esc menu buttons are cartoon space buttons: ink outline, hard drop shadow, starry fill, a round badge
with a minimal icon (flat fill + one ink outline, no shading or faces: the user wants them cartoonish but minimal). ui_buttons.py writes both
the title nav markup in `src/page.html` (`TITLE_ICON`) and the data-URI icons (`ICON`, `::before`, Esc menu header and tabs). Their CSS is
`src/css/z-buttons.css`, generated by `python3 tools/ui_buttons.py` (edit the script, not the CSS). Accent colour per button: `--ac`. The title buttons are drawn at `zoom:.75`; the logo is `.tiLogo` font-size in style.css.
Fonts: Fredoka (`fonts/Fredoka.woff2`) and Chakra Petch (`fonts/chakra-petch.css`). Any `fonts/*.woff2` not named in a fonts/*.css becomes an @font-face named after the file.

## Sound effects folder

`sound-effects/` holds every sound effect as an mp3, in folders by when it plays, with a README table (for the user to listen to).
They're rendered from the game's own sound code: `tools/sfx/catalogue.py` lists each one (folder, name, when, seconds, [[time, JS]]),
`python3 tools/sfx/render.py` (test server on :8765 running) plays each into an OfflineAudioContext (suspend/resume for timed steps),
normalises the peak and writes the mp3s. Add a sound to the catalogue when you add one to the game, then re-render and rebuild the README.

## Performance notes

- The shadow map is drawn once a frame (`renderer.shadowMap.autoUpdate=false`, `needsUpdate` set in `lightTick`); with autoUpdate on, every other
  `renderer.render` of a scene with lights (minimap, previews) redrew it.
- Never draw the world straight to the screen (three.js then builds every material a second time, tone mapping in it: that was the inventory lag): the inventory map (`invMapFrame`, `INVRT`) and the minimap draw into their own picture every 4th frame and paste it. `renderMap`, 08: `MAPRT.rt`; `mapCam.far` 80, not through the planet.
- `planet.raycast` is an exact sphere test (03): the CPU mesh is a plain sphere, and testing its ~200k triangles cost milliseconds per aim ray.
- Exposure read-back is asynchronous (PBO + fence in `litMeasure`); a plain readPixels stalled the CPU on the GPU every 15 frames.
- The planet shader holds 24 lots (`uLotC/X/H`: `lotPress` pushes the ground down under each, `aboveLot` hides it). Lots are flat and sit
  below the curved ground in the middle (big ones by .3 m), so an unlisted lot had the ground bulging through it. With more than 24 lots,
  `lotsNearest` (03) sends the 24 nearest the camera and `lotNearTick` (13e) re-uploads as you move.
- `updateBpTip` limits `ray.far` to 6.5 m. Profile JS per frame with /tmp/tests/prof.py (wraps named functions, ms/frame).

## Looking good from far away

- SMAA at the end of the composer (`smaa` in 00, off on Low): the composer's buffers have no multisampling.
- Planet shader: `fw` = metres per pixel (`fwidth(vP)`); fine patterns (grass texture `gt`, the fast `b` pattern, noir hatching and tufts, ore)
  fade to their average as `fw` grows (`fine`, `mid`), so distance gives a smooth colour instead of grain. Water does the same (`rf`) and works
  out its view direction in world space (`vWp`, `vCen`, `cameraPosition`) so far copies reflect correctly.
- Sky snapshots of other planets (`snapMini`): 512 px with mipmaps and anisotropy (they sparkled when shown smaller than the snapshot).
- Ground textures get the maximum anisotropic filtering (13e).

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
- Little's head centre is (-.046, .80, -.077), radius .203 (model units, 1 tall). His legs split along the measured gap
  between them (x about -.028); his hanging hand and his right shoe are told apart by height (hand above y .13).
- `rkCutMat` only adds the paint finish (`rkFinishInject`) to lit materials: the ink shells are MeshBasic, have no `normal`, and failed
  to compile once wings or an antenna were changed (they get cut too).
- First-person tools: the tool is drawn first, then the gloves on top (`vmRenderPass`), and the outline is a screen-space
  silhouette (`toolOutlinePass`). A script named like a stdlib module (`inspect.py`) crashes bpy: name scripts carefully.

## Ideas offered to the user but not taken up yet


- Paintings go back to storage when the wall they hang on is removed.
- A small statue standing on a table moves with the table.
- Floor-grid sizes for furniture other than the sofa.
