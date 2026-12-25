#!/bin/sh
# start.sh PORT [WEB]    a player's copy (DEV=0 build served on WEB, 8766) in a test browser on PORT, made ready for bm.py: everything unlocked, credits, an empty 10 x 10 lot, summer
cd "$(dirname "$0")/../.." || exit 1; W=${2:-8766}; export UP_PORT=$1
curl -s -m 3 -o /dev/null -X POST localhost:$1/errs || { (cd tools/items && setsid nohup python3 serve.py $W $1 >/tmp/serve$1.log 2>&1 &); sleep 2; until curl -s -m 3 -o /dev/null -X POST localhost:$1/errs; do sleep 2; done; }
curl -s -m 280 -X POST --data '1280,720' localhost:$1/reload; echo
for f in tools/worlds/go.js tools/items/lot.js tools/items/sun.js tools/lead/fast.js tools/build/bm.js; do sh tools/items/r.sh file $f >/dev/null; done; sh tools/items/r.sh eval "seasonDev('summer');BMU()"
