#!/bin/sh
# PICS=folder also takes pictures there (pics.sh)
# old.sh COMMIT OUT.json   an old version of the game, built up by script (make.js) in a browser of its own, and what it then has in the browser's storage: a real old save
#   FROM=save.json = nothing is built: that save is opened, played and saved again by COMMIT, with DO="old:tools/x.js y.js" run in between (old: = that version's own file).  CREATIVE=1 in creative mode (from a5f76af on).  ORDER="mining store ..." the other planets to land on. Ports WEB=8795 (page) and PORT=8796 (browser), others when they're taken; the old version is unpacked into $OLDDIR (default /tmp/oldgames)
set -e; C=$1; OUT=$(realpath -m "$2"); cd "$(dirname "$0")/../.."; ROOT=$PWD; D=${OLDDIR:-/tmp/oldgames}/$C; W0=${WEB:-8795}; export UP_PORT=${PORT:-8796}; LG=/tmp/serve$UP_PORT.log
for p in $W0 $UP_PORT; do if curl -s -o /dev/null -m 3 localhost:$p/; then echo "port $p is taken: WEB=.. PORT=.. sh tools/saves/old.sh ..."; exit 1; fi; done
[ -f "$D/game.js" ] || { mkdir -p "$D"; git archive "$C" | tar x -C "$D"; }
(cd "$D" && DEV=0 python3 tools/test_build.py . "$D/web" >/dev/null)
(cd "$D/web" && exec python3 -m http.server $W0 >/dev/null 2>&1) & W=$!
(cd tools/items && exec python3 serve.py $W0 $UP_PORT >$LG 2>&1) & B=$!
trap 'kill $W $B 2>/dev/null' EXIT
for i in $(seq 60); do grep -qi ready $LG 2>/dev/null && break; sleep 3; done; cat $LG
R="sh tools/items/r.sh"
$R file tools/worlds/go.js >/dev/null; $R file tools/saves/make.js
if [ -n "$FROM" ]; then printf %s "$(realpath "$OLDPWD/$FROM" 2>/dev/null || realpath "$FROM")" | curl -s -m 280 -X POST --data-binary @- localhost:$UP_PORT/restore; echo; $R file tools/worlds/go.js >/dev/null; $R file tools/saves/check.js; $R eval "SVPLAY(${CREATIVE:-0})"; for f in $DO; do case $f in old:*) f=$D/${f#old:};; esac; echo "== $f"; $R file "$f" | cut -c1-400; done; $R eval 'commit();saveProfile();1'; $R dump "$OUT"; exit 0; fi
[ -n "$CREATIVE" ] && $R eval 'modeSwitch(true);"creative "+CREATIVE'
for f in 'MKW0()' 'MKHOME()' 'MKPROF()'; do echo "== $f"; $R eval "$f"; done
for w in ${ORDER:-pip mining noir store sparta maze atlantis magic bolon mecharis}; do echo "== $w"; $R eval "MKTOUR(['$w'])" | cut -c1-300; done
echo "== save"; $R eval 'MKSAVE()'; $R dump "$OUT"; $R errs
[ -n "$PICS" ] && sh tools/saves/pics.sh "$PICS"
exit 0
