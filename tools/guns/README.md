# Firearms: making and testing one

The format and the drawing kit: header of `src/js/13zx-guns-0kit.js`. Engine and tracks: header of `src/js/13zx-guns-1.js`. Finished examples: `src/js/13zx-guns-a1.js`.

    sh tools/items/up.sh reload
    sh tools/items/r.sh file tools/guns/look.js
    sh tools/items/r.sh file src/js/13zx-guns-b1.js                  # your file again after a change, no build needed (names at its top level: keep everything inside one { block })
    sh tools/items/pic.sh 'GMODEL("cowboy")' /tmp/m.jpg              # one gun, six views; {p:{slide:.03}} moves parts, {near:false} the far version, {c:[x,y,z],r:.08} where the two close views look
    sh tools/items/pic.sh 'GRACK("pistol")' /tmp/r.jpg               # all of a class
    sh tools/items/pic.sh 'HSHEET()' /tmp/h.jpg                      # the hands in every shape
