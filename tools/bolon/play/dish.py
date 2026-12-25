# the dishwasher with real keys: dish.py [points at the restaurant] [how far off the beat, seconds] [ring]
from start import *
import random
A=sys.argv[1:];LV=int(A[0]) if A else 21;OFF=float(A[1]) if len(A)>1 else .05
ev('BSU.next=%s;1'%('"ring"' if 'ring' in A else 'null'));begin('food','Dishwasher',LV)
T0=0;away=0;asked=0;n=0
ev('window.DN=()=>{const S=BRC.on,x=S&&S.x;if(!x)return"null";if(x.st!=="sink")return JSON.stringify({st:x.st});const sb=60/x.bpm/2,q=x.N.filter(n=>!n.h&&!n.m&&n.at>=x.b-.2).sort((a,b)=>a.at-b.at)[0];return JSON.stringify({st:"sink",k:q&&q.k,d:q?(q.at-x.b)*sb:9,rk:x.rk});};1')
while n<4000:
    n+=1;s=st()
    if not s.get('id'):break
    q=json.loads(ev('DN()'))
    if not q:break
    if q['st']!='sink':
        m=json.loads(ev('JSON.stringify((()=>{const S=BRC.on,M=PM().filter(m=>m.a),me=fp.p.clone().multiplyScalar(R+fp.y);const m=M.filter(m=>m.sur).sort((a,b)=>a.p.distanceTo(me)-b.p.distanceTo(me))[0]||M[0];window.DWM=m;return m?{a:m.a,sur:m.sur}:null})())'))
        if not m:step(4);away+=.2;continue
        t=s['t'];go('DWM.p.clone()','food',1.2,10);face('DWM.p.clone()')
        if m.get('sur'):shot('ring%d'%asked);asked+=1
        rc();step(3);b=st();away+=(b.get('t') or t)-t;print(b.get('t'),m['a'],'ok',b.get('ok'),'bad',b.get('bad'),'₵',b.get('earn'));continue
    d=q['d']-random.uniform(-OFF,OFF)
    if d>.05:step(max(1,int(min(d-.02,.4)/.02)),.02);continue
    if q['k']=='X':lc()
    elif q['k']:key('a' if q['k']=='L' else 'd')
    step(1,.02)
print('away from the sink',round(away,1),'questions',asked);step(10);print(st().get('card'))
