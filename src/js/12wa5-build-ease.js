/* ---------- building a house, made easier: what was found by building one with the mouse ----------
   · nothing turns red under the mouse just because you've put something there: the red ghost waits until the mouse moves on (EASE.at)
   · with walls lowered you still see the windows and doors you've placed while a window or door is in your hand (easeShow)
   · a blueprint or a copied area is shown as what it is, the whole house, not only its ground (pasteHouse)
   · the wall tool: the wall in your hand and your last ones in its panel (walHand), what a line costs beside the mouse (walTag)
   · thin things (stairs, a ladder) are hit a few pixels off as well: pickNear, 05's clickable */
var EASE={at:null,sg:null,sk:'',tag:null},PGH={clip:null,L:null,it:null,done:0};
/* ---- quiet after placing ---- */
{const c0=commit;commit=function(){if(!fp&&pointer&&tool!=='pick'&&tool!=='look')EASE.at={x:pointer.x,y:pointer.y};return c0.apply(this,arguments);};
 const u0=updateHover;updateHover=function(){const D=EASE.gw;u0.apply(this,arguments);if(drag?.type==='wall'&&drag.rm&&drag.ci===drag.si&&drag.cj===drag.sj)walTag(drag.rm.txt,drag.rm.no);if(drag?.type!=='wallrun'&&EASE.hid)wallsHide();if(drag?.type!=='wall'){if(tool==='item'&&hover&&hover.why==='ground')walTag('Only on the ground',1);else if(!PULL.on)walTag();roomHover();if(D){/* the pieces shown while drawing aren't needed any more */EASE.gw=null;for(const g of D.values()){g.removeFromParent();g.traverse(m=>{if(m.isMesh&&m.userData.own)m.geometry.dispose();});}}}else EASE.gw=drag.gw;let v=true;const a=EASE.at;if(a){if(fp||!pointer||Math.hypot(pointer.x-a.x,pointer.y-a.y)>14)EASE.at=null;else if(hover?(hover.bad||hover.why||hover.plan&&hover.plan.bad):tool==='door'||tool==='window')v=false;}ghost.visible=v;easeShow();if(!fp&&!intro&&!drag&&EASE.mk!==DMV&&houseMark(2))EASE.mk=DMV;};}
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
  const lim=groundT()+.3,L=[];for(const q of objs.items.values()){const r=state.items[q.userData.key];if(!r||!r.lot||q.userData.l!==lvl&&!(q.userData.l<lvl&&LF.has(r.lot)&&reachUp(q,LF.get(r.lot))>R-(LF.get(r.lot).s||0)+LY(r.lot,lvl)+.12)||!q.visible)continue;if(!q.userData.peR){const b=new THREE.Box3().setFromObject(q);q.userData.peR=b.isEmpty()?0:b.getBoundingSphere(_peS).radius;q.userData.peC=_peS.center.clone().sub(q.position);}
    _peS.center.copy(q.position).add(q.userData.peC);_peS.radius=q.userData.peR+.3;if(q.userData.peR&&ray.ray.intersectsSphere(_peS))L.push(q);}
  if(!L.length)return o;const w=canvas.clientWidth||1,h=canvas.clientHeight||1;
  for(const r of[5,10,15])for(let i=0;i<8;i++){const a=i*Math.PI/4;_peN.set(ndc.x+Math.cos(a)*r*2/w,ndc.y+Math.sin(a)*r*2/h);_peR.setFromCamera(_peN,camera);const H=_peR.intersectObjects(L,true)[0];if(!H||H.distance>lim)continue;let q=H.object;while(q&&!q.userData.kind)q=q.parent;if(q&&(q.userData.l===lvl||tallHere(q,H.point)))return _peO=q;}return o;}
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
const WALL_SHORT={wood:'Wood',stone:'Stone',mod:'Modern',metal:'Metal',toon:'Fantasy',old:'Classics'};
function wallOpts(){const S=wallSets();if(S.length<2)return'';const c=BELT.fs||'w:'+(S.find(q=>q[2].some(x=>x.id===wallStyle))||S[0])[0];return S.map(([id])=>`<button data-act="wset:${id}" class="${c==='w:'+id?'on':''}">${WALL_SHORT[id]||id}</button>`).join('');}
/* ---- building is quick in a big house: only what really changed is made again ----
   houseRedo() instead of rebuild() after a change to walls, floors, doors or windows: every wall and floor tile carries a line of text that says all its look depends on (its own record, openings, corners, neighbours,
   whether it's cut low, rooms beside it); the ones whose text is still the same stay as they are. Anything new a wall's or a tile's shape depends on has to go into wallSig or floorSig.
   houseSwap(old) is the same for undo and redo: if only the house differs, things and lots stay. */
const _hsN=(v)=>Math.round(v*60);
function endMap(){const M=new Map();for(const[k,w]of Object.entries(state.walls)){const t=k+w.style+(w.h||1)+(w.a||0)+(w.b??6)+(w.cv||'');for(const e of wallEnds(w)){const q=w.lot+w.l+','+e;(M.get(q)||M.set(q,[]).get(q)).push(t);}}for(const L of M.values())L.sort();return M;}
/* its two ends, and those of its whole square when it's a shorter piece */
function wallEnds(w){const L=[wallP(w,0),wallP(w,1)];if(w.a||w.b!=null&&w.b<6){const f={...w};delete f.a;delete f.b;L.push(wallP(f,0),wallP(f,1));}return[...new Set(L.map(p=>_hsN(p[0])+','+_hsN(p[1])))];}
function wallSig(w,k,M){const D=doorsOn(k);let s=JSON.stringify(w)+(fhOf(w.lot)?'h'+UPH(w,0)+LY(w.lot,w.l)+'/'+[-1,0,1,2].map(u=>SH(w.lot,(w.l||0)+u)):'')+(wallCut(w)?'c':'')+'~'+(state.walls[wk(w.lot,w.i,w.j,w.d,(w.l||0)+1)]?1:0)+'~'+(state.windows?.[k]?JSON.stringify(state.windows[k]):'')+JSON.stringify(winHoles(w))+(state.doors[k]?JSON.stringify(state.doors[k]):'')+(D?JSON.stringify(D):'')+JSON.stringify(state.lots[w.lot]?.hs||0)+'~';
  for(const e of wallEnds(w))s+=(M.get(w.lot+w.l+','+e)||[]).join()+';';if(!isFence(w)){/* which of its faces look into a room */const o=objs.walls.get(k),q=o&&o.userData.wl?o.userData.wl.f.quaternion:null;const RT=roomTris(w.lot,w.l||0),C=curvesAt(w.lot,w.l||0);if(o&&q&&o.userData.hsT===RT&&(o.userData.hsC===C||!C.length))s+=o.userData.hsI;else{const i=wallIns(w,q||winFrameAt(w).quaternion)+'';s+=i;if(o){o.userData.hsT=RT;o.userData.hsC=C.length?C:null;o.userData.hsI=i;}}}return s;}
/* a storey none of whose closing walls changed keeps the rooms worked out for it before; the same rooms are the same list, so its walls needn't look again */
const _hsRooms=new Map();
function roomsKeep(){const G=new Map(),old=new Map(_hsRooms);_hsRooms.clear();for(const[k,w]of Object.entries(state.walls))if(!isFence(w)&&(wallShut(w)||w.d===4)){const q=w.lot+'|'+(w.l||0);G.set(q,(G.get(q)||'')+k+(w.cv||'')+(w.h||'')+';');}roomCache=new Map();
  for(const[q,sg]of G){const[lot,l]=q.split('|'),F=LF.get(lot);if(!F)continue;const sig=sg+F.w+','+F.h,o=old.get(q);if(o&&o.sig===sig){for(const[k,v]of o.L)roomCache.set(k,v);_hsRooms.set(q,o);continue;}
    const t=roomTris(lot,+l),tk='t'+lot+'|'+l,ot=o&&o.L.find(e=>e[0]===tk)?.[1];if(ot&&ot.size===t.size&&[...t].every(x=>ot.has(x)))roomCache.set(tk,ot);const C=curvesAt(lot,+l),E=curveEnds(lot,+l);_hsRooms.set(q,{sig,L:[[tk,roomCache.get(tk)],['c'+q,C],['e'+q,E]]});}}
function floorSig(f){return JSON.stringify(f)+(overStairs(f)?'s':'')+JSON.stringify(floorHalf(f)||0)+JSON.stringify(midHoles(f)||0);}
function houseRedo(){if(!state||WL.mini||typeof LND==='object'&&LND.defer)return rebuild();DMV=(DMV||0)+1;WTL=null;finishBlueprints();roomsKeep();const M=endMap(),hit=new Set();let n=0;
  for(const[kind,sig]of[['walls',(r,k)=>wallSig(r,k,M)],['floors',floorSig]]){
    for(const k of[...objs[kind].keys()])if(!state[kind][k]){hit.add(k.split('|')[0]);removeObj(kind,k);n++;}
    for(const[k,r]of Object.entries(state[kind])){if(!LF.has(r.lot))continue;const s=sig(r,k),o=objs[kind].get(k);if(o&&o.userData.hs===s)continue;/* the first time after a full rebuild nothing is marked yet: see houseMark */if(o)removeObj(kind,k);addObj(kind,k,r);const q=objs[kind].get(k);if(q)q.userData.hs=s;hit.add(r.lot);n++;}}
  /* a roof's gables wear the wall below */for(const[k,it]of Object.entries(state.items))if(it.type==='roof'&&hit.has(it.lot)&&objs.items.has(k)){const s=roofWallId(it)+'';const o=objs.items.get(k);if(o.userData.hsR===undefined)o.userData.hsR=houseRedo.rw?.[k]??s;if(o.userData.hsR!==s){removeObj('items',k);addObj('items',k,it);const q=objs.items.get(k);if(q)q.userData.hsR=s;}}
  /* what hangs on a wall hangs further out on logs: another wall behind it, another depth (paintWallOff, 12w) */if(hit.size)for(const[k,it]of Object.entries(state.items)){if(!hit.has(it.lot))continue;const o=objs.items.get(k);if(o&&o.userData.woff!==undefined&&o.userData.woff!==paintWallOff(it)+''){removeObj('items',k);addObj('items',k,it);}}
  if(state.bridges&&Object.keys(state.bridges).length)rebuildSky();if(state.fills&&Object.keys(state.fills).length)rebuildFills();if(!showAll||cutaway)BLT.walk=false;/* the kit's own look at its neighbours is done already */WL.v=DMV;return n;}
/* what stands now is as it should be: write its text on it (while you're building, a little ahead of the first change) */
function houseMark(ms=1e9){const t=performance.now();let M=null;for(const[kind,sig]of[['walls',(r,k)=>wallSig(r,k,M||(M=houseMark.v===DMV?houseMark.m:(houseMark.v=DMV,houseMark.m=endMap())))],['floors',floorSig]])for(const[k,o]of objs[kind]){if(o.userData.hs!==undefined)continue;const r=state[kind][k];if(r)o.userData.hs=sig(r,k);if(performance.now()-t>ms)return false;}
  houseRedo.rw=houseRedo.rw||{};for(const[k,it]of Object.entries(state.items))if(it.type==='roof')houseRedo.rw[k]=roofWallId(it)+'';return true;}
function houseSwap(o){const same=k=>JSON.stringify(o[k]??null)===JSON.stringify(state[k]??null);if(!Object.keys({...o,...state}).every(k=>['walls','floors','doors','windows','credits','savedAt','storage','stLk','stDna'].includes(k)||same(k)))return rebuild();
  state.items=o.items;state.lots=o.lots;for(const k of['walls','floors'])for(const[q,r]of Object.entries(state[k])){const w=o[k][q];if(w&&JSON.stringify(w)===JSON.stringify(r))state[k][q]=w;}
  LF.clear();for(const[id,r]of Object.entries(state.lots))LF.set(id,prepLot(r));houseRedo();if(selLot)showArrows();}
/* walls taken away: a floor they alone carried goes with them (it would hang in the sky). W = the walls that went. A floor stays while a wall, stairs or a pillar still stands under some part of it, or anything
   stands on it. Belongs to the same undo step. Gives back how many tiles went */
function airFloors(W){let n=0;const at=w=>{const S=new Set();for(const t of[.02,.25,.5,.75,.98]){const p=wallP(w,t);for(const a of[-.03,.03])for(const b of[-.03,.03])S.add(Math.floor(p[0]+a)+','+Math.floor(p[1]+b));}return S;},G=new Map();
  for(const w of W)if(!isFence(w)){const k=w.lot+'|'+((w.l||0)+1);G.set(k,[...(G.get(k)||[]),w]);}
  const PI=new Set((BROOMS.house.find(r=>r[0]==='pillars')||[,,[]])[2]);
  for(const[q,L]of G){const[lot,ls]=q.split('|'),l=+ls,T=new Map();for(const[k,f]of Object.entries(state.floors))if(f.lot===lot&&(f.l||0)===l&&!f.ceil)T.set(f.i+','+f.j,k);if(!T.size||Object.values(state.fills||{}).some(f=>(f.a?.lot===lot||f.b?.lot===lot)&&(f.levels||[]).includes(l)))continue;
    const held=new Set();for(const w of Object.values(state.walls))if(w.lot===lot&&((w.l||0)===l||(w.l||0)===l-1&&!isFence(w)&&!w.h))for(const c of at(w))held.add(c);
    for(const r of Object.values(state.items))if(r.lot===lot&&((r.l||0)===l||(r.l||0)===l-1&&(isStair(r)||PI.has(r.type)))){const f=footRect(r);for(let i=Math.floor(f.x0+.01);i<f.x1-.01;i++)for(let j=Math.floor(f.y0+.01);j<f.y1-.01;j++)held.add(i+','+j);}
    const seen=new Set();for(const w of L)for(const s of at(w)){if(!T.has(s)||seen.has(s))continue;const g=[s];let ok=false;seen.add(s);for(let h=0;h<g.length;h++){const[i,j]=g[h].split(',').map(Number);if(held.has(g[h]))ok=true;for(const c of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){const k=c+'';if(T.has(k)&&!seen.has(k)){seen.add(k);g.push(k);}}}
      if(!ok)for(const c of g){const k=T.get(c),f=state.floors[k];if(f.bp)bpRefund(f.bp);else state.credits+=priceOf('floors',f);delete state.floors[k];n++;}}}
  return n;}
/* ---- one click for a whole room: with a wall in hand, a click inside a closed room gives all the walls round it this design; Shift and a click on a wall does it for the side you see: the room there, or the outside of the building.
   One step to undo, doors and windows stay. A curve that would have to be cut up another way (logs) is laid again when nothing is in it or on it, else it stays as it is ---- */
addEventListener('pointermove',e=>{EASE.sh=e.shiftKey;},true);for(const t of['keydown','keyup'])addEventListener(t,e=>{if(e.key==='Shift')EASE.sh=t==='keydown';},true);
/* which room a spot is in: its number, -1 = outside */
function roomNr(lot,l,x,y){const C=curvesAt(lot,l),p=C.length?cvSame(C,x,y):[x,y],n=roomTris(lot,l).id.get(triAt(...p).join());return n===undefined?-1:n;}
/* the walls with this room (-1: the outside) on one side; outside only those of the building `from` belongs to */
function roomWalls(lot,l,id,from){const A=Object.entries(state.walls).filter(([,w])=>w.lot===lot&&(w.l||0)===l&&!w.bp&&wallShut(w)),o=[];
  for(const[k,w]of A){let hit=false;for(const t of[.2,.5,.8]){const p=wallP(w,t),e=wallP(w,t+.02),n=Math.hypot(e[0]-p[0],e[1]-p[1])||1,N=[-(e[1]-p[1])/n,(e[0]-p[0])/n];for(const s of[-.12,.12])if(roomNr(lot,l,p[0]+N[0]*s,p[1]+N[1]*s)===id)hit=true;if(hit)break;}if(hit)o.push(k);}
  if(id>=0||!from)return o;const key=p=>Math.round(p[0]*50)+','+Math.round(p[1]*50),at=new Map(),S=new Set([from]),q=[from];for(const[k,w]of A)for(const e of[0,1]){const c=key(wallP(w,e));at.set(c,[...(at.get(c)||[]),k]);}
  while(q.length){const w=state.walls[q.pop()];if(w)for(const e of[0,1])for(const k of at.get(key(wallP(w,e)))||[])if(!S.has(k)){S.add(k);q.push(k);}}return o.filter(k=>S.has(k));}
/* low walls make no room: the ones as high as `from` that join it, end to end */
function lowWalls(from){const f=state.walls[from],key=p=>Math.round(p[0]*50)+','+Math.round(p[1]*50),at=new Map(),S=new Set([from]);for(const[k,w]of Object.entries(state.walls))if(w.lot===f.lot&&(w.l||0)===(f.l||0)&&w.h===f.h&&!w.bp&&!isFence(w))for(const e of[0,1]){const c=key(wallP(w,e));at.set(c,[...(at.get(c)||[]),k]);}
  for(const q of S)for(const e of[0,1])for(const k of at.get(key(wallP(state.walls[q],e)))||[])S.add(k);return[...S];}
/* what a click would do now */
function roomPlan(K,name,sh){const chg=K.filter(k=>state.walls[k].style!==wallStyle);if(!chg.length)return null;const wd=CREATIVE?0:wallCost(chg.map(k=>({...state.walls[k],style:wallStyle}))),no=wd>crHave();return{K:chg,sh,wd,no,txt:`${name} · ${chg.length} wall${chg.length>1?'s':''}`+(CREATIVE?'':wd?` · ₵${fmt(wd)}`:' · Free')};}
let _rmK='',_rmV=null;
function roomHover(){EASE.rm=null;if(fp||intro||drag||tool!=='wall'||!pointer||isFence({style:wallStyle})||lvl>=maxLv()){_rmK='';return;}let k='',f=null;
  if(EASE.sh){let h,a,w;/* the first wall of this storey (those above are hidden, but hit) */for(h of ray.intersectObjects(groups.walls.children,true)){a=h.object;while(a&&!a.userData.kind)a=a.parent;w=a&&state.walls[a.userData.key];if(w&&(w.l||0)===lvl)break;w=null;}if(!w||w.bp||isFence(w))return;if(!wallShut(w)){k='l'+a.userData.key;f=()=>roomPlan(lowWalls(a.userData.key),'Low wall',1);}else{const F=LF.get(w.lot),g=p=>[p.dot(F.ex)/T+F.w/2,p.dot(F.ez)/T+F.h/2],t=cl(wallLocal(w,...g(h.point))[0],.1,.9),p=wallP(w,t),e=wallP(w,t+.02),n=Math.hypot(e[0]-p[0],e[1]-p[1])||1,N=[-(e[1]-p[1])/n,(e[0]-p[0])/n],c=g(camera.position),s=(c[0]-p[0])*N[0]+(c[1]-p[1])*N[1]>0?.12:-.12,id=roomNr(w.lot,lvl,p[0]+N[0]*s,p[1]+N[1]*s);
    k='s'+a.userData.key+id;f=()=>roomPlan(roomWalls(w.lot,lvl,id,a.userData.key),id<0?'Outside':'Room',1);}}
  else{const P=pickLot();if(!P||Math.hypot(P.gi-Math.round(P.gi),P.gj-Math.round(P.gj))<.36)return;const id=roomNr(P.lot,lvl,P.gi,P.gj);if(id<0)return;k='r'+P.lot+lvl+'|'+id;f=()=>roomPlan(roomWalls(P.lot,lvl,id),'Room',0);}
  k+=wallStyle+DMV+(crHave()>>4)+Object.keys(state.walls).length;if(k!==_rmK){_rmK=k;_rmV=f();}EASE.rm=_rmV;if(_rmV){marker.visible=false;walTag(_rmV.txt,_rmV.no);}}
function roomPaint(m){const K=m.K.filter(k=>state.walls[k]&&state.walls[k].style!==wallStyle);if(!K.length)return;if(m.no)return crCan(m.wd,wallsTxt(K.length));
  walUsed(wallStyle);begin();changed();let n=0,kept=0;const done=new Set();
  for(const k of K){if(done.has(k)||!state.walls[k])continue;const w=state.walls[k];
    if(w.d===4&&(w.style==='log')!==(wallStyle==='log')){const R=cvRun(w).cv,ks=R.map(segKey);for(const q of ks)done.add(q);
      if(R.length<w.cv[5]||ks.some(q=>state.doors[q]||state.windows?.[q]||state.walls[wk(w.lot,state.walls[q].i,state.walls[q].j,4,(w.l||0)+1)])){kept+=R.length;continue;}
      const S=cvLay(w.lot,w.l||0,wallP(R[0],0).map(cvR),wallP(R[R.length-1],1).map(cvR),Math.round(w.cv[3]*180/Math.PI),wallStyle).map(s=>({...s,style:wallStyle}));for(const q of ks)cvDrop(q);wallsPay(S);for(const s of S)state.walls[segKey(s)]=s;n+=S.length;continue;}
    wallBack(w);const r={...w,style:wallStyle};delete r.bp;wallsPay([r]);state.walls[k]=r;n++;}
  autoRoof([...new Set(K.map(k=>k.split('|')[0]))].filter(q=>state.lots[q]),lvl);doorsFix();houseRedo();commit();hoverKey='~';toast(`${n} wall${n===1?'':'s'} replaced`+(kept?` · ${kept} curved ${kept===1?'piece stays':'pieces stay'}: something is in or on ${kept===1?'it':'them'}`:''),n>0);}
/* ---- a wall you slide isn't also shown where it stood (K its pieces, but those in keep; nothing = all are shown again) ---- */
function wallsHide(K,keep){for(const[o,v]of EASE.hid||[])o.visible=v;EASE.hid=null;if(!K)return;const S=new Set(K.filter(k=>!keep.includes(k)));if(!S.size)return;EASE.hid=[];for(const g of[groups.walls,groups.doors,groups.windows])for(const o of g?g.children:[])if(S.has(o.userData.key)){EASE.hid.push([o,o.visible]);o.visible=false;}}
