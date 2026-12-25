# the park's popcorn stand with a real mouse. pop.py [seconds he thinks before each thing] [points at the park] [how sloppy 0..1]
from start import *
import math,random
A=[float(a) for a in sys.argv[1:]]+[0]*3;SLOW=A[0] or .5;LV=int(A[1]);BAD=A[2]
begin('park','Popcorn',LV);M='PM().find(m=>m.a)&&PM().find(m=>m.a).p';print(go(M,'park',1.8));face(M);rc();step(14)
K=float(ev('.0022*SET.sens/100*1.15'))
def mm(dx,dy):do([['js','(()=>{const e=new MouseEvent("mousemove",{bubbles:true,movementX:%f,movementY:%f});(document.pointerLockElement||document).dispatchEvent(e);})()'%(dx/K/.62,-dy/K/1.1)]])
def aim(p,n=3):
    for i in range(n):
        r=ev('JSON.stringify((()=>{const A=BZP.act,p=%s;if(!A||!p)return null;const v=p.clone().project(camera);return[v.x-A.x,v.y-A.y]})())'%p)
        try:d=json.loads(r)
        except Exception:return False
        if not d:return False
        mm(*d);step(1,.03)
    return True
Q='''JSON.stringify((()=>{const S=BRC.on;if(!S||!S.on)return{end:1};const x=S.x,k=x.k,H=x.h;return{m:x.m,c:x.c,in:x.in,k:{st:k.st,n:k.n,por:k.por,fr:k.L?k.pn/k.L.length:0,burn:k.burn},h:H&&{k:H.k,z:H.z,sum:H.sum||0,c:H.c,q:+(H.q||0).toFixed(2)},C:x.C.filter(C=>C.st==='wait').map(C=>({i:C.i,o:C.o,l:C.t/C.T}))}})())'''
look=lambda:json.loads(ev(Q))
W=lambda s=SLOW:step(max(1,int(s/.05)))
cust='BRC.on.x.C.find(C=>C.i===%d&&C.st==="wait")';last=-1;idle=0;sh=set();N=dict(pans=0,cones=0,floss=0);Qs=[]
def snap(n):
    if n not in sh:sh.add(n);shot(n)
for i in range(500):
    s=st()
    if not s.get('id'):break
    if s.get('ask'):print(s['ask']);W(1);key(str(max(range(1,len(s['ask'])),key=lambda j:float(s['ask'][j].split('=')[-1]))));step(4);continue
    q=look()
    if q.get('end'):break
    if s['t']//20!=last:last=s['t']//20;print(s['t'],'ok',s['ok'],'bad',s['bad'],'stars',s['st'],'earned',s['earn'],'idle',round(idle,1),[(c['o'],round(c['l'],2)) for c in q['C']],q['k'])
    if q['m']!='front':print('stuck in',q['m']);rc();step(6);continue
    C=sorted(q['C'],key=lambda c:-c['l'])
    if q['h']:
        h=q['h'];z=2 if max(h['z'],0)>=1.45 else 1
        F=[c for c in C if c['o']['k']==h['k'] and (h['k']=='pop' or c['o']['c']==h['c'])]
        if not F:
            W();rc();step(4);continue
        c=next((c for c in F if c['o']['z']==z),F[0]);W();aim('(C=>C&&C.N.p.clone().addScaledVector(BZN.u,1.1))(%s)'%(cust%c['i']));snap('p5');lc();Qs.append(h['q']);step(3);continue
    if not C:idle+=.3;step(6);continue
    o=C[0]['o'];W()
    if o['k']=='pop':
        aim('BZN.P(-.35,1.08,0)');k=q['k']
        if k['st']=='done' and k['por']>=o['z']-.1:
            lc();step(10);do([['down']])
            for j in range(80):
                h=look().get('h')
                if not h or h['z']>=o['z']-.06+random.uniform(-.3,.4)*BAD:break
                step(1,.05)
            snap('p3');do([['up']]);N['cones']+=1;step(8)
        else:
            if k['st']=='done':rc();step(4)# leftovers: out with them
            snap('p1');lc();step(12);do([['down']])
            for j in range(90):
                if look().get('k',{'n':99})['n']>=84-30*BAD:break
                step(1,.05)
            do([['up']]);N['pans']+=1
            for j in range(260):
                k=look().get('k',{'st':'','fr':1})
                if k['st']!='heat' or k['fr']>.95:break
                if random.random()>BAD*.6:
                    for d in(.16,-.16):mm(d,0)
                step(1,.05)
                if k['fr']>.4:snap('p2')
            W(.25);lc();step(8);print('  pan',look().get('k'))
    else:
        n=0
        while look()['c']!=o['c'] and n<5:do([['wheel',100]]);n+=1;step(3)
        aim('BZN.P(.09,1.10,0)');lc();step(12);do([['down']]);a=0
        for j in range(420):
            x=look()
            if x.get('m')!='cot':break
            h=x['h']
            if h and h['sum']>=o['z']-.04+random.uniform(-.1,.35)*BAD:break
            a+=.42;r=.17+random.uniform(-.06,.06)*BAD;aim('BZN.P(%f,1.09,%f)'%(.09+math.cos(a)*r,math.sin(a)*r),1);step(1,.03)
            if h and h['sum']>.6:snap('p4')
        do([['up']]);N['floss']+=1;step(8)
print(N,'idle',round(idle,1),'quality',Qs);print(st());step(20);shot('p6')
