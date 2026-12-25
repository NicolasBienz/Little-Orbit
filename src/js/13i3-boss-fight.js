/* ---------- the Red Monster's fight, second round (13i3) ----------
   The user's rules (24 December 2026): every beat another hand, always on the same two places, left, right, left, right; nobody falls through a hand; a super jump instead of low gravity;
   no marks on the floor; 20 damage a blow; he gets angrier with every eye. Hands themselves, their places and attacks: 13i2. Who draws the super jump, the anger and the grab: 13i4, 13i5.
   - BEAT: BH_SPOT the two places (floor coordinates, mirrored; seen from the front door one is left and one right of him). bhPlan gives every slap to come a hand (bhPick), slap i goes to side i odd/even.
     bhBeatPose: it flies to its place in the queue above the spot, moves up one each time a hand of its side has struck, strikes, slides off to the front. All of it from the time left (BEAT.t), nothing added up.
     BHST.wear [left,right] = how worn the two places are: cracks, then a crater (bhWearDraw, a bowl seen by looking down into it in 13i2's shader) with rubble round it (bhRubble).
   - SOLID HANDS: bhSolid(pose) = the hand as a closed shape: a map of its top with the gaps between the fingers filled, and how far outside it a place is. bhTopAt(h,W,y,margin) its top over or under a place.
     bhCatch (each frame, once everything has moved) follows you from last frame's place to this one's, and each hand too: crossing a top on the way down, or falling with your feet inside a hand,
     puts you on top (a quick scramble); coming up from below you pass. Walking against a hand up to BH_STEP high you climb on it.
   - SUPER JUMP: bossSJ() = the take-off speed (0: the normal jump), sets fp.sj {t}; ends when you land. BOSS.noSJ = seconds without it (the grab sets 10): a spring with the seconds by the health bar.
   - ANGER: BOSS.anger 0..1 = shut eyes / 7, eased; bhTempo() = how much shorter everything gets, bhPause() the pause between his attacks.
   Tests: tools/items/war/boss.js. ---------- */
var BH_SPOT={x:12.5,z:18},BH_SLOT=[4.4,2.5],BH_STEP=1.15,BOSS_SJ=9.2;
const _bjA=new THREE.Vector3(),_bjB=new THREE.Vector3(),_bjC=new THREE.Vector3(),_bjU=new THREE.Vector3(),_bjQ=new THREE.Quaternion(),_bjR=new THREE.Quaternion(),_bjP=new THREE.Vector3();

/* ================= the beat ================= */
/* where the q'th in the line waits (0: next), on side s */
function bhSlot(s,q,o){o.x=s*(BH_SPOT.x+.5+1.5*q);o.z=BH_SPOT.z-.2-1.6*q;o.y=BH_SLOT[0]+BH_SLOT[1]*q;return o;}
/* is a hand of half width r at (x,z), top at y, in the way of the line or of the blows */
function bhInQueue(x,z,y,r){if(y>16)return false;const s=x<0?-1:1;if(y<6&&Math.hypot(x-s*(BH_SPOT.x+1),z-BH_SPOT.z-1)<r+3.6)return true;const q=Math.max(0,Math.min(3.5,(y-BH_SLOT[0])/BH_SLOT[1]));return Math.hypot(x-s*(BH_SPOT.x+.5+1.5*q),z-BH_SPOT.z+.2+1.6*q)<r+2.9;}
/* thickness of a flat hand of size z, metres */
function bhThick(z){const K=bhShapes();return Math.max(...['open','spread'].map(p=>(K[p].top+K[p].bot)/K[p].half))*bhHalf(z);}
/* which hand: a size that suits the slap (small ones in the quick rolls), not one of the last seven, and one the climb can do without */
function bhPick(k,gone,gap=1){const H=BOSS.hands,L=BHST.last,KZ=gap<.25?[0,1]:k===1?[0,1]:k===2?[1,2]:[2,3],ok=(h,st)=>!h.wl&&!h.a&&!h.ret&&!L.includes(h.i)&&h.z<4&&(st<2?bhSafe(h,gone):!BHST.guard[h.i]);
  for(const st of[0,1,2]){const C=H.filter(h=>st>0||KZ.includes(h.z));while(C.length){const h=C.splice(Math.floor(Math.random()*C.length),1)[0];if(ok(h,st)){if(st>1)BHST.loose=(BHST.loose||0)+1;return h;}}}return null;}
function bhBeatJob(h,i,Tb,s){const side=i%2?1:-1,gap=beatT(i+2)-Tb,prev=[];for(let j=i-2;j>=0&&j>=i-12;j-=2)prev.push(beatT(j));
  return{k:'beat',i,Tb,s,side,prev,lead:Math.min(2.15,Tb-BEAT.t),x:side*BH_SPOT.x,z:BH_SPOT.z,ty:0,dr:Math.min(.12+.012*h.z,gap*.6),yaw:-Math.PI/2-side*.25+(Math.random()-.5)*.5,hold:Math.min(.05+.02*s,gap*.18),ex:Math.min(.30,Math.max(.15,gap*.75))};}
function bhPlan(me){const S=BHST,t=BEAT.t;if(S.plan<BEAT.i||S.plan>BEAT.i+60)S.plan=BEAT.i;let gone=null;
  while(beatT(S.plan)-t<2.25){const i=S.plan++,k=beatK(i),Tb=beatT(i);if(Tb>1e8)break;gone=gone||bhGone();const h=bhPick(k,gone,beatT(i+2)-Tb);if(!h){S.none=(S.none||0)+1;continue;}S.last.push(h.i);if(S.last.length>7)S.last.shift();gone[h.i]=1;bhStart(h,bhBeatJob(h,i,Tb,k));}}
const _bso={};
function bhBeatPose(h,a,K,o){const sm=bossSm,bt=BEAT.t,N=a.Tb-bt,s0=a.s0,pose=h.own==='point'?'open':h.own,Kp=K[pose],Sc=h.S*K[h.own].half/Kp.half,under=Kp.bot*Sc,hf=bhHalf(h.z);
  let q=0;for(const T of a.prev)q+=1-sm(T+.01,T+.20,bt);q=Math.min(q,4.4);
  const fl=Math.min(1.05,a.L*.62),ta=a.L-N,e=sm(0,fl,ta),P=bhSlot(a.side,q,_bso),nod=beatPulse()*.3*(N>a.dr+.1?1:0),rear=sm(a.dr+.20,a.dr,N);let x,z,y,ti,ro,b,w=.12*rear,yaw,sq=1;
  /* in the line: it hangs there a little head up, nods with the beat, rears up when it's next */
  const lx=P.x+.12*Math.sin(bt*3+h.ph),lz=P.z+.12*Math.cos(bt*2.6+h.ph),ly=under+P.y-nod+rear*(.7+.25*h.z)*Math.min(1,a.dr/.12);
  if(N>a.dr){const S0=s0.top-K[h.own].top*h.S;bhVia(s0.x,s0.z,lx,lz,e,o);x=o.x;z=o.z;y=S0+(ly-S0)*e+Math.sin(Math.PI*e)*(.6+.05*Math.hypot(lx-s0.x,lz-s0.z));yaw=bhLerpA(s0.yaw,a.yaw,e);ti=pM2(s0.ti,.24+.34*rear,e)-.25*Math.sin(Math.PI*e);ro=s0.ro*(1-e);b=-.6*Math.sin(Math.PI*e)+.12*e-.35*rear;x+=.05*Math.sin(bt*47+h.i)*rear;}
  else if(N>0&&!a.now){const f=1-N/a.dr;y=under+(ly-under)*(1-f*f);x=lx+(a.x-lx)*f;z=lz+(a.z-lz)*f;yaw=a.yaw;ti=.58*(1-f*f*f);ro=0;b=.5*Math.sin(f*Math.PI*.96)*Math.min(1,N/.03);sq=1+.13*f;}
  else{const t=a.now?0:Math.max(0,-N),r=Math.max(0,t-a.hold),f=Math.min(1,r/a.ex),g=1-(1-f)*(1-f),D=hf*1.3+2.2;/* off to the front and outwards, under the next one, which is already coming */
    sq=1-.34*Math.exp(-t*13)*Math.cos(t*24);x=a.x+a.side*.55*D*g;z=a.z+.84*D*g;y=under*sq+.25*Math.sin(Math.PI*f)+1.3*f*f;yaw=a.yaw;ti=-.22*Math.sin(Math.PI*f);ro=-a.side*.25*g*(h.mir?1:1);b=.16*Math.sin(Math.min(1,t/.09)*Math.PI)-.3*f;if(f>=1&&!a.now)h.end=1;}
  /* the fingers never go into the floor */const cl=Math.max(0,y-under),td=Math.max(0,Math.abs(ti))*Kp.half*Sc;if(td>cl+.02)ti*=(cl+.02)/td;const dn=(1.65*Math.max(0,-b))*Sc*Kp.half*Kp.half*4;if(dn>cl&&b<0)b*=cl/dn;
  a.now=0;o.x=x;o.z=z;o.mid=y;o.yaw=yaw;o.ti=ti;o.ro=ro;o.b=b;o.w=w;o.sq=sq;o.pose=ta>.12*fl?pose:h.own;}
/* the two places wear down */
function bhWear(side,s){const W=BHST.wear||(BHST.wear=[0,0]);W[side<0?0:1]+=s/3;}
const bhCrater=w=>bossSm(7,42,w);
function bhWearDraw(put){const W=BHST.wear;if(!W)return;for(const k of[0,1]){const w=W[k];if(w<.3)continue;const s=k?1:-1,c=bhCrater(w),r=2.0+3.6*(1-Math.exp(-w/16));put(s*BH_SPOT.x,BH_SPOT.z,r*1.25,r*1.25,1.1+k*2,3,Math.min(1,w/3),0,.045);if(w>4)put(s*BH_SPOT.x,BH_SPOT.z,r*.85,r*.85,3.7+k,3,Math.min(1,(w-4)/6),0,.05);if(c>.02){const q=2.1+2.0*c;put(s*BH_SPOT.x,BH_SPOT.z,q,q,k*1.7,4,Math.min(1,c*5),.25+1.0*c,.06);}}bhRubble();}
function bhRubbleMake(){const n=30,sg=new THREE.DodecahedronGeometry(1,0),sm=new THREE.MeshToonMaterial({color:0x8d8292,gradientMap:toonGrad}),sk=new THREE.MeshBasicMaterial({color:0x140c12,side:THREE.BackSide});sk.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed*=1.16;');};sk.customProgramCacheKey=()=>'bhrub';
  const L=[];for(const s of[-1,1])for(let i=0;i<n;i++){const a=(i+Math.random()*.7)/n*6.283,r=Math.random();L.push({s,a,r:.88+.28*Math.random(),z:.13+.34*r*r,e:[Math.random()*6,Math.random()*6,Math.random()*6],at:Math.random()});}
  const m=[sm,sk].map((M,i)=>{const o=new THREE.InstancedMesh(sg,M,L.length);o.frustumCulled=false;o.userData.noShadow=1;if(i)o.userData.ink=1;o.raycast=()=>{};BOSS.g.add(o);return o;});BHST.rub={L,m,w:-1};bhRubble();}
function bhRubble(){const Q=BHST.rub,W=BHST.wear;if(!Q)return;const k=Math.floor(W[0]*2)*1000+Math.floor(W[1]*2);if(k===Q.w)return;Q.w=k;Q.L.forEach((p,i)=>{const c=bhCrater(W[p.s<0?0:1]),g=bossSm(p.at*.75,p.at*.75+.25,c),q=(2.1+2.0*c)*p.r,s=Math.max(.0001,p.z*g);bhP(p.s*BH_SPOT.x+Math.cos(p.a)*q,s*.35,BH_SPOT.z+Math.sin(p.a)*q,_bjA);_bhM.compose(_bjA,_bjQ.setFromEuler(_bhE.set(...p.e)),_bhS.set(s*1.2,s*.8,s));for(const m of Q.m)m.setMatrixAt(i,_bhM);});for(const m of Q.m){m.instanceMatrix.needsUpdate=true;m.visible=W[0]+W[1]>7;}}

/* ================= solid hands ================= */
/* a hand as a closed solid: N×N cells over its own x/z (model units), t the top's height, o how far outside the closed outline (0 inside) */
function bhSolid(K){const F=K.hf,N=72,pad=K.half*.55,x0=F.x0-pad,z0=F.z0-pad,w=Math.max(F.N*F.dx,F.N*F.dz)+2*pad,d=w/N,n=N*N,t=new Float32Array(n),oc=new Uint8Array(n),rc=K.half*.30,lo=K.top-K.half*.42,hi=K.top+K.half*.06;
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const c=bossHFAt(F,x0+(i+.5)*d,z0+(j+.5)*d);if(c!=null&&F.top[c]>K.top-K.half*.75){const k=i*N+j;oc[k]=1;t[k]=Math.max(lo,Math.min(hi,F.top[c]));}}
  /* distance to the nearest cell where f says yes */
  const dist=f=>{const D=new Float32Array(n);for(let k=0;k<n;k++)D[k]=f(k)?0:1e3;const st=(i,j,q,v)=>{if(q>=0&&i>=0&&j>=0&&i<N&&j<N&&D[i*N+j]+v<D[q])D[q]=D[i*N+j]+v;},a=d,b=d*1.414;for(let i=0;i<N;i++)for(let j=0;j<N;j++){const q=i*N+j;st(i-1,j,q,a);st(i,j-1,q,a);st(i-1,j-1,q,b);st(i-1,j+1,q,b);}for(let i=N-1;i>=0;i--)for(let j=N-1;j>=0;j--){const q=i*N+j;st(i+1,j,q,a);st(i,j+1,q,a);st(i+1,j+1,q,b);st(i+1,j-1,q,b);}return D;};
  const A=dist(k=>oc[k]),B=dist(k=>A[k]>rc),o=dist(k=>oc[k]||A[k]<=rc&&B[k]>rc);
  /* the gaps and the rim take the height of what's round them, and it's all smoothed */
  let have=oc.slice();for(let r=0;r<N;r++){let ch=0;const h2=have.slice();for(let i=1;i<N-1;i++)for(let j=1;j<N-1;j++){const k=i*N+j;if(have[k])continue;let s=0,c=0;for(const q of[k-1,k+1,k-N,k+N])if(have[q]){s+=t[q];c++;}if(c){t[k]=s/c;h2[k]=1;ch=1;}}have=h2;if(!ch)break;}
  for(let r=0;r<3;r++){const u=t.slice();for(let i=1;i<N-1;i++)for(let j=1;j<N-1;j++){const k=i*N+j;t[k]=(u[k]*2+u[k-1]+u[k+1]+u[k-N]+u[k+N])/6;}}
  return{N,x0,z0,d,t,o};}
/* the top of hand h over (or under) the place W of his frame, as a height over the floor when W is y up; -1e9 further than mg metres beside it. P, Q: where the hand is, if not now */
function bhTopAt(h,W,y,mg=.3,P=h.P,Q=h.Q){if(h.k<.5||h.wl)return -1e9;const r=BH_SIZE[h.z]*.68+mg;if(Math.abs(W.x-P.x)>r||Math.abs(W.z-P.z)>r||Math.abs(W.y-P.y)>r+5)return -1e9;
  const K=bhShapes()[h.pose],S=K.sol||(K.sol=bhSolid(K)),up=_bjU.set(W.x,W.y+R,W.z).normalize(),iq=_bjQ.copy(Q).invert(),v=_bjC,sc=h.Sc,sx=sc*(1+(1-h.sq)*.45);
  const ul=v.copy(up).applyQuaternion(iq).y;
  if(ul<.55){/* standing on its edge (the chop): a slab as long as the hand */v.copy(W).sub(P).applyQuaternion(iq);if(Math.abs(v.x)>K.half*sc+mg||Math.abs(v.y)>(K.top+K.bot)*.5*sc+mg)return -1e9;return y+K.ez*sc-_bjA.copy(W).sub(P).dot(up);}
  let s=0;for(let k=0;k<2;k++){v.copy(W).addScaledVector(up,s).sub(P).applyQuaternion(iq);const lx=v.x/sx,lz=(h.mir?-v.z:v.z)/sx,i=Math.floor((lx-S.x0)/S.d),j=Math.floor((lz-S.z0)/S.d);if(i<0||j<0||i>=S.N||j>=S.N)return -1e9;const c=i*S.N+j;if(S.o[c]*sx>mg)return -1e9;const q=Math.max(0,lx-.015);s+=((S.t[c]+h.aH[0]*q*q*4)*h.sq*sc-v.y)/ul;}
  return y+s;}
function bhGround(W,y,tol){let b=-1e9;for(const h of BOSS.hands){const t=bhTopAt(h,W,y);if(t<=y+tol&&t>b)b=t;}return b;}
const bhFeet=out=>bossToLocal(_bjA.copy(fp.p).multiplyScalar(R+fp.y),out);
function bossHandUnder(){const B=BOSS;if(!fp||fp.vy>.05||fp.board||fp.swim)return null;const W=bhFeet(_bjB),tl=fp.jy?.12:.36;let b=null,bd=tl;for(const h of B.hands){const t=bhTopAt(h,W,fp.y),d=Math.abs(fp.y-t);if(d<bd){bd=d;b=h;}}return b;}
/* how far under its top you still count as in the hand: its thickness, between .8 and 2.2 m */
const bhDeep=h=>{const K=bhShapes()[h.pose];return Math.max(.8,Math.min(2.2,(K.top+K.bot)*h.Sc+.15));};
function bhCatch(dt){const S=BHST,B=BOSS;if(!fp||fp.y==null||fp.inRocket||fp.swim||fp.board||fp.dive||fp.sit||fp.hs||B.koT||(fp.film||B.held)){S.pw=null;S.cl=null;return;}
  const W=bhFeet(new THREE.Vector3()),W0=S.pw&&S.pw.distanceTo(W)<7?S.pw:W,air=!!fp.jy,vy=fp.vy||0;let best=null,bg=1e9;
  for(const h of B.hands){const mv=W0.distanceTo(W)+h.Pp.distanceTo(h.P),r=BH_SIZE[h.z]*.7+mv+2.4;if(Math.abs(W.x-h.P.x)>r||Math.abs(W.z-h.P.z)>r||Math.abs(W.y-h.P.y)>r)continue;
    const n=Math.max(1,Math.min(10,Math.ceil(mv/.22))),dp=bhDeep(h),coming=h.a&&h.a.set&&h.a.Tb>BEAT.t&&h.a.Tb-BEAT.t<h.a.dr+.04&&S.cl!==h;let g0=null,hit=false,g1=0;
    for(let k=0;k<=n&&!hit;k++){const f=k/n,w=_bjB.copy(W0).lerp(W,f),y=w.y,t=bhTopAt(h,w,0,.34,_bjP.copy(h.Pp).lerp(h.P,f),_bjR.copy(h.Qp).slerp(h.Q,f));if(t<-1e8){g0=null;continue;}/* g: how far your feet are under its top */const g=t;
      if(g0!=null&&g0<=.03&&g>0&&(vy<=.6||vy<2&&h.top>h.pt))hit=true;/* through the top, downwards */
      else if(g>0&&g<=dp&&vy<=.05&&(air||S.cl===h)&&!(coming&&g0!=null&&g0>0||coming&&k===0))hit=true;/* falling, with your feet in it */
      else if(!air&&g>.36&&g<=BH_STEP&&!h.a&&!h.ret&&B.standOn!==h&&k===n)hit=true;/* against its edge */
      g0=g;g1=g;}
    if(hit&&g1<bg){bg=g1;best=h;}}
  if(!best){S.cl=null;return;}
  /* onto it: in over the edge if you only touched it, and up */const h=best;let w=bhFeet(new THREE.Vector3()),t=bhTopAt(h,w,fp.y,.30);
  for(let k=0;k<12&&t<-1e8;k++){const v=_bjB.copy(h.P).sub(w);v.y=0;v.setLength(.14);bhNudge(v);w=bhFeet(w);t=bhTopAt(h,w,fp.y,.30);}
  if(t<-1e8){S.cl=null;return;}const d=t-fp.y;
  if(d>0){const up=Math.min(d,Math.max(11*dt,d*.45));if(up>.1)fp.ez=Math.max(-.45,(fp.ez||0)-up*.6);fp.y+=d<.06?d:up;fp.h=fp.y;fp.vy=0;fp.dj=0;fp.wr=null;S.cl=d-up>.02?h:null;if(!S.cl){fp.y=t;fp.gnd=t;fp.jy=0;}}
  else S.cl=null;if(B.fling&&B.fling.t>.15)B.fling=null;}
/* move him over the floor by v (his frame) */
function bhNudge(v){const w=_bhB.copy(BOSS.X).multiplyScalar(v.x).addScaledVector(BOSS.C,v.y).addScaledVector(BOSS.F,v.z);w.addScaledVector(fp.p,-w.dot(fp.p));if(w.lengthSq()>1e-10)fpNudge(w);}
/* it carries you: along, round, up and down */
function bhCarry(h){if(!fp||BOSS.fling)return;const W=bhFeet(new THREE.Vector3()),n=W.clone().sub(h.Pp).applyQuaternion(_bjR.copy(h.Qp).invert()).applyQuaternion(h.Q).add(h.P),d=n.sub(W);if(d.length()<3)bhNudge(d);
  const W2=bhFeet(W),t=bhTopAt(h,W2,fp.y,.34);if(t>-1e8&&fp.vy<=.01&&Math.abs(t-fp.y)<.95){fp.y=t;fp.gnd=t;fp.h=t;fp.jy=0;}}
/* remember where everything was */
function bhCaught(){const S=BHST;S.pw=fp&&fp.y!=null&&!fp.inRocket?bhFeet(S.pw||new THREE.Vector3()):null;for(const h of BOSS.hands)h.pt=h.top;}

/* ================= the super jump, and how angry he is ================= */
const bossOn=()=>{const B=BOSS;return B.live&&B.g&&!B.gone&&!B.dead&&!B.koT&&B.mode==='fight'&&bossInRoom();};
function bossSJ(){if(!fp||fp.swim||!bossOn()||BOSS.noSJ>0)return 0;fp.sj={t:0};return BOSS_SJ;}
const bhTempo=()=>1-.42*(BOSS.anger||0);
/* meant to be really hard with today's things (the user's rule: better weapons, potions, stats and armour will come) */
function bhPause(m){const A=BOSS.anger||0;return m.y>1.5?4.4-2.6*A+Math.random()*1.4:1.9-1.45*A+Math.random()*(.8-.5*A);}
function bossFeel(dt){const B=BOSS,on=bossOn();if(B.live&&B.eyes&&B.eyes.length){const w=Math.min(1,B.eyes.filter(e=>e.shut).length/(B.eyes.length-1));B.anger=(B.anger||0)+Math.sign(w-(B.anger||0))*Math.min(Math.abs(w-(B.anger||0)),dt*.12);}else B.anger=0;
  BHST.low+=((on?1:0)-BHST.low)*Math.min(1,dt*3);if(BHST.low<.002&&!on)BHST.low=0;
  if(B.noSJ>0)B.noSJ=on?Math.max(0,B.noSJ-dt):0;bossSpring();
  if(fp&&fp.sj){fp.sj.t+=dt;if(!on&&fp.sj.t>3||fp.sj.t>.12&&!fp.jy||fp.swim)fp.sj=null;}}
/* the spring he has lost, with the seconds until it's back */
function bossSpring(){let el=BOSS.spr;const s=Math.ceil(BOSS.noSJ||0);if(!el){if(!s)return;el=BOSS.spr=document.createElement('div');el.id='bossSpr';el.innerHTML='<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M9 43h22M11 38l18-5-18-6 18-5-18-6 18-5" fill="none" stroke="#14112b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 43h22M11 38l18-5-18-6 18-5-18-6 18-5" fill="none" stroke="#c9d4e6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 8l28 32" stroke="#14112b" stroke-width="9" stroke-linecap="round"/><path d="M6 8l28 32" stroke="#ff4b3a" stroke-width="4.5" stroke-linecap="round"/></svg><b></b>';document.body.appendChild(el);}
  if(el.s!==s){el.s=s;el.hidden=!s;el.lastChild.textContent=s||'';el.setAttribute('aria-label',`No super jump for ${s} seconds`);}}
