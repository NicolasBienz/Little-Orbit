/* ---------- the spiral stairs: one thing (item 'spiral') in many styles ----------
   Choosing a style and its finishes is the styles system's (12w8b: panel, menu, rec.lk); the styles themselves are in 12w8t. Two more rows are the same for all: w which way it turns as you climb ('l' left, 'r' right)
   and e where the first step is, seen from the way off ('o' opposite, 's' beside it, 'u' the same side). 'au' = whatever suits the place: decided once, when it's put down (wstFix), and kept in rec.lk.
   The way off is always its local -z edge (rot turns it): the landing ends straight on the tile's edge, exactly as high as the floor there (wstH), whatever the storey or the level of its own tile.
   wstPlan(H, en) is the one set of numbers for all of it: the model, the steps under your feet (wstTops), what's solid (wstPen), the smooth walk (wstWalk, wstRide).
   Angles: r metres out from the pole at angle a (0 = +x, 90 degrees = -z, the way off), growing the way you climb: the first step covers a0-90..a0 (its straight front on the tile's edge), the treads run
   from a0 to a1 (= 45 degrees, some turns on), the landing a1..a1+90. That stair turns left; one that turns right is its mirror image (x), w = -1.
   Shapes are made once per style, plan and side (WST_SH) with slots for materials, so another finish costs nothing; the real ones a little a frame (WST_JOBS, a few hundred ms in all), the plain copy (K.lo) stands in for them
   until they're done, is drawn from far and is what the mouse hits. K.F is the stair, K.T what stands on the storey above (the railing round the opening, and the ring of floor there: wstRing): seen only with that storey, and
   only there when it has floors round it.
   Walking: on the treads you're led round the pole at an arm's length from it (the view turns with you), your height follows a slope through the middles of the treads and settles on the real step when you stop. */
var WSTS=[],WST_PL=new Map(),WST_M=new Map(),WST_SH=new Map(),WST_JOBS=[];
/* the two rows every style has */const WST_ROWS=[['w','Turns',{au:'Automatic',l:'Left',r:'Right'},'au'],['e','First step',{au:'Automatic',o:'Opposite',s:'Beside',u:'Same side'},'au']],WST_EN={o:0,s:1,u:2},WST_EK=['o','s','u'];
/* how far out things are: treads, the stair's rail, the opening upstairs, the railing round it; how high the rails are */
var WST_R={tr:.81,rail:.785,open:.84,ring:.868,RH:.86,GH:.96,nose:.026};
const WST_D=Math.PI/180;
/* ---- the numbers ---- */
function wstPlan(H,en){const key=H.toFixed(3)+'|'+en;let p=WST_PL.get(key);if(p!==undefined)return p;p=null;let best=1e9;
  /* where the climb starts and how far round it goes (and whole turns on top); beside the way off there are two sides to start from */for(const[a0,S0]of[[[-45,90]],[[45,0],[-135,180]],[[135,270]]][en])for(let m=0;m<4;m++)for(let n=Math.max(3,Math.ceil(H/.252));n<=Math.floor(H/.14+1e-6);n++){const S=S0+360*m,N=n-2,d=S/N,h=H/n;if(!S||N<1||d<20||d>50)continue;
    const q={H,en,n,N,h,S:S*WST_D,d:d*WST_D,a0:a0*WST_D,a1:(a0+S)*WST_D,am:(a0-45)*WST_D};
    /* room for your head under the turn above, from where you step on */let ok=true;for(let a=a0-45;ok&&a<=a0+S+45;a+=3)for(let b=a+360;b<=a0+S+90;b+=360)if(wstY(q,b*WST_D)-.09-wstY(q,a*WST_D)<1.8){ok=false;break;}
    if(!ok)continue;const w=Math.abs(h-.21)*40+Math.abs(d-30)/10+m*.2;if(w<best){best=w;p=q;}}
  WST_PL.set(key,p);return p;}
/* how high the step at angle a is; the line over the fronts of the treads */
const wstY=(p,a)=>a<p.a0-1e-6?p.h:a<p.a1-1e-6?(Math.floor((a-p.a0)/p.d+1e-6)+2)*p.h:p.H;
const wstLine=(p,a)=>p.h*((a-p.a0)/p.d+2);
/* from its own floor to the floor above */
function wstH(rec){return rec&&rec.lot&&rec.i!=null&&LF.has(rec.lot)?LY(rec.lot,(rec.l||0)+1)+.04-lotY({...rec,type:'spiral'}):WALL_H;}
/* where you can get on: what was chosen if it goes, else the nearest that does */
function wstEn(H,en){for(const e of[en,1,0,2])if(e!=null&&wstPlan(H,e))return e;return 0;}
function wstPlanOf(rec,L){const H=wstH(rec);return wstPlan(H,wstEn(H,WST_EN[(L||(rec&&rec.lk)||{}).e]))||wstPlan(WALL_H,1);}
const wstSide=L=>L&&L.w==='r'?-1:1;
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
  K.wrap=([x,y],a,E,r,rn,rz,n=14)=>E.map(([L,k],i)=>K.rodC(DK.curl(x,y,a+i*PI,L,k,undefined,24),r,u=>rn*(1-.38*u),u=>rz*(1-.25*u),{n,w:1.6}));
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

/* ---- a stair's shapes ---- */
/* everything drawn into g as one shape a slot (what doorBake does, 12w4, but straight into the arrays: a stair has hundreds of parts); w -1: its mirror image */
function*wstBake(g,w){g.scale.x=w;g.updateMatrixWorld(true);yield;const by=new Map(),NM=new THREE.Matrix3(),out=[];
  /* how much of each slot there is, then straight into arrays of that size */
  g.traverse(o=>{if(!o.isMesh)return;const s=o.material.slot,G=o.geometry,n=G.attributes.position.count;let b=by.get(s);if(!b)by.set(s,b={L:[],n:0,m:0});b.L.push(o);b.n+=n;b.m+=G.index?G.index.count:n;});
  for(const[s,b]of by){const p=new Float32Array(b.n*3),q=new Float32Array(b.n*3),u=new Float32Array(b.n*2),I=b.n>65535?new Uint32Array(b.m):new Uint16Array(b.m);let k0=0,i0=0,did=0;
    for(const o of b.L){const G=o.geometry,P=G.attributes.position.array,N=G.attributes.normal.array,U=G.attributes.uv&&G.attributes.uv.array,X=G.index&&G.index.array,n=P.length/3,E=o.matrixWorld.elements,gr=o.userData.gr,own=U&&(gr==='u'||G.userData.uvok),[ou,ov]=o.userData.off||[0,0],[uo,vo]=o.userData.uo||[0,0],ax0=gr==='h'?0:gr==='z'?2:1,F=o.matrixWorld.determinant()<0,M=NM.getNormalMatrix(o.matrixWorld).elements,
       e0=E[0],e1=E[1],e2=E[2],e4=E[4],e5=E[5],e6=E[6],e8=E[8],e9=E[9],e10=E[10],e12=E[12],e13=E[13],e14=E[14],m0=M[0],m1=M[1],m2=M[2],m3=M[3],m4=M[4],m5=M[5],m6=M[6],m7=M[7],m8=M[8];
      for(let i=0,j=k0*3,t2=k0*2;i<n*3;i+=3,j+=3,t2+=2){const x=P[i],y=P[i+1],z=P[i+2],a=N[i],c=N[i+1],d=N[i+2];p[j]=e0*x+e4*y+e8*z+e12;p[j+1]=e1*x+e5*y+e9*z+e13;p[j+2]=e2*x+e6*y+e10*z+e14;
        const nx=m0*a+m3*c+m6*d,ny=m1*a+m4*c+m7*d,nz=m2*a+m5*c+m8*d,l=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);q[j]=nx*l;q[j+1]=ny*l;q[j+2]=nz*l;
        if(own){const v=i/3*2;u[t2]=U[v]+uo;u[t2+1]=U[v+1]+vo;}else{/* the grain runs along the piece itself, wherever it's turned */const ex=Math.abs(a),ey=Math.abs(c),ez=Math.abs(d),ax=ex>ey?(ex>ez?0:2):(ey>ez?1:2);let r,t;if(ax===ax0){r=ax===0?y:ax===1?z:x;t=(ax===0?z:ax===1?x:y)*.3;}else{const o3=3-ax-ax0;r=(o3===0?x:o3===1?y:z)+(ax===0?.11:d<0?.23:0);t=ax0===0?x:ax0===1?y:z;}u[t2]=r/.6+ou;u[t2+1]=t/1.8+ov;}}
      const m=X?X.length:n;if(F)for(let i=0;i<m;i+=3){I[i0+i]=k0+(X?X[i]:i);I[i0+i+1]=k0+(X?X[i+2]:i+2);I[i0+i+2]=k0+(X?X[i+1]:i+1);}else for(let i=0;i<m;i++)I[i0+i]=k0+(X?X[i]:i);k0+=n;i0+=m;did+=n;if(did>2600){did=0;yield;}}
    const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.BufferAttribute(p,3));g2.setAttribute('normal',new THREE.BufferAttribute(q,3));g2.setAttribute('uv',new THREE.BufferAttribute(u,2));g2.setIndex(new THREE.BufferAttribute(I,1));g2.computeBoundingSphere();g2.computeBoundingBox();out.push([g2,s]);yield;}
  return out;}
/* an outline goes round the whole stair at once: its corners' directions smoothed over every edge, or it would gape there */
function*wstInkG(L,no){let n=0,m=0;const Q=L.filter(([,s])=>!no.has(s));for(const[g]of Q){n+=g.attributes.position.count;m+=g.index.count;}if(!n)return null;const p=new Float32Array(n*3),I=new Uint32Array(m);let k0=0,i0=0;for(const[g]of Q){p.set(g.attributes.position.array,k0*3);const X=g.index.array;for(let i=0;i<X.length;i++)I[i0+i]=X[i]+k0;k0+=g.attributes.position.count;i0+=X.length;}yield;
  /* corners in one place are one: a hash of where they are */const id=new Int32Array(n),H=new Int32Array(1<<18).fill(-1),nx=new Int32Array(n),W=[];let c=0;for(let i=0;i<n;i++){const x=Math.round(p[i*3]*5e3),y=Math.round(p[i*3+1]*5e3),z=Math.round(p[i*3+2]*5e3),h=((x*73856093)^(y*19349663)^(z*83492791))&262143;let j=H[h];while(j>=0&&(W[j*3]!==x||W[j*3+1]!==y||W[j*3+2]!==z))j=nx[j];if(j<0){j=c++;W.push(x,y,z);nx[j]=H[h];H[h]=j;}id[i]=j;if((i&4095)===4095)yield;}
  const N=new Float32Array(c*3),V=new Float32Array(c*3),J=new Uint32Array(m);let q=0;for(let i=0;i<n;i++){const j=id[i]*3;V[j]=p[i*3];V[j+1]=p[i*3+1];V[j+2]=p[i*3+2];}
  for(let i=0;i<m;i+=3){const a=id[I[i]],b=id[I[i+1]],d=id[I[i+2]];if(a===b||b===d||a===d)continue;const ax=V[a*3],ay=V[a*3+1],az=V[a*3+2],ux=V[b*3]-ax,uy=V[b*3+1]-ay,uz=V[b*3+2]-az,vx=V[d*3]-ax,vy=V[d*3+1]-ay,vz=V[d*3+2]-az;let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.sqrt(Math.sqrt(x*x+y*y+z*z))||1;x/=l;y/=l;z/=l;for(const k of[a,b,d]){N[k*3]+=x;N[k*3+1]+=y;N[k*3+2]+=z;}J[q++]=a;J[q++]=b;J[q++]=d;if((i%9000)===0)yield;}
  for(let i=0;i<c*3;i+=3){const l=Math.sqrt(N[i]*N[i]+N[i+1]*N[i+1]+N[i+2]*N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(V,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setIndex(new THREE.BufferAttribute(J.slice(0,q),1));g.computeBoundingSphere();return g;}
/* the job: draw it, then one shape a slot. {F, T: [[shape, slot]...], L: parts that move, FI, TI: outlines} */
function*wstBuild(S,L,p,w,lo){const K=WSK.kit(S,p,!!lo);K.sel=L;const it=S.draw(K);if(it&&it.next)yield*it;const c={F:yield*wstBake(K.F,w),T:yield*wstBake(K.T,w),L:K.live.map(q=>({...q,x:q.x*w})),hit:K.hit||null};
  if(S.ink&&!lo){const no=new Set(S.noInk||[]);c.FI=yield*wstInkG(c.F,no);c.TI=yield*wstInkG(c.T,no);}return c;}
const wstKey=(S,L,p,w,lo)=>[S.id,p.H.toFixed(3),p.en,w,lo?1:0,S.shape&&!lo?S.shape(L):'',S.ver?S.ver():''].join('|');
function wstPut(k,c){WST_SH.set(k,c);/* the ones that weren't used for longest leave (a shape still in use is simply sent to the graphics card again) */if(WST_SH.size>44)for(const[q,o]of WST_SH){if(q===k)continue;WST_SH.delete(q);for(const[g]of[...o.F,...o.T])g.dispose();for(const g of[o.FI,o.TI])if(g)g.dispose();break;}return c;}
/* the shapes of a stair. now: work them out at once; else null until they're ready */
function wstShape(S,L,p,w,lo,now){const k=wstKey(S,L,p,w,lo),c=WST_SH.get(k);if(c){if(!lo){WST_SH.delete(k);WST_SH.set(k,c);}return c;}const i=WST_JOBS.findIndex(j=>j.k===k);
  if(lo||now){const it=i>=0?WST_JOBS.splice(i,1)[0].it:wstBuild(S,L,p,w,lo);let r;do r=it.next();while(!r.done);return wstPut(k,r.value);}
  if(i<0)WST_JOBS.push({k,it:wstBuild(S,L,p,w,lo)});return null;}
/* a few ms a frame */
var WST_ICON=null;
function wstWork(ms){if(!WST_JOBS.length)return;const t=performance.now();while(WST_JOBS.length&&performance.now()-t<ms){const j=WST_JOBS[0];let r;try{r=j.it.next();}catch(e){console.error('spiral '+j.k,e);WST_JOBS.shift();continue;}if(r.done){WST_JOBS.shift();wstPut(j.k,r.value);
    /* its picture in the menu too, if that was waiting for it */if(j.k===WST_ICON){WST_ICON=null;try{iconFor(ITEM_BY.spiral);renderTray();}catch(e){}}
    /* the one in your hand is drawn again */if(ghost.children.length&&tool==='item'&&itemType==='spiral'){hoverKey='~';try{updateHover();}catch(e){}}}}}
/* pictures of the styles wait until their shapes are done */
{const t0=styTick;styTick=function(){const D=ITEM_BY.spiral,hold=[];for(let i=STY.want.length-1;i>=0;i--){const q=STY.want[i];if(!q.k||!q.k.startsWith('spiral|'))continue;const s=q.k.slice(7),L=styLook(D,{type:'spiral',lk:{s}});if(!wstShape(D.sty.by[s],L,wstPlan(WALL_H,1),1,0)){hold.push(q);STY.want.splice(i,1);}}
  t0();STY.want.push(...hold.reverse());wstWork(6);};}

/* ---- a stair in the world ---- */
const WST_PICK=new THREE.MeshBasicMaterial({visible:false});
/* a way in the stair's own frame (x right, z towards you) on the lot's squares */
const wstDir=(rec,x,z)=>{const t=(rec.rot||0)*Math.PI/2,c=Math.round(Math.cos(t)),s=Math.round(Math.sin(t));return[x*c+z*s,-x*s+z*c];};
/* what's on the storey above, round the opening: nothing, or the floor its ring is laid with (the tile's own, else the one you step onto, else any beside it) */
function wstUp(rec){if(!rec||!rec.lot||rec.i==null||wstH(rec)<1.95/* so low that you'd walk into that floor on your way to the first step: left open */)return null;const l=(rec.l||0)+1,f=(x,z)=>{const[a,b]=wstDir(rec,x,z);return state.floors[fk(rec.lot,stT(rec,rec.i)+a,stT(rec,rec.j)+b,l)];};for(const[x,z]of[[0,0],[0,-1],[1,0],[-1,0],[0,1]]){const q=f(x,z);if(q&&!q.bp)return q;}return null;}
/* the ring of floor round the opening, exactly at the floor's height; its pattern runs on from the tiles beside it */
var WST_RING=null;
function wstRing(rec,up,H){if(!WST_RING){const L=[[-1,1],[-1,-1],[1,-1],[1,1]],n=54;for(let k=0;k<=n;k++){const a=(405-270*k/n)*WST_D;L.push([WST_R.open*Math.cos(a),WST_R.open*Math.sin(a)]);}const I=THREE.ShapeUtils.triangulateShape(L.map(q=>new THREE.Vector2(...q)),[]);
    /* all facing up */WST_RING={L,I:I.flatMap(([a,b,c])=>{const A=L[a],B=L[b],C=L[c];return(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])<0?[a,c,b]:[a,b,c];})};}
  const p=[],u=[],n=[],t=(rec.rot||0)*Math.PI/2,c=Math.cos(t),s=Math.sin(t);for(const[x,y]of WST_RING.L){p.push(x,H,-y);n.push(0,1,0);u.push(rec.i+.5+(x*c-y*s)/T,rec.j+.5+(-x*s-y*c)/T);}
  const g=WSK.geo(p,n,u,WST_RING.I.slice());g.computeBoundingSphere();const o=new THREE.Mesh(g,FMATS[up.style]||FMATS.oak);o.userData.own=1;o.receiveShadow=true;return o;}
var WST_INK=new Map();const wstInk=w=>{let m=WST_INK.get(w);if(!m){m=INKM.clone();m.uniforms.w.value=w;WST_INK.set(w,m);}return m;};
/* what its shape hangs on besides its record: how high the next floor is, what that is laid with, models that arrive later */
const wstSig=(rec,S)=>[rec&&rec.lot&&rec.i!=null?wstH(rec).toFixed(3):'',(rec&&wstUp(rec)||{}).style||'-',S.ver?S.ver():''].join('|');
/* the model. U.rec: its record; near and far copies are made when they're first seen */
function wstModel(rec){const gh=rec&&rec.gh;if(gh)rec=gh;const D=ITEM_BY.spiral,on=!!(rec&&rec.lot&&rec.i!=null&&LF.has(rec.lot)),g=new THREE.Group();if(on&&!gh){if(STY.thin)rec=wstDecide(rec);else wstFix(rec);}
  const S=styOf(rec||{type:'spiral'}),U=g.userData.wst={rec:on?rec:null,S,L:styLook(D,rec),gh:!!gh,bp:!!(rec&&rec.bp),thin:!!STY.thin,shot:!!STY.shot,t:0,A:[]};
  wstFill(g);if(!rec&&!U.thin&&!U.near)WST_ICON=wstKey(S,U.L,U.p,U.w,0);if(!U.thin&&!U.bp)g.userData.anim=t=>wstAnim(g,t);return g;}
function wstFill(g){const U=g.userData.wst,{rec,S,L}=U,p=U.p=wstPlanOf(rec,L),w=U.w=wstSide(L);U.sig=wstSig(rec,S);for(const c of[...g.children]){c.traverse(m=>{if(m.isMesh&&m.userData.own)m.geometry.dispose();});g.remove(c);}
  U.M=S.mats(L);U.near=U.far=U.nearT=U.farT=U.top=null;U.A=[];const up=rec&&!U.bp?wstUp(rec):null;if(up){U.top=new THREE.Group();g.add(U.top);U.top.add(wstRing(rec,up,p.H));if(U.gh)U.top.visible=showAll||lvl>(rec.l||0);}
  if(U.thin||U.bp){wstShow(g,1);return g;}
  /* what the mouse hits */if(rec&&!U.gh){const q=new THREE.Group();for(const[ge]of wstShape(S,L,p,w,1).F)q.add(new THREE.Mesh(ge,WST_PICK));g.add(q);}
  wstLod(g);if(U.gh)wstArrows(g);return g;}
/* one of its two copies, made once */
function wstShow(g,far){const U=g.userData.wst,k=far?'far':'near',S=U.S;if(U[k])return true;const c=wstShape(S,U.L,U.p,U.w,far,U.shot);if(!c)return false;const G=U[k]=new THREE.Group(),Q=U.top?U[k+'T']=new THREE.Group():null;g.add(G);if(Q)U.top.add(Q);
  const add=(q,l,ink)=>{for(const[ge,s]of l){const m=U.M[s]||U.M[Object.keys(U.M)[0]],e=new THREE.Mesh(ge,m);e.castShadow=!m.transparent&&!m.userData.noSh;e.receiveShadow=true;if(U.rec&&!U.bp)e.raycast=()=>{};q.add(e);}
      if(ink){const i=new THREE.Mesh(ink,wstInk(S.ink));i.userData.ink=1;i.raycast=()=>{};i.castShadow=false;q.add(i);}};
  add(G,c.F,c.FI);if(Q)add(Q,c.T,c.TI);
  for(const q of c.L){const o=new THREE.Group();o.position.set(q.x,q.y,q.z);add(o,q.parts.map(([ge,s])=>[ge,typeof s==='string'?s:s.slot]));G.add(o);U.A.push({k:q.k,v:q.v||1,o,f:Math.random()*9});}return true;}
/* from near the real one, from far the plain one (also while the real one is being made) */
function wstLod(g){const U=g.userData.wst;let far=!!U.rec&&!U.gh&&!!g.parent&&g.position.lengthSq()>1&&camera.position.distanceTo(g.position)>(U.lod?17:19);if(!far&&!wstShow(g,0))far=true;if(far)wstShow(g,1);U.lod=far;for(const[k,v]of[['near',!far],['nearT',!far],['far',far],['farT',far]])if(U[k])U[k].visible=v;}
/* every frame: flames, what turns; the storey above shows or not; now and then: near or far, and whether anything round it changed */
function wstAnim(g,t){const U=g.userData.wst,rec=U.rec;if(U.top)U.top.visible=showAll||lvl>(rec.l||0);
  if(!U.lod)for(const a of U.A){if(a.k==='spin')a.o.rotation.y=t*a.v;else{const q=t*9+a.f,s=Math.sin(q)*.5+Math.sin(q*1.73+1)*.3+Math.sin(q*3.1)*.2;a.o.scale.set(1-.07*s,1+.13*s,1-.05*s);a.o.rotation.z=.05*Math.sin(q*.61);a.o.rotation.x=.05*Math.sin(q*.47+2);}}
  if((U.t-=1)>0&&!(U.lod&&!U.near))return;U.t=12+Math.floor(Math.random()*8);if(rec&&wstSig(rec,U.S)!==U.sig)wstFill(g);else wstLod(g);}
/* where the ways on and off are, while it's in your hand: an arrow in at the first step, one out over the floor above */
function wstArrows(g){const U=g.userData.wst,p=U.p,put=(a,y,out)=>{const o=new THREE.Group();bx(o,.52,.05,.17,arrowMat,-.07,0,0);const c=new THREE.Mesh(CONE,arrowMat);c.scale.set(.21,.36,.21);c.rotation.z=-Math.PI/2;c.position.x=.36;c.scale.z=.05;o.add(c);
    const x=Math.cos(a)*1.32*U.w,z=-Math.sin(a)*1.32;o.position.set(x*(out>0?1.08:1),y,z*(out>0?1.08:1));if(out>0)o.scale.set(1.45,1,1.45);/* the way off is what you're choosing */o.rotation.y=Math.atan2(-z*out,x*out);o.traverse(m=>{if(m.isMesh){m.renderOrder=9;m.userData.noShadow=1;m.castShadow=false;}});g.add(o);};
  put(p.am,.10,-1);put(Math.PI/2,p.H+.10,1);}

/* ---- where it turns and starts, when nobody has said ---- */
function wstWallAt(lot,i,j,di,dj,l){const w=di>0?wk(lot,i+1,j,1,l):di<0?wk(lot,i,j,1,l):dj>0?wk(lot,i,j+1,0,l):wk(lot,i,j,0,l);return state.walls[w]&&!state.walls[w].bp?w:null;}
const wstShut=(lot,i,j,di,dj,l)=>{const w=wstWallAt(lot,i,j,di,dj,l);return!!w&&!(doorsOn(w)||[]).length;};
/* the best of all ways it can stand (turn: the four turns too): off where there's a floor and no wall, on where there's room to walk up to it */
function wstBest(rec,turn){const k=rec.lk||{},F=LF.get(rec.lot),l=rec.l||0,H=wstH(rec);let best=null,bs=-1e9;const inn=(a,b)=>a>=0&&b>=0&&a<F.w&&b<F.h;
  for(const r of turn?[0,1,2,3]:[rec.rot||0])for(const w of[1,-1])for(const en of[0,1,2]){const P=wstPlan(H,en);if(!P)continue;const q={...rec,rot:r},[ox,oz]=wstDir(q,0,-1),[ex,ez]=wstDir(q,w*Math.round(Math.cos(P.am)),-Math.round(Math.sin(P.am))),ti=stT(rec,rec.i),tj=stT(rec,rec.j),a=ti+ox,b=tj+oz,c=ti+ex,d=tj+ez;let s=0;
      if(wstShut(rec.lot,rec.i,rec.j,ox,oz,l+1))s-=30;if(state.floors[fk(rec.lot,a,b,l+1)])s+=20;else if(!inn(a,b))s-=12;
      if(wstShut(rec.lot,rec.i,rec.j,ex,ez,l))s-=16;if(l){if(!state.floors[fk(rec.lot,c,d,l)])s-=10;}else if(inn(c,d)){const u=lvAt(rec.lot,c,d)-lvAt(rec.lot,ti,tj);if(u>.3)s-=14;else if(u<-.5)s-=6;}else s-=3;
      if(inn(c,d)&&Object.values(state.items).some(x=>x.lot===rec.lot&&(x.l||0)===l&&x.i===c&&x.j===d&&!ITEM_BY[x.type]?.wall))s-=4;
      if(k.w&&k.w!=='au')s+=(k.w==='r'?-1:1)===w?200:0;if(k.e&&k.e!=='au')s+=WST_EN[k.e]===en?100:0;s+=w===1?1:0;s+=en===1?1.5:en===0?.4:0;s-=r*.1;if(s>bs){bs=s;best={rot:r,w,en};}}
  return best||{rot:rec.rot||0,w:1,en:wstEn(H,1)};}
/* the same record with both decided. One from before all this (no rec.lk) may also turn: its way off had nothing to do with rot */
function wstDecide(rec){const k=rec.lk||{};if(k.w&&k.w!=='au'&&k.e&&k.e!=='au')return rec;const b=wstBest(rec,!rec.lk&&!rec.gh1);return{...rec,rot:b.rot,lk:{...k,w:b.w<0?'r':'l',e:WST_EK[b.en]}};}
function wstFix(rec){const n=wstDecide(rec);if(n!==rec){rec.lk=n.lk;rec.rot=n.rot;}}
/* in your hand (05): the way it would go here, for the ghost and for the one that's put down */
function wstPlace(rec,full){const n=wstDecide({...full,i:rec.i,j:rec.j,gh1:1});rec.lk=n.lk;return{gh:n};}
/* the menu of one that stands: no 'Automatic' (that's been decided), and only the first steps that go with how high it climbs. What you choose there about ways isn't what the next one starts with */
{const s0=styShow;styShow=function(el,def,L,key){s0(el,def,L,key);if(def.id!=='spiral'||el.id!=='popS')return;const rec=state.items[key],H=rec?wstH(rec):WALL_H;for(const b of el.querySelectorAll('[data-df^="w:"],[data-df^="e:"]')){const[k,v]=b.dataset.df.split(':');b.style.display=v==='au'||(k==='e'&&!wstPlan(H,WST_EN[v]))?'none':'';}};
 const k0=styKeep;styKeep=function(def,L){if(def.id==='spiral'&&popSel){const q=styLast(def);L={...L,w:q.w,e:q.e};}k0(def,L);};}

/* ---- standing on it and bumping into it ---- */
var WST_ALL={t:-1e9,st:null,L:[]};
/* the spiral stairs of this world with their numbers, looked up a few times a second */
function wstAll(){const n=performance.now(),C=WST_ALL;if(C.st===state&&n-C.t>=0&&n-C.t<150)return C.L;C.t=n;C.st=state;C.L=[];
  for(const it of Object.values(state.items)){if(it.type!=='spiral'||!it.lot||it.bp)continue;const F=LF.get(it.lot);if(!F)continue;const L=styLook(ITEM_BY.spiral,it),p=wstPlanOf(it,L),t=(it.rot||0)*Math.PI/2;
    C.L.push({it,F,p,w:wstSide(L),base:lotY(it),c:Math.round(Math.cos(t)),s:Math.round(Math.sin(t)),R0:styOf(it).pole||.07,up:!!wstUp(it)});}return C.L;}
function wstOf(it){let s=wstAll().find(q=>q.it===it);if(!s){WST_ALL.t=-1e9;s=wstAll().find(q=>q.it===it);}return s;}
/* metres on the lot from the tile's middle → the plan's own x, y (y towards the way off) */
const wstIn=(s,dx,dz)=>[(dx*s.c-dz*s.s)*s.w,-(dx*s.s+dz*s.c)];
/* a place on the plan, Y above the stair's foot, as a point in the world */
function wstOut(s,x,y,Y,o){x*=s.w;const z=-y;return lp(s.F,s.it.i+.5+(x*s.c+z*s.s)/T,s.it.j+.5+(-x*s.s+z*s.c)/T,s.base+Y,o);}
/* a way on the plan as a direction in the world, and back */
const wstVec=(s,x,y)=>{x*=s.w;const z=-y;return new V3().addScaledVector(s.F.ex,x*s.c+z*s.s).addScaledVector(s.F.ez,-x*s.s+z*s.c);};
const wstFlat=(s,v)=>wstIn(s,v.dot(s.F.ex),v.dot(s.F.ez));
/* is this place on the first step, on the landing, or on the ring of floor round the opening? */
const wstOn1=(p,x,y)=>{const c=Math.cos(p.am),q=Math.sin(p.am),u=x*c+y*q,v=y*c-x*q;return u>=Math.abs(v)&&u<=1&&Math.abs(v)<=.86;},wstOnL=(x,y)=>y>=Math.abs(x)&&y<=1,wstOnR=(x,y)=>Math.max(Math.abs(x),Math.abs(y))<=1&&Math.hypot(x,y)>=WST_R.open&&!wstOnL(x,y);
/* what you can stand on over a spot (for lotSurfaces, 11). A way straight up from the planet's middle leans across a lot, so every step is looked at where that way passes its own height */
function wstTops(it,d,out){const s=wstOf(it);if(!s)return;const{F,p,base}=s,G=lotPlaneAt(F,d,base),Q=lotPlaneAt(F,d,base+p.H);if(!G||!Q)return;const A=wstIn(s,(G.gi-it.i-.5)*T,(G.gj-it.j-.5)*T),B=wstIn(s,(Q.gi-it.i-.5)*T,(Q.gj-it.j-.5)*T),ex=B[0]-A[0],ey=B[1]-A[1];
  /* how near that way comes */{const l=ex*ex+ey*ey,k=l>1e-9?Math.max(0,Math.min(1,-(A[0]*ex+A[1]*ey)/l)):0;if(Math.hypot(A[0]+ex*k,A[1]+ey*k)>1.45)return;}
  const add=(Y,f)=>{const k=Y/p.H;if(f(A[0]+ex*k,A[1]+ey*k))out.push({h:G.h+(Q.h-G.h)*k,stair:false});};
  add(p.h,(x,y)=>wstOn1(p,x,y));for(let i=1;i<=p.N;i++)add((i+1)*p.h,(x,y)=>{if(x*x+y*y>.69)return false;let a=(Math.atan2(y,x)-p.a0-(i-1)*p.d)%(Math.PI*2);if(a<0)a+=Math.PI*2;return a<=p.d;});add(p.H,(x,y)=>wstOnL(x,y)||(s.up&&wstOnR(x,y)));}
/* how far your body (.22 m round) is inside something of it: the pole, a step too high to step onto, the railings (for stairPen, 11). x z: the stair's own frame, Y: your feet above its foot */
function wstPen(it,x0,z0,Y){const s=wstOf(it);return s?wstHit(s,x0*s.w,-z0,Y):0;}
function wstHit(s,x,y,Y){const{p,R0,up}=s,rb=.22,TAU=Math.PI*2,r=Math.hypot(x,y);if(r>1.3||Y>p.H+1.2||Y<-1.7)return 0;let pen=Math.max(0,rb-(r-R0));const a=Math.atan2(y,x),hit=d=>{if(d<rb)pen=Math.max(pen,rb-d);},ray=(b,r0,r1)=>{const c=r*Math.cos(a-b),q=r*Math.sin(a-b);return Math.hypot(c-Math.max(r0,Math.min(r1,c)),q);};
  /* steps between knee and head */for(let i=1;i<=p.N+1;i++){const top=i>p.N?p.H:(i+1)*p.h;if(!(top>Y+.65&&top-.10<Y+1.5))continue;if(i>p.N){hit(wstOnL(x,y)?0:Math.min(ray(Math.PI/4,0,Math.SQRT2),ray(Math.PI*.75,0,Math.SQRT2),Math.hypot(Math.max(0,Math.abs(x)-1),y-1)));continue;}
    const b=p.a0+(i-1)*p.d;let k=(a-b)%TAU;if(k<0)k+=TAU;hit(k<=p.d?Math.max(0,r-.81):Math.min(ray(b,R0,.81),ray(b+p.d,R0,.81)));}
  /* the stair's rail: at every turn that passes here */const A0=p.a0-.17,A1=p.a1;if(r>.4){let k=a;while(k>A0-.4)k-=TAU;while((k+=TAU)<A1+.4){const q=Math.max(A0,Math.min(A1,k)),l=wstLine(p,q);if(l+WST_R.RH>Y+.35&&l-.1<Y+1.5)hit(Math.hypot(r*Math.cos(k-q)-WST_R.rail,r*Math.sin(k-q)));}}
  /* the railings upstairs: across the landing's far side, and round the opening */if(p.H+WST_R.GH>Y+.35&&p.H<Y+1.5){hit(ray(Math.PI*.75,R0,WST_R.ring)+.02);if(up&&r>.5){const k0=Math.PI*.75,k1=k0+Math.PI*1.5;let k=(a-k0)%TAU;if(k<0)k+=TAU;k+=k0;const q=k<=k1?k:k-k1<k0+TAU-k?k1:k0;hit(Math.hypot(r*Math.cos(k-q)-WST_R.ring,r*Math.sin(k-q)));}}
  return pen;}
/* the step under feet at height y (from the ground's level, like fp.y): {s, z: 1 the first step 2 the treads 3 the landing, x, y, r, a: the angle, turns counted, h: how high that step is, Y: the feet} */
function wstAt(d,y){let best=null,bd=.5;for(const s of wstAll()){const{F,p,it}=s;if(d.dot(F.c)<=.2)continue;const L=lotAt(F,d,y),dx=L.X-(it.i+.5-F.w/2)*T,dz=L.Z-(it.j+.5-F.h/2)*T;if(Math.abs(dx)>1.001||Math.abs(dz)>1.001)continue;const Y=L.H-s.base;if(Y<-.5||Y>p.H+.5)continue;const[x,yy]=wstIn(s,dx,dz),r=Math.hypot(x,yy),a=Math.atan2(yy,x),TAU=Math.PI*2,
      put=(z,al,h)=>{const e=Math.abs(h-Y);if(e<bd){bd=e;best={s,z,x,y:yy,r,a:al,h,Y};}},near=(al,m)=>al+TAU*Math.round((m-al)/TAU);
    if(wstOn1(p,x,yy))put(1,near(a,p.am),p.h);if(wstOnL(x,yy))put(3,near(a,p.a1+Math.PI/4),p.H);if(r<=.83){let al=near(a,p.a0+Math.PI);while(al>=p.a0)al-=TAU;while((al+=TAU)<p.a1)put(2,al,wstY(p,al));}}
  return best;}

/* ---- going up and down smoothly ---- */
/* your feet follow a slope through the middles of the treads while you walk (k 1) and rest on the step itself when you stand (k 0) */
function wstSlope(q,k){const{p}=q.s;if(k<=0)return q.h;let g;if(q.z===2)g=(q.a-p.a0)/p.d+1.5;else{const e=q.r*Math.abs(Math.sin(q.z===1?p.a0-q.a:q.a-p.a1))/(.48*p.d);g=q.z===1?1.5-e:p.N+1.5+e;}
  /* no corner where it starts and ends */const K=p.h*.7,sm=(a,b)=>{const m=Math.max(0,K-Math.abs(a-b));return Math.max(a,b)+m*m/(4*K);};let y=-sm(-sm(g*p.h,p.h),-p.H);/* out on the wide ends there's no tread beside you */if(q.z!==2){const m=Math.max(0,Math.min(1,(q.r-.57)/.26));y+=(q.h-y)*m*m*(3-2*m);}return y+(q.h-y)*(1-k);}
/* on: on a stair; o, v: how far the feet still are from where they should be, and how fast that changes (a soft spring, so there's never a jerk); m: how much you're moving; p, y: where you were */
var WSR={on:null,o:0,v:0,m:0,p:new V3(),y:0,sx:0,sy:0,off:0};
const wstSoft=(W,dt,k=12)=>{const e=Math.exp(-k*dt),j=(W.v+k*W.o)*dt;W.o=(W.o+j)*e;W.v=(W.v-k*j)*e;};
const wstFree=()=>!!fp&&!(fp.vy>0)&&!fp.swim&&!fp.sit&&!fp.inRocket&&!fp.dive&&!fp.board&&!fp.wr&&!fp.roll&&!fp.hs&&!flight&&!NEED.trip;
function wstRide(dt){const W=WSR;let q=null;if(wstFree())q=wstAt(fp.p,fp.y);const was=W.on;
  if(q&&!was&&fp.gnd!=null&&fp.y>fp.gnd+.03)q=null;/* still in the air */
  if(q){const mv=was===q.s.it?Math.hypot(q.x-W.sx,q.y-W.sy)/Math.max(dt,1e-3):1;W.m+=Math.sign((mv>.12?1:0)-W.m)*Math.min(Math.abs((mv>.12?1:0)-W.m),dt/.16);
    if(was!==q.s.it){W.on=q.s.it;W.m=1;const Y0=W.p.lengthSq()&&W.p.distanceTo(fp.p)*R<1.5?lotAt(q.s.F,W.p,W.y).H-q.s.base:q.Y;W.o=Math.max(-.6,Math.min(.6,Y0-wstSlope(q,W.m)));W.v=0;}
    wstSoft(W,dt);const P=wstOut(q.s,q.x,q.y,wstSlope(q,W.m)+W.o,_wsP);fp.y=P.length()-R;fp.p.copy(P).normalize();fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();fp.vy=0;fp.gnd=fp.y;W.sx=q.x;W.sy=q.y;W.off=0;}
  else{/* stepping off: down to the floor without a drop */if(was&&wstFree()&&fp.gnd!=null){W.o=W.y-fp.gnd;W.v=0;W.off=W.o>.004&&W.o<.36?1:0;}W.on=null;if(W.off){if(!wstFree()||!(fp.gnd!=null)||fp.y>fp.gnd+.36)W.off=0;else{wstSoft(W,dt);if(W.o<.002)W.off=0;const g=fp.gnd;fp.y=g+W.o;fp.vy=0;fp.gnd=fp.y;W.g=g;}}}
  W.p.copy(fp.p);W.y=fp.y;}
const _wsP=new V3();
{const w0=wrView;wrView=function(dt){try{wstRide(dt);}catch(e){if(!window._wsErr){window._wsErr=1;console.error('spiral',e);}}return w0(dt);};
 /* while you're on it your feet are where wstRide put them: not in the air, nothing to fall to */
 const g0=fpGround;fpGround=function(d,y=Infinity,tol=.42){if(fp&&d===fp.p&&y===fp.y&&WSR.on&&wstFree()&&wstAt(d,y))return y;return g0(d,y,tol);};}

/* ---- being led round the pole ---- */
/* the middle of the way: a bend over the first step, the circle r .48, a bend out over the landing. For the bends: points every few cm, which way they go, how far you can be to the right (+, away from the pole) and to the left of them */
const WST_RW=.48;
function wstWay(s){const k=s.R0+(s.up?'u':'');const c=s.p.way||(s.p.way={});if(c[k])return c[k];const{p}=s,mk=(ang,rev)=>{const q=WST_RW*Math.SQRT1_2,E=[1,.12],Q=[.558,.12],C=[q,q],L=[],n=30,C1=Math.cos(ang),S1=Math.sin(ang);
      for(let i=0;i<=n;i++){const t=i/n,u=(1-t)*(1-t)*E[0]+2*t*(1-t)*Q[0]+t*t*C[0],v=(1-t)*(1-t)*E[1]+2*t*(1-t)*Q[1]+t*t*C[1],w=rev?-v:v;L.push([u*C1-w*S1,u*S1+w*C1]);}if(rev)L.reverse();
      const l=[0],D=[];for(let i=1;i<=n;i++)l.push(l[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));for(let i=0;i<=n;i++){const A=L[Math.max(0,i-1)],B=L[Math.min(n,i+1)],m=Math.hypot(B[0]-A[0],B[1]-A[1]);D.push([(B[0]-A[0])/m,(B[1]-A[1])/m]);}
      const Y=rev?p.H:p.h,on=rev?wstOnL:(x,y)=>wstOn1(p,x,y),B=L.map(([x,y],i)=>[1,-1].map(g=>{let e=0;for(;e<1;e+=.02){const X=x+D[i][1]*g*e,Z=y-D[i][0]*g*e;if(wstHit(s,X,Z,Y)>0||(e>.12&&!on(X*.99,Z*.99)))break;}return Math.max(0,e-.02);}));return{L,l,D,B,len:l[n],n};};
  return c[k]={A:mk(p.am,0),C:mk(p.a1+Math.PI/4,1)};}
/* where you are along it: {z, t (metres along a bend, or the angle), e: metres to the right of it} and which way it goes there */
function wstSpot(q){if(q.z===2)return{z:2,t:q.a,e:q.r-WST_RW};const w=wstWay(q.s)[q.z===1?'A':'C'];let b=1e9,o=null;for(let i=0;i<w.n;i++){const A=w.L[i],B=w.L[i+1],x=B[0]-A[0],y=B[1]-A[1],l=x*x+y*y,k=Math.max(0,Math.min(1,((q.x-A[0])*x+(q.y-A[1])*y)/l)),X=q.x-A[0]-x*k,Z=q.y-A[1]-y*k,m=X*X+Z*Z;if(m<b){b=m;o={z:q.z,t:w.l[i]+Math.sqrt(l)*k,e:(X*y-Z*x)/Math.sqrt(l)};}}return o;}
function wstMid(s,o){if(o.z===2){const c=Math.cos(o.t),q=Math.sin(o.t);return{x:WST_RW*c,y:WST_RW*q,D:[-q,c],b:[.565-WST_RW,WST_RW-s.R0-.225]};}const w=wstWay(s)[o.z===1?'A':'C'],t=Math.max(0,Math.min(w.len,o.t));let i=0;while(i<w.n-1&&w.l[i+1]<t)i++;const k=(t-w.l[i])/(w.l[i+1]-w.l[i]),m=(A,j)=>A[i][j]+(A[i+1][j]-A[i][j])*k,x=o.t-t,D=[m(w.D,0),m(w.D,1)],l=Math.hypot(D[0],D[1]);D[0]/=l;D[1]/=l;return{x:m(w.L,0)+D[0]*x,y:m(w.L,1)+D[1]*x,D,b:[m(w.B,0),m(w.B,1)]};}
/* one step further along it: m metres (minus: down) */
function wstGo(s,o,m){const{p}=s,W=wstWay(s);let{z,t}=o;for(let i=0;i<4;i++){if(z===1){t+=m;if(t<=W.A.len)break;m=t-W.A.len;z=2;t=p.a0;}else if(z===2){t+=m/WST_RW;if(t<p.a0){m=(t-p.a0)*WST_RW;z=1;t=W.A.len;}else if(t>=p.a1){m=(t-p.a1)*WST_RW;z=3;t=0;}else break;}else{t+=m;if(t>=0)break;m=t;z=2;t=p.a1-1e-6;}}return{z,t,e:o.e};}
/* dir: 1 up, -1 down, 0 not yet; k: the keys held; f: the way you face in the lot view; look: when the mouse last turned you; out: just walked off it, with those keys still down */
var WSW={dir:0,k:0,look:0,out:null,f:null,da:0};
const wstKeys=()=>{const h=(...a)=>a.some(c=>keys.has(c))?1:0;return h('KeyW','ArrowUp')|h('KeyS','ArrowDown')<<1|h('KeyA','ArrowLeft')<<2|h('KeyD','ArrowRight')<<3;};
/* true: it moved you (or held you), false: walk as usual */
function wstWalk(dt,fw,st){const W=WSW,lot=LOTCAM.on;if(!fw&&!st){W.dir=0;W.k=0;W.da=0;W.out=null;W.f=null;return false;}if(!wstFree()||fp.jy||scope||dlg||!$('inv').hidden||!$('diary').hidden||!wstAll().length)return false;
  const k=lot?wstKeys():0,q=wstAt(fp.p,fp.y),up=fp.p;if(k!==W.k){W.k=k;W.dir=0;W.out=null;}
  /* the way you want to go */let v;if(lot){const cf=lotCamFwd(fp.up||fp.p),cr=new V3().crossVectors(cf,fp.up||fp.p).normalize(),a=(k&1)-(k>>1&1),b=(k>>3&1)-(k>>2&1);v=cf.multiplyScalar(a).addScaledVector(cr,b);if(v.lengthSq()<1e-6)v=fp.f.clone();}else v=fp.f.clone().multiplyScalar(fw).addScaledVector(new V3().crossVectors(fp.f,up).normalize(),st);
  if(!q){W.dir=0;W.da=0;/* the lot's view doesn't turn with you: the same key would walk you straight back onto it. So you go on to just beside it and wait there for another key */if(lot&&W.out){const s=W.out,n=wstFlat(s,v),l=Math.hypot(...n)||1,L=lotAt(s.F,fp.p,fp.y),[x,y]=wstIn(s,L.X-(s.it.i+.5-s.F.w/2)*T,L.Z-(s.it.j+.5-s.F.h/2)*T),X=x+n[0]/l*.3,Z=y+n[1]/l*.3;const e=Math.max(Math.abs(x),Math.abs(y));if(e>1.9)W.out=null;else if(Math.max(Math.abs(X),Math.abs(Z))<Math.max(1.02,e-.05)){if(W.f)fp.f.copy(W.f).addScaledVector(up,-W.f.dot(up)).normalize();return e>1.16;}}return false;}
  const s=q.s,n=wstFlat(s,v),l=Math.hypot(...n)||1,o=wstSpot(q),M=wstMid(s,o),al=(n[0]*M.D[0]+n[1]*M.D[1])/l;
  if(!W.dir){if(o.z!==2&&Math.abs(al)<.36)return false;W.dir=al>=0?1:-1;}else if(!lot&&al*W.dir<-.3){W.dir=-W.dir;}else if(!lot&&o.z!==2&&Math.abs(al)<.2){W.dir=0;return false;}
  /* how fast: easy on the treads (easier the steeper they are), as usual at both ends */const run=(keys.has('ShiftLeft')||keys.has('ShiftRight'))&&needRunOK()?(NEED.run=true,1):0,A=wstWay(s),f=o.z===2?0:Math.max(0,Math.min(1,(o.z===1?A.A.len-o.t:o.t)/.55)),V0=(run?1.85:1.2)*Math.min(1,1.05*WST_RW*s.p.d/s.p.h),V=(V0+((run?4.5:2.6)-V0)*f*f)*buffMul('speed');let m=V*dt;
  /* first towards the middle as far as the railings ask for it, then on */const side=e=>e>=0?0:1,B=M.b[side(o.e)],over=Math.abs(o.e)-B;if(over>0){const c=Math.min(m,over);o.e-=Math.sign(o.e)*c;m-=c;}
  let N=o;if(m>1e-6){N=wstGo(s,o,m*W.dir);N.e=Math.sign(o.e)*Math.max(0,Math.abs(o.e)-m*.6);}const Q=wstMid(s,N),b=Q.b[side(N.e)];if(Math.abs(N.e)>b)N.e=Math.sign(N.e)*Math.max(b,Math.abs(N.e)-V*dt);
  const x=Q.x+Q.D[1]*N.e,y=Q.y-Q.D[0]*N.e,P=wstOut(s,x,y,q.Y,new V3()),np=P.clone().normalize(),ny=P.length()-R;
  /* a wall or a table at one of its ends: then you walk as usual */if(N.z!==2){if(fpCross(fp.p,np,fp.y))return false;const c=fpBlocked(np,fp.y);if(c>0&&!(c<fpBlocked(fp.p,fp.y)-1e-5)&&wstHit(s,x,y,q.Y)<=0)return false;}
  fp.p.copy(np);fp.y=ny;/* you turn with the way */let da=Math.atan2(M.D[0]*Q.D[1]-M.D[1]*Q.D[0],M.D[0]*Q.D[0]+M.D[1]*Q.D[1])*s.w;const D=wstVec(s,Q.D[0]*W.dir,Q.D[1]*W.dir).normalize();
  if(lot){if(!W.f)W.f=fp.f.clone();fp.f.copy(W.f).lerp(D,Math.min(1,dt*12));}else{W.da+=da;da=W.da*(1-Math.exp(-dt*12));W.da-=da;fp.f.applyAxisAngle(fp.p,da);/* and look along it again, a little ahead, once the mouse is still */if(performance.now()-W.look>350){const A=wstMid(s,wstGo(s,N,.16*W.dir)).D,wv=v.applyAxisAngle(fp.p,da).normalize(),e=Math.atan2(new V3().crossVectors(wv,D.copy(wstVec(s,A[0]*W.dir,A[1]*W.dir)).normalize()).dot(fp.p),wv.dot(D));fp.f.applyAxisAngle(fp.p,e*Math.min(1,dt*2.6));}}
  fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();if(lot)W.f=fp.f.clone();W.out=lot&&(N.z===3&&N.t>=A.C.len-.02||N.z===1&&N.t<=.02)?s:W.out;return true;}
{const f0=fpStep;fpStep=function(dt,fw,st){let r=false;try{r=!!fp&&wstWalk(dt,fw,st);}catch(e){if(!window._wsEr2){window._wsEr2=1;console.error('spiral',e);}}if(!r)f0(dt,fw,st);};
 const l0=fpLook;fpLook=function(x,y){if(x||y)WSW.look=performance.now();l0(x,y);};}

/* ---- Little's feet ---- while he's led up or down, each shoe is set on a step and stays there till the leg behind lets go (legs: the wall ride's curves, uWl, uLg, uLq, 12s3).
   All of it comes from how far along he is: g counts steps (whole at the middle of one: 0 the floor, 1 the first step, 2..N+1 the treads), so nothing slides and nothing has to be remembered but a turn back */
function wstG(s,o){const{p}=s,c=WST_RW*p.d;return o.z===1?1.5-(wstWay(s).A.len-o.t)/c:o.z===2?(o.t-p.a0)/p.d+1.5:p.N+1.5+o.t/c;}
/* a place at g on the way, e to the right of its middle: [x, y, height, which way it goes there] */
function wstFoot(s,g,e){const{p}=s,c=WST_RW*p.d,w=wstWay(s),o=g<1.5?{z:1,t:w.A.len-(1.5-g)*c}:g<p.N+1.5?{z:2,t:p.a0+(g-1.5)*p.d}:{z:3,t:(g-p.N-1.5)*c},M=wstMid(s,o);
  return[M.x+M.D[1]*e,M.y-M.D[0]*e,o.z===1?(o.t>.01?p.h:0):o.z===3?p.H:wstY(p,Math.min(p.a1-1e-6,o.t)),M.D];}
{const h0=littleHeld,cl=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);},ON=.62,OFF=.66,up=new V3(0,1,0);
littleHeld=function(T,dt,st){const r=h0(T,dt,st),U=T.U,S=LITTLE.S;if(T!==TOON.av)return r;const A=T.stp||(T.stp={k:0,dir:0,m:1,o:[new V3(),new V3()],P:[null,null],s:null});
  const free=!!fp&&!st.dv&&!T.wl&&!T.drLeg&&!T.stLeg&&!T.dvOn&&!(st.zen>0)&&!st.sit,q=free&&WSR.on&&WSW.dir&&st.speed>.05?wstAt(fp.p,fp.y):null;
  A.k=free?Math.max(0,Math.min(1,A.k+(q?dt:-dt)/.13)):0;if(A.k<=0){if(A.on){A.on=0;A.s=null;if(!T.wl&&!T.drLeg&&!T.stLeg&&!T.dvOn)U.uWl.value=0;}return r;}
  const k=A.k,fresh=!A.on;A.on=1;if(q){const o=wstSpot(q),g=wstG(q.s,o),c=WST_RW*q.s.p.d,ru=T.run>.5&&c<.34?2:1;if(fresh||A.s!==q.s.it){A.P=[null,null];A.dir=0;}A.s=q.s.it;A.Q=q.s;A.g=g;A.e=o.e;A.new=A.dir!==WSW.dir||A.m!==ru;A.dir=WSW.dir;A.m=ru;}else A.new=false;
  const s=A.Q,{dir,m,g}=A,sink=.16*s.p.h*m*k;T.mov.position.y-=sink;T.mov.updateMatrix();T.root.updateWorldMatrix(true,false);
  const Mi=T.root.matrixWorld.clone().multiply(T.mov.matrix).invert(),toM=v=>{v.applyMatrix4(Mi);v.y+=.5*S;return v.multiplyScalar(1/S);},dirM=v=>v.transformDirection(Mi);
  for(let i=0;i<2;i++){const sd=i?1:-1,w=(((dir*g/m-i+ON)%2)+2)%2,u=w-ON,n=g-dir*m*u-(dir>0?.16:0)/* his toes just short of the next riser */,sw=u>OFF,z=sw?(u-OFF)/(2-ON-OFF):0,E=A.e-sd*dir*s.w*.0965*S*.8;
    const a=wstFoot(s,n,E),b=sw?wstFoot(s,n+2*m*dir,E):a,e=cl(0,1,z),c=sw?wstFoot(s,n+2*m*dir*e,E):a;
    /* going up the foot rises first, going down it goes out first */const y=a[2]+(b[2]-a[2])*(b[2]>a[2]?cl(0,.62,z):cl(.38,1,z))+(sw?.075*Math.sin(Math.PI*z):0),P=new V3(c[0],c[1],y);
    if(A.new&&A.P[i])A.o[i].add(A.P[i]).sub(P);else if(!A.P[i])A.o[i].set(0,0,0);A.o[i].multiplyScalar(Math.exp(-dt*13));if(A.o[i].length()>.7)A.o[i].setLength(.7);A.P[i]=P.clone();P.add(A.o[i]);
    /* heel: up behind him as he leaves, toes first going down */const th=dir>0?(sw?.55*(1-cl(.1,.75,z)):.55*cl(.30,OFF,u)):(sw?.50*(1-cl(.1,.4,z))+.42*cl(.45,.9,z):.42*(1-cl(-ON,-ON+.25,u))+.50*cl(.38,OFF,u));
    const H=LW.hip[i],D=wstVec(s,c[3][0]*dir,c[3][1]*dir),N=dirM(s.F.c.clone()),Tb=dirM(D.addScaledVector(wstVec(s,c[3][1],-c[3][0]).multiplyScalar(-sd*dir*s.w),.14));Tb.addScaledVector(N,-Tb.dot(N)).normalize();
    const X=new V3().crossVectors(N,Tb);N.applyAxisAngle(X,th);Tb.applyAxisAngle(X,th);const F=toM(wstOut(s,P.x,P.y,P.z+.004,new V3())).addScaledVector(N,.105).addScaledVector(Tb,-LW.BALL),HA=F.clone().sub(H),l0=HA.length();if(l0>.46){HA.multiplyScalar(.46/l0);F.copy(H).add(HA);}
    const l=Math.min(.46,l0),dv=HA.clone().multiplyScalar(1/Math.max(l,1e-4)),kn=new V3(sd*.14,.10,1);kn.addScaledVector(dv,-kn.dot(dv)).normalize();const bend=.92*Math.sqrt(Math.max(0,.205*.205-l*l))+.02,l3=Math.max(l/3,.05);
    U.uLg.value[i*3].copy(F);U.uLg.value[i*3+1].copy(H).addScaledVector(HA,.36).addScaledVector(kn,bend*1.2);U.uLg.value[i*3+2].copy(F).addScaledVector(N,l3).addScaledVector(kn,bend*.55);const Q=lwTurn(LW.toe[i],N,Tb);U.uLq.value[i].set(Q.x,Q.y,Q.z,Q.w);
    /* his arms swing with it */if(!i&&q)T.ph=Math.PI*(w-.5);}
  U.uWl.value=k;U.uUb.value.set(0,0,0);U.uHr.value=0;return r;};}
