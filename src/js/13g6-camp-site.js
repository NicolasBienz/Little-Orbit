/* ---------- the mining camp: its site (13g6) ---------- Mining facilities above ground, files 13g6..13g9*. What it is: tools/worlds/mining/PLAN.md. Names start with MC/mc.
   The camp has metres of its own: middle 40 m from the pit's middle, z towards the pit, x to the left when you look at it. mcP(x,z) = a direction there, mcXZ(d) back, mcV(x,z,y) a point.
   Where it stands is saved once a world: state.mine.camp={c,z} (mcSite: level ground, cleared, the landing pad moved into it, the lift at -12, 15); a piece of level ground is added to mine.flats.
   Everything is drawn with Bolon's kit (13n1) by mcMake(x,z,yaw,options,f(K,C)), in full and plain, a step at a time during the flight there (mcWork); solids, floors and the camera's way as on Bolon.
   K.spot(kind,x,y,z,yaw,extra) notes a place people use: MC.sp[kind] = [{p,f,x,z,y}]. Things that move: mcProp + mcPut, a line in MC.anim. */
var MC={on:false,st:null,key:'',g:null,CH:[],ST:[],near:{p:new THREE.Vector3(1e9,0,0),n:-1,L:[]},sp:{},anim:[],props:[],puffs:[],done:false,job:null,F:null,nt:0,t:0,late:[],life:[]},MC_D=40,MC_R0=24.5;
var _mcA=new THREE.Vector3(),_mcB=new THREE.Vector3(),_mcC=new THREE.Vector3();
/* the camp's frame: o up, z towards the pit, x = y × z */
function mcFrame(M){const o=new THREE.Vector3(...M.camp.c),z=new THREE.Vector3(...M.camp.z),x=new THREE.Vector3().crossVectors(o,z).normalize();return{o,x,z};}
/* out: where to put it, or the mine record of a world you're not on */
function mcP(x,z,out){let F=MC.F;if(out&&out.pit){F=mcFrame(out);out=null;}const r=Math.hypot(x,z),v=out||new THREE.Vector3();if(r<1e-6)return v.copy(F.o);const a=r/MINE_R,s=Math.sin(a)/r;return v.copy(F.o).multiplyScalar(Math.cos(a)).addScaledVector(F.x,x*s).addScaledVector(F.z,z*s);}
/* the ground's height at x, z (0 but for the pit's rim) */
const mcH=(x,z)=>mineH(mcP(x,z,_mcC),MC.M);
function mcV(x,z,y=0,out){return mcP(x,z,out).multiplyScalar(MINE_R+y);}
function mcXZ(d,out){const F=MC.F,l=d.length(),c=d.dot(F.o)/l,a=d.dot(F.x)/l,b=d.dot(F.z)/l,s=Math.sqrt(a*a+b*b),k=s>1e-7?Math.atan2(s,c)*MINE_R/s:MINE_R;out=out||[0,0];out[0]=a*k;out[1]=b*k;return out;}
/* ---- finding the place ---- once a world */
function mcSite(st){const M=st&&st.mine;if(!M||!M.pit||M.camp)return false;const keep=R,V=(...a)=>new THREE.Vector3(...a);R=MINE_R;try{
    if(!M.st)Object.defineProperty(M,'st',{value:st,enumerable:false,configurable:true});
    const Q=V(...M.pit.c),e1=V(...M.pit.e1),e2=V(...M.pit.e2),W=st.water=st.water||{v:6,lakes:[],rivers:[]},go=(c,t,r)=>c.clone().multiplyScalar(Math.cos(r/R)).addScaledVector(t,Math.sin(r/R)).normalize();
    const L=V(...(st.landing||M.land)),a0=Math.atan2(L.dot(e2),L.dot(e1)),wild=(k,it)=>/^m\d+$/.test(k)||isWild(it),mine=[];
    for(const[k,it]of Object.entries(st.items))if(!it.lot&&it.p&&it.type!=='wreck'&&!wild(k,it))mine.push([V(...it.p).normalize(),1]);for(const l of Object.values(st.lots||{}))mine.push([V(...l.c).normalize(),(Math.max(l.w,l.h)*T)*.7+3]);
    let best=null;for(let i=0;i<72;i++){const a=a0+(i&1?1:-1)*Math.ceil(i/2)*Math.PI/36,t=e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2,Math.sin(a)),c=go(Q,t,MC_D);let s=Math.ceil(i/2)*.12;
      for(const E of M.exits||[]){const d=c.angleTo(V(...E.c))*R;if(d<36)s+=(37-d)*60;}
      for(const[p,r]of mine){const d=c.angleTo(p)*R-r;if(d<27)s+=80+(27-d)*4;}
      if(W.lakes.length||W.rivers.length){const[u,v]=basisAt(c);for(let x=-26;x<=26;x+=4.3)for(let y=-26;y<=26;y+=4.3)if(x*x+y*y<27*27&&waterDist(c.clone().addScaledVector(u,x/R).addScaledVector(v,y/R).normalize(),W)<1.5)s+=9;}
      if(typeof mnShaftOk==='function'){const zz=Q.clone().addScaledVector(c,-Q.dot(c)).normalize(),xx=V().crossVectors(c,zz),k=Math.hypot(12,15);if(!mnShaftOk(st,c.clone().multiplyScalar(Math.cos(k/R)).addScaledVector(xx,-12/k*Math.sin(k/R)).addScaledVector(zz,15/k*Math.sin(k/R)).normalize()))s+=400;}
      if(!best||s<best.s)best={s,c,a};if(s<.2)break;}
    const c=best.c,z=Q.clone().addScaledVector(c,-Q.dot(c)).normalize();
    /* what's still in the way: a pond is filled in, what somebody built waits in the storage */
    W.lakes=W.lakes.filter(l=>c.angleTo(V(l[0],l[1],l[2]))*R>27+l[3]);{const[u,v]=basisAt(c);W.rivers=W.rivers.filter(rv=>{const one={lakes:[],rivers:[rv]};for(let x=-25;x<=25;x+=2.5)for(let y=-25;y<=25;y+=2.5)if(x*x+y*y<625&&waterDist(c.clone().addScaledVector(u,x/R).addScaledVector(v,y/R).normalize(),one)<1)return false;return true;});}
    st.storage=st.storage||{};for(const[id,l]of Object.entries(st.lots||{}))if(c.angleTo(V(...l.c))*R<25+Math.max(l.w,l.h)*T*.5){for(const k of['walls','floors','items'])for(const[q,r]of Object.entries(st[k]||{}))if(r.lot===id){if(k==='items')st.storage[r.type]=(st.storage[r.type]||0)+1;delete st[k][q];}delete st.lots[id];}
    const oldH=new Map(),ring=[];for(const[k,it]of Object.entries(st.items)){if(it.lot||!it.p)continue;const p=V(...it.p).normalize(),d=c.angleTo(p)*R;if(d>35)continue;if(it.type==='mdrillbox'){it.box=1;continue;}if(d<(it.type==='mrocks'?MC_R0-1:MC_R0+1)&&it.type!=='wreck'){if(!wild(k,it))st.storage[it.type]=(st.storage[it.type]||0)+1;delete st.items[k];}else{const h=mineH(p,M);if(Math.abs((it.y||0)-h)<.8){oldH.set(k,(it.y||0)-h);ring.push([k,p]);}}}
    M.camp={c:c.toArray().map(q=>+q.toFixed(6)),z:z.toArray().map(q=>+q.toFixed(6))};(M.flats=M.flats||[]).push({c:M.camp.c.slice(),r0:MC_R0,r1:33,h:0});MINE_FLD.delete(M);if(MINE_JOB&&MINE_JOB.F.M===M)MINE_JOB=null;
    for(const[k,p]of ring)st.items[k].y=+(mineH(p,M)+oldH.get(k)).toFixed(3);
    const F0=MC.F;MC.F=mcFrame(M);const pad=mcP(0,12).toArray();M.land=pad.slice();st.landing=pad.slice();
    for(const it of Object.values(st.items)){if(it.type==='wreck'){it.p=pad.slice();it.f=basisAt(V(...pad))[0].toArray();}if(it.box){delete it.box;const p=mcP(4.4,14.2);it.p=p.toArray();const f=mcP(0,12).sub(p);f.addScaledVector(p,-f.dot(p)).normalize();it.f=f.toArray();it.y=0;}}
    MC.F=F0;return true;}finally{R=keep;}}
/* called by mnUpgrade (13g1), which then puts the shaft at mcP(-12,15) */
/* nobody builds inside the camp */
function mcTaken(d,r=0){return MC.on&&MC.F.o.angleTo(d)*MINE_R<MC_R0+r;}
{const f0=freeOk;freeOk=function(dir,r,skip){return!mcTaken(dir,-.5)&&f0(dir,r,skip);};const l0=lotValid;lotValid=function(rec,skip){return!(MC.on&&mcTaken(_mcA.set(...rec.c).normalize(),Math.max(rec.w,rec.h)*T*.6))&&l0(rec,skip);};}
/* ---- building ---- */
function mcG(){if(!MC.g){MC.g=new THREE.Group();MC.g.name='camp';MC.g.visible=false;scene.add(MC.g);}return MC.g;}
function mcLocal(x,z,yaw=0){const o=mcP(x,z),a=mcP(x,z+.5).sub(o),zz=a.addScaledVector(o,-a.dot(o)).normalize(),xx=new THREE.Vector3().crossVectors(o,zz).normalize(),c=Math.cos(yaw),s=Math.sin(yaw);return{o,x:xx.clone().multiplyScalar(c).addScaledVector(zz,-s),z:zz.clone().multiplyScalar(c).addScaledVector(xx,s)};}
/* how a house at x, z looks at the middle of the square */const mcFace=(x,z)=>Math.atan2(-x,-z);
function*mcMake(x,z,yaw,o,f){const C=bolChunk({x,z,...o}),F=mcLocal(x,z,yaw);for(const lo of[0,1]){if(lo&&o.nolo)continue;const K=bkExt(atlBuild(0,0,0,0,(o.seed||7)+x*3+z*7,{frame:F,r0:MINE_R,buf:lo?C.l:C.a,lo:!!lo,st:MC.ST,nosolid:!!lo||!!o.nosolid}),C);
    K.spot=(k,x,y,z,a=0,e={})=>{if(lo)return null;const p=K.wp(x,y,z),f=K.wp(x+Math.sin(a)*.3,y,z+Math.cos(a)*.3).sub(p).normalize(),q=mcXZ(p),q2=mcXZ(p.clone().addScaledVector(f,.3)),s={k,p,f,x:q[0],z:q[1],y:p.length()-MINE_R,a:Math.atan2(q2[0]-q[0],q2[1]-q[1]),h:o.id,...e};(MC.sp[k]=MC.sp[k]||[]).push(s);return s;};
    const r=f(K,C);if(r&&r.next)yield*r;yield;}yield*mcFlush(C);return C;}
function*mcFlush(C){const g=mcG(),mk=(b,m)=>{const G=b.geo();if(!G)return null;const o=new THREE.Mesh(G,m);o.raycast=()=>{};o.matrixAutoUpdate=false;o.receiveShadow=true;o.castShadow=false;o.userData.lsw=LIT.sw;o.visible=false;g.add(o);return o;};
  C.ma=mk(C.a,bkMat());yield;C.mi=mk(C.i,bkMat());yield;C.mg=mk(C.g,bkGlass());if(C.mg){C.mg.renderOrder=2;C.mg.receiveShadow=false;}C.ml=mk(C.l,bkMat());if(C.ml&&!C.nosh){C.ms=new THREE.Mesh(C.ml.geometry,bkMat());C.ms.raycast=()=>{};C.ms.matrixAutoUpdate=false;C.ms.castShadow=true;C.ms.userData.lsw=LIT.sw;C.ms.layers.set(2);sun.shadow.camera.layers.enable(2);g.add(C.ms);}
  const bs=(C.ma||C.ml||C.mi)?.geometry.boundingSphere;if(bs){C.c=bs.center.clone();C.r=bs.radius;}else{C.c=new THREE.Vector3();C.r=0;}C.tri=[C.a.k/3,C.i.k/3,C.g.k/3,C.l.k/3].map(Math.round);C.a=C.i=C.g=C.l=null;MC.CH.push(C);yield;}
/* what you could see from here */
function mcCull(){const c=camera.position,cl=c.length(),q=SET.gfx,k=q==='low'?.62:q==='medium'?1:1.35,ha=Math.acos(Math.min(1,MINE_R/Math.max(MINE_R+.01,cl)));
  for(const C of MC.CH){const d=c.distanceTo(C.c)-C.r,vis=!MW.inT&&c.angleTo(C.c)<ha+Math.acos(MINE_R/(MINE_R+(C.top||10)))+C.r/MINE_R+.05,near=vis&&d<(C.nr||26)*k;if(C.ma)C.ma.visible=near||vis&&!C.ml&&!C.nolo;if(C.ml)C.ml.visible=vis&&!near;if(C.mi)C.mi.visible=vis&&d<(C.ni||9)*k;if(C.mg)C.mg.visible=near;if(C.ms)C.ms.visible=vis&&d<60;C.near=near;}
  for(const m of MC.props){const d=c.distanceTo(m.position);m.visible=!MW.inT&&!m.userData.off&&d<(m.userData.far||60)*k;}}
/* a thing that moves, built round its own origin */
function mcProp(f,o){return bolProp(f,o);}
function mcPut(m,x,z,y=0,yaw=0,far=60){const F=mcLocal(x,z,yaw);m.position.copy(F.o).multiplyScalar(MINE_R+y);m.quaternion.setFromRotationMatrix(_mcM4.makeBasis(F.x,F.o,F.z));m.userData.q0=m.quaternion.clone();m.userData.far=far;if(!m.parent)mcG().add(m);if(!MC.props.includes(m))MC.props.push(m);m.traverse(q=>{q.userData.lsw=LIT.sw;});return m;}
const _mcM4=new THREE.Matrix4();
/* smoke, steam: from a point (world), n puffs */
function mcPuff(p,o={}){const q={p,n:6,r:.5,h:4,c:[.86,.86,.86],on:1,sp:.16,...o};MC.puffs.push(q);return q;}
var MC_PF=null;
function mcPuffTick(t,dt){const c=camera.position;if(!MC_PF){const g=new THREE.IcosahedronGeometry(1,2),m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.62,depthWrite:false});m.envMapIntensity=.7;m.userData.envSet=1;MC_PF=new THREE.InstancedMesh(g,m,120);MC_PF.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(360).fill(1),3);MC_PF.frustumCulled=false;MC_PF.raycast=()=>{};MC_PF.userData.lsw=LIT.sw;MC_PF.renderOrder=3;mcG().add(MC_PF);}
  let n=0;const u=_mcA,s=_mcB;if(!MW.inT)for(const q of MC.puffs){q.k=q.k==null?q.on:q.k+(q.on-q.k)*Math.min(1,dt*.7);if(q.k<.03||q.p.distanceTo(c)>90)continue;u.copy(q.p).normalize();s.crossVectors(u,_mcC.set(.3,.9,.2)).normalize();for(let i=0;i<q.n&&n<120;i++){const a=(t*q.sp+i/q.n+q.p.x)%1,b=(a+1)%1,r=q.r*(.35+1.25*b)*q.k*(b>.7?(1-b)/.3:1)*Math.min(1,b*7+.2);if(r<.02)continue;
      const e=MC_PF.instanceMatrix.array,k=n*16,w=b*b*q.h*.35+.12*Math.sin(t*1.1+i*2);e[k]=r;e[k+5]=r;e[k+10]=r;e[k+1]=e[k+2]=e[k+3]=e[k+4]=e[k+6]=e[k+7]=e[k+8]=e[k+9]=e[k+11]=0;e[k+12]=q.p.x+u.x*b*q.h+s.x*w;e[k+13]=q.p.y+u.y*b*q.h+s.y*w;e[k+14]=q.p.z+u.z*b*q.h+s.z*w;e[k+15]=1;const f=MC_PF.instanceColor.array,g=1-.25*b;f[n*3]=q.c[0]*g;f[n*3+1]=q.c[1]*g;f[n*3+2]=q.c[2]*g;n++;}}
  MC_PF.count=n;MC_PF.visible=n>0;MC_PF.instanceMatrix.needsUpdate=true;MC_PF.instanceColor.needsUpdate=true;}
/* ---- walking about in it ---- */
function mcHere(p){const N=MC.near;if(N.p.distanceToSquared(p)>9||N.n!==MC.ST.length){N.p.copy(p);N.n=MC.ST.length;N.L=atlNear(p,12,MC.ST);}return N.L;}
const mcIn=y=>MC.on&&MC.done&&y>-14&&y<60;
{const g0=fpGround;fpGround=function(d,y=Infinity,tol=.42){const h=g0(d,y,tol);if(!mcIn(y))return h;const L=mcHere(_mcA.copy(d).multiplyScalar(R+y));return L.length?Math.max(h,bkFloor(d,y,L,tol+.05)):h;};}
{const c0=cavePen;cavePen=function(d,y){if(y==null||!mcIn(y))return c0(d,y);const L=mcHere(_mcA.copy(d).multiplyScalar((R+y)/d.length()));return Math.max(c0(d,y),L.length?bkPen(d,y,L):0);};}
{const r0=fpRise;fpRise=function(dy){if(dy>0&&MC.on&&fp.vy>0&&!fp.wr&&mcIn(fp.y)){const h=fp.y+1.66,c=bkCeil(fp.p,h,mcHere(_mcA.copy(fp.p).multiplyScalar(R+fp.y)));if(c<h+dy){dy=Math.max(0,c-h-.01);fp.vy=0;}}r0(dy);};}
function mcRay(o,dir,len){const L=mcHere(o);return L.length?bkRay(o,dir,len,L):Infinity;}
/* ---- lamps ---- the nearest ones join the fixed pool (13e) */
{const p0=potLamps;potLamps=function(cp,list){p0(cp,list);if(!MC.on||MW.inT)return;for(const C of MC.CH)for(const p of C.lamps){const k=p.in?Math.max(.85,MC.nt):MC.nt;if(k<.03)continue;const d=p.distanceTo(cp);if(d>(p.in?14:36))continue;const o=p._L||(p._L={w:p,d:0,L:[p.col||0xffc98a,3,10,p.fire?1:0],k:'mc'+(MC.lk=(MC.lk||0)+1)});o.d=p.in?d*.8:d;o.L[1]=(p.pw||(p.in?4:3.2))*k;list.push(o);}};}
/* ---- every frame ---- */
function mcEnter(on){mcG().visible=on;if(!on){MC.near.n=-1;for(const f of MC.late)f(false);return;}
  const key=state.mine.camp.c.join();if(MC.key!==key){/* another world's camp stood somewhere else */if(MC.key)mcClear();MC.key=key;}MC.M=state.mine;MC.F=mcFrame(MC.M);if(!LND.on)mcWork();for(const f of MC.late)f(true);}
function mcClear(){if(MC.g){MC.g.traverse(o=>{if(o.geometry&&o!==MC_PF&&!MC.keep.includes(o))o.geometry.dispose();});MC.g.clear();if(MC_PF)MC.g.add(MC_PF);for(const o of MC.keep)MC.g.add(o);}MC.CH=[];MC.ST=[];MC.sp={};MC.anim=[];MC.props=[];MC.puffs=[];MC.done=false;MC.job=null;MC.near.n=-1;for(const f of MC.wipe||[])f();}
var MC_BUILD=[];/* what the later files add: generators, in order */
function mcWork(ms){if(MC.done)return true;const J=MC.job||(MC.job=(function*(){mineN3();yield;bkAtlas();yield;for(const f of MC_BUILD)yield*f();})());const t=performance.now();while(ms==null||performance.now()-t<ms)if(J.next().done){MC.done=true;mcG().updateMatrixWorld(true);if(ms!=null)gpuAsk(mcG());break;}return MC.done;}
/* during the flight there, and at the landing (13p) */
function mcAhead(st,ms){const M=st&&st.mine;if(!M||!M.camp)return true;const key=M.camp.c.join();if(MC.key!==key){if(MC.key)mcClear();MC.key=key;}MC.M=M;MC.F=mcFrame(M);return mcWork(ms);}
{const w0=worldWork;worldWork=function(id,st,ms){const a=w0(id,st,ms);return id==='mining'?a&&mcAhead(st,ms):a;};}
function mcTick(dt){const on=!!(state&&state.mine&&state.mine.camp);if(on!==MC.on||on&&MC.st!==state){MC.on=on;MC.st=on?state:null;mcEnter(on);}
  if(!on){if(typeof flight!=='undefined'&&flight&&flight.dest==='mining'&&flight.dst&&flight.dst.mine&&MINE_JOB&&MINE_JOB.geos)mcAhead(flight.dst,5);return;}
  if(!MC.done)return;const t=performance.now()/1000;MC.t=t;MC.nt=bolNight();{const U=bkMat().userData.U;U.uBT.value=t%5000;U.uNt.value=MC.nt;}mcCull();mcPuffTick(t,dt);if(!MW.inT)for(const f of MC.anim)f(t,dt);for(const f of MC.life)f(dt,t);}
{const t0=mineTick;let bad=0;mineTick=function(dt){t0(dt);try{mcTick(dt);}catch(e){if(!bad){bad=1;console.error('camp',e);}}};}
/* the pictures on its signs go on the kit's sheet once every file has run */
var MC_ART=[];Promise.resolve().then(()=>{BK_ART.push(...MC_ART);});
