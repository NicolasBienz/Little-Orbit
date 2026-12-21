/* ---------- the Swiss first-aid kit (build menu → Bathroom): hangs on a wall like a painting. A red box with a white cross (the
   Swiss flag, not a red cross). E in front of it opens it (#swissKit): a wedge of cheese and a bar of chocolate (click to eat:
   they don't go in your bag, they're back after a while) and a marmot in lederhosen and a feathered hat, yodelling. E (or a click)
   on the marmot sets him free: he jumps out and lives on that planet, wandering about and yodelling now and then. There is only
   ever one marmot (profile.marmot {w: world, p: where}); once he's out, every kit has an empty spot. He's in the Diary ---------- */
const SWK={w:.5,h:.5,d:.15,y:1.5,back:-1+.08+.005,open:null,regrow:180000};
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
/* ---- the open kit ---- */
const SWK_CHEESE=`<svg viewBox="0 0 120 80"><path d="M6 66 L112 66 L112 30 L18 16 Z" fill="#f6c94a" stroke="#15100d" stroke-width="4" stroke-linejoin="round"/><path d="M18 16 L112 30 L112 38 L14 26Z" fill="#f9dc7a" stroke="#15100d" stroke-width="3" stroke-linejoin="round"/>
  <g fill="#e2a92c" stroke="#15100d" stroke-width="2.5"><ellipse cx="40" cy="48" rx="9" ry="7"/><ellipse cx="78" cy="54" rx="6" ry="5"/><ellipse cx="95" cy="42" rx="5" ry="4"/><ellipse cx="62" cy="39" rx="4" ry="3"/></g></svg>`;
const SWK_CHOC=`<svg viewBox="0 0 130 70"><rect x="6" y="14" width="118" height="44" rx="5" fill="#6a3a1c" stroke="#15100d" stroke-width="4"/><g fill="#7d4825" stroke="#3a1c0a" stroke-width="2">${[0,1,2,3].map(i=>`<rect x="${14+i*20}" y="21" width="16" height="13" rx="2"/><rect x="${14+i*20}" y="38" width="16" height="13" rx="2"/>`).join('')}</g>
  <path d="M90 14 L124 14 L124 58 L96 58 Z" fill="#c9202a" stroke="#15100d" stroke-width="4" stroke-linejoin="round"/><path d="M104 30 h8 v-7 h6 v7 h-0" fill="none"/><g fill="#fff"><rect x="104" y="31" width="14" height="5"/><rect x="108.5" y="26.5" width="5" height="14"/></g></svg>`;
const SWK_MARMOT=`<svg viewBox="0 0 160 200" class="swMarmot"><g stroke="#15100d" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
  <ellipse cx="80" cy="150" rx="46" ry="44" fill="#9a6a3c"/><ellipse cx="80" cy="158" rx="28" ry="30" fill="#e8cfa2"/>
  <path d="M46 120 L58 196 L74 196 L70 140 Z M114 120 L102 196 L86 196 L90 140 Z" fill="#3f6b2e"/><path d="M52 150 h56 v22 h-56 Z" fill="#4d7d37"/>
  <path d="M60 112 L66 152 M100 112 L94 152" stroke-width="7" stroke="#2b4a1f"/><path d="M60 112 L66 152 M100 112 L94 152" stroke-width="3.5" stroke="#5c8f44"/>
  <path d="M74 134 h12" stroke="#e8c14a" stroke-width="6"/>
  <ellipse cx="34" cy="140" rx="11" ry="20" fill="#9a6a3c" transform="rotate(-35 34 140)"/><ellipse cx="126" cy="140" rx="11" ry="20" fill="#9a6a3c" transform="rotate(35 126 140)"/>
  <circle cx="80" cy="78" r="36" fill="#9a6a3c"/><circle cx="50" cy="52" r="9" fill="#7a4f2a"/><circle cx="110" cy="52" r="9" fill="#7a4f2a"/>
  <ellipse cx="80" cy="92" rx="20" ry="15" fill="#e8cfa2"/><ellipse cx="80" cy="99" rx="9" ry="11" fill="#5a1a1a" class="swMouth"/><rect x="73" y="84" width="14" height="8" rx="2" fill="#fff"/>
  <ellipse cx="80" cy="82" rx="6" ry="4.5" fill="#2a1a12"/><circle cx="66" cy="70" r="4.5" fill="#15100d"/><circle cx="94" cy="70" r="4.5" fill="#15100d"/>
  <path d="M42 52 Q80 32 118 52 L108 42 Q80 18 52 42 Z" fill="#3f6b2e"/><path d="M56 40 Q80 14 104 40" fill="#4d7d37"/><path d="M56 42 Q80 36 104 42" fill="none" stroke="#c9202a" stroke-width="5"/>
  <path d="M100 36 Q124 6 118 -2 Q110 16 98 32" fill="#f2f2f2"/></g></svg>`;
function swissOpen(k){const rec=state.items[k];if(!rec)return;SWK.open=k;let el=$('swissKit');
  if(!el){el=document.createElement('section');el.id='swissKit';el.setAttribute('aria-label','First aid kit');document.body.appendChild(el);
    el.addEventListener('click',e=>{const b=e.target.closest('[data-sw]');if(!b){if(e.target===el)swissClose();return;}const a=b.dataset.sw;if(a==='x')swissClose();else if(a==='marmot')swissFree();else swissEat(a);});}
  try{document.exitPointerLock();}catch(e){}keys.clear();swissDraw();el.hidden=false;try{noise(.18,700,.8,.06,'bandpass');tone(300,520,.15,'triangle',.04,.05);}catch(e){}swissYodel();}
function swissDraw(){const el=$('swissKit'),rec=state.items[SWK.open];if(!el||!rec)return;const now=Date.now(),has=w=>!(rec['ate'+w]&&now-rec['ate'+w]<SWK.regrow),free=!!profile.marmot;
  el.innerHTML=`<div class="swBox"><div class="swDoor"><svg viewBox="0 0 60 60"><rect width="60" height="60" fill="#d6202a"/><rect x="24" y="12" width="12" height="36" fill="#fff"/><rect x="12" y="24" width="36" height="12" fill="#fff"/></svg></div>
    <div class="swIn"><div class="swShelf">${has('C')?`<button data-sw="C" title="Eat the cheese">${SWK_CHEESE}</button>`:'<span class="swGone">crumbs…</span>'}${has('K')?`<button data-sw="K" title="Eat the chocolate">${SWK_CHOC}</button>`:'<span class="swGone">an empty wrapper</span>'}</div>
    <div class="swShelf swLow">${free?'<span class="swGone">The marmot is out in the world. Look for him in the grass!</span>':`<button data-sw="marmot" class="swM" title="Set the marmot free (E)">${SWK_MARMOT}<i>♪ Yo-de-lay-ee-hoo! ♪</i></button>`}</div></div></div>
    <p class="swHint">${free?'':'E: set the marmot free · '}click the cheese or chocolate to eat it · Esc closes</p><button data-sw="x" class="swX" aria-label="Close">✕</button>`;}
function swissClose(){const el=$('swissKit');if(el)el.hidden=true;SWK.open=null;try{lockPointer();}catch(e){}canvas.focus();}
function swissEat(w){const rec=state.items[SWK.open];if(!rec)return;rec['ate'+w]=Date.now();save();try{for(let i=0;i<3;i++)noise(.07,1400,1,.08,'bandpass',i*.11);tone(500,700,.1,'sine',.04,.36);}catch(e){}
  toast(w==='C'?'🧀 Mmm, Swiss cheese! Holes and all':'🍫 Mmm, Swiss chocolate!',true);swissDraw();}
function swissFree(){if(profile.marmot)return;const rec=state.items[SWK.open];if(!rec)return;const o=objs.items.get(SWK.open);
  const at=o?o.localToWorld(new V3(0,0,.4)).normalize():fp.p.clone();profile.marmot={w:here(),p:at.toArray(),t:Date.now()};saveProfile();
  toast('🐹 The marmot hops out, free at last! He\'ll yodel round this planet',true);swissYodel(1.3);swissClose();marmotSpawn();}
addEventListener('keydown',e=>{const el=$('swissKit');if(!el||el.hidden)return;if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();swissClose();}else if(e.code==='KeyE'){e.preventDefault();e.stopImmediatePropagation();swissFree();}},true);
/* a yodel: fast jumps between a chest note and a head note, a triangle voice with vibrato */
function swissYodel(g=1){try{const A=audio();if(!A||!SET.vol)return;const base=392,seq=[[0,.18],[7,.12],[12,.22],[7,.12],[0,.16],[9,.12],[16,.3],[12,.16],[7,.14],[0,.34]];let t=0;
  for(const[s,d]of seq){ctone([[0,base*Math.pow(2,s/12)],[d,base*Math.pow(2,s/12)*1.005]],{type:'triangle',g:.035*g,at:t,vib:[6,.012],atk:.015});t+=d*.95;}}catch(e){}}
/* ---- the free marmot, out on his planet ---- */
var MARMOT={g:null,p:null,f:null,goal:null,t:0,yt:8,hop:0};
function marmotModel(){const g=new THREE.Group(),fur=toonMat('#9a6a3c'),belly=toonMat('#e8cfa2'),dark=toonMat('#6e4524'),lh=toonMat('#3f6b2e'),hat=toonMat('#2f5a24'),s=(r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o;};
  s(.16,fur,0,.2,0,1,1.25,.95);s(.11,belly,0,.2,.09,1,1.2,.6);s(.11,fur,0,.43,.02);s(.06,belly,0,.41,.1,1,.8,.8);s(.02,dark,0,.43,.155);
  s(.035,dark,-.08,.52,0);s(.035,dark,.08,.52,0);for(const x of[-.04,.04])s(.014,toonMat('#15100d'),x,.47,.1);
  const tooth=new THREE.Mesh(new THREE.BoxGeometry(.035,.03,.01),toonMat('#ffffff'));tooth.position.set(0,.385,.152);g.add(tooth);
  /* lederhosen: green shorts and braces */const sh=new THREE.Mesh(new THREE.CylinderGeometry(.165,.17,.12,16),lh);sh.position.y=.1;g.add(sh);
  for(const x of[-.06,.06]){const b=new THREE.Mesh(new THREE.BoxGeometry(.025,.2,.02),lh);b.position.set(x,.24,.13);b.rotation.x=-.25;g.add(b);}
  const bar=new THREE.Mesh(new THREE.BoxGeometry(.14,.025,.02),toonMat('#e8c14a'));bar.position.set(0,.24,.15);g.add(bar);
  for(const x of[-.07,.07]){s(.045,dark,x,.02,.03,1,.6,1.4);}for(const x of[-.15,.15]){const a=s(.04,fur,x,.24,.06,1,1.8,1);a.rotation.z=x>0?.5:-.5;}
  /* the Tyrolean hat with a feather */const br=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.012,18),hat);br.position.y=.53;g.add(br);
  const cr=new THREE.Mesh(new THREE.CylinderGeometry(.045,.07,.07,14),hat);cr.position.y=.57;g.add(cr);const band=new THREE.Mesh(new THREE.CylinderGeometry(.071,.071,.015,14),toonMat('#c9202a'));band.position.y=.545;g.add(band);
  const fe=new THREE.Mesh(new THREE.ConeGeometry(.012,.12,6),toonMat('#f2f2f2'));fe.position.set(.06,.6,-.02);fe.rotation.z=-.5;g.add(fe);
  const tail=s(.05,dark,0,.1,-.16,1,1,1.5);inkOut(g);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.scale.setScalar(1.3);return g;}
function marmotSpawn(){const M=profile.marmot;if(MARMOT.g){scene.remove(MARMOT.g);MARMOT.g=null;}if(!M||M.w!==here())return;MARMOT.g=marmotModel();scene.add(MARMOT.g);
  MARMOT.p=new V3(...M.p).normalize();MARMOT.home=MARMOT.p.clone();MARMOT.f=basisAt(MARMOT.p)[0].clone();MARMOT.goal=null;}
function marmotTick(dt){const M=profile&&profile.marmot;if(!M||!state){if(MARMOT.g)marmotSpawn();return;}if(M.w!==here()){if(MARMOT.g){scene.remove(MARMOT.g);MARMOT.g=null;}return;}if(!MARMOT.g){marmotSpawn();if(!MARMOT.g)return;}
  const P=MARMOT.p;MARMOT.t-=dt;MARMOT.yt-=dt;
  if(!MARMOT.goal&&MARMOT.t<=0){for(let k=0;k<6;k++){const ax=new V3().randomDirection();const q=MARMOT.home.clone().applyAxisAngle(ax.cross(MARMOT.home).normalize(),(2+Math.random()*9)/R).normalize();if(waterDist(q)>.5){MARMOT.goal=q;break;}}MARMOT.t=2+Math.random()*4;}
  let moving=false;if(MARMOT.goal){const d=P.angleTo(MARMOT.goal)*R;if(d<.15){MARMOT.goal=null;}else{const ax=new V3().crossVectors(P,MARMOT.goal).normalize(),st=Math.min(d,1.6*dt)/R,n=P.clone().applyAxisAngle(ax,st).normalize();if(waterDist(n)<.3)MARMOT.goal=null;else{MARMOT.f.lerp(n.clone().sub(P).normalize(),Math.min(1,dt*8));P.copy(n);moving=true;}}}
  const up=P.clone(),f=MARMOT.f.clone().addScaledVector(up,-MARMOT.f.dot(up)).normalize();if(f.lengthSq()<.5)f.copy(basisAt(P)[0]);const rt=new V3().crossVectors(up,f);
  MARMOT.hop=moving?MARMOT.hop+dt*9:0;const g=MARMOT.g,h=(typeof groundH==='function'?groundH(P):0)+(moving?Math.abs(Math.sin(MARMOT.hop))*.08:0);
  g.position.copy(P).multiplyScalar(R+h);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt,up,f));
  /* now and then he stands still and yodels (loud only when you're near) */
  if(!moving&&MARMOT.yt<=0){MARMOT.yt=10+Math.random()*14;const d=fp?fp.p.clone().multiplyScalar(R).distanceTo(g.position):99;if(d<16)swissYodel(Math.max(.15,1-d/16));g.userData.sing=1.6;}
  if(g.userData.sing>0){g.userData.sing-=dt;g.rotation.x=0;g.scale.y=1.3*(1+.05*Math.sin(performance.now()/60));}else g.scale.y=1.3;}
