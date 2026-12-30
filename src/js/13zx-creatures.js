/* ---------- creatures (13zx) ---------- the kit the chickens, the zoo's animals and the small life of the planets are made with. No model files: everything is sculpted here, once per kind, when first wanted.
   · `crNew()` → C, a creature being made: bones `C.bone(name, parent, [x,y,z])` (its pivot, standing at rest; facing +z, feet at y 0, metres), a skin `C.skin(prims, opt)`, and the hard or thin parts on top:
     `C.ball`, `C.tube`, `C.feather`, `C.leaf`, `C.mesh`. Each is one colour per corner, and hangs on a bone (or several: skin works its own weights out from which prims are near).
   · A skin = tapered capsules `{a,b,r,q}` and ellipsoids `{c,r:[x,y,z],e:[turns]}` melted together (`k` how far), each belonging to a bone `n`; `crMesh` nets the surface, so there are no seams or balls stuck in each other.
     `C.on(p)` = the nearest spot of the skin and which way it faces: feathers and spots are laid with it.
   · Moving: `class CrBody` holds one animal's bones as plain numbers: `B.r/t/s(bone,x,y,z)` turn, move, scale, `B.leg(leg,dz,dy,dx,pitch)` puts a foot somewhere (hip and knee follow, so feet stay on the ground whatever the body does), `B.solve()` works it all out.
     Drawn either as one skinned mesh (`crOne`: the chicken) or many at once (`crHerd`: a row of numbers per animal in a float texture, near ones in full, the rest coarse).
   Files: 13zx the kit · 13zx-creatures2 the chickens · 3 the zoo · 4 the monkey, the alien, the marmot and Little when left alone. */
var CRK={k:{}};
{
const V=(x,y,z)=>[x,y,z],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,t)=>a+(b-a)*t,mix3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)],ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
const _c=new THREE.Color(),col=c=>typeof c==='number'?(_c.setHex(c),[_c.r,_c.g,_c.b]):c;
const rng=s=>()=>{s=(s*16807)%2147483647;return(s-1)/2147483646;};
Object.assign(CRK,{V,sub,add,dot,cross,nrm,mix,mix3,ss,col,rng});
/* ---- the shape as a distance field ---- */
CRK.sdf=function(P,disp){const n=P.length,D=new Float64Array(n),Q=P.map(p=>{const o={k:p.k??.03,cut:!!p.cut};if(p.a){o.a=p.a;const b=p.b;o.d=sub(b,p.a);o.l=dot(o.d,o.d)||1e-9;o.r=p.r;o.q=p.q??p.r;o.f=p.f||1;}else{o.c=p.c;o.R=p.r;if(p.e){const m=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...p.e)).transpose().elements;o.m=[m[0],m[1],m[2],m[4],m[5],m[6],m[8],m[9],m[10]];}}return o;});
  const f=(x,y,z)=>{let d=1e3;for(let i=0;i<n;i++){const p=Q[i];let e;if(p.d){const px=x-p.a[0],py=y-p.a[1],pz=z-p.a[2];let t=(px*p.d[0]+py*p.d[1]+pz*p.d[2])/p.l;t=t<0?0:t>1?1:t;const u=(px-p.d[0]*t)*p.f,v=py-p.d[1]*t,w=pz-p.d[2]*t;e=Math.sqrt(u*u+v*v+w*w)-(p.r+(p.q-p.r)*t);}
      else{let u=x-p.c[0],v=y-p.c[1],w=z-p.c[2];if(p.m){const m=p.m,a=m[0]*u+m[3]*v+m[6]*w,b=m[1]*u+m[4]*v+m[7]*w,c=m[2]*u+m[5]*v+m[8]*w;u=a;v=b;w=c;}const R=p.R,a=u/R[0],b=v/R[1],c=w/R[2],k0=Math.sqrt(a*a+b*b+c*c),q0=a/R[0],q1=b/R[1],q2=c/R[2],k1=Math.sqrt(q0*q0+q1*q1+q2*q2);e=k1<1e-9?-Math.min(R[0],R[1],R[2]):k0*(k0-1)/k1;}
      D[i]=e;const k=p.k;if(p.cut){const h=Math.max(k-Math.abs(d+e),0)/k;d=Math.max(d,-e)+h*h*k*.25;}else{const h=Math.max(k-Math.abs(d-e),0)/k;d=Math.min(d,e)-h*h*k*.25;}}
    return disp?d+disp(x,y,z):d;};f.D=D;f.P=P;return f;};
CRK.grad=(f,p,e=.002)=>nrm([f(p[0]+e,p[1],p[2])-f(p[0]-e,p[1],p[2]),f(p[0],p[1]+e,p[2])-f(p[0],p[1]-e,p[2]),f(p[0],p[1],p[2]+e)-f(p[0],p[1],p[2]-e)]);
CRK.on=(f,p,n=5)=>{p=[...p];let g=[0,1,0];for(let i=0;i<n;i++){g=CRK.grad(f,p);const d=f(p[0],p[1],p[2]);p=add(p,g,-d*.9);}return{p,n:CRK.grad(f,p,.004)};};
/* its surface as a net of about equal squares, h metres wide: {P, N, X} */
CRK.netGo=function*(f,h){let lo=[9,9,9],hi=[-9,-9,-9];for(const p of f.P){if(p.cut)continue;const R=p.a?Math.max(p.r,p.q??p.r):Math.max(...p.r);for(const c of p.a?[p.a,p.b]:[p.c])for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],c[i]-R);hi[i]=Math.max(hi[i],c[i]+R);}}
  const B=4,N=[0,0,0];for(let i=0;i<3;i++){lo[i]-=h*2.5;N[i]=Math.ceil((hi[i]+h*2.5-lo[i])/h/B)*B+1;}const[nx,ny,nz]=N,F=new Float32Array(nx*ny*nz).fill(NaN),at=(i,j,k)=>i+nx*(j+ny*k),val=(i,j,k)=>{const q=at(i,j,k);let v=F[q];if(v!==v)v=F[q]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);return v;};
  const id=new Int32Array(nx*ny*nz).fill(-1),P=[],X=[],cells=[],lim=(B*.866+1)*h*1.35;
  for(let c=0;c<nz-1;c+=B)for(let b=0;b<ny-1;b+=B){yield;for(let a=0;a<nx-1;a+=B){if(Math.abs(val(a+B/2,b+B/2,c+B/2))>lim)continue;
    for(let k=c;k<c+B;k++)for(let j=b;j<b+B;j++)for(let i=a;i<a+B;i++){let sx=0,sy=0,sz=0,n=0,m=0;const v=[val(i,j,k),val(i+1,j,k),val(i,j+1,k),val(i+1,j+1,k),val(i,j,k+1),val(i+1,j,k+1),val(i,j+1,k+1),val(i+1,j+1,k+1)];for(let q=0;q<8;q++)if(v[q]<0)m|=1<<q;if(m===0||m===255)continue;
      for(let q=0;q<8;q++)for(const s of[1,2,4])if(!(q&s)){const r=q|s;if((v[q]<0)!==(v[r]<0)){const t=v[q]/(v[q]-v[r]);sx+=(q&1)+(s===1?t:0);sy+=(q>>1&1)+(s===2?t:0);sz+=(q>>2&1)+(s===4?t:0);n++;}}
      id[at(i,j,k)]=P.length;P.push([lo[0]+(i+sx/n)*h,lo[1]+(j+sy/n)*h,lo[2]+(k+sz/n)*h]);cells.push([i,j,k,m]);}}}
  const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?X.push(a,b,c,a,c,d):X.push(a,c,b,a,d,c);};
  for(const[i,j,k,m]of cells){const s=m&1;if(j&&k&&s!==(m>>1&1))quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],s);if(i&&k&&s!==(m>>2&1))quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],s);if(i&&j&&s!==(m>>4&1))quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],s);}
  yield;const NN=[];for(let i=0;i<P.length;i++){if((i&127)===127)yield;let p=P[i];for(let q=0;q<2;q++){const g=CRK.grad(f,p,h*.25);p=add(p,g,-f(p[0],p[1],p[2])*.8);}P[i]=p;NN.push(CRK.grad(f,p,h*.35));}
  return{P,N:NN,X};};
CRK.net=(f,h)=>{const g=CRK.netGo(f,h);for(;;){const r=g.next();if(r.done)return r.value;}};
/* ---- a creature being made ---- */
CRK.make=function(o={}){const C={lo:!!o.lo,B:[],ix:{},P:[],N:[],C:[],D:[],S:[],I:[],W:[],X:[],K:[],SH:[],legs:[],f:null};let rs=o.seed||7;C.r=()=>{rs=(rs*16807)%2147483647;return(rs-1)/2147483646;};let mask=0,pat=0,gloss=0,str=1,dk=null;
  C.set=(p=0,m=0,g=0,w=1,d=null)=>{pat=p;mask=m;gloss=g;str=w;dk=d==null?null:col(d);};/* what the following parts are painted with: pattern (CRK.mat), how much the animal's own tint counts, how shiny, how strong the pattern is, its second colour */
  C.bone=(n,up,p)=>{if(C.ix[n]!=null)return C;C.ix[n]=C.B.length;C.B.push({n,up:up==null?-1:C.ix[up],p});return C;};
  C.v=(p,n,c,w,s,d)=>{const i=C.P.length/3;C.P.push(p[0],p[1],p[2]);C.N.push(n[0],n[1],n[2]);C.C.push(c[0],c[1],c[2]);const q=s||[pat,mask,gloss,str],e2=d||dk||c;C.D.push(e2[0],e2[1],e2[2]);C.S.push(q[0],q[1],q[2],q[3]??1);C.K.push(null);for(let k=0;k<4;k++){const e=w[k];C.I.push(e?C.ix[e[0]]:0);C.W.push(e?e[1]:0);}return i;};
  const wt=(w,p)=>typeof w==='string'?[[w,1]]:typeof w==='function'?w(p[0],p[1],p[2]):w;C.wt=wt;
  C.tri=(a,b,c)=>C.X.push(a,b,c);
  /* col: colour or (x,y,z,n) → colour; pat: (x,y,z,n) → [pattern, tint, shine] */
  /* the heavy part of it on its own: when a kind is made a few ms a frame (CRK.soon) it stops on the way, and isn't done again when the rest is drawn from the beginning (SL.long, 12w8b2) */
  const skinGo=function*(prims,h,color,pt,dark,soft,disp,ao,own){const f=CRK.sdf(prims,disp),M=yield*CRK.netGo(f,h),V=[];
    for(let i=0;i<M.P.length;i++){if((i&63)===63)yield;const p=M.P[i],n=M.N[i],W={};f(p[0],p[1],p[2]);for(let q=0;q<prims.length;q++){if(prims[q].cut)continue;const w=1/(Math.max(f.D[q],0)/soft+.35)**4,m=prims[q].n;W[m]=Math.max(W[m]||0,w);}let L=own?own(p,Object.entries(W)):Object.entries(W);L=L.sort((a,b)=>b[1]-a[1]).slice(0,4);const s=L.reduce((a,b)=>a+b[1],0);L=L.map(e=>[e[0],e[1]/s]);
      let c=col(typeof color==='function'?color(p[0],p[1],p[2],n):color);if(ao){const e=h*2.2,a=Math.min(1,Math.max(0,f(p[0]+n[0]*e,p[1]+n[1]*e,p[2]+n[2]*e)/e)),d=(1-ao)+ao*a;c=[c[0]*d,c[1]*d,c[2]*d];}V.push([p,n,c,L,pt&&pt(p[0],p[1],p[2],n),dark!=null?col(typeof dark==='function'?dark(p[0],p[1],p[2],n):dark):null]);}
    return{f,V,X:M.X,rs};};
  C.skin=(prims,{h=.02,color=0xffffff,pt=null,dark=null,soft=.03,disp=null,ao=.35,own=null}={})=>{if(C.lo)h*=o.coarse||1.75;const S=SL.long(()=>skinGo(prims,h,color,pt,dark,soft,disp,ao,own)),b0=C.P.length/3;rs=S.rs;C.f=C.f||S.f;for(const v of S.V)C.v(...v);for(const x of S.X)C.X.push(b0+x);return S.f;};
  C.on=(p,f=C.f)=>CRK.on(f,p);
  /* an ellipsoid; e = turns; part: [from, to] of its height (lids: half a shell) */
  C.ball=(w,c,r,color,{seg=10,e=null,cut=null,grad=null}={})=>{if(typeof r==='number')r=[r,r,r];if(C.lo)seg=Math.max(5,Math.round(seg*.6));const n=Math.max(3,Math.round(seg*.62)),m=e?new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...e)):null,v=new V3(),R=[],k0=col(color),y0=cut?cut[0]:-1,y1=cut?cut[1]:1;
    for(let i=0;i<=n;i++){const a=mix(Math.asin(y0),Math.asin(y1),i/n),cy=Math.sin(a),cr=Math.cos(a),q=[];for(let k=0;k<=seg;k++){const t=(k%seg)/seg*6.2832,x=Math.cos(t)*cr,z=Math.sin(t)*cr;v.set(x*r[0],cy*r[1],z*r[2]);if(m)v.applyMatrix4(m);const p=[v.x+c[0],v.y+c[1],v.z+c[2]];v.set(x/r[0],cy/r[1],z/r[2]);if(m)v.applyMatrix4(m);v.normalize();q.push(C.v(p,[v.x,v.y,v.z],grad?col(grad(x,cy,z)):k0,wt(w,p)));}R.push(q);}
    for(let i=0;i<n;i++)for(let k=0;k<seg;k++){if(i>0||cut&&y0>-1)C.X.push(R[i][k],R[i+1][k+1],R[i][k+1]);if(i<n-1||cut&&y1<1)C.X.push(R[i][k],R[i+1][k],R[i+1][k+1]);}};
  /* a tube along points; r a number or a list ([x,y] = flat) */
  C.tube=(w,pts,r,color,{seg=7,sm=0,cap=1,up=[0,0,1]}={})=>{if(C.lo){seg=Math.max(4,Math.round(seg*.6));sm=sm>1?Math.ceil(sm/2):sm;}let rr=pts.map((_,i)=>{const q=Array.isArray(r)?r[Math.min(i,r.length-1)]:r;return Array.isArray(q)?q:[q,q];});
    if(sm){const c=new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p))),m=(pts.length-1)*sm,A=[],Q=[];for(let i=0;i<=m;i++){const u=i/m,p=c.getPoint(u),j=Math.min(pts.length-2,Math.floor(u*(pts.length-1))),t=u*(pts.length-1)-j;A.push([p.x,p.y,p.z]);Q.push([mix(rr[j][0],rr[j+1][0],t),mix(rr[j][1],rr[j+1][1],t)]);}pts=A;rr=Q;}
    const n=pts.length,R=[];let ref=up;for(let i=0;i<n;i++){const d=nrm(sub(pts[Math.min(n-1,i+1)],pts[Math.max(0,i-1)]));let s=cross(ref,d);if(Math.hypot(...s)<.05)s=cross([1,0,0],d);s=nrm(s);const u=cross(d,s);ref=u;const q=[],dr=i<n-1?rr[i+1][0]-rr[i][0]:rr[i][0]-rr[i-1][0],dl=Math.hypot(...sub(pts[Math.min(n-1,i+1)],pts[Math.max(0,i-1)]))||1,sl=-dr/dl;
      for(let k=0;k<seg;k++){const t=k/seg*6.2832,a=Math.cos(t),b=Math.sin(t),p=[0,1,2].map(x=>pts[i][x]+s[x]*a*rr[i][0]+u[x]*b*rr[i][1]),N=nrm([0,1,2].map(x=>s[x]*a/Math.max(1e-4,rr[i][0])*rr[i][1]+u[x]*b+d[x]*sl));q.push(C.v(p,N,col(typeof color==='function'?color(i/(n-1),t,p):color),wt(w,p)));}R.push(q);}
    for(let i=0;i<n-1;i++)for(let k=0;k<seg;k++){const l=(k+1)%seg;C.X.push(R[i][k],R[i][l],R[i+1][l],R[i][k],R[i+1][l],R[i+1][k]);}
    if(cap)for(const e of[0,1]){const i=e?n-1:0,d=nrm(sub(pts[i],pts[e?n-2:1])),c=C.v(add(pts[i],d,Math.min(...rr[i])*.6),d,col(typeof color==='function'?color(e,0,pts[i]):color),wt(w,pts[i]));for(let k=0;k<seg;k++){const l=(k+1)%seg;e?C.X.push(R[i][k],R[i][l],c):C.X.push(R[i][l],R[i][k],c);}}};
  /* a feather (or a leaf, an ear, a lock of wool): from p along d, its face towards n; L long, wd wide, arched over by bend, cupped by cup. c = [at the quill, the vane, the edge] ; t thick. tip 0 round .. 1 pointed */
  C.feather=(w,p,d,n,L,wd,c,{bend=.15,cup=.18,t=.10,tip=.3,m=5,w0=.45,quill=null,two=1}={})=>{if(C.lo)m=Math.max(2,Math.round(m*.5));d=nrm(d);n=nrm(add(n,d,-dot(n,d)));const s=cross(n,d),ca=c.map?c.map(col):[col(c),col(c),col(c)],A=[],T=wd*t;
    const pt=(u,x)=>{const q=add(add(p,d,u*L),s,x);return add(q,n,-bend*L*u*u-cup*x*x/Math.max(1e-4,wd));},W=u=>wd*(u<.45?mix(w0,1,Math.sin(u/.45*1.5708)):Math.pow(Math.max(0,1-Math.pow((u-.45)/.55,2+(1-tip)*1.6)),mix(.5,1.0,tip)));
    const ww=q=>wt(w,q),put=(q,N,k,K)=>{const i=C.v(q,N,k,ww(p));C.K[i]=K;return i;},x0=C.X.length,dn=two?0:-.45;const row=[];for(let i=0;i<=m;i++){const u=i/m,x=W(u)*.5,b=nrm(add(n,d,2*bend*u)),ce=mix3(ca[1],ca[2],.35+.65*ss(.45,1,u)),cm=mix3(ca[0],ca[1],ss(0,.5,u));
      if(i===m&&x<wd*.12){const q=pt(1,0);row.push([put(q,b,ca[2],add(nrm(d),b,dn))]);continue;}const L0=pt(u,-x),R0=pt(u,x),M0=add(pt(u,0),b,T*(1-u*.6)),U0=add(pt(u,0),b,-T*.55*(1-u*.6));const e=[put(L0,nrm(add(b,s,-.7)),ce,add([-s[0],-s[1],-s[2]],b,dn)),put(M0,b,quill?mix3(cm,col(quill),.6):cm,[b[0]*dn*2,b[1]*dn*2,b[2]*dn*2]),put(R0,nrm(add(b,s,.7)),ce,add(s,b,dn))];if(two){const u=[-b[0],-b[1],-b[2]],k=mix3(cm,[0,0,0],.18);e.push(put(R0,nrm(add(u,s,.5)),ce,s),put(U0,u,k,[0,0,0]),put(L0,nrm(add(u,s,-.5)),ce,[-s[0],-s[1],-s[2]]));}row.push(e);}
    for(let i=0;i<m;i++){const a=row[i],b=row[i+1];if(b.length===1){for(const k of two?[0,1,3,4]:[0,1])C.X.push(a[k],a[k+1],b[0]);continue;}for(const k of two?[0,1,3,4]:[0,1])C.X.push(a[k],a[k+1],b[k+1],a[k],b[k+1],b[k]);}
    const a=row[0];if(!two)C.SH.push(x0,C.X.length);};
  /* two cartoon eyes: big, black, a glint, and lids that come down (bones LidL, LidR on the head). p = the left one's place, out = which way it looks */
  C.eyes=(p,out,r,{lid=0xffffff,white=null,iris=null,ir=.62,glint=1,rim=null,lash=0,head='Head',flat=.62,pie=0,name='Lid'}={})=>{for(const s of[1,-1]){const c=[p[0]*s,p[1],p[2]],o=nrm([out[0]*s,out[1],out[2]]),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,0,1),new V3(...o))),E=[e.x,e.y,e.z],q=[pat,mask,gloss,str,dk];
      if(rim!=null){C.set(1,0,0);C.ball(head,add(c,o,-r*.06),[r*1.26,r*1.38,r*flat*.82],rim,{seg:12,e:E});}C.set(0,0,1);const R=[r,r*1.12,r*flat];if(lash&&!C.lo){const sd=nrm(cross([0,1,0],o)),u=cross(o,sd);C.set(0,0,0);for(let i=0;i<lash;i++){const a=(i-(lash-1)/2)*.36,q=add(add([0,0,0],u,Math.cos(a)),sd,Math.sin(a)),b=add(add(c,q,r*1.04),o,r*flat*.25);C.tube(head,[b,add(add(b,q,r*.30),o,r*.42),add(add(b,q,r*.85),o,r*.62)],[r*.10,r*.075,r*.015],0x1a1214,{seg:4,cap:0});}C.set(0,0,1);}C.ball(head,c,R,white??0x0d0a0c,{seg:14,e:E});let f=c;if(white!=null){const k=r*(1-ir*.55);f=add(c,o,r*flat*.42);if(iris!=null){C.ball(head,add(c,o,r*flat*.32),[r*(ir+.16),r*(ir+.20),r*flat*.72],iris,{seg:12,e:E});f=add(c,o,r*flat*.40);}C.ball(head,f,[r*ir,r*ir*1.2,r*flat*.70],0x0d0a0c,{seg:12,e:E});}
      if(glint&&!C.lo){const u=nrm(cross(cross(o,[0,1,0]),o)),sd=nrm(cross([0,1,0],o)),g=add(add(add(c,o,r*flat*(white!=null?1.06:.86)),u,r*.40),sd,-r*.26);C.set(0,0,2);C.ball(head,g,[r*.24,r*.28,r*.14],0xffffff,{seg:6,e:E});}
      C.set(q[0],q[1],q[2]*.4,q[3],q[4]);/* the lid: a shell over the eye, squashed up out of sight at its top edge until it blinks */if(name){const n=name+(s>0?'L':'R');C.bone(n,head,add(c,[0,1,0],r*1.12));C.ball(n,add(c,o,r*.02),[r*1.10,r*1.22,r*flat*1.16],lid,{seg:12,e:E});}C.set(...q);}};
  /* cloth lying on the skin: f(u,v) → about where, off = how far above it */
  C.drape=(w,nu,nv,f,off,color,{on=C.f}={})=>{if(C.lo){nu=Math.ceil(nu*.5);nv=Math.ceil(nv*.5);}const R=[];for(let j=0;j<=nv;j++){const q=[];for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,S=CRK.on(on,f(u,v)),e=i===0||j===0||i===nu||j===nv;q.push([S,col(color(u,v)),e]);}R.push(q);}
    const I=R.map(r=>r.map(([S,c])=>C.v(add(S.p,S.n,off),S.n,c,wt(w,S.p)))),put=(a,b)=>{const[S,c]=a,[T,k]=b,o=nrm(cross(sub(T.p,S.p),S.n)),x=[C.v(add(S.p,S.n,off),o,c,wt(w,S.p)),C.v(add(T.p,T.n,off),o,k,wt(w,T.p)),C.v(add(T.p,T.n,-.01),o,k,wt(w,T.p)),C.v(add(S.p,S.n,-.01),o,c,wt(w,S.p))];C.X.push(x[0],x[1],x[2],x[0],x[2],x[3]);};
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)C.X.push(I[j][i],I[j][i+1],I[j+1][i+1],I[j][i],I[j+1][i+1],I[j+1][i]);for(let i=0;i<nu;i++){put(R[0][i+1],R[0][i]);put(R[nv][i],R[nv][i+1]);}for(let j=0;j<nv;j++){put(R[j][0],R[j+1][0]);put(R[j+1][nu],R[j][nu]);}};
  C.leg=(name,hip,knee,foot,bend,up='Body')=>{C.legs.push({name,a:C.ix[hip],b:C.ix[knee],c:C.ix[foot],up:C.ix[up],s:bend});};
  C.done=()=>{/* every face looks the way its corners do */{const P=C.P,N=C.N,X=C.X;for(let i=0;i<X.length;i+=3){const a=X[i]*3,b=X[i+1]*3,c=X[i+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];if((uy*vz-uz*vy)*(N[a]+N[b]+N[c])+(uz*vx-ux*vz)*(N[a+1]+N[b+1]+N[c+1])+(ux*vy-uy*vx)*(N[a+2]+N[b+2]+N[c+2])<0){const t=X[i+1];X[i+1]=X[i+2];X[i+2]=t;}}}
    const F=(a,n)=>new THREE.Float32BufferAttribute(a,n),g=new THREE.BufferGeometry();g.setAttribute('position',F(C.P,3));g.setAttribute('normal',F(C.N,3));g.setAttribute('color',F(C.C,3));g.setAttribute('aD',F(C.D,3));g.setAttribute('aS',F(C.S,4));g.setAttribute('skinIndex',new THREE.Uint8BufferAttribute(C.I,4));g.setAttribute('skinWeight',F(C.W,4));g.setIndex(C.X);{const Y=C.X.slice();for(let q=0;q<C.SH.length;q+=2)for(let i=C.SH[q];i<C.SH[q+1];i+=3){const t=Y[i+1];Y[i+1]=Y[i+2];Y[i+2]=t;}g.userData.ink=[Y,C.K];}g.computeBoundingBox();g.computeBoundingSphere();g.boundingSphere.radius*=1.5;return g;};
  return C;};
/* the ink's shape: the same corners, `normal` = which way each is pushed out (smoothed over the seams; feathers only sideways, so rows of them don't blot each other) */
CRK.ink=g=>{const I=g.userData.ink,p=g.attributes.position,n=g.attributes.normal,M=new Map(),K=[],A=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const q=Math.round(p.getX(i)*4e3)+'_'+Math.round(p.getY(i)*4e3)+'_'+Math.round(p.getZ(i)*4e3);K.push(q);const s=M.get(q)||[0,0,0];s[0]+=n.getX(i);s[1]+=n.getY(i);s[2]+=n.getZ(i);M.set(q,s);}
  for(let i=0;i<p.count;i++){const s=I[1][i]||nrm(M.get(K[i]));A.set(s,i*3);}const k=new THREE.BufferGeometry();for(const a of['position','skinIndex','skinWeight'])k.setAttribute(a,g.attributes[a]);k.setAttribute('normal',new THREE.BufferAttribute(A,3));k.setIndex(I[0]);k.boundingBox=g.boundingBox;k.boundingSphere=g.boundingSphere;return k;};
/* a kind: its shape in full and coarse, its bones */
CRK.kindGo=function*(id,f,o={}){if(CRK.k[id])return;const mk=q=>()=>{const C=CRK.make({...o,...q});f(C);return C;},A=yield*styTry(mk({}));yield;const L=yield*styTry(mk({lo:1}));yield;const full=A.done();yield;const lo=L.done();yield;if(!CRK.k[id])CRK.k[id]={id,full,lo,B:A.B,ix:A.ix,legs:A.legs.map(l=>{const p=n=>A.B[n].p,a=p(l.a),b=p(l.b),c=p(l.c),d1=sub(b,a),d2=sub(c,b);return{...l,h:a,f:c,l1:Math.hypot(d1[1],d1[2]),l2:Math.hypot(d2[1],d2[2]),t1:Math.atan2(d1[2],-d1[1]),t2:Math.atan2(d2[2],-d2[1]),ax:Math.atan2(c[0]-a[0],a[1]-c[1])};}),n:A.B.length};};
CRK.kind=function(id,f,o){if(!CRK.k[id]){const s=SL.sync,q=SL.on;SL.sync=1;SL.on=0;try{for(const _ of CRK.kindGo(id,f,o));}finally{SL.sync=s;SL.on=q;}}return CRK.k[id];};
/* is it there? If not it's made, a few ms a frame (13pc): one took a tenth of a second */
CRK.jobs=new Map();CRK.soon=(id,f,o)=>{if(CRK.k[id]||CRK.bad)return true;if(!CRK.jobs.has(id))CRK.jobs.set(id,CRK.kindGo(id,f,o));return false;};
/* the same for a world's list of steps (…Work): a few ms a step until it's there */CRK.first=function*(id,f,o){for(let n=0;n<900&&!CRK.soon(id,f,o);n++){CRK.work(4);yield;}};
CRK.work=ms=>{for(const[id,g]of CRK.jobs){SL.end=performance.now()+ms;let d;try{do d=g.next().done;while(!d&&performance.now()<SL.end);}catch(e){console.error('creature '+id,e);d=true;CRK.bad=1;/* nobody waits for one that can't be made */}if(d)CRK.jobs.delete(id);return;}};
/* ---- one animal's bones ---- */
CRK.Body=class{constructor(K){this.K=K;const n=K.n;this.R=new Float32Array(n*3);this.T=new Float32Array(n*3);this.S=new Float32Array(n*3).fill(1);this.M=new Float32Array(n*12);this.u=K.B.map(b=>b.up);this.p=new Float32Array(n*3);K.B.forEach((b,i)=>this.p.set(b.p,i*3));this.ix=K.ix;this.rest();this.solve();}
  rest(){this.R.fill(0);this.T.fill(0);this.S.fill(1);}
  r(n,x,y=0,z=0){const i=this.ix[n];if(i==null)return;const R=this.R;R[i*3]=x;R[i*3+1]=y;R[i*3+2]=z;}
  t(n,x,y,z){const i=this.ix[n];if(i==null)return;const R=this.T;R[i*3]=x;R[i*3+1]=y;R[i*3+2]=z;}
  s(n,x,y=x,z=x){const i=this.ix[n];if(i==null)return;const R=this.S;R[i*3]=x;R[i*3+1]=y;R[i*3+2]=z;}
  /* one bone's place in the body's space: its parent's × there × turned (Y, X, Z) × scaled × back */
  one(i){const j=i*3,R=this.R,T=this.T,S=this.S,p=this.p,M=this.M,m=i*12,cx=Math.cos(R[j]),sx=Math.sin(R[j]),cy=Math.cos(R[j+1]),sy=Math.sin(R[j+1]),cz=Math.cos(R[j+2]),sz=Math.sin(R[j+2]),a=S[j],b=S[j+1],c=S[j+2];
    const r0=(cy*cz+sy*sx*sz)*a,r1=(-cy*sz+sy*sx*cz)*b,r2=sy*cx*c,r3=cx*sz*a,r4=cx*cz*b,r5=-sx*c,r6=(-sy*cz+cy*sx*sz)*a,r7=(sy*sz+cy*sx*cz)*b,r8=cy*cx*c,px=p[j],py=p[j+1],pz=p[j+2],x=px+T[j]-(r0*px+r1*py+r2*pz),y=py+T[j+1]-(r3*px+r4*py+r5*pz),z=pz+T[j+2]-(r6*px+r7*py+r8*pz);
    const u=this.u[i];if(u<0){M[m]=r0;M[m+1]=r1;M[m+2]=r2;M[m+3]=x;M[m+4]=r3;M[m+5]=r4;M[m+6]=r5;M[m+7]=y;M[m+8]=r6;M[m+9]=r7;M[m+10]=r8;M[m+11]=z;return;}
    const q=u*12;for(let k=0;k<3;k++){const e=M[q+k*4],f=M[q+k*4+1],g=M[q+k*4+2];M[m+k*4]=e*r0+f*r3+g*r6;M[m+k*4+1]=e*r1+f*r4+g*r7;M[m+k*4+2]=e*r2+f*r5+g*r8;M[m+k*4+3]=e*x+f*y+g*z+M[q+k*4+3];}}
  upTo(i){if(this.u[i]>=0)this.upTo(this.u[i]);this.one(i);}
  /* leg l's foot goes to where it stands at rest + (dx,dy,dz), whatever its body does (set the body first); k 0..1: how much it obeys (0: hangs from the hip as it is) */
  leg(i,dz=0,dy=0,dx=0,pitch=0,k=1){const L=this.K.legs[i],u=L.up;this.upTo(u);const M=this.M,m=u*12;let x=L.f[0]+dx-M[m+3],y=L.f[1]+dy-M[m+7],z=L.f[2]+dz-M[m+11];
    const X=M[m]*x+M[m+4]*y+M[m+8]*z,Y=M[m+1]*x+M[m+5]*y+M[m+9]*z,Z=M[m+2]*x+M[m+6]*y+M[m+10]*z,s2=M[m+1]**2+M[m+5]**2+M[m+9]**2,s1=M[m]**2+M[m+4]**2+M[m+8]**2,s3=M[m+2]**2+M[m+6]**2+M[m+10]**2;x=X/s1-L.h[0];y=Y/s2-L.h[1];z=Z/s3-L.h[2];
    const az=Math.atan2(x,-y)-L.ax,down=Math.hypot(x,y),d=Math.min(L.l1+L.l2-1e-4,Math.max(Math.abs(L.l1-L.l2)+1e-3,Math.hypot(down,z))),th=Math.atan2(z,down),A=Math.acos(Math.max(-1,Math.min(1,(L.l1**2+d*d-L.l2**2)/(2*L.l1*d)))),f1=th+L.s*A,ky=-Math.cos(f1)*L.l1,kz=Math.sin(f1)*L.l1,f2=Math.atan2(Math.sin(th)*d-kz,Math.cos(th)*d+ky);
    const R=this.R,h=-(f1-L.t1),q=-(f2-L.t2)-h,bp=Math.atan2(M[m+9],M[m+5]);R[L.a*3]=h*k;R[L.a*3+1]=0;R[L.a*3+2]=az*k;R[L.b*3]=q*k;R[L.c*3]=(-h-q-bp)*k+pitch;R[L.c*3+2]=-az*k*.8;}
  solve(){for(let i=0,n=this.u.length;i<n;i++)this.one(i);}};
/* where a foot is in its step: [ahead -.5...5, up 0..1]; on the ground for the share d of it. One round of ph carries the body stride/d */
CRK.foot=(ph,d=.62)=>{ph-=Math.floor(ph);return ph<d?[.5-ph/d,0]:[-.5+ss(0,1,(ph-d)/(1-d)),Math.sin((ph-d)/(1-d)*Math.PI)];};
CRK.to=(A,k,v,dt,s=5)=>A[k]=(A[k]||0)+(v-(A[k]||0))*(1-Math.exp(-dt*s));
/* blinking: 0 open .. 1 shut */
CRK.blink=(A,dt)=>{A.bl=(A.bl??Math.random()*3)-dt;if(A.bl<-.16)A.bl=Math.random()<.2?.12:1.6+Math.random()*4.5;return A.bl<0?Math.sin(-A.bl/.16*Math.PI):0;};
CRK.lids=(B,c)=>{const o=c>.03?1:0;for(const n of['LidL','LidR'])B.s(n,o,Math.max(.001,c),o);};
/* ---- one skinned mesh for one animal, the bones worked out by CrBody ---- */
/* ink for those shapes, w metres wide */
CRK.inkMat=w=>{const m=new THREE.ShaderMaterial({side:THREE.BackSide,polygonOffset:true,polygonOffsetFactor:1.2,polygonOffsetUnits:2,uniforms:{uW:{value:w}},fragmentShader:'void main(){gl_FragColor=vec4(.055,.04,.05,1.);}',
  vertexShader:'uniform float uW;\n#include <common>\n#include <skinning_pars_vertex>\nvoid main(){vec3 objectNormal=normal,transformed=position;\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <skinning_vertex>\ngl_Position=projectionMatrix*modelViewMatrix*vec4(transformed+objectNormal*uW,1.);}'});return m;};
CRK.one=function(K,mat,ink){const g=new THREE.Group(),m=new THREE.SkinnedMesh(K.full,mat),B=new CRK.Body(K),bones=K.B.map(()=>new THREE.Bone()),sk=new THREE.Skeleton(bones,K.B.map(()=>new THREE.Matrix4())),I=new THREE.Matrix4();sk.update=()=>{};if(!sk.boneTexture)sk.computeBoneTexture();
  const L=[m];if(ink){K.ink=K.ink||CRK.ink(K.full);K.inkLo=K.inkLo||CRK.ink(K.lo);const k=new THREE.SkinnedMesh(K.ink,ink);k.userData.ink=1;k.castShadow=false;k.raycast=()=>{};L.push(k);}
  for(const q of L){q.bindMode='detached';q.bind(sk,I);q.boundingBox=K.full.boundingBox;q.boundingSphere=K.full.boundingSphere;g.add(q);}m.castShadow=m.receiveShadow=true;
  const put=()=>{const M=B.M,O=sk.boneMatrices;for(let i=0;i<K.n;i++){const a=i*12,b=i*16;for(let r=0;r<3;r++)for(let c=0;c<4;c++)O[b+c*4+r]=M[a+r*4+c];O[b+15]=1;}sk.boneTexture.needsUpdate=true;};put();
  return{g,m,k:L[1],B,put,detail(lo,inkOn){const G=lo?K.lo:K.full;if(m.geometry!==G){m.geometry=G;if(L[1])L[1].geometry=lo?K.inkLo:K.ink;}if(L[1])L[1].visible=inkOn;}};};

/* ---- many of a kind at once ---- the lit skin with its patterns: aS = [pattern, tint, shine, strength], aD the second colour. Patterns: 1 short fur 2 a giraffe's patches 3 a jaguar's rosettes 4 soft feathers 5 wool 6 rings of growth (strength = how far from the middle)
   7 wrinkled scaly skin 8 long coarse hair 9 two colours with a clean edge between them (strength .5) 10 a parrot's bands 11 soft hide with creases */
const VX=`attribute vec4 skinIndex,skinWeight,aS;attribute vec3 aD;attribute float aRow;uniform highp sampler2D uBt;varying vec3 vRp,vRn,vRd;varying vec4 vRs,vRt;flat varying float vPt;
mat4 crB(float i){int x=int(i+.5)*3,y=int(aRow+.5);return transpose(mat4(texelFetch(uBt,ivec2(x,y),0),texelFetch(uBt,ivec2(x+1,y),0),texelFetch(uBt,ivec2(x+2,y),0),vec4(0.,0.,0.,1.)));}
mat4 crS(){return crB(skinIndex.x)*skinWeight.x+(skinWeight.y>0.?crB(skinIndex.y)*skinWeight.y:mat4(0.))+(skinWeight.z>0.?crB(skinIndex.z)*skinWeight.z:mat4(0.))+(skinWeight.w>0.?crB(skinIndex.w)*skinWeight.w:mat4(0.));}
`,FX=`uniform highp sampler3D uN3;varying vec3 vRp,vRn,vRd;varying vec4 vRs,vRt;flat varying float vPt;
float crN(vec3 p,float s,float fw){return textureLod(uN3,p*s*.125,max(0.,log2(fw*s*8.))).r;}
vec3 crH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
/* [how far to the nearest, to the edge with the next, its number] */
vec3 crV(vec3 p){vec3 b=floor(p),f=p-b;float a=9.,c=9.,id=0.;for(int k=-1;k<2;k++)for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec3 g=vec3(i,j,k),h=crH(b+g+7.);float d=length(g+.12+h*.76-f);if(d<a){c=a;a=d;id=h.x;}else if(d<c)c=d;}return vec3(a,c-a,id);}
/* rows of small overlapping feathers: dark at each one's rim, in shade under the next */
float crSc(vec2 p){float r=floor(p.y);vec2 c=vec2(fract(p.x+.5*mod(r,2.))-.5,fract(p.y));float d=length(c*vec2(1.,.92));if(d<.74)return 1.-.62*smoothstep(.50,.74,d);c=vec2(fract(p.x+.5*mod(r+1.,2.))-.5,c.y-1.);return .55+.35*smoothstep(-.5,.0,c.y);}
`;
CRK.mat=function(o={}){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0});m.envMapIntensity=.6;m.userData.envSet=1;const U=m.userData.U={uBt:{value:null},uN3:{value:null}};
  m.onBeforeCompile=sh=>{U.uN3.value=mineN3();Object.assign(sh.uniforms,U);sh.vertexShader=VX+sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nmat4 crM=crS();objectNormal=mat3(crM)*objectNormal;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(crM*vec4(transformed,1.)).xyz;vRp=position;vRn=normal;vRd=aD;vRs=aS;vPt=aS.x;vRt=texelFetch(uBt,ivec2(textureSize(uBt,0).x-1,int(aRow+.5)),0);');
    sh.fragmentShader=FX.replace('uniform','#define CRG 2.5\n#define CRJ 8.6\nuniform')+sh.fragmentShader.replace('#include <color_fragment>',`vec3 cB=vColor.rgb,cD=vRd,q=vRp;float pt=floor(vPt+.5),w=vRs.w,fw=max(1e-5,length(fwidth(vRp))),ht=0.,sd=vRt.x;
{vec3 an=abs(vRn);
if(pt==1.||pt==2.||pt==3.){vec3 p=q+sd;float a=crN(vec3(p.xy*vec2(1.,.8),p.z*.30),95.,fw),b=crN(p*vec3(1.,.30,1.),95.,fw),n=mix(a,b,smoothstep(.45,.75,1.-an.y)*smoothstep(-.1,.3,-q.y+an.x+.2));ht=n;
 if(pt==2.){vec3 v=crV((q+.02*crN(p,9.,fw))*CRG+sd*3.);float e=smoothstep(.07,.13,v.y-(1.-w)*.75);vec3 k=cD*(.72+.62*v.z)*(1.15-.35*smoothstep(.55,.1,v.x));cB=mix(cB,k,e);}
 if(pt==3.){float fl=smoothstep(.40,.62,w),br=crN(q+sd*2.,22.,fw)-.5;vec3 u=crV(q*CRJ*1.75+sd*5.),v=crV(q*CRJ+sd*3.);float so=smoothstep(.36,.27,u.x+br*.28)*(1.-fl)*smoothstep(.02,.15,w),r=v.x+br*.30,ring=smoothstep(.17,.23,r)*smoothstep(.47,.40,r)*smoothstep(-.16,-.06,br+.10*sin(v.z*40.));
  cB=mix(cB,cB*vec3(.80,.62,.42),smoothstep(.40,.30,r)*fl);cB=mix(cB,cD,max(so,max(ring,smoothstep(.09,.05,r)*step(.55,v.z))*fl));}
 cB*=.80+.40*n;}
else if(pt==4.){vec3 p=q*w*30.;float s1=crSc(vec2(p.z,-p.y*1.1+p.z*.55)),s2=crSc(vec2(p.x,-p.y-p.z*.7)),s=mix(s2,s1,smoothstep(.45,.75,an.x));s=mix(s,.62,smoothstep(.25,.9,fw*w*30.));float b=crN(q*vec3(1.,.35,.5)+sd,120.,fw);ht=s*.8+b*.4;cB=mix(cD,cB,.25+.75*s)*(.86+.28*b);}
else if(pt==5.){vec3 v=crV(q*26.+sd*5.+.6*crN(q,16.,fw));float c=mix(1.-v.x,.5,smoothstep(.2,.8,fw*26.));float n=crN(q+sd,70.,fw);ht=c*1.3+n*.5;cB*=.66+.42*c+.20*n;}
else if(pt==6.){float r=.5+.5*sin(w*34.);r=mix(r,.5,smoothstep(.15,.5,fwidth(w)*5.5));float n=crN(q,30.,fw);ht=r*.7+n*.7;cB=mix(cB,cD,clamp(w*1.05-.10,0.,1.)*.75)*(.80+.18*r+.26*n);}
else if(pt==7.){vec3 v=crV(q*vec3(1.,1.25,1.)*34.);float c=smoothstep(.02,.22,v.y);c=mix(c,.8,smoothstep(.25,.9,fw*34.));ht=c;cB*=.62+.36*c+.16*v.z*c;}
else if(pt==8.){vec3 p=q+sd;float n=crN(vec3(p.x,p.y*.75,p.z*.13),85.,fw),n2=crN(vec3(p.x,p.y*.7+p.z*.2,p.z*.16)+.37,38.,fw);ht=n+n2;cB=mix(cB,cD,smoothstep(.45,.80,n2)*.55)*(.70+.60*n);}
else if(pt==9.){float n=crN(q*vec3(1.,.4,.7)+sd,100.,fw),e=w+(n-.5)*.05,a=max(.012,fwidth(w)*.7);cB=mix(cD,cB,smoothstep(.5-a,.5+a,e))*(.84+.30*n);ht=n*.7;}
else if(pt==10.){float n=crN(q*vec3(1.,.35,.5)+sd,120.,fw);cB=mix(cD,cB,.5+.5*n)*(.86+.28*n);ht=n;}
/* 11 soft hide with long creases across (an elephant; 13zx-biz-zoo-1) */else if(pt==11.){vec3 p=q+.020*crN(q+sd,9.,fw);vec3 v=crV(p*vec3(11.,27.,11.)+sd*3.);float c=mix(smoothstep(0.,.16,v.y),1.,smoothstep(.15,.6,fw*27.)),n=crN(q+sd,70.,fw),b=crN(q+sd,6.,fw);ht=c*.7+n*.35;cB*=(.80+.18*c)*(.86+.12*n+.14*b);}}
cB*=mix(vec3(1.),vRt.yzw,vRs.y);diffuseColor.rgb*=cB;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness;roughnessFactor=mix(roughnessFactor,.16,clamp(vRs.z,0.,1.));')
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float k=(pt==5.?.010:pt==6.||pt==7.?.006:.0032)*smoothstep(.02,.004,fw);if(k>1e-6&&pt>.5){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec2 dh=vec2(dFdx(ht),dFdy(ht))*k;normal=normalize(abs(dt)*normal-sign(dt)*(dh.x*r1+dh.y*r2));}}`)
     .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.75)*step(1.5,vRs.z)+diffuseColor.rgb*.06;');};
  m.customProgramCacheKey=()=>'crk3';return m;};
CRK.depth=U=>{const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=VX.replace(/(flat )?varying[^;]*;/g,'')+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=(crS()*vec4(transformed,1.)).xyz;');};m.customProgramCacheKey=()=>'crkd1';return m;};
/* n of kind K under `parent`: B[i] their bones, `set(i, matrix, tint)`, then `flush(eye, near, far)` once a frame hands the near ones to the full shape and the others to the coarse one */
CRK.herd=function(K,n,parent){const W=K.n*3+1,data=new Float32Array(W*n*4),tex=new THREE.DataTexture(data,W,n,THREE.RGBAFormat,THREE.FloatType),mt=CRK.mat(),dp=CRK.depth(mt.userData.U);mt.userData.U.uBt.value=tex;tex.needsUpdate=true;const H={K,n,tex,B:[...Array(n)].map(()=>new CRK.Body(K)),mx:[...Array(n)].map(()=>new THREE.Matrix4().makeScale(0,0,0)),im:[],lod:new Uint8Array(n)};
  for(const G of[K.full,K.lo]){const g=new THREE.BufferGeometry();g.setIndex(G.index);for(const a in G.attributes)g.setAttribute(a,G.attributes[a]);const row=new THREE.InstancedBufferAttribute(new Float32Array(n),1);row.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aRow',row);const m=new THREE.InstancedMesh(g,mt,n);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.customDepthMaterial=dp;m.frustumCulled=false;m.raycast=()=>{};m.castShadow=m.receiveShadow=true;m.count=0;m.visible=false;if(typeof LIT!=='undefined')m.userData.lsw=LIT.sw;parent.add(m);H.im.push({m,row});}
  H.tint=(i,seed,c)=>{const o=(i+1)*W*4-4;data[o]=seed;data[o+1]=c?c[0]:1;data[o+2]=c?c[1]:1;data[o+3]=c?c[2]:1;};for(let i=0;i<n;i++)H.tint(i,i*1.37);
  H.set=(i,mx)=>{H.mx[i].copy(mx);data.set(H.B[i].M,i*W*4);};
  H.flush=(eye,near=9,far=80)=>{let a=0,b=0;const[A,Z]=H.im;for(let i=0;i<n;i++){const e=H.mx[i].elements,d=(e[12]-eye.x)**2+(e[13]-eye.y)**2+(e[14]-eye.z)**2;if(d>far*far)continue;if(d<near*near){A.m.setMatrixAt(a,H.mx[i]);A.row.array[a++]=i;}else{Z.m.setMatrixAt(b,H.mx[i]);Z.row.array[b++]=i;}}
    for(const[X,c]of[[A,a],[Z,b]]){X.m.count=c;X.m.visible=c>0;if(c){X.m.instanceMatrix.needsUpdate=true;X.row.needsUpdate=true;}}if(a+b)tex.needsUpdate=true;};
  return H;};
}
