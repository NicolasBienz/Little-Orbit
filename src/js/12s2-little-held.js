/* ---------- what Little holds, seen from outside (third person, and later other players) ----------
   Called at the end of littleAnim. The item comes from st.held (an inventory key) when the caller gives one: other players'
   avatars will pass theirs. For your own avatar (TOON.av) it is what's in your hand (heldItem). A swing likewise comes from
   st.swing {kind:'axe'|'pickaxe', t, face, stuck} or, for your own avatar, from AXE.chop / PICK.mine started in third person.
   His right glove (the hanging one, aPart 3) is placed in JS with the same arm maths as the vertex shader (littleHandR), so the
   item sits in the glove whatever the arm is doing. Items are children of T.mov: they bounce, lean and squash with him.
   Held models: origin at the grip, +y along the handle towards the head, +x the way the edge faces. */
const LH_GLOVE=[-.244,.295,-.143];   /* centre of his right glove (model units), measured on the model */
const LH_SC=1.85;   /* he is big-handed: tools drawn at cartoon size so they read at third-person distance */
const LH_TOOL={axe:1,pickaxe:1,hammer:1,hoe:1,spear:1};
/* swing keys for his straight rubber-hose arm: p = (raise out to the side uAbR, swing forward uPiR, 0); q = the tool's
   orientation in his own space (H haft, E edge), the same as the classic character's third-person keys (12c, 12f) */
const LH_AXE={idle:vk([0,0,0],[0,.82,.57],[0,-.57,.82]),
  up:sk(108,34,[1.15,.12,0],AX_DIR,1),       // drawn back on his right, arm out to the side
  hit:sk(4,8,[-.12,1.3,0],AX_DIR,1),         // round in front of him, the edge travelling to his left
  thru:sk(-60,6,[-.5,1.12,0],AX_DIR,1),      // on across to his left
  back:sk(34,30,[.1,1.05,0],AX_DIR,1),
  L:{idle:[0,0],up:[-.85,1.15],hit:[-.55,1.25],thru:[-.1,1.0],back:[-.5,1.1]}};   /* his left hand reaches across for the handle too: (raise to the side, swing forward) */
const LH_PICK={idle:vk([0,0,0],[0,.82,.57],[0,-.57,.82]),
  up:sk(66,66,[.75,1.9,0],PK_DIR,1),         // up over his right shoulder
  hit:sk(2,-22,[-.12,1.02,0],PK_DIR,1),      // down in front, point first
  thru:sk(-34,-44,[-.4,.8,0],PK_DIR,1),back:sk(26,14,[.05,1.05,0],PK_DIR,1),
  L:{idle:[0,0],up:[-.6,1.75],hit:[-.5,1.0],thru:[-.15,.75],back:[-.5,1.0]}};
/* how a tool sits in the hanging hand (relative to the arm): handle up and a little forward, edge forward */
const LH_REST=axeQ(new V3(0,.6,.8),new V3(0,-.8,.6));
const _lh={q:new THREE.Quaternion(),qa:new THREE.Quaternion(),qb:new THREE.Quaternion(),e:new THREE.Euler(),x:new V3(1,0,0),z:new V3(0,0,1),p:new V3(),P:{p:new V3(),q:new THREE.Quaternion()}};
/* the right glove's centre after the shader's arm motion, in T.mov's space (metres), and the arm's rotation */
function littleHandR(T,out,q){const U=T.U,S=LITTLE.S,ph=U.uPh.value,amp=U.uAmp.value,walk=amp*(1-U.uSit.value),s=Math.sin(ph),bob=.1*Math.sin(2*ph);
  const J=U.uJump.value,jv=U.uJv.value,jr=Math.min(1,Math.max(0,jv))*J,jf=Math.min(1,Math.max(0,-jv*1.4))*J;
  let[x,y,z]=LH_GLOVE;{const a=-U.uWrs.value.x*(U.uWl.value>0?1:0),dx=x+.225,dy=y-.392;x=-.225+dx*Math.cos(a)-dy*Math.sin(a);y=.392+dx*Math.sin(a)+dy*Math.cos(a);}const th=-U.uAbR.value-(.12+bob)*walk-(2.5*jr+1.9*jf+.25*jf*Math.sin(U.uT.value*21));
  /* the elbow bend first (the shader's eR, about the elbow at the top of the glove's cuff) */
  const eR=.3*walk+1.15*U.uRun.value*amp+.35*Math.max(0,U.uPiR.value)+.2*U.uSwim.value+U.uElb.value.x;{const ey=y-.415,ez=z+.143,a=-eR;y=.415+ey*Math.cos(a)-ez*Math.sin(a);z=-.143+ey*Math.sin(a)+ez*Math.cos(a);}
  {const dx=x+.15,dy=y-.56;x=-.15+dx*Math.cos(th)-dy*Math.sin(th);y=.56+dx*Math.sin(th)+dy*Math.cos(th);}
  const rx=a=>{const yy=y-.56,zz=z;y=.56+yy*Math.cos(a)-zz*Math.sin(a);z=yy*Math.sin(a)+zz*Math.cos(a);};
  const pr=U.uRun.value*amp*(1.1*s-.25),pi=U.uPiR.value;
  rx(-pr);rx(-pi);
  out.set(x,y,z);if(U.uWl.value>0)littleUb(U,out);out.multiplyScalar(S);out.y-=.5*S;
  if(q){q.setFromAxisAngle(_lh.x,-eR);_lh.qa.setFromAxisAngle(_lh.z,th);q.premultiply(_lh.qa);_lh.qa.setFromAxisAngle(_lh.x,-pr-pi);q.premultiply(_lh.qa);if(U.uWl.value>0)q.premultiply(littleUbQ(U));}
  return out;}
/* the models, one set per avatar (built when first held) */
function lhInk(g){g.updateMatrixWorld(true);toolInk(g);return g;}
function lhMake(k){const g=new THREE.Group(),M=c=>toonMat(c),add=(geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;};
  const wood=M('#8a5a32'),stoneM=M('#9b958c'),cord=M('#c9a35e');
  const haft=(a,b,r=.022)=>add(new THREE.CylinderGeometry(r*.9,r,b-a,10),wood,0,(a+b)/2,0);
  /* carried under the arm, on its edge */if(k==='hoverboard'){const b=boardMake({}).userData.board;b.position.set(.06,-.02,0);b.rotation.set(1.45,0,Math.PI/2);b.scale.setScalar(.8);g.add(b);return g;}
  if(k==='drill'){const d=drillModel();d.scale.setScalar(1.5);g.add(d);g.userData.bit=d.userData.bit;return g;}
  if(k==='axe'||k==='pickaxe'){const tpl=k==='axe'?AXE.tpl:(typeof PICK!=='undefined'?PICK.tpl:null);if(!tpl)return null;const c=axeClone(false,tpl);c.scale.setScalar(LH_SC);g.add(c);toolInk(c);return g;}
  if(k==='hammer'){haft(-.1,.34);add(new THREE.BoxGeometry(.2,.1,.1),stoneM,.02,.34,0);add(new THREE.TorusGeometry(.026,.009,6,12),cord,0,.28,0).rotation.x=Math.PI/2;}
  else if(k==='hoe'){haft(-.12,.62);const b=add(new THREE.BoxGeometry(.03,.16,.12),M('#a19c93'),.07,.55,0);b.rotation.z=-.25;add(new THREE.BoxGeometry(.08,.03,.03),M('#a19c93'),.03,.62,0);}
  else if(k==='spear'){haft(-.35,.62,.018);const t=add(new THREE.ConeGeometry(.04,.17,7),stoneM,0,.7,0);t.scale.z=.45;add(new THREE.TorusGeometry(.022,.008,6,12),cord,0,.6,0).rotation.x=Math.PI/2;}
  else if(k==='sticks'){for(let i=0;i<3;i++){const s=add(new THREE.CylinderGeometry(.011,.014,.34,7),wood,(i-1)*.022,0,(i%2)*.012);s.rotation.z=(i-1)*.22;s.rotation.x=.12*(i-1);}}
  else if(k==='pebbles'){[[0,0,0,.045],[.05,-.01,.02,.035],[-.04,-.015,.03,.032]].forEach(([x,y,z,r],i)=>add(rockGeo(r,i+3),rockMat,x,y,z));}
  else if(k==='leaves'){for(let i=0;i<3;i++){const l=leafMesh();l.scale.setScalar(.3);l.rotation.set(-.3,i*1.1,(i-1)*.5);l.position.y=.1;g.add(l);}}
  else if(k==='rope'){for(let i=0;i<3;i++){const t=add(new THREE.TorusGeometry(.065-i*.006,.013,7,18),cord,0,i*.022-.02,0);t.rotation.x=Math.PI/2;}}
  else if(k==='appleseed'){const b=add(new THREE.SphereGeometry(.06,14,10),M('#b48a52'));b.scale.set(1,1.15,1);add(new THREE.CylinderGeometry(.02,.03,.03,10),M('#8f6a3a'),0,.075,0);
    const sp=add(new THREE.CylinderGeometry(.005,.005,.06,5),M('#4c9a3c'),0,.115,0);const lf=add(new THREE.SphereGeometry(.018,8,6),M('#5fbf48'),.018,.14,0);lf.scale.set(1.4,.4,.8);}
  else if(k==='birdseed'){const b=add(new THREE.SphereGeometry(.075,14,10),M('#e8d9b0'));b.scale.set(1,1.2,.9);add(new THREE.CylinderGeometry(.025,.035,.03,10),M('#c9b78a'),0,.095,0);
    const f=add(new THREE.CylinderGeometry(.03,.03,.012,14),M('#f6c624'),0,.02,.068);f.rotation.x=Math.PI/2;const c=add(new THREE.CylinderGeometry(.013,.013,.014,10),M('#6b4220'),0,.02,.074);c.rotation.x=Math.PI/2;}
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
function lhLocal(){if(typeof fp==='undefined'||!fp||fp.dive||fp.inRocket||(typeof flight!=='undefined'&&flight)||(typeof WGUN!=='undefined'&&(WGUN.out>.02)))return null;return heldItemTP();}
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
  if(sw&&sw.kind===k&&sw.t!=null&&sw.t<CH.dur){const K=k==='pickaxe'?LH_PICK:LH_AXE;littleHandR(T,_lh.p,_lh.qb);
    K.idle.p.set(U.uAbR.value,U.uPiR.value,0);K.idle.q.copy(_lh.qb).multiply(LH_REST);
    const P=axePose(K,sw.t,_lh.P,sw.stuck);U.uAbR.value=P.p.x;U.uPiR.value=P.p.y;T.mov.rotation.y+=P.tw*.8;T.mov.rotation.x+=P.ln*.5;
    /* the left arm: from hanging to the handle and back (uAbX is on top of the right arm's raise, which the shader gives both) */
    {const pl0=U.uPiL.value,a=K.L[P.A],b=K.L[P.B],w=P.A==='idle'?P.k:P.B==='idle'?1-P.k:1;U.uAbX.value=a[0]+(b[0]-a[0])*P.k-P.p.x*w;U.uPiL.value=pl0*(1-w)+(a[1]+(b[1]-a[1])*P.k);}T.root.rotation.y=sw.face||0;T.lhq=P.q;}
  else{T.lhq=null;U.uAbX.value=T.wlX||0;if(own&&Math.abs(T.root.rotation.y)>1e-4)T.root.rotation.y*=.8;}
  if(!H.o)return;H.o.visible=true;
  /* riding a wall takes both hands: what he holds is put away as he catches it, and comes back out after */
  {const u=H.o.userData;if(u.s0==null)u.s0=H.o.scale.x;const e=T.wl?1-wrSS(0,.7,T.wl.k):1;H.o.scale.setScalar(u.s0*Math.max(e,1e-3));if(e<.02)H.o.visible=false;}
  littleHandR(T,H.o.position,_lh.q);
  if(LH_TOOL[k]){H.o.quaternion.copy(T.lhq||_lh.q.multiply(LH_REST));}
  else{/* small things sit in the palm, a little below the glove's middle, turned with the arm */H.o.quaternion.copy(_lh.q);H.o.position.add(_lh.p.set(0,-.12,.1).applyQuaternion(_lh.q));}}
