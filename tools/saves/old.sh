#!/bin/sh
# PICS=folder also takes pictures there (pics.sh)
# old.sh COMMIT OUT.json   an old version of the game, built up by script (make.js) in a browser of its own, and what it then has in the browser's storage: a real old save
#   FROM=save.json = nothing is built: that save is opened, played and saved again by COMMIT, with DO="old:tools/x.js y.js" run in between (old: = that version's own file).  CREATIVE=1 in creative mode (from a5f76af on).  ORDER="mining store ..." the other planets to land on. Ports 8795 (page) and 8796 (browser); the old version is unpacked into $OLDDIR (default /tmp/oldgames)
set -e; C=$1; OUT=$(realpath -m "$2"); cd "$(dirname "$0")/../.."; ROOT=$PWD; D=${OLDDIR:-/tmp/oldgames}/$C; export UP_PORT=8796
[ -f "$D/game.js" ] || { mkdir -p "$D"; git archive "$C" | tar x -C "$D"; }
(cd "$D" && DEV=0 python3 tools/test_build.py . "$D/web" >/dev/null)
(cd "$D/web" && exec python3 -m http.server 8795 >/dev/null 2>&1) & W=$!
(cd tools/items && exec python3 serve.py 8795 8796 >/tmp/serve8796.log 2>&1) & B=$!
trap 'kill $W $B 2>/dev/null' EXIT
for i in $(seq 60); do grep -qi ready /tmp/serve8796.log 2>/dev/null && break; sleep 3; done; cat /tmp/serve8796.log
R="sh tools/items/r.sh"
$R file tools/worlds/go.js >/dev/null; $R file tools/saves/make.js
if [ -n "$FROM" ]; then printf %s "$(realpath "$OLDPWD/$FROM" 2>/dev/null || realpath "$FROM")" | curl -s -m 280 -X POST --data-binary @- localhost:8796/restore; echo; $R file tools/worlds/go.js >/dev/null; $R file tools/saves/check.js; $R eval "SVPLAY(${CREATIVE:-0})"; for f in $DO; do case $f in old:*) f=$D/${f#old:};; esac; echo "== $f"; $R file "$f" | cut -c1-400; done; $R eval 'commit();saveProfile();1'; $R dump "$OUT"; exit 0; fi
[ -n "$CREATIVE" ] && $R eval 'modeSwitch(true);"creative "+CREATIVE'
for f in 'MKW0()' 'MKHOME()' 'MKPROF()'; do echo "== $f"; $R eval "$f"; done
for w in ${ORDER:-pip mining noir store sparta maze atlantis magic bolon mecharis}; do echo "== $w"; $R eval "MKTOUR(['$w'])" | cut -c1-300; done
echo "== save"; $R eval 'MKSAVE()'; $R dump "$OUT"; $R errs
[ -n "$PICS" ] && sh tools/saves/pics.sh "$PICS"
exit 0
