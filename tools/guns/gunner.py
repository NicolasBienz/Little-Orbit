"""A person plays with firearms, real mouse and keys:  gunner.py WEBPORT world minutes out.txt gun[,gun...]   (WEBPORT: a copy of the game; gunner.js is the mind). A picture per gun next to out.txt"""
import sys,json,os,time
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));R=H+'/../..';WEB,WORLD,MIN,OUT,GUNS=sys.argv[1],sys.argv[2],float(sys.argv[3]),sys.argv[4],sys.argv[5].split(',')
P=sync_playwright().start();B=P.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--single-process']);G=B.new_page(viewport={'width':960,'height':540})
F=open(OUT,'w');say=lambda s:(F.write(str(s)+'\n'),F.flush())
G.on('pageerror',lambda e:say('ERROR '+str(e)[:400]));G.on('console',lambda m:m.type=='error' and '404' not in m.text and say('ERROR '+m.text[:300]))
G.add_init_script("localStorage.setItem('neon-orbit-save-v3-settings',JSON.stringify({gfx:'low'}));window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),400)")
G.goto(f'http://localhost:{WEB}/index.html',timeout=180000,wait_until='domcontentloaded');G.wait_for_function('window.__t&&!window.modelsPending',timeout=170000)
ev=lambda s:G.evaluate('__t.evalT('+json.dumps(s)+')')
ev("window.requestAnimationFrame=()=>0;window.__mc=miniContent;miniContent=function*(){};SET.vol=0;window.TL=[];window.STEP=(n,dt=.05)=>{for(let i=0;i<n;i++){clock.getDelta=()=>dt;clock.elapsedTime+=dt;frame();}};0")
for f in['tools/headless/vclock.js','tools/headless/plock.js','tools/worlds/go.js','tools/guns/play.js']:ev(open(R+'/'+f).read())
say(ev(f"profile.homeBoom=1;(profile.visited||(profile.visited={{}})).nhome=1;const g=GOTO('{WORLD}',{{fresh:1}});g+' dev '+DEV_BUILD"));say(ev(open(H+'/gunner.js').read()))
M=G.mouse;M.move(480,270);K=G.keyboard
for g in GUNS:
    say(ev(f"GUNNER('{g}')"));w0=time.time();pic=0;held=set()
    while True:
        r=json.loads(ev('MANGO(240)'))
        for k,a in r['o']:
            if k=='kd':K.down(a)
            elif k=='ku':K.up(a)
            elif k=="tap":K.down(a);ev("STEP(1,.03)");K.up(a)
            elif k=='bd':M.down(button=a);held.add(a)
            elif k=='bu':M.up(button=a);held.discard(a)
        if not pic and r['t']>20 and held:pic=1;ev('STEP(1,.02)');G.screenshot(path=OUT.replace('.txt','')+f'-{g}.jpg',type='jpeg',quality=75)
        if r['t']>=MIN*60:break
    if os.environ.get('DBG'):say(ev('JSON.stringify([GMAN.tk&&GMAN.tk.slice(0,40),MZ.mons&&MZ.mons.filter(m=>m.dead).length])'))
    say(ev('GSUM()')+f' · {time.time()-w0:.0f} s real')
say('END');B.close();P.stop()
