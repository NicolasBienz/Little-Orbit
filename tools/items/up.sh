#!/bin/sh
# up.sh          build, check the code, make the test copy, start the page's server and the test browser if they aren't running
# up.sh reload   ... and load the new build in the test browser (about a minute; ends with "ready NNs")
cd "$(dirname "$0")/../.." || exit 1
D=${UP_DIR:-/tmp/t};W=${UP_WEB:-8765};P=${UP_PORT:-8771}
python3 build.py | tail -1 && cp game.js /tmp/chk$P.mjs && node --check /tmp/chk$P.mjs && python3 tools/test_build.py . $D || { echo BUILD FAILED; exit 1; }
curl -s -m 3 -o /dev/null localhost:$W/ || (cd $D && setsid nohup python3 -m http.server $W >/dev/null 2>&1 &)
if ! curl -s -m 3 -o /dev/null -X POST localhost:$P/errs; then (cd tools/items && setsid nohup python3 serve.py $W $P >/tmp/serve$P.log 2>&1 &); echo "BUILT, the test browser is starting (see /tmp/serve$P.log for ready)"; exit 0; fi
[ "$1" = reload ] && curl -s -m 280 -X POST --data '1280,720' localhost:$P/reload && echo
echo BUILT
