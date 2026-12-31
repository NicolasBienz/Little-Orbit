#!/usr/bin/env python3
"""The Esc menu (13zy-escmenu.js) tried with real mouse and keys in the test browser (sh tools/items/up.sh first).
   python3 tools/items/escmenu.py [sizes] [mouse] [keys] [title]     UP_PORT: another test browser. title reloads the page: run it last.
sizes: exactly in the middle and the same box on every page, meditating or not. mouse: every control changes its setting, and it is saved. keys: once through with the keyboard alone. title: Settings on the title screen."""
import json,os,sys,time,urllib.request
P=os.environ.get('UP_PORT','8771');bad=[]
def post(k,b=''):return urllib.request.urlopen(urllib.request.Request('http://localhost:%s/%s'%(P,k),data=b.encode()),timeout=280).read().decode(errors='replace')
def ev(js):
    r=post('eval',js)
    if r.startswith('EXC'):raise SystemExit(js[:90]+'\n'+r)
    return r.lower() if r in('True','False') else r
do=lambda *q:post('do',json.dumps(q))
def ok(name,c,more=''):
    print('ok  ' if c else 'BAD ',name,more)
    if not c:bad.append(name)
S=lambda k:json.loads(ev("JSON.stringify([SET.%s,(STORE.get(KEY+'-settings',{})||{}).%s])"%(k,k)))
def mid(sel):return json.loads(ev("(()=>{const e=document.querySelector(%s);e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return JSON.stringify([r.left,r.top,r.width,r.height,!!h&&(e===h||e.contains(h)||!!h.closest('label')&&h.closest('label').contains(e))])})()"%json.dumps(sel)))
DRAW="if(window.RR0){renderer.render=RR0;RR0=null;}%s1"   # the world isn't drawn while hands and keys are tried: ten times quicker
def quick():ev(DRAW%"window.RR0=renderer.render;renderer.render=()=>{};")
def opened():ev("if($('menuWrap').hidden){openMenu();}STEP(2,.05);1");time.sleep(.4)
def sizes():
    for w,h in((1024,600),(1280,720),(1366,768),(1600,900),(1920,1080),(2560,1440),(3440,1440),(800,1100)):
        post('size','%d,%d'%(w,h));seen=set();off=0
        for zen in(1,0):
            for m in('game','gfx','aud','ctl'):
                l,t,r,b,over=json.loads(ev("(()=>{if($('menuWrap').hidden)openMenu();document.body.classList.toggle('zenOn',!!%d);menuTab('%s');const q=$('menu').getBoundingClientRect();return JSON.stringify([q.left,q.top,innerWidth-q.right,innerHeight-q.bottom,[...document.querySelectorAll('#emPage label,#emPage .kbRow')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+1).length])})()"%(zen,m)))
                off=max(off,abs(l-r),abs(t-b));seen.add((round(l,1),round(t,1)));bad.append('too wide') if over else 0
        ok('%dx%d'%(w,h),off<=1 and len(seen)==1,'gaps %s, difference %.2f px'%(sorted(seen),off))
    post('size','1280,720')
def mouse():
    quick();ev("Object.assign(SET,{vol:70,music:100,sfx:100,npc:100,foe:100,rck:100,wx:100,res:100,bri:100,fov:72,fovLot:72,sens:100,view:'',hex:false,shake:true,lamp:true,lotcam:false,fps:false,hit:false});saveSet();1");opened()
    tabs={'game':[('sSens','sens'),('sShake','shake'),('sLamp','lamp'),('sHex','hex'),('sLot','lotcam'),('sView','view'),('sBmenu','')],'gfx':[('sRes','res'),('sBri','bri'),('sFov','fov'),('sFovL','fovLot'),('sFps','fps'),('sHit','hit')],'aud':[('sVol','vol'),('sMus','music'),('sSfx','sfx'),('sNpc','npc'),('sFoe','foe'),('sRck','rck'),('sWx','wx')],'gfx ':[('sGfx','')]}
    for m,L in tabs.items():
        x,y,w,h,_=mid('#menuTabs [data-m=%s]'%m.strip());do(['click',x+w/2,y+h/2]);time.sleep(.25);ok('page '+m,ev("$('menuGame').hidden+' '+$('menuGfx').hidden+' '+$('menuAud').hidden")==' '.join('false' if k==m.strip() else 'true' for k in('game','gfx','aud')))
        for i,k in L:
            kind=ev("$('%s').type"%i);val="JSON.stringify([$('%s').value,$('%s').checked])"%(i,i);a=ev(val);s0=S(k) if k else None
            if kind=='range':
                x,y,w,h,hit=mid('#'+i);do(['move',x+w*.5,y+h/2],['down'],['move',x+w*.31,y+h/2,3],['up']);b=ev(val);time.sleep(.4);do(['wheel',-100]);c=ev(val);ok(i,hit and a!=b and b!=c,'%s > %s > wheel %s'%(a,b,c))
            elif kind=='checkbox':
                x,y,w,h,hit=mid('#'+i);do(['click',x+w/2,y+h/2]);b=ev(val);ok(i,hit and a!=b,a+' > '+b)
            else:
                x,y,w,h,hit=mid('#%s + .emSel .emN'%i);do(['click',x+w/2,y+h/2]);time.sleep(.5);b=ev(val);ok(i,hit and a!=b,a+' > '+b+' shows '+ev("$('%s').nextElementSibling.textContent"%i))
            if k:s1=S(k);ok(i+' saved',s1!=s0 and s1[0]==s1[1],str(s0[0])+' > '+str(s1[0]))
            if kind=='checkbox':do(['click',x+w/2,y+h/2])
    ok('errors','PAGE' not in post('errs'),post('errs')[:300])
def keys():
    act="(()=>{const a=document.activeElement;return a?(a.id||a.dataset.m||a.dataset.kb||a.className||a.tagName):''})()"
    quick();ev("if(!$('menuWrap').hidden)closeMenu();STEP(1);1");do(['key','Escape']);time.sleep(.4);ok('Esc opens it, on Resume',ev(act)=='menuX' and ev("$('menuWrap').hidden")=='false',ev(act))
    seen=[];W=json.loads(ev("JSON.stringify([...document.querySelectorAll('#menuTabs [data-m]')].filter(e=>e.offsetParent).map(e=>e.dataset.m))"))   # with Friends (13zy-co-7screen) where that can be played
    for i in range(len(W)+2):do(['key','ArrowDown']);seen.append(ev(act))
    ok('down through the words',seen==W+['unstuck','mainMenu'] and W[-4:]==['game','gfx','aud','ctl'],str(seen))
    do(*[['key','ArrowDown']]*(2+W.index('game')));do(['key','ArrowRight']);ok('right: into the page',ev(act)=='sSens',ev(act));a=S('sens');do(['key','ArrowRight']);ok('right moves the planet',S('sens')[0]>a[0],str(a[0])+' > '+str(S('sens')[0]))
    do(['key','ArrowDown']);ok('down: the next row',ev(act)=='sView',ev(act));v=ev("$('sView').selectedIndex");do(['key','ArrowRight' if v!='2' else 'ArrowLeft']);time.sleep(.5);ok('a word changes',ev("$('sView').selectedIndex")!=v)
    do(['key','ArrowDown'],['key','ArrowDown']);c=ev("$('sShake').checked");do(['key','Enter']);ok('Enter snaps the lever',ev(act)=='sShake' and ev("$('sShake').checked")!=c);do(['key','Enter'])
    seen=set()
    for i in range(60):do(['key','Tab']);seen.add(ev(act))
    ok('Tab stays in the menu and goes round',{'menuX','game','sSens','sOrb','smvC'}<=seen,str(len(seen))+' places')
    ev("document.querySelector('#menuTabs [data-m=ctl]').focus();1");do(['key','Enter'],['key','ArrowRight']);ok('the keys page',ev(act)=='fwd',ev(act));do(['key','Enter'],['key','o']);time.sleep(.1);ok('a new key by keyboard',ev("kbBind('fwd')")=='KeyO' and ev(act)=='fwd',ev("kbBind('fwd')")+' '+ev(act));do(['key','Enter'],['key','w']);ok('and back',ev("kbBind('fwd')")=='KeyW')
    for i in range(40):do(['key','ArrowDown'])
    ok('down to the last row, scrolled with it',ev("$('emPage').scrollTop>50")=='true',ev(act))
    do(['key','Escape']);ok('Esc closes',ev("$('menuWrap').hidden+' '+document.body.classList.contains('escOn')+' '+EMN.open")=='true false false');do(['key','Escape'],['key','Enter']);ok('Enter on Resume closes',ev("$('menuWrap').hidden")=='true')
    beside="$('menuWrap').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));$('menuWrap').hidden"
    ok("a click beside it: not while it's opening, then it closes",ev("openMenu();"+beside)=='false' and ev("$('menu').getAnimations().forEach(a=>a.finish());"+beside)=='true');ok('errors','PAGE' not in post('errs'),post('errs')[:300])
def title():
    post('reload','1280,720');ev("$('title').hidden=false;intro=intro||{};intro.menu=true;document.body.classList.add('title');$('tiSet').click();1");time.sleep(.5)
    ok('title: Settings, Back, no Unstuck',ev("[$('emCard').textContent,$('menuX').textContent,$('unstuck').offsetParent===null,$('mainMenu').offsetParent===null,$('title').hidden].join()")=='Settings,Back,true,true,true');open('/tmp/escmenu-title.jpg','wb').write(urllib.request.urlopen(urllib.request.Request('http://localhost:%s/shot'%P,data=b'')).read())
    do(['key','Escape']);ok('Esc: the title again',ev("$('title').hidden+' '+$('menuWrap').hidden")=='false true')
for k in sys.argv[1:] or['sizes','mouse','keys','title']:print('--',k,flush=True);globals()[k]();k!='title' and ev(DRAW%'')
print('ALL GOOD' if not bad else 'BAD: '+', '.join(bad));sys.exit(bool(bad))
