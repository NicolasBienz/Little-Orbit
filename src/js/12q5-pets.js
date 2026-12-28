/* ---------- picking up your companions: the marmot (12q4) and the alien helper (08) ----------
   Walk up to one and look at him: a little sign over his head shows the keys. X picks him up (you carry him in your arms; X again puts him down in
   front of you, and he makes himself at home there), N tells him to stay exactly there (or that he can wander again), E says hello.
   On Provisional Home the alien only has N, Talk (alienShy, 08).
   The marmot flies with you in the rocket if you're carrying him; the alien doesn't leave his planet and hops out.
   Saved: profile.marmot {w, p, h, home, stay}, state.alien {at, h, stay} ---------- */
var PET={carry:null,near:null,tip:null,sw:0,html:''};
const petKeys=()=>`${kbName(kbBind('carry'))} picks him up · ${kbName(kbBind('stay'))} tells him to stay`;
const petName=k=>k==='marmot'?'the marmot':'the alien';
function petObj(k){return k==='marmot'?(profile.marmot&&profile.marmot.w===here()&&MARMOT.g&&MARMOT.g.parent?MARMOT.g:null):alien&&alien.visible&&alienP&&!ALS?alien:null;}
const petShy=k=>k==='alien'&&alienShy();
const petStay=k=>k==='marmot'?!!(profile.marmot&&profile.marmot.stay):!!(state.alien&&state.alien.stay);
/* the one you're standing by and looking at */
function petNear(){if(!fp||fp.inRocket||flight||PET.carry||LOTCAM.on&&!fp.tp)return null;const me=fp.p.clone().multiplyScalar(R+fp.y+.6),look=new V3();camera.getWorldDirection(look);let best=null,bd=1e9;
  for(const k of['marmot','alien']){const o=petObj(k);if(!o)continue;const c=o.position.clone().addScaledVector(fp.p,.45),d=c.distanceTo(me);if(d>2.7)continue;const a=c.sub(camera.position).normalize().angleTo(look);if(a>(fp.tp?.9:.6))continue;if(d<bd){bd=d;best=k;}}return best;}
function petPick(k){PET.carry=k;PET.sw=0;try{sample('pop-large-in',{rate:1.1,g:.5});if(k==='alien')sfx('alien');}catch(e){}toast(`You pick up ${petName(k)} · ${kbName(kbBind('carry'))} puts him down`,true);}
/* where he'd go: in front of you if there's room, else closer, else right where you stand */
function petSpot(){const f=fp.f?fp.f.clone():new V3();camera.getWorldDirection(f);f.addScaledVector(fp.p,-f.dot(fp.p));if(f.lengthSq()<1e-6)f.copy(basisAt(fp.p)[0]);f.normalize();const ax=new V3().crossVectors(fp.p,f).normalize();
  const y0=fpFloorY();for(const m of y0<fp.y?[1,1.4,.75,1.8,2.2]:[1,.75,.5]){const d=fp.p.clone().applyAxisAngle(ax,m/R).normalize();if(fpCross(fp.p,d,fp.y)||fpBlocked(d,fp.y)>.12||y0<fp.y&&fpBlocked(d,y0)>0)continue;const y=fpGround(d,fp.y+.1);if(waterDist(d)<.25&&y<.05)continue;if(y0-y>1.5)continue;return{d,y,f};}return{d:fp.p.clone(),y:fpGround(fp.p,fp.y+.1),f};}
function petDrop(quiet){const k=PET.carry;if(!k)return;PET.carry=null;const S=petSpot(),face=S.f.clone().negate();
  if(k==='marmot'){const M=profile.marmot;if(!M)return;Object.assign(M,{w:here(),p:S.d.toArray(),home:S.d.toArray(),h:S.y});delete M.stay;saveProfile();if(!MARMOT.g)marmotSpawn();MARMOT.p=S.d.clone();MARMOT.home=S.d.clone();MARMOT.y=MARMOT.vy=S.y;MARMOT.f=face;MARMOT.goal=null;MARMOT.t=3;}
  else{alienP=S.d.clone();alienF=face.clone();alienFace=face.clone();alienPath=null;alienPathFor='';alienBack=null;SQ.anchor=S.d.clone();SQ.mode='freeze';SQ.t=1.5;SQ.last=null;if(alienHere()||state.alien){alienQ();Object.assign(state.alien,{at:S.d.toArray(),h:S.y});delete state.alien.stay;try{save();}catch(e){}}}
  if(!quiet){try{sample('impact-light-soft',{g:.6});if(k==='alien')sfx('alien');}catch(e){}if(!compIs(k))toast(`${k==='marmot'?'The marmot':'The alien'} makes himself at home here · ${kbName(kbBind('stay'))} tells him to stay put`,true);}}
function petToggleStay(k){const on=!petStay(k);if(k==='marmot'){const M=profile.marmot;if(on){M.stay=1;M.p=M.home=MARMOT.p.toArray();M.h=MARMOT.y;MARMOT.home=MARMOT.p.clone();}else delete M.stay;saveProfile();}
  else{alienQ();const A=state.alien;if(on){A.stay=1;A.at=alienP.toArray();A.h=fpGround(alienP,petAlienY()+.3);SQ.anchor=alienP.clone();SQ.dart=null;SQ.mode='stand';SQ.t=1;}else delete A.stay;try{save();}catch(e){}}
  try{tone(on?520:640,on?390:880,.12,'triangle',.07);}catch(e){}toast(on?`${k==='marmot'?'The marmot':'The alien'} stays right here${k==='alien'&&alienHere()?' (he still goes off to build, then comes back)':''}`:`${k==='marmot'?'The marmot':'The alien'} ${compIs(k)?'follows you again':'can wander again'}`,true);PET.html='';}
function petHello(){const k=PET.near;if(k!=='marmot')return false;if(!MARMOT.sing){swissYodel(1);const d=fp.p.clone().sub(MARMOT.p);d.addScaledVector(MARMOT.p,-d.dot(MARMOT.p));if(d.lengthSq()>1e-9)MARMOT.f.copy(d.normalize());MARMOT.goal=null;MARMOT.t=6;}return true;}
/* the height the alien stands at: the ground, or the floor he was put down on while he's near that spot */
function petAlienY(){if(COMP.A.on)return COMP.A.y;const g=Math.max(groundH(alienP),-.3),A=state.alien;if(!A||!A.at||A.h==null)return g;if(alienP.angleTo(new V3(...A.at))*R>8)return g;return Math.max(g,fpGround(alienP,A.h+.35));}
addEventListener('keydown',e=>{if(!fp||fp.inRocket||flight||intro||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(e.code!=='KeyX'&&e.code!=='KeyN')return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;
  if(!$('inv').hidden||!$('menuWrap').hidden||!$('diary').hidden||!$('pins').hidden||SWK.open)return;
  if(e.code==='KeyX'){if(PET.carry)petDrop();else if(PET.near&&!petShy(PET.near))petPick(PET.near);}else if(PET.near)petShy(PET.near)?alienTalk():petToggleStay(PET.near);});
/* every frame, after both have moved */
function petTick(dt){const k=PET.carry;if(state.alien&&state.alien.stay&&alienShy())delete state.alien.stay;/* told to stay before the rule: nothing there could free him */
  if(k&&(!fp||(k==='marmot'&&!profile.marmot)||(k==='alien'&&!alienHere()&&!compIs('alien')))){if(fp||k==='marmot')petDrop(true);else PET.carry=null;}
  if(PET.carry==='alien'&&fp&&(fp.inRocket||flight)){const c=compIs('alien');petDrop(true);if(!c)toast('👽 The alien hops out of your arms · he stays with his planet');}
  if(PET.carry){const o=PET.carry==='marmot'?MARMOT.g:alien;if(o){const hide=!!(fp.inRocket||flight);o.visible=!hide;if(!hide){PET.sw+=dt;const up=fp.p.clone(),f=new V3();
      if(fp.tp){f.copy(fp.f||basisAt(up)[0]);f.addScaledVector(up,-f.dot(up)).normalize();const sc=PET.carry==='marmot'?1:.8;o.position.copy(up).multiplyScalar(R+fp.y+.24+(PET.carry==='alien'?.32:0)).addScaledVector(f,.44);o.scale.setScalar(sc);}
      else{camera.getWorldDirection(f);const fl=f.clone().addScaledVector(up,-f.dot(up)).normalize(),mv=keys.has('KeyW')||keys.has('KeyA')||keys.has('KeyS')||keys.has('KeyD')?1:0;
        const rt=new V3().crossVectors(fl,up);o.position.copy(camera.position).addScaledVector(fl,PET.carry==='marmot'?.86:1.0).addScaledVector(up,(PET.carry==='marmot'?-1.13:-1.02)+.018*Math.sin(PET.sw*(mv?9:2.2))).addScaledVector(rt,.10+.012*Math.sin(PET.sw*(mv?4.5:1.1)));f.copy(fl).multiplyScalar(-1).applyAxisAngle(up,-.75);}
      if(!fp.tp)o.scale.setScalar(PET.carry==='marmot'?1:.75);o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(up,f),up,f));if(PET.carry==='alien'&&o.userData.shadow)o.userData.shadow.visible=false;
      if(PET.carry==='marmot')marmotPose(o.userData.P,dt,{held:1,sing:!!MARMOT.sing,mouth:MARMOT.mouth,walk:0,look:.35*Math.sin(PET.sw*.9),t:PET.sw+5});}}}
  else{alien.scale.setScalar(1);if(alien.userData.shadow)alien.userData.shadow.visible=true;}
  /* the sign over his head */const n=PET.near=petNear();if(!PET.tip){PET.tip=document.createElement('div');PET.tip.id='petTip';document.body.appendChild(PET.tip);}
  const show=!!n&&$('menuWrap').hidden&&$('inv').hidden&&!SWK.open,el=PET.tip;if(!show){if(el.className)el.className='';return;}
  const key=id=>`<kbd>${kbName(kbBind(id))}</kbd>`,h=petShy(n)?`${key('stay')} Talk`:`${key('use')} ${n==='marmot'?'Say hello':'Talk'} ${key('carry')} Pick up ${key('stay')} ${petStay(n)?compIs(n)?'Follow me':'Wander':'Stay here'}`;if(h!==PET.html){PET.html=h;el.innerHTML=h;}
  const v=petObj(n).position.clone().addScaledVector(fp.p,n==='marmot'?1.02:1.05).project(camera);if(v.z>1){el.className='';return;}el.className='on';el.style.left=((v.x+1)/2*innerWidth)+'px';el.style.top=((1-v.y)/2*innerHeight)+'px';}
/* carrying him: Little's arms reach forward round him (from littleHeld) */
function petLittle(T,dt){const c=T===TOON.av&&PET.carry?1:0;T.petK=(T.petK||0)+(c-(T.petK||0))*Math.min(1,dt*10);const e=T.petK;if(e<.01)return false;const U=T.U;laCalm(T,e,.45,.35);for(const[u,v]of[[U.uPiR,1.32],[U.uPiL,1.32],[U.uAbR,-.10],[U.uAbL,-.10]])u.value+=(v-u.value)*e;return c>0;}
