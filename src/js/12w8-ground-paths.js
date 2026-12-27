/* ---------- painted paths (Build → Structure → Paths) ----------
   A path is a stroke painted on the planet's own ground; the ground's shader draws it (02z). What's saved is only the strokes, in order, in state.paths:
     {m: material (PATH_M), w: width in metres, s: side 0 none 1 stone kerb 2 wood, f: softness 0..1 (no side only), g: 1 = straight pattern, p: its points (pathPack)}
     {e:1, w, p} is a stroke of the eraser: it takes away what was painted before it, not after.
   PMAP (pathMap): the map round the planet the shader reads. Six faces of n by n texels in tiles of PATH_TL; each tile knows the pieces of stroke near it (T.segs), pathEval works
   out one place (how far inside the painted ground's outline, which piece is on top, what made the edge there), and only the tiles something changed in are worked out and sent
   again (pathSet). The outline is of everything painted together: where strokes cross they melt into one another.
   Edges: pathTrace walks along that outline, pathKerbs builds the stones or logs on it: none across an open end, over water, on a lot or in front of a bridge; a post
   where an edge stops. Far copies get a small map of their own (pathMini). The tool: PB (what's chosen), pathDown/pathMove/pathUp, pathTick; panel #pathPan */
const PATH_TL=32,PATH_REACH=1.32;
const PATH_F=[(u,v)=>[1,-v,-u],(u,v)=>[-1,-v,u],(u,v)=>[u,1,v],(u,v)=>[u,-1,-v],(u,v)=>[u,-v,1],(u,v)=>[-u,-v,-1]];
function pathOk(){return!!state&&!state.mine&&!state.atlV&&!state.bolV&&!state.magV&&!state.mecV&&!state.trpV&&!state.sparta&&!state.maze&&!state.sky&&theme!=='desert';}

/* ---- the points of a stroke as text: each direction in 32 bits (octahedron), base64 ---- */
function pathPack(P){const u=new Uint8Array(P.length*4);P.forEach((v,i)=>{const s=Math.abs(v.x)+Math.abs(v.y)+Math.abs(v.z);let a=v.x/s,b=v.y/s;if(v.z<0){const c=(1-Math.abs(b))*(a<0?-1:1);b=(1-Math.abs(a))*(b<0?-1:1);a=c;}
    const x=Math.round((a*.5+.5)*65535),y=Math.round((b*.5+.5)*65535);u.set([x&255,x>>8,y&255,y>>8],i*4);});let s='';for(let i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s);}
function pathUnpack(t){let s;try{s=atob(t||'');}catch(e){return[];}const P=[];for(let i=0;i+3<s.length;i+=4){let a=(s.charCodeAt(i)+256*s.charCodeAt(i+1))/65535*2-1,b=(s.charCodeAt(i+2)+256*s.charCodeAt(i+3))/65535*2-1;const z=1-Math.abs(a)-Math.abs(b);
    if(z<0){const c=(1-Math.abs(b))*(a<0?-1:1);b=(1-Math.abs(a))*(b<0?-1:1);a=c;}P.push(new V3(a,b,z).normalize());}return P;}
/* the hand's own line made smooth: even steps, then each point drawn towards its neighbours (more for a wide brush), the ends kept */
function pathSmooth(raw,w,Rr,line){const L=[raw[0].clone()];let st=Math.max(.22,Math.min(.5,w*.2))/Rr;let left=st;for(let i=1;i<raw.length;i++){let a=raw[i-1].clone();const b=raw[i];let d=a.distanceTo(b);while(d>left){a.lerp(b,left/d).normalize();L.push(a.clone());d=a.distanceTo(b);left=st;}left-=d;}
  const e=raw[raw.length-1];if(L.length>1&&L[L.length-1].distanceTo(e)<st*.5)L[L.length-1].copy(e);else if(L[L.length-1].distanceTo(e)>1e-5)L.push(e.clone());if(line)return L;
  const n=Math.round(5+w*7);for(let k=0;k<n;k++){let p=L[0].clone();for(let i=1;i<L.length-1;i++){const q=L[i].clone();L[i].multiplyScalar(2).add(p).add(L[i+1]).normalize();p=q;}}return L;}

/* ---- a stroke worked out: its pieces (short straight bits, the way it runs at each joint, metres walked) ---- */
const pathKey=s=>(s.e?'e':s.m+'|'+s.s+'|'+s.f+'|'+s.g)+'|'+s.w+'|'+s.p;
const PATH_C=new WeakMap();
function pathComp(s,Rr){const key=pathKey(s),o=PATH_C.get(s);if(o&&o.key===key&&o.R===Rr)return o;let P=s.P||pathUnpack(s.p);if(!P.length)P=[new V3(0,1,0)];
  if(P.length>2){const Q=[P[0]];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];const e=b.distanceToSquared(c)||1e-12;/* another point halfway, only where it turns */const t1=c.clone().sub(b),t0=b.clone().sub(a),t2=d.clone().sub(c),bend=Math.min(i?t0.dot(t1)/Math.sqrt(t0.lengthSq()*e):1,i<P.length-2?t2.dot(t1)/Math.sqrt(t2.lengthSq()*e):1);if(bend>.985){Q.push(c);continue;}Q.push(new V3().addScaledVector(a,-1).addScaledVector(b,9).addScaledVector(c,9).addScaledVector(d,-1).normalize(),c);}P=Q;}
  const dot=P.length<2||(P.length===2&&P[0].distanceTo(P[1])*Rr<.05);if(dot){const a=P[0],t=basisAt(a)[0].clone();P=[a,a.clone().addScaledVector(t,.03/Rr).normalize()];}
  const n=P.length-1,T=P.map((p,i)=>{const t=new V3().subVectors(P[Math.min(n,i+1)],P[Math.max(0,i-1)]);return t.addScaledVector(p,-t.dot(p)).normalize();}),U=[0];for(let i=0;i<n;i++)U.push(U[i]+P[i].distanceTo(P[i+1])*Rr);
  const M=PATH_BY[s.m]||PATH_M[0],mi=M.i||0,side=s.e?0:s.s||0,c={key,R:Rr,P,T,U,n,L:U[n],hw:s.w/2,e:!!s.e,dot,butt:!dot&&!s.e&&(side>0||!!M.al),side,soft:side||s.e?0:Math.round((s.f||0)*255),mat:mi+16*side+(s.g?64:0)+128*Math.round(s.w*10),al:!!M.al,g:s.g,fr:null};
  PATH_C.set(s,c);return c;}

/* ---- the map ---- */
function pathMap(Rr,n,small){const k=n/PATH_TL,M={R:Rr,n,k,D:PATH_F.map(()=>new Uint8Array(n*n*4)),tiles:[],C:[],base:[],S:new Float64Array(0),cnt:0,W:null,small,cube:null,tab:null,gpu:false};
  for(let f=0;f<6;f++)for(let j=0;j<k;j++)for(let i=0;i<k;i++){const at=(a,b)=>new V3(...PATH_F[f]((i+a)/k*2-1,(j+b)/k*2-1)).normalize(),c=at(.5,.5);M.tiles.push({f,i,j,c,r:Math.max(at(0,0).distanceTo(c),at(1,0).distanceTo(c),at(0,1).distanceTo(c),at(1,1).distanceTo(c))*Rr,segs:null,wet:null});}
  const im=M.D.map(D=>{const t=new THREE.DataTexture(D,n,n,THREE.RGBAFormat,THREE.UnsignedByteType);t.needsUpdate=true;return t;}),c=new THREE.CubeTexture(im,THREE.CubeReflectionMapping);c.format=THREE.RGBAFormat;c.minFilter=c.magFilter=THREE.LinearFilter;c.generateMipmaps=false;c.colorSpace=THREE.NoColorSpace;c.needsUpdate=true;M.cube=c;return M;}
function pathDrop(M){if(!M)return;M.cube.dispose();if(M.tab)M.tab.dispose();}
function pathTileOf(M,x,y,z){const ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z);let f,s,t;if(ax>=ay&&ax>=az){f=x>0?0:1;s=(x>0?-z:z)/ax;t=-y/ax;}else if(ay>=az){f=y>0?2:3;s=x/ay;t=(y>0?z:-z)/ay;}else{f=z>0?4:5;s=(z>0?x:-x)/az;t=-y/az;}
  const k=M.k,i=Math.min(k-1,Math.floor((s+1)*.5*k)),j=Math.min(k-1,Math.floor((t+1)*.5*k));return M.tiles[(f*k+j)*k+i];}
/* S: 12 numbers a piece: A, B, length on the unit ball ², metres walked at A, its length, stroke, middle's reach, - */
const PATH_E={D:-9,seg:-1,soft:0,lab:0,si:-1,v:0};
/* one place on the ball. lab: what the outline is there: 0 a stroke's side, 1 its open end, 2 the eraser, 3 water. v: which side of its stroke (metres) */
function pathEval(M,x,y,z,T){const S=M.S,G=T.segs||[],n=G.length,Rr=M.R,E=PATH_E;let D=-9,seg=-1,soft=0,lab=0,i=0,dx=0,dy=0,dz=0;E.si=-1;E.v=0;
  while(i<n){const st=S[G[i]*12+9],K=M.C[st];let best=1e9,bs=-1,bt=0;
    for(;i<n;i++){const o=G[i]*12;if(S[o+9]!==st)break;const bx=S[o+3]-S[o],by=S[o+4]-S[o+1],bz=S[o+5]-S[o+2],px=x-S[o],py=y-S[o+1],pz=z-S[o+2];let t=(px*bx+py*by+pz*bz)/S[o+6];const u=t<0?0:t>1?1:t,qx=px-bx*u,qy=py-by*u,qz=pz-bz*u,d=qx*qx+qy*qy+qz*qz;if(d<best){best=d;bs=G[i];bt=t;}}
    const o=bs*12,dist=Math.sqrt(best)*Rr,hw=K.hw;let ds=hw-dist,cap=0;
    if(K.e){if(-ds<D){D=-ds;lab=2;}continue;}
    if(K.butt){const u=S[o+7]+bt*S[o+8],a=Math.min(u,K.L-u);if(a<hw){const e=a<0?Math.min(hw-Math.sqrt(Math.max(0,dist*dist-a*a)),a):Math.min(ds,a);cap=a<=e+1e-9&&a<ds+(a<0?1e9:0)?1:0;ds=e;}}
    if(ds<-3)continue;const l=Math.sqrt(S[o+6]),ex=(S[o+3]-S[o])/l,ey=(S[o+4]-S[o+1])/l,ez=(S[o+5]-S[o+2])/l;let nd=Math.max(D,ds);
    /* two strokes that cross: the corner between them is rounded off (not where they run side by side) */
    if(D>-.8&&ds>-.8&&seg>=0){const c=dx*ex+dy*ey+dz*ez,k=.55*(1-c*c);if(k>.02){const h=Math.max(0,k-Math.abs(ds-D))/k;nd+=h*h*k*.25;}}
    if(ds>D){lab=cap;E.si=st;}if(ds>0||ds>D){seg=bs;soft=K.soft;dx=ex;dy=ey;dz=ez;}D=nd;}
  if(D>-9&&T.wet){_ptV.set(x,y,z);const w=waterDist(_ptV,T.wet)-.10;if(w<D){D=w;lab=3;}}
  if(E.si<0&&seg>=0)E.si=S[seg*12+9];E.D=D;E.seg=seg;E.soft=soft;E.lab=lab;return E;}
const _ptV=new THREE.Vector3();
function pathSideOf(M,E,x,y,z){if(E.seg<0)return 0;const S=M.S,o=E.seg*12,ax=S[o],ay=S[o+1],az=S[o+2],bx=S[o+3],by=S[o+4],bz=S[o+5];return x*(ay*bz-az*by)+y*(az*bx-ax*bz)+z*(ax*by-ay*bx);}
/* the lakes and bits of river near a tile (false: none) */
function pathWet(M,T){if(!M.W)return false;const c=T.c,W={lakes:M.W.lakes.filter(L=>Math.acos(Math.max(-1,Math.min(1,c.x*L[0]+c.y*L[1]+c.z*L[2])))*M.R<T.r+L[3]*1.4+5),rivers:[]};
  for(const v of M.W.rivers)if(waterDist(c,{lakes:[],rivers:[v]})<T.r+5)W.rivers.push(v);WATER_K.set(W,WATER_K.get(M.W)||1);return W.lakes.length+W.rivers.length?W:false;}
function pathRaster(M,T){const n=M.n,D=M.D[T.f],G=T.segs,i0=T.i*PATH_TL,j0=T.j*PATH_TL;if(!G||!G.length){for(let j=0;j<PATH_TL;j++)D.fill(0,((j0+j)*n+i0)*4,((j0+j)*n+i0+PATH_TL)*4);return;}
  if(T.wet==null)T.wet=pathWet(M,T);
  /* a block of 8 x 8 texels at a time, with only the pieces that can be the nearest somewhere in it */
  const PB8=8,rb=T.r/(PATH_TL/PB8)*1.15,B={segs:[],wet:false},S=M.S,ds=[],F=PATH_F[T.f];
  for(let bj=0;bj<PATH_TL;bj+=PB8)for(let bi=0;bi<PATH_TL;bi+=PB8){const c=F((i0+bi+4)/n*2-1,(j0+bj+4)/n*2-1),cl=1/Math.hypot(c[0],c[1],c[2]),x=c[0]*cl,y=c[1]*cl,z=c[2]*cl,L=B.segs;L.length=0;
    for(let i=0;i<G.length;){const st=S[G[i]*12+9],a=i;let m=1e9;for(;i<G.length;i++){const o=G[i]*12;if(S[o+9]!==st)break;const bx=S[o+3]-S[o],by=S[o+4]-S[o+1],bz=S[o+5]-S[o+2],px=x-S[o],py=y-S[o+1],pz=z-S[o+2];let t=(px*bx+py*by+pz*bz)/S[o+6];t=t<0?0:t>1?1:t;const qx=px-bx*t,qy=py-by*t,qz=pz-bz*t,d=Math.sqrt(qx*qx+qy*qy+qz*qz)*M.R;ds[i]=d;if(d<m)m=d;}
      if(m-rb>M.C[st].hw+PATH_REACH)continue;for(let k=a;k<i;k++)if(ds[k]<=m+2*rb)L.push(G[k]);}
    B.wet=false;if(T.wet&&L.length){_ptV.set(x,y,z);B.wet=waterDist(_ptV,T.wet)<rb*2+1.4?T.wet:false;}
    for(let j=bj;j<bj+PB8;j++)for(let i=bi;i<bi+PB8;i++){const k=((j0+j)*n+i0+i)*4;if(!L.length){D[k]=D[k+1]=D[k+2]=D[k+3]=0;continue;}const q=F((i0+i+.5)/n*2-1,(j0+j+.5)/n*2-1),l=1/Math.hypot(q[0],q[1],q[2]),E=pathEval(M,q[0]*l,q[1]*l,q[2]*l,B),s=E.seg+1;
      if(s<=0||E.D<-1.28){D[k]=D[k+1]=D[k+2]=D[k+3]=0;if(s>0){D[k]=s&255;D[k+1]=s>>8;D[k+3]=E.soft;}}else{D[k]=s&255;D[k+1]=s>>8;D[k+2]=Math.max(0,Math.min(255,Math.round(128+E.D*100)));D[k+3]=E.soft;}}}}
/* make the map show this list of strokes; works out only what's different. Returns the middles and reach of the tiles that changed */
function pathSet(M,list,W,all){const Rr=M.R,C=list.map(s=>pathComp(s,Rr)),old=M.C,ob=M.base,base=[];let n=0;for(const c of C){base.push(n);n+=c.n;}
  if(n>65000){C.length=0;n=0;}
  const dirty=new Set(),touch=(c,from)=>{const hw=c.hw+PATH_REACH,ts=M.tiles;let cc=c.cc;if(!cc){const m=new V3();for(const p of c.P)m.add(p);if(m.lengthSq()<1e-6)m.set(0,1,0);m.normalize();let r=0;for(const p of c.P)r=Math.max(r,p.distanceTo(m));cc=c.cc={m,r};}
    for(let t=0;t<ts.length;t++){const T=ts[t];if(T.c.distanceTo(cc.m)>cc.r+(T.r+hw)/Rr+.01)continue;for(let i=from||0;i<c.n;i++){const l=c.U[i+1]-c.U[i];if(T.c.distanceTo(c.P[i])*Rr<T.r+hw+l){dirty.add(T);break;}}}};
  if(all)for(const T of M.tiles){if(T.segs)dirty.add(T);T.wet=null;}
  const same=!all&&C.length===old.length&&C.every((c,i)=>c.n===old[i].n);let i0=0;
  if(same)C.forEach((c,i)=>{if(c!==old[i]&&c.key!==old[i].key){touch(old[i]);touch(c);}});
  else{while(!all&&i0<C.length&&i0<old.length&&C[i0].key===old[i0].key&&C[i0].R===old[i0].R)i0++;
    /* a stroke being drawn grows at its end: the part both have stays as it is */
    let from=0;const a=C[i0],b=old[i0];if(a&&b&&i0===C.length-1&&i0===old.length-1&&a.mat===b.mat&&a.hw===b.hw&&a.e===b.e&&a.soft===b.soft){while(from<a.n&&from<b.n&&a.P[from].distanceToSquared(b.P[from])<1e-9)from++;from=Math.max(0,from-2);const cut=Math.min(a.L,b.L)-a.hw-.1;while(from>0&&a.U[from]>cut)from--;}
    for(let i=i0;i<old.length;i++)touch(old[i],i===i0?from:0);for(let i=i0;i<C.length;i++)touch(C[i],i===i0?from:0);}
  M.C=C;M.base=base;M.W=W;M.cnt=n;if(M.S.length<n*12){const S=new Float64Array(Math.max(256,n*2)*12);S.set(M.S);M.S=S;i0=0;}
  const S=M.S;for(let k=same?0:i0;k<C.length;k++){const c=C[k];for(let i=0;i<c.n;i++){const o=(base[k]+i)*12,a=c.P[i],b=c.P[i+1];S[o]=a.x;S[o+1]=a.y;S[o+2]=a.z;S[o+3]=b.x;S[o+4]=b.y;S[o+5]=b.z;S[o+6]=Math.max(1e-14,a.distanceToSquared(b));S[o+7]=c.U[i];S[o+8]=c.U[i+1]-c.U[i];S[o+9]=k;}}
  for(const T of dirty)T.segs=[];
  if(dirty.size)C.forEach((c,k)=>{const hw=c.hw+PATH_REACH,b=base[k],cc=c.cc||(touch0(c),c.cc);for(const T of dirty){if(T.c.distanceTo(cc.m)>cc.r+(T.r+hw)/Rr+.01)continue;for(let i=0;i<c.n;i++)if(T.c.distanceTo(c.P[i])*Rr<T.r+hw+c.U[i+1]-c.U[i])T.segs.push(b+i);}});
  function touch0(c){const m=new V3();for(const p of c.P)m.add(p);if(m.lengthSq()<1e-6)m.set(0,1,0);m.normalize();let r=0;for(const p of c.P)r=Math.max(r,p.distanceTo(m));c.cc={m,r};}
  for(const T of dirty)pathRaster(M,T);
  /* the pieces, for the shader */
  const rows=Math.max(1,Math.ceil(n/256));if(!M.tab||M.tab.image.height<rows){if(M.tab)M.tab.dispose();const h=Math.max(4,1<<Math.ceil(Math.log2(rows)));M.tab=new THREE.DataTexture(new Float32Array(1024*h*4),1024,h,THREE.RGBAFormat,THREE.FloatType);M.tab.minFilter=M.tab.magFilter=THREE.NearestFilter;}
  const A=M.tab.image.data;C.forEach((c,k)=>{const dt=c.dot;for(let i=0;i<c.n;i++){const o=(base[k]+i)*16,g=c.g&&c.al,j=g?0:i,a=g?c.fr?c.fr[0]:c.P[0]:c.P[i],b=g?c.fr?c.fr[1]:c.P[Math.min(c.n,4)]:c.P[i+1];let ax=a,bx=b;
      if(g){const t=new V3().subVectors(b,a);t.addScaledVector(a,-t.dot(a)).normalize();bx=a.clone().addScaledVector(t,.02).normalize();}
      const t0=c.T[i],t1=c.T[i+1];A[o]=ax.x;A[o+1]=ax.y;A[o+2]=ax.z;A[o+3]=c.U[i];A[o+4]=bx.x;A[o+5]=bx.y;A[o+6]=bx.z;A[o+7]=c.U[i+1];A[o+8]=t0.x;A[o+9]=t0.y;A[o+10]=t0.z;A[o+11]=c.mat;A[o+12]=t1.x;A[o+13]=t1.y;A[o+14]=t1.z;A[o+15]=k;}});
  M.tab.needsUpdate=true;pathSend(M,dirty);return dirty;}
/* only the changed tiles go to the graphics card */
function pathSend(M,dirty){const p=renderer.properties.get(M.cube);if(!p.__webglTexture||!p.__webglInit||dirty.size>M.tiles.length*.35||M.small){M.cube.images.forEach(t=>t.needsUpdate=true);M.cube.needsUpdate=true;return;}
  const gl=renderer.getContext();renderer.state.bindTexture(gl.TEXTURE_CUBE_MAP,p.__webglTexture);for(const[k,v]of[[gl.UNPACK_FLIP_Y_WEBGL,false],[gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false],[gl.UNPACK_ALIGNMENT,4],[gl.UNPACK_ROW_LENGTH,M.n]])gl.pixelStorei(k,v);
  for(const T of dirty)gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X+T.f,0,T.i*PATH_TL,T.j*PATH_TL,PATH_TL,PATH_TL,gl.RGBA,gl.UNSIGNED_BYTE,M.D[T.f],(T.j*PATH_TL*M.n+T.i*PATH_TL)*4);
  gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0);}
/* how far inside a painted path (metres, less than 0 outside), and which stroke */
function pathAtDir(d){const M=PMAP;if(!M||!M.C.length)return null;const T=pathTileOf(M,d.x,d.y,d.z);if(!T.segs||!T.segs.length)return null;const E=pathEval(M,d.x,d.y,d.z,T);return E.seg<0?null:{D:E.D,i:M.S[E.seg*12+9]};}

/* ---- the materials' pictures: two stacks of layers, filled straight from the pictures, once a path is first needed ---- */
function pathTex2(){if(PTEX.job)return PTEX.job;const S=PTEX.size=GFX.q==='low'?512:1024,gl=renderer.getContext(),TA=gl.TEXTURE_2D_ARRAY,n=PATH_LAY.length,SN=GFX.q==='low'||GFX.q==='medium'?512:1024,mk=(fmt,S)=>{const lv=Math.log2(S)+1,g=gl.createTexture();renderer.state.bindTexture(TA,g);gl.texStorage3D(TA,lv,fmt,S,S,n);
      for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(TA,k,v);
      const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(TA,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      /* three only binds it: it's ours, already made */const t=new THREE.DataArrayTexture(null,S,S,n),p=renderer.properties.get(t);p.__webglTexture=g;p.__webglInit=true;p.__version=t.version;return[t,g];};
  const[A,ga]=mk(gl.SRGB8_ALPHA8,S),[B,gb]=mk(gl.RGBA8,SN);
  const put=async(k,g,l,S)=>{const b=await ASSET.load('img/'+k),im=await createImageBitmap(new Blob([b],{type:'image/webp'}),{colorSpaceConversion:'none',premultiplyAlpha:'none',resizeWidth:S,resizeHeight:S,resizeQuality:'high'});
    renderer.state.bindTexture(TA,g);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0);gl.texSubImage3D(TA,0,0,0,l,S,S,1,gl.RGBA,gl.UNSIGNED_BYTE,im);im.close();};
  return PTEX.job=(async()=>{for(let i=0;i<n;i++)await Promise.all([put('pt_'+PATH_LAY[i].id,ga,i,S),put('pt_'+PATH_LAY[i].id+'_n',gb,i,SN)]);for(const g of[ga,gb]){renderer.state.bindTexture(TA,g);gl.generateMipmap(TA);}PATH_U.uPa.value=A;PATH_U.uPn.value=B;PATH_U.uPOk.value=1;})().catch(e=>{console.warn('paths',e);PTEX.job=null;});}

/* ---- keeping the map right: called after anything that may have changed the strokes, the water, the lots ---- */
const pathN=Rr=>Math.max(128,Math.min(1024,Math.ceil(Rr*22/64)*64));
function pathList(){const L=state&&Array.isArray(state.paths)&&pathOk()?state.paths:[];return PB.live?[...L,PB.live]:L;}
function pathSync(all){const L=pathList();if(!L.length&&!(PMAP&&PMAP.C.length)){PATH_U.uPOn.value=PB.on?1:0;if(PMAP&&PMAP.R!==R){pathDrop(PMAP);PMAP=null;PATH_U.uPm.value=null;}return;}
  if(PMAP&&(PMAP.R!==R||PMAP.st!==PATH_ST())){pathDrop(PMAP);PMAP=null;pathKerbClear();}if(!PMAP){PMAP=pathMap(R,pathN(R));PMAP.st=PATH_ST();}pathTex2();
  const D=pathSet(PMAP,L,state.water||{lakes:[],rivers:[]},all);PATH_U.uPm.value=PMAP.cube;PATH_U.uPs.value=PMAP.tab;PATH_U.uPN.value=PMAP.n;PATH_U.uPOn.value=L.length||PB.on?1:0;pathKerbs(D);}
const PATH_ST=()=>(state.visit||'home'+active);/* not here(): this runs at boot, before file 14 */
/* a far copy's own small map (14 miniGround; R and state are that world's for the moment) */
function pathMini(st,U){for(const k in PATH_U)U[k]={value:PATH_U[k].value};U.uPa=PATH_U.uPa;U.uPn=PATH_U.uPn;U.uPOk=PATH_U.uPOk;U.uPOn={value:0};U.uPbD={value:new THREE.Vector4()};U.uPx={value:0};U.uPK={value:1};U.uPm={value:null};U.uPs={value:null};
  const L=Array.isArray(st.paths)&&!st.mine&&!st.sky?st.paths:[];if(!L.length)return;const key=L.map(pathKey).join(';')+JSON.stringify(st.water||0).length+'|'+R;let M=PATH_MINI.get(key);
  if(!M){const pc=L.map(s=>({...s}));M=pathMap(R,Math.min(256,Math.max(128,Math.ceil(R*8/64)*64)),1);pathSet(M,pc,st.water||{lakes:[],rivers:[]});PATH_MINI.set(key,M);if(PATH_MINI.size>4){const k=PATH_MINI.keys().next().value;pathDrop(PATH_MINI.get(k));PATH_MINI.delete(k);}}
  pathTex2();U.uPm.value=M.cube;U.uPs.value=M.tab;U.uPN={value:M.n};U.uPOn.value=1;}
{const r0=rebuild;/* while the game is still starting, later files' names aren't there yet: wait until it has */const late=()=>{if($('boot'))setTimeout(late,30);else pathSync();};rebuild=function(){const r=r0.apply(this,arguments);if($('boot')){late();return r;}try{pathSync();}catch(e){console.error('paths',e);}return r;};}
{const c0=commit;commit=function(){const r=c0.apply(this,arguments);try{pathEnv();}catch(e){console.error('paths',e);}return r;};}
/* lots, bridges, water: where edges can't be */
function pathEnv(){if(!PMAP||!PMAP.C.length)return;const w=JSON.stringify(state.water||0),l=JSON.stringify(state.lots||0)+JSON.stringify(state.fills||0)+Object.values(state.items).filter(x=>BR[x.type]&&!x.lot).map(x=>x.type+x.p.map(v=>v.toFixed(4))).join();
  if(PKERB.water!=null&&PKERB.water!==w){PKERB.water=w;PKERB.env=l;pathSync(true);}else if(PKERB.env!==l){PKERB.env=l;pathKerbs(null);}PKERB.water=w;}

/* ---------- the edges ---------- */
function pathKerbClear(){if(PKERB.g)for(const c of PKERB.g.children.slice()){c.geometry.dispose();PKERB.g.remove(c);}PKERB.loops=[];PKERB.hash.clear();}
/* walk along the outline from d; returns the closed loop [{p, lab, si, v}] */
const PATH_STEP=.12;
function pathGrad(M,p,E0,g){const e=.03/M.R,ax=basisAt(p)[0],t1=ax.clone(),t2=new V3().crossVectors(p,t1),f=t=>{const x=p.x+t.x*e,y=p.y+t.y*e,z=p.z+t.z*e,l=1/Math.hypot(x,y,z);return pathEval(M,x*l,y*l,z*l,pathTileOf(M,x,y,z)).D;};const a=f(t1),b=f(t2),c=f(t1.clone().negate()),d=f(t2.clone().negate());g.copy(t1).multiplyScalar(a-c).addScaledVector(t2,b-d);const l=g.length();if(l>1e-9)g.multiplyScalar(1/l);return l/(2*.03);}
function pathTrace(M,d,been){const g=new V3(),p=d.clone(),ev=()=>pathEval(M,p.x,p.y,p.z,pathTileOf(M,p.x,p.y,p.z)),fix=()=>{for(let k=0;k<4;k++){const D=ev().D;if(Math.abs(D)<.004)break;if(D<-3)return false;const s=pathGrad(M,p,D,g);if(s<.05)return false;p.addScaledVector(g,-D/Math.max(.5,Math.min(1.5,s))/M.R*.95).normalize();}return Math.abs(ev().D)<.05;};
  if(!fix())return null;const p0=p.clone(),out=[],seen=new Map();const rec=()=>{const E=ev();out.push({p:p.clone(),lab:E.lab,si:E.si,v:pathSideOf(M,E,p.x,p.y,p.z)});been.add(pathCell(p,.3));};rec();
  for(let k=0;k<30000;k++){pathGrad(M,p,0,g);const t=new V3().crossVectors(g,p).normalize();/* the painted side is always on the left */p.addScaledVector(t,PATH_STEP/M.R).normalize();if(!fix())return out.length>8?out:null;if(k>4&&p.distanceTo(p0)*M.R<PATH_STEP*.8)return out;/* where two outlines just touch, the walk may never see its start again: end it where it meets itself */const c=pathCell(p,.12),o=seen.get(c);if(o!=null&&out.length-o>24&&out[o].p.distanceTo(p)*M.R<.07)return out.slice(o);seen.set(c,out.length);rec();}return null;}
const pathCell=(p,s)=>Math.floor(p.x*R/s)+','+Math.floor(p.y*R/s)+','+Math.floor(p.z*R/s);
/* D: the tiles that changed (null: only look again at where the edges may stand) */
function pathKerbs(D){const t0=performance.now(),M=PMAP;if(!PKERB.g){PKERB.g=new THREE.Group();PKERB.g.name='pathKerbs';scene.add(PKERB.g);}
  if(!M||!M.C.some(c=>c.side)){pathKerbClear();return;}
  let L=PKERB.loops;if(D){const S=D,keep=[];for(const l of L){if(l.some(q=>S.has(pathTileOf(M,q.p.x,q.p.y,q.p.z)))){pathLoopDrop(l);}else keep.push(l);}
    /* which stroke is which may have shifted (one before them was taken away): name them again */for(const l of keep)for(const q of l){const E=pathEval(M,q.p.x,q.p.y,q.p.z,pathTileOf(M,q.p.x,q.p.y,q.p.z));q.si=E.si;}
    const seen=new Set();for(const l of keep)for(const q of l)seen.add(pathCell(q.p,.3));const near=p=>{const s=.3/R;for(const x of[-s,0,s])for(const y of[-s,0,s])for(const z of[-s,0,s]){const k=pathCell({x:p.x+x,y:p.y+y,z:p.z+z},.3);if(seen.has(k))return true;}return false;};
    const v=new V3();M.C.forEach(c=>{if(!c.side)return;const seeds=[];if(c.dot)seeds.push([0,1],[0,-1]);else for(let i=0;i<=c.n;i++)seeds.push([i,1],[i,-1]);
      for(const[i,s]of seeds){v.crossVectors(c.P[i],c.T[i]).multiplyScalar(s*c.hw/R).add(c.P[i]).normalize();const T=pathTileOf(M,v.x,v.y,v.z);if(!S.has(T)&&!S.has(pathTileOf(M,c.P[i].x,c.P[i].y,c.P[i].z)))continue;if(Math.abs(pathEval(M,v.x,v.y,v.z,T).D)>.09||near(v))continue;
        const l=pathTrace(M,v,seen);if(l)keep.push(l);}});L=PKERB.loops=keep;}
  else for(const l of L)pathLoopDrop(l);
  PKERB.hash.clear();for(const l of L){if(!l.runs)l.runs=pathRuns(M,l);if(!l.ms)pathLoopMake(l);for(const r of l.runs)for(const p of r.p)PKERB.hash.set(pathCell(p,.12),r.side===1?.155:.10);}
  PKERB.cost=performance.now()-t0;}
function pathLoopDrop(l){for(const m of l.ms||[]){m.geometry.dispose();PKERB.g.remove(m);}l.ms=l.runs=null;}
/* cut a loop into the stretches that carry an edge */
function pathRuns(M,l){const n=l.length,side=new Array(n).fill(0),v=new V3(),br=[];for(const x of Object.values(state.items))if(BR[x.type]&&!x.lot&&x.p){const p=new V3(...x.p),f=new V3(...x.f);f.addScaledVector(p,-f.dot(p)).normalize();br.push([p,f,new V3().crossVectors(p,f),BR[x.type][0]/2+(BR[x.type][3]||.25),(BR[x.type][4]||1.3)/2+.3]);}
  for(let i=0;i<n;i++){const q=l[i],s=M.C[q.si]?.side||0;if(!s||q.lab===1||q.lab===3)continue;let ok=true;for(const F of LF.values())if(insideLot(F,q.p,.14)){ok=false;break;}
    if(ok)for(const[p,f,g,h,hw]of br){if(p.distanceTo(q.p)*R>h+hw+.25)continue;v.copy(q.p).sub(p).multiplyScalar(R);if(Math.abs(v.dot(f))<h&&Math.abs(v.dot(g))<hw){ok=false;break;}}if(ok)side[i]=s;}
  /* where the eraser cut right across a path it's open; where it only nibbled at its side the edge follows */
  let a=l.findIndex(q=>q.lab!==2);if(a>=0)for(let k=0;k<n;k++){const i=(a+k)%n;if(l[i].lab!==2)continue;let m=k;while(m<n&&l[(a+m)%n].lab===2)m++;const p=l[(a+k-1+n)%n],q=l[(a+m)%n];if(p.v*q.v<0)for(let j=k;j<m;j++)side[(a+j)%n]=0;k=m;}
  const runs=[],push=(i0,c,closed)=>{const p=[];for(let k=0;k<c;k++)p.push(l[(i0+k)%n].p);if(c*PATH_STEP>.55)runs.push({side:side[i0%n],p,closed,cap:[l[(i0-1+n)%n].lab===1,l[(i0+c)%n].lab===1]});};let s0=-1;for(let i=0;i<n;i++)if(side[i]!==side[(i-1+n)%n]){s0=i;break;}
  if(s0<0){if(side[0])push(0,n,true);}else for(let k=0;k<n;){const i=(s0+k)%n;let c=1;while(k+c<n&&side[(s0+k+c)%n]===side[i])c++;if(side[i])push(i,c,false);k+=c;}
  /* the walk leaves tiny steps in the line: even it out */
  for(const r of runs){const P=r.p=r.p.map(p=>p.clone()),m=P.length;for(let k=0;k<4;k++){const Q=P.map(p=>p.clone());for(let i=0;i<m;i++){if(!r.closed&&(i===0||i===m-1))continue;P[i].multiplyScalar(2).add(Q[(i-1+m)%m]).add(Q[(i+1)%m]).normalize();}}}
  return runs;}
var PKM=null;
function pathKerbMats(){if(PKM)return PKM;const tx=(k,m)=>{const t=new THREE.Texture();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;ASSET.load('img/pt_'+k).then(b=>createImageBitmap(new Blob([b],{type:'image/webp'}))).then(im=>{t.image=im;t.flipY=false;t.needsUpdate=true;m.map=t;m.color.set(0xffffff);m.needsUpdate=true;},e=>console.warn(e));};
  const ink=INKM.clone();ink.uniforms={w:{value:.013}};PKM={1:new THREE.MeshStandardMaterial({color:0xd6cbb6,vertexColors:true,roughness:.92}),2:new THREE.MeshStandardMaterial({color:0x8a6038,vertexColors:true,roughness:.85}),ink};
  for(const[i,k]of[[1,'kstone'],[2,'kwood']])ASSET.load('img/pt_'+k).then(()=>{},()=>{}).then(()=>{tx(k,PKM[i]);});return PKM;}
/* shapes swept along a line: rings of points, joined. Two copies: flat faces for the stone, smooth and shared corners for the ink round it */
function pathGeoNew(){return{P:[],U:[],C:[],I:[],K:[],KI:[]};}
/* rings: [[V3...]...]; uv(ring, point) ; col [r,g,b]; ends: colour of the two end faces */
function pathSweep(G,rings,uv,col,closed,endCol){const n=rings[0].length,b=G.K.length/3;for(const r of rings)for(const p of r)G.K.push(p.x,p.y,p.z);const tri=(a,c,d)=>G.KI.push(b+a,b+d,b+c),
    face=(a,c,d,e,ua,uc,ud,ue,cl)=>{const o=G.P.length/3;for(const[p,u]of[[a,ua],[c,uc],[d,ud],[e,ue]]){G.P.push(p.x,p.y,p.z);G.U.push(u[0],u[1]);G.C.push(cl[0],cl[1],cl[2]);}G.I.push(o,o+2,o+1,o,o+3,o+2);};
  const m=closed?n:n-1;for(let i=0;i<rings.length-1;i++)for(let j=0;j<m;j++){const k=(j+1)%n;face(rings[i][j],rings[i+1][j],rings[i+1][k],rings[i][k],uv(i,j),uv(i+1,j),uv(i+1,j+1),uv(i,j+1),col);tri(i*n+j,(i+1)*n+j,(i+1)*n+k);tri(i*n+j,(i+1)*n+k,i*n+k);}
  for(const[r,f]of[[0,1],[rings.length-1,0]]){const Q=rings[r],o=G.P.length/3,c=endCol||col;Q.forEach((p,j)=>{G.P.push(p.x,p.y,p.z);const a=j/n*6.283;G.U.push(.5+.12*Math.cos(a),.5+.12*Math.sin(a));G.C.push(c[0],c[1],c[2]);});for(let j=1;j<n-1;j++){if(f){G.I.push(o,o+j+1,o+j);tri(r*n,r*n+j,r*n+j+1);}else{G.I.push(o,o+j,o+j+1);tri(r*n,r*n+j+1,r*n+j);}}}}
function pathGeoEnd(G,side){const M=pathKerbMats(),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G.P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(G.U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(G.C,3));g.setIndex(G.I);const f=side===1?g.toNonIndexed():g;f.computeVertexNormals();
  const k=new THREE.BufferGeometry();k.setAttribute('position',new THREE.Float32BufferAttribute(G.K,3));k.setIndex(G.KI);k.computeVertexNormals();const a=new THREE.Mesh(f,M[side]),b=new THREE.Mesh(k,M.ink);a.castShadow=a.receiveShadow=true;b.userData.noShadow=1;for(const m of[a,b])m.raycast=()=>{};return[a,b];}
/* a post: square of stone with a cap, or a stout round stake */
function pathPost(G,p,t,side,rnd){const up=p,s=new V3().crossVectors(up,t),h0=groundH(p),at=(x,y,z)=>up.clone().multiplyScalar(R+h0+y).addScaledVector(t,z).addScaledVector(s,x),sh=.70+rnd()*.08;
  if(side===1){const sq=(r,y)=>[at(-r,y,-r),at(r,y,-r),at(r,y,r),at(-r,y,r)],uv=(i,j)=>[j*.28,i*.3];pathSweepUp(G,[sq(.155,-.12),sq(.150,.33)],uv,[sh,sh*.97,sh*.91]);pathSweepUp(G,[sq(.185,.33),sq(.190,.345),sq(.190,.395),sq(.165,.425)],uv,[sh*1.04,sh*1.01,sh*.95]);}
  else{const c=(r,y)=>Array.from({length:10},(_,k)=>{const a=k/10*6.2832;return at(Math.cos(a)*r,y,Math.sin(a)*r);});pathSweepUp(G,[c(.105,-.12),c(.10,.33),c(.085,.36)],(i,j)=>[j*.07,i*.35],[sh*.86,sh*.84,sh*.82],[1.35,1.28,1.12]);}}
/* the same with the rings going upwards (their outside is the other way round) */
function pathSweepUp(G,r,uv,c,e){pathSweep(G,r.map(q=>q.slice().reverse()),uv,c,true,e);}
function pathLoopMake(l){l.ms=[];if(!l.runs.length)return;let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let k=0;k<3;k++)rnd();const G={1:pathGeoNew(),2:pathGeoNew()},cnt={1:0,2:0},flush=s=>{if(!G[s].P.length)return;for(const m of pathGeoEnd(G[s],s)){PKERB.g.add(m);l.ms.push(m);}G[s]=pathGeoNew();cnt[s]=0;};
  for(const r of l.runs){const P=r.closed?[...r.p,r.p[0]]:r.p,n=P.length,U=[0];for(let i=1;i<n;i++)U.push(U[i-1]+P[i].distanceTo(P[i-1])*R);const L=U[n-1],S=r.side;let j=0;const at=u=>{u=Math.max(0,Math.min(L,u));while(j>0&&U[j]>u)j--;while(j<n-2&&U[j+1]<u)j++;return new V3().lerpVectors(P[j],P[j+1],(u-U[j])/Math.max(1e-6,U[j+1]-U[j])).normalize();},
      dir=u=>{const a=at(u-.10),b=at(u+.10),p=at(u);if(r.closed&&(u<.1||u>L-.1)){const c=at(.1),d=at(L-.1);b.copy(c);a.copy(d);}const t=b.sub(a);return t.addScaledVector(p,-t.dot(p)).normalize();};
    const want=S===1?.46:1.25,m=Math.max(1,Math.round(L/want)),e=L/m,gap=S===1?.008:.012;let cuts=[0];for(let k=1;k<m;k++)cuts.push(e*(k+(rnd()-.5)*.34));cuts.push(L);
    for(let k=0;k<m;k++){const a=cuts[k]+gap,b=cuts[k+1]-gap,q=Math.max(1,Math.ceil((b-a)/(S===1?.20:.26))),R0=[],dh=(rnd()-.5)*.016,dx=(rnd()-.5)*.014,sh=.68+rnd()*.16,wm=rnd()*.05,u0=rnd()*3,rr=.074+rnd()*.012;
      for(let i=0;i<=q;i++){const u=a+(b-a)*i/q,p=at(u),t=dir(u),s=new V3().crossVectors(p,t),h=groundH(p),pt=(x,y)=>p.clone().multiplyScalar(R+h+y).addScaledVector(s,x+dx);
        if(S===1){const en=i===0||i===q?.010:0;R0.push([pt(-.105+en,-.12),pt(-.105+en,.125+dh),pt(-.078,.155+dh-en),pt(.078,.155+dh-en),pt(.105-en,.125+dh),pt(.105-en,-.12)]);}
        else R0.push(Array.from({length:9},(_,c)=>{const A=c/9*6.2832;return pt(-Math.cos(A)*rr,.040+dh*.6+Math.sin(A)*rr);}));}
      for(const q2 of R0)q2.reverse();
      if(S===1){const V=[0,.24,.28,.44,.48,.72];pathSweep(G[1],R0,(i,c)=>[u0+(a+(b-a)*i/q)*.9,(V[c]??0)*.9+u0*.37],[sh+wm*.4,sh*.97+wm*.1,sh*.90-wm*.5],false);}else pathSweep(G[2],R0,(i,c)=>[c/9*.62+u0,(a+(b-a)*i/q)*.55],[sh,sh*.97,sh*.94],true,[1.45,1.36,1.18]);
      /* a short stake at each joint of the logs */
      if(S===2&&(k>0||r.closed)){const p=at(cuts[k]),t=dir(cuts[k]),s=new V3().crossVectors(p,t),h=groundH(p),hh=.150+rnd()*.03,o=.0,c=(rd,y)=>Array.from({length:8},(_,q2)=>{const A=q2/8*6.2832;return p.clone().multiplyScalar(R+h+y).addScaledVector(s,o+Math.cos(A)*rd).addScaledVector(t,Math.sin(A)*rd);});pathSweepUp(G[2],[c(.062,-.1),c(.058,hh),c(.046,hh+.016)],(i,c2)=>[c2*.06+u0,i*.2],[sh*.8,sh*.77,sh*.74],[1.35,1.26,1.08]);}
      if(++cnt[S]>=(S===1?46:18))flush(S);}
    if(!r.closed)for(const[k,u]of[0,L].entries())if(L>1.4||r.cap[k]||(!k&&!r.cap[1]))pathPost(G[S],at(u),dir(u),S,rnd);/* a short bit left over has one post, at its open end */}
  flush(1);flush(2);}
/* walking: the edge is a low step */
{const g0=fpGround;fpGround=function(d,y,tol){const h=g0.apply(this,arguments);if(PKERB.hash.size){const k=PKERB.hash.get(pathCell(d,.12));if(k){const g=groundH(d)+k;if(g>h&&(y==null||g<=y+.42))return g;}}return h;};}

/* stepping down off an edge isn't a fall: true within a pace of where you last stood on one */
function pathStep(h){if(!PKERB.hash.size)return h<.01;if(h<.02){if(PKERB.hash.has(pathCell(fp.p,.12)))PKERB.up=fp.p.clone();return h<.01;}return !!PKERB.up&&h<.2&&PKERB.up.distanceTo(fp.p)*R<.9;}

/* ---------- the tool ---------- */
function pathNew(m,P){const e=PB.mode==='erase',s=e?{e:1,w:PB.w}:{m:PB.m,w:PB.w,s:PB.s,...(PB.s?{}:{f:PB.f}),...(PB.g?{g:1}:{})};return s;}
function pathLive(e){const raw=PB.raw,line=PB.line,P=line?pathSmooth([raw[0],...pathArc(raw[0],raw[raw.length-1])],PB.w,R,true):pathSmooth(raw,PB.w,R);const s=pathNew();s.P=P;s.p='L'+(PB.n=(PB.n||0)+1);PB.live=s;return s;}
function pathArc(a,b){const L=a.angleTo(b)*R,n=Math.max(1,Math.ceil(L/.4)),ax=new V3().crossVectors(a,b).normalize();return Array.from({length:n},(_,i)=>i===n-1?b.clone():a.clone().applyAxisAngle(ax,L/R*(i+1)/n));}
function pathDown(e){if(!pathOk()){toast('The ground here can\'t be painted');return;}const d=pickSphere();if(!d)return;if(PB.mode==='edit'){const h=pathPick(d);PB.sel=h==null?-1:h;pathPan();return;}
  PB.raw=[d];PB.line=false;drag={type:'path'};pathLive();pathSync();}
function pathMove(e){aim(pointer);const d=pickSphere();if(!d||!PB.raw)return;PB.hov=d;PB.line=!!(e&&e.shiftKey);const l=PB.raw[PB.raw.length-1],g=l.distanceTo(d)*R;if(g<.05)return;if(g>.6&&!PB.line)PB.raw.push(...pathArc(l,d));else PB.raw.push(d);PB.dirty=1;}
function pathUp(){if(!PB.raw)return;pathLive();const s=PB.live;PB.live=null;PB.raw=null;const P=s.P;delete s.P;s.p=pathPack(P);
  if(s.e){/* the eraser went where nothing was painted: nothing to remember */const q=pathComp(s,R);let hit=false;const M=PMAP;pathSync();if(M&&PMAP)for(const p of q.P){for(const o of[0,-.95,.95]){const v=new V3().crossVectors(p,q.T[0]).multiplyScalar(o*q.hw/R).add(p).normalize(),a=pathAtDir(v);if(a&&a.D>-.4){hit=true;break;}}if(hit)break;}if(!hit){pathSync();return;}}
  begin();changed();state.paths=[...(state.paths||[]),s];if(s.e)pathTidy();else pathWeeds(s);pathSync();commit();}
function pathCancel(){PB.raw=null;PB.live=null;pathSync();}
/* strokes the eraser has wholly taken away needn't be kept, nor the eraser's own once nothing painted is left before them */
function pathTidy(){const L=state.paths,M=PMAP;pathSync();const alive=new Set();const v=new V3();L.forEach((s,i)=>{if(s.e)return;const c=pathComp(s,R);for(let k=0;k<=c.n;k++)for(const o of[0,-.5,.5,-.9,.9]){v.crossVectors(c.P[k],c.T[k]).multiplyScalar(o*c.hw/R).add(c.P[k]).normalize();const a=pathAtDir(v);if(a&&a.D>-.15){alive.add(i);return;}}});
  let any=false;const out=L.filter((s,i)=>{if(s.e)return any;if(alive.has(i)){any=true;return true;}return false;});if(out.length!==L.length)state.paths=out;if(!state.paths.length)delete state.paths;}
/* little wild plants under a new path are trodden down; a road, a crossing or parking bays also clear the wild trees and rocks that would stand on it (one undo step with the paint) */
function pathWeeds(s){const c=pathComp(s,R),road=!!PATH_BY[s.m]?.mk,W=road?{wplant:.1,stick:0,pebble:0,pine:.45,boulder:.5}:{wplant:.1};let n=0;for(const[k,it]of Object.entries(state.items)){if(it.lot||W[it.type]==null||it.type!=='wplant'&&!isWild(it))continue;const p=new V3(...it.p);let on=false;for(let i=0;i<=c.n&&!on;i++)on=p.distanceTo(c.P[i])*R<c.hw+W[it.type];if(on){if(W[it.type]>.2)n++;delete state.items[k];removeObj('items',k);}}
  if(n)toast(`Cleared ${n} tree${n>1?'s':''} and rock${n>1?'s':''} for the road`.replace('tree and rock','tree or rock'),true);}
function pathPick(d){const a=pathAtDir(d);return a&&a.D>-.12?a.i:null;}
/* change the chosen stroke */
function pathEdit(f){const s=(state.paths||[])[PB.sel];if(!s)return;if(!PB.ed){begin();changed();PB.ed=1;}const n={...s};f(n);if(n.s)delete n.f;else if(n.f==null)n.f=.35;state.paths=state.paths.map((x,i)=>i===PB.sel?n:x);pathSync();clearTimeout(PB.et);PB.et=setTimeout(()=>{PB.ed=0;commit();},400);}
function pathTick(dt){const on=tool==='path'&&!fp&&!intro;if(on!==PB.on){PB.on=on;pathPan();if(on)pathTex2();else{PATH_U.uPbD.value.w=0;if(PB.raw)pathCancel();PB.sel=-1;}PATH_U.uPOn.value=on||(PMAP&&PMAP.C.length)?1:0;}
  if(!on)return;const now=performance.now();if(PB.raw&&PB.dirty&&now-(PB.lt||0)>Math.max(30,PB.lc*2||0)){PB.dirty=0;pathLive();const t=performance.now();pathSync();PB.lt=performance.now();PB.lc=PB.lt-t;}
  const B=PATH_U.uPbD.value,I=PATH_U.uPbI.value;let d=null;if(pointer&&(!drag||drag.type==='path')){aim(pointer);d=pickSphere();}
  if(d&&PB.mode!=='edit'){B.set(d.x,d.y,d.z,PB.w/2);I.set(PB.mode==='erase'?-2:PB.raw?-1:(PATH_BY[PB.m]?.i??0),PB.s?0:PB.f,0,0);}else B.w=0;
  if(PB.mode==='edit')canvas.style.cursor=d&&pathPick(d)!=null?'pointer':'';else canvas.style.cursor=d?'crosshair':'';}
function pathSize(k){PB.w=Math.max(.5,Math.min(6,Math.round((PB.w+k)*10)/10));pathPan();}
/* ---- the panel ---- */
function pathIcon(){if(PB.icon)return PB.icon;return PB.icon=cv(128,128,(x,w,h)=>{x.drawImage(grassTex.image,0,0,w,h);const S=(lw,c)=>{x.strokeStyle=c;x.lineWidth=lw;x.lineCap='butt';x.beginPath();x.moveTo(24,140);x.bezierCurveTo(20,70,110,80,98,-14);x.stroke();};S(62,'#1b1720');S(56,'#e9e0cd');S(42,'#1b1720');S(39,'#8d8580');x.save();x.globalCompositeOperation='source-atop';let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let i=0;i<240;i++){const t=r(),u=1-t,a=u*u*u*24+3*u*u*t*20+3*u*t*t*110+t*t*t*98,b=u*u*u*140+3*u*u*t*70+3*u*t*t*80-t*t*t*14;x.fillStyle=['#a59c92','#7c7571','#b9ad9d','#94877b'][i%4];x.strokeStyle='#4a4440';x.lineWidth=1.6;x.beginPath();x.ellipse(a+(r()-.5)*30,b+(r()-.5)*20,5+r()*3,4+r()*2,r()*3,0,6.3);x.fill();x.stroke();}x.restore();}).toDataURL();}
const PATH_MK=['',...['M20 0V7M20 13v14M20 33v7M3 0V40M37 0V40','M8 5V35M20 5V35M32 5V35','M7 7V33M20 7V33M33 7V33M3 7h8M16 7h8M29 7h8M3 33h8M16 33h8M29 33h8'].map((d,i)=>`<svg class="pmk" viewBox="0 0 40 40" aria-hidden="true"><path d="${d}" fill="none" stroke="#efe7d2" stroke-width="${i===1?6:2.6}"/></svg>`)];/* the paint, on the button */
const PATH_SIDE_IC=['<svg viewBox="0 0 40 26"><rect width="40" height="26" fill="#5f9a3a"/><path d="M9 26C13 16 11 9 14 0h12c-1 9 3 16 1 26z" fill="#a98458"/></svg>','<svg viewBox="0 0 40 26"><rect width="40" height="26" fill="#5f9a3a"/><path d="M9 26C13 16 11 9 14 0h12c-1 9 3 16 1 26z" fill="#8f8780"/><path d="M8 26C12 16 10 9 13 0M28 26C30 16 26 9 27 0" stroke="#1b1720" stroke-width="7" fill="none"/><path d="M8 26C12 16 10 9 13 0M28 26C30 16 26 9 27 0" stroke="#efe7d6" stroke-width="4.4" fill="none"/></svg>',
  '<svg viewBox="0 0 40 26"><rect width="40" height="26" fill="#5f9a3a"/><path d="M9 26C13 16 11 9 14 0h12c-1 9 3 16 1 26z" fill="#a98458"/><path d="M8 26C12 16 10 9 13 0M28 26C30 16 26 9 27 0" stroke="#1b1720" stroke-width="7" fill="none"/><path d="M8 26C12 16 10 9 13 0M28 26C30 16 26 9 27 0" stroke="#8a5a33" stroke-width="4.4" fill="none"/></svg>'];
function pathPan(){let el=$('pathPan');if(!el){el=document.createElement('section');el.id='pathPan';el.setAttribute('aria-label','Paths');$('dock').parentNode.appendChild(el);
    el.addEventListener('pointerdown',e=>e.stopPropagation());
    el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset,ed=PB.mode==='edit';if(D.pm){PB.mode=D.pm;PB.sel=-1;}else if(D.pt){if(ed)pathEdit(s=>{s.m=D.pt;});else{/* a road starts as wide as one, with its kerb; afterwards your own width is back */const k=PATH_BY[D.pt]?.mk||0,k0=PATH_BY[PB.m]?.mk||0;if(k&&!k0)PB.own=[PB.w,PB.s,PB.f];if(k&&k!==k0)[PB.w,PB.s,PB.f]=[0,[4,1,0],[2.4,0,0],[4.4,1,0]][k];else if(!k&&k0&&PB.own)[PB.w,PB.s,PB.f]=PB.own;}PB.m=D.pt;if(PB.mode==='erase')PB.mode='paint';}else if(D.ps){const v=+D.ps;if(ed)pathEdit(s=>{s.s=v;});PB.s=v;if(PB.mode==='erase')PB.mode='paint';}
      else if(D.pg){const v=+D.pg;if(ed)pathEdit(s=>{if(v)s.g=1;else delete s.g;});PB.g=v;}else if(D.px==='del'){const k=PB.sel;PB.sel=-1;clearTimeout(PB.et);PB.ed=0;begin();changed();state.paths=state.paths.filter((_,i)=>i!==k);if(!state.paths.some(s=>!s.e))delete state.paths;pathSync();commit();}else if(D.px==='x'){setTool('look');}pathPan();canvas.focus();});
    el.addEventListener('input',e=>{const v=+e.target.value,ed=PB.mode==='edit';if(e.target.id==='ppW'){PB.w=v;if(ed)pathEdit(s=>{s.w=v;});}else{PB.f=v;if(ed)pathEdit(s=>{s.f=v;});}pathVals();});el.addEventListener('change',()=>canvas.focus());}
  el.classList.toggle('on',PB.on);if(!PB.on)return;const ed=PB.mode==='edit',s=ed?(state.paths||[])[PB.sel]:null;if(ed&&PB.sel>=0&&!s)PB.sel=-1;if(s){PB.m=s.m;PB.w=s.w;PB.s=s.s||0;if(s.f!=null)PB.f=s.f;PB.g=s.g?1:0;}
  const B=(at,v,on,h,t)=>`<button data-${at}="${v}" class="${on?'on':''}" aria-pressed="${!!on}"${t?` title="${t}"`:''}>${h}</button>`,off=ed&&!s,er=PB.mode==='erase';
  const h=`<header><b>Paths</b><button data-px="x" class="ppx" aria-label="Close">✕</button></header><div class="ppm">${B('pm','paint',PB.mode==='paint','Paint')}${B('pm','erase',er,'Erase')}${B('pm','edit',ed,'Change')}</div>`+(off?`<p>${(state.paths||[]).length?'Click a path to change it.':'No paths here yet. Paint one first.'}</p>`:`<div class="ppr"><label for="ppW">Width</label><input id="ppW" type="range" min=".5" max="6" step=".1" value="${PB.w}"><i id="ppWT"></i></div>`+(er?'':
    `<div class="pps">${PATH_M.map(m=>`<button data-pt="${m.id}" class="${PB.m===m.id?'on':''}" title="${m.name}" aria-label="${m.name}"><span data-im="${m.pic||m.id}"></span>${m.mk?PATH_MK[m.mk]:''}</button>`).join('')}</div><div class="ppn">${esc(PATH_BY[PB.m]?.name||'')}</div>
    <div class="ppe">${['Natural','Stone kerb','Wood edge'].map((n,i)=>B('ps',i,PB.s===i,PATH_SIDE_IC[i]+`<span>${n}</span>`)).join('')}</div>`+(PB.s?'':`<div class="ppr"><label for="ppF">Softness</label><input id="ppF" type="range" min="0" max="1" step=".05" value="${PB.f}"><i id="ppFT"></i></div>`)+
    (PATH_BY[PB.m]?.al?`<div class="ppm ppg">${B('pg',0,!PB.g,'Follow the path')}${B('pg',1,PB.g,'Straight rows')}</div>`:'')+(s?'<button data-px="del" class="ppd">Remove this path</button>':'')));
  if(el._h!==h){const k=document.activeElement?.id;el._h=h;el.innerHTML=h;if(k==='ppW'||k==='ppF')$(k)?.focus();pathThumbs(el);}pathVals();}
function pathVals(){const a=$('ppWT'),b=$('ppFT');if(a)a.textContent=PB.w.toFixed(1)+' m';if(b)b.textContent=Math.round(PB.f*100)+'%';}
function pathThumbs(el){for(const q of el.querySelectorAll('[data-im]')){const k=q.dataset.im,U=PB.th||(PB.th={});if(U[k]){q.style.backgroundImage=`url(${U[k]})`;continue;}ASSET.load('img/pt_'+k).then(b=>{U[k]=U[k]||URL.createObjectURL(new Blob([b],{type:'image/webp'}));for(const e of document.querySelectorAll(`#pathPan [data-im="${k}"]`))e.style.backgroundImage=`url(${U[k]})`;},()=>{});}}
