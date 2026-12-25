/* ---------- the wall kit WL ----------
   A wall's look is written once, straight, in wall space, and drawn on both faces of every piece: s metres along it from left to right as you look at that face (0..K.L), y metres up (0..K.H), n metres out of the face
   (0 = the face, 8 cm from the middle of the wall; + towards you, - into it). WL.add(id, {name, set, col, build(K), from, pic, dep}); tools/walls/BRIEF.md lists what K can do, the comments below say how.
   dep: how far it sticks out at most (usual .03): door frames get that much deeper.
   What the kit does by itself: openings for doors and windows, the low cut-away view, corners (every shape that reaches s = 0 or s = K.L exactly is lengthened or shortened by how far out it is, so it's mitred), open ends,
   the top edge, the inside of openings, the light version for far away, merging: one mesh for all plain colours (WLM.body: colour, roughness, metal, grain and glow per corner), one for the picture, one for glass.
   Near version (WL.NEAR m) and far version are both made from the same build(): far, a box is only its front, small shapes are left out and the smallest fronts go until at most WL.FAR_T triangles a face are left. */
var WL={by:{},NEAR:14,FAR_T:30,q:[],all:new Set(),ms:0,fr:-1,sync:0};
var WALL_SETS=[['wood','Wood and farm'],['stone','Stone, brick and clay'],['mod','Modern'],['metal','Metal and machines'],['toon','Cartoon and magic'],['old','Classics']];
{const PI=Math.PI,CUT=.7,TOPUP0=.044;
/* ================= the material of everything that isn't a picture ================= */
const GRAINS=['none','wood','stone','plaster','metal','cloth'],GN=128;
/* the grains: r colour (.5 = as it is), g b lean, a roughness (.5 = as it is); they repeat */
const grainTex=()=>{const D=new Uint8Array(GN*GN*4*GRAINS.length),N=GN;let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const noise=(nx,ny)=>{const G=new Float32Array(nx*ny).map(rn);return(u,v)=>{u*=nx;v*=ny;const i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,a=f*f*(3-2*f),b=g*g*(3-2*g),i0=i%nx,i1=(i+1)%nx,j0=(j%ny)*nx,j1=((j+1)%ny)*nx;return(G[j0+i0]*(1-a)+G[j0+i1]*a)*(1-b)+(G[j1+i0]*(1-a)+G[j1+i1]*a)*b;};};
  const A=noise(3,22),B=noise(5,60),C=noise(7,7),E=noise(24,24),F=noise(62,62),W=noise(2,5),Q=noise(3,GN);
  const H={none:()=>[.5,0],wood:(u,v)=>{const w=v+.035*W(u,v),r=.5+.5*Math.sin((w*9+A(u,v%1)*1.6)*PI*2),f=B(u,v);return[.40+.12*r+.14*f-(f<.16?.16:0),.5*r+.6*f];},stone:(u,v)=>{const c=C(u,v),e=E(u,v),f=F(u,v);return[.30+.20*c+.14*e+.10*f-(f<.12?.12:0),.8*c+.6*e+.35*f];},
    plaster:(u,v)=>{const c=C(u,v),e=E(u,v);return[.42+.12*c+.05*e,.7*c+.35*e];},metal:(u,v)=>{const c=C(u,v),f=Q(u,v);return[.43+.10*c+.05*f,.12*f];},cloth:(u,v)=>{const a=Math.sin(u*PI*2*32),b=Math.sin(v*PI*2*32);return[.45+.06*a*b+.05*C(u,v),.35*Math.max(a,b)];}};
  GRAINS.forEach((g,k)=>{const h=new Float32Array(N*N),off=k*N*N*4;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const[c,z]=H[g](i/N,j/N),q=j*N+i;h[q]=z;D[off+q*4]=Math.max(0,Math.min(255,c*255));}
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*N+i,dx=h[j*N+(i+1)%N]-h[j*N+(i+N-1)%N],dy=h[((j+1)%N)*N+i]-h[((j+N-1)%N)*N+i];D[off+q*4+1]=Math.max(0,Math.min(255,128-dx*110));D[off+q*4+2]=Math.max(0,Math.min(255,128-dy*110));D[off+q*4+3]=Math.max(0,Math.min(255,128+(.5-D[off+q*4]/255)*160));}});
  const t=new THREE.DataArrayTexture(D,N,N,GRAINS.length);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;};
let GT=null;
const bodyMat=(o={})=>{const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,...o});m.onBeforeCompile=s=>{s.uniforms.uWg={value:GT||(GT=grainTex())};
    s.vertexShader='attribute vec4 aC,aM;attribute vec2 aU;varying vec4 vWc,vWm;varying vec2 vWu;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWc=vec4(aC.rgb*aC.rgb*(aC.rgb*.305306011+.682171111)+.012522878*aC.rgb,aC.a);vWm=aM;vWu=aU;');
    s.fragmentShader='uniform highp sampler2DArray uWg;varying vec4 vWc,vWm;varying vec2 vWu;vec4 wlG;\n'+s.fragmentShader
      .replace('#include <map_fragment>','{float g=floor(vWm.z*255.+.5);wlG=mix(vec4(.5),texture(uWg,vec3(vWu,g)),step(.5,g)*vWm.w*2.);diffuseColor.rgb*=vWc.rgb*(.35+1.3*wlG.r);}')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vWm.x+(wlG.a-.5)*.5,.04,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vWm.y;')
      .replace('#include <normal_fragment_maps>','{vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);vec2 c=dFdx(vWu),d=dFdy(vWu);vec3 p=cross(b,normal),q=cross(normal,a),t=p*c.x+q*d.x,u=p*c.y+q*d.y;float e=max(dot(t,t),dot(u,u));if(e>0.)normal=normalize(normal+(t*(wlG.g-.502)+u*(wlG.b-.502))*inversesqrt(e)*.55*faceDirection);}')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vWc.rgb*vWc.a*6.;');};
  m.customProgramCacheKey=()=>'wall';return m;};
var WLM=WL.M={body:bodyMat(),glass:bodyMat({transparent:true,opacity:.28,depthWrite:false})};WLM.glass.customProgramCacheKey=()=>'wall';
/* a wall's picture: images/<id>.webp (+ _n lean and roughness, _g glow) as the floors' (01c); loaded when first drawn */
const PM=new Map(),picMat=(id,col)=>{let m=PM.get(id);if(m)return m;const glow=ASSET.has('img/'+id+'_g'),lean=ASSET.has('img/'+id+'_n'),map=flDot(col||'#888');map.colorSpace=THREE.SRGBColorSpace;m=new THREE.MeshStandardMaterial({map,normalMap:FL_FLAT,roughness:1,metalness:0,...(glow?{emissiveMap:FL_DARK,emissive:0xffffff,emissiveIntensity:1.5}:{})});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','vec4 flT=texture2D(normalMap,vNormalMapUv);float roughnessFactor=roughness*flT.b;').replace('#include <normal_fragment_maps>','{vec2 q=flT.rg*2.-1.;normal=normalize(tbn*vec3(q/sqrt(max(.05,1.-dot(q,q)))*.4*normalScale,1.));}');};m.customProgramCacheKey=()=>'floor';
  let st=0;const get=async(n,srgb)=>{const b=await ASSET.load('img/'+n),im=await createImageBitmap(new Blob([b],{type:'image/webp'}),{colorSpaceConversion:'none',premultiplyAlpha:'none'});ASSET.free('img/'+n);const t=new THREE.Texture(im);t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t;};
  m.userData.load=()=>{if(st||!ASSET.has('img/'+id))return st||Promise.resolve();return st=Promise.all([get(id,1),lean?get(id+'_n'):null,glow?get(id+'_g',1):null]).then(([c,n,g])=>{m.map=c;if(n)m.normalMap=n;if(g)m.emissiveMap=g;m.userData.ok=1;}).catch(e=>{console.warn('wall',id,e.message);setTimeout(()=>{st=0;},8000);});};
  m.onBeforeRender=()=>{if(!st)m.userData.load();};PM.set(id,m);return m;};
WL.picMat=picMat;

/* ================= colours ================= */
const _c=new THREE.Color(),RGB=h=>{_c.set(h);const o=[0,0,0];_c.getRGB(_c,THREE.SRGBColorSpace);o[0]=_c.r;o[1]=_c.g;o[2]=_c.b;return o;},CC=new Map();
/* K.c('#hex',{rough,metal,grain,gs: how strong the grain is (1), gk: how fine (1 = the picture covers 1 m)}) */
const colr=(h,o)=>{if(h&&h.rgb)return o?{...h,...o,g:o.grain?Math.max(0,GRAINS.indexOf(o.grain)):h.g}:h;const k=o?null:h;if(k!==null&&CC.has(k))return CC.get(k);const c={rgb:RGB(h),rough:.8,metal:0,g:0,gs:1,gk:1,glow:0,...o};if(o&&o.grain)c.g=Math.max(0,GRAINS.indexOf(o.grain));if(k!==null)CC.set(k,c);return c;};

/* ================= writing shapes ================= */
class Buf{constructor(){this.P=[];this.N=[];this.C=[];this.M=[];this.U=[];this.I=[];this.n=0;}
  geo(pic){if(!this.I.length)return null;const g=new THREE.BufferGeometry(),A=(n,a,k,T,norm)=>g.setAttribute(n,new THREE.BufferAttribute(new T(a),k,norm));A('position',this.P,3,Float32Array);const N=new Int8Array(this.n*4);for(let i=0;i<this.n;i++)for(let c=0;c<3;c++)N[i*4+c]=Math.round(this.N[i*3+c]*127);g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));
    if(pic)A('uv',this.U,2,Float32Array);else{A('aC',this.C,4,Uint8Array,true);A('aM',this.M,4,Uint8Array,true);A('aU',this.U,2,Float32Array);}g.setIndex(this.n>65535?new THREE.BufferAttribute(new Uint32Array(this.I),1):new THREE.BufferAttribute(new Uint16Array(this.I),1));g.computeBoundingSphere();return g;}}
const hash=(...a)=>{let h=2166136261;for(const x of a){const s=String(x);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}h^=124;h=Math.imul(h,16777619);}h^=h>>>13;h=Math.imul(h,1540483477);return(h^h>>>15)>>>0;};
const rng=s=>{let a=s|0;return(lo,hi)=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;const v=((t^t>>>14)>>>0)/4294967296;return lo===undefined?v:hi===undefined?v*lo:lo+(hi-lo)*v;};};
WL.hash=hash;WL.rng=rng;
/* small shapes everybody needs, light, one of each: WL.G.ball(), cyl(sides, top radius), cone, cube, disc, ring, drop, leaf. Size 1 across (cyl and cone: 1 high, standing along y) */
const GC={},once=(k,f)=>GC[k]||(GC[k]=f());
WL.G={ball:(n=8)=>once('b'+n,()=>new THREE.SphereGeometry(.5,n,Math.max(4,n*.7|0))),half:(n=8)=>once('h'+n,()=>new THREE.SphereGeometry(.5,n,Math.max(2,n>>1),0,PI*2,0,PI/2).rotateX(PI/2)),cyl:(n=8,t=1)=>once('c'+n+t,()=>new THREE.CylinderGeometry(.5*t,.5,1,n)),cone:(n=8)=>once('k'+n,()=>new THREE.ConeGeometry(.5,1,n)),
  /* a nail or rivet head: a low five-sided button */stud:()=>once('stud',()=>{const p=[],n=[],I=[];for(let i=0;i<6;i++){const a=i/6*PI*2;p.push(Math.cos(a)*.5,Math.sin(a)*.5,0);n.push(Math.cos(a)*.8,Math.sin(a)*.8,.6);}p.push(0,0,1);n.push(0,0,1);for(let i=0;i<6;i++)I.push(i,(i+1)%6,6);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(I);return g;}),
  cube:()=>once('q',()=>new THREE.BoxGeometry(1,1,1)),disc:(n=12)=>once('d'+n,()=>new THREE.CircleGeometry(.5,n)),ring:(t=.12,n=14)=>once('r'+t+n,()=>new THREE.TorusGeometry(.5-t,t,5,n)),rock:(q=0)=>once('s'+q,()=>{const g=new THREE.IcosahedronGeometry(.5,1),P=g.attributes.position,r=rng(q+3),m=new Map();for(let i=0;i<P.count;i++){const k=[0,1,2].map(c=>P.array[i*3+c].toFixed(3)).join();if(!m.has(k))m.set(k,.8+.35*r());for(let c=0;c<3;c++)P.array[i*3+c]*=m.get(k);}g.computeVertexNormals();return g;}),
  leaf:()=>once('l',()=>{const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(.42,.4,0,1);s.quadraticCurveTo(-.42,.4,0,0);const g=new THREE.ShapeGeometry(s,4),P=g.attributes.position;for(let i=0;i<P.count;i++)P.setZ(i,.16*Math.sin(P.getY(i)*PI)-Math.abs(P.getX(i))*.5);g.computeVertexNormals();return g;})};

/* one face of one piece. S = {L,H,top: where it's cut, side, sh:[f(n),f(n)] how much longer its ends are, a, b, s0, holes:[[s0,s1,y0,y1]], far, map(s,y,n,out), step: longest straight bit on a curve} */
function face(S,B,Q,W,def,seed){const L=S.L,top=S.top,H=S.H,far=S.far,EPS=1e-4;let raw=0,part=null,cB=B;const boxes=[];
  const put=(b,s,y,n,a,c,d)=>{if(raw){b.P.push(s,y,n);b.N.push(a,c,d);b.n++;return;}if(s<=EPS)s-=S.sh[0](n);else if(s>=L-EPS)s+=S.sh[1](n);S.map(s,y,n,a,c,d,b);b.n++;};
  let C=null,ou=0,ov=0,sw=0;const g255=v=>Math.max(0,Math.min(255,Math.round(v*255)));
  const vt=(s,y,n,a,c,d,k=1)=>{const b=cB,q=C;put(b,s,y,n,a,c,d);b.C.push(g255(q.rgb[0]*k),g255(q.rgb[1]*k),g255(q.rgb[2]*k),g255(q.glow/6));b.M.push(g255(q.rough),g255(q.metal),q.g,g255(q.gs*.5));const u=Math.abs(a)>.7?n:s,v=Math.abs(c)>.7?n:y;if(sw)b.U.push(v*q.gk+ou,u*q.gk+ov);else b.U.push(u*q.gk+ou,v*q.gk+ov);return b.n-1;};
  const quad=(a,b,c,d)=>cB.I.push(a,b,c,a,c,d);
  const R=rng(seed),stations=(a,b)=>{if(!S.step||b-a<S.step*1.01)return[a,b];const n=Math.ceil((b-a)/S.step),o=[];for(let i=0;i<=n;i++)o.push(a+(b-a)*i/n);return o;};
  /* the parts of a rectangle outside the openings and under the cut */
  const cut=(s0,s1,y0,y1,skip)=>{s0=Math.max(0,s0);s1=Math.min(L,s1);y1=Math.min(y1,top);if(s1-s0<.002||y1-y0<.002)return[];let l=[[s0,s1,y0,y1,0,0]];/* [4],[5]: its left, right end goes on in the next bit of the same shape */if(!skip)for(const[a,b,c,d]of S.holes){const o=[];for(const r of l){if(a>=r[1]-.001||b<=r[0]+.001||c>=r[3]-.001||d<=r[2]+.001){o.push(r);continue;}
      const lo=c>r[2]+.004,hi=d<r[3]-.004,j=lo||hi?1:0,A=a>r[0]+.004,Z=b<r[1]-.004;if(A)o.push([r[0],a,r[2],r[3],r[4],j]);if(Z)o.push([b,r[1],r[2],r[3],j,r[5]]);const x0=Math.max(a,r[0]),x1=Math.min(b,r[1]);if(lo)o.push([x0,x1,r[2],c,A?1:r[4],Z?1:r[5]]);if(hi)o.push([x0,x1,d,r[3],A?1:r[4],Z?1:r[5]]);}l=o;}return l;};
  const col=(c,o={})=>{C=colr(c);if(o.k!=null)C={...C,rgb:C.rgb.map(v=>v*o.k)};ou=R()*3;ov=R()*3;return C;};
  const end=i=>i?S.b:S.a,open=(s)=>s<=EPS?S.a!=='end':s>=L-EPS?S.b!=='end':false;/* an end that runs on into another piece or a corner needs no lid */
  /* a flat rectangle at n */
  const flat=(r,n,k=1)=>{const st=stations(r[0],r[1]);let p=null;for(const s of st){const a=vt(s,r[2],n,0,0,1,k),b=vt(s,r[3],n,0,0,1,k);if(p)quad(p[0],a,b,p[1]);p=[a,b];}};
  const K={L,H,s0:S.s0,side:S.side,in:!!S.in,a:S.a,b:S.b,far,cut:top<H-.01,holes:S.over?[...S.holes,...S.over]:S.holes,rnd:R,c:colr,glow:(h,s=1)=>colr(h,{glow:Math.min(6,s),rough:.6}),
    /* a colour a little lighter or darker, warmer or colder: K.vary(col, .1) */
    vary:(c,a=.08,r=R)=>{c=colr(c);const k=1+(r()-.5)*2*a,w=(r()-.5)*a*.6;return{...c,rgb:[c.rgb[0]*(k+w),c.rgb[1]*k,c.rgb[2]*(k-w)]};},
    /* a patch of the plain face */
    face(y0,y1,c,o={}){K._f=1;col(c);for(const r of cut(o.s0??0,o.s1??L,y0,y1))flat(r,o.n||0);},
    /* the picture on the face: it runs on along the whole wall; o.x o.y shift it, o.s0 o.s1 only a stretch of it, o.id another picture (with o.w o.h, metres it covers) */
    pic(y0,y1,o={}){K._f=1;const p={...def.pic,...o},b=Q.get(p.id)||Q.set(p.id,new Buf()).get(p.id),n=o.n||0;for(const r of cut(o.s0??0,o.s1??L,y0,y1)){let q=null;for(const s of stations(r[0],r[1])){const v=y=>{const e=s<=EPS?-S.sh[0](n):s>=L-EPS?S.sh[1](n):0;put(b,s,y,n,0,0,1);b.U.push((K.s0+s+e+(o.x||0))/p.w,1-(y+(o.y||0))/p.h);return b.n-1;},a=v(r[2]),d=v(r[3]);if(q)b.I.push(q[0],a,d,q[0],d,q[1]);q=[a,d];}}},
    /* a stone (board, brick...) of the picture lifted out of it, the picture on its face: pts its outline [[s,y],...] (convex), n how far, c the colour of its sides, o.b how much its edge is broken. Not in the far version: there the flat picture shows it anyway */
    lift(pts,n,c,o={}){if(far)return;const p={...def.pic,...o},Bq=Q.get(p.id)||Q.set(p.id,new Buf()).get(p.id),bb=o.b??.012;let ar=0;pts.forEach((q,i)=>{const r=pts[(i+1)%pts.length];ar+=q[0]*r[1]-r[0]*q[1];});if(ar<0)pts=pts.slice().reverse();col(c);
      const clip=(P,ax,v,sg)=>{const o=[];P.forEach((a,i)=>{const b=P[(i+1)%P.length],da=(a[ax]-v)*sg,db=(b[ax]-v)*sg;if(da>=0)o.push(a);if((da>0&&db<0)||(da<0&&db>0)){const t=da/(da-db),q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];q[ax]=v;o.push(q);}});return o;};
      const box=P=>P.reduce((r,q)=>[Math.min(r[0],q[0]),Math.max(r[1],q[0]),Math.min(r[2],q[1]),Math.max(r[3],q[1])],[99,-99,99,-99]);let l=[clip(clip(clip(clip(pts,0,0,1),0,L,-1),1,top,-1),1,0,1)];const seam=new Set();if(S.a!=='end')seam.add(0);if(S.b!=='end')seam.add(L);
      for(const h of S.holes){const o=[];for(const P of l){if(P.length<3)continue;const q=box(P);if(h[0]>=q[1]||h[1]<=q[0]||h[2]>=q[3]||h[3]<=q[2]){o.push(P);continue;}if(h[2]>q[2]+.03||h[3]<q[3]-.03)continue;if(h[0]>q[0]+.04)o.push(clip(P,0,h[0],-1));if(h[1]<q[1]-.04)o.push(clip(P,0,h[1],1));}l=o;}
      if(S.step){const o=[];for(const P of l){if(P.length<3)continue;const q=box(P),st=stations(q[0],q[1]);if(st.length<3){o.push(P);continue;}for(let i=0;i+1<st.length;i++){o.push(clip(clip(P,0,st[i],1),0,st[i+1],-1));if(i)seam.add(st[i]);}}l=o;}
      const pv=(s,y,z,a,c2,d)=>{const e=s<=EPS?-S.sh[0](z):s>=L-EPS?S.sh[1](z):0;put(Bq,s,y,z,a,c2,d);Bq.U.push((K.s0+s+e+(o.x||0))/p.w,1-(y+(o.y||0))/p.h);return Bq.n-1;};
      for(let P of l){P=P.filter((q,i)=>{const r=P[(i+1)%P.length];return Math.hypot(q[0]-r[0],q[1]-r[1])>.002;});const m=P.length;if(m<3)continue;const q0=box(P);if(q0[1]-q0[0]<.02||q0[3]-q0[2]<.02)continue;const b=Math.min(bb,(q0[1]-q0[0])*.25,(q0[3]-q0[2])*.25,n*.8);
        const E=P.map((q,i)=>{const r=P[(i+1)%m],x=r[0]-q[0],y=r[1]-q[1],d=Math.hypot(x,y),f=(Math.abs(x)<1e-5&&seam.has(q[0]))||(q[1]>=top-1e-5&&r[1]>=top-1e-5&&top<H-.01);return{x:y/d,y:-x/d,f};});
        const I0=[],O0=[],O=[];for(let i=0;i<m;i++){const e=E[(i+m-1)%m],f=E[i],q=P[i],be=e.f?0:b,bf=f.f?0:b,D=e.x*f.y-e.y*f.x;let s,y;if(Math.abs(D)<.05){s=q[0]-(e.x*be+f.x*bf)/2;y=q[1]-(e.y*be+f.y*bf)/2;}else{const u=-be,v=-bf;s=q[0]+(u*f.y-v*e.y)/D;y=q[1]+(v*e.x-u*f.x)/D;}
          const nx=(e.f?0:e.x)+(f.f?0:f.x),ny=(e.f?0:e.y)+(f.f?0:f.y),nl=Math.hypot(nx,ny)||1;I0.push(pv(s,y,n,0,0,1));O0.push(pv(q[0],q[1],n-(e.f&&f.f?0:b),nx/nl*.75,ny/nl*.75,.66));}
        for(let i=1;i+1<m;i++)Bq.I.push(I0[0],I0[i],I0[i+1]);for(let i=0;i<m;i++){const j=(i+1)%m;if(E[i].f)continue;Bq.I.push(O0[i],O0[j],I0[j],O0[i],I0[j],I0[i]);const e=E[i],a=P[i],r=P[j],t=n-b;quad(vt(a[0],a[1],o.n0??0,e.x,e.y,0,.5),vt(r[0],r[1],o.n0??0,e.x,e.y,0,.5),vt(r[0],r[1],t,e.x,e.y,0,1),vt(a[0],a[1],t,e.x,e.y,0,1));}}},
    /* a box with its edges broken: b how much (0 = sharp), o.sk its right end this much higher (crooked), o.ln leans out at the top by this, o.dark how dark its back edges are (.62: seams look deep), o.gr 'v'|'h' how the grain runs (usual: the long way),
       o.far 1 always in the far version, 0 never; o.skip 1 not cut by openings */
    box(s0,s1,y0,y1,n0,n1,c,o={}){const rs=cut(s0,s1,y0,y1,o.skip);if(!rs.length){col(c);return;}col(c);const c0=C,o0=ou,o1=ov,W=s1-s0,sm=(s0+s1)/2,vert=o.gr?o.gr==='v':y1-y0>W;
      if(far){if(o.far===0)return;for(const r of rs)boxes.push({r,n:Math.min(n1,.05),c:c0,a:(r[1]-r[0])*(r[3]-r[2])*(o.far?1e3:1)*(c0.glow?50:1)});return;}
      sw=vert?1:0;const dk=o.dark??.62;for(const r of rs){const h=r[3]-r[2],w=r[1]-r[0],b=Math.min(o.b??.008,h*.3,w*.3,Math.max(.0005,(n1-n0)*.6)),sk=o.sk?s=>o.sk*(s-sm)/W:()=>0,ln=o.ln?y=>o.ln*(y-y0)/(y1-y0):()=>0;
        const ring=s=>{const e=sk(s),a=r[2]+e,z=r[3]+e,p=n1+ln(r[2]),q=n1+ln(r[3]);return[vt(s,a,n0,0,-1,0,dk),vt(s,a,p-b,0,-1,0,.9),vt(s,a+b,p,0,0,1),vt(s,z-b,q,0,0,1),vt(s,z,q-b,0,1,0,1.04),vt(s,z,n0,0,1,0,dk)];};
        const fa=r[4]||open(r[0]),fb=r[5]||open(r[1]),e=[];if(b<.0012){/* small: just its faces */const st=stations(r[0],r[1]);let q=null;for(const s of st){const g=ring(s);if(q)for(const i of[0,2,4])quad(q[i],g[i],g[i+1],q[i+1]);q=g;}}
        else{const st=stations(fa?r[0]:r[0]+b,fb?r[1]:r[1]-b);let q=null;for(const s of st){const g=ring(s);if(q)for(let i=0;i<5;i++)quad(q[i],g[i],g[i+1],q[i+1]);else e[0]=g;q=g;}e[1]=q;}
        for(const i of[0,1]){if(i?fb:fa)continue;const s=r[i],d=i?1:-1,z=sk(s),a=r[2]+z+b,t=r[3]+z-b,p=n1+ln(r[2])-b,q=n1+ln(r[3])-b,A=vt(s,a,n0,d,0,0,dk),B1=vt(s,a,p,d,0,0,.95),C1=vt(s,t,q,d,0,0,.95),D=vt(s,t,n0,d,0,0,dk);if(i)quad(B1,A,D,C1);else quad(A,B1,C1,D);
          const g=e[i];if(g){const m=[A,B1,B1,C1,C1,D];for(let k=0;k<5;k++){const x=m[k],y=m[k+1];if(i){cB.I.push(g[k],y,g[k+1]);if(x!==y)cB.I.push(g[k],x,y);}else{cB.I.push(y,g[k],g[k+1]);if(x!==y)cB.I.push(x,g[k],y);}}}}}sw=0;},
    /* a moulding along the whole piece: prof [[n,y],...] from its foot to its top; o.y lifts it, o.s0 o.s1 only a stretch, o.door 0 = openings don't cut it */
    rail(prof,c,o={}){let P=prof.map(p=>[p[0],p[1]+(o.y||0)]);if(P[0][1]>P[P.length-1][1])P=P.reverse();const y0=Math.min(...P.map(p=>p[1])),y1=Math.max(...P.map(p=>p[1]));col(c);if(y1>top+.001)return;const rs=[];for(const r of cut(o.s0??0,o.s1??L,y0,Math.max(y1,y0+.003),o.door===0))if(r[2]<y0+.002&&r[3]>y1-.002)rs.push([r[0],r[1]]);
      if(far){for(const r of rs)boxes.push({r:[r[0],r[1],y0,y1],n:Math.min(.05,Math.max(...P.map(p=>p[0]))),c:C,a:(r[1]-r[0])*(y1-y0)*2});return;}
      const m=P.length-1,T=[];for(let i=0;i<m;i++){const dn=P[i+1][0]-P[i][0],dy=P[i+1][1]-P[i][1],l=Math.hypot(dn,dy)||1;T.push([-dn/l,dy/l]);}const nr=(i,e)=>{const j=e?i+1:i-1,a=T[i],b=T[j];if(!b||a[0]*b[0]+a[1]*b[1]<.72)return a;const x=a[0]+b[0],y=a[1]+b[1],l=Math.hypot(x,y);return[x/l,y/l];};
      for(const[s0,s1]of rs){for(let i=0;i<m;i++){const A=nr(i,0),Z=nr(i,1);let q=null;for(const s of stations(s0,s1)){const a=vt(s,P[i][1],P[i][0],0,A[0],A[1]),b=vt(s,P[i+1][1],P[i+1][0],0,Z[0],Z[1]);if(q)quad(q[0],a,b,q[1]);q=[a,b];}}
        for(const i of[0,1]){const s=i?s1:s0;if(open(s))continue;const n0=Math.min(0,...P.map(p=>p[0])),O=[[n0,P[0][1]],...P,[n0,P[m][1]]].map(p=>new THREE.Vector2(p[0],p[1])),t=THREE.ShapeUtils.triangulateShape(O,[]),id=O.map(p=>vt(s,p.y,p.x,i?1:-1,0,0,.92));/* shape in (n,y), seen from -s it's turned the right way round */for(const f of t)cB.I.push(...(i?[id[f[0]],id[f[2]],id[f[1]]]:[id[f[0]],id[f[1]],id[f[2]]]));}}},
    /* an upright: w wide in the middle at s, standing n out; round: a half trunk (o.k how thick at the top, o.sides) */
    post(s,w,y0,y1,n,c,o={}){if(!o.round)return K.box(s-w/2,s+w/2,y0,y1,o.n0??0,n,c,o);let l=[[y0,Math.min(y1,top)]];for(const h of S.holes)if(h[1]>s-w*.4&&h[0]<s+w*.4){const q=[];for(const[a,b]of l){if(h[3]<=a||h[2]>=b){q.push([a,b]);continue;}if(h[2]>a+.01)q.push([a,h[2]]);if(h[3]<b-.01)q.push([h[3],b]);}l=q;}
      col(c);if(far){for(const[a,b]of l)boxes.push({r:[Math.max(0,s-w/2),Math.min(L,s+w/2),a,b],n:Math.min(n,.05),c:C,a:w*(b-a)*3});return;}sw=1;const m=o.sides||7,rn=n-(o.n0??-.02);raw=0;for(const[a,b]of l){let q=null;for(const y of[a,b]){const k=1+((o.k??1)-1)*(y-y0)/(y1-y0),g=[];for(let i=0;i<=m;i++){const t=PI*(i/m),x=-Math.cos(t),z=Math.sin(t);g.push(vt(Math.max(.002,Math.min(L-.002,s+x*w/2*k)),y,(o.n0??-.02)+z*rn*k,x,0,z));}if(q)for(let i=0;i<m;i++)quad(q[i],q[i+1],g[i+1],g[i]);q=g;}
        /* its lid */const t=vt(s,b,0,0,1,0),g=[];for(let i=0;i<=m;i++){const a=PI*(i/m),k=1+((o.k??1)-1)*(b-y0)/(y1-y0);g.push(vt(Math.max(.002,Math.min(L-.002,s-Math.cos(a)*w/2*k)),b,(o.n0??-.02)+Math.sin(a)*rn*k,0,1,0));}for(let i=0;i<m;i++)cB.I.push(t,g[i],g[i+1]);}sw=0;},
    /* any small shape at a place: r = [rx,ry,rz] or just a turn in the face, sx sy sz its size. Left out where an opening or the cut would go through it (skip:0 = always there); far:1 = in the far version too */
    put(geo,c,s,y,n,o={}){const sx=o.sx??o.k??1,sy=o.sy??o.sx??o.k??1,sz=o.sz??o.sx??o.k??1;if(!geo.boundingBox)geo.computeBoundingBox();const bb=geo.boundingBox,hw=Math.max(Math.abs(bb.min.x),Math.abs(bb.max.x))*sx*.7,hh=Math.max(Math.abs(bb.min.y),Math.abs(bb.max.y))*sy*.7,rr=typeof o.r==='number'?[0,0,o.r]:o.r||[0,0,0],hs=Math.abs(rr[2])>.5&&Math.abs(rr[2])<2.6?[Math.max(hw,hh),Math.max(hw,hh)]:[hw,hh];
      col(c);if(far&&!o.far&&!part)return;if(!raw&&o.skip!==0){if(y+hs[1]>top||s<-.02||s>L+.02)return;for(const h of S.holes)if(s+hs[0]>h[0]&&s-hs[0]<h[1]&&y+hs[1]>h[2]&&y-hs[1]<h[3])return;}
      _e.set(...rr);_q.setFromEuler(_e);_m.compose(_p.set(s,y,n),_q,_s.set(sx,sy,sz));_n.getNormalMatrix(_m);const P=geo.attributes.position,N=geo.attributes.normal,V=geo.attributes.color,b=cB,i0=b.n,r0=raw;/* no mitre for these */
      for(let i=0;i<P.count;i++){_v.fromBufferAttribute(P,i).applyMatrix4(_m);_w.fromBufferAttribute(N,i).applyMatrix3(_n).normalize();const x=r0?_v.x:Math.max(EPS*1.5,Math.min(L-EPS*1.5,_v.x));vt(x,_v.y,_v.z,_w.x,_w.y,_w.z,V?V.getX(i):1);}
      const flip=sx*sy*sz<0;if(geo.index){const I=geo.index;for(let i=0;i<I.count;i+=3)b.I.push(i0+I.getX(i),i0+I.getX(i+(flip?2:1)),i0+I.getX(i+(flip?1:2)));}else for(let i=0;i<P.count;i+=3)b.I.push(i0+i,i0+i+(flip?2:1),i0+i+(flip?1:2));},
    /* a pipe, cable, rope or root through points [s,y,n]: r its thickness (radius), a number or f(0..1); o.sides 6, o.seg how many bits per point 4 */
    tube(pts,r,c,o={}){col(c);if(far&&!part)return;const cr=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),!!o.closed,'centripetal'),n=Math.max(1,o.straight?pts.length-1:(pts.length-1)*(o.seg||4)),m=o.sides||6,f=typeof r==='function'?r:()=>r,b=cB;let U=null,q=null;const T=new THREE.Vector3(),X=new THREE.Vector3(),pp=new THREE.Vector3();sw=0;
      for(let i=0;i<=n;i++){const u=i/n;if(o.straight){pp.set(...pts[i]);T.set(...pts[Math.min(n,i+1)]).sub(X.set(...pts[Math.max(0,i-1)])).normalize();}else{cr.getPoint(u,pp);cr.getTangent(u,T);}if(!U)U=new THREE.Vector3(0,0,1).addScaledVector(T,-T.z);if(U.lengthSq()<.01)U.set(1,0,0);U.addScaledVector(T,-U.dot(T)).normalize();X.crossVectors(T,U);const k=f(u);
        let gone=!raw&&(pp.y>top-.005||pp.x<-.01||pp.x>L+.01);if(!gone&&!raw&&o.skip!==0)for(const h of S.holes)if(pp.x>h[0]-k&&pp.x<h[1]+k&&pp.y>h[2]-k&&pp.y<h[3]+k)gone=true;if(gone){q=null;continue;}const g=[];for(let j=0;j<=m;j++){const a=j/m*PI*2,ca=Math.cos(a),sa=Math.sin(a),x=U.x*ca+X.x*sa,y=U.y*ca+X.y*sa,z=U.z*ca+X.z*sa;g.push(vt(raw?pp.x+x*k:Math.max(EPS*1.5,Math.min(L-EPS*1.5,pp.x+x*k)),pp.y+y*k,pp.z+z*k,x,y,z));}
        if(q)for(let j=0;j<m;j++)quad(q[j],q[j+1],g[j+1],g[j]);q=g;}},
    /* the top edge: o.over how far it sticks out, o.h how high it is (down from the top of the wall) */
    cap(c,o={}){K._cap={c,over:o.over??.012,h:o.h||0};},
    /* the colour inside openings and at open ends; with o.w a frame round every opening too: w wide, n thick */
    jamb(c,o={}){K._j=c;if(o.w)for(const[a,b,y0,y1]of S.holes){const w=o.w,n=o.n||.03,z={skip:1,b:o.b??.006},t=y1>=top-.01;if(a>.002)K.box(a-w,a,Math.max(0,y0-(y0?w:0)),y1+(t?0:w),0,n,c,z);if(b<L-.002)K.box(b,b+w,Math.max(0,y0-(y0?w:0)),y1+(t?0:w),0,n,c,z);if(!t)K.box(a,b,y1,y1+w,0,n,c,z);if(y0>.05)K.box(a,b,y0-w,y0,0,n*1.3,c,z);}},
    /* a pane you see through (o.op how solid 0..1 is the colour's own: use a darker or lighter one) */
    glass(s0,s1,y0,y1,n,c='#bfe6ee',o={}){const b0=cB;cB=W;col(c,{});C={...C,rough:o.rough??.06,metal:o.metal??0};for(const r of cut(s0,s1,y0,y1))flat(r,n);cB=b0;},
    open(){K._f=1;},/* no face behind it: you see through between the parts */
    /* boards, stones or bricks in a row that runs on over all pieces of a wall: f(from, to, rnd, number, start, end) for each one that touches this piece, from..to cut to it, start..end its own ends (they may lie outside). len [shortest, longest] */
    course(row,len,f){const lo=len[0],hi=len[1]??len[0],c=(lo+hi)/2,j=(hi-lo)/2,at=k=>k*c+(rng(hash(K.rs,row,k))()-.5)*j,k0=Math.floor((K.s0-j)/c)-1;for(let k=k0;;k++){const a=at(k)-K.s0,b=at(k+1)-K.s0;if(a>=L-.003)break;if(b<=.003)continue;f(a<.003?0:a,b>L-.003?L:b,rng(hash(K.rs,row,k,'q')),k,a,b);}},rs:S.rs,
    /* something that moves: draw it with the usual functions round 0,0,0 in draw(); it comes back as a mesh standing at (s, y, n): turn or move it in K.anim */
    part(s,y,n,draw){const h=new THREE.Group(),m=new THREE.Group();m.position.set(s,y,n);h.add(m);if(far)return m;if(y>top||S.holes.some(q=>s>q[0]&&s<q[1]&&y>q[2]&&y<q[3]))return m;const b0=cB;cB=new Buf();raw=1;part=1;draw(K);raw=0;part=null;const g=cB.geo();cB=b0;if(g){const o=new THREE.Mesh(g,WLM.body);o.userData.own=1;m.add(o);S.parts.push({h,m});}return m;},
    anim(f){if(!far)S.anims.push(f);}};
  def.build(K);if(!K._f)K.face(0,H,def.col,{n:-.01});
  /* the far version's boxes: the biggest */if(far){boxes.sort((p,q)=>q.a-p.a);const n=Math.max(0,(WL.FAR_T-10)>>1);let left=n;for(const b of boxes){const k=stations(b.r[0],b.r[1]).length-1;if(left<k)break;left-=k;C=b.c;ou=ov=0;sw=b.r[3]-b.r[2]>b.r[1]-b.r[0]?1:0;flat(b.r,b.n,.95);}sw=0;}
  /* top edge */const jc=K._j||def.col;{const cp=K._cap||{c:jc,over:.012,h:0},low=K.cut,TOPUP=H>WALL_H-.01?TOPUP0:0;col(low?jc:cp.c,low?{k:.55}:{});const P=low?[[0,top],[-.08,top]]:[...(cp.h?[[0,H-cp.h]]:[[0,H]]),[cp.over,H-cp.h],[cp.over,H+TOPUP],[-.08,H+TOPUP]];
    for(let i=0;i+1<P.length;i++){const dn=P[i+1][0]-P[i][0],dy=P[i+1][1]-P[i][1],l=Math.hypot(dn,dy);if(l<1e-5)continue;const rs=low?cut(0,L,top-.01,top).map(r=>[r[0],r[1]]):[[0,L]];for(const[a,b]of rs){let q=null;for(const s of stations(a,b)){const x=vt(s,P[i][1],P[i][0],0,-dn/l,dy/l),y=vt(s,P[i+1][1],P[i+1][0],0,-dn/l,dy/l);if(q)quad(q[0],x,y,q[1]);q=[x,y];}}}
    /* its open ends */for(const i of[0,1])if(end(i)==='end'&&!low){const s=i?L:0,d=i?1:-1,p=[[-.08,H-cp.h],[cp.over,H-cp.h],[cp.over,H+TOPUP],[-.08,H+TOPUP]].map(q=>vt(s,q[1],q[0],d,0,0));i?quad(p[1],p[0],p[3],p[2]):quad(p[0],p[1],p[2],p[3]);}}
  /* open ends and the inside of openings, up to the middle of the wall (the other face does its half) */col(jc,{k:.92});sw=1;const lid=(s,y0,y1,d)=>{const e=[vt(s,y0,-.08,d,0,0,.8),vt(s,y0,0,d,0,0),vt(s,y1,0,d,0,0),vt(s,y1,-.08,d,0,0,.8)];d>0?quad(e[1],e[0],e[3],e[2]):quad(e[0],e[1],e[2],e[3]);};
  if(S.a==='end'&&!S.holes.some(h=>h[0]<.01&&h[2]<.01))lid(0,0,top,-1);if(S.b==='end'&&!S.holes.some(h=>h[1]>L-.01&&h[2]<.01))lid(L,0,top,1);sw=0;
  for(const[a,b,y0,y1]of S.holes){const t=Math.min(y1,top);if(a>.002)lid(a,y0,t,1);if(b<L-.002)lid(b,y0,t,-1);for(const[y,d]of[[y0,1],[y1,-1]]){if(y<.02||y>top-.005)continue;let q=null;for(const s of stations(Math.max(0,a),Math.min(L,b))){const x=vt(s,y,0,0,d,0),z=vt(s,y,-.08,0,d,0,.8);if(q)d>0?quad(q[0],x,z,q[1]):quad(x,q[0],q[1],z);q=[x,z];}}}}
const _e=new THREE.Euler(),_q=new THREE.Quaternion(),_m=new THREE.Matrix4(),_n=new THREE.Matrix3(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_v=new THREE.Vector3(),_w=new THREE.Vector3();

/* ================= a piece of wall ================= */
/* what meets each end of each face: the first wall you come to, turning round the end from this wall over that face; its angle says how the ends are cut */
function corners(rec){const D0=WALL_DIR[rec.d||0],l=rec.l||0,out=[];for(const e of[0,1]){const P=wallP(rec,e),D=rec.d===4?arcDir(rec,e):D0,u=e?[-D[0],-D[1]]:[D[0],D[1]],V=[];for(const[w,q]of wallsAt(rec.lot,l,P[0],P[1])){{if(w.d===rec.d&&w.i===rec.i&&w.j===rec.j||w.bp||isFence(w))continue;const E=w.d===4?arcDir(w,q>0?0:1):WALL_DIR[w.d||0],v=[E[0]*q,E[1]*q];v.t=Math.sign((rec.h||1)-(w.h||1));V.push(v);}}
    out.push([1,-1].map(side=>{const n=[-D[1]*side,D[0]*side];let b=9,t=0;for(const v of V){let a=Math.atan2(v[0]*n[0]+v[1]*n[1],v[0]*u[0]+v[1]*u[1]);if(a<=.01)a+=PI*2;if(v.t<0){if(b===9&&Math.abs(a-PI)<.01)b=10;continue;}if(a<b||b===10){b=a;t=v.t;}}return t>0&&b<9&&Math.abs(b-PI)>.01?20+b:b;}));}
  /* [end][side] → per side: [left end, right end] as you look at it */return[[out[0][0],out[1][0]],[out[1][1],out[0][1]]];}
/* 9 nothing there; 10 a lower wall runs on from it: it ends flush; 20 + angle: a higher wall, this one runs up against its side */
const shift=a=>a>20?(f=>f<PI?n=>-(.08+(.08+n)*Math.cos(f))/Math.sin(f):n=>-(.08-(.08+n)*Math.cos(f))/-Math.sin(f))(a-20):a===10?()=>0:a>8?()=>.08:Math.abs(a-PI)<.01?()=>0:(k=>n=>(.08+n)*k)(-1/Math.tan(a/2)),kind=a=>a>20?(a-20<PI-.01?'in':'run'):a>8?'end':Math.abs(a-PI)<.01?'run':a<PI?'in':'out';
/* all wall pieces that end at a point of a lot: [piece, 1 it starts here | -1 it ends here] */
function wallsAt(lot,l,x,y){const o=[],near=(a,b)=>Math.abs(a-b)<.004,rx=Math.round(x),ry=Math.round(y),W=state.walls;if(near(x,rx)&&near(y,ry)){for(let d=0;d<4;d++){const E=WALL_DIR[d];for(const q of[1,-1]){const w=W[wk(lot,q>0?rx:rx-E[0],q>0?ry:ry-E[1],d,l)];if(w&&!(q>0?w.a>0:w.b<6))o.push([w,q]);}}}
  else/* between the grid's points only short pieces end */for(const w of[near(y,ry)&&W[wk(lot,Math.floor(x),ry,0,l)],near(x,rx)&&W[wk(lot,rx,Math.floor(y),1,l)],near(x-Math.floor(x),y-Math.floor(y))&&W[wk(lot,Math.floor(x),Math.floor(y),2,l)],near(x-Math.floor(x),Math.ceil(y)-y)&&W[wk(lot,Math.floor(x),Math.ceil(y),3,l)]])if(w&&wallPart(w))for(const e of[0,1]){const p=wallP(w,e);if(near(p[0],x)&&near(p[1],y))o.push([w,e?-1:1]);}
  for(const c of curveEnds(lot,l))if(near(c[1],x)&&near(c[2],y))o.push([c[0],c[3]]);return o;}
function sigOf(rec){const F=LF.get(rec.lot);return corners(rec).flat().map(a=>a.toFixed(2)).join()+'|'+(rec.d||0)+(F?wallIns(rec,winFrameAt(rec).quaternion).map(Number).join(''):'');}
/* the shapes of a piece, near or far: a group in the wall's own frame (x along it, y up, z out of face 1) */
function pieceGroup(rec,def,far,o={}){const L=T*wallLen(rec),H=o.H||wallH(rec),top=o.top??H,holes=o.holes||[],A=o.ang||corners(rec),cv=rec.d===4&&rec.cv[2]?arcOf(rec):null,ca=cv?Math.sin(cv.k/2):0,cb=cv?Math.cos(cv.k/2):0,/* a curve: along s, z off it, bent into the frame of its two ends */
    bend=(s,z)=>{const u=Math.max(0,Math.min(L,s)),f=cv.k*(u/L-.5),c=Math.cos(f),n=Math.sin(f),r=cv.r*T;return[r*(n+ca)+c*(s-u)-n*z,r*(cb-c)+n*(s-u)+c*z,c,n];},B=new Buf(),W=new Buf(),Q=new Map(),g=new THREE.Group(),anims=[],D=rec.d||0,along=D===4?rec.cv[4]*L:((D===1?rec.j:rec.i)+wallA(rec))*T*(D>1?Math.SQRT2:1);
  for(const f of[0,1]){const side=f?-1:1,a=A[f],parts=[],S={L,H,top,side,far,a:kind(a[0]),b:kind(a[1]),sh:[shift(a[0]),shift(a[1])],s0:f?-(along+L):along,rs:hash(rec.lot,D,D===4?rec.cg:D===1?rec.i:D===0?rec.j:D===2?rec.j-rec.i:rec.i+rec.j,rec.l||0,f,def.id),holes:holes.map(h=>f?[L-h[1],L-h[0],h[2],h[3]]:h),/* under a roof: what is above its line, for K.holes only: nothing is hung there, nothing is cut by it (13zx-roofs3) */over:o.over&&o.over.map(h=>f?[L-h[1],L-h[0],h[2],h[3]]:h),parts,anims,in:o.in&&o.in[f],step:cv?Math.sqrt(Math.abs(cv.r)*T*(far?.2:.03)):0,
      map:cv?(s,y,n,x,c,d,b)=>{const p=f?bend(L-s,-.08-n):bend(s,.08+n);if(f){x=-x;d=-d;}b.P.push(p[0],y,p[1]);b.N.push(x*p[2]-d*p[3],c,x*p[3]+d*p[2]);}:f?(s,y,n,x,c,d,b)=>{b.P.push(L-s,y,-.08-n);b.N.push(-x,c,-d);}:(s,y,n,x,c,d,b)=>{b.P.push(s,y,.08+n);b.N.push(x,c,d);}};
    try{face(S,B,Q,W,def,hash(rec.lot,rec.i,rec.j,D,rec.l||0,f,def.id));}catch(e){if(!WL.err)WL.err={};if(!WL.err[def.id]){WL.err[def.id]=1;console.error('wall '+def.id,e);}}
    for(const{h,m}of parts){if(cv){const s=m.position.x,p=f?bend(L-s,-.08):bend(s,.08),q=f?-1:1;h.position.set(p[0]-q*s*p[2],0,p[1]-q*s*p[3]);h.rotation.y=(f?PI:0)-Math.atan2(p[3],p[2]);}else if(f){h.position.set(L,0,-.08);h.rotation.y=PI;}else h.position.set(0,0,.08);g.add(h);}}
  const add=(ge,m)=>{if(!ge)return;const q=new THREE.Mesh(ge,m);q.userData.own=1;q.castShadow=q.receiveShadow=!m.transparent;g.add(q);};add(B.geo(),WLM.body);for(const[id,b]of Q)add(b.geo(1),picMat(id,def.col));add(W.geo(),WLM.glass);
  g.userData.tris=[B,W,...Q.values()].reduce((n,b)=>n+b.I.length/3,0);if(anims.length)g.userData.wan=anims;return g;}
WL.piece=pieceGroup;
/* where a piece stands */
const frame=(rec)=>{const g=winFrameAt(rec);g.position.copy(lp(LF.get(rec.lot),...wallP(rec,0),(rec.l||0)*WALL_H));return g;};
function wlWall(rec){const def=WL.by[rec.style],key=wk(rec.lot,rec.i,rec.j,rec.d,rec.l),low=wallCut(rec),h=low?CUT:wallH(rec),g=new THREE.Group(),L=T*wallLen(rec),f=frame(rec);g.userData.cutLow=low;
  const DH=(doorsOn(key)||[]).map(q=>[q.t0,q.t1,0,Math.min(q.h,h)]),HO=[...DH,...(low?[]:winHoles(rec))].map(q=>[q[0]*L,q[1]*L,q[2],q[3]]),opt={top:h,holes:HO,in:wallIns(rec,f.quaternion)},w={g,f,rec,def,opt,near:null,far:null,on:0,c:lp(LF.get(rec.lot),...wallP(rec,.5),(rec.l||0)*WALL_H+1.5)};g.add(f);
  g.userData.wl=w;w.sig=sigOf(rec);WL.all.add(w);show(w,1);
  const win=state.windows?.[key],door=state.doors[key];if(win&&!DH.length&&!low&&WIN_BY[win.type])g.add(makeWindow(rec,win.type,key,win,WMATS[rec.style].body));if(door&&DOOR_BY[door.type]){const dg=makeDoor(rec,door.type,h,key,door);if(door.bp&&!rec.bp)blueprintify(dg,door.bp);g.add(dg);}
  g.userData.anim=t=>{const n=w.near;if(w.on!==1||!n||!n.userData.wan)return;if(camera.position.distanceToSquared(w.c)>WL.NEAR*WL.NEAR)return;for(const a of n.userData.wan)a(t);};return g;}
/* which version is up. first: made just now, so make the near one at once if there's time left in this frame */
function show(w,first){const d=camera.position.distanceTo(w.c),want=WL.sync||w.near&&d<WL.NEAR+1.5||d<WL.NEAR?1:2;if(want===w.on)return;const nw=performance.now();if(nw-WL.fr>40){WL.fr=nw;WL.ms=0;}
  if(want===1&&!w.near){if(WL.sync||WL.ms<(first?9:5)){w.near=pieceGroup(w.rec,w.def,0,w.opt);if(!w.near.userData.wan)w.g.userData.anim=noAnim;w.f.add(w.near);WL.ms+=performance.now()-nw;dress(w,w.near);}else if(w.on===2)return;}
  const k=want===1&&w.near?1:2;if(k===2&&!w.far){w.far=pieceGroup(w.rec,w.def,1,w.opt);w.f.add(w.far);dress(w,w.far);}if(w.near)w.near.visible=k===1;if(w.far)w.far.visible=k===2;w.on=k;}
/* made later than the rest of the wall: a plan stays a plan */
function dress(w,o){const m=w.g.userData.bpM;if(m)o.traverse(q=>{if(q.isMesh)q.material=m;});}
let tk=0;function noAnim(){}/* the loop keeps a list of who moves: never null there */
WL.tick=function(dt){if((tk-=dt)>0)return;tk=.1;const l=[];for(const w of WL.all){if(!w.g.parent){if((w.gone=(w.gone||0)+1)>30)WL.all.delete(w);continue;}w.gone=0;const d=camera.position.distanceToSquared(w.c);if(w.on!==(d<WL.NEAR*WL.NEAR?1:2))l.push([d,w]);}l.sort((a,b)=>a[0]-b[0]);for(const[,w]of l)show(w);
  /* a wall next to it came or went: its ends are cut anew */if(WL.v!==DMV){WL.v=DMV;roomCache=new Map();for(const[k,o]of objs.walls){const w=o.userData.wl;if(w&&state.walls[k]&&sigOf(w.rec)!==w.sig){const r=state.walls[k];removeObj('walls',k);addObj('walls',k,r);}}WL.v=DMV;}};
{const m0=makeWall;makeWall=function(rec,gm){if(WL_OLD[rec.style])rec.style=wlNow(rec.style);return !gm&&WL.by[rec.style]?wlWall(rec):m0(rec,gm);};}

/* ================= the list ================= */
WL.add=function(id,o){const def=WL.by[id]={id,dep:.03,col:'#999',...o},w={id,name:o.name,set:o.set||'old',th:'earth',price:0,wl:1,get icon(){return wallIcon(def);}};if(o.from)w.from=o.from;const i=WALLS.findIndex(x=>x.id===id);if(i>=0)WALLS[i]=w;else WALLS.push(w);WALL_BY[id]=w;
  /* for whatever only wants a plain sheet of it: gables, connectors, round windows, pits */const m=o.pic?picMat(o.pic.id,def.col):new THREE.MeshStandardMaterial({color:def.col,roughness:.85});WMATS[id]={body:m,top:m,bot:m};return w;};

/* ================= the example: whitewashed shiplap ================= */
WL.add('wship',{name:'Whitewashed shiplap',set:'wood',col:'#e6e0d2',dep:.045,build(K){const wh=K.c('#e9e3d5',{rough:.82,grain:'wood',gs:.9}),old=K.c('#b9a78a',{rough:.9,grain:'wood',gs:1.3}),foot=K.c('#7f8f8d',{rough:.75,grain:'wood'}),iron=K.c('#4b4a48',{rough:.55,metal:.5}),G=WL.G;
  K.face(0,K.H,'#4a4238',{n:-.012});
  /* boards of different length, each a little crooked, their joints running on along the wall */const y0=.20,y1=K.H-.095,n=Math.max(1,Math.round((y1-y0)/.245)),h=(y1-y0)/n;
  for(let r=0;r<n;r++){const y=y0+r*h;K.course(r,[1.5,3.3],(a,b,q,k,A,B)=>{const patch=q()<.07,c=patch?old:K.vary(wh,.055,q),t=.017+.008*q(),sk=(q()-.5)*.010;K.box(a+(a>0?.003:0),b-(b<K.L?.003:0),y+.005,y+h-.004,-.01,t,c,{b:.009,sk:a>0&&b<K.L?sk:0,ln:-.006});
      /* nails in pairs at the joints; now and then one is bent over */for(const[s,on]of[[A+.05,a>0],[B-.05,b<K.L]])if(on&&s>0&&s<K.L)for(const e of r&1?[.5]:[.27,.73]){const z=y+h*e;if(q()<.08){K.put(G.cyl(5),iron,s,z,t+.010,{sx:.006,sy:.030,sz:.006,r:[.5,0,1.1+q()]});}else K.put(G.stud(),iron,s,z,t-.001,{k:.018,sz:.008});}
      /* a knot where the paint went */if(!patch&&q()<.34){const s=A+(B-A)*(.2+.6*q()),z=y+h*(.35+.3*q());if(s>.06&&s<K.L-.06){K.put(G.disc(7),K.c('#c7b797',{rough:.9}),s,z,t+.0006,{sx:.075,sy:.040,r:(q()-.5)*.4});K.put(G.disc(6),K.c('#8a6f4e',{rough:.9}),s,z,t+.0014,{sx:.034,sy:.021});}}
      if(patch&&K.L>1){for(const s of[a+.06,b-.06])if(s>.04&&s<K.L-.04)K.put(G.stud(),iron,s,y+h/2,t,{k:.028,sz:.012});}});}
  /* skirting, a moulded ledge at the top with little blocks under it */
  K.rail([[0,0],[.040,.0],[.040,.150],[.034,.166],[.022,.176],[.020,.196],[0,.205]],foot);K.rail([[0,0],[.022,0],[.022,.030],[.034,.048],[.042,.075],[.042,.098],[0,.098]],K.vary(wh,.02),{y:K.H-.10});
  for(let s=.25;s<K.L;s+=.5)K.box(s-.030,s+.030,K.H-.185,K.H-.098,.010,.040,wh,{far:0});
  /* corner boards */for(const[e,a,b]of[[K.a,0,.095],[K.b,K.L-.095,K.L]])if(e==='out'||e==='end'){K.box(a,b,.18,K.H-.10,0,.036,K.vary(wh,.03),{b:.010});K.box(a?a-.012:0,a?b:b+.012,.18,.30,0,.044,foot,{b:.010});for(const y of[.5,1.2,1.9,2.6])K.put(G.stud(),iron,(a+b)/2,y,.035,{k:.022,sz:.010});}
  /* a snail that lives here */if(!K.in&&K.rnd()<.16){const s=K.rnd(.3,K.L-.3),y=K.rnd(.35,.9),d=K.rnd()<.5?1:-1,sk=K.c('#c98f6a',{rough:.4}),sh=K.c('#a8553c',{rough:.35});K.put(G.half(8),sk,s,y,.026,{sx:.075*d,sy:.022,sz:.02,skip:1});K.put(G.ball(9),sh,s-.008*d,y+.018,.040,{sx:.060,sy:.060,sz:.040});K.put(G.ring(.16,10),K.c('#7c3b2b'),s-.008*d,y+.018,.053,{k:.026});for(const e of[-.006,.006])K.put(G.cyl(4),sk,s+.036*d,y+.016,.034+e,{sx:.004,sy:.026,sz:.004,r:-.3*d});}
  K.cap(foot,{over:.040});K.jamb(old);}});
}
