/* How models/rocket_level_2.glb was made: this function (from 02-models.js) builds the repaired rocket from the level 1 model at runtime;
   the result was exported with three's GLTFExporter and packed with meshopt (see blender/pack_pickaxe.mjs for the packing options). */
  function rkRepaired(src){const sc=src.clone(true);sc.updateMatrixWorld(true);const hull=sc.getObjectByName('Hull');
    const setMat=(o,m)=>{o.material=m;};
    sc.traverse(o=>{if(!o.isMesh||o.userData.ink)return;const n=o.name;
      if(n==='Hull')setMat(o,RKM.HullFixed);else if(n.startsWith('Rope'))setMat(o,RKM.Cable);else if(n.startsWith('GlassCracked'))setMat(o,RKM.Glass);});
    /* the planks: find each patch of boards, and bolt a curved steel plate over the hull there instead */
    const wood=[];sc.traverse(o=>{if(o.isMesh&&!o.userData.ink&&(o.name.startsWith('Wood')||o.name.startsWith('MetalNails')))wood.push(o);});
    const pts=[];for(const o of wood)if(o.name.startsWith('Wood')){const P=o.geometry.attributes.position,v=new V3();for(let i=0;i<P.count;i+=3){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);pts.push(v.clone());}}
    for(const o of wood)o.parent.remove(o);
    const clusters=[];for(const p of pts){let c=clusters.find(c=>c.c.distanceTo(p)<.3);if(!c){c={c:p.clone(),ps:[]};clusters.push(c);}c.ps.push(p);c.c.multiplyScalar(c.ps.length-1).add(p).multiplyScalar(1/c.ps.length);}
    const rc=new THREE.Raycaster(),hullR=(a,y)=>{const dir=new V3(Math.sin(a),0,Math.cos(a));rc.set(new V3(0,y,0).addScaledVector(dir,3),dir.clone().negate());const h=hull&&rc.intersectObject(hull,false)[0];return h?Math.hypot(h.point.x,h.point.z):.45;};
    /* the torn wires hanging out of the side (bits of the Metal mesh that the intact rocket doesn't have): cut them away... */
    let tornBox=null;
    {const met=sc.getObjectByName('Metal');if(met){const g=met.geometry,P=g.attributes.position,I=g.index||{count:P.count,getX:i=>i},n=P.count,par=[...Array(n).keys()],fd=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x;};
      const byK=new Map();for(let i=0;i<n;i++){const k=P.getX(i).toFixed(4)+','+P.getY(i).toFixed(4)+','+P.getZ(i).toFixed(4);if(byK.has(k))par[fd(i)]=fd(byK.get(k));else byK.set(k,i);}
      for(let t=0;t<I.count;t+=3){par[fd(I.getX(t))]=fd(I.getX(t+1));par[fd(I.getX(t+1))]=fd(I.getX(t+2));}
      const box=new Map();for(let i=0;i<n;i++){const r=fd(i);let b=box.get(r);if(!b){b={mn:new V3(1e9,1e9,1e9),mx:new V3(-1e9,-1e9,-1e9)};box.set(r,b);}const v=new V3(P.getX(i),P.getY(i),P.getZ(i));b.mn.min(v);b.mx.max(v);}
      const torn=r=>{const b=box.get(r),c=b.mn.clone().add(b.mx).multiplyScalar(.5);return c.x>.3&&c.y>.05&&c.y<.4&&c.z<-.05&&c.z>-.4;};
      const keep=[];for(let t=0;t<I.count;t+=3){const r=fd(I.getX(t));if(!torn(r))keep.push(I.getX(t),I.getX(t+1),I.getX(t+2));else{const bx=box.get(r);tornBox=tornBox?tornBox.union(new THREE.Box3(bx.mn,bx.mx)):new THREE.Box3(bx.mn.clone(),bx.mx.clone());}}
      const ng=g.clone();ng.setIndex(keep);met.geometry=ng;for(const c of met.children)if(c.userData.ink)c.geometry=ng;}}
    /* ...and a bolted service hatch where they came out, with the cables run neatly down the hull in a steel conduit */
    {const tc=tornBox?tornBox.getCenter(new V3()):new V3(.42,.2,-.2),aw=Math.atan2(tc.x,tc.z),ty0=tornBox?tornBox.min.y-.05:.1,ty1=tornBox?tornBox.max.y+.13:.4;clusters.push({hatch:true,ac:aw,a0:-.3,a1:.3,y0:Math.max(.02,ty0),y1:ty1});
      const pts=[];for(let k=0;k<=7;k++){const y=Math.max(.02,ty0)+.02-k*.016,a=aw+.06*Math.sin(k*.3);const r=hullR(a,y)+.02;pts.push(new V3(Math.sin(a)*r,y,Math.cos(a)*r));}
      const tg=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.018,8,false),tm=new THREE.Mesh(tg,RKM.Cable);tm.name='Conduit';const ink=new THREE.Mesh(tg,rkInk);ink.userData.ink=1;ink.raycast=()=>{};tm.add(ink);sc.add(tm);}
    for(const C of clusters){if(!C.hatch&&(C.ps.length<6||!hull))continue;let a0=1e9,a1=-1e9,y0=1e9,y1=-1e9,ac;
      if(C.hatch){({ac,a0,a1,y0,y1}=C);}
      else{ac=Math.atan2(C.c.x,C.c.z);for(const p of C.ps){let a=Math.atan2(p.x,p.z)-ac;a=Math.atan2(Math.sin(a),Math.cos(a));a0=Math.min(a0,a);a1=Math.max(a1,a);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y);}
        a0-=.06;a1+=.06;y0-=.03;y1+=.03;}
      const NA=10,NY=8,pos=[],uv=[],idx=[];
      for(let j=0;j<=NY;j++)for(let i=0;i<=NA;i++){const a=ac+a0+(a1-a0)*i/NA,y=y0+(y1-y0)*j/NY,dir=new V3(Math.sin(a),0,Math.cos(a));
        const q=new V3(0,y,0).addScaledVector(dir,hullR(a,y)+.014);pos.push(q.x,q.y,q.z);uv.push(i/NA,j/NY);}
      for(let j=0;j<NY;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i,b=a+1,c=a+NA+2,d=a+NA+1;idx.push(a,b,c,a,c,d);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
      const m=new THREE.Mesh(g,RKM.Plate);m.name='MetalPlate';sc.add(m);}   /* no ink shell: a single sheet would show it from the front; the plate's own dark rim is its outline */
    return sc;}
