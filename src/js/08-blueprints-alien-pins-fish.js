/* ---------- blueprints: building in the editor only marks the spot; you finish it in the world with materials ---------- */
const BPCOST={pine:{sticks:2,leaves:4},boulder:{stone:5,pebbles:3},wheat:{leaves:2},carrot:{leaves:2,sticks:1},corn:{leaves:3,sticks:2},pumpkin:{leaves:3,food:1},potato:{leaves:3,sticks:1},strawberry:{leaves:3,pebbles:1},tomato:{leaves:2,sticks:3},pepper:{leaves:3,sticks:1},lettuce:{leaves:2},onion:{leaves:2,sticks:1},apple:{appleseed:1,sticks:1},banana:{leaves:5,sticks:2},cocoa:{leaves:4,sticks:3},cow:{food:8},bull:{food:10},turkey:{food:5},beehive:{wood:5,rope:2},chicken:{food:3},coop:{wood:6,rope:1},
  scarecrow:{sticks:3,leaves:2,rope:1},hay:{leaves:6,rope:1},bed:{wood:5,leaves:4},table:{wood:4},bench:{wood:3},barrel:{wood:3,rope:1},campfire:{stone:3,sticks:3},
  lantern:{wood:2,stone:1},well:{stone:8,wood:2,rope:2},flowers:{leaves:2,pebbles:2},stairs:{wood:6},ladder:{sticks:6,rope:2},spiral:{wood:8},lstairs:{wood:8},switchstairs:{wood:10},
  bridge:{wood:6,rope:2},longbridge:{wood:10,rope:3},stonebridge:{stone:12},roadbridge:{wood:20,stone:10},longroadbridge:{wood:30,stone:16},
  log:{wood:2},plank:{wood:2},stone:{stone:2},tudor:{wood:2,stone:1},oak:{wood:1},cobble:{stone:1},dirt:{pebbles:1},terra:{stone:1},
  plankdoor:{wood:2,rope:1},barndoor:{wood:3,rope:1},dutchdoor:{wood:3,rope:1},cottagedoor:{wood:3,pebbles:1}};
const RESN={appleseed:'apple seeds',wood:'wood',stone:'stone',food:'food',sticks:'sticks',pebbles:'small rocks',leaves:'leaves',rope:'rope'},RES1={appleseed:'apple seed',sticks:'stick',pebbles:'small rock',leaves:'leaf'};
const needTxt=n=>Object.entries(n).filter(([,v])=>v>0).map(([k,v])=>`${v} ${v===1?(RES1[k]||RESN[k]||k):(RESN[k]||k)}`).join(', ');
/* blueprints are gone: everything placed in building mode is built straight away */
const bpNew=(kind,rec)=>undefined;
const bpLeft=bp=>{const o={};for(const[k,v]of Object.entries(bp.need)){const r=v-(bp.have[k]||0);if(r>0)o[k]=r;}return o;};
const bpProg=bp=>{let a=0,b=0;for(const[k,v]of Object.entries(bp.need)){a+=Math.min(v,bp.have[k]||0);b+=v;}return b?a/b:1;};
function bpRefund(bp){if(!bp)return;if(bp.paid&&state){state.credits+=bp.paid;bp.paid=0;}for(const[k,v]of Object.entries(bp.have||{}))profile.res[k]=(profile.res[k]||0)+v;saveProfile();}
const bpMat=p=>new THREE.MeshBasicMaterial({color:0x5ab8ff,transparent:true,opacity:.18+.4*p,depthWrite:false,side:THREE.DoubleSide});
function blueprintify(o,bp){const m=bpMat(bpProg(bp));o.traverse(x=>{if(x.isMesh)x.material=m;});o.userData.bpM=m;return o;}
const bpRec=(kind,key)=>kind==='doors'?state.doors[key]:state[kind]?.[key];
function bpName(kind,rec){return kind==='walls'?(WALL_BY[rec.style]?.name||'Wall'):kind==='floors'?(FLOOR_BY[rec.style]?.name||'Floor')+' floor':kind==='doors'?DOOR_BY[rec.type]?.name:ITEM_BY[rec.type]?.name;}
/* what blueprint is under the crosshair (walking) */
/* is anything on this world still being built? If not, there's nothing to aim at (aiming goes through everything within reach) */
const BPA={v:-1,w:-1,s:null,t:0,r:false};/* going through everything there is, at most three times a second as long as nothing is added */
function bpAny(){const t=performance.now(),B=BPA;if(B.s===state&&B.v===ITMV&&B.w===DMV&&t-B.t<300&&t>=B.t)return B.r;B.s=state;B.v=ITMV;B.w=DMV;B.t=t;return B.r=bpAll();}
function bpAll(){for(const m of[state.items,state.walls,state.floors,state.doors])for(const k in m)if(m[k]&&m[k].bp)return true;return false;}
function bpAt(maxD){if(!bpAny())return null;const gT=Math.min(groundT()+.3,maxD);for(const h of ray.intersectObjects([groups.walls,groups.items,groups.floors],true)){if(h.distance>gT)break;let a=h.object;
    while(a&&!a.userData.kind)a=a.parent;if(!a||a.userData.l)continue;const rec=bpRec(a.userData.kind,a.userData.key);if(rec?.bp)return{kind:a.userData.kind,key:a.userData.key,rec};
    if(a.userData.kind==='walls'){const d=state.doors[a.userData.key];if(d?.bp&&h.object.parent&&isDoorMesh(h.object))return{kind:'doors',key:a.userData.key,rec:d};}
    if(!h.object.material?.transparent)return null;}return null;}
const isDoorMesh=m=>{let a=m;while(a){if(a.userData.kind==='doors')return true;a=a.parent;}return false;};
function bpRedraw(kind,key,rec){if(kind==='items'){removeObj('items',key);if(state.items[key])addObj('items',key,rec);}else if(kind==='floors')rebuild(['floors']);else{removeObj('walls',key);if(state.walls[key])addObj('walls',key,state.walls[key]);}}
function deposit(B){const{kind,key,rec}=B,left=bpLeft(rec.bp),R_=profile.res,got={};if(rec.bp.alien)return toast('The alien helper is building this one');
  for(const[k,v]of Object.entries(left)){const n=Math.min(v,R_[k]||0);if(n>0){R_[k]-=n;rec.bp.have[k]=(rec.bp.have[k]||0)+n;got[k]=n;}}
  if(!Object.keys(got).length)return toast(`${bpName(kind,rec)} needs ${needTxt(left)} · you have none of that yet`);
  undoStack.length=0;redoStack.length=0;const rest=bpLeft(rec.bp);
  if(!Object.keys(rest).length){sfx('built');delete rec.bp;if(kind==='items'&&ITEM_BY[rec.type]?.grow){rec.t0=Date.now();if(cropTree(rec.type))rec.yt=1;}toast(`${bpName(kind,rec)} built!`,true);}
  else toast(`Added ${needTxt(got)} · still needs ${needTxt(rest)}`,true);
  saveProfile();bpRedraw(kind,key,rec);commit();renderInv();}
let bpTipT=0;
function farRocket(){const h=ray.intersectObjects([groups.items,groups.walls,planet],true).find(h=>h.object.visible!==false);if(!h||h.distance>40)return null;let a=h.object;while(a&&!a.userData.kind)a=a.parent;
  if(!a||a.userData.kind!=='items')return null;const it=state.items[a.userData.key];return it?.type==='wreck'?{k:a.userData.key,it,dist:h.distance}:null;}
const LMB_ICON='<svg viewBox="0 0 16 22" aria-label="Left mouse button"><rect x="1" y="1" width="14" height="20" rx="7" fill="none" stroke="#dbeeff" stroke-width="1.5"/><path d="M8 1.2A6.8 6.8 0 0 0 1.2 8V9H8Z" fill="#8fd0ff"/><line x1="8" y1="1" x2="8" y2="9" stroke="#dbeeff" stroke-width="1.2"/><line x1="1" y1="9" x2="15" y2="9" stroke="#dbeeff" stroke-width="1.2"/></svg>';
/* is there something here that a right click uses, this very moment? What the hint shows may be .15 s old, and some things have none in #bpTip (the Maze's, doors, pads, counters, people). Whoever gives the right button another meaning
   (guard 13zx-weapons-d-guard, aiming 13zx-guns-1) asks this first. What only answers to being near counts when he faces it. Trees and rocks don't count */
function useHere(){bpTipT=0;updateBpTip(0);if($('bpTip').classList.contains('on'))return true;if(!fp||fp.inRocket||fp.sit||dlg)return false;
  const faces=p=>{const v=p.clone().addScaledVector(fp.p,-p.dot(fp.p)),l=v.length();return l<.6||v.dot(fp.f)/l>.5;};
  if(MZ.on&&!CIN.on){const o=MZRN.near();if(o&&(faces(o.p)||/* its name is on the screen: only a fight close by asks for the guard instead */!ENEMIES.some(E=>{const X=E.E||E.grp||E;return!E.nof&&!X.dead&&!(X.hp<=0)&&E.pos().distanceTo(o.p)<9;}))||mzChestNear())return true;}
  if(teleNear()||boardNear()||mshopNear()||PET.near==='marmot')return true;
  if(storeHere())for(const k in state.items){const it=state.items[k];if(it.type!=='csale')continue;const d=new V3(...it.p);if(d.angleTo(fp.p)*R<3.2&&faces(d.multiplyScalar(R)))return true;}
  const f0=ray.far;ray.far=LOTCAM.on?9:6;try{aimCenter();return!!(npcAt(5)||!alienShy()&&alienAt(5)||fpDoorAt(3.2)||winAt(3.2));}finally{ray.far=f0;}}
function updateBpTip(dt){bpTipT-=dt;if(bpTipT>0)return;bpTipT=.15;const el=$('bpTip');if(!fp){el.classList.remove('on');return;}
  /* only things within reach are worth testing: a short ray skips everything else by its bounding sphere */const f0=ray.far;ray.far=LOTCAM.on?9:6.5;try{updateBpTip0(el);}finally{ray.far=f0;}}
function updateBpTip0(el){
  {const fx=typeof facNear==='function'&&facNear();if(fx&&FAC.open){el.classList.remove('on');return;}if(fx){el.innerHTML=facTip(fx);el.classList.add('on');return;}}
  {const nt=!fp.hs&&needThing();if(nt){el.innerHTML=`<b>${ITEM_BY[nt.it.type].name}</b>${tapTip(nt)}<div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>${NEED_USE[nt.it.type]}</span></div>`;el.classList.add('on');return;}const lt=!fp.hs&&lampThing();if(lt){el.innerHTML=`<b>${ITEM_BY[lt.it.type].name}</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>${(q=>/lamp|light|lantern|candle|chandelier|torch|sconce|lava|bulb/i.test(ITEM_BY[lt.it.type].name)?q?'Switch off':'Switch on':q?'Light off':'Light on')(ROOM.lamps.get(lt.key).on)}</span></div>`;el.classList.add('on');return;}}
  aimCenter();const B=bpAt(5);if(!B){
    /* the monkey: aim at him and his name shows */
    if(typeof MONKEY!=='undefined'&&MONKEY.g.visible){const near=monkeyNear(),h=near?null:ray.intersectObject(MONKEY.g,true)[0];if(near||(h&&h.distance<12)){
      /* close by, he offers to be told to follow you (he won't) */
      el.innerHTML=`<b>${MONKEY.name}</b><div class="keys">${near?`<span><kbd class="rc" aria-label="Right click"></kbd>Follow me</span>`:`<span>${MONKEY.short}</span>`}</div>`;el.classList.add('on');return;}}{const fr=farRocket();if(fr&&fr.it.float&&fr.dist>5){el.innerHTML=`<b>Your rocket</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>Haul ashore</span></div>`;el.classList.add('on');return;}}{const o=pickObj([groups.items],5),it=o&&state.items[o.userData.key];if(it&&(it.type==='wreck'||it.type==='telescope')){el.innerHTML=it.type==='wreck'?`<b>Your rocket</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>${it.float?'Haul ashore':'Get inside'}</span></div>`:`<b>Telescope</b><div class="keys"><span>${LMB_ICON}Look through</span></div>`;el.classList.add('on');return;}}{const T=needThing();if(T){el.innerHTML=`<b>${ITEM_BY[T.it.type].name}</b>${tapTip(T)}<div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>${NEED_USE[T.it.type]}</span></div>`;el.classList.add('on');return;}}const F=fishAt(6);if(F){el.innerHTML=`<b>Winged alien fish</b><br>Hit it with any tool or weapon`;el.classList.add('on');}else el.classList.remove('on');return;}
  const left=bpLeft(B.rec.bp),can=Object.keys(left).some(k=>(profile.res[k]||0)>0);
  const A=B.rec.bp.alien;if(A){const q=alienQ(),pos=q.findIndex(j=>j.key===B.key&&j.kind===B.kind),left2=Math.max(0,Math.ceil((state.alien.t0+60000*(pos+1)-Date.now())/1000));
    el.innerHTML=`<b>${esc(bpName(B.kind,B.rec))}</b> · the alien helper is on it<br>${pos===0?'Building':'Queued'} · ready in about ${left2>=60?Math.ceil(left2/60)+' min':left2+' s'}`;el.classList.add('on');return;}
  el.innerHTML=`<b>${esc(bpName(B.kind,B.rec))} blueprint</b> · needs ${needTxt(left)}<br>${can?'Click to add materials':'Gather the materials first'}${alienShy()?'':' · '+(alienReady()?`H: pay the alien ₵${fmt(alienPrice(B.kind,B.rec))}`:'the alien needs '+alienWants())}`;el.classList.add('on');}
/* ---------- the alien helper: pay coins and he builds a blueprint for you, one minute per thing ---------- */
/* on Provisional Home (the user's rule) he's a stranger still: no giving, hiring, picking up or taking along, only N to talk to him (12q5), and he has no mouth to answer with */
const alienShy=()=>!CREATIVE&&here()==='home';
function alienTalk(){if(!alienP||!fp)return;SQ.mode='stand';SQ.t=2.5;SQ.dart=null;const d=fp.p.clone().sub(alienP);d.addScaledVector(alienP,-d.dot(alienP));if(d.lengthSq()>1e-9)alienF.copy(d.normalize());
  toast('You try talking to the alien. No answer. Makes sense, he doesn’t have a mouth',true);}
const alienPrice=(kind,rec)=>Math.max(10,kind==='doors'?(DOOR_BY[rec.type]?.price||100):priceOf(kind,rec));
const alienQ=()=>{if(!state.alien)state.alien={q:[],t0:0};return state.alien.q;};
const ALIEN_FOOD=3,alienReady=()=>{alienQ();return!!state.alien.hammer&&(state.alien.food||0)>=ALIEN_FOOD;};
const alienWants=()=>{alienQ();const A=state.alien,w=[];if((A.food||0)<ALIEN_FOOD)w.push(`${ALIEN_FOOD-(A.food||0)} food`);if(!A.hammer)w.push('a hammer');return w.join(' and ');};
const jobRec=j=>bpRec(j.kind,j.key);
function jobDir(j){const r=jobRec(j);if(!r)return null;if(j.kind==='items'&&!r.lot)return new V3(...r.p);
  const w=j.kind==='doors'?state.walls[j.key]:r,F=w&&LF.get(w.lot);if(!F)return null;
  return(j.kind==='walls'||j.kind==='doors'?lp(F,...wallP(w,.5),0):lp(F,w.i+.5,w.j+.5,0)).normalize();}
function hireAlien(kind,key){const rec=bpRec(kind,key);if(!rec?.bp||alienShy())return;if(!alienReady())return toast(`The alien needs ${alienWants()} before he can build · walk up to him and click him to give it`);if(rec.bp.alien)return toast('The alien helper is already on it');
  const c=alienPrice(kind,rec);if(state.credits<c)return toast(`The alien wants ₵${fmt(c)} · you have ₵${fmt(state.credits)}`);
  const q=alienQ();if(!q.length)state.alien.t0=Date.now();bpRefund(rec.bp);rec.bp.have={};rec.bp.alien=1;rec.bp.paid=c;state.credits-=c;q.push({kind,key});
  undoStack.length=0;redoStack.length=0;bpRedraw(kind,key,rec);commit();
  toast(q.length===1?`Paid ₵${fmt(c)} · the alien starts on it now (1 min)`:`Paid ₵${fmt(c)} · job ${q.length} in his queue · about ${q.length} min`,true);}
/* finish jobs whose minute is up (this also catches up on time spent away) */
function alienTick(){const q=alienQ(),A=state.alien;let changedAny=false;
  while(q.length&&!jobRec(q[0])?.bp?.alien){q.shift();A.t0=Date.now();changedAny=true;}
  while(q.length&&Date.now()>=A.t0+60000){const j=q.shift(),r=jobRec(j);A.t0+=60000;
    if(r?.bp?.alien){sfx('built');delete r.bp;if(j.kind==='items'&&ITEM_BY[r.type]?.grow){r.t0=Date.now();if(cropTree(r.type))r.yt=1;}bpRedraw(j.kind,j.key,r);toast(`The alien finished: ${bpName(j.kind,r)}`,true);}
    while(q.length&&!jobRec(q[0])?.bp?.alien)q.shift();changedAny=true;undoStack.length=0;redoStack.length=0;}
  if(changedAny)commit();}
/* the alien helper: the player's own model (blender/alien), a little green alien with big ears, an antenna and a tail
   instead of legs, so he floats. Model frame (three.js): 1 tall, bottom at 0, facing +Z; drawn .85 tall. userData keeps
   what the rest of the game moves: body (he sways and bobs), a hammer when he has one, the glowing antenna tip, and his
   ground shadow. arm/armL are kept as stand-ins (the model's arms are part of it) */
const ALIEN_H=.85;
loadModel('alien','alien.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();
  /* the unwrap splits him into pieces with their own normals: smooth them across the seams so no lines show in his shading */smoothSeamNormals(o.geometry);
  const m=o.material;o.material=alienSkin(alienNodPatch(new THREE.MeshPhysicalMaterial({map:m.map,roughness:.42,metalness:0,sheen:.6,sheenColor:new THREE.Color(0x7cff5a),sheenRoughness:.4,clearcoat:.18,clearcoatRoughness:.3})));}});});
/* skin, not plaster: on the skin-green parts of his texture (eyes and the antenna bulb are left alone) a little mottling,
   fine pores in the light, a soft sheen and a damp clear coat (in the material), light that seems to shine through where
   he's thin and at his edges (ears, antenna, outline), and shadows that stay a deep saturated green instead of going grey */
function alienSkin(m){const prev=m.onBeforeCompile;m.onBeforeCompile=sh=>{prev&&prev(sh);
  sh.vertexShader='varying vec3 vSkP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSkP=position;');
  sh.fragmentShader='varying vec3 vSkP;\nfloat skH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat skN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(skH(i),skH(i+vec3(1,0,0)),f.x),mix(skH(i+vec3(0,1,0)),skH(i+vec3(1,1,0)),f.x),f.y),mix(mix(skH(i+vec3(0,0,1)),skH(i+vec3(1,0,1)),f.x),mix(skH(i+vec3(0,1,1)),skH(i+vec3(1,1,1)),f.x),f.y),f.z);}\nfloat skinK=0.;\n'
   +sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    {vec3 SK=vec3(.107,.624,.102);skinK=1.-smoothstep(.06,.16,distance(diffuseColor.rgb,SK));
     float mo=skN(vSkP*9.)*.6+skN(vSkP*23.)*.4;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.03+.16*(mo-.5),.97+.2*(mo-.5),.88+.08*(mo-.5)),skinK);
     /* a touch lighter and warmer on his belly and face, a touch deeper on his back */
     diffuseColor.rgb*=mix(1.,1.+.08*smoothstep(0.,.35,vSkP.z)-.06*smoothstep(0.,-.3,vSkP.z),skinK);}`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    {vec3 pp=vSkP*140.;normal=normalize(normal+skinK*.05*vec3(skN(pp)-.5,skN(pp+7.3)-.5,skN(pp+13.1)-.5));}`)
   .replace('#include <opaque_fragment>',`{vec3 Vd=normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,Vd),0.,1.),2.2);
     float thin=smoothstep(.3,.45,abs(vSkP.x))+smoothstep(.8,.95,vSkP.y);
     outgoingLight+=skinK*(vec3(.3,.85,.12)*fr*.22+vec3(.3,.8,.08)*thin*.1+diffuseColor.rgb*vec3(.06,.16,.03));}
    #include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>'alien-skin';return m;}
function alienModel(){const g=new THREE.Group(),body=new THREE.Group();g.add(body);
  /* a stand-in box the size of the model (hidden), so anything measuring him before the model has loaded gets his size */
  const ph=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({visible:false}));ph.scale.set(.95*ALIEN_H,ALIEN_H,.82*ALIEN_H);ph.position.y=ALIEN_H/2;body.add(ph);
  useModel('alien',m=>{const c=m.clone(true);c.scale.setScalar(ALIEN_H);body.add(c);});
  /* his antenna bulb glows softly */
  const tip=new THREE.Group();tip.position.set(.08*ALIEN_H,.94*ALIEN_H,.38*ALIEN_H);body.add(tip);
  const halo=new THREE.Mesh(new THREE.SphereGeometry(.07,16,12),new THREE.MeshBasicMaterial({color:0xe8ffd8,transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending}));tip.add(halo);
  const arm=new THREE.Group(),armL=new THREE.Group();body.add(arm,armL);
  /* the hammer, gripped in his little right hand (the nub at the front of his body, model (-.19,.2,.27)) when he has one, head up */
  const hm=new THREE.Group();bx(hm,.034,.3,.034,mat(0x8a5a32),0,.09,0);bx(hm,.15,.075,.075,mat(0x777b80),0,.24,0);bx(hm,.05,.05,.05,mat(0x5a3a22),0,-.06,0);hm.position.set(-.19*ALIEN_H,.2*ALIEN_H,.29*ALIEN_H);hm.rotation.set(.35,0,.3);body.add(hm);
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(.3,20),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.22,depthWrite:false}));shadow.rotation.x=-Math.PI/2;g.add(shadow);
  Object.assign(g.userData,{body,arm,armL,shadow,hm,tip,float:1});return g;}
const alien=alienModel();scene.add(alien);
/* the light his antenna bulb throws on him: one light, always in the scene, that goes to whichever of him you see (him, or the one on the debris, 12h).
   A light of his own in every copy came and went with him, and every time the number of lights changes every shader is compiled again */
const ALIEN_PL=new THREE.PointLight(0xd8ffc0,0,1.6,2);scene.add(ALIEN_PL);
function alienGlow(){let tip=null,k=.8;for(const a of[alien,typeof DEB!=='undefined'&&DEB.alien&&DEB.alien.o]){if(!a)continue;let o=a,v=true;while(o&&v){v=o.visible;if(!o.parent&&o!==scene)v=false;o=o.parent;}if(v){tip=a.userData.tip;if(a===alien)k=ALIEN_PL.userData.k??.8;break;}}
  ALIEN_PL.intensity=tip?k:0;if(tip){tip.updateWorldMatrix(true,false);ALIEN_PL.position.setFromMatrixPosition(tip.matrixWorld);}}
/* the alien's squirrel moods while he has nothing to do: freeze (alert, head flicking), a quick dart to a spot nearby,
   a bout of grooming (fast nibbling), or sitting up tall to look round. He keeps within a few metres of home */
var SQ={mode:'freeze',t:1,look:0,lookT:0,tilt:0,dart:null,hop:0,mv:0,last:null,anchor:null};
function squirrel(dt){SQ.t-=dt;
  if(SQ.mode==='dart'){if(!SQ.dart||alienStep(SQ.dart,dt,0,false,4.6)){SQ.mode='freeze';SQ.t=.5+Math.random()*1.6;SQ.dart=null;}return;}
  if(SQ.t>0)return;const r=Math.random();if(!SQ.anchor||SQ.anchor.angleTo(alienP)*R>5)SQ.anchor=alienP.clone();const home=SQ.anchor;
  if(r<.55&&!(state.alien&&state.alien.stay)){for(let i=0;i<8;i++){const e=basisAt(alienP)[0].applyAxisAngle(alienP,Math.random()*Math.PI*2),d=(.7+Math.random()*1.2)/R,q=alienP.clone().applyAxisAngle(new V3().crossVectors(alienP,e).normalize(),d).normalize();
      if(home&&q.angleTo(home)*R>3.2)continue;if(waterDist(q)<.5||!onMainLand(q)||fpCross(alienP,q,petAlienY())||fpBlocked(q,petAlienY())>.05)continue;SQ.dart=q;SQ.mode='dart';return;}SQ.mode='freeze';SQ.t=.4;}
  else if(r<.7){SQ.mode='freeze';SQ.t=.5+Math.random();}else if(r<.85){SQ.mode='groom';SQ.t=.8+Math.random()*.8;}else{SQ.mode='stand';SQ.t=.7+Math.random()*.9;}}let alienP=null,alienF=new V3(1,0,0),alienTickT=0;
/* a map of where the alien can walk: dots spread over the planet, joined to their neighbours, water dots left out.
   He lives on the biggest piece of land and walks around water, never through it. */
let LG=null;const LAND_M=.45;
function landGraph(){const sig=R+'|'+JSON.stringify(state.water||0);if(LG&&LG.sig===sig)return LG;
  const area=4*Math.PI*R*R,sp=Math.max(.45,Math.sqrt(area/7000)),N=Math.round(area/(sp*sp)),pts=new Array(N),land=new Uint8Array(N),cs=sp*1.75/R,hash=new Map();
  const hk=(x,y,z)=>Math.floor(x/cs)+','+Math.floor(y/cs)+','+Math.floor(z/cs);
  for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),th=i*2.399963229728653,p=new V3(Math.cos(th)*r,y,Math.sin(th)*r);pts[i]=p;
    land[i]=waterDist(p)>LAND_M?1:0;if(land[i]){const k=hk(p.x,p.y,p.z);(hash.get(k)||hash.set(k,[]).get(k)).push(i);}}
  const near=(p,fn)=>{const cx=Math.floor(p.x/cs),cy=Math.floor(p.y/cs),cz=Math.floor(p.z/cs);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){const L=hash.get((cx+a)+','+(cy+b)+','+(cz+c));if(L)for(const n of L)fn(n);}};
  const nb=new Array(N),lim=cs*cs;for(let i=0;i<N;i++){if(!land[i])continue;const L=[];near(pts[i],n=>{if(n!==i&&pts[n].distanceToSquared(pts[i])<lim)L.push(n);});nb[i]=L;}
  const comp=new Int32Array(N).fill(-1),size=[];for(let i=0;i<N;i++){if(!land[i]||comp[i]>=0)continue;const c=size.length;let n=0;const st=[i];comp[i]=c;
    while(st.length){const a=st.pop();n++;for(const b of nb[a])if(comp[b]<0){comp[b]=c;st.push(b);}}size.push(n);}
  const big=size.length?size.indexOf(Math.max(...size)):-1;
  return LG={sig,pts,land,nb,comp,big,near};}
/* the walkable dot on the main land closest to a direction */
function landNode(d){const G=landGraph();let best=-1,bd=1e9;G.near(d,n=>{if(G.comp[n]!==G.big)return;const q=G.pts[n].distanceToSquared(d);if(q<bd){bd=q;best=n;}});
  if(best<0)for(let n=0;n<G.pts.length;n++){if(G.comp[n]!==G.big)continue;const q=G.pts[n].distanceToSquared(d);if(q<bd){bd=q;best=n;}}return best;}
function landPath(a,b){const G=landGraph(),prev=new Int32Array(G.pts.length).fill(-1),Q=[a];prev[a]=a;
  for(let h=0;h<Q.length;h++){const x=Q[h];if(x===b)break;for(const y of G.nb[x])if(prev[y]<0){prev[y]=x;Q.push(y);}}
  if(prev[b]<0)return[];const out=[];for(let x=b;x!==a;x=prev[x])out.push(x);return out.reverse();}
function onMainLand(d){const G=landGraph();if(G.big<0)return true;let best=-1,bd=1e9;G.near(d,n=>{const q=G.pts[n].distanceToSquared(d);if(q<bd){bd=q;best=n;}});return best>=0&&G.comp[best]===G.big;}
function alienHome(){const G=landGraph(),b=alienBase();if(G.big<0)return b;
  const nodes=[];for(let n=0;n<G.pts.length;n++)if(G.comp[n]===G.big)nodes.push(n);nodes.sort((x,y)=>G.pts[x].distanceToSquared(b)-G.pts[y].distanceToSquared(b));
  for(const n of nodes.slice(0,600)){const d=G.pts[n];if(waterDist(d)>1.2&&freeOk(d,1.2)&&!fpBlocked(d))return d.clone();}return G.pts[nodes[0]].clone();}
function alienBase(){const w=Object.values(state.items).find(i=>i.type==='wreck'&&!i.lot);if(w)return new V3(...w.p).applyAxisAngle(basisAt(new V3(...w.p))[0],2.2/R).normalize();
  const L=Object.values(state.lots)[0];if(L){const F=prepLot(L);return lp(F,F.w+.6,F.h/2,0).normalize();}return new V3(0,1,0);}
let alienPath=null,alienPathFor='',alienBack=null;
/* the way he faces turns towards the way he wants to go a little every frame: up to AL_TURN radians a second (half a turn in
   about a third of a second), easing in and out, so every bit of a turn shows */
var alienFace=null,alienTurnV=0;const AL_TURN=9,AL_TURN_A=60;
function alienFaceTick(dt){if(!alienFace){alienFace=alienF.clone();return;}alienFace.addScaledVector(alienP,-alienFace.dot(alienP));if(alienFace.lengthSq()<1e-8){alienFace.copy(alienF);return;}alienFace.normalize();
  const cr=new V3().crossVectors(alienFace,alienF),a=Math.atan2(cr.dot(alienP),alienFace.dot(alienF));
  /* accelerate towards the turn rate the remaining angle allows (so he slows down into the new heading), never faster than AL_TURN */
  const want=Math.sign(a)*Math.min(AL_TURN,Math.sqrt(2*AL_TURN_A*Math.abs(a))*.9);alienTurnV+=Math.max(-AL_TURN_A*dt,Math.min(AL_TURN_A*dt,want-alienTurnV));
  let step=alienTurnV*dt;if(Math.abs(step)>Math.abs(a))step=a,alienTurnV=0;alienFace.applyAxisAngle(alienP,step).normalize();}
/* the rocket: he never goes within 1 m of its hull (keep-out circle round its middle: hull radius from the model + 1 m) */
var ALIEN_RK={t:0,c:null,r:0};
function alienRocket(){const now=performance.now();if(now-ALIEN_RK.t<500)return ALIEN_RK;ALIEN_RK.t=now;ALIEN_RK.c=null;
  const w=Object.entries(state.items).find(([,x])=>x.type==='wreck');if(!w)return ALIEN_RK;const c=new V3(...w[1].p).normalize(),o=objs.items.get(w[0]);
  /* the hull's reach from its middle line: measured once per rocket model from its vertices (its widest point); measured again every 5 s, in case the model was still loading */
  if(o&&(ALIEN_RK.o!==o||now-(ALIEN_RK.mt||0)>5000)){ALIEN_RK.o=o;ALIEN_RK.mt=now;const cen=c.clone().multiplyScalar(R),ds=[],v=new V3();o.updateMatrixWorld(true);
    o.traverse(m=>{if(!m.isMesh||!m.geometry||!m.visible)return;const P=m.geometry.attributes.position;if(!P)return;const st=Math.max(1,Math.floor(P.count/400));
      for(let i=0;i<P.count;i+=st){v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld).sub(cen);const h=v.dot(c);if(h<-.2||h>8)continue;v.addScaledVector(c,-h);ds.push(v.length());}});
    ds.sort((a,b)=>a-b);ALIEN_RK.hr=ds.length?Math.max(.6,Math.min(3,ds[ds.length-1])):1;}
  ALIEN_RK.c=c;ALIEN_RK.r=(ALIEN_RK.hr||1)+1;return ALIEN_RK;}
/* a point pushed out of the keep-out circle, if it's inside */
function alienOutOfRocket(d){const K=alienRocket();if(!K.c)return d;const a=d.angleTo(K.c)*R;if(a>=K.r)return d;const ax=new V3().crossVectors(K.c,d);if(ax.lengthSq()<1e-12)ax.set(0,1,0).cross(K.c);
  return K.c.clone().applyAxisAngle(ax.normalize(),(K.r+.05)/R).normalize();}
function alienStep(to,dt,stop=0,wet=false,spd=3.4){to=alienOutOfRocket(to);{const K=alienRocket();if(K.c&&alienP.angleTo(K.c)*R<K.r-.02)alienP.copy(alienOutOfRocket(alienP));}const ang=alienP.angleTo(to);if(ang<=stop+1e-6)return true;const ax=new V3().crossVectors(alienP,to);if(ax.lengthSq()<1e-12)return true;
  /* he only goes full speed once he faces the way he's going (he turns in alienFaceTick) */if(alienFace){const want=to.clone().sub(alienP);want.addScaledVector(alienP,-want.dot(alienP));if(want.lengthSq()>1e-12){const c=alienFace.dot(want.normalize());spd*=Math.max(.2,Math.min(1,(c+.35)/1.1));}}
  const st=Math.min(ang-stop,spd*dt/R),nx=alienP.clone().applyAxisAngle(ax.normalize(),st).normalize();if(!wet&&waterDist(nx)<.15)return true;
  /* about to cross into the rocket's circle: go round it instead, along the circle, the way that's closer to where he's heading */
  {const K=alienRocket();if(K.c&&nx.angleTo(K.c)*R<K.r){const dir=to.clone().sub(alienP);const tg=new V3().crossVectors(alienP,K.c).normalize();/* tangent on the sphere round the rocket */
      const side=tg.dot(dir)>=0?1:-1,step=spd*dt/R;let q=alienP.clone().addScaledVector(tg,side*step).normalize();q=alienOutOfRocket(q);if(!wet&&waterDist(q)<.15)return true;alienF=q.clone().sub(alienP);alienP.copy(q);return false;}}
  alienP.copy(nx);alienF=to.clone().sub(alienP);return ang-st<=stop+1e-6;}
/* the alien lives on Provisional Home; once that blows up, it's out in the debris (12h), not on any world */
function alienHere(){try{return here()==='home'&&!profile.homeBoom||here()==='nhome'&&!!profile.alienSaved;}catch(e){return false;}}
/* the first time you're on New Home after rescuing him: he moves in, with the hammer he never let go of */
function alienMoveIn(){if(!profile.alienSaved||profile.alienMoved||here()!=='nhome')return;profile.alienMoved=1;saveProfile();alienQ();state.alien.hammer=1;try{save();}catch(e){}
  setTimeout(()=>toast('👽 The alien has moved in! He still has his hammer: give him food and he\'ll build blueprints for you (H)',true),1200);}
function alienUpdate(dt,t){AT.U.uIdle.value+=dt;if(!state)return;if(PET&&PET.carry==='alien'&&alien.visible){/* in your arms (12q5): he only looks about */alien.visible=true;if(fp)alienP=fp.p.clone();SQ.mv=0;SQ.last=null;alienPose(dt,t,false);return;}const home=alienHere(),comp=compWith('alien');alien.visible=home||comp&&compShown()||compAbroad();if(home)alienMoveIn();if(!alien.visible){alienP=null;return;}if(comp&&!alienP)alienP=compSpot(1);let chk=false;alienTickT-=dt;if(home&&alienTickT<=0){alienTickT=.5;alienTick();chk=true;}
  if(!alienP||alienP.lengthSq()<.5){alienP=state.alien&&state.alien.at?new V3(...state.alien.at).normalize():alienHome();alienPath=null;SQ.anchor=null;}
  const sceneOn=home&&alsUpdate(dt);/* the alien's request (12h) takes over while it runs */
  const q=sceneOn||!home?[]:alienQ(),job=q[0],tgt=job?jobDir(job):null;let working=false;
  if(tgt){const id=job.kind+'|'+job.key;if(alienPathFor!==id||!alienPath){alienPathFor=id;const a=landNode(alienP),b=landNode(tgt);alienPath=a>=0&&b>=0?landPath(a,b):[];}
    const stop=(job.kind==='items'&&!jobRec(job).lot?radOf(jobRec(job).type)+.5:.9)/R;
    if(alienPath.length){const G=landGraph(),wp=G.pts[alienPath[0]];if(alienStep(wp,dt))alienPath.shift();
      if(alienPath.length&&alienP.angleTo(tgt)<=stop)alienPath.length=0;}
    else{working=alienStep(tgt,dt,stop,true);alienF=tgt.clone().sub(alienP);} /* last stretch to the job: water is fine when there is work there (bridges, shores) */
    const o=objs[job.kind==='doors'?'walls':job.kind].get(job.key);let m=null;o?.traverse(x=>{if(!m&&x.userData.bpM)m=x.userData.bpM;});if(m)m.opacity=.18+.6*Math.min(1,(Date.now()-state.alien.t0)/60000);}
  else if(!sceneOn&&comp){/* your companion (12q5b): he keeps up with you */alienPath=null;alienPathFor='';alienBack=null;compAlien(dt);}
  else if(!sceneOn){alienPath=null;alienPathFor='';
    /* nothing to do: never hang around in water or on a small island, walk back to the main land */
    const AS=state.alien;/* told to stay: back to his spot after a job, then he doesn't leave it */if(AS&&AS.stay&&AS.at){const to=new V3(...AS.at);if(alienP.angleTo(to)*R>.25){alienStep(to,dt,0,true);SQ.mode='freeze';}else{if(SQ.mode==='dart')SQ.mode='freeze';squirrel(dt);}}
    else{if(chk&&!alienBack&&(waterDist(alienP)<.3||!onMainLand(alienP))&&!(AS&&AS.at&&alienP.angleTo(new V3(...AS.at))*R<4)){const n=landNode(alienP);if(n>=0)alienBack=landGraph().pts[n].clone();}
    if(alienBack&&alienStep(alienBack,dt,0,true))alienBack=null;
    else if(!alienBack)squirrel(dt);}}
  alienF.addScaledVector(alienP,-alienF.dot(alienP));if(alienF.lengthSq()<1e-8)alienF=basisAt(alienP)[0];alienF.normalize();alienFaceTick(dt);
  /* squirrel style: he scurries in little hops (one every 45 cm), squashes as he lands, and when he stops he holds still
     with a quick nervous bob and flicks his head about */
  {const mv=SQ.last?SQ.last.angleTo(alienP)*R:0;SQ.last=(SQ.last||new V3()).copy(alienP);SQ.hop+=mv/.45*Math.PI;SQ.mv+=((mv>1e-4?1:0)-SQ.mv)*Math.min(1,dt*(mv>1e-4?14:6));}
  /* he floats: a slow bob, a little higher while he darts or sits up tall, never touching down */SQ.up=(SQ.up||0)+(((SQ.mode==='stand'?.1:0)+SQ.mv*.07)-(SQ.up||0))*Math.min(1,dt*8);
  const gy=petAlienY(),h=gy+.56+.06*Math.sin(t*2.1)+.015*Math.sin(t*5.3)+SQ.up;alien.position.copy(alienP).multiplyScalar(R+h);
  alien.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(alienP,alienFace),alienP,alienFace));
  const U=alien.userData;U.shadow.position.y=gy-h+.02;U.hm.visible=home&&!!state.alien?.hammer;{/* head flicks: snap to a new way to look every so often */SQ.lookT-=dt;if(SQ.lookT<=0&&SQ.mv<.3){SQ.lookT=.22+Math.random()*.6;SQ.look=(Math.random()-.5)*1.7;SQ.tilt=(Math.random()-.5)*.35;}if(SQ.mv>.3){SQ.look=0;SQ.tilt=0;}
  const k=Math.min(1,dt*24);U.body.rotation.y+=(SQ.look*.3-U.body.rotation.y)*k;U.body.rotation.z+=(SQ.tilt*.3-U.body.rotation.z)*k;
  U.body.scale.set(1,1,1);}
  if(home&&!alienShy()&&!alienReady())U.body.rotation.x=.18;else U.body.rotation.x=SQ.mv*.26+(1-SQ.mv)*(SQ.mode==='groom'?.32+.07*Math.sin(t*24):SQ.mode==='stand'?-.16:.04*Math.sin(t*7.5));if(working)U.body.rotation.x+= .15*Math.sin(t*7);alienPose(dt,t,working);if(U.tip){const k=1+.12*Math.sin(t*3.2);U.tip.scale.setScalar(k);ALIEN_PL.userData.k=.6+.35*Math.sin(t*3.2);}}
/* speech bubble over his head when you walk up to him and he still needs food or a hammer */
function alienBubble(){const el=$('aBub');if(!fp||!alienHere()||alienShy()||alienReady()){el.classList.remove('on');return;}
  const head=alien.position.clone().addScaledVector(alien.position.clone().normalize(),1.3),dist=camera.position.distanceTo(alien.position);
  const v=head.clone().project(camera);if(dist>6||v.z>1||Math.abs(v.x)>1.1||Math.abs(v.y)>1.1){el.classList.remove('on');return;}
  const now=performance.now();if(now-(alienBubble.t||0)>200){alienBubble.t=now;const dir=alien.position.clone().addScaledVector(alien.position.clone().normalize(),.6).sub(camera.position),L=dir.length();
    const rc=new THREE.Raycaster(camera.position.clone(),dir.normalize(),.1,L-.4);alienBubble.hid=rc.intersectObjects([groups.walls,groups.items,groups.lots,planet],true).some(h=>h.object.material?.transparent!==true);}
  if(alienBubble.hid){el.classList.remove('on');return;}
  const A=state.alien,f=ALIEN_FOOD-(A.food||0),html=(f>0?`🍗<small>×${f}</small>`:'')+(A.hammer?'':'🔨');
  if(el.innerHTML!==html)el.innerHTML=html;el.style.left=((v.x+1)/2*innerWidth)+'px';el.style.top=((1-v.y)/2*innerHeight)+'px';el.classList.add('on');}
function alienAt(maxD){const h=ray.intersectObject(alien,true)[0];return h&&h.distance<maxD;}
function alienSay(){if(!alienHere())return aliSay('Glad');const q=alienQ(),A=state.alien,r=profile.res;
  if(!alienReady()){const gave=[];const f=Math.min(ALIEN_FOOD-(A.food||0),r.food||0);if(f>0){r.food-=f;A.food=(A.food||0)+f;gave.push(`${f} food`);}
    if(!A.hammer&&(r.hammer||0)>0){r.hammer--;A.hammer=1;gave.push('your hammer');}
    if(gave.length){saveProfile();renderInv();commit();}
    if(alienReady()){aliSay('Glad');return toast(`You gave him ${gave.join(' and ')} · Zib zib! He is ready to build for coins`,true);}aliSay(gave.length?'Ask':'Sad');
    return toast(gave.length?`You gave him ${gave.join(' and ')} · he still needs ${alienWants()}`:`The alien looks hungry and has no tools · he needs ${alienWants()} (craft a hammer in your inventory)`,!!gave.length);}
  aliSay(q.length?'Busy':'Glad');if(!q.length)return toast('Zib zib! Nice planet you have here',true);
  const left=Math.max(0,Math.ceil((state.alien.t0+60000-Date.now())/1000));toast(`Zib! Building ${bpName(q[0].kind,jobRec(q[0]))} · ${left}s left`+(q.length>1?` · ${q.length-1} more in my queue`:''),true);}
/* ---------- map pins: mark places in the editor, find them while walking ---------- */
const pinG=new THREE.Group();scene.add(pinG);
/* every world has a pin on the rocket: it follows the rocket, can't be removed, only hidden (pins menu) */
/* asked several times a frame: the rocket is only looked for again when things came or went (ITMV, 04) */
var PINW={k:null,s:null,v:-1,t:0};
function pinWreck(){const I=state.items||{},r=PINW.s===I&&PINW.k!=null&&I[PINW.k];if(r&&r.type==='wreck')return r;if(PINW.s===I&&PINW.v===ITMV&&performance.now()<PINW.t)return;PINW.s=I;PINW.v=ITMV;PINW.t=performance.now()+1000;PINW.k=Object.keys(I).find(k=>I[k].type==='wreck');return I[PINW.k];}
function allPins(){const L=state.pins||(state.pins=[]),wr=pinWreck();let q=L.find(x=>x.id==='rocket');
  if(wr){if(!q){q={id:'rocket',name:'Rocket',icon:'🚀',color:'#ff9a3c',fixed:1,p:wr.p.slice()};L.unshift(q);}else if(q.p[0]!==wr.p[0]||q.p[1]!==wr.p[1]||q.p[2]!==wr.p[2])q.p=wr.p.slice();}
  if(state.visit==='store')pinLots(L);return L;}
/* the market planet: each lot you own has a pin of its own, like the rocket's: only hidden, never removed (looked for once a second) */
var PINL={s:null,t:0};
function pinLots(L){const now=performance.now();if(PINL.s===state&&now<PINL.t)return;PINL.s=state;PINL.t=now+1000;let ch=0;const own=new Set();
  for(const k in state.lots){const o=state.lots[k];if(o.owner!=='you'||o.com||!o.c)continue;const id='lot:'+k;own.add(id);const q=L.find(x=>x.id===id);
    if(!q){L.push({id,name:o.ncb?'My plot':'My lot',icon:'🏠',color:'#5ee06a',fixed:1,p:[...o.c]});ch=1;}else if(q.p[0]!==o.c[0]||q.p[1]!==o.c[1]||q.p[2]!==o.c[2]){q.p=[...o.c];ch=1;}}
  for(let i=L.length;i--;)if(String(L[i].id).startsWith('lot:')&&!own.has(L[i].id)){L.splice(i,1);ch=1;}
  if(ch)rebuildPins();}
const pinList=()=>MZRD&&MZRD.on?[]:/* down in the Depths (13h4) a pin only points into walls */allPins().filter(q=>!q.hidden);
const PIN_ICONS=[['','Pin'],['🍗','Food'],['🏠','House'],['🚀','Rocket'],['💧','Water'],['🧑‍🤝‍🧑','Friend'],['🔨','Tool'],['😊','Happy'],['😈','Devil']];
const PIN_COLS=['#ff4b5c','#ff9a3c','#ffd84a','#5ee06a','#19f0ff','#4f8bff','#a66bff','#ff6bd6','#ffffff'];
const pinCol=q=>q.color||'#ff4b5c';
$('pFriends').onclick=()=>{$('pins').hidden=true;$('bFriends').click();};$('pEdit').onclick=()=>{$('pins').hidden=true;$('bEdit').click();};
function togglePins(){const P=$('pins');if(!P.hidden){pinTab('map');P.hidden=true;canvas.focus();return;}if(!state)return;P.hidden=false;pinTab('map');$('pinHere').hidden=!fp;renderPins();if(fp)try{document.exitPointerLock();}catch(e){}}
/* the Tab menu's pages: the map pins, your character (its customisation moved here from the Esc menu) and achievements */
function pinTab(p){document.querySelectorAll('#pinTabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.p===p));$('pinMain').hidden=p!=='map';$('pins').classList.toggle('wide',p==='char');
  const X=$('pinExtra'),C=$('charSet'),A=$('achList');
  if(p==='char'){X.appendChild(C);C.hidden=false;A.hidden=true;renderLook();$('charPrevSlot').appendChild($('charCv'));custRefresh();showChar();}
  else{C.hidden=true;if($('charPrevSlot').contains($('charCv')))$('charHome').appendChild($('charCv'));}
  if(p==='ach'){X.appendChild(A);A.hidden=false;renderAch();}else A.hidden=true;}
$('pinTabs').onclick=e=>{const b=e.target.closest('[data-p]');if(b)pinTab(b.dataset.p);};
let pinOpen='';
function renderPins(){if($('pins').hidden)return;const L=allPins();
  $('pinsList').innerHTML=L.length?L.map(q=>{const d=fp?distTxt(R*fp.p.angleTo(new V3(...q.p))):'';
    return`<div class="pinRow${pinOpen===q.id?' open':''}" data-id="${q.id}"><button class="pinIco" data-a="edit" title="Change icon and colour" aria-label="Change icon and colour" style="background:${pinCol(q)}">${q.icon||'📍'}</button>
      <input data-a="name" maxlength="24" value="${esc(q.name)}" aria-label="Pin name"><span class="pinDist">${d}</span>${q.fixed?`<button data-a="vis" aria-pressed="${!q.hidden}" aria-label="${q.hidden?'Show':'Hide'} ${esc(q.name)}">${q.hidden?'Show':'Hide'}</button>`:`<button data-a="rm" class="warnb" aria-label="Remove ${esc(q.name)}">Remove</button>`}
      <div class="pinEdit"><div class="row"><span>Icon</span>${PIN_ICONS.map(([ic,n])=>`<button class="ic${(q.icon||'')===ic?' on':''}" data-a="icon" data-v="${ic}" title="${n}" aria-label="${n}">${ic||'📍'}</button>`).join('')}</div>
      <div class="row"><span>Colour</span>${PIN_COLS.map(c=>`<button class="cl${pinCol(q)===c?' on':''}" data-a="col" data-v="${c}" style="background:${c}" aria-label="Colour ${c}"></button>`).join('')}</div></div></div>`;}).join('')
    :'<div id="pinsEmpty">No pins yet. Use the Pin tool in the editor, or Mark on map in any thing\'s menu'+(fp?', or pin where you stand':'')+'.</div>';}
$('pinsX').onclick=()=>{pinTab('map');$('pins').hidden=true;canvas.focus();};
$('pinHere').onclick=()=>{if(fp){addPin(fp.p.clone());renderPins();}};
$('pinsList').addEventListener('click',e=>{const b=e.target.closest('[data-a]'),row=e.target.closest('.pinRow');if(!b||!row)return;const q=allPins().find(x=>x.id===row.dataset.id);if(!q)return;const a=b.dataset.a;
  if(a==='vis'){q.hidden=!q.hidden;rebuildPins();commit();renderPins();$('pinHud').innerHTML='';$('mmPins').innerHTML='';return;}
  if(a==='edit'){pinOpen=pinOpen===q.id?'':q.id;renderPins();return;}
  if(a==='rm'){removePin(q.id);renderPins();return;}
  if(a==='icon')q.icon=b.dataset.v;if(a==='col')q.color=b.dataset.v;
  if(a==='icon'||a==='col'){rebuildPins();commit();renderPins();$('pinHud').innerHTML='';$('mmPins').innerHTML='';}});
$('pinsList').addEventListener('input',e=>{if(e.target.dataset.a!=='name')return;const row=e.target.closest('.pinRow'),q=allPins().find(x=>x.id===row.dataset.id);if(q){q.name=e.target.value.trim()||'Pin';commit();$('pinHud').innerHTML='';}});
function makePin(pn){const g=new THREE.Group(),red=std(new THREE.Color(pinCol(pn)).getHex(),.4,0),wh=std(0xffffff,.5,0);
  if(pn.icon){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='46px "Orbit Icons",serif';x.textAlign='center';x.textBaseline='middle';x.fillText(pn.icon,32,36);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false}));sp.scale.setScalar(.6);sp.position.y=1.75;g.add(sp);}
  const head=new THREE.Mesh(new THREE.SphereGeometry(.22,16,12),red);head.position.y=1.15;g.add(head);
  const dot=new THREE.Mesh(new THREE.SphereGeometry(.08,10,8),wh);dot.position.set(0,1.18,.16);g.add(dot);
  const tip=new THREE.Mesh(new THREE.ConeGeometry(.16,.9,12),red);tip.rotation.x=Math.PI;tip.position.y=.6;g.add(tip);
  const d=new V3(...pn.p).normalize();g.position.copy(d).multiplyScalar(R+Math.max(groundH(d),-.35));g.quaternion.setFromUnitVectors(new V3(0,1,0),d);
  g.userData={kind:'pins',key:pn.id};return g;}
function rebuildPins(){while(pinG.children.length)pinG.remove(pinG.children[0]);if(!state)return;for(const pn of pinList())pinG.add(makePin(pn));}
function pickPin(){const h=ray.intersectObject(pinG,true)[0];if(!h||h.distance>groundT()+.5)return null;let a=h.object;while(a&&!a.userData.kind)a=a.parent;return a;}
function objDir(sel){if(sel.kind==='lots'){const F=LF.get(sel.key);return F&&lp(F,F.w/2,F.h/2,0).normalize();}
  const r=state.items[sel.key];if(!r)return null;if(!r.lot)return new V3(...r.p).normalize();const F=LF.get(r.lot);return F&&lp(F,r.i+.5,r.j+.5,0).normalize();}
function addPin(dir,name){const L=allPins();if(L.some(q=>new V3(...q.p).angleTo(dir)*R<.6)){toast('There is already a pin here');return;}
  begin();changed();let n=1;while(L.some(q=>q.name==='Pin '+n))n++;L.push({id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,4),p:dir.toArray(),name:name||'Pin '+n});rebuildPins();commit();
  toast(`📍 ${name||'Pin '+n} marked · it shows on your map and while walking`,true);}
function removePin(id){if(allPins().find(q=>q.id===id)?.fixed)return toast(`The pin of your ${id==='rocket'?'rocket':'lot'} can't be removed · you can hide it in the pins menu (Tab)`);begin();changed();state.pins=allPins().filter(q=>q.id!==id);rebuildPins();commit();}
const distTxt=m=>m<1000?`${Math.round(m)} m`:`${(m/1000).toFixed(m<10000?1:0)} km`;
/* while walking: a floating tag for every pin with its distance, kept on screen at the edges */
/* how high the ground is at a pin: looked up twice a second */
var PINH=new Map();
function pinH(q,d){const t=performance.now(),k=q.id;let h=PINH.get(k);if(!h||h.st!==state||t>h.t||h.x!==q.p[0]||h.z!==q.p[2]){if(PINH.size>200)PINH.clear();PINH.set(k,h={st:state,x:q.p[0],z:q.p[2],t:t+500,h:Math.max(groundH(d),-.35)});}return h.h;}
/* where signs over the world may stand (the pins here, the marks of 12zw): clear of the hotbar and the bars above it, and of the map and the goals on the right. hudKeep(x, y of a sign's middle, half its width, half its height) → [x, y] */
var HUDK={t:-1e9,b:0,q:null,w:0,h:0};
function hudKeep(x,y,a,b){const K=HUDK,t=performance.now(),W=innerWidth,H=innerHeight;if(t-K.t>400||t<K.t||K.w!==W||K.h!==H){K.t=t;K.w=W;K.h=H;let low=H-160;for(const id of['hotbar','oxB']){const e=$(id),r=e&&e.getBoundingClientRect();if(r&&r.height&&r.top>H*.5&&(id!=='oxB'||e.classList.contains('on')))low=Math.min(low,r.top-8);}K.b=Math.max(H*.45,low);
    const L=['minimap','quests'].map(i=>$(i)).filter(e=>e&&!e.classList.contains('big')).map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.left>W*.5);const hp=$('hpB'),r=hp&&hp.getBoundingClientRect(),en=$('enB')?.getBoundingClientRect();K.l=r&&r.width&&r.height&&r.top<H*.3?[Math.max(r.right,en?.right||0)+6,Math.max(r.bottom,en?.bottom||0)+6]:null;K.q=L.length?[Math.min(...L.map(r=>r.left))-6,Math.max(...L.map(r=>r.bottom))+6]:null;}
  y=Math.max(b+6,Math.min(K.b-b,y));x=Math.max(a+6,Math.min(W-a-6,x));if(K.q&&x>K.q[0]-a&&y<K.q[1]+b){/* the shorter way out: down, or to the left */if(K.q[1]+b<=K.b-b&&K.q[1]+b-y<x-K.q[0]+a)y=K.q[1]+b;else x=K.q[0]-a;}if(K.l&&x<K.l[0]+a&&y<K.l[1]+b)y=K.l[1]+b;return[x,y];}
/* a sign at the edge that would lie on one that's there already (L: [x, y, half width, half height]) goes above or below it, and where the goals or the bars are in the way, beside it */
function hudApart(x,y,a,b,L){const up=y>innerHeight*.6?-1:1;for(let g=0;g<8;g++){const c=L.find(c=>Math.abs(c[0]-x)<c[2]+a-2&&Math.abs(c[1]-y)<c[3]+b-2);if(!c)break;const y2=c[1]+up*(c[3]+b),K=hudKeep(x,y2,a,b);if(Math.abs(K[0]-x)<3&&Math.abs(K[1]-y2)<3)y=y2;else x=c[0]+(x>innerWidth/2?-1:1)*(c[2]+a);}return[x,y];}
function updatePinHud(){const box=$('pinHud');if(!fp||!state){if(box.childElementCount)box.innerHTML='';return;}
  const L=pinList(),HP=[];if(box.childElementCount!==L.length)box.innerHTML=L.map(q=>`<div class="pinTag" data-id="${q.id}"></div>`).join('');
  const W=innerWidth,H=innerHeight;L.forEach((q,i)=>{const el=box.children[i],d=new V3(...q.p).normalize(),pos=d.clone().multiplyScalar(R+pinH(q,d)+1.4);
    const behind=pos.clone().applyMatrix4(camera.matrixWorldInverse).z>0,v=pos.project(camera);let x=v.x,y=v.y;if(behind){x=-x;y=-y;}
    const m=Math.max(Math.abs(x)/.9,Math.abs(y)/.82);if(behind||m>1){const k=1/Math.max(m,1e-6);x*=k;y*=k;}
    const dist=R*fp.p.angleTo(d),html=`${esc(q.name)}<br><b>${distTxt(dist)}</b>${q.icon?`<i class="e">${q.icon}</i>`:`<i style="background:${pinCol(q)}"></i>`}`;if(el.innerHTML!==html)el.innerHTML=html;
    if(el._n!==html.length||!el._w[0]/* measured while hidden */){el._n=html.length;el._w=[el.offsetWidth/2,el.offsetHeight/2];}const off=behind||m>1,k2=hudKeep((x+1)/2*W,(1-y)/2*H-el._w[1],el._w[0],el._w[1]);if(off){[k2[0],k2[1]]=hudApart(k2[0],k2[1],el._w[0],el._w[1],HP);}if(!off||q.id!=='rocket'||dist>=8)HP.push([k2[0],k2[1],el._w[0],el._w[1]]);/* your own rocket right behind you needs no sign */el.style.display=off&&q.id==='rocket'&&dist<8?'none':'';el._c=k2;/* 12zw: marks at the edge keep clear of it */el.style.left=k2[0]+'px';el.style.top=k2[1]+el._w[1]+'px';el.style.opacity=dist<1.2?.35:1;});}
/* the map: the planet seen from straight above you, your heading pointing up, like holding a map in Minecraft */
const mapCam=new THREE.OrthographicCamera(-10,10,10,-10,.1,500);let mapBig=false;
var MAPRT={rt:null,n:0};
/* which way is up on the map: the way you face; in the raised view on a lot (12x2) the map stays still and your arrow turns instead (the user's wish) */
function mapUp(){const me=$('mmArrow'),U=fp.p;let up=fp.f,a=0;if(LOTCAM.on){const m=LOTCAM.map||(LOTCAM.map=lotCamFwd(fp.up||fp.p).clone());m.addScaledVector(U,-m.dot(U)).normalize();up=m;a=Math.atan2(new V3().crossVectors(fp.f,m).dot(U),fp.f.dot(m));}else LOTCAM.map=null;
  if(me&&mapUp.a!==a){mapUp.a=a;me.style.rotate=a?a+'rad':'';}return up;}
/* the planet's name above a map: this one and the inventory's (12) */
function mapNameSet(t){let n='';try{n=worldName(here());}catch(e){n=state.name||'';}if(t.textContent!==n){t.textContent=t.title=n;t.style.fontSize=n.length>19?'13px':'';}}
/* how far the corner map sees to each side: 18 m on foot, 48 m while he drives (the user's wish), gliding from one to the other */
function mapDrive(){const now=performance.now(),dt=Math.min(.1,(now-(mapDrive.t||now))/1000),to=typeof CAR!=='undefined'&&CAR.on?48:18;mapDrive.t=now;let z=mapDrive.z||to;z+=(to-z)*Math.min(1,dt*3);if(Math.abs(to-z)<.05)z=to;return mapDrive.z=z;}
/* where the minimap stands on the page: asked four times a second, or when the page's size or state changes. Asking in every frame makes the browser lay the whole page out twice */
const MPR={r:null,n:0,c:'',w:0,h:0};
function mapRect(el){const c=document.body.className,M=MPR;if(!M.r||--M.n<0||M.c!==c||M.w!==innerWidth||M.h!==innerHeight){M.r=el.getBoundingClientRect();M.n=15;M.c=c;M.w=innerWidth;M.h=innerHeight;}return M.r;}
function renderMap(){if(!fp||CIN.on||LND.on)return;const el=$('minimap'),r=mapRect(el),bw=4,w=r.width-2*bw,h=r.height-2*bw;if(w<10)return;
  mapNameSet($('mapName'));
  const sz=mapBig?invMapSize.own&&invMapSize.own()||Math.min(R*1.08,80):Math.min(R*1.08,mapDrive());mapCam.left=-sz;mapCam.right=sz;mapCam.top=sz;mapCam.bottom=-sz;mapCam.far=R*3+60;mapCam.updateProjectionMatrix();
  mapCam.position.copy(fp.p).multiplyScalar(R+(ATL.on&&ATL.under?Math.min(-2,(fp.y||0)+26):40));mapCam.up.copy(mapUp());mapCam.lookAt(0,0,0);mapCam.updateMatrixWorld();
  /* the map is drawn into its own small picture every 4th frame (it was a second full render of the world every frame) and pasted
     onto the screen in between; it looks 40 m down and a little past the ground, not through the planet to the far side */
  mapCam.far=80;mapCam.updateProjectionMatrix();const pr=renderer.getPixelRatio(),W=Math.round(w*pr),H=Math.round(h*pr);
  if(!MAPRT.rt||MAPRT.rt.width!==W||MAPRT.rt.height!==H){if(MAPRT.rt)MAPRT.rt.dispose();MAPRT.rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType});MAPRT.n=0;
    if(!MAPRT.q){MAPRT.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({depthTest:false,depthWrite:false}));MAPRT.s=new THREE.Scene();MAPRT.s.add(MAPRT.q);MAPRT.c=new THREE.OrthographicCamera(-1,1,1,-1,0,1);}MAPRT.q.material.map=MAPRT.rt.texture;MAPRT.q.material.needsUpdate=true;}
  if((MAPRT.n++)%4===0){const cv=clouds.visible,av=atmo.visible,pv=pinG.visible;clouds.visible=atmo.visible=pinG.visible=false;const prev=renderer.getRenderTarget();
    const back=mapHzShow(sz);mzFogShow(true);renderer.setRenderTarget(MAPRT.rt);/* everything stands where the picture you just saw had it: not worked out again */const au=scene.matrixWorldAutoUpdate;scene.matrixWorldAutoUpdate=false;try{renderer.render(scene,mapCam);}finally{scene.matrixWorldAutoUpdate=au;}mzFogShow(false);renderer.setRenderTarget(prev);for(const o of back)o.visible=false;clouds.visible=cv;atmo.visible=av;pinG.visible=pv;}
  const x=r.left+bw,y=innerHeight-(r.top+bw)-h,ac=renderer.autoClear;renderer.autoClear=false;renderer.setScissorTest(true);renderer.setScissor(x,y,w,h);renderer.setViewport(x,y,w,h);renderer.render(MAPRT.s,MAPRT.c);
  renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.autoClear=ac;
  const box=$('mmPins'),L=pinList();if(box.childElementCount!==L.length)box.innerHTML=L.map(q=>`<div class="mmPin${q.icon?' e':''}" style="background:${pinCol(q)}">${q.icon||''}</div>`).join('');
  L.forEach((q,i)=>{const d=new V3(...q.p).normalize(),v=d.clone().multiplyScalar(R).project(mapCam);let px=v.x,py=v.y;const far=d.dot(fp.p)<0,m=Math.max(Math.abs(px),Math.abs(py))/.9;
    if(far||m>1){const t=Math.hypot(px,py)||1;const dir2=far?[px/t||0,py/t||1]:[px,py];const k=.9/Math.max(Math.abs(dir2[0]),Math.abs(dir2[1]));px=dir2[0]*k;py=dir2[1]*k;}
    const e=box.children[i];e.classList.toggle('edge',far||m>1);e.style.left=((px+1)/2*w)+'px';e.style.top=((1-py)/2*h)+'px';});}
/* the map shows what's built as it is: things the main view leaves out because they're past your horizon or far off (hzItems)
   are drawn in the map's small picture only, just for that render, if they're inside the map's square */
function mapHzShow(sz){const out=[];if(typeof HZ_ITEMS_ON==='undefined'||!HZ_ITEMS_ON)return out;const lim=Math.cos(Math.min(Math.PI,sz*1.5/R));
  for(const m of[objs.items,objs.walls,objs.floors,objs.lots])for(const o of m.values()){const U=o.userData;if(!U.hzOff||o.visible||!U.hzD)continue;if(U.hzD.dot(fp.p)<lim)continue;o.visible=true;out.push(o);}
  return out;}
/* ---------- winged alien fish: they swim in lakes and rivers, sometimes leap and glide on little dragon wings ---------- */
const fishG=new THREE.Group();scene.add(fishG);let fishes=[],fishSig='';
/* how it looks and moves its body: 13zx-fish */
function fishModel(){const g=fishMake(Math.floor(Math.random()*4));g.scale.setScalar(.92+Math.random()*.28);return g;}
const FISH_SPACE=.75,FISH_GAP=.25+.32,fishDepthOk=d=>waterDist(d)<-FISH_GAP&&groundH(d)<-.35-.7;/* never in a pond too shallow for them */
function fishSpot(c,rad,avoid){let best=null,bs=-1;for(let t=0;t<40;t++){const[e1,e2]=basisAt(c),a=Math.random()*6.283,r=Math.sqrt(Math.random())*rad/R;
    const q=c.clone().applyAxisAngle(e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2,Math.sin(a)),r).normalize();if(!fishDepthOk(q))continue;
    const sep=Math.min(9,...avoid.map(o=>o.distanceTo(q)*R));if(sep>2.5)return q;if(sep>bs){bs=sep;best=q;}}return best;}
function spawnFish(){fishG.clear();fishes=[];if(!state?.water)return;const W=state.water,spots=[];
  /* fewer fish, spread out: about one per 2 m of lake radius, and never closer than ~2.5 m to another when placed */
  for(const L of W.lakes){const c=new V3(L[0],L[1],L[2]).normalize(),n=Math.max(1,Math.min(4,Math.round(L[3]*.45)));for(let k=0;k<n;k++)spots.push([c,L[3]*.8]);}
  for(const rv of W.rivers)for(let i=4;i<rv.length-3;i+=14)if(rv[i][3]>1.2)spots.push([new V3(rv[i][0],rv[i][1],rv[i][2]).normalize(),rv[i][3]*.4]);
  const placed=[];
  for(const[c,rad]of spots.slice(0,18)){const d=fishSpot(c,rad,placed);if(!d)continue;placed.push(d);const[e1]=basisAt(d),m=fishModel();fishG.add(m);m.userData.i=fishes.length;
    fishes.push({home:[c,rad],p:d,f:e1.clone(),y:Math.max(-.9,groundH(d)+.25),v:.5,vT:.55,turn:0,turnT:0,tT:0,st:'swim',stT:0,ph:Math.random()*9,amp:.04,flap:0,fold:1,pitch:0,roll:0,yT:-.9,yv:0,gone:0,m});}}
const BIG_LAKE=4;
function lakeOf(d){const W=state.water;if(!W)return -1;let best=-1;W.lakes.forEach((L,i)=>{if(L[3]>=BIG_LAKE&&new V3(L[0],L[1],L[2]).normalize().angleTo(d)*R<L[3]*.95)best=i;});return best;}
function migrationTarget(F){const here=lakeOf(F.p);if(here<0)return null;const W=state.water,opts=W.lakes.map((L,i)=>[L,i]).filter(([L,i])=>i!==here&&L[3]>=BIG_LAKE);if(!opts.length)return null;
  const[L]=opts[Math.floor(Math.random()*opts.length)],c=new V3(L[0],L[1],L[2]).normalize();
  for(let k=0;k<30;k++){const[e1,e2]=basisAt(c),a=Math.random()*6.283,q=c.clone().applyAxisAngle(e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2,Math.sin(a)),Math.random()*L[3]*.4/R).normalize();if(fishDepthOk(q))return q;}return null;}
const ss01=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k);};
var FSW={w:null,r:0,n:0};
function fishUpdate(dt,t){if(!state)return;/* has the water changed? The whole of it is looked through twice a second, or at once in another world */if(FSW.w!==state.water||FSW.r!==R||fishSig===''||--FSW.n<0){FSW.w=state.water;FSW.r=R;FSW.n=30;const sig=R+'|'+JSON.stringify(state.water||0);if(sig!==fishSig){fishSig=sig;spawnFish();}}
  const now=Date.now(),surf=-.35;dt=Math.min(dt,.05);if(fishes.length&&!WFSH.ok)fishJob();
  for(const F of fishes){const m=F.m;if(F.gone){if(now<F.gone){m.visible=false;continue;}F.gone=0;m.visible=true;const d=fishSpot(F.home[0],F.home[1],fishes.filter(o=>o!==F&&!o.gone).map(o=>o.p));if(d)F.p.copy(d);F.st='swim';F.y=F.yT=-.9;F.v=.4;}{/* over 90 m off nobody sees them: they rest where they are */const c=camera.position,k=R-1,x=F.p.x*k-c.x,y=F.p.y*k-c.y,z=F.p.z*k-c.z;m.visible=x*x+y*y+z*z<8100*Math.max(1,(72/camera.fov)**2)/* binoculars see further */;if(!m.visible&&F.ran)continue;F.ran=1;}
    F.f.addScaledVector(F.p,-F.f.dot(F.p));if(F.f.lengthSq()<1e-6){const[e1]=basisAt(F.p);F.f.copy(e1);}F.f.normalize();
    const bed=groundH(F.p),depth=surf-bed;F.stT+=dt;F.tT-=dt;
    /* wandering: a new gentle course every few seconds; sometimes drift, sometimes dart */
    if(F.tT<=0&&F.st==='swim'){F.tT=3+Math.random()*5;F.turnT=Math.random()<.35?0:(Math.random()-.5)*.9;F.vT=.35+Math.random()*.3;F.dart=0;
      F.yT=Math.max(bed+.25,Math.min(surf-.25,bed+.25+(depth-.5)*Math.random()));if(Math.random()<.18&&depth>.8&&!fishes.some(O=>O!==F&&O.p.distanceTo(F.p)*R<FISH_SPACE*1.5)){F.st='pre';F.stT=0;F.mig=Math.random()<.07?migrationTarget(F):null;if(F.mig){F.f.copy(F.mig.clone().addScaledVector(F.p,-F.mig.dot(F.p)).normalize());F.turnT=0;}}}
    if(F.dart>0){F.dart-=dt;if(F.dart<=0)F.vT=.5;}
    /* steer away from the shore before reaching it */
    const ahead=(ang,dist)=>{const f=F.f.clone().applyAxisAngle(F.p,ang);return F.p.clone().applyAxisAngle(new V3().crossVectors(F.p,f).normalize(),dist/R).normalize();};
    if(F.st==='swim'||F.st==='dive'){const near=!fishDepthOk(ahead(0,1.1))||!fishDepthOk(ahead(.35,1))||!fishDepthOk(ahead(-.35,1)),far=near||!fishDepthOk(ahead(0,2.4));
      if(far){if(!F.avoid){const l=waterDist(ahead(.8,1.6))+waterDist(ahead(.4,2)),r=waterDist(ahead(-.8,1.6))+waterDist(ahead(-.4,2));F.avoid=l<r?1:-1;}
        F.turnT=F.avoid*(near?1.15:.6);F.vT=Math.min(F.vT,.4);F.tT=Math.max(F.tT,1.5);}else F.avoid=0;}
    /* spreading out: every fish keeps heading for the most open water it can see, where the shore and the other fish
       are both as far away as possible (weighed equally), so they share each lake out instead of bunching up */
    if(F.st==='swim'&&!F.avoid){F.seekT=(F.seekT||0)-dt;
      if(F.seekT<=0){F.seekT=.35+Math.random()*.2;
        const open=q=>{let fd=1e9;for(const O of fishes){if(O===F||O.gone||O.st==='fly')continue;fd=Math.min(fd,O.p.distanceTo(q)*R);}return Math.min(-waterDist(q),fd*.5);};
        const here=open(F.p);let bestA=0,bestS=-1e9;
        for(const ang of[0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.3,-2.3,Math.PI]){const q=ahead(ang,1.4);if(!fishDepthOk(q))continue;const sc=open(q)-Math.abs(ang)*.05;if(sc>bestS){bestS=sc;bestA=ang;}}
        /* only steer when it helps: a fish already in its open spot just drifts along slowly */
        if(bestS>here+.03){F.turnT=Math.max(-1.1,Math.min(1.1,bestA*1.1));F.vT=Math.max(F.vT,.45);}
        else{F.turnT*=.5;F.vT=Math.min(F.vT,.35);}
        F.crowd=here;}
      for(const O of fishes){if(O===F||O.gone||O.st==='fly')continue;if(O.p.distanceTo(F.p)*R<FISH_SPACE*1.4)F.yT+=(F.y>=O.y?1:-1)*dt*.4;}}
    F.turn+=(F.turnT-F.turn)*Math.min(1,dt*1.2);F.v+=(F.vT-F.v)*Math.min(1,dt*(F.vT>1?5:1.2));if(F.st==='swim')F.v=Math.max(F.v,.25);
    let air=false,yGoal=F.yT;
    if(F.st==='pre'){F.vT=1.6;yGoal=surf-.15;if(F.stT>1.1&&!F.mig&&[1.2,2.2,3.2].some(d=>!fishDepthOk(F.p.clone().applyAxisAngle(new V3().crossVectors(F.p,F.f).normalize(),d/R).normalize()))){F.st='swim';F.tT=0;}else if(F.stT>1.1){if(F.mig){F.st='fly';F.from=F.p.clone();F.u=0;F.dist=Math.max(1,F.from.angleTo(F.mig)*R);}else{F.st='air';F.yv=4.6;fishSplash(F,.5);}F.stT=0;}}
    else if(F.st==='fly'){/* flying over land to another big lake: up, glide, flap, then dive in */
      F.u=Math.min(1,F.u+dt*2.6/F.dist);const q=new THREE.Quaternion().setFromUnitVectors(F.from,F.mig),pu=F.from.clone().applyQuaternion(new THREE.Quaternion().slerp(q,F.u)).normalize();
      const dir=F.mig.clone().sub(F.from);dir.addScaledVector(pu,-dir.dot(pu));if(dir.lengthSq()>1e-8)F.f.copy(dir.normalize());
      const hTop=Math.min(4,1+F.dist*.25),y0=surf+.1,y1=Math.max(groundH(pu),surf)+.8,yy=y0+(hTop)*Math.sin(Math.PI*F.u);F.yv=(Math.max(yy,y1)-F.y)/Math.max(dt,1e-3);F.y=Math.max(yy,y1);F.p.copy(pu);F.v=2.6;
      if(F.u>=1){F.st='dive';F.stT=0;F.mig=null;F.yv=-2.5;}}
    else if(F.st==='air'){/* up with three strokes of the wings, a glide, a belly flop */air=true;F.yv-=(F.yv<.4?2.6:7)*dt;F.yv=Math.max(F.yv,-2.6);F.vT=1.9;if(F.y<surf-.05&&F.stT>.3){F.st='dive';F.stT=0;F.flopT=.5;fishSplash(F,1.1);}}
    else if(F.st==='dive'){F.vT=.9;if(F.stT>.8){F.st='swim';F.tT=0;}}
    const flying=F.st==='fly';const ax=new V3().crossVectors(F.p,F.f).normalize();
    if(!flying){F.f.applyAxisAngle(F.p,F.turn*dt).addScaledVector(F.p,-F.f.dot(F.p)).normalize();const nx=F.p.clone().applyAxisAngle(ax,F.v*dt/R).normalize();
    if(fishDepthOk(nx)||air)F.p.copy(nx);
    else{/* blocked: find the most open heading nearby and ease toward it, without moving into the bank */
      let best=null,bw=1e9;for(const a of[.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,Math.PI]){const w=waterDist(ahead(a,.7));if(w<bw&&fishDepthOk(ahead(a,.5))){bw=w;best=a;}}
      if(best!=null){F.avoid=Math.sign(best)||1;F.turnT=F.avoid*1.3;F.turn+=(F.turnT-F.turn)*Math.min(1,dt*2);const nx2=F.p.clone().applyAxisAngle(new V3().crossVectors(F.p,F.f.clone().applyAxisAngle(F.p,best*.5)).normalize(),.25*dt/R).normalize();if(fishDepthOk(nx2))F.p.copy(nx2);}F.vT=.3;}
    if(air)F.y+=F.yv*dt;else{F.yv+=((yGoal-F.y)*2.5-F.yv*2.2)*dt;F.y+=F.yv*dt;}
    F.y=Math.max(F.y,groundH(F.p)+.15);if(!air)F.y=Math.min(F.y,surf-.1);
    if(F.st!=='fly'&&F.st!=='air')for(const O of fishes){if(O===F||O.gone||O.st==='fly'||O.st==='air')continue;const dv=F.p.clone().sub(O.p),d=dv.length()*R;if(d>=FISH_SPACE||d<1e-5)continue;
      dv.addScaledVector(F.p,-dv.dot(F.p)).normalize();const nx=F.p.clone().applyAxisAngle(new V3().crossVectors(F.p,dv).normalize(),Math.min((FISH_SPACE-d)*.5,1.5*dt)/R).normalize();if(fishDepthOk(nx))F.p.copy(nx);else if(d<FISH_SPACE*.6)F.yT+=(F.y>=O.y?1:-1)*dt;}}
    /* animation: tail beat speed follows swimming speed; wings stay folded and still underwater, open for the jump */
    const spd=Math.abs(F.v);F.ph+=dt*(5+spd*9);F.amp+=((.035+.03*Math.min(spd,1.8))-F.amp)*Math.min(1,dt*3);
    const open=F.st==='pre'?.12*ss01(.5,1.1,F.stT):F.st==='air'?ss01(0,.13,F.stT):F.st==='fly'?ss01(0,.02,F.u):F.st==='dive'?1-ss01(.25,.8,F.stT):0;F.fold=1-open;
    F.row=(F.row||0)+((F.st==='swim'||F.st==='dive'?.32+.18*Math.min(1,spd):F.st==='pre'?.3*(1-ss01(.3,1.1,F.stT)):0)-(F.row||0))*Math.min(1,dt*3);
    {const d=F.st==='air'?F.y-surf:9;F.flopT=Math.max(0,(F.flopT||0)-dt);F.flop=F.flopT>0?1:F.yv<0?1-ss01(.15,.9,d):0;}
    F.flap=F.st==='air'?(F.yv>-.1?Math.sin(F.stT*19)*.8+.15:.30+.07*Math.sin(F.stT*7)+.25*F.flop):F.st==='fly'?(Math.sin(F.stT*14)*(.55+.35*Math.max(0,Math.sin(F.stT*.9)))+.1):F.st==='pre'?open*Math.sin(F.stT*9)*.35:0;
    F.pitch+=(Math.atan2(F.yv,Math.max(.3,spd))*(F.st==='air'&&F.yv<0?.35:.9)*(1-(F.flop||0))+.12*(F.flop||0)-F.pitch)*Math.min(1,dt*(F.st==='air'?7:4));F.roll+=(-F.turn*.35-F.roll)*Math.min(1,dt*3);
    m.position.copy(F.p).multiplyScalar(R+F.y);
    const fw=F.f.clone().applyAxisAngle(ax,-F.pitch),up=F.p.clone().applyAxisAngle(ax,-F.pitch).applyAxisAngle(fw,F.roll),rt=new V3().crossVectors(up,fw).normalize(),u2=new V3().crossVectors(fw,rt);
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt,u2,fw));
    fishPose(F,dt);}}
/* going out and coming in: only when you're near enough to see it */
function fishSplash(F,h){if(F.m.position.distanceTo(camera.position)<26)try{if(h>1){waterSplash(F.p,h);}else wgSplash(F.m.position.clone().setLength(R-.33),F.p.clone(),0);}catch(e){}}
function fishAt(maxD){for(const h of ray.intersectObject(fishG,true)){if(h.distance>maxD)return null;let a=h.object;while(a&&a.userData.i==null)a=a.parent;const F=a&&fishes[a.userData.i];if(F&&!F.gone)return F;/* a caught one is hidden, but a ray still finds it */}return null;}
function spearFish(F){const r=profile.res;if(!(r.spear>0))return toast('A winged alien fish! Craft a spear (2 sticks, a small rock, a rope) to catch it');
  const got=fishCatch(F,1);if(!got)return;hotUse('spear');spearThrust=.35;F.gone=Date.now()+(300+Math.random()*300)*1000;F.m.visible=false;r.food=(r.food||0)+2;saveProfile();renderInv();hotSig='';renderHot();toast(`Caught a ${nameOf(got).toLowerCase()} · +2 food`,true);}
/* the spear in your hand while walking */
/* what's in your hand is drawn on top with its own fixed camera, so a wide field of view doesn't stretch it */
const vmScene=new THREE.Scene(),vmCam=new THREE.PerspectiveCamera(62,1,.01,10);vmScene.add(new THREE.AmbientLight(0xffffff,1.15));{const l=new THREE.DirectionalLight(0xffffff,1.9);l.position.set(.6,1,.8);vmScene.add(l);}vmScene.add(vmCam);
const spearVM=new THREE.Group();spearVM.position.set(.3,-.26,-.5);spearVM.rotation.set(.18,.1,0);spearVM.visible=false;vmCam.add(spearVM);scene.add(camera);let spearThrust=0;
/* the other tools in your hand (13zx-tools6 puts them in) */
const toolVM={};for(const kind of['axe','pickaxe','hammer','hoe']){const g=new THREE.Group();
  g.scale.setScalar(.6);g.position.set(.3,-.27,-.6);g.rotation.set(.35,.2,-.35);g.visible=false;vmCam.add(g);toolVM[kind]=g;}
function spearUpdate(dt){if(fp&&(frame.ht=(frame.ht||0)+dt)>.25){frame.ht=0;renderHot();}const held=fp&&!fp.tp&&!fp.inRocket&&!fp.dive&&!fp.hs&&!fp.roll&&!flight&&!scope&&!camBlendOn()&&!wgShown()&&!VIT.use?heldItem():null;try{useVMTick(dt,held);}catch(e){if(!window._uvErr){window._uvErr=1;console.error(e);}}tillStep();spearThrust=Math.max(0,spearThrust-dt);
  axeFxTick(dt);axeVM(dt,held);pickVM(dt,held);drillTick(dt,held);swtVM(dt,held);if(typeof fpHandsAttach==='function'&&FPH.tpl&&FPH.done.size<5)fpHandsAttach();if(typeof fpArmsTick==='function')fpArmsTick(held);}
/* a leaf (the bunch you hold, 12s2) */
function leafMesh(){const sh=new THREE.Shape();sh.moveTo(0,0);sh.bezierCurveTo(.2,.08,.26,.32,0,.62);sh.bezierCurveTo(-.26,.32,-.2,.08,0,0);
  const g=new THREE.Group(),m=new THREE.Mesh(new THREE.ShapeGeometry(sh,12),new THREE.MeshStandardMaterial({color:0x3f9a3a,side:THREE.DoubleSide,roughness:.6}));m.position.y=-.31;g.add(m);
  const rib=new THREE.Mesh(new THREE.BoxGeometry(.012,.66,.006),new THREE.MeshStandardMaterial({color:0x9fd88a}));rib.position.set(0,-.02,.003);g.add(rib);g.scale.setScalar(1.15);return g;}
/* your character, shown in the inventory */
let charR=null,charScene=null,charCam=null,charFig=null;
function makeFigure(){const skin=new THREE.MeshStandardMaterial({color:0xe2a978,roughness:.7}),hair=new THREE.MeshStandardMaterial({color:0x4a2e1c,roughness:.8}),dark=new THREE.MeshStandardMaterial({color:0x1d1a1a});
  const f=new THREE.Group(),limb=(r,l,x,y,z,rz=0)=>{const piv=new THREE.Group();piv.position.set(x,y,z);piv.rotation.z=rz;const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,l,6,12),skin);m.position.y=-l/2-r*.3;piv.add(m);f.add(piv);return piv;};
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.2,.42,6,12),skin);torso.scale.set(1.1,1,.7);torso.position.y=1.18;f.add(torso);
  const hips=new THREE.Mesh(new THREE.SphereGeometry(.21,16,12),skin);hips.scale.set(1.05,.62,.72);hips.position.y=.86;f.add(hips);
  const legL=limb(.085,.62,-.11,.82,0),legR=limb(.085,.62,.11,.82,0),armL=limb(.065,.55,-.31,1.45,0,.12),armR=limb(.065,.55,.31,1.45,0,-.12);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.19,20,16),skin);head.position.y=1.68;f.add(head);const neck=new THREE.Mesh(new THREE.CapsuleGeometry(.07,.08,4,8),skin);neck.position.y=1.5;f.add(neck);
  const hr=new THREE.Mesh(new THREE.SphereGeometry(.2,20,12,0,Math.PI*2,0,Math.PI*.55),hair);hr.position.set(0,1.7,-.015);f.add(hr);
  for(const x of[-.07,.07]){const e=new THREE.Mesh(new THREE.SphereGeometry(.024,8,6),dark);e.position.set(x,1.7,.17);f.add(e);}
  const mouth=new THREE.Mesh(new THREE.TorusGeometry(.05,.01,6,12,Math.PI),dark);mouth.position.set(0,1.62,.175);mouth.rotation.z=Math.PI;f.add(mouth);
  const lf=leafMesh();lf.scale.setScalar(.55);lf.position.set(0,.8,.17);lf.rotation.x=-.08;f.add(lf);
  const vine=new THREE.Mesh(new THREE.TorusGeometry(.215,.008,5,28),new THREE.MeshStandardMaterial({color:0x3f7a30}));vine.rotation.x=Math.PI/2;vine.position.y=.9;vine.scale.set(1.05,.75,1);f.add(vine);
  Object.assign(f.userData,{leaf:lf,vine,legL,legR,armL,armR});return f;}
function buildChar(){charScene=new THREE.Scene();charScene.add(new THREE.AmbientLight(0xffffff,1.1));const dl=new THREE.DirectionalLight(0xffffff,2);dl.position.set(2,3,4);charScene.add(dl);
  charCam=new THREE.PerspectiveCamera(32,200/280,.1,30);charCam.position.set(0,1.0,3.5);charCam.lookAt(0,.97,0);
  const f=makeFigure();charScene.add(f);charFig=f;}
function charLoop(){const inMenu=!$('charSet').hidden&&(!$('menuWrap').hidden||!$('pins').hidden);if(($('inv').hidden&&$('custom').hidden&&!inMenu)||!charR)return;charDraw();charNext();}
function charDraw(){if(TOON.tpl){if(!TOON.inv){TOON.inv=newToon();charScene.add(TOON.inv.root);}charFig.visible=false;const dp=charDjStep();if(dp){TOON.inv.root.rotation.y=dp.yaw;TOON.inv.root.position.y=dp.y;toonAnim(TOON.inv,dp.dt,dp.st);}else{TOON.inv.root.position.y=0;TOON.inv.root.rotation.y=Math.sin(performance.now()/1400)*.7;toonAnim(TOON.inv,1/60,{speed:0,air:false,vy:0,swim:false});}
    {const k=CDJ.cam;charCam.position.set(0,.82+.5*k,3.7+2.1*k);charCam.lookAt(0,.74+.5*k,0);}   /* Little (about 1.45 m with a hat) in the middle of the frame */charR.render(charScene,charCam);return;}charFig.visible=true;charFig.rotation.y=Math.sin(performance.now()/1400)*.9;charR.render(charScene,charCam);}
/* one loop only, however often it's shown again (each opening started another) */
var charRaf=0;function charNext(){cancelAnimationFrame(charRaf);charRaf=requestAnimationFrame(charLoop);}
/* the double jump preview: picking a double jump in Customize plays it on the preview a few times (jump, then the double jump
   in the air with the chosen move, landing), side on so the move reads; heights are the game's, scaled down to fit the frame */
var CDJ={t:-1,n:0,last:0,cam:0};
function charDjPreview(){CDJ.t=0;CDJ.n=3;CDJ.last=performance.now();}
function charDjStep(){const now=performance.now(),rdt=Math.min(.05,(now-CDJ.last)/1000);CDJ.last=now;CDJ.cam+=((CDJ.t>=0?1:0)-CDJ.cam)*Math.min(1,rdt*5);if(CDJ.t<0)return null;
  CDJ.t+=rdt;const T1=.3,G=12,v0=4.6,v1=(v0-G*T1)*.3+4.8,y1=v0*T1-G/2*T1*T1;let t=CDJ.t,y,vy,flip=null,air=true;
  if(t<.25){y=0;vy=0;air=false;}/* a beat standing first */
  else{t-=.25;if(t<T1){y=v0*t-G/2*t*t;vy=v0-G*t;}else{const u=t-T1;y=y1+v1*u-G/2*u*u;vy=v1-G*u;if(u<.5)flip=u/.5;}
    if(y<=0&&t>T1){y=0;vy=0;air=false;if(t>T1+v1/G*2+.05+.6){if(--CDJ.n>0)CDJ.t=0;else CDJ.t=-1;}}}
  const dj=TOON.cfg.dj||'flip';return{dt:rdt,yaw:dj==='flip'?Math.PI/2*.85:dj==='spin'?.4:.12,y:Math.max(0,y)*.5,st:{speed:0,air,vy,swim:false,flip}};}
function showChar(){
  if(!charR){try{charR=new THREE.WebGLRenderer({canvas:$('charCv'),antialias:true,alpha:true});charR.setPixelRatio(Math.min(devicePixelRatio,2));charR.setSize(300,420,false);buildChar();}catch(e){return;}}
  charNext();}
