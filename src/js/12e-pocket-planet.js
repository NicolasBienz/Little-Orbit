/* ---------- opening the planet editor (B): your character pulls a tiny copy of your world out of their pocket,
   holds it up, and the camera dives into it. The tiny planet is lined up so that at the end of the dive it looks just
   like the real planet seen from the editor camera, so the cut to the editor is seamless.
   Settings → "Pocket planet animation" turns it off (then B opens the editor straight away, as before). ---------- */
var POCKET=null;
const PK={turn:.5,pocket:.95,lift:1.45,hover:1.8,zoom:2.85};
function pocketOpen(){
  if(fp&&!TOON.av&&TOON.tpl){TOON.av=newToon();avatar.add(TOON.av.root);}if(TOON.av)avatar.children.forEach(ch=>ch.visible=ch===TOON.av.root);
  if(SET.pocket===false||!fp||fp.inRocket||fp.dive||flight||scope||fp.swim||!TOON.av){exitFP();return;}
  const U=(fp.up||fp.p).clone().normalize(),fh=fp.f.clone().addScaledVector(U,-fp.f.dot(U)).normalize(),feet=fp.p.clone().normalize().multiplyScalar(R+(fp.y||0));
  /* where the editor camera will be (same maths as updateCamera uses once you're out of walking) */
  const cf=fp.p.clone().normalize(),ct=fh.clone(),dist=Math.min(cam.dist,24),focus=cf.clone().multiplyScalar(R);
  const P1=focus.clone().addScaledVector(ct,-Math.cos(cam.pitch)*dist).addScaledVector(cf,Math.sin(cam.pitch)*dist);
  const m4=new THREE.Matrix4().lookAt(P1,focus,cf),Q1=new THREE.Quaternion().setFromRotationMatrix(m4);
  /* the tiny planet: the same ground and water shaders, and copies of everything built on it */
  const s=.17/R,mini=new THREE.Group();mini.add(new THREE.Mesh(planetGeo(R),planetMat));const wm=new THREE.Mesh(planetGeo(R),waterMat);wm.scale.setScalar(1-.35/R);wm.renderOrder=1;mini.add(wm);
  for(const k of['lots','walls','floors','items'])try{const c=groups[k].clone(true);mini.add(c);}catch(e){}
  mini.traverse(o=>{o.frustumCulled=false;});mini.scale.setScalar(0);scene.add(mini);
  /* a backdrop around the tiny planet that fades in as we dive, the colour of the sky the editor will show */
  const cr=P1.length(),k=Math.max(THREE.MathUtils.smoothstep(cr,R*1.5,R*4.2),0),bgc=theme==='earth'?SKY.clone().lerp(SPACE,k):scene.background.clone();
  const back=new THREE.Mesh(new THREE.SphereGeometry(1.0,32,16),new THREE.MeshBasicMaterial({color:bgc,side:THREE.BackSide,transparent:true,opacity:0,depthWrite:false,fog:false}));back.renderOrder=-1;scene.add(back);
  POCKET={t:0,U,fh,feet,P1,Q1,s,mini,back,cp0:camera.position.clone(),cq0:camera.quaternion.clone(),fov0:camera.fov,held:new V3()};
  try{tone(380,620,.18,'triangle',.05);}catch(e){}}
/* the right hand: into the pocket, out with the planet, held up in front */
function pocketHand(T,i,hand){if(!POCKET||T!==TOON.av||i!==1)return;const t=POCKET.t,e=k=>k*k*(3-2*k);
  const idle=_v[6].set(-.3,.6,.05),pocket=_v[7].set(-.27,.5,.02),up=new V3(-.1,.95,.62);
  if(t<PK.turn)hand.copy(idle);else if(t<PK.pocket)hand.lerpVectors(idle,pocket,e((t-PK.turn)/(PK.pocket-PK.turn)));
  else if(t<PK.lift)hand.lerpVectors(pocket,up,e((t-PK.pocket)/(PK.lift-PK.pocket)));else hand.copy(up);
  if(t>=PK.pocket&&t<PK.pocket+.12)hand.x+=.03*Math.sin(t*90);   /* a little rummage */
  POCKET.held.copy(hand);}
function pocketCam(dt){const P=POCKET;P.t+=Math.min(dt,.05);const t=P.t,e=k=>k*k*(3-2*k),av=TOON.av?.root;
  if(!av)return pocketEnd();av.updateMatrixWorld(true);
  /* the tiny planet rides above the hand, growing as it comes out of the pocket */
  const hw=P.held.clone().applyMatrix4(av.matrixWorld),grow=t<PK.pocket?0:Math.min(1,(t-PK.pocket)/(PK.lift-PK.pocket)),bob=t>PK.lift&&t<PK.hover?.02*Math.sin((t-PK.lift)/(PK.hover-PK.lift)*Math.PI):0;
  const lift=.2+.14*e(Math.min(1,Math.max(0,(t-PK.lift)/(PK.hover-PK.lift))));
  if(t<PK.hover||!P.M)P.M=hw.clone().addScaledVector(P.U,lift+bob);
  P.mini.position.copy(P.M);P.mini.scale.setScalar(Math.max(1e-4,P.s*(1-Math.pow(1-grow,3))));P.back.position.copy(P.M);
  if(grow>0&&grow<1&&!P.pop){P.pop=1;try{tone(900,1500,.12,'sine',.06);}catch(e){}}
  /* camera: swing round to face you, then dive into the little planet */
  const eye=P.feet.clone().addScaledVector(P.U,1.45),front=eye.clone().addScaledVector(P.fh,2.15).addScaledVector(P.U,.15),look=eye.clone().addScaledVector(P.U,-.35);
  const qFront=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(front,look,P.U));
  if(t<PK.turn){const k=e(t/PK.turn);camera.position.lerpVectors(P.cp0,front,k);camera.quaternion.slerpQuaternions(P.cq0,qFront,k);}
  else if(t<PK.hover){camera.position.copy(front);camera.quaternion.copy(qFront);}
  else{const k=Math.min(1,(t-PK.hover)/(PK.zoom-PK.hover)),z=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,end=P.M.clone().addScaledVector(P.P1,P.s);
    /* keep the little planet centred all the way in; at the end this is exactly the editor's view */
    camera.position.lerpVectors(front,end,z);const up=P.U.clone().lerp(fp.p.clone().normalize(),z).normalize();camera.up.copy(up);camera.lookAt(z<.15?look.clone().lerp(P.M,z/.15):P.M);camera.fov=P.fov0+(50-P.fov0)*z;camera.updateProjectionMatrix();
    P.back.material.opacity=Math.min(1,Math.max(0,(k-.2)/.45));if(k>.3)P.hideAv=true;
    if(!P.whoosh){P.whoosh=1;try{noise(.7,1400,.6,.08,'bandpass');}catch(e){}}
    if(k>=1)return pocketEnd();}}
function pocketEnd(){const P=POCKET;POCKET=null;if(!P)return;scene.remove(P.mini);scene.remove(P.back);P.back.geometry.dispose();P.back.material.dispose();
  if(fp)exitFP();camera.position.copy(P.P1);camera.quaternion.copy(P.Q1);}
