#!/bin/sh
# init.sh: the test browser (tools/items/up.sh) goes to Bolon and gets the helpers of tools/restaurant (rh.js)
cd "$(dirname "$0")/../.." || exit 1
for f in tools/headless/start.js tools/headless/vclock.js tools/headless/plock.js tools/restaurant/pt.js tools/headless/bol0.js tools/headless/ptime.js tools/restaurant/rh.js tools/restaurant/film.js tools/restaurant/shift.js; do printf '%s: ' "${f##*/}"; sh tools/items/r.sh file $f | tail -c 150; done
printf "warm: "; sh tools/items/r.sh eval "(()=>{const R=renderer.render;renderer.render=()=>{};let n=0;while((BOL.warm||n<20)&&n<900){STEP(1,.05);n++;}renderer.render=R;return n+\" steps, the first morning is over\"})()"
