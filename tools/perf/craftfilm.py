"""craftfilm.py: a player makes an axe, a pickaxe, ... and watches the film of it, behind a slow graphics driver (slowcard.js): every stop from the click on Craft until the thing is in his hand, and what it was.
   DEV=0 LATE=1 python3 tools/test_build.py . /tmp/x ; (cd /tmp/x && python3 -m http.server 8794 &)
   python3 tools/perf/craftfilm.py http://localhost:8794 axe pickaxe axe            by real keys and clicks: E, the picture of it, Craft; the film; E again, the thing in hand (a dish, f_pizza: at a kitchen put down beside him). One after the other in the same browser
   --ms 150 --par 3: a shader takes 150 ms, three at a time · --ctx 60: a new WebGL canvas takes 60 ms · --plain: this computer's own speed, really drawn, nothing made slower · --min 50: stops from 50 ms on
   --warm 8: seconds he walks about before the first E · --read 1: seconds between the menu and Craft · --via I: by the inventory · --prof: with the browser's own profile (what the script did in a stop) · --shots DIR: pictures of the film
   --keepdisk FILE: writes down which shaders the driver knows when he has stood there for a while, before the first E · --disk FILE: it knows those from the start (an earlier visit): the title takes a quarter of the time
   --save FILE: starts with that save (JSON of localStorage) · --view third: in third person · --look axe:viking: he wears that look · --card FILE: where slowcard.js is
   craftfilm.py --show OUT/axe1.json [min ms]  prints a run again
   All times are what a frame would take on a computer that does nothing else: what the page's own thread really worked (/proc), and the waits for the driver at their full length. By the clock ('by the clock' in the
   list) a frame is as long as the other programs here let it be"""
import json,os,sys,time,bisect,threading
H=os.path.dirname(os.path.abspath(__file__));A=sys.argv[1:]
def opt(n,d=None,flag=False):
    if n not in A:return False if flag else d
    i=A.index(n);A.pop(i);return True if flag else A.pop(i)

class Prof:
    """the browser's profile, cut by time"""
    def __init__(s,P,mark):
        s.N={n['id']:n for n in P['nodes']};s.up={c:n['id'] for n in P['nodes'] for c in n.get('children',[])};t=P['startTime'];s.T=[];s.c={}
        for a,d in zip(P['samples'],P['timeDeltas']):t+=d;s.T.append((t/1000,a))
        m0=next((a for a,x in s.T if 'slowCardMark' in s.names(x)),None);s.off=(m0 or 0)-(mark or 0)
    def names(s,i):
        if i in s.c:return s.c[i]
        o=[];k=i
        while k in s.N:
            c=s.N[k]['callFrame'];o.append((c['functionName'] or '(anon)')+(':%d'%(c['lineNumber']+1) if not c['functionName'] else ''));k=s.up.get(k)
        s.c[i]=o[::-1];return s.c[i]
    def tree(s,a,b,ind,least=6,share=.08,depth=16):
        x=s.T[bisect.bisect_left(s.T,(a+s.off,0)):bisect.bisect_right(s.T,(b+s.off,1e18))];tree={};idle=0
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
            if len(L)==1 and lv<depth:n,e=L[0];return pr(e[1],lv,path+[(n,e[0])])
            if path:print(ind+'  '*lv+'< '.join(p for p,_ in path[-10:])+' %.0f'%path[-1][1])
            for n,e in L:pr(e[1],lv+1,[(n,e[0])])
        pr(tree,0,[])
        if idle>mn:print(ind+f'(the browser itself or nothing: {idle:.0f})')

class Cpu(threading.Thread):
    """how long the page's own thread has been at work, asked every 2 ms: [(clock, ms at work)]"""
    def __init__(s,root):super().__init__(daemon=True);s.root=root;s.L=[];s.on=True
    def pick(s):
        def kids(p):
            o=[]
            for d in os.listdir('/proc'):
                if d.isdigit():
                    try:
                        if int(open(f'/proc/{d}/stat').read().rsplit(')',1)[1].split()[1])==p:o+=[int(d)]+kids(int(d))
                    except OSError:pass
            return o
        q=[k for k in kids(s.root) if b'--type=renderer' in open(f'/proc/{k}/cmdline','rb').read()];w=lambda k:int(open(f'/proc/{k}/task/{k}/schedstat').read().split()[0]);s.f=open(f'/proc/{max(q,key=w)}/task/{max(q,key=w)}/schedstat')
    def run(s):
        s.pick()
        while s.on:
            try:s.f.seek(0);s.L.append((time.monotonic()*1000,int(s.f.read().split()[0])/1e6))
            except (OSError,ValueError):return
            time.sleep(.002)
def honest(d,C,t0):
    """each frame's f['ms']: the page's own work and the full waits. C: Cpu.L, t0: the clock when the page's own clock was 0"""
    T=[t-t0 for t,_ in C];V=[v for _,v in C]
    def at(t):
        i=bisect.bisect_left(T,t)
        if i<=0 or i>=len(T):return V[0] if i<=0 else V[-1]
        return V[i-1]+(V[i]-V[i-1])*(t-T[i-1])/max(1e-6,T[i]-T[i-1])
    X=sorted([(w['t'],w['t']+w['ms'],w['ms']) for w in d['W']]+[(g['t'],g['t']+d.get('ctx',0),min(g['ms'],d.get('ctx',0))) for g in d['GL']])
    for f in d['F']:
        a,b=f['t'],f['t']+f['gap'];w=[x for x in X if a<=x[0]<b];f['own']=max(0,at(b)-at(a)-sum(at(x[1])-at(x[0]) for x in w));f['ms']=f['own']+sum(x[2] for x in w)

def part(d,a,b,mn):
    F=[f for f in d['F'] if a<=f['t']<b];W=[w for w in d['W'] if a<=w['t']<b];L=[l for l in d['L'] if a<=l['t']<b];GL=[g for g in d['GL'] if a<=g['t']<b];CV=[c for c in d['CV'] if a<=c['t']<b]
    return dict(frames=len(F),longest=round(max([f['ms'] for f in F] or [0])),clock=round(max([f['gap'] for f in F] or [0])),over=sum(f['ms']>=mn for f in F),over100=sum(f['ms']>=100 for f in F),waited=round(sum(f['stall'] for f in F)),links=len(L),hit=sum(l['hit'] for l in L),ctx=len(GL),pics=round(sum(f['tb'] for f in F)/1e6,1),pic_n=sum(f['tn'] for f in F),shapes=round(sum(f['bb'] for f in F)/1e6,2),saved=round(sum(f['sb'] for f in F)/1e3),save_ms=round(sum(f['sms'] for f in F)),cv=len(CV),cv_ms=round(sum(c['ms'] for c in CV)),run=round(sum(f['own'] for f in F)))

def show(d,mn=50,prof=None,deep=True):
    """what happened between the click and the thing in his hand"""
    for f in d['F']:f.setdefault('ms',f['gap']);f.setdefault('own',f['run']-f['stall'])
    c,e=d['click'],d['end'];film=[t for t in d['DR'] if c<=t<=e+100];P={'open':(d['open'],c),'click to film':(c,film[1] if len(film)>1 else e),'film':(film[1] if len(film)>1 else c,e),'after':(e,d['shut']),'in hand':(d['shut'],d['t1'])}
    print(f"== {d['name']}: the film's first picture {film[0]-c if film else -1:.0f} ms after the click, moving after {film[1]-c if len(film)>1 else -1:.0f} ms, {len(film)} pictures in {(e-c)/1000:.1f} s; end state {d['q'].get('have')} errors {d['err'][:3]}")
    print(f"   {'':14}{'frames':>7}{'longest':>8}{'>='+str(int(mn)):>6}{'>=100':>6}{'by clock':>9}{'waited':>8}{'shaders':>8}{'(known)':>8}{'canvases':>9}{'pictures':>11}{'shapes':>8}{'saved':>12}{'2D canvas':>11}{'own work':>9}")
    for k,(a,b) in P.items():
        q=part(d,a,b,mn);print(f"   {k:14}{q['frames']:7}{q['longest']:8}{q['over']:6}{q['over100']:6}{q['clock']:9}{q['waited']:8}{q['links']:8}{q['hit']:8}{q['ctx']:9}{q['pic_n']:4} {q['pics']:4}MB{q['shapes']:6}MB{q['saved']:6}kB {q['save_ms']:2}ms{q['cv']:5} {q['cv_ms']:3}ms{q['run']:7}ms")
    if not deep:return
    PF=Prof(json.load(open(prof)),d.get('mark')) if prof and os.path.exists(prof) else None
    for f in [f for f in d['F'] if f['ms']>=mn and f['t']>=d['open']-20]:
        a,b=f['t'],f['t']+f['gap'];w=[x for x in d['W'] if a<=x['t']<b];tx=[x for x in d['TX'] if a<=x['t']<b];gl=[x for x in d['GL'] if a<=x['t']<b];cv=[x for x in d['CV'] if a<=x['t']<b]
        print(f"  {(a-c)/1000:6.2f}s {f['ph']:10} {f['ms']:5.0f} ms = own work {f['own']:.0f} + waits {f['ms']-f['own']:.0f} (by the clock {f['gap']:.0f}) | pictures {f['tn']} {f['tb']/1e6:.1f} MB {f['tms']:.0f} ms, shapes {f['bn']} {f['bb']/1e6:.1f} MB {f['bms']:.0f} ms, saved {f['sb']/1e3:.0f} kB {f['sms']:.0f} ms, begun {f['links']}, draws {f['draws']}")
        for x in gl:print(f"        a new WebGL canvas ({x['id']}) {x['ms']:.0f} ms  {x['by'][:200]}")
        for x in w[:9]:print(f"        waited {x['ms']:.0f} ms ({x['why']}, asked for {x['asked']} ms before) {x['ctx']}: {x['name']} · {x['o']}\n             {x['by'][:300]}")
        if len(w)>9:print(f"        ... and {len(w)-9} more waits")
        for x in tx[:5]:
            if x['ms']>4:print(f"        picture {x['w']}x{x['h']} {x['ms']:.0f} ms {x['ctx']} {x['by'][:160]}")
        if cv:print(f"        2D canvas: {len(cv)} × {', '.join(sorted(set(x['n']+' '+str(x['w'])+'x'+str(x['h']) for x in cv)))} {sum(x['ms'] for x in cv):.0f} ms  {cv[0]['by'][:160]}")
        if PF and f['own']>=min(30,mn):PF.tree(a,b,'        ')

if '--show' in A:
    A.remove('--show')
    for f in [a for a in A if a.endswith('.json')]:show(json.load(open(f)),float(next((a for a in A if a.replace('.','').isdigit()),50)),f.replace('.json','.prof.json'))
    sys.exit()

from playwright.sync_api import sync_playwright
PLAIN=opt('--plain',None,True);MS,PAR,CTX,MIN=float(opt('--ms',150)),int(opt('--par',3)),float(opt('--ctx',60)),float(opt('--min',50));WARM,READ,VIA=float(opt('--warm',8)),float(opt('--read',1)),opt('--via','E');OUT,SAVE,SHOTS,CARD,GFX=opt('--out','/tmp/craftfilm'),opt('--save'),opt('--shots'),opt('--card',H+'/slowcard.js'),opt('--gfx','high')
PROF,LOOKS,PORT,QUICK=opt('--prof',None,True),opt('--look'),opt('--port'),opt('--quick',None,True);VIEW=opt('--view','first');W,HH=[int(x) for x in opt('--size','960x540').split('x')];DRAW=opt('--draw',None,True) or PLAIN or bool(SHOTS);TAIL=float(opt('--tail',2.5));DISK,KEEP=opt('--disk'),opt('--keepdisk')
URL=A.pop(0).rstrip('/');os.makedirs(OUT,exist_ok=True)
CHROME=next(x for x in('/opt/pw-browsers/chromium','/usr/bin/google-chrome') if os.path.exists(x))
PLOCK="(()=>{let L=null;const ev=()=>setTimeout(()=>document.dispatchEvent(new Event('pointerlockchange')),0);Object.defineProperty(Document.prototype,'pointerLockElement',{get:()=>L,configurable:true});Element.prototype.requestPointerLock=function(){L=this;ev();return Promise.resolve();};Document.prototype.exitPointerLock=function(){if(L){L=null;ev();}};})()"
with sync_playwright() as P:
    b=P.chromium.launch(executable_path=CHROME,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--enable-precise-memory-info','--disable-background-networking','--disable-component-update']+(['--remote-debugging-port='+PORT] if PORT else []));p=b.new_page(viewport={'width':W,'height':HH});err=[]
    p.on('pageerror',lambda e:err.append('PAGE '+str(e)[:300]));p.on('console',lambda m:m.type=='error' and '404' not in m.text and err.append(m.text[:300]))
    O=dict(ms=0,par=99,hit=0,layout=0,draw=1) if PLAIN else dict(ms=MS,par=PAR,draw=1 if DRAW else 0,disk=json.load(open(DISK)) if DISK else [])
    p.add_init_script('window.SLOWCARD='+json.dumps(O)+';window.CRAFTFILM='+json.dumps(dict(ctx=0 if PLAIN else CTX))+';'+open(CARD).read());p.add_init_script(open(H+'/craftfilm.js').read());p.add_init_script(PLOCK)
    d=json.load(open(SAVE)) if SAVE else {};d['neon-orbit-save-v3-settings']=json.dumps({**json.loads(d.get('neon-orbit-save-v3-settings','{}')),'gfx':GFX})
    p.add_init_script('(()=>{const d='+json.dumps(d)+';if(!sessionStorage.getItem("rst")){for(const k in d)localStorage.setItem(k,d[k]);sessionStorage.setItem("rst",1);}})()')
    E=lambda js:p.evaluate('s=>__t.evalT(s)',js);say=lambda *a:print('   ',*a,flush=True);js=json.dumps
    t=time.time();p.goto(URL+'/index.html',timeout=180000,wait_until='domcontentloaded');p.wait_for_function("window.__t&&!document.getElementById('title').hidden",timeout=170000,polling=300);E(open(H+'/craftfilm.js').read())
    while not E('CF.title()') and time.time()-t<150:time.sleep(.4)
    say(f'title after {time.time()-t:.0f} s');say(E('CF.play()'));say('view',E(f'CF.view({js(VIEW)})'));time.sleep(1);say('films:',E('CF.films()'));p.mouse.move(W//2,HH//2);p.evaluate("()=>{document.querySelector('#c').requestPointerLock()}")
    if LOOKS:
        for x in LOOKS.split(','):k,v=x.split(':');say('look',E(f'(()=>{{(profile.toolLook=profile.toolLook||{{}})[{js(k)}]={js(v)};profile.visited=Object.assign({{}},profile.visited,{{sparta:1,maze:1,store:1,mining:1,bolon:1,magic:1,atlantis:1,mecharis:1,noir:1}});return tkLook({js(k)});}})()'))
    # he walks a little, stands, looks round
    st=time.time();p.keyboard.down('w');time.sleep(min(2,WARM*.4));p.keyboard.up('w')
    while time.time()-st<WARM:E('CF.look(60)');time.sleep(.25)
    if KEEP:json.dump(p.evaluate('__SC.store()'),open(KEEP,'w'))
    CP=Cpu(os.getpid());CP.start();c0=p.context.new_cdp_session(p);c0.send('Performance.enable');NAV=next(m['value'] for m in c0.send('Performance.getMetrics')['metrics'] if m['name']=='NavigationStart')*1000
    n={}
    for w in [x for a in A for x in a.split(',')]:
        n[w]=n.get(w,0)+1;name=f'{w}{n[w]}';need=E(f'CF.need({js(w)})')
        if not need:say('no recipe',w);continue
        COOK=E(f'typeof KC_OF==="object"&&!!KC_OF[{js(w)}]');E(f'CF.w={js(w)}')
        if COOK:
            say('kitchen',E('CF.kitchen()'));time.sleep(1);E('CF.turn()');t2=time.time();time.sleep(3)
            while E('CF.now()')['left'] and time.time()-t2<20:time.sleep(.3)
        E(f'CF.skill({js(w)})');E('CF.give('+js({k:v for k,v in need.items() if k not in('credits','coins')})+')');time.sleep(.3)
        c=None;mark=0
        if PROF:c=p.context.new_cdp_session(p);c.send('Profiler.enable');c.send('Profiler.setSamplingInterval',{'interval':500});c.send('Profiler.start')
        mark=p.evaluate('slowCardMark()');p.evaluate('()=>{const S=__SC,X=__CX;S.F.length=S.L.length=S.W.length=S.TX.length=S.LT.length=S.RB.length=X.CV.length=X.DR.length=X.EV.length=0;}');q0=E('CF.now()')
        E("CF.ph('open')");CP.L.clear();op=p.evaluate('performance.now()');p.keyboard.press('i' if VIA=='I' else 'e');p.wait_for_selector(f'#invCraft [data-c="{w}"]',state='visible',timeout=60000)
        if not QUICK:time.sleep(.6)
        if E('CF.now()')['k']!=w:p.click(f'#invCraft [data-c="{w}"]',timeout=60000)
        if not QUICK:time.sleep(READ)
        E("CF.ph('film')");p.click('#invItemCraft',timeout=60000);q=E('CF.now()');end=None;st=time.time();sh=0;sn=False
        click=p.evaluate("__CX.EV.filter(e=>e.n==='click').pop().at")
        while time.time()-st<90:
            q=E('CF.now()');sn=sn or q['film']
            if q['film'] and SHOTS and q['t']-click>sh*650:p.screenshot(path=f'{SHOTS}/{name}-{sh:02d}.jpg',type='jpeg',quality=85);sh+=1
            if not q['film'] and (q['have'].get(w,0)>q0['have'].get(w,0) or w not in q['have'] or time.time()-st>(25 if not COOK or sn else 60) or COOK and sn) and q['t']-click>400:end=q['t'];break
            time.sleep(.05)
        E("CF.ph('after')");time.sleep(TAIL);shut=p.evaluate('performance.now()');E("CF.ph('hand')")
        if E('CF.now()')['inv']:p.keyboard.press('i' if VIA=='I' else 'e')# a dish has closed it by itself
        time.sleep(.4);p.evaluate("()=>{document.querySelector('#c').requestPointerLock()}")
        if w in q['have']:E(f"CF.hold(Math.max(0,profile.hot.indexOf({js(w)})))")
        time.sleep(1.6);t1=p.evaluate('performance.now()');E("CF.ph('walk')")
        d=p.evaluate('(()=>{const S=__SC,X=__CX;return{F:S.F,L:S.L,W:S.W,TX:S.TX,LT:S.LT,RB:S.RB,GL:X.GL,CV:X.CV,DR:X.DR}})()');d['ctx']=0 if PLAIN else CTX;honest(d,CP.L[:],NAV);d.update(name=name,open=op,click=click,end=end or q['t'],shut=shut,t1=t1,mark=mark,err=err[:],q=E('CF.now()'),q0=q0)
        if PROF:json.dump(c.send('Profiler.stop')['profile'],open(f'{OUT}/{name}.prof.json','w'));c.detach()
        json.dump(d,open(f'{OUT}/{name}.json','w'));show(d,MIN,f'{OUT}/{name}.prof.json');say('before',{k:v for k,v in q0.items() if k not in('have','txt')});say('after ',{k:v for k,v in d['q'].items() if k not in('have','txt')})
    b.close()
