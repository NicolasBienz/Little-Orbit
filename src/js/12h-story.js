/* ---------- story moments ----------
   1. When the boat pushes the rocket ashore (level 0 -> 1), the alien helper comes up to you: 🌍💥 (this planet is going to blow),
      then 👽➡️🚀 (take me with you). You say there's no room for two, and choose your answer. The choice is kept
      (profile.alienAnswer: 'luck' or 'promise') for the story later.
   2. The first time you launch for your new home, Provisional Home blows up behind you. The flight stops, you watch it through
      the porthole: it trembles and glows, bursts in a flash and a shockwave, and its pieces swing round what's left of the core.
      Press E to carry on to your new planet. Afterwards (profile.homeBoom) Provisional Home's save is kept, but in the sky
      there's only its debris, still circling the glowing core. You can fly over to look at it, and the alien helper is out
      there, drifting round with the pieces. */

/* ===== 1. the alien's request ===== */
var ALS=null;   // the running alien scene
const ALS_LINES=['🌍💥','👽➡️🚀'];
function alsCheck(){if(ALS||!profile.alienAsk||profile.alienAnswer)return;
  try{if(!fp||fp.inRocket||fp.dive||flight||dlg||intro||here()!=='home'||!$('rocket').hidden||!$('bigScr').hidden||!$('inv').hidden)return;}catch(e){return;}
  if(!alienP)return;ALS={t:0,phase:'walk',shown:-1};}
/* whoever rescued him before the achievement was given out gets it now */
{const t=setInterval(()=>{if(intro||!fp)return;clearInterval(t);if(profile.alienSaved)achieve('hero');},3000);}
function alsUpdate(dt){alsCheck();document.body.classList.toggle('alscene',!!ALS);if(!ALS)return false;ALS.t+=dt;const S=ALS;
  if(!fp||flight){return true;}
  /* the player turns to look at the alien */
  const to=alienP.clone().sub(fp.p);to.addScaledVector(fp.p,-to.dot(fp.p));if(to.lengthSq()>1e-8){to.normalize();fp.f.lerp(to,Math.min(1,dt*2.5)).addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();fp.pitch+=(-.12-fp.pitch)*Math.min(1,dt*2);}
  if(S.phase==='walk'){const there=alienStep(fp.p.clone(),dt,1.35/R,true);alienF=fp.p.clone().sub(alienP);if(there||S.t>14){S.phase='say';S.t=0;}}
  else if(S.phase==='say'){alienF=fp.p.clone().sub(alienP);const k=Math.floor(S.t/2.3);
    if(k<ALS_LINES.length&&k!==S.shown){S.shown=k;alsBubble(ALS_LINES[k]);try{tone(700+k*180,1100+k*180,.09,'square',.05);tone(900+k*180,1300+k*180,.08,'square',.04,.1);}catch(e){}}
    if(k>=ALS_LINES.length){alsBubble(null);S.phase='ask';S.t=0;alsAsk();}}
  else if(S.phase==='react'){alienF=fp.p.clone().sub(alienP);if(S.t>3.2){alsBubble(null);ALS=null;return false;}}
  alsPlace();return true;}
/* a speech bubble over the alien's head, pinned to it on screen */
function alsBubble(txt){let el=$('alsB');if(!el){el=document.createElement('div');el.id='alsB';document.body.appendChild(el);}
  if(!txt){el.classList.remove('on');return;}el.textContent=txt;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');}
function alsPlace(){const el=$('alsB');if(!el||!el.classList.contains('on'))return;const p=alienP.clone().multiplyScalar(R+Math.max(groundH(alienP),-.3)+1.35).project(camera);
  if(p.z>1){el.style.opacity=0;return;}el.style.opacity=1;el.style.left=Math.min(innerWidth-90,Math.max(90,(p.x+1)/2*innerWidth))+'px';el.style.top=Math.min(innerHeight*.6,Math.max(110,(1-p.y)/2*innerHeight))+'px';}   /* kept on screen when the alien is close */
/* what you say back: your line, then two answers to pick from (click, or press 1 or 2) */
function alsAsk(){try{document.exitPointerLock();}catch(e){}
  const D=$('dlg');D.hidden=false;$('dlgName').textContent='You';$('dlgHint').textContent='';
  let C=$('dlgCh');if(!C){C=document.createElement('div');C.id='dlgCh';D.insertBefore(C,$('dlgHint'));}
  C.innerHTML='<button data-a="luck"><b>1</b> Good luck with that 👍</button><button data-a="promise"><b>2</b> I will come back for you, I promise.</button>';C.hidden=true;
  /* the answers come up once your line has finished typing */
  typeLine($('dlgText'),"You want to come? I'm sorry, I don't have enough space for the both of us.",()=>{if(ALS&&ALS.phase==='ask'){C.hidden=false;$('dlgHint').textContent='Choose your answer: click it, or press 1 or 2';}},420);
  D.onclick=()=>{if(twBusy())twFinish();};
  C.onclick=e=>{const b=e.target.closest('button');if(b)alsAnswer(b.dataset.a);};}
function alsAnswer(a){if(!ALS||ALS.phase!=='ask')return;profile.alienAnswer=a;delete profile.alienAsk;saveProfile();
  const C=$('dlgCh');if(C||1){if(C)C.hidden=true;}typeLine($('dlgText'),a==='luck'?'Good luck with that 👍':'I will come back for you, I promise.',null,420);$('dlgHint').textContent='';$('dlg').onclick=null;
  setTimeout(()=>{if(!dlg){twStop();$('dlg').hidden=true;}},3200);try{tone(330,300,.1,'triangle',.06);}catch(e){}
  ALS.phase='react';ALS.t=0;setTimeout(()=>{alsBubble(a==='luck'?'😢':'🥹❤️');try{a==='luck'?tone(520,300,.4,'triangle',.06):[660,880,990].forEach((f,i)=>tone(f,f,.12,'sine',.05,i*.1));}catch(e){}},900);
  try{lockPointer();}catch(e){}}
addEventListener('keydown',e=>{if(ALS&&ALS.phase==='ask'&&twBusy()&&(e.code==='KeyE'||e.code==='Space'||e.code==='Enter')){e.preventDefault();e.stopImmediatePropagation();twFinish();return;}
  if(ALS&&ALS.phase==='ask'&&!twBusy()&&(e.code==='Digit1'||e.code==='Digit2')){e.preventDefault();e.stopImmediatePropagation();alsAnswer(e.code==='Digit1'?'luck':'promise');}},true);

/* ===== 2. Provisional Home blows up ===== */
const BOOM={g:new THREE.Group(),bits:[],hidden:[]};scene.add(BOOM.g);
const boomMats={rock:new THREE.MeshStandardMaterial({color:0x8a7560,emissive:0x2a1c12,roughness:.95,flatShading:true}),grass:new THREE.MeshStandardMaterial({color:0x5aa040,emissive:0x12260c,roughness:.95,flatShading:true}),
  wood:new THREE.MeshStandardMaterial({color:0xa86c3a,emissive:0x2a160a,roughness:.9}),hot:new THREE.MeshBasicMaterial({color:0xff7a2a}),core:new THREE.MeshBasicMaterial({color:0xffb04a})};
function boomWanted(dest){try{return dest==='nhome'&&here()==='home'&&!profile.homeBoom;}catch(e){return false;}}
/* called by flightCam every frame while the flight is paused for the explosion; returns true while it's showing */
function boomStep(F,dt){const B=F.boom;B.t+=dt;const t=B.t,Rp=R;
  /* the camera drifts back to a safe distance, looking at the old planet */
  const out=B.p0.clone().normalize(),far=out.clone().multiplyScalar(Rp*4.6+8),k=Math.min(1,t/2.2),e=k*k*(3-2*k);
  const cp=B.p0.clone().lerp(far,e),shake=t>2.6&&t<4.6?(4.6-t)*.06*Rp/10:t<2.6&&t>1?.012*(t-1)*Rp/10:0;
  camera.position.copy(cp).add(new V3((Math.random()-.5)*shake,(Math.random()-.5)*shake,(Math.random()-.5)*shake));camera.up.copy(B.up);camera.lookAt(0,0,0);
  if(F.rk)F.rk.visible=false;$('flyV').hidden=false;
  /* 1.0-2.8: it trembles and glows hot through its cracks */
  if(t>1&&!B.glow){B.glow=new THREE.Mesh(new THREE.SphereGeometry(Rp*1.02,48,32),new THREE.MeshBasicMaterial({color:0xff5a1a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));BOOM.g.add(B.glow);
    try{noise(1.8,120,.6,.35,'lowpass');tone(50,35,1.8,'sawtooth',.08);}catch(e){}$('flyCap').textContent='Provisional Home is breaking apart…';}
  if(B.glow&&!B.burst){B.glow.material.opacity=Math.min(.75,(t-1)*.42)*(.8+.2*Math.sin(t*40));B.glow.scale.setScalar(1+.01*Math.sin(t*33));}
  /* 2.8: the burst */
  if(t>2.8&&!B.burst){B.burst=1;boomBurst(Rp,B);}
  if(B.burst){const tb=t-2.8;
    B.flash.material.opacity=Math.max(0,1-tb/.7);B.flash.scale.setScalar(Rp*(3+tb*14));
    B.ball.material.opacity=Math.max(0,.9-tb*.45);B.ball.scale.setScalar(Rp*(1+tb*1.6));
    B.ring.material.opacity=Math.max(0,.8-tb*.3);B.ring.scale.setScalar(Rp*(1+tb*3.2));B.ring.lookAt(camera.position);
    if(B.glow){B.glow.material.opacity=Math.max(0,.75-tb*1.5);}
    B.core.scale.setScalar(Rp*(.28+.03*Math.sin(t*6)));B.core.material.color.setHSL(.07,1,.5+.1*Math.sin(t*3));
    boomBits(dt,Rp);
    if(tb>4.5&&!B.canGo){B.canGo=1;$('flyCap').innerHTML='Provisional Home is gone… <b>Press E to continue your journey</b>';}}
  return!B.go;}
function boomBurst(Rp,B){profile.homeBoom=1;saveProfile();
  try{noise(2.6,90,.4,.9,'lowpass');noise(.5,2400,1,.4,'highpass');tone(80,30,2.2,'sine',.6);}catch(e){}
  /* hide the planet and everything on it (the rocket and the planets in the sky stay) */
  const keep=new Set([F_rk(),BOOM.g,sunBall,sunGlow]);for(const m of minis.values()){keep.add(m.g);if(m.imp)keep.add(m.imp);}
  const box=new THREE.Box3(),c=new V3(),sz=new V3();
  for(const o of scene.children){if(keep.has(o)||o.isLight||!o.visible||o.isCamera)continue;box.setFromObject(o);if(box.isEmpty())continue;box.getCenter(c);box.getSize(sz);
    if(c.length()<Rp*3&&sz.length()<Rp*10){o.visible=false;BOOM.hidden.push(o);}}
  const add=(m,s)=>{m.scale.setScalar(s);BOOM.g.add(m);return m;};
  B.flash=add(new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexC,color:0xfff2d0,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false})),Rp*3);
  B.ball=add(new THREE.Mesh(new THREE.SphereGeometry(1,32,24),new THREE.MeshBasicMaterial({color:0xff8a2a,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false})),Rp);
  B.ring=add(new THREE.Mesh(new THREE.RingGeometry(.92,1,96),new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.8,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false})),Rp);
  B.core=add(new THREE.Mesh(new THREE.IcosahedronGeometry(1,2),boomMats.core),Rp*.28);
  /* the pieces: rock, turf and timber, flung out, then held by what's left of the planet's pull. They're given a sideways
     push round a common axis, so they settle into a swirling ring instead of just raining back */
  const axis=new V3(.25,1,.15).normalize();BOOM.bits=[];BOOM.axis=axis;
  for(let i=0;i<140;i++){const d=new V3().randomDirection(),r0=Rp*(.6+Math.random()*.4),kind=Math.random();
    const m=kind<.12?new THREE.Mesh(new THREE.BoxGeometry(1,.22,.22),boomMats.wood):new THREE.Mesh(rockGeo(1,i*7.3),kind<.45?boomMats.grass:kind<.9?boomMats.rock:boomMats.hot);
    const s=Rp*(kind<.12?.07+Math.random()*.09:.035+Math.random()*.085);m.scale.setScalar(s);m.position.copy(d).multiplyScalar(r0);m.quaternion.random();m.castShadow=false;BOOM.g.add(m);
    const tang=new V3().crossVectors(axis,d);if(tang.lengthSq()<1e-4)tang.set(1,0,0);tang.normalize();
    const v=d.clone().multiplyScalar(Rp*(.5+Math.random()*1.1)).addScaledVector(tang,Rp*(.35+Math.random()*.35));
    BOOM.bits.push({m,v,w:new V3().randomDirection().multiplyScalar(.5+Math.random()*2.5)});}}
const F_rk=()=>flight&&flight.rk;
function boomBits(dt,Rp){const G=Rp*Rp*Rp*.55;
  for(const b of BOOM.bits){const p=b.m.position,r=Math.max(p.length(),Rp*.35);b.v.addScaledVector(p,-G/(r*r*r)*dt);
    /* drag them gently toward the ring's plane, so the cloud flattens out over time */
    b.v.addScaledVector(BOOM.axis,-p.dot(BOOM.axis)*.05*dt);b.v.multiplyScalar(Math.pow(.985,dt*60*.2));
    p.addScaledVector(b.v,dt);if(p.length()<Rp*.32)p.setLength(Rp*.32);b.m.rotateOnAxis(_bx.copy(b.w).normalize(),b.w.length()*dt);}}
const _bx=new V3();
/* E: carry on to the new planet */
addEventListener('keydown',e=>{if(e.code==='KeyE'&&flight&&flight.boom&&flight.boom.canGo&&!flight.boom.go){e.preventDefault();e.stopImmediatePropagation();flight.boom.go=1;flight.boomEnd={t:0,from:camera.position.clone()};
  $('flyCap').textContent=`Flying to ${worldName('nhome')}…`;try{tone(70,140,2.4,'sawtooth',.06);noise(2,180,.6,.4,'lowpass');}catch(err){}}},true);
/* once you've arrived, the debris and the hidden planet are cleaned up (the new world is drawn in their place) */
function boomCleanup(){for(const o of BOOM.hidden)o.visible=true;BOOM.hidden=[];for(const c of BOOM.g.children.slice()){BOOM.g.remove(c);if(c.geometry&&c.geometry.dispose&&!(c.geometry.parameters&&c.geometry.type==='IcosahedronGeometry'&&false))c.geometry.dispose();}BOOM.bits=[];}


/* ===== 3. the debris of Provisional Home: in the sky where the planet was, and a place you can fly to ===== */
const DEB={g:null,sets:[],alien:null,t:0,Rh:10};
/* ---------- the rescue (rocket level 3): at the debris the alien waves from a floating rock. Everything is seen from
   where you are, behind your rocket's porthole: your rocket pulls up beside his rock, he hops up to the upper porthole and
   climbs in (you hear him settle in upstairs), then you fly him straight to New Home and land there. Afterwards
   (profile.alienSaved) he lives on New Home as your helper (alienHere in 08) ---------- */
function rescueCan(){try{return!!profile.homeBoom&&!profile.alienSaved&&rkTopKind()==='big';}catch(e){return false;}}
function rescueStart(F){const al=DEB.alien.o,S=2.2;DEB.freeze=1;scene.attach(al);al.updateMatrixWorld(true);
  const A0=al.position.clone(),out=A0.clone().sub(F.C).normalize(),u=F.up0.clone().addScaledVector(out,-F.up0.dot(out)).normalize(),side=new V3().crossVectors(u,out).normalize();
  al.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(u,out),u,out));al.scale.setScalar(S);
  const rock=new THREE.Mesh(rockGeo(1,7),boomMats.rock);rock.scale.set(1.5,.55,1.3);rock.position.copy(A0).addScaledVector(u,-.45);rock.quaternion.copy(al.quaternion);scene.add(rock);
  const grass=new THREE.Mesh(rockGeo(1,8),boomMats.grass);grass.scale.set(1.25,.2,1.1);grass.position.copy(A0).addScaledVector(u,-.12);grass.quaternion.copy(al.quaternion);scene.add(grass);
  /* where your porthole stops: beside the rock, a little above him, looking at him (he faces it: his front is +out) */
  const W1=A0.clone().addScaledVector(out,3.1).addScaledVector(side,.9).addScaledVector(u,.55);
  F.R={t:0,step:'wave',A0,out,u,side,S,rock,grass,W1,cam0:camera.position.clone(),look:A0.clone().addScaledVector(u,.9)};
  $('flyCap').innerHTML='He\'s seen you! 👽👋';try{PSND.boing(0);}catch(e){}}
function rescueCam(F,dt){const X=F.R;X.t+=dt;const t=X.t,al=DEB.alien.o,U=al.userData,sm=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);};
  const bob=Math.sin(DEB.t*1.3)*.08,face=()=>{const d=camera.position.clone().sub(al.position),f=d.addScaledVector(X.u,-d.dot(X.u)).normalize();
    al.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(X.u,f),X.u,f));};
  const look=(p,k)=>{X.look.lerp(p,k);camera.up.copy(X.u);camera.lookAt(X.look);},shake=a=>camera.position.add(new V3((Math.random()-.5)*a,(Math.random()-.5)*a,(Math.random()-.5)*a));
  if(X.step==='wave'){/* waving with both arms, hopping a little, as you come up on him */al.position.copy(X.A0).addScaledVector(X.u,Math.abs(Math.sin(t*4))*.25+bob);face();
    if(U.arm)U.arm.rotation.x=-2.4+Math.sin(t*9)*.5;if(U.armL)U.armL.rotation.x=-2.4+Math.sin(t*9+2)*.5;
    camera.position.lerpVectors(X.cam0,X.A0.clone().addScaledVector(X.out,7).addScaledVector(X.u,1.4),sm(t/2.2));look(X.A0.clone().addScaledVector(X.u,.9),Math.min(1,dt*3));
    if(t>2.6){X.step='come';X.t=0;X.cam0=camera.position.clone();$('flyCap').textContent='Pulling alongside…';try{rengIgnite();rengSet(.55,.6);}catch(e){}}}
  else if(X.step==='come'){/* your rocket eases in beside the rock and stops, the engine dying down */const k=Math.min(1,t/3.4),e=1-Math.pow(1-k,3);
    al.position.copy(X.A0).addScaledVector(X.u,Math.abs(Math.sin(t*5))*.2*(1-k)+bob);face();if(U.arm)U.arm.rotation.x=-2.4+Math.sin(t*9)*.5*(1-k*.6);if(U.armL)U.armL.rotation.x=-2.4+Math.sin(t*9+2)*.5*(1-k*.6);
    camera.position.lerpVectors(X.cam0,X.W1,e);shake(.03*(1-k));look(X.A0.clone().addScaledVector(X.u,.6),Math.min(1,dt*3));
    if(k>.7&&!X.slow){X.slow=1;try{rengSet(.12,.8);}catch(e){}}
    if(k>=1){X.step='hop';X.t=0;try{rengStop(.6);PSND.latch(0);}catch(e){}$('flyCap').textContent=profile.alienAnswer==='promise'?'You kept your promise! 👽❤️':'👽🚀🙏';}}
  else if(X.step==='hop'){/* a crouch, then a big springy hop straight at you and up past the window, to the porthole above */
    const up=camera.position.clone().addScaledVector(X.u,2.2).addScaledVector(X.out,.4),k=Math.max(0,(t-.45)/1.1);
    if(t<.45){al.position.copy(X.A0).addScaledVector(X.u,bob-.1*Math.sin(t/.45*Math.PI));al.scale.set(X.S*1.12,X.S*.8,X.S*1.12);face();if(U.arm)U.arm.rotation.x=.3;if(U.armL)U.armL.rotation.x=.3;}
    else if(k<1){if(!X.jumped){X.jumped=1;try{PSND.boing(0);PSND.whoosh(.2);}catch(e){}}
      al.position.copy(X.A0.clone().lerp(up,k)).addScaledVector(X.u,Math.sin(k*Math.PI)*1.1);al.scale.set(X.S,X.S*(k<.25?1.25:1),X.S);if(U.arm)U.arm.rotation.x=-2.8;if(U.armL)U.armL.rotation.x=-2.8;}
    else if(!X.inside){X.inside=1;al.visible=false;$('flyCap').textContent='He\'s climbing in upstairs…';try{PSND.suck(0);PSND.plop(.35);}catch(e){}}
    look(X.inside?X.A0.clone().addScaledVector(X.u,1.6):al.position,Math.min(1,dt*(X.jumped&&!X.inside?6:3)));
    if(X.inside&&t>2.1){X.step='settle';X.t=0;}}
  else if(X.step==='settle'){/* thumps and a bump overhead while he finds his seat, then a happy whoop */
    if(!X.th){X.th=1;try{for(let i=0;i<3;i++)sample('impact-light-soft',{at:.1+i*.32,rate:.8+i*.1,g:.5});sample('celebration-popper',{at:1.3,g:.7});}catch(e){}}
    if(t>.1&&t<1.1)shake(.025);look(X.A0.clone().addScaledVector(X.u,.8),Math.min(1,dt*2));
    if(t>1.3&&!X.said){X.said=1;$('flyCap').textContent='He\'s on board! 👽🎉';}
    if(t>2.6){X.step='go';X.t=0;X.l0=X.look.clone();$('flyCap').textContent='Taking him home to New Home…';try{rengIgnite();rengSet(1,1);}catch(e){}}}
  else if(X.step==='go'){/* off you go: the view swings away from the rock to open space and the engine roars */const a=sm(t/1.4);
    camera.position.addScaledVector(X.u,dt*(.5+t*t*3));shake(.05*a);look(X.A0.clone().addScaledVector(X.u,40).addScaledVector(X.out,30),Math.min(1,dt*1.5));
    if(t>1.6&&!X.done){X.done=1;rescueDone(F);}}}
function rescueDone(F){profile.alienSaved=1;profile.alienMoved=0;saveProfile();setTimeout(()=>{try{achieve('hero');}catch(e){}},1200);try{xpGain(60);}catch(e){}rescueFlyHome(F);}
/* straight on to New Home: the debris trip becomes an ordinary flight from here, landing on New Home (14's flightCam/arrive).
   If New Home is where you set off from (no far copy of it to fly to), you just come back down there */
function rescueFlyHome(F){let m=null;try{m=minis.get('nhome');if(!m){refreshMini();m=minis.get('nhome');}}catch(e){}
  rescueClean(F,true);
  if(!m||F.from==='nhome'){F.phase='back';F.bt=0;F.rescued=1;$('fade').style.opacity=1;return;}
  miniWhole(m);const dst=m.st,bay=rkparkBay(dst),landD=bay?bay.d:drySpot(dst,landNear('nhome',dst)||waterSpot(dst,null));
  flight={t:0,dur:WORLDS.nhome?.dur||10,dest:'nhome',from:F.from,mini:m.g,eye:camera.position.clone(),up0:camera.up.clone(),landD,landF:bay?bay.f:null,bay,dst,boomWanted:false,rescued:1};
  const rk=new THREE.Group(),rm=myRocket();rk.add(rm);const fl=new THREE.Mesh(new THREE.ConeGeometry(.22,.9,12),new THREE.MeshBasicMaterial({color:0xffa23a,transparent:true,opacity:.85}));fl.rotation.x=Math.PI;fl.position.y=-.45;rk.add(fl);
  const fl2=new THREE.Mesh(new THREE.ConeGeometry(.12,.55,10),new THREE.MeshBasicMaterial({color:0xfff2a0}));fl2.rotation.x=Math.PI;fl2.position.y=-.3;rk.add(fl2);rk.userData.fl=[fl,fl2];rk.visible=false;scene.add(rk);flight.rk=rk;
  $('flyCap').textContent='Taking him home to New Home…';try{rengSet(1,1.2);}catch(e){}}
function rescueClean(F,quiet){const X=F&&F.R;if(!X)return;for(const o of[X.rock,X.grass])scene.remove(o);const al=DEB.alien.o;al.visible=false;al.scale.setScalar(2.2);if(DEB.g)DEB.g.attach(al);DEB.freeze=0;F.R=null;
  if(!quiet)toast('🎉 You rescued the alien! He\'s moved in on New Home, ready to help you build again',true);}
function debRng(seed){let x=seed>>>0||1;return()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);}
function debrisBuild(){const g=new THREE.Group(),rnd=debRng(20261215),Rh=DEB.Rh=10;
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(Rh*.28,2),new THREE.MeshBasicMaterial({color:0xffa040}));g.add(core);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexC,color:0xff8a3a,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.8}));halo.scale.setScalar(Rh*1.6);g.add(halo);
  /* the pieces orbit in a thick, slightly tilted ring: inner ones faster, as gravity would have it. One instanced mesh per material */
  const axisQ=new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),new V3(.25,1,.15).normalize());g.userData.axisQ=axisQ;
  const geoR=rockGeo(1,3),geoW=new THREE.BoxGeometry(1,.22,.22);DEB.sets=[];
  for(const[mat,geo,n,smin,smax]of[[boomMats.rock,geoR,70,.035,.12],[boomMats.grass,geoR,50,.035,.1],[boomMats.wood,geoW,22,.08,.16],[boomMats.hot,geoR,14,.03,.07]]){
    const im=new THREE.InstancedMesh(geo,mat,n);im.frustumCulled=false;const P=[];
    for(let i=0;i<n;i++){const r=Rh*(.9+rnd()*2.4);P.push({r,a:rnd()*Math.PI*2,w:.55*Math.pow(Rh/r,1.5),y:(rnd()-.5)*Rh*.5*(r/Rh/2),s:Rh*(smin+rnd()*(smax-smin)),ax:new V3(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),sp:.3+rnd()*1.8,q:new THREE.Quaternion().random()});}
    g.add(im);DEB.sets.push({im,P});}
  /* the alien helper, drifting round with the pieces */
  const al=alienModel();al.scale.setScalar(2.2);g.add(al);DEB.alien={o:al,r:Rh*1.6,a:4.4,w:.35*Math.pow(1/1.6,1.5)};
  scene.add(g);DEB.g=g;}
const _dm=new THREE.Matrix4(),_dq=new THREE.Quaternion(),_dp=new V3(),_ds=new V3();
function debrisTick(dt){let away=false;try{away=here()!=='home';}catch(e){}const want=!!profile.homeBoom&&(away||!!DEB.at);
  if(!want){if(DEB.g)DEB.g.visible=false;return;}if(!DEB.g)debrisBuild();DEB.g.visible=true;DEB.t+=dt;
  DEB.g.position.copy(DEB.at||posOf('home'));DEB.g.scale.setScalar(DEB.sc||1);const aq=DEB.g.userData.axisQ;
  for(const S of DEB.sets){S.P.forEach((b,i)=>{const a=b.a+DEB.t*b.w;_dp.set(Math.cos(a)*b.r,b.y,Math.sin(a)*b.r).applyQuaternion(aq);_dq.setFromAxisAngle(b.ax,DEB.t*b.sp).multiply(b.q);_ds.setScalar(b.s);_dm.compose(_dp,_dq,_ds);S.im.setMatrixAt(i,_dm);});S.im.instanceMatrix.needsUpdate=true;}
  const A=DEB.alien;if(A&&!DEB.freeze)A.o.visible=!profile.alienSaved;if(A&&!DEB.freeze&&!profile.alienSaved){const a=A.a+DEB.t*A.w;A.o.position.set(Math.cos(a)*A.r,Math.sin(DEB.t*.7)*1.2,Math.sin(a)*A.r).applyQuaternion(aq);A.o.rotation.set(Math.sin(DEB.t*.5)*.6,DEB.t*.35,Math.sin(DEB.t*.31)*.5);
    const U=A.o.userData;if(U.arm)U.arm.rotation.x=-1.6+Math.sin(DEB.t*5)*.6;if(U.armL)U.armL.rotation.x=.4*Math.sin(DEB.t*2.3);if(U.shadow)U.shadow.visible=false;}}
/* flying over to the debris: up and out to a spot beside it, then a slow circle round it. E takes you back down */
function startDebrisFlight(){if(!rkInside)return;const eye=camera.position.clone(),up0=eye.clone().normalize();if(!DEB.g)debrisBuild();
  const w=Object.entries(state.items).find(([,x])=>x.type==='wreck');exitRocketQuiet();if(w)removeObj('items',w[0]);
  const C=posOf('home').clone(),side=new V3().crossVectors(C,new V3(0,1,0)).normalize();if(side.lengthSq()<1e-6)side.set(1,0,0);
  const view=C.clone().addScaledVector(C.clone().normalize(),-DEB.Rh*3.6).addScaledVector(side,DEB.Rh*1.2);
  flight={debris:true,phase:'go',t:0,dur:9,eye,up0,C,view,wreck:w?w[0]:null,from:here(),dest:'home'};document.body.classList.add('flying');$('flyV').hidden=false;$('flyCap').textContent='Flying to the remains of Provisional Home…';
  try{noise(2.5,180,.6,.5,'lowpass');tone(70,140,2.4,'sawtooth',.06);}catch(e){}}
function debrisCam(F,dt){
  if(F.phase==='go'){if(!F.path){const o0=keepOut(new V3(),R),o1={c:F.C.clone(),r:DEB.Rh*3.4};F.path=safePath(F.eye,F.view,[o0,o1],o0,null);}
    F.t=Math.min(1,F.t+dt/F.dur);const k=F.t<.5?2*F.t*F.t:1-Math.pow(-2*F.t+2,2)/2;
    const p=F.path.getPointAt(k);
    const look=new V3(0,0,0).lerp(F.C,Math.min(1,Math.max(0,(F.t-.15)/.5)));camera.position.copy(p);camera.up.copy(F.up0);camera.lookAt(look);
    if(F.t>=1){F.phase='hold';F.ht=0;$('flyCap').innerHTML='The remains of Provisional Home · '+(profile.alienSaved?'':rescueCan()?'the alien is still out there… ':(profile.level||0)<3?'the alien is still out there! A level 3 rocket, with room for two, could bring him back · ':'')+'<b>Press E to fly back</b>';}}
  else if(F.phase==='hold'){F.ht+=dt;const rel=F.view.clone().sub(F.C).applyAxisAngle(F.C.clone().normalize(),Math.sin(F.ht*.08)*.6),wide=F.C.clone().add(rel);
    /* after a look at the whole field, the view drifts in to the alien helper, tumbling along with the pieces, the glowing core behind it */
    let k=Math.min(1,Math.max(0,(F.ht-3)/4));k=k*k*(3-2*k);const A=DEB.alien.o.getWorldPosition(new V3()),out=A.clone().sub(F.C).normalize(),near=A.clone().addScaledVector(out,3.4).addScaledVector(F.up0,1);
    camera.position.lerpVectors(wide,near,k);camera.up.copy(F.up0);camera.lookAt(F.C.clone().lerp(A,k));
    if(F.ht>7.2&&rescueCan()){F.phase='rescue';rescueStart(F);}}
  else if(F.phase==='rescue'){if(F.R)rescueCam(F,dt);}
  else if(F.phase==='back'){F.bt+=dt;if(F.bt>.7&&!F.done){F.done=1;debrisLand(F);}}}
function debrisLand(F){flight=null;rescueClean(F);try{rengStop(.6);}catch(e){}document.body.classList.remove('flying');$('flyV').hidden=true;
  let d=fp?fp.p.clone():new V3(0,1,0);if(F.wreck&&state.items[F.wreck]){rkparkMine(state);const rec=state.items[F.wreck];addObj('items',F.wreck,rec);d=new V3(...rec.p).normalize();}
  const[e1]=basisAt(d),sp=d.clone().applyAxisAngle(e1,1.6/R).normalize();if(fp){fp.p.copy(sp);fp.y=null;fp.vy=0;fp.f.copy(d.clone().sub(sp)).addScaledVector(sp,-d.clone().sub(sp).dot(sp)).normalize();}else enterFP(sp,d);
  setTimeout(()=>{$('fade').style.opacity=0;},200);try{lockPointer();}catch(e){}toast(F.rescued?'🎉 You brought the alien home! He\'s moved in on New Home, ready to help you build again':`Back on ${worldName(here())}`,true);}
addEventListener('keydown',e=>{if(e.code==='KeyE'&&flight&&flight.debris&&flight.phase==='hold'){e.preventDefault();e.stopImmediatePropagation();flight.phase='back';flight.bt=0;$('fade').style.opacity=1;$('flyCap').textContent='Heading back…';}},true);
