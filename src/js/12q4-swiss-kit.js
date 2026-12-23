/* ---------- the Swiss first-aid kit (build menu → Bathroom): hangs on a wall like a painting. A red box with a white cross (the
   Swiss flag, not a red cross). E in front of it opens it (#swissKit): a wedge of cheese and a bar of chocolate (click to eat:
   they don't go in your bag, they're back after an hour) and a marmot in lederhosen and a feathered hat, yodelling. E (or a click)
   on the marmot sets him free: he jumps out and lives on that planet, wandering about and yodelling now and then. There is only
   ever one marmot (profile.marmot {w: world, p: where}); once he's out, every kit has an empty spot. He's in the Diary ---------- */
const SWK={w:.5,h:.5,d:.15,y:1.5,back:-1+.08+.005,open:null,regrow:3600000};
function swissKitMake(rec){const g=new THREE.Group(),z=SWK.back,red=toonMat('#d6202a');
  const box=new THREE.Mesh(new THREE.BoxGeometry(SWK.w,SWK.h,SWK.d),red);box.position.set(0,SWK.y,z+SWK.d/2);g.add(box);
  const lid=new THREE.Mesh(new THREE.BoxGeometry(SWK.w*.94,SWK.h*.94,.02),toonMat('#e3252f'));lid.position.set(0,SWK.y,z+SWK.d+.01);g.add(lid);
  /* the white cross of the Swiss flag: arms 1/6 longer than they are wide */
  const W=toonMat('#ffffff'),a=SWK.w*.16,l=SWK.w*.53;for(const[sx,sy]of[[l,a],[a,l]]){const c=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,.012),W);c.position.set(0,SWK.y,z+SWK.d+.026);g.add(c);}
  const hd=new THREE.Mesh(new THREE.BoxGeometry(.03,.09,.03),toonMat('#e9e4da'));hd.position.set(SWK.w*.42,SWK.y,z+SWK.d+.035);g.add(hd);
  inkOut(g);g.traverse(o=>{if(o.isMesh)o.castShadow=false;});return g;}
ITEMS.push({id:'swisskit',name:'First aid kit',cat:'home',th:'earth',price:120,wall:1,make:swissKitMake});ITEM_BY.swisskit=ITEMS[ITEMS.length-1];
{const b=BROOMS.house.find(r=>r[0]==='bathroom');if(b)b[2].push('swisskit');}
function swissNear(){if(!fp||!state)return null;const me=fp.p.clone().multiplyScalar(R+fp.h);let best=null,bd=2.3;
  for(const[k,rec]of Object.entries(state.items))if(rec.type==='swisskit'){const o=objs.items.get(k);if(!o)continue;const d=o.localToWorld(new V3(0,SWK.y,SWK.back+.1)).distanceTo(me);if(d<bd){bd=d;best=k;}}return best;}
/* models made in Blender (blender/marmot): the marmot in parts (Body, Head, Mouth, arms, legs, Tail) and the open kit (Case, Cheese, Choc,
   Crumbs, Wrapper). Like the machines (12zs), each moving part's pivot becomes its origin */
for(const n of['marmot','swisskit'])loadModel(n,n+'.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(!o.isMesh)return;o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();
  const p=o.userData.pivot;if(p)o.geometry.translate(-p[0],-p[1],-p[2]);});});
/* ---- the open kit: a little 3D scene of its own (one canvas over the game), with the real cheese, chocolate and marmot in it ---- */
var KIT={r:null,cv:null,sc:null,cam:null,P:null,M:null,mg:null,hov:null,t:0,raf:0,eat:{},hop:0,rc:null};
const KIT_THING={Cheese:'C',Choc:'K'};
function kitSetup(){if(KIT.r)return true;const cv=document.createElement('canvas');cv.className='swCv';try{KIT.r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});}catch(e){return false;}
  KIT.cv=cv;KIT.r.setClearColor(0,0);KIT.r.setPixelRatio(Math.min(devicePixelRatio||1,2));const sc=KIT.sc=new THREE.Scene();sc.add(new THREE.AmbientLight(0xfff0e0,.85));
  const a=new THREE.DirectionalLight(0xfff6ea,1.75);a.position.set(2.4,2.0,2.6);sc.add(a);const b=new THREE.DirectionalLight(0xffd9b0,.3);b.position.set(-2,.5,2);sc.add(b);
  KIT.cam=new THREE.PerspectiveCamera(27,1.45,.1,30);KIT.rc=new THREE.Raycaster();
  const kg=new THREE.Group();sc.add(kg);KIT.P=machineModel('swisskit',kg);const mg=KIT.mg=new THREE.Group();sc.add(mg);mg.position.set(.02,.006,.03);mg.scale.setScalar(.76);KIT.M=machineModel('marmot',mg);
  cv.addEventListener('pointermove',e=>{const h=kitPick(e);if(h!==KIT.hov){KIT.hov=h;cv.style.cursor=h?'pointer':'';swissHint();}});cv.addEventListener('pointerleave',()=>{KIT.hov=null;swissHint();});
  cv.addEventListener('click',e=>{const h=kitPick(e);if(h==='M')swissFree();else if(h)swissEat(h);});return true;}
function kitPick(e){const b=KIT.cv.getBoundingClientRect();KIT.rc.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),KIT.cam);
  for(const h of KIT.rc.intersectObjects(KIT.sc.children,true)){let vis=true,o=h.object;if(o.userData.ink)continue;for(let p=o;p;p=p.parent)if(!p.visible)vis=false;if(!vis)continue;for(let p=o;p;p=p.parent){if(p===KIT.mg)return'M';for(const n in KIT_THING)if(KIT.P[n]&&p===KIT.P[n].w)return KIT_THING[n];}return null;}return null;}
function kitHas(w){const rec=state.items[SWK.open];return!!rec&&!(rec['ate'+w]&&Date.now()-rec['ate'+w]<SWK.regrow);}
function kitFrame(){const el=$('swissKit');if(!SWK.open||!el||el.hidden){KIT.raf=0;return;}KIT.raf=requestAnimationFrame(kitFrame);const now=performance.now()/1000,dt=Math.min(.05,now-(KIT.last||now));KIT.last=now;KIT.t+=dt;kitDraw(dt);}
function kitDraw(dt){const b=KIT.cv.parentElement.getBoundingClientRect(),w=Math.round(b.width),h=Math.round(b.height);if(w>0&&(KIT.w!==w||KIT.h!==h)){KIT.w=w;KIT.h=h;KIT.r.setSize(w,h,false);KIT.cam.aspect=w/h;KIT.cam.updateProjectionMatrix();}
  /* the door swings open as you open it, the view drifts a touch with the pointer */const k=Math.min(1,KIT.t/.55),e=1-Math.pow(1-k,3);KIT.cam.position.set(.12-.1*e,.72,4.9-.75*e);KIT.cam.lookAt(-.40,.52,0);
  const P=KIT.P;for(const[n,c]of Object.entries(KIT_THING)){const X=P[n];if(!X)continue;const E=KIT.eat[c],has=kitHas(c),bite=E!=null?(KIT.eat[c]+=dt):null;
    /* eaten in three bites */if(bite!=null&&bite>.95)delete KIT.eat[c];const on=has||bite!=null;X.w.visible=on;const g=X.w;if(!X.c){X.m=g.children[0];X.m.geometry.computeBoundingBox();X.c=X.m.geometry.boundingBox.getCenter(new V3());}
    let s=1,ry=0,up=0;if(bite!=null){const j=Math.min(2,Math.floor(bite/.32)),f=(bite%.32)/.32;s=1-.33*(j+Math.min(1,f*2.2));up=.10*Math.min(1,bite*5);ry=.25*Math.sin(bite*22)*(1-f);if(bite>.95)s=0;}
    else if(KIT.hov===c){X.h=Math.min(1,(X.h||0)+dt*7);}if(KIT.hov!==c||bite!=null)X.h=Math.max(0,(X.h||0)-dt*7);s*=1+.10*(X.h||0);up+=.02*(X.h||0);ry+=.12*Math.sin(KIT.t*7)*(X.h||0);
    g.scale.setScalar(Math.max(.001,s));g.rotation.y=ry;const q=X.c.clone().multiplyScalar(-Math.max(.001,s)).applyAxisAngle(new V3(0,1,0),ry).add(X.c);g.position.copy(q);g.position.y+=up;}
  if(P.Crumbs)P.Crumbs.w.visible=!kitHas('C');if(P.Wrapper)P.Wrapper.w.visible=!kitHas('K');
  const mg=KIT.mg;mg.visible=!profile.marmot||KIT.hop>0;if(mg.visible){MARMOT.sing&&marmotLips(dt);const H=KIT.hop;marmotPose(KIT.M,dt,{sing:MARMOT.sing?1:0,mouth:MARMOT.mouth,walk:0,t:KIT.t,look:KIT.hov==='M'?.0:.25*Math.sin(KIT.t*.7),jump:H>0});
    mg.scale.setScalar(.76*(1+(KIT.hov==='M'?.03:0)));if(H>0){KIT.hop+=dt;const q=Math.min(1,KIT.hop/.75);mg.position.set(.02+.35*q,.006+1.5*q*(1-q)*1.1-.5*q*q,.03+3.6*q);if(q>=1){KIT.hop=0;mg.position.set(.02,.006,.03);swissOut();}}}
  KIT.r.render(KIT.sc,KIT.cam);}
function swissOpen(k){const rec=state.items[k];if(!rec)return;SWK.open=k;let el=$('swissKit');
  if(!el){el=document.createElement('section');el.id='swissKit';el.setAttribute('aria-label','First aid kit');document.body.appendChild(el);
    el.innerHTML='<div class="swBox"></div><p class="swHint" aria-live="polite"></p><button data-sw="x" class="swX" aria-label="Close">✕</button>';
    el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-sw=x]'))swissClose();});}
  if(kitSetup()){const b=el.querySelector('.swBox');if(KIT.cv.parentElement!==b)b.appendChild(KIT.cv);}
  try{document.exitPointerLock();}catch(e){}keys.clear();KIT.t=0;KIT.hov=null;KIT.eat={};KIT.hop=0;el.hidden=false;swissHint();if(!KIT.raf&&KIT.r)kitFrame();try{PSND.creak(0);sample('mechanical-latch-light',{g:.6});}catch(e){}if(!profile.marmot)setTimeout(()=>{if(SWK.open)swissYodel(.9,2);},450);}
const kitLeft=w=>{const m=Math.ceil((SWK.regrow-(Date.now()-(state.items[SWK.open]?.['ate'+w]||0)))/60000);return m>=60?'1 hour':m+' min';};
function swissHint(){const el=$('swissKit');if(!el||!SWK.open)return;const free=!!profile.marmot,h=KIT.hov,p=el.querySelector('.swHint');
  p.textContent=h==='C'?'Click to eat the cheese':h==='K'?'Click to eat the chocolate':h==='M'?'Click (or E) to set the marmot free':[free?'The marmot is out in the world':'E: set the marmot free',kitHas('C')?'':`more cheese in ${kitLeft('C')}`,kitHas('K')?'':`more chocolate in ${kitLeft('K')}`,'Esc closes'].filter(Boolean).join(' · ');}
function swissClose(){const el=$('swissKit');if(el)el.hidden=true;SWK.open=null;try{lockPointer();}catch(e){}canvas.focus();}
function swissEat(w){const rec=state.items[SWK.open];if(!rec||!kitHas(w)||KIT.eat[w]!=null)return;rec['ate'+w]=Date.now();KIT.eat[w]=0;save();try{for(let i=0;i<3;i++){noise(.07,w==='C'?900:1900,1,.10,'bandpass',i*.32+.02);noise(.05,w==='C'?600:3200,1,.05,'bandpass',i*.32+.07);}}catch(e){}
  foodFill(w==='C'?'swissC':'swissH',22);needAdd('cozy',6);needPop(['food','cozy']);toast(w==='C'?'🧀 Mmm, Swiss cheese! Holes and all · more in an hour':'🍫 Mmm, Swiss chocolate! · more in an hour',true);KIT.hov=null;swissHint();}
function swissFree(){if(profile.marmot||KIT.hop>0)return;if(!KIT.r)return swissOut();KIT.hop=.001;try{sample('move-spring',{g:.7});sample('whoosh-medium-soft',{at:.1,g:.6});}catch(e){}}
function swissOut(){const rec=state.items[SWK.open];if(!rec||profile.marmot)return;const o=objs.items.get(SWK.open),at=o?o.localToWorld(new V3(0,0,.4)).normalize():fp.p.clone();
  profile.marmot={w:here(),p:at.toArray(),h:fp?fp.y:0,t:Date.now()};saveProfile();toast(`🐹 The marmot is free! ${petKeys()}`,true);swissClose();marmotSpawn();swissYodel(1,3);}
addEventListener('keydown',e=>{const el=$('swissKit');if(!el||el.hidden)return;if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();swissClose();}else if(e.code==='KeyE'||e.code==='Use'){e.preventDefault();e.stopImmediatePropagation();swissFree();}},true);
/* the yodels: a real voice singing, chest notes breaking into head voice, with the valley answering (sounds/yodel-1..3, tools/yodel).
   While he sings his mouth follows the recording's loudness (marmotLips) */
function swissYodel(g=1,which){const n='yodel-'+(which||1+Math.floor(Math.random()*3));try{const A=audio();if(!A||!SET.vol)return;const b=smpLoad(n);const go=()=>{const buf=SMP.buf[n];if(!buf)return;const S=busIn('npc',()=>sample(n,{g:.55*g}));MARMOT.sing={S,near:!!(MARMOT.g&&!SWK.open),b:buf,t0:A.currentTime,A,end:Math.max(1,buf.duration-2.2)};};if(b)go();else if(SMP.wait[n])SMP.wait[n].then(go);}catch(e){}}
function marmotLips(dt){const S=MARMOT.sing;if(!S){MARMOT.mouth=0;return;}const t=S.A.currentTime-S.t0;if(t>S.end){MARMOT.sing=null;MARMOT.mouth=0;return;}
  const d=S.b.getChannelData(0),i=Math.floor(t*S.b.sampleRate),n=Math.floor(S.b.sampleRate*.02);let q=0;for(let k=0;k<n;k+=4)q+=(d[i+k]||0)**2;q=Math.min(1,Math.sqrt(q/(n/4))*4.2);MARMOT.mouth+=(q-MARMOT.mouth)*Math.min(1,dt*28);}
/* ---- the free marmot, out on his planet ---- */
var MARMOT={g:null,P:null,p:null,f:null,goal:null,t:0,yt:8,hop:0,y:0,sing:null,mouth:0,walk:0,chk:0,save:0};
/* his pose: st {sing, mouth 0..1, walk 0..1, look, t, held}. Waddles from foot to foot, breathes, and yodels with his head back and a paw to his mouth */
function marmotPose(P,dt,st){if(!P||!P.Body)return;const S=P.st=P.st||{sing:0,ph:0,walk:0,held:0},k=q=>Math.min(1,dt*q),t=st.t;S.sing+=((st.sing?1:0)-S.sing)*k(9);S.walk+=((st.walk||0)-S.walk)*k(10);S.held+=((st.held?1:0)-S.held)*k(8);S.ph+=dt*10.5*(st.walk||0);
  const w=S.walk,a=S.sing,h=S.held,sn=Math.sin(S.ph),br=Math.sin(t*2.6),R0=(X,x,y=0,z=0)=>X&&X.w.rotation.set(x,y,z);
  const roll=sn*.10*w+a*.035*Math.sin(t*5),bob=Math.abs(Math.cos(S.ph))*.022*w+(st.jump?.0:0);
  for(const n of['Body','Head','ArmR','ArmL','Tail'])if(P[n]){const p=P[n].p;/* the upper body rocks as one about the hips */const y0=.10,dy=p.y-y0;P[n].w.position.set(p.x-Math.sin(roll)*dy,p.y+bob+a*.008*(p.y/.4),p.z);}
  R0(P.Body,.03*w,0,roll);P.Body.w.scale.set(1+.012*br,1+.008*br+.02*a,1+.018*br+.03*a);
  R0(P.Head,-.34*a+.05*w+(st.mouth||0)*-.06,(st.look||0)*(1-a),roll*.4+.05*Math.sin(t*1.3)*(1-a));
  if(P.Mouth){/* the mouth sits on the head: carried along with it */if(P.Mouth.w.parent!==P.Head.w){const q=P.Mouth.p.clone().sub(P.Head.p);P.Head.w.add(P.Mouth.w);P.Mouth.w.position.copy(q);}const m=Math.max(.05,a*(.25+1.1*(st.mouth||0))+h*.12);P.Mouth.w.scale.set(.55+.5*m,m,.7+.3*m);}
  const jl=sn*.55*w;R0(P.LegR,jl+(st.jump?-.7:0)+h*(.55+.12*Math.sin(t*3)));R0(P.LegL,-jl+(st.jump?-.7:0)+h*(.55-.12*Math.sin(t*3)));
  R0(P.ArmR,-jl*.8-2.35*a-(st.jump?2.2:0)-h*.5,0,.28*a-.05-h*.25);R0(P.ArmL,jl*.8-.5*a-(st.jump?2.2:0)-h*.5,0,-.35*a+.05+h*.25);
  R0(P.Tail,.12*Math.sin(t*4)*w,.35*Math.sin(t*(2+6*w))*(.4+.6*w));}
function marmotModel(){const g=new THREE.Group();g.userData.P=machineModel('marmot',g);g.traverse(o=>{if(o.isMesh&&!o.userData.ink)o.castShadow=true;});return g;}
function marmotSpawn(){const M=profile.marmot;if(MARMOT.g){scene.remove(MARMOT.g);MARMOT.g=null;}if(!M||M.w!==here())return;MARMOT.g=marmotModel();scene.add(MARMOT.g);
  MARMOT.p=new V3(...M.p).normalize();MARMOT.home=M.home?new V3(...M.home).normalize():MARMOT.p.clone();MARMOT.f=basisAt(MARMOT.p)[0].clone();MARMOT.goal=null;MARMOT.y=fpGround(MARMOT.p,(M.h??groundH(MARMOT.p))+.3);}
/* can he take this step? Not into walls, furniture, trees or the rocket, not into water, not off a ledge */
function marmotFree(a,b,y){if(waterDist(b)<.3&&fpGround(b,y+.1)<.05)return false;if(fpCross(a,b,y))return false;const p=fpBlocked(b,y);if(p>0&&p>=fpBlocked(a,y)-1e-4)return false;return y-fpGround(b,y+.05)<.9;}
var MARMOT_HEAR=13;
function marmotTick(dt){const M=profile&&profile.marmot;if(!M||!state){if(MARMOT.g)marmotSpawn();return;}
  if(PET.carry==='marmot'){if(!MARMOT.g||!MARMOT.g.parent){M.w=here();if(MARMOT.g)scene.remove(MARMOT.g);MARMOT.g=marmotModel();scene.add(MARMOT.g);MARMOT.p=(fp?fp.p:new V3(0,1,0)).clone();MARMOT.f=basisAt(MARMOT.p)[0].clone();}marmotLips(dt);return;}
  if(compWith('marmot')){compMarmot(dt);return;}if(MARMOT.g&&!MARMOT.g.visible)MARMOT.g.visible=true;
  if(M.w!==here()){if(MARMOT.g){scene.remove(MARMOT.g);MARMOT.g=null;}return;}if(!MARMOT.g){marmotSpawn();if(!MARMOT.g)return;}
  const P=MARMOT.p;MARMOT.t-=dt;MARMOT.yt-=dt;marmotLips(dt);if(M.stay)MARMOT.goal=null;
  if(!MARMOT.goal&&MARMOT.t<=0&&!M.stay){const rad=M.home?5:9;for(let k=0;k<6;k++){const ax=new V3().randomDirection(),q=MARMOT.home.clone().applyAxisAngle(ax.cross(MARMOT.home).normalize(),(1+Math.random()*rad)/R).normalize();if(waterDist(q)>.5){MARMOT.goal=q;break;}}MARMOT.t=2+Math.random()*4;}
  let moving=false;if(MARMOT.goal){const d=P.angleTo(MARMOT.goal)*R;if(d<.15){MARMOT.goal=null;}else{const ax=new V3().crossVectors(P,MARMOT.goal).normalize(),st=Math.min(d,1.15*dt)/R,n=P.clone().applyAxisAngle(ax,st).normalize();
      /* look a little ahead (ten times a second): something in the way and he turns to go somewhere else */
      if((MARMOT.chk-=dt)<=0){MARMOT.chk=.1;const ah=P.clone().applyAxisAngle(ax,Math.min(d,.16)/R).normalize();if(!marmotFree(P,ah,MARMOT.y)){MARMOT.goal=null;MARMOT.t=.2+Math.random()*.8;}}
      if(MARMOT.goal){const want=n.clone().sub(P).normalize();MARMOT.f.addScaledVector(P,-MARMOT.f.dot(P)).normalize();const an=Math.atan2(new V3().crossVectors(MARMOT.f,want).dot(P),MARMOT.f.dot(want));MARMOT.f.applyAxisAngle(P,Math.sign(an)*Math.min(Math.abs(an),dt*5));
        /* he only sets off once he's turned the right way */if(Math.abs(an)<.7){P.copy(n);moving=true;MARMOT.y=fpGround(P,MARMOT.y+.05);}}}}
  MARMOT.walk=moving?1:0;const g=MARMOT.g,up=P.clone(),f=MARMOT.f.clone().addScaledVector(up,-MARMOT.f.dot(up));if(f.lengthSq()<1e-6)f.copy(basisAt(P)[0]);f.normalize();MARMOT.f.copy(f);
  MARMOT.vy=MARMOT.vy==null?MARMOT.y:MARMOT.vy+(MARMOT.y-MARMOT.vy)*Math.min(1,dt*12);
  g.position.copy(P).multiplyScalar(R+MARMOT.vy);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(up,f),up,f));/* always upright on the planet */g.scale.setScalar(1);
  /* now and then he stands still and yodels (loud only when you're near) */
  const dist=fp?fp.p.clone().multiplyScalar(R+fp.y).distanceTo(g.position):camera.position.distanceTo(g.position);
  if(!moving&&MARMOT.yt<=0&&!MARMOT.sing){MARMOT.yt=22+Math.random()*24;MARMOT.t=Math.max(MARMOT.t,5);if(hearK(g.position,MARMOT_HEAR)>.004)swissYodel(1);}
  /* the yodel follows you: louder as you come up to him, fainter as you walk off, gone past MARMOT_HEAR metres */
  if(MARMOT.sing&&MARMOT.sing.near&&MARMOT.sing.S){const X=MARMOT.sing.S;X.v.gain.setTargetAtTime(X.g*hearK(g.position,MARMOT_HEAR),MARMOT.sing.A.currentTime,.06);}
  if(dist<60)marmotPose(g.userData.P,dt,{sing:!!MARMOT.sing,mouth:MARMOT.mouth,walk:MARMOT.walk,look:.5*Math.sin(performance.now()/1700)*Math.sin(performance.now()/610),t:performance.now()/1000});
  if((MARMOT.save+=dt)>20){MARMOT.save=0;M.p=P.toArray();M.h=MARMOT.y;saveProfile();}}
