/* ---------- the spiral stairs: one thing (item 'spiral'), its looks chosen in its popup ----------
   Styles: sps(id, name, price, {rows: [[key in rec, label, finishes, the usual one]...], need: world to have been to, ink}, mats(sel) → {slot: material}, build(K)).
   A stair in state.items: st style, w 1 (climbs with the pole on your left) or -1, en where you get on (0 opposite the way off, 1 beside it, 2 on the same side) and its finishes. The way off is always its
   local -z edge (rot turns it): the landing ends straight on the tile's edge, as high as the floor there (wstH), whatever the storey or the level of its own tile.
   wstPlan(H, en) is the one set of numbers for all of it: the model, the steps under your feet (wstTops), what's solid (wstPen), the smooth walk (wstWalk, wstStep).
   Angles: r metres out from the pole at angle a (0 = +x, 90 degrees = -z, the way off), growing the way you climb: the first step covers a0-90..a0 (its straight front on the tile's edge), the treads run
   from a0 to a1 (= 45 degrees, some turns on), the landing a1..a1+90. A stair that climbs the other way is the mirror image (x).
   Shapes are made once per style, plan and side (WST_PROTO) with slots for materials, so another finish costs nothing. K.F is the stair, K.T what stands on the storey above (the ring of floor round the opening and its
   railing): seen only with that storey, and only there when it has floors round it. A plain copy (K.lo) is drawn from far and is what the mouse hits. */
var WSTS=[],WST_BY={},WST_PROTO=new Map(),WST_PL=new Map(),WST_FIN={},WST_M=new Map(),WST_LAST={};
/* how far out things are: treads, the stair's rail, the opening upstairs, the railing round it */
var WST_R={tr:.81,rail:.785,open:.84,ring:.868,RH:.86,GH:.96,nose:.026};
const WST_D=Math.PI/180;
/* ---- the numbers ---- */
function wstPlan(H,en){const key=H.toFixed(3)+'|'+en;let p=WST_PL.get(key);if(p!==undefined)return p;p=null;let best=1e9;const a0=[-45,45,135][en],S0=[90,0,270][en];
  for(let m=0;m<4;m++)for(let n=Math.max(3,Math.ceil(H/.252));n<=Math.floor(H/.14+1e-6);n++){const S=S0+360*m,N=n-2,d=S/N,h=H/n;if(!S||N<1||d<20||d>50)continue;
    const q={H,en,n,N,h,S:S*WST_D,d:d*WST_D,a0:a0*WST_D,a1:(a0+S)*WST_D,am:(a0-45)*WST_D};
    /* room for your head under the turn above, from where you step on */let ok=true;for(let a=a0-45;ok&&a<=a0+S+45;a+=3)for(let b=a+360;b<=a0+S+90;b+=360)if(wstY(q,b*WST_D)-.09-wstY(q,a*WST_D)<1.8){ok=false;break;}
    if(!ok)continue;const w=Math.abs(h-.21)*40+Math.abs(d-30)/10+m*.2;if(w<best){best=w;p=q;}}
  WST_PL.set(key,p);return p;}
/* how high the step at angle a is; the line over the fronts of the treads */
const wstY=(p,a)=>a<p.a0-1e-6?p.h:a<p.a1-1e-6?(Math.floor((a-p.a0)/p.d+1e-6)+2)*p.h:p.H;
const wstLine=(p,a)=>p.h*((a-p.a0)/p.d+2);
/* from its own floor to the floor above */
function wstH(rec){return rec&&rec.lot&&rec.i!=null&&LF.has(rec.lot)?((rec.l||0)+1)*WALL_H+.04-lotY({...rec,type:'spiral'}):WALL_H;}
/* where you can get on: what was chosen if it goes, else the nearest that does */
function wstEn(H,en){for(const e of[en,1,0,2])if(e!=null&&wstPlan(H,e))return e;return 0;}
function wstPlanOf(rec){const H=wstH(rec);return wstPlan(H,wstEn(H,rec&&rec.en))||wstPlan(WALL_H,1);}
const wstStyle=rec=>WST_BY[rec&&rec.st]||WSTS[0];
function wstSel(S,rec){const s={};for(const[k,,L,d]of S.rows)s[k]=rec&&L.includes(rec[k])?rec[k]:d;return s;}
/* a finish by its id: the doors' (12w4), or one of the stairs' own: WST_FIN[id] = {name, css, mat()} */
const wstMat=id=>{const f=WST_FIN[id];if(!f)return finMat(id);let m=WST_M.get(id);if(!m){m=f.mat();m.name='sp_'+id;WST_M.set(id,m);}return m;};
const wstName=id=>(WST_FIN[id]||DFIN[id]||{}).name||id,wstPic=id=>WST_FIN[id]?WST_FIN[id].css:finPic(id);

/* ---- shapes ---- */
var WSK=null;{
const PI=Math.PI,TAU=PI*2,V=(x,y,z=0)=>new THREE.Vector3(x,y,z),P=(r,a,y=0)=>V(r*Math.cos(a),y,-r*Math.sin(a));
const geo=(p,n,u,I)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(I);g.userData.uvok=1;return g;};
/* a flat piece seen from above: outline [[x, y away]...] anticlockwise, top at 0, th thick. o.e[k]: the edge from point k to k+1: 0 sharp, 1 a fine chamfer (b), 2 a half round nosing, 3 rounded on top only.
   o.g: the way its grain runs (angle), o.uv: metres a picture covers */
const slab=(pts,th,o={})=>{const n=pts.length,L=o.lo?2:o.L||6,ed=o.e||[],b=Math.min(o.b??.003,th*.3),r=Math.min(th/2,o.r??th/2),g=o.g||0,[su,sv]=o.uv||[.6,1.8],[ou,ov]=o.off||[0,0],gx=Math.cos(g),gy=Math.sin(g),
   D=pts.map((q,k)=>{const w=pts[(k+1)%n],l=Math.hypot(w[0]-q[0],w[1]-q[1])||1e-9;return[(w[1]-q[1])/l,-(w[0]-q[0])/l];}),ty=k=>ed[k]??(o.k??1),
   LV=[...Array(L)].map((_,j)=>{const f=PI/2-PI*j/(L-1);return{y:-th*(1-Math.sin(f))/2,o:1-Math.cos(f),c:Math.cos(f),s:Math.sin(f)};}),
   off=(k,j)=>{const t=ty(k);if(o.lo||!t)return 0;const e=j===0||j===L-1;return t===2?-r*LV[j].o:t===3&&j<L/2?-r*LV[j].o:e?-b:0;},
   nrm=(k,j)=>{const t=ty(k);if(o.lo||!t)return[1,0];if(t===2||(t===3&&j<L/2))return[LV[j].c,LV[j].s];return j===0?[0,1]:j===L-1?[0,-1]:[1,0];},
   cor=(k,j)=>{const a=(k-1+n)%n,n1=D[a],n2=D[k],o1=off(a,j),o2=off(k,j),det=n1[0]*n2[1]-n1[1]*n2[0],q=pts[k];if(Math.abs(det)<.12){const w=(o1+o2)/2/(1+n1[0]*n2[0]+n1[1]*n2[1]);return[q[0]+(n1[0]+n2[0])*w,q[1]+(n1[1]+n2[1])*w];}return[q[0]+(o1*n2[1]-o2*n1[1])/det,q[1]+(n1[0]*o2-n2[0]*o1)/det];},
   p=[],nn=[],uv=[],I=[],C=[...Array(L)].map((_,j)=>pts.map((_,k)=>cor(k,j))),
   sm=(a,c)=>D[a][0]*D[c][0]+D[a][1]*D[c][1]>.86&&ty(a)===ty(c)?(()=>{const x=D[a][0]+D[c][0],y=D[a][1]+D[c][1],l=Math.hypot(x,y);return[x/l,y/l];})():null;
  for(let k=0;k<n;k++){const k1=(k+1)%n,na=sm((k-1+n)%n,k)||D[k],nb=sm(k,k1)||D[k],c1=D[k][0]*-gy+D[k][1]*gx,c2=D[k][0]*gx+D[k][1]*gy,b0=p.length/3;if(Math.hypot(pts[k1][0]-pts[k][0],pts[k1][1]-pts[k][1])<1e-6)continue;let s=0;
    for(let j=0;j<L;j++){if(j)s+=Math.hypot(LV[j].y-LV[j-1].y,off(k,j)-off(k,j-1));const[c,w]=nrm(k,j);for(const[q,N]of[[C[j][k],na],[C[j][k1],nb]]){p.push(q[0],LV[j].y,-q[1]);nn.push(N[0]*c,w,-N[1]*c);const z=q===C[j][k]?pts[k]:pts[k1];uv.push((z[0]*-gy+z[1]*gx+s*c1)/su+ou,(z[0]*gx+z[1]*gy+s*c2)/sv+ov);}}
    for(let j=0;j<L-1;j++){const a=b0+j*2;I.push(a+2,a+3,a+1,a+2,a+1,a);}}
  for(const[j,s]of[[0,1],[L-1,-1]]){if(s<0&&o.nobot)continue;const c=C[j].map(q=>new THREE.Vector2(q[0],q[1])),b0=p.length/3,ar=THREE.ShapeUtils.area(c);for(const q of C[j]){p.push(q[0],LV[j].y,-q[1]);nn.push(0,s,0);uv.push((q[0]*-gy+q[1]*gx)/su+ou,(q[0]*gx+q[1]*gy)/sv+ov);}
    for(const[a,b1,c1]of THREE.ShapeUtils.triangulateShape(c,[])){const w=(c[b1].x-c[a].x)*(c[c1].y-c[a].y)-(c[b1].y-c[a].y)*(c[c1].x-c[a].x);if(Math.abs(w)<1e-12)continue;if((w>0)===(s>0))I.push(b0+a,b0+b1,b0+c1);else I.push(b0+a,b0+c1,b0+b1);}}
  return geo(p,nn,uv,I);};
/* a bar, a moulding or a rail along a line of points: prof [[out, up]...] anticlockwise as you look along it (out = to the right; on a climb that's away from the pole). o.c: closed line, o.open: the profile isn't
   closed, o.up: the profile stays upright (else it leans with the slope), o.cap 0: open ends, o.sm: how alike two sides must point to shade as one curve */
const sweep=(L,prof,o={})=>{const n=L.length,cl=!!o.c,sg=cl?n:n-1,m=prof.length,ms=o.open?m-1:m,Y=V(0,1,0),d=[],[su,sv]=o.uv||[.6,1.8],[ou,ov]=o.off||[0,0],cs=o.cs??.82,p=[],nn=[],uv=[],I=[];
  for(let k=0;k<sg;k++)d.push(L[(k+1)%n].clone().sub(L[k]).normalize());let last=V(1,0,0);
  const frame=t=>{const R=V(-t.z,0,t.x);if(R.lengthSq()<1e-4)R.copy(last);R.normalize();last=R;return{R,U:o.up?Y:V().crossVectors(R,t).normalize()};};
  /* the profile's sides, soft bends in it shaded round */
  const E=[];for(let i=0;i<ms;i++){const a=prof[i],b=prof[(i+1)%m],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-9;E.push([(b[1]-a[1])/l,-(b[0]-a[0])/l,l]);}
  const sm=(i,j)=>{if(j<0||j>=ms){if(o.open)return E[i];j=(j+ms)%ms;}const a=E[i],b=E[j];if(a[0]*b[0]+a[1]*b[1]<(o.sm??.5))return a;const l=Math.hypot(a[0]+b[0],a[1]+b[1]);return[(a[0]+b[0])/l,(a[1]+b[1])/l];};
  const PV=[];let ac=0;for(let i=0;i<ms;i++){PV.push([prof[i],sm(i,i-1),ac],[prof[(i+1)%m],sm(i,i+1),ac+=E[i][2]]);}
  const ring=(k,F,M,run)=>{const b=p.length/3,q=L[k];for(const[c,N,s]of PV){p.push(q.x+M.x*c[0]+F.U.x*c[1],q.y+M.y*c[0]+F.U.y*c[1],q.z+M.z*c[0]+F.U.z*c[1]);nn.push(F.R.x*N[0]+F.U.x*N[1],F.R.y*N[0]+F.U.y*N[1],F.R.z*N[0]+F.U.z*N[1]);uv.push(s/su+ou,run/sv+ov);}return b;};
  const FR=d.map(frame),A=[],B=[];let run=0;const R=[0];for(let k=0;k<sg;k++)R.push(run+=L[k].distanceTo(L[(k+1)%n]));
  for(let k=0;k<n;k++){const i=k-1<0?(cl?sg-1:-1):k-1,j=k<sg?k:(cl?0:-1);if(i<0){A[k]=ring(k,FR[j],FR[j].R,0);continue;}if(j<0){B[k]=ring(k,FR[i],FR[i].R,R[k]);continue;}
    const dt=d[i].dot(d[j]);if(dt>cs){const F=frame(d[i].clone().add(d[j]).normalize());A[k]=ring(k,F,F.R,R[k]);B[k]=k===0?ring(k,F,F.R,R[sg]):A[k];}
    else{const M=FR[i].R.clone().add(FR[j].R).multiplyScalar(1/Math.max(.25,1+FR[i].R.dot(FR[j].R)));B[k]=ring(k,FR[i],M,R[k||sg]);A[k]=ring(k,FR[j],M,R[k]);}}
  for(let k=0;k<sg;k++){const a=A[k],b=B[(k+1)%n];for(let i=0;i<ms;i++){const x=i*2;I.push(a+x,b+x,a+x+1,a+x+1,b+x,b+x+1);}}
  if(!cl&&!o.open&&o.cap!==0){const T=THREE.ShapeUtils.triangulateShape(prof.map(q=>new THREE.Vector2(...q)),[]);for(const[k,F,t,s]of[[0,FR[0],d[0],-1],[n-1,FR[sg-1],d[sg-1],1]]){const b=p.length/3;for(const c of prof){p.push(L[k].x+F.R.x*c[0]+F.U.x*c[1],L[k].y+F.R.y*c[0]+F.U.y*c[1],L[k].z+F.R.z*c[0]+F.U.z*c[1]);nn.push(t.x*s,t.y*s,t.z*s);uv.push(c[0]/su+ou,c[1]/su+ov);}
    for(const[x,y,z]of T){const w=(prof[y][0]-prof[x][0])*(prof[z][1]-prof[x][1])-(prof[y][1]-prof[x][1])*(prof[z][0]-prof[x][0]);if((w>0)===(s<0))I.push(b+x,b+y,b+z);else I.push(b+x,b+z,b+y);}}}
  return geo(p,nn,uv,I);};
const circ=(r,s=10,ry=r,a0=0)=>[...Array(s)].map((_,k)=>[r*Math.cos(a0+k/s*TAU),ry*Math.sin(a0+k/s*TAU)]),rect=(x0,y0,x1,y1,b=0)=>b?[[x1,y0+b],[x1,y1-b],[x1-b,y1],[x0+b,y1],[x0,y1-b],[x0,y0+b],[x0+b,y0],[x1-b,y0]]:[[x1,y0],[x1,y1],[x0,y1],[x0,y0]];
/* a band that follows the curve, r0 to r1, S = [[angle, bottom, top]...] (two with one angle = a step in it) */
const band=(S,r0,r1,o={})=>{const p=[],n=[],u=[],I=[],[su,sv]=o.uv||[.6,1.8],q=(A,N,U)=>{const b=p.length/3;for(let i=0;i<4;i++){p.push(A[i].x,A[i].y,A[i].z);n.push(N[i].x,N[i].y,N[i].z);u.push(...U[i]);}I.push(b,b+1,b+2,b,b+2,b+3);},dr=a=>V(Math.cos(a),0,-Math.sin(a));
  for(let k=0;k+1<S.length;k++){const[a,b0,t0]=S[k],[c,b1,t1]=S[k+1],A=dr(a),C=dr(c),run=(a*r1)/sv,rn=(c*r1)/sv;if(c-a>1e-6){const ia=A.clone().negate(),ic=C.clone().negate();
      q([P(r1,a,b0),P(r1,c,b1),P(r1,c,t1),P(r1,a,t0)],[A,C,C,A],[[0,run],[0,rn],[(t1-b1)/su,rn],[(t0-b0)/su,run]]);if(!o.out)q([P(r0,c,b1),P(r0,a,b0),P(r0,a,t0),P(r0,c,t1)],[ic,ia,ia,ic],[[.5,rn],[.5,run],[.5+(t0-b0)/su,run],[.5+(t1-b1)/su,rn]]);}
    for(const[y0,y1,s]of[[t0,t1,1],[b0,b1,-1]]){if(c-a<1e-6&&Math.abs(y1-y0)<1e-6)continue;const e=P(r1,a,y0),f=P(r1,c,y1),g=P(r0,c,y1),h=P(r0,a,y0),N=f.clone().sub(e).cross(h.clone().sub(e)).normalize().multiplyScalar(s),W=(r1-r0)/su,X=[[W,run],[W,rn],[0,rn],[0,run]];s>0?q([e,f,g,h],[N,N,N,N],X):q([h,g,f,e],[N,N,N,N],X.slice().reverse());}}
  for(const[k,s]of[[0,-1],[S.length-1,1]]){const[a,b,t]=S[k],N=V(-Math.sin(a),0,-Math.cos(a)).multiplyScalar(s),A=[P(r0,a,b),P(r1,a,b),P(r1,a,t),P(r0,a,t)],U=[[0,0],[(r1-r0)/su,0],[(r1-r0)/su,(t-b)/sv],[0,(t-b)/sv]];s<0?q(A,[N,N,N,N],U):q(A.reverse(),[N,N,N,N],U.reverse());}
  return geo(p,n,u,I);};
/* a smooth twisted surface from r0 to r1 at height y(a), seen from below (the underside of a closed stair) */
const under=(r0,r1,a0,a1,y,n,o={})=>{const p=[],N=[],u=[],I=[],m=2,[su,sv]=o.uv||[.6,1.8];for(let k=0;k<=n;k++){const a=a0+(a1-a0)*k/n,dy=(y(a+.01)-y(a-.01))/.02;for(let i=0;i<=m;i++){const r=r0+(r1-r0)*i/m,q=P(r,a,y(a));p.push(q.x,q.y,q.z);/* down */const t=V(-Math.sin(a)*r,dy,-Math.cos(a)*r).normalize(),e=V(Math.cos(a),0,-Math.sin(a)),w=t.cross(e);if(w.y>0)w.negate();N.push(w.x,w.y,w.z);u.push(r/su,a*.6/sv);}}
  for(let k=0;k<n;k++)for(let i=0;i<m;i++){const a=k*(m+1)+i,b=a+1,c=a+m+1,d=c+1;I.push(a,c,b,b,c,d);}const g=geo(p,N,u,I);/* the winding that faces down */const A=V(...p.slice(0,3)),B=V(...p.slice((m+1)*3,(m+1)*3+3)),C=V(...p.slice(3,6));if(B.sub(A).cross(C.sub(A)).y>0){const X=g.index.array;for(let i=0;i<X.length;i+=3){const t=X[i];X[i]=X[i+1];X[i+1]=t;}}return g;};
/* points on the climb, r out, y(a) up */
const helix=(r,a0,a1,y,n)=>[...Array(n+1)].map((_,k)=>{const a=a0+(a1-a0)*k/n;return P(typeof r==='function'?r(a):r,a,y(a));});
WSK={V,P,geo,slab,sweep,circ,rect,band,under,helix};

/* ---- the kit a stair is drawn with ---- */
WSK.kit=(S,p,lo)=>{const K=DK({id:S.id,w:2,h:p.H},{fin:'oak',fr:'oak',hw:'steel',gl:'clear'},.1),slot={},frame2=K.sweep;Object.assign(K,WSK,{p,lo,S,T:new THREE.Group(),live:[],/* the doors' moulding round a flat outline */frame:frame2});
  K.s=new Proxy({},{get:(_,k)=>slot[k]||(slot[k]={name:'fin_'+k,slot:k,map:1})});const{h,d,N,a0,a1,H}=p,R=WST_R;
  K.lat=(L,n=lo?6:16)=>DK.LAT(L,n);K.cyl=(r,l,n=lo?6:16,r2=r)=>DK.CYL(r,l,n,r2);K.ball=(r,n=lo?6:14)=>new THREE.SphereGeometry(r,n,Math.ceil(n*.7));
  K.yT=i=>(i+1)*h;K.aT=i=>a0+(i-1)*d;/* tread i, 1..N */
  /* a wedge between angles a and b from ri to ro; its front e metres ahead of a, its back k past b. returns [points, edges]: t = [front, outside, back] */
  K.wedge=(a,b,ri,ro,o={})=>{const e=o.e??R.nose,k=o.k??0,m=lo?3:o.m||Math.max(3,Math.round((b-a)/.105)),t=o.t||[2,2,1],at=(r,x,s,w)=>{const c=Math.cos(x),q=Math.sin(x),l=Math.sqrt(Math.max(0,r*r-w*w));return[c*l+s*-q*w,q*l+s*c*w];},x0=a-Math.asin(e/ro),x1=b+Math.asin(k/ro),A=[at(ri,a,-1,e)],E=[t[0]];
    for(let i=0;i<=m;i++){const x=x0+(x1-x0)*i/m;A.push([ro*Math.cos(x),ro*Math.sin(x)]);E.push(i<m?t[1]:t[2]);}A.push(at(ri,b,1,k));E.push(0);return[A,E];};
  /* the first step: a wide one, its front straight along the edge of the tile (out = 1) with round corners. in: how much smaller all round (for a riser under its nosing) */
  K.first=(o={})=>{const q=o.in||0,c=(o.w??.86)-q,f=1-q,rr=Math.min(o.r??.15,c),m=lo?2:7,A=[],E=[],t=o.t??2,ri=o.ri??.03,put=(x,y,e)=>{const s=p.am;A.push([x*Math.cos(s)-y*Math.sin(s),x*Math.sin(s)+y*Math.cos(s)]);E.push(e);};put(ri,-ri,1);
    for(let i=0;i<=m;i++){const x=-PI/2+PI/2*i/m;put(f-rr+rr*Math.cos(x),-c+rr+rr*Math.sin(x),t);}for(let i=0;i<=m;i++){const x=PI/2*i/m;put(f-rr+rr*Math.cos(x),c-rr+rr*Math.sin(x),i<m?t:1);}put(ri,ri,0);return[A,E];};
  /* the last one: the landing, to both corners of the tile; its far edge is the tile's edge. Its front has the treads' nosing as far as the opening goes */
  K.last=(o={})=>{const e=o.e??R.nose,c=Math.SQRT1_2,ri=o.ri??.04,t=o.t||[2,1],ro=R.open-.004,l=Math.sqrt(ro*ro-e*e),l0=Math.sqrt(Math.max(1e-4,ri*ri-e*e));return[[[c*l0+c*e,c*l0-c*e],[c*l+c*e,c*l-c*e],[c*ro,c*ro],[1,1],[-1,1],[-ri*c,ri*c]],[t[0],0,0,0,t[1],0]];};
  K.slab=(g,A,y,th,m,o={})=>K.put(g,slab(A[0],th,{e:A[1],lo,off:[K.rnd(),K.rnd()],...o}),m,0,y,0);
  K.sw=(g,L,prof,m,o)=>K.put(g,sweep(L,prof,o),m);
  K.arc=(r,x0,x1,y,n)=>[...Array(n+1)].map((_,k)=>P(r,x0+(x1-x0)*k/n,y));
  /* where the stair's railing starts (on the first step) and stops (the post at the landing) */
  K.r0=a0-.17;K.r1=a1;K.rail=(a,q=0)=>wstLine(p,a)+R.RH+q;
  /* the rail's end below: from where the climb starts it goes on e further down, then bends straight down (rho round) to height y1. points, lowest first. K.fore(e): the place e metres before the climb starts */
  K.fore=(e,r=R.rail,y)=>{const a=K.r0,q=P(r,a),sl=h/d/r;return V(q.x+Math.sin(a)*e,y??K.rail(a)-sl*e,q.z+Math.cos(a)*e);};
  K.fall=(r,e,rho,y1,n=6,q=0)=>{const b=Math.atan(h/d/r),L=[],y0=K.rail(K.r0)-Math.tan(b)*e+q;for(let i=0;i<=n;i++){const f=b+(PI/2-b)*i/n;L.unshift(K.fore(e+rho*(Math.sin(f)-Math.sin(b)),r,y0-rho*(Math.cos(b)-Math.cos(f))));}const l=L[0];L.unshift(V(l.x,y1,l.z));return L;};
  K.steps=f=>{for(let i=1;i<=N;i++)f(i,K.aT(i),K.yT(i));};
  /* balusters: f(angle, foot, top) k to a tread; under rail height RH - q */
  K.bals=(k,f,q=.03)=>{for(let i=1;i<=N;i++)for(let j=0;j<k;j++){const a=K.aT(i)+d*(j+.5)/k;f(a,K.yT(i),K.rail(a)-q,j,i);}};
  /* upstairs: the ring runs from the far side of the landing round to where you come up. f(position, angle it faces, foot, top) */
  K.g0=3*PI/4;K.g1=9*PI/4;
  K.ringAt=(n,f,o={})=>{const x0=K.g0+(o.a??.075),x1=K.g1-(o.a??.075);for(let i=0;i<n;i++){const a=x0+(x1-x0)*(i+(o.c?0:.5))/(o.c?n-1:n);f(P(R.ring,a,H),a,i);}};
  /* across the landing's far side, from the pole to the ring: points s 0..1, a little in from its edge */
  K.side=(s,y=0,r0=.05)=>{const r=r0+(R.ring-r0)*s,a=K.g0,q=.030;return V(r*Math.cos(a)+q*Math.sin(a),H+y,-r*Math.sin(a)+q*Math.cos(a));};
  return K;};}
/* ---- parts the styles share ---- */
{const PI=Math.PI,TAU=PI*2,D=WST_D,{V,P,slab,sweep,circ,rect,band,under,helix}=WSK,R=WST_R;
/* part of a flat outline between two lines x = x0 and x1 in a frame turned by angle g (boards): keeps what each edge is like, the cuts get jt */
WSK.strip=(A,x0,x1,g=0,jt=1)=>{const c=Math.cos(g),s=Math.sin(g);let L=A[0].map((q,k)=>[q[0]*c+q[1]*s,-q[0]*s+q[1]*c,A[1][k]]);for(const[lim,sg]of[[x0,1],[x1,-1]]){const O=[];for(let k=0;k<L.length;k++){const a=L[k],b=L[(k+1)%L.length],ia=(a[0]-lim)*sg>=-1e-7,ib=(b[0]-lim)*sg>=-1e-7;if(ia)O.push(ib?a:[a[0],a[1],a[2]]);if(ia!==ib){const f=(lim-a[0])/(b[0]-a[0]),q=[lim,a[1]+(b[1]-a[1])*f];O.push([q[0],q[1],ia?jt:a[2]]);}}L=O;if(L.length<3)return null;}
  /* no doubled points */L=L.filter((q,k)=>{const b=L[(k+1)%L.length];return Math.hypot(q[0]-b[0],q[1]-b[1])>1e-4;});if(L.length<3)return null;return[L.map(q=>[q[0]*c-q[1]*s,q[0]*s+q[1]*c]),L.map(q=>q[2])];};
/* more of the kit: K is extended here for every stair */
const kit0=WSK.kit;WSK.kit=(S,p,lo)=>{const K=kit0(S,p,lo),{h,d,N,a0,a1,H}=p;
  /* points of an outline as a line at height y */K.line=(A,y,i0=0,i1=A[0].length)=>A[0].slice(i0,i1).map(q=>V(q[0],y,-q[1]));
  /* a box standing along a radius: r0..r1 out at angle a, y0..y1, t thick, its middle o past the radius */
  K.rad=(g,r0,r1,a,o,y0,y1,t,m,q={})=>{const r=(r0+r1)/2;return K.put(g,q.g||K.dBox(r1-r0,y1-y0,t,q.b??.003),m,r*Math.cos(a)-o*Math.sin(a),(y0+y1)/2,-r*Math.sin(a)-o*Math.cos(a),{ry:a,gr:q.gr||'h'});};
  /* a thing standing at r, a (its x axis out, its -z the way you climb) */K.at=(g,ge,m,r,a,y,o={})=>K.put(g,ge,m,r*Math.cos(a),y,-r*Math.sin(a),{ry:a,...o});
  /* ornament on the outside of a drum r round, at angle 0 (turn it into place with ry): points or shapes drawn flat, x along the climb, y up, z out. wrap: a scroll both ways from a point, [[length, how it bends]...] */
  K.cyP=(q,r)=>P(r+(q.z||0),q.x/r,q.y);K.rodC=(L,r,rn,rz,o={})=>DK.rod(L.map(q=>K.cyP(q,r)),rn,rz,{ref:V(1,0,0),s:5,n:14,...o});
  K.wrap=([x,y],a,E,r,rn,rz,n=14)=>E.map(([L,k],i)=>K.rodC(DK.curl(x,y,a+i*PI,L,k,undefined,24),r,u=>rn*(1-.38*u),u=>rz*(1-.25*u),{n}));
  K.wrapG=(g,r,x,y,rz=0,k=1)=>{const A=g.attributes.position,N=g.attributes.normal,c=Math.cos(rz),s2=Math.sin(rz);for(let i=0;i<A.count;i++){const u=A.getX(i)*k,w=A.getY(i)*k,q=P(r+A.getZ(i)*k,(x+u*c-w*s2)/r,y+u*s2+w*c),nx=N.getX(i)*c-N.getY(i)*s2,ny=N.getX(i)*s2+N.getY(i)*c,b=(x+u*c-w*s2)/r,nz=N.getZ(i);A.setXYZ(i,q.x,q.y,q.z);N.setXYZ(i,nz*Math.cos(b)-nx*Math.sin(b),ny,-nz*Math.sin(b)-nx*Math.cos(b));}return g;};
  /* one shape used for every step, turned into place; its grain starts somewhere else each time */
  K.flat=(A,th,o={})=>slab(A[0],th,{e:A[1],lo,...o});K.on=(g,ge,m,a,y=0,o={})=>{const q=K.put(g,ge,m,0,y,0,{ry:a,...o});q.userData.uo=[K.rnd(),K.rnd()];return q;};
  K.tube=(g,L,r,m,n=8,o)=>K.sw(g,L,circ(r,lo?4:n),m,o);
  /* the lines of the rails with their ends led into the post where you come up (r .822) and the one across the landing: the stair's, and the ring upstairs at height y (k points) */
  K.railL=(n,q=0,r=R.rail)=>[...helix(r,K.r0,K.r1-.085,a=>K.rail(a)+q,n),P(.822,a1,H+R.RH+q)];K.ringL=(y,k=56)=>[K.side(1,y),...K.arc(R.ring,K.g0+.09,K.g1-.085,H+y,k),P(.822,a1,H+y)];
  /* the underside of a closed stair, and it running on under the landing until it's lo below it */
  K.und=(q=.085,lo2=.24)=>a=>Math.min(H-lo2,h*((a-a0)/d+1)-q);
  /* boards on the landing, w wide */K.boards=(g,A,y,th,m,w=.25,o={})=>{const G=o.dir??0;for(let x=-1;x<1-1e-6;x+=w){const q=WSK.strip(A,x,x+w,G,1);if(q)K.slab(g,q,y,th,m,{g:G+PI/2,...o});}};
  return K;};
/* the plain copy every style has for far away: q = {tr, th, pole, r, top (how far the pole stands over the landing), rl, rw, rh, bal, bw, ris, cl (closed underneath)} */
WSK.plain=(K,q)=>{const{p,F,T:Q,s}=K,{N,h,d,H,a0,a1,am}=p,t=s[q.tr],rs=s[q.ris||q.tr],pr=rect(-q.rw/2,-q.rh/2,q.rw/2,q.rh/2),n=Math.round(p.S/.26);
  K.slab(F,K.first(),h,q.ris?.04:h,t,{g:am+PI/2});if(q.ris)K.slab(F,K.first({in:.03}),h-.04,h-.04,rs);
  K.steps((i,a,y)=>{K.slab(F,K.wedge(a,a+d,.05,R.tr),y,q.th,t,{g:a+d/2});if(q.ris)K.rad(F,.05,.79,a,.007,i*h,y-q.th,.014,rs);});
  K.slab(F,K.last(),H,q.th,t,{g:PI/2});if(q.cl){const y=K.und();K.put(F,under(.04,.79,a0,a1+.2,y,n),rs);K.slab(F,K.last({e:0}),H-q.th,h-q.th+.03,rs);const S=[];for(let i=1;i<=N;i++){const a=K.aT(i);S.push([a,y(a),K.yT(i)-q.th],[a+d,y(a+d),K.yT(i)-q.th]);}K.put(F,band(S,.775,.8),rs);}
  K.put(F,K.cyl(q.r,H+q.top,8),s[q.pole],0,(H+q.top)/2,0);
  K.sw(F,helix(R.rail,K.r0,K.r1,K.rail,n),pr,s[q.rl],{up:1});K.bals(q.bn||1,(a,y0,y1)=>K.at(F,K.dBox(q.bw,y1-y0,q.bw),s[q.bal],R.rail,a,(y0+y1)/2));K.at(F,K.dBox(q.bw*1.6,K.rail(K.r0)-h,q.bw*1.6),s[q.bal],R.rail,K.r0,(K.rail(K.r0)+h)/2);
  if(q.noring)return;K.sw(Q,K.arc(R.ring,K.g0,K.g1,H+R.GH,16),pr,s[q.rl],{up:1});K.sw(Q,[K.side(0,R.GH),K.side(1,R.GH)],pr,s[q.rl],{up:1});K.ringAt(12,(o,a)=>K.at(Q,K.dBox(q.bw,R.GH,q.bw),s[q.bal],R.ring,a,H+R.GH/2));for(const f of[.35,.68])K.put(Q,K.dBox(q.bw,R.GH,q.bw),s[q.bal],...K.side(f,R.GH/2).toArray());
  for(const a of[K.g0,K.g1])K.at(Q,K.dBox(q.bw*1.6,R.GH+.05,q.bw*1.6),s[q.bal],R.ring-.02,a,H+R.GH/2);K.sw(Q,K.arc(R.open,K.g0,K.g1,H,16),rect(-.022,-(q.fa||.1),.002,-.0004),rs,{up:1,sm:.9});};
}

/* ---- a stair in the world ---- */
/* everything drawn into g as one shape a slot (what doorBake does, 12w4, but straight into the arrays: a stair has hundreds of parts); w -1: its mirror image */
function wstBake(g,w){g.scale.x=w;g.updateMatrixWorld(true);const by=new Map(),NM=new THREE.Matrix3();
  /* how much of each slot there is, then straight into arrays of that size */
  g.traverse(o=>{if(!o.isMesh)return;const s=o.material.slot,G=o.geometry,n=G.attributes.position.count;let b=by.get(s);if(!b)by.set(s,b={L:[],n:0,m:0});b.L.push(o);b.n+=n;b.m+=G.index?G.index.count:n;});
  return[...by].map(([s,b])=>{const p=new Float32Array(b.n*3),q=new Float32Array(b.n*3),u=new Float32Array(b.n*2),I=b.n>65535?new Uint32Array(b.m):new Uint16Array(b.m);let k0=0,i0=0;
    for(const o of b.L){const G=o.geometry,P=G.attributes.position.array,N=G.attributes.normal.array,U=G.attributes.uv&&G.attributes.uv.array,X=G.index&&G.index.array,n=P.length/3,E=o.matrixWorld.elements,gr=o.userData.gr,own=U&&(gr==='u'||G.userData.uvok),[ou,ov]=o.userData.off||[0,0],[uo,vo]=o.userData.uo||[0,0],ax0=gr==='h'?0:gr==='z'?2:1,F=o.matrixWorld.determinant()<0,M=NM.getNormalMatrix(o.matrixWorld).elements,
       e0=E[0],e1=E[1],e2=E[2],e4=E[4],e5=E[5],e6=E[6],e8=E[8],e9=E[9],e10=E[10],e12=E[12],e13=E[13],e14=E[14],m0=M[0],m1=M[1],m2=M[2],m3=M[3],m4=M[4],m5=M[5],m6=M[6],m7=M[7],m8=M[8];
      for(let i=0,j=k0*3,t2=k0*2;i<n*3;i+=3,j+=3,t2+=2){const x=P[i],y=P[i+1],z=P[i+2],a=N[i],c=N[i+1],d=N[i+2];p[j]=e0*x+e4*y+e8*z+e12;p[j+1]=e1*x+e5*y+e9*z+e13;p[j+2]=e2*x+e6*y+e10*z+e14;
        const nx=m0*a+m3*c+m6*d,ny=m1*a+m4*c+m7*d,nz=m2*a+m5*c+m8*d,l=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);q[j]=nx*l;q[j+1]=ny*l;q[j+2]=nz*l;
        if(own){const v=i/3*2;u[t2]=U[v]+uo;u[t2+1]=U[v+1]+vo;}else{/* the grain runs along the piece itself, wherever it's turned */const ex=Math.abs(a),ey=Math.abs(c),ez=Math.abs(d),ax=ex>ey?(ex>ez?0:2):(ey>ez?1:2);let r,t;if(ax===ax0){r=ax===0?y:ax===1?z:x;t=(ax===0?z:ax===1?x:y)*.3;}else{const o3=3-ax-ax0;r=(o3===0?x:o3===1?y:z)+(ax===0?.11:d<0?.23:0);t=ax0===0?x:ax0===1?y:z;}u[t2]=r/.6+ou;u[t2+1]=t/1.8+ov;}}
      const m=X?X.length:n;if(F)for(let i=0;i<m;i+=3){I[i0+i]=k0+(X?X[i]:i);I[i0+i+1]=k0+(X?X[i+2]:i+2);I[i0+i+2]=k0+(X?X[i+1]:i+1);}else for(let i=0;i<m;i++)I[i0+i]=k0+(X?X[i]:i);k0+=n;i0+=m;}
    const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.BufferAttribute(p,3));g2.setAttribute('normal',new THREE.BufferAttribute(q,3));g2.setAttribute('uv',new THREE.BufferAttribute(u,2));g2.setIndex(new THREE.BufferAttribute(I,1));g2.computeBoundingSphere();g2.computeBoundingBox();return[g2,s];});}
function wstProto(S,sel,p,w,lo){const k=[S.id,p.H.toFixed(3),p.en,w,lo,S.shape?S.shape(sel):'',S.ver?S.ver():''].join('|');let c=WST_PROTO.get(k);if(c)return c;const K=WSK.kit(S,p,!!lo);K.sel=sel;S.build(K);
  c={F:wstBake(K.F,w),T:wstBake(K.T,w),L:K.live};if(WST_PROTO.size>90)WST_PROTO.clear();WST_PROTO.set(k,c);return c;}
const WST_PICK=new THREE.MeshBasicMaterial({visible:false});
/* what's on the storey above, round the opening: nothing, or the floor its ring is laid with (the tile's own, else the one you step onto, else any beside it) */
const wstDir=(rec,x,z)=>{const t=(rec.rot||0)*Math.PI/2,c=Math.round(Math.cos(t)),s=Math.round(Math.sin(t));return[x*c+z*s,-x*s+z*c];};
function wstUp(rec){if(!rec||!rec.lot||rec.i==null)return null;const l=(rec.l||0)+1,f=(x,z)=>{const[a,b]=wstDir(rec,x,z);return state.floors[fk(rec.lot,rec.i+a,rec.j+b,l)];};for(const[x,z]of[[0,0],[0,-1],[1,0],[-1,0],[0,1]]){const q=f(x,z);if(q&&!q.bp)return q;}return null;}
/* the ring of floor round the opening, exactly at the floor's height; its pattern runs on from the tiles beside it */
var WST_RING=null;
function wstRing(rec,up,H){if(!WST_RING){const L=[[-1,1],[-1,-1],[1,-1],[1,1]],n=54;for(let k=0;k<=n;k++){const a=(405-270*k/n)*WST_D;L.push([WST_R.open*Math.cos(a),WST_R.open*Math.sin(a)]);}WST_RING={L,I:THREE.ShapeUtils.triangulateShape(L.map(q=>new THREE.Vector2(...q)),[])};}
  const p=[],u=[],n=[];for(const[x,y]of WST_RING.L){const[a,b]=(()=>{const t=(rec.rot||0)*Math.PI/2,c=Math.cos(t),s=Math.sin(t);return[x*c-y*s,-x*s-y*c];})();p.push(x,H,-y);n.push(0,1,0);u.push(rec.i+.5+a/T,rec.j+.5+b/T);}
  const g=WSK.geo(p,n,u,WST_RING.I.flat());const A=new THREE.Vector2(...WST_RING.L[WST_RING.I[0][0]]),B=new THREE.Vector2(...WST_RING.L[WST_RING.I[0][1]]),C=new THREE.Vector2(...WST_RING.L[WST_RING.I[0][2]]);if((B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x)<0){const X=g.index.array;for(let i=0;i<X.length;i+=3){const t=X[i];X[i]=X[i+1];X[i+1]=t;}}
  g.computeBoundingSphere();const o=new THREE.Mesh(g,FMATS[up.style]||FMATS.oak);o.userData.own=1;o.receiveShadow=true;return o;}
var WST_FAR=false;/* drawing the far copy of another world: the plain stair only */
const wstSig=rec=>{if(!rec||!rec.lot||!LF.has(rec.lot))return'';const u=wstUp(rec),S=wstStyle(rec);return[wstH(rec).toFixed(3),u?u.style:'-',S.ver?S.ver():''].join('|');};
function wstFill(g){const U=g.userData.sp,rec=U.rec,S=wstStyle(rec),sel=wstSel(S,rec),p=wstPlanOf(rec),w=rec&&rec.w===-1?-1:1,M=S.mats(sel),up=wstUp(rec);U.sig=wstSig(rec);for(const c of[...g.children])if(c!==U.keep){c.traverse(m=>{if(m.isMesh&&m.userData.own)m.geometry.dispose();});g.remove(c);}
  const add=(q,L,o={})=>{for(const[ge,k]of L){const m=M[k]||M[Object.keys(M)[0]],e=new THREE.Mesh(ge,o.pick?WST_PICK:m);if(o.pick){q.add(e);continue;}e.castShadow=!m.transparent&&!m.userData.noSh;e.receiveShadow=true;if(rec)e.raycast=()=>{};q.add(e);
      if(S.ink&&!m.userData.noInk&&!m.transparent){const i=new THREE.Mesh(ge,wstInk(S.ink));i.userData.ink=1;i.raycast=()=>{};i.castShadow=false;q.add(i);}}};
  const G=(n,v=true)=>{const q=new THREE.Group();q.name=n;q.visible=v;g.add(q);return q;};U.near=U.far=U.nearT=U.farT=null;U.top=null;U.mk=(far)=>{const A=wstProto(S,sel,p,w,far?1:0);if(far){add(U.far=G('far'),A.F);if(U.top)add(U.farT=(()=>{const q=new THREE.Group();U.top.add(q);return q;})(),A.T);}else{add(U.near=G('near'),A.F);if(U.top)add(U.nearT=(()=>{const q=new THREE.Group();U.top.add(q);return q;})(),A.T);}};
  if(up){U.top=G('top');U.top.add(wstRing(rec,up,p.H));}
  const far=WST_FAR||(rec&&rec.lot&&!U.first&&wstFarNow(g));U.lod=null;wstLod(g,!!far);if(rec&&rec.lot&&!WST_FAR){const A=wstProto(S,sel,p,w,1);add(U.pick=G('pick'),A.F,{pick:1});}
  U.arrow=null;if(rec&&rec.ghost)wstArrows(g,p,w);return g;}
function wstFarNow(g){return g.parent&&g.position.lengthSq()>1?camera.position.distanceTo(g.position)>19:false;}
function wstLod(g,far){const U=g.userData.sp;if(U.lod===far)return;U.lod=far;if(!U[far?'far':'near'])U.mk(far);for(const[k,v]of[['near',!far],['nearT',!far],['far',far],['farT',far]])if(U[k])U[k].visible=v;}
var WST_INK=new Map();const wstInk=w=>{let m=WST_INK.get(w);if(!m){m=INKM.clone();m.uniforms.w.value=w;WST_INK.set(w,m);}return m;};
function wstModel(rec){if(rec&&rec.sp)rec=rec.sp;if(rec&&rec.lot&&rec.i==null)rec=null;const g=new THREE.Group();g.userData.sp={rec:rec&&(rec.lot||rec.st)?rec:null,sig:'',t:0};if(rec&&rec.lot&&!rec.st&&!WST_FAR)wstOld(rec);wstFill(g);g.userData.anim=()=>wstAnim(g);return g;}
/* every frame: the storey above shows or not; now and then: near or far, and whether anything round it changed */
function wstAnim(g){const U=g.userData.sp,rec=U.rec;if(!rec||!rec.lot)return;if(U.top)U.top.visible=showAll||lvl>(rec.l||0);if((U.t-=1)>0)return;U.t=14+Math.floor(Math.random()*6);wstLod(g,wstFarNow(g));if(wstSig(rec)!==U.sig)wstFill(g);}
ITEM_BY.spiral.make=rec=>wstModel(rec);
/* a stair from before all this: the same place, its way off where the floor above is */
function wstWallAt(lot,i,j,di,dj,l){const w=di>0?wk(lot,i+1,j,1,l):di<0?wk(lot,i,j,1,l):dj>0?wk(lot,i,j+1,0,l):wk(lot,i,j,0,l);return state.walls[w]&&!state.walls[w].bp?w:null;}
const wstShut=(lot,i,j,di,dj,l)=>{const w=wstWallAt(lot,i,j,di,dj,l);return !!w&&!(typeof doorsOn==='function'&&doorsOn(w));};
function wstBest(rec,turn){const F=LF.get(rec.lot),l=rec.l||0,H=wstH(rec),had=rec.w!=null,L=WST_LAST;let best=null,bs=-1e9;const inn=(a,b)=>a>=0&&b>=0&&a<F.w&&b<F.h;
  for(const r of turn?[0,1,2,3]:[rec.rot||0])for(const w of[1,-1])for(const en of[0,1,2]){if(!wstPlan(H,en))continue;const q={...rec,rot:r},[ox,oz]=wstDir(q,0,-1),[ex,ez]=en===0?wstDir(q,0,1):en===1?wstDir(q,w,0):[ox,oz],a=rec.i+ox,b=rec.j+oz,c=rec.i+ex,d=rec.j+ez;let s=0;
      if(wstShut(rec.lot,rec.i,rec.j,ox,oz,l+1))s-=30;if(state.floors[fk(rec.lot,a,b,l+1)])s+=20;else if(!inn(a,b))s-=12;
      if(wstShut(rec.lot,rec.i,rec.j,ex,ez,l))s-=16;if(l){if(!state.floors[fk(rec.lot,c,d,l)])s-=10;}else if(inn(c,d)){const u=lvAt(rec.lot,c,d)-lvAt(rec.lot,rec.i,rec.j);if(u>.3)s-=14;else if(u<-.5)s-=6;}else s-=3;
      if(inn(c,d)&&state.items[fk(rec.lot,c,d,l)])s-=4;s+=(w===(L.w||1)?1:0)+(en===(L.en??1)?1.5:en===0?.4:0)-r*.1;if(s>bs){bs=s;best={rot:r,w,en};}}
  return best||{rot:rec.rot||0,w:1,en:wstEn(H,1)};}
function wstOld(rec){rec.st='wood';if(!LF.has(rec.lot)||!state)return;Object.assign(rec,wstBest(rec,true));}
function wstArrows(){}
