from hot import *
begin('hotel','Housekeeping',40);tl=0;shots=0;bad=0
while True:
    s=st()
    if not s.get('id'):break
    if s.get('ask'):key('1');step(4);continue
    if s.get('vb'):
        if shots<1 and s['vb'][0]=='mash':step(6);shot('b2');shots=1
        verb();step(3);continue
    j=ev('''JSON.stringify((()=>{const M=PM().map((m,i)=>[m,i,PA(m.p)[1]]),x=BRC.on.x,up=fp.y>4;if(!up){const l=M.find(m=>m[0].lostD)||M.find(m=>m[0].lift!=null);return{i:l[1],w:l[0].t};}const lin=M.find(m=>m[0].lin),li=M.find(m=>m[0].lift!=null);if(!x.tw&&lin)return{i:lin[1],w:"linen"};if(x.lost&&li&&!M.some(m=>m[0].k&&m[0].a))return{i:li[1],w:"lift, "+x.lost.n};
     const L=M.filter(m=>m[0].k?m[0].a:m[0].d&&!m[0].lin).sort((a,b)=>(a[0].k?0:50)+a[2]-(b[0].k?0:50)-b[2]);return L.length?{i:L[0][1],w:(L[0][0].k||"room "+L[0][0].d.r.n)}:{w:"wait"};})())''')
    try:j=json.loads(j)
    except Exception:print(j[:300]);step(10);bad+=1;continue
    if j['w']=='wait':step(8);continue
    r=st()['m'][j['i']]
    d,T=to('(PM()[%d]||{}).p'%j['i'],.8 if 'room' in j['w'] else 1.0);s2=st()
    if 'room' in j['w'] and not s2.get('sel'):to('(BHF.rooms.find(r=>r.n===%s)||{p:{di:{}}}).p.di.p'%j['w'].split()[1],.5);s2=st()# in through the door
    print(s['t'],j['w'],'walk',round(T,1),'d',d and d[1],'sel',s2.get('sel'),'reach',s2.get('reach'),'ok',s2.get('ok'),'bad',s2.get('bad'),'earn',s2.get('earn'))
    if s2.get('sel'):rc();step(3)
    else:step(4);bad+=0 if 'room' in j['w'] else 1
    if 'ift' in j['w']:step(24)
    if bad>12:shot('b2');break
print(st());
