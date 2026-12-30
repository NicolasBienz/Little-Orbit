# Build mode by hand

A script plays the builder with the real mouse and checks what a player would notice: price, money back, undo, redo, storage, menus that overlap.

    DEV=0 python3 tools/test_build.py . /tmp/tp        # the game as players get it
    (cd /tmp/tp && python3 -m http.server 8766 &)
    sh tools/build/start.sh 8772                       # a browser on it, everything unlocked, an empty lot
    UP_PORT=8772 sh tools/items/r.sh size 1280,720     # in a smaller window the belt menu's names cover the lot: everything is BAD
    UP_PORT=8772 sh tools/items/r.sh eval "window.x_=0;window.WW=[];BMR();1"

- `python3 tools/build/bm.py 8772 id,id,... [looks]`: things. Place, undo, redo, select, turn, copy, every Customize button (at most `looks`), storage and back, sell, outside, destroy. A line a thing, `ok` or `BAD` with what was wrong.
- `python3 tools/build/walls.py 8772 [id,...]`: walls. A closed room, a door, a window, half and third sizes, a curve, another wall on the corner, destroying. Pictures in /tmp/s/w_*.jpg.
- `python3 tools/build/structure.py 8772 [part,...]`: floors doors windows fences lots levels roofs connect sky bridges paths copy blueprint hang roofwall pipes.
- `python3 tools/build/move.py 8772 id,id,...`: moves things by dragging them.
- `use.js`: right-clicks things like a player: `UDO('chair',{v:1})` (v 1 first person, 2 third, 3 raised view), `USEALL([ids],{v:1,sty:1})` with every style, `UBRK('phone',{v:1})` = Esc, jump, inventory, Tab... in the middle. '-' = nothing happened.
- `look.js`: sheets of roofs, tiles, floors, windows, paths to judge by eye (its header).
- `sheet.js`: `sh tools/items/pic.sh "LOTSHEET(['well','flag'])" out.jpg`, things as they stand on the lot.

One script a browser at a time. What `bm.py` calls BAD but is meant: "Nothing to customize" (crops, belts, prizes), a locked style ("does nothing"), what a splitter, merger or lift is set to isn't kept in the storage (looks only).
Belts, pipes and walkways are laid by dragging: tools/belts/all.sh.

## Doors, drawers and small things to do

After `use.js`: `r.sh file tools/build/open.js`, then `OPT(['cupboard','desk'],{v:1|2|3})` opens and shuts every style with the right button and checks that the shape is whole again; `pic.sh "OPS('cupboard',['plain'],[[1,3]])" a.jpg` = a picture with those fronts open.
`r.sh file tools/build/small.js`, then `ZPLAY(['campfire/*','xscreen/*'])` says what each style answers; `HIM([...])`, `ODD()`, `LMP()` are pictures. Run a line twice after a reload: the first time some models are still being made.
Rides at home: `ROFF()` on, off and the ride sold under him; `RSIDE([["bgcarou","swing",70,1.7]])` = him in his seat from the side (degrees, metres). `ZZOUT([["bgcarou",0,2.7],["statue","frog"]])` = the same on open ground, outside a lot (id, style, how far off he stands).

Pulling walls, lots and tiles: after `sh tools/belts/init.sh`, `r.sh file tools/build/pull.js` (every kind of pull, prints what stands where), then `pull2.js` (levels, undo, too little wood or stone, two storeys) and `roofroom.js` (how tall a thing may be under each roof).
- What a test may call BAD but isn't: things made of parts (tvwall, clockwork doors) when the page has no parts.
