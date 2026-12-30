/* ---------- the bag he opens with the inventory: what it looks like (13zy-bag-0-model) ----------
   Six bags (IBG.L: {id, name, H rim height, rx, rz half width and depth at the mouth, ...}), chosen in his looks (TOON.cfg.bag, the first when not set). How he handles them: -1-body (his body, hands, the bag's own motion), -2-acts (what he does), -3-hook (inventory, looks, others, sounds, the picture's slide).
   IBG.make(id) → B {g group (feet of the bag at the origin, front +z, metres), H, rx, rz, D (the uniforms its cloth is bent by), set(o) (o = how far it's open: lid, buckles, drawstring), grip (where he takes hold to swing it), pock {p, n} (where a glove can come out), tops [things that stick out], straps [ribbons]}.
   Three materials do it all, colours in the points of the shapes, the shapes of a style shared by everybody:
     cloth  the body and all that's sewn to it: D.uB = up to 4 balls inside it (a glove, his head) that push the canvas out from within, D.uS = lean x, lean z, twist, crumple · D.uG gathered at the neck · D.uW wide open
     ribbon lids and straps: a strip along RN points (D.uP), so a flap can roll back and a strap can hang and swing (strapStep: a small chain of points with weight)
     hard   buckles, handles, what sticks out
   Each has its ink line (the same shape a little fatter, seen from inside). */
var IBG={L:[],by:Object.create(null),geo:{},SHIFT:1};
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);},C=h=>new THREE.Color(h);
const RN=12;IBG.RN=RN;
/* ================= shapes ================= */
/* a heap of pieces that becomes one shape with colours in its points */
const heap=()=>{const P=[],N=[],K=[],I=[];const H={
  add(g,col,m,f){const p=g.attributes.position,n0=P.length/3,q=V(),c=C('#fff');if(m)g.applyMatrix4(m);if(!f||!f.hard)smoothSeamNormals(g);const nn=g.attributes.normal;
    for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(nn.getX(i),nn.getY(i),nn.getZ(i));if(g.attributes.color)c.setRGB(g.attributes.color.getX(i),g.attributes.color.getY(i),g.attributes.color.getZ(i));else if(typeof col==='function')col(q.fromBufferAttribute(p,i),c);else c.copy(col.isColor?col:C(col));K.push(c.r,c.g,c.b);}
    const ix=g.index;for(let i=0;i<(ix?ix.count:p.count);i++)I.push(n0+(ix?ix.getX(i):i));return H;},
  done(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);g.userData.shared=1;return g;}};return H;};
const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V(sx,sy,sz));
/* y along d, z towards n, at p */
const at=(p,d,n,s=1)=>{const y=d.clone().normalize(),z=n.clone().addScaledVector(y,-n.dot(y)).normalize();return new THREE.Matrix4().makeBasis(V().crossVectors(y,z),y,z).scale(V(s,s,s)).setPosition(p);};
/* a box with round edges */
const rbox=(w,h,d,r=.012,n=2)=>{const g=new THREE.BoxGeometry(w,h,d,n*2+1,n*2+1,n*2+1),P=g.attributes.position,q=V(),c=V();const hx=w/2,hy=h/2,hz=d/2;r=Math.min(r,hx,hy,hz);
  for(let i=0;i<P.count;i++){q.fromBufferAttribute(P,i);/* the outer grid lines go onto the round edge */const sn=(v,H)=>{const s=Math.sign(v),a=Math.abs(v)/H,cells=2*n+1,k=a*cells/2;return k<.51?s*(H-r)*k/.5*1:s*(H-r+r*Math.min(1,(k-.5)/n));};const x=sn(q.x,hx),y=sn(q.y,hy),z=sn(q.z,hz);c.set(cl(x,-hx+r,hx-r),cl(y,-hy+r,hy-r),cl(z,-hz+r,hz-r));q.set(x-c.x,y-c.y,z-c.z);const l=q.length();if(l>1e-6)q.multiplyScalar(r/l*Math.min(1,Math.max(Math.abs(q.x),Math.abs(q.y),Math.abs(q.z))/r));q.add(c);P.setXYZ(i,q.x,q.y,q.z);}return g;};
const tube=(pts,r,n=24,m=8,closed=false)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed),n,r,m,closed);
const cyl=(r0,r1,h,n=14)=>new THREE.CylinderGeometry(r1,r0,h,n);
/* cheap even noise */
const hs=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s);},ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>hs(a*1.37+b*57.31);return mix(mix(h(i,j),h(i+1,j),u),mix(h(i,j+1),h(i+1,j+1),u),v);};
/* a body of cloth: rings [y, rx, rz, e (2 round … 6 square), shift z] from the ground up, folds(a, v) = how far it stands out, col(a, v, out, c) its colour. S.at(a, v, off) = a point of it, S.n the way out */
const cloth=(R,fold)=>{const ring=v=>{const x=cl(v)*(R.length-1),i=Math.min(R.length-2,Math.floor(x)),t=x-i,P=k=>R[Math.max(0,Math.min(R.length-1,i+k))],o=[];for(let j=0;j<5;j++){const a=P(-1)[j]||0,b=P(0)[j]||0,c=P(1)[j]||0,d=P(2)[j]||0;o.push(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t));}return o;};
  const at=(a,v,off=0,out=V())=>{const[y,rx,rz,e,z]=ring(v),c=Math.cos(a),s=Math.sin(a),r=Math.pow(Math.pow(Math.abs(c)/rx,e)+Math.pow(Math.abs(s)/rz,e),-1/e)+(fold?fold(a,v):0)+off;return out.set(c*r,y,s*r+(z||0));};
  const n=(a,v)=>{const p=at(a,v),u=at(a+.02,v).sub(p),w=at(a,Math.min(1,v+.01)).sub(at(a,Math.max(0,v-.01)));return w.cross(u).normalize();};
  const skin=(col,o={})=>{const NA=o.na||72,NV=o.nv||36,v0=o.v0||0,v1=o.v1==null?1:o.v1,P=[],K=[],I=[],q=V(),c=C('#fff'),off=o.off||0;for(let j=0;j<=NV;j++)for(let i=0;i<=NA;i++){const a=i/NA*2*PI,v=v0+(v1-v0)*j/NV;at(i===NA?0:a,v,off,q);P.push(q.x,q.y,q.z);col(a,v,fold?fold(i===NA?0:a,v):0,c);K.push(c.r,c.g,c.b);}
    for(let j=0;j<NV;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i,b=a+NA+1;if(o.in)I.push(a,a+1,b,b,a+1,b+1);else I.push(a,b,a+1,b,b+1,a+1);}
    /* the floor of it */if(o.floor!==false){const m=P.length/3,[y,,,,z]=ring(v0);P.push(0,y+(o.in?.004:-.002),z||0);K.push(c.r*.6,c.g*.6,c.b*.6);for(let i=0;i<NA;i++)o.in?I.push(m,i+1,i):I.push(m,i,i+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();return g;};
  /* a piece of cloth or leather laid on it: a from a0 to a1, v from v0 to v1, thick th, wavy edge */
  const patch=(a0,a1,v0,v1,th,col,o={})=>{const nu=o.nu||10,nv=o.nv||10,P=[],I=[],K=[],c=C('#fff'),q=V();const put=(i,j,off)=>{let u=i/nu,w=j/nv;const e=o.fray||0,a=mix(a0,a1,u)+(i===0||i===nu?e*(hs(j*3+i)-.5):0),v=mix(v0,v1,w)+(j===0||j===nv?e*.6*(hs(i*5+j*2)-.5):0);if(o.shape){const r=o.shape(u,w);at(mix(a0,a1,r[0]),mix(v0,v1,r[1]),off,q);}else at(a,v,off,q);P.push(q.x,q.y,q.z);if(typeof col==='function')col(u,w,c);else c.copy(C(col));K.push(c.r,c.g,c.b);};
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)put(i,j,th*(i===0||j===0||i===nu||j===nv?.72:1));const n1=P.length/3;const ed=[];for(let i=0;i<nu;i++)ed.push([i,0]);for(let j=0;j<nv;j++)ed.push([nu,j]);for(let i=nu;i>0;i--)ed.push([i,nv]);for(let j=nv;j>0;j--)ed.push([0,j]);for(const[i,j]of ed)put(i,j,-.004);
    const f=a1>a0?1:-1;const T=(a,b,c)=>f>0?I.push(a,b,c):I.push(a,c,b);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;T(a,b,a+1);T(b,b+1,a+1);}ed.forEach(([i,j],k)=>{const l=(k+1)%ed.length,[i2,j2]=ed[l],a=j*(nu+1)+i,b=j2*(nu+1)+i2;T(a,b,n1+k);T(b,n1+l,n1+k);});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();return g;};
  /* thread: stitches along points [a, v] */
  const sew=(H,f,n,col,o={})=>{const L=o.l||.017,r=o.r||.0036;for(let i=0;i<n;i++){const[a,v]=f((i+.5)/n),[a2,v2]=f((i+.5)/n+.01),p=at(a,v,(o.off||0)+.0035),d=at(a2,v2,(o.off||0)+.0035).sub(p),nn=S.n(a,v);if(o.x)d.applyAxisAngle(nn,o.x*(i%2?1:-1));if(d.lengthSq()<1e-12)continue;const g=new THREE.CapsuleGeometry(r,L,2,5);H.add(g,col,M_.multiplyMatrices(atM(p,d,nn),ZS));}};
  const S={at,n,skin,patch,sew,ring};return S;};
const M_=new THREE.Matrix4(),ZS=new THREE.Matrix4().makeScale(1,1,.6),atM=(p,d,n)=>at(p,d,n);
/* a strip for the ribbon material: position = (across, up from the strip, 0..1 along) */
const strip=(w,th,o={})=>{const nu=o.nu||6,nv=o.nv||30,P=[],N=[],K=[],I=[],c=C('#fff');const side=(top)=>{const b=P.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const s=j/nv,u=i/nu*2-1,W=typeof w==='function'?w(s):w,ed=Math.max(Math.abs(u)>.99?1:0,j===0||j===nv?1:0),puff=o.puff?o.puff(u,s):0;P.push(u*W,(top?1:-1)*th*(ed?.35:1)+(top?puff:0),s+(o.end&&j===nv?0:0));N.push(ed?u*.6:0,top?1:-1,j===nv?.5:0);if(o.col)o.col(u,s,c,top);else c.copy(C('#7a4a26'));K.push(c.r,c.g,c.b);}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i,d=a+nu+1;top?I.push(a,a+1,d,d,a+1,d+1):I.push(a,d,a+1,d,d+1,a+1);}return b;};
  const A=side(true),B=side(false),q=(a,b,c2,d)=>I.push(a,b,c2,b,d,c2);for(let j=0;j<nv;j++){const a=j*(nu+1),b=a+nu+1;q(A+a,A+b,B+a,B+b);q(A+b+nu,A+a+nu,B+b+nu,B+a+nu);}for(let i=0;i<nu;i++){const e=nv*(nu+1);q(A+i+1,A+i,B+i+1,B+i);q(A+e+i,A+e+i+1,B+e+i,B+e+i+1);}I.reverse();
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);return g;};
/* flat things sewn on a strip (stitches, a buckle's tongue), given in (across m, up m, along 0..1; one unit along = len m) */
const onStrip=(H,g,col,x,h,s,len,rot=0)=>H.add(g.applyMatrix4(new THREE.Matrix4().makeRotationY(rot)).applyMatrix4(new THREE.Matrix4().makeScale(1,1,1/len)).applyMatrix4(new THREE.Matrix4().makeTranslation(x,h,s)),col);
/* ================= materials ================= */
const BEND=`uniform vec4 uB[4],uS;uniform float uG,uW,uH;
vec3 bagD(vec3 p){float h=clamp(p.y/uH,0.,1.25),t=smoothstep(.70,1.02,h);p.xz*=(1.-uG*.60*t)*(1.+uW*smoothstep(.45,1.,h));p.y+=uG*.035*t;
 float a=atan(p.z,p.x);p.xz*=1.+uS.w*.055*sin(p.y*46.+2.*sin(a*2.+1.))*smoothstep(.02,.2,h)*(1.-t);
 for(int i=0;i<4;i++){if(uB[i].w>.001){vec3 d=p-uB[i].xyz;float l=max(length(d),1e-4),r=uB[i].w,q=l/r;if(q<2.2){float k=pow(1.+pow(q,5.),.2)/q;p=uB[i].xyz+d*k;}}}
 float tw=uS.z*h,c=cos(tw),s=sin(tw);p.xz=vec2(p.x*c+p.z*s,-p.x*s+p.z*c);p.x+=uS.x*h*h;p.z+=uS.y*h*h;return p;}
vec3 bagN(vec3 p,vec3 n,vec3 q){vec3 a=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),b=cross(n,a);const float e=.006;vec3 r=cross(bagD(p+a*e)-q,bagD(p+b*e)-q);return length(r)>1e-9?normalize(r):n;}
`,RIB=`uniform vec3 uP[${RN}],uX;
vec3 rbP(float s){float x=clamp(s,0.,1.)*${RN-1}.;int i=int(min(floor(x),${RN-2}.));float t=x-float(i);vec3 a=uP[i>0?i-1:0],b=uP[i],c=uP[i+1],d=uP[i<${RN-2}?i+2:${RN-1}];return .5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t);}
void rbF(vec3 p,out vec3 q,out vec3 x,out vec3 y,out vec3 z){vec3 c=rbP(p.z);z=rbP(min(1.,p.z+.015))-rbP(max(0.,p.z-.015));z=normalize(z+vec3(0.,1e-6,0.));x=normalize(uX-z*dot(uX,z));y=cross(z,x);q=c+x*p.x+y*p.y+z*max(0.,p.z-1.)*.2;}
`;
const FAB=`{float fd=max(length(dFdx(vBg)),length(dFdy(vBg)));float w=sin(vBg.x*620.)*sin(vBg.y*620.)*sin(vBg.z*620.+1.);diffuseColor.rgb*=1.+.10*w*(1.-smoothstep(.0009,.0026,fd));}`;
const std=(k,U,vs,rough=.86)=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:rough,metalness:0,envMapIntensity:.35,side:k==='rib'?THREE.DoubleSide:THREE.FrontSide});m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);if(!vs)return;sh.vertexShader=vs+(k==='cloth'?'varying vec3 vBg;\n':'')+sh.vertexShader;
    if(k==='cloth'){sh.vertexShader=sh.vertexShader.replace('#include <beginnormal_vertex>','vec3 bq=bagD(position);vec3 objectNormal=bagN(position,normal,bq);vBg=position;').replace('#include <begin_vertex>','vec3 transformed=bq;');sh.fragmentShader='varying vec3 vBg;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+FAB);}
    else sh.vertexShader=sh.vertexShader.replace('#include <beginnormal_vertex>','vec3 rq,rx,ry,rz;rbF(position,rq,rx,ry,rz);vec3 objectNormal=normalize(rx*normal.x+ry*normal.y+rz*normal.z);').replace('#include <begin_vertex>','vec3 transformed=rq;');};
  m.customProgramCacheKey=()=>'bag1'+k;return m;};
const inkF='void main(){gl_FragColor=vec4(.045,.035,.03,1.);}',ink=(k,U,vs)=>new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uK:IBG.ink,...U},vertexShader:'uniform float uK;\n'+(vs||'')+(k==='cloth'?'void main(){vec3 q=bagD(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(q+bagN(position,normal,q)*uK,1.);}':k==='rib'?'void main(){vec3 q,x,y,z;rbF(position,q,x,y,z);q+=normalize(x*(sign(position.x)*step(.004,abs(position.x)))*.8+y*sign(normal.y)+z*(step(.985,position.z)-step(position.z,.015)))*uK*1.15;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}':'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*uK/length(modelMatrix[0].xyz),1.);}'),fragmentShader:inkF});
IBG.ink={value:.0085};let hardM=null,hardK=null;
const pair=(geo,m,k)=>{const a=new THREE.Mesh(geo,m),b=new THREE.Mesh(geo,k);b.userData.ink=1;b.raycast=a.raycast=()=>{};a.frustumCulled=b.frustumCulled=false;a.castShadow=true;a.add(b);return a;};
const hard=geo=>{hardM=hardM||std('hard',{},'',.62);hardK=hardK||ink('hard',{});return pair(geo,hardM,hardK);};
const ribbon=(geo,X=V(1,0,0))=>{const U={uP:{value:[...Array(RN)].map((_,i)=>V(0,i*.02,0))},uX:{value:X.clone()}};const o=pair(geo,std('rib',U,RIB,.7),ink('rib',U,RIB));o.castShadow=false;o.userData.P=U.uP.value;o.userData.X=U.uX.value;return o;};
/* ================= a strap that hangs: a chain of points with weight, both ends (or one) held, in the space the bag stands in ================= */
const _s=V(),_m=new THREE.Matrix4();
const strap=(geo,a,b,len,X,o={})=>{const r=ribbon(geo,X);return Object.assign(r,{A:a,B_:b,len,q:null,o});};
/* M: the bag's matrix in that space; ground: nothing hangs lower than this */
IBG.strapStep=(B,dt,M,ground=0)=>{_m.copy(M).invert();for(const r of B.straps){const n=RN,L=r.len/(n-1),A=_s.copy(r.A).applyMatrix4(M).clone(),E=r.B_?r.B_.clone().applyMatrix4(M):null;let q=r.q;const d2=q?q[0].p.distanceToSquared(A):9;if(!q||d2>.5){q=r.q=[...Array(n)].map((_,i)=>{const t=i/(n-1),p=E?A.clone().lerp(E,t):A.clone();p.y-=E?Math.sin(t*PI)*r.len*.3:t*r.len*.8;if(r.o.out)p.addScaledVector(V().copy(r.o.out).transformDirection(M),Math.sin(t*PI)*.05);return{p,o:p.clone()};});}
    const h=Math.min(.033,dt),k=Math.pow(.12,h*1.6);for(let i=1;i<n-(E?1:0);i++){const Q=q[i],vx=(Q.p.x-Q.o.x)*k,vy=(Q.p.y-Q.o.y)*k,vz=(Q.p.z-Q.o.z)*k;Q.o.copy(Q.p);Q.p.x+=vx;Q.p.y+=vy-9.5*h*h;Q.p.z+=vz;}
    q[0].p.copy(A);if(E)q[n-1].p.copy(E);for(let it=0;it<9;it++){for(let i=0;i<n-1;i++){const a=q[i],b=q[i+1],w0=i===0?0:1,w1=i===n-2&&E?0:1;if(!(w0+w1))continue;_s.subVectors(b.p,a.p);const l=_s.length()||1e-5,e=(l-L)/l/(w0+w1);a.p.addScaledVector(_s,e*w0);b.p.addScaledVector(_s,-e*w1);}
      for(let i=1;i<n-(E?1:0);i++){const p=q[i].p;if(p.y<ground+.012){p.y=ground+.012;q[i].o.lerp(p,.4);}/* not into the bag */_s.copy(p).applyMatrix4(_m);const u=_s.x/(B.rx+.035),v=_s.z/(B.rz+.035),d=Math.pow(Math.abs(u),3)+Math.pow(Math.abs(v),3);if(_s.y>-.02&&_s.y<B.H*.98&&d<1){const f=Math.pow(Math.max(d,.02),-1/3);_s.x*=f;_s.z*=f;p.copy(_s.applyMatrix4(M));}}}
    for(let i=0;i<n;i++)r.userData.P[i].copy(q[i].p).applyMatrix4(_m);}};
/* a flap along angles: th(s) for shut and open, from its hinge, len long; k(s) 0..1 how far each bit has gone */
const roll=(P,hinge,len,shut,open,k)=>{let y=hinge.y,z=hinge.z;P[0].set(0,y,z);for(let i=1;i<RN;i++){const s=(i-.5)/(RN-1),a=mix(shut(s),open(s),k(s)),l=len/(RN-1);z+=Math.cos(a)*l;y+=Math.sin(a)*l;P[i].set(0,y,z);}};
Object.assign(IBG,{kit:{V,heap,M4,at,rbox,tube,cyl,hs,ns,cloth,strip,onStrip,std,ink,pair,hard,ribbon,strap,roll,BEND,mix,cl,ss,C,PI}});
/* the body with what is sewn to it, bent by D */
IBG.body=(geo,H)=>{const D={uB:{value:[...Array(4)].map(()=>new THREE.Vector4(0,0,0,0))},uS:{value:new THREE.Vector4(0,0,0,0)},uG:{value:0},uW:{value:0},uH:{value:H}};const o=pair(geo,std('cloth',D,BEND),ink('cloth',D,BEND));return{o,D};};
/* where a point of the cloth goes (the same as the shader, without the balls): for what sits on the rim */
IBG.bend=(B,p)=>{const D=B.D,h=cl(p.y/B.H,0,1.25),t=ss(.70,1.02,h),f=(1-D.uG.value*.60*t)*(1+D.uW.value*ss(.45,1,h)),S=D.uS.value;let x=p.x*f,z=p.z*f;const a=S.z*h,c=Math.cos(a),s=Math.sin(a);p.y+=D.uG.value*.035*t;p.x=x*c+z*s+S.x*h*h;p.z=-x*s+z*c+S.y*h*h;return p;};
/* a style: d = {id, name, H, rx, rz, geo() → {shapes}, make(G, B)} */
IBG.add=d=>{IBG.L.push(d);IBG.by[d.id]=d;};
IBG.make=id=>{const d=IBG.by[id]||IBG.L[0],G=IBG.geo[d.id]||(IBG.geo[d.id]=d.geo()),B={id:d.id,d,H:d.H,rx:d.rx,rz:d.rz,g:new THREE.Group(),i:new THREE.Group(),straps:[],tops:[],bk:[],o:0};B.g.add(B.i);d.make(G,B);for(const s of B.straps)B.i.add(s);B.g.visible=false;try{snwOff(B.g);heroWear(B.g);}catch(e){console.warn('bag',e);}return B;};
}
