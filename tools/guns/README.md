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
