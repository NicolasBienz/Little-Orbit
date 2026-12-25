#!/bin/sh
# check.sh SAVE.json   opens an old save (from old.sh) in the build the test browser serves (sh tools/items/up.sh first; UP_PORT), presses Play and compares everything. WORLDS="nhome home ..." which planets, CREATIVE=1 the creative game in it
S=$(realpath "$1"); cd "$(dirname "$0")/../.."; P=${UP_PORT:-8771}; R="sh tools/items/r.sh"
printf %s "$S" | curl -s -m 280 -X POST --data-binary @- localhost:$P/restore; echo
python3 - "$S" "$P" <<'X'
import sys,json,urllib.request
d=open(sys.argv[1]).read();r=urllib.request.Request('http://localhost:%s/page'%sys.argv[2],data=('window.__old=JSON.parse('+json.dumps(d)+');1').encode());print(urllib.request.urlopen(r,timeout=100).read().decode())
X
$R file tools/worlds/go.js >/dev/null; $R file tools/saves/check.js; $R eval "SVPLAY(${CREATIVE:-0})"; $R eval 'SVPROF()'
for w in ${WORLDS:-nhome home mining store noir pip}; do $R eval "SVONE('$w')"; $R eval 'SVFIT()'; done; $R errs
