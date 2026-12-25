# Corner Store city (branch claude/items-city): where it stands, 25 Dec

## FINISHED (gate of all planets OK on ad939a6a; later commits only tried on the city)
- Income: bot 68-275 a minute at ranks 1-3 (about 190 on average), 550-1,050 at ranks 8-9. Evening card with a client for next time (13c9b).
- Drawing with all 8 plots built: Low 590-700 draws, Medium 830-980 (13c8b; small addition WL.far in 12wa-walls).
- A car drives through the district, traffic light, signs (13c9c, header = manual; test NCR.go()).
- Festival plays Bolon's fairground organ (tunePlay 'rueda', recorded samples).
- Tower at rank 7: built by the bot, all 7 points ticked, handed over.
- Old save: `sh tools/saves/half-store.sh SAVE.json eb68248`: finished commission hands over, the open one keeps its list, plot 1 stays yours.
- The first commission asks for nothing special; a house that stands already keeps its walls and roof (13c7 ncbTaste).
- Real right click: parcel call, festival lanterns and one rocket, handing over to the client.

## HALF DONE
1. Money fix for finished houses (13c7: ncbShell, ncbLotValue, c.nv=2). They were valued with old walls at the start and new ones at the end, so up to 420 too much was taken back.
   Seen right once by real mouse ("A first flat": 40 taken back, not 460). Missing: gate and lint after it, the bot's income once more, half-store.sh once more.
2. Ranks 2-4 with the real mouse (tools/worlds/store/byhand.py, byhand.js). "A first flat" goes from Take to handing over. "A noodle bar" was built with everything ticked, not handed over.
   "The smallest house": walls, door, windows, roof go in by mouse, but bed, shower and stove didn't all fit (3 x 2 tiles). Not known if that's the script (the bed lands elsewhere than planned) or the game.
   The last try, with big things placed first, was stopped. Not tried: "round" at rank 4.
   How: UP_PORT=8771 DEV=0 sh tools/items/up.sh reload; then with tools/items/r.sh file: tools/worlds/go.js, store/sim.js, store/coms.js, store/byhand.js, tools/headless/plock.js; GOTO('store',{fresh:1}), ncbS().met=1, ncbBuy('a'), LIFE.w=NCR.w=9e9;
   then python3 tools/worlds/store/byhand.py 8771 nest:1 tiny:3 round:4 (about 3 minutes each). What is in hand, a thing's style and a roof's tiles are set by code, not clicked.

## NOT STARTED
- Leak, fuse, street lamps and the inspection with a real right click (run by code only).
- Road bridge on a plot of your own (in the streets it's refused, as meant).
- Listening to the sounds; high graphics with 8 built plots (one try gave no answer).
- A good time for ranks 9 and 10 (the bot starts the Landmark late).

## FAULTS YOU KNOW OF
- Contracts taken before c.nv=2 aren't charged for unspent materials at all (on purpose, in the player's favour).
- An old open commission may show a lower value than before (walls cost nothing now).
- The bot fails some commissions that ask for 2 things in a style ("glass", "castle", "caps", sometimes "twins"): it finds 0 or 1 that fit. Looks like the bot; not proven that a player always can.

## FOR CLAUDE.md
- 13c7b list and labels in build mode, NCB.weak(u). 13c9b LIFE = calls, inspections, festival, evening card; a call = a row in CALL; LIFE.go('leak'|'fuse'|'parcel'|'lamp'|'insp'|'fest').
- 13c7 ncbTaste: a new kind = a row in NCB_RQ, one in ncbTaste, its builder in coms.js. 13c9c NCR = the passing car. 13c8b: walls and gables join only far away, furniture shows from 8 m on.
