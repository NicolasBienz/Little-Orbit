/* ---------- on top of furniture ----------
   Beds, tables, chests, sofas and everything else you've placed have the height you see: you can jump onto them, stand and walk on them, and jump over what's low.
   Standing on the floor nothing changes: there the outline of the thing blocks (itemPen, 11). From .3 m above the thing's own floor its real shape counts instead:
   frnGrid = a grid of 10 cm squares seen from above, for each the slices of 5 cm (up to 3.2 m) in which there's something, and how high exactly it goes in each. Measured once per kind, style and size, when first needed.
   frnPen (fpBlocked, 11): how deep your body, from your feet + .12 to your head, is inside it. frnTop (updateCamera, 05): the highest place under your feet. The player only: animals and cars ask fpGround, which doesn't know furniture. */
var FRN={M:new Map(),C:.1,S:.05,N:64};
const _frnA=new V3(),_frnB=new V3(),_frnC=new V3(),_frnM=new THREE.Matrix4(),_frnI=new THREE.Matrix4(),_frnP=new V3();
const frnOK=(o,it)=>!(HULL_NO.has(it.type)&&!o.userData.solid||HULL_R[it.type]||STAND[it.type]!=null||o.userData.posts||o.userData.zxHull||ITEM_BY[it.type]?.stairs||it.type==='roof'||it.type==='steps'||it.bp);
const frnHome=()=>{const h=here();return h==='home'||h==='nhome';};
function frnGrid(o,it){if(!frnOK(o,it))return null;const H=itemHull(o,it);if(!H||H.r<.1)return null;const U=o.userData;if(U.frnS===U.hullSig)return U.frn;U.frnS=U.hullSig;let G=FRN.M.get(U.hullSig);
  if(G===undefined){G=null;const C=FRN.C,r=Math.min(3.2,H.r+.4),n=Math.ceil(r*2/C),k=n*n;const lo=new Uint32Array(k),hi=new Uint32Array(k),top=new Map(),inv=o.matrixWorld.clone().invert(),sub=(p,q,t,a,b)=>p+(q-p)*a+(t-p)*b;
    const put=(x,y,z)=>{if(y<.02||y>=3.2)return;const a=Math.floor((x+r)/C),b=Math.floor((z+r)/C);if(a<0||b<0||a>=n||b>=n)return;const i=b*n+a,s=Math.floor(y/FRN.S);if(s<32)lo[i]|=1<<s;else hi[i]|=1<<s-32;const e=i*64+s,v=top.get(e);if(v===undefined||y>v)top.set(e,y);};
    const ok=m=>{const x=Array.isArray(m)?m[0]:m;return x&&x.visible!==false&&x.colorWrite!==false&&x.blending!==THREE.AdditiveBlending&&!(x.transparent&&x.opacity<.35)&&x.side!==THREE.BackSide&&!(x.isShaderMaterial&&x.uniforms&&x.uniforms.uW);};
    const go=(m,first)=>{if(!first&&!m.visible)return;if(m.isMesh&&m.geometry&&m.geometry.attributes.position&&!m.userData.ink&&!m.userData.fine&&!m.userData.soft&&ok(m.material)){const P=m.geometry.attributes.position,X=m.geometry.index,T3=(X?X.count:P.count)/3,N=m.isInstancedMesh?m.count:1,st=Math.max(1,Math.floor(T3*N/60000));
        for(let q=0;q<N;q++){_frnM.multiplyMatrices(inv,m.matrixWorld);if(m.isInstancedMesh){m.getMatrixAt(q,_frnI);_frnM.multiply(_frnI);}
          for(let i=0;i<T3;i+=st){const g=j=>X?X.getX(i*3+j):i*3+j;_frnA.fromBufferAttribute(P,g(0)).applyMatrix4(_frnM);_frnB.fromBufferAttribute(P,g(1)).applyMatrix4(_frnM);_frnC.fromBufferAttribute(P,g(2)).applyMatrix4(_frnM);
            const l=Math.max(_frnA.distanceTo(_frnB),_frnB.distanceTo(_frnC),_frnC.distanceTo(_frnA)),d=Math.max(1,Math.min(80,Math.ceil(l/.045)));
            for(let a=0;a<=d;a++)for(let b=0;a+b<=d;b++)put(sub(_frnA.x,_frnB.x,_frnC.x,a/d,b/d),sub(_frnA.y,_frnB.y,_frnC.y,a/d,b/d),sub(_frnA.z,_frnB.z,_frnC.z,a/d,b/d));}}}
      for(const c of m.children)go(c);};
    o.updateMatrixWorld(true);go(o,true);if(top.size)G={r,n,lo,hi,top};if(FRN.M.size>200)FRN.M.clear();FRN.M.set(U.hullSig,G);}
  return U.frn=G;}
/* p: your feet in the world, up .. = the thing's floor; null: it has no grid (then as before) */
function frnPen(o,it,p){const G=frnGrid(o,it);if(!G)return null;const q=_frnP.copy(p).applyMatrix4(_frnM.copy(o.matrixWorld).invert());let m=0;const a=Math.max(0,Math.floor((q.y+.12)/FRN.S)),b=Math.min(63,Math.floor((q.y+1.6)/FRN.S));if(b<a)return 0;
  let lo=0,hi=0;for(let s=a;s<=b;s++)if(s<32)lo|=1<<s;else hi|=1<<s-32;const C=FRN.C,x=q.x+G.r,z=q.z+G.r,rb=.2;
  for(let j=Math.max(0,Math.floor((z-rb)/C));j<=Math.min(G.n-1,Math.floor((z+rb)/C));j++)for(let i=Math.max(0,Math.floor((x-rb)/C));i<=Math.min(G.n-1,Math.floor((x+rb)/C));i++){const k=j*G.n+i;if(!(G.lo[k]&lo)&&!(G.hi[k]&hi))continue;const d=Math.hypot((i+.5)*C-x,(j+.5)*C-z);if(d<rb)m=Math.max(m,.205-d);}return m;}
/* the top of whatever furniture is under your feet, as high as groundH counts, no higher than y + tol; -1e9: none */
function frnTop(d,y,tol){if(!fp||fp.sit||fp.hs||!frnHome())return-1e9;const P=d.clone().multiplyScalar(R+y);let best=-1e9;
  const one=(k,it,far)=>{if(it.bp||it.hy>0||ITEM_BY[it.type]?.ceil||state.items[k]!==it)return;const o=objs.items.get(k);if(!o||!o.parent||o.position.distanceToSquared(P)>far*far)return;const s=o.position.length()-R;if(y-s<.25||y-s>4.5)return;o.updateMatrixWorld(true);const G=frnGrid(o,it);if(!G)return;
    const q=_frnP.copy(P).applyMatrix4(_frnM.copy(o.matrixWorld).invert()),C=FRN.C,x=Math.floor((q.x+G.r)/C),z=Math.floor((q.z+G.r)/C);if(x<0||z<0||x>=G.n||z>=G.n)return;let t=-1;const L=q.y+tol;
    for(const[i,j]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const a=x+i,b=z+j;if(a<0||b<0||a>=G.n||b>=G.n)continue;const n=b*G.n+a;for(let u=Math.min(63,Math.floor(L/FRN.S));u>=0;u--){if(!(u<32?G.lo[n]>>>u&1:G.hi[n]>>>u-32&1))continue;const h=G.top.get(n*64+u);if(h<=L){t=Math.max(t,h);break;}}if(!i&&!j&&t>0)break;/* the edge carries you too, a hand wide */}
    if(t>.12)best=Math.max(best,y+(t-q.y)*o.scale.y);};
  for(const[id,F]of LF){if(!insideLot(F,d,.3))continue;const I=itemsNear('lot '+id,q=>q.lot===id,250);for(let n=0;n<I.k.length;n++)one(I.k[n],I.r[n],5.5);}
  const O=itemsNear('out',isOut,250);for(let n=0;n<O.k.length;n++){const it=O.r[n];if(!it.lot&&it.p&&it.p[0]*d.x+it.p[1]*d.y+it.p[2]*d.z>.9)one(O.k[n],it,5.5);}return best;}
