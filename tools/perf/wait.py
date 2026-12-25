"""What a player waits for with the ONLINE copy on a slow line: bytes and files until the title shows and until Play has brought him onto his planet.
   python3 build.py --artifact && DEV=0 python3 tools/test_build.py dist-artifact FOLDER && python3 tools/perf/wait.py FOLDER [--mbit 20,5,0] [--save dump.json] [--warm] [--runs 1]
   (a saved game: what tools/items/serve.py's /dump wrote; 0 = no brake; --warm: a second visit with what the browser kept). Drawing is left out (no graphics card here), so times are network + JavaScript."""
import functools,json,sys,threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
A=sys.argv[1:];opt=lambda n,d=None:A[A.index(n)+1] if n in A else d
class Q(SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=A[0]));threading.Thread(target=srv.serve_forever,daemon=True).start()
INIT="""performance.setResourceTimingBufferSize(5000);window.__M={};window.__LT=[];new PerformanceObserver(l=>{for(const e of l.getEntries())__LT.push([Math.round(e.startTime),Math.round(e.duration)]);}).observe({type:'longtask',buffered:true});
{const m=n=>{if(!(n in __M))__M[n]=Math.round(performance.now());};window.__m=m;for(const C of[WebGLRenderingContext,WebGL2RenderingContext])for(const k of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])if(C.prototype[k])C.prototype[k]=function(){};
let V;Object.defineProperty(window,'ASSET',{configurable:true,get:()=>V,set(v){V=v;for(const n of['start','code']){const f=v[n];v[n]=(...a)=>{m(n+' begins');const p=f.apply(v,a);p.then(()=>m(n+' done'));return p;};}}});
const id=setInterval(()=>{const t=document.getElementById('title');if(document.getElementById('boot'))m('loading text');if(t&&!t.hidden&&!document.getElementById('boot')){m('title');clearInterval(id);}},20);}"""
def net(c,mb):c.send('Network.enable');c.send('Network.emulateNetworkConditions',{'offline':False,'latency':40 if mb else 0,'downloadThroughput':mb*125000 if mb else -1,'uploadThroughput':-1})
SUM="""t=>{let b=0,n=0;const k={};for(const e of[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')])if(e.responseEnd&&e.responseEnd<=t){const s=e.transferSize||0;b+=s;n+=s>0;const q=/packs\\/code/.test(e.name)?'code':/packs/.test(e.name)?'packs':(e.name.match(/\\/(images|sounds|fonts|vendor|models)\\//)||[,'page'])[1];k[q]=(k[q]||0)+s;}for(const q in k)k[q]=+(k[q]/1048576).toFixed(2);return{MiB:+(b/1048576).toFixed(2),files:n,...k};}"""
with sync_playwright() as P:
    for mb in[float(x) for x in opt('--mbit','20,5,0').split(',')]:
        for r in range(int(opt('--runs','1'))):
            B=P.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);X=B.new_context(viewport={'width':1280,'height':720});X.add_init_script(INIT);X.add_init_script("if(!localStorage.getItem('neon-orbit-save-v3-settings'))localStorage.setItem('neon-orbit-save-v3-settings',JSON.stringify({gfx:'medium'}))")
            if opt('--save'):X.add_init_script('for(const[k,v]of Object.entries('+json.dumps(json.load(open(opt('--save'))))+'))if(!localStorage.getItem(k))localStorage.setItem(k,v)')
            for visit in range(2 if '--warm' in A else 1):
                p=X.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)[:200]));net(X.new_cdp_session(p),mb if visit==0 or '--warm' in A else 0)
                p.goto(f'http://127.0.0.1:{srv.server_port}/index.html',timeout=400000,wait_until='commit');p.wait_for_function("window.__M&&__M.title",timeout=400000,polling=100)
                if visit==0 and '--warm' in A:p.wait_for_timeout(int(60000 if mb else 8000))   # the rest comes in the background
                M=p.evaluate('__M');out=dict(M);out['by the title']=p.evaluate(SUM,M['title'])
                if opt('--save'):
                    p.evaluate("""()=>{const E=__t.evalT;window.__play=performance.now();E('playFromTitle()');const i=setInterval(()=>{if(E('!!(fp&&!intro)')){__m('on the planet');clearInterval(i);}},50);}""")
                    try:p.wait_for_function('__M["on the planet"]',timeout=120000,polling=100);out['Play to planet']=round(p.evaluate('__M["on the planet"]-__play'))
                    except Exception:out['Play to planet']='not in 120 s: '+str(p.evaluate("__t.evalT('JSON.stringify([!!fp,!!intro,intro&&intro.menu,intro&&intro.first])')"))
                    out['by the planet']=p.evaluate(SUM,p.evaluate('performance.now()'))
                out['long tasks']=[x for x in p.evaluate('__LT') if x[1]>150][:12];print(('%g Mbit/s'%mb if mb else 'no brake'),['cold','warm'][visit],json.dumps(out),err[:3],flush=True);p.close()
            B.close()
