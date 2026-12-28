/* ---------- firearms: drawing layer for the fast ones (13zx-guns-b1 submachine guns, -b2 automatic rifles) ----------
   GB.kit(K) puts gun words on the kit of the tools (tkKit, 13zx-tools). Everything is said in the gun's own metres: grip at the origin, +z the way it shoots, +y up, +x its left side.
     side(pts,w,mat,o)   a plate seen from the side: pts [z,y,round corner], w thick across, o.x where its middle is, o.holes
     turn(pf,mat,o)      turned round the line of the barrel: pf [r,z] from back to front; o.bore = a real hole in the front end, o.back = one in the back
     body(keys,mat,o)    a stock: keys [z, y, half width, half height, x] · post(keys,mat,o) the same standing up: [y, z, half width, half depth, x] (grips)
     jacket(...)         a tube with real holes round a barrel · rail, ribs, scr (screw), pin, coil, cart (a round), tag (raised letters), stitch
   GB.build(def) draws a gun part by part: make(K) calls K.part(name,[pivot],draw) (drawn where it sits in the gun) and K.pt(name,[x,y,z],[direction]). */
var GB=window.GB||{L:{}};
{
/* a paint, looked up when it's used: this file runs before the tools' kit */
const P=(m,c,w=0,t=0,e=0)=>({get m(){return TM[m];},c,w,t,e}),PI=Math.PI,S=Math.sin,C=Math.cos;
/* corners of a line rounded off: [a,b,r] */
const fil=(pts,st=4)=>{const n=pts.length,R=[];for(let i=0;i<n;i++){const[a,b,r]=pts[i];if(!r){R.push([a,b]);continue;}const p=pts[(i+n-1)%n],q=pts[(i+1)%n];let ux=p[0]-a,uy=p[1]-b,vx=q[0]-a,vy=q[1]-b;const lu=Math.hypot(ux,uy),lv=Math.hypot(vx,vy);ux/=lu;uy/=lu;vx/=lv;vy/=lv;const an=Math.acos(Math.max(-1,Math.min(1,ux*vx+uy*vy))),d=Math.min(r/Math.tan(an/2),lu*.49,lv*.49);const A=[a+ux*d,b+uy*d],B=[a+vx*d,b+vy*d];
  for(let k=0;k<=st;k++){const t=k/st,s=1-t;R.push([A[0]*s*s+2*a*s*t+B[0]*t*t,A[1]*s*s+2*b*s*t+B[1]*t*t]);}}return R;};
GB.fil=fil;GB.P=P;
const circ=(z,y,r,n=10,sy=1)=>[...Array(n)].map((_,i)=>[z+C(i/n*2*PI)*r,y+S(i/n*2*PI)*r*sy]);
const slot=(z0,z1,y,h)=>fil([[z0,y-h/2,h*.45],[z1,y-h/2,h*.45],[z1,y+h/2,h*.45],[z0,y+h/2,h*.45]],3);
GB.circ=circ;GB.slot=slot;
const INK=P('paint','#0d0b10');
/* the far version (K.near false): few sides, small things left out */
const thin=K0=>{const K=Object.create(K0),sm=f=>f;K.lathe=(pf,n,m,o={})=>{let R=0,a=1e9,b=-1e9;for(const q of pf){R=Math.max(R,q[0]);a=Math.min(a,q[1]);b=Math.max(b,q[1]);}if(R<.0088||b-a<.016&&R<.034)return K;const L=pf.filter((q,i)=>i===0||i===pf.length-1||(pf.length>6?i===Math.round(pf.length/3)||i===Math.round(pf.length*2/3):1));if(pf.length>9){let r=0;for(const q of pf)r+=q[0]/pf.length;K0.lathe([[r,a],[r,b]],6,m,{...o,cap:1});}else K0.lathe(L,6,m,{...o,cap:1,dome:0});return K;};
  K.ball=(r,m,o={})=>{if(r>.012)K0.ball(r,m,{...o,seg:6,lat:3});return K;};K.ring=(R,r,m,o={})=>{if(R>.016&&r>.004)K0.ring(R,r,m,{...o,n:8,seg:3});return K;};K.tube=(p,r,n,m,o={})=>{if(typeof r!=='number'||r<.0038)return K;const c=p.filter((q,i)=>i%2===0||i===p.length-1);K0.tube(p.length>4?c:p,r,3,m,{...o,n:p.length>2?Math.min(6,p.length*2):2});return K;};
  K.box=(w,h,d,m,o={})=>{const x=w/2,y=h/2,z=d/2;if(w+h+d>.075)K0.raw([[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z],[-x,y,-z],[x,y,-z],[x,y,z],[-x,y,z]],[[0,1,2,3],[7,6,5,4],[4,5,1,0],[6,7,3,2],[5,6,2,1],[7,4,0,3]],m,{cr:20});return K;};K.cut=(p,d,m,o={})=>K;K.sheet=()=>K;K.rivet=()=>K;K.screw=()=>K;return K;};
GB.kit=K0=>{const far=K0.near===false,K=far?thin(K0):K0,G={K};let H=null;
  /* a frame whose +y runs along the barrel */
  const fwd=(x,y,z,f)=>K.at(x,y,z,f,PI/2,0,0);G.fwd=fwd;
  /* its ink is a shell of its own, only a band along every edge: over whole faces thin triangles showed as black cracks */
  G.side=(pts,w,mat,o={})=>{if(far){let a=0;const q=pts.map(p=>[p[0],p[1]]),n=q.length;q.forEach((p,i)=>{const r=q[(i+1)%n];a+=p[0]*r[1]-r[0]*p[1];});if(Math.abs(a)*w<2.3e-5||(o.ink===0))return G;if(a<0)q.reverse();const t=THREE.ShapeUtils.triangulateShape(q.map(p=>new THREE.Vector2(...p)),[]),x=o.x||0,V=[...q.map(p=>[x-w/2,p[1],p[0]]),...q.map(p=>[x+w/2,p[1],p[0]])],F=[];for(const f of t){F.push([f[0],f[1],f[2]],[n+f[2],n+f[1],n+f[0]]);}for(let i=0;i<n;i++){const j=(i+1)%n;F.push([i,n+i,n+j,j]);}K.raw(V,F,mat,{cr:30,uv:p=>[p[2],p[1]]});return G;}
    const b=o.bev??Math.min(.0042,w*.22),sh=new THREE.Shape(fil(pts,o.st||3).map(p=>new THREE.Vector2(...p)));for(const h of o.holes||[])sh.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(...p))));
    const g=new THREE.ExtrudeGeometry(sh,{depth:Math.max(1e-4,w-2*b),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:o.bn||1,curveSegments:3,steps:1}),q=g.index?g.toNonIndexed():g,A=q.attributes.position,V=[[],[]],F=[[],[]],n=new V3(),u=new V3(),v=new V3();
    for(let i=0;i<A.count;i+=3){const p=[0,1,2].map(k=>new V3().fromBufferAttribute(A,i+k));n.crossVectors(u.subVectors(p[1],p[0]),v.subVectors(p[2],p[0])).normalize();const c=Math.abs(n.z)>.999?1:0,l=V[c].length;for(const e of p)V[c].push([(o.x||0)-(e.z-(w-2*b)/2),e.y,e.x]);F[c].push([l,l+1,l+2]);}g.dispose();
    const uv=p=>[p[2],p[1]+p[0]*.5];K.raw(V[0],F[0],mat,{cr:o.bn>1?40:26,uv,...o,ink:0});K.raw(V[1],F[1],mat,{uv,...o,ink:0});
    if(o.ink!==0)for(const[ln,h]of[[pts,0],...(o.holes||[]).map(q=>[q,1])]){let c=h?ln.map(q=>[q[0],q[1]]):fil(ln,Math.min(2,o.st||2));{let A=0;c.forEach((p,i)=>{const q=c[(i+1)%c.length];A+=p[0]*q[1]-q[0]*p[1];});if((A<0)!==!!h)c=[...c].reverse();}
      const n=c.length,W=w/2,N=c.map((p,i)=>{const a=c[(i+n-1)%n],e=c[(i+1)%n];let ux=p[0]-a[0],uy=p[1]-a[1],vx=e[0]-p[0],vy=e[1]-p[1];const l=Math.hypot(ux,uy)||1,m=Math.hypot(vx,vy)||1;let nx=uy/l+vy/m,ny=-ux/l-vx/m;const k=nx*nx+ny*ny||1;return[nx*2/k,ny*2/k];}),R=[[.007,W],[b,W],[0,W-b],[0,b-W],[b,-W],[.007,-W]],Q=[],E=[];
      for(const[d,x]of R)c.forEach((p,i)=>{const m=Math.min(1.6,Math.hypot(...N[i]))/(Math.hypot(...N[i])||1);Q.push([(o.x||0)-x,p[1]-N[i][1]*d*m,p[0]-N[i][0]*d*m]);});for(let r=0;r<5;r++)for(let i=0;i<n;i++){const j=(i+1)%n;E.push([r*n+n+i,r*n+n+j,r*n+j,r*n+i]);}K.raw(Q,E,mat,{ink:'only'});}
    return G;};
  /* a back sight with a real notch: base from y0, two ears up to y1, open between · a frame to look through · a dot of light */
  G.notch=(z0,z1,y0,y1,w,m,g=.0052)=>{const h=(y1-y0)*.55;G.side([[z0,y0],[z1,y0],[z1,y0+h*.8,.001],[z0,y0+h,.001]],w,m);const e=(w-g)/2;for(const s of[1,-1])G.side([[z0,y0+h*.5],[z1,y0+h*.5],[z1,y1-.0025,.0015],[z0,y1,.0015]],e,m,{x:s*(g+e)/2,bev:.0008});return G;};
  G.frame=(z,y,W,H,t,d,m)=>{for(const s of[1,-1]){G.box(s*(W+t)/2,y,z,t,H+2*t,d,m,{ch:.0012});G.box(0,y+s*(H+t)/2,z,W+.002,t,d,m,{ch:.0012});}return G;};
  G.dot=(y,z,r,c='#ff4a3a')=>{if(!far)G.ball(0,y,z,r,P('glow',c),{seg:8,lat:5,ink:0});return G;};
  G.turn=(pf,mat,o={})=>{if(far){fwd(o.x||0,o.y||0,0,()=>K.lathe(pf.map(p=>[p[0],p[1]]),6,mat,{}));return G;}const seg=Math.round((o.seg||20)*.8),q=pf.map(p=>[p[0],p[1]]);fwd(o.x||0,o.y||0,0,()=>{const e=q[q.length-1],a=q[0];const L=[...q];if(o.bore)L.push([o.bore,e[1]],[o.bore,e[1]-(o.dep||.05)]);if(o.thru){const m=L.map(q=>q);m.push([o.thru-.0008,e[1]],[o.thru-.0014,e[1]-.004]);K.lathe(m,seg,mat,{cr:32,dome:0,cap:0});K.lathe([[o.thru-.0014,e[1]-.004],[o.thru-.0014,a[1]+.003],[o.thru-.0008,a[1]],[a[0],a[1]]],seg,INK,{cap:0,ink:0});return;}if(o.back)L.unshift([o.back,a[1]+(o.bdep||.03)],[o.back,a[1]]);
      K.lathe(L,seg,mat,{cr:32,dome:0,sx:o.sx,sz:o.sz,sq:o.sq,a0:o.a0,...o.o,cap:o.bore||o.back?0:1});
      const disc=(r,z,up)=>{const n=12,p=[[0,z,0]],f=[];for(let i=0;i<n;i++){p.push([C(i/n*2*PI)*r,z,S(i/n*2*PI)*r]);f.push(up?[0,1+(i+1)%n,1+i]:[0,1+i,1+(i+1)%n]);}K.raw(p,f,INK,{ink:0});};
      const full=(r,z,up,m)=>{const n=seg,p=[[0,z,0]],f=[];for(let i=0;i<n;i++){p.push([C(i/n*2*PI)*r*(o.sx||1),z,S(i/n*2*PI)*r*(o.sz||1)]);f.push(up?[0,1+(i+1)%n,1+i]:[0,1+i,1+(i+1)%n]);}K.raw(p,f,m,{});};
      if(o.bore){disc(o.bore*1.02,e[1]-(o.dep||.05)*.98,1);if(!o.back)full(a[0],a[1],0,mat);}if(o.back){disc(o.back*1.02,a[1]+(o.bdep||.03)*.98,0);if(!o.bore)full(e[0],e[1],1,mat);}});return G;};
  /* a plain bar with its edges off */
  G.bar=(z0,z1,r,mat,o={})=>{const b=o.b??Math.min(r*.18,.003);return G.turn([[r-b,z0],[r,z0+b],[r,z1-b],[r-b,z1]],mat,o);};
  const ell=(cx,cy,hx,hy,seg,sq,f)=>[...Array(seg)].map((_,k)=>{const a=k/seg*2*PI,x=C(a),y=S(a),l=sq===2?1:Math.pow(Math.pow(Math.abs(x),sq)+Math.pow(Math.abs(y),sq),-1/sq);return f(cx+x*hx*l,cy+y*hy*l);});
  const cr=(k,i,t,d)=>{const a=k[Math.max(0,i-1)][d]||0,b=k[i][d]||0,c=k[i+1][d]||0,e=k[Math.min(k.length-1,i+2)][d]||0;return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t*t*t);};
  const smooth=(keys,n)=>{if(!n)return keys;const R=[];for(let i=0;i<keys.length-1;i++)for(let j=0;j<n;j++){const t=j/n,q=[];for(let d=0;d<5;d++)q.push(cr(keys,i,t,d));R.push(q);}R.push(keys[keys.length-1]);return R;};
  G.body=(keys,mat,o={})=>{if(far){if(Math.abs(keys[0][0]-keys[keys.length-1][0])<.04)return G;const k=keys.filter((q,i)=>i===0||i===keys.length-1||i===keys.length>>1);o={n:0,seg:6,sq:2.4};keys=k;}K.loft(smooth(keys,o.n??2).map(k=>ell(k[4]||0,k[1],k[2],k[3],Math.round((o.seg||18)*.8),o.sq||2.6,(x,y)=>[x,y,k[0]])),mat,{cr:40,dome:.1,uv:p=>[p[2]*1.0,p[1]+p[0]*.7],...o});return G;};
  G.post=(keys,mat,o={})=>{if(far){o={n:0,seg:6,sq:2.4};keys=[keys[0],keys[keys.length-1]].map(q=>[q[0],q[1],Math.max(q[2],.016),Math.max(q[3],.018),q[4]]);}K.loft(smooth(keys,o.n??2).map(k=>ell(k[4]||0,k[1],k[2],k[3],Math.round((o.seg||18)*.8),o.sq||2.6,(x,z)=>[x,k[0],z])),mat,{cr:40,dome:.1,uv:p=>[p[1],p[2]+p[0]*.7],...o});return G;};
  /* small things that get no ink line are plain blocks of 12 triangles */
  G.box=(x,y,z,w,h,d,mat,o={})=>{if(far&&(o.ink===0||w+h+d<.075))return G;if(o.ink===0&&!o.fine){const t=o.tp??1,a=w/2,b=h/2,c=d/2;K.at(x,y,z,()=>K.raw([[-a,-b,-c],[a,-b,-c],[a,-b,c],[-a,-b,c],[-a*t,b,-c*t],[a*t,b,-c*t],[a*t,b,c*t],[-a*t,b,c*t]],[[0,1,2,3],[7,6,5,4],[4,5,1,0],[6,7,3,2],[5,6,2,1],[7,4,0,3]],mat,{cr:20,ink:0,uv:p=>[p[2],p[0]+p[1]]}),o.rx||0,o.ry||0,o.rz||0);return G;}K.at(x,y,z,()=>K.box(w,h,d,mat,o),o.rx||0,o.ry||0,o.rz||0);return G;};
  G.tube=(p,r,mat,o={})=>{K.tube(p,r,o.seg||8,mat,{n:p.length>2?p.length*4:2,...o});return G;};
  G.ring=(z,R,r,mat,o={})=>{fwd(o.x||0,o.y||0,z,()=>K.ring(R,r,mat,{n:o.n||20,seg:o.seg||6,...o}));return G;};
  G.ball=(x,y,z,r,mat,o={})=>{K.at(x,y,z,()=>K.ball(r,mat,o));return G;};
  /* a knob or wheel sticking out sideways: pf [r, how far out] */
  G.out=(x,y,z,pf,mat,o={})=>{const s=o.s||(x<0?-1:1);K.at(x,y,z,()=>K.lathe(pf,o.seg||14,mat,{cr:34,dome:.08,...o}),0,0,-s*PI/2);return G;};
  /* screws and pins on a side face; both:1 = the other side too */
  G.scr=(x,y,z,r=.005,mat=P('steel','#c9ced6',.7),o={})=>{if(far)return G;for(const s of o.both===0?[Math.sign(x)]:[1,-1])K.at(s*Math.abs(x),y,z,()=>{K.lathe([[r*1.12,0],[r*1.12,r*.18],[r*.86,r*.42]],10,mat,{ink:0,dome:.06});K.at(0,0,0,()=>G.box(0,r*.46,0,r*1.5,r*.14,r*.26,INK,{ink:0}),0,(z*97)%3);},0,0,-s*PI/2);return G;};
  G.pin=(x,y,z,r,mat,o={})=>{if(far)return G;for(const s of o.both===0?[Math.sign(x)]:[1,-1])K.at(s*Math.abs(x),y,z,()=>K.lathe([[r,-.001],[r,r*.25],[r*.7,r*.5]],o.seg||10,mat,{ink:0,dome:.1}),0,0,-s*PI/2);return G;};
  /* grooves or ribs, standing up (dir y) on both sides, from z0 to z1 */
  G.ribs=(z0,z1,n,y0,y1,x,mat,o={})=>{if(far)return G;const d=(z1-z0)/n;for(let i=0;i<n;i++)for(const s of o.one?[o.one]:[1,-1])G.box(s*x,(y0+y1)/2,z0+(i+.5)*d,o.th||.003,y1-y0,d*(o.duty||.5),mat,{ink:0,ch:Math.min(.0008,d*.15),rx:o.lean||0});return G;};
  /* rows of small pyramids to hold on to */
  G.check=(x,y,z,h,l,mat,o={})=>{if(far)return G;const s=o.s||.0068,ny=Math.round(h/s),nz=Math.round(l/s);for(const sd of[1,-1]){const P0=[],F=[];for(let i=0;i<ny;i++)for(let j=0;j<nz;j++){const q=(i+j)%2;if(q)continue;const cy=y+(i-ny/2+.5)*s,cz=z+(j-nz/2+.5)*s+(o.sl||0)*(cy-y),k=P0.length,xx=(typeof x==='function'?x(cy,cz):x);P0.push([sd*xx,cy-s,cz],[sd*xx,cy,cz-s],[sd*xx,cy+s,cz],[sd*xx,cy,cz+s],[sd*(xx+s*.36),cy,cz]);for(let e=0;e<4;e++)F.push(sd>0?[k+e,k+(e+1)%4,k+4]:[k+(e+1)%4,k+e,k+4]);}if(F.length)K.raw(P0,F,mat,{ink:0,cr:5});}return G;};
  /* a toothed rail. dir: 0 on top, 1 underneath, 2/3 on the sides */
  G.rail=(z0,z1,y,mat,o={})=>{if(far)return G;const w=o.w||.022,n=Math.max(2,Math.round((z1-z0)/.0125)),d=(z1-z0)/n;K.at(o.x||0,y,0,()=>{K.at(0,.0022,(z0+z1)/2,()=>K.box(w*.72,.0056,z1-z0,mat,{ch:.001}));for(let i=0;i<n;i++)G.box(0,.0066,z0+(i+.5)*d,w,.0052,d*.62,mat,{ink:0,tp:.84});},0,0,[0,PI,-PI/2,PI/2][o.dir||0]);return G;};
  /* a tube with real holes: na round, nz along; every hole a cell of the skin with its own wall */
  G.jacket=(r,z0,z1,na,nz,mat,o={})=>{if(far){G.turn([[r,z0],[r,z1]],mat,o);return G;}const e=o.edge??.012,th=o.th||.003,k=o.k||.62,L=(z1-z0-2*e)/nz,m=8,at=(a,z,q)=>[(o.x||0)+C(a)*q,(o.y||0)+S(a)*q,z],hs=o.hs||1;
    for(const[a,b]of[[z0,z0+e],[z1-e,z1]])G.turn([[r-th*.3,a],[r,a+.001],[r,b-.001],[r-th*.3,b]],mat,{x:o.x,y:o.y,seg:na*2,o:{ink:1}});
    const V=[],F=[],da=2*PI/na;for(let j=0;j<nz;j++)for(let i=0;i<na;i++){const a0=(i+(o.stag&&j%2?.5:0))*da,zc=z0+e+(j+.5)*L,b=V.length;/* 8 on the border, 8 on the hole, 8 inside it */
      const bd=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];for(const[u,v]of bd)V.push(at(a0+u*da/2,zc+v*L/2,r));for(const q of[r,r-th])for(let t=0;t<m;t++){const g=t/m*2*PI;V.push(at(a0+C(g)*da/2*k,zc+S(g)*L/2*k*hs,q));}
      for(let t=0;t<m;t++){const u=(t+1)%m;F.push([b+t,b+u,b+m+u,b+m+t],[b+m+t,b+m+u,b+2*m+u,b+2*m+t]);}}
    /* which way is out: by the first corner */const q=F[0].map(i=>V[i]),n=new V3(q[1][0]-q[0][0],q[1][1]-q[0][1],q[1][2]-q[0][2]).cross(new V3(q[2][0]-q[0][0],q[2][1]-q[0][1],q[2][2]-q[0][2]));if(n.x*(q[0][0]-(o.x||0))+n.y*(q[0][1]-(o.y||0))<0)for(const f of F)f.reverse();K.raw(V,F,mat,{cr:50,uv:p=>[p[2],Math.atan2(p[1]-(o.y||0),p[0])*r]});return G;};
  G.coil=(z0,z1,R,r,turns,mat,o={})=>{if(far)return G;const n=turns*10,p=[];for(let i=0;i<=n;i++){const a=i/n*turns*2*PI;p.push([(o.x||0)+C(a)*R,(o.y||0)+S(a)*R,z0+(z1-z0)*i/n]);}K.tube(p,r,5,mat,{raw:1,n,cap:1,ink:0});return G;};
  /* a round, its base at z=0, pointing along +z in the frame it's called in. o.k: bottle neck */
  G.cart=(r,l,o={})=>{if(far)return G;const br=o.case||P('gold','#e2a83e',.6),cu=o.tip||P('steel','#c8703c',.6),c=l*(o.neck?.66:.62),seg=o.seg||9,n=o.neck?r*.62:r*.96;fwd(0,0,0,()=>{K.lathe([[r*.9,0],[r*1.04,l*.015],[r*1.04,l*.05],[r*.86,l*.075],[r,l*.1],...(o.neck?[[r*.96,c*.78],[n,c*.9]]:[]),[n,c]],seg,br,{dome:0,ink:o.ink});K.lathe([[n*.94,c-.0005],[n*.94,c+(l-c)*.25],[n*.72,c+(l-c)*.68],[n*.26,c+(l-c)*.95]],seg,cu,{dome:.3,ink:o.ink});});return G;};
  /* a trigger, its pin at (y,z) */
  G.trig=(y,z,h,mat,o={})=>{if(far)return G;G.side([[z-.006,y+.006,.003],[z+.007,y+.006,.003],[z+.007,y-h*.25,.006],[z+.004,y-h*.62,.01],[z+.012,y-h,.002],[z+.006,y-h*1.05,.003],[z-.005,y-h*.62,.012],[z-.004,y-h*.2,.006]],o.w||.011,mat,{bev:.0025});return G;};
  /* the bow round the trigger: from (z0) back to (z1) front, dropping d below y */
  G.guard=(z0,z1,y,d,mat,o={})=>{if(far){G.side([[z0,y],[z0+.006,y-d],[z1-.012,y-d],[z1,y-d*.5],[z1,y-d*.35],[z1-.016,y-d+.007],[z0+.012,y-d+.007],[z0+.008,y]],.012,mat);return G;}const w=o.w||.014,t=o.t||.0045,q=(r,s)=>[[z0-(r?0:-t),y+(r?0:0),0]];const A=[[z0,y],[z0+.004,y-d*.75,.012],[z0+.014,y-d,.012],[z1-.016,y-d,.018],[z1,y-d*.55,.014],[z1+.002,y]],B=[[z1+.002-t,y],[z1-t,y-d*.55+t*.3,.012],[z1-.018,y-d+t,.014],[z0+.016,y-d+t,.010],[z0+.004+t,y-d*.75+t*.5,.010],[z0+t,y]];
    K.at(0,0,0,()=>K.cut([...fil([...A.map(p=>[p[0],p[1],p[2]||0])]),...fil([...B.map(p=>[p[0],p[1],p[2]||0])])],w,mat,{bev:.0016}),0,-PI/2,0);return G;};
  G.P=P;G.INK=INK;return G;};

/* what a part does when a track gives it one number, unless it says otherwise */
const MV={trigger:{rot:[1,0,0]},bolt:{mv:[0,0,-1]},cock:{mv:[0,0,-1]},rounds:{on:'mag',show:n=>n>0}},UP=[0,1,0],FW=[0,0,1];
/* D.model(K) → the kit's make(K). hands: name → [x,y,z, how he holds it, r, part]. 'post' round something upright from its side, 'under' palm up, 'hook' fingers round a knob to pull it back, 'top' from above */
const HOW={post:l=>[UP,l?[-.55,0,.83]:FW],under:l=>[FW,l?[-1,0,0]:[1,0,0]],hook:l=>[UP,l?[-1,0,0]:[1,0,0]],top:l=>[l?[0,0,-1]:[0,0,-1],l?[-1,0,0]:[1,0,0]],slap:l=>[[0,0,1],l?[-1,0,0]:[1,0,0]]};
GB.add=(id,D)=>{GB.L[id]=D;D.make=K=>{const at={};D.model({near:K.near,part:(n0,p,f,q={})=>{const n=n0==='trig'?'trigger':n0;if(q.glass){if(!K.near)K.part(q.on,null,()=>f(GB.kit(K),thin(K)));return;}if(!K.near&&(n==='rounds'||/^[rsc]\d/.test(n)))return;const go=(n,q)=>K.part(n,{at:p,...MV[n],...q},()=>f(GB.kit(K),K.near?K:thin(K)));go(n,q);if(D.two&&K.near&&(n==='mag'||q.on==='mag'||MV[n]&&MV[n].on==='mag'))go(n==='mag'?'nm':'n'+n,n==='mag'?{show:(k,g)=>!!(g.tr&&g.tr.k.nm)}:{...q,...(MV[n]||{}),on:'nm',show:null});},
      pt:(n,p,d,on)=>{at[n]=p;if(on)K.part(on,null,()=>K.at(n,...p,d));else K.at(n,...p,d);}});
    const hs={...D.hands};if(D.two)hs.nm=[...hs.mag.slice(0,5),K.near?'nm':'mag'];for(const n in{grip:1,...hs}){const h=hs[n]||[...at.grip,'post',.021],l=n!=='grip'&&h[7]!=='R',[u,f]=h[6]||HOW[h[3]](l),go=()=>K.hand(n,h.slice(0,3),n==='grip'?[0,.96,-.27]:u,f,{r:h[4]});if(h[5])K.part(h[5],null,go);else go();}};
  /* see-through magazines: a mesh of their own on the bone of the magazine (only near) */
  D.glassy=[];D.model({near:true,part:(n,p,f,q={})=>{if(q.glass)D.glassy.push([p,f,q.on]);},pt(){}});};
let GL=null;const glassM=()=>GL||(GL=new THREE.MeshStandardMaterial({color:0xcfeeff,transparent:true,opacity:.26,roughness:.12,metalness:.1,depthWrite:false,side:THREE.DoubleSide}));const GG={};
{const m0=GB.m0||(GB.m0=window.gunModel);window.gunModel=function(id,near=true,sk=true,ink=.0024){const g=m0(id,near,sk,ink),D=GUN.L[id]||GK.extra[id];if(near&&sk&&g.userData.G.parts.some(q=>q.n==="vc")){gunPart(g,"vc","off");gunPart(g,"vl","off");}/* the violin case only while it is drawn */if(near&&sk&&D&&D.glassy&&D.glassy.length)D.glassy.forEach(([p,f,on],i)=>{const k=id+i,b=g.userData.P[on];if(!GG[k]||GG[k].f!==f){const T=tkKit(5);T.at(-b.q.at[0],-b.q.at[1],-b.q.at[2],()=>f(GB.kit(T),T));GG[k]={f,g:T.done().g};}const m=new THREE.Mesh(GG[k].g,glassM());m.frustumCulled=false;m.renderOrder=3;m.raycast=()=>{};b.b.add(m);});return g;};}
/* ---- scripts in short. T(seconds,{gun:'0 O|.3 S|.6 0,.02,0,5,0,0 out',L:'0 fore grip|.4 mag two',mag:'0 0|.5 .1,0,0'},'.3 magout|.8 slap') : steps parted by |, each "when where [hand] [easing]"; O S M R U H are ways to hold the gun up, body = twist left,lean forward,crouch in metres,to the side,head up,head left (degrees). roll here + = its top to his left.
   T.on(track,from,seconds,{…},'…') = the same as track up to a moment, then something else */
const D2=Math.PI/180;const POS=GB.POS={O:[0,0,0,0,0,0],/* his left side shown */S:[-.045,.095,.03,14,-20,-28],/* muzzle up, the magazine's hole towards him */M:[-.05,.10,.02,26,-8,-34],/* his right side */R:[.005,.095,.03,12,20,30],/* held up straight */U:[-.03,.11,-.01,40,-6,-10],/* pushed forward, for a magazine behind the grip */B:[-.05,.115,.15,30,-16,-34],/* shown to himself: the whole left side, the whole right side */V:[.12,.135,.20,8,-66,-14],W:[.02,.13,.16,8,58,14],/* low */D:[.0,-.05,0,-14,8,6]};
const val=w=>POS[w]?POS[w].slice():w.includes(',')?w.split(',').map(Number):isNaN(+w)?w:+w;
const row=(s,hand)=>s.split('|').map(q=>{const w=q.trim().split(/\s+/),r=[+w[0],val(w[1])];if(hand)r.push(w[2]);const e=w[hand?3:2];if(e)r.push(e);return r;}),evs=s=>s?s.split('|').map(q=>{const w=q.trim().split(/\s+/);return[+w[0],w[1]];}):[];
const bod=s=>s.split('|').map(q=>{const w=q.trim().split(/\s+/),v=(w[1]||'').split(',').map(Number);return[+w[0],{tw:(v[0]||0)*D2,ln:(v[1]||0)*D2,cr:(v[2]||0)*10,sd:(v[3]||0)*D2,hp:-(v[4]||0)*D2,hy:(v[5]||0)*D2}];});
const rows=k=>{const o={};for(const n in k){if(n==='trigger')continue;const r=o[n]=n==='body'?bod(k[n]):row(k[n],n==='L'||n==='R');if(n==='gun')for(const q of r){q[1][5]=-q[1][5]||0;if(q[1][0]<0)q[1][0]*=-.45;}if(n==='L')for(const q of r)if(Array.isArray(q[1])&&q[1].length===3)q[1].push(0,0,1,-1,0,0);}/* a magazine from his belt: the hand has it from the moment it shows */for(const m of['mag','nm']){const M=o[m],L=o.L;if(!M||!L)continue;const i=M.findIndex((q,j)=>q[1]==='off'&&M[j+1]&&Array.isArray(M[j+1][1]));if(i<0)continue;const t=M[i+1][0],j=L.findIndex((q,j)=>q[1]==='pouch'&&L[j+1]&&L[j+1][0]>t);if(j<0||typeof L[j+1][1]!=='string')continue;if(L[j][0]>t-.02)L[j][0]=t-.02;L.splice(j+1,0,[t+.07,L[j+1][1],L[j+1][2]]);}
return o;};
const T=GB.T=(d,k,e)=>({d,k:rows(k),ev:evs(e)});
T.on=(A,t0,d,k,e)=>{const B=rows(k),o={};for(const n of new Set([...Object.keys(A.k),...Object.keys(B)])){const a=(A.k[n]||[]).filter(r=>r[0]<t0);o[n]=B[n]?a.concat(B[n]):a.length?a:A.k[n];}return{d,k:o,ev:(A.ev||[]).filter(r=>r[0]<t0).concat(evs(e))};};
/* one shot: what slides how far, d = how long; the rest of the moving things in more */
GB.shot=(d,mv,more={},e='.012 case')=>{const k={trigger:'0 14|'+d+' 14'};for(const n in mv)k[n]=`0 0|${(d*.28).toFixed(3)} ${mv[n]}|${(d*.86).toFixed(3)} 0 in`;return T(d,{...k,...more},e);};
GB.lastShot=(d,mv,e='.012 case|.05 boltback')=>{const k={trigger:'0 14|'+d+' 14|'+(d+.06)+' 0'};for(const n in mv)k[n]=`0 0|${(d*.3).toFixed(3)} ${mv[n]}|${d} ${mv[n]}`;return T(d+.06,k,e);};
GB.num=(id,o)=>{const D=GB.L[id],K=o.kick;if(K&&K.pattern){K.pat=[...Array(o.mag)].map((_,i)=>K.pattern[i%K.pattern.length]);delete K.pattern;}Object.assign(D,o);/* in these lists slow = how much of his speed is left; the engine wants how much is lost */if(o.slow!=null)D.slow=+(1-o.slow).toFixed(3);GUN.add(id,D);};
}
