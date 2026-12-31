# the menu card out in the world, by hand (player's build): UP_PORT=8783 python3 menu_world.py [out] [case ...]   after lot.js, house.js, menu.js, start.js
# cases: aim (right click on a table card, the chalkboard, the host's stand) · goal ("Write your own menu" played through) · two (one near, one away, a card each) · host (RMC.host: somebody else's card is what is drawn) · floors (tables upstairs; loads storeys.js)
import json,os,sys,urllib.request
P=os.environ.get('UP_PORT','8783');OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp';CASES=sys.argv[2:] or ['aim','goal','two','host','floors'];bad=[]
def post(p,b):return urllib.request.urlopen(urllib.request.Request('http://localhost:%s%s'%(P,p),data=b.encode()),timeout=170).read()
def ev(c):
    r=post('/eval',c).decode()
    if r.startswith('EXC'):sys.exit(r[:700])
    return r
js=lambda c:json.loads(ev('JSON.stringify(%s)'%c))
def hand(*L):
    r=post('/hand',json.dumps(L)).decode()
    if r!='ok':bad.append(r);print('!!',r)
def shot(n):open('%s/%s.jpg'%(OUT,n),'wb').write(post('/shot',''))
def ck(n,ok,x=''):
    print('ok ' if ok else 'BAD',n,x,flush=True)
    if not ok:bad.append(n)
SK=lambda *a:ev('profile.skills=%s;1'%json.dumps({k:1 for k in a}))
W,H=960,540;post('/size','960,540')
def look(at,frm):
    ev("fp.p.copy(%s).normalize();fp.y=RSL.V.floor(fp.p);STEP(4,.03);1"%frm)
    for k in range(6):ev("(()=>{aimCenter();const u=fp.p,a=%s.clone().sub(ray.ray.origin).normalize(),d=ray.ray.direction,g=v=>v.clone().addScaledVector(u,-v.dot(u)).normalize(),x=g(d),y=g(a);const w=Math.atan2(new THREE.Vector3().crossVectors(x,y).dot(u),x.dot(y));fp.f.applyAxisAngle(u,w).normalize();fp.pitch+=Math.asin(a.dot(u))-Math.asin(d.dot(u));STEP(3,.03);return 1})()"%at)
def click(n,at,frm):
    look(at,frm);tip=js('$("bpTip").textContent');shot('w-'+n.replace(' ','_'));hand(['down',W//2,H//2,'right'],['up',W//2,H//2,'right']);ck('right click on '+n,js('RMC.isOpen()') and 'Write the menu' in tip,tip);hand(['key','Escape'])
    if js('!$("menuWrap").hidden'):bad.append('Esc menu');ev('closeMenu();1')
UP='.clone().addScaledVector(fp.p,%s)'
SK('fd1','fd2','fd3');ev('START({cook:1,waiter:1,cashier:1,dish:1},{food:200});SET.vol=0;fp.tp=false;RUN(6);1')
if 'aim' in CASES:
    # nobody there who wants something: that would come first
    SK('fd1','fd2','fd3','k3');ev('PUT("rqhost",4.7,6.6,1);DONE&&DONE();1');ev('SETTLE();rslOpenSet(false);RUN(90);1')
    ev("window.TC=()=>{const r=[];RSL.root.traverse(o=>{if(o.isInstancedMesh&&o.material.emissiveIntensity===.16){const m=new THREE.Matrix4();for(let i=0;i<o.count;i+=2){o.getMatrixAt(i,m);r.push([new THREE.Vector3().setFromMatrixPosition(m),new THREE.Vector3(0,0,1).transformDirection(m)]);}}});return r};1")
    ck('a card on every table',js('TC().length')==js('new Set(RSL.V.seats.map(s=>s.tk)).size'))
    click('a table card','TC()[0][0]','TC()[0][0].clone().addScaledVector(TC()[0][1],-1.1)')
    ck('the chalkboard stands',js('!!RSL.chalk'));click('the chalkboard','RSL.chalk.g.position'+UP%.6,'RSL.chalk.g.position.clone().addScaledVector(new THREE.Vector3(0,0,1).transformDirection(RSL.chalk.g.matrixWorld),1.7)')
    ck("the host's stand is known",js('!!(RXB.X(RSL.V)&&RXB.X(RSL.V).host[0])'))
    h='RXB.X(RSL.V).host[0]';click("the host's stand",h+'.o.getWorldPosition(new THREE.Vector3())'+UP%.8,h+'.o.localToWorld(new THREE.Vector3(0,0,1.5))')
if 'goal' in CASES:
    SK('fd1','fd2');ev('START({cook:1,waiter:1,cashier:1,dish:1},{food:200});profile.newHome=1;bzG().s=1;for(const s of BZV.STEP)bzG().d[s[0]]=s[0]==="mgmc"?0:1;delete bzG().d.mgmc;1') if js('typeof bzG')=='function' else None
    ev('(()=>{const G=profile.bzg=profile.bzg||{d:{}};G.d=G.d||{};G.s=1;for(const s of BZV.STEP)if(s[0]!=="mgmc")G.d[s[0]]=1;delete G.d.mgmc;profile.newHome=profile.newHome||1;STEP(20,.05);return 1})()')
    ck('it is the goal now',js('BZV.stepNow()&&BZV.stepNow()[0]')=='mgmc',js('BZV.stepNow()[2]()'));m=js('state.credits');ev('rslOpen();1');hand(['step',3],['press','#rstPan [data-f=card]'],['press','#rmcPan [data-f="cl:"]'])
    for i in range(5):
        d=js('rslMenuAll().filter(i=>!RMC.list().includes(i)&&KC_OF[i]!=="micro")')[0]
        if i==4:ck('four dishes are not enough',not js('!!profile.bzg.d.mgmc'))
        hand(['press','#rmcPan .sl[data-d=%s]'%d])
    ev('STEP(25,.05);1');c=js('state.credits');ck('five: done and paid',js('!!profile.bzg.d.mgmc') and c-m>=200,[m,c]);hand(['key','Escape'],['key','Escape'])
if 'two' in CASES:
    SK('fd1','fd2','fd3');ev('START({cook:2,waiter:2,cashier:1,dish:1},{food:400});1')
    r=js('''(()=>{const A=rslSave(),w=here()==='nhome'?'store':'nhome';RUN(3);const B=profile.rst[w]=JSON.parse(JSON.stringify(A));B.k=B.k||A.k;B.day={...B.day,guests:0,served:0,takings:0,tips:0};B.sold={};B.open=1;A.sold={};
      A.mc={d:['f_pizza','f_salad','f_pancakes'],a:0,l:'deco'};B.mc={d:['f_ramen','f_churros','f_empanadas'],a:0,l:'chalk'};A.price={f_pizza:150};B.price={f_ramen:170};RSL.V.G.length&&RUN(150);A.sold={};const t0=A.day.served;
      RUN(400,.05,()=>awTick(.05));return{near:Object.keys(A.sold),away:Object.keys(B.sold),n:[A.day.served-t0,B.day.served],shown:[RMC.shown().look,RMC.shown(w).look,RMC.shown(w).lines.map(d=>d.id+d.price)],a:A.mc,b:B.mc}})()''')
    ck('near only its own card',r['near'] and set(r['near'])<={'f_pizza','f_salad','f_pancakes'},r['near']);ck('away only the other one',r['away'] and set(r['away'])<={'f_ramen','f_churros','f_empanadas'},r['away']);ck('both serve',min(r['n'])>3,r['n']);ck('looks, prices and cards stay apart',r['shown'][:2]==['deco','chalk'] and 'f_ramen170' in r['shown'][2] and r['a']['a']==0 and len(r['b']['d'])==3,r['shown'])
    ev('delete profile.rst[here()==="nhome"?"store":"nhome"];1')
if 'host' in CASES:
    ev('START({cook:1,waiter:1,cashier:1,dish:1},{food:200});RUN(3);window.OWN=JSON.stringify(rslSave().mc);RMC.host=w=>({title:"Somebody else’s",look:"diner",hot:"f_pizza",lines:[{id:"f_pizza",s:"m",n:"Pizza",price:144,out:0},{id:"f_salad",s:"s",n:"Garden salad",price:99,out:1},{id:"f_shake",s:"k",n:"Milkshake",price:81,out:0}]});RUN(5);1')
    look('RSL.V.board.clone()','RSL.V.queue[0].p.clone().addScaledVector(RSL.V.queue[0].f,-1.1)');shot('w-host');look('RSL.chalk.g.position'+UP%.6,'RSL.chalk.g.position.clone().addScaledVector(new THREE.Vector3(0,0,1).transformDirection(RSL.chalk.g.matrixWorld),1.7)');shot('w-hostchalk')
    ck("the host's card is shown, his own untouched",js('RMC.shown().title')=='Somebody else’s' and js('JSON.stringify(rslSave().mc)===OWN'));ev('RMC.host=null;RUN(3);1');ck('and his own again',js('RMC.shown().title')!='Somebody else’s')
if 'floors' in CASES:
    post('/eval',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'storeys.js')).read());print(ev('STOREY("two")+" "+SETTLE()')[:300]);ev('STOREY("two");RUN(20);1')
    r=js('''(()=>{const V=RSL.V,S=rslSave(),L={},hid=[];let I=null;RSL.root.traverse(o=>{if(o.isInstancedMesh&&o.material.emissiveIntensity===.16)I=o;});const lv=new Set(V.seats.map(s=>V.lev(s.p)));const vis=()=>{const m=new THREE.Matrix4();let n=0;for(let i=0;i<I.count;i+=2){I.getMatrixAt(i,m);if(m.getMaxScaleOnAxis()>.5)n++;}return n;};const all=vis();RUN(300);return{lv:[...lv],all,tables:new Set(V.seats.map(s=>s.tk)).size,served:S.day.served,off:Object.keys(S.sold||{}).filter(i=>!RMC.list(S).includes(i)&&!S.mc.a),board:!!V.board,err:RSL.err||0}})()''')
    ck('cards on the tables of every storey',r['all']==r['tables'] and max(r['lv'])>=1,r);ck('and it serves upstairs',r['served']>3 and not r['err'])
print('page errors:',[l for l in post('/errs','').decode().split('\n') if '404' not in l]);print('ALL OK' if not bad else 'BAD: %s'%bad)
