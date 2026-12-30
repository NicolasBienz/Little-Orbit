#!/bin/sh
# home.sh out.jpg bathtub|shower|bed frame,frame,... ['wear'] : the scene at home in full clothes, pictures after so many frames (15 a second) in one sheet. Needs the test browser.
cd "$(dirname "$0")/../.." || exit 1
sh tools/items/r.sh size 640,360 >/dev/null
[ "$(sh tools/items/r.sh eval 'typeof L_')" = function ] || sh tools/items/r.sh file tools/items/lot.js >/dev/null
python3 - "$@" <<'P'
import sys,os,io,json,urllib.request as U
from PIL import Image
PT=os.environ.get('UP_PORT','8771')
def post(p,b):return U.urlopen(U.Request('http://localhost:%s%s'%(PT,p),data=b.encode()),timeout=280).read()
ev=lambda s:post('/eval',s).decode()
out,ty,fr=sys.argv[1:4];fr=[int(x) for x in fr.split(',')]
wear=sys.argv[4] if len(sys.argv)>4 else "{top:['tee','plain'],coat:['bomber','classic'],bottom:['jeans','classic'],shoes:['sneaker','canvas'],hat:['beanie','plain'],gloves:['gloves','wool'],face:['glasses','round'],neck:['scarf','striped'],back:['backpack','canvas']}"
print(ev("(()=>{try{if(fp&&fp.hs)hsStop();if(!document.getElementById('custom').hidden)custClose(true);CLO.me.wear=%s;for(const k in state.items)if(state.items[k].lot)delete state.items[k];const k=PUT('%s',5,5);DONE();const o=objs.items.get(k);hsStart({bathtub:'bath',shower:'shower',bed:'bed'}['%s'],'%s'==='shower'?'use':'in',o,k);return 'started '+!!fp.hs;}catch(e){return e.stack;}})()"%(wear,ty,ty,ty)))
I=[];n=0
for f in fr:
    print(f,ev("(()=>{STEP(%d,1/15);const H=fp&&fp.hs;return JSON.stringify([H&&H.k,H&&H.ph,H&&+H.t.toFixed(2),fp.sit&&Object.keys(fp.sit).join(),+CLO.home(),TOON.av&&TOON.av.clK.slice(0,40)]);})()"%(f-n)));n=f
    b=post('/shot','')
    if b[:2]!=b'\xff\xd8':b=post('/shot','')
    I.append(Image.open(io.BytesIO(b)).resize((640,360)))
c=min(3,len(I));r=-(-len(I)//c);A=Image.new('RGB',(640*c,360*r))
for i,m in enumerate(I):A.paste(m,(640*(i%c),360*(i//c)))
A.save(out,quality=84)
P
