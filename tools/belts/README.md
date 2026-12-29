# Trying the belts in the test browser

Start the browser (tools/items/README.md), then load, in this order (each once after a reload):

    sh tools/items/r.sh size 1280,720
    for f in tools/items/cat.js tools/items/lot.js tools/belts/mouse.js tools/belts/base.js tools/belts/hand.js; do sh tools/items/r.sh file $f; done

You are then in build mode over the test lot 'tst' (10x10 tiles, 30x30 small squares; x, y below are small squares, h metres up).

- `TAKE_('fbelt')` takes a thing from the build menu, `CK_(x,y,h)` a real mouse click there, `MV` moves the mouse, `WH_(x,y,-100)` the wheel (height; with Shift before the belt is started), `KEY_('Enter')`, `RC_` right click, `HINT()` the line of help.
- `BELTS()` what stands on the lot, `NODES_()` what meets what (lane ends -> next), `RUN_(300)` runs 300 steps of .05 s without drawing: credits and materials that came in, and what lies on each belt.
- `CLR_()` empties the lot. `PUT(type,gx,gy,rot,{...})` + `DONE()` (tools/items/lot.js) put things down without the mouse: a run is `PUT('fbelt',x,y,0,{path:{m:'r',P:[[0,0,0],[4,0,0]]}})`.
- `GP(w,h)` (gp.js) a picture of the game: `sh tools/items/r.sh eval "GP()" > a.txt; sh tools/belts/b64.sh a.txt a.jpg`.

The tests: `sh tools/belts/all.sh` runs every one (about two minutes) and prints "n right, n wrong" a line. By mouse, on the bare picture (a click on a menu is an error), in `TEST_` (hand.js): t1 laying · t2 styles, heights · t3 taking back, undo · t4 machines, backwards · t5 joins, a lift · t6 menus, deleting · t7 moving · t8 pieces from old saves ·
t10 upper storeys · t12 a loop, a merger with priority, a counter, a smart splitter.

Newer, each prints "n right, n wrong" (`sh tools/belts/init.sh` first loads everything above and the ledger, led.js, which counts every credit and material):
t13 undo, redo and money (needs fuzz.js) · t14 hubs, filters, priority, counter · t15 fabricator and combiner chains, speeds, blocked lines, loops · t16 leaving, saving, two worlds · t17 walls, doors, raised ground, storeys, copy, blueprints, shifting a lot ·
t18 walking on them, being carried, what blocks you · t19 the walkway · t20 nothing jumps at a join (scene.js first) · t21 the "too steep" hint tells the truth.
- `fuzz.js`: `FUZZ_(seed,rounds)` builds, deletes, moves, sells, undoes and saves at random; whatever went in must be there or paid once.
- `big.js` (makes the lot 20 x 20: reload before the other tests): a factory of 180 runs and 40 machines, `TIMES_()` what it costs · `scene.js` something of everything · `goods.js` every good on a belt · `walk.js` walkways · `lay.js` `LAY_(0..3)` the panels.
- `shots.sh out.jpg 'eye;target;fov|...'` pictures, `strip.sh out.jpg 'eye;target;fov' 6 .2` a film strip; the ones in `pics/` are a slope, a curve, a merger and a lift.
- `sounds.py` makes sounds/belt-run.mp3.

`sh tools/belts/reload.sh` (t22, about two minutes): a big running factory, the page really loaded again, Play pressed; every material and every credit accounted for. t23: the browser dies at any moment, what's in the store adds up.
t24: you among the belts, with the keys (across, over, up slopes, on the hoverboard, on a chair, up to a lift). t25: what a first-timer runs into.
`sh tools/belts/do.sh out.jpg '[["click",x,y],...]'`: play it with the real mouse; says what the screen says and takes a picture (the build menu's own loop is run on by tray.js).
You can't ride the lift: its shaft is .54 m wide and the way out at the top .4 m high, under the head. Wider would move the pieces in every save.

Since 25 December: t28 any angle, arrows, pulling, handles, turning the end, faster belts over slower ones, the big machines' openings. Tests from before use `BT.m='r'` (TEST_ sets it), new ones `BT.m='a'`.
`sh tools/belts/reload-big.sh` (half a minute): the seven big machines at work, the page loaded again, `RAWS_()` = raw pieces in everything there is must be the same.
Machines' openings at rot 0: in at the side towards -y, out towards +y; a thing centred on small square n: `PUT('bfab',n/3+.1667,...)`; Loader and Sell box are one small square.

t32: splitters into bends and slanted belts. `sh tools/belts/session.sh` (after init.sh, a minute): t33, a long session by mouse, reloaded, ridden on. `goals3.js` / `goals4.js`: the Automator's goals followed on paper to the last / by mouse to a chip.
`first-plate.js`: `PLATE_({drills:1})` minutes to the first metal plate, `LIFE_({order:'plan'})` the first hour of an Automator who stays at home (players' copy).
