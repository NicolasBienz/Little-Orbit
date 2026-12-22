/* ---------- The Red Monster (13i): the Maze's boss ----------
   The user's red monster (models/redboss.glb, made by blender/red_monster/prep.py from their Tripo model: the arms are gone,
   and its hands, which had four to six digits, are the user's four-finger cartoon gloves from models/hands, painted red):
   a gem-shaped head with eight eyes and a mouth full of teeth, hovering on a churning heap of clouds, and 28 floating hands. He lives in a round hall of the maze (st.mzBoss, cells within BOSS_ROOM m, set in
   mazeNew a quarter of the way round from the landing). Its walls are BOSS_WALL m tall, taller than he is, so he can't be
   seen from outside; it has two doors and he faces the one on the landing's side (13h: mzCarve, mzWallH).
   - Hands float on their own (bob, drift, sway). In the fight one or two at a time wind up: the hand swells, flies over a
     spot within 5 m of you (a red ring marks it) and slams down: inside the ring you lose a heart and are thrown.
     Then it shrinks and floats back to its place.
   - The hands are steps (fpGround is wrapped): a spiral stair up round him, then a platform in front of each eye
     (bossLayout). A hand you stand on carries you as it drifts; hands near you never attack.
   - Clouds (instanced toon puffs with ink, like the sky's) turn round under his head in rings round a dense core,
     so nothing below his head ever shows. They and his head are solid (fpBlocked is wrapped; the head is a height field
     of its mesh, bossHF).
   - His eyes always look at you (each turns in its socket, within 55° of straight out), blink now and then, and his jaw
     drops in a roar (vertex shader: the lower jaw turns about a hinge at the back of the mouth, aJaw weights).
   - His eyes are his weak spot: a melee hit (left click within BOSS_REACH, with any tool or a bare fist) shuts one for good
     and his head butts you away, off the stairs, so you climb again. All eight shut: he roars, his hands drop, he sinks
     into the clouds and they blow away; gold, crystals and XP.
   - You have BOSS_HP hearts in his hall (#bossHud). At none you're knocked out and wake outside his front door with full
     hearts; the eyes you shut stay shut. */
var BOSS_S=50,BOSS_ROOM=27,BOSS_WALL=31,BOSS_HC=16,BOSS_HP=5,BOSS_REACH=3.6,BOSS_REACH_PLAN=2.7,BOSS_STEP=.8,BOSS_CLOUD_R=6.6;
var BOSS={tpl:null,g:null,live:false,st:null,pend:null,mode:'sleep',t:0,hands:[],eyes:[],hp:BOSS_HP,inv:0,fling:null,shake:0,fx:[],done:false};
const _bA=new THREE.Vector3(),_bB=new THREE.Vector3(),_bC=new THREE.Vector3(),_bM=new THREE.Matrix4(),_bQ=new THREE.Quaternion(),_bY=new THREE.Vector3(0,1,0);
const bossSm=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k);};
/* ---- the model ---- */
/* the lower jaw: everything under the line of the lips (model units, y up, the face looking +z), fading out behind the
   hinge at the back of the mouth */
const BOSS_HINGE=new THREE.Vector3(0,.335,-.13);
function bossJawW(x,y,z){const line=.355+(z+.04)*.275;return bossSm(-.004,.014,line-y)*bossSm(-.17,-.12,z);}
const BOSS_JAW_GLSL=`attribute float aJaw;uniform float uJaw;
vec3 bossJaw(vec3 p,float a){vec3 h=vec3(0.,.335,-.13),q=p-h;float c=cos(a),s=sin(a);return h+vec3(q.x,q.y*c-q.z*s,q.y*s+q.z*c);}
vec3 bossJawN(vec3 n,float a){float c=cos(a),s=sin(a);return vec3(n.x,n.y*c-n.z*s,n.y*s+n.z*c);}`;
/* ink: the inflated back faces, about the same thickness on screen near and far */
function bossInk(jaw){return new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uJaw:{value:0},w:{value:.0026}},
  vertexShader:(jaw?BOSS_JAW_GLSL:'uniform float uJaw;')+`uniform float w;void main(){vec3 p=position,n=normal;${jaw?'p=bossJaw(p,uJaw*aJaw);n=bossJawN(n,uJaw*aJaw);':''}
    vec4 mv=modelViewMatrix*vec4(p,1.);vec3 nn=normalize(normalMatrix*n);mv.xyz+=nn*clamp(-mv.z*w,.012,.22);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`void main(){gl_FragColor=vec4(.03,.01,.01,1.);}`});}
loadModel('redboss','redboss.json',sc=>{sc.updateMatrixWorld(true);const M={};
  sc.traverse(o=>{if(o.isMesh){const g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);g.computeBoundingBox();M[o.name]={g,o};}});
  const T={hands:[]};
  /* the head: jaw weights, and a height field of its top and bottom for standing on it and bumping into it */
  {const g=M.head.g,P=g.attributes.position,w=new Float32Array(P.count);for(let i=0;i<P.count;i++)w[i]=bossJawW(P.getX(i),P.getY(i),P.getZ(i));g.setAttribute('aJaw',new THREE.BufferAttribute(w,1));
    T.head=g;T.headMap=M.head.o.material.map;T.hc=g.boundingBox.getCenter(new THREE.Vector3());T.hf=bossHF(g);
    try{T.eyes=JSON.parse(M.head.o.userData.eyes||'[]');}catch(e){T.eyes=[];}}
  T.teeth=M.teeth.g;T.teethMap=M.teeth.o.material.map;T.arcs=M.arcs.g;T.drool=M.drool.g;
  for(const k of Object.keys(M).filter(k=>/^hand_/.test(k)).sort()){const g=M[k].g,P=g.attributes.position,ys=[];for(let i=0;i<P.count;i++)ys.push(P.getY(i));ys.sort((a,b)=>a-b);
    const ext=M[k].o.userData.ext||[.05,.03,.05];T.hands.push({g,ext,pose:M[k].o.userData.pose||k.slice(5),top:ys[Math.floor(ys.length*.88)],bot:ys[Math.floor(ys.length*.08)],size:Math.max(ext[0],ext[2])});}
  BOSS.tpl=T;if(BOSS.pend)bossSetup(BOSS.pend);});
/* top and bottom of the head over a grid in its own x/z (model units), grown by a cell so you keep a little clear of it */
function bossHF(g){const bb=g.boundingBox,N=48,x0=bb.min.x-.01,z0=bb.min.z-.01,dx=(bb.max.x-bb.min.x+.02)/N,dz=(bb.max.z-bb.min.z+.02)/N;
  const top=new Float32Array(N*N).fill(-1e9),bot=new Float32Array(N*N).fill(1e9),P=g.attributes.position,I=g.index,a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),q=new THREE.Vector3();
  const put=v=>{const i=Math.floor((v.x-x0)/dx),j=Math.floor((v.z-z0)/dz);if(i<0||j<0||i>=N||j>=N)return;const k=i*N+j;if(v.y>top[k])top[k]=v.y;if(v.y<bot[k])bot[k]=v.y;};
  const n=I?I.count:P.count;for(let t=0;t<n;t+=3){const ia=I?I.getX(t):t,ib=I?I.getX(t+1):t+1,ic=I?I.getX(t+2):t+2;a.fromBufferAttribute(P,ia);b.fromBufferAttribute(P,ib);c.fromBufferAttribute(P,ic);
    const L=Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a)),m=Math.max(1,Math.ceil(L/Math.min(dx,dz)*1.5));
    for(let u=0;u<=m;u++)for(let v=0;v<=m-u;v++){q.copy(a).multiplyScalar(1-(u+v)/m).addScaledVector(b,u/m).addScaledVector(c,v/m);put(q);}}
  const T2=top.slice(),B2=bot.slice();for(let i=0;i<N;i++)for(let j=0;j<N;j++){const k=i*N+j;for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=N||jj>=N)continue;const kk=ii*N+jj;if(top[kk]>T2[k])T2[k]=top[kk];if(bot[kk]<B2[k])B2[k]=bot[kk];}}
  return{N,x0,z0,dx,dz,top:T2,bot:B2,cx:(bb.min.x+bb.max.x)/2,cz:(bb.min.z+bb.max.z)/2,hx:(bb.max.x-bb.min.x)/2,hz:(bb.max.z-bb.min.z)/2};}
function bossHFAt(F,x,z){const i=Math.floor((x-F.x0)/F.dx),j=Math.floor((z-F.z0)/F.dz);if(i<0||j<0||i>=F.N||j>=F.N)return null;const k=i*F.N+j;return F.top[k]>-1e8?k:null;}
/* the eye: cream with a green iris and a black pupil round its +y pole (a sphere's top rows), turned to look */
var BOSS_EYE_TEX=null;
function bossEyeTex(){if(BOSS_EYE_TEX)return BOSS_EYE_TEX;const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#0b0806');g.addColorStop(.085,'#0b0806');g.addColorStop(.095,'#1f5e1c');g.addColorStop(.17,'#3fa83a');g.addColorStop(.225,'#2a7426');g.addColorStop(.235,'#d8b86a');g.addColorStop(.6,'#f1dca0');g.addColorStop(1,'#e8c88a');
  x.fillStyle=g;x.fillRect(0,0,64,256);x.strokeStyle='rgba(170,30,20,.55)';x.lineWidth=1.4;for(let i=0;i<14;i++){let px=Math.random()*64,py=256;x.beginPath();x.moveTo(px,py);for(let k=0;k<6;k++){py-=18+Math.random()*10;px+=(Math.random()-.5)*10;x.lineTo(px,py);}x.stroke();}
  x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(20,14,5,0,7);x.fill();   /* a glint by the pupil */
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;BOSS_EYE_TEX=t;return t;}
/* the cloud puffs: the sky's cloud shapes (03), cel shaded with ink; materials of their own (the sky fades its clouds) */
var BOSS_CM=null;
function bossCloudMats(){if(BOSS_CM)return BOSS_CM;const body=new THREE.MeshToonMaterial({color:new THREE.Color('#f3eef8'),gradientMap:CLOUD_TOON});
  body.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','{float l=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=mix(gl_FragColor.rgb*vec3(.8,.82,1.06),gl_FragColor.rgb,smoothstep(.5,.95,l));}\n#include <dithering_fragment>');};
  body.customProgramCacheKey=()=>'bosscloud';const ink=new THREE.MeshBasicMaterial({color:0x1a1424,side:THREE.BackSide});
  ink.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(normal)*.035;');};ink.customProgramCacheKey=()=>'bosscloudink';
  BOSS_CM={body,ink,geos:[cloudGeo(4),cloudGeo(5),cloudGeo(6)]};return BOSS_CM;}
/* ---- building him in his hall ---- */
function bossClear(){if(BOSS.g&&BOSS.g.parent)BOSS.g.parent.remove(BOSS.g);for(const f of BOSS.fx)if(f.o.parent)f.o.parent.remove(f.o);BOSS.fx=[];BOSS.g=null;BOSS.live=false;BOSS.st=null;BOSS.pend=null;BOSS.hands=[];BOSS.eyes=[];
  BOSS.fling=null;BOSS.mode='sleep';BOSS.done=false;BOSS.hp=BOSS_HP;const h=$('bossHud');if(h)h.hidden=true;}
function bossSetup(st){bossClear();if(!st||!st.mzBoss)return;if(!BOSS.tpl){BOSS.pend=st;return;}const T=BOSS.tpl,S=BOSS_S;
  const C=new THREE.Vector3(...st.mzBoss).normalize();let F=null;const D=(MZ.doors||[])[0];
  if(D){F=mzCellDir(D.n);F.addScaledVector(C,-F.dot(C));}if(!F||F.lengthSq()<1e-8)F=basisAt(C)[0].clone();F.normalize();const X=new THREE.Vector3().crossVectors(C,F).normalize();
  const g=new THREE.Group();g.matrixAutoUpdate=false;g.matrix.makeBasis(X,C,F).setPosition(C.clone().multiplyScalar(R));g.matrixWorld.copy(g.matrix);
  Object.assign(BOSS,{g,st,C,F,X,live:true,gone:false,paid:0,koT:0,koMove:0,compiled:0,t0:null,mode:'sleep',t:0,hp:BOSS_HP,inv:0,fling:null,done:false,dead:0,roar:null,lunge:0,atkT:4,roarT:9,shake:0});
  const skin=new THREE.MeshToonMaterial({color:new THREE.Color('#c72a1d'),gradientMap:toonGrad}),ink=bossInk(false);
  /* the head, teeth, the two thin arcs and the drool, in model units under a pivot at the head's centre */
  const piv=new THREE.Group();piv.position.set(0,BOSS_HC,0);g.add(piv);const hm=new THREE.Group();hm.scale.setScalar(S);hm.position.copy(T.hc).multiplyScalar(-S);piv.add(hm);
  const hmat=new THREE.MeshToonMaterial({map:T.headMap,gradientMap:toonGrad});const jawU={value:0};hmat.userData.jaw=jawU;
  hmat.onBeforeCompile=sh=>{sh.uniforms.uJaw=jawU;sh.vertexShader=BOSS_JAW_GLSL+'\n'+sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=bossJawN(objectNormal,uJaw*aJaw);').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=bossJaw(position,uJaw*aJaw);');};
  hmat.customProgramCacheKey=()=>'bosshead';
  const hInk=bossInk(true);hInk.uniforms.uJaw=jawU;
  const add=(geo,mat,ik)=>{const m=new THREE.Mesh(geo,mat);m.frustumCulled=false;hm.add(m);if(ik){const k=new THREE.Mesh(geo,ik);k.frustumCulled=false;k.userData.ink=1;k.raycast=()=>{};m.add(k);}return m;};
  add(T.head,hmat,hInk);add(T.teeth,new THREE.MeshToonMaterial({map:T.teethMap,gradientMap:toonGrad}),ink);add(T.arcs,skin,ink);add(T.drool,skin,ink);
  BOSS.piv=piv;BOSS.hm=hm;BOSS.jaw=jawU;
  /* the eyes: each a sphere turned to look, with an upper and a lower lid (half shells in his skin colour) */
  const eg=new THREE.SphereGeometry(1,28,20),lg=new THREE.SphereGeometry(1.07,28,12,0,Math.PI*2,0,Math.PI/2),emat=new THREE.MeshToonMaterial({map:bossEyeTex(),gradientMap:toonGrad});
  const lidM=new THREE.MeshToonMaterial({color:new THREE.Color('#c42a1c'),gradientMap:toonGrad}),lidShut=new THREE.MeshToonMaterial({color:new THREE.Color('#5c1230'),gradientMap:toonGrad});BOSS.lidShut=lidShut;
  const O=new THREE.Vector3(T.hc.x,T.hc.y-.005,T.hc.z-.07);   /* a point deep in the head: each eye faces away from it */
  BOSS.eyes=T.eyes.map((e,i)=>{const c=new THREE.Vector3(...e.c),r=(e.rmax||e.r*1.4)*.95,n=c.clone().sub(O).normalize();c.addScaledVector(n,-r*.18);
    const up=new THREE.Vector3(0,1,0),ex=new THREE.Vector3().crossVectors(up,n).normalize(),ez=new THREE.Vector3().crossVectors(n,ex).normalize();
    const grp=new THREE.Group();grp.position.copy(c);hm.add(grp);const ball=new THREE.Mesh(eg,emat);ball.scale.setScalar(r);grp.add(ball);const bk=new THREE.Mesh(eg,ink);bk.userData.ink=1;ball.add(bk);
    const lids=[0,1].map(()=>{const l=new THREE.Mesh(lg,lidM);l.scale.setScalar(r);grp.add(l);const k=new THREE.Mesh(lg,ink);k.userData.ink=1;l.add(k);return l;});
    ball.quaternion.setFromUnitVectors(_bY,n);
    return{i,c,r,n,ex,ez,grp,ball,lids,shut:false,blink:0,bT:1+Math.random()*5,look:n.clone(),cl:0};});
  /* the hands: the user's four-finger cartoon gloves (five poses), made by bossLayout, as many as the stairs need */
  BOSS.hmats={skin,ink,g,byPose:Object.fromEntries(T.hands.map(h=>[h.pose,h]))};BOSS.hands=[];
  try{bossLayout();}catch(e){console.error('boss layout',e);B_layoutFallback();}
  /* the clouds */
  const CM=bossCloudMats(),puffs=[];const rings=[[.3,7.5,9,3.8],[2.3,7.1,9,3.65],[4.3,6.7,9,3.5],[6.2,6.3,8,3.35],[7.9,5.8,8,3.2],[9.1,5.0,7,2.9]];
  rings.forEach(([h,r,n,s],ri)=>{const w=(ri%2?-1:1)*(.1+.025*ri);for(let k=0;k<n;k++)puffs.push({h,r:r+(k%2)*.5,a:k/n*Math.PI*2+ri*.7,w,s:s*(.92+.16*((k*7)%5)/4),v:(k+ri)%3,ph:k*1.7+ri});});
  for(const h of[1.4,3.9,6.3,8.4])puffs.push({h,r:1.2,a:h,w:.07,s:4.4,v:Math.floor(h)%3,ph:h*2});
  const cnt=[0,0,0];for(const p of puffs)cnt[p.v]++;
  BOSS.cl={puffs,im:CM.geos.map((geo,v)=>{const b=new THREE.InstancedMesh(geo,CM.body,cnt[v]),k=new THREE.InstancedMesh(geo,CM.ink,cnt[v]);b.frustumCulled=k.frustumCulled=false;k.userData.noShadow=1;k.userData.ink=1;b.userData.noRecv=1;g.add(k,b);return{b,k};})};
  /* the effects' shapes and materials, hidden, so his first shader build (renderer.compile in bossTick) covers them too */
  {const M=bossFxMats();for(const[ge,ma]of[[M.ring,M.red],[M.disc,M.redFill],[M.wave,M.white],[CM.geos[0],M.dust]]){const m=new THREE.Mesh(ge,ma);m.visible=false;g.add(m);}}
  bossClouds(0);bossPose(0);}
/* ---- the staircase: a platform in front of each eye, a spiral up to the lowest one, and the rest floating up round
   his head. Positions in his frame (x right, y up, z where he faces), metres; y is the height of the hand's top ---- */
function bossHeadLocal(e){/* an eye's centre and facing in his frame (the head at rest) */const S=BOSS_S,T=BOSS.tpl;return{p:e.c.clone().sub(T.hc).multiplyScalar(S).add(new THREE.Vector3(0,BOSS_HC,0)),n:e.n.clone()};}
/* is any of the head inside a disc (x,z, radius rad) between heights y0 and y1 (his frame, head at rest)? */
function bossHeadIn(x,z,rad,y0,y1){const T=BOSS.tpl,F=T.hf,S=BOSS_S;for(let k=0;k<9;k++){const a=k*Math.PI/4,rr=k===8?0:rad,px=x+Math.cos(a)*rr,pz=z+Math.sin(a)*rr;
    const mx=px/S+T.hc.x,mz=pz/S+T.hc.z,c=bossHFAt(F,mx,mz);if(c==null)continue;const top=(F.top[c]-T.hc.y)*S+BOSS_HC,bot=(F.bot[c]-T.hc.y)*S+BOSS_HC;if(top>y0&&bot<y1)return true;}return false;}
function bossLayout(){const B=BOSS;
  const sizeFor=(h,lo,hi)=>{const m=Math.max(h.t.ext[0],h.t.ext[2]);h.s=Math.min(hi,Math.max(lo,m*BOSS_S))/m;};
  /* platforms in front of the eyes: as few as can be, each set out from the head (clear of it, and of you standing on it)
     with every eye it serves within reach of your chest from somewhere on it. Start with one per eye, merge while that holds */
  const EL=B.eyes.map(e=>{const L=bossHeadLocal(e);return{i:e.i,p:L.p,n:L.n,r:e.r*BOSS_S};}),RS=1.4;   /* how far from a platform's middle you can stand: the gloves are ~1.5 m from middle to edge */
  const place=(G,force)=>{const c=new THREE.Vector3(),n=new THREE.Vector3();let y0=1e9;for(const e of G){c.add(e.p);n.add(e.n);y0=Math.min(y0,e.p.y-1.2);}c.divideScalar(G.length);n.y=0;if(n.lengthSq()<1e-4)n.set(0,0,1);n.normalize();
    let best=null;/* straight out from the eyes first, then turned toward his front (the sides of the head stick out further);
       and higher, to stand over the bulge of his cheeks, with the eye level with your knees at most */
    for(const up of[0,.5,1,1.5])for(const turn of[0,.35,.7,1]){const y=y0+up,dir=n.clone().lerp(new THREE.Vector3(0,0,1),turn);if(dir.lengthSq()<1e-4)continue;dir.normalize();
      let d=1.5;for(;d<12;d+=.2){if(!bossHeadIn(c.x+dir.x*d,c.z+dir.z*d,2.2,y-1.4,y+2.1))break;}const x=c.x+dir.x*d,z=c.z+dir.z*d;let worst=0;
      for(const e of G){const dx=e.p.x-x,dz=e.p.z-z,hd=Math.hypot(dx,dz),k=Math.min(RS,hd)/(hd||1),sx=x+dx*k,sz=z+dz*k;worst=Math.max(worst,Math.hypot(e.p.x-sx,e.p.y-(y+1.15),e.p.z-sz)-e.r);}
      if(!best||worst<best.worst-.05)best={x,z,y,eyes:G.map(e=>e.i),G,worst};}
    return best&&(force||best.worst<=BOSS_REACH_PLAN)?best:null;};   /* planned well inside the swing's reach (BOSS_REACH), for the bobbing */
  let M=EL.map(e=>place([e],true));
  for(;;){let best=null;for(let a=0;a<M.length;a++)for(let b=a+1;b<M.length;b++){const q=place([...M[a].G,...M[b].G]);if(!q)continue;const d=Math.hypot(M[a].x-M[b].x,M[a].z-M[b].z,(M[a].y-M[b].y)*2);if(!best||d<best.d)best={a,b,q,d};}
    if(!best)break;M=M.filter((_,i)=>i!==best.a&&i!==best.b);M.push(best.q);}
  M.sort((a,b)=>a.y-b.y);B.facePlats=M;
  /* from the floor to the lowest platform: a spiral (radius ~12.5 m) that turns in toward it at the end */
  const F0=M[0],thF=Math.atan2(F0.x,F0.z),rF=Math.hypot(F0.x,F0.z),N=Math.ceil((F0.y-.85)/BOSS_STEP),rs=12.5,dth=3.7/rs;
  const route=[];for(let k=0;k<N;k++){const y=.85+k*(F0.y-.85)/N,blend=bossSm(N-4,N,k+1),r=rs+(rF+3.4-rs)*blend,th=thF+(N-k)*dth*(1-.35*blend);route.push({x:Math.sin(th)*r,z:Math.cos(th)*r,y,role:'stair'});}
  /* the platforms, nearest first from the top of the stairs (a low one before a high one), with an extra hand wherever a
     hop is too far up (more than a step) or across (more than 4.4 m centre to centre: the hands are 4-5 m wide) */
  let prev=route[route.length-1];const left=M.slice();
  while(left.length){left.sort((a,b)=>(Math.hypot(a.x-prev.x,a.z-prev.z)+Math.max(0,a.y-prev.y)*3)-(Math.hypot(b.x-prev.x,b.z-prev.z)+Math.max(0,b.y-prev.y)*3));const p=left.shift();
    const gap=Math.hypot(p.x-prev.x,p.z-prev.z),dy=p.y-prev.y;const n=Math.max(Math.ceil(Math.abs(dy)/BOSS_STEP),Math.ceil(gap/4.4))-1;
    for(let k=1;k<=n;k++){const f=k/(n+1),x=prev.x+(p.x-prev.x)*f,z=prev.z+(p.z-prev.z)*f;let px=x,pz=z;for(let d=0;d<6&&bossHeadIn(px,pz,2,prev.y+dy*f-1.3,prev.y+dy*f+2);d+=.5){const L=Math.hypot(x,z)||1;px=x+x/L*d;pz=z+z/L*d;}route.push({x:px,z:pz,y:prev.y+dy*f,role:'link'});}
    route.push({x:p.x,z:p.z,y:p.y,role:'face',eyes:p.eyes});prev=p;}
  /* one hand for every place on the route (open and spread gloves make the best steps), and four more floating high
     round his head; every other one is mirrored into a left hand */
  const HM=B.hmats,STEP_P=['open','spread','open','grab','spread','open','fist','spread'],HIGH_P=['point','fist','grab','point'];
  const mk=(pose,i)=>{const t=HM.byPose[pose]||B.tpl.hands[i%B.tpl.hands.length],grp=new THREE.Group(),m=new THREE.Mesh(t.g,HM.skin);m.frustumCulled=false;grp.add(m);const k=new THREE.Mesh(t.g,HM.ink);k.frustumCulled=false;k.userData.ink=1;m.add(k);HM.g.add(grp);
    const h={i,t,grp,mesh:m,mir:i%2?-1:1,s:1,k:1,ph:Math.random()*6.28,w:.7+Math.random()*.5,slot:null,atk:null,L:new THREE.Vector3(),W:new THREE.Vector3(),Wp:new THREE.Vector3(),topR:0,yaw:0,drop:null};B.hands.push(h);return h;};
  route.forEach((r,i)=>{const h=mk(r.role==='face'?(i%2?'spread':'open'):STEP_P[i%STEP_P.length],i);sizeFor(h,r.role==='face'?2.4:1.9,r.role==='face'?2.9:2.6);h.slot=r;});
  HIGH_P.forEach((pose,j)=>{const h=mk(pose,route.length+j);sizeFor(h,1.6,2.4);const a=Math.PI*(.25+j*.5)+thF,r=9+(j%2)*2.2;h.slot={x:Math.sin(a)*r,z:Math.cos(a)*r,y:20+j*1.3,role:'high'};});
  for(const h of B.hands){h.slot.yaw=Math.random()*Math.PI*2;}
  B.route=route;}
/* if the layout ever fails: a plain spiral, so the fight still works */
function B_layoutFallback(){const B=BOSS,HM=B.hmats;B.route=[];for(const h of B.hands)if(h.grp.parent)h.grp.parent.remove(h.grp);B.hands=[];
  for(let i=0;i<24;i++){const t=B.tpl.hands[i%B.tpl.hands.length],grp=new THREE.Group(),m=new THREE.Mesh(t.g,HM.skin);grp.add(m);HM.g.add(grp);const th=i*.3,mx=Math.max(t.ext[0],t.ext[2]);
    B.hands.push({i,t,grp,mesh:m,mir:i%2?-1:1,s:2.2/mx,k:1,ph:Math.random()*6.28,w:1,slot:{x:Math.sin(th)*12.5,z:Math.cos(th)*12.5,y:.85+i*BOSS_STEP*.9,role:'stair',yaw:Math.random()*6.28},atk:null,L:new THREE.Vector3(),W:new THREE.Vector3(),Wp:new THREE.Vector3(),topR:0,yaw:0,drop:null});}}
/* his frame → world: a point whose x,z in his frame are given, y metres up the planet's radius (so things stand level
   on the curved floor, and x,z match what bossToLocal gives back) */
function bossWorld(x,y,z,out){const B=BOSS,Ry=R+y,a=x/Ry,b=z/Ry,c=Math.sqrt(Math.max(0,1-a*a-b*b));out=out||new THREE.Vector3();return out.copy(B.X).multiplyScalar(a).addScaledVector(B.F,b).addScaledVector(B.C,c).multiplyScalar(Ry);}
function bossToLocal(W,out){const B=BOSS;out=out||new THREE.Vector3();return out.set(W.dot(B.X),W.dot(B.C)-R,W.dot(B.F));}
/* ---- every frame ---- */
function bossPose(dt){const B=BOSS,t=B.t;
  /* the head: a slow bob and sway, a lunge when it butts you, shaking while it roars or dies */
  const roar=B.roar?bossSm(0,.25,B.roar.t)*(1-bossSm(B.roar.d-.45,B.roar.d,B.roar.t)):0,dying=B.dead?Math.min(1,B.dead/2.5):0;
  B.lunge=Math.max(0,B.lunge-dt*1.6);const lu=B.lunge>.75?(1-B.lunge)*4:B.lunge/.75,sh=roar*.06+dying*.12;
  const sink=B.dead>2.5?bossSm(2.5,6,B.dead):0;
  B.piv.position.set(Math.sin(t*23)*sh*.6,BOSS_HC+.3*Math.sin(t*.9)-sink*(BOSS_HC+4),lu*2.2);B.piv.rotation.set(-.04*Math.sin(t*.7)+lu*.18-roar*.08+Math.sin(t*31)*sh*.15,.05*Math.sin(t*.43)+Math.sin(t*27)*sh*.2,.03*Math.sin(t*.61));
  B.hm.scale.setScalar(BOSS_S*(1-sink*.35));
  B.jaw.value=.025+.02*Math.sin(t*1.3)+roar*(B.roar?B.roar.k:0)*.5+dying*.45;
  B.piv.updateMatrixWorld(true);}
/* where you are, in his frame (feet), or null */
function bossMe(){if(!fp||fp.inRocket||!BOSS.g)return null;const W=fp.p.clone().multiplyScalar(R+fp.y);const L=bossToLocal(W);L.y=fp.y;return L;}
function bossEyes(dt){const B=BOSS,me=fp&&!fp.inRocket?fp.p.clone().multiplyScalar(R+fp.y+1.5):null,inv=new THREE.Matrix4().copy(B.hm.matrixWorld).invert();
  const tgtM=me?me.applyMatrix4(inv):null;
  for(const e of B.eyes){/* look at you: within 55° of straight out of its socket */
    let d;if(tgtM&&!B.dead){d=tgtM.clone().sub(e.c).normalize();const a=d.angleTo(e.n);if(a>.96)d=e.n.clone().lerp(d,.96/a).normalize();}
    else{d=e.n.clone().addScaledVector(e.ex,.35*Math.sin(B.t*.5+e.i)).addScaledVector(e.ez,.25*Math.sin(B.t*.37+e.i*2)).normalize();}
    e.look.lerp(d,Math.min(1,dt*10)).normalize();e.ball.quaternion.setFromUnitVectors(_bY,e.look);
    /* blinking (now and then, sometimes all together); a shut eye stays shut */
    if(!e.shut){e.bT-=dt;if(e.bT<=0){e.blink=.001;e.bT=2.5+Math.random()*5;}if(e.blink>0){e.blink+=dt/.22;if(e.blink>=1)e.blink=0;}}
    const c=e.shut?1:B.dead?Math.min(1,B.dead/1.5):e.blink>0?Math.sin(e.blink*Math.PI):0;e.cl+=(c-e.cl)*Math.min(1,dt*(e.shut?6:30));
    const au=(-55+145*e.cl)*Math.PI/180,al=(-70+(e.shut?40:22)*e.cl)*Math.PI/180;
    e.lids[0].quaternion.setFromUnitVectors(_bY,_bA.copy(e.ez).multiplyScalar(Math.cos(au)).addScaledVector(e.n,Math.sin(au)).normalize());
    e.lids[1].quaternion.setFromUnitVectors(_bY,_bA.copy(e.ez).multiplyScalar(-Math.cos(al)).addScaledVector(e.n,Math.sin(al)).normalize());}}
function bossHands(dt){const B=BOSS,t=B.t;
  for(const h of B.hands){const s=h.slot,p=h.ph,A=h.atk,top=k=>h.t.top*h.s*k,bot=k=>-h.t.bot*h.s*k;
    /* idle: the slot, drifting, bobbing and turning a little (s.y is the height of the hand's top) */
    const ix=s.x+.3*Math.sin(t*.37*h.w+p),iz=s.z+.3*Math.sin(t*.29*h.w+p*1.3),itop=s.y+.22*Math.sin(t*.8*h.w+p*2);
    let x=ix,z=iz,k=1,cy=itop-top(1),yaw=s.yaw+.14*Math.sin(t*.21*h.w+p),tilt=.05*Math.sin(t*.5+p),roll=.05*Math.sin(t*.43+p*2);
    if(B.dead&&h.drop){/* he's beaten: the hands drop, bounce and tumble, then shrink away */const D=h.drop;D.vy-=14*dt;D.y=Math.max(D.floor,D.y+D.vy*dt);if(D.y===D.floor&&D.vy<0)D.vy*=-.25;D.r+=dt*D.spin;
      x=D.x;z=D.z;cy=D.y;yaw=D.yaw+D.r;tilt=D.r*.6;k=Math.max(.001,1-bossSm(4,6.5,B.dead));}
    else if(A){A.t+=dt;const e=(a,b)=>bossSm(a,b,A.t);
      if(A.ph==='grow'){const f=e(0,.75);k=1+.75*f;x+=(A.tx-x)*f*.3;z+=(A.tz-z)*f*.3;cy=itop-top(k)+2.5*f;tilt=-.3*f;if(A.t>=.75){A.ph='aim';A.t=0;A.x0=x;A.c0=cy;A.z0=z;}}
      else if(A.ph==='aim'){const f=e(0,.5);k=1.75;if(A.cy==null){/* over his head if the straight way passes near him */const dx=A.tx-A.x0,dz=A.tz-A.z0,L2=dx*dx+dz*dz||1,u=Math.max(0,Math.min(1,-(A.x0*dx+A.z0*dz)/L2)),near=Math.hypot(A.x0+dx*u,A.z0+dz*u);
          A.cy=near<12?BOSS_HC+16:Math.max(A.c0,A.ty+6.5)+4;}
        const a=1-f,cy2=a*a*A.c0+2*a*f*A.cy+f*f*(A.ty+6.5);x=A.x0+(A.tx-A.x0)*f;z=A.z0+(A.tz-A.z0)*f;cy=cy2;tilt=-.3;if(A.t>=.55){A.ph='slam';A.t=0;bossSnd('rush');}}
      else if(A.ph==='slam'){const f=Math.min(1,A.t/.16);k=1.75;x=A.tx;z=A.tz;cy=A.ty+6.5+(bot(k)-6.5)*f*f;tilt=-.3+.3*f;if(f>=1){A.ph='rest';A.t=0;bossImpact(h);}}
      else if(A.ph==='rest'){k=1.75;x=A.tx;z=A.tz;cy=A.ty+bot(k);tilt=0;if(A.t>=.7){A.ph='back';A.t=0;A.x0=x;A.c0=cy;A.z0=z;}}
      else if(A.ph==='back'){const f=e(0,1.5);k=1.75-.75*f;x=A.x0+(ix-A.x0)*f;z=A.z0+(iz-A.z0)*f;cy=A.c0+((itop-top(k))-A.c0)*f+Math.sin(f*Math.PI)*3;if(A.t>=1.5)h.atk=null;}}
    h.k=k;h.L.set(x,cy,z);h.yaw=yaw;
    bossWorld(x,cy,z,_bA);h.Wp.copy(h.W);h.W.copy(_bA);const Lc=bossToLocal(_bA,_bB);h.grp.position.copy(Lc);
    h.grp.rotation.set(tilt,yaw,roll,'YXZ');h.grp.scale.set(h.s*k*h.mir,h.s*k,h.s*k);h.topR=_bA.length()-R+top(k);h.cx=Lc.x;h.cz=Lc.z;}}
function bossClouds(dt){const B=BOSS,t=B.t,C=B.cl,m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),s=new THREE.Vector3();const n=[0,0,0];
  const go=B.dead>3?bossSm(3,7.5,B.dead):0;
  for(const P of C.puffs){const a=P.a+P.w*t,r=P.r*(1+go*2.2),sc=P.s*(1+.05*Math.sin(t*.9+P.ph))*(1-go*.95);p.set(Math.sin(a)*r,P.h+.35*Math.sin(t*.7+P.ph)+go*4,Math.cos(a)*r);
    e.set(.06*Math.sin(t*.5+P.ph),a+.15*Math.sin(t*.3+P.ph),.05*Math.sin(t*.4+P.ph*1.3));q.setFromEuler(e);s.setScalar(Math.max(.001,sc));m4.compose(p,q,s);
    const I=C.im[P.v];I.b.setMatrixAt(n[P.v],m4);I.k.setMatrixAt(n[P.v],m4);n[P.v]++;}
  for(const I of C.im){I.b.instanceMatrix.needsUpdate=I.k.instanceMatrix.needsUpdate=true;}}
/* ---- standing on him, bumping into him ---- */
function bossNear(d){return BOSS.live&&BOSS.g&&!BOSS.gone&&d.dot(BOSS.C)>.92;}   /* within ~40 m of the middle of the hall */
function bossGround(d,y,tol){if(!bossNear(d)||!(y<1e8))return -1e9;const B=BOSS,W=_bC.copy(d).normalize().multiplyScalar(R+y),L=bossToLocal(W,_bB);let best=-1e9;
  for(const h of B.hands){if(h.atk&&(h.atk.ph==='slam'||h.atk.ph==='aim'))continue;const dx=L.x-h.cx,dz=L.z-h.cz,c=Math.cos(h.yaw),s=Math.sin(h.yaw),u=dx*c-dz*s,v=dx*s+dz*c,a=h.t.ext[0]*h.s*h.k*.82,b=h.t.ext[2]*h.s*h.k*.82;
    if((u*u)/(a*a)+(v*v)/(b*b)>1)continue;if(h.topR<=y+tol&&h.topR>best)best=h.topR;}
  /* the top of his head */
  if(!B.dead){const T=B.tpl,inv=_bM.copy(B.hm.matrixWorld).invert(),m=_bA.copy(W).applyMatrix4(inv),c=bossHFAt(T.hf,m.x,m.z);if(c!=null){const top=y+(T.hf.top[c]-m.y)*B.hm.scale.x;if(top<=y+tol&&top>best)best=top;}}
  return best;}
function bossPen(d,y){if(!bossNear(d))return 0;const B=BOSS,yy=y<-1e8?0:y,W=_bC.copy(d).normalize().multiplyScalar(R+yy),L=bossToLocal(W,_bB);let pen=0;
  /* the clouds under his head */
  if(!B.dead||B.dead<3){const r=Math.hypot(L.x,L.z);if(yy<BOSS_HC-4.5&&r<BOSS_CLOUD_R+.4)pen=Math.max(pen,BOSS_CLOUD_R+.45-r);}
  /* his head: you're in its way if your body (feet to head) overlaps it where you stand, above a step */
  if(!B.dead){const T=B.tpl,inv=_bM.copy(B.hm.matrixWorld).invert(),sc=B.hm.scale.x,m=_bA.copy(W).applyMatrix4(inv),c=bossHFAt(T.hf,m.x,m.z);
    if(c!=null){const top=T.hf.top[c],bot=T.hf.bot[c],y0=m.y,y1=m.y+1.7/sc;if(y1>bot&&y0<top-.35/sc){const F=T.hf,q=Math.hypot((m.x-F.cx)/F.hx,(m.z-F.cz)/F.hz);pen=Math.max(pen,.3+Math.max(0,1.05-q)*3);}}}
  return pen;}
{const g0=fpGround;fpGround=function(d,y=Infinity,tol=.42){const h=g0(d,y,tol);if(!BOSS.live)return h;const b=bossGround(d,y,tol);return b>h?b:h;};}
{const b0=fpBlocked;fpBlocked=function(d,y=-1e9){if(BOSS.live){const p=bossPen(d,y);if(p>0)return p;}return b0(d,y);};}
/* the hand you're standing on, if any */
function bossHandUnder(){const B=BOSS;if(!fp||fp.jy!==0)return null;const W=_bC.copy(fp.p).multiplyScalar(R+fp.y),L=bossToLocal(W,_bB);
  for(const h of B.hands){if(h.atk&&(h.atk.ph==='slam'||h.atk.ph==='aim'))continue;const dx=L.x-h.cx,dz=L.z-h.cz,c=Math.cos(h.yaw),s=Math.sin(h.yaw),u=dx*c-dz*s,v=dx*s+dz*c,a=h.t.ext[0]*h.s*h.k*.82,b=h.t.ext[2]*h.s*h.k*.82;
    if((u*u)/(a*a)+(v*v)/(b*b)<=1&&Math.abs(fp.y-h.topR)<.12)return h;}return null;}
/* ---- the fight ---- */
function bossInRoom(){return!!(fp&&!fp.inRocket&&MZ.boss&&MZ.boss.has(mzCellOf(fp.p)));}
function bossStartAttack(me){const B=BOSS;if(B.hands.filter(h=>h.atk).length>=(B.eyes.filter(e=>e.shut).length>=4?2:1))return;
  const ok=B.hands.filter(h=>!h.atk&&h!==B.standOn&&Math.hypot(h.slot.x-me.x,h.slot.z-me.z,(h.slot.y-me.y)*.7)>9);if(!ok.length)return;const h=ok[Math.floor(Math.random()*ok.length)];
  /* a spot within 5 m of you, on the hall's floor and clear of the clouds and the walls */
  let tx=me.x,tz=me.z;for(let k=0;k<12;k++){const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*5;tx=me.x+Math.cos(a)*r;tz=me.z+Math.sin(a)*r;const rr=Math.hypot(tx,tz);if(rr>BOSS_CLOUD_R+1.5&&rr<BOSS_ROOM-5)break;}
  const rr=Math.hypot(tx,tz);if(rr<BOSS_CLOUD_R+1.5){tx*=(BOSS_CLOUD_R+1.5)/rr;tz*=(BOSS_CLOUD_R+1.5)/rr;}if(rr>BOSS_ROOM-5){tx*=(BOSS_ROOM-5)/rr;tz*=(BOSS_ROOM-5)/rr;}
  const ty=me.y>.5?me.y:0;h.atk={ph:'grow',t:0,tx,tz,ty};
  const rad=Math.max(h.t.ext[0],h.t.ext[2])*h.s*1.75*.85+.6;h.atk.rad=rad;bossRing(tx,ty,tz,rad,h);bossSnd('wind');}
function bossImpact(h){const B=BOSS,A=h.atk,me=bossMe();bossSnd('slam');B.shake=Math.max(B.shake,.5);bossWave(A.tx,A.ty,A.tz,A.rad);
  if(me&&!B.dead&&B.inv<=0&&Math.hypot(me.x-A.tx,me.z-A.tz)<A.rad&&Math.abs(me.y-A.ty)<2.4){B.hp--;B.inv=1.4;B.shake=1;
    const away=new THREE.Vector3(me.x-A.tx,0,me.z-A.tz);if(away.lengthSq()<1e-4)away.set(1,0,0);away.normalize();bossFling(away,9,5);
    try{tone(180,70,.3,'sawtooth',.1);}catch(e){}
    if(B.hp<=0)bossKO();else toast(`💥 Smashed! ${'❤️'.repeat(B.hp)}${'🖤'.repeat(BOSS_HP-B.hp)}`);}}
/* thrown: dir in his frame (horizontal), speed, upward speed */
function bossFling(dirL,v,vy){const B=BOSS,W=_bA.copy(B.X).multiplyScalar(dirL.x).addScaledVector(B.F,dirL.z);W.addScaledVector(fp.p,-W.dot(fp.p));if(W.lengthSq()<1e-8)return;
  B.fling={dir:W.normalize().clone(),v,t:0};fp.vy=Math.max(fp.vy||0,vy);fp.dj=1;fp.wr=null;}
function bossKO(){const B=BOSS;B.koT=1.5;toast('😵 Knocked out! You come to outside his hall',false);$('fade').style.opacity=1;B.fling=null;B.mode='sleep';
  for(const h of B.hands)if(h.atk&&h.atk.ph!=='back'){h.atk.ph='back';h.atk.t=0;h.atk.x0=h.L.x;h.atk.c0=h.L.y;h.atk.z0=h.L.z;}
  B.koMove=1;}
/* a moment after a knock-out (game time, so it keeps step with the frames): you wake outside his front door, hearts full */
function bossKOMove(){const B=BOSS;B.koMove=0;const D=(MZ.doors||[])[0];if(fp&&D){fp.p.copy(mzCellDir(D.n));const t=mzCellDir(D.c).sub(fp.p);t.addScaledVector(fp.p,-t.dot(fp.p));if(t.lengthSq()>1e-10)fp.f.copy(t.normalize());fp.y=groundH(fp.p);fp.vy=0;}
  B.hp=BOSS_HP;B.inv=2;B.fling=null;$('fade').style.opacity=0;}
/* a melee swing at one of his eyes (left click bare-handed, or where an axe or pickaxe stroke ends, toolImpact in 12c): of the open eyes within reach of your chest, the one you're looking at
   (closest to the middle of the view), or else the nearest */
function bossMelee(swung){const B=BOSS;if(!B.live||!B.g||B.dead||!fp||fp.inRocket)return false;const chest=fp.p.clone().multiplyScalar(R+fp.y+1.15),look=new THREE.Vector3();camera.getWorldDirection(look);let best=null,bs=1e9;
  for(const e of B.eyes){if(e.shut)continue;const w=e.grp.getWorldPosition(new THREE.Vector3()),r=e.r*B.hm.scale.x,d=w.distanceTo(chest)-r;if(d>BOSS_REACH)continue;
    const a=look.angleTo(w.clone().sub(camera.position)),sc=a<.9?a:1+d;if(sc<bs){bs=sc;best={e,w};}}
  if(!best)return false;if(!swung)try{toolAirSwing();}catch(e){}bossHitEye(best.e,best.w);return true;}
function bossHitEye(e,w){const B=BOSS;e.shut=true;e.lids[0].material=e.lids[1].material=B.lidShut;bossPow(w);bossSnd('eye');B.shake=Math.max(B.shake,.7);
  const left=B.eyes.filter(x=>!x.shut).length;
  if(!left){bossDie();return;}
  /* his head butts you away: off the stairs, so you have to climb back up */
  B.lunge=1;B.roar={t:0,d:1.1,k:.8};bossSnd('roar',.6);const me=bossMe();if(me){const away=new THREE.Vector3(me.x,0,me.z);if(away.lengthSq()<1e-4)away.set(0,0,1);away.normalize();bossFling(away,14,7.5);}
  toast(`👁️ Got one! ${left} eye${left===1?'':'s'} to go · he knocks you back down`,true);}
function bossDie(){const B=BOSS;B.dead=.001;B.roar={t:0,d:3,k:1};bossSnd('roar',1);bossSnd('die');B.shake=1.2;$('bossHud').hidden=true;
  for(const h of B.hands){h.atk=null;h.drop={x:h.L.x,y:h.L.y,z:h.L.z,vy:Math.random()*2,floor:-h.t.bot*h.s*h.k,yaw:h.yaw,r:0,spin:(Math.random()-.5)*3};}
  for(const f of B.fx)f.life=Math.min(f.life,.2);
  toast('👁️ The last eye shuts! The Red Monster is beaten',true);
}
/* the reward, once he's sunk into his clouds */
function bossPay(){const B=BOSS;B.paid=1;const r=profile.res;r.gold=(r.gold||0)+40;r.crystal=(r.crystal||0)+20;r.iron=(r.iron||0)+25;saveProfile();try{renderInv();}catch(e){}try{xpGain(350);}catch(e){}try{sample('celebration-popper',{g:.8});}catch(e){}
  toast('🏆 You beat the Red Monster! +40 gold nuggets, +20 crystals, +25 iron ore',true);}
/* ---- effects: the warning ring, the shock wave, the POW, sounds ---- */
function bossFrame(o,x,y,z){/* lay a flat thing on the ground (his frame) at x,z, y metres up */const W=bossWorld(x,y,z),L=bossToLocal(W),up=W.clone().normalize();
  o.position.copy(L);_bQ.setFromUnitVectors(_bY,_bA.set(up.dot(BOSS.X),up.dot(BOSS.C),up.dot(BOSS.F)).normalize());o.quaternion.copy(_bQ);}
/* the effects share a handful of shapes and materials, made once (no new shader to build in the middle of a fight) */
var BOSS_FXM=null;
function bossFxMats(){if(BOSS_FXM)return BOSS_FXM;const flat=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide});
  BOSS_FXM={ring:new THREE.RingGeometry(.82,1,48).rotateX(-Math.PI/2),disc:new THREE.CircleGeometry(.82,48).rotateX(-Math.PI/2),wave:new THREE.RingGeometry(.7,1,48).rotateX(-Math.PI/2),
    red:flat(0xff2a1a,.85),redFill:flat(0xff2a1a,.18),white:flat(0xfff4e0,.75),dust:new THREE.MeshToonMaterial({color:0xece4da,gradientMap:CLOUD_TOON})};return BOSS_FXM;}
function bossRing(x,y,z,rad,h){const M=bossFxMats(),m=new THREE.Mesh(M.ring,M.red);m.add(new THREE.Mesh(M.disc,M.redFill));
  m.scale.setScalar(rad);m.userData.r=rad;bossFrame(m,x,y+.06,z);m.renderOrder=4;BOSS.g.add(m);BOSS.fx.push({o:m,kind:'ring',h,life:9,t:0});}
function bossWave(x,y,z,rad){const M=bossFxMats(),m=new THREE.Mesh(M.wave,M.white);
  bossFrame(m,x,y+.1,z);m.userData.r=rad;m.scale.setScalar(rad);BOSS.g.add(m);BOSS.fx.push({o:m,kind:'wave',life:.55,t:0});
  /* dust: little cloud puffs rolling out and shrinking away */
  const CM=bossCloudMats();for(let i=0;i<7;i++){const a=i/7*Math.PI*2,p=new THREE.Mesh(CM.geos[i%3],M.dust);
    p.scale.setScalar(.55);bossFrame(p,x+Math.cos(a)*rad*.8,y+.2,z+Math.sin(a)*rad*.8);p.rotation.y=a;BOSS.g.add(p);BOSS.fx.push({o:p,kind:'dust',life:.9,t:0,dx:Math.cos(a),dz:Math.sin(a)});}}
var BOSS_POW=null;
function bossPow(w){if(!BOSS_POW){const c=document.createElement('canvas');c.width=256;c.height=160;const x=c.getContext('2d');x.translate(128,80);
    x.beginPath();for(let i=0;i<24;i++){const a=i/24*Math.PI*2,r=i%2?52:76;x.lineTo(Math.cos(a)*r*1.4,Math.sin(a)*r);}x.closePath();x.fillStyle='#ffd23a';x.fill();x.lineWidth=7;x.strokeStyle='#1a0d06';x.stroke();
    x.font='900 54px Fredoka, system-ui';x.textAlign='center';x.textBaseline='middle';x.lineWidth=9;x.strokeText('POW!',0,4);x.fillStyle='#e8231a';x.fillText('POW!',0,4);
    BOSS_POW=new THREE.CanvasTexture(c);BOSS_POW.colorSpace=THREE.SRGBColorSpace;}
  if(!BOSS_POW.mat)BOSS_POW.mat=new THREE.SpriteMaterial({map:BOSS_POW,depthTest:false,transparent:true});const s=new THREE.Sprite(BOSS_POW.mat);s.position.copy(bossToLocal(w));s.scale.set(4.2,2.6,1);s.renderOrder=9;BOSS.g.add(s);BOSS.fx.push({o:s,kind:'pow',life:.8,t:0});}
function bossFx(dt){const B=BOSS;for(let i=B.fx.length-1;i>=0;i--){const f=B.fx[i];f.t+=dt;const k=f.t/f.life;
    if(f.kind==='ring'){const A=f.h.atk;if(!A||A.ph==='back'||A.ph==='rest'||B.dead)f.life=Math.min(f.life,f.t+.15);const p=1+.06*Math.sin(f.t*14);f.o.scale.setScalar(f.o.userData.r*(f.life-f.t<.15?Math.max(.01,(f.life-f.t)/.15):p));}
    else if(f.kind==='wave'){f.o.scale.setScalar(f.o.userData.r*(1+k*2.2)*(1-k*.3));f.o.scale.y=1;}
    else if(f.kind==='dust'){f.o.position.x+=f.dx*dt*5*(1-k);f.o.position.z+=f.dz*dt*5*(1-k);f.o.scale.setScalar(Math.max(.01,(.55+k*.9)*(1-k*k)));}
    else if(f.kind==='pow'){const s=k<.15?k/.15:1-bossSm(.7,1,k);f.o.scale.set(4.2*s,2.6*s,1);}
    if(f.t>=f.life){if(f.o.parent)f.o.parent.remove(f.o);B.fx.splice(i,1);}}}
function bossSnd(k,g=1){try{const A=audio();if(!A||!SET.vol)return;
    if(k==='slam'){sample('impact-deep-hard',{g:1});noise(.5,180,.7,.35,'lowpass');}
    else if(k==='rush')sample('whoosh-medium-hard',{g:.8});
    else if(k==='wind'){ctone([[0,90],[.7,240]],{type:'sawtooth',g:.035,vib:[7,12]});}
    else if(k==='eye'){tone(620,180,.25,'square',.07);noise(.18,1400,1,.16,'bandpass');sample('impact-heavy-soft',{g:.9});}
    else if(k==='die'){sample('cinematic-slam-massive',{g:.8,at:.4});}
    else if(k==='roar'){bossRoar(g);}}catch(e){}}
/* the roar: a deep, rasping growl swelling and falling, with a rumble under it */
function bossRoar(g=1){const A=audio();if(!A||!SET.vol)return;const t=A.currentTime,dur=1.2+1.3*g,out=A.createGain();out.connect(sfxGain);
  out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(.42*g,t+.15);out.gain.setValueAtTime(.42*g,t+dur*.55);out.gain.exponentialRampToValueAtTime(.001,t+dur);
  const ws=A.createWaveShaper(),cv=new Float32Array(512);for(let i=0;i<512;i++){const x=i/255.5-1;cv[i]=Math.tanh(x*3.2);}ws.curve=cv;
  const bp=A.createBiquadFilter();bp.type='bandpass';bp.Q.value=.9;bp.frequency.setValueAtTime(240,t);bp.frequency.linearRampToValueAtTime(700,t+dur*.35);bp.frequency.linearRampToValueAtTime(260,t+dur);
  const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;ws.connect(bp).connect(lp).connect(out);
  for(const m of[1,1.012,.5,1.49]){const o=A.createOscillator(),lfo=A.createOscillator(),lg=A.createGain(),f0=58*m;o.type='sawtooth';o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*1.28,t+dur*.3);o.frequency.linearRampToValueAtTime(f0*.78,t+dur);
    lfo.frequency.value=8+m*2;lg.gain.value=f0*.08;lfo.connect(lg).connect(o.frequency);const og=A.createGain();og.gain.value=m===.5?.9:m>1.4?.25:.5;o.connect(og).connect(ws);o.start(t);o.stop(t+dur+.05);lfo.start(t);lfo.stop(t+dur+.05);}
  noise(dur,600,.6,.12*g,'bandpass');sample('bass-rumble-short',{g:.7*g});}
/* ---- the main tick (from mazeTick) ---- */
function bossTick(dt){const B=BOSS;if(!B.live){if(B.pend&&B.tpl)bossSetup(B.pend);return;}if(!B.g||B.gone)return;
  const cd=camera.position.distanceTo(_bA.copy(B.C).multiplyScalar(R+10)),vis=cd<100;   /* he's hidden by his walls and the planet's curve from further off */
  if(!B.compiled&&B.t0==null)B.t0=performance.now();if(!B.compiled&&performance.now()-B.t0>4000){B.compiled=1;try{renderer.compile(B.g,camera,scene);}catch(e){}}   /* his shaders, a few seconds after you land (not all at once with the maze's) */if(vis!==(B.g.parent===scene)){if(vis)scene.add(B.g);else scene.remove(B.g);}
  const me=bossMe(),inRoom=bossInRoom();if(!vis&&!inRoom&&!B.fling)return;
  B.t+=dt;B.inv=Math.max(0,B.inv-dt);B.shake=Math.max(0,B.shake-dt*1.8);B.koT=Math.max(0,(B.koT||0)-dt);if(B.koMove&&B.koT<=1.05)bossKOMove();B.standOn=me?bossHandUnder():null;
  /* waking up, the fight, losing track of you */
  if(!B.dead&&!B.koT){if(B.mode==='sleep'&&inRoom){B.mode='fight';B.atkT=2.5;B.roar={t:0,d:2.4,k:1};bossSnd('roar',1);B.shake=.8;toast(B.met?'👹 The Red Monster again! Shut his eyes: hit them up close':'👹 The Red Monster wakes! Climb his hands and hit his eyes up close',true);B.met=1;}
    else if(B.mode==='fight'&&!inRoom)B.mode='sleep';}
  if(B.roar){B.roar.t+=dt;if(B.roar.t>=B.roar.d)B.roar=null;}
  if(B.mode==='fight'&&!B.dead&&me&&!B.koT){const ign=typeof playerIgnored==='function'&&playerIgnored();B.atkT-=dt;if(B.atkT<=0&&!ign){bossStartAttack(me);B.atkT=1.8+Math.random()*1.8-B.eyes.filter(e=>e.shut).length*.12;}
    B.roarT-=dt;if(B.roarT<=0&&!B.roar){B.roar={t:0,d:2,k:1};bossSnd('roar',.85);B.roarT=9+Math.random()*7;}}
  if(B.dead){B.dead+=dt;if(B.dead>6.5&&!B.paid)bossPay();if(B.dead>7.6){B.gone=true;scene.remove(B.g);return;}}
  bossPose(dt);bossEyes(dt);bossHands(dt);bossClouds(dt);bossFx(dt);
  /* a hand you stand on carries you as it drifts */
  B.standOn=me?bossHandUnder():null;
  if(me&&B.standOn&&!B.fling){const h=B.standOn,dW=_bA.copy(h.W).sub(h.Wp);dW.addScaledVector(fp.p,-dW.dot(fp.p));if(dW.length()<.5)fpNudge(dW);}
  /* thrown */
  if(B.fling&&fp){const F=B.fling;F.t+=dt;fpNudge(F.dir.clone().multiplyScalar(F.v*dt));F.v*=Math.pow(.6,dt);if((F.t>.3&&fp.jy===0)||F.t>3)B.fling=null;}
  /* the hearts and eyes up top while you're in his hall */
  const hud=$('bossHud');if(hud){const show=inRoom&&!B.dead;if(hud.hidden===show)hud.hidden=!show;if(show){const left=B.eyes.filter(e=>!e.shut).length,s=`${left}|${B.hp}`;if(hud.dataset.s!==s){hud.dataset.s=s;
    $('bhEyes').textContent=`👁️ ${left} of ${B.eyes.length} eyes open`;$('bhHp').textContent='❤️'.repeat(Math.max(0,B.hp))+'🖤'.repeat(Math.max(0,BOSS_HP-B.hp));}}}}
/* the camera shakes with his slams and roars */
{const uc0=updateCamera;updateCamera=function(dt){uc0(dt);const s=BOSS.shake;if(s>0&&BOSS.live&&fp&&!fp.inRocket){const d=camera.position.distanceTo(_bA.copy(BOSS.C).multiplyScalar(R+10)),k=s*s*.35*Math.max(0,1-d/90);
  if(k>0){camera.position.x+=(Math.random()-.5)*k;camera.position.y+=(Math.random()-.5)*k;camera.position.z+=(Math.random()-.5)*k;}}};}
