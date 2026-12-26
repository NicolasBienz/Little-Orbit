# the store's shelves with a real mouse and keys: stock.py [points at the store] [seconds to think, each time] [- or wait = does nothing at all] [special shift]
from hot import *
A=sys.argv[1:]+['']*4;LV=int(A[0] or 0);TH=float(A[1] or 1);begin('store','Shelves',LV);
if A[3]:ev('BRC.stop(1);BRC.close();BRC.go("ststock",{ev:"%s"});1'%A[3]);[step(10) for i in range(8)]   # 4th word = a special shift (sttruck, stmonkey, stsale)
do([['move',640,300]]);step(2)
# the nearest crate for the emptiest stand, then its stand; whoever wants something first
Q='''JSON.stringify((()=>{const S=BRC.on;if(!S||!S.on)return{end:1};const M=BRC.marks().map((m,i)=>[m,i]).filter(q=>q[0].a),L=BHM.st.mine(S),d=m=>PA(m.p)[1];let m=M.find(q=>q[0].mk||q[0].bin||q[0].sur);if(!m&&L.length)m=M.filter(q=>q[0].st).sort((a,b)=>BHM.q[a[0].st]-BHM.q[b[0].st]||d(a[0])-d(b[0]))[0];if(!m)m=M.filter(q=>q[0].d).sort((a,b)=>BHM.q[a[0].d.d]-BHM.q[b[0].d.d]||d(a[0])-d(b[0]))[0];return m?{t:m[0].t,a:m[0].a}:{};})())'''
miss=idle=0;last=-1
while True:
    s=st()
    if not s.get('id'):break
    if s['t']//20!=last:last=s['t']//20;print(s['t'],'ok',s['ok'],'bad',s['bad'],'stars',s['st'],'earned',s['earn'],'idle',round(idle,1),'missed',miss,flush=True)
    if A[2]=='wait':step(40);continue
    if s.get('ask'):step(24);key(str(max(range(1,len(s['ask'])),key=lambda j:float(s['ask'][j].split('=')[-1]))));step(4);continue
    if s.get('vb'):verb();continue
    q=json.loads(ev(Q))
    if q.get('end'):break
    if not q:
        idle+=.4;step(8)
        if int(idle/6)!=int((idle-.4)/6):print('  nothing to do, but',ev('JSON.stringify(BRC.marks().map(m=>[m.t,m.a||""]))')[:300])
        continue
    step(int(TH*20));m='((BRC.marks().find(m=>m.t===%s&&m.a===%s))||{})'%(json.dumps(q['t']),json.dumps(q['a']))
    d,T=go(m+'.p','store',1.2)
    y=ev('JSON.stringify((()=>{const m=%s;return m.p?PA(m.m||m.p):null})())'%m)
    if y[:1]=='[':turn(json.loads(y)[0]);step(2)
    if st().get('sel'):rc();step(4)
    else:miss+=1;print('  nothing to use at',q,'after',T);step(6)
print('idle',round(idle,1),'missed',miss);print(st())
