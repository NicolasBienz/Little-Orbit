/* ---------- things on a lot keep to the fine floor grid: 3 × 3 small squares on every tile ----------
   rec.gx, rec.gy: where the thing stands on its lot, in tile units (i, j stay the tile that spot is on, so code that
   looks a tile up still works). Older saves have no gx: those stand in the middle of their tile.
   A thing covers whole small squares, as many as its real size needs (measured from its model, turned the way it
   faces), and the squares it covers have to be on the lot, free of other things and with no wall through them.
   Stairs still take a whole tile. Paintings take no floor: they slide along their wall a small square at a time.
   Keys: a tile's key plus '|s' and where in the tile it stands (in sixths of a tile), '|t' for something on a table
   (the table's key plus '|t'), '|w' side '@' where along the wall for a painting, '|c' for what hangs from the ceiling (since 31 December; before, a lamp had a floor thing's key: ceilAway) */
var FOOT_C={};
function itemC(rec){return rec.gx!=null?[rec.gx,rec.gy]:[rec.i+.5,rec.j+.5];}
/* its outline from above, in its own frame (meters, x along it, z across), at size 1 (things that grow scale it) */
function footBox(rec){const def=ITEM_BY[rec.type],s=rec.sz||1;if(!def)return{x0:-.3,x1:.3,z0:-.3,z1:.3};
  if(def.stretch){const L=(rec.len||2)*SOFA.SC/2,c=(rec.off||0)*SOFA.SC,D=.42*SOFA.SC;return{x0:c-L,x1:c+L,z0:-SUB/2-D,z1:-SUB/2+D};}
  const ck=def.sty?rec.type+'|'+styKey(rec):rec.type;let b=FOOT_C[ck];const ms=modelMiss.n;
  /* measured from its parts, leaving out flat light pools on the ground, hidden pick pads and what's high overhead
     (a street lamp's arm): those don't stand on the floor */
  if(!b){try{const o=def.make(def.sty?{...rec,sz:1}:{});o.updateMatrixWorld(true);const B=new THREE.Box3(),P=new THREE.Box3();
      o.traverse(m=>{if(!m.isMesh||!m.visible||m.userData.fine||m.userData.soft||m.userData.ink&&def.sty||m.material?.visible===false)return;P.setFromObject(m);if(P.isEmpty()||P.max.y-P.min.y<.01||P.min.y>2.2)return;B.union(P);});
      if(!B.isEmpty()&&B.max.x-B.min.x>.05&&B.max.z-B.min.z>.02){b={x0:B.min.x,x1:B.max.x,z0:B.min.z,z1:B.max.z};if(ms===modelMiss.n)FOOT_C[ck]=b;}}catch(e){}
    if(!b){const r=radOf(rec.type);b={x0:-r,x1:r,z0:-r,z1:r};}}
  if(rec.type==='bed'&&!def.sty&&(rec.bw||rec.bl)){const D=bedDim(rec);return{x0:b.x0-D.dx,x1:b.x1+D.dx,z0:b.z0,z1:b.z1+D.dz};}
  return s===1?b:{x0:b.x0*s,x1:b.x1*s,z0:b.z0*s,z1:b.z1*s};}
/* the small squares it covers: {x0,y0,x1,y1} in tile units, w × h squares, (dx, dy) from where it stands to their middle.
   c: where it stands (default: where it is), r: how it's turned in quarter turns */
function footRect(rec,c,r){c=c||itemC(rec);r=r??(rec.rot||0);if(ITEM_BY[rec.type]?.pipe)return{x0:c[0]-1/6,x1:c[0]+1/6,y0:c[1]-1/6,y1:c[1]+1/6,w:1,h:1,dx:0,dy:0};
  if(ITEM_BY[rec.type]?.stairs){const md=rec.type==='spiral',i=md?cvR(c[0]-.5):Math.floor(c[0]),j=md?cvR(c[1]-.5):Math.floor(c[1]);const ex=stairExt(rec),q=Math.round(r)&3;return{x0:i-(q===3?ex:0),y0:j-(q===2?ex:0),x1:i+1+(q===1?ex:0),y1:j+1+(q===0?ex:0),w:3,h:3,dx:0,dy:0};}
  const b=footBox(rec),th=r*Math.PI/2,cs=Math.cos(th),sn=Math.sin(th);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(const x of[b.x0,b.x1])for(const z of[b.z0,b.z1]){const u=(x*cs+z*sn)/T,v=(z*cs-x*sn)/T;x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v);}
  /* a few centimeters over a square's edge doesn't take the next square */
  const w=Math.max(1,Math.ceil((x1-x0)*3-.15)),h=Math.max(1,Math.ceil((y1-y0)*3-.15)),sq=ITEM_BY[rec.type]?.fac||ITEM_BY[rec.type]?.sbelt,dx=sq?0:(x0+x1)/2,dy=sq?0:(y0+y1)/2,mx=c[0]+dx,my=c[1]+dy;/* factory pieces sit centred on their squares, so belts and ports line up exactly */
  return{x0:mx-w/6,x1:mx+w/6,y0:my-h/6,y1:my+h/6,w,h,dx,dy};}
/* where it stands when the mouse is at (gi, gj): its squares centred on the mouse, snapped to the grid, kept on the lot */
/* the middle of the round tower (gi, gj) is in: curved walls of this storey that make a whole circle → [x, y, r] in tiles */
function towerMid(lot,l,gi,gj){const G=new Map();for(const w of Object.values(state.walls))if(w.d===4&&w.lot===lot&&(w.l||0)===l&&!w.h&&!w.bp&&w.cv[2]){const q=arcOf(w),r=Math.abs(q.r),x=q.x-q.r*Math.sin(q.a),y=q.y+q.r*Math.cos(q.a),k=x.toFixed(2)+','+y.toFixed(2)+','+r.toFixed(2),g=G.get(k)||{x,y,r,a:0};g.a+=Math.abs(q.k);G.set(k,g);}
  let b=null;for(const g of G.values())if(g.a>Math.PI*1.95&&Math.hypot(gi-g.x,gj-g.y)<g.r&&(!b||g.r<b.r))b=g;return b;}
/* a spiral stair pointed at the middle of a round tower stands right in the middle; in one too small for a whole tile it always does */
function snapOrigin(rec,gi,gj,r,F){if(rec.type==='spiral'){const g=towerMid(rec.lot,rec.l||0,gi,gj);if(g&&g.r>.95&&(g.r<1.45||Math.hypot(gi-g.x,gj-g.y)<.5))return[cvR(g.x),cvR(g.y)];}if(ITEM_BY[rec.type]?.stairs)return[cl(Math.floor(gi),0,F.w-1)+.5,cl(Math.floor(gj),0,F.h-1)+.5];
  const f=footRect(rec,[0,0],r),ex=cl(Math.round((gi-f.w/6)*3),0,Math.max(0,F.w*3-f.w))/3,ey=cl(Math.round((gj-f.h/6)*3),0,Math.max(0,F.h*3-f.h))/3;
  const q=v=>Math.round(v*1e6)/1e6;return[q(ex+f.w/6-f.dx),q(ey+f.h/6-f.dy)];}
/* a thing with a back turns it to the nearest wall by itself, a microwave stands the way of the worktop under it, until you turn it by hand (ROTH; 0 again with the next thing you pick) */
/* not the sofas: they are placed as they always were (the user's rule) */
var ROTH=0;const BACKED=new Set('microwave bed nightstand pod kcounter stove sink cupboard fridge vend shower toilet nfiling lubooks xvend'.split(' '));
function backTurn(P){if(TUCK.on.has(itemType))return seatTurn(P);if(ROTH||moving)return;if(itemType==='microwave'){const k=tableAim(P.lot,P.F,lvl)||lotTableAt(P.lot,lvl,P.gi,P.gj);if(k&&state.items[k]){rot=(state.items[k].rot||0)*2%8;return;}}if(!BACKED.has(itemType))return;
  const i=Math.floor(P.gi),j=Math.floor(P.gj),x=P.gi-i,y=P.gj-j,g=[[i,j,0,y],[i,j,1,x],[i,j+1,0,1-y],[i+1,j,1,1-x]].map(([a,b,d,s])=>{const w=state.walls[wk(P.lot,a,b,d,lvl)];return w&&!w.bp&&!isFence(w)?s:9;}),m=Math.min(...g);if(m>.7)return;const r=rot/2;if(g[r]===undefined||g[r]>m+.08)rot=g.indexOf(m)*2;}
const tileOf=(F,c)=>[cl(Math.floor(c[0]+1e-6),0,F.w-1),cl(Math.floor(c[1]+1e-6),0,F.h-1)];
/* is there room for rec (lot, l, gx, gy, type, rot, ...) where it is? {ok, why, f}. selfKey: the thing being moved.
   o.edge false: it may reach past the lot's edge (a statue made big) */
function lotFits(F,rec,selfKey,o={}){const l=rec.l||0,f=footRect(rec),e=1e-4,st=!!ITEM_BY[rec.type]?.stairs;
  if(o.edge!==false&&(f.x0<-e||f.y0<-e||f.x1>F.w+e||f.y1>F.h+e))return{ok:false,why:'edge',f};
  /* water pipes lie under everything and go through walls: only another pipe is in their way (12zt2) */if(ITEM_BY[rec.type]?.pipe){const k=itemKeyFor(rec);return k!==selfKey&&state.items[k]?{ok:false,why:'another pipe',f}:{ok:true,why:'',f};}
  /* walls on this storey: d 1 is the line x = i from j to j+1, d 0 the line y = j from i to i+1. One along its edge is fine */
  for(const w of Object.values(state.walls)){if(w.lot!==rec.lot||(w.l||0)!==l)continue;
    if(w.d===4){if(cvInRect(w,f.x0+.03,f.x1-.03,f.y0+.03,f.y1-.03))return{ok:false,why:'a wall',f};continue;}
    if(w.d>1){/* a diagonal: does it pass through the inside of the footprint? */const D=WALL_DIR[w.d];let t0=wallA(w),t1=wallB(w);for(const[p,v,lo,hi]of[[w.i,D[0],f.x0+.03,f.x1-.03],[w.j,D[1],f.y0+.03,f.y1-.03]]){const a=(lo-p)/v,b=(hi-p)/v;t0=Math.max(t0,Math.min(a,b));t1=Math.min(t1,Math.max(a,b));}if(t1>t0+1e-3)return{ok:false,why:'a wall',f};continue;}
    if(w.d===1?(w.i>f.x0+e&&w.i<f.x1-e&&w.j+wallA(w)<f.y1-e&&w.j+wallB(w)>f.y0+e):(w.j>f.y0+e&&w.j<f.y1-e&&w.i+wallA(w)<f.x1-e&&w.i+wallB(w)>f.x0+e))return{ok:false,why:'a wall',f};}
  /* other things on the floor (not paintings, not what stands on a table); stairs also take the hole above them */
  /* paths lie under things and ceiling lights hang over them: neither takes floor room from the other */
  const ov=!!ITEM_BY[rec.type]?.over;
  const f9=f;for(const[k,it]of Object.entries(state.items)){if(it.lot!==rec.lot||it.y||ITEM_BY[it.type]?.wall||ov||ITEM_BY[it.type]?.over||(selfKey&&(k===selfKey||k.startsWith(selfKey+'|'))))continue;
    const il=it.l||0,ist=!!ITEM_BY[it.type]?.stairs;if(!(il===l||(ist&&il===l-1)||(st&&il===l+1)))continue;
    if(typeof facApart==='function'&&facApart(rec,it))continue;/* a floating belt passes over belts on the floor */
    /* a long flight's foot takes no room in the storey above */const g=footRect(ist&&il===l-1&&it.sl>2?{...it,sl:2}:it),f=st&&il===l+1&&rec.sl>2?footRect({...rec,sl:2}):f9;if(g.x0<f.x1-e&&g.x1>f.x0+e&&g.y0<f.y1-e&&g.y1>f.y0+e&&!tuckOk(rec,it,selfKey))return{ok:false,why:'the '+(ITEM_BY[it.type]?.name||it.type).toLowerCase(),f};}
  return{ok:true,why:'',f};}
/* Upstairs a thing needs something under it: every tile it really covers (more than a tenth of a tile) has a floor (or one still being built), a ceiling of the storey below, or a roof, stairs, a belt or the like within a step of that height.
   Asked only when he puts something down by hand (05) or a copied piece (13zy-cell-copy), never of what stands already: old saves keep things in mid-air, and those can still be turned, sold and picked up. Free: what hangs, roofs, pillars on the grid's lines, chimneys, pipes, stairs, factory things (they have legs). */
const NO_FLOOR_UP='It needs a floor under it';
function waiNoFloor(F,rec,f){const l=rec.l||0,d=ITEM_BY[rec.type];if(!l||rec.y||!d||d.wall||d.ceil||d.over||d.pipe||d.roof||d.edge||d.chim||d.stairs||d.fac||d.sbelt||d.line)return false;
  f=f||footRect(rec);const m=.1,Y=LY(rec.lot,l),W=Math.min(m,(f.x1-f.x0)/3),H=Math.min(m,(f.y1-f.y0)/3);
  for(let i=Math.floor(f.x0+W);i<f.x1-W;i++)for(let j=Math.floor(f.y0+H);j<f.y1-H;j++){if(state.floors[fk(rec.lot,i,j,l)]||state.floors[fk(rec.lot,i,j,l-1)+'|c'])continue;
    const x=(Math.max(i,f.x0)+Math.min(i+1,f.x1))/2,y=(Math.max(j,f.y0)+Math.min(j+1,f.y1))/2,p=lp(F,x,y,Y).normalize();if(!lotSurfaces(p).concat(fillSurfaces(p)).some(s=>{const h=typeof s==='number'?s:s.h,g=lp(F,x,y,Y).length()-R;return h>g-.5&&(h<g+.5||/* through a sloping roof, and up out of it: a flag, a lamp post */h<g+6&&shapeMap(rec).top*(rec.sz||1)>h-g+.25);}))return true;}
  return false;}
/* a lamp from before 31 December has the key of what now comes to stand right under it: it gets its own */
function ceilAway(key){const r=state.items[key],k=key+'|c';if(!r||!ITEM_BY[r.type]?.ceil||key.endsWith('|c')||state.items[k])return false;removeObj('items',key);delete state.items[key];state.items[k]=r;addObj('items',k,r);return true;}
/* the key a lot thing is kept under */
function itemKeyFor(rec){const def=ITEM_BY[rec.type]||{},k=fk(rec.lot,rec.i,rec.j,rec.l);
  if(rec.gx!=null&&!def.stairs){
    if(def.wall){const th=(rec.rot||0)*Math.PI/2,a=(rec.gx-rec.i-.5)*Math.cos(th)-(rec.gy-rec.j-.5)*Math.sin(th);return k+'|w'+wallTurn(rec)+'@'+Math.round(a*6)+hangTag(rec);}
    const s=k+'|s'+Math.round((rec.gx-rec.i)*6)+','+Math.round((rec.gy-rec.j)*6);return rec.y?s+'|t':rec.el?s+'|e':def.pipe?s+'|p':def.ceil?s+'|c':s;}
  if(def.wall)return k+'|w'+Math.round(rec.rot||0)+hangTag(rec);
  return rec.y?k+'|t':k;}
/* the table (or desk...) whose squares the point is on */
/* the table whose top the mouse points at (its top, not the floor behind it) */
function tableAim(lot,F,l){let b=null,bd=1e9;for(const[k,it]of Object.entries(state.items)){if(it.lot!==lot||(it.l||0)!==l||it.y||it.bp)continue;const h=styTopOf(it);if(!h)continue;const q=rayLot(F,lotY(it)+h);if(!q)continue;const f=footRect(it);if(q[0]<f.x0*3-.05||q[0]>f.x1*3+.05||q[1]<f.y0*3-.05||q[1]>f.y1*3+.05)continue;const d=-(lotY(it)+h);if(d<bd){bd=d;b=k;}}return b;}
function lotTableAt(lot,l,gi,gj){for(const[k,it]of Object.entries(state.items)){if(it.lot!==lot||(it.l||0)!==l||it.y||!styTopOf(it))continue;
  const f=footRect(it);if(gi>f.x0&&gi<f.x1&&gj>f.y0&&gj<f.y1)return k;}return null;}
/* the walls of tile (i, j), side r (the way a painting there faces): r 0 hangs on the line y = j, 1 on x = i, 2 on y = j+1, 3 on x = i+1 */
const sideWall=(lot,i,j,l,r)=>r===0?wk(lot,i,j,0,l):r===1?wk(lot,i,j,1,l):r===2?wk(lot,i,j+1,0,l):wk(lot,i+1,j,1,l);
const wallOk=k=>!!state.walls[k]&&!isFence(state.walls[k])&&!state.walls[k].bp&&!doorsOn(k)&&!winHoles(state.walls[k]).length;
/* which way a wall thing faces: 0..3 on straight walls (`sideWall`), .5 and 2.5 on the two faces of a diagonal d 3, 1.5 and 3.5 on those of a d 2.
   On a diagonal too it stands half a tile in front of its wall (gx, gy), as everywhere */
const wallTurn=rec=>Math.round((rec.rot||0)*2)/2%4;
/* how it lies on its diagonal: d, its line (the wall piece it starts from has i 0), m the middle and h half its width along it (1 = one piece of wall) */
function diagLie(rec,sz){const r=wallTurn(rec),d=r===.5||r===2.5?3:2,th=r*Math.PI/2,D=WALL_DIR[d],c=itemC(rec),x=c[0]-Math.sin(th)*.5,y=c[1]-Math.cos(th)*.5,b=footBox(sz?{...rec,sz}:rec),sg=Math.sign(Math.cos(th)*D[0]);
  return{r,d,line:Math.round((y-D[1]*x)*1e3)/1e3,m:x+sg*(b.x0+b.x1)/2/T/Math.SQRT2,h:(b.x1-b.x0)/2/T/Math.SQRT2};}
const diagKey=(lot,l,L,i)=>wk(lot,i,Math.round(L.line+WALL_DIR[L.d][1]*i),L.d,l||0);
const diagWall=(rec,r)=>{const L=diagLie({...rec,rot:r});return diagKey(rec.lot,rec.l,L,Math.floor(L.m+1e-6));};
/* ---- things that hang on a wall: how high (the user's wish: mirrors and paintings can go up and down) ----
   rec.hy = metres above (or below) where such a thing hangs by itself, nothing saved when it's 0. With one in your hand it goes up and down with the mouse on the wall (hangAim: the wall you point
   at; hangSnap: 5 cm steps, level with its usual height or with what hangs near it), Page Up / Page Down or Shift + the wheel set it (HANG.k: from then on the mouse only moves it along); pointing at
   the floor by a wall works too. A placed one has a Height slider in its menu (hangRow, hangWire). Over a door, over or under a window is fine when there's room */
var HANG={id:'',hy:0,k:false,ox:0,oy:0,by:null,C:{}};
const HANG_LO=.03,hangTag=rec=>rec.hy?'^'+Math.round(rec.hy*20):'';
/* how far it reaches down and up at its usual height, over the floor it hangs above */
function hangBox(rec){const def=ITEM_BY[rec.type],s=rec.sz||1,ck=def.sty?rec.type+'|'+styKey(rec):rec.type;let b=HANG.C[ck];
  if(!b){const B=new THREE.Box3(),P=new THREE.Box3();try{const o=def.make(def.sty?{...rec,sz:1}:{});o.updateMatrixWorld(true);o.traverse(m=>{if(!m.isMesh||!m.visible||m.userData.ink)return;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();B.union(P.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld));});}catch(e){}
    if(B.isEmpty())return{y0:1,y1:2};b=HANG.C[ck]={y0:B.min.y,y1:B.max.y};}
  if(s===1)return b;const c=def.cy??(b.y0+b.y1)/2;return{y0:c+(b.y0-c)*s,y1:c+(b.y1-c)*s};}
const hangMid=rec=>{const b=hangBox(rec);return(b.y0+b.y1)/2;},hangUp=rec=>lotY(rec)-LY(rec.lot,rec.l);/* its floor over the foot of the wall */
/* how high it may reach where the walls behind it are low ones (12wa2) */
function hangTop(rec){let t=1e9;if(!rec.lot||rec.i==null||!LF.has(rec.lot))return t;const L=hangLie({...rec,hy:0});for(let i=Math.floor(L.m-L.h+.02);i<Math.ceil(L.m+L.h-.02);i++){const w=state.walls[L.key(i)];if(w&&w.h&&!isFence(w))t=Math.min(t,wallH(w)-.055);}return t;}
/* the lowest and highest hy: over the floor, under the top of the wall */
function hangLim(rec){const b=hangBox(rec),u=hangUp(rec),lo=Math.max(HANG_LO,HANG_LO-u)-b.y0,hi=Math.min(SH(rec.lot,rec.l)-.07,hangTop(rec))-u-b.y1;return lo>hi?[(lo+hi)/2,(lo+hi)/2]:[lo,hi];}
const hangFit=(rec,v)=>{const[lo,hi]=hangLim(rec);v=Math.round(cl(v,lo,hi)*1000)/1000;return Math.abs(v)<.004?0:v;};
/* where it hangs: line = which wall, which side; m its middle and h half its width along it, in pieces of wall; y0, y1 how far up from the foot of the wall; key(i), cross(i) = that piece, and a wall that meets it where piece i starts */
function hangLie(rec){const r=wallTurn(rec),b=hangBox(rec),u=hangUp(rec)+(rec.hy||0),l=rec.l||0,lot=rec.lot,Y={r,y0:b.y0+u,y1:b.y1+u};if(r%1){const L=diagLie(rec);return{...Y,line:r+'|'+L.line,m:L.m,h:L.h,key:i=>diagKey(lot,l,L,i)};}
  const c=itemC(rec),f=footBox(rec),th=r*Math.PI/2,hz=r%2===0,sg=Math.sign(hz?Math.cos(th):-Math.sin(th)),i=Math.floor(c[0]+1e-6),j=Math.floor(c[1]+1e-6),n=r===0?j:r===1?i:r===2?j+1:i+1;
  return{...Y,line:r+'|'+n,m:(hz?c[0]:c[1])+sg*(f.x0+f.x1)/2/T,h:(f.x1-f.x0)/2/T,key:a=>hz?wk(lot,a,n,0,l):wk(lot,n,a,1,l),cross:a=>hz?wk(lot,a,j,1,l):wk(lot,i,a,0,l)};}
/* why it can't hang there: '' it can · 'nowall' · 'low' the wall isn't high enough · 'curved' · 'open' a door or a window in the way · 'cross' another wall · 'taken' (HANG.by = by what) */
function hangFree(k,t0,t1,y0,y1){const w=state.walls[k];if(!w||isFence(w)||w.bp)return'nowall';if(w.h&&y0<9&&y1>wallH(w)-.05)return'low';if(wallPart(w)){const a=wallA(w),n=wallB(w)-a;t0=(t0-a)/n;t1=(t1-a)/n;if(y0<9&&(t0<-.01||t1>1.01))return'nowall';}const e=.06/(T*wallLen(w));
  for(const q of doorsOn(k)||[])if(q.t0-e<t1&&q.t1+e>t0&&y0<q.h+.06)return'open';for(const q of winHoles(w))if(q[0]-e<t1&&q[1]+e>t0&&y0<q[3]+.06&&y1>q[2]-.06)return'open';return'';}
function hangNear(rec,self,L,f){for(const[k,it]of Object.entries(state.items)){if(k===self||it.lot!==rec.lot||(it.l||0)!==(rec.l||0)||!ITEM_BY[it.type]?.wall||wallTurn(it)!==L.r)continue;const o=hangLie(it);if(o.line===L.line&&f(o,it))return it;}return null;}
function hangWhy(rec,self){const L=hangLie(rec),a=L.m-L.h,b=L.m+L.h;HANG.by=null;
  for(let i=Math.floor(a+.02);i<Math.ceil(b-.02);i++){const y=hangFree(L.key(i),a-i,b-i,L.y0,L.y1);if(y)return y;if(L.cross&&i>a+.03&&i<b-.03){const w=state.walls[L.cross(i)];if(w&&!isFence(w))return'cross';}}
  HANG.by=hangNear(rec,self,L,o=>Math.abs(o.m-L.m)<o.h+L.h-.015&&o.y0<L.y1-.01&&o.y1>L.y0+.01);return HANG.by?'taken':'';}
/* the wall the mouse is on: which tile's side it is (the side you look at), where along it and how high. low: it's cut away, so the mouse says nothing about the height */
function hangAim(){HANG.out=null;HANG.cv=false;const gT=groundT()+.3;for(const h of ray.intersectObjects(groups.walls.children,true)){if(h.distance>gT)break;if(h.object.material?.side===THREE.BackSide)continue;let a=h.object;while(a&&!a.userData.kind)a=a.parent;
    if(!a||(a.userData.l||0)!==lvl)continue;const k=a.userData.key,w=state.walls[k];if(!w||isFence(w)||w.bp)continue;const F=LF.get(w.lot);if(!F)continue;
    const at=v=>{const q=v.clone().addScaledVector(F.c,-(R-(F.s||0)));return[q.dot(F.ex)/T+F.w/2,q.dot(F.ez)/T+F.h/2,q.dot(F.c)-LY(w.lot,w.l)];},[gi,gj,y]=at(h.point),[ci,cj]=at(camera.position),d=w.d||0;let i=w.i,j=w.j,side;if(d===4)HANG.cv=true;
    if(d===0){side=cj>w.j?0:2;if(side===2)j--;}else if(d===1){side=ci>w.i?1:3;if(side===3)i--;}else if(d===2)side=cj-w.j>ci-w.i?3.5:1.5;else{j--;side=ci-w.i+cj-j>1?.5:2.5;}
    if(i<0||j<0||i>=F.w||j>=F.h){HANG.out={lot:w.lot,F,gi:cl(i,0,F.w-1)+.5,gj:cl(j,0,F.h-1)+.5};return null;}return{lot:w.lot,F,l:lvl,d,side,i,j,gi:d===1?i+(side===1?.1:.9):cl(gi,i,i+.9999),gj:d===0?j+(side===0?.1:.9):cl(gj,j,j+.9999),y,low:!!objs.walls.get(k)?.userData.cutLow};}
  return null;}
/* how high the one in your hand goes there */
function hangSnap(rec,aim){let v=HANG.hy;if(aim&&!aim.low&&!HANG.k){const b=hangBox(rec),u=hangUp(rec),L=hangLie({...rec,hy:0}),want=aim.y-HANG.oy-(L.y0+L.y1)/2;let d=.08;v=Math.round(want*20)/20;const t=q=>{const e=Math.abs(q-want);if(e<d-1e-6){d=e;v=q;}};t(0);
    hangNear(rec,moving?.key,L,o=>{if(Math.abs(o.m-L.m)<3){t((o.y0+o.y1-L.y0-L.y1)/2);t(o.y1-L.y1);t(o.y0-L.y0);}return false;});}
  return hangFit(rec,v);}
const hangSet=(rec,v)=>{if(v)rec.hy=v;else delete rec.hy;return rec;};
/* on the diagonal wall in tile (i, j), on the side the mouse is on; pushed along if it would stick out past the wall's end */
function diagSpot(lot,F,i,j,u,v,l,what,aim){let best=null;for(const d of aim?[aim.d]:[2,3]){const e=d===2?(v-u)/Math.SQRT2:(u+v-1)/Math.SQRT2;if((aim?hangFree(wk(lot,i,d===2?j:j+1,d,l),0,0,9,9)!=='nowall':wallOk(wk(lot,i,d===2?j:j+1,d,l)))&&(!best||Math.abs(e)<best.dist))best={d,e,dist:Math.abs(e)};}
  if(!best)return null;const{d,e,dist}=best,side=aim?aim.side:d===2?(e>0?3.5:1.5):e>0?.5:2.5,th=side*Math.PI/2,D=WALL_DIR[d],line=d===2?j-i:j+1+i,rec={type:'painting',...what,lot,l,rot:side};
  const at=m=>{rec.gx=m+Math.sin(th)*.5;rec.gy=line+D[1]*m+Math.cos(th)*.5;[rec.i,rec.j]=tileOf(F,[rec.gx,rec.gy]);return diagLie(rec);},L=at(0),off=L.m,up=i=>{const w=state.walls[diagKey(lot,l,L,i)];return!!w&&!w.bp&&!isFence(w);};let a=i,b=i+1;while(b-a<9&&up(a-1))a--;while(b-a<9&&up(b))b++;
  let m=Math.round((i+(d===2?(u+v)/2:(u+1-v)/2)-(aim?HANG.ox:0))*6)/6;if(b-a>2*L.h)m=cl(m,a+L.h,b-L.h);at(m-off);hangSet(rec,hangSnap(rec,aim));const why=hangWhy(rec,moving?.key),q=x=>Math.round(x*1e6)/1e6,o=hangSet({lot,l,gx:q(rec.gx),gy:q(rec.gy)},rec.hy);[o.i,o.j]=tileOf(F,[o.gx,o.gy]);
  return{rec:o,side,bad:!!why,why,dist,hl:{x0:i,y0:j,x1:i+1,y1:j+1,w:3,h:3}};}
/* a thing for a wall with the mouse at (gi, gj): on the wall it's on (aim, hangAim), else on the wall of that tile nearest the mouse, slid along it to the small square under the mouse. It needs wall
   behind all of it and room there. → {rec, side, bad, why, hl (the squares in front of it)} */
function paintSpot(lot,F,gi,gj,l,what,aim){const i=cl(Math.floor(gi),0,F.w-1),j=cl(Math.floor(gj),0,F.h-1),u=gi-i,v=gj-j,wh=what||{type:'painting'};
  const order=[[0,v],[1,u],[2,1-v],[3,1-u]].sort((a,b)=>a[1]-b[1]).map(a=>a[0]),side=aim?(aim.side%1?null:aim.side):order.find(r=>wallOk(sideWall(lot,i,j,l,r)))??order.find(r=>hangFree(sideWall(lot,i,j,l,r),0,0,9,9)!=='nowall');
  if(!aim||aim.side%1){const D=diagSpot(lot,F,i,j,u,v,l,wh,aim);if(D&&(side==null||D.dist<[v,u,1-v,1-u][side]))return D;}
  const mid={lot,i,j,l,gx:i+.5,gy:j+.5};if(side==null)return{rec:mid,side:-1,bad:true,why:'nowall',hl:{x0:i,y0:j,x1:i+1,y1:j+1,w:3,h:3}};
  const b=footBox(wh),n=Math.max(1,Math.ceil((b.x1-b.x0)/SUB-.15)),th=side*Math.PI/2,ax=[Math.cos(th),-Math.sin(th)],horiz=Math.abs(ax[0])>.5,sg=horiz?ax[0]:ax[1],cx=(b.x0+b.x1)/2/T,hw=(b.x1-b.x0)/2/T;
  /* along the wall: its squares centred on the mouse, on the grid, kept on the lot, and clear of a wall that meets this one in the corner */
  const s=(horiz?gi:gj)-(aim?HANG.ox:0),len=horiz?F.w:F.h,e0=cl(Math.round((s-n/6)*3),0,len*3-n)/3;let mA=e0+n/6;for(let a=Math.floor(mA-hw-.12);a<=Math.ceil(mA+hw+.12);a++){const w=state.walls[horiz?wk(lot,a,j,1,l):wk(lot,i,a,0,l)];if(!w||isFence(w))continue;const g=(w.style==='log'?.11:.05)+hw-Math.abs(a-mA);if(g>0&&g<.14)mA+=a>mA?-g:g;}
  const q=x=>Math.round(x*1e6)/1e6,oA=q(mA-sg*cx),rec={lot,l,gx:horiz?oA:i+.5,gy:horiz?j+.5:oA};[rec.i,rec.j]=tileOf(F,[rec.gx,rec.gy]);const full={...wh,...rec,rot:side};hangSet(full,0);const hy=hangSnap(full,aim);hangSet(rec,hy);hangSet(full,hy);const why=hangWhy(full,moving?.key);
  const hl=horiz?{x0:e0,x1:e0+n/3,y0:side===0?j:j+2/3,y1:side===0?j+1/3:j+1,w:n,h:1}:{x0:side===1?i:i+2/3,x1:side===1?i+1/3:i+1,y0:e0,y1:e0+n/3,w:1,h:n};return{rec,side,bad:!!why,why,hl};}
/* held against the outside of a wall that is the lot's edge: a business sign never goes round to the inside (there it doesn't count), and nothing goes onto the grass behind */
function hangEnd(P){const i=cl(Math.floor(P.gi),0,P.F.w-1),j=cl(Math.floor(P.gj),0,P.F.h-1);return{rec:{lot:P.lot,i,j,l:lvl,gx:i+.5,gy:j+.5},side:-1,bad:true,why:'edge',hl:{x0:i,y0:j,x1:i+1,y1:j+1,w:3,h:3}};}
/* the one in your hand (from updateHover). Taken hold of on the wall, it stays under the mouse where you took it. true = done here */
function hangHover(def,P,lk,lkK,poor){const aim=hangAim(),end=!aim&&HANG.out&&(def.sign||!P);if(aim||end)P=aim||HANG.out;if(!P)return false;const id=moving?'m'+moving.key:'n'+itemType,sz=moving?moving.rec.sz||1:lookSz(itemType);
  if(HANG.id!==id){Object.assign(HANG,{id,hy:moving?.rec.hy||0,k:false,ox:0,oy:0});if(moving&&aim){const L=hangLie(moving.rec),t=aim.d===1?aim.gj:aim.d===0?aim.gi:aim.i+(aim.d===2?(aim.gi-aim.i+aim.gj-aim.j)/2:(aim.gi-aim.i+1-(aim.gj-aim.j))/2);
      if(L.r===aim.side&&moving.rec.lot===aim.lot&&Math.abs(t-L.m)<L.h+.05&&aim.y>L.y0-.1&&aim.y<L.y1+.1){HANG.ox=t-L.m;HANG.oy=aim.y-(L.y0+L.y1)/2;}}}
  const sp=end?hangEnd(P):paintSpot(P.lot,P.F,P.gi,P.gj,lvl,{type:itemType,sz,...lk},aim),k=`w${itemType}${P.lot},${sp.rec.gx},${sp.rec.gy},${sp.side},${sp.rec.hy||0},${sp.bad},${lkK}`;if(k===hoverKey)return true;hoverKey=k;
  const nb=storeBlocks(P.lot),bad=sp.bad||poor||nb;hover={rec:sp.rec,bad,wall:sp.side,why:nb?'notyours':(sp.why==='nowall'&&HANG.cv?'curved':sp.why)||(poor?'poor':'')};
  clearGhost();const o=placeModel(def,{},sz,bad),po=sp.side<0?[0,0]:paintWallOff(sp.rec,sp.side);frameOnLot(o,P.F,sp.rec.gx+po[0],sp.rec.gy+po[1],lotY(sp.rec)+.01+(sp.rec.hy||0),sp.side<0?Math.round(rot/2)%4:sp.side);ghost.add(o);setHLRect(P.F,sp.hl,bad);
  HANG.inn=!!def.sign&&sp.side>=0&&!sp.bad&&new Set(roomTris(P.lot,lvl)).has(rmTri(sp.rec.gx,sp.rec.gy));/* a business sign counts outside only */HANG.o=sp.side<0?null:o;HANG.rec={type:itemType,sz,...lk,...sp.rec,rot:sp.side};return true;}
/* Page Up / Page Down, Shift + wheel: the one in your hand, or the one whose menu is open (n steps of 5 cm; fine = 1 cm) */
function hangStep(n,fine){const s=n*(fine?.01:.05),nx=v=>fine?v+s:Math.round((v+s)*20)/20;if(tool==='item'&&ITEM_BY[itemType]?.wall){if(!hover?.rec||!(hover.wall>=0))return true;HANG.hy=hangFit(HANG.rec,nx(hover.rec.hy||0));HANG.k=true;hoverKey='~';updateHover();return true;}
  const r=popSel?.kind==='items'&&state.items[popSel.key];if(!r||!ITEM_BY[r.type]?.wall||!r.lot)return false;begin();if(hangPut(popSel,nx(r.hy||0))){changed();hangKeyNow(popSel);commit();}const sl=$('hgS');if(sl&&sl._sync)sl._sync(true);return true;}
const hangKey=(k,e)=>!fp&&(k==='PageUp'||k==='PageDown')&&hangStep(k==='PageUp'?1:-1,e.shiftKey);
/* the height in metres beside the one in your hand */
const _hgV=new V3();
function hangTick(){let el=HANG.el;const on=!fp&&tool==='item'&&HANG.o&&HANG.o.parent===ghost&&ITEM_BY[itemType]?.wall&&hover?.rec&&hover.wall>=0;if(!on){if(el&&!el.hidden)el.hidden=true;return;}
  if(!el){el=HANG.el=document.createElement('div');el.id='hangTag';el.hidden=true;document.body.appendChild(el);}
  const rec=HANG.rec,b=hangBox(rec),f=footBox(rec);_hgV.set(f.x1+.10,(b.y0+b.y1)/2,(f.z0+f.z1)/2);HANG.o.localToWorld(_hgV).project(camera);const t=((b.y0+b.y1)/2+(rec.hy||0)).toFixed(2)+' m'+(HANG.inn?' · inside: doesn\'t count':'');if(el.textContent!==t)el.textContent=t;el.classList.toggle('usual',!rec.hy);el.hidden=_hgV.z>1;
  el.style.left=((_hgV.x+1)/2*innerWidth).toFixed(1)+'px';el.style.top=((1-_hgV.y)/2*innerHeight).toFixed(1)+'px';}
/* the Height slider in its menu. hangPut: that height if it can hang there; hangKeyNow: the name it's kept under has the height in it */
function hangPut(sel,v,snap){const r=state.items[sel.key];if(!r)return false;let y=hangFit(r,v);if(snap){const L=hangLie(hangSet({...r},0));let d=.03;const t=q=>{const e=Math.abs(q-v);if(e<d){d=e;y=hangFit(r,q);}};t(0);hangNear(r,sel.key,L,o=>{if(Math.abs(o.m-L.m)<3){t((o.y0+o.y1-L.y0-L.y1)/2);t(o.y1-L.y1);t(o.y0-L.y0);}return false;});}
  if(y===(r.hy||0))return true;if(hangWhy(hangSet({...r},y),sel.key))return false;hangSet(r,y);removeObj('items',sel.key);addObj('items',sel.key,r);return true;}
function hangKeyNow(sel){const k=sel.key,r=state.items[k],n=r&&itemKeyFor(r);if(!r||n===k||state.items[n])return;delete state.items[k];removeObj('items',k);state.items[n]=r;addObj('items',n,r);sel.key=n;if(OI.sel)OI.o=null;}
function hangRow(rec){if(!ITEM_BY[rec.type]?.wall||!rec.lot)return'';return`<label class="szl" style="display:block;margin:0 0 6px;font-size:13px;color:var(--mut)">Height <span id="hgT"></span><input id="hgS" type="range" step=".01" style="width:100%"></label>`;}
function hangWire(sel){const sl=$('hgS');if(!sl)return;let on=0;const rec=()=>state.items[sel.key];sl._sync=th=>{const r=rec();if(!r)return;const m=hangMid(r),[lo,hi]=hangLim(r);sl.min=(m+lo).toFixed(2);sl.max=(m+hi).toFixed(2);if(th)sl.value=(m+(r.hy||0)).toFixed(2);$('hgT').textContent=`· ${(m+(r.hy||0)).toFixed(2)} m`;};sl._sync(true);
  sl.oninput=()=>{const r=rec();if(!r)return;if(!on){on=1;begin();}const v=+sl.value-hangMid(r);if(!hangPut(sel,v,true)&&(!sl._t||Date.now()-sl._t>1500)){sl._t=Date.now();const y=hangWhy(hangSet({...r},hangFit(r,v)),sel.key);toast(HANG_SAY[y]||'It can\'t go there');}sl._sync();};
  sl.onchange=()=>{on=0;changed();hangKeyNow(sel);commit();sl._sync(true);};}
const HANG_SAY={low:'This wall is too low for it',curved:'Nothing hangs on a curved wall',edge:'The lot ends at this wall · a blue arrow of the lot makes it bigger',nowall:'No wall there · point at a wall',open:'A door or a window is in the way',cross:'Another wall is in the way',taken:'Something already hangs there'};
/* a painting on a log wall hangs out in front of the round logs (they bulge past the wall's line), not inside them:
   how far to move it into the room, in tile units */
function paintWallOff(rec,side){const c=itemC(rec),r=wallTurn({rot:side??rec.rot}),w=state.walls[r%1?diagWall(rec,r):sideWall(rec.lot,Math.floor(c[0]+1e-6),Math.floor(c[1]+1e-6),rec.l,r)];
  const logs=w&&w.style==='log'&&typeof LOGC!=='undefined'&&LOGC.ready;if(!logs)return[0,0];
  const o=.13/T,th=r*Math.PI/2;return[Math.sin(th)*o,Math.cos(th)*o];}
/* the blue (or red) squares under the thing you're placing */
function setHLRect(F,f,bad){const pos=[],idx=[],p=new V3(),Y=LY(F,lvl)+.07,e=.02;let n=0;
  for(let a=0;a<f.w;a++)for(let b=0;b<f.h;b++){const x=f.x0+a/3,y=f.y0+b/3;
    for(const[u,v]of[[e,e],[1/3-e,e],[1/3-e,1/3-e],[e,1/3-e]]){lp(F,x+u,y+v,Y,p);pos.push(p.x,p.y,p.z);}idx.push(n,n+3,n+2,n,n+2,n+1);n+=4;}
  hl.geometry.dispose();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);hl.geometry=g;
  hlMat.color.set(bad?0xff3355:0x19f0ff).multiplyScalar(.6);hl.visible=true;}
/* the spot on the grid nearest (cx, cy) for its squares' middle where rec (turned r) fits: right there, else half a
   square over either way. → {c, fit} (fit.ok false, and the first spot, if none of them fits) */
function fitNear(F,rec,key,cx,cy,r){let first=null;
  for(const[ox,oy]of[[0,0],[1,0],[0,1],[1,1],[-1,0],[0,-1],[-1,-1],[1,-1],[-1,1]]){const c=snapOrigin(rec,cx+ox*.17,cy+oy*.17,r,F),m={...rec,rot:r,gx:c[0],gy:c[1]};[m.i,m.j]=tileOf(F,c);
    const fit=lotFits(F,m,key);if(fit.ok)return{c,m,fit};first=first||{c,m,fit};}
  return first;}
/* older saves (and the starter house) have their things in the middle of a tile: once the models are in, each is put on
   the small squares where it is, or the nearest spot next to that where it fits, under its new key. Ones that fit
   nowhere near stay as they were */
var GRMG={st:null,k:null};
function gridMigrateNow(){/* first how much room everything on a lot takes: a new model a frame, measuring one can take a while */const G=GRMG;if(G.st!==state){G.st=state;const I=Object.values(state.items).filter(r=>r.lot&&ITEM_BY[r.type]);G.k=I.some(r=>r.gx==null)?I:[];}
  const t0=performance.now();while(G.k.length){footBox(G.k.pop());if(performance.now()-t0>3)return;}
  G.st=G.k=null;state.grid=1;let n=0;const M=[];
  for(const[k,it]of Object.entries(state.items)){const def=ITEM_BY[it.type],F=LF.get(it.lot);if(!F||it.gx!=null||it.y||!def||def.stairs||def.wall||it.bp||!state.items[k])continue;
    const f=footRect(it),q=fitNear(F,it,k,(f.x0+f.x1)/2,(f.y0+f.y1)/2,it.rot||0);if(!q.fit.ok)continue;const m=q.m,nk=itemKeyFor(m);if(nk!==k&&state.items[nk])continue;
    delete state.items[k];state.items[nk]=m;M.push([k,nk]);const t=state.items[k+'|t'];if(t){M.push([k+'|t',nk+'|t']);delete state.items[k+'|t'];state.items[nk+'|t']={...t,i:m.i,j:m.j,gx:m.gx,gy:m.gy};}n++;}
  /* a few (Inkwell's office): only those are drawn anew, not the whole world */if(n&&M.length<=20){for(const[k]of M)removeObj('items',k);for(const[,k]of M)addObj('items',k,state.items[k]);landBuilt();}else if(n)rebuild();}
