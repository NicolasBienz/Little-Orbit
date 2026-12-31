#!/usr/bin/env python3
"""Two players in one browser, the real CO and COV between them (wire.js instead of the network): what the screens (13zy-co-7screen.js) show of a whole visit, with real mouse and keys in the host's window.
   python3 -u tools/friends/serve.py WEB PORT &      then      UP_PORT=PORT python3 tools/friends/two.py [FOLDER for pictures]
Over the real line: LOCAL=1 in front of serve.py, the servers of tools/friends/line (README.md there) on four free ports in a row (peerjs, tracker, mqtt, stun), and LINE=FIRSTPORT in front of two.py."""
import json,os,sys,time,urllib.request
P=os.environ.get('UP_PORT','8771');HERE=os.path.dirname(os.path.abspath(__file__));D=sys.argv[1] if len(sys.argv)>1 else None;REAL=int(os.environ.get('LINE','0'));bad=[];n=[0]
def raw(k,b=''):return urllib.request.urlopen(urllib.request.Request('http://localhost:%s/%s'%(P,k),data=b.encode()),timeout=290).read()
def ev(js,b=0):
    r=raw(('b/' if b else '')+'eval',js).decode(errors='replace')
    if r.startswith('EXC'):raise SystemExit(js[:160]+'\n'+r)
    return r.lower() if r in('True','False') else r
J=lambda js,b=0:json.loads(ev('JSON.stringify(%s)'%js,b))
do=lambda b,*q:raw(('b/' if b else '')+'do',json.dumps(q))
def ok(name,c,more=''):
    print('ok  ' if c else 'BAD ',name,'' if c and not more else str(more)[:400],flush=True)
    if not c:bad.append(name)
def until(js,b=0,t=20):
    e=time.time()+t
    while time.time()<e:
        if ev('!!(%s)'%js,b)=='true':return True
        time.sleep(.25)
    return False
def pic(name,b=0):
    if not D:return
    os.makedirs(D,exist_ok=True);n[0]+=1;ev('LIVE.pic();1',b);open('%s/two%02d_%s_%s.jpg'%(D,n[0],'guest' if b else 'host',name),'wb').write(raw(('b/' if b else '')+'shot'))
def click(sel,b=0):
    # the menu opens like an iris: until it's open a click at the edge falls through it. With two games in one browser that takes a while
    ev("$('menu').getAnimations().forEach(a=>a.finish());1",b)
    q=J("(()=>{const e=document.querySelector(%s);if(!e)return null;e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return[r.left+r.width/2,r.top+r.height/2,!!h&&(e===h||e.contains(h)||h.contains(e))]})()"%json.dumps(sel),b)
    if not q or not q[2]:ok('free to click: '+sel,False,q);return
    do(b,['click',q[0],q[1]])
def type_(t,b=0):do(b,*[['key',c] for c in t])
SHOWN="[...document.querySelectorAll('#menuCo *')].filter(e=>e.offsetParent&&!e.children.length&&e.textContent.trim()).map(e=>e.textContent.trim()).join(' ')";LOG="document.querySelector('.coLog').textContent";NOW="(q=>q.hidden?'':q.textContent)(document.querySelector('.coNow'))"
def setup(b,look):
    for f in('../items/lot.js','../worlds/go.js','../party/two.js','world.js'):ev(open(os.path.join(HERE,f)).read(),b)
    ev("GOTO('nhome');if(!fp)backHere();SUNUP(.62);Object.assign(TOON.cfg,%s);profile.level=Math.max(profile.level||0,3);STEP(3,.05);COS.hook();window.TT=[];{const t0=toast;toast=function(s,...a){TT.push(s);return t0.call(this,s,...a);};}LINE_WIRE.search=3000;LIVE(1)"%look,b)
    if REAL:ev("LINE.points=[['peerjs','ws://127.0.0.1:%d/peerjs?key=peerjs'],['tracker','ws://127.0.0.1:%d'],['mqtt','ws://127.0.0.1:%d/mqtt']];LINE.ice=[{urls:'stun:127.0.0.1:%d'}];1"%tuple(REAL+i for i in range(4)),b)
if __name__=='__main__':
    raw('reload','1280,720');print('first page',flush=True);raw('b/open');raw('b/size','1280,720');print('second page',flush=True);setup(0,"{lskin:'#7a4fb0'}");setup(1,"{lskin:'#2f7a4a'}")
    # the host opens
    do(0,['key','Escape']);ok('host: the menu',until("!$('menuWrap').hidden"));click('#menuTabs [data-m=co]');click('#coName');type_('Tom');do(0,['key','Enter']);click('.coPick.coA');ok('host: open',until("CO.see().st==='open'"),ev('CO.see().st'));code=ev('CO.see().code');ok('host: the code stands there',until("document.querySelector('.coL')?.textContent===LINE.show(CO.see().code)"),code);pic('open');ev('closeMenu();1')   # he plays on: only then it's said when somebody lands
    # the guest goes there: his own code first, then one that nobody has, then the right one
    ev("openMenu('co');1",1);ev("$('coName').value='Nico';$('coName').dispatchEvent(new Event('change'));1",1);go=lambda c:ev("$('coIn').value=%s;$('coIn').dispatchEvent(new Event('input'));document.querySelector('.coGo').click();1"%json.dumps(c),1)
    go('2222ZZZZ');ok('guest: nobody has that code',until("document.querySelector('.coWhy')?.textContent.startsWith('Nobody')",1,45),ev(SHOWN,1)[:200]);ok('guest: the code stands there again',ev("$('coIn').value",1)=='2222ZZZZ',ev("$('coIn').value",1));pic('nobody',1)
    go(code);ok('guest: on the way',until("CO.role==='guest'",1));ok('guest: loading or flying',until("['loading','flying','there'].includes(CO.see().st)",1,30),ev('CO.see().st',1));pic('way',1);ok('guest: the menu closes as he takes off',until("$('menuWrap').hidden",1,30));ok('guest: there',until("CO.see().st==='there'",1,150),ev('FRDnow()',1));ev("LND.on&&landFinish();exitRocketQuiet();STEP(2,.05);SUNUP(.62);1",1);time.sleep(1);pic('landed',1)
    ok('host: told once',until("TT.includes('Nico landed')",0,8) and J("TT.filter(t=>/landed/.test(t)).length")==1,J('TT.slice(-6)'));ev("openMenu('co');1");ok('host: his figure in the page',until("[...document.querySelectorAll('.coSeat canvas')].filter(c=>c._g).length===2",0,30),ev(SHOWN)[:200]);pic('two')
    # talking
    click('.coHint');ok('host: Say something',until('COS.typing',0,3));type_('Hi');do(0,['key','Enter']);ok('guest: reads it',until("%s.includes('Tom Hi')"%LOG,1,6),ev(LOG,1));time.sleep(.3);pic('message',1)
    ev("dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',bubbles:true,cancelable:true}));1",1);ok('guest: Enter opens his line',until('COS.typing',1,3));ev("$('coTx').value='Nice house';COS.hush(true);1",1);ok('host: reads it',until("%s.includes('Nico Nice house')"%LOG,0,6),ev(LOG));do(0,['key','Tab']);time.sleep(.6);ok("host: who's here with Tab",J("[document.querySelector('.coWho').hidden,document.querySelectorAll('.coW').length]")==[False,2]);pic('tab');do(0,['key','Tab'])
    # no meeting point answers for a while: the tag turns pale, whoever is there stays and they go on talking
    if not REAL:
        ev("LINE_WIRE.off=true;openMenu('co');1");ok('host: nobody new can get in',until("CO.see().st==='alone'",0,25) and until("[...document.querySelectorAll('#menuCo *')].some(e=>e.textContent==='Nobody new can get in just now')",0,3),ev(SHOWN)[:200]);pic('alone');ok('guest: still there',ev('CO.see().st',1)=='there');ev("closeMenu();CO.say('Still here');1");ok('and they still talk',until("%s.includes('Still here')"%LOG,1,8))
        ev("LINE_WIRE.off=false;1");ok('host: open again, the same code',until("CO.see().st==='open'",0,30) and ev('CO.see().code')==code)
    # a guest's menu
    ev("openMenu();1",1);ok('guest: his menu opens on Friends',J("[$('menuCo').hidden,document.querySelector('.coRed').textContent]",1)==[False,'Fly home'],ev(SHOWN,1)[:200]);time.sleep(1.5);pic('menu',1);ev("closeMenu();togglePins();1",1);time.sleep(.5);ok('guest: no way into building in the Tab menu',J("$('pEdit').offsetParent===null&&!$('pins').hidden&&[...document.querySelectorAll('#pinTabs button')].filter(b=>b.offsetParent).length===4",1) is True);pic('tab',1);ev('togglePins();1',1)
    # the host closes: the guest is told, sees the seconds, flies home
    ev("openMenu('co');1");time.sleep(.4);click('.coRed');ok('host: asked once',J("CO.role")=='host');click('.coRed');ok('host: closed',until('!CO.role',0,3));ok('guest: the seconds stand there',until("/^You fly home in \\d+$/.test(%s)"%NOW,1,5),ev(NOW,1));pic('closed',1);ev("openMenu();1",1);time.sleep(.4);t=ev(SHOWN,1);ok('guest: and in his menu','You fly home in' in t and 'Fly home' in t,t[:200]);pic('closedmenu',1)
    ev("document.querySelector('.coRed').click();1",1);ok('guest: home',until("!COV.on&&!flight&&here()==='nhome'",1,150),ev('FRDnow()',1));ev('LND.on&&landFinish();1',1);time.sleep(1);ok('guest: nothing of it is left',J("[$('coHud').hidden,!!STORE.lock,document.body.classList.contains('visiting')]",1)==[True,False,False],J("[$('coHud').hidden,!!STORE.lock,document.body.className]",1));ev("openMenu('co');1",1);time.sleep(.5);ok('guest: the planet stands among those he has been to',J("document.querySelectorAll('.coWas').length",1)==1,ev(SHOWN,1)[:200]);pic('home',1)
    if not REAL:ev("LINE_WIRE.off=true;openMenu('co');1",1);go(code);ok('guest: no internet',until("document.querySelector('.coWhy')?.textContent==='No internet'",1,20),ev(SHOWN,1)[:200]);pic('offline',1);ev("LINE_WIRE.off=false;closeMenu();1",1)
    print('guest was told',J('TT.slice(-8)',1));print('host was told',J('TT.slice(-8)'))
    for b in(0,1):e=[l for l in raw(('b/' if b else '')+'errs').decode().split('\n') if '404' not in l and l!='none'];ok('no errors '+('guest' if b else 'host'),not e,e)
    if REAL:print('the line of the guest:\n'+ev('LINE.tell()',1)[-900:])
    print('ALL GOOD' if not bad else 'BAD: '+', '.join(bad));sys.exit(bool(bad))
