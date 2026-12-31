# Little, his movements, tools in hand, inventory, the alien helper, the monkey

Part of the project notes (index in CLAUDE.md). Newer lines stand further down and win over older ones; the headers of the source files are the manuals.

- 09 avatars: `newToon`/`toonAnim`/`dressToon`, Customize (`#charSet`, `lookGroups`). Little is the only player character (`TOON.cfg.model` forced to 'little' at load);
  Classic and Guy stay in the code for future NPCs, their Customize options are gone. Hats: `dressHat` (colour `cfg.hatCol`, design `cfg.hatDes` plain/twotone/stripes/panels/propeller;
  panels and stripes are separate inked pieces; the cap's bill is an extruded shape tipped up; `hatProp` spins a propeller, faster when moving); the hat rows hide with no hat (`.hatgrp`); picking a double jump plays it 3× on the preview (`charDjPreview`/`charDjStep`, `CDJ` in 08's `charLoop`: side on for the somersault, front on for spin/star). Little's double jumps are posed for him in littleAnim (12s): somersault tuck (`T.tuck`), spin with arms out and one knee up, star with arms and legs wide (limbs through uAbR/uAbL (+ uSwim gate)/uPi/uKick/uFlut/uSpread; `st.dj` overrides `TOON.cfg.dj`); his walk follows the user's Mickey reference (arm swing through uPiR/uPiL, bounce `q2`)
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
- 12n Cool Ass Monkey: the user's clothed monkey (blender/monkey2/prep.py → `models/monkey.glb`, ~18k triangles, 1024 JPEG; baggy
  trousers, bandana, hands in pockets), a third of your height, wandering your home planet. No skeleton: `MK_GLSL` walks him in the
  vertex shader, normals included (`mkDeform` from `beginnormal_vertex`): per leg the foot stays flat about the ankle, the knee bends
  just after toe-off (`MK_KNEE`), the hip swings (`MK_SWING`), the swinging leg lifts; the body drops while the legs are apart; a
  hands-in-pockets strut on top (hip roll, lean, shoulder twist, head bob), looking about (`uLook`) and breathing when he stops.
  Speed comes from the stride (`MK_LEG`, `MK_PERIOD`) so his feet don't slide; he turns toward his heading at 3.2 rad/s (`M.face`).
  Test: /tmp/tests/mkbig.py (his own little scene, phases side or front)
- 12s1 Little's arms, one set of maths for every pose: `laAng` (shoulder angles uAbR/uPiR/uPiL + elbow, turn-in, wrist in `T.arm[i]`), `laReach` (hand position + elbow
  direction: swimming strokes `laSwim`, wall riding), `laWalk` (walk, run, jump), `laCalm` (something else wants his hands), `laNow` (the arm as it is now; `littleHandR` uses it),
  `laPut` writes the hose curves `uAg`/`uAq` the shader draws. The elbow is halfway down and only folds forward. `uTw` = shoulders against hips. Carried tools: `a.hq` holds
  the head up and out to his right (12s2). Film strips: /tmp/tests/strip.js (`STRIP([{st,ang,...}])` on a plain background with light skin)
- Hitboxes: `itemPen` (11) uses the model's real outline between ankle and head (`itemHull`, 16 half planes, cached by type/length/size); `HULL_NO` = walk through, `HULL_R` = trunk radius.
- On top of furniture (13zy-stand-on, its header): from .19 m above a thing's own floor its real shape counts (`frnPen` in fpBlocked, `frnTop` in updateCamera), below that the outline as ever. The grids are measured 2 ms a frame while you're near; `frnGrid` finishes one at once when you touch it (about 10 ms, 27 at most). Not stood on: wall and ceiling things, `HULL_NO`, `HULL_R` (crops, trees, animals: you jump over what's lower), stairs, elevator, flags' `posts`, tops under .19 m. `fpFloorY()` = the floor under you while you stand on something (companions and pets go there). Test: tools/items/stand.js.
- Seeing them: Settings, Graphics, "Show hitboxes" (`SET.hit`, 13zy-hitboxes; its header is the manual). Red blocks, green holds, drawn from the same numbers as the collision; what has no shape there is found by asking `fpBlocked`/`fpGround`. A new way of blocking on a planet shows up by itself (felt, a net of 35 cm); a new `S.b/S.c/S.q` kit planet goes into `kits()`. `fpBlocked0` (11) = `fpBlocked` before other files add to it. Compare the two after any change to collision: `tools/items/hitcheck.js` (`HITWAIT()`, `HITCHECK(400,{air:2})`: noRed and noBlock should stay about 0).
- What it showed about the collision itself: a thing on a lot blocks only up to 2.2 m from its middle (wider ones, bghotel, bgcarou..., let you through further out), one in the open 4.5 m; on other planets high things in the open (over `FRN.LOW` 2.2 m, or wider than 3 m from the middle: shops, columns) block however high you are.
- Heights in the open (`frnOut`, 13zy-stand-on): own planets everything; elsewhere trunks, crops, animals (`HULL_R`) and low things. The arenas don't need things as walls (maze `mazePen`, towers `cityPen` without a height, halls and kits their own), and the jetpack goes higher than any low thing. `frnHigh` of a cartoon tree comes from its wood (`CTW`; its own meshes are unseen: before that every trunk at home was open from .2 m up).
- Edge of a lot with `F.hs` (12w3 `lvBeside`, `lvPen`, `lvSlip`): from outside only a real step over .46 m counts, from your feet to the lip in front of you, .32 m before the stone; the lip is up to 1.8 m high at corners. Up and down go to the planet's middle, the sides along the lot's own up: walking off a high edge he'd fall into the stone, `lvSlip` pushes him out. `lvGround` gives a raised tile only where you're really over its top. Test: tools/items/edge.js.
  Creature noises go through `hearK(point, reach)` (12z): 1 beside you, 0 past reach
- 12r alien's whistled tune; his pose (`alienPose`, called at the end of alienUpdate): the head turns on the neck (`uHeadM`, pivot (0,.36,.02),
  looks round in flicks, drifts, cocks, follows the camera within 5.5 m) and each arm swings from its shoulder (`uArmRM`/`uArmLM`, capsule weights
  `apArm` in `AP_GLSL`, normals turned too). Arms point along directions (`tgt`, right-arm x; the left mirrors) for idle/walk/whistle/groom/sit-up/
  hammering, and he waves (`AP.wave`) when you come up (25 s cooldown). The hammer and the antenna glow follow (`alienHeadPt`) · 12s Little (character model, strut, smooth skin; `aPart`/`aSide` label his separate
  pieces and legs, `littleLeg` blends both legs' motion, single-jump pose, `littleSwim`: breaststroke under water, treading
  at the surface, head-up front crawl, `uRun` run cycle: heel kick, knee drive, flight phase, pumping arms; `st.run` 0..1 from
  speed over 3.6 m/s, also used by Classic/Guy in `toonAnim`); his wave is an occasional idle gesture (`T.gt`, `uArmDn`)
- Little is never too dark (the user's rule): `HERO` (12s, set in 13e for the exposure) is the least light he gets, `HERO_GLSL` in his shader and `heroWear` on his clothes. His eyes are black on every skin; white ones are a choice in Customize (`TOON.cfg.leye`, `uEye`)
- His face (12s `LITTLE_EYE`, `LITTLE_SKIN`, 12s01): eyes and the grin's outline are drawn anew over the ragged paint, only the teeth are the texture's own; body and head are plain skin whatever specks the paint has.
  Whatever bends with him (armour 12s4, diving gear 13m8b, springs 13i6, the suit 13zx-tools7, clothes) takes `LITTLE_UNI`, `LITTLE_LEG` and `LITTLE_GLSL` into its shader. `LITTLE_UNI` holds the functions of `LITTLE_EYE` (`litEye`, `litGrin`, `litMouth`), because `LITTLE_GLSL` calls them: without them the shader doesn't compile and the thing is simply invisible, with only a console error (30 Dec, all armour gone since the white eyes). After a change of 12s dress him in an armour and in diving gear: `tools/items/little.js`, `ltl.py`.
  `litEye(n)` = a direction from the middle of his head in the nearer eye's own flat coordinates and how far the hollow reaches there; `litGrin(n)`, `litMouth(n)` = the same for the grin and how far from its edge. White eyes fill the hollow (vertices pushed out to a ball level with the skin) and show a picture (`pupTex(kind,colour)`, `LITTLE_PUPILS`; a new pupil = a row there and a branch in
  `pupDraw`, the button in Customize draws itself). Saved: `TOON.cfg.pupil`, `.pupCol` ('' = its own colour), in saveLook, profLook, profClean, lookKey. `littleEyes` (every frame): glances, eyes ahead of
  the head's turn, blinking (`uBlk`, a lid of his skin). The big grin is his only mouth (the user's rule); `U.uMouth` (index in `LITTLE_MOUTHS`) is set by films and moments and only opens or shuts
  the jaw (`littleMouth`, `LITTLE_JAW`, `uJaw`: the lower edge of the grin rises to the upper one). Shoes: `uShoe` paints only what is really red in the texture and is never taken for skin.
  Close-ups of him in 3 s: tools/items/little.js + ltl.py; a changed shader without a build: tools/items/glslfx.py
- On the hoverboard his head stops at floors and roofs: `boardHover` (12u).
- 12s2 held items in third person (`littleHeld`, end of `littleAnim`): `st.held` (inventory key; your own avatar uses `heldItem`) and
  `st.swing` {kind,t,face} (yours: AXE.chop/PICK.mine started in third person); other players' avatars will pass theirs. `littleHandR` puts
  his right glove where the shader does (same arm maths); models from `lhMake` (grip at the origin, +y handle, +x edge), children of `T.mov`;
  swings drive `uAbR`/`uPiR` from keys `LH_AXE`/`LH_PICK` through `axePose`
- 12u hoverboard (ride with E, `BOARD`; Space jumps once `boardJump`/`BOARD.jy`; quiet hover hum `boardHum`/`boardHumTick`; hzItems never hides the ridden board;
  crafted, not bought: `craftOnly`, recipe needs chips 3 + iron 4 and skill 'hb' (tree 'hover' with `between:['gp','e1']`, node `prevAny`: open from Magic or Exploration)) · 12v farm auto-sell, stack sizes (`stackTxt`, `stackCls`, 1T max)
- 12x meditating: while the Esc menu is open (walking only) the player floats up cross-legged (`ZEN.e` 0..1 → `st.zen` for
  `toonAnim`; Little uses the shader uniform `uZen`), a glow ring under him; the player's view does NOT change (the user's rule: `zenCam` is a no-op unless `ZEN_CAM`, which keeps the old
  orbit out front with `setViewOffset`).
  Little's lotus (12s `littleLeg`): legs on cubic curves to raised knees, shins crossing, shoes under the opposite knees rolled onto their outer edges (soles to
  the sides); hands raised clear of the shoes; his jaw shuts (`uJaw`).
  Lot camera (12x2, Sims 4 style): in third person on a lot (`lotCamWanted`) the pointer unlocks, the camera rises behind you (`lotCam` blends it in after the walking camera, `LOTCAM.dir/pitch/dist`), right drag turns, wheel zooms,
  WASD walk camera-relative (`lotCamWalk`; never click to walk, the user's rule), left click uses what's under the pointer (`aimCenter`); walls cut on the near side (`viewMode` 'up' + `wallCutStep`), upper storeys/ceilings hide. Stepping on or off a lot counts
  after `LOT_WAIT` 3 s (the user's rule) and the heading is kept across the switch, or S walked you back and forth over the edge. On/off: button `#lotB`, L, Settings (`SET.lotcam`). `lotCamLeave` restores everything and relocks.
  For future enemies: `playerIgnored()` is true after `ZEN_IGNORE_DELAY` (5) seconds of meditating, false once the menu closes
- 12y water shot: left click with an empty hotbar slot (hold = keep firing; on Bolon's ground 13n9b breaks off a snack). The hand is the user's `point` glove (`PSG`, 13j) as a
  finger gun: first person `wgVM`/`wgPose` (cel shaded `gunGlove`, rubber-hose arm, the thumb drops like a hammer via `uTh`, kick about the wrist, `WGUN_AT`);
  third person and other players `littleGun(T,st)` from littleHeld with `st.gun` {k raised, kick, pitch} (his own right glove hidden by `uGun`), the drops leave
  from the fingertip (`wgTipTP`). Each shot kicks; cel-shaded water blobs (`waterBlob`) arc to the crosshair and splash (`wgSplash`). Held tools hide while it's out.
  Enemies: push `{pos:()=>V3, r, hit(o)}` onto `ENEMIES`; blobs home in within `WATER_AIM` and call `hit({dmg:WATER_DMG,p,dir})`
- The alien helper (08): `blender/alien/prep.py` repaints his skin one even green (the texture had baked shading per unwrap piece);
  his normals are smoothed across seams; his idle (breathing, ear flaps and twitches, tail swish, antenna wobble) is in the vertex
  shader of `alienNodPatch` (12r), driven by `AT.U.uIdle`. The hammer sits in his right hand nub (`U.hm`, model (-.19,.2,.27)). Squirrel moods (`SQ`, `squirrel(dt)` in 08): quick darts (`alienStep` speed 4.6) round `SQ.anchor`, freezes with head flicks, grooming, standing up; hops from distance moved (`SQ.hop`), squash on landing. Skin look: `alienSkin` (MeshPhysical with sheen and a little clear coat;
  on skin-green texels: mottling, fine pores, rim and thin-part glow, saturated shadow fill).
- Little's left arm (12s `littleArmSwap` at load): above the waist the left half of his body is a mirror copy of the right half, cut cleanly along his middle
  (`mid`), run into his own left side at the waist, and the left glove is the mirrored right one, so both arms are mirror images (cutting only the arm off by
  centroid left a torn stub at the shoulder: look at him with a light skin colour, on black it doesn't show); the arm shader block bends both elbows the same way (walk/run/swim); `littleHandR` follows the same maths
- (See 12c for tool swings: right to left.)
- 12z5 inventory crafting: the left panel is an icon grid (`craftGridRender`, `.cIcon`, green dot = affordable); picking one shows it in the map's
  place on the right (`craftShow(id|null)`, `#invItem`: the thing turning (`ivpModel`: `lhMake(id)` / `boardMake`, drawn by `ivpFrame` with the main
  renderer into `#invItemPic`'s rect from `invMapFrame`, no tone mapping; nothing opaque may cover that box), its note, Craft (`craftDo` in 12), cost
  (`craftCostHTML`, red when short, `credits` shown as ₵). The YOU box (character + ✎) sits under the map; the corner minimap hides while the inventory is open
- **Crafting's sections fold** (13zy-craft-fold): a click on a heading, only in the whole list; `SET.cf` keeps it. Weapons, firearms and armour begin shut until he has been to the War Zone or The Maze.
- 12z4 inventory animation (`invaOpen`/`invaClose` from openInv/closeInv), the user's script for first person: the tool in hand is flicked away to
  the right (tumbling out of frame), the hands open (the user's `glove_open`, blender/gloves), reach up and grab the hotbar's top edge (`glove_grab`),
  press it down a touch, then yank it up (that's when 'invopen' is added); they let go part way and drop out of view. Closing: the inventory slides
  down on its own, then the tool comes back up from the lower right in the hands. The hands are drawn on their own canvas above the page
  (`INVH.cv`, own WebGLRenderer, z-index 9; arms in the player's skin colour `fpArmCol()` = `TOON.cfg.lskin`, also used by the walking arms `ARM_M`) so they can be in front of the hotbar; poses `INVH_POSE`, cuff points `INVH.wrist`, sequence
  `invhStep` (timings tR0/tR1/tG1/tP1/tE). The tool's drop/away/pick moves the view model itself: `invaVMProj` takes over each visible vmCam
  child's matrix for one frame (handed back by `invaVMDone` after the draw). Tests freeze it with `INVH.tFix` (open) / `INVH.pFix` (pick-up).
  Third person: his bag, see 13zy-bag below (the old sack `invaLittle` is replaced). XP bar
  fixed at the bottom (the inventory sits 30px up to leave it room); the level badge is a plain number (the user's rule)
- Right click on a tree never swaps what you hold (the user's rule): axe in hand = chop, anything else = 2 leaves (`harvest`, 10).
- 13zx-tools*: tools and hoverboards in looks (`TGL.T[tool]` = {id,name,from}, first = stone; `tkModel(tool,id)`, `tkLook(tool)`, `profile.toolLook`, sent to friends as `tl`): grip at the origin, +y to the head, +x the edge. Chosen in the inventory's item panel. -tools7 (kit), 8, 9 the suits of armour
  (`armorSuit(id)`, moved by Little's own shader; numbers and shader in 12s4; WHEN one is worn: 13zy-class-5armor, `notes/fights.md`).
- Suits of factory parts (arplate, arcarbon, arpower): 13zx-tools9b-suits; `ARMORS[id]` may also say run, jump, mel (×) and heavy (thudding steps), done in 13zx-weapons-l6-suits. mel goes through `WPN.hurt`, not for thrown blades or guns.
- 13zx-toolswing: strikes of hammer, hoe, spear (`SWT.K[tool]` .vm/.tp = a track of [time, key, easing] and its keys); anything that sets `spearThrust` starts one; `SWT.wait` = what shows only at the blow.
- 10d-cues-hands: the sounds of tools, body, health, talk, hoverboard, water gun, emote (lines of 10c's table). The alien helper speaks with `aliSay('Glad'|'Sad'|'Ask'|'Warn'|'Hurt'|'Busy')`, never with a beep; his files are cats, made by tools/hands/sounds.py. Inside hoeDig and spearFish it has to stay `sfx(…)` (13zx-toolswing holds those back until the blow).
- Pausing never moves the view, and in first person his body isn't drawn then (the user's rule; the skill tree's portrait still needs it: `skTreeUp`).
- 12c swing: right to left, cartoony (the user's rule), the blow lands at .43 s (`CH`). `toolBend/bentPt` = the rubber handle: a new axe or pickaxe model goes through `toolBend` in both `fill` and `lhMake` (13zx-tools6). `smearMake/Set/Span` the smear, `SWH/toolNext` holding chains strokes. 12s2 `lhSwing/lhFists`.
- 12z4 timings are `INVH_Q` (replaces tR0.. above); the left hand comes from the left edge, the right one stays. Nothing may be created while the inventory opens: `invWarmTick` (`INVW_STEPS`) prepares it in quiet moments.
- The hoverboard in the hand: `board.hand`.
- Little's head centre is (-.046, .80, -.077), radius .203 (model units, 1 tall). His legs split along the measured gap
  between them (x about -.028); his hanging hand and his right shoe are told apart by height (hand above y .13).
- First-person tools: the tool is drawn first, then the gloves on top (`vmRenderPass`), and the outline is a screen-space
  silhouette (`toolOutlinePass`). A script named like a stdlib module (`inspect.py`) crashes bpy: name scripts carefully.
- Hoverboard upgrades (13zy-parts-board): `HBU.L` hbturbo hbjets hbwing hbnose, owned = `profile.res[k]>0`, switched off = `profile.hbOff[k]`; `hbOn(k)`. `BOARD.SPEED/JUMP/AIR` are read from them; `BOARD.sp` = Space held, `BOARD.gl` = gliding (12u's boardHover falls no faster), over an edge the board falls instead of being pulled down. Pieces are drawn with `tkDef('hbpart',...)` and put on every look by `hbDress` (a new look of the board is measured by itself, three are set by hand in `FIT`).
- Suits and shields made of parts: 13zx-tools9b-suits, 13zx-weapons-b5/l5-shields (`SHLD`), l6-suits (ARMORS run, jump, mel, heavy).
- Tools made of parts (13zy-ptool-*, each file's header is its manual; all carried through `WPN.add`): chainsaw (`SAW`, 2 s × tree size), jetpack (`JET`, worn = `profile.jet`, friends see `st.jet`), scanner (`HSCN`; `SCN` is the rocket's planet scanner, 13z2), drill upgrades (`DRU`), grappling hook (`GRP`).
- **`airOff()`** (13zy-ptool-jetpack) = where nothing may lift him off the ground (Red Monster's fight, Atlantis, under water, sitting, board, car, films, ...). Whatever flies or pulls him must ask it. `jetOff()` = that, or no jetpack on. `JET.rock(dt)` = the deep mine's roof above him; `JET.MAZE` = 5 m, the highest in the Maze.
- The scanner finds things through `HSCN.SRC[world]`: a new world adds its own list there. `PW.mark(world,{thru:1})` = a mark seen through the planet.
- Drill upgrades: `drHas/drOn(k)`, owned = `profile.res.drbit/drmotor/drmagnet`, switched off = `profile.drOff[k]`; `drBite()` (× speed) and `drMag()` (metres) are asked by 12f2 and 13g2.
- The hook asks `GUN.world` for walls; trees let rays through, so 13zy-ptool-grapple has its own `trees()` (crown and trunk as flat balls).
- `W.lh` in 13zx-weapons-0: the left hand on a second handle. `leftFp` may be a getter (left fist in first person only during a stroke).
- Playing them in the test browser: tools/items/ptools/ (saw, craft, jet, scan, drill, grap .js; load tools/worlds/go.js first, and jet.js before the others). `CRF(id)` crafting from exact parts, `CRC(id)` Creative.
- **His arms in first person** (12z4-inv-anim): the colour is his skin (`TOON.cfg.lskin`): `fpArmCol()` for lit materials (`color.set`), `fpArmRgb()` for the hand-drawn one (`drawnMat`: shown as it is, so already in screen colours). `invhHose()` faces outwards; built inside out (until Dec 26) the outline round an arm covered the arm and every skin looked dark brown. Look at a bright skin (`TOON.cfg.lskin='#e8792b'`) after any change to arms.
- The big map (M): left click, right click, Tab, M, Esc close it and do nothing else (`MAPX`, 06b).
- `uLid` (12s-little, 0..1): his eyelids come down, only used in films.
- Trees: leaves can be picked from a quarter grown (`ripeAt`, 05), wood only full grown (`grow` 900 s).
- 13zy-moves (header = manual): dash (Left Alt, `DSH`: distance, stamina, one frame without damage), crouch (C, `CRH`: speed, how far you're spotted through `needNotice()`; the War Zone asks needNotice too), the emote (Y, `EMO_T` in 05, built for Little: `epose` the body, `eyes` the eyes, jaw, tongue, heart). Slide (`SLD`): C while running; friction `FR`, downhill `HILL`, ends in a crouch while C is held. All pose him through `st.mv` round littleHeld: any other move of his can use it (body lean/stretch, spine, arms, shoes at places in metres).
- Ctrl only dives (while swimming). The roll it did on land was taken out (the user, Dec 26); the dash (13zy-moves) does that job. Its row in Controls is called Dive and keeps the id `roll`, so keys people have changed stay.
- Closing the building menu (B, "Go back to world") puts him back where he stood when it was opened (`FPB`, `backHere()`, 06), same height, view and way he faced; the camera of the menu no longer matters. If something was built on that spot: the nearest free place, not through a wall and on the same floor if possible.
- **Hands with a tool, third person (12s2)**: `lhShut` closes the glove round the handle, `lhF` sets how far; the swing (`lhSwing`) keeps it shut. The drill's ride (12s7) shows closed fists on the grips (`T.fists`); `drrOpen(T)` puts his own hands back.
- **The bag with more than 48 kinds of things (12 `BAGX`)**: it gets more rows and scrolls (`#invBag`); before, the rest was in nobody's sight.
- Boulders on open ground have a seam (12f `seam*`, header): after two blows a crack opens where you see it, each blow with the crosshair on it moves it, the third splits it for 15 stone; any other blow counts as ever, 5 stone. `toolTarget('pickaxe')` (12c) takes the boulder whose crack is under the crosshair first. Not on the mining planet, not for the drill. By real keys: tools/items/stone_hand.py aim|plain.
- Fish die from anything that does damage (the user, 28 Dec): 13zy-fish-kill (`FKL`, header = manual). Whoever kills a fish calls `FKL.kill(F)`; near fish stand in `ENEMIES` with `fishy:1`. Dead ones have a key ending in `_d` and hang still in his hands.
- **13zy-bag-\* The bag he opens with the inventory (third person, and how others see it)**. `IBG` is all of it. -0-model: cloth, leather, straps (a rope with weight), the lid as a ribbon; -0b-styles: the six bags and the small things in them;
  -1-body: one flat pose of numbers (`IBG.KEYS`), hands put on points of the bag (`IBG.pt`, `IBG.hand`), so they stay in it however it rocks; the cloth bulges round a glove by itself; -2-acts: opening, the 13 acts, closing, the director, on his lap and in the water (`IBG.place2`); -3-hook: looks, net, hover, sounds, warm-up.
  A new act: `A.name={T, w, m:'s' only standing | 'x' everywhere, ev:[[secs, S=>…]], f(P,t,S)}` writes a pose at time t; the way in from any other pose is blended for you. A new bag: `IBG.add({id,name,H,rx,rz,geo,make,no:[acts it can't],top})` and a button in the look row "Bag" (page.html).
  He turns so that the camera sees him and the bag from the side; `uPit` + is UP and only .45 of it is used. Sitting counts as `st.air` in the game. In the water `st.swim` is off for his body (treads water by the pose, root lifted .5).
  Look field `bag` (optional, unknown = rucksack); others see it by an 8th number of `PNET.me` (1 = open). The picture slides beside the panels with `camera.setViewOffset` (`IBG.vs`, `IBG.room()`, off: `IBG.SHIFT=0`).
  Shaders: `heroWear` changes the program key, so warm up after it; and a thing is only really ready once it was drawn: `IBG.warm` draws the bag tiny in the ground for two frames. Test: `tools/items/bag.js` (film strips), `bagbad.js` (closed at every moment of every act, rapid toggling), `bagperf.js` (first opening). Pictures: `tools/lead/open/bag/`.
