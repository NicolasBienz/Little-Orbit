from start import *
def mm(dx,dy):do([['js','(()=>{const e=new MouseEvent("mousemove",{bubbles:true,movementX:%f,movementY:%f});(document.pointerLockElement||document).dispatchEvent(e);})()'%(dx,dy)]])
begin('zoo','Keeper: feeding time',0);miss=0;thr=0;hit0=0;tl=0;sh=0
while True:
    s=st()
    if not s.get('id'):break
    if s.get('ask'):key('1');step(4);continue
    j=json.loads(ev('JSON.stringify((()=>{const L=Object.values(BRC.on.x.P).sort((a,b)=>b.t/b.T-a.t/a.T)[0];return L?{ks:L.ks,k:L.k,need:L.need-L.n,b:BZP.bk.filter(k=>k===L.k).length,front:BZP.bk[0]}:null})())'))
    if not j:step(8);tl+=.4;continue
    if not j['b']:
        w=go('bzpSpt("feed").p','zoo',1.2);step(1);turn(json.loads(ev('JSON.stringify(PA(BZP.crates[2].p))'))[0]);step(2);s=st();print(s['t'],'store walk',w[1],s.get('sel'),'for',j['ks'],j['k'],'need',j['need']);rc();step(6)
        if st().get('bz','').find('Tip')<0:print('no fill scene',st());step(8);continue
        # the pointer to the right crate
        for t in range(12):
            a=json.loads(ev('JSON.stringify((()=>{const c=BZP.crates.find(c=>c.k===%s),v=c.p.clone().project(camera),A=BZP.act;return[v.x-A.x,v.y-A.y,A.x,A.y,A.say().slice(-8)]})())'%json.dumps(j['k'])))
            k=float(ev('.0022*SET.sens/100'));
            if abs(a[0])<.05 and abs(a[1])<.05:break
            mm(a[0]/k/.62,-a[1]/k/1.1);step(1)
        if not sh:shot('b1');sh=1
        for i in range(3):lc();step(5)
        rc();step(8);continue
    if j['front']!=j['k']:do([['wheel',100]]);step(2);continue
    P='bzpW(...bzpFront(%s,%s==="monkey"?0:13.6))'%(json.dumps(j['ks']),json.dumps(j['ks']))
    d=json.loads(ev('JSON.stringify(PA(%s))'%P))
    if d[1]>3:w=go(P,'zoo',2.2);print(st().get('t'),'to',j['ks'],w)
    A=json.loads(ev('JSON.stringify((()=>{const L=bzpHungry(%s).filter(a=>!a.fed&&BZE[a.k].includes(%s)).map(a=>[a.p,PA(a.p)]).sort((a,b)=>a[1][1]-b[1][1]);return L.length?[L[0][1],L[0][0].toArray()]:null})())'%(json.dumps(j['ks']),json.dumps(j['k'])))
    )
    if not A:step(6);tl+=.3;continue
    turn(A[0][0]);do([['down']]);
    for i in range(20):
        step(1,.05);q=json.loads(ev('JSON.stringify((()=>{const m=BZP.dots,M=new THREE.Matrix4();if(!m||!m.visible)return[99,0];const T=new THREE.Vector3(%f,%f,%f),me=bzpMe();let b=0;for(let i=0;i<16;i++){m.getMatrixAt(i,M);const p=new THREE.Vector3().setFromMatrixPosition(M);if(p.length()>=T.length()-.1)b=Math.max(b,p.distanceTo(me));}return[b,T.distanceTo(me)]})())'%tuple(A[1])))
        if q[0]>=q[1]:break
    if sh==1:shot('b2');sh=2
    do([['up']]);thr+=1;step(12)
    s=st();print(s.get('t'),'threw',j['k'],'d',round(A[0][1],1),'hold',i,'ok',s.get('ok'),'bad',s.get('bad'),'st',s.get('st'),'earn',s.get('earn'))
print('threw',thr,'idle',tl);print(st())
