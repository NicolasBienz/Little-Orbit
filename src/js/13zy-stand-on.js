/* ---------- on top of furniture ----------
   Beds, tables, chests, sofas and everything else you've placed have the height you see: you can jump onto them, stand and walk on them, and jump over what's low.
   Standing on the floor nothing changes: there the outline of the thing blocks (itemPen, 11). From .19 m above the thing's own floor its real shape counts instead:
   frnGrid = a grid of 5 cm squares seen from above (never more than 64 x 64: bigger ones for big things), each with 64 slices of 5 cm or more: is there something, and how high exactly does it go in there. One per kind, style and size (hullKey, 11).
   It's measured a little at a time while you're near (frnTick, 2 ms a frame, the nearest first); only what you're about to touch and isn't done yet is finished at once.
   frnPen (fpBlocked, 11): how deep your body, from your feet + .12 to your head, is inside it. frnTop (updateCamera, 05): the highest place under your feet. frnSlip: falling along the side of something you slide off it. frnHop: out of a hollow in the middle of a thing that has no way out.
   Crops, trees and animals (HULL_R) can't be stood on, but you can jump over what's lower than you. Outdoors on your own planets everything; on the others trunks, crops and animals, and things no higher than FRN.LOW (frnOut): a shop or a tower there blocks however high you are, as ever. No arena is shut in by such things (their walls have code of their own), and the jetpack goes higher than any of them. The player only: animals and cars ask fpGround, which doesn't know furniture. */
var FRN={LOW:2.2,M:new Map(),Q:[],t:0,on:false};
const _frnA=new V3(),_frnB=new V3(),_frnC=new V3(),_frnM=new THREE.Matrix4(),_frnI=new THREE.Matrix4(),_frnP=new V3(),_frnX=new THREE.Box3(),_frnN=new V3(),_frnU=new V3();
/* right under or beside you: then it's measured to the end at once, else frnTick does it bit by bit */
const frnClose=(o,it,P)=>{_frnU.set(0,1,0).applyQuaternion(o.quaternion);const h=_frnN.copy(P).sub(o.position).dot(_frnU);return Math.sqrt(Math.max(0,_frnN.lengthSq()-h*h))<itemReach(it,o);};
const frnOK=(o,it)=>!(HULL_NO.has(it.type)&&!o.userData.solid||HULL_R[it.type]||STAND[it.type]!=null||o.userData.posts||ITEM_BY[it.type]?.stairs||it.type==='roof'||it.type==='steps'||it.type==='chicken'||it.bp);
const frnHome=()=>{const h=here();return h==='home'||h==='nhome'||h==='friend';};
/* does the real height of this thing in the open count here? (its outline is there once itemPen has asked for it) */
const frnOut=(o,it)=>{if(frnHome()||HULL_R[it.type])return true;const H=o.userData.hull;return !!H&&H.r<=3&&frnHigh(o)<=FRN.LOW;};
/* the meshes that count, with their matrices in the thing's own space, and how far they reach */
function frnParts(o){const L=[],B=new THREE.Box3(),inv=o.matrixWorld.clone().invert(),ok=m=>{const x=Array.isArray(m)?m[0]:m;return x&&x.visible!==false&&x.colorWrite!==false&&x.blending!==THREE.AdditiveBlending&&!(x.transparent&&x.opacity<.35&&!x.isMeshStandardMaterial/* clear glass is solid, a glow isn't */)&&x.side!==THREE.BackSide&&!(x.isShaderMaterial&&x.uniforms&&x.uniforms.uW);};
  const go=(m,first)=>{if(!first&&!m.visible)return;const g=m.geometry;if(m.isMesh&&g&&g.attributes.position&&!m.userData.ink&&!m.userData.fine&&!m.userData.soft&&ok(m.material)){if(!g.boundingBox)g.computeBoundingBox();
      for(let q=0,N=m.isInstancedMesh?m.count:1;q<N;q++){const M=inv.clone().multiply(m.matrixWorld);if(m.isInstancedMesh){m.getMatrixAt(q,_frnI);M.multiply(_frnI);}L.push([g,M]);B.union(_frnX.copy(g.boundingBox).applyMatrix4(M));}}
    for(const c of m.children)go(c);};go(o,true);return{L,B};}
function*frnMake(o,key){o.updateMatrixWorld(true);const{L,B}=frnParts(o);if(!L.length||B.isEmpty())return null;const r=Math.min(6.4,Math.max(-B.min.x,B.max.x,-B.min.z,B.max.z)+.11),H=Math.min(12.8,B.max.y+.01);if(r<.2||H<.2)return null;
  const C=Math.max(.05,r*2/64),n=Math.ceil(r*2/C),S=Math.max(.05,H/64),V=new Uint8Array(n*n*64),lo=new Uint32Array(n*n),hi=new Uint32Array(n*n),s0=C*.6,G={r,n,C,S,V,lo,hi,top:0};let w=0,tot=0;for(const[g]of L)tot+=(g.index?g.index.count:g.attributes.position.count)/3;const st=Math.max(1,Math.floor(tot/150000));
  const put=(x,y,z)=>{if(y<.02||y>=H)return;const a=Math.floor((x+r)/C),b=Math.floor((z+r)/C);if(a<0||b<0||a>=n||b>=n)return;const i=b*n+a,f=y/S,s=Math.min(63,Math.floor(f)),v=1+Math.floor(Math.min(.999,f-s)*255);if(s<32)lo[i]|=1<<s;else hi[i]|=1<<s-32;if(v>V[i*64+s])V[i*64+s]=v;if(y>G.top)G.top=y;};
  for(const[g,M]of L){const P=g.attributes.position,X=g.index,T3=Math.floor((X?X.count:P.count)/3);
    for(let i=0;i<T3;i+=st){const v=j=>X?X.getX(i*3+j):i*3+j;let A=_frnA.fromBufferAttribute(P,v(0)).applyMatrix4(M),D=_frnB.fromBufferAttribute(P,v(1)).applyMatrix4(M),E=_frnC.fromBufferAttribute(P,v(2)).applyMatrix4(M);
      /* A-D its longest side; points in rows beside that */let l=A.distanceTo(D);const l1=D.distanceTo(E),l2=E.distanceTo(A);if(l1>l&&l1>=l2){[A,D,E]=[D,E,A];l=l1;}else if(l2>l){[A,D,E]=[E,A,D];l=l2;}if(l<1e-6)continue;
      const p=(l+l1+l2)/2,ax=D.x-A.x,ay=D.y-A.y,az=D.z-A.z,bx=E.x-A.x,by=E.y-A.y,bz=E.z-A.z,h=Math.hypot(ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx)/l,m=Math.max(1,Math.min(300,Math.ceil(h/s0)));
      for(let j=0;j<=m;j++){const f=j/m,k=Math.max(1,Math.min(300,Math.ceil(l*(1-f)/s0)));for(let q=0;q<=k;q++){const e=q/k*(1-f);put(A.x+ax*e+bx*f,A.y+ay*e+by*f,A.z+az*e+bz*f);}w+=k+2;}
      if((w+=6)>1500){w=0;yield;}}}
  return G.top>.12?G:null;}
/* its grid; null: none (then as before), undefined: not measured yet. now: finish it here */
function frnGrid(o,it,now=true){const U=o.userData,t=performance.now();if(U.frnK!==undefined&&U.frn!==undefined&&t-U.frnT<500&&t>=U.frnT)return U.frn;if(!frnOK(o,it))return null;let k=0;o.traverse(m=>{if(m.isMesh)k+=m.geometry?.attributes?.position?.count||0;});k+='|'+hullKey(o,it);/* the parcel a model comes in has another number of points */U.frnT=t;if(U.frnK===k&&U.frn!==undefined)return U.frn;U.frnK=k;U.frn=undefined;
  if(FRN.M.has(k))return U.frn=FRN.M.get(k);let i=FRN.Q.findIndex(q=>q.k===k);if(i<0){i=FRN.Q.length;FRN.Q.push({k,g:frnMake(o,k)});}if(!now)return;const q=FRN.Q[i];let r;try{do r=q.g.next();while(!r.done);}catch(e){r={value:null};}FRN.Q.splice(i,1);return U.frn=frnKeep(k,r.value||null);}
function frnKeep(k,G){if(FRN.M.size>100)for(const x of[...FRN.M.keys()].slice(0,30))FRN.M.delete(x);FRN.M.set(k,G);return G;}
/* while you walk about: whatever is within 9 m gets measured, bit by bit */
function frnTick(){const t=performance.now();if(!FRN.Q.length&&(t-FRN.t>400||t<FRN.t)){FRN.t=t;const P=_frnP.copy(fp.p).multiplyScalar(R+(fp.y||0));let b=null,bd=81;
    const one=(k,it)=>{if(it.bp||ITEM_BY[it.type]?.wall||ITEM_BY[it.type]?.ceil)return;const o=objs.items.get(k);if(!o||!o.parent||o.userData.frn!==undefined&&t-o.userData.frnT<3000/* its model may have come meanwhile */)return;const d=o.position.distanceToSquared(P);if(d<bd&&frnOK(o,it)&&(it.lot||frnOut(o,it))){bd=d;b=[o,it];}};
    for(const[id,F]of LF){if(!insideLot(F,fp.p,8))continue;const I=itemsNear('lot '+id,q=>q.lot===id,250);for(let n=0;n<I.k.length;n++)one(I.k[n],I.r[n]);}
    {const O=itemsNear('out',isOut,250),c=Math.max(.9,1-90/(R*R));for(let n=0;n<O.k.length;n++){const it=O.r[n];if(!it.lot&&it.p&&it.p[0]*fp.p.x+it.p[1]*fp.p.y+it.p[2]*fp.p.z>c)one(O.k[n],it);}}
    if(b){frnGrid(b[0],b[1],false);FRN.t=0;/* go on with the next one at once */}}
  if(!FRN.Q.length)return;const q=FRN.Q[0];try{do{const r=q.g.next();if(r.done){FRN.Q.shift();frnKeep(q.k,r.value);break;}}while(performance.now()-t<2);}catch(e){FRN.Q.shift();frnKeep(q.k,null);throw e;}}
/* how high a crop, a tree or an animal goes (Infinity: nothing of it is there yet). The cartoon trees are drawn in batches (12p3): the wood of the one that stands here, or its stump */
const frnTree=o=>{const e=o.userData.ct&&CTW.L.get(o.userData.key);return e&&e.o===o?e:null;};
function frnHigh(o){const U=o.userData,t=performance.now();if(!(t-U.frnHt<4000&&t>=U.frnHt)){U.frnHt=t;const e=frnTree(o);if(e){const m=o.getObjectByName('Trunk'),g=m&&m.geometry;if(g&&!g.boundingBox)g.computeBoundingBox();U.frnH=g&&e.sz?Math.max(g.boundingBox.max.y*e.sz,e.stump?CT_CUT*e.s.sc:0):Infinity;}else{o.updateMatrixWorld(true);const{B}=frnParts(o);U.frnH=B.isEmpty()?Infinity:B.max.y;}}return U.frnH;}
/* p: your feet in the world; null: it has no grid (then as before) */
function frnPen(o,it,p){if((LIV.me?LIV.own:LIV.roam).has(it.type)&&!it.bp)return 0;const q=_frnP.copy(p).applyMatrix4(_frnM.copy(o.matrixWorld).invert());if(HULL_R[it.type]&&!it.bp){/* a leaning trunk: itemPen knows where it is */if(!frnTree(o)&&Math.hypot(q.x,q.z)>HULL_R[it.type]+.2)return 0;const X=q.y,h=frnHigh(o);return X>h-.1?0:null;}
  const x0=q.x,y0=q.y,z0=q.z;{const U=o.userData.hull;/* far from its outline: nothing to look up */if(U&&Math.hypot(x0,z0)>U.r*1.5+3)return 0;}const G=frnGrid(o,it);if(!G)return null;if(y0>G.top)return 0;const C=G.C,S=G.S,x=x0+G.r,z=z0+G.r,rb=.2;if(x<-rb||z<-rb||x>G.n*C+rb||z>G.n*C+rb)return 0;
  let m=0;const a=Math.max(0,Math.floor((y0+.12)/S)),b=Math.min(63,Math.floor((y0+1.6)/S));if(b<a)return 0;let lo=0,hi=0;for(let s=a;s<=b;s++)if(s<32)lo|=1<<s;else hi|=1<<s-32;
  /* the slice your feet are in counts only if what's in it reaches above them */const v0=Math.min(255,((y0+.12)/S-a)*255);
  for(let j=Math.max(0,Math.floor((z-rb)/C));j<=Math.min(G.n-1,Math.floor((z+rb)/C));j++)for(let i=Math.max(0,Math.floor((x-rb)/C));i<=Math.min(G.n-1,Math.floor((x+rb)/C));i++){const k=j*G.n+i,l=G.lo[k]&lo,h=G.hi[k]&hi;if(!l&&!h)continue;if((a<32?l===(1<<a)&&!h:!l&&h===(1<<a-32))&&y0+.12>0&&G.V[k*64+a]<=v0)continue;const d=Math.hypot((i+.5)*C-x,(j+.5)*C-z);if(d<rb)m=Math.max(m,.205-d);}return m;}
/* everything near enough to touch at height y */
function frnNear(d,y,f){const P=d.clone().multiplyScalar(R+y);const one=(k,it)=>{if(it.bp||ITEM_BY[it.type]?.ceil||ITEM_BY[it.type]?.wall||state.items[k]!==it)return;const o=objs.items.get(k);if(!o||!o.parent)return;const h=_frnN.copy(P).sub(o.position).dot(_frnU.set(0,1,0).applyQuaternion(o.quaternion));/* along its own upright: a lot is flat, the planet isn't */if(h<.19||h>14)return;const dd=o.position.distanceToSquared(P)-h*h;if(dd>64)return;const U=o.userData;if(dd>Math.pow(U.frn?U.frn.r*1.42+.3:U.hull?U.hull.r+2:7,2)||!it.lot&&!frnOut(o,it))return;f(o,it,P,k);};
  for(const[id,F]of LF){if(!insideLot(F,d,.6))continue;const I=itemsNear('lot '+id,q=>q.lot===id,250);for(let n=0;n<I.k.length;n++)one(I.k[n],I.r[n]);}
  const O=itemsNear('out',isOut,250),c=Math.max(.9,1-90/(R*R));for(let n=0;n<O.k.length;n++){const it=O.r[n];if(!it.lot&&it.p&&it.p[0]*d.x+it.p[1]*d.y+it.p[2]*d.z>c)one(O.k[n],it);}}
/* the top of whatever furniture is under your feet, as high as groundH counts, no higher than y + tol; -1e9: none */
function frnTop(d,y,tol){FRN.on=false;if(!fp)return-1e9;frnTick();if(fp.sit||fp.hs||CAR.on)return-1e9;let best=-1e9;
  frnNear(d,y,(o,it,P)=>{o.updateMatrixWorld(true);const G=frnGrid(o,it,frnClose(o,it,P));if(!G)return;const q=_frnP.copy(P).applyMatrix4(_frnM.copy(o.matrixWorld).invert()),C=G.C,S=G.S,x=q.x+G.r,z=q.z+G.r,e=Math.max(.02,.07-C*.5)/* the edge carries you a little too */,L=q.y+tol;let t=-1;
    for(let b=Math.max(0,Math.floor((z-e)/C));b<=Math.min(G.n-1,Math.floor((z+e)/C));b++)for(let a=Math.max(0,Math.floor((x-e)/C));a<=Math.min(G.n-1,Math.floor((x+e)/C));a++){const n=b*G.n+a;if(!G.lo[n]&&!G.hi[n])continue;for(let u=Math.min(63,Math.floor(L/S));u>=0;u--){if(!(u<32?G.lo[n]>>>u&1:G.hi[n]>>>u-32&1))continue;const h=(u+(G.V[n*64+u]-1)/255)*S;if(h<=L){t=Math.max(t,h);break;}}}
    if(t>.19)best=Math.max(best,y+(t-q.y));});FRN.on=best>-1e8&&y-best<.3;return best;}
/* falling along something's side: off it */
function frnSlip(dt){if(!(fp.vy<0)||fp.sit||fp.hs||CAR.on)return;const L=[];frnNear(fp.p,fp.y,(o,it,P,k)=>{if(LIV.own.has(it.type))return;if(HULL_R[it.type]||frnGrid(o,it,frnClose(o,it,P)))L.push([o,it,k]);});if(!L.length)return;const pen=p=>{let m=0;for(const[o,it,k]of L){let q=frnPen(o,it,p);if(q==null&&HULL_R[it.type])q=itemPen(k,p);if(q>m)m=q;}return m;},c=pen(fp.p.clone().multiplyScalar(R+fp.y));if(c<.01)return;
  const e1=fp.f.clone().normalize(),e2=new V3().crossVectors(fp.p,e1).normalize(),v=new V3();let b=null,bp=c-1e-4;for(let i=0;i<12;i++){const a=i*Math.PI/6;v.copy(e1).multiplyScalar(Math.cos(a)).addScaledVector(e2,Math.sin(a));const q=pen(fp.p.clone().addScaledVector(v,.1/R).normalize().multiplyScalar(R+fp.y));if(q<bp){bp=q;b=v.clone();}}
  if(b)fpNudge(b.multiplyScalar(Math.min(.1,1.8*dt)));}
/* standing on something, shut in on all sides (the hollow of a bowl, between two arms): out, rather the way you want to go */
function frnHop(mv){if(!FRN.on||fp.swim)return false;const at=(a,l)=>{const v=mv.clone().applyAxisAngle(fp.p,a);return fp.p.clone().applyAxisAngle(new V3().crossVectors(fp.p,v).normalize(),l/R).normalize();};
  for(let i=0;i<16;i++)if(!fpBlocked(at(i*.3927,.1),fp.y)&&!fpBlocked(at(i*.3927,.3),fp.y))return false;
  for(let l=.3;l<=2.6;l+=.1)for(const a of[0,.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6,2,-2,2.4,-2.4,2.8,-2.8,3.14]){const q=at(a,l);for(const h of[0,.35,.7,1.05]){if(fpBlocked(q,fp.y+h)||fpCross(fp.p,q,fp.y+h))continue;fp.p.copy(q);fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();fp.y+=h;fp.vy=0;return true;}}return false;}
/* the floor under you, also when you stand on a table */
function fpFloorY(){return FRN.on?fpGround(fp.p,fp.y+.1):fp.y;}
