/* ---------- the picture never stops for something new (13pc) ----------
   A new shader keeps the graphics driver busy for 50 to 500 ms (Windows: every one goes through Direct3D's own compiler) and whoever draws with it before it's finished waits for it, the whole game with him. A planet you haven't
   seen yet has dozens of them, the monsters, shops and lamps on it more; one you've seen finds them in the driver's store on the disk. That was the stop at a first landing. 13pa asks for what's coming; for all the rest:
   · SMO: while the world, the cockpit, your hands and the maps are drawn, a thing whose shader isn't finished is left out until it is (the driver works beside the game), and only SMO.max new shaders are put together and SMO.look
     finished ones looked at in one frame (a few ms each). What was in the picture a moment ago never disappears: for that one the game does wait, as before. SMO.late = how many were left out of the last frame: the landing (13p)
     opens its door only when it's 0. Pictures made once and kept (icons, far copies, reflections, the monster's iris) wait as they always did: rehearse those with smoDry, ask for their materials (gpuAsk) in good time, or draw with smoTry until it says true.
     So: whatever a new thing is, it can't stop the game any more, but it comes into view late unless somebody asked for it in time.
   · smoDry(f): a rehearsal: f draws, but only the shaders it needs are asked for, nothing waits, and they're kept for good. smoPrep: the rehearsals for a planet, when you launch (prepJob).
   · Shadows: three.js uses one material for all of them and takes its shader from whichever thing comes first (its side, its picture), so another one could turn up at any moment. The picture only matters where it cuts holes
     (alphaTest): otherwise it's left out, and the few that remain are made behind the title (smoDepth).
   · Whole numbers in a shape's corners (bones, kinds of material) make Direct3D build half of a shader again, in the middle of the first drawing with it: they're kept as ordinary numbers (smoFloat).
   · Saves: in the Windows app each one waits until it's really on the disk, and a landing makes twenty. The profile and the worlds are written one a frame, a later one of the same takes the place of the one that waits (SVQ);
     everything at once when the page is left, hidden or somebody reads the files themselves (STORE.raw). */
var SMO={ok:true,on:false,t:0,dt:16,max:2,look:3,in:0,own:0,can:0,force:0,dry:0,f:50,fc:0,made:0,looked:0,late:0,n:0,OFF:{late:1},seen:new Uint32Array(1<<20),d:{}};
/* ---- shaders: asked whether they're finished before anything else is asked of them ---- */
function smoProg(p){const u=p.getUniforms,a=p.getAttributes;let no=0;
  p.getUniforms=function(){if(SMO.dry){if(!p.isReady())throw SMO.OFF;}else if(SMO.can&&!SMO.force){if(no===SMO.f)throw SMO.OFF;if(SMO.looked>=SMO.look||!p.isReady()){no=SMO.f;throw SMO.OFF;}SMO.looked++;}p.getUniforms=u;p.getAttributes=a;return u.call(p);};
  p.getAttributes=function(){p.getUniforms();return a.call(p);};
  /* made in a rehearsal, or thrown away and made again by three.js at every reflection: kept */if(SMO.dry||/^PMREM/.test(p.name))p.usedTimes++;}
function smoHook(){const L=renderer.info.programs;if(!L||L._smo)return;L._smo=1;const p0=L.push;L.push=function(...A){for(const p of A)smoProg(p);SMO.made+=A.length;return p0.apply(this,A);};}
smoHook();
/* a new one is put together: not more than a few a frame (this is where three.js begins one) */
THREE.Material.prototype.onBuild=function(o,q,r){if(r===renderer&&SMO.can&&!SMO.force&&SMO.made>=SMO.max){r.properties.get(this).__version=-1;throw SMO.OFF;}};
/* ---- drawing a thing ---- */
{const r0=renderer.renderBufferDirect,FULL=(1<<20)-1;
renderer.renderBufferDirect=function(cam,sc,g,m,o,gr){
  if(sc===null&&m.isMeshDepthMaterial&&!(m.alphaTest>0)){if(m.map)m.map=null;if(m.alphaMap)m.alphaMap=null;}
  if(SMO.dry){try{r0.call(this,cam,sc,g,m,o,gr);}catch(e){if(e!==SMO.OFF)throw e;}return;}
  if(!SMO.in||SMO.can||sc!==null&&sc!==scene&&sc!==vmScene&&sc!==riScene&&!SMO.own)return r0.call(this,cam,sc,g,m,o,gr);
  SMO.can=1;const S=SMO.seen,P=o.parent,D=P?P.isLOD?P:P.parent&&P.parent.isLOD?P.parent:null:null;/* the same thing seen from nearer or farther is still the same thing */
  try{r0.call(this,cam,sc,g,m,o,gr);if(sc){S[o.id&FULL]=SMO.f;if(D)S[D.id&FULL]=SMO.f;}}
  catch(e){if(e!==SMO.OFF)throw e;
    if(sc&&(SMO.f-S[o.id&FULL]<30||D&&SMO.f-S[D.id&FULL]<30)){SMO.force=1;try{r0.call(this,cam,sc,g,m,o,gr);SMO.seen[o.id&FULL]=SMO.f;}finally{SMO.force=0;}}else SMO.n++;}
  finally{SMO.can=0;}};}
/* a picture of its own that can wait (a measurement, an effect that isn't on yet): f draws it; false: its shader isn't finished, nothing was drawn, ask again next frame */
function smoTry(f){const a=SMO.in,b=SMO.own,n=SMO.n;SMO.in=SMO.own=1;try{f();}finally{SMO.in=a;SMO.own=b;}const ok=SMO.n===n;SMO.n=n;return ok;}
/* once a frame (from landTick) */
function smoTick(){const t=performance.now();SMO.dt=Math.min(100,t-SMO.t);SMO.t=t;SMO.f++;SMO.made=SMO.looked=0;SMO.late=SMO.n;SMO.n=0;SMO.on=SMO.ok&&(!intro||TRD.ready)/* at the start everything is made ready behind the title */;smoHook();if(!SMO.dbg){SMO.dbg=1;/* asking the driver for its complaints about each shader holds the game up four times; there are none */renderer.debug.checkShaderErrors=!!window.__t;}}
{const l0=landTick;landTick=function(dt){smoTick();svqTick();if(roofWork)roofWork();if(CRK.jobs&&CRK.jobs.size)CRK.work(intro?12:3);return l0(dt);};}
/* the pictures that are drawn anew every frame (or every few) */
{const inn=f=>function(){const a=SMO.in;SMO.in=SMO.on?1:0;try{return f.apply(this,arguments);}finally{SMO.in=a;}},c0=composer.render;composer.render=inn(function(){if(SMO.fc===SMO.f)smoTick();SMO.fc=SMO.f;return c0.apply(composer,arguments);});
  riPass=inn(riPass);vmRenderPass=inn(vmRenderPass);renderMap=inn(renderMap);invMapPic=inn(invMapPic);mirrorTick=inn(mirrorTick);}
/* nothing is missing in the picture, nothing on its way to the card */
const smoCalm=()=>!SMO.late&&!gpuLeft()&&!roofBusy();
/* ---- rehearsals ---- */
/* a material thrown away afterwards would take the number of its shader's text with it, and the next one like it would count as new: it stays */
function smoDry(f){const d=SMO.dry,t=renderer.getRenderTarget(),M=THREE.Material.prototype,x=M.dispose;SMO.dry=1;M.dispose=function(){};try{return f();}catch(e){console.warn('rehearsal',e);}finally{SMO.dry=d;M.dispose=x;renderer.setRenderTarget(t);}}
function*smoPrep(id){const once=(k,f)=>{if(SMO.d[k])return;SMO.d[k]=1;smoDry(f);};
  once('depth',smoDepth);yield;
  /* the reflections in machines and pipes (12zs), made when the first one is */if(!MACH.metal){once('metal',()=>{machMetal();MACH.metal=null;});yield;}
  if(id==='maze'||id==='sparta'){if(!BE_TX)once('iris',()=>beIris().dispose());yield;}
  if(id==='atlantis'&&!SEA_BK){once('sea',()=>{const c=()=>{const q=document.createElement('canvas');q.width=q.height=4;q.close=()=>{};return q;},K={J:{w:4,h:4,k:1},w:4,h:4,cb:c(),db:c()};seaPics(K)();K.map.dispose();K.R.dispose();});yield;}
  /* the story book that opens at the first arrival on Lumbra */if(id==='magic'){const P=magPro();if(!P.st&&!P.met)yield*bkSoon();}else if(MBK.s&&!MBK.on)bkFree();
  /* the dust of the landing (13p), drawn for a moment while there's nothing of it to see */if(rkInside&&!LND.on&&!SMO.d.dust){SMO.d.dust=1;landDust();LND.U.uK.value=-1;LND.warm=30;}}
/* ---- Lumbra's story book (13of) ----
   Some forty papers are drawn and cut out for it, a second's work, and its shaders are its own. bkSoon: made on the way there, one paper a frame (each is a texture without a picture until its turn comes), then its shaders are
   asked for. bkBuild, when the story begins, finds it finished, or makes what's left at once. */
var BKJ=null;
{const c0=bkCut,b0=bkBuild,f0=bkFree;
 bkCut=function(w,h,f,ed){if(!BKJ)return c0(w,h,f,ed);const t=new THREE.CanvasTexture(null);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;BKJ.push(()=>{t.image=c0(w,h,f,ed).image;t.needsUpdate=true;renderer.initTexture(t);});return t;};
 bkBuild=function(){if(!BKJ||!MBK.s)return b0();const J=BKJ;BKJ=null;for(const j of J)j();};
 bkFree=function(){BKJ=null;f0();};
 /* all of it in view once: every paper up, a page turning, the torn one */
 const all=()=>{const c=MBK.c,T=MBK.tn,L=[],cl=renderer.clear,map=(a,b)=>{T.a.material.map=a;T.b.material.map=b;T.a.material.needsUpdate=T.b.material.needsUpdate=true;};for(const s of MBK.SP)for(const l of s.L)L.push(l.g);const show=v=>{for(const g of L)g.visible=v;T.visible=v;};
  c.position.set(0,7,9);c.up.set(0,1,0);c.lookAt(0,0,0);c.fov=70;/* the picture on the page stays */renderer.clear=()=>{};try{show(true);map(MBK.SP[0].tr,MBK.SP[1].tl);bkSet(0,6);bookPass();show(false);map(null,null);bkSet(0,0);bookPass();}finally{renderer.clear=cl;}};
 var bkSoon=function*(){if(MBK.s)return;const J=BKJ=[];b0();yield;while(BKJ===J&&J.length){J.shift()();yield;}if(BKJ!==J)return;const n=renderer.info.programs.length;smoDry(all);/* their numbers are asked for when they're finished (gpuTick, 13pa) */for(const p of renderer.info.programs.slice(n))if(!GQ.sp.has(p)){GQ.sp.add(p);GQ.w.push(p);}};}
/* ---- the other players' places in the city (13cp1) ----
   A plan needs to know how much room each thing takes, and that's measured on the thing itself (footBox, 12w): made for it once, some of them a tenth of a second long. footSlice(f, ms): f goes on until the time is up and a thing
   comes that nobody has measured yet, then stops; the next time it starts again from the beginning, with all that's been measured already. True: f got to its end. nplWork: the places round the landing, while you fly there */
var FSL={on:0,n:0,end:0,STOP:{},by:new WeakMap(),st:null,L:null};
{const f0=footBox;footBox=function(rec){if(FSL.on){const d=ITEM_BY[rec.type];if(d&&!d.stretch&&!FOOT_C[d.sty?rec.type+'|'+styKey(rec):rec.type]){if(FSL.n&&performance.now()>FSL.end||!styReady({...rec,sz:1},1))throw FSL.STOP;FSL.n++;}}return f0(rec);};}
function footSlice(f,ms=3,key=FSL){const n=(FSL.by.get(key)||0)+1;/* something can't be measured yet (its model isn't there): all at once then */if(n>500){FSL.by.delete(key);f();return true;}FSL.by.set(key,n);FSL.on=1;FSL.n=0;FSL.end=performance.now()+ms;try{f();FSL.by.delete(key);return true;}catch(e){if(e===FSL.STOP)return false;FSL.by.delete(key);throw e;}finally{FSL.on=0;}}
function nplWork(st,ms){if(!st||!st.npl||!st.lots||NPL.off)return true;if(FSL.st!==st){FSL.st=st;FSL.t=0;try{FSL.L=NPL.first(st);}catch(e){FSL.L=[];}}
  if(!FSL.L.length||++FSL.t>1500)return true;try{if(miniCtx(st,[],()=>NPL.soon(FSL.L[0],ms)))FSL.L.shift();}catch(e){console.warn('player place',e);FSL.L.shift();}return!FSL.L.length;}
/* ---- numbers of a shape's corners as Direct3D likes them ---- */
function smoFloat(a){const il=a&&a.isInterleavedBufferAttribute,A=a&&(il?a.data&&a.data.array:a.array);if(!A||a.normalized||A instanceof Float32Array||A instanceof Float64Array||a.isInstancedBufferAttribute||il&&a.data.isInstancedInterleavedBuffer||a.gpuType===THREE.IntType||a.isFloat16BufferAttribute)return a;
  const n=a.itemSize,c=a.count;let F;if(!il&&A.length===n*c)F=new Float32Array(A);else{F=new Float32Array(n*c);const G=['getX','getY','getZ','getW'];for(let k=0;k<n;k++){const f=G[k];for(let i=0;i<c;i++)F[i*n+k]=a[f](i);}}const b=new THREE.BufferAttribute(F,n);b.name=a.name;b.usage=a.usage;return b;}
{const s0=THREE.BufferGeometry.prototype.setAttribute;THREE.BufferGeometry.prototype.setAttribute=function(k,a){return s0.call(this,k,smoFloat(a));};}
/* a copy of a ready-made shape (a ring, a ball, a bent tube): three.js builds the standard one first, only to throw it away. Merging a street of them took five times as long as it had to */
{const c0=THREE.BufferGeometry.prototype.clone;THREE.BufferGeometry.prototype.clone=function(){if(!this.parameters||this.isInstancedBufferGeometry)return c0.call(this);const g=new THREE.BufferGeometry().copy(this);g.type=this.type;g.parameters={...this.parameters};return g;};}
/* ---- the shadows' few shaders, for every kind of thing (13pa: gpuDepth) ---- */
function smoDepth(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(9),3));const m=new THREE.MeshBasicMaterial(),L=[new THREE.Mesh(g,m)],a=new THREE.InstancedMesh(g,m,1),b=new THREE.InstancedMesh(g,m,1),s=new THREE.SkinnedMesh(g,m);
  b.setColorAt(0,new THREE.Color(1,1,1));L.push(a,b,s);for(const o of L)for(const side of[THREE.FrontSide,THREE.BackSide,THREE.DoubleSide])GQ.m.push([o,gpuDepth({shadowSide:side,alphaTest:0}),false]);}
/* ---- saves, one a frame ---- */
var SVQ={on:true,m:new Map(),re:/^neon-orbit-(profile|(?!berg)[a-z]+-v\d+)$/,t:0};
/* what the disk had no room for stays in the queue (reading finds it there) and is tried again a few seconds later */function svqFlush(n=1e9){const M=SVQ.m,no=[];for(const[k,e]of[...M]){if(n--<=0)break;M.delete(k);const c=CREATIVE,l=STORE.lock;CREATIVE=e.c;STORE.lock=false;try{if(SVQ.put(k,e.t,e.q)===false)no.push([k,e]);}finally{CREATIVE=c;STORE.lock=l;}}for(const[k,e]of no)if(!M.has(k))M.set(k,e);if(no.length)SVQ.no=performance.now()+6000;}
function svqTick(){if(SVQ.m.size&&!(performance.now()<SVQ.no))svqFlush(1);}
{const S=STORE,p0=S.put,t0=S.text,d0=S.del,k0=S.keys,B=S.raw,all=()=>svqFlush();SVQ.put=p0;
  S.put=function(k,t,quiet){if(S.lock||!SVQ.on||document.hidden||!SVQ.re.test(k)){if(SVQ.m.has(k))all();return p0(k,t,quiet);}
    const e=SVQ.m.get(k);if(e&&e.c!==CREATIVE)all();if(SVQ.m.has(k)){e.t=t;e.q=quiet;return true;}SVQ.m.set(k,{t,q:quiet,c:CREATIVE});clearTimeout(SVQ.t);SVQ.t=setTimeout(()=>{/* frames still come: one of them has written it, or will */if(performance.now()-SMO.t>400)all();},600);return true;};
  S.text=k=>{const e=SVQ.m.get(k);if(e){if(e.c===CREATIVE)return e.t;all();}return t0(k);};S.del=k=>{SVQ.m.delete(k);d0(k);};S.keys=()=>{all();return k0();};
  Object.defineProperty(S,'raw',{get(){all();return B;},configurable:true});
  addEventListener('pagehide',all);addEventListener('beforeunload',all);document.addEventListener('visibilitychange',()=>{if(document.hidden)all();});}
