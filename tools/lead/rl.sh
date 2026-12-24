#!/bin/sh
# rl.sh port : reload that browser on Bolon with all helpers
curl -s -m 100 -X POST --data '1280,720' localhost:$1/reload; echo; cd /home/user/Little-Orbit; UP_PORT=$1 timeout 50 sh tools/restaurant/init.sh 2>&1 | tail -1; echo
for f in day stk; do sh /tmp/op/fw.sh $1 /tmp/op/$f.js; done
