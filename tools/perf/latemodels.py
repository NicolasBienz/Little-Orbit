"""Models that come late (02-models.js): every kind of thing is asked for its shape, picture and footprint while no model but the start's can be fetched; then the line is back, and all of it must be the same as in a game that had every model from the beginning.
   DEV=0 LATE=1 python3 tools/test_build.py . LATEFOLDER; DEV=0 python3 tools/test_build.py . ALLFOLDER; python3 tools/perf/latemodels.py LATEFOLDER ALLFOLDER"""
import functools,json,re,sys,threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
class Q(SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
def serve(d):
    s=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=d));threading.Thread(target=s.serve_forever,daemon=True).start();return s.server_port
START=re.compile(r'/models/(little|toon|userhands|fist|glove_|rocket_|roadrunner|ck_|ctree|logs|asteroid)')
ASK="""(()=>{window.__L=[];window.__sig=g=>{let n=0,t=0;g.updateMatrixWorld(true);g.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.attributes.position){n++;const q=o.geometry;t+=(q.index?q.index.count:q.attributes.position.count);}});const b=new THREE.Box3().setFromObject(g);return[n,t,...(b.isEmpty()?[]:[...b.min.toArray(),...b.max.toArray()].map(v=>+v.toFixed(1)))].join();};
 for(const it of ITEMS){const n=modelMiss.n;let g=null,e='';try{g=it.make({type:it.id});}catch(x){e=String(x);}if(window.__all?__all.includes(it.id):modelMiss.n!==n||e)__L.push([it.id,g,e,(()=>{try{return it.icon.length;}catch(x){return String(x);}})(),(()=>{try{return JSON.stringify(footBox({type:it.id}));}catch(x){return String(x);}})()]);}
 return JSON.stringify([__L.map(l=>l[0]),__L.filter(l=>l[2]).map(l=>[l[0],l[2]]),__L.filter(l=>l[1]).length,window.modelsPending]);})()"""
TELL="""(()=>JSON.stringify(Object.fromEntries(__L.map(([id,g])=>{const it=ITEM_BY[id],r={type:id};let q=[];try{q.push(g?__sig(g):'none',__sig(it.make(r)),Object.values(footBox(r)).map(v=>+v.toFixed(2)).join(),glbLite(r,6).pos.length,/#pic=/.test(it.icon)?'dot':Math.round(it.icon.length/400));}catch(e){q.push(String(e));}return[id,q];}))))()"""
with sync_playwright() as P:
    out=[];ids=None
    for d,late in((sys.argv[1],1),(sys.argv[2],0)):
        b=P.chromium.launch(executable_path='/opt/pw-browsers/chromium',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);p=b.new_page(viewport={'width':640,'height':360});err=[];go=[not late];p.on('pageerror',lambda e:err.append(str(e)[:300]))
        p.route(re.compile(r'/models/[^/]*\.glb'),lambda r:r.continue_() if go[0] or START.search(r.request.url) else r.abort())
        p.goto(f'http://127.0.0.1:{serve(d)}/index.html',wait_until='commit');p.wait_for_function("window.__t&&!document.getElementById('title').hidden",timeout=200000);E=lambda s:p.evaluate('s=>__t.evalT(s)',s)
        if ids:p.evaluate('x=>{window.__all=x}',ids)
        else:p.wait_for_timeout(1000)
        r=json.loads(E(ASK))
        if late:ids=r[0];print(len(ids),'kinds of things without their model:',' '.join(ids));print('threw:',r[1],'· pending',r[3])
        go[0]=True;p.wait_for_function('!window.modelsPending',timeout=100000);p.wait_for_timeout(9000);out.append(json.loads(E(TELL)));print('page errors',err);b.close()
    bad=0
    for k in ids:
        if out[0].get(k)!=out[1].get(k):bad+=1;print('DIFFERENT',k,'\n  late',out[0].get(k),'\n  all ',out[1].get(k))
    print('different:',bad)
