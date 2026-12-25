#!/bin/sh
# half-store.sh SAVE.json COMMIT   the Builder's district with commissions half done, made by COMMIT out of SAVE.json (half-store.js), then opened in the build of the test browser (UP_PORT)
S=$(realpath "$1"); cd "$(dirname "$0")/../.."; P=${UP_PORT:-8771}; R="sh tools/items/r.sh"; O=/tmp/halfstore.json
UP_PORT= FROM=$S DO="old:tools/worlds/store/sim.js old:tools/worlds/store/coms.js tools/saves/half-store.js" sh tools/saves/old.sh "$2" $O > /tmp/halfstore.log 2>&1; grep '^{"p"' /tmp/halfstore.log > /tmp/halfstore.see || { cat /tmp/halfstore.log; exit 1; }
export UP_PORT=$P; echo "before $(cat /tmp/halfstore.see)"; printf %s $O | curl -s -m 280 -X POST --data-binary @- localhost:$P/restore; echo; for f in tools/worlds/go.js tools/saves/check.js; do $R file $f >/dev/null; done; $R eval "SVPLAY()"; $R eval "GOTO('store')"; for f in tools/worlds/store/sim.js tools/worlds/store/coms.js; do $R file $f >/dev/null; done; $R file tools/saves/half-store-check.js; $R errs
