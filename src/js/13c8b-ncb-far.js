/* The houses of the Builder's district seen from afar (13c3 on). A furnished house is some 300 draws: walls, beams, frames, floor tiles, furniture. Up to eight plots of them, so from FAR metres on a house is
   its walls, floors and roof melted into one shape a material (small pieces left out) and what stands in its rooms isn't drawn. Only while walking; entering build mode or the lot view makes every object anew (rebuild), so nothing
   has to be put back there. The copy is made a little a frame (MS) and thrown away as soon as anything on the lot changes: DMV and ITMV (04) say that something did, the sum of the objects' numbers says where.
   NCB.far = Map lot → {sum, m: the copy, off: the objects it stands in for, on}. NCB.farOff=true switches it off. */
{const FAR=24,NEAR=19,MS=1.5,SMALL=.11,_v=new V3(),_n=new V3(),_m=new THREE.Matrix3();NCB.far=new Map();let ver='',st=null,job=null,root=null,quiet=0;
 const each=(id,f)=>{for(const K of['walls','floors','items'])for(const[k,o]of objs[K]){const r=state[K][k];if(r&&r.lot===id)f(K,k,o,r);}};
 const show=(H,on)=>{/* on: the real house */if(H.m)H.m.visible=!on;for(const o of H.off){if(on){if(o.userData.ncbFar){o.userData.ncbFar=0;o.visible=true;}}else{o.userData.ncbFar=1;o.userData.hzOff=0;o.visible=false;}}H.on=!on;};
 const drop=(id,H)=>{show(H,true);if(H.m){H.m.removeFromParent();H.m.traverse(q=>{if(q.isMesh)q.geometry.dispose();});}NCB.far.delete(id);if(job&&job.id===id)job=null;};
 function*make(id,H){const O=ncbInfo(id),inn=new Set();if(O)for(const u of O.units)for(const e of u.I)inn.add(e[0]);const by=new Map(),off=[];
  const L=[];each(id,(K,k,o,r)=>{if(K!=='items'||r.type==='roof')L.push(o);else if(inn.has(k))off.push(o);});
  for(const o of L){let whole=true;const mine=[];o.updateWorldMatrix(true,true);o.traverse(q=>{if(!q.isMesh)return;let vis=true;for(let p=q;p!==o;p=p.parent)if(!p.visible)vis=false;if(!vis)return;const a=q.geometry.attributes;
     if(q.isInstancedMesh||q.isSkinnedMesh||Array.isArray(q.material)||!q.material.isMeshStandardMaterial||!a.normal||!a.uv){if(!q.material.isMeshBasicMaterial&&!q.material.isShaderMaterial)whole=false;return;}
     if(!q.geometry.boundingSphere)q.geometry.computeBoundingSphere();if(q.geometry.boundingSphere.radius*q.matrixWorld.getMaxScaleOnAxis()<SMALL)return;mine.push(q);});
   if(!whole)continue;off.push(o);for(const q of mine){(by.get(q.material)||by.set(q.material,[]).get(q.material)).push(q);}yield;}
  const G=new THREE.Group();G.name='ncbFar '+id;G.visible=false;
  for(const[mat,Q]of by){let nv=0,ni=0;for(const q of Q){const g=q.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;}
   const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),I=new Uint32Array(ni);let v=0,i=0;
   for(const q of Q){const g=q.geometry,p=g.attributes.position,n=g.attributes.normal,t=g.attributes.uv,W=q.matrixWorld,c=p.count,fl=W.determinant()<0;_m.getNormalMatrix(W);
    for(let a=0;a<c;a++){_v.fromBufferAttribute(p,a).applyMatrix4(W).toArray(P,(v+a)*3);_n.fromBufferAttribute(n,a).applyMatrix3(_m).normalize().toArray(N,(v+a)*3);U[(v+a)*2]=t.getX(a);U[(v+a)*2+1]=t.getY(a);}
    const m=g.index?g.index.count:c;for(let a=0;a<m;a+=3){const x=g.index?g.index.getX(a):a,y=g.index?g.index.getX(a+1):a+1,z=g.index?g.index.getX(a+2):a+2;I[i++]=v+x;I[i++]=v+(fl?z:y);I[i++]=v+(fl?y:z);}v+=c;yield;}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(I,1));
   g.computeBoundingSphere();const o=new THREE.Mesh(g,mat);o.castShadow=Q.some(q=>q.castShadow);o.receiveShadow=true;o.matrixAutoUpdate=false;o.renderOrder=Q[0].renderOrder;G.add(o);yield;}
  H.m=G;H.off=off;root.add(G);H.done=1;}
 const sums=()=>{const S=new Map();for(const id of NCB.lots())S.set(id,0);for(const K of['walls','floors','items'])for(const[k,o]of objs[K]){const r=state[K][k];if(r&&S.has(r.lot))S.set(r.lot,S.get(r.lot)+o.id%99991*31+(r.l||0));}return S;};
 const clear=()=>{for(const[id,H]of[...NCB.far])drop(id,H);ver='';};
 NCB.ticks.push(dt=>{if(!NCB.on||NCB.farOff||!fp||!showAll||LOTCAM.on||FLY.on||flight||fp.inRocket){if(NCB.far.size)clear();return;}
  if(st!==state||root!==ncbG()){clear();st=state;root=ncbG();}
  const v=DMV+'/'+ITMV;if(v!==ver){ver=v;quiet=1.5;const S=sums();for(const[id,H]of[...NCB.far])if(S.get(id)!==H.sum)drop(id,H);for(const[id,s]of S)if(s&&!NCB.far.has(id)&&LF.has(id))NCB.far.set(id,{sum:s,m:null,off:[],on:false,done:0,rad:Math.hypot(state.lots[id].w,state.lots[id].h)});}
  for(const[id,H]of NCB.far){const F=LF.get(id);if(!F)continue;const d=_v.copy(F.c).multiplyScalar(R).distanceTo(camera.position)-H.rad;if(H.done){if(!H.on&&d>FAR)show(H,false);else if(H.on&&d<NEAR)show(H,true);}else if(!job&&d>FAR-12&&!NCB.q.length&&(quiet-=dt)<0)job={id,g:make(id,H)};}
  if(job){const t=performance.now();try{while(performance.now()-t<MS)if(job.g.next().done){job=null;break;}}catch(e){console.error('ncb far',e);const H=NCB.far.get(job.id);if(H)H.done=0,H.bad=1;job=null;NCB.farOff=true;}}});}
