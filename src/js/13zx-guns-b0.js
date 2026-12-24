/* ---------- firearms: drawing layer for the fast ones (13zx-guns-b1 submachine guns, -b2 automatic rifles) ----------
   GB.kit(K) puts gun words on the kit of the tools (tkKit, 13zx-tools). Everything is said in the gun's own metres: grip at the origin, +z the way it shoots, +y up, +x its left side.
     side(pts,w,mat,o)   a plate seen from the side: pts [z,y,round corner], w thick across, o.x where its middle is, o.holes
     turn(pf,mat,o)      turned round the line of the barrel: pf [r,z] from back to front; o.bore = a real hole in the front end, o.back = one in the back
     body(keys,mat,o)    a stock: keys [z, y, half width, half height, x] · post(keys,mat,o) the same standing up: [y, z, half width, half depth, x] (grips)
     jacket(...)         a tube with real holes round a barrel · rail, ribs, scr (screw), pin, coil, cart (a round), tag (raised letters), stitch
   GB.build(def) draws a gun part by part: make(K) calls K.part(name,[pivot],draw) (drawn where it sits in the gun) and K.pt(name,[x,y,z],[direction]). */
var GB={L:{}};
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
GB.kit=K=>{const G={K};let H=null;
  /* a frame whose +y runs along the barrel */
  const fwd=(x,y,z,f)=>K.at(x,y,z,f,PI/2,0,0);G.fwd=fwd;
  /* its ink is a shell of its own, only a band along every edge: over whole faces thin triangles showed as black cracks */
  G.side=(pts,w,mat,o={})=>{const b=o.bev??Math.min(.0042,w*.22),sh=new THREE.Shape(fil(pts,o.st||3).map(p=>new THREE.Vector2(...p)));for(const h of o.holes||[])sh.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(...p))));
    const g=new THREE.ExtrudeGeometry(sh,{depth:Math.max(1e-4,w-2*b),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:o.bn||1,curveSegments:3,steps:1}),q=g.index?g.toNonIndexed():g,A=q.attributes.position,V=[[],[]],F=[[],[]],n=new V3(),u=new V3(),v=new V3();
    for(let i=0;i<A.count;i+=3){const p=[0,1,2].map(k=>new V3().fromBufferAttribute(A,i+k));n.crossVectors(u.subVectors(p[1],p[0]),v.subVectors(p[2],p[0])).normalize();const c=Math.abs(n.z)>.999?1:0,l=V[c].length;for(const e of p)V[c].push([(o.x||0)-(e.z-(w-2*b)/2),e.y,e.x]);F[c].push([l,l+1,l+2]);}g.dispose();
    const uv=p=>[p[2],p[1]+p[0]*.5];K.raw(V[0],F[0],mat,{cr:o.bn>1?40:26,uv,...o,ink:0});K.raw(V[1],F[1],mat,{uv,...o,ink:0});
    if(o.ink!==0)for(const[ln,h]of[[pts,0],...(o.holes||[]).map(q=>[q,1])]){let c=h?ln.map(q=>[q[0],q[1]]):fil(ln,Math.min(2,o.st||2));{let A=0;c.forEach((p,i)=>{const q=c[(i+1)%c.length];A+=p[0]*q[1]-q[0]*p[1];});if((A<0)!==!!h)c=[...c].reverse();}
      const n=c.length,W=w/2,N=c.map((p,i)=>{const a=c[(i+n-1)%n],e=c[(i+1)%n];let ux=p[0]-a[0],uy=p[1]-a[1],vx=e[0]-p[0],vy=e[1]-p[1];const l=Math.hypot(ux,uy)||1,m=Math.hypot(vx,vy)||1;let nx=uy/l+vy/m,ny=-ux/l-vx/m;const k=nx*nx+ny*ny||1;return[nx*2/k,ny*2/k];}),R=[[.007,W],[b,W],[0,W-b],[0,b-W],[b,-W],[.007,-W]],Q=[],E=[];
      for(const[d,x]of R)c.forEach((p,i)=>{const m=Math.min(1.6,Math.hypot(...N[i]))/(Math.hypot(...N[i])||1);Q.push([(o.x||0)-x,p[1]-N[i][1]*d*m,p[0]-N[i][0]*d*m]);});for(let r=0;r<5;r++)for(let i=0;i<n;i++){const j=(i+1)%n;E.push([r*n+n+i,r*n+n+j,r*n+j,r*n+i]);}K.raw(Q,E,mat,{ink:'only'});}
    return G;};
  G.turn=(pf,mat,o={})=>{const seg=Math.round((o.seg||20)*.8),q=pf.map(p=>[p[0],p[1]]);fwd(o.x||0,o.y||0,0,()=>{const e=q[q.length-1],a=q[0];const L=[...q];if(o.bore)L.push([o.bore,e[1]],[o.bore,e[1]-(o.dep||.05)]);if(o.back)L.unshift([o.back,a[1]+(o.bdep||.03)],[o.back,a[1]]);
      K.lathe(L,seg,mat,{cr:32,dome:0,sx:o.sx,sz:o.sz,sq:o.sq,a0:o.a0,...o.o,cap:o.bore||o.back?0:1});
      const disc=(r,z,up)=>{const n=12,p=[[0,z,0]],f=[];for(let i=0;i<n;i++){p.push([C(i/n*2*PI)*r,z,S(i/n*2*PI)*r]);f.push(up?[0,1+(i+1)%n,1+i]:[0,1+i,1+(i+1)%n]);}K.raw(p,f,INK,{ink:0});};
      const full=(r,z,up,m)=>{const n=seg,p=[[0,z,0]],f=[];for(let i=0;i<n;i++){p.push([C(i/n*2*PI)*r*(o.sx||1),z,S(i/n*2*PI)*r*(o.sz||1)]);f.push(up?[0,1+(i+1)%n,1+i]:[0,1+i,1+(i+1)%n]);}K.raw(p,f,m,{});};
      if(o.bore){disc(o.bore*1.02,e[1]-(o.dep||.05)*.98,1);if(!o.back)full(a[0],a[1],0,mat);}if(o.back){disc(o.back*1.02,a[1]+(o.bdep||.03)*.98,0);if(!o.bore)full(e[0],e[1],1,mat);}});return G;};
  /* a plain bar with its edges off */
  G.bar=(z0,z1,r,mat,o={})=>{const b=o.b??Math.min(r*.18,.003);return G.turn([[r-b,z0],[r,z0+b],[r,z1-b],[r-b,z1]],mat,o);};
  const ell=(cx,cy,hx,hy,seg,sq,f)=>[...Array(seg)].map((_,k)=>{const a=k/seg*2*PI,x=C(a),y=S(a),l=sq===2?1:Math.pow(Math.pow(Math.abs(x),sq)+Math.pow(Math.abs(y),sq),-1/sq);return f(cx+x*hx*l,cy+y*hy*l);});
  const cr=(k,i,t,d)=>{const a=k[Math.max(0,i-1)][d]||0,b=k[i][d]||0,c=k[i+1][d]||0,e=k[Math.min(k.length-1,i+2)][d]||0;return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t*t*t);};
  const smooth=(keys,n)=>{if(!n)return keys;const R=[];for(let i=0;i<keys.length-1;i++)for(let j=0;j<n;j++){const t=j/n,q=[];for(let d=0;d<5;d++)q.push(cr(keys,i,t,d));R.push(q);}R.push(keys[keys.length-1]);return R;};
  G.body=(keys,mat,o={})=>{K.loft(smooth(keys,o.n??2).map(k=>ell(k[4]||0,k[1],k[2],k[3],Math.round((o.seg||18)*.8),o.sq||2.6,(x,y)=>[x,y,k[0]])),mat,{cr:40,dome:.1,uv:p=>[p[2]*1.0,p[1]+p[0]*.7],...o});return G;};
  G.post=(keys,mat,o={})=>{K.loft(smooth(keys,o.n??2).map(k=>ell(k[4]||0,k[1],k[2],k[3],Math.round((o.seg||18)*.8),o.sq||2.6,(x,z)=>[x,k[0],z])),mat,{cr:40,dome:.1,uv:p=>[p[1],p[2]+p[0]*.7],...o});return G;};
  /* small things that get no ink line are plain blocks of 12 triangles */
  G.box=(x,y,z,w,h,d,mat,o={})=>{if(o.ink===0&&!o.fine){const t=o.tp??1,a=w/2,b=h/2,c=d/2;K.at(x,y,z,()=>K.raw([[-a,-b,-c],[a,-b,-c],[a,-b,c],[-a,-b,c],[-a*t,b,-c*t],[a*t,b,-c*t],[a*t,b,c*t],[-a*t,b,c*t]],[[0,1,2,3],[7,6,5,4],[4,5,1,0],[6,7,3,2],[5,6,2,1],[7,4,0,3]],mat,{cr:20,ink:0,uv:p=>[p[2],p[0]+p[1]]}),o.rx||0,o.ry||0,o.rz||0);return G;}K.at(x,y,z,()=>K.box(w,h,d,mat,o),o.rx||0,o.ry||0,o.rz||0);return G;};
  G.tube=(p,r,mat,o={})=>{K.tube(p,r,o.seg||8,mat,{n:p.length>2?p.length*4:2,...o});return G;};
  G.ring=(z,R,r,mat,o={})=>{fwd(o.x||0,o.y||0,z,()=>K.ring(R,r,mat,{n:o.n||20,seg:o.seg||6,...o}));return G;};
  G.ball=(x,y,z,r,mat,o={})=>{K.at(x,y,z,()=>K.ball(r,mat,o));return G;};
  /* a knob or wheel sticking out sideways: pf [r, how far out] */
  G.out=(x,y,z,pf,mat,o={})=>{const s=o.s||(x<0?-1:1);K.at(x,y,z,()=>K.lathe(pf,o.seg||14,mat,{cr:34,dome:.08,...o}),0,0,-s*PI/2);return G;};
  /* screws and pins on a side face; both:1 = the other side too */
  G.scr=(x,y,z,r=.005,mat=P('steel','#c9ced6',.7),o={})=>{for(const s of o.both===0?[Math.sign(x)]:[1,-1])K.at(s*Math.abs(x),y,z,()=>{K.lathe([[r*1.12,0],[r*1.12,r*.18],[r*.86,r*.42]],10,mat,{ink:0,dome:.06});K.at(0,0,0,()=>G.box(0,r*.46,0,r*1.5,r*.14,r*.26,INK,{ink:0}),0,(z*97)%3);},0,0,-s*PI/2);return G;};
  G.pin=(x,y,z,r,mat,o={})=>{for(const s of o.both===0?[Math.sign(x)]:[1,-1])K.at(s*Math.abs(x),y,z,()=>K.lathe([[r,-.001],[r,r*.25],[r*.7,r*.5]],o.seg||10,mat,{ink:0,dome:.1}),0,0,-s*PI/2);return G;};
  /* grooves or ribs, standing up (dir y) on both sides, from z0 to z1 */
  G.ribs=(z0,z1,n,y0,y1,x,mat,o={})=>{const d=(z1-z0)/n;for(let i=0;i<n;i++)for(const s of o.one?[o.one]:[1,-1])G.box(s*x,(y0+y1)/2,z0+(i+.5)*d,o.th||.003,y1-y0,d*(o.duty||.5),mat,{ink:0,ch:Math.min(.0008,d*.15),rx:o.lean||0});return G;};
  /* rows of small pyramids to hold on to */
  G.check=(x,y,z,h,l,mat,o={})=>{const s=o.s||.0068,ny=Math.round(h/s),nz=Math.round(l/s);for(const sd of[1,-1]){const P0=[],F=[];for(let i=0;i<ny;i++)for(let j=0;j<nz;j++){const q=(i+j)%2;if(q)continue;const cy=y+(i-ny/2+.5)*s,cz=z+(j-nz/2+.5)*s+(o.sl||0)*(cy-y),k=P0.length,xx=(typeof x==='function'?x(cy,cz):x);P0.push([sd*xx,cy-s,cz],[sd*xx,cy,cz-s],[sd*xx,cy+s,cz],[sd*xx,cy,cz+s],[sd*(xx+s*.36),cy,cz]);for(let e=0;e<4;e++)F.push(sd>0?[k+e,k+(e+1)%4,k+4]:[k+(e+1)%4,k+e,k+4]);}if(F.length)K.raw(P0,F,mat,{ink:0,cr:5});}return G;};
  /* a toothed rail. dir: 0 on top, 1 underneath, 2/3 on the sides */
  G.rail=(z0,z1,y,mat,o={})=>{const w=o.w||.022,n=Math.max(2,Math.round((z1-z0)/.0125)),d=(z1-z0)/n;K.at(o.x||0,y,0,()=>{K.at(0,.0022,(z0+z1)/2,()=>K.box(w*.72,.0056,z1-z0,mat,{ch:.001}));for(let i=0;i<n;i++)G.box(0,.0066,z0+(i+.5)*d,w,.0052,d*.62,mat,{ink:0,tp:.84});},0,0,[0,PI,-PI/2,PI/2][o.dir||0]);return G;};
  /* a tube with real holes: na round, nz along; every hole a cell of the skin with its own wall */
  G.jacket=(r,z0,z1,na,nz,mat,o={})=>{const e=o.edge??.012,th=o.th||.003,k=o.k||.62,L=(z1-z0-2*e)/nz,m=8,at=(a,z,q)=>[(o.x||0)+C(a)*q,(o.y||0)+S(a)*q,z],hs=o.hs||1;
    for(const[a,b]of[[z0,z0+e],[z1-e,z1]])G.turn([[r-th*.3,a],[r,a+.001],[r,b-.001],[r-th*.3,b]],mat,{x:o.x,y:o.y,seg:na*2,o:{ink:1}});
    const V=[],F=[],da=2*PI/na;for(let j=0;j<nz;j++)for(let i=0;i<na;i++){const a0=(i+(o.stag&&j%2?.5:0))*da,zc=z0+e+(j+.5)*L,b=V.length;/* 8 on the border, 8 on the hole, 8 inside it */
      const bd=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];for(const[u,v]of bd)V.push(at(a0+u*da/2,zc+v*L/2,r));for(const q of[r,r-th])for(let t=0;t<m;t++){const g=t/m*2*PI;V.push(at(a0+C(g)*da/2*k,zc+S(g)*L/2*k*hs,q));}
      for(let t=0;t<m;t++){const u=(t+1)%m;F.push([b+t,b+u,b+m+u,b+m+t],[b+m+t,b+m+u,b+2*m+u,b+2*m+t]);}}
    /* which way is out: by the first corner */const q=F[0].map(i=>V[i]),n=new V3(q[1][0]-q[0][0],q[1][1]-q[0][1],q[1][2]-q[0][2]).cross(new V3(q[2][0]-q[0][0],q[2][1]-q[0][1],q[2][2]-q[0][2]));if(n.x*(q[0][0]-(o.x||0))+n.y*(q[0][1]-(o.y||0))<0)for(const f of F)f.reverse();K.raw(V,F,mat,{cr:50,uv:p=>[p[2],Math.atan2(p[1]-(o.y||0),p[0])*r]});return G;};
  G.coil=(z0,z1,R,r,turns,mat,o={})=>{const n=turns*10,p=[];for(let i=0;i<=n;i++){const a=i/n*turns*2*PI;p.push([(o.x||0)+C(a)*R,(o.y||0)+S(a)*R,z0+(z1-z0)*i/n]);}K.tube(p,r,5,mat,{raw:1,n,cap:1,ink:0});return G;};
  /* a round, its base at z=0, pointing along +z in the frame it's called in. o.k: bottle neck */
  G.cart=(r,l,o={})=>{const br=o.case||P('gold','#e2a83e',.6),cu=o.tip||P('steel','#c8703c',.6),c=l*(o.neck?.66:.62),seg=o.seg||9,n=o.neck?r*.62:r*.96;fwd(0,0,0,()=>{K.lathe([[r*.9,0],[r*1.04,l*.015],[r*1.04,l*.05],[r*.86,l*.075],[r,l*.1],...(o.neck?[[r*.96,c*.78],[n,c*.9]]:[]),[n,c]],seg,br,{dome:0,ink:o.ink});K.lathe([[n*.94,c-.0005],[n*.94,c+(l-c)*.25],[n*.72,c+(l-c)*.68],[n*.26,c+(l-c)*.95]],seg,cu,{dome:.3,ink:o.ink});});return G;};
  /* a trigger, its pin at (y,z) */
  G.trig=(y,z,h,mat,o={})=>{G.side([[z-.006,y+.006,.003],[z+.007,y+.006,.003],[z+.007,y-h*.25,.006],[z+.004,y-h*.62,.01],[z+.012,y-h,.002],[z+.006,y-h*1.05,.003],[z-.005,y-h*.62,.012],[z-.004,y-h*.2,.006]],o.w||.011,mat,{bev:.0025});return G;};
  /* the bow round the trigger: from (z0) back to (z1) front, dropping d below y */
  G.guard=(z0,z1,y,d,mat,o={})=>{const w=o.w||.014,t=o.t||.0045,q=(r,s)=>[[z0-(r?0:-t),y+(r?0:0),0]];const A=[[z0,y],[z0+.004,y-d*.75,.012],[z0+.014,y-d,.012],[z1-.016,y-d,.018],[z1,y-d*.55,.014],[z1+.002,y]],B=[[z1+.002-t,y],[z1-t,y-d*.55+t*.3,.012],[z1-.018,y-d+t,.014],[z0+.016,y-d+t,.010],[z0+.004+t,y-d*.75+t*.5,.010],[z0+t,y]];
    K.at(0,0,0,()=>K.cut([...fil([...A.map(p=>[p[0],p[1],p[2]||0])]),...fil([...B.map(p=>[p[0],p[1],p[2]||0])])],w,mat,{bev:.0016}),0,-PI/2,0);return G;};
  G.P=P;G.INK=INK;return G;};

/* draws a gun: → {parts:{name:{p:[pivot],g,k,n}},pts:{name:{p,d,on}}} . One part may be a row of equal things of which only some show (o.count: how many) */
GB.build=(def,o={})=>{const R={parts:{},pts:{}},D={part:(name,p,f,q={})=>{const K=tkKit(name.length*31+def.id.length*7+5),G=GB.kit(K);K.at(-p[0],-p[1],-p[2],()=>f(G,K));const g=K.done();R.parts[name]={p,g:g.g,k:g.k,...q};},pt:(name,p,d=[0,0,1],on='body')=>{R.pts[name]={p,d,on};}};def.make(D);return R;};
GB.add=(id,def)=>{def.id=id;GB.L[id]=def;};
/* a stand-in to look at: a group with one group a part */
GB.show=(id,ink=1.2,left=99)=>{const R=GB.build(GB.L[id]),g=new THREE.Group();g.userData.G=R;g.userData.P={};for(const n in R.parts){const q=R.parts[n];if(q.show&&!q.show(left))continue;const h=new THREE.Group();h.position.set(...q.p);const m=new THREE.Mesh(q.g,q.glass?GB.glass():tkMat());m.castShadow=true;h.add(m);if(!q.glass){const k=new THREE.Mesh(q.k,tkInkW(ink));k.userData.ink=1;h.add(k);}h.userData.rest=q.p;g.add(h);g.userData.P[n]=h;}return g;};
let GL=null;GB.glass=()=>GL||(GL=new THREE.MeshStandardMaterial({color:0xbfe6ff,transparent:true,opacity:.28,roughness:.12,metalness:.1,depthWrite:false,side:THREE.DoubleSide}));
}
