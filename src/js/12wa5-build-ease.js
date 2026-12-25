/* ---------- building a house, made easier: what was found by building one with the mouse ----------
   · nothing turns red under the mouse just because you've put something there: the red ghost waits until the mouse moves on (EASE.at)
   · with walls lowered you still see the windows and doors you've placed while a window or door is in your hand (easeShow)
   · a blueprint or a copied area is shown as what it is, the whole house, not only its ground (pasteHouse)
   · the wall tool: the wall in your hand and your last ones in its panel (walHand), what a line costs beside the mouse (walTag)
   · thin things (stairs, a ladder) are hit a few pixels off as well: pickNear, 05's clickable */
var EASE={at:null,sg:null,sk:'',tag:null},PGH={clip:null,L:null,it:null,done:0};
/* ---- quiet after placing ---- */
{const c0=commit;commit=function(){if(!fp&&pointer&&tool!=='pick'&&tool!=='look')EASE.at={x:pointer.x,y:pointer.y};return c0.apply(this,arguments);};
 const u0=updateHover;updateHover=function(){const D=EASE.gw;u0.apply(this,arguments);if(drag?.type!=='wall'){walTag();if(D){/* the pieces shown while drawing aren't needed any more */EASE.gw=null;for(const g of D.values()){g.removeFromParent();g.traverse(m=>{if(m.isMesh&&m.userData.own)m.geometry.dispose();});}}}else EASE.gw=drag.gw;let v=true;const a=EASE.at;if(a){if(fp||!pointer||Math.hypot(pointer.x-a.x,pointer.y-a.y)>14)EASE.at=null;else if(hover?(hover.bad||hover.why||hover.plan&&hover.plan.bad):tool==='door'||tool==='window')v=false;}ghost.visible=v;easeShow();};}
/* ---- the windows and doors of the storey you work on, whole, although its walls are lowered ---- */
function easeShow(){const on=!fp&&!intro&&cutaway&&(tool==='window'||tool==='door')&&lvl<maxLv(),k=on?tool+lvl+'|'+DMV+viewMode:'';if(k===EASE.sk)return;EASE.sk=k;
  if(EASE.sg){EASE.sg.traverse(m=>{if(m.isMesh&&m.userData.own)m.geometry.dispose();});EASE.sg.removeFromParent();EASE.sg=null;}if(!on)return;const g=EASE.sg=new THREE.Group();
  const each=(L,f)=>{for(const[key,d]of Object.entries(L||{})){const w=state.walls[key];if(!w||(w.l||0)!==lvl||isFence(w)||!LF.has(w.lot)||!wallCut(w))continue;try{const o=f(w,d,key);if(o)g.add(o);}catch(e){console.error('easeShow',e);}}};
  each(state.windows,(w,d,key)=>WIN_BY[d.type]&&!(doorsOn(key)||[]).length?makeWindow(w,d.type,key,d,null):null);
  each(state.doors,(w,d,key)=>DOOR_BY[d.type]&&!DOOR_BY[d.type].gate?makeDoor(w,d.type,WALL_H,key,d):null);
  g.traverse(m=>{m.raycast=()=>{};if(m.isMesh)m.userData.noShadow=1;});scene.add(g);}
/* ---- thin things: when the ray slips through onto the lot, what lies a few pixels beside it on this storey ---- */
const _peR=new THREE.Raycaster(),_peN=new THREE.Vector2(),_peS=new THREE.Sphere();let _peK='',_peO=null;
function pickNear(o){if(o&&o.userData.kind!=='lots'||!ndc)return o;const k=ndc.x.toFixed(4)+ndc.y.toFixed(4)+camera.position.x.toFixed(3)+camera.position.y.toFixed(3)+camera.position.z.toFixed(3)+ITMV+lvl;if(k===_peK)return _peO&&_peO.parent?_peO:o;_peK=k;_peO=null;
  const lim=groundT()+.3,L=[];for(const q of objs.items.values()){const r=state.items[q.userData.key];if(!r||!r.lot||q.userData.l!==lvl||!q.visible)continue;if(!q.userData.peR){const b=new THREE.Box3().setFromObject(q);q.userData.peR=b.isEmpty()?0:b.getBoundingSphere(_peS).radius;q.userData.peC=_peS.center.clone().sub(q.position);}
    _peS.center.copy(q.position).add(q.userData.peC);_peS.radius=q.userData.peR+.3;if(q.userData.peR&&ray.ray.intersectsSphere(_peS))L.push(q);}
  if(!L.length)return o;const w=canvas.clientWidth||1,h=canvas.clientHeight||1;
  for(const r of[5,10,15])for(let i=0;i<8;i++){const a=i*Math.PI/4;_peN.set(ndc.x+Math.cos(a)*r*2/w,ndc.y+Math.sin(a)*r*2/h);_peR.setFromCamera(_peN,camera);const H=_peR.intersectObjects(L,true)[0];if(!H||H.distance>lim)continue;let q=H.object;while(q&&!q.userData.kind)q=q.parent;if(q)return _peO=q;}return o;}
/* ---- the house of a copied area or blueprint: made once from its far shapes (14's miniContent), a few ms a frame, then only turned along with the mouse ---- */
const _phA=new THREE.Matrix4(),_phB=new THREE.Matrix4(),phBasis=(F,m)=>m.makeBasis(F.ex,F.c,F.ez);
function pasteHouse(plan){if(!clip||!plan)return;if(PGH.clip!==clip){if(PGH.L)for(const h of PGH.L)h.g.traverse(m=>{if(m.isMesh)m.geometry.dispose();});PGH.clip=clip;PGH.L=plan.lots.map(L=>{const st={size:R*2,theme,lots:{g:L.rec},walls:{},floors:{},items:{},doors:{},windows:{}},rec=L.rec;
      for(const w of L.src.walls){const n={...w,lot:'g'},k=wk('g',n.i,n.j,n.d,n.l);delete n.door;delete n.win;st.walls[k]=n;if(w.win)st.windows[k]=w.win;if(w.door)st.doors[k]=w.door;}
      for(const f of L.src.floors)st.floors[fk('g',f.i,f.j,f.l)]={...f,lot:'g'};for(const it of L.src.items){const n={...it,lot:'g'};st.items[Object.keys(st.items).length]=n;}
      const F=prepLot(rec),g=new THREE.Group();g.matrixAutoUpdate=false;return{g,F,st,it:null,done:0};});}
  plan.lots.forEach((L,i)=>{const h=PGH.L[i];if(!h)return;const F=prepLot(L.rec);h.g.matrix.copy(phBasis(F,_phA)).multiply(phBasis(h.F,_phB).invert());h.g.matrixWorldNeedsUpdate=true;ghost.add(h.g);if(h.red)for(const m of h.red)m.visible=!!plan.bad;});}
function pasteWork(ms){if(tool!=='paste'||!PGH.L||PGH.clip!==clip)return;const t=performance.now();for(const h of PGH.L){if(h.done)continue;if(!h.it)h.it=miniCtx(h.st,[['g',h.F]],()=>miniContent(h.st,null,false,{g:h.g,anims:[]},1));
    while(performance.now()-t<ms){let r;try{r=miniCtx(h.st,[['g',h.F]],()=>h.it.next());}catch(e){console.error('pasteHouse',e);r={done:true};}if(r.done){h.done=1;h.red=[];const had=new Set();h.g.traverse(m=>had.add(m));ghostReal(h.g,true);h.g.traverse(m=>{m.raycast=()=>{};if(m.isMesh)m.userData.noShadow=1;if(!had.has(m)){m.visible=!!(hover&&hover.plan&&hover.plan.bad);h.red.push(m);}});break;}}
    if(!h.done)return;}}
{const u0=updateHover;updateHover=function(){u0.apply(this,arguments);if(tool==='paste'){if(hover&&hover.plan&&ghost.children.length&&PGH.sh!==hover.plan){PGH.sh=hover.plan;pasteHouse(hover.plan);}pasteWork(6);}else if(PGH.L&&!clip){PGH.L=null;PGH.clip=null;}};}
/* ---- the walls you used last, the newest first (kept in your profile) ---- */
function walUsed(id){const L=[id,...(profile.wlU||[]).filter(x=>x!==id)].slice(0,7);profile.wlU=L;}
function walHand(w){const cur=WALL_BY[wlNow(w?w.style:wallStyle)];if(!cur||w||isFence({style:cur.id}))return'';const L=(profile.wlU||[]).map(wlNow).filter((x,i,A)=>x!==cur.id&&A.indexOf(x)===i&&WALL_BY[x]&&avail(WALL_BY[x])).slice(0,6);
  return`<div class="wph"><i style="${esc(cur.icon||'')}"></i><b>${esc(cur.name)}</b></div>`+(L.length?`<div class="wpu" role="group" aria-label="Last used">${L.map(x=>`<button data-wl="${x}" title="${esc(WALL_BY[x].name)}" aria-label="${esc(WALL_BY[x].name)}" style="${esc(WALL_BY[x].icon||'')}"></button>`).join('')}</div>`:'');}
/* ---- beside the mouse while you draw: how many pieces, and what they cost ---- */
function walTag(txt,no){let e=EASE.tag;if(!txt||!pointer){if(e)e.hidden=true;return;}if(!e){e=EASE.tag=document.createElement('div');e.id='walTag';e.setAttribute('role','status');$('dock').parentNode.appendChild(e);}e.hidden=false;if(e._t!==txt){e._t=txt;e.textContent=txt;}e.classList.toggle('no',!!no);e.style.left=Math.min(innerWidth-150,pointer.x+20)+'px';e.style.top=Math.max(52,pointer.y-38)+'px';}
/* the wall tool's sections, always one click away beside the belt */
const WALL_SHORT={wood:'Wood',stone:'Stone',mod:'Modern',metal:'Metal',toon:'Cartoon',old:'Classics'};
function wallOpts(){const S=wallSets();if(S.length<2)return'';const c=BELT.fs||'w:'+(S.find(q=>q[2].some(x=>x.id===wallStyle))||S[0])[0];return S.map(([id])=>`<button data-act="wset:${id}" class="${c==='w:'+id?'on':''}">${WALL_SHORT[id]||id}</button>`).join('');}
