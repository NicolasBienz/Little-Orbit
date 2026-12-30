#!/bin/sh
# build, reload the same page with its save, helpers back, Play
R=tools/items/r.sh
[ -z "$NOB" ] && { sh tools/lead/after.sh 2>&1 | grep -E "syntax|declared"; DEV=0 python3 tools/test_build.py . /tmp/t || exit 1; }
sh $R again ''; for f in tools/headless/vclock.js tools/newcomer/nd.js tools/headless/pt.js tools/newcomer/help.js;do sh $R file $f;done
sh $R size 1280,720
tools/newcomer/p.sh re '[["step",10],["press","#tiPlay"],["step",60]]'
