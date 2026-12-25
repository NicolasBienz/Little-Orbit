"""Plays the War Zone like a person, from a fresh save, with real mouse buttons and keys:  play.py WEBPORT minutes out.txt [setup.js ...]
   (WEBPORT: a copy of the game, best the players' one: DEV=0 python3 tools/test_build.py . /tmp/t3). person.js is the mind; pictures every 5 minutes next to out.txt."""
import sys,json,os,time
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));R=H+'/../../..';WEB,MIN,OUT=sys.argv[1],float(sys.argv[2]),sys.argv[3];ERR=[]
P=sync_playwright().start();B=P.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--single-process']);G=B.new_page(viewport={'width':1280,'height':720})
F=open(OUT,'w');say=lambda s:(F.write(s+'\n'),F.flush())
G.on('pageerror',lambda e:say('ERROR '+str(e)[:300]));G.on('console',lambda m:m.type=='error' and '404' not in m.text and say('ERROR '+m.text[:300]))
G.add_init_script("localStorage.setItem('neon-orbit-save-v3-settings',JSON.stringify({gfx:'low'}));window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),400)")
G.goto(f'http://localhost:{WEB}/index.html',timeout=180000,wait_until='domcontentloaded');G.wait_for_function('window.__t&&!window.modelsPending',timeout=170000)
ev=lambda s:G.evaluate('__t.evalT('+json.dumps(s)+')')
ev("window.requestAnimationFrame=()=>0;window.__mc=miniContent;miniContent=function*(){};SET.vol=0;window.TL=[];window.STEP=(n,dt=.05)=>{for(let i=0;i<n;i++){clock.getDelta=()=>dt;clock.elapsedTime+=dt;frame();}};0")
for f in['tools/headless/vclock.js','tools/headless/plock.js','tools/worlds/go.js']:ev(open(R+'/'+f).read())
for f in sys.argv[4:]:say(str(ev(open(f).read())))
ev("{const s0=PW.spot;PW.spot=(w,o)=>{(window.SPS||(window.SPS={}))[o.id]=o;return s0(w,o);};}0")
say(str(ev("profile.homeBoom=1;(profile.visited||(profile.visited={})).nhome=1;const g=GOTO('sparta',{fresh:1});g+' credits '+state.credits+' dev '+DEV_BUILD+' creative '+CREATIVE")))
say(str(ev(open(H+'/person.js').read())));M=G.mouse;M.move(640,360);K=G.keyboard;pic=300;w0=time.time()
while True:
    r=json.loads(ev('MANGO(240)'))
    for e in r['e']:say(e)
    for a in r['o']:
        k=a[0]
        if k=='kd':K.down(a[1])
        elif k=='ku':K.up(a[1])
        elif k=='tap':K.down(a[1]);ev('MANGO(2)') if 0 else None;K.up(a[1])
        elif k in('left','right'):M.down(button=k);M.up(button=k)
        elif k=='bd':M.down()
        elif k=='bu':M.up()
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
        say(f'--- {r["t"]/60:.0f} min, {time.time()-w0:.0f}s real · '+ev("JSON.stringify({rank:PW.rank('sparta'),pts:PW.S('sparta').k.p,cr:state.credits,front:wzF().t,hp:profile.hp|0,downs:MAN.downs,walk:MAN.walkT|0,fight:MAN.fightT|0,talk:MAN.talkT|0,inc:MAN.inc.slice(-10),own:wzS().own,needs:['food','wash','rest','cozy'].map(k=>profile.needs[k]|0),at:WF.P.map((P,i)=>[i,P.d?wzDist(P.d,fp.p)|0:999]).sort((a,b)=>a[1]-b[1])[0]})"))
    if r['t']>=MIN*60:break
say('END');B.close();P.stop()
