/* ---------- upper floors are slabs (the user's wish: nothing that stands upstairs may be seen from the storey below) ----------
   A floor tile from the first storey up has a thickness, SLAB m: its underside and its open edges are part of its own shape (one draw, as before). floorSlab(geometry, lot) makes a slab of ANY flat shape made of triangles lying on
   the lot (square tile, half tile, a curved one): underside = the same turned over, a strip along every edge that belongs to one triangle only.
   Shapes that reach deeper than the slab hides (roots, boulders, a pumpkin's foot): slabLift stands such a thing a little higher upstairs, just enough (userData.slab = metres). Crops: their shader keeps them above CROP_LOW (12v2). */
const SLAB=.06;
function floorSlab(g,F){const P=g.attributes.position,U=g.attributes.uv,X=g.index?[...g.index.array]:Array.from({length:P.count},(_,i)=>i),n=P.count,c=F.c,E=new Map(),K=new Map(),id=[],v=i=>new V3().fromBufferAttribute(P,i);
  /* every triangle looks up */
  for(let t=0;t<X.length;t+=3){const a=v(X[t]);if(v(X[t+1]).sub(a).cross(v(X[t+2]).sub(a)).dot(c)<0){const q=X[t+1];X[t+1]=X[t+2];X[t+2]=q;}}
  /* corners at the same place are one corner */
  for(let i=0;i<n;i++){const k=Math.round(P.getX(i)*500)+','+Math.round(P.getY(i)*500)+','+Math.round(P.getZ(i)*500);if(!K.has(k))K.set(k,i);id.push(K.get(k));}
  for(let t=0;t<X.length;t+=3)for(let k=0;k<3;k++){const a=X[t+k],b=X[t+(k+1)%3],r=id[b]+'|'+id[a];if(E.has(r))E.delete(r);else E.set(id[a]+'|'+id[b],[a,b]);}
  /* edges in one line become one strip */
  const S=[...E.values()],by=new Map(S.map(e=>[id[e[0]],e]));for(const e of S){if(e.gone)continue;for(;;){const m=by.get(id[e[1]]);if(!m||m===e||m.gone||e.gone)break;const d=v(e[1]).sub(v(e[0])).normalize(),q=v(m[1]).sub(v(m[0])).normalize();if(d.dot(q)<.99999)break;m.gone=1;e[1]=m[1];}}
  const L=S.filter(e=>!e.gone),N=n*2+L.length*4,p=new Float32Array(N*3),no=new Float32Array(N*3),uv=new Float32Array(N*2),ix=[...X];let o=n;
  for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);p.set([x,y,z],i*3);no.set([c.x,c.y,c.z],i*3);p.set([x-c.x*SLAB,y-c.y*SLAB,z-c.z*SLAB],(n+i)*3);no.set([-c.x,-c.y,-c.z],(n+i)*3);if(U){uv.set([U.getX(i),U.getY(i)],i*2);uv.set([U.getX(i),U.getY(i)],(n+i)*2);}}
  for(let t=0;t<X.length;t+=3)ix.push(n+X[t],n+X[t+2],n+X[t+1]);o=n*2;
  for(const[a,b]of L){const A=v(a),B=v(b),w=B.clone().sub(A).cross(c).normalize();let ux=0,uy=0;if(U){ux=U.getY(b)-U.getY(a);uy=U.getX(a)-U.getX(b);const l=Math.hypot(ux,uy)||1;ux*=SLAB/T/l;uy*=SLAB/T/l;}
    for(const[i,Q,d]of[[a,A,0],[b,B,0],[b,B,1],[a,A,1]]){p.set([Q.x-c.x*SLAB*d,Q.y-c.y*SLAB*d,Q.z-c.z*SLAB*d],o*3);no.set([w.x,w.y,w.z],o*3);if(U)uv.set([U.getX(i)+ux*d,U.getY(i)+uy*d],o*2);o++;}ix.push(o-4,o-1,o-2,o-4,o-2,o-3);}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setAttribute('normal',new THREE.BufferAttribute(no,3));G.setAttribute('uv',new THREE.BufferAttribute(uv,2));G.setIndex(ix);g.dispose();return G;}
{const f0=makeFloor;makeFloor=function(rec){const o=f0(rec);if(rec.l>0&&!rec.ceil&&o.isMesh&&LF.get(rec.lot))o.geometry=floorSlab(o.geometry,LF.get(rec.lot));return o;};}
/* ---- things with deep feet, upstairs ---- */
const SLB={t:0,b:new THREE.Box3(),m:new THREE.Matrix4(),i:new THREE.Matrix4()};
/* how far its shapes reach under its own foot, metres (what's hidden, sees through or is ink doesn't count) */
function slabDeep(o){let y=0;SLB.i.copy(o.matrixWorld).invert();o.traverse(m=>{if(!m.isMesh||!m.visible||m.isInstancedMesh||m.userData.ink||!m.geometry?.attributes.position||m.geometry.attributes.aP)return;const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=SLB.b.copy(g.boundingBox).applyMatrix4(SLB.m.multiplyMatrices(SLB.i,m.matrixWorld));if(b.min.y<y)y=b.min.y;});return y;}
function slabLift(dt){if((SLB.t-=dt)>0)return;SLB.t=.5;for(const[k,o]of objs.items){const U=o.userData;if(!(U.l>0)||U.slabN>3)continue;const r=state.items[k];if(!r||!r.lot||r.y||r.hy||ITEM_BY[r.type]?.wall||ITEM_BY[r.type]?.ceil||r.type==='roof'||isStair(r)){U.slabN=9;continue;}
  /* its shapes may come a little later (12w8b2): looked at four times */
  U.slabN=(U.slabN||0)+1;o.updateMatrixWorld(true);const d=-slabDeep(o)-(SLAB-.004),was=U.slab||0;if(d>was+.002&&d<1.5){const F=LF.get(r.lot);if(!F)continue;U.slab=d;o.position.addScaledVector(F.c,d-was);o.updateMatrixWorld(true);}}}
