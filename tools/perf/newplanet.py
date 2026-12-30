"""newplanet.py: a player flies to a planet he has never been to, in real time, behind a slow graphics driver (slowcard.js): every stop from the launch until 30 s after the door opens, and what it was.
   DEV=0 LATE=1 python3 tools/test_build.py . /tmp/x ; (cd /tmp/x && python3 -m http.server 8792 &)
   python3 tools/perf/newplanet.py http://localhost:8792 --keep home.json nhome                       from Provisional Home (with its explosion) to New Home; keeps that save: he lives there, no other planet seen
   python3 tools/perf/newplanet.py http://localhost:8792 --save home.json --out OUT store maze ...    from New Home to each of them, a fresh browser each time (OUT/<planet>.json, .prof.json)
   --app 25: saves as in the Windows app (each waits 25 ms for the disk)
   --tour: one after the other in the same browser · --again: twice there and back (second visit) · --ms 150 --par 3: a shader takes 150 ms, three at a time · --min 50: stops from 50 ms on · --prof: with the browser's own profile (what the script did in a stop) · --alloc: who makes the most rubbish (MB, by function)
   newplanet.py --show OUT/store.json [min ms]  prints the table again (with the .prof.json beside it: the calls)"""
import json,os,sys,time
H=os.path.dirname(os.path.abspath(__file__));A=sys.argv[1:]
def opt(n,d=None,flag=False):
    if n not in A:return False if flag else d
    i=A.index(n);A.pop(i);return True if flag else A.pop(i)

def cpu(trace,d):
    """what the page's own thread really worked in each frame (its clock stands still while other programs have the processor), without the waiting that slowcard.js plays: F[i]['cpu']; F[i]['T'] = that and the waiting = how long the frame would have lasted on a computer with nothing else to do"""
    E=json.loads(trace)['traceEvents'];m=next(e for e in E if e['name']=='npmark');pt=(m['pid'],m['tid']);off=m['ts']/1000-m['args']['data']['startTime']
    A=sorted((e['ts']/1000-off,e['tts']/1000) for e in E if e['name']=='FireAnimationFrame' and (e['pid'],e['tid'])==pt and 'tts' in e)
    sw=sorted((e['ts']/1000-off,e['tts']/1000,e['name']) for e in E if e['name'] in('sw0','sw1') and (e['pid'],e['tid'])==pt);W=[];o=None
    for t,c,n in sw:
        if n=='sw0':o=(t,c)
        elif o:W.append((o[0],c-o[1]));o=None
    d['gc']=[(e['ts']/1000-off,e.get('tdur',e['dur'])/1000,e['name']) for e in E if e['name'] in('MinorGC','MajorGC') and (e['pid'],e['tid'])==pt and e.get('dur',0)>8000]
    import bisect
    T=[a for a,_ in A];F=d['F'];cl=[]
    for f in F:
        i=bisect.bisect_right(T,f['t']+.5)-1;cl.append(A[i][1] if i>=0 and f['t']-T[i]<25 else None)
    for i,f in enumerate(F):
        if i+1>=len(F) or cl[i] is None or cl[i+1] is None:f['cpu']=f['gap']-f['stall']-f['sms'];
        else:f['cpu']=cl[i+1]-cl[i]-sum(c for t,c in W if f['t']<=t<f['t']+f['gap'])
        f['T']=max(0,f['cpu'])+f['stall']+(f['sms'] if APP else 0)

def show(d,mn=50,prof=None,deep=1,top=40):
    """the table of stops: when, where, how long, why"""
    F=d['F'];t0=d['t0'];t1=d.get('t1') or F[-1]['t'];F=[f for f in F if t0<=f['t']<=t1]
    if F and 'T' in F[0]:
        for f in F:f['wall']=f['gap'];f['gap']=f['T']
    big=[f for f in F if f['gap']>=mn];W=d['W'];L=d['L'];TX=d['TX']
    ph=lambda p:p.split(' ')[0]
    order=[];S={}
    for f in F:
        k=ph(f['ph'])
        if k not in S:S[k]=dict(n=0,s=0,big=0,b100=0,mx=0,stall=0,links=0,over=0);order.append(k)
        s=S[k];s['n']+=1;s['s']+=f['gap'];s['mx']=max(s['mx'],f['gap']);s['stall']+=f['stall'];s['links']+=f['links'];s['big']+=f['gap']>=mn;s['b100']+=f['gap']>=100;s['over']+=max(0,f['gap']-mn)
    print(f"{d['name']}: {len(F)} frames in {(t1-t0)/1000:.0f} s · stops of {mn} ms and more: {len(big)} ({sum(f['gap']>=100 for f in big)} of 100 and more), the longest {max(f['gap'] for f in F):.0f} ms, together {sum(f['gap'] for f in big):.0f} ms, waiting for shaders {sum(f['stall'] for f in F):.0f} ms in {len([w for w in W if t0<=w['t']<=t1])} waits")
    if d.get('gc'):print(f"   rubbish collected: {len([g for g in d['gc'] if t0<=g[0]<=t1])} times over 8 ms, the longest {max(g[1] for g in d['gc']):.0f} ms")
    for k in order:s=S[k];print(f"   {k:12} {s['s']/1000:5.1f} s {s['n']:5} frames, the longest {s['mx']:6.0f} ms, {s['b100']:3} over 100, {s['big']:3} over {mn}; waited {s['stall']:6.0f} ms, shaders begun {s['links']}")
    sv=[x for x in d.get('SV',[]) if t0<=x['t']<=t1]
    if sv:
        K={}
        for x in sv:k=K.setdefault(x['k'],[0,0,0]);k[0]+=1;k[1]+=x['l'];k[2]+=x['ms']
        print(f"   saves: {len(sv)}, {sum(x['l'] for x in sv)/1e6:.2f} MB, {sum(x['ms'] for x in sv):.0f} ms: "+', '.join(f"{k.replace('neon-orbit-','')} {n}x {l/1e3:.0f} kB" for k,(n,l,m) in sorted(K.items(),key=lambda z:-z[1][0])[:8]))
    PF=None
    if prof and os.path.exists(prof):PF=Prof(json.load(open(prof)),d.get('mark'))
    for f in sorted(big,key=lambda f:f['t'])[:top*3] if deep else []:
        a,b=f['t'],f['t']+f.get('wall',f['gap']);w=[x for x in W if a<=x['t']<b];l=[x for x in L if a<=x['t']<b];tx=[x for x in TX if a<=x['t']<b]
        print(f"  {(a-t0)/1000:6.2f}s {f['ph']:14} {f['gap']:5.0f} ms (by the clock {f.get('wall',0):.0f}, frame {f['run']:.0f}) waits {f['stall']:.0f} | pictures {f['tn']} {f['tb']/1e6:.1f} MB {f['tms']:.0f} ms, shapes {f['bn']} {f['bb']/1e6:.1f} MB {f['bms']:.0f} ms, saves {f.get('sn',0)} {f['sb']/1e3:.0f} kB {f['sms']:.0f} ms, begun {f['links']}, draws {f['draws']}")
        for x in w[:12]:print(f"        waited {x['ms']:.0f} ms ({x['why']}, asked for {x['asked']} ms before) {x['ctx']}: {x['name']} · {x['o']}\n             {x['by'][:330]}")
        if len(w)>12:print(f"        ... and {len(w)-12} more waits")
        for x in tx[:6]:
            if x['ms']>4:print(f"        picture {x['w']}x{x['h']}x{x['d']} {x['ms']:.0f} ms {x['ctx']} {x['by'][:160]}")
        if PF and f['gap']-f['stall']>=min(40,mn):PF.tree(a,b,'        ')

def alloc(P,sec,top=45):
    """the functions that made the most rubbish: MB of their own, and of all they called"""
    own={};all_={}
    def go(n,path):
        c=n['callFrame'];k=(c['functionName'] or '(anon)')+':%d'%(c['lineNumber']+1);z=sum(x['size'] for x in [{'size':n['selfSize']}]);own[k]=own.get(k,0)+z;t=z;st=k in path
        for q in n.get('children',[]):t+=go(q,path|{k})
        if not st:all_[k]=all_.get(k,0)+t
        return t
    sys.setrecursionlimit(9000);T=go(P['head'],frozenset());print(f'   made: {T/1e6:.0f} MB in {sec:.0f} s')
    for k,v in sorted(own.items(),key=lambda e:-e[1])[:top]:print(f'     {v/1e6:7.1f} MB  {k}')
    print('   with what they called');
    for k,v in sorted(all_.items(),key=lambda e:-e[1])[:top*2]:print(f'     {v/1e6:7.1f} MB  {k}')

class Prof:
    """the browser's profile, cut by time"""
    def __init__(s,P,mark):
        s.N={n['id']:n for n in P['nodes']};s.up={c:n['id'] for n in P['nodes'] for c in n.get('children',[])};t=P['startTime'];s.T=[]
        for a,d in zip(P['samples'],P['timeDeltas']):t+=d;s.T.append((t/1000,a))
        s.c={};m0=next((a for a,x in s.T if 'slowCardMark' in s.names(x)),None);s.off=(m0 or 0)-(mark or 0)
    def names(s,i):
        if i in s.c:return s.c[i]
        o=[];k=i
        while k in s.N:
            c=s.N[k]['callFrame'];o.append((c['functionName'] or '(anon)')+(':%d'%(c['lineNumber']+1) if not c['functionName'] else ''));k=s.up.get(k)
        s.c[i]=o[::-1];return s.c[i]
    def tree(s,a,b,ind,least=8,share=.10,depth=14):
        import bisect
        A=bisect.bisect_left(s.T,(a+s.off,0));B=bisect.bisect_right(s.T,(b+s.off,1e18));x=s.T[A:B];tree={};idle=0
        for k,(q,i) in enumerate(x):
            d=(x[k+1][0] if k+1<len(x) else b+s.off)-q;n=s.names(i)[1:]
            if n and n[0] in('(idle)','(program)'):idle+=d;continue
            if n and n[-1]=='slowCardWait':continue
            c=tree
            for y in n:
                e=c.setdefault(y,[0,{}]);e[0]+=d;c=e[1]
        mn=max(least,(b-a)*share)
        def pr(c,lv,path):
            L=[(n,e) for n,e in sorted(c.items(),key=lambda z:-z[1][0]) if e[0]>=mn]
            if len(L)==1 and L[0][1][0]>=mn and lv<depth:n,e=L[0];return pr(e[1],lv,path+[(n,e[0])])
            if path:print(ind+'  '*lv+'< '.join(p for p,_ in path[-10:])+' %.0f'%path[-1][1])
            for n,e in L:pr(e[1],lv+1,[(n,e[0])])
        pr(tree,0,[])
        if idle>mn:print(ind+f'(the browser itself or nothing: {idle:.0f})')

if '--show' in A:
    A.remove('--show')
    for f in [a for a in A if a.endswith('.json')]:show(json.load(open(f)),float(next((a for a in A if a.replace('.','').isdigit()),50)),f.replace('.json','.prof.json'))
    sys.exit()

from playwright.sync_api import sync_playwright
SAVE,KEEP,OUT=opt('--save'),opt('--keep'),opt('--out','/tmp/np');MS,PAR,MIN=float(opt('--ms',150)),int(opt('--par',3)),float(opt('--min',50));W,HH=[int(x) for x in opt('--size','960x540').split('x')]
GFX,DRAW,TOUR,AGAIN,PROF,WAITS,AFTER=opt('--gfx','high'),opt('--draw',None,True),opt('--tour',None,True),opt('--again',None,True),opt('--prof',None,True),float(opt('--warm',8)),float(opt('--after',30));DISK=opt('--disk');ALLOC=opt('--alloc',None,True);SHOTS=opt('--shots');APP=float(opt('--app',0))
URL=A.pop(0).rstrip('/');os.makedirs(OUT,exist_ok=True)
CHROME=next(x for x in('/opt/pw-browsers/chromium','/usr/bin/google-chrome') if os.path.exists(x))
PLOCK="(()=>{let L=null;const ev=()=>setTimeout(()=>document.dispatchEvent(new Event('pointerlockchange')),0);Object.defineProperty(Document.prototype,'pointerLockElement',{get:()=>L,configurable:true});Element.prototype.requestPointerLock=function(){L=this;ev();return Promise.resolve();};Document.prototype.exitPointerLock=function(){if(L){L=null;ev();}};})()"
class Game:
    def __init__(s,P):
        s.b=P.chromium.launch(executable_path=CHROME,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']);s.p=s.b.new_page(viewport={'width':W,'height':HH});s.err=[];p=s.p
        p.on('pageerror',lambda e:s.err.append('PAGE '+str(e)[:300]));p.on('console',lambda m:m.type=='error' and '404' not in m.text and s.err.append(m.text[:300]))
        p.add_init_script('window.SLOWCARD='+json.dumps(dict(ms=MS,par=PAR,draw=1 if DRAW else 0,save=APP,disk=json.load(open(DISK)) if DISK else []))+';'+open(H+'/slowcard.js').read());p.add_init_script(PLOCK)
        d=json.load(open(SAVE)) if SAVE else {};d['neon-orbit-save-v3-settings']=json.dumps({**json.loads(d.get('neon-orbit-save-v3-settings','{}')),'gfx':GFX})
        p.add_init_script('(()=>{const d='+json.dumps(d)+';if(window.orbitSaves)return slowCardSaves(d);if(!sessionStorage.getItem("rst")){for(const k in d)localStorage.setItem(k,d[k]);sessionStorage.setItem("rst",1);}})()')
        t=time.time();p.goto(URL+'/index.html',timeout=180000,wait_until='domcontentloaded');p.wait_for_function("window.__t&&!document.getElementById('title').hidden",timeout=170000,polling=300);s.E(open(H+'/newplanet.js').read())
        while not s.E('NP.title()') and time.time()-t<150:time.sleep(.4)
        s.say(f'title after {time.time()-t:.0f} s',s.E('NP.info()'))
        s.say(s.E('NP.play()'));time.sleep(1);s.say(s.E('NP.able()'));p.mouse.move(W//2,HH//2)
    def say(s,*a):print('   ',*a,flush=True)
    def E(s,js):return s.p.evaluate('s=>__t.evalT(s)',js)
    def now(s):return json.loads(s.E('NP.now()'))
    def fly(s,w,name=None):
        """one flight to w and 30 s there"""
        name=name or w;p=s.p;p.evaluate("()=>{document.querySelector('#c').requestPointerLock()}")
        time.sleep(WAITS);s.say('in the rocket',s.E('NP.inside()'));time.sleep(3)
        c=None
        s.b.start_tracing(page=p,categories=['blink.user_timing','devtools.timeline'])
        p.evaluate("()=>{performance.mark('npmark')}")
        if PROF:c=p.context.new_cdp_session(p);c.send('Profiler.enable');c.send('Profiler.setSamplingInterval',{'interval':500});c.send('Profiler.start')
        h=None
        if ALLOC:h=p.context.new_cdp_session(p);h.send('HeapProfiler.enable');h.send('HeapProfiler.startSampling',{'samplingInterval':65536,'includeObjectsCollectedByMajorGC':True,'includeObjectsCollectedByMinorGC':True})
        mark=p.evaluate('slowCardMark()');time.sleep(.3);p.evaluate('()=>{const S=__SC;for(const k in S)if(Array.isArray(S[k]))S[k].length=0;}');t0=p.evaluate('performance.now()')
        s.say(s.E(f'NP.go({json.dumps(w)})'));st=time.time();walked=0;land=door=None;out=0;look=0;shot=0
        while time.time()-st<(1200 if DRAW else 240):
            time.sleep(.25);q=s.now()
            if q.get('boom'):p.evaluate("()=>{dispatchEvent(new KeyboardEvent('keydown',{code:'Use',bubbles:true,cancelable:true}))}")   # the explosion is over: he flies on
            if q['cine'] or q['fly'] or q['w']!=w:continue
            if land is None:land=q['t'];s.say(f"landed after {(land-t0)/1000:.1f} s, {q}")
            if q['held']:continue
            if door is None:door=q['t'];s.say(f"the door opens after {(door-t0)/1000:.1f} s, {q}")
            e=(q['t']-door)/1000
            if e>AFTER:break
            if q['in']:
                if e>out:s.E('NP.out()');out=e+2.5
                continue
            if q['dive'] or q['cin']:continue
            # he looks once round, then walks, turning a little
            look+=1
            if look<14:s.E('NP.look(180,0)')
            elif not walked:p.keyboard.down('w');walked=1
            elif look%6==0:s.E('NP.look(150,0)')
            if SHOTS and shot<3 and look in(3,16,40):p.screenshot(path=f'{SHOTS}/{name}{shot}.jpg',type='jpeg',quality=80);shot+=1
        if walked:p.keyboard.up('w')
        t1=p.evaluate('performance.now()');d=p.evaluate('(()=>{const S=__SC;return{F:S.F,L:S.L,W:S.W,TX:S.TX,LT:S.LT,RB:S.RB,SV:S.SV}})()');d.update(name=name,t0=t0,t1=t1,land=land,door=door,mark=mark,err=s.err[:],q=q,info=s.E('NP.info()'))
        if PROF:json.dump(c.send('Profiler.stop')['profile'],open(f'{OUT}/{name}.prof.json','w'));c.detach()
        if h:alloc(h.send('HeapProfiler.stopSampling')['profile'],(t1-t0)/1000);h.detach()
        try:cpu(s.b.stop_tracing(),d)
        except Exception as e:s.say('no trace',str(e)[:200])
        json.dump(d,open(f'{OUT}/{name}.json','w'));show(d,MIN,f'{OUT}/{name}.prof.json',deep=0);s.say('errors',s.err[:4],d['info'],'end',q);return d
    def keep(s,f):open(f,'w').write(s.E('NP.keep()'))
    def close(s):
        json.dump(s.p.evaluate('__SC.store()'),open(f'{OUT}/disk.json','w'));s.b.close()
with sync_playwright() as P:
    G=None
    for w in [x for a in A for x in a.split(',')]:
        print('==',w,flush=True);G=G or Game(P)
        try:
            G.fly(w)
            if KEEP:G.keep(KEEP)
            if AGAIN:G.fly('nhome','back from '+w);G.fly(w,w+' again')
        except Exception as e:print('FAILED',w,str(e)[:500])
        if not TOUR:G.close();G=None
    if G:G.close()
