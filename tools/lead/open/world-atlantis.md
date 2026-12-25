# world-atlantis: where it stands (Dec 25, stopped on request)

## FINISHED (pushed)
- Submarine: whole repair by real keys in the players' copy, with a page reload in the middle; mending from the water; wreck in sight of the jetty; display at 1024x640; storm while sailing (cabin dry); Creative started from the title.
- Granny Moss waits and turns when you look at her or talk; her garden's air is used before the tank; contract is 500 m; garden refill and the currents' lines on the chart checked.
- Notes: tall plants (kelp) can be written up, also with the camera in hand and a fish behind them (13m9c `atxPlant`, `ATXH.wt`). Kelp, sea pen, glow bulb checked.
- Contracts (13m9i, 13m9f), from the long trip: a "where" line under each (`ATX_WHERE`); errands one at a time, not again until two others are done (`atxChore`, `S.er`), several names; marks for the nearest thing without notes (`atxNewFind`), the nearest clam with a pearl, the bottle on the beach. "4 new notes" took 22 s once with the mark; before, it failed after 500 s.
- Long trip: a stand-in with keys went from rank 1 to 10 in about 230 min of game time (tools/worlds/atlantis/auto.js + auto2.js, load after hand.js, note.js, solve.js: `AUTO(rank, secs)`). It knew the machines' answers (`SOLVE`), so the riddles were NOT tried by somebody who doesn't know them. The first 100 min ran before the marks were in.
- Looks on Low and Medium at 1280x720: water, fish, city fine.

## HALF DONE
1. The last commit has not been through gate.sh (last gate OK: 325d9d7e). Lint was fine before the last small edit (the hint for deep dives); the build with it loads and lands. To check: lint, build, node --check, gate.
2. Frame times: software renderer, only for comparing, rough. Low: store 708 ms, Atlantis 746 / 1105 / 824 (three places; other work ran beside it). Medium: store 1405, Atlantis 1060 (one place). Missing: a clean run with nothing beside it; New Home has no usable number at all (510 on Low, nonsense on Medium: another timing script was driving the same browser). Atlantis draws less (66-157 calls on Low) than the store (556), so its cost is pixels: look at the water shaders and post first.
3. PLAN.md doesn't have the news yet (wreck from the start `S.subl`, mending from the water, Granny waits, errands, marks, auto2.js).

## NOT STARTED
- The five worst moments again with a real person's eye, above all the machines' riddles.

## FAULTS KNOWN OR SUSPECTED
- Money: ₵205,000 at rank 9 in the trip and little to spend it on.
- "5 new notes" at rank 9 failed twice for the stand-in: only kelp and the deep are left by then, and it doesn't look for kelp. Not tried by hand.
- The final rain splash fix in the submarine's cabin was not looked at again.
- At 1024x640 the hotbar covers part of the submarine's dials (left so: the camera works from it).

## LINES FOR CLAUDE.md
- 13m9i: a new contract of the Commodore's = a row in `tpl` and its line in `ATX_WHERE`; house errands use `on:atxChore,end:atxChDone`.
