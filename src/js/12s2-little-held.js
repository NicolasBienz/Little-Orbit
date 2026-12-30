/* ---------- what Little holds, seen from outside (third person, and later other players) ----------
   Called at the end of littleAnim. The item comes from st.held (an inventory key) when the caller gives one: other players'
   avatars will pass theirs. For your own avatar (TOON.av) it is what's in your hand (heldItem). A swing likewise comes from
   st.swing {kind:'axe'|'pickaxe', t, face, stuck} or, for your own avatar, from AXE.chop / PICK.mine started in third person.
   His right glove (the hanging one, aPart 3) is placed from the same arm the shader draws (littleHandR, laNow in 12s1), so the
   item sits in the glove whatever the arm is doing. Items are children of T.mov: they bounce, lean and squash with him.
   Held models: origin at the grip, +y along the handle towards the head, +x the way the edge faces. */
const LH_GLOVE=[-.244,.295,-.143];   /* centre of his right glove (model units), measured on the model */
const LH_SC=1.85;   /* he is big-handed: tools drawn at cartoon size so they read at third-person distance */
const LH_TOOL={axe:1,pickaxe:1,hammer:1,hoe:1,spear:1};
/* swing keys: where his right fist is, seen from above round the middle of him: p = (degrees round from straight ahead, + = his right; how far out;
   how high; all but the angle in his heights), and the tool's direction and edge as for the classic character (12c, 12f). Both are the way HE faces,
   whatever his body does under them: it coils and unwinds (SW_TW) and the rubber arms reach for the handle (lhSwing) */
const LH_AXE={cyl:1,idle:vk([0,0,0],[0,.82,.57],[0,-.57,.82]),
  up:sk(98,46,[70,.33,.50],AX_DIR,1),
  cock:sk(150,38,[92,.35,.56],AX_DIR,1),     // wound right round behind him
  hit:sk(6,6,[8,.36,.46],AX_DIR,1),          // out in front, the edge travelling to his left
  thru:sk(-118,16,[-72,.33,.50],AX_DIR,1),   // and on round to his left, past his shoulder
  back:sk(36,34,[30,.31,.47],AX_DIR,1)};
const LH_PICK={cyl:1,idle:vk([0,0,0],[0,.82,.57],[0,-.57,.82]),
  up:sk(66,68,[58,.33,.58],PK_DIR,1),        // up over his right shoulder
  cock:sk(120,74,[80,.33,.68],PK_DIR,1),
  hit:sk(4,-20,[6,.35,.42],PK_DIR,1),        // down across in front, point first
  thru:sk(-84,-34,[-58,.33,.38],PK_DIR,1),back:sk(30,24,[26,.31,.45],PK_DIR,1)};
/* how a tool sits in the hanging hand (relative to the arm): handle up and a little forward, edge forward */
const LH_REST=axeQ(new V3(0,.6,.8),new V3(0,-.8,.6));
const _lh={q:new THREE.Quaternion(),qa:new THREE.Quaternion(),qb:new THREE.Quaternion(),e:new THREE.Euler(),x:new V3(1,0,0),z:new V3(0,0,1),p:new V3(),P:{p:new V3(),q:new THREE.Quaternion()}};
/* the right glove's centre after the shader's arm motion, in T.mov's space (metres), and the arm's rotation */
function littleHandR(T,out,q){const S=LITTLE.S,o=laNow(T,0);out.fromArray(LH_GLOVE).sub(LWA.W).applyQuaternion(o.Q).add(o.W).multiplyScalar(S);out.y-=.5*S;if(q)q.copy(o.Q);return out;}
/* the models, one set per avatar (built when first held) */
function lhInk(g){g.updateMatrixWorld(true);toolInk(g);return g;}
/* the thing k as he holds it, or null. The drill here; the rest are added by whoever makes them (12s5, 12v3, 12v4, 12v5, 13zx-nature, 13zx-tools6) */
function lhMake(k){if(k!=='drill')return null;/* a jackhammer: how he holds it and rides it is 12s7 */const g=new THREE.Group(),d=drillModel();g.add(d);g.userData.d=d;return g;}
/* what your own avatar holds and swings */
function lhLocal(){if(typeof fp==='undefined'||!fp||fp.dive||fp.inRocket||(typeof flight!=='undefined'&&flight)||(typeof WGUN!=='undefined'&&(wgShown())))return null;return heldItemTP();}
function lhLocalSwing(){for(const[k,C]of[['axe',typeof AXE!=='undefined'?AXE.chop:null],['pickaxe',typeof PICK!=='undefined'?PICK.mine:null]])if(C&&C.tp)return{kind:k,t:C.t,face:C.face||0,stuck:C.stuck};return null;}
function littleHeld(T,dt,st){const own=T===TOON.av,U=T.U;if(T.lhF){/* last frame's closed hand */T.lhF=0;if(U.uGun.value===1)U.uGun.value=0;if(T.fists)T.fists[0].visible=false;if(T.swC)T.swC.k=0;}
  let k=st.held!==undefined?st.held:own?lhLocal():null;/* swimming he puts his tool away, but a strike takes it out */const s_=st.swim||T.swim>.4?(st.swing!==undefined?st.swing:own?lhLocalSwing():null):null,swimSw=!!(s_&&LH_TOOL[k]&&s_.kind===k&&s_.t!=null&&s_.t<CH.dur);const off=(st.swim&&!swimSw||st.sit||st.lie||st.trip!=null||(st.zen||0)>.25||st.roll!=null||T.swim>.4&&!swimSw);if(off)k=null;
  if(petLittle(T,dt))k=null;
  if(typeof invaLittle==='function'&&invaLittle(T,dt,st))k=null;   /* digging in the inventory sack: nothing in his hand */
  if(typeof littleGun==='function'&&littleGun(T,st))k=null;   /* the water shot: his hand is a finger gun (12y) */
  const H=T.held||(T.held={k:null,o:null,set:{}});
  if(H.k!==k||(k&&!H.o)){if(H.o)H.o.visible=false;H.k=k;H.o=null;if(k){if(!H.set[k])H.set[k]=snwOff(lhMake(k));/* free of snow (13e3) from the start: done later its shader is built twice */H.o=H.set[k];if(H.o&&H.o.parent!==T.mov)T.mov.add(H.o);}}   /* a model still loading (null) is tried again next frame */
  /* a swing: the arm (uAbR/uPiR), a twist of his whole body, facing what he hits */
  const sw=k?(st.swing!==undefined?st.swing:own?lhLocalSwing():null):null;
  const swinging=!!(sw&&sw.kind===k&&sw.t!=null&&sw.t<CH.dur&&H.o);if(T.smear)T.smear.visible=false;
  if(!swinging){T.lhq=null;if(T.swC&&T.swC.k){T.swC.k=0;if(U.uGun.value===2)U.uGun.value=0;if(T.fists)for(const x of T.fists)x.visible=false;}if(H.o&&H.o.userData.bend)H.o.userData.bend.value=0;U.uAbX.value=T.wlX||0;if(own&&Math.abs(T.root.rotation.y)>1e-4)T.root.rotation.y*=.8;}
  else{T.lhq=1;U.uAbX.value=0;T.root.rotation.y=sw.face||0;}
  if(T.arm)T.arm[0].hk=0;if(!H.o)return;H.o.visible=true;
  /* riding a wall takes both hands: what he holds is put away as he catches it, and comes back out after */
  {const u=H.o.userData;if(u.s0==null)u.s0=H.o.scale.x;const e=T.wl?1-wrSS(0,.7,T.wl.k):1;H.o.scale.setScalar(u.s0*Math.max(e,1e-3));if(e<.02)H.o.visible=false;}
  /* walking or running with a tool: its head stays up in front of him, well out to his right, and only nods with the arm, so it never comes near his face;
     his wrist turns to keep it there (the arm swings as it always does) */
  {const a=T.arm[0],w=LH_TOOL[k]&&!T.lhq?Math.min(1,U.uAmp.value*1.6+T.air):0;a.hk=w;if(w>0){const n=.22*Math.sin(T.ph)*U.uAmp.value;a.hq=axeQ(new V3(-.62,.62+n,.62-n).normalize(),new V3(-.30,-.62,.72).normalize()).clone().multiply(LH_REST.clone().invert());}}
  if(swinging){lhSwing(T,H.o,k==='pickaxe'?LH_PICK:LH_AXE,sw);return;}{const u=H.o.userData;if(u.sw){u.sw=0;H.o.scale.set(H.o.scale.x,H.o.scale.x,H.o.scale.x);}}
  littleHandR(T,H.o.position,_lh.q);
  if(LH_TOOL[k]){H.o.quaternion.copy(_lh.q.multiply(LH_REST));if(H.o.visible)lhShut(T,H.o);}
  else{/* small things sit in the palm, a little below the glove's middle, turned with the arm */H.o.quaternion.copy(_lh.q);H.o.position.add(_lh.p.set(0,-.12,.1).applyQuaternion(_lh.q));}}

/* a tool he carries: his right hand is shut round its handle (the fist, his own open glove hidden: uGun 1), knuckles away from his wrist */
function lhShut(T,o){const F=lhFists(T),S=LITTLE.S;if(!F||T.wl)return;const C=T.swC||(T.swC={k:0,arm:[laNew(),laNew()]}),r=laNow(T,0),l=laNow(T,1),a=C.arm[0],b=C.arm[1],m=o.position,g=m.clone().multiplyScalar(1/S);g.y+=.5;
  const H=new V3(0,1,0).applyQuaternion(o.quaternion),f=g.clone().sub(r.W);f.addScaledVector(H,-f.dot(H)).normalize();const B=(x,y)=>new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,new V3().crossVectors(x,y))),G=F[0];
  G.position.copy(m);G.quaternion.copy(B(H,f));G.visible=true;F[1].visible=false;for(const n of['S','E','W'])b[n].copy(l[n]);b.Q.copy(l.Q);
  const W=LH_CUFF.clone().applyQuaternion(G.quaternion).multiplyScalar(1/S).add(g),q=B(new V3().crossVectors(H,f),f).multiply(B(new V3(1,0,0),new V3(0,-1,0)).invert());a.S.copy(r.S);laReach(a,0,W,new V3(-.8,-.7,-.35),null,q);C.k=1;T.U.uGun.value=1;T.lhF=1;}
/* his two fists: right hand, then its mirror image. The handle runs along x through the hole (FIST_AT, 12s5), thumb at +x, knuckles +y */
const LH_FS=1.12,LH_CUFF=new V3();
function lhFists(T){if(T.fists)return T.fists;if(!DRILL.fist||typeof FIST_AT==='undefined')return null;const g0=T.mov.userData.fistG||(T.mov.userData.fistG=DRILL.fist.clone().translate(-FIST_AT.hole.x,-FIST_AT.hole.y,-FIST_AT.hole.z).scale(LH_FS,LH_FS,LH_FS));LH_CUFF.copy(LH_CUFF0).sub(FIST_AT.hole).multiplyScalar(LH_FS);
  const m=new THREE.MeshStandardMaterial({color:0xf4f0ea,roughness:.6,metalness:0,envMapIntensity:.3,side:THREE.DoubleSide}),k=TOOL_INK.clone();k.uniforms.uW.value=.0055;
  return T.fists=[0,1].map(i=>{const g=new THREE.Group(),M=new THREE.Group(),h=new THREE.Mesh(g0,m),n=new THREE.Mesh(g0,k);if(i){M.scale.z=-1;}n.userData.ink=1;h.castShadow=true;h.frustumCulled=n.frustumCulled=false;M.add(h,n);heroWear(M);g.add(M);g.visible=false;T.mov.add(g);return g;});}
const LH_CUFF0=new V3(.018,-.098,-.055);
/* ---------- a swing in his hands ----------
   The tool goes along its keys (12c's axePose, in the frame of the way he faces); his body coils to the right, crouching, then whips round to the left,
   stretching, and settles; and both his arms are worked out from the handle, not the other way round: fists closed on it (as on the drill, 12s7), the
   right one at the grip, the left just below, so neither can leave it. T.swC holds the two arms while it lasts (k 1) */
{const n0=laNow;laNow=function(T,i){const o=n0(T,i),c=T.swC;if(c&&c.k>0){const a=c.arm[i];for(const n of['S','E','W'])o[n].copy(a[n]);o.Q.copy(a.Q);}return o;};}
const LH_L=-.105;   /* where his left fist holds the handle, below the right (tool units) */
const _ls={P:{p:new V3(),q:new THREE.Quaternion()},P2:{p:new V3(),q:new THREE.Quaternion()},y:new V3(0,1,0),h:new V3()};
function lhSwing(T,o,K,sw){const U=T.U,S=LITTLE.S,M=T.mov,t=sw.t,C=T.swC||(T.swC={k:0,arm:[laNew(),laNew()]}),x0=LITTLE_X0;C.k=0;
  /* rest: the hanging hand and the tool in it, as cylinder keys round the middle of him */
  littleHandR(T,_lh.p,_lh.qb);const ix=_lh.p.x/S-x0,iz=_lh.p.z/S+.05,f0=Math.atan2(-ix,iz)/D2R;K.idle.p.set(f0,Math.hypot(ix,iz),_lh.p.y/S+.5);K.idle.q.copy(_lh.qb).multiply(LH_REST);
  const P=axePose(K,t,_ls.P,sw.stuck),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);},w=Math.min(sw.from?1:ss(0,.10,t),1-ss(CH.dur-.17,CH.dur,t)),wl=Math.min(sw.from?1:ss(.02,.15,t),1-ss(CH.dur-.25,CH.dur-.05,t));
  /* the body: part of the turn is all of him, the rest his chest against his hips; leaning away, then into it */
  const yaw=P.tw*.42,cr=P.cr*1.25,my=M.scale.y;U.uTw.value=U.uTw.value*(1-w)+P.tw*.62;M.rotation.y+=yaw;M.rotation.x+=P.ln*.8;M.rotation.z+=-P.tw*.15;
  M.scale.y*=1-.11*cr;M.scale.x*=1+.055*cr;M.scale.z*=1+.055*cr;M.position.y+=.5*S*(M.scale.y-my);M.position.x+=(P.tw*.05+P.shv*.004)*S;
  U.uYaw.value-=yaw*.8;T.head.rotation.y-=yaw*.8;/* he keeps his eyes on it */
  /* from the way he faces to his own turned body */const bq=_lh.qa.setFromAxisAngle(_ls.y,-yaw);
  const cyl=(p,out)=>{const a=p.x*D2R;return out.set(-Math.sin(a)*p.y,p.z-.5,Math.cos(a)*p.y).applyQuaternion(bq).add(_ls.h.set(x0,0,-.05)).multiplyScalar(S);};
  const sc=o.userData.s0*(K.sc||LH_SC);
  const pos=cyl(P.p,_lh.p),q=_lh.q.copy(bq).multiply(P.q);
  const at=(y,out)=>{bentPt(y,P.bend,out).multiplyScalar(sc);out.x*=P.sx;out.y*=P.sy;return out.applyQuaternion(q).add(pos);};
  if(sw.stuck&&P.A==='hit'&&P.B==='hit'){/* the head stays where it bit, the handle shakes about it */const h=new V3(0,.36*sc,0).applyQuaternion(q).add(pos);q.multiply(new THREE.Quaternion().setFromAxisAngle(_lh.z,P.wob*.8));pos.add(h.sub(at(.36,new V3())));}
  /* while he's only just taking or letting go of it, it's still in the palm of the hanging hand */
  if(w<1){littleHandR(T,_ls.h);pos.lerp(_ls.h,1-w);}
  o.position.copy(pos);o.quaternion.copy(q);o.scale.set(o.userData.s0*P.sx,o.userData.s0*P.sy,o.userData.s0);o.userData.sw=1;if(o.userData.bend)o.userData.bend.value=P.bend;
  /* the arms: each worked out from where its fist is on the handle. Closed, his gloves are the user's fist (as on the drill), his own open ones hidden (uGun 2) */
  const H=new V3(0,1,0).applyQuaternion(q),B=(a,b)=>new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(a,b,new V3().crossVectors(a,b))),F=lhFists(T),shut=[!!F,!!F&&wl>.6];/* the right one is shut already as he carries it (lhShut) */
  for(let i=0;i<2;i++){const s=i?1:-1,a=C.arm[i],r=laNow(T,i),G=LWA.G.clone(),k=i?wl:w,m=at(i?K.L||LH_L:(K.R||0)*w,new V3());if(i)G.x*=-1;
    /* knuckles away from the shoulder, thumb towards the head of the tool */const g=m.clone().multiplyScalar(1/S);g.y+=.5;const f=g.clone().sub(r.S);f.y+=.10;f.addScaledVector(H,-f.dot(H)).normalize();const pl=i?new V3().crossVectors(f,H):new V3().crossVectors(H,f),qq=B(pl,f).multiply(B(new V3(-s,0,0),new V3(0,-1,0)).invert());
    a.Q.slerpQuaternions(r.Q,qq,k);let W;
    if(shut[i]){const Fi=F[i];Fi.position.copy(m);Fi.quaternion.copy(B(H,f));W=LH_CUFF.clone();if(i)W.z*=-1;W.applyQuaternion(Fi.quaternion).multiplyScalar(1/S).add(g);}
    else{W=g.addScaledVector(pl,-.012).sub(G.applyQuaternion(a.Q));if(i)W.lerpVectors(r.W,W,k);}
    a.S.copy(r.S);const e=r.E;laReach(a,i,W,new V3(s*.8,-.7,-.35),null,a.Q);if(k<1)a.E.lerpVectors(e,a.E,k);}
  if(F){F[0].visible=shut[0];F[1].visible=shut[1];}U.uGun.value=shut[1]?2:shut[0]?1:0;if(U.uGun.value===1)T.lhF=1;C.k=1;
  /* the smear behind the head */
  const sp=smearSpan(t,sw.stuck,K);if(sp){if(!T.smear){T.smear=smearMake(true);M.add(T.smear);}if(T.smear.parent!==M)M.add(T.smear);const pts=[],bb=bq.clone();
    for(let i=0;i<=12;i++){const Q=axePose(K,sp[0]+(sp[1]-sp[0])*i/12,_ls.P2,false),pp=cyl(Q.p,new V3()),v=bentPt(K.hd||.36,Q.bend,new V3()).multiplyScalar(sc);v.x*=Q.sx;v.y*=Q.sy;pts.push(v.applyQuaternion(bb.clone().multiply(Q.q)).add(pp));}
    M.updateMatrix();T.root.updateWorldMatrix(true,false);const eye=camera.position.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(T.root.matrixWorld,M.matrix).invert());smearSet(T.smear,pts,eye,.08*S*(K.sw||1),.011*S);}}
