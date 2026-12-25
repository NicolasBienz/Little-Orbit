"""Pictures that come late: the pages that show them are opened while every such file fails, then the line is back: each one must turn into the real picture by itself ("left 0", no errors).
   DEV=0 python3 tools/test_build.py . FOLDER && python3 tools/perf/late.py FOLDER"""
import json,sys,threading,functools,re,time
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
class Q(SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=sys.argv[1]));threading.Thread(target=srv.serve_forever,daemon=True).start()
go=[0];n=[0]
def hold(r):
    n[0]+=1
    if go[0]:return r.continue_()
    r.abort()
with sync_playwright() as P:
    b=P.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);p=b.new_page(viewport={'width':1280,'height':720});err=[];W=[];p.on('console',lambda m:W.append(m.text[:150]));p.on('pageerror',lambda e:err.append(str(e)[:300]))
    p.route(re.compile(r'/images/(ps|pk|wi|dc|ds|ast)_'),hold)
    p.goto(f'http://127.0.0.1:{srv.server_port}/index.html',wait_until='commit');p.wait_for_function("window.__t&&!document.getElementById('title').hidden",timeout=200000)
    E=lambda s:p.evaluate('s=>__t.evalT(s)',s)
    print(E("""(()=>{const o=document.createElement('div');o.id='tst';document.body.append(o);const W=WALLS.filter(w=>w.wl);window.__w=W.length;o.innerHTML=PLAYSTYLES.map(x=>psBadge(x.id)).join('')+'<svg><image href="'+skIconUri('pk_swim')+'" width="9" height="9"/></svg>'+W.map(w=>'<i style="'+w.icon.replace(/"/g,"'")+'"></i>').join('')+ICON[Object.keys(ICON).find(k=>/pic=ds_/.test(ICON[k]))]+'<img src="'+RSP.pic('mora')+'">';window.__old=ICON[Object.keys(ICON).find(k=>/pic=ds_/.test(ICON[k]))];return (o.innerHTML.match(/#pic=/g)||[]).length+' dots, icons in ICON waiting '+Object.values(ICON).filter(x=>/#pic=/.test(x)).length;})()"""),n[0])
    go[0]=1;T=time.time();h=[]
    while time.time()-T<120:
        p.wait_for_timeout(2000);l=E("(document.getElementById('tst').innerHTML.match(/#pic=/g)||[]).length");h.append((round(time.time()-T),l,n[0]))
        if not l:break
    print(h)
    print(E("""(()=>{const o=document.getElementById('tst');const l=(o.innerHTML.match(/#pic=/g)||[]).length;o.innerHTML+=__old;return 'left '+l+' in ICON '+Object.values(ICON).filter(x=>/#pic=/.test(x)).length+' log '+/webp/.test(WALL_BY.log.icon);})()"""))
    p.wait_for_timeout(600);print(E("JSON.stringify([(document.getElementById('tst').innerHTML.match(/.{0,60}#pic=[^>]*/g)||[]).map(x=>x.slice(-60)),performance.getEntriesByType('resource').filter(r=>/images.(ps|pk|wi|dc|ds|ast)/.test(r.name)).length])"),[x for x in err],W[-4:]);b.close()
