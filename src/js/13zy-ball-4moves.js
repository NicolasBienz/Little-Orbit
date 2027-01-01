/* ---------- basketball: moves with the ball, dunks, reaching and blocking ----------
   BPL.move(W,A,k): cross · back · legs · spin · hesi · stepb. Each is a row in BALP.ACT; the ball goes one round of the dribble on a path of its own (K.path(u,y) → [x, z, which hand has it, where that hand is]) and comes up in the other hand.
     What it's good for: a burst of speed (A.burst), a wider green piece for a shot right after it (A.bonT), and who guards him may be sent the wrong way (W.juke).
   BPL.dunk(W,A,H,d,v,to): sprinting at the basket he goes up for a dunk instead of a layup. Which one (DK): by where he comes from, how fast, and the move just before (spin → 360, legs → between the legs in the air). Key held: he hangs on the ring until it's let go.
     a = {tk when he jumps, ta how long till it's slammed, …}; the body's path is worked out from where the ring is, so the ball is really over it at a.tk+a.ta.
   BPL.steal(W,A), blocks: a hand that touches the ball. BPL.extra = what these do every frame (called by W.step after the body is posed). */
{const PI=Math.PI,{ss,cl,mx,nrm,ACT,nz,onBall,toS}=BALP,hyp=Math.hypot,V=()=>new THREE.Vector3(),_a=V(),_b=V(),_c=V(),rnd=Math.random,O=()=>HANDS.open;
const sd=A=>A.hand?1:-1,say=(W,n,A,g,r)=>BAL.say(W.S,n,{x:A.x,y:1,z:A.z},g,r);
/* one round of the dribble from one hand to the other. a.p(u 0..1 from hand to hand) = [x,z] in the old hand's own sides */
const round=(A,a,K,y0,T,p,dh)=>{const s=a.s,t=a.t;K.T=T;K.dh=dh;if(!a.on){a.on=1;A.skip=1;A.db=Math.min(A.db<.30?A.db:.22,.22);A.dhh=mx(A.dhh||dh,dh,.5);}
 if(a.sw)return;K.path=(u,y)=>{const q=ss(.24,1,u),e=cl((u-.30)/.70,0,1),[x,z]=p(u<.30?0:e);const to=u>.62?1:0;if(to){const E=p(1);return[s*x,z,a.h?0:1,s*E[0],E[1]];}const X=p(0);return[s*x,z,a.h,s*(u<.30?x:X[0]),u<.30?z:X[1]];};
 if(A.db>.93||a.t>T*.98){a.sw=1;A.hand=a.h?0:1;const E=p(1);A.da=[s*E[0],0,E[1]];K.path=null;A.db=.02;if(A.ev)A.ev('touch',A);}};
const low=(K,d,l)=>{K.drop+=d;K.lean+=l;};
ACT.cross={T:.44,f(A,a,u,dt,K){const k=Math.sin(PI*cl(u*1.05,0,1)),s=a.s;round(A,a,K,0,.36,e=>[mx(.36,-.36,e),.34+.06*Math.sin(PI*e)],.42);low(K,.085*k,.16*k);K.roll+=-s*.16*Math.sin(PI*2*cl(u,0,1))*-1;K.ub[1]+=-s*.34*ss(.2,.7,u)*(1-ss(.8,1,u));K.w=.17;K.hd=null;}};
ACT.legs={T:.50,f(A,a,u,dt,K){const k=Math.sin(PI*cl(u*1.04,0,1)),s=a.s;round(A,a,K,0,.42,e=>[mx(.33,-.33,e),mx(.20,-.02,Math.sin(PI*e))],.40);low(K,.11*k,.20*k);K.w=mx(.11,.15,k);/* the foot on the ball's side back, the other one forward: it goes through underneath */K.stag=s>0?[.24*k,-.26*k]:[-.26*k,.24*k];K.ub[1]+=-s*.22*k;}};
ACT.back={T:.50,f(A,a,u,dt,K){const k=Math.sin(PI*cl(u*1.04,0,1)),s=a.s;round(A,a,K,0,.42,e=>[mx(.38,-.38,e)*(1),mx(.10,-.34,Math.sin(PI*Math.min(1,e*1.02)))],.46);low(K,.06*k,.05*k);K.ub[1]+=s*.42*ss(0,.35,u)*(1-ss(.45,.8,u))-s*.20*ss(.55,.85,u)*(1-ss(.85,1,u));K.ub[0]-=.06*k;K.w=.14;}};
/* he turns his back to them and comes round on the other side; the ball stays close on his hand, then changes over */
ACT.spin={T:.56,hard:1,f(A,a,u,dt,K){const s=a.s,e=ss(.04,.96,u);A.ry=s*2*PI*e;const k=Math.sin(PI*u);low(K,.07*k,.06);K.w=.13;K.feetTurn=1;const sw=u>.62;if(sw&&!a.sw){a.sw=1;A.hand=a.h?0:1;say(A.W,'ballHand',A,.8);}const S=sd(A),m=ss(.50,.74,u);K.ball=[s*mx(.27,-.27,m),.60-.05*k,mx(.20,.30,Math.sin(PI*m))];K.n=[-S*.75,.35,.35];K.d=[S*.1,-.3,1];K.rate=34;K.h[1-A.hand]={p:[-S*.34,.72,.16],n:[0,-.2,1],d:[-S*.8,.5,.4],v:O()};K.hd=[cl(s*(u<.55?.7:-.3),-1,1),.0];},end(A){A.ry=0;A.db=.10;}};
ACT.hesi={T:.42,f(A,a,u,dt,K){const k=Math.sin(PI*cl(u*1.1,0,1));K.drop=mx(K.drop,.0,k);K.lean=mx(K.lean,-.04,k);K.dh=.72;K.T=.52;K.ub[0]-=.06*k;K.h[1-A.hand]={p:[-sd(A)*.34,.80+.08*k,.22],n:[0,-.2,1],d:[-sd(A)*.5,1,.3],v:O()};}};
ACT.stepb={T:.40,f(A,a,u,dt,K){const k=Math.sin(PI*u);K.drop+=.07*ss(.35,.7,u);K.lean+=.14*ss(.0,.3,u)*(1-ss(.5,1,u))-.05*k;K.dh=.50;K.T=.38;K.w=.15;K.stag=[-.04,.06];K.lift=.6;}};
/* who guards him goes with the first step: the nearer and the faster, the easier fooled */
const juke=(W,A,s,p)=>{for(const o of W.A){if(o===A||o.team===A.team||o.net||o.me||o.act&&o.act.k!=='steal')continue;const d=hyp(o.x-A.x,o.z-A.z);if(d>1.75)continue;if(rnd()<p*(o.fool??1)*(1.25-d*.35)){if(rnd()<.16*(o.fool??1)){o.act={k:'stumble',t:0};o.vx*=.3;o.vz*=.3;W.on('ankle',A,o);}else o.slow=W.t+.40;}}};
BPL.juke=juke;
const M={cross:{p:.55,bon:.5},legs:{p:.45,bon:.6},back:{p:.55,bon:.5},spin:{p:.65,bon:.4},hesi:{p:.5,bon:.55},stepb:{p:.6,bon:.95}};
BPL.move=(W,A,k)=>{const q=A.act,D=q&&ACT[q.k];if(!M[k]||!A.has||A.y>.01||A.sta<.04||q&&!(D&&D.soft)&&!(M[q.k]&&q.t>(D.T*.72)))return false;const s=sd(A),a={k,t:0,s,h:A.hand},c=Math.cos(A.yaw),z=Math.sin(A.yaw),v=hyp(A.vx,A.vz);if(A.act)A.ry=0;A.hold=0;A.act=a;A.sta=Math.max(0,A.sta-.045);A.last=k;A.lastT=W.t+1.1;
 if(k==='cross'||k==='back'||k==='legs'){/* off to the other side */const p=k==='cross'?2.1:1.3;A.vx+=-s*c*p;A.vz-=-s*z*p;A.burst=W.t+.75;}
 else if(k==='spin'){A.burst=W.t+.85;say(W,'ballWhoosh',A,.5);}
 else if(k==='hesi'){A.slow=W.t+.20;A.burst=W.t+1.15;}
 else{const H=W.hoopFor(A);let dx=H?A.x-H.x:-z,dz=H?A.z-H.z:-c;const l=hyp(dx,dz)||1;A.vx=dx/l*3.5;A.vz=dz/l*3.5;a.lockV=1;a.face=H?Math.atan2(-dx,-dz):A.yaw;}
 A.bonT=W.t+(ACT[k].T+M[k].bon);if(W.wood_||1)say(W,'ballSqueak',A,.9);juke(W,A,s,M[k].p);W.on('move',A,k);return true;};
/* ================= dunks ================= */
const DK={two:'Slam dunk!',one:'Tomahawk!',mill:'Windmill!',rev:'Reverse!',s360:'360!',legs:'Between the legs!'};BPL.DK=DK;
const G=()=>BAL.G,NECK=1.62;
ACT.dunk={T:9,hard:1,f(A,a,u,dt,K,S){const t=a.t,s=a.s,tk=a.tk,ta=a.ta,k=a.kind;if(!a.in){if(t<tk){const r=Math.sin(PI*cl(t/tk,0,1));K.two=1;K.ball=[s*(.10-.18*r),.56,.25];K.rate=t<.1?24:40;K.drop=.05+.05*ss(tk*.5,tk,t);K.lean=.18;}
  else{const q=cl((t-tk)/ta,0,1),up=ss(0,.42,q),sl=ss(.70,1,q);let p;K.sy=1+.05*up;K.lean=-.10*up*(1-sl)+.10*sl;
   if(k==='two'){p=q<.45?[0,mx(.60,1.50,up),mx(.26,.34,up)]:[0,mx(1.50,1.70,ss(.42,.72,q)),mx(.34,.10,ss(.42,.72,q))];p=[0,mx(p[1],NECK,sl),mx(p[2],.42,sl)];K.two=1;K.sh=0;}
   else if(k==='rev'){A.ry=s*PI*ss(.08,.72,q);p=[0,mx(.60,1.66,up),mx(.26,.30,up)];p=[0,mx(p[1],NECK+.02,sl),mx(p[2],-.34,sl)];K.two=1;K.lean=-.14*sl;}
   else if(k==='mill'){/* all the way round at his side */const w=mx(-.5,-2*PI+1.15,ss(.05,.97,q)),R1=mx(.42,.66,ss(0,.7,q));p=[s*mx(.24,.36,Math.sin(PI*q)),.94+R1*Math.sin(w),.06+R1*Math.cos(w)];p=[mx(p[0],s*.12,sl),mx(p[1],NECK,sl),mx(p[2],.42,sl)];K.two=q<.12?1:0;K.n=null;}
   else if(k==='legs'){/* up goes the knee, the ball under it into the other hand */const m=ss(.10,.48,q),o=a.h?1:-1;if(q>.34&&!a.ch){a.ch=1;A.hand=a.h?0:1;}p=[o*mx(.28,-.30,m),mx(.60,.40,Math.sin(PI*m)),mx(.26,.16,Math.sin(PI*m))];const n=ss(.46,.84,q);p=[mx(p[0],-o*.16,n),mx(p[1],1.66,n),mx(p[2],.30,n)];p=[p[0],mx(p[1],NECK,sl),mx(p[2],.42,sl)];}
   else{if(k==='s360')A.ry=s*2*PI*ss(.02,.84,q);const n=ss(.10,.60,q);p=[s*mx(.16,.40,n),mx(.62,1.48,n),mx(.26,-.10,n)];p=[mx(p[0],s*.10,sl),mx(p[1],NECK,sl),mx(p[2],.42,sl)];K.two=q<.14?1:0;}
   K.ball=p;K.rate=60;if(!K.two){const S1=sd(A),c=nz([p[0]-S1*.20,p[1]-.78,p[2]-.0]);K.n=sl>.3?[-S1*.05,-.55,.8]:c;K.d=sl>.3?[0,.6,1]:nz([S1*.1,1-.6*Math.abs(c[1]),.9]);K.h[1-A.hand]={p:[-S1*.40,mx(.72,1.02,up),.20],n:[0,-.6,.6],d:[-S1*.8,.3,.5],v:O()};}
   const S1=sd(A);/* legs: one knee up, or both tucked, or wide */K.ft=k==='two'||k==='rev'?[[-.13,.10*up-.02,-.16*up,.8],[.13,.13*up,-.10*up,.75]]:k==='legs'&&q<.55?(a.h?[[-.11,.0,-.18,.8],[.16,.34*ss(0,.2,q),.36,.1]]:[[-.16,.34*ss(0,.2,q),.36,.1],[.11,0,-.18,.8]]):S1>0?[[-.13,.20*up,.16*up,.2],[.13,-.02,-.24*up,.95]]:[[-.13,-.02,-.24*up,.95],[.13,.20*up,.16*up,.2]];}}
 else if(a.hang){/* both hands (or the one) on the ring, his legs go on swinging */const q=t-a.in,w=Math.exp(-q*.9),sw=Math.sin(q*7.2)*.34*w;A.sw=sw;const S1=sd(A),b=k==='rev'?-1:1;const c=k==='two'||k==='rev'?[0,1]:[A.hand];for(const i of[0,1]){const e=i?1:-1;if(c.includes(i))K.h[i]={p:[e*.13,a.ry-A.y+.02,a.rz*b],n:[0,-.25,b],d:[0,-.35,b],v:HANDS.fist};else K.h[i]={p:[e*.40,.78,.08],n:[0,-1,0],d:[e,.3,.2],v:O()};}K.lean=-sw*.45;K.sy=1.07;K.ft=[[-.13,.02+.05*w,sw*1.0-.02,.5+sw],[.13,.06*w,sw*1.15-.05,.55+sw]];K.hd=[0,.15];K.mouth=2;}
 else{/* down */const q=t-(a.off||a.in),d=ss(0,.3,q);for(const i of[0,1]){const e=i?1:-1;K.h[i]={p:[e*mx(.20,.36,d),mx(1.45,.80,d),mx(.34,.16,d)],n:[0,-1,.2],d:[e*.5,.1,.8],v:O()};}K.drop=.03;K.ft=[[-.13,.02,.03,.35],[.13,.02,-.02,.4]];if(a.kind==='rev'||a.kind==='s360')A.ry=a.kind==='rev'?A.ry:0;}
 K.hd=K.hd||(k==='rev'&&!a.in?[0,-.5]:null);}};
BPL.dunk=(W,A,H,d,v,to)=>{if(A.skill&&A.nodunk||!A.run||to<2.0||d<.75||d>3.7||(A.z-H.z)*H.f<.05||A.sta<.12)return false;const ux=(A.x-H.x)/d,uz=(A.z-H.z)/d,side=Math.abs(ux)>.80;
 /* somebody stands right between him and it: a layup instead, unless he's just been shaken off */for(const o of W.A){if(o.team===A.team||o===A)continue;const p=(o.x-A.x)*-ux+(o.z-A.z)*-uz,q=Math.abs((o.x-A.x)*uz-(o.z-A.z)*ux);if(p>.1&&p<d&&q<.45&&(hyp(o.vx,o.vz)<2||p<1.0)&&!(o.slow>W.t))return false;}
 const lm=A.lastT>W.t?A.last:'';const pro_=A.skill==null||A.skill>=1;let k=lm==='spin'?'s360':lm==='legs'&&d>1.8?'legs':side?'rev':d>2.4&&rnd()<.5?'mill':rnd()<.5?'two':'one';if(!pro_&&(k==='s360'||k==='legs'||k==='mill'))k='one';
 const ta=k==='two'||k==='one'||k==='rev'?.42:.50,off=.43,X=H.x+ux*off,Z=H.z+uz*off,D=Math.max(0,d-off),sp=cl(v,3.6,6),run=Math.max(0,D-sp*ta*.92),tk=cl(run/sp,.16,.55),h=sd(A);
 const a=A.act={k:'dunk',kind:k,t:0,s:h,h:A.hand,H,d,tk,ta,X,Z,face:Math.atan2(-ux,-uz),turn:14,fly:1,x0:A.x,z0:A.z};a.vx=(X-A.x)/(tk+ta);a.vz=(Z-A.z)/(tk+ta);A.hold=0;A.sta=Math.max(0,A.sta-.10);say(W,'ballWhoosh',A,.7);W.on('dunk0',A,a);return true;};
const dunk=(W,A,a,dt)=>{const H=a.H,B=W.B,t=a.t;
 if(!a.in){A.vx=a.vx;A.vz=a.vz;if(!a.j&&t>=a.tk){a.j=1;/* as high as it takes to have the ball over the ring */const up=H.y+.20-NECK,ta=a.ta,q=ta*1.0;a.g=2*up/(q*q)/G();A.vy=2*up/q;A.y=.02;say(W,'ballStep',A,1.2);say(W,'ballWhoosh',A,1);}
  if(!A.has){/* somebody had it off him */a.in=a.off=t;a.fly=0;a.g=1;A.ry=0;return;}
  if(t>=a.tk+a.ta){a.in=t;/* down through it */B.p.set(H.x+(A.x-H.x)*.10,H.y+.09,H.z+(A.z-H.z)*.10);const q=B.p.clone();W.free(_a.set(0,-4.8,0),_b.set(0,0,0));B.p.copy(q);B.by=A;B.shot={A,d:a.d,three:false,H,green:true,e:0,con:0,k:'dunk',kind:a.kind};if(BPL.on)BPL.on.dunkName=DK[a.kind];W.on('shot',A,B.shot);H.bv+=6.5;BAL.say(W.S,'ballDunk',H,1);W.on('dunk',A,a);
   a.kind==='s360'&&(A.ry=0);/* does he hold on? as long as the key is down; the computer: when it likes */a.hang=(A.brain?rnd()<.45:!a.up||A.net)?1:0;a.ry=H.y;a.rz=.43-BAL.RR;a.stop=A.brain?t+.3+rnd()*.5:t+1.6;if(a.hang){a.yh=H.y-1.52;a.hv=A.vy;A.vy=0;a.g=0;a.vx=a.vz=0;A.vx=A.vz=0;}else{a.g=1;A.vy=Math.min(A.vy,0);A.vx*=.25;A.vz*=.25;a.off=t;}}
  return;}
 if(a.hang){const q=t-a.in;A.vx=A.vz=0;A.vy=0;a.g=0;/* lets himself down to the length of his arms, then hangs with the ring */const y=H.y-1.50-.04*ss(0,.25,q)-Math.max(0,H.bend)*.20;A.y=mx(A.y,y,1-Math.exp(-14*dt));H.pull=.16;const kx=(H.x+(A.x-H.x)/(hyp(A.x-H.x,A.z-H.z)||1)*.43),kz=(H.z+(A.z-H.z)/(hyp(A.x-H.x,A.z-H.z)||1)*.43);A.x=mx(A.x,kx,.2);A.z=mx(A.z,kz,.2);if(q>.18&&(a.up||t>a.stop)||H.part&&q>1.6){a.hang=0;a.off=t;a.g=1;H.pull=0;H.bv-=1.5;BAL.say(W.S,'ballRim',H,.6,.8);}return;}
 H.pull=0;if(A.y<=0&&t-(a.off||a.in)>.05){A.act=null;A.yaw=nrm(A.yaw+A.ry);A.ry=0;a.face=null;}};
/* ================= without the ball: reaching for it, swatting a shot ================= */
const hand=(A,i,o)=>{const p=A.hn[i].p;return toS(A,[p.x,p.y,p.z],o);};BPL.handAt=hand;
BPL.steal=(W,A)=>{if(A.act||A.y>0||A.has||A.cd>W.t)return false;const B=W.B,c=Math.cos(A.yaw),s=Math.sin(A.yaw),dx=B.p.x-A.x,dz=B.p.z-A.z,l=dx*c-dz*s;A.act={k:'steal',t:0,hand:l>0?1:0};A.cd=W.t+.55;say(W,'ballWhoosh',A,.45);return true;};
const loose=(W,A,o,x,y,z)=>{const B=W.B;W.free(_a.set(x,y,z),_b.set(rnd()*10-5,0,rnd()*10-5));B.by=o;B.shot=null;B.pass=null;o.noT=W.t+.45;};
const reach=(W,A,a)=>{const B=W.B,o=B.held;if(a.tr||a.t<.10||a.t>.24)return;if(!o){return;}if(o===A||o.team===A.team){a.tr=1;return;}const sh=o.act&&(o.act.k==='shot'||o.act.k==='lay'||o.act.k==='dunk');const d=hyp(B.p.x-A.x,B.p.z-A.z);if(d>.92||B.p.y-A.y>1.25)return;a.tr=1;if(sh&&o.y>.05)return;
 /* the other's body in between? */const ox=o.x-A.x,oz=o.z-A.z,od=hyp(ox,oz)||1,cr=Math.abs(ox*(B.p.z-A.z)-oz*(B.p.x-A.x))/(d||1),beh=(ox*(B.p.x-A.x)+oz*(B.p.z-A.z))/(d||1),hid=cr<.20&&beh>0&&beh<d-.05?1:0;
 let p=.34*(1-.75*hid)*(1.25-.5*d)*(o.prot>.5?.35:1)*(o.held?.55:1)*(A.grab??1)*(o.keep??1);if(o.db>.35&&o.db<.95&&!o.held)p*=1.45;if(o.act&&M[o.act.k])p*=1.15;
 if(rnd()<p){const q=rnd()<.55;loose(W,A,o,(A.x-o.x)*1.6+(rnd()-.5)*1.4,1.1+rnd()*.9,(A.z-o.z)*1.6+(rnd()-.5)*1.4);say(W,'ballHand',A,1.6);if(q){W.take(A,'catch');}W.on('steal',A,o);}else A.slow=W.t+.30;};
const swat=(W,A,a)=>{const B=W.B;if(a.tr||a.t>.5)return;const o=B.held,up=o&&o!==A&&o.team!==A.team&&o.act&&['shot','lay','dunk'].includes(o.act.k)&&(o.y>.03||o.act.k!=='shot'||o.act.t>.25),fl=!o&&B.shot&&B.shot.A.team!==A.team&&B.t<.5&&!B.rim&&!B.brd&&B.v.y>-.8;if(!up&&!fl)return;const i=a.hand??A.hand;let d=9;for(const j of[i,1-i]){hand(A,j,_c);d=Math.min(d,_c.distanceTo(B.p));}if(d>.36)return;a.tr=1;const q=o||B.shot.A;if(rnd()>(up?.62:.85)*(A.swat??1)*(q.act&&q.act.k==='dunk'?.55:1))return;
 const s=Math.sin(A.yaw),c=Math.cos(A.yaw);if(!o)B.held=null;loose(W,A,q,s*(2.2+rnd()*1.6)+(rnd()-.5)*2,.6+rnd()*1.4,c*(2.2+rnd()*1.6)+(rnd()-.5)*2);if(q.act&&q.act.k!=='dunk')q.act.rel=q.act.rel||q.act.t;say(W,'ballCatch',A,1.5);say(W,'ballBoard',A,.4);W.on('block',A,q);};
BPL.extra=(W,A,dt)=>{const a=A.act;if(a.k==='dunk')dunk(W,A,a,dt);else if(a.k==='steal')reach(W,A,a);else if(a.k==='block')swat(W,A,a);};
}
