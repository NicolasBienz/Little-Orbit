/* ---------- inventory and crafting ----------
   Loose sticks and small rocks lie near trees and boulders; leaves come off pines by hand.
   Rope = 3 leaves. Axe = stick + rock + rope (chops pines). Pickaxe = stick + 2 rocks + rope (breaks boulders). */
const INV=[['sticks','Sticks'],['pebbles','Small rocks'],['leaves','Leaves'],['rope','Rope'],['axe','Axe'],['pickaxe','Pickaxe'],['hammer','Hammer'],['spear','Spear'],['hoverboard','Hoverboard'],['appleseed','Apple seeds'],['hoe','Hoe'],['fabricator','Fabricator (broken)'],['computer','Computer'],['wood','Wood'],['stone','Stone'],['food','Food']];
const RECIPES=[{id:'rope',name:'Rope',need:{leaves:3},note:'Twist leaves into rope'},{id:'axe',name:'Axe',need:{sticks:1,pebbles:1,rope:1},note:'Chops pine trees for wood'},{id:'pickaxe',name:'Pickaxe',need:{sticks:1,pebbles:2,rope:1},note:'Breaks boulders for stone'},{id:'hammer',name:'Hammer',need:{sticks:1,stone:1,rope:1},note:'The alien helper needs one to build'},{id:'spear',name:'Spear',need:{sticks:2,pebbles:1,rope:1},note:'Catches the winged fish in the water'},{id:'hoe',name:'Hoe',need:{sticks:2,pebbles:2,rope:1},note:'Digs the ground · sometimes turns up apple tree seeds'},
  {id:'hoverboard',name:'Hoverboard',need:{chips:3,iron:4},note:'Hold it and click to ride: twice your running speed. Right click hops off and tucks it back in your bag',skill:'hb'},
  {id:'drill',name:'Drill',need:{wood:4,stone:6,rope:2,sticks:2},note:'A jackhammer you ride. Breaks mineral veins for iron, copper, gold and crystals (the mining planet is full of them)',quick:1,one:1}];   /* one: you only ever need one */
for(const[k]of INV)profile.res[k]=profile.res[k]||0;
/* ---------- hotbar: 6 slots of things you own; the picked one is in your hand ---------- */
const ICON={sticks:'🥢',pebbles:'🪨',leaves:'🍃',rope:'🧶',axe:'🪓',pickaxe:'⛏️',hammer:'🔨',spear:'🔱',hoverboard:'🛹',appleseed:'🌱',hoe:'🪏',fabricator:'⚙️',computer:'💻',wood:'🪵',stone:'🧱',food:'🍎'};
const HOT_ORDER=['axe','pickaxe','spear','hoverboard','hoe','hammer','rope','food','appleseed','wood','stone','sticks','pebbles','leaves','computer','fabricator'];
if(!Array.isArray(profile.hot)||profile.hot.length!==6)profile.hot=[null,null,null,null,null,null];profile.hotSel=profile.hotSel||0;
const heldItem=()=>{if(PET&&PET.carry)return null;/* your arms are full (12q5) */const k=profile.hot[profile.hotSel||0];return k&&(profile.res[k]||0)>0?k:null;};
/* tools you get go straight into an empty slot. Anything else stays in the bag (the user's rule): it only comes here when the bag has no room
   left, or when you put it here yourself. Used-up things leave their slot */
var HOT_TOOLS=new Set(['axe','pickaxe','drill','spear','hoverboard','hoe','hammer']);
if(!profile.hotV){/* what the old rule had put here by itself goes back to the bag, once */profile.hotV=1;for(let i=0;i<6;i++)if(profile.hot[i]&&!HOT_TOOLS.has(profile.hot[i]))profile.hot[i]=null;}
function bagHasRoom(){const o=profile.bag,r=profile.res;if(!Array.isArray(o)||o.length!==48)return true;let n=0;for(const k of o)if(k&&(r[k]||0)>0&&!profile.hot.includes(k))n++;return n<48;}
function hotSync(){let ch=false;const h=profile.hot;for(let i=0;i<6;i++)if(h[i]&&h.indexOf(h[i])<i){h[i]=null;ch=true;}for(let i=0;i<6;i++)if(h[i]&&!((profile.res[h[i]]||0)>0)){h[i]=null;ch=true;}
  for(const k of HOT_ORDER){if(!((profile.res[k]||0)>0)||h.includes(k)||(profile.hotSeen||[]).includes(k))continue;if(!HOT_TOOLS.has(k)&&((profile.bag||[]).includes(k)||bagHasRoom()))continue;const i=h.indexOf(null);if(i<0)break;h[i]=k;ch=true;}
  /* remember which tools you've already been given here, so emptying a slot by hand keeps it empty */
  profile.hotSeen=HOT_ORDER.filter(k=>(profile.res[k]||0)>0&&(h.includes(k)||(profile.hotSeen||[]).includes(k)));return ch;}
let hotSig='';
/* only when it says something new: building the same slots again on every opening cost a layout and all their pictures */
function setHTML(el,h){if(el._h===h)return false;el._h=h;el.innerHTML=h;return true;}
function renderHot(){hotSync();const r=profile.res,sig=JSON.stringify([profile.hot,profile.hotSel,profile.hot.map(k=>k&&r[k])]);if(sig===hotSig)return;hotSig=sig;
  setHTML($('hotbar'),profile.hot.map((k,i)=>`<div class="hs${i===(profile.hotSel||0)?' on':''}${k?stackCls(r[k]):''}${invHold&&invHold.w==='H'&&invHold.i===i?' lift':''}" data-i="${i}" ${k?'draggable="true"':''} title="${k?INV.find(x=>x[0]===k)[1]+(r[k]>=1e3?' · '+fmt(r[k]):''):'Empty'}"><i>${i+1}</i>${k?ICON[k]||'•':''}${k&&r[k]>1?`<b>${stackTxt(r[k])}</b>`:''}</div>`).join(''));}
function hotSelect(i){profile.hotSel=i;hotSig='';renderHot();saveProfile();const k=profile.hot[i],el=$('hotbarName');el.textContent=k?INV.find(x=>x[0]===k)[1]+(k==='food'||foodPlate(k)?' · click to eat':''):'Empty hand';el.style.opacity=1;clearTimeout(hotSelect.t);hotSelect.t=setTimeout(()=>el.style.opacity=0,1200);}
/* using a tool you own picks its slot, so you see it in your hand */
function hotUse(k){const i=profile.hot.indexOf(k);if(i>=0&&i!==profile.hotSel)hotSelect(i);}
$('hotbar').addEventListener('click',e=>{const b=e.target.closest('.hs');if(!b)return;if(!$('inv').hidden)slotClick('H',+b.dataset.i);else hotSelect(+b.dataset.i);});
$('hotbar').addEventListener('contextmenu',e=>{e.preventDefault();const b=e.target.closest('.hs');if(!b)return;profile.hot[+b.dataset.i]=null;profile.hotSeen=HOT_ORDER.filter(k=>(profile.res[k]||0)>0);hotSig='';renderHot();saveProfile();});
const have=n=>Object.entries(n).every(([k,v])=>(profile.res[k]||0)>=v);
/* the bag: 8 rows of 6 slots under the hotbar. Everything you own that isn't on the hotbar sits in a slot; click (or drag) to move things between slots */
function bagSync(){const r=profile.res,h=profile.hot;let o=profile.bag;if(!Array.isArray(o)||o.length!==48)o=profile.bag=Array(48).fill(null);
  for(let i=0;i<48;i++){const k=o[i];if(k&&(!((r[k]||0)>0)||h.includes(k)))o[i]=null;}
  for(const[k]of INV){if((r[k]||0)>0&&!h.includes(k)&&!o.includes(k)){const i=o.indexOf(null);if(i>=0)o[i]=k;}}}
let invHold=null;
const nameOf=k=>INV.find(x=>x[0]===k)?.[1]||k;
/* sorting the bag: your own order (as you arranged it), most items first, or most valuable item first (an item's own
   worth, not the whole stack's: its credit value where it has one, otherwise 1). Ties keep your order. Sorting only
   changes what you see; your arrangement stays as it was */
const BAG_SORTS=[['mine','Your order'],['count','Most items'],['worth','Most worth']];
const ITEM_WORTH={};   // credit value of one of each inventory item, as they get one
const itemWorth=k=>ITEM_WORTH[k]??ITEM_BY[k]?.value??1;
function bagView(){const o=profile.bag,m=profile.bagSort||'mine';if(m==='mine')return o;const r=profile.res,ks=o.map((k,i)=>[k,i]).filter(x=>x[0]);
  ks.sort((a,b)=>(m==='count'?(r[b[0]]||0)-(r[a[0]]||0):itemWorth(b[0])-itemWorth(a[0]))||a[1]-b[1]);const v=ks.map(x=>x[0]);while(v.length<o.length)v.push(null);return v;}
function renderBag(){bagSync();const r=profile.res,V=bagView(),m=profile.bagSort||'mine';
  setHTML($('invBag'),`<div class="bagSort" role="group" aria-label="Sort the bag">${BAG_SORTS.map(([id,nm])=>`<button data-sort="${id}" class="${id===m?'on':''}" aria-pressed="${id===m}">${nm}</button>`).join('')}</div>`+V.map((k,i)=>`<div class="bs${k?stackCls(r[k]):''}${invHold&&invHold.w==='G'&&invHold.i===i?' lift':''}" data-w="G" data-i="${i}" ${k?`draggable="true" title="${esc(nameOf(k))}${r[k]>=1e3?' · '+fmt(r[k]):''}"`:''}>${k?`${ICON[k]||'•'}${r[k]>1?`<b>${stackTxt(r[k])}</b>`:''}`:''}</div>`).join(''));}
/* a bag slot as you see it (sorted or not) maps back onto your own arrangement */
const slotGet=(w,i)=>w==='H'?profile.hot[i]:bagView()[i],slotSet=(w,i,k)=>{if(w==='H'){profile.hot[i]=k;return;}
  if(!profile.bagSort||profile.bagSort==='mine'){profile.bag[i]=k;return;}
  const was=bagView()[i],j=was?profile.bag.indexOf(was):profile.bag.indexOf(null);if(j>=0)profile.bag[j]=k;};
function slotMove(a,b){if(a.w===b.w&&a.i===b.i)return;if(a.w==='G'&&b.w==='G'&&profile.bagSort&&profile.bagSort!=='mine'){toast('Switch to “Your order” to rearrange the bag');return;}const ka=slotGet(a.w,a.i),kb=slotGet(b.w,b.i);slotSet(b.w,b.i,ka);slotSet(a.w,a.i,kb);profile.hotSeen=HOT_ORDER.filter(k=>(profile.res[k]||0)>0);saveProfile();sfx('pick');}
function slotClick(w,i){if(!invHold){const k=slotGet(w,i);if(!k)return;invHold={w,i,k};const el=$('heldStack');el.innerHTML=`${ICON[k]||'•'}`;el.hidden=false;}
  else{slotMove(invHold,{w,i});invHold=null;$('heldStack').hidden=true;}hotSig='';renderHot();renderBag();}
$('invBag').addEventListener('click',e=>{const s=e.target.closest('[data-sort]');if(s){profile.bagSort=s.dataset.sort;saveProfile();renderBag();sfx('pick');return;}const b=e.target.closest('.bs');if(b)slotClick('G',+b.dataset.i);});
let slotDrag=null;
for(const host of[$('invBag'),$('hotbar')]){
  host.addEventListener('dragstart',e=>{const b=e.target.closest('.bs,.hs');if(!b)return;slotDrag={w:b.classList.contains('hs')?'H':'G',i:+b.dataset.i};e.dataTransfer.setData('text/plain','slot');e.dataTransfer.effectAllowed='move';});
  host.addEventListener('dragover',e=>{if(slotDrag&&e.target.closest('.bs,.hs'))e.preventDefault();});
  host.addEventListener('drop',e=>{e.preventDefault();const b=e.target.closest('.bs,.hs');if(!b||!slotDrag)return;slotMove(slotDrag,{w:b.classList.contains('hs')?'H':'G',i:+b.dataset.i});slotDrag=null;invHold=null;$('heldStack').hidden=true;hotSig='';renderHot();renderBag();});}
document.addEventListener('dragend',()=>{slotDrag=null;});
addEventListener('pointermove',e=>{if(invHold){const el=$('heldStack');el.style.left=e.clientX+'px';el.style.top=e.clientY+'px';}});
function renderInv(){if($('inv').hidden)return;hotSig='';renderHot();renderBag();
  craftGridRender();}
/* the inventory slides out like a drawer: the hotbar rises first and the rest follows from underneath it */
function openInv(){const el=$('inv');el.hidden=false;fpDrag=null;keys.clear();invaOpen();renderInv();showChar();renderInvMap();try{document.exitPointerLock();}catch(e){}}
function closeInv(){const cr=document.body.classList.contains('craftonly');document.body.classList.remove('craftonly');if($('custom').hidden===false)custClose(false);craftShow(null);dropHeldBack();invHold=null;$('heldStack').hidden=true;$('inv').hidden=true;document.body.classList.remove('invopen');if(!cr)invaClose();canvas.focus();}
$('bInv2').onclick=openInv;$('invX').onclick=closeInv;
/* the map in the inventory: drawn straight into the frame under its box (like the corner minimap), with you and your pins on top */
/* the wheel over it zooms (the user's wish): INVZ 1 = as it opens, up to 6 times nearer, out to the whole side of the planet */
let INVZ=1;function invMapSize(){const a=Math.min(R*1.05,30),b=Math.max(a,R*1.08);return Math.max(a/6,Math.min(b,a/INVZ));}
$('invMap').addEventListener('wheel',e=>{if(IVP.k)return;e.preventDefault();e.stopPropagation();const a=Math.min(R*1.05,30);INVZ=Math.max(a/Math.max(a,R*1.08),Math.min(6,INVZ*Math.pow(1.0016,-e.deltaY*(e.deltaMode===1?32:1))));},{passive:false});
function renderInvMap(){}
var INVRT={rt:null,q:null,s:null,c:null,n:0,at:0,key:'',cc:new THREE.Color()};
/* its picture brought up to date, w x h on the page */
function invMapPic(w,h){
  const P=fp?fp.p.clone():cam.f.clone().normalize(),fw=fp?mapUp().clone():basisAt(P)[0],sz=invMapSize();mapCam.left=-sz;mapCam.right=sz;mapCam.top=sz;mapCam.bottom=-sz;mapCam.far=R+60;/* the side you see, not through to the far one */mapCam.updateProjectionMatrix();
  mapCam.position.copy(P).multiplyScalar(R+40);mapCam.up.copy(fw);mapCam.lookAt(0,0,0);mapCam.updateMatrixWorld();
  /* into its own small picture, every 4th frame or when you zoom, then pasted into its box (as renderMap does). Never the world straight onto the
     screen: three.js then needs a second version of every material's shader (tone mapping and sRGB in it), so the first opening built the
     whole world's shaders again, and every frame after that switched each material to and fro */
  const M=INVRT,pr=renderer.getPixelRatio(),W0=Math.max(1,Math.round(w*pr)),H0=Math.max(1,Math.round(h*pr)),key=W0+'x'+H0+'|'+sz.toFixed(2)+'|'+R;
  if(!M.q){M.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}));M.q.frustumCulled=false;M.s=new THREE.Scene();M.s.add(M.q);M.c=new THREE.OrthographicCamera(-1,1,1,-1,0,1);}
  if(!M.rt||M.rt.width!==W0||M.rt.height!==H0){if(M.rt)M.rt.dispose();M.rt=new THREE.WebGLRenderTarget(W0,H0,{type:THREE.HalfFloatType,samples:4});M.q.material.map=M.rt.texture;M.q.material.needsUpdate=true;M.key='';}
  const ac=renderer.autoClear;
  if(M.key!==key||!M.at||performance.now()-M.at>1000||++M.n>=4){M.key=key;M.n=0;M.at=performance.now();
    const cv=clouds.visible,av=atmo.visible,pv=pinG.visible,bg=scene.background,sg=sunGlow.visible,sb=sunBall.visible,ca=renderer.getClearAlpha(),prev=renderer.getRenderTarget(),hid=[];renderer.getClearColor(M.cc);
    clouds.visible=atmo.visible=pinG.visible=sunGlow.visible=sunBall.visible=false;scene.background=null;/* only the planet itself: no square of sky round it */
    for(const m of(typeof minis!=='undefined'?minis.values():[])){if(m.g.visible){m.g.visible=false;hid.push(m.g);}}
    renderer.setRenderTarget(M.rt);renderer.setClearColor(0x000000,0);renderer.autoClear=true;
    try{renderer.render(scene,mapCam);}finally{renderer.setRenderTarget(prev);renderer.setClearColor(M.cc,ca);renderer.autoClear=ac;scene.background=bg;sunGlow.visible=sg;sunBall.visible=sb;clouds.visible=cv;atmo.visible=av;pinG.visible=pv;hid.forEach(g=>g.visible=true);}}}
/* the first look at a whole side of a world sends all that stands there to the graphics card: done beforehand (12z4, invWarmTick) */
function invMapWarm(){const el=$('inv');if(!el.hidden)return;el.hidden=false;const r=$('invMap').getBoundingClientRect();el.hidden=true;if(r.width<20)return;invMapPic(r.width-4,r.height-4);}
function invMapFrame(){if($('inv').hidden||!document.body.classList.contains('invopen'))return;if(IVP.k){ivpFrame();return;}{/* the planet's name above its map (the user's wish) */mapNameSet($('invWorld'));}const el=$('invMap'),r=el.getBoundingClientRect(),bw=2,w=r.width-2*bw,h=r.height-2*bw;if(w<20||r.bottom>innerHeight+5)return;
  const ac=renderer.autoClear;invMapPic(w,h);const M=INVRT,P=fp?fp.p:cam.f.clone().normalize();
  const x=r.left+bw,y=innerHeight-(r.top+bw)-h;renderer.autoClear=false;renderer.setScissorTest(true);renderer.setScissor(x,y,w,h);renderer.setViewport(x,y,w,h);renderer.render(M.s,M.c);
  renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.autoClear=ac;
  const c=$('invMapPins'),W=c.width,H=c.height,ctx=c.getContext('2d');ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(W/2,H/2);if(fp)ctx.rotate(mapUp.a||0);ctx.fillStyle='#fff';ctx.strokeStyle='#0b1220';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(10,10);ctx.lineTo(0,5);ctx.lineTo(-10,10);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();
  for(const q of pinList()){const d=new V3(...q.p).normalize();if(d.dot(P)<.2)continue;const v=d.clone().multiplyScalar(R).project(mapCam);if(Math.abs(v.x)>1||Math.abs(v.y)>1)continue;ctx.font='22px "Orbit Icons",system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(q.icon||'📍',(v.x+1)/2*W,(1-v.y)/2*H);}}
/* customizing: the character stands right there and every change shows on it at once; Confirm keeps it, Cancel puts it back */
let custSnap=null;
function custOpen(){custSnap={...TOON.cfg};$('cuCtl').innerHTML=$('charSet').innerHTML.replace(/<p class="mnote">[\s\S]*?<\/p>/,'');$('cuPrev').appendChild($('charCv'));$('custom').hidden=false;custMark();}
function custMark(){$('cuCtl').querySelectorAll('.lookrow').forEach(r=>{const k=r.dataset.look;r.querySelectorAll('button').forEach(b=>b.classList.toggle('on',TOON.cfg[k]===b.dataset.v));});lookGroups($('cuCtl'));}
function custRefresh(){if(TOON.inv){TOON.inv.root.removeFromParent();TOON.inv=null;}}
function custClose(ok,stay){if(!ok&&custSnap)Object.assign(TOON.cfg,custSnap);custSnap=null;$('charHome').appendChild($('charCv'));$('custom').hidden=true;custRefresh();if(ok){saveLook();if(!stay)toast('Looking good!',true);}renderLook();
  if(!stay){CUST.menu=0;custTabs();if(intro&&intro.menu){$('title').hidden=false;$('tiChar').focus();}}}
/* the main menu's Customization: two tabs, your character and your rocket (the rocket screen's customizer, 12k2, with its turning preview).
   Changing tab keeps what you did on the tab you leave */
var CUST={menu:0};
function custTabs(){const on=!!CUST.menu;document.querySelectorAll('.cuTabs').forEach(t=>t.hidden=!on);$('custom').classList.toggle('big',on);$('cuTitle').textContent=on?'Customization':'Customize your character';}
function custTab(t){if(t==='rocket'){if($('custom').hidden)return;custClose(true,true);rkcOpen({menu:1});}
  else{if(typeof RKC==='undefined'||!RKC.el||RKC.el.hidden)return;rkcSave(true);rkcClose();custOpen();showChar();}
  document.querySelectorAll('.cuTabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));}
document.addEventListener('click',e=>{const b=e.target.closest('.cuTabs button');if(b&&!b.classList.contains('on'))custTab(b.dataset.tab);});
$('custBtn').onclick=custOpen;$('cuOk').onclick=()=>custClose(true);$('cuCancel').onclick=()=>custClose(false);
$('cuCtl').addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b)return;const k=b.closest('.lookrow').dataset.look;TOON.cfg[k]=b.dataset.v;custMark();custRefresh();sfx('pick');if(k==='dj')charDjPreview();});
function craftDo(c){if(!c||craftLocked(c)||!have(c.need))return;if(c.one&&(profile.res[c.id]||0)>0){toast('You already have a '+c.name.toLowerCase());return;}if(c.id==='drill')profile.drillMade=1;
  for(const[k,v]of Object.entries(c.need))profile.res[k]-=v;saveProfile();
  const done=()=>{if(c.store){state.storage[c.id]=(state.storage[c.id]||0)+1;save();renderInv();try{renderTray();}catch(e){}toast(`${c.name} crafted · it's in Storage in the build menu (B)`,true);return;}profile.res[c.id]=(profile.res[c.id]||0)+(c.n||1);saveProfile();renderInv();toast(`${c.name} crafted`,true);};
  if(c.id==='rope'||c.store||c.quick||c.id==='hoverboard')done();else playCraft(c.id,done);}
/* the crafting animation: stick and rock come together, then rope winds round the joint */
let craftR=null;
function playCraft(kind,done){
  $('craft').hidden=false;$('craftT').textContent='';
  if(!craftR){try{craftR=new THREE.WebGLRenderer({canvas:$('craftCv'),antialias:true,alpha:true});craftR.setPixelRatio(Math.min(devicePixelRatio,2));craftR.setSize(360,270,false);}catch(e){$('craft').hidden=true;return done();}}
  if(tkCraft(kind))return craftAxe(done,kind);   /* every tool: 13zx-tools6. What's below is no longer used */
  const sc=new THREE.Scene();sc.add(new THREE.AmbientLight(0xffffff,1.3));const dl=new THREE.DirectionalLight(0xffffff,2.2);dl.position.set(2,3,4);sc.add(dl);
  const cm=new THREE.PerspectiveCamera(35,360/270,.1,50);cm.position.set(0,.2,4.2);cm.lookAt(0,.2,0);
  const tool=new THREE.Group();sc.add(tool);
  const stick=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,1.8,10),mat(0x8a5a32));tool.add(stick);
  const rockM=rockMat,head=new THREE.Group();tool.add(head);
  if(kind==='axe'){const b=new THREE.Mesh(rockGeo(.28,1),rockM);b.scale.set(1.5,1,.5);b.position.x=.22;head.add(b);}
  else if(kind==='hammer'){const b=new THREE.Mesh(new THREE.BoxGeometry(.62,.3,.3),rockM);head.add(b);}
  else if(kind==='hoe'){const b=new THREE.Mesh(new THREE.BoxGeometry(.5,.08,.34),mat(0x9a948a));b.position.set(.22,0,.12);head.add(b);}
  else if(kind==='spear'){const b=new THREE.Mesh(rockGeo(.14,3),rockM);b.scale.set(.85,2.6,.45);b.position.y=.3;head.add(b);stick.scale.y=1.25;stick.position.y=-.2;}
  else{for(const sx of[-1,1]){const c=new THREE.Mesh(new THREE.ConeGeometry(.12,.62,6),mat(0x9a948a));c.rotation.z=-sx*Math.PI/2;c.position.x=sx*.33;head.add(c);}const m=new THREE.Mesh(rockGeo(.15,2),rockM);head.add(m);}
  const turns=6,curve=new THREE.CatmullRomCurve3(Array.from({length:turns*16+1},(_,i)=>{const a=i/16*Math.PI*2,y=.62+(i/(turns*16))*.36-.18;return new V3(Math.cos(a)*.13,y,Math.sin(a)*.13);}));
  const rope=new THREE.Mesh(new THREE.TubeGeometry(curve,turns*40,.028,6),mat(0xb89a5a));tool.add(rope);const total=rope.geometry.index.count;rope.geometry.setDrawRange(0,0);
  let t=0,last=performance.now();
  const step=()=>{const now=performance.now();t+=(now-last)/1000;last=now;
    const k1=Math.min(1,t/.9),e=1-Math.pow(1-k1,3);stick.position.set(-2.2*(1-e),kind==='spear'?-.2:0,0);head.position.set(2.4*(1-e),.8,0);head.rotation.y=(1-e)*2;
    const k2=Math.max(0,Math.min(1,(t-1)/1.8));rope.geometry.setDrawRange(0,Math.floor(total*k2/6)*6);
    tool.rotation.y=Math.sin(t*1.2)*.5;tool.rotation.z=.25;
    if(t>1&&t<2.8)$('craftT').textContent='Wrapping the rope…';
    if(t>=2.8){const k3=Math.min(1,(t-2.8)/.35);tool.scale.setScalar(1+.15*Math.sin(k3*Math.PI));$('craftT').textContent=({axe:'Axe',pickaxe:'Pickaxe',hammer:'Hammer',spear:'Spear',hoe:'Hoe'})[kind]+' crafted!';}
    craftR.render(sc,cm);
    if(t<4)requestAnimationFrame(step);else{$('craft').hidden=true;sc.traverse(o=>{if(o.isMesh){o.geometry.dispose();}});done();}};
  requestAnimationFrame(step);
}
/* loose sticks and small rocks next to the trees and boulders; picked ones turn up again after a while */
function genLoose(st){if(noNature(st)){st.loose=1;return;}const R0=(st.size||20)/2,keepR=R;R=R0;let n=0;
  try{for(const it of Object.values(st.items).filter(x=>x.type==='pine'||x.type==='boulder')){const base=new V3(...it.p),cnt=1+(Math.random()<.5?1:0);
    for(let q=0;q<cnt;q++){const t=new V3().randomDirection();t.addScaledVector(base,-t.dot(base)).normalize();const d=base.clone().applyAxisAngle(new V3().crossVectors(base,t).normalize(),(1.1+Math.random()*.8)/R0);
      if(waterDist(d,st.water)<.3)continue;const f=new V3().randomDirection();f.addScaledVector(d,-f.dot(d)).normalize();
      st.items['x'+Date.now().toString(36)+(n++)]={type:it.type==='pine'?'stick':'pebble',p:d.toArray(),f:f.toArray(),t0:Date.now()-1e7};}}
  }finally{R=keepR;}st.loose=1;}

/* ---------- first-time intro: an asteroid hits your rocket, it crashes into the water and bobs back up ---------- */
let intro=null;
const RK_S=[1,1,1];const rkClone=m=>{const c=m.clone(true);c.scale.set(...RK_S);try{realGlass(c);}catch(e){}return c;};
function rocketModel(kind='junk'){const g=new THREE.Group();g.userData.rk=kind;useModel('rocket_'+kind,m=>{if(g.userData.rk===kind)g.add(rkClone(m));});return g;}
/* the title screen's rocket and the landing after Play: your own rocket, as you've customized it (myRocket in 12k2) */
function swapMyRocket(g){g.userData.rk='mine';for(const c of[...g.children])if(!c.userData.keep)g.remove(c);try{g.add(myRocket());}catch(e){swapRocket(g,rkFixedKind());}}
function swapRocket(g,kind){g.userData.rk=kind;for(const c of[...g.children])if(!c.userData.keep)g.remove(c);useModel('rocket_'+kind,m=>{if(g.userData.rk===kind)g.add(rkClone(m));});}
function farthestWater(){let best=null,bd=0;for(const d of FIB){const w=waterDist(d);if(w<bd){bd=w;best=d;}}return best;}
function startIntro(){
  let P=farthestWater();if(!P){if(!profile.introDone){profile.introDone=1;saveProfile();return;}
    /* a world with no water (the market planet): the title rocket hovers a quarter of the way round from where you parked */
    const W=wreckInfo(),c=W?W.P.clone().normalize():new V3(0,1,0);P=c.clone().applyAxisAngle(basisAt(c)[0],Math.PI/2).normalize();}
  closePop();deselectLot();setTool('look');if(fp)exitFP();if(lvl)setLvl(0,true);
  const e=basisAt(P),g=new THREE.Group(),rk=rocketModel('intact'),flame=new THREE.Mesh(CONE,addM(0xff8a2a,2.2));flame.scale.set(.26,.8,.26);flame.rotation.x=Math.PI;flame.position.y=-.38;rk.add(flame);rk.position.y=-.85;g.add(rk);scene.add(g);
  const ast=new THREE.Mesh(new THREE.IcosahedronGeometry(1.6,0),new THREE.MeshStandardMaterial({color:0x6a625a,roughness:1,flatShading:true}));scene.add(ast);
  const C=P.clone().multiplyScalar(R*3.2).addScaledVector(e[0],R*1.2),S0=C.clone().addScaledVector(e[0],-R*3).addScaledVector(e[1],R*.8),A0=C.clone().addScaledVector(e[0],R*2.5).addScaledVector(e[1],-R*1.5);
  const fx=new THREE.Group();scene.add(fx);intro={t:0,P,e,g,rk,flame,ast,C,S0,A0,fx,parts:[],end:P.clone().multiplyScalar(R)};
  document.body.classList.add('intro');intro.first=!profile.introDone;}
function puff(pos,col,sz,vel,life,grav){const m=new THREE.Mesh(SPH,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.85,depthWrite:false}));m.position.copy(pos);m.scale.setScalar(sz);intro.fx.add(m);intro.parts.push({m,vel:vel||new V3(),life,age:0,sz,grav});}
function introPuffs(I,dt){for(const p of I.parts){p.age+=dt;if(p.grav)p.vel.addScaledVector(p.m.position.clone().normalize(),-9.8*dt);p.m.position.addScaledVector(p.vel,dt);p.vel.multiplyScalar(p.grav?1:.96);
    const f=p.age/p.life;if(p.op){/* the opening film's inked smoke: swells, then shrinks away */const e=Math.min(1,p.age/.12),q=p.bang?(f<.7?1+.12*Math.sin(p.age*60):(1-f)/.3):(1+f*.9)*(1-f*f*f);p.m.scale.setScalar(Math.max(.001,p.sz*e*q));if(!p.bang)p.m.material.rotation+=p.w*dt;continue;}p.m.scale.setScalar(p.sz*(p.grav?1:1+f*2.5));p.m.material.opacity=.85*(1-f);}
  for(const p of I.parts.filter(p=>p.age>=p.life)){I.fx.remove(p.m);p.m.material.dispose();}I.parts=I.parts.filter(p=>p.age<p.life);}
const bez=(a,b,c,t)=>a.clone().multiplyScalar((1-t)*(1-t)).addScaledVector(b,2*t*(1-t)).addScaledVector(c,t*t);
function introUpdate(dt){
  const I=intro;I.t+=dt;const t=I.t,P=I.P,end=I.end,Y=new V3(0,1,0);let rp,look,camPos,cap;
  const hold=I.land&&titleHold(I.land);if(hold){I.land.hold=(I.land.hold||0)+dt;I.land.p0.copy(I.g.position);I.land.q0.copy(I.g.quaternion);}/* not all is ready yet: it flies on for a moment (13pa) */
  if(I.land&&!hold){/* Play: the menu rocket flies down and lands where you left it */const L=I.land,W=L.W,lt=(L.t+=dt),hid=(()=>{const o=objs.items.get(W.k);if(o){W.o=o;o.visible=false;}})(),base=W.P.clone().multiplyScalar(R),qEnd=poseAt(W.P,W.f),above=W.P.clone().multiplyScalar(R+7),side=basisAt(W.P)[0];
    /* the way down: round the planet if the landing spot is on its far side, never through it (12l) */
    if(!L.path){const o0=keepOut(new V3(),R);L.path=safePath(L.p0,above,[o0],null,o0);L.T=Math.max(2.4,Math.min(6,L.path.getLength()/38));}const T1=L.T;
    if(lt<T1){const e=sst(0,T1,lt),k2=Math.min(1,e+.004);rp=L.path.getPointAt(e);const tan=L.path.getPointAt(k2).sub(rp);
      const qT=tan.lengthSq()>1e-8?new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),tan.normalize()):qEnd;I.g.quaternion.copy(L.q0.clone().slerp(qT,sst(0,.25*T1,lt)).slerp(qEnd,sst(.7*T1,T1,lt)));I.flame.scale.y=.9+Math.random()*.6;L.tan=tan;
      if(Math.random()<.7)puff(rp.clone().addScaledVector(W.P,-.4),0xffb060,.22,null,.4);}
    else if(lt<T1+2.2){const k=(lt-T1)/2.2,e=1-(1-k)*(1-k);rp=above.clone().lerp(base,e);I.g.quaternion.copy(qEnd);I.flame.scale.y=1.2+Math.random()*.9;
      if(k>.55&&Math.random()<.9){const tv=new V3().randomDirection();tv.addScaledVector(W.P,-tv.dot(W.P)).normalize();puff(base.clone().addScaledVector(W.P,.1),0xd8cbb4,.25+Math.random()*.2,tv.multiplyScalar(2+Math.random()*2.5),1.1);}
      if(k>.95)once_(L,'thud',()=>{try{noise(.25,400,1,.2,'lowpass');}catch(e){}});}
    else{rp=base;I.g.quaternion.copy(qEnd);I.flame.visible=false;if(lt>T1+2.9){finishLanding();return rp.clone();}}
    cap='';camPos=base.clone().addScaledVector(side,8.5).addScaledVector(W.P,3.6);look=rp.clone().addScaledVector(W.P,1.2);
    /* on the way, the camera follows the rocket from behind and above, then settles on the landing spot; never inside the planet */
    if(lt<T1&&L.tan){const up=rp.clone().normalize(),ch=camOutside(rp.clone().addScaledVector(L.tan.clone().normalize(),-9).addScaledVector(up,4),[[new V3(),R+3]]),w=sst(.55*T1,T1,lt);camPos=ch.lerp(camPos,w);}
    camOutside(camPos,[[new V3(),R+1.5]]);}
  else if(I.takeoff){/* Main menu: you're in, the rocket rumbles and blasts off into space */const K=I.takeoff,W=K.W,kt=(K.t+=dt),base=W.P.clone().multiplyScalar(R),side=basisAt(W.P)[0];I.g.quaternion.copy(K.q0);
    if(kt<.9){rp=base.clone().addScaledVector(side,(Math.random()-.5)*.05*kt);I.flame.visible=true;I.flame.scale.y=.4+kt+Math.random()*.4;
      if(Math.random()<.9){const tv=new V3().randomDirection();tv.addScaledVector(W.P,-tv.dot(W.P)).normalize();puff(base.clone().addScaledVector(W.P,.15),0xd8cbb4,.3+Math.random()*.25,tv.multiplyScalar(1.5+Math.random()*2),1.3);}
      once_(K,'rumble',()=>{try{rengIgnite();rengSet(.45,.4);}catch(e){}});}
    else{const s2=kt-.9,h=2.2*s2*s2*s2+3*s2*s2,drift=.35*s2*s2;rp=base.clone().addScaledVector(W.P,h).addScaledVector(K.dir,drift);
      const vel=W.P.clone().multiplyScalar(6.6*s2*s2+6*s2).addScaledVector(K.dir,.7*s2).normalize();I.g.quaternion.setFromUnitVectors(new V3(0,1,0),vel);K.vel=vel;
      I.flame.scale.y=1.6+Math.random()*1.2;if(Math.random()<.95)puff(rp.clone().addScaledVector(vel,-.6),Math.random()<.5?0xffb060:0x9a9a9a,.3+s2*.1,vel.clone().multiplyScalar(-2),1.2);
      once_(K,'roar',()=>{try{rengSet(1,.6);}catch(e){}});
      if(kt>3.6){/* high above the planet: it becomes the menu's cruising rocket */try{rengStop(2.5);}catch(e){}I.takeoff=null;I.menu=true;I.t=0;I.S0=rp.clone();I.C=rp.clone().addScaledVector(K.vel,R*3);
        document.body.classList.remove('rkTrans');$('title').hidden=false;document.body.classList.add('title');setTimeout(()=>$('tiPlay').focus(),50);}}
    cap='';const climb=Math.min(1,Math.max(0,kt-.9)/2.7);camPos=base.clone().addScaledVector(side,9-3*climb).addScaledVector(W.P,3+rp.distanceTo(base)*.55);look=rp.clone();}
  else if(I.menu||hold){if(!I.first){const w=wreckInfo();if(w)w.o.visible=false;}/* title menu: the rocket cruising through deep space, seen from the planet side so only stars are behind it */
    const dv=I.C.clone().sub(I.S0).normalize(),rad=I.S0.clone().normalize(),side=new V3().crossVectors(rad,dv).normalize();
    rp=I.S0.clone().addScaledVector(rad,Math.sin(t*.9)*.12);I.g.quaternion.setFromUnitVectors(Y,dv);I.g.rotateY(t*.35);
    if(Math.random()<.8)puff(rp.clone().addScaledVector(dv,-1.5),Math.random()<.5?0xffb060:0xff7a2a,.18+Math.random()*.1,dv.clone().multiplyScalar(-6-Math.random()*3),.7);
    I.flame.scale.y=.7+Math.random()*.6;cap='';const a=t*.08;
    camPos=rp.clone().addScaledVector(rad,-3.2).addScaledVector(side,Math.cos(a)*6.5).addScaledVector(dv,Math.sin(a)*3+1.2);look=rp.clone().addScaledVector(side,-1.6);galStep(dt,camPos,look,rad);}
  else return openingUpdate(I,dt);   /* the first landing: the opening film (13jb) */
  I.g.position.copy(rp);
  introPuffs(I,dt);
  $('introCap').textContent=cap;I.cp=I.cp?I.cp.lerp(camPos,Math.min(1,dt*2.2)):camPos.clone();I.lk=I.lk?I.lk.lerp(look,Math.min(1,dt*4)):look.clone();
  camera.position.copy(I.cp);camera.up.copy(I.cp.clone().normalize());camera.lookAt(I.lk);return I.lk.clone();}
function once_(o,k,f){o.snd=o.snd||{};if(!o.snd[k]){o.snd[k]=1;f();}}
function poseAt(P,f){const up=P.clone().normalize(),z=f.clone().addScaledVector(up,-f.dot(up)).normalize(),x=new V3().crossVectors(up,z);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,up,z));}
/* your rocket in this world, where it stands */
function wreckInfo(){if(!state)return null;const k=Object.keys(state.items).find(k=>state.items[k].type==='wreck');if(!k)return null;const rec=state.items[k],o=objs.items.get(k);if(!o||rec.away)return null;
  return{k,rec,o,P:new V3(...rec.p).normalize(),f:new V3(...rec.f),kind:(rec.land||rec.float)?rkFixedKind():'junk',ly:rec.float?-.2:.33,ok:!!(rec.land||rec.float)};}
function finishLanding(){const I=intro;if(!I)return;const W=I.land.W;W.o=objs.items.get(W.k)||W.o;const cp=camera.position.clone(),cq=camera.quaternion.clone();
  scene.remove(I.g,I.ast,I.fx);I.parts.forEach(p=>p.m.material.dispose());intro=null;document.body.classList.remove('intro','rkTrans');W.o.visible=true;
  /* hand over to the normal view, gliding from where the landing camera was */
  cam.f.copy(W.P);cam.t.copy(basisAt(W.P)[0]);cam.dist=18;cam.pitch=.82;
  /* straight into the world: you're standing in front of your rocket, looking at it */
  let spot=W.P;const mdl=W.o.getObjectByName('Hull')?.parent;if(mdl){mdl.updateMatrixWorld(true);const win=mdl.localToWorld(GLASS_C.clone()),N=mdl.localToWorld(GLASS_C.clone().add(new V3(0,0,1))).sub(win).normalize();spot=win.clone().addScaledVector(N,2.6).normalize();}
  else spot=W.P.clone().applyAxisAngle(basisAt(W.P)[1],2.6/R);
  if(waterDist(spot)<.3){const s=nearestShore(spot,1);if(s)spot=s;}
  enterFP(spot,W.P.clone().multiplyScalar(R+1.2));
  /* you climb out of the window (seen from outside), then the camera glides into your eyes */
  if(mdl&&TOON.tpl)startClimbOut(mdl);else camBlendFrom(cp,cq,1.4,W.P.clone().multiplyScalar(R+1.2));}
function endIntro(o={}){if(!intro)return;const I=intro;openingFree(I);scene.remove(I.g,I.ast,I.fx);I.parts.forEach(p=>p.m.material.dispose());intro=null;document.body.classList.remove('intro');
  profile.introDone=1;saveProfile();
  if(!Object.values(state.items).some(x=>x.type==='wreck')){state.items.wreck={type:'wreck',p:I.P.toArray(),f:(o.f||I.e[0]).toArray()};addObj('items','wreck',state.items.wreck);save();}
  const w=Object.values(state.items).find(x=>x.type==='wreck'),wp=w?new V3(...w.p):I.P,shore=nearestShore(wp,1)||wp;
  let tg=shore.clone().sub(wp);tg.addScaledVector(wp,-tg.dot(wp));if(tg.lengthSq()<1e-9)tg=basisAt(wp)[0];tg.normalize();
  const spawn=wp.clone().applyAxisAngle(new V3().crossVectors(wp,tg).normalize(),2/R);enterFP(spawn,shore);
  if(!o.quiet)openingHint();}
$('introSkip').onclick=()=>endIntro();
/* ---------- title menu: Play, Settings, Character customization, Credits ---------- */
function startTitle(){if(BLT.st!==state||!BLT.walk){if(!BLT.prev)titleWalk();rebuild();}/* made ready for walking now, not when you land (BLT, 04) */startIntro();if(intro){intro.menu=true;intro.ast.visible=false;if(!intro.first){const W=wreckInfo();if(W&&W.ok){intro.flame.userData.keep=1;swapMyRocket(intro.rk);}}}document.body.classList.add('title');$('title').hidden=false;setTimeout(()=>$('tiPlay').focus(),50);}
function playFromTitle(){$('title').hidden=true;document.body.classList.remove('title');tiCredClose();
  if(!intro){if(!fp)enterFP();return;}
  if(intro.first){intro.menu=false;intro.t=0;intro.ast.visible=true;return;}/* first landing: the asteroid hits and the crash plays on */
  const I=intro;let W=wreckInfo();
  if(W&&(W.rec.float||waterDist(W.P)<.6)){/* only the very first landing ends in the water */const d=drySpot(state,W.P);W.rec.p=d.toArray();W.rec.land=1;delete W.rec.float;W.rec.f=basisAt(d)[0].toArray();save();rebuild();W=wreckInfo();}
  if(W&&W.ok&&rkparkMine(state)){removeObj('items',W.k);addObj('items',W.k,state.items[W.k]);save();W=wreckInfo();}   /* the rocket parking lot (12q3) */
  if(W&&W.ok){I.menu=false;cam.f.copy(W.P);/* the grass grows where you'll land */document.body.classList.add('rkTrans');I.land={t:0,W,p0:I.g.position.clone(),q0:I.g.quaternion.clone()};I.rk.position.y=W.ly;I.flame.visible=true;W.o.visible=false;return;}
  scene.remove(I.g,I.ast,I.fx);I.parts.forEach(p=>p.m.material.dispose());intro=null;document.body.classList.remove('intro');enterFP();}
/* Esc menu → Main menu: you dash into the rocket, it takes off and becomes the menu's rocket */
function goMainMenu(){landFinish();closeMenu();const W=wreckInfo();if(fp&&fp.inRocket)exitRocket();
  if(!W||!W.ok){if(fp)exitFP();startTitle();return;}
  if(fp&&TOON.tpl&&!fp.dive){const mdl=W.o.getObjectByName('Hull')?.parent;if(mdl){mdl.updateMatrixWorld(true);const win=mdl.localToWorld(GLASS_C.clone()),N=mdl.localToWorld(GLASS_C.clone().add(new V3(0,0,1))).sub(win).normalize();
      const spot=win.clone().addScaledVector(N,2.4).normalize();fp.p.copy(spot);fp.y=null;fp.vy=0;const to=W.P.clone().sub(spot);to.addScaledVector(spot,-to.dot(spot));fp.f.copy(to.normalize());
      enterRocket({fast:true,then:()=>takeoff(W)});return;}}
  takeoff(W);}
function takeoff(W){if(fp)exitFP(true);const cp=camera.position.clone();startIntro();const I=intro;if(!I)return startTitle();
  I.flame.userData.keep=1;swapMyRocket(I.rk);I.rk.position.y=W.ly;I.ast.visible=false;W.o.visible=false;
  I.g.position.copy(W.P.clone().multiplyScalar(R));const q0=poseAt(W.P,W.f);I.g.quaternion.copy(q0);I.cp=cp;
  I.takeoff={t:0,W,q0,dir:basisAt(W.P)[1].clone()};document.body.classList.add('rkTrans');$('introCap').textContent='';}
$('mainMenu').onclick=goMainMenu;
function tiCredOpen(){const r=$('tiCredits').querySelector('.tiRoll');r.style.animation='none';void r.offsetWidth;r.style.animation='';$('tiCredits').hidden=false;}
function tiCredClose(){$('tiCredits').hidden=true;if(!$('title').hidden)$('tiPlay').focus();}
$('tiPlay').onclick=playFromTitle;$('tiSet').onclick=()=>{$('title').hidden=true;openMenu('set');$('menuX').textContent='Back';$('unstuck').hidden=true;$('mainMenu').hidden=true;};$('tiChar').onclick=()=>{$('title').hidden=true;CUST.menu=1;custTabs();document.querySelectorAll('.cuTabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab==='char'));custOpen();showChar();};$('tiCred').onclick=tiCredOpen;
/* Quit: save everything, then close. A web page may only close a window it opened itself, so when the browser refuses
   (it usually does), the game shuts down behind a goodbye screen instead: sound off, nothing drawn, ready to close the tab */
$('tiQuit').onclick=()=>{try{flush();saveProfile();}catch(e){}try{if(masterGain)masterGain.gain.value=0;}catch(e){}
  try{window.close();}catch(e){}setTimeout(()=>{$('quitScr').hidden=false;document.body.classList.add('quit');},150);};
$('quitBack').onclick=()=>{$('quitScr').hidden=true;document.body.classList.remove('quit');try{setVols();}catch(e){}};
$('tiCredits').onclick=tiCredClose;$('tiCredits').querySelector('.tiRoll').addEventListener('animationend',tiCredClose);
