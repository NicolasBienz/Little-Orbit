/* ---------- the water shot: right click while walking (hold it to keep firing) ----------
   The player's glove snaps up into a finger gun (the user's own model, blender/fingergun from models/hands/finger_gun.glb),
   and each shot kicks it up and back with a cartoon squash, flings a wobbly blob of water from the fingertip and goes
   "pew-bloop". The blobs fly where you aim (a little drop on the way), leave a dribble of droplets, and burst into a splash
   (droplets and a spreading splat) on whatever they hit. Any held tool tucks away while the finger gun is out; it comes back
   a moment after the last shot. In third person the blob leaves from the character's right hand. Right click on the
   rocket still opens its storage.
   Enemies (none yet): push {pos:()=>world V3, r:radius, hit:(orb)=>{...}} onto ENEMIES. Blobs home in a little on an
   enemy near the crosshair (within WATER_AIM radians) and call its hit() when they touch it; WATER_DMG is a blob's damage */
var ENEMIES=[],WATER_DMG=1,WATER_AIM=.12;
var WGUN={tpl:null,vm:null,out:0,idle:9,cool:0,hold:false,kick:0,orbs:[],drops:[],splats:[],rc:new THREE.Raycaster()};
/* the barrel fingers' tip and the thumb's top in the model (blender/fingergun/prep.py prints them; three.js frame: the
   fingers point along -x, the thumb up +y) */
var WGUN_TIP=new V3(-.1502,-.0078,-.0032);
loadModel('fingergun','fingergun.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh&&!WGUN.tpl){const g=floatGeo(o.geometry.clone());g.applyMatrix4(o.matrixWorld);g.computeVertexNormals();WGUN.tpl=g;}});});
/* the glove in front of the camera: drawn like the other first-person gloves (flat white, an inked pen outline) */
function wgVM(){if(WGUN.vm||!WGUN.tpl)return WGUN.vm;const root=new THREE.Group(),kick=new THREE.Group(),hand=new THREE.Group();root.add(kick);kick.add(hand);
  hand.add(new THREE.Mesh(WGUN.tpl,drawnMat('#f6f3ec',.3)),new THREE.Mesh(WGUN.tpl,penMat(.0032)));
  hand.rotation.set(0,-Math.PI/2+.15,.35,'YXZ');hand.scale.setScalar(.6);   /* a right hand: fingers forward and in toward the crosshair, thumb up */
  root.userData.fpHand=true;root.traverse(o=>{o.frustumCulled=false;o.userData.fpHand=true;});root.visible=false;vmCam.add(root);
  /* a little splash of light at the fingertip as it fires */
  const fl=new THREE.Mesh(new THREE.CircleGeometry(.03,10),new THREE.MeshBasicMaterial({color:0xc8f0ff,transparent:true,depthTest:false}));fl.renderOrder=9;hand.add(fl);
  WGUN.vm=root;WGUN.kickG=kick;WGUN.hand=hand;WGUN.flash=fl;return root;}
/* what the blob looks like: cel-shaded water (deep blue edge, light blue middle, a white shine), a dark ink outline */
var WATER_MAT=new THREE.ShaderMaterial({transparent:true,uniforms:{},vertexShader:`varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 vN;void main(){vec3 n=normalize(vN);float f=n.z,s=dot(n,normalize(vec3(-.45,.55,.7)));
    vec3 c=f>.62?vec3(.16,.55,.95):f>.3?vec3(.035,.25,.8):vec3(.012,.08,.45);if(s>.9)c=vec3(1.);else if(s>.82&&s<.86)c=mix(c,vec3(1.),.5);
    gl_FragColor=vec4(c,.9);}`});
var WATER_INK=new THREE.MeshBasicMaterial({color:0x0b2340,side:THREE.BackSide});
var WATER_GEO=new THREE.IcosahedronGeometry(1,3);
function waterBlob(r,ink){const g=new THREE.Group(),m=new THREE.Mesh(WATER_GEO,WATER_MAT);g.add(m);if(ink){const k=new THREE.Mesh(WATER_GEO,WATER_INK);k.scale.setScalar(1.16);g.add(k);}g.scale.setScalar(r);scene.add(g);return g;}
/* the splat on a surface: a ring of water, spreading and fading */
var SPLAT_TEX=null;function splatTex(){if(SPLAT_TEX)return SPLAT_TEX;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.translate(64,64);
  x.fillStyle='#0b2340';for(const[r,s]of[[50,1],[41,0]]){x.beginPath();for(let i=0;i<=16;i++){const a=i/16*Math.PI*2,q=r*(1+.16*Math.sin(i*2.7+1)*(i%2?1:-.4));x.lineTo(Math.cos(a)*q,Math.sin(a)*q);}x.closePath();if(s)x.fill();else{x.globalCompositeOperation='destination-out';x.fill();x.globalCompositeOperation='source-over';}}
  x.fillStyle='#3aa6f2';x.beginPath();for(let i=0;i<=16;i++){const a=i/16*Math.PI*2,q=46*(1+.13*Math.sin(i*2.7+1)*(i%2?1:-.4));x.lineTo(Math.cos(a)*q,Math.sin(a)*q);}x.arc(0,0,40,0,Math.PI*2,true);x.fill();
  SPLAT_TEX=new THREE.CanvasTexture(c);SPLAT_TEX.colorSpace=THREE.SRGBColorSpace;return SPLAT_TEX;}
function wgCanShoot(){return !!fp&&!fp.inRocket&&!fp.dive&&!flight&&!scope&&!dlg&&!(ZEN&&ZEN.k>0)&&$('inv').hidden;}
/* right mouse button: shoot (or open the rocket's storage when that's what you're looking at) */
function wgPress(){aimCenter();const o=pickObj([groups.items],5);if(o&&state.items[o.userData.key]?.type==='wreck'){fpInteract('rclick');return;}if(!wgCanShoot()){fpInteract('rclick');return;}WGUN.hold=true;if(WGUN.cool<=0)wgFire();}
function wgRelease(){WGUN.hold=false;}
addEventListener('mouseup',e=>{if(e.button===2)wgRelease();});document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)wgRelease();});
/* the War Zone skills (12zs): w1 fires faster, w2 homes in from further off, w3 bigger drops that splash, w4 faster and harder, w5 three at once */
function wgSk(id){try{return skillHas(id);}catch(e){return false;}}
function wgFire(){WGUN.cool=wgSk('w1')?.16:.24;WGUN.idle=0;WGUN.kick=1;
  /* where it's going: the crosshair, or an enemy right by it */
  ndc.set(0,0);WGUN.rc.setFromCamera(ndc,camera);if(fp.tp)WGUN.rc.ray.origin.copy(tpEye);
  /* third person from the front: the camera looks back at you, so aim where Little is looking instead (his facing, tipped by the look pitch) */
  if(fp.tp&&fp.front){const U0=(fp.up||fp.p).clone().normalize(),fw=fp.f.clone().addScaledVector(U0,-fp.f.dot(U0)).normalize(),pt=fp.pitch||0;
    WGUN.rc.ray.direction.copy(fw.multiplyScalar(Math.cos(pt)).addScaledVector(U0,Math.sin(pt))).normalize();}
  const O=WGUN.rc.ray.origin.clone(),D=WGUN.rc.ray.direction.clone();
  WGUN.rc.far=45;const h=WGUN.rc.intersectObjects([groups.walls,groups.items,groups.floors,planet],true).find(h=>h.object.visible&&!(h.object.material&&h.object.material.transparent&&h.object.material.opacity<.3));
  let tgt=h?h.point.clone():O.clone().addScaledVector(D,45),foe=null,best=WATER_AIM*(wgSk('w2')?2:1);
  for(const E of ENEMIES){const p=E.pos(),v=p.clone().sub(O),a=v.angleTo(D);if(a<best&&v.length()<45){best=a;foe=E;tgt=p;}}
  /* where it leaves from: the fingertip on screen (first person) or the character's right hand */
  let from;const up=fp.up||fp.p;
  if(!fp.tp&&WGUN.vm){/* worked out with the glove fully raised, in case it's still coming up */const V=WGUN.vm,ps=V.position.clone(),rs=V.rotation.clone(),K=WGUN.kickG,kq=K.quaternion.clone(),kp=K.position.clone(),ks=K.scale.clone();
    V.position.set(.2,-.14,-.44);V.rotation.set(.04,.05,0);K.position.set(0,0,0);K.rotation.set(0,0,0);K.scale.set(1,1,1);vmCam.aspect=camera.aspect;vmCam.updateProjectionMatrix();V.updateMatrixWorld(true);
    const t=WGUN.hand.localToWorld(WGUN_TIP.clone()).project(vmCam);V.position.copy(ps);V.rotation.copy(rs);K.quaternion.copy(kq);K.position.copy(kp);K.scale.copy(ks);const d=new V3(t.x,t.y,.5).unproject(camera).sub(camera.position).normalize();from=camera.position.clone().addScaledVector(d,.55);}
  else{const fw=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize(),rt=new V3().crossVectors(fw,up);from=avatar.position.clone().addScaledVector(up,.95+(fp.sit?-.4:0)).addScaledVector(rt,.3).addScaledVector(fw,.45);}
  /* aim a touch above so the drop on the way lands it on the spot */
  const dist=tgt.distanceTo(from),T=dist/(wgSk('w4')?34:24),vel=tgt.clone().sub(from).divideScalar(Math.max(T,.02)).addScaledVector(from.clone().normalize(),.5*5*T),sz=wgSk('w3')?.12:.085;
  const g=waterBlob(sz,true);g.position.copy(from);WGUN.orbs.push({g,vel,t:0,foe,prev:from.clone(),sz});
  /* Triple shot: two more drops, fanned out a little to either side */
  if(wgSk('w5'))for(const a of[-.07,.07]){const v2=vel.clone().applyAxisAngle(from.clone().normalize(),a),g2=waterBlob(sz,true);g2.position.copy(from);WGUN.orbs.push({g:g2,vel:v2,t:0,foe:null,prev:from.clone(),sz});}
  tone(1100,420,.13,'sine',.14);tone(520,1250,.07,'sine',.08,.05);}
function wgSplash(p,n,big){const k=big?1.4:1;for(let i=0;i<9;i++){const g=waterBlob(.025+Math.random()*.03*k,false),v=new V3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(1.5+Math.random()*2.5*k).addScaledVector(n,2+Math.random()*2);
    g.position.copy(p).addScaledVector(n,.03);WGUN.drops.push({g,vel:v,t:0,life:.45+Math.random()*.35});}
  const s=new THREE.Mesh(new THREE.PlaneGeometry(.6*k,.6*k),new THREE.MeshBasicMaterial({map:splatTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
  s.position.copy(p).addScaledVector(n,.012);s.quaternion.setFromUnitVectors(new V3(0,0,1),n);s.rotation.z+=Math.random()*6;scene.add(s);WGUN.splats.push({g:s,t:0});
  tone(380,140,.16,'triangle',.11);tone(900,300,.08,'sine',.06,.04);}
function wgTick(dt){
  /* firing while the button is held */
  WGUN.cool-=dt;if(WGUN.hold){if(!wgCanShoot())WGUN.hold=false;else if(WGUN.cool<=0)wgFire();}
  WGUN.idle+=dt;WGUN.kick=Math.max(0,WGUN.kick-dt*5);
  const want=!!fp&&!fp.tp&&WGUN.idle<1.1&&wgCanShoot();WGUN.out+=((want?1:0)-WGUN.out)*Math.min(1,dt*(want?18:7));
  const vm=wgVM();if(vm){vm.visible=WGUN.out>.02;if(vm.visible){const e=WGUN.out,k=WGUN.kick,kk=k*k;
      vm.position.set(.2,-.14-.32*(1-e)+.008*Math.sin(performance.now()/400),-.44);vm.rotation.set(.04-.5*(1-e),.05,0);
      /* the kick: snaps up and back, squashed along the barrel, then springs out again */
      WGUN.kickG.rotation.set(.55*kk,0,-.12*kk);WGUN.kickG.position.set(0,.02*kk,.06*kk);const sq=1-.18*kk+.12*Math.sin(k*Math.PI)*k;WGUN.kickG.scale.set(1+.1*kk,1+.06*kk,sq);
      WGUN.flash.visible=k>.7;if(WGUN.flash.visible){WGUN.flash.position.copy(WGUN_TIP).add(new V3(-.02,0,0));WGUN.flash.scale.setScalar(1+(1-k)*4);WGUN.flash.material.opacity=(k-.7)/.3;WGUN.flash.quaternion.copy(WGUN.hand.getWorldQuaternion(new THREE.Quaternion()).invert());}}}
  /* the blobs: fly, wobble, drop a little, leave droplets, burst on what they hit */
  for(let i=WGUN.orbs.length-1;i>=0;i--){const O=WGUN.orbs[i],p=O.g.position,up=p.clone().normalize();O.t+=dt;O.prev.copy(p);
    O.vel.addScaledVector(up,-5*dt);p.addScaledVector(O.vel,dt);
    const v=O.vel.clone().normalize(),w=Math.sin(O.t*38)*.12,z=O.sz||.085;O.g.quaternion.setFromUnitVectors(new V3(0,0,1),v);O.g.scale.set(z*(1-w*.5),z*(1+w*.5),z*(1.25+w));
    if(Math.random()<dt*30){const d=waterBlob(.018+Math.random()*.014,false);d.position.copy(p);WGUN.drops.push({g:d,vel:O.vel.clone().multiplyScalar(.15).addScaledVector(up,.4),t:0,life:.3});}
    let hit=null;
    for(const E of ENEMIES){const q=E.pos();if(q.distanceTo(p)<(E.r||.5)+.09){hit={p:p.clone(),n:p.clone().sub(q).normalize(),foe:E};break;}}
    if(!hit){const seg=p.clone().sub(O.prev),len=seg.length();if(len>1e-4){WGUN.rc.set(O.prev,seg.divideScalar(len));WGUN.rc.far=len+.09;
      const h=WGUN.rc.intersectObjects([groups.walls,groups.items,groups.floors],true).find(h=>h.object.visible);if(h){let n=h.face?h.face.normal.clone().transformDirection(h.object.matrixWorld):up;if(n.dot(WGUN.rc.ray.direction)>0)n.negate();hit={p:h.point,n};}}}
    if(!hit){const d=up,gh=Math.max(groundH(d),-.35);if(p.length()<R+gh+.05)hit={p:d.clone().multiplyScalar(R+gh),n:d.clone()};}
    if(hit||O.t>3){if(hit){const dmg=WATER_DMG*(wgSk('w4')?1.5:1);wgSplash(hit.p,hit.n,!!hit.foe||wgSk('w3'));if(hit.foe&&hit.foe.hit)try{hit.foe.hit({dmg,p:hit.p,dir:O.vel.clone().normalize()});}catch(e){console.warn(e);}
        /* Big splash: everyone else within 2 m gets half */
        if(wgSk('w3'))for(const E of ENEMIES.slice()){if(E===hit.foe||!E.hit)continue;const q=E.pos();if(q.distanceTo(hit.p)<2+(E.r||.5)*.5)try{E.hit({dmg:dmg*.5,p:hit.p,dir:q.clone().sub(hit.p).normalize()});}catch(e){}}}
      O.g.removeFromParent();WGUN.orbs.splice(i,1);}}
  for(let i=WGUN.drops.length-1;i>=0;i--){const D=WGUN.drops[i];D.t+=dt;const up=D.g.position.clone().normalize();D.vel.addScaledVector(up,-9*dt);D.g.position.addScaledVector(D.vel,dt);
    const f=1-D.t/D.life;D.g.scale.multiplyScalar(f>0?Math.pow(.2,dt/D.life):0);if(D.t>D.life){D.g.removeFromParent();WGUN.drops.splice(i,1);}}
  for(let i=WGUN.splats.length-1;i>=0;i--){const S=WGUN.splats[i];S.t+=dt;const k=S.t/.55;S.g.scale.setScalar(.5+1.1*Math.sqrt(Math.min(1,k)));S.g.material.opacity=1-k*k;if(k>=1){S.g.removeFromParent();S.g.geometry.dispose();S.g.material.dispose();WGUN.splats.splice(i,1);}}}
