/* ---------- crafting in the inventory: a grid of icons (left). Picking one shows it where the map was (right): the thing
   itself turning slowly, its numbers (craftStat, 12v4: the user wants stats, no descriptions), a Craft button and what it costs. ✕ (or the same icon again) brings the map back ---------- */
var IVP={k:null,sc:null,cam:null,obj:null,t0:0};
const CRAFT_ICON={hoverboard:'🛹'};
function craftIcon(c){return ICON[c.id]||CRAFT_ICON[c.id]||'•';}
/* what a skill still has to teach you is in the list too, greyed (craftLocked) */
function craftLocked(c){return!!(c.skill&&!(typeof skillHas==='function'&&skillHas(c.skill)));}
function craftList(){return RECIPES.slice();}
function craftBtn(c){const lk=craftLocked(c),ok=!lk&&have(c.need);return`<button class="cIcon${ok?' can':''}${lk?' lock':''}${IVP.k===c.id?' on':''}" data-c="${c.id}" title="${c.name}${lk?' · '+craftSkillTxt(c):''}" aria-label="${c.name}${lk?' (locked)':ok?'':' (missing materials)'}">${craftIcon(c)}</button>`;}
function craftGridRender(){setHTML($('invCraft'),craftSections(craftList()));
  if(IVP.k)craftFill(RECIPES.find(x=>x.id===IVP.k));}
/* what a thing costs: each material with its icon, how many it takes and how many you have (red when short); credits as ₵ */
function craftCostHTML(c){if(CREATIVE)return'';return Object.entries(c.need).map(([k,v])=>{const h=bagN(k),ok=h>=v,coin=k==='credits'||k==='coins';
  return `<span class="cc${ok?'':' short'}"><i>${coin?'₵':ICON[k]||'•'}</i><b>${coin?fmt(v):v}</b> ${coin?'credits':v===1?RES1[k]||nameOf(k).toLowerCase():nameOf(k).toLowerCase()}${subTag(k)}<small>${fmt(h)}</small>${!ok&&FOOD_SRC[k]?`<em>${FOOD_SRC[k]}</em>`:''}</span>`;}).join('');}
function craftFill(c){if(!c)return;$('ivRHead').textContent=c.name;const st=craftStat(c),tx=$('invItemTxt');tx.innerHTML=st.map(s=>`<b>${s}</b>`).join('');tx.hidden=!st.length;const lk=craftLocked(c),got=!lk&&c.one&&(profile.res[c.id]||0)>0,ok=!lk&&!got&&have(c.need),b=$('invItemCraft');b.disabled=!ok;b.classList.toggle('lock',lk);b.textContent=lk?craftSkillTxt(c):c.sec==='food'?'Cook':'Craft';b.title=ok||lk?'':got?'You already have one':'You need more materials';$('invItemCost').innerHTML=craftCostHTML(c);$('invItem').classList.toggle('tall',Object.keys(c.need).length>4);}
/* show a recipe (id) in place of the map, or the map again (null) */
function craftShow(id){const c=id&&RECIPES.find(x=>x.id===id);IVP.k=c?c.id:null;$('invMap').hidden=!!c;$('invItem').hidden=!c;$('ivBack').hidden=!c;
  $('ivRHead').hidden=!c;if(c){craftFill(c);ivpModel(c.id);}
  $('invCraft').querySelectorAll('.cIcon').forEach(b=>b.classList.toggle('on',b.dataset.c===IVP.k));}
$('invCraft').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;cue('tap');/* a second click lets go of it, to have the map back; in the crafting menu alone there is no map, so it stays */if(IVP.k===b.dataset.c&&document.body.classList.contains('craftonly'))return;craftShow(IVP.k===b.dataset.c?null:b.dataset.c);});
$('ivBack').onclick=()=>craftShow(null);
$('invItemCraft').onclick=()=>{const c=RECIPES.find(x=>x.id===IVP.k);if(c)craftDo(c);};
/* the picture: its own little scene drawn with the main renderer into the box's spot on screen (like the map), turning slowly */
function ivpScene(){if(IVP.sc)return;const sc=IVP.sc=new THREE.Scene();sc.background=new THREE.Color('#2b3658');
    sc.add(new THREE.HemisphereLight(0xeef4ff,0x6a5a48,1.5));const d=new THREE.DirectionalLight(0xfff6e8,2.2);d.position.set(2,3,2.5);sc.add(d);const d2=new THREE.DirectionalLight(0xb8d4ff,.9);d2.position.set(-3,1,-2);sc.add(d2);
    IVP.cam=new THREE.PerspectiveCamera(28,1,.01,50);}
function ivpModel(id){ivpScene();
  if(IVP.obj){IVP.sc.remove(IVP.obj);IVP.obj.traverse(o=>{if(o.geometry)o.geometry.dispose();/* its copy on the graphics card; a shared shape is simply sent again */});IVP.obj=null;}
  let m=null;try{m=id==='hoverboard'?boardMake({}):lhMake(id);}catch(e){m=null;}if(!m)return;
  /* centre it, size it to fit, stand long tools at a slant so they show their length */
  const P=new THREE.Group(),W=new THREE.Group();W.add(m);P.add(W);if(id==='drill')W.rotation.z=-.16;else if(foodIs(id))W.rotation.x=.18;else if(id!=='hoverboard')W.rotation.z=-.7;else W.rotation.x=.4;
  P.updateMatrixWorld(true);const bx=new THREE.Box3().setFromObject(W),c=bx.getCenter(new V3()),z=bx.getSize(new V3());
  /* it turns, so across it needs room for its widest turn; the scale makes the bigger of height and that width 1 */
  const hr=Math.hypot(z.x,z.z)/2,s=1/Math.max(z.y,2*hr,1e-3);W.position.sub(c);P.scale.setScalar(s);IVP.hh=z.y/2*s;IVP.hr=hr*s;
  P.traverse(o=>{o.frustumCulled=false;});IVP.sc.add(P);IVP.obj=P;IVP.t0=performance.now();
  /* its shaders are built beside the game, the picture waits for them (8 s at most) instead of the game. Those of the tools and the rope are there before you open it (13zy-craft-ready) */
  IVP.wait=0;const tm=renderer.toneMapping;renderer.toneMapping=THREE.NoToneMapping;try{renderer.compile(IVP.sc,IVP.cam);const L=new Set();P.traverse(o=>{for(const m of gpuMats(o)){const q=renderer.properties.get(m).programs;if(q)for(const p of q.values())L.add(p);}});IVP.need=[...L];IVP.wait=IVP.t0+8000;}catch(e){}finally{renderer.toneMapping=tm;}}
function ivpFrame(){const el=$('invItemPic'),r=el.getBoundingClientRect();if(r.width<20||r.height<20||r.bottom>innerHeight+5||!IVP.obj)return;
  const t=(performance.now()-IVP.t0)/1000;IVP.obj.rotation.y=t*.7;if(IVP.wait&&(IVP.wait<performance.now()||IVP.need.every(p=>p.isReady())))IVP.wait=0;IVP.obj.visible=!IVP.wait;
  const C=IVP.cam;C.aspect=r.width/r.height;const tv=Math.tan(C.fov*Math.PI/360),dist=Math.max(IVP.hh/tv,IVP.hr/(tv*C.aspect))*1.12+IVP.hr;C.position.set(0,.1*dist,dist);C.lookAt(0,0,0);C.updateProjectionMatrix();
  const x=r.left,y=innerHeight-r.bottom,tm=renderer.toneMapping;renderer.toneMapping=THREE.NoToneMapping;   /* true colours, not the world's adapted exposure */
  renderer.setScissorTest(true);renderer.setScissor(x,y,r.width,r.height);renderer.setViewport(x,y,r.width,r.height);renderer.render(IVP.sc,C);
  renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.toneMapping=tm;}
