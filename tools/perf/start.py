"""How long the start of the game takes, and where. python3 tools/perf/start.py [repo folder] [--prof out.json] [--runs 3] [--save dump.json]  (a saved game: what tools/items/serve.py's /dump wrote)
Makes a copy with a clock between the source files, loads it in a fresh browser and prints: page → code there → top level run → models read → first frame, the dearest files at the top level, long tasks,
the JS heap after a forced collection. With --prof also the dearest functions (self time) of the whole start, by source file. Nothing is changed in the repo."""
import glob,json,os,re,subprocess,sys,threading,functools,shutil
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
A=sys.argv[1:];opt=lambda n,d=None:A[A.index(n)+1] if n in A else d
REPO=os.path.abspath(A[0]) if A and not A[0].startswith('--') else os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT='/tmp/perf_'+os.path.basename(REPO);RUNS=int(opt('--runs','3'));PROF=opt('--prof')
subprocess.run(['python3','build.py'],cwd=REPO,check=True,stdout=subprocess.DEVNULL)
env={**os.environ,'DEV':'0'};subprocess.run(['python3','tools/test_build.py','.',OUT],cwd=REPO,check=True,env=env,stdout=subprocess.DEVNULL)
s=open(OUT+'/game.js',encoding='utf-8').read();F=sorted(glob.glob(REPO+'/src/js/*.js'));at=0;out=[];starts=[]
g=open(REPO+'/game.js',encoding='utf-8').read();d=0
for i,f in enumerate(F):   # the test copy differs from game.js only near its end and in one word
    head=open(f,encoding='utf-8').read()[:120];k=s.find(head,at)
    if k<0:print('not found',f);continue
    out.append(s[at:k]);
    if i:out.append(f'\n;__TF({json.dumps(os.path.basename(f))});\n')
    at=k
rest=s[at:];a="$('boot').remove();frame();";a=a if a in rest else 'frame();window.__booted';rest=rest.replace("$('boot').remove();",";__TF('end');$('boot').remove();",1);out.append(rest)
js=''.join(out);open(OUT+'/game.js','w',encoding='utf-8').write(js)
line=[(js[:m.start()].count('\n')+1,m.group(1)) for m in re.finditer(r'__TF\("([^"]+)"\)',js)]
def filed(n):
    r='00'
    for l,f in line:
        if l<=n:r=f
        else:break
    return r
class Q(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=OUT));threading.Thread(target=srv.serve_forever,daemon=True).start()
INIT="""performance.setResourceTimingBufferSize(5000);window.__M=[];window.__TF=n=>__M.push([n,performance.now()]);window.__LT=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())__LT.push([Math.round(e.startTime),Math.round(e.duration)]);}).observe({type:'longtask',buffered:true});}catch(e){}
{const r=window.requestAnimationFrame;let n=0;window.requestAnimationFrame=f=>{if(f.name!=='frame')return r(f);if(n++<3){return r(t=>{const a=performance.now();f(t);__M.push(['frame '+n,a,performance.now()-a]);});}return 0;};}"""
res=[]
with sync_playwright() as P:
    for run in range(RUNS):
        ex=next((x for x in('/opt/pw-browsers/chromium','/usr/bin/google-chrome') if os.path.exists(x)),None)
        B=P.chromium.launch(executable_path=ex,args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--js-flags=--expose-gc']);p=B.new_page(viewport={'width':640,'height':360});err=[]
        p.on('pageerror',lambda e:err.append(str(e)[:300]));p.add_init_script(INIT);p.add_init_script("localStorage.setItem('neon-orbit-save-v3-settings',JSON.stringify({gfx:'low'}))")
        if opt('--save'):p.add_init_script('for(const[k,v]of Object.entries('+json.dumps(json.load(open(opt('--save'))))+'))if(!localStorage.getItem(k))localStorage.setItem(k,v)')
        c=p.context.new_cdp_session(p)
        if PROF and run==RUNS-1:c.send('Profiler.enable');c.send('Profiler.setSamplingInterval',{'interval':500});c.send('Profiler.start')
        p.goto(f'http://127.0.0.1:{srv.server_port}/index.html',timeout=180000,wait_until='domcontentloaded')
        p.wait_for_function('window.__t&&!window.modelsPending&&__M.some(m=>/^frame/.test(m[0]))',timeout=90000,polling=200);p.wait_for_timeout(500)
        if PROF and run==RUNS-1:prof=c.send('Profiler.stop')['profile']
        M=p.evaluate('__M');R=p.evaluate("performance.getEntriesByType('resource').filter(e=>/game\\.js/.test(e.name)).map(e=>[e.startTime,e.responseEnd])[0]");LT=p.evaluate('__LT')
        heap=p.evaluate("()=>{gc();gc();return performance.memory.usedJSHeapSize/1048576}")
        inf=p.evaluate("(()=>{try{return __t.evalT('JSON.stringify([renderer.info.memory.geometries,renderer.info.memory.textures,renderer.info.programs.length])')}catch(e){return ''+e}})()")
        T=[m for m in M if not m[0].startswith('frame')];fr=[m for m in M if m[0].startswith('frame')]
        res.append(dict(code=(R or [0,0])[1],first=T[0][1],end=T[-1][1],frame=fr[0][1]+fr[0][2],f1=fr[0][2],heap=heap,inf=inf,per={T[i][0]:T[i+1][1]-T[i][1] for i in range(len(T)-1)},lt=[x for x in LT if x[1]>100],err=err));B.close()
med=lambda f:sorted(f(r) for r in res)[len(res)//2]
print(REPO,'code %.1f MB'%(len(js)/1e6),'| code here %d ms | its first file done %d | top level done %d | first frame drawn %d (that frame %d) | heap %.0f MB | geo,tex,prog %s'%(med(lambda r:r['code']),med(lambda r:r['first']),med(lambda r:r['end']),med(lambda r:r['frame']),med(lambda r:r['f1']),med(lambda r:r['heap']),res[-1]['inf']))
per={k:med(lambda r:r['per'].get(k,0)) for k in res[0]['per']};print('top level %d ms:'%sum(per.values()),', '.join('%s %d'%(k[:-3],v) for k,v in sorted(per.items(),key=lambda x:-x[1])[:28]))
print('long tasks (from, ms):',res[-1]['lt'][:14]);print('errors',res[-1]['err'][:4])
if PROF:
    N={n['id']:n for n in prof['nodes']};dt=prof['timeDeltas'];S={}
    for i,sid in enumerate(prof['samples']):
        n=N[sid]['callFrame'];k=(n['functionName'] or '(anon)',filed(n['lineNumber']+1) if 'game.js' in n['url'] else (n['url'].split('/')[-1] or 'native'),n['lineNumber']+1);S[k]=S.get(k,0)+dt[i]/1000
    json.dump(prof,open(PROF,'w'));print('self ms:');[print('  %6.0f %s'%(v,' '.join(map(str,k)))) for k,v in sorted(S.items(),key=lambda x:-x[1])[:45]]
