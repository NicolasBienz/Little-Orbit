/* ---------- the lot camera, like The Sims 4: in third person, stepping onto a lot lifts the camera up and back. It follows
   you without turning with the mouse: the pointer is free, hold the right button and drag to turn the view round you (up and
   down tilts it), the wheel zooms. WASD walk the way the camera looks (you turn to face where you go);
   E and the left button act on what's under the pointer. The walls on the near side drop low and the floors above you hide (the
   editor's "walls up" cut, following this camera), like cutaway walls. Stepping off the lot brings the normal camera back ---------- */
var LOTCAM={on:false,k:0,t:0,dir:null,pitch:.78,dist:7.5,tgt:null,drag:null,saved:null,mx:0,my:0,seen:false,lot:false,lotT:0};
function lotCamWanted(){return SET.lotcam!==false&&!!fp&&!!fp.tp&&!fp.front&&LOTCAM.lot&&!fp.wr&&!fp.inRocket&&!fp.dive&&(!fp.hs||(LOTCAM.on&&fp.hs.ph!=='night'))&&!fp.board&&!flight&&!scope&&!intro&&!camBlendOn();}
function lotStorey(){try{const F=fpLotUp();if(!F)return lvl;const L=lotAt(F,fp.p,fp.y);return L?storeyOf(L.H,F):lvl;}catch(e){return lvl;}}
function lotCamEnter(){LOTCAM.on=true;LOTCAM.dir=fp.f.clone();/* the view keeps its heading across the switch, both ways, so the key you're holding goes on meaning the same way */LOTCAM.saved={cutaway,showAll,viewMode,lvl};
  if(document.pointerLockElement)try{document.exitPointerLock();}catch(e){}
  cutaway=true;viewMode='up';showAll=false;lvl=lotStorey();viewSwitch();document.body.classList.add('lotcam');
  if(!LOTCAM.seen&&!profile.lotCamSeen){LOTCAM.seen=true;profile.lotCamSeen=1;saveProfile();toast('On a lot the camera rises: hold the right mouse button to turn it, wheel to zoom, WASD to walk · L turns this view off',true);}}
function lotCamLeave(relock=true){if(!LOTCAM.on)return;LOTCAM.on=false;if(fp&&!fp.inRocket&&!fp.sit&&!fp.hs&&!flight)fp.f.copy(lotCamFwd(fp.up||fp.p));const S=LOTCAM.saved||{};cutaway=false;showAll=true;viewMode=S.viewMode||viewMode;lvl=S.lvl??lvl;LOTCAM.drag=null;
  document.body.classList.remove('lotcam');viewSwitch();if(relock&&fp&&!fp.inRocket)try{lockPointer();}catch(e){}}
/* every frame, before walking: switch on or off, follow your storey.
   Stepping on or off a lot only counts once it has lasted LOT_WAIT seconds (the user's rule): at the edge the view would flip back and forth */
const LOT_WAIT=3;
function lotCamTick(dt){lotBtnTick();const here=!!(fp&&fp.onLot);if(!fp||flight)LOTCAM.lot=false;if(here===LOTCAM.lot)LOTCAM.lotT=0;else if((LOTCAM.lotT+=dt)>=LOT_WAIT){LOTCAM.lot=here;LOTCAM.lotT=0;}
  const want=lotCamWanted();LOTCAM.t=want?LOTCAM.t+dt:0;
  if(!LOTCAM.on&&want)lotCamEnter();else if(LOTCAM.on&&!want&&!(fp&&fp.onLot&&(ZEN.k>0)))lotCamLeave(!!fp&&!flight);
  LOTCAM.k+=((LOTCAM.on?1:0)-LOTCAM.k)*Math.min(1,dt*3);if(LOTCAM.k<.002)LOTCAM.k=0;
  if(LOTCAM.on){const s=lotStorey();if(s!==lvl){lvl=s;rebuild();}}}
/* the way the camera looks, flat along the ground here */
function lotCamFwd(U){if(!LOTCAM.dir)LOTCAM.dir=fp.f.clone();const d=LOTCAM.dir.clone().addScaledVector(U,-LOTCAM.dir.dot(U));if(d.lengthSq()<1e-8)d.copy(basisAt(U)[0]);d.normalize();LOTCAM.dir.copy(d);return d;}
/* the walking keys, turned to the camera: returns true if it moved you */
function lotCamWalk(dt,fw,st){if(!LOTCAM.on||!fp||fp.sit||fp.roll)return false;const U=fp.up||fp.p,cf=lotCamFwd(U),cr=new V3().crossVectors(cf,U).normalize();
  let m=null;if(fw||st){m=cf.clone().multiplyScalar(fw).addScaledVector(cr,st);}
  if(!m||m.lengthSq()<1e-8)return false;m.normalize();fp.f.lerp(m,Math.min(1,dt*14)).addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();
  fpStep(dt,1,0);return true;}
/* called by the walking camera (05) after it has placed the normal camera: blend toward the lot camera */
function lotCam(U,eye,dt){if(!(LOTCAM.k>0)||!fp)return;const k=LOTCAM.k,e=k*k*(3-2*k),cf=lotCamFwd(U);
  const t=fp.p.clone().multiplyScalar(R+fp.y).addScaledVector(U,.9);if(!LOTCAM.tgt)LOTCAM.tgt=t.clone();LOTCAM.tgt.lerp(t,Math.min(1,dt*7));if(!(LOTCAM.tgt.distanceTo(t)<=6))LOTCAM.tgt.copy(t);/* written this way round so that a broken number heals too */
  const p=LOTCAM.pitch,d=LOTCAM.dist,cp=LOTCAM.tgt.clone().addScaledVector(cf,-Math.cos(p)*d).addScaledVector(U,Math.sin(p)*d);
  const p0=camera.position.clone(),q0=camera.quaternion.clone();camera.position.copy(cp);camera.up.copy(U);camera.lookAt(LOTCAM.tgt);const q1=camera.quaternion.clone();
  camera.position.lerpVectors(p0,cp,e);camera.quaternion.copy(q0).slerp(q1,e);}
/* the pointer on a lot: right drag turns, left click walks there */
function lotCamDown(e){LOTCAM.mx=e.clientX;LOTCAM.my=e.clientY;if(e.button===2){LOTCAM.drag={x:e.clientX,y:e.clientY};RCL.at={x:e.clientX,y:e.clientY,t:performance.now()};return;}
  if(e.button===0)leftUse();}/* the left button uses what's under the pointer, as everywhere; it never walks you there (the user's rule: only WASD walk) */
addEventListener('mousemove',e=>{LOTCAM.mx=e.clientX;LOTCAM.my=e.clientY;const D=LOTCAM.drag;if(!D||!LOTCAM.on||!fp)return;const dx=e.clientX-D.x,dy=e.clientY-D.y;D.x=e.clientX;D.y=e.clientY;
  const U=fp.up||fp.p;LOTCAM.dir=lotCamFwd(U).applyAxisAngle(U,-dx*.006);LOTCAM.pitch=Math.max(.3,Math.min(1.35,LOTCAM.pitch+dy*.004));});
addEventListener('mouseup',e=>{if(e.button===2)LOTCAM.drag=null;});
/* the user's button: on a lot in third person (or L), the raised view on or off; off keeps the normal third person view (SET.lotcam, also in Settings) */
var LOTB=null,lotBS='';
function lotViewSet(on){SET.lotcam=!!on;saveSet();$('sLot').checked=SET.lotcam;cue(SET.lotcam?'on':'off');toast(SET.lotcam?'Raised view on lots is on':'Raised view on lots is off',true);canvas.focus();}
function lotBtnTick(){const show=!!fp&&!!fp.tp&&!fp.front&&(LOTCAM.on||!!fp.onLot)&&!fp.inRocket&&!fp.dive&&!fp.hs&&!fp.board&&!flight&&!scope&&!intro,s=show?(SET.lotcam?'1':'0'):'';if(s===lotBS)return;lotBS=s;
  if(!LOTB){LOTB=document.createElement('button');LOTB.id='lotB';LOTB.type='button';document.body.appendChild(LOTB);LOTB.onpointerdown=e=>e.stopPropagation();LOTB.onclick=()=>lotViewSet(!SET.lotcam);}
  LOTB.hidden=!show;if(show){LOTB.setAttribute('aria-pressed',String(!!SET.lotcam));LOTB.innerHTML=`<svg viewBox="0 0 32 32" aria-hidden="true"><g stroke="#14112b" stroke-width="2.4" stroke-linejoin="round"><path d="M4 17 16 7l12 10v10H4z" fill="${SET.lotcam?'#ffd84a':'#cfcbe0'}"/><path d="M13 27v-7h6v7z" fill="#fff"/></g></svg><span>Raised view<b>${SET.lotcam?'On':'Off'}</b></span><kbd>L</kbd>`;}}
addEventListener('keydown',e=>{if(e.code!=='KeyL'||e.repeat||e.ctrlKey||e.metaKey||!lotBS||mousePanel()||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||''))return;lotViewSet(!SET.lotcam);});
