# items-business: Mecharis, the town side

## FINISHED (pushed before this)
- 13r8f speaking tube at the works (`MCTB`): orders and upgrades without the walk to Mr. Rivett. Not tried in Creative.
- 13r3 film `mecFirst`: opens on the dock's gate, no empty seconds.
- Frame time in the town, 1024x640, software renderer: noon Medium 659 ms without / 674 with the town's thanks, noon Low 439/410, night Medium 680/591, night Low 407/407. Game code 1.6-2.4 ms. No fix made.

## HALF DONE: 1. robots who come home with you
Files: `src/js/13zy-robot-home.js` (header = manual), `src/js/13zx-robotnest.js` (charging place 'mcnest', 5 styles).
One-line hooks: 13r8b (`rbAsk` in the ordinary talk), 13r8d (`rbHtml` on the page Cogtown), 13-loop (`rbTick`), 13zz (mcnest in VISIT_ITEMS), 13n5f2 `pay` (tips x1.1 while the courier greets, `RSL.hello`). `facRate` and `styLampOf` are wrapped in 13zy-robot-home.
Saved: `PW.S('mecharis').hm`. Hearts 6/18/36 = 1/2/3 robots, Creative 3.
Seen working in the players' build on New Home (robots put in with `rbDev`, two minutes of game time):
- porter, hand, sweeper drop in, greet, "Moved in" card; prompt "Talk" shows
- porter carries from a full Container to the Sell box (72 credits in 2 min), hand oils a machine (x1.05), lamp robot polishes lamps; no page errors, no failed walks
- the five styles drawn in a contact sheet
Never run:
- asking a robot along in Cogtown, the talk at home, dance, sending one back, the page Cogtown
- night: charging, waking; dusk: lighting lamps; the courier, with and without a diner
- buying/placing mcnest by mouse, its Busy lamp, what happens with no charging place
- save and reload, leaving while a load is carried, moving from home to nhome, copying a lot
- Creative; two robots at one place; frame time; the gate over all planets
- the 10 % limit: `RB.led` starts at 60 and grows .2 a second whatever the factory sells, so a small factory can get MORE than 10 %. Needs measuring and a decision.
How to check: `sh tools/items/r.sh file tools/items/lot.js`, PUT a fsell, fbuffer, ffab, mlampf, mcnest on lot 'tst', DONE(), fill the Container's `R.q`, then `rbDev('porter'|'hand'|'sweeper'|'lamp'|'courier')`; `rbDev('dusk'|'night'|'day'|'off')` sets their hour, `rbDev()` lists them.

## HALF DONE: 2. Creative's wording
13r8c: the "Wish fulfilled" card shows no points in Creative (built, not looked at). Penny's shop header (13r8e, `mshopRender` wrap) writes the credits: not looked at in Creative.

## NOT STARTED
- More scenes for the robots at home (two playing ball); CLAUDE.md lines for 13r8f, 13zy-robot-home, 13zx-robotnest.

## FAULTS I KNOW OF
- The 10 % limit above.
- `MCFX.first` card (13r6) shows "+N points" in Creative: the factory session's file, they haven't been told. They haven't been told of the `facRate` wrap either.
- If a load can't be delivered it goes to the bag (`rbBack`), not back into the Container.
