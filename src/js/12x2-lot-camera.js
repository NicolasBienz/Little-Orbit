/* ---------- the lot camera, like The Sims 4: in third person, stepping onto a lot lifts the camera up and back. It follows
   you without turning with the mouse: the pointer is free, hold the right button and drag to turn the view round you (up and
   down tilts it), the wheel zooms. WASD walk the way the camera looks (you turn to face where you go); click the ground to
   walk there; E acts on what's under the pointer. The walls on the near side drop low and the floors above you hide (the
   editor's "walls up" cut, following this camera), like cutaway walls. Stepping off the lot brings the normal camera back ---------- */
var LOTCAM={on:false,k:0,t:0,dir:null,pitch:.78,dist:7.5,tgt:null,drag:null,saved:null,goto:null,gotoT:0,mx:0,my:0,seen:false};
function lotCamWanted(){return!!fp&&!!fp.tp&&!fp.front&&!!fp.onLot&&!fp.wr&&!fp.inRocket&&!fp.dive&&(!fp.hs||(LOTCAM.on&&fp.hs.ph!=='night'))&&!fp.board&&!flight&&!scope&&!intro&&!camBlendOn();}
function lotStorey(){try{const F=fpLotUp();if(!F)return lvl;const L=lotAt(F,fp.p,fp.y);return L?storeyOf(L.H):lvl;}catch(e){return lvl;}}
function lotCamEnter(){LOTCAM.on=true;LOTCAM.saved={cutaway,showAll,viewMode,lvl};LOTCAM.goto=null;
  if(document.pointerLockElement)try{document.exitPointerLock();}catch(e){}
  cutaway=true;viewMode='up';showAll=false;lvl=lotStorey();rebuild();document.body.classList.add('lotcam');
  if(!LOTCAM.seen&&!profile.lotCamSeen){LOTCAM.seen=true;profile.lotCamSeen=1;saveProfile();toast('On a lot the camera rises, like in The Sims: hold the right mouse button to turn it, wheel to zoom, WASD or click to walk',true);}}
function lotCamLeave(relock=true){if(!LOTCAM.on)return;LOTCAM.on=false;const S=LOTCAM.saved||{};cutaway=false;showAll=true;viewMode=S.viewMode||viewMode;lvl=S.lvl??lvl;LOTCAM.goto=null;LOTCAM.drag=null;
  document.body.classList.remove('lotcam');rebuild();if(relock&&fp&&!fp.inRocket)try{lockPointer();}catch(e){}}
/* every frame, before walking: switch on or off, follow your storey, and walk where you clicked */
function lotCamTick(dt){const want=lotCamWanted();LOTCAM.t=want?LOTCAM.t+dt:0;
  if(!LOTCAM.on&&want&&LOTCAM.t>.25)lotCamEnter();else if(LOTCAM.on&&!want&&!(fp&&fp.onLot&&(ZEN.k>0)))lotCamLeave(!!fp&&!flight);
  LOTCAM.k+=((LOTCAM.on?1:0)-LOTCAM.k)*Math.min(1,dt*3);if(LOTCAM.k<.002)LOTCAM.k=0;
  if(LOTCAM.on){const s=lotStorey();if(s!==lvl){lvl=s;rebuild();}}}
/* the way the camera looks, flat along the ground here */
function lotCamFwd(U){if(!LOTCAM.dir)LOTCAM.dir=fp.f.clone();const d=LOTCAM.dir.clone().addScaledVector(U,-LOTCAM.dir.dot(U));if(d.lengthSq()<1e-8)d.copy(basisAt(U)[0]);d.normalize();LOTCAM.dir.copy(d);return d;}
/* the walking keys, turned to the camera: returns true if it moved you */
function lotCamWalk(dt,fw,st){if(!LOTCAM.on||!fp||fp.sit||fp.roll)return false;const U=fp.up||fp.p,cf=lotCamFwd(U),cr=new V3().crossVectors(cf,U).normalize();
  let m=null;if(fw||st){LOTCAM.goto=null;m=cf.clone().multiplyScalar(fw).addScaledVector(cr,st);}
  else if(LOTCAM.goto){const g=LOTCAM.goto,d=g.clone().sub(fp.p);d.addScaledVector(fp.p,-d.dot(fp.p));const dist=fp.p.angleTo(g)*R;LOTCAM.gotoT+=dt;
    if(dist<.25||LOTCAM.gotoT>12){LOTCAM.goto=null;return false;}m=d;}
  if(!m||m.lengthSq()<1e-8)return false;m.normalize();fp.f.lerp(m,Math.min(1,dt*14)).addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();
  const p0=fp.p.clone();fpStep(dt,1,0);if(LOTCAM.goto&&p0.angleTo(fp.p)*R<1e-4&&LOTCAM.gotoT>.4)LOTCAM.goto=null;return true;}
/* called by the walking camera (05) after it has placed the normal camera: blend toward the lot camera */
function lotCam(U,eye,dt){if(!(LOTCAM.k>0)||!fp)return;const k=LOTCAM.k,e=k*k*(3-2*k),cf=lotCamFwd(U);
  const t=fp.p.clone().multiplyScalar(R+fp.y).addScaledVector(U,.9);if(!LOTCAM.tgt)LOTCAM.tgt=t.clone();LOTCAM.tgt.lerp(t,Math.min(1,dt*7));if(LOTCAM.tgt.distanceTo(t)>6)LOTCAM.tgt.copy(t);
  const p=LOTCAM.pitch,d=LOTCAM.dist,cp=LOTCAM.tgt.clone().addScaledVector(cf,-Math.cos(p)*d).addScaledVector(U,Math.sin(p)*d);
  const p0=camera.position.clone(),q0=camera.quaternion.clone();camera.position.copy(cp);camera.up.copy(U);camera.lookAt(LOTCAM.tgt);const q1=camera.quaternion.clone();
  camera.position.lerpVectors(p0,cp,e);camera.quaternion.copy(q0).slerp(q1,e);}
/* the pointer on a lot: right drag turns, left click walks there */
function lotCamDown(e){LOTCAM.mx=e.clientX;LOTCAM.my=e.clientY;if(e.button===2){LOTCAM.drag={x:e.clientX,y:e.clientY};return;}
  if(e.button!==0)return;const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);
  const hits=ray.intersectObjects([planet,groups.floors,groups.items,fillG,skyG].filter(Boolean),true).filter(h=>h.object.visible);const h=hits[0];if(!h)return;
  const g=h.point.clone().normalize();if(g.angleTo(fp.p)*R>40)return;LOTCAM.goto=g;LOTCAM.gotoT=0;lotMark(h.point);}
addEventListener('mousemove',e=>{LOTCAM.mx=e.clientX;LOTCAM.my=e.clientY;const D=LOTCAM.drag;if(!D||!LOTCAM.on||!fp)return;const dx=e.clientX-D.x,dy=e.clientY-D.y;D.x=e.clientX;D.y=e.clientY;
  const U=fp.up||fp.p;LOTCAM.dir=lotCamFwd(U).applyAxisAngle(U,-dx*.006);LOTCAM.pitch=Math.max(.3,Math.min(1.35,LOTCAM.pitch+dy*.004));});
addEventListener('mouseup',e=>{if(e.button===2)LOTCAM.drag=null;});
/* a ring where you clicked to walk */
var LOTMK=null;
function lotMark(p){if(!LOTMK){LOTMK=new THREE.Mesh(new THREE.RingGeometry(.18,.26,28),new THREE.MeshBasicMaterial({color:0x7dffb0,transparent:true,depthWrite:false,side:THREE.DoubleSide}));LOTMK.renderOrder=5;scene.add(LOTMK);}
  const up=p.clone().normalize();LOTMK.position.copy(p).addScaledVector(up,.03);LOTMK.quaternion.setFromUnitVectors(new V3(0,0,1),up);LOTMK.userData.t=0;LOTMK.visible=true;LOTMK.material.opacity=1;}
function lotMarkTick(dt){if(!LOTMK||!LOTMK.visible)return;const t=(LOTMK.userData.t+=dt);LOTMK.scale.setScalar(1+t*1.5);LOTMK.material.opacity=Math.max(0,1-t*1.6);if(t>.7||!LOTCAM.on)LOTMK.visible=false;}
