/* Drawing the houses of the Builder's district (13c3 on) with few draws. A furnished house is some 350 of them: walls, beams, frames, floor tiles, furniture. Two copies a house, one shape a material:
     A  walls without a door, floors, roof, every piece: stands in for them always, also when you're inside (looks the same; rays for aiming still find the real, hidden ones)
     B  the walls with doors (their leaves turn, so near by they are the real ones), small pieces left out: from FAR metres on, where the walls would take their far versions anyway; what stands in the rooms is only drawn from IN metres on
   Only while walking; entering build mode or the lot view makes every object anew (rebuild), so nothing has to be put back there. The copies are made a little a frame (MS) and thrown away as soon as anything on the lot changes:
   DMV and ITMV (04) say that something did, the sum of the objects' numbers says where. NCB.far = Map lot → {sum, A, B, offA, offB: the objects they stand in for, on: far away}. NCB.farOff=true switches it off. */
{const FAR=15,NEAR=12,IN=8,MS=1.5,SMALL=.11,_v=new V3(),_n=new V3(),_m=new THREE.Matrix3();NCB.far=new Map();let ver='',st=null,job=null,root=null,quiet=0;
 const each=(id,f)=>{for(const K of['walls','floors','items'])for(const[k,o]of objs[K]){const r=state[K][k];if(r&&r.lot===id)f(K,k,o,r);}};
 /* walls of the wall kit (12wa: points with aC, aM, aU) are in B only: near by they choose their own detail */const kit=o=>{let k=false;o.traverse(q=>{if(q.isMesh&&q.geometry.attributes.aU)k=true;});return k;};
 const hide=(L,h)=>{for(const o of L){if(h){o.userData.ncbFar=1;o.userData.hzOff=0;o.visible=false;}else if(o.userData.ncbFar){o.userData.ncbFar=0;o.visible=true;}}};
 /* the furniture: only from IN metres on, you see it through a window or a door */const inShow=(H,on)=>{hide(H.inn,!on);H.io=!on;};
 const show=(H,near)=>{if(H.B)H.B.visible=!near;hide(H.offB,!near);H.on=!near;};
 const drop=(id,H)=>{show(H,true);inShow(H,true);hide(H.offA,false);for(const g of[H.A,H.B])if(g){g.removeFromParent();g.traverse(q=>{if(q.isMesh)q.geometry.dispose();});}NCB.far.delete(id);if(job&&job.id===id)job=null;};
 function*make(id,H){const O=ncbInfo(id),inn=new Set();if(O)for(const u of O.units)for(const e of u.I)inn.add(e[0]);const A=[],B=[];each(id,(K,k,o,r)=>{if(K==='walls'&&(state.doors[k]||o.userData.wl)||r.type==='roof'&&kit(o))B.push(o);else if(K!=='items'||r.type==='roof')A.push(o);else if(inn.has(k))H.inn.push(o);});
  H.A=yield*melt(id,A,H.offA,0);H.B=yield*melt(id,B,H.offB,SMALL);if(H.A){H.A.visible=true;hide(H.offA,true);}H.done=1;}
 /* the shapes of these objects as one a material; off gets those that are in it whole */
 function*melt(id,L,off,SMALL){const by=new Map();  for(const o of L){let whole=true;const mine=[];const w=o.userData.wl;if(w){WL.far(w);for(const q of[1,2,3])if(w.v[q])w.v[q].visible=q===2;}o.updateWorldMatrix(true,true);o.traverse(q=>{if(!q.isMesh)return;let vis=true;for(let p=q;p!==o;p=p.parent)if(!p.visible)vis=false;if(!vis)return;const a=q.geometry.attributes;
     if(q.isInstancedMesh||q.isSkinnedMesh||Array.isArray(q.material)||!q.material.isMeshStandardMaterial||!a.normal||!a.uv&&!a.aU){/* near by nothing may be missing; from afar the ink and glow may */if(!SMALL||!q.material.isMeshBasicMaterial&&!q.material.isShaderMaterial)whole=false;return;}
     if(!q.geometry.boundingSphere)q.geometry.computeBoundingSphere();if(q.geometry.boundingSphere.radius*q.matrixWorld.getMaxScaleOnAxis()<SMALL)return;mine.push(q);});if(w)for(const q of[1,2,3])if(w.v[q])w.v[q].visible=q===w.on;
   if(!whole)continue;off.push(o);for(const q of mine){const k=q.material.uuid+(q.geometry.attributes.aU?'w':'')+q.layers.mask;(by.get(k)||by.set(k,[]).get(k)).push(q);}yield;}
  const G=new THREE.Group();G.name='ncbFar '+id;G.visible=false;
  for(const Q of by.values()){const mat=Q[0].material,wk=!!Q[0].geometry.attributes.aU;let nv=0,ni=0;for(const q of Q){const g=q.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;}
   const C=wk&&new Uint8Array(nv*4),M=wk&&new Uint8Array(nv*4),P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),I=new Uint32Array(ni);let v=0,i=0;
   for(const q of Q){const g=q.geometry,p=g.attributes.position,n=g.attributes.normal,t=g.attributes[wk?'aU':'uv'],W=q.matrixWorld,c=p.count,fl=W.determinant()<0;_m.getNormalMatrix(W);
    for(let a=0;a<c;a++){_v.fromBufferAttribute(p,a).applyMatrix4(W).toArray(P,(v+a)*3);_n.fromBufferAttribute(n,a).applyMatrix3(_m).normalize().toArray(N,(v+a)*3);U[(v+a)*2]=t.getX(a);U[(v+a)*2+1]=t.getY(a);}if(wk){C.set(g.attributes.aC.array.subarray(0,c*4),v*4);M.set(g.attributes.aM.array.subarray(0,c*4),v*4);}
    const m=g.index?g.index.count:c;for(let a=0;a<m;a+=3){const x=g.index?g.index.getX(a):a,y=g.index?g.index.getX(a+1):a+1,z=g.index?g.index.getX(a+2):a+2;I[i++]=v+x;I[i++]=v+(fl?z:y);I[i++]=v+(fl?y:z);}v+=c;yield;}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute(wk?'aU':'uv',new THREE.BufferAttribute(U,2));if(wk){g.setAttribute('aC',new THREE.BufferAttribute(C,4,true));g.setAttribute('aM',new THREE.BufferAttribute(M,4,true));}g.setIndex(new THREE.BufferAttribute(I,1));
   g.computeBoundingSphere();const o=new THREE.Mesh(g,mat);o.layers.mask=Q[0].layers.mask;o.castShadow=Q.some(q=>q.castShadow);o.receiveShadow=true;o.matrixAutoUpdate=false;o.renderOrder=Q[0].renderOrder;G.add(o);yield;}
  root.add(G);return G;}
 const sums=()=>{const S=new Map();for(const id of NCB.lots())S.set(id,0);for(const K of['walls','floors','items'])for(const[k,o]of objs[K]){const r=state[K][k];if(r&&S.has(r.lot))S.set(r.lot,S.get(r.lot)+o.id%99991*31+(r.l||0));}return S;};
 const clear=()=>{for(const[id,H]of[...NCB.far])drop(id,H);ver='';};
 NCB.ticks.push(dt=>{if(!NCB.on||NCB.farOff||!fp||!showAll||LOTCAM.on||FLY.on||flight||fp.inRocket){if(NCB.far.size)clear();return;}
  if(st!==state||root!==ncbG()){clear();st=state;root=ncbG();}
  const v=DMV+'/'+ITMV;if(v!==ver){ver=v;quiet=1.5;const S=sums();for(const[id,H]of[...NCB.far])if(S.get(id)!==H.sum)drop(id,H);for(const[id,s]of S)if(s&&!NCB.far.has(id)&&LF.has(id))NCB.far.set(id,{sum:s,A:null,B:null,offA:[],offB:[],inn:[],io:false,on:false,done:0,rad:Math.hypot(state.lots[id].w,state.lots[id].h)});}
  for(const[id,H]of NCB.far){const F=LF.get(id);if(!F)continue;const d=_v.copy(F.c).multiplyScalar(R).distanceTo(camera.position)-H.rad;if(H.done){if(!H.io&&d>IN+2)inShow(H,false);else if(H.io&&d<IN)inShow(H,true);if(!H.on&&d>FAR)show(H,false);else if(H.on&&d<NEAR)show(H,true);}else if(!job&&d<160&&!NCB.q.length&&(quiet-=dt)<0)job={id,g:make(id,H)};}
  if(job){const t=performance.now();try{while(performance.now()-t<MS)if(job.g.next().done){job=null;break;}}catch(e){console.error('ncb far',e);const H=NCB.far.get(job.id);if(H)H.done=0,H.bad=1;job=null;NCB.farOff=true;}}});}
