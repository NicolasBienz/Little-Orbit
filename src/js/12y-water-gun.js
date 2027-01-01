/* ---------- the water shot: left click with an empty hotbar slot (hold it to keep firing) ----------
   The player's glove snaps up into a finger gun (the user's own pointing glove, models/glove_point.glb: index finger out, thumb up),
   and each shot kicks it up about the wrist with a cartoon squash, the thumb dropping like a hammer, flings a wobbly blob of water from the fingertip and goes
   "pew-bloop". One blob a shot (the user's rule). The blobs fly where you aim (a little drop on the way), leave a dribble of droplets, and burst into a splash
   (droplets and a spreading splat) on whatever they hit. Any held tool tucks away while the finger gun is out.
   The user's rules: it stays up (WGUN.up) until you pick something else in the hotbar or do something: using a thing, a door (door, rocket, storage...), any panel, swimming away from it
   (`wgAway`, `wgStay`); two to three shots a second; and the shot is one movement worked out for every frame (`wgShot`), from the first frame to the hand lying still again:
   thrown up, held a moment, down past its rest, up a hair, still. The next shot never cuts it off (`wgCool` is at least as long). In third person (and for other players, st.gun) his right arm comes up with the same
   pointing hand and the blob leaves from its fingertip. Right click on the
   rocket still opens its storage.
   Enemies (none yet): push {pos:()=>world V3, r:radius, hit:(orb)=>{...}} onto ENEMIES. Blobs home in a little on an
   enemy near the crosshair (within WATER_AIM radians) and call its hit() when they touch it; WATER_DMG is a blob's damage */
var ENEMIES=[],WATER_DMG=1,WATER_AIM=.12;
var WGUN={tpl:null,vm:null,up:false,q:false,s:9,out:0,idle:9,/* below 0: a film holds it up (13og) */cool:0,hold:false,orbs:[],drops:[],splats:[],rc:new THREE.Raycaster()};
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
/* smooth curves through [when 0..1, value]: standing still for an instant at every key, so there's never a jerk */
function wgKey(K,t){if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<K[i][0]){const a=K[i-1],b=K[i],k=(t-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*k*k*k*(k*(k*6-15)+10);}return K[K.length-1][1];}
const WG_K={up:[[0,0],[.13,.64],[.21,.60],[.50,-.13],[.72,.045],[.88,-.012],[1,0]],turn:[[0,0],[.14,-.11],[.54,.03],[.8,-.006],[1,0]],roll:[[0,0],[.15,-.34],[.52,.08],[.76,-.025],[1,0]],
  back:[[0,0],[.10,.062],[.20,.052],[.50,-.014],[.74,.004],[1,0]],rise:[[0,0],[.17,.026],[.55,-.012],[.78,.004],[1,0]],len:[[0,1],[.06,.78],[.19,1.09],[.36,.96],[.58,1.025],[.80,.995],[1,1]],
  th:[[0,0],[.06,1],[.27,1],[.56,-.12],[.74,.04],[1,0]],arm:[[0,0],[.20,.055],[.58,-.022],[.80,.007],[1,0]],fl:[[0,0],[.03,1],[.20,0]]},WG_REST=9;
/* the shot, s seconds after it was fired: how far each part is from its rest. Whole movement: wgLen() seconds */
const wgCool=()=>(wgSk('w1')?.48/SKX.fire:.48)*(MZRD.on?MZRN.cool():1),wgLen=()=>wgCool();
function wgShot(s){const t=Math.max(0,s)/wgLen(),o={};for(const k in WG_K)o[k]=t>=1?(k==='len'?1:0):wgKey(WG_K[k],t);return o;}
/* is it up, and may it stay up? */
const wgShown=()=>WGUN.out>.02||WGUN.up||WGUN.idle<0;
function wgAway(){WGUN.up=WGUN.q=WGUN.hold=false;}
/* using something puts it away (doors: toggleDoor, 11; panels and the rocket: wgStay). A right click on nothing doesn't */
addEventListener('keydown',e=>{if(e.code==='Use'&&fp&&WGUN.up&&$('bpTip').classList.contains('on'))wgAway();},true);
function wgStay(){return wgCanShoot()&&WGUN.slot===profile.hotSel&&!heldItem()&&!document.body.classList.contains('invopen')&&!mousePanel()&&!fp.swim===!WGUN.wet;}
function wgPose(e,s){const V=WGUN.vm,A=WGUN_AT,S=wgShot(s),t=performance.now()/1000,W=WGUN.walk||0,ph=WGUN.step||0,bob=Math.sin(t*2.1)*.0035+Math.abs(Math.sin(ph))*.011*W;ARM_M.uniforms.uCol.value.copy(fpArmRgb());
  const b=e<1?1+2.2*Math.pow(e-1,3)+1.2*Math.pow(e-1,2):1;   /* up with a little overshoot */
  V.position.set(A.p[0]+.03*(1-b)+Math.sin(ph)*.007*W,A.p[1]-.40*(1-b)+bob+S.rise,A.p[2]+.05*(1-b)+S.back);V.rotation.set(-.7*(1-b)+Math.sin(t*2.1-.7)*.010,Math.sin(t*1.3)*.008,Math.sin(ph)*.018*W);
  /* the shot: the finger is thrown up and back, squashed along its length, and springs past its rest before it settles */
  const g1=1/Math.sqrt(S.len);WGUN.kickG.rotation.set(S.up,S.turn,S.roll);WGUN.kickG.scale.set(g1,g1,S.len);
  GUN_U.uTh.value=S.th;
  /* the arm: out of the cuff the way the wrist points, then down to the shoulder below the screen */
  const w=WGUN.kickG.position.clone(),d=new V3(1,0,0).applyQuaternion(WGUN.hand.quaternion).applyQuaternion(WGUN.kickG.quaternion),sh=new V3(...A.sh).sub(V.position).applyQuaternion(V.quaternion.clone().invert()),L=w.distanceTo(sh)*.42;
  const g=new THREE.TubeGeometry(new THREE.CubicBezierCurve3(w.clone().addScaledVector(d,-.012),w.clone().addScaledVector(d,L),sh.clone().add(new V3(S.arm*.6,L*.7+S.arm,0)),sh),16,.0165,10,false),a=WGUN.arm;
  if(!a.geometry.attributes.position){a.geometry.dispose();a.geometry=g;a.children[0].geometry=g;}else{for(const n of['position','normal']){a.geometry.attributes[n].array.set(g.attributes[n].array);a.geometry.attributes[n].needsUpdate=true;}g.dispose();}}
/* ---- seen from outside (third person, and other players through st.gun {k: 0..1 raised, kick: 1..0, pitch}): his right arm comes up
   level and his glove becomes the same pointing hand (uGun hides his own), the finger where he's aiming. Called from littleHeld ---- */
function wgLocalGun(){return typeof fp!=='undefined'&&fp&&fp.tp&&WGUN.out>.02?(()=>{const S=wgShot(WGUN.s),k=WGUN.out;return{k:k*k*(3-2*k),kick:S.up/.64,th:S.th,len:S.len,pitch:fp.pitch||0};})():null;}
const _wgq=new THREE.Quaternion(),_wgm=new THREE.Matrix4(),_wgx=new V3(),_wgy=new V3(),_wgz=new V3();
function littleGun(T,st){const own=T===TOON.av,U=T.U,G=st.gun!==undefined?st.gun:own?wgLocalGun():null,on=G&&G.k>.02&&!st.swim&&!st.sit&&!((st.zen||0)>.25)&&!!PSG.geo;
  if(!on){if(T.gun){T.gun.visible=false;U.uGun.value=0;}return false;}
  const k=Math.min(1,G.k),kk=G.kick||0,p=Math.max(-1,Math.min(1,G.pitch||0));
  laCalm(T,k,0,.1,0);U.uAbR.value+=(.06-U.uAbR.value)*k;U.uPiR.value+=(1.32+p*.85+.30*kk-U.uPiR.value)*k;T.mov.rotation.y+=.22*k;T.mov.rotation.x-=.05*kk;
  if(!T.gun){const g=T.gun=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:0xf4f0ea,roughness:.6,metalness:0,envMapIntensity:.3});T.gunTh={value:0};
    m.onBeforeCompile=sh=>{sh.uniforms.uTh=T.gunTh;sh.vertexShader=GUN_TH+'\n'+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=gunThumb(position);');};m.customProgramCacheKey=()=>'gunhand';
    const h=new THREE.Mesh(PSG.geo,m),i=new THREE.Mesh(PSG.geo,new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uTh:T.gunTh},vertexShader:GUN_TH+'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(gunThumb(position)+normalize(normal)*.0045,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.07,.05,.04,1.);}'}));
    h.castShadow=true;h.frustumCulled=i.frustumCulled=false;i.userData.ink=1;g.add(h,i);
    /* a plug in the open cuff, so you don't look into the glove from behind */const pl=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial({color:0xe6e0d8,roughness:.7}));pl.position.copy(PSG.cuff).add(new V3(-.018,.004,.006));pl.scale.set(.024,.060,.055);pl.rotation.y=-.35;pl.frustumCulled=false;g.add(pl);T.mov.add(g);}
  const up=k>.45;T.gun.visible=up;U.uGun.value=up?1:0;T.gunTh.value=G.th!=null?G.th:Math.max(0,Math.min(1,kk*1.4));if(!up)return true;
  /* the glove sits where his own does; its finger points ahead (tipped by the look, thrown up by a shot) */
  littleHandR(T,T.gun.position,_wgq);const a=p+.5*kk;_wgx.set(0,-Math.sin(a),-Math.cos(a));_wgx.applyAxisAngle(_wgy.set(0,1,0),-T.mov.rotation.y);_wgy.set(0,Math.cos(a),-Math.sin(a)).applyAxisAngle(new V3(0,1,0),-T.mov.rotation.y);_wgz.crossVectors(_wgx,_wgy);
  T.gun.quaternion.setFromRotationMatrix(_wgm.makeBasis(_wgx,_wgy,_wgz));const sc=WGUN_TPS,ln=G.len||1;T.gun.scale.set(sc*ln,sc/Math.sqrt(ln),sc/Math.sqrt(ln));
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
function wgCanShoot(){return !!fp&&!(PHU&&PHU.X)&&!(HRD&&HRD.on)&&!fp.inRocket&&!fp.dive&&!fp.hs&&!fp.sit?.bath&&!flight&&!scope&&!dlg&&!(ZEN&&ZEN.k>0)&&$('inv').hidden;}
/* the left button with nothing in hand (leftUse, 06c); held down it keeps firing */
function wgHold(){WGUN.hold=WGUN.q=true;}/* wgTick fires as soon as the hand is up and the last shot has run its course */
function wgRelease(){WGUN.hold=false;}
addEventListener('mouseup',e=>{if(e.button===0)wgRelease();});document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)wgRelease();});
/* the War Zone skills (12zs): w1 fires faster, w2 homes in from further off, w3 bigger drops that splash, w4 faster and harder, w5 one great cannonball of a drop */
function wgSk(id){try{return skillHas(id);}catch(e){return false;}}
function wgFire(){WGUN.cool=wgCool();WGUN.s=0;WGUN.q=false;
  /* where it's going: the crosshair, or an enemy right by it */
  ndc.set(0,0);WGUN.rc.setFromCamera(ndc,camera);if(fp.tp)WGUN.rc.ray.origin.copy(tpEye);
  /* third person from the front: the camera looks back at you, so aim where Little is looking instead (his facing, tipped by the look pitch) */
  if(fp.tp&&fp.front){const U0=(fp.up||fp.p).clone().normalize(),fw=fp.f.clone().addScaledVector(U0,-fp.f.dot(U0)).normalize(),pt=fp.pitch||0;
    WGUN.rc.ray.direction.copy(fw.multiplyScalar(Math.cos(pt)).addScaledVector(U0,Math.sin(pt))).normalize();}
  const O=WGUN.rc.ray.origin.clone(),D=WGUN.rc.ray.direction.clone();
  WGUN.rc.far=45;const h=WGUN.rc.intersectObjects([groups.walls,groups.items,groups.floors,planet],true).find(h=>h.object.visible&&!(h.object.material&&h.object.material.transparent&&h.object.material.opacity<.3));
  let tgt=h?h.point.clone():O.clone().addScaledVector(D,45),foe=null,best=WATER_AIM*(wgSk('w2')?SKX.aim:1);
  for(const E of ENEMIES){const p=(E.aim&&E.aim(O,D)||E.pos()).clone(),v=p.clone().sub(O),a=v.angleTo(D);if(a<best&&v.length()<45){best=a;foe=E;tgt=p;}}
  /* where it leaves from: the fingertip on screen (first person) or the character's right hand */
  let from;const up=fp.up||fp.p;
  if(!fp.tp&&WGUN.vm){/* worked out with the hand fully raised, in case it's still coming up */wgPose(1,WG_REST);vmCam.aspect=camera.aspect;vmCam.updateProjectionMatrix();WGUN.vm.updateMatrixWorld(true);
    const t=WGUN.hand.localToWorld(PSG.tip.clone()).project(vmCam),d=new V3(t.x,t.y,.5).unproject(camera).sub(camera.position).normalize();from=camera.position.clone().addScaledVector(d,.55);}
  else if(fp.tp&&wgTipTP())from=wgTipTP();
  else{const fw=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize(),rt=new V3().crossVectors(fw,up);from=avatar.position.clone().addScaledVector(up,.95+(fp.sit?-.4:0)).addScaledVector(rt,.3).addScaledVector(fw,.45);}
  /* aim a touch above so the drop on the way lands it on the spot */
  const dist=tgt.distanceTo(from),T=dist/(wgSk('w4')?34:24),vel=tgt.clone().sub(from).divideScalar(Math.max(T,.02)).addScaledVector(from.clone().normalize(),.5*5*T),sz=(wgSk('w3')?.12:.085)*(wgSk('w5')?1.35:1);
  /* under water it's a jet that goes straight, in a train of bubbles */const wet=wgWet(from);if(wet)vel.copy(tgt).sub(from).normalize().multiplyScalar(wgSk('w4')?30:22);
  const g=waterBlob(sz,true);g.position.copy(from);WGUN.orbs.push({g,vel,t:0,foe,prev:from.clone(),sz,wet});
  if(wet){atlBubble(from,5,.12);try{sample('atl-dash',{g:.16,rate:2.6,dur:.3});}catch(e){}return;}
  if(magSpark()){magSnd('shot');return;}
  cue('squirt');}
/* is this point under the sea of Atlantis? */
function wgWet(p){return typeof ATL!=='undefined'&&ATL.on&&p.length()<ATL_R-.2;}
function wgSplash(p,n,big){if(magSpark())return magSparkHit(p,n,big);const k=big?1.4:1;if(wgWet(p)){atlBubble(p,big?16:9,.35*k);try{sample('atl-bite',{g:.10,rate:2.2,dur:.25});}catch(e){}return;}for(let i=0;i<9;i++){const g=waterBlob(.025+Math.random()*.03*k,false),v=new V3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(1.5+Math.random()*2.5*k).addScaledVector(n,2+Math.random()*2);
    g.position.copy(p).addScaledVector(n,.03);WGUN.drops.push({g,vel:v,t:0,life:.45+Math.random()*.35});}
  const s=new THREE.Mesh(new THREE.PlaneGeometry(.6*k,.6*k),new THREE.MeshBasicMaterial({map:splatTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
  s.position.copy(p).addScaledVector(n,.012);s.quaternion.setFromUnitVectors(new V3(0,0,1),n);s.rotation.z+=Math.random()*6;scene.add(s);WGUN.splats.push({g:s,t:0});
  cue('splat',{g:Math.max(.35,Math.min(1,7/p.distanceTo(camera.position)))});}/* also a fish leaving the water: far off it is softer */
function wgTick(dt){
  /* firing while the button is held */
  WGUN.cool-=dt;WGUN.s+=dt;WGUN.idle+=dt;if((WGUN.hold||WGUN.q)&&!wgCanShoot())WGUN.hold=WGUN.q=false;
  if(WGUN.hold||WGUN.q){if(!WGUN.up){WGUN.up=true;WGUN.slot=profile.hotSel;WGUN.wet=!!fp.swim;}}else if(WGUN.up&&!(fp&&wgStay()))WGUN.up=false;
  const want=!!fp&&(WGUN.up||WGUN.idle<0)&&wgCanShoot();WGUN.out=want?Math.min(1,WGUN.out+dt/.13):Math.max(0,WGUN.out-dt/.24);
  if((WGUN.hold||WGUN.q)&&WGUN.cool<=0&&WGUN.out>=1)wgFire();
  /* walking: the hand sways with his steps */
  if(fp){const p=fp.p,v=WGUN.lp?Math.min(8,p.distanceTo(WGUN.lp)*R/Math.max(dt,.001)):0;(WGUN.lp=WGUN.lp||new V3()).copy(p);WGUN.walk=(WGUN.walk||0)+(Math.min(1,v/3)-(WGUN.walk||0))*Math.min(1,dt*7);WGUN.step=(WGUN.step||0)+dt*(4+v*1.25)*(WGUN.walk>.02?1:0);}
  const vm=wgVM();if(vm){vm.visible=WGUN.out>.02&&!!fp&&!fp.tp;if(vm.visible){const k=wgShot(WGUN.s).fl;wgPose(WGUN.out,WGUN.s);
      WGUN.flash.visible=k>.02;if(WGUN.flash.visible){WGUN.flash.position.copy(PSG.tip).add(new V3(-.02,0,0));WGUN.flash.scale.setScalar(1+Math.min(1,WGUN.s/(.2*wgLen()))*3);WGUN.flash.material.opacity=k;WGUN.flash.quaternion.copy(WGUN.hand.getWorldQuaternion(new THREE.Quaternion()).invert());}}}
  /* the blobs: fly, wobble, drop a little, leave droplets, burst on what they hit */
  for(let i=WGUN.orbs.length-1;i>=0;i--){const O=WGUN.orbs[i],p=O.g.position,up=p.clone().normalize();O.t+=dt;O.prev.copy(p);
    if(O.wet){O.vel.multiplyScalar(Math.exp(-dt*.35));if(!wgWet(p))O.wet=false;else if(Math.random()<dt*55)atlBubble(p,1,.05);}else O.vel.addScaledVector(up,-5*dt);p.addScaledVector(O.vel,dt);
    const v=O.vel.clone().normalize(),w=Math.sin(O.t*38)*.12,z=O.sz||.085;O.g.quaternion.setFromUnitVectors(new V3(0,0,1),v);O.g.scale.set(z*(1-w*.5),z*(1+w*.5),z*(1.25+w));
    if(!O.wet&&Math.random()<dt*30){const d=waterBlob(.018+Math.random()*.014,false);d.position.copy(p);WGUN.drops.push({g:d,vel:O.vel.clone().multiplyScalar(.15).addScaledVector(up,.4),t:0,life:.3});}
    let hit=null;
    for(const E of ENEMIES){if(E.test){/* its own shape (13f1) */const h=E.test(O.prev,p,.09);if(h){hit={p:h.p.clone(),n:h.n.clone(),foe:E,spot:h.spot};break;}continue;}const q=E.pos(),rr=(E.r||.5)+.09,L2=O.prev.distanceToSquared(p);/* the nearest point of this frame's way, not only its end: on a slow machine a drop flies over a metre a frame */
      const c=p.clone();if(L2>1e-8)c.lerpVectors(O.prev,p,Math.max(0,Math.min(1,((q.x-O.prev.x)*(p.x-O.prev.x)+(q.y-O.prev.y)*(p.y-O.prev.y)+(q.z-O.prev.z)*(p.z-O.prev.z))/L2)));if(q.distanceTo(c)<rr){hit={p:c,n:c.distanceToSquared(q)>1e-6?c.clone().sub(q).normalize():O.vel.clone().normalize().negate(),foe:E};break;}}
    if(!hit){const seg=p.clone().sub(O.prev),len=seg.length();if(len>1e-4){WGUN.rc.set(O.prev,seg.divideScalar(len));WGUN.rc.far=len+.09;
      const h=WGUN.rc.intersectObjects([groups.walls,groups.items,groups.floors],true).find(h=>h.object.visible&&!LIV.skin(h.object));if(h){let n=h.face?h.face.normal.clone().transformDirection(h.object.matrixWorld):up;if(n.dot(WGUN.rc.ray.direction)>0)n.negate();hit={p:h.point,n};}}}
    if(!hit&&O.wet){const sg=p.clone().sub(O.prev),l=sg.length(),q=l>1e-4?atlRay(O.prev,sg.divideScalar(l),l+.05):1e9;if(q<l+.05)hit={p:O.prev.clone().addScaledVector(sg,q),n:sg.clone().negate()};else if(p.length()<ATL_R-atlDepth(up)+.05)hit={p:p.clone(),n:up.clone()};}
    if(!hit&&MAG.on){/* the walls of Lumbra's houses and towers */const sg=p.clone().sub(O.prev),l=sg.length(),q=l>1e-4?magRay(O.prev,sg.divideScalar(l),l+.05):1e9;if(q<l+.05)hit={p:O.prev.clone().addScaledVector(sg,q),n:sg.clone().negate()};}
    if(!hit&&MZRD.on)hit=MZRorb(O,p);
    if(!hit&&BOSS.live&&!BOSS.dead&&BOSS.g)hit=bossSplash(p);
    if(!hit&&!O.wet){const d=up,gh=Math.max(groundH(d),poolTop(d)??-.35);if(p.length()<R+gh+.05)hit={p:d.clone().multiplyScalar(R+gh),n:d.clone()};}
    if(hit||O.t>3){if(hit){const dmg=WATER_DMG*(wgSk('w4')?SKX.hard:1)*(wgSk('w5')?SKX.ball:1)*buffMul('dmg')*(O.mz||1);wgSplash(hit.p,hit.n,!!hit.foe||wgSk('w3'));if(hit.foe&&hit.foe.hit)wzStrike(hit.foe,{dmg,orb:O,p:hit.p,dir:O.vel.clone().normalize(),k:'finger',spot:hit.spot,kb:.35});
        /* Big splash: everyone else within 2 m gets half */
        if(wgSk('w3'))for(const E of ENEMIES.slice()){if(E===hit.foe||!E.hit||hit.foe&&E.grp&&E.grp===hit.foe.grp)continue;/* not the other parts of the one it hit */const q=E.pos();if(q.distanceTo(hit.p)<SKX.splash+(E.r||.5)*.5)try{E.hit({fin:1,dmg:dmg*.5,p:hit.p,dir:q.clone().sub(hit.p).normalize()});}catch(e){}}}
      O.g.removeFromParent();WGUN.orbs.splice(i,1);}}
  for(let i=WGUN.drops.length-1;i>=0;i--){const D=WGUN.drops[i];D.t+=dt;const up=D.g.position.clone().normalize();D.vel.addScaledVector(up,-9*dt);D.g.position.addScaledVector(D.vel,dt);
    const f=1-D.t/D.life;D.g.scale.multiplyScalar(f>0?Math.pow(.2,dt/D.life):0);if(D.t>D.life){D.g.removeFromParent();WGUN.drops.splice(i,1);}}
  for(let i=WGUN.splats.length-1;i>=0;i--){const S=WGUN.splats[i];S.t+=dt;const k=S.t/.55;S.g.scale.setScalar(.5+1.1*Math.sqrt(Math.min(1,k)));S.g.material.opacity=1-k*k;if(k>=1){S.g.removeFromParent();S.g.geometry.dispose();S.g.material.dispose();WGUN.splats.splice(i,1);}}}
