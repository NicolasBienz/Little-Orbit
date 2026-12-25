# items-decor: where it stands

Job from the lead: 1) the "not checked" list, 2) a money table like the XP one, 3) the build menu's prices as a buyer.

## FINISHED (pushed)
- 29 achievements each earned once; table and limits in tools/worlds/CHECK.md, part 6 and "Not checked".
- Fix: 13m7-atlantis-finds.js, "Under the sea" from 28 m down (was 34; the Acropolis lies at 31).
- 28 dishes, tool looks, Warp cruise, World scout, counters of goals and contracts.
- tools/worlds/atlantis/gate.js: RID is now RIDW (the game has a variable RID).

## HALF DONE
1. MONEY. tools/worlds/check/money.js (setup file for the test players: credits a minute, where from, worth of materials, rank). Its syntax is checked, but NO run got as far as its first line (5 minutes), so it is untested. No numbers exist.
   How: players' copy on a port, then `WORLD=pip python3 tools/worlds/pip/play.py PORT 20 out.txt rk5.js tools/worlds/check/money.js`; rk5.js = one line `window.RK=5` (0 = a new player). Look at the MONEY lines.
   Players exist for sparta, maze, pip, bolon (through pip), magic, mecharis, new. None for mine, city, Inkwell, Atlantis' career, diner, farm.
   Read from the code: contracts pay `PW.fair` = 100 a minute at rank 1 to 1,000 at the top (12zw). War Zone contracts pay 1.5 times that (13f8).
   Missing: rank 1, 3, 5, top for each way of playing; machines and farms; prices of house, car, diner, submarine, flag and the time to get them; at most 1:2 at the same hours.
2. Quests: tools/worlds/check/quests.js covers 9 of the 17; see "Not checked" in CHECK.md.
3. The fix in 13m7 was built into no test copy: lint, build, syntax and gate.sh have NOT been run since the last merge of the lead's branch.

## NOT STARTED
- 3) prices in the build menu beside their neighbours.
- Nothing earned while nobody plays above the 8-hour cap: that's the session on claude/items-bath; not compared with it.

## FAULTS I KNOW OF
- Food buffs all stack: somebody who eats twenty dishes has twenty buffs. Not changed, nobody decided it.
- Crafting takes the materials before the film and gives the thing after it (12, craftDo): close the page in between and both are gone. Read in the code, not tried.
- Lumbra's class chooser (#luxCl) counts as open after a test jumps away with GOTO: close it in tests. A player can't leave with it open as far as I know.
- quests.js reports the axe as not done: its film doesn't run on the test's clock.
