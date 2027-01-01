"""The flight to a friend and home again, case by case (src/js/13zy-co-3visit.js), in the two pages of serve.py: page A is the host on a small planet of his own ('Pebble'), page B the guest ('Cobble', with a rocket that flies). After every case the guest's own game must be as before.
   python3 -u tools/friends/serve.py WEB PORT &  (WEB serves a test build made with DEV=0)      python3 -u tools/friends/visit.py PORT [setup] [walk close sent cut back early menu away late ...]      no names: all. 'setup' = both pages anew first."""
import sys,time,json,urllib.request
P=int(sys.argv[1]);NAMES=sys.argv[2:];T0=time.time();ROOT=__file__.rsplit('/',3)[0];OUT='/tmp'
def post(path,data='',t=280):return urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}{path}',data=data.encode(),method='POST'),timeout=t).read().decode()
PY={'True':'true','False':'false','None':'null'};a=lambda js,t=280:(lambda v:PY.get(v,v))(post('/eval',js,t).strip());b=lambda js,t=280:(lambda v:PY.get(v,v))(post('/b/eval',js,t).strip())
def say(*x):print(f'{time.time()-T0:6.1f}',*x,flush=True)
def until(f,js,want='true',secs=60,step=.5):
    e=time.time()+secs;v=None
    while time.time()<e:
        v=f(js)
        if v==want:return True
        time.sleep(step)
    say('   waited',secs,'s for',js[:90],'· it is',v[:200] if v else v);return False
def tools(f):
    for n in['tools/party/two.js','tools/worlds/go.js','tools/lead/fast.js','tools/friends/world.js']:f(open(f'{ROOT}/{n}',encoding='utf-8').read())
    f('FAST(0);1')
def setup1():post('/b/open');tools(b);say('B',b("FRDsmall('Cobble')"))
def setup():
    post('/reload');tools(a);say('A',a("FRDsmall('Pebble')"));post('/b/open');tools(b);say('B',b("FRDsmall('Cobble')"))
STATE="[CO.st,here(),flight?flight.dest+' '+flight.t.toFixed(2):'-',LND.on,!!rkInside,STORE.lock,COV.on,COV.lost,CO.why].join(' ')"
def live(k=4):a(f'FRDlive({k})');b(f'FRDlive({k})')
def still():a('FRDlive(0)');b('FRDlive(0)')
def differ(x,y,p='',L=None):
    L=[] if L is None else L
    if x==y or len(L)>60:return L
    if isinstance(x,dict)and isinstance(y,dict):
        for k in sorted(set(x)|set(y)):differ(x.get(k),y.get(k),p+'.'+k,L)
    elif isinstance(x,list)and isinstance(y,list)and len(x)==len(y):
        for i,(u,v)in enumerate(zip(x,y)):differ(u,v,p+'.%d'%i,L)
    else:L.append(p+': '+json.dumps(x)[:60]+' > '+json.dumps(y)[:60])
    return L
# what goes on by the clock, or is written at every save and landing (the rocket stands where it came down; the first flight of all makes the other worlds)
import re
OK=re.compile(r'\.(savedAt|hvT|hvO|onS|t0|fbatt.*|xpV|at|upd)(:|\.)|\.loc\b|\.visited|\.tele\.|\.fresh\.|\.needs\.|\.ckSeen|\.tripN|\.trips|\.landing|\.landF|\.hp\b|\.hotSeen|\.diary|\.myrocket\.|\.pins\.\d+\.p\b|^\.neon-orbit-[a-z]+-v1(-\d+)?: null > \{|\.pw\.mecharis\.f: null|\.pw\.[a-z]+: null > \{|\.eco: null|\.ach: null > \{"hoboom"|\.pw\.\w+\.\w+: null > \{\}|\.bag: null > \[null|\.res\.\w+: null > 0$|\.worlds\.\d+\.level: null > 0$')
def before():
    b("if(typeof saveProfile==='function'&&!STORE.lock){saveProfile();if(here()==='home')flush();if(state.visit==='nhome'){state.savedAt=Date.now();STORE.set(WORLDS.nhome.key,state);}}1");return json.loads(b('FRDown()')),b('ORB_ORDER.join()')
def own(L):
    """without what he gets at home in this test: 60 XP for his first landing ever on that planet, and what a new page of his own Diary pays (13zy-discover-xp: his monkey 15)"""
    N=lambda k:sum(int(m[2])-int(m[1])for m in(re.match(r'\.neon-orbit-profile\.'+k+r': (\d+) > (\d+)$',d)for d in L)if m);pay=15*N(r'dxp\.c')+8*N(r'dxp\.t')+15*N(r'dxp\.r');ok=N('xp')in(pay,pay+60)
    return[d for d in L if not(ok and re.match(r'\.neon-orbit-profile\.(xp|dxp\.[ctr]):',d))]
def after(B,where='nhome',secs=100,but='-',new=''):
    ok=until(b,"!COV.on&&!flight&&!LND.on&&!ENG.cine&&(here()+(intro?' title':''))",where,secs);W=b("JSON.stringify([!!STORE.lock,!!WORLDS.friend,!!minis.get('friend'),document.body.classList.contains('visiting'),CO.role,ORB_ORDER.join(),COV.kept()])");q=json.loads(W)
    good=ok and q[:5]==[False,False,False,False,None]and q[5]==B[1]and q[6]is None
    if not good:say('   NOT as before:',W[:400],b(STATE))
    b("if(!STORE.lock)saveProfile();1");D=[d for d in own(differ(B[0],json.loads(b('FRDown()'))))if not OK.search(d)and not d.startswith(('.neon-orbit-'+but,'.neon-orbit-profile.pw.'+but))and not(new and re.search(new,d))];say('   his own game:',('the same' if not D else ' | '.join(D[:12])));return good and not D
def visit(secs=100,land=True):
    if a("CO.role||''")!='host':a('CO.open()');
    until(a,'CO.st','open',20);c=a("CO.see().code");b(f"CO.visit('{c}')")
    if not land:return True
    t=time.time();ok=until(b,"CO.st==='there'&&!LND.on&&!flight",'true',secs)
    if ok:say('   there after',round(time.time()-t,1),'s · differences:',b("''")or'',a('FRDsend();1')and'',(time.sleep(.4)or b('FRDdiff()')).replace('\n',' ')[:300])
    return ok
def out(film=True):b('if(rkInside)exitRocket();1');until(b,"!rkInside&&!!fp&&!fp.inRocket"+('&&!fp.dive' if film else ''),'true',20)
ERR0={'/errs':'','/b/errs':''}
def errs():
    """only what is new: the browser keeps the last twelve lines of both pages"""
    bad=0
    for w in ERR0:
        t='\n'.join(l for l in post(w).split('\n')if l.strip()and l.strip()!='none'and'404'not in l)
        if t and t!=ERR0[w]:bad=1;say('   page errors',w,t[:1200])
        ERR0[w]=t
    return not bad
C={}
def case(f):C[f.__name__]=f;return f
@case
def walk():
    """from his walk by his own rocket, both see each other, and home by the menu's button while he still climbs out"""
    B=before();ok=visit();out(False);time.sleep(.7);s=a("JSON.stringify([[...CO.P.values()].map(p=>[p.id,p.here,!!p.rk]),!!COP.at('1')])"),b("JSON.stringify([!!COP.at('h'),CO.see().who.length,COV.left()])");say('   seen:',*s);ok=ok and s==('[[["1",1,true]],true]','[true,2,null]');b('CO.home()');return after(B)and ok
@case
def close():
    """the host closes: a message, 20 seconds, then he flies home by himself"""
    B=before();ok=visit();out();a('CO.shut()');ok=ok and until(b,'COV.left()>0','true',10);say('   left',b('COV.left()'),b('COV.lost'),b('TL.slice(-1)[0]'));return after(B)and ok
@case
def sent():
    """the host sends him home: 6 seconds"""
    B=before();ok=visit();out();a("CO.kick('1')");ok=ok and until(b,'COV.left()>0','true',10);say('   left',b('COV.left()'),b('COV.lost'),b('TL.slice(-1)[0]'));return after(B)and ok
@case
def cut():
    """the line breaks for good"""
    b('LINE_WIRE.wait=6000;1');a('LINE_WIRE.seat=7000;1');B=before();ok=visit();out();b('LINE_WIRE.cut(1e9);1');until(b,'CO.st','lost',12);say('   ',b(STATE));ok=ok and until(b,'COV.left()>0','true',20);say('   left',b('COV.left()'),b('COV.lost'),b('TL.slice(-1)[0]'),'· at the host:',a('[...CO.P.keys()].length'));r=after(B)and ok;b('LINE_WIRE.wait=45e3;LINE_WIRE.cut(0);1');a('LINE_WIRE.seat=55e3;LINE_WIRE.cut(0);1');return r
@case
def back():
    """the line breaks and comes back: he stays, and what the host did meanwhile is there"""
    B=before();ok=visit();out();b('LINE_WIRE.cut(5000);1');until(b,'CO.st','lost',12);a("const k='fbackt'+Date.now().toString(36);state.items[k]={type:'lantern',p:fp.p.clone().addScaledVector(fp.f,3/R).normalize().toArray(),f:fp.f.toArray()};if(!ITEM_BY.lantern)state.items[k].type=Object.keys(ITEM_BY).find(q=>/lamp|chair/.test(q));rebuild();commit();1");ok=ok and until(b,'CO.st','there',20);time.sleep(2);a('FRDsend();1');time.sleep(.5);d=b('FRDdiff()');say('   back, differences:',repr(d[:200]),b('COV.left()'));b('CO.home()');return after(B)and ok and'missing'not in d
@case
def early():
    """the host closes while he's on his way: he turns round"""
    B=before();visit(land=False);ok=until(b,"!!flight&&flight.dest==='friend'&&flight.t>.2",'true',60);a('CO.shut()');return after(B)and ok
@case
def late():
    """he presses 'home' while he's on his way"""
    B=before();visit(land=False);ok=until(b,"!!flight&&flight.dest==='friend'&&flight.t>.2",'true',60);b('CO.home()');return after(B)and ok
@case
def menu():
    """the main menu during a visit: on the title with his own game behind it"""
    B=before();ok=visit();out();b('goMainMenu();1');r=after(B,'nhome title');say('   the host sees',a('[...CO.P.keys()].length'),'· title',b("[here(),!!intro&&!!intro.menu,$('title').hidden].join(' ')"));b("if(intro)endIntro({quiet:true});if(!fp)enterFP(camera.position.clone().normalize(),null);NODRAW(5,.05);GOTO('nhome');ORB.hold=0;FRDlive(4);1");return r and ok
@case
def away():
    """the host flies to another world while he's there, and comes back"""
    B=before();ok=visit();out();a("GOTO('mining');1");ok=ok and until(b,'CO.see().away','true',10);say('   away:',b(STATE),b('CO.see().away'),b("!!COP.at('h')"));a("GOTO('nhome');ORB.hold=0;FRDlive(4);1");ok=until(b,'CO.see().away','false',10)and ok;time.sleep(1);a('FRDsend();1');time.sleep(.5);say('   back:',repr(b('FRDdiff()')[:200]));b('CO.home()');return after(B)and ok
@case
def awayland():
    """the host is on another world when he comes"""
    a("GOTO('mining');1");live();B=before();ok=visit();say('   ',b(STATE),'away',b('CO.see().away'),b("JSON.stringify(CO.P.get('h')&&[CO.P.get('h').here,CO.P.get('h').rk])"));out();a("GOTO('nhome');ORB.hold=0;FRDlive(4);1");ok=until(b,'CO.see().away','false',10)and ok;b('CO.home()');return after(B)and ok
@case
def world():
    """from there straight to another planet, not home"""
    B=before();ok=visit();b("shut0=0;if(!rkInside)enterRocketNow();startFlight('mining');1".replace('shut0=0;',''));r=after(B,'mining',but='mining');b("GOTO('nhome');ORB.hold=0;FRDlive(4);1");return r and ok
@case
def wild():
    """a big planet full of woods: wherever the two walk, the same trees and flowers stand there; what the host chops, picks, clears for a lot and brings back is so for both"""
    a("FRDlive(0);window._w=FRDsmall('Boulder',110);FRDlive(4);_w");say('  ',a('_w+" cells "+(WCL.plans[0]||{}).n'));B=before();ok=[visit()];out();L=json.loads(a('FRDland(3)'));go=lambda f,d:f(f"fp.p.set({','.join(map(str,d))}).normalize();fp.y=0;fp.vy=0;1")
    def look(what,d,r=18,was=None):
        for i in range(14):
            time.sleep(.6);x,y=a(f'FRDwild({d},{r})')if was is None else was,b(f'FRDwild({d},{r})')
            if x==y and x:break
        X,Y=set(x.split(',')),set(y.split(','));good=x==y and len(X)>8;ok.append(good);say('  ',what,len(X),'things','the same' if good else f'NOT the same: only the host {sorted(X-Y)[:6]} {len(X-Y)}, only the guest {sorted(Y-X)[:6]} {len(Y-X)}');return x
    rk=lambda f,g:f(f"JSON.stringify([...CO.P.values()].filter(p=>p.rk).map(p=>FRDwild(p.rk.p,4)))")
    look('at the rockets',json.loads(a('JSON.stringify(fp.p.toArray())')),14);say('   wild things in the other one\'s rocket:',rk(a,0),rk(b,0));ok.append(rk(a,0)==rk(b,0)=='[""]')
    go(a,L[0]);go(b,L[0]);x=look('both walked there',L[0]);go(a,L[1]);time.sleep(3);look('the host walked on',L[0],was=x);go(b,L[1]);look('his friend came after him',L[1])
    say('   chopped and picked',a(f'FRDtree({L[1]})'));time.sleep(1);d=lambda:(a('FRDsend();1'),time.sleep(.5),b('FRDdiff()'))[2]
    def diff(what):v=d();ok.append(v in("''",''));say('  ',what,'· differences:',repr(v[:400]))
    diff('after that');look('there',L[1]);say('   a lot',a(f'FRDlot({L[1]})'));time.sleep(1.5);diff('with the lot');look('round the lot',L[1]);a('undo();1');time.sleep(1.5);diff('undone');look('there again',L[1])
    a("for(const k in state.items)if(k.startsWith('wz')){const r=state.items[k];if(r.lt)r.lt-=7e4;if(r.t0>1)r.t0=1;}1");time.sleep(1.5);diff('grown back');look('there',L[1]);go(b,L[-1]);time.sleep(2);go(b,L[0]);look('back at the first place',L[0],was=x)
    say('   put right at his place:',b('JSON.stringify([COW.stat().heals,COW.stat().sick])'));a("CO.shut();1");return after(B)and all(ok)
@case
def crash():
    """his game breaks off in the middle of a visit, without a word; he starts it again: his own is whole. He comes back at once and has his old place, the host has him once"""
    B=before();ok=[visit()];out();b('LINE_WIRE.cut(1e9);1');time.sleep(1);post('/b/again');tools(b);say('   started again:',b("FRDsmall('Cobble')"));live()
    NEW=r": (null|0|\[\]) > |\.(skyT|xp|dxp\.c): "# a game started anew adds things, it loses none
    ok.append(after(B,new=NEW))
    n=a("JSON.stringify([CO.P.size,CO.see().who.map(p=>p.st||p.n)])");ok.append(visit());time.sleep(1);say('   at the host, before and after:',n,a("JSON.stringify([CO.P.size,CO.see().who.map(p=>p.st||p.n),TL.slice(-4)])"));ok.append(a('CO.P.size')=='1');b('CO.home()');return after(B,new=NEW)and all(ok)
@case
def covered():
    """the host's window is minimized: it gets no frames any more, but his planet goes on (13zy-co-2zhide): what his friend does there happens and comes back to him, time passes, the host's own body is left alone"""
    B=before();ok=[visit()];out();k='fcov'+str(int(time.time()))
    a(f"(()=>{{const t=['lantern','lamp','mlampf'].find(q=>ITEM_BY[q])||Object.keys(ITEM_BY).find(q=>ITEM_BY[q].light);state.items['{k}']={{type:t,p:fp.p.clone().addScaledVector(fp.f,3/R).normalize().toArray(),f:fp.f.toArray(),sw:1}};rebuild();commit();return t}})()")
    ok.append(until(b,f"!!(state.items['{k}']&&state.items['{k}'].sw===1)",'true',12));b(f"fp.p.set(...state.items['{k}'].p).normalize();fp.p.addScaledVector(fp.f,-2/R).normalize();fp.y=0;fp.vy=0;1");time.sleep(1.5)
    a("FRDlive(0);window._need=JSON.stringify(profile.needs);window._el=clock.elapsedTime;window._sky=state.skyT;Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));1");time.sleep(3);n0=int(a('HID.n'));b(f"window._cw=0;{{const K=CO.K.cw;if(K&&!K.t0){{K.t0=K.do;K.do=(...q)=>{{window._cw++;return K.t0(...q)}}}}}}CO.send('use',{{k:'{k}',t:'items',f:{{sw:0}}}});1")
    good=until(b,f"state.items['{k}'].sw===0",'true',8);ok.append(good);say('   his friend switched the lamp off, it came back to him:',good,'· at the host:',a(f"state.items['{k}'].sw"));time.sleep(6)
    n=int(a('HID.n'))-n0;say('   frames in about 7 s:',n,'·',a("(HID.ms/HID.n).toFixed(1)"),'ms each · life sent:',b('_cw'),'times · needs the same:',a('JSON.stringify(profile.needs)===_need'),'· clock went on by',a('(clock.elapsedTime-_el).toFixed(1)'),'s · differences:',a('FRDsend();1')and''or'',(time.sleep(.5)or b('FRDdiff()'))[:200]);ok+=[n>20,a('JSON.stringify(profile.needs)===_need')=='true',a('!!HID.w')=='true']
    a("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));FRDlive(4);1");time.sleep(1);w=a('!!HID.w');say('   open again: the clock of its own',('runs still' if w=='true' else 'is off'));ok.append(w=='false');b('CO.home()');r=after(B);a(f"delete state.items['{k}'];rebuild();commit();1");return r and all(ok)
@case
def built():
    """the host builds a house, pulls its walls, raises the ceiling, lays a pool, a power line, a path and takes it all down again while his friend stands there: both have the same, and both see the same"""
    a(open(f'{ROOT}/tools/friends/host.js',encoding='utf-8').read());B=before();ok=[visit()];out();D=json.loads(a('FRDland(1)'))[0];at=a(f'HSTat({D})')
    for f in(a,b):f(f"FRDlive(4);fp.p.set(...{at}).normalize();fp.y=0;fp.vy=0;1")
    for i in range(int(a('HSTn()'))):
        what=a(f'HST({i})');v=w='?'
        for n in range(8):
            time.sleep(.7);a('FRDsend();FRDdraw();1');time.sleep(.25);v=b('FRDdiff()').strip("'");w=b('FRDsame()')
            if not v and w.startswith('0 of'):break
        good=not v and w.startswith('0 of')and'EXC'not in what;ok.append(good);say('  ',what,'· the same, '+w.split('\n')[0] if good else'· NOT the same: '+v[:300]+' || drawn: '+w[:1800])
    say('   put right at his place:',b('JSON.stringify([COW.stat().heals,COW.stat().sick])'));b('CO.home()');return after(B)and all(ok)
@case
def keys():
    """every key and both buttons at a friend's: nothing changes on his planet, no menu about his own things opens, and nothing breaks"""
    a('COB.mode(0);1');B=before();ok=[visit()];out();b('FRDlive(0);STEP(4,.05);1');OPEN="JSON.stringify([MOUSE_PANELS.filter(i=>{const e=$(i);return e&&!e.hidden&&getComputedStyle(e).display!=='none'}),mapBig?'map':'',here(),fp?(fp.inRocket?'rocket':fp.sit?'sits':'feet'):'no feet',typeof tool==='string'?tool:'',TL.slice(-1)[0]||''])"
    hand=lambda L:post('/b/hand',json.dumps(L));hand([['move',360,200],['step',2]]);seen={};allowed={'menuWrap','pins','friends'}
    for k in['1','2','3','4','5','6','q','w','e','r','t','y','u','i','o','p','a','s','d','f','g','h','j','k','l','z','x','c','v','b','n','m','Tab','Enter',' ','ShiftLeft','ControlLeft','AltLeft','Delete','Backspace','Home','End','PageUp','ArrowUp','[',']','-','=',',','.','/','Control+z','Control+c','Control+v','Escape','F3','F4']:
        b('TL.length=0;1');hand([['key',k],['step',4]]);o=json.loads(b(OPEN));new=[x for x in o[0]if x not in('inv',)]
        if o[0]or o[1]or o[2]!='friend'or o[3]!='feet'or o[5]:seen[k]=o
        if[x for x in o[0]if x not in allowed]or o[2]!='friend'or o[3]=='no feet':ok.append(False);say('   NOT allowed:',k,o)
        for i in range(3):
            if json.loads(b(OPEN))[0]or json.loads(b(OPEN))[1]:hand([['key','Escape'],['step',4]])
    say('   what the keys did:',json.dumps(seen,ensure_ascii=False)[:1500]);b('TL.length=0;1')
    for a0 in range(6):hand([['click',360,200],['step',3],['right',360,200],['step',3]]);b(f'fp.f.applyAxisAngle(fp.p.clone().normalize(),1.05);STEP(2,.05);1')
    say('   the buttons said:',b('JSON.stringify(TL)')[:300],b(OPEN));a('FRDsend();1');time.sleep(.5);v=b('FRDdiff()');ok.append(v in("''",''));say('   differences:',repr(v[:300]),b('JSON.stringify([COW.stat().heals,COW.stat().sick])'));live();b('CO.home()');return after(B)and all(ok)
@case
def taken():
    """a third friend lands where he was going to come down, while he's still on his way: he takes another place"""
    B=before();ok=visit(land=False);a(open(f'{ROOT}/tools/friends/seats.js',encoding='utf-8').read());a("window._g3=SEATG('third','Third');1");ok=until(a,"[...CO.P.values()].some(p=>p.n==='Third'&&p.here)?1:0",'1',30);ok=until(b,"!!flight&&flight.dest==='friend'&&flight.t>.2",'true',60)and ok
    L=b('JSON.stringify(flight.landD.toArray())');bay=b('!!flight.bay');a(f"_g3.L.send('r',{{k:'rk',d:{{rk:{{p:{L},f:[0,0,1],v:3,l:null}}}}}});1");ok=until(b,"CO.st==='there'&&!LND.on&&!flight",'true',100)and ok;time.sleep(1)
    d=json.loads(a("JSON.stringify((()=>{const L=[...CO.P.values()].filter(p=>p.rk).map(p=>new THREE.Vector3(...p.rk.p).normalize()),w=Object.values(state.items).find(r=>r.type==='wreck');L.push(new THREE.Vector3(...w.p).normalize());const D=[];for(let i=0;i<L.length;i++)for(let j=0;j<i;j++)D.push(+(L[i].angleTo(L[j])*R).toFixed(1));return D;})())"))
    say('   metres between the three rockets',d,'· a parking bay' if bay=='true' else '');ok=ok and len(d)==3 and min(d)>5;out();a("_g3.L.close();setTimeout(()=>_g3.f.remove(),500);1");b('CO.home()');return after(B)and ok
@case
def creative():
    """the host plays in Creative: that planet is the one that is open; nothing goes from there into the guest's game, or into the host's other one"""
    a("if(CO.role)CO.shut();1");time.sleep(.5);HA=json.loads(a('FRDown()'));say('  ',a("modeSwitch(true);if(intro)endIntro({quiet:true});if(!fp)enterFP(camera.position.clone().normalize(),null);[CREATIVE,here(),R,Object.keys(state.items).length].join(' ')"));a('NODRAW(5,.05);ORB.hold=0;1');live();B=before()
    ok=visit();out();say('   the guest: creative',b('CREATIVE'),'· free',b('crFree()'),'· his figure',b(STATE));ok=ok and b('CREATIVE')=='false'and b('R')==a('R');b('CO.home()');ok=after(B)and ok;a("CO.shut();1");time.sleep(.5)
    say('  ',a("modeSwitch(false);if(intro)endIntro({quiet:true});if(!fp)enterFP(camera.position.clone().normalize(),null);NODRAW(5,.05);[CREATIVE,here(),R].join(' ')"));a("GOTO('nhome');ORB.hold=0;1");W=json.loads(a('FRDown()'));D=[d for d in differ({k:v for k,v in HA.items()if'~'not in k},{k:v for k,v in W.items()if'~'not in k})if not OK.search(d)and'.skyT:'not in d];say('   the host\'s other game:',D[:12]or'the same');return ok and not D
@case
def again():
    """twice in a row. The second time the host changes things while he's still on his way, and once more when he's there: all of it arrives. A stack that hung on his cursor isn't lost, and his Sell boxes at home go on"""
    B=before();ok=[visit()];K='ft'+str(int(time.time()))
    lamp=lambda i:a(f"(()=>{{const t=['lantern','lamp','mlampf'].find(q=>ITEM_BY[q]),p=fp.p.clone().addScaledVector(fp.f,({i}+3)/R).normalize();begin();state.items['{K}{i}']={{type:t,p:p.toArray(),f:fp.f.toArray(),sw:1}};changed();rebuild();commit();return 1}})()")
    for i in range(6):lamp(i);time.sleep(.35)
    ok.append(until(b,f"!!state.items['{K}5']",'true',10));n0=b('COW.next');b('CO.home()');ok.append(after(B))
    b("profile.res.wood=40;profile.eco=profile.eco||{b:{},m:{},r:{}};ECO().r.mining=60000;openRinv();stClick('B','wood');saveProfile();1");say('   on his cursor:',b("held?held.n+' '+held.k:'nothing'"),'in his bag:',b('profile.res.wood'));c0=int(b('profile.credits'))
    visit(land=False);ok.append(until(b,"!!flight&&flight.dest==='friend'&&flight.t>.05",'true',60))
    for i in range(6,9):lamp(i);time.sleep(.35)
    ok.append(until(b,"CO.st==='there'&&!LND.on&&!flight",'true',100));time.sleep(1.2);lamp(9);time.sleep(1.5);a('FRDsend();1');time.sleep(.5);d=b('FRDdiff()').strip("'");say('   changes counted before',n0,'now',b('COW.next'),'· the second time, differences:',repr(d[:300]));ok.append(not d and b(f"[6,7,8,9].every(i=>!!state.items['{K}'+i])")=='true')
    w=b('COV.kept().res.wood');say('   the stack is back in his own bag:',w);ok.append(w=='40');b('CO.home()');until(b,"!COV.on&&!flight&&!LND.on&&here()",'nhome',100);g=int(b('profile.credits'))-c0;say('   his Sell boxes brought meanwhile:',g);ok.append(g>0)
    b(f"profile.res.wood=0;if(profile.bag)profile.bag=profile.bag.map(k=>k==='wood'?null:k);profile.credits={c0};delete ECO().r.mining;saveProfile();1");r=after(B,new=r'\.(eco|res\.wood|credits|bag|giftV|rinv)\b');a(f"begin();for(let i=0;i<10;i++)delete state.items['{K}'+i];changed();rebuild();commit();1");return r and all(ok)
@case
def title():
    """the main menu while he's on his way there: he turns round, then stands on the title with his own game behind it"""
    B=before();visit(land=False);ok=until(b,"!!flight&&flight.dest==='friend'&&flight.t>.2",'true',60);b('openMenu();goMainMenu();1');r=after(B,'nhome title',new=r'\.bag\b')and until(b,"!!intro&&!!intro.menu&&!$('title').hidden",'true',30);q=b("[!!intro&&!!intro.menu,$('title').hidden,$('menuWrap').hidden,$('fade').style.opacity||0,CO.why].join(' ')");say('   title there, title hidden, menu hidden, dark, why:',q);b("if(intro)endIntro({quiet:true});if(!fp)enterFP(camera.position.clone().normalize(),null);NODRAW(5,.05);GOTO('nhome');ORB.hold=0;FRDlive(4);1");return r and ok and q.startswith('true false true 0')
@case
def fromtitle():
    """he begins the visit on the title; in the cockpit he wants the main menu again: he has it, and Play works"""
    B=before();b('goMainMenu();1');ok=until(b,'!!intro&&!!intro.menu','true',20);visit(land=False);ok=until(b,'COV.on&&PLD.on&&!!rkInside&&!flight','true',40)and ok;time.sleep(.6);b('goMainMenu();1');r=after(B,'nhome title')and until(b,"!!intro&&!!intro.menu&&!$('title').hidden",'true',30);q=b("[!!intro&&!!intro.menu,$('title').hidden,PLD.on].join(' ')");say('   title there, title hidden, still in space:',q)
    b("$('tiPlay').click();1");p=until(b,'!intro||PLD.on||!!intro.go||$("title").hidden','true',20);say('   Play:',b("[!!intro,$('title').hidden,PLD.on,here(),STORE.lock].join(' ')"));time.sleep(1);b("if(PLD.on){if(rkInside)exitRocketQuiet();PLD.end();}if(intro)endIntro({quiet:true});if(!fp)enterFP(camera.position.clone().normalize(),null);NODRAW(5,.05);GOTO('nhome');ORB.hold=0;FRDlive(4);1");return r and ok and p and q.startswith('true false false')
@case
def full():
    """no room on his disk when he wants to go: he stays at home and is told, and what he built is written as soon as there's room again"""
    B=before();b("window._n=0;window._set=STORE.raw.set;STORE.raw.set=function(k,t){if(/newhome/.test(k)){window._n++;throw new Error('QuotaExceededError');}return _set.call(this,k,t);};TL.length=0;1");visit(land=False);ok=until(b,'SVQ.no>0&&!CO.role','true',40);time.sleep(1);q=b("[CO.role,COV.on,here(),!!STORE.lock,SVQ.m.size,_n].join(' ')");say('   role, on a visit, where, locked, waiting to be written, tries:',q,'· he reads:',b('JSON.stringify(TL)')[:300]);ok=ok and bool(re.match(r'false nhome false [1-9]',q))
    b("STORE.raw.set=_set;1");w=until(b,'SVQ.m.size','0',20);say('   room again: written',w);b("CO.hang&&CO.role&&CO.hang(null);1");return after(B)and ok and w
@case
def young():
    """he still lives on Provisional Home, his rocket flies, he has never seen another world: the one big button in the cockpit takes him home from his friend"""
    b("STORE.lock=false;for(const k of STORE.keys())STORE.del(k);STORE.lock=true;1");post('/b/again');tools(b);say('  ',b("(()=>{if(intro)endIntro({quiet:true});profile.introDone=1;profile.level=1;delete profile.homeBoom;delete profile.newHome;$('title').hidden=true;document.body.classList.remove('title','intro');if(!fp)enterFP(camera.position.clone().normalize(),null);const w=Object.values(state.items).find(r=>r.type==='wreck');w.p=drySpot(state,new THREE.Vector3(...w.p)).toArray();w.f=basisAt(new THREE.Vector3(...w.p))[0].toArray();w.land=1;delete w.float;rebuild();commit();NODRAW(5,.05);flush();saveProfile();return[here(),R,homeLeft(),wreckInfo().ok].join(' ')})()"));live();B=before();ok=[visit()]
    b("if(!rkInside)enterRocketNow();RI.tr=null;RI.deck=0;RI.seat='pilot';STEP(2,.05);renderCock();1");q=b("[homeLeft(),leaveState().ok,leaveState().t,CK.btns.map(b=>b.id).join()].join(' | ')");say('   in the cockpit: left home before, may fly, the button, all buttons:',q);ok.append('FLY HOME'in q and'leave'in q)
    open(f'{OUT}/young.jpg','wb').write(urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}/b/shot',data=b'',method='POST'),timeout=60).read())
    b('leaveGo();1');r=after(B,'home');say('   where he stands:',b("[here(),!!fp,$('fade').style.opacity||0,CO.why,!!profile.newHome].join(' ')"));b("STORE.lock=false;for(const k of STORE.keys())STORE.del(k);STORE.lock=true;1");setup1();return r and all(ok)
if 'setup' in NAMES:setup();NAMES.remove('setup')
if not NAMES:NAMES=list(C)
bad=[]
for n in NAMES:
    live();say(n,'·',C[n].__doc__);t=time.time()
    try:ok=C[n]()
    except Exception as e:ok=False;say('   broke:',repr(e)[:300])
    ok=errs()and ok;say('  ',n,'ok' if ok else 'WRONG',round(time.time()-t,1),'s')
    if not ok:bad.append(n)
still();say('ALL OK' if not bad else 'WRONG: '+' '.join(bad))
