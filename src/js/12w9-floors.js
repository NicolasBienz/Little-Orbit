/* ---------- laying floors (the floors themselves: 01c) ----------
   Only Oak boards are free (the user's rule). A tile costs its ₵ when it's laid; what was paid stands on it (floor.pd) and comes back whole when it's taken away, or when another floor goes over it. Floors
   from before they cost anything have no mark and give nothing back. Undo and redo put the credits back with the tiles, a paste pays for its floors (10).
   Connectors: the floor picked in the panel costs its ₵ a tile (fill.fp = paid), a tile painted over it by hand too (fill.pt[tile] = paid). */
const floorTxt=x=>x?.price?`₵${x.price} a tile`:'Free';
function floorMark(n){delete n.pd;const p=n.ceil?0:FLOOR_BY[n.style]?.price||0;if(p)n.pd=p;}
/* pays for these tiles ([key, i, j], all of one style) and gives back what lies there now; false if there isn't enough */
function floorsPay(list,style){const p=style in FMATS&&FLOORS.some(x=>x.id===style)?FLOOR_BY[style].price:0,need=list.length*p,back=list.reduce((a,[k])=>a+(state.floors[k]?.bp?0:state.floors[k]?.pd||0),0);
  if(state.credits+back<need){toast(`Not enough credits · ${list.length} tile${list.length>1?'s':''} of ${FLOOR_BY[style].name} cost ₵${fmt(need)}`);return false;}
  begin();changed();if(back!==need)state.credits+=back-need;return true;}
function noLogFloor(st){const f=o=>{if(o&&o.style==='logf')o.style='fpine';};Object.values(st.floors||{}).forEach(f);for(const q of Object.values(st.fills||{})){if(q.floor==='logf')q.floor='fpine';for(const k in q.tiles||{})if(q.tiles[k]==='logf')q.tiles[k]='fpine';}}
/* ---- connectors ---- */
const fillPaid=f=>(f.fp||0)+Object.values(f.pt||{}).reduce((a,b)=>a+b,0);
const fillFloorCost=f=>{const S=fillShape(f),p=FLOOR_BY[f.floor]?.price||0;return S&&p?Math.ceil(fillArea(S)/(T*T)*f.levels.length*p):0;};
/* one from before floors cost anything keeps its floor for nothing, until you pick another */
const fillOld=E=>{const o=E.id&&state.fills[E.id];return!!o&&o.fp==null&&o.floor===E.f.floor;};
const fillFloorDue=E=>(fillOld(E)?0:fillFloorCost(E.f))+fillPaid({pt:E.f.pt})-(E.id?fillPaid(state.fills[E.id]):0);
function fillFloorMark(E){if(!fillOld(E))E.f.fp=fillFloorCost(E.f);}
let fillNoT=0;
function fillTilePay(f,tk,style){const base=style===f.floor,p=base?0:FLOOR_BY[style]?.price||0,back=f.pt?.[tk]||0;if(state.credits+back<p){if(performance.now()-fillNoT>2500){fillNoT=performance.now();toast(`Not enough credits · ${FLOOR_BY[style].name} costs ₵${p} a tile`);}return false;}
  if(back!==p)state.credits+=back-p;f.pt=f.pt||{};f.tiles=f.tiles||{};if(p)f.pt[tk]=p;else delete f.pt[tk];if(base)delete f.tiles[tk];else f.tiles[tk]=style;return true;}
/* ---- a floor's picture runs on from tile to tile: its uv say where on the lot it is ---- */
{const f0=makeFloor;makeFloor=function(rec){const o=f0(rec);if(!rec.ceil&&o.isMesh){const uv=o.geometry.attributes.uv;if(uv)for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)+rec.i,uv.getY(k)+rec.j);}return o;};}
/* the tile under the mouse shows the real floor, red when you can't pay for it */
const FL_BAD=new THREE.Color(0xff5a5a),flGhost=new Map();
function flGhostMat(id,bad){const k=id+(bad?1:0),b=FMATS[id]||FMATS.oak;let m=flGhost.get(k);if(!m){m=b.clone();m.onBeforeCompile=b.onBeforeCompile;m.customProgramCacheKey=b.customProgramCacheKey;if(b.onBeforeRender)m.onBeforeRender=function(...a){b.onBeforeRender(...a);if(m.map!==b.map||m.normalMap!==b.normalMap){m.map=b.map;m.normalMap=b.normalMap;if(!bad)m.emissiveMap=b.emissiveMap;m.needsUpdate=true;}};
    if(bad){m.color.copy(FL_BAD);m.emissive.set(0x661018);m.emissiveMap=null;m.emissiveIntensity=1;}flGhost.set(k,m);}return m;}
{const h0=setHL;setHL=function(F,i0,j0,i1,j1,bad){h0(F,i0,j0,i1,j1,bad);if(tool!=='floor'){hl.material=hlMat;return;}let lot;for(const[k,v]of LF)if(v===F)lot=k;const l=[];let need=0;const p=FLOOR_BY[floorStyle]?.price||0;for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){l.push([i,j]);const o=state.floors[fk(lot,i,j,lvl)];if(o?.style!==floorStyle)need+=p-(o?.pd||0);}
  hl.geometry.dispose();hl.geometry=lotGeo(F,l,lvl*WALL_H+.075,true,2);hl.material=flGhostMat(floorStyle,need>state.credits);};}
/* ---- the build menu: a section, then its floors ---- */
function floorCards(B){const S=FLOOR_SETS.map(([id,n])=>[id,n,FLOORS.filter(x=>x.set===id&&avail(x))]).filter(q=>q[2].length),c=S.find(q=>q[0]===B.fs);
  if(!c){B.fs=null;return S.map(([id,n,L])=>{const on=L.find(x=>x.id===floorStyle);return{key:'fset:'+id,act:'fset:'+id,name:n,price:`${L.length} ${L.length===1?'style':'styles'}`,icon:(on||L[id==='wood'?Math.min(2,L.length-1):0]).icon,fset:id,on:!!on};});}
  B.path='Floors › '+c[1];return c[2].map(s=>({key:'floor:'+s.id,act:'floor:'+s.id,name:s.name,price:floorTxt(s),icon:s.icon,on:floorStyle===s.id}));}
