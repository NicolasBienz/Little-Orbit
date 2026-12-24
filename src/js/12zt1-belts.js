/* ---------- conveyor belts as runs (the user's rules): a click puts one square down, clicking it again builds it, clicking somewhere else makes it reach there; it follows the clicks straight, curved, or
   straight with round corners, and can climb. Belts join whatever they end at: other belts (also into the side of one), machines, and anything at all from above.
   A run is one thing in state.items (types BELT_T, one per speed): rec.path = {m: 'r' round corners | 's' straight | 'c' curved, P: [[x, y, h] ...] the clicked points in small squares from where it stands (gx, gy) and metres up,
   a / b: the way it must set off / arrive ([x, y], when it joins something)}, rec.bid makes its key its own. No path = one square, straight. The old turns and ramps are drawn as little runs too (beltDef).
   beltShape(rec) → {p: points in metres in the thing's own frame [x, height, z], L, bad: why it can't be, ends} ; beltRunModel draws it (rails, rubber, bolts, rollers, legs; frames where it goes through a wall).
   The running of the things on it is 12zt; laying and changing one: BT, further down. */
const BELT_T={fbelt:{v:.85,c:0xd98a2e,n:'Conveyor belt'},fbelt2:{v:1.7,c:0x3f8fd0,n:'Fast belt'},fbelt3:{v:3.2,c:0xd8453a,n:'Express belt'}};
const BSQ=2/3,BELT_UP=.35;/* a step of height, m */
const beltUnits=rec=>{const d=ITEM_BY[rec.type];return d&&d.fac==='line'&&rec.path?Math.max(1,Math.round(beltShape(rec).L/BSQ)):1;};
/* ================= the path ================= */
function beltDef(rec){if(rec.path)return rec.path;const k=ITEM_BY[rec.type]?.fac;return k==='l'?{m:'r',P:[[0,0,0]],a:[0,1],b:[1,0]}:k==='r'?{m:'r',P:[[0,0,0]],a:[0,1],b:[-1,0]}:k==='u'?{m:'s',P:rec.dn?[[0,.5,FAC_E],[0,-.5,0]]:[[0,-.5,0],[0,.5,FAC_E]],free:1}:k==='d'?{m:'s',P:[[0,-.5,FAC_E],[0,.5,0]],free:1}:{m:'r',P:[[0,0,0]],a:[0,1]};}
/* straight with corners: the shortest way with the fewest turns along the squares, from A (setting off da, if given) to B (arriving db, if given). Returns the corners and the way it goes at both ends */
function beltRoute(A,da,B,db){const D=[[1,0],[0,1],[-1,0],[0,-1]],u=L=>[...new Set(L.map(v=>Math.round(v*1e4)/1e4))].sort((a,b)=>a-b),mid=(a,b)=>a+Math.round((b-a)/2);
  const X=u([A[0],B[0],mid(A[0],B[0]),A[0]+1,A[0]-1,B[0]+1,B[0]-1]),Y=u([A[1],B[1],mid(A[1],B[1]),A[1]+1,A[1]-1,B[1]+1,B[1]-1]),nx=X.length,ny=Y.length,at=(L,v)=>L.findIndex(q=>Math.abs(q-v)<2e-4),id=d=>d?D.findIndex(q=>Math.abs(q[0]-d[0])<.05&&Math.abs(q[1]-d[1])<.05):-1;
  const s=[at(X,A[0]),at(Y,A[1])],t=[at(X,B[0]),at(Y,B[1])],ia=id(da),ib=id(db),N=nx*ny*4,C=new Float64Array(N).fill(1e9),F=new Int32Array(N).fill(-1),done=new Uint8Array(N),K=(x,y,d)=>(y*nx+x)*4+d;
  for(let d=0;d<4;d++)if(ia<0||d===ia)C[K(s[0],s[1],d)]=0;else if(d!==(ia+2)%4)C[K(s[0],s[1],d)]=1.6;/* a turn in its first square */
  for(;;){let b=-1,bc=1e9;for(let i=0;i<N;i++)if(!done[i]&&C[i]<bc){bc=C[i];b=i;}if(b<0)break;done[b]=1;const d=b%4,c=b>>2,x=c%nx,y=(c-x)/nx,X2=x+D[d][0],Y2=y+D[d][1];
    if(X2>=0&&Y2>=0&&X2<nx&&Y2<ny){const len=Math.abs(X[X2]-X[x])+Math.abs(Y[Y2]-Y[y]),k=K(X2,Y2,d);if(C[k]>bc+len){C[k]=bc+len;F[k]=b;}}
    if(!(x===s[0]&&y===s[1]))for(const e of[1,3]){const k=K(x,y,(d+e)%4);if(C[k]>bc+1.6){C[k]=bc+1.6;F[k]=b;}}}
  let best=-1,bc=1e9;for(let d=0;d<4;d++){const k=K(t[0],t[1],d),c=C[k]+(ib<0||d===ib?0:d===(ib+2)%4?1e9:1.6);if(c<bc){bc=c;best=k;}}if(best<0||bc>=1e8)return null;
  const L=[];for(let k=best;k>=0;k=F[k]){const c=k>>2,x=c%nx;L.unshift([X[x],Y[(c-x)/nx],D[k%4]]);}
  const out=[];for(const q of L)if(!out.length||Math.hypot(q[0]-out[out.length-1][0],q[1]-out[out.length-1][1])>1e-3)out.push([q[0],q[1]]);
  return{p:out,d0:L.length>1||ia<0?L[0][2]:da,d1:D[best%4]};}
const beltNrm=(x,y)=>{const l=Math.hypot(x,y)||1;return[x/l,y/l];};
function beltShapeOf(Q,base=0){const P=Q.P,n=P.length,m=Q.m||'r';let poly=[],bad='',more=0,way=[];/* way: the points of poly that carry a height */
  if(n===1){const a=Q.a||Q.b||[0,1],b=Q.b||a;poly=[[P[0][0]-a[0]*.5,P[0][1]-a[1]*.5],...(a[0]===b[0]&&a[1]===b[1]?[]:[[P[0][0],P[0][1]]]),[P[0][0]+b[0]*.5,P[0][1]+b[1]*.5]];way=[[0,P[0][2]],[1,P[0][2]]];}
  else if(m==='c'){/* a smooth curve through the points */const q=P.map(p=>[p[0],p[1]]),t0=Q.a||beltNrm(q[1][0]-q[0][0],q[1][1]-q[0][1]),t1=Q.b||beltNrm(q[n-1][0]-q[n-2][0],q[n-1][1]-q[n-2][1]);q[0]=[q[0][0]-t0[0]*.5,q[0][1]-t0[1]*.5];q[n-1]=[q[n-1][0]+t1[0]*.5,q[n-1][1]+t1[1]*.5];
    const T=q.map((p,i)=>i===0?t0:i===n-1?t1:beltNrm(q[i+1][0]-q[i-1][0],q[i+1][1]-q[i-1][1]));
    /* an end left free bows the way the other end asks for */if(n===2){const c=beltNrm(q[1][0]-q[0][0],q[1][1]-q[0][1]);if(Q.a&&!Q.b){const k=2*(c[0]*t0[0]+c[1]*t0[1]);T[1]=beltNrm(k*c[0]-t0[0],k*c[1]-t0[1]);if(k<0)T[1]=c;}else if(Q.b&&!Q.a){const k=2*(c[0]*t1[0]+c[1]*t1[1]);T[0]=beltNrm(k*c[0]-t1[0],k*c[1]-t1[1]);if(k<0)T[0]=c;}}
    poly=[q[0]];way=[[0,P[0][2]]];for(let i=0;i+1<n;i++){const A=q[i],B=q[i+1],l=Math.hypot(B[0]-A[0],B[1]-A[1])*1.15,K=Math.max(8,Math.ceil(l*5));for(let k=1;k<=K;k++){const t=k/K,t2=t*t,t3=t2*t,a=2*t3-3*t2+1,b=t3-2*t2+t,c=-2*t3+3*t2,d=t3-t2;poly.push([a*A[0]+b*l*T[i][0]+c*B[0]+d*l*T[i+1][0],a*A[1]+b*l*T[i][1]+c*B[1]+d*l*T[i+1][1]]);}way.push([poly.length-1,P[i+1][2]]);}}
  else if(m==='s'){const f=beltNrm(P[1][0]-P[0][0],P[1][1]-P[0][1]),g=beltNrm(P[n-1][0]-P[n-2][0],P[n-1][1]-P[n-2][1]),a=Q.a||f,b=Q.b||g;poly=P.map(p=>[p[0],p[1]]);poly[0]=[P[0][0]-a[0]*.5,P[0][1]-a[1]*.5];poly[n-1]=[P[n-1][0]+b[0]*.5,P[n-1][1]+b[1]*.5];way=P.map((p,i)=>[i,p[2]]);}
  else{let dir=Q.a||null;for(let i=0;i+1<n;i++){const r=beltRoute(P[i],dir,P[i+1],i===n-2?Q.b:null);if(!r){bad='turn';break;}if(!i){const d=Q.a||r.d0;poly.push([P[0][0]-d[0]*.5,P[0][1]-d[1]*.5]);way.push([0,P[0][2]]);}for(const c of r.p){const e=poly[poly.length-1];if(Math.hypot(c[0]-e[0],c[1]-e[1])>1e-3)poly.push(c);}way.push([poly.length-1,P[i+1][2]]);dir=r.d1;}
    if(bad)return{bad,p:[],L:0};const d=Q.b||dir;way[way.length-1][0]=poly.length;poly.push([P[n-1][0]+d[0]*.5,P[n-1][1]+d[1]*.5]);}
  /* round the corners off (a curve is one already) */const W=poly.map(()=>null);for(const[i,h]of way)W[i]=h;
  let pts=[],H=[];/* [x, z] in metres; H: [index in pts, height] */const push=(x,y)=>{const e=pts[pts.length-1];if(!e||Math.hypot(e[0]-x,e[1]-y)>1e-3)pts.push([x,y]);};
  if(m==='c')poly.forEach((p,i)=>{push(p[0]*BSQ,p[1]*BSQ);if(W[i]!=null)H.push([pts.length-1,W[i]]);});
  else poly.forEach((p,i)=>{const x=p[0]*BSQ,y=p[1]*BSQ;if(i&&i<poly.length-1){const A=poly[i-1],B=poly[i+1],l0=Math.hypot(p[0]-A[0],p[1]-A[1]),l1=Math.hypot(B[0]-p[0],B[1]-p[1]);if(l0<1e-4||l1<1e-4){if(W[i]!=null)H.push([Math.max(0,pts.length-1),W[i]]);return;}const u=[(p[0]-A[0])/l0,(p[1]-A[1])/l0],v=[(B[0]-p[0])/l1,(B[1]-p[1])/l1],th=Math.acos(Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1])));
      if(th>.02){if(th>2.45){bad=bad||'sharp';}const k=Math.tan(th/2),room=Math.min(i===1?l0:l0/2,i===poly.length-2?l1:l1/2),r=Math.min(m==='s'?.62:1,room/k);if(r*BSQ<.30)bad=bad||'tight';const t=r*k,c=Math.sign(u[0]*v[1]-u[1]*v[0]),N=[-u[1]*c,u[0]*c],sx=p[0]-u[0]*t,sy=p[1]-u[1]*t,cx=sx+N[0]*r,cy=sy+N[1]*r,K=Math.max(2,Math.ceil(th/.13));
        for(let q=0;q<=K;q++){const a=th*q/K*c,ca=Math.cos(a),sa=Math.sin(a),dx=-N[0]*r,dy=-N[1]*r;push((cx+dx*ca-dy*sa)*BSQ,(cy+dx*sa+dy*ca)*BSQ);if(W[i]!=null&&q===K>>1)H.push([pts.length-1,W[i]]);}return;}}
    push(x,y);if(W[i]!=null)H.push([pts.length-1,W[i]]);});
  /* even steps, close together where it bends */const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const Lf=cum[cum.length-1],hs=H.map(([i,h])=>[cum[i],h]);
  const N=Math.max(4,Math.round(Lf/.09)),out=[];let j=0;const E=(t,w=.2)=>t<=0?0:t>=1?1:t<w?t*t/(2*w*(1-w)):t>1-w?1-(1-t)*(1-t)/(2*w*(1-w)):(t-w/2)/(1-w);
  for(let i=0;i<=N;i++){const s=Lf*i/N;while(j<cum.length-2&&cum[j+1]<s)j++;const k=(s-cum[j])/Math.max(1e-9,cum[j+1]-cum[j]);let h=hs[0][1];for(let q=0;q+1<hs.length;q++)if(s>=hs[q][0]){const a=hs[q][0],b=hs[q+1][0],dh=hs[q+1][1]-hs[q][1],e=Math.min(.30,(b-a)*.12);if(!Q.free&&Math.abs(dh)*1.25>(b-a-2*e)*1.02){bad=bad||'steep';const D=Math.abs(dh)*1.25/1.02;more=Math.max(more,Math.ceil((Math.min(D/.76,D+.6)-(b-a))/BSQ-.01));}h=hs[q][1]+dh*E((s-a-e)/Math.max(.01,b-a-2*e));}
    out.push([pts[j][0]+(pts[j+1][0]-pts[j][0])*k,FAC_Y+base+h,pts[j][1]+(pts[j+1][1]-pts[j][1])*k]);}
  /* too tight a bend in a curve, or running into itself */if(m==='c'&&!bad)for(let i=4;i+4<out.length;i++){const a=beltNrm(out[i][0]-out[i-4][0],out[i][2]-out[i-4][2]),b=beltNrm(out[i+4][0]-out[i][0],out[i+4][2]-out[i][2]),t=Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1])));if(t>.09*4/.29){bad='tight';break;}}
  if(!bad&&Lf>1.6)L1:for(let i=0;i<out.length;i+=2)for(let k=i+14;k<out.length;k+=2)if(Math.abs(out[i][0]-out[k][0])<.5&&Math.abs(out[i][2]-out[k][2])<.5&&Math.abs(out[i][1]-out[k][1])<.42&&Math.hypot(out[i][0]-out[k][0],out[i][2]-out[k][2])<.5){/* a ring may meet itself end to end */if(i<8&&k>out.length-9)continue;bad='itself';break L1;}
  const lane=laneOf(out);return{p:out,L:lane.L,lane,bad,more};}
const BELT_WHY={turn:'It can\'t turn round there · go a square further first',sharp:'That corner is too sharp · put a square in between',tight:'That bend is too tight · go further out, or press R for another kind of bend',steep:'Too steep · make it longer, or use a lift',itself:'It runs into itself · lead it round, or over'};
const beltWhy=S=>S.bad==='steep'&&S.more>0?`Too steep · ${S.more} square${S.more===1?'':'s'} longer would do, or use a lift`:BELT_WHY[S.bad]||'It doesn\'t fit there';
var BSH=new WeakMap();const beltBase=rec=>rec.eh??(rec.el?FAC_E:0);
function beltShape(rec){const k=rec.type+JSON.stringify(rec.path||0)+beltBase(rec)+(rec.dn?'d':''),c=BSH.get(rec);if(c&&c.k===k)return c.S;const S=beltShapeOf(beltDef(rec),beltBase(rec));BSH.set(rec,{k,S});return S;}
/* a line of points you can look things up along: laneAt(l, metres) fills BLA with place and way */
function laneOf(p){const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],p[i][2]-p[i-1][2]));return{p,c,L:c[c.length-1]};}
const BLA={x:0,y:0,z:0,tx:0,ty:0,tz:1};
function laneAt(l,s,o=BLA){const c=l.c,p=l.p,n=p.length;s=s<0?0:s>l.L?l.L:s;let a=0,b=n-2;while(a<b){const m=(a+b+1)>>1;if(c[m]<=s)a=m;else b=m-1;}const k=(s-c[a])/Math.max(1e-9,c[a+1]-c[a]),A=p[a],B=p[a+1];o.x=A[0]+(B[0]-A[0])*k;o.y=A[1]+(B[1]-A[1])*k;o.z=A[2]+(B[2]-A[2])*k;
  /* the way it goes, smoothed over the joint */const q=p[Math.max(0,a-(k<.5?1:0))],r=p[Math.min(n-1,a+1+(k>=.5?1:0))];let x=r[0]-q[0],y=r[1]-q[1],z=r[2]-q[2];const l2=Math.hypot(x,y,z)||1;o.tx=x/l2;o.ty=y/l2;o.tz=z/l2;return o;}

/* ================= drawing it ================= */
/* shapes with a colour each, written straight into one mesh. A place: {o: middle, x: sideways, y: up, z: along} */
class BeltGeo{constructor(){this.p=[];this.n=[];this.c=[];this.i=[];this.k=[];}
  col(h){const q=BELT_C[h]||(BELT_C[h]=new THREE.Color(h));return q;}
  v(F,x,y,z,nx,ny,nz,q){const{o,x:X,y:Y,z:Z}=F;this.p.push(o[0]+X[0]*x+Y[0]*y+Z[0]*z,o[1]+X[1]*x+Y[1]*y+Z[1]*z,o[2]+X[2]*x+Y[2]*y+Z[2]*z);this.n.push(X[0]*nx+Y[0]*ny+Z[0]*nz,X[1]*nx+Y[1]*ny+Z[1]*nz,X[2]*nx+Y[2]*ny+Z[2]*nz);this.c.push(q.r,q.g,q.b);return this.p.length/3-1;}
  quad(a,b,c,d,ink){this.i.push(a,b,c,a,c,d);if(ink)this.k.push(a,b,c,a,c,d);}
  box(F,w,h,d,c,x=0,y=0,z=0,ink=1){const q=this.col(c),W=w/2,H=h/2,D=d/2;for(const[n,a,b]of[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]]){const m=[];for(const[s,t]of[[-1,-1],[1,-1],[1,1],[-1,1]])m.push(this.v(F,x+(n[0]+a[0]*s+b[0]*t)*W,y+(n[1]+a[1]*s+b[1]*t)*H,z+(n[2]+a[2]*s+b[2]*t)*D,...n,q));this.quad(...m,ink);}return this;}
  /* a drum lying sideways (axis x), up (y) or along (z) */
  cyl(F,r,l,c,x=0,y=0,z=0,ax='x',seg=12,ink=1,r2=r){const q=this.col(c),A=ax==='x'?(a,b,h)=>[h,a,b]:ax==='y'?(a,b,h)=>[b,h,a]:(a,b,h)=>[a,b,h],at=(a,h,rr,n)=>{const P=A(Math.cos(a)*rr,Math.sin(a)*rr,h);return this.v(F,x+P[0],y+P[1],z+P[2],...n,q);};
    for(let i=0;i<seg;i++){const a=i/seg*6.28319,b=(i+1)/seg*6.28319,na=A(Math.cos(a),Math.sin(a),0),nb=A(Math.cos(b),Math.sin(b),0);this.quad(at(a,-l/2,r,na),at(b,-l/2,r,nb),at(b,l/2,r2,nb),at(a,l/2,r2,na),ink);for(const s of[-1,1]){const n=A(0,0,s),rr=s<0?r:r2,m0=this.v(F,...A(0,0,s*l/2).map((v,k)=>v+[x,y,z][k]),...n,q),p=at(a,s*l/2,rr,n),p2=at(b,s*l/2,rr,n);if(s>0){this.i.push(m0,p,p2);if(ink)this.k.push(m0,p,p2);}else{this.i.push(m0,p2,p);if(ink)this.k.push(m0,p2,p);}}}return this;}
  bar(A,B,w,h,c,ink=1){/* a bar from A to B */const z=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(...z);if(l<.01)return this;const Z=z.map(v=>v/l),up=Math.abs(Z[1])>.95?[0,0,1]:[0,1,0],X=[up[1]*Z[2]-up[2]*Z[1],up[2]*Z[0]-up[0]*Z[2],up[0]*Z[1]-up[1]*Z[0]],q=Math.hypot(...X);for(let i=0;i<3;i++)X[i]/=q;const Y=[Z[1]*X[2]-Z[2]*X[1],Z[2]*X[0]-Z[0]*X[2],Z[0]*X[1]-Z[1]*X[0]];return this.box({o:[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2],x:X,y:Y,z:Z},w,h,l,c,0,0,0,ink);}
  /* a drawn arrow head, flat on the side of a rail */
  chev(F,x,y,z,s,c,ny=0){const q=this.col(c),n=ny?[0,1,0]:[Math.sign(x),0,0],T=[[-.045,-.030],[-.012,-.030],[.030,0],[-.012,.030],[-.045,.030],[-.004,0]].map(([a,b])=>this.v(F,ny?x+b*s*1.2:x,ny?y:y+b*s,z+a*s,...n,q));for(const[a,b,d]of[[0,1,5],[1,2,5],[2,3,5],[3,4,5]])this.i.push(a+T[0],b+T[0],d+T[0],a+T[0],d+T[0],b+T[0]);return this;}
  geo(own=1){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g;}
  ink(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setIndex(this.k);smoothSeamNormals(g);return g;}
  /* into a group: the shape with a metal sheen, and its ink line */
  into(g,w=.011){const m=new THREE.Mesh(this.geo(),machMetal());m.castShadow=m.receiveShadow=true;m.userData.own=1;g.add(m);const k=new THREE.Mesh(this.ink(),supInk(w));k.userData.ink=1;k.userData.own=1;k.castShadow=false;k.raycast=()=>{};g.add(k);return m;}}
var BELT_C={};const BW0={o:[0,0,0],x:[1,0,0],y:[0,1,0],z:[0,0,1]};
const BC={d:0x2c2e33,g:0x4b4f57,r:0x737983,l:0xb4bac3,s:0x8f969f,k:0x1c1d21,h:0xf0b62a,w:0xe9edf2};
/* the frame of the belt at s metres */
function beltFrame(l,s,flat){const a=laneAt(l,s,{}),h=Math.hypot(a.tx,a.tz)||1,x=[a.tz/h,0,-a.tx/h],z=flat?[a.tx/h,0,a.tz/h]:[a.tx,a.ty,a.tz],y=flat?[0,1,0]:[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];return{o:[a.x,a.y,a.z],x,y,z};}
/* the rubber: cleats and arrows, running (one picture per speed) */
var BELT_M={};
function beltRubber(type){const k=BELT_T[type]?type:'fbelt';if(BELT_M[k])return BELT_M[k];const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d'),col='#'+new THREE.Color(BELT_T[k].c).getHexString();
  x.fillStyle='#313238';x.fillRect(0,0,256,512);let sd=5;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;for(let i=0;i<900;i++){x.fillStyle=rnd()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.10)';x.fillRect(rnd()*256,rnd()*512,2+rnd()*3,8+rnd()*26);}
  /* the weave: short threads, over and under */for(let y=0;y<512;y+=8)for(let i=0;i<256;i+=8){const o=((i+y)>>3)&1;x.fillStyle=o?'rgba(255,255,255,.075)':'rgba(0,0,0,.16)';if(o)x.fillRect(i+1,y+2,7,4);else x.fillRect(i+2,y+1,4,7);}
  /* ribs across */for(let y=0;y<512;y+=64){x.fillStyle='#1b1c20';x.fillRect(0,y+26,256,14);x.fillStyle='#4d4f58';x.fillRect(0,y+22,256,5);x.fillStyle='#24252a';x.fillRect(0,y+19,256,3);}
  /* arrows */for(const y of[0,256]){x.fillStyle=col;x.beginPath();x.moveTo(62,y+196);x.lineTo(128,y+130);x.lineTo(194,y+196);x.lineTo(194,y+226);x.lineTo(128,y+160);x.lineTo(62,y+226);x.closePath();x.fill();x.strokeStyle='rgba(0,0,0,.55)';x.lineWidth=5;x.stroke();x.fillStyle='rgba(255,255,255,.16)';x.beginPath();x.moveTo(62,y+196);x.lineTo(128,y+130);x.lineTo(194,y+196);x.lineTo(194,y+202);x.lineTo(128,y+137);x.lineTo(62,y+202);x.fill();
    /* a little worn */for(let i=0;i<40;i++){x.fillStyle='rgba(49,50,56,.55)';x.fillRect(66+rnd()*124,y+140+rnd()*80,3+rnd()*5,2+rnd()*3);}}
  /* the edges, sewn */x.fillStyle='#17181b';x.fillRect(0,0,14,512);x.fillRect(242,0,14,512);x.fillStyle='#8d8f98';for(let y=4;y<512;y+=16){x.fillRect(18,y,3,9);x.fillRect(235,y,3,9);}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return BELT_M[k]=new THREE.MeshStandardMaterial({map:t,roughness:.82,metalness:0,side:THREE.DoubleSide});}
const BELT_REP=.9;/* metres one picture covers */
function beltStrip(l,w=.23,dy=0,s0=0,s1=l.L){const P=[],U=[],N=[],I=[],K=beltKeys(l,s0,s1);K.forEach((s,i)=>{const F=beltFrame(l,s);for(const e of[-1,1]){P.push(F.o[0]+F.x[0]*w*e+F.y[0]*dy,F.o[1]+F.y[1]*dy,F.o[2]+F.x[2]*w*e+F.y[2]*dy);N.push(...F.y);U.push(e<0?1:0,s/BELT_REP);}if(i){const b=i*2-2;I.push(b,b+2,b+1,b+1,b+2,b+3);}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g;}
/* at an end that leads nowhere the rubber goes round its drum: d 1 at the far end, -1 at the start */
function beltWrap(l,d,w=.23){const F=beltFrame(l,d>0?l.L-.05:.05),r=.046,P=[],U=[],N=[],I=[],s0=(d>0?l.L-.05:.05)/BELT_REP;for(let i=0;i<=8;i++){const a=i/8*Math.PI*.98,z=Math.sin(a)*r*d,y=Math.cos(a)*r-r;for(const e of[-1,1]){for(let k=0;k<3;k++){P.push(F.o[k]+F.x[k]*w*e+F.y[k]*y+F.z[k]*z);N.push(F.y[k]*Math.cos(a)+F.z[k]*Math.sin(a)*d);}U.push(e<0?1:0,s0+d*a*r/BELT_REP);}if(i){const b=i*2-2;if(d>0)I.push(b,b+2,b+1,b+1,b+2,b+3);else I.push(b,b+1,b+2,b+1,b+3,b+2);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g;}
/* ... and has a stop: a striped plate between the rails, so nothing falls off. z: how far from the end */
function beltStop(G,l,c){const F=beltFrame(l,l.L-.022);G.box(F,.500,.058,.020,BC.g,0,.052,0);for(let i=0;i<7;i++)G.box(F,.056,.034,.006,i%2?BC.k:BC.h,-.204+i*.068,.054,-.012,0);for(const s of[-1,1]){G.box(F,.070,.090,.050,c,s*.270,.046,-.004);G.cyl(F,.012,.014,0xff5a4a,s*.270,.098,-.004,'y',9,0);}}
/* where along it a new ring of points is needed: only where the way changes */
function beltKeys(l,s0=0,s1=l.L){const K=[s0];let q=laneAt(l,s0,{});for(let i=1;i<l.p.length-1;i++){const s=l.c[i];if(s<=s0+.01||s>=s1-.01)continue;const a=laneAt(l,s,{});if(a.tx*q.tx+a.ty*q.ty+a.tz*q.tz<.9985){const b=l.c[i-1];if(b>K[K.length-1]+.05)K.push(b);K.push(s);q=a;}}K.push(s1);return K;}
/* rails, swept along: [x0, y0, x1, y1, colour] seen from the end, right side; y from the rubber */
const BELT_RAIL=c=>[[.292,-.088,.292,-.046,BC.g],[.292,-.046,.296,-.042,BC.l],[.296,-.042,.296,-.006,c],[.296,-.006,.292,-.002,BC.l],[.292,-.002,.292,.034,BC.g],[.292,.034,.302,.044,BC.l],[.302,.044,.302,.056,BC.l],[.302,.056,.296,.062,BC.w],[.296,.062,.242,.062,BC.l],[.242,.062,.236,.056,BC.w],[.236,.056,.236,-.012,BC.s],[.236,-.012,.236,-.088,BC.d],[.236,-.088,.292,-.088,BC.d]];
function beltRails(G,l,c,s0=0,s1=l.L){const K=beltKeys(l,s0,s1).map(s=>beltFrame(l,s)),R=BELT_RAIL(c);for(const side of[1,-1])for(const[x0,y0,x1,y1,q]of R){const C=G.col(q),L=Math.hypot(x1-x0,y1-y0),nx=(y1-y0)/L*side,ny=-(x1-x0)/L;let pa,pb;K.forEach((F,i)=>{const a=G.v(F,x0*side,y0,0,nx,ny,0,C),b=G.v(F,x1*side,y1,0,nx,ny,0,C);if(i){if(side>0)G.quad(pa,pb,b,a,1);else G.quad(pa,a,b,pb,1);}pa=a;pb=b;});
    }for(const side of[1,-1])for(const[F,z]of[[K[0],-1],[K[K.length-1],1]]){const C=G.col(BC.r),m=[[.236,-.088],[.292,-.088],[.302,.056],[.236,.062]].map(([x,y])=>G.v(F,x*side,y,0,0,0,z,C));if(side*z>0)G.quad(m[0],m[1],m[2],m[3],1);else G.quad(m[0],m[3],m[2],m[1],1);}
  /* the way back underneath */const C=G.col(BC.k);let pa,pb;K.forEach((F,i)=>{const a=G.v(F,-.225,-.078,0,0,-1,0,C),b=G.v(F,.225,-.078,0,0,-1,0,C);if(i)G.i.push(pa,pb,b,pa,b,a);pa=a;pb=b;});}
/* the little things along it */
function beltTrim(G,l,c,o={}){const L=l.L,n=Math.max(1,Math.round(L/.667));
  for(let i=0;i<Math.max(2,Math.round(L/.222));i++){const s=(i+.5)*L/Math.max(2,Math.round(L/.222)),F=beltFrame(l,s);for(const e of[-1,1])G.cyl(F,.0105,.010,BC.w,e*.296,.018,0,'x',6,0);}
  for(let i=0;i<n;i++){const F=beltFrame(l,(i+.5)*L/n);for(const e of[-1,1]){G.chev(F,e*.2975,-.024,-.03,.55,BC.w);G.chev(F,e*.2975,-.024,.03,.55,BC.w);}}
  /* drums at the ends, idlers between */for(const s of[.05,L-.05]){const F=beltFrame(l,s);G.cyl(F,.042,.468,BC.l,0,-.044,0,'x',14,0);for(const e of[-1,1]){G.cyl(F,.030,.020,BC.d,e*.302,-.044,0,'x',10,1);G.cyl(F,.012,.012,BC.h,e*.316,-.044,0,'x',8,0);}}
  for(let i=1;i<n*2;i++){const F=beltFrame(l,i*L/(n*2));G.cyl(F,.026,.46,BC.s,0,-.040,0,'x',8,0);}
  /* the motor that turns it, hung on one side */if(L>1.25&&!o.lite){const F=beltFrame(l,Math.min(.62,L*.3)),x=.362;G.box(F,.10,.095,.20,c,x,-.055,0);G.box(F,.030,.115,.055,BC.d,.322,-.05,0);for(let i=0;i<5;i++)G.box(F,.108,.103,.008,BC.d,x,-.055,-.075+i*.030,0);G.cyl(F,.046,.030,BC.d,x,-.055,.112,'z',12);G.cyl(F,.034,.008,BC.l,x,-.055,.129,'z',10,0);G.box(F,.050,.026,.060,BC.l,x,.004,-.03);G.cyl(F,.010,.010,0x7dff7a,x,.020,-.03,'y',8,0);}}
/* legs down to the floor: under(x, z) = how high the floor is there, or null where something else is in the way */
const beltLegSpots=(l,every=1.34)=>{const L=l.L,n=Math.max(1,Math.ceil((L-.3)/every));return n===1&&L<1?[L/2]:[...Array(n+1)].map((_,i)=>.30+(L-.60)*i/n);};
function beltLegs(G,l,under,every=1.34){const S=beltLegSpots(l,every);
  for(const s of S){const F=beltFrame(l,s,1),q=beltFrame(l,s),y=F.o[1]-.088-Math.abs(q.z[1])*.02,fl=under(F.o[0],F.o[2],F.o[1]);if(fl==null)continue;const h=y-fl;if(h<.05)continue;const at=(x,yy,z=0)=>[F.o[0]+F.x[0]*x+F.z[0]*z,yy,F.o[2]+F.x[2]*x+F.z[2]*z],X=h>1?.235:.262,B={o:[F.o[0],0,F.o[2]],x:F.x,y:[0,1,0],z:F.z};
    for(const e of[-1,1]){G.box(B,.046,h,.046,BC.g,e*X,fl+h/2,0);G.box(B,.070,.030,.070,BC.r,e*X,fl+h-.015,0);G.box(B,.115,.016,.115,BC.r,e*X,fl+.008,0);G.box(B,.076,.030,.076,BC.d,e*X,fl+.030,0);for(const u of[-1,1])G.cyl(B,.009,.012,BC.w,e*X+u*.042,fl+.020,u*.042,'y',6,0);
      if(h>.12)G.box(B,.050,.026,.050,BC.h,e*X,fl+Math.min(h*.5,.62),0,0);}
    G.box(B,2*X,.040,.034,BC.r,0,fl+h-.050,0);if(h>.5)for(let y0=fl+.10;y0<fl+h-.30;y0+=.86){const y1=Math.min(fl+h-.08,y0+.80);G.bar(at(-X,y0,.012),at(X,y1,.012),.020,.026,BC.s,0);G.bar(at(X,y0,-.012),at(-X,y1,-.012),.020,.026,BC.s,0);if(y1<fl+h-.2)G.box(B,2*X,.030,.026,BC.r,0,y1+.03,0);}}}
/* where it goes through a wall: a black-and-yellow frame on both sides, with rubber flaps */
function beltHatch(G,F,ang=0){const c=Math.cos(ang),s=Math.sin(ang),B={o:F.o,x:[F.x[0]*c+F.z[0]*s,0,F.x[2]*c+F.z[2]*s],y:[0,1,0],z:[F.z[0]*c-F.x[0]*s,0,F.z[2]*c-F.x[2]*s]},w=.72,h=.62,y=.21,d=.40;/* the hole */G.box(B,w-.10,h-.10,d-.03,0x101114,0,y,0,0);
  for(const e of[-1,1])for(const[ww,hh,x,yy]of[[w,.06,0,y+h/2],[w,.06,0,y-h/2],[.06,h,-w/2,y],[.06,h,w/2,y]])G.box(B,ww+(ww===w?.06:0),hh,.045,BC.r,x,yy,e*d/2);
  for(const e of[-1,1]){for(let i=0;i<6;i++)G.box(B,.050,.030,.006,i%2?BC.k:BC.h,-.275+i*.11,y+h/2,e*(d/2+.025),0);for(let i=0;i<7;i++)G.box(B,.076,.235+.02*Math.sin(i*2.3),.010,i%2?0x3a3c43:0x2f3137,-.255+i*.085,y+.155,e*(d/2-.02),0);for(const a of[-1,1])for(const b of[-1,1])G.cyl(B,.013,.012,BC.w,a*w/2,y+b*h/2,e*(d/2+.026),'z',6,0);}}
/* where it runs into the side of another belt: a little steel slide over the edge */
function beltLip(G,l,c){const F=beltFrame(l,l.L,1),B={o:F.o,x:F.x,y:[0,1,0],z:F.z},P=[[-.03,.004],[.012,.034],[.035,.068],[.096,.070],[.128,.040],[.150,.014]],q=G.col(BC.l),q2=G.col(BC.r);
  for(let i=0;i+1<P.length;i++){const[a,b]=P[i],[e,d]=P[i+1],L=Math.hypot(e-a,d-b),ny=(e-a)/L,nz=-(d-b)/L;G.quad(G.v(B,-.215,b,a,0,ny,nz,q),G.v(B,-.215,d,e,0,ny,nz,q),G.v(B,.215,d,e,0,ny,nz,q),G.v(B,.215,b,a,0,ny,nz,q),1);G.quad(G.v(B,.215,b-.010,a,0,-ny,-nz,q2),G.v(B,.215,d-.010,e,0,-ny,-nz,q2),G.v(B,-.215,d-.010,e,0,-ny,-nz,q2),G.v(B,-.215,b-.010,a,0,-ny,-nz,q2));}
  for(const s of[-1,1]){G.box(B,.016,.060,.19,c,s*.222,.062,.060);G.box(B,.030,.10,.05,BC.g,s*.236,.030,-.012);}}
/* the whole thing, into group g. ctx: {under, walls: [[s, angle]...]} from beltCtx when it stands on a lot */
var BLTC=new Map();/* shapes already drawn, by what they look like: undo, moving and pasting take them from here */
function beltRunModel(g,rec,ctx){const key=rec.type+JSON.stringify(beltDef(rec))+'|'+beltBase(rec)+(rec.dn?'d':'')+(rec.el&&!rec.path?'e':'')+'|'+(ctx?ctx.sig:'-');let c=BLTC.get(key);if(!c){const q=new THREE.Group();beltRunDraw(q,rec,ctx);c=q.children.slice();for(const m of c)m.userData.own=0;if(BLTC.size>700){const[k0,c0]=BLTC.entries().next().value;for(const m of c0)m.geometry.dispose();BLTC.delete(k0);}}else BLTC.delete(key);BLTC.set(key,c);
  for(const m of c){const n=new THREE.Mesh(m.geometry,m.material);n.castShadow=m.castShadow;n.receiveShadow=m.receiveShadow;if(m.userData.ink){n.userData.ink=1;n.raycast=m.raycast;}g.add(n);}}
function beltRunDraw(g,rec,ctx){const S=beltShape(rec),l=S.lane;if(!l||!(l.L>.05))return;const T=BELT_T[rec.type]||BELT_T.fbelt,G=new BeltGeo();beltRails(G,l,T.c);beltTrim(G,l,T.c);if(!(rec.el&&!rec.path))beltLegs(G,l,ctx?.under||(()=>0));for(const[s,a]of ctx?.walls||[])beltHatch(G,beltFrame(l,s,1),a);if(ctx?.lip)beltLip(G,l,T.c);const fa=ctx?.free?.[0],fb=ctx?.free?.[1];if(fb)beltStop(G,l,T.c);
  G.into(g);const m=new THREE.Mesh(fa||fb?mergeGeometries([beltStrip(l,.23,0,fa?.05:0,fb?l.L-.05:l.L),...(fa?[beltWrap(l,-1)]:[]),...(fb?[beltWrap(l,1)]:[])]):beltStrip(l),beltRubber(rec.type));m.receiveShadow=true;m.userData.own=1;g.add(m);}
