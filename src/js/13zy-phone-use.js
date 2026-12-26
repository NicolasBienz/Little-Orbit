/* ---------- using the telephone (the model and its moving parts: 13zx-telephone) ----------
   Right click near one: he picks the receiver up, holds it on his ear, right click again (or walking off, or anything that needs him elsewhere) and he hangs up.
   PHU.X is the player's call, null when he isn't on the phone: {k 'take'|'hold'|'back', t seconds in it, T seconds altogether, C the phone (phoneOf), key, side ±1 (behind the phone he takes the receiver the other way round), pull, ...}
     phuNear() the phone he could take · phuTake(near) · phuBack() hang up nicely · phuDrop() let go: the cord pulls the receiver home by itself (PHU.fly)
   One timeline for both views, TK (picking up) and BK (hanging up), seconds. phuAt(X,ear) works out where the receiver is this moment between the hooks and `ear` (its place on his head, or beside the camera in first person);
   the hand is worked out from the receiver, never the other way round, so it can't leave it.
   Third person: phuBody(T,X,dt,st), the last thing littleHeld does (body, head, legs, right arm through T.phC, 12s1) · first person: phuEyes(dt), drawn in the world itself, so walls and light fit.
   What happens while he talks (head, mouth, free hand, tapping the keys, the voice, all the line's sounds): 13zy-phone-life, X.L.
   Another player's avatar: st.ph = {k 0..1 how far up it is (1: on his ear), t}: `ghost` gives him a receiver of his own, no phone, no cord, no sound; null or gone = not on the phone. */
var PHU={X:null,fly:[],ear:{h:-.04,back:.10,tilt:.80,turn:.55,k:1.25},hs:1.5};
var phuNear,phuTake,phuBack,phuDrop,phuAt,phuTick;
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),PI=Math.PI,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);},mx=(a,b,k)=>a+(b-a)*k,M4=()=>new THREE.Matrix4();
const X1=V(1,0,0),Y1=V(0,1,0),Z1=V(0,0,1),_a=V(),_b=V(),_c=V(),_d=V(),_e=V(),_f=V(),_g=V(),_h=V(),_q=Q(),_q1=Q(),_q2=Q(),_m=M4(),_m1=M4();
/* on: the glove is there · shut: closed round it · up: it leaves the hooks · way: from where on it flies · ear: it lands · end */
const TK={on:.42,shut:.52,up:.60,way:.66,ear:1.16,end:1.42},BK={go:.06,over:.62,down:.80,open:.86,off:.94,end:1.28};
const spring=(t,w=17,d=7)=>t<0?0:Math.exp(-d*t)*Math.sin(w*t);
/* ---- where the receiver is ---- P0,Q0 on the hooks (world), up, front of the phone; E {p,q} on his ear, out: away from his head */
const R0=(X)=>{const g=X.C.g;g.updateWorldMatrix(true,false);X.P0.copy(PHN.rest.p).applyMatrix4(g.matrixWorld);g.getWorldQuaternion(_q);X.Q0.copy(PHN.rest.q).premultiply(_q);X.up.set(0,1,0).applyQuaternion(_q);X.fr.set(0,0,1).applyQuaternion(_q);X.sz=g.getWorldScale(_a).x;};
const bez=(o,a,b,c,d,t)=>{const s=1-t;return o.copy(a).multiplyScalar(s*s*s).addScaledVector(b,3*s*s*t).addScaledVector(c,3*s*t*t).addScaledVector(d,t*t*t);};
const kOf=X=>X.fpv?1:cl(1.30/X.sz,1,PHU.ear.k);/* a small one grows a little in his hand */
phuAt=(X,E)=>{R0(X);const o=X.O,t=X.t;let s=1,lift=0,down=0,tw=0;
 if(X.k==='take'){lift=ss(TK.up,TK.way+.14,t)*.10;s=ss(TK.way,TK.ear,t);s=s*(1+.0*s);down=-.012*ss(TK.shut-.06,TK.shut+.02,t)*(1-ss(TK.up-.02,TK.up+.05,t));tw=Math.sin(PI*s)*.5;}
 else if(X.k==='back'){s=1-ss(BK.go,BK.over,t);lift=.085*(1-ss(BK.over-.06,BK.down,t)**1.6);if(t>=BK.down)lift=0;tw=-Math.sin(PI*s)*.35;}
 X.s=s;X.k1=mx(1,kOf(X),X.k==='take'?ss(TK.up,TK.ear,t):X.k==='back'?1-ss(BK.go,BK.over,t):1);
 const A=_a.copy(X.P0).addScaledVector(X.up,lift+down),L=A.distanceTo(E.p);
 if(s>=1){o.p.copy(E.p);o.q.copy(E.q);}else if(s<=0){o.p.copy(A);o.q.copy(X.Q0);}
 else{/* up off the hooks, out round his side, in to the ear from outside */_b.copy(A).addScaledVector(X.up,.16+.22*L).addScaledVector(X.fr,.05);_c.copy(E.p).addScaledVector(E.out,.12+.14*L).addScaledVector(E.fw,.10*L).addScaledVector(X.up,-.04*L);bez(o.p,A,_b,_c,E.p,s);
  o.q.copy(X.Q0).slerp(E.q,ss(.05,.95,s));o.q.multiply(_q1.setFromAxisAngle(Z1,tw*(X.side)));}
 return o;};
/* the glove round the handle: a place for handAt in the world, from the receiver as it is. X.sw 0..1: behind the phone he took it with his thumb towards the mouthpiece, it turns over in his hand on the way */
const grip=(X,h,hs)=>{const o=X.O,ph=X.side<0?PI*(1-ss(.10,.80,X.s)):0,k=X.k1*X.sz;const ro=(1-ss(0,.8,X.s))*(X.fpv?X.ro:.45);h.u.set(0,1,0);h.f.set(-Math.cos(ro),0,Math.sin(ro));if(ph){_q1.setFromAxisAngle(Z1,ph);h.u.applyQuaternion(_q1);h.f.applyQuaternion(_q1);}h.u.applyQuaternion(o.q);h.f.applyQuaternion(o.q);h.p.set(0,-.012*k,0).applyQuaternion(o.q).add(o.p);h.r=PHN.thick*.5*k/hs;return h;};
/* fingers: 0 open .. 1 closed round something r thick. The last bit of closing comes quick, one finger after the other */
const _hv=new Float32Array(HN.length),fing=(r,k,o=_hv)=>{const G=handGrip(r),O=HANDS.open;for(let i=0;i<G.length;i++){const f=i<4?0:i<8?1:i<12?2:3,e=i>15?1:ss(f*.10,.70+f*.10,k);o[i]=mx(O[i],G[i],e);}return o;};
/* how far the hand is on the handle, how closed */
const handK=X=>{const t=X.t;if(X.k==='take'){X.w=ss(.04,TK.on,t);X.cl=ss(TK.on-.10,TK.shut,t);}else if(X.k==='back'){X.w=1-ss(BK.off,BK.end-.02,t);X.cl=1-ss(BK.open-.06,BK.off+.02,t);}else X.w=X.cl=1;};
const place=(H,p,u,f,v,hs)=>{const Y=_d.copy(f).normalize(),k=H.left?-1:1,XX=_e.copy(u).addScaledVector(Y,-u.dot(Y)).normalize().multiplyScalar(k),Z=_f.crossVectors(XX,Y);H.g.quaternion.setFromRotationMatrix(_m1.makeBasis(XX,Y,Z));H.g.scale.setScalar(hs);H.g.position.set(-k*v[16],-v[17],-v[18]).multiplyScalar(hs).applyQuaternion(H.g.quaternion).add(p);H.set(v);H.g.updateMatrix();};
const newX=(n)=>({k:'take',t:0,T:0,C:n.C,o:n.o,key:n.key,rec:n.rec,side:n.side,P0:V(),Q0:Q(),up:V(),fr:V(),O:{p:V(),q:Q()},s:0,k1:1,w:0,cl:0,E:{p:V(),q:Q(),out:V(),fw:V()},h:{p:V(),u:V(),f:V(),r:.02},pull:0,pt:0,ev:0,rnd:Math.random()*99});

/* ================= third person ================= */
{const n0=laNow;laNow=function(T,i){const o=n0(T,i),a=T.phC&&T.phC[i];if(a&&a.k>0){for(const n of['S','E','W'])o[n].lerp(a[n],a.k);o.Q.slerp(a.Q,a.k);}return o;};}
const off=T=>{T.phOn=0;if(T.phX){T.phX.o.removeFromParent();T.phX=null;}const U=T.U;if(!(T.gun&&T.gun.visible))U.uGun.value=0;if(T.phL)T.phL.g.visible=false;if(T.phC)for(const a of T.phC)a.k=0;if(T.phH)T.phH.g.visible=false;if(!T.wl)U.uWl.value=0;if(T.phY){T.root.rotation.y=0;T.phY=0;}if(T.phMo!=null){U.uMouth.value=T.phMo;T.phMo=null;}};
const Bi=M4(),Bq=Q(),Bw=Q(),_lv=new Float32Array(HN.length),toM=p=>{p.applyMatrix4(Bi).multiplyScalar(1/LITTLE.S);p.y+=.5;return p;};
/* an arm to a glove standing at H.g (T.mov): how much k, which way the elbow */
const _sh=V(),armTo=(T,i,H,r,k,pole)=>{const a=T.phC[i],s=i?1:-1,S=LITTLE.S,cw=V(0,HAND_CUFF+.004,-.002).applyMatrix4(H.g.matrix).multiplyScalar(1/S);cw.y+=.5;a.S.copy(r.S);
 const Yh=_a.set(0,1,0).applyQuaternion(H.g.quaternion),Zh=_b.set(0,0,1).applyQuaternion(H.g.quaternion);_q1.setFromRotationMatrix(_m.makeBasis(Zh,Yh,_c.crossVectors(Zh,Yh)));_q2.setFromRotationMatrix(_m.makeBasis(_d.set(-s,0,0),_e.set(0,-1,0),_f.crossVectors(_d,_e))).invert();_q1.multiply(_q2);laReach(a,i,cw,_a.copy(pole),null,_q1);a.k=k;};
/* the tip of the first finger, seen from the middle of the hand */
let TIP=null;const _tz=V(),tipOf=(v,f,n)=>{if(!TIP){const H=gunHand(true);H.set(v);const P=H.geo.attributes.position;TIP=V(0,-9,0);for(let i=0;i<P.count;i++)if(P.getY(i)>TIP.y)TIP.fromBufferAttribute(P,i);TIP.sub(_tz.set(-v[16],v[17],v[18]));H.geo.dispose();}const Y=_tz.copy(f).normalize(),Z=n.clone().addScaledVector(Y,-n.dot(Y)).normalize(),XX=V().crossVectors(Y,Z);return XX.multiplyScalar(TIP.x).addScaledVector(Y,TIP.y).addScaledVector(Z,TIP.z);};
/* a finger in the cord: the cord goes where the hand is */
const twine=(X,H,m)=>{const L=X.L,C=X.C,on=L.act==='cord'&&L.H.w>.75;if(!on){C.hold=null;return;}const p=_a.set(0,.052,.026).applyMatrix4(H.g.matrix).applyMatrix4(m),h=C.g.worldToLocal(p);if(!C.hold){const a=h.distanceTo(C.P[0]),b=h.distanceTo(C.P[C.P.length-1]);C.hi=cl(Math.round(10*a/(a+b)),3,7);C.hold=C.P[C.hi].clone();}C.hold.lerp(h,.35);};
/* the place on his ear, in the world: both cups touch his round head, the mouthpiece round towards his mouth. squash: pressed on */
const earOf=(T,X,W)=>{const S=LITTLE.S,h=T.head,c=PHU.ear,E=X.E,k=kOf(X)*X.sz,r=.203*S;_a.set(0,.27*h.scale.y,0).applyQuaternion(h.quaternion).add(h.position).add(T.hips.position);/* middle of his head, T.mov */
 /* ear and mouth: directions from the middle of his head */const e=_b.set(-1,c.h,-c.back).normalize();
 _q.setFromEuler(new THREE.Euler(0,0,0));const y=_c.set(0,Math.cos(c.tilt),-Math.sin(c.tilt)).applyAxisAngle(Y1,c.turn),z=_d.copy(e).negate();z.addScaledVector(y,-z.dot(y)).normalize();const x=_e.crossVectors(y,z);E.q.setFromRotationMatrix(_m.makeBasis(x,y,z));
 /* over a helmet */const hm=T!==TOON.av?0:ARMORS[profile.armor]?.helm?.07:profile.armor?0:({dvbubble:.115,dvbrass:.14}[ogSet().head]||0);E.p.copy(e).multiplyScalar(r*.985+hm).sub(_f.copy(PHN.ear).multiplyScalar(k).applyQuaternion(E.q));E.p.applyQuaternion(h.quaternion).add(_a).applyMatrix4(W);E.q.premultiply(h.quaternion);W.decompose(_g,_q1,_h);E.q.premultiply(_q1);E.out.set(-1,0,0).applyQuaternion(h.quaternion).applyQuaternion(_q1);E.fw.set(0,0,1).applyQuaternion(h.quaternion).applyQuaternion(_q1);away(X,E,.19);return E;};
/* held away from his ear while somebody shouts; it trembles with the voice */const away=(X,E,d)=>{const L=X.L,b=L.buzz;if(L.off>.002)E.p.addScaledVector(E.out,d*L.off).addScaledVector(X.up,.10*d*L.off);if(b>.01){E.p.addScaledVector(X.up,.010*b*Math.sin(X.T*97)).addScaledVector(E.fw,.008*b*Math.sin(X.T*83+1));E.q.multiply(_q2.setFromAxisAngle(X1,.10*b*Math.sin(X.T*91)));}};
const phuBody=(T,X,dt,st)=>{const U=T.U,S=LITTLE.S,M=T.mov,t=X.t,own=T===TOON.av,L=X.L;T.phOn=1;X.fpv=0;handK(X);R0(X);T.root.updateWorldMatrix(true,false);
 /* how low and how far away it is: how deep he bends */const rw=_a.copy(X.P0);T.root.parent.worldToLocal(rw);const yaw=Math.atan2(rw.x,rw.z),far=Math.hypot(rw.x,rw.z),low=cl((.62*S-rw.y)/(.36*S),0,1);
 const at=Math.max(L.dl*.85,X.k==='take'?ss(.0,TK.on,t)*(1-ss(TK.way,TK.ear+.05,t)):X.k==='back'?ss(.02,BK.over,t)*(1-ss(BK.off,BK.end,t)):0);/* bent over the phone */
 X.at=at;const fy=at*yaw*(X.k==='back'?.85:1);if(at>0||T.phY){T.phY=1;T.root.rotation.y=fy;}
 /* a call's own life: slow, never the same twice */const c=X.c=(X.c||0)+cl((X.k==='hold'?1:0)-(X.c||0),-dt*3,dt*1.6),n1=Math.sin(X.T*.53+X.rnd),n2=Math.sin(X.T*.83+1.7+X.rnd*2),n3=Math.sin(X.T*1.31+X.rnd*3);
 /* the body */const an=X.k==='take'?-.10*Math.sin(PI*ss(0,.20,t)):0,lift=X.k==='take'?-.06*spring(t-TK.up,15,6):X.k==='back'?.05*spring(t-BK.down,20,8):0;
 const lean=at*(.16+.34*low+.10*cl(far/S-.45,0,.5))+an+lift-.17*L.back,sw=L.sway*c,drop=at*.17*low*S,mid=.5*S,hy=.36*S;M.rotation.x+=lean;_b.set(0,M.position.y-hy,0).applyAxisAngle(X1,lean);M.position.y=hy+_b.y-drop;M.position.z+=_b.z-.05*S*at*low;M.rotation.z+=at*-.05+c*(.025*n1);M.position.x+=c*.012*S*n1+.020*S*sw;M.rotation.z+=.045*sw;M.position.y-=.010*S*Math.abs(sw);
 const sq=X.k==='take'?.035*spring(t-TK.ear,24,8)-.03*at*low:X.k==='back'?-.02*at*low:0;M.scale.y*=1+sq+L.sh*.022*Math.sin(X.T*39)+c*.006*Math.sin(X.T*2.1);M.scale.x*=1-.5*sq;M.scale.z*=1-.5*sq;U.uTw.value+=at*.22+c*.03*n2;
 /* the head: on the phone while he takes it and puts it down; then a little towards the receiver, nodding, looking about */
 const look=Math.max(L.dl,X.k==='take'?ss(0,.16,t)*(1-ss(TK.way+.12,TK.ear,t)):X.k==='back'?ss(0,.20,t)*(1-ss(BK.off+.05,BK.end,t)):0);
 U.uYaw.value+=-at*.22*1+c*(.05*n2+.03*n3)*(1-look)+L.y0+L.yaw;U.uPit.value+=look*(-.15-.55*low)-c*(.04+.03*n3)*(1-look)+L.p0+L.pit+.20*L.back+L.sh*.03*Math.sin(X.T*39+1);U.uHr.value=L.roll-.34*L.off-.05*sw+(1-look)*(X.k==='take'?.10*ss(TK.way,TK.ear,t)+.05*spring(t-TK.ear,20,7):X.k==='back'?.10*(1-ss(0,.3,t)):.10+.03*n1);
 /* the legs stay where they stand while he bends */
 M.updateMatrix();Bi.copy(M.matrix).invert();Bq.copy(M.quaternion).invert();if(L.mo!=null){if(T.phMo==null)T.phMo=U.uMouth.value;U.uMouth.value=L.mo;}else if(T.phMo!=null){U.uMouth.value=T.phMo;T.phMo=null;}const lw=Math.max(at,c*X.st);U.uWl.value=lw>.01?lw:.0005;U.uUb.value.set(0,0,0);
 if(lw>.01)for(let li=0;li<2;li++){const s=li?1:-1,H=LW.hip[li],N=_a.set(0,1,0).applyQuaternion(Bq),tb=_b.set(s*.22,0,1).normalize().applyQuaternion(Bq);tb.addScaledVector(N,-tb.dot(N)).normalize();const tpk=li===(L.sway>0?0:1)?L.tap*.42:0;if(tpk){tb.multiplyScalar(Math.cos(tpk)).addScaledVector(N,Math.sin(tpk));N.addScaledVector(tb,-N.dot(tb)).normalize();}
  const A=toM(_c.set(H.x*S+s*.030*S,.004,(H.z+LW.BALL+(li?.07:-.02))*S)).addScaledVector(N,.105).addScaledVector(tb,-LW.BALL);if(tpk)A.addScaledVector(_g.set(0,1,0).applyQuaternion(Bq),Math.sin(tpk)*LW.BALL*1.5);const HA=_d.copy(A).sub(H),l=HA.length(),dir=_e.copy(HA).multiplyScalar(1/Math.max(l,1e-4)),kn=_f.set(s*mx(.12,.45,at),.1,1).applyQuaternion(Bq);kn.addScaledVector(dir,-kn.dot(dir)).normalize();
  const bend=mx(.55,.92,at)*Math.sqrt(Math.max(0,.205*.205-l*l))+.02,l3=Math.max(l/3,.05);U.uLg.value[li*3].copy(A);U.uLg.value[li*3+1].copy(H).addScaledVector(HA,.36).addScaledVector(kn,bend*1.2);U.uLg.value[li*3+2].copy(A).addScaledVector(N,l3).addScaledVector(kn,bend*.6);const q=lwTurn(LW.toe[li],N,tb,_q2);U.uLq.value[li].set(q.x,q.y,q.z,q.w);}
 dvHead(T);
 /* the receiver, then the hand on it, then the arm to the hand */
 T.root.updateWorldMatrix(true,false);const W=M4().multiplyMatrices(T.root.matrixWorld,M.matrix),O=phuAt(X,earOf(T,X,W));put(X);
 if(!T.phH){T.phH=gunHand(false);heroWear(T.phH.g);snwOff(T.phH.g);M.add(T.phH.g);}const H=T.phH,hs=PHU.hs,h=grip(X,X.h,hs),Wi=M4().copy(W).invert(),qi=_q1.setFromRotationMatrix(_m.extractRotation(Wi));H.g.visible=true;U.uGun.value=Math.max(1,U.uGun.value);
 const p=h.p.applyMatrix4(Wi),u=h.u.applyQuaternion(qi),f=h.f.applyQuaternion(qi),C=T.phC||(T.phC=[Object.assign(laNew(),{k:0}),Object.assign(laNew(),{k:0})]),a=C[0];a.k=C[1].k=0;const r=laNow(T,0),v=fing(h.r,X.cl);
 if(X.w<1){/* from where the arm hangs, over the top of the handle, down onto it */const w=X.w,p0=_g.copy(r.W).multiplyScalar(S),f0=_h.copy(r.W).sub(r.E).normalize();p0.y-=.5*S;p0.addScaledVector(f0,.11);p.lerp(p0,1-w);const hv=Math.sin(PI*w)*.10;p.addScaledVector(_b.set(0,1,0).applyQuaternion(Bq),hv);f.lerp(f0,1-ss(.1,.95,w)).normalize();u.lerp(_c.set(.25,0,1),1-ss(.1,.95,w)).normalize();}
 place(H,p,u,f,v,hs);
 armTo(T,0,H,r,1,_sh.set(-.85,-.75,-.35));
 /* the free hand: hanging, or at what it's doing */U.uPiL.value+=at*(.25+.25*low)*(1-L.H.w)+c*.04*n3;if(!T.phL){T.phL=gunHand(true);heroWear(T.phL.g);M.add(T.phL.g);}const G=T.phL,rl=laNow(T,1),lp=(v,d)=>d?v.applyQuaternion(Bw):v.applyMatrix4(Wi);Bw.setFromRotationMatrix(_m.extractRotation(Wi));
 const F=PHL.hand(X,dt,lp,false,tipOf,hs),e=F.w>0?F.e:0,p1=rl.W.clone().multiplyScalar(S),f1=rl.W.clone().sub(rl.E).normalize(),n1_=V(-1,0,.25);p1.y-=.5*S;p1.addScaledVector(f1,.11);let v1=F.loose;if(e>0){p1.lerp(F.p,e).addScaledVector(_g.set(.10,0,.12),Math.sin(PI*e)*.6);f1.lerp(F.f,ss(0,.9,e)).normalize();n1_.lerp(F.n,ss(0,.9,e)).normalize();v1=_lv;for(let i=0;i<v1.length;i++)v1[i]=mx(F.loose[i],F.v[i],e);}
 G.g.visible=true;U.uGun.value=2;place(G,p1,V().crossVectors(n1_,f1),f1,v1,hs);armTo(T,1,G,rl,1,_sh.set(.85,-.55,-.40));twine(X,G,W);
 if(own)X.tp=1;};
const ghost=(T,s,dt)=>{let X=T.phX;if(!X){if(!PHN.M){PHN.load().catch(()=>{});return null;}const o=phoneMake({}),C=phoneOf(o);if(!C||!C.recv)return null;X=T.phX=newX({C,o,key:'',rec:null,side:1});PHL.start(X);X.L.s='gap';X.L.wa=1.5;X.Ax=1;C.det(0);C.g.children.forEach(m=>{m.visible=m===C.recv;});T.root.parent.add(o);}
 /* it comes from in front of him */const o=X.o;o.position.copy(T.root.position);o.quaternion.copy(T.root.quaternion);o.position.add(_a.set(0,.42,.55).applyQuaternion(o.quaternion));o.updateMatrixWorld(true);X.k=s.k>=1?'hold':'take';X.t=s.k>=1?1:Math.max(TK.on,s.k*TK.end);X.T+=dt;X.st=1;PHL.tick(X,dt,true);return X;};
{const h0=littleHeld;littleHeld=function(T,dt,st){const own=T===TOON.av,X=st.ph!==undefined?st.ph&&(st.ph.C?st.ph:ghost(T,st.ph,dt)):own?PHU.X:null,go=X&&X.C.recv&&!st.dv&&!st.wr;h0(T,dt,go?{...st,held:null,swing:null,gun:null}:st);if(!go){if(T.phOn)off(T);return;}phuBody(T,X,dt,st);};}
const put=X=>{const C=X.C,O=X.O;C.place(O.p,O.q);C.recv.scale.setScalar(X.k1);C.recv.updateMatrix();};

/* ================= first person ================= the receiver is where it is in the world; on the ear it sits at the right edge of the view */
const FV={g:null};
const fvMake=()=>{if(FV.g)return;const g=FV.g=new THREE.Group();FV.H=gunHand(false);heroWear(FV.H.g);FV.H.g.traverse(o=>{o.castShadow=false;});g.add(FV.H.g);const m=FV.am=new THREE.MeshStandardMaterial({color:0x2b221d,roughness:.7,envMapIntensity:.3}),a=FV.arm=new THREE.Mesh(invhHose(),m),b=FV.armL=new THREE.Mesh(invhHose(),m);for(const x of[a,b]){const k=new THREE.Mesh(x.geometry,INK_ARM);x.add(k);x.frustumCulled=k.frustumCulled=false;x.raycast=k.raycast=()=>{};g.add(x);}FV.G=gunHand(true);heroWear(FV.G.g);FV.G.g.traverse(o=>{o.castShadow=false;});g.add(FV.G.g);g.visible=false;snwOff(g);scene.add(g);};
const lean=(X)=>{/* he leans in to it: lower and nearer, his eyes on it, and back again */R0(X);const t=X.t,at=Math.max(X.L.dl*.9,X.k==='take'?ss(0,.38,t)*(1-ss(TK.up,TK.ear+.1,t)):X.k==='back'?ss(.05,BK.over,t)*(1-ss(BK.off,BK.end,t)):0);if(at<=0)return;const c=camera,h=_a.copy(c.position).sub(X.P0).dot(_b.copy(fp.p)),d=_c.copy(X.P0).sub(c.position);c.position.addScaledVector(_b,-at*cl((h-.42)*.55,0,.42)).addScaledVector(d.addScaledVector(_b,-d.dot(_b)),at*(.16+.16*X.L.dl));
 const l=_d.copy(X.P0).addScaledVector(_b,-.10);if(X.L.dl>.001)l.lerp(X.C.g.localToWorld(_e.set(...PHN.DC).multiplyScalar(PHN.H)).addScaledVector(_b,.08*X.sz),X.L.dl);l.sub(c.position).normalize();const z=_e.set(0,0,-1).applyQuaternion(c.quaternion),off=z.angleTo(l);if(off>.02){const k=at*cl((off-.10)/.5,0,1)*(.75+.25*X.L.dl);_q.setFromUnitVectors(z,_f.copy(z).lerp(l,k).normalize());c.quaternion.premultiply(_q);}c.updateMatrixWorld(true);};
const phuEyes=(X,dt)=>{fvMake();lean(X);const g=FV.g,cam=camera,t=X.t,T0=X.T;X.fpv=1;handK(X);g.visible=true;g.position.copy(cam.position);g.quaternion.copy(cam.quaternion);g.updateMatrixWorld(true);const kx=cl(cam.aspect/1.6,.62,1.1);
 /* he sees what he does: from above and behind his hand, however he stands to it */if(X.s<=0||X.ro==null){const d=_a.copy(X.P0).sub(cam.position).normalize(),u=_b.set(0,1,0).applyQuaternion(X.Q0);d.addScaledVector(u,-d.dot(u)).normalize();const up=_c.set(0,1,0).applyQuaternion(cam.quaternion);up.addScaledVector(u,-up.dot(u)).addScaledVector(d,-up.dot(d)).normalize();d.multiplyScalar(Math.cos(.62)).addScaledVector(up,-Math.sin(.62)).applyQuaternion(_q.copy(X.Q0).invert());X.ro=cl(Math.atan2(d.z,-X.side*d.x),-.3,1.5);}
 /* breath and steps */const mv=fp&&(keys.has('KeyW')||keys.has('KeyS')||keys.has('KeyA')||keys.has('KeyD'))?1:0;X.mv=(X.mv||0)+(mv-(X.mv||0))*Math.min(1,dt*8);X.ph=(X.ph||0)+dt*8.5;const b=.0022*Math.sin(T0*2.1),sx=.004*X.mv*Math.sin(X.ph*.5),sy=.005*X.mv*Math.abs(Math.cos(X.ph*.5));
 const E=X.E,hit=X.k==='take'?.012*spring(t-TK.ear,24,8):0;E.p.set((.315-hit)*kx+sx,-.105+b-sy,-.225);
 const y=_a.set(.10,.78,.60).normalize(),z=_b.set(-1,.0,.25);z.addScaledVector(y,-z.dot(y)).normalize();E.q.setFromRotationMatrix(_m.makeBasis(_c.crossVectors(y,z),y,z));E.q.multiply(_q1.setFromAxisAngle(X1,.03*Math.sin(T0*.7)));E.p.applyMatrix4(g.matrixWorld);E.q.premultiply(g.quaternion);E.out.set(1,-.25,0).applyQuaternion(g.quaternion);E.fw.set(0,0,-1).applyQuaternion(g.quaternion);{const L=X.L;if(L.off>.002)E.p.addScaledVector(E.out,-.05*L.off).addScaledVector(E.fw,.10*L.off);away(X,E,0);}
 phuAt(X,E);put(X);const hs=1.36-.24*ss(.2,.9,X.s),H=FV.H,h=grip(X,X.h,hs),Wi=_m.copy(g.matrixWorld).invert(),qi=_q2.copy(g.quaternion).invert(),p=h.p.applyMatrix4(Wi),u=h.u.applyQuaternion(qi),f=h.f.applyQuaternion(qi),v=fing(h.r,X.cl);
 if(X.w<1){const w=X.w,o=1-w;p.lerp(_g.set(.30*kx,-.46,-.30),o);p.y+=.09*Math.sin(PI*w);f.lerp(_h.set(-.10,.75,-.65),1-ss(.15,.95,w)).normalize();u.lerp(_c.set(-.9,.1,-.2),1-ss(.15,.95,w)).normalize();}
 place(H,p,u,f,v,hs);const w=_g.set(0,HAND_CUFF+.004,-.002).applyMatrix4(H.g.matrix),dn=_h.set(0,-1,0).applyQuaternion(H.g.quaternion),sh=_c.set(.42*kx,-.52,-.02),L=Math.max(.05,w.distanceTo(sh)*.42);FV.arm.material.color.set(fpArmCol());invhHoseSet(FV.arm.geometry,w,_d.copy(w).addScaledVector(dn,L),_e.copy(sh).setY(sh.y+L*.3),sh,.0245,.034);
 /* the free hand, when there's something to see of it */const inv=Wi,F=PHL.hand(X,dt,(q,d)=>d?q.applyQuaternion(qi):q.applyMatrix4(inv),true,tipOf,1.15),e=F.w>0?F.e:0,G=FV.G;G.g.visible=FV.armL.visible=e>0;if(e>0){const p=V(-.24*kx,-.48,-.30).lerp(F.p,e),f=V(.1,.9,-.4).lerp(F.f,ss(0,.8,e)).normalize(),n=V(.3,-.2,-.9).lerp(F.n,ss(0,.8,e)).normalize();p.y+=b*1.5;place(G,p,V().crossVectors(n,f),f,F.v,1.15);const w=V(0,HAND_CUFF+.004,-.002).applyMatrix4(G.g.matrix),dn=V(0,-1,0).applyQuaternion(G.g.quaternion),sh=V(-.36*kx,-.52,-.02),L=Math.max(.05,w.distanceTo(sh)*.42);invhHoseSet(FV.armL.geometry,w,w.clone().addScaledVector(dn,L),sh.clone().setY(sh.y+L*.3),sh,.0225,.031);}twine(X,G,g.matrixWorld);};
const eyesOff=()=>{if(FV.g)FV.g.visible=false;};

/* ================= the call itself ================= */
const itemAt=k=>objs.items.get(k),wPos=(k,v)=>itemAt(k).getWorldPosition(v),chest=v=>v.copy(fp.p).multiplyScalar(R+fp.y+.75);
const can=()=>!!fp&&!!state&&!fp.inRocket&&!fp.dive&&!fp.hs&&!fp.sit&&!fp.board&&!fp.swim&&!fp.wr&&!fp.roll&&!flight&&!scope&&!dlg&&!NEED.trip&&!VIT.down&&!(PET&&PET.carry)&&!(typeof CAR!=='undefined'&&CAR.on)&&!CIN.on;
/* the phone he could take now: the one he looks at, or one close in front of him if he isn't looking at another thing */
phuNear=()=>{if(!can()||VIT.use||RSL.on&&RSL.carry/* his hands are full (13n5f3) */)return null;let best=null,bd=1.75;const me=chest(_a).clone();for(const k in state.items){if(state.items[k].type!=='phone')continue;const o=itemAt(k);if(!o)continue;const C=phoneOf(o);if(!C||C.busy)continue;const d=wPos(k,_b).distanceTo(me);if(d<bd+.35*(C.g.scale.x-.7)){bd=d;best={key:k,o,C,rec:state.items[k],d};}}
 if(!best)return null;aimCenter();const c=wPos(best.key,_b).addScaledVector(fp.p,.25*best.C.g.scale.x),off=Math.sqrt(ray.ray.distanceSqToPoint(c)),fw=_c.copy(c).sub(me).addScaledVector(fp.p,-_c.dot(fp.p)).normalize().dot(fp.f);
 if(off>.42*best.C.g.scale.x){if(!LOTCAM.on&&fw<.45||best.d>1.65)return null;const h=pickObj([groups.walls,groups.items],3.5);if(h&&h!==best.o){if(h.userData.kind==='doors')return null;const r=state.items[h.userData.key];if(r&&!(best.rec.y>0&&wPos(h.userData.key,_c).distanceTo(c)<1.1))return null;}}
 /* in front of it or behind it */C_side(best,me);return best;};
const C_side=(n,me)=>{const g=n.C.g;g.updateWorldMatrix(true,false);_c.set(0,0,1).transformDirection(g.matrixWorld);n.side=_d.copy(me).sub(g.getWorldPosition(_e)).dot(_c)<-.12?-1:1;};
const snd=(n,o)=>{try{busIn('npc',()=>sample(n,o));}catch(e){}};
let RMAT=null;
phuTake=n=>{if(PHU.X||!n)return false;const X=PHU.X=newX(n);n.C.busy='me';n.C.det(0);PHL.start(X);/* no snow on what he has in his hand */if(!RMAT){const m=n.C.rm.material;RMAT=m.clone();for(const k of['onBeforeCompile','customProgramCacheKey'])if(Object.prototype.hasOwnProperty.call(m,k))RMAT[k]=m[k];const q=new THREE.Mesh(BOX,RMAT);snwOff(q);snwOff(n.C.cm);}n.C.rm.material=RMAT;/* half a step nearer, if nothing stands in the way */const me=fp.p.clone().multiplyScalar(R),to=n.o.getWorldPosition(V()).normalize().multiplyScalar(R).sub(me),d=to.length();X.step=cl(d-(fp.tp?.80:.66),-.25,.6);X.sd=to.multiplyScalar(1/Math.max(d,1e-3));snd('foley-fabric-slide',{g:.25,rate:1.2});return true;};
phuBack=()=>{const X=PHU.X;if(!X)return;if(X.k!=='hold'){X.want=X.k==='take';return;}if(wPos(X.key,_a).distanceTo(chest(_b))>1.9)return phuDrop();PHL.stop(X);X.C.hold=null;X.k='back';X.t=0;X.ev=0;X.C.g.updateWorldMatrix(true,false);C_side(X,chest(_f).clone());};
/* let go of it: it flies home on its cord */
phuDrop=(quiet)=>{const X=PHU.X;if(!X)return;PHU.X=null;PHL.stop(X,1);eyesOff();const C=X.C;C.hold=null;if(X.L.kd!=null&&C.recv)C.key(X.L.kd,0);if(X.s<=0&&X.k!=='back'||!C.recv){fin(X);return;}if(!C.recv.parent||!C.g.parent){C.busy=null;return;}PHU.fly.push({X,t:0,p:C.recv.position.clone(),q:C.recv.quaternion.clone(),k:C.recv.scale.x,quiet});};
const fin=X=>{const C=X.C;C.recv&&(C.home(),C.recv.scale.setScalar(1));C.busy=null;C.calm=2.5;PHU.calm=C;};
/* a knock: the whole phone hops and rattles for a moment */
const jolt=(C,k)=>{C.jo={t:0,k};PHU.J=PHU.J||new Set();PHU.J.add(C);};
const joltTick=dt=>{if(PHU.J)for(const C of PHU.J){const j=C.jo;j.t+=dt;const e=Math.exp(-9*j.t),a=j.t>.7;C.g.position.y=a?0:Math.abs(Math.sin(j.t*20))*e*.045*j.k;C.g.rotation.z=a?0:Math.sin(j.t*31)*e*.06*j.k;C.g.rotation.x=a?0:Math.sin(j.t*25+1)*e*.04*j.k;C.g.updateMatrix();if(a)PHU.J.delete(C);}};
const LIM=()=>PHN.reach*.86;
phuTick=dt=>{joltTick(dt);if(PHU.calm){const C=PHU.calm;C.calm-=dt;if(C.calm<0||C.busy)PHU.calm=null;else if(C.recv)C.cord(dt);}
 for(let i=PHU.fly.length-1;i>=0;i--){const F=PHU.fly[i],C=F.X.C;F.t+=dt;const u=cl(F.t/.55,0,1),e=u*u*(3-2*u);if(!C.g.parent){PHU.fly.splice(i,1);C.busy=null;continue;}C.recv.position.lerpVectors(F.p,PHN.rest.p,e);C.recv.position.y+=Math.sin(PI*u)*.35;C.recv.quaternion.copy(F.q).slerp(PHN.rest.q,e).multiply(_q.setFromAxisAngle(X1,(1-e)*-6.28*Math.min(1,u*4)*0+Math.sin(PI*u)*1.2));C.recv.scale.setScalar(mx(F.k,1,e));C.hook(1-ss(.9,1,u));C.cord(dt);
  if(u>=1){PHU.fly.splice(i,1);fin(F.X);jolt(C,1);snd('impact-medium-soft',{g:.6,rate:1.5});snd('mechanical-latch-light',{at:.03,g:.6});}}
 const X=PHU.X;if(!X){eyesOff();return;}
 /* still the same phone, and he still can? */const r=state&&state.items[X.key],o=r&&itemAt(X.key);if(!r||r!==X.rec&&JSON.stringify(r)!==JSON.stringify(X.rec)||!o||!can()){phuDrop(true);return;}
 if(o!==X.o){const C=phoneOf(o);if(!C)return;X.C.busy=null;X.C.hold=null;X.o=o;X.rec=r;X.C=C;C.busy='me';C.det(0);}
 {const q=X.wp?X.wp.angleTo(fp.p)*R/Math.max(dt,1e-3):0;X.wp=(X.wp||V()).copy(fp.p);X.st=mx(X.st==null?1:X.st,q<.12&&!(fp.y>groundH(fp.p)+.08)?1:0,1-Math.exp(-dt*9));}
 X.t+=dt;X.T+=dt;PHL.tick(X,dt,X.st>.6);const t=X.t,C=X.C,ev=(n,at,f)=>{if(!(X.ev&n)&&t>=at){X.ev|=n;f();}};
 if(X.k==='take'){if(X.step&&t<.40){const v=X.step*(ss(0,.40,t)-ss(0,.40,t-dt)),d=X.sd.clone().addScaledVector(fp.p,-X.sd.dot(fp.p)).multiplyScalar(v);fpNudge(d);}
  C.hook(ss(TK.up,TK.up+.05,t)+.25*spring(t-TK.up-.05,40,14));ev(1,TK.on,()=>snd('foley-plastic-slide',{g:.22,rate:1.5}));ev(2,TK.up,()=>{jolt(C,.45);snd('mechanical-latch-light',{g:.7,rate:1.25});snd('mechanical-switch-heavy',{at:.03,g:.25,rate:1.7});});ev(4,TK.ear-.02,()=>{snd('impact-light-soft',{g:.4,rate:1.3});});if(t>=TK.end){X.k='hold';X.t=0;X.ev=0;if(X.want)phuBack();}}
 else if(X.k==='back'){C.hook(1-ss(BK.down-.05,BK.down,t));ev(1,.04,()=>snd('foley-fabric-slide',{g:.22,rate:1.3}));ev(2,BK.down,()=>{jolt(C,.55);snd('impact-medium-soft',{g:.5,rate:1.7});snd('mechanical-latch-light',{at:.015,g:.7,rate:1.05});});if(t>=BK.end){PHU.X=null;fin(X);eyesOff();return;}}
 else C.hook(1);};
/* hit: he lets go of it */{const h0=hurt;hurt=function(d,o){const a=profile.hp,r=h0(d,o);if(PHU.X&&profile.hp<a-.5&&(o&&o.big||d>=5))phuDrop();return r;};}
/* ---- every frame, after the camera and before the picture ---- */
{const a0=avatarUpdate;avatarUpdate=function(dt){phuTick(Math.min(dt,.05));a0(dt);const X=PHU.X;if(!X){eyesOff();return;}if(!X.C.recv)return;if(!fp.tp&&!(ZEN&&ZEN.k>0&&skTreeUp()))phuEyes(X,dt);else eyesOff();X.C.cord(Math.min(dt,.05));};
 /* he stands still while he takes it and puts it back; after that he goes as far as the cord lets him */
 const s0=fpStep;fpStep=function(dt,fw,st){const X=PHU.X;if(!X)return s0(dt,fw,st);if(X.k!=='hold'){return;}const was=fp.p.clone();s0(dt,fw,st);leash(X,was,dt);};
 const l0=lotCamWalk;lotCamWalk=function(dt,fw,st){const X=PHU.X;if(!X||!LOTCAM.on)return l0(dt,fw,st);if(X.k!=='hold')return true;const was=fp.p.clone(),r=l0(dt,fw,st);leash(X,was,dt);return r;};
 const leash=(X,was,dt)=>{if(PHU.X!==X||!itemAt(X.key))return;const c=wPos(X.key,_a).clone().normalize(),d=c.angleTo(fp.p)*R,l=LIM();X.tug=0;if(d>l&&d>c.angleTo(was)*R-1e-6){/* back onto the circle */const ax=V().crossVectors(c,fp.p).normalize();fp.p.copy(c).applyAxisAngle(ax,l/R).normalize();fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();X.tug=1;X.pt+=dt;if(X.pt>.5&&!X.hop){X.hop=1;jolt(X.C,1);snd('impact-medium-soft',{g:.4,rate:1.4});}if(X.pt>1.5)phuDrop();}else{X.pt=Math.max(0,X.pt-dt*2);if(X.pt<=0)X.hop=0;}};
 const f0=fpInteract;fpInteract=function(how){if(fp&&!dlg&&PHU.X){if(how!=='click')phuBack();return;}if(how!=='click'){const n=phuNear();if(n&&n.C.recv){phuTake(n);return;}}return f0(how);};
 const u0=updateBpTip0;let was='';updateBpTip0=function(el){const X=PHU.X,n=X?null:phuNear(),h=X?X.k==='hold'?'Hang up':'-':n?'Pick up':'';if(h){if(was!==h||!el.querySelector('.phu')){el.innerHTML=h==='-'?'<b class="phu">Telephone</b>':`<b class="phu">Telephone</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>${h}</span></div>`;was=h;}el.classList.add('on');return;}if(was){was='';el.innerHTML='';}return u0(el);};}
}
