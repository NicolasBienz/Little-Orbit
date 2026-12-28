# Playing the mining planet in a test

The scripts expect to lie in one folder outside the repo: `mkdir -p /tmp/mplay && cp tools/worlds/mining/play/* /tmp/mplay/` (another folder: `export S=...`). Needs the web server on 8765 and `tools/items/serve.py 8765 8771`. Run them from the repo root. `save.sh` puts back the built files: build again afterwards.

- `sh $S/b0.sh` a fresh player as players get it (DEV=0), landed. Then `GN(x,z)` walk, `GS(spot)`, `GMM(id)` to a person, `SAY()`, `RUNQ(secs)`, `SNAP(n)`, `LOOKAT(p)`.
- `sh $S/go.sh` test build, landed fresh. `sh $S/two.sh "js" "js"` a picture after each, in `$S/p.jpg`. After changing rank or things from outside call `RUNQ` before the picture, or the signs show old values.
- `lv.js` `VAT(ore,level,n)` stands at a vein · `lv2.js` opens Levels 2-3, `SITE('gas'|'roof'|'vent',level,n,dist)` · `clv.js` `CLV(i)` at a claim · `hj.js` strips of a hand job.
- `sh $S/lifego.sh` the career bot from landing on (prints ranks, repairs, upgrades with minutes); then `r.sh file $S/more.js` again and again for the later ranks.
- `sh $S/career.sh` the bot to the last rank, log in `$S/career.log` (half an hour or more).
- `wet.js` `LOWP(level,below)`, `PUT(level,place)`: into the lava or the lake (after `lv2.js`).
- `walk.js` `WALKV(ore)`: finds a way over the floor to the nearest vein and walks it with W.
- `resc.js` `fol.js` `dg2.js` the miner stuck under rocks: `RS0(level)` starts it, `FOL()` walks with them, `DG2(back,which)` digs beside them.
- `career.sh` keeps a save at every rank (`saves/rN.json`).
- `load.sh N` lands you with the save the career bot left at rank N. `box.js` the old strongboxes: `BXK(level)` a key, `BXF()` in front of the box.
- `hour.js` `HOUR(minutes, level)`: what comes up by itself while somebody digs (rushes, stuck miners, keys), with the minutes.
- `hold.js` the drill with a button held · `hook.js` `HOOKS(level,n)` the grappling hook (have it in the hand).
- `use.js` every spot answers · `cre.js` Creative (load `games.js` first) · `old.js` old saves · `perf.js` speed.

- The career bot used to stand still at a vein and lose 9 s at every lump round the corner; since 25 December it steps to the lump, so older times (rank 10 after 387 minutes) were too long. In the page it's called `MLIFE` (the city has a `LIFE`).
- `borDev('come'|'leap'|'feed'|'end')` Boris the worm (13g9j) · `mnkDev()` a cave-in (13g9k; only in a passage: stand in one, at most 40 m from the lift's hall it often says false) · set `BOR.wait MNK.wait CMPR.wait` to 9999 for quiet.

## Where to pick up

Done: the newcomer's list; maps, dangers, dynamite and goals below ground; pace up to rank 5.
Next: ranks 3 and up, Levels 2-3 and the Heart played by hand (so far only looked at in places, reached with shortcuts); time of ranks 8-10 with the bot; the lift ride to the Heart; the inventory's big map shows the surface while in the mine; texts for lava and no air.
