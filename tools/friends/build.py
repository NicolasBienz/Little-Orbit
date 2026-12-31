"""Building together (src/js/13zy-co-8build*.js), case by case, in the two pages of serve.py: page A is the host on 'Pebble', page B the guest.
   python3 -u tools/friends/build.py PORT [setup] [case ...]      no names: all. After every case both planets must read the same (FRDdiff ''), at the end the guest's own game must be as before."""
import sys,time,json
_n=sys.argv[2:];sys.argv=sys.argv[:2]+['-']
exec(compile(open(__file__.rsplit('/',1)[0]+'/visit.py',encoding='utf-8').read().split("\nC={}\ndef case")[0],'visit.py','exec'))
NAMES=[x for x in _n if x!='setup'];C={}
def case(f):C[f.__name__]=f;return f
BAD=[]
def ok(x,what):
    if not x:BAD.append(what);say('   WRONG:',what)
    return x
H="""(()=>{const W=window,V=a=>new THREE.Vector3(...a).normalize();
W.bCr=()=>Math.round(state.credits);
W.bTake=()=>{const n=TL.length;return n;};
/* a dry free place r metres round for a lot of w x h, the i-th */
W.bSpot=(w,h,i=0)=>{let n=0;for(let a=0;a<1400;a++){const y=1-2*((a*.618034+.13)%1),t=a*2.399963,q=Math.sqrt(1-y*y),d=new THREE.Vector3(Math.cos(t)*q,y,Math.sin(t)*q),r={c:d.toArray(),ex:basisAt(d)[0].toArray(),w,h};if(Math.abs(y)<.97&&lotValid(r)&&Object.values(state.lots).every(l=>V(l.c).distanceTo(d)*R>(w+h)*T*.7+l.w*T)&&n++>=i)return r;}return null;};
W.bLot=(w=5,h=5,i=0)=>{const rec=bSpot(w,h,i);if(!rec)return'no room';begin();changed();crTake(lotPrice(w,h));clearNature(rec);const id='L'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);state.lots[id]=rec;rebuild();commit();return id;};
/* walls round w x h tiles of a lot, as the wall tool lays them */
W.bRoom=(lot,x0,y0,x1,y1,style='log',l=0)=>{const L=[];for(let i=x0;i<x1;i++)L.push({lot,i,j:y0,d:0,l,style},{lot,i,j:y1,d:0,l,style});for(let j=y0;j<y1;j++)L.push({lot,i:x0,j,d:1,l,style},{lot,i:x1,j,d:1,l,style});const N=L.filter(w=>!state.walls[wk(w.lot,w.i,w.j,w.d,w.l)]);begin();if(!wallsPay(N))return'no money';changed();for(const w of N)state.walls[wk(w.lot,w.i,w.j,w.d,w.l)]=w;houseRedo();commit();return N.length;};
W.bFloor=(lot,x0,y0,x1,y1,style)=>{begin();changed();let n=0;for(let i=x0;i<x1;i++)for(let j=y0;j<y1;j++){const f={lot,i,j,l:0,style};floorMark(f);const k=fk(lot,i,j,0);state.credits+=(state.floors[k]?.pd||0)-(f.pd||0);state.floors[k]=f;n++;}houseRedo();commit();return n;};
W.bPut=(lot,type,gx,gy,o={})=>{const d=ITEM_BY[type],r={type,lot,i:Math.floor(gx),j:Math.floor(gy),l:0,gx,gy,rot:0,...o};begin();changed();if(stored(type)>0)state.storage[type]--;else state.credits-=d.price||0;const k=itemKeyFor(r);state.items[k]=r;addObj('items',k,r);commit();return k;};
W.bOut=(type,d,o={})=>{const p=V(d),r={type,p:p.toArray(),f:basisAt(p)[0].toArray(),...o};begin();changed();state.credits-=ITEM_BY[type].price||0;const k='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);state.items[k]=r;addObj('items',k,r);commit();return k;};
W.bDel=(t,k)=>{begin();del(t,k);return!state[t][k];};
/* as the tool does it: up, and down at another place of its lot */
W.bMove=(k,gx,gy)=>{startMove(k);if(!moving)return'';const m=moving,rec={...m.rec,gx,gy,i:Math.floor(gx),j:Math.floor(gy)},key=itemKeyFor(rec);pending=m.snap;changed();moving=null;state.items[key]=rec;addObj('items',key,rec);topsCarry(m.tops||[],m.rec,key,rec);seatsCarry(m.seats||[],m.rec,rec);commit();setTool('pick');return key;};
W.bUp=()=>{setTool('pick');keys.clear();return fp?'walks':'builds';};
return 1;})()"""
def both(js):return a(js),b(js)
def settle(t=12):
    """until every wish has its answer and both planets have heard all"""
    e=time.time()+t;d='?'
    while time.time()<e:
        time.sleep(.35)
        if b('COB.stat().wait+COB.stat().pend')!='0':continue
        a('FRDsend();1');time.sleep(.35);d=b('FRDdiff()')
        if d=='':return True
    return ok(False,'the planets differ: '+d[:700]+' '+b('JSON.stringify([COB.stat(),COW.stat()])')[:500])
def money():
    x,y=a('bCr()'),b('bCr()');return ok(x==y,f'coins: host {x}, guest {y}')
def start(mode=2,build=True):
    a(H);b(H)
    if a("CO.role||''")!='host'or b('CO.st')!='there':
        if not visit():return ok(False,'no visit')
        out(False)
    a(f"COB.mode({mode});profile.credits=50000;1");a('if(!fp)backHere();1')
    if build and b("COB.on")!='true':
        until(b,'COB.may()','true',12);b("if(fp)buildHere();1");ok(b('COB.on+" "+!fp')=='true true','the menu did not open: '+b('JSON.stringify(COB.stat())'))
    return settle()
def shot(which,n):
    r=urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}{which}/shot',data=b'',method='POST'),timeout=120).read();open(f'/tmp/co-{n}.png','wb').write(r)
@case
def first():
    """the guest lays a lot, builds walls and a floor, puts a table there; the host sees it, his coins pay; the guest goes back to walking"""
    start();c0=int(a('bCr()'));L=b('bLot(5,5)');say('   lot',L);settle();ok(a(f"!!state.lots['{L}']")=='true','no lot at the host');c1=int(a('bCr()'));ok(c0-c1==625,f'a lot of 25 squares cost {c0-c1}')
    n=int(b(f"bRoom('{L}',0,0,4,4)"));settle();c2=int(a('bCr()'));ok(c1-c2==n*10,f'{n} log walls cost {c1-c2}');money()
    k=b(f"bPut('{L}','table',2,2)");t=time.time();until(a,f"!!state.items['{k}']",'true',5,.03);say('   the table is there after',round(time.time()-t,2),'s');settle();p=int(a('ITEM_BY.table.price'));ok(c2-int(a('bCr()'))==p,'the table costs '+str(p));money()
    b(f"bDel('items','{k}');1");settle();ok(a('state.storage.table')=='1','not in the storage of the host: '+a('JSON.stringify(state.storage)'));ok(b('state.storage.table')=='1','not in the storage at the guest')
    b('undo();1');settle();ok(b(f"!!state.items['{k}']")=='true','undo');ok(a('state.storage.table||0')=='0','storage after undo');ok(a('undoStack.length')=='0','the host has a step that is not his');money()
def look():
    say('   guest:',b('JSON.stringify([COB.stat(),TL.slice(-5)])')[:900]);say('   host:',a('JSON.stringify([COB.stat(),COB.see(),TL.slice(-5),CO.home1()])')[:900])
if __name__=='__main__':
    if 'setup'in _n:setup();a('FRDlive(0)')
    a(H);b(H);live(1);bad=[];B0=None
    if b('COV.on')!='true':B0=before();json.dump(B0,open('/tmp/co-before.json','w'))
    for n in NAMES or C:
        if n=='home':continue
        BAD.clear();say(n,'·',C[n].__doc__.split('\n')[0]);t=time.time()
        try:C[n]();settle()
        except Exception as e:ok(False,repr(e)[:400])
        if BAD:look()
        if not errs():BAD.append('page errors')
        say('  ',n,'OK'if not BAD else 'WRONG',f'({time.time()-t:.0f} s)');bad+=[n]*bool(BAD)
    if not NAMES or 'home'in NAMES:
        B0=B0 or json.load(open('/tmp/co-before.json'));say('home');b('CO.home()');after(B0)or bad.append('home')
    still();say('ALL OK'if not bad else'NOT: '+' '.join(bad))
