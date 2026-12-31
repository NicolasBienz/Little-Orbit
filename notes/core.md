# Engine, files, loading, saves, the online copy, speed, tests

Part of the project notes (index in CLAUDE.md). Newer lines stand further down and win over older ones; the headers of the source files are the manuals.

- 00 renderer, sky · 01 textures · 02 models + item catalog `ITEM_BY` `{id,name,cat,th,price,make(rec)}`, `MODEL`
- Headless tests: hundreds of rendered frames in one evaluate fill SwiftShader's memory; stub `renderer.render` for logic tests
- `camSky(focus,cf)` (05): sky, sun and planet uniforms for wherever the camera is; call it when you place the camera yourself (the film director does). `selfNoHead(h)` (11): first person hides his head. Panels that need the mouse: `MOUSE_PANELS` (11).
  `RM` (light in rooms) and `SEA` (light under water) are the two extra light terms in every lit material (00)
- toast(s, good, hold): `hold` ms keeps a message up and queues the ones after it. Worlds with no `live` can't be unlocked
- Playing headless like a player: /tmp/tests/vclock.js (virtual clock), plock.js (pointer lock), pt.js (RUNQ/GO/TAP/CLICK), bot*.js; call FLUSH in long runs or the browser runs out of memory
- Volumes: `SET.vol` (masterGain), `SET.music` (`musGain`), `SET.sfx` (`sfxGain`), `SET.npc` (`npcGain`: creatures and people), `SET.foe` (`foeGain`: enemies), `SET.rck` (`rckGain`: the rocket's engine), `SET.wx` (`wxGain`: weather), `setVols()` (10).
  A sound goes to a bus with `busIn('npc'|'foe'|'rck'|'wx', fn)`; tone, noise and sample play on whichever is set (`AUB`)
- Small sounds: `cue(name)`, one table (10c: how a line is written, the rules; `tools/sfx/add.py` gets a new recording, `tools/sfx/cue.py` measures). Menus need next to nothing (10d-cues-menus): buttons, tabs, switches, lists and sliders sound by themselves, unless what they do was heard;
  a new panel is one `panCue(id,on,off)` (its `hidden` is watched); a refusal sent as a toast knocks by itself (a new kind of message: its beginning goes into `NO`); a planet's card takes `snd:'name'` (12zw). `cueStill()` = nothing was heard in this moment. `won` is the general one, nothing calls it now.
- Saves (04b's header; the user's rule: a save is never lost): browser and Claude account both keep it; `bakRestore`/`gameSwap` bring one back without reloading the page (a reload on claude.ai can come back with the old game), `profile.rs` = when that was: the later one always wins (`cpBeats`).
  Dates of saves go through `saveDate` (04b), never `Date.now()`: merely opening the page is not playing. tools/saves (README = manual): real saves of older versions opened in today's game, and browser against account (cloud.py): run it before every update that changes how something is saved, named or drawn.
- In the artifact build models are gzipped inside the packs, without the normals the game works out itself (`bare` in build.py; a loader that READS a file's normals must not be added to that list), written by `text` (base85; `DENSE` = a denser writing never tried on claude.ai), undone by `bin` (loader.js). `python3 tools/test_build.py dist-artifact FOLDER` = a test copy of the online build.
- When a file is fetched: `NEED` in build.py (start, soon, home, a planet, floor, late; the first line that fits). Only 'start' holds up the title. `ASSET.uri(n)` may give a clear dot that heals itself on the page: never keep that address; for a canvas or a texture use `ASSET.when(n,f)`.
  Models come when they're asked for: `MODEL[name]` is undefined until then, so go through `useModel(name,cb)` or `modelThen(f)` (02). A new kind of thing with a model of its own = a row in `MODEL_OF`, a planet's own models = `MODEL_AT`, so landings wait for them. Something worked out from a model is kept only
  while `modelMiss.n` hasn't changed. Test it as players get it: `LATE=1 python3 tools/test_build.py`; with the line cut after the title: tools/perf/latehome.py.
- Smooth flights and landings: the number of lights never changes and the sun always casts shadows, or every lit shader is made again (`ALIEN_PL`, 08). `gpuAsk(o)` (13pa) queues what comes into view all at once. `ITMV` (04) goes up when a thing is added or removed. A short ray (`far` < 60) asks `groups.items` only for near things, once a frame (`AIMCUT`, `aimR`, 13pa).
  `landY(d,st)` (04) = land height for a parked rocket. Atlantis' fish keep off floor and walls in 13m5a-atlantis-keep (sizes from the models). `SEA.v`: the sea's light counts only while the world itself is drawn; the hands get theirs in `vmRenderPass`.
- A new call in the frame (13-loop) goes through `safe(fn,...)`: an error that leaves the loop stops the game for good (that was the Destroy tool's freeze). Never put things with loops in them (classes, meshes) into `userData` where a clone would copy them (`Object.defineProperty(..., {enumerable:false})`).
- Working with several sessions: `sh tools/lead/merge.sh [words]` merges the agents' branches up to their newest finished commit (commits named "WIP" stay out), `sh tools/lead/after.sh` = lint, build, syntax. The online copy: `OWN` in build.py = how many big files go up as files of their own, `python3 tools/lead/artcheck.py` compares every packed file with the original. Memory after long tours: tools/perf/back.sh.
- Creative mode (04c, header = manual; the user's wish): the title's second button, a game of its own where everything is free and unlocked (`CREATIVE`). Its saves have their own keys ('neon-orbit-c~...', `STORE` in 00; `SAME` = what both games share: settings, looks, blueprints) and
  account documents (`udoc(id)` puts `c-` in front: always use it, never `data/users/...` by hand, and take the path when a save is queued). `modeGo(on)`/`modeSwitch(on)`. Something new that costs materials: ask `have(need)` and `needPay(need)` (12), never `profile.res` yourself; money goes through `state.credits`. Texts there say nothing of prices: `crTxt` (04c) cleans every toast, a label with a cost asks CREATIVE.
  A snapshot of the account goes through `cloudSeen(docs,cached)` (04). `profile.devReal` = the credits somebody had before the time of endless money; `profReal` gives them back. `giftsOut` (10) takes the old test gifts out of the storage once.
- 13pa: `STL` = things that stand still aren't worked out every frame, only looked at twice a second (`STL.on=false` switches it off); `gqGone` = a disposed shape is sent to the graphics card again.
- 13pb: the shapes of a big planet you have left (Mecharis, Bolon, Lumbra, Atlantis, Inkwell) are taken off the graphics card and zipped, and come back during the next flight there. A shape whose numbers are read while you're away needs `geometry.userData.keep=1`.
- Tests: with `GLW.draw=false` or a stubbed `renderer.render`, pictures come out empty and matrices aren't updated: draw again before judging looks. After a merge look for names used but never defined (eslint `no-undef` on an .mjs copy of game.js; names set as `globalThis.x=` are fine).
- Long stops after a landing: time a real flight with a clock that runs inside a frame (not tools/headless/vclock.js, whose clock stands still there, so sliced work comes all at once). What is needed only once (shapes, plans, shaders) is made during the flight or in a frame of its own (`BOSS.pend`, `MZX.w`, `mk` in mazeTick = bodies a frame).
- The online copy (`--artifact`) has no game.js: the code is in `packs/code.json` (gzip + base85) and `ASSET.code()` (loader.js) runs it. Check it with `node tools/check_slim.mjs game.js dist-artifact/packs/code.json`.
- Emojis in texts are drawn by our own font "Orbit Icons": tools/icons/make_font.py (a row in G per picture), then build; a new emoji needs a row there. Item pictures: tools/nature/icons.py.
- 13pa: work for the graphics card and the next planet is prepared ahead, a bit a frame (header explains it); no second rebuild on Play.
- Rebuilding what lies between a click and its result: `profile.crf` = [id, how many] while a crafting film runs (its materials are paid already); `craftDue()` (12, from hpTick) hands the thing over if the film was cut short, also after a reload.
- `VIT.calm` = seconds in which nobody comes after you (counted down in hpTick; `playerIgnored()` says so). Needs messages wait while `bossFight()`.
- `fpUnwedge` (11) frees somebody stuck between two things. `ZxLod.clone()` works (a model in several details can be copied).
- Measuring: tools/perf/after.sh (long steps after a landing), places.sh (cost of every place), trip.sh (memory after a round of planets), tools/items/pcol.js (triangles by type). `sh tools/saves/check.sh` with `WORLDS=" "` = only the page's own save. tools/worlds/new/play.py = a newcomer from an empty save.

## The rules of CLAUDE.md, the long version

- Never edit `index.html` or `game.js` directly (both are generated); edit `src/` and run `python3 build.py`. Commit them too.
- Find code with grep in `src/js/` and read only the section you need (files have long lines).
- `src/js/*.js` are concatenated, in file-name order, into one module, `game.js`; they share top-level scope.
- Builds (build.py): plain = the test build in the repo root (index.html + game.js, using models/, images/, sounds/, fonts/, vendor/ as they are); `--release` = the game for players in `dist/`; `--artifact` = what goes on claude.ai, in `dist-artifact/` (models packed as text in `packs/*.json`, because claude.ai answers 415 for `.glb`; the `OWN` = 178 biggest pictures as they are; the small ones of a group as the frames of one animated `packs/p0.webp` …; sounds of a group end to end in one `packs/s0.mp3` …; the loader takes both apart again). dist* aren't committed.
- `DEV_BUILD` (00) is false in every build, also on claude.ai (the user's rule: normal play gives nothing for free). Only the test copy made by `tools/test_build.py` switches it on (endless credits, all skills, all finished worlds); `DEV=0 python3 tools/test_build.py` = the game as players get it.
- The game's files are fetched by `src/loader.js` (`ASSET`, see its header): models and pictures before the game starts, sounds and far copies in the background, the boss song only when wanted.
  Models: `models/*.glb`, listed in `models/ORDER`, read with `loadModel(name, ...)`, then `MODEL[name]`. Sounds: `sounds/*.mp3` (64 kbps mono), `smpLoad`/`sample`.
  Pictures: `images/*.webp` (playstyle badges `ps_*`, Exploration skill pictures `pk_*`, rendered in `blender/playstyles`; item icons `ic_*`; Diary portraits `dc_*`), `imgUri(name)`. A new file is picked up by the build.
- Saved data goes only through `STORE` (00; never localStorage directly): `STORE.get/set/text/put`. A desktop version puts save files behind it with `window.orbitSaves`. Never rename a save key.
- The Windows app: `desktop/README.md`. `04d-save-move.js` = Copy save / Load save (Settings, Gameplay). What only the program can do goes through `window.orbitApp` (a browser has none): `13zy-app-window.js` = Settings, Graphics, Window; `13zy-app-discord.js` = "Playing Little Orbit" in Discord, a new planet needs its word in `ON` there. Fast walking goes in steps of at most .2 m (`fpStep`, 11), or thin rails are jumped at few frames a second.
- Nothing may be loaded from another site: three.js is in `vendor/three` (r160, the addons used; a new addon must be copied there), the menu font in `fonts/`.
- The artifact holds 64 MiB in all, at most 256 files a publish (31 December: 62.5 MiB in 241 files. Small pictures: `film` in build.py writes a real animated .webp any viewer plays, each picture's VP8/ALPH data copied byte for byte, only the sRGB colour profile left out; `still` in loader.js takes the n-th frame out as a .webp of its own; nothing but our pictures may stand in it. A picture with EXIF, XMP or movement stops the build. Not yet looked at on claude.ai itself. Left to win: the six .webp textures inside `deco` models as frames too, about 0.5 MiB; the other textures in models are JPEG and PNG); build.py prints the size and stops if there are too many files. The copies that go online carry no comments (`slim` in build.py); after `--artifact` run `node tools/check_slim.mjs game.js dist-artifact/packs/code.json` (same code, token by token).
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

## Music

Main menu soundtrack: `sounds/music-menu-flute.mp3` (128 kbps stereo), rendered by `tools/music/menu_flute.py` from the CC0 VSCO 2 samples (see tools/music/README.md); played looped by 12z3 (`mmusTick`) while `intro.menu`.

## Sound effects folder

`sound-effects/` holds every sound effect as an mp3, in folders by when it plays, with a README table (for the user to listen to).
They're rendered from the game's own sound code: `tools/sfx/catalogue.py` lists each one (folder, name, when, seconds, [[time, JS]]),
`python3 tools/sfx/render.py` (test server on :8765 running) plays each into an OfflineAudioContext (suspend/resume for timed steps),
normalises the peak and writes the mp3s. Add a sound to the catalogue when you add one to the game, then re-render and rebuild the README.

## Performance notes

- The shadow map is drawn once a frame (`renderer.shadowMap.autoUpdate=false`, `needsUpdate` set in `lightTick`); with autoUpdate on, every other
  `renderer.render` of a scene with lights (minimap, previews) redrew it.
- Never draw the world straight to the screen (three.js then builds every material a second time, tone mapping in it: that was the inventory lag). The maps don't draw the world at all any more:
- **A new page's css** (src/css/z-*.css is one sheet for everything): every rule starts with the page's id, `#page …` or, to keep its weight low, `:where(#page) …`, or uses names nobody else has (`.coX`). Bare `.st`, `.nm`, `.ln` once painted the stars of every result card pale. `hidden` on an element whose css sets `display` needs its own `[hidden]{display:none}`.
- **The map** (corner, M, inventory) is a drawing: `MMAP`, 13zy-map-0-draw (land, things, ink) and 13zy-map-1-marks (symbols, dots, coins), frame and arrow in z-minimap.css. `renderMap` (08) and `invMapFrame` (12) only set `mapCam` (pins, 12zw's marks, sea marks and the maze's signs project with it) and call `MMAP.draw`.
  Each map keeps a SHEET of the ground round you, made a piece a frame (`yield 1` = enough for this frame) and made anew when you've gone far, something was built (`sig`) or some seconds passed; a frame only moves and turns it. `MAPRT.rt` is the corner's finished picture (the car's screen shows it).
  Leave a thing off the map: `userData.nomap=1`. A world's water, ink and sky: `MMAP.pal[world]`. A thing of `state.items` as a symbol instead of its shape: `RX` (1-marks). Atlantis' material colours: `AP`. A roof is drawn from its flat far sheet in two tones (its colour comes from the material's name, `roof_…|colour`); ink falls where the height jumps, not on slopes. The ground is always drawn by day: a planet with its own lamps or night in the ground shader sets them off in `ground()`.
  What stays below: the mine draws its own (`cmpDraw`, 13g9g). Measured (software renderer, New Home, walking): mean 28 ms a frame, 95 % under 50; the old one 85 and 400. Tests: tools/items/minimap.js (`MMGO`, `MMPIC`, `MMWALK`, `MMCOST`). NODRAW makes empty sheets: MMPIC throws them away.
- `planet.raycast` is an exact sphere test (03): the CPU mesh is a plain sphere, and testing its ~200k triangles cost milliseconds per aim ray.
- Exposure read-back is asynchronous (PBO + fence in `litMeasure`); a plain readPixels stalled the CPU on the GPU every 15 frames.
- The planet shader holds 24 lots (`uLotC/X/H`: `lotPress` pushes the ground down under each, `aboveLot` hides it). Lots are flat and sit
  below the curved ground in the middle (big ones by .3 m), so an unlisted lot had the ground bulging through it. With more than 24 lots,
  `lotsNearest` (03) sends the 24 nearest the camera and `lotNearTick` (13e) re-uploads as you move.
- `updateBpTip` limits `ray.far` to 6.5 m. Profile JS per frame with /tmp/tests/prof.py (wraps named functions, ms/frame).
- Who asks every frame uses an index, never `Object.values(state.items)`: `kindOf(type)` (or with a test: `kindOf(name,r=>…)`), `wallsOf(lot)` (11), `itemsNear/itemsOf`; all follow `ITMV` (things) and `DMV` (walls, doors). `bpAny()` (08): is there any unpaid thing at all.
- Aim rays: `AIMM` (13pa) keeps one answer a frame for the things, walls and floors in front of you, at least 9 m far; all who ask with the same ray and a shorter reach share it.
- Words over the world: `cvRect()` (00), never `canvas.getBoundingClientRect()` (it lays the page out again, .5 ms each frame with an open shop).
- `it.icon` draws a thing the first time it's asked for (20 to 100 ms, more with a new shader). Many at once: only those with `it.iconIs`, the others one by one afterwards (`skPics`, 12zs-skills).
- Another sound in another place (10d-cues-fights): `cuesIn(()=>state.maze,{rankUp:'mazeRank',cardBig:'mazeBig'})`: there a usual cue sounds in the place's own way, whoever plays it. The Maze, Sparta, Mecharis, Inkwell and Pip's farm have their own rank, card and find. One tune at a time (`CUE_TUNE`, same file): of several fanfares in one moment only the longest is heard, a new level waits until it's over. A new cue that is a tune: add its name there. `INR.on` is a function (always true as a condition): ask `here()==='noir'`.
  Their short tunes (mz-, war-, mec-, ink-, pip-) are written down in `tools/sfx/stings.py`, one function each, out of recorded notes: change the notes there, never the mp3. Levels: a tune about -27 dB, a click -35 (`UP_PORT=8815 python3 tools/sfx/cue.py name`).
- Sounds (12z): `smpAll` fetches four at a time behind models and pictures. Sounds of one planet stand in `SMP.W`: fetched while you fly there, let go elsewhere; the packs of the Maze's are the group 'hunt' in build.py. A late sound is played up to .4 s late.
- A round of planets: the shapes on the card (`renderer.info.memory.geometries`) must level off; `stowShapes` (13pb) takes those off that nothing has shown for two landings (jumps with GOTO switch it off, `STW.off`: call it yourself).
- Crafting and cooking films (13zy-craft-ready, header = manual): on the click a drawing canvas of its own, the tools' shader, the rope's in the middle of it and all again for the hands stood still for 80 to 700 ms. A film makes nothing itself any more: it plays on the Diary's canvas (`craftSize`/`craftPaste`, 12), and what it shows is a job there, named in `needs`, done behind the title, while you stand still or while the recipe is open; until it's done the film waits, not the game. Measure: `tools/perf/craftfilm.py URL axe pickaxe f_salad` (header; every stop from the click until it's in the hand, with its cause).
- What stood still although it had been prepared: whole-number attributes that aren't `normalized` (Direct3D builds the shader's vertex half again in the first draw; `BufferAttribute(a,4,true)` and `floor(x*255.+.5)` in the shader) · a `customDepthMaterial` asked for before the shadow map has turned its `side` round · a mark on a material that many things share (the cook's hat took the snow off `machMats().toon`: every machine's shader anew; `snwOff` gives what he wears a twin now, 13e3).
- Far things rest: `styLod` looks at far ones every 4th frame, a sleeper's blanket moves 20 times a second at most (`bedAway`), fish beyond 90 m (further through binoculars) and the monkey beyond 70 m stand still.
- tools/perf/busy.py PORT home rest biz store bolon hunt wave atlantis mecharis mining: work of the script thread per frame, standing and walking, at busy places (thread time: right on a loaded computer too; `top 20` in front: the dearest functions). tools/perf/first.py PORT ui gun maze biz water: the first time of everything (long frames, new shaders).
- The first landing on a planet (13pc-smooth, 13pa, 13p): it stopped because new shaders were first asked for in the very frame that draws them (on Windows each one takes 50 to 500 ms the first time ever; later they come from the driver's store, so only new planets
  stopped), because shapes came all at once and because of six saves in one frame. Now: whoever needs a new shader in the picture is left out until it's finished (`SMO`), the landing opens its door when nothing is missing (`smoCalm`), and what a planet needs is asked for behind the launch
  (`prepJob`, `smoPrep`). So a new thing on a planet can't stop the game, but comes in late unless something asks for its material in time: `gpuAsk`, or a rehearsal `smoDry(()=>draw it)` in `smoPrep` for pictures made once. An effect that can start a little later: `smoTry(()=>draw it)` (false: not ready yet). Lumbra's story book is drawn on the way there, a paper a frame (`bkSoon`, 13pc).
- Making shapes: nothing over ~10 ms in one go while you play. `styReady(rec)` / `yield*styFirst(rec)` (12w8b2) make a styled thing in slices, `CRK.soon` a creature, `footSlice` measures things for a plan, `picksJob` the lots' click shapes. A loop `while(!ready)yield` needs work of its own in it, or it
  only spins within its frame. Roofs that run into each other are cut a few ms a frame (13zx-roofs3): `roofBusy(lot)` while some are still whole; who copies a house's shapes (13cp1f, 13cp1g) waits for that.
- three.js: a ShaderMaterial that is thrown away takes the number of its shader's text along, and the next one like it is a new shader: keep the material (or don't call `dispose`) if it comes back. Whole numbers in a shape's corners (`Uint8` without `normalized`) cost a second half shader on Direct3D: `smoFloat`.
- tools/perf/newplanet.py: a player flies to a planet he has never seen, in real time, behind a driver as slow as Windows' (slowcard.js), with every stop from the launch until 30 s after the door and what it was: how to use it stands in its header. Judge by `T` (the thread's own work and the played waits), not by the clock. The drawn map (13zy-map-0-draw) had four shaders of its own to wait for at the first look after a landing (.5 s): its pieces are now drawn with smoTry (`soon`), and `MMAP.prep` asks for all of them behind the title (titleJob, 13pa). A new shader in the map: put it into prep.

## Ideas offered to the user but not taken up yet


- Paintings go back to storage when the wall they hang on is removed.
- A small statue standing on a table moves with the table.
- Floor-grid sizes for furniture other than the sofa.

- `rocketBack(state)` (04b): whoever closes the game on another planet leaves his home rocket marked `away`; it stands at home again at the next start, in Creative too (the user missed it there, 25 Dec).
- A broken pixel (NaN, infinity, below zero) becomes a big flashing black square through the glow: `pxOk` (PX_OK, 00) cleans every read before something spreads it (farBlur, bloom). To look for one: tools/items/nan.js (`NANS()`, `NANMESH()` names the mesh).

## Idle life of everybody who isn't a monster (13zy-idle-*)

- `13zy-idle-0brain` decides (own pace, own three habits, own dice: never in step; asleep beyond `IDL.FAR` 22 m), the bodies only draw. `-1people`: everything `pplPose` poses (Bolon, city guests, staff, guests of the player's restaurant, hotel, shops, Inkwell). `-2others`: robots (`MCRP.i_*`), moles (`MCPOS.i_*`), puppets with `P.idl={m()}` (Pip, the Maze's folk), the city's players (`NPL.idle`, st.npl k 'i'), the marmot.
- New gesture = one `def(name, seconds, weight, 'skc' stands/walks/sits, hands 'r' 'l' 'b' or '', drawing)`. Weight 0 = only when asked for with `idlGo`. A hand that holds something is never taken; a work pose counts as busy ('x') and gets glances only.
- Something loud: `IDL.bang(p, 'shot'|'boom'|'thunder'|'horn', metres)`. Shots, the car horn and the boom and thunder sounds call it already. `IDL.off=true` turns everything off (to compare speed or pictures).
- A new puppet (Pup, 13o8) joins with `P.idl={m:P=>'s'|'c'|'j'|'x'}` (stands, sits, works with a tool, busy). Nobody on Lumbra has it.
- The way out of all sound (`audio()`, 10): `masterGain` → a limiter → the speakers. It does nothing under -4 dB; over that nothing crackles any more (five monsters and a shot went to 1.2 of full scale). `python3 tools/monsters/loud.py` = how loud every sound is as it is played.
