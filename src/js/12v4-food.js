/* ---------- cooking: seven plates and what goes in them ----------
   Everything here is an ordinary bag item (profile.res, INV, ICON). PLATES: each dish's need (its real ingredients), the Management skill that teaches it (k1..k5), what
   eating it does (eat: needs filled, heal, and buff: a BUFFS id of its own). FOOD_ING: the ingredients; FOOD_SRC: where each one comes from, shown when you're short of it.
   Wheat, corn and eggs come with a harvest (foodYield, called by hand and automatic harvests), fish from the spear (08), the rest from shops (13p).
   Models: models/food/<plate>.glb (meshes Dish and Food) and bits.glb (one mesh per ingredient, named by its key), made by blender/food, fetched when first wanted
   (foodGet). Pictures images/ic_f_<plate>.webp and ic_<ingredient>.webp.
   Holding: both hands under the rim, in third person (platePose) and first (plateVM); a click (useItem) eats it in three bites, the Food mesh shrinking to an empty dish.
   Also here, for the crafting panel (12z5): its sections (CRAFT_SECS, craftSec) and the numbers under a thing (craftStat). A new craftable thing: put its section in
   CRAFT_SEC and, if it has a number worth showing, a line in CRAFT_STAT (the user's rule: stats only, no descriptions) */
var PLATES={
  f_burrito:{n:'Burrito',skill:'k1',need:{fflour:1,fbeef:1,frice:1,fbeans:1,favocado:1,fcorn:1,ftomato:1},eat:{food:55},buff:'fdash',worth:90},
  f_bolon:{n:'Bolón mixto',skill:'k2',need:{fplantain:2,fcheese:1,fpork:1,fegg:1,fonion:1,ftomato:1,fcoffee:1},eat:{food:60},heal:25,buff:'fmight',worth:100},
  f_ramen:{n:'Ramen',skill:'k3',need:{fflour:2,fegg:1,fpork:1,fnaruto:1,fnori:1,fspring:1,fsoy:1},eat:{food:65,cozy:20},buff:'fwarm',worth:120},
  f_pizza:{n:'Pizza',skill:'k3',need:{fflour:2,ftomato:2,fcheese:2,fpepp:1,fbasil:1},eat:{food:55,cozy:10},buff:'flucky',worth:120},
  f_lasagna:{n:'Lasagna',skill:'k4',need:{fflour:2,ftomato:2,fcheese:2,fbeef:1,fonion:1,fbasil:1},eat:{food:80},buff:'fhearty',worth:140},
  f_sushi:{n:'Sushi',skill:'k4',need:{frice:2,fnori:1,ffish:1,fprawn:1,favocado:1,fegg:1,fsoy:1},eat:{food:45},buff:'flight',worth:150},
  f_ceviche:{n:'Ceviche',skill:'k5',need:{fprawn:2,flime:2,fonion:1,ftomato:1,fcilan:1,fplantain:1,fcorn:1},eat:{food:45,rest:15},buff:'fcool',worth:150}};
/* name, worth */
var FOOD_ING={fwheat:['Wheat',3],fcorn:['Corn',4],fegg:['Eggs',5],ffish:['Fish',8],fflour:['Flour',6],ftomato:['Tomatoes',4],fonion:['Red onions',4],fspring:['Spring onions',4],fbasil:['Basil',4],fcilan:['Cilantro',4],flime:['Limes',4],favocado:['Avocados',6],
  fplantain:['Green plantains',4],fcheese:['Cheese',7],fpork:['Pork',9],fbeef:['Beef',9],fpepp:['Pepperoni',8],fprawn:['Prawns',9],fnori:['Nori',5],fnaruto:['Naruto',7],fsoy:['Soy sauce',5],frice:['Rice',4],fbeans:['Beans',4],fcoffee:['Coffee',6]};
var FOOD_SRC={fwheat:'harvest wheat',fcorn:'harvest corn',fegg:'from chickens',ffish:'spear a fish',fflour:'made from wheat'};
Object.assign(RES1,{fegg:'egg',ftomato:'tomato',fonion:'red onion',fspring:'spring onion',flime:'lime',favocado:'avocado',fplantain:'green plantain',fprawn:'prawn'});
var foodPlate=k=>PLATES[k]||null,foodIs=k=>!!(PLATES[k]||FOOD_ING[k]);
Object.assign(BUFFS,{
  fdash:{n:'Burrito power',good:1,t:240,speed:1.15,d:'You move 15% faster'},
  fmight:{n:'Bolón strength',good:1,t:240,dmg:1.5,d:'Your swings and water shots hit half as hard again'},
  fwarm:{n:'Warm inside',good:1,t:240,take:.75,d:'You take a quarter less damage'},
  flucky:{n:'Lucky slice',good:1,t:120,loot:2,d:'Chests and bosses give twice as much'},
  fhearty:{n:'Hearty meal',good:1,t:300,hp:30,d:'30 more health while it lasts'},
  flight:{n:'Light as rice',good:1,t:240,jump:1.2,speed:1.08,d:'You jump higher and move a little faster'},
  fcool:{n:'Cool as lime',good:1,t:240,notice:.6,d:'Enemies notice you from less far away'}});
Object.assign(BUFF_ART,{
  fdash:'<path d="M8 20 5.500 15.500 15 5.500c3-2.500 7.500 1.500 5.500 5Z"/><path d="m5.500 15.500 4.800 4.800M12 23h9M15 19.500h8" fill="none"/>',
  fmight:'<circle cx="14" cy="14" r="8.500"/><path d="M10 12.500h.1M15.500 10.500h.1M17 16h.1M11.500 17.500h.1" stroke-width="3" fill="none"/>',
  fwarm:'<path d="M5 14h18c0 5-4 8.500-9 8.500S5 19 5 14Z"/><path d="M10 11c-1.500-2 1.500-3 0-5.500M14.500 11c-1.500-2 1.500-3 0-5.500M19 11c-1.500-2 1.500-3 0-5.500" fill="none"/>',
  flucky:'<path d="M14 24 5 7.500c5.500-3 12.500-3 18 0Z"/><path d="M12 11.500h.1M17 11h.1M14 17h.1" stroke-width="3.400" fill="none"/>',
  fhearty:'<path d="M5 19.500V11l5-4h13v8.500l-5 4Z"/><path d="M5 11h13v8.500M18 11l5-4M5 15.300h13" fill="none"/>',
  flight:'<rect x="5" y="13" width="18" height="8" rx="4"/><path d="M5.500 13c1-5 6-6 9.500-5.500S22 10 22.500 13Z"/><path d="M12 8v13M16 8v13" fill="none"/>',
  fcool:'<circle cx="14" cy="14" r="9"/><path d="M14 14V6.500M14 14l6.500-3.700M14 14l6.500 3.700M14 14v7.500M14 14l-6.500 3.700M14 14l-6.500-3.700" fill="none"/>'});
{const pic=(n,a)=>`<img class="icf" src="${ASSET.uri(n)}" alt="" draggable="false">`,add=(k,n,ic,w)=>{ICON[k]=pic(ic);INV.push([k,n]);HOT_ORDER.push(k);profile.res[k]=profile.res[k]||0;RESN[k]=n.toLowerCase();ITEM_WORTH[k]=w;};
 for(const k in PLATES)add(k,PLATES[k].n,'ic_'+k,PLATES[k].worth);for(const k in FOOD_ING)add(k,FOOD_ING[k][0],'ic_'+k,FOOD_ING[k][1]);
 RECIPES.push({id:'fflour',name:'Flour (2)',n:2,quick:1,sec:'food',need:{fwheat:2},note:'Ground from wheat'});
 for(const k in PLATES)RECIPES.push({id:k,name:PLATES[k].n,quick:1,sec:'food',skill:PLATES[k].skill,need:PLATES[k].need,note:'A plate of '+PLATES[k].n});}
/* what a harvest gives the kitchen besides food: n more of it; returns the words for the message */
function foodYield(t,n){const k={wheat:'fwheat',corn:'fcorn',chicken:'fegg'}[t];if(!k)return'';profile.res[k]=Math.min(STACK_MAX,(profile.res[k]||0)+n);return` · +${n} ${n===1?RES1[k]||RESN[k]:RESN[k]}`;}

/* ---- the crafting panel's sections ---- */
var CRAFT_SECS=[['tools','Tools','#ffb347','<path d="M20.500 4.500a6 6 0 0 0-7.800 7.600L4.500 20.300a2.300 2.300 0 0 0 3.200 3.200l8.200-8.200a6 6 0 0 0 7.600-7.800L20 11l-3-3Z"/>'],
  ['armour','Armour','#8fb4ff','<path d="M14 4 23 7v6.500c0 5.500-3.500 9-9 10.500-5.500-1.500-9-5-9-10.500V7Z"/><path d="M14 4v20" fill="none"/>'],
  ['crafting','Crafting','#d9a5ff','<path d="M4.500 6.500 16 4l1.500 6.500L6 13Z"/><path d="m10.500 12 3 11.500 3.500-1-3-11.500Z"/>'],
  ['healing','Healing','#ff7f8f','<path d="M11 4.500h6V11h6.500v6H17v6.500h-6V17H4.500v-6H11Z"/>'],
  ['food','Food','#8fe07a','<path d="M4 14h20c0 5.500-4.500 9.500-10 9.500S4 19.500 4 14Z"/><path d="M10 11c-1.500-2 1.500-3 0-5.500M14.500 11c-1.500-2 1.500-3 0-5.500M19 11c-1.500-2 1.500-3 0-5.500" fill="none"/>']];
var CRAFT_SEC={axe:'tools',pickaxe:'tools',hammer:'tools',spear:'tools',hoe:'tools',hoverboard:'tools',drill:'tools'},CSEC=null;
function craftSec(c){return c.sec||CRAFT_SEC[c.id]||(ARMORS[c.id]?'armour':USE[c.id]?'healing':'crafting');}
function craftSkillTxt(c){const N=SKILL_BY[c.skill];return'Skill: '+(N?N.name:c.skill);}
const secSvg=a=>`<svg viewBox="0 0 28 28" aria-hidden="true"><g fill="currentColor" stroke="#14112b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${a}</g></svg>`;
/* the list in sections, each under its heading; a tab shows only its own. Searching looks through all of them */
function craftSections(L){const tabs=$('craftTabs');if(tabs)for(const b of tabs.children){const on=(b.dataset.s||null)===(CSR.q?null:CSEC);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);}
  return CRAFT_SECS.filter(s=>CSR.q||!CSEC||CSEC===s[0]).map(([id,n,col,art])=>{const l=L.filter(c=>craftSec(c)===id);return l.length?`<section class="cSec" style="--c:${col}"><h4>${secSvg(art)}${n}</h4><div>${l.map(craftBtn).join('')}</div></section>`:'';}).join('')||'<p class="cNone">Nothing found</p>';}
{const d=document.createElement('div');d.id='craftTabs';d.setAttribute('role','group');d.setAttribute('aria-label','Sections');
 d.innerHTML=`<button data-s="" title="Everything" aria-label="Everything" style="--c:#fff">All</button>`+CRAFT_SECS.map(([id,n,col,art])=>`<button data-s="${id}" title="${n}" aria-label="${n}" style="--c:${col}">${secSvg(art)}</button>`).join('');
 const g=$('invCraft');g.parentNode.insertBefore(d,g);
 d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;CSEC=b.dataset.s||null;if(CSR.q){CSR.q='';$('craftQ').value='';}sfx('pick');craftGridRender();g.parentNode.scrollTop=0;});}
/* ---- its numbers: a list of short texts, worked out from what the game itself uses; none = nothing shown ---- */
const statT=s=>s>=60?+(s/60).toFixed(1)+' min':s+'s',statN=v=>+v.toFixed(1),statP=v=>(v>=1?'+':'−')+Math.round(Math.abs(v-1)*100)+'%';
function buffStat(id){const B=BUFFS[id];if(!B)return[];const L=[];if(B.hp)L.push('+'+B.hp+' health');if(B.speed)L.push(statP(B.speed)+' speed');if(B.dmg)L.push(statP(B.dmg)+' damage');if(B.take)L.push(statP(B.take)+' damage taken');if(B.jump)L.push(statP(B.jump)+' jump');if(B.loot)L.push('×'+B.loot+' loot');if(B.notice)L.push(statP(B.notice)+' enemy sight');return L.length?[L.join(', ')+' · '+statT(B.t)]:L;}
var CRAFT_STAT={axe:()=>[statN(MELEE_DMG/CH.dur)+'dps'],pickaxe:()=>[statN(MELEE_DMG/CH.dur)+'dps'],hoverboard:()=>[BOARD.SPEED+'m/s'],drill:()=>['a vein in '+DRILL_T+'s'],
  bandage:()=>['+'+BANDAGE_HP+' health',USE.bandage.dur+'s to put on'],potion:()=>['+'+POTION_HP+' health'],vigor:()=>buffStat('vigor'),adrenaline:()=>buffStat('adrenaline')};
function craftStat(c){const f=CRAFT_STAT[c.id];if(f)return f();if(ARMORS[c.id])return['+'+ARMORS[c.id].hp+' health'];const P=PLATES[c.id];
  if(P)return[...Object.entries(P.eat).map(([k,v])=>'+'+v+' '+{food:'food',cozy:'comfort',rest:'energy'}[k]),...(P.heal?['+'+P.heal+' health']:[]),...buffStat(P.buff)];return[];}

/* ---- models ---- */
var FOODM={sc:{},job:{},mat:null,uk:1};
/* the file's scene if it's here, else null and it's on its way (then: called when it has come) */
function foodGet(f,then){if(FOODM.sc[f])return FOODM.sc[f];const J=FOODM.job[f]||(FOODM.job[f]=[]);if(then)J.push(then);if(J.on)return null;J.on=1;
  ASSET.load('food/'+f).then(b=>{ASSET.free('food/'+f);const ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);ld.parse(b,'',gl=>{const S={};gl.scene.updateMatrixWorld(true);gl.scene.traverse(o=>{if(!o.isMesh)return;const g=floatGeo(o.geometry);g.applyMatrix4(o.matrixWorld);g.computeVertexNormals();g.computeBoundingBox();
      const i=new THREE.BufferGeometry();i.setAttribute('position',g.attributes.position);if(g.index)i.setIndex(g.index);smoothSeamNormals(i);S[o.name]={g,i};});FOODM.sc[f]=S;J.splice(0).forEach(q=>{try{q(S);}catch(e){console.error(e);}});},e=>console.error(e));}).catch(e=>{J.on=0;J.length=0;console.warn(e.message);});return null;}
function foodMesh(X,ink){const M=machMats(),g=new THREE.Group(),m=new THREE.Mesh(X.g,M.toon),im=FOODM[ink]||(FOODM[ink]=(()=>{const t=TOOL_INK.clone();t.uniforms.uW.value=ink;return t;})()),k=new THREE.Mesh(X.i,im);k.userData.ink=1;k.raycast=()=>{};g.add(m,k);g.traverse(o=>{o.frustumCulled=false;});return g;}
/* a plate as it is at bite n (0 untouched .. 3 empty), about its middle, 1.2 units in radius */
function plateMake(k,then){const S=foodGet(k.slice(2),then);if(!S)return null;const G=new THREE.Group(),d=foodMesh(S.Dish,.012),f=foodMesh(S.Food,.010);G.add(d,f);G.userData.food=f;return G;}
function plateLeft(G,left){const f=G.userData.food;f.visible=left>.02;const s=Math.max(.02,left);f.scale.set(.35+.65*s,s,.35+.65*s);}
{const l0=lhMake;lhMake=function(k){if(!foodIs(k))return l0(k);const again=()=>{if(IVP.k===k)ivpModel(k);};
  if(PLATES[k]){const p=plateMake(k,again);if(!p)return null;const G=new THREE.Group();G.add(p);G.scale.setScalar(.12);return G;}
  const S=foodGet('bits',again),X=S&&S[k];if(!X)return null;const b=X.g.boundingBox,c=b.getCenter(new V3()),z=b.getSize(new V3()),s=.17/Math.max(z.x,z.y,z.z),G=new THREE.Group(),m=foodMesh(X,.012/Math.max(.01,s)*.12);m.position.copy(c).multiplyScalar(-1);const W=new THREE.Group();W.add(m);W.scale.setScalar(s);G.add(W);G.scale.setScalar(1.5);return G;};}

/* ---- eating: VIT.use {k,t,dur}, bites at PLATE_BITE ---- */
var PLATE_BITE=[.55,1.12,1.69],PLATE_DUR=2.5;
for(const k in PLATES)USE[k]={dur:PLATE_DUR,at:PLATE_BITE[2],n:PLATES[k].n};
const plateSm=(a,b,x)=>{const q=Math.max(0,Math.min(1,(x-a)/(b-a)));return q*q*(3-2*q);};
/* how far up to his mouth (0..1) and how much is left (0..1), t seconds in */
function plateAt(t){let left=1;for(const b of PLATE_BITE)left-=plateSm(b-.03,b+.09,t)/3;return{e:plateSm(0,.36,t)*(1-plateSm(PLATE_DUR-.42,PLATE_DUR,t)),nod:Math.max(...PLATE_BITE.map(b=>Math.max(0,1-Math.abs(t-b)/.16))),left:Math.max(0,left)};}
{const u0=useItem;useItem=function(k){const P=PLATES[k];if(!P)return u0(k);if(!fp||fp.inRocket||flight||VIT.down||NEED.trip||!((profile.res[k]||0)>0))return false;if(VIT.use)return true;
   if(fp.swim){toast('Not in the water: it would get soggy');return true;}if(needs().food>=99&&buffOn(P.buff)){toast('You\'re full',true);return true;}
   if(!$('inv').hidden)closeInv();VIT.use={k,t:0,dur:PLATE_DUR,done:0,s:{b:0}};try{sample('foley-glass-slide',{g:.25,rate:1.3});}catch(e){}return true;};
 const t0=useTick;useTick=function(dt){const X=VIT.use,P=X&&PLATES[X.k];if(!P)return t0(dt);if(!fp||fp.inRocket||flight||VIT.down){VIT.use=null;return;}
   X.t+=dt;while(X.s.b<3&&X.t>=PLATE_BITE[X.s.b]){const i=X.s.b++;try{sample(X.k==='f_ramen'&&i<2?'bol-sip':'atl-bite',X.k==='f_ramen'&&i<2?{g:.5,rate:1.05+i*.08}:{g:.22,rate:2.3+i*.15,dur:.5});}catch(e){}foodCrumbs(X.k);}
   if(!X.done&&X.t>=PLATE_BITE[2]){X.done=1;profile.res[X.k]=Math.max(0,(profile.res[X.k]||0)-1);for(const n in P.eat)n==='food'?foodFill(X.k,P.eat[n]):needAdd(n,P.eat[n]);needPop(Object.keys(P.eat));if(P.heal)heal(P.heal);buffAdd(P.buff);
     try{sample('lum-gulp',{g:.4,at:.2});}catch(e){}toast(`${P.n} · ${buffStat(P.buff)[0]}`,true);saveProfile();hotSig='';renderHot();try{renderInv();}catch(e){}}
   if(X.t>=X.dur)VIT.use=null;};}
function foodCrumbs(k){usePuff({f_ramen:'#ffe2a0',f_bolon:'#f0b24a',f_pizza:'#ffb03a',f_sushi:'#ffffff',f_lasagna:'#ff8a4a',f_burrito:'#ffe0a0',f_ceviche:'#c8ff9a'}[k]||'#ffd98a');}

/* ---- in his hands, third person: both hands under the rim, the plate level (tipped to him as he eats) ---- */
var PTP={y:.40,up:.15,z:.275,hx:.125,hy:.065,hz:.155,in:.15,dx:.15,dy:.12,s:.125};   /* where: the plate's height, lift, how far out; the wrists from it (across, below, behind), palm lean, fingers, size */
{const h0=littleHeld;littleHeld=function(T,dt,st){const own=T===TOON.av,X=st.use!==undefined?st.use:own?VIT.use:null,eat=X&&PLATES[X.k]?X:null;let k=eat?eat.k:st.held!==undefined?st.held:own?lhLocal():null;
   if(X&&!eat||!PLATES[k]||st.swim||st.sit||st.lie||st.trip!=null||(st.zen||0)>.25||st.roll!=null||T.swim>.4||st.inv||own&&!$('inv').hidden||T.wl||!T.arm)k=null;
   if(!k){if(T.plate)T.plate.o&&(T.plate.o.visible=false);return h0(T,dt,st);}
   const H=T.plate||(T.plate={set:{},e:0});H.k=k;const o=H.set[k]||(H.set[k]=plateMake(k)),A=T.arm,a=eat?plateAt(eat.t):{e:0,nod:0,left:1},S=LITTLE.S;if(H.o&&H.o!==o)H.o.visible=false;H.o=o;
   const Q=PTP,run=T.run||0,y=Q.y+Q.up*a.e+.012*a.nod-.01*run,z=Q.z-.03*a.e,x0=LITTLE_X0;laCalm(T,1,0,0);for(const i of[0,1]){const s=i?1:-1;laHand(A[i],1,new V3(x0+s*Q.hx,y-Q.hy-(k==='f_ramen'?0:.02),z-Q.hz),new V3(s,-.6,-.35),new V3(-s*Q.in,1,-.1),new V3(-s*Q.dx,Q.dy,1));}
   T.U.uPit.value+=.30*a.e+.22*a.nod;h0(T,dt,{...st,held:null,use:null,swing:null,gun:null});if(!o)return;if(o.parent!==T.mov)T.mov.add(o);
   o.visible=true;plateLeft(o,a.left);o.scale.setScalar(Q.s*S);o.position.set(x0,y,z).multiplyScalar(S);o.position.y-=.5*S;o.rotation.set(-.38*a.e,.35,0,'XYZ');};}
/* ---- first person: the plate low in the view, a fist at each side of the rim ---- */
var PVM={g:null,set:{},k:null,e:0};
function plateVMSet(){if(PVM.g)return true;if(!DRILL.fist||typeof drawnMat!=='function')return false;const g=PVM.g=new THREE.Group();PVM.R=uvFist();PVM.L=uvFist();PVM.L.scale.z=-1;g.add(PVM.R,PVM.L);PVM.arm=[0,1].map(()=>{const a=new THREE.Mesh(new THREE.BufferGeometry(),ARM_M);a.add(new THREE.Mesh(a.geometry,INK_ARM));g.add(a);return a;});
  PVM.P=new THREE.Group();g.add(PVM.P);g.traverse(o=>{o.frustumCulled=false;o.userData.fpHand=true;});g.visible=false;vmCam.add(g);return true;}
const _pvB=(x,y)=>{x.normalize();y.addScaledVector(x,-y.dot(x)).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,new V3().crossVectors(x,y)));};
function plateVM(dt,held){const X=VIT.use,eat=X&&PLATES[X.k]?X:null,ok=!!fp&&!fp.tp&&!fp.inRocket&&!flight&&!scope&&!fp.dive&&!fp.hs&&!VIT.down&&!fp.swim,k=eat?eat.k:held&&PLATES[held]?held:null;if(!PVM.g&&!k||!plateVMSet())return;
  PVM.e+=((ok&&k?1:0)-PVM.e)*Math.min(1,dt*(k?11:14));if(k)PVM.k=k;const g=PVM.g;g.visible=ok&&PVM.e>.02&&!!PVM.k;if(!g.visible)return;ARM_M.uniforms.uCol.value.set(fpArmCol());
  const o=PVM.set[PVM.k]||(PVM.set[PVM.k]=plateMake(PVM.k));if(o&&!o.parent)PVM.P.add(o);for(const q in PVM.set)if(PVM.set[q])PVM.set[q].visible=q===PVM.k;
  const a=eat?plateAt(eat.t):{e:0,nod:0,left:1},t=performance.now()/1000,go=keys.has('KeyW')||keys.has('KeyS')||keys.has('KeyA')||keys.has('KeyD')?1:0;if(o)plateLeft(o,a.left);
  const P=PVM.P;P.position.set(0,-.232+.004*Math.sin(t*2.2)+.009*go*Math.sin(t*9)-.30*(1-PVM.e)+.095*a.e+.02*a.nod,-.52+.10*a.e+.03*a.nod);P.rotation.set(.40+.30*a.e,.0,.012*go*Math.sin(t*4.5));P.scale.setScalar(.135);P.updateMatrix();
  for(const i of[0,1]){const s=i?-1:1,H=i?PVM.L:PVM.R;/* the fist's own y runs through the grip: along the rim */H.position.set(s*1.24,-.02,.12).applyMatrix4(P.matrix);H.quaternion.copy(_pvB(new V3(-s*.62,.62,-.42),new V3(-s*.1,.35,-1)));H.updateMatrix();const v=UVM.arm;UVM.arm=PVM.arm;try{uvArm(i,H,new V3(s*.40,-.52-.2*(1-PVM.e),-.14));}finally{UVM.arm=v;}}}
{const u0=useVMTick;useVMTick=function(dt,held){const X=VIT.use,pl=X&&PLATES[X.k]||held&&PLATES[held];if(pl){VIT.use=null;try{u0(dt,null);}finally{VIT.use=X;}}else u0(dt,held);plateVM(dt,held);};}
