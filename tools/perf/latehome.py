"""Play pressed at once with the line dead from the title on, back after 25 s (online test copy as players get it):
   python3 tools/perf/latehome.py FOLDER OUT.jpg tiPlay|tiCre [dump.json]
The landing must wait and say so; when he stands on his planet nothing may be missing (models asked for and not there: 0), and nothing may arrive in the first seconds after."""
import functools,json,sys,threading,time
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
class Q(SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def handle(s):
        try:super().handle()
        except OSError:pass
D,O,BTN=sys.argv[1:4];srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=D));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);x=b.new_context(viewport={'width':640,'height':360});x.add_init_script("if(!localStorage.getItem('neon-orbit-save-v3-settings'))localStorage.setItem('neon-orbit-save-v3-settings',JSON.stringify({gfx:'low'}))")
    if len(sys.argv)>4:x.add_init_script('for(const[k,v]of Object.entries('+json.dumps(json.load(open(sys.argv[4])))+'))if(!localStorage.getItem(k))localStorage.setItem(k,v)')
    p=x.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)[:300]));c=x.new_cdp_session(p);c.send('Network.enable');net=lambda off:c.send('Network.emulateNetworkConditions',{'offline':off,'latency':40,'downloadThroughput':625000,'uploadThroughput':625000});net(False)
    t0=time.time();T=lambda s:print(f'{time.time()-t0:.0f}s {s}',flush=True);E=lambda s:p.evaluate('s=>__t.evalT(s)',s)
    p.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='commit');p.wait_for_function("window.__t&&!document.getElementById('title').hidden",timeout=200000);net(True);T('title, line dead')
    E("(()=>{renderer.render=()=>{};$('%s').click();return 1})()"%BTN);t1=time.time();back=0;seen='';shot=0
    while time.time()-t1<200:
        s=json.loads(E("JSON.stringify({i:!!intro,op:!!(intro&&(intro.op||intro.cock)),p:window.modelsPending||0,q:TRD.q.length,note:$('saveNote')&&!$('saveNote').hidden?$('saveNote').textContent:'',c:CREATIVE})"));k=f"{'flying in' if s['i'] else 'ON THE PLANET'}{' (film)' if s['op'] else ''}{' creative' if s['c'] else ''} · waiting for {s['p']} · {s['note']}"
        if k!=seen:seen=k;T(k)
        if s['op'] and s['i'] and time.time()-t1>12 and not shot:shot=1;E("(()=>{$('introSkip').click();return 1})()");T('skip')
        if not back and time.time()-t1>25:back=1;net(False);T('line back')
        if not s['i']:break
        p.wait_for_timeout(300)
    m=E("String(modelMiss.n)");p.wait_for_timeout(4000);T('models asked for in the 4 s after: %d'%(int(E("String(modelMiss.n)"))-int(m)))
    print(E("JSON.stringify({items:Object.keys(state.items).length,drawn:objs.items.size,empty:[...objs.items].filter(([k,o])=>{let n=0;o.traverse(q=>{if(q.isMesh)n++});return!n}).map(([k])=>state.items[k]&&state.items[k].type)})"),err)
    b.close()
