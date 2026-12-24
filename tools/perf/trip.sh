#!/bin/sh
# trip.sh port "world world ..." : flies from one to the next (Creative; the test pages must be a DEV=0 build) and prints after each landing the memory, what's on the graphics card and which shapes are still alive, by the world they were made on
cd "$(dirname "$0")/../.."; P=$1;export UP_PORT=$P;O=/tmp/op;mkdir -p $O;cp tools/lead/* $O/
curl -s -m 110 -X POST --data '320,180' localhost:$P/reload;echo;sh $O/crgo.sh $P | tail -1;sh $O/fw.sh $P $O/crst.js;echo
sh tools/items/r.sh file tools/perf/trip.js;sh $O/fw.sh $P $O/rfl2.js;echo
m(){ sh tools/items/r.sh eval 'TRIPD()' >/dev/null;curl -s -m 100 -X POST localhost:$P/heap;echo;sh tools/items/r.sh eval 'TRIPT()';echo;sh tools/items/r.sh eval 'TRIPL(0)';echo; }
echo "== at home";m
for w in $2;do echo "== $w";sh tools/items/r.sh eval "TRIPW('$w')" >/dev/null;sh $O/ev.sh $P "RF1('$w')" 60;for k in 1 2 3;do r=$(sh $O/ev.sh $P 'RF2(60000,100)' 100);echo "$r"|cut -c1-300;echo "$r"|grep -q "flying false"&&break;done;m;done
sh tools/items/r.sh errs | grep -v 404
