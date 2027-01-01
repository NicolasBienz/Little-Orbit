/* ---------- the Red Monster's hands (13i2) ----------
   The user's wish: a room full of floating hands, six sizes, all over the place and never a stair; you hop from one to the next with the super jump, up to his eyes. Every slap of the song is another
   hand, always on the same two places, left, right (13i3), and he attacks with several at once. What the player does with them (solid hands, the super jump, his anger, the gaps, the doors): 13i3.
   - Where things are: floor coordinates (x, z, y): x to his right, z where he faces, metres along the floor, y metres up; straight up keeps x and z. bhP gives the place in his group's own frame, bhMe() you.
   - BH_SIZE the six sizes (metres across), BH_N how many of each. h: {i, z size 0..5, own/pose, mir, home {x,z,y: its top}, ax ay how far it wanders, S scale, P Q where it is, top, nb: hands you can jump to}.
   - bhLayout: a platform at the eyes (h.eyes), BH_WAYS wandering ways up from the floor, links between the platforms, then the rest anywhere. Two hands are neighbours (h.nb) if a single jump makes it at
     the worst moment of both their wanderings. bhSafe(i): could hand i leave? Only while every open eye can still be reached from the floor; and never the hand you're on or those you could jump to (bhGuard).
   - A hand has something to do (h.a), or is on its way home (h.ret), or wanders. h.a: {k 'beat' | 0..5, Tb when it hits (BEAT.t, 13l2), lead, x z where, ty how high, ...}; its place comes from the
     time that's left, so it hits exactly on the beat at any frame rate. bhPlan (13i3) gives every coming slap a hand (bhPick), bhRound starts an attack.
   - The six attacks (BH_ATK, one a size): two pokes, a chop along a line, a slap, a fist, a grab, a slam with a wave to jump over. Up on the hands only the two smallest come, to flick you off. Nothing is marked on
     the floor (the user's rule): the hand itself tells, rearing up, shaking, with its shadow and its sound. It glows gold and rears up AHEAD of you in the view, not over your head
     (bhView, bhAhead, BH_BACK metres), and follows your view until .16 s before the blow; BOSS.why = what hit you, said when you're knocked out. All of them 20 damage (BH_DMG). BOSS.anger 0..1 makes them faster and more.
   - Drawn as one instanced mesh a pose, side (left, right) and detail, with its ink; aH = bend, finger drumming, its phase, spread. Shadows: BH_SHADOW nearest, from light shapes on layer 2.
   - BHD = cracks, waves and the two craters: one draw, bent to the planet. BHB = stones, dust and motes. ---------- */
var BH_SIZE=[1.6,2.4,3.4,4.8,6.6,9],BH_N=[22,31,28,14,7,3],BH_WAYS=5,BH_FULL=7,BH_SHADOW=12,BH_POSES=['open','spread','grab','fist','point'];
/* lead: from setting off to the blow, dr: the blow itself (seconds, calm; bhTempo makes them shorter), H: how high it rears up */
var BH_DMG=20,BH_ATK=[{lead:1.30,dr:.11,H:0},{lead:1.35,dr:.13,H:4.6},{lead:1.4,dr:.16,H:5.4},{lead:1.55,dr:.13,H:7},{lead:1.75,dr:.20,H:7},{lead:2.1,dr:.28,H:9.5}];
var BHST={plan:0,last:[],pack:[],mode:'',g:null,D:null,bits:null,low:0,stood:null,stoodT:9,rounds:0};
const _bhA=new THREE.Vector3(),_bhB=new THREE.Vector3(),_bhC=new THREE.Vector3(),_bhQ=new THREE.Quaternion(),_bhR=new THREE.Quaternion(),_bhE=new THREE.Euler(),_bhM=new THREE.Matrix4(),_bhS=new THREE.Vector3(),_bhK=new THREE.Color();
/* floor coordinates to his group's frame */
function bhP(x,y,z,out){const a=x/R,b=z/R;return(out||new THREE.Vector3()).set(a*(R+y),Math.sqrt(Math.max(0,1-a*a-b*b))*(R+y)-R,b*(R+y));}
function bhF(p){const l=Math.hypot(p.x,p.y+R,p.z);return{x:p.x/l*R,z:p.z/l*R,y:l-R};}
function bhMe(){if(!fp||fp.inRocket||!BOSS.g||fp.y==null)return null;return{x:fp.p.dot(BOSS.X)*R,z:fp.p.dot(BOSS.F)*R,y:fp.y};}
/* metres between two places at about height y */
const bhGap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)*(1+Math.max(0,(a.y||0)+(b.y||0))/2/R);
const bhStand=z=>BH_SIZE[z]*.29,bhHalf=z=>BH_SIZE[z]*.5;
/* the six moves use the pose that suits them */
const BH_MOVE=['point','open','open','fist','spread','spread'];

/* ================= the shapes ================= */
/* a light copy: corners within a cell melt together, smooth again after */
function bhLight(g,n=20){const P=g.attributes.position,I=g.index,m=I?I.count:P.count,b=g.boundingBox||(g.computeBoundingBox(),g.boundingBox),s=b.getSize(new THREE.Vector3()),c=Math.max(s.x,s.y,s.z)/n,at=new Map(),to=[],ps=[],cn=[],J=[];
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=Math.floor((x-b.min.x)/c)*4096+Math.floor((y-b.min.y)/c)*64+Math.floor((z-b.min.z)/c);let j=at.get(k);if(j===undefined){j=cn.length;at.set(k,j);cn.push(0);ps.push(0,0,0);}to.push(j);cn[j]++;ps[j*3]+=x;ps[j*3+1]+=y;ps[j*3+2]+=z;}
  for(let j=0;j<cn.length;j++)for(let r=0;r<3;r++)ps[j*3+r]/=cn[j];const seen=new Set();
  for(let i=0;i<m;i+=3){const a=to[I?I.getX(i):i],d=to[I?I.getX(i+1):i+1],e=to[I?I.getX(i+2):i+2];if(a===d||d===e||a===e)continue;const k=[a,d,e].sort((p,q)=>p-q).join();if(seen.has(k))continue;seen.add(k);J.push(a,d,e);}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));o.setIndex(J);o.computeVertexNormals();return o;}
/* the left hand is the right one mirrored (its own shape: an instance can't be turned inside out) */
function bhFlip(g){const o=new THREE.BufferGeometry(),P=g.attributes.position.clone(),N=g.attributes.normal.clone(),I=g.index?Array.from(g.index.array):[...Array(P.count).keys()];for(let i=0;i<P.count;i++){P.setZ(i,-P.getZ(i));N.setZ(i,-N.getZ(i));}for(let i=0;i<I.length;i+=3){const a=I[i];I[i]=I[i+1];I[i+1]=a;}
  o.setAttribute('position',P);o.setAttribute('normal',N);o.setIndex(I);return o;}
function bhShapes(){const T=BOSS.tpl;if(T.bh)return T.bh;const K={};for(const pose of BH_POSES){const t=T.hands.find(h=>h.pose===pose)||T.hands[0],g=new THREE.BufferGeometry(),half=Math.max(t.ext[0],t.ext[2]);g.setAttribute('position',t.g.attributes.position);g.setAttribute('normal',t.g.attributes.normal);if(t.g.index)g.setIndex(t.g.index);
    const lo=bhLight(t.g),hf=bossHF(t.g);K[pose]={half,top:t.top,bot:-t.bot,ez:t.ext[2],hf,lo,geo:[[g,lo],[bhFlip(g),bhFlip(lo)]]};}
  return T.bh=K;}
const BH_GLSL=`attribute vec4 aH;
vec3 bhB(vec3 p){float d=max(0.,p.x-.015),q=d*d*4.;p.y+=aH.x*q+aH.y*q*max(0.,sin(aH.z+p.z*34.));p.z*=1.+aH.w*d*3.;return p;}
vec3 bhN(vec3 n,vec3 p){float d=max(0.,p.x-.015);return normalize(vec3(n.x-(aH.x+aH.y*max(0.,sin(aH.z+p.z*34.)))*d*8.*n.y,n.y,n.z));}
`;
/* third person: where a hand is between the camera and him it's cut open round him, and one the camera is in isn't drawn */
const BH_SEE={value:new THREE.Vector4(0,0,-1,0)},BH_HOLE='if(uSee.w>.5){float a=dot(bhV,uSee.xyz)/dot(uSee.xyz,uSee.xyz);if(a>0.&&a<.93){float d=length(bhV-uSee.xyz*a)/a,n=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));if(smoothstep(1.05,1.25,d)<=n*.98+.01)discard;}}';/* a true cone, so what lies behind the hole on the same line of sight is cut too */
function bhMeshes(){const K=bhShapes(),g=BOSS.g,n=BOSS.hands.length,skin=new THREE.MeshToonMaterial({color:new THREE.Color('#c72a1d'),emissive:0x4a0c08,gradientMap:toonGrad,side:THREE.DoubleSide,shadowSide:THREE.BackSide});
  skin.onBeforeCompile=sh=>{sh.uniforms.uSee=BH_SEE;sh.fragmentShader='uniform vec4 uSee;varying vec3 bhV;\n'+sh.fragmentShader.replace('void main() {','void main() {\n'+BH_HOLE).replace('#include <dithering_fragment>','#include <dithering_fragment>\nif(!gl_FrontFacing)gl_FragColor.rgb*=.4;');sh.vertexShader='varying vec3 bhV;\n'+BH_GLSL+sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=bhN(objectNormal,position);').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=bhB(transformed);').replace('#include <project_vertex>','#include <project_vertex>\nbhV=mvPosition.xyz;');};skin.customProgramCacheKey=()=>'bosshands';
  const ink=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{w:{value:.0026},uSee:BH_SEE},vertexShader:BH_GLSL+`uniform float w;varying vec3 bhV;void main(){vec3 n=bhN(normal,position),p=bhB(position);vec4 mv=modelViewMatrix*instanceMatrix*vec4(p,1.);vec3 nn=normalize(normalMatrix*mat3(instanceMatrix)*n);mv.xyz+=nn*clamp(-mv.z*w,.012,.22);bhV=mv.xyz;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform vec4 uSee;varying vec3 bhV;void main(){${BH_HOLE}gl_FragColor=vec4(.03,.01,.01,1.);}`});
  const M={},shM=new THREE.MeshLambertMaterial({color:0xc72a1d,side:THREE.DoubleSide});
  for(const pose of BH_POSES){for(const mir of[0,1])for(const lod of[0,1]){const ge=new THREE.BufferGeometry(),s=K[pose].geo[mir][lod];ge.setAttribute('position',s.attributes.position);ge.setAttribute('normal',s.attributes.normal);if(s.index)ge.setIndex(s.index);const cap=lod?n:BH_FULL,aH=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);aH.setUsage(THREE.DynamicDrawUsage);ge.setAttribute('aH',aH);
      const b=new THREE.InstancedMesh(ge,skin,cap),k=new THREE.InstancedMesh(ge,ink,cap);b.instanceMatrix.setUsage(THREE.DynamicDrawUsage);k.instanceMatrix=b.instanceMatrix;b.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);
      b.frustumCulled=k.frustumCulled=false;k.userData.ink=1;b.userData.noShadow=k.userData.noShadow=b.userData.recvShadow=1;b.raycast=k.raycast=()=>{};b.renderOrder=0;g.add(b,k);M[pose+mir+lod]={b,k,aH,n:0};}
    const s=new THREE.InstancedMesh(K[pose].lo,shM,BH_SHADOW);s.frustumCulled=false;s.layers.set(2);s.castShadow=true;s.userData.lsw=-1;s.raycast=()=>{};g.add(s);M['s'+pose]={b:s,n:0};}
  BHST.M=M;}

/* ================= where they float ================= */
/* worked out bit by bit on the way here (13i9b mzReady: BHST.lay); if not, all at once */
function bhLayout(){const B=BOSS,P=BHST.lay,best=P&&P.st===B.st&&P.best||mzAll(bhLayPlan(B.st));BHST.lay=null;
  B.hands=best.H;B.bad=best.bad;BHST.ways=best.ways;}
/* height you reach with one super jump, and how far you get in it when it goes up by dy: a good deal slower than running */
const BH_VJ=9.2,BH_GR=14,BH_UP=BH_VJ*BH_VJ/2/BH_GR,BH_WALK=4.5;
function bhReach(dy){if(dy>BH_UP-.45)return -1;return BH_WALK*(BH_VJ/BH_GR+Math.sqrt(2*(BH_UP-Math.max(dy,-6))/BH_GR)-.12);}
/* can you jump from a to b, however they've drifted? */
function bhCan(a,b){const dy=b.home.y-a.home.y+a.ay+b.ay;if(dy>BH_UP-.45)return false;const g=bhGap(a.home,b.home)-bhStand(a.z)-bhStand(b.z)+a.ax+b.ax;if(g>bhReach(dy))return false;return bhFree(a.home,b.home);}
/* nothing of him in the way between two places */
function bhFree(a,b){for(let k=1;k<6;k++){const f=k/6,x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f,y=Math.max(a.y+(b.y-a.y)*f,Math.min(a.y,b.y))+.4;if(y<BOSS_HC-3&&Math.hypot(x,z)<Math.max(BOSS_CLOUD_R+1.4,bossFog(y)+.5))return false;const p=bhP(x,y,z,_bhA);if(bossHeadIn(p.x,p.z,.6,p.y,p.y+1.7))return false;}return true;}
/* where a hand has to float so that every eye is in reach from one of them: the same in every maze, so worked out once */
function bhPlatforms(){if(BHST.plat)return BHST.plat;const B=BOSS;
  const EL=B.eyes.map(e=>{const L=bossHeadLocal(e);return{i:e.i,p:L.p,n:L.n,r:e.r*BOSS_S};}),RS=1.35;
  const place=(G,force)=>{const c=new THREE.Vector3(),n=new THREE.Vector3();let y0=1e9;for(const e of G){c.add(e.p);n.add(e.n);y0=Math.min(y0,e.p.y-1.2);}c.divideScalar(G.length);n.y=0;if(n.lengthSq()<1e-4)n.set(0,0,1);n.normalize();let b=null;
    for(const up of[0,.5,1,1.5])for(const turn of[0,.35,.7,1]){const y=y0+up,dir=n.clone().lerp(new THREE.Vector3(0,0,1),turn);if(dir.lengthSq()<1e-4)continue;dir.normalize();let d=1.5;for(;d<13;d+=.2)if(!bossHeadIn(c.x+dir.x*d,c.z+dir.z*d,2.35,y-2.2,y+2.1))break;
      const x=c.x+dir.x*d,z=c.z+dir.z*d;let worst=0;for(const e of G){const dx=e.p.x-x,dz=e.p.z-z,hd=Math.hypot(dx,dz),k=Math.min(RS,hd)/(hd||1);worst=Math.max(worst,Math.hypot(e.p.x-x-dx*k,e.p.y-(y+1.15),e.p.z-z-dz*k)-e.r);}
      if(!b||worst<b.worst-.05)b={x,z,y,eyes:G.map(e=>e.i),G,worst};}return b&&(force||b.worst<=BOSS_REACH_PLAN)?b:null;};
  let M=EL.map(e=>place([e],true));for(;;){let q=null;for(let a=0;a<M.length;a++)for(let b=a+1;b<M.length;b++){const p=place([...M[a].G,...M[b].G]);if(!p)continue;const d=Math.hypot(M[a].x-M[b].x,M[a].z-M[b].z,(M[a].y-M[b].y)*2);if(!q||d<q.d)q={a,b,p,d};}if(!q)break;M=M.filter((_,i)=>i!==q.a&&i!==q.b);M.push(q.p);}
  return BHST.plat=M;}
function*bhLayPlan(st){const K=bhShapes();let best=null;for(let k=0;k<(best&&best.bad>=1?90:30);k++){/* on and on while a way up is missing */const L=yield*bhTry(mzRand(((st.mazeSeed>>>0)+k*7919)>>>0||1),K);if(!best||L.bad<best.bad)best=L;if(!best.bad)break;}return best;}
function*bhTry(rnd,K){const B=BOSS,H=[],pool=[];BH_N.forEach((n,z)=>{for(let i=0;i<n;i++)pool.push(z);});for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  const take=ok=>{const i=pool.findIndex(ok);return i<0?-1:pool.splice(i,1)[0];},rr=(a,b)=>a+(b-a)*rnd(),RM=BOSS_ROOM-3.5,g0=rnd()*6.283;let bad=0;
  const mk=(z,x,zz,y,o={})=>{const own=o.pose||(z>3?['open','spread','grab','open','fist']:BH_POSES)[Math.floor(rnd()*5)],k=K[own],h={i:H.length,z,own,pose:own,mir:H.length%2,S:bhHalf(z)/k.half,home:{x,z:zz,y,yaw:rnd()*6.283},ax:o.ax??rr(.3,.7),ay:o.ay??rr(.1,.28),w:rr(.16,.34),ph:rnd()*6.283,p2:rnd()*6.283,sp:(rnd()<.5?-1:1)*rr(.02,.07),
      way:o.way??-1,eyes:o.eyes||null,nb:[],a:null,ret:null,act:null,actT:rr(1,14),dip:0,dv:0,P:new THREE.Vector3(),Q:new THREE.Quaternion(),Pp:new THREE.Vector3(),Qp:new THREE.Quaternion(),L:{x,y:0,z:zz},top:y,k:1,sq:1,hot:0,aH:[0,0,0,0]};H.push(h);return h;};
  /* does a hand of size z fit there: off the head, the clouds, the walls, the floor and the others */
  const fits=(z,x,zz,y,ax,low)=>{const r=Math.hypot(x,zz),hf=bhHalf(z),th=hf*1.0;if(y>BHW.LO&&y<BHW.HI&&!low||bhWallHit(H,x,zz,y,hf+ax))return false;if(r+hf+ax>RM||y>BOSS_WALL-3)return false;if(y-(low?bhThick(z):th*.9)<.12)return false;if(bhInQueue(x,zz,y,hf+ax))return false;const p=bhP(x,y,zz,_bhA);if(p.y<BOSS_HC-1&&Math.hypot(p.x,p.z)<BOSS_CLOUD_R+2.6+hf*.8+ax)return false;if(bossHeadIn(p.x,p.z,hf*.85+ax,p.y-th*1.1,p.y+2))return false;
    for(const h of H){if(h.wl)continue;const d=bhGap(h.home,{x,z:zz,y}),dy=Math.abs(h.home.y-y),up=h.home.y>y?h.z:z,t2=BH_SIZE[up]*.55;if(d<hf+bhHalf(h.z)+(ax+h.ax)*.8+.15&&dy<t2+2.3)return false;}return true;};
  /* the platforms at the eyes */const M=bhPlatforms();
  const faces=M.map(m=>{const f=bhF(m);take(z=>z===3);return mk(3,f.x,f.z,f.y,{pose:rnd()<.5?'open':'spread',ax:.18,ay:.12,eyes:m.eyes});});
  /* a wandering walk from hand to hand: from a (null: the floor) to hand b */
  const walk=function*(from,b,way){for(let t=0;t<110;t++){if(t)yield;const made=[];let a=from,ok=true,ya=a?a.home.y:0,tries=0;
      const N=Math.max(1,Math.ceil(Math.max(Math.abs(b.home.y-ya)/2.1,(a?bhGap(a.home,b.home):0)/(4.8+t*.03)))+Math.floor(rnd()*2)),last=N-1;let cur=a&&a.home;
      for(let k=0;k<(a?last:N-1)&&ok;k++){const left=(a?last:N-1)-k,z=take(q=>q>=1&&q<=(t<30?4:3)&&(k||q<4));if(z<0){ok=false;break;}const ax=rr(.2,.45),ay=rr(.08,.18),y=a&&!cur?0:cur?cur.y+(b.home.y-cur.y)/(left+1)+(left>1?rr(-.25,.25):0):0;let c=null;const prv=made.length?made[made.length-1]:a,yy=cur?y:bhThick(z)+rr(.2,.4);/* the first one low enough to climb on without the super jump */
        for(let q=0;q<140&&!c;q++){tries++;let x,zz;if(!cur){/* each way up starts on its own side of the hall */const g=way<BH_WAYS?g0+way*6.283/3+rr(-.9,.9):rr(0,6.283),r=rr(15,RM-5);x=Math.sin(g)*r;zz=Math.cos(g)*r;if(Math.hypot(x-b.home.x,zz-b.home.z)>left*4.0)continue;}
          else{const pz=made.length?made[made.length-1].z:a.z,d=(bhStand(pz)+bhStand(z)+rr(1,3.5))/(1+y/R),g=rr(0,6.283);x=cur.x+Math.sin(g)*d;zz=cur.z+Math.cos(g)*d;if(Math.hypot(x-b.home.x,zz-b.home.z)>left*4.6)continue;}
          if(!cur&&z>2)continue;if(!fits(z,x,zz,yy,ax,!cur))continue;const T={z,home:{x,z:zz,y:yy},ax,ay};if(prv&&!bhCan(prv,T))continue;if(left<=1&&!bhCan(T,b))continue;c={x,z:zz,y:yy};}
        if(!c){pool.push(z);ok=false;break;}const h=mk(z,c.x,c.z,c.y,{ax,ay,way,pose:z<2?['open','spread'][Math.floor(rnd()*2)]:null});made.push(h);cur=h.home;}
      const e=made.length?made[made.length-1]:a;if(ok&&e&&bhCan(e,b))return made;for(const h of made){H.splice(H.indexOf(h),1);pool.push(h.z);}H.forEach((h,i)=>h.i=i);for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}}
    return null;};
  faces.sort((a,b)=>a.home.y-b.home.y);const ways=[];
  /* the platforms with each other, nearest first, then ways up to different ones of the lower platforms */
  const inn=[faces[0]],out=faces.slice(1);while(out.length){let q=null;for(const a of inn)for(const b of out){const d=bhGap(a.home,b.home)+Math.abs(a.home.y-b.home.y)*2;if(!q||d<q.d)q={a,b,d};}if(!bhCan(q.a,q.b)||!bhCan(q.b,q.a)){const A=q.a.home.y<=q.b.home.y?[q.a,q.b]:[q.b,q.a];if(!(yield*walk(A[0],A[1],9)))bad+=5;yield;}inn.push(q.b);out.splice(out.indexOf(q.b),1);}
  /* the only ways up through the empty height BHW.LO..HI: hands held upright that you ride like a wall (13i8), each from a hand A below to a hand B above; then from B on to the nearest platform, and from the floor to every A */
  const links=bhWallLinks(H,mk,fits,take,rnd,g0);for(const l of links){const F=faces.slice().sort((a,b)=>bhGap(a.home,l.B.home)-bhGap(b.home,l.B.home));l.ok=0;for(const f of F.slice(0,4))if(bhCan(l.B,f)||(yield*walk(l.B,f,9))){l.ok=1;break;}if(!l.ok)bad+=1.5;}
  if(links.length<BHW.N)bad+=(BHW.N-links.length)*(links.length<2?6:.4);
  for(let w=0;w<BH_WAYS&&links.length;w++){const to=links[w%links.length].A,m=yield*walk(null,to,w);if(m)ways.push([...m,to]);yield;}
  if(ways.length<3)bad+=3-ways.length;
  /* a few more low ones all round the hall */for(let k=0;k<6;k++){const z=take(q=>q===1||q===2);if(z<0)break;for(let q=0;q<80;q++){const g=g0+(k+rnd())*1.05,r=rr(13,RM-4),x=Math.sin(g)*r,zz=Math.cos(g)*r,y=bhThick(z)+rr(.2,.45);if(fits(z,x,zz,y,.3,1)){mk(z,x,zz,y,{ax:.3,ay:.08,pose:rnd()<.5?'open':'spread'});break;}}}
  /* the rest: anywhere, low and high, by the walls and over his head; big ones first, while there's room */
  pool.sort((a,b)=>b-a);for(const z of pool.splice(0)){yield;const near=z>0&&z<4&&rnd()<.78;let c=null,bs=null,bd=0,got=0;for(let q=0;q<160&&!c;q++){/* most of the middle sizes within a jump of others: more ways, and more hands he can take away */if(near&&q<110&&H.length){const p=H[Math.floor(rnd()*H.length)],g=rr(0,6.283),d=(bhStand(p.z)+bhStand(z)+rr(1,3.7))/(1+p.home.y/R),ax=rr(.3,.6),y=q%4?p.home.y+rr(-2,2):rr(1.3,2.2),T={z,home:{x:p.home.x+Math.sin(g)*d,z:p.home.z+Math.cos(g)*d,y},ax,ay:.18};if(y>1.2&&bhCan(p,T)&&fits(z,T.home.x,T.home.z,y,ax))c=mk(z,T.home.x,T.home.z,y,{ax,ay:.18});continue;}
    const g=rr(0,6.283),r=Math.sqrt(rnd())*(RM-2),x=Math.sin(g)*r,zz=Math.cos(g)*r,y=Math.max(bhHalf(z)*1.0+.5,rr(.6,BOSS_WALL-4.5)*(q<90?Math.pow(rnd(),.25):1)),ax=rr(.4,z<2?1.2:.8);if(fits(z,x,zz,y,ax)){/* of a dozen free places the one furthest from all the others */let d=99;for(const h of H)d=Math.min(d,Math.hypot(bhGap(h.home,{x,z:zz,y}),(h.home.y-y)*1.2)-bhHalf(h.z));if(d>bd){bd=d;bs=[x,zz,y,ax];}got++;}
    if(got>=12||q===159&&bs)c=mk(z,...bs.slice(0,3),{ax:bs[3],ay:rr(.2,.6)});}if(!c)bad+=.01;}
  for(const a of H){a.nb=[];if(!a.wl)for(const b of H)if(a!==b&&!b.wl&&a.z>0&&b.z>0&&bhCan(a,b))a.nb.push(b.i);a.low=!a.wl&&a.z>0&&a.home.y+a.ay<=BH_UP-.45;}
  for(const l of links){l.A.nb.push(l.B.i);l.A.via={[l.B.i]:l.W.i};}
  B.hands=H;if(!bhReachAll(H,null,-1,true))bad+=4;return{H,bad,ways:ways.map(w=>w.map(h=>h.i))};}
/* from the floor, without the hands in `gone`: is there a way to a platform at every open eye? */
function bhReachAll(H,gone,plus,all){const n=H.length,seen=new Uint8Array(n),st=[];for(const h of H)if(h.low&&h.i!==plus&&!(gone&&gone[h.i])){seen[h.i]=1;st.push(h.i);}while(st.length)for(const j of H[st.pop()].nb)if(!seen[j]&&j!==plus&&!(gone&&gone[j])){seen[j]=1;st.push(j);}
  for(const e of BOSS.eyes){if(!all&&e.shut)continue;let ok=false;for(const h of H)if(seen[h.i]&&h.eyes&&h.eyes.includes(e.i)){ok=true;break;}if(!ok)return false;}return true;}
/* which hands must stay: the one you're on (or just left), those you could go to from it, and all close to you up there */
function bhGuard(me){const H=BOSS.hands,G=BHST.guard=new Uint8Array(H.length);/* the ones a wall ride starts from and ends on are always there */for(const h of H)if(h.stay)G[h.i]=1;if(!me)return G;const s=BOSS.standOn||(BHST.stoodT<4&&me.y>1?BHST.stood:null);if(s){G[s.i]=1;for(const j of s.nb)G[j]=1;}if(me.y>1.3)for(const h of H)if(!h.a&&!h.ret&&Math.abs(h.top-me.y)<3&&bhGap(h.L,me)<3.4+bhHalf(h.z))G[h.i]=1;return G;}
const bhGone=()=>{const H=BOSS.hands,g=new Uint8Array(H.length);for(const h of H)if(h.a||h.ret)g[h.i]=1;return g;};
function bhSafe(h,gone){return!h.wl&&!h.a&&!h.ret&&!BHST.guard[h.i]&&(!h.home||bhReachAll(BOSS.hands,gone,h.i));}

/* give a hand something to do; it sets off when its time comes (lead seconds before Tb) */
function bhStart(h,a){h.a=a;a.on=0;h.act=null;}
function bhHome(h,d){h.ret={t:0,d:d||(1+.12*h.z),s:bhSnap(h)};h.a=null;}
const bhSnap=h=>({...h.L,yaw:h.yaw||0,ti:h.ti||0,ro:h.ro||0,b:h.aH[0],w:h.aH[3]});

/* ================= attacks ================= */
/* several hands together, from all of them in turn: one from the left, one from the right, one where you're heading. The angrier, the more; another round may start before the last has landed */
/* every blow rears up where you look, so that you see it coming (there are no marks on the floor): the direction (his floor, atan2(x,z)) from the place it hits to where the hand draws back: ahead of you,
   aside a little for the second and third, turned away from his clouds and the wall. a.vw goes round with your view till shortly before the blow; the place it hits stays */
const bhView=()=>Math.atan2(fp.f.dot(BOSS.X),fp.f.dot(BOSS.F));
function bhAhead(x,z,D,hf,g){for(const o of[0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6]){const r=Math.hypot(x+Math.sin(g+o)*D,z+Math.cos(g+o)*D);if(r>BOSS_CLOUD_R+2.4+hf&&r<BOSS_ROOM-1.5-hf*.6)return g+o;}return g;}
/* the two places where the beats are slapped (BH_SPOT) belong to those hands alone: an attack that would land there lands beside it, and nobody flies through low down. k 0..1 how much */
function bhOffSpot(p,hf,k=1){const s=p.x<0?-1:1,dx=p.x-s*BH_SPOT.x,dz=p.z-BH_SPOT.z,d=Math.hypot(dx,dz),r=(hf+2.4)*.62+.25;if(d<r&&k>0){const c=Math.atan2(p.x,p.z),q=(r-d)*k,l=d>.05;p.x+=(l?dx/d:s*Math.cos(c))*q;p.z+=(l?dz/d:-s*Math.sin(c))*q;}return p;}
const BH_BACK=[0,6,7,8.5,8.5,11.5];
/* with friends each of us has his own row of blows (9out-7red): a.co = whom it is after. bhHis: is it one of his; bhTo, bhToV: where he stands and looks */
const bhHis=a=>!COMR.on||a.co===COMR.co,bhTo=(a,me)=>COMR.on?COMR.me(a.co):me,bhToV=a=>COMR.on?COMR.view(a.co):bhView(),bhRad=(z,up)=>up?1.05:[.75,.95,bhHalf(2)*1.05+.3,bhHalf(3)*.95+.3,bhHalf(4)*.8+.2,bhHalf(5)*.95][z],bhLen=z=>z===0?3.0:z===1?4.6:0;
function bhRound(me){const B=BOSS,S=BHST,A=B.anger||0,up=me.y>1.5,out=B.hands.reduce((n,h)=>n+(h.a&&h.a.k!=='beat'&&h.a.k!=='grab'&&bhHis(h.a)?1:0),0),cap=up?(A>.5?2:1):2+Math.round(A*2.6);if(out>=cap||B.hands.some(h=>h.a&&h.a.k==='clap'&&!h.a.done&&bhHis(h.a)))return false;/* nothing else lands while two hands close on you */bhGuard(me);if(bhClap(me,A))return true;const gone=bhGone();
  const n=Math.min(cap-out,up?(Math.random()<A?2:1):2+(Math.random()<.15+A?1:0)+(Math.random()<A-.45?1:0)),L=[];
  const fresh=()=>{S.pack=B.hands.map(h=>h.i);for(let i=S.pack.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[S.pack[i],S.pack[j]]=[S.pack[j],S.pack[i]];}};if(!S.pack.length)fresh();
  const big=()=>L.reduce((a,h)=>a+(h.z>3?1:0),0);
  /* with your back to the wall the big ones have no room: the first is always a poke or a chop, and those reach you there (nowhere in the hall is safe) */const rm=Math.hypot(me.x,me.z),rim=!up&&rm>BOSS_ROOM-6.5;
  /* what's left of the pack may be nothing but hands that can't come now (guarded, too far, ways up): then it's shuffled afresh, or only single small ones would come for the rest of the fight */
  for(let go=0;go<2&&L.length<n;go++){if(go)fresh();
  for(let q=0;q<S.pack.length&&L.length<n;q++){const h=B.hands[S.pack[q]];if(up?h.z>1:big()&&h.z>3)continue;if(rim&&!L.length&&h.z>1)continue;if(L.some(o=>o.z===h.z)&&q<S.pack.length-6)continue;if(!bhSafe(h,gone)||bhGap(h.L,me)<4||bhGap(h.L,me)>30)continue;if(L.includes(h))continue;L.push(h);gone[h.i]=1;S.pack.splice(q--,1);}}
  if(!L.length){const C=B.hands.filter(h=>!h.wl&&h.z<(up||rim?2:4)&&bhSafe(h,gone)&&bhGap(h.L,me)>4);if(C.length)L.push(C[Math.floor(Math.random()*C.length)]);}
  if(!L.length)return false;L.sort((a,b)=>BH_ATK[a.z].lead-BH_ATK[b.z].lead);S.rounds++;
  const v=S.vel||{x:0,z:0},sp=Math.hypot(v.x,v.z),dx=sp>1?v.x/sp:0,dz=sp>1?v.z/sp:0,a0=Math.random()*6.283,sx=sp>1?-dz:Math.cos(a0),sz=sp>1?dx:Math.sin(a0),tm=bhTempo();let T=0;
  L.forEach((h,j)=>{const K=BH_ATK[h.z],ld=K.lead*tm;let Tb=BEAT.on?beatMain(BEAT.t+ld):BEAT.t+ld;if(Tb<=T+.05)Tb=T+BSCORE.beat*(h.z>3&&A<.6?2:1);T=Tb;const lead=Tb-BEAT.t;
    let x=me.x,z=me.z;if(!up){if(j===0){x+=dx*sp*.55;z+=dz*sp*.55;}else{const q=j%2?1:-1,o=(1.2+Math.random()*1.8+(h.z>3?1.2:0))*(j>2?1.6:1);x+=sx*o*q+dx*sp*.9;z+=sz*o*q+dz*sp*.9;}
      const hf=bhHalf(h.z),r=Math.hypot(x,z)||1,r0=BOSS_CLOUD_R+1+hf*.8,r1=h.z<2?Math.max(BOSS_ROOM-3.4-hf,rm):BOSS_ROOM-3.4-hf;const f=r<r0?r0/r:r>r1?r1/r:1;x*=f;z*=f;const o=bhOffSpot({x,z},hf);x=o.x;z=o.z;}
    /* which way it comes: for the line of the poke and the chop */const from=Math.atan2(me.x-h.L.x,me.z-h.L.z),vo=j?(j%2?.42:-.42)*(sx*Math.cos(bhView())-sz*Math.sin(bhView())<0?-1:1):0,D=up||h.z===0?3.2:BH_BACK[h.z],vw=bhAhead(x,z,D,bhHalf(h.z),bhView()+vo),yaw=up||h.z===0?vw+Math.PI/2:h.z===1?vw+Math.PI/2+(Math.random()-.5)*.9:vw+Math.PI/2;
    bhStart(h,{k:h.z,Tb,lead,x,z,vw,vo,back:D,ty:up?me.y:0,up:up?1:0,dr:K.dr*(1-.35*A),H:up?0:K.H*.45,yaw,hold:[.16,.34,.3,.4,.6,.7][h.z]*(1-.4*A),n:h.z===0&&!up?2:1,rad:bhRad(h.z,up),len:bhLen(h.z)});});
  bossSnd('wind');return true;}
/* inside a line: s along it from its middle, half length len, half width w */
const bhLine=(a,p)=>{const dx=p.x-a.x,dz=p.z-a.z,c=Math.cos(a.yaw),s=-Math.sin(a.yaw);return[dx*c+dz*s,-dx*s+dz*c];};
function bhHurt(a,x,z,dmg,v,vy){const B=BOSS,me=bhMe();if(!me||B.dead||B.koT||B.inv>0)return;B.inv=1.9;B.shake=Math.max(B.shake,.9);B.why=a.k;B.whyT=B.t;const d=new THREE.Vector3(me.x-x,0,me.z-z);if(d.lengthSq()<1e-4)d.set(1,0,0);bossFling(d.normalize(),v,vy);hurt(mzBig(dmg),{big:true,inv:1.6});}
/* it hits: marks, dust, stones, and you if you're under it */
function bhImpact(h,a,late){if(!a.up)bossSquash(a,bhHalf(h.z));const B=BOSS,me=bhMe(),hf=bhHalf(h.z),k=a.k,ign=typeof playerIgnored==='function'&&playerIgnored(),q=[.10,.17,.26,.42,.6,.95][h.z];
  if(k==='beat'){const s=a.s;bhWear(a.side,s);bhWave(a.x,a.z,hf*.8,hf*(1.5+.35*s),.28+.05*h.z,0,late);bhDust(a.x,a.z,hf*1.02,6+h.z*2,.55+.28*h.z,late);bhStones(a.x,a.z,hf*.95,2+h.z*2,.55+.12*h.z);bhHop(a.x,a.z,hf+3.5+h.z,(.35+.2*s)*(.6+.12*h.z));
    if(me&&!ign&&B.standOn!==h&&me.y<1.7&&Math.hypot(me.x-a.x,me.z-a.z)<Math.max(1.5,hf*.92+.2))bhHurt(a,a.x,a.z,BH_DMG,8,3.6);if(B.mode==='fight'&&me){const f=Math.max(0,1-Math.hypot(me.x-a.x,me.z-a.z)/34);B.shake=Math.max(B.shake,Math.min(.45,q*.55+(s===3?.1:0))*f);}return;}
  if(!a.heard)bossSnd('slam');if(a.up){/* up there: a flick */if(me&&Math.hypot(me.x-a.x,me.z-a.z)*(1+me.y/R)<a.rad&&Math.abs(me.y-a.ty)<1.35)bhHurt(a,a.fx,a.fz,BH_DMG,3.6,3);try{sample('whoosh-medium-hard',{g:.5,rate:1.5});}catch(e){}return;}
  B.shake=Math.max(B.shake,.25+q*.7);if(k){bhCrack(a.x,a.z,k===1?a.len*.8:hf*1.4,a.yaw);bhDust(a.x,a.z,hf*.98,7+k*3,.55+.3*k,late);bhStones(a.x,a.z,hf*.95,3+k*2,.7+.14*k);bhHop(a.x,a.z,hf+5+k,.6+.14*k);}else bhDust(a.x,a.z,.5,3,.4,late);
  if(k===5){BHST.slam={x:a.x,z:a.z,t:late,hit:0};bhWave(a.x,a.z,hf*.8,19,1.65,1,late);}else if(k)bhWave(a.x,a.z,hf*.8,hf*2.1,.42,0,late);
  if(!me||ign||B.standOn===h)return;let hit=false;const by=k<2?9:Math.hypot(me.x-a.x,me.z-a.z)-a.rad-.15;if(by>0)bhOpenMiss(h,a,by);if(k<2){const[u,v]=bhLine(a,me);hit=Math.abs(u)<a.len+.25&&Math.abs(v)<a.rad+.2&&me.y<(k?1.9:1.7);}else hit=Math.hypot(me.x-a.x,me.z-a.z)<a.rad+.15&&me.y<2.4;
  if(hit)bhHurt(a,a.x,a.z,BH_DMG,k===4?3.5:k===0?6:9,k===4?8:4.4);}

/* ================= every frame: where each hand is ================= */
function bhWander(h,t,o){const H=h.home,w=h.w,a=h.ph,b=h.p2;/* loops within ax and bobs within ay; all of them a little different */
  o.x=H.x+h.ax*(.62*Math.sin(t*w+a)+.38*Math.sin(t*w*1.73+b));o.z=H.z+h.ax*(.62*Math.cos(t*w*.87+b)+.38*Math.sin(t*w*1.41+a));o.top=H.y+h.ay*(.7*Math.sin(t*w*2.6+b)+.3*Math.sin(t*w*4.3+a));o.yaw=H.yaw+t*h.sp+.25*Math.sin(t*w*1.2+b);o.ti=.05*Math.sin(t*w*1.9+a);o.ro=.06*Math.sin(t*w*1.6+b*2);o.b=.10*Math.sin(t*w*3+a);o.w=.04*Math.sin(t*w*2+b);o.dr=0;return o;}
const bhLerpA=(a,b,k)=>{let d=(b-a)%6.28318;if(d>Math.PI)d-=6.28318;if(d<-Math.PI)d+=6.28318;return a+d*k;};
/* from one place to another round his head, not through it */
function bhVia(ax,az,bx,bz,f,o){const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz||1,u=Math.max(0,Math.min(1,-(ax*dx+az*dz)/l)),m=Math.hypot(ax+dx*u,az+dz*u);if(m>14.5||l<4){o.x=ax+dx*f;o.z=az+dz*f;return;}
  const r0=Math.hypot(ax,az),r1=Math.hypot(bx,bz),g=bhLerpA(Math.atan2(ax,az),Math.atan2(bx,bz),f),r=Math.max(r0+(r1-r0)*f,Math.min(15.5,Math.max(r0,r1)+0)*Math.sin(Math.PI*f)+(r0+(r1-r0)*f)*(1-Math.sin(Math.PI*f)));o.x=Math.sin(g)*r;o.z=Math.cos(g)*r;}
const _bhw={},_bho={};
function bossHands(dt){const B=BOSS,S=BHST,t=B.t,K=bhShapes(),sm=bossSm,bt=BEAT.t,me=bhMe();if(BHST.g!==B.g)bhBuild();BHD.L.length=0;
  if(me){const v=S.vel||(S.vel={x:0,z:0,px:me.x,pz:me.z});if(dt>0){const k=Math.min(1,dt*6);let vx=(me.x-v.px)/dt,vz=(me.z-v.pz)/dt;const l=Math.hypot(vx,vz);if(l>8){vx*=8/l;vz*=8/l;}v.x+=(vx-v.x)*k;v.z+=(vz-v.z)*k;}v.px=me.x;v.pz=me.z;}
  if(B.standOn){S.stood=B.standOn;S.stoodT=0;}else S.stoodT+=dt;
  const on=BEAT.on&&BEAT.id==='maze';/* another song, or this one from the start again (you were knocked out early): the beats are given out anew */if(BEAT.end!==S.end||BEAT.i<(S.i0||0)-2){S.end=BEAT.end;for(const h of B.hands)if(h.a&&h.a.k!=='grab')bhHome(h,.9);S.plan=0;S.last=[];}S.i0=BEAT.i;
  bhGuard(me);if(on&&!B.koT)bhPlan(me);else for(const h of B.hands)if(h.a&&h.a.k!=='grab')bhHome(h);
  /* the song began again: whoever waits for a time that won't come goes home */for(const h of B.hands)if(h.a&&h.a.Tb-bt>6)bhHome(h);
  if(S.slam){const w=S.slam;w.t+=dt;const r=3.6+(19-3.6)*Math.min(1,w.t/1.65);if(w.t>1.65)S.slam=null;else if(me&&!w.hit&&me.y<.75&&Math.abs(Math.hypot(me.x-w.x,me.z-w.z)-r)<.75&&B.inv<=0){w.hit=1;bhHurt(w,w.x,w.z,BH_DMG,6,4);}}
  for(const h of B.hands){if(h.a&&h.a.k==='grab')continue;/* the grab film moves it (13i5) and keeps h.L, h.P, h.Q, h.top */const o=bhWander(h,t,_bhw);let x=o.x,z=o.z,top=o.top,yaw=o.yaw,ti=o.ti,ro=o.ro,b=o.b,w=o.w,drm=0,dph=0,k=1,sq=1,pose=h.own,Kp,mid=null,hot=h.a&&h.a.k==='clap'&&h.a.set?bossSm(1.3,.7,h.a.Tb-bt)*(.72+.28*Math.sin(bt*26))*(1-sm(.1,.35,bt-h.a.Tb)):0;
    /* your first look at him (13i6-boss-hall): the hands before his face draw aside like a curtain */if(HALL.look>0&&me&&!h.a&&!h.ret&&!h.wl&&top>6){const r=Math.hypot(me.x,me.z)||1,ux=me.x/r,uz=me.z/r,al=x*ux+z*uz,s=x*uz-z*ux,q=8.5-Math.abs(s);if(al>2&&q>0){const e=q*sm(0,.6,HALL.look)*(1-sm(HALL_LOOK-.55,HALL_LOOK-.05,HALL.look))*(s<0?-1:1);x+=uz*e;z-=ux*e;}}
    const near=S.guard[h.i];if(h.wl){bhWallPose(h,dt);continue;}
    /* now and then: drumming fingers, a stretch, a wave, a look round for you */
    if(!B.dead&&!h.a&&!h.ret){if(h.act){const c=h.act;c.t+=dt;const e=sm(0,.4,c.t)*(1-sm(c.d-.4,c.d,c.t));if(near&&c.t<c.d-.4)c.t=c.d-.4;if(c.k==='drum'){drm=1.5*e;dph=c.t*9;b+=.15*e;}else if(c.k==='stretch'){b-=.8*e*Math.sin(Math.min(1,c.t/c.d)*Math.PI);w+=.35*e;}else if(c.k==='wave'){ro+=.5*Math.sin(c.t*7)*e;ti+=.55*e;}
          else if(c.k==='point'&&me){pose=c.t>.2&&c.t<c.d-.2?'point':h.own;yaw=bhLerpA(yaw,Math.atan2(me.x-x,me.z-z)-Math.PI/2,e);ti-=.2*e;b+=.12*Math.sin(c.t*11)*e;}if(c.t>=c.d)h.act=null;}
      else if((h.actT-=dt)<=0&&!near){h.actT=5+Math.random()*13;const q=['drum','drum','stretch','wave',h.z<3?'point':'stretch'];h.act={k:q[Math.floor(Math.random()*5)],t:0,d:2+Math.random()*1.6};}}
    /* your weight */{const st=B.standOn===h||COMR.on&&COMR.stands(h)?1:0,f=[.5,.34,.24,.16,.10,.06][h.z]*st;h.dv+=((f-h.dip)*46-h.dv*7.5)*Math.min(dt,.04);h.dip+=h.dv*Math.min(dt,.04);top-=h.dip;}
    let a=h.a,Pk=null;if(a){const N=a.Tb-bt;if(!a.set&&N>a.lead){a=null;/* not yet */if(near&&!COMR.g){/* you've come close: another one goes */const o=h.a;if(o.k==='beat'){h.a=null;const g=bhGone(),q=bhPick(o.s,g);if(q)bhStart(q,bhBeatJob(q,o.i,o.Tb,o.s));else h.a=o;}}}
      else if(!a.set){a.set=1;a.s0=h.L.top==null?{x,z,top,yaw,ti,ro,b,w}:{x:h.L.x,z:h.L.z,top:h.L.top,yaw:h.yaw,ti:h.ti,ro:h.ro,b:h.aH[0],w:h.aH[3]};a.L=Math.max(.05,Math.min(a.lead,N));}}
    if(B.dead&&h.drop){const D=h.drop;if((D.wait-=dt)>0){if(!a){x=h.L.x;z=h.L.z;top=h.L.top+0;x+=.05*Math.sin(t*50+h.ph);ti=h.ti;ro=h.ro;yaw=h.yaw;}}else if(!a){if(!D.go){D.go=1;D.x=h.L.x;D.z=h.L.z;D.top=h.L.top;D.yaw=h.yaw;}D.vy-=12*dt;D.top=Math.max(D.fl,D.top+D.vy*dt);if(D.top===D.fl&&D.vy<0){if(D.vy<-3)bhDust(D.x,D.z,bhHalf(h.z)*.7,2+h.z,.3+.2*h.z,0);D.vy*=-.25;}D.r+=dt*D.spin*(D.top>D.fl+.05?1:.1);x=D.x;z=D.z;top=D.top;yaw=D.yaw+D.r;ti=D.r*.3;ro=D.r*.2;b=.5;k=Math.max(.001,(1-sm(4,6.4,B.dead))*(D.nr=Math.max(0,Math.min(D.nr??1,(D.nr??1)-(HALL.bye&&me&&Math.hypot(x-me.x,z-me.z)<7+bhHalf(h.z)?dt*4:0)))));/* none lies in the way of your last look at him (13i6) */}}
    if(a&&(a.k==='beat'||a.k==='clap')){(a.k==='clap'?bhClapPose:bhBeatPose)(h,a,K,_bho);({x,z,mid,yaw,ti,ro,b,w,sq,pose}=_bho);}
    else if(a){const N=a.Tb-bt,beat=a.k==='beat',c=beat?-1:a.k;Pk=beat?(h.own==='point'?'open':h.own):a.up?'point':BH_MOVE[c];
      const s0=a.s0,L=a.L,u=Math.max(0,Math.min(1,1-(N-a.dr)/Math.max(.01,L-a.dr))),far=Math.hypot(a.x-s0.x,a.z-s0.z);if(u>.12||N<0)pose=Pk;Kp=K[pose];const Sc=h.S*K[h.own].half/Kp.half,flick=c===0||a.up,chop=c===1&&!a.up;
      /* how far its middle is over what it hits: flat, or on its edge */const under=chop?Kp.ez*Sc*.92:Kp.bot*Sc;
      const e=sm(.06,.74,u),tr=sm(.50,.80,u)*(N>a.dr?1:0);bhVia(s0.x,s0.z,a.x,a.z,e,_bho);x=_bho.x;z=_bho.z;yaw=bhLerpA(s0.yaw,a.yaw,sm(0,.6,u));hot=beat?0:sm(.10,.45,u)*(.72+.28*Math.sin(bt*26))*(1-sm(.12,.4,-N));const S0=s0.top-K[h.own].top*h.S;
      /* round with your view */if(a.vw!=null&&N>a.dr+.16&&bhTo(a,me)&&a.vt!==bt){const d=Math.min(.1,Math.max(0,bt-(a.vt??bt)));a.vt=bt;const g=bhAhead(a.x,a.z,a.back,bhHalf(h.z),bhToV(a)+a.vo),q=bhLerpA(a.vw,g,1-Math.exp(-d*5));if(!chop)a.yaw+=q-a.vw;a.vw=q;}
      if(flick){/* a poke: aims, draws back, and out it shoots; twice */const tm=N<-.17&&a.n>1?N+BSCORE.beat:N,dx=Math.cos(a.yaw),dz=-Math.sin(a.yaw),bk=a.up?2.4:3.2,len=a.up?.9:1.9;let q;if(tm>a.dr)q=-bk*(.55+.45*sm(.55,1,u));else if(tm>0)q=-bk+(bk+len*.25)*Math.pow(1-tm/a.dr,2);else q=len*.25*(1-sm(0,.16,-tm))-bk*.5*sm(.05,.2,-tm);
        if(N>a.dr){x+=dx*q*e;z+=dz*q*e;}else{x=a.x+dx*q;z=a.z+dz*q;}a.fx=a.x-dx;a.fz=a.z-dz;const hy=a.ty+(a.up?1.0:.95);mid=S0+(hy-S0)*e+Math.sin(Math.PI*e)*(far*.05+1);ti=0;ro=0;b=.04*Math.sin(bt*40)*tr;sq=1;k=1+.15*e;if(tm<a.dr&&tm>-.08)k*=1.12;}
      else{const H=a.H;/* lift, stiffen, over the place, down */let y;if(N>a.dr){y=S0+(a.ty+under+H*(.8+.2*tr)-S0)*e+Math.sin(Math.PI*Math.min(1,u*1.25))*(1+far*.10);ti=pM2(s0.ti,chop?0:.38+.20*tr,sm(.35,.95,u))-.22*Math.sin(Math.min(1,u*3)*Math.PI);b=-.75*Math.sin(Math.min(1,u*2.2)*Math.PI)+.35*sm(.5,1,u);x+=(.05+.05*h.z)*Math.sin(bt*47+h.i)*tr;z+=(.03+.03*h.z)*Math.sin(bt*39+h.i*2)*tr;sq=1-.10*Math.sin(Math.min(1,u*5)*Math.PI);if(chop)ro=pM2(s0.ro,Math.PI/2*(h.mir?1:-1),sm(.1,.6,u));else ro=s0.ro*(1-u);if(c===4)w=.5*sm(.3,.9,u);if(a.vw!=null){x+=Math.sin(a.vw)*a.back*e;z+=Math.cos(a.vw)*a.back*e;}}
        else if(N>0){const f=1-N/a.dr;y=a.ty+under+H*(1-f*f*f);if(a.vw!=null){const q=a.back*(1-f)*(1+.35*f);x=a.x+Math.sin(a.vw)*q;z=a.z+Math.cos(a.vw)*q;}ti=chop?0:.58*(1-f*f*f);b=.35+.75*Math.sin(f*Math.PI*.96);b*=Math.min(1,N/.03);sq=1+.13*f;ro=chop?Math.PI/2*(h.mir?1:-1):0;if(c===4)w=.5;}
        else{const q=-N;sq=chop?1:1-.34*Math.exp(-q*13)*Math.cos(q*24);y=a.ty+under*sq;ti=0;ro=chop?Math.PI/2*(h.mir?1:-1):0;b=.16*Math.sin(Math.min(1,q/.09)*Math.PI);if(c===4){pose=q>.04?'grab':'spread';Kp=K[pose];if(q>.3)y+=(q-.3)*3;}}
        /* fingers never go into the floor */const dn=(1.65*Math.max(0,-b))*Sc*Kp.half*Kp.half*4,cl=Math.max(0,y-a.ty-under);if(b<0&&dn>cl)b*=cl/dn;const td=Math.max(0,ti)*Kp.half*Sc;if(td>cl)ti*=cl/td;mid=y;/* stuck in the floor: it tugs (13i9c) */if(a.stk&&N<-.4&&-N<a.hold-.15){const g=Math.max(0,Math.sin(-N*8.5));x+=.09*Math.sin(bt*52)*g;z+=.07*Math.sin(bt*43)*g;ti+=.10*g;b+=.30*g;w+=.2*g;}}
      if(!beat&&!a.rush&&N<a.dr+.02){a.rush=1;bossSnd('rush');}
      if(N<=0&&!a.done&&a.k!=='beat'){a.done=1;a.now=1;bhImpact(h,a,-N);}if(a.n>1&&!a.d2&&N<-.17){const m=bhTo(a,me);a.x+=m?Math.max(-1.6,Math.min(1.6,m.x-a.x))*.6*1:0;a.z+=m?Math.max(-1.6,Math.min(1.6,m.z-a.z))*.6:0;if(!a.up)bhOffSpot(a,bhHalf(h.z));a.d2=1;}
      if(a.n>1&&!a.d3&&N<=-BSCORE.beat){a.d3=1;bhImpact(h,a,-N-BSCORE.beat);}
      if(-N>a.hold+(a.n>1?BSCORE.beat:0)&&!a.now)h.end=1;a.now=0;}
   
    else if(h.ret&&!(B.dead&&h.drop)){const q=h.ret;q.t+=dt;const f=Math.min(1,q.t/q.d),e=sm(0,1,f),s=q.s;bhVia(s.x,s.z,x,z,e,_bho);x=_bho.x;z=_bho.z;top=s.top+(top-s.top)*sm(0,.9,f)+Math.sin(Math.PI*f)*(.6+.05*Math.hypot(s.x-o.x,s.z-o.z));yaw=bhLerpA(s.yaw,yaw,e);ti=s.ti*(1-e)+ti*e-.3*Math.sin(Math.min(1,f*2)*Math.PI);ro=s.ro*(1-e)+ro*e;b=s.b*(1-e)+b*e-.7*Math.sin(Math.min(1,f*2.2)*Math.PI);w=s.w*(1-e)+w*e;pose=f<.3?h.pose:h.own;if(f>=1)h.ret=null;}
    Kp=K[pose];const Sc=h.S*K[h.own].half/Kp.half*k;if(mid==null)mid=top-Kp.top*Sc;else top=mid+Kp.top*Sc;
    if((h.ret||a&&a.k!=='beat'&&a.k!=='clap')&&mid<4.2){const o=bhOffSpot({x,z},bhHalf(h.z),1-sm(2.4,4.2,mid));x=o.x;z=o.z;}
    h.pose=pose;h.k=k;h.Sc=Sc;h.sq=sq;h.hot=hot;h.L.x=x;h.L.z=z;h.L.y=mid;h.L.top=top;h.top=top;h.yaw=yaw;h.ti=ti;h.ro=ro;h.aH[0]=b;h.aH[1]=drm;h.aH[2]=dph;h.aH[3]=w;
    h.Pp.copy(h.P);h.Qp.copy(h.Q);bhP(x,mid,z,h.P);_bhA.copy(h.P);_bhA.y+=R;_bhQ.setFromUnitVectors(_bY,_bhA.normalize());h.Q.copy(_bhQ).multiply(_bhR.setFromEuler(_bhE.set(ro,yaw,ti,'YXZ')));
    if(h.end){h.end=0;bhHome(h);if(B.dead)h.a=h.ret=null;}}
  bhBits(dt);}
const pM2=(a,b,k)=>a+(b-a)*k;
/* what the moods (13zx-maze) may still move goes in between; then they're drawn */
function bossHandsDraw(){const B=BOSS,M=BHST.M;if(!M||BHST.g!==B.g)return;const H=B.hands,cp=_bhB.copy(camera.position).applyMatrix4(_bhM.copy(B.g.matrixWorld).invert()),dead=B.dead?1:0;for(const k in M)M[k].n=0;const tp=fp&&fp.tp&&!fp.inRocket&&!B.grab&&!BHST.all&&!B.koT;if(tp){_bhS.copy(fp.p).multiplyScalar(R+fp.y+1.05).applyMatrix4(camera.matrixWorldInverse.copy(camera.matrixWorld).invert());BH_SEE.value.set(_bhS.x,_bhS.y,_bhS.z,1);}else BH_SEE.value.w=0;
  for(const h of H){h.cd=h.P.distanceTo(cp);h.see=h.cd/BH_SIZE[h.z];}/* what's behind you isn't drawn */const f=camera.getWorldDirection(_bhC).transformDirection(_bhM),by=H.filter(h=>BHST.all||!(tp&&h!==B.standOn&&h.cd<BH_SIZE[h.z]*(h.wl?.2:.42))&&_bhA.copy(h.P).sub(cp).dot(f)>-BH_SIZE[h.z]).sort((a,b)=>a.see-b.see),sh=H.slice().sort((a,b)=>(a.cd-BH_SIZE[a.z]*2-(a.a&&a.a.set?14:0))-(b.cd-BH_SIZE[b.z]*2-(b.a&&b.a.set?14:0)));
  by.forEach((h,r)=>{const m=M[h.pose+h.mir+(r<BH_FULL&&h.see<9?0:1)],s=h.Sc*(h.k<.01?.01:1),q=1+(1-h.sq)*.45;_bhM.compose(h.P,h.Q,_bhS.set(s*q,s*h.sq,s*q));m.b.setMatrixAt(m.n,_bhM);m.aH.array.set(h.aH,m.n*4);const c=1+h.hot*.9;if(h.wl)m.b.instanceColor.setXYZ(m.n,1.25+h.lit*.35,3.0+h.lit*2.2,1.1);else /* the one that strikes glows yellow-hot, or it's lost among a hundred red ones */{/* the same gold however dark his own red has gone (13i7) and however red the light */const k=m.b.material.color,q=h.hot,A=SAN.a;m.b.instanceColor.setXYZ(m.n,c+q*(.571/k.r-1),1+q*((.371+.16*A)/k.g-1),1+q*(.074/k.b-1));}m.n++;});
  for(let i=0;i<BH_SHADOW&&i<sh.length;i++){const h=sh[i],m=M['s'+h.pose];_bhM.compose(h.P,h.Q,_bhS.set(h.Sc,h.Sc*h.sq,h.Sc*(h.mir?-1:1)));m.b.setMatrixAt(m.n++,_bhM);}
  for(const k in M){const m=M[k];m.b.count=m.n;m.b.visible=m.n>0;if(m.k){m.k.count=m.n;m.k.visible=m.n>0;m.aH.needsUpdate=true;m.b.instanceColor.needsUpdate=true;}if(m.n)m.b.instanceMatrix.needsUpdate=true;}
  bhDecals();}

/* ================= marks, cracks and waves: one draw ================= */
/* a list, drawn anew each frame: k 1 a hand's soft shadow (darker and sharper the lower it is), 2 a wave, 3 cracks, 4 a crater (you look down into it: the view ray walks through a bowl); laid on the ball in the shader */
var BHD={L:[],cr:[],wv:[],max:170};
function bhCrack(x,z,r,yaw){const C=BHD.cr;C.push({x,z,r,yaw,t:0});if(C.length>34)C.shift();}
function bhWave(x,z,r0,r1,d,big,late){BHD.wv.push({x,z,r0,r1,d,big,t:late||0});if(BHD.wv.length>30)BHD.wv.shift();}
function bhDecalMake(){const g=new THREE.PlaneGeometry(2,2,14,14).rotateX(-Math.PI/2),n=BHD.max,a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),b=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),c=new THREE.InstancedBufferAttribute(new Float32Array(n*2),2);g.setAttribute('aA',a);g.setAttribute('aB',b);g.setAttribute('aC',c);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{uR:{value:R},uC:{value:drmCrack()}},
    vertexShader:`attribute vec4 aA,aB;attribute vec2 aC;uniform float uR;varying vec2 vP;varying vec4 vB;varying vec2 vS;varying vec3 vT;void main(){vP=position.xz;vB=aB;vS=aA.zw;vec2 q=position.xz*aA.zw;float c=cos(aB.x),s=sin(aB.x);q=vec2(q.x*c+q.y*s,-q.x*s+q.y*c);vec3 u=vec3(aA.x/uR,0.,aA.y/uR);u.y=sqrt(max(0.,1.-dot(u,u)));vec3 e=normalize(vec3(u.y,-u.x,0.)),f=cross(e,u);vec3 d=normalize(u*uR+e*q.x+f*q.y);vec3 p=d*(uR+aC.x);p.y-=uR;vec4 wp=modelMatrix*vec4(p,1.);vec3 V=(wp.xyz-cameraPosition)*mat3(modelMatrix);vec3 E=e*c-f*s,F=e*s+f*c;vT=vec3(dot(V,E),dot(V,F),dot(V,u));gl_Position=projectionMatrix*viewMatrix*wp;}`,
    fragmentShader:`uniform sampler2D uC;varying vec2 vP;varying vec4 vB;varying vec2 vS;varying vec3 vT;
      float bw(vec2 q,float d){float a=atan(q.y,q.x),r=length(q)*(1.+.07*sin(a*5.+1.)+.05*sin(a*11.+2.)+.03*sin(a*23.));return -d*(1.-smoothstep(.25,.80,r))*(.9+.1*sin(q.x*9.)*sin(q.y*8.));}
      void main(){float k=vB.y,al=vB.z,p=vB.w;vec4 o;
      if(k>3.5){float D=p,S=vS.x;vec2 q=vP;vec3 T=normalize(vT);vec2 st=T.xy/max(.12,-T.z)/S;float h=0.,ds=D/14.;for(int i=0;i<14;i++){if(h>bw(q,D)){h-=ds;q+=st*ds;}}
        float r=length(q),e=.02;vec3 n=normalize(vec3(-(bw(q+vec2(e,0.),D)-bw(q-vec2(e,0.),D)),-(bw(q+vec2(0.,e),D)-bw(q-vec2(0.,e),D)),2.*e*S*.55));float l=.5+.5*dot(n,normalize(vec3(.5,.35,.75)));float dp=clamp(-h/max(.01,D),0.,1.);
        vec4 cr=texture2D(uC,q*.62+.5);vec3 c=mix(vec3(.085,.058,.045),vec3(.012,.008,.010),dp)*(.45+.95*l);c=mix(c,cr.rgb*.7,cr.a*.75);float rim=smoothstep(.72,.80,length(vP))*(1.-smoothstep(.80,.97,length(vP)));c=mix(c,vec3(.13,.10,.085)*(.6+.6*l),rim*.6);
        o=vec4(c,al*(1.-smoothstep(.88,.93,length(vP)*(1.+.05*sin(atan(vP.y,vP.x)*13.)+.03*sin(atan(vP.y,vP.x)*29.)))));}
      else if(k<1.5){vec2 q=vP;float f=.5+.5*cos(q.y*13.),r=length(vec2(q.x-(q.x>0.?q.x*.10*(1.-f):0.),q.y));o=vec4(.01,.005,.02,al*(1.-smoothstep(p,1.,r)));}
      else if(k<2.5){float r=length(vP);if(r>1.)discard;float w=(1.-r)*vS.x,h=mix(.55,1.5,step(1.,al));float a=smoothstep(h,h*.6,w)*smoothstep(0.,.08,w);o=vec4(al>=1.?mix(vec3(1.,.16,.03),vec3(1.,.75,.35),smoothstep(.5,.1,abs(w-.5))):vec3(1.,.9,.74),a*p);}
      else{o=texture2D(uC,vP*.5+.5);o.a*=al;}
      if(o.a<.01)discard;gl_FragColor=o;}`});
  const im=new THREE.InstancedMesh(g,m,n);im.frustumCulled=false;im.renderOrder=3;im.userData.noShadow=1;im.raycast=()=>{};const id=new THREE.Matrix4();for(let i=0;i<n;i++)im.setMatrixAt(i,id);im.count=0;BOSS.g.add(im);BHST.D={im,a,b,c};}
function bhDecals(){const D=BHST.D,L=BHD.L;let n=0;const put=(x,z,sx,sz,yaw,k,al,p,y)=>{if(n>=BHD.max)return;D.a.setXYZW(n,x,z,sx,sz);D.b.setXYZW(n,yaw,k,al,p);D.c.setXY(n,y,0);n++;};
  for(const c of BHD.cr){const g=Math.min(1,c.t/.06),f=1-bossSm(5,8,c.t);if(f>0)put(c.x,c.z,c.r*(.55+.45*g),c.r*(.55+.45*g),c.yaw,3,f,0,.05);}
  for(const q of L)put(...q);bhWearDraw(put);for(const h of BOSS.hands){const y=h.L.y-BH_SIZE[h.z]*.12;if(y>9||y<-1||h.k<.5)continue;const u=Math.max(0,y)/9,s=bhHalf(h.z)*(1.02+.35*u);put(h.L.x,h.L.z,s,s*.74,h.yaw,1,.62*(1-u)*(1-u*.4),.80-.75*u,.07);}
  for(const w of BHD.wv){const u=w.t/w.d,e=w.big?u:1-(1-u)*(1-u),r=w.r0+(w.r1-w.r0)*e;put(w.x,w.z,r,r,0,2,w.big?1:.5,w.big?1-bossSm(.85,1,u):.8*(1-u),w.big?.24:.13);}
  D.im.count=n;D.im.visible=n>0;D.a.needsUpdate=D.b.needsUpdate=D.c.needsUpdate=true;}

/* ================= stones, dust, motes ================= */
function bhBitsMake(){const g=BOSS.g,CM=bossCloudMats(),r=Math.random,N=120,ND=96,im=(ge,m,n,ink)=>{const o=new THREE.InstancedMesh(ge,m,n);o.frustumCulled=false;o.userData.noShadow=1;if(ink)o.userData.ink=1;o.raycast=()=>{};g.add(o);return o;};
  const sg=new THREE.DodecahedronGeometry(1,0),sm=new THREE.MeshToonMaterial({color:0x9a8fa0,gradientMap:toonGrad}),sk=new THREE.MeshBasicMaterial({color:0x140c12,side:THREE.BackSide});sk.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed*=1.22;');};sk.customProgramCacheKey=()=>'drmpeb';
  const P=[];for(let i=0;i<N;i++){const a=r()*6.283,q=Math.sqrt(r())*(BOSS_ROOM-13)+9,fl=i%5<2;/* two in five hang in the air, rising slowly */P.push({x:Math.sin(a)*q,z:Math.cos(a)*q,s:fl?.05+r()*r()*.20:.08+r()*r()*.26,fl,y:0,v:0,a:r()*6,w:0,ax:r()*6,h:r()*17,up:.12+r()*.35});}
  const mg=new THREE.BufferGeometry(),NM=420,mp=new Float32Array(NM*3),ms=new Float32Array(NM);for(let i=0;i<NM;i++){const a=r()*6.283,q=Math.sqrt(r())*(BOSS_ROOM-4);mp[i*3]=Math.sin(a)*q;mp[i*3+1]=r();mp[i*3+2]=Math.cos(a)*q;ms[i]=r();}mg.setAttribute('position',new THREE.BufferAttribute(mp,3));mg.setAttribute('aS',new THREE.BufferAttribute(ms,1));
  const mm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:{value:0},uK:{value:0},uR:{value:R},uH:{value:600}},vertexShader:`attribute float aS;uniform float uT,uK,uR,uH;varying float vA;void main(){float h=fract(position.y+uT*(.006+.018*aS)),t=uT*(.2+.3*aS)+aS*40.;vec2 q=position.xz+vec2(sin(t),cos(t*.8))*.8;vec3 u=vec3(q.x/uR,0.,q.y/uR);u.y=sqrt(1.-dot(u,u));vec3 p=u*(uR+h*27.);p.y-=uR;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp((.05+.09*aS)*uH/-m.z,1.,14.);vA=uK*smoothstep(0.,.08,h)*smoothstep(1.,.8,h)*(.45+.4*sin(t*3.));}`,
    fragmentShader:`varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.1,d)*vA;if(a<.01)discard;gl_FragColor=vec4(vec3(1.,.22,.12)*a,a);}`});const mo=new THREE.Points(mg,mm);mo.frustumCulled=false;mo.raycast=()=>{};mo.renderOrder=5;g.add(mo);
  BHST.bits={P,b:im(sg,sm,N),k:im(sg,sk,N,1),U:Array.from({length:ND},()=>({t:9,life:1,x:0,z:0,y:0,dx:0,dz:0,dy:0,k:0})),n:0,db:im(CM.geos[0],bossFxMats().dust,ND),dk:im(CM.geos[0],CM.ink,ND,1),mo,wis:0};}
function bhDust(x,z,r,n,k,late,y=.25,dy=0){const Q=BHST.bits;if(!Q)return;for(let c=0;c<n;c++){const a=c/n*6.283+x*3,p=Q.U[Q.n=(Q.n+1)%Q.U.length],v=3+k*2.2;p.t=late||0;p.life=(.45+.16*k)*(1+dy);p.k=k;p.x=x+Math.cos(a)*r;p.z=z+Math.sin(a)*r;p.y=y;p.dy=dy||.7;p.dx=Math.cos(a)*v*(dy?.15:1);p.dz=Math.sin(a)*v*(dy?.15:1);}}
/* bits of the floor fly up round a hand that lands: pebbles lying far off are used again, nobody misses them */
function bhStones(x,z,r,n,f){const Q=BHST.bits;if(!Q)return;let q=Math.floor(Math.random()*Q.P.length);for(let c=0,t=0;c<n&&t<Q.P.length;t++){const p=Q.P[q=(q+7)%Q.P.length];if(p.fl||p.y>0||Math.hypot(p.x-x,p.z-z)<14)continue;const a=c/n*6.283+Math.random(),v=(2.2+3.2*Math.random())*f;p.x=x+Math.sin(a)*r;p.z=z+Math.cos(a)*r;p.vx=Math.sin(a)*v;p.vz=Math.cos(a)*v;p.y=.05;p.v=(4.2+3.6*Math.random())*f;p.w=(Math.random()-.5)*16;c++;}}
function bhHop(x,z,rad,f){const Q=BHST.bits;if(!Q)return;for(const p of Q.P){if(p.fl)continue;const d=Math.hypot(p.x-x,p.z-z);if(d<rad){const q=(1-d/rad*.8)*f;p.v=Math.max(p.v,(2.6+(p.ax%1)*2.6)*q);p.y=Math.max(p.y,.01);p.w=(p.ax-3)*1.6*q;}}}
function bhBits(dt){const Q=BHST.bits,B=BOSS,lo=BHST.low;if(!Q)return;Q.mo.material.uniforms.uT.value=B.t;Q.mo.material.uniforms.uK.value=.25+.75*lo;Q.mo.visible=!(B.dead>3);
  for(const c of BHD.cr)c.t+=dt;while(BHD.cr.length&&BHD.cr[0].t>8)BHD.cr.shift();for(const w of BHD.wv)w.t+=dt;BHD.wv=BHD.wv.filter(w=>w.t<w.d);
  Q.P.forEach((p,i)=>{let y=p.y,s=p.s;if(p.fl){p.h+=p.up*dt*(B.dead?-6:1);if(p.h>18)p.h-=18;if(p.h<0)p.h=0;y=p.h;s*=bossSm(0,1,p.h)*(1-bossSm(16,18,p.h));p.a+=dt*.4*(p.ax-3);}else if(p.y>0||p.v>0){p.v-=(lo>.5?6:15)*dt;p.y+=p.v*dt;p.a+=p.w*dt;if(p.vx||p.vz){p.x+=p.vx*dt;p.z+=p.vz*dt;}if(p.y<=0){p.y=0;p.vx=(p.vx||0)*.45;p.vz=(p.vz||0)*.45;p.v=p.v<-1.6?-p.v*.32:0;}y=p.y;}
    bhP(p.x,y+p.s*.5,p.z,_bhA);_bhM.compose(_bhA,_bhQ.setFromEuler(_bhE.set(p.ax+p.a,p.a*.7,0)),_bhS.set(Math.max(.0001,s),Math.max(.0001,s*.8),Math.max(.0001,s*1.1)));Q.b.setMatrixAt(i,_bhM);Q.k.setMatrixAt(i,_bhM);});
  /* wisps let go of his clouds and drift up */if(!B.dead&&(Q.wis-=dt)<=0){Q.wis=.45;const a=Math.random()*6.283;bhDust(Math.sin(a)*(BOSS_CLOUD_R+1.6),Math.cos(a)*(BOSS_CLOUD_R+1.6),.1,1,.9,0,1+Math.random()*8,3.4);}
  let n=0;for(const p of Q.U){p.t+=dt;const k=p.t/p.life;if(k>=1)continue;p.x+=p.dx*dt*(1-k);p.z+=p.dz*dt*(1-k);p.y+=p.dy*dt*(p.dy>1?.35:1);const s=(.3+.75*k)*(1-k*k)*p.k;bhP(p.x,p.y,p.z,_bhA);_bhM.compose(_bhA,_bhQ.setFromAxisAngle(_bY,n*1.7+p.life*9),_bhS.setScalar(Math.max(.0001,s)));Q.db.setMatrixAt(n,_bhM);Q.dk.setMatrixAt(n,_bhM);n++;}
  Q.db.count=Q.dk.count=n;Q.db.visible=Q.dk.visible=n>0;for(const o of[Q.b,Q.k,Q.db,Q.dk])o.instanceMatrix.needsUpdate=true;}
function bhBuild(){BHST.g=BOSS.g;BHST.plan=0;BHST.last=[];BHST.pack=[];BHST.slam=null;BHST.stood=null;BHST.end=BEAT.end;BHD.L=[];BHD.cr=[];BHD.wv=[];BHST.wear=[0,0];BHST.cl=null;BHST.pw=null;bhMeshes();bhDecalMake();bhBitsMake();bhRubbleMake();}
