# Working on the things you can build

A test browser that stays open, so a check takes seconds:

    NOBL=1 sh tools/setup.sh              once in a fresh workspace (without NOBL=1 also Blender)
    sh tools/items/up.sh                  build, check, start the page's server (:8765) and the test browser (:8771); wait for "ready" in /tmp/serve8771.log
    sh tools/items/up.sh reload           after a change in src/: build and load it (about a minute)
    sh tools/items/r.sh eval 'JS'         run something in the game (everything in src/js is in scope), get the answer
    sh tools/items/r.sh file x.js         the same from a file
    sh tools/items/r.sh errs              the page's errors (two 404 lines are normal)
    sh tools/items/r.sh shot out.jpg      the page as it is (menus, panels)

Nothing moves by itself there: `STEP(n, dt)` runs n frames.

    sh tools/items/r.sh file tools/items/lot.js     a 10 x 10 tile lot on New Home; then PUT('table',2.5,3.5,rot,{more keys}) … DONE()
    sh tools/items/r.sh file tools/items/sun.js     daylight on it (SUNK=-.6 first: night)
    python3 tools/items/shots.py /tmp/a.jpg '[[[5,8,1.6],[5,3,.6],50],[[3,4.5,1.2],[2.5,3.5,.4],40]]'      pictures from [tile, tile, metres up]
    sh tools/items/r.sh file tools/items/cat.js     then  sh tools/items/pic.sh 'CAT(0,24)' /tmp/c.jpg   contact sheets (also ONE(id, looks), TURN(id, look))

While you try out a shape you don't need to build: paste your code in a file, run it with `r.sh file`, look at it with ONE/TURN/shots.py, and put it in src/ when it's good.
SwiftShader (no graphics card) runs out of memory after a lot of pictures: `r.sh reload 1280,720` starts the browser afresh.

`RULES.md`: how the item sessions work. `save.sh "message"` commits and pushes your branch, `sync.sh` brings in the lead's newest work.

## Playing by hand

`r.sh hand '[["key","b"],["press","[data-cat=house]"],["belt",16],["drag",400,300,600,380],["step",5]]'` sends real mouse and key events with frames between them
(`hand()` in serve.py lists them all). `press` clicks a page element and says if something covers it; `step` runs the game, `belt` only the build menu (quick).
Panel at 1024x600, 1280x720 and 1920x1080: `panel-sizes.jpg`.
- `stone_hand.py aim|plain [secs] [tp]`: stone a minute with real mouse and keys, aiming at the cracks or not (UP_PORT; before it vclock.js, go.js, lot.js, tools/bolon/play/pl.js; page 1280 x 720).

Little by himself, close up, in about 3 seconds (own small renderer, quick on a busy machine too):

    sh tools/items/r.sh file tools/items/little.js
    python3 tools/items/ltl.py out.jpg "LTL([{lskin:'#f7c92b',leye:'white',pupil:'heart'},{lshoe:'#28272b'}],{w:1540,h:330,f:12.2,gap:.6})"

`y` is the height looked at (1.12 his head, .12 his shoes), `f` the field of view, `ang`/`up` the side. `fn:T=>LTLFX(T,[[from,to],...])` tries another piece of shader without a build.
- `minimap.js` (after tools/worlds/go.js): the small map alone, at its real size: `MMGO('nhome')`, `pic.sh 'MMPIC("corner")' out.png` ('big', 'inv'), `MMWALK(8,1.2,.12)` a strip while walking and turning, `MMCOST(80)` ms a frame.
