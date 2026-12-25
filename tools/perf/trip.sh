#!/bin/sh
# trip.sh port "world world ..." : flies from one to the next (Creative; the test pages must be a DEV=0 build) and prints after each landing the memory, what's on the graphics card and which shapes are still alive, by the world they were made on; ARR=1 in front: also the big lists of numbers that aren't shapes, and who made them (not with a LATE=1 page: arrays.js keeps models from being read)
cd "$(dirname "$0")/../.."; P=$1;export UP_PORT=$P;O=/tmp/op;mkdir -p $O;cp tools/lead/* $O/
curl -s -m 110 -X POST --data '320,180' localhost:$P/reload;echo;sh $O/crgo.sh $P | tail -1;sh $O/fw.sh $P $O/crst.js;echo
sh tools/items/r.sh file tools/perf/trip.js;[ -n "$ARR" ]&&sh tools/items/r.sh file tools/perf/arrays.js;sh tools/items/r.sh file tools/perf/pics.js;sh $O/fw.sh $P $O/rfl2.js;echo
m(){ sh tools/items/r.sh eval 'TRIPD()' >/dev/null;for i in 1 2 3 4 5 6;do sh tools/items/r.sh eval '(()=>{const r=renderer.render;renderer.render=()=>{};try{STEP(35,.05)}finally{renderer.render=r}})()' >/dev/null;sleep 1;done;curl -s -m 100 -X POST localhost:$P/heap;echo;sh tools/items/r.sh eval 'TRIPT()';echo;sh tools/items/r.sh eval 'TRIPL(0)';echo;sh tools/items/r.sh eval 'window.PICW?"pictures: "+PICW():""';echo; }
echo "== at home";m
for w in $2;do echo "== $w";sh tools/items/r.sh eval "TRIPW('$w')" >/dev/null;sh $O/ev.sh $P "RF1('$w')" 60;for k in 1 2 3;do r=$(sh $O/ev.sh $P 'RF2(60000,100)' 100);echo "$r"|cut -c1-300;echo "$r"|grep -q "flying false"&&break;done;m;done
[ -n "$ARR" ]&&{ echo '== lists of numbers no shape uses';sh tools/items/r.sh eval 'ARRS(45,1)';echo;echo '== pictures on the card';sh tools/items/r.sh eval 'PICS(70)';echo; }
sh tools/items/r.sh errs | grep -v 404
