# Helpers of the lead session

What a helper is told at its start: `BRIEF.md` (common part), then its own part, files, branch and the user's own words.

They expect to lie in /tmp/op (two in /tmp/tests): `mkdir -p /tmp/op /tmp/tests && cp tools/lead/* /tmp/op/ && cp tools/lead/art* /tmp/tests/`. PORT = a test browser of tools/items/serve.py (tools/items/README.md).
Player's build: `DEV=0 python3 tools/test_build.py . /tmp/t3`, served on another port than the test build.

- `mouse.py PORT steps…`: a player's hands on the build menu, by name (`tab:House slot:Sofa lot:1.5,1.6 key:Escape js:…`; its first lines list the steps). `fast.js` first: `FAST(1)` = frames without drawing (a step costs 3 s otherwise), `FAST(0)` before a picture.
  `LPX(i,j)` (a place on the lot → the screen) must be set in the page: `window.LPX=(i,j,h=.05)=>{const v=lp(F,i,j,h).clone().project(camera);return[…]}` with `F=prepLot(state.lots[id])`. After choosing a tab or a group wait `step:10`, or the belt is still sliding.
- `crgo2.sh PORT`: fresh page, Creative like a player with the real clock, until he stands outside · `rl.sh PORT`: fresh page on Bolon with the day helpers (`DAYS3(n)`, `DTO`, `DV`) · `bossgo.sh PORT`: the Red Monster's hall · `rfly.sh PORT dest`, then `RF2(28000)`: a real flight's frame times.
- `ev.sh PORT 'JS' [secs]`, `fw.sh PORT file.js`, `dpic.sh PORT "JS returning a jpeg dataURL" out.jpg`, `do.sh PORT file.json`.
- `allitems.js` then `AIGO(60000)`: makes everything in the build menu once → what throws, what is empty · `rooms.js`: the whole build menu as a list with the number of styles.
- `lint.sh` (8 s, no arguments): names used but never defined, names declared in two files ("declared twice" must be 0; leftovers behind a typeof are fine) · `mgo.sh name…`: merges origin/claude/items-<name> · `sizes.py N`: the heaviest models online · `retex.py name…`: what smaller pictures would save.
- **After every merge**: `hookmerge.py` (conflicts in long one-line hooks, word by word) → `lint.sh` → `build.py` → both test browsers get the new build → `gate.sh TESTPORT PLAYERPORT` lands on all planets, on four of them twice (their shapes are put away meanwhile). Never update the artifact before its last line says GATE OK for that very build.
- **Before a copy to main**: `node tools/script/check.mjs` (must end with "ok"; what it lists goes onto the pages, `tools/script/README.md`) and `node tools/script/index.mjs`, then commit `script/` with it.
- `bots.sh PORT id…`: each planet's own test player · `tour.sh PORT out.jpg id…`: a picture of each planet and its frame cost · `strip.js` `FSTRIP(secs,pictures)`: what the player sees over some seconds, as one sheet · `fprof.js` `FPROF(120)`: which functions cost what in a frame · `newgame.js` `NEWGAME(50000)`: a new player from the title to standing.
- `artgo2.sh`: starts the online build (after `build.py --artifact`) and prints `NN false,intro title []` when all is well.
