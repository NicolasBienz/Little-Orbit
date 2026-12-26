# Atlantis: the explorer's planet

**As it is**: you land on a small island with a big red remote. There's a city, 25 kinds of fish, giants, 12 chests, pearls, gear to craft. No reason to look anywhere twice: nothing remembers what you found, nobody talks to you, nothing gets better by looking carefully, no money after the chests, nowhere to sleep.

**The loop**: go down with one breath and a question → find / watch / solve something → it goes into the chart and the journal, for good → come up to the camp, sell, trade, buy air and speed → go further.

Made:
1. The camp and Commodore Blubb, a walrus with a duck ring (13m9b). At 100 % of the chart he finally gets into the water and stays there.
2. The Great Sea Chart, the journal, judged pictures (13m9c).
3. 17 machines, one a quarter (13m9d, 13m9e); each lights its quarter.
4. Treasure: bottle maps, wreck crates, 24 relics on the shelf, black pearls. Pico the dolphin (13m9f).
5. The great gate and the star whale (13m9h).
6. Explorer career, contracts, shop, goals (13m9i).

Made since: 16 plants and corals in the journal (13m9d drawings, 13m9c pages; a third note in the dark), three currents to ride and storms (13m9k; test `stormDev(1)`), Granny Moss the old turtle (13m9j).
The submarine for two (13m9l to 13m9q; model blender/sub/make_sub.py, its header names the moving parts). Career goal from rank 6: `atxS().sub` 1 told, the hull lies by the sunken fleet · 2 at the jetty, parts and rust · 9 yours. Tests in the test copy: `subDev(1)` = she's yours, `subQuest(stage,{parts})` = any point of the repair, `subVisit('whale'|'croc'|'mega'|'sword'|'asquid')` = that animal comes now, `subSkin()`. In Creative she's there at once and her batteries never run down.
Wreck: she lies in sight of the jetty from the start (`S.subl`); parts and rust can be mended from the water too. Granny Moss waits and turns when you look at her or talk. House errands one at a time, not again until two others are done (`atxChore`). Marks lead to what an errand or a contract for notes and pearls asks for (13m9i).
Strip at every machine (13m9r). Workshop with five upgrades (13m9s).
Not made (ideas): pressure below 55 m.

Tests (after `re.sh`, load them with r.sh file): solve.js + all.sh (machines), career.js `ATCAR()`, walk.js `WALK()` (needs tools/headless/vclock, plock, pt), treasure.js `TRE()`, `PIC()`, gate.js `GAT()`, `RIDW()`. A stand-in who plays the career: hand.js, note.js, solve.js, auto.js, auto2.js, then `AUTO(rank, seconds)`.

Decisions: 45 s of breath stay; pressure costs air, never blocks; the city from the seed is untouched, everything new stands beside it; everything solved is in `PW.S('atlantis')`.
