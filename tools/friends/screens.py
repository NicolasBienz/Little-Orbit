#!/usr/bin/env python3
"""The screens for playing with friends (13zy-co-7screen.js) tried with real mouse and keys in the test browser (sh tools/items/up.sh first), with the stand-in fake-co.js instead of a line.
   python3 tools/friends/screens.py [without] [sizes] [idle] [host] [guest] [chat] [news] [hostile] [title]     UP_PORT: another test browser. Without a name: all of them. It reloads the page at the start.
   python3 tools/friends/screens.py pictures FOLDER [W,H ...]     every state as a picture, to look at (STATES="first there" in front: only these)
   python3 tools/friends/screens.py over FOLDER [W,H]             what stands over the game: on foot, building, in a car, with the Tab menu; the title
without: no CO (the game on the web), nothing shows. sizes: every state fits in every window. idle, host, guest: the page. chat: Enter, what's typed never reaches the game, Esc. news: who landed, who left. hostile: names and messages from a bad friend. title: the page on the title screen."""
import json,os,re,sys,time,urllib.request
P=os.environ.get('UP_PORT','8771');HERE=os.path.dirname(os.path.abspath(__file__));bad=[]
def raw(k,b=''):return urllib.request.urlopen(urllib.request.Request('http://localhost:%s/%s'%(P,k),data=b.encode()),timeout=280).read()
def post(k,b=''):return raw(k,b).decode(errors='replace')
def ev(js):
    r=post('eval',js)
    if r.startswith('EXC'):raise SystemExit(js[:120]+'\n'+r)
    return r.lower() if r in('True','False') else r
J=lambda js:json.loads(ev('JSON.stringify(%s)'%js))
do=lambda *q:post('do',json.dumps(q))
def ok(name,c,more=''):
    print('ok  ' if c else 'BAD ',name,'' if c and not more else str(more)[:300],flush=True)
    if not c:bad.append(name)
def until(js,t=6):
    e=time.time()+t
    while time.time()<e:
        ev('STEP(1,.05);1')
        if ev('!!(%s)'%js)=='true':return True
        time.sleep(.12)
    return False
def at(sel):return J("(()=>{const e=document.querySelector(%s);if(!e)return null;e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return[r.left+r.width/2,r.top+r.height/2,!!h&&(e===h||e.contains(h)||h.contains(e))]})()"%json.dumps(sel))
def click(sel):
    q=at(sel);assert q,sel
    if not q[2]:ok('free to click: '+sel,False,q)
    do(['click',q[0],q[1]])
def type_(t):do(*[['key','Space' if c==' ' else c] for c in t])
def state(n,more=''):ev("FAKE.calls.length=0;FAKE.set('%s'%s);if($('menuWrap').hidden)openMenu('co');else menuTab('co');STEP(2,.05);1"%(n,more));time.sleep(.45);ev('STEP(1,.05);1')
def fake():
    ev(open(os.path.join(HERE,'fake-co.js')).read());ev("window.WRN=window.WRN||(()=>{const L=[],w0=console.warn;console.warn=(...a)=>{L.push(a.map(String).join(' ').slice(0,300));w0(...a);};return L;})();window.RR0=window.RR0||renderer.render;window.RR1=renderer.render=()=>{renderer.info.render.frame++;};window.FRI=window.FRI||setInterval(()=>renderer.info.render.frame++,16);1")
def game():
    for f in('../items/lot.js','../worlds/go.js'):ev(open(os.path.join(HERE,f)).read())
    ev("GOTO('nhome')");ev("if(!fp)backHere();STEP(3,.05);1")
CALL="FAKE.calls.join('|')";ACT="(()=>{const a=document.activeElement;return a?(a.id||a.dataset.m||a.textContent.trim()||a.tagName):''})()"
SHOWN="[...document.querySelectorAll('#menuCo *')].filter(e=>e.offsetParent&&!e.children.length&&e.textContent.trim()).map(e=>e.textContent.trim()).join(' ')"
def errors():
    e=[l for l in post('errs').split('\n') if '404' not in l and l!='none'];w=[x for x in J('WRN') if 'friends' in x or 'portrait' in x];ok('no errors',not e and not w,e+w)
ALL='idle first none many fight flight party new opening open three full alone miss coming hostout searching found loading flying there away lost ready lostway gone why-nobody why-noline why-same why-offline why-version why-full why-sent why-left why-lost why-own why-bad why-busy'.split()
def without():
    ok('no word in the menu',J("(()=>{openMenu();STEP(1);const t=document.querySelector('#menuTabs [data-m=co]');const r=[t.hidden,t.offsetParent===null];closeMenu();return r})()")==[True,True]);ok('none on the title',J("$('tiCo').hidden&&getComputedStyle($('tiCo')).display==='none'") is True)
    ev("openMenu('co');1");ok("openMenu('co') shows Gameplay instead",J("[$('menuCo').hidden,$('menuGame').hidden]")==[True,False]);ev('closeMenu();1')
    do(['key','Enter']);ok('Enter does nothing',J("[COS.typing,$('coHud').hidden]")==[False,True]);ev("toggleFriends();1");ok('F: as before',J("$('friends').querySelectorAll('.coDoorB').length")==0);ev("toggleFriends();1")
    ok('no line on Controls',ev("openMenu('ctl');$('ctl').textContent.includes('Say something')")=='false');ev('closeMenu();1')
def sizes():
    for w,h in((1024,600),(1024,768),(1280,720),(1366,768),(1920,1080),(2560,1440),(3440,1440),(800,1100)):
        post('size','%d,%d'%(w,h));R=[]
        for s in ALL:
            state(s)
            r=J("(()=>{const p=$('emPage'),b=p.getBoundingClientRect(),L=[];if(p.scrollWidth>p.clientWidth+1)L.push('wider than the page');for(const e of $('menuCo').querySelectorAll('button,input,b,small,p,.coL,.coN')){if(!e.offsetParent||e.id==='coIn')continue;const r=e.getBoundingClientRect();if(!r.width)continue;if(r.left<b.left-2||r.right>b.right+2)L.push('out: '+(e.id||e.className||e.tagName)+' '+Math.round(r.left-b.left)+' '+Math.round(b.right-r.right));if(e.matches('button,.coSt,.coWhy,.coN')&&e.scrollWidth>e.clientWidth+2)L.push('cut: '+e.textContent.slice(0,30));}const f=$('menuCo').querySelector('.coFoot');return[L,p.scrollHeight-p.clientHeight]})()")
            if r[0]:R.append(s+': '+'; '.join(r[0][:3]))
            if r[1]>2 and s not in('many',):R.append('%s: %d to scroll'%(s,r[1]))
        ok('%dx%d'%(w,h),not R,R)
    post('size','1280,720')
REP={'nobody','noline','same','offline','lost','bad'}
def idle():
    state('first');ok('the name is asked for first: nothing starts',True);click('.coPick.coA');ok('→ the pen waits in the name',ev(ACT)=='coName' and ev(CALL)=='',ev(ACT)+' '+ev(CALL))
    type_('Tom');do(['key','Enter']);ok('→ name, then it opens',ev(CALL)=='name Tom|open',ev(CALL));ok('→ opening',until("$('menuCo').querySelector('.coHost')"))
    state('idle');click('#coName');do(['hold','Control'],['key','a'],['let','Control']);type_('A very long name indeed');ok('14 letters at most',len(ev("$('coName').value"))==14,ev("$('coName').value"));do(['key','Enter']);ok('saved',ev(CALL).startswith('name A very long na'),ev(CALL))
    state('idle');click('.coCode');type_('kmtq-7h x');ok('small letters, dash and space',ev("$('coIn').value")=='KMTQ7HX',ev("$('coIn').value"));ok('Go waits',ev("document.querySelector('.coGo').disabled")=='true')
    do(['key','Enter']);ok('Enter: not yet',ev(CALL)=='',ev(CALL));type_('4');ok('Go is ready',ev("document.querySelector('.coGo').disabled")=='false');do(['key','ArrowLeft'],['key','Backspace']);ok('a letter out of the middle',ev("$('coIn').value")=='KMTQ7H4',ev("$('coIn').value"));type_('x');do(['key','Enter']);ok('Enter goes',ev(CALL)=='visit KMTQ7HX4',ev(CALL));ok('→ the way',until("$('menuCo').querySelector('.coGuest')"))
    P_="(t=>{const d=new DataTransfer();d.setData('text/plain',t);$('coIn').focus();$('coIn').dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}));return $('coIn').value})(%s)"
    for t,w in(('Come to my planet: b4rw-pz2c :)','B4RWPZ2C'),(' KMTQ 7HX4 ','KMTQ7HX4'),('hello there, nothing in here',''),('x'*5000,'')):
        state('idle');ev("$('coIn').value='';1");ok('pasted: '+t[:34],ev(P_%json.dumps(t))==w,ev("$('coIn').value"))
    state('idle');click('.coWas .coFly');ok('a planet visited before: one click',ev(CALL)=='visit KMTQ7HX4',ev(CALL));state('idle');q=at('.coWas:nth-child(2) .coFly');do(['move',q[0],q[1]]);time.sleep(.2);click('.coWas:nth-child(2) .coX');ok('its cross forgets it',ev(CALL)=='forget B4RWPZ2C' and J("document.querySelectorAll('.coWas').length")==2,ev(CALL))
    for s,o,v in(('fight',True,True),('flight',True,True),('party',True,True),('new',True,False)):state(s);ok('may: '+s,J("[document.querySelector('.coA').disabled,$('coIn').disabled]")==[o,v],ev(SHOWN)[:200])
    for w in('nobody','noline','same','offline','version','full','sent','left','lost','own','bad','busy'):state('why-'+w);t=ev("document.querySelector('.coWhy').textContent");ok('why: '+w,len(t)>8,t);ok('   Copy report'+('' if w in REP else ': not here'),J("!!document.querySelector('.coRep').offsetParent")==(w in REP))
    state('why-noline');click('.coRep');ok('the report is copied',until("document.querySelector('.coRep').textContent==='Copied'",3));t=ev('COS.report()');ok('it tells the version and why, and no address',J('COS.report().includes(CO.V)&&COS.report().includes("noline")')is True and not re.search(r'\d+\.\d+\.\d+\.\d+',t.replace('127.0.0.1','')),t[:200])
    ev("closeMenu();openMenu('co');STEP(1);1");ok('a reason is told once',ev("document.querySelector('.coWhy').textContent")=='',ev("document.querySelector('.coWhy').textContent"))
    state('idle');W="document.querySelector('.coWhy').textContent"
    for i in(1,2):ev("$('coIn').value='';1");click('.coCode');type_('mmmmmmmm');do(['key','Enter']);ok('his own code, try %d'%i,ev(W)=="That's your own planet",ev(W))
    click('.coCode');do(['key','Backspace']);ok('→ gone as he types on',ev(W)=='',ev(W))
    I="$('coIn').value";ev(I+"='';1");click('.coCode');type_('b4rwpz2d');do(['key','Enter']);state('searching');ev("FAKE.set('why-nobody');1");ok('a code that led nowhere stands there again',ev(I)=='B4RWPZ2D' and ev("document.querySelector('.coGo').disabled")=='false',ev(I));ev("FAKE.calls.length=0;$('coIn').focus();1");do(['key','Enter']);ok('→ Enter tries it again',ev(CALL)=='visit B4RWPZ2D',ev(CALL))
    state('there');state('idle');ok('→ not after a visit',ev(I)=='',ev(I))
    state('idle');ev("$('menuX').focus();1");do(['key','ArrowDown']);ok('keys: Friends is the next word',ev(ACT)=='co',ev(ACT));do(['key','ArrowRight']);seen=[ev(ACT)]
    for k in('ArrowDown','ArrowRight','ArrowDown','ArrowRight','ArrowLeft','ArrowLeft','ArrowUp','ArrowUp'):do(['key',k]);seen.append(ev(ACT))
    ok('keys: through the page',{'coName','coIn','Open my planet'}<=set(seen),seen);ev("$('coName').focus();1");do(['key','Escape']);ok('Esc closes the menu, also out of a line',ev("$('menuWrap').hidden")=='true');errors()
def host():
    pops=lambda:ev("$('menuWrap').hidden||closeMenu();openMenu('co');document.querySelectorAll('.coL .pop').length");ev("FAKE.set('opening');1");pops();ev("FAKE.set('three');1");a=pops();time.sleep(1.2);b=pops();ok('the code is written letter by letter, but only when it’s new',a+b=='90',a+' '+b)
    state('open');ok('no report where all is well',J("!!document.querySelector('.coRep').offsetParent")is False);state('miss');ok('somebody can\'t get through: said, with the report',J("!!document.querySelector('.coRep').offsetParent")is True and'get through'in ev(SHOWN),ev(SHOWN)[:120])
    state('three');ok('the code',ev("document.querySelector('.coL').textContent")=='KMTQ-7HX4');ok('3 of 8','3 of 8' in ev(SHOWN),ev(SHOWN)[:160]);click('.coBtn');ok('Copy',until("document.querySelector('.coBtn').textContent==='Copied'",3),ev("document.querySelector('.coBtn').textContent"));ok('→ Copy again',until("document.querySelector('.coBtn').textContent==='Copy'",4))
    click('.coRow .coBtn:last-child');ok('New code asks',ev(CALL)=='' and 'need the new one' in ev(SHOWN),ev(SHOWN)[:120]);click('.coRow .coBtn:last-child');ok('→ and does it',ev(CALL)=='fresh' and ev("document.querySelector('.coL').textContent")!='KMTQ-7HX4',ev(CALL));ok('→ the question is gone','need the new one' not in ev(SHOWN))
    state('three');click('.coKick');ok('Send home asks',ev(CALL)=='',ev("document.querySelector('.coKick').textContent"));ok('→ and forgets it after a while',until("document.querySelector('.coKick').textContent==='Send home'",7));click('.coKick');click('.coKick');ok('→ twice does it',ev(CALL)=='kick 1' and 'Nico' not in ev(SHOWN),ev(CALL))
    state('three');click('.coRed');ok('Close asks while friends are here',ev(CALL)=='',ev("document.querySelector('.coRed').textContent"));click('.coRed');ok('→ and closes',ev(CALL)=='shut' and until("$('menuCo').querySelector('.coIdle')"),ev(CALL));state('open');click('.coRed');ok('alone it closes at once',ev(CALL)=='shut',ev(CALL))
    state('opening');ok('opening: Copy waits',J("document.querySelector('.coBtn').disabled") is True,ev(SHOWN)[:80]);state('alone');ok('no meeting point: said so','Nobody new' in ev(SHOWN),ev(SHOWN)[:120]);state('coming');ok('on the way','on the way' in ev(SHOWN));state('full');ok('eight portraits',until("[...document.querySelectorAll('.coSeat canvas')].filter(c=>c._g).length===8",40),ev("[...document.querySelectorAll('.coSeat canvas')].filter(c=>c._g).length"))
    # one more switch on the portraits (COS.knobs), for the parts to come
    ev("FAKE.knob();FAKE.set('three');1");time.sleep(.4);kn="[...document.querySelectorAll('.coKn')].map(e=>e.getAttribute('aria-pressed')).join()";ok('a switch on each portrait but the host’s',ev(kn)=='true,false',ev(kn));click('.coSeat:nth-child(3) .coKn');ok('→ a click on it',ev(CALL)=='knob 2' and ev(kn)=='true,true',ev(CALL)+' '+ev(kn));state('there');ok('→ none where it isn’t shown',ev(kn)=='')
    ev("COS.knobs[0].on=()=>{throw 1;};FAKE.set('three');1");time.sleep(.4);ok('→ one that fails goes, the page stands',J("[COS.knobs.length,document.querySelectorAll('.coSeat:not(.none)').length]")==[0,3]);ev("WRN.length=0;1");errors()
def guest():
    for s,t in(('searching','Looking for'),('found','Found Mia'),('loading','42 %'),('flying','Off you go'),('there','Fly home'),('away','is away'),('lost','Trying again'),('ready','Ready when you are'),('gone','You fly home in 17')):state(s);x=ev(SHOWN);ok(s,t in x,x[:140])
    state('lost');ok('lost: he still stands there',J("[...document.querySelectorAll('.coSeat:not(.none)')].map(e=>e.classList.contains('out'))")==[False]*3)
    state('there');click('.coRed');ok('Fly home',ev(CALL).startswith('home'),ev(CALL));state('searching');click('.coRed');ok('Stop',ev(CALL).startswith('home'),ev(CALL))
    state('gone');click('.coRed');ok('closed: Fly home at once',ev(CALL).startswith('fly home'),ev(CALL));ev("$('menuWrap').hidden||closeMenu();FAKE.set('gone');STEP(1);1");time.sleep(.4);ok('→ and over the game',J("[$('coHud').hidden,document.querySelector('.coNow').textContent]")==[False,'You fly home in 17']);ev("FAKE.left=9;1");time.sleep(.5);ok('→ it counts',ev("document.querySelector('.coNow').textContent")=='You fly home in 9')
    do(['key','Escape']);time.sleep(.3);ok('a guest’s menu opens on Friends',J("[$('menuWrap').hidden,$('menuCo').hidden]")==[False,False]);ev("closeMenu();FAKE.set('three');STEP(1);openMenu();1");ok('a host’s as always',J("[$('menuCo').hidden,$('menuGame').hidden]")==[True,False])
    state('loading');ev("FAKE.set('flying');STEP(1);1");ok('off he goes: the menu closes by itself',ev("$('menuWrap').hidden")=='true');errors()
def chat():
    ev("FAKE.set('idle');if(!$('menuWrap').hidden)closeMenu();STEP(2,.05);1");do(['key','Enter']);ok('nobody here: Enter does nothing',J('COS.typing') is False);ev("FAKE.set('open');STEP(1);1");do(['key','Enter']);ok('alone on an open planet: nothing',J('COS.typing') is False)
    for v in(0,1):
        ev("FAKE.set('three');fp.tp=!!%d;FAKE.calls.length=0;STEP(2,.05);1"%v);do(['click',640,300]);time.sleep(.3);ev('STEP(2,.05);1');lock=ev('!!document.pointerLockElement');who='third person' if v else 'first person'
        snap="[fp.p.toArray().map(x=>+x.toFixed(5)),+fp.y.toFixed(3),profile.slot??null,typeof hotSel!=='undefined'?hotSel:null,fp.tp,!!fp.hs,['inv','pins','craft','diary','skills','friends','menuWrap','worlds','profView'].map(k=>$(k)?$(k).hidden:0),state.items&&Object.keys(state.items).length,!!dlg,document.body.className]"
        ev("STEP(20,.05);1");a=J(snap);do(['key','Enter']);ok(who+': Enter opens the line',J("[COS.typing,document.activeElement.id]")==[True,'coTx'],'mouse held by the game: '+lock)
        for part in('abcdefghijklmnopqrstuvwxyz','ABCDEFGHIJKLMNOPQRSTUVWXYZ','1234567890 -+.,/'):type_(part)
        do(['hold','w'],['js','STEP(10,.05);1'],['let','w'],['key','Tab'],['key','ArrowUp'],['key','ArrowLeft'],['key','F2'],['key','PageDown'],['key','Home']);do(['hold','Control'],['key','z'],['let','Control']);b=J(snap)
        ok(who+': nothing of it reaches the game',a==b,[(x,y) for x,y in zip(a,b) if x!=y]);ok(who+': the mouse stays where it was',ev('!!document.pointerLockElement')==lock)
        ev("$('coTx').value='Hello Nico';1");do(['key','Enter']);ok(who+': Enter sends',ev(CALL)=='say Hello Nico' and J('COS.typing') is False,ev(CALL));ok(who+': it stands there','Hello Nico' in ev("document.querySelector('.coLog').textContent"));ok(who+': the keys are his again',ev("document.activeElement===canvas||document.activeElement===document.body")=='true',ev(ACT))
        p=J('fp.p.toArray()');do(['hold','w'],['js','STEP(12,.05);1'],['let','w']);ok(who+': he walks again',p!=J('fp.p.toArray()'))
        do(['key','Enter'],['key','x'],['key','Escape']);time.sleep(.3);ev('STEP(2,.05);1');ok(who+': Esc closes it, not the game',J("[COS.typing,$('menuWrap').hidden]")==[False,True] and ev(CALL)=='say Hello Nico');do(['key','Enter'],['key','Enter']);ok(who+': Enter on nothing closes it',J('COS.typing') is False and ev(CALL)=='say Hello Nico')
        do(['key','Enter']);ev("document.exitPointerLock();1");time.sleep(.4);ev('STEP(2,.05);1');ok(who+": the browser's own Esc (it lets the mouse go) closes the line only",J("[COS.typing,$('menuWrap').hidden]")==([False,True] if lock=='true' else [True,True]));ev('COS.hush();1')
    ev("$('menuWrap').hidden||closeMenu();FAKE.set('three');STEP(1);1");do(['key','Enter']);ev("$('coTx').value='';1");type_('y'*130);ok('120 letters at most',J("$('coTx').value.length")==120);ok('the rest is counted',ev("document.querySelector('.coSay small').textContent")=='0');do(['key','Escape'])
    state('three');click('.coHint');time.sleep(.3);ok('Say something: the menu closes, the line opens',J("[COS.typing,$('menuWrap').hidden,document.activeElement.id]")==[True,True,'coTx'],J("[COS.typing,$('menuWrap').hidden,document.activeElement.id]"));type_('hey');do(['key','Enter']);ok('→ and sends',ev(CALL)=='say hey',ev(CALL))
    ev("openMenu('co');STEP(1);1");do(['key','Enter']);ok('menu open: no line',J('COS.typing') is False);ev("$('menuWrap').hidden||closeMenu();FAKE.set('three');STEP(1);1");do(['click',640,300],['key','Tab']);time.sleep(.4);do(['key','Enter']);ok('Tab menu open: no line',J('COS.typing') is False);ok("Tab: who's here",J("[document.querySelector('.coWho').hidden,document.querySelectorAll('.coW').length]")==[False,3]);do(['key','Tab']);time.sleep(.4);ok('→ gone with it',J("document.querySelector('.coWho').hidden") is True)
    ev("buildHere();STEP(2,.05);1");do(['click',640,250]);do(['key','Enter']);ok('while building',J('COS.typing') is True,ev("$('menuWrap').hidden+' '+document.activeElement.id"));type_('b1r');ok('→ letters only here',J("[$('coTx').value,!!fp]")==['b1r',False]);do(['key','Escape']);ev("backHere();STEP(2,.05);1")
    ev("FAKE.set('three');COS.say();1");ev("FAKE.set('idle');STEP(1);1");time.sleep(.4);ok('friends gone while he writes: the line closes',J("[COS.typing,$('coHud').hidden]")==[False,True]);errors()
def news():
    ev("$('menuWrap').hidden||closeMenu();window.TT=[];if(!window.TT0){window.TT0=toast;toast=function(s,...a){TT.push(s);return TT0.call(this,s,...a);};}FAKE.set('open');TT.length=0;STEP(1);1")
    def said(js,want,t=3.2):ev(js+';1');time.sleep(t);L=J('TT.splice(0)');ok('%s'%(want or 'silence'),L==([want] if isinstance(want,str) else want or []),L)
    said("FAKE.come(0,{here:false})",None);said("FAKE.get().who[1].here=true;FAKE.come(1,{here:false})",'Nico landed');said("FAKE.come(2);FAKE.come(3);FAKE.come(4)",'3 friends landed');said("FAKE.gone(2);FAKE.gone(3)",'Jonas and Lea left');said("CO.fire('leave','1','lost');FAKE.gone(0)",'Nico’s line broke');said("CO.fire('leave','2','sent home');FAKE.gone(1)",None);said("FAKE.come(1)",'Mia landed');said("CO.fire('leave','2','again');FAKE.gone(1);FAKE.come(2,{here:false})",None);said("FAKE.gone(2)",None);said("openMenu('co');FAKE.come(0)",None);said("FAKE.gone(0)",None);ev("closeMenu();1")
    said("FAKE.set('searching')",None);said("FAKE.set('there')",None);said("FAKE.get().who[0].here=false;CO.name('Tom')",'Mia flew to another planet');said("FAKE.get().who[0].here=true;CO.name('Tom')",'Mia is back');said("FAKE.set('lost')",None);ok('the broken line is said below','Trying again' in ev("document.querySelector('.coNow').textContent"));ev("openMenu('co');STEP(1);1");time.sleep(.4);ok('→ and nobody has a good line then',J("[...document.querySelectorAll('.coSeat .coDisc[data-v]')].every(e=>e.dataset.v==='0')"));ev("closeMenu();1");said("FAKE.set('why-left')",'Their planet is closed now');said("FAKE.set('searching');FAKE.set('why-nobody')",'Nobody answers. Is their planet open?');said("FAKE.set('there')",None);said("FAKE.set('gone')",None);said("FAKE.set('why-left')",None)
    ev("FAKE.set('open');1");time.sleep(.4);ev("TT.length=0;for(let i=0;i<60;i++){FAKE.come(i%7);FAKE.gone(i%7);}1");time.sleep(8);n=J('TT.splice(0)');ok('sixty in one moment: two lines at most',len(n)<=2,n);errors()
def hostile():
    X="<img src=x onerror=window.HACK=1>";ev("window.HACK=0;$('menuWrap').hidden||closeMenu();FAKE.set('three');Object.assign(FAKE.get().who[1],{n:%s,ms:NaN});Object.assign(FAKE.get().who[2],{n:'\\u202e\\u0007Z\\u0301\\u0302\\u0303\\u0304\\u0305\\u0306\\u0307a'.repeat(60),ms:-1e300});FAKE.get().host.pl=%s;1"%(json.dumps(X),json.dumps(X*20)))
    for t in(X,'\u202e right to left','Z'+'\u0301'*400,'long '*2000,'\n\n\n','a'*4000,'\U0001f600 '*50):ev('FAKE.write(0,%s,%s);1'%(json.dumps(t),json.dumps(X)))
    ev('for(let i=0;i<300;i++)FAKE.write(1,"flood "+i);STEP(1);1');time.sleep(.5);ok('messages: ten lines at most',J("document.querySelector('.coLog').childElementCount")<=10);ok('nothing became a piece of the page',J("[window.HACK,document.querySelectorAll('#coHud img,#menuCo img,#coHud script').length]")==[0,0])
    state('three',"");ev("Object.assign(FAKE.get().who[1],{n:%s});Object.assign(FAKE.get().who[2],{n:'W'.repeat(300)});FAKE.get().friends.push(...Array.from({length:500},(_,i)=>({code:'ABCD'+(2000+i),n:%s,pl:%s,t:i})));CO.name('Tom');1"%(json.dumps(X),json.dumps(X),json.dumps(X*9)));time.sleep(.4);ok('names in the page',J("[window.HACK,document.querySelectorAll('#menuCo img').length]")==[0,0] and J("$('emPage').scrollWidth<=$('emPage').clientWidth+1"))
    for w in('undefined','null','"x"','{}','[]','NaN','{who:null,role:"host",can:true}','{can:true,role:"guest",st:"there",who:[{}],friends:[{}],log:[{}],may:null}','{can:true,role:"host",st:"open",who:[{id:{}},{n:{}},{me:1,l:{lskin:{}}}],friends:7,log:"x",code:5}','{can:true,role:null,friends:[{code:{},n:[],pl:{}}],why:"constructor",may:{open:"toString",visit:0}}'):
        ev("FAKE.see0=FAKE.see0||CO.see;CO.see=()=>(%s);1"%w);ev("$('menuWrap').hidden?openMenu('co'):menuTab('co');STEP(1);1");time.sleep(.35);ev("closeMenu();STEP(1);1");time.sleep(.3)
    ev("CO.see=FAKE.see0;WRN.length=0;1");state('three');ok('nonsense from CO: the page still stands','3 of 8' in ev(SHOWN));state('idle',",{friends:[]}");ev("for(let i=0;i<60;i++)COS.face.get({lskin:'#'+(100000+i),wear:{hat:['x'.repeat(i),1]},hat:{}});1");ok('portraits asked for without end: forty kept',J('COS.face.M.size')<=41);ok('strange looks are drawn or left out',until('!COS.face.q.length&&!COS.face.J',60),ev('COS.face.q.length'));e=[l for l in post('errs').split('\n') if '404' not in l and l!='none'];ok('no errors',not e,e)
def title():
    post('reload','1280,720');ev("$('title').hidden=false;intro=intro||{};intro.menu=true;document.body.classList.add('title');1");fake();time.sleep(.3);ok('the button stands on the title',J("$('tiCo').offsetParent!==null"));click('#tiCo');time.sleep(.5)
    ok('its page, Back, no Unstuck',ev("[$('emCard').textContent.trim(),$('menuX').textContent,$('unstuck').offsetParent===null,$('mainMenu').offsetParent===null,$('title').hidden,$('menuCo').hidden].join()")=='Friends,Back,true,true,true,false',ev("[$('emCard').textContent.trim(),$('menuX').textContent,$('unstuck').offsetParent===null,$('mainMenu').offsetParent===null,$('title').hidden,$('menuCo').hidden].join()"))
    do(['key','Escape']);ok('Esc: the title again',ev("$('title').hidden+' '+$('menuWrap').hidden")=='false true');ev("$('tiSet').click();1");time.sleep(.3);ok('Settings are Settings',ev("$('emCard').textContent.trim()")=='Settings',ev("$('emCard').textContent"));do(['key','Escape']);errors()
def pictures(d,L):
    os.makedirs(d,exist_ok=True)
    for z in L or['1920,1080']:
        post('size',z)
        for s in os.environ.get('STATES','').split() or ALL:
            if s[:4]=='why-':state('searching')   # else it counts as read
            if s=='first':ev("menuTab('game');1")   # else the name of before stands there
            state(s);until("!COS.face.q.length&&!COS.face.J",25);time.sleep(.5);ev('renderer.render=RR0;STEP(1,.02);renderer.render=RR1;1');open('%s/%s_%s.jpg'%(d,s,z.replace(',','x')),'wb').write(raw('shot'))
        print(z,'in',d,flush=True)
def over(d,z='1920,1080'):
    os.makedirs(d,exist_ok=True);post('size',z);post('eval',open(os.path.join(HERE,'../cars/drive.js')).read())
    def pic(n,js='',talk="FAKE.write(0,'Hi! Schöner Hut');FAKE.write(1,'Where are you? I am by the big tree next to the lake')"):
        ev("if(COS.typing)COS.hush();if(!$('menuWrap').hidden)closeMenu();document.querySelector('.coLog').replaceChildren();SUNUP(.6);%s;1"%js);ev("%s;STEP(1,.05);1"%talk);time.sleep(.6);ev("COS.place();renderer.render=RR0;STEP(2,.03);renderer.render=RR1;1");time.sleep(.2);open('%s/over_%s.jpg'%(d,n),'wb').write(raw('shot'));print(n,flush=True)
    ev("FAKE.set('there');1");pic('first','fp.tp=false');pic('third-writing',"fp.tp=true;COS.say();$('coTx').value='I see you'")
    ev("COS.hush();togglePins();STEP(2,.05);1");until("!COS.face.q.length&&!COS.face.J&&document.querySelector('.coWho').childElementCount",25);pic('tab');ev("togglePins();1")
    pic('lost',"FAKE.set('lost')",'1');pic('gone',"FAKE.set('gone')",'1');pic('loading',"FAKE.set('loading');fp.tp=false",'1')
    pic('building',"FAKE.set('three');buildHere();STEP(3,.05);COS.say();$('coTx').value='Come and look'");pic('car',"COS.hush();setTool('pick');backHere();fp.tp=true;STEP(2,.05);CIN_();CD(8,[])")
A=sys.argv[1:]
if A[:1]==['pictures']:post('reload','1920,1080');game();fake();pictures(A[1],A[2:]);sys.exit()
if A[:1]==['over']:post('reload','1920,1080');game();fake();over(*A[1:3]);sys.exit()
A=A or'without sizes idle host guest chat news hostile title'.split();post('reload','1280,720')
if A!=['title']:game()
for i,k in enumerate(A):
    if k not in('without','title') and ev("typeof FAKE")=='undefined':fake()
    print('--',k,flush=True);globals()[k]()
print('ALL GOOD' if not bad else 'BAD: '+', '.join(bad));sys.exit(bool(bad))
