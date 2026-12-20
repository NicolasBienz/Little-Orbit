/* ---------- skills: XP, levels and the skill tree (K) ----------
   You earn XP by playing: chopping, mining, building, finishing blueprints, crafting, harvests (also the automatic ones),
   buying a lot. Every level up gives a skill point. The tree (K) has four branches, all open at once: Factory, Mining,
   Magic and Cartoon. In each, the first skills unlock decorations, the later ones the things that work: generators and
   wind turbines that sell power, drill rigs and excavators that dig stone, teleporter pads, spring pads. Each skill needs
   the one before it in its branch. House things are always free. profile.xp, profile.skills {id:1} (saved with the
   profile). Items with a .skill only show in the build menu once it's unlocked (avail in 04) */
var SKILL_TREES=[
  {id:'factory',name:'Factory',col:'#e0873a',nodes:[
    {id:'f1',name:'Crates & sacks',cost:1,items:['fcrate','fpallet'],desc:'Wooden crates and a pallet of sacks'},
    {id:'f2',name:'Pipes & gauges',cost:1,items:['fpipes','fgauge'],desc:'A stack of pipes and a panel of twitching gauges'},
    {id:'f3',name:'Workbench',cost:2,items:['fbench'],desc:'A sturdy bench with a vise and tools'},
    {id:'f4',name:'Coal generator',cost:2,items:['fcoalgen'],desc:'Puffs smoke and sells power: ₵12 every 30 s'},
    {id:'f5',name:'Wind turbine',cost:3,items:['fwind'],desc:'Spins in the wind and sells power: ₵25 every 30 s'}]},
  {id:'mining',name:'Mining',col:'#9aa3ad',nodes:[
    {id:'m1',name:'Rock piles & lanterns',cost:1,items:['mrocks','mlantern'],desc:'Rocks and a miner\'s lantern post'},
    {id:'m2',name:'Mine cart',cost:1,items:['mcart'],desc:'A cart full of ore on a stretch of rail'},
    {id:'m3',name:'Mine entrance',cost:2,items:['mentrance'],desc:'A timbered entrance into the dark'},
    {id:'m4',name:'Drill rig',cost:2,items:['mdrill'],desc:'Drills by itself: 1 stone and ₵4 every 20 s'},
    {id:'m5',name:'Excavator',cost:3,items:['mexcav'],desc:'Digs by itself: 3 stone and ₵10 every 20 s'}]},
  {id:'magic',name:'Magic',col:'#a77bf0',nodes:[
    {id:'g1',name:'Crystals & candles',cost:1,items:['gcrystal','gcandles'],desc:'Glowing crystals and flickering candles'},
    {id:'g2',name:'Cauldron',cost:1,items:['gcauldron'],desc:'A bubbling cauldron over a little fire'},
    {id:'g3',name:'Rune circle',cost:2,items:['grunes'],desc:'A slowly turning ring of glowing runes'},
    {id:'g4',name:'Floating orb',cost:2,items:['gorb'],desc:'A lamp that floats above its stand'},
    {id:'g5',name:'Teleporter pads',cost:3,items:['gtele'],desc:'Stand on one and press E: you appear at another on the planet'}]},
  {id:'cartoon',name:'Cartoon',col:'#f2f2f2',nodes:[
    {id:'c1',name:'Inkwell street',cost:1,items:['nlamp','nhydrant','nbench','nplant','ntree'],desc:'Street lamps, hydrants, benches, plants and trees in ink'},
    {id:'c2',name:'Inkwell office',cost:1,items:['ndesk','nchair','nfiling','ncoat'],desc:'A desk, chair, filing cabinet and coat stand in ink'},
    {id:'c3',name:'Ink stairs & bombs',cost:2,items:['nstairs','cbomb'],desc:'Inky stairs, and a cartoon bomb with a fizzing fuse'},
    {id:'c4',name:'Spring pad',cost:3,items:['cspring'],desc:'Step on it and it boings you high into the air'}]}];
var SKILL_BY={};for(const T of SKILL_TREES)T.nodes.forEach((n,i)=>{n.tree=T;n.prev=i?T.nodes[i-1].id:null;SKILL_BY[n.id]=n;});
function skillHas(id){return !!(typeof profile!=='undefined'&&profile&&profile.skills&&profile.skills[id]);}
/* levels: level L needs 80 + 40·L more XP to reach the next */
function xpNeed(L){return 80+40*L;}
function xpLevel(xp){let L=1,x=xp||0;while(x>=xpNeed(L)){x-=xpNeed(L);L++;}return{L,into:x,need:xpNeed(L)};}
function skillPoints(){const{L}=xpLevel(profile.xp||0),spent=Object.keys(profile.skills||{}).reduce((a,k)=>a+(profile.skillFree?.[k]?0:(SKILL_BY[k]?.cost||0)),0);return L-1-spent;}
var XPQ={n:0,t:0};
function xpGain(n){if(!profile||!(n>0))return;const before=xpLevel(profile.xp||0).L;profile.xp=(profile.xp||0)+Math.round(n);const after=xpLevel(profile.xp).L;
  XPQ.n+=n;skHud();if(after>before){try{sample('celebration-popper',{g:.7});}catch(e){}toast(`Level ${after}! You have a skill point: press K for the skill tree`,true);}
  clearTimeout(XPQ.t);XPQ.t=setTimeout(()=>{saveProfile();XPQ.n=0;},1500);}
/* XP from building: things added since the last save of this planet (not when moving or selling) */
var XPB={st:null,n:0};
function xpBuildCheck(){if(!state||state.visit&&state.visit!=='nhome'&&state.visit!=='store')return;const n=Object.keys(state.items||{}).length+Object.keys(state.walls||{}).length+Object.keys(state.floors||{}).length+Object.keys(state.lots||{}).length;
  if(XPB.st!==state){XPB.st=state;XPB.n=n;return;}if(n>XPB.n)xpGain(Math.min(30,2*(n-XPB.n)));XPB.n=Math.max(XPB.n,n);}
/* the old saves: Inkwell's cartoon builds were unlocked by visiting it; keep them unlocked, free */
function skillMigrate(){if(!profile)return;profile.skills=profile.skills||{};if(profile.noir&&!profile.skillMig){profile.skillMig=1;profile.skillFree=profile.skillFree||{};for(const k of['c1','c2']){profile.skills[k]=1;profile.skillFree[k]=1;}saveProfile();}}
function skillBuy(id){skillMigrate();const N=SKILL_BY[id];if(!N||skillHas(id))return;if(N.prev&&!skillHas(N.prev))return toast(`Unlock ${SKILL_BY[N.prev].name} first`);
  if(skillPoints()<N.cost)return toast(`${N.name} needs ${N.cost} skill point${N.cost>1?'s':''} · level up by building, chopping, mining and farming`);
  profile.skills[id]=1;saveProfile();try{sample('shimmer-short-soft',{g:.9});}catch(e){}toast(`Unlocked: ${N.name} · find it in the build menu (B), ${N.tree.name} tab`,true);skRender();try{beltRender();}catch(e){}}
/* ---- the panel ---- */
function skEl(){let el=$('skills');if(el)return el;el=document.createElement('section');el.id='skills';el.hidden=true;el.setAttribute('aria-label','Skill tree');
  el.innerHTML='<div class="skBox panel"><header><h2>Skill tree</h2><div id="skLvl"></div><button id="skX">Close</button></header><div id="skCols"></div><p class="skNote">Earn XP by building, chopping, mining, farming and crafting. Every level gives a skill point. Each skill needs the one above it. House things are always free.</p></div>';
  document.body.appendChild(el);$('skX').onclick=skClose;el.addEventListener('pointerdown',e=>{if(e.target===el)skClose();});
  $('skCols').addEventListener('click',e=>{const b=e.target.closest('[data-sk]');if(b)skillBuy(b.dataset.sk);});return el;}
function skRender(){const el=skEl();if(el.hidden)return;const{L,into,need}=xpLevel(profile.xp||0),pts=skillPoints();
  $('skLvl').innerHTML=`<b>Level ${L}</b><span class="skBar"><i style="width:${Math.round(into/need*100)}%"></i></span><span>${into} / ${need} XP</span><b class="skPts">${pts} point${pts===1?'':'s'}</b>`;
  $('skCols').innerHTML=SKILL_TREES.map(T=>`<div class="skCol" style="--c:${T.col}"><h3>${T.name}</h3>${T.nodes.map(n=>{const has=skillHas(n.id),open=!n.prev||skillHas(n.prev),can=open&&!has&&pts>=n.cost;
    const names=n.items.map(k=>ITEM_BY[k]?.name).filter(Boolean).join(', ');
    return `<button class="skNode ${has?'own':open?'open':'shut'}${can?' can':''}" data-sk="${n.id}" ${has?'aria-pressed="true"':''}><b>${n.name}</b><span>${n.desc}</span><small>${has?'Unlocked':`${n.cost} point${n.cost>1?'s':''}${open?'':' · needs the one above'}`}${names?' · '+names:''}</small></button>`;}).join('<i class="skLink"></i>')}</div>`).join('');}
function skOpen(){if(intro||!profile)return;skillMigrate();const el=skEl();el.hidden=false;keys.clear();try{document.exitPointerLock();}catch(e){}skRender();try{sample('appear-flip-quick',{g:.6});}catch(e){}}
function skClose(){const el=$('skills');if(!el||el.hidden)return;el.hidden=true;canvas.focus();}
addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea'))return;const el=$('skills'),open=el&&!el.hidden;
  if(e.code==='Escape'&&open){e.preventDefault();e.stopImmediatePropagation();skClose();return;}
  if(e.code==='KeyK'&&!e.ctrlKey&&!e.metaKey&&!intro&&$('title').hidden){e.preventDefault();e.stopImmediatePropagation();open?skClose():skOpen();}},true);
/* the little level badge by the credits */
function skHud(){let b=$('skHud');if(!b){b=document.createElement('button');b.id='skHud';b.title='Skill tree (K)';b.onclick=()=>skOpen();document.body.appendChild(b);}
  if(!profile)return;const{L,into,need}=xpLevel(profile.xp||0),pts=skillPoints();b.innerHTML=`<b>Lv ${L}</b><span class="skBar"><i style="width:${Math.round(into/need*100)}%"></i></span>${pts>0?`<em>${pts}</em>`:''}`;b.hidden=!!intro||!$('title').hidden;}
setInterval(()=>{try{skHud();}catch(e){}},1000);

/* ---- the things the skills unlock ---- */
/* the Blender-made machines (blender/machines/make_machines.py): one flat colour per part (vertex colours), toon shaded,
   an ink outline; the parts that move come with a pivot and an axis (node extras), Glow is drawn unlit */
var MACH={mats:null,ig:{}};
function machMats(){if(MACH.mats)return MACH.mats;const d=new Uint8Array([90,90,90,255,175,175,175,255,255,255,255,255]),gr=new THREE.DataTexture(d,3,1);gr.needsUpdate=true;
  const ink=TOOL_INK.clone();ink.uniforms.uW.value=.011;
  return MACH.mats={toon:new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gr}),glow:new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),ink};}
/* metal finish (the fabricator): the same colours, with a sheen from a soft sky-to-floor reflection */
function machMetal(){if(MACH.metal)return MACH.metal;let env=null;try{const pm=new THREE.PMREMGenerator(renderer),es=new THREE.Scene(),geo=new THREE.SphereGeometry(10,32,16),c=[],P=geo.attributes.position;
    for(let i=0;i<P.count;i++){const y=P.getY(i)/10,k=Math.max(0,y);const v=y>0?.55+.45*k:.18+.1*(1+y);c.push(v,v*1.02,v*1.06);}geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    es.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));const b=new THREE.Mesh(new THREE.BoxGeometry(6,.3,1),new THREE.MeshBasicMaterial({color:0xffffff}));b.position.set(3,6,-4);es.add(b);
    env=pm.fromScene(es,.02).texture;pm.dispose();}catch(e){}
  return MACH.metal=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.6,roughness:.38,envMap:env,envMapIntensity:1.1});}
function machineModel(name,g,opt={}){const P={};useModel(name,sc=>{const M=machMats();
  sc.traverse(o=>{if(!o.isMesh)return;const piv=o.userData.pivot,w=new THREE.Group();g.add(w);
    const glow=o.name==='Glow'||/^Arr\d/.test(o.name),mt=/^Arr\d/.test(o.name)?new THREE.MeshBasicMaterial({color:0x1e1f22,toneMapped:false}):glow?M.glow.clone():opt.metal?machMetal():M.toon,m=new THREE.Mesh(o.geometry,mt);m.castShadow=!glow;m.receiveShadow=true;w.add(m);
    if(!glow){let ig=MACH.ig[o.geometry.uuid];if(!ig){ig=new THREE.BufferGeometry();ig.setAttribute('position',o.geometry.attributes.position);if(o.geometry.index)ig.setIndex(o.geometry.index);smoothSeamNormals(ig);MACH.ig[o.geometry.uuid]=ig;}
      const k=new THREE.Mesh(ig,M.ink);k.userData.ink=1;k.castShadow=false;k.raycast=()=>{};w.add(k);}
    if(piv)w.position.set(...piv);P[o.name]={w,p:new V3(...(piv||[0,0,0])),ax:new V3(...(o.userData.axis||[0,1,0])).normalize(),mt};});});return P;}
function machSpin(X,a){if(X)X.w.quaternion.setFromAxisAngle(X.ax,a);}
function machSlide(X,d){if(X)X.w.position.copy(X.p).addScaledVector(X.ax.y>.9?new V3(0,1,0):X.ax,d);}
function machGlow(X,k){if(X)X.mt.color.setScalar(k);}
for(const n of['m_drill','m_wind','m_gen'])loadModel(n,n+'.json',sc=>{/* bake the quantization transform, then move each moving part's pivot to its origin */
  sc.updateMatrixWorld(true);sc.traverse(o=>{if(!o.isMesh)return;o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();
    const p=o.userData.pivot;if(p)o.geometry.translate(-p[0],-p[1],-p[2]);});});
var SKM={};function skm(c,o={}){const k=c+JSON.stringify(o);return SKM[k]||(SKM[k]=new THREE.MeshStandardMaterial({color:c,roughness:.75,metalness:0,...o}));}
const skGlow=(c,i=1.4)=>skm(c,{emissive:c,emissiveIntensity:i,roughness:.4});
function skTorus(g,r,t,m,x,y,z,rx=Math.PI/2){const o=new THREE.Mesh(new THREE.TorusGeometry(r,t,10,28),m);o.position.set(x,y,z);o.rotation.x=rx;g.add(o);return o;}
function skCone(g,r,h,m,x,y,z){const o=new THREE.Mesh(CONE,m);o.scale.set(r,h,r);o.position.set(x,y,z);g.add(o);return o;}
const SK_WL=0xb07a45,SK_WD=0x6b4423,SK_MT=0x8d9aa6,SK_MD=0x4b545e,SK_IR=0x2b2b30;
const SKILL_ITEMS=[
  /* factory */
  {id:'fcrate',name:'Wooden crate',cat:'home',th:'earth',price:40,skill:'f1',make(){const g=new THREE.Group();bx(g,.7,.7,.7,skm(SK_WL),0,.35,0);
    for(const s of[-1,1]){for(const y of[.06,.64])bx(g,.72,.08,.08,skm(SK_WD),0,y,s*.33);bx(g,.08,.7,.72,skm(SK_WD),s*.33,.35,0);}
    const d=bx(g,.9,.07,.04,skm(SK_WD),0,.35,.36);d.rotation.z=.78;return g;}},
  {id:'fpallet',name:'Pallet of sacks',cat:'home',th:'earth',price:60,skill:'f1',make(){const g=new THREE.Group();for(const z of[-.3,0,.3])bx(g,1,.06,.18,skm(SK_WL),0,.14,z);for(const x of[-.42,0,.42])bx(g,.12,.1,.8,skm(SK_WD),x,.05,0);
    [[-.22,-.15],[.22,-.15],[-.22,.2],[.22,.2],[0,.02]].forEach(([x,z],i)=>sp(g,skm(0xd9c08a),x,i===4?.52:.3,z,.24,.14,.18));return g;}},
  {id:'fpipes',name:'Pipe stack',cat:'home',th:'earth',price:70,skill:'f2',make(){const g=new THREE.Group();const P=[[-.22,.13],[.0,.13],[.22,.13],[-.11,.34],[.11,.34],[0,.55]];
    for(const[x,y]of P){const c=cy(g,.11,1.4,skm(SK_MT,{metalness:.5,roughness:.45}),x,y,0);c.rotation.x=Math.PI/2;const f=cy(g,.13,.05,skm(SK_MD,{metalness:.4}),x,y,.7);f.rotation.x=Math.PI/2;}return g;}},
  {id:'fgauge',name:'Gauge panel',cat:'home',th:'earth',price:90,skill:'f2',make(){const g=new THREE.Group();bx(g,.06,.9,.06,skm(SK_MD),-.35,.45,0);bx(g,.06,.9,.06,skm(SK_MD),.35,.45,0);bx(g,.8,.5,.08,skm(0x5d7a8c),0,.95,0);
    const nd=[];for(const x of[-.18,.18]){const f=cy(g,.14,.03,skm(0xf4efe2),x,.98,.05);f.rotation.x=Math.PI/2;skTorus(g,.145,.02,skm(SK_MT,{metalness:.6}),x,.98,.06,0);
      const p=new THREE.Group();p.position.set(x,.98,.075);bx(p,.015,.12,.01,skm(0xc8302a),0,.05,0);g.add(p);nd.push(p);}
    sp(g,skGlow(0x6aff6a),-.3,1.15,.05,.03);g.userData.anim=t=>{nd[0].rotation.z=-.6+.5*Math.sin(t*1.7)+.08*Math.sin(t*23);nd[1].rotation.z=.4+.3*Math.sin(t*1.1+2)+.05*Math.sin(t*31);};return g;}},
  {id:'fbench',name:'Workbench',cat:'home',th:'earth',price:120,skill:'f3',make(){const g=new THREE.Group();bx(g,1.4,.1,.7,skm(SK_WL),0,.85,0);for(const x of[-.6,.6])for(const z of[-.28,.28])bx(g,.09,.8,.09,skm(SK_WD),x,.4,z);
    bx(g,1.3,.06,.6,skm(SK_WD),0,.25,0);bx(g,.22,.12,.16,skm(SK_MD,{metalness:.5}),.55,.96,.3);bx(g,.05,.05,.2,skm(SK_MT,{metalness:.5}),.55,.96,.42);
    const h=new THREE.Group();h.position.set(-.3,.92,.05);h.rotation.y=.4;bx(h,.4,.035,.035,skm(SK_WD),0,0,0);bx(h,.07,.06,.14,skm(SK_IR),.2,0,0);g.add(h);
    for(let i=0;i<4;i++)bx(g,.08,.02,.03,skm(0xd0b060),.1+i*.06,.91,-.2);return g;}},
  {id:'fcoalgen',name:'Coal generator',cat:'home',th:'earth',price:900,skill:'f4',machine:1,grow:30,value:12,make(){const g=new THREE.Group();const P=machineModel('m_gen',g);
    const puffs=[];for(let i=0;i<5;i++){const p=sp(g,skm(0x9a9a9a,{transparent:true,opacity:.7,roughness:1}),-.62,2.4,-.05,.12);puffs.push(p);}
    g.userData.anim=t=>{const a=t*3.2;machSpin(P.Fly,a);machSlide(P.Piston,.07*Math.cos(a));machSpin(P.Needle,.15*Math.sin(t*.7)+.04*Math.sin(t*13));machGlow(P.Glow,1+.35*Math.sin(t*9)+.2*Math.sin(t*23));
      puffs.forEach((p,i)=>{const k=(t*.4+i/5)%1;p.position.set(-.62+k*.35,2.38+k*1.5,-.05+Math.sin(i*2.1+t*.3)*.15*k);p.scale.setScalar(.1+k*.32);p.material.opacity=.7*(1-k);});};return g;}},
  {id:'fwind',name:'Wind turbine',cat:'home',th:'earth',price:1500,skill:'f5',machine:1,grow:30,value:25,make(){const g=new THREE.Group();const P=machineModel('m_wind',g);
    g.userData.anim=t=>{machSpin(P.Rotor,-t*1.6);machSpin(P.Cups,t*5);machGlow(P.Glow,Math.sin(t*2.2)>.6?1.4:.75);};return g;}},
  /* mining */
  {id:'mrocks',name:'Rock pile',cat:'home',th:'earth',price:30,skill:'m1',make(){const g=new THREE.Group();[[0,.25,0,.35],[.32,.16,.1,.24],[-.3,.15,.12,.22],[.1,.12,-.3,.2],[-.12,.5,.02,.2]].forEach(([x,y,z,s],i)=>sp(g,skm(i%2?0x8f8a84:0x76726d,{roughness:.95}),x,y,z,s,s*.8,s));return g;}},
  {id:'mlantern',name:'Mine lantern post',cat:'home',th:'earth',price:60,skill:'m1',make(){const g=new THREE.Group();bx(g,.12,1.7,.12,skm(SK_WD),0,.85,0);bx(g,.5,.08,.08,skm(SK_WD),.2,1.62,0);
    const L=new THREE.Group();L.position.set(.4,1.45,0);g.add(L);bx(L,.04,.12,.04,skm(SK_IR),0,.1,0);cy(L,.09,.16,skGlow(0xffc060,1.5),0,-.03,0);cy(L,.1,.03,skm(SK_IR),0,.06,0);cy(L,.1,.03,skm(SK_IR),0,-.12,0);
    g.userData.anim=t=>{L.rotation.z=.08*Math.sin(t*1.3);};return g;}},
  {id:'mcart',name:'Mine cart',cat:'home',th:'earth',price:90,skill:'m2',make(){const g=new THREE.Group();for(const x of[-.25,.25])bx(g,.05,.06,1.8,skm(SK_MD,{metalness:.5}),x,.03,0);for(let i=0;i<6;i++)bx(g,.7,.04,.12,skm(SK_WD),0,.01,-.8+i*.32);
    const b=new THREE.Group();b.position.y=.38;g.add(b);bx(b,.6,.4,.8,skm(0x7a5a3a),0,.1,0);for(const s of[-1,1])bx(b,.62,.06,.06,skm(SK_IR),0,.3,s*.4);
    for(let i=0;i<7;i++)sp(b,skm(i%3?0x5b5b60:0xc9a24a,{roughness:.8,metalness:i%3?0:.4}),(i%3-1)*.15,.34+.05*(i%2),(i-3)*.09,.11);
    for(const x of[-.25,.25])for(const z of[-.25,.25]){const w=cy(g,.12,.06,skm(SK_IR),x,.14,z);w.rotation.z=Math.PI/2;}return g;}},
  {id:'mentrance',name:'Mine entrance',cat:'home',th:'earth',price:200,skill:'m3',make(){const g=new THREE.Group();const W=skm(SK_WD);
    sp(g,skm(0x7f7a72,{roughness:1}),0,.7,-.55,1.5,1.1,.7);bx(g,1.5,1.8,.05,skm(0x0b0a09),0,.9,-.06);
    for(const x of[-.8,.8])bx(g,.2,2,.2,W,x,1,0);bx(g,2,.24,.24,W,0,2.05,0);for(const s of[-1,1]){const b=bx(g,.12,.6,.12,W,s*.6,1.8,0);b.rotation.z=s*.8;}
    const sg=bx(g,.8,.3,.04,skm(SK_WL),0,2.35,.08);sg.rotation.z=.05;for(const x of[-.25,.25])bx(g,.05,.05,1.6,skm(SK_MD),x,.03,.7);return g;}},
  {id:'mdrill',name:'Drill rig',cat:'home',th:'earth',price:800,skill:'m4',machine:1,grow:20,value:4,yield:{stone:1},make(){const g=new THREE.Group();const P=machineModel('m_drill',g);
    g.userData.anim=t=>{machSpin(P.Bit,t*9);machSlide(P.Bit,-.04+.04*Math.sin(t*5));machSpin(P.Wheel,-t*12);machGlow(P.Glow,(t*1.4)%1<.5?1.4:.6);};return g;}},
  {id:'mexcav',name:'Excavator',cat:'home',th:'earth',price:1800,skill:'m5',machine:1,grow:20,value:10,yield:{stone:3},make(){const g=new THREE.Group();const Y=skm(0xf2b413,{roughness:.55}),D=skm(0x2a2a2e,{roughness:.8});
    for(const z of[-.45,.45]){bx(g,1.6,.3,.3,D,0,.2,z);for(const x of[-.7,.7]){const w=cy(g,.17,.32,D,x,.2,z);w.rotation.x=Math.PI/2;}}
    const top=new THREE.Group();top.position.y=.4;g.add(top);bx(top,1.2,.5,1,Y,-.1,.3,0);bx(top,.5,.55,.55,Y,.15,.8,.2);bx(top,.46,.4,.02,skm(0x9fd3ef,{roughness:.1,metalness:.2}),.15,.85,.48);bx(top,.04,.4,.5,skm(0x9fd3ef,{roughness:.1}),.41,.85,.2);
    cy(top,.05,.4,D,-.5,.75,-.25);const arm=new THREE.Group();arm.position.set(.4,.55,-.2);top.add(arm);const a1=bx(arm,1.4,.16,.16,Y,.65,0,0);
    const fore=new THREE.Group();fore.position.set(1.35,0,0);arm.add(fore);bx(fore,.14,1,.14,Y,0,-.5,0);const bucket=new THREE.Group();bucket.position.set(0,-1,0);fore.add(bucket);
    bx(bucket,.35,.25,.4,D,.1,-.05,0);for(let i=0;i<4;i++)skCone(bucket,.03,.1,skm(SK_MT,{metalness:.5}),.25,-.17,-.15+i*.1).rotation.z=Math.PI/2;
    g.userData.anim=t=>{const k=Math.sin(t*.9);arm.rotation.z=.45+.25*k;fore.rotation.z=-.3-.35*Math.sin(t*.9+.8);bucket.rotation.z=.2+.5*Math.sin(t*.9+1.6);top.rotation.y=.25*Math.sin(t*.3);};return g;}},
  /* magic */
  {id:'gcrystal',name:'Crystal cluster',cat:'home',th:'earth',price:80,skill:'g1',make(){const g=new THREE.Group();const C=[0x8a6cf0,0x58b8f0,0xc07af0];
    const cs=[[0,.45,0,.16,.9,0],[.22,.3,.1,.1,.55,.4],[-.2,.28,.12,.1,.5,-.45],[.08,.25,-.22,.09,.45,.3],[-.12,.22,-.18,.08,.4,-.3]].map(([x,y,z,r,h,t],i)=>{const c=skCone(g,r,h,skm(C[i%3],{emissive:C[i%3],emissiveIntensity:.6,roughness:.15,transparent:true,opacity:.85}),x,y,z);c.rotation.z=t;return c;});
    sp(g,skm(0x6a6560,{roughness:1}),0,.03,0,.35,.08,.3);g.userData.anim=t=>cs.forEach((c,i)=>c.material.emissiveIntensity=.5+.35*Math.sin(t*1.5+i));return g;}},
  {id:'gcandles',name:'Candles',cat:'home',th:'earth',price:50,skill:'g1',make(){const g=new THREE.Group();const fl=[];
    [[0,.5],[.16,.32],[-.15,.38]].forEach(([x,h],i)=>{cy(g,.05,h,skm(0xf4ead2,{roughness:.6}),x,h/2,(i-1)*.08);cy(g,.006,.05,skm(SK_IR),x,h+.02,(i-1)*.08);fl.push(sp(g,skGlow(0xffb040,2),x,h+.08,(i-1)*.08,.025,.05,.025));});
    g.userData.anim=t=>fl.forEach((f,i)=>{const s=1+.2*Math.sin(t*12+i*2)+.1*Math.sin(t*23+i);f.scale.set(.025,.05*s,.025);});return g;}},
  {id:'gcauldron',name:'Cauldron',cat:'home',th:'earth',price:150,skill:'g2',make(){const g=new THREE.Group();const pot=sp(g,skm(SK_IR,{roughness:.5,metalness:.4}),0,.5,0,.45,.38,.45);
    skTorus(g,.42,.05,skm(SK_IR),0,.78,0);const brew=cy(g,.4,.02,skGlow(0x5aff6a,.9),0,.76,0);for(let i=0;i<3;i++){const a=i/3*Math.PI*2;bx(g,.06,.3,.06,skm(SK_IR),Math.cos(a)*.3,.12,Math.sin(a)*.3);}
    for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.4;const l=bx(g,.06,.06,.4,skm(SK_WD),Math.cos(a)*.18,.04,Math.sin(a)*.18);l.rotation.y=-a;}const fire=sp(g,skGlow(0xff7020,2),0,.12,0,.12,.14,.12);
    const bub=[];for(let i=0;i<5;i++)bub.push(sp(g,skGlow(0x8aff8a,1),0,.8,0,.05));
    g.userData.anim=t=>{fire.scale.set(.12,.14+.04*Math.sin(t*14),.12);bub.forEach((b,i)=>{const k=(t*.7+i/5)%1,a=i*2.4;b.position.set(Math.cos(a)*.22*(1-k*.3),.78+k*.18,Math.sin(a)*.22);b.scale.setScalar(.03+.05*Math.sin(Math.PI*k));});};return g;}},
  {id:'grunes',name:'Rune circle',cat:'home',th:'earth',price:250,skill:'g3',make(){const g=new THREE.Group();const R_=new THREE.Group();g.add(R_);const m=skGlow(0xa77bf0,1.4);
    skTorus(R_,1,.03,m,0,.03,0);skTorus(R_,.75,.02,m,0,.03,0);for(let i=0;i<10;i++){const a=i/10*Math.PI*2,r=bx(R_,.12,.02,.04+.08*(i%3),m,Math.cos(a)*.875,.03,Math.sin(a)*.875);r.rotation.y=-a+(i%2?.6:0);}
    skTorus(R_,.45,.02,m,0,.03,0);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;sp(R_,m,Math.cos(a)*.6,.04,Math.sin(a)*.6,.05,.015,.05);}
    g.userData.anim=t=>{R_.rotation.y=t*.25;m.emissiveIntensity=1.1+.5*Math.sin(t*1.8);};return g;}},
  {id:'gorb',name:'Floating orb lamp',cat:'home',th:'earth',price:300,skill:'g4',make(){const g=new THREE.Group();cy(g,.25,.12,skm(0x6a6560,{roughness:.9}),0,.06,0);cy(g,.07,.8,skm(0x6a6560),0,.5,0);
    for(let i=0;i<3;i++){const a=i/3*Math.PI*2,c=skCone(g,.04,.3,skm(0x6a6560),Math.cos(a)*.12,1,Math.sin(a)*.12);c.rotation.set(Math.sin(a)*.4,0,-Math.cos(a)*.4);}
    const orb=sp(g,skGlow(0x9ad8ff,2),0,1.35,0,.17);const halo=sp(g,skm(0x9ad8ff,{transparent:true,opacity:.18,emissive:0x9ad8ff,emissiveIntensity:1}),0,1.35,0,.26);
    g.userData.anim=t=>{const y=1.35+.07*Math.sin(t*1.6);orb.position.y=halo.position.y=y;halo.scale.setScalar(.26+.03*Math.sin(t*3));};return g;}},
  {id:'gtele',name:'Teleporter pad',cat:'home',th:'earth',price:600,skill:'g5',make(){const g=new THREE.Group();cy(g,.7,.15,skm(0x8a857e,{roughness:.9}),0,.075,0);cy(g,.55,.02,skm(0x3a2a5a),0,.16,0);
    const ring=skTorus(g,.55,.035,skGlow(0xa77bf0,1.6),0,.17,0);const sw=new THREE.Group();g.add(sw);for(let i=0;i<3;i++){const a=i/3*Math.PI*2;const s=skTorus(sw,.3,.02,skGlow(0xd8b8ff,1.2),Math.cos(a)*.18,.17,Math.sin(a)*.18);s.scale.set(1,1,.4);s.rotation.z=a;}
    const sparks=[];for(let i=0;i<6;i++)sparks.push(sp(g,skGlow(0xe0c8ff,2),0,.2,0,.02));
    g.userData.anim=t=>{sw.rotation.y=t*1.5;ring.material.emissiveIntensity=1.3+.5*Math.sin(t*3);sparks.forEach((s,i)=>{const k=(t*.5+i/6)%1,a=i*1.05+t;s.position.set(Math.cos(a)*.45,.2+k*1.2,Math.sin(a)*.45);s.scale.setScalar(.025*(1-k));});};return g;}},
  /* cartoon */
  {id:'cbomb',name:'Cartoon bomb',cat:'home',th:'earth',price:80,skill:'c3',make(){const g=new THREE.Group();sp(g,skm(0x141416,{roughness:.35}),0,.32,0,.32);sp(g,skm(0xffffff,{roughness:.2}),-.12,.46,.18,.06,.04,.03);
    cy(g,.09,.08,skm(0x4a4a50,{metalness:.4}),0,.66,0);const fu=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(0,.7,0),new V3(.05,.82,0),new V3(.15,.86,.04),new V3(.2,.8,.06)]),12,.012,6),skm(0xd8c08a));g.add(fu);
    const sk=new THREE.Group();sk.position.set(.21,.79,.06);g.add(sk);for(let i=0;i<4;i++){const s=bx(sk,.12,.015,.015,skGlow(0xffd040,2),0,0,0);s.rotation.z=i*Math.PI/4;}
    g.userData.anim=t=>{const s=.6+.5*Math.abs(Math.sin(t*17))+.2*Math.sin(t*41);sk.scale.setScalar(s);sk.rotation.z=t*5;};return g;}},
  {id:'cspring',name:'Spring pad',cat:'home',th:'earth',price:500,skill:'c4',make(rec){const g=new THREE.Group();cy(g,.45,.08,skm(0x3a3a42,{metalness:.4}),0,.04,0);const coil=new THREE.Group();g.add(coil);
    for(let i=0;i<5;i++)skTorus(coil,.3,.035,skm(0xc8ccd4,{metalness:.7,roughness:.3}),0,.12+i*.07,0);const top=cy(g,.42,.08,skm(0xd8402c,{roughness:.5}),0,.5,0);sp(g,skm(0xffffff),0,.545,0,.18,.01,.18);
    g.userData.spring=1;g.userData.anim=t=>{const b=g.userData.boing||0,k=b>0?Math.sin((1-b)*Math.PI*3)*b:0;coil.scale.y=1-.45*k;top.position.y=.5-.32*k;if(b>0)g.userData.boing=Math.max(0,b-.03);};return g;}}];
for(const x of SKILL_ITEMS){ITEMS.push(x);ITEM_BY[x.id]=x;}
/* the Inkwell builds now come from the Cartoon branch */
for(const N of[SKILL_BY.c1,SKILL_BY.c2,SKILL_BY.c3])for(const k of N.items)if(ITEM_BY[k]&&!ITEM_BY[k].skill)ITEM_BY[k].skill=N.id;
BROOMS.factory=[['fdecor','Storage & pipes',['fcrate','fpallet','fpipes','fgauge','fbench']],['fpower','Power',['fcoalgen','fwind']]];
BROOMS.mining=[['mdecor','Mine props',['mrocks','mlantern','mcart','mentrance']],['mmach','Machines',['mdrill','mexcav']]];
BROOMS.magic=[['gdecor','Mystic decor',['gcrystal','gcandles','gcauldron','grunes','gorb']],['gportal','Portals',['gtele']]];
BROOMS.cartoon.push(['cfun','Cartoon gadgets',['cbomb','cspring']]);
for(const k of Object.keys(BEMPTY))BEMPTY[k]=`Unlock ${k} builds in the skill tree: press K`;

/* ---- what the working things do ---- */
/* teleporter pads: E on one takes you to the next one round the planet */
function teleNear(){if(!fp||!state)return null;const me=fp.p.clone().multiplyScalar(R+fp.y);let best=null,bd=1.3;
  for(const[k,rec]of Object.entries(state.items))if(rec.type==='gtele'&&!rec.bp){const o=objs.items.get(k);if(!o)continue;const d=o.getWorldPosition(new V3()).distanceTo(me);if(d<bd){bd=d;best=k;}}return best;}
function teleGo(k){const pads=Object.entries(state.items).filter(([,r])=>r.type==='gtele'&&!r.bp).map(([kk])=>kk);if(pads.length<2){toast('Build a second teleporter pad to teleport to');return true;}
  const to=pads[(pads.indexOf(k)+1)%pads.length],o=objs.items.get(to);if(!o)return true;const w=o.getWorldPosition(new V3()),up=w.clone().normalize();
  try{sample('appear-materialise',{g:.9});}catch(e){}fp.p.copy(up);fp.y=w.length()-R+.2;fp.vy=0;lastP.copy(fp.p);toast('Whoosh! Teleported',true);return true;}
/* spring pads: step on one and it boings you up */
function springTick(){if(!fp||!state||fp.inRocket||fp.swim||fp.board||fp.sit)return;const me=fp.p.clone().multiplyScalar(R+fp.y);
  for(const[k,rec]of Object.entries(state.items)){if(rec.type!=='cspring'||rec.bp)continue;const o=objs.items.get(k);if(!o)continue;const w=o.getWorldPosition(new V3()),d=me.clone().sub(w),up=w.clone().normalize(),h=d.dot(up);
    if(h>-.1&&h<.75&&d.addScaledVector(up,-h).length()<.5&&!(fp.vy>1)){fp.vy=12.5;fp.dj=0;o.traverse(c=>{if(c.userData.spring)c.userData.boing=1;});try{sample('move-spring',{g:1});}catch(e){}break;}}}
setInterval(()=>{try{springTick();}catch(e){}},50);
