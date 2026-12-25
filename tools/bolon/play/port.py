from hot import *
begin('hotel','Porter',0);walkT=0;log=0;tl=-1;same=0
while True:
    s=st()
    if not s.get('id'):break
    if s.get('ask'):key('1');step(4);continue
    if s.get('vb'):verb();continue
    # what a player would do: pick up until the hands are full, then the lift, then the room on the tag
    j=ev('''JSON.stringify((()=>{const S=BRC.on,me=BHF.bag.mine(S),up=fp.y>4,M=PM(),cap=2;const pick=M.map((m,i)=>[m,i]).filter(q=>/Pick|Catch/.test(q[0].a||""));const L=M.findIndex(m=>m.lift!=null);const near=q=>PA(q[0].p)[1];
     if(me.length<cap&&pick.length&&!up){pick.sort((a,b)=>near(a)-near(b));return{p:"PM()["+pick[0][1]+"]",w:pick[0][0].t};}
     if(!up){const c=M.findIndex(m=>m.cab);if(c>=0)return{p:"PM()["+c+"]",w:"cab"};return me.length||M[L]&&M[L].edge?{p:"PM()["+L+"]",w:"lift up"}:{w:"wait"};}
     const r=me.find(b=>!b.dn);if(r)return{room:r.r.n,w:"room "+r.r.n};if(me.length<cap&&pick.length)return{p:"PM()["+pick[0][1]+"]",w:"fetch"};return{p:"PM()["+L+"]",w:"lift down"};})())''')
    try:j=json.loads(j)
    except Exception:print(j[:300]);step(10);continue
    if j['w']=='wait':step(8);log+=.4;continue
    tgt='BHF.rooms.find(r=>r.n==%r).p.rack.p'%j['room'] if 'room' in j else '(%s||{}).p'%j['p']
    d,T=to(tgt,1.2 if 'lift' not in j['w'] else 1.0);s2=st()
    print(s['t'],j['w'],'walk',round(T,1),'d',d and d[1],'sel',s2.get('sel'),'reach',s2.get('reach'),'ok',s2.get('ok'),'bad',s2.get('bad'),'earn',s2.get('earn'))
    if s2.get('sel'):rc();step(3);same=0
    else:
        same+=1;step(6)
        if same==4:shot('b2')
        if same>10:break
    if 'lift' in j['w']:step(24)
    if log==0 and s['t']>30:shot('b1');log=.01
print('idle',log);print(st());
