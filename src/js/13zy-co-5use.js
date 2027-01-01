/* ---------- playing with friends: what one player uses, all of them see, hear and can use (13zy-co-5use) ---------- thing by thing: notes/friends.md
   Two ways, by where it is kept.
   IN THE RECORD (lamps, televisions, fountains, windows…): the host's own use reaches the guests as every change does (COW). A guest's click works at once at his place (diff: what his click changed) and goes to the host as a wish: 'use' {k, t table, f {field: value}}; COW.OK[type][field](value, rec) → the clean value, or undefined = no. COW.on[type] draws such a change without building the thing anew (SW).
   NOT IN THE SAVE: one small table for everybody, COU.T: name → value; the host decides (first come, first served), 'us' = a guest's wish [name, value], 'sh' = what holds now [[name, value, whose wish]…]; who has just landed asks for all of it ('us?').
     'd|door' [1, side] left open · 's|thing|seat' the player on it (also instruments, baths) · 'f|thing|front' 1 a cupboard door that's open · 'l|lift' [storey, n] · 'm|' {k, s song, t when it began on the host's clock, c a cassette's song} what plays · 'p|instrument' {S song, t, w [[other instrument, its tracks]]} a performance
     post(name, value) = I did this. H[letter] = {cl clean its shape, ok(rest, value, by) may this guest? (host), on(rest, value, by, name) do it here}. A click of mine that's still on its way isn't undone by older news (wait).
   Quick ones: 'pk' [thing, x] somebody poked it, 'nt' notes played by hand (each sent three times: some get lost).
   Doors that open by themselves need no message: COU.W = where the others are (COP.at), and each game opens them for everybody (11, 13zy-phouse-door). COU.taken(key, seat), COU.door, COU.lot, COU.lift are asked by other files. Tests: tools/friends/use.py. */
var COU={T:new Map(),W:[]};
{
const V3=THREE.Vector3,C=CO.C,TT=COU.T,W=COU.W,_a=new V3(),_b=new V3(),it=k=>state&&state.items[k],ob=k=>objs.items.get(k),ids=/^[h1-7]$/,has=(o,k)=>Object.hasOwn(o,k),J=JSON.stringify;
const guest=()=>CO.role==='guest'&&CO.at()&&COV.there()&&!flight,here1=()=>CO.role==='host'?CO.home1():guest(),hostIn=()=>CO.role==='host'||!!CO.P.get('h')?.here;
const PLAYS=new Set(['jukebox','recplayer','radio','musbox']),VISIT=()=>guest()&&!IN;let IN=0;/* 1: it's somebody else's doing that is drawn here */
const wpos=(t,k)=>{try{if(t==='items'){const o=ob(k);return o?o.getWorldPosition(new V3()):null;}if(t==='doors'){const D=doorInfo(k);return D?D.p.clone():null;}const o=objs.walls.get(k);return o?new THREE.Box3().setFromObject(o).getCenter(new V3()):null;}catch(e){return null;}};
/* a sound as far away as its thing; hand, needs and words are only for who does it */
const soft=(p,fn,reach=16)=>{const h=p?hearK(p,reach):0,s0=sample,c0=cue,u0=useHand,n0=needAdd,p0=needPop,t0=toast,i0=IN,no=()=>{};no.warm=no;sample=(n,o={})=>{if(h>.02)s0(n,{...o,g:(o.g??1)*h});};cue=(n,o={})=>{if(h>.02)c0(n,{...o,g:(o.g??1)*h});};useHand=no;needAdd=needPop=toast=no;IN=1;
  try{return fn();}catch(e){console.error('friends use',e);}finally{sample=s0;cue=c0;useHand=u0;needAdd=n0;needPop=p0;toast=t0;IN=i0;}};
/* === who may === */
const near=(by,p,max=9)=>{const a=typeof COP!=='undefined'&&p&&COP.at(by);return!!a&&_a.copy(a.p).normalize().multiplyScalar(R+(a.y||0)+1).distanceTo(p)<=max;};
/* n a second for each guest */
const BK=new Map(),may=(by,kind,n)=>{const m=Math.max(1,n*1.5),k=by+kind,t=performance.now();let b=BK.get(k);if(!b)BK.set(k,b={n:m,t});b.n=Math.min(m,b.n+(t-b.t)/1000*n);b.t=t;if(b.n<1)return false;b.n--;return true;};
/* === the table for everybody === */
const NAME=/^[dsflmp]\|[\w|,.:;~+\-#@^ /]{0,110}$/,wait=new Map(),cut=q=>{const i=q.lastIndexOf('|');return[q.slice(0,i),q.slice(i+1)];};
const put=(n,v)=>v?TT.set(n,v):TT.delete(n),act=(n,v,by)=>{if(!here1())return;try{H[n[0]].on(n.slice(2),v,by,n);}catch(e){console.error('friends use '+n,e);}};
const fix=(n,v,by)=>{put(n,v);if(by!=='h')act(n,v,by);CO.send('sh',{c:[[n,v||0,by]]},{at:1});};
const post=(n,v)=>{if(IN||!CO.role)return;if(CO.role==='host'){if(v&&n[0]==='m')v=tape(v);fix(n,v,'h');return;}if(!guest())return;put(n,v);const w=wait.get(n);wait.set(n,{c:(w?w.c:0)+1,t:performance.now()});CO.send('us',[n,v||0]);};
CO.kind('us',{from:'any',clean:(d,by)=>CO.role==='host'&&Array.isArray(d)&&typeof d[0]==='string'&&NAME.test(d[0])&&may(by,'all',60)?d:null,do:([n,v],by)=>{const h=H[n[0]];let r;if(may(by,'use',10))try{const c=h.cl(v);r=c===undefined?undefined:h.ok(n.slice(2),c,by,n);}catch(e){}
  /* no: he hears how it stands */if(r===undefined||r&&!TT.has(n)&&TT.size>=2000)CO.send('sh',{c:[[n,TT.get(n)||0,by]]},{to:by});else fix(n,r,by);}});
CO.kind('us?',{from:'any',clean:(d,by)=>may(by,'ask',.5)?1:null,do:(d,by)=>{if(CO.role==='host')CO.send('sh',{a:1,c:[...TT].map(([n,v])=>[n,v,'h'])},{to:by});}});
CO.kind('sh',{from:'host',clean:d=>{d=C.obj(d);if(!d||!Array.isArray(d.c))return null;const c=[];for(const q of d.c.slice(0,3000)){if(!Array.isArray(q)||typeof q[0]!=='string'||!NAME.test(q[0])||!ids.test(q[2]))continue;let v;try{v=H[q[0][0]].cl(q[1]);}catch(e){}if(v!==undefined)c.push([q[0],v,q[2]]);}return{a:d.a?1:0,c};},
  do:d=>{if(!CO.at())return;if(d.a){TT.clear();wait.clear();}for(const[n,v,by]of d.c){const w=wait.get(n);if(w&&by===CO.id&&--w.c<=0)wait.delete(n);/* mine is on its way */if(w&&w.c>0&&performance.now()-w.t<4000)continue;put(n,v);act(n,v,by);}}});
CO.when('there',()=>CO.send('us?',1));
const H={
/* ---- a door left open ---- */
d:{cl:v=>v===0?0:Array.isArray(v)?[1,v[1]===1?1:-1]:undefined,ok:(k,v,by)=>{const D=state.doors[k];return D&&!D.bp&&!DOOR_BY[D.type]?.open&&near(by,wpos('doors',k))?v:undefined;},
  on:(k,v)=>{const o=doorObj(k),op=openDoors.has(k);if(!state.doors[k])return;if(v){doorHold.delete(k);doorAuto.delete(k);RSL.doors.delete(k);if(op&&doorSide.get(k)===v[1])return;if(!o){openDoors.add(k);doorSide.set(k,v[1]);return;}soft(wpos('doors',k),()=>{if(!op)toggleDoor(o);doorSide.set(k,v[1]);const h=o.userData.hinge;if(h){h.userData.tgt=v[1]*1.35;swingDoors.add(h);}});}
    else if(op&&!doorAuto.has(k)){if(o)soft(wpos('doors',k),()=>toggleDoor(o));else openDoors.delete(k);doorHold.add(k);}}},
/* ---- a seat ---- */
s:{cl:v=>v===0||ids.test(v)?v:undefined,ok:(q,v,by,n)=>{const w=TT.get(n);if(v===0)return w===by?0:undefined;if(v!==by||w&&w!==by)return undefined;const[k,i]=cut(q);if(!/^[\w-]{1,8}$/.test(i)||here1()&&(!it(k)||!near(by,wpos('items',k))))return undefined;/* one at a time */for(const[m,x]of[...TT])if(m[0]==='s'&&x===by&&m!==n)fix(m,0,by);return v;},
  on:(q,v,by,n)=>{const[k]=cut(q);if(v&&v!==CO.id&&n===seat0){toast('Taken');if(MPL.on)MPL.leave(true);else if(typeof GYM!=='undefined'&&GYM.on)GYM.leave(true);else if(fp&&fp.hs)hsStop();else if(fp&&fp.sit)sofaStand();}if(v&&v!==CO.id&&MUS.ITEM[it(k)?.type])MUS.load(MUS.ITEM[it(k).type],MPL.styleOf(it(k)));else if(!v)hush(k);}},
/* ---- cupboard doors: opened and shut by `fronts` ---- */
f:{cl:v=>v===0||v===1?v:undefined,ok:(q,v,by)=>{const[k,i]=cut(q);return/^\d\d?$/.test(i)&&(!here1()||opnHas(k)&&near(by,wpos('items',k)))?v:undefined;},on:()=>{fr=0;}},
/* ---- the lift ---- */
l:{cl:v=>v?Array.isArray(v)?[C.int(v[0],0,30),C.int(v[1],0,1e6)]:undefined:0,ok:(k,v,by)=>{const p=wpos('items',k),a=COP.at(by);return v&&p&&a&&it(k).type==='elevator'&&_a.copy(a.p).angleTo(p)*R<5?v:undefined;},on:(k,v)=>{const r=it(k);if(v&&r&&r.type==='elevator')soft(wpos('items',k),()=>ELV.ask(r,v[0]));}},
/* ---- music ---- */
m:{cl:v=>{if(v===0)return 0;v=C.obj(v);if(!v||typeof v.k!=='string')return undefined;const o={k:v.k,s:C.int(v.s,0,40),t:C.num(v.t,0,1e14)};if(C.obj(v.c)){const S=PNET.song(v.c.song,0);if(S)o.c={n:C.txt(v.c.n,28)||'Song',song:S,c:/^#[0-9a-f]{3,8}$/i.test(v.c.c)?v.c.c:'#ffcf4a',p:/^\w{1,12}$/.test(v.c.p)?v.c.p:'note',by:C.txt(v.c.by,24)};}return o;},
  ok:(q,v,by)=>{if(!here1())return undefined;const now=TT.get('m|');if(v===0)return now&&near(by,wpos('items',now.k))?0:undefined;const r=it(v.k);if(!r||r.bp||!PLAYS.has(r.type)||v.s>5+(r.tapes||[]).length||!near(by,wpos('items',v.k)))return undefined;return tape({k:v.k,s:v.s,t:Math.max(CO.now()-3000,Math.min(CO.now()+1500,v.t))});},
  on:(q,v)=>{if(!v){if(JB.play){IN=1;try{jbStop();}finally{IN=0;}}J0=null;return;}const r=it(v.k);if(!r||!PLAYS.has(r.type))return;if(v.c&&guest()&&r.tapes&&r.tapes[v.s-6]){const id=r.tapes[v.s-6][0];if(typeof id==='string'&&/^\w{1,40}$/.test(id)&&!(id in{}))MUS.data().cas[id]=v.c;}if((r.song|0)!==v.s){if(guest())COW.calm(v.k);r.song=v.s;screen(r);}const P=JB.play;if(P&&P.rec===r&&P.cs===v.s&&been(P)!=null){tune(P,v.t);return;}playAt(r,v);}},
/* ---- a performance ---- */
p:{cl:v=>{if(v===0)return 0;v=C.obj(v);const S=v&&PNET.song(v.S,0);return S?{S,t:C.num(v.t,0,1e14),w:(Array.isArray(v.w)?v.w:[]).slice(0,8).filter(q=>Array.isArray(q)&&typeof q[0]==='string'&&Array.isArray(q[1])).map(q=>[q[0].slice(0,110),q[1].slice(0,8).map(x=>C.int(x,0,7))])}:undefined;},
  ok:(k,v,by)=>{const w=TT.get('s|'+k+'|0');/* he's up already when he says it's over */if(w!==by&&(v||w))return undefined;if(v)v.t=Math.max(CO.now()-4000,Math.min(CO.now()+3000,v.t));return v;},on:(k,v,by)=>{if(TT.get('s|'+k+'|0')!==CO.id)show(k,v);}}};
/* === where the others are, for the doors === */
const seen=()=>{let n=0;if(here1()&&typeof COP!=='undefined')for(const id of CO.P.keys()){const a=COP.at(id);if(!a||!a.p)continue;const w=W[n]||(W[n]={p:new V3(),y:0});w.id=id;w.p.copy(a.p).normalize();w.y=a.y||0;w.sit=a.sit;n++;}W.length=n;};
COU.lot=F=>{for(const w of W)if(F.c.distanceTo(w.p)*R<=Math.hypot(F.w,F.h)*T/2+15)return true;return false;};
COU.door=(D,f)=>{let q=null;for(const w of W){if(D.dir.dot(w.p)<.5||Math.abs(w.y-D.h)>1.4)continue;_b.copy(w.p).sub(D.dir).multiplyScalar(R);const d=Math.hypot(Math.max(0,Math.abs(_b.dot(D.a))-Math.max(0,D.hw-.45)),_b.dot(D.n));if(d<f){f=d;q=w;}}return q&&{far:f,w:_a.copy(q.p).multiplyScalar(R+q.y).clone()};};
/* doors that stood open before */
const doors0=()=>{if(CO.home1())for(const k of openDoors){const d=state.doors[k];if(d&&!doorAuto.has(k)&&!RSL.doors.has(k)&&!NCP.dr?.has(k)&&!DOOR_BY[d.type]?.auto)TT.set('d|'+k,[1,doorSide.get(k)===1?1:-1]);}};
/* === what stands in the record === */
const one=v=>v===1||v===null?v:undefined,SW={},lkBut=(r,f)=>{const L={...(r.lk||{}),s:MPL.styleOf(r)};delete L[f];return J(Object.entries(L).sort());};let snap=0;
const click=(k,rate=1.7)=>{const t=performance.now();if(t-snap<90)return;snap=t;soft(wpos('items',k),()=>sample('mechanical-switch-heavy',{rate,g:.3}));};
const screen=r=>{const c=JB.cv.get(r);if(c)jbDraw(r,c);};
const row=(ts,ok,on)=>{for(const t of ts){COW.OK[t]={...COW.OK[t],...ok};SW[t]={...SW[t],...on};COW.on[t]=onRec;}};
const onRec=(k,r,old)=>{const F=SW[r.type],L=[...new Set([...Object.keys(r),...Object.keys(old)])].filter(q=>J(r[q])!==J(old[q]));return L.length>0&&L.every(q=>F[q]&&F[q](k,r,old)!==false);};
let ready=0;const rows=()=>{if(ready)return;ready=1;wraps();const lamps=[...LAMP_AUTO];
  row(lamps,{sw:v=>v===0?0:one(v)},{sw:(k,r)=>{ROOM.lampT=0;if(r.sw!=null)click(k);}});
  row(['coffeemaker'],{cup:one},{cup:(k,r)=>{CFM.far(k,r);}});row(['hood'],{sw:one},{sw:(k,r)=>{HOOD.far(k,r);}});
  row(['devbench'],{gpl:v=>v===null||Number.isInteger(v)&&v>0&&v<=6?v:undefined},{gpl:()=>{}});
  row(['devspk','devspw','devspc'],{spo:v=>v===null||v===1?v:undefined},{spo:(k,r)=>click(k,r.spo?.9:1.2)});
  row(['devsmk'],{al:v=>v===null||Number.isInteger(v)&&Math.abs(v-Date.now()/1000)<60?v:undefined},{al:(k,r)=>click(k,1.3)});
  row(['devcam','devcamc'],{co:v=>v===null||v===1?v:undefined},{co:(k,r)=>click(k,r.co?.9:1.2)});
  row(['tvset','tvwall'],{tv:v=>v===null||Number.isInteger(v)&&v>0&&(v<=TVC.ch.length||v>20&&v<=20+SCAM.MAX)?v:undefined},{tv:(k,r)=>click(k,r.tv?1.1:.85)});
  row(['robovac'],{off:one},{off:(k,r)=>{const S=VAC.m.get(k);if(S&&!r.off)S.go=1;click(k,1.3);}});
  row([...PLAYS],{song:(v,r)=>Number.isInteger(v)&&v>=0&&v<=5+(r.tapes||[]).length?v:undefined},{song:(k,r)=>screen(r)});
  row(['xscreen','xwscreen'],{lk:(v,r)=>{const L=progs(r),p=C.obj(v)&&v.p;return L.includes(p)?{...(r.lk||{}),s:MPL.styleOf(r),p}:undefined;}},{lk:(k,r,old)=>{if(lkBut(r,'p')!==lkBut(old,'p'))return false;const L=progs(r),p=styLook(ITEM_BY[r.type],r).p,b=styLook(ITEM_BY[r.type],old).p,o=ob(k);if(L[(L.indexOf(b)+1)%L.length]!==p)return false;const lk=r.lk;if(old.lk)r.lk=old.lk;else delete r.lk;soft(wpos('items',k),()=>POKE[r.type][3]({o,k,r}));r.lk=lk;}});
  const F=ITEMS.filter(d=>d.fnt).map(d=>d.id),water=(k,r)=>FNP.to(ob(k),r)?soft(wpos('items',k),()=>cue('ftnValve')):false;row(F,{fof:one,lk:(v,r)=>{const L=FNP.shows(r),h=C.obj(v)&&v.sh;return L&&L.includes(h)?{...(r.lk||{}),s:MPL.styleOf(r),sh:h}:undefined;}},{fof:water,lk:(k,r,old)=>lkBut(r,'sh')===lkBut(old,'sh')?water(k,r):false});
  COW.OK.windows={op:v=>v===1||v===2||v===null?v:undefined};COW.OK.doors={stay:one};COW.on.doors=(k,r,old)=>J({...r,stay:0})===J({...old,stay:0});
  COW.on.windows=(k,r,old)=>{if(J({...r,op:0})!==J({...old,op:0}))return false;WINA.set(k,WINA.get(k)||winGoal(old));WTL=null;soft(wpos('windows',k),()=>winSound(WIN_BY[r.type],r,old.op||0,r.op||0));return true;};
  /* ---- what a guest's right click does (13zy-co-3visit) ---- */
  const use=(ts,fn,sign)=>{for(const t of ts){const f=k=>fn(k);f.sign=sign;COV.USE[t]=f;}};
  use(lamps,()=>lampUse(),()=>!!lampThing());use([...PLAYS],k=>jbPick(k),()=>true);use(['bathtub','toilet','sink','shower'],()=>needUse(),()=>!!needThing());
  use(Object.keys(OPN_IN),()=>{const q=opnAt();return q?opnGo(q):lampThing()?lampUse():false;},()=>!!(opnAt()||lampThing()));
  const ft=go=>{const x=FNP.reach();if(!x||x.rim)return false;if(go)FNP.use(x);return true;};use(F,()=>ft(1),()=>!!ft(0));COV.MORE.push(go=>{if(!lampThing())return false;if(go)lampUse();return true;},ft,go=>{if(go||!LOTCAM.on)aimCenter();const k=winAt(5);if(!k)return false;if(go)winClick(k);return true;});COV.OK.add('dglobe').add('dmobile');};
const progs=r=>{const d=ITEM_BY[r.type];return Object.keys((d.sty.by[MPL.styleOf(r)].fins||d.sty.fins).find(f=>f[0]==='p')[2]);};
/* the records are only there while the host is */
const host1=()=>{if(hostIn())return true;toast(`${CO.P.get('h')?.n||'Your friend'} is away`);return false;};
/* what a guest's click changed goes to the host */
const diff=(k,fn)=>{const r=it(k),ok=r&&COW.OK[r.type];if(!ok)return fn();if(!host1())return true;const a=JSON.parse(J(r));COW.calm(k);const x=fn(),f={};let n=0;for(const q in ok)if(J(r[q])!==J(a[q])){f[q]=r[q]??null;n++;}if(n)CO.send('use',{k,f});return x;};
CO.kind('use',{from:'any',clean:(d,by)=>{d=C.obj(d);const f=d&&C.obj(C.val(d.f,60,3));return CO.role==='host'&&f&&typeof d.k==='string'&&d.k.length<=90&&may(by,'use',10)?{t:d.t==='doors'||d.t==='windows'?d.t:'items',k:d.k,f}:null;},
  do:({t,k,f},by)=>{if(!CO.home1())return;const M=state[t]||{},r=has(M,k)&&M[k],O=r&&!r.bp&&(t==='items'?has(COW.OK,r.type)&&COW.OK[r.type]:COW.OK[t]);if(!O||!near(by,wpos(t,k)))return;const old={...r};let n=0;if(t==='windows'){let m=0;winEach(k,o=>m|=winMoves(o));if(!m||f.op===2&&!(m&2)||f.op===1&&!(m&1))return;}
    for(const q of Object.keys(f).slice(0,4)){if(!has(O,q))continue;const v=O[q](f[q],r);if(v===undefined||J(v)===J(r[q]??null))continue;if(v===null)delete r[q];else r[q]=v;n++;}if(!n)return;
    if((t==='items'?COW.on[r.type]:COW.on[t])(k,r,old)!==true&&t==='items'){removeObj('items',k);addObj('items',k,r);}/* strips of light go on together */if(t==='items'&&'sw'in f&&LST.on.has(r.type))for(const q of LST.kin(k))if(it(q))it(q).sw=r.sw;save();}});
/* === pokes === */
/* the owner's, or it costs or gives something: nothing for a guest */const NO=/^(mgstall\|(fruit|cheese)|bgfruit|bzinfo|fireplace|freactor|fbatt|fsolar)/,/* its own doing is only to look at */SHOW=/^(ht\w+|rq(?!stage)\w+|bzfeed|bzhut|bzice|bzsouv|luclock|mdclock|kcounter1|campfire|rubbishbin)$/;
const pkRow=r=>POKE[r.type+'|'+MPL.styleOf(r)]||POKE[r.type];
let poke0;
CO.kind('pk',{from:'any',pass:1,clean:(d,by)=>{if(!Array.isArray(d)||typeof d[0]!=='string'||d[0].length>90)return null;if(CO.role==='host'&&(!may(by,'pk',6)||CO.home1()&&!near(by,wpos('items',d[0]))))return null;return[d[0],C.num(d[1],0,1)];},
  do:([k,h])=>{const r=here1()&&it(k),o=r&&ob(k),P=r&&POKE&&pkRow(r),p=o&&wpos('items',k);if(!P||!fp||p.distanceTo(camera.position)>18)return;if(r.type==='bgstrike'){soft(p,()=>{STRK.hit(k,h);sample('car-wood',{g:.5,rate:.8});if(h>=1)sample('gb-bell',{g:.5,at:.56});});return;}if(!P[3]||SHOW.test(r.type))soft(p,()=>poke0({o,k,r,P}));}});
/* === the lift, cupboard doors === */
let ln=0;COU.lift=(rec,m)=>{if(IN||!CO.role||!here1())return;let k=itemKeyFor(rec);if(it(k)!==rec)k=Object.keys(state.items).find(q=>state.items[q]===rec);if(k)post('l|'+k,[m,++ln%1e6]);};
const frontOf=(k,i)=>{const A=opnTick.on.get(k),F=A&&A.f.get(+i);return!!(F&&F.to);};
let fr=0;const fronts=()=>{const turn=(k,i)=>{const o=ob(k),r=o&&styRec.get(o),q=r&&r.near&&opnHas(k)&&opnTick.rows(o)[i];if(q)soft(wpos('items',k),()=>opnGo({o,key:k,r,i:+i,q}));};
  for(const n of TT.keys())if(n[0]==='f'){const[k,i]=cut(n.slice(2));if(!frontOf(k,i)&&ob(k)&&ob(k).position.distanceTo(camera.position)<13)turn(k,i);}
  if(CO.on())for(const[k,A]of opnTick.on)for(const[i,F]of A.f)if(F.to&&!TT.has('f|'+k+'|'+i))turn(k,i);};
/* === seats === */
let seat0=null;const seat1=()=>{if(!here1()||!fp)return null;const h=fp.hs,s=fp.sit;if(h){if(h.ph==='out')return null;const t=h.key&&it(h.key)?.type;return t&&(h.k==='mus'||h.k==='gym'||NEED_USE[t])?'s|'+h.key+'|'+(it(h.key).bw>1&&HS.sd<0?1:0):null;}return s&&s.key&&it(s.key)?'s|'+s.key+'|'+(s.bed?(it(s.key).bw>1&&HS.sd<0?1:0):s.bath||s.wc?0:s.co??'x'+Math.round((s.x||0)*3)):null;};
COU.taken=(k,i)=>{if(!TT.size)return false;const v=TT.get('s|'+k+'|'+i);return!!v&&v!==CO.id;};
CO.when('leave',id=>{if(CO.role==='host')for(const[n,v]of[...TT])if(n[0]==='s'&&v===id){const k=cut(n.slice(2))[0];if(TT.has('p|'+k))fix('p|'+k,0,id);fix(n,0,id);}});
/* === music === */
let J0=null,JW=null;/* the one that was playing; one of mine whose first note hasn't sounded yet */
const tape=v=>{if(v.s>5){const q=it(v.k)?.tapes?.[v.s-6],c=q&&MUS.data().cas[q[0]];if(c)return{...v,c:{n:c.n,c:c.c,p:c.p,by:c.by,song:c.song}};}return v;};
/* seconds since its first note; its length */
const been=P=>{const A=P.A.currentTime;return P.cas?P.cas.wait?null:A-P.cas.t0:A-P.t0;},lasts=P=>P.cas?P.cas.len*P.cas.spb:P.end-.3-P.t0;
/* a song from where the others hear it: t = its first note, host's clock */
const from=(t,fn)=>{const p0=MUS.play;let P=null;MUS.play=(S,w,o)=>{const spb=60/(MUS.find(S)?.bpm||120),x={...o,lead:0};Object.defineProperty(x,'from',{get(){const b=(CO.now()-t)/1000/spb;if(P)while(P.i<P.E.length&&P.E[P.i].b<b-.02)P.i++;return b;}});return P=p0(S,w,x);};try{return fn();}finally{MUS.play=p0;}};
const playAt=(r,v)=>{IN=1;try{if(v.s<6||tape(v).c)from(v.t,()=>jbPlay(r));else jbStop();}finally{IN=0;}const P=J0=JB.play;JW=null;if(P){P.cs=v.s;if(been(P)>lasts(P)+.3){IN=1;try{jbStop();}finally{IN=0;}J0=null;}}};
/* they run apart (a window slept) */
const tune=(P,t)=>{const e=(CO.now()-t)/1000,b=been(P);if(b==null||Math.abs(e-b)<.3||e>lasts(P))return;const Q=P.cas;if(Q){Q.t0-=e-b;let i=Q.E.findIndex(x=>x.b*Q.spb>e+(e>b?0:.45));Q.i=i<0?Q.E.length:i;}else{const v=TT.get('m|');if(v&&P.rec===it(v.k))playAt(P.rec,v);}};
const music=()=>{const P=JB.play;if(P!==J0){const L=J0,over=L&&been(L)>=lasts(L)-.7;J0=P;JW=null;if(P){P.cs=P.rec.song|0;/* the radio goes on by itself: at the host's word */if(over&&guest()){const k=TT.get('m|')?.k;if(k)COW.calm(k);}else JW=P;}else if(!(over&&guest())&&TT.has('m|'))post('m|',0);}
  if(JW){const e=been(JW);if(e!=null){const k=Object.keys(state.items).find(q=>state.items[q]===JW.rec);if(k)post('m|',{k,s:JW.cs,t:CO.now()-e*1000});JW=null;}}};
/* === instruments === */
const RP=new Map();/* who plays here for somebody else: key → {act, L line, q notes to come, on, n the last one, P a performance, G its other instruments} */
const player=k=>{const r=it(k),o=r&&MPL.of(ob(k)),i=r&&MUS.ITEM[r.type];let p=RP.get(k);if(p&&(p.act.o!==o||p.act.dead)){hush(k);p=null;}if(p||!o||!i)return p||null;const A=audio(),s=MPL.styleOf(r),act=MPL.act(o,i,s);if(!A||!act)return null;act.gloves(true);p={i,s,act,L:{A,...MUS.line(A,sfxGain)},q:[],on:new Map(),n:0,G:[]};p.L.g.gain.value=0;RP.set(k,p);return p;};
const hush=k=>{const p=RP.get(k);if(!p)return;RP.delete(k);if(p.P)p.P.stop(1);for(const x of[p.act,...p.G])if(!x.dead)x.end();for(const n of p.on.values())for(const x of n)x&&x.stop();setTimeout(()=>p.L.off(),900);};
const show=(k,v)=>{hush(k);if(!v)return;const p=player(k);if(!p)return;const P=p.P=from(v.t,()=>MUS.play(v.S,k,{tail:.8}));if(!P){hush(k);return;}const his=new Set(v.S.tr.map((t,j)=>j));for(const[q,tr]of v.w){const r=it(q),o=r&&MPL.of(ob(q)),i=r&&MUS.ITEM[r.type],a=o&&i&&!COU.taken(q,0)&&!(MPL.on&&MPL.on.key===q)?MPL.act(o,i,MPL.styleOf(r)):null;for(const j of tr)his.delete(j);if(a){a.gloves(true);a.follow(P.E.filter(e=>tr.includes(e.tr)),P);p.G.push(a);}}p.act.follow(P.E.filter(e=>his.has(e.tr)),P);};
/* mine */
let NQ=[],nn=0,nt=0,PF=null;const note=(on,k,v,x,at=0)=>{if(!CO.on()||!here1()||!MPL.on)return;NQ.push([++nn,Math.round(CO.now()),on,k|0,Math.round(v*100),x.st??-1,x.c?x.c[0]:-1,x.c?MUS.CK.indexOf(x.c[1]):0,x.up?1:0]);};
const mine=dt=>{if(PF){const h=MPL.on,P=PF.P;if(!h||!h.show||h.show.P!==P||P.done){if(PF.t)post('p|'+PF.k,0);PF=null;}else if(!PF.t&&!P.wait){PF.t=CO.now()-(P.A.currentTime-P.t0)*1000;const S=P.song;post('p|'+PF.k,{S:{n:S.n,bpm:S.bpm,bars:S.bars,sw:S.sw,k:S.k,m:S.m,tr:S.tr},t:PF.t,w:PF.w});}}
  if(!NQ.length||(nt-=dt)>0)return;nt=.08;if(!MPL.on){NQ=[];return;}const now=CO.now();NQ=NQ.filter(q=>(q[9]=(q[9]||0)+1)<=3&&now-q[1]<900).slice(-24);if(NQ.length){const b=NQ[0][1];CO.send('nt',{k:MPL.on.key,s:MPL.on.tone||MPL.on.s,b,e:NQ.map(q=>[q[0],q[1]-b,...q.slice(2,9)])},{u:1,at:1});}};
CO.kind('nt',{from:'any',pass:1,clean:(d,by)=>{d=C.obj(d);if(!d||typeof d.k!=='string'||d.k.length>90||!Array.isArray(d.e)||TT.get('s|'+d.k+'|0')!==by||CO.role==='host'&&!may(by,'nt',25))return null;return{k:d.k,s:typeof d.s==='string'&&has(MUS.voice,d.s)?d.s:null,b:C.num(d.b,0,1e14),e:d.e.slice(0,24).filter(q=>Array.isArray(q)&&q.length===9&&q.every(Number.isFinite)).map(q=>[C.int(q[0],0,1e9),C.int(q[1],0,2000),C.int(q[2],0,2),C.int(q[3],0,127),C.num(q[4],0,100),C.int(q[5],-1,5),C.int(q[6],-1,11),C.int(q[7],0,4),q[8]?1:0])};},
  do:d=>{const p=here1()&&player(d.k);if(!p||p.P)return;if(d.s&&MUS.voice[d.s].i===p.i)p.s=d.s;const now=CO.now();for(const q of d.e){if(q[0]<=p.n)continue;p.n=q[0];/* a sixth of a second later, but in time */const t=d.b+q[1]+170;if(p.q.length<90)p.q.push([Math.min(t,now+700),q]);}}});
const stopN=(p,id)=>{const N=p.on.get(id);if(!N)return;p.on.delete(id);for(const k of N.ks)p.act.off(k);if(p.i==='pno'){if(p.sus)(p.held=p.held||[]).push(...N);else N.forEach(n=>n&&n.stop());}};
const play1=(p,q)=>{const[,,on,k,v0,st,r,c,up]=q,v=v0/100,id=r>=0?'c'+r+'|'+c:k;if(on===2){p.act.ped=p.sus=!!k;if(!k&&p.held){p.held.forEach(n=>n&&n.stop());p.held=null;}return;}stopN(p,id);if(!on)return;const g=p.i==='gtr',ch=r>=0?[r,MUS.CK[c]]:null,out=p.L,S=p.str||(p.str={}),N=[];let L=ch?g?MUS.strings(ch).map((m,s)=>[m,s]).filter(x=>x[0]>=0):MUS.pchord(ch).map(m=>[m]):[[k,g?Math.max(0,st):st<0?undefined:st]];if(ch&&g&&up)L=L.reverse().slice(0,4);
  L.forEach(([m,s],j)=>{const cut=g?s:p.i==='dru'&&m>=4&&m<=6?'h':null;if(cut!=null&&S[cut])S[cut].stop();const n=MUS.hit(p.i,p.s,m,{t:p.L.A.currentTime+(ch&&g?j*.013:0),v:ch?v*(g?.9:.72):v,out});if(cut!=null)S[cut]=n;N.push(n);p.act.hit(m,v,ch?{c:ch,st:s,up,n0:j===0}:{st:s});});N.ks=L.map(x=>x[0]);N.t=performance.now();p.on.set(id,N);};
const others=()=>{const now=CO.now(),pn=performance.now();for(const[k,p]of[...RP]){const p0=wpos('items',k);if(!p0||p.act.dead||!here1()){hush(k);continue;}while(p.q.length&&p.q[0][0]<=now){const[t,q]=p.q.shift();if(q[2]!==1||now-t<900)play1(p,q);}for(const[id,N]of p.on)if(pn-N.t>9000)stopN(p,id);
  const d=camera.position.distanceTo(p0),A=p.L.A.currentTime;p.L.g.gain.setTargetAtTime(d<3?1:Math.pow(Math.max(0,1-(d-3)/21),1.7),A,.1);if(p.L.pan){const x=_a.set(1,0,0).applyQuaternion(camera.quaternion).dot(_b.copy(p0).sub(camera.position))/Math.max(d,1);p.L.pan.pan.setTargetAtTime(Math.max(-.6,Math.min(.6,x*.6)),A,.1);}}};
/* === put on when a line first opens (later files write these anew) === */
const wraps=()=>{
 {const f0=toggleDoor;toggleDoor=function(o,...a){const p=W.length&&!IN?wpos('doors',o.userData.key):null;return p&&fp&&p.distanceTo(_b.copy(fp.p).multiplyScalar(R+(fp.y||0)))>3?soft(p,()=>f0(o,...a)):f0(o,...a);};}
 {const f0=clickDoor;clickDoor=function(o){const k=o.userData.key,d=state.doors[k];if(!CO.role||!d||!here1())return f0(o);const def=DOOR_BY[d.type];if(def&&def.auto){if(!guest())return f0(o);if(!host1())return;COW.calm(k);f0(o);CO.send('use',{t:'doors',k,f:{stay:d.stay?1:null}});return;}
  const r=f0(o);if(def&&!def.open)post('d|'+k,openDoors.has(k)&&!doorAuto.has(k)?[1,doorSide.get(k)===1?1:-1]:0);return r;};}
 {const f0=lampUse;lampUse=function(){const t=VISIT()&&lampThing();if(!t)return f0.apply(this,arguments);if(LST.on.has(t.it.type))for(const q of LST.kin(t.key))COW.calm(q);return diff(t.key,()=>f0.apply(this,arguments));};}
 {const f0=FNP.use;FNP.use=x=>VISIT()&&!x.S.tap?diff(x.key,()=>f0(x)):f0(x);}
 {const f0=winClick;winClick=function(k){if(!VISIT())return f0(k);if(!host1())return true;COW.calm(k);const r=f0(k);if(r)CO.send('use',{t:'windows',k,f:{op:state.windows[k].op||null}});return r;};}
 {const f0=pokeAt;pokeAt=function(){const q=f0();if(!q||!CO.role)return q;if(guest()&&NO.test(q.r.type+'|'+MPL.styleOf(q.r)))return null;return MUS.ITEM[q.r.type]&&COU.taken(q.k,0)?null:q;};}
 {const f0=opnGo;opnGo=function(q){const r=f0(q);if(CO.role&&!IN&&here1())post('f|'+q.key+'|'+q.i,frontOf(q.key,q.i)?1:0);return r;};}
 {const f0=sofaSit;sofaSit=function(s){const r=f0.apply(this,arguments);if(fp&&fp.sit&&s)fp.sit.co=s.k;return r;};}
 {const f0=needThing;needThing=function(){const q=f0.apply(this,arguments);return q&&TT.size&&COU.taken(q.key,0)&&!(q.it.bw>1&&!COU.taken(q.key,1))?null:q;};}
 {const f0=jbPick;jbPick=function(k){if(!VISIT())return f0(k);const r=it(k);if(!r)return;if(!r.tapes||!r.tapes.length){diff(k,()=>f0(k));return;}if(!host1())return;/* the cassettes too: what's on them comes from the host */const s=JB.play&&JB.play.rec===r?((r.song|0)+1)%(6+r.tapes.length):r.song|0;COW.calm(k);r.song=s;screen(r);if(s<6)jbPlay(r);else{const v={k,s,t:CO.now()+500};post('m|',v);}CO.send('use',{k,f:{song:s}});};}
 {const f0=MPL.start;MPL.start=(o,k)=>{if(TT.size&&COU.taken(k,0)){toast('Taken');return false;}hush(k);return f0(o,k);};}
 {const f0=MPL.sustain;MPL.sustain=on=>{const h=MPL.on,a=h&&h.sus;f0(on);if(h&&h.sus!==a)note(2,on?1:0,0,{});};}
 {const f0=MUS.show;MUS.show=x=>{const r=f0(x),h=MPL.on;if(r&&h&&h.show&&CO.role&&here1())PF={P:h.show.P,k:h.key,w:h.show.W.map(q=>[q.key,[...q.tr]])};return r;};}
 COW.far=()=>IN;/* is this a friend's doing that is only played back here? */poke0=pokeGo;pokeGo=function(q){if(IN||!CO.role||!here1())return poke0(q);const r=guest()?diff(q.k,()=>poke0(q)):poke0(q),t=q.r.type;if(CO.on()&&!COW.OK[t]?.tv&&!COW.OK[t]?.lk&&t!=='robovac'){if(t==='bgstrike')setTimeout(()=>{const h=STRK.by[q.k];if(h&&CO.on())CO.send('pk',[q.k,h.h],{at:1});},260);else if(!q.P[3]||SHOW.test(t))CO.send('pk',[q.k,0],{u:1,at:1});}return r;};
 MPL.heard.push((k,v,x,on)=>note(on?1:0,k,v,x||{}));
};
/* === the frame === */
let home0=0,slow=0,gst=0;const clear=()=>{for(const k of[...RP.keys()])hush(k);W.length=0;};
CO.when('start',r=>{rows();TT.clear();wait.clear();BK.clear();clear();seat0=PF=JW=null;NQ=[];J0=null;home0=1;gst=r!=='host';if(gst)J0=JB.play;else doors0();});
CO.when('end',()=>{/* his friend's music stays there */if(gst&&JB.play)jbStop();gst=0;TT.clear();wait.clear();clear();seat0=PF=JW=null;NQ=[];});
/* nobody near an open cupboard, or it's gone */
const tidy=()=>{for(const n of[...TT.keys()]){const q=n.slice(2),t=n[0],k=t==='s'||t==='f'?cut(q)[0]:t==='m'?TT.get(n).k:q;if(!(t==='d'?state.doors[k]:it(k))){fix(n,0,'h');if(t==='m'&&JB.play)jbStop();continue;}if(t==='f'){const p=wpos('items',k);if(p&&![{p:fp?fp.p:_b.set(0,0,0),y:fp?fp.y:0},...W].some(w=>_a.copy(w.p).multiplyScalar(R+(w.y||0)).distanceTo(p)<5.5))fix(n,0,'h');}}};
CO.tick.push(dt=>{const h=here1();if(!h){if(home0){home0=0;clear();}if(CO.role==='host'&&seat0){fix(seat0,0,'h');seat0=null;}if(CO.role==='host'&&TT.has('m|'))fix('m|',0,'h');J0=JB.play;return;}
  if(!home0){home0=1;if(CO.role==='host'){J0=JB.play;for(const[n,v]of[...TT])if(v!=='h')act(n,v,'h');}}
  seen();const s=seat1();if(s!==seat0){const o=seat0;seat0=s;if(o&&TT.get(o)===CO.id)post(o,0);if(s){if(TT.has(s)&&TT.get(s)!==CO.id)act(s,TT.get(s),'h');else post(s,CO.id);}}
  music();mine(dt);if(RP.size)others();if((fr-=dt)<=0){fr=.4;fronts();}if((slow+=dt)>1){slow=0;if(CO.role==='host')tidy();if(seat0&&!TT.has(seat0))post(seat0,CO.id);const v=TT.get('m|'),P=JB.play;if(v&&P&&P.rec===it(v.k)&&!JW){const b=been(P);if(gst)tune(P,v.t);/* his own never jumps: the others follow */else if(b!=null&&b<lasts(P)&&Math.abs(CO.now()-v.t-b*1000)>300)post('m|',{...v,t:CO.now()-b*1000});}}});
COU.stat=()=>({T:[...TT].map(([n,v])=>n+'='+(n[0]==='p'?'song':J(v&&v.c?{...v,c:v.c.n}:v))),W:W.map(w=>w.id),wait:wait.size,RP:[...RP].map(([k,p])=>[k,p.i,p.n,p.on.size,p.P?+p.P.beat().toFixed(2):0]),seat0,jb:JB.play&&{s:JB.play.cs,at:been(JB.play)}});
}
