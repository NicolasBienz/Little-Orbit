/* ---------- the water shot: right click while walking (hold it to keep firing) ----------
   The player's glove snaps up into a finger gun (the user's own pointing glove, models/glove_point.glb: index finger out, thumb up),
   and each shot kicks it up about the wrist with a cartoon squash, the thumb dropping like a hammer, flings a wobbly blob of water from the fingertip and goes
   "pew-bloop". The blobs fly where you aim (a little drop on the way), leave a dribble of droplets, and burst into a splash
   (droplets and a spreading splat) on whatever they hit. Any held tool tucks away while the finger gun is out; it comes back
   a moment after the last shot. In third person (and for other players, st.gun) his right arm comes up with the same
   pointing hand and the blob leaves from its fingertip. Right click on the
   rocket still opens its storage.
   Enemies (none yet): push {pos:()=>world V3, r:radius, hit:(orb)=>{...}} onto ENEMIES. Blobs home in a little on an
   enemy near the crosshair (within WATER_AIM radians) and call its hit() when they touch it; WATER_DMG is a blob's damage */
var ENEMIES=[],WATER_DMG=1,WATER_AIM=.12;
var WGUN={tpl:null,vm:null,out:0,idle:9,cool:0,hold:false,kick:0,orbs:[],drops:[],splats:[],rc:new THREE.Raycaster()};
/* the hand: the user's 'point' glove (PSG in 13j): the index finger out along -x, the thumb up +y, the other fingers curled
   under it, palm toward +z. Drawn in glove white with a soft cel shadow, so each finger reads, and an inked pen outline; the
   thumb snaps down like a hammer as it fires (uTh 0..1), in the vertex shader */
const GUN_TH=`uniform float uTh;vec3 gunThumb(vec3 p){float w=smoothstep(.04,.072,p.y)*uTh,a=.95*w;vec2 c=vec2(.03,.045),d=p.xy-c;p.xy=c+vec2(d.x*cos(a)-d.y*sin(a),d.x*sin(a)+d.y*cos(a));return p;}
vec3 gunThumbN(vec3 p,vec3 n){float a=.95*smoothstep(.04,.072,p.y)*uTh;n.xy=vec2(n.x*cos(a)-n.y*sin(a),n.x*sin(a)+n.y*cos(a));return n;}`;
const GUN_U={uTh:{value:0}};
function gunGlove(){const m=new THREE.ShaderMaterial({uniforms:{uTh:GUN_U.uTh,uCol:{value:new THREE.Color('#fffdf3')},uSh:{value:new THREE.Color('#c9c3e2')},uInk:{value:new THREE.Color('#15100d')}},side:THREE.DoubleSide,
    vertexShader:GUN_TH+`varying vec3 vN,vV;void main(){vec3 p=gunThumb(position);vN=normalize(normalMatrix*gunThumbN(position,normal));vec4 mv=modelViewMatrix*vec4(p,1.);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform vec3 uCol,uSh,uInk;varying vec3 vN,vV;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float l=dot(n,normalize(vec3(-.30,.78,.55))),w=fwidth(l),f=dot(n,normalize(vV));
      vec3 c=mix(uSh,uCol,smoothstep(.10-w,.10+w,l));c=mix(uInk,c,smoothstep(.13,.19,f));gl_FragColor=vec4(c,1.);}`,extensions:{derivatives:true}});
  const k=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uTh:GUN_U.uTh,uW:{value:.0042}},vertexShader:GUN_TH+`uniform float uW;void main(){vec3 p=gunThumb(position);float w=uW*(.75+.4*sin(p.x*95.+p.y*61.)*sin(p.z*83.+p.y*37.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p+normalize(normal)*w,1.);}`,
    fragmentShader:`void main(){gl_FragColor=vec4(.08,.06,.05,1.);}`});return[m,k];}
/* first person: held up at the lower right, turned in so you see the hand from its thumb side, the finger on the crosshair */
var WGUN_AT={p:[.155,-.135,-.40],yaw:33,pitch:22,roll:-16,s:.80,sh:[.30,-.50,-.06]};
function wgVM(){if(WGUN.vm||!PSG.geo)return WGUN.vm;const root=new THREE.Group(),kick=new THREE.Group(),hand=new THREE.Group(),A=WGUN_AT,d=Math.PI/180;root.add(kick);
  /* the hand turns about its wrist (kick), so a shot throws the finger up and the wrist stays on the arm */
  hand.quaternion.setFromEuler(new THREE.Euler(A.pitch*d,(-90+A.yaw)*d,0,'YXZ')).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1,0,0),A.roll*d));hand.scale.setScalar(A.s);
  const cuff=PSG.cuff.clone().multiplyScalar(A.s).applyQuaternion(hand.quaternion);kick.position.copy(cuff);hand.position.copy(cuff).negate();kick.add(hand);
  const[mg,mk]=gunGlove();hand.add(new THREE.Mesh(PSG.geo,mk),new THREE.Mesh(PSG.geo,mg));
  const arm=new THREE.Mesh(new THREE.BufferGeometry(),ARM_M),ak=new THREE.Mesh(arm.geometry,INK_ARM);arm.add(ak);root.add(arm);WGUN.arm=arm;WGUN.cuff=cuff;
  root.traverse(o=>{o.frustumCulled=false;o.userData.fpHand=true;});root.visible=false;vmCam.add(root);
  /* a little splash of light at the fingertip as it fires */
  const fl=new THREE.Mesh(new THREE.CircleGeometry(.03,10),new THREE.MeshBasicMaterial({color:0xc8f0ff,transparent:true,depthTest:false}));fl.renderOrder=9;fl.userData.fpHand=true;hand.add(fl);
  WGUN.vm=root;WGUN.kickG=kick;WGUN.hand=hand;WGUN.flash=fl;return root;}
/* the hand and its rubber-hose arm for how far it's out (e 0..1), how hard it's kicking (k 1..0) and how long since the last shot */
function wgPose(e,k,idle){const V=WGUN.vm,A=WGUN_AT,kk=k*k,t=performance.now()/1000,bob=Math.sin(t*2.4)*.004;ARM_M.uniforms.uCol.value.set(fpArmCol());
  const b=e<1?1+2.2*Math.pow(e-1,3)+1.2*Math.pow(e-1,2):1;   /* up with a little overshoot */
  V.position.set(A.p[0]+.03*(1-b),A.p[1]-.40*(1-b)+bob,A.p[2]+.05*(1-b)+.045*kk);V.rotation.set(-.7*(1-b),0,0);
  /* the shot: the finger is thrown up and back, squashed along its length, and springs past its rest before it settles */
  const sp=Math.sin(k*Math.PI*2.2)*k;WGUN.kickG.rotation.set(.62*kk-.12*sp*(1-k),-.10*kk,-.34*kk);const sq=1-.16*kk+.10*sp;WGUN.kickG.scale.set(1+.10*kk,1+.10*kk,sq);
  GUN_U.uTh.value=Math.max(0,Math.min(1,k>.55?1:k/.55));
  /* the arm: out of the cuff the way the wrist points, then down to the shoulder below the screen */
  const w=WGUN.kickG.position.clone(),d=new V3(1,0,0).applyQuaternion(WGUN.hand.quaternion).applyQuaternion(WGUN.kickG.quaternion),s=new V3(...A.sh).sub(V.position).applyQuaternion(V.quaternion.clone().invert()),L=w.distanceTo(s)*.42;
  const g=new THREE.TubeGeometry(new THREE.CubicBezierCurve3(w.clone().addScaledVector(d,-.012),w.clone().addScaledVector(d,L),s.clone().add(new V3(0,L*.7,0)),s),16,.0165,10,false),a=WGUN.arm;
  if(!a.geometry.attributes.position){a.geometry.dispose();a.geometry=g;a.children[0].geometry=g;}else{for(const n of['position','normal']){a.geometry.attributes[n].array.set(g.attributes[n].array);a.geometry.attributes[n].needsUpdate=true;}g.dispose();}}
/* ---- seen from outside (third person, and other players through st.gun {k: 0..1 raised, kick: 1..0, pitch}): his right arm comes up
   level and his glove becomes the same pointing hand (uGun hides his own), the finger where he's aiming. Called from littleHeld ---- */
function wgLocalGun(){return typeof fp!=='undefined'&&fp&&fp.tp&&WGUN.out>.02?{k:WGUN.out,kick:WGUN.kick,pitch:fp.pitch||0}:null;}
const _wgq=new THREE.Quaternion(),_wgm=new THREE.Matrix4(),_wgx=new V3(),_wgy=new V3(),_wgz=new V3();
function littleGun(T,st){const own=T===TOON.av,U=T.U,G=st.gun!==undefined?st.gun:own?wgLocalGun():null,on=G&&G.k>.02&&!st.swim&&!st.sit&&!((st.zen||0)>.25)&&!!PSG.geo;
  if(!on){if(T.gun){T.gun.visible=false;U.uGun.value=0;}return false;}
  const k=Math.min(1,G.k),kk=(G.kick||0)**2,p=Math.max(-1,Math.min(1,G.pitch||0));
  laCalm(T,k,0,.1,0);U.uAbR.value+=(.06-U.uAbR.value)*k;U.uPiR.value+=(1.32+p*.85+.30*kk-U.uPiR.value)*k;T.mov.rotation.y+=.22*k;T.mov.rotation.x-=.05*kk;
  if(!T.gun){const g=T.gun=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0xf4f0ea,roughness:.6,metalness:0,envMapIntensity:.3});T.gunTh={value:0};
    m.onBeforeCompile=sh=>{sh.uniforms.uTh=T.gunTh;sh.vertexShader=GUN_TH+'\n'+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=gunThumb(position);');};m.customProgramCacheKey=()=>'gunhand';
    const h=new THREE.Mesh(PSG.geo,m),i=new THREE.Mesh(PSG.geo,new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uTh:T.gunTh},vertexShader:GUN_TH+'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(gunThumb(position)+normalize(normal)*.0045,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.07,.05,.04,1.);}'}));
    h.castShadow=true;h.frustumCulled=i.frustumCulled=false;i.userData.ink=1;g.add(h,i);
    /* a plug in the open cuff, so you don't look into the glove from behind */const pl=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial({color:0xe6e0d8,roughness:.7}));pl.position.copy(PSG.cuff).add(new V3(-.018,.004,.006));pl.scale.set(.024,.060,.055);pl.rotation.y=-.35;pl.frustumCulled=false;g.add(pl);T.mov.add(g);}
  const up=k>.45;T.gun.visible=up;U.uGun.value=up?1:0;T.gunTh.value=Math.min(1,(G.kick||0)/.55);if(!up)return true;
  /* the glove sits where his own does; its finger points ahead (tipped by the look, thrown up by a shot) */
  littleHandR(T,T.gun.position,_wgq);const a=p+.5*kk;_wgx.set(0,-Math.sin(a),-Math.cos(a));_wgx.applyAxisAngle(_wgy.set(0,1,0),-T.mov.rotation.y);_wgy.set(0,Math.cos(a),-Math.sin(a)).applyAxisAngle(new V3(0,1,0),-T.mov.rotation.y);_wgz.crossVectors(_wgx,_wgy);
  T.gun.quaternion.setFromRotationMatrix(_wgm.makeBasis(_wgx,_wgy,_wgz));const sc=WGUN_TPS*(1+.06*kk);T.gun.scale.set(sc*(1-.12*kk),sc,sc);
  /* the cuff on the end of his arm */T.gun.position.sub(PSG.cuff.clone().multiplyScalar(sc).applyQuaternion(T.gun.quaternion)).add(littleWrist(T,new V3()).sub(littleHandR(T,new V3())));
  return true;}
var WGUN_TPS=1.15;
/* where his right arm meets the glove, in T.mov's space */
function littleWrist(T,out){const g=LH_GLOVE.slice();LH_GLOVE[1]=.40;littleHandR(T,out);LH_GLOVE[0]=g[0];LH_GLOVE[1]=g[1];LH_GLOVE[2]=g[2];return out;}
/* the fingertip in the world (third person) */
function wgTipTP(){const T=TOON.av;if(!T||!T.gun||!T.gun.visible)return null;return T.gun.localToWorld(PSG.tip.clone());}
/* what the blob looks like: cel-shaded water (deep blue edge, light blue middle, a white shine), a dark ink outline */
var WATER_MAT=new THREE.ShaderMaterial({transparent:true,uniforms:{},vertexShader:`varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 vN;void main(){vec3 n=normalize(vN);float f=n.z,s=dot(n,normalize(vec3(-.45,.55,.7)));
    vec3 c=f>.62?vec3(.16,.55,.95):f>.3?vec3(.035,.25,.8):vec3(.012,.08,.45);if(s>.9)c=vec3(1.);else if(s>.82&&s<.86)c=mix(c,vec3(1.),.5);
    gl_FragColor=vec4(c,.9);}`});
var WATER_INK=new THREE.MeshBasicMaterial({color:0x0b2340,side:THREE.BackSide});
var WATER_GEO=new THREE.IcosahedronGeometry(1,3);
function waterBlob(r,ink){if(magSpark())return magSparkBlob(r,ink);const g=new THREE.Group(),m=new THREE.Mesh(WATER_GEO,WATER_MAT);g.add(m);if(ink){const k=new THREE.Mesh(WATER_GEO,WATER_INK);k.scale.setScalar(1.16);g.add(k);}g.scale.setScalar(r);scene.add(g);return g;}
/* the splat on a surface: a ring of water, spreading and fading */
var SPLAT_TEX=null;function splatTex(){if(SPLAT_TEX)return SPLAT_TEX;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.translate(64,64);
  x.fillStyle='#0b2340';for(const[r,s]of[[50,1],[41,0]]){x.beginPath();for(let i=0;i<=16;i++){const a=i/16*Math.PI*2,q=r*(1+.16*Math.sin(i*2.7+1)*(i%2?1:-.4));x.lineTo(Math.cos(a)*q,Math.sin(a)*q);}x.closePath();if(s)x.fill();else{x.globalCompositeOperation='destination-out';x.fill();x.globalCompositeOperation='source-over';}}
  x.fillStyle='#3aa6f2';x.beginPath();for(let i=0;i<=16;i++){const a=i/16*Math.PI*2,q=46*(1+.13*Math.sin(i*2.7+1)*(i%2?1:-.4));x.lineTo(Math.cos(a)*q,Math.sin(a)*q);}x.arc(0,0,40,0,Math.PI*2,true);x.fill();
  SPLAT_TEX=new THREE.CanvasTexture(c);SPLAT_TEX.colorSpace=THREE.SRGBColorSpace;return SPLAT_TEX;}
function wgCanShoot(){return !!fp&&!fp.inRocket&&!fp.dive&&!fp.hs&&!fp.sit?.bath&&!flight&&!scope&&!dlg&&!(ZEN&&ZEN.k>0)&&$('inv').hidden;}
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
  if(!fp.tp&&WGUN.vm){/* worked out with the hand fully raised, in case it's still coming up */wgPose(1,0,0);vmCam.aspect=camera.aspect;vmCam.updateProjectionMatrix();WGUN.vm.updateMatrixWorld(true);
    const t=WGUN.hand.localToWorld(PSG.tip.clone()).project(vmCam),d=new V3(t.x,t.y,.5).unproject(camera).sub(camera.position).normalize();from=camera.position.clone().addScaledVector(d,.55);}
  else if(fp.tp&&wgTipTP())from=wgTipTP();
  else{const fw=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize(),rt=new V3().crossVectors(fw,up);from=avatar.position.clone().addScaledVector(up,.95+(fp.sit?-.4:0)).addScaledVector(rt,.3).addScaledVector(fw,.45);}
  /* aim a touch above so the drop on the way lands it on the spot */
  const dist=tgt.distanceTo(from),T=dist/(wgSk('w4')?34:24),vel=tgt.clone().sub(from).divideScalar(Math.max(T,.02)).addScaledVector(from.clone().normalize(),.5*5*T),sz=wgSk('w3')?.12:.085;
  /* under water it's a jet that goes straight, in a train of bubbles */const wet=wgWet(from);if(wet)vel.copy(tgt).sub(from).normalize().multiplyScalar(wgSk('w4')?30:22);
  const g=waterBlob(sz,true);g.position.copy(from);WGUN.orbs.push({g,vel,t:0,foe,prev:from.clone(),sz,wet});
  /* Triple shot: two more drops, fanned out a little to either side */
  if(wgSk('w5'))for(const a of[-.07,.07]){const v2=vel.clone().applyAxisAngle(from.clone().normalize(),a),g2=waterBlob(sz,true);g2.position.copy(from);WGUN.orbs.push({g:g2,vel:v2,t:0,foe:null,prev:from.clone(),sz,wet});}
  if(wet){atlBubble(from,5,.12);try{sample('atl-dash',{g:.16,rate:2.6,dur:.3});}catch(e){}return;}
  if(magSpark()){magSnd('shot');return;}
  tone(1100,420,.13,'sine',.14);tone(520,1250,.07,'sine',.08,.05);}
/* is this point under the sea of Atlantis? */
function wgWet(p){return typeof ATL!=='undefined'&&ATL.on&&p.length()<ATL_R-.2;}
function wgSplash(p,n,big){if(magSpark())return magSparkHit(p,n,big);const k=big?1.4:1;if(wgWet(p)){atlBubble(p,big?16:9,.35*k);try{sample('atl-bite',{g:.10,rate:2.2,dur:.25});}catch(e){}return;}for(let i=0;i<9;i++){const g=waterBlob(.025+Math.random()*.03*k,false),v=new V3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(1.5+Math.random()*2.5*k).addScaledVector(n,2+Math.random()*2);
    g.position.copy(p).addScaledVector(n,.03);WGUN.drops.push({g,vel:v,t:0,life:.45+Math.random()*.35});}
  const s=new THREE.Mesh(new THREE.PlaneGeometry(.6*k,.6*k),new THREE.MeshBasicMaterial({map:splatTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
  s.position.copy(p).addScaledVector(n,.012);s.quaternion.setFromUnitVectors(new V3(0,0,1),n);s.rotation.z+=Math.random()*6;scene.add(s);WGUN.splats.push({g:s,t:0});
  tone(380,140,.16,'triangle',.11);tone(900,300,.08,'sine',.06,.04);}
function wgTick(dt){
  /* firing while the button is held */
  WGUN.cool-=dt;if(WGUN.hold){if(!wgCanShoot())WGUN.hold=false;else if(WGUN.cool<=0)wgFire();}
  WGUN.idle+=dt;WGUN.kick=Math.max(0,WGUN.kick-dt*5);
  const want=!!fp&&WGUN.idle<1.1&&wgCanShoot();WGUN.out+=((want?1:0)-WGUN.out)*Math.min(1,dt*(want?18:7));
  const vm=wgVM();if(vm){vm.visible=WGUN.out>.02&&!!fp&&!fp.tp;if(vm.visible){const k=WGUN.kick;wgPose(WGUN.out,k,WGUN.idle);
      WGUN.flash.visible=k>.7;if(WGUN.flash.visible){WGUN.flash.position.copy(PSG.tip).add(new V3(-.02,0,0));WGUN.flash.scale.setScalar(1+(1-k)*4);WGUN.flash.material.opacity=(k-.7)/.3;WGUN.flash.quaternion.copy(WGUN.hand.getWorldQuaternion(new THREE.Quaternion()).invert());}}}
  /* the blobs: fly, wobble, drop a little, leave droplets, burst on what they hit */
  for(let i=WGUN.orbs.length-1;i>=0;i--){const O=WGUN.orbs[i],p=O.g.position,up=p.clone().normalize();O.t+=dt;O.prev.copy(p);
    if(O.wet){O.vel.multiplyScalar(Math.exp(-dt*.35));if(!wgWet(p))O.wet=false;else if(Math.random()<dt*55)atlBubble(p,1,.05);}else O.vel.addScaledVector(up,-5*dt);p.addScaledVector(O.vel,dt);
    const v=O.vel.clone().normalize(),w=Math.sin(O.t*38)*.12,z=O.sz||.085;O.g.quaternion.setFromUnitVectors(new V3(0,0,1),v);O.g.scale.set(z*(1-w*.5),z*(1+w*.5),z*(1.25+w));
    if(!O.wet&&Math.random()<dt*30){const d=waterBlob(.018+Math.random()*.014,false);d.position.copy(p);WGUN.drops.push({g:d,vel:O.vel.clone().multiplyScalar(.15).addScaledVector(up,.4),t:0,life:.3});}
    let hit=null;
    for(const E of ENEMIES){const q=E.pos();if(q.distanceTo(p)<(E.r||.5)+.09){hit={p:p.clone(),n:p.clone().sub(q).normalize(),foe:E};break;}}
    if(!hit){const seg=p.clone().sub(O.prev),len=seg.length();if(len>1e-4){WGUN.rc.set(O.prev,seg.divideScalar(len));WGUN.rc.far=len+.09;
      const h=WGUN.rc.intersectObjects([groups.walls,groups.items,groups.floors],true).find(h=>h.object.visible);if(h){let n=h.face?h.face.normal.clone().transformDirection(h.object.matrixWorld):up;if(n.dot(WGUN.rc.ray.direction)>0)n.negate();hit={p:h.point,n};}}}
    if(!hit&&O.wet){const sg=p.clone().sub(O.prev),l=sg.length(),q=l>1e-4?atlRay(O.prev,sg.divideScalar(l),l+.05):1e9;if(q<l+.05)hit={p:O.prev.clone().addScaledVector(sg,q),n:sg.clone().negate()};else if(p.length()<ATL_R-atlDepth(up)+.05)hit={p:p.clone(),n:up.clone()};}
    if(!hit&&MAG.on){/* the walls of Lumbra's houses and towers */const sg=p.clone().sub(O.prev),l=sg.length(),q=l>1e-4?magRay(O.prev,sg.divideScalar(l),l+.05):1e9;if(q<l+.05)hit={p:O.prev.clone().addScaledVector(sg,q),n:sg.clone().negate()};}
    if(!hit&&!O.wet){const d=up,gh=Math.max(groundH(d),-.35);if(p.length()<R+gh+.05)hit={p:d.clone().multiplyScalar(R+gh),n:d.clone()};}
    if(hit||O.t>3){if(hit){const dmg=WATER_DMG*(wgSk('w4')?1.5:1)*buffMul('dmg');wgSplash(hit.p,hit.n,!!hit.foe||wgSk('w3'));if(hit.foe&&hit.foe.hit)try{hit.foe.hit({dmg,p:hit.p,dir:O.vel.clone().normalize()});}catch(e){console.warn(e);}
        /* Big splash: everyone else within 2 m gets half */
        if(wgSk('w3'))for(const E of ENEMIES.slice()){if(E===hit.foe||!E.hit||hit.foe&&E.grp&&E.grp===hit.foe.grp)continue;/* not the other parts of the one it hit */const q=E.pos();if(q.distanceTo(hit.p)<2+(E.r||.5)*.5)try{E.hit({dmg:dmg*.5,p:hit.p,dir:q.clone().sub(hit.p).normalize()});}catch(e){}}}
      O.g.removeFromParent();WGUN.orbs.splice(i,1);}}
  for(let i=WGUN.drops.length-1;i>=0;i--){const D=WGUN.drops[i];D.t+=dt;const up=D.g.position.clone().normalize();D.vel.addScaledVector(up,-9*dt);D.g.position.addScaledVector(D.vel,dt);
    const f=1-D.t/D.life;D.g.scale.multiplyScalar(f>0?Math.pow(.2,dt/D.life):0);if(D.t>D.life){D.g.removeFromParent();WGUN.drops.splice(i,1);}}
  for(let i=WGUN.splats.length-1;i>=0;i--){const S=WGUN.splats[i];S.t+=dt;const k=S.t/.55;S.g.scale.setScalar(.5+1.1*Math.sqrt(Math.min(1,k)));S.g.material.opacity=1-k*k;if(k>=1){S.g.removeFromParent();S.g.geometry.dispose();S.g.material.dispose();WGUN.splats.splice(i,1);}}}
