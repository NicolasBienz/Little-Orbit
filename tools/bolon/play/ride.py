# the ride operator with a real mouse. ride.py [seconds he thinks] [points at the park] [points in this shift] [carousel|chairs|cups]
from start import *
A=sys.argv[1:]+['']*4;SLOW=float(A[0] or .4);LV=int(A[1] or 80);SK=int(A[2] or 0)
ev('(BRC.S().sk=BRC.S().sk||{}).rider=%d;1'%SK)
for n in range(8):
    begin('park','Ride operator',LV);r=ev('BRC.on&&BRC.on.x.R&&BRC.on.x.R.id')
    if not A[3] or r==A[3]:break
print('ride',r)
M='PM().find(m=>m.a)&&PM().find(m=>m.a).p'
for i in range(60):
    if ev(M+'?1:0')=='1':break
    step(8)
print('waited for the desk',i*.4,go(M,'park',1.8));face(M);rc();step(14)
K=float(ev('.0022*SET.sens/100*1.2'))
def mm(dx,dy):do([['js','(()=>{const e=new MouseEvent("mousemove",{bubbles:true,movementX:%f,movementY:%f});(document.pointerLockElement||document).dispatchEvent(e);})()'%(dx/K/.62,-dy/K/1.1)]])
Q='''JSON.stringify((()=>{const S=BRC.on;if(!S||!S.on)return{end:1};const x=S.x,R=x.R,A=BZP.act,L=[];if(!A)return{no:1};R.seats.forEach((s,i)=>{const N=R.who[i];if(N&&N.seat===s){s.updateWorldMatrix(true,false);const p=new THREE.Vector3().setFromMatrixPosition(s.matrixWorld);p.addScaledVector(p.clone().normalize(),.45);const v=p.project(camera);L.push([N.belt?1:0,+(v.x-A.x).toFixed(3),+(v.y-A.y).toFixed(3),v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1?1:0]);}});
const b=A.bar;return{st:x.st,lv:x.lv,k:R.op?R.op.k:0,b:b&&[b.a,b.b],L,line:R.Q?R.Q.L.length:0,n:x.n0,T:x.T-x.t,ar:x.st==='stop'?(()=>{const p=6.28318/{carousel:6,chairs:3,cups:6}[R.id];let e=((R.a%p)+p)%p;return[e>p/2?e-p:e,p];})():0,last:x.last}})())'''
look=lambda:json.loads(ev(Q));sh=set();last=-1;hid=0;load=0;pr=None
def snap(n):
    if n not in sh:sh.add(n);shot(n)
for i in range(2600):
    s=st()
    if not s.get('id'):break
    if s.get('ask'):print(s['ask']);step(16);key(str(max(range(1,len(s['ask'])),key=lambda j:float(s['ask'][j].split('=')[-1]))));step(4);continue
    q=look()
    if q.get('end'):break
    if q.get('no'):print('no desk scene');rc();step(8);continue
    if s['t']//15!=last:last=s['t']//15;print(s['t'],q['st'],'ok',s['ok'],'bad',s['bad'],'stars',s['st'],'earned',s['earn'],'on it',len(q['L']),'line',q['line'],'rounds',q['n'],'last',round(q['last'],2),'k',round(q['k'],2),q['b'])
    if q['st']=='load':
        load+=.25;op=[l for l in q['L'] if not l[0]]
        if op:
            v=[l for l in op if l[3]]
            if not v:hid+=1;(hid%8==1) and print('  a belt out of sight',op);step(5);continue
            snap('r1');step(int(SLOW/.05));q=look();v=[l for l in q['L'] if not l[0] and l[3]]
            if v:mm(v[0][1],v[0][2]);step(1);lc();step(3)
            continue
        if len(q['L'])>=6 or (len(q['L'])>=3 and q['line']==0):do([['wheel',-100]]*5);step(3)
        else:step(5)
    elif q['st']=='run':
        want=(q['b'][0]+q['b'][1])/2;d=want+(want-q['k'])*.6-q['lv']
        if q['T']<6:snap('r2')
        if abs(d)>.05:do([['wheel',-100 if d>0 else 100]])
        step(max(2,int(SLOW/.1)))
    elif q['st']=='stop':
        # let it creep, then drop the lever as the arrow comes round
        e,p=q['ar'];snap('r3')
        if q['lv']>.13:do([['wheel',100]]);step(2);continue
        if q['k']<.2 and pr is not None and q['lv']>.02:
            v=(e-pr);v=v if abs(v)<p/2 else 0
            if v and 0<-e/v*1<14:do([['wheel',100]]*2)
        elif q['lv']<=.02:pass
        elif q['k']>.2:pass
        pr=e;step(1)
    else:step(4)
print('belts out of sight',hid,'loading',round(load),'s');print(st());step(20);shot('r4')
