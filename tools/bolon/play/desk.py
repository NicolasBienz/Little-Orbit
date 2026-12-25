# reception at the hotel with a real mouse. desk.py [seconds to read a wish] [points at the hotel] [points in this shift] [wait = lets people wait for a room that fits]
from start import *
A=sys.argv[1:]+['']*4;SLOW=float(A[0] or 1.2);LV=int(A[1] or 80);SK=int(A[2] or 0);HOLD=A[3]=='wait'
ev('(BRC.S().sk=BRC.S().sk||{}).hodesk=%d;1'%SK);begin('hotel','Reception',LV);M='PM().find(m=>m.a==="To the desk")&&PM().find(m=>m.a==="To the desk").p';
if ev(M+'?1:0')=='1':print(go(M,'hotel',1.6));face(M);step(2);rc();step(8)
Q='''JSON.stringify((()=>{const S=BRC.on;if(!S||!S.on)return{end:1};const x=S.x,e=$("brcGame");if(!x.at)return{no:1};const N=x.cur;const B=b=>{const r=b.getBoundingClientRect();return[Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]};
return{n:N&&!N.key?N.name:0,say:N&&!N.key?e.querySelector(".sp p").innerText:"",ask:N?N.ask.map(a=>a.t):[],k:N?+(N.wt/N.pat).toFixed(2):0,free:BHF.rooms.filter(r=>!x.who[r.n]).map(r=>[r.n,r.tags]),dirty:BHF.rooms.filter(r=>x.who[r.n]==="dirty").length,line:x.hotelQ||0,at:Object.fromEntries([...e.querySelectorAll("[data-g^='k:']")].map(b=>[b.dataset.g.slice(2),B(b)]))}})())'''
W=lambda s:step(max(1,int(s/.05)));last=-1;idle=0;R=dict(full=0,part=0,wait=0);prev=None;sh=0;ks=[]
for i in range(1200):
    s=st()
    if not s.get('id'):break
    if s.get('ask'):print(s['ask']);W(1.5);key(str(max(range(1,len(s['ask'])),key=lambda j:float(s['ask'][j].split('=')[-1]))));step(4);continue
    q=json.loads(ev(Q))
    if q.get('end'):break
    if q.get('no'):print('not at the desk',s['m'][:2]);rc();step(8);continue
    if s['t']//15!=last:last=s['t']//15;print(s['t'],'ok',s['ok'],'bad',s['bad'],'stars',s['st'],'earned',s['earn'],'free',len(q['free']),'dirty',q['dirty'],'idle',round(idle,1),q['n'],q['ask'])
    if not q['n']:idle+=.25;step(5);continue
    if q['n']!=prev:
        prev=q['n'];W(SLOW*(.6+len(q['ask'])));
        if sh<2 and len(q['ask'])>sh:shot('d%d'%(sh+1));sh+=1
        continue
    if not q['free']:R['wait']+=1;step(5);continue
    b=max(q['free'],key=lambda r:(len(set(q['ask'])&set(r[1])),-len(r[1])));h=len(set(q['ask'])&set(b[1]))
    if h<len(q['ask']) and (HOLD and q['k']<.7 or h==0 and q['k']<.9):R['wait']+=1;step(5);continue
    R['full' if h==len(q['ask']) else 'part']+=1;ks.append(q['k']);do([['click',*q['at'][b[0] if str(b[0]) not in q['at'] else str(b[0])]]]);step(6)
print(R,'idle',round(idle,1),'given at',ks);print(st());step(20);shot('d3')
