"""A test browser that stays open: POST /eval (body = JS for __t.evalT) → result; /reload; /shot → jpeg. One thread (playwright sync)."""
import json,os,sys,time
from http.server import BaseHTTPRequestHandler,HTTPServer
from playwright.sync_api import sync_playwright
P=sync_playwright().start();B=None;PG=None;ERR=[]
RST=[None]
CHROME=next((x for x in('/opt/pw-browsers/chromium','/usr/bin/google-chrome') if os.path.exists(x)),None)
WEB,PORT=[int(x) for x in(sys.argv[1:]+['8765','8770'][len(sys.argv)-1:])]   # serve.py [the game's port] [this one's]
def boot(w=640,h=360,cap='low'):
    global B,PG
    if B:
        try:B.close()
        except Exception:pass
    B=P.chromium.launch(executable_path=CHROME,args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--single-process']);PG=B.new_page(viewport={'width':w,'height':h});ERR.clear()
    PG.on('pageerror',lambda e:ERR.append('PAGE '+str(e)[:400]));PG.on('console',lambda m:m.type=='error' and 'icon ' not in m.text[:6] and ERR.append(m.text[:600]))
    PG.add_init_script("localStorage.setItem('neon-orbit-save-v3-settings',JSON.stringify({gfx:'%s'}))"%cap)
    if RST[0]:
        d=open(RST[0]).read();PG.add_init_script('(()=>{try{const d=JSON.parse('+json.dumps(d)+');if(!sessionStorage.getItem("rst")){for(const k in d)localStorage.setItem(k,d[k]);sessionStorage.setItem("rst",1);}}catch(e){}})()')
    # while it loads, draw only a few frames a second: loading is much faster
    PG.add_init_script("(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),400);window.cancelAnimationFrame=clearTimeout;})()")
    t=time.time();PG.goto('http://localhost:%d/index.html'%WEB,timeout=180000,wait_until='domcontentloaded')
    try:
        PG.wait_for_function('window.ASSET&&ASSET.failed||window.__t&&!window.modelsPending',timeout=170000)
        if PG.evaluate('!!ASSET.failed'):raise Exception('failed')
    except Exception as e:return 'NOT READY '+str(ERR[-4:])
    PG.evaluate("__t.evalT("+json.dumps("window.requestAnimationFrame=()=>0;window.__mc=miniContent;miniContent=function*(){};SET.vol=0;window.TL=[];{const t0=toast;toast=function(s,g){TL.push(s);t0(s,g);};}window.STEP=(n,dt=.05)=>{for(let i=0;i<n;i++){clock.getDelta=()=>dt;clock.elapsedTime+=dt;frame();}};0")+")")
    return 'ready %.0fs'%(time.time()-t)
class H(BaseHTTPRequestHandler):
    def log_message(self,*a):pass
    def do_POST(self):
        body=self.rfile.read(int(self.headers.get('Content-Length',0) or 0)).decode();ct='text/plain'
        try:
            if self.path=='/restore':
                RST[0]=body or None;r=boot(960,540)
            elif self.path=='/dump':
                d=PG.evaluate('JSON.stringify(Object.fromEntries(Object.entries(localStorage)))');open(body,'w').write(d);r='saved %d'%len(d)
            elif self.path.startswith('/reload'):RST[0]=None;r=boot(*[int(x) for x in body.split(',')[:2]]) if body else boot()
            elif self.path=='/shot':r=PG.screenshot(type='jpeg',quality=84);ct='image/jpeg'
            elif self.path=='/errs':r='\n'.join(ERR[-12:]) or 'none'
            elif self.path=='/size':
                w,h=[int(x) for x in body.split(',')];PG.set_viewport_size({'width':w,'height':h});r='ok'
            elif self.path=='/page':r=str(PG.evaluate(body))
            else:r=str(PG.evaluate("__t.evalT("+json.dumps(body)+")"))
        except Exception as e:r='EXC '+str(e)[:900]
        if isinstance(r,str):r=r.encode()
        self.send_response(200);self.send_header('Content-Type',ct);self.send_header('Content-Length',str(len(r)));self.end_headers();self.wfile.write(r)
print(boot(),flush=True)
HTTPServer(('127.0.0.1',PORT),H).serve_forever()
