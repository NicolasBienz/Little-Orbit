# Mecharis, the planet (13r, 13r1, 13r1b, 13r2, 13r3)

A sleeping robot 280 m across that looks like the inside of a watch. The factory is 13r4-6, robots and story 13r7-9.

**What you do here:** land at the dock (first landing: a short film) · walk the roads to the works, Cogtown, the deposits, Works No. 1, the scrap yard, the vents ·
ride wheels, the conveyor river, pistons, the big wheel · eat, sleep, wash at the Cosy Socket · cocoa at the Oil Bar · buy at Nuts & Bolts · sit anywhere ·
open six chests (once each) · switch on the old factory's lamps, take its lift to the gallery, look through the telescope, pull the whistle ·
bounce on springs, climb scrap hills, let a vent throw you.

**What wakes when** (PW.S('mecharis').phase): 0 some chimneys, town, cranes · 1 first wheels · 2 river, boilers · 3 pistons, beams · 4 wheels round the works, standing wheels ·
5 all chimneys, canyon wheels · 6 scrap crane · 7 old factory lamps · 8 nearly all wheels, smoke rings · 9 grin, heartbeat · 10 eyes.

**Numbers:** works field a true plane, 27 m each way, .6 m under the ball in the middle · ship pads MEC_PAD (dock) · card places MEC_CARD · jump vents at r 0 and 13.

**Look at it:** `sh tools/items/up.sh reload`, load tools/worlds/go.js and go.js here, `GOTO('mecharis')`, `MPH(8)`, `MV('town',[4,16,4],[-4,-12,3],70)`, `MB('inn',...)`, `MSUN('town',.7)` (-.5 = night), `mecWeather('drizzle')`.
Far copy: window.__far='mecharis' + tools/far/collect.js + bake.mjs (9000 .9), leaving out the sky's gears and the wheels.

**For your own planets** (13r3b, open after the first landing): bent street lamp, Cogtown clock, pot of cogs, cog bench, charging post, happy boiler.
