"""A big planet out of a real save at a friend's: does he see what its owner sees? Two pages with it at once don't fit into memory, so one after the other:
   1 the save alone in page A: where he stands, his planet as a parcel (COW.pack), the list of everything drawn (FRDlist), a picture;   2 page A anew with a small planet that hands out that parcel instead of its own, page B visits it, stands at the same place: what differs (FRDdiff, FRDsame), what the drawing asks the profile for (PFREAD), how long a frame takes, a picture.
   python3 -u tools/friends/serve.py WEB PORT &   python3 -u tools/friends/big.py PORT SAVE.json OUTDIR [own] [visit]      WEB must serve OUTDIR as /big (a link in the test build's folder); own, visit = only that half."""
import sys,time,json,os,urllib.request
P=int(sys.argv[1]);SAVE=sys.argv[2];OUT=sys.argv[3].rstrip('/');W=sys.argv[4:]or['own','visit'];sys.argv=['visit.py',str(P),'-'];ROOT=__file__.rsplit('/',3)[0]
exec(compile(open(f'{ROOT}/tools/friends/visit.py',encoding='utf-8').read().split("\nif 'setup' in NAMES")[0],'visit.py','exec'))
def pic(w,f):open(f,'wb').write(urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}{w}/shot',data=b'',method='POST'),timeout=280).read())
CALM="FAST(0);if(typeof weatherDev==='function')weatherDev('sunny',1);SUNUP&&SUNUP(.62);NODRAW(20,.05);STEP(3,.05);1"
if'own'in W:
    post('/b/close');say('the save',post('/restore',open(SAVE,encoding='utf-8').read(),330)[:120]);tools(a)
    say('there',a("(()=>{if(intro)endIntro({quiet:true});if(!fp)enterFP(camera.position.clone().normalize(),null);NODRAW(10,.05);GOTO('nhome');ORB.hold=0;NODRAW(40,.05);return JSON.stringify([here(),R,Object.keys(state.items).length,Object.keys(state.walls).length,Object.keys(state.lots).length])})()"))
    at=a("JSON.stringify([fp.p.toArray(),fp.f.toArray()])");a('FRDlive(3)');time.sleep(12);a('FRDlive(0)');a(CALM)
    open(OUT+'/drawn.json','w').write(a('FRDlist()'));open(OUT+'/parcel.json','w').write(a('JSON.stringify(COW.pack())'));open(OUT+'/at.json','w').write(at);pic('',OUT+'/own.jpg');say('parcel',os.path.getsize(OUT+'/parcel.json')//1024,'KB · drawn',a(f'(()=>{{let s=0;const t=performance.now();for(let i=0;i<10;i++)NODRAW(1,.016);return ((performance.now()-t)/10).toFixed(2)}})()'),'ms a frame without drawing')
if'visit'in W:
    post('/b/close');setup();at=open(OUT+'/at.json').read()
    a("fetch('big/parcel.json').then(r=>r.json()).then(p=>{COW.pack=()=>JSON.parse(JSON.stringify(p));window._big=1;});1");b("fetch('big/drawn.json').then(r=>r.json()).then(o=>{window._n=FRDseen(o)});1");time.sleep(2);say('ready',a('window._big'),b('window._n'))
    if visit(200):
        out(False);b(f"(()=>{{const[p,f]={at};fp.p.set(...p);fp.f.set(...f);fp.y=0;fp.vy=0;return 1}})()");b('FRDlive(3)');time.sleep(15);b('FRDlive(0)');b(CALM);say('drawn differently:',b('FRDsame()')[:6000]);pic('/b',OUT+'/visit.jpg')
        say(b('(()=>{const t=performance.now();for(let i=0;i<10;i++)NODRAW(1,.016);return ((performance.now()-t)/10).toFixed(2)})()'),'ms a frame without drawing · errors:',errs())
