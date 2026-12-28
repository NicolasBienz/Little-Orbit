# Firearms: making and testing one

The format and the drawing kit: header of `src/js/13zx-guns-0kit.js`. Engine and tracks: header of `src/js/13zx-guns-1.js`. Finished examples: `src/js/13zx-guns-a1.js`.

    sh tools/items/up.sh reload
    sh tools/items/r.sh file tools/guns/look.js
    sh tools/items/r.sh file src/js/13zx-guns-b1.js                  # your file again after a change, no build needed (names at its top level: keep everything inside one { block })
    sh tools/items/pic.sh 'GMODEL("cowboy")' /tmp/m.jpg              # one gun, six views; {p:{slide:.03}} moves parts, {near:false} the far version, {c:[x,y,z],r:.08} where the two close views look
    sh tools/items/pic.sh 'GRACK("pistol")' /tmp/r.jpg               # all of a class
    sh tools/items/pic.sh 'HSHEET()' /tmp/h.jpg                      # the hands in every shape

## Film strips and play (strip.js, play.js; load both after look.js and tools/worlds/go.js, stand on a world: `r.sh eval 'GOTO("sparta")'`)

- `GFP(id,kind,{n,cols,w,h,rounds})` first person, `GTP(id,kind,{ang,size,cx,cy})` third person, on a plain background. kind: draw away fire (`shoot` = with the kick) last dry reload empty look idle idle2, for one-by-one loading rs ro re or `full`; poses: ready level aim walk run.
- `GSHOTS(id,{at:'enemy',near:9,every:6,n:12,tp:1,aim:1})` what you really see in the game while he shoots.
- `GDUMMY(id,{d:12,secs:6,aim:1,steady:1})` damage a second (reloading included), hits, spread, how far the view climbs. `GCOST(id)` milliseconds a frame.
- Look at every track in both views. Usual mistakes: the hand's direction (thumb, fingers) wrong so the arm goes over the gun; a part that appears before the hand holds it (start it 'off' for .07 s); the reload below the picture in first person (lift the gun: y +.09).
- Twirls: `spin` turns the gun about the guard, the hand stays with `HANDS.twirl`.

## Prices: how long a player needs (December)

- Goal: first pistol 15-25 minutes, middle guns 1-2 hours, best guns 4-6 hours; a round never costs more than the time it saves. Only `need`/`price`/`rank` in the GUN.add rows (d*: 13zx-guns-d7, -d8), `GUN.AMMO` in 13zx-guns-1 and the parts and bench minutes in 13zz9 make the prices.
- Measured with the War Zone's stand-in player from a fresh save: `python3 tools/worlds/sparta/play.py WEBPORT 205 out.txt tools/guns/nodraw.js tools/guns/earn.js` (no drawing: about 5 game minutes a real one), then `python3 tools/guns/times.py out.txt [table.json]`.
  He reached rank 5 at 25 min, 8 at 85, 9 at 114, 10 at 147 and had earned ₵17,700 / 33,300 / 81,500 / 165,700 / 296,900 and 73 / 140 / 195 / 252 / 294 iron after ½, 1, 1½, 2, 2½ hours. The end of the war (rank 10) pays about ₵100,000 at once.
- Assumed: a person needs 1.4 times his minutes; half of all credits go into guns. A gun's time = the sooner of bought and made.

| gun | rank | price before → now | iron before → now | time before → now |
|---|---|---|---|---|
| snub (first pistol) | 1 | 600 → 5,500 | 6 → 34 | at once → 0:22 |
| cowboy | 2 | 1,200 → 7,900 | 10 → 42 | at once → 0:24 |
| plumber | 1 | 2,400 → 12,000 | 16 → 64 | 0:06 → 0:38 |
| fiddler | 3 | 6,800 → 24,500 | 22 → 106 | 0:13 → 1:09 |
| harvester | 3 | 7,800 → 27,000 | 26 → 128 | 0:14 → 1:24 |
| raven | 4 | 12,500 → 37,500 | 26 → 140 | 0:21 → 1:28 |
| lmgpan | 5 | 18,000 → 49,000 | 26 → 162 | 0:36 → 1:55 |
| lmgbelt | 6 | 24,000 → 60,000 | 32 → 200 | 1:00 → 2:17 |
| lmgwater | 8 | 36,000 → 90,000 | 40 → 300 | 1:59 → 3:02 |
| rksteer | 9 | 42,000 → 165,000 | 36 → 330 | 2:40 → 3:58 |
| gc_huge | 9 | 60,000 → 175,000 | 60 → 380 | 2:40 → 4:06 |
| rkfour | 10 | 52,000 → 170,000 | 44 → 380 | 3:26 → 4:04 |
| lmgsix | 10 | 60,000 → 190,000 | 60 → 400 | 3:26 → 4:19 |

- Rounds: `AMMOS()` (ammo.js) = the time a round saves against the finger gun (free, always there), in credits of the gun's rank, against its price in the Armory. The last number must not be below 1; lowest: wasp 1.1, first 1.3, burp 1.4. Against a good sword up close a light gun saves nothing: guns are for the distance.
  A box now: light 110, shells 20, rifle 80, heavy 16, belt 150, rockets 6 (before 24, 12, 20, 6, 50, 2), same materials and price. What soldiers drop still goes by the old box (6th field of an AMMO row).
- Fired and found, three minutes of fighting (War Zone): warden 357 / 136, plumber 697 / 176, harvester 739 / 124, gc_pump 89 / 88, gc_dmr 280 / 120, gc_wood 76 / 112, lmgbelt 928 / 495, rktube 38 / 15.
- After a change of any price: `LOOPS()` (tools/economy/loops.js) must say [], `BOARDS()` (tools/worlds/boards.js) no fault.

Attachments (13zy-arms-3guns): after look.js and strip.js load attach.js: `ATSHEET("raven,mule".split(",").map(i=>[i,ATSETS(i)[0]]))` sheets, `ATVIEW("fp"|"tp",[[gun,[ids],kind]])` in his hands, `ATCHK([[gun,[ids]]])` what the hands do worse than on the bare gun, `ATALL()` every pair. `ATWEAR(gun,[ids])` puts them on without levels. Pictures: `python3 tools/guns/icons_at.py PORT --sheet /tmp/a.jpg --put`.
