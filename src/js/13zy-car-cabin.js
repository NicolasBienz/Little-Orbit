/* ---------- Little at the wheel (the car: 13zx-car, driving it: 13zy-car-drive, getting in and out: 13zy-car-inout, sounds: 13zy-car-sound) ----------
   Everything here is told in the car's own frame (13zx-car: metres, +x its left, +y up, +z ahead), so it rides along with the car whatever that does.
   carFig(T,dt,P)  poses an avatar. P: hip [x,y,z] where his hips are · yaw, lean, roll of his whole body (radians: + to his left, forward, towards his left) · sy stretched along himself · ub [forward, twist, sideways] spine · head [yaw, pitch] ·
     feet [right, left] {b: the ball of the shoe's sole, n: the sole's up, t: where the toes point} · hands [right, left] {p, u, f, v} (what it holds is at p, the thumb's side points along u, the fingers along f; v a row of HANDS / handGrip) or null = the arm hangs ·
     mouth (index in LITTLE_MOUTHS) or null
     → the avatar's own place in the car: P.q, P.o (carSeat puts the avatar there)
   carWheelMan(dt)  the driver, worked out from CAR each frame: feet on the pedals, both gloves on the wheel at ten to two (one after the other lets go and takes hold again further round), the right hand to the gear stick and back for each change,
     leaning with the bends, looking where he steers, over his shoulder in reverse.
   Another player's avatar: carPack / carUnpack (end of this file) carry P over; st.car = P, its group placed by carSeat(group, the car's Group, P). */
var CARF={side:.282,top:1.40,hs:1.55,hs1:1.06,roof:1.39,eng:1,hip:[.282,.44,-.27],D:null};
var carSide,carPack,carUnpack,carFig,carSeat,carMixV,carWheelMan,carHands,carKnob,carRim;
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),PI=Math.PI,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),ez=(a,b,r)=>a+(b-a)*Math.min(1,r),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const _a=V(),_b=V(),_c=V(),_d=V(),_e=V(),_f=V(),_g=V(),_h=V(),_q=Q(),_q1=Q(),_q2=Q(),_q3=Q(),_m=new THREE.Matrix4(),_m1=new THREE.Matrix4(),_E=new THREE.Euler();
const HIPM=()=>_h.set(LITTLE_X0,.30,-.0615).multiplyScalar(LITTLE.S);
/* ---- where his own frame stands in the car's ---- */
/* under the roof there's only so much room: he's pressed together to fit (his head's top is .998 above his hip), more with a hat on and when he's thrown up. hatOf: [where a hat is squashed towards, how far at most before his head would show through it, what it then still needs, how much narrower a wide brim gets] */
const HK={cap:[.37,.77,.035],beanie:[.37,.62,.045],tophat:[.565,.10,.05],straw:[.49,.55,.045,.62]},hatOf=T=>HK[CLO.oldOf(T.own?CLO.me.wear:T.wear)?.hat]||null,under=P=>P.free?0:1-ss(.66,.92,Math.abs(P.hip[0])),/* the lining comes down towards the door, whose opening is lower still */roofAt=P=>(P.roof||CARF.roof)-.075*ss(.30,.55,Math.abs(P.hip[0]+.6*(P.roll||0)));
const fit=(T,P)=>{const w=under(P);let sy=P.sy||1;if(!w)T.clRf=0;if(w>0){const h=hatOf(T),most=(roofAt(P)-(h?h[2]:CLO.roof(T,w)+.012)-(P.press||0)*.6-P.hip[1])/.998;if(sy>most)sy+=(Math.max(.74,most)-sy)*w;}P.fy=sy;};
const place=P=>{P.q=P.q||Q();P.o=P.o||V();P.q.setFromEuler(_E.set(P.lean||0,P.yaw||0,-(P.roll||0),'YXZ'));P.o.set(...P.hip).sub(HIPM().applyQuaternion(P.q));return P;};
carSeat=(g,o,P)=>{g.quaternion.copy(o.quaternion).multiply(P.q);g.position.copy(P.o).applyQuaternion(o.quaternion).add(o.position);};
carFig=(T,dt,P,st)=>{fit(T,P);hatBack(T);/* 12s6 places the head by its size: it has to be the real one */place(P);toonAnim(T,dt,{speed:0,air:false,vy:0,swim:false,held:null,swing:null,car:P,...st,dv:{kick:0,flut:0,spread:0,yaw:P.head?P.head[0]:0,pit:P.head?P.head[1]:0,ab:.02,pi:.12,el:.35,ub:P.ub||[0,0,0],sy:P.fy||P.sy||1,an:.30}});};
/* ---- after everything else had its say: legs, arms, gloves, hat ---- */
{const h0=littleHeld;littleHeld=function(T,dt,st){h0(T,dt,st);const P=st.car;if(!P){if(T.carOn)off(T);return;}T.carOn=1;pose(T,P);};}
const off=T=>{T.carOn=0;const U=T.U;if(!T.wl)U.uWl.value=0;U.uUb.value.set(0,0,0);U.uHr.value=0;if(T.swC)T.swC.k=0;if(U.uGun.value===2)U.uGun.value=0;if(T.carH)for(const h of T.carH)h.g.visible=false;if(T.carMo!=null){U.uMouth.value=T.carMo;T.carMo=null;}hatBack(T);};
const Bi=new THREE.Matrix4(),Bq=Q(),toM=p=>{p.applyMatrix4(Bi);p.multiplyScalar(1/LITTLE.S);p.y+=.5;return p;},dirM=v=>v.applyQuaternion(Bq).normalize();
/* his head stays on this side of the side windows, however he's thrown about: all of him is moved over. P.open (0..1) = how far that door stands open */
const inside=(T,P)=>{const w=under(P)*(1-Math.min(1,(P.open||0)*6));if(w<=0)return;const h=T.head;_a.set(0,.27*(T.carHs||h.scale.y),0).applyQuaternion(h.quaternion).add(h.position);if(T.carHs)_a.sub(T.carHp);_a.applyQuaternion(P.q).add(P.o);const m=Math.min(CARF.side,.322-.33*(_a.y-1)),/* the glass leans in towards the roof */d=_a.x-cl(_a.x,-m,m);P.o.x-=d*w;P.hx=_a.x-d*w;const up=_a.y+.284*(P.fy||1)-CARF.top;P.hy=_a.y-Math.max(0,up)*w;if(up>0)P.o.y-=up*w;/* nor through the roof */};
const pose=(T,P)=>{const U=T.U,S=LITTLE.S,M=T.mov;M.updateMatrix();inside(T,P);_m.compose(P.o,P.q,_a.set(1,1,1)).multiply(M.matrix);Bi.copy(_m).invert();Bq.copy(P.q).multiply(M.quaternion).invert();
 if(P.mouth!=null){if(T.carMo==null)T.carMo=U.uMouth.value;U.uMouth.value=P.mouth;}else if(T.carMo!=null){U.uMouth.value=T.carMo;T.carMo=null;}
 U.uWl.value=1;
 for(let li=0;li<2;li++){const F=P.feet[li],s=li?1:-1,H=LW.hip[li],N=dirM(_a.copy(F.n)),t=dirM(_b.copy(F.t));t.addScaledVector(N,-t.dot(N)).normalize();
  const A=toM(_c.copy(F.b)).addScaledVector(N,.105).addScaledVector(t,-LW.BALL),HA=_d.copy(A).sub(H),l=HA.length(),dir=_e.copy(HA).multiplyScalar(1/Math.max(l,1e-4)),kn=_f.set(s*(F.out??.35),F.ku??1,F.kz??.35)/* ku, kz: how much the knee goes up and forward */;kn.addScaledVector(dir,-kn.dot(dir)).normalize();
  const bend=.92*Math.sqrt(Math.max(0,.205*.205-l*l))+(F.bend??.10),l3=Math.max(l/3,.05);
  U.uLg.value[li*3].copy(A);U.uLg.value[li*3+1].copy(H).addScaledVector(HA,.36).addScaledVector(kn,bend*1.2);U.uLg.value[li*3+2].copy(A).addScaledVector(N,l3).addScaledVector(kn,bend*.5);const q=lwTurn(LW.toe[li],N,t,_q);U.uLq.value[li].set(q.x,q.y,q.z,q.w);}
 /* the arms: from his shoulders as they are now to the glove's cuff */
 const C=T.swC||(T.swC={k:0,arm:[laNew(),laNew()]});C.k=0;if(!T.carH){T.carH=[gunHand(false),gunHand(true)];}const R0=[laNow(T,0),laNow(T,1)];U.uGun.value=2;const hs=P.own?CARF.hs1:CARF.hs;
 for(let i=0;i<2;i++){const s=i?1:-1,a=C.arm[i],r=R0[i],H=T.carH[i],x=P.hands[i];if(H.g.parent!==M)M.add(H.g);H.g.visible=true;H.g.scale.setScalar(hs);let p,u,f,v;
  const w=x?x.w??1:0;if(w<1){v=HANDS.open;f=_c.copy(r.W).sub(r.E).normalize();u=_b.set(-s*.25,0,1);p=_a.copy(r.W).multiplyScalar(S);p.y-=.5*S;p.addScaledVector(f,.11);}
  if(w>0){const p1=_d.copy(x.p).applyMatrix4(Bi),u1=dirM(_e.copy(x.u)),f1=dirM(_f.copy(x.f));if(w<1){p.lerp(p1,w);u.lerp(u1,w).normalize();f.lerp(f1,w).normalize();v=mixV(v,x.v,w);}else{p=_a.copy(p1);u=_b.copy(u1);f=_c.copy(f1);v=x.v;}}
  H.set(v);const k=H.left?-1:1,Y=_d.copy(f).normalize(),X=_e.copy(u).addScaledVector(Y,-u.dot(Y)).normalize().multiplyScalar(k),Z=_f.crossVectors(X,Y);H.g.quaternion.setFromRotationMatrix(_m1.makeBasis(X,Y,Z));H.g.position.set(-k*v[16],-v[17],-v[18]).multiplyScalar(hs).applyQuaternion(H.g.quaternion).add(p);H.g.updateMatrix();
  const W=_g.set(0,HAND_CUFF+.004,-.002).applyMatrix4(H.g.matrix).multiplyScalar(1/S);W.y+=.5;a.S.copy(r.S);
  _q1.setFromRotationMatrix(_m1.makeBasis(Z,Y,_a.crossVectors(Z,Y)));_q2.setFromRotationMatrix(_m1.makeBasis(_b.set(-s,0,0),_c.set(0,-1,0),_d.crossVectors(_b,_c))).invert();_q1.multiply(_q2);laReach(a,i,W,x&&x.pole&&w>.5?_a.copy(x.pole):_a.set(s*.75,-.85,-.10),null,_q1);}
 C.k=1;hat(T,P);};
/* ---- the hat against the roof ---- told by how high its top would be */
const hatH=new THREE.Box3(),hatTop=T=>{const k=T.head.children.length+'|'+(T.clHk||'');if(T.carHk!==k){T.carHk=k;let y=0;T.head.updateMatrixWorld(true);_m.copy(T.head.matrixWorld).invert();T.head.traverse(o=>{if(!o.isMesh||!o.visible||!o.geometry)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();hatH.copy(o.geometry.boundingBox).applyMatrix4(_m1.multiplyMatrices(_m,o.matrixWorld));if(isFinite(hatH.max.y))y=Math.max(y,hatH.max.y);});T.carHt=y;}return T.carHt;};
const hatBack=T=>{if(T.carHs){T.head.scale.y=T.carHs;T.head.scale.x=T.carHx;T.head.scale.z=T.carHz;T.carHs=0;T.head.position.sub(T.carHp);}};
const hat=(T,P)=>{hatBack(T);const w=under(P),K=hatOf(T);if(!K)return;const h=T.head;/* beside the open door a wide brim is already narrow */if(w<=0){const g=K[3]?Math.min(1,P.open||0)*ss(1.75,1.35,Math.abs(P.hip[0])):0;if(g>0){const n=1+(K[3]-1)*g;T.carHs=h.scale.y;T.carHx=h.scale.x;T.carHz=h.scale.z;h.scale.x*=n;h.scale.z*=n;(T.carHp||(T.carHp=V())).set(0,0,0);}return;}const s0=h.scale.y,top=hatTop(T);if(top<=0)return;
 _a.set(0,1,0).applyQuaternion(h.quaternion);_b.copy(h.position).addScaledVector(_a,K[0]*s0);_c.copy(_b).applyQuaternion(P.q).add(P.o);const room=roofAt(P)-_c.y-(P.press||0)*.5,need=(top-K[0])*s0;if(need<=room&&!K[3])return;
 const k=1+(cl(room/need,K[1],1)-1)*w;T.carHs=s0;T.carHx=h.scale.x;T.carHz=h.scale.z;h.scale.y=s0*k;if(K[3]){const n=1+(K[3]-1)*Math.max(w,Math.min(1,P.open||0));h.scale.x*=n;h.scale.z*=n;}(T.carHp||(T.carHp=V())).copy(_a).multiplyScalar(K[0]*s0*(1-k));h.position.add(T.carHp);};
/* ================= the driver ================= */
const SW=CARM.sw,AX=V(...SW.ax).normalize(),LX=V(1,0,0),UPW=V(0,-AX.z,AX.y),WC=V(...SW.p),TURN=4.4;
/* a spot on the wheel's rim, a from its top (+ towards his right), and which way the rim runs there (upwards for a hand at its side) */
carRim=(a,o,u,r=SW.r)=>{o.copy(WC).addScaledVector(UPW,r*Math.cos(a)).addScaledVector(LX,-r*Math.sin(a));if(u)u.copy(UPW).multiplyScalar(Math.abs(Math.sin(a))).addScaledVector(LX,Math.cos(a)*Math.sign(a||1));return o;};
/* the knob of the gear stick, wherever the stick stands */
carKnob=(C,o)=>{const p=CARM.gear.p,t=CARM.gear.top;o.set(t[0]-p[0],t[1]-p[1],t[2]-p[2]);const g=C&&C.P&&C.P.gear;if(g)o.applyQuaternion(g.quaternion);return o.set(o.x+p[0],o.y+p[1],o.z+p[2]);};
const newD=()=>({t:0,w:0,h:[{a:HOME[0],hop:1,d:0},{a:-HOME[1],hop:1,d:0}],g:'n',gt:9,gs:'n',lg:'n',P:{hip:[...CARF.hip],yaw:0,lean:0,roll:0,sy:1,ub:[0,0,0],head:[0,0],mouth:null,hands:[{p:V(),u:V(),f:V(),v:HANDS.open,pole:V()},{p:V(),u:V(),f:V(),v:HANDS.open,pole:V()}],feet:[{b:V(),n:V(),t:V(),z:0},{b:V(),n:V(),t:V(),z:0}]},ax:0,ay:0,yw:0,pt:0,br:0,cl:0,rv:0,y:0,vy:0,yo:null,gas:0});
const GRIP=handGrip(.012),KNOB=handGrip(.026),HOME=[1.10,.78]/* right, left: the window is so near the rim that further down his left glove hung 5 cm inside it, the rim through its cuff */,_v1=new Float32Array(20),mixV=(a,b,k)=>{for(let i=0;i<b.length;i++)_v1[i]=a[i]+(b[i]-a[i])*k;return _v1.slice(0,b.length);};carMixV=mixV;
const vOf={k:-1,v:GRIP},gripAt=k=>k<=.01?GRIP:k>=.99?HANDS.open:mixV(GRIP,HANDS.open,k);
/* k (default 1): how far he is in this pose; getting in, his scene mixes it in */
carWheelMan=dt=>{const Q0=CAR.on,D=CARF.D||(CARF.D=newD()),P=D.P,C=Q0&&Q0.C;D.t+=dt;const t=D.t,v=CAR.v,sp=Math.abs(v),top=typeof carTop==='function'?carTop():15;
 /* the wheel, and his hands on it: a hand that has gone too far round lets go and takes hold again where it likes to be */
 const w=CAR.st*TURN,dw=(w-D.w)/Math.max(dt,1e-3);D.w=w;const lead=cl(dw*.10,-.5,.5);
 if(CAR.gear!==D.g){D.g=CAR.gear;D.gs=D.lg;D.gt=0;}D.gt+=dt;const gk=D.g==='n'&&sp<.3&&D.gt>1?0:ss(0,.11,D.gt)*(1-ss(.30,.46,D.gt));if(D.gt>.13&&D.lg!==D.g){D.lg=D.g;if(typeof carShift==='function')carShift(D.g);}if(C)C.set({gear:D.lg});
 const rev=D.rv=ez(D.rv,CAR.gear==='r'&&v<-.35?1:0,dt*5);
 for(let i=0;i<2;i++){const h=D.h[i],s=i?-1:1,o=D.h[1-i];let a=h.a-w;const home=s*HOME[i];
  if(h.hop>=1){const e=a-home,far=Math.abs(e)>1.05,calm=Math.abs(dw)<.4&&Math.abs(e)>.10;if((far||calm)&&o.hop>=1&&!(i===0&&(gk>0||rev>.3))){h.hop=0;h.a0=h.a;h.d=far?.17:.26;h.to=home-(far?Math.sign(e)*.62:0)+(far?lead*-1:0);}}
  if(h.hop<1){h.hop=Math.min(1,h.hop+dt/h.d);const k=ss(0,1,h.hop);h.a=h.a0+(h.to+w-h.a0)*k;}
  a=h.a-w;const H=P.hands[i],lift=h.hop<1?Math.sin(PI*h.hop):0;carRim(a,H.p,H.u);H.p.addScaledVector(AX,.012+.075*lift);{const ov=Math.max(0,H.p.x-.468);H.p.x-=ov;H.p.addScaledVector(AX,ov*.9);}/* the window is right beside the rim: there his hand goes over it, towards him, or the rim ran through his cuff */
  /* the fingers go over the rim and away from him, a little towards the middle */_a.copy(WC).sub(H.p).normalize();H.f.copy(AX).negate().multiplyScalar(.92).addScaledVector(_a,-.10).addScaledVector(H.u,.20).normalize();H.v=gripAt(lift);H.pole.set((i?1:-1)*.75,-.85,-.10);}
 /* the right hand to the gear stick */
 if(gk>.001||D.gkOn){const H=P.hands[0];D.gkOn=gk>.001;carKnob(C,_a);_a.y-=.004;const k=ss(0,1,gk),arc=Math.sin(PI*k)*.07;H.p.lerp(_a,k);H.p.y+=arc;H.u.lerp(_b.set(.15,.30,.95),k).normalize();H.f.lerp(_b.set(.35,-.55,.75),k).normalize();H.v=k>.98?KNOB:mixV(GRIP,KNOB,k);H.pole.lerp(_b.set(-.5,-.7,-.5),k);}
 else if(rev>.001){/* backwards: his arm along the other seat's back, looking over his shoulder */const H=P.hands[0],k=ss(0,1,rev);_a.set(-.06,.98,-.52);H.p.lerp(_a,k);H.p.y+=Math.sin(PI*k)*.08;H.u.lerp(_b.set(0,.2,-1),k).normalize();H.f.lerp(_b.set(-.95,-.10,-.2),k).normalize();H.v=k>.98?HANDS.palm:mixV(GRIP,HANDS.palm,k);H.pole.lerp(_b.set(-.4,.2,-.8),k);D.h[0].a=HOME[0]+w;}
 /* the horn: his palm on the middle of the wheel · the radio: he turns its knob (CARF.horn, CARF.dial: 1 falling to 0) */
 const hn=D.hk=ez(D.hk||0,CARF.horn?1:0,dt*22);if(CARF.dial>0)CARF.dial=Math.max(0,CARF.dial-dt/.75);if(rev<.3&&gk<.01){const H=P.hands[0];if(hn>.01){_a.copy(WC).addScaledVector(AX,.050-.022*hn);H.p.lerp(_a,hn);H.u.lerp(_b.copy(UPW),hn).normalize();H.f.lerp(_c.copy(AX).negate(),hn).normalize();H.v=hn>.98?HANDS.fist:mixV(GRIP,HANDS.fist,hn);}
  else if(CARF.dial>0){const q=1-CARF.dial,k=ss(0,.3,q)*(1-ss(.72,1,q));_a.set(.02,.86,.33);H.p.lerp(_a,k);H.p.y+=.03*Math.sin(PI*k);H.u.lerp(_b.set(.5*Math.sin(q*14),1,-.1),k).normalize();H.f.lerp(_c.set(.1,.05,1),k).normalize();H.v=k>.98?HANDS.pinch:mixV(GRIP,HANDS.pinch,k);H.pole.lerp(_b.set(-.6,-.8,-.2),k);}}
 /* the pedals: right foot on the gas or over to the brake, the left beside the clutch, on it for a change */
 D.br=ez(D.br,CAR.brk>.25?1:0,dt*13);D.cl=ez(D.cl,D.gt<.30&&!(D.g==='n')?1:0,dt*16);D.gas=ez(D.gas,CAR.thr,dt*14);
 {const pd=CARM.pedal,R1=P.feet[0],L1=P.feet[1],press=(q,k)=>q[2]+k*.05;_a.set(...pd.gas);_a.z=press(pd.gas,D.gas);_b.set(...pd.brake);_b.x-=.045;_b.z=press(pd.brake,D.br*CAR.brk);R1.b.lerpVectors(_a,_b,ss(0,1,D.br));R1.b.z-=.035*Math.sin(PI*D.br)+.02;R1.b.y-=.01;
  _a.set(...pd.clutch);_a.x=.365;_a.z=press(pd.clutch,D.cl);_b.set(.365,CARM.floor+.06,pd.clutch[2]-.12);L1.b.lerpVectors(_b,_a,ss(0,1,D.cl));L1.b.z-=.02;
  for(const F of P.feet){const li=F===L1?1:0,up=li?.50+.25*D.cl:.75-.16*D.gas;F.n.set(0,Math.cos(up),-Math.sin(up));F.t.set(li?.02:-.10,Math.sin(up),Math.cos(up));F.out=li?.45:.30;F.bend=.10;}}
 /* his body: pushed back when it goes, forward when it brakes, over in the bends; up out of the seat when it drops away under him */
 const la=cl(v*CAR.w,-12,12)/12,fa=cl((v-(D.v0??v))/Math.max(dt,1e-3),-14,10);D.v0=v;D.ax=ez(D.ax,la,dt*7);D.ay=ez(D.ay,fa/14,dt*8);
 if(CAR.hit.t<.05&&D.hn!==CAR.hit.n){D.hn=CAR.hit.n;D.vy+=CAR.hit.k*1.6;D.pv=(D.pv||0)+CAR.hit.k*7;}if(D.yo==null)D.yo=CAR.y;const cy=(CAR.vy||0);D.vy+=(-D.y*150-D.vy*11-cl((cy-(D.cy??cy))/Math.max(dt,1e-3),-60,60)*.22)*dt;D.cy=cy;D.y=cl(D.y+D.vy*dt,-.05,.09);if(!isFinite(D.y))D.y=D.vy=0;
 D.pv=(D.pv||0)+(-(D.p||0)*130-(D.pv||0)*10)*dt;D.p=cl((D.p||0)+D.pv*dt,-.4,.5);
 const run=CARF.eng,sh=run*(.0016+.0022*Math.pow(1-CAR.rpm,3)),jit=Math.sin(t*61)*sh,air=ss(.12,.4,CAR.air);
 const lx=D.ax*(D.ax<0?.22:1);/* towards the window there's hardly any room for his head */P.hip[0]=CARF.hip[0]+lx*-.035;P.hip[1]=CARF.hip[1]+D.y+jit+.03*air;P.hip[2]=CARF.hip[2]-.02*D.ay;P.roll=lx*-.16;P.lean=-.04-.10*D.ay+.5*(D.p||0)*.6;P.yaw=rev*-.35;P.sy=1+D.y*1.6+.05*air;
 /* he looks where he steers, now and then in the mirror; backwards over his right shoulder */
 D.mt=(D.mt??5)-dt;if(D.mt<0)D.mt=5+Math.random()*6;const mir=sp>2&&D.mt<.75?Math.sin(PI*Math.min(1,D.mt/.75))**.5:0;
 D.yw=ez(D.yw,cl(CAR.st*.62+(sp<.4?.22*Math.sin(t*.55)*Math.max(0,Math.sin(t*.21)):0),-.8,.8)*(1-rev)-mir*.42*(1-rev)-rev*1.55,dt*8);D.pt=ez(D.pt,-.02+mir*.16-.25*Math.max(0,(CAR.th||0)),dt*8);
 P.head[0]=D.yw;P.head[1]=D.pt+D.p*-.9+.03*Math.sin(t*37)*(sh>0?sp/15:0);P.ub[0]=.10+.05*sp/15-.10*D.ay+(D.p||0)*.5;P.ub[1]=-rev*.55+CAR.st*.10;P.ub[2]=D.ax*-.12;
 P.mouth=air>.5||CAR.hit.t<.45&&CAR.hit.k>.35?5:CAR.slip>.55&&sp>4?2:null;P.press=0;P.free=0;return P;};
/* ---- every frame while he's in it (DRIVE calls this after the car has moved): his body and his place are ours ---- in first person he sees his own body, arms and gloves, all but the head */
carHands=dt=>{const Q0=CAR.on;if(!Q0||!fp)return;const T=hsAv();if(!T)return;let P;if(Q0.ph==='drive'||typeof carScene!=='function')P=carWheelMan(dt);else P=carScene(dt);if(!P||!CAR.on)return;
 const own=!fp.tp&&!P.show;P.own=own;CARF.P=P;avatar.visible=!fp.inRocket&&!flight;selfHide(false);avatar.scale.setScalar(1);carFig(T,dt,P);carSeat(avatar,Q0.o,P);selfNoHead(own);};
/* the game's own avatar rules (walking, sitting, surfing) don't count in the car: only the doors and the car itself go on */
{const a0=avatarUpdate;avatarUpdate=function(dt){if(CAR.on&&fp){autoDoors();boardTick(dt);return;}if(CARF.was){CARF.was=0;CARF.D=null;const T=TOON.av;if(T&&T.carOn)off(T);selfNoHead(false);}return a0(dt);};}
{const h1=carHands;carHands=dt=>{CARF.was=1;return h1(dt);};}
/* ---- for other players ---- carPack() = how you sit, climb in or out right now, as a short text (null when you're in no car). carUnpack(text, P) fills a pose P (made if there's none) from it, k = how much of the way there (between two messages), and gives back P:
   carFig(T,dt,P); carSeat(group,car,P);  P.car = {doorL, doorR, steer, gear} is for that car's C.set */
const r3=x=>Math.round((x||0)*1e3)/1e3,KA=['yaw','lean','roll','press','free','open'],FA=['b','n','t'],HA=['p','u','f'];
carPack=()=>{const Q0=CAR.on,P=Q0&&(Q0.ph==='drive'?CARF.D&&CARF.D.P:CARF.P);if(!P)return null;const L=[...P.hip,...KA.map(k=>P[k]),P.sy??1,...(P.ub||[0,0,0]),...(P.head||[0,0]),P.mouth??-1,Q0.ph!=='drive'?carSide()*(P.open||0):0,CAR.st];
 for(const F of P.feet){for(const k of FA)L.push(F[k].x,F[k].y,F[k].z);L.push(F.out??.35,F.bend??.1);}for(const H of P.hands){if(!H){L.push(0);continue;}L.push(H.w??1);for(const k of HA)L.push(H[k].x,H[k].y,H[k].z);const q=H.pole;L.push(q?q.x:.75,q?q.y:-.85,q?q.z:-.1);for(let i=0;i<20;i++)L.push(i<16?Math.round(H.v[i]||0):H.v[i]||0);}
 return CAR.gear+L.map(r3).join();};
carUnpack=(t,P,k=1)=>{const m=/^([a-z0-9])(-?[0-9.].*)$/.exec(String(t||''));if(!m)return P||null;const L=m[2].split(',').map(Number);if(L.length<44||L.some(v=>!isFinite(v)||Math.abs(v)>180))return P||null;let i=0;const N=!P;if(N){k=1;P={hip:[0,0,0],ub:[0,0,0],head:[0,0],hands:[],feet:[],car:{}};for(const a of['hands','feet'])for(let j=0;j<2;j++)P[a].push({b:V(),n:V(),t:V(),p:V(),u:V(),f:V(),v:new Float32Array(20),pole:V(),w:0});}
 const m1=a=>a+(L[i++]-a)*k,mv=v=>v.set(m1(v.x),m1(v.y),m1(v.z));for(let j=0;j<3;j++)P.hip[j]=m1(P.hip[j]);for(const q of KA)P[q]=m1(P[q]||0);P.sy=m1(P.sy??1);for(let j=0;j<3;j++)P.ub[j]=m1(P.ub[j]);for(let j=0;j<2;j++)P.head[j]=m1(P.head[j]);const mo=L[i++];P.mouth=mo<0?null:Math.round(mo);const d=L[i++];P.car.doorL=ez(P.car.doorL||0,Math.max(0,d),k);P.car.doorR=ez(P.car.doorR||0,Math.max(0,-d),k);P.car.steer=m1(P.car.steer||0);P.car.gear=m[1];
 for(const F of P.feet){for(const q of FA)mv(F[q]);F.out=m1(F.out??.35);F.bend=m1(F.bend??.1);}for(const H of P.hands){const w=L[i++]||0;H.w=ez(H.w,w,k);if(!w)continue;for(const q of HA)mv(H[q]);mv(H.pole);for(let j=0;j<20;j++)H.v[j]=m1(H.v[j]);}return P;};
}
