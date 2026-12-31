/* ---------- the stretchy sofa: the player's own model (blender/sofa), 1 to 5 seats long, Paralives style ----------
   Click a sofa to select it: a cyan arrow sits off each armrest. Drag one and that end follows the mouse while the other
   end stays put. The armrests and throw pillows never change size. The frame between them is built from repeated pieces
   (squeezed a little to fit) so its fabric never stretches. The seats: as many as fit at their original width (.55 m);
   between those lengths they stretch, and the moment another seat fits a new one appears (and one goes when it no longer
   does). Each extra meter costs ₵70 and you get it back when you shorten it.
   rec.len: the length in meters (2 by default), rec.off: how far the middle has moved along the sofa from where it
   was placed (dragging one end moves the middle) */
/* SC: the whole sofa is drawn this much bigger than the model so it fits the characters. Lengths in rec are in model
   units (1 = the 1-seat armchair, 3.6 = 5 seats, the longest); what the player sees in meters is that times SC */
var SOFA={sel:null,h:new THREE.Group(),MIN:1,MAX:3.6,PER_M:70,SC:1.3};scene.add(SOFA.h);
loadModel('sofa_stretch','sofa_stretch.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();}});
  setTimeout(()=>{if(typeof iconFor==='function'&&ITEM_BY.sofa2){iconFor(ITEM_BY.sofa2);try{renderTray();}catch(e){}}},0);});
/* lay out the parts for a sofa L meters long (model: 2 m, arms .18 wide, frame cut at +-.55, seats .548 apart) */
function sofaBuild(g,L,m){const P={};m.traverse(o=>{if(o.isMesh)P[o.name]=o;});if(!P.S_EndL)return;
  const add=(n,x,sx=1)=>{const s=P[n],k=new THREE.Mesh(s.geometry,s.material);k.position.x=x;k.scale.x=sx;k.castShadow=k.receiveShadow=true;g.add(k);};
  const d=(L-2)/2;add('S_EndL',-d);add('S_EndR',d);add('S_FrameL',-d);add('S_FrameR',d);
  const mid=L-2+1.1,M=Math.max(1,Math.round(mid/1.1)),w=mid/M;for(let k=0;k<M;k++)add('S_FrameM',-mid/2+(k+.5)*w,w/1.1*1.002);
  const S=L-.355,s0=1.645/3,N=Math.max(1,Math.floor(S/s0+1e-6)),sw=S/N;
  for(let k=0;k<N;k++){const x=-S/2+(k+.5)*sw-.0045;add('S_Seat',x,sw/s0);add('S_Back',x,sw/s0);}}
/* on a lot the sofa keeps to the fine floor grid (SUB squares, 3 per tile): it's a whole number of squares long (2 to 7)
   and 2 deep, its ends on grid lines and its back on the tile's edge. Lines run at (m + 1/2) squares from a tile's middle */
const SOFA_CELLS=[2,7],subLine=e=>(Math.round(e/SUB-.5)+.5)*SUB;
const sofaCells=rec=>Math.round((rec.len||2)*SOFA.SC/SUB);
function sofaSnapRec(rec){if(!rec.lot)return rec;const k=cl(Math.round((rec.len||2)*SOFA.SC/SUB),...SOFA_CELLS),c=(rec.off||0)*SOFA.SC;
  const cW=k%2?Math.round(c/SUB)*SUB:subLine(c);rec.len=k*SUB/SOFA.SC;rec.off=cW/SOFA.SC;return rec;}
function sofaMake(rec){const G=new THREE.Group(),g=new THREE.Group();G.add(g);G.scale.setScalar(SOFA.SC);g.position.x=rec?.off||0;if(rec?.lot)g.position.z=-(SUB/2)/SOFA.SC;const L=rec?.len||2;
  useModel('sofa_stretch',m=>sofaBuild(g,L,m));return G;}
/* the handles: one arrow off each end, pointing outwards */
function sofaShowHandles(){SOFA.h.clear();const key=SOFA.sel,rec=key&&state.items[key],o=key&&objs.items.get(key);if(!rec||!o){SOFA.sel=null;return;}
  o.updateMatrixWorld(true);const L=rec.len||2,off=rec.off||0;
  for(const s of[-1,1]){const g=new THREE.Group();g.position.set(off+s*(L/2+.45),.12,.15);if(s<0)g.rotation.y=Math.PI;
    bx(g,.5,.08,.2,arrowMat,-.1,0,0);const c=new THREE.Mesh(CONE,arrowMat);c.scale.set(.18,.34,.18);c.rotation.z=-Math.PI/2;c.position.x=.28;g.add(c);
    const pad=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({visible:false}));pad.scale.set(.9,.5,.7);g.add(pad);
    g.userData.sofaSide=s;g.traverse(m=>{m.renderOrder=5;});
    /* handles live in the scene, placed with the sofa's own transform */
    const w=new THREE.Group();w.matrixAutoUpdate=false;w.matrix.copy(o.matrixWorld);w.add(g);SOFA.h.add(w);}}
function sofaSelect(key){SOFA.sel=key;sofaShowHandles();}
function sofaDeselect(){SOFA.sel=null;SOFA.h.clear();}
function pickSofaArrow(){if(!SOFA.sel)return 0;for(const h of ray.intersectObjects(SOFA.h.children,true)){let a=h.object;while(a&&!a.userData.sofaSide)a=a.parent;if(a)return a.userData.sofaSide;}return 0;}
function sofaDragStart(side){const rec=state.items[SOFA.sel];if(!rec)return null;if(rec.lot){sofaSnapRec(rec);removeObj('items',SOFA.sel);addObj('items',SOFA.sel,rec);}return{type:'sofa',key:SOFA.sel,side,len0:rec.len||2,off0:rec.off||0,t:0};}
/* the dragged end follows the mouse along the sofa (on the sofa's floor plane); the other end stays where it is */
function sofaDragMove(d){const rec=state.items[d.key],o=objs.items.get(d.key);if(!rec||!o)return;o.updateMatrixWorld(true);
  const up=new V3().setFromMatrixColumn(o.matrixWorld,1).normalize(),pos=new V3().setFromMatrixPosition(o.matrixWorld),hit=new V3();
  if(!ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(up,pos),hit))return;
  const x=o.worldToLocal(hit).x,fixed=d.off0-d.side*d.len0/2;
  let len=Math.round(cl(d.side*(x-fixed),SOFA.MIN,SOFA.MAX)*20)/20;
  /* on a lot: whole squares, the dragged end on a grid line */
  if(rec.lot){const fW=fixed*SOFA.SC,k=cl(Math.round(d.side*(subLine(x*SOFA.SC)-fW)/SUB),...SOFA_CELLS);len=k*SUB/SOFA.SC;}
  /* growing stops short of walls and other things: rays from the fixed end along the sofa, at two heights across its depth */
  if(len>d.len0){const room=sofaRoom(d,o,fixed);if(len>room){len=Math.max(d.len0,rec.lot?Math.floor(room*SOFA.SC/SUB+1e-6)*SUB/SOFA.SC:Math.floor(room*20)/20);if(!d.blockT||performance.now()-d.blockT>1500){d.blockT=performance.now();toast('Something is in the way');}}}
  /* on a lot the squares it grows onto must be free and on the lot too */
  if(rec.lot&&len>d.len0){const F=LF.get(rec.lot);let cut=false;while(F&&len>d.len0+1e-6&&!lotFits(F,{...rec,len,off:fixed+d.side*len/2},d.key).ok){len=Math.max(d.len0,len-SUB/SOFA.SC);cut=true;}
    if(cut&&(!d.blockT||performance.now()-d.blockT>1500)){d.blockT=performance.now();toast('Something is in the way');}}
  if(len===rec.len)return;
  rec.len=len;rec.off=fixed+d.side*len/2;d.moved=true;
  const now=performance.now();if(now-d.t<50)return;d.t=now;removeObj('items',d.key);addObj('items',d.key,rec);sofaShowHandles();
  toast(`Sofa · ${rec.lot?`${sofaCells(rec)}×2 squares · `:''}${(len*SOFA.SC).toFixed(2)} m · ${Math.max(1,Math.floor((len-.355)/(1.645/3)+1e-6))} seats`);}
function sofaRoom(d,o,fixed){const ax=new V3().setFromMatrixColumn(o.matrixWorld,0).normalize().multiplyScalar(d.side);let room=SOFA.MAX;
  const targets=[groups.walls,groups.items].map(g=>g.children).flat().filter(c=>c.userData.key!==d.key);
  const zo=state.items[d.key]?.lot?-(SUB/2)/SOFA.SC:0;
  for(const y of[.12,.45])for(const z of[-.36,0,.36]){const p0=o.localToWorld(new V3(fixed,y,z+zo));
    const rc=new THREE.Raycaster(p0,ax,0,SOFA.MAX*SOFA.SC+.5);const h=rc.intersectObjects(targets,true).find(h=>h.object.visible&&!h.object.material?.transparent);
    if(h)room=Math.min(room,h.distance/SOFA.SC-.03);}
  /* walls, from the house plans, in the sofa's own frame (x along it, z across its depth, which is .42 either side):
     - a wall crossing the sofa's path ahead of the growing end stops it, half a wall short; that includes one the end
       touches or pokes into (before, a sofa pushed flush against a wall could stretch straight through it);
     - a wall running along the sofa only stops it if it lies inside the sofa's depth: one at its back or front (the
       sofa against a wall) never does, so a sofa can still stretch along the wall it stands against */
  const HD=.42,WT=.1/SOFA.SC;
  for(const w of Object.values(state.walls)){const F=LF.get(w.lot);if(!F)continue;const[e0,e1]=edgeEnds(w),Y=LY(w.lot,w.l)+.3;
    const A=o.worldToLocal(lp(F,...e0,Y)),B=o.worldToLocal(lp(F,...e1,Y));if(Math.max(A.y,B.y)<-.5||Math.min(A.y,B.y)>1.6)continue;
    A.z-=zo;B.z-=zo;const dx=B.x-A.x,dz=B.z-A.z;
    if(Math.abs(dz)<Math.abs(dx)){/* along the sofa */if(Math.abs((A.z+B.z)/2)>HD-.02)continue;
      const lo=Math.min(d.side*(A.x-fixed),d.side*(B.x-fixed)),hi=Math.max(d.side*(A.x-fixed),d.side*(B.x-fixed));if(hi<=0)continue;
      room=Math.min(room,Math.max(0,lo)-WT-.02);continue;}
    /* across it: where it crosses the sofa's depth band */
    let t0=Math.max(0,(-(HD+WT)-A.z)/dz),t1=Math.min(1,((HD+WT)-A.z)/dz);if(t0>t1)[t0,t1]=[Math.max(0,((HD+WT)-A.z)/dz),Math.min(1,(-(HD+WT)-A.z)/dz)];if(t0>t1)continue;
    const xa=A.x+dx*t0,xb=A.x+dx*t1,near=Math.min(d.side*(xa-fixed),d.side*(xb-fixed));if(near<d.len0*.5)continue;/* in the half by the end that stays put (or behind it): not in the growing end's way. One the growing end touches or already pokes into does count */
    room=Math.min(room,near-WT-.02);}
  return room;}
function sofaDragEnd(d){const rec=state.items[d.key];if(!rec)return;
  const cost=Math.round((( rec.len||2)-d.len0)*SOFA.SC*SOFA.PER_M);
  if(cost>0&&state.credits<cost){rec.len=d.len0;rec.off=d.off0;removeObj('items',d.key);addObj('items',d.key,rec);sofaShowHandles();return toast(`Not enough credits · ${fmt(cost)} more needed for that length`);}
  removeObj('items',d.key);addObj('items',d.key,rec);sofaShowHandles();
  if(!d.moved)return;const keep={...rec};rec.len=d.len0;rec.off=d.off0;begin();changed();rec.len=keep.len;rec.off=keep.off;state.credits-=cost;commit();
  toast(cost>0?`Sofa lengthened · ₵${fmt(cost)}`:cost<0?`Sofa shortened · +₵${fmt(-cost)} back`:'Sofa resized',true);}
/* what a sofa's extra length was worth, given back when it's sold or put away (it comes back out at 2 m) */
const sofaExtra=rec=>rec&&rec.type==='bed'?bedExtra(rec):rec&&rec.type==='sofa2'?Math.max(0,Math.round(((rec.len||2)*SOFA.SC-4*SUB)*SOFA.PER_M))/* a new one takes 4 small squares on a lot: that's no longer than what was paid for */:0;
/* ---------- sitting on a sofa: look at a seat and press E. Your character faces out from the sofa and sits on that
   cushion, thighs forward and feet on the floor; the view drops to seated eye height. E again, or walking, stands you up
   in front of the seat ---------- */
function sofaSeats(rec){const L=rec.len||2,off=rec.off||0,S=L-.355,N=Math.max(1,Math.floor(S/(1.645/3)+1e-6)),sw=S/N;return{N,sw,x0:off-S/2-.0045,zo:rec.lot?-(SUB/2)/SOFA.SC:0};}
function sofaSeatAt(){aimCenter();const me=fp.p.clone().multiplyScalar(R+fp.y);
  for(const h of ray.intersectObjects(groups.items.children,true)){let a=h.object;while(a&&!a.userData.key)a=a.parent;if(!a||!a.userData.key)continue;
    const rec=state.items[a.userData.key],E=rec&&stySeat(rec);if(!rec||(!E&&rec.type!=='sofa2'/* the player's own sofa: its seats are below */&&(ITEM_BY[rec.type]?.sty||rec.type!=='chair')))return null;if(h.point.distanceTo(me)>3.2)return null;
    /* a style's own seats (12w8b): the nearest one */
    if(E){const s=rec.sz||1,p=a.worldToLocal(h.point.clone());let k=0,b=9;E.at.forEach((q,i)=>{if(COU.taken(a.userData.key,i))return;const e=Math.hypot(q[0]*s-p.x,q[1]*s-p.z);if(e<b){b=e;k=i;}});if(b===9)return null;const[x,z,t=0]=E.at[k];return{key:a.userData.key,k,x:x*s+Math.sin(t)*.02,y:Math.max(0,E.h*s-(E.soft?.47:.40)),zo:z*s+Math.cos(t)*.02-.13,a:t,o:a,st:{...E,sh:E.sh??E.h*s}};}
    /* a chair: one seat, in its middle. Its hard seat is higher than the sofa's squashy cushion, so you sit a little higher */
    if(rec.type==='chair')return COU.taken(a.userData.key,0)?null:{key:a.userData.key,k:0,x:0,y:CHAIR_SIT_Y,zo:-.11,o:a};
    const s=sofaSeats(rec),lx=a.worldToLocal(h.point.clone()).x,k=cl(Math.floor((lx-s.x0)/s.sw),0,s.N-1);return COU.taken(a.userData.key,k)?null:{key:a.userData.key,k,x:s.x0+(k+.5)*s.sw,zo:s.zo,o:a};}
  return null;}
var CHAIR_SIT_Y=.12;
function sofaSit(s){const P=s.o.localToWorld(new V3(s.x,s.y||0,s.zo+.13)),f=new V3(Math.sin(s.a||0),0,Math.cos(s.a||0)).transformDirection(s.o.matrixWorld);
  const d=P.clone().normalize();fp.p.copy(d);fp.y=P.length()-R;fp.vy=0;fp.jy=0;f.addScaledVector(d,-f.dot(d)).normalize();fp.f.copy(f);fp.pitch=0;
  fp.sit={key:s.key,x:s.x,zo:s.zo,a:s.a||0,f:f.clone(),hy:s.y?fp.y:null,st:{...(s.st||{sh:.45,fr:.26}),fl:P.length()-s.o.localToWorld(new V3(s.x,0,s.zo+.13)).length()}};/* st: his legs (13zx-a-forms) */toast('Sitting · right click or walk to get up');}
function sofaStand(){if(fp.hs)return;if(fp.sit&&(fp.sit.bed||fp.sit.bath||fp.sit.wc)){needGetUp();return;}const S=fp.sit;fp.sit=null;const o=S&&objs.items.get(S.key);if(!o)return;const P=o.localToWorld(new V3(S.x+Math.sin(S.a||0)*(S.st?.up||.69),0,S.zo+.13+Math.cos(S.a||0)*(S.st?.up||.69))/* up: which way he gets up, a bench at a table: backwards */);fp.p.copy(P.normalize());fp.y=null;}
