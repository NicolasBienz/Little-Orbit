# Land, water, sky, light, weather, grass, wild trees, paths, orbits, far copies

Part of the project notes (index in CLAUDE.md). Newer lines stand further down and win over older ones; the headers of the source files are the manuals.

- 03 planet, lots, water; clouds (`cloudGeo`: smooth union of blobs with a flat base as a distance field, an icosphere pushed out to it; toon `cloudMat` + ink `cloudInk`, 3 shapes instanced in `CLOUD_IM`; they cast shadows, don't receive) · 04 world state, saves, `RAD`/`radRec`/`freeOk` (lot collision), fine floor grid (`SUB`)
- Lakes and rivers (03; the user's rules: smooth, and the smaller the shallower): `waterDist` (JS) and `waterD` (shader `WG`) are the same formula, change both. Joins are smooth minimums (`wJoin`), rivers curves through
  their points (`riverPts`/`riverLine`; never read `rv` for where a river is), and it leaves in `WPR`/`wPr` how deep it gets there (lake .85·r-.35 m, river .55+.7·half width), which `bedDepth`/`wDepth` read right after, for
  the same spot. `waterFit`: rounder joins only where nothing the player built would get wet. `shoreMesh` (from rebuild) cuts the ground finer along the shores. Banks and beds are marked alpha .98 (no AO, like grass). Over 1.3 m of water he swims, less he
  wades; fish need .7 m. Bolon's pond (`uCof`) keeps the old formula, Atlantis its own sea. Saved `water` is unchanged (v 6)
- 12q9 grass: a tuft takes the sun shadow where it stands (`vRt`), and is drawn with alpha .98 as a mark so the half-res AO (`grs` in `aoMat`, 00) leaves it out: AO between blades looked pixelated. `planetShadow` (03) is a 4×4 cubic blend
- 12q9 grass (`grassTick`, green worlds only): tufts at fixed places, chunks of 8×8 on a cube sphere worked out a couple a frame (`grChunk`), packed into three
  instanced draws (`grPack`: near, far with 3 blades, flowers); far and density per quality `GR_Q`; `commit` marks it dirty. Colour: `grassTone` in the planet's fragment
  shader, shared with the blades. Door sounds: `doorSound` (11), recorded samples (the user hates beeps for real things)
- 12w8 painted paths (Build → Structure → Paths; replaced the old pieces `pdirt/prock/pbrick`, `hide:1`, still drawn in old saves): strokes in `state.paths` ({m,w,s side 0/1 stone/2 wood,f softness,g straight,p points as text} or {e:1,w,p} = eraser, in order).
  The planet's own shader paints them (02z: `PATH_M` the 12 materials, `PATH_U` uniforms, `PATH_GLSL` `pathAt`): a cube map `uPm` says for each spot which piece of stroke and how far inside the edge, `uPs` lists the pieces, the pictures are two texture arrays
  (`pathTex2`, loaded when first needed). `pathSync()` after any change to strokes (only the tiles that changed are redone: `pathSet`, `pathRaster`, `pathEval` = the outline of everything together), `pathEnv` (from commit) when lots, bridges or water changed.
  Edges are real geometry along that outline (`pathTrace` → `pathRuns` → `pathLoopMake`), none across open ends, water, lots, bridges; `pathStep`: a low step, stepping off isn't a fall. `pathMini` for far copies. Grass (12q9) reads the same map. Tool `PB`, panel `pathPan` (z-paths.css).
  Pictures `images/pt_<id>.webp` + `pt_<id>_n.webp` (lean + height), edges `pt_kstone/pt_kwood`: made by `tools/paths/make_paths.py [names] [--sheet out.jpg]`. A new material: a function there, a row at the END of `PATH_M`
- 13d orbits: every world circles one sun (`ORB.S`) on its own ring in one flat plane, inner to outer `ORB_ORDER` (home, pip, nhome, noir, mining,
  sparta, store, maze), rings spaced by world radius `ORB_R` + `ORB_GAP` (New Home's ring kept even before it exists), innermost period `ORB_T0`, period ∝ r^1.5,
  Settings `SET.orbits` draws the rings (`orbLinesTick`), real clock `orbNow` and spins on a tilted axis (`orbSpin`, `ORB_SPIN` periods). `posOf(id)` = `orbRel` (relative to the world you're on, which
  stays at the centre). Far copies (`buildMini(st,cull,face)`) are built only on the side facing you (`MINI_CULL` -.45 past the edge, content in
  `g.userData.cont` via the `miniContent` generator inside `miniCtx`); `orbTick` rebuilds one a few things per frame once `orbFace` turns
  `ORB_REB` away. Sky snapshots retaken every `MINI_EVERY` (20 s, per-world timers), `impPose` keeps them on the moving world. Lite city skylines
  are built all round, one batch per material.
- Lamps (13e): `LAMP_DECAY/LAMP_REACH/LAMP_K` (reach far, same brightness 1.4 m from the bulb), pool lights keep their lamp and fade when they change it; the ground shader
  gets the same lamps (`uLmP/uLmC/uLmN`, `lampL` in 03). `LIT_LAMP` = [colour, strength, distance, height, flicker, x offset]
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
- Shadow pass: three r160 asks the main camera's layers, so 13e wraps `renderer.shadowMap.render` to add the sun camera's layers (2: tower and mountain
  stand-ins, 7: your own figure in first person); without it nothing on those layers cast a shadow.
- 13ok far copies: Lumbra's and Bolon's buildings as you see them from another world, in flight and on the rocket's screen (`farMini`, in `buildMini` and `glbMake`): models/far/*.bin, baked from the real thing. When a tower or a big building
  changes shape: in the test browser on that world set `window.__far='magic'|'bolon'`, `__farSkip` (chunks to leave out: magic top<8, bolon top<5), `__farBig` (moving things at least so big: 5, 8), `__farWild` ({kind: how many}), run tools/far/collect.js to a file, then
  `cd tools && node far/bake.mjs in.b64 ../models/far/NAME.bin 9000 .55` (Bolon 7000 .8). The star and the towers' flames are added live (`farStar`).
- 12z6 splash (size by drop height). The raised view on lots is off by default (`SET.lotcam`; `SET.lotOff` = the old default was switched off once in this save): a test that needs it sets `SET.lotcam=true`. In it the map stays still and the arrow turns (`mapUp`, 08); the wheel zooms the inventory's map. `FARW`/`farWalls` (04) = the view with the two far sides of a building up.
- Far copies: make things with `miniItem(rec)` (14), never `makeItem` under `STY.thin`: it also melts big shapes (`miniLow`, `MINI_TRIS`, `MINI_CELL`). A material that takes its colours from a small palette picture must be named bxpal* or nx_*, or its colours smear.
- 13e4: what falls is added up frame by frame (`uFl`), never time × speed (snow went up when the wind changed).
- 12p2/12p3 the wild trees ('pine' = five cartoon trees, `ctMake`): `blender/tree/make_tree.py`, then `node tools/pack_bare.mjs in.glb models/ctree.glb 13` (no normals in the file, `ctNormals` works them out at load). `CT_YEAR` what a tree wears through the year, `CT_LOOK` its colours, `CTW` wind, leaves that
  fall, chopping. The old tree is 'gtree' "Garden tree" (build menu, never changes with the seasons).
- 13e3 seasons (header = manual; only home and nhome, read off the planet's place on its ring, nothing saved): `season(id)`, `seasonDev('winter')`. Snow and wet lie on every lit material (00b): alive or held things need `snwOff(root)` or `NOSNOW` in their defines; `cvOver(p)`, `skyTop(d)` = what is under a roof.
  Machines stay free of snow (`cvWarm`, 13e3): while snow lies, the picture of what's under cover (`SNW.tex`) has a cover a metre over each machine; a new kind of machine: `CVW.set()` (all with `fac` are in by themselves).
  13e4 weather: `WX`, `WX_P` (chances), pieces of 4 to 7 minutes (`wxB(n)`, `wxN(t)`), 45 to 90 s from one to the next, clouds first (`WX_LEAD`, `WX_FR`) at one pace (`WX_DR`: add up the angle, never time × wind), `weatherDev('storm')`, `wxOff`; drawn on layer `WX_L` 11. Sounds tools/weather/sounds.py.
- 13e5-slow-seasons (header = manual): how much snow and wet lies = `sgNow(id,t)`, added up from the clock, nothing saved: snow only while it snows, melts in minutes. `SGT` = map of the trees for the ground (leaves under them, snow there last), `sgDrip` drops from eaves and trees. The user: seasons and weather slow and natural; `ORB.T0` 4080 = a season 45 minutes on New Home, 17 on Provisional Home (days don't depend on it).
- Looking at it: tools/weather/slow.js (`VT` a clock of its own, `VTPN(.75,11)`, `VTWX('storm')`, `VS(n,dt)`, `RATES()` = the biggest change a second over a whole year) and tools/weather/strip.py (film strips). Pictures and numbers: tools/lead/open/seasons/.
- Shores (03): `shoreJob(W,R)` makes the shape, `shoreWork(st,ms)` a little a frame in flight and while landing, `shoreMesh()` at once anywhere else; `SHORE_G.key==='?'` = still the plain ball.
- Far copies: `buildMiniJob`/`miniField` build one in parts, `snapJob` takes its sky picture in parts; its radius must cover the tallest thing on the world, and water on it writes alpha for that picture.
- Rain and thunder are real CC0 recordings (tools/weather/rec), quiet: never above the wind (the user's rules: realistic, no splashes, not strong). They play on `wxGain` (`busIn('wx')`, Settings → Sound → Weather). To compare loudness use dB(A): steps, tools and birds in the game lie between -31 and -45, the menu music at -17.

## Looking good from far away

- SMAA at the end of the composer (`smaa` in 00, off on Low): the composer's buffers have no multisampling.
- Planet shader: `fw` = metres per pixel (`fwidth(vP)`); fine patterns (grass texture `gt`, the fast `b` pattern, noir hatching and tufts, ore)
  fade to their average as `fw` grows (`fine`, `mid`), so distance gives a smooth colour instead of grain. Water does the same (`rf`) and works
  out its view direction in world space (`vWp`, `vCen`, `cameraPosition`) so far copies reflect correctly.
- Sky snapshots of other planets (`snapMini`): 512 px with mipmaps and anisotropy (they sparkled when shown smaller than the snapshot).
- Ground textures get the maximum anisotropic filtering (13e).
- 13zx-lakes: corals and plants of the home lakes (16 kinds in `LKP_SP`: a row = name, how far drawn, sizes, colours, where it grows, how it moves); made from the lakes themselves, nothing saved; never on lots or placed things. Reeds only in clumps: they must not shut the lake in. In winter lilies, irises and lotus sleep, reeds are straw. Tests tools/lakes. 13zx-fish: the winged fish has no mouth (the user's rule).
- 12wx lightning can hit you (very rare): `WX.zap=1` in a test makes the next one hit; achievement 'Kachow!'.

## Space (13zy-space, Dec 26)

The user: "Space looks beautiful in the main menu. Make it look like that in game too when its night or when you are traveling in space."
- One sky, `SPC` (header = manual): the dust drawn once into a texture and the stars, for the menu's film (`skyTick`, 12j2), the nights and the flights. The old points (`STARS`) are gone. `starMat.opacity` / `.visible` draw nothing any more but still say how much of the stars shows: weather and planets take from that number, as before.
- It lies at the far end of the depth and follows no camera: right in the telescope and in mirrors, never in front of the moon or a planet. `scene.background=null` = no sky (pictures of planets, the map).
- `SPC.out` (0..1) = flying outside the air: exposure 1.5 as in the film (13e), no far blur (00), the window's bubble clear. `skyUpdate` rests during a flight, so `SPC.tick` hangs on `lightTick`.
- Play and take-off don't move it: `SPC.off` takes the menu's turn over into the game.
- Cost, software renderer, 1280x720, night on Provisional Home, looking up, old stars against new sky in turns: high 113.5 → 125.0 ms, low 110.6 → 127.5 ms a frame. Lights unchanged. Texture 19 MB high, 8 medium, 5 low (the menu's alone was 38).
- Trap: the texture is drawn by real renders, a strip a frame after a change of graphics: a test that skips drawing then (GOTO, NODRAW) leaves black pieces. `SPC.W=0` and 24 drawn frames mend it.
- Rain indoors: `skyTop(d)` answers kind 3 (nothing lands) where the line to the planet's middle comes in under a roof's edge; the splash there used to be drawn on the floor along the walls. Test: count splashes under cover with tools as in the header of 13e4 (`cvOver` of every `aP` > .3 = wrong).

- **Dark rooms (13e2 `RM`, `ROOM.lit`)**: a closed room without a lamp keeps .035 of the daylight's floor value (+.055 at noon) in first person; `ROOM.lit` is the light where he stands, and 13e multiplies the auto exposure's boost with it, so the picture isn't brightened back. Raised view keeps .6. Look at it with DARKT (tools/build/dark.js): no lamp / lamp / window, day / night.
- **A tree being chopped (12p3)**: the cut is closed with a cap of wood and the bite grows from the side he stands on; a new sort of trunk needs its cap too, or one looks into it.
- **Under water in lakes and pools** (13zz5-lake-under, `LKU`): the haze and rays of Atlantis (`uUw` in farBlur), its light (`SEA.v` = R + the water's height) and the surface from below (`LKU.top`, lakes only). Runs after `atlLook`; `body.lk` switches off the CSS tint and blur that used to make it look low-res. The bed gets grains when `uSeaL.x` is on (03). Only while the camera is really under a surface, so it costs nothing on land. Test: `LKU.on` after `atlLook()` with the camera at R-1 in a lake. It is on with the eye up to .19 m over the surface too (the line runs through the picture then). `SEA.l[3]` = finer light on the bed (lakes 1.5, sea 0). `LKU.top` and the pool's water write depth from below: the haze ends at the surface.
- **The waterline and all that splashes** (13zz5b-water-line, `WATL`): `uWl`/`uWet` in farBlur = the wavy line through the picture and the drops on it after coming up (`WATL.wet()` for a test; 3.2 s); `WL_GLSL` `wlUn(w)` (03) cuts every water surface along the same line: a new water shader needs `WL_CUT` and that discard, after `waterD(n)` (13e3 patches waterMat by text). Rings, drops from strokes, bubbles, specks, fish that shy away (`WATL.scare(p,r)`). The sun on the water = `glit()` in WRIP_GLSL (03): flakes that keep their size on the screen (`fw`), none under a grey sky (13e3). Rings and froth fade within .7 to 2.2 m of the eye (12z6), or they are white bars across the picture. `WATL.air`: bubbles past his eyes after a fall. The Mine's lake has its own haze, no sun rays, and a surface cut by `WL_GLSL` too (13g1). A pool's lining has the define NOSNOW. `bankWall` (11): a steep natural bank under water is no wall, only a bump that stays when looked at closer; test: swim out in 16 directions from a lake of radius 9.
- **Noise block `uN3`** (13g): only `r` and `g` run smoothly; `b` is one number per cell, `a` the stones. Never add `b` to a ripple or a normal: it drew square patches on every water. Ripples of all lakes: `wRip` (03), ready once `uWn`=1 (made 2 ms a frame, 13zz5b). `mineN3()` in a test makes it at once.
- **The text beside a planet you look at (13zz98-planet-look, `PLK`)**: name, size, distance, skill after 5 s (`LOOK`); shorter slips than `SLIP` .4 s don't count, it goes `STAY` 1 s after looking away, at once with a menu (`PLK.off()` = where it is never shown). `PLK.find()` = the planet in the middle of the view, `PLK.info(id)` = the lines (the own planet: its specialization, or no line; the moon: no skill). Where it is shown but no room is left beside the disc, it waits.
  What stands in between is read from the picture's own depth inside `farBlur.render` (later passes overwrite it), 5 points, 5 times a second, only while a planet is looked at; the answer comes through a fence, so a test must let the browser breathe between frames. A cloud only makes the 5 s wait. Test: `tools/items/planetlook.js`; pictures made by the test browser need the real `miniContent` (serve.py empties it).
