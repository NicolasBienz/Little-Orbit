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

## A stranger's first half hour (27 Dec, real keys and mouse; ₵4,000, rank 1)
- (before 27 Dec; now ore comes by tube and the ordinary belts are taught) What he goes through: film 13 s → Mr. Rivett 9 m away → he leads the way to the works (30 s) → plot → extractor (19 s run) → build menu opens at Factory by itself: Intake, Smelter, motor, Sell box in under two minutes → the belt's end carried 119 m (₵357) → first bars about 50 s later. ₵180 a minute with that one line until bars are plenty on the market, rank 2 on the way, first order (₵590) filled by itself.
- Fixed: Mr. Rivett stood still for ever when you walked up to meet him (he stepped aside and waited at once: `N.mh`, 13r8) and had no sign: now right click "Talk" begins his welcome at once (`N.hurry`).
- Fixed: with a belt's end in hand and no Intake yet there was no mark at all: now "Your works".
- Fixed: belts clicked from machine to machine left at the back and went round: the nearest side now (`BT.soft`, 12zt1c). All worlds.
- Fixed: signs over machines were blank for ore (its picture wasn't loaded when the canvas was painted): `icDraw(im,src)` (12zt) waits for it; also the store's cards and the build belt. All worlds.
- Fixed: orders stayed at 0/45 while the bars were sold and nothing said why: goal "Belt goods into a Dispatch · Sends to: Orders" while an order wants goods. The chosen button in machine panels wasn't yellow (css).
- Checked: every sign in Cogtown, the dock, the Clockwork, the Cosy Socket (soup, bath, toilet, washstand), Nuts & Bolts does what it says; reload in the middle and flying back: machines, belts, goods, orders, money all there.
- Open: a new Dispatch sends to the Clockwork until told otherwise; (the bed in the Cosy Socket works: checked 27 Dec with a real right click, sleeps the hours it says; GOTO holds the sky's clock, so the hour shown afterwards doesn't move in a test); Escape in a talk opens the menu over it (whole game).
