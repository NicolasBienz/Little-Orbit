"""The first hour of a new player with the real mouse and keys, from the beach to his first diner:   python3 first.py PORT stage [stage ...]
   PORT: a test browser with the players' copy where NEWGAME has brought him to stand on the beach (tools/lead/newgame.js; vclock.js and plock.js before it).
   Stages: axe wood rocket fly pick stone ... in the order of STAGES; each prints the minute of the game, what was done, what he was told, and leaves a picture /tmp/first-<stage>.jpg. State stays in the page, so the stages can be run one at a time."""
import sys,json,time,urllib.request,os
PORT=sys.argv[1];H=os.path.dirname(os.path.abspath(__file__))
def post(p,b,t=110):
    try:return urllib.request.urlopen(urllib.request.Request(f'http://localhost:{PORT}{p}',data=b.encode()),timeout=t).read().decode()
    except Exception as e:return 'ERR '+str(e)
ev=lambda c:post('/eval',c)
def J(c):
    r=ev(c)
    try:return json.loads(r)
    except Exception:return r
do=lambda *L:post('/do',json.dumps(list(L)))
def blind(on):ev('window.RR=window.RR||renderer.render;renderer.render=%s;1'%('()=>camera.updateMatrixWorld()' if on else 'RR'))
def pic(n):blind(0);ev('STEP(2,.02);1');open(f'/tmp/first-{n}.jpg','wb').write(urllib.request.urlopen(urllib.request.Request(f'http://localhost:{PORT}/shot',data=b''),timeout=60).read());blind(1)
say=lambda *a:print(*a,flush=True)
def quests():return ev("questOpen().map(q=>q.t+' ('+q.s+')').join(' | ')")
"""runs the player's mind (goal = JS of a function of dt that says MAN.over=text when he's done) and does with mouse and keys what it asks for"""
def mind(goal,secs,frames=200):
    ev(f"MAN.over='';MAN.goal=dt=>{{const F=MAN.fn;{goal}}};1");t0=float(ev('MAN.t'))
    while True:
        r=J(f'MANGO({frames})')
        if not isinstance(r,dict):say('?? '+str(r)[:300]);return False
        for e in r['e']:say('  ',e)
        for a in r['o']:act(a,r)
        o=ev('MAN.over')
        if o:say(f"   {r['t']/60:.1f}m done: {o}");return True
        if r['t']-t0>secs:say(f"   {r['t']/60:.1f}m GAVE UP after {secs}s · {ev('MANSUM()')[:500]}");return False
def act(a,r=None):
    k=a[0]
    if k=='kd':do(['hold',a[1]])
    elif k=='ku':do(['let',a[1]])
    elif k=='tap':do(['key',a[1]])
    elif k in('left','right'):do(['down',k],['up',k])
    elif k=='bd':do(['down'])
    elif k=='bu':do(['up'])
    elif k=='rd':do(['down','right'])
    elif k=='ru':do(['up','right'])
    elif k=='css':click(a[1])
    elif k=='stop':say('   STOP',a[1])
def click(css,quiet=False,n=0):
    q=J("(()=>{const b=[...document.querySelectorAll(%s)][%d];if(!b)return JSON.stringify({no:1});b.scrollIntoView({block:'nearest',inline:'nearest'});const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,h=document.elementFromPoint(x,y);return JSON.stringify({x,y,ok:!!h&&(b===h||b.contains(h)||h.contains(b)),h:h?h.id||h.className||h.tagName:'off'});})()"%(json.dumps(css),n))
    if not isinstance(q,dict) or q.get('no'):
        quiet or say('   NO BUTTON '+css);return False
    if not q['ok']:say('   COVERED '+css+' by '+str(q['h']))
    do(['move',q['x'],q['y']],['down'],['up']);step(3);return q['ok']
def step(n,dt=.05):ev(f"MAN.t+={n*dt};STEP({n},{dt});1")
toasts=lambda:None
S={}
def stage(f):S[f.__name__]=f;return f
HAVE="const r=profile.res,n=k=>r[k]||0;"
@stage
def axe():mind(HAVE+"if(n('axe')>0&&!mousePanel()){MAN.over='axe';return;}if(n('axe')>0){if(F.once('esc',1.6))MAN.out.push(['tap','e']);return;}const l=F.lack('axe'),ks=Object.keys(l);if(!ks.length)return F.craft('axe');if(mousePanel()){if(F.once('esc',1.6))MAN.out.push(['tap','e']);return;}F.gather(ks.sort((a,b)=>l[a]-l[b])[0],dt);",600)
@stage
def wood(want=10):mind(HAVE+f"if(n('wood')>={want}){{MAN.over='wood '+n('wood');return;}}F.gather('wood',dt);",900)
@stage
def pick():mind(HAVE+"if(n('pickaxe')>0&&!mousePanel()){MAN.over='pickaxe';return;}if(n('pickaxe')>0){if(F.once('esc',1.6))MAN.out.push(['tap','e']);return;}const l=F.lack('pickaxe'),ks=Object.keys(l);if(!ks.length)return F.craft('pickaxe');if(mousePanel()){if(F.once('esc',1.6))MAN.out.push(['tap','e']);return;}F.gather(ks.sort((a,b)=>l[a]-l[b])[0],dt);",900)
@stage
def stone(want=90):mind(HAVE+f"if(n('stone')>={want}){{MAN.over='stone '+n('stone');return;}}F.gather('stone',dt);",1500)
@stage
def rocket():# swims or walks to it and gets in
    mind("if(rkInside&&!riBusy()&&RI.on){MAN.over='inside';return;}if(rkInside||fp.dive||CIN.on)return;const k=Object.keys(state.items).find(k=>state.items[k].type==='wreck'),d=new THREE.Vector3(...state.items[k].p).normalize();if(F.D(d)<3){F.stop();F.face(d.clone().multiplyScalar(R+(state.items[k].float?-.35:1.1)),dt);if(F.once('use',2.2)){F.use();}return;}F.walk(d,dt,2.4);",40)
def hover(id):# looks about inside the rocket until the crosshair is on that button of the screen
    return ev("(()=>{MAN.fn.stop();const R0=rkInside,y0=R0.yaw,p0=R0.pitch;for(let k=0;k<1500;k++){const y=-1.2+(k%%50)*.05,p=-.75+Math.floor(k/50)*.04;R0.yaw=y;R0.pitch=p;STEP(1,.02);if(CK.over&&CK.hover==='%s')return'on it '+y.toFixed(2)+' '+p.toFixed(2)+' '+$('rhint').textContent;}R0.yaw=y0;R0.pitch=p0;STEP(1,.02);return'not found, hover '+CK.hover+' over '+CK.over+' btns '+CK.btns.map(b=>b.id||b[0]||JSON.stringify(b).slice(0,60));})()"%id)
@stage
def screen(id='repair',wait='2'):
    say('  ',hover(id));do(['down','left'],['up','left']);step(int(float(wait)*20))
    say('   panels',ev("[...document.querySelectorAll('body>*')].filter(e=>!e.hidden&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'&&e.offsetWidth>200&&e.tagName!=='CANVAS').map(e=>e.id||e.className).join()"))
PAN="[...document.querySelectorAll('body>*')].filter(e=>!e.hidden&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'&&e.offsetWidth>200&&e.tagName!=='CANVAS').map(e=>e.id||e.className).join()"
BTN="[...document.querySelectorAll('button')].filter(b=>b.offsetWidth&&document.elementFromPoint(b.getBoundingClientRect().x+b.offsetWidth/2,b.getBoundingClientRect().y+b.offsetHeight/2)?.closest('button')===b).map(b=>(b.id?'#'+b.id:'')+' '+(b.getAttribute('aria-label')||b.textContent).trim().slice(0,30)).join(' | ')"
@stage
def press(css):click(css);step(20);say('   ',ev(PAN));say('   ',ev(BTN))
@stage
def upgrade():# the film of the upgrade is watched, not skipped
    click('#rocket button:not([aria-label="Close"]):nth-of-type(1)') if 0 else click(ev("(()=>{const b=[...document.querySelectorAll('#rocket button')].find(b=>/Upgrade/.test(b.textContent));b.id=b.id||'upgB';return'#'+b.id;})()"));t=0
    while t<120:
        step(40);t+=2
        if ev("!CIN.on&&!rkInside?.tr&&!$('rocket').hidden+''==='false'")=='x':break
        if ev("profile.level+''")!='0' and ev("String(!!CIN.on)")=='false' and t>6:break
    say(f'   film {t} s, level',ev('profile.level'),ev(PAN))
@stage
def wait(n='5'):step(int(float(n)*20));say('   ',ev(PAN))
def inside(t):# finds something in the rocket with the crosshair and right-clicks it
    say('  ',t,ev("(()=>{MAN.fn.stop();const R0=rkInside;for(let k=0;k<1700;k++){const y=-1.6+(k%%50)*.064,p=-.9+Math.floor(k/50)*.045;R0.yaw=y;R0.pitch=p;STEP(1,.02);if(RI.tgt==='%s'&&!CK.over)return y.toFixed(2)+' '+$('rhint').textContent;}return'not found';})()"%t));do(['down','right'],['up','right'])
@stage
def out():inside('window');step(140);say('   ',ev("here()+' inside '+!!rkInside+' '+document.body.className"))
def sit():
    say('   chair:',ev("(()=>{MAN.fn.stop();const R0=rkInside;for(let k=0;k<1500;k++){const y=-1.2+(k%50)*.05,p=-.9+Math.floor(k/50)*.04;R0.yaw=y;R0.pitch=p;STEP(1,.02);if(RI.tgt==='chair'&&!CK.over)return y.toFixed(2)+' '+$('rhint').textContent;}return'no chair';})()"));pic('chair');do(['down','right'],['up','right'])
@stage
def launch():
    (ev("String($('scanScr')&&!$('scanScr').hidden)")=='true') and click('#scGo');step(30);ev("!!rkInside+''")=='true' and sit();t=0
    while t<400:
        step(40);t+=2
        if t%14==0 and ev("/Right click to|Fly on/.test(document.body.innerText)+''")=='true':do(['down','right'],['up','right'])
        if t%40==0:say(f'   {t} s',ev("here()+' '+document.body.className+' film '+!!CIN.on"))
        if ev("String(here()==='nhome'&&!!fp&&!flight&&!CIN.on&&!rkInside&&!intro)")=='true':break
        if ev("String(here()==='nhome'&&!!rkInside&&!flight&&!CIN.on&&!riBusy())")=='true' and t>20:break
    say(f'   flew {t} s',ev("here()+' inside '+!!rkInside"))
@stage
def key(k):do(['key',k]);step(20);say('   ',ev(PAN));say('   ',ev(BTN)[:900])
if __name__=='__main__':
    if ev('typeof MAN')!='object':say(ev(open(H+'/person.js').read()))
    blind(1)
    for a in sys.argv[2:]:
        n,_,v=a.partition('=');say(f"== {n} · {float(ev('MAN.t'))/60:.1f} min · ₵{ev('state.credits')} · quests: {quests()}");S[n](*([v] if v else []));pic(n)
    say(f"== end {float(ev('MAN.t'))/60:.1f} min · ₵{ev('state.credits')} · quests: {quests()}")
