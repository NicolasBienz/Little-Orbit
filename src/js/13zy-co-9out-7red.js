/* ---------- playing with friends: the Red Monster for several (13zy-co-9out-7red) ---------- the design: tools/friends/PLAN.md, "Step 3", "The Red Monster"
   The host's game alone decides; every game draws him with the old code (13i to 13i9c) and hits only its own player. His hands hang in the same places by themselves (the same seed), so only what's drawn by lot goes over the line:
   - THE SONG: BEAT.t (13l2) is the host's in every game (COMR.beat: his clock, CO.now), so slap i is at the same moment for all and nothing about it needs to be sent but which hand it is. The guest's own song is held to it (servo: at most .6 % faster or slower).
   - THE HANDS: whatever the host's bhStart gives a hand to do goes out as a job ('xj') some two seconds before it hits, so there is no delay in it. Each of us in the hall has his own row of blows, as many as alone (COMR.round, a.co = whom it's after);
     a hand that anybody stands on or could go to is never taken away (bhGuard).
   - EYES: a guest's blow goes to the host ('xh'), who counts it (COMR.need(): 60 % more blows for each further one of us, as many as were ever in there in this fight) and tells all: hit ('xk') or shut ('xe', with who did it and the plan of the grab).
   - THE GRAB: the one who shut it is taken, in his own game by the old film; the others see the same film (FILMS), worked out from the same plan, with a hand of its own. They go on shooting.
   - DOWN: he lies there for DOWN seconds and gets up inside with the others; if nobody is left on his feet, the fight is lost: half of the shut eyes open again and all come to outside the door, as alone. Who's outside while the gates are shut: "Go in".
   - Waves out of the walls: the host's, as all monsters of the maze (9out-4maze). Dizzy ('xd'): whoever parries or is just missed, he's dizzy for all.
   Messages: xs how it stands (twice a second, and when something changes) · xj jobs · xe an eye shuts · xk an eye is hit · xh a guest's blow · xd dizzy · xr he roars · xl lost. Tests: tools/friends/out.py red... */
var COMR={on:false,g:false,ap:0,co:null};
{
const V3=THREE.Vector3,{num,int,obj}=CO.C,B=BOSS,rnd=Math.round,DOWN=8,_a=new V3(),_b=new V3(),_c=new V3(),fin=x=>typeof x==='number'&&isFinite(x),safely=(f,...a)=>{try{return f(...a);}catch(e){if(!(safely.n>20)){safely.n=(safely.n||0)+1;console.error('friends red',e);}}};
const nums=(d,a,b)=>Array.isArray(d)&&d.length>=a&&d.length<=b&&d.every(fin),me=()=>COMZ.g?CO.id:'h',code=id=>id==='h'?0:+id,name=n=>n===0?'h':String(n),ME=()=>!!fp&&!fp.inRocket&&bossInRoom();
const inHall=p=>!!MZ.boss&&MZ.boss.has(mzCellOf(p)),PL=()=>{const L=[];for(const q of COF.PL.values())if(q.fp.p&&(q.lay||0)===0)L.push(q);return L;};
const tell=(k,d)=>{if(!COMZ.on||COMZ.g)return;for(const id of COT.L.keys())CO.send(k,d,{to:id});};
COMR.id=me;COMR.in=inHall;
/* ================= who is in there ================= */
let UP=[],DN=0,N=0,NEED=1,part=-1,ST=null,stT=0,said='';const SL=new Map();/* one's own row of blows: {atkT, vel, clapT, on, stood, stoodT} */
const slot=id=>{let s=SL.get(id);if(!s)SL.set(id,s={atkT:2.5,vel:{x:0,z:0,px:0,pz:0,n:1},clapT:0,on:null,stood:null,stoodT:9});return s;};
/* the hand he stands on */const under=q=>{if(!(q.y>.25)||!B.hands)return null;const W=bossToLocal(_a.copy(q.p).multiplyScalar(R+q.y),new V3());let b=null,bd=.6;for(const h of B.hands){if(h.held||Math.abs(h.P.x-W.x)>7||Math.abs(h.P.z-W.z)>7)continue;const d=Math.abs(bhTopAt(h,W,q.y)-q.y);if(d<bd){bd=d;b=h;}}return b;};
let ON=new Set();COMR.stands=h=>ON.has(h);
const count=dt=>{UP=[];DN=0;ON=new Set();if(ME()){if(VIT.down&&!VIT.down.moved)DN++;else UP.push(me());}for(const q of PL()){const i=inHall(q.p);if(!i){q.rin=0;continue;}q.rin=1;if(q.dn)DN++;else UP.push(q.id);const h=FILMS.has(q.id)?null:under(q);if(h)ON.add(h);if(!COMZ.g){const s=slot(q.id);s.on=h;if(h){s.stood=h;s.stoodT=0;}else s.stoodT+=dt;}}};
/* where somebody stands (his floor), which way he looks */
COMR.me=co=>{if(co===me())return bhMe();const q=COF.PL.get(co);return q&&q.fp.p?{x:q.p.dot(B.X)*R,z:q.p.dot(B.F)*R,y:q.y}:null;};
COMR.view=co=>{if(co===me())return fp?bhView():0;const q=COF.PL.get(co);return q&&q.fp.p?Math.atan2(q.fp.f.dot(B.X),q.fp.f.dot(B.F)):0;};
/* whom each eye looks at: the nearest of us */
COMR.eye=(e,own)=>{let b=null,bd=1e9;const c=e.grp?e.grp.getWorldPosition(_b):null;if(!c)return own;if(own&&ME()){b=own;bd=own.distanceTo(c);}for(const q of PL()){if(!q.rin)continue;const w=(q.ew||(q.ew=new V3())).copy(q.p).multiplyScalar(R+q.y+1.45),d=w.distanceTo(c);if(d<bd){bd=d;b=w;}}return b||own;};
COMR.fight=()=>B.mode==='fight'&&!B.dead;COMR.quiet=()=>!ME();COMR.busy=()=>!!B.dead||!COMZ.g&&(B.mode==='fight'||UP.length>0);COMR.part=()=>part===N;COMR.need=()=>NEED;COMR.held=()=>!!B.held||FILMS.size>0;
/* the gates shut once all of us are clear of them */
COMR.shut=()=>COMZ.g?!!(ST&&ST.w):MZX.doors.every(D=>UP.every(id=>{const p=id==='h'?fp.p:COF.PL.get(id).p;return p.angleTo(D.F.up)*R>HALL_IN;}));
COMR.gaps=H=>{const m=ST&&COMR.fight()?ST.gp:0;H.gaps.forEach((g,i)=>{const on=!!(m>>i&1);if(on&&!g.on){g.on=1;g.t=0;}else if(!on)g.on=0;});};
/* ================= the host: the fight ================= */
let allT=0;/* since when nobody stands: lost only after half a second, somebody may just have got up and his word is still on the line */
COMR.mode=()=>{if(COMZ.g||B.dead)return;const n=UP.length;if(n||!DN)allT=0;
  if(B.mode==='sleep'&&n){B.mode='fight';N++;NEED=0;for(const s of SL.values())s.atkT=2.5;B.roarT=6;woke();}
  else if(B.mode==='fight'&&!n){if(DN){const t=performance.now();allT=allT||t;if(t-allT<500)return;allT=0;}B.mode='sleep';if(DN){const k=bossRest();tell('xl',k);lost(k);}state0();}
  if(B.mode==='fight')NEED=Math.max(NEED,Math.ceil(mzHp(1)*(1+.6*(n-1))-1e-6));};
const woke=()=>{B.roar={t:0,d:2.4,k:1};if(ME()){bossSnd('roar',1);B.shake=.8;toast(B.met?'The Red Monster again! Shut his eyes: hit them up close':'The Red Monster wakes! Climb his hands and hit his eyes up close',true);B.met=1;}};
const lost=n=>{if(!VIT.down||!VIT.down.red)return;toast('All of you are down'+(n?` · ${n===1?'one of his eyes opens':n+' of his eyes open'} again`:''),false);};
CO.kind('xl',{from:'host',clean:d=>int(d,0,8),do:d=>{if(COMR.on)lost(d);}});
/* f with somebody's own row of blows in the place of the host's */
const row=(id,f)=>{const S=BHST,s=slot(id),k=[S.vel,S.clapT,B.standOn,S.stood,S.stoodT];if(id!=='h'){S.vel=s.vel;S.clapT=s.clapT;B.standOn=s.on;S.stood=s.stood;S.stoodT=s.stoodT;}COMR.co=id;try{return id==='h'?f():COMZ.as(id,f);}finally{if(id!=='h'){s.clapT=S.clapT;[S.vel,S.clapT,B.standOn,S.stood,S.stoodT]=k;}COMR.co=null;}};
let slam=0;
COMR.round=dt=>{if(COMZ.g||B.mode!=='fight'||B.dead)return;const ready=(B.shut||0)>=1;slam=ready?slam+dt:0;
  for(const id of UP){const s=slot(id),q=id==='h'?null:COF.PL.get(id),m=COMR.me(id);if(!m)continue;const v=s.vel;if(id!=='h'&&dt>0){if(v.n){v.n=0;v.px=m.x;v.pz=m.z;}const k=Math.min(1,dt*6);let x=(m.x-v.px)/dt,z=(m.z-v.pz)/dt;const l=Math.hypot(x,z);if(l>8){x*=8/l;z*=8/l;}v.x+=(x-v.x)*k;v.z+=(z-v.z)*k;v.px=m.x;v.pz=m.z;}
    s.atkT-=dt;/* not before the gates are shut and everybody has had his look at him; not while he's in the air in a fist */if(slam<HALL_LOOK)s.atkT=Math.max(s.atkT,1.6);if(B.dizzy>0)s.atkT=Math.max(s.atkT,B.dizzy+.25);if(id==='h'?B.held:FILMS.has(id))s.atkT=Math.max(s.atkT,1.5);
    if(s.atkT>0||!BEAT.on||(q?q.ig:playerIgnored()))continue;s.atkT=row(id,()=>{const m=bhMe();return m&&bhRound(m)?bhPause(m):.25;});}
  B.roarT-=dt;if(B.roarT<=0&&!B.roar){roars(2,.85);B.roarT=9+Math.random()*7;}};
const roars=(d,g)=>{B.roar={t:0,d,k:1};if(ME())bossSnd('roar',g);tell('xr',[rnd(d*100),rnd(g*100)]);};
CO.kind('xr',{from:'host',clean:d=>nums(d,2,2)?d:null,do:d=>{if(!COMR.on||B.dead)return;const t=num(d[0],50,400)/100,g=num(d[1],10,100)/100;B.roar={t:0,d:t,k:1};if(ME())bossSnd('roar',g);}});
/* nothing anybody stands on, or could go to, is taken away */
{const g0=bhGuard;bhGuard=function(m){if(!COMR.on||COMZ.g)return g0.apply(this,arguments);const S=BHST,k=[B.standOn,S.stood,S.stoodT];let G=null;for(const id of UP){const p=COMR.me(id);if(!p)continue;const s=slot(id),own=id==='h'&&COMR.co===null;if(id!=='h'){B.standOn=s.on;S.stood=s.stood;S.stoodT=s.stoodT;}else if(!own){B.standOn=HOME.on;S.stood=HOME.st;S.stoodT=HOME.t;}const g=g0(p);if(G)for(let i=0;i<g.length;i++)G[i]|=g[i];else G=g;[B.standOn,S.stood,S.stoodT]=k;}return S.guard=G||g0(null);};}
let HOME={on:null,st:null,t:9};
/* ================= jobs ================= */
let JOBS=[],later=[];const c3=v=>rnd(v*1000);
{const s0=bhStart;bhStart=function(h,a){if(!COMR.on||COMR.ap)return s0(h,a);if(COMZ.g)return;const beat=a.k==='beat';if(!beat)a.co=COMR.co||'h';s0(h,a);if(JOBS.length<60)JOBS.push(beat?[h.i,9,a.i,c3(a.yaw),a.s]:a.k==='clap'?[h.i,8,code(a.co),c3(a.Tb),c3(a.lead),c3(a.pr.x),c3(a.pr.z),c3(a.pr.ty),c3(a.yaw),a.up,c3(a.dr),c3(a.hold),a.sd]:[h.i,a.k,code(a.co),c3(a.Tb),c3(a.lead),c3(a.x),c3(a.z),c3(a.vw),c3(a.vo),c3(a.back),c3(a.ty),a.up,c3(a.dr),c3(a.H),c3(a.yaw),c3(a.hold)]);};}
{const p0=bhPlan;bhPlan=function(){if(COMR.g)return;return p0.apply(this,arguments);};const c0=bhClap;bhClap=function(){if(COMR.g)return false;return c0.apply(this,arguments);};}
CO.kind('xj',{from:'host',clean:d=>Array.isArray(d)&&d.length<=62&&fin(d[0])&&fin(d[1])&&d.slice(2).every(j=>nums(j,5,16))?d:null,do:d=>{if(COMR.g&&later.length<20)later.push(d);}});
let pr=null;const K_=(v,a,b)=>num(v,a*1000,b*1000)/1000;
const job=j=>{const h=B.hands[int(j[0],0,B.hands.length-1,-1)];if(!h||h.wl||h.held)return;const t=BEAT.t;let a;
  if(j[1]===9&&j.length===5){const i=int(j[2],0,1e6),Tb=beatT(i);if(!(Tb<t+4)||Tb<t-.05)return;for(const o of B.hands)if(o!==h&&o.a&&o.a.k==='beat'&&o.a.i===i&&!o.a.done){if(o.a.set)bhHome(o);else o.a=null;}a=bhBeatJob(h,i,Tb,int(j[4],1,3));a.yaw=K_(j[3],-9,9);}
  else{const Tb=j[3]/1000,ld=K_(j[4],.05,4),n=int(j[2],0,7,-1);if(!(Tb<t+4)||Tb<t-.05||n<0)return;const co=name(n);
    if(j[1]===8&&j.length===13){const x=K_(j[5],-45,45),z=K_(j[6],-45,45),yaw=K_(j[8],-20,20),up=j[9]?1:0,ty=K_(j[7],0,40);if(!pr||pr.Tb!==Tb||pr.co!==co)pr={x,z,ty,yaw,done:0,up,Tb,co};a={k:'clap',Tb,lead:ld,x,z,ty,dr:K_(j[10],.02,1),H:0,yaw,sd:j[12]<0?-1:1,pr,hold:K_(j[11],.05,3),n:1,rad:bhHalf(h.z)*.75,len:0,up};}
    else if(j[1]>=0&&j[1]<=5&&j.length===16){const k=int(j[1],0,5),up=j[11]?1:0;a={k,Tb,lead:ld,x:K_(j[5],-45,45),z:K_(j[6],-45,45),vw:K_(j[7],-20,20),vo:K_(j[8],-2,2),back:K_(j[9],0,15),ty:K_(j[10],0,40),up,dr:K_(j[12],.02,1),H:K_(j[13],0,15),yaw:K_(j[14],-20,20),hold:K_(j[15],.03,3),n:k===0&&!up?2:1,rad:bhRad(k,up),len:bhLen(k)};}else return;a.co=co;}
  h.ret=null;COMR.ap=1;try{bhStart(h,a);}finally{COMR.ap=0;}};
/* the songs' numbers start anew with every fight, and with the last chord */
const jobs=()=>{if(!later.length)return;if(!BEAT.on||!ST||ST.n!==N||!B.hands.length){if(later.length>10)later.shift();return;}const L=later;later=[];for(const d of L){if(d[0]!==N)continue;if(d[1]!==(BEAT.end?1:0)){if(d[1]&&B.dead<2)later.push(d);continue;}for(const j of d.slice(2))safely(job,j);}};
/* ================= the song ================= */
COMR.beat=()=>ST&&ST.b!==null&&COMR.on?(ST.e?1:0)===(BEAT.end||B.dead?1:0)?(CO.now()-ST.b)/1000:null:null;
let err=0,far=0,rate=1,aT=0;const servo=dt=>{const A=actx,s=BMUS.src;if(!A||!s||BEAT.src!==1||A.state!=='running'||BEAT.test!=null){rate=1;err=0;aT=0;return;}const c=A.currentTime;if(aT)BMUS.t0-=(rate-1)*(c-aT);aT=c;const e=c-beatLat(A)-BMUS.t0-BEAT.t;/* the sound's clock goes in steps: the mean */err+=(e-err)*Math.min(1,dt*3);COMR.err=err;
  if(Math.abs(err)>.25){if((far+=dt)>.6){far=0;err=0;rate=1;aT=0;bmusStop(.08);BEAT.src=0;}return;}far=0;const r=Math.abs(err)<.004?1:1-Math.max(-.006,Math.min(.006,err*.4));if(Math.abs(r-rate)>.0004){rate=r;s.playbackRate.value=r;}};
/* ================= his eyes ================= */
const eyeW=e=>e.grp.getWorldPosition(new V3());let lastE=null;
/* true: that was all for now (a guest's own blow: the host counts it) */
COMR.hit=(e,w)=>{if(!COMZ.g||COMR.ap)return false;if(e.shut)return true;bossPow(w);bossSnd('eye');e.blink=.12;B.shake=Math.max(B.shake,.4);CO.send('xh',e.i);return true;};
CO.kind('xh',{from:'guest',clean:d=>int(d,0,7),do:(i,by)=>{const q=COF.PL.get(by),e=B.eyes&&B.eyes[i],t=performance.now();if(!COMR.on||COMZ.g||!COMR.fight()||!e||e.shut||!q||!q.rin||q.dn||FILMS.has(by)||t-(q.eT||0)<220)return;const w=eyeW(e);if(w.distanceTo(_a.copy(q.p).multiplyScalar(R+q.y+1.15))>BOSS_REACH+e.r*B.hm.scale.x+7)return;q.eT=t;COMR.ap=1;COMR.by=by;try{bossHitEye(e,w);}finally{COMR.ap=0;COMR.by=null;}}});
/* it takes more */COMR.told=(e,more)=>{if(!COMZ.g)tell('xk',[e.i,e.took,more,code(COMR.by||'h')]);};
CO.kind('xk',{from:'host',clean:d=>nums(d,4,4)?d:null,do:d=>{const e=COMR.on&&B.eyes[int(d[0],0,7)];if(!e||e.shut)return;e.took=int(d[1],0,999);if(name(d[3])===me()){toast(`Eye hit · ${int(d[2],1,999)} more`,true);return;}const w=eyeW(e);bossPow(w);if(ME())bossSnd('eye');e.blink=.12;if(e.V){e.V.fear=1.3;e.bT=.5;}}});
/* it shuts: told to all, with the plan of the grab. The last one: no grab */
const shut=(e,P)=>{tell('xe',[e.i,code(COMR.by||'h'),...(P?[P.h.i,c3(P.to.x),c3(P.to.z),P.side]:[])]);state0();};
COMR.last=e=>{if(!COMZ.g)shut(e,null);};
CO.kind('xe',{from:'host',clean:d=>nums(d,2,6)?d:null,do:d=>{const e=COMR.on&&B.live&&B.eyes[int(d[0],0,7)];if(!e||e.shut||B.dead)return;COMR.ap=1;COMR.by=name(int(d[1],0,7));PLAN=d.length===6?d:null;try{e.took=1e6;bossHitEye(e,eyeW(e));e.took=0;}finally{COMR.ap=0;COMR.by=null;PLAN=null;}}});
/* ================= the grab ================= */
let PLAN=null;const FILMS=new Map(),POOL=[];COMR.films=FILMS;
{const g0=bossGrab;bossGrab=function(e){if(!COMR.on)return g0.apply(this,arguments);if(lastE&&lastE.e===e&&performance.now()-lastE.t<200)return lastE.r;const by=COMR.by||me(),own=by===me();let P=null,r=true;
  if(COMZ.g){if(PLAN){const h=B.hands[int(PLAN[2],0,B.hands.length-1)],x=K_(PLAN[3],-40,40),z=K_(PLAN[4],-40,40);if(h&&!h.wl&&!h.held)P={h,to:{x,z,y:0,P:bhP(x,0,z)},side:PLAN[5]<0?-1:1,H0:new V3(0,16,8.6)};}}
  else{const m=COMR.me(by);if(m)P=row(by,()=>grPlan(m,bhP(m.x,m.y,m.z)));if(P&&P.h.held)P=null;shut(e,P);}
  if(own)r=P?g0(e,P):false;else if(P)film(by,P);lastE={e,t:performance.now(),r:own?r:true};return lastE.r;};}
/* a hand for it: one is made when he comes near and goes to the graphics card beforehand, or the first friend he lifts hangs there without one */
const fist=()=>{let M=POOL.find(o=>!o.busy&&o.for===B.g);if(!M){for(let i=POOL.length-1;i>=0;i--)if(POOL[i].for!==B.g)POOL.splice(i,1);POOL.push(M=grNew());safely(gpuAsk,M.g);}return M;};
/* somebody else in his fist */
const film=(id,P)=>{const q=COF.PL.get(id),m=COMR.me(id);if(!q||!m||FILMS.has(id))return;for(const c of B.hands)if(c.a&&c.a.k!=='beat'&&c.a.co===id)bhHome(c);const M=fist();M.busy=1;
  const from=grTake(P.h),p0=bhP(m.x,m.y,m.z),u0=grUp(p0),f0=new V3(q.fp.f.dot(B.X),q.fp.f.dot(B.C),q.fp.f.dot(B.F));f0.addScaledVector(u0,-f0.dot(u0));if(f0.lengthSq()<1e-6)f0.set(0,0,1);f0.normalize();
  FILMS.set(id,{o:1,M,t:0,h:P.h,from,p0,u0,q0:grQ(u0,f0),H0:P.H0,to:P.to,side:P.side,snd:{},p:p0.clone(),q:new THREE.Quaternion(),sy:1,mir:P.h.mir?1:0,r:Math.random()});};
const filmOff=(id,G)=>{FILMS.delete(id);if(G.M.for===B.g&&B.hands.includes(G.h))grGive(G);G.M.g.visible=false;G.M.busy=0;};
const films=dt=>{for(const[id,G]of FILMS){const n=B.eyes.filter(e=>e.shut).length,k=n>5?2.1:n>2?1.55:1,q=G.t<GR.wind||G.t>GR.pop?k:G.t<GR.let?1:Math.min(k,1.25),t=G.t+=dt*q,F=COF.PL.get(id);if(G.M.for!==B.g||B.dead||!F||F.dn||t>GR.end){filmOff(id,G);continue;}
  const near=ME();grOnce(G,'come',()=>near&&sample('whoosh-medium-hard',{g:.5,rate:.75}));if(t>GR.up+.06)grOnce(G,'roar',()=>{B.roar={t:0,d:GR.roar-GR.up+.12,k:1.15};if(near)bossSnd('roar',.8);});if(t>GR.wind+.02)grOnce(G,'throw',()=>near&&sample('whoosh-medium-hard',{g:.7,rate:.95}));
  if(t>=GR.hit)grOnce(G,'hit',()=>{if(near){B.shake=Math.max(B.shake,.45);sample('impact-heavy-soft',{g:.8});sample('pop-large-in',{g:.4,rate:.6,at:.05});}bhCrack(G.to.x,G.to.z,3.4,G.r*6);bhWave(G.to.x,G.to.z,.8,7.5,.5,0,0);bhDust(G.to.x,G.to.z,1.7,12,.95,0);bhHop(G.to.x,G.to.z,9,1.2);});
  if(t>GR.pop)grOnce(G,'pop',()=>near&&sample('move-spring',{g:.6,rate:1.15}));
  grBody(G,Math.min(t,GR.end));const g=grShow(G,G.M,t,dt*q);if(t>=GR.let+.62)grGive(G);if(G.h.held)G.h.P.copy(g.position);}};
{const d0=bossHandsDraw;bossHandsDraw=function(){if(COMR.on)for(const h of B.hands)if(h.held){h.k=.004;h.Sc=1e-4;}return d0.apply(this,arguments);};}
/* he sits in the fist, not a tenth of a second behind it */
{const q=new THREE.Quaternion(),a0=avatarUpdate;avatarUpdate=function(dt){a0(dt);if(!FILMS.size||!COMR.on)return;q.setFromRotationMatrix(B.g.matrixWorld);for(const[id,G]of FILMS){const X=COP.P.get(id);if(!X||!X.g||G.t>GR.end-.1)continue;X.g.position.copy(grW(G.p));X.g.quaternion.copy(G.q).premultiply(q);}};}
/* ================= dizzy ================= */
{const d0=bhDizzy;bhDizzy=function(secs,h){if(!COMR.on||COMR.ap)return d0(secs,h);d0(secs,h);const m=h&&h.a&&h.a.stk?1:2,d=[m,h?h.i:-1,rnd(secs*100)];if(COMZ.g)CO.send('xd',d);else tell('xd',d);};}
const dizzy=(m,i,s)=>{const h=B.hands[i]||null,a=h&&h.a;COMR.ap=1;try{if(a&&a.k!=='beat'&&a.k!=='grab'){const L=a.pr?B.hands.filter(o=>o.a&&o.a.pr===a.pr):[h];if(m===1)for(const o of L){o.a.stk=1;o.a.hold=BOPN.MISS;}else for(const o of L)bhHome(o,.7);}bhDizzy(s,h);if(B.grab)B.dizzy=Math.max(B.dizzy||0,s);}finally{COMR.ap=0;}if(m===1){BOPN.next=B.t+BOPN.WAIT;if(a&&ME())WPN.word(bossLocalToWorld(bhP(a.x,2.6,a.z,_c)),'STUCK!','crit');}else BOPN.pT=Math.max(B.t+BOPN.WAIT,BOPN.pT-B.t<30?BOPN.pT:0);};
CO.kind('xd',{from:'any',clean:d=>nums(d,3,3)?d:null,do:(d,by)=>{if(!COMR.on||!COMR.fight())return;const m=d[0]===1?1:2,i=int(d[1],-1,B.hands.length-1);if(COMZ.g){dizzy(m,i,num(d[2],50,300)/100);return;}
  const q=COF.PL.get(by);if(!q||!q.rin||q.dn)return;const t=B.t,n=B.eyes.reduce((n,e)=>n+(e.shut?1:0),0);if(m===1&&(t<BOPN.next&&BOPN.next-t<30||n<BOPN.FROM))return;if(m===2){if(t-(q.pzT??-9)<.4)return;q.pzT=t;}const s=m===1?BOPN.MISS:t<BOPN.pT&&BOPN.pT-t<30?1:BOPN.PARRY;dizzy(m,i,s);for(const id of COT.L.keys())if(id!==by)CO.send('xd',[m,i,rnd(s*100)],{to:id});}});
{const s0=bossSquash;bossSquash=function(){if(COMZ.g)return;return s0.apply(this,arguments);};}
/* those out of his walls: their size, and that they bite as such */
{const i0=COMZ.info;COMZ.info=E=>E.hall&&!MZRD.on?[...i0(E),'r',rnd((E.dmg||1)*100)]:i0(E);const m0=COMZ.make;COMZ.make=(a,E)=>{m0(a,E);if(MZRD.on||a[3]!=='r')return;E.hall=1;E.sc=int(a[0],40,400)/100;E.dmg=num(a[4],10,400)/100;};}
/* ================= how it stands ================= */
const state0=()=>{stT=0;};
const put=()=>({n:N,m:B.mode==='fight'?1:0,b:BEAT.on&&(BEAT.id==='maze')?rnd(CO.now()-BEAT.t*1000):null,e:BEAT.end?1:0,T:rnd(CO.now()),t:rnd(B.t*1000),y:B.eyes.reduce((s,e)=>s|(e.shut?1<<e.i:0),0),k:B.eyes.map(e=>e.took||0),w:HALL.want?1:0,gp:HALL.gaps.reduce((s,g,i)=>s|(g.on&&(HALL.q.some(q=>q.g===g)||g.t<3.2)?1<<i:0),0),d:rnd((B.dead||0)*100),h:NEED,c:(BHST.wear||[0,0]).map(v=>rnd(v*10)),z:rnd((B.dizzy||0)*100)});
const send=dt=>{if(JOBS.length){tell('xj',[N,BEAT.end?1:0,...JOBS]);JOBS=[];}stT-=dt;const s=put(),j=[s.n,s.m,s.b===null?0:1,s.e,s.y,s.w,s.gp,s.h,s.d?1:0].join();/* his song jumped (the sound was held up) */const jump=s.b!==null&&Math.abs(s.b-(send.b??0))>12;if(stT>0&&j===said&&!jump)return;stT=B.mode==='fight'||B.dead?.5:2;said=j;send.b=s.b;tell('xs',s);};
CO.kind('xs',{from:'host',clean:d=>{d=obj(d);if(!d||!Array.isArray(d.k)||d.k.length>8||!Array.isArray(d.c))return null;return{n:int(d.n,0,1e9),m:d.m?1:0,b:fin(d.b)?d.b:null,e:d.e?1:0,T:num(d.T,0,1e15),t:num(d.t,0,1e10),y:int(d.y,0,255),k:d.k.map(v=>int(v,0,999)),w:d.w?1:0,gp:int(d.gp,0,63),d:num(d.d,0,2000)/100,h:int(d.h,0,999),c:[num(d.c[0],0,1e5)/10,num(d.c[1],0,1e5)/10],z:num(d.z,0,300)/100};},do:d=>{if(d.b!==null&&Math.abs(CO.now()-d.b)>2e7)d.b=null;ST=d;fresh=1;}});
let fresh=0;
const take=()=>{fresh=0;const s=ST;NEED=s.h;if(B.dead)return;if(s.n!==N){N=s.n;later=later.filter(d=>d[0]>=N);}
  for(const e of B.eyes){const on=!!(s.y>>e.i&1);e.took=s.k[e.i]||0;if(on===!!e.shut)continue;e.shut=on;e.lids[0].material=e.lids[1].material=on?B.lidShut:B.lid||e.lids[0].material;}
  if(BHST.wear)for(const i of[0,1])if(Math.abs(BHST.wear[i]-s.c[i])>1.5)BHST.wear[i]=s.c[i];
  if(s.d>0){/* I came when he was already beaten */bossDie();B.dead=Math.max(.001,s.d);return;}
  const m=s.m?'fight':'sleep';if(m!==B.mode){B.mode=m;if(s.m){B.shake=.8;woke();}else for(const h of B.hands)if(h.a&&h.a.k!=='grab')bhHome(h);}
  if(!s.z)B.dizzy=Math.min(B.dizzy||0,.4);};
/* ================= down, and up again ================= */
COMR.ko=()=>{if(VIT.down)return true;hpDown();if(!VIT.down)return true;VIT.down.red=1;VIT.down.until=performance.now()/1000+DOWN;B.fling=null;toast(`Knocked out · up again in ${DOWN} s`,false);return true;};
{const t0=hpDownTick;hpDownTick=function(dt){const D=VIT.down;if(!D||!D.red)return t0.apply(this,arguments);if(!D.moved&&D.t+dt>.95&&performance.now()/1000<D.until&&COMR.on&&COMR.fight()&&(COF.PL.size&&PL().some(q=>q.rin)))D.t=.95-dt;const tt=toast;toast=()=>{};try{return t0.apply(this,arguments);}finally{toast=tt;}};
 const w0=hpWake;hpWake=function(){const D=VIT.down;if(!D||!D.red||!state||!state.maze||!B.live)return w0.apply(this,arguments);const L=COMR.on&&(COMR.fight()||B.dead)?PL().filter(q=>q.rin):[];if(!L.length&&!B.dead)bossKOMove();else inside(L[0]&&L[0].p);profile.hp=rnd(hpMax()*.75);VIT.inv=2.5;fp.lp=null;fp.kick=null;fp.up=fp.p.clone();saveProfile();};}
/* on the floor of his hall, beside a friend, clear of the clouds, the walls and the two places of the beat */
const inside=p=>{let b=null,bd=-1e9;const m=p?{x:p.dot(B.X)*R,z:p.dot(B.F)*R}:{x:0,z:24};for(let i=0;i<24;i++){const a=Math.random()*6.283,d=2+Math.random()*7;let x=m.x+Math.sin(a)*d,z=m.z+Math.cos(a)*d;const l=Math.hypot(x,z)||1,k=l<BOSS_CLOUD_R+5?(BOSS_CLOUD_R+5)/l:l>BOSS_ROOM-7?(BOSS_ROOM-7)/l:1;x*=k;z*=k;let v=-Math.hypot(x-m.x,z-m.z)*.3+Math.min(6,Math.hypot(Math.abs(x)-BH_SPOT.x,z-BH_SPOT.z))*2;for(const h of B.hands)if(h.L.y<4)v-=Math.max(0,bhHalf(h.z)+1-Math.hypot(h.L.x-x,h.L.z-z))*2;if(v>bd){bd=v;b=[x,z];}}
  const w=bossWorld(b[0],0,b[1],new V3());MZRN.stand(w,_c.copy(B.C).multiplyScalar(R));fp.y=groundH(fp.p);};
/* the way in while the gates are shut */
let TH=null;const gates=()=>{if(!COMR.on){if(TH){for(const h of TH.L)h.off();TH=null;}return;}if(TH&&TH.d===MZ.doors)return;if(TH)for(const h of TH.L)h.off();TH={d:MZ.doors,L:(MZ.doors||[]).map(D=>MZRN.add({p:mzCellDir(D.n,new V3()).clone().lerp(mzCellDir(D.c,new V3()),.25).normalize().multiplyScalar(R),r:3,t:()=>COMR.on&&COMR.fight()&&(B.shut||0)>.5&&fp&&!bossInRoom()&&!VIT.down?'Go in':null,use(){const p=mzCellDir(D.c,new V3()).clone();MZRN.stand(p.multiplyScalar(R),_c.copy(B.C).multiplyScalar(R));VIT.inv=Math.max(VIT.inv||0,1.5);}}))};};
/* ================= every frame ================= */
const off=()=>{for(const[id,G]of FILMS)filmOff(id,G);SL.clear();JOBS=[];later=[];ST=null;fresh=0;said='';ON=new Set();if(COMR.was==='g'&&BEAT.on&&!BEAT.src)BEAT.p0=performance.now()/1000-BEAT.t;if(BMUS.src&&rate!==1){BMUS.src.playbackRate.value=1;rate=1;}for(const h of B.hands||[])if(h.a)h.a.co=undefined;};
{const t0=bossTick;bossTick=function(dt){const on=COMZ.on&&!MZRD.on&&!!B.live&&!!B.g&&!B.gone;if(on!==COMR.on||COMR.g!==(on&&COMZ.g)){safely(off);COMR.on=on;COMR.g=on&&COMZ.g;COMR.was=COMR.g?'g':'h';if(on){part=-1;safely(fist);}if(on&&!COMZ.g)N=Math.max(N,1);safely(gates);}
  if(!on)return t0(dt);COMR.co=null;safely(count,dt);const T=B.t;if(COMZ.g){if(fresh&&ST)safely(take);if(B.mode==='fight'||B.dead)safely(jobs);}else HOME={on:B.standOn,st:BHST.stood,t:BHST.stoodT};
  t0(dt);if(B.gone)return;if(B.t===T)B.t+=dt;if(COMZ.g&&ST){const d=ST.t/1000+(CO.now()-ST.T)/1000-B.t;if(Math.abs(d)>2)B.t+=d;else B.t+=Math.max(-dt*.5,Math.min(dt*.5,d));}
  if(COMR.fight()&&ME()&&!VIT.down)part=N;safely(films,dt);if(COMZ.g){safely(servo,dt);for(const E of MZ.mons)if(E.hall&&E.mdl&&!E.scd){E.mdl.root.scale.setScalar(E.sc||1);E.scd=1;}}else safely(send,dt);safely(gates);};}
COMR.stat=()=>({on:COMR.on,g:COMR.g,n:N,m:B.mode,up:UP,dn:DN,need:NEED,eyes:B.eyes&&B.eyes.map(e=>e.shut?1:0).join(''),took:B.eyes&&B.eyes.map(e=>e.took||0),t:BEAT.on?+BEAT.t.toFixed(3):null,end:BEAT.end,bt:+(B.t||0).toFixed(2),shut:+(B.shut||0).toFixed(2),film:[...FILMS.keys()],grab:!!B.grab,dead:+(B.dead||0).toFixed(1),paid:B.paid?1:0,part:part===N,err:COMR.err==null?null:+COMR.err.toFixed(4),dizzy:+(B.dizzy||0).toFixed(1),hall:MZ.mons.filter(E=>E.hall&&!E.dead).length,down:!!VIT.down});
}
