#!/bin/sh
# worlds.sh out.jpg id id ... : fly to each world and take a picture there (medium graphics), then print page errors
O=$1;shift;cd /tmp/tests;./q.sh reload >/dev/null;for f in start vclock plock pt;do ./q.sh file $f.js >/dev/null;done;./q.sh size 640,360;./q.sh eval "profile.level=5;gfxSet('medium');1";i=0
for w in "$@";do i=$((i+1));./q.sh file fl.js >/dev/null;./q.sh eval "(()=>{renderer.render=()=>{};const r=launchTo('$w');for(let i=0;i<300&&!flight;i++)STEP(1,.05);for(let i=0;i<1200&&flight;i++)STEP(1,.05);for(let i=0;i<40;i++)STEP(1,.05);fp.tp=true;fp.pitch=-.05;renderer.render=__rr;STEP(3,.05);return here()+' '+(fp?fp.y.toFixed(1):'-');})()";./q.sh shot /tmp/w$i.jpg;./q.sh errs|cut -c1-700|head -4;done
python3 - $O $i <<'P'
import sys
from PIL import Image
n=int(sys.argv[2]);a=[Image.open('/tmp/w%d.jpg'%(i+1)).convert('RGB') for i in range(n)];w,h=a[0].size;c=3;im=Image.new('RGB',(w*c,h*((n+c-1)//c)))
for i,x in enumerate(a):im.paste(x,((i%c)*w,(i//c)*h))
im.save(sys.argv[1],quality=85)
P
