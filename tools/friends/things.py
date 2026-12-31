"""One of every kind of thing on the host's planet while a friend stands there: which records change by themselves at the host's (restless), which ones the guest's own game changes and has to put back (sick), what is missing or different at the guest's. Pages of serve.py as in visit.py; the guest must be there already or is brought over.
   python3 -u tools/friends/things.py PORT [setup] [from] [to]      36 kinds at once (STEP=; RICH=1: the host owns some of everything, for what a thing shows of its owner's), about 20 s each time; at the end all is taken away again"""
import sys,time,json,urllib.request
P=int(sys.argv[1]);A=sys.argv[2:];ROOT=__file__.rsplit('/',3)[0];STEP=int(__import__('os').environ.get('STEP','36'));T0=time.time()
def post(path,data='',t=280):return urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}{path}',data=data.encode(),method='POST'),timeout=t).read().decode().strip()
a=lambda js:post('/eval',js);b=lambda js:post('/b/eval',js)
def say(*x):print(f'{time.time()-T0:6.1f}',*x,flush=True)
def until(f,js,secs=100):
    e=time.time()+secs
    while time.time()<e:
        if f(js)=='True':return True
        time.sleep(.5)
    say('waited',secs,'s for',js);return False
if 'setup' in A:
    A.remove('setup')
    for f,n in((a,'Pebble'),(b,'Cobble')):
        post('/reload'if f is a else'/b/open')
        for s in['tools/party/two.js','tools/worlds/go.js','tools/lead/fast.js','tools/friends/world.js']:f(open(f'{ROOT}/{s}',encoding='utf-8').read())
        f('FAST(0);1');say(f(f"FRDsmall('{n}',{110 if f is a else 50})"))
TH=open(f'{ROOT}/tools/friends/things.js',encoding='utf-8').read();say(a(TH));b(TH);
if a("!!LF.get('fth')")!='True':a('FTHput(0,0)')
N=int(float(a('FTHlist()')));f0=int(A[0])if A else 0;f1=int(A[1])if len(A)>1 else N
if __import__('os').environ.get('RICH'):say('the host owns some of everything:',a('for(const q of INV)profile.res[q[0]]=5;for(const k in GUN.L)profile.res[k]=1;for(const k in WPN.W)profile.res[k]=1;DTR.count=()=>{};DTR.cups="31203120312";INV.length'))
a('FRDlive(4)');b('FRDlive(4)')
if b("CO.st==='there'")!='True':
    if a("CO.role==='host'")!='True':a('CO.open()')
    until(a,"CO.st==='open'",20);b(f"CO.visit('{a('CO.see().code')}')");until(b,"CO.st==='there'&&!LND.on&&!flight");b('if(rkInside)exitRocket();1');say('he is there')
R_={};S_={};D_=[]
for i in range(f0,f1,STEP):
    n=min(STEP,f1-i);a('FRDlive(0)');q=a(f'FTHput({i},{n})');a('for(const k in state.items){const r=state.items[k];if(r.lot==="fth"&&/^wpn(rack|stand)$/.test(r.type))r.wp={0:"katana",1:"ksword",2:"cowboy"};}commit();1');a('FTHgo()');b('FTHgo()');a('FRDlive(4)');b('COW.heals=0;COW.sick.clear();1');time.sleep(7)
    for w in range(16):# the shapes come in one by one: until both have the same
        a('FTHgo()');b('FTHgo()')# (they push each other apart, and near shapes go by the distance)
        a('FRDsend();FRDdraw();1');time.sleep(.6)
        if b('FRDdiff()').strip('"\'')==''and b('FRDsame()').startswith('0 of'):break
        time.sleep(1.5)
    a('FRDlive(0)');b('FRDlive(0)');b('STEP(6,.1);1');time.sleep(.3);a('FTHgo()');b('FTHgo()')
    r=json.loads(a('JSON.stringify(COW.stat())'));s=json.loads(b('JSON.stringify([COW.stat(),[...COW.sick.values()].map(b=>b.s+" "+b.n)])'));a('STEP(2,.1);FRDsend();FRDdraw();1');time.sleep(.5);d=b('FRDdiff()');v=b('FRDsame()');b('FRDlive(4)')
    say(i,q[:300],'· restless',sorted(set(r['restless'])),'· heals',s[0]['heals'],sorted(set(s[1])));
    if d:say('   records:',d[:900])
    say('   drawn:',v[:1100].replace('\n','\n      '))
    e=[l for w in('/errs','/b/errs')for l in post(w).split('\n')if l.strip()and'404'not in l]
    if e:say('   page errors:',' || '.join(e[-4:])[:900])
a('FRDlive(0)');a("FTHput(99999,1)");a('FRDlive(4)');b('FRDlive(4)');left='';e=time.time()
while time.time()-e<30:
    time.sleep(1.5);left=b("JSON.stringify([Object.keys(state.items).filter(k=>state.items[k].lot==='fth'||state.items[k].fth).length,[...objs.items.keys()].filter(k=>k.startsWith('fth')).length])")
    if left=='[0,0]':break
say('all taken away, left at the guest (records, shapes):',left);say('END')
