# The car (Escarabajo): who makes what

The user sent a photo of an orange 1970s Beetle and wrote: "Add this as a car in the game". So: a car you really drive, in the game's own style, as detailed as the drill, the hoverboard and the Lumbra dragon. The user loves long, cartoony, exaggerated animations, hates beeps for real things, and wants stats only, no descriptions. Right click = Interact. Normal play gives nothing for free.

**The photo** (it isn't in the repository on purpose: the repository is public, and it shows somebody's home and number plate): glossy orange Beetle of about 1974, chrome strip down the middle of the bonnet with the handle at its lower end, a row of louvres before the windscreen, chrome mirrors, chrome bumpers with a black stripe, big round headlamps with chrome rings, amber lights on top of the front wings, black running boards, black lattice wheels with wide tyres, chrome strip along the waist, a plate from Ecuador (ours reads ECUADOR and a made-up number).

| who | what | files |
|---|---|---|
| lead | the model outside and inside, finishes, item row, icon, light versions | `src/js/13zx-car.js`, `blender/beetle/`, `models/beetle.glb` |
| DRIVE (zoo/park session) | driving: ground, collisions, cameras, parking, saving, HUD, dust, tyre marks | `src/js/13zy-car-drive.js`, css `src/css/z-car.css` |
| CABIN (seats session) | getting in and out, him at the wheel, both views' hands, horn, gears, passengers, all sounds | `src/js/13zy-car-cabin.js`, `tools/cars/sounds.py`, `sounds/car-*.mp3` |

Read the header of `src/js/13zx-car.js` first: axes, measures (`CARM`) and what the model can do (`g.userData.car.set({...})`). It holds a stand-in of boxes now; the real model takes its place under the same names, so never reach into the meshes, only `C.set`, `C.P` (part groups) and `CARM`.

## Shared state (both may read all of it, each writes its own)

```js
var CAR={on:null, ...};      // DRIVE owns this object (13zy-car-drive.js)
CAR.on = {key, rec, o, C,    // the car you're in (state.items key, record, its Group, its C); null = not driving
  ph:'in'|'drive'|'out',     // CABIN sets ph: 'in' while he gets in, then 'drive'; 'out' while he gets out. DRIVE only moves the car in 'drive'
  side:'l'|'r', t}
CAR.v speed m/s (+ forward) · CAR.rpm 0..1 · CAR.gear 'n','1'..'4','r' · CAR.thr 0..1 gas · CAR.brk 0..1 · CAR.st steering -1..1 (+ left) · CAR.slip 0..1 tyres sliding · CAR.air seconds in the air · CAR.hit {t, k 0..1, side} last bump · CAR.light 0|1|2
DRIVE calls, if they exist: carGetIn(key), carSound(dt), carHands(dt)         CABIN calls: carStart(key, side), carLeave()
```
- `carEnter(key)` (DRIVE: right click on the car, from `fpInteract`) → `CAR.on={ph:'in',...}` and `carGetIn(key)` when CABIN has it, else straight to 'drive'. `carExit()` the same way out. Out: he stands beside the driver's door on free ground (the other side if a wall is there).
- While driving set `fp.board='car'` (BOARD.ride stays null): about forty places already leave a rider alone (weapons, swimming, sitting, zen...). Read what `fp.board` does in 05, 11 and 12u and wrap `boardHover`, `fpStep`, `boardOff`, the camera at the end of `updateCamera`.

## DRIVE
1. **On a ball.** Position is a direction on the planet, heading a tangent. Four wheels each find their own ground (`fpGround`, `groundH`, lots, roads, bridges, ramps, the rocket park, painted paths, roofs no); body height, pitch and roll come from the four springs (soft, cartoony: it squats when you go, dives when you brake, leans in bends, bounces after a landing). When the ground drops away it flies, wheels hanging, and lands with a squash.
2. **Feel**: W/S gas, brake then reverse; A/D steering that gets gentler with speed; Space handbrake (drift, tyre marks, smoke puffs in the game's ink style); Shift nothing. About 15 m/s at the top on big planets, never faster than .72·√(14·R): home has R 10, New Home 25, the city 150; faster than that it would leave the planet. Water stops it (it bobs, coughs and you can only reverse out): never let it be lost: a way to get it back on its wheels.
3. **Collisions**: the outline of the car as a ring of about 12 points at two heights through `fpBlocked` (walls, items, fences, trees, mountains, other planets' own wrappers): slide along, bounce off, `CAR.hit`. Small plants and flowers just bend (they are `userData.soft`). Never into a building or through a wall; doors and gates wide enough let it in.
4. **Cameras**: third person a chase camera that swings behind, further back with speed, never inside a wall or the ground, free look with the mouse that comes back by itself; first person the eye at `CARM.eye` inside, body and dashboard visible, a little sway. P switches as always.
5. **Parking**: wherever you get out it stays: `state.items[key]` gets the new p, f (free thing) or lot place; also on a lot's floor, in a garage, on the rocket park. Undo, copy, blueprints, storage must keep working, and the save must hold it if somebody quits while driving. Also in the city (store world: `storeCheck` puts back what isn't on your lot: the car must be allowed to stand in the street) so you can cruise the avenues.
6. **Take it along**: a car key comes with a bought car (an entry in the bag like the hoverboard's, `heldItem`): click with the key on any planet with open ground and your car arrives (falls from the sky on a little parachute, bounces on its springs), the one at home is gone meanwhile; it goes home when you leave the planet. Do this last.
7. **HUD**: a small round speedometer in the game's ink style with the gear, only while driving. Keys while driving: H horn, L lights, R radio if CABIN makes one: show them once in a small line when you first get in. Add them to `KB_ACTIONS`.
8. Creative mode, DEV=0, save and reload, small planets, Low graphics: test all.

## CABIN
1. **Getting in**: he walks to the driver's door, pulls the handle, the door swings (squeak), he drops in backside first, legs after, the springs give, the door slams (his hat squashes against the roof lining and pops back), hands on the wheel, the key turned: the starter whines, coughs, the engine catches and the whole car shakes. About 2.5 s, a click skips it. Out the same way back, about 1.6 s. In third and in first person.
2. **Driving pose**: he sits at `CARM.hip.l` with bent knees, feet on the pedals (they press), both gloves on the wheel at ten to two, crossing over in bends, the right hand to the gear stick for every change; leans with the bends, looks where he steers, looks over his shoulder in reverse. Little's arms and legs: 12s1 (`laReach`), 12s3 and 12f2 (legs through `uWl/uLg/uLq`), 13zx-seats. Other people see it too (`st.car`).
3. **First person**: his own gloves on the wheel (posable hands: `gunHand` in 13zx-guns-0kit.js), the needle, the shaking gear stick, the view through the windscreen; look round with the mouse, also down at the seat and back.
4. **Sounds, real, no beeps**: the air-cooled flat four with its clatter and whistle: loops at several speeds rendered by a script (or CC0 recordings from GitHub: note the source), cross-faded by `CAR.rpm`, load on and off, back-fire puffs when you let go; starter, stalls, gear changes, door, handbrake ratchet, horn (the Beetle's "beep-beep" is a real horn: two notes, record or model it), tyres on grass, stone and wood, squeal, bump, suspension creak. They play on `sfxGain`, as loud as other things in the game (dB(A) -31 to -45, see the weather notes in CLAUDE.md). `sample()`/`smpLoad`.
5. **Passengers**: the companion (marmot or alien, 12q5b) hops in on the right and looks out of the window.
6. Then a radio: `JB_SONGS` of the jukebox through a tinny speaker filter.

Both: work on your own branch from `claude/elegant-bardeen-b8wglg` (merge it first), push early (a first version you can drive within half an hour is worth more than a perfect one later) and often, report by message what's checked and what isn't. Film strips: tools/lead/strip.js, tools/items/sit.js. Never edit index.html/game.js by hand. CLAUDE.md rules hold.
