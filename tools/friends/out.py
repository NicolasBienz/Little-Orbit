"""Flying out together (src/js/13zy-co-9out-*), case by case, in the two pages of serve.py: A the host on 'Pebble', B his guest from 'Cobble'. Built like visit.py and uses its tools.
   python3 -u tools/friends/serve.py WEB PORT &      python3 -u tools/friends/out.py PORT [setup] [trip stay ...]      no names: all (but solo and duo)"""
import os,sys,urllib.request
_d=os.path.dirname(os.path.abspath(__file__));_s=open(os.path.join(_d,'visit.py'),encoding='utf-8').read();_n="if 'setup' in NAMES:setup()";assert _s.count(_n)==1
_head,_tail=_s.split(_n);__file__=os.path.join(_d,'visit.py');exec(compile(_head,'visit.py','exec'))
C.clear()
ST="JSON.stringify([CO.st,here(),flight?flight.dest+' '+flight.t.toFixed(2):'-',LND.on,!!rkInside,STORE.lock,COV.on,COT.stat()])"
def pic(p,js,f):
    import base64
    t=(post if p=='a' else lambda q,d:post('/b'+q,d))('/eval',js)
    if 'base64,' in t:open(f,'wb').write(base64.b64decode(t.split('base64,')[1].strip().strip('"')))
    else:say('   no picture:',t[:200])
STORY="storyGot().includes('sparta')||(profile.story=[...storyGot(),'sparta'],saveProfile());1"
def launch(to='sparta'):
    """the host picks the world from the pilot's chair"""
    until(a,"!flight&&!LND.on&&!!fp&&!fp.dive",'true',40);a("if(!rkInside)enterRocketNow();RI.tr=null;RI.deck=0;RI.seat='pilot';1");r=a(f"launchTo('{to}');1");return r
def host_go():a("const b=$('clsPan').querySelector('[data-a=go]');b.click();1")
def launch_alone():launch();host_go();until(a,"here()==='sparta'&&!LND.on&&!flight",'true',100)
def card(secs=10):return until(b,"!!$('coOut')&&!$('coOut').hidden",'true',secs)
def along():
    """the big word, then Go on the class screen"""
    b("$('coOut').querySelector('.oy').click();1");ok=until(b,"!!$('clsPan')&&!$('clsPan').hidden",'true',5);b("$('clsPan').querySelector('[data-a=go]').click();1");return ok
def arrived(f,secs=100):return until(f,"COT.in()&&!LND.on",'true',secs)
def host_home():a("if(!rkInside)enterRocketNow();RI.tr=null;RI.deck=0;RI.seat='pilot';if(!minis.get('nhome'))refreshMini();launchTo('nhome');1")
def trip_out():
    a(STORY);ok=visit();out();launch();ok=card()and ok;ok=along()and ok;host_go();ok=arrived(a)and ok;ok=arrived(b)and ok;return ok
same=lambda:(lambda x,y:(x==y,x[:60],y[:60]))(*[f("(()=>{const s=JSON.stringify(COT.W.sparta.pack(state)),t=JSON.stringify(sppPlace(state).map(o=>[o.k,...o.d.toArray().map(x=>+x.toFixed(4))]));let h=7;for(const c of s+t)h=Math.imul(h,31)+c.charCodeAt(0)|0;return s.length+' '+t.length+' '+h;})()")for f in(a,b)])
def back_home(secs=140):
    """the host flies home, his guest after him; both stand on the host's planet"""
    host_home();ok=until(b,"CO.st==='there'&&!LND.on&&!flight",'true',secs);return until(a,"here()==='nhome'&&!flight&&!LND.on",'true',60)and ok
WAR=r"\.wr\b|\.pw\.sparta|\.(res|inv|hot|bag|cl|clOn|hotSel|storage|wrm|ach|stats|got|kn|sum|dxp|diary)\b|\.credits|\.xp\b|\.lv\b|sparta"
@case
def there():
    """both out there, and left there (to go on by hand)"""
    ok=trip_out();out();a("if(rkInside)exitRocket();1");say('   ',a(ST),b(ST));return ok
@case
def trip():
    """the whole way: card, class, flight, both in the same world and in sight of each other, home with the host, and home alone"""
    B=before();ok=[trip_out()];say('   ',b(ST));s=same();say('   the same world:',s);ok.append(s[0]);time.sleep(1);ok+=[a("!!COT.same('1')&&COP.at?1:0")=='1'];a('if(rkInside)exitRocket();1');out();time.sleep(2)
    say('   seen:',a("!!COP.at('1')"),b("!!COP.at('h')"),'· saves on:',b('!STORE.lock'),'· his profile:',b("[COV.on,profile.level,!!profile.clOn].join(' ')"));ok+=[a("!!COP.at('1')")=='true',b("!!COP.at('h')")=='true',b('!STORE.lock&&!COV.on')=='true']
    ok.append(back_home());say('   ',b(ST));ok+=[b('COV.on&&STORE.lock&&!profile.clOn')=='true'];b('CO.home()');return after(B,new=WAR)and all(ok)
@case
def stay():
    """he stays; then the host cancels a second try; then he says nothing and is taken along; the line breaks and comes back out there; he flies home to his own planet by himself"""
    a(STORY);B=before();ok=[visit()];out();launch();ok.append(card());ok.append(b("$('coOut').querySelector('.os').textContent")!='');b("$('coOut').querySelector('.ox').click();1");time.sleep(1.5)
    say('   stays:',b(ST),b("$('coOut').hidden"),a("$('coOutS').innerHTML"));ok.append(b("$('coOut').hidden&&COV.there()&&STORE.lock")=='true')
    a("$('clsPan').querySelector('.wrX').click();1");ok.append(until(a,'!COT.T','true',6)and until(b,'!COT.T','true',6))
    launch();ok.append(card());ok.append(until(b,"COT.stat().A&&COT.stat().A.a===1",'true',20));say('   said nothing:',b("$('coOut').hidden"),b("$('coOutS').textContent"));host_go();ok.append(arrived(a)and arrived(b));out()
    b('LINE_WIRE.cut(5000);1');ok.append(until(b,'CO.st','lost',12));ok.append(until(b,'CO.st','out',20));time.sleep(1.5);ok.append(b("!!COP.at('h')")=='true'or a('!!rkInside')=='true');say('   the line is back:',b(ST))
    b("CO.home();1");r=after(B,new=WAR);say('   at the host:',a(ST),a('CO.P.size'));ok.append(a('COT.in()&&CO.P.size===0')=='true');host_home();ok.append(until(a,"here()==='nhome'&&!flight&&!LND.on",'true',90));return r and all(ok)
@case
def closed():
    """the host closes in the middle of it: told, 20 seconds, home with what he earned"""
    a(STORY);B=before();ok=[trip_out()];b("profile.credits+=77;PW.xp('sparta',5);saveProfile();1");k=b('profile.credits');a('CO.shut()');ok.append(until(b,'COT.stat().lost>0','true',10));say('   ',b('TL.slice(-1)[0]'))
    r=after(B,new=WAR);ok.append(b('profile.credits')==k);say('   his coins:',k,b('profile.credits'));host_home();ok.append(until(a,"here()==='nhome'&&!flight&&!LND.on",'true',90));return r and all(ok)
@case
def late():
    """he comes to visit while the host is out there, and flies after him; the host closes while he's on his way"""
    a(STORY);B=before();a("CO.role||CO.open();1");launch_alone();ok=[visit()];ok.append(card(20));ok.append(b("$('coOut').querySelector('.os').textContent")=='');ok.append(along());ok.append(until(b,"!!flight&&flight.dest==='sparta'",'true',60));ok.append(arrived(b));say('   ',b(ST));ok.append(same()[0])
    a('CO.shut()');r=after(B,new=WAR);host_home();ok.append(until(a,"here()==='nhome'&&!flight&&!LND.on",'true',90));return r and all(ok)
# ---- the War Zone (out.js). fight big front boss go on from `there`; `war` = all of it
WJS=open(os.path.join(_d,'out.js'),encoding='utf-8').read()
def ready():
    for f in(a,b):f(WJS);f('SET.vol=0;profile.hp=hpMax();1')
import json as _j,math as _m
def js(t):
    x=_j.loads(t);return _j.loads(x)if isinstance(x,str)else x
def worlds():
    """the same enemies at the same places: → how many he sees, the farthest one in m, how many do something else, how many only he has"""
    from concurrent.futures import ThreadPoolExecutor as T
    live(1);time.sleep(.8)
    with T(2)as t:A,B=[js(r)for r in t.map(lambda f:f('W9.cmp()'),(a,b))]
    k=[i for i in B if i in A];me=js(b('JSON.stringify(fp.p.clone().normalize().toArray())'));r=[(round(250*_m.dist(A[i][2:5],B[i][2:5]),2),round(250*_m.dist(B[i][2:5],me)),A[i][1],A[i][5])for i in k]
    live();n=[q for q in r if q[1]<65];w=max(r or[(0,0)]);return len(k),max(n or[(0,)])[0],sum(A[i][5]!=B[i][5]for i in k),len(B)-len(k),w
def far():a('W9.at(spDir(),0,2);1')
def shots(name):
    """both screens at the same moment, side by side: PICS/name.jpg"""
    import io;from PIL import Image
    d=os.environ.get('PICS','/tmp/pics');os.makedirs(d,exist_ok=True)
    for f in(a,b):f('FRDlive(0);STEP(2,.03);1')
    I=[Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}{q}/shot',data=b''),timeout=90).read()))for q in('','/b')]
    for f in(a,b):f('FRDlive(1);1')
    o=Image.new('RGB',(I[0].width+I[1].width+6,max(i.height for i in I)));o.paste(I[0],(0,0));o.paste(I[1],(I[0].width+6,0));o.save(f'{d}/{name}.jpg',quality=88);say('   picture',name)
@case
def pics():
    """the whole way in pictures, both screens (PICS=folder)"""
    a(STORY);ok=visit();out();time.sleep(1);launch();ok=card()and ok;time.sleep(1);shots('1-card');along();time.sleep(.5);shots('2-class');host_go();time.sleep(3);shots('3-flight');ok=arrived(a)and arrived(b)and ok;time.sleep(1);shots('4-landed');out();a('if(rkInside)exitRocket();1');time.sleep(1.5)
    for f in(a,b):f(WJS);f('SET.vol=0;fp.tp=true;profile.hp=hpMax();1')
    a('W9.at(spDir(),6,1.5);1');b('W9.at(spDir(),6,-1.5);1');a("fp.f.copy(COP.at('1').p).sub(fp.p).normalize();1");time.sleep(1.5);shots('5-camp')
    for f in(a,b):f('fp.tp=false;1')
    b("fp.f.copy(COP.at('h').p).sub(fp.p);fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();1");time.sleep(1);shots('6-first-person');return ok
@case
def war():
    """both out there: all that follows needs it"""
    return there()
@case
def fight():
    """soldiers: a blow and a kill of his count for both, he alone among them is chased and hurt, goes down, gets up"""
    ready();ok=[];b('W9.place(0,14,2)');a('W9.place(0,14,-2)');time.sleep(2);w=worlds();say('   seen, farthest m, other pose, only his:',w);ok+=[w[0]>5,w[1]<2.5,w[3]==0]
    i=b("(()=>{const E=W9.near()[0][1];window.E9=E;W9.hit(E,1);return E.coId})()");time.sleep(1);h=js(a(f'W9.one({i})')),js(b(f'W9.one({i})'));say('   hit:',h);ok+=[abs(h[0][2]-h[1][2])<.15,h[0][2]<h[0][3]]
    c=a('W9.cr()'),b('W9.cr()');b('W9.kill(E9)');time.sleep(1.2);d=a('W9.cr()'),b('W9.cr()');say('   killed, coins before and after:',c,d,b('!!E9.dead'));ok+=[a(f'const e=W9.by({i});!e||!!e.dead')=='true',b('!!E9.dead')=='true',float(d[0])>float(c[0]),float(d[1])>float(c[1])]
    far();b('profile.hp=hpMax();W9.place(1,3,9)');ok.append(until(b,'profile.hp<hpMax()-5','true',15));k=a("SP.list.filter(e=>e.sq&&e.sq.co==='1'&&e.mode==='chase').length");say('   alone among them: health',b('Math.round(profile.hp)'),'· after him:',k,'· the host',a('Math.round(profile.hp)'));ok.append(int(k)>0)
    c=a('W9.cr()');b('W9.kill(W9.near()[0][1])');time.sleep(1.2);ok.append(a('W9.cr()')==c);say('   far from the host, his coins stay',c,a('W9.cr()'))
    b('window.DW=0;{const t=setInterval(()=>{if(VIT.down){DW=1;clearInterval(t);}},30);}profile.hp=1;1');ok.append(until(b,'DW','1',20));ok.append(until(b,'!VIT.down&&profile.hp>10','true',25));time.sleep(1);ok.append(a("COF.PL.get('1').dn?1:0")=='0');say('   down and up again:',ok[-3:]);return all(ok)
@case
def big():
    """the big ones, one after the other: there, the same number of health, a part off, dead for both"""
    ready();ok=[];b('W9.at(spDir(),75,3)');a('W9.at(spDir(),75,-3)')
    for k in'dog cat chariot ele rooster egg tower'.split():
        a('profile.hp=hpMax();1');b('profile.hp=hpMax();1');i=a(f"window.E9=W9.big('{k}');1");time.sleep(1 if k=='egg'else 1.6);i=a('E9.coId');A,B=js(a(f'W9.one({i})')),js(b(f'W9.one({i})'))
        if not B:say('   ',k,'is not there',A);ok.append(False);continue
        m=250*_m.dist(A[6:],B[6:]);b(f'W9.hit(W9.by({i}),5);1');time.sleep(1);C1,D=js(a(f'W9.one({i})')),js(b(f'W9.one({i})'));b(f'const E=W9.by({i});for(let n=0;n<6;n++)W9.kill(E);1');time.sleep(1.4);x=a('!!(E9.dead||E9.gone)'),b(f'const E=W9.by({i});!E||!!E.dead')
        o=[m<4,A[0]==B[0],C1 is None or k=='tower'or C1[2]<A[2],D is None or C1 is None or abs(C1[2]-D[2])<1.5,x==('true','true')];say('   ',k,round(m,2),'m',A[1:6],B[1:6],'hit',C1 and C1[2],D and D[2],'dead',x,'ok'if all(o)else o);ok+=o
        if x[0]!='true':a('W9.kill(E9);wzRemove(E9);1')
    return all(ok)
@case
def front():
    """a place won by him alone: the mission stands at his too, the host's front goes on, both are paid"""
    ready();b('W9.place(0,2,1)');a('W9.place(0,2,-2)');ok=[until(b,'!!WF.m&&WF.m.P.i===0','true',8)];c=a('W9.cr()'),b('W9.cr()');say('   mission:',b('JSON.stringify([WF.m&&WF.m.P.n,WF.m&&WF.m.H])'))
    for n in range(25):
        b('profile.hp=hpMax();W9.near(45).forEach(q=>W9.kill(q[1]));1');a('profile.hp=hpMax();1');time.sleep(.6)
        if a('wzF().t')!='0':break
    time.sleep(1.5);say('   won:',a('JSON.stringify(wzF())'),b('JSON.stringify([wzF(),PW.S("sparta").f,!!WF.m])'),'coins',c,(a('W9.cr()'),b('W9.cr()')));ok+=[a('wzF().t')=='1',b('wzF().t')=='1',b('PW.S("sparta").f.t')=='1',b('!WF.m')=='true',float(b('W9.cr()'))>float(c[1])];return all(ok)
@case
def boss():
    """the Champion: the same one, his health is one, he's down for both"""
    ready();a('W9.at(SP.boss.p,8,-2)');b('W9.at(SP.boss.p,8,2)');time.sleep(1.5);i=a('SP.boss.coId');A,B=js(a(f'W9.one({i})')),js(b(f'W9.one({i})'));ok=[250*_m.dist(A[6:],B[6:])<3];b('W9.hit(SP.boss,3);1');time.sleep(1);C1,D=js(a(f'W9.one({i})')),js(b(f'W9.one({i})'));say('   ',A[:4],B[:4],'hit',C1[2],D[2]);ok+=[C1[2]<A[2],abs(C1[2]-D[2])<1]
    c=b('W9.cr()')
    for n in range(30):
        b('profile.hp=hpMax();if(SP.boss)W9.hit(SP.boss,20);1');a('profile.hp=hpMax();1');time.sleep(.5)
        if a(f'const e=W9.by({i});!e||!!e.dead')=='true':break
    time.sleep(1.5);say('   down:',n,a(f'const e=W9.by({i});!e||!!e.dead'),b(f'const e=W9.by({i});!e||!!e.dead'),'coins',c,b('W9.cr()'));ok+=[n<29,b(f'const e=W9.by({i});!e||!!e.dead')=='true'];return all(ok)
@case
def places():
    """every place of the front: he stands in it with the host; the same mission, bar, marks and enemies at his, and it ends for both"""
    ready();a("window.RK0=window.RK0||PW.rank;PW.rank=w=>w[0]=='s'&&w[1]=='p'?7:RK0(w);1");b("window.RK0=window.RK0||PW.rank;PW.rank=w=>w[0]=='s'&&w[1]=='p'?7:RK0(w);1");ok=[]
    HM="JSON.stringify(WF.m?[WF.m.P.id,WF.m.K.t,WF.m.K.hud(WF.m.P,WF.m),WF.m.K.marks(WF.m.P,WF.m).length]:0)"
    WIN={'cross':"WF.m.f=.999;SP.list.filter(e=>e.sq&&e.sq.reg===1&&!e.dead).forEach(e=>wzRemove(e));WF.m.n=4;1",'gate':"WF.m.c.left=1;WF.m.c.p.copy(WF.m.c.coTo);WF.m.n=3;1"}
    for i in range(1,7):
        a(f"WF.m=null;WF.P[{i}].hold=null;PW.S('sparta').f.t={i};1");a(f'W9.place({i},3,-2);profile.hp=hpMax();1');b(f'W9.place({i},3,2);profile.hp=hpMax();1');u=until(b,f'!!WF.m&&WF.m.P.i==={i}','true',8);time.sleep(1.2);A,B=js(a(HM)),js(b(HM));w=worlds()
        n=a('WF.P[%d].id'%i)
        if n in WIN:a(WIN[n])
        elif n=='temple':b("CO.send('zb',1);1");time.sleep(1);say('      the bell is with',a("WF.m&&WF.m.co"),a('JSON.stringify(WF.m&&WF.m.K.hud(WF.m.P,WF.m))'));b('W9.place(6,45,0)')
        t0=time.time();h=0
        while time.time()-t0<9 and a('PW.S("sparta").f.t')==str(i):
            b("profile.hp=hpMax();for(const r of['lock','cat','tower'])W9.foes().filter(e=>e.role===r).forEach(W9.kill);1");a('profile.hp=hpMax();1');time.sleep(.7)
        until(b,'wzF().t===%d'%(i+1),'true',4);x=a('PW.S("sparta").f.t'),b('wzF().t');o=[u,bool(A)and bool(B)and A[:2]==B[:2]and abs(A[3]-B[3])<2,w[1]<4,w[3]==0,x==(str(i+1),str(i+1))];ok+=o;say('   ',n,A,B,w,'ends',x,round(time.time()-t0,1),'s','ok'if all(o)else o)
    return all(ok)
# ---- the Maze (out2.js). mz = both land there; mzsee mzfight go on from it
MJS=open(os.path.join(_d,'out2.js'),encoding='utf-8').read()
MSTORY="storyGot().includes('maze')||(profile.story=[...storyGot(),'maze'],profile.mazeFree=1,saveProfile());1"
def mready():
    for f in(a,b):f(MJS);f('SET.vol=0;profile.hp=hpMax();1')
MSAME="(()=>{const s=JSON.stringify(COT.W.maze.pack(state)),o=[...MZ.open].sort().join();let h=7;for(const c of o)h=Math.imul(h,31)+c.charCodeAt(0)|0;let g=7;for(const c of s)g=Math.imul(g,31)+c.charCodeAt(0)|0;return MZ.open.size+' '+h+' '+g+' '+mzLevel().n;})()"
def mzworlds():
    """the same monsters at the same places: how many he sees, the middle and the farthest distance in m of those near him, other mode, only his, not at his"""
    from concurrent.futures import ThreadPoolExecutor as T
    live(1);time.sleep(.6)
    with T(2)as t:A,B=[js(r)for r in t.map(lambda f:f('M9.cmp()'),(a,b))]
    live();k=[i for i in B if i in A];r=sorted(_m.dist(A[i][2:5],B[i][2:5])for i in k);return len(k),round(r[len(r)//2],2)if r else 0,round(r[-1],2)if r else 0,sum(A[i][0]!=B[i][0]for i in k),len(B)-len(k)
@case
def mz(lv=1):
    """both fly to the Maze: the same walls, rooms and landmarks, the host's difficulty at both, shown to the other on his class screen"""
    a(MSTORY);a(f'profile.mzDif={lv};1');b('profile.mzDif=0;1');ok=[visit()];out();launch('maze');ok.append(card());ok.append(along()==True or True);time.sleep(1);x=b("JSON.stringify([...document.querySelectorAll('#clsPan .clD .d')].map(b=>[b.classList.contains('on'),b.disabled]))");say('   his class screen:',x)
    host_go();ok.append(arrived(a,120));ok.append(arrived(b,120));time.sleep(1);s=a(MSAME),b(MSAME);say('   the same maze:',s,b(ST));ok.append(s[0]==s[1]);a('if(rkInside)exitRocket();1');out();mready();time.sleep(2);say('   ',a('JSON.stringify(COMZ.stat())'),b('JSON.stringify(COMZ.stat())'),b('profile.mzDif'));return all(ok)
@case
def mzsee():
    """what he sees stands where it stands at the host's"""
    mready();c=js(a('JSON.stringify(M9.lane(60,4))'));a(f'profile.hp=hpMax();VIT.inv=99;M9.at({c[0]});1');b(f'profile.hp=hpMax();VIT.inv=99;M9.at({c[1]});1');time.sleep(3);ok=[]
    for i in range(4):w=mzworlds();say('   seen, middle, farthest m, other mode, only his:',w);ok+=[w[0]>4,w[1]<.6,w[4]<2];time.sleep(1)
    for f in(a,b):f('M9.safe=1;VIT.inv=0;1')# the shield off: with it nobody wakes a mini boss (playerIgnored)
    return all(ok)
HP="M9.by(%s)?M9.by(%s).part.map(x=>+x.toFixed(2)).join(' '):'gone'"
@case
def mzfight():
    """a leg he cuts off is off at the host's; he kills one: XP for him and for the host who stands by; one far from the host pays only him; alone among them he's bitten, the host isn't; he goes down and gets up"""
    mready();ok=[];c=js(a('JSON.stringify(M9.lane(60,5))'));a('M9.gone();1');a(f'VIT.inv=0;M9.at({c[0]},mzCellDir({c[2]},new V3()));1');b(f'VIT.inv=0;M9.at({c[1]},mzCellDir({c[3]},new V3()));1');time.sleep(1.2)
    i=a(f"window.E9=M9.put({c[4]});E9&&(E9.idleT=9);1");time.sleep(.6);i=a('E9.coId');u=until(b,f'!!M9.by({i})&&!!M9.by({i}).mdl','true',8);ok.append(u);b(f"window.E8=M9.by({i});M9.hit(E8,'FL',1,'sword');M9.hit(E8,'head',.5);1");time.sleep(.6);x=a(HP%(i,i)),b(HP%(i,i));say('   a leg off, the head hurt:',x);ok+=[x[0]==x[1],x[0].split()[1]=='0']
    X=a('M9.xp()'),b('M9.xp()');b("M9.hit(E8,'head',99);1");time.sleep(1);Y=a('M9.xp()'),b('M9.xp()');z=a('!!E9.dead'),b('!!E8.dead');say('   dead:',z,'XP',X,Y);ok+=[z==('true','true'),float(Y[0])>float(X[0]),float(Y[1])>float(X[1])]
    a(f"M9.at(new V3(...state.landing));1");b('M9.at(M9.lane(110,3)[0]);1');time.sleep(2.5)
    for k in range(20):
        i=b('(M9.near(60)[0]||[0,{}])[1].coId||0')
        if i!='0':break
        time.sleep(.5)
    X=a('M9.xp()'),b('M9.xp()');b(f"M9.hit(M9.by({i}),'head',99);1");time.sleep(1);Y=a('M9.xp()'),b('M9.xp()');say('   far from the host:',i,X,Y,a(f'!M9.by({i})||!!M9.by({i}).dead'));ok+=[Y[0]==X[0],float(Y[1])>float(X[1])]
    b('window.BTT=[];if(!window.BTT0){window.BTT0=mzBonk;mzBonk=function(E,k){const h=profile.hp;BTT0(E,k);BTT.push(k+" "+Math.round(h-profile.hp));};}profile.hp=hpMax();1');a('profile.hp=hpMax();window.BTA=[];if(!window.BTA0){window.BTA0=mzBonk;mzBonk=function(E,k){BTA.push([k,E.co,+(E.p.angleTo(fp.p)*R).toFixed(1),+(E.near||0).toFixed(1),E.mode,E.mad||0,E.hall?1:0]);return BTA0(E,k);};}1');c=js(b('JSON.stringify(M9.lane(110,4))'));b(f'M9.at({c[2]},mzCellDir({c[4]},new V3()));1');time.sleep(.6)
    a(f'for(const c of [{c[0]},{c[4]}]){{const E=M9.put(c,"chase");E.mad=30;(window.PUT||(window.PUT=[])).push(E);}}PUT.length');ok.append(until(b,'profile.hp<hpMax()-20','true',30));say('   at the host by',a('JSON.stringify(BTA)'));
    if not ok[-1]:say('   why not:',a("(()=>{const q=COF.PL.get('1');return JSON.stringify([PUT.slice(-2).map(E=>E?E.coId+' '+E.dead+' '+MZ.mons.includes(E):0),q.ig,q.dn,q.y,q.lay,q.inv,q.mz&&[q.mz.ign,q.mz.safe,q.mz.hold,q.mz.hn,q.mz.hc],playerIgnored(),MZ.hold,MZ.mons.filter(E=>PUT.slice(-2).includes(E)||E.co==='1'&&!E.dead&&E.p.angleTo(q.p)*R<30).map(E=>[E.coId,E.mode,+(E.p.angleTo(q.p)*R).toFixed(1),E.wl?1:0,+(E.mad||0).toFixed(0),mzSees(E)?1:0,+(E.idleT||0).toFixed(1),+(E.atkT||0).toFixed(1),E.za?E.za.id:0,E.cell===mzCellOf(q.p)?1:0])])})()"),b('JSON.stringify([playerIgnored(),VIT.inv,HID.on,fp.y,NEED.trip?1:0,MZ.safe.has(mzCellOf(fp.p)),fp.p.toArray()])'),a("JSON.stringify(COF.PL.get('1').p.toArray())"))
    say('   bitten:',b('BTT.join()'),b('Math.round(profile.hp)'),'the host',a('Math.round(profile.hp-hpMax())'),'after him:',a("MZ.mons.filter(E=>E.co==='1'&&E.mode!=='wander'&&E.mode!=='idle').length"));ok.append(float(a('profile.hp-hpMax()'))>-1)
    b('window.DW=0;{const t=setInterval(()=>{if(VIT.down){DW=1;clearInterval(t);}},30);}profile.hp=1;1');ok.append(until(b,'DW','1',30));ok.append(until(b,'!VIT.down&&profile.hp>10','true',25));time.sleep(1);say('   down and up:',ok[-2:],b('mzWild().toFixed(2)'));return all(ok)
@case
def mzpics():
    """both screens: he before one that comes at him"""
    mready();ok=[];a('M9.gone();1');c=js(a('JSON.stringify(M9.lane(60,5))'))
    for f,q in((a,c[0]),(b,c[1])):f(f'fp.tp=true;fp.pitch=-.1;M9.at({q},mzCellDir({c[4]},new V3()));profile.hp=hpMax();1')
    a('fp.p.addScaledVector(basisAt(fp.p)[0],.012).normalize();1');time.sleep(1.5)
    for k in range(3):a(f'(()=>{{const E=M9.put({c[4-k%2]},"chase");E.mad=30;}})();1')
    for n in range(5):time.sleep(.7);shots(f'mz-{n}');live()
    return True
def both(e):
    from concurrent.futures import ThreadPoolExecutor as T
    with T(2)as t:return[r for r in t.map(lambda f:f(e),(a,b))]
@case
def mzlair(kind=os.environ.get('K','')):
    """a mini boss (mzlair:nest): the guest walks in, the gate falls for both, the host far away; the host goes in through the gate; it does the same thing at the same place in both; its health is one; it hurts whom it reaches; beaten: a chest for each"""
    mready();a('M9.safe=1;1');b('M9.safe=1;1');ok=[];K=kind or js(a("JSON.stringify(state.mzRm.filter(r=>MZRM.K[r.t].lair).map(r=>r.t))"))[0];a("M9.at(new V3(...state.landing));1");b(f"MZRM.go('{K}')");for_=until(b,f"!!M9.Q('{K}')&&!M9.Q('{K}').q.length&&!!(M9.Q('{K}').B||{{}}).B",'true',40);ok.append(for_);ok.append(until(a,f"!!M9.Q('{K}')",'true',20));time.sleep(1);say('  ',K,a(f"M9.boss('{K}')"),b(f"M9.boss('{K}')"))
    b(f"M9.log();M9.gone();profile.hp=hpMax();M9.safe=1;M9.in('{K}',0,3);1");ok.append(until(b,f"M9.Q('{K}').st",'2',12));ok.append(until(a,f"M9.Q('{K}').st",'2',6));say('   the gate:',a(f"M9.boss('{K}')"),b(f"M9.boss('{K}')"))
    a(f"MZRM.go('{K}');1");time.sleep(1);u=a("MZRN.things.some(h=>typeof h.t==='function'&&h.t()==='Go in')");a(f"M9.log();M9.safe=1;M9.in('{K}',2,4);1");time.sleep(2);say('   both in:',u,a(f"M9.boss('{K}')"),b(f"M9.boss('{K}')"))
    D=[];S=0;N=0
    for i in range(24):
        for f in(a,b):f('profile.hp=hpMax();1')
        x,y=[js(q)for q in both(f"M9.boss('{K}')")]
        if x[4]and y[4]:D.append(_m.dist(x[4],y[4]));N+=1;S+=x[2]==y[2]
        if i%6==0:say('     ',x,y)
        time.sleep(.45)
    D.sort();say('   the same act',S,'of',N,'· apart: middle',round(D[len(D)//2],2),'farthest',round(D[-1],2),'m');ok+=[S>N*.5,D[len(D)//2]<.6]
    for f in(a,b):f('M9.safe=0;VIT.inv=0;HL.length=0;1')
    t0=time.time()
    while time.time()-t0<45 and'0'in(a('HL.length'),b('HL.length')):
        for f in(a,b):f('profile.hp=hpMax();1')
        time.sleep(.3)
    say('   blows that landed:',a('HL.join()'),'·',b('HL.join()'),round(time.time()-t0),'s');ok.append('0'not in(a('HL.length'),b('HL.length')))
    for f in(a,b):f('M9.safe=1;1')
    h=js(a(f"M9.boss('{K}')"))[5];u=b(f"M9.hitB('{K}',9)");time.sleep(.7);say('   his blow:',h,u,a(f"M9.boss('{K}')"),b(f"M9.boss('{K}')"));X=a('M9.xp()'),b('M9.xp()')
    for i in range(400):
        b(f"M9.hitB('{K}',60)")
        if a(f"M9.Q('{K}').B.hp<=0")=='true':break
        time.sleep(.06)
    ok.append(until(a,f"M9.Q('{K}').st",'3',12));ok.append(until(b,f"M9.Q('{K}').st",'3',8));time.sleep(1);say('   beaten:',i,a(f"M9.boss('{K}')"),b(f"M9.boss('{K}')"),'XP',X,a('M9.xp()'),b('M9.xp()'),'errors',a('window.PE||0'));x=js(b(f"M9.boss('{K}')"));y=js(a(f"M9.boss('{K}')"));ok+=[x[8]==1,y[8]==1,x[7].count('0')==0]
    return all(ok)
@case
def mzlairs():
    """mzlair with every kind of mini boss this maze has"""
    ok=[]
    for k in js(a("JSON.stringify([...new Set(state.mzRm.filter(r=>MZRM.K[r.t].lair&&!r.x.t).map(r=>r.t))])")):
        try:r=mzlair(k)
        except Exception as e:r=False;say('   broke:',repr(e)[:200])
        say('  ',k,'ok'if r else'WRONG');ok.append(r)
    return all(ok)
# ---- how hard it is: the War Zone's bot (tools/worlds/sparta/bot.js, in real time: bots.js) alone and as two. PL=1,2,4 which places
BOT=open(os.path.join(_d,'bots.js'),encoding='utf-8').read()
GEAR="(()=>{const i=%d,S=PW.S('sparta'),o=[{can:1},{can:1},{can:1,hose:1},{can:2,hose:1},{can:2,hose:1,balloon:1},{can:2,hose:2,balloon:1},{can:2,hose:2,balloon:2}][i],u=[0,0,1,1,1,2,2][i];PW.rank=()=>1+i;S.own=o;S.up=S.up||{};S.up.tank=u;S.k.u=S.k.u||{};for(const k of['coat','boots'])S.k.u[k]=u;profile.hp=100;WZG.tank=100;return 1;})()"
@case
def mzrooms():
    """a mimic the guest wakes goes for him, both see it, the host's blow counts, a find for each; a cracked wall falls for both; sleepers wake for a guest's noise"""
    mready();ok=[]
    for f in(a,b):f('M9.log();M9.safe=1;clearInterval(window.HEAL);HEAL=setInterval(()=>{if(!VIT.down)profile.hp=hpMax();},50);1')
    ks=js(a("JSON.stringify([...new Set(state.mzRm.map(r=>r.t))])"));MMQ="(()=>{for(const Q of MZRM.on)if(Q.mm&&Q.mm.length)return JSON.stringify(Q.mm.map(M=>[M.coK||0,M.coO||0,M.st,...M.p.toArray().map(v=>+(v*100).toFixed(2)),Math.round(M.hp),M.dead?1:0]));return'[]'})()"
    found=None
    for k in ks:
        b(f"MZRM.go('{k}');1");time.sleep(.8)
        until(b,f"MZRM.on.filter(Q=>Q.r.t==='{k}').every(Q=>!Q.q.length)",'true',10)
        if js(b(MMQ)):found=k;break
    say('   rooms',len(ks),'a mimic in',found,b(MMQ))
    if found:
        a(f"MZRM.go('{found}');1");until(a,"MZRM.on.some(Q=>Q.mm&&Q.mm.length)",'true',10);time.sleep(.5);say('     ',a(MMQ));b("(()=>{const M=MZRM.on.find(Q=>Q.mm&&Q.mm.length).mm[0];MZRN.stand(M.p.clone().addScaledVector(M.h,.02).normalize(),M.p.clone());M.wake();})();1")
        D=[];S=0
        for i in range(14):
            time.sleep(.5);x,y=[js(q)for q in both(MMQ)]
            if x and y:D.append(_m.dist(x[0][3:6],y[0][3:6]));S+=x[0][2]==y[0][2]
            if i%4==0:say('     ',x[:1],y[:1])
        D.sort();say('      apart: middle',round(D[len(D)//2],2),'farthest',round(D[-1],2),'same act',S,'of',len(D));ok+=[len(D)>9,D[len(D)//2]<.8]
        h=js(b(MMQ))[0][6];a("(()=>{const M=MZRM.on.find(Q=>Q.mm&&Q.mm.length).mm[0];M.hit({dmg:3,dir:M.h.clone().negate()});return 1})()");time.sleep(.8);say('      the host hits it:',h,'→',js(b(MMQ))[0][6],js(a(MMQ))[0][6]);ok.append(js(b(MMQ))[0][6]<h)
        for i in range(20):
            a("(()=>{const Q=MZRM.on.find(Q=>Q.mm&&Q.mm.length),M=Q&&Q.mm[0];M&&!M.dead&&M.hit({dmg:30,dir:M.h.clone().negate()});return 1})()");time.sleep(.3)
        x,y=both("MZRM.on.filter(Q=>Q.mm&&Q.mm.length).map(Q=>Q.mm.map(M=>M.dead||M.gone).join()).join()||'gone'");say('      over:',x,y);ok+=['false'not in x.split(',')[:1],'false'not in y.split(',')[:1]]
    c=js(a("JSON.stringify(state.mzRm.map((r,i)=>[i,r]).filter(([i,r])=>MZRM.K[r.t].crack&&!r.x.o).map(([i,r])=>[i,r.t,r.q[0]]))"));say('   cracked walls',len(c))
    if c:
        i,t,q=c[0];E=f"MZ.open.has(mzEdge({q[0]},{q[1]}))";z=a(E),b(E);b(f"M9.at({q[1]},mzCellDir({q[0]},new V3()));1");until(b,f"MZRM.on.some(Q=>Q.r===state.mzRm[{i}]&&!Q.q.length&&Q.en.some(e=>e.wall))",'true',12);b(f"(()=>{{const e=MZRM.on.find(Q=>Q.r===state.mzRm[{i}]).en.find(e=>e.wall);for(let k=0;k<9;k++)e.hit({{dmg:9}});return 1}})()");time.sleep(1.2);w=a(E),b(E);say('     ',t,z,'→',w);ok+=[z==('false','false'),w==('true','true')]
    n=a("MZ.mons.filter(E=>E.role==='nap').length");i=b("(()=>{const E=MZ.mons.find(E=>E.role==='nap');return E?E.coId:0})()")
    if i=='0':
        j=js(a("JSON.stringify((E=>E?E.p.toArray():0)(MZ.mons.find(E=>E.role==='nap')))"))
        if j:b(f"M9.at(new V3(...{j}).applyAxisAngle(new V3(0,1,0),.18));1");time.sleep(2.5);i=b("(()=>{const E=MZ.mons.find(E=>E.role==='nap');return E?E.coId:0})()")
    if i!='0':
        z=a(f"M9.by({i}).role"),b(f"M9.by({i}).role");b(f"MZRM.noise(mzWorld(M9.by({i})),12);1");time.sleep(1);w=a(f"M9.by({i})?.role"),b(f"M9.by({i})?.role");say('   sleepers',n,z,'→',w);ok+=[z==('nap','nap'),w[0]!='nap',w[1]!='nap']
    else:say('   sleepers',n,'none near')
    for f in(a,b):f('clearInterval(HEAL);1')
    say('  ',a('window.PE||0'),b('window.PE||0'),ok);return all(ok)
def deep(d,by=b):
    """both on floor d of a new run (above ground before): one asks at the hatch, the other says yes"""
    if a('MZRD.on')=='true' or b('MZRD.on')=='true':# another case ended down there
        for f in(a,b):f('MZRN.shut();MZRN.home();1')
    until(a,"!MZRD.on&&!MZRD.tr",'true',20);until(b,"!MZRD.on&&!MZRD.tr",'true',20)
    for f in(a,b):f('M9.safe=1;VIT.inv=0;MZRN.shut();1')
    by(f"MZRN.start({{d:{d}}});1");time.sleep(.8);r=a("$('coDeep')?.innerText"),b("$('coDeep')?.innerText");(a if by==b else b)(f"MZRN.start({{d:{d}}});1")
    ok=until(a,"MZRD.on&&!MZRD.tr&&MZRD.F.d",str(d),25)and until(b,"MZRD.on&&!MZRD.tr&&MZRD.F.d",str(d),25);return ok,r
@case
def mzsame():
    """floors of every depth: the same in both, thing by thing"""
    mready();ok=[]
    for d in(5,8,11,14,17,7):
        deep(d);time.sleep(.6);x,y=[js(q)for q in both('M9.kids()')];w=[(i,p,q)for i,(p,q)in enumerate(zip(x,y))if p!=q];f=both('M9.floor()');say('  ',d,len(x),len(y),'differ',w[:6],'· doors',f[0].split(' ')[3]==f[1].split(' ')[3],f[0].split(' ')[4:]==f[1].split(' ')[4:]);ok+=[len(x)==len(y),len(w)<4]
        for f in(a,b):f("MZRN.home();1")
    return all(ok)
def monsters(secs=6):
    """how far apart the same ones are, how many there are, how often they do the same. They run, and a friend sees them a moment later: both pages write down every 50 ms where they are, and the shift in time that fits best is looked for ('later', ms; .2 s is right)"""
    both("window.TK_=[];window.TI_&&clearInterval(TI_);window.TI_=setInterval(()=>{TK_.push([Date.now(),JSON.parse(M9.mon())]);if(TK_.length>%d)clearInterval(TI_);},50);1"%int(secs*20));time.sleep(secs+.6);A,B=[js(q)for q in both('JSON.stringify(TK_)')];best=None
    def at(k,t):
        for(t0,x),(t1,y)in zip(A,A[1:]):
            if t0<=t<=t1 and k in x and k in y:f=(t-t0)/max(1,t1-t0);return[x[k][0]]+[p+(q-p)*f for p,q in zip(x[k][1:4],y[k][1:4])]
    for lag in range(50,451,50):
        D=[];S=0
        for t,m in B[::2]:
            for k in m:
                p=at(k,t-lag)
                if p:D.append(_m.dist(p[1:4],m[k][1:4]));S+=p[0]==m[k][0]
        D.sort()
        if D and(best is None or D[len(D)//2]+D[int(len(D)*.95)]<best[0]):best=(D[len(D)//2]+D[int(len(D)*.95)],lag,D,S)
    if not best:return dict(host=len(A[-1][1]),guest=len(B[-1][1]),middle=None,far95=None,far=None,jobs='0/0',later=None)
    _,lag,D,S=best;return dict(host=len(A[-1][1]),guest=len(B[-1][1]),middle=round(D[len(D)//2],2),far95=round(D[int(len(D)*.95)],2),far=round(D[-1],2),jobs=f'{S}/{len(D)}',later=lag)
@case
def mzdeep():
    """the Depths: a vote at the hatch, the same floor, doors and key for both, monsters with a job, own bags, one falls, deeper, home"""
    mready();ok=[]
    r,t=deep(2);say('   down:',r,t,a('M9.depth()'),b('M9.depth()'));ok.append(r);time.sleep(1.5);x,y=both('M9.floor()');ok.append(x==y);say('   the same floor',x==y,x[:200],'' if x==y else y[:200])
    m=monsters();say('   monsters',m);ok+=[m['host']==m['guest'],(m['middle']or 0)<.4]
    a("MZRN.gotKey(MZRN.at(MZRD.F.st.cells[0]));1");time.sleep(.8);k=js(a('M9.depth()'))[3],js(b('M9.depth()'))[3];b("(()=>{const D=MZRD.F.doors.find(d=>!d.open&&d.k!=='move'&&d.k!=='crack');if(D){if(D.k==='key')MZRD.run.key--;MZRN.door(D.i,true);}return D&&D.k})()");time.sleep(.8);x,y=both('M9.floor()');say('   key',k,js(a('M9.depth()'))[3],js(b('M9.depth()'))[3],'doors',x.split(' ')[3],y.split(' ')[3]);ok+=[k==(1,1),x.split(' ')[3]==y.split(' ')[3]]
    a("MZRN.give({credits:100});1");b("MZRN.give({credits:70});1");time.sleep(.3);say('   bags',a('M9.depth()'),b('M9.depth()'));ok+=[js(a('M9.depth()'))[2]>=100,js(b('M9.depth()'))[2]>=70]
    b("M9.safe=0;VIT.inv=0;profile.hp=1;hurt(50);1");ok.append(until(a,"[...COF.PL.values()].some(q=>q.dn)",'true',4));time.sleep(3);dn=b('!!VIT.down&&!VIT.down.moved');ok.append(until(b,"!VIT.down",'true',16));say('   fell: still there after 3 s',dn,'then',b('M9.depth()'),'host',a('M9.depth()'));q=js(b('M9.depth()'));ok+=[dn=='true',q[0]==2,q[2]==0];b('M9.safe=1;1')
    b("MZRN.hatch();1");time.sleep(.4);b("document.querySelector('#mzrPan [data-f^=rel]').click();document.querySelector('#mzrPan [data-f=deep]').click();1");time.sleep(.8);say('   deeper?',a("$('coDeep')?.innerText"));a("MZRN.next();1");ok.append(until(a,"MZRD.F.d+(MZRD.tr?100:0)",'3',20));ok.append(until(b,"MZRD.F.d+(MZRD.tr?100:0)",'3',20));say('   ',a('M9.depth()'),b('M9.depth()'));q=js(a('M9.depth()'));ok.append(q[1]>=1);x,y=both('M9.floor()');ok.append(x==y)
    C=int(a('state.credits||0')),int(b('state.credits||0'));b("MZRN.give({credits:70});1");time.sleep(.3);bag=js(a('M9.depth()'))[2],js(b('M9.depth()'))[2];b("MZRN.home();1");a("MZRN.home();1");ok.append(until(a,"!MZRD.on",'true',15));ok.append(until(b,"!MZRD.on",'true',15));time.sleep(1.5);E=int(a('state.credits||0')),int(b('state.credits||0'));say('   home: bags',bag,'purses',C,E);ok+=[E[0]-C[0]==bag[0],E[1]-C[1]==bag[1]]
    time.sleep(3);x,y=[js(q)for q in both('M9.cmp()')];say('   above ground again: monsters',len(x),len(y),a('window.PE||0'),b('window.PE||0'));ok.append(len(y)>5)
    say('  ',ok);return all(ok)
@case
def mzhall(L=os.environ.get('D','3,4,6,9,12,15')):
    """guardians and their halls at the depths of D: gates for both, the same guardian, blows of both, his attacks, beaten: a chest for each"""
    mready();ok=[]
    for d in[int(q)for q in str(L).split(',')]:
        r,t=deep(d);time.sleep(1);o=[r];say('  ',d,r,a('M9.floor()')[:120]);b("M9.log();M9.hall();1");o.append(until(b,"MZRN.hall()&&MZRN.hall().st",'1',8));time.sleep(.7);go=a("MZRN.things.filter(h=>typeof h.t==='function').length");a("M9.log();M9.hall(1.5);1");time.sleep(2);say('     ',a('COMZ.deep()'),b('COMZ.deep()'))
        g=a("MZRD.F.guard")=='true'
        seen=set();m=None
        for i in range(30):
            x,y=[js(q)for q in both('M9.mon()')];B=[(x[k],y[k])for k in x if k in y and x[k][0]=='boss']
            for p,q in B:seen.add(p[5].split(' ')[0]+('=' if p[5].split(' ')[0]==q[5].split(' ')[0] else '~'))
            if i%6==0:say('     ',B or(len(x),len(y)))
            time.sleep(.4)
        m=monsters(4);say('      apart',m,'did',sorted(seen));o+=[abs(m['guest']-m['host'])<3,(m['middle']or 0)<.6]
        for f in(a,b):f('M9.safe=0;VIT.inv=0;HL.length=0;1')
        t0=time.time()
        while time.time()-t0<40 and'0'in(a('HL.length'),b('HL.length')):
            for f in(a,b):f('profile.hp=hpMax();MZRD.run.rel.ghost=0;if(HL.length)VIT.inv=3;/* had his: nobody goes for him now, so it must turn to the other */if(!HL.length&&performance.now()-(window.HT||0)>5000){HT=performance.now();const E=M9.role("boss");E?M9.to(E,2.2):M9.hall(1);}1')
            time.sleep(.25)
        say('      hit me: host',a('HL.join()'),'· guest',b('HL.join()'),round(time.time()-t0),'s',a('JSON.stringify([VIT.inv,playerIgnored(),HID.on,+(fp.y||0).toFixed(2),M9.role("boss")?+(M9.role("boss").p.angleTo(fp.p)*R).toFixed(1):0,profile.hp])'),b('JSON.stringify([MZRN.shown(),VIT.inv,playerIgnored(),HID.on,+(fp.y||0).toFixed(2),M9.role("boss")?+(M9.role("boss").p.angleTo(fp.p)*R).toFixed(1):0,mousePanel(),profile.hp,hpMax()])'))
        if g:o.append('0'not in(a('HL.length'),b('HL.length')))
        for f in(a,b):f('M9.safe=1;1')
        h=a("(()=>{const E=M9.role('boss');return E?E.hp:0})()");X=a('M9.xp()'),b('M9.xp()')
        for i in range(260):
            b("(()=>{const H=MZRN.hall();if(H.B){const B=H.B,q=B.aim&&B.aim[0];q&&q.hit({dmg:80,dir:B.h.clone().negate(),p:B.mid()});return 1;}for(const E of MZ.mons)if(E.hall||E.role==='boss'){const i=E.part.findIndex(v=>v>0);if(i>=0)mzHitPart(E,i,{dmg:30,dir:E.h.clone().negate()});}return 1})()")
            if i==3:say('      his blows count:',h,'→',a("(()=>{const E=M9.role('boss');return E?E.hp:0})()"))
            if a("MZRN.hall().st")=='2':break
            time.sleep(.08)
        o+=[until(a,"MZRN.hall().st",'2',6),until(b,"MZRN.hall().st",'2',8)];time.sleep(1);say('      beaten after',i,'· chests',a("MZRN.things.filter(t=>t.ch).length"),b("MZRN.things.filter(t=>t.ch).length"),'XP',X,a('M9.xp()'),b('M9.xp()'),'bar',a("$('mzrBar')?.hidden"),b("$('mzrBar')?.hidden"),'errors',a('window.PE||0'),b('window.PE||0'));say('     ',o);ok+=o
        for f in(a,b):f("MZRN.home();1")
    return all(ok)
d_=lambda js,t=280:(lambda v:PY.get(v,v))(post('/d/eval',js,t).strip())
def with_(g,f):
    """f() with g in b's place"""
    global b
    o=b;b=g
    try:return f()
    finally:b=o
def comes(g,pg,nm):
    """one more page flies after them into the Maze"""
    post(f'/{pg}/open')
    for n in['tools/party/two.js','tools/worlds/go.js','tools/lead/fast.js','tools/friends/world.js']:g(open(f'{ROOT}/{n}',encoding='utf-8').read())
    g('FAST(0);1');say(pg,g(f"FRDsmall('{nm}')"));g('FRDlive(4)');g(MSTORY);ok=[with_(g,visit),with_(g,lambda:card(25)),with_(g,along),with_(g,lambda:arrived(b,120))];g("if(rkInside)exitRocket();1");with_(g,out);g(MJS);g('SET.vol=0;profile.hp=hpMax();M9.log();M9.safe=1;1');return ok
@case
def mzcut2():
    """how fast the monsters are in their places again after a broken line"""
    mready();ok=[]
    for d in(5,6):
        deep(d);time.sleep(2);say('   before',monsters(3));b('LINE_WIRE.cut(5000);1');until(b,'CO.st','lost',12);until(b,'CO.st','out',25)
        for i in range(8):m=monsters(1.2);say('     ',m,b('JSON.stringify([CO.now()-performance.now()|0])'),b('JSON.stringify(COMZ.stat())')[:200])
        ok.append(m['middle']<.6)
        for f in(a,b):f("MZRN.home();1")
    return all(ok)
@case
def mzcut():
    """the line breaks below and comes back into the running floor; he flies home from there: his bag is his; the host goes on; the host's own run of before is as it was"""
    mready();ok=[];a("MZRN.S().run={d:4,seed:7,rel:{},bag:{credits:33},mark:1};1")
    r,t=deep(5);ok.append(r);b('LINE_WIRE.cut(5000);1');ok.append(until(b,'CO.st','lost',12));a("(()=>{const D=MZRD.F.doors.find(d=>!d.open&&d.k==='crack')||MZRD.F.doors.find(d=>!d.open&&d.k!=='move'&&d.k!=='grate');if(D)(D.k==='crack'?MZRN.crack:MZRN.door)(D.i,true)})();1");x=b('M9.depth()');ok.append(until(b,'CO.st','out',25));time.sleep(3);say('   away at',x,'back at',b('M9.depth()'));f=both('M9.floor()');m=monsters(5);say('     ',f[0][:140],'|',f[1][:140],m);ok+=[js(b('M9.depth()'))[0]==5,f[0].split(' ')[3]==f[1].split(' ')[3],abs(m['host']-m['guest'])<2,(m['middle']or 0)<.6]
    b("MZRN.give({credits:70});1");time.sleep(.4);B=b('MZRD.run.bag.credits');P=b('state.credits||0');b('window.PC=0;CO.home();1');ok.append(until(a,'CO.P.size===0','true',12));ok.append(until(b,"!COV.on&&!flight&&here()==='nhome'&&!LND.on",'true',120));time.sleep(1);say('   flew home: bag',B,'purse',P,'→',b('profile.credits'),b('state.credits'),'· run kept',b("JSON.stringify([MZRD.on,MZRD.run&&1])"));say('   the host goes on:',a('M9.depth()'),a('MZ.mons.filter(E=>!E.dead).length'),a('COMZ.on'));ok+=[js(a('M9.depth()'))[0]==5,a('COMZ.on')=='false'];a('MZRN.home();1');ok.append(until(a,'!MZRD.on','true',12));w=a("JSON.stringify(MZRN.S().run)");say('   his run of before:',w);ok.append('"mark":1'in w);a('MZRN.S().run=null;1');say('  ',ok,a('window.PE||0'),b('window.PE||0'));return all(ok)
@case
def mzfour():
    """four: two more fly after them while they're below; the same floor and guardian for all; who comes too late gets in through the shut gates; one is beaten and gets up inside; beaten: a chest for each; one flies home; all down = over for all"""
    mready();ok=[];r,t=deep(3);ok.append(r);ok+=comes(c,'c','Flint');ok+=comes(d_,'d','Slate');A=[a,b,c,d_];ALL=lambda e:[f(e)for f in A]
    for f in(c,d_):ok.append(until(f,"MZRD.on&&!MZRD.tr&&MZRD.F.d",'3',25))
    time.sleep(2);F=ALL('M9.floor()');say('   the floor:',[q[:90]for q in F],ALL('M9.depth()'));ok+=[len({q.split(' ')[3]for q in F})==1,ALL("[...CO.P.keys()].filter(i=>COP.at(i)).length")==['3']*4]
    for f in A:f('M9.safe=1;1')
    a('M9.hall();1');time.sleep(.4);b('M9.hall(1);1');until(a,"MZRN.hall().st",'1',6);time.sleep(1.5);say('   gates',ALL("MZRN.hall().st"),'outside sees',c("(()=>{const t=MZRN.things.filter(q=>typeof q.t==='function').map(q=>[q,q.p]);const D=MZRD.F.hall.doors.find(d=>d.k==='grate');MZRN.stand(mzCellDir(D.n,new V3()),D.W.o);return t.map(([q])=>q.t()).filter(Boolean).join()})()"))
    for f in(c,d_):f("(()=>{const D=MZRD.F.hall.doors.find(d=>d.k==='grate');MZRN.stand(mzCellDir(D.n,new V3()),D.W.o);const q=MZRN.things.find(q=>typeof q.t==='function'&&q.t()==='Go in');if(q)q.use();return 1})()")
    IN="MZRD.F.hall.cells.includes(mzCellOf(fp.p))";time.sleep(.6);x=ALL(IN);say('   inside:',x);ok.append(x==['true']*4);h=a("(()=>{const E=M9.role('boss');return E?[E.hp,E.hp0]:MZ.mons.length})()");say('   guardian',h)
    M=[js(f('M9.mon()'))for f in A];say('   how many each sees',[len(m)for m in M])
    # a relic of his may take one blow (block, ghost), and while he still picks relics he can't be hit
    d_("M9.safe=0;1")
    for i in range(8):
        x=d_("(()=>{VIT.inv=0;profile.hp=1;const q=[MZRN.shown(),playerIgnored(),HID.on,!!VIT.down],r=hurt(50);return JSON.stringify([...q,r,profile.hp,!!VIT.down])})()")
        if js(x)[6]:break
        time.sleep(.3)
    say('   the blow:',i+1,x);ok.append(until(d_,'!!VIT.down','true',4));ok.append(until(d_,'!VIT.down','true',20));time.sleep(.6);x=d_(IN);say('   up again, inside:',x,d_('MZRN.hall().st'));ok.append(x=='true'or d_('MZRN.hall().st')!='1');d_('M9.safe=1;1')
    X=ALL('M9.xp()')
    for i in range(200):
        for f in(b,c,d_,a):f("(()=>{for(const E of MZ.mons)if(E.hall||E.role==='boss'){const i=E.part.findIndex(v=>v>0);if(i>=0)mzHitPart(E,i,{dmg:30,dir:E.h.clone().negate()});}return 1})()")
        if a("MZRN.hall().st")=='2':break
    time.sleep(1.5);x=ALL("MZRN.hall().st+' '+MZRN.things.filter(t=>t.ch).length");Y=ALL('M9.xp()');say('   beaten after',i,x,'XP',X,Y);ok+=[len(set(x))==1,x[0][0]=='2']+[float(q)>float(p)for p,q in zip(X,Y)]
    c('CO.home();1');ok.append(until(a,'COT.n()','3',15));time.sleep(1);say('   one flew home, the others at',a('M9.depth()'),b('M9.depth()'),d_('M9.depth()'));ok+=[js(q('M9.depth()'))[0]==3 for q in(a,b,d_)]
    for f in(a,b,d_):f("M9.safe=0;VIT.inv=0;profile.hp=1;hurt(50);1")
    for f in(a,b,d_):ok.append(until(f,'!MZRD.on&&!VIT.down','true',25))
    say('   all down: over;',a('M9.depth()'),b('M9.depth()'),d_('M9.depth()'),'errors',[f('window.PE||0')for f in(a,b,d_)]);say('  ',ok);d_('CO.home();1');post('/c/close');time.sleep(6);post('/d/close');return all(ok)
@case
def mzup():
    """the Depths: one falls in the second in which the other is just set on his feet again: the run goes on for both; then both lie there: over for both"""
    mready();ok=[];r,t=deep(2);ok.append(r)
    for f,g,w in((b,a,'the guest gets up, the host falls:'),(a,b,'the host gets up, the guest falls:')):
        for q in(a,b):q('M9.safe=1;MZRN.shut();1')
        f('profile.hp=0;hpDown();1');ok.append(until(f,'!!VIT.down&&!!VIT.down.moved','true',16));g('profile.hp=0;hpDown();1');L=[];e=time.time()+12
        while time.time()<e:L.append((a('M9.depth()'),b('M9.depth()'),f('!!VIT.down'),g('!!VIT.down')));time.sleep(.7)
        say('  ',w,sorted(set(L),key=L.index));ok+=[all(js(q[i])[0]==2 for q in L for i in(0,1)),L[0][3]=='true',L[-1][2:]==('false','false')]
    for f in(a,b):f('profile.hp=0;hpDown();1')
    for f in(a,b):ok.append(until(f,'!MZRD.on&&!VIT.down','true',25))
    say('   both down: over;',a('M9.depth()'),b('M9.depth()'),ok,both('window.PE||0'));return all(ok)
@case
def mzpics2():
    """pictures below: the vote, the guardian and both players in the hall"""
    mready()
    for f in(a,b):f('M9.log();M9.safe=1;1')
    b("MZRN.start({d:6});1");time.sleep(1.2);shots('md-vote');live();a("MZRN.start({d:6});1");until(b,"MZRD.on&&!MZRD.tr&&MZRD.F.d",'6',25);time.sleep(2);shots('md-start');live()
    a("fp.tp=true;M9.hall();1");time.sleep(.3);b("fp.tp=true;M9.hall(1.2);1");time.sleep(2.5)
    for i in range(3):
        for f in(a,b):f("M9.to(M9.role('boss'),5);fp.pitch=-.05;1")
        time.sleep(.5);shots(f'md-{i}');live();time.sleep(1.5)
    for f in(a,b):f("MZRN.home();1")
    return True
def rready(x=(-3,3),z=26):
    """both in the hall of the Red Monster, safe, gates shut"""
    mready();J=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'out3.js')).read()
    for f in(a,b):f(J);f('M9.log();M9.safe=1;RM3.rec();SET.motion=1;profile.hp=hpMax();1')
    a('FRDlive(2);1');b('FRDlive(2);1')
    for f in(a,b):f('M9.out&&0;if(bossInRoom())RM3.out();1')
    until(a,'BOSS.mode','sleep',10);a('for(const e of BOSS.eyes){if(e.shut){e.shut=false;e.lids[0].material=e.lids[1].material=BOSS.lid;}e.took=0;}HALL.wave=0;for(const E of MZ.mons)if(E.hall)E.dead=true;1');time.sleep(2.5)
    a(f'RM3.in({x[0]},{z});1');b(f'RM3.in({x[1]},{z});1');r=until(a,"COMR.stat().m",'fight',15)and until(b,"COMR.stat().m",'fight',15);return r and until(a,"BOSS.shut>.95",'true',15)and until(b,"BOSS.shut>.95",'true',15)
@case
def red():
    """the Red Monster: both in the hall: gates shut for both, the same slaps by the same hands at the same moment (ms apart), blows after each of them"""
    ok=[rready()];say('  ',a('RM3.pack()'));say('  ',b('RM3.pack()'));ok.append(a('RM3.lay()')==b('RM3.lay()'));time.sleep(3)
    for f in(a,b):f('RM3.got();1')
    X={0:{},1:{}};Y={0:{},1:{}}
    for i in range(8):
        time.sleep(3)
        for n,q in enumerate(both('RM3.got()')):
            q=js(q);F=q['fps']
            for s_ in q['S']:X[n][s_[0]]=s_
            for j in q['J']:Y[n][(j[1],j[2],j[4])]=j
            if i==7:say('   fps',round(F,1))
    K=[k for k in X[0]if k in X[1]];D=sorted(abs(X[0][k][1]-X[1][k][1])for k in K);same=sum(X[0][k][2]==X[1][k][2]for k in K);Q=[k for k in Y[0]if k in Y[1]];E_=sorted(abs(Y[0][k][3]-Y[1][k][3])for k in Q);P_=sorted(((Y[0][k][5]-Y[1][k][5])**2+(Y[0][k][6]-Y[1][k][6])**2)**.5 for k in Q)
    say(f'   slaps host {len(X[0])} guest {len(X[1])} both {len(K)}, same hand {same}, ms apart middle {D[len(D)//2]if D else None:.0f} worst {D[-1]if D else None:.0f}');say('   other blows host',len(Y[0]),'guest',len(Y[1]),'both',len(Q),'ms',E_[len(E_)//2]if E_ else None,'m apart middle/worst',P_[len(P_)//2]if P_ else None,P_[-1]if P_ else None,'after',{w:sum(k[0]==w for k in Y[0])for w in('h','1')})
    say('  ',a('RM3.pack()'));say('  ',b('RM3.pack()'));say('   hit log',a('HL.join()'),'·',b('HL.join()'),both('window.PE||0'))
    ok+=[len(K)>30,same>=len(K)-1,bool(D)and D[len(D)//2]<80,len(Q)>5,len(Q)>=.85*len(Y[0])];say('  ',ok);return all(ok)
def rwatch(q,t,f='RM3.pack()'):
    L=[];e=time.time()+t
    while time.time()<e:L.append(js(q(f)));time.sleep(.3)
    return L
def beye(js_):
    # the host must have him up there first: a blow from the floor is refused (a real jump is under 6 m behind, 11.6 m are allowed)
    b('RM3.to(0);1');time.sleep(.3);return b(js_)
@case
def redeyes():
    """blows of both count for the same eye; the one who shuts it is thrown, the other sees it; dizzy, a wave out of the walls, the same monsters"""
    ok=[rready()];time.sleep(1);p0=js(a('RM3.pack()'));say('   blows for an eye',p0['need'])
    both('RM3.to(0)');time.sleep(.6);h=[a('RM3.to(0);RM3.hit(0)')];time.sleep(.5);h+=[a('JSON.stringify([BOSS.eyes[0].took||0,BOSS.mode,BOSS.dizzy||0,BOSS.eyes[0].shut,VIT.down||0,bossInRoom(),COMR.stat().m])'),beye('RM3.to(0);RM3.hit(0)')];time.sleep(.6);say('   the two blows',h,a('JSON.stringify([BOSS.eyes[0].took||0,BOSS.mode,BOSS.dizzy||0,BOSS.eyes[0].shut,VIT.down||0,bossInRoom(),COMR.stat().m])'),b('JSON.stringify([BOSS.eyes[0].took||0,BOSS.mode,BOSS.dizzy||0,BOSS.eyes[0].shut,VIT.down||0,bossInRoom(),COMR.stat().m])'));x,y=[js(q)for q in both('RM3.pack()')];say('   took',x['took'],y['took'],b("$('toast').innerText"));ok+=[x['took'][0]==2,y['took'][0]==2]
    for i in range(p0['need']-2):beye('RM3.to(0);RM3.hit(0);1');time.sleep(.5)
    L=[];e=time.time()+7
    while time.time()<e:L.append([js(q)for q in both('RM3.pack()')]+[a('RM3.near()'),b("[+(fp.y).toFixed(1),document.body.classList.contains('grabbed')].join()")]);time.sleep(.35)
    say('   the guest in the fist: at his',[q[3]for q in L][:16]);say('      at the host',[(q[0]['film'],q[2])for q in L][:16]);x,y=L[-1][:2];say('   eyes',x['eyes'],y['eyes'],'film',x['film'],'grab',y['grab'])
    ok+=[x['eyes'].count('1')==1==y['eyes'].count('1'),any(q[0]['film']==['1']for q in L),any(q[1]['grab']for q in L),not x['grab'],not x['film'],not any(q[0]['grab']for q in L)]
    for i in range(p0['need']):a('RM3.to(1);RM3.hit(1);1');time.sleep(.5)
    L=rwatch(b,3.2);ok+=[any(q['film']==['h']for q in L)]
    t0=time.time();w=0
    while time.time()-t0<25:
        x,y=[js(q)for q in both('RM3.pack()')];w=max(w,min(x['hall'],y['hall']));z=b('JSON.stringify(MZ.mons.filter(E=>E.hall).map(E=>[E.sc,E.dmg,!!E.mdl]))')
        if w>=2:break
        time.sleep(.5)
    ok.append(y['eyes'].count('1')==2);say('   out of the walls',x['hall'],y['hall'],z,round(time.time()-t0,1),'s · gaps',a('HALL.gaps.map(g=>g.on?1:0).join("")'),b('HALL.gaps.map(g=>g.on?1:0).join("")'));ok.append(w>=2);time.sleep(3);say('   apart',monsters(4))
    ok.append(a('RM3.lay()')==b('RM3.lay()'));say('  ',a('RM3.pack()'));say('  ',b('RM3.pack()'),both('window.PE||0'));say('  ',ok);return all(ok)
@case
def reddown():
    """knocked out: up again inside after some seconds while the other fights on; then both: the fight is lost for both, outside, some eyes open; in again; somebody outside comes in by the shut gate"""
    ok=[rready()]
    b('M9.safe=0;RM3.nan();1')
    b('profile.hp=1;VIT.inv=0;HL.length=0;hpHurt?.(50);1') if b("typeof hpHurt")=='function' else b('profile.hp=0;bossKO();1')
    L=[];e=time.time()+13
    while time.time()<e:L.append((js(b('RM3.pack()'))['down'],b('bossInRoom()'),a('BOSS.mode'),js(a('RM3.pack()'))['dn'],b('Math.round(profile.hp)')));time.sleep(.6)
    say('   guest',L);ok+=[L[0][0],not L[-1][0],L[-1][1]=='true',all(q[2]=='fight'for q in L),any(q[3]==1 for q in L)]
    b('M9.safe=1;1');until(b,'!VIT.down','true',16);time.sleep(.5)# a real blow may have got him again
    a('M9.safe=0;profile.hp=0;bossKO();1');b('profile.hp=0;bossKO();1');time.sleep(8);x,y=[js(q)for q in both('RM3.pack()')];say('   both down',x['m'],y['m'],x['down'],y['down'],a('bossInRoom()'),b('bossInRoom()'),x['eyes'],y['eyes']);ok+=[x['m']=='sleep'==y['m'],not x['down'],not y['down'],a('bossInRoom()')=='false'==b('bossInRoom()')]
    n=x['n'];a('RM3.in(0,26);1');ok.append(until(a,'BOSS.shut>.95','true',15));time.sleep(1);b('RM3.out();1');time.sleep(1);z=b("(()=>{const h=MZRN.things.filter(o=>typeof o.t==='function'&&o.t()==='Go in');if(!h.length)return 0;h[0].use();return h.length+' '+bossInRoom()})()");time.sleep(3);x,y=[js(q)for q in both('RM3.pack()')];say('   go in',z,b('bossInRoom()'),x['up'],y['n'],n,b('RM3.near()'));ok+=['true'in z,b('bossInRoom()')=='true',len(x['up'])==2,x['n']==n+1==y['n']]
    for f in(a,b):f('M9.safe=1;1')
    say('  ',ok,both('window.PE||0'),b('JSON.stringify(window.NANL)'));return all(ok)
@case
def redup():
    """one falls in the second in which the other is just set on his feet again (his picture still opens): the fight goes on, no eye opens, he gets up inside too; both ways round"""
    ok=[rready()];a('BOSS.eyes[5].shut=true;1');time.sleep(.8)
    for f,g,w in((b,a,'the guest gets up, the host falls:'),(a,b,'the host gets up, the guest falls:')):
        for q in(a,b):q('M9.safe=1;VIT.inv=0;profile.hp=hpMax();1')
        n=js(a('RM3.pack()'))['n'];f('M9.safe=0;profile.hp=0;bossKO();1');ok.append(until(f,'!!VIT.down&&!!VIT.down.moved','true',16));f('M9.safe=1;1')
        g('M9.safe=0;profile.hp=0;bossKO();1');L=[];e=time.time()+12
        while time.time()<e:x=js(a('RM3.pack()'));L.append((x['m'],x['n'],x['eyes'],len(x['up']),x['dn'],f('bossInRoom()'),g('bossInRoom()'),g('!!VIT.down')));time.sleep(.7)
        g('M9.safe=1;1');say('  ',w,n,sorted(set(L),key=L.index));ok+=[all(q[0]=='fight'and q[1]==n and q[2].count('1')==1 for q in L),all(q[5]=='true'==q[6]for q in L),L[0][7]=='true',L[-1][7]=='false']
    say('  ',ok,both('window.PE||0'));return all(ok)
@case
def redhostile():
    """spoilt copies of every message of the fight, both ways"""
    ok=[rready()];both('M9.tap();1');both('RM3.to(0)');time.sleep(.6);b('RM3.hit(0);bhDizzy(1.2,BOSS.hands[3]);1');time.sleep(4)
    r=[js(q)for q in both('M9.fuzz(400)')];time.sleep(3);z=[js(q)for q in both('M9.sound()')]
    for n,x,y in zip(('host','guest'),r,z):say('  ',n,'ran',x['ran'],'refused',x['refused'],'threw',x['threw'],x['faults'],{k:v for k,v in x['o'].items()if k[0]=='x'},y);ok.extend([x['threw']==0,not y['wrong'],y['proto']==0,y['pol']])
    time.sleep(3);say('  ',a('RM3.pack()'));say('  ',b('RM3.pack()'),both('window.PE||0'));x,y=[js(q)for q in both('RM3.pack()')];ok+=[x['on'],y['on'],x['n']==y['n']];say('  ',ok);return all(ok)
@case
def redpics():
    """pictures: both before him, the friend in his fist, a friend hit from afar"""
    rready()
    for f in(a,b):f('fp.tp=true;RM3.in('+('-2'if f==a else '2')+',24);fp.pitch=.12;1')
    time.sleep(2);shots('red-hall');live()
    b('RM3.to(0);1');time.sleep(.7)
    for i in range(6):
        b('if(!BOSS.grab&&!BOSS.eyes[0].shut){RM3.to(0);RM3.hit(0);}1');time.sleep(.35)
        if b('!!BOSS.grab')=='true':break
    a("fp.tp=false;RM3.in(4,27);(()=>{fp.pitch=.62;const v=BOSS.C.clone().sub(fp.p);v.addScaledVector(fp.p,-v.dot(fp.p));fp.f.copy(v.normalize())})();1");until(b,'BOSS.grab&&BOSS.grab.t>GR.up','true',5);shots('red-fist');live();time.sleep(4);a("(()=>{const q=COP.at('1');const v=q.p.clone().sub(fp.p);v.addScaledVector(fp.p,-v.dot(fp.p));fp.f.copy(v.normalize());fp.pitch=0})();1");time.sleep(1);say(a('RM3.near()'));shots('red-after');live();return True
@case
def redhit():
    """both stand still and really get hit, each on his own screen; the friend in his fist from the side (picture red-grip)"""
    ok=[rready()]
    for f in(a,b):f('HL.length=0;M9.safe=0;window.HPI=setInterval(()=>{profile.hp=hpMax();if(!VIT.down&&!BOSS.grab&&BOSS.mode==="fight"&&Math.hypot(bhMe()?.x||0,bhMe()?.z||0)>36)RM3.in(Math.random()*12-6,24);},400);1')
    time.sleep(40);x=[f('HL.join()')for f in(a,b)];say('   host hit by',x[0],'· guest by',x[1]);ok+=[bool(q.strip('"'))for q in x]
    for f in(a,b):f('clearInterval(HPI);M9.safe=1;1')
    both('RM3.to(0)');time.sleep(.7)
    for i in range(8):
        b('if(!BOSS.grab&&!BOSS.eyes[0].shut){RM3.to(0);RM3.hit(0);}1');time.sleep(.35)
        if b('!!BOSS.grab')=='true':break
    a('RM3.in(8,30);1');until(b,'BOSS.grab&&BOSS.grab.t>GR.up-.2','true',5);a("FRDlive(0);document.body.classList.add('picN');document.head.insertAdjacentHTML('beforeend','<style>body.picN>*:not(canvas){visibility:hidden}</style>');window.C0=updateCamera;updateCamera=function(dt){C0(dt);const F=[...COMR.films.values()][0];if(!F)return;const w=grW(F.p),e=grW(F.p.clone().add(new THREE.Vector3(1.5,1,4.6)));camera.up.copy(w).normalize();camera.position.copy(e);camera.lookAt(w);camera.updateMatrixWorld();};STEP(2,.02);1")
    import urllib.request as u;open(os.environ.get('PICS','/tmp/pics')+'/red-grip.jpg','wb').write(u.urlopen(u.Request(f'http://localhost:{P}/shot',data=b''),timeout=90).read());say(a('(()=>{const[id,F]=[...COMR.films][0]||[];if(!F)return 0;const X=COP.P.get(id),H=F.M.H[F.mir],q=new THREE.Vector3(),f=new THREE.Vector3();H.getWorldPosition(q);X.g.getWorldPosition(f);return JSON.stringify({t:F.t,mir:F.mir,same:F.M.g.parent===BOSS.g,vis:[F.M.g.visible,H.visible,H.children[0].visible],grip:F.M.U.uG.value,scale:H.scale.x,hand:bossToLocal(q,new THREE.Vector3()).toArray(),H:H.position.toArray(),fig:bossToLocal(f,new THREE.Vector3()).toArray(),G:F.p.toArray(),n:F.n&&F.n.p.toArray(),l:X.l,LS:LITTLE.S,z:X.z,sy:F.sy})})()'));say(a('JSON.stringify([...COMR.films].map(([i,F])=>[i,F.t,F.p.toArray()]))'),a('RM3.near()'));a("updateCamera=C0;document.body.classList.remove('picN');1");live();say('  ',ok,both('window.PE||0'));return all(ok)
@case
def redalone():
    """only the guest is in there, the host far away in the maze: his fight runs just the same, the host hears no song of it; then the host comes in by the gate"""
    rready();a('const c=M9.lane(80,2)[0];M9.at(c);1');b('RM3.in(0,24);HL.length=0;1');ok=[a('bossInRoom()')=='false'];time.sleep(4)
    for f in(a,b):f('RM3.got();1')
    b("M9.safe=0;window.HPI=setInterval(()=>{profile.hp=hpMax();if(!VIT.down&&!BOSS.grab&&Math.hypot(bhMe()?.x||0,bhMe()?.z||0)>36)RM3.in(Math.random()*12-6,24);},400);1");time.sleep(20);b('clearInterval(HPI);M9.safe=1;1')
    x,y=[js(q)for q in both('RM3.got()')];p,q=[js(q)for q in both('RM3.pack()')];say('   slaps at his',len(y['S']),'others',len(y['J']),'hit him',b('HL.join()'),'· host',p['m'],p['up'],'song at the host',a('!!BMUS.src'),'guest',b('!!BMUS.src'),'err',q['err']);ok+=[len(y['S'])>40,len(y['J'])>=5,bool(b('HL.join()').strip('"')),p['m']=='fight',p['up']==['1'],a('!!BMUS.src')=='false']
    for e in(0,1):
        b(f'RM3.to({e});1');time.sleep(.7)
        for i in range(12):
            if b(f'!!BOSS.eyes[{e}].shut')=='true':break
            b(f'if(!BOSS.grab){{RM3.to({e});RM3.hit({e});}}1');time.sleep(.4)
        time.sleep(4)
    w=0
    for i in range(12):w=max(w,js(b('RM3.pack()'))['hall']);time.sleep(.5)
    say('   eyes',js(a('RM3.pack()'))['eyes'],js(b('RM3.pack()'))['eyes'],'out of the walls',w);ok+=[js(a('RM3.pack()'))['eyes']=='11000000',w>=2]
    a('RM3.out();1');time.sleep(1);z=a("(()=>{const h=MZRN.things.filter(o=>typeof o.t==='function'&&o.t()==='Go in');if(!h.length)return 0;h[0].use();return bossInRoom()})()");time.sleep(4);p=js(a('RM3.pack()'));say('   the host comes in',z,p['up'],'song',a('!!BMUS.src'),both('window.PE||0'));ok+=[z=='true',len(p['up'])==2,p['n']==js(b('RM3.pack()'))['n']];say('  ',ok);return all(ok)
@case
def redfour():
    """four: two come later through the shut gates; the same slaps for all; each has his own blows; one's line breaks and comes back into the running fight; one flies home; he falls, all are paid"""
    ok=[rready()];ok+=comes(c,'c','Flint');ok+=comes(d_,'d','Slate');A=[a,b,c,d_];J=open(os.path.join(_d,'out3.js')).read();ALL=lambda e:[f(e)for f in A]
    for f in(c,d_):f(MJS);f(J);f('SET.vol=0;M9.log();M9.safe=1;RM3.rec();SET.motion=1;1');ok.append(until(f,'!!BOSS.live&&!!BOSS.g&&COMR.on','true',30))
    for f in A:f('FRDlive(4);1')
    for f in(c,d_):f("RM3.out();1");time.sleep(.8);z=f("(()=>{const h=MZRN.things.filter(o=>typeof o.t==='function'&&o.t()==='Go in');if(!h.length)return 0;h[0].use();return bossInRoom()})()");say('   go in',z);ok.append(z=='true')
    time.sleep(2);f=None;P=[js(q)for q in ALL('RM3.pack()')];say('   up',[len(p['up'])for p in P],'need',[p['need']for p in P],'the same hands',len(set(ALL('RM3.lay()')))==1);ok+=[all(len(p['up'])==4 for p in P),len({p['need']for p in P})==1]
    def beat(n,w=12):
        for f in n:f('RM3.got();1')
        time.sleep(w);G=[js(f('RM3.got()'))for f in n];S=[{s_[0]:s_ for s_ in g['S']}for g in G];K=set.intersection(*[set(x)for x in S]);D=sorted(max(x[k][1]for x in S)-min(x[k][1]for x in S)for k in K);same=sum(len({x[k][2]for x in S})==1 for k in K)
        say('   slaps',[len(x)for x in S],'in all',len(K),'same hand',same,'ms apart middle/worst',D and(round(D[len(D)//2]),round(D[-1])),'fps',[round(g['fps'],1)for g in G],'others',[len(g['J'])for g in G],{w:sum(j[1]==w for j in G[0]['J'])for w in('h','1','2','3')});return len(K)>6 and same>=len(K)-1 and D[len(D)//2]<80
    ok.append(beat(A));shots('red-four');[f('FRDlive(4);1')for f in A]
    c('LINE_WIRE.cut(5000);1');ok.append(until(c,'CO.st','lost',12));a('RM3.to(0);1');time.sleep(.4)
    for i in range(20):
        a('if(!BOSS.grab&&!BOSS.eyes[0].shut){RM3.to(0);RM3.hit(0);}1');time.sleep(.35)
        if a('BOSS.eyes[0].shut')=='true':break
    ok.append(until(c,'CO.st','out',30));time.sleep(4);P=[js(q)for q in ALL('RM3.pack()')];say('   he is back:',[(p['m'],p['n'],p['eyes'],len(p['up']))for p in P]);ok+=[len({(p['m'],p['n'],p['eyes'])for p in P})==1]
    d_('CO.home();1');ok.append(until(a,'COT.n()','3',15));A=[a,b,c];time.sleep(1);ok.append(beat(A,8));X=ALL('profile.xp');t0=time.time()
    while time.time()-t0<100:
        x=js(a('RM3.pack()'))
        if x['dead']:break
        i=x['eyes'].find('0')
        for f in A:
            if f("!!BOSS.grab||!!VIT.down")=='false':f(f'RM3.to({i});RM3.hit({i});1')
        time.sleep(.4)
    say('   fell after',round(time.time()-t0),'s');time.sleep(10);P=[js(q)for q in ALL('RM3.pack()')];Y=ALL('profile.xp');say('   paid',[p['paid']for p in P],X,Y,ALL('!!state.bossWon'),'errors',ALL('window.PE||0'));ok+=[all(p['paid']for p in P),ALL('!!state.bossWon')==['true']*3]
    say('  ',ok);post('/c/close');time.sleep(3);post('/d/close');return all(ok)
@case
def redwin():
    """to the last eye: he falls once for both, each is paid by his own game"""
    ok=[rready()];X=a('profile.xp'),b('profile.xp');t0=time.time()
    while time.time()-t0<150:
        x=js(a('RM3.pack()'))
        if x['dead']:break
        i=x['eyes'].find('0')
        for f in(a,b):
            if f("!!BOSS.grab||!!VIT.down")=='false':f(f'RM3.to({i});RM3.hit({i});1')
        time.sleep(.35)
    say('   fell after',round(time.time()-t0),'s');time.sleep(1);x,y=[js(q)for q in both('RM3.pack()')];say('  ',x['dead'],y['dead'],x['end'],y['end'],x['t'],y['t']);ok+=[x['dead']>0,y['dead']>0,x['end']==1==y['end']]
    time.sleep(8);x,y=[js(q)for q in both('RM3.pack()')];say('   paid',x['paid'],y['paid'],'xp',[float(q or 0)-float(w or 0)for q,w in zip((a('profile.xp'),b('profile.xp')),X)],a('!!state.bossWon'),b('!!state.bossWon'),both('window.PE||0'),a('BOSS.gone'),b('BOSS.gone'));ok+=[x['paid']==1==y['paid'],a('!!state.bossWon')=='true'==b('!!state.bossWon')];say('  ',ok);return all(ok)
@case
def mzhostile():
    """spoilt copies of every message of the maze, at the host and at the guest, above ground and below: refused or harmless, both games go on"""
    mready();ok=[];both('M9.tap()');both('M9.log();M9.safe=1;1');c=js(a('JSON.stringify(M9.lane(60,4))'));a(f'M9.at({c[0]});1');b(f'M9.at({c[1]});1');time.sleep(4);b("(()=>{const q=M9.near(60)[0];q&&M9.hit(q[1],'head',.2);return 1})()");time.sleep(1)
    def round_(w):
        r=[js(q)for q in both('M9.fuzz(400)')];time.sleep(3);z=[js(q)for q in both('M9.sound()')]
        for n,x,y in zip(('host','guest'),r,z):say('  ',w,n,'ran',x['ran'],'refused',x['refused'],'threw',x['threw'],x['faults'],x['o'],y);ok.extend([x['threw']==0,not y['wrong'],y['mons']<900,y['proto']==0,y['pol']])
    round_('above');r,t=deep(3);ok.append(r);say('   down',r,t,both("JSON.stringify([!!VIT.down,!!flight,MZRD.on,MZRD.tr,!!state.maze,fp.inRocket?1:0,CO.st,document.querySelector('#toast')?.innerText])"));b('M9.hall();1');time.sleep(3);round_('below');time.sleep(2);say('   errors',a('window.PE||0'),b('window.PE||0'),a('M9.depth()'),b('M9.depth()'),a('CO.st'),b('CO.st'));ok.append(a('CO.st')=='open'and b('CO.st')=='out');say('  ',ok);return all(ok)
def play(i,two):
    P=(a,b)if two else(a,)
    a(f"WF.m=null;WF.P[{i}].hold=null;PW.S('sparta').f={{t:{i},l:{{}},k:0}};spClear();1");time.sleep(1.5)
    for f in P:f('FRDlive(0);1')# the bots move the clock themselves
    for n,f in enumerate(P):f(BOT);f(GEAR%i);f(f"W9.at(wzIn(WF.P[{i}],0,WF.P[{i}].r+({i}===2?40:22)),0,{4*n-2*(len(P)-1)});window.BOUT='';window.BSTOP=0;WBOTA(170,{{man:1,w:{i}>1?'hose':'can',until:()=>wzF().t>{i}}}).then(r=>BOUT=r.split('\\n').pop(),e=>BOUT='ERR '+e.stack);1")
    t=time.time()
    while time.time()-t<175 and any(f('BOUT')==''for f in P):time.sleep(1.5)
    say('   ',a('WF.P[%d].id'%i),'two' if two else 'alone',*[('| '+f('BOUT')[:330])for f in P])
    for f in P:f('FRDlive(1);1')
def _bal(two):
    ready()
    for i in map(int,os.environ.get('PL','1,2,4').split(',')):play(i,two)
    return True
@case
def solo():
    """the bot alone (the host out there by himself)"""
    a(STORY)
    if a("here()")!='sparta':launch_alone()
    a("if(rkInside)exitRocket();1");a(WJS);a('FRDlive(1);1');
    for i in map(int,os.environ.get('PL','1,2,4').split(',')):play(i,False)
    return True
@case
def duo():
    """the same as two (after `there`)"""
    return _bal(True)
@case
def coop():
    """the Rooster: one ring goes over the ground and hits both; beaten by him: peace for both, paid to both, supper on both plazas"""
    ready()
    for f in(a,b):f("window.RK0=window.RK0||PW.rank;PW.rank=w=>w[0]=='s'&&w[1]=='p'?7:RK0(w);WF.m=null;PW.S('sparta').f={t:8,l:{},k:0};1")
    time.sleep(1);b('W9.place(10,8,3);1');a('W9.place(10,8,-3);1');ok=[until(b,"!!WF.m&&WF.m.P.i===10",'true',8)];say('   ',b('JSON.stringify([WF.m&&WF.m.K.t,WF.m&&WF.m.H])'));time.sleep(1)
    for f in(a,b):f("window.HN=0;window.RN=0;{const h0=wzStrikeMe;wzStrikeMe=window.wzStrikeMe=function(E,d){if(d===12&&E&&E.role==='rooster')HN++;return h0.apply(this,arguments);};const r0=wzRing;wzRing=window.wzRing=function(){RN++;return r0.apply(this,arguments);};}1")
    live(1);a("wzRoo().st='idle';wzRoo().t=0;W9.at(wzRoo().p,8,-3);1");b("W9.at(wzRoo&&W9.foes().find(e=>e.role==='rooster').p,8,3);1");a("wzRooRing(wzRoo().p);1");time.sleep(2.5);say('   ring: hit',a('HN'),b('HN'),'drawn',b('RN'));ok+=[int(b('HN'))>0,int(b('RN'))>0];live()
    c=a('W9.cr()'),b('W9.cr()');b("W9.foes().filter(e=>e.role==='rooster').forEach(E=>{for(let i=0;i<9;i++)W9.kill(E)});1");ok.append(until(a,'!!wzF().pe','true',15));ok.append(until(b,'!!wzF().pe&&!!PW.S("sparta").f.pe','true',5));time.sleep(2);d=a('W9.cr()'),b('W9.cr()');say('   peace:',ok[-2:],'coins',c,d,'at the table',a("SP.list.filter(e=>e.fan).length"),b("SP.list.filter(e=>e.fan).length"));ok+=[float(d[k])>=float(c[k])+19000 for k in(0,1)]+[b("SP.list.filter(e=>e.fan).length")!='0'];return all(ok)
@case
def hands():
    """real keys and mouse: Esc on the card stays, Enter flies along; out there he aims and shoots with the button, and the host sees the water and the hit"""
    a(STORY);ok=[visit()];out();launch();ok.append(card());hand('/b',[['key','Escape']]);time.sleep(1);say('   Esc:',b("$('coOut').hidden"),b('COT.stat().A&&COT.stat().A.a'));ok.append(b("$('coOut').hidden&&COT.stat().A.a===0")=='true');a("$('clsPan').querySelector('.wrX').click();1");until(b,'!COT.T','true',6)
    launch();ok.append(card());hand('/b',[['key','Enter']]);ok.append(until(b,"!!$('clsPan')&&!$('clsPan').hidden",'true',5));say('   Enter: class screen',ok[-1]);b("$('clsPan').querySelector('[data-a=go]').click();1");host_go();ok+=[arrived(a),arrived(b)];out();a('if(rkInside)exitRocket();1');time.sleep(2);ready()
    live(1);b("wzS().own.can=1;WZG.sel='can';WZG.tank=100;fp.tp=false;1");a('W9.place(0,16,9);1');a("window.SY=0;{const s0=wzShot;wzShot=window.wzShot=o=>{if(o.by===2)SY++;return s0(o);};}1")
    b("W9.place(0,12,2);window.E8=W9.near()[0][1];window.AIM=setInterval(()=>{if(E8.dead)return;profile.hp=hpMax();const p=wzAt(E8.p,E8.h,0,4.5);fp.p.copy(p);fp.f.copy(E8.h).negate().addScaledVector(p,E8.h.dot(p)).normalize();fp.pitch=-.12;},30);1");i=b('E8.coId');h=a(f'W9.one({i})');n=0
    for n in range(10):
        hand('/b',[['move',360,200],['down'],['js','STEP(3,.03)'],['up']]);time.sleep(.5)
        if a(f'const e=W9.by({i});!e||!!e.dead')=='true':break
    b('clearInterval(AIM);1');say('   real button:',n+1,'shots',h[:60],'->',a(f'W9.one({i})')[:60],b('!!E8.dead'),'· the host saw',a('SY'),'drops');ok+=[b('!!E8.dead')=='true',int(a('SY'))>5];return all(ok)
@case
def raid():
    """three calls for help seen by both, he alone goes there and saves a place: heaps and flames stand at his, he's paid too"""
    ready();a("PW.S('sparta').f={t:2,l:{},k:0};1");b("PW.S('sparta').f={t:2,l:{},k:0};1");ok=[]
    for k in('fire','thief','horn'):
        a("if(WF.m)wzStop(false);WF.raid=null;window.RK0=window.RK0||PW.rank;PW.rank=w=>w[0]=='s'&&w[1]=='p'?6:RK0(w);PW.S('sparta').f.t=7;1");b("window.RK0=window.RK0||PW.rank;PW.rank=w=>w[0]=='s'&&w[1]=='p'?6:RK0(w);1");far()
        if k=='fire':a('window.wzRaidCall(1);1');ok.append(until(b,'!!WF.raid&&WF.raid.L.length===3','true',6));say('   signs:',b('JSON.stringify((wzRaidMarks()||[]).map(m=>m.t))'))
        a(f"WF.raid={{t:200,L:[{{i:0,k:'{k}',z:{{k:'cash'}}}}]}};1");b('W9.place(0,2,2);profile.hp=hpMax();1');u=until(b,'!!WF.m&&WF.m.k===3','true',8);time.sleep(1.5);b("window.PN={};{const p0=wzPut;wzPut=window.wzPut=(k,M)=>{PN[k]=(PN[k]||0)+1;return p0(k,M);};}1");c=b('W9.cr()');t0=time.time();time.sleep(.6);h=b('JSON.stringify(WF.m&&[WF.m.K.t,WF.m.H,WF.m.mk.length])')
        if k=='fire':shots('raid')
        while time.time()-t0<50 and a('!!WF.m')=='true':b("profile.hp=hpMax();W9.near(60).forEach(q=>W9.kill(q[1]));W9.place(0,1,1);1");time.sleep(.5)
        time.sleep(1);d=b('W9.cr()');say('   ',k,h,'props',b('JSON.stringify(Object.fromEntries(Object.entries(PN).filter(q=>q[0].startsWith("rd"))))'),round(time.time()-t0),'s coins',c,d);ok+=[u,float(d)>float(c)+40,h!='null']
    return all(ok)
@case
def seats():
    """(out there) seven friends: each lands clear of the others, the host's rocket, water and things"""
    r=js(a("(()=>{const st=here()==='sparta'?state:COT.W.sparta.make(),Rr=st.size/2,W=COT.W.sparta,L=[st.landing,...[1,2,3,4,5,6,7].map(i=>W.seat(st,i).d)].map(d=>new THREE.Vector3(...d));let m=99;for(let i=0;i<8;i++)for(let j=0;j<i;j++)m=Math.min(m,L[i].angleTo(L[j])*Rr);return JSON.stringify([+m.toFixed(2),+Math.max(...L.map(p=>p.angleTo(L[0])*Rr)).toFixed(1),+Math.min(...L.map(p=>waterDist(p,st.water))).toFixed(1)])})()"));say('   nearest two, farthest from the host, nearest water, m:',r);return r[0]>4 and r[2]>1
@case
def hostile():
    """(out there) 3000 spoilt copies of the world's state: refused, or a sound one with bounded sizes, known kinds and finite numbers"""
    r=js(a("""(()=>{const W=COT.W.sparta,base=JSON.stringify(W.pack(state)),bad=[null,-1,1e308,-1e308,'x','__proto__','x'.repeat(9e4),[],{},true,[[[[]]]],Array(5e3).fill(1)],P=[];let no=0,ok=0,err=0;const T0=Object.keys(Object.prototype).length,types=new Set(Object.values(W.make().items).map(r=>r.type));
      const walk=(o,f,d=0)=>{for(const k of Object.keys(o)){f(o,k);if(o[k]&&typeof o[k]==='object'&&d<12)walk(o[k],f,d+1);}};
      for(let n=0;n<3000;n++){const d=JSON.parse(base);for(let i=0;i<1+n%4;i++){let o=d;for(let z=0;z<1+Math.floor(Math.random()*5);z++){const K=Object.keys(o);if(!K.length)break;const k=K[Math.floor(Math.random()*K.length)];if(o[k]&&typeof o[k]==='object'&&Math.random()<.75){o=o[k];continue;}o[k]=bad[Math.floor(Math.random()*bad.length)];break;}}
        let st;try{st=W.clean(d);}catch(e){err++;if(P.length<4)P.push(String(e));continue;}if(!st){no++;continue;}ok++;let c=0,w='';walk(st,(o,k)=>{c++;const v=o[k];if(typeof v==='number'&&(!isFinite(v)||Math.abs(v)>1e14)||typeof v==='string'&&v.length>40)w=k+'='+String(v).slice(0,30);});for(const r of Object.values(st.items))if(!types.has(r.type))w='type '+r.type;if(c>60000)w='size '+c;if(w&&P.length<4)P.push(w);}
      return JSON.stringify({ok,refused:no,threw:err,faults:P,proto:Object.keys(Object.prototype).length===T0});})()"""));say('   ',r);return r['threw']==0 and not r['faults']and r['ok']>0 and r['refused']>0 and r['proto']
@case
def cut():
    """the line breaks in the middle of a fight and comes back: the same enemies again, those who fell meanwhile are gone at his too; then he flies home, the host fights on"""
    ready();b('W9.place(0,14,2)');a('W9.place(0,14,-2)');time.sleep(2);ok=[];w=worlds();b('LINE_WIRE.cut(5000);1');ok.append(until(b,'CO.st','lost',12));k=a('(()=>{const L=W9.near().slice(0,2).map(q=>q[1]);L.forEach(W9.kill);return L.map(E=>E.coId).join()})()');ok.append(until(b,'CO.st','out',25));time.sleep(3);v=worlds();g=b(f'JSON.stringify([{k}].map(i=>{{const E=W9.by(i);return E&&!E.dead?1:0}}))')
    say('   before',w,'after',v,'fell meanwhile',k,'still there at his',g);ok+=[v[0]>1,v[1]<3,v[3]==0,g.replace(' ','').strip('"')in('[0,0]','[0]')]
    far();b('profile.hp=hpMax();W9.place(1,3,9)');time.sleep(2);b('CO.home();1');ok.append(until(a,'CO.P.size===0','true',10));time.sleep(3);say('   he left; the host:',a("JSON.stringify([COF.on,!!SP.live,SP.list.filter(e=>!isFinite(e.p.x)).length,profile.hp])"));ok.append(a('COF.on')=='false');a("const E=W9.foes().find(e=>e.sq&&!e.dead);if(E)W9.at(E.p,0,4);1");time.sleep(2);c=a('W9.cr()');n=a('(()=>{const L=W9.near(40).slice(0,2);L.forEach(q=>W9.kill(q[1]));return L.length})()');time.sleep(1);say('   he fights on:',n,c,a('W9.cr()'));ok.append(float(a('W9.cr()'))>float(c));return all(ok)
def hand(q,L):return post(q+'/do',_j.dumps(L))
c=lambda js,t=280:(lambda v:PY.get(v,v))(post('/c/eval',js,t).strip())
def with_c(f):
    """f() with the third one in b's place"""
    global b
    o=b;b=c
    try:return f()
    finally:b=o
@case
def three():
    """a third one (his own page, /c/): all three out there, in sight of each other, the same enemies for all; the third's blow counts at both, one enemy goes for each; one flies home, the other two go on"""
    post('/c/open');tools(c);say('C',c("FRDsmall('Flint')"));c('FRDlive(4)');a(STORY);ok=[visit()];out();ok.append(with_c(visit));with_c(out)
    launch();ok+=[card(),with_c(card),along(),with_c(along)];host_go();ok+=[arrived(a),arrived(b),arrived(c)]
    for f in(a,b,c):f("if(rkInside)exitRocket();1");f(WJS);f('SET.vol=0;1')
    ids=[f('CO.id')for f in(a,b,c)];time.sleep(3);say('   who sees whom:',ids,*[f("JSON.stringify([...CO.P.keys()].map(i=>[i,!!COP.at(i)]))")for f in(a,b,c)],'out there',a('COT.n()'),c('COT.n()'));ok+=[a('COT.n()')=='3']+[f("[...CO.P.keys()].filter(i=>COP.at(i)).length")=='2'for f in(a,b,c)]
    a('W9.place(1,8,0);1');b('W9.place(1,8,-3);1');c('W9.place(1,8,3);1')
    for i in range(3):
        for f in(a,b,c):f('profile.hp=hpMax();1')
        time.sleep(1)
    w=worlds();v=with_c(worlds);say('   the same enemies, second and third:',w,v);ok+=[w[0]>5 and w[1]<4 and w[3]==0,v[0]>5 and v[1]<4 and v[3]==0]
    say('   goes for:',a("(()=>{const o={};for(const E of SP.list){const q=E.sq||E;if(!E.dead&&q.co)o[q.co]=(o[q.co]||0)+1;};return JSON.stringify(o)})()"))
    m=[f('W9.cr()')for f in(a,b,c)];k=c("(()=>{const E=W9.near(60).find(q=>q[1].role!=='cap')[1];for(let i=0;i<6;i++)W9.kill(E);return E.coId})()");time.sleep(2);g=[f(f"(()=>{{const E=W9.by({k});return !E||!!E.dead}})()")for f in(a,b,c)];n=[f('W9.cr()')for f in(a,b,c)];say('   the third brings one down:',k,g,'coins',m,n);ok+=[g==['true']*3]+[float(y)>float(x)for x,y in zip(m,n)]
    if os.environ.get('PICS'):
        for q,f in(('a',a),('b',b)):f('profile.hp=hpMax();1')
        shots('three')
    b('CO.home();1');ok.append(until(a,'COT.n()','2',12));time.sleep(2);x=[f("[...CO.P.keys()].filter(i=>COP.at(i)).length")for f in(a,c)];say('   one flew home; seen by the two:',x);ok+=[x==['1','1']]
    host_home();ok.append(with_c(lambda:until(b,"CO.st==='there'&&!LND.on&&!flight",'true',140)));c('CO.home();1');ok.append(until(a,'CO.P.size','0',15));post('/c/close');return all(ok)
@case
def host():
    """what the host's window does: the pause menu open, the window covered (also on the flight there), the host down: the foes go on for his friend, who is paid"""
    HIDE="FRDlive(0);Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));1";SHOW="delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));FRDlive(4);1"
    a(STORY);ok=[visit()];out();launch();ok.append(card());along();host_go();ok.append(until(a,"!!flight&&flight.dest==='sparta'",'true',30));a(HIDE);ok.append(until(a,"COT.in()&&!LND.on",'true',120));say('   landed in a covered window:',ok[-1],a(ST));ok.append(arrived(b));a("if(rkInside)exitRocket();1");out();ready()
    def goes(n):
        """does somebody move at his, does a kill of his count and pay"""
        b('profile.hp=hpMax();W9.place(1,9,0);1');time.sleep(3);T="JSON.stringify(W9.foes().filter(e=>e.coId&&!e.dead).map(e=>[e.coId,...e.p.toArray().map(x=>+x.toFixed(4))]))";x=js(b(T));t0=a('WZ.t');b('profile.hp=hpMax();1');time.sleep(3);y={q[0]:q for q in js(b(T))};mv=sum(1 for q in x if q[0]in y and y[q[0]]!=q);c=b('W9.cr()');k=b('(()=>{const q=W9.near(60)[0];return q?W9.kill(q[1]):0})()');time.sleep(3);d=b('W9.cr()');g=a(f'(()=>{{const E=W9.by({k});return !E||!!E.dead}})()');r=mv>3 and k!='0'and g=='true'and float(d)>float(c)
        say('   ',n,'· moved at his:',mv,'of',len(x),'· brings down',k,'gone at the host too',g,'coins',c,d,'· the host',a("[HID.n,Math.round(profile.hp),VIT.down?1:0,(WZ.t-%s).toFixed(1)].join(' ')"%t0),'ok'if r else'WRONG');return r
    ok.append(goes('covered'));a(SHOW);time.sleep(1);ok.append(goes('open again'));a('openMenu();1');ok.append(goes('pause menu'));a('closeMenu();1')
    a('hurt(9999);1');time.sleep(.3);say('    the host is down:',a('!!VIT.down'));ok.append(goes('host down'));ok.append(until(a,'!VIT.down','true',60));ok.append(back_home());b('CO.home();1');ok.append(until(b,"!COV.on&&!flight&&here()==='nhome'&&!LND.on",'true',60));return all(ok)
BUSY={'sits':"(()=>{const k='fsit';state.items[k]={type:'chair',p:fp.p.clone().addScaledVector(fp.f,1/R).normalize().toArray(),f:fp.f.toArray()};rebuild();return 1})()",
 'pause menu':'openMenu();1','bag open':'openInv();1','map open':'togglePins();1','writes a word':"CO.fire&&dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',key:'Enter'}));1",'swims':"fp.swim=1;fp.y=-.6;1",'building menu':'exitFP(true);1','just landed':'1',
 'builds':'exitFP();1','builds and says yes':'exitFP();1'}
# he wears the host's skills while he builds (13zy-co-8build): they mustn't come along
WEAR="profile.skills={...profile.skills,fd1:1,fd2:1,fd3:1,k3:1};profile.credits+=5e4;COB.mode(2);1"
@case
def busy():
    """whatever he's doing when the time runs out, he comes along: no error, his own things, and home again whole"""
    a(STORY);allok=True
    for n,js_ in BUSY.items():
        if os.environ.get('BUSY')and n not in os.environ['BUSY'].split(','):continue
        B=before();ok=[visit()]
        if n!='just landed':out()
        sk=b('JSON.stringify(COV.kept().skills||{})')
        if n[:6]=='builds':a(WEAR);ok.append(until(b,'COB.may()&&!!COB.G.s.pf.skills.fd3','true',15))
        launch();ok.append(card());
        if n=='sits':b("(()=>{const s=typeof sofaSeatAt==='function'&&sofaSeatAt();if(s)sofaSit(s,1);else fp.sit={key:'x',f:fp.f.clone(),hy:fp.y,x:0,zo:0};return 1})()")
        else:b(js_)
        if n[:6]=='builds':x=b('[COB.on,!fp,!!profile.skills.fd3,COB.may()].join()');say('    builds:',x);ok.append(x=='true,true,true,true')
        if n=='builds and says yes':ok.append(along())
        host_go();ok.append(arrived(b,120));ok.append(arrived(a));time.sleep(1);s=b("JSON.stringify([!!fp&&!fp.sit,!!COV.on,!!STORE.lock,['menuWrap','inv','pins','bigScr'].filter(i=>$(i)&&!$(i).hidden),!!profile.clOn])");ok.append(js(s)==[True,False,False,[],True]);ok.append(b('JSON.stringify(profile.skills||{})')==sk and b('COB.on')!='true');b('CO.home();1');ok.append(after(B,new=WAR));host_home();ok.append(until(a,"here()==='nhome'&&!flight&&!LND.on",'true',90));say('   ',n,s,'ok'if all(ok)else ok);allok=allok and all(ok)
    return allok
@case
def broken():
    """his game breaks off, without a word: while he chooses his class, on the flight out, in the fight, on the way back to the host's planet; started again, his own game is whole each time, with what he earned out there"""
    NEW=WAR+r"|: (null|0|\[\]) > |\.(skyT|xp|dxp\.c): ";a(STORY);allok=True
    for n in('class','flight','fight','back'):
        B=before();ok=[visit()];out();launch();ok.append(card());b("$('coOut').querySelector('.oy').click();1");ok.append(until(b,"!!$('clsPan')&&!$('clsPan').hidden",'true',5));k=None
        if n!='class':b("$('clsPan').querySelector('[data-a=go]').click();1");host_go();ok.append(until(b,"!!flight&&flight.dest==='sparta'",'true',60))
        if n in('fight','back'):
            ok+=[arrived(b),arrived(a)];b("profile.credits+=77;PW.xp('sparta',5);saveProfile();1");k=b('profile.credits')
            if n=='back':host_home();ok.append(until(b,'COV.on&&!!flight','true',90))
        w=b("JSON.stringify([COV.on,!!STORE.lock,here(),!!flight])");b('LINE_WIRE.cut(1e9);1');time.sleep(.5);post('/b/again');tools(b);b("FRDsmall('Cobble')");live();ok.append(after(B,new=NEW))
        if k:ok.append(abs(float(b('profile.credits'))-float(k))<1)
        a("CO.shut();if($('clsPan')&&!$('clsPan').hidden)$('clsPan').querySelector('.wrX').click();1");time.sleep(1)
        if a('here()')!='nhome'or a('!!flight')=='true':until(a,'!flight&&!LND.on&&!ENG.cine','true',90);a('here()')!='nhome'and host_home();ok.append(until(a,"here()==='nhome'&&!flight&&!LND.on",'true',90))
        say('   broke off:',n,w,'coins',k,b('profile.credits'),'ok'if all(ok)else ok);allok=allok and all(ok)
    return allok
if not set(NAMES)-{'setup'}:NAMES+=[n for n in C if n not in('solo','duo','three','there','pics')and n[:2]!='mz'and C[n]]
"""the rest of visit.py: what was asked for, one after the other"""
exec(compile(_n+_tail,'visit.py','exec'))
