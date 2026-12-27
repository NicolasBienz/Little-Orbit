"""Plays the works of Mecharis like a person, with real mouse buttons and keys:  play.py WEBPORT minutes out.txt [rank to stop at] [a save to go on from: out-rN.json, written at every new rank]
   (WEBPORT: the players' copy: DEV=0 python3 tools/test_build.py . /tmp/t3). play.js = its legs and eyes; the plan (which machine where, in small squares of a plot) is at the end. Every click has a person's delay; time is the game's own.
   out.txt: a diary, with a line every five minutes; pictures out-N.jpg."""
import sys,json,os,time,re,random
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));ROOT=H+'/../../..';WEB,MIN,OUT=sys.argv[1],float(sys.argv[2]),sys.argv[3];TOP=int(sys.argv[4]) if len(sys.argv)>4 else 4
P=sync_playwright().start();B=P.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--single-process']);G=B.new_page(viewport={'width':1280,'height':720})
F=open(OUT,'w');say=lambda s:(F.write(str(s)+'\n'),F.flush());rnd=random.Random(5)
G.on('pageerror',lambda e:say('ERROR '+str(e)[:300]));G.on('console',lambda m:m.type=='error' and '404' not in m.text and 'icon ' not in m.text[:6] and say('ERROR '+m.text[:300]))
G.add_init_script("localStorage.setItem('neon-orbit-save-v3-settings',JSON.stringify({gfx:'low'}));window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),400)")
SAVE=json.load(open(sys.argv[5])) if len(sys.argv)>5 else None
LS=json.load(open(os.environ['LS'])) if os.environ.get('LS') else SAVE and SAVE['ls']   # LS=save.json: starts with that save's worlds (a planet of his own), but fresh on Mecharis
if LS:G.add_init_script("(()=>{const d="+json.dumps(LS)+";if(!sessionStorage.getItem('rst')){for(const k in d)localStorage.setItem(k,d[k]);sessionStorage.setItem('rst',1);}})()")
G.goto(f'http://localhost:{WEB}/index.html',timeout=180000,wait_until='domcontentloaded');G.wait_for_function('window.__t&&!window.modelsPending',timeout=170000)
ev=lambda s:G.evaluate('__t.evalT('+json.dumps(s)+')')
ev("window.requestAnimationFrame=()=>0;window.__mc=miniContent;miniContent=function*(){};SET.vol=0;window.TL=[];window.STEP=(n,dt=.05)=>{for(let i=0;i<n;i++){clock.getDelta=()=>dt;clock.elapsedTime+=dt;frame();}};0")
for f in['tools/headless/vclock.js','tools/headless/plock.js','tools/worlds/go.js','tools/worlds/mecharis/fac.js']:ev(open(ROOT+'/'+f).read())
# PS=name: the pace of a playstyle (tools/playstyles/pace.js), raw to /tmp/ps/<name>.json; SETUP=file.js runs first (profession, machines at home, time to get here); nothing drawn but the pictures: much faster on a busy machine
PSN=os.environ.get('PS')
if PSN:
    ev(open(ROOT+'/tools/playstyles/pace.js').read());ev(open(ROOT+'/tools/playstyles/quiet.js').read())
if os.environ.get('SETUP'):say(ev(open(os.environ['SETUP']).read()))
say(ev("MCFW.free=0;profile.homeBoom=1;(profile.visited||(profile.visited={})).nhome=1;GOTO('mecharis'"+("" if SAVE else ",{fresh:1}")+")+(()=>{const l=new V3(...state.landing);TPME(l.clone().applyAxisAngle(basisAt(l)[0],2.6/R).normalize(),{at:mcrFolk.rivett?mcrFolk.rivett.p.clone():l.clone().multiplyScalar(R+1)});return ''})()+' credits '+state.credits+' dev '+DEV_BUILD+' creative '+CREATIVE"));say(ev(open(H+'/play.js').read()))
M,K=G.mouse,G.keyboard;T=0;W0=time.time();pic=300;last=''
class Over(Exception):pass
def shot(n):
    if PSN:
        ev('BL(0);QUIET(0);0')
    ev('STEP(1,.02)');G.screenshot(timeout=120000,path=OUT.replace('.txt','')+f'-{n}.jpg',type='jpeg',quality=70)
    if PSN:
        ev('BL(1);QUIET(1);0');open(f'/tmp/ps/{PSN}.json','w').write(ev('PACE.raw()'));open(OUT.replace('.txt','')+'.sum','w').write(ev('PACE.sum()'))
RK=[0]
def keep(n):
    """the save and what the plan knows, to go on from later"""
    ev('save();saveProfile();PW.save();STORE.set(MEC_KEY,state);0');time.sleep(1.2);g=globals()
    d={'ls':json.loads(G.evaluate('JSON.stringify(localStorage)')),'T':T,'plan':{k:(sorted(g[k]) if isinstance(g[k],set) else g[k]) for k in('SPR','STORED','MADE','SLOTS','CELLS','RAW','SOLD','SOUT','OUTS') if k in g},'left':len(g.get('STEPS',[]))}
    json.dump(d,open(OUT.replace('.txt','')+f'-{n}.json','w'))
def go(o,secs):
    """runs until it's done or the time is up; presses the keys it asks for"""
    global T,pic,last
    end=T+secs
    while True:
        r=json.loads(ev(f'PMW({json.dumps(o)},{max(.05,min(12,end-T))})'));T=r['t'];last=r['tip']
        for e in r['e']:say(e)
        for k,c in r['o']:(K.down if k=='kd' else K.up)(c)
        rk=int(ev("PW.rank('mecharis')"))
        if rk!=RK[0]:RK[0]=rk;keep(f'r{rk}')
        if T>=pic:
            shot(int(pic/60));pic+=300
            say(f'--- {T/60:.0f} min, {time.time()-W0:.0f}s real · '+ev("JSON.stringify({rank:PW.rank('mecharis'),pts:Math.round(PW.S('mecharis').k.p),cr:Math.round(state.credits),inc:MAN.inc.slice(-5),eff:MCO.s?Math.round(MCO.s.eff*100):0,neck:MCO.s&&MCO.s.neck?MCO.s.neck.t:'',pw:[Math.round(MCFX.pw.need),Math.round(MCFX.pw.have)],bag:Object.fromEntries(Object.entries(profile.res).filter(q=>MCF_GOODS[q[0]]&&q[1]>0))})"))
        if T>=MIN*60 or int(ev("PW.rank('mecharis')"))>=TOP:raise Over()
        if r['done'] and r['done']!='time':return r['done']
        if T>=end-.01:return 'time'
def wait(s):
    """a pause; whatever is said meanwhile is read and answered"""
    end=T+s
    while T<end:
        if go({},end-T)=='talk':talk()
def click(x,y,b='left'):M.move(x,y);wait(.35+.35*rnd.random());M.down(button=b);go({'talk':1},.05);M.up(button=b);go({'talk':1},.25)
def free():
    """a caught mouse talks to the game wherever it is; here it has to lie on the bare picture for that"""
    if ev('document.pointerLockElement?1:0')==1:M.move(640,250)
def use():
    wait(.2);free();M.down(button='right');go({'talk':1},.05);M.up(button='right');go({'talk':1},.4)
def css(s,must=True):
    e=G.query_selector(s);b=e and e.bounding_box()
    if not b:
        if must:say(f'{T/60:5.1f}m NO BUTTON {s}')
        return False
    e.scroll_into_view_if_needed(timeout=3000);b=e.bounding_box();x,y=b['x']+b['width']/2,b['y']+b['height']/2;h=G.evaluate('([s,x,y])=>{const e=document.querySelector(s),h=document.elementFromPoint(x,y);return !!h&&(e===h||e.contains(h)||h.contains(e))}',[s,x,y])
    if not h:say(f'{T/60:5.1f}m COVERED {s}')
    M.move(x,y);go({'talk':1},.5+.4*rnd.random());M.click(x,y);go({'talk':1},.3);return True
def talk(want=r'orders|build|here,|find|bye'):
    """reads each line, answers"""
    n=0
    while ev('dlg?1:0')==1 and n<14:
        n+=1;q=json.loads(ev("JSON.stringify({l:dlg.lines[dlg.i]||'',a:dlg.ans&&dlg.i===dlg.lines.length-1?dlg.ans.map(a=>a[0]):null})"));say(f"{T/60:5.1f}m   “{q['l']}”");go({'talk':1},.7+len(q['l'])/22)
        if q['a']:
            i=next((i for w in want.split('|') for i,a in enumerate(q['a']) if re.search(w,a,re.I)),len(q['a'])-1);say(f"{T/60:5.1f}m   → {q['a'][i]}");css(f'#dlgCh [data-b="{i}"]')
        else:free();M.down(button='right');go({'talk':1},.05);M.up(button='right');go({'talk':1},.4)
def walk(d,stop=2.2,secs=90,flat=0):
    t=T
    while T-t<secs:
        r=go({'d':d,'stop':stop,'flat':flat},secs-(T-t))
        if r=='talk':talk();continue
        return r
    say(f'{T/60:5.1f}m DID NOT GET TO {d[:60]}');return 'time'
def at(d,want,stop=2.2):
    """walks there, and right clicks when the tip says so"""
    for i in range(3):
        walk(d,stop-i*.4);wait(.5)
        if re.search(want,last,re.I):use();return True
        go({'d':d,'stop':stop},1.2)
    say(f'{T/60:5.1f}m TIP IS "{last}", wanted {want}');shot(f'tip{int(T)}');return False
# ---- building
def did(d):PSN and ev(f"PACE.did('{d}');0")
def build(on=True):
    did('build' if on else 'walk and set')
    if (ev('fp?0:1')==1)!=on:K.press('b');wait(1.4)
def pick(shelf,thing):
    """the build menu: a shelf of the Factory, a thing on it"""
    if ev('ITEM_BY[itemType]&&tool==="item"?ITEM_BY[itemType].name:""')==thing:return True
    for tries in range(9):
        L=json.loads(ev("JSON.stringify({p:$('beltPath').textContent,b:$('beltBack').hidden,l:[...document.querySelectorAll('#beltLabels .blab')].filter(e=>+getComputedStyle(e).opacity>.3).map(e=>{const r=e.getBoundingClientRect();return[e.querySelector('b').textContent,r.left+r.width/2,r.top]})})"))
        f=lambda n:next((q for q in L['l'] if q[0]==n and 30<q[1]<1250),None)
        q=f(thing) or f(shelf)
        if q:
            click(q[1],q[2]-34);wait(.8)
            if q[0]==thing:return True
            continue
        if not L['b']:css('#beltBack');wait(.8)
        elif 'Factory' not in L['p']:css('#tabs [data-tab="factory"]',0) or click(480,473);wait(.8)
        else:
            a,b=(1000,500) if tries%4<2 else (300,1000)
            M.move(a,600);M.down();go({'talk':1},.1);M.move((a+b)/2,600);go({'talk':1},.1);M.move(b,600);go({'talk':1},.1);M.up();wait(1)
    say(f'{T/60:5.1f}m NOT IN THE MENU: {thing} (sees {L})');shot(f'menu{int(T)}');return False
def px(i,j):
    """where a tile is on the page; behind the menus or off the page: moves the view there first"""
    for _ in range(40):
        x,y=[float(v) for v in ev(f'PX({i},{j}).join()').split(',')];k='s' if y>435 else 'w' if y<75 else 'd' if x>1000 else 'a' if x<(250 if y<330 else 60) else ''
        if not k:return x,y
        K.down(k);go({'talk':1},.15);K.up(k);go({'talk':1},.1)
    say(f'{T/60:5.1f}m CAN’T SEE {i},{j}: {x},{y}');return x,y
def put(shelf,thing,i,j,turn=0):
    n=ev('Object.keys(state.items).length')
    if not pick(shelf,thing):return False
    for _ in range(turn):K.press('r');wait(.3)
    x,y=px(i,j);M.move(x,y);wait(.7);w=ev("hover&&hover.bad?(hover.why||'bad')+' '+(hover.say||''):''")
    if w:say(f'{T/60:5.1f}m {thing} at {i},{j}: {w}');shot(f'put{int(T)}')
    click(x,y);ok=ev('Object.keys(state.items).length')!=n;say(f"{T/60:5.1f}m {'puts' if ok else 'CAN’T PUT'} {thing} · ₵{ev('Math.round(state.credits)')}");return ok
def belt(*p):
    n=ev('Object.keys(state.items).length');pick('Belts','Conveyor belt')
    for i,j in p:click(*px(i,j));wait(.3)
    if ev('Object.keys(state.items).length')==n:
        s=ev("($('beltPan')||{}).textContent||''");
        if G.query_selector('#beltPan [data-x=build]'):css('#beltPan [data-x=build]')
        if ev('Object.keys(state.items).length')==n:say(f'{T/60:5.1f}m CAN’T BELT {p}: {s}');shot(f'belt{int(T)}');K.press('Escape');wait(.3);return False
    say(f"{T/60:5.1f}m belt · ₵{ev('Math.round(state.credits)')}");K.press('Escape');wait(.3);return True
exec(open(H+'/plan.py').read())
if SAVE:
    for k,v in SAVE['plan'].items():
        v=[tuple(q) if isinstance(q,list) else q for q in v];globals()[k]=set(v) if isinstance(globals()[k],set) else v
    T=SAVE['T'];ev(f'MAN.t={T};MAN.w={T}+60;MAN.lcr=state.credits;MAN.lr=PW.rank("mecharis");0');pic=(int(T/300)+1)*300;STEPS=STEPS[len(STEPS)-SAVE['left']:];RK[0]=int(ev("PW.rank('mecharis')"))
    for n in json.loads(ev('JSON.stringify(mcfS().own)')):
        if n!=7 and not any(q in SLOTS or any(abs(q[0]-c[1])+abs(q[1]-c[2])<.1 for c in CELLS) for q in slots(n)):SLOTS.extend(slots(n))
try:main()
except Over:pass
except Exception as e:
    import traceback;say('BROKE '+traceback.format_exc()[-900:]);
    try:shot('broke')
    except Exception:pass
say(f"END {T/60:.1f} min · rank {ev('PW.rank(String.fromCharCode(109)+`echaris`)')} · ₵{ev('Math.round(state.credits)')} · a minute: {ev('MAN.inc.join()')}")
try:shot('end')
except Exception:pass
B.close();P.stop()
