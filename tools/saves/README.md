# Old saves in today's game

The user's rule: a save is never lost. Run this before every update that changes how something is saved, named or drawn.

    UP_DIR=/tmp/tp UP_WEB=8775 UP_PORT=8781 DEV=0 sh tools/items/up.sh          # today's build as players get it (wait for "ready" in /tmp/serve8781.log)
    sh tools/saves/old.sh a5f76af /tmp/a5.json                                   # a real save made by that old version, about 2 minutes
    UP_PORT=8781 sh tools/saves/check.sh /tmp/a5.json                            # opened in today's game, Play pressed, everything compared
    UP_PORT=8781 sh tools/saves/again.sh /tmp/a5b.json                           # saved, loaded again, compared once more: now nothing may differ
    python3 tools/saves/cloud.py /tmp/a5.json 8781                               # browser against Claude account, 7 cases, 9 minutes; ends with ALL OK

- `old.sh COMMIT OUT.json` unpacks that version into /tmp/oldgames (`OLDDIR`) and builds a world in it with `make.js`: 14 houses of two storeys (walls, doors, windows, floors, stairs, roofs in turn), every piece of furniture there is,
  connectors, bridges, paths, raised ground, factory, fridge, blueprints, storage; the first planet, a plot in the city, lots on the mining planet and Inkwell; skills, careers, a contract.
  `CREATIVE=1` = the creative game (also for check.sh). `ORDER="mining store"` = only these planets. `PICS=folder` = pictures too.
- Good versions to try: f6935f2 (Dec 23), 7f7b8f6 (Dec 24, morning), a5f76af (Dec 24, evening), eb68248 (Dec 24, midnight), and the last one that went online.
- `check.sh` prints per planet: how many things before > after, GONE, new, changed; the profile; what is unknown, isn't drawn, or no longer fits its place (only told: nothing is ever thrown out for that).
  Expected: earned food and stone, walls of `WL_OLD` in their new style, rocks and ore of the mining planet where the camp went, signs of six city plots, Pip's planet new, Inkwell's things moved to the bigger planet, a `mailbox` more and, now and then, one `wplant` less (the weed where the mailbox stands: `weedsOut`).
- Pictures: `PICS=/tmp/o sh tools/saves/old.sh ...`, after check.sh `UP_PORT=8781 sh tools/saves/pics.sh /tmp/n`, then `python3 tools/saves/side.py /tmp/o /tmp/n out.jpg h0_out h1_in ...` (old left, new right; `MODES=up` = upstairs).
- "not drawn" = nothing there yet at that moment: small wall things, ceiling lights and towers come a little later; ask SVFIT() again.
- `cloud.py`: `CASE=2` = one case, `CASE=T` = the last one; `TRACE=1` = who wrote the save while the page opened. The account is a stand-in in the page's own storage; the real one on claude.ai is not touched.
- `oldlot.py` makes a save with a city lot bought where the Builder's district stands today (`ncbOff` in 13c3 keeps the district's streets off it).
- Real mouse and keys on an old save: after SVPLAY(), `/hand` of tools/items/serve.py: `[["keydown","w"],["step",14],["keyup","w"]]` (time only moves with step).
- `white.py OLD.json WHITE.json PORT` the one-time repair of brown plank houses the online game turned white on Dec 25 (12wa6): OLD from `old.sh a5f76af`, WHITE from `FROM=OLD.json sh tools/saves/old.sh 06b15ad WHITE.json` (= OLD opened, played and saved by that build). Leave the browser alone while it runs.
- `sh tools/saves/half.sh SAVE.json eb68248` things half way through: an open diner with four workers, a run in the Depths (kept from every hatch on), two places of the front won and a recruit. Made by the old version, opened twice in the build of `UP_PORT` (5 minutes; twenty lines "ok"). A War Zone mission itself is not kept, by design (13f4): only what's won.
- The test browser no longer answers after many drawn frames in one call (seen after 400 on a floor of the Depths): that's its software graphics card catching up (thread `swsf-queue` in `top -H`), not the game. Draw a few frames a call, or use NODRAW. Delete an old gate.txt before a new gate, or you read the last result.
