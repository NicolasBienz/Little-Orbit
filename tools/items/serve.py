"""A test browser that stays open: POST /eval (body = JS for __t.evalT) → result; /reload (a new browser); /again (the same one, the page loaded again); /shot → jpeg. One thread (playwright sync)."""
import json,os,sys,time
from http.server import BaseHTTPRequestHandler,HTTPServer
from playwright.sync_api import sync_playwright
P=sync_playwright().start();B=None;PG=None;ERR=[]
RST=[os.environ.get('SAVE') or None]   # SAVE=/tmp/d6.json: starts with that save at once, in the big window (no second load by /restore)
CHROME=next((x for x in('/opt/pw-browsers/chromium','/usr/bin/google-chrome') if os.path.exists(x)),None)
WEB,PORT=[int(x) for x in(sys.argv[1:]+['8765','8770'][len(sys.argv)-1:])]   # serve.py [the game's port] [this one's]
def boot(w=640,h=360,cap='low'):
    global B,PG
    if B:
        try:B.close()
        except Exception:pass
    B=P.chromium.launch(executable_path=CHROME,args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--single-process']+(['--remote-debugging-port='+os.environ['DBG']] if os.environ.get('DBG') else []),ignore_default_args=['--hide-scrollbars'] if os.environ.get('BARS') else None)   # BARS=1: scroll bars as in a real window · DBG=9333: a port for a debugger, to see where a page hangs
    PG=B.new_page(viewport={'width':w,'height':h});ERR.clear()
    PG.on('pageerror',lambda e:ERR.append('PAGE '+str(e)[:400]));PG.on('console',lambda m:m.type=='error' and 'icon ' not in m.text[:6] and ERR.append(m.text[:600]))
    PG.add_init_script("localStorage.setItem('neon-orbit-save-v3-settings',JSON.stringify({gfx:'%s'}))"%cap)
    if RST[0]:
        d=open(RST[0]).read()
        if d.startswith('{"__init"'):   # {"__init": "js to run before the page's own", ...}: tools/saves/cloud.py
            q=json.loads(d);PG.add_init_script(q.pop('__init'));d=json.dumps(q)
        PG.add_init_script('(()=>{try{const d=JSON.parse('+json.dumps(d)+');if(!sessionStorage.getItem("rst")){for(const k in d)localStorage.setItem(k,d[k]);sessionStorage.setItem("rst",1);}}catch(e){}})()')
    # while it loads, draw only a few frames a second: loading is much faster
    PG.add_init_script("(()=>{window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),400);window.cancelAnimationFrame=clearTimeout;})()")
    # a stand-in for pointer lock: the real one swallows every mouse event in a headless browser, also after it has ended
    PG.add_init_script("(()=>{let L=null;const ev=()=>setTimeout(()=>document.dispatchEvent(new Event('pointerlockchange')),0);Object.defineProperty(Document.prototype,'pointerLockElement',{get:()=>L,configurable:true});Element.prototype.requestPointerLock=function(){L=this;ev();return Promise.resolve();};Document.prototype.exitPointerLock=function(){if(L){L=null;ev();}};})()")
    return load()
def load(again=False):
    ERR.clear();t=time.time()
    if again:PG.reload(timeout=180000,wait_until='domcontentloaded')   # the page itself is loaded again: what it saved stays, and it gets to say goodbye (pagehide)
    else:PG.goto('http://localhost:%d/index.html'%WEB,timeout=180000,wait_until='domcontentloaded')
    try:
        PG.wait_for_function('window.ASSET&&ASSET.failed||window.__t&&!window.modelsPending',timeout=290000)
        if PG.evaluate('!!ASSET.failed'):raise Exception('failed')
    except Exception as e:return 'NOT READY '+str(ERR[-4:])
    PG.evaluate("__t.evalT("+json.dumps("window.requestAnimationFrame=()=>0;window.__mc=miniContent;miniContent=function*(){};SET.vol=0;window.TL=[];{const t0=toast;toast=function(...a){TL.push(a[0]);t0(...a);};}window.STEP=(n,dt=.05)=>{for(let i=0;i<n;i++){clock.getDelta=()=>dt;clock.elapsedTime+=dt;frame();}};0")+")")
    return 'ready %.0fs'%(time.time()-t)
# /do and /hand are not the same: /do takes ["click",x,y,"right"], ["down","right"]; /hand takes ["right",x,y]. A name that /do does not know is passed over without a word.
# /shot takes what was last drawn: after NODRAW do STEP(2,.05) first, or the picture is an old one (black, or the planet before).
# /hand: a list of what a player's hands do, as real events, with frames in between:
# ["move",x,y] ["click",x,y] ["right",x,y] ["down",x,y,"middle"] ["up",x,y,"middle"] (the button: left when left out) ["drag",x,y,x2,y2] ["wheel",dy] ["key","Control+z"] ["keydown","w"] ["keyup","w"] ["press","css selector"] ["step",n] ["belt",n] ["type","text"]
def hand(L):
    M=PG.mouse;S=lambda n=2:PG.evaluate('__t.evalT("for(let i=0;i<%d;i++){STEP(1,.05);if(!fp){beltLast=performance.now()-50;beltLoop();}styTick();}")'%n);out=[]
    def mv(x,y):M.move(x,y);S(2)
    for q in L:
        k,a=q[0],q[1:]
        if k=='move':mv(*a)
        elif k in('click','right'):mv(*a);b='right' if k=='right' else 'left';M.down(button=b);S(1);M.up(button=b);S(2)
        elif k=='down':mv(*a[:2]);M.down(button=a[2] if len(a)>2 else 'left');S(1)
        elif k=='up':mv(*a[:2]);M.up(button=a[2] if len(a)>2 else 'left');S(2)
        elif k=='drag':
            mv(a[0],a[1]);M.down();S(1)
            for i in range(1,7):mv(a[0]+(a[2]-a[0])*i/6,a[1]+(a[3]-a[1])*i/6)
            M.up();S(2)
        elif k=='wheel':M.wheel(0,a[0]);S(2)
        elif k=='key':PG.keyboard.press(a[0]);S(2)
        elif k=='keydown':PG.keyboard.down(a[0]);S(1)
        elif k=='keyup':PG.keyboard.up(a[0]);S(1)
        elif k=='type':PG.keyboard.type(a[0])
        elif k=='step':S(a[0])
        elif k=='belt':PG.evaluate('__t.evalT("for(let i=0;i<%d;i++){beltLast=performance.now()-50;beltLoop();}")'%a[0])   # only the build menu moves on: quick
        elif k=='press':
            e=PG.query_selector(a[0]);
            if not e:out.append('none: '+a[0]);continue
            e.scroll_into_view_if_needed(timeout=3000);b=e.bounding_box();x,y=b['x']+b['width']/2,b['y']+b['height']/2
            hit=PG.evaluate('([s,x,y])=>{const e=document.querySelector(s),h=document.elementFromPoint(x,y);return !h?"off the screen":e===h||e.contains(h)||h.contains(e)?"":"covered by "+(h.id||h.className||h.tagName)}',[a[0],x,y])
            if hit:out.append(a[0]+' '+hit)
            mv(x,y);M.down();M.up();S(2)
    return '\n'.join(out) or 'ok'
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
            elif self.path=='/again':r=load(True)
            elif self.path=='/shot':r=PG.screenshot(type='jpeg',quality=84);ct='image/jpeg'
            elif self.path=='/errs':r='\n'.join(ERR[-12:]) or 'none'
            elif self.path=='/prof':   # runs the JS and writes the browser's own profile of it to /tmp/prof.json (tools/perf/long.py reads it)
                c=PG.context.new_cdp_session(PG);c.send('Profiler.enable');c.send('Profiler.setSamplingInterval',{'interval':1000});c.send('Profiler.start');r=str(PG.evaluate(body));json.dump(c.send('Profiler.stop')['profile'],open('/tmp/prof.json','w'));c.detach()
            elif self.path=='/heap':   # rubbish collected first → MB of the JS heap, MB of arrays outside it (shapes, pictures' data), event listeners, page nodes
                c=PG.context.new_cdp_session(PG)
                for i in range(3):c.send('HeapProfiler.collectGarbage')
                c.send('Performance.enable');h=c.send('Runtime.getHeapUsage');m={x['name']:x['value'] for x in c.send('Performance.getMetrics')['metrics']};c.detach()
                r=json.dumps(dict(heap=round(h['usedSize']/1048576,1),arrays=round(h.get('backingStorageSize',0)/1048576,1),listeners=m.get('JSEventListeners'),nodes=m.get('Nodes')))
            elif self.path=='/size':
                w,h=[int(x) for x in body.split(',')];PG.set_viewport_size({'width':w,'height':h});r='ok'
            elif self.path=='/hand':r=hand(json.loads(body))
            elif self.path=='/do':   # real mouse and keys: [["move",x,y,steps],["down","right"],["up"],["click",x,y],["wheel",dy],["key","r"],["hold","KeyW"],["let","KeyW"],["js","..."]] → what the js steps answered, a line each
                r=[]
                for q in json.loads(body):
                    c,a=q[0],q[1:];M,K=PG.mouse,PG.keyboard
                    if c=='move':M.move(a[0],a[1],steps=a[2] if len(a)>2 else 1)
                    elif c=='down':M.down(button=a[0] if a else 'left')
                    elif c=='up':M.up(button=a[0] if a else 'left')
                    elif c=='click':M.move(a[0],a[1]);PG.evaluate('__t.evalT("STEP(1)")');M.click(a[0],a[1],button=a[2] if len(a)>2 else 'left')
                    elif c=='wheel':M.wheel(0,a[0])
                    elif c=='key':K.press(a[0])
                    elif c=='hold':K.down(a[0])
                    elif c=='let':K.up(a[0])
                    elif c=='js':r.append(str(PG.evaluate('__t.evalT('+json.dumps(a[0])+')')));continue
                    PG.evaluate('__t.evalT("STEP(1)")')
                r='\n'.join(r) or 'ok'
            elif self.path=='/page':r=str(PG.evaluate(body))
            else:r=str(PG.evaluate("__t.evalT("+json.dumps(body)+")"))
        except Exception as e:r='EXC '+str(e)[:900]
        if isinstance(r,str):r=r.encode()
        self.send_response(200);self.send_header('Content-Type',ct);self.send_header('Content-Length',str(len(r)));self.end_headers();self.wfile.write(r)
print(boot(960,540) if RST[0] else boot(),flush=True)
HTTPServer(('127.0.0.1',PORT),H).serve_forever()
