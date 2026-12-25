#!/bin/sh
# after.sh PORT ["world world ..."] : flies there (a DEV=0 test page in Creative, best made with LATE=1) and plays on 5 s after the O2 view ends (AF in after.js): long frames before and after the door opens, models asked for late, things with nothing to see (the 22 ctower are drawn by the skyline)
cd "$(dirname "$0")/../.."; mkdir -p /tmp/op; cp tools/lead/* /tmp/op/
P=$1
curl -s -m 100 -X POST --data '320,180' localhost:$P/reload;echo
export UP_PORT=$P
sh /tmp/op/crgo.sh $P | tail -1; sh /tmp/op/fw.sh $P /tmp/op/crst.js; sh tools/items/r.sh file /tmp/op/rfl2.js; sh tools/items/r.sh file tools/perf/after.js
for w in ${2:-store sparta noir home};do
 sh /tmp/op/ev.sh $P "RF1('$w')" 60
 for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20;do
  r=$(sh /tmp/op/ev.sh $P "__t.evalT('(()=>{const r=renderer.render;renderer.render=()=>{};try{for(let i=0;i<16&&flight;i++)STEP(1,.0333);}finally{renderer.render=r;}return flight?1:0;})()')" 60)
  [ "$r" = 0 ] && break; done
 sh /tmp/op/ev.sh $P "AF()" 110; done
sh tools/items/r.sh errs | grep -v 404
echo DONE
