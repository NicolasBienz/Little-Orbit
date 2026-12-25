"""The start on a line that breaks: every big file is cut off halfway the first time. The bar must never go back, the game must start.
   python3 tools/perf/cut.py FOLDER [dead]      (dead: one file never arrives: the loading screen must say so)"""
import functools,os,sys,threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
seen={};dead='dead' in sys.argv
class Q(SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_GET(s):
        f=s.translate_path(s.path)
        if os.path.isfile(f) and ('/packs/' in f or '/models/' in f) and os.path.getsize(f)>200000:
            n=seen[f]=seen.get(f,0)+1
            if n==1 or dead and f==min(seen):
                b=open(f,'rb').read();s.send_response(200);s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b[:len(b)//2]);s.close_connection=True;return
        super().do_GET()
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=sys.argv[1]));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);p=b.new_page(viewport={'width':960,'height':540});err=[];p.on('pageerror',lambda e:err.append(str(e)[:300]))
    p.add_init_script("window.__v=[];new MutationObserver(()=>{const e=document.querySelector('#boot .lb');if(e)__v.push(+e.style.getPropertyValue('--p')||0);}).observe(document,{subtree:true,attributes:true,attributeFilter:['style']})")
    p.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='commit')
    p.wait_for_function("window.ASSET&&ASSET.failed||document.getElementById('title')&&!document.getElementById('title').hidden",timeout=200000)
    v=p.evaluate('__v');print('cut off:',len(seen),'files · bar:',v[:1],'..',v[-1:],'steps',len(v),'· went back:',any(y<x for x,y in zip(v,v[1:])),'·',p.evaluate("document.getElementById('boot')?.textContent||'the title is up'"),err);p.screenshot(path='/tmp/cut.jpg',type='jpeg');b.close()
