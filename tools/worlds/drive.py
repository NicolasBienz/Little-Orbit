"""One of the persons (sparta/person.js, maze/person.js) in the test browser that is already open (tools/items/serve.py), so no second browser is needed:
   UP_PORT=8797 python3 tools/worlds/drive.py minutes out.txt [setup.js ...]      goes on from where the game stands (GOTO first). `-` as minutes: until MAN.stop is set. Real mouse buttons and keys, like play.py; pictures next to out.txt"""
import sys,json,os,time,urllib.request
PT=os.environ.get('UP_PORT','8797');MIN=float(sys.argv[1]) if sys.argv[1]!='-' else 1e6;OUT=sys.argv[2];PIC=float(os.environ.get('PIC','300'));REAL=float(os.environ.get('REAL','1e9'))
def post(p,b='',raw=0):
    r=urllib.request.urlopen(urllib.request.Request('http://localhost:%s%s'%(PT,p),data=b.encode()),timeout=280).read();return r if raw else r.decode()
ev=lambda c:post('/eval',c);F=open(OUT,'a');say=lambda s:(F.write(s+'\n'),F.flush())
do=lambda L:post('/do',json.dumps(L))
def pic(n):ev('window.QUIET&&(QUIET(0),composer.render=CR);FAST(0);STEP(2,.02);1');open(OUT.replace('.txt','')+n+'.jpg','wb').write(post('/shot',raw=1));ev('FAST(1);window.QUIET&&QUIET(1);1')
ev(open(os.path.dirname(os.path.abspath(__file__))+'/../lead/fast.js').read())   # frames between two pictures aren't drawn
for f in sys.argv[3:]:say(ev(open(f).read())[:300])
do([['move',640,360]]);w0=time.time();t0=None;np=0
while True:
    s=ev('MANGO(240,%s)'%os.environ.get('DT','1/24'))
    try:r=json.loads(s)
    except Exception:say('BROKE '+s[:400]);break
    if t0 is None:t0=r['t']
    for e in r['e']:say(e)
    for a in r['o']:
        k=a[0]
        if k=='kd':do([['hold',a[1]]])
        elif k=='ku':do([['let',a[1]]])
        elif k=='tap':do([['key',a[1]]])
        elif k in('left','right'):do([['down',k],['up',k]])
        elif k=='bd':do([['down']])
        elif k=='bu':do([['up']])
        elif k=='rd':do([['down','right']])
        elif k=='ru':do([['up','right']])
        elif k=='css':
            q=post('/hand',json.dumps([['press',a[1]]]))
            if 'not stable' in q:   # a button that dances never stands still for playwright: click where it is now
                c=ev("(()=>{const b=document.querySelector(%s).getBoundingClientRect();return JSON.stringify([b.x+b.width/2,b.y+b.height/2])})()"%json.dumps(a[1]));x,y=json.loads(c);do([['move',x,y],['down'],['up']]);q='ok'
            do([['move',640,360]])
            if q!='ok':say('PRESS '+q[:300])
        elif k=='pic':pic('-stuck%d'%r['t'])
        elif k=='stop':say('STOP '+a[1]);r['t']=1e9
    if r['t']-t0>=np*PIC:np+=1;pic('-%d'%min(r['t'],99999))
    if r['t']-t0>=MIN*60 or time.time()-w0>REAL or ev("MAN.stop&&typeof MAN.stop!=='function'?1:0")=='1':break
for k in 'wsad':do([['let',k]])
do([['let','Shift'],['up']]);say('--- driven to %.1f min, %.0f s real, errors: %s'%(r['t']/60,time.time()-w0,post('/errs')));ev('FAST(0);1');print(open(OUT).read()[-1500:])
