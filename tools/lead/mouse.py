# mouse.py PORT steps... : a player's hands on the build menu, by name
#   slot:NAME (click it on the belt)  tab:NAME  lot:i,j (click that place on the lot)  lotdrag:i,j,i2,j2  js:CODE  key:K  css:SELECTOR  xy:x,y  step:n  move:i,j
import sys,json,urllib.request
P=sys.argv[1]
def post(path,b):
    try:return urllib.request.urlopen(urllib.request.Request('http://localhost:%s%s'%(P,path),data=b.encode()),timeout=100).read().decode()
    except Exception as e:return 'ERR '+str(e)
ev=lambda c:post('/eval',c)
hand=lambda L:post('/hand',json.dumps(L))
ev("BMN.set('belt');window.SLOTX=n=>{for(let x=110;x<1175;x+=12){const s=beltHit({clientX:x,clientY:560});if(s&&s.e.name===n){let b=x;while(b<1175){const q=beltHit({clientX:b,clientY:560});if(!q||q!==s)break;b+=6;}return Math.round((x+b)/2);}}return 0;};1")
for a in sys.argv[2:]:
    k,_,v=a.partition(':');r=''
    if k=='slot':
        x=0
        for t in range(40):
            x=int(ev('SLOTX(%s)'%json.dumps(v)) or 0)
            if x:break
            hand([['move',640,560],['wheel',240],['belt',12]])
        r='at %d '%x+(hand([['click',x,560],['step',3],['belt',20]]) if x else 'NOT FOUND '+ev('BELT.slots.map(s=>s.e.name).join(", ")')[:600])
    elif k=='tab':r=ev("(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===%s&&b.offsetWidth);if(!b)return 'none';const q=b.getBoundingClientRect();return JSON.stringify([q.x+q.width/2,q.y+q.height/2]);})()"%json.dumps(v));r=r if r=='none' else hand([['click',*json.loads(r)],['step',2],['belt',10]])
    elif k in('lot','move','lotdrag'):
        q=[float(z) for z in v.split(',')];p=json.loads(ev('JSON.stringify([LPX(%f,%f),%s])'%(q[0],q[1],'LPX(%f,%f)'%(q[2],q[3]) if len(q)>3 else '0')))
        r=str(p)+hand([['drag',*p[0],*p[1]],['step',2]] if k=='lotdrag' else [['move' if k=='move' else 'click',*p[0]],['step',2]])
    elif k=='js':r=ev(v)
    elif k=='key':r=hand([['key',v],['step',2]])
    elif k=='css':r=hand([['press',v],['step',2]])
    elif k=='xy':r=hand([['click',*[float(z) for z in v.split(',')]],['step',2]])
    elif k=='step':r=hand([['step',int(v)]])
    print(a[:60],'→',r[:700],flush=True)
