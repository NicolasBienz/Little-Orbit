# the waiter at Bolon's restaurant with real mouse and keys, by what a person can see. wait.py [points at the restaurant] [points in this shift] [memory 0..1] [special shift's id]
# prints every event with its time, what he waited for, and how long he walked; pictures /tmp/w0.jpg.. at the times in SH
from start import *
A=sys.argv[1:];LV=int(A[0]) if A else 21;SK=int(A[1]) if len(A)>1 else 0;MEM=float(A[2]) if len(A)>2 else .85;EV=A[3] if len(A)>3 else ''
ev('(BRC.S().sk=BRC.S().sk||{}).waiter=%d;1'%SK)
if EV:
    ev('BRC.on&&BRC.stop(1);fp.tp=false;bolM("food").st=2;BRC.close();BRC.S().lv.food=%d;(()=>{const M=MGR.find(m=>m.mgr==="food");fp.p.copy(M.p).addScaledVector(M.f0,1.6).normalize();fp.y=M.p.length()-R;lastP.copy(fp.p);})();BRC.go("waiter",{ev:"%s"});1'%(LV,EV));step(4)
    while st().get('pre'):step(10)
else:begin('food','Waiter',LV)
ev('''window.WMEM=new Map();window.WPICK=()=>{const S=BRC.on;if(!S||!S.on)return null;const x=S.x,M=PM().filter(m=>m.a),me=fp.p.clone().multiplyScalar(R+fp.y),D=m=>m.p.distanceTo(me);
 for(const g of x.G)for(const u of g.L)if(u.say>S.t&&D({p:u.N.p})<9&&(!WMEM.has(u)||S.bad>(u.wb??S.bad))&&((u.wb=S.bad),1))WMEM.set(u,Math.random()<%g?u.d:"?");
 const near=(L)=>L.sort((a,b)=>D(a)-D(b))[0];const rush=x.G.some(g=>g.st==="order"&&g.t/g.pat>.4||g.st==="wait"&&g.t/g.pat>.45);let m=M.find(m=>m.d&&m.d.back)||(rush&&!x.cake||x.tr.length||x.dirty?null:near(M.filter(m=>m.sur))),why=m?(m.sur?"surprise":"back"):"";if(m);else if(x.dirty){m=M.find(m=>!m.d);why="sink";}
 else if(x.tr.length){for(let i=0;i<x.tr.length&&!m;i++){m=near(M.filter(m=>m.d&&m.d.u&&WMEM.get(m.d.u)===x.tr[i].d));if(m){why="serve";m={...m,sel:i};}}if(!m){m=near(M.filter(m=>m.d&&m.d.u&&WMEM.get(m.d.u)==="?"))||near(M.filter(m=>m.d&&m.d.u&&!(m.d.u.say>S.t)&&!WMEM.has(m.d.u)));why="guess";}const t=near(M.filter(m=>m.d&&m.d.t));if(t&&D(t)<3){m=t;why="take";}if(!m){m=near(M.filter(m=>m.d&&(m.d.o||m.d.b)));why="table";}}
 else{const o=M.filter(m=>m.d&&(m.d.o||m.d.b)).sort((a,b)=>(b.hurry||0)-(a.hurry||0))[0],t=near(M.filter(m=>m.d&&m.d.t));m=o&&(o.hurry>.45||!t)?o:t||o;why=m===t?"take":"table";if(!m){m=near(M.filter(m=>m.d&&m.d.c))||near(M.filter(m=>m.d&&m.d.d));why="extra";}}
 WPICK.m=m;return m?{p:[m.p.x,m.p.y,m.p.z],why,a:m.a,t:m.t,sel:m.sel??-1,cur:x.sel,r:m.r}:null;};1'''%MEM)
idle=0;walkt=0;lost={};n=0;SH=[12,60,120,175];sh=0;last='';t0=0
while n<900:
    n+=1;s=st()
    if not s.get('id'):break
    if sh<len(SH) and s['t']>=SH[sh]:shot('w%d'%sh);sh+=1
    if s.get('ask'):
        print(s['t'],'ASK',s['ask'][0]);step(30);b=max(range(1,len(s['ask'])),key=lambda j:float(s['ask'][j].split('=')[-1]));key(str(b));step(4);continue
    q=json.loads(ev('JSON.stringify(WPICK())') or 'null')
    if not q:
        idle+=.3
        if int(idle/.3)%20==1:print(s['t'],'waits',ev('JSON.stringify({su:BRC.on.su&&[BRC.on.su.id,BRC.on.su.st,BRC.on.su.done],cake:BRC.on.x.cake,tr:BRC.on.x.tr.map(d=>d.d),dirty:BRC.on.x.dirty,G:BRC.on.x.G.map(g=>[g.st,+g.t.toFixed(0),g.L.map(u=>u.d+(u.got?"+":""))]),D:BRC.on.x.dishes.map(d=>d.d),M:PM().map(m=>[m.t,m.a])})'))
        step(6);continue
    if s.get('vb'):step(2);lc();continue
    w=go('WPICK.m.p.clone()','food',max(1.0,q['r']-1.0),12,q['a']!='Bring the cake')
    if isinstance(w,tuple):walkt+=(lambda y:y if isinstance(y,(int,float)) else 0)(w[1])
    while q['sel']>=0 and json.loads(ev('BRC.on&&BRC.on.x?BRC.on.x.sel:%d'%q['sel']))!=q['sel']:key('KeyQ')
    ev('1');face('(WPICK.m.m||WPICK.m.p).clone()')
    h=float(ev('(()=>{const m=WPICK.m,e=camera.position,v=m.m||m.p.clone().addScaledVector(m.p.clone().normalize(),m.h||.6);const d=v.clone().sub(e),u=fp.p,k=d.dot(u);return Math.atan2(k,Math.sqrt(d.lengthSq()-k*k))-fp.pitch})()') or 0)
    turn(0,-h*57.3);step(1);a=ev('BRC.sel?BRC.sel.a+"|"+BRC.sel.t:"-"');rc();step(4);b=st()
    if b.get('id'):
        k=q['why']+':'+(q['a'] or '');a=a or '-';did=b['ok']!=s['ok'] or b['bad']!=s['bad']
        if a.split('|')[0]!=q['a']:lost[q['a']+' <- '+a]=lost.get(q['a']+' <- '+a,0)+1
        print(b['t'],k,'ok',b['ok'],'bad',b['bad'],'run',b['run'],'st',b['st'],'₵',b['earn'],'' if a.split('|')[0]==q['a'] else 'AIMED '+a)
    turn(0,-float(ev('-fp.pitch') or 0)*57.3)
print('idle',round(idle,1),'walked',round(walkt,1),'aimed at something else',lost);step(10);shot('wend');print(st().get('card'))
