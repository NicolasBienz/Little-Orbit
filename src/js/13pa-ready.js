/* ---------- getting things ready, so that flights and landings run smoothly ----------
   Everything new costs time once: made (JavaScript), then sent to the graphics card (shapes, pictures) and its shader compiled the first time it's drawn. All of it used to
   fall in the few frames where a new world came into view. Now it's done beforehand, a few milliseconds a frame:
   · gpuAsk(o[,shown,vm]) puts all under o (a thing, or a list of them; shown: leave out what's hidden; vm: it's drawn with vmScene, straight onto the screen, as your hands are) in a queue for the graphics card; readyTick, every frame, works through it
     (gpuTick(ms)): one shader at a time, compiled in the background and only looked at again once it's ready, one picture at a time, a few MB of shapes at a time. gpuLeft() = how much is
     still waiting. Anything that's going to come into view all at once should be asked for in time.
     Shaders are made for the lights, the shadows and the target (the composer's picture) the game really draws with: renderer.compile by itself makes a second set, for the screen,
     that nothing uses. For the same reason the number of lights in the scene never changes (the alien's antenna: ALIEN_PL, 08), and the sun always "casts shadows" (13e).
   · prepareDest(id) (the moment you launch, 07b): while the engine is started (6 s) the far copy of the world you're going to gets its other half, your flight's rocket is made, and the
     world's own heavy part begins (atlWork, bolWork, magWork, mineWork).
   · In flight nothing out there moves (13d), so flyCopy sets each copy down once, and from then on only decides what of it is worth drawing: things smaller than FLY.px pixels or round the
     curve of their ball aren't (flyList, flySee), and a ball gets as many corners as its size on the screen needs (flyBall). The same for the world you leave (flyHere).
   · The landing (13p) does the rest under its air check.
   · Behind the title everything Play is going to show is made ready the same way (titleJob, below). */
var GQ={m:[],w:[],t:[],g:[],sm:new WeakMap(),sp:new WeakSet(),st:new WeakSet(),sg:new WeakSet(),dm:{},rate:9e5,sc:null,cam:null,rt:null,mat:null,lay:null};
/* thrown away by its owner (three.js frees the card's copy): when it's wanted again it has to be sent again */
const gqGone=e=>{const t=e.target;t.removeEventListener('dispose',gqGone);GQ.sg.delete(t);GQ.st.delete(t);GQ.sm.delete(t);};
const gpuMats=o=>Array.isArray(o.material)?o.material:o.material?[o.material]:[];
/* a stand-in for a thing: the same in all but what's given */
const gpuAs=(o,p)=>Object.create(o,p);
/* the shadows' own material for a thing's: its side, and its picture if that cuts holes (13pc) */
function gpuDepth(m){const s=m.shadowSide!=null?m.shadowSide:m.side===THREE.DoubleSide?THREE.DoubleSide:m.side===THREE.BackSide?THREE.FrontSide:THREE.BackSide,h=m.alphaTest>0?(m.map?1:0)+(m.alphaMap?2:0):0,k=s+h*4;let D=GQ.dm[k];
  if(!D){D=GQ.dm[k]=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:s});if(h){D.alphaTest=m.alphaTest;if(h&1)D.map=m.map;if(h&2)D.alphaMap=m.alphaMap;}}return D;}
function gpuAsk(o,shown,vm=false){if(!o)return;const put=(q,m,k)=>{let S=GQ.sm.get(m);if(!S){GQ.sm.set(m,S=new Set());m.addEventListener('dispose',gqGone);}if(vm)k+=64;if(S.has(k))return;S.add(k);GQ.m.push([q,m,vm]);},sh=renderer.shadowMap.enabled&&!vm,
    add=q=>{const g=q.geometry;if(!g||!(q.isMesh||q.isLine||q.isPoints||q.isSprite))return;if(q.isSprite){put(q,q.material,128);return;}if(q.isInstancedMesh||!GQ.sg.has(g)){if(!GQ.sg.has(g)){GQ.sg.add(g);g.addEventListener('dispose',gqGone);}GQ.g.push(q);}
      const k=(q.isInstancedMesh?q.instanceColor?3:1:0)+(q.isSkinnedMesh?4:0)+(g.morphAttributes&&g.morphAttributes.position?8:0)+(q.isLine?16:q.isPoints?32:0);for(const m of gpuMats(q)){put(q,m,k);
        if(sh&&q.castShadow&&m.visible&&!q.customDepthMaterial)put(q,gpuDepth(m),k);}
      if(sh&&q.customDepthMaterial){/* three.js gives a thing's own shadow material the side and the picture of the thing just before it draws with it: asked for as it will be then, or it's another shader */const d=q.customDepthMaterial,m=gpuMats(q)[0];if(m){const h=m.alphaTest>0||!d.isMeshDepthMaterial;d.side=m.shadowSide??[1,0,2][m.side];d.alphaTest=m.alphaTest;d.map=h?m.map:null;d.alphaMap=h?m.alphaMap:null;}put(q,d,k);}};
  for(const r of Array.isArray(o)?o:[o])if(shown)r.traverseVisible(add);else r.traverse(add);}
function gpuLeft(){return GQ.m.length+GQ.w.length+GQ.t.length+GQ.g.length;}
/* the pictures a material uses: its own and those among its shader's numbers */
function gpuPics(m,U){const add=t=>{if(!t||!t.isTexture||t.isRenderTargetTexture||t.isVideoTexture||!t.version||!t.image||t.image.complete===false||GQ.st.has(t))return;GQ.st.add(t);t.addEventListener('dispose',gqGone);GQ.t.push(t);};
  for(const k in m){const v=m[k];if(v&&v.isTexture)add(v);}if(U)for(const k in U){const v=U[k]&&U[k].value;if(v&&v.isTexture)add(v);else if(Array.isArray(v))for(const x of v)add(x);}}
function gpuTick(ms){if(!gpuLeft())return;const t0=performance.now(),left=()=>ms-(performance.now()-t0),rt=renderer.getRenderTarget();
  /* shaders the browser has finished: the first look at one asks for all its numbers */
  for(let i=0,n=0;i<GQ.w.length&&n<8&&left()>0;n++){const p=GQ.w[i];let ok=true;try{ok=p.isReady();}catch(e){}if(!ok){GQ.w.push(GQ.w.splice(i,1)[0]);continue;}GQ.w.splice(i,1);try{p.getUniforms();p.getAttributes();}catch(e){}}
  if(GQ.m.length&&left()>0){const L=[],vm=GQ.m[0][2],S=vm?vmScene:scene,C=vm?vmCam:camera;S.traverseVisible(o=>{if(o.isLight&&o.layers.test(C.layers))L.push(o);});renderer.setRenderTarget(vm?null:composer.readBuffer);S.traverseVisible=f=>L.forEach(f);
    /* a new shader takes a few ms to put together, whatever the clock says: one or two a frame */let made=0;const cap=ms<4?1:ms<8?2:4;
    try{do{const[q,m]=GQ.m.shift(),o=gpuAs(q,{material:{value:m}});try{renderer.compile({traverse:f=>f(o),traverseVisible(){}},C,S);const P=renderer.properties.get(m);if(P.programs)for(const p of P.programs.values())if(!GQ.sp.has(p)){GQ.sp.add(p);GQ.w.push(p);made++;}gpuPics(m,P.uniforms);}catch(e){}}while(GQ.m.length&&GQ.m[0][2]===vm&&made<cap&&left()>ms*.35);}finally{delete S.traverseVisible;renderer.setRenderTarget(rt);}}
  while(GQ.t.length&&left()>0)try{renderer.initTexture(GQ.t.shift());}catch(e){}
  /* shapes: three.js sends them when it goes through a scene, drawn or not. So: a scene of stand-ins whose material isn't visible */
  if(GQ.g.length&&left()>0){if(!GQ.sc){GQ.sc=new THREE.Scene();GQ.sc.matrixWorldAutoUpdate=false;GQ.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);GQ.rt=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false});GQ.mat=new THREE.MeshBasicMaterial({visible:false});GQ.lay=new THREE.Layers();GQ.lay.enableAll();}
    const C=[],max=left()*GQ.rate;let b=0;while(GQ.g.length&&(!C.length||b<max&&left()>0)){const q=GQ.g.shift(),g=q.geometry;for(const k in g.attributes){const a=g.attributes[k];b+=(a.array||a.data?.array||'').byteLength||0;}if(g.index)b+=g.index.array.byteLength;
      if(!q.isInstancedMesh&&!g.boundingSphere)try{g.computeBoundingSphere();}catch(e){}C.push(gpuAs(q,{material:{value:GQ.mat},visible:{value:true},frustumCulled:{value:false},children:{value:[]},layers:{value:GQ.lay}}));}
    const so=renderer.sortObjects,ch=GQ.sc.children,t1=performance.now();GQ.sc.children=C;renderer.sortObjects=false;renderer.setRenderTarget(GQ.rt);try{renderer.render(GQ.sc,GQ.cam);}catch(e){}finally{renderer.sortObjects=so;renderer.setRenderTarget(rt);GQ.sc.children=ch;}
    const d=performance.now()-t1;if(b>3e5&&d>.2)GQ.rate=Math.max(1.5e5,Math.min(3e6,GQ.rate*.6+b/d*.4));}}
/* ================= the launch: everything the flight will show ================= */
var PREP={id:null,it:null,rk:null};
function prepareDest(id){PREP.id=id;PREP.rk=null;PREP.it=prepJob(id);}
/* the half of a far copy that its builder left out (miniContent, 14): what stands on the side turned away from you */
function*miniRest(st,face,out){const back=o=>{if(miniFacing(o,face))return false;out.g.add(o);return true;};let n=0;
  for(const rec of Object.values(st.walls||{})){back(makeWall(rec));if(++n%3===0)yield;}
  for(const rec of Object.values(st.floors||{})){back(makeFloor(rec));if(++n%3===0)yield;}
  for(const rec of Object.values(st.items||{})){if(!ITEM_BY[rec.type]||rec.away||rec.type==='wreck')continue;if(rec.p&&!rec.lot){const d=new V3(...rec.p);if(!(d.lengthSq()>0)||d.normalize().dot(face)>MINI_CULL+.05)continue;}
    if(out.wait)for(let w=0;w<600&&!styReady(rec,2);w++)yield'sty';try{const o=miniItem(rec);if(back(o)&&o.userData.anim)out.anims.push(o);}catch(e){}if(++n%2===0)yield;}
  if(st.npcs)for(const[id,nn]of Object.entries(st.npcs)){const d=new V3(...nn.p).normalize();if(d.dot(face)>=MINI_CULL)continue;const f=flatNpc(id);f.position.copy(d).multiplyScalar(R+.02);const fw=new V3(...nn.f);fw.addScaledVector(d,-fw.dot(d)).normalize();f.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(d,fw),d,fw));out.g.add(f);yield;}}
function*prepJob(id){yield*smoPrep(id);/* 13pc */if(id==='home'&&profile.homeBoom)return;let sky=null;/* the sky is still being made (you've only just come): on with it; else all of it, this world first */if(!minis.has(id)&&TRD.it&&!intro)while(TRD.it&&!minis.has(id)){let r;try{r=TRD.it.next();}catch(e){r={done:true};}if(r.done)TRD.it=null;yield;}
  if(!minis.has(id)||!MINI_ST){sky=refreshMiniJob();while(!sky.next().done&&!minis.has(id))yield;}const m=minis.get(id);if(!m){if(sky)yield*sky;return;}const g=m.g,U=g.userData,st=m.st;
  /* its far side, or all of it if nobody has got round to it yet (orbTick, 13d, leaves it alone meanwhile) */
  if(U.culled){const lazy=!!U.lazy||ORB.rb&&ORB.rb.m===m;if(ORB.rb&&ORB.rb.m===m)ORB.rb=null;U.culled=false;const out={g:new THREE.Group(),anims:[],wait:1},it=lazy?miniContent(st,U.face,false,out):miniRest(st,U.face,out),lf=U.lf||[];
    for(let d=false;!d;){const r=miniCtx(st,lf,()=>it.next());d=r.done;yield r.value;}
    if(lazy){U.lazy=0;if(U.cont)g.remove(U.cont);U.cont=out.g;U.anims=out.anims;g.add(out.g);}else{for(const o of out.g.children.slice()){out.g.remove(o);U.cont.add(o);}U.anims.push(...out.anims);}
    m.sph=null;m.layered=0;U.fl=null;}
  gpuAsk(g);yield;
  /* the rocket you fly in, and you in it */
  try{PREP.rk=flightRocketMake();gpuAsk(PREP.rk.rm);}catch(e){console.warn('flight rocket',e);}yield;
  for(const q of minis.values()){if(!q.g.userData.lazy)yield*flyList(q.g,q.g.userData.cont.children,q.g.userData.R);yield*flyBalls(q.g,q.g.userData.R);}yield*flyBalls(null,R);
  PREP.here=null;const all=[];for(const k of['lots','walls','floors','items'])all.push(...objs[k].values());const H={};yield*flyList({userData:H,matrixWorld:new THREE.Matrix4()},all,R);PREP.here=H.fl;PREP.st=state;
  /* and the other worlds, if they weren't there yet */if(sky)yield*sky;while(TRD.it&&!intro){let r;try{r=TRD.it.next();}catch(e){r={done:true};}if(r.done)TRD.it=null;yield;}}
/* a world's own heavy part, a few milliseconds of it: while you're on your way there, and at the landing (13p). True: all done */
function worldWork(id,st,ms){/* its models (02) */if(st&&!st._ma){Object.defineProperty(st,'_ma',{value:1,enumerable:false,configurable:true});modelsFor(st);}if(MODEL_AT[id]&&!modelAsk(...MODEL_AT[id])&&ms!==undefined){/* the towers need none of them */if(id==='store')skyWork(st,ms);return false;}/* its shores first (03): any world with lakes */if(st&&ms!==undefined&&!shoreWork(st,ms))return false;/* put away since you were last there (13pb) */if(!stowBack(id)&&ms!==undefined)return false;if(id==='atlantis'){atlWork(ms);return ATL.done;}if(id==='bolon'){bolWork(ms);return BOL.done;}if(id==='magic'){magWork(ms);return MAG.done;}if(id==='mecharis'){mecWork(ms);return MEC.done;}if(id==='noir'){inkWork(ms);return IKW.done;}
  if(id==='mining'&&st&&st.mine){const M=st.mine;if(!M.st)Object.defineProperty(M,'st',{value:st,enumerable:false,configurable:true});return!!mineWork(st,ms);}if(ms!==undefined){if(id==='store')return skyWork(st,ms);if(id==='maze'||id==='sparta')return bossWork(id==='maze',st);}return true;}
/* ================= in flight ================= */
var FLY={f:null,px:1.7,k:900,on:false,frz:null,an:null};
/* what stands on a world, as numbers: where the middle of each thing is, how big, and how far round the ball it can be seen */
function*flyList(g,L,Rf){const U=g.userData;if(U.fl&&U.fl.n===L.length)return;const n=L.length,F={n,o:L.slice(),p:new Float32Array(n*3),r:new Float32Array(n),a:new Float32Array(n)},v=new V3(),lo=new V3(),hi=new V3(),inv=new THREE.Matrix4(),m4=new THREE.Matrix4();let k=0;
  for(let i=0;i<n;i++){const o=F.o[i];lo.setScalar(1e9);hi.setScalar(-1e9);inv.copy(g.matrixWorld).invert();const C=[];o.updateWorldMatrix(true,true);
    o.traverse(q=>{const G=q.geometry;if(!G||!(q.isMesh||q.isLine||q.isPoints||q.isSprite))return;let s=q.isInstancedMesh?null:G.boundingSphere;if(q.isInstancedMesh){const b=new THREE.Box3().setFromObject(q);if(b.isEmpty())return;s=b.getBoundingSphere(new THREE.Sphere());s.applyMatrix4(inv);C.push(s.center.x,s.center.y,s.center.z,s.radius);}
      else{if(!s){G.computeBoundingSphere();s=G.boundingSphere;}if(!(s.radius>=0))return;m4.multiplyMatrices(inv,q.matrixWorld);v.copy(s.center).applyMatrix4(m4);C.push(v.x,v.y,v.z,s.radius*m4.getMaxScaleOnAxis());}
      const j=C.length-4,r=C[j+3];lo.min(v.set(C[j]-r,C[j+1]-r,C[j+2]-r));hi.max(v.set(C[j]+r,C[j+1]+r,C[j+2]+r));});
    if(C.length){lo.add(hi).multiplyScalar(.5);let r=0;for(let j=0;j<C.length;j+=4)r=Math.max(r,Math.hypot(C[j]-lo.x,C[j+1]-lo.y,C[j+2]-lo.z)+C[j+3]);F.p[i*3]=lo.x;F.p[i*3+1]=lo.y;F.p[i*3+2]=lo.z;F.r[i]=r;const l=lo.length();F.a[i]=l<r*1.5||l<Rf*.5?9:Math.acos(Math.min(1,Rf/Math.max(Rf+.01,l+r)))+r/l+.03;}else F.a[i]=9;
    if(++k%4===0)yield;}
  U.fl=F;}
/* show what's worth it from the point c (in that world's own frame) */
function flySee(F,cx,cy,cz,Rf){const l=Math.hypot(cx,cy,cz)||1,ha=Math.acos(Math.min(1,(Rf-2)/Math.max(Rf-1.99,l))),K=2*FLY.k/FLY.px,P=F.p;for(let i=0;i<F.n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],dx=x-cx,dy=y-cy,dz=z-cz,d2=dx*dx+dy*dy+dz*dz,q=F.r[i]*K,o=F.o[i];let on=q*q>d2;
      if(on&&F.a[i]<4){const a=ha+F.a[i];if(a<Math.PI){const c=(x*cx+y*cy+z*cz)/(l*(Math.hypot(x,y,z)||1));if(c<Math.cos(a))on=false;}}
      const u=o.userData;if(!on){if(o.visible){o.visible=false;u.flOff=1;}}else if(u.flOff){u.flOff=0;o.visible=true;}}}
/* how fine a ball is, by how big it is on the screen: a corner every 3 pixels or so (no more than it has in the end) */
const FLY_DET=[14,24,40,64];
function flyDet(r){const d=Math.max(56,Math.min(100,Math.round(r*1.6)));return{full:d,L:FLY_DET.filter(x=>x<d)};}
function*flyBalls(g,r){const b=planet;for(const d of flyDet(r).L){GQ.g.push(gpuAs(b,{geometry:{value:planetGeo(r,d)}}));yield;}}
function flyBall(a,b,r,px,full){const want=px*.42,d=flyDet(r).L.find(x=>x>=want),G=d?planetGeo(r,d):full;if(a.geometry!==G){a.geometry=G;b.geometry=G;}}
/* one far copy, every frame of the flight (from friendStep, 14): set down once, then only looked at */
function flyCopy(m,t){if(!FLY.on)return false;const g=m.g,U=g.userData;if(U.fly!==FLY.f){U.fly=FLY.f;if(g.parent!==scene)scene.add(g);if(m.imp)m.imp.visible=false;g.position.copy(posOf(m.id));g.quaternion.copy(orbSpin(m.id));g.visible=true;g.updateMatrixWorld(true);g.matrixAutoUpdate=false;g.matrixWorldAutoUpdate=false;
    if(U.U){U.U.uTime.value=WU.uTime.value;U.U.uLight.value.copy(sunBall.position).sub(g.position).applyQuaternion(g.quaternion.clone().invert()).normalize();}U.inv=g.matrixWorld.clone().invert();}
  const n=U.cont.children.length;if(U.flN!==n){U.flN=n;U.cont.updateMatrixWorld(true);}/* something was added on the way */
  if(n&&(!U.fl||U.fl.n!==n)){const it=U.flIt||(U.flIt=flyList(g,U.cont.children,U.R)),t0=performance.now();while(performance.now()-t0<1.5)if(it.next().done){U.flIt=null;break;}}
  const c=_flC.copy(camera.position).applyMatrix4(U.inv),l=c.length();if(U.fl)flySee(U.fl,c.x,c.y,c.z,U.R);flyBall(g.children[0],g.children[1],U.R,U.R/Math.max(1,l-U.R*.2)*FLY.k,planetGeo(U.R));
  if(U.U)U.U.uTime.value=WU.uTime.value;
  /* what moves on it, only where you could see it move */
  const kk=FLY.k/Math.max(1,l-U.R-6);if(kk>4)for(const o of U.anims)if(o.visible){o.userData.anim(t);o.updateMatrixWorld(true);}
  if(m.npc){m.npc.g.visible=kk>3;if(kk>3){placeNpc(m.npc,U.R,()=>.02,.016);m.npc.g.updateMatrixWorld(true);}}return true;}
const _flC=new V3();
/* the flight begins: the world you leave stands still too */
function flyBegin(){const G=[groups.lots,groups.walls,groups.floors,groups.items];FLY.f=flight;FLY.on=true;FLY.here=PREP.st===state?PREP.here:null;PREP.here=null;FLY.frz=G;FLY.an=null;FLY.geo=[planet.geometry,water.geometry];
  scene.updateMatrixWorld();for(const g of G)g.matrixWorldAutoUpdate=false;scene.matrixAutoUpdate=false;scene.matrixWorldNeedsUpdate=false;}
function flyHere(){const p=camera.position,l=p.length();FLY.k=innerHeight/2/Math.tan(camera.fov*Math.PI/360);if(FLY.here&&l>R+12)flySee(FLY.here,p.x,p.y,p.z,R);
  flyBall(planet,water,R,R/Math.max(1,l-R*.2)*FLY.k,FLY.geo[0]);
  /* what moves there: still as long as you could see it, then left alone */
  if(!FLY.an&&l>R+260){FLY.an=[...anims];anims.clear();}if(!FLY.an)for(const o of anims)if(o.visible)o.updateMatrixWorld(true);}
/* over (landed, or broken off): all as it was */
function flyEnd(){if(!FLY.on)return;FLY.on=false;FLY.f=null;scene.matrixAutoUpdate=true;for(const g of FLY.frz)g.matrixWorldAutoUpdate=true;if(FLY.an){for(const o of FLY.an)if(o.parent)anims.add(o);FLY.an=null;}
  const back=F=>{if(F)for(const o of F.o)if(o.userData.flOff){o.userData.flOff=0;o.visible=true;}};back(FLY.here);FLY.here=null;[planet.geometry,water.geometry]=FLY.geo;
  for(const m of minis.values()){const g=m.g,U=g.userData;g.matrixAutoUpdate=true;g.matrixWorldAutoUpdate=true;U.fly=null;back(U.fl);flyBall(g.children[0],g.children[1],U.R,1e6,planetGeo(U.R));if(m.npc)m.npc.g.visible=true;}}
/* ================= behind the title: what Play will show =================
   The title's camera looks out at the stars: your planet, what stands on it and you yourself have never been drawn when you press Play, and then all of it came into view at once, in the middle of the
   landing. So it's made ready while the title is up (titleJob): you, everything on the planet, the grass round your landing spot, what's in your hands; after that the other worlds' copies for its sky
   (refreshMini used to make them all in one go, a second and a half after the start). If you're quicker than that, the rocket flies on among the stars for a moment before it turns (titleHold, 12) */
var TRD={it:null,st:null,av:null,ready:false,max:3.5,q:[]/* what doesn't stand on your planet yet at the start */,qs:null};
/* the next of them; false when there's none. homeFill: all the rest at once (you were quicker) */
function homeOne(all){if(TRD.qs!==state)TRD.q.length=0;const e=TRD.q.shift();if(!e)return false;const[kind,key]=e,rec=state[kind]&&state[kind][key];if(!rec||objs[kind].has(key)||kind==='items'&&!ITEM_BY[rec.type]||rec.lot&&!LF.has(rec.lot))return true;
  if(kind==='items'&&!all&&!styReady(rec,1)&&(e[2]=(e[2]||0)+1)<400){TRD.q.push(e);return true;}
  try{addObj(kind,key,rec);}catch(err){console.warn("home",key,err);}return true;}
function homeDone(){TRD.qs=null;TRD.q.length=0;landBuilt();rebuildPicks();FAC.dirty=true;}
function homeFill(){if(!TRD.q.length)return;while(TRD.q.length&&homeOne(true));if(TRD.qs)homeDone();}
{const e0=endIntro;endIntro=function(){homeFill();return e0.apply(this,arguments);};}
function*titleJob(){const wait=function*(s){for(const t=clock.elapsedTime+s;clock.elapsedTime<t;)yield 1;};
  modelAsk(...PLAY_M);modelsFor(state);modelAsk(...MODEL_AT[here()]||[]);while(window.modelsPending)yield 1;yield*wait(.1);
  if(TOON.tpl&&!TOON.av){TOON.av=newToon();avatar.add(TOON.av.root);yield;}if(TOON.av){sqzPatch(TOON.av);/* he climbs out of the window: another shader (12k) */yield;}TRD.av=TOON.av;
  /* what casts a shadow is found by the sweep of 13e, twice a second */yield*wait(.6);
  /* what stands on it: things in styles wait for their shape, which 12w8b2 makes meanwhile */for(let n=0;TRD.q.length;){if(++n>TRD.q.length){n=0;yield 1;}homeOne();yield;}if(TRD.qs===state)homeDone();
  while(!shoreWork(state,3.5))yield 1;/* its shores, cut fine (03) */SHORE_G.wait=false;
  gpuAsk([planet,water,avatar]);const W=wreckInfo();if(W){cam.f.copy(W.P);gpuAsk(W.o);}yield;
  let n=0;for(const k of['lots','floors','walls','items'])for(const o of[...objs[k].values()]){gpuAsk(o);if(++n%40===0)yield;}gpuAsk(scene.children.filter(o=>!minis.size||![...minis.values()].some(m=>m.g===o||m.imp===o)),true);yield;
  if(grHas()){for(let i=0;i<600;i++){grassTick(0,true);if(!GRS.want.length&&!GRS.dirty)break;yield;}gpuAsk(GRS.ms);}yield;
  if(typeof MMAP!=='undefined'&&MMAP.prep){/* the map's shaders */const n=renderer.info.programs.length;smoDry(MMAP.prep);for(const p of renderer.info.programs.slice(n))if(!GQ.sp.has(p)){GQ.sp.add(p);GQ.w.push(p);}yield;}
  gpuAsk(vmCam,false,true);while(gpuLeft())yield 1;TRD.ready=true;
  /* the sky */if(MINI_ST!==state)for(const _ of refreshMiniJob())yield 2;}
/* the landing waits for it a moment, no longer than TRD.max */
const titleHold=L=>{if(L.t)return false;let h=!TRD.ready&&!!TRD.it&&(L.hold||0)<TRD.max;if(!h){homeFill();h=modelHold();/* and for the models of what stands there, as long as it takes (02) */}return h;};
function titleTick(){if(!TRD.it&&(TRD.st!==state||TRD.av!==TOON.av)){TRD.st=state;TRD.ready=false;TRD.it=titleJob();}if(!TRD.it)return;
  /* from the moment you've turned towards the planet until you stand on it the other worlds wait */if(TRD.ready&&!intro.menu)return;
  const t0=performance.now();let r;do{try{r=TRD.it.next();}catch(e){console.warn('title',e);r={done:true};}if(r.done){TRD.it=null;TRD.ready=true;break;}}while(!r.value&&performance.now()-t0<4);}
/* pressed Play, on the way down until you've climbed out: nothing else is done meanwhile */
const landingNow=()=>!!(intro&&intro.land&&TRD.ready||fp&&fp.dive&&fp.dive.out);
/* a far copy goes to the graphics card, a little a frame, before its first picture is taken (friendStep, 14) */
function miniReady(m){if(m.ok)return true;if(m.g.userData.lazy||ORB.rb&&ORB.rb.m===m)return false;if(!m.ask){m.ask=1;gpuAsk(m.g);}return m.ok=!gpuLeft();}
/* ================= every frame ================= */
function readyTick(){const t0=performance.now(),used=()=>performance.now()-t0;if(FLY.on&&!flight)flyEnd();
  /* a slow computer draws fewer pictures: more of the work in each, or it isn't there in time */if(PREP.it){const ms=Math.max(4,Math.min(12,SMO.dt*.22));do{let r;try{r=PREP.it.next();}catch(e){console.warn('launch',e);r={done:true};}if(r.done){PREP.it=null;break;}/* a shape in styles isn't there yet (12w8b2) */if(r.value==='sty'){styWork(ms-used());if(used()>=ms)break;}}while(used()<ms);}
  /* the world you're on your way to: a little of it each frame from the launch on (in flight its own tick does it) */
  if(flight&&flight.dst&&!flight.debris&&used()<4)shoreWork(flight.dst,3);
  if((flight?flight.dest:rkInside&&ENG.cine&&PREP.id)==='store'&&used()<5){const st=flight?flight.dst:minis.has('store')&&minis.get('store').st;if(st)nplWork(st,3);}
  if(PREP.id&&!flight&&rkInside&&ENG.cine){const m=minis.get(PREP.id);if(m&&used()<5)worldWork(PREP.id,m.st,3);}
  if(!intro&&SHORE_G.wait)SHORE_G.wait=false;if(!intro&&SHORE_G.key==='?'&&!LND.on&&!flight&&used()<4)shoreWork(state,4);
  if(!intro&&TRD.q.length)homeFill();if(intro)titleTick();else if(!flight&&!LND.on&&!(fp&&fp.dive)&&clock.elapsedTime>1){/* you were quicker, or there was no title: the rest of the sky, now that you stand there */if(!TRD.it&&!MINI_ST)TRD.it=refreshMiniJob();
    /* it takes turns with the things that go on them (orbTick, 13d) */TRD.odd=!TRD.odd;if(TRD.it&&(TRD.odd||!ORB.rb)){let r;try{r=TRD.it.next();}catch(e){r={done:true};}if(r.done)TRD.it=null;}}
  if(gpuLeft()&&!LND.on&&!landingNow())gpuTick(Math.max(1.5,6-used()));}
{const l0=landTick;landTick=function(dt){l0(dt);readyTick();stowTick(dt);};}
/* ================= what you look at =================
   Six times a second the game looks along your aim (updateBpTip, 08) and three.js goes through every piece of every thing on the planet for it: a tenth of a second on a well-built one. For a short
   ray only the things that stand near enough are asked. AIMR: how far a thing may reach from where it stands, generously */
/* a shape of more than a thousand triangles (your rocket's hull: 15,500, twice) is first gone over quickly, straight through its numbers; three.js' own careful test, ten times as slow, then gets only the triangles the ray may touch. The hits are the same.
   AIMQ.on=false switches it off */
var AIMQ={on:true,s:new THREE.Sphere(),r:new THREE.Ray(),m:new THREE.Matrix4(),v:new THREE.Vector3(),h:[]};
{const r0=THREE.Mesh.prototype.raycast;THREE.Mesh.prototype.raycast=function(rc,out){const g=this.geometry,p=g&&g.attributes.position,ix=g&&g.index;
  if(!AIMQ.on||!p||!p.isBufferAttribute||!(p.array instanceof Float32Array)||p.itemSize!==3||(ix?ix.count:p.count)<3000||this.isSkinnedMesh||g.morphAttributes.position||this.material===undefined)return r0.call(this,rc,out);
  const Q=AIMQ,q=Q.r.copy(rc.ray).recast(rc.near);if(!g.boundingSphere)g.computeBoundingSphere();Q.s.copy(g.boundingSphere).applyMatrix4(this.matrixWorld);if(!Q.s.containsPoint(q.origin)&&(!q.intersectSphere(Q.s,Q.v)||q.origin.distanceToSquared(Q.v)>(rc.far-rc.near)**2))return;
  q.copy(rc.ray).applyMatrix4(Q.m.copy(this.matrixWorld).invert());const A=p.array,I=ix&&ix.array,R0=g.drawRange,s=R0.start,c=R0.count,e=Math.min(ix?ix.count:p.count,s+c),{x:ox,y:oy,z:oz}=q.origin,{x:dx,y:dy,z:dz}=q.direction,H=Q.h;H.length=0;
  for(let i=s;i+2<e;i+=3){const a=(I?I[i]:i)*3,b=(I?I[i+1]:i+1)*3,d=(I?I[i+2]:i+2)*3,ax=A[a],ay=A[a+1],az=A[a+2],x1=A[b]-ax,y1=A[b+1]-ay,z1=A[b+2]-az,x2=A[d]-ax,y2=A[d+1]-ay,z2=A[d+2]-az,px=dy*z2-dz*y2,py=dz*x2-dx*z2,pz=dx*y2-dy*x2,D=x1*px+y1*py+z1*pz;
    if(D===0)continue;const f=1/D,tx=ox-ax,ty=oy-ay,tz=oz-az,u=(tx*px+ty*py+tz*pz)*f;if(!(u>=-1e-4&&u<=1.0001))continue;const qx=ty*z1-tz*y1,qy=tz*x1-tx*z1,qz=tx*y1-ty*x1,w=(dx*qx+dy*qy+dz*qz)*f;if(w>=-1e-4&&u+w<=1.0001&&(x2*qx+y2*qy+z2*qz)*f>-1e-3)H.push(i);}
  try{for(const i of H){R0.start=i;R0.count=3;r0.call(this,rc,out);}}finally{R0.start=s;R0.count=c;}};}
var AIMCUT=true;
function aimR(rec){if(!rec)return 60;let r=0;try{r=radRec(rec);}catch(e){}const B=BR[rec.type];return Math.max(18,(r||0)*3+8,B?B[0]*2.5+8:0,(rec.len||0)*2+8);}
/* and the things are asked once: the six or seven questions of one look all use the same ray (AIMM) */
var AIMM={o:new V3(),d:new V3(),far:-1,near:0,t:-1,v:-1,w:-1,m:new Map()};
{const i0=ray.intersectObjects,one=[null];
 /* one group's hits, asked at least 9 m far (the askers' reach goes from 6.5 to 9 m), kept for the rest of this frame */
 const ask=(rc,G)=>{let h=AIMM.m.get(G);if(h)return h;const f=rc.far;rc.far=AIMM.far;try{if(G===groups.items){const Q=[],o=rc.ray.origin;for(const c of G.children){const u=c.userData,p=c.position;if(p.lengthSq()<R*R*.25||u.key==null){Q.push(c);continue;}const d2=p.distanceToSquared(o),q=rc.far+18;if(d2<q*q||d2<(rc.far+aimR(state.items[u.key]))**2)Q.push(c);}h=i0.call(rc,Q,true);}else{one[0]=G;h=i0.call(rc,one,true);}}finally{rc.far=f;}AIMM.m.set(G,h);return h;};
 ray.intersectObjects=function(L,rec,out){if(!AIMCUT||!rec||!(this.far<60)||!Array.isArray(L)||!L.includes(groups.items))return i0.call(this,L,rec,out);
    const M=AIMM,o=this.ray.origin,d=this.ray.direction,t=clock.elapsedTime;
    if(M.t!==t||M.v!==ITMV||M.w!==DMV||M.near!==this.near||M.far<this.far||!M.o.equals(o)||!M.d.equals(d)){M.m.clear();M.o.copy(o);M.d.copy(d);M.far=Math.max(9,this.far);M.near=this.near;M.t=t;M.v=ITMV;M.w=DMV;}
    const H=out||[];for(const G of L){if(G===groups.items||G===groups.walls||G===groups.floors){for(const h of ask(this,G)){if(h.distance>this.far)break;H.push(h);}}else{one[0]=G;for(const h of i0.call(this,one,true))H.push(h);}}if(L.length>1||out)H.sort((a,b)=>a.distance-b.distance);return H;};
 const j0=ray.intersectObject;ray.intersectObject=function(o,rec,out){return o===groups.items?this.intersectObjects([o],rec!==false,out):j0.call(this,o,rec,out);};}

/* ================= things that stand still =================
   three.js works out anew, every frame, where every piece of every thing stands: on a well-built planet a fifth of the frame. While you walk (or look on from the title), a thing none of whose pieces has moved for a second and a
   half is left out, and looked at again twice a second (stlHash: did anything in it move? then it counts as moving again). Whatever is within STL.near m of you is never left out, so what you touch answers at once */
var STL={on:true,near:9,i:0,any:false};
function stlHash(o){let h=0,n=1;o.traverse(q=>{const e=q.matrixWorld.elements;n=n%97+1;h+=(e[0]+e[1]*2.1+e[2]*3.3+e[4]*4.7+e[5]*5.9+e[6]*7.1+e[8]*8.3+e[9]*9.7+e[10]*11.3+e[12]*13.1+e[13]*17.9+e[14]*19.3)*n;});return h;}
const STLG=()=>[groups.items,groups.walls,groups.floors];
function stlThaw(){if(!STL.any)return;STL.any=false;for(const G of STLG()){G.matrixAutoUpdate=true;for(const o of G.children)if(o.userData.stl){o.userData.stl=0;o.matrixWorldAutoUpdate=true;}}if(!FLY.on)scene.matrixAutoUpdate=true;}
function stillTick(){if(!STL.on||(intro?!(intro.menu||intro.land):!fp)||flight||FLY.on||LND.on||LOTCAM.on||window.modelsPending)return stlThaw();
  const GG=STLG();if(!STL.any){STL.any=true;/* the scene and its groups never move themselves; as long as they 'might', everything in them is redone */scene.matrixAutoUpdate=false;for(const G of GG)G.matrixAutoUpdate=false;}
  const total=GG[0].children.length+GG[1].children.length+GG[2].children.length,n=Math.ceil(total/30),p=camera.position;if(!total)return;
  for(let j=0;j<n;j++){let i=STL.i=(STL.i+1)%total,G=GG[0];if(i>=G.children.length){i-=G.children.length;G=GG[1];if(i>=G.children.length){i-=G.children.length;G=GG[2];}}
    const o=G.children[i];if(!o)continue;const U=o.userData;if(stlNear(o,p)){if(U.stl){U.stl=0;o.matrixWorldAutoUpdate=true;}U.stN=0;continue;}
    if(U.stl)o.updateMatrixWorld(true);const h=stlHash(o);if(h!==U.stH){U.stH=h;U.stN=0;if(U.stl){U.stl=0;o.matrixWorldAutoUpdate=true;}continue;}
    U.stN=(U.stN||0)+1;if(U.stN>=3&&!U.stl){U.stl=1;o.matrixWorldAutoUpdate=false;}}}
/* near you? A wall or floor may have its place in one of its pieces */
function stlNear(o,p){const I=state.items[o.userData.key];if(I&&I.type==='wreck')return true;/* your rocket: films move it */let e=o.matrixWorld.elements;if(e[12]*e[12]+e[13]*e[13]+e[14]*e[14]<1){const c=o.children[0];if(!c)return true;e=c.matrixWorld.elements;if(e[12]*e[12]+e[13]*e[13]+e[14]*e[14]<1)return true;}
  const x=e[12]-p.x,y=e[13]-p.y,z=e[14]-p.z,r=STL.near+(o.userData.hzR||0);return x*x+y*y+z*z<r*r;}
{const l0=lightTick;lightTick=function(dt){try{stillTick();}catch(e){if(!STL.err){STL.err=1;STL.on=false;stlThaw();console.error(e);}}return l0(dt);};}
