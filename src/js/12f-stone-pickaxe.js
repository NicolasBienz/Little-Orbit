/* ---------- the pickaxe ----------
   What it looks like is 13zx-tools. Model axes: haft +Y, point +X.
   Mining: swing it down at a boulder; sparks and grit fly, cracks spread from the bite, and the third blow splits it apart (5 stone).
   The seam: after two blows a long crack opens somewhere else on the side you see (PICK_SEAM). The crosshair on it (both views, within .2 m) = a big piece comes off and the boulder holds: the next seam opens in another place; the third one splits it. 4 + 4 + 7 = 15 stone for five blows.
   Any blow beside it splits the boulder as ever, for the 5 stone it always gave. Only boulders on the ground outside (the mining planet and the drill have their own). Test: tools/items/stone_hand.py */
var PICK={tpl:null,vm:null,tp:null,mine:null,cracks:new Map(),seams:new Set(),fx:[]};
/* ---------- poses (see 12c): over the right shoulder, then diagonally down to the left, point first ---------- */
const PICK_VM={idle:vk([.14,-.2,-.4],[.55,.75,-.38],[-.75,.5,-.3]),   // held across the body: handle from the bottom middle up to the top right
  up:sk(56,64,[.21,-.13,-.37],PK_DIR),cock:sk(78,66,[.25,-.10,-.36],PK_DIR),hit:sk(-5,12,[.02,-.15,-.37],PK_DIR),thru:sk(-70,4,[-.25,-.19,-.35],PK_DIR),back:sk(24,40,[.11,-.18,-.37],PK_DIR),
  s:{idle:.66,up:1.05,cock:1.15,hit:1.4,back:1,thru:1.25},off:new V3(.035,-.025,0),head:.36};   // the same sizes as the axe (12c)
const PICK_TP={idle:vk([-.31,.6,.1],[0,.82,.57],[0,-.57,.82]),
  up:sk(62,66,[-.46,1.0,.0],PK_DIR,1),cock:sk(100,72,[-.48,1.08,-.08],PK_DIR,1),hit:sk(0,-14,[-.1,.68,.42],PK_DIR,1),thru:sk(-60,-40,[.16,.55,.34],PK_DIR,1),back:sk(24,16,[-.24,.76,.34],PK_DIR,1)};

function pickVM(dt,held){const g=PICK.vm;if(PICK.mine)pickTick(dt);pickFxTick(dt);if(PICK.seams.size)seamTick(dt);if(!g)return;
  g.visible=held==='pickaxe';if(!g.visible)return;
  toolVMPose(g,PICK.mine,PICK_VM);}
const _pk1=new V3();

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
function pickTick(dt){const C=PICK.mine;if(toolSwingTick(C,dt)){PICK.mine=null;toolNext(C);}}
function pickImpact(C){const{H,x,key,o}=C;{const N=PICK.cracks.get(key),p=seamAt(o,N)||(C.sm&&N&&N.seam===C.sm?o.localToWorld(C.sm.lp.clone()):null);C.seam=!!p;if(p){H.p.copy(p);H.n.copy(PICK.cracks.get(key).seam.ln).transformDirection(o.matrixWorld);}}
  /* a sharp crack of stone on stone */
  sfx('mine');noise(.05,4200,1,.3,'highpass');tone(1900,1300,.07,'square',.05);tone(140,80,.18,'sine',.25);AXE.shake=.035;
  pickSparks(H.p,H.n,H.tu,16);
  axeChips(H.p,H.n,H.tu,14,[0xbab4aa,0x8f8a82,0xd8d2c6,0x6d6861]);pickDust(H.p,H.n,3,.5);
  const N=PICK.cracks.get(key)||{n:0};N.n++;PICK.cracks.set(key,N);
  if(N.seam&&C.seam){const g=PICK_SEAM[N.s=N.s||0],last=++N.s>=PICK_SEAM.length;seamHit(o,N,H,last);seamOff(N);if(!last){profile.res.stone+=g;saveProfile();save();renderInv();toast(`+${g} stone`,true);seamOpen(o,N,H);return;}N.won=g;}
  if(N.n<PICK_HITS){pickCrack(o,N,H);if(N.n===PICK_HITS-1)seamOpen(o,N,H);return;}
  /* split apart */
  PICK.cracks.delete(key);seamOff(N);if(N.mesh){N.mesh.parent?.remove(N.mesh);N.mesh.geometry.dispose();}
  pickShatter(o,H);const R_=profile.res,got=N.won||x.def.value;R_.stone+=got;x.rec.t0=Date.now();saveProfile();save();renderInv();
  setTimeout(()=>toast(`Crack! +${got} stone`,true),350);}

/* ---------- the seam ---------- */
const PICK_SEAM=[4,4,7],SEAM_R=.2;
/* is the crosshair on the open seam of this boulder? → where it is */
function seamAt(o,N){if(!N||!N.seam||!fp)return null;const p=o.localToWorld(N.seam.lp.clone()),a=camera.getWorldPosition(new V3()),d=camera.getWorldDirection(new V3()),v=p.clone().sub(a),k=v.dot(d);
  return k>0&&v.addScaledVector(d,-k).length()<SEAM_R?p:null;}
/* a new one on the side he sees, away from the last bite: rays from the eye beside and above the middle of the rock */
function seamOpen(o,N,H){seamOff(N);o.updateMatrixWorld(true);const rm=rockMeshes(o),eye=camera.getWorldPosition(new V3()),up=H.tu,to=H.ctr.clone().sub(eye).normalize(),side=new V3().crossVectors(to,up).normalize(),sz=H.box.getSize(new V3()),w=Math.min(.42,Math.max(sz.x,sz.z)*.36),from=N.last?o.localToWorld(N.last.clone()):H.p;
  let best=null,bs=-1;const rc=new THREE.Raycaster();for(let i=0;i<14;i++){const q=H.ctr.clone().addScaledVector(side,(Math.random()*2-1)*w).addScaledVector(up,Math.random()*.34-.06);rc.set(eye,q.sub(eye).normalize());rc.far=6;const h=rc.intersectObjects(rm,false)[0];if(!h||!h.face)continue;
    const n=h.face.normal.clone().transformDirection(h.object.matrixWorld),face=-n.dot(rc.ray.direction);if(face<.3||h.point.clone().normalize().dot(up)<.5)continue;const f=h.point.clone().sub(playerFeet());f.addScaledVector(up,-f.dot(up));if(f.length()>PICK_REACH)continue;
    const d=Math.min(.42,h.point.distanceTo(from))+face*.12+Math.random()*.08;if(d>bs){bs=d;best={p:h.point.clone(),n};}}
  if(!best)return;const S=N.seam={lp:o.worldToLocal(best.p.clone()),ln:best.n.clone().transformDirection(o.matrixWorld.clone().invert()),o,t:0};N.last=S.lp.clone();
  const geo=pickDrape(o,best.p,best.n,.5,Math.random()*6.28),mk=(i,x)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:seamTex()[i],transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6-i,polygonOffsetUnits:-6-i,side:THREE.DoubleSide,...x}));m.userData.crack=1;m.renderOrder=3+i;o.add(m);return m;};
  S.m=mk(0);S.g=mk(1,{blending:THREE.AdditiveBlending});PICK.seams.add(S);
  try{sample('ck-crack',{g:.35,rate:.55+Math.random()*.1});}catch(e){}}
function seamOff(N){const S=N&&N.seam;if(!S)return;N.seam=null;PICK.seams.delete(S);S.m.parent&&S.m.parent.remove(S.m);S.g.parent&&S.g.parent.remove(S.g);S.m.geometry.dispose();S.m.material.dispose();S.g.material.dispose();}
/* the light in it breathes, stronger while the crosshair is on it; it opens within a tenth of a second */
function seamTick(dt){for(const S of PICK.seams){if(!S.o.parent){PICK.seams.delete(S);continue;}S.t+=dt;const on=!!seamAt(S.o,{seam:S}),k=Math.min(1,S.t/.1);S.on=(S.on||0)+((on?1:0)-(S.on||0))*Math.min(1,dt*14);S.m.material.opacity=k;S.g.material.opacity=k*(.34+.16*Math.sin(S.t*5)+.5*S.on);}}
/* the good blow: a deep crack, a wedge of stone as big as his head flies off, a fan of chips and dust */
function seamHit(o,N,H,last){try{sample('gc-crack',{g:.8,rate:last?.62:.78+Math.random()*.1});sample('car-stone',{g:.7,rate:last?.75:1.0,dur:.9});sample('impact-deep-hard',{g:.55,rate:last?.8:1.15});}catch(e){}AXE.shake=.06;swKickGo(1.5);
  pickSparks(H.p,H.n,H.tu,22);axeChips(H.p,H.n,H.tu,22,[0xbab4aa,0x8f8a82,0xd8d2c6,0x6d6861]);pickDust(H.p,H.n,4,.5);
  const side=new V3().crossVectors(H.tu,H.n).normalize();for(let i=0;i<(last?3:2);i++){const m=new THREE.Mesh(rockGeo(.1,Math.random()*50),rockMat);if(NAT.shardGeo){m.geometry.dispose();m.geometry=NAT.shardGeo(NAT.fx||'granite',i);m.material=NAT.rockMat(NAT.fx||'granite');m.scale.setScalar(i?.8:1.35);}m.castShadow=true;m.position.copy(H.p).addScaledVector(H.n,.10);m.quaternion.random();scene.add(m);
    AXE.fx.push({m,v:H.n.clone().multiplyScalar(1.5+Math.random()*.6).addScaledVector(H.tu,2.3+Math.random()*.7).addScaledVector(side,(i?-1:1)*(.7+Math.random()*.8)),w:new V3().randomDirection().multiplyScalar(5+Math.random()*4),t:0,life:1.5+Math.random()*.4});}}
let SEAM_TEX=null;function seamTex(){if(SEAM_TEX)return SEAM_TEX;let seed=41;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,N=18,pts=[];let dy=0;for(let i=0;i<=N;i++){dy=dy*.72+(rnd()-.5)*20;pts.push([12+i/N*232+(i%N?(rnd()-.5)*8:0),128+dy*Math.sin(Math.PI*(i+.5)/(N+1))]);}
  /* wide in the middle, running out to hairs */const W=i=>1+(15+5*rnd())*Math.pow(Math.sin(Math.PI*i/N),1.3),w=pts.map((p,i)=>W(i));
  const tw=[];for(const[i,a,l]of[[3,-1.1,26],[5,.9,44],[7,-.8,58],[10,1.2,50],[12,-1.0,40],[14,.8,30]]){let[x,y]=pts[i],b=a;const L=[[x,y]];for(let k=0;k<5;k++){b+=(rnd()-.5)*.9;x+=Math.cos(b)*l/5;y+=Math.sin(b)*l/5;L.push([x,y]);}tw.push(L);}
  const mk=f=>{const c=document.createElement('canvas');c.width=c.height=256;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
  const gap=(x,k,e,ox=0)=>{x.beginPath();pts.forEach((p,i)=>x.lineTo(p[0]+ox,p[1]+ox-w[i]*.5*k-e));for(let i=N;i>=0;i--)x.lineTo(pts[i][0]+ox,pts[i][1]+ox+w[i]*.5*k+e);x.closePath();x.fill();};
  const twigs=(x,k,ox=0)=>{for(const L of tw)for(let i=0;i<5;i++){x.lineWidth=k*(1-i/6);x.beginPath();x.moveTo(L[i][0]+ox,L[i][1]+ox);x.lineTo(L[i+1][0]+ox,L[i+1][1]+ox);x.stroke();}};
  SEAM_TEX=[mk(x=>{x.lineJoin=x.lineCap='round';/* crushed pale stone along it, a lit lip on the lower side, then the dark gap */x.filter='blur(5px)';x.fillStyle=x.strokeStyle='rgba(226,214,190,.75)';gap(x,1.5,3);x.filter='none';x.fillStyle=x.strokeStyle='rgba(250,240,218,.9)';gap(x,1.05,1,2.2);twigs(x,5,1.8);x.fillStyle=x.strokeStyle='#120d0a';gap(x,1.05,1.2);twigs(x,5);}),
   mk(x=>{/* light far down in it */x.filter='blur(4px)';x.fillStyle='#ff9a2e';gap(x,.55,0);x.filter='blur(1.5px)';x.fillStyle='#ffc766';gap(x,.22,0);})];return SEAM_TEX;}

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
  o.updateMatrixWorld(true);const P=o.localToWorld(N.lp.clone()),n=N.ln.clone().transformDirection(o.matrixWorld).normalize();
  const geo=pickDrape(o,P,n,.26+.26*(N.n/PICK_HITS));
  if(!N.mesh){N.mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:crackTex(),transparent:true,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,side:THREE.DoubleSide}));N.mesh.userData.crack=1;o.add(N.mesh);}
  else{N.mesh.geometry.dispose();N.mesh.geometry=geo;}}

function pickDrape(o,P,n,size,turn=0){const rm=rockMeshes(o),a1=new V3().crossVectors(n,Math.abs(n.y)<.9?new V3(0,1,0):new V3(1,0,0)).normalize(),t1=a1.applyAxisAngle(n,turn),t2=new V3().crossVectors(n,t1),S=8,pos=[],uv=[],idx=[],inv=o.matrixWorld.clone().invert(),rc=new THREE.Raycaster();
  for(let j=0;j<=S;j++)for(let i=0;i<=S;i++){const u=i/S-.5,v=j/S-.5,q=P.clone().addScaledVector(t1,u*size).addScaledVector(t2,v*size);
    rc.set(q.clone().addScaledVector(n,.3),n.clone().negate());rc.far=.7;const h=rc.intersectObjects(rm,false)[0];
    const w=(h?h.point:q).addScaledVector(n,.006).applyMatrix4(inv);pos.push(w.x,w.y,w.z);uv.push(i/S,j/S);}
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const a=j*(S+1)+i,b=a+1,c=a+S+2,d=a+S+1;idx.push(a,b,c,a,c,d);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();return geo;}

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
