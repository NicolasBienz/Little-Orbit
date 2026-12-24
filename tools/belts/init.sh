#!/bin/sh
# after "up.sh reload": the test lot, the mouse helpers, the ledger
cd "$(dirname "$0")/../.."
sh tools/items/r.sh size 1280,720 >/dev/null
for f in tools/items/cat.js tools/items/lot.js tools/belts/mouse.js tools/belts/base.js tools/belts/hand.js tools/belts/led.js; do sh tools/items/r.sh file $f | tail -c 300; done
