"""pl.py cmd ... : a player. key:K  hold:KEYS,secs (w+Shift)  look:dx,dy(pixels)  go:secs  xy:x,y  right:x,y  lc / rc (click where the pointer is)  drag:x,y,x2,y2  wheel:n  btn:TEXT  css:SEL  shot:name  size:W,H  js:CODE  st  ui"""
import sys,json,urllib.request,re
P=__import__('os').environ.get('UP_PORT','8792');D=__import__('os').environ.get('PICS','/tmp/pl/');__import__('os').makedirs(D,exist_ok=True);T=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../..'
def post(p,b='',raw=0):
    try:
        r=urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}{p}',data=b.encode()),timeout=280).read();return r if raw else r.decode()
    except Exception as e:return b'' if raw else 'ERR '+str(e)
ev=lambda c:post('/eval',c)
def do(L):return post('/do',json.dumps(L))
def hand(L):return post('/hand',json.dumps(L))
ST="""(()=>{const v=e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return b.width>4&&b.height>4&&b.bottom>0&&b.top<innerHeight&&s.visibility!=='hidden'&&+s.opacity>.05;};const T=[];for(const id of['bpTip','toast','dlg','cinSub','qBox','hint'])if($(id)&&v($(id)))T.push(id+': '+$(id).innerText.replace(/\\s+/g,' ').slice(0,200));
return JSON.stringify({w:here(),cls:document.body.className,intro:intro?Object.keys(intro).filter(k=>intro[k]===true||k==='op'&&intro[k]).join(','):0,fp:fp?Object.keys(fp).filter(k=>fp[k]&&['dive','swim','sit','inRocket','held'].includes(k)).join(',')||1:0,CIN:!!CIN.on,cr:state.credits,hp:profile.hp,res:Object.fromEntries(Object.entries(profile.res).filter(e=>e[1])),xp:profile.xp,sp:profile.sp,TL:TL.splice(0),T});})()"""
BT="(()=>{for(const b of document.querySelectorAll('button,a,[role=button],[data-act],[data-id],label')){if((b.getAttribute('aria-label')||'').trim()===%s||b.innerText&&b.innerText.replace(/\\s+/g,' ').trim()===%s||b.innerText&&b.innerText.replace(/\\s+/g,' ').trim().startsWith(%s)){const q=b.getBoundingClientRect();if(q.width<4||getComputedStyle(b).visibility==='hidden')continue;const x=q.x+q.width/2,y=q.y+q.height/2,h=document.elementFromPoint(x,y);return JSON.stringify([x,y,h===b||b.contains(h)||h&&h.contains(b)?'':'COVERED by '+(h&&(h.id||h.className))]);}}return '0';})()"
UI="(()=>{const o=[];for(const e of document.querySelectorAll('button,input,select,[data-act]')){const b=e.getBoundingClientRect(),s=getComputedStyle(e);if(b.width>4&&b.bottom>0&&b.top<innerHeight&&b.left<innerWidth&&b.right>0&&s.visibility!=='hidden'&&+s.opacity>.05)o.push((e.id||'')+'['+(e.getAttribute('aria-label')||e.innerText||'').replace(/\\s+/g,' ').trim().slice(0,30)+']'+Math.round(b.x+b.width/2)+','+Math.round(b.y+b.height/2)+(e.disabled?' off':''));}return o.join(' | ');})()"
def fast(on):ev(f'FAST({on})')
def go(s):
    if ev('!fp&&!intro&&!flight&&!CIN.on?1:0').strip()=='1':ev('FAST(0)');ev('STEP(%d,.1);1'%max(1,min(8,int(s*4))));return
    fast(1);n=int(s*20)
    while n>0:
        k=min(n,400);r=ev(f'STEP({k},.05);1')
        if r.startswith('ERR') or 'EXC' in r:print('STEP',r[:300]);break
        n-=k
def setup():
    for f in[T+'/tools/worlds/newcomer/vclock.js',T+'/tools/lead/fast.js',T+'/tools/worlds/newcomer/walk.js']:print(ev(open(f).read()))
for a in sys.argv[1:]:
    k,_,v=a.partition(':');r=''
    if k=='setup':setup()
    elif k=='go':go(float(v))
    elif k=='dr':ev('FAST(0)');r=ev('STEP(%d,.05);1'%int(v))
    elif k=='key':r=do([['key',v]]);go(.15)
    elif k=='hold':
        ks,s=v.split(',');do([['hold',q] for q in ks.split('+')]);go(float(s));do([['let',q] for q in ks.split('+')])
    elif k=='look':
        dx,dy=v.split(',');r=ev(f"for(let i=0;i<8;i++){{canvas.dispatchEvent(new MouseEvent('mousemove',{{movementX:{dx}/8,movementY:{dy}/8,bubbles:true}}));STEP(1,.03);}}1")
    elif k=='aim':
        x,y=v.split(',');r=ev(f"(()=>{{const c=rkInside?.cam||camera,f=360/Math.tan((c.fov||60)*Math.PI/360),ax=Math.atan(({x}-640)/f),ay=Math.atan(({y}-360)/f),s=rkInside?.0028:.0025*SET.sens/100;for(let i=0;i<8;i++){{canvas.dispatchEvent(new MouseEvent('mousemove',{{movementX:ax/s/8,movementY:ay/s/8,bubbles:true}}));STEP(1,.03);}}return 1}})()")
    elif k=='tip':r=ev("[...new Set(['bpTip','inrTip','mzTip','rhint','pwHud','mcHud','pwTip','toast','dlg'].map(i=>document.getElementById(i)).filter(e=>e&&!e.hidden&&e.offsetWidth&&getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>.05).map(e=>e.id+': '+e.innerText.replace(/\\s+/g,' ').slice(0,260)))].join(' | ')")
    elif k=='lc':r=do([['down'],['up']]);go(.1)
    elif k=='rc':r=do([['down','right'],['up','right']]);go(.1)
    elif k in('xy','right'):
        x,y=v.split(',');r=do([['click',float(x),float(y)]+(['right'] if k=='right' else [])]);go(.15)
    elif k=='mv':x,y=v.split(',');r=do([['move',float(x),float(y),4]]);go(.1)
    elif k=='drag':r=hand([['drag',*[float(z) for z in v.split(',')]]]);go(.1)
    elif k=='wheel':r=do([['wheel',float(v)]]);go(.3)
    elif k=='btn':
        q=ev(BT%((json.dumps(v),)*3));
        if q=='0':r='NO BUTTON'
        else:
            q=json.loads(q);r=str(q);do([['click',q[0],q[1]]]);go(.2)
    elif k=='css':r=hand([['press',v]]);go(.2)
    elif k=='shot':fast(0);ev('STEP(1,.02)');open(D+v+'.jpg','wb').write(post('/shot',raw=1));fast(1)
    elif k=='size':r=post('/size',v)
    elif k=='js':r=ev(v)
    elif k=='st':r=ev(ST)
    elif k=='ui':r=ev(UI)
    elif k=='errs':r=post('/errs')
    if r not in('ok','1',''):print(a[:50],'→',r[:1800])
