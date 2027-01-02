"""Flying freely with friends (src/js/13zy-co-9p-0place.js), case by case, in the two pages of serve.py: A the host on 'Pebble', B his guest from 'Cobble'. Uses the tools of visit.py and out.py.
   python3 -u tools/friends/serve.py WEB PORT &      python3 -u tools/friends/free.py PORT [setup] [after along lead left locked home closed hostile each]      no names: all
   after: the host flies off, the guest stays and then flies after him by himself · along: in his rocket · lead: the guest is first somewhere, the host comes · left: who leads goes · locked: a world he hasn't unlocked
   home: back to the host's planet · closed: the host closes while the guest stands in his version · hostile: bad worlds and places · each: all six worlds, same things at both (WORLDS=mining,store for some)"""
import os,sys
_d=os.path.dirname(os.path.abspath(__file__));_s=open(os.path.join(_d,'visit.py'),encoding='utf-8').read();_n="if 'setup' in NAMES:setup()";assert _s.count(_n)==1
_head,_tail=_s.split(_n);__file__=os.path.join(_d,'visit.py');exec(compile(_head,'visit.py','exec'));C.clear()
ST="JSON.stringify([CO.st,here(),flight?flight.dest+' '+flight.t.toFixed(2):'-',LND.on,!!rkInside,STORE.lock,COV.on,COG.stat()])"
WHO={'a':a,'b':b};STAND="!flight&&!LND.on&&!ENG.cine&&!!fp"
OPEN="profile.story=['noir','atlantis','bolon','magic','mecharis','mining','sparta','maze'];profile.level=Math.max(profile.level||0,3);1"
def status():say('   A',a(ST)[:600]);say('   B',b(ST)[:600])
def check(t,ok):
    if not ok:say('   NOT:',t);status()
    return bool(ok)
def launch(f,to):
    until(f,STAND+"&&!fp.dive",'true',60);return f(f"(()=>{{if(!rkInside)enterRocketNow();RI.tr=null;RI.deck=0;RI.seat='pilot';return launchTo('{to}')}})()")
def there(f,w,secs=100):return check('there: '+w,until(f,STAND+f"&&here()==='{w}'",'true',secs,.3))
def card(f,k,secs=12):return check('card '+k,until(f,"(COG.card()||{}).k||''",k,secs,.2))
def click(f,c):return f(f"$('coGo').querySelector('.{c}').click();1")
def together(w,lead):
    """both stand in lead's version: the same things, they see each other, and the other one's save is his own"""
    o={'a':'h','b':'1'}[lead];s=b if lead=='a'else a
    ok=check('same',until(a,"COG.same('1')",'true',20)and until(b,"COG.same('h')",'true',20));ok=check('version',s("state.coG")==o)and ok
    F="JSON.stringify(['lots','walls','floors','items','doors','windows'].map(t=>{let h=7,n=0;for(const k of Object.keys(state[t]||{}).sort())if(k!=='myrocket'){n++;const r=state[t][k];for(const c of k+r.type+(r.p||r.c||'').toString().slice(0,40))h=Math.imul(h,31)+c.charCodeAt(0)|0;}return n+':'+h;}))"
    x,y=a(F),b(F);ok=check('things '+x+' '+y,x==y)and ok;out_(a);out_(b);ok=check('seen',until(a,"!!COP.at('1')",'true',20)and until(b,"!!COP.at('h')",'true',20))and ok
    k=s("[STORE.text(WORLDS[here()].key)].map(t=>{const b=STORE.text(WORLDS[here()].key);save();commit();return b===STORE.text(WORLDS[here()].key)&&!(t||'').includes('coG')})[0]");ok=check('not saved over his own',k=='true')and ok
    t=abs(float(a('orbNow()'))-float(b('orbNow()')));ok=check(f'sun {t:.1f}',t<6)and ok;return ok
def out_(f):f('if(rkInside)exitRocket();1');until(f,"!rkInside&&!!fp&&!fp.inRocket",'true',20)
def base():
    """both on the host's planet"""
    a(OPEN);
    if b("CO.st||''")=='there'and a("here()")=='nhome':return True
    if b("CO.role||''")!='guest':
        b(OPEN);ok=visit();b("[profile,COV.kept()].forEach(p=>{p.story=['noir','atlantis','bolon','magic','mecharis','mining','sparta','maze'];p.level=Math.max(p.level||0,3);});1");return ok
    if a("here()")!='nhome':launch(a,'nhome');there(a,'nhome')
    if b("CO.st")=='out':until(b,STAND,'true',60);b("$('coGo')&&!$('coGo').hidden&&$('coGo').querySelector('.ox').click();1");b("COG.toHost();1")
    return check('base',until(b,"CO.st==='there'&&!LND.on&&!flight",'true',140))
@case
def after():
    ok=base();launch(a,'mining');ok=card(b,'fly',20)and ok;say('   card:',b("$('coGo').innerText.replace(/\\n+/g,' | ')"));click(b,'ox');ok=there(a,'mining')and ok
    ok=check('B stays',b("CO.st+here()")=='therefriend')and ok;ok=check('may',b("COG.can('h')")=='1')and ok;b("COG.go('h');1");ok=there(b,'mining')and ok;return together('mining','a')and ok
@case
def home():
    if a('here()')=='nhome':after()
    b("COG.toHost();1");ok=check('visit',until(b,"CO.st==='there'&&!LND.on&&!flight",'true',140));ok=check('locked away',b('STORE.lock&&COV.on')=='true')and ok;launch(a,'nhome');ok=there(a,'nhome')and ok
    out_(a);out_(b);return check('seen',until(a,"!!COP.at('1')",'true',20)and until(b,"!!COP.at('h')",'true',20))and ok
@case
def along():
    ok=base();launch(a,'bolon');ok=card(b,'fly',20)and ok;click(b,'oy');ok=there(a,'bolon')and ok;ok=there(b,'bolon')and ok;ok=together('bolon','a')and ok
    return check('one rocket',b("JSON.stringify([COG.stat().RIDE&&COG.stat().RIDE.id,COG.me().rk,objs.items.get('myrocket').userData.coR])")=='["h",null,true]')and ok
@case
def lead():
    """the guest is the first one in Mecharis"""
    ok=base();launch(b,'mecharis');ok=card(a,'fly',20)and ok;click(a,'ox');ok=there(b,'mecharis')and ok;ok=check('his own',b("COG.sub()+''+STORE.lock+COG.me().o")=='falsefalse1')and ok;a("COG.go('1');1");ok=there(a,'mecharis')and ok;return together('mecharis','b')and ok
@case
def left():
    if a('here()')!='mecharis'or a('COG.sub()')!='true':lead()
    b("COG.toHost();1");ok=card(a,'left',30);say('   card:',a("$('coGo').innerText.replace(/\\n+/g,' | ')"));click(a,'oy');ok=check('own version',until(a,STAND+"&&!COG.sub()&&here()==='mecharis'&&COG.me().o==='h'",'true',60))and ok
    ok=check('B at home',until(b,"CO.st==='there'&&!LND.on&&!flight",'true',140))and ok;b("COG.go('h');1");ok=there(b,'mecharis')and ok;return together('mecharis','a')and ok
@case
def locked():
    ok=base();b("[profile,COV.kept()].forEach(p=>{p.story=[];});1");launch(a,'atlantis');ok=card(b,'fly',20)and ok;click(b,'ox');ok=there(a,'atlantis')and ok;ok=check('not alone',b("COG.can('h')+''+COG.go('h')+worldRow('atlantis').ok")=='2falsefalse')and ok
    launch(a,'nhome');there(a,'nhome');launch(a,'atlantis');ok=card(b,'fly',20)and ok;click(b,'oy');ok=there(a,'atlantis')and ok;ok=there(b,'atlantis')and ok;ok=together('atlantis','a')and ok;ok=check('still locked',b("storyGot().length")=='0')and ok
    launch(a,'nhome');ok=card(b,'fly',20)and ok;click(b,'ox');ok=card(b,'left',20)and ok;say('   card:',b("$('coGo').innerText.replace(/\\n+/g,' | ')"));b("profile.story=['noir','atlantis','bolon','magic','mecharis','mining'];1");click(b,'ox');there(a,'nhome');return ok
@case
def closed():
    ok=base();launch(a,'noir');ok=card(b,'fly',20)and ok;click(b,'oy');ok=there(a,'noir')and ok;ok=there(b,'noir')and ok;ok=together('noir','a')and ok;a('CO.shut()');ok=card(b,'left',20)and ok;click(b,'oy')
    return check('own version',until(b,STAND+"&&!COG.sub()&&here()==='noir'&&!CO.role",'true',60))and ok
@case
def hostile():
    """what a changed game could send"""
    ok=base();r=a("""(()=>{const w='mining',p=COG.pack(w),J=q=>JSON.parse(JSON.stringify(q)),T=(n,f)=>{const q=J(p);f(q);const t0=performance.now();let r;try{r=COG.take(w,q,'1');}catch(e){return n+': threw '+e.message;}const ms=performance.now()-t0;if(ms>3000)return n+': slow '+ms;return r===null||JSON.stringify(r).length<2e6&&r.size===140&&!('evil'in r)?'':n+': came through';};
     const L=[T('size',q=>{q.size=4000;}),T('radius',q=>{q.mine.segs[0].ra=1e9;}),T('nan',q=>{q.mine.seed='x';}),T('segs',q=>{q.mine.segs=Array(90000).fill(q.mine.segs[0]);}),T('extra',q=>{q.evil=1;}),T('deep',q=>{let o=q.mine;for(let i=0;i<60;i++)o=o.x={};}),T('items',q=>{for(let i=0;i<60000;i++)q.items['z'+i]={type:'boulder',p:[0,1,0]};}),T('null',q=>{q.mine=null;})].filter(Boolean);
     const r=COG.take(w,J(p),'1');for(const k of['mine','water','items'])if(JSON.stringify(r[k])!==JSON.stringify(p[k]))L.push(k+' changed');return JSON.stringify(L);})()""");ok=check(r,r=='[]')and ok
    for d in["{w:'__proto__',f:0}","{w:'mining',o:'h',new:1,rk:{p:[9,9,9]}}","[1]","null","{w:'constructor'}","{w:'mining',f:1e9,o:'zz'}"]:b(f"CO.send('gp',{d});1")
    for d in["{t:'h',k:'constructor',d:1}","{t:'h',k:'st',d:{w:'mining',st:{}}}","{t:'h',k:'ch',d:[['items','x',{type:'boulder',p:[0,1,0]}]]}","{t:'h',k:'ask',d:'mining'}","null"]:b(f"CO.send('gm',{d});1")
    time.sleep(1);ok=check('nothing of it there',a("JSON.stringify([!!state.items.x,COG.sub(),COG.at('1')])")in('[false,false,"mining"]','[false,false,"h"]'))and ok;b("COG.me().rk={};1");time.sleep(1);return check('his real place again',until(a,"COG.at('1')",'h',10))and ok
@case
def each():
    ok=base()
    for w in os.environ.get('WORLDS','mining,atlantis,store,noir,bolon,mecharis').split(','):
        t=time.time();launch(a,w);g=card(b,'fly',20);click(b,'oy');g=there(a,w)and there(b,w)and g;g=together(w,'a')and g;say('   ',w,'good'if g else'BAD',a("R*(fp.p.angleTo(new THREE.Vector3(...state.items.myrocket.p)))"),round(time.time()-t));ok=ok and g
        if w!='mecharis':pass
    return ok
BAD=[]
if 'setup' in NAMES:setup();NAMES=[n for n in NAMES if n!='setup']
live(int(os.environ.get('LIVE','4')))
for n in NAMES or list(C):
    say('==',n,'·',(C[n].__doc__ or '').split('\n')[0]);g=False
    try:g=C[n]()
    except Exception as e:say('   broke:',repr(e)[:300]);status()
    g=errs()and g;say('  ','ok'if g else'BAD');BAD+=[]if g else[n]
still();say('BAD',BAD)
