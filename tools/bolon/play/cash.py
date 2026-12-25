# the cashier at Bolon's restaurant, played with the mouse as a person would. cash.py [seconds he needs before each click] [points at the restaurant] [points in this shift] [pig|bird = that surprise]
from start import *
SUR=sys.argv.pop() if sys.argv[-1] in('pig','bird') else ''
A=[float(a) for a in sys.argv[1:]]+[0]*3;SLOW=A[0] or .35;LV=int(A[1]) or 80;SK=int(A[2])
ev('(BRC.S().sk=BRC.S().sk||{}).till=%d;1'%SK);ev('BSU.next=%s;1'%(('"'+SUR+'"') if SUR else 'null'));begin('food','Cashier',LV)
# only what is on the panel is read
Q='''JSON.stringify((()=>{const e=$("brcGame");if(!BRC.on)return{end:1};if(!e||e.hidden||!e.querySelector(".till .who"))return 0;const B=b=>{const r=b.getBoundingClientRect();return[Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]},n=t=>+(t.match(/₵(\\d+)/)||[0,0])[1],T=s=>[...e.querySelectorAll(s)];
return{say:e.querySelector(".who p").innerText,ord:T(".who .or span").map(b=>b.innerText.trim()),rep:(b=>b&&B(b))(e.querySelector('[data-g^="rep"]')),paid:T(".who .or .co").map(b=>+b.innerText),keys:T(".ks button").map(b=>[b.querySelector("span").innerText.trim(),...B(b)]),rc:T(".rc div button").length,off:T(".rc div button").map(B),sum:n(e.querySelector(".rc>p").innerText),coins:T(".ch>div:not(.gv) .co").map(b=>[+b.innerText,...B(b)]),gave:T(".gv .co").map(b=>+b.innerText),
go:(b=>b&&!b.disabled&&B(b))(e.querySelector(".go")),less:(b=>b&&B(b))(e.querySelector('[data-g^="less"]'))};})())'''
W=int(SLOW/.05);wait=0;sh=0;order=[];put=[];N=dict(clicks=0,less=0,mind=0,rep=0);said=''
def hit(p):do([['click',p[0],p[1]]]);N['clicks']+=1;step(W)
for i in range(1500):
    s=st()
    if not s.get('id'):break
    if s.get('ask') :print('ask',s['ask'],s['t']);step(20);b=max(range(1,len(s['ask'])),key=lambda j:float(s['ask'][j].split('=')[-1]));key(str(b));step(4);continue
    r=ev(Q)
    try:q=json.loads(r)
    except Exception:print('?',r[:200]);step(5);continue
    if not q:wait+=.25;step(5);order=[];continue
    if q.get('end'):break
    if q['keys']:
        if q['ord']:
            if 'parrot' in q['say']:
                if sh<9:shot('kbird');sh=9
                q['ord']=[o for o in q['ord'] if o.lower() not in q['say'].lower()]
            if q['ord']!=order:
                if order and q['say']!=said:N['mind']+=1
                order=q['ord'];said=q['say'];print(s['t'],q['say'],order,'ok',s['ok'],'bad',s['bad'],'stars',s['st'],'earned',s['earn'],'idle',round(wait,1));step(int(.6/.05)+4*len(order))
                if sh==0 and len(order)>1:shot('k1');sh=1
                continue
        if not order:
            if q['rep']:N['rep']+=1;hit(q['rep'])
            else:step(3)
            continue
        if put[:q['rc']]!=order[:q['rc']] and q['rc']:# somebody changed their mind: take it off again
            j=next(j for j in range(q['rc']) if put[j]!=order[j]);hit(q['off'][j]);put.pop(j);continue
        if q['rc']<len(order):
            k=[k for k in q['keys'] if k[0]==order[q['rc']]]
            if not k:print('no key for',order[q['rc']],[k[0] for k in q['keys']]);order=[];step(5);continue
            put=put[:q['rc']]+[order[q['rc']]];hit(k[0][1:]);continue
        if q['go']:hit(q['go']);step(4)
    else:
        d=sum(q['paid'])-q['sum']-sum(q['gave'])
        if len(q['paid'])>9 and sh<8:shot('kpig');sh=8;print('coins',q['paid'],'to pay',q['sum'])
        if sh<2 and d>0:shot('k2');sh=2
        if d<0:N['less']+=1;print('   too little',q['paid'],q['sum']);step(8);hit(q['less']);continue
        if d==0:
            if q['go']:hit(q['go']);order=[];step(4)
            continue
        c=max((c for c in q['coins'] if c[0]<=d),default=None)
        if c:hit(c[1:])
print(N,'idle',round(wait,1));print(st());step(20);shot('k3')
