/* ---------- the Builder's district in the Corner Store's city (13c3 to 13c9; plan: tools/worlds/store/PLAN.md) ----------
   The triangle between three avenues straight across from the car park: plots you buy one by one, the streets between them, the site hut, the Landmark's foundation.
   Its own metres: x to the right, z towards the car park, 0,0 in the middle of the triangle (NCB_C). ncbD(x,z) → direction, ncbXZ(d) → [x,z], ncbFr(x,z,yaw) → a frame there for the kit.
   NCB_PLOTS: the plots {id, w, h in tiles, x, z their middle, price}. A bought one is a lot of the city: state.lots['ncb_'+id] = {…, owner:'you', ncb:id}; one that isn't bought yet is only a hoarding here.
   state.ncbV 1: this save has been made ready (ncbPlace: takes the unsold old lots in the triangle away; the lot somebody already owned there stays as it is and counts as a plot).
   storeOwn(id): may he build on this lot. What belongs to the player (ncbS()) is in PW.S('store'); buildings are in the city's save.
   Shapes: ncbPart(id, f, on) = one mesh of the kit (13n1), bent onto the planet, made a little a frame (ncbWork) and shown while on() says so. ncbBox = what you bump into. */
var NCB={on:false,st:null,q:[],parts:new Map(),box:[],lamps:[],t:0,sec:0,jobs:[]};
const NCB_C=new V3(.25,-.25,.935).normalize(),NCB_Z=(()=>{const z=new V3(-1,0,0);return z.addScaledVector(NCB_C,-z.dot(NCB_C)).normalize();})(),NCB_X=new V3().crossVectors(NCB_C,NCB_Z).normalize(),NCB_R=STORE_SIZE/2;
const NCB_PLOTS=[
  {id:'a',n:1,w:6,h:5,x:23,z:20.8,price:150,flat:1},
  {id:'b',n:2,w:5,h:5,x:22,z:-1,price:900},
  {id:'c',n:3,w:8,h:8,x:5,z:18,price:2200},
  {id:'d',n:4,w:8,h:8,x:4,z:-4,price:2800},
  {id:'e',n:5,w:6,h:6,x:2,z:-24,price:3400},
  {id:'f',n:6,w:9,h:8,x:-18,z:-4,price:5200},
  {id:'g',n:7,w:9,h:8,x:-18,z:-26,price:7500},
  {id:'h',n:8,w:7,h:6,x:-19,z:-45,price:9500}],NCB_PL={};for(const p of NCB_PLOTS)NCB_PL[p.id]=p;
/* streets: [x0, z0, x1, z1] */
const NCB_ST=[[-9,4.4,42,9.6],[-30,-17.6,20,-12.4],[-28,-38.6,2,-34.4],[-9,-46,-4,29],[12.4,-12.4,16.6,16]];
const NCB_HUT=[15,21.6],NCB_LM=[41,17];
function ncbD(x,z,o=new V3()){const l=Math.hypot(x,z);if(l<1e-6)return o.copy(NCB_C);const a=l/NCB_R,s=Math.sin(a)/l;return o.copy(NCB_C).multiplyScalar(Math.cos(a)).addScaledVector(NCB_X,x*s).addScaledVector(NCB_Z,z*s);}
function ncbXZ(d){const c=Math.max(-1,Math.min(1,d.dot(NCB_C))),a=Math.acos(c),x=d.dot(NCB_X),z=d.dot(NCB_Z),l=Math.hypot(x,z);if(l<1e-9)return[0,0];return[x/l*a*NCB_R,z/l*a*NCB_R];}
function ncbFr(x,z,yaw=0){const o=ncbD(x,z),a=ncbD(x,z+.5).sub(o),zz=a.addScaledVector(o,-a.dot(o)).normalize(),xx=new V3().crossVectors(o,zz).normalize(),c=Math.cos(yaw),s=Math.sin(yaw);return{o,x:xx.clone().multiplyScalar(c).addScaledVector(zz,-s),z:zz.clone().multiplyScalar(c).addScaledVector(xx,s)};}
/* a point y metres up */
const ncbP=(x,z,y=0,o)=>ncbD(x,z,o).multiplyScalar(NCB_R+y);
const ncbHere=()=>storeHere()&&!!state.ncbV,ncbLot=id=>'ncb_'+id,ncbOwned=id=>!!(state.lots&&state.lots[ncbLot(id)]);
const storeOwn=id=>!!id&&state.lots[id]?.owner==='you';
/* ---- what's saved for the player ---- */
function ncbS(){let S=null;try{if(typeof PW!=='undefined'&&PW.S)S=PW.S('store');}catch(e){}if(!S)S=profile.ncbS=profile.ncbS||{};
  const D=S.ncb=S.ncb||{};D.u=D.u||{};D.nid=D.nid||1;D.sv=D.sv||{};D.lm=D.lm||[];D.done=D.done||[];return D;}
function ncbSave(){try{if(typeof PW!=='undefined'&&PW.save){PW.save();return;}}catch(e){}clearTimeout(NCB.svT);NCB.svT=setTimeout(saveProfile,1500);}
/* money in or out. Undo must not take back what has been earned since: the snapshots move along */
function ncbPay(n,why){if(!n)return true;if(n<0&&!crFree()&&state.credits<-n){toast(`Not enough credits · this costs ₵${fmt(-n)}`);return false;}
  if(!(crFree()&&n<0)){state.credits+=n;for(const S of[undoStack,redoStack])for(let i=0;i<S.length;i++)S[i]=S[i].replace(/"credits":(-?\d+)\}$/,(m,v)=>`"credits":${Math.max(0,+v+n)}}`);$('credits').textContent=crFree()?'₵ ∞':'₵ '+fmt(state.credits);}
  return true;}
/* ---- ready for the first time ---- */
const NCB_IN=(x,z)=>x>-31&&z<29.5&&(x-(-22))*91-(z+64)*84<0;/* inside the triangle: left avenue, front avenue, slanting avenue */
function ncbPlace(st){if(st.ncbV)return st;const mine=[];
  for(const[k,L]of Object.entries(st.lots)){const c=new V3(...L.c).normalize();if(c.dot(NCB_C)<Math.cos(95/NCB_R))continue;const[x,z]=ncbXZ(c);if(!NCB_IN(x,z))continue;if(L.owner){mine.push({k,x,z,r:Math.hypot(L.w,L.h)});continue;}delete st.lots[k];for(const[ik,it]of Object.entries(st.items))if(it.type==='csale'&&it.sale===k)delete st.items[ik];}
  /* a lot bought before there was a district: the plots it lies on are left out, and the first one moves to a free place */
  const hit=(x,z,w,h,m)=>Math.hypot(m.x-x,m.z-z)<m.r+Math.hypot(w,h)+1,no=[],at={};for(const p of NCB_PLOTS)if(mine.some(m=>hit(p.x,p.z,p.w,p.h,m)))no.push(p.id);
  if(no.includes('a')){const f=NCB_PLOTS.find(p=>!no.includes(p.id)&&p.w>=6&&p.id!=='a');if(f){at.a=[f.x,f.z];no.splice(no.indexOf('a'),1);no.push(f.id);}}
  if(mine.some(m=>Math.hypot(m.x-NCB_LM[0],m.z-NCB_LM[1])<m.r+7.5))at.lm=[15,-14.5];
  st.ncb={no,at,old:mine.map(m=>m.k)};st.ncbV=1;return st;}
const ncbPlots=()=>{const N=state.ncb||{};return NCB_PLOTS.filter(p=>!(N.no||[]).includes(p.id)).map(p=>N.at&&N.at[p.id]?{...p,x:N.at[p.id][0],z:N.at[p.id][1]}:p);};
const ncbLM=()=>state.ncb&&state.ncb.at&&state.ncb.at.lm||NCB_LM;
/* every lot of the city that counts as the district: the plots and the old lot in it */
const ncbLots=()=>Object.keys(state.lots||{}).filter(k=>state.lots[k].owner==='you'&&(state.lots[k].ncb||(state.ncb&&(state.ncb.old||[]).includes(k))));
{const s0=storeState;storeState=function(...a){let old=null;try{const o=STORE.get(SKEY);if(o&&o.ncbV&&!(o.storeV>=7))old=o;}catch(e){}
  const st=s0(...a);if(!st)return st;if(!st.ncbV){ncbPlace(st);
    /* the city was made anew: his plots and what he has built for others come along */if(old){for(const[k,L]of Object.entries(old.lots||{}))if((L.ncb||L.com)&&!st.lots[k])storeKeepLot(st,old,k);st.ncb=old.ncb;}
    try{STORE.set(SKEY,st);}catch(e){}}return st;};}
/* ---- buying a plot ---- */
const NCB_FULL=()=>{const r=ncbRank();return r>=9?8:r>=7?7:r>=6?6:r>=5?5:r>=4?4:r>=3?3:2;};
function ncbRank(){try{if(typeof PW!=='undefined'&&PW.rank)return Math.max(1,PW.rank('store')||1);}catch(e){}return 1;}
const ncbLater=p=>p.id==='a'&&!crFree()&&state.credits<ncbPrice(p),ncbPrice=p=>Math.round(p.price*(ncbRank()>=8&&p.price>200?.85:1)/10)*10;
/* which rank opens a plot: the first two at once, then one a rank */
const NCB_PR={a:1,b:1,c:2,d:3,e:4,f:5,g:6,h:7};
function ncbLotRec(p){const F=ncbFr(p.x,p.z);return{c:F.o.toArray(),ex:F.x.toArray(),w:p.w,h:p.h,price:p.price,owner:'you',ncb:p.id};}
function ncbBuy(id){const p=ncbPlots().find(q=>q.id===id);if(!p||ncbOwned(id))return false;if(ncbRank()<NCB_PR[id]&&!CREATIVE){toast(`Rank ${NCB_PR[id]} opens this plot`);return false;}
  /* the first plot can be paid later, out of the first grant (13c6) */if(ncbLater(p))ncbS().debt=ncbPrice(p);else if(!ncbPay(-ncbPrice(p)))return false;const k=ncbLot(id);storeBypass=true;try{state.lots[k]=ncbLotRec(p);if(p.flat){ncbFlat(k);ncbS().vp=null;/* what stands there now earns no grant (13c6) */}rebuild();commit();}finally{storeBypass=false;dnaNoUndo();storeLen=0;}
  try{xpGain(15);}catch(e){}ncbSfx('stamp');NCB.dirty=1;ncbBoxes();try{ncbOnBuy(p,k);}catch(e){console.error(e);}return true;}
var ncbOnBuy=()=>{},ncbSfx=()=>{};
/* the first plot's house: your flat on the left (bed, shower, toilet, something to cook on), an empty flat with its bathroom done on the right, a hall between them. What's missing in the second one lies in the storage */
function ncbFlat(lot){const w=6,h=5,W=(i,j,d,style='plank')=>{state.walls[wk(lot,i,j,d,0)]={lot,i,j,d,l:0,style,fr:1};},I=(type,gx,gy,rot=0,x={})=>{const r={lot,i:Math.floor(gx),j:Math.floor(gy),l:0,gx,gy,type,rot,...x};state.items[itemKeyFor(r)]=r;};
  const out='tudor';for(let i=0;i<w;i++){W(i,0,0,out);W(i,h-1,0,out);}for(let j=0;j<h-1;j++){W(0,j,1,out);W(w,j,1,out);}/* the last row is the front step */
  for(let j=0;j<h-1;j++)W(3,j,1);
  /* the bathrooms at the back */for(const i of[0,1])W(i,2-1,0);W(2,0,1);for(const i of[4,5])W(i,1,0);W(4,0,1);
  for(let i=0;i<w;i++)for(let j=0;j<h;j++){const b=j===0&&i!==2&&i!==3;state.floors[fk(lot,i,j,0)]={lot,i,j,l:0,style:j===h-1?'cobble':b?'fhexw':'oak'};}
  const D=(i,j,d,type)=>{state.doors[wk(lot,i,j,d,0)]={type};},N=(i,j,d,type)=>{state.windows[wk(lot,i,j,d,0)]={type};};
  D(2,h-1,0,'plankdoor');D(3,h-1,0,'plankdoor');D(1,1,0,'plankdoor');D(4,1,0,'plankdoor');
  for(const[i,j,d]of[[0,h-1,0],[5,h-1,0],[0,2,1],[w,2,1]])N(i,j,d,'widewin');
  I('toilet',.5,.42);I('shower',1.5,.5);I('sink',.42,1.55,1);I('bed',.65,3.1);I('stove',2.5,.5);I('clight',1.5,2.5);I('table',2.3,2.4,0);I('chair',2.3,3.1,2);
  I('toilet',5.5,.42);I('shower',4.5,.5);I('stove',3.5,.5);
  {const r={type:'roof',lot,l:1,gx:3,gy:2,rot:1,rw:4,rd:6,shape:'gable',mat:'scale',i:3,j:2},D=roofDims(r);r.ht=D.ht;r.cv=D.cv;r.ov=D.ov;state.items[itemKeyFor(r)]=r;}
  const st=state.storage;for(const[k,n]of[['bed',1],['clight',1],['table',1],['chair',2],['nplant',1],['painting',1]])st[k]=(st[k]||0)+n;state.ncb=state.ncb||{};state.ncb.fr={...NCB_FREE};}
/* What came with the first plot is nobody's money (the owner's rule: nothing for free). state.ncb.fr = how many of each kind were given; it's in the world's state, so undo takes it back too. Whatever leaves you (sold, or left with a client)
   first counts as your own; only when fewer are left than were given was it one of those, and then it brings nothing. ncbGone(type) → how many given ones have just gone; ncbGone(type,1) = would the next one sold be one of them? Walls that were given carry fr:1. */
const NCB_FREE={bed:2,clight:2,table:2,chair:3,nplant:1,painting:1,toilet:2,shower:2,stove:2,sink:1,plankdoor:4,widewin:4};
function ncbGone(t,ask){const f=state&&state.ncb&&state.ncb.fr;if(!f||!f[t]||here()!=='store')return 0;const mine=k=>{const L=state.lots[k.split('|')[0]];return!L||L.owner==='you'&&!L.com;};let n=stored(t);for(const[k,r]of Object.entries(state.items))if(r.type===t&&(!r.lot||mine(r.lot)))n++;for(const G of[state.doors,state.windows])for(const[k,r]of Object.entries(G||{}))if(r.type===t&&mine(k))n++;if(ask)return n-1<f[t]?1:0;const d=Math.max(0,f[t]-n);f[t]-=d;return d;}
/* saves from before this rule */
function ncbFree(){if(!ncbOwned('a'))return;state.ncb=state.ncb||{};if(state.ncb.fr)return;state.ncb.fr={...NCB_FREE};for(const t in NCB_FREE)ncbGone(t);for(const w of Object.values(state.walls))if(w.lot==='ncb_a'&&(w.style===wlNow('tudor')||w.style===wlNow('plank'))&&!w.l)w.fr=1;}
{const w0=wallBack;wallBack=function(w){if(w.fr&&!w.bp)return;return w0(w);};}
/* ---- what you bump into: [x, z, half width, half depth, turn] in the district's metres ---- */
function ncbBoxes(){const B=[];if(!ncbHere())return NCB.box=B;for(const p of ncbPlots())if(!ncbOwned(p.id))B.push([p.x,p.z,p.w+.05,p.h+.05,0]);B.push([NCB_HUT[0],NCB_HUT[1]-.3,1.75,1.35,0]);for(const f of NCB.boxers||[])f(B);if(state.ncb&&(state.ncb.old||[]).length)for(let i=B.length;i-->0;)if(ncbOff(B[i][0],B[i][1],.4))B.splice(i,1);NCB.box=B;return B;}
NCB.boxers=[];
{const c0=cityPen;cityPen=function(d){const p=c0(d);if(!NCB.on||!NCB.box.length||d.dot(NCB_C)<.8)return p;const q=ncbXZ(d);let m=p;for(const b of NCB.box){let x=q[0]-b[0],z=q[1]-b[1];if(b[4]){const c=Math.cos(b[4]),s=Math.sin(b[4]),u=x*c-z*s;z=x*s+z*c;x=u;}x=Math.abs(x);z=Math.abs(z);const hw=b[2]+.25,hd=b[3]+.25;if(x<hw&&z<hd)m=Math.max(m,Math.min(hw-x,hd-z));}return m;};}
/* a lot somebody already owned here before there was a district keeps its ground: no street, kerb, tree or lamp of the district on it, and nothing to bump into. ncbOff(x,z,m) = is this within m metres of one */
const _ncO=new V3();function ncbOff(x,z,m=.2){const O=state&&state.ncb&&state.ncb.old;if(!O||!O.length)return false;ncbD(x,z,_ncO);return O.some(k=>{const F=LF.get(k);return!!F&&insideLot(F,_ncO,m);});}
function ncbSpare(K,id){if(!(state.ncb&&(state.ncb.old||[]).length)||!/^(ground|w-trees|w-lamps|w-neon1|w-tram)/.test(id))return;let deep=0;const at=K.at,box=K.box;K.at=function(x,y,z,...r){if(!deep&&ncbOff(x,z,.5))return;deep++;try{return at.call(K,x,y,z,...r);}finally{deep--;}};
  if(id==='ground')K.box=function(w,h,d,c,o={}){if(!deep&&o.x!=null&&ncbOff(o.x,o.z||0,.1))return;return box.apply(K,arguments);};}
/* ---- shapes ---- */
let _ncG=null;const ncbG=()=>{if(!_ncG){_ncG=new THREE.Group();_ncG.name='ncb';}return _ncG;};
/* f(K, C) draws; on(): shown or not; o.at [x,z] its origin (default 0,0), o.yaw, o.far metres from the camera it's drawn to */
function ncbPart(id,f,on=()=>true,o={}){NCB.parts.set(id,{id,f,on,o,m:null,at:o.at||[0,0]});if(NCB.on)NCB.q.push(id);}
function ncbMake(P){ncbDigits();const C=bolChunk({}),[x,z]=typeof P.at==='function'?P.at():P.at,F=ncbFr(x,z,typeof P.o.yaw==='function'?P.o.yaw():P.o.yaw||0),K=bkExt(atlBuild(0,0,0,0,(P.id.length*7+P.id.charCodeAt(0)*3+P.id.charCodeAt(P.id.length-1)),{frame:F,r0:NCB_R,buf:C.a,st:[],nosolid:1}),C);C.i=C.a;if(P.o.at&&/^[ws]-/.test(P.id)&&ncbOff(x,z,1.5)){P.m=new THREE.Group();return;}ncbSpare(K,P.id);P.f(K,C);const g=C.a.geo();if(!g){P.m=new THREE.Group();return;}
  const m=new THREE.Mesh(g,bkMat());m.raycast=()=>{};m.castShadow=!P.o.flat;m.receiveShadow=true;m.userData.lsw=LIT.sw;if(C.g.k){const q=new THREE.Mesh(C.g.geo(),bkGlass());q.renderOrder=2;q.raycast=()=>{};m.add(q);}m.matrixAutoUpdate=false;P.c=F.o.clone().multiplyScalar(NCB_R+2);P.r=g.boundingSphere?g.boundingSphere.radius:5;P.m=m;P.L=C.lamps;ncbG().add(m);}
function ncbRedo(id){const P=NCB.parts.get(id);if(!P)return;if(P.m){P.m.removeFromParent();P.m.traverse(o=>{if(o.isMesh)o.geometry.dispose();});P.m=null;}if(!NCB.q.includes(id))NCB.q.push(id);}
/* makes what's still missing, ms at a time; the shops round the corner of the planet can wait */
function ncbWork(ms){const t0=performance.now();while(NCB.q.length&&performance.now()-t0<ms){const P=NCB.parts.get(NCB.q[0]);if(P&&!P.m&&P.on()){try{ncbMake(P);}catch(e){console.error('ncb '+P.id,e);P.m=new THREE.Group();}}NCB.q.shift();}
  while(!NCB.q.length&&NCB.jobs.length&&performance.now()-t0<ms){const r=NCB.jobs[0].next();if(r.done)NCB.jobs.shift();}return!NCB.q.length;}
const _ncV=new V3();
function ncbShow(){const cp=camera.position;for(const P of NCB.parts.values()){const on=P.on();if(!P.m){if(on&&!NCB.q.includes(P.id))NCB.q.push(P.id);continue;}P.m.visible=on&&(!P.o.far||!P.c||P.c.distanceTo(cp)<P.o.far+P.r);}}
/* ground: a flat strip of pattern id, in pieces small enough to follow the planet */
function ncbStrip(K,x0,z0,x1,z1,y,id,st=2.4){if(st===2.4&&state.ncb&&(state.ncb.old||[]).length){/* round an old lot in small pieces, none on it */const nx=Math.ceil((x1-x0)/st),nz=Math.ceil((z1-z0)/st),X=i=>x0+(x1-x0)*i/nx,Z=j=>z0+(z1-z0)*j/nz;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)if(!ncbOff((X(i)+X(i+1))/2,(Z(j)+Z(j+1))/2,1.8))ncbStrip(K,X(i),Z(j),X(i+1),Z(j+1),y,id,2.5);else for(let a=0;a<12;a++)for(let b=0;b<12;b++){const u=X(i)+(X(i+1)-X(i))*a/12,v=Z(j)+(Z(j+1)-Z(j))*b/12,p=(X(i+1)-X(i))/12,q=(Z(j+1)-Z(j))/12;if(!ncbOff(u+p/2,v+q/2,.08))ncbStrip(K,u,v,u+p,v+q,y,id,2.5);}return;}
  const nx=Math.max(1,Math.ceil((x1-x0)/st)),nz=Math.max(1,Math.ceil((z1-z0)/st)),V=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)V.push(K.V(x0+(x1-x0)*i/nx,y,z0+(z1-z0)*j/nz,0,1,0,id));for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=V[j*(nx+1)+i],b=V[j*(nx+1)+i+1],c=V[(j+1)*(nx+1)+i],d=V[(j+1)*(nx+1)+i+1];K.T3(a,c,b);K.T3(b,c,d);}}
