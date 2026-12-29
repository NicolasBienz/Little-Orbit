/* ---------- the factory (Factory skill tree f6, f7): what can be made, and the machines ----------
   This file: the goods (FAC_GOODS), the recipes (FAC_RECIPES the Fabricator's, COMB_RECIPES the Combiner's), the machines (facItem: Loader, Sell box, Storage box, Fabricator, Combiner; models from
   blender/machines/make_factory.py), the skills, the little shapes that ride the belts, and the panel you open at a machine (facNear, facTip, facOpen).
   12zt1: belts as runs (their path and their drawing) · 12zt1b: splitters, mergers, lifts, the Container, what meets what, and how it all runs · 12zt1c: laying and changing them.
   Machines take things in on any side, or from above; the Fabricator and the Combiner put what they make out where a belt starts at them. The Combiner (the user's wish) has a mouth on its left and one on its
   right side, at the middle: two belts bring two different materials, any way round. Metal (iron ore) and plastic (food) come from the Fabricator.
   A fabricator keeps its recipe in rec.recipe, a loader what it loads in rec.res, a smart splitter its choices in rec.fl (left, ahead, right), a merger the side that goes first in rec.pr ---------- */
var FAC={nodes:new Map(),rt:new Map(),t:0,idx:0,inst:{},dirty:true,gain:new Map(),saveT:0};
const FAC_S=2/3,FAC_H=1/3,FAC_Y=.3,FAC_SPEED=.85,FAC_GAP=.24,FAC_E=.7;/* FAC_E: how high a ramp climbs */
const FAC_D=[[0,1],[1,0],[0,-1],[-1,0]];
/* products: name, icon, credit worth, colour and shape of the little thing riding the belt */
var FAC_GOODS={wood:{n:'Wood',w:1,c:0x8a5a33,sh:'log'},stone:{n:'Stone',w:1,c:0x8f8a84,sh:'rock'},food:{n:'Food',w:1,c:0xd9472b,sh:'ball'},iron:{n:'Iron ore',w:0,c:0x9a6248,sh:'rock'},
  planks:{n:'Planks',w:3,c:0xd9a35e,sh:'plank'},bricks:{n:'Bricks',w:6,c:0xc24a32,sh:'brick'},bolts:{n:'Bolts',w:3,c:0xb8c0c8,sh:'bolt'},
  glass:{n:'Glass',w:10,c:0x9fd8f0,sh:'pane'},metal:{n:'Metal',w:8,c:0x9fb0c4,sh:'ingot'},plastic:{n:'Plastic',w:5,c:0x2fc0b0,sh:'pellet'},chips:{n:'Chips',w:40,c:0x3f9a5a,sh:'chip'},
  toys:{n:'Toys',w:22,c:0xffc93a,sh:'duck'},chairs:{n:'Chairs',w:26,c:0xc07a3e,sh:'chair'},lamps:{n:'Light bulbs',w:34,c:0xffe58a,sh:'bulb'},motors:{n:'Motors',w:36,c:0xd9662b,sh:'motor'},robots:{n:'Robots',w:110,c:0x58a8e8,sh:'robot'}};
var FAC_RECIPES=[{id:'planks',name:'Planks',need:{wood:1},n:2,time:2,note:'1 wood → 2 planks'},
  {id:'bricks',name:'Bricks',need:{stone:2},n:1,time:2.5,note:'2 stone → 1 brick'},
  {id:'bolts',name:'Bolts',need:{stone:1},n:2,time:2,note:'1 stone → 2 bolts'},
  {id:'glass',name:'Glass',need:{stone:3},n:1,time:3,note:'3 stone → 1 glass'},
  {id:'metal',name:'Metal',need:{iron:1},n:2,time:2.5,note:'1 iron ore → 2 metal'},
  {id:'plastic',name:'Plastic',need:{food:3},n:1,time:2,note:'3 food → 1 plastic'},
  {id:'chips',name:'Chips',need:{glass:1,bolts:2},n:1,time:4,note:'1 glass + 2 bolts → 1 chip'}];
/* the Combiner's: always two different materials, one belt each */
var COMB_RECIPES=[{id:'chips',name:'Chips',need:{metal:1,plastic:1},n:1,time:3},{id:'toys',name:'Toys',need:{plastic:2,planks:1},n:1,time:3},{id:'chairs',name:'Chairs',need:{planks:2,bolts:2},n:1,time:3},
  {id:'lamps',name:'Light bulbs',need:{glass:1,metal:1},n:1,time:3},{id:'motors',name:'Motors',need:{metal:2,bolts:2},n:1,time:4},{id:'robots',name:'Robots',need:{chips:1,motors:1},n:1,time:6}];
const FAC_REC_BY={},COMB_BY={};FAC_RECIPES.forEach(r=>FAC_REC_BY[r.id]=r);COMB_RECIPES.forEach(r=>COMB_BY[r.id]=r);
/* every kind of machine that makes something: L its recipes (r.g = the good that comes out, else its id; r.ok() may it be chosen yet), by them by id. A new one: a row here, facItem or beltItem with fac:its kind.
   Kinds that do something else have a row in FAC_HOOK: {src:1 belts may start at it, take(M,t,does,f) as facTake, step(N,R,dt,give), cargo(N) back to the bag}. facRate(N) = how fast it works (1; 0 stands still), facPrice(t,N) what a Sell box pays,
   facEv(what,N,good,n): 'made' 'used' 'sold' 'store' 'load' are told to it, if there is one (13r4) */
var FAC_KINDS={fab:{L:FAC_RECIPES,by:FAC_REC_BY},comb:{L:COMB_RECIPES,by:COMB_BY}},FAC_HOOK={},facEv=null,facRate=N=>1,facPrice=(t,N)=>FAC_GOODS[t]?.w||itemWorth(t);
const facMakes=k=>!!FAC_KINDS[k],facGood=r=>r.g||r.id,facRec=(kind,rec)=>{const K=FAC_KINDS[kind]||FAC_KINDS.fab;return K.by[rec.recipe]||K.L[0];},facList=k=>FAC_KINDS[k].L.filter(r=>!r.ok||r.ok()),facNoun=(k,n)=>n+' '+(n===1&&RES1[k]||RESN[k]||k),facNote=r=>Object.entries(r.need).map(([k,v])=>facNoun(k,v)).join(' + ')+' → '+facNoun(facGood(r),r.n);
/* the products join the inventory, each with a drawn icon */
{const D={planks:'<path fill="#d9a35e" d="m4 20 17-9 7 3-17 10Z"/><path fill="#b87f42" d="m4 20 7 4v3l-7-4ZM11 24l17-10v3L11 27Z"/><path fill="#e8bd7c" d="m4 13 17-9 7 3-17 10Z"/><path fill="#b87f42" d="m4 13 7 4v3l-7-4ZM11 17 28 7v3L11 20Z"/>',
  bricks:'<path fill="#d9583c" d="M3 18h12v8H3ZM17 18h12v8H17ZM10 8h12v8H10Z"/><path fill="none" d="M6 21h4M20 21h4M13 11h4" stroke="#ffb59c"/>',
  bolts:'<path fill="#c3ccd6" d="m6 9 5-5 8 2 2 7-5 5-8-2Z"/><path fill="#97a3b0" d="m15 17 4-4 10 10-4 5Z"/><path fill="none" d="m18 20 3-3M21 23l3-3"/>',
  glass:'<path fill="#a9e0f6" d="M6 4h20v24H6Z"/><path fill="none" stroke="#fff" d="m11 14 7-7M11 21 22 10"/>',
  metal:'<path fill="#b9c6d6" d="m9 9 14 0 6 13H3Z"/><path fill="#8b9bb0" d="M3 22h26v4H3Z"/><path fill="none" stroke="#fff" d="M11 12h7"/>',
  plastic:'<path fill="#2fc0b0" d="M8 9h16l3 17c-7 3-15 3-22 0Z"/><path fill="#1f8f86" d="M10 4h12l-2 5h-8Z"/><path fill="#8ff0e4" d="M12 16h.1M18 15h.1M15 20h.1M21 20h.1M10 22h.1" stroke="#c8fff6" stroke-width="3.500"/>',
  chips:'<path fill="none" d="M4 11h4M4 16h4M4 21h4M24 11h4M24 16h4M24 21h4M11 4v4M16 4v4M21 4v4M11 24v4M16 24v4M21 24v4"/><path fill="#3f9a5a" d="M8 8h16v16H8Z"/><path fill="#24303a" d="M12 12h8v8h-8Z"/>',
  toys:'<path fill="#ffc93a" d="M4 17c3 2 6 1 8-1-4-5-1-12 5-12s9 7 5 11c6 0 7 4 6 7-2 6-17 7-21 2-2-2-3-5-3-7Z"/><path fill="#ff7a2a" d="m23 8 6 1-6 4Z"/><path fill="none" d="M18 9h.1M14 20c3 3 7 2 8-1" stroke-width="2.500"/>',
  chairs:'<path fill="#c07a3e" d="M7 3h4v14h13v4h-1v8h-4v-8h-8v8H7Z"/><path fill="#e0a062" d="M11 5h7l1 9h-8Z"/>',
  lamps:'<path fill="#ffe58a" d="M16 3c7 0 10 5 9 10-1 4-4 5-4 9H11c0-4-3-5-4-9-1-5 2-10 9-10Z"/><path fill="#a9b6c6" d="M11 22h10v4l-3 3h-4l-3-3Z"/><path fill="none" d="m13 21-1-7 4 3 4-3-1 7"/>',
  motors:'<path fill="#8b98a8" d="M24 14h5v5h-5Z"/><path fill="#d9662b" d="M6 8h15c3 0 4 2 4 4v9c0 2-1 4-4 4H6c-2 0-3-2-3-4v-9c0-2 1-4 3-4Z"/><path fill="none" d="M9 12v9M13 12v9M17 12v9"/><path fill="#5b6675" d="M6 25h5v3H6ZM17 25h5v3h-5ZM10 4h8v4h-8Z"/>',
  robots:'<path fill="none" d="M16 7V3"/><path fill="#58a8e8" d="M6 7h20v12H6ZM9 21h14v8H9Z"/><path fill="#1d2a3a" d="M9 10h14v6H9Z"/><path fill="none" stroke="#8ff6ff" stroke-width="3" d="M13 13h.1M19 13h.1"/><path fill="none" d="M9 24H5M23 24h4"/>'};
  for(const k in D){const G=FAC_GOODS[k];if(!INV.find(x=>x[0]===k))INV.push([k,G.n]);ICON[k]=IVI(D[k]);HOT_ORDER.push(k);ITEM_WORTH[k]=G.w;RESN[k]=G.n.toLowerCase();}FAC_GOODS.iron.w=itemWorth('iron')||4;
  Object.assign(RES1,{planks:'plank',bricks:'brick',bolts:'bolt',chips:'chip',toys:'toy',chairs:'chair',lamps:'light bulb',motors:'motor',robots:'robot'});}
/* ---- the pieces ---- */
function facItem(id,name,price,model,kind,o={}){return Object.assign({id,name,cat:'home',th:'earth',price,skill:o.skill||'f6',fac:kind,quarter:1,model,make(rec){const g=new THREE.Group(),P=machineModel(model,g,{metal:true});
    g.userData.facG=1;if(rec)FAC_OBJ.set(rec,g);
    g.userData.anim=t=>{const R=rec&&FAC_RT_BY.get(rec);
      if(kind==='comb'){/* the rams stand apart, then come together on the anvil, again and again while it works */const on=R&&R.busy>0,q=t*1.6%1,near=on?(q<.28?q/.28:q<.42?1:q<.8?1-(q-.42)/.38:0):0,h=near*near*(3-2*near);machSlide(P.RamL,-.115*h);machSlide(P.RamR,-.115*h);
        if(on){R.ga=(R.ga||0)+.05;if(q>=.28&&(R.lq||0)<.28)combHit(g,R);}if(R)R.lq=q;machSpin(P.Gear,R?.ga||0);machGlow(P.Core,on?.7+.9*h:.35);machGlow(P.Glow,on?1.1+.25*Math.sin(t*6):R&&R.out>=FAC_OUT_MAX?.5+.5*((t*2)%1<.5):.7);if(R&&R.icon!==facRec(kind,rec).id)facIcon(g,rec,R);}
      else if(kind==='fab'){const on=R&&R.busy>0;const k=on?Math.max(0,Math.sin(t*9)):0;machSlide(P.Press,-.15*k);if(on){R.ga=(R.ga||0)+.03;}machSpin(P.Gear,(R?.ga||0)*1.2);machSpin(P.Gear2,-(R?.ga||0)*2.1);
        machGlow(P.Glow,on?1.2+.2*Math.sin(t*6):R&&R.out>=FAC_OUT_MAX?.5+.5*((t*2)%1<.5):.85);if(R&&R.icon!==facRec(kind,rec).id)facIcon(g,rec,R);}
      else if(kind==='sell')machSpin(P.Coin,t*2.5);
      else if(kind==='loader'||kind==='store')machGlow(P.Glow,R&&R.blink>0?1.5:.8);};
    return g;}},o);}
/* the rams meet: a clunk if you're near */
function combHit(g,R){const k=hearK(g.getWorldPosition(new V3()),12);if(k>.02)try{sample('mechanical-latch-heavy',{g:.22*k,rate:.75+.08*Math.random()});}catch(e){}}
var FAC_OBJ=new WeakMap(),FAC_RT_BY=new WeakMap();
const FAC_OUT_MAX=8;/* what a machine keeps of its own things before it stops, and how much it takes in: three times what it needs, of big heaps half as much again (13zw) */const facOutMax=k=>FAC_KINDS[k]?.big?24:FAC_OUT_MAX,facCap=n=>n>40?Math.ceil(n*1.5):n*3;
var FAC_ITEMS=[facItem('floader','Loader',150,'m_loader','loader'),facItem('fsell','Sell box',120,'m_sell','sell'),facItem('fstore','Storage box',300,'m_store','store'),
  facItem('ffab','Fabricator',1200,'m_fab','fab',{skill:'f7'}),facItem('fcomb','Combiner',2000,'m_comb','comb',{skill:'f7'})];
for(const n of['m_fab','m_comb','m_loader','m_sell','m_store'])loadModel(n,n+'.json',sc=>{sc.updateMatrixWorld(true);
  sc.traverse(o=>{if(!o.isMesh)return;o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();const p=o.userData.pivot;if(p)o.geometry.translate(-p[0],-p[1],-p[2]);});
  try{for(const x of FAC_ITEMS)if(x.model===n)iconFor(x);renderTray();}catch(e){}});
for(const x of FAC_ITEMS){ITEMS.push(x);ITEM_BY[x.id]=x;}
/* the skill tree: two more Factory nodes after the wind turbine */
{const T=SKILL_TREES.find(t=>t.id==='factory'),add=(n)=>{T.nodes.push(n);n.tree=T;n.prev=T.nodes[T.nodes.length-2].id;SKILL_BY[n.id]=n;};
  add({id:'f6',name:'Conveyor belts',cost:1,items:['fbelt','fturnl','fturnr','fsplit2','fsplit3','frampu','frampd','floader','fsell','fstore'],desc:'Belts, turns, splitters and ramps, a Loader, a Sell box and a Storage box'});
  add({id:'f7',name:'Fabricator',cost:1,items:['ffab','fcomb'],desc:'The Fabricator turns one material into another: planks, bricks, bolts, glass, metal, plastic. The Combiner takes two belts and makes two materials into chips, toys, chairs, light bulbs, motors and robots'});}
BROOMS.factory.push(['flogi','Belts & machines',['fbelt','fturnl','fturnr','fsplit2','fsplit3','frampu','frampd','floader','fsell','fstore','ffab','fcomb']]);
/* the recipe's icon floating over a fabricator */
/* a picture for a canvas: one that isn't loaded yet comes when it's there (its address is only a stand-in that the page swaps, a canvas would keep the empty dot) */
function icDraw(im,src){const m=/#pic=([\w-]+)/.exec(src);if(m)ASSET.when(m[1],u=>{im.src=u;});else im.src=src;}
function facIcon(g,rec,R){const rc=facRec(ITEM_BY[rec.type].fac,rec),id=facGood(rc);R.icon=rc.id;let s=g.userData.iconS;if(!s){s=new THREE.Sprite(new THREE.SpriteMaterial({depthWrite:false}));s.scale.set(.45,.45,1);s.position.set(0,ITEM_BY[rec.type].fac==='comb'?2.35:2.95,0);g.add(s);g.userData.iconS=s;}
  const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.fillStyle='rgba(255,250,235,.92)';x.beginPath();x.arc(48,48,44,0,7);x.fill();x.lineWidth=5;x.strokeStyle='#202024';x.stroke();
  s.material.map?.dispose();const t=s.material.map=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;s.material.needsUpdate=true;
  const im=new Image();im.onload=()=>{x.drawImage(im,18,18,60,60);t.needsUpdate=true;};icDraw(im,/<img/.test(ICON[id])?/src="([^"]+)"/.exec(ICON[id])[1]:'data:image/svg+xml,'+encodeURIComponent(ICON[id].replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"')));}
/* ---- drawing what rides the belts: one instanced mesh per kind of thing ---- */
function facGoodGeo(sh){switch(sh){
  case'log':{const g=new THREE.CylinderGeometry(.06,.06,.22,10);g.rotateX(Math.PI/2);return g;}
  case'rock':return new THREE.DodecahedronGeometry(.08,0);
  case'ball':return new THREE.SphereGeometry(.07,10,8);
  case'plank':return new THREE.BoxGeometry(.12,.035,.26);
  case'brick':return new THREE.BoxGeometry(.14,.07,.2);
  case'bolt':{const a=new THREE.CylinderGeometry(.045,.045,.03,6),b=new THREE.CylinderGeometry(.018,.018,.12,8);a.translate(0,.05,0);b.translate(0,-.01,0);return mergeGeometries([a.toNonIndexed(),b.toNonIndexed()]);}
  case'pane':return new THREE.BoxGeometry(.2,.02,.2);
  case'chip':return new THREE.BoxGeometry(.16,.025,.16);}
  if(FAC_SHAPE[sh])return mergeGeometries(FAC_SHAPE[sh]().map(g=>g.index?g.toNonIndexed():g));
  return new THREE.BoxGeometry(.1,.1,.1);}
const fsB=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),fsS=(r,x,y,z)=>new THREE.SphereGeometry(r,12,9).translate(x,y,z),fsC=(a,b,h,x,y,z,rx=0)=>new THREE.CylinderGeometry(a,b,h,14).rotateX(rx).translate(x,y,z);
var FAC_SHAPE={ingot:()=>[new THREE.CylinderGeometry(.075,.11,.08,4,1).rotateY(Math.PI/4).scale(.85,1,1.35).translate(0,.04,0)],pellet:()=>[[-.05,-.04],[.05,-.05],[-.045,.055],[.055,.045]].map(([x,z])=>fsS(.045,x,.045,z)).concat(fsS(.045,0,.11,0)),
  duck:()=>[fsS(.085,0,.075,-.015).scale(.85,1,1.15),fsS(.058,0,.19,.045),fsB(.045,.018,.05,0,.185,.11),fsB(.05,.05,.03,0,.13,-.12)],chair:()=>[fsB(.15,.025,.15,0,.1,0),fsB(.15,.15,.022,0,.185,-.064),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>fsB(.024,.1,.024,a*.06,.05,b*.06))],
  bulb:()=>[fsS(.075,0,.17,0),fsC(.042,.042,.075,0,.075,0),fsC(.03,.018,.04,0,.02,0)],motor:()=>[fsC(.075,.075,.17,0,.09,-.01,Math.PI/2),fsC(.02,.02,.07,0,.09,.1,Math.PI/2),fsB(.13,.025,.12,0,.0125,-.01),fsB(.07,.04,.08,0,.18,-.01)],
  robot:()=>[fsB(.12,.1,.09,0,.09,0),fsB(.14,.1,.11,0,.2,0),fsC(.007,.007,.05,0,.27,0),fsS(.016,0,.3,0),fsB(.035,.05,.05,-.035,.02,0),fsB(.035,.05,.05,.035,.02,0),fsB(.025,.08,.035,-.077,.09,0),fsB(.025,.08,.035,.077,.09,0)]};
const _fq2=new THREE.Quaternion(),_fx=new V3(1,0,0),_fm=new THREE.Matrix4(),_fq=new THREE.Quaternion(),_fp=new V3(),_fs=new V3(1,1,1),_fy=new V3(0,1,0);
/* ---- walking up to a machine: right click chooses what it makes, loads or lets through ---- */
const FAC_ASK={fab:2.1,comb:2.3,loader:1.4,buf:2.1,smart:1.2,merge:1.2};/* how near you have to be, m */
function facNear(){if(!fp||fp.inRocket||!avatar)return null;let best=null,bd=1e9;const P=avatar.position;
  for(const N of FAC.nodes.values()){const r=FAC_ASK[N.kind];if(!r)continue;const o=objs.items.get(N.k);if(!o)continue;o.getWorldPosition(_fp);if(N.lanes.length)_fp.addScaledVector(fp.p,beltBase(N.rec));const d=_fp.distanceTo(P);if(d>=r+1.3)continue;
    /* the one you look at comes first, and from a bit further off (there's often a belt in between) */const lk=_fp.sub(P).normalize().dot(fp.f);if(d>=r&&lk<=.9)continue;const q=d-1.5*Math.max(0,lk)-(lk>.9?2:0);if(q<bd){bd=q;best=N;}}return best;}
function facTip(N){const k=(t)=>`<div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>${t}</span></div>`,n=ITEM_BY[N.rec.type].name;
  if(facMakes(N.kind))return`<b>${n}</b> · making ${facRec(N.kind,N.rec).name.toLowerCase()}`+k('Choose what it makes');
  if(N.kind==='loader')return`<b>${n}</b> · ${N.fed?'loading what comes in':'loading '+(FAC_GOODS[N.rec.res]||FAC_GOODS.stone).n.toLowerCase()+(!CREATIVE&&facLeave(N.rec)>0&&facLeave(N.rec)>=(profile.res[N.rec.res||'stone']||0)?' · keeps '+fmt(facLeave(N.rec))+(facLeave(N.rec)>(N.rec.kp||0)?' for orders':' in your bag'):'')}`+k('Choose what it loads');
  if(N.kind==='buf')return`<b>${n}</b> · ${(N.R.q||[]).length} of ${FAC_BUF}`+k('Look inside');
  if(N.kind==='smart')return`<b>${n}</b>`+k('Choose what goes where');return`<b>${n}</b>`+k('Choose which side goes first');}
function facPanel(){let el=$('facPanel');if(!el){el=document.createElement('div');el.id='facPanel';el.className='facPanel';el.hidden=true;document.body.appendChild(el);panWatch(el,'pnGear','pnGearX');
    el.addEventListener('click',e=>{const M=FAC.open,b=e.target.closest('[data-f]'),p=e.target.closest('[data-p]');if(b){if(!M)return;if(facMakes(M.kind)){if(M.rec.recipe!==b.dataset.f){for(const[k,v]of Object.entries(M.R.inv||{}))facBack(k,v);M.R.inv={};}M.rec.recipe=b.dataset.f;}else M.rec.res=b.dataset.f;try{commit();}catch(e){}cue('tap');facClose();}
      else if(p&&M){if(p.dataset.p==='-')delete M.rec.pr;else M.rec.pr=+p.dataset.p;try{commit();}catch(e){}cue('tap');facOpen(M);}
      else if(e.target.closest('[data-take]')&&M){const n=(M.R.q||[]).length;for(const t of M.R.q||[])facBack(t,1);M.R.q=[];facKeep();saveProfile();try{renderInv();}catch(e){}if(n){toast(`${n} thing${n>1?'s':''} into your inventory`,true);cue('take');}facOpen(M);}
      else if(e.target.closest('[data-x]'))facClose();});
    el.addEventListener('change',e=>{const M=FAC.open,s=e.target.closest('select[data-i],select[data-kp]');if(!M||!s)return;if(s.dataset.kp){facKeepSet(M.rec,s.value);try{commit();}catch(e){}return;}const f=[...(M.rec.fl||['any','any','any'])];f[+s.dataset.i]=s.value;M.rec.fl=f;try{commit();}catch(e){}});}return el;}
function facOpen(N){try{document.exitPointerLock();}catch(e){}const el=facPanel();FAC.open=N;const R=N.R,X='<button data-x="1" class="x">Close</button>',name=ITEM_BY[N.rec.type].name;
  if(FAC_KINDS[N.kind]?.open)return FAC_KINDS[N.kind].open(N,el);
  if(FAC_HOOK[N.kind]?.open)return FAC_HOOK[N.kind].open(N,el);
  if(facMakes(N.kind)){const rc=facRec(N.kind,N.rec),cur=rc.id;
    el.innerHTML=`<h3>${name}</h3>`+facList(N.kind).map(r=>`<button data-f="${r.id}" class="${r.id===cur?'on':''}"><span class="fi">${ICON[facGood(r)]}</span><b>${r.name}</b><small>${facNote(r)} · ${r.time} s · worth ₵${FAC_GOODS[facGood(r)].w} each</small></button>`).join('')+
      `<p class="st">${R.busy>0?'Working…':'Waiting for '+Object.entries(rc.need).map(([k,v])=>facNoun(k,v)).join(' + ')} · inside: ${Object.entries(R.inv).filter(([,v])=>v).map(([k,v])=>facNoun(k,v)).join(', ')||'nothing yet'} · ready: ${R.out}</p>${X}`;}
  else if(N.kind==='buf'){const q=R.q||[],c={};for(const t of q)c[t]=(c[t]||0)+1;el.innerHTML=`<h3>${name} · ${q.length} of ${FAC_BUF}</h3><div class="fbar"><i style="width:${q.length/FAC_BUF*100}%"></i></div><div class="fcq">${Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([t,n])=>`<span title="${FAC_GOODS[t].n}">${ICON[t]||''}<b>${n}</b></span>`).join('')||'<small>Nothing in it yet</small>'}</div>${q.length?'<button data-take="1" class="x">Take it all</button> ':''}${X}`;}
  else if(N.kind==='smart')el.innerHTML=`<h3>${name}</h3>`+[['Left',0],['Ahead',1],['Right',2]].map(([n,i])=>`<label class="fcr"><span>${n}</span><select data-i="${i}">${smartOpts((N.rec.fl||[])[i]||'any')}</select></label>`).join('')+X;
  else if(N.kind==='merge')el.innerHTML=`<h3>${name}</h3>`+[['-','In turn'],[2,'Left first'],[0,'From behind first'],[1,'Right first']].map(([i,n])=>`<button data-p="${i}" class="${(N.rec.pr??'-')===i?'on':''}">${n}</button>`).join('')+X;
  else{const cur=N.rec.res||'stone',ks=facPick(cur);
    el.innerHTML=`<h3>${name}</h3>`+(N.fed?'<p>A belt brings it things, so it loads those.</p>':'')+
      ks.map(k=>`<button data-f="${k}" class="${k===cur?'on':''}"><span class="fi">${ICON[k]||''}</span><b>${FAC_GOODS[k].n}</b>${CREATIVE?'':`<small>you have ${fmt(profile.res[k]||0)}</small>`}</button>`).join('')+(CREATIVE||N.fed?'':`<label class="fcr"><span>Leaves in the bag</span><select data-kp="1">${keepOpts(N.rec.kp)}</select></label>`)+X;}
  el.hidden=false;}
/* a loader leaves so many of its goods in your bag (rec.kp), for orders and building. FAC_ORD, if there is one (13zy-mecharis-golden: on Mecharis), = goods → what the orders you took still want: a loader leaves at least that much, unless it was told to leave nothing (kp 0) */
var FAC_ORD=null;const facOrd=()=>FAC_ORD&&FAC_ORD();function facLeave(rec){if(rec.kp===0)return 0;const o=facOrd();return Math.max(rec.kp||0,o&&o[rec.res||'stone']||0);}
function keepOpts(v,x=''){const o=facOrd(),cur=v==null?(o?'o':0):v;return(o?`<option value="o"${cur==='o'?' selected':''}>What orders need</option>`:'')+[...new Set([0,25,50,100,200,500,+v||0])].sort((a,b)=>a-b).map(n=>`<option value="${n}"${n===cur?' selected':''}>${n||'Nothing'}${x}</option>`).join('');}
function facKeepSet(rec,v){if(v==='o'||!+v&&!facOrd())delete rec.kp;else rec.kp=+v;}
function facClose(){const el=$('facPanel');if(el)el.hidden=true;FAC.open=null;canvas.focus();try{lockPointer();}catch(e){}}
addEventListener('keydown',e=>{if(FAC.open&&(e.code==='Escape'||e.code==='KeyE'||e.code==='Use')){e.preventDefault();e.stopImmediatePropagation();facClose();}},true);
