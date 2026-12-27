"""WORLD=bolon play.py ... = the same on Bolon's zoo and park (mind: ../bolon/person.js).
   Plays Pip's planet like a person, with real mouse buttons and keys:  play.py WEBPORT minutes out.txt [setup.js ...]
   (WEBPORT: a copy of the game, best the players' one: DEV=0 python3 tools/test_build.py . /tmp/t3). CREATIVE=1 = in Creative mode. RANK=5 with rank.js as setup: starts at that rank. person.js is the mind; pictures every 5 minutes next to out.txt."""
import sys,json,os,time
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));R=H+'/../../..';WEB,MIN,OUT=sys.argv[1],float(sys.argv[2]),sys.argv[3];W=os.environ.get('WORLD','pip')
P=sync_playwright().start();B=P.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--single-process']);G=B.new_page(viewport={'width':1280,'height':720})
F=open(OUT,'w');say=lambda s:(F.write(s+'\n'),F.flush())
G.on('pageerror',lambda e:say('ERROR '+str(e)[:300]));G.on('console',lambda m:m.type=='error' and '404' not in m.text and say('ERROR '+m.text[:300]))
G.add_init_script("localStorage.setItem('neon-orbit-save-v3-settings',JSON.stringify({gfx:'low'}));window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),400)")
G.goto(f'http://localhost:{WEB}/index.html',timeout=180000,wait_until='domcontentloaded');G.wait_for_function('window.__t&&!window.modelsPending',timeout=170000)
ev=lambda s:G.evaluate('__t.evalT('+json.dumps(s)+')')
ev("window.requestAnimationFrame=()=>0;window.__mc=miniContent;miniContent=function*(){};SET.vol=0;window.TL=[];window.STEP=(n,dt=.05)=>{for(let i=0;i<n;i++){clock.getDelta=()=>dt;clock.elapsedTime+=dt;frame();}};0")
for f in['tools/headless/vclock.js','tools/headless/plock.js','tools/worlds/go.js']:ev(open(R+'/'+f).read())
if os.environ.get('CREATIVE'):ev('(async()=>{await modeGo(true)})().then?1:0');G.wait_for_timeout(2500)
ev('window.RANK='+os.environ.get('RANK','5'))
for f in sys.argv[4:]:say(str(ev(open(f).read())))
say(str(ev("profile.homeBoom=1;(profile.visited||(profile.visited={})).nhome=1;const g=GOTO('"+W+"',{fresh:1});ORB.hold=0;g+' credits '+state.credits+' dev '+DEV_BUILD+' creative '+CREATIVE")))

if W=='bolon':
    for i in range(400):
        if ev("BOL.done&&!BOL.warm?1:0"):break
        ev("(()=>{const r=renderer.render;renderer.render=()=>{};STEP(10,.05);renderer.render=r;})()")
    say('built after %d'%i)
say(str(ev(open(H+'/../'+W+'/person.js').read())));M=G.mouse;M.move(640,360);K=G.keyboard;pic=300;w0=time.time();seen={}
while True:
    r=json.loads(ev('MANGO(240)'))
    for e in r['e']:
        say(e);w=e.split()
        if os.environ.get('PICS') and w[1:2]==['starts'] and w[2] not in seen:seen[w[2]]=r['t']+float(os.environ['PICS'])   # PICS=5: a picture 5 seconds into each job, the first time
        if os.environ.get('PICS') and w[1:]==['a','film']:seen[f'film{len(seen)}']=r['t']+7
    for j,t9 in list(seen.items()):
        if t9 and r['t']>=t9:seen[j]=0;ev('STEP(1,.02)');G.screenshot(path=OUT.replace('.txt','')+f'-job-{j}.jpg',type='jpeg',quality=70)
    for a in r['o']:
        k=a[0]
        if k=='kd':K.down(a[1])
        elif k=='ku':K.up(a[1])
        elif k=='tap':K.down(a[1]);ev('MANGO(2)') if 0 else None;K.up(a[1])
        elif k in('left','right'):M.down(button=k);M.up(button=k)
        elif k=='bd':M.down()
        elif k=='bu':M.up()
        elif k=='wheel':M.wheel(0,a[1])
        elif k=='css':
            b=G.query_selector(a[1]);b and b.scroll_into_view_if_needed(timeout=3000);q=b and b.bounding_box()
            if not q:say('NO BUTTON '+a[1]);continue
            x,y=q['x']+q['width']/2,q['y']+q['height']/2;hit=G.evaluate('([s,x,y])=>{const e=document.querySelector(s),h=document.elementFromPoint(x,y);return e===h||e.contains(h)}',[a[1],x,y])
            if not hit:say('COVERED '+a[1])
            M.click(x,y);M.move(640,360)
        elif k=='pic':ev('STEP(1,.02)');G.screenshot(path=OUT.replace('.txt','')+f'-stuck{int(r["t"])}.jpg',type='jpeg',quality=70)
        elif k=='stop':say('STOP '+a[1]);r['t']=1e9
    if r['t']>=pic or r['t']>=MIN*60:
        ev('STEP(2,.02)');G.screenshot(path=OUT.replace('.txt','')+f'-{int(min(r["t"],99999)//60)}.jpg',type='jpeg',quality=70);pic+=300
        say(f'--- {r["t"]/60:.0f} min, {time.time()-w0:.0f}s real · '+(ev('MANSUM()') if W!='pip' else ev("JSON.stringify({rank:PW.rank('pip'),pts:PIP.S().k.p,cr:state.credits,fr:PIP.S().fr,inc:MAN.inc,idle:MAN.idle|0,n:MAN.n,hour:+pipHour().toFixed(1),got:PIP.S().k.b.got.map(c=>c.t)})")))
    if r['t']>=MIN*60:break
say('END');B.close();P.stop()
