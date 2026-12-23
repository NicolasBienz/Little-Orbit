/* ---------- the factory (Factory skill tree f6, f7): conveyor belts on the lot's small squares, a Fabricator that turns
   raw stuff into products, a Loader that puts things from your inventory on a belt, a Sell box and a Storage box at the end.
   Drill rigs and excavators put their stone on a belt that leads away from them instead of into your inventory.
   Belt pieces take one small square and face the way they carry things (rec.rot, quarter turns): straight, turn left,
   turn right, split in 2 (left and right), split in 3 (left, ahead, right). A belt takes things only in at its back.
   Machines take things in on any side; the Fabricator puts what it makes out at the middle of its front.
   The models are Blender-made (blender/machines/make_factory.py); the moving rubber belt is drawn here (FAC.belt).
   Cargo on the belts lives only while you're in the world; a fabricator keeps its recipe in rec.recipe, a loader what it
   loads in rec.res ---------- */
var FAC={nodes:new Map(),occ:new Map(),rt:new Map(),t:0,idx:0,sig:'',inst:{},beltMat:null,dirty:true,gain:new Map(),saveT:0};
const FAC_S=2/3,FAC_H=1/3,FAC_Y=.3,FAC_SPEED=.85,FAC_GAP=.24,FAC_E=.7;/* FAC_E: how much higher the upper belt level is */
const FAC_BELTS=['s','l','r','s2','s3','u','d'];
const FAC_D=[[0,1],[1,0],[0,-1],[-1,0]];
/* products: name, icon, credit worth, colour and shape of the little thing riding the belt */
var FAC_GOODS={wood:{n:'Wood',w:1,c:0x8a5a33,sh:'log'},stone:{n:'Stone',w:1,c:0x8f8a84,sh:'rock'},food:{n:'Food',w:1,c:0xd9472b,sh:'ball'},
  planks:{n:'Planks',i:'🟫',w:3,c:0xd9a35e,sh:'plank'},bricks:{n:'Bricks',i:'🟥',w:6,c:0xc24a32,sh:'brick'},bolts:{n:'Bolts',i:'🔩',w:3,c:0xb8c0c8,sh:'bolt'},
  glass:{n:'Glass',i:'🔷',w:10,c:0x9fd8f0,sh:'pane'},chips:{n:'Chips',i:'💾',w:40,c:0x3f9a5a,sh:'chip'}};
var FAC_RECIPES=[{id:'planks',name:'Planks',need:{wood:1},n:2,time:2,note:'1 wood → 2 planks'},
  {id:'bricks',name:'Bricks',need:{stone:2},n:1,time:2.5,note:'2 stone → 1 brick'},
  {id:'bolts',name:'Bolts',need:{stone:1},n:2,time:2,note:'1 stone → 2 bolts'},
  {id:'glass',name:'Glass',need:{stone:3},n:1,time:3,note:'3 stone → 1 glass'},
  {id:'chips',name:'Chips',need:{glass:1,bolts:2},n:1,time:4,note:'1 glass + 2 bolts → 1 chip'}];
const FAC_REC_BY={};FAC_RECIPES.forEach(r=>FAC_REC_BY[r.id]=r);
/* the new products join the inventory */
for(const k of['planks','bricks','bolts','glass','chips']){const G=FAC_GOODS[k];if(!INV.find(x=>x[0]===k))INV.push([k,G.n]);ICON[k]=G.i;HOT_ORDER.push(k);ITEM_WORTH[k]=G.w;RESN[k]=G.n.toLowerCase();}
/* ---- the moving rubber: a striped texture scrolled along every belt at once ---- */
function facBeltMat(){if(FAC.beltMat)return FAC.beltMat;const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');
  x.fillStyle='#2b2b30';x.fillRect(0,0,64,128);x.fillStyle='#45454c';for(const y of[0,64]){x.beginPath();x.moveTo(6,y+40);x.lineTo(32,y+16);x.lineTo(58,y+40);x.lineTo(58,y+52);x.lineTo(32,y+28);x.lineTo(6,y+52);x.closePath();x.fill();}
  x.fillStyle='#1c1c20';x.fillRect(0,0,4,128);x.fillRect(60,0,4,128);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;
  return FAC.beltMat=new THREE.MeshToonMaterial({map:t,color:0xffffff});}
/* the route through a piece, in its own frame (y up, in at z = -1/3, ahead is +z, local +x is its left): pieces of
   straight lines and quarter circles. Splitters have a route per way out. */
function facRoutes(kind){const H=FAC_H,line=(a,b,y0=0,y1=0)=>({a,b,y0,y1,len:Math.hypot(b[0]-a[0],b[1]-a[1],y1-y0)}),arc=(c,a0,a1)=>({c,a0,a1,r:H,len:Math.abs(a1-a0)*H});
  if(kind==='s')return[[line([0,-H],[0,H])]];
  /* ramps: two squares long, up (or down) to the upper level */
  if(kind==='u')return[[line([0,-2*H],[0,2*H],0,FAC_E)]];
  if(kind==='d')return[[line([0,-2*H],[0,2*H],FAC_E,0)]];
  if(kind==='l')return[[arc([H,-H],Math.PI,Math.PI/2)]];
  if(kind==='r')return[[arc([-H,-H],0,Math.PI/2)]];
  const inn=line([0,-H],[0,0]);return(kind==='s2'?[[1,0],[-1,0]]:[[1,0],[0,1],[-1,0]]).map(d=>[inn,line([0,0],[d[0]*H,d[1]*H])]);}
function facAt(route,p){/* position (x, z) and heading at p (0..1) along a route */let L=0;for(const s of route)L+=s.len;let d=p*L;
  for(const s of route){if(d<=s.len+1e-9||s===route[route.length-1]){const k=Math.min(1,d/s.len);
      if(s.a){const x=s.a[0]+(s.b[0]-s.a[0])*k,z=s.a[1]+(s.b[1]-s.a[1])*k,fl=Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1]);return[x,z,Math.atan2(s.b[0]-s.a[0],s.b[1]-s.a[1]),s.y0+(s.y1-s.y0)*k,Math.atan2(s.y1-s.y0,fl)];}
      const a=s.a0+(s.a1-s.a0)*k,x=s.c[0]+Math.cos(a)*s.r,z=s.c[1]+Math.sin(a)*s.r,dir=Math.sign(s.a1-s.a0);return[x,z,Math.atan2(-Math.sin(a)*dir,Math.cos(a)*dir),0,0];}
    d-=s.len;}}
function facRouteLen(route){let L=0;for(const s of route)L+=s.len;return L;}
/* the belt surface for a piece: strips along each route, texture running with the flow */
var FAC_SURF={};
function facSurface(kind){if(FAC_SURF[kind])return FAC_SURF[kind];const W=.44,P=[],U=[],I=[];
  const seen=new Set();for(const route of facRoutes(kind))for(const s of route){const id=JSON.stringify(s);if(seen.has(id))continue;seen.add(id);
    const n=s.a?2:12,base=P.length/3;for(let i=0;i<=n;i++){const[x,z,h]=facAt([s],i/n),nx=Math.cos(h),nz=-Math.sin(h);
      for(const side of[-1,1]){P.push(x+nx*side*W/2,FAC_Y+(facAt([s],i/n)[3]||0),z+nz*side*W/2);U.push(side<0?0:1,-(i/n)*s.len/.22);}
      if(i){const b=base+(i-1)*2;I.push(b,b+2,b+1,b+1,b+2,b+3);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  /* make sure it faces up whichever way the strip was wound */
  if(kind!=='u'&&kind!=='d'){const nr=g.attributes.normal;for(let i=0;i<nr.count;i++)nr.setXYZ(i,0,1,0);}else{const nr=g.attributes.normal;for(let i=0;i<nr.count;i++)if(nr.getY(i)<0)nr.setXYZ(i,-nr.getX(i),-nr.getY(i),-nr.getZ(i));}return FAC_SURF[kind]=g;}
/* ---- the pieces ---- */
function facItem(id,name,price,model,kind,o={}){return Object.assign({id,name,cat:'home',th:'earth',price,skill:o.skill||'f6',fac:kind,quarter:1,model,make(rec){const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);const up=!!(rec&&rec.el);if(up)inner.position.y=FAC_E;const P=machineModel(model,inner,{metal:true});
    if(FAC_BELTS.includes(kind)){const m=new THREE.Mesh(facSurface(kind),facBeltMat());m.receiveShadow=true;inner.add(m);}
    g.userData.facG=1;if(rec)FAC_OBJ.set(rec,g);
    g.userData.anim=t=>{const R=rec&&FAC_RT_BY.get(rec);if(P.Legs)P.Legs.w.visible=!up;/* a belt on the upper level just floats */
      if(kind==='fab'){const on=R&&R.busy>0;const k=on?Math.max(0,Math.sin(t*9)):0;machSlide(P.Press,-.15*k);if(on){R.ga=(R.ga||0)+.03;}machSpin(P.Gear,(R?.ga||0)*1.2);machSpin(P.Gear2,-(R?.ga||0)*2.1);
        machGlow(P.Glow,on?1.2+.2*Math.sin(t*6):R&&R.out>=FAC_OUT_MAX?.5+.5*((t*2)%1<.5):.85);if(R&&R.icon!==(rec.recipe||'planks'))facIcon(g,rec,R);}
      else if(kind==='sell')machSpin(P.Coin,t*2.5);
      else if(kind==='loader'||kind==='store')machGlow(P.Glow,R&&R.blink>0?1.5:.8);
      else{machGlow(P.Glow,1+.3*Math.sin(t*4));
        /* splitters: each way's arrow lights up green while things are going out that way */
        for(let i=0;i<3;i++){const A=P['Arr'+i];if(!A)continue;const k=Math.max(0,Math.min(1,(R?.lit?.[i]||0)/.4));A.mt.color.setRGB(.12+k*.18,.12+k*1.1,.13+k*.25);}}};
    return g;}},o);}
var FAC_OBJ=new WeakMap(),FAC_RT_BY=new WeakMap();
const FAC_OUT_MAX=8;
var FAC_ITEMS=[facItem('fbelt','Conveyor belt',20,'m_belt_s','s'),facItem('fturnl','Belt turn (left)',25,'m_belt_l','l'),facItem('fturnr','Belt turn (right)',25,'m_belt_r','r'),
  facItem('fsplit2','Splitter (2 ways)',60,'m_split2','s2'),facItem('fsplit3','Splitter (3 ways)',80,'m_split3','s3'),
  facItem('frampu','Belt ramp (up)',60,'m_ramp_u','u'),facItem('frampd','Belt ramp (down)',60,'m_ramp_d','d'),
  facItem('floader','Loader',150,'m_loader','loader'),facItem('fsell','Sell box',120,'m_sell','sell'),facItem('fstore','Storage box',300,'m_store','store'),
  facItem('ffab','Fabricator',1200,'m_fab','fab',{skill:'f7'})];
for(const n of['m_ramp_u','m_ramp_d','m_fab','m_belt_s','m_belt_l','m_belt_r','m_split2','m_split3','m_loader','m_sell','m_store'])loadModel(n,n+'.json',sc=>{sc.updateMatrixWorld(true);
  sc.traverse(o=>{if(!o.isMesh)return;o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();const p=o.userData.pivot;if(p)o.geometry.translate(-p[0],-p[1],-p[2]);});
  try{for(const x of FAC_ITEMS)if(x.model===n)iconFor(x);renderTray();}catch(e){}});
for(const x of FAC_ITEMS){ITEMS.push(x);ITEM_BY[x.id]=x;}
/* the skill tree: two more Factory nodes after the wind turbine */
{const T=SKILL_TREES.find(t=>t.id==='factory'),add=(n)=>{T.nodes.push(n);n.tree=T;n.prev=T.nodes[T.nodes.length-2].id;SKILL_BY[n.id]=n;};
  add({id:'f6',name:'Conveyor belts',cost:2,items:['fbelt','fturnl','fturnr','fsplit2','fsplit3','frampu','frampd','floader','fsell','fstore'],desc:'Belts, turns, splitters and ramps, a Loader, a Sell box and a Storage box'});
  add({id:'f7',name:'Fabricator',cost:3,items:['ffab'],desc:'Turns wood and stone into planks, bricks, bolts and glass, and glass and bolts into chips'});}
BROOMS.factory.push(['flogi','Belts & machines',['fbelt','fturnl','fturnr','fsplit2','fsplit3','frampu','frampd','floader','fsell','fstore','ffab']]);
/* the recipe's icon floating over a fabricator */
function facIcon(g,rec,R){R.icon=rec.recipe||'planks';let s=g.userData.iconS;if(!s){s=new THREE.Sprite(new THREE.SpriteMaterial({depthWrite:false}));s.scale.set(.45,.45,1);s.position.set(0,2.95,0);g.add(s);g.userData.iconS=s;}
  const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.fillStyle='rgba(255,250,235,.92)';x.beginPath();x.arc(48,48,44,0,7);x.fill();x.lineWidth=5;x.strokeStyle='#202024';x.stroke();
  x.font='52px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(FAC_GOODS[rec.recipe||'planks']?.i||'⚙️',48,52);
  s.material.map?.dispose();s.material.map=new THREE.CanvasTexture(c);s.material.map.colorSpace=THREE.SRGBColorSpace;s.material.needsUpdate=true;}
/* ---- the map of the factory: which small square holds which piece ---- */
const facSq=(lot,l,x,y,v=0)=>lot+'|'+l+'|'+x+'|'+y+'|'+v;
function facIndex(){FAC.nodes.clear();FAC.occ.clear();if(!state||!state.items)return;const keep=new Set();
  for(const[k,rec]of Object.entries(state.items)){const d=ITEM_BY[rec.type];if(!d||rec.bp||!rec.lot||rec.y)continue;
    const kind=d.fac||(d.id==='mdrill'||d.id==='mexcav'?'drill':null);if(!kind)continue;
    const f=footRect(rec),sx0=Math.round(f.x0*3),sy0=Math.round(f.y0*3),sx1=Math.round(f.x1*3),sy1=Math.round(f.y1*3),l=rec.l||0;
    const rq=rec.rot||0,r=((Math.round(rq)%4)+4)%4,square=Math.abs(rq-Math.round(rq))<.01;
    let R=FAC.rt.get(k);if(!R||R.rec!==rec){R={rec,items:[],rr:0,busy:0,out:0,inv:{},cool:0,emit:0};FAC.rt.set(k,R);}FAC_RT_BY.set(rec,R);keep.add(k);
    const N={k,rec,kind,lot:rec.lot,l,sx0,sy0,sx1,sy1,r,square,R,F:FAC_D[r]};
    N.lin=N.lout=0;N.base=0;
    if(FAC_BELTS.includes(kind)){N.belt=1;N.routes=facRoutes(kind);N.lens=N.routes.map(facRouteLen);
      /* local +x (its left) is grid direction r+1, its right r+3 */
      N.outs=(kind==='s'||kind==='u'||kind==='d'?[r]:kind==='l'?[r+1]:kind==='r'?[r+3]:kind==='s2'?[r+1,r+3]:[r+1,r,r+3]).map(q=>FAC_D[q%4]);
      /* the square things come in on (the back one) and the one they leave from (the front one): different for a ramp */
      let lo=1e9,hi=-1e9;for(let x=sx0;x<sx1;x++)for(let y=sy0;y<sy1;y++){const d=x*N.F[0]+y*N.F[1];if(d<lo){lo=d;N.bx=x;N.by=y;}if(d>hi){hi=d;N.ex=x;N.ey=y;}}
      N.back=[N.bx-N.F[0],N.by-N.F[1]];
      /* levels: 0 on the floor, 1 up high; ramps go from one to the other */
      if(kind==='u'){N.lin=0;N.lout=1;}else if(kind==='d'){N.lin=1;N.lout=0;}else{N.lin=N.lout=rec.el?1:0;N.base=rec.el?FAC_E:0;}}
    FAC.nodes.set(k,N);const lv=N.belt&&kind!=='u'&&kind!=='d'?[N.lin]:N.belt?[0,1]:[0];
    for(let x=sx0;x<sx1;x++)for(let y=sy0;y<sy1;y++)for(const v of lv)FAC.occ.set(facSq(rec.lot,l,x,y,v),N);}
  for(const k of[...FAC.rt.keys()])if(!keep.has(k))FAC.rt.delete(k);
  /* where machines hand things out: the fabricator at the middle of its front, the others onto any belt leading away */
  for(const N of FAC.nodes.values()){if(N.belt)continue;const cx=Math.floor((N.sx0+N.sx1)/2),cy=Math.floor((N.sy0+N.sy1)/2);
    if(N.kind==='fab'&&N.square){let x=cx,y=cy;while(x>=N.sx0&&x<N.sx1&&y>=N.sy0&&y<N.sy1){x+=N.F[0];y+=N.F[1];}N.outSq=[[x,y,x-N.F[0],y-N.F[1]]];}
    else if(N.kind==='drill'||N.kind==='loader'){N.outSq=[];for(let x=N.sx0-1;x<=N.sx1;x++)for(let y=N.sy0-1;y<=N.sy1;y++){const inX=x>=N.sx0&&x<N.sx1,inY=y>=N.sy0&&y<N.sy1;if(inX===inY)continue;/* edge neighbours only, no corners */
        N.outSq.push([x,y,Math.min(N.sx1-1,Math.max(N.sx0,x)),Math.min(N.sy1-1,Math.max(N.sy0,y))]);}}}
  FAC.fed=new Set();for(const N of FAC.nodes.values())if(N.kind==='drill'&&facOutBelt(N,true))FAC.fed.add(N.k);}
/* does the drill (or excavator) at key send its stone down a belt? autoHarvest then leaves its stone out of your inventory */
function facFed(k){return!!FAC.fed&&FAC.fed.has(k);}
/* a belt at (x, y) that takes things in from square (fx, fy) */
function facBeltFrom(lot,l,x,y,fx,fy){const B=FAC.occ.get(facSq(lot,l,x,y,0));return B&&B.belt&&B.square&&B.lin===0&&B.back[0]===fx&&B.back[1]===fy?B:null;}
function facOutBelt(N,any){for(const[x,y,fx,fy]of N.outSq||[]){const B=facBeltFrom(N.lot,N.l,x,y,fx,fy);if(B&&(any||facRoom(B)))return B;}return null;}
const facRoom=B=>{const it=B.R.items;return!it.length||it[it.length-1].p*B.lens[it[it.length-1].o||0]>FAC_GAP;};
/* something arriving at node N from square (fx, fy): true if N took it */
function facTake(N,t,fx,fy,lv=0){if(!N)return false;
  if(N.belt){if(!N.square||N.lin!==lv||N.back[0]!==fx||N.back[1]!==fy||!facRoom(N))return false;
    let o=0;if(N.outs.length>1){/* splitters share things out in turn between the ways that lead somewhere */
      const live=N.outs.map((d,i)=>facNext(N,i)?i:-1).filter(i=>i>=0);if(!live.length)o=N.R.rr++%N.outs.length;else o=live[N.R.rr++%live.length];}
    N.R.items.push({t,p:0,o});if(N.outs.length>1)(N.R.lit||(N.R.lit=[0,0,0]))[o]=1.6;return true;}
  const R=N.R;if(lv!==0)return false;/* machines only take from the floor level */
  if(N.kind==='fab'){const rc=FAC_REC_BY[N.rec.recipe||'planks'],need=rc.need[t];if(!need||(R.inv[t]||0)>=need*3)return false;R.inv[t]=(R.inv[t]||0)+1;return true;}
  if(N.kind==='sell'){const v=FAC_GOODS[t]?.w||itemWorth(t);state.credits+=v;FAC.gain.set(N.k,(FAC.gain.get(N.k)||0)+v);FAC.dirtySave=1;return true;}
  if(N.kind==='store'){profile.res[t]=Math.min(STACK_MAX,(profile.res[t]||0)+1);R.blink=.25;FAC.dirtyProf=1;return true;}
  return false;}
/* what a belt hands on to, out of way i */
function facNext(N,i){const d=N.outs[i],x=N.ex+d[0],y=N.ey+d[1],M=FAC.occ.get(facSq(N.lot,N.l,x,y,N.lout))||null;return M&&!M.belt&&N.lout?null:M;}
function facTick(dt){if(!state)return;FAC.idx-=dt;if(FAC.idx<=0){FAC.idx=.5;try{facIndex();}catch(e){console.warn('facIndex',e);}}
  for(const N of FAC.nodes.values()){const R=N.R;
    if(N.belt){const it=R.items;for(let i=0;i<it.length;i++){const c=it[i],L=N.lens[c.o||0];let lim=1;
        /* keep a gap behind the one in front (on a splitter only on the shared stretch in) */
        if(i>0){const a=it[i-1];if((a.o||0)===(c.o||0)||a.p*N.lens[a.o||0]<FAC_H+.01)lim=Math.min(1,(a.p*N.lens[a.o||0]-FAC_GAP)/L);}
        c.p=Math.max(c.p,Math.min(lim,c.p+FAC_SPEED*dt/L));}
      /* the front one hands over when there's room */
      for(let i=0;i<it.length;i++){const c=it[i];if(c.p<1)continue;const nx=facNext(N,c.o||0);if(nx&&facTake(nx,c.t,N.ex,N.ey,N.lout)){it.splice(i,1);i--;if(N.outs.length>1){(R.lit||(R.lit=[0,0,0]))[c.o||0]=1.2;}}}
      if(R.lit)for(let i=0;i<3;i++)R.lit[i]=Math.max(0,R.lit[i]-dt);
      continue;}
    if(N.kind==='fab'){const rc=FAC_REC_BY[N.rec.recipe||'planks'];
      if(R.busy>0){R.busy-=dt;if(R.busy<=0){R.busy=0;R.out+=rc.n;R.made=rc.id;}}
      else if(R.out+rc.n<=FAC_OUT_MAX&&Object.entries(rc.need).every(([k,v])=>(R.inv[k]||0)>=v)){for(const[k,v]of Object.entries(rc.need))R.inv[k]-=v;R.busy=rc.time;}
      R.cool-=dt;if(R.out>0&&R.cool<=0&&N.outSq){const[x,y,fx,fy]=N.outSq[0],B=facBeltFrom(N.lot,N.l,x,y,fx,fy);if(B&&facTake(B,R.made||rc.id,fx,fy)){R.out--;R.cool=.35;}}
      continue;}
    if(N.kind==='drill'||N.kind==='loader'){R.emit-=dt;if(R.emit>0)continue;const B=facOutBelt(N);if(!B){R.emit=.3;continue;}
      const fx=B.back[0],fy=B.back[1];
      if(N.kind==='drill'){if(facTake(B,'stone',fx,fy))R.emit=N.rec.type==='mexcav'?2:4;}
      else{const res=N.rec.res||'stone';if((profile.res[res]||0)>=1){if(facTake(B,res,fx,fy)){profile.res[res]--;FAC.dirtyProf=1;R.blink=.25;R.emit=1;}}else R.emit=1;}}
    if(R.blink>0)R.blink-=dt;}
  /* money pops on sell boxes, and saving now and then */
  FAC.saveT-=dt;if(FAC.saveT<=0){FAC.saveT=2;for(const[k,v]of FAC.gain){const o=objs.items.get(k);if(o&&v)moneyPop(o,v);}if(FAC.gain.size){FAC.gain.clear();try{sfx('pick');}catch(e){}}
    if(FAC.dirtySave){FAC.dirtySave=0;try{commit();}catch(e){}}if(FAC.dirtyProf){FAC.dirtyProf=0;saveProfile();try{renderInv();}catch(e){}}}
  facDraw(dt);}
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
  return new THREE.BoxGeometry(.1,.1,.1);}
const _fq2=new THREE.Quaternion(),_fx=new V3(1,0,0),_fm=new THREE.Matrix4(),_fq=new THREE.Quaternion(),_fp=new V3(),_fs=new V3(1,1,1),_fy=new V3(0,1,0);
function facDraw(dt){if(FAC.beltMat)FAC.beltMat.map.offset.y+=FAC_SPEED*dt/.22;
  const cnt={};for(const N of FAC.nodes.values()){if(!N.belt||!N.R.items.length)continue;const o=objs.items.get(N.k);if(!o||!o.visible)continue;
    for(const c of N.R.items){const G=FAC_GOODS[c.t]||FAC_GOODS.stone;let M=FAC.inst[c.t];
      if(!M){const g=facGoodGeo(G.sh);g.computeBoundingBox();M=FAC.inst[c.t]=new THREE.InstancedMesh(g,new THREE.MeshToonMaterial({color:G.c}),400);M.userData.lift=-g.boundingBox.min.y;M.frustumCulled=false;M.castShadow=true;scene.add(M);}
      const n=cnt[c.t]||0;if(n>=400)continue;cnt[c.t]=n+1;const[x,z,h,yy,pt]=facAt(N.routes[c.o||0],Math.min(1,c.p));
      _fp.set(x,FAC_Y+N.base+yy+M.userData.lift+.005,z);_fq.setFromAxisAngle(_fy,h);if(pt)_fq.multiply(_fq2.setFromAxisAngle(_fx,-pt));_fm.compose(_fp,_fq,_fs).premultiply(o.matrixWorld);M.setMatrixAt(n,_fm);}}
  for(const[t,M]of Object.entries(FAC.inst)){M.count=cnt[t]||0;M.instanceMatrix.needsUpdate=true;}}
/* ---- walking up to a fabricator or a loader: E chooses what it makes or loads ---- */
function facNear(){if(!fp||fp.inRocket||!avatar)return null;let best=null,bd=1e9;const P=avatar.position;
  for(const N of FAC.nodes.values()){if(N.kind!=='fab'&&N.kind!=='loader')continue;const o=objs.items.get(N.k);if(!o)continue;const d=o.getWorldPosition(_fp).distanceTo(P);if(d<(N.kind==='fab'?2.1:1.4)&&d<bd){bd=d;best=N;}}return best;}
function facOpen(N){try{document.exitPointerLock();}catch(e){}let el=$('facPanel');if(!el){el=document.createElement('div');el.id='facPanel';el.className='facPanel';document.body.appendChild(el);
    el.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){const M=FAC.open;if(!M)return;if(M.kind==='fab'){M.rec.recipe=b.dataset.f;M.R.inv={};}else M.rec.res=b.dataset.f;try{commit();}catch(e){}sfx('pick');facClose();}
      else if(e.target.closest('[data-x]'))facClose();});}
  FAC.open=N;const R=N.R;
  if(N.kind==='fab'){const cur=N.rec.recipe||'planks';
    el.innerHTML=`<h3>⚙️ Fabricator</h3><p>What should it make? Belts bring what it needs in on any side; what it makes comes out at the front.</p>`+
      FAC_RECIPES.map(r=>`<button data-f="${r.id}" class="${r.id===cur?'on':''}"><span class="fi">${FAC_GOODS[r.id].i}</span><b>${r.name}</b><small>${r.note} · worth ₵${FAC_GOODS[r.id].w} each</small></button>`).join('')+
      `<p class="st">${R.busy>0?'Working…':'Waiting for '+Object.entries(FAC_REC_BY[cur].need).map(([k,v])=>`${v} ${RESN[k]||k}`).join(' + ')} · inside: ${Object.entries(R.inv).filter(([,v])=>v).map(([k,v])=>`${v} ${RESN[k]||k}`).join(', ')||'nothing yet'} · ready: ${R.out}</p><button data-x="1" class="x">Close</button>`;}
  else{const cur=N.rec.res||'stone',ks=['wood','stone','food','planks','bricks','bolts','glass','chips'];
    el.innerHTML=`<h3>📦 Loader</h3><p>Takes one thing a second from your inventory and puts it on the belt that leads away from it.</p>`+
      ks.map(k=>`<button data-f="${k}" class="${k===cur?'on':''}"><span class="fi">${ICON[k]||'•'}</span><b>${FAC_GOODS[k].n}</b><small>you have ${fmt(profile.res[k]||0)}</small></button>`).join('')+`<button data-x="1" class="x">Close</button>`;}
  el.hidden=false;}
function facClose(){const el=$('facPanel');if(el)el.hidden=true;FAC.open=null;canvas.focus();try{lockPointer();}catch(e){}}
addEventListener('keydown',e=>{if(FAC.open&&(e.code==='Escape'||e.code==='KeyE'||e.code==='Use')){e.preventDefault();e.stopImmediatePropagation();facClose();}},true);
{let last=performance.now();(function loop(){const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;try{facTick(dt);}catch(e){console.warn('facTick',e);}requestAnimationFrame(loop);})();}

/* placing a belt: if the piece behind it hands things out up on the upper level (a ramp going up, or a belt already up
   there), the new belt joins it up there, floating. Called while you place it (05). */
function facElevFor(rec){const d=ITEM_BY[rec.type];if(!d||!['s','l','r','s2','s3'].includes(d.fac)||!rec.lot)return 0;try{
  const rq=rec.rot||0,r=((Math.round(rq)%4)+4)%4,F=FAC_D[r],f=footRect(rec),x=Math.round(f.x0*3),y=Math.round(f.y0*3),bx=x-F[0],by=y-F[1];
  const B=FAC.occ.get(facSq(rec.lot,rec.l||0,bx,by,1));if(!B||!B.belt||B.lout!==1)return 0;
  return B.outs.some(o=>B.ex+o[0]===x&&B.ey+o[1]===y)?1:0;}catch(e){return 0;}}
/* can two lot things share squares? Only a belt up high over things down on the floor that are belts too */
function facLevels(rec){const d=ITEM_BY[rec.type];if(d&&['s','l','r','s2','s3'].includes(d.fac))return rec.el?1:0;return-1;}
function facApart(a,b){const la=facLevels(a),lb=facLevels(b);return la>=0&&lb>=0&&la!==lb;}
