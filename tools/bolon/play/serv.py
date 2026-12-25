# room service at the hotel. serv.py [points at the hotel] [points in this shift] [run]
from hot import *
A=sys.argv[1:]+['']*3;LV=int(A[0] or 80);SK=int(A[1] or 0)
ev('(BRC.S().sk=BRC.S().sk||{}).hoserv=%d;1'%SK);begin('hotel','Room service',LV);last=-1;same=0;idle=0;walkT=0;sh=set()
Q='''JSON.stringify((()=>{const S=BRC.on;if(!S||!S.on)return{end:1};const x=S.x,up=fp.y>4,me=x.Od.filter(o=>o.st==='me'),M=PM(),n=q=>PA(q)[1];if(!up){const l=M.findIndex(m=>m.lift!=null);return{w:"lift",p:l>=0?"PM()["+l+"]":0};}
const cap=S.sk>=2?2:1,ready=x.Od.filter(o=>o.st==="up").length;if(me.length&&(me.length>=cap||!ready)){const o=me.sort((a,b)=>b.t/b.pat-a.t/a.pat)[0];return{w:"room "+o.r.n,room:o.r.n,k:+(o.t/o.pat).toFixed(2)};}
const T=M.map((m,i)=>[m,i]).filter(q=>q[0].d&&q[0].a==="Take it").sort((a,b)=>b[0].hurry-a[0].hurry);if(T.length&&me.length<cap)return{w:"hatch",p:"PM()["+T[0][1]+"]",k:+T[0][0].hurry.toFixed(2)};
return{w:"wait",od:x.Od.map(o=>[o.r.n,o.st,+(o.t/o.pat).toFixed(2)])};})())'''
for i in range(700):
    s=st()
    if not s.get('id'):break
    if s.get('ask'):print(s['ask']);step(24);key(str(max(range(1,len(s['ask'])),key=lambda j:float(s['ask'][j].split('=')[-1]))));step(4);continue
    if s.get('vb'):verb();continue
    q=json.loads(ev(Q))
    if q.get('end'):break
    if s['t']//15!=last:last=s['t']//15;print(s['t'],'ok',s['ok'],'bad',s['bad'],'stars',s['st'],'earned',s['earn'],'idle',round(idle,1),q)
    if q['w']=='wait':
        idle+=.3;step(6)
        if idle>.2 and ev('(()=>{const h=BOL.spots.hotel.find(s=>s.k==="hatch1");return PA(h.p)[1]>1.5?1:0})()')=='1':d,T=to('BOL.spots.hotel.find(s=>s.k==="hatch1").p',1.2);walkT+=T
        continue
    tgt='BHF.rooms.find(r=>r.n==%r).p.desk.p'%q['room'] if 'room' in q else '(%s||{}).p'%q['p']
    d,T=to(tgt,1.3);walkT+=T;s2=st()
    if 'room' in q and 's' not in sh:sh.add('s');shot('s1')
    want='Serve' if 'room' in q else 'Take' if q['w']=='hatch' else 'lobby|rooms'
    # look at the mark, as one does
    m=ev('JSON.stringify((()=>{const m=PM().find(m=>/%s/.test(m.a||""));return m?PA(m.m||m.p):null})())'%want)
    if m!='null':turn(json.loads(m)[0]);step(2);s2=st()
    if s2.get('sel'):
        rc();step(4);same=0
        if q['w']=='hatch' and 'h' not in sh:sh.add('h');shot('s2')
    else:
        same+=1;print('  nothing to use',q['w'],'left',d,'took',round(T,1),s2.get('m'),s2.get('reach'));step(4)
        if same==3:shot('s3')
        if same>8:break
    if q['w']=='lift':step(20)
print('idle',round(idle,1),'walked',round(walkT,1));print(st());step(20);shot('s4')
