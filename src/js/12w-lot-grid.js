/* ---------- things on a lot keep to the fine floor grid: 3 × 3 small squares on every tile ----------
   rec.gx, rec.gy: where the thing stands on its lot, in tile units (i, j stay the tile that spot is on, so code that
   looks a tile up still works). Older saves have no gx: those stand in the middle of their tile.
   A thing covers whole small squares, as many as its real size needs (measured from its model, turned the way it
   faces), and the squares it covers have to be on the lot, free of other things and with no wall through them.
   Stairs still take a whole tile. Paintings take no floor: they slide along their wall a small square at a time.
   Keys: a tile's key plus '|s' and where in the tile it stands (in sixths of a tile), '|t' for something on a table
   (the table's key plus '|t'), '|w' side '@' where along the wall for a painting */
var FOOT_C={};
function itemC(rec){return rec.gx!=null?[rec.gx,rec.gy]:[rec.i+.5,rec.j+.5];}
/* its outline from above, in its own frame (meters, x along it, z across), at size 1 (things that grow scale it) */
function footBox(rec){const def=ITEM_BY[rec.type],s=rec.sz||1;if(!def)return{x0:-.3,x1:.3,z0:-.3,z1:.3};
  if(def.stretch){const L=(rec.len||2)*SOFA.SC/2,c=(rec.off||0)*SOFA.SC,D=.42*SOFA.SC;return{x0:c-L,x1:c+L,z0:-SUB/2-D,z1:-SUB/2+D};}
  const ck=def.sty?rec.type+'|'+styKey(rec):rec.type;let b=FOOT_C[ck];
  /* measured from its parts, leaving out flat light pools on the ground, hidden pick pads and what's high overhead
     (a street lamp's arm): those don't stand on the floor */
  if(!b){try{const o=def.make(def.sty?{...rec,sz:1}:{});o.updateMatrixWorld(true);const B=new THREE.Box3(),P=new THREE.Box3();
      o.traverse(m=>{if(!m.isMesh||!m.visible||m.userData.fine||m.userData.ink&&def.sty||m.material?.visible===false)return;P.setFromObject(m);if(P.isEmpty()||P.max.y-P.min.y<.01||P.min.y>2.2)return;B.union(P);});
      if(!B.isEmpty()&&B.max.x-B.min.x>.05&&B.max.z-B.min.z>.02){b={x0:B.min.x,x1:B.max.x,z0:B.min.z,z1:B.max.z};FOOT_C[ck]=b;}}catch(e){}
    if(!b){const r=radOf(rec.type);b={x0:-r,x1:r,z0:-r,z1:r};}}
  if(rec.type==='bed'&&!def.sty&&(rec.bw||rec.bl)){const D=bedDim(rec);return{x0:b.x0-D.dx,x1:b.x1+D.dx,z0:b.z0,z1:b.z1+D.dz};}
  return s===1?b:{x0:b.x0*s,x1:b.x1*s,z0:b.z0*s,z1:b.z1*s};}
/* the small squares it covers: {x0,y0,x1,y1} in tile units, w × h squares, (dx, dy) from where it stands to their middle.
   c: where it stands (default: where it is), r: how it's turned in quarter turns */
function footRect(rec,c,r){c=c||itemC(rec);r=r??(rec.rot||0);if(ITEM_BY[rec.type]?.pipe)return{x0:c[0]-1/6,x1:c[0]+1/6,y0:c[1]-1/6,y1:c[1]+1/6,w:1,h:1,dx:0,dy:0};
  if(ITEM_BY[rec.type]?.stairs){const i=Math.floor(c[0]),j=Math.floor(c[1]);return{x0:i,y0:j,x1:i+1,y1:j+1,w:3,h:3,dx:0,dy:0};}
  const b=footBox(rec),th=r*Math.PI/2,cs=Math.cos(th),sn=Math.sin(th);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(const x of[b.x0,b.x1])for(const z of[b.z0,b.z1]){const u=(x*cs+z*sn)/T,v=(z*cs-x*sn)/T;x0=Math.min(x0,u);x1=Math.max(x1,u);y0=Math.min(y0,v);y1=Math.max(y1,v);}
  /* a few centimeters over a square's edge doesn't take the next square */
  const w=Math.max(1,Math.ceil((x1-x0)*3-.15)),h=Math.max(1,Math.ceil((y1-y0)*3-.15)),sq=ITEM_BY[rec.type]?.fac||ITEM_BY[rec.type]?.sbelt,dx=sq?0:(x0+x1)/2,dy=sq?0:(y0+y1)/2,mx=c[0]+dx,my=c[1]+dy;/* factory pieces sit centred on their squares, so belts and ports line up exactly */
  return{x0:mx-w/6,x1:mx+w/6,y0:my-h/6,y1:my+h/6,w,h,dx,dy};}
/* where it stands when the mouse is at (gi, gj): its squares centred on the mouse, snapped to the grid, kept on the lot */
function snapOrigin(rec,gi,gj,r,F){if(ITEM_BY[rec.type]?.stairs)return[cl(Math.floor(gi),0,F.w-1)+.5,cl(Math.floor(gj),0,F.h-1)+.5];
  const f=footRect(rec,[0,0],r),ex=cl(Math.round((gi-f.w/6)*3),0,Math.max(0,F.w*3-f.w))/3,ey=cl(Math.round((gj-f.h/6)*3),0,Math.max(0,F.h*3-f.h))/3;
  const q=v=>Math.round(v*1e6)/1e6;return[q(ex+f.w/6-f.dx),q(ey+f.h/6-f.dy)];}
const tileOf=(F,c)=>[cl(Math.floor(c[0]+1e-6),0,F.w-1),cl(Math.floor(c[1]+1e-6),0,F.h-1)];
/* is there room for rec (lot, l, gx, gy, type, rot, ...) where it is? {ok, why, f}. selfKey: the thing being moved.
   o.edge false: it may reach past the lot's edge (a statue made big) */
function lotFits(F,rec,selfKey,o={}){const l=rec.l||0,f=footRect(rec),e=1e-4,st=!!ITEM_BY[rec.type]?.stairs;
  if(o.edge!==false&&(f.x0<-e||f.y0<-e||f.x1>F.w+e||f.y1>F.h+e))return{ok:false,why:'edge',f};
  /* water pipes lie under everything and go through walls: only another pipe is in their way (12zt2) */if(ITEM_BY[rec.type]?.pipe){const k=itemKeyFor(rec);return k!==selfKey&&state.items[k]?{ok:false,why:'another pipe',f}:{ok:true,why:'',f};}
  /* walls on this storey: d 1 is the line x = i from j to j+1, d 0 the line y = j from i to i+1. One along its edge is fine */
  for(const w of Object.values(state.walls)){if(w.lot!==rec.lot||(w.l||0)!==l)continue;
    if(w.d>1){/* a diagonal: does it pass through the inside of the footprint? */const D=WALL_DIR[w.d];let t0=0,t1=1;for(const[p,v,lo,hi]of[[w.i,D[0],f.x0+.03,f.x1-.03],[w.j,D[1],f.y0+.03,f.y1-.03]]){const a=(lo-p)/v,b=(hi-p)/v;t0=Math.max(t0,Math.min(a,b));t1=Math.min(t1,Math.max(a,b));}if(t1>t0+1e-3)return{ok:false,why:'a wall',f};continue;}
    if(w.d===1?(w.i>f.x0+e&&w.i<f.x1-e&&w.j<f.y1-e&&w.j+1>f.y0+e):(w.j>f.y0+e&&w.j<f.y1-e&&w.i<f.x1-e&&w.i+1>f.x0+e))return{ok:false,why:'a wall',f};}
  /* other things on the floor (not paintings, not what stands on a table); stairs also take the hole above them */
  /* paths lie under things and ceiling lights hang over them: neither takes floor room from the other */
  const ov=!!ITEM_BY[rec.type]?.over;
  for(const[k,it]of Object.entries(state.items)){if(it.lot!==rec.lot||it.y||ITEM_BY[it.type]?.wall||ov||ITEM_BY[it.type]?.over||(selfKey&&(k===selfKey||k.startsWith(selfKey+'|'))))continue;
    const il=it.l||0,ist=!!ITEM_BY[it.type]?.stairs;if(!(il===l||(ist&&il===l-1)||(st&&il===l+1)))continue;
    if(typeof facApart==='function'&&facApart(rec,it))continue;/* a floating belt passes over belts on the floor */
    const g=footRect(it);if(g.x0<f.x1-e&&g.x1>f.x0+e&&g.y0<f.y1-e&&g.y1>f.y0+e)return{ok:false,why:'the '+(ITEM_BY[it.type]?.name||it.type).toLowerCase(),f};}
  return{ok:true,why:'',f};}
/* the key a lot thing is kept under */
function itemKeyFor(rec){const def=ITEM_BY[rec.type]||{},k=fk(rec.lot,rec.i,rec.j,rec.l);
  if(rec.gx!=null&&!def.stairs){
    if(def.wall){const th=(rec.rot||0)*Math.PI/2,a=(rec.gx-rec.i-.5)*Math.cos(th)-(rec.gy-rec.j-.5)*Math.sin(th);return k+'|w'+wallTurn(rec)+'@'+Math.round(a*6);}
    const s=k+'|s'+Math.round((rec.gx-rec.i)*6)+','+Math.round((rec.gy-rec.j)*6);return rec.y?s+'|t':rec.el?s+'|e':def.pipe?s+'|p':s;}
  if(def.wall)return k+'|w'+Math.round(rec.rot||0);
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
/* why it can't hang there: '' it can */
function diagWhy(rec,self,sz){const L=diagLie(rec,sz);for(let i=Math.floor(L.m-L.h+.02);i<Math.ceil(L.m+L.h-.02);i++)if(!wallOk(diagKey(rec.lot,rec.l,L,i)))return'nowall';
  for(const[k,it]of Object.entries(state.items)){if(k===self||it.lot!==rec.lot||(it.l||0)!==(rec.l||0)||!ITEM_BY[it.type]?.wall||wallTurn(it)!==L.r)continue;const o=diagLie(it);if(Math.abs(o.line-L.line)<.02&&Math.abs(o.m-L.m)<o.h+L.h-.015)return'taken';}return'';}
/* on the diagonal wall in tile (i, j), on the side the mouse is on; pushed along if it would stick out past the wall's end */
function diagSpot(lot,F,i,j,u,v,l,what){let best=null;for(const d of[2,3]){const e=d===2?(v-u)/Math.SQRT2:(u+v-1)/Math.SQRT2;if(wallOk(wk(lot,i,d===2?j:j+1,d,l))&&(!best||Math.abs(e)<best.dist))best={d,e,dist:Math.abs(e)};}
  if(!best)return null;const{d,e,dist}=best,side=d===2?(e>0?3.5:1.5):e>0?.5:2.5,th=side*Math.PI/2,D=WALL_DIR[d],line=d===2?j-i:j+1+i,rec={type:'painting',...what,lot,l,rot:side};
  const at=m=>{rec.gx=m+Math.sin(th)*.5;rec.gy=line+D[1]*m+Math.cos(th)*.5;return diagLie(rec);},L=at(0),off=L.m;let a=i,b=i+1;while(b-a<9&&wallOk(diagKey(lot,l,L,a-1)))a--;while(b-a<9&&wallOk(diagKey(lot,l,L,b)))b++;
  let m=Math.round((i+(d===2?(u+v)/2:(u+1-v)/2))*6)/6;if(b-a>2*L.h)m=cl(m,a+L.h,b-L.h);at(m-off);const why=diagWhy(rec,moving?.key),q=x=>Math.round(x*1e6)/1e6,o={lot,l,gx:q(rec.gx),gy:q(rec.gy)};[o.i,o.j]=tileOf(F,[o.gx,o.gy]);
  return{rec:o,side,bad:!!why,why,dist,hl:{x0:i,y0:j,x1:i+1,y1:j+1,w:3,h:3}};}
/* a painting with the mouse at (gi, gj): on the wall of that tile nearest the mouse, slid along it to the small square
   under the mouse. It needs wall behind all of it (no door or window) and no other painting there.
   → {rec, side, bad, why, hl (the squares in front of it)} */
function paintSpot(lot,F,gi,gj,l,what){const i=cl(Math.floor(gi),0,F.w-1),j=cl(Math.floor(gj),0,F.h-1),u=gi-i,v=gj-j;
  const order=[[0,v],[1,u],[2,1-v],[3,1-u]].sort((a,b)=>a[1]-b[1]).map(a=>a[0]),side=order.find(r=>wallOk(sideWall(lot,i,j,l,r)));
  {const D=diagSpot(lot,F,i,j,u,v,l,what);if(D&&(side==null||D.dist<[v,u,1-v,1-u][side]))return D;}
  const mid={lot,i,j,l,gx:i+.5,gy:j+.5};if(side==null)return{rec:mid,side:-1,bad:true,why:'nowall',hl:{x0:i,y0:j,x1:i+1,y1:j+1,w:3,h:3}};
  const b=footBox(what||{type:'painting'}),n=Math.max(1,Math.ceil((b.x1-b.x0)/SUB-.15)),th=side*Math.PI/2,ax=[Math.cos(th),-Math.sin(th)],horiz=Math.abs(ax[0])>.5,sg=horiz?ax[0]:ax[1],cx=(b.x0+b.x1)/2/T;
  /* along the wall: its squares centred on the mouse, on the grid, kept on the lot */
  const s=horiz?gi:gj,len=horiz?F.w:F.h,e0=cl(Math.round((s-n/6)*3),0,len*3-n)/3,mA=e0+n/6,oA=Math.round((mA-sg*cx)*1e6)/1e6;
  const rec={lot,l,gx:horiz?oA:i+.5,gy:horiz?j+.5:oA};[rec.i,rec.j]=tileOf(F,[rec.gx,rec.gy]);
  /* the wall line it hangs on and the unit walls under it */
  const line=side===0?j:side===1?i:side===2?j+1:i+1,a0=Math.floor(e0+1e-6),a1=Math.ceil(e0+n/3-1e-6);let bad=false,why='';
  for(let a=a0;a<a1;a++)if(!wallOk(horiz?wk(lot,a,line,0,l):wk(lot,line,a,1,l))){bad=true;why='nowall';break;}
  const hl=horiz?{x0:e0,x1:e0+n/3,y0:side===0?j:j+2/3,y1:side===0?j+1/3:j+1,w:n,h:1}:{x0:side===1?i:i+2/3,x1:side===1?i+1/3:i+1,y0:e0,y1:e0+n/3,w:1,h:n};
  if(!bad)for(const[k,it]of Object.entries(state.items)){if(it.lot!==lot||(it.l||0)!==l||!ITEM_BY[it.type]?.wall||wallTurn(it)!==side||k===moving?.key)continue;
    const c=itemC(it),pc=horiz?c[1]:c[0];if(Math.abs(pc-(horiz?rec.gy:rec.gx))>.01)continue;const ob=footBox(it),oc=(horiz?c[0]:c[1])+sg*(ob.x0+ob.x1)/2/T,oh=(ob.x1-ob.x0)/T/2;
    if(Math.abs(oc-mA)<n/6+oh-.02){bad=true;why='taken';break;}}
  return{rec,side,bad,why,hl};}
/* a painting on a log wall hangs out in front of the round logs (they bulge past the wall's line), not inside them:
   how far to move it into the room, in tile units */
function paintWallOff(rec,side){const c=itemC(rec),r=wallTurn({rot:side??rec.rot}),w=state.walls[r%1?diagWall(rec,r):sideWall(rec.lot,Math.floor(c[0]+1e-6),Math.floor(c[1]+1e-6),rec.l,r)];
  const logs=w&&w.style==='log'&&typeof LOGC!=='undefined'&&LOGC.ready;if(!logs)return[0,0];
  const o=.13/T,th=r*Math.PI/2;return[Math.sin(th)*o,Math.cos(th)*o];}
/* the blue (or red) squares under the thing you're placing */
function setHLRect(F,f,bad){const pos=[],idx=[],p=new V3(),Y=lvl*WALL_H+.07,e=.02;let n=0;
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
function gridMigrateNow(){state.grid=1;let n=0;
  for(const[k,it]of Object.entries(state.items)){const def=ITEM_BY[it.type],F=LF.get(it.lot);if(!F||it.gx!=null||it.y||!def||def.stairs||def.wall||it.bp||!state.items[k])continue;
    const f=footRect(it),q=fitNear(F,it,k,(f.x0+f.x1)/2,(f.y0+f.y1)/2,it.rot||0);if(!q.fit.ok)continue;const m=q.m,nk=itemKeyFor(m);if(nk!==k&&state.items[nk])continue;
    delete state.items[k];state.items[nk]=m;const t=state.items[k+'|t'];if(t){delete state.items[k+'|t'];state.items[nk+'|t']={...t,i:m.i,j:m.j,gx:m.gx,gy:m.gy};}n++;}
  if(n)rebuild();}
