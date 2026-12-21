/* ---------- the stone pickaxe: modelled in Blender (blender/make_pickaxe.py -> models/pickaxe.glb) ----------
   Same recipe as the axe (12c): a branch haft split at the top, rope lashed below, across and above, but the stone is a
   long knapped spike, point forward and drooping toward the hand. The haft, twig and rope borrow the axe's materials
   (the file ships without those textures). Model axes: haft +Y, point +X.
   Mining: swing it down at a boulder; sparks and grit fly, cracks spread from the bite, and the third blow splits it apart. */
var PICK={tpl:null,vm:null,tp:null,mine:null,cracks:new Map(),fx:[]};
{const el=document.getElementById('model-pickaxe');
  if(el){const bin=atob(el.textContent.trim()),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
    const ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);
    ld.parse(u8.buffer,'',gl=>{const sc=gl.scene;
      sc.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;const m=o.material;if(m)m.envMapIntensity=.6;}});
      const rope=sc.getObjectByName('Rope'),root=rope.parent,piv=new THREE.Group();piv.name='RopePivot';root.add(piv);piv.add(rope);
      PICK.raw=sc;pickWait();},err=>console.warn('pickaxe',err));}}
/* wait for the axe too: its bark, end grain and rope materials dress the pickaxe */
function pickWait(){if(!PICK.raw)return;if(!AXE.tpl){setTimeout(pickWait,200);return;}
  /* the handle, twig and rope are the axe's: each part takes the material of the axe part with the same name (matching
     by material name had given the end grain and the rope the bark, which made the pickaxe look darker) */
  const sc=PICK.raw,byMesh={};AXE.tpl.traverse(o=>{if(o.isMesh&&o.material)byMesh[o.name]=o;});
  sc.traverse(o=>{if(!o.isMesh||!o.material||o.name==='StoneHead')return;const m=byMesh[o.name];if(!m)return;o.material=m.material;
    /* the handle (and the twig on it) is the axe's very own mesh, same size and place, so it looks exactly the same */
    if(/^(Handle|Twig)_/.test(o.name)){o.geometry=m.geometry;o.position.copy(m.position);o.quaternion.copy(m.quaternion);o.scale.copy(m.scale);}});
  PICK.tpl=sc;pickReady();}
function pickReady(){
  const g=toolVM.pickaxe;g.clear();g.scale.setScalar(1);g.rotation.set(0,0,0);const a=axeClone(false,PICK.tpl);a.scale.setScalar(.6);g.add(a);PICK.vm=g;
  a.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.depthWrite=true;}});
  PICK.tp=axeClone(false,PICK.tpl);PICK.tp.scale.setScalar(1.05);PICK.tp.visible=false;
  toolInk(PICK.tp);}

/* ---------- poses (same conventions as the axe: H = haft direction, E = where the point faces) ---------- */
/* first person: carried upright on the right, point to the left; wound up over the shoulder with the point leading;
   driven down point-first into the rock low in front of you */
const PICK_VM={idle:vk([.14,-.2,-.4],[.55,.75,-.38],[-.75,.5,-.3]),   // held across the body: handle from the bottom middle up to the top right
  
  up:vk([.33,.0,-.4],[.1,.6,.8],[0,.8,-.6]),
  hit:vk([.1,-.24,-.5],[-.22,.22,-.95],[-.05,-.97,.2]),
  back:vk([.2,-.27,-.52],[-.2,.5,-.85],[-.1,-.86,-.5]),
  s:{idle:.66,up:1.35,hit:1.3,back:1.15},off:new V3(.035,-.025,0)};   // the same sizes as the axe (12c)
/* third person (character space: +x = character's left, +y up, +z forward; right hand = -x) */
const PICK_TP={idle:vk([-.31,.6,.1],[0,.82,.57],[0,-.57,.82]),
  up:vk([-.42,1.05,-.06],[-.3,.8,-.5],[0,.55,.83]),
  hit:vk([-.08,.62,.4],[.1,-.45,.89],[0,-.89,-.45]),
  back:vk([-.16,.72,.3],[.1,.15,.98],[0,-.98,.15])};

function pickVM(dt,held){const g=PICK.vm;if(PICK.mine)pickTick(dt);pickFxTick(dt);if(!g)return;
  g.visible=held==='pickaxe';if(!g.visible)return;
  const C=PICK.mine,t=C&&!C.tp?C.t:null,P=axePose(PICK_VM,t,_pv),bob=t==null?Math.sin(performance.now()/400)*.008:0;
  g.position.copy(P.p);g.position.y+=bob;g.position.x+=P.jit*.006;g.quaternion.copy(P.q);g.scale.setScalar(P.s);
  /* steer the point onto the rock wherever it is on screen */
  if(t!=null&&C.H){const T1=CH.up,T4=CH.up+CH.swing+CH.hold+CH.yank,w=t<T1?ease(t/T1):t<T4?1:1-ease((t-T4)/CH.settle);
    const hd=_pk1.set(0,1,0).applyQuaternion(PICK_VM.hit.q).multiplyScalar(.215*PICK_VM.s.hit).add(_pk3.set(1,0,0).applyQuaternion(PICK_VM.hit.q).multiplyScalar(.1*PICK_VM.s.hit)).add(PICK_VM.hit.p),nd=_pk2.copy(C.H.p).project(camera);
    if(nd.z<1){const ty=Math.tan(vmCam.fov*Math.PI/360),d=-hd.z,tx=nd.x*ty*vmCam.aspect*d,tyy=nd.y*ty*d;
      g.position.x+=w*Math.max(-.16,Math.min(.12,tx-hd.x));g.position.y+=w*Math.max(-.12,Math.min(.16,tyy-hd.y));}}}
const _pk1=new V3(),_pk2=new V3(),_pk3=new V3();

/* ---------- mining a boulder: three blows split it ---------- */
const PICK_HITS=3,PICK_REACH=1.7;
function rockMeshes(o){const a=[];o.traverse(m=>{if(m.isMesh&&m.visible&&!m.userData.crack)a.push(m);});return a;}
/* where the point lands: where you aim (first person), else the side of the rock facing you at chest-to-knee height */
function rockHit(o){const feet=playerFeet(),up=feet.clone().normalize(),rm=rockMeshes(o);
  const box=new THREE.Box3();for(const m of rm)box.expandByObject(m);const ctr=box.getCenter(new V3()),tb=o.getWorldPosition(new V3()),tu=tb.clone().normalize();
  let hit=null;
  if(!fp.tp){const rc=new THREE.Raycaster(camera.getWorldPosition(new V3()),camera.getWorldDirection(new V3()),0,3.4);hit=rc.intersectObjects(rm,false)[0]||null;}
  if(!hit){const chest=feet.clone().addScaledVector(up,.55),dir=ctr.clone().sub(chest);hit=new THREE.Raycaster(chest,dir.clone().normalize(),0,dir.length()+.6).intersectObjects(rm,false)[0]||null;}
  const flat=ctr.clone().sub(feet);flat.addScaledVector(up,-flat.dot(up));
  if(!hit)return{p:ctr.clone(),n:flat.clone().normalize().negate(),dist:Math.max(0,flat.length()-.4),tu,flat,ctr,box};
  const n=hit.face?hit.face.normal.clone().transformDirection(hit.object.matrixWorld):flat.clone().normalize().negate();
  const d=hit.point.clone().sub(feet);d.addScaledVector(up,-d.dot(up));
  return{p:hit.point.clone(),n,dist:d.length(),tu,flat,ctr,box};}
function pickMine(x){if(PICK.mine)return true;const T=treeObjOf(x.rec);if(!T?.o)return false;
  const H=rockHit(T.o);if(H.dist>PICK_REACH){toast('Step closer to the boulder to mine it');return true;}
  hotUse('pickaxe');const tp=!!fp.tp;
  let face=0;if(tp){const up=fp.p.clone().normalize(),fw=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize(),to=H.flat.clone().addScaledVector(up,-H.flat.dot(up)).normalize();
    face=Math.atan2(new V3().crossVectors(fw,to).dot(up),fw.dot(to));}
  const want=tp?.85:1.05,from=fp.p.clone().normalize();let to=null;
  if(H.dist>want){const up=from,dir=H.p.clone().sub(playerFeet());dir.addScaledVector(up,-dir.dot(up)).normalize();
    to=from.clone().applyAxisAngle(new V3().crossVectors(up,dir).normalize(),(H.dist-want)/R).normalize();}
  PICK.mine={t:0,tp,face,x,key:T.k,o:T.o,H,hit:false,from,to};tone(260,480,.28,'sine',.03,.05);return true;}
function pickTick(dt){const C=PICK.mine;C.t+=dt;
  if(C.to&&fp&&C.t<=CH.up+CH.swing+.02){const k=ease(Math.min(1,C.t/(CH.up+CH.swing)));fp.p.copy(C.from).lerp(C.to,k).normalize();}
  if(!C.hit&&C.t>=CH.up+CH.swing-.05){C.hit=true;if(C.air)toolWhoosh();else pickImpact(C);}
  if(C.t>=CH.dur)PICK.mine=null;}
function pickImpact(C){const{H,x,key,o}=C;
  /* a sharp crack of stone on stone */
  sfx('mine');noise(.05,4200,1,.3,'highpass');tone(1900,1300,.07,'square',.05);tone(140,80,.18,'sine',.25);AXE.shake=.035;
  pickSparks(H.p,H.n,H.tu,16);
  axeChips(H.p,H.n,H.tu,14,[0xbab4aa,0x8f8a82,0xd8d2c6,0x6d6861]);pickDust(H.p,H.n,3,.5);
  const N=PICK.cracks.get(key)||{n:0};N.n++;PICK.cracks.set(key,N);
  if(N.n<PICK_HITS){pickCrack(o,N,H);return;}
  /* split apart */
  PICK.cracks.delete(key);if(N.mesh){N.mesh.parent?.remove(N.mesh);N.mesh.geometry.dispose();}
  pickShatter(o,H);const R_=profile.res,d=x.def;R_.stone+=d.value;x.rec.t0=Date.now();saveProfile();save();renderInv();
  setTimeout(()=>toast(`Crack! +${d.value} stone`,true),350);}

/* ---------- the cracks: dark fractures branching out from the bite, wider with every blow, laid onto the rock's surface ---------- */
let CRACK_TEX=null;
function crackTex(){if(CRACK_TEX)return CRACK_TEX;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  /* pale crushed dust where the point struck */
  const g=x.createRadialGradient(128,128,2,128,128,34);g.addColorStop(0,'rgba(245,240,230,.9)');g.addColorStop(.5,'rgba(220,214,204,.5)');g.addColorStop(1,'rgba(220,214,204,0)');x.fillStyle=g;x.fillRect(0,0,256,256);
  const branch=(px,py,a,len,w,depth)=>{x.lineCap='round';let cx=px,cy=py;const steps=Math.max(3,Math.round(len/9));
    for(let i=0;i<steps;i++){a+=(rnd()-.5)*.7;const nx=cx+Math.cos(a)*len/steps,ny=cy+Math.sin(a)*len/steps,ww=w*(1-i/steps*.75);
      x.strokeStyle='rgba(18,14,12,.92)';x.lineWidth=ww;x.beginPath();x.moveTo(cx,cy);x.lineTo(nx,ny);x.stroke();
      x.strokeStyle='rgba(255,250,240,.35)';x.lineWidth=Math.max(.6,ww*.35);x.beginPath();x.moveTo(cx+1.2,cy+1.2);x.lineTo(nx+1.2,ny+1.2);x.stroke();   // lit lip of the crack
      if(depth<2&&rnd()<.28)branch(nx,ny,a+(rnd()<.5?-1:1)*(.5+rnd()*.6),len*(.35+rnd()*.3),ww*.7,depth+1);cx=nx;cy=ny;}};
  for(let k=0;k<7;k++){const a=k/7*Math.PI*2+rnd()*.6;branch(128+Math.cos(a)*8,128+Math.sin(a)*8,a,75+rnd()*45,9,0);}
  x.fillStyle='rgba(15,12,10,.95)';x.beginPath();for(let i=0;i<=12;i++){const a=i/12*Math.PI*2,r=14+rnd()*8;x.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r);}x.fill();   // the pit
  CRACK_TEX=new THREE.CanvasTexture(c);CRACK_TEX.colorSpace=THREE.SRGBColorSpace;CRACK_TEX.anisotropy=4;return CRACK_TEX;}
/* a little grid draped over the rock around the bite (each point dropped onto the surface), so the cracks hug its bumps */
function pickCrack(o,N,H){if(!N.lp){N.lp=o.worldToLocal(H.p.clone());N.ln=H.n.clone().transformDirection(o.matrixWorld.clone().invert());}
  o.updateMatrixWorld(true);const rm=rockMeshes(o),P=o.localToWorld(N.lp.clone()),n=N.ln.clone().transformDirection(o.matrixWorld).normalize();
  const t1=new V3().crossVectors(n,Math.abs(n.y)<.9?new V3(0,1,0):new V3(1,0,0)).normalize(),t2=new V3().crossVectors(n,t1);
  const size=.26+.26*(N.n/PICK_HITS),S=8,pos=[],uv=[],idx=[],inv=o.matrixWorld.clone().invert(),rc=new THREE.Raycaster();
  for(let j=0;j<=S;j++)for(let i=0;i<=S;i++){const u=i/S-.5,v=j/S-.5,q=P.clone().addScaledVector(t1,u*size).addScaledVector(t2,v*size);
    rc.set(q.clone().addScaledVector(n,.3),n.clone().negate());rc.far=.7;const h=rc.intersectObjects(rm,false)[0];
    const w=(h?h.point:q).addScaledVector(n,.006).applyMatrix4(inv);pos.push(w.x,w.y,w.z);uv.push(i/S,j/S);}
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const a=j*(S+1)+i,b=a+1,c=a+S+2,d=a+S+1;idx.push(a,b,c,a,c,d);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  if(!N.mesh){N.mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:crackTex(),transparent:true,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,side:THREE.DoubleSide}));N.mesh.userData.crack=1;o.add(N.mesh);}
  else{N.mesh.geometry.dispose();N.mesh.geometry=geo;}}

/* ---------- sparks: tiny hot streaks that fly off and die fast; dust: soft puffs that swell and fade ---------- */
const SPARK_M=new THREE.MeshBasicMaterial({color:0xffc35a}),SPARK_G=new THREE.BoxGeometry(1,1,1),DUST_G=new THREE.IcosahedronGeometry(1,1);
function pickSparks(p,n,up,count){for(let i=0;i<count;i++){const m=new THREE.Mesh(SPARK_G,SPARK_M);m.scale.set(.008,.008,.05+Math.random()*.05);m.position.copy(p).addScaledVector(n,.02);
    const side=new V3().crossVectors(up,n).normalize(),v=n.clone().multiplyScalar(2+Math.random()*3).addScaledVector(up,.8+Math.random()*2.5).addScaledVector(side,(Math.random()-.5)*5);
    m.lookAt(m.position.clone().add(v));scene.add(m);PICK.fx.push({spark:1,m,v,t:0,life:.18+Math.random()*.22});}}
function pickDust(p,n,count,size){for(let i=0;i<count;i++){const m=new THREE.Mesh(DUST_G,new THREE.MeshStandardMaterial({color:0xd6d0c4,roughness:1,transparent:true,opacity:.55,depthWrite:false}));
    m.position.copy(p).addScaledVector(n,.05+Math.random()*.08).add(_pk1.randomDirection().multiplyScalar(.06));m.scale.setScalar(size*.12);scene.add(m);
    PICK.fx.push({dust:1,m,v:n.clone().multiplyScalar(.25+Math.random()*.3).add(_pk1.randomDirection().multiplyScalar(.15)),t:0,life:.9+Math.random()*.5,s:size*(.35+Math.random()*.3)});}}
function pickFxTick(dt){for(let i=PICK.fx.length-1;i>=0;i--){const F=PICK.fx[i];F.t+=dt;const k=F.t/F.life;
    if(F.spark){const up=F.m.position.clone().normalize();F.v.addScaledVector(up,-6*dt);F.m.position.addScaledVector(F.v,dt);F.m.lookAt(F.m.position.clone().add(F.v));F.m.scale.z*=Math.pow(.2,dt);}
    else if(F.dust){F.m.position.addScaledVector(F.v,dt);F.v.multiplyScalar(Math.pow(.3,dt));F.m.scale.setScalar(F.s*(.35+.65*Math.sqrt(Math.min(1,k))));F.m.material.opacity=.26*(1-k)*(1-k);}
    else if(F.split){splitStep(F,dt);if(F.done){F.o.visible=true;PICK.fx.splice(i,1);}continue;}
    if(k>=1){scene.remove(F.m);if(F.dust)F.m.material.dispose();PICK.fx.splice(i,1);}}}

/* ---------- the boulder splits: it jolts, then breaks into chunks that tumble away, under a cloud of dust ---------- */
function pickShatter(o,H){o.updateMatrixWorld(true);const box=H.box,ctr=H.ctr,size=box.getSize(new V3()),r=Math.max(.25,Math.max(size.x,size.y,size.z)*.5);
  const up=ctr.clone().normalize(),away=H.flat.clone().normalize();
  PICK.fx.push({split:true,o,t:0,ctr,up,away,r,spawned:false});
  tone(160,60,.45,'sawtooth',.05);noise(.6,700,.8,.4,'lowpass');noise(.15,3200,1,.25,'highpass');AXE.shake=.06;}
function splitStep(F,dt){const o=F.o;
  /* a short shudder first, as the crack runs through */
  if(F.t<.12){o.position.copy(o.userData.pkp||(o.userData.pkp=o.position.clone())).add(_pk1.randomDirection().multiplyScalar(.015));return;}
  if(!F.spawned){F.spawned=true;if(o.userData.pkp){o.position.copy(o.userData.pkp);delete o.userData.pkp;}o.visible=false;
    const n=10;for(let i=0;i<n;i++){const s=F.r*(.11+Math.random()*.11),m=new THREE.Mesh(rockGeo(s,Math.random()*50),rockMat);m.castShadow=true;
      const dir=_pk1.randomDirection().clone();dir.addScaledVector(F.up,-Math.min(0,dir.dot(F.up))*1.2).normalize();
      m.position.copy(F.ctr).addScaledVector(dir,F.r*.45);m.quaternion.random();
      const v=dir.multiplyScalar(1.2+Math.random()*1.6).addScaledVector(F.up,1.1+Math.random()*1.4).addScaledVector(F.away,.6);
      scene.add(m);AXE.fx.push({m,v,w:new V3().randomDirection().multiplyScalar(4+Math.random()*7),t:0,life:1.1+Math.random()*.5});}
    axeChips(F.ctr,F.away,F.up,22,[0xbab4aa,0x8f8a82,0xd8d2c6,0x6d6861]);pickSparks(F.ctr.clone().addScaledVector(F.away,-F.r*.6),F.away.clone().negate(),F.up,10);
    pickDust(F.ctr,F.up,12,F.r*.75);}
  if(F.t>1.4)F.done=true;}
