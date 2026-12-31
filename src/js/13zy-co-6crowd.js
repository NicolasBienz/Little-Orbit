/* ---------- whatever lives on the host's planet, his guests see as he does (13zy-co-6crowd) ---------- the table of what is sent and what each side works out for itself: notes/friends.md
   The host's game alone runs the businesses, the guests' games draw what he tells them: with the game's own bodies, dishes, things and animals, so it looks the same without any picture or shape going over the line.
   Host: a SOURCE looks over its things six times a second and says `put(o, ty, p, m, st, info)`: o the object (it gets a number), p where it is (world), m its place as whole numbers (changes when it moves), st what it's doing, info what it is.
     Each guest gets only what is within FAR metres and not behind the planet, and only what changed: places over the quick line ('cw', 6 times a second near, seldomer far off), all the rest over the safe one ('cx': n new, s doing, m where it came to rest, d gone).
   Guest: KIND[ty] = {info, st: cleaners, make(E), set(E), step(E, dt), drop(E)}. He draws LATE ms behind, between two places he knows (E.b = [[time, m], ...]).
   A thing somebody carries is told once as a place beside the one who carries it (st.w = his number), and goes along with him there.
   COC.stat() = rows, bytes. Test: tools/friends/crowd.js */
var COC={E:new Map(),n:0,SRC:[],KIND:{},ev:null};
{
const V3=THREE.Vector3,C=CO.C,{num,int,obj}=C,FAR=45,LATE=200,HZ=1/6,MOD=1e7,rnd=Math.round,_a=new V3(),_b=new V3(),_c=new V3(),_q=new THREE.Quaternion(),_r=new THREE.Quaternion(),_s=new V3(),_m=new THREE.Matrix4(),_n=new THREE.Matrix4();
const word=(v,n=40)=>typeof v==='string'&&v.length<=n&&/^[\w~!|.:'&-]*$/.test(v)&&!(v in{})?v:'';
const SRC=COC.SRC,KIND=COC.KIND;
/* ================= the host ================= */
let ids=new WeakMap(),uid=0,ent=new Map(),tk=0,ht=0,bytes=0,rows=0,G=new Map();
const idOf=o=>{let i=ids.get(o);if(!i)ids.set(o,i=++uid);return i;};
const same=(a,b)=>{if(!a||!b||a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true;};
/* sb: a cheap text of st, when making the whole of it costs more */
const put=(o,ty,p,m,st,info)=>{const id=idOf(o);let e=ent.get(id);if(!e){e={id,ty,p:new V3(),m:null,vm:0,vs:0,vi:0,S:null,I:null,st:null,info:null,t:0};ent.set(id,e);}e.tk=tk;e.p.copy(p);if(m&&!same(m,e.m)){e.m=m;e.vm++;e.t=now();e.L=0;for(const x of m)e.L+=(x<0?2:1)+(Math.abs(x)<10?1:Math.abs(x)<100?2:Math.abs(x)<1000?3:Math.abs(x)<10000?4:5);}
  const S=JSON.stringify(st);if(S!==e.S){e.S=S;e.st=st;e.vs++;}if(info!==e.info0){e.info0=info;const I=JSON.stringify(info);if(I!==e.I){e.I=I;e.info=info;e.vi++;}}return e;};
COC.put=put;
const now=()=>Date.now()%MOD;
/* where that guest is; without the people's part nobody knows: then all of it goes to him */
const eye=id=>{try{const q=typeof COP!=='undefined'&&COP.at?COP.at(id):null;return q&&q.p?_c.copy(q.p).normalize().multiplyScalar(R+(q.y||0)):null;}catch(e){return null;}};
const sees=(p,at,k)=>{if(!at)return 1;const d=p.distanceTo(at);if(d>FAR*k)return 0;const a=p.angleTo(at)*R,up=p.length()-R;/* over the horizon: from 5 m up (third person) to 3 m over it */return a>(Math.sqrt(2*R*(at.length()-R+5))+Math.sqrt(2*R*Math.max(0,up+3))+3)*k?0:d;};
const say=(k,d,o)=>{CO.send(k,d,o);};
const tell=(g,id)=>{const at0=eye(id),at=at0?at0.clone():null,T=now(),N=[],S=[],M=[],D=[];let q=[],ql=0,rl=0;
  const flush=()=>{if(q.length){say('cw',[T,q],{u:1,to:id,at:1});bytes+=ql+30;}q=[];ql=0;},rel=()=>{if(N.length||S.length||M.length||D.length){say('cx',{T,n:N.splice(0),s:S.splice(0),m:M.splice(0),d:D.splice(0)},{to:id,at:1});bytes+=rl+50;}rl=0;};
  for(const e of ent.values()){const h=g.get(e.id),d=sees(e.p,at,h?1.08:1);if(!d){if(h){g.delete(e.id);D.push(e.id);rl+=6;}continue;}
    /* somebody's thing never before himself */if(!h||h.vi!==e.vi){if(rl>2600)rel();N.push([e.id,e.ty,e.info,e.st,e.m]);rl+=e.I.length+e.S.length+(e.L||0)+16;g.set(e.id,{vi:e.vi,vs:e.vs,vm:e.vm,t:T,k:0});rows++;continue;}
    if(h.vs!==e.vs){if(rl>2600)rel();h.vs=e.vs;/* put down: where, in the same word */const z=e.ty==='o'&&!e.st.w&&e.m;S.push(z?[e.id,e.st,e.m]:[e.id,e.st]);if(z){h.vm=e.vm;h.k=0;}rl+=e.S.length+9+(z?e.L:0);rows++;}
    if(h.vm!==e.vm){const w=d<18?0:d<32?300:600;if(w&&(T-h.t+MOD)%MOD<w)continue;h.vm=e.vm;h.t=T;h.k=1;if(ql+e.L+8>960)flush();q.push([e.id,...e.m]);ql+=e.L+8;rows++;}
    else if(h.k&&(T-e.t+MOD)%MOD>260){h.k=0;M.push([e.id,...e.m]);rl+=e.L+8;}}
  for(const i of g.keys())if(!ent.has(i)){g.delete(i);D.push(i);rl+=6;}
  flush();rel();};
const host=dt=>{if((ht-=dt)>0)return;ht=ht<-HZ?HZ:ht+HZ;let any=0;for(const p of CO.P.values())if(p.here)any=1;if(!any){if(ent.size)ent.clear();if(G.size)G.clear();return;}
  /* while he's away nothing of it runs: his guests' own animals take over */const hm=CO.home1();if(!hm&&!ent.size)return;tk++;if(hm)for(const f of SRC)safe(f,HZ);for(const e of ent.values())if(e.tk!==tk)ent.delete(e.id);
  for(const p of CO.P.values()){if(!p.here){G.delete(p.id);continue;}let g=G.get(p.id);if(!g)G.set(p.id,g=new Map());tell(g,p.id);}};
/* something short that happens (a heart over a head): to those who can see it */
const ev=(p,d)=>{if(CO.role!=='host'||!CO.home1())return;for(const q of CO.P.values())if(q.here&&sees(p,eye(q.id),.7))CO.send('ce',d,{to:q.id,at:1});};COC.ev=ev;
CO.kind('cwq',{clean:d=>d===1?1:null,do:(d,by)=>{const g=G.get(by);if(g&&now()-(g.q||0)>2000){g.clear();g.q=now();}}});
/* ================= the guest ================= */
const E=COC.E,MAXE=900;let root=null,lostAt=0,askT=0;
const mAt=(m,n)=>Array.isArray(m)&&n&&m.length===n&&m.every(x=>typeof x==='number'&&isFinite(x)&&Math.abs(x)<=9e4)?m.map(Math.round):null;
const drop=(e,now)=>{E.delete(e.id);e.off=1;try{e.K.drop(e,now);}catch(x){console.error('crowd',x);}};
const wipe=()=>{for(const e of[...E.values()])drop(e,1);E.clear();for(const f of COC.END)f();if(root){root.removeFromParent();RSP.leave(root);root=null;COC.root=null;}};COC.END=[];COC.wipe=wipe;
const on=()=>CO.at()&&COV.there&&COV.there();
const begin=()=>{if(root)return;root=COC.root=new THREE.Group();root.name='crowd';scene.add(root);};
const T0=T=>{let d=T-CO.now()%MOD;if(d>MOD/2)d-=MOD;if(d<-MOD/2)d+=MOD;return CO.now()+d;};/* the host's time of a message on our clock of his */
const place=(e,T,m,rest)=>{const B=e.b,l=B[B.length-1];if(!l){B.push([T,m]);return;}if(T<=l[0]){if(rest&&same(l[1],m))return;if(rest)l[1]=m;return;}const g=T-l[0];
  /* he stood still until just now */if(g>900)B.push([T-e.g,l[1]]);else{e.g+=(Math.max(120,g)-e.g)*.3;}B.push([T,m]);if(B.length>12)B.splice(0,B.length-12);};
const NO=()=>0;const enter=(a,T)=>{if(!Array.isArray(a)||a.length!==5)return;const id=int(a[0],1,1e8),K=Object.hasOwn(KIND,a[1])?KIND[a[1]]:null;if(!id||!K)return;const old=E.get(id);const info=K.info(a[2]),st=K.st(a[3]),m=a[4]?mAt(a[4],K.n(a[4])):null;if(!info||!st||!m&&!st.w&&K.n!==NO)return;if(old)drop(old,1);if(E.size>=MAXE)return;
  const e={id,K,info,st,Q:[],b:[],g:167,late:LATE,p:new V3(),q:new THREE.Quaternion(),v:0};if(m)e.b.push([T,m]);E.set(id,e);try{K.make(e);K.set(e,1);}catch(x){console.error('crowd',x);E.delete(id);}};
CO.kind('cw',{from:'host',clean:d=>Array.isArray(d)&&typeof d[0]==='number'&&Array.isArray(d[1])&&d[1].length<90?d:null,do:d=>{if(!on())return;const T=T0(num(d[0],0,MOD));for(const r of d[1]){const e=Array.isArray(r)&&E.get(r[0]);if(!e){if(!lostAt)lostAt=performance.now();continue;}const m=mAt(r.slice(1),r.length-1);if(m&&m.length===e.K.n(m)){place(e,T,m);}}}});
CO.kind('cx',{from:'host',clean:d=>{d=obj(d);return d&&['n','s','m','d'].every(k=>Array.isArray(d[k])&&d[k].length<400)?d:null;},do:d=>{if(!on()){return;}begin();const T=T0(num(d.T,0,MOD));for(const i of d.d){const e=E.get(i);if(e)e.Q.push([T,null]);}for(const a of d.n)enter(a,T);
  for(const a of d.s){const e=Array.isArray(a)&&E.get(a[0]),st=e&&e.K.st(a[1]);if(st&&e.Q.length<60)e.Q.push([T,st,a[2]?mAt(a[2],e.K.n(a[2])):null]);}for(const r of d.m){const e=Array.isArray(r)&&E.get(r[0]),m=e&&mAt(r.slice(1),r.length-1);if(m&&m.length===e.K.n(m))place(e,T,m,1);}}});
const EV=COC.EV={};CO.kind('ce',{from:'host',clean:d=>Array.isArray(d)&&Object.hasOwn(EV,d[0])?d:null,do:d=>{if(on()&&root)EV[d[0]](d);}});
/* the place to draw now, into e.m0 e.m1 e.k; e.spd = metres a second */
const glide=(e,dt,t)=>{const B=e.b;if(!B.length)return false;e.late+=(Math.max(LATE,Math.min(900,e.g+70))-e.late)*Math.min(1,dt*2);const T=t-e.late;while(B.length>1&&B[1][0]<=T)B.shift();const a=B[0],b=B[1];if(!b||T<=a[0]){e.m0=e.m1=a[1];e.k=0;e.dt=0;}else{e.m0=a[1];e.m1=b[1];e.k=(T-a[0])/(b[0]-a[0]);e.dt=(b[0]-a[0])/1000;}return true;};
const xyz=(m,v)=>v.set(m[0]/200,m[1]/200,m[2]/200),pos=(e,v)=>{xyz(e.m0,v);if(e.k){xyz(e.m1,_s);const l=v.length(),l1=_s.length();e.spd=_s.distanceTo(v)/e.dt;v.lerp(_s,e.k).setLength(l+(l1-l)*e.k);}else e.spd=0;return v;},quat=(m,i,q)=>q.set(m[i],m[i+1],m[i+2],m[i+3]).normalize(),turn=(e,i,q)=>{quat(e.m0,i,q);if(e.k)q.slerp(quat(e.m1,i,_r),e.k);return q;};
Object.assign(COC,{xyz,pos,quat,turn,word});
const guest=dt=>{if(!on()){if(root||E.size)wipe();return;}const p=performance.now();if(lostAt&&p-lostAt>2500){lostAt=0;if(p-askT>6000){askT=p;CO.send('cwq',1);}}else if(lostAt&&p-lostAt>400&&!E.size)lostAt=p;if(!root)return;const t=CO.now();
  for(const e of E.values()){/* what it does changes as late as the place where it does it */while(e.Q.length&&e.Q[0][0]<=t-e.late){const[T,st,m]=e.Q.shift();if(!st){drop(e,0);break;}e.st=st;if(m)e.b=[[T,m]];try{e.K.set(e,0);}catch(x){console.error('crowd',x);}}if(e.off)continue;if(e.b.length)glide(e,dt,t);if(!e.st.w)try{e.K.step(e,dt,t);}catch(x){if(!e.err){e.err=1;console.error('crowd',x);}}}
  for(const e of E.values())if(e.st.w)try{e.K.step(e,dt,t);}catch(x){if(!e.err){e.err=1;console.error('crowd',x);}}for(const f of COC.DRAW)safe(f,dt,t);};COC.DRAW=[];
CO.tick.push(dt=>{if(CO.role==='host')host(dt);else guest(dt);});
CO.when('end',()=>{ent.clear();G.clear();wipe();});CO.when('leave',id=>G.delete(id));CO.when('start',()=>{ids=new WeakMap();uid=0;ent.clear();G.clear();bytes=rows=0;});
COC.stat=()=>({ent:ent.size,bytes,rows,E:E.size,by:[...(E.size?E:ent).values()].reduce((o,e)=>{const k=e.ty||e.info.k||'p';o[k]=(o[k]||0)+1;return o;},{})});
/* ================= people ================= */
const F_=['L','n','tex','im','ink','data','lv','root'];let CR=null;
const mine=f=>{const k={};for(const n of F_){k[n]=PPL[n];PPL[n]=CR[n];}try{return f();}finally{for(const n of F_){CR[n]=PPL[n];PPL[n]=k[n];}}};
const PN=()=>COC.pn||(COC.pn=Object.keys(POSE).sort()),PX=()=>COC.px||(COC.px=new Map(PN().map((k,i)=>[k,i]))),HOLD=['','tray','tub','plates','pad','menu','cup','glass','cart','rqdish','rqglass','rqboth','rqpush'],ARM=['','basket','pail','toy'],TOOL=['',...Object.keys(PPT)],BK=['sh','be','hi','leg','li','hd','jw','bu','tr'],at0=(L,v)=>Math.max(0,L.indexOf(v||''));
const lookOf=N=>[...Array.from({length:9},(_,i)=>N.cols[i]??-1),N.hair|0,N.fl|0,N.fx|0,N.str|0,rnd(N.nose||0),rnd((N.slv??.94)*100),rnd((N.trs??.92)*100),...BK.map(k=>rnd(N.B[k]*200)),N.gait||'stroll',N.head||'',N.kid?1:0];
/* the crowds that are out: [people, bubbles by person] */
const bub=new Map();
const crowds=()=>{const L=[];bub.clear();if(RSL.V&&RSL.C&&RSL.L.length){L.push(RSL.L);for(const g of RSL.V.G)if(g.bub)bub.set(g.N,g.bub);}if(BZV.C&&BZV.C.L.length)L.push(BZV.C.L);const S=BZV.stop&&BZV.stop.people();if(S&&S.length)L.push(S);return L;};
const f1=v=>rnd(v*50);
const man=N=>{const s=N.seat&&N.seat.isObject3D,p=N.p;let m;if(s){N.seat.matrixWorld.decompose(_a,_q,_s);m=[rnd(_a.x*200),rnd(_a.y*200),rnd(_a.z*200),rnd(_q.x*200),rnd(_q.y*200),rnd(_q.z*200),rnd(_q.w*200)];}else{m=[rnd(p.x*200),rnd(p.y*200),rnd(p.z*200),f1(N.f.x),f1(N.f.y),f1(N.f.z)];}
  const S={p:PX().get(N.pose)??PX().get('stand')},n=(k,v)=>{if(v)S[k]=v;};n('i',N.item|0);n('h',at0(HOLD,typeof N.hold==='string'?N.hold:''));n('a',at0(ARM,N.arm));n('l',at0(TOOL,N.toolL));n('r',at0(TOOL,N.toolR));n('s',N.seat?1:0);n('q',rnd((N.sq||0)*4));if(N.sq&&N.fy!=null)S.y=rnd(N.fy*100);if((N.sq||N.seat)&&N.tb)S.t=[rnd(N.tb[0]*100),rnd(N.tb[1]*100)];n('m',rnd((N.mood||0)*5));n('d',rnd((N.lid||0)*20));n('x',rnd((N.pit||0)*50));n('o',N.open>clock.elapsedTime?1:0);n('e',N.strum?1:0);n('c',N.hat|0);n('b',bub.get(N));
  /* where he looks: only roughly, and not all the time */if(N.look3){const g=N.look3,o=N.coG;if(!o||o.t-tk<-6||!N.coS){if(!o||Math.abs(o.v[0]/2-g.x)+Math.abs(o.v[1]/2-g.y)+Math.abs(o.v[2]/2-g.z)>1.4)N.coG={t:tk,v:[rnd(g.x*2),rnd(g.y*2),rnd(g.z*2)]};else o.t=tk;}S.g=N.coG.v;}else N.coG=null;
  S.z=rnd(N.sc*20);const J=N.J,c=J&&J.k==='cook'&&!J.step&&J.stn;if(c&&c.key&&N.cmd&&N.cmd.wait!=null&&!N.cmd.go&&!J.rd&&!c.cold){const id=c.key+J.d.id;if(N.coK!==id||N.coJ!==J){N.coK=id;N.coJ=J;N.coT=rnd(now()-(N.ckJ===J?N.ckT||0:0)*1000);}S.k=[c.key,c.st,J.d.id,rnd((J.secs||1)*10),(N.coT+MOD)%MOD];}
  if(!N.coL||(tk+N.i)%6===0){const l=lookOf(N),s=l.join();if(s!==N.coL){N.coL=s;N.coI=l;}}return put(N,'p',p,m,S,N.coI);};
const who=[];SRC.push(()=>{who.length=0;for(const L of crowds())for(const N of L)if(N.on&&!N.gone&&N.sc>.03&&N.p.lengthSq()>1){who.push(N);man(N);}});
const GA=new Set(Object.keys(GAITS));
KIND.p={n:m=>m.length===7?7:6,info:a=>{if(!Array.isArray(a)||a.length!==28)return null;const c=a.slice(0,9).map(v=>int(v,-1,0xffffff,-1)),B={};BK.forEach((k,i)=>B[k]=num(a[16+i],-200,600)/200);return{cols:c[7]<0?c.slice(0,7).map(v=>Math.max(0,v)):c.map(v=>Math.max(0,v)),hair:int(a[9],0,60),fl:int(a[10],0,2**30),fx:int(a[11],0,2**30),str:num(a[12],0,64),nose:int(a[13],0,9),slv:num(a[14],0,200)/100,trs:num(a[15],0,200)/100,B,gait:GA.has(a[25])?a[25]:'stroll',head:word(a[26])||undefined,kid:a[27]?1:0};},
  st:s=>{s=obj(s);if(!s)return null;const v3=(g,n,b)=>Array.isArray(g)&&g.length===n&&g.every(x=>typeof x==='number'&&isFinite(x)&&Math.abs(x)<b)?g:null,k=Array.isArray(s.k)&&s.k.length===5?s.k:null;return{pose:PN()[int(s.p,0,PN().length-1)]||'stand',item:int(s.i,0,40),hold:HOLD[int(s.h,0,HOLD.length-1)]||null,arm:ARM[int(s.a,0,3)]||null,toolL:TOOL[int(s.l,0,TOOL.length-1)]||null,toolR:TOOL[int(s.r,0,TOOL.length-1)]||null,seat:!!s.s,sq:int(s.q,0,4)/4,fy:s.y==null?null:num(s.y,-90,90)/100,tb:(q=>q&&[q[0]/100,q[1]/100])(v3(s.t,2,400)),mood:num(s.m,-5,5)/5,lid:num(s.d,0,20)/20,pit:num(s.x,-160,160)/50,open:!!s.o,strum:!!s.e,hat:int(s.c,0,60),bub:bubOk(word(s.b)),look:v3(s.g,3,1000),sc:num(s.z,0,60)/20,cook:k&&state.items[k[0]]&&['counter','oven','micro'].includes(k[1])&&PLATES[k[2]]?{key:k[0],st:k[1],id:k[2],secs:num(k[3],1,6000)/10,t:num(k[4],0,MOD)}:null};},
  make(e){if(!CR){CR={L:[],n:0};mine(()=>pplInit(root));}const I=e.info;e.N=mine(()=>pplNew({...I,cols:I.cols.slice(),on:true,N0:1,V0:1,sc:.01}));e.N.seat=null;e.x=0;e.pos=0;},
  set(e,first){const N=e.N,s=e.st;if(N.pose==='eat'&&s.pose!=='eat')N.eT=0;Object.assign(N,{pose:s.pose,item:s.item,hold:s.hold,arm:s.arm,toolL:s.toolL,toolR:s.toolR,fy:s.fy,tb:s.tb,mood:s.mood,lid:s.lid,pit:s.pit,strum:s.strum,hat:s.hat});if(s.look)(N.look3||(N.look3=new V3())).set(...s.look).multiplyScalar(.5);else N.look3=null;if(first){N.sq=s.sq;if(e.first!==0&&!COC.quiet)N.sc=.01;}
    if(s.bub!==e.bub){e.bub=s.bub;if(e.spr){e.spr.removeFromParent();e.spr.material.dispose();e.spr=null;}if(s.bub){e.spr=new THREE.Sprite(new THREE.SpriteMaterial({map:rsBubTx(s.bub),transparent:true,depthWrite:false}));e.spr.raycast=()=>{};root.add(e.spr);e.bt=0;}}},
  step(e,dt,t){const N=e.N,s=e.st;pos(e,N.p);if(e.m0.length===7){const o=N.seat&&N.seat.isObject3D?N.seat:(N.seat=new THREE.Object3D());o.position.copy(N.p);turn(e,3,o.quaternion);o.updateMatrixWorld(true);N.v=0;}else{N.seat=s.seat?true:null;N.f.set(e.m0[3],e.m0[4],e.m0[5]);if(e.k){N.f.normalize();N.f.lerp(_a.set(e.m1[3],e.m1[4],e.m1[5]).normalize(),e.k);}N.f.normalize();const v=e.spd<6?e.spd:0;N.v+=(v-N.v)*Math.min(1,dt*10);if(N.v<.02)N.v=0;N.ph+=pplGait(N)[2]*6.283*dt*(N.v>.08?1:0);}
    N.sq+=Math.sign(s.sq-N.sq)*Math.min(Math.abs(s.sq-N.sq),dt*2.2);if(e.gone)s.sc=0;N.sc+=(Math.max(.01,s.sc)-N.sc)*Math.min(1,dt*7);N.open=s.open?t+9:0;if(s.open)N.open=clock.elapsedTime+1;if(N.pose==='eat')N.eT=(N.eT||0)+dt;if(e.gone&&N.sc<.05){e.dead=1;}
    const b=e.spr;if(b){e.bt+=dt;const d=N.p.distanceTo(camera.position),k=Math.min(1,e.bt/.25),z=.46*(k<1?k*(1.6-.6*k):1)*Math.min(1,Math.max(.12,d/2.6));b.visible=d<15;b.scale.set(z,z,1);b.position.copy(N.p).addScaledVector(_a.copy(N.p).normalize(),(s.sq>.5?1.22:1.72)*(N.sc||1)+.03*Math.sin(e.bt*2.4));}},
  drop(e,now){if(e.spr){e.spr.removeFromParent();e.spr.material.dispose();e.spr=null;}e.st.bub=null;if(now||!e.m0){e.N.on=false;if(CR)CR.L=CR.L.filter(N=>N!==e.N);}else{e.gone=1;OUT.add(e);}}};
const OUT=new Set(),bubOk=b=>b&&(b==='!'||RSL.bubs[b]||typeof PLATES!=='undefined'&&PLATES[b]||RSD().menu.some(m=>m.id===b))?b:null;
/* heads of guests from other planets, also from planets this player has never seen */
{const f0=RSL.fromWorlds;RSL.fromWorlds=function(){if(!root||!CR)return f0();const S=new Set();for(const N of CR.L)if(N.head)for(const w in PLG)if(N.head.startsWith(w))S.add(w);return[...S];};}
let mB=[];COC.DRAW.push((dt,t)=>{/* the signs in the air: BZH's own, on our ground */if(mB.length||BZH.B.length){const r0=BZV.root;BZV.root=root;BZH.B=mB;try{BZH.tick(dt);}finally{mB=BZH.B;BZH.B=[];BZV.root=r0;}}for(const e of OUT){e.K.step(e,dt,t);if(e.dead){OUT.delete(e);e.N.on=false;CR.L=CR.L.filter(N=>N!==e.N);}}
  if(!CR)return;/* what stands on a cook's worktop: the cooks' own code (13n5fe1), told who cooks what since when */const K=[];for(const e of E.values())if(e.N&&e.st.cook&&!e.gone){const q=e.st.cook,o=objs.items.get(q.key);if(!o||e.N.v>.08)continue;let J=e.N.J;if(!J||J.q!==q.key+q.id+q.t){const p=e.N.p.clone();J=e.N.J={q:q.key+q.id+q.t,k:'cook',step:0,secs:q.secs,d:{id:q.id},stn:{key:q.key,st:q.st,p}};let d=t%MOD-q.t;if(d<0)d+=MOD;e.N.ckJ=J;e.N.ckS=q.secs;e.N.ckT=Math.min(q.secs*2,Math.max(0,d/1000-.2));}J.stn.o=o;e.N.cmd=e.N.cmd||{wait:1};K.push(e.N);}
  const r0=RSL.root,c0=RSL.ckp;RSL.root=root;RSL.ckp=CR.ck||(CR.ck=new Map());try{mine(()=>{for(const N of K)N.cmd.pose=null;if(K.length||CR.ckOn){CR.ckOn=K.length;CKP.tick({staff:K},dt,clock.elapsedTime);for(const N of K)if(N.cmd.pose)N.pose=N.cmd.pose;}pplDraw(dt,clock.elapsedTime);if(CR.L.some(N=>N.head))RSL.heads(CR.L,dt);});}finally{RSL.root=r0;RSL.ckp=c0;}});
COC.END.push(()=>{OUT.clear();mB=[];if(!CR)return;for(const S of CR.ck?CR.ck.values():[])if(S.kt){S.kt.fire0=0;S.kt.light=0;S.kt.door=0;}for(const l of CR.lv||[])for(const o of[l.a,l.k])if(o){o.geometry.dispose();o.dispose&&o.dispose();}if(CR.tex)CR.tex.dispose();CR=null;});
/* ================= dishes, and things that stand, are carried or fly ================= */
/* beside whom a thing goes along */
const base=(N,M)=>{const u=_a.copy(N.p).normalize(),f=_b.copy(N.f).addScaledVector(u,-N.f.dot(u)).normalize();return M.makeBasis(_c.crossVectors(u,f),u,f).setPosition(N.p);};
const thing=(o,M,vis,k,info,x)=>{const c=o.co||(o.co={x:new Float32Array(16),w:null,p:new V3(),m:null}),y=M.elements;let mv=0;for(let i=0;i<15;i++)if(Math.abs(c.x[i]-y[i])>1e-4){mv=1;break;}
  if(mv||!c.m){for(let i=0;i<16;i++)c.x[i]=y[i];c.p.setFromMatrixPosition(M);let w=null,b=1.3*1.3;if(c.m&&info[2]!==0)for(const N of who){const d=N.p.distanceToSquared(c.p)*(N===c.w?.3:1);if(d<b){b=d;w=N;}}c.w=w;M.decompose(_a,_q,_s);c.m=[rnd(_a.x*200),rnd(_a.y*200),rnd(_a.z*200),rnd(_q.x*200),rnd(_q.y*200),rnd(_q.z*200),rnd(_q.w*200)];c.s=rnd(_s.x*50);c.rel=0;}
  else if(c.w&&(!c.w.on||c.w.gone||c.pw&&c.pw.distanceToSquared(c.w.p)>1e-4))c.w=null;
  const S={};if(!vis)S.h=1;if(k)S.k=k;if(x)S.x=x;if(c.s!==50)S.s=c.s;if(c.w){(c.pw=c.pw||new V3()).copy(c.w.p);if(mv||!c.r){base(c.w,_n).invert().multiply(M).decompose(_a,_q,_s);const r=[rnd(_a.x*100),rnd(_a.y*100),rnd(_a.z*100),rnd(_q.x*40),rnd(_q.y*40),rnd(_q.z*40),rnd(_q.w*40)],o=c.r;/* the hand swings a little: not worth a word */if(!o||c.rw!==c.w||r.some((v,i)=>Math.abs(v-o[i])>(i<3?3:4))){c.r=r;c.rw=c.w;}}S.w=idOf(c.w);S.r=c.r;}else c.r=null;
  put(o,'o',c.p,c.w?null:c.m,S,c.i||(c.i=info));};
/* what stands still (or flies by itself) is marked 0: nobody carries it */const STILL=/^(chiva|board|chalk|pud|fly|wsj|card|sign|deco|crate)/,known=o=>{const u=o.userData;return u.coi||(u.th?u.coi=['m',u.th]:u.co?u.coi=STILL.test(u.co)?['x',u.co,0]:['x',u.co]:null);};
const roots=()=>{const L=[RSL.root,BZV.root,BZV.stop&&BZV.stop.B()&&BZV.stop.B().root].filter(Boolean);for(const V of BZV.B)if(V.hg&&V.hg.parent)L.push(V.hg);for(const o of scene.children)if(o.name==='party')L.push(o);return L;};
SRC.push(()=>{const Rt=roots();for(const h of RSP.all)if(Rt.includes(h.root))thing(h,h.m,h.on,rnd(num(+h.k,0,1)*20),h.coi||(h.coi=['d',h.id]));for(const r of Rt)for(const o of r.children){const i=o.visible&&known(o);if(i){if(o.matrixAutoUpdate)_m.compose(o.position,o.quaternion,o.scale);else _m.copy(o.matrix);thing(o,_m,1,0,i,o.userData.tx);}}
  for(const o of scene.children)if(o.visible&&o.userData.co&&o.name!=='party'){_m.compose(o.position,o.quaternion,o.scale);thing(o,_m,1,0,known(o));}for(const E of KCB.M.values())if(E.m&&E.g.visible&&E.g.parent&&E.o.parent){const n=stkN(E.F);if(n)thing(E,E.g.matrixWorld,1,0,E.coi||(E.coi=['x','stk.'+E.k0+'.'+n,0]));}
  /* who goes along with him */for(const[k,o]of[['marmot',MARMOT.g],['alien',alien]])if(o&&o.parent&&o.visible)thing(o,o.matrixWorld,1,0,['x','pal.'+k,0]);});
/* what isn't a dish and isn't in BZH.MK: name → () => the object */
const T_=(c,t,i,b)=>({c:int(+c,0,0xffffff),t:int(+t,0,0xffffff),id:i,bn:(b||'').replace(/_/g,' ').slice(0,24)});
const MK=COC.MK=Object.assign(Object.create(null),RSL.MK,{chiva:(c,t,b)=>{const g=chivaMake();if(b){const n=BZV.busBanner(T_(c,t,'',b));n.position.set(-.7,1.62,0);g.add(n);}return g;},deco:(k,i,c,t)=>Object.hasOwn(BZV.DECO,k)?BZV.DECO[k](k==='bell'?num(+i/100,.5,2):T_(c,t,i)):null,crate:c=>{const M=BZV.supplier.make();M.ch.visible=c==='1';return M.g;},stk:(k,n)=>KCB.make(k,int(+n,1,99)),pal:k=>k==='marmot'?marmotModel():alien&&alien.clone(true)});
/* they say what they are */for(const k in BZV.DECO){const f=BZV.DECO[k];BZV.DECO[k]=T=>{const m=f(T);m.userData.co='deco.'+k+(typeof T==='number'?'.'+rnd(T*100):T?`.${T.id||''}.${T.c}.${T.t}`:'');return m;};}
{const f=chivaMake;chivaMake=function(){const g=f();g.userData.co='chiva';const a=g.add;g.add=function(b){if(b&&b.userData.bn)g.userData.co='chiva.'+b.userData.bn;return a.apply(this,arguments);};return g;};}
KIND.o={n:()=>7,info:a=>{if(!Array.isArray(a))return null;const k=a[0],i=word(a[1],70);if(k==='d')return RSP.has(i)?{k,i}:null;if(k==='m')return Object.hasOwn(BZH.MK,i)?{k,i}:null;return k==='x'&&i&&i.split('.')[0]in MK?{k,i}:null;},
  st:s=>{s=obj(s);if(!s)return null;const r=s.w?mAt(s.r,7):null;return{hid:!!s.h,k:num(s.k,0,20)/20,s:s.s==null?1:num(s.s,1,300)/50,w:r?int(s.w,1,1e8):0,r,x:typeof s.x==='string'?C.txt(s.x,48):''};},
  make(e){const{k,i}=e.info;if(k==='d')e.h=RSP.put(i,_a.set(0,R,0),_b.set(0,0,1),root);else{const[n,...a]=i.split('.');try{e.o=k==='m'?BZH.mesh(i):MK[n](...a);}catch(x){}/* nothing to be seen of it */if(!e.o)e.o=new THREE.Group();e.o.matrixAutoUpdate=true;e.o.traverse(o=>{o.raycast=()=>{};});root.add(e.o);}e.M=new THREE.Matrix4();},
  set(e){const s=e.st;if(e.h){e.h.k=s.k;e.h.vis(!s.hid);}else if(e.x!==s.x){e.x=s.x;const f=e.o.userData.paint;if(f&&s.x)f(s.x);}},
  step(e){const s=e.st,M=e.M;if(s.w){const w=E.get(s.w);if(!w||!w.N)return;const r=s.r;M.compose(_a.set(r[0]/100,r[1]/100,r[2]/100),quat(r,3,_q),_s.setScalar(s.s)).premultiply(base(w.N,_n));e.b.length=0;e.last=1;}
    else{if(!e.b.length)return;const m=e.m0;if(!e.k&&e.still===m&&!e.last)return;e.still=e.k?null:m;e.last=0;M.compose(pos(e,_a),turn(e,3,_q),_c.setScalar(s.s));}
    if(e.h){e.h.m.copy(M);e.h.pool.dirty=1;}else{const o=e.o;M.decompose(o.position,o.quaternion,o.scale);o.visible=!s.hid;if(o.userData.step)o.userData.step();}},
  drop(e){if(e.h)e.h.free();else e.o.removeFromParent();}};
/* a sign over a head: heart, star ... */
{const b0=BZH.bub;BZH.bub=function(N,k,T,o={}){if(CO.role==='host'&&N&&CO.P.size){const p=N.p||N;if(p.isVector3)ev(p,['b',rnd(p.x*20),rnd(p.y*20),rnd(p.z*20),k,rnd((T||1.6)*10),rnd((o.h??(N.p?1.52*(N.sc||1):1))*100),rnd((o.at||0)*10)]);}return b0.apply(this,arguments);};
EV.b=d=>{const p=mAt(d.slice(1,4),3),k=word(d[4]);if(!p||!BZH.PIC[k])return;const r0=BZV.root;BZV.root=root;try{BZH.B=mB;b0(new V3(...p).divideScalar(20),k,num(d[5],1,60)/10,{h:num(d[6],0,400)/100,at:num(d[7],0,50)/10});}finally{mB=BZH.B;BZH.B=[];BZV.root=r0;}};}
/* ================= animals: whoever is in an enclosure, on the farm, the monkey ================= */
/* what of an animal is a number that flows, in packs of 16: [which of them aren't 0, their values × 20] */
const HD=['v','hp','hy','px','pz','tv','w'],HB=[...HD,'k'],IN=['fly','swim','bath','walk','hang','leap','roll','turn','wing','jig','high'],FS=['v','hop','chew','soak','lieS'],FP=['crane','sleep','gz','wings','gulp','tg','tuck','sit','look','tug','scr','hand','dip','alert','tgs','stomp','lie','wing1','up','toss','tilt','stretch','str','sniff','sip','shake','rub','paw','pant','nuz','lick','lash','dust','droop','call','flank'];
const enc=(m,o,L)=>{for(let j=0;j<L.length;j+=16){const at=m.push(0)-1;let k=0;for(let i=j;i<L.length&&i<j+16;i++){const x=o?rnd((+o[L[i]]||0)*20):0;if(x){k|=1<<(i-j);m.push(Math.max(-9e3,Math.min(9e3,x)));}}m[at]=k;}},
 dec=(m,at,L,o,w)=>{for(let j=0;j<L.length;j+=16){const k=m[at++]|0;for(let i=j;i<L.length&&i<j+16;i++)if(k&1<<(i-j)&&at<m.length)o[L[i]]=(o[L[i]]||0)+(m[at++]||0)/20*w;}return at;};
const wr=a=>Math.atan2(Math.sin(a),Math.cos(a)),PENS=new Map(),HERD=new Map(),FARM=new Map();let look=0;
/* the enclosures and farm animals by the key of their thing, looked up twice a second */
const seek=()=>{const t=performance.now();if(t-look<500&&t>look)return;look=t;PENS.clear();HERD.clear();FARM.clear();for(const Z of ZOX.pens){const o=zRoot(Z.g);if(!o||!o.parent||objs.items.get(o.userData.key)!==o)continue;/* a thing seen near is another copy than from far: the one that is running */const k=o.userData.key,b=PENS.get(k);if(!b||(Z.at||0)>(b.at||0))PENS.set(k,Z);}
  for(const k in ZHERD.by){const H=ZHERD.by[k];if(objs.items.get(k)!==H.o)continue;const n={};for(const Q of H.L){const b=Q.bb?1:0,i=n[Q.k+b]=(n[Q.k+b]??-1)+1;HERD.set(k+'|'+Q.k+'|'+i+'|'+b,Q);}}
  for(const A of FLF.L)if(A.lf&&A.lf.on&&A.g.parent)FARM.set(A.g.userData.key,A);};
const lsn=(S,d)=>{if(S&&S.ac)d.a=S.ac;},since=(o,k)=>{const t=o.coT;if(t&&t.o===k)return t.t;o.coT={o:k,t:now()-rnd((k.t||0)*1000)+MOD};return o.coT.t%=MOD;};
SRC.push(()=>{seek();
  for(const[key,Z]of PENS){if(!Z.made)continue;Z.g.updateWorldMatrix(true,false);const N=[];for(const A of Z.A){const m=[rnd(A.x*100),rnd(A.z*100),rnd(A.y*100),rnd(wr(A.a)*100)],d={},D=A.do;enc(m,A,HD);enc(m,A.S.in,IN);if(A.down)d.d=1;lsn(A.S,d);if(D&&D!==1&&D.n)d.o=[D.n,rnd((D.T||5)*10),since(A,D),...(D.p?[rnd(D.p.x*50),rnd(D.p.y*50),rnd(D.p.z*50)]:[0,0,0])];if(A.mv)for(const q of A.mv)if(!q.off&&N.length<6)(d.m=d.m||[]).push([q.n,q.d|0,rnd((q.T||3)*10),q.q&&q.q.i!=null?q.q.i:-1,rnd((q.a||0)*50)]);
    put(A,'a',_a.set(A.x,A.y,A.z).applyMatrix4(Z.g.matrixWorld),m,d,A.coI||(A.coI=['z',key,A.i,A.k,A.bb?1:0]));}}
  for(const[k,Q]of HERD){const c=k.lastIndexOf('|');Q.g.updateWorldMatrix(true,false);Q.L.forEach((A,i)=>{if(!A)return;const m=[rnd((A.x||0)*100),rnd((A.z||0)*100),rnd((A.y||0)*100),rnd(wr(A.a||0)*100)],d={};enc(m,A,HB);lsn(A.S,d);put(A,'a',_a.set(A.x||0,A.y||0,A.z||0).applyMatrix4(Q.g.matrixWorld),m,d,A.coI||(A.coI=['h',k.slice(0,c),i,Q.k,Q.bb?1:0]));});}
  for(const[key,A]of FARM){const S=A.lf,m=[rnd(A.x*100),rnd(A.z*100),0,rnd(wr(A.h)*100)],d={};if(!A.wp)continue;enc(m,S,FS);enc(m,S.P,FP);if(A.mode)d.a=A.mode;if(S.act&&S.act.n)d.n=S.act.n;put(A,'a',A.wp,m,d,A.coI||(A.coI=['f',key,0,A.rec.type,0]));}
  const M=MONKEY;if(M.g.visible&&M.p){const p=M.g.position,f=M.face,S=MKA.S,d={};if(S.id){d.a=S.id;d.d=rnd((S.dur||3)*10);if(S.food)d.f=S.food;}put(M,'k',p,[rnd(p.x*200),rnd(p.y*200),rnd(p.z*200),f1(f.x),f1(f.y),f1(f.z)],d,M.coI||(M.coI=['k']));}});
const find=e=>{const[y,k,i,n,b]=e.info;if(y==='z'){const Z=PENS.get(k);if(!Z||!Z.made)return null;if(b&&!Z.bb)Z.baby(1);const A=Z.A[i];return A&&A.k===n&&!A.bb===!b?A:null;}if(y==='h'){const Q=HERD.get(k+'|'+b);if(!Q&&b){const c=k.split('|'),q=c.slice(0,-2).join('|');if(ZHERD.by[q])ZHERD.baby(q,ZHERD.by[q].o,1);}return Q&&Q.L[i]||null;}const A=FARM.get(k);return A&&A.rec.type===n?A:null;};
/* into its fields, just before its own code gives it its pose */
const _v={},_w={},write=e=>{const m=e.m0,k=e.k||0,n=k?e.m1:m,A=e.A,f=e.info[0]==='f',X=f?FS:e.info[0]==='z'?HD:HB,Y=f?FP:X===HD?IN:null,rd=(m,w)=>{const a=dec(m,4,X,_v,w);if(Y)dec(m,a,Y,_w,w);};for(const i in _v)_v[i]=0;for(const i in _w)_w[i]=0;rd(m,1-k);if(k)rd(n,k);
  A.x=(m[0]+(n[0]-m[0])*k)/100;A.z=(m[1]+(n[1]-m[1])*k)/100;const h=m[3]/100+wr((n[3]-m[3])/100)*k;
  if(f){const S=A.lf;A.h=h;for(const i of X)S[i]=_v[i]||0;S.P={..._w};S.tv=0;S.to=S.face=null;S.blk=1;S.wait=0;S.idle=9;}
  else{A.a=h;A.y=(m[2]+(n[2]-m[2])*k)/100;for(const i of X)if(i in A||_v[i])A[i]=_v[i]||0;A.go=null;if(Y)for(const i of Y)if(i in A.S.in||_w[i])A.S.in[i]=_w[i]||0;if(A.S){A.S.nx=99;if(A.S.zs)A.S.zs.nx=99;}}};
const LET=(v,n=16)=>typeof v==='string'&&v.length<=n&&/^[a-zA-Z0-9_]+$/.test(v)&&!(v in{})?v:'';
KIND.a={n:m=>m.length>=6&&m.length<=70?m.length:0,info:a=>Array.isArray(a)&&['z','h','f'].includes(a[0])&&typeof a[1]==='string'&&a[1].length<90?[a[0],a[1],int(a[2],0,60),LET(a[3]),a[4]?1:0]:null,
  st:s=>{s=obj(s);return s?{d:s.d?1:0,a:LET(s.a),n:LET(s.n),o:Array.isArray(s.o)&&s.o.length===6&&LET(s.o[0])?[LET(s.o[0]),num(s.o[1],1,600)/10,num(s.o[2],0,MOD),...s.o.slice(3).map(v=>num(v,-900,900)/50)]:null,m:(Array.isArray(s.m)?s.m:[]).slice(0,6).filter(q=>Array.isArray(q)&&LET(q[0])).map(q=>[LET(q[0]),int(q[1],-1,1)||1,num(q[2],1,900)/10,int(q[3],-1,60),num(q[4],-400,400)/50])}:null;},
  make(){},set(e){e.nw=1;},
  step(e,dt,t){const A=find(e);if(A!==e.A){this.drop(e);e.A=A;if(A){A.co=()=>write(e);e.nw=1;e.ac='';}}if(!A)return;if(e.info[0]==='z')write(e);const s=e.st,S=A.S;
    if(e.info[0]==='f'){if(s.a&&A.mode!==s.a){A.mode=s.a;A.mt=0;A.did=0;}A.tm=99;const L=A.lf;if((L.act&&L.act.n||'')!==s.n)L.act=s.n?{n:s.n,D:{},t:0,T:9,k:0}:null;
      /* what it eats lies before it */const gz=(L.P.gz||0)>.5&&(L.P.tg||0)>.1;if(gz&&A.far<20&&!e.bit)e.bit=FLF.bit(L.hard?'hay':'tuft',FLF.mouthOf(A,_b)?_b:A.wp,_a.copy(A.wp).normalize(),.8);else if(e.bit&&!((L.P.gz||0)>.1)){FLF.gone(e.bit);e.bit=null;}return;}
    if(!e.nw)return;e.nw=0;A.down=s.d;
    if(S&&s.a!==e.ac){e.ac=s.a;const z=typeof ZLV!=='undefined'&&S.zs;if(s.a){S.ac=s.a;S.at=0;S.al=60;S.e=0;}else if(S.ac){if(z)ZLV.stop(S);S.al=Math.min(S.al||0,(S.at||0)+.6);}}
    if(e.info[0]!=='z')return;const o=s.o;if(!o)A.do=null;else if(!A.do||A.do.n!==o[0]||A.do.t0!==o[2]){let d=t%MOD-o[2];if(d<0)d+=MOD;A.do={n:o[0],T:o[1],t0:o[2],t:Math.min(o[1],Math.max(0,d/1000)),p:new V3(o[3],o[4],o[5])};}
    const Z=PENS.get(e.info[1]);for(const q of A.mv||[])if(!q.off&&!s.m.some(w=>w[0]===q.n))ZOX.mvEnd(A,q.n);for(const w of s.m)if(!ZOX.mvIs(A,w[0]))ZOX.mv(A,w[0],{d:w[1],T:w[2],a:w[4],...(w[3]>=0&&Z.A[w[3]]?{q:Z.A[w[3]]}:{})});},
  drop(e){const A=e.A;if(e.bit){FLF.gone(e.bit);e.bit=null;}if(!A)return;A.co=null;e.A=null;if(A.lf){A.lf.act=null;A.lf.idle=0;A.tm=0;}else{A.do=null;A.go=null;A.up=null;if(A.mv)ZOX.mvEnd(A,null);if(A.S&&A.S.zs)A.S.zs.nx=1;}}};
COC.DRAW.push(seek);
{const t0=FLF.think;FLF.think=function(A,dt){if(A.co)return A.co();return t0(A,dt);};const z0=ZOX.tick;ZOX.tick=function(Z,dt){if(Z.A.length&&Z.A[0].co){Z.yo=null;return;}return z0(Z,dt);};
 const h0=mgHerd;mgHerd=function(g,k,L){const up=h0(g,k,L);return()=>{for(const A of L)if(A.co)A.co();return up();};};}
/* the monkey: only where he lives, on New Home; there he goes and does what the host's does */
KIND.k={n:()=>6,info:a=>Array.isArray(a)?a:null,st:s=>{s=obj(s);return s?{a:LET(s.a),d:num(s.d,1,9e3)/10,f:LET(s.f)}:null;},make(e){MONKEY.co=e;e.d=new V3();e.f=new V3();},set(e){const S=MKA.S,s=e.st;if(s.a){MKA.go(s.a,s.d);S.food=s.f||null;S.cr=0;}else if(S.id)S.k=Math.min(S.k||0,.001),S.id=null;},step(e){pos(e,_a);e.y=_a.length();e.d.copy(_a).normalize();e.f.set(e.m1[3],e.m1[4],e.m1[5]).normalize();},drop(){MONKEY.co=null;MONKEY.p=null;MONKEY.g.visible=false;}};
{const m0=monkeyUpdate;monkeyUpdate=function(dt){const M=MONKEY,e=M.co;if(!e||!e.y)return m0(dt);M.st=M.ran=state;M.p=(M.p||new V3()).copy(e.d);M.f=(M.f||new V3()).copy(e.f);(M.face||(M.face=e.f.clone())).lerp(e.f,Math.min(1,dt*6)).normalize();M.walk=e.spd>.05;M.t=9;MKA.wait=99;m0(dt);M.p.copy(e.d);M.g.position.copy(e.d).multiplyScalar(e.y);};}
/* ================= what a placed thing is doing: its moving parts, its fire, the goods on a shelf ================= */
let zL=[],zT=0;const RS=['T','n','turn','k'],hits=new WeakMap();
SRC.push(()=>{if((zT-=1)<0){zT=12;zL=[];for(const[k,o]of objs.items){const r=state.items[k];if(r&&(o.userData.ht||RXB.W.has(r)||r.fid&&BZV.box(r)))zL.push([k,o,r]);}zL.length=Math.min(zL.length,400);}const n0=RXB.now();
  for(const[k,o,r]of zL){if(!o.parent)continue;const H=o.userData.ht,d={},m=[0,0,0],W=RXB.W.get(r);if(H){let c=hits.get(H);if(!c)hits.set(H,c={h:H.hit,n:0});if(H.hit<c.h-.05)c.n=(c.n+1)%99;c.h=H.hit;if(H.on)d.o=1;if(H.n!=null)d.n=rnd(H.n*20);if(H.d)d.d=rnd(H.d*20);if(c.n)d.h=c.n;m[0]=rnd((+H.u||0)*100);m[1]=rnd((+H.yaw||0)*50);m[2]=rnd((+H.hy||0)*50);}
    if(W){const q=W.co||(W.co={});for(const y of['run','load','ring'])if(W[y]!==q[y]){q[y]=W[y];q[y+1]=(now()+rnd(((W[y]||0)-n0)*1000)+MOD)%MOD;}for(const y of['run','load'])if(W[y]>n0)d[y[0]]=q[y+1];if(W.ring&&n0-W.ring<2)d.g=q.ring1;const x=RS.map(y=>typeof W[y]==='number'?rnd(W[y]*20):null);if(x.some(v=>v!=null))d.x=x;}
    const F=r.fid&&BZV.box(r);if(F&&F.s){const V=BZV.B.find(V=>V.kind==='store'),R_=V&&V.res;d.s=F.s.slice(0,24).map(q=>{const n=q?Math.min(3,frAll(q)-(R_&&R_[r.fid+'|'+q.k]||0)):0;return n>0?[q.k,n]:0;});}
    put(o,'z',o.getWorldPosition(_a),m,d,o.coI||(o.coI=['z',k]));}});
/* an hour of the host's clock (ms, round and round) as one of our things' clocks (s) */const back=v=>{let d=v-CO.now()%MOD;if(d>MOD/2)d-=MOD;if(d<-MOD/2)d+=MOD;return RXB.now()+d/1000;};
KIND.z={n:()=>3,info:a=>Array.isArray(a)&&typeof a[1]==='string'&&a[1].length<90?['z',a[1]]:null,st:s=>{s=obj(s);if(!s)return null;const t=v=>v==null?null:num(v,0,MOD);return{on:s.o?1:0,n:s.n==null?null:num(s.n,-2e4,2e4)/20,d:num(s.d,-2e3,2e3)/20,h:int(s.h,0,99),r:t(s.r),l:t(s.l),g:t(s.g),x:Array.isArray(s.x)&&s.x.length===4?s.x.map(v=>v==null?null:num(v,-2e4,2e4)/20):null,s:Array.isArray(s.s)?s.s.slice(0,24).map(q=>Array.isArray(q)&&typeof q[0]==='string'&&q[0].length<60&&itemOk(q[0])?{k:q[0],b:[[int(q[1],1,3),9e15]]}:null):null};},
  make(){},set(e){e.nw=1;},step(e){const o=objs.items.get(e.info[1]),r=state.items[e.info[1]];if(!o||!r)return;if(e.o!==o){e.o=o;e.nw=1;}const s=e.st,H=o.userData.ht;if(H){if(e.H!==H){e.H=H;e.nw=1;}const m=e.m0,n=e.m1,g=(i,k)=>(m[i]+(n[i]-m[i])*e.k)/k;H.u=g(0,100);if(m[1]||n[1])H.yaw=g(1,50);if(m[2]||n[2])H.hy=g(2,50);}
    if(!e.nw)return;e.nw=0;if(H){H.on=s.on;H.n=s.n;H.d=s.d;if(e.h0!=null&&e.h0!==s.h)H.hit=0;e.h0=s.h;}if(s.r!=null||s.l!=null||s.g!=null||s.x||RXB.W.has(r)){const W=RXB.st(r);W.run=s.r!=null?back(s.r):0;if(s.l!=null)W.load=back(s.l);if(s.g!=null)W.ring=back(s.g);if(s.x)RS.forEach((y,i)=>{if(s.x[i]!=null)W[y]=s.x[i];});}
    if(s.s){if(!COC.F)COC.F=new Map();COC.F.set(r,{s:s.s});}else if(COC.F)COC.F.delete(r);},
  drop(e){const r=state&&state.items&&state.items[e.info[1]],H=e.H;if(H)H.on=0;if(r&&RXB.W.has(r))RXB.st(r).run=0;}};
const itemOk=k=>typeof ITEM_BY!=='undefined'&&Object.hasOwn(ITEM_BY,k)||!!PLATES[k]||RSP.has(k)||!!(nameOf(k)&&nameOf(k)!==k);COC.END.push(()=>{COC.F=null;});
}
