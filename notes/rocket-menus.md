# Rocket, flights, story films, professions, menus, controls, Diary, profile

Part of the project notes (index in CLAUDE.md). Newer lines stand further down and win over older ones; the headers of the source files are the manuals.

- 06b key bindings (Esc menu → Controls, `kbRender`): a capture listener rewrites each key event's `code` (`kbRemap`: a bound key reports its action's
  default code, a moved default reports 'Unbound'), so the rest of the game keeps checking default codes. `KB_ACTIONS`, `SET.keys` (only changes), `KB_SAME` (E and C shared by walking and the editor).
- 07 profile (`profile`, `PKEY`, `MAXLEVEL`), rocket levels/upgrades, hoe · 08 blueprints, alien helper, pins, fish
- 12g sea caves · 12h story · 12i achievements · 12j main menu galaxy · 12k rocket window · 12l flight paths
- 12t Diary (J): planets show a real photo (`diaryPlanetPhoto`: `buildMini` of the world through `diaryShot`, the current one retaken on open; debris for the blown-up home) and a page the player writes (`.dNote` → `profile.diaryNotes`); rockets show only when they were unlocked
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
- Rocket look (12k2, 🎨 Customize on the rocket screen `#bigCust` → `rkcOpen`): `profile.rkLook` {model, body, paint, wings, win, ant,
  st:[{k,a,y,s}]}. `rkFixedKind` = chosen shell if unlocked, `rkTopKind` = best level (features: two decks, rescue). `myRocket()` is the
  player's rocket everywhere (wreck item, flights, rescue); `rkApplyLook` recolours via the hull shader's `uRkBody/uRkPaint` uniforms (shader: 12k5)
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
  he then lives on New Home (`alienHere` in 08, `alienMoveIn` says so once, `profile.alienMoved`). He asks for nothing but coins: no food, no hammer (the user, 2 Jan 2027). `DEB.freeze` stops his orbit.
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
  planet's; `body.wetout` hides the panels) puts Little in the sea, never in the rocket's menu. Little's shut mouth = 6
- 13k your profile (what friends see): Tab menu → Profile (`pinTab` wrapped, `profOpenMine`, editable) and Friends (F) → View
  profile for yourself, Pip (`profPip`) and other players (`profFriendsList`, opened in `#profView`). `profRender(el,P)` draws one page:
  a card over a painted background (`PROF_BGS`, `portPaint(id,W,H)` from 12zs, plus 'space' and 'sunset'), the name (from the
  account: `profNames` → `user.profiles(ids)` with the user capability's "profile" scope, never stored), level (a plain number), playstyles,
  the held tool (`profile.card.tool`, only while owned: `profTool`), the pinned achievement (`profile.card.pin`), and a live 3D picture
  (`PFR`: own WebGLRenderer, `newToon` with the page's look + `st.held`, `myRocket(look,kind)` stood up by `pfrFitRocket`). Its
  Achievements tab compares with yours (`profAchHTML`; pin buttons on your own). Published as `profiles/<uid>` (`profPublic`,
  `profPush` every 20 s and after edits, only when changed; db rules: profiles read view / write owner, profiles/{self} write
  interact); others' docs go through `profClean` (known keys, hex colours, enums, stickers from `RK_STK`) before use.
  Test: /tmp/tests/prof.py (a stand-in `cloud` with one other player)
- 13 main loop · 14 other worlds: Pip's planet (`FRIEND`) and Inkwell (noir; `STORY_WORLDS`, `flats`)
  At boot (14) Play takes you to your own planet: Provisional Home, or New Home once `profile.homeBoom` (the user wants Play to go to the player's planet, not the last world).
  Worlds with no water (the market planet) give the title rocket a spot a quarter round from the parked rocket (`startIntro`).
- Controls (the user's rules, 06c): right click = Interact, sent as the key event 'Use' (`fpInteract('key')`); wherever these notes say E for using something it's that. E opens the crafting menu alone (`openCraft`, body class `craftonly`), I the whole inventory.
  In texts write `<kbd class="rc" aria-label="Right click"></kbd>` (a drawn mouse), never "E" or "press".
- Rocket: its storage and repairs only from inside, on its screen; Repairs (`renderRocket`) is one big upgrade button with its cost, no text; Esc inside opens the Esc menu.
- 12k4 the inside of the rocket (Customize → Inside, `profile.rkIn`): colours per part (`riRoles` finds which paint a point has, `riPaint`), things (`RD`, spots in `RI_PUT`), lights, rug pictures; `riDress` in the real room, `RKI` the customizer's copy.
- 12s6/12k the dive through the window: `dvWin/dvThru/dvMid` its middle, `SQZ` the squeeze, `dvPlug` fills the hole. 13q (stage) and 13q2 (scenes): the alien's upgrade films, `upgradeRocket` → `upWatch` → `upFilm(from)`, one scene a level `UPS[1..10]`; from level 4 each adds a part to the rocket (`rkKit/rkMelt`).
- The rocket's screen: nothing is built in `openBigScreen`; it's a queue of small steps (13z `scrPlan/scrWork/scrWarm`, `glbSig`, `glbKeep`), the world isn't drawn behind it (`scrCovers`).
- 13zy-use-aim (header = manual): the thing you look at is the thing that answers a right click: `useAim()`; whatever answers to standing near goes in its list. `useSmall()` closes a thing's small panel first.
- A game on a planet whose controls are letter keys gets them before every other listener through `keysFirst(h)`; `keysHold(on)` = the keys that open menus do nothing while a game against the clock runs (06b). Try K, J, F, I, B with real key presses.
- Planet's name over both maps (`mapNameSet`); I works over the Esc and Tab menus; shoe colour `cfg.lshoe`; the Tab menu has one box size for every page.
- 13z2 leaving Provisional Home: until you've been to New Home (`homeLeft`) `worldRow` lets you fly nowhere else and the rocket's screens show one big button (`leaveState/leaveGo`), which opens the planet scanner `#scanScr` (`SCN`).
  It shows the real planet (`makeNewHome` → `createNewHome({state})`), revealed line by line over a hologram. `WORLD_SKILL` = the badge of the skill on a world's card (the store has the community one, your own planets none).
  Cards carry stats only: the user writes the descriptions (`WORLD_DESC`, 14).
- What answers a right click: 13zy-use-aim, small reactions = a row in `POKE` (13zy-use-poke). A thing of rods the crosshair slips through (coat rack, tip jar): put it in `THIN` there, then its box counts. A thing of a business with a lamp on it answers with its row, not with its lamp (`pokeLit`); pictures, the well, the scarecrow and the market cart keep their switch. `softAt` (05) = a thin thing under the mouse, `SOFT_HIT[type]` = picked by its closed box while building; `hangsFrom(lot,gi,gj,l)` = is there something to hang from; `reachFar/reachOk`: the raised view measures reach from his eyes.
- 13zy-diary-all (header = manual) the Diary's Collections: every planet's finds in one place, read from `PW.S(w)`; a planet that gets a new collection needs a row there. What the skills change stands in one list, `SKX` (12zs): the game counts with it and the texts show it.
- `keysHold(on,but)` (06b): the letters in `but` still work while a game holds the keys. tools/test_build.py stops when game.js isn't what src/js gives: run build.py first.
- 12h2-boom (header = manual): the end of Provisional Home as a cartoon: `BM.t`, `BMX`; what it needs is made ahead by `boomPrep/boomPrepTick`. 13e5 `FSQ` = the first steps of a new game.
- Diary, sections (headers = manuals): 13zy-diary-all (Collections, `DCO.more`), -folk (`DCF.def/at`), -prizes (an achievement = a row in its list A, a milestone = a row in `DCP.M`, `lic:'cl2'` and style `cl:2` = opened by one), -things (`DTR.planet(Z,w,r)`). diaryPic never builds a model itself. Quests: `Q_BUILD`, `_qHM()` (12q8).
- `rkCutMat` only adds the paint finish (`rkFinishInject`) to lit materials: the ink shells are MeshBasic, have no `normal`, and failed
  to compile once wings or an antenna were changed (they get cut too).

## Menu buttons

Main menu Customization (`tiChar`): `CUST.menu` shows the Character | Rocket tabs (`.cuTabs`, `custTab`) in `#custom` (made big, `.big`) and in the rocket customizer (`rkcOpen({menu:1})`, `rkcExit` back to the title); changing tab saves the tab you leave.
Title screen (`.tiNav`) and Esc menu buttons are cartoon space buttons: ink outline, hard drop shadow, starry fill, a round badge
with a minimal icon (flat fill + one ink outline, no shading or faces: the user wants them cartoonish but minimal). ui_buttons.py writes both
the title nav markup in `src/page.html` (`TITLE_ICON`) and the data-URI icons (`ICON`, `::before`, Esc menu header and tabs). Their CSS is
`src/css/z-buttons.css`, generated by `python3 tools/ui_buttons.py` (edit the script, not the CSS). Accent colour per button: `--ac`. The title buttons are drawn at `zoom:.75`; the logo is `.tiLogo` font-size in style.css.
Fonts: Fredoka (`fonts/Fredoka.woff2`) and Chakra Petch (`fonts/chakra-petch.css`). Any `fonts/*.woff2` not named in a fonts/*.css becomes an @font-face named after the file.

## The menu's film, the rocket's fire, landing and take-off (12j2, Dec 26)

The user: planets all round and never bunched together, many close-ups of the rocket, realistic fire, Play lands without a cut, the rocket never goes through its own fire.
- `12j2-menu-film.js` runs every frame of `intro.menu`, `intro.land` and `intro.takeoff` (it wraps `introUpdate`; the branches for them in 12 are no longer reached). Shots = `SHOTS` + `ORDER`; a new shot is one line. Planets = `ring`/`ringTick` (even angles, `EL`/`DI`/`SZ` = height, distance, size).
- The fire (`PLM`) follows the old cone `I.flame` (.visible, .scale.y 0..1.5), so any scene of the intro that drives the cone drives the fire. It covers what's behind it as well as adding light, or it turns white before a blue sky.
- Smoke, dust, sparks: `SMK`, one cloud of points; smoke is made at the ground round the jet and pushed outwards only.
- Landing: engine off, one turn tail first, lit once at 42 %, down. Its ground camera is looked for with one ray a frame (`sideFind`), so houses near the pad don't hide it.
- The sun shines on the rocket at any hour while `FILM.lit` > 0 (13e).
- Look at it: test copy with DEV on, `FILM.want='fire'` + `FILM.t=1e3` jumps to a shot. The nebula is drawn into a texture by a real render: a test that skips drawing must draw the first frame.

## The rocket's body: sheet metal (12k5, Dec 26)

The user: "the outside texture of the rocket needs a better texture and a lot more detail. Like the body of it".
- `12k5-rocket-hull.js` (header = manual). Plates, rivets, dents, soot, stencils, hatches are one picture wrapped round the hull (relief in red/green, light and shade in blue, wear in alpha), drawn by the graphics card at the start in 16 strips, one a tick, then read back: every renderer (game, Customize, profile, Diary) uses the same `RKH.hull/fin/drum`. No file, nothing to download. 2048 x 2048; 1024 on phones and when the second strip takes over 90 ms.
- Colours, stripes, worn paint and the straps of levels 4, 6 and 9 are in the shader, so everything in Customize works on it. Stripe heights: `pd` in `rkSkinShader` (two-deck: 1.0, 1.62, nose 2.05; level 2: .772, nose 1.205). The wreck and level 1 take paint, rust and holes from the model's corner colours.
- To move or add something on the hull (keep it off the seams: plates per course in `N`, seams at (k+.5)/n of the way round): a `panel(...)`, `screw`, `rivet` line in `plates()`, words in `RKH_TX` (angle 0 = window, up from the hull's bottom; heights are the two-deck rocket's, level 2 skips .93 to 1.78). Free of kit parts: angle 2 to 2.9 (door) and -1.4 to -2.8 (ladder, fuel cap); the boosters stand at 1.72 up to height .55.
- Real pieces (rungs, hinges, handle, fuel cap, lifting eyes): `rkHullParts`, one mesh called `Ladder` in the model, so clones, films and flights have it.
- `Material.copy` doesn't copy `defines` of a toon material: the old RK_NEW details were lost on every rocket that went through `rkCutMat` (all of the player's). Pass such things in a closure or a uniform.
- three keeps a compiled shader by `customProgramCacheKey`: trying out another shader text in the open page needs another key.
- Pictures: `sh tools/items/r.sh file tools/rocket/hull.js`, then `sh tools/items/pic.sh 'RKALL()' /tmp/a.jpg` (all levels, four colour choices).
- Menu film's pilot (12j2 `sitter`): your own Little, a second model on the pilot seat; `sitCut` clones his materials with clippingPlanes (`renderer.localClippingEnabled`), so nothing of him sticks out of the hull. Another look = new `lookKey()` = made again.
- 13zy-play-lands (header = manual): the rocket screen's "Play lands on" (07b draws it, `PLD`): `profile.playAt` nothing = own planet | a planet | 'space' (Play starts in the rocket; it lands from the pilot's chair). The big Play button's select sets the same thing.
- 13zz99-specialization (header = manual; the user's wishes of 26 Dec): your planet's specialization `profile.spec` (its things cost a third: getters on `need`, `price`, `parts`), asked by the scanner after its first planet, changed on the planet's card; a planet's page `SPZ.info(id)` (Details, or the i on its card; texts `PLANETS`, here descriptions are wanted), unlocking = `storyUnlock(id)` (14). A new thing: `SPZ.thing/recipe` says whose it is.
- The engine in the cockpit (07 `makeEngine`): a clear glass box, the bird always visible, the only words on it "1 birdpower" (the user's wish); `engLive` keeps him standing, or running while the rocket is in space.
- Letters (13zx-party-0-mail) lie in the mailbox at home (items.md, Mailbox), there is no Inbox tab: right click on it opens `#mbPage`; `MAIL.show()` anywhere else says where it stands, as does the line in the Tab menu's map. A chip at the right edge counts the unread ones, once a mailbox stands. `MAIL.send({from,t,x,rows,q,k,act})` puts a letter in (kept in profile.party.box, 40); `MAIL.live` = the open invitations of others, never saved. `PTY.draw(el,html)` changes a page in place, so a press on a button is never lost to a redraw.
- Getting in is quick (the user, 27 Dec): 12s6 walks up, opens, ducks, dives, stuck .86 s, about 2.5 s in all, no hops back. The launch (07 `playEngine`/`engineUpdate`) is no film: hatch and bird go at once, the camera stays the player's (`rocketLook`), it only shakes (`ENG.shk`); 2.5 s, up to 4 while `PREP.it` still builds the planet.
- The planet scanner allows 200 m at every rocket level (`maxPlanet`, 07; the user, 28 Dec). 13zy-rocket-window (`RWT`): after 30 s inside the rocket on Provisional Home a message says how to get out.
- 07b `riShades`: the lit inside of the hanging lamps, only the bulb of the lamp that is there, and the ceiling middle of the lower deck turned face down (modelled the wrong way round). Look up in the cabin: `rkInside.pitch=1.3`.

## The Tab menu and the Friends window (13zy-tabmenu.js, z-tabmenu.css)
- Same frame as the Esc menu: `.emWrap > .emBox > .emIn > .emNav (.emCard, .emTabs, .emEnd) + .emPage`, styled in z-escmenu.css by class and id together (`:is(#emNav,.emNav)`), what stands on the pages in z-tabmenu.css. Its rules need `#pins` or `#friends` in front, or the Esc menu's win.
- One wash, one glove, one Little: `TMN` lends them to the open window and gives them back (`EMN.host`, `EMN.point`, `EMN.rest`). A MutationObserver on `hidden` of `#pins`/`#friends` does it, so whoever writes `.hidden` is fine; the newer of the two stays. `body.tmOn` hides what lies over the game, by the same list as `body.escOn`.
- The pages' code is still in 08, 12i, 12q5b, 12q8, 12zw, 13k, 14. A new page: a word in `#pinTabs`, its box before `#pinMain`. No emojis there: `--tm-lock`, `--tm-ok`, `--tm-ring`, `--tm-moon`.
- `#profView` stands inside `#friends` in the place of the list; Esc, the arrow or the word Profiles lead back to it, Esc on the list closes. Who is here and the chat stand on the page Map (`#pinWho`, 13zy-co-7screen) while it is open.
- Test: `tools/items/tabmenu.py` (sizes, keys, mouse, friends).

## The Esc menu (13zy-escmenu.js, z-escmenu.css; the title screen's Settings is the same one)
- page.html: #menu > #emWash (the ink, a canvas painted once per window size) + #emIn > #emNav (words, glove, Little) and #emPage (the only thing that scrolls). openMenu, closeMenu, menuTab are still in 10, the settings' own code in 09, the drawings in `EMN.art` (→ CSS `--em-…`).
- A new setting: only a `<label>` with an input or select in #menuGame, #menuGfx or #menuAud. A select stays the real one (value, onchange); `selShow()` writes its word between the arrows, an option's text up to the first colon. The change comes 0.4 s after the last step for long lists and the quality, at the latest when the menu closes.
- One size, one place: 90% of the window. It used to stand off the middle because `body.zenOn` (he meditates: whenever he walks around, on a window from 900 px) moved it right, in the rocket or while building it didn't; and each page had its own height. Never position it by a state of the game.
- Sizes are `calc(n*var(--u))`, n = pixels in a 1920 x 1080 window. `body.escOn` hides what lies over the game (a new thing on the screen: add it to that list), the small map isn't drawn meanwhile.
- Lettering: the font "Orbit-Hand", ours, from tools/lettering/make.py (brush strokes per letter, three of each, so the same letter twice in a word differs). Letters it hasn't got fall back to Fredoka: it has umlauts, accents, quotation marks and signs since people type their own names and messages in it; a letter with a mark is a line in `KIN`.
- A drawing that `border-image` stretches needs a width and height of its own (`KEY`): without them the keys on the page Controls lost their middle in windows under 1200 px.
- The page Friends: `notes/friends.md`.
- Little there is TOON.inv in charScene, drawn by charR (as in the inventory, whose size it gets back on closing), 15 pictures a second.
- Test: tools/items/escmenu.py (sizes, mouse, keys, title).

## The first two hours, played by hand (30 December)
- Looking through a telescope (the pocket one, a planet's, the zoo platform's: `scope`, 14 `enterScope`/`exitScope`): Esc ends it and doesn't open the Esc menu (06, 06b); `scope.near` = it looks at things on this planet (13zx-biz-zoo-7poke).
- `13zy-app-mouseback.js` (`MSBK`): a key or click that closes a panel with a free mouse takes the mouse back at once (after Esc with the next key or click: browsers refuse it sooner). A new panel needs nothing when it's in `mousePanel()`.
- Crafting (13e5, end): opens on something he can make; until axe and pickaxe exist it moves on to them after the rope.
- `useAim()` (13zy-use-aim) lets a door win from 5 m, like the click that opens it. Things that answer to standing near (the mailbox) ask it first.
- Messages: `toast(text, good, hold)`: `hold` ms = the next ones wait. A reward in the same moment as "+5 stone" needs it (level up has it). The rocket screen covers messages unless z-planet.css lifts them; Diary lines wait for what is being said.
- Emoji in texts are drawn by the game's own font (Orbit Icons): leave them.
- How to play like this: `tools/newcomer/README.md`. The log with times: `tools/lead/open/newcomer1.md`.
