"""Straight from the title to another planet on a slow line, as fast as the game lets you, with the online test copy (python3 tools/test_build.py dist-artifact FOLDER):
   python3 tools/perf/lateflight.py FOLDER maze[,store,...] [Mbit/s] [cut]        cut: the packs with the planet's own models fail for 45 s from the first time they're fetched
Says when each step happened, whether the planet's own models were there when you could walk, and every error."""
import functools,json,re,sys,threading,time
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
class Q(SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def handle(s):
        try:super().handle()
        except OSError:pass
D=sys.argv[1];MB=float(sys.argv[3]) if len(sys.argv)>3 else 5;CUT='cut' in sys.argv;CUTS=45
OWN={'maze':['monster','redboss'],'store':['iceberg','bergdeck','alien'],'nhome':['monkey']}
def packs(w):h=open(D+'/index.html',encoding='utf-8').read();return sorted({re.search(r'"model/%s":\["packs/(\d+)\.json'%n,h)[1] for n in OWN[w]})
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=D));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as P:
    for w in sys.argv[2].split(','):
        b=P.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--single-process']);p=b.new_page(viewport={'width':480,'height':270});err=[]
        p.on('pageerror',lambda e:err.append(str(e)[:300]));p.on('console',lambda m:err.append(m.type+': '+m.text[:160]+(' '+m.location.get('url','')[-60:] if '404' in m.text else '')) if m.type in('error','warning') and 'ShaderMaterial' not in m.text and 'UniformsUtils' not in m.text and 'GL Driver' not in m.text and 'GPU stall' not in m.text and 'READ-usage' not in m.text else None)
        c=p.context.new_cdp_session(p);c.send('Network.enable');net=lambda off=False:c.send('Network.emulateNetworkConditions',{'offline':off,'latency':40,'downloadThroughput':MB*125000,'uploadThroughput':MB*125000});net()
        first=[0]
        def gate(r):
            first[0]=first[0] or time.time()
            if time.time()-first[0]<CUTS:lost[0]+=1;r.abort()
            else:r.continue_()
        lost=[0]
        if CUT:p.route(re.compile('/packs/(%s)\\.json'%'|'.join(packs(w))),gate)
        t0=time.time();log=[];T=lambda s:log.append(f'{time.time()-t0:.0f}s {s}');E=lambda s:p.evaluate('s=>__t.evalT(s)',s)
        p.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='commit');p.wait_for_function("window.__t&&!document.getElementById('title').hidden",timeout=200000);T('title')
        E("(()=>{renderer.render=()=>{};profile.level=Math.max(profile.level||0,3);profile.homeBoom=1;(profile.visited=profile.visited||{}).nhome=1;homeFill();endIntro();$('title').hidden=true;document.body.classList.remove('title');return 1})()");p.wait_for_timeout(500)
        E("(()=>{enterRocketNow();return 1})()");p.wait_for_timeout(1500);r=E(f"(()=>{{RI.seat='pilot';return String(launchTo('{w}'))}})()");T('launch '+r)
        seen='';end=time.time()+150
        while time.time()<end:
            s=json.loads(E("JSON.stringify({w:here(),f:!!flight,l:LND.on?LND.ph:'',p:window.modelsPending||0,note:($('saveNote')||{}).hidden===false?$('saveNote').textContent:'',own:(MODEL_AT['%s']||[]).some(n=>MLATE[n]&&MLATE[n].on),late:(MODEL_AT[here()]||[]).filter(n=>MLATE[n])})"%w))
            k=f"{s['w']} {'flying' if s['f'] else ''} {s['l']} waiting for {s['p']} {s['note']}"
            if k!=seen:seen=k;T(k)
            if s['w']==w and not s['f'] and not s['l']:T('LANDED, models not there: '+str(s['late']));break
            p.wait_for_timeout(250)
        else:T('NEVER LANDED')
        p.wait_for_timeout(3000);print(w,'failed fetches',lost[0],'· ',' | '.join(log),'\n   errors',err[:8]);b.close()
