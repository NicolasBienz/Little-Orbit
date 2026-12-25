#!/bin/sh
# back.sh port out_folder "world ..." : real flights there, on to the next, then to all of them once more: do they look the same when they come back from having been put away (13pb)?
# The same two views each time -> out/<world>1.jpg (first visit) above <world>2.jpg, side by side in out/<world>.jpg. A DEV=0 build must be on that port
cd "$(dirname "$0")/../.."; P=$1;O=$2;export UP_PORT=$P;mkdir -p $O /tmp/op;cp tools/lead/* /tmp/op/;R="sh tools/items/r.sh"
curl -s -m 110 -X POST --data '320,180' localhost:$P/reload;echo;sh /tmp/op/crgo.sh $P | tail -1;sh /tmp/op/fw.sh $P /tmp/op/crst.js;$R file tools/perf/pics.js;$R file tools/worlds/go.js;sh /tmp/op/fw.sh $P /tmp/op/rfl2.js;echo
fly(){ $R eval "STW.off=0;1" >/dev/null;sh /tmp/op/ev.sh $P "RF1('$1')" 60 >/dev/null;for k in 1 2 3 4 5 6 7 8 9 10 11 12;do r=$(sh /tmp/op/ev.sh $P 'RF2(2500,100)' 100);echo "$r"|tail -1;echo "$r"|grep -q "flying false"&&break;done;
 # the landing goes on until all is there; unzipping needs moments in which no frame runs
 for k in $(seq 60);do r=$($R eval '((r)=>{renderer.render=()=>{};try{STEP(4,.05);}finally{renderer.render=r;}})(renderer.render);LND.on+" "+LND.ph+" "+Object.keys(STW.W)+" "+LND.t.toFixed(1)');case $r in *false*)break;;esac;sleep .2;done;echo "landed: $r after $k looks";$R eval 'typeof CIN!=="undefined"&&CIN.on&&cinSkip();((r)=>{renderer.render=()=>{};try{STEP(60,.05);}finally{renderer.render=r;}})(renderer.render);1' >/dev/null;}
v(){ case $1 in bolon) echo "bolP('food',0,0) bolP('plaza',0,0)";;magic) echo "magP('villa',0,0) magP('vela',0,30)";;atlantis) echo "atlDir(0,0) atlDir(60,40)";;mecharis) echo "MP_(0) MP_(1)";;*) echo "MP_(0) MP_(1)";;esac;}
shots(){ if [ $1 = atlantis ];then i=0;for c in "0,-60,14|0,0,6" "40,30,12|0,0,8";do i=$((i+1));for q in 1 2;do sh tools/items/pic.sh "(()=>{const v=(u,q,h)=>{const d=atlDir(u,q);return d.multiplyScalar(R-atlDepth(d)+h);};return VW(atlDir(0,0),v(${c%|*}),v(${c#*|}),70);})()" $O/$1$2_$i.jpg;done;done;return;fi
 i=0;for d in $(v $1);do i=$((i+1));for q in 1 2;do sh tools/items/pic.sh "((A,o)=>{const D=$d;return VW(D,[2,18,5],[0,0,3],70);})()" $O/$1$2_$i.jpg;done;done;}
$R eval 'window.MP_=n=>{const d=(state.landing?new V3(...(state.landing.isVector3?state.landing.toArray():state.landing)):new V3(0,1,0)).normalize();if(!n)return d;const a=new V3(0,0,1).cross(d).normalize();return d.applyAxisAngle(a,.35);};1' >/dev/null
for w in $3;do echo "== $w";fly $w;shots $w 1;done;fly pip;for i in 1 2 3 4;do $R eval '((r)=>{renderer.render=()=>{};try{STEP(60,.05);}finally{renderer.render=r;}})(renderer.render);1'>/dev/null;sleep 3;done;$R eval '"put away: "+Object.entries(STW.W).map(([k,S])=>k+" "+S.A.filter(e=>e.z).length+"/"+S.A.length).join(", ")+" | "+PICW()';echo
for w in $3;do echo "== $w again";fly $w;$R eval '"still away: "+Object.keys(STW.W)';echo;shots $w 2;python3 - $O $w <<'P'
import sys
from PIL import Image
o,w=sys.argv[1:];I=[[Image.open(f'{o}/{w}{v}_{i}.jpg') for i in(1,2)] for v in(1,2)];W,H=I[0][0].size;m=Image.new('RGB',(W*2,H*2))
for y in(0,1):
    for x in(0,1):m.paste(I[y][x].resize((W,H)),(x*W,y*H))
m.save(f'{o}/{w}.jpg',quality=88)
P
done;$R errs | grep -v 404
