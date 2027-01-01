"""What a friend sees of somebody who drives and rides, in the two pages of serve.py: the host's car and hoverboard, the guest's hoverboard. For each: does the thing go where it goes at home, does the rider stay on it, how even is it, what stands there afterwards.
   python3 -u tools/friends/serve.py WEB PORT &      python3 -u tools/friends/rides.py PORT [OUTDIR for pictures] [car board guest]      a guest who is there already stays"""
import sys,os,json,time
H=os.path.dirname(os.path.abspath(__file__));P=sys.argv[1];A=sys.argv[2:];OUT=next((x for x in A if'/'in x),None);ONLY=[x for x in A if'/'not in x]
sys.argv=[sys.argv[0],P];g={'__name__':'visit','__file__':os.path.join(H,'visit.py')};exec(compile(open(g['__file__'],encoding='utf-8').read().split('\n@case')[0],'visit.py','exec'),g);a,b,post,until,visit,out=[g[k]for k in('a','b','post','until','visit','out')]
bad=[]
def ok(n,c,more=''):
    print('ok  ' if c else 'FAIL',n,more,flush=True)
    if not c:bad.append(n)
# RDK(f): f() = [[x,y,z] of the thing, [x,y,z] of the rider] in metres, kept with the time after every frame
TRK="""(()=>{if(window.RDK)return 1;window.RDK=f=>{const L=window.RDL=[];window.RDF=f;};window.RDT=()=>{if(!window.RDF)return;let q=null;try{q=window.RDF();}catch(e){window.RDE=String(e.stack).slice(0,300);}if(q&&q[0])window.RDL.push([performance.timeOrigin+performance.now(),...q]);};CO.tick.push(()=>window.RDT());return 1;})()"""
M="const m=p=>p?[p.x,p.y,p.z].map(v=>+v.toFixed(3)):null;"
def look(h,s,car=True):
    """h: at home, s: as the friend sees it. Each place he shows is looked for on the way it went at home"""
    d=lambda p,q:sum((x-y)**2 for x,y in zip(p,q))**.5
    way=sum(d(h[i][1],h[i-1][1])for i in range(1,len(h)));E=[];LAG=[]
    for t,p,_ in s:
        c=[(d(p,q[1]),t-q[0])for q in h if-50<t-q[0]<1500]
        if c:e=min(c);E.append(e[0]);LAG.append(e[1])
    st=[d(s[i][1],s[i-1][1])/max(1,s[i][0]-s[i-1][0])*1000 for i in range(1,len(s))];mv=[v for v in st if v>.3];mid=sorted(mv)[len(mv)//2]if mv else 0
    sit=[d(p,r)for t,p,r in s if r];sit0=[d(p,r)for t,p,r in h if r];E.sort();LAG.sort()
    return dict(way=round(way,1),frames=len(s),off=round(E[len(E)*95//100],2)if E else None,lag=round(LAG[len(LAG)//2])if LAG else None,speed=round(mid,1),still=sum(v<.05 for v in st),jump=round(max(st)/mid,1)if mid else None,home=round(max(d(h[i][1],h[i-1][1])/max(1,h[i][0]-h[i-1][0])*1000 for i in range(1,len(h)))/mid,1)if mid else None,seat=[round(min(sit),2),round(max(sit),2)]if sit else None,seat0=[round(min(sit0),2),round(max(sit0),2)]if sit0 else None)
def shot(w,n):
    if OUT:
        import urllib.request;os.makedirs(OUT,exist_ok=True);open(os.path.join(OUT,n),'wb').write(urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}{w}/shot',data=b'',method='POST')).read())
# he who watches stands m metres from the point p (world), on dry land where there is some, and looks at it
WATCH="(()=>{const p=%s,c=p.clone().normalize();let b=null;for(let i=0;i<16;i++){const q=c.clone().applyAxisAngle(basisAt(c)[0].clone().applyAxisAngle(c,i*2.4),%s/R);b=b||q;if(waterDist(q,state.water)>1.5){b=q;break;}}TPME(b,{at:p});return 1})()"
def track(home,there,secs,keys):
    """keys(True/False): the rider starts and stops"""
    home(TRK);there(TRK);home('window.RDL=[];1');there('window.RDL=[];1');keys(True);time.sleep(secs);keys(False);time.sleep(1.2);h=json.loads(home('JSON.stringify(RDL)'));s=json.loads(there('JSON.stringify(RDL)'));e=home('window.RDE||""')+there('window.RDE||""')
    if e:print('     ',e)
    if os.environ.get('LEAPS'):   # the largest steps from one picture to the next: at what moment, after how many ms, how far; and the pictures around the largest
        for n,L in(('home',h),('friend',s)):
            q=[(round(L[i][0]-L[0][0]),round(L[i][0]-L[i-1][0],1),round(sum((x-y)**2 for x,y in zip(L[i][1],L[i-1][1]))**.5,2))for i in range(1,len(L))];big=sorted(range(len(q)),key=lambda i:-q[i][2]/max(1,q[i][1]))[:4];print('     ',n,'leaps',[q[i]for i in big],'around the largest',q[max(0,big[0]-4):big[0]+4])
    return h,s
there=False
try:there=b("typeof COV!=='undefined'&&COV.on&&CO.st==='there'?1:0")=='1'
except Exception:pass
if there:a("if(CAR.on)carLeave();if(BOARD.ride)boardOff();1");b("if(BOARD.ride)boardOff();1");g['live'](2)
else:
    g['setup']();a("Object.keys(state.items).forEach(k=>{const r=state.items[k];if(r.p&&!r.lot&&r.type!=='wreck')delete state.items[k];});state.wild=null;rebuild();commit();1")
    key=a("(()=>{const c=new V3(0,1,.2).normalize(),e=basisAt(c),k='icar1';state.items[k]={type:'beetle',p:c.toArray(),f:e[0].toArray()};addObj('items',k,state.items[k]);commit();return k})()")
    g['live'](2);ok('the guest is there',visit());out()
for f in(a,b):f(TRK)
near="(()=>{const o=objs.items.get('icar1')||{position:new V3(0,R,0)},c=o.position.clone().normalize(),e=basisAt(c);if(!fp)enterFP(c,null);fp.p.copy(c).addScaledVector(e[0],%s/R).addScaledVector(e[1],%s/R).normalize();fp.y=0;fp.vy=0;fp.f.copy(c).addScaledVector(fp.p,-c.dot(fp.p)).normalize();return 1})()"
if not ONLY or'car'in ONLY:
    a(near%(0,3));b(near%(7,2));until(b,"!!objs.items.get('icar1')&&!!objs.items.get('icar1').userData.car",'true',30);until(a,"!!objs.items.get('icar1').userData.car",'true',30)
    a("carEnter('icar1');1");ok('he gets in',until(a,"!!CAR.on&&CAR.on.ph==='drive'",'true',30));f="RDK(()=>{%sconst o=objs.items.get('icar1');o.updateMatrixWorld(true);%s});1"
    a(f%(M,"return[m(o.position),null]"));b(f%(M,"const q=COP.at('h');return[m(o.position),q?m(q.p.clone().multiplyScalar(R+(q.y||0))):null]"))
    h,s=track(a,b,7,lambda on:a("keys.%s('KeyW');1"%('add'if on else'delete')));r=look(h,s);print('      car',r);ok('his car drives at the friend\'s',r['way']>8 and r['off']is not None and r['off']<.6,r['off']);ok('   evenly',r['jump']is not None and r['jump']<max(4,1.3*r['home']) and r['still']<r['frames']*.5,[r['jump'],r['still'],r['frames']]);ok('   he sits in it',r['seat']and r['seat'][1]-r['seat'][0]<.7,r['seat'])
    b(WATCH%("(()=>{const o=objs.items.get('icar1'),q=o.position.clone();return q.addScaledVector(q.clone().normalize(),.6)})()",5.5));g['still']();b('STEP(3,.03);1');shot('/b','car.jpg');g['live'](2)
    a('carLeave();1');until(a,'!CAR.on','true',10);time.sleep(1.5);q="JSON.stringify([state.items.icar1.p,state.items.icar1.f].flat().map(v=>+v.toFixed(5)))";ok('he gets out: it stands in the same place',a(q)==b(q),a(q)+' '+b(q));print('      as drawn',b("(()=>{const o=objs.items.get('icar1');return +(o.position.clone().normalize().angleTo(new V3(...state.items.icar1.p).normalize())*R).toFixed(3)})()"),'m off')
def ride(me,he,who,n):
    me("profile.res.hoverboard=1;1");me("(()=>{const h=HB_SEL;return 1})()"if 0 else'1');k=me("(()=>{const b=Object.keys(state.items).length;return typeof boardRide+' '+boardRide()})()");ok(n+': rides',until(me,'!!BOARD.ride','true',10),k)
    me("RDK(()=>{%sreturn[m(fp.p.clone().multiplyScalar(R+fp.y)),null]});1"%M);he("RDK(()=>{%sconst q=COP.at('%s');return[q?m(q.p.clone().multiplyScalar(R+(q.y||0))):null,null]});1"%(M,who))
    h,s=track(me,he,5,lambda on:me("keys.%s('KeyW');1"%('add'if on else'delete')));r=look(h,s);print('     ',n,r);ok('   where he goes',r['way']>8 and r['off']is not None and r['off']<.6,r['off']);ok('   evenly',r['jump']is not None and r['jump']<max(4,1.3*r['home']),[r['jump'],r['still'],r['frames']])
    he(WATCH%("(()=>{const q=COP.at('%s');return q.p.clone().normalize().multiplyScalar(R+(q.y||0)+.9)})()"%who,4));g['still']();he('STEP(3,.03);1');shot('/b'if he is b else'',n.replace(' ','-')+'.jpg');g['live'](2)
    c="Object.values(state.items).filter(r=>r.type==='hoverboard').length";print('      boards while riding: his own game',me(c),'· the other',he(c),'· drawn',he("(()=>{let n=0;scene.traverse(o=>{if(o.userData&&o.userData.board&&o.visible){let p=o,v=true;while(p){v=v&&p.visible;p=p.parent;}if(v)n++;}});return n})()"));me('boardOff();1');time.sleep(1.5);ok('   off: nothing is left',me(c)=='0'and he(c)=='0',me(c)+' '+he(c))
if not ONLY or'board'in ONLY:ride(a,b,'h','host on his board')
if not ONLY or'guest'in ONLY:ride(b,a,'1','guest on his board')
time.sleep(1);g['still']();a('FRDsend();1');time.sleep(.5);print('      differences:',b('FRDdiff()')[:300]or'none');ok('no errors',g['errs']()in(0,None,True)or not post('/b/errs').strip());print('ALL GOOD'if not bad else'BAD: '+', '.join(bad))
