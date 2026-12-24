#!/bin/sh
# after a merge: goes to each planet in turn, says the errors it gave and how long a frame's script takes, and puts what he sees there side by side.  sh tools/lead/tour.sh PORT out.jpg id ...
P=$1; O=$2; shift 2; D=$(mktemp -d); cd "$(dirname "$0")/../.."; export UP_PORT=$P
sh tools/items/r.sh file tools/worlds/go.js >/dev/null
sh tools/items/r.sh eval 'window.__e=[];window.addEventListener("error",e=>__e.push(String(e.message)));if(!window.__ce){window.__ce=console.error;console.error=(...a)=>{__e.push(a.map(String).join(" ").slice(0,300));__ce(...a);};}1;' >/dev/null
i=10; for w in "$@"; do i=$((i+1))
  echo "== $w: $(timeout 80 sh tools/items/r.sh eval "(()=>{__e.length=0;const a=GOTO('$w');const r=renderer.render;renderer.render=()=>{};const t=performance.now();for(let k=0;k<60;k++)STEP(1,.033);const ms=(performance.now()-t)/60;renderer.render=r;return a+' · '+ms.toFixed(1)+' ms a frame without drawing · errors '+JSON.stringify([...new Set(__e)].slice(0,4));})()" | cut -c1-900)"
  timeout 60 sh tools/items/pic.sh "VME(75)" $D/$i-$w.jpg >/dev/null 2>&1; done
python3 - "$D" "$O" <<'P'
import sys,os
from PIL import Image,ImageDraw
D,O=sys.argv[1:];F=sorted(f for f in os.listdir(D) if f.endswith('.jpg'));I=[Image.open(os.path.join(D,f)).convert('RGB').resize((640,373)) for f in F];c=2;r=(len(I)+1)//2
o=Image.new('RGB',(640*c,373*max(1,r)));d=ImageDraw.Draw(o)
for k,(f,i) in enumerate(zip(F,I)):o.paste(i,(640*(k%c),373*(k//c)));d.text((640*(k%c)+8,373*(k//c)+6),f[3:-4],fill=(255,0,120))
o.save(O,quality=86);print(O,len(I))
P
rm -rf "$D"
