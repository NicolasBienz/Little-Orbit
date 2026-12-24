"""Do the light shapes (12w8b2) look like the full ones? lodcheck.py out.jpg from to [n worst]: styles number from..to, each alone at the distance where it changes, 1:1 pixels of a 1080p screen.
Prints how much changed (mean difference over what the thing covers) and saves the worst: full, light · full, far. Needs lot.js, sun.js, bench.js, a window of 300 x 300 (r.sh size 300,300)"""
import subprocess,base64,sys,json,io,os
import numpy as np
from PIL import Image,ImageDraw
P=os.environ.get('UP_PORT','8771')
def ev(js):
    return subprocess.run(['curl','-s','-m','60','-X','POST','--data-binary',js,'localhost:%s/eval'%P],capture_output=True,text=True).stdout
A,B=int(sys.argv[2]),int(sys.argv[3]);W=int(sys.argv[4]) if len(sys.argv)>4 else 12
ev("""(()=>{window.LDC=[];for(const d of Object.values(ITEM_BY))if(d.sty)for(const s of d.sty.styles)LDC.push([d.id,s.id]);
window.LDO=i=>{const[t,s]=LDC[i];for(const k in state.items)if(state.items[k].lot==='tst'){removeObj('items',k);delete state.items[k];}state.walls={};if(Object.keys(state.floors).length){state.floors={};rebuild();}if(!fp)enterFP(lp(LF.get('tst'),5,5,0),null);const k=PUT(t,5,2,0,{lk:{s}});if(!objs.items.has(k))addObj('items',k,state.items[k]);STY.lv=0;STEP(1,.03);BENCH.settle();STEP(3,.05);const G=objs.items.get(k),r=[...STYL].find(q=>q.G===G);if(!r||!r.p.lo)return JSON.stringify([t+'.'+s]);const lo=r.p.lo,pm=1080/(2*Math.tan(36*Math.PI/180)),F=LF.get('tst'),S=[],c=r.c,up=c.clone().normalize(),z=new V3(0,0,1).applyQuaternion(G.quaternion),x=new V3(1,0,0).applyQuaternion(G.quaternion);
 for(const[v,q]of[[1,lo.c*pm/STY.px],[2,lo.c2*pm/STY.px2]]){const d=q*r.s+lo.r*.8,e=c.clone().addScaledVector(z,d*.8).addScaledVector(x,d*.5).addScaledVector(up,d*.3),f=2*Math.atan(150/pm)*180/Math.PI;for(const w of[0,v]){STY.lv=w;STEP(1,.0001);clouds.visible=false;S.push(__t.shot(e,c,f));}G.visible=false;S.push(__t.shot(e,c,f));G.visible=true;S.push(d.toFixed(1));}STY.lv=null;return JSON.stringify([t+'.'+s,...S]);};return LDC.length})()""")
R=[]
im=lambda u:np.asarray(Image.open(io.BytesIO(base64.b64decode(u.split('base64,')[1]))).convert('RGB')).astype(float)
for i in range(A,B):
    o=ev('LDO(%d)'%i).strip()
    try:
        q=json.loads(o)
        if isinstance(q,str):q=json.loads(q)
    except Exception:print(i,o[:200]);continue
    if len(q)<9:print(q[0],'no light shape');continue
    r=[]
    for k in(1,5):
        a,b,e=[im(u) for u in q[k:k+3]];m=(np.abs(a-e).max(2)>12)|(np.abs(b-e).max(2)>12);r.append(np.abs(a-b).mean(2)[m].mean() if m.sum()>20 else 0);r+=[a,b]
    R.append((max(r[0],r[3]),q[0],r,q[4],q[8]))
R.sort(key=lambda r:-r[0]);print(' '.join('%s %.0f/%.0f(%s,%sm)'%(n,r[0],r[3],d1,d2) for _,n,r,d1,d2 in R))
R=R[:W];S=Image.new('RGB',(1200,(len(R)+1)//2*300));D=ImageDraw.Draw(S)
for i,(v,n,r,d1,d2) in enumerate(R):
    for j,a in enumerate((r[1],r[2],r[4],r[5])):S.paste(Image.fromarray(a.astype('uint8')).crop((75,75,225,225)).resize((150,150)) if 0 else Image.fromarray(a.astype('uint8')).resize((300,300)).crop((75,0,225,300)),((i%2)*600+j*150,i//2*300))
    D.text(((i%2)*600+4,i//2*300+4),'%s %.0f/%.0f'%(n,r[0],r[3]),fill='red')
S.save(sys.argv[1],quality=90)
