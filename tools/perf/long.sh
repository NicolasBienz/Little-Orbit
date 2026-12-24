#!/bin/sh
# long.sh port "world world ..." [least ms, 90] : flies there (a DEV=0 test page in Creative, see trip.sh) and takes every long frame apart, in flight and after landing: which calls it went to (no drawing, so only our own work)
cd "$(dirname "$0")/../.."; P=$1;export UP_PORT=$P;O=/tmp/op;mkdir -p $O;cp tools/lead/* $O/
python3 - <<'E'
s=open('/tmp/op/rfl2.js').read()
s=s.replace("if(d>min)big.push(","if(d>min)(window.SLOWF=window.SLOWF||[]).push([a,a+d,'flight '+n]);if(d>min)big.push(").replace("if(d>min)b2.push(","if(d>min)(window.SLOWF=window.SLOWF||[]).push([a,a+d,'landed '+after]);if(d>min)b2.push(")
s=s.replace("return'ok';})()","window.pmark=()=>{const a=RT();while(RT()-a<12);window.SLOWF=[];return a;};return'ok';})()")
open('/tmp/op/rfl3.js','w').write(s)
E
curl -s -m 110 -X POST --data '320,180' localhost:$P/reload;echo;sh $O/crgo.sh $P | tail -1;sh $O/fw.sh $P $O/crst.js;echo;sh tools/items/r.sh file $O/rfl3.js;echo
for w in $2;do echo "== $w";sh $O/ev.sh $P "RF1('$w')" 60
curl -s -m 118 -X POST --data "(()=>{const m=pmark();const r=RF2(60000,${3:-90});return JSON.stringify([m,SLOWF,r]);})()" localhost:$P/prof > /tmp/prof.txt;python3 tools/perf/long.py /tmp/prof.json /tmp/prof.txt;done
sh tools/items/r.sh errs | grep -v 404
