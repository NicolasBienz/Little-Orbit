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
const word=(v,n=40)=>typeof v==='string'&&v.length<=n&&/^[\w~!|.:-]*$/.test(v)&&!(v in{})?v:'';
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
const host=dt=>{if((ht-=dt)>0)return;ht=ht<-HZ?HZ:ht+HZ;if(!CO.home1()){return;}let any=0;for(const p of CO.P.values())if(p.here)any=1;if(!any){if(ent.size)ent.clear();if(G.size)G.clear();return;}
  tk++;for(const f of SRC)safe(f,HZ);for(const e of ent.values())if(e.tk!==tk)ent.delete(e.id);
  for(const p of CO.P.values()){if(!p.here){G.delete(p.id);continue;}let g=G.get(p.id);if(!g)G.set(p.id,g=new Map());tell(g,p.id);}};
/* something short that happens (a heart over a head): to those who can see it */
const ev=(p,d)=>{if(CO.role!=='host'||!CO.home1())return;for(const q of CO.P.values())if(q.here&&sees(p,eye(q.id),.7))CO.send('ce',d,{to:q.id,at:1});};COC.ev=ev;
CO.kind('cwq',{clean:d=>d===1?1:null,do:(d,by)=>{const g=G.get(by);if(g&&now()-(g.q||0)>2000){g.clear();g.q=now();}}});
/* ================= the guest ================= */
const E=COC.E,MAXE=900;let root=null,lostAt=0,askT=0;
const mAt=(m,n)=>Array.isArray(m)&&m.length===n&&m.every(x=>typeof x==='number'&&isFinite(x)&&Math.abs(x)<=9e4)?m.map(Math.round):null;
const drop=(e,now)=>{E.delete(e.id);e.off=1;try{e.K.drop(e,now);}catch(x){console.error('crowd',x);}};
const wipe=()=>{for(const e of[...E.values()])drop(e,1);E.clear();for(const f of COC.END)f();if(root){root.removeFromParent();RSP.leave(root);root=null;COC.root=null;}};COC.END=[];COC.wipe=wipe;
const on=()=>CO.at()&&COV.there&&COV.there();
const begin=()=>{if(root)return;root=COC.root=new THREE.Group();root.name='crowd';scene.add(root);};
const T0=T=>{let d=T-CO.now()%MOD;if(d>MOD/2)d-=MOD;if(d<-MOD/2)d+=MOD;return CO.now()+d;};/* the host's time of a message on our clock of his */
const place=(e,T,m,rest)=>{const B=e.b,l=B[B.length-1];if(!l){B.push([T,m]);return;}if(T<=l[0]){if(rest&&same(l[1],m))return;if(rest)l[1]=m;return;}const g=T-l[0];
  /* he stood still until just now */if(g>900)B.push([T-e.g,l[1]]);else{e.g+=(Math.max(120,g)-e.g)*.3;}B.push([T,m]);if(B.length>12)B.splice(0,B.length-12);};
const enter=(a,T)=>{if(!Array.isArray(a)||a.length!==5)return;const id=int(a[0],1,1e8),K=Object.hasOwn(KIND,a[1])?KIND[a[1]]:null;if(!id||!K)return;const old=E.get(id);const info=K.info(a[2]),st=K.st(a[3]),m=a[4]?mAt(a[4],K.n(a[4])):null;if(!info||!st||!m&&!st.w)return;if(old)drop(old,1);if(E.size>=MAXE)return;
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
const thing=(o,M,vis,k,info)=>{const c=o.co||(o.co={x:new Float32Array(16),w:null,p:new V3(),m:null}),x=c.x,y=M.elements;let mv=0;for(let i=0;i<15;i++)if(Math.abs(x[i]-y[i])>1e-4){mv=1;break;}
  if(mv||!c.m){for(let i=0;i<16;i++)x[i]=y[i];c.p.setFromMatrixPosition(M);let w=null,b=1.3*1.3;if(c.m&&info[0]!=='x')for(const N of who){const d=N.p.distanceToSquared(c.p)*(N===c.w?.3:1);if(d<b){b=d;w=N;}}c.w=w;M.decompose(_a,_q,_s);c.m=[rnd(_a.x*200),rnd(_a.y*200),rnd(_a.z*200),rnd(_q.x*200),rnd(_q.y*200),rnd(_q.z*200),rnd(_q.w*200)];c.s=rnd(_s.x*50);c.rel=0;}
  else if(c.w&&(!c.w.on||c.w.gone||c.pw&&c.pw.distanceToSquared(c.w.p)>1e-4))c.w=null;
  const S={};if(!vis)S.h=1;if(k)S.k=k;if(c.s!==50)S.s=c.s;if(c.w){(c.pw=c.pw||new V3()).copy(c.w.p);if(mv||!c.r){base(c.w,_n).invert().multiply(M).decompose(_a,_q,_s);const r=[rnd(_a.x*100),rnd(_a.y*100),rnd(_a.z*100),rnd(_q.x*40),rnd(_q.y*40),rnd(_q.z*40),rnd(_q.w*40)],o=c.r;/* the hand swings a little: not worth a word */if(!o||c.rw!==c.w||r.some((v,i)=>Math.abs(v-o[i])>(i<3?3:4))){c.r=r;c.rw=c.w;}}S.w=idOf(c.w);S.r=c.r;}else c.r=null;
  put(o,'o',c.p,c.w?null:c.m,S,c.i||(c.i=info));};
const roots=()=>[RSL.root,BZV.root,BZV.stop&&BZV.stop.B()&&BZV.stop.B().root].filter(Boolean),known=o=>o.userData.th?['m',o.userData.th]:o.userData.co?['x',o.userData.co]:null;
SRC.push(()=>{const Rt=roots();if(!Rt.length)return;if(RSL.ch)RSL.ch.g.userData.co='chiva';for(const h of RSP.all)if(Rt.includes(h.root))thing(h,h.m,h.on,rnd(num(+h.k,0,1)*20),['d',h.id]);for(const r of Rt)for(const o of r.children){const i=known(o);if(!i||!o.visible)continue;_m.compose(o.position,o.quaternion,o.scale);thing(o,_m,1,0,i);}});
/* what isn't a dish and isn't in BZH.MK: name → () => the object */
const MK=COC.MK={chiva:()=>chivaMake()};
KIND.o={n:()=>7,info:a=>{if(!Array.isArray(a))return null;const k=a[0],i=word(a[1]);if(k==='d')return RSP.has(i)?{k,i}:null;if(k==='m')return Object.hasOwn(BZH.MK,i)?{k,i}:null;return k==='x'&&Object.hasOwn(MK,i.split('.')[0])?{k,i}:null;},
  st:s=>{s=obj(s);if(!s)return null;const r=s.w?mAt(s.r,7):null;return{hid:!!s.h,k:num(s.k,0,20)/20,s:s.s==null?1:num(s.s,1,300)/50,w:r?int(s.w,1,1e8):0,r};},
  make(e){const{k,i}=e.info;if(k==='d')e.h=RSP.put(i,_a.set(0,R,0),_b.set(0,0,1),root);else{e.o=k==='m'?BZH.mesh(i):MK[i.split('.')[0]](i);e.o.traverse(o=>{o.raycast=()=>{};});root.add(e.o);}e.M=new THREE.Matrix4();},
  set(e){const s=e.st;if(e.h){e.h.k=s.k;e.h.vis(!s.hid);}},
  step(e){const s=e.st,M=e.M;if(s.w){const w=E.get(s.w);if(!w||!w.N)return;const r=s.r;M.compose(_a.set(r[0]/100,r[1]/100,r[2]/100),quat(r,3,_q),_s.setScalar(s.s)).premultiply(base(w.N,_n));e.b.length=0;e.last=1;}
    else{if(!e.b.length)return;const m=e.m0;if(!e.k&&e.still===m&&!e.last)return;e.still=e.k?null:m;e.last=0;M.compose(pos(e,_a),turn(e,3,_q),_c.setScalar(s.s));}
    if(e.h){e.h.m.copy(M);e.h.pool.dirty=1;}else{const o=e.o;M.decompose(o.position,o.quaternion,o.scale);o.visible=!s.hid;}},
  drop(e){if(e.h)e.h.free();else e.o.removeFromParent();}};
/* a sign over a head: heart, star ... */
{const b0=BZH.bub;BZH.bub=function(N,k,T,o={}){if(CO.role==='host'&&N&&CO.P.size){const p=N.p||N;if(p.isVector3)ev(p,['b',rnd(p.x*20),rnd(p.y*20),rnd(p.z*20),k,rnd((T||1.6)*10),rnd((o.h??(N.p?1.52*(N.sc||1):1))*100),rnd((o.at||0)*10)]);}return b0.apply(this,arguments);};
EV.b=d=>{const p=mAt(d.slice(1,4),3),k=word(d[4]);if(!p||!BZH.PIC[k])return;const r0=BZV.root;BZV.root=root;try{BZH.B=mB;b0(new V3(...p).divideScalar(20),k,num(d[5],1,60)/10,{h:num(d[6],0,400)/100,at:num(d[7],0,50)/10});}finally{mB=BZH.B;BZH.B=[];BZV.root=r0;}};}
}
