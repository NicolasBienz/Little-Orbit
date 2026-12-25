from start import *
begin('store','The till',int((sys.argv+['40'])[1]));M='PM()[0]&&PM()[0].p';print(go(M,'store',1.4));rc();step(10)
# reads the panel as a player would: dots = weight; change = due
Q='''JSON.stringify((()=>{const N=BRC.on&&BRC.on.x&&BRC.on.x.cur;if(!N||N.done||!$("brcGame")||$("brcGame").hidden)return 0;return N.tst==="pack"?{g:N.gs.map((g,i)=>[i+1,g.n,g.w,N.bag.includes(i)]),n:N.name}:{due:N.pay-TLsum(),chg:N.chg,coins:[...document.querySelectorAll("#brcGame .ch button")].map(b=>+b.innerText.replace(/.*₵/s,""))};})())'''
ev('window.TLsum=()=>BRC.on.x.cur.gs.reduce((a,g)=>a+g.p,0);1')
wait=0;log=[];sh=0;last=None
for i in range(700):
    s=st()
    if not s.get('id'):break
    if s.get('ask'):print(s['ask'],s['t']);step(16);b=max(range(1,len(s['ask'])),key=lambda j:float(s['ask'][j].split('=')[-1]));key(str(b));step(4);continue
    r=ev(Q)
    try:q=json.loads(r)
    except Exception:print(r[:200]);step(5);continue
    if not q:wait+=.25;step(5);continue
    if 'g' in q:
        L=[g for g in q['g'] if not g[3]]
        if not L:step(4);continue
        if last!=q['n']:last=q['n'];print(s['t'],q['n'],q['g'],'waited',round(wait,1),'ok',s['ok'],'stars',s['st'],'earned',s['earn']);step(16)
        if sh==0:shot('b1');sh=1
        g=max(L,key=lambda g:g[2]);key(str(g[0]));step(8)
    else:
        d=q['due']-q['chg']
        if sh==1:shot('b2');sh=2
        if d<=0:step(4);continue
        c=[(v,k+1) for k,v in enumerate(q['coins']) if v<=d]
        if not c:print('no coin',q);step(5);continue
        key(str(max(c)[1]));step(8)
print('waited',wait);print(st());step(20);shot('b3')
