#!/usr/bin/env python3
"""The online copy (dist-artifact) in a real browser: does it start, and does it hand out every model, picture and sound exactly as it lies in the repo?
   python3 build.py --artifact && python3 tools/lead/artcheck.py [picture.png]        prints the errors, the time to the title and any file that differs"""
import subprocess,tempfile,functools,hashlib,http.server,json,re,sys,threading,time,os
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
CHROME='/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=here+'/dist-artifact'));threading.Thread(target=srv.serve_forever,daemon=True).start()
want=json.loads(re.search(r'const LIST=(\{.*?\}),BOOT',open(here+'/index.html',encoding='utf-8').read()).group(1))
list_=json.loads(re.search(r'const LIST=(\{.*?\}),BOOT',open(here+'/dist-artifact/index.html',encoding='utf-8').read()).group(1));repo=want
want={k:hashlib.sha256(open(os.path.join(here,v[0]),'rb').read()).hexdigest() for k,v in want.items()}
# models packed by tools/packmodel.mjs come back as the same model written plainly: packed anew here (it compares every number with the original), and that is what the browser must hand out
packed=[k for k in want if list_[k][2:]==[3]]
if packed:
    tmp=tempfile.mkdtemp();subprocess.run(['node',here+'/tools/packmodel.mjs',tmp,*[os.path.join(here,repo[k][0]) for k in packed]],check=True)
    for k in packed:want[k]=json.load(open(tmp+'/'+hashlib.sha1(open(os.path.join(here,repo[k][0]),'rb').read()).hexdigest()+'.json'))['sha']
    print(len(packed),'packed models')
with sync_playwright() as P:
    b=P.chromium.launch(executable_path=CHROME,args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':640,'height':360});err=[];bad=[]
    pg.on('pageerror',lambda e:err.append(str(e)[:300]));pg.on('console',lambda m:m.type=='error' and 'favicon' not in str(m.location.get('url')) and err.append(m.text[:300]+' '+str(m.location.get('url'))));pg.on('response',lambda r:r.status>=400 and bad.append(r.url))
    pg.add_init_script("{const f=requestAnimationFrame;window.requestAnimationFrame=g=>setTimeout(()=>f(g),400);}")
    t=time.time();pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html');pg.wait_for_function("!document.getElementById('boot')",timeout=240000);print('started after %.0f s'%(time.time()-t))
    pg.wait_for_function("!document.getElementById('title').hidden",timeout=240000);print('title after %.0f s'%(time.time()-t))
    if sys.argv[1:]:time.sleep(8);pg.screenshot(path=sys.argv[1],timeout=120000)
    b.close()
    # the files by themselves: the loader on an empty page
    b=P.chromium.launch(executable_path=CHROME);pg=b.new_page();page=open(here+'/dist-artifact/index.html',encoding='utf-8').read();i=(page.index('function unmodel(') if 'function unmodel(' in page else page.index('window.ASSET='));pg.goto(f'http://127.0.0.1:{srv.server_port}/nothing-here')
    pg.add_script_tag(content=page[i:page.index('})();',page.index('fail(e){',i))+5])
    got=pg.evaluate("""async K=>{const o={};for(const k of K){try{const h=await crypto.subtle.digest('SHA-256',await ASSET.load(k));ASSET.free(k);o[k]=[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('');}catch(e){o[k]=e.message;}}return o;}""",list(want))
    b.close()
diff=[k+' '+got[k][:80] for k in want if got[k]!=want[k]]
print(len(want),'files compared, different:',len(diff),diff[:10]);print('not found:',sorted(set(bad))[:10]);print('errors:',err[:10]);sys.exit(bool(diff or err or bad))
