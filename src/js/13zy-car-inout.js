/* ---------- in and out of the car (his pose: 13zy-car-cabin, whose words are used here; the car: 13zy-car-drive calls carGetIn/carGetOut) ----------
   He walks round to the driver's door, pulls it open, steps in front of the seat, drops in backside first, swings his legs in, slams the door (the car rocks, his hat is squashed against the roof), turns the key: the starter turns it over, it catches and shakes. Out the same way back.
   With a wall beside the driver's door he uses the other one and slides across.
   SC, the scene: one clock t; every track is a row of keys [time, values...] in the car's frame, written for the left door (sx mirrors them for the right one). ev(t,f) = once, at that moment. A click jumps to the end.
   carScene(dt) → the pose for this frame (called from carHands). The camera: from beside the car in third person; through his eyes in first. */
var carGetIn,carGetOut,carScene,carSceneOn=()=>false,carSceneAt=()=>9;
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const _a=V(),_b=V(),_c=V(),_d=V(),_q=new THREE.Quaternion(),_m=new THREE.Matrix4();
let SC=null,BL=null;carSide=()=>SC?SC.sx:1;carSceneOn=()=>!!SC;/* how far the scene is, 0..1 */carSceneAt=()=>SC?SC.k==='in'?Math.max(0,SC.t-SC.walk)/(SC.end-SC.walk):SC.t/SC.end:9;
/* a row of keys at time t, eased from each to the next */
const trk=(K,t,o)=>{let i=0;while(i<K.length-1&&K[i+1][0]<=t)i++;const a=K[i],b=K[Math.min(i+1,K.length-1)],k=b===a?0:ss(a[0],b[0],t);for(let j=1;j<a.length;j++)o[j-1]=a[j]+(b[j]-a[j])*k;return o;};
/* a foot: [t, x,y,z of the ball of the sole, where the toes point (yaw), toes up (pitch), how high it swings on the way here] */
const _k=[];const foot=(K,t,F,sx)=>{trk(K,t,_k);let i=0;while(i<K.length-1&&K[i+1][0]<=t)i++;const n=K[Math.min(i+1,K.length-1)],k=n===K[i]?0:cl((t-K[i][0])/(n[0]-K[i][0]),0,1),y=_k[1]+(n[6]||0)*Math.sin(PI*k),yw=_k[3]*sx,p=_k[4];
 F.b.set(_k[0]*sx,y,_k[2]);F.t.set(Math.sin(yw)*Math.cos(p),Math.sin(p),Math.cos(yw)*Math.cos(p));F.n.set(-Math.sin(yw)*Math.sin(p),Math.cos(p),-Math.cos(yw)*Math.sin(p));F.out=.35;F.bend=.08;};
/* where his feet are when he stands at x,z facing yaw: [right, left], as keys without their time */
const stand=(x,z,yw,g,dx=0)=>[-1,1].map(s=>{const lx=Math.cos(yw),lz=-Math.sin(yw),fx=Math.sin(yw),fz=Math.cos(yw);return[x+lx*s*(.13+dx)+fx*.14,g,z+lz*s*(.13+dx)+fz*.14,yw+s*.18,0];});
/* hands: one thing after the other, L = [[from, how quickly, function(o) → sets o.p,o.u,o.f,o.v or returns 0 = hanging]...] */
const T0={p:V(),u:V(),f:V(),v:null,pole:V()};
const hand=(L,t,H)=>{let w=0;for(const[a,d,f]of L){if(t<=a)break;const k=ss(a,a+d,t),r=f(T0);if(r===0){w*=1-k;continue;}if(w<=0||k>=1){H.p.copy(T0.p);H.u.copy(T0.u);H.f.copy(T0.f);H.v=T0.v;H.pole.copy(T0.pole);w=w<=0?k:1;}else{H.p.lerp(T0.p,k);H.u.lerp(T0.u,k).normalize();H.f.lerp(T0.f,k).normalize();H.v=carMixV(H.v,T0.v,k);H.pole.lerp(T0.pole,k);w+=(1-w)*k;}}H.w=w;};
const HOOK=handGrip(.014),EDGE=handGrip(.018),KEY=HANDS.pinch,NONE=()=>0,/* a hand with nothing to do on the seat: on his knee */LAP=i=>o=>{const h=SC.P.hip;o.p.set(h[0]+(i?.13:-.13),h[1]+.17,h[2]+.24);o.u.set(1,0,0);o.f.set(0,-.35,1);o.v=HANDS.flat;o.pole.set(i?.8:-.8,-.4,-.4);};
/* a point of the door as it stands now (told shut, in the car's frame); sx its side */
const onDoor=(o,x,y,z,sx)=>{const h=CARM.door.hinge,a=SC.door*CARM.door.max,dx=x-h[0],dz=z-h[2];/* left door: turned by -a about up */const c=Math.cos(a),s=Math.sin(a);return o.set((h[0]+dx*c-dz*s)*sx,y,h[2]+dx*s+dz*c);};
const toCar=(o,p)=>{const O=CAR.on.o;return o.copy(p).sub(O.position).applyQuaternion(_q.copy(O.quaternion).invert());},toW=(o,p)=>o.copy(p).applyQuaternion(CAR.on.o.quaternion).add(CAR.on.o.position);
/* the ground beside the car, in its frame */
const gnd=(x,z)=>{toW(_a,_b.set(x,0,z));const l=_a.length();_a.divideScalar(l);let h;try{h=fpGround(_a,l-R,.6);}catch(e){h=0;}return cl(h-(l-R),-.35,.35);};
const free=(x,z)=>{toW(_a,_b.set(x,gnd(x,z)+.05,z));const l=_a.length();try{return fpBlocked(_a.divideScalar(l),l-R)<=.03;}catch(e){return true;}};
/* round the car: from a to b by way of its corners */
const cuts=(a,b)=>{for(let i=1;i<12;i++){const k=i/12,x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k;if(Math.abs(x)<.98&&z>-2.25&&z<2.05)return true;}return false;};
const route=(a,b)=>{if(!cuts(a,b))return[a,b];const C=[[1.25,2.35],[-1.25,2.35],[-1.25,-2.5],[1.25,-2.5]],D=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);let best=null,bl=1e9;for(const dir of[1,-1])for(let i=0;i<4;i++)for(let n=1;n<4;n++){const P=[a];for(let j=0;j<n;j++)P.push(C[(i+dir*j+8)%4]);P.push(b);let l=0,ok=1;for(let j=1;j<P.length&&ok;j++){if(cuts(P[j-1],P[j]))ok=0;l+=D(P[j-1],P[j]);}for(let j=1;j<P.length-1&&ok;j++)if(!free(...P[j]))l+=6;if(ok&&l<bl){bl=l;best=P;}}return best||[a,b];};
const newP=()=>({hip:[0,0,0],yaw:0,lean:0,roll:0,sy:1,ub:[0,0,0],head:[0,0],mouth:null,press:0,free:0,hands:[0,1].map(()=>({p:V(),u:V(),f:V(),v:HANDS.open,pole:V(),w:0})),feet:[0,1].map(()=>({b:V(),n:V(0,1,0),t:V(0,0,1)}))});
const noise=(n,o)=>{if(typeof carNoise==='function')try{carNoise(n,o);}catch(e){console.warn(e);}};
const ev=(t,f)=>{if(SC.t>=t&&!SC.done.has(t)){SC.done.add(t);if(!SC.skip)f();}};
/* the car on its springs while he climbs about in it (DRIVE keeps it still) */
const kick=(y,r)=>{SC.sp.vy+=y;SC.sp.vr+=r;},springs=dt=>{const q=SC.sp,B=SC.base;for(let i=0;i<3;i++){const h=dt/3;q.vy+=(-q.y*170-q.vy*7)*h;q.vr+=(-q.r*150-q.vr*6.5)*h;q.y+=q.vy*h;q.r+=q.vr*h;}q.y=cl(q.y,-.07,.05);q.r=cl(q.r,-.09,.09);CAR.y=B.y+q.y;CAR.ph=B.ph+q.r;for(let i=0;i<4;i++)CAR.sus[i]=B.sus[i]-q.y-CARM.wheel[i][0]*q.r;};
const base=()=>({y:CAR.y,ph:CAR.ph,sus:[...CAR.sus]}),unbase=()=>{const B=SC.base;CAR.y=B.y;CAR.ph=B.ph;for(let i=0;i<4;i++)CAR.sus[i]=B.sus[i];};
/* with a hat on he opens the door wider, or its window's frame would cut through the brim */const DW=()=>['cap','beanie','straw','tophat'].includes(TOON.cfg.hat)?1.2:1;
const doorSet=(k,sx)=>{SC.door=k;try{CAR.on.C.set(sx>0?{doorL:k}:{doorR:k});}catch(e){}};
const begin=(k,o)=>{SC={k,t:0,walk:0,sx:1,door:0,done:new Set(),sp:{y:0,vy:0,r:0,vr:0},base:base(),P:newP(),C:CAR.on.C,...o};CARF.D=null;};
const spare=()=>{if(CARF.sd)return CARF.sd;/* tests: 1 left door, -1 right */const L=free(1.24,-.60)&&free(1.02,-.24),Rr=free(-1.24,-.60)&&free(-1.02,-.24);return L||!Rr?1:-1;};
/* ================= getting in ================= */
carGetIn=key=>{toCar(_c,_d.copy(fp.p).multiplyScalar(R+(fp.y||0)));const S0=[_c.x,_c.z];_c.copy(fp.f).applyQuaternion(_q.copy(CAR.on.o.quaternion).invert());const yaw0=Math.atan2(_c.x,_c.z);begin('in',{yaw0,on:0});SC.sx=spare();SC.y0=CAR.y;const A=[1.24*SC.sx,-.60],W=route(S0,A);let l=0;SC.path=W.map((p,i)=>{if(i)l+=Math.hypot(p[0]-W[i-1][0],p[1]-W[i-1][1]);return[p[0],p[1],l];});SC.len=l;SC.walk=Math.min(2.2,Math.max(.12,l/(l>2.5?4.6:2.6)));SC.slide=SC.sx<0?.55:0;SC.end=SC.walk+2.92+SC.slide;CARF.eng=0;};
/* the way to the door, on his own feet */
const walkTo=(k,dt)=>{const s=k*SC.len,P=SC.path;let i=1;while(i<P.length-1&&P[i][2]<s)i++;const a=P[i-1],b=P[i],l=Math.max(1e-4,b[2]-a[2]),q=cl((s-a[2])/l,0,1);return[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,l>.02?Math.atan2(b[0]-a[0],b[1]-a[1]):null];};
const wrapA=(a,b,k)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return a+d*k;};
const inside=(P,D,k)=>{/* k: how much of the driving pose */if(k<=0)return P;for(let i=0;i<3;i++){P.hip[i]+=(D.hip[i]-P.hip[i])*k;P.ub[i]+=(D.ub[i]-P.ub[i])*k;}for(const n of['yaw','lean','roll','sy'])P[n]+=(D[n]-P[n])*k;for(let i=0;i<2;i++){P.head[i]+=(D.head[i]-P.head[i])*k;const F=P.feet[i],G=D.feet[i];F.b.lerp(G.b,k);F.n.lerp(G.n,k).normalize();F.t.lerp(G.t,k).normalize();F.out+=(G.out-F.out)*k;F.bend+=(G.bend-F.bend)*k;}return P;};
const wheelH=(D,i)=>o=>{const h=D.hands[i];o.p.copy(h.p);o.u.copy(h.u);o.f.copy(h.f);o.v=h.v;o.pole.copy(h.pole);};
const _h=[0,0,0,0,0,0,0];
/* the last frame of a scene, or of a scene that was skipped */
const finish=()=>{const S=SC;doorSet(0,S.sx);unbase();SC=null;if(S.k==='in'){CARF.eng=1;BL={t:0,d:.75,p:camera.position.clone(),q:camera.quaternion.clone(),car:1};toCar(BL.p,camera.position);BL.q.premultiply(_q.copy(CAR.on.o.quaternion).invert());if(typeof carSoundOn==='function')carSoundOn();carStart(CAR.on.key,'l');}
 else{const sx=S.sx,x=1.30*sx,z=-.66,ok=free(x,z),at=toW(V(),_b.set(x,gnd(x,z),z)),f=V(sx,0,.25).applyQuaternion(CAR.on.o.quaternion);const p=camera.position.clone(),q=camera.quaternion.clone();carLeave();if(fp&&!CAR.on){if(ok){const l=at.length();fp.p.copy(at).divideScalar(l);fp.y=l-R;fp.gnd=fp.y;lastP.copy(fp.p);}if(S.fp)f.copy(S.fp);fp.f.copy(f).addScaledVector(fp.p,-f.dot(fp.p)).normalize();fp.camL=null;if(fp.tp)try{camBlendFrom(p,q,.7,null,true);}catch(e){}else fp.pitch=cl(Math.asin(cl(S.fpy||0,-1,1)),-1,1);}}};
const sceneIn=(dt,t)=>{const S=SC,P=S.P,sx=S.sx,T=t-S.walk;P.show=0;
 if(T<0){/* his own walk (or a trot, when it's further) */const k=t/S.walk,w=walkTo(k,dt),v=S.len/S.walk;S.yw=wrapA(S.yw??S.yaw0,w[2]??-1.25*sx,Math.min(1,dt*14));if(k>.75)S.yw=wrapA(S.yw,-1.25*sx,Math.min(1,dt*10));S.at=w;P.walk={x:w[0],z:w[1],yw:S.yw,sp:Math.min(1,v/3),run:v>3.6?1:0};return P;}
 P.walk=null;if(S.g==null)S.g=gnd(1.2*sx,-.45);const g=S.g,A=stand(1.24,-.60,-1.25,g),A2=stand(1.32,-.70,-1.0,g),B=stand(1.05,-.27,1.15,g),D=carWheelMan(dt);
 /* the door */{const k=(T<.24?0:T<.50?1.06*ss(.22,.50,T):T<.62?1.06-.06*ss(.50,.62,T):T<1.62?1:Math.max(0,1-Math.pow(cl((T-1.62)/.20,0,1),1.8)))*DW();if(k!==S.door)doorSet(k,sx);}
 ev(.0001+S.walk+.16,()=>noise('latch'));ev(S.walk+.25,()=>noise('open'));ev(S.walk+1.06,()=>{kick(-.55,.42*sx);noise('sit');});ev(S.walk+1.56,()=>noise('pull'));ev(S.walk+1.82,()=>{kick(.10,-.75*sx);noise('slam');S.sl=T;});
 const e=S.walk+1.92+S.slide,K=t-e;/* the key part, always at the wheel */
 /* his body, in the left door's words */
 trk([[0,1.24,g+.42,-.60,-1.25,0,0,1],[.20,1.22,g+.41,-.58,-1.25,.12,0,.99],[.42,1.31,g+.40,-.70,-1.0,-.16,0,1.02],[.64,1.08,g+.42,-.30,.2,.05,0,1],[.82,1.05,g+.34,-.27,1.10,.28,0,.86],[.95,.78,.60,-.28,1.15,.52,0,.92],[1.07,.47,.41,-.28,1.10,.40,0,.80],[1.20,.44,.455,-.28,.95,.22,0,.92],[1.46,.292,.44,-.27,0,-.02,0,1],[1.60,.33,.44,-.27,.10,.04,.30,1],[1.82,.265,.44,-.27,0,0,-.10,.97],[1.95,.282,.44,-.27,0,-.03,0,1]],T,_h);
 P.hip[0]=_h[0]*sx;P.hip[1]=_h[1];P.hip[2]=_h[2];P.yaw=_h[3]*sx;P.lean=_h[4];P.roll=_h[5]*sx;P.sy=_h[6];
 P.open=S.door;
 P.ub[0]=.25*ss(.72,.86,T)*(1-ss(1.2,1.45,T))+.10*ss(1.4,1.6,T);P.ub[1]=0;P.ub[2]=sx*-.12*ss(1.46,1.60,T)*(1-ss(1.78,1.9,T));
 trk([[0,-.35,.12],[.35,-.25,.05],[.62,.2,.1],[.82,-.45,.25],[1.1,-.2,.25],[1.36,0,.10],[1.55,.75,.15],[1.80,.55,.05],[1.86,0,-.12],[2.1,0,0]],T,_k);P.head[0]=_k[0]*sx;P.head[1]=_k[1];
 const pd=CARM.pedal,g1=[pd.gas[0],pd.gas[1]-.01,pd.gas[2]-.02,-.13,.7],l1=[.365,CARM.floor+.06,pd.clutch[2]-.14,.02,.5];
 const FR=[[0,...A[0]],[.30,...A[0]],[.42,...A2[0],.05],[.60,...B[0],.08],[.84,...B[0]],[1.05,1.12,g+.13,-.36,1.3,.35,.04],[1.12,1.12,g+.13,-.36,1.3,.35],[1.25,.78,.46,0,1.0,.35,.10],[1.34,.42,.46,.20,.4,.5],[1.46,...g1]],FL=[[0,...A[1]],[.34,...A[1]],[.50,...A2[1],.05],[.68,...B[1],.08],[.84,...B[1]],[1.05,1.16,g+.16,-.06,1.1,.4,.04],[1.20,1.16,g+.16,-.06,1.1,.4],[1.35,.82,.48,.05,1.1,.4,.12],[1.45,.48,.46,.22,.5,.45],[1.56,...l1]];
 /* told for the left door; at the right one his left foot does what the right one did */const iR=sx>0?0:1,iL=1-iR;foot(FR,T,P.feet[iR],sx);foot(FL,T,P.feet[iL],sx);
 /* the hands: the left pulls the handle, later pulls the door shut from inside; the right holds on to the wheel meanwhile */
 const out=o=>{onDoor(o.p,CARM.door.handle[0]+.075,CARM.door.handle[1],CARM.door.handle[2]-.03,sx);o.u.set(.1*sx,1,.1);o.f.set(-.22*sx,.1,.97).applyAxisAngle(_d.set(0,1,0),-S.door*CARM.door.max*sx);o.v=HOOK;o.pole.set(.7*sx,-.7,-.3);},inn=o=>{onDoor(o.p,.515,.86,-.24,sx);o.u.set(0,1,.1);o.f.set(.10*sx,.1,1).applyAxisAngle(_d.set(0,1,0),-S.door*CARM.door.max*sx);o.v=EDGE;o.pole.set(.8*sx,-.5,-.4);};
 const pill=o=>{/* the edge of the roof over his head */o.p.set(.55*sx,1.335,-.10);o.u.set(0,0,1);o.f.set(-.5*sx,.8,.0);o.v=EDGE;o.pole.set(.8*sx,-.6,.2);};
 const L=[[.03,.14,out],[.52,.14,NONE],[.80,.12,pill],[1.16,.16,NONE],[1.40,.17,inn]],Rr=[[1.24,.20,wheelH(D,0)]];
 if(sx>0)L.push([1.84,.16,wheelH(D,1)]);else{L.push([1.84,.14,LAP(iL)]);Rr[0][2]=LAP(iR);}
 hand(L,T,P.hands[iL]);hand(Rr,T,P.hands[iR]);
 /* the slam goes through him: the head bobs, the hat is pressed flat */
 if(S.sl!=null){const u=T-S.sl,b=Math.exp(-u*7)*Math.sin(u*24);P.hip[1]+=.035*b;P.sy+=.06*b;P.press=.07*Math.exp(-u*5);P.head[1]-=.2*b;if(u<.22)P.mouth=5;else P.mouth=null;}
 /* across to the wheel */if(S.slide){const u=cl((T-1.94)/S.slide,0,1),k=ss(0,1,u);if(u>0){P.hip[0]=-.227+.509*k;P.hip[1]+=.10*Math.sin(PI*u);P.roll+=.16*Math.sin(PI*u);for(let i=0;i<2;i++){const F=P.feet[i],G=D.feet[i],q=ss(i?.0:.35,i?.65:1,u);F.b.lerp(G.b,q);F.b.y+=.10*Math.sin(PI*q);F.n.lerp(G.n,q).normalize();F.t.lerp(G.t,q).normalize();}ev(S.walk+1.96,()=>noise('slide'));ev(S.walk+2.3,()=>kick(-.2,.3));}}
 if(K>-.12){/* the key */const key=o=>{const w=K>.14&&K<.72?1:0;o.p.set(.115,.845,.36);o.u.set(.55*(1-w)-.2*w,.8,-.1);o.f.set(.15,.05,1);o.v=KEY;o.pole.set(-.6,-.8,-.2);};
  if(S.slide){hand([[0,.15,wheelH(D,1)]],K+.12,P.hands[1]);}hand([[0,.15,key],[.80,.16,wheelH(D,0)]],K+.02+.0,T1);const h=P.hands[0];if(T1.w>0){if(h.w>0&&T1.w<1){h.p.lerp(T1.p,T1.w);h.u.lerp(T1.u,T1.w).normalize();h.f.lerp(T1.f,T1.w).normalize();h.v=carMixV(h.v,T1.v,T1.w);h.w=Math.max(h.w,T1.w);}else{h.p.copy(T1.p);h.u.copy(T1.u);h.f.copy(T1.f);h.v=T1.v;h.w=T1.w;}h.pole.copy(T1.pole);}
  ev(e+.13,()=>noise('key'));ev(e+.16,()=>noise('starter'));ev(e+.70,()=>{CARF.eng=1;noise('catch');kick(.35,.5);S.ct=t;puff();if(typeof carSoundOn==='function')carSoundOn();});
  if(K>.16&&K<.70){/* rr-rr-rr */const u=(K-.16)*2*PI*8.5;S.sp.vr+=Math.sin(u)*dt*9;P.head[1]+=.03*Math.sin(u);P.ub[0]+=.14;P.mouth=4;}else if(S.ct!=null){const u=t-S.ct;S.sp.vr+=Math.sin(u*70)*Math.exp(-u*5)*dt*40;P.mouth=u<.5?1:null;}
  P.lean+=.04*ss(0,.2,K)*(1-ss(.72,.9,K));inside(P,D,ss(.70,.98,K));}
 return P;};
const T1={p:V(),u:V(),f:V(),v:HANDS.open,pole:V(),w:0};
const puff=()=>{for(const p of CARM.pipe){const w=toW(V(),_b.set(...p));for(let i=0;i<2;i++)lwPuff(w,_c.set(0,.4,-1).applyQuaternion(CAR.on.o.quaternion).clone(),_d.set(0,.3,-1).applyQuaternion(CAR.on.o.quaternion).clone(),.13);}};
/* ================= getting out ================= */
carGetOut=key=>{begin('out',{});SC.sx=spare();SC.slide=SC.sx<0?.5:0;SC.end=1.78+SC.slide;};
const sceneOut=(dt,t)=>{const S=SC,P=S.P,sx=S.sx,D=carWheelMan(dt),T=t-S.slide;P.walk=null;P.mouth=null;P.press=0;if(S.g==null)S.g=gnd(1.2*sx,-.45);const g=S.g,B=stand(1.06,-.26,1.15,g),A=stand(1.30,-.66,1.32,g);
 ev(.10,()=>{noise('off');CARF.eng=0;kick(.12,.35);if(typeof carSoundOff==='function')carSoundOff();});ev(.20,()=>noise('ratchet'));ev(S.slide+.26,()=>noise('latch'));ev(S.slide+.34,()=>noise('open'));ev(S.slide+.98,()=>{kick(.5,-.40*sx);noise('up');});ev(S.slide+1.50,()=>{kick(.08,-.7*sx);noise('slam');});
 {const k=(T<.30?0:T<.56?1.05*ss(.28,.56,T):T<.66?1.05-.05*ss(.56,.66,T):T<1.30?1:Math.max(0,1-Math.pow(cl((T-1.30)/.20,0,1),1.7)))*DW();if(k!==S.door)doorSet(k,sx);}
 trk([[0,.282,.44,-.27,0,-.02,0,1],[.28,.292,.44,-.27,.05,.02,.06,1],[.46,.40,.44,-.27,.35,.03,.22,1],[.78,.50,.44,-.28,1.10,.05,0,.96],[.90,.52,.42,-.28,1.12,.62,0,.84],[1.08,1.02,g+.44,-.26,1.15,.15,0,1.10],[1.18,1.08,g+.40,-.28,1.15,.02,0,.94],[1.36,1.30,g+.42,-.64,.75,.02,0,1],[1.50,1.30,g+.42,-.66,.9,-.05,0,1.01],[1.78,1.30,g+.42,-.66,1.32,0,0,1]],T,_h);
 P.hip[0]=_h[0]*sx;P.hip[1]=_h[1];P.hip[2]=_h[2];P.yaw=_h[3]*sx;P.lean=_h[4];P.roll=_h[5]*sx;P.sy=_h[6];if(S.slide&&T<0){const u=t/S.slide;P.hip[0]=.282-.509*ss(0,1,u);P.hip[1]+=.10*Math.sin(PI*u);P.roll=.25*Math.sin(PI*u);}
 P.open=S.door;
 P.ub[0]=.10+.15*ss(.80,.90,T)*(1-ss(1.0,1.1,T))-.08*ss(1.1,1.2,T);P.ub[1]=P.ub[2]=0;trk([[0,0,0],[.2,.1,.2],[.40,.7,.1],[.8,.1,.1],[1.1,0,0],[1.3,-.6,.05],[1.55,-.35,0],[1.78,0,0]],T,_k);P.head[0]=_k[0]*sx;P.head[1]=_k[1];
 const pd=CARM.pedal,g1=[pd.gas[0],pd.gas[1]-.01,pd.gas[2]-.02,-.13,.7],l1=[.365,CARM.floor+.06,pd.clutch[2]-.14,.02,.5];
 foot([[0,...g1],[.50,...g1],[.60,.42,.46,.20,.4,.5],[.70,.80,.46,0,1.0,.3,.05],[.84,1.06,g,-.38,1.2,0,.05],[1.10,1.06,g,-.38,1.2,0],[1.22,...A[0],.09],[1.78,...A[0]]],T,P.feet[sx>0?0:1],sx);foot([[0,...l1],[.40,...l1],[.49,.48,.46,.22,.5,.45],[.59,.82,.48,.04,1.1,.4,.06],[.74,1.10,g,-.10,1.1,0,.05],[1.18,1.10,g,-.10,1.1,0],[1.34,...A[1],.09],[1.78,...A[1]]],T,P.feet[sx>0?1:0],sx);
 const push=o=>{onDoor(o.p,.515,.86,-.24,sx);o.u.set(0,1,.1);o.f.set(.10*sx,.1,1).applyAxisAngle(_d.set(0,1,0),-S.door*CARM.door.max*sx);o.v=HANDS.palm;o.pole.set(.8*sx,-.5,-.4);},shut=o=>{onDoor(o.p,.78,.92,-.40,sx);o.u.set(0,1,.1);o.f.set(-.8*sx,.1,.6).applyAxisAngle(_d.set(0,1,0),-S.door*CARM.door.max*sx);o.v=HANDS.palm;o.pole.set(.7*sx,-.6,-.4);};
 const key=o=>{o.p.set(.115,.845,.36);o.u.set(.3,.9,-.1);o.f.set(.15,.05,1);o.v=KEY;o.pole.set(-.6,-.8,-.2);},hb=o=>{const h=CARM.hand.p;o.p.set(h[0],h[1]+.05+.09*CAR.hb,h[2]-.20);o.u.set(0,.35,.9);o.f.set(.2,-.8,.35);o.v=HOOK;o.pole.set(-.5,-.4,-.7);};
 const rim=o=>{/* pushes himself up from the seat's edge */o.p.set(.42*sx,.50,-.44);o.u.set(0,.1,1);o.f.set(.3*sx,-.95,0);o.v=HANDS.palm;o.pole.set(.2*sx,.3,-.9);};
 const Lh=[[-9,.01,sx>0?wheelH(D,1):LAP(0)],[.14,.14,push],[.60,.14,NONE],[1.20,.13,shut],[1.52,.16,NONE]],a=P.hands[1],b=P.hands[0];if(sx>0){hand(Lh,T,a);hand([[-9,.01,wheelH(D,0)],[0,.09,key],[.13,.09,hb],[.40,.14,NONE],[.76,.12,rim],[1.0,.12,NONE]],T,b);}else{hand(Lh,T,b);hand([[-9,.01,wheelH(D,0)],[0,.09,key],[.13,.09,hb],[.40,.14,LAP(0)]],Math.min(t,.6),T1);if(T<.16){b.p.copy(T1.p);b.u.copy(T1.u);b.f.copy(T1.f);b.v=T1.v;b.pole.copy(T1.pole);b.w=T1.w;}hand([[-9,.01,LAP(1)],[.76,.12,rim],[1.0,.12,NONE]],T,a);if(T<.1){for(let i=0;i<2;i++){const q=1-ss(-.4,.1,T),G=D.feet[i];P.feet[i].b.lerp(G.b,q);P.feet[i].n.lerp(G.n,q).normalize();P.feet[i].t.lerp(G.t,q).normalize();}}}
 P.free=T>.95?1:0;inside(P,D,1-ss(0,.22,t));return P;};
/* ================= every frame ================= */
carScene=dt=>{if(!SC)return null;const S=SC;if(CARF.skip){CARF.skip=0;S.skip=1;S.t=S.end;}S.t+=dt;springs(dt);if(S.t>=S.end){finish();if(!CAR.on)return null;return carWheelMan(dt);}
 const P=S.k==='in'?sceneIn(dt,S.t):sceneOut(dt,S.t);if(P.walk){/* on foot: his own walk */const w=P.walk,O=CAR.on.o,T=hsAv();if(!T)return null;avatar.visible=true;selfHide(false);avatar.scale.setScalar(1);_b.set(w.x,gnd(w.x,w.z),w.z);toW(avatar.position,_b);const u=_c.copy(avatar.position).normalize(),f=_d.set(Math.sin(w.yw),0,Math.cos(w.yw)).applyQuaternion(O.quaternion);avatar.quaternion.copy(dvQ(u,f));toonAnim(T,dt,{speed:w.sp,run:w.run,air:false,vy:0,swim:false});selfNoHead(!fp.tp);if(!fp.tp&&!(S.cam&&S.cam.e>=1))avatar.visible=false;/* his own back isn't seen while the camera is still on its way into his head */return null;}
 return P;};
addEventListener('mousedown',()=>{if(SC&&SC.t>.15&&!mousePanel())CARF.skip=1;},true);
/* broken off from outside: everything back as it was */
{const u0=boardTick;boardTick=function(dt){if(SC&&!CAR.on){const S=SC;SC=null;BL=null;try{S.C.set({doorL:0,doorR:0});}catch(e){}CARF.eng=1;}return u0(dt);};}
/* ---- the camera ---- */
const LC={p:V(),q:new THREE.Quaternion()};/* the camera as it was last seen, before the game's own rules moved it to the car */const _ray=new THREE.Raycaster(),look=V();
const pick=()=>{const O=CAR.on.o,U=_c.copy(O.position).normalize(),sx=SC.sx,c=toW(V(),_b.set(.35*sx,.80,-.15));const tg=[groups.walls,groups.floors],ok=x=>x.object.visible&&!(x.object.material&&x.object.material.transparent);let b=null;const f0=LC.p.clone().sub(c).normalize();for(let i=0;i<24;i++){const a=i/24*2*PI,d=V(Math.sin(a),0,Math.cos(a)).applyQuaternion(O.quaternion).multiplyScalar(2.75).addScaledVector(U,.75),l=d.length();d.divideScalar(l);_ray.set(c,d);_ray.far=l+.3;let f=l;try{const h=_ray.intersectObjects(tg,true).find(ok);if(h)f=h.distance-.3;}catch(e){}const s=Math.min(1,f/l)*3+.9*Math.cos(a-sx*.95)+.35*f0.dot(d);if(!b||s>b.s)b={s,d,l:Math.max(1.3,Math.min(l,f))};}return{d:b.d,l:b.l,c,e:0,p:LC.p.clone(),q:LC.q.clone()};};
const film=dt=>{const S=SC,O=CAR.on.o,U=_c.copy(O.position).normalize().clone();if(!S.cam)S.cam=pick();const C=S.cam;C.e=Math.min(1,C.e+dt/(fp.tp?.9:.35));const e=C.e*C.e*(3-2*C.e);
 if(fp.tp){camera.up.copy(U);camera.position.copy(C.c).addScaledVector(C.d,C.l);camera.lookAt(C.c);}
 else{/* through his eyes: where his head is, looking at what he's doing */const T=TOON.av;avatar.updateMatrixWorld(true);const h=T.head.getWorldPosition(V());h.addScaledVector(_b.set(0,1,0).applyQuaternion(avatar.quaternion),.27*T.head.scale.y+.03);if(!S.eye)S.eye=toCar(V(),h);S.eye.lerp(toCar(_a,h),Math.min(1,dt*16));const w=S.k==='in'?S.walk:0,sx=S.sx;
  const K=S.k==='in'?[[0,.76*sx,.86,-.36],[w+.3,.76*sx,.86,-.36],[w+.66,.4*sx,.8,0],[w+.95,2.2*sx,.7,.9],[w+1.2,1.4*sx,.7,1.6],[w+1.5,.8*sx,.8,.6],[w+1.8,.9*sx,.95,.4],[w+1.95+S.slide,.2,.9,.8],[w+2.65+S.slide,.2,.92,.9],[w+2.92+S.slide,.33,1.13,2]]:[[0,.33,1.05,2],[.12,.1,.7,.5],[S.slide+.3,.9*sx,.8,.3],[S.slide+.8,2.0*sx,.6,.4],[S.slide+1.1,2.4*sx,1.0,.0],[S.slide+1.3,.9*sx,.9,-.2],[S.slide+1.52,.8*sx,.9,-.3],[S.slide+1.78,3.2*sx,1.05,-.1]];
  trk(K,S.t,_k);look.set(_k[0],_k[1],_k[2]);camera.up.copy(U).lerp(_b.set(0,1,0).applyQuaternion(avatar.quaternion),.35).normalize();toW(camera.position,S.eye);camera.lookAt(toW(_a,look));if(S.k==='out')S.fp=camera.getWorldDirection(S.fp||V()),S.fpy=S.fp.dot(U);}
 if(e<1){if(fp.tp){/* round the car, not across it */_a.copy(C.p).sub(C.c);const l0=_a.length();_a.divideScalar(l0||1);_b.copy(camera.position).sub(C.c);const l1=_b.length();_b.divideScalar(l1);const an=_a.angleTo(_b);_d.crossVectors(_a,_b);if(_d.lengthSq()<1e-6||an>2.9)_d.copy(U);camera.position.copy(C.c).addScaledVector(_a.applyAxisAngle(_d.normalize(),an*e),l0+(l1-l0)*e);const rr=camera.position.length(),mn=R+.5;if(rr<mn)camera.position.setLength(mn);}else camera.position.lerpVectors(C.p,camera.position,e);camera.quaternion.slerpQuaternions(C.q,_q.copy(camera.quaternion),e);}};
{const u0=updateCamera;updateCamera=function(dt){u0(dt);cams(dt);LC.p.copy(camera.position);LC.q.copy(camera.quaternion);};
 const cams=dt=>{if(!CAR.on||!fp||flight||CIN.on||fp.inRocket){BL=null;return;}if(SC&&TOON.av)film(dt);
  else if(BL&&CAR.on.ph==='drive'){BL.t+=dt/BL.d;if(BL.t>=1){BL=null;return;}const k=ss(0,1,BL.t),O=CAR.on.o;toW(_a,BL.p);camera.position.lerpVectors(_a,camera.position,k);camera.quaternion.slerpQuaternions(_q.copy(O.quaternion).multiply(BL.q),camera.quaternion.clone(),k);}};}
}
