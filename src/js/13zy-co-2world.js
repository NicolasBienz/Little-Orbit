/* ---------- playing with friends: the planet as a parcel, and what changes on it (13zy-co-2world) ----------
   THE HOST keeps the text of every record as his guests have it (T: table → key → JSON). A look goes round all of them, some hundred a frame (and over everything at once after commit()); what reads differently goes to everybody as 'ch' {n number, c [[table, key, record or null]...]}. So it doesn't matter who changed
     something, or how: building, chopping, a crop, a door's colour. Tables: TAB; the rest of the planet (water, paths, wild, size, name…) stands under '*' (ONE); his own rocket, cars somebody drives (tmp) and what is his own business (purse, storage, pins) are left out.
     Fields that change all the time by themselves (QUIET) count only every 20 s. A guest's 'want' gets the parcel 'pl' {n the number of the last change in it, h which planet, t tables, s its sky}. While the host is somewhere else his planet comes from his save; when he's back the look finds what's new.
   THE GUEST: COW.open(parcel) → a clean state (everything from outside is untrusted: unknown kinds, wild numbers, texts with anything of a page in them are dropped), COW.sk = the host's sky (its year, days and weather are laid into his own by 13zy-co-3visit; 'sky' keeps it right while the host sleeps), 'ch' wait in COW.wait until the ones before them are there (a small message overtakes a big one).
     Changes are written into the records he has (whoever holds one keeps it) and only what's touched is drawn anew. Then a look like the host's goes round and puts back whatever his own game changed or added (COW.free = kinds that are his own). COW.calm(key, ms): leave that record alone for a moment (a wish is on its way, 5use).
   Tests: tools/friends/world.js. */
var COW={OK:{},free:new Set(['wreck']),wait:new Map(),ack:[],next:0,ready:0,T:null,heals:0,sent:0,restless:new Map(),quiet:null,on:{}};
{
const V3=THREE.Vector3,C=CO.C,TAB=['lots','walls','floors','items','doors','windows','bridges','fills','plines'],ONE=['v','plv','size','theme','name','water','lush','lushV','nature','loose','plants','slowV','ctV','level','grid','paths','wild','landing','tuck','wplk'],HOUSE=new Set(['walls','floors','doors','windows']);
/* what a kind changes by itself all the time */
const QUIET=COW.quiet={fbatt:['e'],fireplace:['fb']};
/* not part of the planet: rockets, a car somebody drives, the board he's riding. A wild thing as it grew (12p5) neither: each game works it out from state.wild, wherever its player is */
const own=r=>!r||r.type==='wreck'||r.tmp||!!BOARD.ride&&BOARD.ride.rec===r;
const textOf=(t,r,all)=>{if(t==='*')return JSON.stringify(r);if(r==null||t==='items'&&(own(r)||WCL.grown(r)))return undefined;const q=!all&&t==='items'&&QUIET[r.type];if(!q)return JSON.stringify(r);const c={...r};for(const f of q)delete c[f];return JSON.stringify(c);};
/* ================= the host ================= */
let T=null,B=null,seq=0,out=[],at=null,full=0,slow=0;
const src=()=>{try{return!flight&&state&&here()===CO.hid0?state:null;}catch(e){return null;}};
const saved=()=>{try{const h=CO.hid0;return h==='nhome'?WORLDS.nhome&&WORLDS.nhome.load():slotState(homeSlot);}catch(e){return null;}};
/* a record that was looked at: different from what the guests have? Many times in a row: then only now and then */
const hand=COW.hand=k=>!!moving&&moving.copy==null&&(moving.key===k||(moving.seats||[]).some(q=>q[0]===k));/* the thing being moved still counts as where it was */
const see1=(t,k,r,all)=>{const M=T.get(t),o=M.get(k);/* a car he drives goes over with him (13zy-co-4people2-car), and once it stands again as it stands */if(!all&&t==='items'&&o!==undefined&&CAR.on&&CAR.on.rec===r)return;const s=textOf(t,r,1);if(s===o||s===undefined&&t==='items'&&hand(k))return;
  if(!all&&s!==undefined&&o!==undefined&&t==='items'&&QUIET[r.type]&&textOf(t,r)===textOf(t,JSON.parse(o)))return;
  if(!all&&t==='items'&&o!==undefined&&s!==undefined){const n=performance.now();let b=B.get(k);if(!b||n-b.t>2e4)B.set(k,b={n:0,t:n,l:0});if(++b.n>14){if(b.n===15)COW.restless.set(k,r.type);if(n-b.l<5000)return;}b.l=n;}
  if(s===undefined)M.delete(k);else M.set(k,s);out.push([t,k,s===undefined?null:JSON.parse(s)]);};
const whole=(st,all)=>{if(st===state)WCL.sync();for(const t of TAB){const M=T.get(t),X=st[t]||{};for(const k in X)see1(t,k,X[k],all);if(M.size)for(const k of[...M.keys()])if(!(k in X)||t==='items'&&own(X[k]))see1(t,k,undefined,1);}for(const k of ONE)see1('*',k,st[k],all);};
/* a bit of it a frame */
function*round(){for(;;){let n=0;const st=src();if(!st){yield;continue;}WCL.sync();for(const t of TAB){const M=T.get(t),X=st[t]||{};for(const k of Object.keys(X)){if(k in X)see1(t,k,X[k]);if(++n>=260){n=0;yield;if(src()!==st)break;}}if(src()!==st)break;for(const k of[...M.keys()])if(!(k in X))see1(t,k,undefined,1);}if(src()===st)for(const k of ONE)see1('*',k,st[k]);yield;}}
/* w: what became of the guests' wishes (13zy-co-8build), in the same row as the changes */const send=()=>{if(!out.length&&!COW.ack.length)return;const c=out,w=COW.ack;out=[];COW.ack=[];seq++;COW.sent+=c.length;for(const p of CO.P.values())if(p.w)CO.send('ch',w.length?{n:seq,c,w}:{n:seq,c},{to:p.id});};
const begin=()=>{if(T)return;T=new Map(['*',...TAB].map(t=>[t,new Map()]));B=new Map();seq=0;out=[];at=round();const st=src()||saved();if(st)whole(st,1);out=[];};
COW.end=()=>{T=B=at=null;out=[];COW.ack=[];anew();COW.ready=0;COW.T=null;COW.sk=null;L=null;};
COW.pack=()=>{begin();const st=src();if(st){whole(st,1);send();}const t={};for(const[n,M]of T){const o=t[n]={};for(const[k,s]of M)o[k]=JSON.parse(s);}return{n:seq,h:CO.hid0,t,s:skyNow()};};
CO.kind('want',{from:'any',calm:8000,clean:()=>1,do:(d,by)=>{if(CO.role!=='host')return;const p=CO.P.get(by);if(!p)return;const o=COW.pack();p.w=1;CO.send('pl',o,{to:by});}});
/* ================= its sky ================= the ring it goes round on, how fast it turns, the host's clock with what he has slept */
const skyNow=()=>({i:ORB_ORDER.indexOf(CO.hid0),R:ORB_R[CO.hid0]||20,d:ORB_DAY[CO.hid0]||480,t:profile.skyT||0});
let st0=null;const skySend=()=>{const s=JSON.stringify(skyNow());if(s!==st0){st0=s;CO.send('sky',skyNow(),{all:1});}};
const skyOk=s=>{s=C.obj(s);return s?{i:C.int(s.i,0,ORB_ORDER.length-1),R:C.num(s.R,4,400,40),d:C.num(s.d,60,3600,480),t:C.num(s.t,0,1e10)}:null;};
CO.kind('sky',{from:'host',clean:skyOk,do:s=>{if(COW.sk)Object.assign(COW.sk,{t:s.t,d:s.d});}});
/* ================= cleaning what comes in ================= */
const KEY=/^[\w|,.:;~+\-#@^ /]{1,90}$/,vec=(a,n=3)=>Array.isArray(a)&&a.length>=n&&a.every(x=>typeof x==='number'&&isFinite(x))?a:null,unit=a=>{if(!vec(a))return null;const l=Math.hypot(a[0],a[1],a[2]);return l>.05&&l<50?Math.abs(l-1)<2e-5/* five decimals are what the game writes: such a one stays as it is */?a.slice(0,3):[a[0]/l,a[1]/l,a[2]/l]:null;};
const has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k),tile=v=>Number.isFinite(v)&&Math.abs(v)<=90,lv=v=>v==null||Number.isInteger(v)&&v>=-1&&v<=20;
/* how big something may be. A wall's bricks, a belt's steps, the treads of a stair are made one by one: a size out of all proportion (a broken save, a bad joke) would keep this game busy for ever. All of these are wider than what the game itself builds.
   least and most; what isn't a number goes. DO: fields that hold one in most things: a text like '1e9' or [1e9] counts as one in a sum too */
const fin=Number.isFinite,cut=(r,T)=>{for(const k in T){const v=r[k];if(v==null)continue;if(!fin(v))delete r[k];else if(v<T[k][0])r[k]=T[k][0];else if(v>T[k][1])r[k]=T[k][1];}},X4=[-4,4],H9=[-120,240],GR=[-9,99],W4=[-400,400];
const IT={y:H9,hy:H9,gx:GR,gy:GR,i:GR,j:GR,rot:[-1e4,1e4]},DO={rw:[.1,40],rd:[.1,40],ht:[0,20],ov:[0,4],len:[.02,250],ln:[.02,100],off:[-60,60],eh:[-4,60],rh:[-4,60],w:W4,h:W4,hh:W4,d:W4,R:W4},NUL={};
const loose=r=>{for(const k in DO){const v=r[k];if(typeof v==='object'&&v!==null||typeof v==='string'&&v.trim()&&fin(+v))delete r[k];else if(typeof v==='number'){NUL.v=v;cut(NUL,{v:DO[k]});if(NUL.v!==v)r[k]=NUL.v;}}};
/* a belt's way: [across, along, height, …] in squares */
const belt=q=>{q=C.obj(q);if(!q||!Array.isArray(q.P)||!q.P.length||q.P.length>500)return false;let L=0,o=null;for(const p of q.P){if(!Array.isArray(p)||!fin(p[0])||!fin(p[1])||!fin(p[2])||Math.abs(p[0])>400||Math.abs(p[1])>400||Math.abs(p[2])>60)return false;if(o)L+=Math.hypot(p[0]-o[0],p[1]-o[1]);o=p;}cut(q,{w:[.1,8]});if(q.c!=null&&!vec(q.c,2))delete q.c;return L<=3000;};
const fits={lots:r=>{r.c=unit(r.c);r.ex=vec(r.ex);if(r.hs!==undefined){if(!C.obj(r.hs))delete r.hs;else for(const k in r.hs){const v=r.hs[k];if(!fin(v)||!/^\d{1,2},\d{1,2}$/.test(k))delete r.hs[k];else if(v<LEVEL.MIN||v>LEVEL.MAX)r.hs[k]=v<0?LEVEL.MIN:LEVEL.MAX;}}return r.c&&r.ex&&Number.isInteger(r.w)&&Number.isInteger(r.h)&&r.w>0&&r.h>0&&r.w<=32&&r.h<=32;},
  walls:r=>{if(typeof r.lot!=='string'||!tile(r.i)||!tile(r.j)||!lv(r.l)||!(has(WALL_BY,r.style)||typeof WL_OLD!=='undefined'&&has(WL_OLD,r.style)))return false;cut(r,{a:[0,6],b:[0,6],h:[0,6]});if((r.b??6)-(r.a||0)<.4)return false;if(r.d!=null&&!(Number.isInteger(r.d)&&r.d>=0&&r.d<=4))return false;/* a curve: half its chord, how far this piece bends, how far all of it, which piece of how many */if(r.d===4){const c=r.cv;return!!vec(c)&&Math.abs(c[0])<=12&&Math.abs(c[1])<=12&&Math.abs(c[2])<=3.2&&Math.abs(c[3]||0)<=3.2&&(c[5]||0)<=400;}return true;},
  floors:r=>typeof r.lot==='string'&&tile(r.i)&&tile(r.j)&&lv(r.l)&&has(FLOOR_BY,r.style),
  items:r=>{if(!has(ITEM_BY,r.type)||r.type==='wreck'||r.tmp)return false;if(r.p!==undefined){r.p=unit(r.p);if(!r.p)return false;}if(r.f!==undefined&&!vec(r.f))delete r.f;if(!r.lot&&!r.p)return false;/* out on the ground everything faces somewhere */if(!r.lot&&!r.f)r.f=basisAt(new THREE.Vector3(...r.p))[0].toArray();if(r.lot&&typeof r.lot!=='string')return false;if(!lv(r.l)){if(r.lot)return false;delete r.l;}for(const k of['sz','sc'])if(r[k]!==undefined)r[k]=C.num(r[k],.02,12,1);cut(r,IT);loose(r);return r.path===undefined||belt(r.path);},
  doors:r=>{cut(r,{x:X4});return has(DOOR_BY,r.type);},windows:r=>{cut(r,{x:X4,y:[-9,60],w:[.05,9],h:[.05,40]});return has(WIN_BY,r.type);},
  bridges:r=>{/* its bends: where along it, up, sideways, turned (13zy-sky-edit) */if(r.m!==undefined){let t=0;if(!Array.isArray(r.m)||r.m.length>60||!r.m.every(q=>Array.isArray(q)&&fin(q[0])&&q[0]>t+1e-3&&q[0]<.9995&&(t=q[0])&&[1,2,3].every(i=>q[i]==null||fin(q[i]))&&Math.abs(q[1]||0)<=60&&Math.abs(q[2]||0)<=60&&Math.abs(q[3]||0)<=80))delete r.m;}return typeof r.a==='string'&&typeof r.b==='string';},
  fills:r=>{const e=q=>{q=C.obj(q);return!!q&&typeof q.lot==='string'&&[0,1,2,3].includes(q.edge);};return e(r.a)&&e(r.b)&&Array.isArray(r.levels)&&r.levels.length>0&&r.levels.length<=21&&r.levels.every(l=>l!=null&&lv(l));},
  /* power lines (13zx-pline-0core) */plines:r=>{const id=v=>typeof v==='string'&&KEY.test(v),end=e=>{if(e==null)return null;e=C.obj(e);if(!e||!['l','i','p'].includes(e.k)||!(e.p=unit(e.p))||!vec(e.f)||!id(e.k==='i'?e.i:e.l))throw 0;e.y=C.num(e.y,-2,200,0);if(e.w!==undefined&&!id(e.w)||e.m!==undefined&&!(e.m=unit(e.m))||e.q!==undefined&&!(Array.isArray(e.q)&&id(e.q[0])&&Number.isFinite(e.q[1]))||e.r!==undefined&&!Number.isFinite(e.r))throw 0;return e;};if(!has(PLINE.S,r.s)||!Array.isArray(r.n)||r.n.length>400)return false;r.a=end(r.a);r.b=end(r.b);return r.n.every(n=>unit(n))&&r.n.length+(r.a?1:0)+(r.b?1:0)>1;}};
const rec1=(t,k,r)=>{if(typeof k!=='string'||!KEY.test(k)||k in{}/* named like something every object has */)return undefined;if(r===null)return null;r=C.val(r,t==='lots'?20000:3000,7);if(!C.obj(r))return undefined;try{return fits[t](r)?r:undefined;}catch(e){return undefined;}};
const lakes=w=>{w=C.obj(w);if(!w)return null;const ok=(a,a0,m)=>vec(a,4)&&unit(a)&&a[3]>=a0&&a[3]<=m,L=q=>Array.isArray(q)?q:[];let n=0;return{...w,v:C.int(w.v,1,9,6),lakes:L(w.lakes).filter(a=>ok(a,.05,120)).slice(0,80),rivers:L(w.rivers).filter(r=>Array.isArray(r)&&r.length>1&&r.length<=80&&r.every(a=>ok(a,0,40))&&(n+=r.length)<=900).slice(0,80)};};
/* painted paths: a stroke's points are one text (12w8), once round a big planet 20,000 letters, more than a text may have otherwise */
const strokes=v=>{if(!Array.isArray(v))return undefined;const o=[];let n=0;for(let s of v.slice(0,2000)){s=C.obj(s);const p=s&&s.p;if(typeof p!=='string'||p.length>90000||!/^[A-Za-z0-9+/]+={0,2}$/.test(p)||(n+=p.length)>3e6)continue;s=C.val({...s,p:''},60,3);if(!C.obj(s)||!fin(s.w))continue;cut(s,{w:[.05,30],f:[0,1]});s.p=p;o.push(s);}return o;};
const one1=(k,v)=>{if(!ONE.includes(k))return undefined;if(v===null||v===undefined)return null;if(k==='paths')return strokes(v);v=C.val(v,60000,7);if(v===undefined)return undefined;switch(k){case'size':return C.num(v,8,400,20);case'theme':return['earth','cyber','desert','noir'].includes(v)?v:'earth';case'name':return C.txt(v,24)||'Planet';case'water':return lakes(v)||undefined;case'landing':return unit(v)||undefined;case'wild':{const w=C.obj(v);if(!w||!Array.isArray(w.k)||w.k.length<3||!w.k.every(Number.isFinite)||!Number.isFinite(w.s))return undefined;const x={};for(const c in C.obj(w.x)||{})if(/^[0-9a-z]{1,6}$/.test(c)&&typeof w.x[c]==='string')x[c]=w.x[c];return{...w,x};}case'tuck':return C.obj(v)||undefined;default:return typeof v==='number'||typeof v==='string'?v:undefined;}};
/* the parcel → {st the planet, n, h, s}, or null */const MOST={lots:400,doors:6000,windows:9000,bridges:600,fills:600,plines:3000};
COW.open=d=>{d=C.obj(d);const t=d&&C.obj(d.t);if(!t||!Number.isInteger(d.n))return null;const st={v:2,items:{},lots:{},walls:{},floors:{},doors:{},windows:{},storage:{},bridges:{},fills:{},plines:{},water:{v:6,lakes:[],rivers:[]}};let n=0;
  const o=C.obj(t['*'])||{};for(const k of ONE)if(Object.hasOwn(o,k)){const v=one1(k,o[k]);if(v!=null)st[k]=v;}if(!st.size)return null;
  for(const q of TAB){const M=C.obj(t[q])||{},K=Object.keys(M);if(K.length>(MOST[q]||6e4))return null;for(const k of K){if(++n>60000)return null;const r=rec1(q,k,M[k]);if(r)st[q][k]=r;}}
  for(const q of['walls','floors','items'])for(const k in st[q])if(st[q][k].lot&&!st.lots[st[q][k].lot])delete st[q][k];
  const s=skyOk(d.s)||{i:2,R:st.size/2,d:480,t:0};st.nature=st.nature||1;st.loose=st.loose||1;st.friend=1;st.visit='friend';st.savedAt=1;st.credits=0;WX=st.wild?{...st.wild.x}:{};return{st,n:d.n,h:d.h==='home'?'home':'nhome',s};};
CO.kind('ch',{from:'host',clean:d=>{d=C.obj(d);if(!d||!Number.isInteger(d.n)||!Array.isArray(d.c)||d.c.length>30000)return null;const c=[];for(const q of d.c){if(!Array.isArray(q)||q.length<2)continue;const[t,k,r]=q;if(t==='*'){const v=one1(k,r);if(v!==undefined)c.push(['*',k,v]);}else if(TAB.includes(t)){const v=rec1(t,k,r??null);if(v!==undefined)c.push([t,k,v]);}}/* the answers to his wishes come first, a row of their own: they aren't lost when what waits is squeezed */const w=COB.acks(d.w);if(w&&w.length)c.unshift(['w',''+d.n,w]);return{n:d.n,c};},do:d=>{if(d.n<COW.next||COW.wait.has(d.n))return;COW.wait.set(d.n,d.c);if((COW.many+=d.c.length)>4e4+2*COW.sq||++COW.got>600)squeeze();}});
/* they wait while he flies and lands, and while his window is covered: then for hours. Of numbers in a row only the newest of each record is kept, with the last number. A mountain of different ones isn't a planet any more */
const NIL=[],squeeze=()=>{let M=new Map(),was=null,all=0;COW.got=0;const lay=()=>{if(M.size)COW.wait.set(was,[...M.values()]);all+=M.size;M=new Map();};for(const n of[...COW.wait.keys()].sort((a,b)=>a-b)){if(was!==null&&n!==was+1)lay();for(const q of COW.wait.get(n)){const k=q[0]+'\n'+q[1];M.delete(k);M.set(k,q);}COW.wait.set(n,NIL);was=n;}lay();COW.many=COW.sq=all;if(all>2e5||COW.wait.size>2e5)CO.hang('bad');};
/* a visit begins or is over: its numbers count from the start again */const anew=()=>{COW.wait.clear();COW.next=COW.many=COW.sq=COW.got=0;};
/* ================= the guest: changes ================= */
let L=null;/* what stands here when all is right: table → key → text */
const redo=new Set(),lotRedo=new Set(),learn=new Set(),calm=new Map();let house=0,sky1=0,fill1=0,big=0,wet=0,path1=0,line1=0,mark=0,com=0,heal=null,busy=0;
/* asked just before the guest changes something himself. What stands here isn't learnt yet (he has only just landed)? Then what the host said about it is kept, or his own change would be learnt as the truth */
const said=new Map();COW.calm=(k,ms=2500)=>{calm.set(k,performance.now()+ms);const r=state.items[k],q='items\n'+k;if(r&&(!L||learn.has(q))&&!said.has(q)){const s=textOf('items',r);if(s!==undefined)said.set(q,s);}};
/* the friends' rockets: nothing wild stands in them. One has come or gone: the cells round it are worked out again */
{const V=a=>new V3(...a).normalize(),all=()=>CO.role?[...CO.P.values()].filter(p=>p.rk).map(p=>V(p.rk.p)):[];let was=[],late=0;
 WCL.no=st=>(CO.role==='guest'?st.visit==='friend':CO.role==='host'&&(st.visit||'home')===CO.hid0)?all().map(d=>[d,4.45]):[];
 const look=()=>{if(!state||flight||LND.on){late=1;return;}late=0;const L=all(),far=(d,M)=>!M.some(e=>e.distanceTo(d)*R<.5),D=[...L.filter(d=>far(d,was)),...was.filter(d=>far(d,L))];was=L;for(const d of D)try{WCL.round(d,6);}catch(e){console.error('friends wild',e);}};
 for(const e of['rk','leave','there','end'])CO.when(e,look);CO.tick.push(()=>{if(late)look();});}
/* the planet he stands on is this one from now on */
COW.live=(n)=>{COW.next=n+1;COW.many=0;for(const[k,c]of[...COW.wait])if(k<=n)COW.wait.delete(k);else COW.many+=c.length;redo.clear();lotRedo.clear();learn.clear();said.clear();calm.clear();house=sky1=fill1=big=wet=path1=line1=mark=com=0;L=null;heal=null;COW.ready=1;};
const LABEL=new Set(['rs','rn','bz','bn','lb','n','name','rm','sale','owner']);
const into=(o,r)=>{for(const k of Object.keys(o))if(!(k in r))delete o[k];return Object.assign(o,r);};
/* what's gone of the wild things, as the host has it (cell → numbers, 12p5) */
let WX={};const wildX=b=>{const a=state.wild.x||{},D=[...new Set([...Object.keys(a),...Object.keys(b)])].filter(c=>a[c]!==b[c]);if(D.length){state.wild.x={...b};for(const c of D)WCL.again(parseInt(c,36));}return D.length;};
const put=(t,k,r)=>{
  if(t==='*'){const o=state[k],s=JSON.stringify(r),was=JSON.stringify(o);if(s===was||r===null&&o===undefined)return;
    if(k==='wild'){WX=r&&r.x||{};if(!o||!r||o.s!==r.s||o.k.join()!==r.k.join()){big=1;if(r)state.wild={...r,x:{...WX}};else delete state.wild;return;}wildX(WX);return;}
    if(r===null)delete state[k];else state[k]=r;if(k==='size'||k==='theme')big=1;else if(k==='water')wet=1;else if(k==='paths')path1=1;else if(k==='name'&&WORLDS.friend)WORLDS.friend.name=r;return;}
  const M=state[t]||(state[t]={}),o=Object.hasOwn(M,k)?M[k]:undefined;
  if(t==='items'){if(k==='myrocket'||own(o)&&o)return;if(r===null){if(k.startsWith('wz'))WCL.back(k);else if(o){delete M[k];redo.add(k);}return;}if(o&&JSON.stringify(o)===JSON.stringify(r))return;const old=o&&{...o};M[k]=o?into(o,r):r;const f=COW.on[r.type];if(old&&f&&old.type===r.type&&objs.items.has(k)){try{if(f(k,M[k],old)===true)return;}catch(e){console.error('friends',r.type,e);}}redo.add(k);return;}
  /* a window's wings, a door that stays open: nothing to build */if((t==='windows'||t==='doors')&&o&&r&&COW.on[t]){if(JSON.stringify(o)===JSON.stringify(r))return;const old={...o};into(o,r);if(COW.on[t](k,o,old)===true)return;}
  if(HOUSE.has(t)&&!mark){mark=1;try{if(!LND.on&&!LND.q.length)houseMark();}catch(e){}}
  if(t==='lots'){if(r===null){delete M[k];lotRedo.add(k);return;}if(!o&&Object.keys(M).length>=MOST.lots)return;const lab=o&&[...new Set([...Object.keys(o),...Object.keys(r)])].every(q=>LABEL.has(q)||JSON.stringify(o[q])===JSON.stringify(r[q]));M[k]=o?into(o,r):r;if(!lab)lotRedo.add(k);return;}
  if(r===null)delete M[k];else M[k]=o?into(o,r):r;if(t==='bridges')sky1=1;else if(t==='fills')fill1=1;else if(t==='plines')line1=1;else house=1;};
/* draw what those changes touched: the big things at once, the rest a few milliseconds a frame */
const item1=k=>{const r=state.items[k];if(objs.items.has(k))removeObj('items',k);if(r&&has(ITEM_BY,r.type)&&(!r.lot||LF.has(r.lot)))addObj('items',k,r);};
const lots1=()=>{const S=new Set(lotRedo);lotRedo.clear();for(const id of S){const r=state.lots[id];if(r)LF.set(id,prepLot(r));else LF.delete(id);}DMV=(DMV||0)+1;roomCache=new Map();WTL=null;
  for(const id of S){removeObj('lots',id);if(state.lots[id])addObj('lots',id,state.lots[id]);}
  for(const kind of['walls','floors','items']){const O=objs[kind],X=state[kind];for(const k of[...O.keys()]){const r=X[k];if(!r||S.has(r.lot))removeObj(kind,k);}for(const k in X)if(S.has(X[k].lot)&&LF.has(X[k].lot)&&(kind!=='items'||has(ITEM_BY,X[k].type)))addObj(kind,k,X[k]);}
  uploadLots();rebuildPicks();sky1=1;fill1=1;house=0;};
const sure=(n,f)=>{try{f();}catch(e){console.error('friends: '+n,e);}};
const draw=ms=>{const t0=performance.now();let did=0;/* all of it anew: not again and again */if(big&&t0-(COW.bigT||-1e9)<4000&&COW.bigN>2)return;if(big){COW.bigN=t0-(COW.bigT||-1e9)<2e4?(COW.bigN||0)+1:1;COW.bigT=t0;big=0;sure('level',applyLevel);sure('rebuild',rebuild);redo.clear();lotRedo.clear();house=sky1=fill1=wet=path1=line1=mark=0;com=1;return;}
  if(lotRedo.size){sure('lots',lots1);did=1;}if(house){house=0;sure('house',houseRedo);did=1;}mark=0;if(wet){wet=0;sure('water',()=>{uploadWater();shoreMesh();});did=1;}if(sky1){sky1=0;sure('bridges',rebuildSky);did=1;}if(fill1){fill1=0;sure('fills',rebuildFills);did=1;}if(path1){path1=0;sure('paths',pathSync);did=1;}if(line1){line1=0;did=1;/* drawn at the commit */}
  for(const k of redo){redo.delete(k);try{item1(k);}catch(e){console.error('friends',k,e);}did=1;if(performance.now()-t0>ms)break;}if(did)com=1;};
/* a thing that can't be drawn at all is left out, here and in what the healing goes by */
{const f0=addObj;addObj=function(t,k,r){if(!COW.ready||!state||state.visit!=='friend'||CO.role!=='guest')return f0.apply(this,arguments);try{return f0.apply(this,arguments);}catch(e){console.error('friends: left out',t,k,r&&r.type||r&&r.style,e);if(state[t])delete state[t][k];if(L&&L.get(t))L.get(t).delete(k);}};}
/* ================= the guest: nothing of his own game may change it ================= */
const text=(t,k)=>t==='*'?JSON.stringify(state[k]):JSON.stringify((state[t]||{})[k]);
const know=(t,k)=>{const M=L.get(t);if(t==='*'){if(k!=='wild')M.set(k,JSON.stringify(state[k]));return;}const r=(state[t]||{})[k],s=r&&textOf(t,r);if(s===undefined)M.delete(k);else M.set(k,s);};
const learnAll=()=>{L=new Map();for(const t of TAB){const M=new Map();for(const k in state[t]||{}){const r=state[t][k];if(t==='items'&&COW.free.has(r.type))continue;const s=textOf(t,r);if(s!==undefined)M.set(k,s);}L.set(t,M);}L.set('*',new Map(ONE.filter(k=>k!=='wild').map(k=>[k,JSON.stringify(state[k])])));};
const fix=(t,k,r,s)=>{COW.heals++;const n=performance.now();let b=COW.sick.get(t+k);if(!b||n-b.t>3e4)COW.sick.set(t+k,b={n:0,t:n,s:r&&r.type||t});if(++b.n>6){if(b.n===7)console.warn('friends: it keeps changing here',t,k,b.s);return;}
  if(s===undefined){if(t==='items'&&!k.startsWith('wz')){delete state.items[k];redo.add(k);}else put(t,k,null);}else put(t,k,JSON.parse(s));};
COW.sick=new Map();
function*watch(){for(;;){let n=0;for(const t of TAB){const M=L.get(t),X=state[t]||{};for(const k of Object.keys(X)){const r=X[k];if(!r||calm.has(k)||t==='items'&&(COW.free.has(r.type)||r.tmp||redo.has(k))||learn.has(t+'\n'+k))continue;const w=M.get(k);let s=textOf(t,r);if(s===undefined&&w!==undefined&&r.wzq)s=JSON.stringify(r);/* his clock may be ahead */if(s!==w)fix(t,k,r,w===undefined?undefined:w);if(++n>=240){n=0;yield;}}
    for(const k of[...M.keys()])if(!(k in X)&&!calm.has(k)&&!learn.has(t+'\n'+k)){fix(t,k,null,M.get(k));if(++n>=240){n=0;yield;}}}
  for(const[k,w]of L.get('*'))if(JSON.stringify(state[k])!==w&&!learn.has('*\n'+k))fix('*',k,null,w===undefined?'null':w);if(state.wild&&wildX(WX))COW.heals++;yield;}}
CO.tick.push(dt=>{
  if(CO.role==='host'){if(!T)return;let any=0;for(const p of CO.P.values())if(p.w)any=1;if(!any){T=B=at=null;return;}const st=src();if(full&&st){full=0;whole(st);}else if(at)at.next();if((slow+=dt)>.1){slow=0;send();skySend();}return;}
  if(!CO.at()||!COW.ready||flight||!state||state.visit!=='friend'||COB.hold())return;const now=performance.now();for(const[k,t]of calm)if(now>t)calm.delete(k);
  let n=0;while(COW.wait.has(COW.next)&&n<3000){const c=COW.wait.get(COW.next);COW.wait.delete(COW.next++);COW.many-=c.length;for(const[t,k,r]of c){n++;if(t==='w'){COB.done(r);continue;}if(COB.skip(t,k,r))continue;try{put(t,k,r);if(L)know(t,k);}catch(e){console.error('friends',t,k,e);}learn.add(t+'\n'+k);said.delete(t+'\n'+k);calm.delete(k);}}
  /* a landing sets its things out by itself first */if(LND.on||LND.q.length){busy=.5;return;}
  if(big||lotRedo.size||house||sky1||fill1||wet||path1||line1||redo.size)draw(7);if(com&&(COW.ct=(COW.ct||0)+dt)>.2&&!redo.size){COW.ct=0;com=0;try{commit();}catch(e){console.error('friends',e);}busy=.15;return;}
  if((busy-=dt)>0||com||redo.size)return;
  if(!L){learnAll();for(const[q,s]of said)if(L.get('items').has(q.slice(6)))L.get('items').set(q.slice(6),s);said.clear();learn.clear();heal=watch();return;}if(learn.size){for(const q of learn){const i=q.indexOf('\n'),t=q.slice(0,i),k=q.slice(i+1),M=L.get(t);if(t==='*'){if(k!=='wild')M.set(k,JSON.stringify(state[k]));continue;}const r=(state[t]||{})[k],s=r&&(said.get(q)||textOf(t,r));if(s===undefined)M.delete(k);else M.set(k,s);}learn.clear();said.clear();}
  if(heal&&!COB.busy())heal.next();});
{const c0=commit;commit=function(){const r=c0.apply(this,arguments);if(T)full=1;return r;};}
/* for 13zy-co-8build */COW.in={TAB,MOST,put,draw,rec1,one1,textOf,know,has,T:()=>T,L:()=>L,learn,calm,wx:()=>WX,see:(t,k)=>{if(T)see1(t,k,t==='*'?state[k]:(state[t]||{})[k],1);},flush:()=>{if(T)send();},whole:()=>{const st=src();if(T&&st){full=0;whole(st);send();}},fresh:()=>{if(L)heal=watch();}};
CO.when('end',()=>COW.end());CO.when('start',()=>{st0=null;anew();COW.heals=0;COW.sent=0;COW.sick.clear();COW.restless.clear();});
COW.stat=()=>({seq,next:COW.next,wait:COW.wait.size,redo:redo.size,heals:COW.heals,sick:[...COW.sick.values()].filter(b=>b.n>6).map(b=>b.s),restless:[...COW.restless.values()],T:T?[...T.values()].reduce((a,M)=>a+M.size,0):0,L:L?[...L.values()].reduce((a,M)=>a+M.size,0):0});
/* the two planets compared (tests): what differs between the host's texts and the state given */
COW.diff=(o,st=state)=>{const D=[];for(const t of TAB){const A=o.t[t]||{},X=st[t]||{};for(const k in A)if(textOf(t,A[k])!==textOf(t,X[k]))D.push([t,k,textOf(t,A[k])?.slice(0,160),textOf(t,X[k])?.slice(0,160)]);for(const k in X)if(!(k in A)&&textOf(t,X[k])!==undefined)D.push([t,k,null,textOf(t,X[k]).slice(0,160)]);}
  const a=o.t['*']&&o.t['*'].wild&&o.t['*'].wild.x||{},b=st.wild&&st.wild.x||{};for(const c of new Set([...Object.keys(a),...Object.keys(b)]))if(a[c]!==b[c])D.push(['wild',c,a[c]??null,b[c]]);return D;};
}
