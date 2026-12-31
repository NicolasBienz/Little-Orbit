# Power lines (13zx-pline-*)

Test browser as in `tools/items/README.md` (`R=tools/items/r.sh`); first `$R file tools/items/lot.js`, `$R file tools/items/sun.js`.

- `rules.js`: who shares energy with whom, things that move or go, a lot laid over poles, undo, the present for old planets: a line each, ok or FAIL.
- `lines.js`: a lot, a windmill `window.PLD` metres away, one line of style `window.PLS` (m w c u t). Then `walls.js` (after `tools/restaurant/lot/house.js`): every style to and from a house from five sides; `cost.js`: draws and ms of 60 poles; `foot.js`: sign, right click and solidity on foot.
- `size.js`: a planet of `window.SIZE` metres with `window.WATER` lakes, all styles over 9 to 150 m.
- `hand.py [out.jpg]`: laying with a corner, choosing, dragging, deleting, undo, restyling, with the real mouse. `newcomer.py FOLDER`: windmill, fridge, line, in the build players get (`DEV=0`).
- `old.js`: after `tools/saves/check.sh`: free lines and dark lots of an old save.
- Pictures: `sheet.sh out.jpg` all five styles (`PLD=26 V='[[[eye x,y,up],[at x,y,up],fov]]' W=560 ST="m w"`), `view.py` one view, `at.js` measures from the first pole. Build view: `up.js` (`HXY(x,y,up)` = where on the page).
- The test server switches `miniContent` off: for the copy seen from space call `PLINE.far(state,face,false,{g})`.
