/* helpers for tools/build/chairs.py (after tools/build/start.sh) */
(()=>{const W=window,tris=o=>{const L=[],a=new V3(),b=new V3(),c=new V3();o.updateMatrixWorld(true);o.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.userData.ink||m.userData.fine||!m.visible||!m.geometry.attributes.position)return;const p=m.geometry.attributes.position,I=m.geometry.index,n=I?I.count:p.count;for(let i=0;i<n;i+=3){const g=j=>new V3().fromBufferAttribute(p,I?I.getX(j):j).applyMatrix4(m.matrixWorld);L.push([g(i),g(i+1),g(i+2)]);}});return L;};
/* where two things run through each other: [how many edges, lowest, highest metres over the floor], null = nowhere */
W.chrClash=(ka,kb)=>{const A=objs.items.get(ka),B=objs.items.get(kb),b3=new THREE.Box3().setFromObject(A).intersect(new THREE.Box3().setFromObject(B)).expandByScalar(.002);if(b3.isEmpty())return null;
 const inB=t=>new THREE.Box3().setFromPoints(t).intersectsBox(b3),P=tris(A).filter(inB),Q=tris(B).filter(inB),ray=new THREE.Ray(),d=new V3(),h=new V3(),base=A.getWorldPosition(new V3()),u=base.clone().normalize();let n=0,lo=9,hi=-9;
 const go=(S,T)=>{for(const s of S)for(let e=0;e<3;e++){const p=s[e],q=s[(e+1)%3];d.copy(q).sub(p);const l=d.length();if(l<1e-6)continue;ray.origin.copy(p);ray.direction.copy(d).divideScalar(l);for(const t of T){if(ray.intersectTriangle(t[0],t[1],t[2],false,h)&&h.distanceTo(p)<l){const y=h.clone().sub(base).dot(u);n++;lo=Math.min(lo,y);hi=Math.max(hi,y);break;}}}};
 if(P.length*Q.length>4e7)return'too many '+P.length+'x'+Q.length;go(P,Q);go(Q,P);return n?[n,+lo.toFixed(2),+hi.toFixed(2)]:null;};
/* a table set down in the middle by hand of the script; others by the mouse */
W.chrTab=(L)=>{BMR();for(const[t,s,x,y,rot=0,sz]of L){const r={type:t,lot:'tst',l:0,i:Math.floor(x),j:Math.floor(y),gx:x,gy:y,rot};if(s)r.lk={s};if(sz)r.sz=sz;state.items[itemKeyFor(r)]=r;}rebuild();commit();for(let i=0;i<30;i++){styWork(30);STEP(1,.016);}for(let i=0;i<4;i++)finRun(1e9);BMV(5,5.9,{d:15,p:1.15});STEP(3);return Object.keys(state.items).length;};
W.chrLook=(t,s)=>{profile.looks=profile.looks||{};profile.looks[t]=s?{s}:undefined;STY.take=null;};
W.chrAll=()=>Object.entries(state.items).filter(q=>q[1].lot==='tst');
W.chrSay=()=>{const L=chrAll(),T_=L.filter(q=>isTable(q[1])),o=[];for(const[k,r]of L)if(isSeat(r)){const t=tuckOf(r),c=T_.map(q=>chrClash(k,q[0])).filter(Boolean);o.push(r.type+'/'+(r.lk?.s||'')+' @'+[r.gx,r.gy].map(v=>(+v).toFixed(2))+' rot '+r.rot+' edge '+(t?t.d.toFixed(2):'none')+(c.length?' chrClash '+JSON.stringify(c):''));}return o.join('\n');};
return'chairs';})()
