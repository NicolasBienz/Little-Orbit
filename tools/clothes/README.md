# Clothes, close up

Needs the test browser (tools/items/README.md): `sh tools/items/up.sh reload` builds and starts it.

- `sh tools/clothes/hot.sh [file.js ..]`: the clothes files into the running browser, no build (2 s). All `13zy-cl-*` when none is named. Prints `ok` or the error with its line.
- `sh tools/clothes/pic.sh out.jpg 'JS'`: a picture from one of
  - `SHEET('tee')` every style from 4 sides; `{only:['plain'], angs:[..], w,h,y,dist,wear:{other slots}}`
  - `POSES({top:['tee','plain'],bottom:['jeans','classic']})` 16 poses, `{poses:['run1','sit'], angs:[30,200], skin:'#f0c23a'}`
  - `WEAR([{wear:{..}, ang, pose, skin, y, x, dist, up}, ..], {cols,w,h,y,dist})` anything. y is the height looked at (feet 0, belt .45, neck .82, head 1.12), dist 1.0 close … 4.4 whole
- `sh tools/items/r.sh eval 'JSON.stringify(COUNT())'` corners, triangles, fabrics, ms · `'JSON.stringify(FIT({top:[..]}))'` hidden skin that sticks out of the cloth, pixels per pose (it's cut away, so it only matters where a lot of it comes together; look with `FIT(wear,{pic:'sit0'})`, pose + 0/90/180/270) · `sh tools/items/r.sh errs` page errors
- `sh tools/clothes/fp.sh out.jpg axe,raven,- '{gloves:["gloves","wool"]}'` what he sees with each tool in hand (first `tools/items/lot.js` and `fp.js` with r.sh file; 4 tools a call)
- `sh tools/clothes/home.sh out.jpg bathtub|shower|bed 14,40,90` the scenes at home in full clothes
- `sh tools/items/r.sh file tools/clothes/wdr.js`, open it (`custOpen();showChar();DRQ()`), then `python3 tools/clothes/wdr.py 1280,720 out.jpg` the whole wardrobe with the real mouse and keys (50 checks, about a minute); 800,500 and 2560,1080 too
- `sh tools/items/r.sh file tools/clothes/data.js` looks full of nonsense, saving, sending · `crowd.js` 24 people with and without · `css.sh` the stylesheet into the running browser
- `node tools/clothes/title.js PORT dir` the player's build (DEV=0 copy served on PORT): saved outfit, title, Customization by click, a new piece, Confirm
- `sh tools/items/r.sh file tools/clothes/wearall.js` then `eval 'CLOWEAR()'`: every garment in every style worn and drawn once, one line `ok` / `BAD [..]` (`more` = call it again). 78 styles 7 s. After a shader change this is the first thing to run
- `long.js` LONG(id,style) stray triangles and torn seams · `cost.js` COST(id,style) which tool of the kit costs how many corners
- `UP_PORT=.. python3 tools/clothes/entries.py` all ways into the wardrobe (button, furniture, Esc, Cancel)
- `citytime.js`: 24 dressed people on the city's street, frame time (after go.js, city.js, `GOTO('store')`: `CITYS(ncbP(-8,14,1.9),ncbP(-5.7,-7,1.2))`, `CITYT()`, picture `CITYP()`; nothing else running) · `node tools/clothes/opening.js PORT dir 14` the opening film of a new game, dressed
- `sh tools/items/r.sh file tools/clothes/tops.js`, then `r.sh eval "FITS('tops',0,7)"`, `CNTS('tops')`, `WHERE('shirt','white')` a whole kind of clothes at once: skin that sticks out, corners, what costs them
- `node tools/clothes/tops-player.js PORT dir` the player's build with a look saved before the tops: kept, a top by real clicks, Confirm, loaded again
- `sh tools/clothes/keep.sh dir id bottom,style posestyle` a garment's two contact sheets

Poses: stand walk1 walk2 run1 run2 sit crouch up star jump carry swim tread zen tuck fall. The ms are of this slow machine; a PC takes about a third.
- `ms.js`: building time: `MSALL()` all styles, `MS([[id,style],..])` by function of the kit, `SLICES()` whole against sliced (call while it says more; `{anew:1}`), `DIFF(id,style)`
