# python3 tools/perf/play.py FOLDER MBIT OUT [n shots] [secs between]: the online copy as a new player at a braked line: loading, title, Play, pictures all the way
import sys,threading,functools,time
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
class Q(SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a):pass
F,MB,O=sys.argv[1],float(sys.argv[2]),sys.argv[3];N=int(sys.argv[4]) if len(sys.argv)>4 else 8;D=float(sys.argv[5]) if len(sys.argv)>5 else 6
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=F));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);x=b.new_context(viewport={'width':960,'height':540});x.add_init_script("if(!localStorage.getItem('neon-orbit-save-v3-settings'))localStorage.setItem('neon-orbit-save-v3-settings',JSON.stringify({gfx:'low'}))");p=x.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)[:300]))
    c=x.new_cdp_session(p);c.send('Network.enable');c.send('Network.emulateNetworkConditions',{'offline':False,'latency':40,'downloadThroughput':MB*125000,'uploadThroughput':-1})
    t=time.time();i=0
    def shot(n):p.screenshot(path=f'{O}{n}.jpg',type='jpeg',quality=70,timeout=90000);print(n,round(time.time()-t,1),flush=True)
    p.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='commit');p.wait_for_timeout(800);shot('load0');p.wait_for_timeout(9000);shot('load1')
    p.wait_for_function("window.__t&&!document.getElementById('title').hidden",timeout=300000);shot('title')
    p.click('#title button',timeout=60000)
    for i in range(N):p.wait_for_timeout(int(D*1000));shot('p%d'%i)
    print(p.evaluate("performance.getEntriesByType('resource').length"),err);b.close()
