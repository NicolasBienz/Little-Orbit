#!/bin/sh
# pics.sh FOLDER   the same views of an old world, in whichever game the browser on UP_PORT runs: every lot from outside, from above, from inside. Run it in the old version and in the new one, then side.py puts them next to each other
cd "$(dirname "$0")/../.."; mkdir -p "$1"; R="sh tools/items/r.sh"
$R file tools/worlds/go.js >/dev/null; $R file tools/saves/check.js >/dev/null; $R eval "GOTO('nhome')" >/dev/null
for l in ${LOTS:-$($R eval "Object.keys(state.lots).join(' ')")}; do for m in ${MODES:-out top in}; do sh tools/items/pic.sh "SVPIC('$l','$m')" "$1/${l}_$m.jpg" >/dev/null; done; done; ls "$1" | wc -l
