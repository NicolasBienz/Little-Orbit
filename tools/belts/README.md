# Trying the belts in the test browser

Start the browser (tools/items/README.md), then load, in this order (each once after a reload):

    sh tools/items/r.sh size 1280,720
    for f in tools/items/cat.js tools/items/lot.js tools/belts/mouse.js tools/belts/base.js tools/belts/hand.js; do sh tools/items/r.sh file $f; done

You are then in build mode over the test lot 'tst' (10x10 tiles, 30x30 small squares; x, y below are small squares, h metres up).

- `TAKE_('fbelt')` takes a thing from the build menu, `CK_(x,y,h)` a real mouse click there, `MV` moves the mouse, `WH_(x,y,-100)` Shift + wheel (height), `KEY_('Enter')`, `RC_` right click, `HINT()` the line of help.
- `BELTS()` what stands on the lot, `NODES_()` what meets what (lane ends -> next), `RUN_(300)` runs 300 steps of .05 s without drawing: credits and materials that came in, and what lies on each belt.
- `CLR_()` empties the lot. `PUT(type,gx,gy,rot,{...})` + `DONE()` (tools/items/lot.js) put things down without the mouse: a run is `PUT('fbelt',x,y,0,{path:{m:'r',P:[[0,0,0],[4,0,0]]}})`.
- `GP(w,h)` (gp.js) a picture of the game: `sh tools/items/r.sh eval "GP()" > a.txt; sh tools/belts/b64.sh a.txt a.jpg`.

t1 laying with clicks · t2, t3 heights, corners, Enter, Esc, Backspace, joins · t4 machines, drop from above, storage · t5 drawn backwards, side merge, lift · t6 two-way splitter, deleting · t7 moving · t8 pieces from old saves ·
t10, t11 upper storeys · t12 a loop, a merger with priority, a counter, a smart splitter.

Tried by hand and right: laying, extending, corners, round/straight/curved, slopes, joining from any side, dropping into loaders, splitters, mergers, lifts, undo while laying, moving, upper storeys, old pieces.
Not tried yet: see the list in the message that came with this, or `git log`.
