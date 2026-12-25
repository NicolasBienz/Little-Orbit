# The build menu's House tab, checked with the real mouse

First a copy as players get it, or the money can't be checked: `DEV=0 sh tools/items/up.sh reload` (test browser on `UP_PORT`, 8771 if not given). Then `sh tools/items/buildcheck/bm0.sh`: an empty lot with floor and wall, every world visited, build mode open. Pictures go to /tmp/bm.

- `bm1.py ROOM [id,id]`: the whole round for every item of a section (bedroom, kitchen, more, farm...): choose, place, select, turn with the right button, copy, Customize row by row, storage and back, sell, undo and redo, outside; the money must be right each time.
- `bm2.py up ROOM...` upstairs, `bm2.py table ROOM...` standing on a table (moved and stored with it). Wall things upstairs need the view with walls up: `setView('up')`.
- `bm3.py ROOM... | x:id,id`: walks up and right-clicks each thing once; says what it did and whether one gets out again. `window.AIMD=-.25` aims lower (animals, sofas).
- `bm4.py`: water plants on a lake, the rocket parking lot.
- `bm5.py ROOM[:id,id]...`: moves everything by dragging.

Traps: drawing is off between pictures (`BMS.draw`), so a picture taken by hand shows an old view until you switch it on. Anything planted long ago pays for all that time at once. A wild tree needs `placed:1` in its record, as placing gives it.
