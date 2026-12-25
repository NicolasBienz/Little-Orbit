# the evening manager at the hotel. boss.py [points at the hotel] [points in this shift] [alone = never sends anybody]
from hot import *
A=sys.argv[1:]+['']*3;LV=int(A[0] or 200);SK=int(A[1] or 0);ALONE=A[2]=='alone'
ev('(BRC.S().sk=BRC.S().sk||{}).hoboss=%d;1'%SK);begin('hotel','Evening manager',LV)
# the news in the morning, and the prices he makes of it
for i in range(20):
    p=ev('JSON.stringify(BRC.on&&BRC.on.x.pl&&BRC.on.x.pl.on?{n:BRC.on.x.pl.n,b:Object.fromEntries([...document.querySelectorAll("#brcGame [data-g]")].map(b=>{const r=b.getBoundingClientRect();return[b.dataset.g,[r.x+r.width/2,r.y+r.height/2]]}))}:0)')
    if p!='0' and '"go"' in p:break
    step(4)
p=json.loads(p);print(p['n']);shot('e1')
for g in('sea:%d'%p['n'][1],'gar:%d'%p['n'][2],'go'):do([['click',*p['b'][g]]]);step(2)
do([['move',640,300]]);step(2)# the stand-in for mouse lock sends clicks to what lies under the mouse: never leave it on the hotbar
Q='''JSON.stringify((()=>{const S=BRC.on;if(!S||!S.on)return{end:1};const x=S.x,M=S.def.marks(S);const mb=BHF.bag.mine(S);return{up:fp.y>4?1:0,room:(mb.find(b=>!b.dn)||{r:{}}).r.n||0,full:mb.length>=2?1:0,tray:(x.Od.find(o=>o.st==='me')||{r:{}}).r.n||0,H:x.H.map(h=>h.busy?h.busy.k:0),cash:x.cash,M:M.map((m,i)=>({i,a:m.a||'',t:m.t,lb:m.lb||'',k:BHF.mg.kind(m)||0,lift:m.lift!=null?1:0,edge:m.edge?1:0,h:+(m.hurry||0).toFixed(2),d:PA(m.p)[1],y:PA(m.m||m.p)[0],taken:x.H.some(h=>h.busy&&h.busy.d===m.d&&m.d)?1:0,free:!m.a&&!m.hurry&&m.c==='#b8b0c8'?1:0}))}})())'''
last=-1;same=0;idle=0;sent=[0,0];did={};bad={};sh=0
for i in range(900):
    s=st()
    if not s.get('id'):break
    if s.get('ask'):print(s['ask']);step(24);key(str(max(range(1,len(s['ask'])),key=lambda j:float(s['ask'][j].split('=')[-1]))));step(4);continue
    if s.get('vb'):verb();continue
    q=json.loads(ev(Q))
    if q.get('end'):break
    M=[m for m in q['M'] if not m['taken'] and not m['free']]
    if s['t']//15!=last:last=s['t']//15;print(s['t'],'ok',s['ok'],'bad',s['bad'],'stars',s['st'],'earned',s['earn'],'cash',q['cash'],'help',q['H'],'idle',round(idle,1),[(m['t'],m['a'] or m['lb'],m['h']) for m in M][:6])
    if sh==0 and s['t']>40:sh=1;shot('e2')
    J=sorted([m for m in M if m['k']],key=lambda m:-m['h'])
    if not ALONE and J and len(J)>1:
        f=[j for j in(0,1) if not q['H'][j]]
        if f:
            turn(J[0]['y']);step(4);key(str(f[0]+1));step(2);n=json.loads(ev(Q))
            if n.get('end'):break
            if n['H'][f[0]]:sent[f[0]]+=1;continue
    W=[m for m in M if not m['lift'] and bad.get((m['t'],m['a']),0)<4];L=[m for m in M if m['lift']]
    goal=None
    if q['room'] and q['up']:goal=('BHF.rooms.find(r=>r.n===%d).p.rack.p'%q['room'],'Put it down')# the tag says where
    elif q['tray']:goal=('BHF.rooms.find(r=>r.n===%d).p.desk.p'%q['tray'],'Serve it')
    elif q['room'] and L and (q['full'] or not [m for m in W if m['a']=='Pick it up']):goal=('PM().find(m=>m.lift!=null).p','Up to')
    if goal:
        d,T=to(goal[0],1.1);m=ev('JSON.stringify((()=>{const m=BRC.on&&PM().find(m=>(m.a||"").startsWith("%s"));return m?PA(m.m||m.p):null})())'%goal[1])
        if m[:1]=='[':turn(json.loads(m)[0]);step(2)
        s2=st()
        if s2.get('sel'):did[s2['sel']]=did.get(s2['sel'],0)+1;rc();step(4)
        else:print('  no',goal,d,s2.get('m'));step(4)
        if goal[1]=='Up to':step(20)
        continue
    if W:m=min(W,key=lambda m:m['d']-m['h']*9-(6 if m['a'] in('Put it down','Serve it') else 0))
    elif L and L[0]['edge']:m=L[0]
    else:idle+=.3;step(6);bad={};continue
    try:d,T=to('((BRC.on&&BRC.on.def.marks(BRC.on)[%d])||{}).p'%m['i'],1.1)
    except Exception:break
    n=json.loads(ev(Q))
    if n.get('end'):break
    # look at what he wants to use, near by now
    c=[k for k in n['M'] if k['t']==m['t'] or m['lb'] and k['lb']==m['lb'] or k['a']];c=[k for k in c if k['a'] and k['d']<2.6 and not k['taken']]
    if c:c=min(c,key=lambda k:(k['t']!=m['t'],k['d']));turn(c['y']);step(2)
    s2=st()
    if s2.get('sel'):did[s2['sel']]=did.get(s2['sel'],0)+1;rc();step(4)
    else:
        bad[(m['t'],m['a'])]=bad.get((m['t'],m['a']),0)+1;same+=1;step(3)
        if same%12==1:print('  nothing to use at',m,'took',round(T,1),s2['m'][:4])
        if same==8:shot('e3')
    if m['lift']:step(20)
print('sent',sent,'idle',round(idle,1),'missed',same,did);print(st());step(20);shot('e4')
