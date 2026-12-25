/* ---------- where the district's people can walk (13c4b) ----------
   Every storey of a lot has its own grid of cells (NCW.RG m, x and z in metres from the lot's middle), stairs join them; between the lots there's one grid of the streets (NCB.sg, cells of NCW.SC m in the district's metres).
   A place: {id lot or null, l storey, x, z}. ncbLoc(p) = the place of a world point. ncbTrip(a, b) → world points to walk through, or null: out of one building, along the streets, into the other, up the stairs.
   NCB.ways: lot → {F, lv [grids], st [stairs], E}; made again a moment after something changed (ncbWaysDirty(lot)), a little a frame. A person walks on N.V = ncbV(N): the kit of 13n5 asks it for the way and the floor. */
var NCW={RG:.25,SC:.8,SH:88,M:2.5};NCB.ways=new Map();NCB.sg=null;
var ncbWay,ncbTrip,ncbLoc,ncbSpotAt,ncbV,ncbWaysDirty,ncbNear;
{
const RG=NCW.RG,KN=.42/RG,SK=.42/NCW.SC/* .42 = NC, the cell navWay thinks in (13n5) */,_d=new V3(),_p=new V3();
const yOf=l=>l*WALL_H+.04;
/* the point x, z metres from the lot's middle on storey l */
const wp=(W,l,x,z)=>{const F=W.F;if(l>0)return lp(F,x/T+F.w/2,z/T+F.h/2,yOf(l));const p=lp(F,x/T+F.w/2,z/T+F.h/2,.04),G=W.lv[0];if(!G)return p;const k=ck(G,x,z);return k>=0&&G.y?p.setLength(R+G.y[k]):p;};
const ck=(G,x,z)=>{const i=Math.round(x/RG)+G.h,j=Math.round(z/RG)+G.h;return i<0||j<0||i>=G.n||j>=G.n?-1:j*G.n+i;};
/* the nearest free cell, at most r m off */
function near(G,x,z,r=1,lab){const i0=Math.round(x/RG)+G.h,j0=Math.round(z/RG)+G.h,q=Math.ceil(r/RG);let b=null,bd=1e9;for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++){const X=i0+i,J=j0+j;if(X<0||J<0||X>=G.n||J>=G.n)continue;const k=J*G.n+X;if(!G.ok[k]||lab!=null&&G.cc[k]!==lab)continue;const px=(X-G.h)*RG,pz=(J-G.h)*RG,d=Math.hypot(px-x,pz-z)+(G.ok[k]<2?.12:0);if(d<=r&&d<bd){bd=d;b=[px,pz,k];}}return b;}
/* a stair's walking line: [x, z, y over its own floor] in the lot's metres, foot first */
function stairLine(W,it){const F=W.F,hw=F.w*T/2,hh=F.h*T/2,th=(it.rot||0)*Math.PI/2,c=Math.cos(th),s=Math.sin(th),X=(it.i+.5)*T-hw,Z=(it.j+.5)*T-hh,o=(x,z,y)=>[X+x*c+z*s,Z-x*s+z*c,y];let P;
  if(it.type==='ladder')return null;if(it.type==='spiral'){const p=wstPlanOf(it),sd=wstSide(it.lk);P=[];const a0=p.a0-.8,a1=p.a1+.78,q=(a,r,y)=>P.push([sd*Math.cos(a)*r,-Math.sin(a)*r,y]);q(a0,1.25,0);for(let a=a0+.3;a<a1;a+=.42)q(a,.52,wstY(p,a));P.push([0,-.6,p.H],[0,-1.35,p.H]);}
  else{const B=stairBox(it);if(!B||B.length<4)return null;const L=B.map(b=>[(b[0]+b[1])/2,(b[2]+b[3])/2,b[4]]).sort((a,b)=>a[2]-b[2]),a=L[0],b=L[1],y=L[L.length-1],z=L[L.length-2],u=(p,q,m)=>{const l=Math.hypot(p[0]-q[0],p[1]-q[1])||1;return[p[0]+(p[0]-q[0])/l*m,p[1]+(p[1]-q[1])/l*m];};P=[[...u(a,b,.55),0],...L,[...u(y,z,.60),y[2]]];}
  return P.map(q=>o(...q));}
/* ---- a lot's grids ---- */
function*make(id){const F=LF.get(id);if(!F)return null;const hw=F.w*T/2,hh=F.h*T/2;let top=0;for(const f of Object.values(state.floors))if(f.lot===id&&!f.ceil)top=Math.max(top,f.l||0);const W={id,F,lv:[],st:[],top};
  const byl=[...Array(top+1)].map(()=>({w:[],i:[]}));for(const[k,w]of Object.entries(state.walls))if(w.lot===id&&!w.bp&&(w.l||0)<=top)byl[w.l||0].w.push([k,w]);for(const[k,r]of Object.entries(state.items))if(r.lot===id&&!r.bp&&(r.l||0)<=top)byl[r.l||0].i.push([k,r]);
  for(let l=0;l<=top;l++){const h=Math.ceil((Math.max(F.w,F.h)*T/2+(l?0:NCW.M))/RG),n=2*h+1,ok=new Uint8Array(n*n),G={n,h,ok,l,y:null};if(!l)G.y=new Float32Array(n*n);W.lv.push(G);
    for(let j=0;j<n;j++){for(let i=0;i<n;i++){const x=(i-h)*RG,z=(j-h)*RG,k=j*n+i;if(!l){_d.copy(lp(F,x/T+F.w/2,z/T+F.h/2,.04)).normalize();const g=groundH(_d);G.y[k]=g;ok[k]=g<-.16&&(Math.abs(x)>hw||Math.abs(z)>hh)?0:2;}
        else{const a=Math.floor(x/T+F.w/2),b=Math.floor(z/T+F.h/2);ok[k]=Math.abs(x)<hw-.05&&Math.abs(z)<hh-.05&&state.floors[fk(id,a,b,l)]?2:0;}}if(j%(l?20:5)===4)yield;}
    const box=(x0,z0,x1,z1,f)=>{for(let j=Math.max(0,Math.floor(z0/RG)+h);j<=Math.min(n-1,Math.ceil(z1/RG)+h);j++)for(let i=Math.max(0,Math.floor(x0/RG)+h);i<=Math.min(n-1,Math.ceil(x1/RG)+h);i++){const k=j*n+i;if(ok[k]&&f((i-h)*RG,(j-h)*RG))ok[k]=0;}};
    let c=0;for(const[k,w]of byl[l].w){const a=wallP(w,0),b=wallP(w,1),ax=a[0]*T-hw,az=a[1]*T-hh,bx=b[0]*T-hw,bz=b[1]*T-hh,L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,Q=(doorsOn(k)||[]).filter(q=>!q.d.bp).map(q=>{const p=(q.p1-q.p0)*L,m=p<.72?.10:.20;return[q.p0*L+m,q.p1*L-m];});
      box(Math.min(ax,bx)-.3,Math.min(az,bz)-.3,Math.max(ax,bx)+.3,Math.max(az,bz)+.3,(x,z)=>{const s=(x-ax)*ux+(z-az)*uz,o=Math.abs((x-ax)*uz-(z-az)*ux);for(const q of Q)if(s>q[0]&&s<q[1])return false;return Math.hypot(o,Math.max(0,-s,s-L))<.27;});if(++c%14===0)yield;}
    for(const[k,r]of byl[l].i){const D=ITEM_BY[r.type];if(!D||r.y||D.wall||D.over||D.pipe||D.ceil||r.type==='roof')continue;const f=footRect(r),x0=f.x0*T-hw,x1=f.x1*T-hw,z0=f.y0*T-hh,z1=f.y1*T-hh;
      if(D.stairs){box(x0-.1,z0-.1,x1+.1,z1+.1,(x,z)=>x>x0-.12&&x<x1+.12&&z>z0-.12&&z<z1+.12);const P=stairLine(W,r);if(P)W.st.push({k,l,P});}else{const o=objs.items.get(k);box(x0-.3,z0-.3,x1+.3,z1+.3,(x,z)=>o?itemPen(k,wp(W,l,x,z).setLength(wp(W,l,x,z).length()+.3))>.01:x>x0&&x<x1&&z>z0&&z<z1);}yield;}
    /* the hole over the stairs below */if(l)for(const[,r]of byl[l-1].i)if(ITEM_BY[r.type]?.stairs){const x0=r.i*T-hw,z0=r.j*T-hh;box(x0,z0,x0+T,z0+T,(x,z)=>x>x0+.02&&x<x0+T-.02&&z>z0+.02&&z<z0+T-.02);}
    for(let i=0;i<n;i++)ok[i]=ok[(n-1)*n+i]=ok[i*n]=ok[i*n+n-1]=0;for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const k=j*n+i;if(ok[k]&&(!ok[k-1]||!ok[k+1]||!ok[k-n]||!ok[k+n]))ok[k]=1;}
    /* which cells hang together */const cc=G.cc=new Int16Array(n*n).fill(-1);let m=0;const Q=[];for(let s=0;s<n*n;s++){if(!ok[s]||cc[s]>=0)continue;cc[s]=m;Q.push(s);while(Q.length){const k=Q.pop();for(const e of[1,-1,n,-n])if(ok[k+e]&&cc[k+e]<0){cc[k+e]=m;Q.push(k+e);}}m++;}yield;}
  /* the stairs as links between them */
  W.E=[];for(const s of W.st){const a=s.P[0],b=s.P[s.P.length-1],A=near(W.lv[s.l],a[0],a[1],.7),B=W.lv[s.l+1]&&near(W.lv[s.l+1],b[0],b[1],.7);if(!A||!B)continue;const y0=s.l*WALL_H+.04;const pts=s.P.map(q=>lp(F,q[0]/T+F.w/2,q[1]/T+F.h/2,y0+q[2]));W.E.push({a:[s.l,W.lv[s.l].cc[A[2]]],b:[s.l+1,W.lv[s.l+1].cc[B[2]]],A,B,pts});}
  /* ways out: free places on the open ground round it */
  W.out=[];const G=W.lv[0];for(const[x,z]of[[0,1],[0,-1],[1,0],[-1,0],[.6,1],[-.6,1],[.6,-1],[-.6,-1],[1,.6],[1,-.6],[-1,.6],[-1,-.6]]){const X=x===1||x===-1?x*(hw+1.6):x*hw,Z=z===1||z===-1?z*(hh+1.6):z*hh,e=near(G,X,Z,1);if(e)W.out.push(e);}return W;}
const label=(W,l,x,z,r=1.1)=>{const G=W.lv[l];if(!G)return null;const e=near(G,x,z,r);return e?[e,G.cc[e[2]]]:null;};
const leg=(W,l,a,b)=>{const G=W.lv[l],w=navWay(G,a[0]*KN,a[1]*KN,b[0]*KN,b[1]*KN);return w&&w.map(q=>wp(W,l,q[0]/KN,q[1]/KN));};
/* inside one lot: points, or null. a, b {l, x, z} */
ncbWay=(W,a,b)=>{const A=label(W,a.l,a.x,a.z),B=label(W,b.l,b.x,b.z);if(!A||!B)return null;const key=(l,c)=>l*1000+c,s=key(a.l,A[1]),t=key(b.l,B[1]),from=new Map([[s,null]]),Q=[s];while(Q.length&&!from.has(t)){const k=Q.shift();for(const e of W.E)for(const d of[0,1]){const u=key(...(d?e.b:e.a)),v=key(...(d?e.a:e.b));if(u===k&&!from.has(v)){from.set(v,[e,d,u]);Q.push(v);}}}if(!from.has(t))return null;
  const H=[];for(let k=t;from.get(k);k=from.get(k)[2])H.unshift(from.get(k));let l=a.l,p=A[0];const O=[];for(const[e,d]of H){const q=d?e.B:e.A,w=leg(W,l,p,q);if(!w)return null;O.push(...w,...(d?e.pts.slice().reverse():e.pts));l=d?e.a[0]:e.b[0];p=d?e.A:e.B;}const w=leg(W,l,p,B[0]);if(!w)return null;O.push(...w);return O;};
/* ---- the streets ---- */
function*streets(){const h=NCW.SH,n=2*h+1,ok=new Uint8Array(n*n),S=NCW.SC,G={n,h,ok};for(let j=0;j<n;j++){for(let i=0;i<n;i++){const x=(i-h)*S,z=(j-h)*S;ncbD(x,z,_d);const p=cityPen(_d);if(p>.0)continue;const g=groundH(_d);if(g<-.1||g>1)continue;const road=aveDist(_d)<AVE_ROAD-.3||NCB_ST.some(([a,b,c,e])=>c-a>e-b?x>a&&x<c&&z>b+1&&z<e-1:z>b&&z<e&&x>a+1&&x<c-1);ok[j*n+i]=road?1:2;if(i===80)yield;}yield;}
  const cut=(cx,cz,r,f)=>{for(let j=Math.max(0,Math.floor((cz-r)/S)+h);j<=Math.min(n-1,Math.ceil((cz+r)/S)+h);j++)for(let i=Math.max(0,Math.floor((cx-r)/S)+h);i<=Math.min(n-1,Math.ceil((cx+r)/S)+h);i++){const k=j*n+i;if(ok[k]&&f((i-h)*S,(j-h)*S))ok[k]=0;}};
  for(const[id,F]of LF){const L=state.lots[id];if(F.c.dot(NCB_C)<.86||!L)continue;const[x,z]=ncbXZ(F.c);if(L.owner!=='you'&&L.owner!=='client')continue;cut(x,z,Math.hypot(F.w,F.h)*T/2+1,(a,b)=>insideLot(F,ncbD(a,b,_d),.45));yield;}
  for(const[k,r]of Object.entries(state.items)){if(r.lot||!r.p||r.type==='csale')continue;_d.set(...r.p).normalize();if(_d.dot(NCB_C)<.86)continue;const[x,z]=ncbXZ(_d),q=r.type==='cpark'?0:Math.min(9,radOf(r.type)*2+1);if(q)cut(x,z,q,(a,b)=>itemPen(k,ncbP(a,b,.4,_p))>-.0+.01);yield;}
  return G;}
const sway=(a,b)=>{const G=NCB.sg;if(!G)return null;const w=navWay(G,a[0]*SK,a[1]*SK,b[0]*SK,b[1]*SK);if(!w)return null;const O=[];let p=a;for(const q0 of w){const q=[q0[0]/SK,q0[1]/SK],l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.ceil(l/3));for(let i=1;i<=n;i++){const x=p[0]+(q[0]-p[0])*i/n,z=p[1]+(q[1]-p[1])*i/n;ncbD(x,z,_d);O.push(ncbP(x,z,Math.max(0,groundH(_d))));}p=q;}return O;};
/* where a world point is */
ncbLoc=p=>{const d=_d.copy(p).normalize();for(const[id,W]of NCB.ways){const F=W.F;if(F.c.dot(d)<.9)continue;const L=lotLocal(F,d);if(!L)continue;if(Math.abs(L.X)>F.w*T/2+.4||Math.abs(L.Z)>F.h*T/2+.4)continue;const y=p.dot(F.c)-(R-(F.s||0))-.04,l=Math.max(0,Math.min(W.top,Math.round(y/WALL_H)));/* higher up, straight over the plane */const v=_p.copy(p).addScaledVector(F.c,-(R-(F.s||0)));return{id,l,x:v.dot(F.ex),z:v.dot(F.ez)};}const q=ncbXZ(d);return{id:null,x:q[0],z:q[1]};};
/* out of a building to the open ground nearest to t (district metres): [points, where that is] */
function exit(W,a,t){const L=W.out.map(e=>{const q=ncbXZ(_d.copy(wp(W,0,e[0],e[1])).normalize());return{e,q,d:Math.hypot(q[0]-t[0],q[1]-t[1])+Math.hypot(e[0]-(a.x||0),e[1]-(a.z||0))*.7};}).sort((x,y)=>x.d-y.d);for(const o of L){const w=ncbWay(W,a,{l:0,x:o.e[0],z:o.e[1]});if(w)return[w,o.q,o.e];}return null;}
ncbTrip=(a,b)=>{if(a.id&&a.id===b.id){const W=NCB.ways.get(a.id);return W?ncbWay(W,a,b):null;}const mid=q=>{if(!q.id)return[q.x,q.z];const F=LF.get(q.id);return F?ncbXZ(F.c):[0,0];};let A=[a.x,a.z],B=[b.x,b.z],O=[],E=null;
  if(a.id){const W=NCB.ways.get(a.id),e=W&&exit(W,a,mid(b));if(!e)return null;O=e[0];A=e[1];}if(b.id){const W=NCB.ways.get(b.id),e=W&&exit(W,b,A);if(!e)return null;/* the same way back in */E=ncbWay(W,{l:0,x:e[2][0],z:e[2][1]},b);if(!E)return null;B=e[1];}const s=sway(A,B);if(!s)return null;O.push(...s);if(E)O.push(...E);return O;};
/* what the walking kit asks: the way to a spot, and how high the floor is on it */
ncbV=N=>{const V={R,pts:null,way(M,s){let P=null;try{P=ncbTrip(ncbLoc(M.p),s.loc||(s.loc=ncbLoc(s.p)));}catch(e){}M.lost=P?0:(M.lost||0)+1;if(!P)P=[s.p.clone()];else if(s.loc&&s.loc.id&&P.length)P[P.length-1]=P[P.length-1];V.pts=[M.p.clone(),...P];return P.map(q=>[q.clone().normalize(),null]);},
  floor(d){const P=V.pts;if(!P)return N.p.length()-R;const i=Math.min(P.length-1,N.wi+1),a=P[i-1]||P[0],b=P[i];/* where the ray of d meets the line a-b */const ab=_p.copy(b).sub(a),l=ab.lengthSq();if(l<1e-6)return b.length()-R;const la=a.dot(d),pa=_wa.copy(d).multiplyScalar(la).sub(a);let t=pa.dot(ab)/l;/* one step nearer: along the ray at that height */t=Math.max(0,Math.min(1,t));return a.length()+(b.length()-a.length())*t-(t*(1-t)*l/(2*R))-R;}};return V;};
const _wa=new V3();
ncbNear=(W,l,x,z,r,lab)=>{const G=W.lv[l];return G?near(G,x,z,r,lab):null;};
/* a spot to stand on: storey l, x, z in the lot's metres, looking at (lx, lz) */
ncbSpotAt=(W,l,x,z,lx,lz,r=.55)=>{const G=W.lv[l],e=G&&near(G,x,z,r);if(!e)return null;const p=wp(W,l,e[0],e[1]),f=wp(W,l,lx,lz).sub(p),u=_d.copy(p).normalize();f.addScaledVector(u,-f.dot(u));if(f.lengthSq()<1e-6)f.copy(W.F.ez);return{p,f:f.normalize(),at:W.id,loc:{id:W.id,l,x:e[0],z:e[1]}};};
/* ---- made again when something changed ---- */
const want=new Set();let job=null,sgJob=null,sgWant=true;
ncbWaysDirty=lot=>{if(lot)want.add(lot);else{for(const k of NCB.lots())want.add(k);sgWant=true;}};
NCB.reads.push(()=>{const L=NCB.lots();for(const k of L)want.add(k);for(const k of[...NCB.ways.keys()])if(!L.includes(k))NCB.ways.delete(k);const sig=L.join()+NCB.box.length+'|'+JSON.stringify(NCB.box);if(sig!==NCB.sgs){NCB.sgs=sig;sgWant=true;}});
NCB.enters.push(on=>{if(on){NCB.ways.clear();NCB.sg=null;NCB.sgs='';sgWant=true;job=sgJob=null;}});
/* all of it now (tests), or ms at a time */
NCB.wayWork=ms=>{const t0=performance.now();while(ms==null||performance.now()-t0<ms){if(sgJob){const r=sgJob.next();if(r.done){NCB.sg=r.value;sgJob=null;}continue;}if(job){const r=job.g.next();if(r.done){if(r.value)NCB.ways.set(job.id,r.value);else NCB.ways.delete(job.id);NCB.wv=(NCB.wv||0)+1;for(const f of NCB.waysNew)f(job.id);job=null;}continue;}if(sgWant){sgWant=false;sgJob=streets();continue;}if(want.size){const id=want.values().next().value;want.delete(id);job={id,g:make(id)};continue;}return true;}return false;};
NCB.waysNew=[];
NCB.ticks.push(()=>{NCB.wayWork(LND&&LND.on?6:1.6);});
}
