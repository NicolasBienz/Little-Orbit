/* ---------- The Maze (13h): a story world of its own (WORLDS.maze, id 'maze', the outermost orbit) ----------
   It used to share War Zone with Sparta. A visit is a state with st.maze; mazeState holds the one hanging in the sky, which is the
   one you land on (arrive in 14 marks it used), and after that the next one is new (mazeNew).
   The planet is 200 m. Its surface is cut into a cube-sphere grid (6 faces × MZ_N² cells, tan-warped so cells are about
   the same size everywhere, ~5.6 m); a seeded depth-first walk carves the passages, ~9% more walls are knocked out for loops,
   and rooms are opened: the landing clearing (Sparta's safe plaza, monsters never enter it), the Heart of the Maze at the
   far side (a chest of gold and crystals), a few small halls, and the Red Monster's hall a quarter of the way round
   (13i: left out of the walk, opened with two doors, walls BOSS_WALL tall; monsters keep out of it, mzNoGo). Walls are MZ_H tall stone (instanced boxes in chunks, with
   pillars at the joints); fpBlocked is wrapped with mazePen (walls of the cell you're in and its corner pillars) and the
   camera raycasts the wall chunks (05).
   The purple monsters (models/monster.glb, blender/purple_monster: skinned, with Idle/Walk/Crawl/Sting/Bite/Jump/JumpBite)
   live here: some prowl the corridors, some cling to the walls (Crawl, belly to the stone) and drop on you. They wander
   cell to cell, chase you along the maze (breadth-first path) when you come near, bite or sting when they reach you
   (you're knocked back), and leap at you with a mid-air bite down a straight corridor. Meditating makes them lose interest
   (playerIgnored). The water shot hits them (ENEMIES): 6 hits; they roll over and sink, and another turns up later. Only
   monsters within MZ_VIEW metres are in the scene and animated. */
var MZ_N=28,MZ_H=8,MZ_T=.9,MZ_MS=2.6,MZ_VIEW=58,MZ_SAFE=17,MZ_N_MON=88,MZ_N_WALL=28;
var MZ={on:false,st:null,g:new THREE.Group(),wg:new THREE.Group(),chunks:[],open:null,cellsN:0,mons:[],respawn:[],inSafe:null,hitT:0,chest:false,lastBuild:null};scene.add(MZ.g,MZ.wg);
const MZ_FACES=[[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]].map(a=>a.map(v=>new THREE.Vector3(...v)));
function mzGridDir(f,a,b,out){const F=MZ_FACES[f],u=Math.tan(a*Math.PI/4),v=Math.tan(b*Math.PI/4);return(out||new THREE.Vector3()).copy(F[0]).addScaledVector(F[1],u).addScaledVector(F[2],v).normalize();}
function mzCellDir(c,out){const N=MZ_N,f=Math.floor(c/(N*N)),r=c%(N*N),i=Math.floor(r/N),j=r%N;return mzGridDir(f,(i+.5)/N*2-1,(j+.5)/N*2-1,out);}
function mzCellOf(d){const ax=Math.abs(d.x),ay=Math.abs(d.y),az=Math.abs(d.z);let f;if(ax>=ay&&ax>=az)f=d.x>0?0:1;else if(ay>=az)f=d.y>0?2:3;else f=d.z>0?4:5;
  const F=MZ_FACES[f],dn=d.dot(F[0]),u=d.dot(F[1])/dn,v=d.dot(F[2])/dn,N=MZ_N;
  const i=Math.min(N-1,Math.max(0,Math.floor((Math.atan(u)*4/Math.PI+1)/2*N))),j=Math.min(N-1,Math.max(0,Math.floor((Math.atan(v)*4/Math.PI+1)/2*N)));return f*N*N+i*N+j;}
/* the grid: neighbours by side (0 +i, 1 -i, 2 +j, 3 -j) and the two corners of each side */
var MZG=null;
function mzGrid(){if(MZG)return MZG;const N=MZ_N,C=6*N*N,nb=new Int32Array(C*4),cor=[];const q=new THREE.Vector3();
  for(let c=0;c<C;c++){const f=Math.floor(c/(N*N)),r=c%(N*N),i=Math.floor(r/N),j=r%N;
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([di,dj],s)=>{mzGridDir(f,(i+.5+di)/N*2-1,(j+.5+dj)/N*2-1,q);nb[c*4+s]=mzCellOf(q);
      const k=s===0?[[i+1,j],[i+1,j+1]]:s===1?[[i,j],[i,j+1]]:s===2?[[i,j+1],[i+1,j+1]]:[[i,j],[i+1,j]];
      cor[c*4+s]=k.map(([a,b])=>mzGridDir(f,a/N*2-1,b/N*2-1));});}
  MZG={N,C,nb,cor};return MZG;}
const mzSideTo=(c,n)=>{const G=mzGrid();for(let s=0;s<4;s++)if(G.nb[c*4+s]===n)return s;return -1;};
const mzEdge=(a,b)=>a<b?a+'|'+b:b+'|'+a;
/* a seeded random */
function mzRand(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
/* the maze itself, rebuilt from the seed: the set of open edges */
function mzCarve(st){const G=mzGrid(),rnd=mzRand(st.mazeSeed),open=new Set(),seen=new Uint8Array(G.C);
  /* the Red Monster's hall (13i): its cells stay out of the walk (the maze goes round it), then it's opened up with two doors */
  const bossC=st.mzBoss?new THREE.Vector3(...st.mzBoss):null,boss=new Set();
  if(bossC)for(let c=0;c<G.C;c++)if(mzCellDir(c,_mzV).angleTo(bossC)*100<BOSS_ROOM){boss.add(c);seen[c]=1;}
  let s0=Math.floor(rnd()*G.C);while(seen[s0])s0=(s0+1)%G.C;
  const stack=[s0];seen[s0]=1;
  while(stack.length){const c=stack[stack.length-1],opts=[];for(let s=0;s<4;s++){const n=G.nb[c*4+s];if(!seen[n])opts.push(n);}
    if(!opts.length){stack.pop();continue;}const n=opts[Math.floor(rnd()*opts.length)];open.add(mzEdge(c,n));seen[n]=1;stack.push(n);}
  for(let c=0;c<G.C;c++)for(let s=0;s<4;s++){const n=G.nb[c*4+s];if(n>c&&!open.has(mzEdge(c,n))&&!boss.has(c)&&!boss.has(n)&&rnd()<.09)open.add(mzEdge(c,n));}
  /* rooms: every edge between cells inside one is open */
  const room=(d,r)=>{const cs=[];for(let c=0;c<G.C;c++)if(mzCellDir(c,_mzV).angleTo(d)*100<r)cs.push(c);const set=new Set(cs);for(const c of cs)for(let s=0;s<4;s++){const n=G.nb[c*4+s];if(set.has(n))open.add(mzEdge(c,n));}return set;};
  const land=new THREE.Vector3(...st.landing),heart=new THREE.Vector3(...st.mzHeart);
  const safe=room(land,MZ_SAFE);room(heart,9);for(const h of st.mzHalls||[])room(new THREE.Vector3(...h),7.5);
  let doors=[];if(bossC){room(bossC,BOSS_ROOM);
    /* the doors: the side facing the landing (he faces it) and the far side */
    const f=land.clone().addScaledVector(bossC,-land.dot(bossC));if(f.lengthSq()<1e-8)f.copy(basisAt(bossC)[0]);f.normalize();let a=null,b=null;
    for(const c of boss)for(let s=0;s<4;s++){const n=G.nb[c*4+s];if(boss.has(n))continue;const d=mzCellDir(n),t=d.clone().addScaledVector(bossC,-d.dot(bossC)).normalize().dot(f);
      if(!a||t>a.t)a={c,n,t};if(!b||t<b.t)b={c,n,t};}
    for(const D of[a,b])if(D){open.add(mzEdge(D.c,D.n));doors.push(D);}}
  return{open,safe,boss,doors};}
/* cells the purple monsters never go into: the landing clearing and the Red Monster's hall */
const mzNoGo=c=>MZ.safe.has(c)||(MZ.boss&&MZ.boss.has(c));
var _mzV=new THREE.Vector3();
var MAZE_POS=new THREE.Vector3(310,60,180),MZKEY='neon-orbit-maze-v1',MAZE_CUR=null;
function mazeState(){if(!MAZE_CUR||MAZE_CUR.used)MAZE_CUR=mazeNew();return MAZE_CUR;}
/* the walls seen from another world: one plain instanced batch, no pillars; worked out once per maze */
var MZ_MINI=new WeakMap();
function mzMini(st,Rf){let q=MZ_MINI.get(st);if(!q){const G=mzGrid(),{open,boss}=mzCarve(st),a=[],m4=new THREE.Matrix4(),x=new THREE.Vector3(),z=new THREE.Vector3(),sc=new THREE.Vector3();
    for(let c=0;c<G.C;c++)for(let s=0;s<4;s++){const n=G.nb[c*4+s];if(n<c||open.has(mzEdge(c,n)))continue;const[A,B]=G.cor[c*4+s],H=boss.has(c)||boss.has(n)?BOSS_WALL:MZ_H,up=A.clone().add(B).normalize();
      x.copy(B).sub(A);const len=x.length()*Rf;x.addScaledVector(up,-x.dot(up)).normalize();z.crossVectors(x,up);m4.makeBasis(x,up,z).scale(sc.set(len+MZ_T,H,MZ_T)).setPosition(up.multiplyScalar(Rf+H/2-.15));a.push(...m4.elements);}
    q=new Float32Array(a);MZ_MINI.set(st,q);}
  const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mzMat(),q.length/16);im.instanceMatrix.array.set(q);im.computeBoundingSphere();im.raycast=()=>{};return im;}
function mazeNew(){const size=200,R0=size/2;
  const s={v:1,size,theme:'earth',maze:1,name:'The Maze',credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{},water:{v:6,lakes:[],rivers:[],target:0},nature:1,loose:1,plantsV:99};
  s.mazeSeed=(Math.random()*4294967295)>>>0;const land=new THREE.Vector3().randomDirection();s.landing=land.toArray();s.spSafe=s.landing;s.mzHeart=land.clone().negate().toArray();
  {const t=new THREE.Vector3().randomDirection();t.addScaledVector(land,-t.dot(land)).normalize();s.mzBoss=t.toArray();}   /* the Red Monster's hall (13i): a quarter of the way round */
  s.mzHalls=[];for(let k=0;k<200&&s.mzHalls.length<6;k++){const d=new THREE.Vector3().randomDirection();if(d.angleTo(land)*R0<45||d.angleTo(land.clone().negate())*R0<30||d.angleTo(new THREE.Vector3(...s.mzBoss))*R0<BOSS_ROOM+18||s.mzHalls.some(h=>d.angleTo(new THREE.Vector3(...h))*R0<35))continue;s.mzHalls.push(d.toArray());}
  const f=new THREE.Vector3().randomDirection();f.addScaledVector(land,-f.dot(land)).normalize();
  s.items.mzsafe={type:'ssafe',p:s.landing,f:f.toArray(),placed:1};
  const hf=new THREE.Vector3().randomDirection(),hd=land.clone().negate();hf.addScaledVector(hd,-hf.dot(hd)).normalize();s.items.mzchest={type:'mzchest',p:hd.toArray(),f:hf.toArray(),placed:1};
  return s;}
/* ---- the walls ---- */
function mzStoneTex(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#4a4d52';x.fillRect(0,0,512,512);
  const rows=6;for(let r=0;r<rows;r++){const h=512/rows,off=(r%2)*48;for(let k=-1;k<5;k++){const w=118+(k*37%23),bx=k*128+off+((r*53)%17);
      const g=70+((r*7+k*13)%5)*9;x.fillStyle=`rgb(${g},${g+4},${g+10})`;x.fillRect(bx+3,r*h+3,w-6,h-6);
      for(let i=0;i<60;i++){const v=g-18+Math.random()*36;x.fillStyle=`rgba(${v},${v+3},${v+8},.5)`;x.fillRect(bx+4+Math.random()*(w-10),r*h+4+Math.random()*(h-10),2+Math.random()*5,2+Math.random()*4);}
      x.fillStyle='rgba(255,255,255,.08)';x.fillRect(bx+3,r*h+3,w-6,3);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(bx+3,r*h+h-6,w-6,3);}}
  /* moss creeping down from the top and up from the bottom, dark streaks */
  for(let i=0;i<900;i++){const top=Math.random()<.6,y=top?Math.random()**2.2*200:512-Math.random()**2.5*120,xx=Math.random()*512;x.fillStyle=`rgba(${50+Math.random()*30},${90+Math.random()*40},${40+Math.random()*20},${.25+Math.random()*.35})`;x.beginPath();x.arc(xx,y,2+Math.random()*7,0,7);x.fill();}
  for(let i=0;i<40;i++){const xx=Math.random()*512;x.fillStyle='rgba(20,22,26,.12)';x.fillRect(xx,0,2+Math.random()*4,200+Math.random()*312);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;}
var MZ_MAT=null;
function mzMat(){if(MZ_MAT)return MZ_MAT;const m=new THREE.MeshStandardMaterial({map:mzStoneTex(),roughness:.93,metalness:0});
  /* box UVs from the instance's own size: the stone keeps its scale on long walls, short ends and the tops */
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    #ifdef USE_INSTANCING
    {vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)),lp=position*sc;
     vec2 w=abs(normal.z)>.5?lp.xy:abs(normal.x)>.5?lp.zy:lp.xz;vMapUv=w/2.6+vec2(instanceMatrix[3].x*.13,instanceMatrix[3].z*.11);}
    #endif`);};m.customProgramCacheKey=()=>'maze-stone';MZ_MAT=m;return m;}
function mzClear(){for(const c of MZ.chunks){MZ.wg.remove(c);}MZ.chunks=[];mzMonClear();MZ.open=null;MZ.boss=null;if(typeof bossClear==='function')bossClear();}
function mzBuild(st){mzClear();const G=mzGrid(),{open,safe,boss,doors}=mzCarve(st);MZ.open=open;MZ.safe=safe;MZ.boss=boss;MZ.doors=doors;const N=MZ_N,Rr=st.size/2;
  const byChunk=new Map(),pil=new Map(),geo=new THREE.BoxGeometry(1,1,1),mat=mzMat();
  const chunkOf=c=>{const f=Math.floor(c/(N*N)),r=c%(N*N),i=Math.floor(r/N),j=r%N;return f*16+Math.floor(i/7)*4+Math.floor(j/7);};
  const m4=new THREE.Matrix4(),xa=new THREE.Vector3(),za=new THREE.Vector3(),pos=new THREE.Vector3(),pk=P=>P.x.toFixed(4)+','+P.y.toFixed(4)+','+P.z.toFixed(4);
  for(let c=0;c<G.C;c++)for(let s=0;s<4;s++){const n=G.nb[c*4+s];if(n<c||open.has(mzEdge(c,n)))continue;const[A,B]=G.cor[c*4+s],H=mzWallH(c,n);
    const up=A.clone().add(B).normalize();xa.copy(B).sub(A);const len=xa.length()*Rr;xa.addScaledVector(up,-xa.dot(up)).normalize();za.crossVectors(xa,up);
    pos.copy(up).multiplyScalar(Rr+H/2-.15);m4.makeBasis(xa,up,za).scale(new THREE.Vector3(len+.05,H,MZ_T)).setPosition(pos);
    const k=chunkOf(c);if(!byChunk.has(k))byChunk.set(k,[]);byChunk.get(k).push(m4.clone());
    for(const P of[A,B]){const key=pk(P);const q=pil.get(key);if(!q)pil.set(key,{P,k,h:H});else q.h=Math.max(q.h,H);}}
  for(const{P,k,h}of pil.values()){const up=P.clone(),x=new THREE.Vector3(0,1,0).cross(up);if(x.lengthSq()<1e-6)x.set(1,0,0);x.normalize();const z=new THREE.Vector3().crossVectors(x,up);
    m4.makeBasis(x,up,z).scale(new THREE.Vector3(1.2,h+.4,1.2)).setPosition(up.clone().multiplyScalar(Rr+(h+.4)/2-.15));if(!byChunk.has(k))byChunk.set(k,[]);byChunk.get(k).push(m4.clone());}
  for(const list of byChunk.values()){const im=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((m,i)=>im.setMatrixAt(i,m));im.instanceMatrix.needsUpdate=true;im.computeBoundingSphere();im.castShadow=im.receiveShadow=true;MZ.wg.add(im);MZ.chunks.push(im);}
  /* which corners really have a pillar, and how tall (an open side's corner often has none: in a room, none at all) */
  MZ.pilH=new Float32Array(G.C*8);for(let c=0;c<G.C;c++)for(let s=0;s<4;s++)G.cor[c*4+s].forEach((P,k)=>{const q=pil.get(pk(P));MZ.pilH[c*8+s*2+k]=q?q.h+.4:0;});
  MZ.pillars=[...pil.values()].map(x=>x.P);MZ.lastBuild=st;if(typeof bossSetup==='function')bossSetup(st);}
/* a wall's height: the Red Monster's hall has walls taller than he is, so nothing of him shows over them */
const mzWallH=(c,n)=>MZ.boss&&(MZ.boss.has(c)||MZ.boss.has(n))?BOSS_WALL:MZ_H;
/* collision: the closed sides of the cell you're in, and its corner pillars */
const _mzA=new THREE.Vector3(),_mzB=new THREE.Vector3(),_mzP=new THREE.Vector3();
function mzSegDist(p,A,B){_mzA.copy(B).sub(A);const t=Math.max(0,Math.min(1,_mzB.copy(p).sub(A).dot(_mzA)/_mzA.lengthSq()));return _mzB.copy(A).addScaledVector(_mzA,t).distanceTo(p);}
function mazePen(d,rad,y){if(!MZ.on||!MZ.open)return 0;const G=mzGrid(),c=mzCellOf(d),p=_mzP.copy(d).normalize().multiplyScalar(R);let pen=0;rad=rad||.38;const yy=y==null||y<-1e8?0:y;
  for(let s=0;s<4;s++){const n=G.nb[c*4+s],[A,B]=G.cor[c*4+s];const a=A.clone().multiplyScalar(R),b=B.clone().multiplyScalar(R);
    if(!MZ.open.has(mzEdge(c,n))){if(yy<mzWallH(c,n)-.2){const dd=mzSegDist(p,a,b);pen=Math.max(pen,MZ_T/2+rad-dd);}}
    else{for(let k=0;k<2;k++){const h=MZ.pilH?MZ.pilH[c*8+s*2+k]:MZ_H;if(!(yy<h-.2))continue;const dd=(k?b:a).distanceTo(p);pen=Math.max(pen,.62+rad-dd);}}}   /* a pillar may stand at the corner of an open side */
  return pen;}
{const fb0=fpBlocked;fpBlocked=function(d,y){if(MZ.on){const p=mazePen(d,undefined,y);if(p>0)return p;}return fb0(d,y);};}
/* can you get from a to b in a straight line without going through a wall? */
function mzLine(a,b){const ang=a.angleTo(b),n=Math.max(2,Math.ceil(ang*R/.6));let prev=mzCellOf(a);const ax=new THREE.Vector3().crossVectors(a,b).normalize(),q=new THREE.Vector3();
  for(let k=1;k<=n;k++){q.copy(a).applyAxisAngle(ax,ang*k/n);const c=mzCellOf(q);if(c!==prev){if(!MZ.open.has(mzEdge(prev,c)))return false;prev=c;}}return true;}
/* breadth-first path from cell a towards cell b (up to maxD cells): the next cell to go to, or -1 */
function mzNext(a,b,maxD){if(a===b)return b;const G=mzGrid(),prev=new Map([[a,-1]]);let fr=[a];
  for(let d=0;d<maxD&&fr.length;d++){const nx=[];for(const c of fr)for(let s=0;s<4;s++){const n=G.nb[c*4+s];if(prev.has(n)||!MZ.open.has(mzEdge(c,n))||mzNoGo(n))continue;prev.set(n,c);if(n===b){let x=n;while(prev.get(x)!==a)x=prev.get(x);return x;}nx.push(n);}fr=nx;}
  return -1;}
/* ---- the Heart of the Maze: a chest of gold and crystals ---- */
{const def={id:'mzchest',name:'Heart of the Maze',cat:'city',th:'earth',city:1,price:0,make(rec){const g=new THREE.Group(),W=toonMat('#6a3a1e'),Wd=toonMat('#4a2812'),Au=toonMat('#f2c43a');
    bx(g,1.3,.7,.85,W,0,.35,0);for(const y of[.12,.6])bx(g,1.34,.1,.89,Au,0,y,0);for(const x of[-.6,.6])bx(g,.1,.72,.89,Au,x,.36,0);
    const lid=new THREE.Group();lid.position.set(0,.7,-.42);g.add(lid);const top=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,1.3,16,1,false,0,Math.PI),Wd);top.rotation.z=Math.PI/2;top.scale.set(1,1,.62);top.position.set(0,0,.42);lid.add(top);
    const lk=new THREE.Mesh(new THREE.BoxGeometry(.18,.22,.06),Au);lk.position.set(0,.6,.45);g.add(lk);
    const glow=new THREE.Mesh(new THREE.SphereGeometry(.5,16,12),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.2,.4),transparent:true,opacity:.0,depthWrite:false,blending:THREE.AdditiveBlending}));glow.position.y=.9;g.add(glow);
    inkOut(g);const done=()=>MZ.chest;g.userData.anim=t=>{lid.rotation.x=done()?-1.9:0;glow.material.opacity=done()?.22+.08*Math.sin(t*3):.12+.1*Math.sin(t*2);};
    return g;}};ITEMS.push(def);ITEM_BY.mzchest=def;RAD.mzchest=.9;}
function mzChestNear(){if(!MZ.on||!fp)return false;const it=state.items.mzchest;return!!it&&new THREE.Vector3(...it.p).angleTo(fp.p)*R<2.4;}
function mzChestOpen(){if(MZ.chest){toast('The chest is empty · you already took the treasure');return;}MZ.chest=true;const r=profile.res;r.gold=(r.gold||0)+30;r.crystal=(r.crystal||0)+12;r.iron=(r.iron||0)+20;saveProfile();try{renderInv();}catch(e){}
  try{[523,659,784,1047].forEach((f,i)=>tone(f,f,.2,'triangle',.07,i*.1));}catch(e){}toast('🏆 The Heart of the Maze! +30 gold nuggets, +12 crystals, +20 iron ore',true);try{xpGain(120);}catch(e){}}
/* ---- the monsters ---- */
var MZ_TPL=null;
loadModel('monster','monster.json',sc=>{sc.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=true;if(o.material){o.material.side=THREE.FrontSide;}}});MZ_TPL=sc;});
function mzModel(){const root=new THREE.Group(),inner=SkeletonUtils.clone(MZ_TPL);inner.rotation.y=Math.PI/2;inner.scale.setScalar(MZ_MS);root.add(inner);
  const mixer=new THREE.AnimationMixer(inner),acts={};for(const cl of MZ_TPL.userData.anims||[])acts[cl.name]=mixer.clipAction(cl);return{root,inner,mixer,acts};}
function mzPlay(E,name,{once=false,ts=1,fade=.18}={}){const A=E.mdl.acts[name];if(!A)return;if(E.cur===name&&!once){A.timeScale=ts;return;}
  const prev=E.cur?E.mdl.acts[E.cur]:null;A.reset();A.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,once?1:Infinity);A.clampWhenFinished=once;A.timeScale=ts;A.enabled=true;A.setEffectiveWeight(1);
  if(prev&&prev!==A)A.crossFadeFrom(prev,fade,false);A.play();E.cur=name;E.clipT=0;}
const mzClip=n=>(MZ_TPL.userData.anims||[]).find(c=>c.name===n)?.duration||1;
function mzRandomCell(minFromMe){const G=mzGrid(),me=fp?fp.p:null;for(let k=0;k<300;k++){const c=Math.floor(Math.random()*G.C);if(mzNoGo(c))continue;const d=mzCellDir(c);if(d.angleTo(new THREE.Vector3(...state.landing))*R<MZ_SAFE+8)continue;if(me&&d.angleTo(me)*R<(minFromMe||0))continue;return c;}return 0;}
function mzSpawnOne(wall){const c=mzRandomCell(40);const E={p:mzCellDir(c),cell:c,prevCell:-1,to:-1,h:null,mode:'wander',hp:6,dead:false,fall:0,idleT:0,atkT:0,jumpT:0,cur:null,clipT:0,mdl:null,hitDone:false,sq:0};
  const h=new THREE.Vector3().randomDirection();h.addScaledVector(E.p,-h.dot(E.p)).normalize();E.h=h;
  if(wall){const G=mzGrid();for(let k=0;k<8;k++){const s=Math.floor(Math.random()*4),n=G.nb[c*4+s];if(MZ.open.has(mzEdge(c,n)))continue;const[A,B]=G.cor[c*4+s];
      const mid=A.clone().add(B).normalize(),cen=mzCellDir(c),nrm=cen.clone().sub(mid);nrm.addScaledVector(mid,-nrm.dot(mid)).normalize();const t=B.clone().sub(A);t.addScaledVector(mid,-t.dot(mid)).normalize();
      E.mode='wall';E.wall={A,B,nrm,t,s:.5,dir:Math.random()<.5?1:-1,y:1.6+Math.random()*1.6};break;}}
  E.api={pos:()=>{const y=E.mode==='wall'?E.wall.y:1.1;return mzWorld(E).addScaledVector(E.p,y);},r:1.3,hit:o=>mzHit(E,o)};ENEMIES.push(E.api);MZ.mons.push(E);return E;}
function mzWorld(E){if(E.mode==='wall'){const W=E.wall,p=W.A.clone().lerp(W.B,W.s).normalize();return p.multiplyScalar(R).addScaledVector(W.nrm,MZ_T/2+.12);}return E.p.clone().multiplyScalar(R);}
function mzMonClear(){for(const E of MZ.mons){if(E.mdl)MZ.g.remove(E.mdl.root);const i=ENEMIES.indexOf(E.api);if(i>=0)ENEMIES.splice(i,1);}MZ.mons=[];MZ.respawn=[];}
function mzHit(E,o){if(E.dead)return;E.hp-=o.dmg||1;E.sq=1;if(E.mode==='wall')mzDrop(E);else if(E.mode==='wander'||E.mode==='idle')E.mode='chase';
  try{tone(300,120,.14,'sawtooth',.05);noise(.12,900,.3,.04,'bandpass');}catch(e){}
  if(E.hp<=0){needKill();xpKill(40);E.dead=true;E.fall=0;const i=ENEMIES.indexOf(E.api);if(i>=0)ENEMIES.splice(i,1);if(E.mdl)mzPlay(E,'Idle',{ts:.2});MZ.respawn.push(performance.now()/1000+45);
    try{tone(220,60,.6,'sawtooth',.06);}catch(e){}}}
function mzDrop(E){if(E.mode!=='wall')return;const W=E.wall,p=W.A.clone().lerp(W.B,W.s).normalize().multiplyScalar(R).addScaledVector(W.nrm,1.4);E.p.copy(p.normalize());E.cell=mzCellOf(E.p);
  E.drop={t:0,y:W.y,nrm:W.nrm.clone(),t0:W.t.clone().multiplyScalar(W.dir)};E.mode='drop';E.h=W.nrm.clone();try{noise(.25,600,.5,.05,'bandpass');tone(500,180,.25,'sawtooth',.04);}catch(e){}}
/* a monster reaches you */
function mzBonk(E,kind){if(!fp)return;const me=fp.p,away=me.clone().sub(E.p);away.addScaledVector(me,-away.dot(me));if(away.lengthSq()<1e-8)away.copy(E.h);away.normalize();
  const ax=new THREE.Vector3().crossVectors(me,away).normalize();for(let k=0;k<6;k++){const np=me.clone().applyAxisAngle(ax,.5/R).normalize();if(mazePen(np)>0)break;me.copy(np);}fp.vy=Math.max(fp.vy||0,4.4);hurt(kind==='Sting'?16:12);
  try{tone(kind==='Sting'?900:160,kind==='Sting'?300:70,.22,'sawtooth',.08);noise(.2,kind==='Sting'?2400:500,.5,.06,'bandpass');}catch(e){}toast(kind==='Sting'?'☠️ Stung!':'💢 Bitten!');}
function mazeTick(dt){const on=!!(state&&state.maze);
  if(on&&(!MZ.on||MZ.lastBuild!==state)){MZ.on=true;mzBuild(state);MZ.chest=false;MZ.inSafe=null;setTimeout(()=>{if(MZ.on)toast('Something purple moves along these walls… and the tallest ones, a quarter of the way round, hide something much bigger',true);},1600);}
  if(!on&&MZ.on){MZ.on=false;mzClear();MZ.lastBuild=null;}
  if(!on)return;
  try{bossTick(dt);}catch(e){if(!window._bossErr){window._bossErr=1;console.error(e);}}
  if(MZ_TPL&&!MZ.mons.length&&!MZ.respawn.length){for(let i=0;i<MZ_N_MON;i++)mzSpawnOne(false);for(let i=0;i<MZ_N_WALL;i++)mzSpawnOne(true);}
  const now=performance.now()/1000,me=fp&&!fp.inRocket?fp.p.clone().normalize():null,cam=camera.position,meCell=me?mzCellOf(me):-1;
  const meSafe=me?MZ.safe.has(meCell):true;if(me&&MZ.inSafe!==null&&meSafe!==MZ.inSafe)toast(meSafe?'🛡️ The clearing · nothing follows you in here':'🌀 Into the maze · stay out of reach of the purple things');if(me)MZ.inSafe=meSafe;
  while(MZ.respawn.length&&MZ.respawn[0]<now&&MZ_TPL){MZ.respawn.shift();mzSpawnOne(Math.random()<.25);}
  const ign=typeof playerIgnored==='function'&&playerIgnored();
  for(let i=MZ.mons.length-1;i>=0;i--){const E=MZ.mons[i],w=mzWorld(E),near=w.distanceTo(cam)<MZ_VIEW;
    if(near&&!E.mdl&&MZ_TPL){E.mdl=mzModel();mzPlay(E,E.mode==='wall'?'Crawl':'Idle');}
    if(E.mdl&&near!==(E.mdl.root.parent===MZ.g)){if(near)MZ.g.add(E.mdl.root);else MZ.g.remove(E.mdl.root);}
    if(E.dead){E.fall+=dt;if(E.mdl)mzPose(E,dt);if(E.fall>2.6){if(E.mdl)MZ.g.remove(E.mdl.root);MZ.mons.splice(i,1);}continue;}
    const dme=me?w.distanceTo(me.clone().multiplyScalar(R)):1e9,hunt=me&&!ign&&!meSafe;
    if(E.mode==='wall'){const W=E.wall;W.s+=W.dir*dt*.45/(W.A.angleTo(W.B)*R);if(W.s>.85||W.s<.15){W.dir*=-1;W.s=Math.max(.15,Math.min(.85,W.s));}
      if(hunt&&dme<8*needNotice()&&mzLine(me,W.A.clone().lerp(W.B,W.s).normalize().addScaledVector(W.nrm,1.5/R).normalize()))mzDrop(E);
      if(E.mdl&&near){mzPlay(E,'Crawl',{ts:1.6});mzPose(E,dt);}continue;}
    if(E.mode==='drop'){E.drop.t+=dt;if(E.drop.t>.7){E.mode='chase';}if(E.mdl&&near){mzPlay(E,'Idle');mzPose(E,dt);}continue;}
    if(!near&&E.mode!=='chase'){continue;}
    let speed=0;
    if(E.mode==='attack'){E.clipT+=dt;const dur=mzClip(E.atk);if(!E.hitDone&&E.clipT>(E.atk==='Bite'?.5:.56)){E.hitDone=true;if(me&&dme<MZ_MS*1.25&&!ign)mzBonk(E,E.atk);}
      if(me){const t=me.clone().addScaledVector(E.p,-me.dot(E.p));if(t.lengthSq()>1e-9)E.h.lerp(t.normalize(),Math.min(1,dt*4)).normalize();}
      if(E.clipT>=dur){E.mode='chase';E.atkT=now+.6;}}
    else if(E.mode==='jump'){E.clipT+=dt;const dur=mzClip('JumpBite');if(!E.hitDone&&E.clipT>.85){E.hitDone=true;if(me&&dme<MZ_MS*1.1&&!ign)mzBonk(E,'Bite');}
      if(E.clipT>=dur){/* the leap carried the body forward (root motion): move the monster there, then carry on */const ax=new THREE.Vector3().crossVectors(E.p,E.h).normalize();const np=E.p.clone().applyAxisAngle(ax,.9*MZ_MS/R).normalize();
        if(mzLine(E.p,np)){E.p.copy(np);E.cell=mzCellOf(E.p);}E.mode='chase';E.jumpT=now+4;mzPlay(E,'Idle',{fade:.01});}}
    else if(hunt&&dme<17*needNotice()){E.mode='chase';
      const direct=dme<7&&mzLine(E.p,me);let tgt=null;
      if(direct)tgt=me;else{const n=mzNext(E.cell,meCell,Math.round(14*needNotice()));if(n>=0)tgt=mzCellDir(n);else E.mode='wander';}
      if(tgt){const t=tgt.clone().addScaledVector(E.p,-tgt.dot(E.p));if(t.lengthSq()>1e-10)E.h.lerp(t.normalize(),Math.min(1,dt*7)).normalize();speed=dme>MZ_MS*1.05?3.3:0;}
      if(dme<MZ_MS*1.05&&now>E.atkT){E.mode='attack';E.atk=Math.random()<.55?'Bite':'Sting';E.hitDone=false;mzPlay(E,E.atk,{once:true,fade:.12});speed=0;}
      else if(direct&&dme>4.2&&dme<6.2&&now>E.jumpT&&Math.random()<dt*1.5){const fwd=E.h.clone(),ax=new THREE.Vector3().crossVectors(E.p,fwd).normalize();
        if(mzLine(E.p,E.p.clone().applyAxisAngle(ax,.9*MZ_MS/R).normalize())){const t=me.clone().addScaledVector(E.p,-me.dot(E.p)).normalize();E.h.copy(t);E.mode='jump';E.hitDone=false;mzPlay(E,'JumpBite',{once:true,fade:.1});speed=0;}}}
    else{if(E.mode==='chase')E.mode='wander';
      if(E.mode==='idle'){E.idleT-=dt;if(E.idleT<=0)E.mode='wander';}
      else{if(E.to<0||E.to===E.cell){const G=mzGrid(),opts=[];for(let s=0;s<4;s++){const n=G.nb[E.cell*4+s];if(MZ.open.has(mzEdge(E.cell,n))&&!mzNoGo(n)&&n!==E.prevCell)opts.push(n);}
          if(!opts.length){const n=E.prevCell;E.to=n>=0?n:E.cell;}else E.to=opts[Math.floor(Math.random()*opts.length)];
          if(Math.random()<.12){E.mode='idle';E.idleT=1.5+Math.random()*3;}}
        const tc=mzCellDir(E.to),t=tc.clone().addScaledVector(E.p,-tc.dot(E.p));if(t.lengthSq()>1e-10)E.h.lerp(t.normalize(),Math.min(1,dt*4)).normalize();speed=1.1;
        if(E.p.angleTo(tc)*R<.6){E.prevCell=E.cell;E.cell=E.to;E.to=-1;}}}
    if(speed>0)mzStep(E,speed*dt);
    /* keep apart from each other */
    for(const O of MZ.mons){if(O===E||O.dead||O.mode==='wall')continue;const dd=O.p.angleTo(E.p)*R;if(dd<2.2&&dd>1e-4){const away=E.p.clone().sub(O.p);away.addScaledVector(E.p,-away.dot(E.p)).normalize();mzStep(E,(2.2-dd)*.5*dt*4,away);}}
    if(E.mdl&&near){if(E.mode==='attack'||E.mode==='jump'){}else if(speed>.05)mzPlay(E,'Walk',{ts:speed/(.25*MZ_MS)});else mzPlay(E,'Idle');mzPose(E,dt);}}}
/* move along the ground, sliding along walls, never into the clearing */
function mzStep(E,dist,dir){dir=dir||E.h;const ax=new THREE.Vector3().crossVectors(E.p,dir).normalize(),np=E.p.clone().applyAxisAngle(ax,dist/R).normalize(),c=mzCellOf(np);
  if(c!==E.cell){if(!MZ.open.has(mzEdge(E.cell,c))||mzNoGo(c))return false;E.prevCell=E.cell;E.cell=c;if(E.to===c)E.to=-1;}
  if(mazePen(np,.9)>0&&mazePen(np,.9)>mazePen(E.p,.9))return false;E.p.copy(np);E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();return true;}
function mzPose(E,dt){const M=E.mdl,root=M.root;M.mixer.update(dt);
  if(E.mode==='wall'){const W=E.wall,up=W.nrm.clone(),f=W.t.clone().multiplyScalar(W.dir),x=new THREE.Vector3().crossVectors(up,f).normalize();
    root.position.copy(mzWorld(E)).addScaledVector(W.A.clone().lerp(W.B,W.s).normalize(),W.y);root.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,up,f));return;}
  const up=E.p,f=E.h.clone().addScaledVector(up,-E.h.dot(up)).normalize(),x=new THREE.Vector3().crossVectors(up,f).normalize();
  const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,up,f));
  root.position.copy(up).multiplyScalar(R+Math.max(0,groundH(up)));
  if(E.mode==='drop'){const k=Math.min(1,E.drop.t/.7),D=E.drop,wu=D.nrm,wf=D.t0,wx=new THREE.Vector3().crossVectors(wu,wf).normalize(),q0=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(wx,wu,wf));
    root.quaternion.copy(q0).slerp(q,k*k*(3-2*k));root.position.addScaledVector(up,D.y*(1-k)*(1-k));}
  else root.quaternion.slerp(q,root.userData.q0?Math.min(1,dt*10):1);root.userData.q0=1;
  if(E.dead){const k=Math.min(1,E.fall/.7);root.rotateZ(k*Math.PI*.95);root.position.addScaledVector(up,.9*Math.sin(k*Math.PI)*.5-Math.max(0,E.fall-1.2)*.9);}
  E.sq=Math.max(0,E.sq-dt*4);const s=1+.12*Math.sin(E.sq*10)*E.sq;M.inner.scale.set(MZ_MS*s,MZ_MS*(2-s),MZ_MS*s);}
