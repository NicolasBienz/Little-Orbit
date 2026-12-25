# the store: advice, the window, the manager, with a real mouse and keys. shop.py advise|window|boss [points at the store] [points in this shift] [seconds to think]
from hot import *
A=sys.argv[1:]+['']*4;W=A[0];LV=int(A[1] or 80);SK=int(A[2] or 0);SLOW=float(A[3] or 1);ID,NM={'advise':('stadvise','Advice'),'window':('stwindow','Window dressing'),'boss':('stboss','Store manager')}[W]
ev('BRC.cardOn&&document.querySelector("#brcCard button:last-child")?.click();(BRC.S().sk=BRC.S().sk||{}).%s=%d;1'%(ID,SK));step(6);begin('store',NM,LV);do([['move',640,300]]);step(2)
B='''JSON.stringify(Object.fromEntries([...document.querySelectorAll("#brcGame [data-g]")].map(b=>{const r=b.getBoundingClientRect();return[b.dataset.g,[r.x+r.width/2,r.y+r.height/2]]})))'''
if W=='boss':
    # what the news says sells: he reads it, thinks, clicks two orders and an offer
    step(int(40*SLOW));shot('w0');n=json.loads(ev('JSON.stringify(BRC.on.x.pl.n)'));print(n)
    for g in['o:'+n[1][0],'o:'+n[1][1],'s:'+n[2],'go']:do([['click',*json.loads(ev(B))[g]]]);step(int(12*SLOW))
    do([['move',640,300]])
# what a person knows: what he was told (a.g once told), what's in his hands, the theme over the stand
Q='''JSON.stringify((()=>{const S=BRC.on;if(!S||!S.on)return{end:1};const x=S.x,M=S.def.marks(S).map((m,i)=>({i,a:m.a||'',t:m.t,h:+(m.hurry||0).toFixed(2),d:PA(m.p)[1],sh:m.shelf||0,pod:m.pod?1:0,ad:m.ad?x.A.indexOf(m.ad):-1,st:m.ad?m.ad.st:0,g:m.ad&&m.ad.st==='told'?[m.ad.g.k,m.ad.g.d]:0,job:m.d||m.st||m.bin?1:0,edge:m.edge?1:0}));
return{pk:x.pk||0,L:x.pk?BHM.goods.filter(g=>g.d===x.pk).map(g=>g.k):[],H:x.H.map(g=>g.k),cap:BHM.ad.cap(S),HP:(x.HP||[]).map(h=>h.busy?1:0),C:(x.C||[]).map(c=>[c.d,c.st]),th:x.th?(x.th[x.ti%6]):0,D:(x.D||[]).map(d=>d.g.k),fit:x.th?BHM.goods.filter(g=>g.t.includes(x.th[x.ti%6][0])).map(g=>[g.k,g.d]):[],need:S.lv>=4?5:4,M}})())'''
last=-1;idle=0;mem={};bad={};did={};sh=0;walkT=0;pic=0
def use(m,why):
    """walk to a mark, look at it, right click"""
    global walkT
    try:d,T=go('((BRC.on&&BRC.on.def.marks(BRC.on)[%d])||{}).p'%m['i'],'store',1.25);walkT+=T
    except TypeError:return False# gone meanwhile
    y=ev('JSON.stringify((()=>{const M=PM(),m=M[%d]&&M[%d].t===%s?M[%d]:M.find(m=>m.t===%s);return m?PA(m.m||m.p):null})())'%(m['i'],m['i'],json.dumps(m['t']),m['i'],json.dumps(m['t'])))
    if y[:1]=='[':turn(json.loads(y)[0]);step(2)
    s=st();
    if s.get('sel') and (s['reach'] or '|').split('|')[0]==m['t']:did[s['sel']]=did.get(s['sel'],0)+1;rc();step(3);return True
    bad[m['t']]=bad.get(m['t'],0)+1;print('  not in reach',why,m['t'],m['a'],'got',s.get('sel'),s.get('reach'),y);step(4);return False
for i in range(900):
    s=st()
    if not s.get('id'):break
    if s.get('ask'):print(s['ask']);step(24);key(str(max(range(1,len(s['ask'])),key=lambda j:float(s['ask'][j].split('=')[-1]))));step(4);continue
    if s.get('vb'):verb();continue
    q=json.loads(ev(Q))
    if q.get('end'):break
    if s['t']//15!=last:last=s['t']//15;print(s['t'],'ok',s['ok'],'bad',s['bad'],'stars',s['st'],'earned',s['earn'],'idle',round(idle,1),'has',q['H'],q['th'] and (q['th'][1],q['D']),'help',q['HP'],[(m['t'],m['a'],m['h']) for m in q['M'] if not m['sh']][:6])
    if s['t']>40 and pic==0:pic=1;shot('w1')
    told=[m for m in q['M'] if m['g']];want={m['g'][0]:m['g'][1] for m in told if m['g'][0] not in q['H']}
    if q['pk']:want=mem# he remembers while the shelf's panel is open
    mem=want
    if W=='window':want={k:d for k,d in q['fit'] if k not in q['D'] and k not in q['H']}
    if q['pk']:
        if pic==1:pic=2;shot('w2')
        k=[j for j,g in enumerate(q['L']) if g in want];step(int(14*SLOW))
        key(str(k[0]+1) if k else 'w');step(3);continue
    if W=='boss':
        for j,b in enumerate(q['HP']):
            if not b and any(c[1]=='wait' for c in q['C']):key(str(j+1));step(2);b=1
    M=[m for m in q['M'] if m['a'] and bad.get(m['t'],0)<6];full=len(q['H'])>=q['cap'];left=max(0,q['need']-len(q['D'])-len(q['H']))
    near=lambda L,f=lambda m:0:min(L,key=lambda m:m['d']-m['h']*8+f(m))
    pod=[m for m in M if m['pod']]
    give=[m for m in told if m['g'][0] in q['H'] and m['a']]
    ask=[m for m in M if m['st']=='new']
    shelf=[m for m in M if m['sh'] and m['sh'] in want.values()]
    job=[m for m in M if m['job'] and not m['sh']]
    if pod and q['H'] and (full or not left):use(pod[0],'show')
    elif W=='window' and shelf and left:use(near(shelf),'shelf')
    elif give:use(near(give),'give')
    elif ask and len(told)<q['cap'] and not q['H']:use(near(ask),'ask')
    elif shelf and not full:use(near(shelf),'shelf')
    elif job:use(near(job),'job')
    elif ask:use(near(ask),'ask')
    else:idle+=.3;step(6);bad={}
print('idle',round(idle,1),'walked',round(walkT,1),did);print(st());step(20);shot('w3')
