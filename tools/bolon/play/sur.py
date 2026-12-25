# a cook's shift, or the surprise of a waiter's, with real mouse and keys: sur.py <cook|waiter|exam> <points at the restaurant> <bday|kid|hen|cut|-> [clumsy 0..1]
# prints what he did and when; pictures /tmp/s0.jpg.. of every step of the surprise. The waiter only plays the surprise (and takes orders until it comes)
from start import *
A=sys.argv[1:];ID,LV,SUR=A[0],int(A[1]),A[2];CL=float(A[3]) if len(A)>3 else .3
ev('BSU.next=%s;1'%('"%s"'%SUR if SUR!='-' else 'null'));begin('food',{'cook':'Cook','waiter':'Waiter','exam':'The exam'}[ID],LV)
ev('''window.SPICK=()=>{const S=BRC.on;if(!S||!S.on||S.vb)return null;const x=S.x,M=PM().filter(m=>m.a&&m.a!=='What was it?'),me=fp.p.clone().multiplyScalar(R+fp.y),D=m=>m.p.distanceTo(me),near=L=>L.sort((a,b)=>D(a)-D(b))[0];
 let m=near(M.filter(m=>m.sur));if(!m&&S.id==='waiter')m=near(M.filter(m=>m.d&&m.d.o));if(!m&&S.id==='exam'&&x.dirty)m=M.find(m=>!m.d);if(!m)m=M.filter(m=>m.d&&(m.d.off||m.d.fl)).sort((a,b)=>(b.hurry||0)-(a.hurry||0))[0];if(!m&&x.tr)for(let j=0;j<x.tr.length&&!m;j++){m=M.find(m=>m.d&&m.d.u&&m.d.u.d===x.tr[j].d);if(m)m={...m,sel:j};}
 if(!m)m=near(M.filter(m=>m.d&&m.d.up))||M.filter(m=>m.d&&!m.d.u).sort((a,b)=>(b.hurry||0)-(a.hurry||0))[0];SPICK.m=m;if(!m)return null;let g=m.p;if(m.a==='Shoo!'){const o=m.p.clone().sub(BOL.rst.door.p).normalize();g=m.p.clone().addScaledVector(o,1.3);}SPICK.g=g;return{a:m.a,t:m.t,sur:m.sur?1:0,sel:m.sel??-1,r:m.r,d:D(m)};};1''')
idle=0;n=0;sh=0;miss={}
while n<1100:
    n+=1;s=st()
    if not s.get('id'):break
    if s.get('ask'):step(30);b=max(range(1,len(s['ask'])),key=lambda j:float(s['ask'][j].split('=')[-1]));key(str(b));step(4);continue
    if s.get('vb'):
        v=s['vb']
        if v[0]=='mash':key('a' if v[5]==0 else 'd');step(2)
        elif abs(v[2]-v[3])<float(v[4])*(.32+CL*.3):key(' ');step(3)
        else:step(1,.03)
        continue
    q=json.loads(ev('JSON.stringify(SPICK())') or 'null')
    if not q:
        if not idle or s['t']-IL>1:print(s['t'],'waits',ev('JSON.stringify((BRC.on.x.T||[]).map(k=>[k.d,k.i,k.on?+(k.on.o.t/k.on.o.T).toFixed(2):0]))'))
        IL=s['t'];idle+=.3;step(6);continue
    cake=q['a']=='Bring the cake'
    if q['a']=='Shoo!':go('SPICK.g','food',.5,4)
    elif q['d']>1.5:go('SPICK.m.p.clone()','food',max(.9,(q['r'] or 2)-1.0),10,not cake)
    while q['sel']>=0 and json.loads(ev('BRC.on&&BRC.on.x?BRC.on.x.sel:%d'%q['sel']))!=q['sel']:key('KeyQ')
    face('(SPICK.m.m||SPICK.m.p).clone()');h=float(ev('(()=>{const m=SPICK.m,e=camera.position,v=m.m||m.p.clone().addScaledVector(m.p.clone().normalize(),m.h||.6);const d=v.clone().sub(e),u=fp.p,k=d.dot(u);return Math.atan2(k,Math.sqrt(d.lengthSq()-k*k))-fp.pitch})()') or 0);turn(0,-h*57.3)
    a=ev('BRC.sel?BRC.sel.a+"|"+BRC.sel.t+(BRC.sel.p.distanceTo(SPICK.m.p)>.3&&!BRC.sel.sur?"!":""):"-"')
    if q['sur'] and sh<7:shot('s%d'%sh);sh+=1
    rc();step(4);b=st();ok=a.split('|')[0]==q['a'] and a[-1]!='!'
    if not ok:miss[q['a']+' <- '+a]=miss.get(q['a']+' <- '+a,0)+1
    print(b.get('t'),'*' if q['sur'] else '',q['a']+'/'+str(q['t']),'ok',b.get('ok'),'bad',b.get('bad'),'₵',b.get('earn'),'' if ok else 'AIMED '+a)
    turn(0,-float(ev('-fp.pitch') or 0)*57.3)
    if ID=='waiter' and ev('BRC.on&&BRC.on.su&&BRC.on.su.off?1:0')=='1':step(20);shot('s%d'%sh);print('surprise over at',st().get('t'));break
print('idle',round(idle,1),'aimed at something else',miss);step(10);print(st().get('card'))
