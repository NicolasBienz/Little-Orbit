/* ---------- firearms 1: the drawing kit and the hands (engine: 13zx-guns-1; pictures and strips: tools/guns/README.md) ----------
   AXES of every gun, metres: the middle of the grip at the origin, +z the way it shoots, +y up, so +x is HIS LEFT and -x his right.
   make(K)  draws a gun. K has all of tkKit's shapes (13zx-tools.js; K.at(x,y,z,f,rx,ry,rz,s) draws f somewhere else) and:
     K.near                                    false = the far version: few sides, no small things (under 700 triangles)
     K.part(name,{at,mv|rot,on,show,flex},f)   a part that moves by itself. f draws it in the GUN's coordinates, at rest. at = its pivot · mv:[0,0,-1] / rot:[1,0,0] what a plain number in a track does (metres / degrees)
                                               on = the part it hangs on · show:(n,g)=>bool only seen then (n rounds left) · flex:[z0,z1] = rubber: it swells and wobbles from z0 to z1 when a shot goes through. Everything outside a part is 'body'
     K.z(x,y,z,f)  f's +y turned to +z (barrels: K.z(0,.09,.05,()=>K.lathe([[r,z],…],24,paint)))        K.x(x,y,z,f,s) +y turned to his left (s 1) or right (-1): pins, screws
     K.at('muzzle',x,y,z)                      a point: muzzle eject sight front rear …; said inside a part it moves with it
     K.hand(name,[x,y,z],thumb,fingers,{r})    a place for a hand: the thing's middle there, the way his thumb side points, the way from wrist to knuckles, how thick it is (the fingers close until they touch it)
     K.tubeZ(x,y,z0,z1,r,ri,paint,{n,ring})    a pipe with a real hole · K.serr(x,y,z0,z1,n,h,side,paint) serrations · K.checker(...) · K.screwX · K.round(len,r,{…}) a cartridge standing along +z · K.spring · K.guard(...) trigger guard · K.trig · K.slab(pts,w,paint,{bev,x}) a shape seen from the side ([z,y] points), w thick
   gunModel(id,near,skinned) → group {userData: {P: bones by name, at(name,out), …}}. One mesh and one ink shell, however many parts.
   THE HANDS  gunHand(left) → {g, set(vector), …}: a glove whose fingers really bend. Its own frame: thumb side +x, fingers +y, palm +z (the left one mirrored). HANDS[name] a row of numbers (HN names → places), handGrip(r) closes round something r thick. */
var GK={geo:new Map(),mat:null,ink:null,parts:[]};
/* every gun: GUN.L[id]. GUN.add only keeps it; the engine (13zx-guns-1) does the rest through GUN.onAdd */
var GUN=window.GUN={sh:0,near:0,L:{},add(id,D){const nw=!GUN.L[id];D.id=id;GUN.L[id]=D;GK.geo.delete(id);GK.geo.delete(id+'~');if(GUN.onAdd)GUN.onAdd(id,D,nw);return D;}};
{
const V=()=>new THREE.Vector3(),PI=Math.PI,S=Math.sin,C=Math.cos,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
/* drawing in slices: D.make runs again and again; what is drawn already is passed over, and once the time is up so is the rest. The random numbers of each shape are kept, so it comes out the same as in one go */
const PACED=['raw','loft','tube','lathe','ball','ring','box','cut','geo','sheet','rock','gem','wind','strap','rivet','screw'];
const pace=(k,P)=>{const R={i:0,l:[]},r0=k.rnd;P.R.push(R);k.rnd=(a=0,b=1)=>{if(P.more)return(a+b)/2;const n=R.i++;if(n>=R.l.length)R.l.push(r0());return a+(b-a)*R.l[n];};
  for(const m of PACED){const f=k[m];k[m]=(...a)=>{if(P.in)return f(...a);const n=P.i++;if(n<P.done){R.i+=P.used[n];return k;}if(P.more||performance.now()>P.until){P.more=1;return k;}const i0=R.i;P.in=1;try{f(...a);}finally{P.in=0;}P.used[n]=R.i-i0;P.done=n+1;return k;};}return k;};
/* guns with so many round parts that they'd go over 14,000 triangles: a little less round, up close only */
const SLIM={gc_huge:.77,gc_drum:.86,gc_one:.90,gc_pull:.92,cowboy:.93,lmgpan:.95,gc_hush:.95,fiddler:.97,'cannon~':.8};
const slimKit=(k,s)=>{if(!s||s===1)return k;const q=n=>n>7?Math.max(7,Math.round(n*s)):n,l=k.lathe,t=k.tube;k.lathe=(p,n,...a)=>l(p,q(n),...a);k.tube=(p,r,n,m,o={})=>t(p,r,q(n),m,{...o,n:q(o.n||(p.length>2?p.length*3:2))});return k;};
function gunKit(seed,near,P,slim){const L={},O=[],pts={},hs={};let cur=null,cn='body';const K={near};const open=(n,o)=>{let p=L[n];if(!p){p=L[n]={n,o:o||{},k:P?pace(slimKit(tkKit(seed+O.length*13),slim),P):slimKit(tkKit(seed+O.length*13),slim)};O.push(p);}else if(o)Object.assign(p.o,o);return p;};
  cur=open('body').k;for(const m of Object.keys(cur))if(typeof cur[m]==='function')K[m]=(...a)=>{const r=cur[m](...a);return r===cur?K:r;};
  const at0=(...a)=>cur.at(...a);
  K.part=(n,o,f)=>{const c0=cur,n0=cn;cur=open(n,o).k;cn=n;try{f&&f();}finally{cur=c0;cn=n0;}return K;};
  K.at=(...a)=>{if(typeof a[0]==='string'){pts[a[0]]={p:cn,v:[a[1],a[2],a[3]],d:a[4]};return K;}at0(...a);return K;};
  K.hand=(n,p,u,f,o={})=>{hs[n]={p:cn,v:p,u,f,r:o.r??.02,...o};return K;};
  K.z=(x,y,z,f,s=1)=>at0(x,y,z,f,PI/2,0,0,s);K.x=(x,y,z,f,s=1)=>at0(x,y,z,f,0,0,-s*PI/2);
  const n=(a,b)=>near?a:b;K.n=n;
  /* a pipe along z with a real hole: the wall runs in again at the muzzle, dark inside */
  K.tubeZ=(x,y,z0,z1,r,ri,m,o={})=>{const N=o.n||n(26,8);if(!near){K.z(x,y,0,()=>K.lathe([[r,z0],[o.r1||r,z1]],N,m,o));return K;}const r1=o.r1||r,c=o.ch??Math.min(.0016,(r1-ri)*.5),dp=o.dp||.035;K.z(x,y,0,()=>{K.lathe([[ri*.9,z0],[r-c,z0],[r,z0+c],[r1,z1-c],[r1-c,z1],[ri+c*.7,z1],[ri,z1-c*.7]],N,m,{cap:0,...o});K.lathe([[ri,z1-c*.7],[ri*.98,z1-dp],[.0004,z1-dp-.0006]],N,tkP('paint','#0c0a0c'),{cap:0,ink:0,inw:1});});return K;};
  /* a shape seen from the side, [z,y] points, w thick, middle at x */
  K.slab=(p,w,m,o={})=>{at0(o.x||0,0,0,()=>K.cut(p.map(([z,y])=>[z,y]),w,m,{bev:o.bev??Math.min(.003,w*.22),bn:near?(o.bn||2):1,...o,holes:near||o.keepHoles?(o.holes||[]).map(h=>h.map(([z,y])=>[z,y])):[]}),0,-PI/2,0);return K;};
  /* rounded points: corners [z,y,r] cut to arcs */
  /* tiny plain boxes (grooves, notches) need no rounded edges */
  {const b0=K.box,BF=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];K.box=(w,h,d,m,o={})=>{if(o.ink!==0||o.tp!=null||(o.ch??Math.min(w,h,d)*.12)>.0006)return b0(w,h,d,m,o);const P=[];for(const x of[-w/2,w/2])for(const y of[-h/2,h/2])for(const z of[-d/2,d/2])P.push([x,y,z]);return K.raw(P,BF,m,{...o,cr:20});};}
  /* corners rounded, in steps to suit the radius; from far away tiny ones stay corners */
  K.rnd2=(p,st0=5)=>{const R=[];p.forEach((q,i)=>{const r=q[2]||0,st=near?Math.min(st0,r<.0022?2:r<.0055?3:r<.010?4:5):1;if(!r||!near&&r<.006){R.push([q[0],q[1]]);return;}const a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length],u=[a[0]-q[0],a[1]-q[1]],v=[b[0]-q[0],b[1]-q[1]],lu=Math.hypot(...u),lv=Math.hypot(...v),k=Math.min(r,lu*.49,lv*.49),A=[q[0]+u[0]/lu*k,q[1]+u[1]/lu*k],B=[q[0]+v[0]/lv*k,q[1]+v[1]/lv*k];for(let j=0;j<=st;j++){const t=j/st,s=1-t;R.push([s*s*A[0]+2*s*t*q[0]+t*t*B[0],s*s*A[1]+2*s*t*q[1]+t*t*B[1]]);}});return R;};
  K.circ=(z,y,r,k=16,a0=0)=>{k=n(k,6);return[...Array(k)].map((_,i)=>[z+C(a0+i/k*2*PI)*r,y+S(a0+i/k*2*PI)*r]);};
  /* grooves across a slide: thin dark ribs standing on the side (side ±1, x = its face) */
  K.serr=(x,y,z0,z1,k,h,m,o={})=>{if(!near)return K;for(let i=0;i<k;i++){const z=z0+(z1-z0)*i/Math.max(1,k-1);for(const s of o.side?[o.side]:[1,-1])at0(s*x,y,z,()=>K.box(.0026,h,o.w||.0026,m,{ch:.0008,ink:0}),o.lean||0);}return K;};
  /* checkering: a field of little pyramids on a side panel; f(u,v) → [z,y] or null, x the face */
  K.checker=(x,z0,z1,y0,y1,k,l,m,o={})=>{if(!near)return K;const dz=(z1-z0)/k,dy=(y1-y0)/l;for(const s of o.side?[o.side]:[1,-1])for(let i=0;i<k;i++)for(let j=0;j<l;j++){const z=z0+(i+.5)*dz,y=y0+(j+.5)*dy;if(o.f&&!o.f(z,y))continue;const X=(typeof x==='function'?x(z,y):x)*s,h=o.h||.0009,e=.46;K.raw([[X,y,z-dz*e],[X,y-dy*e,z],[X,y,z+dz*e],[X,y+dy*e,z],[X+s*h,y,z]],s>0?[[1,0,4],[2,1,4],[3,2,4],[0,3,4]]:[[0,1,4],[1,2,4],[2,3,4],[3,0,4]],m,{ink:0,cr:20});}return K;};
  K.screwX=(x,y,z,r,m,s=1)=>{if(near)K.x(x,y,z,()=>K.screw(r,m),s);return K;};
  K.pinX=(y,z,w,r,m)=>{K.x(-w/2,y,z,()=>K.lathe([[r*.8,-.0008],[r,.0004],[r,w-.0004],[r*.8,w+.0008]],n(12,6),m,{ink:0}));return K;};
  K.springZ=(x,y,z0,z1,R,r,t,m)=>{const k=near?t*9:0;if(!k)return K;const p=[];for(let i=0;i<=k;i++){const a=i/9*2*PI;p.push([x+C(a)*R,y+S(a)*R,z0+(z1-z0)*i/k]);}K.tube(p,r,5,m,{raw:1,n:k,ink:0});return K;};
  /* a cartridge: brass from z=0 forward, the bullet in front. len whole length, r of the case; rim, neck (bottle shape), tip 'round'|'flat'|'point' */
  K.cart=(x,y,z,len,r,o={})=>{const b=tkP('gold',o.brass||'#d9a035',.6),u=tkP('steel',o.lead||'#b9683a',.7),c=len*(o.case??.68),nk=o.neck?r*o.neck:r*.96,N=n(o.n||14,6),b1=len-c;if(!near){/* from far away: a stub and a point */K.z(x,y,z,()=>{K.lathe([[r*.9,0],[r*.9,c]],5,b,{ink:o.ink??1,dome:0,cap:o.spent?1:0});if(!o.spent)K.lathe([[r*.9,c],[r*.3,len]],5,u,{ink:o.ink??1,cap:0});});return K;}K.z(x,y,z,()=>{K.lathe(near?[[r*.7,0],[r*(o.rim||1.02),.0004],[r*(o.rim||1.02),r*.22],[r*.82,r*.30],[r*.82,r*.45],[r,r*.6],[r,o.neck?c*.72:c-.0008],...(o.neck?[[nk,c*.84]]:[]),[nk,c]]:[[r,0],[r,c]],N,b,{ink:o.ink??1});
    if(near)K.at(0,-.0001,0,()=>K.lathe([[r*.34,-.0003],[r*.34,.0006]],8,tkP('gold','#a8601c',.4),{ink:0}));const q=nk*.95,T=o.tip||'round';if(!o.spent)K.lathe(T==='point'?[[q,c-.002],[q,c+b1*.25],[q*.72,c+b1*.62],[q*.30,c+b1*.92],[q*.06,c+b1]]:T==='flat'?[[q,c-.002],[q,c+b1*.4],[q*.72,c+b1*.95],[q*.6,c+b1]]:[[q,c-.002],[q,c+b1*.35],[q*.86,c+b1*.65],[q*.52,c+b1*.92],[q*.1,c+b1]],N,u,{ink:o.ink??1});});return K;};
  /* a trigger guard: a bent strap from the front of the frame to the grip. p: [z,y] points, w wide, t thick */
  K.strapYZ=(p,w,t,m,o={})=>{K.tube(p.map(([z,y])=>[o.x||0,y,z]),()=>[w/2,t/2],n(10,4),m,{ref:[1,0,0],sq:3,n:near?p.length*4:p.length+1,...o});return K;};
  K.trig=(y,z,h,m,o={})=>{K.part(o.name||'trigger',{at:[0,y,z],rot:[1,0,0],...o.part},()=>K.strapYZ([[z+.001,y+.004],[z+.006,y-h*.28],[z+.004,y-h*.62],[z+.010,y-h]],o.w||.0095,.0052,m,{n:near?14:4}));return K;};
  K.home=()=>{cur=L.body.k;cn='body';};
  K.finish=()=>{const out=O.map(p=>({n:p.n,o:p.o,G:p.k.done()}));return{parts:out,pts,hs};};
  return K;}
/* ---- everything into one shape, each part with its own bone ---- */
const ATT=[['position',3,Float32Array],['normal',3,Float32Array],['aTc',4,Uint8Array,true],['aTm',4,Uint8Array,true],['aTu',2,Float32Array],['aTw',1,Float32Array]];
/* gunGeoSlice(id,near,ms): works on a shape for ms milliseconds → true when it's there. gunGeo(id,near) = at once (finishes what slices began) */
/* 'raven@dot,sup' = that gun with things screwed on (13zy-arms-3guns): the same pencil strokes as the gun itself */const bid=id=>{const i=id.indexOf('@');return i<0?id:id.slice(0,i);},defOf=id=>GUN.L[id]||GK.extra[id],seedOf=id=>{id=bid(id);return id.length*131+id.charCodeAt(0)+id.charCodeAt(id.length-1)*7;};
const JOBS=new Map();function gunGeoSlice(id,near,ms){const key=id+(near?'':'~');if(GK.geo.has(key))return true;let J=JOBS.get(key);const D=GUN.L[id]||GK.extra[id];if(!J||J.D!==D||J.mk!==D.make){const P={i:0,done:0,used:[],R:[],until:0};J={D,mk:D.make,P,K:gunKit(seedOf(id),near,P,SLIM[near?bid(id):bid(id)+'~'])};JOBS.set(key,J);}
  const P=J.P;P.until=performance.now()+ms;P.i=0;P.more=0;for(const R of P.R)R.i=0;J.K.home();J.D.make(J.K);if(P.more)return false;J.ok=1;if(ms<1e6){/* putting it together is a slice of its own */if(!J.wait){J.wait=1;return false;}}gunGeo(id,near);return true;}
function gunGeo(id,near){const key=id+(near?'':'~'),G0=GK.geo.get(key);if(G0)return G0;let J=JOBS.get(key);const D=GUN.L[id]||GK.extra[id];if(!J||J.mk!==D.make){J={K:gunKit(seedOf(id),near,null,SLIM[near?bid(id):bid(id)+'~'])};D.make(J.K);}else if(!J.ok){gunGeoSlice(id,near,1e9);return GK.geo.get(key);}JOBS.delete(key);const R=J.K.finish();let B=0;const parts=[],by={};
  for(const p of R.parts){const q={n:p.n,o:p.o,i:B++,at:p.o.at||[0,0,0],on:p.n==='body'?null:p.o.on||'body',mv:p.o.mv,rot:p.o.rot};parts.push(q);by[p.n]=q;if(p.o.flex)q.tip=B++;}
  const join=(list,att)=>{let nv=0,ni=0;for(const[g]of list){nv+=g.attributes.position.count;ni+=g.index.count;}const g=new THREE.BufferGeometry(),ix=nv>65535?new Uint32Array(ni):new Uint16Array(ni),si=new Uint8Array(nv*4),sw=new Uint8Array(nv*4),A=att.map(([n,k,T])=>new T(nv*k));let v=0,i=0;
    for(const[s,q]of list){const c=s.attributes.position.count,P=s.attributes.position.array;att.forEach(([n],a)=>A[a].set(s.attributes[n].array,v*att[a][1]));for(let j=0;j<s.index.count;j++)ix[i++]=s.index.array[j]+v;for(let j=0;j<c;j++){let w=0;if(q.tip)w=Math.round(255*ss(q.o.flex[0],q.o.flex[1],P[j*3+2]));si[(v+j)*4]=q.i;si[(v+j)*4+1]=q.tip||0;sw[(v+j)*4]=255-w;sw[(v+j)*4+1]=w;}v+=c;}
    att.forEach(([n,k,T,nm],a)=>g.setAttribute(n,new THREE.BufferAttribute(A[a],k,!!nm)));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4,true));g.setIndex(new THREE.BufferAttribute(ix,1));g.computeBoundingSphere();g.computeBoundingBox();return g;};
  const g=join(R.parts.map((p,i)=>[p.G.g,parts[i]]),ATT),k=join(R.parts.map((p,i)=>[p.G.k,parts[i]]).filter(([s])=>s.index.count),ATT.slice(0,2));for(const p of R.parts){p.G.g.dispose();p.G.k.dispose();}
  const out={id,near,g,k,parts,by,nb:B,pts:R.pts,hs:R.hs,tris:g.index.count/3};GK.geo.set(key,out);return out;}
/* ---- materials: the tools' own (13zx-tools), once for shapes with bones ---- */
const INKV=`uniform float uW;varying vec3 vP;
#include <common>
#include <skinning_pars_vertex>
void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
transformed+=normalize(objectNormal+vec3(1e-6))*uW*step(1e-4,length((modelMatrix*vec4(transformed,1.)).xyz-(modelMatrix*vec4(transformed+objectNormal,1.)).xyz));
gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);}`;
GK.mats=()=>{if(GK.mat)return GK;const b=tkMat(0),m=GK.mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0});m.envMapIntensity=.35;m.userData.envSet=1;m.userData.tk=1;m.onBeforeCompile=b.onBeforeCompile;m.customProgramCacheKey=()=>b.customProgramCacheKey()+'g';
  GK.inks={};GK.inkOf=w=>GK.inks[w]||(GK.inks[w]=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uW:{value:w}},vertexShader:INKV,fragmentShader:'void main(){gl_FragColor=vec4(.075,.055,.045,1.);}'}));return GK;};
/* the same shape as it lies there: without what only shows while loading (a clip, a new shell); shares all numbers but the list of triangles */
const gunLie=G=>{if(G.lie)return G.lie;const DD=defOf(G.id),mag=DD&&DD.mag||99,hid=new Set();for(const q of G.parts)if(q.o.show&&!q.o.show(mag,{n:mag,mag,t:0,rest:1,D:DD||{mag}})){hid.add(q.i);if(q.tip)hid.add(q.tip);}if(!hid.size)return G.lie=G;
  const cut=g=>{const o=new THREE.BufferGeometry(),ix=g.index.array,si=g.attributes.skinIndex.array,r=[];for(const n in g.attributes)o.setAttribute(n,g.attributes[n]);for(let i=0;i<ix.length;i+=3)if(!hid.has(si[ix[i]*4]))r.push(ix[i],ix[i+1],ix[i+2]);o.setIndex(new THREE.BufferAttribute(ix.length&&ix instanceof Uint32Array?new Uint32Array(r):new Uint16Array(r),1));o.boundingSphere=g.boundingSphere;o.boundingBox=g.boundingBox;return o;};return G.lie={g:cut(G.g),k:cut(G.k)};};
/* a gun to look at or to hold. skinned: its parts can move (userData.set). ink = how thick its line is, metres of the gun */
function gunModel(id,near=true,skinned=true,ink=.0024){const G=gunGeo(id,near),M=GK.mats(),g=new THREE.Group(),u=g.userData;u.G=G;u.id=id;
  if(!skinned){const L=gunLie(G);const m=new THREE.Mesh(L.g,tkMat(0));m.castShadow=true;g.add(m);if(ink){const k=new THREE.Mesh(L.k,M.inkOf(ink));k.userData.ink=1;g.add(k);}return g;}
  const m=new THREE.SkinnedMesh(G.g,M.mat),bones=[];m.castShadow=true;const P=u.P={};
  for(const q of G.parts){const b=new THREE.Bone();b.name=q.n;bones[q.i]=b;P[q.n]={b,q,at:new THREE.Vector3(...q.at),v:0,off:false};if(q.tip){const t=new THREE.Bone();t.position.set(0,0,0);b.add(t);bones[q.tip]=t;P[q.n].tip=t;}}
  for(const q of G.parts){const p=P[q.n],o=q.on&&P[q.on];(o?o.b:m).add(p.b);p.rest=p.at.clone();if(o)p.rest.sub(o.at);p.b.position.copy(p.rest);}
  const inv=bones.map(()=>null);for(const q of G.parts){inv[q.i]=new THREE.Matrix4().makeTranslation(-q.at[0],-q.at[1],-q.at[2]);if(q.tip)inv[q.tip]=inv[q.i].clone();}
  const sk=new THREE.Skeleton(bones,inv);m.bind(sk,new THREE.Matrix4());g.add(m);let k=null;if(ink){k=new THREE.SkinnedMesh(G.k,M.inkOf(ink));k.bind(sk,new THREE.Matrix4());k.userData.ink=1;g.add(k);}
  for(const x of[m,k])if(x){x.frustumCulled=false;x.raycast=()=>{};}u.m=m;u.k=k;u.sk=sk;return g;}
/* put a part where a track says: a number along mv or round rot, six numbers free, 'off' hidden */
const _e=new THREE.Euler(),_ax=V();
function gunPart(g,n,v,k=1){const p=g.userData.P[n];if(!p)return;const b=p.b,q=p.q;if(v==='off'){b.scale.setScalar(1e-6);return;}b.scale.setScalar(k);
  if(typeof v==='number'){if(q.rot){b.position.copy(p.rest);b.quaternion.setFromAxisAngle(_ax.set(...q.rot).normalize(),v*PI/180);}else{const m=q.mv||[0,0,-1];b.position.set(p.rest.x+m[0]*v,p.rest.y+m[1]*v,p.rest.z+m[2]*v);b.quaternion.identity();}}
  else{b.position.set(p.rest.x+v[0],p.rest.y+v[1],p.rest.z+v[2]);b.quaternion.setFromEuler(_e.set((v[3]||0)*PI/180,(v[4]||0)*PI/180,(v[5]||0)*PI/180,'YXZ'));}}
/* a point of the gun, in the gun's own space, wherever its part is now. (bones are worked out by hand: no matrices of the scene needed) */
const _pm=new THREE.Matrix4(),_pm2=new THREE.Matrix4();
function partM(g,n,out){const P=g.userData.P;out.identity();for(let p=P[n];p;p=p.q.on&&P[p.q.on]){_pm2.compose(p.b.position,p.b.quaternion,p.b.scale);out.premultiply(_pm2);}return out;}
function gunPoint(g,name,out){const pt=g.userData.G.pts[name];if(!pt)return null;const a=g.userData.P[pt.p];out.set(pt.v[0]-a.at.x,pt.v[1]-a.at.y,pt.v[2]-a.at.z);return out.applyMatrix4(partM(g,pt.p,_pm));}
/* everything that shows only with so many rounds left */
GUN.showAll=(g,n=(defOf(g.userData.G.id)||{}).mag||99)=>{for(const q of g.userData.G.parts)if(q.o.show)gunPart(g,q.n,q.o.show(n,{n,mag:n,t:0,rest:1})?0:'off');};
Object.assign(window,{gunKit,gunGeo,gunGeoSlice,gunModel,gunPart,partM,gunPoint});GK.extra={};

/* ================= the hands ================= one glove, worked out once as a smooth skin round palm, three fingers, thumb and a rolled cuff; its fingers bend about their joints (each corner knows its joint and how far past it) */
const FX=[.0325,0,-.0325],FL=[.030,.026,.021],FR=.0162,KY=.034,KZ=-.002,TB=[.034,-.026,.008],TD=[.70,.66,.27],TL=[.036,.030],TR=.0178,CUFF=-.070;
const td=(()=>{const l=Math.hypot(...TD);return TD.map(x=>x/l);})(),LV=8;
/* what bends: 0-2 first finger (nearest the thumb), 3-5, 6-8, then the thumb: 9 root, 10 its middle */
const JR=[];for(let f=0;f<3;f++){let y=KY;for(let j=0;j<3;j++){JR.push([FX[f],y,KZ]);y+=FL[j];}}JR.push(TB,[TB[0]+td[0]*TL[0],TB[1]+td[1]*TL[0],TB[2]+td[2]*TL[0]]);
const cap=(p,a,b,r0,r1)=>{const x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2],X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],h=cl((x*X+y*Y+z*Z)/(X*X+Y*Y+Z*Z),0,1);return Math.hypot(x-X*h,y-Y*h,z-Z*h)-(r0+(r1-r0)*h);},smin=(a,b,k)=>{const h=Math.max(0,k-Math.abs(a-b))/k;return Math.min(a,b)-h*h*k*.25;};
const FT=FL[0]+FL[1]+FL[2],tEnd=[TB[0]+td[0]*(TL[0]+TL[1]),TB[1]+td[1]*(TL[0]+TL[1]),TB[2]+td[2]*(TL[0]+TL[1])];
const dFing=(p,f)=>cap(p,[FX[f],KY-.012,KZ],[FX[f]*(1+.0),KY+FT-.004,KZ],FR,FR*1.04+(f===1?.0006:0)),dThumb=p=>cap(p,[TB[0]-td[0]*.012,TB[1]-td[1]*.012,TB[2]],tEnd,TR*.98,TR*1.06);
const dPalm=p=>{/* a soft pillow, fuller at the back */const x=Math.abs(p[0])-.0290,y=Math.abs(p[1]+.010)-.0290,z=Math.abs(p[2]+.0035)-.0070,q=Math.hypot(Math.max(x,0),Math.max(y,0),Math.max(z,0))+Math.min(Math.max(x,y,z),0);return q-.0205;};
const dCuff=p=>{const h=Math.hypot(p[0]*.94,p[2]+.002)-.0300,y=p[1]-CUFF;return Math.hypot(Math.max(Math.abs(h)-.0035,0),Math.max(Math.abs(y)-.0045,0))-.0105;},dWrist=p=>cap(p,[0,-.030,-.002],[0,CUFF,-.002],.0285,.0290);
const dHand=p=>{let d=smin(dPalm(p),dWrist(p),.016);let f=1e9;for(let i=0;i<3;i++)f=smin(f,dFing(p,i),.0035);d=smin(d,f,.010);d=smin(d,dThumb(p),.013);return smin(d,dCuff(p),.0045);};
let HG=null,HGJ=null;/* 100 ms of work: handWarm(ms) does it in slices beforehand → true when it's there */
const handWarm=ms=>{if(HG)return true;const J=HGJ||(HGJ=handGeo(.0046)),t=performance.now()+ms;for(;;){const q=J.next();if(q.done){HG=q.value;HGJ=null;return true;}if(performance.now()>t)return false;}};
function* handGeo(st){/* surface nets */const lo=[-.066,-.0890,-.054],hi=[.108,.1345,.056],n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/st)+1),D=new Float32Array(n[0]*n[1]*n[2]),id=(i,j,k)=>i+n[0]*(j+n[1]*k),p=[0,0,0];
  for(let k=0;k<n[2];k++,yield)for(let j=0;j<n[1];j++)for(let i=0;i<n[0];i++){p[0]=lo[0]+i*st;p[1]=lo[1]+j*st;p[2]=lo[2]+k*st;D[id(i,j,k)]=dHand(p);}
  const vi=new Int32Array(D.length).fill(-1),P=[],I=[];for(let k=0;k<n[2]-1;k++,yield)for(let j=0;j<n[1]-1;j++)for(let i=0;i<n[0]-1;i++){let c=0,X=0,Y=0,Z=0;const q=(a,b,ca,cb)=>{const da=D[id(i+ca[0],j+ca[1],k+ca[2])],db=D[id(i+cb[0],j+cb[1],k+cb[2])];if(da<0!==db<0){const t=da/(da-db);X+=ca[0]+(cb[0]-ca[0])*t;Y+=ca[1]+(cb[1]-ca[1])*t;Z+=ca[2]+(cb[2]-ca[2])*t;c++;}};
      for(let a=0;a<2;a++)for(let b=0;b<2;b++){q(0,0,[0,a,b],[1,a,b]);q(0,0,[a,0,b],[a,1,b]);q(0,0,[a,b,0],[a,b,1]);}if(c){vi[id(i,j,k)]=P.length/3;P.push(lo[0]+(i+X/c)*st,lo[1]+(j+Y/c)*st,lo[2]+(k+Z/c)*st);}}
  const qd=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c);};
  for(let k=1;k<n[2]-1;k++)for(let j=1;j<n[1]-1;j++)for(let i=1;i<n[0]-1;i++){const d=D[id(i,j,k)]<0;if(d!==D[id(i+1,j,k)]<0)qd(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],d);if(d!==D[id(i,j+1,k)]<0)qd(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],d);if(d!==D[id(i,j,k+1)]<0)qd(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],d);}
  const N=P.length/3,pos=new Float32Array(P),nor=new Float32Array(P.length),jn=new Uint8Array(N),e=.0008,g=[0,0,0];
  for(let v=0;v<N;v++){if(v%60===59)yield;for(let it=0;it<3;it++){for(let d=0;d<3;d++)p[d]=pos[v*3+d];const d0=dHand(p);for(let d=0;d<3;d++){p[d]+=e;const a=dHand(p);p[d]-=2*e;const b=dHand(p);p[d]+=e;g[d]=(a-b)/(2*e);}const l=g[0]*g[0]+g[1]*g[1]+g[2]*g[2]||1;if(it<2)for(let d=0;d<3;d++)pos[v*3+d]-=g[d]*d0/l;}
    const l=Math.hypot(...g)||1;for(let d=0;d<3;d++)nor[v*3+d]=g[d]/l;
    /* which joint, how far past it */const x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2];p[0]=x;p[1]=y;p[2]=z;let f=x>FX[0]/2?0:x>FX[2]/2?1:2;const df=dFing(p,f),dt=dThumb(p);let J=0,W=0;
    if(dt<df&&dt<.010&&!(y>KY+.004)){const t=(x-TB[0])*td[0]+(y-TB[1])*td[1]+(z-TB[2])*td[2],m=1-ss(.002,.012,dt);if(t>TL[0]-.012){J=10;W=ss(TL[0]-.012,TL[0]+.012,t);}else{J=9;W=ss(-.014,.012,t)*m;}}
    else if(y>KY-.016){const t=y-KY,m=1-ss(.001,.012,df);J=f*3;if(t<FL[0]-.0115)W=ss(-.013,.012,t)*m;else if(t<FL[0]+FL[1]-.010){J++;W=ss(FL[0]-.0115,FL[0]+.0115,t);}else{J+=2;W=ss(FL[0]+FL[1]-.010,FL[0]+FL[1]+.010,t);}}
    jn[v]=J*(LV+1)+Math.round(W*LV);}
  return{pos,nor,jn,ix:N>65535?new Uint32Array(I):new Uint16Array(I),N};}
/* the row of numbers a hand is: first finger curl at the knuckle, middle, tip, spread; second; third; thumb: across, out, roll, bend; where the thing it holds is (x,y,z) */
const HN=['a1','a2','a3','as','b1','b2','b3','bs','c1','c2','c3','cs','to','ta','tr','tb','x','y','z'],HK=HN.length;
const hv=(a,b,c,t,at)=>Float32Array.from([...a,...b,...c,...t,...at]);
const PF=.0165;/* the palm's face */
const HANDS={open:hv([12,16,10,9],[8,14,10,0],[12,18,12,-9],[-8,8,0,10],[0,.0,PF]),flat:hv([4,3,2,3],[2,3,2,0],[4,3,2,-3],[4,-14,0,4],[0,.012,PF]),fist:hv([82,92,58,0],[84,92,58,0],[84,92,58,0],[62,-34,0,42],[0,.02,PF+.012]),
 palm:hv([26,18,12,5],[24,18,12,0],[26,18,12,-5],[14,-2,0,14],[0,.006,PF+.001]),two:hv([46,74,40,-3],[48,74,40,3],[80,92,58,0],[50,-24,0,30],[.016,.052,.030]),thumb:hv([80,92,58,0],[82,92,58,0],[84,92,58,0],[-14,-10,0,-8],[.066,.012,.022]),
 pinch:hv([50,40,16,-4],[58,48,24,0],[64,56,30,0],[58,-6,0,16],[.020,.062,.048])};
/* the fingers closed on a bar r thick lying along x in the palm: each joint turns until its piece of finger touches */
const HGR=new Map();function handGrip(r,kind='grip'){const key=kind+Math.round(r*2000),c0=HGR.get(key);if(c0)return c0;r=Math.max(.006,r);const cy=KY-.021,cz=PF+r-.0015,R=r+FR*.93,out=[];let y=KY,z=KZ,th=0;for(let j=0;j<3;j++){const dy=cy-y,dz=cz-z,D=Math.hypot(dy,dz),dir=(Math.atan2(dz,dy)+2*PI)%(2*PI),a=Math.asin(cl(R/Math.max(D,1e-4),0,1)),want=(dir-a)*180/PI;/* angle from +y towards +z */let c=cl(want-th,j?6:0,j===0?96:104);th+=c;out.push(c);y+=C(th*PI/180)*FL[j];z+=S(th*PI/180)*FL[j];}
  const t=cl((r-.012)/.02,0,1),h=hv([...out,0],[...out,0],[...out,0],[66-30*t,-22+12*t,0,34-14*t],[-.004,cy,cz]);
  if(kind==='trigger'){h[0]=30;h[1]=44;h[2]=22;h[3]=2;}HGR.set(key,h);return h;}
/* ---- posing: the bones' turns, a table of in-between steps for each joint, then every corner ---- */
const qa=[...Array(11)].map(()=>new THREE.Quaternion()),pj=[...Array(11)].map(V),X1=new THREE.Vector3(1,0,0),Z1=new THREE.Vector3(0,0,1),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_v=V(),TMAT=new Float32Array(11*(LV+1)*12),_id=new THREE.Quaternion(),tdv=new THREE.Vector3(...td),tfl=new THREE.Vector3().crossVectors(tdv,new THREE.Vector3(-.60,.30,.74)).normalize(),D2=PI/180;
function handPose(H,v){const G=H.G,own=H.v;let same=H.ok;if(same)for(let i=0;i<16;i++)if(Math.abs(own[i]-v[i])>.05){same=false;break;}if(same)return;for(let i=0;i<HK;i++)own[i]=v[i];H.ok=true;
  for(let j=0;j<11;j++){const f=Math.floor(j/3),k=j%3,par=j===9?-1:j===10?9:k?j-1:-1,Q=qa[j],pq=par<0?_id:qa[par];
    if(j<9){Q.setFromAxisAngle(X1,v[f*4+k]*D2);if(!k)Q.premultiply(_q2.setFromAxisAngle(Z1,-v[f*4+3]*D2));}else if(j===9){/* across the palm, out from it, rolled about itself */Q.setFromAxisAngle(tfl,v[12]*D2);Q.premultiply(_q2.setFromAxisAngle(Z1,-v[13]*D2));Q.multiply(_q2.setFromAxisAngle(tdv,v[14]*D2));}else Q.setFromAxisAngle(tfl,v[15]*D2);
    Q.premultiply(pq);const r=JR[j];if(par<0)pj[j].set(...r);else{const o=JR[par];pj[j].set(r[0]-o[0],r[1]-o[1],r[2]-o[2]).applyQuaternion(pq).add(pj[par]);}
    for(let l=0;l<=LV;l++){_q.copy(pq).slerp(Q,l/LV);const x=_q.x,y=_q.y,z=_q.z,w=_q.w,o=(j*(LV+1)+l)*12,M=TMAT;M[o]=1-2*(y*y+z*z);M[o+1]=2*(x*y-w*z);M[o+2]=2*(x*z+w*y);M[o+4]=2*(x*y+w*z);M[o+5]=1-2*(x*x+z*z);M[o+6]=2*(y*z-w*x);M[o+8]=2*(x*z-w*y);M[o+9]=2*(y*z+w*x);M[o+10]=1-2*(x*x+y*y);const p=pj[j];for(let d=0;d<3;d++)M[o+d*4+3]=[p.x,p.y,p.z][d]-(M[o+d*4]*r[0]+M[o+d*4+1]*r[1]+M[o+d*4+2]*r[2]);}}
  const s=H.left?-1:1,P=H.geo.attributes.position.array,N=H.geo.attributes.normal.array,p0=G.pos,n0=G.nor,J=G.jn,M=TMAT;for(let i=0,k=0;i<G.N;i++,k+=3){const o=J[i]*12,x=p0[k],y=p0[k+1],z=p0[k+2],a=n0[k],b=n0[k+1],c=n0[k+2];P[k]=s*(M[o]*x+M[o+1]*y+M[o+2]*z+M[o+3]);P[k+1]=M[o+4]*x+M[o+5]*y+M[o+6]*z+M[o+7];P[k+2]=M[o+8]*x+M[o+9]*y+M[o+10]*z+M[o+11];N[k]=s*(M[o]*a+M[o+1]*b+M[o+2]*c);N[k+1]=M[o+4]*a+M[o+5]*b+M[o+6]*c;N[k+2]=M[o+8]*a+M[o+9]*b+M[o+10]*c;}
  H.geo.attributes.position.needsUpdate=H.geo.attributes.normal.needsUpdate=true;}
/* three ink strokes on the back of the glove */
let DART=null;const darts=()=>{if(DART)return DART;const L=[];for(const f of[0,1,2]){const q=new THREE.SphereGeometry(1,8,6).toNonIndexed();q.scale(.0021,.0145,.0026);q.rotateZ(-FX[f]*3.2);q.translate(FX[f]*.62,.002,-.0312+Math.abs(FX[f])*.05);L.push(q);}return DART=mergeGeometries(L);};
/* first person: flat white with a soft cel shadow, the pen line round it, and in the folds */
const HMV=`varying vec3 vN,vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`,HMF=`uniform vec3 uCol;varying vec3 vN,vV;void main(){vec3 n=normalize(vN);float f=abs(dot(n,normalize(vV))),l=dot(n,normalize(vec3(.35,.80,.45)));vec3 c=mix(uCol*vec3(.74,.76,.84),uCol,smoothstep(-.20,-.12,l));gl_FragColor=vec4(mix(vec3(.082,.063,.051),c,smoothstep(.12,.20,f)),1.);}`;
let HFP=null,HTP=null;
const handMats=fp_=>{if(fp_)return HFP||(HFP={m:new THREE.ShaderMaterial({uniforms:{uCol:{value:new THREE.Color('#fffdf3').convertLinearToSRGB()}},vertexShader:HMV,fragmentShader:HMF,side:THREE.DoubleSide}),d:new THREE.MeshBasicMaterial({color:0x15100d,toneMapped:false})});
  return HTP||(HTP={m:new THREE.MeshStandardMaterial({color:0xf4f0ea,roughness:.6,metalness:0,envMapIntensity:.3,side:THREE.DoubleSide}),d:new THREE.MeshBasicMaterial({color:0x15100d})});};
function gunHand(left,fp_){if(!HG)handWarm(1e9);const g=new THREE.Group(),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(HG.N*3),3).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(HG.N*3),3).setUsage(THREE.DynamicDrawUsage));let ix=HG.ix;if(left){ix=ix.slice();for(let i=0;i<ix.length;i+=3){const a=ix[i];ix[i]=ix[i+1];ix[i+1]=a;}}geo.setIndex(new THREE.BufferAttribute(ix,1));geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.02,0),.16);geo.userData.rest=HG.pos;geo.userData.wr=[[0,-.085,0,.02]];/* (gloves in first person, 13zy-cl-1fp) */
  const M=handMats(fp_),m=new THREE.Mesh(geo,M.m),k=new THREE.Mesh(geo,GK.mats().inkOf(.0026)),d=new THREE.Mesh(darts(),M.d);if(left)d.scale.x=-1;k.userData.ink=1;m.castShadow=!fp_;for(const o of[m,k,d]){o.frustumCulled=false;o.raycast=()=>{};}g.add(m,k,d);const H={g,geo,G:HG,left,v:new Float32Array(HK),ok:false,cur:new Float32Array(HK)};H.set=v=>handPose(H,v);H.set(HANDS.open);return H;}
/* put a hand so that what it holds is at p (thumb side u, fingers f), in the space its group lives in */
const _X=V(),_Y=V(),_Z=V(),_M=new THREE.Matrix4();
function handAt(H,p,u,f,v){const s=H.left?-1:1;_Y.copy(f).normalize();_X.copy(u).addScaledVector(_Y,-u.dot(_Y)).normalize().multiplyScalar(s);_Z.crossVectors(_X,_Y);H.g.quaternion.setFromRotationMatrix(_M.makeBasis(_X,_Y,_Z));H.g.position.set(-s*v[16],-v[17],-v[18]).applyQuaternion(H.g.quaternion).add(p);}
Object.assign(window,{handWarm,HANDS,HN,handGrip,gunHand,handAt,HAND_CUFF:CUFF});
}
