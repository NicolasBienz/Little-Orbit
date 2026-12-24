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
function lhMake(k){const g=new THREE.Group(),M=c=>toonMat(c),add=(geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;};
  const wood=M('#8a5a32'),stoneM=M('#9b958c'),cord=M('#c9a35e');
  const haft=(a,b,r=.022)=>add(new THREE.CylinderGeometry(r*.9,r,b-a,10),wood,0,(a+b)/2,0);
  /* carried under the arm, on its edge */if(k==='hoverboard'){const b=boardMake({}).userData.board;b.position.set(.06,-.02,0);b.rotation.set(1.45,0,Math.PI/2);b.scale.setScalar(.8);g.add(b);return g;}
  if(k==='drill'){/* a jackhammer: how he holds it and rides it is 12s7 */const d=drillModel();g.add(d);g.userData.d=d;return g;}
  if(k==='axe'||k==='pickaxe'){const tpl=k==='axe'?AXE.tpl:(typeof PICK!=='undefined'?PICK.tpl:null);if(!tpl)return null;const c=axeClone(false,tpl);c.scale.setScalar(LH_SC);g.add(c);toolInk(c);g.userData.bend=toolBend(c);return g;}
  if(k==='hammer'){haft(-.1,.34);add(new THREE.BoxGeometry(.2,.1,.1),stoneM,.02,.34,0);add(new THREE.TorusGeometry(.026,.009,6,12),cord,0,.28,0).rotation.x=Math.PI/2;}
  else if(k==='hoe'){haft(-.12,.62);const b=add(new THREE.BoxGeometry(.03,.16,.12),M('#a19c93'),.07,.55,0);b.rotation.z=-.25;add(new THREE.BoxGeometry(.08,.03,.03),M('#a19c93'),.03,.62,0);}
  else if(k==='spear'){haft(-.35,.62,.018);const t=add(new THREE.ConeGeometry(.04,.17,7),stoneM,0,.7,0);t.scale.z=.45;add(new THREE.TorusGeometry(.022,.008,6,12),cord,0,.6,0).rotation.x=Math.PI/2;}
  else if(k==='sticks'){for(let i=0;i<3;i++){const s=add(new THREE.CylinderGeometry(.011,.014,.34,7),wood,(i-1)*.022,0,(i%2)*.012);s.rotation.z=(i-1)*.22;s.rotation.x=.12*(i-1);}}
  else if(k==='pebbles'){[[0,0,0,.045],[.05,-.01,.02,.035],[-.04,-.015,.03,.032]].forEach(([x,y,z,r],i)=>add(rockGeo(r,i+3),rockMat,x,y,z));}
  else if(k==='leaves'){for(let i=0;i<3;i++){const l=leafMesh();l.scale.setScalar(.3);l.rotation.set(-.3,i*1.1,(i-1)*.5);l.position.y=.1;g.add(l);}}
  else if(k==='rope'){for(let i=0;i<3;i++){const t=add(new THREE.TorusGeometry(.065-i*.006,.013,7,18),cord,0,i*.022-.02,0);t.rotation.x=Math.PI/2;}}
  else if(k==='appleseed'){const b=add(new THREE.SphereGeometry(.06,14,10),M('#b48a52'));b.scale.set(1,1.15,1);add(new THREE.CylinderGeometry(.02,.03,.03,10),M('#8f6a3a'),0,.075,0);
    const sp=add(new THREE.CylinderGeometry(.005,.005,.06,5),M('#4c9a3c'),0,.115,0);const lf=add(new THREE.SphereGeometry(.018,8,6),M('#5fbf48'),.018,.14,0);lf.scale.set(1.4,.4,.8);}
  else if(k==='wood'){const lg=add(new THREE.CylinderGeometry(.06,.065,.3,12),[M('#7a4c28'),M('#e3b57a'),M('#e3b57a')]);lg.rotation.z=Math.PI/2;}
  else if(k==='stone'){add(new THREE.BoxGeometry(.18,.09,.1),M('#a5a19a'));}
  else if(k==='food'){add(new THREE.SphereGeometry(.07,16,12),M('#e0382c'));add(new THREE.CylinderGeometry(.006,.008,.05,6),wood,0,.08,0);const lf=add(new THREE.SphereGeometry(.022,8,6),M('#4caa3a'),.025,.09,0);lf.scale.set(1.5,.35,.8);}
  else if(k==='computer'){add(new THREE.BoxGeometry(.22,.016,.15),M('#bfc6cf'));const sc=add(new THREE.BoxGeometry(.22,.15,.012),M('#bfc6cf'),0,.075,-.075);sc.rotation.x=-.25;
    const f=add(new THREE.PlaneGeometry(.19,.12),new THREE.MeshBasicMaterial({color:0x5ad1ff}),0,.075,-.067);f.rotation.x=-.25;}
  else if(k==='fabricator'){add(new THREE.BoxGeometry(.15,.12,.12),M('#7b8590'));const gr=add(new THREE.CylinderGeometry(.045,.045,.02,12),M('#f08a24'),0,.01,.07);gr.rotation.x=Math.PI/2;
    for(let i=0;i<8;i++){const t=add(new THREE.BoxGeometry(.018,.018,.02),M('#f08a24'),Math.cos(i*Math.PI/4)*.052,.01+Math.sin(i*Math.PI/4)*.052,.07);t.rotation.z=i*Math.PI/4;}}
  else return null;
  lhInk(g);g.scale.setScalar({hammer:1.5,hoe:1.25,spear:1.1}[k]||1.6);return g;}
/* what your own avatar holds and swings */
function lhLocal(){if(typeof fp==='undefined'||!fp||fp.dive||fp.inRocket||(typeof flight!=='undefined'&&flight)||(typeof WGUN!=='undefined'&&(wgShown())))return null;return heldItemTP();}
function lhLocalSwing(){for(const[k,C]of[['axe',typeof AXE!=='undefined'?AXE.chop:null],['pickaxe',typeof PICK!=='undefined'?PICK.mine:null]])if(C&&C.tp)return{kind:k,t:C.t,face:C.face||0,stuck:C.stuck};return null;}
function littleHeld(T,dt,st){const own=T===TOON.av,U=T.U;
  let k=st.held!==undefined?st.held:own?lhLocal():null;const off=(st.swim||st.sit||st.lie||st.trip!=null||(st.zen||0)>.25||st.roll!=null||T.swim>.4);if(off)k=null;
  if(petLittle(T,dt))k=null;
  if(typeof invaLittle==='function'&&invaLittle(T,dt,st))k=null;   /* digging in the inventory sack: nothing in his hand */
  if(typeof littleGun==='function'&&littleGun(T,st))k=null;   /* the water shot: his hand is a finger gun (12y) */
  const H=T.held||(T.held={k:null,o:null,set:{}});
  if(H.k!==k||(k&&!H.o)){if(H.o)H.o.visible=false;H.k=k;H.o=null;if(k){if(!H.set[k])H.set[k]=lhMake(k);H.o=H.set[k];if(H.o&&H.o.parent!==T.mov)T.mov.add(H.o);}}   /* a model still loading (null) is tried again next frame */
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
  if(LH_TOOL[k]){H.o.quaternion.copy(_lh.q.multiply(LH_REST));}
  else{/* small things sit in the palm, a little below the glove's middle, turned with the arm */H.o.quaternion.copy(_lh.q);H.o.position.add(_lh.p.set(0,-.12,.1).applyQuaternion(_lh.q));}}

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
  const H=new V3(0,1,0).applyQuaternion(q),B=(a,b)=>new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(a,b,new V3().crossVectors(a,b))),F=lhFists(T),shut=!!F&&w>.5&&wl>.6;
  for(let i=0;i<2;i++){const s=i?1:-1,a=C.arm[i],r=laNow(T,i),G=LWA.G.clone(),k=i?wl:w,m=at(i?K.L||LH_L:(K.R||0)*w,new V3());if(i)G.x*=-1;
    /* knuckles away from the shoulder, thumb towards the head of the tool */const g=m.clone().multiplyScalar(1/S);g.y+=.5;const f=g.clone().sub(r.S);f.y+=.10;f.addScaledVector(H,-f.dot(H)).normalize();const pl=i?new V3().crossVectors(f,H):new V3().crossVectors(H,f),qq=B(pl,f).multiply(B(new V3(-s,0,0),new V3(0,-1,0)).invert());
    a.Q.slerpQuaternions(r.Q,qq,k);let W;
    if(shut){const Fi=F[i];Fi.position.copy(m);Fi.quaternion.copy(B(H,f));W=LH_CUFF.clone();if(i)W.z*=-1;W.applyQuaternion(Fi.quaternion).multiplyScalar(1/S).add(g);}
    else{W=g.addScaledVector(pl,-.012).sub(G.applyQuaternion(a.Q));if(i)W.lerpVectors(r.W,W,k);}
    a.S.copy(r.S);const e=r.E;laReach(a,i,W,new V3(s*.8,-.7,-.35),null,a.Q);if(k<1)a.E.lerpVectors(e,a.E,k);}
  if(F)for(const x of F)x.visible=shut;U.uGun.value=shut?2:0;C.k=1;
  /* the smear behind the head */
  const sp=smearSpan(t,sw.stuck,K);if(sp){if(!T.smear){T.smear=smearMake(true);M.add(T.smear);}if(T.smear.parent!==M)M.add(T.smear);const pts=[],bb=bq.clone();
    for(let i=0;i<=12;i++){const Q=axePose(K,sp[0]+(sp[1]-sp[0])*i/12,_ls.P2,false),pp=cyl(Q.p,new V3()),v=bentPt(K.hd||.36,Q.bend,new V3()).multiplyScalar(sc);v.x*=Q.sx;v.y*=Q.sy;pts.push(v.applyQuaternion(bb.clone().multiply(Q.q)).add(pp));}
    M.updateMatrix();T.root.updateWorldMatrix(true,false);const eye=camera.position.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(T.root.matrixWorld,M.matrix).invert());smearSet(T.smear,pts,eye,.08*S*(K.sw||1),.011*S);}}
