/* ---------- pentagon grid over the ground (building mode, optional): see pentGrid() below ---------- */
const hexG=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.32,depthWrite:false}));hexG.renderOrder=2;hexG.visible=false;scene.add(hexG);

/* ---------- sky bridges: a curved walkway from one door to another ----------
   the path is a cubic curve that leaves each door straight out of its wall and bends to meet the other one,
   laid over the planet (so it follows the curvature on long spans) with the height eased from one door's floor to the other's */
const SKY_W=1.25,SKY_PRICE=30;const skyG=new THREE.Group();scene.add(skyG);
const SKY_DECK=std(0x9a6a3c,.85,0),SKY_RAIL=std(0x5a3a22,.8,0);
/* a door on the planet: p the middle of the way through it on its floor, dir, n straight out of its wall, a along its wall, hw half the width you can walk through */
function doorInfo(key){const w=state.walls[key],d=state.doors[key];if(!w||!d)return null;const F=LF.get(w.lot);if(!F)return null;const L=LY(w.lot,w.l)+.04,q=doorSpan(w,d),pa=q.def?.pass||[-q.W/2,q.W/2],fl=(!!d.flip)!==(!!d.turn),mid=(pa[0]+pa[1])/2*(fl?-1:1),m=wallP(w,q.c+mid/q.T1);
  const p=lp(F,...m,L),dir=p.clone().normalize(),n=wallNrm(F,w);n.addScaledVector(dir,-n.dot(dir)).normalize();return{p,dir,n,a:new V3().crossVectors(dir,n).normalize(),hw:(pa[1]-pa[0])/2,h:p.length()-R,F,w,def:q.def};}
function skyPath(ka,kb,m){/* m: its bends (13zy-sky-edit) */const A=doorInfo(ka),B=doorInfo(kb);if(!A||!B||ka===kb)return null;
  const AB=B.p.clone().sub(A.p);if(A.n.dot(AB)<0)A.n.negate();if(B.n.dot(AB)>0)B.n.negate();
  const a0=A.dir.clone().multiplyScalar(R).addScaledVector(A.n,.14),b0=B.dir.clone().multiplyScalar(R).addScaledVector(B.n,.14);a0.setLength(R);b0.setLength(R);
  const span=a0.distanceTo(b0);if(span<.6||a0.angleTo(b0)>1.3)return null;const k=span*.42,a1=a0.clone().addScaledVector(A.n,k),b1=b0.clone().addScaledVector(B.n,k);
  const bz=t=>{const u=1-t;return a0.clone().multiplyScalar(u*u*u).addScaledVector(a1,3*u*u*t).addScaledVector(b1,3*u*t*t).addScaledVector(b0,t*t*t).normalize();},bd=m&&m.length?skyBend(m,span):null;let wide=span;if(bd){wide=0;let p=0;for(let q=1;q<=40;q++){const x=bd(q/40)[1];wide+=Math.hypot(span/40,x-p);p=x;}}
  const N=Math.min(400,Math.max(bd?40:16,Math.ceil(wide*(bd?4.5:3.5)))),pts=[],dirs=[],hs=[],ups=[];
  for(let q=0;q<=N;q++){const t=q/N,d=bz(t),o=bd&&bd(t);if(o){const g=bz(Math.min(1,t+.004)).sub(bz(Math.max(0,t-.004)));d.addScaledVector(new V3().crossVectors(g,d).normalize(),o[1]/R).normalize();}
    const e=t*t*(3-2*t);let h=A.h+(B.h-A.h)*e+(o?o[0]:0);h=Math.max(h,groundH(d)+.12);dirs.push(d);hs.push(h);pts.push(d.clone().multiplyScalar(R+h));
    const ends=A.F.c.clone().lerp(B.F.c,e).normalize(),m=Math.sin(Math.PI*t);ups.push(ends.lerp(d,m).normalize());}
  let len=0;for(let q=1;q<=N;q++)len+=pts[q].distanceTo(pts[q-1]);
  /* across the deck: which way its side goes, and how much higher it lies per metre that way (its ends lie flat with their house, so they lean on a small planet) */
  const side=[],sl=[];let rad=0;for(let q=0;q<=N;q++){const U=ups[q],tg=pts[Math.min(N,q+1)].clone().sub(pts[Math.max(0,q-1)]).normalize();tg.addScaledVector(U,-tg.dot(U)).normalize();const S=new V3().crossVectors(tg,U).normalize(),k=S.dot(dirs[q]);side.push(S);sl.push(k/Math.sqrt(Math.max(.2,1-k*k)));rad=Math.max(rad,dirs[q].distanceTo(dirs[N>>1]));}
  return{pts,dirs,hs,ups,side,sl,rad,len,N};}
/* where you are relative to a bridge: distance from its centre line (in metres up there, not on the ground below), the deck's height under or over that spot, and whether you're past either end. null: nowhere near it */
function skyNear(P,d){const m=P.dirs[P.N>>1];if(Math.hypot(d.x-m.x,d.y-m.y,d.z-m.z)>P.rad+3/R)return null;let bd=1e9,bq=0,bt=0,b0=0;
  for(let q=0;q<P.N;q++){const a=P.dirs[q],b=P.dirs[q+1],x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,u=d.x-a.x,v=d.y-a.y,w=d.z-a.z,t0=(u*x+v*y+w*z)/(x*x+y*y+z*z),t=t0<0?0:t0>1?1:t0,e=(u-x*t)**2+(v-y*t)**2+(w-z*t)**2;if(e<bd){bd=e;bq=q;bt=t;b0=t0;}}
  const a=P.dirs[bq],b=P.dirs[bq+1],S=P.side[bq],h=P.hs[bq]+(P.hs[bq+1]-P.hs[bq])*bt,k=R+h,s=((d.x-a.x-(b.x-a.x)*bt)*S.x+(d.y-a.y-(b.y-a.y)*bt)*S.y+(d.z-a.z-(b.z-a.z)*bt)*S.z)*k,hw=SKY_W/2;
  return{lat:Math.sqrt(bd)*k,h:h+Math.max(-hw,Math.min(hw,s))*(P.sl[bq]+(P.sl[bq+1]-P.sl[bq])*bt),out:(bq===0&&b0<0?-b0:bq===P.N-1&&b0>1?b0-1:0)*a.distanceTo(b)*k};}
function skyGeo(P,style){const side=P.side,up=P.ups;
  if(style==='log'&&LOGM.ready){const lg=new THREE.Group();logSky(P,side,up,lg);return lg;}
  const g=new THREE.Group(),pos=[],uv=[],idx=[];let acc=0,n0=0;const hw=SKY_W/2,th=.14;
  const ring=(q,s0)=>{const c=P.pts[q],S=side[q],U=up[q];return[c.clone().addScaledVector(S,-hw),c.clone().addScaledVector(S,hw),c.clone().addScaledVector(S,hw).addScaledVector(U,-th),c.clone().addScaledVector(S,-hw).addScaledVector(U,-th)];};
  for(let q=0;q<=P.N;q++){if(q)acc+=P.pts[q].distanceTo(P.pts[q-1]);const r=ring(q);for(const[k,v]of r.entries()){pos.push(v.x,v.y,v.z);uv.push(acc/1.2,[0,1,1,0][k]*1.04);}}
  for(let q=0;q<P.N;q++){const a=q*4,b=a+4;for(const[i,j]of[[0,1],[1,2],[2,3],[3,0]])idx.push(a+i,b+i,b+j,a+i,b+j,a+j);}
  const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));dg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));dg.setIndex(idx);dg.computeVertexNormals();
  const deck=new THREE.Mesh(dg,SKY_DECK);deck.material.side=THREE.DoubleSide;g.add(deck);
  /* plank lines across the deck, posts and two hand rails */
  for(const s2 of[-1,1]){const rp=[];for(let q=0;q<=P.N;q++)rp.push(P.pts[q].clone().addScaledVector(side[q],s2*(hw-.05)).addScaledVector(up[q],.92));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp),P.N*2,.04,6,false),SKY_RAIL));
    const mid=[];for(let q=0;q<=P.N;q++)mid.push(P.pts[q].clone().addScaledVector(side[q],s2*(hw-.05)).addScaledVector(up[q],.48));g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mid),P.N*2,.022,5,false),SKY_RAIL));}
  const postG=new THREE.CylinderGeometry(.035,.04,.95,6);postG.translate(0,.47,0);let next=0;acc=0;
  for(let q=0;q<=P.N;q++){if(q)acc+=P.pts[q].distanceTo(P.pts[q-1]);if(acc<next&&q!==P.N)continue;next=acc+1.1;
    for(const s2 of[-1,1]){const m=new THREE.Mesh(postG,SKY_RAIL),U=up[q],S=side[q];m.position.copy(P.pts[q]).addScaledVector(S,s2*(hw-.05));m.quaternion.setFromUnitVectors(new V3(0,1,0),U);g.add(m);}}
  /* a beam under the middle so long spans look carried */
  const beam=[];for(let q=0;q<=P.N;q++)beam.push(P.pts[q].clone().addScaledVector(up[q],-th-.06));g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(beam),P.N*2,.07,6,false),SKY_RAIL));
  return g;}
const skyPaths=new Map();
function rebuildSky(){skyG.clear();skyPaths.clear();if(!state)return;state.bridges=state.bridges||{};
  for(const[id,b]of Object.entries(state.bridges)){const P=skyPath(b.a,b.b,b.m);if(!P)continue;skyPaths.set(id,P);const g=skyGeo(P,b.style);g.traverse(o=>{o.userData.kind='bridges';o.userData.key=id;});skyG.add(g);}}
/* What is solid of a bridge: the deck from above (skySurface), from below with everything that hangs under it, SKY_U (skyHeads, for headLid), the deck beside your body, and its rails from both sides up to SKY_RL (skyPen; skyCross for steps too long to notice them) */
const SKY_U=.28,SKY_RL=.72,/* the top of a rail, and how far from the middle it runs: you can stand and walk on it (the user's rule). A jump whose feet come over SKY_RL gets you up */SKY_RT=.95,SKY_RX=SKY_W/2-.055;
function skyRail(q,y){const on=y!=null&&Math.abs(y-q.h-SKY_RT)<.1;return q.out<.05&&q.lat>SKY_RX-(on?.18:.05)&&q.lat<SKY_RX+.18?q.h+SKY_RT:-1e9;}
/* how much room he needs over his feet to walk under something: his real height, less when he crouches (13zy-moves; his eyes go down with it) */function bodyH(){return CRH.on?1.1:1.5;}
function skySurface(d,y,tol){let h=-1e9;for(const P of skyPaths.values()){const q=skyNear(P,d);if(!q)continue;if(q.lat<=SKY_W/2-.05&&q.out<.2&&q.h<=y+tol&&q.h>h)h=q.h;const r=skyRail(q,y);if(r<=y+Math.min(tol,.23)&&r>h)h=r;}return h;}
function onSkyDeck(d,y){for(const P of skyPaths.values()){const q=skyNear(P,d);if(q&&q.out<=0&&q.lat<=SKY_W/2&&Math.abs(y-q.h)<.6)return true;}return false;}
function skyHeads(d){const L=[];for(const P of skyPaths.values()){const q=skyNear(P,d);if(q&&q.out<=.25&&q.lat<SKY_W/2+.2)L.push({h:q.h,u:q.h-SKY_U});}return L;}
function skyPen(d,y){const hw=SKY_W/2,to=hw+.21;for(const P of skyPaths.values()){const q=skyNear(P,d);if(!q||q.out>.01||q.lat>=hw+.2)continue;const u=q.h-SKY_U-y,H=bodyH();
    if(u>=H||y>q.h+SKY_RL)continue;/* the deck at your body: out to the side, or to where there's more room under it */if(u>.45)return Math.min(to-q.lat,(H-u)*.5+.005);
    /* outside the rail, or with your knees in the deck */if(q.lat>hw-.05||q.h-y>.42)return to-q.lat;const e=hw-.12;if(q.lat>e)return q.lat-e+.01;}return 0;}
/* does a step from p0 to p1 go through a rail, or right through the deck? */
function skyCross(p0,p1,y){for(const P of skyPaths.values()){const L=p0.distanceTo(p1)*R,n=Math.max(1,Math.ceil(L/.25));let was=0,q=skyNear(P,p0);if(!q&&!skyNear(P,p1))continue;const in0=n>1&&skyPen(p0,y)>0;
    for(let i=0;i<=n;i++){const p=i?p0.clone().lerp(p1,i/n).normalize():p0;if(i)q=skyNear(P,p);if(!q||q.out>.05||y>q.h+SKY_RL){was=0;continue;}const u=q.h-SKY_U-y;if(u>.45){was=0;if(i&&n>1&&!in0&&u<bodyH()&&q.lat<SKY_W/2+.2)return true;continue;}
      const c=q.lat<SKY_W/2-.05?1:2;if(was&&c!==was)return true;was=c;}}return false;}
/* the lowest thing over your head at d: the underside of a floor, a ceiling, a roof's boards, a connector or a sky bridge, if it's between your feet (y) and `top`; else 1e9 */
function headLid(d,y,top){let m=1e9;for(const L of[lotSurfaces(d),fillSurfaces(d),skyHeads(d)])for(const sf of L){if(sf.stair)continue;const u=typeof sf==='number'?sf-.06:sf.u??sf.h-.06;if(u>y+.6&&u<top&&u<m)m=u;}return m;}
/* in the air beside an upper floor, a ceiling or a connector: its edge stops you, you don't slip into it and up through it. How deep (0: free); on your feet (stairs, ladders) nothing changes */
function slabPen(d,y){let m=0;const at=h=>{const u=h-.06-y;if(u>.36&&u<1.7)m=Math.max(m,(1.7-u)*.3+.002);};
  for(const[id,F]of LF){if(!insideLot(F,d,.3))continue;for(let l=0;l<=maxLv();l++){
      if(l){const g=lotPlaneAt(F,d,LY(F,l)+.04),f=g&&state.floors[fk(id,Math.floor(g.gi),Math.floor(g.gj),l)];if(f&&!f.bp&&!overStairs(f)&&!arcOff(f,g)&&!offHole(f,g))at(g.h);}
      const g=lotPlaneAt(F,d,LY(F,l+1)),c=g&&state.floors[fk(id,Math.floor(g.gi),Math.floor(g.gj),l)+'|c'];if(c&&!c.bp&&!overStairs(c)&&!arcOff(c,g)&&!offHole(c,g))at(g.h);}}
  for(const h of fillSurfaces(d))at(h);return m;}
/* raycast doors on any level (so you can link a ground floor door to an upper one) */
function pickDoorAny(){for(const h of ray.intersectObjects(groups.walls.children,true)){let a=h.object,vis=true;for(let x=a;x;x=x.parent)if(!x.visible)vis=false;if(!vis)continue;while(a&&!a.userData.kind)a=a.parent;if(a?.userData.kind==='doors')return a.userData.key;if(a?.userData.kind==='walls')return null;}return null;}

/* ---------- connectors: fill the space between two buildings ----------
   pick one side of each lot; the gap between those two sides gets a floor on each chosen level, solid walls along
   both open sides (down into the ground) and a flat roof, so the buildings read as one. It follows the planet's curve. */
const FILL_PRICE=12,fillG=new THREE.Group();scene.add(fillG);const FILL_ROOF=std(0x6a5a4c,.9,0);
const lotEdgeG=(F,e)=>[[[0,0],[F.w,0]],[[F.w,0],[F.w,F.h]],[[F.w,F.h],[0,F.h]],[[0,F.h],[0,0]]][e];
function edgeAt(F,d){const L=lotLocal(F,d);if(!L)return 0;const gi=L.X/T+F.w/2,gj=L.Z/T+F.h/2,ds=[gj,F.w-gi,F.h-gj,gi];let e=0;for(let k=1;k<4;k++)if(ds[k]<ds[e])e=k;return e;}
function fillShape(f){const FA=LF.get(f.a.lot),FB=LF.get(f.b.lot);if(!FA||!FB||f.a.lot===f.b.lot)return null;
  const[a0,a1]=lotEdgeG(FA,f.a.edge);let[b0,b1]=lotEdgeG(FB,f.b.edge);const P=(F,g)=>lp(F,g[0],g[1],0);
  if(P(FA,a0).distanceTo(P(FB,b0))+P(FA,a1).distanceTo(P(FB,b1))>P(FA,a0).distanceTo(P(FB,b1))+P(FA,a1).distanceTo(P(FB,b0)))[b0,b1]=[b1,b0];
  const gap=Math.max(P(FA,a0).distanceTo(P(FB,b0)),P(FA,a1).distanceTo(P(FB,b1)));if(gap>30)return null;
  /* the two sides must face each other: outward directions roughly opposite, each one in front of the other */
  const out=(F,e)=>[F.ez.clone().negate(),F.ex.clone(),F.ez.clone(),F.ex.clone().negate()][e],nA=out(FA,f.a.edge),nB=out(FB,f.b.edge),mA=P(FA,a0).add(P(FA,a1)).multiplyScalar(.5),mB=P(FB,b0).add(P(FB,b1)).multiplyScalar(.5),ab=mB.clone().sub(mA);
  /* compare in one frame: carry B's direction over the planet's curve to A */
  const nBt=nB.clone().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(FB.c,FA.c)),abt=ab.clone().addScaledVector(FA.c,-ab.dot(FA.c));
  if(nA.dot(nBt)>-.8||abt.dot(nA)<-.15||abt.dot(nBt)>.15)return null;
  const S={FA,FB,a0,a1,b0,b1,gap,levels:[...f.levels].sort((x,y)=>x-y),ly:l=>LY(FA,l)};
  /* the connector is laid out like a sheet of the first lot's own grid: s runs along A's side in metres (0 at its corner), v from A (0) to
     B (1). dl is where B's side starts on that scale. base(s, v, Y) is a point of the sheet; Y is height above the lot floors */
  const un=(p,q)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[0]-p[0])/L,(q[1]-p[1])/L,L*T];},eA=un(a0,a1),eB=un(b0,b1),WA=eA[2],WB=eB[2],
    dA=P(FA,a1).sub(P(FA,a0)).normalize(),dl0=P(FB,b0).sub(P(FA,a0)).dot(dA),dl1=P(FB,b1).sub(P(FA,a0)).dot(dA),dl=(dl0+dl1)/2-WB/2;
  S.eA=eA;S.base=(q,v,Y)=>{const pa=lp(FA,a0[0]+eA[0]*q/T,a0[1]+eA[1]*q/T,Y),pb=lp(FB,b0[0]+eB[0]*(q-dl)/T,b0[1]+eB[1]*(q-dl)/T,Y);
    const h=(pa.length()-R)*(1-v)+(pb.length()-R)*v;return pa.normalize().lerp(pb.normalize(),v).normalize().multiplyScalar(R+h);};
  /* its outline: each side goes from A's corner to B's corner. shape 'taper' slants from one to the other; 'big' keeps the wider lot's width
     all the way and 'small' the narrower one's, turning to the other lot's corner right at its wall. sharp (0..1): how hard the turns are */
  const lo=Math.min(WA,dl+WB),hi=Math.max(0,dl),sh=f.sharp==null?(f.shape==='big'||f.shape==='small'?1:.5):f.sharp;let shape=f.shape||'taper';if(shape==='small'&&lo-hi<.5)shape='taper';
  const rr=Math.max(.05/Math.max(.05,gap),(1-sh)*.9),win=sh>.5?Math.max(.04,1-(sh-.5)*2):1;
  const tp=v=>{if(sh>.5)return Math.min(1,Math.max(0,(v-.5)/win+.5));const e=v*v*(3-2*v);return e+(v-e)*sh*2;};
  const side=(a,b,m)=>v=>{v=Math.min(1,Math.max(0,v));if(shape==='taper')return a+(b-a)*tp(v);
    const arc=(c,x)=>x>=rr?m:c+(m-c)*Math.sqrt(Math.max(0,1-(1-x/rr)**2));return Math.abs(a-m)>1e-6?arc(a,v):Math.abs(b-m)>1e-6?arc(b,1-v):m;};
  const big=shape==='big';S.sL=side(0,dl,big?Math.min(0,dl):Math.max(0,dl));S.sR=side(WA,dl+WB,big?Math.max(WA,dl+WB):Math.min(WA,dl+WB));S.uneven=Math.abs(dl)>.05||Math.abs(dl+WB-WA)>.05;
  /* where to put corner points: evenly along the gap, closer together where the outline turns */
  {const V=new Set(),add=v=>{if(v>=0&&v<=1)V.add(+v.toFixed(5));},N=Math.max(4,Math.ceil(gap/.35));for(let k=0;k<=N;k++)add(k/N);
    if(S.uneven){if(shape==='taper'){add(.5-win/2);add(.5+win/2);if(sh<.5)for(let k=1;k<16;k++)add(k/16);}else for(let k=0;k<=9;k++){const x=rr*(1-Math.cos(k/9*Math.PI/2));add(x);add(1-x);}}
    S.vs=[...V].sort((x,y)=>x-y);}
  S.lim=[Math.min(0,dl),Math.max(WA,dl+WB)];const mid=(S.lim[0]+S.lim[1])/2;S.gapAt=Y=>S.base(mid,0,Y).distanceTo(S.base(mid,1,Y));
  /* a point of the filling: u runs from one open side to the other (0..1) */
  S.at=(u,v,Y)=>{const l=S.sL(v);return S.base(l+(S.sR(v)-l)*u,v,Y);};
  S.hAt=(u,v,Y)=>S.at(u,v,Y).length()-R;S.top=S.ly(S.levels[S.levels.length-1]+1);
  /* the two open sides as lines in metres (s, t = v × gap), for bumping into them */
  S.gm=Math.max(.3,S.gapAt(1));S.side=[S.sL,S.sR].map(fn=>S.vs.map(v=>[fn(v),v*S.gm]));
  /* gnomonic projection onto a plane at the middle, where the sheet is a plain quadrilateral, for "where am I in it" */
  const c=S.at(.5,.5,0).normalize(),e1=new V3().crossVectors(c,Math.abs(c.y)<.9?new V3(0,1,0):new V3(1,0,0)).normalize(),e2=new V3().crossVectors(c,e1);
  S.pr=d=>{const k=d.dot(c);return k<=0?null:[d.dot(e1)/k,d.dot(e2)/k];};S.quad=Y=>[[0,0],[1,0],[0,1],[1,1]].map(([i,v])=>S.pr(S.base(S.lim[i],v,Y).normalize()));S.q=S.quad(0);
  /* sheet position [0..1 across the limits, v] → [u between the open sides, v, s in metres] */
  S.toU=q=>{if(!q)return null;const x=S.lim[0]+(S.lim[1]-S.lim[0])*q[0],l=S.sL(q[1]),r=S.sR(q[1]);return[(x-l)/Math.max(.02,r-l),q[1],x];};
  return S;}
/* nearest point on a connector's open sides from (s, t): {d, side, k (segment), f (0..1 along it)} */
function fillNear(S,q,t,endsOnly){let best=null;S.side.forEach((L,sd)=>{for(let k=0;k+1<L.length;k++){const[a,b]=L[k],[c,e]=L[k+1],x=c-a,y=e-b,m=x*x+y*y;if(m<1e-9)continue;let g=((q-a)*x+(t-b)*y)/m;if(endsOnly&&(Math.abs(y)>Math.abs(x)||g<0||g>1))continue;g=Math.min(1,Math.max(0,g));
    const d=Math.hypot(q-a-x*g,t-b-y*g);if(!best||d<best.d)best={d,side:sd,k,f:g,v:(b+y*g)/S.gm,s:a+x*g};}});return best;}
/* inverse bilinear (a quad's u,v from a point), after Inigo Quilez */
function invBilin(p,Q){const[a,b,d,cc]=Q,e=[b[0]-a[0],b[1]-a[1]],f=[d[0]-a[0],d[1]-a[1]],g=[a[0]-b[0]+cc[0]-d[0],a[1]-b[1]+cc[1]-d[1]],h=[p[0]-a[0],p[1]-a[1]],cr=(x,y)=>x[0]*y[1]-x[1]*y[0];
  const k2=cr(g,f),k1=cr(e,f)+cr(h,g),k0=cr(h,e);let v;if(Math.abs(k2)<1e-9)v=-k0/k1;else{const w=k1*k1-4*k0*k2;if(w<0)return null;const r=Math.sqrt(w);v=(-k1-r)/(2*k2);if(v<0||v>1)v=(-k1+r)/(2*k2);}
  const den=e[0]+g[0]*v,den2=e[1]+g[1]*v,u=Math.abs(den)>Math.abs(den2)?(h[0]-f[0]*v)/den:(h[1]-f[1]*v)/den2;return[u,v];}
function fillUV(S,d){const p=S.pr(d);return p&&!S.q.some(q=>!q)?S.toU(invBilin(p,S.q)):null;}
/* where you are on a connector at radial height y: its ends and sides stand along the houses' verticals, so the spot over the ground shifts as you rise */
const cl01=x=>Math.min(1.2,Math.max(-.2,x));
function fillUVy(S,d,y){if(y==null||!isFinite(y))return fillUV(S,d);const p=S.pr(d);if(!p)return null;
  /* measure against the connector's outline at your own height: two flat lots on a round planet meet at an angle, so a
     connector can be a wedge only centimetres wide at the floor but metres wide higher up */
  let Y=y-S.hAt(.5,.5,0),uv=null,q=null;
  for(let k=0;k<5;k++){const Q=S.quad(Y);if(Q.some(q=>!q))return null;
    q=invBilin(p,Q);uv=q&&S.toU(q);if(!uv||!isFinite(uv[0])||!isFinite(uv[1]))return null;
    const dY=y-S.hAt(cl01(uv[0]),cl01(uv[1]),Y);Y+=dY;if(Math.abs(dY)<1e-4)break;}
  return uv;}
function fillMesh(S,f){/* in the editor's cut-away view, match the houses: only up to the level you're on, walls cut low */
  const cut=!fp&&cutaway&&viewMode==='down',topY=cut?Math.min(S.top,S.ly(lvl)+.7):S.top,lv=cut?S.levels.filter(l=>l<=lvl):S.levels,vs=S.vs;
  const g=new THREE.Group(),NU=Math.max(2,Math.ceil((S.lim[1]-S.lim[0])/1.5)),put=(pos,uv,idx,mat)=>{const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(uv)ge.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));ge.setIndex(idx);ge.computeVertexNormals();
      const m=new THREE.Mesh(ge,mat);m.userData.own=1;g.add(m);return m;};
  const sheet=(Y,mat)=>{const pos=[],uv=[],idx=[],n=vs.length;for(let i=0;i<=NU;i++)for(const v of vs){const p=S.at(i/NU,v,Y);pos.push(p.x,p.y,p.z);uv.push(i/2,v*S.gm/2);}
    for(let i=0;i<NU;i++)for(let j=0;j+1<n;j++){const a=i*n+j,b=a+n;idx.push(a,a+1,b,b,a+1,b+1);}return put(pos,uv,idx,mat);};
  const WM=WMATS[f.wall]||WMATS.log,wm={body:fillMat(WM.body,'w'+f.wall),top:WM.top};
  /* floors: the first lot's own 2 m tiles carried on across the gap (same size, same direction, same picture on each), cut off along the
     connector's outline. f.turn lays them a quarter turn round */
  const oA=[[0,-1],[1,0],[0,1],[-1,0]][f.a.edge],eA=S.eA,a0=S.a0;
  const tiles=(Y,lk)=>{const G=Math.max(.02,S.gapAt(Y)),nV=Math.max(1,Math.ceil(G/T-.02)),A0=Math.floor(S.lim[0]/T+1e-3),A1=Math.ceil(S.lim[1]/T-1e-3);
    for(let b=0;b<nV;b++){const v0=b*T/G,v1=b===nV-1?1:Math.min(1,(b+1)*T/G),V=[v0,...vs.filter(v=>v>v0+1e-4&&v<v1-1e-4),v1],E=V.map(v=>[S.sL(v),S.sR(v)]);
      for(let a=A0;a<A1;a++){const x0=a*T,x1=x0+T,pos=[],uv=[],idx=[],gc=[a0[0]+eA[0]*(a+.5)+oA[0]*(b+.5),a0[1]+eA[1]*(a+.5)+oA[1]*(b+.5)].map(Math.floor);
        for(let j=0;j+1<V.length;j++){let P=[[E[j][0],V[j]],[E[j][1],V[j]],[E[j+1][1],V[j+1]],[E[j+1][0],V[j+1]]];
          for(const[lim,sg]of[[x0,1],[x1,-1]]){const o=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],ip=(p[0]-lim)*sg>=-1e-6,iq=(q[0]-lim)*sg>=-1e-6;if(ip)o.push(p);if(ip!==iq){const k=(lim-p[0])/(q[0]-p[0]);o.push([lim,p[1]+(q[1]-p[1])*k]);}}P=o;}
          if(P.length<3)continue;/* a point in the middle of the tile keeps wide ones on the planet's curve */const n=pos.length/3,cx=P.reduce((q,p)=>q+p[0],0)/P.length,cv=P.reduce((q,p)=>q+p[1],0)/P.length;
          for(const[q,v]of[[cx,cv],...P]){const w=S.base(q,v,Y);pos.push(w.x,w.y,w.z);const t=v*G/T,gi=a0[0]+eA[0]*q/T+oA[0]*t-gc[0],gj=a0[1]+eA[1]*q/T+oA[1]*t-gc[1];f.turn?uv.push(gj+gc[1],1-gi-gc[0]):uv.push(gi+gc[0],gj+gc[1]);}
          for(let i=0;i<P.length;i++)idx.push(n,n+1+i,n+1+(i+1)%P.length);}
        if(!idx.length)continue;
        /* the top side up, whichever way round the two sides were picked */
        {const p=k=>new V3(pos[idx[k]*3],pos[idx[k]*3+1],pos[idx[k]*3+2]),A=p(0);let nn=new V3().crossVectors(p(1).sub(A),p(2).sub(A));for(let k=3;k<idx.length&&nn.lengthSq()<1e-8;k+=3){const B=p(k);nn=new V3().crossVectors(p(k+1).sub(B),p(k+2).sub(B));}if(nn.dot(A)<0)for(let k=0;k<idx.length;k+=3)[idx[k+1],idx[k+2]]=[idx[k+2],idx[k+1]];}
        const tk=lk+'|'+a+'|'+b,st=f.tiles?.[tk]||f.floor,logT=st==='logf'&&LOGM.ready;
        /* a split-log tile keeps its flat sheet, unseen, so you can still click it to repaint */
        const m=put(pos,uv,idx,logT?LOG_PICK:FMATS[st]||FMATS.oak);m.userData.tile=tk;if(logT)logFillTile(S,a,b,G,Y,g,(eA[0]!==0)!==!!f.turn);}}};
  const under=fillMat(FILL_ROOF,'under');for(const l of lv){tiles(S.ly(l)+.04,l);sheet(S.ly(l)-.1,under);}
  if(topY>=S.top){tiles(S.top,'r');sheet(S.top-.08,under);}
  /* the two open sides: walls from under the ground up to the roof, built on the same verticals as the two lots
     (blending from one to the other), so their edges meet the houses' corners all the way down */
  if(f.wall==='log'&&LOGC.ready){logFillWalls(S,g,topY>=S.top?S.top+.05:topY,LOGC);wm.body=CHINK2();}
  for(const u of[0,1]){const pos=[],uv=[],idx=[],NH=6,TY=topY>=S.top?S.top+.05:topY,base=S.ly(S.levels[0]);let run=0,last=null;
    for(const v of vs){const d=S.at(u,v,0).normalize(),Yb=Math.min(groundH(d)-S.hAt(u,v,0),base)-1.4,q=S.at(u,v,1);if(last)run+=q.distanceTo(last);last=q;
      for(let k=0;k<=NH;k++){const Y=Yb+(TY-Yb)*k/NH,p=S.at(u,v,Y);pos.push(p.x,p.y,p.z);uv.push(run/2,(Y-base)/WALL_H);}}
    for(let j=0;j+1<vs.length;j++)for(let k=0;k<NH;k++){const a=j*(NH+1)+k,b=a+NH+1;idx.push(a,b,a+1,a+1,b,b+1);}
    put(pos,uv,idx,wm.body);
    const tp=[],ti=[];S.side[u].forEach((q,j)=>{const v=vs[j],a=S.at(u,v,TY),b=S.at(u,v,TY-.08),J=Math.min(j,vs.length-2),A=S.at(u,vs[J],TY),D=S.at(u,vs[J+1],TY).sub(A).normalize(),o=new V3().crossVectors(D,a.clone().normalize()).multiplyScalar(.03);
        for(const q of[a.clone().add(o),b.clone().add(o),a.clone().sub(o),b.clone().sub(o)])tp.push(q.x,q.y,q.z);});
    for(let j=0;j+1<vs.length;j++){const a=j*4,b=a+4;ti.push(a,b,a+1,a+1,b,b+1, a+2,a+3,b+2,a+3,b+3,b+2, a,a+2,b,b,a+2,b+2);}
    put(tp,null,ti,fillMat(wm.top,'t'+f.wall));}
  return g;}
let CHINK_D=null;const CHINK2=()=>CHINK_D||(CHINK_D=(m=>{m.side=THREE.DoubleSide;return m;})(CHINK.clone()));
const fillMats=new Map();function fillMat(base,key){if(!fillMats.has(key)){const m=base.clone();if(m.map){m.map=m.map.clone();m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping;m.map.needsUpdate=true;}m.side=THREE.DoubleSide;fillMats.set(key,m);}return fillMats.get(key);}
const fillShapes=new Map();
/* the floor tool on a connector: lay the chosen floor on the tile you click (drag to do several) */
function paintFill(o){const f=state.fills[o.userData.key],tk=o.userData.tile;if(!f||tk==null)return;if((f.tiles?.[tk]||f.floor)===floorStyle||!fillTilePay(f,tk,floorStyle))return;
  rebuildFills();sfx('pick');}
function rebuildFills(){fillG.traverse(m=>{if(m.isMesh&&m.userData.own)m.geometry.dispose();});fillG.clear();fillShapes.clear();if(!state)return;state.fills=state.fills||{};
  for(const[id,f]of Object.entries(state.fills)){const S=fillShape(f);if(!S)continue;fillShapes.set(id,S);
    /* an older ground-floor connector may sit on top of crops or rocks: clear them once (placed things go to storage) */
    if(f.levels.includes(0)&&!f.clr){f.clr=1;let moved=0;for(const[k,it]of Object.entries(state.items)){if(it.lot||it.type==='wreck'||!it.p)continue;const uv=fillUV(S,new V3(...it.p).normalize());if(!uv||uv[0]<-.05||uv[0]>1.05||uv[1]<-.05||uv[1]>1.05)continue;if(!isWild(it)){stash(it.type,1,it);moved++;}delete state.items[k];removeObj('items',k);}
      if(moved)setTimeout(()=>toast(`${moved} thing${moved>1?'s':''} under your connector went to storage`,true),800);save();}const g=fillMesh(S,f);g.traverse(o=>{o.userData.kind='fills';o.userData.key=id;});fillG.add(g);}uploadLots();}
/* walking: floors on each level and the roof are surfaces; the two side walls block */
function fillSurfaces(d){const out=[];for(const S of fillShapes.values()){
    /* each floor (and the roof) is looked up at its own height: a connector between two lots that meet at an angle is a wedge,
       so where it is under you depends on how high up you are */
    for(const Y of[...S.levels.map(l=>S.ly(l)+.04),S.top]){let uv=fillUVy(S,d,S.hAt(.5,.5,Y));if(!uv)continue;
      for(let k=0;k<2;k++){const n=fillUVy(S,d,S.hAt(cl01(uv[0]),cl01(uv[1]),Y));if(!n)break;uv=n;}
      if(uv[0]<-.01||uv[0]>1.01||uv[1]<0||uv[1]>1)continue;out.push(S.hAt(uv[0],uv[1],Y));}}return out;}
function fillPen(d,y){for(const S of fillShapes.values()){const uv=fillUVy(S,d,y<-1e8?0:y),pad=.4/S.gm;if(!uv||uv[1]<-pad||uv[1]>1+pad)continue;
    /* beyond its two ends only the walls that run across count (a wide connector closed off beside a narrow lot) */
    const N=fillNear(S,uv[2],uv[1]*S.gm,uv[1]<-.02||uv[1]>1.02);if(N&&N.d<.32&&y<S.hAt(N.side,N.v,S.top)-.05)return .32-N.d+.01;}return 0;}
function fillCross(p0,p1,y){for(const S of fillShapes.values()){const a=fillUVy(S,p0,y),b=fillUVy(S,p1,y);if(!a||!b)continue;const x0=a[2],y0=a[1]*S.gm,x1=b[2],y1=b[1]*S.gm,cr=(ax,ay,bx,by,cx,cy)=>(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
    for(let u=0;u<2;u++){const L=S.side[u];for(let k=0;k+1<L.length;k++){const[p,q]=L[k],[r,t]=L[k+1];if(cr(x0,y0,x1,y1,p,q)*cr(x0,y0,x1,y1,r,t)<0&&cr(p,q,r,t,x0,y0)*cr(p,q,r,t,x1,y1)<0&&y<S.hAt(u,(q+t)/2/S.gm,S.top)-.05)return true;}}}return false;}

/* the connector panel: which levels, which floor, which walls */
function fillArea(S){let A=0;for(let k=0;k+1<S.vs.length;k++){const w=v=>S.sR(v)-S.sL(v);A+=(w(S.vs[k])+w(S.vs[k+1]))/2*(S.vs[k+1]-S.vs[k]);}return A*S.gapAt(0);}
const fillCost=f=>{const S=fillShape(f);return S?Math.ceil(fillArea(S)*f.levels.length*FILL_PRICE):0;};
function openFillPanel(f,id){fillEdit={f:JSON.parse(JSON.stringify(f)),id};renderFillPanel();$('fillPanel').hidden=false;}
function closeFillPanel(){fillEdit=null;for(const c of fillG.children)c.visible=true;$('fillPanel').hidden=true;clearGhost();hoverKey='~';}
function renderFillPanel(){const E=fillEdit;if(!E)return;const f=E.f,n=maxLv(),old=E.id?fillCost(state.fills[E.id]):0,cost=fillDue(E);
  const lv=[...Array(n).keys()].map(l=>`<button data-l="${l}" class="${f.levels.includes(l)?'on':''}" aria-pressed="${f.levels.includes(l)}">${l+1}</button>`).join('')+`<button data-l="all" class="${f.levels.length===n?'on':''}">All</button>`;
  const fl=FLOOR_SETS.map(([id,nm])=>[nm,FLOORS.filter(x=>x.set===id&&avail(x))]).filter(q=>q[1].length).map(([nm,L])=>`<h5>${nm}</h5><div class="row">`+L.map(x=>`<button data-f="${x.id}" class="${f.floor===x.id?'on':''}" title="${x.name} · ${floorTxt(x)}" aria-label="${x.name}" style="background-image:url(${x.icon})"></button>`).join('')+'</div>').join('');const top=$('fillPanel').querySelector('.flPick')?.scrollTop||0;const topW=$('fillPanel').querySelector('.wlPick')?.scrollTop||0;
  const wl=wallSets().map(([,nm,L])=>`<h5>${nm}</h5><div class="row">`+L.map(x=>`<button data-w="${x.id}" class="${f.wall===x.id?'on':''}" title="${x.name}" aria-label="${x.name}" style="${x.icon.replace(/"/g,"'")}"></button>`).join('')+'</div>').join('');
  $('fillPanel').innerHTML=`<h3>Connector</h3><h4>Levels to fill</h4><div class="row">${lv}</div><h4>Floor · ${FLOOR_BY[f.floor]?.name||''} · ${floorTxt(FLOOR_BY[f.floor])}</h4><div class="flPick">${fl}</div><h4>Walls · ${WALL_BY[f.wall]?.name||''}</h4><div class="flPick wlPick">${wl}</div>
    <h4>Width</h4><div class="row fillW">${[['big','As wide as the bigger lot'],['small','As wide as the smaller lot'],['taper','From one width to the other']].map(([k,t])=>`<button data-shape="${k}" class="${(f.shape||'taper')===k?'on':''}" aria-pressed="${(f.shape||'taper')===k}">${FILL_ICON[k]}<span>${t}</span></button>`).join('')}</div>
    <h4>Edges</h4><label class="fillS"><span>Soft curve</span><input id="fillSharp" type="range" min="0" max="1" step=".02" value="${f.sharp??(f.shape==='big'||f.shape==='small'?1:.5)}" aria-label="How sharp the edges are"><span>Sharp corner</span></label>
    <div class="row"><button data-turn="1" class="fillT">↻ Turn the floor boards</button></div>
    <div class="fillEnd"><div class="cost">${E.id?(cost?`Extra: ₵${fmt(cost)}`:'No extra cost'):`₵${fmt(cost)}`}</div><div class="acts2"><button id="fillOk">${E.id?'Save':'Build'}</button>${E.id?'<button id="fillDel">Remove</button>':''}<button id="fillNo">Cancel</button></div></div>`;
  $('fillPanel').querySelector('.flPick').scrollTop=top;$('fillPanel').querySelector('.wlPick').scrollTop=topW;fillPreview();$('fillSharp').oninput=e=>{f.sharp=+e.target.value;cancelAnimationFrame(E.raf);E.raf=requestAnimationFrame(()=>{if(fillEdit!==E)return;fillPreview();fillCostShow();});};}
/* the real connector as it will be (red glaze if you can't pay for it); while you edit one, the built one is hidden */
function fillPreview(){const E=fillEdit;if(!E)return;clearGhost();for(const c of fillG.children)c.visible=!(E.id&&c.userData.key===E.id);const S=fillShape(E.f);if(S){const g=ghostReal(fillMesh(S,E.f),state.credits<fillDue(E));g.userData.disp=1;ghost.add(g);}}
const fillDue=E=>Math.max(0,fillCost(E.f)-(E.id?fillCost(state.fills[E.id]):0))+fillFloorDue(E);
function fillCostShow(){const E=fillEdit,c=Math.max(0,fillDue(E));$('fillPanel').querySelector('.cost').textContent=E.id?(c?`Extra: ₵${fmt(c)}`:'No extra cost'):`₵${fmt(c)}`;}
const FILL_ICON=(I=>({big:I('M4 3h32v22H4z'),small:I('M12 3h16v22H12z'),taper:I('M4 3h32l-8 22H12z')}))(d=>`<svg viewBox="0 0 40 28" width="40" height="28" aria-hidden="true"><path d="M2 2h36M11 26h18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="${d}" fill="currentColor" opacity=".45"/></svg>`);

$('fillPanel').addEventListener('click',e=>{const E=fillEdit;if(!E)return;const b=e.target.closest('button');if(!b)return;const f=E.f;
  if(b.dataset.l){if(b.dataset.l==='all')f.levels=[...Array(maxLv()).keys()];else{const l=+b.dataset.l;f.levels=f.levels.includes(l)?f.levels.filter(x=>x!==l):[...f.levels,l];if(!f.levels.length)f.levels=[l];}return renderFillPanel();}
  if(b.dataset.f){f.floor=b.dataset.f;delete f.tiles;delete f.pt;return renderFillPanel();}if(b.dataset.w){f.wall=b.dataset.w;return renderFillPanel();}
  if(b.dataset.shape){f.shape=b.dataset.shape;delete f.sharp;return renderFillPanel();}if(b.dataset.turn){f.turn=f.turn?0:1;return renderFillPanel();}
  if(b.id==='fillNo')return closeFillPanel();
  if(b.id==='fillDel'){begin();changed();state.credits+=Math.floor(fillCost(state.fills[E.id])/2)+fillPaid(state.fills[E.id]);delete state.fills[E.id];closeFillPanel();rebuild();commit();return toast('Connector removed',true);}
  if(b.id==='fillOk'){const cost=fillDue(E);if(state.credits<cost)return toast(`Not enough credits · ₵${fmt(cost)}`);
    begin();changed();state.credits-=cost;fillFloorMark(E);state.fills=state.fills||{};state.fills[E.id||'C'+Date.now().toString(36)]=f;const was=E.id;{const S=fillShape(f);if(S)for(const[k,it]of Object.entries(state.items)){if(it.lot||!isWild(it))continue;const uv=fillUV(S,new V3(...it.p).normalize());if(uv&&uv[0]>-.05&&uv[0]<1.05&&uv[1]>-.05&&uv[1]<1.05){delete state.items[k];removeObj('items',k);}}
    let moved=0;if(S&&f.levels.includes(0))for(const[k,it]of Object.entries(state.items)){if(it.lot||isWild(it)||it.type==='wreck')continue;const uv=fillUV(S,new V3(...it.p).normalize());if(uv&&uv[0]>-.05&&uv[0]<1.05&&uv[1]>-.05&&uv[1]<1.05){cropStash(it);stash(it.type,1,it);delete state.items[k];removeObj('items',k);moved++;}}
    if(moved)toast(`${moved} thing${moved>1?'s':''} under the connector went to your storage`,true);}closeFillPanel();rebuild();commit();doneTool();toast(was?(cost<0?`Connector updated · +₵${fmt(-cost)}`:'Connector updated'):`Connector built · ₵${fmt(cost)}`,true);}});
function lotUnder(){for(const h of ray.intersectObjects(groups.lots.children,true)){let a=h.object;while(a&&!a.userData.kind)a=a.parent;if(a?.userData.kind==='lots')return{lot:a.userData.key,d:h.point.clone().normalize()};}return null;}
let hexSig='';
/* the building grid: pentagons all over the planet. Start from a geodesic triangle grid (an icosahedron subdivided
   to ~2 m triangles) and split every triangle into three pentagons around its centre (the "gyro" construction,
   the round-world cousin of the Cairo pentagon tiling). The hoe tills one of these cells */
let PENT=null;
function pentGrid(){if(PENT&&PENT.R===R)return PENT;
  /* a football grid (Goldberg polyhedron): hexagons everywhere, with the 12 pentagons a sphere needs spread far apart.
     Built as the dual of a subdivided icosahedron: one cell per vertex, its corners at the centres of the triangles around it. */
  const det=Math.max(1,Math.min(60,Math.round(Math.sqrt(4*Math.PI*R*R/1.9/10))-1));
  const ico=new THREE.IcosahedronGeometry(1,det),P=ico.attributes.position,map=new Map(),vid=[],verts=[];
  for(let k=0;k<P.count;k++){const v=new V3().fromBufferAttribute(P,k).normalize(),key=v.toArray().map(x=>x.toFixed(4)).join();if(!map.has(key)){map.set(key,verts.length);verts.push(v);}vid.push(map.get(key));}
  ico.dispose();const tri=[],around=verts.map(()=>[]);
  for(let t=0;t<vid.length/3;t++){const a=vid[3*t],b=vid[3*t+1],c=vid[3*t+2];tri.push(verts[a].clone().add(verts[b]).add(verts[c]).normalize());around[a].push(t);around[b].push(t);around[c].push(t);}
  const cells=verts.map((v,i)=>{const[e1,e2]=basisAt(v),ts=around[i].slice().sort((p,q)=>Math.atan2(tri[p].dot(e2),tri[p].dot(e1))-Math.atan2(tri[q].dot(e2),tri[q].dot(e1)));
    return{c:v.clone(),poly:ts.map(t=>tri[t].clone()),ids:ts.map(t=>'t'+t)};});
  return PENT={R,faces:[],cells};}
/* which pentagon a point on the planet is in */
function pentAt(d){const G=pentGrid();let best=-1,bd=-2;
  /* each cell is (very nearly) the set of points closest to its centre */
  for(let i=0;i<G.cells.length;i++){const q=G.cells[i].c.dot(d);if(q>bd){bd=q;best=i;}}return best;}
function hexRefresh(){try{SET;}catch(e){return;}if(!SET.hex){hexG.visible=false;return;}
  const sig=R+'|'+JSON.stringify(state.water||0)+'|'+JSON.stringify(state.lots);if(sig===hexSig)return;hexSig=sig;
  const G=pentGrid(),seen=new Set(),pos=[],S=2,ok=d=>waterDist(d)>.15&&![...LF.values()].some(F=>insideLot(F,d,.15)),at=d=>d.clone().multiplyScalar(R+Math.max(groundH(d),-.2)+.04);
  for(const cl of G.cells){const n=cl.poly.length;for(let k=0;k<n;k++){const ia=cl.ids[k],ib=cl.ids[(k+1)%n],key=ia<ib?ia+'|'+ib:ib+'|'+ia;if(seen.has(key))continue;seen.add(key);
    const A=cl.poly[k],B=cl.poly[(k+1)%n];let prev=A,pOk=ok(A);
    for(let s2=1;s2<=S;s2++){const cur=A.clone().lerp(B,s2/S).normalize(),cOk=ok(cur);if(pOk&&cOk){const p=at(prev),q=at(cur);pos.push(p.x,p.y,p.z,q.x,q.y,q.z);}prev=cur;pOk=cOk;}}}
  hexG.geometry.dispose();hexG.geometry=new THREE.BufferGeometry();hexG.geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));}
function menuTab(m){if(m==='set')m='game';KB.cap=null;if(m==='ctl')kbRender();document.querySelectorAll('#menuTabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.m===m));$('achList').hidden=m!=='ach';if(m==='ach')renderAch();for(const[k,id]of[['game','menuGame'],['gfx','menuGfx'],['aud','menuAud']])$(id).hidden=m!==k;$('ctl').hidden=m!=='ctl';$('charSet').hidden=m!=='char';if(m==='char'){renderLook();$('charPrevSlot').appendChild($('charCv'));custRefresh();showChar();}else if($('charPrevSlot').contains($('charCv')))$('charHome').appendChild($('charCv'));}
/* only the options a character can wear are shown: eyes, tops and colours are the classic character's; hats and double
   jumps work for everyone */
function lookGroups(el){el.querySelectorAll('.lookgrp').forEach(g=>{g.hidden=!g.dataset.for.split(' ').includes(TOON.cfg.model||'classic');});el.querySelectorAll('.hatgrp').forEach(g=>{g.hidden=(TOON.cfg.hat||'none')==='none';});}
function renderLook(){document.querySelectorAll('#charSet .lookrow').forEach(r=>{const k=r.dataset.look;r.querySelectorAll('button').forEach(b=>b.classList.toggle('on',TOON.cfg[k]===b.dataset.v));});lookGroups($('charSet'));}
$('charSet').addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b)return;const k=b.closest('.lookrow').dataset.look;TOON.cfg[k]=b.dataset.v;saveLook();renderLook();custRefresh();sfx('pick');if(k==='dj')charDjPreview();});
$('menuTabs').onclick=e=>{const b=e.target.closest('[data-m]');if(b)menuTab(b.dataset.m);};
function openMenu(tab){if(intro&&!intro.menu)return;closePop();if(!$('pins').hidden)pinTab('map');$('inv').hidden=$('pins').hidden=true;showSet();menuTab(tab||'game');$('unstuck').disabled=!fp;$('menuWrap').hidden=false;if(fp)try{document.exitPointerLock();}catch(e){}}
function closeMenu(){$('menuWrap').hidden=true;if($('charPrevSlot').contains($('charCv')))$('charHome').appendChild($('charCv'));$('menuX').textContent='Resume';$('unstuck').hidden=false;$('mainMenu').hidden=false;if(intro&&intro.menu){$('title').hidden=false;$('tiSet').focus();return;}canvas.focus();}
/* Unstuck: hop to the nearest spot where you fit, preferring the floor you're on, then anywhere dry */
/* Unstuck: puts you on the nearest spot where you're free AND can walk away (a step works in most directions: walls, things,
   steep ground and lot edges all count), clearing whatever state could hold you (sofa, hoverboard, rocket cabin, rolls) */
function unstuckFree(d,h){const P=fp.p,f0=new V3().crossVectors(d,Math.abs(d.y)<.9?new V3(0,1,0):new V3(1,0,0)).normalize();let n=0;
  for(let k=0;k<8;k++){const ax=f0.clone().applyAxisAngle(d,k*Math.PI/4),q=new THREE.Quaternion().setFromAxisAngle(new V3().crossVectors(d,ax).normalize(),.45/R),np=d.clone().applyQuaternion(q).normalize();
    if(fpCross(d,np,h)||fpBlocked(np,h)>0)continue;const g=fpGround(np,h+.5,.6);if(g-h>.45)continue;if(!fp.swim&&waterDist(np)<=.1)continue;n++;}
  return n>=5;}
function unstuck(){if(!fp){toast('Unstuck works while you are walking around');return;}
  if(fp.dive){toast('Wait until you are through the window');return;}if(fp.hs)hsStop();
  if(fp.inRocket&&rkInside){const ri=rkInside;exitRocketQuiet();try{unmountEngine();unmountCabin();}catch(e){}$('rhint').hidden=true;
    fp.p.copy(ri.p);fp.y=ri.y;fp.tp=ri.tp0;camera.near=.1;camera.updateProjectionMatrix();}
  if(fp.board)try{boardOff();}catch(e){fp.board=0;}
  fp.sit=null;fp.roll=null;fp.emote=null;fp.flipT=null;fp.inRocket=0;
  const P=fp.p.clone(),[e1,e2]=basisAt(P),y0=fp.y??groundH(P);
  const at=(r,a)=>P.clone().addScaledVector(e1,Math.cos(a)*r/R).addScaledVector(e2,Math.sin(a)*r/R).normalize();
  const ok=(d,h)=>fpBlocked(d,h)===0&&!(fpBlocked(d,h+.8)>0)&&(fp.swim||waterDist(d)>.3)&&unstuckFree(d,h);
  let pick=null;
  /* first a spot on your own level (a storey, a bridge), then plain ground, further out, then the nearest shore */
  for(const[pass,rMax]of[[0,10],[1,12],[1,40]]){for(let r=pass&&rMax>12?12:0;r<=rMax&&!pick;r+=r<12?.25:1){const n=r?Math.max(8,Math.round(r*(r<12?10:3))):1;
      for(let k=0;k<n&&!pick;k++){const d=at(r,k/n*Math.PI*2+r);const h=pass?groundH(d):fpGround(d,y0+.5,.6);if(!pass&&Math.abs(h-y0)>1.2)continue;if(ok(d,h))pick=[d,h];}}if(pick)break;}
  if(!pick){const d=findSpot(P);pick=[d,groundH(d)];}
  const moved=pick[0].distanceTo(P)*R;
  const q=new THREE.Quaternion().setFromUnitVectors(fp.p,pick[0]);fp.p.copy(pick[0]);fp.f.applyQuaternion(q);fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();
  fp.y=pick[1];fp.vy=0;fp.gnd=pick[1];fp.wr=null;fp.kick=null;fp.grab=0;fp.dj=0;closeMenu();lockPointer();toast(moved>.2?'Unstuck!':'Unstuck! (you were already free here)');}
$('menuX').onclick=()=>{closeMenu();riLock();};$('unstuck').onclick=unstuck;$('menuWrap').addEventListener('pointerdown',e=>{if(e.target===$('menuWrap'))closeMenu();});
/* sound effects, made on the fly (no files) */
/* everything goes through masterGain (SET.vol): sound effects by sfxGain (SET.sfx), music (menu waltz, jukebox, boss fight) by musGain (SET.music), people and
   creatures by npcGain (SET.npc), enemies by foeGain (SET.foe), the rocket's engine by rckGain (SET.rck), rain, thunder and wind by wxGain (SET.wx). tone, noise, ctone and sample play on whichever is
   AUB (busIn('npc',fn) sets it while fn runs), else as sound effects */
let actx=null,sfxGain=null,musGain=null,masterGain=null,npcGain=null,foeGain=null,rckGain=null,wxGain=null,AUB=null;
function busIn(b,fn){const k=AUB;audio();AUB=b==='npc'?npcGain:b==='foe'?foeGain:b==='rck'?rckGain:b==='wx'?wxGain:null;try{return fn();}finally{AUB=k;}}
function setVols(){if(!actx)return;const v=k=>Math.max(0,Math.min(100,SET[k]))/100;masterGain.gain.value=v('vol');sfxGain.gain.value=v('sfx');musGain.gain.value=v('music');npcGain.gain.value=v('npc');foeGain.gain.value=v('foe');rckGain.gain.value=v('rck');wxGain.gain.value=v('wx');}
function audio(){if(actx)return actx;try{actx=new (window.AudioContext||window.webkitAudioContext)();masterGain=actx.createGain();masterGain.connect(actx.destination);sfxGain=actx.createGain();sfxGain.connect(masterGain);musGain=actx.createGain();musGain.connect(masterGain);npcGain=actx.createGain();npcGain.connect(masterGain);foeGain=actx.createGain();foeGain.connect(masterGain);rckGain=actx.createGain();rckGain.connect(masterGain);wxGain=actx.createGain();wxGain.connect(masterGain);setVols();}catch(e){}return actx;}
addEventListener('pointerdown',()=>{audio();if(actx?.state==='suspended')actx.resume();},{capture:true});
function tone(f0,f1,dur,type='sine',g=.25,at=0){const A=audio();if(!A||!SET.vol)return;const t=A.currentTime+at,o=A.createOscillator(),v=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.01);v.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(v).connect(AUB||sfxGain);o.start(t);o.stop(t+dur+.02);}
function noise(dur,freq,q=1,g=.3,type='lowpass',at=0){const A=audio();if(!A||!SET.vol)return;const t=A.currentTime+at,n=A.createBufferSource(),b=A.createBuffer(1,Math.ceil(A.sampleRate*dur),A.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;n.buffer=b;const fl=A.createBiquadFilter();fl.type=type;fl.frequency.value=freq;fl.Q.value=q;const v=A.createGain();v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(fl).connect(v).connect(AUB||sfxGain);n.start(t);}
/* cartoon voice for one sound: pitch follows the points F=[[time,Hz],...], with optional vibrato vib=[rate,cents-ish Hz depth],
   wobbling loudness am=[rate,depth 0..1] (rubbing, straining) and a filter flt=[type,Hz,Q] */
function ctone(F,{type='sine',g=.2,at=0,vib=null,am=null,flt=null,atk=.01}={}){const A=audio();if(!A||!SET.vol)return;const t=A.currentTime+at,dur=F[F.length-1][0],o=A.createOscillator(),v=A.createGain();o.type=type;
  o.frequency.setValueAtTime(F[0][1],t);for(let i=1;i<F.length;i++)o.frequency.exponentialRampToValueAtTime(Math.max(20,F[i][1]),t+F[i][0]);
  const nodes=[o];if(vib){const l=A.createOscillator(),lg=A.createGain();l.frequency.value=vib[0];lg.gain.value=vib[1];l.connect(lg).connect(o.frequency);nodes.push(l);}
  let out=o;if(flt){const f=A.createBiquadFilter();f.type=flt[0];f.frequency.value=flt[1];f.Q.value=flt[2]||1;out.connect(f);out=f;}
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+atk);v.gain.setValueAtTime(g,t+Math.max(atk,dur*.7));v.gain.exponentialRampToValueAtTime(.001,t+dur);
  if(am){const w=A.createGain(),l=A.createOscillator(),lg=A.createGain();w.gain.value=1-am[1]/2;l.frequency.value=am[0];lg.gain.value=am[1]/2;l.connect(lg).connect(w.gain);out.connect(w);out=w;nodes.push(l);}
  out.connect(v).connect(AUB||sfxGain);nodes.forEach(n=>{n.start(t);n.stop(t+dur+.03);});}
/* the sounds of a cartoon squeezing out through a too-small porthole */
const OUTSND={creak:at=>PSND.creak(at),stretch:at=>PSND.stretch(at),squeak:(at,f=900)=>PSND.squelch(at,f/900),grunt:(at,f=150)=>PSND.grunt(at,f*.8),
  strain:at=>PSND.strain(at),pop:at=>PSND.plop(at),whistle:at=>PSND.whoosh(at,false),boing:at=>PSND.boing(at)};   /* low and rubbery, no beeps: the sounds are PSND in 12z */
function sfx(k){try{const xp={chop:3,mine:3,built:8,craft:6}[k];if(xp&&typeof xpGain==='function')xpGain(xp);}catch(e){}try{({pick:()=>{tone(660,880,.08,'triangle',.18);tone(990,1320,.1,'triangle',.15,.07);},
  chop:()=>{noise(.18,900,1,.45);tone(140,70,.16,'sine',.35);},mine:()=>{noise(.12,3200,2,.35,'bandpass');tone(420,260,.1,'square',.08);},
  splash:()=>{noise(.9,1100,.7,.4,'bandpass');noise(.4,400,1,.3);},jump:()=>tone(260,420,.14,'sine',.12),
  craft:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,f,.18,'triangle',.14,i*.08));},built:()=>{[392,494,587].forEach(f=>tone(f,f,.5,'sine',.1));tone(784,784,.35,'triangle',.08,.12);},
  alien:()=>busIn('npc',()=>{tone(1200,1900,.07,'square',.06);tone(1500,2300,.07,'square',.06,.1);}),leaf:()=>noise(.5,2500,.8,.12,'highpass'),
  splashOut:()=>noise(.35,1400,.8,.25,'bandpass')})[k]?.();}catch(e){}}
try{if(!STORE.text(KEY+'-esc')){STORE.put(KEY+'-esc','1');const escHint=()=>{if(!$('title').hidden||intro||fp&&fp.dive)return setTimeout(escHint,1500);toast('Press Esc for the menu: controls and settings');};setTimeout(escHint,4000);}}catch(e){}
/* ---------- rocket storage: what survived the crash ---------- */
const RITEMS={appleseed:['🌱','Apple tree seeds','From Earth. Plant one to grow an apple tree (needs 1 seed and 1 stick).'],
  fabricator:['🖨️','Fabricator (broken)','It could make anything, if it worked. Sparks a little when you shake it.'],computer:['💻','Computer','The ship\'s computer. It needs a power supply to start.']};
/* nothing is given at the start any more: what older games got (five apple seeds, a computer, a broken fabricator) goes, once */
function giftsOut(){if(profile.giftV)return;profile.giftV=1;const S=profile.rinv;if(!S)return;for(const k of['computer','fabricator'])for(const I of[S,profile.res])if(I&&I[k]>0)I[k]--;if(S.appleseed>0)S.appleseed=Math.max(0,S.appleseed-5);}
const rinv=()=>{giftsOut();if(!profile.rinv){profile.rinv=(!state.visit&&state.rinv)||{};delete profile.rinv.birdseed;delete profile.rinv.fuel;}return profile.rinv;};
function openRinv(){if(!state)return;$('rinv').hidden=false;renderRinv();if(fp)try{document.exitPointerLock();}catch(e){}}
/* ---------- storage: carry stacks with the mouse. Left-click takes the whole stack; right-click takes one more each click;
   click the other side to put down (right-click puts down one). Closing puts anything still carried back where it came from ---------- */
const ST_KEYS=()=>[...new Set([...Object.keys(RITEMS),...INV.map(x=>x[0])])];
const stName=k=>RITEMS[k]?.[1]||INV.find(x=>x[0]===k)?.[1]||k,stIcon=k=>ICON[k]||RITEMS[k]?.[0]||'•';
let held=null;const invOf=w=>w==='S'?rinv():profile.res;
function renderHeld(){const el=$('heldStack');if(!held){el.hidden=true;return;}el.innerHTML=`${stIcon(held.k)}<b>${held.n}</b>`;el.hidden=false;}
addEventListener('pointermove',e=>{if(held){const el=$('heldStack');el.style.left=e.clientX+'px';el.style.top=e.clientY+'px';}});
function dropHeldBack(){if(!held)return;const I=invOf(held.src);I[held.k]=(I[held.k]||0)+held.n;held=null;renderHeld();saveProfile();save();}
function stClick(w,k,right){const I=invOf(w);
  if(held){if(right&&k===held.k&&w===held.src){if((I[k]||0)>0){I[k]--;held.n++;}}
    else if(w!==held.src||!right){const n=right?1:held.n;I[held.k]=(I[held.k]||0)+n;held.n-=n;if(held.n<=0)held=null;}}
  else if(k&&(I[k]||0)>0){if(right){I[k]--;held={k,n:1,src:w};}else{held={k,n:I[k],src:w};I[k]=0;}}
  sfx('pick');saveProfile();save();renderHeld();renderRinv();renderInv();renderTray();}
function renderRinv(){if($('rinv').hidden)return;const keys=ST_KEYS();
  for(const[w,id]of[['S','rinvList'],['B','rinvBag']]){const I=invOf(w),list=keys.filter(k=>(I[k]||0)>0);
    $(id).innerHTML=list.length?list.map(k=>`<div class="slot${stackCls(I[k])}" data-k="${k}" title="${esc(stName(k))}${I[k]>=1e3?' · '+fmt(I[k]):''}"><span class="ic">${stIcon(k)}</span><b>${stackTxt(I[k])}</b><span>${esc(stName(k))}</span></div>`).join(''):'<p class="rnote" style="grid-column:1/-1">Empty.</p>';}}
$('rinvX').onclick=()=>{dropHeldBack();$('rinv').hidden=true;canvas.focus();riLock();};
for(const id of['rinvList','rinvBag']){const g=$(id);
  g.addEventListener('click',e=>{const sl=e.target.closest('.slot');stClick(g.dataset.w,sl?.dataset.k||null,false);});
  g.addEventListener('contextmenu',e=>{e.preventDefault();const sl=e.target.closest('.slot');stClick(g.dataset.w,sl?.dataset.k||null,true);});}
const FOOD={wheat:1,carrot:1,corn:2,pumpkin:3,potato:2,strawberry:1,tomato:2,pepper:2,lettuce:1,onion:1,apple:2,banana:3,cocoa:2,cow:2,bull:4,turkey:3,beehive:1,chicken:1};
function harvest(x){const d=x.def,R_=profile.res,now=Date.now(),t=x.rec.type;
  if(t==='stick'||t==='pebble'){sfx('pick');const n2=skillHas('m1')?SKX.gather:1;R_[t==='stick'?'sticks':'pebbles']+=n2;x.rec.t0=now;saveProfile();save();renderInv();toast(t==='stick'?`+${n2} stick${n2>1?'s':''}`:`+${n2} small rock${n2>1?'s':''}`,true);return;}
  if(t==='pine'){/* the axe only when it's already in his hand; anything else picks leaves (the user's rule: right click on a tree never swaps what you hold) */const ax=R_.axe>0&&heldItem()==='axe';if(ax&&AXE.tpl&&fp&&toolSwing('axe',x))return;if(ax){hotUse('axe');spearThrust=.35;sfx('chop');R_.wood+=d.value;R_.leaves++;x.rec.t0=now;saveProfile();save();renderInv();toast(`+${d.value} wood`,true);return;}
    if(now-(x.rec.lt||0)<15000)return toast('No leaves left within reach · they grow back soon'+(R_.axe>0?'':' · an axe would fell the tree'));
    sfx('leaf');const nl=2*(skillHas('m1')?SKX.gather:1);R_.leaves+=nl;x.rec.lt=now;saveProfile();save();renderInv();toast(`+${nl} leaves`+(R_.axe>0?'':' · you need an axe to chop trees'),true);return;}
  if(t==='mvein'){if(!R_.drill)return toast('Mineral vein · you need a drill to get the ore out (you can craft one: I)');drillStart(x);return;}
  if(t==='boulder'){if(!R_.pickaxe)return toast('You need a pickaxe to break boulders · try picking up small rocks');if(PICK.tpl&&fp&&toolSwing('pickaxe',x))return;hotUse('pickaxe');spearThrust=.35;sfx('mine');R_.stone+=d.value;x.rec.t0=now;saveProfile();save();renderInv();toast(`+${d.value} stone`,true);return;}
  if(d.res){R_[d.res]+=d.value;saveProfile();x.rec.t0=now;save();toast(`+${d.value} ${d.res}`,true);return;}
  if(!cropHarvest(x.key,true))sfx('pick');let got;if(!SEED_T[t]){state.credits+=cropPays(x.rec,d);R_.food+=FOOD[t]||1;got=`+₵${cropPays(x.rec,d)} · +${FOOD[t]||1} food${foodYield(t,1)}`;}else if(x.rec.inv)got=cropBag(x.rec,1);else{const m=cropPays(x.rec,d);state.credits+=m;got=`+₵${m}`;}
  try{xpGain(xpGrown(d,1));}catch(e){}saveProfile();x.rec.t0=Date.now();commit();toast(`${got} · ${d.crop}`,true);}
/* wild pines and boulders scattered over dry land, kept clear of water and builds */
/* the market planet is a city: nothing wild grows or lies about there */
function noNature(st){return !!(st&&st.storeV);}
function genNature(st){if(noNature(st)){st.nature=1;st.loose=1;return;}const R0=(st.size||20)/2,keepR=R;R=R0;
  try{const things=Object.values(st.items).filter(x=>!x.lot).map(x=>[new V3(...x.p),RAD[x.type]||.8]),lots=Object.values(st.lots||{}).map(prepLot);
    const mul=st.lush||1,want=[['pine',Math.round(Math.min(60,Math.round(R0*R0*.09))*mul)],['boulder',Math.round(Math.min(40,Math.round(R0*R0*.05))*mul)]];/* st.lush: New Home has 3× the trees, rocks and plants */let n=0;
    for(const[type,count0]of want){let made=0;const count=count0-Object.values(st.items).filter(x=>x.type===type&&isWild(x)).length;/* a top-up only adds what's missing */for(let k=0;k<count*30&&made<count;k++){const d=new V3().randomDirection(),r=RAD[type];
      if(waterDist(d,st.water)<r+.6)continue;if(lots.some(F=>insideLot(F,d,r+.5)))continue;if(things.some(([p,rr])=>d.distanceTo(p)*R0<r+rr+.3))continue;
      const f=new V3().randomDirection();f.addScaledVector(d,-f.dot(d)).normalize();st.items['w'+Date.now().toString(36)+(n++)]={type,p:d.toArray(),f:f.toArray(),t0:Date.now()-1e7};things.push([d,r]);made++;}}
  }finally{R=keepR;}st.nature=1;if(!st.loose)genLoose(st);}
/* after the water moved: grow back trees, rocks and wild plants on the land it left */
function topUpNature(st){genNature(st);if(st.plants){const have=Object.values(st.items).filter(x=>x.type==='wplant').length;genPlants(st,have);}}
function nearestShore(P,margin=.8){if(waterDist(P)>margin)return P.clone();const[e1,e2]=basisAt(P);
  for(let a=.03;a<Math.PI;a+=.03)for(let b=0;b<24;b++){const t=b/24*Math.PI*2,ax=e1.clone().multiplyScalar(Math.cos(t)).addScaledVector(e2,Math.sin(t)),d=P.clone().applyAxisAngle(new V3().crossVectors(P,ax).normalize(),a);
    if(waterDist(d)>margin&&!fpBlocked(d))return d;}return null;}

/* ---------- select, copy and paste: lift part of a planet and drop it into any world ---------- */
const CKEY='neon-orbit-clip';let clip=(()=>{try{return STORE.get(CKEY);}catch(e){return null;}})();
let selArea=null,pasteRot=0;
const basisAt=c=>{const e1=new V3().crossVectors(Math.abs(c.y)<.9?new V3(0,1,0):new V3(1,0,0),c).normalize();return[e1,new V3().crossVectors(c,e1)];};
/* the copy area: a rectangle laid on the ground from where you pressed to where you let go, its sides along the screen's
   (the camera's right at the press). Positions are measured on the flat plane touching the planet at the press point */
function selBasis(a){const up=a.clone().normalize(),e1=new V3().setFromMatrixColumn(camera.matrixWorld,0);e1.addScaledVector(up,-e1.dot(up));
  if(e1.lengthSq()<1e-6)e1.copy(basisAt(up)[0]);e1.normalize();return{a:up,e1,e2:new V3().crossVectors(e1,up)};}
function selLoc(S,d){const t=d.clone().normalize(),k=t.dot(S.a);if(k<=.05)return[1e9,1e9];t.multiplyScalar(R/k).addScaledVector(S.a,-R);return[t.dot(S.e1),t.dot(S.e2)];}
function selRect(B,b){const[x,y]=selLoc(B,b),S={a:B.a,e1:B.e1,e2:B.e2,x0:Math.min(0,x),x1:Math.max(0,x),y0:Math.min(0,y),y1:Math.max(0,y)};
  S.c=selPt(S,(S.x0+S.x1)/2,(S.y0+S.y1)/2,0).normalize();return S;}
const selPt=(S,x,y,h)=>S.a.clone().multiplyScalar(R).addScaledVector(S.e1,x).addScaledVector(S.e2,y).normalize().multiplyScalar(R+h);
function selIn(S,d){const[x,y]=selLoc(S,d);return x>=S.x0-1e-6&&x<=S.x1+1e-6&&y>=S.y0-1e-6&&y<=S.y1+1e-6;}
function selContents(S){return{lots:Object.entries(state.lots).filter(([,L])=>selIn(S,new V3(...L.c))).map(([id])=>id),
  items:Object.entries(state.items).filter(([,it])=>!it.lot&&(ITEM_BY[it.type]?.cat!=='wild'||it.placed)&&it.type!=='wreck'&&selIn(S,new V3(...it.p))).map(([k])=>k),
  /* painted paths and roads: the strokes that lie in it from end to end (and what was rubbed out of them there) */paths:(L=>L.some(s=>!s.e)?L:[])(pathOk()?(state.paths||[]).filter(s=>{const P=pathUnpack(s.p);return P.length&&P.every(p=>p.dot(S.c)>.2&&selIn(S,p));}):[])};}
/* its picture: a faint fill and a bright border, bent to the planet */
const selBox=new THREE.Group();selBox.visible=false;scene.add(selBox);
{const fm=new THREE.MeshBasicMaterial({color:0x19f0ff,transparent:true,opacity:.14,depthWrite:false,side:THREE.DoubleSide}),
   om=new THREE.MeshBasicMaterial({color:0x19f0ff,transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide});
 selBox.add(new THREE.Mesh(new THREE.BufferGeometry(),fm),new THREE.Mesh(new THREE.BufferGeometry(),om));selBox.children.forEach(m=>{m.frustumCulled=false;m.renderOrder=3;});}
function selBoxShow(S){if(!S){selBox.visible=false;return;}selBox.visible=true;const W=.14,h=.07;
  const quad=(P,x0,y0,x1,y1,n,m)=>{for(let i=0;i<n;i++)for(let j=0;j<m;j++){const xa=x0+(x1-x0)*i/n,xb=x0+(x1-x0)*(i+1)/n,ya=y0+(y1-y0)*j/m,yb=y0+(y1-y0)*(j+1)/m;
      for(const[x,y]of[[xa,ya],[xb,ya],[xb,yb],[xa,ya],[xb,yb],[xa,yb]])P.push(...selPt(S,x,y,h).toArray());}};
  const sx=S.x1-S.x0,sy=S.y1-S.y0,nx=Math.max(1,Math.ceil(sx/1.5)),ny=Math.max(1,Math.ceil(sy/1.5)),F=[],O=[];
  quad(F,S.x0,S.y0,S.x1,S.y1,nx,ny);
  quad(O,S.x0-W/2,S.y0-W/2,S.x1+W/2,S.y0+W/2,nx,1);quad(O,S.x0-W/2,S.y1-W/2,S.x1+W/2,S.y1+W/2,nx,1);
  quad(O,S.x0-W/2,S.y0+W/2,S.x0+W/2,S.y1-W/2,1,ny);quad(O,S.x1-W/2,S.y0+W/2,S.x1+W/2,S.y1-W/2,1,ny);
  selBox.children.forEach((m,i)=>{m.geometry.dispose();m.geometry=new THREE.BufferGeometry();m.geometry.setAttribute('position',new THREE.Float32BufferAttribute(i?O:F,3));});}
/* what a thing out in the open keeps when it's copied: its look, its size, how high it stands on a table, a sofa's length, a bed's size */
var CLIP_F=['fin','hw','sz','lk','pk','y','len','bw','bl'];
function makeClip(SA,only){const c=SA.c,[e1,e2]=basisAt(c),loc=d=>{const q=d.clone().multiplyScalar(R/d.dot(c)).addScaledVector(c,-R);return[q.dot(e1),q.dot(e2)];},ang=v=>Math.atan2(v.dot(e2),v.dot(e1));
  const S=only||selContents(SA),out={lots:[],items:[],cost:0};
  for(const id of S.lots){const L=state.lots[id],src={walls:[],floors:[],items:[]};
    for(const[k,w]of Object.entries(state.walls))if(w.lot===id){src.walls.push({...w,door:state.doors[k]||null,win:state.windows?.[k]?{...state.windows[k]}:null});out.cost+=state.windows?.[k]?WIN_BY[state.windows[k].type]?.price||0:0;out.cost+=priceOf('walls',w)+(state.doors[k]?DOOR_BY[state.doors[k].type]?.price||0:0);}
    for(const f of Object.values(state.floors))if(f.lot===id){src.floors.push({...f});out.cost+=priceOf('floors',f);}
    for(const it of Object.values(state.items))if(it.lot===id){const{dt,...n}=it;/* (a car's dirt stays behind) */src.items.push(n);out.cost+=priceOf('items',it);}
    out.cost+=lotPrice(L.w,L.h);out.lots.push({xy:loc(new V3(...L.c)),a:ang(new V3(...L.ex)),w:L.w,h:L.h,...(L.hs?{hs:{...L.hs}}:{}),...(L.wt?{wt:{...L.wt}}:{}),...(L.fh?{fh:{...L.fh}}:{}),...(L.rm?{rm:L.rm.map(m=>({...m}))}:{}),...(L.bz?{bz:L.bz,...(L.bn?{bn:L.bn}:{})}:{}),src});}
  for(const k of S.items){const it=state.items[k];const own={};for(const f of CLIP_F)if(it[f]!=null)own[f]=it[f];out.items.push({type:it.type,color:it.color,...own,xy:loc(new V3(...it.p)),a:ang(new V3(...it.f))});out.cost+=priceOf('items',it);}
  if(S.paths&&S.paths.length)out.paths=S.paths.map(({p,P,...s})=>({...s,q:pathUnpack(p).map(d=>loc(d).map(v=>+v.toFixed(3)))}));
  return out;}
function clipPlan(P,th){const[e1,e2]=basisAt(P),cs=Math.cos(th),sn=Math.sin(th);
  const toDir=([x,z])=>P.clone().multiplyScalar(R).addScaledVector(e1,x*cs-z*sn).addScaledVector(e2,x*sn+z*cs).normalize();
  const dirA=(d,a)=>{const v=e1.clone().multiplyScalar(Math.cos(a+th)).addScaledVector(e2,Math.sin(a+th));v.addScaledVector(d,-v.dot(d)).normalize();return v;};
  const lots=clip.lots.map(L=>{const c=toDir(L.xy);return{rec:{c:c.toArray(),ex:dirA(c,L.a).toArray(),w:L.w,h:L.h,...(L.hs?{hs:{...L.hs}}:{}),...(L.wt?{wt:{...L.wt}}:{}),...(L.fh?{fh:{...L.fh}}:{}),...(L.rm?{rm:L.rm.map(m=>({...m}))}:{}),...(L.bz?{bz:L.bz,...(L.bn?{bn:L.bn}:{})}:{})},src:L.src};});
  /* a parking lot: only where the planet has none yet */const one=t=>ITEM_BY[t]?.onePerPlanet&&Object.values(state.items).some(x=>x.type===t),items=clip.items.filter(it=>!one(it.type)).map(it=>{const p=toDir(it.xy);const n={type:it.type,color:it.color,p,f:dirA(p,it.a)};for(const k of CLIP_F)if(it[k]!=null)n[k]=it[k];return n;});
  const N=clipNeed();let bad=clipLocked(clip).length?'lock':matHave('stone')<N.stone||matHave('wood')<N.wood||state.credits<N.cr||Object.keys(N.pt).some(k=>matHave(k)<N.pt[k])?'money':'';
  if(!bad)for(const L of lots)if(!lotValid(L.rec)){bad='room';break;}
  if(!bad)for(const it of items){const def=ITEM_BY[it.type];if(!def||it.y/* on a table that comes along */)continue;const r=radOf(it.type);if(it.type==='rkpark'?rkpFits(it.p,it.f,it):def.wet?!PLN.wetOk(it.p):def.bridge?!bridgeOk(it.p,r,it.f,it.type):!freeOk(it.p,r)){bad='room';break;}}
  return{lots,items,bad,paths:pathOk()&&Array.isArray(clip.paths)?clip.paths.map(({q,...s})=>({...s,P:q.map(toDir)})):[]};}
/* where the paths of a copy would run: a band as wide as each, along the ground */
function clipPathGhost(L,bad){const P=[],a=new V3(),t=new V3(),x=new V3();for(const s of L){if(s.e)continue;const Q=s.P,n=Q.length,E=[];for(let i=0;i<n;i++){t.subVectors(Q[Math.min(n-1,i+1)],Q[Math.max(0,i-1)]);if(t.lengthSq()<1e-12)t.copy(basisAt(Q[i])[0]);x.crossVectors(Q[i],t).normalize().multiplyScalar(s.w/2);a.copy(Q[i]).multiplyScalar(R+.05);E.push(a.clone().add(x),a.clone().sub(x));}
    for(let i=0;i+1<n;i++){const o=i*2;for(const k of[o,o+1,o+2,o+1,o+3,o+2])P.push(E[k].x,E[k].y,E[k].z);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:bad?0xff3355:0x19f0ff,transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide}));m.frustumCulled=false;m.userData.disp=1;return m;}
const globalClip=()=>clip;
/* the names of what's in a clip that you can't build yet yourself */
function clipLocked(c){const no=new Set(),t=x=>{if(x&&!CREATIVE&&(x.from?!been(x.from)&&!(profile.kept&&profile.kept[x.id]):x.lic?!bolLic(x.lic):x.skill?!skillHas(x.skill)&&!(x.lic2&&bolLic(x.lic2)):false))no.add(x.name);};
  for(const L of c.lots){for(const w of L.src.walls){t(WALL_BY[w.style]);if(w.door)t(DOOR_BY[w.door.type]);if(w.win)t(WIN_BY[w.win.type]);}for(const f of L.src.floors)t(FLOOR_BY[f.style]);for(const it of L.src.items){t(ITEM_BY[it.type]);if(it.wl)t(WALL_BY[it.wl]);}}for(const it of c.items)t(ITEM_BY[it.type]);return[...no];}
/* what a paste costs: its lots in stone, its log walls in wood */
const clipNeed=(clip=globalClip())=>({stone:clip.lots.reduce((a,L)=>a+lotStone(L.w,L.h),0),wood:clip.lots.reduce((a,L)=>a+wallWood(L.src.walls),0),cr:clip.lots.reduce((a,L)=>a+L.src.floors.reduce((q,f)=>q+(f.ceil?0:FLOOR_BY[f.style]?.price||0),0)/* and all that has a price, as if you'd placed it */+L.src.walls.reduce((q,w)=>q+(w.style==='log'?0:priceOf('walls',w))+(w.door?DOOR_BY[w.door.type]?.price||0:0)+(w.win?WIN_BY[w.win.type]?.price||0:0),0)+L.src.items.reduce((q,it)=>q+priceOf('items',it),0),0)+clip.items.reduce((a,it)=>a+priceOf('items',it),0)+bizMany([...clip.lots.flatMap(L=>L.src.items),...clip.items].map(it=>it.type)),/* things made of parts */pt:clipParts(clip)}),clipParts=clip=>{const N={},add=d=>{if(d&&d.parts)for(const k in d.parts)N[k]=(N[k]||0)+d.parts[k];};for(const L of clip.lots){for(const it of L.src.items)add(ITEM_BY[it.type]);for(const w of L.src.walls){if(w.door)add(DOOR_BY[w.door.type]);if(w.win)add(WIN_BY[w.win.type]);}}for(const it of clip.items)add(ITEM_BY[it.type]);return N;},clipTxt=c=>{if(CREATIVE)return'free';const N=clipNeed(c);return[N.stone&&`${N.stone} stone`,N.wood&&`${N.wood} wood`,N.cr&&`₵${fmt(N.cr)}`,...Object.entries(N.pt).map(([k,n])=>needTxt({[k]:n}))].filter(Boolean).join(', ').replace(/, ([^,]*)$/,' and $1')||'free';};
function applyPaste(plan){begin();changed();{const N=clipNeed();matAdd('stone',-N.stone);matAdd('wood',-N.wood);state.credits-=N.cr;for(const k in N.pt)matAdd(k,-N.pt[k]);}const BP=(kind,n)=>{n.bp=bpNew(kind,n);return n;};const now=Date.now(),nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  let cl=0;for(const L of plan.lots){/* wild things make room, as for a new lot */cl+=clearNature(L.rec);const id='L'+nid();state.lots[id]={...L.rec,ps:lotStone(L.rec.w,L.rec.h)};/* its rooms keep their names; a diner only if the planet has none yet (13n5f0) */if(L.rec.rm){const o=rmLot(),A=L.rec.rm.map(({d,...m})=>d&&(!o||o===id)?{...m,d}:m).filter(m=>m.n||m.d||m.h||m.pv);if(A.length)state.lots[id].rm=A;else delete state.lots[id].rm;}if(L.rec.rs&&Object.keys(state.lots).some(k=>k!==id&&state.lots[k].rs))delete state.lots[id].rs;/* one store, hotel... a planet (13n5fb) */if(L.rec.bz&&Object.keys(state.lots).some(k=>k!==id&&state.lots[k].bz===L.rec.bz)){delete state.lots[id].bz;delete state.lots[id].bn;}
    for(const w of L.src.walls){const n={...w,lot:id};delete n.door;delete n.win;delete n.bp;delete n.pw;if(n.style==='log')n.pw=1;const k=wk(id,n.i,n.j,n.d,n.l);state.walls[k]=BP('walls',n);if(w.win){state.windows=state.windows||{};state.windows[k]={...w.win};}if(w.door){const dd={...w.door};delete dd.bp;state.doors[k]=BP('doors',dd);}}
    for(const f of L.src.floors){const n={...f,lot:id};delete n.bp;floorMark(n);state.floors[fk(id,f.i,f.j,f.l)]=BP('floors',n);}
    for(const it of L.src.items){const n={...it,lot:id};delete n.bp;delete n.fid;if(SEED_T[n.type]){/* new plants, not the same seeds again */delete n.dna;dnaOf(n);}if(ITEM_BY[n.type]?.grow)n.t0=now;state.items[itemKeyFor(n)]=BP('items',n);}}
  for(const it of plan.items){if(!ITEM_BY[it.type])continue;const n={type:it.type,p:it.p.toArray(),f:it.f.toArray()};for(const k of['color',...CLIP_F])if(it[k]!=null)n[k]=it[k];if(ITEM_BY[it.type].grow)n.t0=now;state.items['f'+nid()]=BP('items',n);}
  if(plan.paths.length){const L=plan.paths.map(({P,...s})=>({...s,p:pathPack(P)}));state.paths=[...(state.paths||[]),...L];for(const s of L)if(!s.e)pathWeeds(s);}
  rebuild();commit();renderTray();toast('Pasted'+(cl?` · cleared ${cl} natural thing${cl>1?'s':''}`:''),true);}
function openSelPop(){const S=selContents(selArea);styPopHide();popSel={kind:'sel'};$('popT').textContent='Selection';$('popC').hidden=true;
  $('popB').innerHTML=`<p style="margin:0 0 4px;font-size:13px;color:var(--mut)">${S.cell?CELL.say(S):`${S.lots.length} lot${S.lots.length===1?'':'s'} and ${S.items.length} outdoor thing${S.items.length===1?'':'s'}`}${S.paths.length?`, ${S.paths.length} path${S.paths.length===1?'':'s'}`:''}</p><button data-p="copy">Copy</button><button data-p="clearsel">Clear selection</button>`;
  const p=$('pop');p.hidden=false;p.style.left='12px';p.style.top='74px';}

