/* ---------- sea caves: on planets big enough for them (radius 35 m and up), a few winding rock tunnels lie on the deep
   sea floor, swelling into a chamber part way along, with glowing pods inside. More, and longer, the bigger the planet.
   They come from the planet's own water layout (a seeded pattern), so nothing is saved and every visit finds them in the
   same place. You can swim in at either end; the walls and roof are solid (cavePen), and the third-person camera stays inside. */
const CAVE={st:null,R:0,n:-1,list:[],g:new THREE.Group()};scene.add(CAVE.g);
const CAVE_MIN_R=35,CAVE_WALL=.6;
const caveMat=new THREE.MeshStandardMaterial({color:0x8d877c,map:ROCK.map,bumpMap:ROCK.bump,bumpScale:2.2,roughness:.95,metalness:0,flatShading:true,side:THREE.DoubleSide});
const podMats=[0x6af7ff,0x9bff7a,0xff8ef0].map(c=>new THREE.MeshBasicMaterial({color:c}));
function caveRng(seed){let s=(seed>>>0)||1;return()=>(s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;}
function caveSync(){const W=state&&state.water,n=W?W.lakes.length:0;if(CAVE.st===state&&CAVE.R===R&&CAVE.n===n)return;
  CAVE.st=state;CAVE.R=R;CAVE.n=n;for(const c of CAVE.g.children.slice())c.traverse(o=>{if(o.geometry&&!o.userData.shared)o.geometry.dispose();});CAVE.g.clear();CAVE.list=[];
  if(!W||R<CAVE_MIN_R||!n||W.lakes[0][4]/* a basin somebody built (13c2) */)return;try{buildCaves(W);}catch(e){console.warn('caves',e);}}
function buildCaves(W){let h=7;for(const L of W.lakes)for(const v of L)h=(Math.imul(h,31)+Math.round(v*1e4))|0;const rnd=caveRng(h);
  const want=Math.min(4,1+Math.floor((R-CAVE_MIN_R)/12)),lakes=[...W.lakes].sort((a,b)=>b[3]-a[3]);
  for(let tries=0;tries<120&&CAVE.list.length<want;tries++){const L=lakes[tries%lakes.length],c=new V3(L[0],L[1],L[2]);
    /* a start somewhere in the deeper part of the lake */
    const off=new V3(rnd()-.5,rnd()-.5,rnd()-.5);off.addScaledVector(c,-off.dot(c)).normalize();const start=c.clone().applyAxisAngle(new V3().crossVectors(c,off).normalize(),rnd()*L[3]*.55/R).normalize();
    const ri=1.5+rnd()*.35,len=Math.round(10+Math.min(14,(R-CAVE_MIN_R)*.35)+rnd()*5),need=ri*2+CAVE_WALL+1.7;
    if(-groundH(start)<need)continue;
    if(CAVE.list.some(C=>C.pts[0].clone().normalize().angleTo(start)*R<C.len+len+4))continue;
    /* wander across the sea floor, staying where it is deep enough to cover the roof */
    let p=start.clone(),hd=new V3(rnd()-.5,rnd()-.5,rnd()-.5);hd.addScaledVector(p,-hd.dot(p)).normalize();const dirs=[p.clone()],STEP=2;
    for(let s=0;s<len/STEP;s++){hd.applyAxisAngle(p,(rnd()-.5)*.9);const ax=new V3().crossVectors(p,hd).normalize(),q=p.clone().applyAxisAngle(ax,STEP/R).normalize();
      if(-groundH(q)<need-.4)break;hd.applyAxisAngle(ax,STEP/R);hd.addScaledVector(q,-hd.dot(q)).normalize();p=q;dirs.push(p.clone());}
    if(dirs.length<5)continue;
    /* both mouths must open onto fairly level sea floor, not a cliff */
    const mouthOK=(a,b)=>{const out=a.clone().multiplyScalar(2).sub(b).normalize(),o2=a.clone().lerp(out,1.6).normalize();return Math.abs(groundH(out)-groundH(a))<.45&&Math.abs(groundH(o2)-groundH(a))<.8;};
    if(!mouthOK(dirs[0],dirs[1])||!mouthOK(dirs[dirs.length-1],dirs[dirs.length-2]))continue;
    makeCave(dirs,ri,rnd);}}
/* the centre line sits on the bed, low enough that the tube's floor is buried and you swim along the real sea floor */
function makeCave(dirs,ri,rnd){
  const ctrl=dirs.map(d=>d.clone().multiplyScalar(R+groundH(d)+ri*.62));
  const curve=new THREE.CatmullRomCurve3(ctrl,false,'centripetal'),N=Math.max(24,(ctrl.length-1)*7),pts=curve.getSpacedPoints(N);
  const cham=.3+rnd()*.4;                                         // where along it the chamber swells
  const rad=pts.map((_,i)=>{const t=i/N;return ri*(1+.55*Math.exp(-(((t-cham)/.13)**2))+.08*Math.sin(t*23+rnd()*6));});
  /* frames along the path, "up" = away from the planet */
  const T_=[],Nn=[],Bn=[];for(let i=0;i<=N;i++){const t=(i<N?pts[i+1].clone().sub(pts[i]):pts[i].clone().sub(pts[i-1])).normalize(),up=pts[i].clone().normalize(),b=new V3().crossVectors(t,up).normalize(),n=new V3().crossVectors(b,t);T_.push(t);Nn.push(n);Bn.push(b);}
  const S=16,jag=(i,j,o)=>1+.09*Math.sin(i*1.7+j*2.3+o)+.06*Math.sin(i*.6-j*3.1+o*2);
  const shell=(outer)=>{const pos=[],uv=[],idx=[];
    for(let i=0;i<=N;i++)for(let j=0;j<=S;j++){const a=j/S*Math.PI*2,r=(outer?rad[i]+CAVE_WALL:rad[i])*jag(i,j,outer?4:0);
      const v=pts[i].clone().addScaledVector(Nn[i],Math.cos(a)*r).addScaledVector(Bn[i],Math.sin(a)*r);pos.push(v.x,v.y,v.z);uv.push(i/4,j/S*3);}
    for(let i=0;i<N;i++)for(let j=0;j<S;j++){const a=i*(S+1)+j,b=a+1,c=a+S+2,d=a+S+1;if(outer)idx.push(a,b,c,a,c,d);else idx.push(a,c,b,a,d,c);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;};
  /* the lip at each open end, joining the inner and outer walls */
  const lip=i=>{const pos=[],idx=[],uv=[];for(let j=0;j<=S;j++){const a=j/S*Math.PI*2;for(const[o,r0]of[[0,rad[i]*jag(i,j,0)],[1,(rad[i]+CAVE_WALL)*jag(i,j,4)]]){const v=pts[i].clone().addScaledVector(Nn[i],Math.cos(a)*r0).addScaledVector(Bn[i],Math.sin(a)*r0);pos.push(v.x,v.y,v.z);uv.push(j/S*3,o);}}
    for(let j=0;j<S;j++){const a=j*2;idx.push(a,a+1,a+3,a,a+3,a+2);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;};
  const grp=new THREE.Group();for(const g of[shell(false),shell(true),lip(0),lip(N)]){const m=new THREE.Mesh(g,caveMat);m.castShadow=m.receiveShadow=true;m.userData.cave=1;grp.add(m);}
  /* glowing pods clinging to the walls and floor, thickest in the chamber */
  const pg=new THREE.IcosahedronGeometry(1,1);pg.userData=pg.userData||{};
  for(let k=0;k<14+Math.round(rnd()*8);k++){const t=Math.min(1,Math.max(0,cham+(rnd()-.5)*(k<8?.3:.9))),i=Math.round(t*N),a=Math.PI*(.75+rnd()*1.5)+(rnd()<.5?0:Math.PI*.5);
    const r=rad[i]*.93,pp=pts[i].clone().addScaledVector(Nn[i],Math.cos(a)*r).addScaledVector(Bn[i],Math.sin(a)*r);
    if(pp.length()<R+groundH(pp.clone().normalize())+.05)continue;                     // buried in the sea floor
    const m=new THREE.Mesh(pg,podMats[(rnd()*3)|0]);m.position.copy(pp);m.scale.setScalar(.09+rnd()*.12);grp.add(m);}
  CAVE.g.add(grp);
  const ctr=pts[N>>1].clone();let br=0;for(const q of pts)br=Math.max(br,q.distanceTo(ctr));
  CAVE.list.push({pts,rad,ctr,br:br+3,len:N*curve.getLength()/N,grp});}

/* how far your body pushes into cave rock at d, feet at y (0 = free). Two spheres: hips and chest. Open at both ends */
function cavePen(d,y){if(!CAVE.list.length||y==null||y<-1e8)return 0;const u=d.clone().normalize();let pen=0;
  for(const C of CAVE.list){const P0=u.clone().multiplyScalar(R+y);if(P0.distanceTo(C.ctr)>C.br)continue;
    for(const hgt of[.45,1.3]){const P=u.clone().multiplyScalar(R+y+hgt),L=C.pts.length-1;let best=null;
      for(let i=0;i<L;i++){const A=C.pts[i],B=C.pts[i+1],ab=_cv1.copy(B).sub(A),t0=_cv2.copy(P).sub(A).dot(ab)/ab.lengthSq();
        const t=Math.max(0,Math.min(1,t0)),dist=_cv2.copy(A).addScaledVector(ab,t).distanceTo(P);
        if(!best||dist<best.dist)best={dist,r:C.rad[i]+(C.rad[i+1]-C.rad[i])*t,open:(i===0&&t0<0)||(i===L-1&&t0>1)};}
      /* nearest to the line beyond one of its ends: you're in front of a mouth, which is open */
      if(!best||best.open)continue;const lo=best.r*.9-.32,hi=best.r+CAVE_WALL+.34;if(best.dist>lo&&best.dist<hi)pen=Math.max(pen,Math.min(best.dist-lo,hi-best.dist));}}
  return pen;}
const _cv1=new V3(),_cv2=new V3();
