#!/bin/sh
# look.sh <weapon> <folder> [kinds]   film strips of all its strokes, one picture each (after r.sh file tools/weapons/strip.js)
cd "$(dirname "$0")/../.." || exit 1
K=${3:-$(sh tools/items/r.sh eval "WALLK('$1').join(' ')" | tr -d '"')}
for k in $K; do sh tools/items/pic.sh "WSTRIP('$1','$k',{cols:9,w:230,h:230,ang:[-40,-100]})" "$2/$1-$k.jpg"; done; echo $K
