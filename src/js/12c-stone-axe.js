/* ---------- the stone axe: modelled in Blender (blender/make_axe.py -> models/axe.glb) ----------
   A branch haft split at the top, a knapped flint head pushed through the split, and twisted plant-fibre rope lashed
   below, across (figure-eight) and above it. The rope is one continuous tube stored in wrapping order, so the crafting
   animation reveals it along its length and it really wraps on.
   Pivot = the grip. Model axes (three.js): haft +Y, blade edge +X, flat of the blade facing ±Z. */
const AXE={tpl:null,vm:null,tp:null,chop:null,shake:0,notches:new Map(),fx:[]};
{const el=document.getElementById('model-axe');
  if(el){const bin=atob(el.textContent.trim()),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
    const ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);
    ld.parse(u8.buffer,'',gl=>{const sc=gl.scene;
      sc.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;const m=o.material;if(m)m.envMapIntensity=.6;}});
      /* the rope gets its own pivot on the haft axis, so the crafting animation can loosen and cinch it */
      const rope=sc.getObjectByName('Rope'),root=rope.parent,piv=new THREE.Group();piv.name='RopePivot';root.add(piv);piv.add(rope);
      AXE.tpl=sc;axeReady();},err=>console.warn('axe',err));}}
function axeClone(ownRope,tpl=AXE.tpl){const c=tpl.clone(true);if(ownRope){const r=c.getObjectByName('Rope');r.geometry=r.geometry.clone();}
  c.userData.stone=c.getObjectByName('StoneHead');c.userData.stone0=c.userData.stone.position.clone();c.userData.rope=c.getObjectByName('Rope');c.userData.piv=c.getObjectByName('RopePivot');return c;}
function axeReady(){
  /* first person: swap the old stand-in in the tool slot for the real axe */
  const g=toolVM.axe;g.clear();g.scale.setScalar(1);const a=axeClone();a.scale.setScalar(.6);g.add(a);AXE.vm=g;
  a.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.depthWrite=true;}});
  /* third person: carried in the right hand of your character */
  AXE.tp=axeClone();AXE.tp.scale.setScalar(1.05);AXE.tp.visible=false;
  toolInk(AXE.tp);   /* third person: a shell outline. First person gets a real silhouette outline (toolOutlinePass) */
  if(typeof iconFor==='function')try{iconFor(ITEM_BY.axe);}catch(e){}}

/* cartoon ink outline round a held tool.
   Third person (small on screen): a slightly fatter copy of each part with only its back faces drawn. Its normals are
   smoothed across the tool's hard edges first, so the shell stays closed (no gaps at the corners).
   First person: a true silhouette line (toolOutlinePass): the tool and the gloves are drawn into a mask, and ink goes only
   on background pixels next to the tool's edge, so it hugs the outline with no gap and never covers the tool or the gloves */
const TOOL_INK=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uW:{value:.0055}},
  vertexShader:`uniform float uW;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*uW,1.);}`,fragmentShader:`void main(){gl_FragColor=vec4(.07,.05,.04,1.);}`});
const TOOL_INK_W=.006;   // in the tool model's own units (the axe is about .62 long)
function toolInk(root){const ms=[];root.traverse(o=>{if(o.isMesh&&!o.userData.ink&&!o.userData.fpHand&&!/^(Rope|Twig)/.test(o.name))ms.push(o);});root.updateMatrixWorld(true);   // the thin rope and twig stay un-inked
  const rs=new V3().setFromMatrixScale(root.matrixWorld).x;
  for(const m of ms){const ps=new V3().setFromMatrixScale(m.matrixWorld).x/rs,mt=TOOL_INK.clone();mt.uniforms.uW.value=TOOL_INK_W/ps;
    const g=new THREE.BufferGeometry();g.setAttribute('position',m.geometry.attributes.position);if(m.geometry.index)g.setIndex(m.geometry.index);smoothSeamNormals(g);
    const k=new THREE.Mesh(g,mt);k.userData.ink=1;k.frustumCulled=false;k.castShadow=false;m.add(k);}}
const TO={rt:null,mA:new THREE.MeshBasicMaterial({color:0xff0000}),mH:new THREE.MeshBasicMaterial({color:0x00ff00}),sz:new THREE.Vector2(),cc:new THREE.Color(),
  cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1),scene:new THREE.Scene(),mat:new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,
  uniforms:{tM:{value:null},px:{value:new THREE.Vector2()},r:{value:3}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`uniform sampler2D tM;uniform vec2 px;uniform float r;varying vec2 vUv;
    void main(){vec4 c=texture2D(tM,vUv);if(c.r>.02||c.g>.5)discard;float h=0.;
      for(int i=0;i<24;i++){float a=float(i)*.2618;vec2 o=vec2(cos(a),sin(a))*px;h=max(h,texture2D(tM,vUv+o*r).r);h=max(h,texture2D(tM,vUv+o*r*.6).r);h=max(h,texture2D(tM,vUv+o*r*.3).r);}
      if(h<.05)discard;gl_FragColor=vec4(.07,.05,.04,smoothstep(.05,.6,h));}`})};
TO.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),TO.mat));
function toolOutlinePass(){const g=typeof AXE!=='undefined'&&AXE.vm&&AXE.vm.visible?AXE.vm:typeof PICK!=='undefined'&&PICK.vm&&PICK.vm.visible?PICK.vm:null;if(!g)return;
  renderer.getDrawingBufferSize(TO.sz);if(!TO.rt||TO.rt.width!==TO.sz.x||TO.rt.height!==TO.sz.y){if(TO.rt)TO.rt.dispose();TO.rt=new THREE.WebGLRenderTarget(TO.sz.x,TO.sz.y);}
  /* the mask: the tool red, the gloves and arms green (in front of the tool where they hold it), everything else empty */
  const swap=[],hid=[];const put=(o,m)=>{swap.push([o,o.material]);o.material=m;};
  g.traverse(o=>{if(!o.isMesh||!o.visible)return;if(o.userData.ink){hid.push(o);o.visible=false;return;}let hand=false;for(let a=o;a;a=a.parent)if(a.userData.fpHand){hand=true;break;}put(o,hand?TO.mH:TO.mA);});
  for(const a of(typeof FPA!=='undefined'?FPA.arms:[]))if(a.visible){put(a,TO.mH);for(const c of a.children){hid.push(c);c.visible=false;}}
  const others=vmCam.children.filter(c=>c!==g&&c.visible&&!(typeof FPA!=='undefined'&&FPA.arms.includes(c)));others.forEach(c=>c.visible=false);
  const ca=renderer.getClearAlpha();renderer.getClearColor(TO.cc);const ac=renderer.autoClear;
  renderer.setRenderTarget(TO.rt);renderer.setClearColor(0x000000,0);renderer.clear(true,true,true);renderer.render(vmScene,vmCam);renderer.setRenderTarget(null);
  for(const[o,m]of swap)o.material=m;for(const o of hid)o.visible=true;others.forEach(c=>c.visible=true);renderer.setClearColor(TO.cc,ca);
  /* the ink: background pixels within a few pixels of the tool */
  TO.mat.uniforms.tM.value=TO.rt.texture;TO.mat.uniforms.px.value.set(1/TO.sz.x,1/TO.sz.y);TO.mat.uniforms.r.value=Math.max(3,4*renderer.getPixelRatio());   // about as thick as the gloves' ink
  renderer.autoClear=false;renderer.render(TO.scene,TO.cam);renderer.autoClear=ac;}
/* ---------- orientation keys: H = direction of the haft (grip -> head), E = direction the edge faces ---------- */
const _ax={m:new THREE.Matrix4(),x:new V3(),y:new V3(),z:new V3()};
function axeQ(H,E,out=new THREE.Quaternion()){const y=_ax.y.copy(H).normalize(),x=_ax.x.copy(E).addScaledVector(y,-E.dot(y)).normalize(),z=_ax.z.crossVectors(x,y);
  return out.setFromRotationMatrix(_ax.m.makeBasis(x,y,z));}
const vk=(p,H,E)=>({p:new V3(...p),q:axeQ(new V3(...H),new V3(...E))});
/* first-person viewmodel (camera space: +x right, +y up, -z forward). Held low on the right, head up, edge forward. */
const AXE_VM={idle:vk([.14,-.2,-.4],[.55,.75,-.38],[-.75,.5,-.3]),   // held across the body (replaced by the hands' grip, 12m)
  up:vk([.12,-.14,-.42],[.35,.85,.4],[.3,.1,-.95]),               // wound up to the right: head up at the top right of the screen, edge forward
  hit:vk([.08,-.19,-.32],[-.62,.18,-.76],[-.76,-.05,.62]),       // swept across right to left: the head bites into the trunk ahead
  back:vk([0,-.21,-.34],[-.72,.3,-.62],[-.62,-.1,.75]),          // follow-through, pulled free to the left
  /* sizes (cartoon): smaller while you just hold it, so it doesn't fill the screen; it pops up big as you wind up,
     stays big through the swing and shrinks back as it settles. off: shifts the resting pose a little down and right */
  s:{idle:.66,up:1.35,hit:1.3,back:1.15},off:new V3(.035,-.025,0)};
/* third person (character space: +x = the character's left, +y up, +z forward). Right hand = -x. */
const AXE_TP={idle:vk([-.31,.6,.1],[0,.82,.57],[0,-.57,.82]),
  up:vk([-.44,1.02,-.04],[-.5,.74,-.45],[.6,.6,.15]),        // raised high over the right shoulder, clear of the big head
  hit:vk([-.08,.8,.42],[.32,-.04,.95],[.95,0,-.3]),
  back:vk([-.18,.78,.3],[.15,.2,.97],[1,0,-.15])};
/* swing timing (seconds): wind up, swing, bite & hold, yank free, settle */
const CH={up:.46,swing:.14,hold:.17,yank:.16,settle:.3};CH.dur=CH.up+CH.swing+CH.hold+CH.yank+CH.settle;
const ease=k=>k*k*(3-2*k),easeIn=k=>k*k*k,easeOut=k=>1-Math.pow(1-k,3);
/* where the axe is at time t of a swing, for a set of keys; also returns body twist and lean */
const backOut=x=>1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2);   // overshoots a little past 1, then settles: a cartoon pop
function axePose(K,t,out){const T1=CH.up,T2=T1+CH.swing,T3=T2+CH.hold,T4=T3+CH.yank,S=K.s;let a,b,k,tw,ln,s0=1,s1=1,sk;
  if(t==null||t>=CH.dur){out.p.copy(K.idle.p);out.q.copy(K.idle.q);out.tw=0;out.ln=0;out.jit=0;out.s=S?S.idle:1;return out;}
  if(t<T1){const u=t/T1;k=ease(Math.min(1,Math.max(0,(u-.3)/.7)));a=K.idle;b=K.up;tw=-.42*k;ln=-.08*k;   // first it grows where it is, then it's pulled back
    if(S){s0=S.idle;s1=S.up;sk=backOut(Math.min(1,u/.45));}}
  else if(t<T2){k=easeIn((t-T1)/CH.swing);a=K.up;b=K.hit;tw=-.42+.8*k;ln=-.08+.3*k;if(S){s0=S.up;s1=S.hit;}}            // accelerating swing
  else if(t<T3){k=1;a=K.hit;b=K.hit;tw=.38;ln=.22;if(S){s0=s1=S.hit;}}                                              // stuck in the wood
  else if(t<T4){k=easeOut((t-T3)/CH.yank);a=K.hit;b=K.back;tw=.38-.2*k;ln=.22-.18*k;if(S){s0=S.hit;s1=S.back;}}           // yanked free
  else{k=ease((t-T4)/CH.settle);a=K.back;b=K.idle;tw=.18*(1-k);ln=.04*(1-k);if(S){s0=S.back;s1=S.idle;}}
  out.p.lerpVectors(a.p,b.p,k);out.q.slerpQuaternions(a.q,b.q,k);out.tw=tw;out.ln=ln;out.s=s0+(s1-s0)*(sk!=null?sk:k);
  out.jit=t>=T2&&t<T3?Math.exp(-(t-T2)*28)*Math.sin((t-T2)*95):0;return out;}
const _pv={p:new V3(),q:new THREE.Quaternion()},_pt={p:new V3(),q:new THREE.Quaternion()};

/* called every frame from spearUpdate with what you're holding in first person */
function axeVM(dt,held){AXE.shake*=Math.pow(.0005,dt);const g=AXE.vm;if(!g)return;
  if(AXE.chop)axeTick(dt);
  g.visible=held==='axe';if(!g.visible)return;
  const C=AXE.chop,t=C&&!C.tp?C.t:null,P=axePose(AXE_VM,t,_pv),bob=t==null?Math.sin(performance.now()/400)*.008:0;
  g.position.copy(P.p);g.position.y+=bob;g.position.x+=P.jit*.006;g.quaternion.copy(P.q);g.scale.setScalar(P.s);
  /* steer the bite onto the trunk wherever it is on screen: offset the whole arm toward it as the swing comes in */
  if(t!=null){const T1=CH.up,T4=CH.up+CH.swing+CH.hold+CH.yank,w=t<T1?ease(t/T1):t<T4?1:1-ease((t-T4)/CH.settle);
    const hd=_v9.set(0,1,0).applyQuaternion(AXE_VM.hit.q).multiplyScalar(.215*AXE_VM.s.hit).add(AXE_VM.hit.p),nd=_v10.copy(C.H.p).project(camera);
    if(nd.z<1){const ty=Math.tan(vmCam.fov*Math.PI/360),d=-hd.z,tx=nd.x*ty*vmCam.aspect*d,tyy=nd.y*ty*d;
      g.position.x+=w*Math.max(-.16,Math.min(.12,tx-hd.x));g.position.y+=w*Math.max(-.06,Math.min(.16,tyy-hd.y));}}}
const _v9=new V3(),_v10=new V3();

/* third person: hook from toonAnim before the limbs are placed (body twist/lean while swinging) */
/* which stone tool is swinging in third person: the axe, or the pickaxe (12f) */
function swingTP(){if(heldItemTP()==='pickaxe'&&typeof PICK!=='undefined'&&PICK.tp)return{C:PICK.mine,K:PICK_TP,A:PICK.tp};return{C:AXE.chop,K:AXE_TP,A:AXE.tp};}
function axeBody(T){if(T!==TOON.av)return;const S=swingTP(),C=S.C,t=C&&C.tp?C.t:null;
  const P=axePose(S.K,t,_pt);T.body.rotation.y=P.tw;if(t!=null){T.hips.rotation.x+=P.ln;T.root.rotation.y=C.face||0;}else T.root.rotation.y*=.8;}
/* ...and for each hand: i = 1 is the right hand. Moves the hand along the swing and carries the axe in it */
function axeHand(T,i,hand){if(T!==TOON.av)return;const S=swingTP(),A=S.A,held=heldItemTP();
  const on=!!A&&!!fp&&!fp.dive&&!fp.inRocket&&(held==='axe'||held==='pickaxe');
  for(const B of[AXE.tp,typeof PICK!=='undefined'?PICK.tp:null]){if(!B)continue;if(B.parent!==T.root)T.root.add(B);B.visible=on&&B===A;}if(!on)return;
  const C=S.C,t=C&&C.tp?C.t:null,P=axePose(S.K,t,_pt);
  if(i===1){if(t!=null)hand.copy(P.p).add(_v[6].set(P.jit*.01,0,0));else hand.lerp(_v[6].copy(P.p),.5);
    A.position.copy(hand);A.quaternion.copy(P.q);}
  else if(t!=null){/* free arm swings out for balance */const k=Math.min(1,t/CH.up);hand.lerp(_v[6].set(.36,.9-.15*k,.28),Math.min(1,t*3));}}
function heldItemTP(){try{return heldItem();}catch(e){return null;}}

/* ---------- chopping a pine: three bites fell it ---------- */
const AXE_HITS=3,AXE_REACH=1.6;
function treeObjOf(rec){for(const[k,v]of Object.entries(state.items))if(v===rec)return{k,o:objs.items.get(k)};return null;}
function playerFeet(){const up=fp.p.clone().normalize();return up.multiplyScalar(R+(fp.y!=null?fp.y:groundH(up)));}
/* aim at the trunk: a ray from your chest to the tree's axis, against the bark only (not the needles) */
function trunkHit(o){const tb=o.getWorldPosition(new V3()),tu=tb.clone().normalize(),feet=playerFeet(),up=feet.clone().normalize();
  const eyeH=camera.getWorldPosition(new V3()).sub(feet).dot(up),chest=feet.clone().addScaledVector(up,fp.tp?.78:Math.max(.5,Math.min(1.2,eyeH-.2))),h=Math.max(.35,Math.min(1.1,chest.clone().sub(tb).dot(tu))),axis=tb.clone().addScaledVector(tu,h);
  const dir=axis.clone().sub(chest),flat=dir.clone().addScaledVector(tu,-dir.dot(tu));
  const bark=[];o.traverse(m=>{if(m.isMesh&&m.visible&&!/^Leaves/.test(m.name))bark.push(m);});
  /* in first person you chop where you aim, if the crosshair is on the trunk within reach; otherwise at chest height */
  let hit=null;
  if(!fp.tp){const cd=camera.getWorldDirection(new V3()),rc=new THREE.Raycaster(camera.getWorldPosition(new V3()),cd,0,3.2),h=rc.intersectObjects(bark,false)[0];
    if(h){const hh=h.point.clone().sub(tb).dot(tu);if(hh>.2&&hh<2.3)hit=h;}}
  if(!hit)hit=new THREE.Raycaster(chest,dir.clone().normalize(),0,dir.length()+.5).intersectObjects(bark,false)[0];
  if(hit){const n=hit.face?hit.face.normal.clone().transformDirection(hit.object.matrixWorld):dir.clone().negate().normalize();
    const d=hit.point.clone().sub(feet);d.addScaledVector(up,-d.dot(up));
    return{p:hit.point.clone(),n:n.addScaledVector(tu,-n.dot(tu)).normalize(),dist:d.length(),tu,tb,flat,chest};}
  const rr=.1,p=axis.clone().addScaledVector(flat.clone().normalize(),-rr);return{p,n:flat.clone().normalize().negate(),dist:flat.length()-rr,tu,tb,flat,chest};}
function axeChop(x){if(AXE.chop)return true;const T=treeObjOf(x.rec);if(!T?.o)return false;
  const H=trunkHit(T.o);if(H.dist>AXE_REACH){toast('Step closer to the tree to chop it');return true;}
  hotUse('axe');const tp=!!fp.tp;
  /* in third person your character turns to face the trunk */
  let face=0;if(tp){const up=fp.p.clone().normalize(),fw=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize(),to=H.flat.clone().addScaledVector(up,-H.flat.dot(up)).normalize();
    face=Math.atan2(new V3().crossVectors(fw,to).dot(up),fw.dot(to));}
  /* step into the swing, so the head lands on the bark */
  const want=tp?.82:1.0,from=fp.p.clone().normalize();let to=null;
  if(H.dist>want){const up=from,dir=H.p.clone().sub(playerFeet());dir.addScaledVector(up,-dir.dot(up)).normalize();
    to=from.clone().applyAxisAngle(new V3().crossVectors(up,dir).normalize(),(H.dist-want)/R).normalize();}
  AXE.chop={t:0,tp,face,x,key:T.k,o:T.o,H,hit:false,from,to};tone(300,520,.28,'sine',.03,.05);return true;}
function axeTick(dt){const C=AXE.chop;C.t+=dt;
  if(C.to&&fp&&C.t<=CH.up+CH.swing+.02){const k=ease(Math.min(1,C.t/(CH.up+CH.swing)));fp.p.copy(C.from).lerp(C.to,k).normalize();}
  if(!C.hit&&C.t>=CH.up+CH.swing){C.hit=true;axeImpact(C);}
  if(C.t>=CH.dur)AXE.chop=null;}
function axeImpact(C){const{H,x,key,o}=C;
  sfx('chop');noise(.06,2600,1,.25,'highpass');AXE.shake=.03;
  axeChips(H.p,H.n,H.tu,20,[0xe9cf9e,0xd8b47c,0xf3e2bd,0x5b4330]);
  const N=AXE.notches.get(key)||{n:0};N.n++;AXE.notches.set(key,N);
  if(N.n<AXE_HITS){axeNotch(o,N,H);return;}
  /* felled */
  AXE.notches.delete(key);if(N.mesh){N.mesh.parent?.remove(N.mesh);N.mesh.geometry.dispose();}
  axeFell(o,H);const R_=profile.res,d=x.def;R_.wood+=d.value;R_.leaves++;x.rec.t0=Date.now();saveProfile();save();renderInv();
  setTimeout(()=>toast(`Timber! +${d.value} wood`,true),450);}

/* ---------- the chopping mark: a notch that deepens with every bite, curved onto the trunk ---------- */
let NOTCH_TEX=null;
function notchTex(){if(NOTCH_TEX)return NOTCH_TEX;const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');
  /* a horizontal V cut: the upper face in shadow, the lower face bright fresh wood with grain, ragged torn bark around it */
  const lens=(rx,ry,j)=>{x.beginPath();for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,r=1+j*(Math.sin(a*5)*.05+Math.sin(a*11+1)*.035+Math.sin(a*23+2)*.02);x.lineTo(128+Math.cos(a)*rx*r,64+Math.sin(a)*ry*r*(Math.sin(a)>0?1.0:.9));}x.closePath();};
  lens(122,58,1);x.fillStyle='#3a2716';x.fill();                                   // torn bark lip
  lens(112,50,.7);x.save();x.clip();
  let g=x.createLinearGradient(0,14,0,64);g.addColorStop(0,'#8a6038');g.addColorStop(1,'#4a2e16');x.fillStyle=g;x.fillRect(0,0,256,64);   // upper face, in shadow
  g=x.createLinearGradient(0,64,0,118);g.addColorStop(0,'#b5834a');g.addColorStop(.3,'#e0ad6c');g.addColorStop(1,'#c99a5e');x.fillStyle=g;x.fillRect(0,64,256,64); // lower face, catching the light
  x.globalAlpha=.35;for(let i=0;i<26;i++){x.strokeStyle=i%3?'#9c6c3a':'#f0c88e';x.lineWidth=1+Math.random()*1.5;x.beginPath();const y=66+Math.random()*50;x.moveTo(0,y);x.bezierCurveTo(80,y+Math.random()*6-3,170,y+Math.random()*6-3,256,y+Math.random()*4-2);x.stroke();}
  for(let i=0;i<14;i++){x.strokeStyle='#6e4c2c';x.lineWidth=1;x.beginPath();const y=20+Math.random()*40;x.moveTo(0,y);x.lineTo(256,y+Math.random()*8-4);x.stroke();}
  x.globalAlpha=1;x.fillStyle='rgba(30,18,8,.85)';x.fillRect(0,61,256,5);            // the dark crease where the faces meet
  for(let i=0;i<40;i++){x.fillStyle=`rgba(${60+Math.random()*40},${40+Math.random()*25},20,.7)`;const a=Math.random()*Math.PI*2;x.fillRect(128+Math.cos(a)*(100+Math.random()*14),64+Math.sin(a)*(40+Math.random()*10),3+Math.random()*5,2+Math.random()*3);}
  x.restore();
  NOTCH_TEX=new THREE.CanvasTexture(c);NOTCH_TEX.colorSpace=THREE.SRGBColorSpace;NOTCH_TEX.anisotropy=4;return NOTCH_TEX;}
function axeNotch(o,N,H){/* geometry in the tree's own space: an arc around the trunk axis, at the bite */
  if(!N.lp){N.lp=o.worldToLocal(H.p.clone());const r=Math.hypot(N.lp.x,N.lp.z);N.r=r;N.th=Math.atan2(N.lp.x,N.lp.z);}
  const k=N.n/AXE_HITS,w=.14+.14*k,hh=.065+.07*k,r=N.r+.006,S=10,pos=[],uv=[],idx=[];
  for(let j=0;j<=1;j++)for(let i=0;i<=S;i++){const s=i/S-.5,th=N.th+s*w/Math.max(r,.04),bulge=1;
    pos.push(Math.sin(th)*r*bulge,N.lp.y+(j-.5)*hh,Math.cos(th)*r*bulge);uv.push(i/S,j);}
  for(let i=0;i<S;i++){const a=i,b=i+1,c=S+2+i,d=S+1+i;idx.push(a,b,c,a,c,d);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  if(!N.mesh){N.mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:notchTex(),transparent:true,alphaTest:.05,roughness:.9,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,side:THREE.DoubleSide}));o.add(N.mesh);}
  else{N.mesh.geometry.dispose();N.mesh.geometry=geo;}}

/* ---------- wood chips and splinters flying off the bite ---------- */
const CHIP_GEO=new THREE.BoxGeometry(1,1,1),CHIP_M=new Map();
function chipMat(c){if(!CHIP_M.has(c))CHIP_M.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.9}));return CHIP_M.get(c);}
function axeChips(p,n,up,count,cols){for(let i=0;i<count;i++){const m=new THREE.Mesh(CHIP_GEO,chipMat(cols[i%cols.length]));
    const long=Math.random()<.35;m.scale.set(long?.016:.045,long?.09:.016,long?.016:.032).multiplyScalar(.7+Math.random()*.6);m.position.copy(p).addScaledVector(n,.02);
    m.quaternion.random();const side=new V3().crossVectors(up,n).normalize();
    const v=n.clone().multiplyScalar(1.2+Math.random()*1.8).addScaledVector(up,.6+Math.random()*1.6).addScaledVector(side,(Math.random()-.5)*2.4);
    scene.add(m);AXE.fx.push({m,v,w:new V3().randomDirection().multiplyScalar(8+Math.random()*14),t:0,life:.9+Math.random()*.6});}}
function axeFxTick(dt){for(let i=AXE.fx.length-1;i>=0;i--){const F=AXE.fx[i];F.t+=dt;
    if(F.fall){fellStep(F,dt);if(F.done){scene.remove(F.piv);AXE.fx.splice(i,1);}continue;}
    const up=F.m.position.clone().normalize(),gr=groundH(up)+R;
    if(F.m.position.length()>gr+.01){F.v.addScaledVector(up,-9.8*dt);F.m.position.addScaledVector(F.v,dt);F.m.rotateOnAxis(_v[7].copy(F.w).normalize(),F.w.length()*dt);}
    else{F.m.position.copy(up.multiplyScalar(gr+.005));F.v.set(0,0,0);F.w.multiplyScalar(.5);}
    if(F.t>F.life)F.m.scale.multiplyScalar(Math.pow(.002,dt));
    if(F.t>F.life+.7){scene.remove(F.m);AXE.fx.splice(i,1);}}}

/* ---------- timber! the tree topples away from you, crashes down and breaks up into a puff of needles and chips ---------- */
function axeFell(o,H){const top=o.children.find(c=>c.isGroup&&c.children.length)||o.children[0];if(!top)return;
  o.updateMatrixWorld(true);const piv=new THREE.Group(),tb=o.getWorldPosition(new V3());piv.position.copy(tb);o.getWorldQuaternion(piv.quaternion);
  const copy=top.clone(true);copy.position.copy(top.position);copy.quaternion.copy(top.quaternion);copy.scale.copy(top.scale);piv.add(copy);scene.add(piv);
  const away=H.flat.clone().normalize(),axisW=new V3().crossVectors(H.tu,away).normalize(),axisL=axisW.clone().applyQuaternion(piv.quaternion.clone().invert());
  AXE.fx.push({fall:true,piv,q0:piv.quaternion.clone(),axisL,t:0,tu:H.tu,away,tb,h:Math.max(1.2,3*top.scale.y)});
  tone(180,120,.6,'sawtooth',.03);noise(1.1,500,.5,.12,'lowpass');}
function fellStep(F,dt){const T1=1.25,k=Math.min(1,F.t/T1),a=1.5*k*k*k+(F.t>T1?Math.max(0,.08*Math.exp(-(F.t-T1)*7)*Math.sin((F.t-T1)*22)):0);
  F.piv.quaternion.copy(F.q0).multiply(new THREE.Quaternion().setFromAxisAngle(F.axisL,a));
  if(F.t>=T1&&!F.thud){F.thud=1;noise(.5,300,1,.5,'lowpass');tone(90,40,.4,'sine',.4);AXE.shake=.05;
    const land=F.tb.clone().addScaledVector(F.away,F.h*.6).normalize();const p=land.multiplyScalar(R+groundH(land)+.15);
    axeChips(p,F.tu,F.away,18,[0x3d6b2d,0x2f5a26,0x5b4330,0xd8b47c]);}
  if(F.t>T1+.45){const s=Math.max(0,1-(F.t-T1-.45)/.35);F.piv.scale.setScalar(Math.max(.001,s));if(s<=0)F.done=true;}}

/* ---------- crafting: haft, then the stone seated in the split, then the rope really wraps on, cinches, and the axe lands ---------- */
function craftAxe(done,kind='axe'){const NAME=kind==='pickaxe'?'Pickaxe':'Axe';
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xe6eeff,0x4a3a2a,1.25));
  const key=new THREE.DirectionalLight(0xfff1dc,2.8);key.position.set(1.5,2.5,3);sc.add(key);const rim=new THREE.DirectionalLight(0xbfd4ff,1.4);rim.position.set(-2,1.5,-2.5);sc.add(rim);
  const cm=new THREE.PerspectiveCamera(32,360/270,.02,20);
  const holder=new THREE.Group();sc.add(holder);const a=kind==='pickaxe'?axeClone(true,PICK.tpl):axeClone(true);holder.add(a);
  const stone=a.userData.stone,s0=a.userData.stone0,rope=a.userData.rope,piv=a.userData.piv,ropeM=rope.material;
  const idx=rope.geometry.index,SEG=48,nSeg=Math.floor(idx.count/SEG),P=rope.geometry.attributes.position;
  rope.geometry.setDrawRange(0,0);stone.visible=false;
  /* the free end of the rope, feeding onto the wrap from off to the side */
  let feed=null;const feedEnd=new V3(.55,-.5,.35);
  const tipAt=c=>{const v=new V3(),t=new V3();let n=0;for(let k=Math.max(0,c-SEG);k<c;k++){t.fromBufferAttribute(P,idx.getX(k));v.add(t);n++;}return n?v.multiplyScalar(1/n).applyMatrix4(rope.matrixWorld):null;};
  const qFlat=axeQ(new V3(1,0,0),new V3(0,1,0)),qHero=axeQ(new V3(.55,.83,0),new V3(-.83,.55,.0));
  const camFar=[new V3(.0,.02,1.32),new V3(0,0,0)],camNear=[new V3(.19,.16,.62),new V3(.19,.05,0)],camFin=[new V3(0,.03,1.12),new V3(0,.02,0)];
  const T={drop:.6,stone:[.6,1.45],wrap:[1.55,4.35],cinch:[4.35,4.85],fin:[4.85,5.9],end:6.5};
  const msg=m=>{if($('craftT').textContent!==m)$('craftT').textContent=m;};
  let t=0,last=performance.now(),tick=0,clack=0,cinched=0,landed=0;
  const step=()=>{const now=performance.now();t+=Math.min(.05,(now-last)/1000);last=now;
    /* 1. the haft drops in, lying flat */
    const kd=Math.min(1,t/T.drop);holder.quaternion.copy(qFlat);holder.position.set(-.17,.45*(1-easeOut(kd))-(kd>=1?.012*Math.exp(-(t-T.drop)*9)*Math.sin((t-T.drop)*30):0),0);
    if(t<T.drop)msg('Laying out the haft…');
    /* 2. the stone swings in and slides into the split */
    if(t>=T.stone[0]){stone.visible=true;const k=Math.min(1,(t-T.stone[0])/(T.stone[1]-T.stone[0])),e=easeOut(k);
      stone.position.copy(s0).add(_v7.set(.012+.33*(1-e),.05*(1-e),.22*(1-e)*(1-e)));stone.rotation.set(0,(1-e)*2.4,(1-e)*.8);
      if(k>=1&&!clack){clack=1;tone(900,500,.06,'square',.06);noise(.05,2500,1,.2,'highpass');}
      if(t<T.stone[1])msg('Seating the stone in the split…');}
    /* 3. the rope wraps on, loose at first */
    const kw=Math.max(0,Math.min(1,(t-T.wrap[0])/(T.wrap[1]-T.wrap[0]))),ew=kw<.08?kw*kw/.16:kw>.92?1-(1-kw)*(1-kw)/.16:kw;
    const loose=t<T.cinch[0]?1.13:1;
    if(t>=T.wrap[0]&&t<T.cinch[0]){piv.scale.set(loose,1,loose);const c=Math.max(1,Math.floor(ew*nSeg))*SEG;rope.geometry.setDrawRange(0,c);msg('Lashing it with rope…');
      holder.updateMatrixWorld(true);const tip=tipAt(c);
      if(tip){const mid=tip.clone().lerp(feedEnd,.5).add(_v7.set(0,-.12,.05)),curve=new THREE.QuadraticBezierCurve3(tip,mid,feedEnd);
        if(feed){feed.geometry.dispose();feed.geometry=new THREE.TubeGeometry(curve,40,.0031,7,false);}else{feed=new THREE.Mesh(new THREE.TubeGeometry(curve,40,.0031,7,false),ropeM);sc.add(feed);}}
      if((tick+=1)%9===0)noise(.07,1800+Math.random()*900,.8,.06,'bandpass');}
    if(t>=T.cinch[0]&&feed){sc.remove(feed);feed.geometry.dispose();feed=null;rope.geometry.setDrawRange(0,Infinity);}
    /* 4. cinch: the binding pulls tight and drags the stone home */
    if(t>=T.cinch[0]){const k=Math.min(1,(t-T.cinch[0])/(T.cinch[1]-T.cinch[0])),e=easeOut(k),over=Math.sin(k*Math.PI)*.025;
      const s=1.13-.13*e-over;piv.scale.set(s,1,s);stone.position.copy(s0).add(_v7.set(.012*(1-e),0,0));stone.rotation.set(0,0,.05*Math.sin(k*Math.PI*3)*(1-k));
      if(!cinched){cinched=1;tone(150,70,.3,'sawtooth',.06);noise(.25,900,1,.15,'bandpass');}if(t<T.cinch[1])msg('Cinching it tight…');}
    /* 5. the finished axe swings up and lands with a thunk */
    let cf=t<T.wrap[0]?0:t<T.wrap[0]+.6?ease((t-T.wrap[0])/.6):t<T.cinch[1]?1:t<T.fin[0]+.6?1-ease((t-T.cinch[1])/.6):0;
    if(t>=T.fin[0]){const k=Math.min(1,(t-T.fin[0])/(T.fin[1]-T.fin[0]));
      holder.quaternion.slerpQuaternions(qFlat,qHero,ease(Math.min(1,k*1.4)));
      const drop=k<.62?-.12*Math.sin(k/.62*Math.PI)*.6:0,bounce=k>=.62?-.03*Math.exp(-(k-.62)*14)*Math.abs(Math.sin((k-.62)*28)):0;
      const kh=ease(Math.min(1,k*1.4));holder.position.set(-.17+.03*kh,-.12*kh+drop+bounce,0);
      if(k>=.62&&!landed){landed=1;tone(110,55,.25,'sine',.35);noise(.12,600,1,.25,'lowpass');sfx('craft');msg(NAME+' crafted!');}}
    const kf=t<T.fin[0]?0:ease(Math.min(1,(t-T.fin[0])/.8)),A0=_v6.lerpVectors(camFar[0],camFin[0],kf),L0=_v8.lerpVectors(camFar[1],camFin[1],kf);
    cm.position.lerpVectors(A0,camNear[0],cf);cm.lookAt(_v7.lerpVectors(L0,camNear[1],cf));
    craftR.render(sc,cm);
    if(t<T.end)requestAnimationFrame(step);else{$('craft').hidden=true;rope.geometry.dispose();if(feed)feed.geometry.dispose();done();}};
  requestAnimationFrame(step);}
const _v6=new V3(),_v7=new V3(),_v8=new V3();
