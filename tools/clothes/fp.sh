#!/bin/sh
# fp.sh out.jpg tool,tool,.. ['{wear}']: what he sees with each of them in hand, side by side ("-" = empty hands)
cd "$(dirname "$0")/../.." || exit 1
python3 - "$@" <<'P'
import sys,os,io,urllib.request
from PIL import Image
P=os.environ.get('UP_PORT','8771')
def go(p,s=''):return urllib.request.urlopen(urllib.request.Request('http://localhost:%s/%s'%(P,p),data=s.encode()),timeout=200).read()
w=sys.argv[3] if len(sys.argv)>3 else 'FULL';C=[]
for t in sys.argv[2].split(','):
    r=go('eval',"FPT(%s,%s)"%('null' if t=='-' else repr(t),w)).decode();print(t,r[:200],flush=True)
    i=Image.open(io.BytesIO(go('shot'))).convert('RGB');W,H=i.size;C.append(i.crop((W//5,H//4,W,H)).resize((420,int(420*(H*3/4)/(W*4/5)))))
c=min(4,len(C));h=C[0].size[1];S=Image.new('RGB',(420*c,h*((len(C)+c-1)//c)))
for i,q in enumerate(C):S.paste(q,(420*(i%c),h*(i//c)))
S.save(sys.argv[1],quality=88)
P
