/* ---------- story moments ----------
   1. When the boat pushes the rocket ashore (level 0 -> 1), the alien helper comes up to you: 🌍💥 (this planet is going to blow),
      then 👽➡️🚀 (take me with you). You say there's no room for two, and choose your answer. The choice is kept
      (profile.alienAnswer: 'luck' or 'promise') for the story later.
   2. The first time you launch for your new home, Provisional Home blows up behind you. The flight stops, you watch it through
      the porthole: it trembles and glows, bursts in a flash and a shockwave, and its pieces swing round what's left of the core.
      Press E to carry on to your new planet. Afterwards Provisional Home is gone from the sky and can't be flown to
      (profile.homeBoom); its save is kept. */

/* ===== 1. the alien's request ===== */
var ALS=null;   // the running alien scene
const ALS_LINES=['🌍💥','👽➡️🚀'];
function alsCheck(){if(ALS||!profile.alienAsk||profile.alienAnswer)return;
  try{if(!fp||fp.inRocket||fp.dive||flight||dlg||intro||here()!=='home'||!$('rocket').hidden||!$('bigScr').hidden||!$('inv').hidden)return;}catch(e){return;}
  if(!alienP)return;ALS={t:0,phase:'walk',shown:-1};}
function alsUpdate(dt){alsCheck();if(!ALS)return false;ALS.t+=dt;const S=ALS;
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
  const D=$('dlg');D.hidden=false;$('dlgName').textContent='You';$('dlgText').textContent="You want to come? I'm sorry, I don't have enough space for the both of us.";$('dlgHint').textContent='Choose your answer: click it, or press 1 or 2';
  let C=$('dlgCh');if(!C){C=document.createElement('div');C.id='dlgCh';D.insertBefore(C,$('dlgHint'));}
  C.innerHTML='<button data-a="luck"><b>1</b> Good luck with that 👍</button><button data-a="promise"><b>2</b> I will come back for you, I promise.</button>';C.hidden=false;
  C.onclick=e=>{const b=e.target.closest('button');if(b)alsAnswer(b.dataset.a);};}
function alsAnswer(a){if(!ALS||ALS.phase!=='ask')return;profile.alienAnswer=a;delete profile.alienAsk;saveProfile();
  const C=$('dlgCh');if(C)C.hidden=true;$('dlgText').textContent=a==='luck'?'Good luck with that 👍':'I will come back for you, I promise.';$('dlgHint').textContent='';
  setTimeout(()=>{if(!dlg)$('dlg').hidden=true;},2200);try{tone(330,300,.1,'triangle',.06);}catch(e){}
  ALS.phase='react';ALS.t=0;setTimeout(()=>{alsBubble(a==='luck'?'😢':'🥹❤️');try{a==='luck'?tone(520,300,.4,'triangle',.06):[660,880,990].forEach((f,i)=>tone(f,f,.12,'sine',.05,i*.1));}catch(e){}},900);
  try{lockPointer();}catch(e){}}
addEventListener('keydown',e=>{if(ALS&&ALS.phase==='ask'&&(e.code==='Digit1'||e.code==='Digit2')){e.preventDefault();e.stopImmediatePropagation();alsAnswer(e.code==='Digit1'?'luck':'promise');}},true);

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

/* ===== 3. the stowaway: the first time you're on your new home after the explosion, the alien climbs out of your rocket ===== */
function alienCame(){if(profile.alienCame||!profile.homeBoom||!fp||flight||fp.inRocket||ALS)return;try{if(here()!=='nhome')return;}catch(e){return;}
  profile.alienCame=1;saveProfile();alienP=alienBase();alienPath=null;
  const show=(txt,at)=>setTimeout(()=>{alsBubble(txt);try{tone(820,1200,.09,'square',.05);}catch(e){}},at);
  show('🙈🚀',600);show('😅👋',3200);show('🔨🏠',5800);setTimeout(()=>alsBubble(null),8300);
  setTimeout(()=>toast(profile.alienAnswer==='promise'?"The alien helper couldn't wait for you to come back: it hid in your rocket!":'The alien helper hid in your rocket and came along anyway!',true),900);
  const pin=()=>{alsPlace();if($('alsB')?.classList.contains('on'))requestAnimationFrame(pin);};setTimeout(pin,650);}
