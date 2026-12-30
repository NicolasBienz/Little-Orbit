/* ---------- the cartoon trees: how they grow and what they're painted with ----------
   Item 'pine' (the wild tree). Five trees made from scratch (blender/tree → models/ctree.glb + images/ctree_<n>.webp): trunk, limbs and roots come from the model; the twigs
   (ctStems), leaves, blossom (ctGrow) and heaps of fallen leaves (ctHeap) are grown here, from the numbers in the model's extras (CT_T: puffs, limb ends, the trunk's axis).
   How much of each a tree wears is worked out on the graphics card from the time of year (uPh, 0..1: 0 the first day of spring, .25 summer, .5 autumn, .75 winter; every tree a
   little early or late), read off one small picture (ctYear, CT_YEAR): a wood goes from bare to full to gold to bare and nothing is rebuilt.
   ctG(tree, detail 0 near 1 middle 2 far) = {wood, leaf, ink, core, bloom, heap} geometries, made when first asked for; ctMat(kind, climate, tree) the materials; ctClim = a climate:
   its time of year, wind, snow. Which trees stand where, their detail and everything you can do to them: 12p3. */
var CTN=5,CTG=[],CTU={uCr:{value:new THREE.Vector4()}},CT_T=null;
/* ---- the year: rows of numbers against the time of year (0 the first day of spring · .25 summer · .5 autumn · .75 winter) ---- */
const CT_YEAR={ /* [time, value] ... smoothly joined, and round the year's end */
  count:[[.0,0],[.012,0],[.045,.215],[.075,.225],[.135,1],[.53,1],[.60,.95],[.655,.74],[.70,.40],[.745,.17],[.785,.03],[.81,0],[1,0]],
  size:[[.0,.16],[.02,.18],[.05,.32],[.085,.56],[.13,.72],[.18,.88],[.25,1],[.52,1],[.70,.95],[.82,.9],[.90,.16],[1,.16]],
  bloom:[[.0,0],[.035,0],[.075,.75],[.10,1],[.135,.96],[.17,.45],[.20,.08],[.215,0],[1,0]],
  heap:[[.0,.0],[.55,0],[.62,.16],[.70,.62],[.76,1],[.83,1],[.90,.55],[.97,.12],[1,0]],
  fall:[[.0,0],[.54,0],[.60,.30],[.66,.80],[.72,1],[.78,.55],[.82,.10],[.86,0],[1,0]],
  petal:[[.0,0],[.10,0],[.14,.8],[.17,1],[.20,.45],[.23,0],[1,0]]};
function ctCurve(K,x){x-=Math.floor(x);for(let i=1;i<K.length;i++)if(x<=K[i][0]){const[a,p]=K[i-1],[b,q]=K[i],t=b>a?(x-a)/(b-a):1,s=t*t*(3-2*t);return p+(q-p)*s;}return K[K.length-1][1];}
/* leaf colours through the year, eight kinds of tree: rows of [time, colour] */
const CT_SPRING=['#a9d84e','#9fd34a','#b4dc4c','#93cc4f','#a2d45a','#bfe052','#a6d048','#90c85a'],CT_SUMMER=['#5fae35','#51a23a','#6bb033','#429a3e','#4f9f45','#7ab83a','#5fa531','#3f9450'],CT_SUMMER2=['#4f9c33','#43913a','#5a9f30','#378a3c','#418f43','#68a636','#50942f','#35844b'],
  CT_AUT1=['#ffd83a','#ffc233','#f7ae34','#ee9030','#e07a38','#f2e545','#dca83a','#c9603c'],CT_AUT2=['#ffbe22','#ffa01e','#ff7f22','#f55a26','#e0382e','#ffd934','#d9822c','#bb3448'],CT_AUT3=['#e8962a','#dd7a24','#d65f22','#c64524','#a92d2a','#e6ae34','#ad612a','#8e2c3a'];
/* the colour of tree kind j's leaves at time x (linear) */
function ctCol(x,j,c=new THREE.Color()){x-=Math.floor(x);const d=new THREE.Color(),S=[[.0,CT_SPRING[j]],[.14,CT_SPRING[j]],[.27,CT_SUMMER[j]],[.42,CT_SUMMER2[j]],[.515,CT_SUMMER2[j]],[.575,CT_AUT1[j]],[.64,CT_AUT2[j]],[.70,CT_AUT2[j]],[.78,CT_AUT3[j]],[.95,CT_AUT3[j]],[1,CT_SPRING[j]]];
  let k=1;while(k<S.length-1&&x>S[k][0])k++;return c.set(S[k-1][1]).lerp(d.set(S[k][1]),THREE.MathUtils.smoothstep(x,S[k-1][0],S[k][0]));}
/* the picture the shaders read all this from: rows 0-7 the colours, 8-11 how fast leaves and petals come down, 12-15 count, size, blossom, heaps */
function ctYear(){const W=128,H=16,D=new Uint16Array(W*H*4),h=THREE.DataUtils.toHalfFloat;
  for(let i=0;i<W;i++){const x=(i+.5)/W;for(let j=0;j<H;j++){const o=(j*W+i)*4;let v;
    if(j<8){const c=ctCol(x,j);v=[c.r,c.g,c.b,1];}
    else v=j<12?[ctCurve(CT_YEAR.fall,x),ctCurve(CT_YEAR.petal,x),0,1]:[ctCurve(CT_YEAR.count,x),ctCurve(CT_YEAR.size,x),ctCurve(CT_YEAR.bloom,x),ctCurve(CT_YEAR.heap,x)];
    for(let q=0;q<4;q++)D[o+q]=h(v[q]);}}
  const t=new THREE.DataTexture(D,W,H,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=THREE.RepeatWrapping;t.needsUpdate=true;return t;}
/* a leaf, painted: only light and dark, the colour is the season's */
function ctLeafTex(){const S=128,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.fillStyle='#e6e6e6';x.fillRect(0,0,S,S);const g=x.createLinearGradient(0,0,S,0);g.addColorStop(0,'#cfcfcf');g.addColorStop(.49,'#dedede');g.addColorStop(.51,'#f4f4f4');g.addColorStop(1,'#ececec');x.fillStyle=g;x.fillRect(0,0,S,S);
  const v=x.createLinearGradient(0,S,0,0);v.addColorStop(0,'rgba(70,70,70,.55)');v.addColorStop(.4,'rgba(90,90,90,.08)');v.addColorStop(1,'rgba(255,255,255,.25)');x.fillStyle=v;x.fillRect(0,0,S,S);x.lineCap='round';
  /* the outline of the leaf's own shape (ctLeafAt) */const P=ctOutline(.5),px=(a)=>[S/2+a[0]*S*.94,S-3-a[1]*(S-6)];x.strokeStyle='rgba(38,38,38,.72)';x.lineWidth=9;x.lineJoin='round';x.beginPath();P.forEach((p,i)=>{const q=px(p);i?x.lineTo(...q):x.moveTo(...q);});x.closePath();x.stroke();
  /* side veins and the rib */for(const[a,b,w,s]of[['rgba(60,60,60,.5)',2.2,2.4,1],['rgba(255,255,255,.75)',0,2.4,1]])for(let k=0;k<4;k++)for(const sd of[-1,1]){const y=S*(.80-.17*k)+b;x.strokeStyle=a;x.lineWidth=w;x.beginPath();x.moveTo(S/2,y);x.quadraticCurveTo(S/2+sd*S*.18,y-S*.05,S/2+sd*S*(.33-.045*k),y-S*.17);x.stroke();}
  x.strokeStyle='rgba(50,50,50,.55)';x.lineWidth=7;x.beginPath();x.moveTo(S/2+1.5,S);x.lineTo(S/2+1.5,S*.10);x.stroke();x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=4;x.beginPath();x.moveTo(S/2,S);x.lineTo(S/2,S*.12);x.stroke();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t;}
/* ---- growing the crown ---- */
function ctRnd(seed){let s=(seed*7919+13)%2147483647;return()=>(s=(s*48271)%2147483647)/2147483647;}
/* a leaf's outline, stalk at (0,0), tip at (0,1), half width w: round shoulders, a pointed tip */
function ctOutline(w){return[[0,0],[w*.72,.17],[w,.42],[w*.66,.74],[0,1],[-w*.66,.74],[-w,.42],[-w*.72,.17]];}
/* arrays for one kind of thing */
function ctBag(){return{p:[],n:[],o:[],d:[],t:[],i:[],get c(){return this.p.length/3;}};}
function ctGeo(B){const g=new THREE.BufferGeometry(),n=B.c;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(B.p),3));g.setAttribute('aO',new THREE.BufferAttribute(new Float32Array(B.o),3));
  const N=new Int8Array(n*4),D=new Uint8Array(n*4),T=new Uint16Array(n*2);for(let i=0;i<n;i++){for(let k=0;k<3;k++)N[i*4+k]=Math.round(Math.max(-1,Math.min(1,B.n[i*3+k]))*127);for(let k=0;k<4;k++)D[i*4+k]=Math.round(Math.max(0,Math.min(1,B.d[i*4+k]))*255);T[i*2]=B.t[i*2]*65535;T[i*2+1]=B.t[i*2+1]*65535;}
  g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('aD',new THREE.BufferAttribute(D,4,true));g.setAttribute('uv',new THREE.BufferAttribute(T,2,true));g.setIndex(n>65535?new THREE.BufferAttribute(new Uint32Array(B.i),1):new THREE.BufferAttribute(new Uint16Array(B.i),1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,2,0),4);return g;}
/* one leaf: h its stalk's end, d which way it points, f which way its face looks, L long, W half as wide; pn the puff's own way out (for the light);
   D = [when it goes 0..1, chance, how open to the light, kind]; q detail (0: ten triangles, folded and drooping; 1: four; 2: two). ink: grown by that much, in the ink bag */
function ctLeaf(B,h,d,f,L,W,pn,D,q,ink=0){const sx=d[1]*f[2]-d[2]*f[1],sy=d[2]*f[0]-d[0]*f[2],sz=d[0]*f[1]-d[1]*f[0],b=B.c,k=ink/L,put=(x,y,z,u,v,lf)=>{/* x across, y along, z up from the face */
    B.p.push(sx*x*W+d[0]*y*L+f[0]*z*L,sy*x*W+d[1]*y*L+f[1]*z*L,sz*x*W+d[2]*y*L+f[2]*z*L);B.o.push(h[0],h[1],h[2]);const m=lf*x*.55,nx=pn[0]*.72+f[0]*.38-sx*m,ny=pn[1]*.72+f[1]*.38-sy*m,nz=pn[2]*.72+f[2]*.38-sz*m,l=1/Math.hypot(nx,ny,nz);B.n.push(nx*l,ny*l,nz*l);B.d.push(D[0],D[1],D[2],D[3]);B.t.push(.5+u*.47,.976-v*.952);};
  if(ink){const a=1+ink/W*1.05;/* a flat, slightly bigger leaf */put(0,-k*1.2,0,0,0,0);if(q<1){put(.93*a,.27-k*.3,.05,.9,.27,0);put(.83*a,.62+k*.4,.05,.8,.6,0);put(0,1+k*1.8,-.06,0,1,0);put(-.83*a,.62+k*.4,.05,-.8,.6,0);put(-.93*a,.27-k*.3,.05,-.9,.27,0);B.i.push(b,b+1,b+5,b+1,b+4,b+5,b+1,b+2,b+4,b+2,b+3,b+4);}
    else{put(1.04*a,.47,.05,1,.46,0);put(0,1+k*1.8,-.05,0,1,0);put(-1.04*a,.47,.05,-1,.46,0);B.i.push(b,b+1,b+3,b+1,b+2,b+3);}return;}
  if(q===0){put(0,0,0,0,0,0);put(0,.50,-.035,0,.50,0);put(0,1,-.10,0,1,0);for(const s of[1,-1]){put(.72*s,.17,.045,.72*s,.17,1);put(s,.42,.075,s,.42,1);put(.66*s,.74,.03,.66*s,.74,1);}
    B.i.push(b,b+3,b+1,b+3,b+4,b+1,b+4,b+5,b+1,b+5,b+2,b+1,b,b+1,b+6,b+6,b+1,b+7,b+7,b+1,b+8,b+8,b+1,b+2);}
  else if(q===1){put(0,0,0,0,0,0);put(0,1,-.08,0,1,0);for(const s of[1,-1]){put(.92*s,.30,.06,.92*s,.30,.7);put(.80*s,.66,.05,.80*s,.66,.7);}B.i.push(b,b+2,b+3,b,b+3,b+1,b,b+1,b+5,b,b+5,b+4);}
  else{put(0,0,0,0,0,0);put(.98,.48,.05,1,.46,.5);put(0,1,-.05,0,1,0);put(-.98,.48,.05,-1,.46,.5);B.i.push(b,b+1,b+2,b,b+2,b+3);}}
/* ---- boughs and twigs: from the end of each limb they fan out into its puff, fork, and fork again into little points ----
   ctStems(tree) → {S: [{P points, r thickness at them, o 0 bough 1 twig 2 point}], tips: x y z, direction, puff ... = where leaves sit} */
const _ca=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],_cd=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],_cn=a=>{const l=1/(Math.hypot(a[0],a[1],a[2])||1);return[a[0]*l,a[1]*l,a[2]*l];},_cx=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function ctBend(a,b,t,k,side,n){const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),c=_ca(_ca(a,t,L*k),side),o=[];for(let i=0;i<=n;i++){const x=i/n;o.push([0,1,2].map(j=>a[j]*(1-x)**2+c[j]*2*x*(1-x)+b[j]*x*x));}return o;}
function ctStems(v){const T=CT_T[v];if(T.stems)return T.stems;const R=ctRnd(v*97+11),S=[],tips=[],r3=k=>[(R()-.5)*k,(R()-.5)*k,(R()-.5)*k],lin=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1)),tip=(p,d,c)=>tips.push(...p,...d,c);
  T.clumps.forEach((c,ci)=>{const C=c.slice(0,3),Z=c.slice(3),un=p=>[(p[0]-C[0])/Z[0],(p[1]-C[1])/Z[1],(p[2]-C[2])/Z[2]],E=T.ends[ci];let p0=E.slice(0,3),t0=_cn(E.slice(3,6)),r0=E[6];
    if(E[7]){const b=_ca(C,[0,1,0],-Z[1]*.35),P=ctBend(p0,b,_cn(_ca(_ca(t0,_cn(_cd(b,p0)),1.4),[0,.3,0])),.45,[0,0,0],5),r=Math.min(.036,r0*.75);S.push({P,r:lin(r,r*.62,6),o:0});p0=P[5];t0=_cn(_cd(P[5],P[4]));r0=r*.62;}
    const n=Z[0]>.5?5:4,a0=R()*6.283;for(let i=0;i<n;i++){const y=1-(i+.5)/n*1.25,q=Math.sqrt(Math.max(0,1-y*y)),an=a0+i*2.39996+R()*.4,d=[Math.cos(an)*q,y,Math.sin(an)*q],k=.58+.14*R(),e=[C[0]+d[0]*Z[0]*k,C[1]+d[1]*Z[1]*k-Z[1]*.10,C[2]+d[2]*Z[2]*k],w=(R()-.5)*.22,r=Math.min(.030,Math.max(.017,r0*.62)),P=ctBend(_ca(p0,t0,-.03),e,t0,.40,[-d[2]*w,0,d[0]*w],5);S.push({P,r:lin(r,.013,6),o:0});
      for(const[x,ln]of[[.42,.92],[.70,.98],[.98,1.02]]){const q=x*5,j=Math.min(4,Math.floor(q)),b=_ca(P[j],_cd(P[j+1],P[j]),q-j),tb=_cn(_cd(P[j+1],P[j])),u=un(b),ou=_cn([u[0],u[1]+.25,u[2]]),tw=_cn(_ca(_ca([tb[0]*.45,tb[1]*.45,tb[2]*.45],ou,.9),r3(1.1))),g=_cn(_ca([u[0]*.6,u[1]*.6,u[2]*.6],tw,.8)),k=ln*(.88+.12*R()),e2=[C[0]+g[0]*Z[0]*k,C[1]+g[1]*Z[1]*k,C[2]+g[2]*Z[2]*k],Q=ctBend(b,e2,_cn(_ca(tb,tw,.6)),.42,r3(.09),3);S.push({P:Q,r:lin(.0135,.0065,4),o:1});
        for(const h of[.55,.95]){const z=Math.min(2,Math.floor(h*3)),b2=_ca(Q[z],_cd(Q[z+1],Q[z]),h*3-z),t2=_cn(_cd(Q[z+1],Q[z])),w=_cn(_ca(_ca(t2,r3(1.7)),[0,.35,0])),l=.10+.08*R();S.push({P:[b2,_ca(_ca(b2,w,l*.55),t2,.01),_ca(_ca(b2,w,l*.95),[0,.025,0])],r:[.0085,.006,.003],o:2});tip(_ca(b2,w,l),w,ci);tip(b2,_cn(_ca(ou,w,.3)),ci);}
        tip(Q[3],_cn(_cd(Q[3],Q[2])),ci);tip(Q[1],_cn(_ca(ou,r3(.8))),ci);}}});
  return T.stems={S,tips};}
/* their mesh: q 0 near, 1 a few metres off, 2 boughs only. uv = the bark picture's cell 'twig' */
function ctTwigs(v,q){const P=[],N=[],U=[],I=[],uv=(u,w)=>U.push((515+122*u)/1024,(899+122*w)/1024);
  for(const{P:A,r,o}of ctStems(v).S){if(q===2&&o===2)continue;const sd=[[5,3,3],[4,3,3],[3,3,0]][q][o],st=[[1,1,1],[1,2,2],[3,3,0]][q][o],wd=[1,1.12,1.5][q],v0=[0,.35,.6][o],v1=[.5,.8,1][o],K=[];for(let i=0;i<A.length;i+=st)K.push(i);if(K[K.length-1]!==A.length-1)K.push(A.length-1);
    const m=K.length,T=K.map((k,i)=>_cn(_cd(A[K[Math.min(m-1,i+1)]],A[K[Math.max(0,i-1)]])));let u=_cn(_cx(T[0],Math.abs(T[0][2])<.9?[.3,.2,1]:[1,0,0])),b0=P.length/3;
    for(let i=0;i<m-1;i++){const t=T[i],k=u[0]*t[0]+u[1]*t[1]+u[2]*t[2];u=_cn(_ca(u,t,-k));const w=_cx(t,u),c=A[K[i]];for(let j=0;j<=sd;j++){const a=j/sd*6.28318,x=Math.cos(a),y=Math.sin(a),n=[u[0]*x+w[0]*y,u[1]*x+w[1]*y,u[2]*x+w[2]*y],g=r[K[i]]*wd;P.push(c[0]+n[0]*g,c[1]+n[1]*g,c[2]+n[2]*g);N.push(...n);uv(j/sd,v0+(v1-v0)*i/(m-1));}}
    const e=P.length/3;P.push(...A[A.length-1]);N.push(...T[m-1]);uv(.5,v1);
    for(let i=0;i<m-1;i++)for(let j=0;j<sd;j++){const a=b0+i*(sd+1)+j;if(i===m-2)I.push(a,a+1,e);else I.push(a,a+1,a+sd+2,a,a+sd+2,a+sd+1);}}
  return{P,N,U,I};}
/* one mesh from the model's wood and the twigs (plain numbers: the model's come packed small) */
function ctWood(g,tw){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,x=g.index,a=p.count,b=tw?tw.P.length/3:0,P=new Float32Array((a+b)*3),N=new Int8Array((a+b)*4),U=new Uint16Array((a+b)*2),I=new(a+b>65535?Uint32Array:Uint16Array)(x.count+(tw?tw.I.length:0));
  for(let i=0;i<a;i++){P[i*3]=p.getX(i);P[i*3+1]=p.getY(i);P[i*3+2]=p.getZ(i);N[i*4]=n.getX(i)*127;N[i*4+1]=n.getY(i)*127;N[i*4+2]=n.getZ(i)*127;U[i*2]=u.getX(i)*65535;U[i*2+1]=u.getY(i)*65535;}for(let i=0;i<x.count;i++)I[i]=x.getX(i);
  if(tw){P.set(tw.P,a*3);for(let i=0;i<b;i++){for(let k=0;k<3;k++)N[(a+i)*4+k]=tw.N[i*3+k]*127;U[(a+i)*2]=tw.U[i*2]*65535;U[(a+i)*2+1]=tw.U[i*2+1]*65535;}for(let i=0;i<tw.I.length;i++)I[x.count+i]=tw.I[i]+a;}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(P,3));o.setAttribute('normal',new THREE.BufferAttribute(N,4,true));o.setAttribute('uv',new THREE.BufferAttribute(U,2,true));o.setIndex(new THREE.BufferAttribute(I,1));o.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,2,0),4);o.userData.trunk=x.count;return o;}
const _nz3=(x,y,z)=>Math.sin(x*1.7+y*2.3+1.1)*Math.sin(y*1.9-z*2.1+.4)*Math.sin(z*1.6+x*2.2+2.2);
function ctGrow(v,q){const J=ctGrowJob(v,q);let r;do r=J.next();while(!r.done);return r.value;}
function*ctGrowJob(v,q){const T=CT_T[v],R=ctRnd(v*31+q*7+5),Lf=ctBag(),Ik=ctBag(),Fl=ctBag(),Co=ctBag(),Cl=T.clumps,N=a=>{const l=1/(Math.hypot(a[0],a[1],a[2])||1);return[a[0]*l,a[1]*l,a[2]*l];};
  const len=[.245,.34,.46][q],dens=[60,26,13][q],wd=[.33,.35,.40][q],ink=[.0105,.014,.022][q];
  const add=(h,d,f,L,pn,D)=>{ctLeaf(Lf,h,d,f,L,L*wd*(.9+.2*R()),pn,D,q);};
  const inkOne=(h,d,f,L,pn,D)=>ctLeaf(Ik,h,d,f,L,L*wd,pn,D,q,ink);
  const deep=(p,ci)=>{let m=9;for(let j=0;j<Cl.length;j++)if(j!==ci){const c=Cl[j];m=Math.min(m,Math.hypot((p[0]-c[0])/c[3],(p[1]-c[1])/c[4],(p[2]-c[2])/c[5]));}return m;};
  for(let ci=0;ci<Cl.length;ci++){yield;const c=Cl[ci],[X,Y,Z,A,H,E]=c,ar=4*Math.PI*(((A*H)**1.6+(A*E)**1.6+(H*E)**1.6)/3)**.625,n=Math.round(ar*dens),a0=R()*6.28;
    for(const[lay,part]of q<2?[[1,1],[.80,.34]]:[[1,1]]){const m=Math.round(n*part);for(let i=0;i<m;i++){const y=1-(i+.5)/m*1.97,s=Math.sqrt(Math.max(0,1-y*y)),a=a0+lay*2+i*2.399963+(R()-.5)*.35,u=[Math.cos(a)*s,y,Math.sin(a)*s],w=1+.16*_nz3(u[0]*2+ci,u[1]*2,u[2]*2-ci)+(R()-.5)*.07;
      const p=[X+u[0]*A*lay*w,Y+u[1]*H*lay*w,Z+u[2]*E*lay*w],dp=deep(p,ci);if(dp<(lay<1?1.02:.90))continue;const pn=N([u[0]/A,u[1]/H,u[2]/E]);
      /* like tiles on a round roof: hanging down and outwards over each other, tips lifted */
      const ox=X*.35+u[0]*.7,oz=Z*.35+u[2]*.7;let t=[ox*.75+(R()-.5)*.75,-.80+(R()-.5)*.35,oz*.75+(R()-.5)*.75];const k=t[0]*pn[0]+t[1]*pn[1]+t[2]*pn[2];t=N([t[0]-pn[0]*k,t[1]-pn[1]*k,t[2]-pn[2]*k]);
      const up=(lay<1?.15:.34)+R()*.34,cu=Math.cos(up),su=Math.sin(up),d=[t[0]*cu+pn[0]*su,t[1]*cu+pn[1]*su,t[2]*cu+pn[2]*su];let f=[pn[0]*cu-t[0]*su,pn[1]*cu-t[1]*su,pn[2]*cu-t[2]*su];const rl=(R()-.5)*.7,sx=[d[1]*f[2]-d[2]*f[1],d[2]*f[0]-d[0]*f[2],d[0]*f[1]-d[1]*f[0]];f=N([f[0]+sx[0]*rl,f[1]+sx[1]*rl,f[2]+sx[2]*rl]);
      const L=len*(.80+.42*R())*(lay<1?.95:1),h=[p[0]-d[0]*L*.42,p[1]-d[1]*L*.42,p[2]-d[2]*L*.42];
      const ao=(lay<1?.34:.46+.54*THREE.MathUtils.smoothstep(u[1],-.70,.55))*(.55+.45*THREE.MathUtils.smoothstep(dp,.92,1.40)),patch=.5+.5*_nz3(p[0]*2.3+v,p[1]*2.1,p[2]*2.3),D=[Math.min(1,.23+.77*(.62*R()+.38*patch)),R(),ao,0];
      add(h,d,f,L,pn,D);if(lay===1&&(q<2||i%2===0))inkOne(h,d,f,L,pn,D);
      if(q===0&&lay===1&&R()<.40)ctFlower(Fl,[p[0]+pn[0]*.05,p[1]+pn[1]*.05,p[2]+pn[2]*.05],N([pn[0]+(R()-.5)*.7,pn[1]+(R()-.5)*.7+.15,pn[2]+(R()-.5)*.7]),.062+.026*R(),pn,[R(),R(),Math.min(1,ao+.15),1],R);}}
    /* the shade inside */ctCore(Co,c,q,ci,v);}yield;
  /* leaves on the twigs themselves: the last to go in autumn, the first to come in spring */
  const S=ctStems(v).tips,st=[1,2,4][q];for(let i=0;i<S.length;i+=7*st){if(q===0&&R()<.25)continue;const p=[S[i],S[i+1],S[i+2]],c=Cl[S[i+6]];if(q&&Math.hypot((p[0]-c[0])/c[3],(p[1]-c[1])/c[4],(p[2]-c[2])/c[5])>1.06)continue;const pn=N([(p[0]-c[0])/c[3],(p[1]-c[1])/c[4]+.25,(p[2]-c[2])/c[5]]),d=N([S[i+3]+(R()-.5)*1.1,S[i+4]+(R()-.5)*.9-.25,S[i+5]+(R()-.5)*1.1]);
    let f=[(R()-.5)*.9,1,(R()-.5)*.9];const k=f[0]*d[0]+f[1]*d[1]+f[2]*d[2];f=N([f[0]-d[0]*k,f[1]-d[1]*k,f[2]-d[2]*k]);const L=len*(.62+.30*R()),D=[.02+.18*R(),R(),.80,0];add(p,d,f,L,pn,D);inkOne(p,d,f,L,pn,D);
    if(q===0&&R()<.8)ctFlower(Fl,[p[0]+d[0]*.03,p[1]+d[1]*.03,p[2]+d[2]*.03],N([d[0]+pn[0],d[1]+pn[1],d[2]+pn[2]]),.058+.024*R(),pn,[R()*.8,R(),.85,1],R);}
  const b=Lf.c;for(const k of['p','n','o','d','t'])for(const x of Co[k])Lf[k].push(x);for(const i of Co.i)Lf.i.push(i+b);yield;
  const G={leaf:ctGeo(Lf)};yield;G.ink=ctGeo(Ik);yield;if(q===0)G.bloom=ctGeo(Fl);return G;}
/* what lies round the foot: leaves in little heaps against the roots and scattered between them (a spring tree: its petals, flat on the grass). kind .75; aO.y = how high up a heap */
function ctHeap(v,q){const T=CT_T[v],R=ctRnd(v*17+q*5+3),B=ctBag(),A=T.axis,cx=A[3],cz=A[4],hp=[];const n=5+(v%2);for(let k=0;k<n;k++){const a=k/n*6.283+R()*.8,r=.62+.55*R();hp.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r,.32+.24*R(),.13+.11*R()]);}
  const m=[420,130][q]||0;for(let i=0;i<m;i++){const on=i<m*.62;let x,z,y=.008+.01*R(),nx=(R()-.5)*.5,nz=(R()-.5)*.5;if(on){const h=hp[i%n],a=R()*6.283,r=Math.sqrt(R())*h[2],u=r/h[2];x=h[0]+Math.cos(a)*r;z=h[1]+Math.sin(a)*r;y+=h[3]*(1-u*u)*(.75+.25*R());nx+=Math.cos(a)*u*.55;nz+=Math.sin(a)*u*.55;}else{const a=R()*6.283,r=.42+1.35*Math.pow(R(),.8);x=cx+Math.cos(a)*r;z=cz+Math.sin(a)*r;}
    const l=1/Math.hypot(nx,1,nz),f=[nx*l,l,nz*l],a=R()*6.283;let d=[Math.cos(a),0,Math.sin(a)];const k=d[0]*f[0]+d[2]*f[2];d=[d[0]-f[0]*k,-f[1]*k,d[2]-f[2]*k];const g=1/Math.hypot(...d);d=d.map(c=>c*g);const L=[.165,.22][q]*(.8+.45*R()),W=L*.36,D=[on?.12+.88*R():.05+.95*R(),R(),on?.72+.28*R():.9,.75];
    ctLeaf(B,[x,y,z],d,f,L,W,[0,1,0],D,q+1);}
  return ctGeo(B);}
/* five round petals and a yellow middle */
function ctFlower(B,c,n,r,pn,D,R){const a=Math.abs(n[1])<.9?[0,1,0]:[1,0,0],N=v=>{const l=1/Math.hypot(...v);return[v[0]*l,v[1]*l,v[2]*l];},u=N([n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]]),w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]],b=B.c,a0=R()*6.28,put=(x,y,z,t,k)=>{B.p.push(u[0]*x+w[0]*y+n[0]*z,u[1]*x+w[1]*y+n[1]*z,u[2]*x+w[2]*y+n[2]*z);B.o.push(...c);const nx=pn[0]*.5+n[0]*.7,ny=pn[1]*.5+n[1]*.7,nz=pn[2]*.5+n[2]*.7,l=1/Math.hypot(nx,ny,nz);B.n.push(nx*l,ny*l,nz*l);B.d.push(D[0],D[1],D[2],k);B.t.push(t,.5);};
  put(0,0,.0,0,1);for(let k=0;k<5;k++){const q=a0+k*1.2566;for(const[da,rr,z]of[[-.50,.72,.22],[-.23,1.02,.30],[.23,1.02,.30],[.50,.72,.22]])put(Math.cos(q+da)*r*rr,Math.sin(q+da)*r*rr,r*z,1,1);const o=b+1+k*4;B.i.push(b,o,o+1,b,o+1,o+2,b,o+2,o+3);}
  const m=B.c;for(let k=0;k<4;k++){const q=a0+k*1.571+.5;put(Math.cos(q)*r*.27,Math.sin(q)*r*.27,r*.16,0,.5);}put(0,0,r*.30,0,.5);for(let k=0;k<4;k++)B.i.push(m+4,m+k,m+(k+1)%4);}
/* the dark heart of a puff */
function ctCore(B,c,q,ci,v){const n=[9,7,6][q],k=[6,5,4][q],s=[.80,.80,.90][q],b=B.c;for(let i=0;i<=k;i++){const th=Math.PI*i/k,y=Math.cos(th),r=Math.sin(th);for(let j=0;j<n;j++){const a=j/n*6.28318+ci,u=[Math.cos(a)*r,y,Math.sin(a)*r],w=s*(1+.12*_nz3(u[0]*2+ci,u[1]*2,u[2]*2-ci));B.p.push(u[0]*c[3]*w,u[1]*c[4]*w,u[2]*c[5]*w);B.o.push(c[0],c[1],c[2]);B.n.push(...u);B.d.push(.35+.3*((ci*.37)%1),(ci*.61)%1,q===2?.60+.25*Math.max(0,y):.30+.12*Math.max(0,y),.25);B.t.push(.62,.4);}}
  for(let i=0;i<k;i++)for(let j=0;j<n;j++){const a=b+i*n+j,e=b+i*n+(j+1)%n,f=a+n,g=e+n;if(i>0)B.i.push(a,e,f);if(i<k-1)B.i.push(e,g,f);}}
/* ---------- what they're painted with ----------
   Every tree is drawn by the same few materials; its own numbers come with the instance (iA: early/late in the year, chance, fade between details, colours + blossom; iS: the
   shake after a bump: which way x z, when, how hard) or, for one drawn alone (an icon, the one in your hand, a falling one), from the material's uA/uS.
   ctClim(phase, …) = a climate: its own year (uPh -1: the world's), wind, snow. */
var CT_V=`
uniform float uPh,uCT,uWn,uSn,uCv;uniform highp sampler2D uYr;varying float vFd;
#ifdef USE_INSTANCING
attribute vec4 iA,iS;
#define CTA iA
#define CTS iS
#else
uniform vec4 uA,uS;
#define CTA uA
#define CTS uS
#endif
vec4 ctYr(float ph,float row){return texture2D(uYr,vec2(ph,(row+.5)/16.));}
/* the whole tree sways like it hears a tune: a lean that rolls up it, a little bounce, and a shiver after a knock */
vec3 ctSway(vec3 p,float loose){float y=max(p.y,0.),h=y*y*.072,a=CTA.y*6.283,t=uCT;float g=sin(t*.95+a+y*.25)*.62+sin(t*1.9+a*2.3+y*.5)*.26,q=cos(t*.8+a*1.7)*.55;
 vec2 d=vec2(g,q)*uWn*h*.075+vec2(sin(t*2.9+p.x*1.9+p.z*1.3+a),cos(t*2.5+p.z*1.7-p.x*1.1+a))*uWn*loose*.016;
 if(CTS.w>0.){float st=t-CTS.z;if(st>=0.&&st<4.){float k=CTS.w*exp(-st*2.1);d+=CTS.xy*sin(st*13.)*k*h*.16+vec2(sin(st*31.+p.x*7.),cos(st*29.+p.z*7.))*k*loose*.05;p.y+=sin(st*19.+p.x*5.+p.z*4.)*k*loose*.035;}}
 p.xz+=d;p.y+=sin(t*1.9+a)*uWn*h*.008-dot(d,d)*.35/max(y,.4);return p;}
`,CT_F=`
varying float vFd;uniform vec4 uCr;
/* uCr: a window in front of the car you drive (13zy-car-world): middle and radius in pixels, how far away it is; radius 0 = none. swapping one detail for the next: a sieve that lets through more and more of the new one and less of the old. near: leaves right in front of the lens thin out */
void ctFade(float near){float z=1./gl_FragCoord.w,k=near>0.&&!isOrthographic?clamp((z-near*.4)/(near*.6),0.,1.):1.;if(uCr.z>0.&&!isOrthographic&&z<uCr.w)k=min(k,max(.10,smoothstep(.55,1.15,length(gl_FragCoord.xy-uCr.xy)/uCr.z)));if(vFd>.999&&k>.999)return;float b=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(vFd>0.?b>vFd*k:(b<=-vFd||b>k))discard;}
`,CT_N=`
float ctH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ctN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(ctH(i),ctH(i+vec3(1,0,0)),f.x),mix(ctH(i+vec3(0,1,0)),ctH(i+vec3(1,1,0)),f.x),f.y),mix(mix(ctH(i+vec3(0,0,1)),ctH(i+vec3(1,0,1)),f.x),mix(ctH(i+vec3(0,1,1)),ctH(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
/* what the axe took out: a bite (xyz where on the bark, w 0..1 how deep: 12p3 puts the fresh wood in the hole), or w<0: everything below -w is gone (the stump keeps it) */
var CT_CUTV=`
varying vec4 vCut;
#ifdef USE_INSTANCING
attribute vec4 iN;
#define CTN_ iN
#else
uniform vec4 uN;
#define CTN_ uN
#endif
`,CT_CUTF=`
varying vec4 vCut;
void ctCut(){if(vCut.w>0.){vec3 d=vOp-vCut.xyz;float w=.10+.15*vCut.w,h=.045+.080*vCut.w,s=length(d.xz)/w;if(s<1.&&abs(d.y)<h*sqrt(1.-s*s))discard;}else if(vCut.w<0.&&vOp.y<-vCut.w)discard;}
`;
/* where a leaf, a flower or the shade in a puff is, how big it is just now, and its colour */
var CT_LV=`
attribute vec3 aO;attribute vec4 aD;varying vec4 vLc;varying vec3 vLu;
vec3 ctAt=vec3(0.);float ctLoose=1.;
vec3 ctLeaf(vec3 off,vec3 n,out vec4 col,out float knd){ctAt=aO;float k=aD.w,row=floor(CTA.w),fr=fract(CTA.w),ph=fract(uPh+CTA.x),bt=step(.2,fr);vec4 Y=ctYr(ph,12.);float s=1.,bl=Y.z*bt;knd=0.;col=vec4(1.);
 /* autumn begins at the top and on the outside: how much sooner than the rest this leaf turns and goes */float au=step(.45,ph)*step(ph,.90),hi=clamp((aO.y-1.1)*.20+length(aO.xz)*.24,0.,1.),dx=mix(aD.x,hi,.42*au);
 if(k<.1){/* a leaf: there while the year wants more than its number, turning a little before or after the others; on a blossoming tree it's a petal first */
  float pet=clamp((bl*1.25-aD.y)*8.,0.,1.),on=clamp((Y.x*1.06-dx)*18.,0.,1.),sz=Y.y;on=max(on,pet*step(aD.x,.80));sz=max(sz,pet*.68);s=on*sz;
  vec3 c=ctYr(fract(ph+(aD.y-.5)*mix(.035,.085,smoothstep(.5,.6,ph))+(hi-.5)*.055*smoothstep(.46,.53,ph)*(1.-smoothstep(.72,.80,ph))),row).rgb;c*=.86+.28*aD.y;c=mix(c,c*vec3(1.12,1.06,.72),step(.86,fract(aD.y*7.3)));
  vec3 pk=fr<.45?vec3(1.,.95,.93):fr<.75?vec3(1.,.50,.66):vec3(.97,.27,.50);pk=mix(pk,vec3(1.),.22*fract(aD.y*5.7));c=mix(c,pk,pet);knd=pet;col=vec4(c,aD.z);
  float t=uCT;off+=n*(sin(t*3.3+aO.x*3.1+aO.z*2.7+aD.y*6.)*.16+sin(t*7.9+aD.y*40.)*.06)*uWn*length(off);
  if(CTS.w>0.){float st=t-CTS.z;if(st>=0.&&st<4.)off+=n*sin(st*34.+aD.y*50.)*exp(-st*2.)*CTS.w*.35*length(off);}}
 else if(k<.4){float on=smoothstep(.50,.98,Y.x)*(.80+.20*Y.y);on=max(on,smoothstep(.55,1.,bl));s=on;vec3 c=ctYr(ph,row).rgb;vec3 pk=fr<.45?vec3(.86,.74,.80):fr<.75?vec3(.88,.34,.52):vec3(.74,.16,.36);float pq=smoothstep(.3,.8,bl);col=vec4(mix(c*vec3(.55,.62,.60),pk,pq),mix(aD.z,.62,pq));knd=2.;}
 else if(k>.7&&k<.8){/* lying on the ground */float sp=bt*smoothstep(.10,.17,ph)*(1.-smoothstep(.22,.31,ph)),a=max(Y.w,sp);s=clamp((a*1.05-aD.x)*9.,0.,1.)*mix(1.,.5,step(.01,sp))*(1.-smoothstep(.12,.5,uSn));/* under the snow in winter */ctLoose=0.;ctAt.y=aO.y*min(1.,Y.w*1.15)+.006;ctAt.y-=dot(aO.xz,aO.xz)*uCv*.5;off.y+=length(off)*.12*sin(aD.y*50.);
  vec3 c=ctYr(.60+.13*fract(aD.y*7.7),row).rgb*(.80+.30*aD.y),pk=fr<.45?vec3(1.,.95,.93):fr<.75?vec3(1.,.55,.70):vec3(.97,.32,.54);col=vec4(mix(c,pk,step(.01,sp)),aD.z);knd=sp>.01?1.:0.;}
 else{/* flowers: the blossoming trees only (the others keep a few white ones) */float on=clamp((bl*1.15-aD.x)*9.,0.,1.);s=on;knd=3.;col=vec4(k<.75?vec3(1.,.72,.10):fr<.45?vec3(1.,.98,.96):fr<.75?vec3(1.,.78,.86):vec3(1.,.55,.72),aD.z);}
 float go=CTA.z-1.;if(go>0.){float w=fract(aD.y*13.7)*.6;s*=1.-smoothstep(w,w+.4,go);}return off*s;}
`;
/* how a leaf is painted: toon light by the way its puff faces, cooler in the shade */
function ctLeafFS(s,put){s.uniforms.uLf=CTU.uLf;put('fragmentShader','#include <common>','#include <common>\nuniform sampler2D uLf;varying vec4 vLc;varying vec3 vLu;'+CT_F);
        put('fragmentShader','#include <map_fragment>',`ctFade(1.1);
 {vec3 tx=texture2D(uLf,vLu.xy).rgb;float ao=vLc.a;vec3 c=vLc.rgb;if(vLu.z<1.5)c*=mix(tx.r,1.,vLu.z*.55);/* shade: deeper and cooler, not just darker */float pt=clamp(vLu.z<1.5?vLu.z:vLu.z>2.5?1.:0.,0.,1.);c=mix(mix(mix(c*c,c*.42,.45)*vec3(.62,.92,1.05),c*vec3(.70,.52,.78),pt),c*mix(vec3(1.),vec3(1.16,1.10,.86),smoothstep(.72,1.,ao)*(1.-pt)),smoothstep(.10,.88,ao));diffuseColor.rgb=c;}`);
        put('fragmentShader','#include <normal_fragment_begin>','float faceDirection=1.;/* lit by the way its puff faces, whichever side of the leaf you see */vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
        put('fragmentShader','#include <opaque_fragment>','#include <opaque_fragment>\n/* like grass: the corner shading leaves leaves out (aoMat, 00) */gl_FragColor.a=.98;');}
function ctMat(kind,C,v=0){const key=kind==='wood'||kind==='cut'?kind+v:kind,M=C.m||(C.m={});if(M[key])return M[key];const U=C.u,ink=kind==='inkw'||kind==='inkl',leaf=kind==='leaf'||kind==='inkl'||kind==='dleaf',dep=kind[0]==='d',snow=kind==='snow';let m;
  if(dep)m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:leaf?THREE.DoubleSide:THREE.FrontSide});
  else if(ink)m=new THREE.MeshBasicMaterial({color:0x1a0f0c,side:kind==='inkw'?THREE.BackSide:THREE.DoubleSide});
  else m=new THREE.MeshToonMaterial({gradientMap:leaf?CTU.gradL:toonGrad,side:leaf?THREE.DoubleSide:THREE.FrontSide});
  m.userData.ct=1;m.userData.line=ink?1:0;m.name='tree '+kind;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uPh:U.uPh,uCT:CTU.uCT,uCr:CTU.uCr,uWn:U.uWn,uSn:U.uSn,uCv:U.uCv,uDr:U.uDr,uYr:CTU.uYr,uA:m.userData.uA||{value:new THREE.Vector4(0,.5,1,0)},uS:m.userData.uS||{value:new THREE.Vector4(0,0,0,0)},uN:m.userData.uN||{value:new THREE.Vector4(0,0,0,0)}});
    const put=(k,a,b)=>{if(!s[k].includes(a))console.warn('tree shader: '+kind+' '+a);s[k]=s[k].replace(a,b);};
    if(leaf){put('vertexShader','#include <common>','#include <common>\n'+CT_V+CT_LV);
      put('vertexShader','#include <begin_vertex>',`vec4 lc;float lk;vec3 lo=ctLeaf(position,normal,lc,lk);vec3 transformed=ctLoose>.5?ctSway(ctAt,1.)+lo:ctAt+lo;vLc=lc;vLu=vec3(uv,lk);vFd=min(CTA.z,1.);`);
      if(ink)put('vertexShader','#include <project_vertex>',`#include <project_vertex>
 {/* the line round the crown: the same leaf, a little bigger and in ink, pushed back so far that the leaves beside it cover it: only the edges of a puff show it */float D=length(mvPosition.xyz);mvPosition.xyz*=1.+${kind==='inkl'?'.20':'0.'}/max(D,.2);gl_Position=projectionMatrix*mvPosition;}`);
      if(!dep&&!ink)ctLeafFS(s,put);
      else if(!dep)put('fragmentShader','#include <common>','#include <common>\nvarying vec4 vLc;varying vec3 vLu;'+CT_F),put('fragmentShader','#include <map_fragment>','ctFade(1.1);{/* round blossom the line is softer */float pq=vLu.z>.02&&vLu.z<1.5?min(1.,vLu.z*1.5):0.;diffuseColor.rgb=mix(diffuseColor.rgb,vLc.rgb*vLc.rgb*vec3(.34,.20,.27),pq*.85);}');}
    else{const inkW=kind==='inkw';put('vertexShader','#include <common>','#include <common>\n'+CT_V+CT_CUTV+'varying vec3 vOp,vOn;varying float vTw;'+CT_N);
      put('vertexShader','#include <begin_vertex>',`float tw=step(.5,uv.x)*step(uv.x,.625)*step(.875,uv.y),xt=step(.875,uv.y);vTw=tw;vec3 transformed=position;vOp=position;vOn=normal;vFd=min(CTA.z,1.);vCut=CTN_;
 {/* snow lies on what faces up */float up=smoothstep(mix(.35,.0,tw),mix(.85,.6,tw),normal.y);transformed.y+=up*uSn*mix(.060,.026,tw)*(1.-xt*(1.-tw)*.6);}
 ${inkW?`transformed+=normal*mix(1.,.55,tw)*.0115;`:''}transformed.y-=dot(transformed.xz,transformed.xz)*uCv*.5*smoothstep(.5,.1,transformed.y);transformed=ctSway(transformed,tw);`);
      if(inkW)put('vertexShader','#include <project_vertex>',`#include <project_vertex>
 {/* the line keeps some width on the screen from further off */vec3 nv=normalize(normalMatrix*(CTIM normal));float D=-mvPosition.z;mvPosition.xyz+=nv*clamp((D-6.)*.0016,0.,.035)*mix(1.,.45,tw);gl_Position=projectionMatrix*mvPosition;}`);
      if(inkW)s.vertexShader='#ifdef USE_INSTANCING\n#define CTIM mat3(instanceMatrix)*\n#else\n#define CTIM\n#endif\n'+s.vertexShader;
      if(!dep){put('fragmentShader','#include <common>','#include <common>\nuniform float uSn,uDr;varying vec3 vOp,vOn;varying float vTw;'+CT_F+CT_CUTF+CT_N);
        if(inkW)put('fragmentShader','#include <map_fragment>','ctFade(vTw>.5?1.4:0.);ctCut();');
        else put('fragmentShader','#include <map_fragment>',`ctFade(vTw>.5?1.4:0.);ctCut();
#include <map_fragment>
 if(uDr>.01){/* dry places: the moss is straw */vec3 c=diffuseColor.rgb;diffuseColor.rgb=mix(c,dot(c,vec3(.35,.6,.05))*vec3(1.75,1.12,.48),uDr*smoothstep(1.02,1.25,c.g/max(c.r,.001)));}
 if(uSn>.01){/* snow on top, with a blue edge where it ends */float q=normalize(vOn).y+(ctN(vOp*vec3(9.,5.,9.))-.5)*.42,e=mix(.98,.30,uSn)-vTw*.32*uSn+step(.625,vMapUv.x)*step(vMapUv.x,.75)*step(.875,vMapUv.y)*9.,so=smoothstep(.01,.14,uSn),s=smoothstep(e,e+.05,q)*so,r=smoothstep(e-.09,e-.02,q)*(1.-s)*so;diffuseColor.rgb=mix(diffuseColor.rgb*(1.-r*.45),mix(vec3(.62,.74,.92),vec3(.93,.96,1.),smoothstep(e,e+.22,q)),s);}`);}}
  };
  if(kind==='wood')m.map=ctBark(v);m.customProgramCacheKey=()=>'ct:'+kind;return M[key]=m;}
/* the bark's picture */
function ctBark(v){const B=CTU.bark||(CTU.bark=[]);if(B[v])return B[v];const t=B[v]=new THREE.Texture();t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true;if(CTU.onBark)CTU.onBark(v);};im.src=imgUri('ctree_'+v);return t;}
function ctClim(o={}){return{u:{uPh:{value:o.ph??.35},uWn:{value:o.wind??1},uSn:{value:o.snow??0},uCv:{value:o.cv??.025},uDr:{value:0}},m:null};}
/* one tree's shapes at one detail, made when first wanted (ctGJob: a few ms at a time, for 12p3) */
function ctG(v,q){const J=ctGJob(v,q);while(!J.next().done);return CTG[v][q];}
function*ctGJob(v,q){const A=CTG[v]||(CTG[v]=[]);if(A[q])return;const J=ctGrowJob(v,q);let r;while(!(r=J.next()).done){yield;if(A[q])return;}const g=r.value;ctStems(v);yield;const tw=ctTwigs(v,q);yield;g.wood=ctWood(MODEL.ctree.getObjectByName('w'+v+'_'+q).geometry,tw);if(q<2)g.heap=ctHeap(v,q);if(!A[q])A[q]=g;}
/* the shared pictures and clocks */
function ctInit(){if(CTU.uYr)return;const d=new Uint8Array([84,84,84,255,138,138,138,255,205,205,205,255,255,255,255,255]);const g=CTU.gradL=new THREE.DataTexture(d,4,1,THREE.RGBAFormat);g.minFilter=g.magFilter=THREE.NearestFilter;g.needsUpdate=true;
  CTU.uYr={value:ctYear()};CTU.uLf={value:ctLeafTex()};CTU.uCT={value:0};}
