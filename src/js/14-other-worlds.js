/* ===================== other worlds: Pip's planet (an NPC friend) and Inkwell (the far-off noir planet) =====================
   Each is a real world (made like a new one) that hangs in your sky as a small live copy of itself: same ground, same buildings,
   crops growing and Pip walking his rounds on the real clock. Watch through a telescope; fly there in your rocket. */
const FRIEND={id:'pip',name:'Pip',emoji:'🧑‍🌾',planet:"Pip's planet"};
const NKEY='neon-orbit-noir-v1',MINI_POS=new V3(95,58,-120),NOIR_POS=new V3(-190,105,235);
function friendState(){let st=null;try{st=fixUp(STORE.get(FKEY));}catch(e){}if(!st){st=makeFriendWorld();try{STORE.set(FKEY,st);}catch(e){}}return st;}
function makeFriendWorld(){const s=starter(24,'earth',true);s.name=FRIEND.planet;s.friend=FRIEND.id;s.credits=0;
  for(const w of Object.values(s.walls))w.style='stone';s.windows={};
  const W=(i,j,d,t)=>{const k=wk('home',i,j,d,0);if(s.walls[k]&&!s.doors[k])s.windows[k]={type:t};};
  W(0,0,0,'cottagewin');W(2,0,0,'cottagewin');W(0,1,1,'porthole');W(3,0,1,'smallwin');W(0,2,0,'widewin');W(2,2,0,'widewin');
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(s.floors[fk('home',i,j,0)])s.floors[fk('home',i,j,0)].style=j<2?'terra':'cobble';return s;}
function noirState(){let st=null;try{st=fixUp(STORE.get(NKEY));}catch(e){}if(!st||!st.noirV)st=makeNoirWorld();if(!(st.noirV>=2&&st.inkA)){st=inkUp(st);/* the town (13s) */try{STORE.set(NKEY,st);}catch(e){}}inkBench(st);return st;}
/* the bench by Slim's alley stood across the way in, and people and you walked into it: beside the way now, in saves too, unless somebody has moved it */
function inkBench(st){try{const o=inkP(22.03,95.24);for(const it of Object.values(st.items||{})){if(it.type!=='nbench'||!it.p)continue;const p=new V3(...it.p),l=p.length();p.normalize();if(p.angleTo(o)*64>.5)continue;const q=inkP(17.4,96.4).normalize(),f=inkP(20,89).normalize().sub(q);f.addScaledVector(q,-f.dot(q)).normalize();it.p=q.multiplyScalar(l).toArray();it.f=f.toArray();}
  if(!st.inkB){st.inkB=1;/* and no tree in the middle of a street */for(const it of Object.values(st.items||{})){if(it.type!=='ntree'||!it.p)continue;const p=new V3(...it.p),l=p.length();p.normalize();const q=inkRoad(p.x,p.y,p.z);if(!q.S||q.e>.3)continue;const w=(q.S.pw+.9-q.e)/64,A=inkAlong(q.S,q.s),rt=new V3().crossVectors(A.f,A.p).normalize(),b=[w,-w].map(k=>p.clone().addScaledVector(rt,k).normalize()).map(v=>[inkRoad(v.x,v.y,v.z).pe,v]).sort((x,y)=>y[0]-x[0])[0][1];it.p=b.multiplyScalar(l).toArray();}}}catch(e){console.error(e);}}
/* Inkwell: a corner of a black-and-white cartoon town. A detective's office, lamp posts, a hydrant, bare ink trees,
   and an alley wall by the lake where Slim waits for whoever splashes down */
function makeNoirWorld(){const size=26,s={v:2,noirV:1,size,theme:'noir',name:'Inkwell',credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{}},keep=R;R=size/2;
  try{const at=(x,z)=>new V3(x,size/2,z).normalize();let n=0;
    const put=(type,p,f)=>{const ff=f.clone().addScaledVector(p,-f.dot(p)).normalize();s.items['n'+(n++)]={type,p:p.toArray(),f:ff.toArray(),placed:1};};
    s.lots.office={c:at(0,-3).toArray(),ex:[1,0,0],w:3,h:3};
    const W=(lot,i,j,d,st)=>{s.walls[wk(lot,i,j,d,0)]={lot,i,j,d,l:0,style:st};};
    for(let i=0;i<3;i++){W('office',i,0,0,'nbrick');W('office',i,2,0,'nbrick');}for(let j=0;j<2;j++){W('office',0,j,1,'nbrick');W('office',3,j,1,'nbrick');}
    s.doors[wk('office',1,2,0,0)]={type:'plankdoor'};for(const[i,j,d]of[[0,0,0],[2,0,0],[0,2,0],[2,2,0],[0,1,1],[3,1,1]])s.windows[wk('office',i,j,d,0)]={type:'nblindwin'};
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)s.floors[fk('office',i,j,0)]={lot:'office',i,j,l:0,style:j<2?'ncheck':'ncobble'};
    const LI=(type,i,j,r=0)=>{s.items[fk('office',i,j,0)]={lot:'office',i,j,l:0,type,rot:r};};LI('ndesk',1,0);LI('nfiling',0,0);LI('ncoat',2,1);LI('nchair',2,0,2);LI('nplant',0,1);
    s.water={v:6,lakes:[],rivers:[]};genWater(s);
    /* the alley: a stretch of brick wall a few steps from a lake shore, facing the water */
    const office=at(0,-3),F0=prepLot(s.lots.office);let alley=null;
    const lakes=(s.water.lakes||[]).map(L=>new V3(L[0],L[1],L[2])).sort((a,b)=>a.angleTo(office)-b.angleTo(office));
    for(const c of lakes){const ax=new V3().crossVectors(c,office).normalize();if(ax.lengthSq()<1e-6)continue;let shore=null;
      for(let a=0;a<Math.PI;a+=.01){const q=c.clone().applyAxisAngle(ax,a);if(waterDist(q,s.water)>.6){shore=q;break;}}if(!shore)continue;
      const mid=shore.clone().applyAxisAngle(ax,2.2/R),far=mid.angleTo(office)*R;if(far<8||waterDist(mid,s.water)<1.2)continue;
      const ez=office.clone().sub(mid);ez.addScaledVector(mid,-ez.dot(mid)).normalize();const ex=new V3().crossVectors(mid,ez).normalize();alley={c:mid,ex,ez,lake:c,shore};break;}
    if(!alley){const mid=at(0,6),ez=office.clone().sub(mid);ez.addScaledVector(mid,-ez.dot(mid)).normalize();alley={c:mid,ex:new V3().crossVectors(mid,ez).normalize(),ez,lake:null,shore:at(0,8)};}
    s.lots.alley={c:alley.c.toArray(),ex:alley.ex.toArray(),w:3,h:1};for(let i=0;i<3;i++){W('alley',i,1,0,'nbrick');s.floors[fk('alley',i,0,0)]={lot:'alley',i,j:0,l:0,style:'ncobble'};}
    W('alley',0,0,1,'nbrick');W('alley',3,0,1,'nbrick');
    const FA=prepLot(s.lots.alley),lot=(gi,gj)=>lp(FA,gi,gj,0).normalize();
    s.npcs={slim:{p:lot(1.25,.62).toArray(),f:alley.ez.clone().negate().toArray()},newsie:{p:F0?lp(F0,1.5,3.9,0).normalize().toArray():at(2,1).toArray(),f:[0,0,1]}};
    s.landing=(alley.lake?alley.shore.clone().lerp(alley.lake,.35).normalize():at(0,9)).toArray();
    /* street furniture */
    put('nlamp',lot(-.6,.4),alley.ez);put('nlamp',lot(3.6,.4),alley.ez);put('nhydrant',lot(3.4,-.6),alley.ez);put('nbench',lot(1.5,-1.4),alley.ez.clone().negate());
    if(F0){const fl=(gi,gj)=>lp(F0,gi,gj,0).normalize(),z=new V3(0,0,1);put('nlamp',fl(-.6,3.4),z);put('nlamp',fl(3.6,3.4),z);put('nhydrant',fl(3.5,2.5),z);put('nbench',fl(-1.4,1.5),new V3(1,0,0));}
    genNature(s);for(const it of Object.values(s.items))if(it.type==='pine'){it.type='ntree';it.placed=1;}
  }finally{R=keep;}return s;}
/* ---- the worlds you can fly between ---- */
const WORLDS={pip:{name:FRIEND.planet,pos:MINI_POS,req:1,key:FKEY,load:friendState,dur:10},noir:{name:'Inkwell',pos:NOIR_POS,req:1,key:NKEY,load:noirState,dur:15},
  store:{name:'Intergalactic Corner Store',pos:STORE_POS,req:1,key:SKEY,load:storeState,dur:14},
  sparta:{name:'War Zone',pos:SPARTA_POS,req:1,key:SPKEY,load:spartaState,dur:18},
  maze:{name:'The Maze',pos:MAZE_POS,req:1,key:MZKEY,load:mazeState,dur:18},   /* The Maze (13h): made anew after every visit */
  atlantis:{name:'Atlantis',pos:ATL_POS,req:1,key:ATL_KEY,load:atlState,dur:16},   /* the drowned city (13m) */
  magic:{name:'Lumbra',pos:MAG_POS,req:1,key:MAG_KEY,load:magState,dur:14},   /* where night never ends (13o) */
  bolon:{name:'Bolon',pos:BOL_POS,req:1,key:BOL_KEY,load:bolState,dur:14},mecharis:{name:'Mecharis',pos:MEC_POS,req:1,key:MEC_KEY,load:mecState,dur:15},   /* the bolón mixto (13n) */
  mining:{name:'Mining facilities',pos:MINING_POS,req:1,key:MKEY,load:miningState,dur:14}};/* hills and caves (13g) *//* Sparta (13f): made anew on every visit *//* the desert city (13c), open to everyone */
/* ---- your new home: a planet made to order with the rocket's planet scanner (from rocket level 1, while you have no home yet; how big: maxPlanet) ---- */
const HKEY='neon-orbit-newhome-v1';
/* the newest copy: this browser's or your Claude account's. If neither exists any more (browser storage can be wiped),
   the planet is made again from what the scanner asked for, so the trip never dead-ends (savedAt 0: any real copy wins) */
function newHomeState(){let st=null;try{st=fixUp(STORE.get(HKEY));}catch(e){}
  const c=typeof cloudMeta!=='undefined'&&cloudMeta.nhome;if(c&&(!st||(c.savedAt||0)>(st.savedAt||0))){try{const cs=fixUp(JSON.parse(c.data));if(cs){st=cs;try{STORE.put(HKEY,c.data);}catch(e){}}}catch(e){}}
  if(!st&&profile.newHome){st=makeNewHome(profile.newHome);st.savedAt=0;st.remade=1;try{STORE.set(HKEY,st);}catch(e){}}
  /* New Home grows 3× the trees, rocks and bushes (the user's wish): an older New Home is topped up once, round what's built */
  if(st&&!st.lushV){const keepR=R;try{st.lush=3;st.lushV=1;genNature(st);const have=Object.values(st.items).filter(x=>x.type==='wplant').length;genPlants(st,have);
      STORE.set(HKEY,st);}catch(e){console.warn('lush',e);}finally{R=keepR;}}
  /* a big planet has room for more than was ever grown on it (12p5) */try{if(WCL.setup(st))STORE.set(HKEY,st);}catch(e){console.warn('wild',e);}
  return st;}
function makeNewHome(o){const size=Math.round(o.size),R0=size/2,keepR=R;
  const s={v:2,size,theme:'earth',name:o.name,credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{},water:{v:6,lakes:[],rivers:[],target:o.water/100},lush:3,lushV:1};
  R=R0;try{genWater(s);if(!WCL.fresh(s)){genNature(s);genPlants(s);}}finally{R=keepR;}return s;}
function registerNewHome(){const H=profile.newHome;if(!H){delete WORLDS.nhome;return;}WORLDS.nhome={name:H.name,pos:new V3(...H.pos),req:1,key:HKEY,load:newHomeState,dur:12};}
registerNewHome();
function createNewHome(o){const size=Math.round(o.size),s=o.state||makeNewHome(o);s.savedAt=Date.now();
  
  /* it hangs in the sky away from the others, further out the bigger it is so it never fills the view */
  const dir=new V3(-.55,-.35,-.76).normalize(),pos=dir.multiplyScalar(170+size*2.4);
  bakHome();try{STORE.set(HKEY,s);}catch(e){}pushNewHome(s);profile.newHome={name:o.name,size,water:o.water,pos:pos.toArray()};registerNewHome();homeSpring();/* 13e5 */saveProfile();
  if(!state.visit)save();return s;}
const here=()=>state.visit?(state.visit===1?'pip':state.visit):'home';
const worldName=id=>id==='home'?CREATIVE?'Creative Planet':'Provisional Home':WORLDS[id].name;
const posOf=id=>orbRel(id);/* where a world is now, seen from the one you're on (13d: they all orbit the sun) */
const loadWorld=id=>id==='home'?slotState(homeSlot)||null:WORLDS[id].load();
let homeSlot=active;const minis=new Map();
function miniAim(){const m=minis.get('pip')||minis.get('home')||[...minis.values()][0];return m?m.g.position:null;}
/* build a small live copy of a world: same makers as the real thing, with the planet radius swapped in for a moment */
/* far side culling: a far-away planet always shows the same half to your world, so whatever sits on the other half is never built */
/* far-off copies are only built on the side that faces you (a little past the edge, MINI_CULL): `face` is that side's
   direction in the world's own frame. As worlds spin and orbit, that side turns away and the copy is rebuilt */
const MINI_CULL=-.45,MINI_UP=new V3(0,1,0);
function miniFacing(o,face=MINI_UP){try{const c=new THREE.Box3().setFromObject(o).getCenter(new V3());return c.lengthSq()<1e-6||c.normalize().dot(face)>MINI_CULL;}catch(e){return true;}}
/* the things standing on a far-off world (walls, floors, items, people), made a few at a time: run inside miniCtx */
/* a thing for a far-off copy: its thin version (12w8b), and every shape over MINI_TRIS triangles with its corners melted together on a grid of 1/MINI_CELL of its size (5 to 12 cm).
   Corners only melt with others of the same colour (pal: the spot in the small picture a shape takes its colours from, 13zx-bath and -neon) that face about the same way. One light shape per shape, kept as long as that is */
var MINI_TRIS=250,MINI_CELL=18,MINI_LOW=new WeakMap();
function miniLow(ge,pal){let g=MINI_LOW.get(ge);if(g)return g;g=ge;const P=ge.attributes.position,N=ge.attributes.normal,C=ge.attributes.color,T=pal&&ge.attributes.uv,I=ge.index,n=P?P.count:0,m=I?I.count:n;
  if(m>MINI_TRIS*3&&!ge.groups.length&&!Object.keys(ge.morphAttributes).length&&!Object.values(ge.attributes).some(a=>a.isInstancedBufferAttribute)){if(!ge.boundingBox)ge.computeBoundingBox();const b=ge.boundingBox,sz=b.getSize(new V3()),c=Math.max(Math.min(.12,Math.max(.05,Math.max(sz.x,sz.y,sz.z)/MINI_CELL)),Math.max(sz.x,sz.y,sz.z)/500),at=new Map(),to=new Uint32Array(n),src=[],ps=[],cn=[];
    for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);let f=0;if(N){f=1+Math.round(N.getX(i)*1.4)+1+3*(Math.round(N.getY(i)*1.4)+1)+9*(Math.round(N.getZ(i)*1.4)+1);}
      const k=Math.floor((x-b.min.x)/c)+512*(Math.floor((y-b.min.y)/c)+512*(Math.floor((z-b.min.z)/c)+512*(f+32*(C?Math.round(C.getX(i)*7)+8*Math.round(C.getY(i)*7)+64*Math.round(C.getZ(i)*7):0)+4096*(T?(Math.floor(T.getX(i)*32)&31)+32*(Math.floor(T.getY(i)*32)&31):0))));let j=at.get(k);if(j===undefined){j=src.length;at.set(k,j);src.push(i);ps.push(0,0,0);cn.push(0);}to[i]=j;ps[j*3]+=x;ps[j*3+1]+=y;ps[j*3+2]+=z;cn[j]++;}
    const J=[],seen=new Set(),q=src.length;for(let i=0;i<m;i+=3){const a=to[I?I.getX(i):i],d=to[I?I.getX(i+1):i+1],e=to[I?I.getX(i+2):i+2];if(a===d||d===e||a===e)continue;const lo=Math.min(a,d,e),hi=Math.max(a,d,e),k=lo+q*(a+d+e-lo-hi+q*hi);if(seen.has(k))continue;seen.add(k);J.push(a,d,e);}
    if(J.length&&J.length<m*.8){g=new THREE.BufferGeometry();for(const[k,A]of Object.entries(ge.attributes)){const s=A.itemSize,d=new Float32Array(q*s);for(let j=0;j<q;j++)for(let r=0;r<s;r++)d[j*s+r]=k==='position'?ps[j*3+r]/cn[j]:A.getComponent(src[j],r);g.setAttribute(k,new THREE.BufferAttribute(d,s));}g.setIndex(J);g.computeBoundingSphere();g.computeBoundingBox();}}
  MINI_LOW.set(ge,g);return g;}
function miniItem(rec){let o;STY.thin=1;try{o=makeItem(rec);}finally{STY.thin=0;}o.traverse(m=>{if(m.isMesh&&m.geometry&&!Array.isArray(m.material))m.geometry=miniLow(m.geometry,/^(bxpal|nx_)/.test(m.material.name));});return o;}
function* miniContent(st,face,cull,out,every=3){if(st.pipV)yield*pipFar(out);/* 13t */const Rf=(st.size||20)/2,keep=o=>{if(!cull||miniFacing(o,face)){out.g.add(o);return true;}return false;};let n=0;
  for(const rec of Object.values(st.walls||{})){keep(makeWall(rec));if(++n%every===0)yield;}
  for(const rec of Object.values(st.floors||{})){keep(makeFloor(rec));if(++n%every===0)yield;}
  /* your rocket is never in a far-off copy: you're in it, and seeing it parked there before you land gives the game away */
  for(const rec of Object.values(st.items||{})){if(!ITEM_BY[rec.type]||rec.away||rec.type==='wreck')continue;
    if(cull&&rec.p&&!rec.lot){const d=new V3(...rec.p);if(d.lengthSq()>0&&d.normalize().dot(face)<MINI_CULL)continue;}   // never made at all
    /* one in a style nobody has made yet: made in pieces first (12w8b2), whoever goes through this a little a frame leaves it alone until the next one */if(out.wait)for(let w=0;w<600&&!styReady(rec,2);w++)yield'sty';
    try{const o=miniItem(rec);if(keep(o)&&o.userData.anim)out.anims.push(o);}catch(e){}n++;yield;}
  if(st.npcs)for(const[id,nn]of Object.entries(st.npcs)){const d=new V3(...nn.p);if(cull&&d.clone().normalize().dot(face)<MINI_CULL)continue;const f=flatNpc(id);f.position.copy(d).multiplyScalar(Rf+.02);const fw=new V3(...nn.f);fw.addScaledVector(d,-fw.dot(d)).normalize();f.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(d,fw),d,fw));out.g.add(f);}}
/* run fn as if the far-off world st were the one you're on (its size, its state, its lots) */
function miniCtx(st,lf,fn){const sv={R,state,cut:cutaway,show:showAll,LFe:[...LF]};try{R=(st.size||20)/2;state=st;cutaway=false;showAll=true;WL.mini=(WL.mini||0)+1;LF.clear();for(const[k,v]of lf)LF.set(k,v);return fn();}
  finally{R=sv.R;state=sv.state;cutaway=sv.cut;showAll=sv.show;WL.mini--;LF.clear();for(const[k,v]of sv.LFe)LF.set(k,v);}}
/* the lots on a far-off copy: their paved tops and stone edges, a few meshes for all of them. Lots with something built on them lie flat, as they
   really do, and the planet's ground is pressed down under them (built: at most the 24 its shader has room for); the others follow the
   planet's curve just above its ground. Without them the pressed-down ground was a hole you could see through from another planet */
function miniLots(st,built){const it=miniLotsJob(st,built,f=>f());for(;;){const r=it.next();if(r.done)return r.value;}}
function* miniLotsJob(st,built,ctx){const th=st.theme||'earth',top=[],side=[],Rm=(st.size||20)/2+.07,R1=Rm-.07;for(const[id,F]of ctx(()=>[...LF])){const s=ctx(()=>slab(F,.015,FSIDE[th]||FSIDE.earth,FOUND[th]||FOUND.earth)),flat=built.has(id);
    s.children.forEach((o,i)=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,q=new THREE.BufferGeometry(),P=g.attributes.position;for(const k of['position','normal','uv'])if(g.attributes[k])q.setAttribute(k,g.attributes[k]);
      if(!flat)for(let j=0;j<P.count;j++){const x=P.getX(j),y=P.getY(j),z=P.getZ(j),r=Math.hypot(x,y,z);if(r<Rm&&(i===0||r>R1-.05))P.setXYZ(j,x*Rm/r,y*Rm/r,z*Rm/r);}
      if(!q.attributes.normal)q.computeVertexNormals();if(!q.attributes.uv)q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.count*2),2));(i===0?top:side).push(q);});yield;}
  const g=new THREE.Group();for(const[L,m]of[[top,FOUND[th]||FOUND.earth],[side,FSIDE[th]||FSIDE.earth]])if(L.length){yield;const G=mergeGeometries(L);if(G)g.add(new THREE.Mesh(G,m));}return g;}
/* the ground and the water of a world's copy, on a ball of shape geo (inside miniCtx or buildMini: LF and R are that world's) */
function miniGround(g,st,Rf,built,geo){
    /* the same ground and water shading as the real planet, with this world's lakes and lots: what you see from afar is what you land on */
    const U2=THREE.UniformsUtils.clone(WU);for(const k in WU){const v=WU[k].value;if(v&&v.isTexture)U2[k].value=v;else if(Array.isArray(v))U2[k].value=v.map(x=>x&&x.clone?x.clone():x);}U2.uShOn={value:0};U2.uLmN={value:0};U2.uShMap={value:null};U2.uDry={value:st.sparta?1:0};U2.uMine={value:st.mine?1:0};U2.uSeaL={value:new Float32Array(4)};U2.uCau={value:[SEA.tex]};if(st.mine)mineUpload(st,U2,Rf);else{U2.uHN.value=0;U2.uTN.value=0;}atlUpload(st,U2,false);pathMini(st,U2);if(st.bolV)bolUpload(U2,false);if(st.magV)magUpload(U2,false);if(st.mecV)mecUpload(U2,false);if(st.inkV)inkUpload(U2,false);U2.uCof={value:st.bolV?1:0};
    const realU=planetMat.uniforms,fsE=[...fillShapes];fillShapes.clear();planetMat.uniforms=U2;LOT_PICK=[...built].map(id=>LF.get(id));try{uploadWater();uploadLots();}finally{LOT_PICK=null;planetMat.uniforms=realU;for(const[k,v]of fsE)fillShapes.set(k,v);}
    U2.uEarth.value=(st.theme||'earth')==='cyber'?0:1;U2.uNoir.value=st.theme==='noir'?1:0;U2.uDesert.value=st.theme==='desert'?1:0;const pm=(st.bolV?bolGround():st.magV?magGround():st.mecV?mecGround():st.inkV?inkGround():planetMat).clone();pm.uniforms=U2;const wm=waterMat.clone();wm.uniforms=U2;/* it does count in its picture's alpha: Atlantis' sea was cut off at the edge of the land under it */wm.blendSrcAlpha=THREE.OneFactor;wm.blendDstAlpha=THREE.OneMinusSrcAlphaFactor;
    g.add(new THREE.Mesh(geo,pm));const wmesh=new THREE.Mesh(geo,wm);wmesh.scale.setScalar(1-.35/Rf);wmesh.renderOrder=1;g.add(wmesh);g.userData.U=U2;}
/* lazy: only the ground now, what stands on it later, a few things a frame (orbTick) */
/* the shape of the land of the worlds that have their own (their Upload would work it out all at once), about 4 ms at a time */
function* miniField(st){const L=st.mine||st.bolV||st.magV||st.mecV||st.inkV||st.water&&st.water.sea?[()=>mineN3Job()]:[];if(st.water&&st.water.sea)L.push(()=>atlField(96).fill());if(st.bolV)L.push(()=>bolField(112).fill());if(st.magV)L.push(()=>magField(112).fill());if(st.mecV)L.push(()=>mecField(112).fill(),()=>mecIdx().fill());if(st.inkV)L.push(function*(){yield*inkLotsJob();inkLampIndex();yield*inkField(112).fill();yield*inkField2(112).fill();});
  if(st.mine){if(!st.mine.st)Object.defineProperty(st.mine,'st',{value:st,enumerable:false,configurable:true});L.push(()=>mineFill(mineField(st,80)));}
  let t=performance.now();for(const f of L)for(const _ of f())if(performance.now()-t>4){yield;t=performance.now();}}
/* a step at a time (buildMiniJob, for a sky made while you stand there), or all at once */
function buildMini(...a){const it=buildMiniJob(...a);for(;;){const r=it.next();if(r.done)return r.value;}}
function* buildMiniJob(st,cull=true,face=MINI_UP,lazy=false){const g=new THREE.Group(),Rf=(st.size||20)/2,anims=[],out={g:new THREE.Group(),anims};let lf=[],built;
  const as=fn=>miniCtx(st,lf,fn),part=(n,fn)=>{try{const o=as(fn);if(o)g.add(o);}catch(e){console.warn(n,e);}};
  as(()=>{for(const[id,rec]of Object.entries(st.lots||{}))LF.set(id,prepLot(rec));built=new Set();for(const G of[st.floors,st.walls])for(const r of Object.values(G||{}))if(r.lot&&LF.has(r.lot)&&built.size<24)built.add(r.lot);lf=[...LF];});yield;
  yield*miniField(st);as(()=>miniGround(g,st,Rf,built,planetGeo(Rf)));yield;
  g.userData.built=built;if(lf.length&&lazy!=='job')try{g.add(yield*miniLotsJob(st,built,as));}catch(e){console.warn('lots',e);}
  if(st.sky){part('sky',()=>skyGroup(st.sky,Rf,false,true,st.items));yield;}/* the city planet's skyline, plain from afar (all round: it's cheap, and the planet turns) */
  if(st.maze){part('maze walls',()=>mzMini(st,Rf));yield;}   /* the maze's walls, all round */
  if(farOf(st)){part('far',()=>farMini(st));yield;}/* Lumbra's and Bolon's towers and houses (13ok) */
  g.userData.lf=lf;if(lazy)g.userData.lazy=1;else as(()=>{for(const _ of miniContent(st,face,cull,out));});g.add(out.g);g.userData.cont=out.g;g.userData.face=face.clone();
  g.userData.R=Rf;g.userData.anims=anims;g.userData.culled=cull;return g;}
function refreshMini(){for(const _ of refreshMiniJob(false));}
/* the same one world at a time (landing, 13p) */
/* a newer one puts an end to it; MINI_ST = the world whose sky they were made for */var MINI_GAP=0,MINI_JOB=0,MINI_ST=null;
/* copies that were replaced: three.js keeps every shape it has drawn, numbers and all, until it's told to let go. Those that nothing in the world, on the rocket's screen or in the sky uses go (one that comes back is simply sent to the graphics card again) */
var MINI_OLD=[];function copyFree(L){const keep=new Set(),see=o=>{if(o.geometry)keep.add(o.geometry);};for(const s of[scene,HP.sc,GLB.sc,GLB.ls])if(s)s.traverse(see);for(const G of GLB.m.values())G.g.traverse(see);for(const g of L)g.traverse(o=>{if(o.isInstancedMesh)o.dispose();const q=o.geometry;if(q&&!keep.has(q)){keep.add(q);q.dispose();}});}
function* refreshMiniJob(lazy=true){const job=++MINI_JOB;MINI_ST=state;miniWait=1e9;for(const m of minis.values()){scene.remove(m.g);MINI_OLD.push(m.g);if(m.imp){scene.remove(m.imp);m.imp.geometry.dispose();m.imp.material.dispose();}/* its picture is used again: 5 MB each, eleven of them, after every landing */if(m.rt){SNAPOOL.push(m.rt);m.rt=null;}}minis.clear();const cur=here();
  for(const id of['home',...Object.keys(WORLDS)].sort((a,b)=>(b===PREP.id)-(a===PREP.id))/* the one you're about to fly to first */){if(id===cur||(id==='home'&&profile.homeBoom))continue;try{const st=loadWorld(id);if(!st)continue;if(lazy){yield;if(job!==MINI_JOB)return;}const pos=posOf(id),q=orbSpin(id),face=pos.clone().negate().normalize().applyQuaternion(q.clone().invert());
    let g;for(const it=buildMiniJob(st,true,face,lazy);;){const r=it.next();if(r.done){g=r.value;break;}if(lazy){yield;if(job!==MINI_JOB)return;}}g.position.copy(pos);g.quaternion.copy(q);scene.add(g);const m={id,g,st,npc:null,snapT:1e9};
    if(id==='pip'){m.npc=makeNpc();g.add(m.npc.g);}minis.set(id,m);}catch(e){console.warn('mini',id,e);}if(lazy){yield;if(job!==MINI_JOB)return;}}
  try{uploadWater();uploadLots();}catch(e){}if(lazy){yield;if(job!==MINI_JOB)return;}copyFree(MINI_OLD.splice(0));}
/* ---- Pip: walks his rounds on a loop set by the real clock, so the telescope and a visit always agree ---- */
const NPC_PATH=[[-4.4,2.6,'drawing water at the well',5],[-2,3.7,'checking on the wheat',6],[2.6,3.7,'looking over the corn',5],[3.6,2,'warming up by the campfire',8],[5.2,.6,'feeding the chickens',7],[5.4,-2.3,'collecting eggs from the coop',5],
  [2.6,-.3,'',0],[0,-.5,'',0],[0,-3,'pottering about at home',9],[0,-.5,'',0],[-2.5,.8,'',0]];
function npcPose(Rf){const at=(x,z)=>new V3(x,12,z).normalize(),pts=NPC_PATH.map(q=>at(q[0],q[1])),sp=1.1;let total=0;const seg=[];
  for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],L=a.angleTo(b)*Rf;seg.push({a,b,L,w:NPC_PATH[i][3],act:NPC_PATH[i][2]});total+=L/sp+NPC_PATH[i][3];}
  let t=(Date.now()/1000)%total;for(const q of seg){if(t<q.w)return{d:q.a,f:q.b.clone().sub(q.a),act:q.act,moving:false};t-=q.w;const tt=q.L/sp;if(t<tt){const k=t/tt,ax=new V3().crossVectors(q.a,q.b).normalize(),d=q.a.clone().applyAxisAngle(ax,q.a.angleTo(q.b)*k);return{d,f:q.b.clone().sub(q.a),act:'walking about',moving:true};}t-=tt;}
  return{d:pts[0],f:pts[1].clone().sub(pts[0]),act:'',moving:false};}
function makeNpc(){const g=new THREE.Group();let T=null;const C0=TOON.cfg;
  if(TOON.tpl){TOON.cfg={...C0,model:'classic',shirt:'#3f7fd8',shorts:'#2f5a2a',skin:'#c8946a',hair:'#d9822b',eyeSize:.9,pupil:'dot'};try{T=newToon();g.add(T.root);}catch(e){T=null;}TOON.cfg=C0;}
  if(!T){const f=makeFigure();g.add(f);}return{g,T};}
let npcMain=null;
function placeNpc(N,Rf,ground,dt){const P=npcPose(Rf),up=P.d.clone(),fw=P.f.clone();fw.addScaledVector(up,-fw.dot(up)).normalize();if(fw.lengthSq()<1e-6)fw.copy(basisAt(up)[0]);const rt=new V3().crossVectors(up,fw);
  N.g.position.copy(up).multiplyScalar(Rf+ground(P.d));N.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt,up,fw));if(N.T)toonAnim(N.T,dt,{speed:P.moving?.45:0,air:false,vy:0,swim:false,wall:0});return P;}
function npcAt(maxD){if(here()==='noir')return!!flatAt(maxD);if(!npcMain)return false;const h=ray.intersectObject(npcMain.g,true)[0];return!!h&&h.distance<maxD;}
const NPC_LINES=["Hey! You made it! How was the flight?","A roadrunner in the engine… I still can't believe that works.","Help yourself to anything growing, I've got plenty.","I watch your planet through my telescope sometimes. Nice house!","The chickens like you. That's a good sign.","Mind the lake, it's deeper than it looks."];
function npcTalk(){if(here()==='noir')return flatTalk();const P=npcPose(R);toast(`${FRIEND.name}: ${NPC_LINES[(npcTalk.n=(npcTalk.n||0)+1)%NPC_LINES.length]}`+(P.act&&P.act!=='walking about'?` (${FRIEND.name} is ${P.act})`:''),true);busIn('npc',()=>cue('npcSay'));}
/* ---------- Inkwell's people are drawn, not built: flat cut-outs that face you... until they don't ---------- */
const FLAT_TEX={};
function flatTex(id){if(FLAT_TEX[id])return FLAT_TEX[id];const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d');
  const L=(w=9)=>{x.lineWidth=w;x.lineCap=x.lineJoin='round';x.strokeStyle='#0b0b0b';},F=v=>{x.fillStyle=v;},sh=(f,s=true)=>{x.fill();if(s)x.stroke();};
  if(id==='slim'){/* Slim: lanky, trench coat, hat pulled low, cigarette, leaning back on one shoulder with his legs crossed */
    x.save();x.translate(256,980);x.rotate(-.08);x.translate(-256,-980);
    L();F('#1a1a1a');x.beginPath();x.ellipse(205,965,58,22,-.1,0,6.3);sh();x.beginPath();x.ellipse(318,972,58,22,.1,0,6.3);sh();
    F('#3a3a3a');x.beginPath();x.moveTo(215,955);x.lineTo(235,700);x.lineTo(275,700);x.lineTo(300,800);x.lineTo(240,955);x.closePath();sh();
    x.beginPath();x.moveTo(300,960);x.lineTo(285,700);x.lineTo(250,700);x.lineTo(320,960);x.closePath();sh();
    F('#d9d4c8');x.beginPath();x.moveTo(175,380);x.quadraticCurveTo(150,560,150,760);x.lineTo(360,760);x.quadraticCurveTo(360,560,335,380);x.quadraticCurveTo(256,350,175,380);sh();
    L(6);x.beginPath();x.moveTo(256,390);x.lineTo(262,760);x.stroke();for(const y of[460,530,600])for(const dx of[-24,34]){F('#0b0b0b');x.beginPath();x.arc(256+dx,y,7,0,6.3);x.fill();}
    L();F('#2a2a2a');x.fillRect(152,560,206,26);x.strokeRect(152,560,206,26);F('#d9d4c8');x.fillRect(240,556,34,34);x.strokeRect(240,556,34,34);
    F('#efebe2');x.beginPath();x.moveTo(175,380);x.lineTo(256,470);x.lineTo(215,370);x.closePath();sh();x.beginPath();x.moveTo(335,380);x.lineTo(256,470);x.lineTo(297,370);x.closePath();sh();
    F('#d9d4c8');x.beginPath();x.moveTo(178,400);x.quadraticCurveTo(140,500,170,610);x.lineTo(200,600);x.quadraticCurveTo(190,500,210,420);sh();x.beginPath();x.moveTo(332,400);x.quadraticCurveTo(372,500,342,610);x.lineTo(312,600);x.quadraticCurveTo(322,500,302,420);sh();
    F('#efebe2');x.beginPath();x.ellipse(256,265,98,105,0,0,6.3);sh();F('#e2ddd2');x.beginPath();x.ellipse(256,340,40,24,0,0,6.3);sh(false);
    F('#fff');for(const ex of[218,292]){x.beginPath();x.ellipse(ex,262,28,36,0,0,6.3);sh();}F('#0b0b0b');for(const ex of[224,298]){x.beginPath();x.ellipse(ex,272,12,20,0,0,6.3);x.fill();}
    L(10);for(const ex of[218,292]){x.beginPath();x.moveTo(ex-30,236);x.quadraticCurveTo(ex,226,ex+30,240);x.stroke();}
    L(7);x.beginPath();x.moveTo(236,330);x.quadraticCurveTo(262,342,292,326);x.stroke();
    F('#f6f3ea');L(5);x.save();x.translate(292,330);x.rotate(-.25);x.fillRect(0,-7,70,14);x.strokeRect(0,-7,70,14);F('#555');x.fillRect(58,-7,12,14);x.restore();
    F('#1f1f1f');L();x.beginPath();x.ellipse(256,186,150,30,-.04,0,6.3);sh();x.beginPath();x.moveTo(170,182);x.quadraticCurveTo(170,80,256,70);x.quadraticCurveTo(342,80,342,182);x.closePath();sh();
    F('#efebe2');x.fillRect(172,150,170,26);L(6);x.strokeRect(172,150,170,26);L(8);x.beginPath();x.moveTo(230,82);x.quadraticCurveTo(256,110,282,82);x.stroke();x.restore();}
  else{/* the newsboy: flat cap, waistcoat, short trousers, holding up the paper */
    L();F('#1a1a1a');x.beginPath();x.ellipse(220,975,46,20,0,0,6.3);sh();x.beginPath();x.ellipse(300,975,46,20,0,0,6.3);sh();
    F('#efebe2');x.fillRect(214,760,28,200);x.strokeRect(214,760,28,200);x.fillRect(278,760,28,200);x.strokeRect(278,760,28,200);
    F('#4a4a4a');x.beginPath();x.moveTo(196,640);x.lineTo(324,640);x.lineTo(320,790);x.lineTo(200,790);x.closePath();sh();
    F('#e8e3d8');x.beginPath();x.moveTo(190,470);x.lineTo(330,470);x.lineTo(326,650);x.lineTo(194,650);x.closePath();sh();F('#2b2b2b');x.beginPath();x.moveTo(210,480);x.lineTo(256,600);x.lineTo(310,480);x.lineTo(316,650);x.lineTo(204,650);x.closePath();sh();
    F('#efebe2');x.save();x.translate(330,450);x.rotate(.12);x.fillRect(-10,-150,160,200);L(6);x.strokeRect(-10,-150,160,200);x.font='bold 34px Georgia,serif';F('#0b0b0b');x.textAlign='center';x.fillText('EXTRA!',70,-105);
    L(3);for(let k=0;k<7;k++){x.beginPath();x.moveTo(5,-80+k*18);x.lineTo(135,-80+k*18);x.stroke();}x.restore();
    F('#efebe2');L();x.beginPath();x.ellipse(256,370,84,92,0,0,6.3);sh();F('#fff');for(const ex of[224,288]){x.beginPath();x.ellipse(ex,368,22,30,0,0,6.3);sh();}F('#0b0b0b');for(const ex of[228,292]){x.beginPath();x.ellipse(ex,374,10,16,0,0,6.3);x.fill();}
    L(7);x.beginPath();x.arc(256,412,26,.2,2.9);x.stroke();F('#2a2a2a');L();x.beginPath();x.moveTo(170,330);x.quadraticCurveTo(180,250,256,248);x.quadraticCurveTo(330,250,350,320);x.quadraticCurveTo(380,330,372,342);x.lineTo(176,340);x.closePath();sh();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return FLAT_TEX[id]=t;}
function flatNpc(id){const g=new THREE.Group(),h=id==='slim'?2.05:1.5,w=h/2,pl=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:flatTex(id),alphaTest:.5,side:THREE.DoubleSide}));
  pl.position.y=h/2;const turn=new THREE.Group();turn.add(pl);/* seen edge-on he's a single ink line */bx(turn,.02,h*.96,.025,NK,0,h*.49,-.004);g.add(turn);g.userData={turn,id,h};return g;}
/* Inkwell, while you're there: Slim greets you, talks, then turns side-on. Until then he'd like you to stay close */
const SLIM_TALK=["Well, well. Another one drops outta the sky. Name's Slim.","Welcome to Inkwell, pal. Folks here don't do colour. Never have, never will.","Everything here's ink and paper: the bricks, the floors, the furniture. Take a good look around, you might get ideas for home.","One more thing, before you go wandering..."];
const SLIM_AFTER="What? Never seen a guy from the side before?";
const NEWSIE=["Extra! Extra! Visitor lands in the lake!","Paper, mister? It's all black and white, same as everything.","Slim? He's alright. Bit thin, if you ask me."];
let flats=null,dlg=null;
function noirEnter(){flats={};for(const[id,n]of Object.entries(state.npcs||{})){const g=flatNpc(id),d=new V3(...n.p);g.userData.d=d;g.userData.f=new V3(...n.f);scene.add(g);flats[id]=g;}
  if(!profile.noirIntro)setTimeout(()=>{if(here()==='noir'&&flats?.slim)bubble('slim','Psst. Over here, pal. By the wall.');},2500);}
function noirLeave(){if(flats)for(const g of Object.values(flats))scene.remove(g);flats=null;closeDlg();}
function bubble(id,text){const g=flats?.[id];if(!g)return;toast(`${id==='slim'?'Slim':'Newsboy'}: ${text}`,true);}
function noirStep(dt){if(!flats)return;const me=fp?fp.p.clone().multiplyScalar(R+fp.y):camera.position.clone();
  for(const g of Object.values(flats)){const d=g.userData.d,up=d,base=d.clone().multiplyScalar(R+groundH(d));g.position.copy(base);
    /* faces you (a cut-out never shows its edge) until Slim has done his turn; after that they just stand there, flat */
    let fw=g.userData.f.clone();if(!profile.noirIntro||g.userData.id==='newsie'&&!profile.noirIntro){const to=me.clone().sub(base);to.addScaledVector(up,-to.dot(up));if(to.lengthSq()>1e-4)fw=to.normalize();g.userData.f.copy(fw);}
    fw.addScaledVector(up,-fw.dot(up)).normalize();g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(up,fw),up,fw));
    const T_=g.userData.turn;if(g.userData.spin!=null){g.userData.spin=Math.min(1,g.userData.spin+dt*1.6);const k=g.userData.spin,ov=k<.7?k/.7*1.18:1.18-(k-.7)/.3*.18;T_.rotation.y=ov*Math.PI/2*(1+.06*Math.sin(k*30)*(1-k));}
    else if(profile.noirIntro&&g.userData.id==='slim')T_.rotation.y=Math.PI/2;
    if(g.userData.id==='slim'){g.userData.sm=(g.userData.sm||0)+dt;if(g.userData.sm>.5){g.userData.sm=0;smokePuff(g);}}}
  stepSmoke(dt);
  if(!profile.noirIntro&&fp&&flats.slim&&!dlg){const s=flats.slim.position,dd=fp.p.angleTo(flats.slim.userData.d)*R,far=state.inkV?45:16;/* the big town: you land further off */
    if(dd>far){const ax=new V3().crossVectors(fp.p,flats.slim.userData.d).normalize();fp.p.applyAxisAngle(ax,(dd-far)/R).normalize();if(!noirStep.t||Date.now()-noirStep.t>4000){noirStep.t=Date.now();bubble('slim','Hey! Over here first, pal.');}}}}
const smoke=[];const SMOKE_M=new THREE.MeshBasicMaterial({color:0xf4f1ea,transparent:true,opacity:.8,depthWrite:false});
function smokePuff(g){const T_=g.userData.turn,h=g.userData.h,p=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),SMOKE_M.clone());const loc=new V3((340-256)/512*h/2*1.0,(1024-330)/1024*h,0.02);
  p.position.copy(T_.localToWorld(loc));p.userData={up:g.userData.d.clone(),t:0};scene.add(p);smoke.push(p);}
function stepSmoke(dt){for(let i=smoke.length-1;i>=0;i--){const p=smoke[i];p.userData.t+=dt;p.position.addScaledVector(p.userData.up,dt*.35);p.scale.setScalar(1+p.userData.t*2.2);p.material.opacity=Math.max(0,.75-p.userData.t*.3);if(p.userData.t>2.5){scene.remove(p);smoke.splice(i,1);}}}
function flatAt(maxD){if(!flats)return null;for(const[id,g]of Object.entries(flats)){const h=ray.intersectObject(g,true)[0];if(h&&h.distance<maxD)return id;}
  if(fp)for(const[id,g]of Object.entries(flats)){if(fp.p.angleTo(g.userData.d)*R<1.8)return id;}return null;}
function flatTalk(){const id=dlg?dlg.id:flatAt(5);if(!id)return;if(dlg)return advanceDlg();
  if(id==='slim'){if(profile.noirIntro)return openDlg('slim','Slim',[SLIM_AFTER.replace('What? ',''),"Go on, have a look around. Nobody's stopping you."]);openDlg('slim','Slim',SLIM_TALK,true);}
  else openDlg('newsie','Newsboy',[NEWSIE[(flatTalk.n=(flatTalk.n||0)+1)%NEWSIE.length]]);}
function openDlg(id,name,lines,intro){dlg={id,name,lines,i:0,intro};$('dlg').hidden=false;showDlg();cue('dlgOpen');}
/* dialogue types itself out letter by letter, with a soft blip for every couple of letters (a different pitch per speaker)
   and little pauses after punctuation. Clicking or E while it's typing shows the whole line at once */
const TW={timer:0,el:null,full:'',i:0,done:null,pitch:440};
function typeLine(el,txt,done,pitch){twStop();TW.el=el;TW.full=[...String(txt)];TW.i=0;TW.done=done||null;TW.pitch=pitch||440;el.textContent='';twTick();}
function twTick(){const T=TW;if(!T.el)return;if(T.i>=T.full.length){T.timer=0;const d=T.done;T.done=null;if(d)d();return;}
  const ch=T.full[T.i++];T.el.textContent+=ch;
  if(/[^\s]/.test(ch)&&T.i%2===1)cue('dlgKey',{rate:T.pitch/440});
  const wait=/[.!?…]/.test(ch)?260:/[,;:]/.test(ch)?140:/\s/.test(ch)?28:34;T.timer=setTimeout(twTick,wait);}
function twBusy(){return!!TW.timer;}
function twFinish(){if(!TW.timer)return;clearTimeout(TW.timer);TW.timer=0;if(TW.el)TW.el.textContent=TW.full.join('');const d=TW.done;TW.done=null;if(d)d();}
function twStop(){if(TW.timer)clearTimeout(TW.timer);TW.timer=0;TW.done=null;}
const DLG_PITCH={slim:300,newsie:620,pip:560,You:420};
function showDlg(){$('dlgName').textContent=dlg.name;typeLine($('dlgText'),dlg.lines[dlg.i],null,DLG_PITCH[dlg.id]||480);$('dlgHint').innerHTML=`<kbd class="rc" aria-label="Right click"></kbd> ${dlg.i<dlg.lines.length-1||dlg.intro?'Next':'Close'}`;}
function advanceDlg(){if(!dlg||dlg.spun&&dlg.intro/* he's still turning: a click now lost the whole welcome */)return;if(twBusy()){twFinish();return;}dlg.i++;if(dlg.i<dlg.lines.length){showDlg();cue('dlgNext');return;}
  if(dlg.intro&&dlg.id==='slim'&&!dlg.spun){/* the reveal: a quick quarter turn with a paper "fwip", and he's a line */dlg.spun=1;const g=flats.slim;g.userData.spin=0;$('dlg').hidden=true;
    cue('slimTurn');
    setTimeout(()=>{profile.noirIntro=1;saveProfile();if(!dlg)return;dlg.lines=[SLIM_AFTER];dlg.i=0;dlg.intro=false;$('dlg').hidden=false;showDlg();},1100);return;}
  closeDlg();if(profile.noirIntro&&!advanceDlg.free){advanceDlg.free=1;toast('Inkwell is yours to explore',true);}}
function closeDlg(){twStop();dlg=null;const el=$('dlg');if(el)el.hidden=true;}
/* friends' planets seen in the sky only catch up every 2 minutes; through the telescope they're live.
   The planets in the sky are a flat snapshot (one draw call each), retaken every 2 minutes. The real copy is only in the scene
   while you look through the telescope or fly, so the hundreds of objects on it cost nothing the rest of the time. */
/* each world's snapshot is retaken every MINI_EVERY seconds (their own timers, so not all at once) */
var MINI_EVERY=45,miniWait=1e9,miniWasReal=false;const IMP_RES=512;
function friendStep(dt){const t=clock.elapsedTime;const real=!!(scope&&!scope.near)||!!flight;if(miniWasReal&&!real)for(const m of minis.values())m.snapT=1e9;miniWasReal=real;
  const T=orbNow(),busy=landingNow();/* pictures a few frames apart */let shot=MINI_GAP>0;if(shot)MINI_GAP--;if(real){if(SNAP){SNAP.return();SNAP=null;}}else if(SNAP){shot=true;let d=true;try{d=SNAP.next().done;}catch(e){console.warn('sky picture',e);}if(d){SNAP=null;MINI_GAP=2;}}if(!busy)orbTick();orbLinesTick();
  for(const m of minis.values()){if(flyCopy(m,t))continue;/* in flight they hold still (13pa) */const g=m.g,U2=g.userData.U;/* where it is on its orbit, how it's turned on its axis */g.position.copy(posOf(m.id));g.quaternion.copy(orbSpin(m.id,T));if(m.imp)impPose(m);
    m.snapT=(m.snapT??1e9)+dt;/* one picture a frame at most, and only when all of it is on the graphics card (miniReady, 13pa) */const tick=real||m.snapT>=MINI_EVERY&&!busy&&!shot&&miniReady(m),mdt=real?dt:Math.min(m.snapT,5);if(tick&&!real)m.snapT=Math.random()*3;
    if(real){if(g.parent!==scene)scene.add(g);if(m.imp)m.imp.visible=false;}
    else{if(m.imp)m.imp.visible=true;if(!tick){if(g.parent===scene)scene.remove(g);continue;}shot=true;}
    if(!tick&&real)continue;
    if(U2){U2.uTime.value=WU.uTime.value;g.updateMatrixWorld(true);U2.uLight.value.copy(sunBall.position).sub(g.position).applyQuaternion(g.quaternion.clone().invert()).normalize();}
    for(const o of g.userData.anims)o.userData.anim(t);if(m.npc)placeNpc(m.npc,g.userData.R,()=>.02,mdt);
    if(!real){SNAP=snapJob(m);scene.remove(g);}}
  if(here()==='pip'){if(!npcMain){npcMain=makeNpc();scene.add(npcMain.g);}placeNpc(npcMain,R,d=>groundH(d),dt);}else if(npcMain){scene.remove(npcMain.g);npcMain=null;}
  if(here()==='noir'){if(!flats)noirEnter();noirStep(dt);}else if(flats)noirLeave();
  if(scope&&(frame.sc=(frame.sc||0)+dt)>.5){frame.sc=0;scopeCaption();}}
/* the picture of a far-off world for your sky. Hundreds of things stand on some, too many to draw in one frame: a job, SNAP_N pieces a frame, drawn into a picture of its own (SNAPRT, twice
   as fine as it's shown, its mipmaps smooth it) that only takes the old one's place once it's done. Only that world and the lights are gone through, not the one you're on. snapMini: all at once */
var SNAPOOL=[]/* pictures of the last copies, free to be drawn on */,SNAP=null,SNAPRT=null,SNAP_N=260;const snapCount=o=>{const U=o.userData;if(U.snN==null){let n=0;o.traverse(q=>{if(q.isMesh||q.isSprite||q.isLine||q.isPoints)n++;});U.snN=n;}return U.snN;};
function snapMini(m){for(const _ of snapJob(m,1e9));}
function*snapJob(m,N=SNAP_N){const g=m.g,U=g.userData,cont=U.cont;g.removeFromParent();g.updateMatrixWorld(true);
  if(!m.layered){g.traverse(x=>x.layers.enable(SCOPE_L));m.layered=1;}
  /* frame the planet itself plus what stands on it (the planet mesh's own bounds are far too loose: its shader places the ground) */
  if(!m.sph){let far=0;for(const o of g.children)far=Math.max(far,o.position.length());m.sph={center:new V3(),radius:Math.max(U.R+(m.st&&m.st.sky?62:m.st&&m.st.mine?23:farTop(m.st)),far)+4.5};/* the city planet's towers stand up to ~60 m */}
  const rb=m.sph.radius,c=g.position.clone().add(m.sph.center),dir=g.position.clone().negate().normalize();
  const oc=new THREE.OrthographicCamera(-rb,rb,rb,-rb,.1,rb*8);oc.position.copy(c).addScaledVector(dir,rb*3);
  {const u=orbUp();oc.up.copy(Math.abs(dir.dot(u))>.97?orbUp2():u);}oc.lookAt(c);oc.layers.set(SCOPE_L);oc.updateMatrixWorld();
  /* mipmaps: shown smaller than the snapshot, it was sampled without them and sparkled */
  if(!SNAPRT)SNAPRT=SNAPOOL.pop()||null;if(!SNAPRT){SNAPRT=new THREE.WebGLRenderTarget(IMP_RES*2,IMP_RES*2,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});SNAPRT.texture.anisotropy=renderer.capabilities.getMaxAnisotropy();}
  const rt=SNAPRT;SNAPRT=null;const wm=g.children[1],P=g.children.filter(o=>o!==cont&&o!==wm);if(cont)P.push(...cont.children);P.push(wm);/* its water last: you see what's in it through it */
  let first=true,late=0;try{for(let i=0;i<P.length;){if(!first||late){yield;if(U.cont!==cont||m.g!==g||minis.get(m.id)!==m){m.snapT=1e9;return;}}const L=[];for(let n=0;i<P.length&&(!L.length||n<N);i++){L.push(P[i]);n+=snapCount(P[i]);}if(N<1e8&&late<90){if(!smoTry(()=>snapDraw(rt,oc,L,c,first))){/* one of its shaders isn't finished: nobody waits, the picture begins again in the next frame (13pc) */late++;i=0;first=true;continue;}}else snapDraw(rt,oc,L,c,first);first=false;}
    const old=m.rt;m.rt=rt;SNAPRT=old||null;
    if(!m.imp){m.imp=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:rt.texture,transparent:true,premultipliedAlpha:true,depthWrite:false,fog:false}));scene.add(m.imp);}
    m.imp.material.map=rt.texture;m.imp.scale.setScalar(rb);impPose(m);}finally{if(m.rt!==rt&&!SNAPRT)SNAPRT=rt;else if(m.rt!==rt)rt.dispose();}}
/* some pieces of it: with nothing else in the scene but the lights */
function snapDraw(rt,oc,L,c,first){const li=[];scene.traverseVisible(o=>{if(o.isLight){o.layers.enable(SCOPE_L);li.push(o);}});
  const bg=scene.background,cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha(),prev=renderer.getRenderTarget(),ac=renderer.autoClear,ch=scene.children,au=scene.matrixWorldAutoUpdate;
  scene.background=null;renderer.setClearColor(0x000000,0);renderer.setRenderTarget(rt);if(first)renderer.clear();renderer.autoClear=false;
  /* lit from where the sun is for it, not for you */const sp=sun.position.clone(),st=sun.target.position.clone();sun.target.position.copy(c);sun.position.copy(sunBall.position).sub(c).setLength(60).add(c);sun.target.updateMatrixWorld();sun.updateMatrixWorld();
  scene.children=li.concat(L);scene.matrixWorldAutoUpdate=false;
  try{renderer.render(scene,oc);}finally{scene.children=ch;scene.matrixWorldAutoUpdate=au;renderer.autoClear=ac;sun.position.copy(sp);sun.target.position.copy(st);sun.target.updateMatrixWorld();sun.updateMatrixWorld();renderer.setRenderTarget(prev);renderer.setClearColor(cc,ca);scene.background=bg;}}
/* flying there can bring you round to the far side, so the destination gets its whole surface for the trip */
function miniWhole(m){if(!m.g.userData.culled)return;const old=m.g,g=buildMini(m.st,false);g.position.copy(old.position);g.quaternion.copy(old.quaternion);
  if(m.npc){old.remove(m.npc.g);g.add(m.npc.g);}scene.remove(old);scene.add(g);m.g=g;m.sph=null;m.layered=0;}
/* ---- friend list ---- */
function toggleFriends(){const el=$('friends');if(!el.hidden){el.hidden=true;canvas.focus();return;}renderFriends();el.hidden=false;if(fp)try{document.exitPointerLock();}catch(e){}}
function renderFriends(){const P=npcPose(12),lv=profile.level,cur=here();
  $('frBody').innerHTML=`<div class="fr"><div class="av">${FRIEND.emoji}</div><div><b>${FRIEND.name}</b> · ${FRIEND.planet}<div class="on">● online · ${P.act||'out and about'}</div>
   <p>${cur==='pip'?`You're on ${FRIEND.name}'s planet. Haul your rocket ashore with a rope, then climb in to fly on.`:`${FRIEND.name}'s planet hangs in your sky. Place a 🔭 Telescope (Home tab) and click it to watch it live.`}</p>
   ${cur==='pip'?'':`<p>🚀 To visit: rocket level 1 (${lv>=1?'✓':'not yet'}). Climb into your rocket, choose ${FRIEND.planet} and sit down in the pilot\'s chair.</p>`}</div></div>
   <p style="margin-top:12px">Further out there's a black-and-white world called Inkwell (unlock it on the rocket screen). More friends will appear here once multiplayer arrives.</p>`;}
$('frX').onclick=()=>{$('friends').hidden=true;canvas.focus();};$('bFriends').onclick=toggleFriends;
/* ---- the telescope ---- */
let scope=null;
/* the pocket telescope (T, any time you're walking; it takes no inventory space) or a placed one (click it).
   Through the lens only the far planet, the stars and the light are drawn, so nothing in between can block the view */
const SCOPE_L=5;
function enterScope(o){if(!miniAim())return toast('Nothing to look at right now');let eye;
  if(o){o.updateMatrixWorld(true);eye=o.localToWorld(new V3(0,1.25,0));}else{if(!fp||fp.inRocket||fp.dive||fp.hs||flight||dlg)return;eye=fp.p.clone().multiplyScalar(R+(fp.y||0)+1.6);}
  scope={o,fov:9,yaw:0,pitch:0,eye};for(const m of minis.values()){if(m.g.parent!==scene)scene.add(m.g);if(m.imp)m.imp.visible=false;}for(const m of minis.values())m.g.traverse(x=>x.layers.enable(SCOPE_L));scene.traverse(x=>{if(x.isLight)x.layers.enable(SCOPE_L);});camera.layers.set(SCOPE_L);
  document.body.classList.add('scoping');$('scopeV').hidden=false;scopeCaption();cue('scope');
  toast('Wheel to zoom · move the mouse to look around · T, right click or Esc to stop',true);}
function exitScope(){scope=null;camera.layers.set(0);clouds.visible=(state.theme||'earth')!=='cyber';document.body.classList.remove('scoping');$('scopeV').hidden=true;camera.fov=fpFovNow();camera.updateProjectionMatrix();}
function scopeLook(dx,dy){if(!scope)return;const k=.0006*scope.fov/9;scope.yaw=Math.max(-.09,Math.min(.09,scope.yaw-dx*k));scope.pitch=Math.max(-.09,Math.min(.09,scope.pitch-dy*k));}
function scopeCam(){clouds.visible=false;const tgt=miniAim(),e=scope.eye,dir=tgt.clone().sub(e).normalize(),up0=e.clone().normalize(),rt=new V3().crossVectors(dir,up0).normalize(),up=new V3().crossVectors(rt,dir);
  dir.applyAxisAngle(up,scope.yaw).applyAxisAngle(rt,scope.pitch);camera.position.copy(e);camera.up.copy(up);camera.lookAt(e.clone().add(dir));camera.fov=scope.fov;camera.updateProjectionMatrix();}
function scopeCaption(){if(!scope)return;const id=minis.has('pip')?'pip':'home',P=npcPose(12);$('scopeCap').textContent=`${id==='home'?CREATIVE?'Creative Planet':'Provisional Home':FRIEND.planet} · live`+(id==='pip'?` · ${FRIEND.name} is ${P.act||'out and about'}`:'');}
/* ---- the rocket on the water: haul it ashore with a rope ---- */
function towRocket(k){const rec=state.items[k];if(!rec)return;if(!profile.towRope&&!(profile.res.rope>0))return toast('Your rocket is bobbing in the water · craft a rope (3 leaves) to haul it ashore');
  /* the first rope you haul it in with stays in your pocket for good (not in the bag): every later haul uses it */
  let first=false;if(!profile.towRope){profile.res.rope--;profile.towRope=1;first=true;saveProfile();renderInv();hotSig='';renderHot();}
  const p=new V3(...rec.p),sh=nearestShore(p,1.6);if(!sh)return toast('No dry land close enough to haul it to');rec.p=sh.toArray();const f=p.clone().sub(sh);f.addScaledVector(sh,-f.dot(sh));if(f.lengthSq()>1e-8)rec.f=f.normalize().toArray();
  delete rec.float;rec.land=1;removeObj('items',k);addObj('items',k,rec);save();sfx('built');toast(first?'You tie a rope on and haul the rocket ashore. You keep that rope in your pocket for next time':'You haul the rocket ashore with your pocket rope · climb in when you are ready',true);}
/* a spot on the water near a place: where a rocket comes down */
function waterSpot(st,near){const W=st.water;let best=null,bd=1e9;for(const L of W.lakes||[]){const c=new V3(L[0],L[1],L[2]),dd=near?c.angleTo(near):0;if(dd<bd){bd=dd;best=L;}}
  if(!best)return near||new V3(0,1,0);const c=new V3(best[0],best[1],best[2]);if(!near)return c;const keep=R;R=(st.size||20)/2;
  try{const ax=new V3().crossVectors(c,near).normalize();if(ax.lengthSq()<1e-6)return c;let d=c.clone();for(let a=0;a<c.angleTo(near);a+=.01){const q=c.clone().applyAxisAngle(ax,a);if(waterDist(q,W)<-1.2)d=q;else break;}return d;}finally{R=keep;}}
/* open, dry ground near a spot: away from water, lots and things standing there (only the very first landing ends in a lake) */
function drySpot(st,near){const keep=R;R=(st.size||20)/2;try{const W=st.water||{lakes:[],rivers:[]},c0=(near||new V3(0,1,0)).clone().normalize(),[e1,e2]=basisAt(c0);
    const lots=Object.values(st.lots||{}).map(l=>({c:new V3(...l.c).normalize(),r:(Math.max(l.w,l.h)*T/2+2.2)/R})),its=Object.values(st.items||{}).filter(x=>x.p&&!x.lot&&x.type!=='wreck').map(x=>new V3(...x.p).normalize());
    const pls=PLINE.stands(st);/* power lines */
    const ok=q=>waterDist(q,W)>1.4&&lots.every(L=>L.c.angleTo(q)>L.r)&&its.every(p=>p.angleTo(q)*R>1.6)&&pls.every(p=>p.angleTo(q)*R>2.6);
    for(let r=0;r<=R*2.6;r+=.8)for(let k=0;k<(r?Math.ceil(r*2.5):1);k++){const a=k/Math.max(1,Math.ceil(r*2.5))*Math.PI*2,q=c0.clone().addScaledVector(e1,Math.cos(a)*r/R).addScaledVector(e2,Math.sin(a)*r/R).normalize();if(ok(q))return q;}
    return c0;}finally{R=keep;}}
/* ---- flying: first person from the rocket, this world shrinking behind, the next one growing ahead ---- */
let flight=null;
/* every flight takes this long, however far the world is (the user's rule) */
var FLIGHT_SEC=15;
/* the sky stands still while you fly: worlds on their orbits, sun and moon */
function flightHold(on){ORB.hold=on?orbNow():0;}
function landNear(id,dst){if(id==='home'){const w=Object.values(dst.items).find(x=>x.type==='wreck');return w?new V3(...w.p):null;}return dst.landing?new V3(...dst.landing):null;}
function startFlight(dest){if(dest==='home'&&profile.homeBoom)return startDebrisFlight();let m=minis.get(dest);if(!m&&rkInside){refreshMini();m=minis.get(dest);}if(!m||!rkInside)return toast('Could not find the way');if(PREP.id!==dest)miniWhole(m);/* else it's whole already, or nearly (13pa) */const eye=camera.position.clone(),up0=eye.clone().normalize(),dst=m.st;
  const bay=dest==='sparta'||dest==='maze'||dest==='atlantis'?null:rkparkBay(dst),landD=bay?bay.d:drySpot(dst,landNear(dest,dst)||waterSpot(dst,null));   /* a rocket parking lot there: the first free bay */
  const win=domeFrom();exitRocketQuiet();{const w=Object.entries(state.items).find(([,x])=>x.type==='wreck');if(w){removeObj('items',w[0]);}}flightHold(true);flight={t:0,dur:FLIGHT_SEC,dest,from:here(),mini:m.g,eye,up0,landD,landF:bay?bay.f:dst.landF?new V3(...dst.landF):null,bay,dst,boomWanted:boomWanted(dest),win};flightRocket(flight);flyBegin();document.body.classList.add('flying');$('flyV').hidden=false;
  $('flyCap').textContent=dest==='home'?'Heading back to Provisional Home…':`Flying to ${worldName(dest)}…`;try{rengIgnite();rengSet(1,1.2);}catch(e){}}
function exitRocketQuiet(){if(!rkInside)return;fp.tpAfter=rkInside.tp0;unmountScreen();unmountEngine();unmountCabin();$('rhint').hidden=true;RI.hint='';camera.near=.1;camera.fov=50;camera.updateProjectionMatrix();rkInside.o.traverse(m=>{if(m.userData.hidIn!=null){m.visible=m.userData.hidIn;delete m.userData.hidIn;}});rkInside=null;fp.inRocket=0;document.body.classList.remove('inrocket');$('rcock').hidden=true;}
/* and never under the land of the two worlds you fly between: hills and islands stand higher than the bare balls camOutside (12l) knows */
const _foV=new V3();
function flightOver(F,p){const M=F.mini;if(!M)return p;const a=_foV.copy(p),L=a.length();if(L<R+40&&L>1e-3){const h=R+landY(a,state)+1.2;if(L<h)p.setLength(h);}
  const Rf=M.userData.R,q=M.worldToLocal(_foV.copy(p)),l=q.length();if(l<Rf+40&&l>1e-3){const h=Rf+landY(q,F.dst)+1.2;if(l<h)p.copy(M.localToWorld(q.setLength(h)));}return p;}
function flightCam(dt){const F=flight,M=F.mini;if(F.debris){debrisCam(F,dt);return;}
  /* first trip to your new home: stop shortly after take-off and watch Provisional Home go (12h) */
  if(F.boomWanted&&!F.boom&&F.t>=.1){F.boom={t:0,p0:camera.position.clone(),up:camera.up.clone()};}
  if(F.boom&&!F.boom.go){boomStep(F,dt);return;}if(F.boom){boomBits(dt,R);if(!FLY.on)flyBegin();}
  if(M.matrixWorldAutoUpdate)M.updateMatrixWorld(true);const Rf=M.userData.R,landW=M.localToWorld(F.landD.clone().multiplyScalar(Rf+landY(F.landD,F.dst)+.8));
  /* the route: straight up off this planet, round it if the other one is behind it, then straight down onto the landing spot (12l) */
  if(!F.path){const o0=keepOut(new V3(),R),o1=keepOut(M.position,Rf),sky=skyBalls(F.from,F.dest);F.path=safePath(F.eye,landW,[o0,o1,...sky],o0,o1);F.plan=[[new V3(),R+1.5],[M.position.clone(),Rf+1.5],...sky.map(o=>[o.c,o.R0*1.02+1.5])];
    F.L=F.path.getLength();F.dur=FLIGHT_SEC;/* Warp cruise (12zs) */if(skillHas('e4'))F.dur/=SKX.warp;}
  F.t=Math.min(1,F.t+dt/F.dur);/* the engine: full power lifting off, eased back cruising, a landing burn coming in */try{rengSet(F.t<.15?1:F.t<.25?1-(F.t-.15)*3.5:F.t<.78?.65:F.t<.86?.65+(F.t-.78)*3.5:.93,.4);}catch(e){}const k=flightK(F.t,F.L);
  const p=F.path.getPointAt(k);
  domeCam(F,dt,p,k);if(FLY.on)flyHere();
  if(F.boomEnd&&F.boomEnd.t<1.6){F.boomEnd.t+=dt;const k=Math.min(1,F.boomEnd.t/1.6),e=k*k*(3-2*k);camera.position.lerpVectors(F.boomEnd.from,camera.position,e);}
  if(F.t>.93&&!F.fade){F.fade=1;$('fade').style.opacity=1;}if(F.t>=1)arrive();}
function arrive(){const F=flight;domeEnd(F);flight=null;flightHold(false);tripAdd(F.dest);try{rengStop(.9);}catch(e){}if(F.rk)scene.remove(F.rk);if(F.boom)boomCleanup();document.body.classList.remove('flying');$('flyV').hidden=true;closeDlg();
  /* leave where we were */
  if(F.from==='home'){const w=Object.entries(state.items).find(([,x])=>x.type==='wreck');if(w){w[1].away=1;}homeSlot=active;flush();}
  else{const st=state,key=WORLDS[F.from].key;for(const[k,x]of Object.entries(st.items))if(x.type==='wreck')delete st.items[k];delete st.visit;if(F.from==='nhome'){st.savedAt=Date.now();pushNewHome(st);}try{STORE.set(key,st);}catch(e){}}
  /* and come down on dry ground at the destination */
  const d=F.landD.clone().normalize();
  /* the parking lot as it is now, whatever the far copy you flew to showed */if(F.dest!=='sparta'&&F.dest!=='maze')try{const st=F.dest==='home'?slotState(homeSlot)||F.dst:WORLDS[F.dest].load(),b=rkparkBay(st);if(b){F.bay=b;F.landF=b.f;d.copy(b.d);}}catch(e){}
  if(F.dest==='home'){const home=slotState(homeSlot)||F.dst,w=Object.entries(home.items).find(([,x])=>x.type==='wreck');
    if(w){Object.assign(w[1],{p:d.toArray(),land:1});if(F.landF)w[1].f=F.landF.toArray();delete w[1].float;delete w[1].away;}else home.items.wreck={type:'wreck',p:d.toArray(),f:(F.landF||basisAt(d)[0]).toArray(),land:1};landWorld(home,homeSlot);save();}
  else{const st=F.dest==='sparta'?spartaNew():WORLDS[F.dest].load();if(st.maze)st.used=1;   /* War Zone is Sparta; The Maze is the one you saw in the sky, and the next trip gets a new one */if(st.sparta||st.maze){d.copy(new V3(...st.landing)).normalize();}   /* these are made anew on arrival: land on the new one's landing spot */st.visit=F.dest;for(const[k,x]of Object.entries(st.items))if(x.type==='wreck')delete st.items[k];st.items.myrocket={type:'wreck',p:d.toArray(),f:(F.landF||basisAt(d)[0]).toArray(),land:1};landWorld(st,active);
    if(F.dest==='store'&&!F.bay&&st.bays&&!profile.parkSeen){profile.parkSeen=1;saveProfile();setTimeout(()=>toast('Your rocket is parked in bay P1 of the Rocket Car Park'),1500);}}
  if(F.dest==='sparta'&&state.sparta)setTimeout(()=>toast('📡 The distress call came from Sparta · soldiers everywhere, a champion on the far side. The plaza you landed on is safe',true),1600);
  if(F.bay)setTimeout(()=>toast(`🅿️ Landed in bay P${F.bay.i+1} of the rocket parking lot`),1500);
  const[e1]=basisAt(d),sp=d.clone().applyAxisAngle(e1,1.6/R).normalize();
  if(fp){fp.p.copy(sp);fp.up=sp.clone();/* upright here from the first moment (it still had the last world's up) */fp.y=null;fp.vy=0;fp.lp=null;fp.f.copy(d.clone().sub(sp)).addScaledVector(sp,-d.clone().sub(sp).dot(sp)).normalize();}else enterFP(sp,d);
  landInside();
  setTimeout(()=>{$('fade').style.opacity=0;},60);
  if(F.rescued)setTimeout(()=>toast('🎉 You brought the alien home! He\'s moved in on New Home, ready to help you build again',true),900);
  profile.loc=F.dest==='home'?null:F.dest;saveProfile();try{achVisit(F.dest);}catch(e){}
  let msg=F.dest==='store'?(storeMine()?'Back at the Intergalactic Corner Store · press B to work on your store':'Welcome to the Intergalactic Corner Store! Empty lots are for sale · walk up to a FOR SALE sign and right click'):F.dest==='nhome'?`Welcome to ${worldName('nhome')} · your new home!`:F.dest==='home'?'Back on Provisional Home':F.dest==='pip'?`Touchdown on ${FRIEND.planet}! Press F to see what ${FRIEND.name} is up to`:F.dest==='noir'?'Touchdown in Inkwell.':`Touchdown · ${worldName(F.dest)}`;
  if(F.dest==='noir'&&!profile.noir){profile.noir=1;saveProfile();renderTray();}
  toast(msg,true);}
/* ---------- the rocket screen brought up big: worlds to fly to, and (while you have no home of your own) the planet scanner.
   "Filtering planets" really makes one: the water share and size you pick, then the normal launch flies you there. ---------- */
$('bigCust')&&($('bigCust').onclick=()=>rkcOpen());
function openBigScreen(){try{document.exitPointerLock();}catch(e){}$('bigScr').hidden=false;bigFriends=false;$('friendsSec').hidden=true;$('worldsSec').hidden=false;$('bigFr').textContent='👥 Friends';renderBigScreen();}
/* ---- the globe on your planet's card: a full little copy of the world (like the ones in the sky, but whole), turning slowly.
   Its own small renderer; built when the screen opens, and stopped while the screen is closed ---- */
const HP={r:null,cv:null,sc:null,cam:null,piv:null,g:null,id:null,stale:true,raf:0,last:0,sun:new V3(.55,.5,.67).normalize()};
function homeStateFor(id){if(id==='nhome')return state.visit==='nhome'?state:(WORLDS.nhome?WORLDS.nhome.load():null);return!state.visit?state:slotState(homeSlot);}
function hpSetup(){if(!HP.cv){HP.cv=document.createElement('canvas');HP.cv.className='hpcv';
    try{HP.r=new THREE.WebGLRenderer({canvas:HP.cv,antialias:true,alpha:true});HP.r.setPixelRatio(Math.min(devicePixelRatio,1.5));HP.r.setClearColor(0,0);HP.r.toneMapping=renderer.toneMapping;HP.r.toneMappingExposure=renderer.toneMappingExposure;HP.r.debug.checkShaderErrors=false;}catch(e){HP.r=null;}
    HP.sc=new THREE.Scene();HP.sc.add(new THREE.HemisphereLight(0xeaf2ff,0x3a3020,1.25));const dl=new THREE.DirectionalLight(0xfff2dc,2.6);dl.position.copy(HP.sun).multiplyScalar(10);HP.sc.add(dl);
    HP.cam=new THREE.PerspectiveCamera(28,1,.1,8000);HP.piv=new THREE.Group();HP.piv.rotation.x=.38;HP.sc.add(HP.piv);}}
function homePreview(id){const host=$('homePrev');if(!host)return;
  hpSetup();
  if(!HP.r){host.innerHTML='<i style="'+dotCSS(...WORLD_DOT[id])+';width:120px;height:120px"></i>';return;}
  host.appendChild(HP.cv);
  const w=Math.max(80,host.clientWidth),h=Math.max(80,host.clientHeight);if(HP.wh!==w+'x'+h||HP.cv.width!==Math.floor(w*HP.r.getPixelRatio())){HP.wh=w+'x'+h;HP.r.setSize(w,h,false);}HP.cam.aspect=w/h;HP.cam.updateProjectionMatrix();
  hpFit();if(!HP.raf){HP.last=performance.now();HP.raf=requestAnimationFrame(homeSpin);}}
/* how far off the camera is for the whole of it to fit */
function hpFit(){  if(HP.g&&HP.g.userData.br==null){let br=HP.g.userData.R;HP.g.traverse(o=>{if(o.isMesh&&o.geometry){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();o.updateWorldMatrix(true,false);const c=o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);br=Math.max(br,c.length()+o.geometry.boundingSphere.radius*o.getWorldScale(new V3()).x*.6);}});HP.g.userData.br=Math.min(br,HP.g.userData.R*1.8);}
  const Rf=HP.g?HP.g.userData.br:10,fit=Rf*1.12/Math.tan(HP.cam.fov*Math.PI/360)/Math.min(1,HP.cam.aspect);HP.cam.position.set(0,0,fit);HP.cam.lookAt(0,0,0);}
/* the globe of your planet in small steps (scrWork, 13z), the one before it stays until this one is ready. On a big planet the wild plants, sticks and
   small stones are a few pixels at most: they're left out, or simple shapes all in one mesh */
function* hpJob(id){const sig=glbSig(id),st=homeStateFor(id);HP.id=id;HP.sig=sig;if(!st){HP.g=HP.g||new THREE.Group();HP.g.userData.R=HP.g.userData.R||10;return;}yield;const Rf=(st.size||20)/2,small=Rf>=30,items={},wee=[];
  for(const[k,r]of Object.entries(st.items||{})){if(small&&!r.lot&&r.p&&(r.type==='wplant'||r.type==='pebble'||r.type==='stick'))wee.push(r);else items[k]=r;}
  const s2={...st,items},g=yield* buildMiniJob(s2,false,MINI_UP,'job'),lf=g.userData.lf,ctx=f=>miniCtx(s2,lf,f);delete g.userData.lazy;yield;if(lf.length)try{g.add(yield* miniLotsJob(st,g.userData.built,ctx));}catch(e){console.warn('lots',e);}
  const out={g:g.userData.cont,anims:[]},it=miniContent(s2,MINI_UP,false,out,2);while(!ctx(()=>it.next()).done)yield;g.userData.anims=out.anims;
  if(wee.length&&Rf<=60){const pos=[],col=[],ds=new THREE.Object3D(),v=new V3();let n=0;for(const r of wee){const L=yield* glbLiteJob(r,6,ctx);freeFrame(ds,new V3(...r.p),new V3(...r.f),r.y||0);ds.position.setLength(Rf+(r.y||0));ds.updateMatrix();for(let i=0;i<L.pos.length;i+=3){v.set(L.pos[i],L.pos[i+1],L.pos[i+2]).applyMatrix4(ds.matrix);pos.push(v.x,v.y,v.z);col.push(L.col[i],L.col[i+1],L.col[i+2]);}if(++n%20===0)yield;}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('color',new THREE.Float32BufferAttribute(col,3));G.computeVertexNormals();g.add(new THREE.Mesh(G,GLB.mat||(GLB.mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}))));yield;}
  /* how much room it takes */let br=Rf,n=0;const L=[];g.traverse(o=>{if(o.isMesh&&o.geometry)L.push(o);});for(const o of L){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();o.updateWorldMatrix(true,false);const c=o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);br=Math.max(br,c.length()+o.geometry.boundingSphere.radius*o.getWorldScale(new V3()).x*.6);if(++n%60===0)yield;}g.userData.br=Math.min(br,Rf*1.8);
  yield* scrReady(g,HP.cam,HP.sc);
  /* onto the graphics card a bit at a time */const T=new THREE.Group(),keep=[...HP.piv.children],C=out.g.children.slice(),put=()=>{const f=HP.g;HP.g=g;hpFit();HP.g=f;for(const o of keep)o.visible=false;g.visible=true;glbTiny(HP.sc,HP.cam);for(const o of keep)o.visible=true;g.visible=false;hpFit();};
  g.rotation.y=HP.g?HP.g.rotation.y:0;HP.piv.add(g);for(const o of C)o.visible=false;put();yield;for(let i=0;i<C.length;i+=24){for(let k=0;k<C.length;k++)C[k].visible=k>=i&&k<i+24;put();yield;}for(const o of C)o.visible=true;g.visible=true;
  const old=HP.g!==g&&HP.g;if(old)HP.piv.remove(old);HP.g=g;hpFit();if(old){yield;copyFree([old]);}}

const _hq=new THREE.Quaternion();
function homeSpin(now){if($('bigScr').hidden||!HP.cv||!HP.cv.isConnected){HP.raf=0;return;}const dt=Math.min(.05,(now-HP.last)/1000);HP.last=now;
  try{scrWork(4);glbFrame(now/1000,dt);}catch(e){if(!GLB.err){GLB.err=1;console.warn('globes',e);}}
  if(HP.g){HP.g.rotation.y+=dt*.32;const U=HP.g.userData.U;if(U){HP.g.updateMatrixWorld(true);HP.g.getWorldQuaternion(_hq).invert();U.uLight.value.copy(HP.sun).applyQuaternion(_hq);U.uTime.value=now/1000;}
    for(const o of HP.g.userData.anims||[])try{o.userData.anim(dt);}catch(e){}}
  HP.r.render(HP.sc,HP.cam);HP.raf=requestAnimationFrame(homeSpin);}
function closeBigScreen(){$('bigScr').hidden=true;try{lockPointer();}catch(e){}}
function scanMin(){const H=slotState(homeSlot);return Math.round((H&&H.size)||(state.visit?20:state.size)||20);}
/* ---- story worlds: one unlock per rocket level, chosen on the rocket screen. Inkwell (already built) is one of the choices;
   one without `live` isn't built yet and shows as arriving in a future update ---- */
const STORY_WORLDS=[
  {id:'noir',name:'Inkwell',c:['#f2f2f2','#222222'],blurb:'A world drawn in black ink on white paper. Visiting it unlocks the Ink & Paper building style.',live:true},
  {id:'atlantis',name:'Atlantis',c:['#5ff0d6','#145a78'],blurb:'One small island, and under the waves around it a whole drowned city. Big things swim there.',live:true},
  {id:'bolon',name:'Bolon',c:['#f0b04a','#7a3a12'],blurb:'A bolón mixto the size of a planet, with cheese and chicharrón. Five managers run a restaurant, a hotel, a store, a zoo and a theme park there, and teach you the trade.',live:true},
  {id:'magic',name:'Lumbra',c:['#8a6bff','#1a0f3a'],blurb:'A world where night never ends. Its four towers have gone dark, and the candle people who live there have been waiting a hundred years for a lamplighter.',live:true},
  {id:'mecharis',name:'Mecharis',c:['#c8d0d8','#3a4450'],blurb:'A planet of machines: gears, pipes and robots that never stop working.',live:true},
  {id:'mining',name:'Mining facilities',c:['#ff8a3c','#3a2a1e'],blurb:'A rocky world of hills, with caves running underneath them and crystals glowing in the dark.',live:true},
  {id:'sparta',name:'War Zone',c:['#9aa0b0','#2a2433'],blurb:'Distress call detected',live:true},
  {id:'maze',name:'The Maze',c:['#7d8a72','#3a1f4a'],blurb:'A whole planet of stone corridors. Purple things crawl along the walls, and something huge is asleep in the tallest hall.',live:true}];
/* unlocks made under the old placeholder names carry over to the new worlds */
{const OLD={cinderpeak:'mining',saltwind:'sparta',coralune:'atlantis',gearwood:'mecharis'};
  /* two planets that were planned and never built: an unlock used on one is free again */const GONE=['forest','trading','mosslight','frostbell'];
  if(Array.isArray(profile.story)&&profile.story.some(id=>OLD[id]||GONE.includes(id))){profile.story=profile.story.filter(id=>!GONE.includes(id)).map(id=>OLD[id]||id);try{saveProfile();}catch(e){}}}
let renaming=false;
/* an Inkwell you had already been to before it became a choice stays open, without using an unlock */
/* The Maze used to be half of War Zone (a coin flip on landing): whoever had War Zone open before the split keeps both */
function mazeSplit(){if(profile.mazeSplit)return;profile.mazeSplit=1;if(Array.isArray(profile.story)&&profile.story.includes('sparta'))profile.mazeFree=1;}
const storyFree=()=>{mazeSplit();return[...(profile.noir?['noir']:[]),...(profile.mazeFree?['maze']:[])];};
const storyPicked=()=>Array.isArray(profile.story)?profile.story:[];
const storyGot=()=>[...new Set([...storyPicked(),...storyFree()])];
/* one per rocket level, and one from World scout (12zs) */
const storyLeft=()=>Math.max(0,(profile.level||0)+(skillHas('e5')?1:0)-storyPicked().filter(id=>STORY_WORLDS.find(w=>w.id===id)?.live).length);
const storyOpen=id=>storyGot().includes(id)||crFree()&&!!STORY_WORLDS.find(w=>w.id===id)?.live;
const dotCSS=(c1,c2)=>`background:radial-gradient(circle at 35% 30%,${c1},${c2})`;
/* what a card says about its world: the user writes these later (id: text); the Diary keeps its own (STORY_WORLDS blurb) */
const WORLD_DESC={};
/* every world as a card, two to a row: your homes, your friend's planet, then the story worlds (unlocked or not) */
function worldCard(id,{name,c,blurb,status,cls='',extra='',pre=''}){return`<div class="sw ${cls}" data-w="${id}">${skillBadge(id)}${SPZ.icon(id,name)&&(!STORY_WORLDS.some(w=>w.id===id)||storyOpen(id))?SPZ.icon(id,name):''}${worldHave(id)?`<button class="pinW${pinWorlds().includes(id)?' on':''}" data-pinw="${id}" aria-pressed="${pinWorlds().includes(id)}" aria-label="Pin ${esc(name)} to the rocket's screen" title="${pinWorlds().includes(id)?'Unpin':'Pin to the rocket’s screen'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h8v7l3 4H5l3-4z"/><path d="M12 14v7"/></svg></button>`:''}${pre||glbHTML(id,c)}<div class="t"><b>${esc(name)}</b>${blurb?`<p>${esc(blurb)}</p>`:''}${id!=='nhome'&&ORB_R[id]?`<p>${ORB_R[id]*2} m</p>`:''}${status}${extra}</div></div>`;}
function flyStatus(id){const r=worldRow(id);return{ok:r.ok,html:`<div class="st${r.ok?' fly':''}">${esc(r.note)}</div>`};}
function renderWorldCards(){const left=storyLeft(),cards=[];
  $('storyLeft').textContent=!homeLeft()?'':left?`${left} unlock${left>1?'s':''} available`:(profile.level||0)<1?'repair the rocket first':'';
  /* your planet comes first, twice the size, with a little turning globe of it (buildings and all) */
  const mine=WORLDS.nhome&&profile.newHome?'nhome':'home',globe='<div id="homePrev" class="hprev" aria-label="Your planet, turning"></div>';
  if(mine==='nhome'){const f=flyStatus('nhome'),H=profile.newHome;
    const ren=renaming?`<div class="ren"><input id="renIn" maxlength="24" value="${esc(H.name)}" aria-label="New name"><button data-rensave="1">Save</button><button class="no" data-rencancel="1">Cancel</button></div>`:`<button class="pen" data-ren="1" title="Rename your planet">Rename</button>`;
    cards.push(worldCard('nhome',{name:H.name,c:WORLD_DOT.nhome,blurb:'',status:f.html+SPZ.card(),cls:'home big '+(f.ok&&!renaming?'ok':''),extra:ren,pre:globe}));}
  {const f=flyStatus('home'),big=mine==='home';cards.push(worldCard('home',{name:(profile.homeBoom?'Remains of ':'')+worldName('home'),c:profile.homeBoom?['#6b5a4a','#2a1e16']:WORLD_DOT.home,blurb:WORLD_DESC.home,status:f.html,cls:(big?'home big ':'')+(f.ok?'ok':''),pre:big?globe:''}));}
  {const f=flyStatus('store'),mine=storeLotOwned();cards.push(worldCard('store',{name:WORLDS.store.name,c:WORLD_DOT.store,blurb:WORLD_DESC.store,status:f.html,cls:f.ok?'ok':''}));}
  for(const W of STORY_WORLDS){const on=storyOpen(W.id),dt=W=>`<div><button data-info="${W.id}">Details</button></div>`;let st,cls;
    if(on&&W.live){const f=flyStatus(W.id);st=f.html;cls='on '+(f.ok?'ok':'');}
    /* not built yet: it can't be picked, so no unlock is wasted on it (ones picked before that are given back: storyLeft) */
    else if(W.live&&!homeLeft()){st='<div class="st">🔒 Find your new home first</div>'+dt(W);cls='lock';}
    else if(!W.live){st='<div class="st">🚧 Coming in a later update</div>';cls='lock';}
    else if(left){st=dt(W);cls='';}
    else{st=`<div class="st">🔒 ${(profile.level||0)<1?'Repair the rocket to unlock a world':'Upgrade your rocket to unlock another world'}</div>`+dt(W);cls='lock';}
    cards.push(worldCard(W.id,{name:W.name,c:W.c,blurb:WORLD_DESC[W.id],status:st,cls}));}
  $('bigWorlds').innerHTML=cards.join('');glbKeep($('bigWorlds'));homePreview(mine);
  if(renaming){const inp=$('renIn');if(inp){inp.focus();inp.select();inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')renameHome(inp.value);if(e.key==='Escape'){renaming=false;renderWorldCards();}};}}}
/* rename your planet, any time after you found it */
function renameHome(v){const n=String(v||'').trim().slice(0,24);renaming=false;if(!n||!profile.newHome){renderWorldCards();return;}
  profile.newHome.name=n;if(WORLDS.nhome)WORLDS.nhome.name=n;saveProfile();
  if(state.visit==='nhome'){state.name=n;save();}else{try{const st=STORE.get(HKEY);if(st){st.name=n;st.savedAt=Date.now();STORE.set(HKEY,st);pushNewHome(st);}}catch(e){}}
  toast(`Your planet is now called ${n}`,true);renderBigScreen();try{renderCock();}catch(e){}}
/* the Friends button swaps the worlds for your friends' planets */
let bigFriends=false;
function renderFriendCards(){$('bigFriends').innerHTML=['pip'].map(id=>{const f=flyStatus(id);return worldCard(id,{name:worldName(id),c:WORLD_DOT[id],blurb:WORLD_DESC[id],status:f.html,cls:f.ok?'ok':''});}).join('');glbKeep($('bigFriends'));}
function setBigView(fr){bigFriends=fr;$('friendsSec').hidden=!fr;$('worldsSec').hidden=fr;const b=$('bigFr');b.textContent=fr?'🌍 Worlds':'👥 Friends';b.setAttribute('aria-pressed',fr);if(fr)renderFriendCards();else renderBigScreen();}
$('bigFr').onclick=()=>setBigView(!bigFriends);
$('bigFriends').addEventListener('click',e=>{const b=e.target.closest('[data-pinw]');if(b){pinWorld(b.dataset.pinw);return;}const q=e.target.closest('[data-info]');if(q){SPZ.info(q.dataset.info);return;}const w=e.target.closest('.sw.ok');if(!w)return;$('bigScr').hidden=true;try{lockPointer();}catch(err){}launchTo(w.dataset.w);});
function renderBigScreen(){if(bigFriends){renderFriendCards();return;}renderWorldCards();
  const b=$('leaveB'),L=leaveState();b.hidden=homeLeft();b.disabled=!L.ok;b.innerHTML=`<span>${esc(L.t[0]+L.t.slice(1).toLowerCase().replace(profile.newHome?profile.newHome.name.toLowerCase():'\0',profile.newHome?profile.newHome.name:''))}<small>${L.s}</small></span>`;}
$('leaveB').onclick=leaveGo;
$('bigX').onclick=closeBigScreen;
$('bigWorlds').addEventListener('click',e=>{const b=e.target.closest('button');
  if(b){if(b.dataset.pinw){pinWorld(b.dataset.pinw);return;}if(b.dataset.info){SPZ.info(b.dataset.info);return;}if(b.dataset.spec){SPZ.open();return;}
    if(b.dataset.ren){renaming=true;renderWorldCards();return;}
    if(b.dataset.rencancel){renaming=false;renderWorldCards();return;}
    if(b.dataset.rensave){renameHome($('renIn')?.value);return;}
    return;}
  if(e.target.closest('input'))return;
  const w=e.target.closest('.sw.ok');if(!w)return;$('bigScr').hidden=true;try{lockPointer();}catch(err){}launchTo(w.dataset.w);});
/* from the planet's page (13zz99) */
function storyUnlock(id){const W=STORY_WORLDS.find(w=>w.id===id);profile.story=[...storyPicked(),W.id];saveProfile();GLB.open[W.id]=performance.now()/1000;
      cue('worldOpen');
      toast(W.live?`${W.name} unlocked · fly there from the rocket screen`:`${W.name} unlocked · you'll be able to fly there in a future update`,true);renderBigScreen();try{renderCock();}catch(err){}}
addEventListener('keydown',e=>{if(e.code==='Escape'&&!$('bigScr').hidden){e.stopPropagation();closeBigScreen();}},true);
/* living on your new home: start there, not on Provisional Home */
/* players who found their new home before the explosion existed: Provisional Home is gone for them too (no cinematic),
   and if they were standing on it, they wake up on the new home, rocket parked on dry land */
if(profile.newHome&&!profile.homeBoom){profile.homeBoom=1;if(profile.loc!=='nhome')profile.loc='nhome';saveProfile();}
/* and again whenever the profile changes under us (a copy from your Claude account arriving later, an old save): once you've
   been to your new home, Provisional Home is gone, cutscene or not. Not while you're standing on it */
function homeBoomCheck(){try{if(profile.homeBoom||flight||!(profile.newHome||profile.visited?.nhome||profile.loc==='nhome'||here()==='nhome'))return;if(here()==='home')return;
  profile.homeBoom=1;saveProfile();refreshMini();}catch(e){}}
setInterval(homeBoomCheck,2000);
/* Play always takes you to your own planet: Provisional Home, or your new home once it has blown up (wherever you left the
   rocket, it comes back with you) */
function homeEnter(k){let L=PLD.boot()||(profile.homeBoom&&WORLDS.nhome?'nhome':null);/* or the world he chose on the rocket's screen (13zy-play-lands) */
  let st=null;if(L)try{st=WORLDS[L].load();}catch(e){st=null;}
  if(st){if(!Object.values(st.items||{}).some(x=>x.type==='wreck')){try{const n=landNear(L,st),d=(L==='store'&&n?n:drySpot(st,n||(L==='nhome'?waterSpot(st,null):null))).normalize();
        st.items.myrocket={type:'wreck',p:d.toArray(),f:basisAt(d)[0].toArray(),land:1};}catch(e){}}
    st.visit=L;homeSlot=k;enterWorld(st,k);if(profile.loc!==L){profile.loc=L;saveProfile();}}
  else if(profile.loc&&profile.loc!=='home'){profile.loc=null;saveProfile();}}
/* what stands on it waits in TRD.q and is set out behind the title, a few things a frame (titleJob, 13pa) */LND.defer=true;
homeEnter(active);
/* a rocket that was left "away" (page closed mid-visit) comes home on its own */
rocketBack(state);
/* the other worlds in the sky are made behind the title, a bit at a time (titleJob, 13pa) */
LND.q=[];rebuild();LND.defer=false;TRD.q=LND.q;TRD.qs=state;LND.q=[];   /* only now does everything have its shape (13zx) */
setTool('pick');$('boot').remove();frame();
}
