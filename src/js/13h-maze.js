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
   (playerIgnored). Hits go to the part you aim at (13h1: legs, tail, head); without a head they roll over and sink, and another turns up later. Only
   monsters within MZ_VIEW metres are in the scene and animated. */
var MZ_N=28,MZ_H=8,MZ_T=.9,MZ_MS=2.6,MZ_VIEW=58,MZ_SAFE=17,MZ_N_MON=132,MZ_N_WALL=40;
var MZ={on:false,st:null,g:new THREE.Group(),wg:new THREE.Group(),chunks:[],open:null,cellsN:0,mons:[],respawn:[],inSafe:null,hitT:0,chest:false,lastBuild:null};scene.add(MZ.g,MZ.wg);
const MZ_FACES=[[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]].map(a=>a.map(v=>new THREE.Vector3(...v)));
function mzGridDir(f,a,b,out){const F=MZ_FACES[f],u=Math.tan(a*Math.PI/4),v=Math.tan(b*Math.PI/4);return(out||new THREE.Vector3()).copy(F[0]).addScaledVector(F[1],u).addScaledVector(F[2],v).normalize();}
/* the middle of every cell, worked out once: laying out a maze asks for them hundreds of thousands of times */
var MZ_CD=null;function mzCellDir(c,out){const N=MZ_N;if(!MZ_CD){const n=6*N*N,q=new THREE.Vector3();MZ_CD=new Float64Array(n*3);for(let k=0;k<n;k++){const f=Math.floor(k/(N*N)),r=k%(N*N),i=Math.floor(r/N),j=r%N;mzGridDir(f,(i+.5)/N*2-1,(j+.5)/N*2-1,q);MZ_CD[k*3]=q.x;MZ_CD[k*3+1]=q.y;MZ_CD[k*3+2]=q.z;}}
  return(out||new THREE.Vector3()).set(MZ_CD[c*3],MZ_CD[c*3+1],MZ_CD[c*3+2]);}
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
  /* a maze from before his hall grew: no small hall may touch it */if(bossC&&st.mzHalls)st.mzHalls=st.mzHalls.filter(h=>new THREE.Vector3(...h).angleTo(bossC)*100>BOSS_ROOM+13);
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
  /* the open way round his hall, one cell wide (the user's rule): no wall of the maze touches his, so whoever finds the hall can walk round it to a door. MZRcarve opens the maze onto it on all sides */
  const ring=new Set();for(const c of boss){const by=new Map();for(let s=0;s<4;s++){const n=G.nb[c*4+s];if(!boss.has(n))ring.add(n);for(let t=0;t<4;t++){const q=G.nb[n*4+t];if(q===c||boss.has(q))continue;if(by.has(q)&&by.get(q)!==n)ring.add(q);else by.set(q,n);}}}
  for(const c of ring)for(let s=0;s<4;s++){const n=G.nb[c*4+s];if(ring.has(n))open.add(mzEdge(c,n));}
  const C={open,safe,boss,doors,ring,ends:[]};if(typeof MZRM==='object')MZRcarve(st,C);/* its rooms (13h9b) */return C;}
/* cells the purple monsters never go into: the landing clearing and the Red Monster's hall */
/* (MZ.hallE: while one of those that came in through the gaps of his hall, 13i6, is moved: it stays in there) */
/* hallE: one of the Red Monster's; the Depths' own halls also mark theirs E.hall, but there is no MZ.boss there: they couldn't leave the cell they fell into, and a hall never ended when the last one was out of sight */
const mzNoGo=c=>MZ.hallE&&!MZRD.on?!(MZ.boss&&MZ.boss.has(c)):MZ.safe.has(c)||(MZ.boss&&MZ.boss.has(c))||(MZ.noGo&&!MZRD.on&&MZ.noGo.has(c));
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
  s.mazeSeed=(Math.random()*4294967295)>>>0;const land=new THREE.Vector3(),t=new THREE.Vector3();/* somewhere there must be room for the Depths (13h4) */do{land.randomDirection();t.randomDirection().addScaledVector(land,-t.dot(land)).normalize();s.mzrF=MZRface(land,t);}while(s.mzrF<0);s.landing=land.toArray();s.spSafe=s.landing;s.mzHeart=land.clone().negate().toArray();
  s.mzBoss=t.toArray();   /* the Red Monster's hall (13i): a quarter of the way round */
  s.mzHalls=[];for(let k=0;k<700&&s.mzHalls.length<15;k++){const d=new THREE.Vector3().randomDirection();if(!MZRfar(s,d)||d.angleTo(land)*R0<45||d.angleTo(land.clone().negate())*R0<30||d.angleTo(new THREE.Vector3(...s.mzBoss))*R0<BOSS_ROOM+18||s.mzHalls.some(h=>d.angleTo(new THREE.Vector3(...h))*R0<35))continue;s.mzHalls.push(d.toArray());}
  const f=new THREE.Vector3().randomDirection();f.addScaledVector(land,-f.dot(land)).normalize();
  s.items.mzsafe={type:'ssafe',p:s.landing,f:f.toArray(),placed:1};
  const hf=new THREE.Vector3().randomDirection(),hd=land.clone().negate();hf.addScaledVector(hd,-hf.dot(hd)).normalize();s.items.mzchest={type:'mzchest',p:hd.toArray(),f:hf.toArray(),placed:1};
  return s;}
var MZ_MAT=null;
var mzMat;
function mzClear(){for(const c of MZ.chunks){MZ.wg.remove(c);}MZ.chunks=[];mzMonClear();MZ.open=null;MZ.boss=null;if(typeof bossClear==='function')bossClear();}
/* what mzBuild needs worked out: on the way here, a bit at a time (13i9b), or all at once. No globals but MZ.boss (mzWallH), which is C.boss meanwhile */
function*mzWallPlan(st,C){const G=mzGrid(),{open}=C,N=MZ_N,Rr=st.size/2;
  const byChunk=new Map(),pil=new Map();
  const chunkOf=c=>{const f=Math.floor(c/(N*N)),r=c%(N*N),i=Math.floor(r/N),j=r%N;return f*16+Math.floor(i/7)*4+Math.floor(j/7);};
  const m4=new THREE.Matrix4(),xa=new THREE.Vector3(),za=new THREE.Vector3(),pos=new THREE.Vector3(),pk=P=>P.x.toFixed(4)+','+P.y.toFixed(4)+','+P.z.toFixed(4);
  for(let c=0;c<G.C;c++)for(let s=0;s<4;s++){if(!s&&c%60===0)yield;const n=G.nb[c*4+s];if(n<c||open.has(mzEdge(c,n))||MZRMcrk(st,mzEdge(c,n)))continue;const[A,B]=G.cor[c*4+s],H=mzWallH(c,n);
    const up=A.clone().add(B).normalize();xa.copy(B).sub(A);const len=xa.length()*Rr;xa.addScaledVector(up,-xa.dot(up)).normalize();za.crossVectors(xa,up);
    pos.copy(up).multiplyScalar(Rr+H/2-.15);m4.makeBasis(xa,up,za).scale(new THREE.Vector3(len+.05,H,MZ_T)).setPosition(pos);
    const k=chunkOf(c);if(!byChunk.has(k))byChunk.set(k,[]);byChunk.get(k).push(m4.clone());
    for(const P of[A,B]){const key=pk(P);const q=pil.get(key);if(!q)pil.set(key,{P,k,h:H});else q.h=Math.max(q.h,H);}}
  let q0=0;for(const{P,k,h}of pil.values()){if(++q0%120===0)yield;const up=P.clone(),x=new THREE.Vector3(0,1,0).cross(up);if(x.lengthSq()<1e-6)x.set(1,0,0);x.normalize();const z=new THREE.Vector3().crossVectors(x,up);
    m4.makeBasis(x,up,z).scale(new THREE.Vector3(1.2,h+.4,1.2)).setPosition(up.clone().multiplyScalar(Rr+(h+.4)/2-.15));if(!byChunk.has(k))byChunk.set(k,[]);byChunk.get(k).push(m4.clone());}
  /* which corners really have a pillar, and how tall (an open side's corner often has none: in a room, none at all) */
  const pilH=new Float32Array(G.C*8);for(let c=0;c<G.C;c++)for(let s=0;s<4;s++){if(!s&&c%100===0)yield;G.cor[c*4+s].forEach((P,k)=>{const q=pil.get(pk(P));pilH[c*8+s*2+k]=q?q.h+.4:0;});}
  return{C,byChunk,pilH,pillars:[...pil.values()].map(x=>x.P)};}
function mzBuild(st){mzClear();const Q=MZRDY.st===st&&MZRDY.walls,C=Q?Q.C:mzCarve(st);MZ.open=C.open;MZ.safe=C.safe;MZ.boss=C.boss;MZ.doors=C.doors;const W=Q||mzAll(mzWallPlan(st,C)),geo=new THREE.BoxGeometry(1,1,1),mat=mzMat();MZRDY.walls=null;
  for(const list of W.byChunk.values()){const im=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((m,i)=>im.setMatrixAt(i,m));im.instanceMatrix.needsUpdate=true;im.computeBoundingSphere();im.castShadow=im.receiveShadow=true;MZ.wg.add(im);MZ.chunks.push(im);}
  MZ.pilH=W.pilH;MZ.pillars=W.pillars;MZ.lastBuild=st;/* he comes a frame later (bossTick): all of it in one frame was a long one */bossClear();BOSS.pend=st;BOSS.pendN=0;}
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
/* from cell a into cell b: over an open side, or straight over the corner in the middle of a big hall, where all four sides that meet are open (no pillar). Without the second, monsters stop on such a corner and don't see you across it */
function mzPass(a,b){if(MZ.open.has(mzEdge(a,b)))return true;const nb=mzGrid().nb;let n=0;for(let s=0;s<4;s++){const m=nb[a*4+s];for(let t=0;t<4;t++)if(nb[m*4+t]===b&&m!==b&&MZ.open.has(mzEdge(a,m))&&MZ.open.has(mzEdge(m,b)))n++;}return n>1;}
function mzLine(a,b){const ang=a.angleTo(b),n=Math.max(2,Math.ceil(ang*R/.6));let prev=mzCellOf(a);const ax=new THREE.Vector3().crossVectors(a,b).normalize(),q=new THREE.Vector3();
  for(let k=1;k<=n;k++){q.copy(a).applyAxisAngle(ax,ang*k/n);const c=mzCellOf(q);if(c!==prev){if(!mzPass(prev,c))return false;prev=c;}}return true;}
/* breadth-first path from cell a towards cell b (up to maxD cells): the next cell to go to, or -1 */
function mzNext(a,b,maxD){if(a===b)return b;const G=mzGrid(),prev=new Map([[a,-1]]);let fr=[a];
  for(let d=0;d<maxD&&fr.length;d++){const nx=[];for(const c of fr)for(let s=0;s<4;s++){const n=G.nb[c*4+s];if(prev.has(n)||!MZ.open.has(mzEdge(c,n))||mzNoGo(n))continue;prev.set(n,c);if(n===b){let x=n;while(prev.get(x)!==a)x=prev.get(x);return x;}nx.push(n);}fr=nx;}
  return -1;}
/* ---- the Heart of the Maze: a chest of gold and crystals ---- */
{const def={id:'mzchest',name:'Heart of the Maze',cat:'city',th:'earth',city:1,price:0};ITEMS.push(def);ITEM_BY.mzchest=def;RAD.mzchest=.9;}
function mzChestNear(){if(!MZ.on||!fp)return false;const it=state.items.mzchest;return!!it&&new THREE.Vector3(...it.p).angleTo(fp.p)*R<2.4;}
function mzChestOpen(){if(MZ.chest){toast('The chest is empty · you already took the treasure');return;}MZ.chest=true;const r=profile.res;r.gold=(r.gold||0)+30;r.crystal=(r.crystal||0)+12;r.iron=(r.iron||0)+20;saveProfile();try{renderInv();}catch(e){}
  cue('mazeHeart');toast('🏆 The Heart of the Maze! +30 gold nuggets, +12 crystals, +20 iron ore',true);try{xpGain(120);}catch(e){}}
/* ---- the monsters ---- */
var MZ_TPL=null;
loadModel('monster','monster.json',sc=>{sc.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=true;if(o.material){o.material.side=THREE.FrontSide;}}});MZ_TPL=sc;});
function mzPlay(E,name,{once=false,ts=1,fade=.18}={}){if(!E.mdl)return;const A=E.mdl.acts[name];if(!A)return;if(E.cur===name&&!once){A.timeScale=ts;return;}
  const prev=E.cur?E.mdl.acts[E.cur]:null;A.reset();A.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,once?1:Infinity);A.clampWhenFinished=once;A.timeScale=ts;A.enabled=true;A.setEffectiveWeight(1);
  if(prev&&prev!==A)A.crossFadeFrom(prev,fade,false);A.play();E.cur=name;E.clipT=0;}
const mzClip=n=>(MZ_TPL?.userData.anims||[]).find(c=>c.name===n)?.duration||1;
function mzRandomCell(minFromMe){const G=mzGrid(),me=fp?fp.p:null;for(let k=0;k<300;k++){const c=Math.floor(Math.random()*G.C);if(mzNoGo(c))continue;const d=mzCellDir(c);if(d.angleTo(new THREE.Vector3(...state.landing))*R<MZ_SAFE+8)continue;if(me&&d.angleTo(me)*R<(minFromMe||0))continue;return c;}return 0;}
function mzSpawnOne(wall){const c=mzRandomCell(40);const E={p:mzCellDir(c),cell:c,prevCell:-1,to:-1,h:null,mode:'wander',k:mzHp(1),part:MZP.map(p=>mzHp(p.hp)),b:{y:0,vy:0,pt:0,vp:0,rl:0,vr:0,off:0,roll:0},near:99,dead:false,fall:0,idleT:0,atkT:0,jumpT:0,cur:null,clipT:0,mdl:null,hitDone:false,sq:0};
  const h=new THREE.Vector3().randomDirection();h.addScaledVector(E.p,-h.dot(E.p)).normalize();E.h=h;
  if(wall)E.lurk=1;/* one of those that are on a wall when you first see them */
  MZ.mons.push(E);return E;}
/* where it is: on the ground, or on the wall (E.wl, 13h1b) */
function mzWorld(E){if(E.wl)return E.wl.P.clone();return E.p.clone().multiplyScalar(R);}
/* a body for good away: its bones' picture on the graphics card too (three.js never lets go of it by itself) */
function mzMdlOff(E){if(!E.mdl)return;MZ.g.remove(E.mdl.root);E.mdl.root.traverse(o=>{if(o.skeleton)o.skeleton.dispose();});}
function mzMonClear(){for(const E of MZ.mons){mzAim(E,false);mzMdlOff(E);}MZ.mons=[];MZ.respawn=[];}
/* it lets go of the wall (or can't hold on any more): falls, turns over, lands on its feet a step out from the wall */
function mzDrop(E){const W=E.wl;if(!W)return;E.wl=null;E.wt=1.5;E.tail=null;E.j=null;const y=W.y,P=W.P.clone(),p=W.x.clone().addScaledVector(W.n,1.55).normalize();E.p.copy(p);E.to=-1;E.h.copy(W.t).addScaledVector(W.n,.6);E.h.addScaledVector(p,-E.h.dot(p)).normalize();E.sp=0;
  E.drop={t:0,T:.16+Math.sqrt(2*y/15),y,P};E.mode='drop';const hk=hearK(p.clone().multiplyScalar(R),24);if(hk>.02)cue('mazeDrop',{g:hk});}
/* a monster reaches you */
function mzBonk(E,kind){if(!fp||E.dead||!mzSees(E))return;/* never through a wall (the user's rule) */if(E.hall){/* in his hall: one blow at a time, whoever it's from */if(BOSS.inv>0||BOSS.held)return;BOSS.inv=1.1;}const me=fp.p,away=me.clone().sub(E.p);away.addScaledVector(me,-away.dot(me));if(away.lengthSq()<1e-8)away.copy(E.h);away.normalize();
  const ax=new THREE.Vector3().crossVectors(me,away).normalize();for(let k=0;k<6;k++){const np=me.clone().applyAxisAngle(ax,.5/R).normalize();if(mazePen(np)>0)break;me.copy(np);}fp.vy=Math.max(fp.vy||0,4.4);hurt((E.role==='boss'?mzBig:mzFoe)((kind==="Sting"?16:kind==="Leap"?18:12)*(E.hall?E.dmg:MZRD.on?1:mzWild())));
  mzCry(E,kind==='Sting'?'wp-whip2':kind==='Leap'?'impact-heavy-soft':'gd-chomp',{g:kind==='Leap'?.9:.55,rate:kind==='Bite'?.8:.9});purpleVoice('snarl',E,{r:.95});if(!MZRD.on)toast(kind==='Sting'?'☠️ Stung!':kind==='Leap'?'💥 It landed on you!':'💢 Bitten!');}
/* Normal and Hard: one further off than 32 m has a body only if no wall is between (looked at again three times a second), or if you're up over the walls */
function mzShown(E,cam){if((E.shT=(E.shT??Math.random()*20)-1)<0){E.shT=20;E.shn=E.wl||E.mode==='chase'||cam.length()-R>MZ_H-.5||mzLine(E.p,cam.clone().normalize());}return!!E.shn;}
function mazeTick(dt){const on=!!(state&&state.maze);
  if(on&&(!MZ.on||MZ.lastBuild!==state)){MZ.on=true;mzBuild(state);MZ.chest=false;MZ.inSafe=null;setTimeout(()=>{if(MZ.on&&!MZRD.on)toast('Something purple moves along these walls… and the tallest ones, a quarter of the way round, hide something much bigger',true);},1600);}
  if(!on&&MZ.on){MZ.on=false;mzClear();MZ.lastBuild=null;}
  if(!on)return;
  try{bossTick(dt);}catch(e){if(!window._bossErr){window._bossErr=1;console.error(e);}}
  if(MZ_TPL&&!MZRD.on&&!COMZ.g&&!MZ.mons.length&&!MZ.respawn.length){for(let i=mzMany(MZ_N_MON);i>0;i--)mzSpawnOne(false);for(let i=mzMany(MZ_N_WALL);i>0;i--)mzSpawnOne(true);}
  mzRanks();
  const now=performance.now()/1000,cam=camera.position;let me=fp&&!fp.inRocket?fp.p.clone().normalize():null,meCell=me?mzCellOf(me):-1,meSafe=me?MZ.safe.has(meCell):true;if(me&&!MZRD.on&&MZ.inSafe!==null&&meSafe!==MZ.inSafe)toast(meSafe?'🛡️ The clearing · nothing follows you in here':'🌀 Into the maze · stay out of reach of the purple things');if(me)MZ.inSafe=meSafe;
  while(MZ.respawn.length&&MZ.respawn[0]<now&&MZ_TPL){MZ.respawn.shift();mzSpawnOne(Math.random()<.25);}
  mzTrack(dt);mzBits(dt);let ign=typeof playerIgnored==='function'&&playerIgnored();
  const crowd=mzLevel().en;let mk=1;/* bodies made in one frame */for(let i=MZ.mons.length-1;i>=0;i--){const E=MZ.mons[i];/* friends out there: whom it is after stands in your place for its turn */if(COMZ.on&&!COMZ.g){const q=COMZ.turn(E);me=q.me;meCell=q.c;meSafe=q.safe;ign=q.ign;}const w=mzWorld(E),dc=w.distanceTo(cam),near=E.hall&&!(COMR.on&&dc>75)||MZRD.on&&COMZ.on&&!COMZ.g&&COMZ.near(E)||dc<(MZRD.on?38:MZ_VIEW)&&(dc<32||crowd<=1||mzShown(E,cam));MZ.hallE=E.hall?1:0;E.near=fp?w.distanceTo(fp.p.clone().multiplyScalar(R)):99;
    if(near&&!E.mdl&&MZ_TPL&&mk-->0){MZ.made=1;E.mdl=mzModel();mzPlay(E,'Idle');/* half of them are on a wall when you come */if(!E.wl&&!E.coW&&E.near>14&&Math.random()<(E.lurk?1:.4))mzWallPut(E);}mzAim(E,near&&!!E.mdl&&!E.dead);
    if(E.mdl&&near!==(E.mdl.root.parent===MZ.g)){if(near)MZ.g.add(E.mdl.root);else MZ.g.remove(E.mdl.root);}
    if(E.dead){E.fall+=dt;if(E.mdl)mzPose(E,dt);if(E.fall>2.1){mzMdlOff(E);MZ.mons.splice(i,1);}continue;}if(COMZ.g){COMZ.step(E,dt,near);continue;}if(E.role&&MZRN.role(E,dt,near))continue;/* the Depths' own (13h7) */if(E.hall&&bossHallMon(E,dt))continue;
    const dme=me?w.distanceTo(me.clone().multiplyScalar(R+(E.hall?fp.y||0:0))):1e9,hunt=me&&!ign&&!meSafe&&!(NSM.L.length&&NSM.between(w));
    if(E.mode==='drop'){E.drop.t+=dt;if(E.drop.t>=E.drop.T){E.mode='chase';E.b.vy=-3.4;if(E.near<16)try{sample('impact-medium-soft',{rate:.8,g:.4*(1-E.near/16)});}catch(e){}}if(E.mdl&&near){mzPlay(E,'Idle');mzPose(E,dt);}continue;}
    if(!near&&E.mode!=='chase'&&!(COMZ.on&&COMZ.near(E))){continue;}
    let speed=0;
    if(E.mode==='attack'){E.clipT+=dt;const dur=mzClip('Bite');if(!E.hitDone&&E.clipT>.5){E.hitDone=true;if(me&&dme<MZ_MS*1.25&&!ign)mzBonk(E,'Bite');}
      if(me){const t=me.clone().addScaledVector(E.p,-me.dot(E.p));if(t.lengthSq()>1e-9)E.h.lerp(t.normalize(),Math.min(1,dt*6)).normalize();}
      if(E.clipT>=dur){E.mode='chase';E.atkT=now+.6;}}
    else if(E.mode==='jump'||E.mode==='sting')mzAttack(E,dt,now,me,dme,ign);
    else if(hunt&&dme<(E.hall?99:(E.mad>0?26:17)*needNotice())&&(E.hall||E.mode==='chase'||E.mad>0||MZ.hn<MZ.hc)){if(E.mode!=='chase')MZ.hn++;E.mad=Math.max(0,(E.mad||0)-dt);E.mode='chase';
      const direct=dme<7&&mzLine(E.p,me);let tgt=null;
      if(direct)tgt=me;else if(E.hall)tgt=bossHallWay(E,me);else{const n=mzNext(E.cell,meCell,Math.round(14*needNotice()));if(n>=0)tgt=mzCellDir(n);else E.mode='wander';}
      if(tgt){const t=tgt.clone().addScaledVector(E.p,-tgt.dot(E.p));if(t.lengthSq()>1e-10)E.h.lerp(t.normalize(),Math.min(1,dt*7)).normalize();speed=(dme>MZ_MS*.95&&!mzHold(E,dme)?3.9:0)*mzPace(E);}
      const ln=dme<13&&mzLine(E.p,me),legs=mzLegsLeft(E);
      if(E.wl&&(E.wl.go||E.wl.c!=null)){/* going over: nothing else */}
      else if(E.wl&&E.wl.a>.9){/* off the wall, at you */if(ln&&dme>1.8&&dme<10.5&&now>E.jumpT&&Math.random()<dt*2.2&&mzSees(E)){mzStart(E,'jump');speed=0;}else if(dme<2.2)E.wl.T=0;else if(ln&&mzHas(E,'tail')&&dme>3&&dme<8&&now>(E.stT||0)&&Math.random()<dt*.5&&mzSees(E)){mzStart(E,'sting');speed=0;}}
      else if(dme<MZ_MS*1.05&&now>E.atkT&&!E.wl&&mzSees(E)&&mzTurn(E)){E.hitDone=false;E.clipT=0;E.mode='attack';E.atk='Bite';mzPlay(E,'Bite',{once:true,fade:.12});speed=0;}
      else if(ln&&!E.wl&&mzHas(E,'tail')&&dme>2.6&&dme<8.4&&now>E.atkT&&now>(E.stT||0)&&Math.random()<dt*1.1){mzStart(E,'sting');speed=0;}
      else if(ln&&legs>=3&&!E.wl&&dme>4&&dme<12.5&&now>E.jumpT&&Math.random()<dt*1.2){mzStart(E,'jump');speed=0;}}
    else{if(E.mode==='chase')E.mode='wander';
      if(E.mode==='idle'){E.idleT-=dt;if(E.idleT<=0)E.mode='wander';}
      else{if(E.to<0||E.to===E.cell){const G=mzGrid(),opts=[];for(let s=0;s<4;s++){const n=G.nb[E.cell*4+s];if(MZ.open.has(mzEdge(E.cell,n))&&!mzNoGo(n)&&n!==E.prevCell)opts.push(n);}
          if(!opts.length){const n=E.prevCell;E.to=n>=0?n:E.cell;}else E.to=opts[Math.floor(Math.random()*opts.length)];
          if(!E.wl&&Math.random()<.12){E.mode='idle';E.idleT=1.5+Math.random()*3;}}
        const tc=mzCellDir(E.to),t=tc.clone().addScaledVector(E.p,-tc.dot(E.p));if(t.lengthSq()>1e-10)E.h.lerp(t.normalize(),Math.min(1,dt*4)).normalize();speed=(E.dash>0?2.3:0)*mzPace(E);/* scuttles: short dashes, short stops */E.dash=(E.dash??1)-dt;if(E.dash<-.35-.5*(E.ds||.5)){E.dash=.7+1.3*Math.random();E.ds=Math.random();}
        if(E.p.angleTo(tc)*R<.6){E.prevCell=E.cell;E.cell=E.to;E.to=-1;}}}
    /* it has weight: it gets up to speed and slows down */E.sp=(E.sp||0)+Math.max(-14*dt,Math.min(11*dt,speed-(E.sp||0)));if(E.mode==='jump'||E.mode==='sting')E.sp*=Math.pow(.001,dt);(E.vel||(E.vel=new THREE.Vector3())).copy(E.h).multiplyScalar(E.sp);if(E.wl||E.sp>.02&&!(E.j&&E.j.ph==='fly'))mzRun(E,dt);
    /* keep apart from each other */
    for(const O of MZ.mons){if(E.wl)break;if(O===E||O.dead||O.wl||E.mode==='jump'||mzLegsLeft(E)<2)continue;const dd=O.p.angleTo(E.p)*R;if(dd<2.2&&dd>1e-4){const away=E.p.clone().sub(O.p);away.addScaledVector(E.p,-away.dot(E.p)).normalize();mzStep(E,(2.2-dd)*.5*dt*4,away);}}
    if(E.mdl&&near){if(E.mode!=='attack'&&E.mode!=='jump'&&E.mode!=='sting')mzPlay(E,'Idle',{ts:1+E.sp*.3});mzPose(E,dt);}}MZ.hallE=0;if(COMZ.on)COMZ.rest();}
/* move along the ground, sliding along walls, never into the clearing */
function mzStep(E,dist,dir){dir=dir||E.h;const ax=new THREE.Vector3().crossVectors(E.p,dir).normalize(),np=E.p.clone().applyAxisAngle(ax,dist/R).normalize(),c=mzCellOf(np);
  if(c!==E.cell){if(!mzPass(E.cell,c)||mzNoGo(c))return false;E.prevCell=E.cell;E.cell=c;if(E.to===c)E.to=-1;}
  if(mazePen(np,.9)>0&&mazePen(np,.9)>mazePen(E.p,.9))return false;E.p.copy(np);E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();return true;}

