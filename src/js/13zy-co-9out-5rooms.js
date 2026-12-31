/* ---------- playing with friends: the Maze's rooms (13zy-co-9out-5rooms) ---------- after 9out-4maze
   Every game builds its rooms by itself from the same plan (13h9b); the host's are also there for a friend who is far from him. Chests, fruit, dice, music ...: each has his own.
   Shared: 1. the lairs (13h9c): waiting, gates down, fight, beaten ('mr', the host's). Who stands before the gate while the others fight can go in. 2. the mini bosses (13h10): the host's one decides; each thing it does (D.M[x], D.stun ...) goes to the others by name ('mbx') and is
   played there by the same code a moment later, its place and health come with 'mbq'; it turns to B.coT, but its blows are tested in each game against its own player. +60 % health for each further player in the room.
   3. mimics: whoever wakes it, his game moves it, and it goes for him; the others see it and their blows go to him ('mm', 'mmh'). 4. cracked walls ('mw') and noise that wakes sleepers ('mnz'). */
{
const V3=THREE.Vector3,{num,int}=CO.C,X=MZRM,rnd=Math.round,LATE=170,MOD=1e7,_a=new V3(),_b=new V3(),q5=v=>rnd(v*1e5),fin=x=>typeof x==='number'&&isFinite(x),vec=(a,n=3)=>Array.isArray(a)&&a.length===n&&a.every(fin);
const safely=(f,...a)=>{try{return f(...a);}catch(e){console.error('friends rooms',e);}},now=()=>Date.now()%MOD,T0=T=>{let d=T-CO.now()%MOD;if(d>MOD/2)d-=MOD;if(d<-MOD/2)d+=MOD;return CO.now()+d;},dir3=v=>v.toArray().map(q5),un=a=>{if(!vec(a))return null;const v=new V3(...a);const l=v.length();return l>5e4&&l<2e5?v.multiplyScalar(1/l):null;};
const host=()=>COMZ.on&&!COMZ.g,mine=()=>COMZ.g?CO.id:'h',FR=()=>COMZ.fr();
COMZ.min=v=>{let d=1e9;for(const q of FR())d=Math.min(d,v.angleTo(q.p)*R);return d;};
/* the same luck in every game while something begins */const lucky=(s,f)=>{const m=Math.random;let a=s>>>0;Math.random=()=>{a=a+0x6D2B79F5>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};try{return f();}finally{Math.random=m;}};
/* ================= mini bosses ================= */
const BS=new Map();let TG=null,REM=null,DEEP=0;COMZ.bosses=BS;
const fpOf=B=>{const id=B.coT;if(id==null)return null;if(id===mine())return VIT.down?null:fp;const q=COF.PL.get(id);return q&&q.fp.p&&!q.dn&&!q.ig?q.fp:null;},swap=(f,g)=>{const a=fp;if(f)fp=f;try{return g();}finally{fp=a;}},own=f=>{const t=TG;TG=null;try{return f();}finally{TG=t;}};
{const f0=playerIgnored;playerIgnored=function(){return TG&&TG.coT!==mine()?!fpOf(TG):f0();};}
const P=MBS.Boss.prototype,near=B=>fp?B.p.angleTo(fp.p)*R:1e9;
/* it hears the host: B gets what differs from the lonely one */
const tie=COMZ.tie=(B,key)=>{B.coK=key;B.coT=null;B.coB=[];B.coQ=[];B.coL=[];BS.set(key,B);
 B.me=()=>{const f=fpOf(B);return f&&f.p;};B.dist=()=>{const f=fpOf(B)||fp;return f?B.p.angleTo(f.p)*R:99;};B.ang=()=>swap(fpOf(B),()=>P.ang.call(B));B.dir=()=>swap(fpOf(B),()=>P.dir.call(B));
 B.lead=t=>{const f=fpOf(B),q=f&&f!==fp?COF.PL.get(B.coT):null;return q?q.p.clone().multiplyScalar(R).addScaledVector(q.vel,t).normalize():mzLead(t);};
 B.pose=dt=>swap(fpOf(B),()=>P.pose.call(B,dt));B.reach=(...a)=>own(()=>P.reach.apply(B,a));B.bonk=(...a)=>own(()=>P.bonk.apply(B,a));
 B.tick=dt=>{B.bar=B.on&&near(B)<40?1:0;if(COMZ.g)safely(follow,B,dt);else if(host())aimAt(B,dt);TG=B;try{P.tick.call(B,dt);}finally{TG=null;}};
 B.leap=(to,T,h,f)=>{if(COMZ.g){const t=CO.now();while(B.coL.length&&t-B.coL[0][0]>1800)B.coL.shift();const l=B.coL.shift();if(l)to=l[1];}else if(host())tell(B,'mbl',[now(),key,...dir3(to)]);P.leap.call(B,to,T,h,()=>{B.coJ=1;f&&f();});};
 B.hit=(o,k,b)=>{if(!COMZ.on||REM===B)return P.hit.call(B,o,k,b);if(!COMZ.g){B.coHit=B.coHit||new Set();B.coHit.add('h');return P.hit.call(B,o,k,b);}
  if(B.dead||B.hp<=0||B.st==='wait')return false;const r=P.hit.call(B,o,k,b);if(r){B.coHm=1;B.coHt=CO.now();const d=o.dir||B.h,p=o.p;CO.send('mbh',[key,b,rnd((o.dmg||1)*100),dir3(d),p?p.toArray().map(v=>rnd(v*100)):0,typeof o.k==='string'?o.k:'',o.melee?1:0,rnd((o.kb||0)*100),rnd((o.stun||0)*100)]);}return r;};
 B.fall=dir=>{if(COMZ.g){if(REM!==B){B.hp=Math.max(1,B.hp);return;}if(B.coHm||near(B)<60)return P.fall.call(B,dir);}else if(!host()||B.coHit&&B.coHit.has('h')||near(B)<60)return P.fall.call(B,dir);B.hp=0;B.aimOn(false);B.st='die';B.A=null;B.D.die(B,dir);};
 return B;};
/* what it does goes over by its name */
const tell=(B,k,d)=>{for(const q of FR())if(B.p.angleTo(q.p)*R<95)CO.send(k,d,k==='mbq'?{to:q.id,u:1}:{to:q.id});},MV=B=>B.D.M||{},HEARD=['taunt','flinch','stun','rage','die','enter'];
MBS.D.king.M=MBS.king;
const wrap=(o,x,big)=>{const f0=o[x];o[x]=function(B,...a){if(!COMZ.on||!B||!B.coK||REM===B||DEEP)return f0.apply(this,arguments);
  if(COMZ.g){if(!big&&B.st!=='die')B.idle(9);return;}const s=Math.floor(Math.random()*1e9),v=a[0]&&a[0].isVector3?a[0]:null;tell(B,'mbx',[now(),B.coK,big?1:0,x,v?dir3(v):fin(a[0])?rnd(a[0]*1000):0,v?2:fin(a[0])?1:0,s,B.coT||'h']);DEEP=1;try{return lucky(s,()=>f0.apply(this,arguments));}finally{DEEP=0;}};};
for(const id in MBS.D){const D=MBS.D[id];if(D.hid||!D.hits)continue;for(const x in D.M||{})if(typeof D.M[x]==='function')wrap(D.M,x,0);for(const x of HEARD)if(D[x])wrap(D,x,1);const t0=D.think;D.think=function(B){if(COMZ.g&&B.coK){B.cd=9;return;}return t0.apply(this,arguments);};}
/* ---- the host: whom it is after, and more health for more players ---- */
const aimAt=(B,dt)=>{if((B.coW=(B.coW||0)-dt)<=0||!fpOf(B)){let b=null,bd=1e9;const m=(id,p)=>{const d=p.angleTo(B.p)*R-(B.coH===id&&CO.now()-B.coHT<6000?7:0);if(d<bd&&p.angleTo(B.c)*R<B.r+7){bd=d;b=id;}};if(fp&&!VIT.down&&!fp.inRocket)m('h',fp.p);for(const q of FR())if(!q.dn&&!q.ig)m(q.id,q.p);/* in the middle of a blow it stays with whom it has */if(!B.A||!fpOf(B)){B.coT=b;B.coW=2.2;}}
 if((B.coS=(B.coS||0)-dt)<=0){B.coS=.09;tell(B,'mbq',[now(),B.coK,...dir3(B.p),...B.h.toArray().map(v=>rnd(v*200)),rnd(B.y*100),rnd(B.hp*10),rnd(B.max*10),B.ph?1:0,B.coT||'h',B.on?1:0]);}};
const grow=(B,n)=>{if(B.coN==null)B.coN=1,B.coM=B.max;if(n<=B.coN||B.hp<=0)return;const k=B.hp/B.max;B.max=rnd(B.coM*(1+.6*(n-1)));B.hp=B.max*k;B.coN=n;};COMZ.grow=grow;
CO.kind('mbh',{from:'guest',clean:d=>Array.isArray(d)&&d.length===9?d:null,do:(d,by)=>{if(!host())return;const B=BS.get(d[0]),q=COF.PL.get(by);if(!B||!q||q.dn||B.off||B.p.angleTo(q.p)*R>90)return;const t=performance.now();if(!(t-B.coR<1000)){B.coR=t;B.coRn=0;}if(++B.coRn>120)return;const i=B.D.hits.findIndex(h=>h[0]===d[1]);if(i<0)return;const v=un(d[3])||B.h.clone().negate(),o={dmg:num(d[2],0,60000)/100,dir:v,k:typeof d[5]==='string'&&/^[a-z]{1,9}$/.test(d[5])?d[5]:undefined,melee:d[6]?1:0,kb:num(d[7],0,3000)/100,stun:num(d[8],0,300)/100,own:false};if(vec(d[4])){const p=new V3(...d[4]).multiplyScalar(.01);if(p.distanceTo(B.mid())<9)o.p=p;}
 (B.coHit=B.coHit||new Set()).add(by);B.coH=by;B.coHT=CO.now();TG=B;try{P.hit.call(B,o,B.D.hits[i][3]||1,d[1]);}finally{TG=null;}}});
/* ---- the others: the same thing, LATE ms behind ---- */
const KEY=k=>typeof k==='string'&&/^(r\d{1,3}|d)$/.test(k);
CO.kind('mbx',{from:'host',clean:d=>Array.isArray(d)&&d.length===8&&KEY(d[1])&&typeof d[3]==='string'?d:null,do:d=>{if(!COMZ.g)return;const B=BS.get(d[1]);if(B&&B.coQ.length<40)B.coQ.push([T0(num(d[0],0,MOD)),d]);}});
CO.kind('mbl',{from:'host',clean:d=>vec(d&&[d[0],d[2],d[3],d[4]],4)&&KEY(d[1])?d:null,do:d=>{const B=COMZ.g&&BS.get(d[1]),p=un(d.slice(2,5));if(B&&p&&B.coL.length<9)B.coL.push([T0(num(d[0],0,MOD)),p]);}});
CO.kind('mbq',{from:'host',clean:d=>Array.isArray(d)&&d.length===14&&KEY(d[1])&&vec(d.slice(2,12),10)&&fin(d[0])?d:null,do:d=>{if(!COMZ.g)return;const B=BS.get(d[1]),p=un(d.slice(2,5)),h=new V3(d[5],d[6],d[7]);if(!B||!p||h.lengthSq()<1)return;const T=T0(d[0]),l=B.coB[B.coB.length-1];if(l&&T<=l[0])return;h.addScaledVector(p,-h.dot(p)).normalize();
 B.coB.push([T,p,h]);if(B.coB.length>20)B.coB.shift();const max=num(d[10],1,1e6)/10,hp=num(d[9],0,1e6)/10;if(max!==B.max){B.hp*=max/B.max;B.max=max;}const w=B.hp;if(B.st!=='die')B.hp=B.coHt&&CO.now()-B.coHt<500?Math.min(B.hp,Math.max(1,hp)):Math.max(1,hp);for(const f of[.75,.5,.25])if(w>B.max*f&&B.hp<=B.max*f)hearts(B);B.ph=d[11]?1:0;B.coT=/^[h1-7]$/.test(d[12])?d[12]:'h';B.coOn=!!d[13];}});
/* a heart falls once at each quarter, whichever way his health got there */
const hearts=B=>{const n=B.hp>B.max*.75?0:B.hp>B.max*.5?1:B.hp>B.max*.25?2:3;while((B.coHe||0)<n){B.coHe=(B.coHe||0)+1;h0(B);}},h0=MBS.heart;MBS.heart=B=>{if(COMZ.g&&B.coK)hearts(B);else h0(B);};
const doit=(B,d)=>{const big=d[2]===1,x=d[3],o=big?B.D:MV(B);if(big?!HEARD.includes(x):!Object.hasOwn(o,x)||typeof o[x]!=='function')return;const a=d[5]===2?un(d[4])||B.h.clone():d[5]===1?num(d[4],0,9000)/1000:undefined;if(/^[h1-7]$/.test(d[7]))B.coT=d[7];REM=B;
 try{lucky(int(d[6],0,1e9),()=>{if(x==='enter')B.start();else if(x==='die')B.fall(a||B.h.clone().negate());else{if(B.st==='die')return;ready(B);if(x==='stun')B.stun(a||2);else if(a===undefined)o[x](B);else o[x](B,a);}});}finally{REM=null;}};
/* somebody came in the middle of it */const ready=B=>{if(B.on)return;B.on=1;B.eye=1;B.sit=0;B.brs=1.7;B.brk=1;B.aimOn(true);B.idle(9);};
const follow=(B,dt)=>{if(!B.B)return;const t=CO.now()-LATE;while(B.coQ.length&&B.coQ[0][0]<=t)safely(doit,B,B.coQ.shift()[1]);if(B.coOn&&!B.on&&B.st!=='die'&&!B.coQ.length&&(B.coLt=(B.coLt||0)+dt)>1)ready(B);
 const L=B.coB;while(L.length>1&&L[1][0]<=t)L.shift();if(!L.length||!B.on)return;const a=L[0],b=L[1],k=b&&t>a[0]?(t-a[0])/(b[0]-a[0]):0;_a.copy(a[1]);_b.copy(a[2]);if(k){_a.lerp(b[1],k).normalize();_b.lerp(b[2],k);}
 if(B.jp)return;/* after its own jump it slides the last bit to where it is */if(B.coJ){B.coJ=0;B.coO=B.p.clone().sub(_a);}if(B.coO){B.coO.multiplyScalar(Math.exp(-5*dt));_a.add(B.coO).normalize();if(B.coO.length()*R<.02)B.coO=null;}B.p.copy(_a);if(B.an!=='spin'||!B.A){B.h.copy(_b);B.h.addScaledVector(B.p,-B.h.dot(B.p)).normalize();}else B.h.addScaledVector(B.p,-B.h.dot(B.p)).normalize();};
/* ================= the lairs ================= */
let SR=new Map(),first=true;const idx=Q=>Q.ci??(Q.ci=state.mzRm.indexOf(Q.r)),inRoom=Q=>{const L=[];if(Q.in&&!VIT.down)L.push({id:'h',p:fp.p,ig:playerIgnored()||fp.sit});for(const q of FR())if(!q.dn&&q.mz&&Q.r.c.includes(q.mz.c)&&q.p.dot(Q.d)>0)L.push(q);return L;};
/* the way in while the gate is down */
const doors=Q=>{if(Q.coD)return;Q.coD=1;for(const g of Q.gates)Q.use({p:MZRN.at(g.S,0,1.5),r:2.3,t:()=>COMZ.on&&!g.open&&!Q.in&&(Q.st===1||Q.st===2)?'Go in':null,use(){if(g.open)return;MZRN.stand(MZRN.at(g.S,0,-2.6),Q.d);}});};
const won=(Q,k)=>{if(!(Q.near<60)&&!(Q.B&&(Q.B.coHm||Q.B.coHit&&Q.B.coHit.has('h'))))return;const S=MZRN.S();S.lair=S.lair||{};S.lair[k]=(S.lair[k]||0)+1;PW.count('maze','lairs');PW.pts('maze',40+20*Math.min(8,S.lair[k]));PW.save();},unchest=Q=>{if(Q.ch){const i=Q.tk.indexOf(Q.ch);if(i>=0)Q.tk.splice(i,1);Q.g.remove(Q.ch.C.g);Q.unso(Q.ch.S);Q.ch=null;}},body=Q=>{if(Q.B&&Q.B.dead&&(Q.tm+=X.dt||.016)>9){Q.B.remove();Q.B=null;}};
const lairHost=(Q,dt,k)=>{const x=Q.r.x,i=idx(Q);doors(Q);if(Q.B&&Q.B.coK!=='r'+i)tie(Q.B,'r'+i);if(Q.B)Q.B.tick(dt);
 if(Q.st===0){const l={};if(inRoom(Q).some(q=>!q.ig&&(X.loc(Q,q.p,l),Math.hypot(l.x,l.z)<11.2))){Q.st=1;Q.tm=0;Q.gate(false);if(Q.near<40)MZRN.at_('reverse-whoosh-short-soft',Q.at(0,0,2),{g:.6,far:40});}}
 else if(Q.st===1){if((Q.tm+=dt)>.75){Q.st=2;Q.out=0;Q.B.start();if(Q.near<40)MZRN.pop(Q.at(0,-6,5),Q.B.name,'#ff9a8a');}}
 else if(Q.st===2){const n=inRoom(Q).length;grow(Q.B,n);Q.out=n?0:Q.out+dt;if(Q.B.dead){Q.st=3;x.t=Date.now();x.o=0;won(Q,k);Q.save(1);Q.gate(true);X.lair.chest(Q,k,0);}else if(Q.out>3&&Q.B.st!=='die'){Q.gate(true);X.lair.wake(Q,k);}}
 else if(Q.st===3)body(Q);
 if(Q.st>=3&&Date.now()-x.t>X.lair.back()&&!inRoom(Q).length&&Math.min(Q.near,COMZ.min(Q.d))>40){x.t=0;x.o=0;unchest(Q);X.lair.wake(Q,k);}
 x.done=Q.st===4?1:0;SR.set(i,Q.st>3?3:Q.st);};
const lairGuest=(Q,dt,k)=>{const x=Q.r.x,i=idx(Q),s=SR.get(i)||0;doors(Q);
 if(s===0&&Q.st!==0){Q.gate(true);unchest(Q);X.lair.wake(Q,k);}
 else if((s===1||s===2)&&Q.st!==1&&Q.st!==2){if(!Q.B||Q.B.dead){unchest(Q);X.lair.wake(Q,k);}Q.gate(false);Q.st=s;if(Q.near<40)MZRN.at_('reverse-whoosh-short-soft',Q.at(0,0,2),{g:.6,far:40});}
 else if(s===2&&Q.st===1){Q.st=2;if(Q.near<40)MZRN.pop(Q.at(0,-6,5),Q.B.name,'#ff9a8a');}
 else if(s===3&&Q.st<3&&(!Q.B||Q.B.dead||(Q.dw=(Q.dw||0)+dt)>4.5)){Q.dw=0;Q.st=3;Q.tm=0;won(Q,k);Q.gate(true);if(!x.o)X.lair.chest(Q,k,0);else Q.st=4;}
 else if(Q.st===3)body(Q);
 if(Q.B&&Q.B.coK!=='r'+i)tie(Q.B,'r'+i);if(Q.B&&Q.near<84)Q.B.tick(dt);x.done=Q.st===4?1:0;};
for(const k in X.lairs){const D=X.K[k],t0=D.tick;D.tick=(Q,dt)=>{if(!COMZ.on)return t0(Q,dt);X.dt=dt;(COMZ.g?lairGuest:lairHost)(Q,dt,k);};}
CO.kind('mr',{from:'host',clean:d=>Array.isArray(d)&&d.length<60&&d.every(q=>vec(q,2))?d:null,do:d=>{if(!COMZ.g||!state.mzRm)return;const N=new Map();for(const[i,s]of d)if(state.mzRm[i]&&X.lairs[state.mzRm[i].t])N.set(i,int(s,0,3));for(const[i,s]of N)if(s===3&&SR.get(i)!==3){const x=state.mzRm[i].x;x.t=Date.now();/* beaten before he came: nothing in it for him */x.o=first?1:0;}for(const[i,s]of SR)if(!N.get(i)&&s===3)state.mzRm[i].x.t=state.mzRm[i].x.o=0;SR=N;first=false;}});
/* ================= a mimic is his who woke it ================= */
const MM=new Map(),STS=['wake','hunt','stab','bite','coins','lick','eat','dizzy','up','run','pant','away','die'],mkey=(a,b)=>a+'.'+b,Mi=()=>Object.getPrototypeOf(MM.any);
const mtie=(M,i,j)=>{if(M.coK)return;/* also those of the Depths, 6deep */M.coK=mkey(i,j);M.coI=[i,j];M.coB=[];M.coN=0;MM.set(M.coK,M);MM.any=M;const Z=Mi(),set=M.set;
 M.set=s=>{M.coN++;set.call(M,s);};
 M.tick=dt=>{if(M.gone)return;if(!pup(M))return Z.tick.call(M,dt);const q=COF.PL.get(M.coO),L=M.coB,t=CO.now()-LATE;while(L.length>1&&L[1][0]<=t)L.shift();const a=L[0],b=L[1];if(a&&a[0]<=t+60){if(M.coL!==a[3]){M.coL=a[3];if(a[4]==='die'){if(M.st!=='die'){if(M.coHm||near(M)<30)Z.burst.call(M);else{M.hp=0;set.call(M,'die');}}}else if(a[4]!==M.st&&a[4]!=='eat'&&M.st!=='die'){if(a[4]==='dizzy'){M.hp=Math.max(1,M.hp);Z.buckle.call(M,0);}set.call(M,a[4]);M.a=a[5];}M.sl=a[6];M.f3=a[7];}
   const k=b&&t>a[0]?Math.min(1,(t-a[0])/(b[0]-a[0])):0;if(M.st!=='die'){M.p.copy(a[1]);M.h.copy(a[2]);if(k){M.p.lerp(b[1],k).normalize();M.h.lerp(b[2],k);}M.h.addScaledVector(M.p,-M.h.dot(M.p)).normalize();}}
  const f=q&&q.fp.p?{...q.fp,p:q.p.clone()}:null,h=hurt,s0=MZRN.shove,pv=MZ.pv,dn=VIT.down;hurt=()=>false;MZRN.shove=()=>{};if(f){MZ.pv=q.vel;VIT.down=null;}const g=fp;if(f)fp=f;try{Z.tick.call(M,dt);}finally{fp=g;hurt=h;MZRN.shove=s0;MZ.pv=pv;VIT.down=dn;}};
 for(const x of['brain','flee'])M[x]=function(dt,d,a,o){if(!pup(M))return Z[x].apply(M,arguments);const op=x==='brain'?o:a;op(.5+.12*Math.sin(M.t*7));M.sp=M.vw.length();return x==='flee'?arguments[4]:undefined;};
 M.swallow=()=>{if(!pup(M))Z.swallow.call(M);};M.burst=()=>{if(!pup(M))return Z.burst.call(M);M.hp=1;};M.buckle=s=>{if(!pup(M))Z.buckle.call(M,s);};
 M.hit=(h,k,b)=>{if(!pup(M)||M.asleep)return Z.hit.call(M,h,k,b);const r=Z.hit.call(M,h,k,b);if(r){M.coHm=1;CO.send('mmh',[...M.coI,rnd((h.dmg||1)*100),k==null?-1:k,rnd((h.kb||0)*100),rnd((h.stun||0)*100),h.dir?dir3(h.dir):0,h.k||'',M.coO],{});}return r;};};
const pup=M=>COMZ.on&&!!M.coO&&M.coO!=='me',SAY=(k,d,u)=>CO.send(k,d,u?{u:1}:{});
const room=i=>X.on.find(Q=>idx(Q)===i);
CO.kind('mm',{from:'any',pass:1,clean:d=>Array.isArray(d)&&(d.length===3||d.length===17)&&fin(d[0])&&fin(d[1])?d:null,do:(d,by)=>{if(!COMZ.on)return;const M=MM.get(mkey(d[0],d[1]));if(!M||M.gone)return;if(d.length===3){if(d[2]===0){if(M.coO===by)M.coO=null,M.coF=1;return;}/* both opened it at once: the lower one's */if(M.coO==='me'&&mine()<by)return;if(M.asleep){M.wake();}M.coO=by;M.coB=[];M.coL=null;return;}
 if(M.coO!==by||!vec(d.slice(2,16),14))return;const p=un(d.slice(3,6)),h=new V3(d[6],d[7],d[8]);if(!p||h.lengthSq()<1)return;const T=T0(num(d[2],0,MOD)),l=M.coB[M.coB.length-1];if(l&&T<=l[0])return;M.coAt=CO.now();const st=STS[int(d[10],0,12)];M.coB.push([T,p,h.normalize(),d[9],st,num(d[11],0,900)/100,d[12]?1:0,d[13]?1:0]);if(M.coB.length>20)M.coB.shift();if(st!=='die'&&M.st!=='die')M.hp=Math.max(1,num(d[14],0,1e5)/10);M.max=num(d[15],1,1e5)/10;}});
CO.kind('mmh',{from:'any',pass:1,clean:d=>Array.isArray(d)&&d.length===9&&vec(d.slice(0,6),6)?d:null,do:(d,by)=>{if(!COMZ.on||d[8]!==mine())return;const M=MM.get(mkey(d[0],d[1]));if(!M||M.coO!=='me'||M.gone)return;const h={dmg:num(d[2],0,40000)/100,kb:num(d[4],0,2000)/100,stun:num(d[5],0,300)/100,own:false,k:typeof d[7]==='string'&&/^[a-z]{1,9}$/.test(d[7])?d[7]:undefined};h.dir=un(d[6])||M.h.clone();const k=int(d[3],-1,7);Mi().hit.call(M,h,k<0?undefined:k);}});
let mt=0;const mimics=dt=>{const T=CO.now(),snd=(mt-=dt)<=0;if(snd)mt=.1;const one=(M,i,j)=>{if(!M.coK)mtie(M,i,j);if(M.gone)return;const I=M.coI;
  if(!M.asleep&&!M.coO&&!M.dead&&(!M.coF||near(M)<14&&!VIT.down)){M.coO='me';M.coF=0;SAY('mm',[...I,1]);}
  else if(M.coO==='me'){if(VIT.down&&M.st!=='die'){if((M.coD=(M.coD||0)+dt)>1){M.coD=0;M.coO=null;M.coF=1;SAY('mm',[...I,0]);return;}}else M.coD=0;if(snd&&!M.asleep&&(!M.dead||(M.coE=(M.coE||0)+1)<9))SAY('mm',[...I,now(),...dir3(M.p),...M.h.toArray().map(v=>rnd(v*200)),M.coN,Math.max(0,STS.indexOf(M.st)),rnd(M.a*100),M.sl?1:0,M.f3?1:0,rnd(Math.max(0,M.hp)*10),rnd(M.max*10),0],1);}
  else if(pup(M)&&!M.dead&&M.st!=='die'&&T-(M.coAt||(M.coAt=T))>3500){M.coO=null;M.coF=1;M.coAt=0;}};if(MZRD.on)COMZ.deepM.forEach((M,j)=>one(M,1000+MZRD.F.d,j));else for(const Q of X.on)(Q.mm||[]).forEach((M,j)=>one(M,idx(Q),j));for(const[k,M]of MM)if(M.gone)MM.delete(k);};
/* ================= cracked walls, noise ================= */
const crack=i=>{const r=state.mzRm&&state.mzRm[i];if(!r||!X.K[r.t].crack||r.x.o)return;const Q=room(i),e=Q&&Q.en.find(e=>e.wall);if(e){CR.add(i);e.hit({dmg:1e4});}else{r.x.o=1;MZ.open.add(mzEdge(...r.q[0]));}},CR=new Set();let ct=0;
const cracks=dt=>{if((ct-=dt)>0)return;ct=.25;for(const Q of X.on)if(Q.D.crack&&Q.r.x.o&&!CR.has(idx(Q))){CR.add(idx(Q));SAY('mw',idx(Q));}};
CO.kind('mw',{from:'any',pass:1,clean:d=>int(d,0,200,-1)>=0?int(d,0,200):null,do:d=>{if(COMZ.on&&!MZRD.on){crack(d);CR.add(d);}}});
{const f0=X.noise;X.noise=(p,r)=>{if(COMZ.g)CO.send('mnz',[...p.toArray().map(v=>rnd(v*100)),rnd(r*10)]);else f0(p,r);};CO.kind('mnz',{from:'guest',clean:d=>vec(d,4)?d:null,do:d=>{if(host())f0(new V3(d[0],d[1],d[2]).multiplyScalar(.01),num(d[3],0,400)/10);}});}
/* ================= every frame ================= */
let was=null,rt=0,said='';COMZ.fresh=()=>{said='';};
{const f0=mazeTick;mazeTick=function(dt){f0(dt);const s=COMZ.on?(COMZ.g?'g':'h'):null;if(s!==was){const w=was;was=s;SR=new Map();first=true;said='';if(w==='h'&&!s)/* the host goes on alone with what he has before him */for(const B of BS.values())B.coT='h';BS.clear();MM.clear();CR.clear();if(state&&state.mzRm)state.mzRm.forEach((r,i)=>{if(r.x.o&&X.K[r.t]&&X.K[r.t].crack)CR.add(i);});/* the rooms begin anew */if(MZ.on&&!MZRD.on&&w!=='h')X.off();}
  if(!s||!MZ.on)return;for(const[k,B]of BS)if(B.off)BS.delete(k);safely(mimics,dt);if(MZRD.on)return;safely(cracks,dt);/* all of them fell and woke up far away: it ends all the same */if(s==='h')for(const Q of X.on)if((Q.st===1||Q.st===2)&&Q.D.lair&&Q.near>=60&&COMZ.min(Q.d)>=60)safely(lairHost,Q,dt,Q.r.t);
  if(s==='h'&&(rt-=dt)<0){rt=.12;for(const[i]of SR)if(!X.on.some(Q=>idx(Q)===i)){const x=state.mzRm[i].x;SR.set(i,x.t?3:0);}const L=[...SR].filter(q=>q[1]).sort((a,b)=>a[0]-b[0]),k=JSON.stringify(L)+[...COT.L.keys()].join();if(k!==said){said=k;for(const q of FR())CO.send('mr',L,{to:q.id});if(FR().length<COT.L.size)said='';}}};}
}
