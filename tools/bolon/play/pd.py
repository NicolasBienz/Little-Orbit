# player's hands on Bolon: import pd; real keys and mouse only (the js reads what's on the page, and STEP lets time go by)
import json,urllib.request,sys,os
P=int(os.environ.get("UP_PORT") or 8772)   # the test browser
def post(path,b):
    try:return urllib.request.urlopen(urllib.request.Request('http://localhost:%d%s'%(P,path),data=b.encode()),timeout=100).read().decode()
    except Exception as e:return 'ERR '+str(e)
ev=lambda c:post('/eval',c)
do=lambda L:post('/do',json.dumps(L))
mx=[640,360]
def st():
    r=ev('PS()')
    try:return json.loads(r)
    except Exception:print('!!',r[:300]);return {}
def step(n=10,dt=.05):ev('(()=>{const r=renderer.render;renderer.render=()=>{};for(let i=0;i<%d;i++)STEP(1,%g);renderer.render=r;})()'%(n,dt))
def key(k):do([['key',k]])
def turn(yaw,pitch=0):
    # sensitivity: .0022*sens/100 rad a pixel
    k=float(ev('.0022*SET.sens/100')); 
    x=yaw/57.3/k;y=pitch/57.3/k;n=max(1,int(abs(x)//250)+1)
    for i in range(n):
        if not(150<mx[0]+x/n<1130):
            pass
        do([['js','(()=>{const e=new MouseEvent("mousemove",{bubbles:true,movementX:%f,movementY:%f});(document.pointerLockElement||document).dispatchEvent(e);})()'%(x/n,y/n)]])
    ev('STEP(1,.02)')
def rc():do([['down','right'],['up','right']]);
def lc():do([['down'],['up']])
def walk(jsp,r=1.6,secs=14,run=False):
    """hold W towards a point (js expression), turning as one would; → distance left"""
    d0=None;t=0;stuck=0;side=0
    do([['hold','KeyW']]+([['hold','ShiftLeft']] if run else []))
    while t<secs:
        a=ev('JSON.stringify((()=>{const p=%s;return p?PA(p):null})())'%jsp)
        try:a=json.loads(a)
        except Exception:print('!!',a[:200]);break
        if not a or a[1]<r:break
        if d0 is not None and d0-a[1]<.05:stuck+=1
        else:stuck=max(0,stuck-1)
        d0=a[1]
        if stuck>3:do([['let','KeyW'],['hold','KeyS']]);step(8);do([['let','KeyS'],['hold','KeyW']]);t+=.4;side=55 if side<=0 else -55;stuck=-3
        elif stuck>=0:side=0
        turn(a[0]+side);step(4,.05);t+=.2
    do([['let','KeyW']]+([['let','ShiftLeft']] if run else []));step(1)
    a=ev('JSON.stringify((()=>{const p=%s;return p?PA(p):null})())'%jsp)
    return a,round(t,1)
def face(jsp):
    a=json.loads(ev('JSON.stringify(PA(%s))'%jsp));turn(a[0]);step(1);return a
def shot(n):
    r=urllib.request.urlopen(urllib.request.Request('http://localhost:%d/shot'%P,data=b''),timeout=100).read();open('/tmp/%s.jpg'%n,'wb').write(r);return len(r)
ev('window.RR0=window.RR0||renderer.render;renderer.render=()=>{};1')
_shot=shot
def shot(n):
    ev('renderer.render=RR0;STEP(2,.02);1');r=_shot(n);ev('renderer.render=()=>{};1');return r
def go(jsp,at,r=1.2,secs=40,run=True,n=0):
    """the way somebody who knows the place would go: round what stands in between (the people's own map)"""
    w=json.loads(ev('JSON.stringify((()=>{const p=%s;if(!p)return null;const a=bolXZ("%s",fp.p),b=bolXZ("%s",p.clone().normalize());return navWay(NAV["%s"],a[0],a[1],b[0],b[1])})())'%(jsp,at,at,at)) or 'null')
    if not w:return 'no way',walk(jsp,r,secs,run)
    T=0
    for i,q in enumerate(w[:-1]):
        x=walk('bolP("%s",%f,%f).multiplyScalar(R+fp.y)'%(at,q[0],q[1]),.45,8,run);T+=x[1]
    x=walk(jsp,r,8,run);T+=x[1]
    q=json.loads(x[0] or 'null')if x[0][:1]=='[' else None   # (the target can vanish on the way)
    if n<3 and q and q[1]>r+.3:y=go(jsp,at,r,secs,run,n+1);return y[0],round(T+y[1],1)
    return x[0],round(T,1)
