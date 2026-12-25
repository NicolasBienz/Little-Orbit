# claude/items-roofs: the road as a game (stopped 2026-12-25)

## FINISHED (pushed, newest finished commit ed7a6c7d)
- Lift for the hitchhiker (13zy-car-lift), also in Creative.
- 13zy-car-build: buying and placing the first car: `def.weeds` (plants, sticks, pebbles give way; `freeOk(dir,r,skip,weeds)`, `weedsOut`), `whyNot()` = the reason beside the mouse, House > Road starts with Road, Crossing, Parking bays (`paint:` entries).
- Roads clear wild trees and rocks in their way in the same undo step (`pathWeeds`, 12w8) and are kept free of snow (`pRd` in 02z, `ssnGround` in 13e3); the grip knows (GND, 13zy-car-games).
- `roadSnap(def,dir,want)`, `def.road` = over | on | side: gates, ramps and bridges centre on the road, signs and lights stand at the kerb; a road bridge slides along the road to where both ends reach land.
- Laps count on small circuits (`L.ar`, ground gone round), not only round the planet.
- 13zy-car-feel (header = manual): nod, squat, lean, squash at a landing, camera opens with speed; handbrake turns hold; whip-round out of reverse (`CAR.jt`).
  Measured before/after: extra nod up to .097 rad when braking, lean .08 in a bend; handbrake 71 -> 94 degrees in 1.1 s; out of reverse 12 -> 165 degrees.

## DONE: three rivals, mirrors, wipers, speedometers
- Rivals (13zy-car-rivals.js, header = manual): solid (`bumps`: real sizes `RV[..].b`, sideways on they're wider; no room for two = the one behind drops back), about .2 m of bumper still overlaps in tight bends, once .55. Everyone has a good or a bad day (`DAY`).
  On paper (`raceDev.sim(q)` = you at q times your best lap, 60 races each): 1 wins 50, .97 wins 33, .94 wins 13, .9 mostly 2nd, .8 3rd or 4th, .6 always 4th, never lapped (at most .7 of a lap behind; far ahead they dawdle).
  Bridge and ramp: over a bridge on its deck at 7 m/s or less, off a ramp they fly and land. The bridge was tried with a made-up lap, not one driven by hand.
- Tried in the players' copy: the real X key (the car's own keys used to swallow it: now `CAR.go`), a win (15 credits a 100 m), 2nd, first person, getting out in the middle (monkey back on his feet), save and reload in the middle of a race, Creative (pays nothing).
  The winning laps were guided along the line by a script, not driven by hand. The quest cards hide during a race.
- Mirrors (13zy-car-mirrors.js, header = manual): Medium and up 256x96, every 3rd frame (Ultra 2nd), 4 a second standing still; Low paints sky, ground and road. Medium, software renderer, a frame: 450 ms without, 480 ms with. Not measured on a real graphics card.
  In a test with drawing switched off (FAST(1)) the glass stays black: that's the test, not the game.
- Wiped area .13 to .39 m, both dials 0 to 140 with the same number.

## DONE: upgrades for the Beetle (13zy-car-upgrades.js, header = manual)
- Bumpers, sport engine, racing tyres, nitro, navigation, jets, carbon: shapes, driving, sound, panel (U, or in the boot), paid and given back in parts.
- Tried: into the storage and out, copied, sold, undone (at once and late), save and reload, by parachute on Mining. New Home, no jump cap: plain car 12.0 m/s after 5 s, engine 15.5, nitro 21.8; a hop of 1.05 s glides 3.5 s with jets.
- Rivals go by `carUpK()` (all on = 1.215 times); estimated from a few test laps, not from races by hand. Other players don't see the add-ons yet.

## NOT STARTED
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
