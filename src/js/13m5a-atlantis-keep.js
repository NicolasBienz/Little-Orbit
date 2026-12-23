/* ---------- Atlantis: nobody swims through the ground (13m5a) ----------
   What a body has to keep off is, close by, a few flat planes: one or two lying on the sea floor under it, tilted up towards what lies ahead (so a slope or a cliff is felt well before the nose is in it),
   and one on each of the nearest walls (the solids of 13m2).
   · seaFloor(...) finds the first kind, seaWalls(...) the others: rows [nx, ny, nz, off] in SEAP, the free side is n·x > off.
   · seaBody(K) = the outermost points of a kind's shape, however its wings or flippers beat; seaReach = how far it sticks out towards a plane: a nose, a wing tip or a belly counts, whichever
     way it is turned. Both come from the shape itself, so a new model needs nothing here.
   · seaLook(S, i...) keeps those planes for fish i of a shoal (S.kP) and looks again only when it has gone far enough for them to be out of date (S.kD, metres).
   · seaSpot: the spot a fish makes for, moved out of the ground. seaKeep: its speed, bent along whatever is near: the closer, the slower it may come nearer, so it never gets there and nothing jumps.
   fshStep and the others of 13m5b use these; the giants have their own (13m6b, gntKeep) on the same planes. */
const SEAP=new Float64Array(32),SEAV=new Float64Array(3),_sD=new THREE.Vector3(),_sA=new THREE.Vector3(),_sB=new THREE.Vector3();
const seaFl=(x,y,z)=>ATL_R-atlDepth(_sD.set(x,y,z).normalize());
/* the outermost points of a shape, 1 long (26 ways out of it). mv: how it moves in its shader (13m5): the wings of a ray beat up and down, a turtle's flippers, a dolphin's tail; a fish waves sideways */
function seaPoints(g,mv=0){const id='sb'+mv;if(g.userData[id])return g.userData[id];const P=g.attributes.position,A=P.array,n=P.count,best=[],out=[],D=[];for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)if(x||y||z){const l=Math.hypot(x,y,z);D.push(x/l,y/l,z/l);best.push(-1e9);out.push(0,0,0);}
  const step=Math.max(1,Math.floor(n/6000)),nd=best.length;for(let i=0;i<n;i+=step){const x=A[i*3],y=A[i*3+1],z=A[i*3+2],ax=Math.abs(x);let dx=0,dy=0;if(mv===1)dy=.9*ax*ax;else if(mv===2)dy=ax>.2?.75*(ax-.2):0;else if(mv===6)dy=z<.1?.09:.03;else if(mv===0||mv===4)dx=.02+.06*Math.max(0,.4-z);else if(mv===7||mv===3)dx=.03;
    for(let k=0;k<nd;k++){const a=D[k*3],b=D[k*3+1],X=x+(a>0?dx:a<0?-dx:0),Y=y+(b>0?dy:b<0?-dy:0),v=a*X+b*Y+D[k*3+2]*z;if(v>best[k]){best[k]=v;out[k*3]=X;out[k*3+1]=Y;out[k*3+2]=z;}}}
  const L=[];for(let k=0;k<nd;k++){let dup=false;for(let j=0;j<L.length;j+=3)if(Math.hypot(L[j]-out[k*3],L[j+1]-out[k*3+1],L[j+2]-out[k*3+2])<.012){dup=true;break;}if(!dup)L.push(out[k*3],out[k*3+1],out[k*3+2]);}
  const B=g.userData[id]=new Float32Array(L);B.r=0;B.w=0;B.dn=0;B.up=0;for(let j=0;j<B.length;j+=3){B.r=Math.max(B.r,Math.hypot(B[j],B[j+1],B[j+2]));B.w=Math.max(B.w,Math.abs(B[j]));B.dn=Math.max(B.dn,-B[j+1]);B.up=Math.max(B.up,B[j+1]);}return B;}
function seaBody(K){if(K.sb)return K.sb;let B=seaPoints(K.hi.g,K.mv);if(K.id==='puffer'){/* blown up */B=Float32Array.from(B);const o=seaPoints(K.hi.g,K.mv);for(let j=0;j<B.length;j+=3){B[j]*=1.9;B[j+1]*=1.7;}B.r=o.r*1.1;B.w=o.w*1.9;B.dn=o.dn*1.7;B.up=o.up*1.7;}return K.sb=B;}
/* how far it reaches against a plane whose normal is (a, b, c) seen from the body itself (across, up, ahead) */
function seaReach(B,a,b,c){let m=-1e9;for(let j=0;j<B.length;j+=3){const v=-(a*B[j]+b*B[j+1]+c*B[j+2]);if(v>m)m=v;}return m;}
/* the floor under p (its middle), heading f, as one or two planes from row k on; reach: how far ahead, w: half as wide as it is, bk: how far back. Gives [k, how high it is] in SEAF */
const SEAF=[0,0];
function seaFloor(px,py,pz,fx,fy,fz,reach,w,bk,k){const l=Math.sqrt(px*px+py*py+pz*pz),nx=px/l,ny=py/l,nz=pz/l,f0=seaFl(px,py,pz),h=l-f0;SEAF[0]=k;SEAF[1]=h;if(h>reach*1.5+2.5)return;
  let up=fx*nx+fy*ny+fz*nz,hx=fx-nx*up,hy=fy-ny*up,hz=fz-nz*up,q=Math.sqrt(hx*hx+hy*hy+hz*hz);if(q<.05){if(Math.abs(ny)<.9){hx=nz;hy=0;hz=-nx;}else{hx=0;hy=-nz;hz=ny;}q=Math.sqrt(hx*hx+hy*hy+hz*hz);}hx/=q;hy/=q;hz/=q;const sx=ny*hz-nz*hy,sy=nz*hx-nx*hz,sz=nx*hy-ny*hx;
  const at=(a,b)=>seaFl(px+hx*a+sx*b,py+hy*a+sy*b,pz+hz*a+sz*b)-f0,a1=reach*.45,s1=at(a1,0)/a1,s2=at(reach,0)/reach,gf=Math.max(s1,s2),gb=-at(-bk,0)/bk,gr=at(0,w)/w,gl=-at(0,-w)/w,gs=Math.abs(gr)>Math.abs(gl)?gr:gl;
  /* ahead and behind both higher: a hollow, two planes. Both lower: a ridge, a level one will do */let g1,g2=null;if(gf>gb+.12){g1=gf;g2=gb;}else g1=gf<0&&gb>0?0:Math.abs(gf)<Math.abs(gb)?gf:gb;
  for(const g of g2==null?[g1]:[g1,g2]){let a=nx-hx*g-sx*gs,b=ny-hy*g-sy*gs,c=nz-hz*g-sz*gs;const m=1/Math.sqrt(a*a+b*b+c*c),o=k*4;a*=m;b*=m;c*=m;SEAP[o]=a;SEAP[o+1]=b;SEAP[o+2]=c;SEAP[o+3]=(a*nx+b*ny+c*nz)*f0;k++;}SEAF[0]=k;}
/* the nearest walls: the (at most) max nearest solids within reach that face different ways, as planes from row k on. Gives the distance to the nearest; SEAF[0] the next free row */
const SEAW=new Float64Array(5*8);
function seaWalls(px,py,pz,L,reach,k,max=3){const l=Math.sqrt(px*px+py*py+pz*pz),dx=px/l,dy=py/l,dz=pz/l;let D=reach+1,n=0;
  for(const S of L){const F=S.F,c=dx*F.o.x+dy*F.o.y+dz*F.o.z,a=dx*F.x.x+dy*F.x.y+dz*F.x.z,b=dx*F.z.x+dy*F.z.y+dz*F.z.z,s=Math.sqrt(a*a+b*b),q0=s>1e-7?Math.atan2(s,c)*S.r0/s:S.r0,X=a*q0,Z=b*q0,Y=l-S.r0;if(Math.sqrt(X*X+Z*Z)>S.R+reach||Y>S.top+reach)continue;
    /* this structure's axes, carried over to where p is */let ax=0,ay=0,az=0,cx=0,cy=0,cz=0,set=false;
    const put=(e,gx,gy,gz)=>{if(e<D)D=e;if(e>=reach)return;if(!set){set=true;const u=a/(1+c),v=b/(1+c);ax=F.x.x-u*(F.o.x+dx);ay=F.x.y-u*(F.o.y+dy);az=F.x.z-u*(F.o.z+dz);cx=F.z.x-v*(F.o.x+dx);cy=F.z.y-v*(F.o.y+dy);cz=F.z.z-v*(F.o.z+dz);}
      const Nx=ax*gx+dx*gy+cx*gz,Ny=ay*gx+dy*gy+cy*gz,Nz=az*gx+dz*gy+cz*gz;let j=0;for(;j<n;j++){const o=j*5;if(SEAW[o]*Nx+SEAW[o+1]*Ny+SEAW[o+2]*Nz>.93)break;}
      if(j<n){if(e>=SEAW[j*5+3])return;}else if(n<8)n++;else{let w=0;for(let i=1;i<8;i++)if(SEAW[i*5+3]>SEAW[w*5+3])w=i;if(SEAW[w*5+3]<=e)return;j=w;}const o=j*5;SEAW[o]=Nx;SEAW[o+1]=Ny;SEAW[o+2]=Nz;SEAW[o+3]=e;};
    for(const q of S.b){const ex=X-q[0],ez=Z-q[2],ey=Y-q[1],bx=ex*q[6]+ez*q[7],bz=ez*q[6]-ex*q[7],qx=Math.abs(bx)-q[3],qz=Math.abs(bz)-q[5],qy=Math.abs(ey)-q[4];if(qx>reach||qy>reach||qz>reach)continue;let gx=0,gy=0,gz=0,e;
      if(qx<0&&qy<0&&qz<0){e=Math.max(qx,qy,qz);if(e===qy)gy=ey<0?-1:1;else if(e===qx)gx=bx<0?-1:1;else gz=bz<0?-1:1;}else{gx=Math.max(qx,0)*(bx<0?-1:1);gy=Math.max(qy,0)*(ey<0?-1:1);gz=Math.max(qz,0)*(bz<0?-1:1);e=Math.sqrt(gx*gx+gy*gy+gz*gz)||1e-6;gx/=e;gy/=e;gz/=e;}
      put(e,gx*q[6]-gz*q[7],gy,gx*q[7]+gz*q[6]);}
    for(const q of S.c){const ex=X-q[0],ez=Z-q[1],r0=Math.sqrt(ex*ex+ez*ez)||1e-6,r=r0-q[2],y=Math.max(q[3]-Y,Y-q[4]);if(r>reach||y>reach)continue;const ys=Y>(q[3]+q[4])/2?1:-1;if(r<0&&y<0){if(r>y)put(r,ex/r0,0,ez/r0);else put(y,0,ys,0);}else{const a1=Math.max(r,0),b1=Math.max(y,0),e=Math.sqrt(a1*a1+b1*b1)||1e-6;put(e,ex/r0*a1/e,ys*b1/e,ez/r0*a1/e);}}}
  /* the nearest of them, as planes */for(let m=0;m<max&&m<n;m++){let j=-1,e=1e9;for(let i=0;i<n;i++)if(SEAW[i*5+3]<e){e=SEAW[i*5+3];j=i;}if(j<0||e>=reach)break;const o=j*5,p=k*4;SEAP[p]=SEAW[o];SEAP[p+1]=SEAW[o+1];SEAP[p+2]=SEAW[o+2];SEAP[p+3]=SEAW[o]*px+SEAW[o+1]*py+SEAW[o+2]*pz-e;SEAW[o+3]=1e9;k++;}
  SEAF[0]=k;return D;}
/* ---- a shoal's planes ---- five a fish at most */
function seaShoal(S){if(S.kP)return;S.kP=new Float64Array(S.n*20);S.kN=new Uint8Array(S.n);S.kD=new Float32Array(S.n);}
function seaLook(S,i,px,py,pz,fx,fy,fz,L,v){const B=seaBody(S.k),r=L*B.r,rch=r+.35+v*.8;let go=6;seaFloor(px,py,pz,fx,fy,fz,rch,Math.max(.3,B.w*L+.15),Math.max(.3,L*.5),0);let k=SEAF[0];const h=SEAF[1];go=k?Math.max(.06,Math.min(1.2,(h-r)*.35)):Math.max(.5,(h-rch)*.4);
  if(S.Ln&&S.Ln.length){const D=seaWalls(px,py,pz,S.Ln,r+.5+v*.8,k);k=SEAF[0];go=Math.min(go,Math.max(.05,(D-r)*.5));}
  S.kN[i]=k;S.kD[i]=go;const o=i*20;for(let j=0;j<k*4;j++)S.kP[o+j]=SEAP[j];return k;}
/* its axes, for those that are near something: across and up (what fshPut draws it with) */
const SEAX=new Float64Array(6);
function seaAxes(nx,ny,nz,fx,fy,fz){let a=ny*fz-nz*fy,b=nz*fx-nx*fz,c=nx*fy-ny*fx;const m=1/(Math.sqrt(a*a+b*b+c*c)||1);a*=m;b*=m;c*=m;SEAX[0]=a;SEAX[1]=b;SEAX[2]=c;SEAX[3]=fy*c-fz*b;SEAX[4]=fz*a-fx*c;SEAX[5]=fx*b-fy*a;}
/* the spot it makes for (p + SEAV) moved to the free side of every plane, with room m to spare */
function seaSpot(S,i,px,py,pz,fx,fy,fz,L,m){const B=seaBody(S.k),k=S.kN[i],Q=S.kP;for(let j=0;j<k;j++){const o=i*20+j*4,a=Q[o],b=Q[o+1],c=Q[o+2],d=a*(px+SEAV[0])+b*(py+SEAV[1])+c*(pz+SEAV[2])-Q[o+3];if(d>L*B.r+m)continue;const s=seaReach(B,a*SEAX[0]+b*SEAX[1]+c*SEAX[2],a*SEAX[3]+b*SEAX[4]+c*SEAX[5],a*fx+b*fy+c*fz)*L+m-d;if(s>0){SEAV[0]+=a*s;SEAV[1]+=b*s;SEAV[2]+=c*s;}}}
/* the speed SEAV bent along what's near: towards a plane no faster than c times the gap that's left, away from it at least that fast if there's none left. Gives how much had to go */
function seaKeep(S,i,px,py,pz,fx,fy,fz,L,c,out,mg){const B=seaBody(S.k),k=S.kN[i],Q=S.kP,V=SEAV;let hit=0;for(let r=0;r<2;r++){let again=false;for(let j=0;j<k;j++){const o=i*20+j*4,a=Q[o],b=Q[o+1],e=Q[o+2],d=a*px+b*py+e*pz-Q[o+3],vn=a*V[0]+b*V[1]+e*V[2];if(d>L*B.r+mg&&(vn>=0||(d-L*B.r-mg)*c>-vn))continue;
      const g=d-seaReach(B,a*SEAX[0]+b*SEAX[1]+e*SEAX[2],a*SEAX[3]+b*SEAX[4]+e*SEAX[5],a*fx+b*fy+e*fz)*L-mg,lim=g>0?-g*c:Math.min(-g*c,out);if(vn<lim-1e-6){const w=lim-vn;V[0]+=a*w;V[1]+=b*w;V[2]+=e*w;hit+=w;again=true;}}if(!again||k<2)break;}return hit;}
/* a spot free of ground and walls near p: up from the floor, out of the walls, over the top if need be (for putting a fish somewhere) */
function seaFree(p,r,near){for(let g=0;g<6;g++){const l=p.length(),f=seaFl(p.x,p.y,p.z)+r;if(l<f)p.multiplyScalar(f/l);if(!near||!near.length)return p;const D=seaWalls(p.x,p.y,p.z,near,r,0,1);if(D>=r)return p;p.x+=SEAP[0]*(r-D+.02);p.y+=SEAP[1]*(r-D+.02);p.z+=SEAP[2]*(r-D+.02);if(g>2)p.multiplyScalar(1+.6/l);}return p;}
/* away from the island along the ball, level: where the water gets deeper */
function seaOut(p,out){const l=p.length(),y=p.y/l;return out.set(p.x/l*y,y*y-1,p.z/l*y).normalize();}
/* the direction d (from the middle), moved away from the island until there's at least dep of water */
function seaDeep(d,dep){for(let i=0;i<14&&atlDepth(d)<dep;i++){seaOut(d,_sA);d.addScaledVector(_sA,5/ATL_R).normalize();}return d;}
/* the middle of a shoal keeps off them too: over the floor by S.lo, round and over buildings, out of the shallows */
function seaMid(S,dt,cv){const c=S.c;if(S.lo==null){const B=seaBody(S.k);S.lo=Math.max(S.h0*.6,B.dn*S.k.s1+.2,S.rad*S.flat*.45);S.cq=new Float64Array(4);S.ck=0;S.cf=0;}
  if((FSH.fr+S.id)%5===0){const l=c.length();_sA.copy(S.t).sub(c);const m=_sA.length()||1;_sA.multiplyScalar(Math.min(1,(2+cv)/m)).add(c);S.cf=Math.max(seaFl(c.x,c.y,c.z),seaFl(_sA.x,_sA.y,_sA.z))+S.lo;S.ck=0;if(S.Ln&&S.Ln.length){const D=seaWalls(c.x,c.y,c.z,S.Ln,1.6,0,1);if(D<1.6){S.ck=1;for(let j=0;j<4;j++)S.cq[j]=SEAP[j];}}S.sh=S.cf>ATL_R-Math.max(1,S.top)-.3;}
  const l=c.length(),sp=(cv*1.3+.3)*dt;if(l<S.cf)c.multiplyScalar(Math.min(S.cf,l+sp)/l);if(S.sh)c.addScaledVector(seaOut(c,_sA),sp*1.6);if(S.ck){const q=S.cq,d=q[0]*c.x+q[1]*c.y+q[2]*c.z-q[3];if(d<.9){const w=Math.min(.9-d,sp*1.2);c.x+=q[0]*w;c.y+=q[1]*w;c.z+=q[2]*w;const u=1+sp*.8/c.length();if(c.length()*u<ATL_R-1.5)c.multiplyScalar(u);}}}
/* ---- on the ground, and at home ---- */
const _sN=new THREE.Vector3(),_sU=new THREE.Vector3(),_sW=new THREE.Vector3();
/* standing at p, r wide: p is put on the floor so high that no bump comes through, the slope's normal goes into N[j], eased by k */
function seaStand(p,r,N,j,k){const n=_sN.copy(p).normalize(),u=Math.abs(n.y)<.9?_sU.set(n.z,0,-n.x).normalize():_sU.set(0,-n.z,n.y).normalize(),w=_sW.crossVectors(n,u),l=p.length(),at=(a,b)=>seaFl(n.x*l+u.x*a+w.x*b,n.y*l+u.y*a+w.y*b,n.z*l+u.z*a+w.z*b),c=at(0,0),e=at(r,0),o=at(-r,0),s=at(0,r),q=at(0,-r),g=(e-o)/(2*r),h=(s-q)/(2*r),z=r*.75,v=(g+h)*z,y=(g-h)*z;
  p.copy(n).multiplyScalar(Math.max(c,(e+o)/2,(s+q)/2,at(z,z)-v,at(-z,-z)+v,at(z,-z)-y,at(-z,z)+y));n.addScaledVector(u,-g).addScaledVector(w,-h).normalize();if(!(N[j]||N[j+1]||N[j+2]))k=1;n.set(N[j]+(n.x-N[j])*k,N[j+1]+(n.y-N[j+1])*k,N[j+2]+(n.z-N[j+2])*k).normalize();N[j]=n.x;N[j+1]=n.y;N[j+2]=n.z;return p;}
/* crabs and octopuses start on open ground, not under a building */
function seaGround(S){for(let i=0;i<S.n;i++){fshBasis(_fN.copy(S.dir));let a=0;for(let g=0;g<30;g++){a=S.q()*6.283;const m=(S.rad+g*.4)*Math.sqrt(S.q())/ATL_R;_fA.copy(S.dir).addScaledVector(_fB,Math.cos(a)*m).addScaledVector(_fC,Math.sin(a)*m).normalize();_fA.multiplyScalar(ATL_R-atlDepth(_fA)+.3);if(_fA.length()<ATL_R-1&&(!S.Ln.length||atlDist(_fA,S.Ln,2)>.75))break;}
  const j=i*3;S.P[j]=_fA.x;S.P[j+1]=_fA.y;S.P[j+2]=_fA.z;S.F[j]=_fB.x*Math.cos(a)+_fC.x*Math.sin(a);S.F[j+1]=_fB.y*Math.cos(a)+_fC.y*Math.sin(a);S.F[j+2]=_fB.z*Math.cos(a)+_fC.z*Math.sin(a);S.kD[i]=0;}}
/* the walls round one that walks, as upright planes (only what stands in its way sideways); and its speed v bent along them. Gives how much had to go */
function seaFoot(S,i,p,n){S.kN[i]=0;S.kD[i]=1.5;if(!S.Ln||!S.Ln.length)return;const D=seaWalls(p.x+n.x*.12,p.y+n.y*.12,p.z+n.z*.12,S.Ln,2,0,5),m=SEAF[0],Q=S.kP;let k=0;S.kD[i]=Math.max(.05,(D-.35)*.5);if(D>=2)return;for(let j=0;j<m;j++){const a=SEAP[j*4],b=SEAP[j*4+1],c=SEAP[j*4+2],e=SEAP[j*4+3],u=a*n.x+b*n.y+c*n.z;if(u>.93)continue;const o=i*20+k*4,x=a-n.x*u,y=b-n.y*u,z=c-n.z*u,q=1/Math.sqrt(x*x+y*y+z*z),d=a*p.x+b*p.y+c*p.z-e;Q[o]=x*q;Q[o+1]=y*q;Q[o+2]=z*q;Q[o+3]=(x*p.x+y*p.y+z*p.z)*q-d;k++;}S.kN[i]=k;}
function seaFeet(S,i,p,v,r){const Q=S.kP;let hit=0;for(let j=0;j<S.kN[i];j++){const o=i*20+j*4,d=Q[o]*p.x+Q[o+1]*p.y+Q[o+2]*p.z-Q[o+3]-r,lim=d>0?-d*5:Math.min(-d*5,.8),vn=Q[o]*v.x+Q[o+1]*v.y+Q[o+2]*v.z;if(vn<lim){const w=lim-vn;v.x+=Q[o]*w;v.y+=Q[o+1]*w;v.z+=Q[o+2]*w;hit+=w;}}return hit;}
/* for those that never leave their place (p, up u): the planes within r of it, once (S.hP, S.hN); and a point moved r out of them */
function seaHome(S,p,u,r){if(S.hP)return;fshBasis(_fN.copy(u));const x=p.x+u.x*.25,y=p.y+u.y*.25,z=p.z+u.z*.25;seaFloor(x,y,z,_fB.x,_fB.y,_fB.z,r*.7,r*.5,r*.5,0);let k=SEAF[0];const L=atlNear(p,r+3);if(L.length){seaWalls(x,y,z,L,r,k,3);k=SEAF[0];}S.hN=k;S.hP=Float64Array.from(SEAP.subarray(0,k*4));}
function seaOutOf(P,k,q,r){for(let j=0;j<k;j++){const o=j*4,d=P[o]*q.x+P[o+1]*q.y+P[o+2]*q.z-P[o+3];if(d<r){const w=r-d;q.x+=P[o]*w;q.y+=P[o+1]*w;q.z+=P[o+2]*w;}}return q;}
