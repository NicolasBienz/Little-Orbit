/* ---------- the farm's animals live ---------- (13zx-farmlife-0brain, -1cattle, -2birds, -3bees; `FLF`)
   Cow, bull, turkey and hen (12v6, 13zx-creatures2) used to stand on their spot. Here they get a head: they roam as far as fence, wall, water, things and their own kind allow, graze, drink, rest, groom, play, answer each other, and know you.
   · Nothing of it is saved. The record stays where it was placed, so buying, moving, selling, storing, the star, milk, meat, eggs and old saves work as before; A.x, A.z = how far the animal is from there (metres along the ground), A.h which way it looks.
   · `A.lf` (made by `born`) = S: K its sort (`FLF.K`), act what it's doing ({n, t, T, ...}), P what the pose should be (numbers 0..1, the pose files ease them), to where it walks ({x,z,r,run}), v how fast,
     need {eat, drink, tired}, tame 0..1 how well it knows you, fear 0..1, on = it lives (false: a blueprint, an icon, the building view, Pip's jobs with Buttercup: then it's back on its spot and the old AN_DO moves it).
   · An act: FLF.ACT[sort][name] = {w(A,S) how likely now (0 = not), go(A,S,a) → false when it can't, tick(A,S,a,dt) → true when done, end(A,S,a)}. `FLF.think` picks one of them, `FLF.walk` takes its steps.
   · Looking for a place costs: one place a frame is tried on the whole farm (`FLF.bud`); far ones think rarely. FLF.at(A,x,z,y,v) = a place of its patch in the world, FLF.back(A,p) = the other way round → [x,z].
   · What they eat is there to be seen: `FLF.bit(kind,p,up,size)` = a tuft, a wisp of hay, grain, shared by all; `FLF.crumb(p,up,col,n)`.
   Test: tools/items/farmcheck.js, strips with tools/items/strip.py. */
var FLF={K:{},ACT:{},POSE:{},bud:0,n:0,night:false,dawn:0,dusk:0,t:0,L:new Set()};
{
const V=()=>new V3(),PI=Math.PI,sin=Math.sin,cos=Math.cos,rnd=(a,b)=>a+Math.random()*(b-a),cl=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>Math.atan2(sin(a),cos(a)),UP=new V3(0,1,0),_q=new THREE.Quaternion(),_q1=new THREE.Quaternion(),_a=V(),_b=V(),_c=V(),_d=V(),_e=V();
Object.assign(FLF,{rnd,cl,wrap});
/* how far they go, how wide and long they are (metres at size 1), how fast they walk and run, how quick they turn, the length of a whole round of their legs */
Object.assign(FLF.K,{cow:{herd:'cattle',roam:3.6,rad:.40,len:.95,v:.40,run:1.9,turn:.9,L:.86,Lr:1.5,wd:.38},bull:{herd:'cattle',roam:3.6,rad:.44,len:1.0,v:.40,run:2.1,turn:.9,L:.86,Lr:1.5,wd:.38},
 turkey:{herd:'turkey',roam:3.2,rad:.26,len:.32,v:.30,run:2.2,turn:2.4,L:.30,Lr:.62,wd:.12},chicken:{herd:'hen',roam:3.4,rad:.15,len:.18,v:.22,run:1.7,turn:3.6,L:.150,Lr:.27,wd:.05}});
/* ---- its patch: metres along the ground from where it was placed ---- a lot is flat, open ground goes round with the planet */
FLF.at=(A,x,z,y,v)=>{const S=A.lf,g=A.g;if(S.flat)v.set(x,y,z);else{const l=Math.hypot(x,z);if(l<1e-6)v.set(0,y,0);else{const a=l/S.r0,h=S.r0+y;v.set(x/l*sin(a)*h,cos(a)*h-S.r0,z/l*sin(a)*h);}}return v.applyQuaternion(g.quaternion).add(g.position);};
FLF.back=(A,p)=>{const S=A.lf;_a.copy(p).sub(A.g.position).applyQuaternion(_q.copy(A.g.quaternion).invert());if(S.flat)return[_a.x,_a.z];const l=Math.hypot(_a.x,_a.z);if(l<1e-6)return[0,0];const a=Math.atan2(l,_a.y+S.r0)*S.r0;return[_a.x/l*a,_a.z/l*a];};
/* a point of its own body (forward f, up y, left l; metres in the world) */
FLF.spot=(A,l,y,f,v)=>{const c=cos(A.h),n=sin(A.h);return FLF.at(A,A.x+c*l+n*f,A.z-n*l+c*f,A.lf.gy+y,v);};
const seat=A=>{const S=A.lf,r=A.r,y=S.gy+(S.hop||0);if(S.flat){S.Q.identity();r.position.set(A.x,y,A.z);}else{const l=Math.hypot(A.x,A.z);if(l<1e-6){S.Q.identity();r.position.set(0,y,0);}else{const a=l/S.r0,h=S.r0+y;S.Q.setFromAxisAngle(_d.set(A.z/l,0,-A.x/l),a);r.position.set(A.x/l*sin(a)*h,cos(a)*h-S.r0,A.z/l*sin(a)*h);}}r.quaternion.copy(S.Q).multiply(_q.setFromAxisAngle(UP,A.h));};
FLF.seat=seat;
/* the star, puffs: something over the animal instead of over its spot */
FLF.over=(A,o,y)=>{o.position.set(0,y,0).applyQuaternion(A.lf.Q).add(A.r.position);};
const born=A=>{const g=A.g,rec=A.rec,K=FLF.K[rec.type];const S=A.lf={K,on:true,act:null,P:{},to:null,face:null,v:0,tv:0,gy:0,hop:0,Q:new THREE.Quaternion(),r0:g.position.length(),flat:!!rec.lot,blk:Math.random()*.2,wait:0,tame:0,fear:0,need:{eat:rnd(.3,1),drink:rnd(0,.7),tired:rnd(0,.8)},th:Math.random()*.3,last:{},sd:Math.random(),lead:Math.random(),call:rnd(4,30),ax:0,az:0,try:0};
 S.up=g.position.clone().normalize();S.g0=S.flat?0:groundH(S.up);S.hard=!!rec.lot||(state.theme||'earth')!=='earth'||(pathAtDir(S.up)||{}).D>0;if(!S.hard)for(const F of LF.values())if(insideLot(F,S.up,.2)){S.hard=true;break;}FLF.L.add(A);if(S.flat)S.F=LF.get(rec.lot);A.x=A.x||0;A.z=A.z||0;return S;};
/* does it live? A thing you have placed, not a blueprint, an icon or one that's being used by one of Pip's jobs */
FLF.wild=A=>{let S=A.lf;if(S&&fp&&S.fr===FLF.n)return S.on;const rec=A.rec,k=A.g.userData.key;let on=!!(rec&&k&&fp&&state.items[k]===rec&&!rec.bp&&objs.items.get(k)===A.g&&FLF.K[rec.type]&&!(typeof PIPJ!=='undefined'&&PIPJ.on&&k==='pcow'));
 if(!S){if(!on||A.g.position.lengthSq()<1)return false;S=born(A);if(S.flat&&!S.F){A.lf=null;return false;}}S.fr=FLF.n;
 if(on!==S.on){S.on=on;if(!on){/* back to its spot, as it was before it lived */halt(A);A.x=A.z=0;S.hop=S.gy=0;A.r.position.set(0,0,0);A.r.rotation.set(0,A.h,0);for(const n in A.b||{})if(A.b[n].ft)A.b[n].ft=null;if(S.off)S.off();}}
 return on;};
/* a wall or a thing there? One that was put down right at a tree may walk out of it, only not deeper in */
const shut=(A,d,y)=>{const b=fpBlocked(d,y+.01);if(!(b>0))return false;const p=FLF.at(A,A.x,A.z,0,_a),h=p.length()-R;p.normalize();return b>fpBlocked(p,(A.lf.flat?h:groundH(p))+.01)-1e-4;};
/* ---- is there room? ---- → true when it can stand at x,z of its patch (h: looking that way) */
const free=(A,x,z,x0,z0)=>{const S=A.lf,K=S.K;if(Math.hypot(x,z)>S.rm)return false;/* its own churn */if(A.b&&A.b.Prop_churn&&Math.hypot(x-.62,z-.42)<.52)return false;const p=FLF.at(A,x,z,0,_b),d=_c.copy(p).normalize();
 if(S.flat){const y=p.length()-R;if(!insideLot(S.F,d,-.35))return false;if(shut(A,d,y))return false;if(x0!=null){_e.copy(FLF.at(A,x0,z0,0,_b)).normalize();if(fpCross(_e,d,y))return false;}return true;}
 if(waterDist(d)<.35)return false;if(!S.hard)for(const F of LF.values())if(insideLot(F,d,.45))return false;const y=groundH(d);if(Math.abs(y-S.g0)>1.4)return false;if(x0!=null&&S.py!=null&&Math.abs(y-S.py)>.22)return false;S.py=y;return!shut(A,d,y);};
FLF.free=free;
const clear=(A,x,z,nose)=>{const S=A.lf,K=S.K,dx=x-A.x,dz=z-A.z,l=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(l/.4));S.py=null;for(let i=1;i<=n;i++)if(!free(A,A.x+dx*i/n,A.z+dz*i/n,A.x+dx*(i-1)/n,A.z+dz*(i-1)/n))return false;/* and its head and its behind */S.py=null;if(l>.01&&K.len>.5&&!nose){if(!free(A,x+dx/l*K.len*.8,z+dz/l*K.len*.8))return false;}return true;};
/* nobody of the farm stands or is going there */
const alone=(A,x,z,m=1)=>{const S=A.lf;FLF.at(A,x,z,.4,_a);const p=_e.copy(_a);for(const B of FLF.L){if(B===A||!B.lf.on||!B.g.parent)continue;const T=B.lf,q=(S.K.rad+T.K.rad+(S.K.len+T.K.len)*.32)*m;if(B.wp&&B.wp.distanceToSquared(p)<q*q)return false;if(T.to&&T.gp&&T.gp.distanceToSquared(p)<q*q)return false;}return true;};
FLF.alone=alone;
/* off to x,z: true when the way is free. o: run, r how near is near enough, h how it stands there, nose: its head goes over what stands there */
FLF.go=(A,x,z,o={})=>{const S=A.lf;if(!o.sure){if(!clear(A,x,z,o.nose))return false;if(!o.near&&!alone(A,x,z))return false;}S.to={x,z,r:o.r||.05,run:!!o.run,h:o.h,sp:o.sp||1,near:o.near};S.gp=FLF.at(A,x,z,.4,S.gp||V());S.wait=0;S.face=null;return true;};
/* tries one place a frame, chosen by f() → [x,z,o]; 'try' = go on asking, true = on its way, false = given up after n */
FLF.seek=(A,a,f,n=14)=>{if(FLF.bud<=0)return'try';FLF.bud--;a.k=(a.k||0)+1;const c=f(a.k);if(c&&FLF.go(A,c[0],c[1],c[2]))return true;return a.k>=n?false:'try';};
const halt=A=>{const S=A.lf;if(S.act&&S.act.D&&S.act.D.end)S.act.D.end(A,S,S.act);S.act=null;S.to=null;S.face=null;S.P={};};FLF.halt=halt;
const meOf=A=>{for(const B of LIV.near)if(B.A===A)return{k:B.K.k,i:B.i};return null;};
/* ---- its steps ---- called by the pose once a frame */
FLF.walk=(A,dt)=>{const S=A.lf,K=S.K,s=A.s||1,x0=A.x,z0=A.z,h0=A.h;let want=0,e=0,run=0;
 if(S.to){const dx=S.to.x-A.x,dz=S.to.z-A.z,d=Math.hypot(dx,dz);if(d<S.to.r){const h=S.to.h;S.to=null;S.face=h??null;}else{e=wrap(Math.atan2(dx,dz)-A.h);run=S.to.run?1:0;const c=run?1.3:.8;want=Math.abs(e)<c?(run?K.run:K.v*S.to.sp)*(.45+.55*Math.sqrt(s))*Math.min(1,.22+d*(run?1:2.2))*(1-.65*Math.abs(e)/c):0;}}
 if(!S.to&&S.face!=null){e=wrap(S.face-A.h);if(Math.abs(e)<.04)S.face=null;}
 if(S.wait>0||S.P.lie>.02||S.lieK>.05){want=0;e=0;}
 S.v+=(want-S.v)*(1-Math.exp(-dt*(want>S.v?(run?5:2.4):7)));if(S.v<.004&&!want)S.v=0;const tm=K.turn*(run?3:1)*(S.quick||1);S.tv+=(cl(e*3,-tm,tm)-S.tv)*(1-Math.exp(-dt*(run?14:7)));if(Math.abs(S.tv)<.002)S.tv=0;A.h+=S.tv*dt;
 /* somebody in the way? It looks a little ahead five times a second */
 if((S.blk-=dt)<0){S.blk=.2;if(S.wait>0)S.wait-=.2;if(A.far<LIV.FAR+2){const me=S.me=meOf(A);if(me){
   if(S.v>.02||want){const c=K.len*s*.9+.12+S.v*.18;for(const o of[-.6,.6]){const q=LIV.room(FLF.spot(A,o*K.rad*s,.42*s,c,_b),K.rad*s*.55,me);if(q>.01&&S.to){S.bump=(S.bump||0)+1;S.v*=.3;if(S.to.near||S.bump>(run?1:6)){S.to=null;S.bump=0;}else S.wait=Math.max(S.wait,.25);break;}}}else S.bump=0;
   /* leaned on, or grown into another: a step aside */if(!S.to&&!(S.lieK>.05)){const q=LIV.room(FLF.spot(A,0,.45*s,0,_b),K.rad*s*.9,me);if(q>.05&&FLF.bud>0){FLF.bud--;S.lean=(S.lean||0)+1;if(S.lean>2){_e.copy(LIV.out);const[x,z]=FLF.back(A,_d.copy(_b).addScaledVector(_e,.55*s+.2));if(free(A,x,z,A.x,A.z))S.to={x,z,r:.05,sp:1,near:1};S.lean=0;}}else S.lean=0;}}}}
 /* S.bk: a step back, metres a second */const m=S.v*dt-(S.bk||0)*dt;if(m){A.x+=sin(A.h)*m;A.z+=cos(A.h)*m;}
 if(!S.flat&&(m!==0||S.gn==null)&&Math.abs(A.x-S.ax)+Math.abs(A.z-S.az)>.08||S.gn==null){S.ax=A.x;S.az=A.z;S.gn=S.flat?0:groundH(_c.copy(FLF.at(A,A.x,A.z,0,_b)).normalize())-S.g0;}S.gy+=(S.gn-S.gy)*Math.min(1,dt*8);
 const rk=cl((S.v-K.v*1.3)/(K.run-K.v*1.3),0,1);S.rk=rk;A.L=(K.L+(K.Lr-K.L)*rk)*s;A.dp=(Math.hypot(A.x-x0,A.z-z0)+Math.abs(A.h-h0)*K.wd*s)/A.L;A.ph+=m<0?-A.dp:A.dp;const tw=Math.abs(m)>.03*dt||Math.abs(S.tv)>.12?1:0;A.w+=(tw-A.w)*(1-Math.exp(-dt*9));A.wp=A.r.getWorldPosition?_wp(A):null;};
const _wp=A=>FLF.at(A,A.x,A.z,A.lf.gy+.4,A.wp||V());
/* ---- thinking ---- */
const now=()=>performance.now()/1000;
FLF.start=(A,n,o)=>{const S=A.lf,D=FLF.ACT[S.K.herd][n];halt(A);const a={n,D,t:0,T:rnd(...(D.T||[4,8])),k:0,...o};S.act=a;if(D.go&&D.go(A,S,a)===false){S.act=null;return false;}S.last[n]=now();return true;};
FLF.think=(A,dt)=>{const S=A.lf,K=S.K;if(FLF.fr!==FLF.n){FLF.fr=FLF.n;}S.rm=Math.min(K.roam,S.r0*.30);const N=S.need;N.eat=Math.min(1,N.eat+dt/170);N.drink=Math.min(1,N.drink+dt/240);N.tired=cl(N.tired+(S.lieK>.5?-dt/45:dt/150),0,1);
 S.th-=dt;if(S.th<0){S.th=A.far<16?.2+Math.random()*.06:.6;sense(A,S);}
 const a=S.act;if(a){a.t+=dt;if(a.D.tick(A,S,a,dt)){halt(A);S.th=Math.min(S.th,rnd(0,.5));S.idle=rnd(.2,1.6);}return;}
 if((S.idle=(S.idle||0)-dt)>0)return;
 if(FLF.bud<=0)return;const L=FLF.ACT[K.herd];let sum=0;const W=[];for(const n in L){const D=L[n];if(!D.w)continue;let w=D.w(A,S);if(!(w>0))continue;/* not the same again at once */const g=now()-(S.last[n]??-99);if(g<(D.gap||25))w*=.12+.6*g/(D.gap||25)*.5;sum+=w;W.push(n,sum);}
 const r=Math.random()*sum;for(let i=0;i<W.length;i+=2)if(r<W[i+1]){if(!FLF.start(A,W[i]))S.idle=.3;break;}};
/* what it notices of you */
const sense=(A,S)=>{const Y=LIV.you,K=S.K;if(!Y.on||!A.wp){S.dist=99;return;}const d=S.dist=A.wp.distanceTo(Y.p),T=S.th;let see=d<7?1:0;
 /* it gets to know who stands quietly near it */if(d<4&&Y.loud<.15)S.tame=Math.min(1,S.tame+T/70);else if(d<3&&Y.loud>.6)S.tame=Math.max(0,S.tame-T/40);
 const scare=(K.shy??.5)*(1.15-S.tame);const near=Y.car?6.5:2.2+1.6*scare;let f=0;if(d<near&&Y.loud>.55)f=(1-d/near)*(.55+Y.loud*.7)*(.5+scare);S.fear=Math.max(f,S.fear-T*.35);
 S.see=see?cl(1-d/7,0,1)*(Y.still<8||d<2.4?1:.35):0;
 if(S.fear>(K.brave??.34)&&S.act?.n!=='flee'&&!S.act?.lock)FLF.start(A,'flee',{from:Y.p.clone()});
 else if(LIV.offer&&S.act?.n!=='hand'&&!S.act?.lock&&S.me&&LIV.offer.i===S.me.i&&LIV.offer.K.k===S.me.k)FLF.start(A,'hand');};
/* others of its kind within m metres: f(B, metres) */
FLF.kin=(A,m,f)=>{if(!A.wp)return null;let b=null,bd=m;for(const B of FLF.L){if(B===A||!B.lf||!B.lf.on||!B.wp||B.lf.K.herd!==A.lf.K.herd||!B.g.parent)continue;const d=B.wp.distanceTo(A.wp);if(d<bd&&(!f||f(B,d))){bd=d;b=B;}}return b;};
/* things standing near: types → [{k,rec,x,z,r}], looked up once in a while */
FLF.things=(A,re,m=6)=>{const S=A.lf,q=re.source;S.th_=S.th_||{};const c=S.th_[q],t=now();if(c&&t-c.t<9)return c.L;const L=[];for(const[k,o]of objs.items){const r=state.items[k];if(!r||r.bp||o===A.g||!re.test(r.type)||o.position.distanceTo(A.g.position)>m)continue;if((r.l||0)!==(A.rec.l||0)||(r.lot||0)!==(A.rec.lot||0)&&S.flat)continue;const[x,z]=FLF.back(A,o.position);L.push({k,rec:r,x,z,r:HULL_R[r.type]||RAD[r.type]*.7||.4});}S.th_[q]={t,L};return L;};
/* the hit of a tool or a shot; what LIV calls */
FLF.hit=(A,h)=>{if(!A||!A.lf||!A.lf.on)return;const S=A.lf;S.fear=1;S.mad=now()+25;S.tame=Math.max(0,S.tame-.35);S.jump=1;FLF.start(A,'flee',{from:LIV.you.p.clone(),hurt:1});if(FLF.POSE[S.K.herd].cry)FLF.POSE[S.K.herd].cry(A,1);FLF.kin(A,5,(B,d)=>{if(B.lf.act?.n!=='flee')setTimeout(()=>{if(B.lf&&B.lf.on&&B.g.parent)FLF.start(B,'flee',{from:LIV.you.p.clone()});},120+d*90);return false;});};
/* away from p: the best of a few ways, one tried each frame */
FLF.fleeTo=(A,a,far)=>FLF.seek(A,a,k=>{const[px,pz]=FLF.back(A,a.from),h=Math.atan2(A.x-px,A.z-pz)+(k>1?((k%2)*2-1)*(k*.30):rnd(-.3,.3)),m=far*(k>8?.5:1);return[A.x+sin(h)*m,A.z+cos(h)*m,{run:1,r:.25}];},16);
/* behind your back (and not right at your heels): nobody sees it move, so it's posed on every fourth frame */
const _cd=V();FLF.away=(A,d)=>d>3.5&&A.wp&&_a.copy(A.wp).sub(camera.position).dot(_cd)<-1.2;
/* ---- each frame, once for all ---- before the things are posed (LIV.tick calls it) */
FLF.tick=dt=>{FLF.n++;FLF.bud=1;camera.getWorldDirection(_cd);if((FLF.t-=dt)>0)return;FLF.t=1;for(const A of FLF.L)if(!A.g.parent||state.items[A.g.userData.key]!==A.rec){FLF.L.delete(A);if(A.lf&&A.lf.off)A.lf.off();}
 if(fp&&fp.p){const s=sunDir.dot(fp.p),nt=s<-.06;if(FLF.s0!=null&&FLF.s0<-.03&&s>=-.03)FLF.dawn=now();FLF.s0=s;FLF.night=nt;FLF.hot=s>.75&&!(WX.rain>.1||WX.snow>.1);FLF.wet=Math.max(WX.rain,0);FLF.cold=WX.snow>.1;}};
{const l0=LIV.tick;LIV.tick=dt=>{l0(dt);try{FLF.tick(dt);FLF.bits(dt);}catch(e){if(!FLF.err){FLF.err=1;console.error('farm',e);}}};}
/* ---- food you can see ---- tufts, wisps, grain: a pool of small meshes; crumbs: one instanced draw */
let G=null;const geo=()=>{if(G)return G;const mk=f=>{const C=CRK.make({seed:3});C.bone('a',null,[0,0,0]);f(C,C.r);return C.done();},blade=(C,r,h,w,lean,c0,c1,n,sp)=>{for(let i=0;i<n;i++){const a=i*2.4+r()*.8,q=sp*Math.sqrt(r()),l=lean*(.4+r()),H=h*(.65+.45*r()),x=sin(a)*q,z=cos(a)*q;C.tube('a',[[x,0,z],[x+sin(a)*l*.35,H*.55,z+cos(a)*l*.35],[x+sin(a)*l,H,z+cos(a)*l]],[[w,w*.35],[w*.8,w*.3],[w*.08,w*.08]],u=>CRK.mix3(CRK.col(c0),CRK.col(c1),u),{seg:5,cap:0});}};
 return G={tuft:mk((C,r)=>blade(C,r,.25,.021,.13,0x4c8e30,0xb4e068,19,.07)),hay:mk((C,r)=>{for(let i=0;i<34;i++){const a=r()*6.28,l=.11+.08*r(),q=.15*Math.sqrt(r()),b=r()*6.28,x=sin(b)*q,z=cos(b)*q,y=.015+.15*r()*(1-q*5.4);C.tube('a',[[x-sin(a)*l,Math.max(.012,y-.02),z-cos(a)*l],[x,y+.035,z],[x+sin(a)*l,Math.max(.012,y-.01),z+cos(a)*l]],.0115,[0xd8a848,0xe8c468,0xc48e34,0xf2d684][i%4],{seg:5,cap:0});}}),
  /* what hangs out of a mouth */green:mk((C,r)=>{for(let i=0;i<9;i++){const s=i%2?1:-1,l=.10+.08*r();C.tube('a',[[s*.03,0,(r()-.5)*.05],[s*(.06+l*.5),.01-.02*r(),.03*r()],[s*(.08+l),-.07-.07*r(),.05*(r()-.5)]],[[.019,.007],[.017,.006],[.003,.002]],[0x5a9a38,0x9ad458,0x4a8430][i%3],{seg:5,cap:0});}}),
  straw:mk((C,r)=>{for(let i=0;i<10;i++){const s=i%2?1:-1,l=.12+.10*r();C.tube('a',[[-s*.01,0,(r()-.5)*.05],[s*(.06+l*.5),-.02*r(),.03*r()],[s*(.08+l),-.07*r()-.02,.08*(r()-.5)]],.0095,[0xe8c468,0xd8a848,0xf2d684][i%3],{seg:5,cap:0});}}),
  grain:mk((C,r)=>{for(let i=0;i<9;i++){const a=i*2.4,q=.045*Math.sqrt(r())*1.4;C.ball('a',[sin(a)*q,.008,cos(a)*q],[.011,.009,.015],[0xf0c850,0xe0a838,0xf8de88][i%3],{seg:5,e:[0,a,0]});}}),
  worm:mk(C=>C.tube('a',[[0,0,0],[.006,.02,0],[-.006,.04,0],[.004,.06,0]],[.005,.006,.006,.003],0xe08a90,{seg:5}))};};
FLF.geo=n=>geo()[n];
/* a mesh of it with its ink line, to hang on a bone or lay on the ground */
FLF.mesh=n=>{const g=geo()[n],M=anMats(),K=FLF.ink||(FLF.ink=CRK.inkMat(.0032)),k=geo()[n+'K']||(geo()[n+'K']=CRK.ink(g)),m=new THREE.Mesh(g,M.toon),i=new THREE.Mesh(k,K);i.userData.ink=1;m.add(i);m.userData.noShadow=i.userData.noShadow=1;m.raycast=i.raycast=()=>{};m.userData.ik=i;return m;};
const POOL=[];FLF.bit=(kind,p,up,size=1)=>{let b=POOL.find(b=>!b.on&&b.kind===kind);if(!b){if(POOL.length>70)return null;b={kind,m:FLF.mesh(kind)};POOL.push(b);}b.on=1;b.t=0;b.s=size;b.k=0;b.left=1;b.m.position.copy(p);b.m.quaternion.setFromUnitVectors(UP,_a.copy(up).normalize());b.m.rotateY(Math.random()*6.28);b.m.scale.setScalar(.001);b.m.visible=true;scene.add(b.m);return b;};
/* left 1 .. 0: how much is there still; off: it goes away */
FLF.gone=b=>{if(b)b.off=1;};
/* crumbs */
const CN=48,CR=[];let cm=null,ci=0,live=0;const _m=new THREE.Matrix4(),_s=V(),_col=new THREE.Color();
FLF.crumb=(p,up,c,n=3,o={})=>{if(!cm){cm=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.020),anMats().puff.clone(),CN);cm.material.color.set(0xffffff);cm.frustumCulled=false;cm.raycast=()=>{};cm.userData.noShadow=1;cm.count=CN;for(let i=0;i<CN;i++){CR.push({t:9,p:V(),v:V(),u:V()});cm.setMatrixAt(i,_m.makeScale(0,0,0));cm.setColorAt(i,_col.set(0xffffff));}}if(cm.parent!==scene)scene.add(cm);
 for(let i=0;i<n;i++){const q=CR[ci=(ci+1)%CN];q.t=0;q.T=o.T||.55+.3*Math.random();q.s=(o.s||1)*(.7+.7*Math.random());q.p.copy(p);q.u.copy(up).normalize();q.v.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(o.out||.5);q.v.addScaledVector(q.u,(o.up||.35)-q.v.dot(q.u));cm.setColorAt(ci,_col.set(c));}cm.instanceColor.needsUpdate=true;live=1;};
FLF.bits=dt=>{for(const b of POOL){if(!b.on)continue;b.t+=dt;if(b.off){b.k-=dt*4;if(b.k<=0||b.t>400){b.on=0;b.off=0;b.m.visible=false;b.m.removeFromParent();continue;}}else b.k=Math.min(1,b.k+dt*3);const e=b.k*b.s*(.75+.25*b.left);b.m.scale.set(e,Math.max(.001,b.k*b.s*b.left),e);if(b.t>90)b.off=1;}
 if(!live)return;live=0;for(let i=0;i<CN;i++){const q=CR[i];if(q.t>=9)continue;q.t+=dt;if(q.t>q.T){q.t=9;cm.setMatrixAt(i,_m.makeScale(0,0,0));live=1;continue;}live=1;q.v.addScaledVector(q.u,-4*dt);q.p.addScaledVector(q.v,dt);const k=q.s*(1-(q.t/q.T)**3);cm.setMatrixAt(i,_m.compose(q.p,_q1.setFromAxisAngle(q.u,q.t*9+i),_s.set(k,k*.6,k)));}cm.instanceMatrix.needsUpdate=true;};
/* ---- water within reach: the shore (or a trough, a fountain...) ---- → {x,z,h} where to stand, or null; looked for bit by bit, kept for a while */
FLF.shore=(A,reach)=>{const S=A.lf,t=now();if(S.sh&&t-S.sh.t<60)return S.sh.p;if(S.flat){S.sh={t,p:null};return null;}if(FLF.bud<=0)return null;FLF.bud--;let b=null,bd=1e9;for(let i=0;i<14;i++){const a=i/14*2*PI+S.sd*6;/* out from here until it's wet */for(let l=.6;l<S.rm*2;l+=.7){const x=A.x+sin(a)*l,z=A.z+cos(a)*l,w=waterDist(_c.copy(FLF.at(A,x,z,0,_b)).normalize());if(w>l+4)break;if(w<=0){let q=l-.7,e=l;for(let k=0;k<5;k++){const m=(q+e)/2;waterDist(_c.copy(FLF.at(A,A.x+sin(a)*m,A.z+cos(a)*m,0,_b)).normalize())>reach?q=m:e=m;}if(q<bd&&Math.hypot(A.x+sin(a)*q,A.z+cos(a)*q)<S.rm){bd=q;b={x:A.x+sin(a)*q,z:A.z+cos(a)*q,h:a};}break;}}}S.sh={t,p:b};return b;};
}
