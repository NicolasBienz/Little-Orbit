"""Building together (src/js/13zy-co-8build*.js), case by case, in the two pages of serve.py: page A is the host on 'Pebble', page B the guest.
   python3 -u tools/friends/build.py PORT [setup] [case ...]      no names: all. SLOW=1 in front: over a slow line (150 ms, 90 ms of it uneven, 8 % lost, 300 KB/s). After every case both planets must read the same (FRDdiff ''), at the end the guest's own game must be as before."""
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
/* an empty planet for the next case */
W.bClean=()=>{for(const t of['lots','walls','floors','doors','windows','fills','bridges','plines'])state[t]={};for(const k in state.items)if(!isWild(state.items[k])&&!['wreck','mailbox'].includes(state.items[k].type)&&k!=='myrocket')delete state.items[k];delete state.paths;state.storage={};delete state.stLk;state.credits=50000;/* room for the lots */state.water={...state.water,lakes:[...state.water.lakes].sort((a,b)=>a[3]-b[3]).slice(0,5),rivers:[]};undoStack.length=redoStack.length=0;rebuild();commit();return 1;};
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
    a(f"COB.mode({mode});bClean();1");a('if(!fp)backHere();1')
    if build and b("COB.on")!='true':
        until(b,'COB.may()','true',12);b("if(fp)buildHere();1");ok(b('COB.on+" "+!fp')=='true true','the menu did not open: '+b('JSON.stringify(COB.stat())'))
    return settle()
def shot(which,n):
    r=urllib.request.urlopen(urllib.request.Request(f'http://localhost:{P}{which}/shot',data=b'',method='POST'),timeout=120).read();open(f'/tmp/co-{n}.png','wb').write(r)
@case
def one():
    """the guest lays a lot, builds walls and a floor, puts a table there; the host sees it, his coins pay; the guest goes back to walking"""
    start();c0=int(a('bCr()'));L=b('bLot(5,5)');say('   lot',L);settle();ok(a(f"!!state.lots['{L}']")=='true','no lot at the host');c1=int(a('bCr()'));ok(c0-c1==625,f'a lot of 25 squares cost {c0-c1}')
    n=int(b(f"bRoom('{L}',0,0,4,4)"));settle();c2=int(a('bCr()'));ok(c1-c2==n*10,f'{n} log walls cost {c1-c2}');money()
    k=b(f"bPut('{L}','table',2,2)");t=time.time();until(a,f"!!state.items['{k}']",'true',5,.03);say('   the table is there after',round(time.time()-t,2),'s');settle();p=int(a('ITEM_BY.table.price'));ok(c2-int(a('bCr()'))==p,'the table costs '+str(p));money()
    b(f"bDel('items','{k}');1");settle();ok(a('state.storage.table')=='1','not in the storage of the host: '+a('JSON.stringify(state.storage)'));ok(b('state.storage.table')=='1','not in the storage at the guest')
    b('undo();1');settle();ok(b(f"!!state.items['{k}']")=='true','undo');ok(a('state.storage.table||0')=='0','storage after undo');ok(a('undoStack.length')=='0','the host has a step that is not his');money()
def key(w,*q):return post(w+'/hand',json.dumps([list(x)for x in q]))
@case
def permission():
    """not allowed: B says so and the host is asked; Z allows it; taken away in the middle of moving a sofa: the menu closes, the sofa is back; the switches in the friends' page"""
    start(0,False);b("if(!fp)backHere();1");time.sleep(.5);settle();until(b,'!!fp&&!intro&&!dlg&&!fp.dive','true',10);b('window.TL=[];1');key('/b',['key','b']);time.sleep(.6)
    ok(b('COB.on+" "+!!fp')=='false true','the menu opened without permission');ok('has to allow building'in b('TL.join("|")'),'no word: '+b('TL.join("|")'));ok(a("!document.getElementById('cobAsk')?.hidden")=='true','the host is not asked');shot('','ask');a('window.TL=[];1')
    key('',['key','z']);time.sleep(.8);ok(a('JSON.stringify(COB.see().who)')=='{"1":1}','Z did not allow it: '+a('JSON.stringify(COB.see())'));until(b,'COB.may()','true',5);p=b('fp.p.toArray().map(x=>x.toFixed(1)).join()');key('/b',['key','b']);time.sleep(.5);ok(b('COB.on+" "+!fp')=='true true','B did not open the menu')
    # the host stands beside him and looks at him
    a("(()=>{const d=COP.P.get('1').d.clone().normalize();fp.p.copy(d.clone().addScaledVector(basisAt(d)[0],5/R).normalize());fp.y=groundH(fp.p);fp.f.copy(d).sub(fp.p).addScaledVector(fp.p,-d.clone().sub(fp.p).dot(fp.p)).normalize();fp.pitch=0;return 1})()")
    L=b('bLot(5,5)');k=b(f"bPut('{L}','sofa2',2,2)");settle();until(a,"COP.P.get('1').el?.classList.contains('coBld')",'true',8);ok(a("COP.P.get('1').el?.classList.contains('coBld')")=='true','no hammer');shot('','hammer');b(f"startMove('{k}');1");time.sleep(.7);ok(a(f"COB.hm.get('items\\n{k}')")=='1','the host does not know who holds it');ok(a(f"!!state.items['{k}']")=='true','it is gone at the host while he holds it')
    a(f"window.TL=[];startMove('{k}');1");ok(a('!!moving')=='false','both hold it');a("COB.allow('1',false);1");until(b,'COB.on','false',5);time.sleep(.5);ok(b('!!fp&&!moving&&!COB.on')=='true','his menu did not close');ok(b(f"!!state.items['{k}']")=='true','the sofa did not go back')
    q=b('fp.p.toArray().map(x=>x.toFixed(1)).join()');ok(p==q,f'he stands elsewhere: {p} / {q}');settle();ok(b('CREATIVE===false&&COB.real===null')=='true','still in the clothes of the host')
@case
def refused():
    """what a guest may not touch: a fridge with something in it, the rocket, the mailbox, a restaurant's lot and its label, plants to harvest; an empty fridge he may"""
    start();L=a('bLot(6,6)');M=a('bLot(4,4)');F=a(f"bPut('{L}','fridge',1,1)");E=a(f"bPut('{L}','fridge',4,1)")
    a(f"(()=>{{for(const k of['{F}','{E}'])frMake(state.items[k]);frOf(state.items['{F}'].fid).s[0]={{k:'apple',b:[[3,9e7]]}};state.lots['{M}'].rs=1;state.lots['{M}'].rn='Chez Nous';commit();return 1}})()");settle();time.sleep(4.5);settle();b('window.TL=[];1')
    W=a("Object.keys(state.items).find(k=>state.items[k].type==='wreck')||''");B_=a("Object.keys(state.items).find(k=>state.items[k].type==='mailbox')||''");K_=a(f"bPut('{L}','wpnrack',4,4,{{wp:{{0:'sword'}}}})");settle();say('   rocket',W,'mailbox',B_,'rack',K_)
    n=lambda:a("JSON.stringify([Object.keys(state.items).length,Object.keys(state.lots).length,Math.round(state.credits)])");n0=n()
    # by the tools: nothing happens, a word says why
    time.sleep(4.5);settle();n0=n();b('window.TL=[];1')
    for k in filter(None,(F,W,B_,K_)):b(f"startMove('{k}');1");ok(b('!!moving')=='false','picked up '+k);b(f"bDel('items','{k}');1");ok(b(f"!!state.items['{k}']")=='true','deleted '+k)
    for l in(L,M):b(f"begin();removeLot('{l}');1");ok(b(f"!!state.lots['{l}']")=='true','lot deleted '+l)
    say('   he read:',b("[...new Set(TL)].join(' | ')"));settle();ok(n()==n0,'the host has changed '+n0+' '+n())
    # past the tools (a changed game): the host says no and it is back again
    for js in(f"delete state.items['{F}']",f"state.lots['{M}'].rs=0;delete state.lots['{M}'].rn",f"for(const k in state.items)if(state.items[k].lot==='{L}')delete state.items[k];delete state.lots['{L}']"):
        time.sleep(1.6);b('window.TL=[];1');b(f"begin();{js};changed();commit();1");settle();ok(n()==n0 and a(f"state.lots['{M}'].rn")=='Chez Nous','done all the same: '+js+' '+n());ok(b('TL.length')!='0','not a word about '+js)
    b(f"begin();changed();state.items.gift={{type:'fridge',lot:'{L}',i:2,j:4,l:0,gx:2,gy:4,rot:0,fid:state.items['{F}'].fid}};commit();1");settle();ok(a(f"!!state.items.gift&&state.items.gift.fid===state.items['{F}'].fid")=='false','a second door to the same fridge: '+a("JSON.stringify(state.items.gift||0)"))
    b(f"bDel('items','{E}');1");settle();ok(a(f"!!state.items['{E}']")=='false','an empty fridge he may');money()
@case
def rubbish():
    """a friend whose game sends rubbish as wishes: nothing changes, nothing breaks, and a good wish after it still works"""
    start();L=b('bLot(5,5)');settle();a('bCr()');s=lambda:a("JSON.stringify([Object.keys(state.items).length,state.lots,state.walls,Math.round(state.credits),state.storage,state.water])");s0=s()
    J=["1","null","'x'","{}","[]","{n:'1',c:[],cr:0}","{n:N,c:'x',cr:0}","{n:N,c:[[1,2,3,4]],cr:0}","{n:N,c:[['items','__proto__',{type:'table'},0]],cr:0}","{n:N,c:[['items','q',{type:'constructor',lot:LL},0]],cr:0}","{n:N,c:[['lots',LL,{c:[NaN,0,0],ex:[1,0,0],w:5,h:5},0]],cr:-1e9}","{n:N,c:[],cr:-1e9}","{n:N,c:[],cr:0,st:{table:500}}","{n:N,c:[],cr:-5000,st:{table:-3}}","{n:N,c:[['items','q',{type:'table',lot:'nowhere',i:1,j:1,l:0,gx:1,gy:1,rot:0},0]],cr:0}","{n:N,c:[['items','q',{type:'table',lot:LL,i:1,j:1,l:90,gx:1,gy:1,rot:0},0]],cr:0}","{n:N,c:[['lots','big',{...state.lots[LL],w:60,h:60},0]],cr:0}","{n:N,c:[['*','water',{lakes:[[0,1,0,9]],rivers:[]},0]],cr:0}","{n:N,c:[['wild','zz',9,0]],cr:0}","{n:N,c:[['items','myrocket',null,0]],cr:0}","{n:N,c:[],cr:0,u:77}","{n:N,c:Array(9000).fill(['items','q',null,0]),cr:0}","{n:N+500,c:[],cr:0}"]
    for q in J:b(f"(()=>{{const LL='{L}';let N=(window.nn=(window.nn||COB.stat().sent)+1);const m={q};if(!(m&&m.n===N))window.nn--;CO.send('bw',m);return 1}})()")
    time.sleep(1.5);ok(s()==s0,'something has changed: '+s()[:300]+' / '+s0[:300]);say('   ',b('nn-COB.stat().sent'),'wishes of rubbish, the host is at',a('JSON.stringify(COB.stat().q)'))
    # he goes home and comes again: the numbers start anew
    b('CO.home()');until(b,"!COV.on&&!CO.role&&!flight&&!LND.on&&!!fp",'true',100);out(False);time.sleep(1);start();L=b('bLot(5,5)');k=b(f"bPut('{L}','table',2,2)");settle();ok(a(f"!!state.items['{k}']")=='true','the good one after it');money()
@case
def land():
    """a path, a lake filled in, a power line, a conveyor belt, a bridge; both at once"""
    start();c0=int(a('bCr()'));n=lambda:a("JSON.stringify([(state.paths||[]).length,state.water.lakes.length+state.water.rivers.length,Object.keys(state.plines||{}).length,Object.values(state.items).filter(r=>r.type==='fwline').length])");say('   paths, waters, power lines, belts:',n())
    pth="(()=>{const r=bSpot(3,3,%d),A=new THREE.Vector3(...r.c),x=new THREE.Vector3(...r.ex);PB.raw=[-2,-1,0,1,2].map(i=>A.clone().addScaledVector(x,i*1.2/R).normalize());PB.mode='draw';pathUp();return state.paths.length})()"
    say('   ',b(pth%0),a(pth%1));settle();ok(json.loads(n())[0]==2,'two paths: '+n())
    w=json.loads(b("(()=>{const i=state.water.lakes.findIndex(l=>l[3]<3),L=state.water.lakes[Math.max(0,i)];const w=waterAt(new THREE.Vector3(...L).normalize());drainWater(w);return JSON.stringify([waterPrice(w),w])})()"));settle();c1=int(a('bCr()'));ok(c0-c1==w[0],f'filling in a lake: {c0-c1}, not {w[0]}');money();b('undo();1');settle();ok(int(a('bCr()'))==c0,'the coins of the lake back');b('redo();1');settle();money()
    say('   ',b("(()=>{const g=i=>({k:'g',p:new THREE.Vector3(...bSpot(1,1,i).c)});let P,i=0;for(;i<30;i++){P=PLINE.plan({s:'w',a:g(i),b:g(i+7)});if(P.ok)break;}if(!P.ok)return P.why;begin();changed();crTake(P.cost);PLINE.put(P.rec);commit();return 'a power line for '+P.cost})()"));settle();money()
    a('profile.skills[ITEM_BY.fwpipe.skill]=1;1');time.sleep(5);c2=int(a('bCr()'));k=b("bOut('fwline',bSpot(4,2).c,{len:5})");settle();ok(a(f"state.items['{k}']?.len")=='5','a belt');money();say('   a belt of 5:',c2-int(a('bCr()')),b('ITEM_BY.fwline.price'),b(f"beltUnits(state.items['{k}'])"));say('   ',n())
@case
def together():
    """both build at the same time: walls, floors, a lot, things on tables, a lamp's colour, a moved sofa"""
    start();A=a('bLot(6,6)');B_=b('bLot(5,6,3)');settle();ex=[]
    for i,(x,y)in enumerate([(f"bRoom('{A}',0,0,5,5)",f"bRoom('{B_}',0,0,4,5)"),(f"bFloor('{A}',0,0,5,5,'fherr')",f"bFloor('{B_}',0,0,4,5,'fherr')"),(f"bPut('{A}','table',2,2)",f"bPut('{A}','sofa2',4,4)"),(f"bPut('{B_}','table',2,2)",f"bPut('{B_}','chair',1,4)"),(f"bPut('{A}','mlampt',2,2,{{y:.75}})",f"bPut('{B_}','mlampt',2,2,{{y:.75}})")]):
        with __import__('concurrent.futures').futures.ThreadPoolExecutor(2)as T:r=list(T.map(lambda f:f[0](f[1]),((a,x),(b,y))));ex.append(r)
    say('   ',ex);settle();money();k=ex[4][1]
    b(f"begin();changed();state.items['{k}'].fin={{l:'ltred'}};rebuild();commit();1");settle();ok(a(f"state.items['{k}'].fin?.l")=='ltred','the light of the lamp');s=ex[2][1];n=b(f"bMove('{s}',4,2)");settle();ok(a(f"!state.items['{s}']&&!!state.items['{n}']")=='true','moved sofa '+s+' '+n);money()
@case
def undo():
    """undo and redo on both sides, mixed: each takes back only his own"""
    start();a('undoStack.length=redoStack.length=0;1');b('undoStack.length=redoStack.length=0;1');A=a('bLot(6,6)');settle();x=a(f"bPut('{A}','table',1,1)");settle();y=b(f"bPut('{A}','table',4,1)");settle();z=a(f"bPut('{A}','chair',1,4)");settle();c=int(a('bCr()'))
    a('undo();1');settle();st=lambda:[a(f"+!!state.items['{q}']")for q in(x,y,z)];ok(st()==['1','1','0'],'host undo 1 '+str(st()));a('undo();1');settle();ok(st()==['0','1','0'],'host undo 2 '+str(st()));b('undo();1');settle();ok(st()==['0','0','0'],'guest undo '+str(st()));money()
    a('redo();1');settle();b('redo();1');settle();a('redo();1');settle();ok(st()==['1','1','1'],'redo '+str(st()));money();ok(int(a('bCr()'))==c,'coins after undo and redo '+a('bCr()')+' '+str(c))
    b(f"begin();changed();state.items['{x}'].fin={{a:'fcherry'}};rebuild();commit();1");settle();a('undo();1');settle();a('undo();1');settle();ok(a(f"!!state.items['{x}']")=='true','the host undid what the guest has changed since');settle();money()
@case
def cut():
    """the line breaks while the guest holds something: it is back at its place, his menu closes; he comes back"""
    start();L=b('bLot(5,5)');k=b(f"bPut('{L}','sofa2',2,2)");settle();b(f"startMove('{k}');1");time.sleep(.5);b('LINE_WIRE.cut(12000);1');until(b,'COB.on','false',10);ok(b(f"!!state.items['{k}']&&!moving")=='true','not back at its place');until(a,'COB.hm.size','0',20);say('   ',b('CO.st'),b('CO.role'));until(b,'CO.st+COB.may()','theretrue',40);settle()
@case
def paste():
    """200 walls at once"""
    start();L=b('bLot(6,6)');b(f"window.w200=(()=>{{const L='{L}',N=[];for(let l=0;l<3;l++)for(let i=0;i<6;i++)for(let j=0;j<=6;j++)N.push({{lot:L,i,j,d:0,l,style:'log'}},{{lot:L,i:j,j:i,d:1,l,style:'log'}});return N.slice(0,200)}})();begin();wallsPay(w200);changed();for(const w of w200)state.walls[wk(w.lot,w.i,w.j,w.d,w.l)]=w;houseRedo();commit();1");t=time.time();until(a,f"Object.values(state.walls).filter(w=>w.lot==='{L}').length",'200',8,.05);say('   200 walls after',round(time.time()-t,2),'s');settle();money();b('undo();1');settle();ok(a(f"Object.values(state.walls).filter(w=>w.lot==='{L}').length")=='0','undo of 200');money()

PASTE="(()=>{const id=bprList()[0].id;bprPlace(id);if(!clip||tool!=='paste')return JSON.stringify({bad:TL.join('|')});const n=clipNeed().cr,ids=Object.keys(state.lots);let p;for(let i=0;i<40;i++){const s=bSpot(5,5,i);if(!s)break;p=clipPlan(new THREE.Vector3(...s.c),0);if(!p.bad)break;}if(!p||p.bad)return JSON.stringify({bad:p?p.bad:'no spot'});applyPaste(p);setTool('pick');return JSON.stringify({n,lot:Object.keys(state.lots).find(k=>!ids.includes(k))})})()"
@case
def blueprint():
    """he copies a lot on his friend's planet as a blueprint, places it there, and still has it at home"""
    start();L=b('bLot(5,5)');b(f"bRoom('{L}',0,0,4,4);bPut('{L}','mlampf',2.5,2.5);1");settle();n0=int(b('bprList().length'));b(f"window.TL=[];bprCopy('{L}');1");i=b('bprList()[0].id');ok(b(f"!!bprData('{i}')")=='true'and b('bprList().length')==str(n0+1),'the blueprint is not kept: '+b('TL.join("|")'));ok(b('STORE.lock')=='true','his own saves no longer rest')
    c0=int(a('bCr()'));r=json.loads(b(PASTE));say('   ',r);settle();ok('lot'in r and a(f"JSON.stringify([Object.values(state.walls).filter(w=>w.lot==='{r.get('lot')}').length,Object.values(state.items).filter(w=>w.lot==='{r.get('lot')}').map(w=>w.type)])")=='[16,["mlampf"]]','the copy at the host');ok(c0-int(a('bCr()'))==r.get('n'),f"it costs {c0-int(a('bCr()'))}, not {r.get('n')}");money();b('undo();1');settle();ok(a(f"!!state.lots['{r.get('lot')}']")=='false','undo');money()
    b('CO.home();1');until(b,"!COV.on&&!CO.role&&!flight&&!LND.on&&!STORE.lock",'true',100);ok(b(f"!!JSON.parse(STORE.raw.get('neon-orbit-bprints')).find(q=>q.id==='{i}')&&!!bprData('{i}')")=='true','it is gone at home');b(f"bprDel('{i}');1");out(False);start()
@case
def switches():
    """the switches in the friends' page, clicked: the ones I choose, one of them, everybody, off"""
    start(0,False);post('/size','1280,720');a("if(!fp)backHere();document.querySelector('#menuWrap').hidden&&openMenu();document.getElementById('menu').getAnimations().forEach(x=>x.finish());1");key('',['step',2]);time.sleep(.6);r=a("(()=>{const w=[...document.querySelectorAll('#menu button,#menu a')].find(e=>/friends/i.test(e.textContent)&&e.offsetParent);if(!w)return'';w.id='mfr';return 1})()");key('',['press','#mfr'],['step',2]);time.sleep(.8)
    for i,want in((1,1),(2,2),(0,0),(1,1)):r=key('',['press',f'.coBar button:nth-of-type({i+1})'],['step',1]);ok(r=='ok'and a('COB.see().mode')==str(want),f'switch {i}: {r} '+a('JSON.stringify(COB.see())'))
    time.sleep(.6);a('COB.allow("1",false);1');time.sleep(.6);ok(b('COB.may()')=='false','he may already');shot('','switch1');r=key('',['press','.coSeat .coKn'],['step',1]);ok(a('JSON.stringify(COB.see().who)')=='{"1":1}','the switch beside the name '+r);until(b,'COB.may()','true',6);ok(b('COB.may()')=='true','he may not');time.sleep(.6);shot('','switch2');a("closeMenu();1");post('/size','640,360')

@case
def remembered():
    """the host allows him once: next visit he may at once; somebody else with the same name may not; taken away = forgotten"""
    st="JSON.stringify((STORE.get('neon-orbit-friends-settings',{}).bw||[]).map(q=>q[0]))";gone=lambda:(b('COB.close();CO.home();1'),until(b,"!COV.on&&!flight&&!LND.on&&!ENG.cine&&!intro",'true',100),out(False),until(a,'CO.P.size','0',30))
    start(1,False);a("COB.allow('1',false);1");ok(a(st)=='[]','somebody is kept already: '+a(st));until(b,'COB.may()','false',6);a("COB.allow('1',true);1");own_=b('CO.S.u');u=a("CO.P.get('1').u");ok(u!=own_,'the host knows his own letters');ok(json.loads(a(st))==[u],'not kept: '+a(st));ok(u not in a('JSON.stringify(CO.see())')+a('JSON.stringify(COB.see())')+a('document.body.innerHTML'),'his letters can be read')
    gone();ok(visit(),'no second visit');out(False);ok(until(b,'COB.may()','true',10)and True,'he has to ask again');ok(b('COB.may()')=='true','he may not, the second time')
    gone();b("CO.S.u='zzzzzzzzzzzzzzzz';1");ok(visit(),'no third visit');out(False);time.sleep(5);ok(a("CO.P.get('1').u")!=u,'the same mark for other letters');ok(b('COB.may()')=='false','the name alone was enough')
    gone();b(f"CO.S.u='{own_}';1");ok(visit(),'no fourth visit');out(False);until(b,'COB.may()','true',10);a("COB.allow('1',false);1");ok(a(st)=='[]','not forgotten: '+a(st));until(b,'COB.may()','false',6);ok(b('COB.may()')=='false','he still may')
@case
def away():
    """the host is on another planet: B says so, the menu stays shut; when he is back it opens"""
    start(2,False);b("if(!fp)backHere();1");a("GOTO('mining');1");until(b,'CO.see().away','true',10);until(b,'!!fp&&!intro&&!dlg&&!fp.dive','true',10);time.sleep(1);b('window.TL=[];1');key('/b',['key','b']);time.sleep(.6);ok(b('COB.on+" "+!!fp')=='false true','the menu opened');ok('is away'in b('TL.join("|")'),'no word: '+b('TL.join("|")'));shot('/b','away')
    a("GOTO('nhome');ORB.hold=0;FRDlive(4);1");until(b,'CO.see().away','false',10);until(b,'COB.may()','true',12);key('/b',['key','b']);time.sleep(.6);ok(b('COB.on')=='true','B did not open the menu when he was back')

# a second guest: an empty frame in the host's page with wire.js alone (as SEATG in seats.js), who sends wishes. g2.w(changes, coins, {storage}, undo) → its number; g2.ans[number] = 0 or why not
G2="""(()=>{const W=window;if(W.g2&&W.g2.st==='open'&&CO.P.has(W.g2.id))return W.g2.id;const f=document.createElement('iframe');f.style.cssText='position:fixed;left:-9px;width:1px;height:1px';document.body.append(f);const w=f.contentWindow,L={},g=W.g2={f,st:'',id:null,n:0,ans:{},bi:null,hm:null};w.LINE_WIRE(L);
g.L=L.join(CO.see().code,{v:CO.V,n:'Kim',u:'kimkimkimkimkim0',l:{}},{state:(s,y)=>{g.st=s+(y?' '+y:'');if(s==='open'){g.id=g.L.id;g.L.send('r',{k:'want',d:1});}},welcome:()=>{},msg:(ch,m)=>{if(!m)return;if(m.k==='hi')g.id=m.d.id;if(m.k==='pl')g.L.send('r',{k:'here',d:1});if(m.k==='bi')g.bi={...(g.bi||{}),...m.d};if(m.k==='ch')for(const q of m.d.w||[])if(q[0]===g.id)g.ans[q[1]]=q[2]||0;}});
g.send=(k,d)=>g.L.send('r',{k,d});g.w=(c,cr=0,st={},u)=>{const n=++g.n;g.send('bw',{n,c,cr,st,...(u?{u}:{})});return n;};
/* the sum of what stands there now */g.h=(t,k)=>{const s=COB.textAt(t,k);return s===undefined?0:COB.sum(s);};
g.lot=(i,w=5,h=5)=>{const r=bSpot(w,h,i),k='Lk'+Math.random().toString(36).slice(2,8);g.k=k;return g.w([['lots',k,{c:r.c,ex:r.ex,w,h},0]],lotPrice(w,h));};
g.table=(lot,x,y,type='table')=>{const r={type,lot,i:Math.floor(x),j:Math.floor(y),l:0,gx:x,gy:y,rot:0};g.t=itemKeyFor(r);return g.w([['items',g.t,r,0]],ITEM_BY[type].price);};return 1;})()"""
def kim():
    a(G2);ok(until(a,"g2.st==='open'&&!!CO.P.get(g2.id)?.here",'true',20),'the second guest does not come in: '+a('JSON.stringify([g2.st,g2.id])'));a("g2.send('bo',1);1")
def ans(n,t=8):until(a,f"g2.ans[{n}]!==undefined",'true',t);return a(f"String(g2.ans[{n}])")
def kimgoes():a("g2.L.close&&g2.L.close();g2.f.remove();window.g2=null;1");until(a,'CO.P.size','1',30)
@case
def two():
    """two guests build at once: each on his lot, on one lot, the same sofa, the last coins, each his own undo, one may and the other not; one falls silent with something in his hands"""
    start();kim();ok(a('COB.see().who[g2.id]')=='1','the second may not build')
    # both at the same time, many times
    b('window.TL=[];1');a("(()=>{const V=c=>new THREE.Vector3(...c),p=V(bSpot(5,5,0).c);let i=1;/* well away from where the first one lays his */while(i<20&&p.angleTo(V(bSpot(5,5,i).c))*R<25)i++;return g2.lot(i)})()");L=b('bLot(5,5)');settle();ok(b(f"!!state.lots['{L}']")=='true','the lot of the first: '+b('TL.join("|")'));ok(ans(1)=='0','his lot: '+ans(1));K=a('g2.k');ok(b(f"!!state.lots['{K}']")=='true','the first guest does not see the lot of the second')
    c0=int(a('bCr()'));B0=[]
    for i in range(5):
        a(f"g2.table('{K if i%2 else L}',{i+.5},3.5,'chair');1");B0.append(b(f"bPut('{K if i%2 else L}','chair',{i+.5},.5)"))
    settle();n=a("String(Object.values(state.items).filter(r=>r.type==='chair').length)");ok(n=='10','stools of both: '+n+' '+a('JSON.stringify(g2.ans)'));p=int(a('ITEM_BY.chair.price'));ok(c0-int(a('bCr()'))==10*p,f"ten stools cost {c0-int(a('bCr()'))}, not {10*p}");money()
    # the same place at the same moment: one of them has it
    a(f"g2.table('{L}',2.5,2.5);1");k=b(f"bPut('{L}','table',2.5,2.5)");settle();n=a(f"String(Object.values(state.items).filter(r=>r.type==='table').length)");ok(n=='1','tables on one spot: '+n)
    # the same sofa
    s=b(f"bPut('{L}','sofa2',1.5,1.5)");settle();a(f"g2.send('bh',['items\\n{s}']);1");ok(until(b,f"COB.hm.get('items\\n{s}')===undefined?0:1",'1',5)or 1,'');time.sleep(.6);b(f"window.TL=[];startMove('{s}');1");ok(b('!!moving')=='false','both guests hold the sofa');ok('Kim has that'in b('TL.join("|")'),'no word: '+b('TL.join("|")'))
    a("g2.send('bh',[]);1");time.sleep(.8);b(f"startMove('{s}');1");time.sleep(.8);ok(b('!!moving')=='true','he cannot take it when it is free');n=a(f"String(g2.w([['items','{s}',null,g2.h('items','{s}')]],-1))");ok(ans(n)=='taken','the second takes away what the first holds: '+ans(n));b('bUp();1');settle();ok(a(f"!!state.items['{s}']")=='true','the sofa is gone')
    # each his own undo
    n=a(f"String(g2.table('{K}',2.5,1.5,'sofa2'))");ok(ans(n)=='0','his sofa: '+ans(n));q=a('g2.t');k=b(f"bPut('{K}','chair',4.5,4.5)");settle();b('undo();1');settle();ok(b(f"!!state.items['{q}']")=='true'and b(f"!!state.items['{k}']")=='false','undo of the first took something of the second')
    x=a(f"String(g2.w([['items','{q}',null,g2.h('items','{q}')]],-ITEM_BY.sofa2.price,{{}},{n}))");ok(ans(x)=='0','undo of the second: '+ans(x));x=a(f"String(g2.w([['items','{s}',null,g2.h('items','{s}')]],-ITEM_BY.sofa2.price,{{}},{n}))");ok(ans(x)=='bad','he undoes what is not his: '+ans(x));settle();money()
    # the last coins
    p=int(a('ITEM_BY.sofa2.price'));a(f"state.credits={p+10};1");time.sleep(5);settle();x=a(f"String(g2.table('{K}',3.5,3.5,'sofa2'))");b(f"if(state.credits>={p})bPut('{L}','sofa2',3.5,3.5);1");settle();ok(int(a('bCr()'))==10,'the last coins: '+a('bCr()'));n=a("String(Object.values(state.items).filter(r=>r.type==='sofa2').length)");ok(n=='2','sofas for the last coins: '+n);money();a('state.credits=50000;1')
    # only one of them may
    a("COB.mode(1);COB.allow('1',true);COB.allow(g2.id,false);1");time.sleep(.5);x=a(f"String(g2.table('{K}',1.5,4.5,'chair'))");ok(ans(x)=='no','the second builds without permission: '+ans(x));ok(b('COB.on')=='true','the menu of the first closed');b(f"bPut('{L}','chair',4.5,4.5);1");settle();money();a("COB.allow(g2.id,true);1")
    # silent, with something in his hands
    a(f"g2.send('bo',1);g2.send('bh',['items\\n{s}']);1");time.sleep(.8);ok(a(f"COB.hm.has('items\\n{s}')")=='true','not in his hands');time.sleep(9);ok(a(f"COB.hm.has('items\\n{s}')")=='false','it stays in the hands of one who is gone');b(f"startMove('{s}');1");time.sleep(.4);ok(b('!!moving')=='true','not free again');b('bUp();1');kimgoes();settle()
@case
def limits():
    """one wish brings no more than one step of honest building, a planet never holds more than others can load, a flood waits"""
    start();kim();a('CREATIVE=true;1');L=a("(()=>{const r=bSpot(8,8);begin();changed();state.lots.LL1={c:r.c,ex:r.ex,w:8,h:8};rebuild();commit();return 'LL1'})()");time.sleep(1)
    F=lambda n,o=0:f"Array.from({{length:{n}}},(_,q)=>{{q+={o};const i=q%8,j=(q>>3)%8,l=q>>6;return['floors',fk('LL1',i,j,l),{{lot:'LL1',i,j,l,style:'oak'}},0]}})"
    x=a("String(g2.w(Array.from({length:31},(_,i)=>{const r=bSpot(5,5);return['lots','Lz'+i,{c:r.c,ex:r.ex,w:5,h:5},0]})))");ok(ans(x)=='much','31 lots: '+ans(x))
    x=a("(()=>{const r=bSpot(20,20)||bSpot(3,3);return String(g2.w([['lots','Lbig',{c:r.c,ex:r.ex,w:32,h:32},0]]))})()");ok(ans(x)=='bad','a lot of 32 x 32: '+ans(x))
    S=lambda n,m:f"Array.from({{length:{n}}},(_,i)=>({{m:'dirt',w:1,s:0,f:.35,p:'A'.repeat({m}+i*4)}}))"
    x=a(f"String(g2.w([['*','paths',{S(7,80)},g2.h('*','paths')]]))");ok(ans(x)=='much','7 paths: '+ans(x));x=a(f"String(g2.w([['*','paths',{S(2,80000)},g2.h('*','paths')]]))");ok(ans(x)=='much','a path of 160,000 letters: '+ans(x))
    x=a("(()=>{const r=JSON.parse(JSON.stringify(state.water));r.rivers.push([[0,1,0,3],[.1,.99,0,3]]);return String(g2.w([['*','water',r,g2.h('*','water')]]))})()");ok(ans(x)=='bad','a new river: '+ans(x))
    # the whole planet: full up to the limit
    ok(a("(()=>{const W=n=>({c:Array.from({length:n},(_,i)=>['plines','pz'+i,{},0])}),k=state.plines;state.plines=Object.fromEntries(Array.from({length:2998},(_,i)=>['p'+i,{}]));const r=[COB.much(W(2)),COB.much(W(3)),COB.much({c:[['plines','p1',null,1]]})];state.plines=k;return JSON.stringify(r)})()")=='[false,true,false]','the planet can be filled up for good')
    ok(a("JSON.stringify([COB.much({c:Array.from({length:6000},(_,i)=>['floors','z'+i,{},0])}),COB.much({c:Array.from({length:6001},(_,i)=>['floors','z'+i,{},0])}),COB.much({c:Array.from({length:7900},(_,i)=>['floors','z'+i,null,1])})])")=='[false,true,false]','6000 records')
    # a flood: 12000 records in one go. They come slowly, the first guest still gets his answer, the host's frames go on
    ok(a("(()=>{const g={},w={c:Array(999)};let n=0;while(COB.pace(g,w))n++;return n})()")=='8','the flood does not wait')
    t=time.time();a(f"window.fx=[];for(let i=0;i<4;i++)fx.push(g2.w({F(64)}.map(q=>[q[0],q[1].replace('LL1','LL1'),{{...q[2],l:i}},0]).map(q=>[q[0],fk('LL1',q[2].i,q[2].j,q[2].l),q[2],0])));1");k=b("bPut('LL1','table',2.5,2.5)");settle(30);say('   256 floors of the second and a table of the first after',round(time.time()-t,1),'s',a('JSON.stringify(fx.map(n=>g2.ans[n]))'));ok(a(f"!!state.items['{k}']")=='true','the table of the first')
    a('CREATIVE=false;1');kimgoes()
@case
def third():
    """the guest builds from third person: the menu opens and closes, he stands where he was, still seen from behind"""
    start(2,False);b("if(!fp)backHere();1");until(b,'!!fp&&!intro&&!dlg&&!fp.dive','true',10)
    for tp in('true','false'):
        b(f"fp.tp={tp};fp.front=false;1");time.sleep(.4);until(b,'COB.may()','true',6);p=b('fp.p.toArray().map(x=>x.toFixed(2)).join()');key('/b',['key','b']);time.sleep(.6);ok(b('COB.on+" "+!fp')=='true true','B did not open the menu, tp '+tp);L=b(f"bLot(4,4,{int(tp=='true')})");k=b(f"bPut('{L}','table',2,2)");settle();money();ok(a(f"!!state.items['{k}']")=='true','no table')
        if tp=='true':shot('/b','third1')
        key('/b',['key','b']);time.sleep(.8);ok(b('!!fp&&!COB.on')=='true','B did not close the menu');ok(b('!!fp.tp')==tp,'the view is another: '+b('!!fp.tp'));q=b('fp.p.toArray().map(x=>x.toFixed(2)).join()');ok(p==q,f'he stands elsewhere: {p} / {q}');shot('/b','third2'if tp=='true'else'first2')

MOUSE="""(()=>{const W=window;W.mView=L=>{const F=LF.get(L),r=state.lots[L],V=THREE.Vector3;cam.f.copy(lp(F,r.w/2,r.h/2,0)).normalize();const ez=F.ez.clone();cam.f.applyAxisAngle(F.ex,3/R).normalize();cam.t.copy(ez).multiplyScalar(-1);cam.t.addScaledVector(cam.f,-cam.t.dot(cam.f)).normalize();cam.dist=20;cam.pitch=.95;flyTo=null;return 1;};
W.mPt=(L,i,j,h=.05)=>{camera.updateMatrixWorld();const v=lp(LF.get(L),i,j,h).clone().project(camera);return JSON.stringify([Math.round((v.x+1)/2*innerWidth),Math.round((1-v.y)/2*innerHeight)]);};
W.mCard=n=>{const b=[...document.querySelectorAll('.bmC')].find(b=>b.offsetParent&&(b.textContent||'').trim().startsWith(n));if(!b)return'';document.querySelectorAll('#mc').forEach(e=>e.removeAttribute('id'));b.id='mc';return 1;};return 1;})()"""
def pt(L,i,j,h=.05):return json.loads(b(f"mPt('{L}',{i},{j},{h})"))
def menu(kind):
    start();b(MOUSE);post('/b/size','1280,720'if kind=='belt'else'1100,680');T_=('item:radio','Radio')if kind=='belt'else('item:table','Table');b(f"BMN.set('{kind}');1");A=a('bLot(6,6)');settle();b(f"mView('{A}');1");key('/b',['step',12]);time.sleep(.4);b(f"mView('{A}');1");key('/b',['step',4]);c0=int(a('bCr()'))
    n=lambda t:int(a(f"Object.values(state.{t}).filter(r=>r.lot==='{A}').length"))
    def pick(word,name):
        if kind=='belt':
            b(('doAct("tool:wall");BELT.view="tool";BELT.key="";'if word[0]=='w'else"BELT.cat='house';BELT.room='living';BELT.view='room';BELT.key='';")+'renderTray();1');key('/b',['belt',40]);time.sleep(.5);shot('/b','belt-'+name[:3])
            q=b(f"(()=>{{const e=[...document.querySelectorAll('#beltLabels>*')].find(e=>e.textContent.startsWith('{name}')&&e.getBoundingClientRect().left>0&&e.getBoundingClientRect().right<innerWidth);if(!e)return'';const r=e.getBoundingClientRect();return JSON.stringify([Math.round(r.left+r.width/2),Math.round(r.top-28)])}})()")
            if q:key('/b',['click',*json.loads(q)],['belt',6])
            say('    on the belt',name,q or'not in sight: '+b("[...document.querySelectorAll('#beltLabels>*')].slice(0,9).map(e=>e.textContent.slice(0,16)).join('|')"),'tool',b('tool'))
            if b('tool')!=word.split(':')[0]or not q:b(f"doAct('{word}');renderTray();1");key('/b',['belt',10])
            return
        b("document.querySelectorAll('#mq').forEach(e=>e.removeAttribute('id'));[...document.querySelectorAll('.bmQ input[type=search]')].find(e=>e.getClientRects().length).id='mq';1");r=key('/b',['press','#mq']);ok(b("document.activeElement.id")=='mq','the search is not open '+r);b("document.activeElement.value='';1");key('/b',['type',name],['belt',8]);time.sleep(.5);ok(b(f"mCard('{name}')")=='1',kind+': no card '+name+' '+b("[...document.querySelectorAll('.bmC')].filter(e=>e.offsetParent).slice(0,6).map(e=>e.textContent.trim().slice(0,20)).join('|')"));r=key('/b',['press','#mc']);ok(r=='ok',r)
    pick(*T_);p=pt(A,2.5,2.5);key('/b',['move',p[0]-6,p[1]],['step',4],['click',*p],['step',4]);settle();ok(n('items')==1,f"{kind}: {n('items')} things by mouse, tool "+b('tool')+' '+b("TL.slice(-2).join('|')"));money()
    pick('wall:wbrik','Red brick');J_=min((1,5),key=lambda j:pt(A,2,j)[1]);q=pt(A,1,J_);r=pt(A,4,J_);key('/b',['step',3],['drag',*q,*r],['step',4]);settle();ok(n('walls')>=2,f"{kind}: {n('walls')} walls by mouse, tool "+b('tool')+' '+b("TL.slice(-2).join('|')"));money();shot('/b','menu-'+kind)
    # selecting, customizing, moving, storing, taking back
    key('/b',['key','Escape'],['step',3]);b("setTool('pick');1");p=pt(A,2.5,2.5,.5);key('/b',['click',*p],['step',4]);k=b("popSel?popSel.key:''");ok(k!='','the table is not selected');b("!CUZ.on&&cuzSet(true);1");key('/b',['step',4]);until(a,f"COB.hm.get('items\\n{k}')",'1',8)
    ok(a(f"COB.hm.get('items\\n{k}')")=='1','customized, but the host may take it');s=b("[...document.querySelectorAll('#pop button')].filter(e=>e.offsetParent).map(e=>Object.entries(e.dataset).map(q=>q.join(':')).join()).join(' ')");say('   in the panel:',s[:220])
    f0=a(f"JSON.stringify(state.items['{k}'])");b("(()=>{const e=[...document.querySelectorAll('#pop button')].filter(e=>e.offsetParent&&!e.classList.contains('on')&&Object.keys(e.dataset).some(k=>/^(fin|sty|lk|st|look|f)/i.test(k)));const x=e[2]||e[0];if(x)x.id='mc2';return e.length})()");r=key('/b',['press','#mc2'],['step',3]);settle();ok(a(f"JSON.stringify(state.items['{k}'])")!=f0,kind+': nothing customized '+r+' '+f0);b("cuzSet(false);closePop();setTool('pick');1")
    p=pt(A,2.5,2.5,.5);q=pt(A,3.5,3.5);key('/b',['drag',*p,*q],['step',4]);settle();ok(a(f"!state.items['{k}']")=='true'and n('items')==1,kind+': not moved by the mouse');money()
    for i in range(3):key('/b',['key','Control+z'],['step',2])
    settle();ok(n('items')==1 and n('walls')==0,f"{kind}: after three times Ctrl+Z {n('items')} things, {n('walls')} walls");money();key('/b',['key','Control+z'],['step',2]);settle();ok(n('items')==0 and int(a('bCr()'))==c0,f"{kind}: not all taken back: {n('items')}, {a('bCr()')} of {c0}")
@case
def menu_house():
    """the house menu, by real mouse: search, a table, walls, customizing, moving, Ctrl+Z"""
    menu('house')
@case
def menu_desk():
    """the workbench, by real mouse"""
    menu('desk')
@case
def menu_belt():
    """the conveyor belt menu"""
    menu('belt')

@case
def pulls():
    """a wall pulled, a lot made bigger and smaller, a lot with a house on it moved by the mouse, while the host builds next to it; each taken back"""
    start();b(MOUSE);post('/b/size','1100,680');L=b('bLot(5,5)');A=a('bLot(4,4,2)');settle();b(f"bRoom('{L}',1,1,4,4)");b(f"bPut('{L}','table',2,2)");b(f"bFloor('{L}',1,1,4,4,'fherr')");settle();n=lambda:a(f"JSON.stringify([state.lots['{L}'].w,state.lots['{L}'].h,...['walls','floors','items'].map(t=>Object.values(state[t]).filter(r=>r.lot==='{L}').length),Math.round(state.credits)])");n0=n();say('   ',n0)
    for what,js in(('a wall',f"PULL.mk.wall(wk('{L}',4,1,1,0),1)"),('the lot',f"PULL.mk.lot('{L}','px')"),('the lot smaller',f"PULL.mk.lot('{L}','nx')")):
        k=-1 if'smaller'in what else 1;r=b(f"(()=>{{const P=PULL.go({js},{k});const r=(P.k!=null?P.k:'')+' '+(P.why||'');PULL.end(P);return r}})()");a(f"bPut('{A}','chair',{1+k},1)");settle();say('   ',what,r,n());ok(n()!=n0,what+' not pulled: '+r);money();c=int(a('bCr()'));b('undo();1');settle();x=json.loads(n());ok(x[:5]==json.loads(n0)[:5],what+' not taken back '+str(x)+' '+n0);money();b("closePop();deselectLot&&deselectLot();1")
    c0=json.loads(a(f"JSON.stringify(state.lots['{L}'].c)"));b(f"setTool('pick');mView('{L}');selLot='{L}';showArrows();1");key('/b',['step',4]);b(f"mView('{L}');selLot='{L}';showArrows();1");key('/b',['step',2]);p=pt(L,2.5,2.5,.35);b('window.TL=[];1');key('/b',['move',*p],['down',*p]);d=b("drag?drag.type:'-'")
    for x in(20,60,120,190):key('/b',['move',p[0]+x,p[1]-10])
    until(a,f"COB.hm.get('lots\\n{L}')",'1',8);ok(a(f"COB.hm.get('lots\\n{L}')")=='1','the host may pull the same lot, '+d);a(f"bPut('{A}','table',2,3)");key('/b',['up',p[0]+190,p[1]-10],['step',3]);settle();c1=json.loads(a(f"JSON.stringify(state.lots['{L}'].c)"));say('   dragged:',d,b("TL.join('|')"));ok(c0!=c1,'the lot did not move');money();b('undo();1');settle();ok(json.loads(a(f"JSON.stringify(state.lots['{L}'].c)"))==c0,'the lot is not back')
@case
def closed():
    """the host closes his planet while the guest builds and holds a sofa: the guest flies home, the sofa stands where it was, the host keeps everything"""
    start();L=b('bLot(5,5)');k=b(f"bPut('{L}','sofa2',2,2)");settle();y=a(f"bPut('{L}','chair',4,1)");settle();b(f"startMove('{k}');1");time.sleep(.6);a('CO.shut();1');until(b,'COB.on','false',15);until(b,"!COV.on&&!CO.role&&!flight&&!LND.on&&!!fp",'true',120);ok(a(f"!!state.items['{k}']")=='true','the sofa is gone at the host');ok(a('COB.bs.size+COB.hm.size+undoStack.filter(q=>q[0]!="~"&&q[0]!="{").length')=='0','something is left over');ok(b("moving?1:0")=='0'and b('CREATIVE===false&&COB.real===null')=='true','something is left over at the guest');out(False)
    # alone again: undo is as it was
    x=a(f"bPut('{L}','table',4,4)");a('undo();1');ok(a(f"!!state.items['{x}']")=='false','undo when alone');a('redo();1');ok(a(f"!!state.items['{x}']")=='true','redo when alone');a('undo();undo();1');ok(a(f"!!state.items['{y}']+' '+!!state.items['{k}']")=='false true','a step from the time with friends, undone afterwards')

def look():
    say('   guest:',b('JSON.stringify([COB.stat(),TL.slice(-5)])')[:900]);say('   host:',a('JSON.stringify([COB.stat(),COB.see(),TL.slice(-5),CO.home1()])')[:900])
if __name__=='__main__':
    if 'setup'in _n:setup();a('FRDlive(0)')
    if __import__('os').environ.get('SLOW'):both('Object.assign(LINE_WIRE,{ms:150,jit:90,loss:.08,bps:3e5});1');say('a slow line')
    a(H);b(H);live(1);bad=[];B0=None
    if b('COV.on')!='true':B0=before();json.dump(B0,open('/tmp/co-before'+str(P)+'.json','w'))
    for n in NAMES or C:
        if n=='home':continue
        BAD.clear();say(n,'·',C[n].__doc__.split('\n')[0]);t=time.time()
        try:C[n]();n=='closed'or settle()
        except Exception as e:ok(False,repr(e)[:400])
        if BAD:look()
        if not errs():BAD.append('page errors')
        say('  ',n,'OK'if not BAD else 'WRONG',f'({time.time()-t:.0f} s)');bad+=[n]*bool(BAD)
    if not NAMES or 'home'in NAMES:
        B0=B0 or json.load(open('/tmp/co-before'+str(P)+'.json'));say('home');b('CO.home()');after(B0)or bad.append('home')
    still();say('ALL OK'if not bad else'NOT: '+' '.join(bad))
