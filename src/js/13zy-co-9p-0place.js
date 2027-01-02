/* ---------- playing with friends: everybody flies freely (13zy-co-9p-0place) ---------- the design: tools/friends/TRIPS.md; the trips to the War Zone and the Maze, which the host leads: 9out-0trip (COT)
   Each of us has a place {w where, f 1 he's on his way there, o whose version of it, rk his rocket there}. w = 'h' the host's planet, a world's id, or '' (the title, a guest's own home). It's read off the game itself every moment (mine1), never set by hand.
   The host keeps the list and says who came first: whoever flies to a world where somebody stands lands in THAT one's version (o). Its state is asked from him during the flight, cleaned against one's own copy of the same world, and never saved (st.coG; STORE.set lets nothing with it through).
   A guest away from the host's planet plays in his own profile, as on a trip (COV.own, CO.st 'out'). The line stays open wherever he is, but for his own home: there he hangs up, as always.
   Who leads leaves: the others choose, their own version or home. A friend can take others along in his rocket (RIDE), also to a world they haven't unlocked; nobody gets there alone.
   COG.in() I stand in a world with versions (WS) · COG.same(id) he stands where I do · COG.sub() I'm in somebody else's version · COG.who() the others here · COG.lead() it's mine, and others are here · COG.go(id) fly after him
   COG.send(id, kind, data) from anybody to anybody (the host passes it on) · COG.K[kind] = {clean(d, by), do(d, by)} · COG.all(kind, data) to all who are here
   Messages: gp my place (to the host), gl the list (from him), gm the envelope of COG.send; in it: ask his world, st it, ch what changed in it, no. Test: tools/friends/free.py */
var COG={K:{},P:new Map(),WS:new Set(['mining','atlantis','store','noir','bolon','mecharis'])};
{
const V3=THREE.Vector3,C=CO.C,WS=COG.WS,P=COG.P,safely=(f,...a)=>{try{return f(...a);}catch(e){console.error('friends place',e);}},host=()=>CO.role==='host',guest=()=>CO.role==='guest',up=id=>{const e=$(id);return!!e&&!e.hidden;},own=()=>profile.homeBoom&&WORLDS.nhome?'nhome':'home';
let ME={w:'',f:0,o:'',rk:null},said='',num=0,J=null/* on my way into somebody's version: {w, o, st, sk, t} */,OUT=null/* the version I stand in, somebody else's: {w, o, sk} */,LOST=null,RIDE=null/* {id, w} in his rocket */,GO=null,Q=null/* the card */;
const nm=id=>(id==='h'?CO.host&&CO.host.n:null)||CO.P.get(id)?.n||'Your friend',wn=w=>w==='h'?(host()?worldName(CO.hid0):(CO.host&&CO.host.pl)||'Planet'):w&&WORLDS[w]?worldName(w):'';
COG.name=wn;COG.me=()=>ME;
/* ================= where I am ================= */
const vec3=a=>Array.isArray(a)&&a.length===3&&a.every(x=>typeof x==='number'&&isFinite(x)&&Math.abs(x)<=1.001)&&Math.hypot(...a)>.9?a.slice():null,rkOf=d=>{d=C.obj(d);const p=d&&vec3(d.p);return p?{p,f:vec3(d.f)||[0,0,1],v:C.int(d.v,0,99),l:C.val(d.l,200,4)||null}:null;};
const myRk=()=>{const r=state.items.myrocket;return r&&r.p&&!RIDE?{p:r.p,f:r.f,v:profile.level||0,l:profile.rkLook||null}:null;};
const map=id=>id==='friend'?'h':host()?(id===CO.hid0?'h':id==='home'||id==='nhome'?'':id):id==='home'||id==='nhome'?'':id;
const mine1=()=>{if(!state||!profile||intro&&!intro.takeoff&&!flight)return['',0];if(flight)return[map(flight.dest),1];if(ENG.cine&&rkDest&&rkInside)return[map(rkDest),1];const h=here();return h==='home'&&guest()||COV.on&&h!=='friend'?['',0]:[map(h),0];};
/* ================= who came first ================= at the host alone */
const first=(w,but)=>{let b=null;for(const[id,p]of[...P,[CO.id,ME]])if(id!==but&&p.w===w&&p.o===id&&(!b||p.n<b.n))b={id,n:p.n};return b&&b.id;};
const setP=(id,d)=>{const q=id===CO.id?ME:P.get(id)||{};if(q.w!==d.w||!q.n)d.n=++num;else d.n=q.n;if(WS.has(d.w)){const o=d.o,l=o===CO.id?ME:P.get(o);if(d.new)d.o=id;else if(o&&o!==id&&l&&l.w===d.w&&l.o===o)d.o=o;else if(q.w===d.w&&q.o)d.o=q.o;else d.o=first(d.w,id)||id;if(d.o!==id&&o!==d.o&&!d.f)d.o=id;/* he has landed in his own before he heard of the other one */}else d.o=d.w==='h'?'h':id;
  if(id===CO.id)Object.assign(ME,d);else{P.set(id,d);const p=CO.P.get(id);if(p){p.out=d.w!=='h'&&!!d.w;if(p.out)p.w=0;}}};
const list=()=>[[CO.id,ME],...P].filter(q=>q[0]==='h'||CO.P.has(q[0])).map(([id,p])=>[id,p.w,p.f,p.o,p.rk||0,p.n||0]);
const tell=to=>CO.send('gl',list(),to?{to}:{all:1});
const clean1=d=>{d=C.obj(d);if(!d||typeof d.w!=='string'||!(d.w===''||d.w==='h'||Object.hasOwn(WORLDS,d.w)))return null;return{w:d.w,f:d.f?1:0,o:/^[h1-7]$/.test(d.o)?d.o:'',rk:rkOf(d.rk),...(d.new?{new:1}:{})};};
CO.kind('gp',{from:'guest',clean:clean1,do:(d,by)=>{if(!host())return;setP(by,d);tell();seen();}});
CO.kind('gl',{from:'host',clean:L=>Array.isArray(L)?L.slice(0,8).filter(q=>Array.isArray(q)&&/^[h1-7]$/.test(q[0])).map(q=>[q[0],clean1({w:q[1],f:q[2],o:q[3],rk:q[4]}),C.int(q[5],0,1e9)]).filter(q=>q[1]):null,do:L=>{const on=new Set();for(const[id,d,n]of L){on.add(id);if(id===CO.id){/* only whose version it is */if(d.w===ME.w&&d.o&&ME.f&&d.o!==ME.o){ME.o=d.o;said='';}ME.n=n;continue;}P.set(id,{...d,n});const p=CO.P.get(id);if(p)p.out=d.w!=='h'&&!!d.w;}for(const id of[...P.keys()])if(!on.has(id))P.delete(id);seen();}});
/* my place, whenever it's another one */
const say=fresh=>{const k=JSON.stringify([ME.w,ME.f,ME.o,ME.rk]);if(k===said&&!fresh)return;said=k;const d={w:ME.w,f:ME.f,o:ME.o,rk:ME.rk,...(fresh?{new:1}:{})};if(host()){setP('h',d);tell();seen();}else if(guest())CO.send('gp',d);};
const look=()=>{if(!CO.role)return;const[w,f]=mine1(),was=ME.w,f0=ME.f;if(w!==was)ME={w,f,o:WS.has(w)?first(w,CO.id)||CO.id:w==='h'?'h':CO.id,rk:null,n:0};ME.f=f;ME.rk=!f&&w&&w!=='h'?safely(myRk)||null:null;if(w!==was||f!==f0)need();say();};
/* ================= envelopes ================= */
COG.send=(id,k,d,u)=>{if(!CO.role||id===CO.id)return;const m={t:id,k,d},o=u?{u:1}:{};if(host())CO.send('gm',m,{to:id,...o});else CO.send('gm',m,o);};
CO.kind('gm',{from:'any',clean:(m,by)=>{m=C.obj(m);return m&&/^[h1-7]$/.test(m.t)&&typeof m.k==='string'&&Object.hasOwn(COG.K,m.k)?m:null;},do:(m,by)=>{if(host()&&m.t!=='h'){const p=CO.P.get(m.t);if(p&&p.in&&m.t!==by)CO.send('gm',m,{to:m.t,b:by});return;}if(m.t!==CO.id)return;const K=COG.K[m.k];let v;try{v=K.clean?K.clean(m.d,by):m.d;}catch(e){return;}if(v!=null)K.do(v,by);}});
/* ================= who is where I am ================= */
COG.in=()=>!!CO.role&&!flight&&!!ME.w&&WS.has(ME.w)&&!ME.f&&!!state&&state.visit===ME.w;
const at=p=>!!p&&!p.f&&p.w===ME.w&&p.o===ME.o;COG.same=id=>COG.in()&&at(P.get(id));/* as COT.same, wherever he and I are */COG.near=id=>{if(COG.in())return at(P.get(id));const p=P.get(id);return!(p&&p.w!=='h'&&!COT.L.has(id))&&COT.same(id);};COG.at=id=>{const p=P.get(id);return p?p.w:null;};COG.who=()=>COG.in()?[...P].filter(([id,p])=>CO.P.has(id)&&at(p)).map(q=>q[0]):[];
COG.sub=()=>!!state&&!!state.coG;COG.lead=()=>COG.in()&&ME.o===CO.id&&COG.who().length>0;COG.all=(k,d,u)=>{for(const id of COG.who())COG.send(id,k,d,u);};COG.boss=()=>COG.in()?ME.o:null;
/* ================= the world itself ================= */
/* what may stand where: learnt from this game's own copy of the same world. Numbers stay within four times what is in there, lists within four times their length */
const learn=(v,t)=>{t=t||{};if(typeof v==='number')t.n=Math.max(t.n||0,Math.abs(v));else if(typeof v==='string')t.s=1;else if(typeof v==='boolean')t.b=1;else if(Array.isArray(v)){const a=t.a||(t.a={t:{},n:0});a.n=Math.max(a.n,v.length);for(const q of v)learn(q,a.t);}else if(v&&typeof v==='object'){const o=t.o||(t.o={});for(const k in v)o[k]=learn(v[k],o[k]);}else t.z=1;return t;};
const NO={};const like=(v,t,k)=>{if(v===null)return t.z?null:NO;if(typeof v==='number')return t.n==null||!isFinite(v)||Math.abs(v)>(k==='seed'?4.3e9:t.n*4+10)?NO:v;if(typeof v==='string')return t.s&&v.length<80?v:NO;if(typeof v==='boolean')return t.b?v:NO;
  if(Array.isArray(v)){if(!t.a||v.length>t.a.n*4+40)return NO;const r=[];for(const q of v){const x=like(q,t.a.t);if(x===NO)return NO;r.push(x);}return r;}const o={};if(!t.o)return NO;for(const q in t.o)if(Object.hasOwn(v,q)){const x=like(v[q],t.o[q],q);if(x===NO)return NO;o[q]=x;}return o;};
const TAB=['lots','walls','floors','items','doors','windows','bridges','fills','plines'],BASE=new Set(['v','credits','storage','visit','coG','savedAt',...TAB]);
const mineOf=w=>state&&state.visit===w&&!state.coG?state:WORLDS[w].load();
const pack=w=>{const s=mineOf(w),o={};for(const k in s)if(k!=='storage'&&k!=='credits'&&k!=='visit')o[k]=s[k];if(s.items){o.items={};for(const k in s.items){const r=s.items[k];if(r&&r.type!=='wreck'&&!r.tmp)o.items[k]=r;}}return o;};
const take=(w,d,o)=>{d=C.val(d,250000,9);if(!C.obj(d))return null;const b=JSON.parse(JSON.stringify(mineOf(w)));delete b.visit;const st={...b,credits:0,storage:{},coG:o};if(C.num(d.size,0,1e4)!==b.size)return null;
  for(const t of TAB){const M=C.obj(d[t])||{},K=Object.keys(M);if(K.length>(t==='items'?40000:9000))return null;const X=st[t]={};for(const k of K){const r=COW.in.rec1(t,k,M[k]);if(r)X[k]=r;}}
  for(const t of['walls','floors','items'])for(const k in st[t])if(st[t][k].lot&&!st.lots[st[t][k].lot])delete st[t][k];
  const T=learn(b);for(const k in b)if(!BASE.has(k)&&Object.hasOwn(d,k)){const t=T.o[k],v=like(d[k],t,k);if(v!==NO)st[k]=v;else if(b[k]&&typeof b[k]==='object'&&!Object.keys(b[k]).length&&C.obj(d[k]))st[k]=d[k];}return st;};
COG.pack=pack;COG.take=take;
/* nothing of a friend's is ever saved over one's own */
{const f0=STORE.set;STORE.set=function(k,v){if(v&&typeof v==='object'&&v.coG)return true;return f0.apply(this,arguments);};}
COG.K.ask={clean:d=>WS.has(d)?d:null,do:(w,by)=>{if(!COG.in()||ME.w!==w||ME.o!==CO.id||state.coG){COG.send(by,'no',w);return;}safely(()=>COG.send(by,'st',{w,st:pack(w),sk:(profile.skyT||0)-(guest()?CO.off/1000:0)}));MB.set(by,1);if(!S)snap();}};
COG.K.st={clean:(d,by)=>{d=C.obj(d);if(!d||!J||J.w!==d.w||J.o!==by||J.st)return null;const st=safely(take,d.w,d.st,by);return st?{st,sk:C.num(d.sk,-1e10,1e10)}:{bad:1};},do:d=>{if(d.bad){J.o=CO.id;return;}J.st=d.st;J.sk=d.sk;}};
COG.K.no={clean:d=>WS.has(d)?d:null,do:(w,by)=>{if(J&&J.w===w&&J.o===by)J.a=Math.min(J.a,1.2);}};
/* I'm flying to where somebody is: his version is asked for */
const need=()=>{if(ME.f&&WS.has(ME.w)){if(!J||J.w!==ME.w)J={w:ME.w,o:CO.id,st:null,sk:null,t:0,a:0};}else if(!flight)J=null;};
/* ================= landing ================= */
const noGo={};/* free places beside where the rockets come down: out from the middle, past the others' rockets, things and water */
const spot=(st,d0,w)=>{const Rr=st.size/2,R0=R,rk=[...P.values()].filter(p=>p.w===w&&p.o===ME.o&&p.rk).map(p=>new V3(...p.rk.p));if(!rk.some(p=>p.angleTo(d0)*Rr<7))return null;R=Rr;try{const its=Object.values(st.items).filter(x=>x.p&&!x.lot&&x.type!=='wreck').map(x=>[new V3(...x.p),(RAD[x.type]||.8)+1.6]),lots=Object.values(st.lots).map(l=>[new V3(...l.c),Math.max(l.w,l.h)*T/2+2.4]),h0=landY(d0,st),[e1,e2]=basisAt(d0);
  for(let m=8;m<34;m+=2)for(let k=0;k<20;k++){const a=(+CO.id||0)*.89+k/20*6.2832,p=d0.clone().multiplyScalar(Math.cos(m/Rr)).addScaledVector(e1,Math.cos(a)*Math.sin(m/Rr)).addScaledVector(e2,Math.sin(a)*Math.sin(m/Rr)).normalize();
    if(rk.every(q=>q.angleTo(p)*Rr>6.5)&&its.every(([q,r])=>q.angleTo(p)*Rr>r)&&lots.every(([q,r])=>q.angleTo(p)*Rr>r)&&waterDist(p,st.water)>1.6&&Math.abs(landY(p,st)-h0)<1.6&&(!COG.free[w]||COG.free[w](p,Rr)))return p;}return null;}finally{R=R0;}};COG.free={};
/* a bay with a friend's rocket in it is taken */
{const f0=rkparkBay;rkparkBay=function(st){const w=J&&J.st===st?J.w:null;if(!w)return f0.apply(this,arguments);const K=[];for(const[id,p]of P)if(p.w===w&&p.rk){const k='~rg'+id;st.items[k]={type:'wreck',p:p.rk.p,rocketOf:1};K.push(k);}try{return f0.apply(this,arguments);}finally{for(const k of K)delete st.items[k];}};}
{const a0=arrive;arrive=function(){const F=flight;if(!F||!CO.role&&!J||COT.T&&COT.T.to===F.dest&&COT.W[F.dest])return a0.apply(this,arguments);const was=!!GO,L=J&&J.w===F.dest&&J.st?J:null;let l0=null;
  const self=!L&&!!J&&!!J.jump;if(L){const W=WORLDS[F.dest],p=RIDE&&RIDE.w===F.dest&&P.get(RIDE.id),rk=p&&p.w===F.dest&&p.rk;L.st.coG=L.o;ME.o=L.o;l0=W.load;W.load=()=>L.st;if(rk){F.landD=new V3(...rk.p);F.landF=new V3(...rk.f);}else{const b=rkparkBay(L.st),q=b?b.d:spot(L.st,F.landD.clone().normalize(),F.dest);if(q)F.landD=q.clone();RIDE=null;}}else if(RIDE){const p=P.get(RIDE.id),rk=p&&p.rk;if(F.dest!==RIDE.w||!rk)RIDE=null;}
  const b0=rkparkBay;if(RIDE)rkparkBay=()=>null;let r;try{r=a0.apply(this,arguments);}finally{rkparkBay=b0;if(l0)WORLDS[F.dest].load=l0;if(was)COV.out=0;}
  GO=null;J=null;OUT=L?{w:F.dest,o:L.o,sk:L.sk}:null;LOST=null;if(guest()&&state&&state.visit&&state.visit!=='friend'&&state.visit!=='nhome'&&!COT.in()){if(CO.st!=='out')CO.to('out');COW.end();}
  if(!L&&WS.has(F.dest)&&(self||ME.o!==CO.id)){ME.o=CO.id;ME.w=F.dest;ME.f=0;say(1);}look();rockets(0);return r;};}
/* its state isn't here yet: round the planet for a moment */
const hold=dt=>{if(!J||!flight||flight.dest!==J.w)return;const o=ME.o||CO.id;if(J.o!==o){J.o=o;J.st=null;J.a=0;J.t=0;}const far=o!==CO.id&&!J.st,pr=RIDE&&P.get(RIDE.id),late=pr&&pr.w===J.w&&!pr.rk;if(!far&&!late)return;if(far&&(J.a-=dt)<=0){J.a=5;COG.send(o,'ask',J.w);}if(flight.t>.9&&(J.t+=dt)<25)flight.t=.9;else if(J.t>=25){if(far)J.o=ME.o=CO.id;else if(late)RIDE=null;}};
/* the same sun for all of us */
{const f0=orbNow;orbNow=function(){return OUT&&!ORB.hold&&!flight&&state&&state.coG?Date.now()/1000+(OUT.off=guest()?CO.off/1000:OUT.off||0)+OUT.sk:f0();};}
/* ================= what changes in it ================= whoever leads tells the others */
const MB=new Map();let S=null,it=null,out=[],ct=0;
const text=(t,r)=>r==null||t==='items'&&(r.type==='wreck'||r.tmp)?undefined:JSON.stringify(r);
function*round(all){for(;;){let n=0;for(const t of TAB){const M=S.get(t),X=state[t]||{};for(const k of Object.keys(X)){const s=text(t,X[k]);if(s!==M.get(k)){if(s===undefined)M.delete(k);else M.set(k,s);if(!all)out.push([t,k,s===undefined?null:JSON.parse(s)]);}if(!all&&++n>=260){n=0;yield;}}for(const k of[...M.keys()])if(!(k in X)){M.delete(k);if(!all)out.push([t,k,null]);}}if(all)return;yield;}}
const snap=()=>{S=new Map(TAB.map(t=>[t,new Map()]));for(const _ of round(1));it=round();};
const leadTick=dt=>{if(!COG.in()||ME.o!==CO.id||state.coG||!MB.size){S=it=null;out=[];return;}for(const id of[...MB.keys()]){const p=P.get(id);if(!p||p.w!==ME.w||p.o!==CO.id&&!p.f)MB.delete(id);}if(!S){snap();return;}it.next();if((ct+=dt)<.3)return;ct=0;if(out.length){const c=out.splice(0,3000);for(const id of MB.keys())COG.send(id,'ch',c);}};
const wait=[];COG.K.ch={clean:(d,by)=>{if(!Array.isArray(d)||d.length>3000||by!==(OUT?OUT.o:J&&J.o))return null;const o=[];for(const q of d){if(!Array.isArray(q)||!TAB.includes(q[0]))continue;const v=COW.in.rec1(q[0],q[1],q[2]??null);if(v!==undefined)o.push([q[0],q[1],v]);}return o;},do:c=>{wait.push(...c);if(wait.length>60000)wait.length=0;}};
let com=0;const subTick=()=>{if(!OUT||!state||!state.coG){if(!J)wait.length=0;return;}if(LND.on||LND.q.length||flight)return;if(wait.length){for(const[t,k,r]of wait.splice(0,600))safely(COW.in.put,t,k,r);com=1;}if(com){COW.in.draw(6);if(!wait.length&&++com>30){com=0;try{commit();}catch(e){}}}};
/* ================= the others' rockets ================= */
COG.rk=id=>{const p=P.get(id);return p&&at(p)&&p.rk||null;};
const sig=new Map(),rockets=fly=>{if(!COT.in()&&!flight)for(const p of CO.P.values()){const h=!COG.in(),r=h?((host()?CO.home1():CO.at())?p.rk||null:null):COG.rk(p.id),s=(h?'h':ME.w+ME.o)+JSON.stringify(r);if(sig.get(p.id)===s)continue;sig.set(p.id,s);COP.rocket(p.id,r,fly);}ridden();};
/* in his rocket: mine isn't there. Once he has flown off, it is */
const ridden=()=>{const o=objs.items.get('myrocket');if(!o)return;const hide=!!RIDE&&COG.in();if(o.userData.coR!==hide&&(hide||o.userData.coR)){o.userData.coR=hide;o.traverse(m=>{if(hide)m.layers.disable(0);else m.layers.enable(0);});}};
/* ================= off ================= */
const black=(on,s=.3)=>{const el=psFadeEl();el.style.transition=`opacity ${s}s`;el.style.opacity=on?1:0;};
const free=()=>!flight&&!LND.on&&!moving&&!drag&&!SAVEG.busy&&!PAV.on&&!(fp&&(fp.hs||fp.dive))&&!VIT.down&&!CIN.on&&!ALS&&!NEED.trip&&!dlg&&!BOL.ride&&!ENG.cine&&!(rkInside&&rkInside.out);
/* a guest takes off from the host's planet: his own game is in place from here on, the line stays */
const ready=d=>{if(!guest()||!COV.there()||COV.out||d==='friend'||d===own()||COT.T&&COT.T.to===d&&COT.W[d])return false;COV.own(1);COV.out=1;GO={d,t:0};return true;};
const undo=()=>{if(!GO)return;GO=null;if(COV.on&&!flight){COV.out=0;COV.own(0);CO.send('here',1);}};
{const f0=launchTo;launchTo=function(d){const r0=ready(d),r=f0.apply(this,arguments);if(r0&&!r)undo();return r;};}
{const f0=startFlight;startFlight=function(d){const r0=ready(d);const r=f0.apply(this,arguments);if(!flight){if(r0)undo();return r;}if(COV.on&&COV.out&&GO)CO.send('here',2);else if(guest()&&CO.st==='out'&&!COV.on&&!COT.in()&&d===own()){/* home: the line goes */setTimeout(()=>{if(guest()&&!COV.on)CO.hang(null);},400);}
  if(RIDE&&RIDE.w!==d)RIDE=null;OUT=null;hideCard();return r;};}
/* also to a world he hasn't unlocked: in his friend's rocket, and only there. And who is where */
{const f0=worldRow;worldRow=function(id){if(RIDE&&RIDE.w===id&&RIDE.go)return{ok:true,note:'Fly ▶'};const r=f0.apply(this,arguments);if(r&&r.ok&&CO.role){const L=[...P].filter(([i,p])=>CO.P.has(i)&&p.w===map(id)&&p.w&&!p.f).map(q=>nm(q[0]));if(L.length)return{...r,note:(L.length>1?L.length+' friends':L[0])+' ▶',co:L};}return r;};}
/* straight into the air (in a friend's rocket, or after him), or dark and there */
const fly=(w,ride)=>{if(!free())return false;if(ride)RIDE={id:ride,w,go:1};else RIDE=null;black(1);setTimeout(()=>{try{COV.shut();if(!fp){safely(()=>{setTool('look');closePop();deselectLot();});backHere();}const id=w==='h'?CO.hid0:w;
    if(here()===id)jump(id);else{if(guest())ready(id);if((profile.level||0)<1&&!ride||COV.on&&!COV.fly)jump(id);else{if(!rkInside)enterRocketNow();if(!rkInside)throw new Error('no cockpit');RI.tr=null;RI.deck=0;RI.seat='pilot';if(!minis.get(id))refreshMini();rkDest=id;startFlight(id);if(!flight)throw new Error('no flight');}}}catch(e){console.error('friends place',e);RIDE=null;undo();}if(RIDE)RIDE.go=0;black(0,.7);},340);return true;};
/* no film: the version of this world that is the right one now */
const jump=w=>{if(rkInside)exitRocketQuiet();const o=first(w,CO.id);J={w,o:CO.id,st:null,sk:null,t:0,a:0,jump:1};const land=()=>{const st=J&&J.st||WORLDS[w].load();black(1,0);flight={t:1,dur:1,dest:w,from:here(),landD:drySpot(st,landNear(w,st)||waterSpot(st,null)).normalize(),landF:st.landF?new V3(...st.landF):null,bay:null,dst:st};ME.w=w;ME.f=1;ME.o=J&&J.st?J.o:CO.id;try{arrive();}catch(e){flight=null;console.error('friends place',e);}black(0,.8);};
  if(WS.has(w)&&o){J.o=o;let n=0;COG.send(o,'ask',w);const t=setInterval(()=>{if(J&&J.w===w&&J.st||++n>60){clearInterval(t);safely(land);}},120);}else land();};
/* may I go where he is, and how: 1 yes, 2 only in his rocket, 0 no */
COG.can=id=>{const p=P.get(id);if(!p||!CO.P.has(id)||!p.w||p.f||COG.same(id))return 0;if(p.w==='h')return ME.w==='h'?0:1;if(ME.w===p.w&&!ME.f)return WS.has(p.w)&&p.o!==ME.o?1:0;if(!WS.has(p.w))return 0;return worldHave(p.w)&&(profile.level||0)>=(WORLDS[p.w].req||1)?1:2;};
COG.go=id=>{const c=COG.can(id),p=P.get(id);if(c===2){toast(`${wn(p.w)} is locked. Fly along in ${nm(id)}’s rocket`);return false;}if(!c)return false;if(!free()){toast('Not right now');return false;}if(p.w==='h'&&guest()){toHost();return true;}return fly(p.w);};
/* to the host's planet, as a visitor */
const toHost=COG.toHost=()=>{if(CO.st!=='out')return;RIDE=null;CO.to('loading');CO.k=0;CO.changed();CO.send('want',1);};
/* home for good */
const leave=()=>{RIDE=null;try{COV.shut();const to=own();if((profile.level||0)>=1&&worldRow(to).ok){if(!fp.inRocket)enterRocketNow();if(!rkInside)throw new Error('no cockpit');if(!minis.get(to))refreshMini();startFlight(to);if(flight)return;}throw new Error('no flight');}catch(e){console.warn('friends place',e);black(1);setTimeout(()=>{try{if(rkInside)exitRocketQuiet();if(guest())CO.hang(null);OUT=null;homeEnter(homeSlot);if(!fp)enterFP();}catch(x){console.error('friends place',x);}black(0,.7);},340);}};
{const h0=CO.home;CO.home=function(){if(guest()&&CO.st==='out'&&!COT.in()&&!COV.on){if(flight)return;leave();return;}return h0.apply(this,arguments);};}
{const g0=goMainMenu;goMainMenu=function(){if(CO.role&&OUT&&!flight){const w=OUT.w;OUT=null;if(guest())CO.hang(null);/* the menu stands over his own version */safely(()=>{state=bindWallet(WORLDS[w].load());state.visit=w;landWorld(state,active);LND.on=false;});}else if(guest()&&CO.st==='out'&&!COV.on&&!COT.in())CO.hang(null);return g0.apply(this,arguments);};}
/* ================= nobody builds in a friend's version ================= */
{const f0=exitFP;exitFP=function(t){if(COG.sub()&&t!==true){toast(`${nm(state.coG)} builds here`);return;}return f0.apply(this,arguments);};}
/* ================= cards ================= {k what, id whose, w where} */
let card=null,lk=0;const gone=new Set();
const mkCard=()=>{const{ART,svg,el,btn}=COS.part;card=el('div');card.className='coCard';card.hidden=true;card.setAttribute('role','dialog');const b=el('div','ob');b.appendChild(svg('op','0 0 620 300',ART.paper(608,288,11),'preserveAspectRatio="none"'));b.appendChild(svg('or','-90 -240 180 300',ART.rocket()));
  const f=card.F={fc:el('div','of'),n:el('small'),h:el('h2'),s:el('i','os'),y:btn('oy','',()=>{const q=Q;cue('open');hideCard();if(q)safely(q.yes);}),x:btn('ox','',()=>{const q=Q;cue('close');hideCard();if(q)safely(q.no);})};const r=el('div','ot'),q=el('div','oq');q.append(f.y,f.x);r.append(f.n,f.h,q);b.append(f.fc,r,f.s);card.appendChild(b);document.body.appendChild(card);card.id='coGo';MOUSE_PANELS.push('coGo');
  addEventListener('keydown',e=>{if(card.hidden)return;if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();f.x.click();return;}if(e.code==='Enter'&&document.activeElement!==f.x){e.preventDefault();e.stopImmediatePropagation();f.y.click();return;}if(!['Tab','Enter','Space'].includes(e.code))e.stopImmediatePropagation();},true);};
const hideCard=()=>{Q=null;clearInterval(lk);lk=0;if(card&&!card.hidden){card.hidden=true;keys.clear();if(fp&&!flight)try{lockPointer();}catch(e){}}};
const show=q=>{if(!COS.part)return;if(!card)mkCard();const{cut,disc,face}=COS.part,F=card.F;Q={...q,t:q.s||0};F.n.textContent=q.a;F.h.textContent=q.b;F.y.textContent=q.y;F.x.textContent=q.x;F.s.textContent=q.s||'';card.setAttribute('aria-label',q.a+' '+q.b);F.h.style.fontSize=q.b.length>9?`calc(${Math.max(34,Math.round(74*9/q.b.length))}*var(--u))`:'';F.fc.replaceChildren(F.d=disc(''));card.hidden=false;keys.clear();try{document.exitPointerLock();}catch(e){}cue('open');F.y.focus({preventScroll:true});const f=()=>{safely(COS.face.step);safely(face,F.d,{id:q.id,...(q.l?{l:q.l}:{})});};f();clearInterval(lk);lk=setInterval(f,120);};
COG.card=()=>Q&&{k:Q.k,id:Q.id,w:Q.w,t:Q.t};
/* the list has changed: does it concern me? */
const was=new Map();const seen=()=>{for(const[id,p]of P){const o=was.get(id),here_=o&&!o.f&&o.w===ME.w&&o.o===ME.o&&!ME.f&&!!ME.w;was.set(id,{...p});if(!o||!CO.P.has(id))continue;
    /* he takes off from where I stand */if(here_&&p.f&&p.w&&p.w!==ME.w&&(WS.has(p.w)||p.w==='h')&&!flight&&!(COV.on&&COV.first)&&!(COT.T&&COT.T.to===p.w)){if(!Q||Q.k==='fly')show({k:'fly',id,w:p.w,a:COS.part.cut(nm(id),14)+' flies to',b:wn(p.w).replace(/^The /,''),y:'Fly along',x:'Stay',yes:()=>along(id,p.w),no:()=>left(id,o.o)});}
    else if(Q&&Q.k==='fly'&&Q.id===id&&(p.w!==Q.w))/* he isn't going after all */{hideCard();}
    else if(here_&&OUT&&OUT.o===id&&(p.w!==ME.w||p.o!==id)&&!(p.f&&Q))left(id,id);}
  for(const id of[...was.keys()])if(!P.has(id)){const o=was.get(id);was.delete(id);if(Q&&Q.k==='fly'&&Q.id===id)hideCard();if(OUT&&OUT.o===id&&o)left(id,id);}
  rockets(1);CO.changed();};
const along=(id,w)=>{const p=P.get(id);if(!p||p.w!==w){toast(`${nm(id)} isn’t flying any more`);left(id,OUT&&OUT.o);return;}if(!free()){toast('Not right now');left(id,OUT&&OUT.o);return;}if(w==='h'&&guest()){toHost();return;}fly(w,id);};
/* whose version it is has gone: my own one of it, or home. In a locked world: only home */
let lastN='';const left=(id,o)=>{if(!OUT||OUT.o!==id&&OUT.o!==o||flight)return;const p=P.get(OUT.o);if(p&&p.w===OUT.w&&p.o===OUT.o)return;if(Q&&Q.k==='left')return;const w=OUT.w,may=worldHave(w)&&(profile.level||0)>=(WORLDS[w].req||1),n=COS.part?COS.part.cut(CO.P.get(OUT.o)?.n||gn.get(OUT.o)||CO.last&&CO.last.n||'Your friend',14):'';
  show({k:'left',id:OUT.o,w,l:gl.get(OUT.o),a:n+' has left',b:wn(w).replace(/^The /,''),y:may?'My own version':'Fly home',x:may?'Fly home':'Close',s:may?30:0,yes:()=>{if(may)fly(w);else home_();},no:()=>{if(may)home_();else LOST={t:20};}});};
const home_=()=>{if(host()){fly('h');return;}leave();};
/* names and looks of those who have gone */const gn=new Map(),gl=new Map();CO.when('join',id=>{const p=CO.P.get(id);if(p)gn.set(id,p.n);if(host())queueMicrotask(()=>tell(id));});CO.when('look',(id,l)=>gl.set(id,l));
CO.when('leave',(id,why,p)=>{if(p)gn.set(id,p.n);if(why==='end')return;if(P.has(id)){P.delete(id);if(host())tell();seen();}});
CO.when('start',()=>{P.clear();was.clear();said='';num=0;ME={w:'',f:0,o:'',rk:null};J=Q=null;MB.clear();sig.clear();});
CO.when('end',(why,role)=>{const o=OUT;P.clear();was.clear();MB.clear();said='';hideCard();if(GO&&COV.on)GO=null;if(o&&!flight&&state&&state.coG)left(o.o,o.o);});
/* ================= every frame ================= */
const tick=dt=>{look();hold(dt);leadTick(dt);subTick();ridden();
  if(GO&&!flight&&!ENG.cine&&!up('clsPan')&&(GO.t+=dt)>1.5&&!RI.dest)undo();else if(GO&&(flight||ENG.cine))GO.t=0;
  if(RIDE&&!flight&&!LND.on&&COG.in()){const p=P.get(RIDE.id);if(!p||p.w!==RIDE.w||p.f)RIDE=null;}
  if(LOST&&(LOST.t-=dt)<0){LOST=null;if(OUT&&free())home_();}
  if(Q&&Q.s&&!VIT.down){const a=Math.ceil(Q.t);Q.t-=dt;const b=Math.ceil(Q.t);if(a!==b&&card)card.F.s.textContent=Math.max(0,b);if(Q.t<=0&&free()){const q=Q;hideCard();safely(q.yes);}}
  /* nobody's any more, and no card: it was shut, or he was flying */if(OUT&&!Q&&!LOST&&!flight&&!LND.on&&state&&state.coG&&!GO&&!J){const p=P.get(OUT.o);if(!CO.role||!p||p.w!==OUT.w||p.o!==OUT.o)left(OUT.o,OUT.o);}};
{const b0=bolTick;bolTick=function(dt){b0(dt);if(CO.role||OUT||GO||J)safe(tick,dt);};}
CO.pulse.push(()=>{if(document.hidden)safely(look);});
COG.stat=()=>({me:{...ME},P:[...P].map(([id,p])=>[id,p.w,p.f,p.o,!!p.rk]),sub:COG.sub(),J:J&&{w:J.w,o:J.o,st:!!J.st,t:J.t},OUT,RIDE,GO,Q:COG.card(),MB:[...MB.keys()],who:COG.who(),st:CO.st});
}
