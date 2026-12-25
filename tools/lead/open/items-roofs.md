# claude/items-roofs: the road as a game (stopped 2026-12-25)

## FINISHED (pushed, newest finished commit ed7a6c7d)
- Lift for the hitchhiker (13zy-car-lift), also in Creative.
- 13zy-car-build: buying and placing the first car: `def.weeds` (plants, sticks, pebbles give way; `freeOk(dir,r,skip,weeds)`, `weedsOut`), `whyNot()` = the reason beside the mouse, House > Road starts with Road, Crossing, Parking bays (`paint:` entries).
- Roads clear wild trees and rocks in their way in the same undo step (`pathWeeds`, 12w8) and are kept free of snow (`pRd` in 02z, `ssnGround` in 13e3); the grip knows (GND, 13zy-car-games).
- `roadSnap(def,dir,want)`, `def.road` = over | on | side: gates, ramps and bridges centre on the road, signs and lights stand at the kerb; a road bridge slides along the road to where both ends reach land.
- Laps count on small circuits (`L.ar`, ground gone round), not only round the planet.
- 13zy-car-feel (header = manual): nod, squat, lean, squash at a landing, camera opens with speed; handbrake turns hold; whip-round out of reverse (`CAR.jt`).
  Measured before/after: extra nod up to .097 rad when braking, lean .08 in a bend; handbrake 71 -> 94 degrees in 1.1 s; out of reverse 12 -> 165 degrees.

## HALF DONE: 1, three rivals on your own track (the WIP commit)
Files: src/js/13zy-car-rivals.js (new, header = manual), src/css/z-car.css (#carRace, #carRaceGo), one-line hooks: `CAR.line`, `CAR.say` (13zy-car-games), `CAR.hold` (13zy-car-drive).
- Works in one test race (Low, dev build, 93 m ring): X at the start line after a best lap, grid, countdown, Pip's tractor, the helper's bath, the monkey's buggy, mistakes, order list, finish; rivals never left the road (0 frames), all three finished.
- Missing or to mend:
  1. Rivals drive through each other: smallest distance between two was .04 m. Bumps between rivals are too weak (`step`, the part with 2.35 and 1.2).
  2. They may be too quick: monkey 19.9 s for 2 laps from a standstill against a best lap of 8.93 s. The test driver cut corners and was 4th with 42 s, so the balance against a real player is unknown (`RV.k`, `RACE.f`).
  3. After the last look: buggy made smaller (.84), its loudspeaker lowered, the helper raised in the bath. Not looked at again.
  4. Not tested: real X key and DEV=0, winning and the prize (.15/.08/.04 credits a metre), bumps with you, two-abreast grid, bridges and ramps on the track, leaving mid-race, getting the monkey and helper back afterwards, first person, save and reload, Creative, sounds.
  5. Lint not run on this file (`sh tools/lead/lint.sh`: declared twice 0, not defined 16).
- How to check: tools/cars/garden.js, lay a road ring with item 'racestart' on it, drive a lap, then `raceDev.start()`, `raceDev.line()`, `raceDev.stop()`; RACE.L has s, x, v, fin of everyone.

## NOT STARTED
- (lead, 14:11, read only after stopping) Merge the finished Beetle model from 53802ab (models/deco/beetle.glb and 13zx-car.js belong together).
- Rear-view and wing mirror are black from the driver's seat: Medium and up one small real picture of what's behind (about 256x96, every 2nd or 3rd frame, no shadows or post, only in first person, resting like the house mirrors), a cut of it for the wing mirror; Low: sky and ground colours that move with the car. C stays. Measure the cost a frame.
- Wiped area on the glass (13zy-car-world) runs .05 to .40 m from the pivot, the new blades .13 to .39 m: make them agree.
- The speedometer in the cabin and the dial at the right should show the same number.
- Frame cost of driving across a big home on Medium, before and after (tools/perf).
- First hour by hand, the rest: a race from start to end by real mouse and keys, how long 12,000 credits take to earn honestly, copying a dirty car.

## FAULTS I KNOW OF
- racestart, racegate, racecone, carramp got neither `weeds` nor the road rule in 491a0527 (defined in a later file); mended in 30205423.
- The feel was measured on New Home only: small planets, first person and a passenger with the new leaning are not looked at.
- The camera can go through a tree during the turn out of reverse (the tree turns see-through).
- The lift with a companion in front, and mine tunnels with a load on the roof, are not tested.

## For CLAUDE.md
- 13zy-car-build: `def.weeds`, `def.road`, `roadSnap`, `whyNot`; it sorts before 13zy-car-games, so it marks items in a microtask.
- 13zy-car-feel: only seen, never driven or saved; a new way to place the car's model calls `carFeelOn`.
