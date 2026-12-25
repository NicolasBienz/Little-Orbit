# FACTORY (Mecharis) · branch claude/items-machines · stopped 25 Dec, 14:32 UTC

## FINISHED 25 Dec, evening: Ore drill, Oil pump, Refinery (src/js/13zx-machines.js)
- Three styles each, looked at from the raised view, at eye height and as film strips; sizes right when turned; lamps right for works, waits and full.
- Draws / triangles near: drill 13-15 / 12,000-16,400, pump 15-16 / 14,700-15,300, Refinery 16-17 / 24,600-27,200 (wished 15 / 25,000).
- Not done: the sounds were not listened to, no save-and-reload test.

## FINISHED 25 Dec, 16:00 UTC: the big machines (src/js/13zx-machines.js)
- bfab, bsmelt, bcomb, bmanu, three styles each; real strokes, clamps, cranks, robot arms, pouring metal, goods seen going through; stack light, gauges, turning light, sounds at the stroke. Films looked at for all four; footprints 5x7, 5x7, 7x7, 9x11 right, also turned.
- Over the wish: 19-31 draws near (wished 12), 31,700-37,600 triangles near for the Assembly line and 31,700 for the Blast furnace (wished 30,000).
- Not done here: the lead's code that reads `io`, their electricity (`PWR_USE`), the rank they open at on Mecharis (`MCF_BR`), Mecharis' own panel texts (`MCM`); the sounds were not listened to; the old ffab/fcomb are untouched.

## FINISHED (pushed)
- Orders: the board mostly offers what you make, no ore orders after rank 1 (13r9-mecharis-career).
- Goods lists of Loaders and smart splitters start with what you have (`facPick`).
- Machines' pupils show again (`face(..,{on:part})`, 13zx-mecharis): they look at you, wink, doze off without work.
- Press, Assembler, Refinery give light at night (`LIT_LAMP`, 13r5).
- Golden pieces (13zy-mecharis-golden, header = manual): from rank 2, every 6-10 minutes; ride the belt, jump off on two legs, right click catches them; one per good in the Collection. Test: `gldDev()`.
- `MCFX.dance(seconds)`: machines dance to the beat after a new rank, a perfect line, a golden piece.
- Loaders: "Leaves in the bag" (`rec.kp`, `facLeave`, 12zt); on Mecharis they keep back what accepted orders still want (`FAC_ORD`).
- Ranks 3-10 also want kinds of goods made (`MCKIN`), more points from rank 6 (`MCAT`); ranks once had stay.

## HALF DONE
1. Ranks 5-10 with the stand-in player. Before the new rank rules: rank 4 at 18 min, 5 at 28, 6 at 46; an older save went from 7 to 8 between minute 74 and 93 with four cells of machines. With the new rules it was stopped at rank 5 (minute 38) and, from an old save, at rank 8 (minute 107).
   So the new rank times are NOT measured, and ranks 9 and 10 were never reached. `MCAT`/`MCKIN` are estimates.
   Files: tools/worlds/mecharis/play.py, play.js, plan.py. Check: DEV=0 copy on 8775 (`UP_DIR=/tmp/t3 UP_WEB=8775 UP_PORT=8781 DEV=0 sh tools/items/up.sh`), then
   `python3 tools/worlds/mecharis/play.py 8775 420 out.txt 10 [save.json]`; it writes out-rN.json at every new rank. The saves so far were only in the session's scratch folder.
2. The reload test, see the first fault.

## NOT STARTED
- Mending stretches of more than 8 minutes with nothing new at ranks 7-10; income against the target there.
- A look at another planet after the Loader change (elsewhere `FAC_ORD` gives null, by the code nothing changes).
- Golden pieces: leaving by rocket and back in a real flight; Creative was only tried by switching the flag in a test.
- Lines for CLAUDE.md and tools/worlds/MAP.md about the above.
- Found by the town's session playing by mouse to rank 3 (written 13:26 UTC, not checked against the newest version), worst first:
  1 a Splitter put in a belt always gets "Left + ahead", also with the machine on the right · 2 nobody says bars only reach the bag through a Storage box · 3 raised view: big ore belts hide machines and take the clicks, Destroy hits the box in front of the belt
  4 a box beside a belt's end isn't joined and nothing shows it · 5 bolts earn no more than their bars · 6 about 5 minutes of only waiting for the Steam engine and coal after the first plot · 7 build mode doesn't show a machine without electricity
  8 B at the iron deposit jumps to the plot 111 m away, and leaving puts you there · 9 the same machine stays in hand, red · 10 four walks of 110 m in the first tasks · 11 goal "Rank n" doesn't say what gives points
  12 the build menu covers the lower third of the plot · 13 how to cross a belt isn't shown · 14 the Sell box's opening can't be seen · 15 "Buy a second plot" has no marker

## FAULTS YOU KNOW OF
- `sh tools/belts/reload.sh`: 7 right, 1 wrong ("it runs on, sells 0") at 14:31, after the Loader change. Not looked into: it may be a real fault (cargo not selling after a reload) or the test. Look at this first, before the next update.
- `all.sh hand` and `run`: 0 wrong, run after the Loader change but before the rank change (which doesn't touch belts).
- With two or three cheap goods orders still pay far more than the market (2.2 times the worth): an old save made about ₵33,000 in 18 minutes at rank 7, target 360 a minute.
- Machines' signs were blank in some test pictures; probably pictures not loaded yet, not checked.
