#!/usr/bin/env python3
"""The Tab menu and the Friends window (13zy-tabmenu.js) tried with real mouse and keys in the test browser (sh tools/items/up.sh first, then tools/worlds/go.js and tools/items/lot.js).
   python3 tools/items/tabmenu.py [sizes] [keys] [mouse] [friends]     UP_PORT: another test browser.
sizes: in the middle, the same box on every page, nothing too wide. keys: Tab, F, Esc, I, both at once. mouse: every page, and what stands on it does what it says. friends: the list, a profile, back, and friends' portraits on the map's page (tools/friends/fake-co.js)."""
import json,os,sys,time
sys.argv,A=[sys.argv[0]],sys.argv[1:]
HERE=os.path.dirname(os.path.abspath(__file__));src=open(os.path.join(HERE,'escmenu.py')).read();exec(src[:src.index('S=lambda k')])   # post, ev, do, ok
J=lambda js:json.loads(ev("JSON.stringify(%s)"%js))
PAGES=['map','quest','career','char','comp','prof','ach']
def quick():ev("if(!window.RR0){window.RR0=renderer.render;renderer.render=()=>{};}1")
def real():ev("if(window.RR0){renderer.render=RR0;RR0=null;}1")
def shut():ev("if(!$('pins').hidden)togglePins();if(!$('friends').hidden)toggleFriends();if(!$('menuWrap').hidden)closeMenu();if(!$('inv').hidden)closeInv();1")
def mid(sel):return json.loads(ev("(()=>{const e=typeof %s==='string'?document.querySelector(%s):null;if(!e)return '[0,0,false]';e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return JSON.stringify([x,y,!!h&&(h===e||e.contains(h)||h.contains(e))])})()"%(json.dumps(sel),json.dumps(sel))))
def click(sel,t=.25):
    x,y,hit=mid(sel);ok('  reached '+sel,hit) if not hit else 0;do(['click',x,y]);time.sleep(t)
WIDE="[...document.querySelectorAll('%s')].filter(e=>e.offsetParent&&(e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>e.closest('.emPage').getBoundingClientRect().right+1)&&getComputedStyle(e).textOverflow!=='ellipsis').map(e=>e.className+'|'+e.textContent.slice(0,30))"
def sizes():
    quick()
    for w,h in((1000,600),(1024,600),(1280,720),(1366,768),(1600,900),(1920,1080),(2560,1440),(3440,1440),(800,1100)):
        post('size','%d,%d'%(w,h));shut();seen=set();off=0;wide=[]
        ev("togglePins();1")
        for p in PAGES:
            ev("pinTab('%s');document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}});1"%p);B="(()=>{const q=$('%s').querySelector('.emBox').getBoundingClientRect();return[q.left,q.top,innerWidth-q.right,innerHeight-q.bottom]})()"
            l,t,r,b=J(B%'pins');off=max(off,abs(l-r),abs(t-b));seen.add((round(l,1),round(t,1)));wide+=[p+':'+x for x in J(WIDE%'#pins .emPage button,#pins .emPage li,#pins .emPage b,#pins .emPage p')]
            n=J("(()=>{const L=[...document.querySelectorAll('#pins .emNav button')].filter(e=>e.offsetParent).map(e=>e.getBoundingClientRect());return L.some((r,i)=>i&&r.top<L[i-1].bottom-4*innerHeight/720)||L[L.length-1].bottom>innerHeight*.95+1||L.some(r=>r.right>document.querySelector('#pins .emPage').getBoundingClientRect().left)})()");wide+=['words of the menu'] if n else []
        ev("togglePins();toggleFriends();document.getAnimations().forEach(a=>{try{a.finish()}catch(e){}});1");l,t,r,b=J(B%'friends');off=max(off,abs(l-r),abs(t-b));seen.add((round(l,1),round(t,1)));wide+=J(WIDE%'#friends .emPage button,#friends .emPage p')
        ok('%dx%d'%(w,h),off<=1 and len(seen)==1 and not wide,'gaps %s %s'%(sorted(seen),wide[:6]))
    shut();post('size','1280,720')
STATE="[!$('pins').hidden,!$('friends').hidden,!$('menuWrap').hidden,document.body.classList.contains('tmOn'),document.body.classList.contains('escOn'),$('emWash').closest('section').id]"
def keys():
    quick();shut();time.sleep(.1);N=[False,False,False,False,False,'menu']
    do(['key','Tab']);time.sleep(.2);ok('Tab opens',J(STATE)==[True,False,False,True,False,'pins'],str(J(STATE)));ok('what lies over the game is gone',J("['quests','hotbar','minimap','needs','hpB'].filter(i=>$(i)&&+getComputedStyle($(i)).opacity>0)")==[])
    do(['key','Tab']);time.sleep(.2);ok('Tab closes',J(STATE)==N,str(J(STATE)))
    do(['key','Tab']);time.sleep(.25);do(['key','Escape']);time.sleep(.2);ok('Esc closes, no Esc menu',J(STATE)==N,str(J(STATE)))
    do(['key','f']);time.sleep(.2);ok('F opens Friends',J(STATE)==[False,True,False,True,False,'friends'],str(J(STATE)));do(['key','f']);time.sleep(.2);ok('F closes',J(STATE)==N)
    do(['key','f']);time.sleep(.1);do(['key','Escape']);time.sleep(.2);ok('Esc closes Friends',J(STATE)==N,str(J(STATE)))
    do(['key','Tab'],['key','f']);time.sleep(.2);ok('F over the Tab menu: Friends alone',J(STATE)[:2]==[False,True],str(J(STATE)));do(['key','Tab']);time.sleep(.2);ok('Tab over Friends: the Tab menu alone',J(STATE)[:2]==[True,False],str(J(STATE)))
    do(['key','i']);time.sleep(.3);ok('I over the Tab menu: the inventory',J("[$('pins').hidden,$('inv').hidden,document.body.classList.contains('tmOn')]")==[True,False,False]);ev("closeInv();1")
    ev("togglePins();openMenu();1");time.sleep(.2);ok('the Esc menu gets wash, glove and Little back',J(STATE)==[False,False,True,False,True,'menu'] and J("[$('emGlove').parentNode.id,$('emStage').parentNode.id]")==['emNav','emNav'],str(J(STATE)));ev("closeMenu();1")
def mouse():
    quick();shut();ev("if(!(state.pins||[]).some(q=>!q.fixed)){addPin(fp.p.clone().negate(),'Far');}pinOpen='';togglePins();1");time.sleep(.8)
    for p in PAGES:
        click('#pinTabs [data-p=%s]'%p);ok('page '+p,J("[document.querySelector('#pinTabs [aria-selected=true]').dataset.p,['pinMain','qBox','pwCar','charSet','coBox','profBox','achList'].filter(i=>$(i)&&$(i).offsetParent).join()]")==[p,dict(zip(PAGES,['pinMain','qBox','pwCar','charSet','coBox','profBox','achList']))[p]])
        ok('  no emoji in the words',J("(document.querySelector('#pins .emNav').textContent.match(/\\p{Extended_Pictographic}/gu)||[]).length+([...document.querySelectorAll('#pins .emPage b,#pins .emPage button:not(.ic,.pinIco)')].filter(e=>e.offsetParent).map(e=>e.textContent).join().match(/\\p{Extended_Pictographic}/gu)||[]).length")==0)
    click('#pinTabs [data-p=map]');n=J("state.pins.length");click('#pinHere');ok('Pin where I am',J("state.pins.length")==n+1)
    q="state.pins[state.pins.length-1]";row='.pinRow[data-id="%s"] '%J(q+'.id')
    click(row+'.pinIco');ok('a pin opens',J("document.querySelector('.pinRow.open')!==null"));click(row+'.ic:nth-child(4)');click(row+'.cl:nth-child(5)');ok('icon and colour',J("[%s.icon,%s.color]"%(q,q))[1]=='#5ee06a' and J(q+'.icon')!='',str(J("[%s.icon,%s.color]"%(q,q))))
    x,y,_=mid(row+'input');do(['click',x,y],['key','Control+a'],['key','P'],['key','o'],['key','n'],['key','d'],['key','Enter']);time.sleep(.2);ok('its name',J(q+'.name')=='Pond',J(q+'.name'))
    if J("$('pins').hidden"):ev("togglePins();1");time.sleep(.8)
    click(row+'.warnb');ok('Remove',J("state.pins.length")==n)
    click('#pinTabs [data-p=quest]');a=J("profile.qOff||{}");click('#qBox li [role=switch]');b=J("profile.qOff||{}");ok('a quest off',a!=b);click('#qBox li [role=switch]');ok('and on',J("profile.qOff||{}")==a);click('#qBox [data-q=all]');ok('all off',J("Object.keys(profile.qOff).length")>1);click('#qBox [data-q=all]')
    click('#pinTabs [data-p=char]')
    for k,v in(('lskin','#4a7fd6'),('lshoe','#f2a'),('leye','white'),('bag','satchel'),('dj','spin')):
        a=J("TOON.cfg['%s']||null"%k);click('#charSet [data-look=%s] button:not(.on):last-child'%k);ok(k,J("TOON.cfg['%s']"%k)!=a and J("document.querySelector('#charSet [data-look=%s] .on')!==null"%k),str(a)+' > '+str(J("TOON.cfg['%s']"%k)));click('#charSet [data-look=%s] button:first-child'%k)
    ok('he stands there, no second one',J("[$('charCv').closest('#charPrevSlot')!==null,$('emStage').offsetParent===null]")==[True,True])
    click('#charSet .wdGo',.5);ok('Wardrobe',J("[$('pins').hidden,$('custom').hidden]")==[True,False]);ev("custClose(false);togglePins();1");time.sleep(.8)
    click('#pinTabs [data-p=prof]');click('#profBox [data-pbg=sunset]');ok('a background',J("profile.card.bg")=='sunset');click('#profBox [data-pft=ach]');ok('its achievements',J("[PROF.tab,document.querySelector('#profBox .pfAch').hidden]")==['ach',False]);click('#profBox [data-pft=main]');click('#profBox [data-pbg=home]')
    click('#pinTabs [data-p=comp]');ev("profile.marmot=profile.marmot||{w:'pip',p:[0,1,0]};coRender();1");click('#coBox [data-c=marmot]');ok('a companion',J("profile.comp")=='marmot');click('#coBox [data-c=marmot]');ok('let go',J("profile.comp") is None)
    click('#pinTabs [data-p=map]');click('#pFriends',.4);ok('Friends',J(STATE)[:2]==[False,True]);click('#frX');ok('Close',J(STATE)[:2]==[False,False]);ev("togglePins();1");time.sleep(.8);do(['click',6,300]);time.sleep(.2);ok('a click beside it closes',J("$('pins').hidden"))
    ev("togglePins();1");time.sleep(.8);click('#pEdit',.5);ok('Planet editor',J("[$('pins').hidden,!fp]")==[True,True]);ev("if(!fp)$('bEdit').click();1");ok('errors','PAGE' not in post('errs'),post('errs')[:300])
def friends():
    quick();shut();ev("toggleFriends();1");time.sleep(1);ok('two portraits at least',J("document.querySelectorAll('#friends .frPr .coDisc').length")>=2);ok('no emoji',J("([...document.querySelectorAll('#friends .emNav,#frPage')].map(e=>e.textContent).join().match(/\\p{Extended_Pictographic}/gu)||[]).length")==0,ev("([...document.querySelectorAll('#friends .emNav,#frPage')].map(e=>e.textContent).join().match(/.{0,20}\\p{Extended_Pictographic}/gu)||[]).join()"))
    for k in('pip','me'):
        click('#friends [data-pv=%s]'%k,.4);ok('profile of '+k,J("[$('profView').hidden,$('frPage').offsetParent===null,document.querySelector('.pvT').textContent]")[:2]==[False,True],J("document.querySelector('.pvT').textContent"));click('#profView [data-pft=ach]');ok('  achievements',J("!document.querySelector('#profView .pfAch').hidden"));click('#profView [data-pft=main]')
        if k=='pip':do(['key','Escape'])
        else:click('#profView .pvX')
        time.sleep(.2);ok('  back to the list',J("[$('profView').hidden,$('friends').hidden,$('frPage').offsetParent!==null]")==[True,False,True])
    click('#friends [data-pv=pip]',.3);click('#frAll');ok('the word Profiles leads back too',J("[$('profView').hidden,$('friends').hidden]")==[True,False]);click('#friends [data-pv=pip]',.3);do(['key','f']);time.sleep(.2);ok('F closes all of it',J("[$('profView').hidden,$('friends').hidden]")==[True,True])
    ev(open(os.path.join(HERE,'../friends/fake-co.js')).read());ev("FAKE.set('there');FAKE.write(1,'Come over');togglePins();1");time.sleep(1);ok('who is here stands on the page Map',J("[document.querySelectorAll('#pinWho .coW').length,document.querySelector('#pinWho .coLog').textContent]")==[4,'Mia Come over'],str(J("$('pinWho').textContent")))
    ev("togglePins();1");time.sleep(.4);ok('and goes back over the game',J("[$('pinWho').childElementCount,document.querySelector('#coHud .coLog')!==null]")==[0,True]);ev("toggleFriends();1");time.sleep(.8);click('#frCo',.5);ok('Play together',J("[$('friends').hidden,$('menuCo').hidden]")==[True,False]);ev("closeMenu();FAKE.set('idle');1");ok('errors','PAGE' not in post('errs'),post('errs')[:300])
for k in A or['sizes','keys','mouse','friends']:print('--',k,flush=True);globals()[k]();real()
print('ALL GOOD' if not bad else 'BAD: '+', '.join(bad));sys.exit(bool(bad))
