"""busy.py PORT [top] place ... : ms a frame of the game's own code, draws and the dearest functions at the busy places (busy.js lists them), in the test browser on PORT (tools/items/serve.py).
Each place on a fresh page. top N: with the browser's profile, the N dearest parts of a frame (with all they call) and the N functions that take the most themselves. Two versions: two test copies on two ports, one after the other; 'work' counts only what the page's own thread did, so a busy machine doesn't spoil it."""
import json,os,sys,urllib.request
H=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));A=sys.argv[1:];P=A.pop(0);TOP=0;OLD=0
if A[0]=='old':A.pop(0);OLD=1   # an older version: nothing is asked that it doesn't know
if A[0]=='top':A.pop(0);TOP=int(A.pop(0))
def post(k,b):
    return urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}/{k}',data=b.encode(),method='POST'),timeout=280).read().decode()
def kids(p):
    L=[p]
    for d in os.listdir('/proc'):
        if d.isdigit():
            try:
                if int(open(f'/proc/{d}/stat').read().rsplit(')',1)[1].split()[1])==p:L+=kids(int(d))
            except OSError:pass
    return L
def cpu():   # seconds the page's own thread has really worked: other programs on the machine don't count
    q=int(os.popen("pgrep -of 'serve[a-z_0-9]*.py [0-9]+ %s'"%P).read())
    for p in kids(q):
        for t in os.listdir(f'/proc/{p}/task') if os.path.exists(f'/proc/{p}/task') else []:
            if open(f'/proc/{p}/task/{t}/comm').read().startswith('Chrome_InProcRe'):return int(open(f'/proc/{p}/task/{t}/schedstat').read().split()[0])/1e9
    return 0
def cost(n=300,k=5,f='m'):
    L=[];r=''
    for i in range(k):a=cpu();r=ev('BUSY.%s(%d)'%(f,n));L.append((cpu()-a)*1000/n)
    return 'work %.2f ms a frame (%s) | %s'%(min(L),' '.join('%.2f'%x for x in L),r)
ev=lambda s:post('eval',s)
rd=lambda f:open(os.path.join(H,f)).read()
def prof(top):
    post('prof','__t.evalT("BUSY.m(300)")');q=json.load(open('/tmp/prof.json'));N={n['id']:n for n in q['nodes']};up={c:n['id'] for n in q['nodes'] for c in n.get('children',[])}
    own={};inc={};tot=0;name=lambda i:N[i]['callFrame']['functionName'] or '(anon:%d)'%N[i]['callFrame']['lineNumber'];memo={}
    def way(i):
        if i not in memo:memo[i]=(way(up[i]) if i in up else [])+[name(i)]
        return memo[i]
    for s,d in zip(q['samples'],q['timeDeltas']):
        w=way(s);
        if 'frame' not in w:continue
        d/=1000;tot+=d;k='%s:%d'%(name(s),N[s]['callFrame']['lineNumber']);own[k]=own.get(k,0)+d
        for n in set(w[w.index('frame')+1:]):inc[n]=inc.get(n,0)+d
    f=lambda o:', '.join('%s %.2f'%(k,v/300) for k,v in sorted(o.items(),key=lambda e:-e[1])[:top])
    return 'profile %.2f ms a frame\n   with all below: %s\n   themselves: %s'%(tot/300,f(inc),f(own))
for p in A:
    post('reload','640,360')
    fs=['tools/worlds/go.js']
    if p in('home','rest','biz'):fs+=['tools/items/lot.js','tools/items/sun.js']
    fs+=['tools/items/bench.js','tools/perf/home.js']
    if p=='biz':fs+=['tools/biz/biz.js','tools/biz/balance.js','tools/biz/town.js']
    for f in fs:ev(rd(f))
    if p=='rest':ev('window.HOUSE=()=>eval('+json.dumps(rd('tools/restaurant/lot/house.js'))+')');ev('HOUSE()')
    if p=='rest':   # the shapes of its things first: they are only made while frames run
        for _ in range(40):
            if ev("NODRAW(20,.02);String(Object.keys(state.items).filter(k=>state.items[k].lot==='tst'&&(!objs.items.get(k)||objs.items.get(k).userData.wait)).length)").strip().strip('"')=='0':break
        ev(rd('tools/restaurant/lot/start.js'))
    ev(rd('tools/perf/busy.js'));print('==',p,ev("BUSY.go('%s')"%p)[:300]);print('   standing:',cost());print('   walking: ',cost(k=3,f='w'));print('  ',ev('BUSY.d()'))
    if TOP:print('  ',prof(TOP));print('   goes through everything:\n'+ev('BUSY.scan(120)'))
    e=[l for l in post('errs','').split('\n') if '404' not in l and l!='none'];print('   errors',e[:4]) if e else 0
    sys.stdout.flush()
