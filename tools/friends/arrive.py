"""A whole visit as the host sees it, in pictures (13zy-co-4people): the friend's rocket comes down, he climbs out, both walk, wave, chop and jump, the same moment in both pages, he goes home. In the two pages of serve.py:
   python3 -u tools/friends/serve.py WEB PORT &      python3 -u tools/friends/arrive.py PORT OUTDIR [keep]      ('keep' = the pages as they are, already on a visit)      → OUTDIR/v1_land.jpg v2_both.jpg v3_home.jpg"""
import sys,time,json,base64,io,urllib.request
from PIL import Image,ImageDraw
P=int(sys.argv[1]);OUT=sys.argv[2].rstrip('/');KEEP='keep'in sys.argv;T0=time.time();ROOT=__file__.rsplit('/',3)[0]
def post(path,data='',t=280):return urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}{path}',data=data.encode(),method='POST'),timeout=t).read().decode()
def run(path,js,t):
    v=post(path,js,t).strip().strip("'\"")
    if v.startswith('EXC'):print('   THREW',js[:60],'·',v[:200],flush=True)
    return v
a=lambda js,t=280:run('/eval',js,t);b=lambda js,t=280:run('/b/eval',js,t)
def say(*x):print(f'{time.time()-T0:6.1f}',*x,flush=True)
def until(f,js,secs=60):
    e=time.time()+secs
    while time.time()<e:
        if f(js).lower()=='true':return True
        time.sleep(.3)
    say('   waited',secs,'s for',js[:80],f("[CO.st,CO.why,here(),flight?flight.t.toFixed(2):'-',LND.on,!!rkInside].join(' ')"));return False
def img(u):return Image.open(io.BytesIO(base64.b64decode(u.split(',',1)[1]))).convert('RGB')if u.startswith('data')else Image.new('RGB',(300,220),'#c33')
def sheet(rows,name):
    w=max(sum(i.width+4 for _,i in r)for r in rows);h=sum(max(i.height for _,i in r)+20 for r in rows);S=Image.new('RGB',(w,h),'white');d=ImageDraw.Draw(S);y=0
    for r in rows:
        x=0
        for t,i in r:d.text((x+4,y+4),t,fill='black');S.paste(i,(x,y+18));x+=i.width+4
        y+=max(i.height for _,i in r)+20
    S.save(f'{OUT}/{name}.jpg',quality=88);say('  ',f'{OUT}/{name}.jpg',S.size)
def step(n=2,dt=.04):
    for i in range(n):a(f'TWOCLK({dt})');b(f'TWOCLK({dt})')
CLOCK="window.TWO_T=COP.now();COP.now=()=>window.TWO_T;window.TWOCLK=dt=>{window.TWO_T+=dt*1000;STEP(1,dt);return 1;};1"
def tools(f,L):
    for n in L:f(open(f'{ROOT}/{n}',encoding='utf-8').read())
BASE=['tools/party/two.js','tools/worlds/go.js','tools/lead/fast.js','tools/friends/world.js','tools/items/lot.js','tools/friends/mirror.js','tools/friends/both.js']
if not KEEP:
    post('/reload');tools(a,BASE);a('FAST(0);1');say('A',a("FRDsmall('Pebble')"));post('/b/open');tools(b,BASE);b('FAST(0);1');say('B',b("FRDsmall('Cobble')"))
    b("Object.assign(TOON.cfg,{lskin:'#e2a878',lshoe:'#2f6fd0',wear:CLO.clean({hat:['cowboy',''],coat:['denimjacket',''],bottom:['jeans',''],shoes:['cowboyboots','']},1)});TOON.av.root.removeFromParent();TOON.av=null;1")
    # the host's clock stops the moment he hears that a rocket has landed
    a("window.GOTRK=null;{const r0=COP.rocket;COP.rocket=function(id,r,fly){const v=r0.apply(this,arguments);if(fly&&r){window.GOTRK=[id,r.p,r.f,r.v];FRDlive(0);}return v;};}1")
    a('CO.open()');until(a,"CO.st==='open'",20);c=a('CO.see().code');b(f"LINE_WIRE.search=9e4;CO.visit('{c}')");a('FRDlive(2)');b('FRDlive(4)');say('he flies off, code of',len(c),'letters')
    until(a,'!!window.GOTRK',150);say('the host hears of a rocket',a('JSON.stringify(GOTRK)')[:120])
    # the host turns to it, his own window's picture and one from nearer
    a("(()=>{const V=THREE.Vector3,p=new V(...GOTRK[1]).normalize();window.RKQ=p;let s=p.clone().applyAxisAngle(basisAt(p)[0],9/R).normalize();for(let i=0;i<24;i++){const q=p.clone().applyAxisAngle(basisAt(p)[0].clone().applyAxisAngle(p,i*.262),9/R).normalize();if(waterDist(q)>1&&!(fpBlocked(q,groundH(q))>0)){s=q;break;}}fp.p.copy(s);fp.y=groundH(s);fp.vy=0;fp.up&&fp.up.copy(s);const f=p.clone().sub(s);f.addScaledVector(s,-f.dot(s)).normalize();fp.f.copy(f);fp.tp=true;fp.pitch=.12;lastP.copy(fp.p);const f2=f.clone().negate();f2.addScaledVector(p,-f2.dot(p)).normalize();window.RKM=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V().crossVectors(p,f2),p.clone(),f2));return 1;})()")
    SH="(()=>{const c=ECHO.shot(RKQ.clone().multiplyScalar(R+groundH(RKQ)),RKM,{w:300,h:360,dist:8.5,up:1.6,at:2.7,ang:.45,fov:52},[]);return c.toDataURL('image/jpeg',.9);})()";L=[];t=0
    a(SH)
    for w in(2.2,2.6,3.0,3.4,3.7,4.6):
        while t<w-.001:a('STEP(1,.05);1');t+=.05
        L.append((f'{w} s after he landed',img(a(SH))))
    sheet([L[:3],L[3:]],'v1_land')
    b("FRDlive(4);1");until(b,"CO.st==='there'&&!LND.on&&!flight",100);b('if(rkInside)exitRocket();1');until(b,'!rkInside&&!!fp&&!fp.inRocket&&!fp.dive',30);b('FRDlive(0)');say('he has climbed out · his clothes still to be cut at the host:',a("JSON.stringify((COP.P.get('1')||{}).wq&&COP.P.get('1').wq.length)"))
    # from the first frame he is seen in: has he got his things on?
    a(CLOCK);b(CLOCK);L=[]
    for i in range(30):
        step(1);v=a("(()=>{const X=COP.P.get('1');return X&&X.T&&X.k>.02?(X.T.clK&&X.T.clK.length>9?'dressed':'BARE'):'not yet';})()");L.append(v)
        if v=='dressed'and i>3:break
    say('frame by frame:',' '.join(f'{L.count(k)}x {k}'for k in dict.fromkeys(L)))
else:a('FRDlive(0);1');b('FRDlive(0);1')
# both to a free place, face to face
if KEEP:a(CLOCK);b(CLOCK)
SPOT=a("(()=>{const V=THREE.Vector3,h=fp.p.clone();for(let i=0;i<600;i++){const q=h.clone().applyAxisAngle(basisAt(h)[i%2],(3+i*.12)/R*(i%4<2?1:-1)).normalize();if(waterDist(q)>4&&!(fpBlocked(q,groundH(q))>0)&&Object.values(state.items).every(r=>!r.p||new V(...r.p).normalize().distanceTo(q)*R>3.2))return JSON.stringify(q.toArray());}return'[0,1,0]';})()")
PUT="(()=>{const V=THREE.Vector3,c=new V(...%s),x=basisAt(c)[0],p=c.clone().addScaledVector(x,%s/R).normalize(),f=x.clone().multiplyScalar(%s);f.addScaledVector(p,-f.dot(p)).normalize();window.SPQ=c;fp.p.copy(p);fp.y=groundH(p);fp.vy=0;fp.up&&fp.up.copy(p);fp.f.copy(f);fp.tp=true;fp.pitch=0;lastP.copy(p);keys.clear();return 1;})()"
a(PUT%(SPOT,-1.1,1));b(PUT%(SPOT,1.1,-1));step(14)
V="(()=>{const c=SPQ,x=basisAt(c)[0],z=new THREE.Vector3().crossVectors(x,c).normalize(),q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(c,z),c.clone(),z));const cv=ECHO.shot(c.clone().multiplyScalar(R+groundH(c)),q,{w:420,h:300,dist:%s,up:1.3,at:.85,ang:%s,fov:42},[]);dispatchEvent(new Event('resize'));return cv.toDataURL('image/jpeg',.9);})()"
def both(label,dist=5,ang=0):return[(label+' · at the host',img(a(V%(dist,ang)))),(label+' · at his friend',img(b(V%(dist,ang))))]
a(V%(5,0));b(V%(5,0));rows=[both('they meet')]
a("CO.say('Hello, come in');1");b("CO.say('Nice planet');1");step(12);r=both('they talk');rows.append(r)
b("profile.res.axe=1;profile.hot=['axe',null,null,null,null,null];profile.hotSel=0;hotSig='';renderHot();1");step(16);b("toolClick();1");step(8);rows.append(both('he swings the axe'))
a("emoteGo();1");b("keys.add('Space');1");step(5);b("keys.clear();1");step(3);rows.append(both('one waves, one jumps'))
step(20);sheet([r+s for r,s in zip(rows[::2],rows[1::2])],'v2_both')
say('at the host',a('BOTHP.now()')[:420]);say('at his friend',b('BOTHP.now()')[:420])
say('the same clothes at both:',a("JSON.stringify(COP.P.get('1').T.clK)")==b("JSON.stringify(TOON.av.clK)"))
# he goes home: seen by the host
a("window.WENT=0;{const r0=COP.rocket;COP.rocket=function(id,r,fly){if(fly&&!r){window.WENT=1;FRDlive(0);}return r0.apply(this,arguments);};}1");a("(()=>{if(window.RKM)return 1;const p=[...CO.P.values()].find(q=>q.rk);window.RKQ=new THREE.Vector3(...p.rk.p).normalize();const f=basisAt(RKQ)[0];window.RKM=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(RKQ,f),RKQ.clone(),f.clone()));return 1;})()")
SH="(()=>{const c=ECHO.shot(RKQ.clone().multiplyScalar(R+groundH(RKQ)),RKM,{w:300,h:360,dist:8.5,up:1.6,at:2.7,ang:.45,fov:52},[]);dispatchEvent(new Event('resize'));return c.toDataURL('image/jpeg',.9);})()";L=[('before',img(a(SH)))]
a('COP.now=()=>performance.now();FRDlive(1)');b('COP.now=()=>performance.now();CO.home();FRDlive(4)');ok=until(a,'!!window.WENT',90);say('he goes home',ok);t=0
for w in(.7,1.1,1.5,1.9,2.4):
    while t<w-.001:a('STEP(1,.05);1');t+=.05
    L.append((f'{w} s',img(a(SH))))
sheet([L[:3],L[3:]],'v3_home')
until(b,'!COV.on&&!flight&&!LND.on',90);a('FRDlive(4)');time.sleep(2);a('FRDlive(0)');b('FRDlive(0)');say('left over at the host:',a("JSON.stringify([COP.P.size,COP.G.children.length,!!COP.G.parent,!!document.getElementById('coNames')])"),'at his friend:',b("JSON.stringify([COP.P.size,COP.G.children.length,!!COP.G.parent,!!document.getElementById('coNames')])"))
for w in('/errs','/b/errs'):
    e=[l for l in post(w).split('\n')if l.strip()and'404'not in l]
    if e:say('page errors',w,' || '.join(e[-4:])[:900])
print('DONE')
