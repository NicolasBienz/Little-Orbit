/* ---------- tools and gear: the kit (13zx) ----------
   Everything you hold is drawn here in code, from one good model used in all places (first person, Little's hand, the inventory, the diary, the icons).
     13zx-tools.js   this file: the drawing space K (tkKit), the one material all of it wears (tkMat, patterns in the shader), the list of looks (TGL)
     13zx-tools2.js  axes and pickaxes · tools3: hammers, hoes, spears · tools4: hoverboards · tools5: potions, bandages, gear · tools6: where they show, choosing a look, icons
   Units are the tool's own (an axe is .62 long): grip at the origin, +y along the handle to the head, +x the way the edge faces.
   K.raw(P,F,mat,o) is what every shape ends in: points, faces, and a crease angle (o.cr): edges sharper than that stay hard. A paint is {m: pattern (TM), c: colour, w: worn/polished 0..1, t: which piece, e: extra}.
   Each model is ONE mesh and one ink shell, shared by every copy (tkModel), all with the same two materials. */
var TM={paint:0,wood:1,bark:2,leather:3,stone:4,steel:5,bronze:6,crystal:7,glow:8,rope:9,cloth:10,gold:11,enamel:12,glass:13,bone:14,rubber:15,carbon:16,rust:17,carpet:18,endwood:19,screen:20,liquid:21,skin:22,gauze:23,coral:24,pcb:25,fur:26,mail:27,checker:28,engrave:29};
var TGL={U:{uGT:{value:0}},T:{},geo:new Map(),mat:null,ink:null};
const tkP=(m,c,w=0,t=0,e=0)=>({m:TM[m],c,w,t,e});
/* a place as one number (rounded to 1/20000, 17 bits each way), so that points in the same place find each other */
const tkAt=(x,y,z)=>{const a=Math.round(x*2e4)+65536,b=Math.round(y*2e4)+65536,c=Math.round(z*2e4)+65536;return a>=0&&a<131072&&b>=0&&b<131072&&c>=0&&c<131072?(a*131072+b)*131072+c:a+','+b+','+c;};
/* room for one piece (v points, t triangles), kept from piece to piece: a tool is made of a hundred, and objects for all their corners took most of the time */
var TKR={v:0,t:0};function tkRoom(v,t){const R=TKR;if(v>R.v){const n=R.v=Math.max(v,R.v*2,2048),I=()=>new Int32Array(n+1);R.X=new Float64Array(n*3);R.W=I();R.wf=I();R.at=I();R.hd=I();R.J=I();}
  if(t>R.t){const n=R.t=Math.max(t,R.t*2,4096),I=()=>new Int32Array(n*3);R.tv=I();R.aj=I();R.sc=I();R.sj=I();R.sn=I();R.tn=new Float64Array(n*3);R.ta=new Float64Array(n);}return R;}
function tkKit(seed=7){
  const pos=[],nor=[],col=[],mt=[],uvs=[],wr=[],idx=[],ip=[],inn=[],ii=[],iw=new Map();let M=new THREE.Matrix4(),sd=seed;const K={};
  K.rnd=(a=0,b=1)=>{sd=(sd*16807+11)%2147483647;return a+(b-a)*(sd/2147483647);};
  const _q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new V3(),_s=new V3();
  /* draw f somewhere else: moved, turned (x, then y, then z), sized */
  K.at=(x,y,z,f,rx=0,ry=0,rz=0,s=1)=>{const M0=M.clone();_e.set(rx,ry,rz,'ZYX');M.multiply(new THREE.Matrix4().compose(new V3(x,y,z),_q.setFromEuler(_e),Array.isArray(s)?new V3(...s):new V3(s,s,s)));f();M=M0;};
  /* the same turned round the handle n times */
  K.round=(n,f,a0=0)=>{for(let i=0;i<n;i++)K.at(0,0,0,()=>f(i),0,a0+i/n*Math.PI*2,0);};
  /* drawn at p with its +y turned to point along d */K.along=(p,d,f,spin=0,s=1)=>{const M0=M.clone();M.multiply(new THREE.Matrix4().compose(new V3(...p),new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),new V3(...d).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),spin)),Array.isArray(s)?new V3(...s):new V3(s,s,s)));f();M=M0;};
  K.raw=(P,F,mat,o={})=>{const nv=P.length;let nt=0,nw=0,n=0,ns=0;for(const f of F)nt+=Math.max(0,f.length-2);const{X,W,wf,at,hd,J,tv,tn,ta,aj,sc,sj,sn}=tkRoom(nv,nt),flip=M.determinant()<0,e=M.elements,key=new Map(),wk=[];
    /* the points where they stand; W: which place a point is at (wf its first point, wk the place as a number) */
    for(let i=0;i<nv;i++){const p=P[i],x=p[0]??0,y=p[1]??0,z=p[2]??0,w=1/(e[3]*x+e[7]*y+e[11]*z+e[15]),a=X[i*3]=(e[0]*x+e[4]*y+e[8]*z+e[12])*w,b=X[i*3+1]=(e[1]*x+e[5]*y+e[9]*z+e[13])*w,c=X[i*3+2]=(e[2]*x+e[6]*y+e[10]*z+e[14])*w,k=tkAt(a,b,c);let j=key.get(k);if(j===undefined){key.set(k,j=nw);wf[nw++]=i;wk.push(k);}W[i]=j;}
    /* triangles: tv corners, tn which way they face, ta twice their size; aj[at[w]..at[w+1]] = those at place w */at.fill(0,0,nw+1);
    for(const f of F){const l=f.length;for(let k=1;k<l-1;k++){const a=flip?f[l-1]:f[0],b=flip?f[l-1-k]:f[k],c=flip?f[l-2-k]:f[k+1],wa=W[a],wb=W[b],wc=W[c];if(wa===wb||wb===wc||wa===wc)continue;
      const x=X[a*3],y=X[a*3+1],z=X[a*3+2],bx=X[b*3]-x,by=X[b*3+1]-y,bz=X[b*3+2]-z,cx=X[c*3]-x,cy=X[c*3+1]-y,cz=X[c*3+2]-z,nx=by*cz-bz*cy,ny=bz*cx-bx*cz,nz=bx*cy-by*cx,A=Math.sqrt(nx*nx+ny*ny+nz*nz);if(A<1e-12)continue;const q=1/A,i=n*3;
      tv[i]=a;tv[i+1]=b;tv[i+2]=c;tn[i]=nx*q;tn[i+1]=ny*q;tn[i+2]=nz*q;ta[n++]=A;at[wa]++;at[wb]++;at[wc]++;}}
    for(let i=0,s=0;i<=nw;i++){const c=at[i];J[i]=at[i]=s;s+=c;}for(let i=0;i<n*3;i++)aj[J[W[tv[i]]]++]=(i/3)|0;
    const cr=Math.cos((o.cr??38)*Math.PI/180),c0=new THREE.Color(mat.c).convertLinearToSRGB(),C=[c0.r*255,c0.g*255,c0.b*255];
    /* ink:'only' = a piece of the ink shell and nothing else */if(o.ink!=='only'){hd.fill(-1,0,nv);for(let t=0;t<n;t++){const tx=tn[t*3],ty=tn[t*3+1],tz=tn[t*3+2];for(let h=0;h<3;h++){const a=tv[t*3+h],w=W[a];let x=0,y=0,z=0;for(let i=at[w],m=at[w+1];i<m;i++){const q=aj[i],qx=tn[q*3],qy=tn[q*3+1],qz=tn[q*3+2];if(qx*tx+qy*ty+qz*tz>cr){const A=ta[q];x+=qx*A;y+=qy*A;z+=qz*A;}}
      const l=1/(Math.sqrt(x*x+y*y+z*z)||1);x*=l;y*=l;z*=l;const k=Math.round(x*90)+128<<16|Math.round(y*90)+128<<8|Math.round(z*90)+128;let j=-1;for(let i=hd[a];i>=0;i=sn[i])if(sc[i]===k){j=sj[i];break;}
      if(j<0){j=pos.length/3;sc[ns]=k;sj[ns]=j;sn[ns]=hd[a];hd[a]=ns++;pos.push(X[a*3],X[a*3+1],X[a*3+2]);nor.push(x,y,z);let cc=C;if(o.vc){const q=o.vc(P[a],a);if(q!=null){const z=new THREE.Color(q).convertLinearToSRGB();cc=[z.r*255,z.g*255,z.b*255];}}
        const sh=o.sh?o.sh(P[a],a):1;col.push(cc[0],cc[1],cc[2],Math.max(0,Math.min(1,sh))*255);mt.push(mat.m,(mat.t||0)*255,(mat.e||0)*255,0);const u=o.uv?o.uv(P[a],a):[P[a][1],P[a][0]+P[a][2]];uvs.push(u[0],u[1]);wr.push(o.vw?o.vw(P[a],a):mat.w||0);}
      idx.push(j);}}}
    /* the ink shell is one closed skin over all the pieces that touch: points in the same place share a corner */if(o.ink!==0){for(let i=0;i<nw;i++){let j=iw.get(wk[i]);if(j===undefined){iw.set(wk[i],j=ip.length/3);const v=wf[i]*3;ip.push(X[v],X[v+1],X[v+2]);inn.push(0,0,0);}
      let x=inn[j*3],y=inn[j*3+1],z=inn[j*3+2];for(let k=at[i],m=at[i+1];k<m;k++){const q=aj[k],A=ta[q];x+=tn[q*3]*A;y+=tn[q*3+1]*A;z+=tn[q*3+2]*A;}inn[j*3]=x;inn[j*3+1]=y;inn[j*3+2]=z;J[i]=j;}for(let i=0;i<n*3;i++)ii.push(J[W[tv[i]]]);}
    return K;};
  /* skin over rings of points (all the same number), closed at the ends. cap: paint for the ends (their middle a little domed: dome) */
  K.loft=(R,mat,o={})=>{/* whichever way round the rings were given, the outside is out */{const n=R[0].length;let s=0;for(let i=0;i<R.length-1;i++){const c=[0,1,2].map(d=>(R[i].reduce((a,p)=>a+p[d],0)+R[i+1].reduce((a,p)=>a+p[d],0))/(2*n));for(let k=0;k<n;k++){const a=R[i][k],b=R[i][(k+1)%n],e=R[i+1][k];const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=e[0]-a[0],vy=e[1]-a[1],vz=e[2]-a[2];s+=(uy*vz-uz*vy)*(a[0]-c[0])+(uz*vx-ux*vz)*(a[1]-c[1])+(ux*vy-uy*vx)*(a[2]-c[2]);}}if(o.inw?s>0:s<0)R=R.map(r=>[...r].reverse());}
   const n=R[0].length,P=[],U=[],F=[];let L=0;R.forEach((r,i)=>{if(i){let d=0;for(let k=0;k<n;k++)d+=Math.hypot(r[k][0]-R[i-1][k][0],r[k][1]-R[i-1][k][1],r[k][2]-R[i-1][k][2]);L+=d/n;}let a=0;for(let k=0;k<=n;k++){const q=r[k%n];if(k){const z=r[k-1];a+=Math.hypot(q[0]-z[0],q[1]-z[1],q[2]-z[2]);}P.push(q);U.push([L+(o.u0||0),a]);}});
    const m=n+1;for(let i=0;i<R.length-1;i++)for(let k=0;k<n;k++){const a=i*m+k;F.push([a,a+1,a+m+1,a+m]);}
    if(o.loop){const l=(R.length-1)*m;for(let k=0;k<n;k++)F.push([l+k,l+k+1,k+1,k]);}
    K.raw(P,F,mat,{...o,uv:o.uv||((p,i)=>U[i])});
    if(o.cap!==0&&!o.loop)for(const e of[0,1]){const r=R[e?R.length-1:0],q=R[e?R.length-2:1],c=[0,0,0];for(const p of r)for(let d=0;d<3;d++)c[d]+=p[d]/n;let rad=0;for(const p of r)rad+=Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])/n;if(rad<1e-5)continue;const c2=[0,0,0];for(const p of q)for(let d=0;d<3;d++)c2[d]+=p[d]/n;const ax=new V3(c[0]-c2[0],c[1]-c2[1],c[2]-c2[2]).normalize();
      const dm=rad*(o.dome??.12),CP=[...r.map(p=>[...p])],k=.72;for(const p of r)CP.push([c[0]+(p[0]-c[0])*k+ax.x*dm*.7,c[1]+(p[1]-c[1])*k+ax.y*dm*.7,c[2]+(p[2]-c[2])*k+ax.z*dm*.7]);CP.push([c[0]+ax.x*dm,c[1]+ax.y*dm,c[2]+ax.z*dm]);const CF=[];for(let a=0;a<n;a++){const b=(a+1)%n;if(e){CF.push([a,b,n+b,n+a],[n+a,n+b,2*n]);}else{CF.push([b,a,n+a,n+b],[n+b,n+a,2*n]);}}
      const e1=new V3(1,0,0).addScaledVector(ax,-ax.x);if(e1.lengthSq()<.01)e1.set(0,0,1);e1.normalize();const e2=new V3().crossVectors(ax,e1);K.raw(CP,CF,o.capM||mat,{cr:o.capCr??38,ink:o.ink,sh:o.sh,uv:p=>{const d=new V3(p[0]-c[0],p[1]-c[1],p[2]-c[2]);return[d.dot(e1)/(o.capM?rad:1),d.dot(e2)/(o.capM?rad:1)];}});}
    return K;};
  /* a ring round a middle: a squarer one with sq > 2 */
  const ringAt=(c,X,Z,rx,rz,seg,sq=2,a0=0)=>{const r=[];for(let k=0;k<seg;k++){const a=a0-k/seg*Math.PI*2,x=Math.cos(a),z=Math.sin(a),l=sq===2?1:Math.pow(Math.pow(Math.abs(x),sq)+Math.pow(Math.abs(z),sq),-1/sq);r.push([c.x+(X.x*x*rx+Z.x*z*rz)*l,c.y+(X.y*x*rx+Z.y*z*rz)*l,c.z+(X.z*x*rx+Z.z*z*rz)*l]);}return r;};
  /* a hose through points. r: a number, or a function of 0..1 giving a number or [across, deep] */
  K.tube=(pts,r,seg,mat,o={})=>{const cv=pts.length>2||o.loop?new THREE.CatmullRomCurve3(pts.map(p=>new V3(...p)),!!o.loop,'catmullrom',o.ten??.5):new THREE.LineCurve3(new V3(...pts[0]),new V3(...pts[1])),n=o.n||(pts.length>2?pts.length*3:2),R=[];let t0=null,X=new V3(...(o.ref||[1,0,0]));
    for(let i=0;i<(o.loop?n:n+1);i++){const u=i/n,c=o.raw?new V3(...pts[i]):cv.getPoint(u),t=o.raw?new V3(...pts[Math.min(pts.length-1,i+1)]).sub(new V3(...pts[Math.max(0,i-1)])).normalize():cv.getTangent(u);X.addScaledVector(t,-X.dot(t));if(X.lengthSq()<1e-6){X.set(0,0,1);X.addScaledVector(t,-X.dot(t));}X.normalize();const Z=new V3().crossVectors(t,X).negate(),q=typeof r==='function'?r(u):r,rx=Array.isArray(q)?q[0]:q,rz=Array.isArray(q)?q[1]:q;R.push(ringAt(c,X,Z,rx,rz,seg,o.sq||2,(o.a0||0)+(o.tw||0)*u));}
    return K.loft(R,mat,o);};
  /* a handle: keys [height, half width (x), half depth (z), x, z], a smooth line through them. K.H remembers it: K.hAt(y) → {x,z,rx,rz} */
  const cr1=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  K.hAt=y=>{const H=K.H;let i=0;while(i<H.length-2&&y>H[i+1][0])i++;const a=H[Math.max(0,i-1)],b=H[i],c=H[i+1],d=H[Math.min(H.length-1,i+2)],t=Math.max(0,Math.min(1,(y-b[0])/(c[0]-b[0]))),g=k=>cr1(a[k]||0,b[k]||0,c[k]||0,d[k]||0,t);return{rx:g(1),rz:g(2),x:g(3),z:g(4)};};
  K.haft=(keys,mat,o={})=>{K.H=keys;const n=o.n||26,seg=o.seg||14,y0=keys[0][0],y1=keys[keys.length-1][0],R=[],X=new V3(1,0,0),Z=new V3(0,0,1);for(let i=0;i<=n;i++){const y=y0+(y1-y0)*i/n,h=K.hAt(y),w=o.wob?1+o.wob*(Math.sin(y*61+1)+.6*Math.sin(y*143)):1;const r=ringAt(new V3(h.x,y,h.z),X,Z,h.rx*w,h.rz*w,seg,o.sq||2);if(o.bump)r.forEach((p,k)=>{const b=o.bump(y,k/seg*6.2832);p[0]+=(p[0]-h.x)*b;p[2]+=(p[2]-h.z)*b;});R.push(r);}
    return K.loft(R,mat,{capM:tkP('endwood',mat.c),dome:.18,...o,u0:y0});};
  /* turned round the handle: profile [[r,y],…] from the bottom up */
  K.lathe=(pf,seg,mat,o={})=>K.loft(pf.map(([r,y])=>ringAt(new V3(0,y,0),new V3(1,0,0),new V3(0,0,1),Math.max(r,1e-6)*(o.sx||1),Math.max(r,1e-6)*(o.sz||1),seg,o.sq||2,o.a0||0)),mat,o);
  K.ball=(r,mat,o={})=>{const n=o.lat||8,pf=[];const h=o.half?0:-Math.PI/2;for(let i=0;i<=n;i++){const a=h+(Math.PI/2-h)*i/n;pf.push([Math.cos(a)*r,Math.sin(a)*r*(o.sy||1)]);}return K.lathe(pf,o.seg||14,mat,{cap:o.half?1:0,dome:0,...o});};
  K.ring=(R,r,mat,o={})=>{const p=[],n=o.n||24;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;p.push([Math.cos(a)*R*(o.sx||1),0,Math.sin(a)*R*(o.sz||1)]);}return K.tube(p,r,o.seg||8,mat,{...o,loop:1,n:o.n||24,ref:[0,1,0]});};
  /* a block with its edges taken off (ch) */
  K.box=(w,h,d,mat,o={})=>{const c=o.ch??Math.min(w,h,d)*.12,r=(a,b)=>{const x=w/2-a,z=d/2-a,q=Math.max(1e-5,c-(b||0));return[[x-q,z],[x,z-q],[x,-z+q],[x-q,-z],[-x+q,-z],[-x,-z+q],[-x,z-q],[-x+q,z]];};const t=o.tp??1,S=[[-h/2,c],[-h/2+c,0],[h/2-c,0],[h/2,c]];
    return K.loft(S.map(([y,a])=>r(a).map(([x,z])=>{const k=1+(t-1)*(y/h+.5);return[x*k,y,z*k];})),mat,{cr:28,dome:0,capCr:20,...o});};
  /* a shape cut from a plate (lying in x,y; thick in z), edges bevelled */
  K.cut=(pts,dep,mat,o={})=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));for(const h of o.holes||[])s.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(...p))));const b=o.bev??dep*.25,g=new THREE.ExtrudeGeometry(s,{depth:Math.max(1e-4,dep-2*b),bevelEnabled:b>0,bevelThickness:b,bevelSize:o.bs??b,bevelOffset:-(o.bs??b),bevelSegments:o.bn||1,curveSegments:4,steps:1});g.translate(0,0,-(dep-2*b)/2);return K.geo(g,mat,{cr:26,...o});};
  K.geo=(g,mat,o={})=>{const q=g.index?g.toNonIndexed():g,A=q.attributes.position,P=[],F=[];for(let i=0;i<A.count;i++)P.push([A.getX(i),A.getY(i),A.getZ(i)]);if(o.map)for(let i=0;i<P.length;i++)P[i]=o.map(P[i]);for(let i=0;i<P.length;i+=3)F.push([i,i+1,i+2]);g.dispose();return K.raw(P,F,mat,{uv:p=>[p[0],p[1]],...o});};
  /* a blade: f(s,t,side) → [x, y, half thickness, z] for s,t in 0..1 (side 1 front, -1 back). The two faces are sewn together all the way round */
  K.sheet=(f,ns,nt,mat,o={})=>{const P=[],F=[],m=nt+1,g=(ns+1)*m,st=[];for(const sd of[1,-1])for(let i=0;i<=ns;i++)for(let j=0;j<=nt;j++){const s=o.ss?o.ss[i]:i/ns,t=o.ts?o.ts[j]:j/nt,q=f(s,t,sd);P.push([q[0],q[1],(q[3]||0)+sd*q[2]]);st.push([s,t]);}
    for(let i=0;i<ns;i++)for(let j=0;j<nt;j++){const a=i*m+j;F.push([a,a+m,a+m+1,a+1]);const b=g+a;F.push([b,b+1,b+m+1,b+m]);}
    const E=[];for(let j=0;j<nt;j++)E.push([ns*m+j,ns*m+j+1]);for(let i=ns;i>0;i--)E.push([i*m+nt,(i-1)*m+nt]);for(let j=nt;j>0;j--)E.push([j,j-1]);for(let i=0;i<ns;i++)E.push([i*m,(i+1)*m]);for(const[a,b]of E)F.push([a,g+a,g+b,b]);/* the outside is out, whichever way f runs */{let A=0;for(let i=0;i<ns;i++)for(let j=0;j<nt;j++){const a=P[i*m+j],b=P[(i+1)*m+j],c=P[i*m+j+1];A+=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);}if(A<0)for(const f of F)f.reverse();}
    const q={cr:24,uv:p=>[p[0],p[1]],...o};if(o.fw)q.vw=(p,i)=>o.fw(st[i][0],st[i][1]);if(o.fc)q.vc=(p,i)=>o.fc(st[i][0],st[i][1]);return K.raw(P,F,mat,q);};
  /* flakes struck off a stone: how deep the scars are at (x,y). list [[x,y,radius,depth]…]; where two meet there's a ridge */
  K.flakes=L=>{const f=(x,y)=>{let d=0,e=0;for(const[a,b,r,h]of L){const q=1-((x-a)*(x-a)+(y-b)*(y-b))/(r*r);if(q>0){if(h*q>d){e=d;d=h*q;}else if(h*q>e)e=h*q;}}f.rid=d-e;return d;};return f;};
  /* a stone: a ball cut flat by many planes */
  K.rock=(rx,ry,rz,mat,o={})=>{const g=new THREE.IcosahedronGeometry(1,o.det||6),N=[];for(let i=0;i<(o.n||18);i++){const y=1-2*(i+.5)/(o.n||18),a=i*2.39996+K.rnd()*.7,r=Math.sqrt(1-y*y);N.push([Math.cos(a)*r,y,Math.sin(a)*r,(o.d||.84)+K.rnd()*.13]);}
    const mp=p=>{for(let k=0;k<2;k++)for(const q of N){const d=p[0]*q[0]+p[1]*q[1]+p[2]*q[2]-q[3];if(d>0){p=[p[0]-q[0]*d,p[1]-q[1]*d,p[2]-q[2]*d];}}const b=1+.012*Math.sin(p[0]*9+p[1]*7)*Math.sin(p[2]*8-p[1]*5);p=[p[0]*rx*b,p[1]*ry*b,p[2]*rz*b];return o.map?o.map(p):p;};return K.geo(g,mat,{cr:16,uv:p=>[p[1],p[0]+p[2]],...o,map:mp});};
  /* a crystal: six sides, a crooked point */
  K.gem=(r,h,mat,o={})=>{const n=o.n||6,t=o.tip??.36,R=[[],[],[]],w=[...Array(n)].map(()=>K.rnd(.82,1.12));const lx=K.rnd(-.3,.3)*r,lz=K.rnd(-.3,.3)*r;for(let k=0;k<n;k++){const a=-k/n*6.2832,x=Math.cos(a)*w[k],z=Math.sin(a)*w[k];R[0].push([x*r*(o.b??.8),0,z*r*(o.b??.8)]);R[1].push([x*r,h*(1-t)*K.rnd(.9,1.06),z*r]);R[2].push([lx+x*r*.04,h,lz+z*r*.04]);}return K.loft(R,mat,{cr:5,dome:0,capCr:5,...o});};
  /* cord wound round the handle (K.haft first), from y0 up to y1; the ends tuck in under the turns */
  K.wind=(y0,y1,r,mat,o={})=>{const tr=o.turns||Math.max(2,Math.round((y1-y0)/(r*2.02))),n=Math.round(tr*(o.st||13)),p=[];for(let i=0;i<=n;i++){const u=i/n,y=y0+(y1-y0)*u,h=K.hAt(y),e=Math.min(1,Math.min(i,n-i)/5),k=(r*.85+(o.out||0))*e-r*1.2*(1-e),a=(o.a0||0)+(o.dir||1)*u*tr*6.2832,rr=K.wob?1:1;p.push([h.x+Math.cos(a)*(h.rx+k)*rr,y+(o.wav||0)*Math.sin(a*1.7),h.z+Math.sin(a)*(h.rz+k)*rr]);}
    return K.tube(p,o.flat?()=>[r*.42,r]:r,o.seg||6,mat,{raw:1,n,cap:1,dome:.1,ink:o.ink??0,...o,ref:[Math.cos(o.a0||0),0,Math.sin(o.a0||0)]});};
  /* a flat strap wound round, each turn lapping over the last: leather, tape */
  K.strap=(y0,y1,w,th,mat,o={})=>{const tr=Math.max(1,(y1-y0)/w),n=Math.round(tr*(o.st||16)),R=[];for(let i=0;i<=n;i++){const u=i/n,a=(o.a0||0)+u*tr*6.2832*(o.dir||1),y=y0+(y1-y0)*u,q=[];const g=(yy,k)=>{const Y=Math.max(y0-w*.02,Math.min(y1+w*.02,yy)),h=K.hAt(Y);return[h.x+Math.cos(a)*(h.rx+k),Y,h.z+Math.sin(a)*(h.rz+k)];};q.push(g(y-w*.60,th*1.7),g(y-w*.52,th*2.1),g(y+w*.4,th*1.0),g(y+w*.62,th*.1),g(y+w*.4,-th),g(y-w*.5,-th));if((o.dir||1)>0)q.reverse();R.push(q);}
    return K.loft(R,mat,{cr:30,dome:0,ink:0,...o});};
  /* rivet, screw */K.rivet=(r,mat,o={})=>K.ball(r,mat,{half:1,sy:.6,seg:10,lat:3,ink:0,...o});
  K.screw=(r,mat)=>{K.lathe([[r,0],[r,r*.3],[r*.8,r*.5]],12,mat,{ink:0,dome:.05});K.at(0,r*.52,0,()=>K.box(r*1.4,r*.12,r*.24,tkP('paint','#14100c'),{ink:0,ch:0}),0,.6);};
  K.done=()=>{for(let i=0;i<inn.length;i+=3){const l=Math.hypot(inn[i],inn[i+1],inn[i+2])||1;inn[i]/=l;inn[i+1]/=l;inn[i+2]/=l;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('aTc',new THREE.BufferAttribute(new Uint8Array(col),4,true));/* 'normalized', like the colour: Direct3D has no other bytes for a shader's floats, and would build this big shader's vertex half a second time in the middle of the first draw. The shader makes whole numbers of them again */g.setAttribute('aTm',new THREE.BufferAttribute(new Uint8Array(mt),4,true));g.setAttribute('aTu',new THREE.Float32BufferAttribute(uvs,2));g.setAttribute('aTw',new THREE.Float32BufferAttribute(wr,1));g.setIndex(pos.length/3>65535?new THREE.Uint32BufferAttribute(idx,1):new THREE.Uint16BufferAttribute(idx,1));g.computeBoundingSphere();g.computeBoundingBox();
    const k=new THREE.BufferGeometry();k.setAttribute('position',new THREE.Float32BufferAttribute(ip,3));k.setAttribute('normal',new THREE.Float32BufferAttribute(inn,3));k.setIndex(ip.length/3>65535?new THREE.Uint32BufferAttribute(ii,1):new THREE.Uint16BufferAttribute(ii,1));k.computeBoundingSphere();return{g,k};};
  return K;}
/* ---- the material: every pattern worked out from the place on the piece, so it stays put while the tool swings ---- */
const TK_FS=`flat varying vec4 vTm;varying vec4 vTc;varying vec2 vTu;varying vec3 vTp;varying float vTw;uniform float uGT;float tRo,tEn;vec3 tEm;
float th1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float tn(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(th1(i),th1(i+vec3(1,0,0)),f.x),mix(th1(i+vec3(0,1,0)),th1(i+vec3(1,1,0)),f.x),f.y),mix(mix(th1(i+vec3(0,0,1)),th1(i+vec3(1,0,1)),f.x),mix(th1(i+vec3(0,1,1)),th1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float tf(vec3 p){return .55*tn(p)+.30*tn(p*2.1+3.)+.15*tn(p*4.3+7.);}
/* engraving: scrolls in cells of 2.6 cm, a border of leaves between them */
float tsc(vec2 u){vec2 q=u/.026,i=floor(q),f=fract(q)-.5;float h=th1(vec3(i,3.)),d=length(f),a=atan(f.y,f.x)*(h>.5?1.:-1.);float s=abs(fract(d*3.4+a*.15916+h)-.5);float l=smoothstep(.30,.42,s)*smoothstep(.49,.44,d);vec2 g=abs(f);l=max(l,smoothstep(.055,.03,abs(length(f-sign(f)*.5)-.13)));l=max(l,smoothstep(.05,.02,length(vec2(abs(fract((a+d*9.)*1.2732)-.5)*.5,d-.40)))*.8);return l;}
float tHt(int m,vec2 u,vec3 w,float t){
 if(m==1)return .00050*tn(vec3(u.x*7.,u.y*230.,t*9.));
 if(m==2)return .0062*smoothstep(.22,.62,tf(vec3(u.x*13.,u.y*62.+2.*tn(vec3(u.x*9.,u.y*30.,1.)),t*9.)));
 if(m==3)return .0011*tn(w*230.)+.0012*tn(w*60.);
 if(m==4)return .0004*tf(w*70.);
 if(m==6)return .0010*tf(w*70.);
 if(m==9)return .0026*abs(sin(3.14159*(u.y/.0065*.5+u.x/.0085)));
 if(m==10)return .0006*(sin(u.x*1500.)*sin(u.y*1500.));
 if(m==14)return .0011*tf(vec3(u.x*12.,u.y*120.,t*5.));
 if(m==17)return .0022*tf(w*90.);
 if(m==18)return .0009*sin(u.x*900.)*sin(u.y*900.);
 if(m==23)return .0009*(abs(sin(u.x*620.))+abs(sin(u.y*620.)));
 if(m==24)return .0035*smoothstep(.35,.6,tn(w*130.));
 if(m==26)return .0034*tn(vec3(w.x*115.,w.y*26.,w.z*115.));
 if(m==27){vec2 q=u/.0125;float o=floor(q.y);q.x+=.5*mod(o,2.);return .0016*smoothstep(.16,.02,abs(length(fract(q)-.5)-.36));}
 if(m==28){vec2 q=vec2(u.x+u.y*1.7,u.x-u.y*1.7)/.0062;return .0011*min(abs(fract(q.x)-.5),abs(fract(q.y)-.5))*2.;}
 if(m==29)return -.0010*tsc(u);
 return 0.;}
vec3 tkCol(vec3 N,vec3 V){int m=int(vTm.x+.5);vec2 u=vTu;vec3 w=vTp,c=pow(vTc.rgb,vec3(2.2));float t=vTm.y/255.,e=vTm.z/255.,k=clamp(vTw,0.,1.);tRo=.6;tEn=0.;tEm=vec3(0.);
 float fr=1.-clamp(abs(dot(N,V)),0.,1.),n=tf(w*38.+t*13.),fw=max(length(fwidth(w)),1e-6),fine=1.-smoothstep(.0012,.006,fw);
 if(m==0){c*=.94+.12*n;tRo=.5;}
 else if(m==1){float g=tn(vec3(u.x*5.,u.y*95.,t*31.)),r=tn(vec3(u.x*2.2,u.y*24.,t*11.)),p=smoothstep(.70,.86,tn(vec3(u.x*26.,u.y*520.,t*7.)));c*=.62+.42*g+.36*r;c*=1.-.40*p*fine;c=mix(c,c*vec3(1.12,.92,.70),.6*r);float gr=k*(.6+.4*tn(w*60.));c*=mix(1.,.66,gr);tRo=mix(.66,.36,k);}
 else if(m==2){float a=tf(vec3(u.x*13.,u.y*62.+2.*tn(vec3(u.x*9.,u.y*30.,1.)),t*9.)),z=smoothstep(.24,.60,a);c*=mix(.36,1.18,z)*(.80+.40*n);c=mix(c,vec3(.20,.24,.10),smoothstep(.62,.80,tn(w*21.+4.))*.35);tRo=.92;}
 else if(m==3){float a=tn(w*230.);c*=.72+.30*n+.22*a*fine;c=mix(c,c*1.55,k*.5*n);tRo=.55-.15*k;}
 else if(m==4){float a=tf(w*17.+t*5.);c*=.66+.62*a;c*=1.+.22*(tn(w*210.)-.5)*fine;c*=1.+.5*smoothstep(.74,.80,tn(w*420.+t*9.))*fine;c*=mix(1.,.72,smoothstep(.55,.72,tf(w*9.+3.)));c=mix(c,c*2.2+.07,k*.85);c+=.05*fr;tRo=.44;tEn=.22;}
 else if(m==5){float b=tn(vec3(w.x*46.,w.y*46.+w.x*500.,w.z*160.+t*9.));c*=.90+.20*b*fine;float s=smoothstep(.62,.80,tf(w*23.+t*7.))*(1.-k);c=mix(c,c*vec3(.60,.52,.46),s*.75);c*=mix(1.,1.30,k);float l=smoothstep(.985,1.,sin(w.x*310.+w.y*170.+40.*tn(w*12.)))*step(.52,tn(w*37.));c*=1.+.22*l*fine*(1.-.5*k);tRo=mix(.40,.22,k);tEn=1.;}
 else if(m==6){float a=tf(w*24.+t*5.);float p=smoothstep(.44,.66,a+.16*(1.-vTc.a)-.34*k);c*=.86+.3*n;c=mix(c*mix(1.,1.3,k),vec3(.10,.36,.29)*(.65+.7*n),p*.85);tRo=mix(.30,.85,p);tEn=1.-p;}
 else if(m==7){vec3 q=w*30.+V*1.6;float a=tn(q),b=tn(w*17.-V*1.1+5.);float v=smoothstep(.10,.0,abs(a-.5))+.6*smoothstep(.07,.0,abs(b-.5));vec3 d=c;c=mix(c,c.gbr*.6+c*.7,.35*b);c*=.55+.5*a;tEm=d*(.16+.55*fr*fr+.34*v+.20*k)*(.88+.12*sin(uGT*1.7+t*6.3));tRo=.08;tEn=.55;}
 else if(m==8){float f=1.-fr;float pl=1.-e*(.35+.35*sin(uGT*5.+w.y*30.));tEm=mix(c*1.15,vec3(1.)*.95+c*.25,smoothstep(.55,.98,f)*mix(.8,.25,k))*pl*1.25;c*=.15;tRo=.4;}
 else if(m==9){float s=abs(sin(3.14159*(u.y/.0065*.5+u.x/.0085)));c*=mix(.42,1.12,s)*(.80+.34*n);c*=.90+.25*tn(vec3(u.x*900.,u.y*300.,t))*fine;tRo=.92;}
 else if(m==10){float a=sin(u.x*1500.)*sin(u.y*1500.);c*=.90+.10*a*fine+.10*(n-.5);if(e>.01)c=mix(c,vec3(.88,.84,.74),smoothstep(-.1,.1,sin(u.x*e*600.)));tRo=.95;}
 else if(m==11){c*=.92+.16*n;c*=mix(1.,.55,(1.-vTc.a)*.8);tRo=.24;tEn=1.;}
 else if(m==12){float a=tf(w*55.+t*9.),p=smoothstep(.02,.0,a-.42*k+.01);vec3 st=vec3(.50,.52,.55);c*=.94+.10*n;float l=smoothstep(.05,.02,a-.42*k)-p;c=mix(c,c*.45,l*.6);c=mix(c,st*(.8+.4*n),p);tRo=mix(.20,.34,p);tEn=mix(.22,1.,p);}
 else if(m==13){c*=.5+.3*n;tRo=.06;tEn=.75;tEm=c*fr*fr*.5;}
 else if(m==14){float a=tf(vec3(u.x*12.,u.y*120.,t*5.));c*=.76+.36*a;c=mix(c,vec3(.34,.22,.12),smoothstep(.66,.80,tf(w*30.+2.))*.45*(1.-k));c*=mix(.55,1.,vTc.a);tRo=.42;}
 else if(m==15){c*=.86+.22*tn(w*150.);tRo=.80;}
 else if(m==16){vec2 q=vec2(u.x+u.y,u.x-u.y)*150.;float a=mod(floor(q.x)+floor(q.y),2.);float s=a>.5?abs(fract(q.x)-.5):abs(fract(q.y)-.5);c*=mix(.8,mix(.50,1.35,a)*(1.15-.8*s),fine);tRo=.28;tEn=.35;}
 else if(m==17){float a=tf(w*34.+t*5.);c=mix(c*.55,mix(vec3(.30,.10,.035),vec3(.52,.22,.07),n),smoothstep(.40,.58,a));c=mix(c,vec3(.42,.43,.45),k*smoothstep(.5,.35,a));tRo=.86;tEn=.25;}
 else if(m==18){/* a rug: u.x along it, u.y across, both in rug widths from the middle; e = how long it is */vec2 q=u;float L=1.+e*4.,ax=abs(q.x),ay=abs(q.y),bd=min(L*.5-ax,.5-ay);vec3 a=c,gold=vec3(.80,.50,.13),nv=vec3(.028,.05,.17),cr=vec3(.82,.72,.52);float z=step(bd,.155);
   vec2 g=fract(q*vec2(5.,5.))-.5;float dm=abs(g.x)+abs(g.y);vec3 fl=mix(a,mix(gold,a*.45,step(dm,.17)),step(dm,.30));float md=ax/ .62+ay/.33;fl=mix(fl,gold,step(md,1.));fl=mix(fl,nv,step(md,.90));fl=mix(fl,cr,step(abs(md-.62),.05));float pt=length(q)*3.2+.12*cos(atan(q.y,q.x)*8.);fl=mix(fl,a,step(pt,.46));fl=mix(fl,gold,step(pt,.26));
   vec2 h=fract(vec2(q.x+q.y,q.x-q.y)*4.2)-.5;vec3 bo=mix(nv,cr,step(max(abs(h.x),abs(h.y)),.20));bo=mix(bo,a,step(max(abs(h.x),abs(h.y)),.10));c=mix(fl,bo,z);c=mix(c,gold,step(abs(bd-.155),.012)+step(abs(bd-.028),.012));c*=.82+.22*tn(vec3(u*150.,3.))+.10*sin(u.x*700.)*fine;tRo=.97;}
 else if(m==19){float r=length(u);float a=tn(vec3(u*3.,t*9.));c*=1.22;c*=.70+.36*smoothstep(-.4,.7,sin(r*21.+a*5.));c*=1.-.45*smoothstep(.035,.0,abs(fract(atan(u.y,u.x)*.95+a*.3)-.5)*r)*step(.12,r)*step(.55,tn(vec3(floor(atan(u.y,u.x)*.95+a*.3)*7.,t,1.)));c*=mix(1.,.6,smoothstep(.86,1.,r));tRo=.8;}
 else if(m==20){vec2 q=u;float l=step(.5,fract(q.y*9.))*step(th1(vec3(floor(q.y*9.),3.,t)),.8)*step(q.x,.25+.6*th1(vec3(floor(q.y*9.),1.,t)))*step(.08,q.x);tEm=c*(.35+.9*l)*(.92+.08*sin(uGT*9.+q.y*40.));c*=.1;tRo=.15;}
 else if(m==21){float b=smoothstep(.74,.80,tn(vec3(w.x*170.,w.y*170.-uGT*1.6,w.z*170.)))+.35*smoothstep(.35,.75,tn(vec3(w.x*38.,w.y*22.-uGT*.25,w.z*38.)));tEm=c*(.26+.30*fr+.40*b)*(.9+.1*sin(uGT*2.+w.y*40.));c*=.75+.35*n;tRo=.12;tEn=.2;}
 else if(m==22){float s=smoothstep(.60,.70,tn(w*vec3(16.,16.,16.)+3.));c*=.80+.36*tf(w*20.);c=mix(c,c*2.1+vec3(.05,.10,.12),s*k);tEm=c*fr*fr*.25;tRo=.34;}
 else if(m==23){float a=abs(sin(u.x*620.))*abs(sin(u.y*620.));c*=mix(.94,.80+.26*a,fine);c*=.94+.12*n;tRo=.96;}
 else if(m==24){float a=smoothstep(.35,.6,tn(w*130.));c*=mix(.52,1.1,a)*(.85+.3*n);tRo=.85;}
 else if(m==25){vec2 q=u*90.;vec2 i=floor(q),f=fract(q);float h=th1(vec3(i,t*7.));float l=h>.5?step(abs(f.y-.5),.12):step(abs(f.x-.5),.12);float d=step(length(f-.5),.24)*step(.72,h);vec3 g=vec3(.80,.52,.16);c*=.9+.2*n;c=mix(c,c*2.2,l*fine*.8);c=mix(c,g,d*fine);tRo=.35;}
 else if(m==26){/* fur: strands lying down in clumps; e: how spotted */vec3 q=vec3(w.x*115.+2.5*tn(w*13.),w.y*26.,w.z*115.);float a=mix(.5,.62*tn(q)+.38*tn(q*2.3+7.),mix(.45,1.,fine)),l=fract(w.y*19.+1.7*tn(w*vec3(46.,5.,46.)));c*=.52+.86*a;c*=mix(.70,1.08,smoothstep(0.,.40,l));if(e>.01){float v=tn(w*31.+3.);c=mix(c,c*vec3(.30,.22,.17),smoothstep(.64,.69,v)*e);c=mix(c,c*vec3(1.9,1.6,1.3),smoothstep(.76,.80,v)*e);}c*=1.+.5*fr*fr;tRo=.95;}
 else if(m==27){vec2 q=u/.0125;float o=floor(q.y);q.x+=.5*mod(o,2.);float d=length(fract(q)-.5),g=mix(.45,smoothstep(.16,.05,abs(d-.36)),1.-smoothstep(.002,.008,fw));c*=mix(.20,1.25,g);tRo=.34;tEn=g*.85;}
 else if(m==28){/* checkering, cut into wood, rubber or metal (e: how shiny) */vec2 q=vec2(u.x+u.y*1.7,u.x-u.y*1.7)/.0062;float g=min(abs(fract(q.x)-.5),abs(fract(q.y)-.5))*2.;c*=mix(.80,mix(.42,1.18,smoothstep(.0,.55,g)),1.-smoothstep(.0009,.0035,fw))*(.86+.28*n);tRo=mix(.72,.34,e);tEn=e*.7;}
 else if(m==29){float l=tsc(u)*(1.-smoothstep(.0012,.005,fw));c*=.92+.16*n;c*=mix(1.,.34,l);c*=mix(1.,1.18,k);tRo=.26;tEn=1.-.7*l;}
 c*=mix(.42,1.,vTc.a);
 /* metal and anything shiny: a made-up sky above and ground below, seen in the surface (nothing to load, and the same in the hand, in the menu and outdoors) */
 if(tEn>.01){vec3 r=reflect(-V,N);float y=r.y+.22*r.x,b=.30+1.30*smoothstep(-.12,.62,y)-.55*smoothstep(.62,.80,y)+.75*smoothstep(.80,.96,y)+.26*smoothstep(-.35,-.85,y);b=mix(b,1.,.12);c=mix(c,c*b*1.12+vec3(.10)*max(0.,b-1.25),tEn);}
 return c;}`;
/* things that move by themselves (uGT = seconds): 1 a carpet in the wind, 2 a manta flapping, 3 a leaf */
const TK_WV=['','p.y+=.030*sin(p.z*10.-uGT*4.2+p.x*2.)*smoothstep(.10,.55,abs(p.z))+.010*sin(p.x*16.+uGT*5.+p.z*6.)*smoothstep(.10,.26,abs(p.x));',
  'float ax=max(0.,abs(p.x)-.13);p.y+=sin(uGT*2.7-ax*6.5)*.34*ax;p.x+=sin(uGT*2.3+p.z*5.5)*.11*smoothstep(-.45,-1.15,p.z);p.y+=cos(uGT*1.9+p.z*5.)*.05*smoothstep(-.45,-1.15,p.z);',
  'p.y+=.022*sin(p.z*8.-uGT*3.4+abs(p.x)*9.)*smoothstep(.12,.55,abs(p.z))+.016*sin(uGT*4.1+p.z*13.)*smoothstep(.08,.24,abs(p.x));'];
function tkMat(wv=0){const MS=TGL.mats||(TGL.mats=[]);if(MS[wv])return MS[wv];const m=MS[wv]=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0});m.envMapIntensity=.35;m.userData.envSet=1;m.userData.tk=1;
  m.onBeforeCompile=sh=>{sh.uniforms.uGT=TGL.U.uGT;
    sh.vertexShader='attribute vec4 aTc,aTm;attribute vec2 aTu;attribute float aTw;flat varying vec4 vTm;varying vec4 vTc;varying vec2 vTu;varying vec3 vTp;varying float vTw;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTc=aTc;vTm=floor(aTm*255.+.5);vTu=aTu;vTp=position;vTw=aTw;'+(wv?'\n{vec3 p=transformed;'+TK_WV[wv]+'transformed=p;}':''));if(wv)sh.vertexShader='uniform float uGT;\n'+sh.vertexShader;
    sh.fragmentShader=TK_FS+'\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=.6;')
      .replace('#include <normal_fragment_maps>',`{int bi=int(vTm.x+.5);vec3 wx=dFdx(vTp),wy=dFdy(vTp);float px=length(wx)+length(wy);float fd=1.-smoothstep(.0030,.0120,px);if(fd>.01&&(bi==1||bi==2||bi==3||bi==4||bi==6||bi==9||bi==10||bi==14||bi==17||bi==18||bi==23||bi==24||bi>=26)){vec2 ux=dFdx(vTu),uy=dFdy(vTu);float tt=vTm.y/255.,h0=tHt(bi,vTu,vTp,tt),hx=tHt(bi,vTu+ux,vTp+wx,tt)-h0,hy=tHt(bi,vTu+uy,vTp+wy,tt)-h0;vec3 p1=-dFdx(vViewPosition),p2=-dFdy(vViewPosition);float sc=(length(p1)+length(p2))/max(px,1e-9);vec3 r1=cross(p2,normal),r2=cross(normal,p1);float dt=dot(p1,r1),ad=abs(dt);if(ad>1e-14)normal=normalize(ad*normal-(r1*hx+r2*hy)*sign(dt)*fd*sc);}
        diffuseColor.rgb*=tkCol(normal,normalize(vViewPosition));roughnessFactor=tRo;}`)
      .replace('#include <emissivemap_fragment>','').replace('#include <lights_physical_fragment>','totalEmissiveRadiance+=tEm+diffuseColor.rgb*vec3(.13,.105,.075);\n#include <lights_physical_fragment>');};
  {let h=0;for(let i=0;i<TK_FS.length;i++)h=(h*31+TK_FS.charCodeAt(i))|0;m.customProgramCacheKey=()=>'tk'+wv+'_'+h;}return m;}
function tkInk(){if(!TGL.ink){TGL.ink=TOOL_INK.clone();TGL.ink.uniforms.uW.value=.0048;}return TGL.ink;}
/* ---- the list of looks ---- TGL.T[tool] = [{id,name,from (world it opens with, or nothing),build(K),haft (colour of the handle between the fingers)}] ---- */
function tkDef(tool,id,name,from,haft,build,o={}){const L=TGL.T[tool]||(TGL.T[tool]=[]),i=L.findIndex(x=>x.id===id),d={id,name,from,haft,build,tool,...o};if(i>=0)L[i]=d;else L.push(d);TGL.geo.delete(tool+':'+id);}
const tkOf=(tool,id)=>{const L=TGL.T[tool]||[];return L.find(x=>x.id===id)||L[0];};
function tkGeo(tool,id){const D=tkOf(tool,id);if(!D)return null;const k=tool+':'+D.id;let G=TGL.geo.get(k);if(!G){const K=tkKit(D.id.length*131+D.id.charCodeAt(0));D.build(K);G=K.done();TGL.geo.set(k,G);}return G;}
/* the thing itself. ink: 0 none, else how thick against the normal line */
function tkModel(tool,id,ink=1){const G=tkGeo(tool,id);if(!G)return null;const g=new THREE.Group(),wv=tkOf(tool,id).wave||0,m=new THREE.Mesh(G.g,tkMat(wv));m.castShadow=true;m.frustumCulled=false;m.name='Tool';g.add(m);if(ink){const k=new THREE.Mesh(G.k,wv?tkInkW(ink,wv):ink===1?tkInk():tkInkW(ink));k.userData.ink=1;k.castShadow=false;k.frustumCulled=false;g.add(k);}g.userData.tk=[tool,tkOf(tool,id).id];return g;}
function tkInkW(w,wv=0){const M=TGL.inks||(TGL.inks={}),k=w+'_'+wv;return M[k]||(M[k]=(()=>{const m=TOOL_INK.clone();m.uniforms.uW.value=.0048*w;if(wv){m.uniforms.uGT=TGL.U.uGT;m.vertexShader='uniform float uW,uGT;void main(){vec3 p=position+normalize(normal)*uW;'+TK_WV[wv]+'gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}';}return m;})());}
