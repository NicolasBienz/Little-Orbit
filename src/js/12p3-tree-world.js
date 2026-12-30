/* ---------- the cartoon trees on a world ----------
   A tree (item 'pine') standing on the world you're on is an empty group with two unseen meshes for aiming at (Trunk, Leaves); what you see is drawn in batches: one instanced draw
   per tree model (5), detail (near, middle, far) and part (CTW.B), and simpler ones on layer 2 that only cast shadows (CTW.S). ctSort picks each tree's detail by distance and leaves
   out what's below the horizon, ctPack fills the batches; a tree that changes detail is in two of them for a third of a second, through a sieve (ctFade), so nothing pops.
   ctMake(rec) anywhere else (an icon, the one in your hand, a blueprint) gives a whole tree of its own (ctLone). Far copies of a world get their own batches (ctFar).
   Which tree grows where comes from the spot (ctSpec), or for a planted one from rec.tv, chosen while it was still in your hand.
   ctWhen(world) = the climate there {ph, wind, snow}: the planet's season on your own planets (13e3), always the same elsewhere (CT_LOOK).
   Axe: ctBite cuts a real notch (a hole in the bark, fresh wood in it), axeFell topples a whole tree of leaves and leaves the stump, out of which the new one grows.
   The tree from before is 'gtree' (Garden tree): from the building menu, everything works on it the same. */
var CTW={L:new Map(),W:new Map()/* trees that are only drawn: 12p5 */,B:[],S:[],C:null,st:null,look:{},px:0,next:null,grow:new Set(),t:9,tg:9,at:new THREE.Vector3(1e9,0,0),wet:1,pk:1,fade:0,job:null,h:new THREE.Group(),num:null,last:new THREE.Vector3(),dir:new THREE.Vector3(),dq:new THREE.Quaternion(),spd:0,bump:null,far:new Map(),fx:null};
/* own: a year of its own, and every tree on its own clock in it (ctSpec: up to a sixth of a season early or late)
   a fixed time of year (0 spring, .25 summer, .5 autumn, .75 winter) and leaf colours for the worlds without seasons */
var CT_LOOK={home:{own:1},nhome:{own:1},pip:{ph:.285},sparta:{ph:.592,dry:1,rows:[2,0,5,6]},mining:{ph:.690,dry:.8,rows:[6,3,4,1]},other:{ph:.33}},CT_CUT=.36,
  CT_D={low:[6,13],medium:[10,21],high:[13,26],ultra:[18,34]};
const ctWid=st=>st&&st.visit?(st.visit===1?'pip':st.visit):'home';
var ctWhen=id=>{const L=CT_LOOK[id]||CT_LOOK.other;return{ph:L.ph??.30,wind:1,snow:0};};
scene.add(CTW.h);CTW.C=ctClim({});
/* ---- the model file: its own shading is kept (loadModel would work it out again, with seams) ---- */
/* the file has no normals (they'd be half of it): worked out here, evened out across the seams of the bark picture, but not over a real edge (the cut of a stump) */
function ctNormals(g){if(g.attributes.normal)return;g.computeVertexNormals();const P=g.attributes.position,N=g.attributes.normal.array,M=new Map(),n=P.count,O=new Float32Array(N);
  for(let i=0;i<n;i++){const k=Math.round(P.getX(i)*2e3)+','+Math.round(P.getY(i)*2e3)+','+Math.round(P.getZ(i)*2e3),L=M.get(k);if(L)L.push(i);else M.set(k,[i]);}
  for(const L of M.values())if(L.length>1)for(const i of L){let x=0,y=0,z=0;for(const j of L)if(O[i*3]*O[j*3]+O[i*3+1]*O[j*3+1]+O[i*3+2]*O[j*3+2]>.35){x+=O[j*3];y+=O[j*3+1];z+=O[j*3+2];}const l=1/(Math.hypot(x,y,z)||1);N[i*3]=x*l;N[i*3+1]=y*l;N[i*3+2]=z*l;}}
{const fb=ASSET.bytes('model/ctree');if(!fb)console.warn('missing model','ctree');else{ASSET.free('model/ctree');window.modelsPending=(window.modelsPending||0)+1;const ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);
  ld.parse(fb,'',gl=>{const sc=gl.scene;sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry=floatGeo(o.geometry.clone());o.geometry.applyMatrix4(o.matrixWorld);}});CT_T=sc.userData.trees;ctInit();
    CTU.onBark=()=>{CTU.nb=(CTU.nb||0)+1;if(CTU.nb===CTN)ctIcon();};for(let v=0;v<CTN;v++)ctBark(v);sc.traverse(o=>{if(o.isMesh)ctNormals(o.geometry);});MODEL.ctree=sc;window.modelsPending--;(modelWait.ctree||[]).splice(0).forEach(f=>f(sc));CTW.wet=1;},e=>console.warn('ctree',e));}}
function ctIcon(){setTimeout(()=>{try{iconFor(ITEM_BY.pine);renderTray();}catch(e){}},0);}
/* ---- which tree is it: model v, leaf colours row, blossom fr (0 none .30 white .55 pink .90 deep pink), ha a number of its own 0..1, off early or late in the year, sc size ---- */
function ctSpec(rec,look){let v,row,b,ha,off=0,sc=1;const T=rec&&rec.tv;
  if(T!=null){v=T%5;row=Math.floor(T/5)%8;b=Math.floor(T/40)%4;ha=(T*.61803)%1;off=(ha-.5)*(look&&look.own?.07:.03);}
  else{const p=rec&&rec.p||[(rec&&rec.i||0)*.37+.11,(rec&&rec.gx||0)*.21+.5,(rec&&rec.j||0)*.73+.23],h=n=>{const x=Math.sin(p[0]*127.1+p[1]*311.7+p[2]*74.7+n*19.19)*43758.5453;return x-Math.floor(x);},a=h(1);
    v=a<.15?0:a<.38?1:a<.58?2:a<.80?3:4;row=Math.floor(h(2)*8);b=[0,0,0,0,1,1,2,2,3][Math.floor(h(3)*9)];ha=h(4);off=(h(5)-.5)*(look&&look.own?.09:.055);sc=(.86+.30*h(6))*(rec&&rec.tl||1/* a giant one, 12p5 */);}
  if(look&&look.rows)row=look.rows[row%look.rows.length];return{v,row,fr:[0,.30,.55,.90][b],ha,off,sc};}
/* how big a tree is by now: a sapling shoots up, then takes its time (ripe for the axe = full size) */
function ctSize(rec){const p=growP(rec,900);if(p>=1)return 1;if(!rec.cut)return Math.max(.28,.12+.88*Math.pow(p,.35));/* cut down: a bare stump for a quarter of a minute, then a sprout */const u=Math.max(0,(p-.017)/.983);return Math.min(1,u*60)*(.10+.90*Math.pow(u,.42));}
function ctNextTree(){return Math.floor(Math.random()*160);}
/* ---- shapes that aren't drawn as they are ---- */
const CT_HID=new THREE.MeshBasicMaterial({visible:false}),CT_CROWN=[];
/* the puffs as plain balls: for aiming at the leaves, blueprints, the red glaze */
function ctCrown(v){if(CT_CROWN[v])return CT_CROWN[v];const L=CT_T[v].clumps.map(c=>new THREE.IcosahedronGeometry(1,1).scale(c[3]*1.10,c[4]*1.10,c[5]*1.10).translate(c[0],c[1],c[2]));return CT_CROWN[v]=mergeGeometries(L);}
function ctMake(rec){const g=new THREE.Group();if(!CTW)return g;const kind=CTW.px?0:rec&&rec.bp?1:2,look=CTW.look,C=kind===2&&!rec?null:CTW.C;
  const s=rec?rec.p||rec.tv!=null||rec.lot?ctSpec(rec,look):ctSpec({tv:CTW.next??(CTW.next=ctNextTree())},look):{v:3,row:0,fr:0,ha:.4,off:0,sc:1};
  g.userData.ct=s;useModel('ctree',()=>{const top=new THREE.Group();g.add(top);top.scale.setScalar(s.sc);
    if(kind===0){const a=new THREE.Mesh(MODEL.ctree.getObjectByName('w'+s.v+'_1').geometry,CT_HID),b=new THREE.Mesh(ctCrown(s.v),CT_HID);a.name='Trunk';b.name='Leaves';top.add(a,b);}
    else if(kind===1)top.add(new THREE.Mesh(MODEL.ctree.getObjectByName('w'+s.v+'_1').geometry,CT_HID),new THREE.Mesh(ctCrown(s.v),CT_HID));
    else{top.add(ctLone(s,{q:rec&&CTG[s.v]&&CTG[s.v][0]?0:1,C:C||(CTW.ico||(CTW.ico=ctClim({ph:.29,wind:0}))),cv:rec?null:0}));const b=new THREE.Mesh(ctCrown(s.v),CT_HID);b.name='Leaves';top.add(b);}});
  return g;}
/* a tree of its own: the same shapes and materials as the batches, for one. o.q detail, o.C climate, o.cut trunk cut off at the stump → group, userData {A,S,N} its numbers */
function ctLone(s,o={}){const g=new THREE.Group(),G=ctG(s.v,o.q||0),C=o.C||CTW.C,n=a=>new THREE.InstancedBufferAttribute(new Float32Array(a),4),A=n([s.off,s.ha,1,s.row+s.fr]),S=n([0,0,0,0]),N=n([0,0,0,o.cut?-CT_CUT:0]),X=ctNums(C.u.uPh.value);
  const put=(q,kind,skip)=>{const h=ctShare(q,{iA:A,iS:S,...(kind==='wood'||kind==='inkw'?{iN:N}:{})}),m=new THREE.InstancedMesh(h,ctMat(kind,C,s.v),1);m.setMatrixAt(0,CT_ID);m.frustumCulled=false;m.raycast=()=>{};if(skip)m.userData.ink=1;m.userData.recvShadow=kind==='wood'||kind==='leaf'?1:0;m.receiveShadow=!!m.userData.recvShadow;
    if(kind==='wood'||kind==='leaf'){m.customDepthMaterial=ctMat(kind==='wood'?'dwood':'dleaf',C);m.castShadow=true;}m.name=kind==='wood'?'Trunk':'Leaves';g.add(m);return m;};
  put(G.wood,'wood');put(G.wood,'inkw',1);if(X.leaf){put(G.leaf,'leaf',1);put(G.ink,'inkl',1);}if(G.bloom&&X.bloom&&s.fr)put(G.bloom,'leaf',1);if(G.heap&&X.heap&&!o.cut)put(G.heap,'leaf',1);g.userData={A,S,N};return g;}
const CT_ID=new THREE.Matrix4();
function ctShare(g,extra){const h=new THREE.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(g.index);for(const k in extra)h.setAttribute(k,extra[k]);h.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,2,0),6);h.boundingBox=new THREE.Box3(new THREE.Vector3(-1.7,0,-1.7),new THREE.Vector3(1.7,4.2,1.7));return h;}
/* what's worth drawing at this time of year, seeing that trees run a little early or late */
function ctNums(ph){const at=(K,f)=>f(...[-.046,-.023,0,.023,.046].map(d=>ctCurve(CT_YEAR[K],ph+d+1))),bloom=at('bloom',Math.max);return{leaf:at('count',Math.max)>.004||bloom>.01,full:at('count',Math.min)>.995&&at('size',Math.min)>.93,bloom:bloom>.01,heap:at('heap',Math.max)>.012||(ph>.06&&ph<.35),fall:Math.max(at('fall',Math.max),at('petal',Math.max))};}
/* ---- the ones standing here ---- */
{const a0=addObj;addObj=function(kind,key,rec){if(kind==='items'&&CTW.st!==state)ctEnter();if(kind!=='items'||!rec||rec.type!=='pine')return a0(kind,key,rec);
  /* a planted tree keeps its looks: the one you had in your hand is the one that stands there now */
  if(rec.placed&&rec.tv==null&&!rec.bp){rec.tv=tool==='item'&&itemType==='pine'&&CTW.next!=null?CTW.next:ctNextTree();CTW.next=null;}
  CTW.px=rec.bp?0:1;try{a0(kind,key,rec);}finally{CTW.px=0;}const o=objs.items.get(key);if(o&&!rec.bp)ctAdd(key,rec,o);};
 const r0=removeObj;removeObj=function(kind,key){if(kind==='items'&&CTW.L.delete(key)){CTW.grow.delete(key);CTW.wet=1;}return r0(kind,key);};}
/* trees planted before there were new ones stay as they were: Garden trees (what grew wild is the new kind). Once per save */
function ctMigrate(st){if(!st||st.ctV||!st.items)return;st.ctV=1;for(const r of Object.values(st.items))if(r.type==='pine'&&r.placed)r.type='gtree';const S=st.storage;if(S&&S.pine){S.gtree=(S.gtree||0)+S.pine;delete S.pine;}}
{const c0=cropSlow;cropSlow=function(o){c0(o);ctMigrate(o);};}
function ctEnter(){CTW.st=state;ctMigrate(state);CTW.look=CT_LOOK[ctWid(state)]||CT_LOOK.other;CTW.wet=1;CTW.fx&&(CTW.fx.set='');}
function ctAdd(key,rec,o){const s=o.userData.ct,e={key,rec,o,s,q:-1,old:-1,k:1,g:ctSize(rec),at:new THREE.Vector3(),up:new THREE.Vector3(),M:new THREE.Matrix4(),A:[s.off,s.ha,1,s.row+s.fr],S:[0,0,-9,0],N:[0,0,0,0],stump:null};
  CTW.L.set(key,e);if(e.g<1)CTW.grow.add(key);CTW.wet=1;useModel('ctree',()=>{if(CTW.L.get(key)===e)ctFit(e);});return e;}
/* its place and size, after anything changed them */
function ctFit(e){const o=e.o,top=o.children[0];if(!top)return;const k=e.sz=e.s.sc*e.g;top.scale.setScalar(k);o.updateWorldMatrix(true,true);e.M.copy(o.matrixWorld).scale(_ctv.set(k,k,k));e.up.set(0,1,0).transformDirection(o.matrixWorld);e.at.setFromMatrixPosition(o.matrixWorld).addScaledVector(e.up,2*k);
  const st=e.rec.cut&&e.g<.94;if(st&&!e.stump){e.stump=ctStump(e.s);o.add(e.stump);}if(e.stump){e.stump.visible=!!st;if(!st){o.remove(e.stump);e.stump=null;}}CTW.pk=1;}
const _ctv=new THREE.Vector3(),_ctw=new THREE.Vector3(),_ctq=new THREE.Quaternion();
function ctStump(s){const g=new THREE.Group(),h=ctShare(MODEL.ctree.getObjectByName('s'+s.v).geometry,{iA:new THREE.InstancedBufferAttribute(new Float32Array([0,s.ha,1,0]),4),iS:new THREE.InstancedBufferAttribute(new Float32Array(4),4),iN:new THREE.InstancedBufferAttribute(new Float32Array(4),4)});
  for(const k of['wood','inkw']){const m=new THREE.InstancedMesh(h,ctMat(k,CTW.C,s.v),1);m.setMatrixAt(0,CT_ID);m.frustumCulled=false;m.raycast=()=>{};if(k==='wood')m.customDepthMaterial=ctMat('dwood',CTW.C);else m.userData.ink=1;g.add(m);}g.scale.setScalar(s.sc);return g;}
/* ---- the batches ---- */
const CT_CAP=1024;
function ctBuf(n){const a=new THREE.InstancedBufferAttribute(new Float32Array(CT_CAP*n),n);a.setUsage(THREE.DynamicDrawUsage);return a;}
function ctInst(g,mat,X,h){const m=new THREE.InstancedMesh(g,mat,1);m.instanceMatrix=X;m.count=0;m.visible=false;m.frustumCulled=false;m.raycast=()=>{};m.userData={noShadow:1,tree:1};if(mat.userData.line){m.onBeforeRender=(r,s,c)=>{if(c===mapCam){m.userData.n=m.count;m.count=0;}};m.onAfterRender=(r,s,c)=>{if(c===mapCam)m.count=m.userData.n;};}h.add(m);return m;}
function ctBatch(v,q){const k=v*3+q;if(CTW.B[k])return CTW.B[k];const G=ctG(v,q),X=ctBuf(16),A=ctBuf(4),S=ctBuf(4),N=ctBuf(4),B={v,q,n:0,X,A,S,N},mk=(g,kind)=>{const w=kind==='wood'||kind==='inkw',m=ctInst(ctShare(g,w?{iA:A,iS:S,iN:N}:{iA:A,iS:S}),ctMat(kind,CTW.C,v),X,CTW.h);m.userData.recvShadow=kind==='wood'||kind==='leaf'?1:0;m.receiveShadow=!!m.userData.recvShadow;m.userData.ink=m.userData.recvShadow?0:1;return m;};
  B.wood=mk(G.wood,'wood');B.leaf=mk(G.leaf,'leaf');if(G.bloom)B.bloom=mk(G.bloom,'leaf');if(G.heap)B.heap=mk(G.heap,'leaf');B.inkw=mk(G.wood,'inkw');B.inkl=mk(G.ink,'inkl');B.trunk=G.wood.userData.trunk;return CTW.B[k]=B;}
/* the shadow casters: only the sun's camera sees them */
const CT_SHM=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
function ctShade(v,q){const k=v*3+q;if(CTW.S[k])return CTW.S[k];const G=ctG(v,q),X=ctBuf(16),A=ctBuf(4),S=ctBuf(4),N=ctBuf(4),B={v,q,n:0,X,A,S,N};for(const[n,g,d]of[['wood',G.wood,'dwood'],['leaf',G.leaf,'dleaf']]){const m=ctInst(ctShare(g,{iA:A,iS:S,iN:N}),CT_SHM,X,CTW.h);m.customDepthMaterial=ctMat(d,CTW.C);m.layers.set(2);sun.shadow.camera.layers.enable(2);Object.defineProperty(m,'castShadow',{get:()=>true,set(){}});B[n]=m;}
  B.trunk=G.wood.userData.trunk;return CTW.S[k]=B;}
/* a tree's detail: by how big it looks. What's behind the planet isn't drawn (the big map wants all of its side) */
/* every tree to draw */
const ctEv=()=>CTW.W.size?[...CTW.L.values(),...CTW.W.values()]:CTW.L.values();
function ctSort(){const cp=camera.position,rc=cp.length(),cu=_ctw.copy(cp).divideScalar(rc||1),D=CT_D[GFX.q]||CT_D.medium,zoom=Math.tan(camera.fov*Math.PI/360)/.62,rg=R-(MW.on||ATL.on?6:.4),hc=rc>rg?Math.acos(rg/rc):.12,all=mapBig||document.body.classList.contains('invopen'),vis=groups.items.visible;CTW.set=[];
  /* woods to the horizon (12p5): what's far off and well outside the picture isn't drawn. Within the round map's reach everything is */const wide=CTW.W.size&&!all,near=Math.max(24,mapCam.right*1.42+1),cd=CTW.dir.set(0,0,-1).transformDirection(camera.matrixWorld),cn=Math.cos(Math.min(3,Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.hypot(1,camera.aspect))+.40));
  const best=v=>{const G=CTG[v];return G&&G[0]?0:G&&G[1]?1:2;};
  for(const e of ctEv()){let q=-1;if(vis&&e.o.visible&&e.o.parent&&e.sz){const a=Math.acos(Math.max(-1,Math.min(1,cu.dot(e.at)/e.at.length()))),d0=e.at.distanceTo(cp),d=d0*zoom,
        off=wide&&d0>near&&(e.at.x-cp.x)*cd.x+(e.at.y-cp.y)*cd.y+(e.at.z-cp.z)*cd.z<cn*d0-4*e.sz;
      if(off);else if(all?a<1.7:a<hc+Math.acos(rg/(R+5.2*e.sz))+2.2/R){q=d<D[0]?0:d<D[1]?1:2;if(e.q>=0&&e.q<q&&d<D[e.q]*1.10)q=e.q;q=Math.max(q,best(e.s.v));}e.d=d;}
    if(q===e.q)continue;if(q<0||e.q<0){e.q=q;e.old=-1;e.k=1;CTW.pk=1;}else if(e.k>=1){e.old=e.q;e.q=q;e.k=0;CTW.fade=1;CTW.pk=1;}}}
function ctPut(B,e,f){const n=B.n;if(n>=CT_CAP)return;B.n++;B.X.array.set(e.M.elements,n*16);const A=B.A.array,i=n*4;A[i]=e.A[0];A[i+1]=e.A[1];A[i+2]=f;A[i+3]=e.A[3];B.S.array.set(e.S,i);B.N.array.set(e.N,i);if(e.s.fr)B.bl=1;}
function ctPack(){for(const B of CTW.B)if(B){B.n=0;B.bl=0;}for(const B of CTW.S)if(B)B.n=0;const sh=renderer.shadowMap.enabled;
  for(const e of ctEv()){if(e.q<0)continue;const k=e.k>=1?1:Math.max(.004,e.k);ctPut(ctBatch(e.s.v,e.q),e,k);if(e.k<1&&e.old>=0)ctPut(ctBatch(e.s.v,e.old),e,-k);if(sh)ctPut(ctShade(e.s.v,e.q===2||!CTG[e.s.v][1]?2:1),e,1);}
  const Y=CTW.num=ctNums(CTW.C.u.uPh.value),up=B=>{for(const[a,w]of[[B.X,16],[B.A,4],[B.S,4],[B.N,4]]){a.clearUpdateRanges();a.addUpdateRange(0,B.n*w);a.needsUpdate=true;}},on=(m,n,y=1)=>{if(m){m.count=n;m.visible=n>0&&!!y;}};
  for(const B of CTW.B)if(B){on(B.wood,B.n);on(B.inkw,B.n);on(B.leaf,B.n,Y.leaf);on(B.inkl,B.n,Y.leaf);on(B.bloom,B.n,Y.bloom&&B.bl);on(B.heap,B.n,Y.heap);if(B.n)up(B);
    /* under a full crown the twigs can't be seen (nor their lines, from near) */const h=Y.full?B.trunk:Infinity;B.inkw.geometry.setDrawRange(0,h);B.wood.geometry.setDrawRange(0,B.q===0?Infinity:h);}
  for(const B of CTW.S)if(B){on(B.wood,B.n);on(B.leaf,B.n,Y.leaf);if(B.n)up(B);B.wood.geometry.setDrawRange(0,Y.full?B.trunk:Infinity);}}
/* the shapes that will be wanted, a few milliseconds a frame: far ones first */
function ctJobTick(ms){if(!CTW.job){const V=new Set();for(const e of ctEv())V.add(e.s.v);if(!V.size)return;let t=null;for(const q of[2,1,0]){for(const v of V)if(!(CTG[v]&&CTG[v][q])){t=[v,q];break;}if(t)break;}if(!t){CTW.done=1;return;}CTW.job=ctGJob(...t);}
  const t0=performance.now();do{if(CTW.job.next().done){CTW.job=null;CTW.wet=1;return;}}while(performance.now()-t0<ms);}
/* every frame, before the world is drawn (from lightTick) */
function ctTick(dt){if(!CT_T||!state)return;CTU.uCT.value+=dt;if(CTW.st!==state)ctEnter();ctClimTick(dt);if(!CTW.L.size&&!CTW.W.size){if(CTW.any){CTW.any=0;ctPack();}ctFxTick(dt);return;}CTW.any=1;
  if(CTW.wet)CTW.done=0;if(!CTW.done)ctJobTick(LND.on?9:4);
  if((CTW.tg+=dt)>.2&&CTW.grow.size){CTW.tg=0;for(const k of CTW.grow){const e=CTW.L.get(k),g=e?ctSize(e.rec):1;if(!e){CTW.grow.delete(k);continue;}if(g!==e.g){e.g=g;ctFit(e);CTW.wet=1;}if(g>=1)CTW.grow.delete(k);}}
  CTW.t+=dt;if(CTW.wet||CTW.W.size&&CTW.dq.angleTo(camera.quaternion)>.2||CTW.t>.5||CTW.t>.08&&camera.position.distanceToSquared(CTW.at)>.2){if(CTW.t>.5||CTW.wet)CTW.pk=1;CTW.t=0;CTW.at.copy(camera.position);CTW.dq.copy(camera.quaternion);CTW.wet=0;ctSort();ctFxSet();}
  if(CTW.fade){CTW.fade=0;CTW.pk=1;for(const e of ctEv())if(e.k<1){e.k=Math.min(1,e.k+dt/.38);if(e.k<1)CTW.fade=1;else e.old=-1;}}
  if(CTW.pk){CTW.pk=0;ctPack();}ctBumpTick(dt);ctFxTick(dt);}
/* the air's numbers for this world and every far copy that has been drawn */
function ctClimTick(){const set=(C,id)=>{const w=ctWhen(id),u=C.u;u.uPh.value=w.ph;u.uWn.value=w.wind;u.uSn.value=w.snow;u.uDr.value=CT_LOOK[id]?.dry||0;};set(CTW.C,ctWid(state));CTW.C.u.uCv.value=1/R;for(const[id,C]of CTW.far)set(C,id);}
{const l0=lightTick;lightTick=function(dt){try{ctTick(dt);}catch(e){if(!window._ctErr){window._ctErr=1;console.error(e);}}return l0(dt);};}
/* ---- touching them ---- */
/* the trunk as it really stands, leaning and bent: metres you're inside it (a body .2 wide) */
{const p0=itemPen;itemPen=function(key,p){const e=CTW.L.get(key);if(!e||!CT_T)return p0(key,p);const q=e.o.worldToLocal(_ctv.copy(p)),A=CT_T[e.s.v].axis,s=e.sz||1;let d=9;for(const h of[.45,.85,1.25,1.6]){const j=Math.min(20,Math.round(h/s*10))*3;d=Math.min(d,Math.hypot(q.x-A[j]*s,q.z-A[j+1]*s)-A[j+2]*s*.94);}
  if(d>=.2)return 0;CTW.bump={e,t:performance.now()};return .205-d;};}
/* k how hard (1 a good knock), w which way (world), else any */
function ctShake(e,k,w){if(!e)return;const d=w?_ctv.copy(w).applyQuaternion(e.o.getWorldQuaternion(_ctq).invert()):_ctv.set(Math.random()-.5,0,Math.random()-.5);const l=Math.hypot(d.x,d.z)||1;e.S=[d.x/l,d.z/l,CTU.uCT.value,k];CTW.pk=1;}
/* walking into one: it shivers, rustles and lets go of a leaf or two (or its snow) */
function ctBumpTick(dt){if(!fp||fp.inRocket||!fp.p){CTW.spd=0;return;}const v=CTW.last.distanceTo(fp.p)*R/Math.max(dt,.004);CTW.last.copy(fp.p);const sp=CTW.spd;CTW.spd+=(Math.min(v,9)-CTW.spd)*Math.min(1,dt*9);
  const b=CTW.bump;if(!b)return;if(performance.now()-b.t>120){CTW.bump=null;return;}const e=b.e;if(e.ts&&CTU.uCT.value-e.ts<1.3||sp<1.4)return;if(e.o.getWorldPosition(_ctw).distanceTo(_ctv.copy(fp.p).multiplyScalar(R+(fp.y||0)))>1.7)return;
  e.ts=CTU.uCT.value;const k=Math.min(1,sp/6);ctShake(e,.35+.65*k,fp.f);ctRustle(e,.5+.5*k);ctShed(e,Math.round(2+7*k));}
/* dry leaves: many little scrapes of paper, thinner in winter */
function ctRustle(e,k){const n=CTW.num,lv=n&&n.leaf?1:.35,g=.30*k*lv;try{for(let i=0;i<4;i++)sample('foley-paper-slide',{g:g*(1-.17*i),rate:1.7+Math.random()*.9,at:i*.075+Math.random()*.03,off:.02+Math.random()*.12,dur:.22});sample('foley-fabric-slide',{g:g*.8,rate:1.35+Math.random()*.3,dur:.35});if(!n||!n.leaf)sample('foley-wood-slide',{g:.10*k,rate:1.5,dur:.2});}catch(err){}}
{const h0=harvest;harvest=function(x){const t=x.rec.type;if(t==='gtree'){/* the garden tree is a tree like any other */x.rec.type='pine';try{return h0(x);}finally{x.rec.type=t;}}
  if(t!=='pine')return h0(x);const l=x.rec.lt,r=h0(x);if(x.rec.lt!==l){const e=CTW.L.get(x.key)||[...CTW.L.values()].find(e=>e.rec===x.rec);if(e){e.ts=CTU.uCT.value;ctShake(e,.45,fp?fp.f:null);ctRustle(e,.7);ctShed(e,5);}}return r;};}
/* aiming at a trunk that leans: from your chest at where it is at that height (as trunkHit, 12c) */
{const h0=trunkHit;trunkHit=function(o){const e=CTW.L.get(o.userData.key);if(!e||e.o!==o||!e.sz)return h0(o);const tb=o.getWorldPosition(new V3()),tu=tb.clone().normalize(),feet=playerFeet(),up=feet.clone().normalize(),eye=camera.getWorldPosition(new V3()),chest=feet.clone().addScaledVector(up,fp.tp?.78:Math.max(.5,Math.min(1.2,eye.clone().sub(feet).dot(up)-.2))),
    y=Math.max(.45,Math.min(1.1,chest.clone().sub(tb).dot(tu))),A=CT_T[e.s.v].axis,j=Math.min(20,Math.round(y/e.sz*10))*3,ax=o.localToWorld(new V3(A[j]*e.sz,y,A[j+1]*e.sz)),dir=ax.clone().sub(chest),flat=dir.clone().addScaledVector(tu,-dir.dot(tu)),bark=[o.children[0].children[0]];let hit=null;
  if(!fp.tp){const h=new THREE.Raycaster(eye,camera.getWorldDirection(new V3()),0,3.2).intersectObjects(bark,false)[0];if(h){const hh=h.point.clone().sub(tb).dot(tu);if(hh>.2&&hh<2.3)hit=h;}}
  if(!hit)hit=new THREE.Raycaster(chest,dir.clone().normalize(),0,dir.length()+.5).intersectObjects(bark,false)[0];
  const n=flat.clone().normalize().negate(),p=hit?hit.point.clone():ax.clone().addScaledVector(n,A[j+2]*e.sz);if(hit&&hit.face){const q=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);q.addScaledVector(tu,-q.dot(tu));if(q.lengthSq()>.04)n.copy(q.normalize());}
  const d=p.clone().sub(feet);d.addScaledVector(up,-d.dot(up));return{p,n,dist:d.length(),tu,tb,flat,chest};};}
/* the axe finds garden trees too */
{const t0=toolTarget;toolTarget=function(kind){if(kind!=='axe')return t0(kind);const L=Object.values(state.items).filter(r=>r.type==='gtree');if(!L.length)return t0(kind);for(const r of L)r.type='pine';try{return t0(kind);}finally{for(const r of L)r.type='gtree';}};}
/* ---- the axe: a real bite out of the trunk ---- */
/* where a line from outside (local, level) first meets the near trunk's bark */
const _ctR=new THREE.Ray(),_ctA=new THREE.Vector3(),_ctB=new THREE.Vector3(),_ctD=new THREE.Vector3(),_ctX3=new THREE.Vector3();
function ctBark3(v,ox,oy,oz,dx,dz){const g=MODEL.ctree.getObjectByName('w'+v+'_0').geometry,P=g.attributes.position.array,X=g.index.array;_ctR.origin.set(ox,oy,oz);_ctR.direction.set(dx,0,dz).normalize();let b=null,bd=9;
  for(let i=0;i<X.length;i+=3){const a=X[i]*3,c=X[i+1]*3,d=X[i+2]*3,y0=P[a+1],y1=P[c+1],y2=P[d+1];if(y0<oy&&y1<oy&&y2<oy||y0>oy&&y1>oy&&y2>oy)continue;if(_ctR.intersectTriangle(_ctA.fromArray(P,a),_ctB.fromArray(P,c),_ctD.fromArray(P,d),true,_ctX3)){const s=_ctX3.distanceTo(_ctR.origin);if(s<bd){bd=s;b=[_ctX3.x,_ctX3.y,_ctX3.z];}}}return b;}
function ctCutMat(){const m=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');};m.customProgramCacheKey=()=>'ct:cut';return m;}
const ctBiteW=k=>.10+.15*k,ctBiteH=k=>.045+.080*k;/* as in CT_CUTF */
function ctBite(e,N,H){const v=e.s.v,s=e.sz,A=CT_T[v].axis;
  if(!N.at){const l=e.o.worldToLocal(H.p.clone()).divideScalar(s),y=Math.max(CT_CUT+.14,Math.min(1.5,l.y)),j=Math.min(20,Math.round(y*10))*3,cx=A[j],cz=A[j+1],a=Math.atan2(l.x-cx,l.z-cz),p0=ctBark3(v,cx+Math.sin(a)*1.2,y,cz+Math.cos(a)*1.2,-Math.sin(a),-Math.cos(a)),p=p0&&Math.hypot(p0[0]-cx,p0[2]-cz)<A[j+2]*1.8?p0:[cx+Math.sin(a)*A[j+2],y,cz+Math.cos(a)*A[j+2]];/* a curled branch beside the trunk is not the trunk */N.at=p;N.c=[cx,cz];N.a=a;N.r=Math.hypot(p[0]-cx,p[2]-cz);}
  const k=Math.min(1,N.n/AXE_HITS+.18),w=ctBiteW(k),h=ctBiteH(k),dep=N.r*(.45+.60*k),[px,py,pz]=N.at,n=[Math.sin(N.a),Math.cos(N.a)],M=14,up=[],lo=[],cr=[],lu=[],ll=[];
  /* round the rim: the bark as it is there, above and below; the crease runs in between, deepest in the middle */
  for(let i=0;i<=M;i++){const u=(i/M*2-1),a=N.a+u*Math.asin(Math.min(.98,w/N.r))*1.02,sa=Math.sin(a),ca=Math.cos(a),hit=y=>{const b=ctBark3(v,N.c[0]+sa*1.3,y,N.c[1]+ca*1.3,-sa,-ca);return b&&Math.hypot(b[0]-N.c[0],b[2]-N.c[1])<N.r*1.45?b:[N.c[0]+sa*N.r,y,N.c[1]+ca*N.r];},m=hit(py),q=Math.min(1,Math.hypot(m[0]-px,m[2]-pz)/w),e2=h*Math.sqrt(Math.max(0,1-q*q)),jag=1+.10*Math.sin(i*2.7+N.a*9),U=hit(py+e2*1.05+.004),L=hit(py-e2*1.05-.004),d=dep*Math.sqrt(Math.max(0,1-q*q));
    const o=p=>[p[0]+sa*.004,p[1],p[2]+ca*.004];up.push(o(U));lo.push(o(L));cr.push([m[0]-n[0]*d,py-e2*.20,m[2]-n[1]*d]);const V=hit(py+e2*1.05+.004+.015*jag),W=hit(py-e2*1.05-.004-.014*jag),f=p=>[p[0]+sa*.007,p[1],p[2]+ca*.007];lu.push(f(V));ll.push(f(W));}
  const P=[],Q=[],C=[],I=[],strip=(a,b,nf,c0,c1)=>{const z=P.length/3;for(let i=0;i<=M;i++){P.push(...a[i],...b[i]);const f=nf(i);Q.push(...f,...f);const g=.93+.07*Math.sin(i*5.3);C.push(c0[0]*g,c0[1]*g,c0[2]*g,c1[0]*g,c1[1]*g,c1[2]*g);if(i)I.push(z+i*2-2,z+i*2-1,z+i*2,z+i*2,z+i*2-1,z+i*2+1);}};
  const rim=[.90,.56,.24],fresh=[.80,.45,.18],pale=[.95,.64,.31],dark=[.20,.085,.032],lip=[.050,.021,.010],nn=(y)=>{const l=1/Math.hypot(1,y);return()=>[n[0]*l,y*l,n[1]*l];};
  /* the upper face (in the shade), the lower one (catching the light), each in two strips with a darker line of grain between; torn bark round the edge */const mid=(a,t)=>a.map((p,i)=>p.map((x,c)=>x+(cr[i][c]-x)*t));
  strip(up,mid(up,.45),nn(-.9),[.62,.33,.13],[.50,.25,.095]);strip(mid(up,.45),cr,nn(-.9),[.42,.20,.075],dark);strip(mid(lo,.5),cr,nn(1.5),fresh,dark);strip(lo,mid(lo,.5),nn(1.5),pale,rim);strip(lu,up,()=>[n[0],0,n[1]],lip,lip);strip(lo,ll,()=>[n[0],0,n[1]],lip,lip);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);
  const top=e.o.children[0];if(N.mesh){N.mesh.parent?.remove(N.mesh);N.mesh.geometry.dispose();}N.mesh=new THREE.Mesh(g,CTW.cutM||(CTW.cutM=ctCutMat()));N.mesh.name='Leaves';N.mesh.raycast=()=>{};top.add(N.mesh);e.N=[px,py,pz,k];CTW.pk=1;}
{const n0=axeNotch;axeNotch=function(o,N,H){const e=CTW.L.get(o.userData.key);if(!e||e.o!==o)return n0(o,N,H);ctBite(e,N,H);const w=H.n.clone().negate();e.ts=CTU.uCT.value;ctShake(e,.75,w);ctRustle(e,.55);ctShed(e,4);};
 /* timber: the whole crown goes over about the far edge of the cut, swishing; it bounces, bursts into leaves and is gone; the stump stays */
 const f0=axeFell;axeFell=function(o,H){const e=CTW.L.get(o.userData.key);if(!e||e.o!==o)return f0(o,H);const s=e.sz,up=H.tu,away=H.flat.clone().addScaledVector(up,-H.flat.dot(up)).normalize(),base=o.getWorldPosition(new V3()),A=CT_T[e.s.v].axis,j=Math.round(CT_CUT*10)*3,r=A[j+2]*s*.8;
  const piv=new THREE.Group(),h=new THREE.Vector3(A[j]*s,CT_CUT*s,A[j+1]*s);o.getWorldQuaternion(piv.quaternion);const al=away.clone().applyQuaternion(piv.quaternion.clone().invert());h.addScaledVector(al,r);piv.position.copy(h.clone().applyQuaternion(piv.quaternion).add(base));
  const T=ctLone(e.s,{q:CTG[e.s.v][0]?0:1,cut:1}),cap=ctCap(e.s);/* the cut end: the stump's rings */T.scale.setScalar(s);T.position.copy(h).negate();T.add(cap);piv.add(T);scene.add(piv);
  const F={fall:true,ct:e.s,T,cap,piv,q0:piv.quaternion.clone(),axisL:new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),al).normalize(),t:0,tu:up.clone(),away,tb:base,h:3.1*s,s};AXE.fx.push(F);T.userData.S.array.set([al.x,al.z,CTU.uCT.value,1.1]);T.userData.S.needsUpdate=true;
  e.N=[0,0,0,0];e.rec.cut=1;e.g=ctSize({t0:Date.now(),cut:1});CTW.grow.add(e.key);ctFit(e);CTW.wet=1;
  cue('treeFall',{rate:.92});ctRustle(e,1);};
 const s0=fellStep;fellStep=function(F,dt){if(!F.ct)return s0(F,dt);const T1=1.45,E=1.44,t=F.t,k=Math.min(1,t/T1),b=t>T1?Math.exp(-(t-T1)*5)*Math.abs(Math.sin((t-T1)*11))*.10:0,a=E*(.06*Math.sin(Math.min(1,k*3.2)*Math.PI/2)+.94*Math.pow(k,3.4))-b;
  F.piv.quaternion.copy(F.q0).multiply(_ctq.setFromAxisAngle(F.axisL,a));
  if(t>=T1&&!F.thud){F.thud=1;AXE.shake=.06;const land=F.tb.clone().addScaledVector(F.away,F.h*.62).normalize(),p=land.clone().multiplyScalar(R+groundH(land)+.15),S=F.T.userData.S;S.array.set([0,1,CTU.uCT.value,1.6]);S.needsUpdate=true;
    axeChips(p,F.tu,F.away,12,[0x6b4526,0x5b3a20,0xd8b47c]);ctBurst(p,F,56);try{sample('impact-deep-hard',{g:.75,rate:.8});sample('impact-heavy-soft',{g:.8,rate:.75,at:.03});for(let i=0;i<7;i++)sample('foley-paper-slide',{g:.34*(1-i*.1),rate:1.2+Math.random()*.8,at:i*.06});sample('foley-fabric-slide',{g:.5,at:.05,rate:.9});}catch(err){}}
  if(t>T1+.10){const A=F.T.userData.A,u=Math.min(1,(t-T1-.10)/.60);A.array[2]=1+u;A.needsUpdate=true;}
  if(t>T1+.72&&!F.logs)ctLogs(F);if(F.logs)ctLogTick(F,dt);}};
/* a log: bark round it, rings on its ends, the game's line round the lot */
var CT_LOG=null;function ctLogGeo(){if(CT_LOG)return CT_LOG;const P=[],C=[],K=[],n=11,L=.30,bark=a=>{const q=.5+.5*Math.sin(a*5+1)*Math.sin(a*9),d=q>.72?.45:1;return[.26*d*(.8+.4*q),.115*d*(.8+.4*q),.046*d];},ring=[[1,[.62,.36,.16]],[.84,[.86,.56,.27]],[.62,[.66,.38,.17]],[.40,[.90,.60,.30]],[.17,[.52,.28,.12]],[0,[.52,.28,.12]]],V=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r],put=(p,c)=>{P.push(...p);C.push(...c);};
  const R0=y=>.165*(1+.06*Math.sin(y*9+1));for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;for(let k=0;k<4;k++){const y0=-L+k*L/2,y1=y0+L/2,q=[V(a,R0(y0),y0),V(b,R0(y0),y0),V(b,R0(y1),y1),V(a,R0(y1),y1)],c0=bark(a+y0),c1=bark(b+y0);for(const j of[0,2,1,0,3,2])put(q[j],j===1||j===2?c1:c0);}
    for(const s of[-1,1])for(let k=0;k<5;k++){const[r0]=ring[k],[r1,]=ring[k+1],c=ring[k][1],y=s*L,h=.165*(1+.06*Math.sin(y*9+1)),q=[V(a,h*r0,y),V(b,h*r0,y),V(b,h*r1,y),V(a,h*r1,y)];for(const j of s>0?[0,2,1,0,3,2]:[0,1,2,0,2,3])put(q[j],c);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();const k=new THREE.CylinderGeometry(.182,.182,L*2+.034,n);
  return CT_LOG={g,k,m:new THREE.MeshToonMaterial({vertexColors:true,gradientMap:toonGrad}),i:new THREE.MeshBasicMaterial({color:0x1a0f0c,side:THREE.BackSide})};}
function ctLogs(F){const G=ctLogGeo(),A=CT_T[F.ct.v].axis;F.logs=[];F.T.visible=false;try{sample('impact-light-soft',{g:.5,rate:.8});sample('mechanical-ratchet-heavy',{g:.16,rate:.9,dur:.25});}catch(e){}
  for(let i=0;i<3;i++){const y=.62+i*.62,j=Math.min(20,Math.round(y*10))*3,p=F.T.localToWorld(new V3(A[j],y,A[j+1])),o=new THREE.Group(),m=new THREE.Mesh(G.g,G.m),k=new THREE.Mesh(G.k,G.i);o.add(m,k);o.position.copy(p);o.quaternion.copy(F.piv.quaternion);scene.add(o);
    F.logs.push({o,v:F.tu.clone().multiplyScalar(1.9+.5*Math.random()).addScaledVector(new V3().crossVectors(F.tu,F.away),(i-1)*.9+(Math.random()-.5)*.5).addScaledVector(F.away,(Math.random()-.5)*.8),ax:new V3().randomDirection(),w:3+3*Math.random(),t:-i*.10});if(i<2)axeChips(p,F.tu,F.away,5,[0x6b4526,0xd8b47c]);}}
function ctLogTick(F,dt){let n=0;for(const L of F.logs){if(!L.o)continue;n++;L.t+=dt;const o=L.o,up=o.position.clone().normalize(),g=R+groundH(up)+.17;
    if(L.t<1.05||!fp){L.v.addScaledVector(up,-9.8*dt);o.position.addScaledVector(L.v,dt);if(o.position.length()<g){o.position.setLength(g);const d=L.v.dot(up);if(d<0){L.v.addScaledVector(up,-d*1.32).multiplyScalar(.62);L.w*=.55;if(d<-1)try{sample('impact-light-soft',{g:.28,rate:1.1+Math.random()*.4});}catch(e){}}}o.rotateOnWorldAxis(L.ax,L.w*dt);if(!fp&&L.t>1.4){scene.remove(o);L.o=null;}continue;}
    /* to you */const k=Math.min(1,(L.t-1.05)/.34);if(!L.p0)L.p0=o.position.clone();const to=playerFeet();to.addScaledVector(up,.8);o.position.copy(L.p0).lerp(to,k*k).addScaledVector(up,.5*Math.sin(k*3.14));o.scale.setScalar(1-.85*k*k);o.rotateOnWorldAxis(L.ax,6*dt);if(k>=1){scene.remove(o);L.o=null;try{sample('pop-large-in',{g:.20,rate:1.5+Math.random()*.4});}catch(e){}}}
  if(!n){F.done=true;F.T.traverse(m=>{if(m.isInstancedMesh)m.dispose();});}}
/* the pale rings on the end of a felled trunk */
const CT_CAPG=[];function ctCapGeo(v){if(CT_CAPG[v])return CT_CAPG[v];const g=MODEL.ctree.getObjectByName('s'+v).geometry,P=g.attributes.position,X=g.index,L=[];const A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3();/* by where the face looks, not by its corners' smoothed normals: those lean outwards at the rim, and most trees got no cap at all */for(let i=0;i<X.count;i+=3){const a=X.getX(i),b=X.getX(i+1),c=X.getX(i+2);A.fromBufferAttribute(P,a);B.fromBufferAttribute(P,b);C.fromBufferAttribute(P,c);if(Math.min(A.y,B.y,C.y)>CT_CUT*.8&&B.sub(A).cross(C.sub(A)).normalize().y>.8)L.push(a,c,b);}
  const h=new THREE.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(L);return CT_CAPG[v]=h;}
function ctCap(s){const g=ctShare(ctCapGeo(s.v),{iA:new THREE.InstancedBufferAttribute(new Float32Array([0,s.ha,1,0]),4),iS:new THREE.InstancedBufferAttribute(new Float32Array(4),4),iN:new THREE.InstancedBufferAttribute(new Float32Array(4),4)}),m=new THREE.InstancedMesh(g,CTW.capM||(CTW.capM=[])[s.v]||(CTW.capM[s.v]=new THREE.MeshBasicMaterial({map:ctBark(s.v),color:0xb9a892})),1);m.setMatrixAt(0,CT_ID);m.frustumCulled=false;m.raycast=()=>{};return m;}

/* ---- leaves in the air: coming down by themselves in autumn (and petals in spring), and shaken loose by a knock, a pick, the axe; a clump of snow in winter ----
   One instanced draw; where each one is, is worked out from the clock alone (fA: from where, when (<0: over and over); fB: which way is up, how high; fC: chance, what, how long, burst) */
var CT_FXN={low:70,medium:160,high:260,ultra:380};const CT_ONCE=140;
function ctFxMake(){const B=ctBag();ctLeaf(B,[0,0,0],[0,1,0],[0,0,1],1,.36,[0,0,1],[0,0,1,0],1);const n=B.c;for(let i=0;i<n;i++)B.p[i*3+1]-=.5;const g=new THREE.InstancedBufferGeometry(),cap=CT_ONCE+380,at=k=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a;};
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(B.p),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(B.n),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(B.t),2));g.setIndex(B.i);const X={g,A:at('fA'),B:at('fB'),C:at('fC'),T:at('fT'),next:0,live:0,n:0,set:''};g.instanceCount=0;
  const m=new THREE.MeshToonMaterial({gradientMap:CTU.gradL,side:THREE.DoubleSide}),U=CTW.C.u;X.wd={value:new THREE.Vector3(1,0,.3)};m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uPh:U.uPh,uCT:CTU.uCT,uWn:U.uWn,uYr:CTU.uYr,uWd:X.wd});const put=(k,a,b)=>{if(!s[k].includes(a))console.warn('leaf shader '+a);s[k]=s[k].replace(a,b);};
    put('vertexShader','#include <common>',`#include <common>
uniform float uPh,uCT,uWn;uniform vec3 uWd;uniform highp sampler2D uYr;attribute vec4 fA,fB,fC,fT;varying vec4 vLc;varying vec3 vLu;varying float vFd;
vec4 ctYr(float ph,float row){return texture2D(uYr,vec2(ph,(row+.5)/16.));}`);
    put('vertexShader','#include <begin_vertex>',`float sd=fC.x,t=uCT,kd=fC.y,life=fC.z,u,on=1.,H=fB.w,row=floor(fT.w),fr=fract(fT.w),ph=fract(uPh+fT.x);vec3 up=fB.xyz,e1=normalize(abs(up.y)<.9?cross(up,vec3(0.,1.,0.)):cross(up,vec3(1.,0.,0.))),e2=cross(up,e1),s0=fA.xyz;
 if(fA.w<0.){/* one of the many: again and again, from somewhere else in the crown each time */float c=t/life+sd*7.3;u=fract(c)*life;sd=fract(sd+floor(c)*.61803);vec4 Y=ctYr(ph,9.);float rp=Y.y*step(.2,fr);kd=rp>Y.x?1.:0.;/* a few at a time, many more in the gust they set out in (the same gusts as in wxTick) */float tb=t-u,gu=.86+.20*sin(tb*.43)*sin(tb*.171+1.)+.10*sin(tb*1.31);on=smoothstep(0.,.05,max(Y.x,rp)*min(1.,.16+uWn*uWn*(.10+.42*smoothstep(.88,1.10,gu)))-fract(sd*91.7));float a=sd*31.4,r=.35+1.15*fract(sd*13.7),q=(fract(sd*7.1)-.5)*1.1;s0+=(e1*cos(a)+e2*sin(a))*r+up*q;H+=q;}
 else{u=t-fA.w;on=step(0.,u)*step(u,life);}
 float bu=fC.w,sn=step(1.5,kd),v=mix((kd>.5?.40:.58)+.26*fract(sd*3.3),3.2,sn),ex=1.-exp(-u*5.),H2=H+bu*.75,tg=H2/v+bu*.2,tt=min(u,tg),air=1.-smoothstep(tg-.3,tg,u),h=max(.018,H+bu*.75*ex-v*max(0.,u-bu*.2)),a0=sd*40.;
 vec3 w=uWd-up*dot(uWd,up),dr=(e1*cos(sd*61.)+e2*sin(sd*61.))*bu*(.35+.65*fract(sd*5.3))*(1.-exp(-tt*3.2));
 dr+=mix(w*uWn*tt*.30+e1*(sin(tt*2.1+a0)-sin(a0))*.24+e2*(cos(tt*1.6+sd*23.)-cos(sd*23.))*.20,vec3(0.),sn);
 float gr=length(s0)-H,sz=(kd>1.5?.075:kd>.5?.080:.165)*(.8+.5*fract(sd*5.7))*on*smoothstep(0.,.2,u)*(1.-smoothstep(life-2.5,life,u))*(1.-sn*smoothstep(tg-.02,tg+.05,u));
 vec3 ps=normalize(s0+dr),nn=normalize(ps+e1*sin(tt*2.7+sd*50.)*1.05*air+e2*cos(tt*2.2+sd*20.)*.8*air+e1*(fract(sd*77.)-.5)*.3);float yw=sd*44.+tt*(.7+sd);vec3 T=e1*cos(yw)+e2*sin(yw);T=normalize(T-nn*dot(T,nn));vec3 Bn=cross(T,nn);
 vec3 transformed=ps*(gr+h)+(Bn*position.x*mix(1.,1.9,sn)+T*position.y+nn*position.z*mix(1.,6.,sn))*sz;vNormal=normalize(normalMatrix*nn);vFd=1.;
 vec3 c=ctYr(fract(ph+(fract(sd*17.)-.5)*.06),row).rgb*(.85+.30*fract(sd*9.)),pk=fr<.45?vec3(1.,.95,.93):fr<.75?vec3(1.,.55,.70):vec3(.97,.32,.54);vLc=vec4(kd>1.5?vec3(.95,.97,1.):kd>.5?pk:c,1.);vLu=vec3(uv,min(kd,1.));`);
    ctLeafFS(s,put);};m.customProgramCacheKey=()=>'ct:fall';
  const o=X.m=new THREE.Mesh(g,m);o.frustumCulled=false;o.raycast=()=>{};o.userData={noShadow:1,recvShadow:1};o.receiveShadow=true;o.visible=false;CTW.h.add(o);return CTW.fx=X;}
/* the near trees that are losing leaves by themselves */
function ctFxSet(){const X=CTW.fx,Y=CTW.num;if(!Y)return;if(Y.fall<.01){if(X&&X.n){X.n=0;X.set='';X.live=Math.max(X.live,CTU.uCT.value);}return;}const L=[...CTW.L.values()].filter(e=>e.q>=0&&e.d<24&&e.g>.5).sort((a,b)=>a.d-b.d).slice(0,14).sort((a,b)=>a.key<b.key?-1:1),k=GFX.q+L.map(e=>e.key+(e.g>=1?'':e.g.toFixed(1))).join();
  const Z=X||ctFxMake();if(Z.set===k)return;Z.set=k;const N=CT_FXN[GFX.q]||160,per=Math.min(26,Math.floor(N/Math.max(1,L.length)));let n=CT_ONCE;for(const e of L){const gr=e.at.length()-2*e.sz;for(let i=0;i<per&&n<CT_ONCE+380;i++,n++){const h=e.s.ha*97+i*.61803,sd=h-Math.floor(h),y=2.9*e.sz;_ctv.copy(e.up).multiplyScalar(gr+y);const o=n*4;Z.A.array.set([_ctv.x,_ctv.y,_ctv.z,-1],o);Z.B.array.set([e.up.x,e.up.y,e.up.z,y],o);Z.C.array.set([sd,0,/* most of it lying where it landed */20+9*((sd*37)%1),0],o);Z.T.array.set(e.A,o);}}
  Z.n=n-CT_ONCE;for(const a of[Z.A,Z.B,Z.C,Z.T]){a.clearUpdateRanges();a.needsUpdate=true;}}
/* one that comes down once: p where (world), up, h how high above the ground, kd 0 leaf 1 petal 2 snow, T the tree's numbers, bu how far it's flung, wait seconds */
function ctDrop(p,up,h,kd,T,bu=0,wait=0,life=13){const X=CTW.fx||ctFxMake(),i=X.next;X.next=(i+1)%CT_ONCE;const o=i*4,t=CTU.uCT.value+wait;X.A.array.set([p.x,p.y,p.z,t],o);X.B.array.set([up.x,up.y,up.z,Math.max(.03,h)],o);X.C.array.set([Math.random(),kd,life+Math.random()*2.5,bu],o);X.T.array.set(T,o);for(const a of[X.A,X.B,X.C,X.T]){if(!a.updateRanges.length||a.updateRanges[0].count)a.addUpdateRange(o,4);a.needsUpdate=true;}X.live=Math.max(X.live,t+life+3);}
/* what this tree has to give just now */
function ctHas(s){const ph=CTW.C.u.uPh.value+s.off,f=ph-Math.floor(ph);return s.fr&&ctCurve(CT_YEAR.bloom,f)>.3?1:ctCurve(CT_YEAR.count,f)>.02?0:CTW.C.u.uSn.value>.12?2:-1;}
function ctShed(e,n,kind){const kd=kind??ctHas(e.s);if(kd<0||!CT_T)return;const C=CT_T[e.s.v].clumps;for(let i=0;i<n;i++){const c=C[Math.floor(Math.random()*C.length)],a=Math.random()*6.283,r=Math.sqrt(Math.random())*.95,p=_ctv.set(c[0]+Math.cos(a)*c[3]*r,c[1]-c[4]*(.2+.7*Math.random()),c[2]+Math.sin(a)*c[5]*r).applyMatrix4(e.M),up=_ctw.copy(p).normalize();ctDrop(p,up,p.length()-R-groundH(up),kd,e.A,0,Math.random()*.35);}}
/* a crown hitting the ground */
function ctBurst(p,F,n){const kd=ctHas(F.ct);if(kd<0)return;const up=p.clone().normalize(),T=[F.ct.off,F.ct.ha,1,F.ct.row+F.ct.fr],side=new V3().crossVectors(up,F.away).normalize();for(let i=0;i<n;i++){const q=p.clone().addScaledVector(F.away,(Math.random()-.45)*2.1*F.s).addScaledVector(side,(Math.random()-.5)*2.3*F.s),u=q.clone().normalize(),g=R+groundH(u),h=.15+Math.random()*1.1;ctDrop(u.clone().multiplyScalar(g+h),u,h,kd,T,.5+Math.random()*.9,0,5);}}
function ctFxTick(){const X=CTW.fx;if(!X)return;const live=X.live>CTU.uCT.value;X.m.visible=live||X.n>0;X.g.instanceCount=CT_ONCE+X.n;}
/* ---- far copies: the same trees in their simplest form, a batch per kind (miniContent, 14; also the diary's photos and the planet scanner) ---- */
function ctClimOf(id){let C=CTW.far.get(id);if(!C){C=ctClim({});CTW.far.set(id,C);const w=ctWhen(id);C.u.uPh.value=w.ph;C.u.uWn.value=w.wind;C.u.uSn.value=w.snow;}return C;}
function*ctFar(st,L,face,cull,out){const id=ctWid(st),look=CT_LOOK[id]||CT_LOOK.other,ds=new THREE.Object3D(),by=[];let n=0;
  for(const r of L){if(cull&&r.p&&!r.lot&&new V3(...r.p).normalize().dot(face)<MINI_CULL)continue;const s=ctSpec(r,look);if(r.lot){const F=LF.get(r.lot);if(!F)continue;const c=itemC(r);frameOnLot(ds,F,c[0],c[1],lotY(r)+(r.y||0),r.rot||0);}else freeFrame(ds,new V3(...r.p),new V3(...r.f),r.y||0);
    ds.scale.setScalar(s.sc*ctSize(r));ds.updateMatrix();(by[s.v]||(by[s.v]=[])).push([ds.matrix.clone(),s]);if(++n%40===0)yield;}
  const C=ctClimOf(id);C.u.uCv.value=2/(st.size||20);for(let v=0;v<CTN;v++){const B=by[v];if(!B)continue;const G=ctG(v,2),X=new THREE.InstancedBufferAttribute(new Float32Array(B.length*16),16),A=new THREE.InstancedBufferAttribute(new Float32Array(B.length*4),4),Z=new THREE.InstancedBufferAttribute(new Float32Array(B.length*4),4);B.forEach(([m,s],i)=>{X.array.set(m.elements,i*16);A.array.set([s.off,s.ha,1,s.row+s.fr],i*4);});
    for(const[g,k]of[[G.wood,'wood'],[G.leaf,'leaf'],[G.wood,'inkw'],[G.ink,'inkl']]){const m=ctInst(ctShare(g,{iA:A,iS:Z,iN:Z}),ctMat(k,C,v),X,out.g);m.count=B.length;m.visible=true;}yield;}}
{const m0=miniContent;miniContent=function*(st,face,cull,out){const P=Object.entries(st.items||{}).filter(([,r])=>r.type==='pine'&&!r.bp);if(!P.length||!CT_T){yield*m0(st,face,cull,out);return;}
  /* the rest of the world without them: the same state, only its list of things is shorter */
  const no=new Set(P.map(p=>p[0]));yield*m0(Object.create(st,{items:{value:Object.fromEntries(Object.entries(st.items).filter(([k])=>!no.has(k))),enumerable:true}}),face,cull,out);yield*ctFar(st,P.map(p=>p[1]),face,cull,out);};}
/* the little worlds on the rocket's screen: a few puffs and a trunk, in the season's colours */
{const l0=glbLite;glbLite=function(rec,K){if(rec.type!=='pine'||!CT_T)return l0(rec,K);const id=ctWid(state),w=ctWhen(id),s=ctSpec(rec,CT_LOOK[id]||CT_LOOK.other),ph=Math.round(w.ph*24)/24,sn=Math.round((w.snow||0)*3)/3,k=['pine',s.v,s.row,s.fr,ph,sn].join('|');let L=GLB.lite.get(k);if(!L)GLB.lite.set(k,L=ctToy(s,ph,sn));return L;};}
/* the globes ask through this one (they were pale lumps there) */
{const j0=glbLiteJob;glbLiteJob=function*(rec,K,ctx=f=>f()){return rec.type==='pine'&&CT_T?ctx(()=>glbLite(rec,K)):yield*j0(rec,K,ctx);};}
function ctToy(s,ph,sn){const T=CT_T[s.v],A=T.axis,pos=[],col=[],c=new THREE.Color(),cnt=ctCurve(CT_YEAR.count,ph),bl=s.fr?ctCurve(CT_YEAR.bloom,ph):0,full=Math.max(cnt*ctCurve(CT_YEAR.size,ph),bl*.85),W=new THREE.Color(.92,.95,1),bark=new THREE.Color(.235,.105,.042),tri=(a,b,d,k)=>{pos.push(...a,...b,...d);for(let i=0;i<3;i++)col.push(k.r,k.g,k.b);};
  const cone=(a,b,r0,r1,n,k)=>{const t=_cn(_cd(b,a)),u=_cn(_cx(t,Math.abs(t[1])<.9?[0,1,0]:[1,0,0])),w=_cx(t,u),P=(c,r,i)=>{const q=i/n*6.283;return _ca(_ca(c,u,Math.cos(q)*r),w,Math.sin(q)*r);};for(let i=0;i<n;i++){tri(P(a,r0,i),P(b,r1,i+1),P(a,r0,i+1),k);if(r1>.01)tri(P(a,r0,i),P(b,r1,i),P(b,r1,i+1),k);}};
  const m=[A[48],1.6,A[50]];cone([A[0],-.1,A[2]],m,.52,.26,6,bark);const C=T.clumps.slice().sort((a,b)=>b[3]*b[4]*b[5]-a[3]*a[4]*a[5]).slice(0,5);for(const q of C)cone(m,[q[0],q[1]-(full>.3?q[4]*.5:-q[4]*.4),q[2]],.17,.02,4,c.copy(bark).lerp(W,sn*.45).clone());
  if(full>.12)for(const[i,q]of C.entries()){const G=new THREE.IcosahedronGeometry(1,0).attributes.position,k=(.55+.55*full)*1.18;for(let t=0;t<G.count;t+=3){const p=[0,1,2].map(j=>[q[0]+G.getX(t+j)*q[3]*k,q[1]+G.getY(t+j)*q[4]*k,q[2]+G.getZ(t+j)*q[5]*k]),y=(G.getY(t)+G.getY(t+1)+G.getY(t+2))/3;ctCol(ph,s.row,c).multiplyScalar(.80+.12*(i%3)+.25*y);if(bl>.4)c.lerp(new THREE.Color(...(s.fr<.45?[1,.95,.93]:[1,.52,.68])),.8*bl);tri(...p,c.clone());}}
  return{pos,col,size:4.2,h:4.2};}
/* ---- the tree from before: from the building menu, beside the new one ---- */
Object.assign(RAD,{gtree:.6});HULL_R.gtree=.26;BPCOST.gtree=BPCOST.pine;{const g=BROOMS.house.find(r=>r[0]==='garden');if(g)g[2].unshift('pine','gtree');}
