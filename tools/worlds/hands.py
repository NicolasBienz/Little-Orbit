"""A mind (tools/worlds/<world>/person.js: MANGO(frames) → what to press) in the test browser that is already open (tools/items/serve.py), with real buttons and keys:  UP_PORT=.. python3 tools/worlds/hands.py seconds out.txt "js that says when it's over" [seconds between pictures]
Its log goes to out.txt, pictures beside it. Load first: vclock.js, plock.js, go.js, GOTO('…'), the person, and last tools/playstyles/quiet.js (nothing is drawn but the pictures: many times faster)."""
import sys,json,os,urllib.request
U='http://localhost:%s'%os.environ['UP_PORT'];T,OUT,END=float(sys.argv[1]),sys.argv[2],sys.argv[3];PIC=float(sys.argv[4]) if len(sys.argv)>4 else 20
def post(p,b=''):return urllib.request.urlopen(urllib.request.Request(U+p,data=b.encode()),timeout=280).read()
ev=lambda s:post('/eval',s).decode();do=lambda L:post('/do',json.dumps(L))
F=open(OUT,'w');n=0;np=0;t0=None
def say(s):F.write(s+'\n');F.flush()
def pic():
    global n
    n+=1;ev('if(window.BL){BL(0);QUIET(0);}STEP(2,.02);1');open(OUT.replace('.txt','')+'-%02d.jpg'%n,'wb').write(post('/shot'));ev('if(window.BL){BL(1);QUIET(1);}1')
do([['move',640,360]])
while True:
    a=ev('MANGO(150)')
    try:r=json.loads(a)
    except Exception:say('!! '+a[:400]);break
    if t0 is None:t0=r['t']
    for e in r['e']:say(str(e))
    L=[]
    for q in r['o']:
        k=q[0]
        if k=='kd':L.append(['hold',q[1]])
        elif k=='ku':L.append(['let',q[1]])
        elif k=='tap':L.append(['key',q[1]])
        elif k in('left','right'):L+=[['down',k],['up',k]]
        elif k=='bd':L.append(['down'])
        elif k=='bu':L.append(['up'])
        elif k=='wheel':L.append(['wheel',q[1]])
        elif k=='css':x=post('/hand',json.dumps([['press',q[1]]])).decode();x!='ok' and say(x)
        elif k=='stop':say('STOP '+q[1]);T=0
    if L:do(L)
    if r['t']-t0>=np:np+=PIC;pic()
    if r['t']-t0>T or ev('!!(%s)'%END).lower()=='true':say('over at %.0f s'%(r['t']-t0));break
pic();say(ev("JSON.stringify(window.TL.slice(-8))"));say('END')
