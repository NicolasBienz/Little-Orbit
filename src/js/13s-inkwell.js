/* ---------- Inkwell, the noir town (13s) ----------
   A ball of 64 m in black ink on white paper. This file: where everything is, the upgrade of old saves, the ground (heights, streets, lamplight) and its shader, the ink look of
   everything built here (inkStuff), being there (ticks, what's drawn, floors and walls).  13s1 streets, houses and rooms · 13s2 people and their days · 13s3 night, rain, tram, sound ·
   13s4 living there.  13s5 to 13s9: what you do here (the cases).
   Places are given on a flat map of the town: metres east (x) and south (z) of the fountain on the square, wound onto the ball: inkP(x,z) a direction, inkXZ(d) back.
   INK_ST the streets (points on that map; w half the road, pw the pavement), INK_L everything that stands along them (inkLots: named places first, then plain houses, never on a street,
   the water, the railway or the blank page). INK_AT[id] {n name, at() the door, in() inside, r, spots:{key:()=>point}}: the list the cases read.
   The blank page (INK_PG, 42 m round, south of town): land nobody has drawn on yet; everything the player built on the old ball of 13 m stands there round the old office,
   with the same distances as before (inkMove), and it's where to build.
   The ground's numbers are two cubes (cubeField4): uHt = height, metres to the nearest road's edge (below 0 on it), to the pavement's edge, lamplight; uHt2 = the tram's track, the
   elevated railway, the park, spare. Lamplight is baked: every street lamp counts, near or far, and costs nothing. */
var INK_R=64,INK_PG={x:0,z:125,r:42},IKW={on:false,done:false,job:null,g:null,CH:[],ST:[],near:{p:new THREE.Vector3(1e9,0,0),n:-1,L:[]},spots:{},anim:[],prop:[],lamps:[],U:{uNi:{value:1},uInkT:{value:0},uIl:{value:Array.from({length:14},()=>new THREE.Vector4())},uIn:{value:0},uRn:{value:0},uIR:{value:64},uHi:{value:null}}};
const _ia=new THREE.Vector3(),_ib=new THREE.Vector3(),_ic=new THREE.Vector3();
function inkP(x,z,o=new THREE.Vector3()){const r=Math.hypot(x,z);if(r<1e-6)return o.set(0,1,0);const a=r/INK_R,s=Math.sin(a)/r;return o.set(x*s,Math.cos(a),z*s);}
function inkXZ(d){const s=Math.hypot(d.x,d.z),k=s>1e-9?Math.atan2(s,d.y)*INK_R/s:INK_R;return[d.x*k,d.z*k];}
/* a frame at a direction, looking (z) along f, which needn't lie flat */
function inkFr(o,f){const z=f.clone().addScaledVector(o,-f.dot(o)).normalize();return{o:o.clone(),x:new THREE.Vector3().crossVectors(o,z).normalize(),z};}
function inkFrame(x,z,yaw=0){return inkFr(inkP(x,z),inkP(x+Math.sin(yaw)*.5,z+Math.cos(yaw)*.5).sub(inkP(x,z)));}
/* metres right (x) and ahead (z) of a frame's middle, and back */
function inkLoc(F,d){const c=d.dot(F.o),a=d.dot(F.x),b=d.dot(F.z),s=Math.hypot(a,b),k=s>1e-9?Math.atan2(s,c)*INK_R/s:INK_R;return[a*k,b*k];}
function inkOff(F,x,z,o=new THREE.Vector3()){const r=Math.hypot(x,z);if(r<1e-6)return o.copy(F.o);const a=r/INK_R,s=Math.sin(a)/r;return o.copy(F.o).multiplyScalar(Math.cos(a)).addScaledVector(F.x,x*s).addScaledVector(F.z,z*s);}
/* ---- the map ---- */
var INK_ST={
  main:{n:'Blot Street',w:2.6,pw:1.7,p:[[0,13],[4,26],[6,42],[1,56],[-2,70],[1,84]]},
  ring:{n:'Tramline Avenue',w:3.2,pw:1.8,loop:1,tram:1,p:[[46,2],[41,22],[27,37],[6,43],[-17,40],[-36,29],[-47,8],[-43,-16],[-28,-35],[-7,-46],[16,-42],[36,-26]]},
  margin:{n:'Margin Row',w:2.3,pw:1.5,loop:1,p:[[65,2],[60,26],[44,46],[23,60],[-1,62],[-25,59],[-47,45],[-60,25],[-61,2],[-61,-16],[-52,-36],[-38,-51],[-20,-60],[-2,-62],[20,-60],[40,-52],[56,-36],[63,-17]]},
  east:{n:'Anchor Street',w:2.3,pw:1.5,p:[[13,0],[24,4],[35,3],[46,2],[57,4],[78,3]]},
  west:{n:'Station Street',w:2.3,pw:1.5,p:[[-13,0],[-25,-4],[-37,3],[-47,8],[-54,6],[-61,4]]},
  north:{n:'Quill Hill',w:2.2,pw:1.4,p:[[0,-13],[-6,-24],[-3,-36],[-7,-46],[-2,-62],[6,-72],[5,-88]]},
  ne:{n:'Steeple Lane',w:2.0,pw:1.3,p:[[10,-9],[20,-17],[27,-23],[36,-26],[45,-37],[50,-44],[57,-57]]},
  sw:{n:'Nib Lane',w:2.0,pw:1.3,p:[[-10,9],[-18,20],[-28,25],[-36,29],[-43,38],[-47,45]]},
  nw:{n:'Paper Lane',w:2.0,pw:1.3,p:[[-11,-8],[-22,-16],[-27,-25],[-28,-35],[-34,-44],[-38,-51]]},
  back:{n:'Smudge Alley',w:1.3,pw:0,lane:1,p:[[29,3.5],[31,15],[26,27],[17,32],[5,34]]},
  old:{n:'Old Street',w:1.9,pw:1.1,p:[[1,84],[8,90],[19,90],[26,84],[28,72],[23,60]]}};
var INK_RAIL=[[0,-75],[-30,-69],[-56,-51],[-73,-24],[-75,6],[-68,36],[-46,62],[-14,74],[20,74],[50,62],[74,42],[86,16],[84,-14],[74,-42],[42,-69]];/* the elevated railway, all round the town */
var INK_CHY={x:61,z:-70,r:13,h:1.6};
var INK_WATER=[[110,2,30],[99,-33,15],[95,39,14]],INK_HILL={x:7,z:-104,r:29,h:7.5};
function inkCurve(p,loop,st=1.3){const c=new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(q[0],0,q[1])),!!loop,'centripetal'),n=Math.ceil(c.getLength()/st);return c.getSpacedPoints(n).map(v=>inkP(v.x,v.z));}
const INK_SEG=new Map(),_ink=q=>Math.floor(q*INK_R/8)+20,_inkK=(x,y,z)=>x*1600+y*40+z;
{for(const k in INK_ST){const S=INK_ST[k];S.k=k;S.P=inkCurve(S.p,S.loop);S.L=[0];for(let i=1;i<S.P.length;i++)S.L.push(S.L[i-1]+S.P[i].distanceTo(S.P[i-1])*INK_R);S.len=S.L[S.L.length-1];}
 IKW.rail={k:'rail',P:inkCurve(INK_RAIL,1),L:[0]};{const S=IKW.rail;for(let i=1;i<S.P.length;i++)S.L.push(S.L[i-1]+S.P[i].distanceTo(S.P[i-1])*INK_R);S.len=S.L[S.L.length-1];}
 for(const S of[...Object.values(INK_ST),IKW.rail])for(let i=0;i+1<S.P.length;i++){const a=S.P[i],b=S.P[i+1],q=[_ink((a.x+b.x)/2),_ink((a.y+b.y)/2),_ink((a.z+b.z)/2)];for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){const K=_inkK(q[0]+x,q[1]+y,q[2]+z);let L=INK_SEG.get(K);if(!L)INK_SEG.set(K,L=[]);L.push([S,i]);}}}
/* a point of a street s metres along: {p, f the way it runs} */
function inkAlong(S,s){const L=S.L;if(S.loop||S===IKW.rail)s=((s%S.len)+S.len)%S.len;s=Math.max(0,Math.min(S.len-1e-3,s));let a=0,b=L.length-1;while(b-a>1){const m=(a+b)>>1;L[m]<=s?a=m:b=m;}const t=(s-L[a])/(L[b]-L[a]),p=S.P[a].clone().lerp(S.P[b],t).normalize(),f=S.P[b].clone().sub(S.P[a]);f.addScaledVector(p,-f.dot(p)).normalize();return{p,f};}
/* what's near a direction: e metres to a road's edge, pe to the pavement's, S which street, s how far along, l how far beside its middle (right +); t the same for the tram, r for the railway */
const _inR={e:9,pe:9,S:null,s:0,l:0,t:9,r:9};
function inkRoad(x,y,z){const q=_inR;q.e=q.pe=9;q.S=null;q.t=q.r=9;const L=INK_SEG.get(_inkK(_ink(x),_ink(y),_ink(z)));if(!L)return q;
  for(const[S,i]of L){const a=S.P[i],b=S.P[i+1],bx=b.x-a.x,by=b.y-a.y,bz=b.z-a.z,px=x-a.x,py=y-a.y,pz=z-a.z,bb=bx*bx+by*by+bz*bz;let t=(px*bx+py*by+pz*bz)/bb;t=t<0?0:t>1?1:t;const dx=px-bx*t,dy=py-by*t,dz=pz-bz*t,D=Math.sqrt(dx*dx+dy*dy+dz*dz)*INK_R;if(S===IKW.rail){if(D<Math.abs(q.r))q.r=(dx*(y*bz-z*by)+dy*(z*bx-x*bz)+dz*(x*by-y*bx)>0?1:-1)*D;continue;}
    const e=D-S.w,sg=dx*(y*bz-z*by)+dy*(z*bx-x*bz)+dz*(x*by-y*bx)>0?1:-1;if(S.tram&&D<Math.abs(q.t))q.t=sg*D;if(e-0<q.e){q.e=e;q.S=S;q.s=S.L[i]+(S.L[i+1]-S.L[i])*t;q.l=sg*D;}if(e-S.pw<q.pe)q.pe=e-S.pw;}
  return q;}
const _inC=(x,y,z,c,r)=>{const o=c.o||(c.o=inkP(c.x,c.z)),k=x*o.x+y*o.y+z*o.z;return(k>=1?0:Math.acos(k))*INK_R-(r??c.r);};
const INK_PAD=[{x:0,z:0,r:15.5},{x:74,z:3,r:8},{x:76,z:14,r:8},{x:-69,z:4,r:9},{x:59,z:-62,r:8},{x:62,z:-71,r:13},{x:6,z:-92,r:8}],INK_WC=INK_WATER.map(([x,z,r])=>({x,z,r}));
const inkWet=(x,y,z)=>{let m=99;for(const c of INK_WC)m=Math.min(m,_inC(x,y,z,c));return m;};
/* ---- heights ---- flat in town and on the page (what the player builds stands on the bare ball), a hill in the north, rolling ink hills beyond */
let INK_NZ=null;function inkHt(x,y,z){const N=INK_NZ||(INK_NZ=mineNoise(1933)),a=Math.acos(Math.max(-1,Math.min(1,y)))*INK_R;let h=0;const hl=_inC(x,y,z,INK_HILL,0);if(hl<INK_HILL.r)h=INK_HILL.h*mSS(INK_HILL.r,11,hl);
  if(a>78){const pg=_inC(x,y,z,INK_PG),wt=inkWet(x,y,z);h=Math.max(h,mSS(78,98,a)*mSS(2,16,pg)*mSS(1.5,14,wt)*(2.6+3.4*N(x*3.3,y*3.3,z*3.3)+1.1*N(x*9,y*9,z*9)));}/* the church stands level on its own rise */const ch=_inC(x,y,z,INK_CHY,0);if(ch<21)h+=(INK_CHY.h-h)*mSS(21,13.5,ch);return Math.max(0,h);}
function inkRaw(x,y,z){const q=inkRoad(x,y,z);let pe=q.pe;for(const c of INK_PAD)pe=Math.min(pe,_inC(x,y,z,c));for(const H of IKW.lotNear?IKW.lotNear(x,y,z):[])pe=Math.min(pe,H);const e=q.e;return[inkHt(x,y,z),Math.max(-6,Math.min(6,e)),Math.max(-6,Math.min(6,pe)),inkGlow(x,y,z)];}
function inkRaw2(x,y,z){const q=inkRoad(x,y,z);return[Math.max(-6,Math.min(6,q.t)),Math.max(-6,Math.min(6,q.r)),0,0];}
/* lamplight on the ground: a hard-edged pool with a soft glow round it (0..1.3), from IKW.lamps {p direction, r, k} */
const INK_LC=new Map();function inkLampIndex(){INK_LC.clear();for(const l of IKW.lamps){const q=[_ink(l.p.x),_ink(l.p.y),_ink(l.p.z)];for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){const K=_inkK(q[0]+x,q[1]+y,q[2]+z);let L=INK_LC.get(K);if(!L)INK_LC.set(K,L=[]);L.push(l);}}}
function inkGlow(x,y,z){const L=INK_LC.get(_inkK(_ink(x),_ink(y),_ink(z)));if(!L)return 0;let s=0;for(const l of L){const p=l.p,d=Math.sqrt((x-p.x)**2+(y-p.y)**2+(z-p.z)**2)*INK_R,r=l.r;if(d>r*1.9)continue;const q=1-d/(r*1.9);s+=l.k*(.55*mSS(r+.35,r-.35,d)+.55*q*q);}return Math.min(1.5,s);}
const INK_FL={};function inkField(n=288){return INK_FL[n]||(INK_FL[n]=cubeField4(n,inkRaw));}function inkField2(n=288){return INK_FL['b'+n]||(INK_FL['b'+n]=cubeField4(n,inkRaw2));}
const _iq=new THREE.Vector3();function inkH(d){const l=d.lengthSq();_iq.copy(d);if(l<.999||l>1.001)_iq.normalize();const F=inkField();return F.full?F.at(_iq):inkHt(_iq.x,_iq.y,_iq.z);}
/* ---- the world and its upgrade ----
   noirV 1 = the ball of 13 m. inkMove lays its things out on the page: the old office in the middle of it, everything else as far from it and in the same direction as before
   (the alley with its pond, unless something the player built is joined to it, moves as one piece to Old Street, by the town). A copy of the old save stays under NKEY+'-13'. */
function inkMap(c,ex,C,EX,R0){const ez=new THREE.Vector3().crossVectors(ex,c),EZ=new THREE.Vector3().crossVectors(EX,C);
  const p=d=>{const s=Math.hypot(d.dot(ex),d.dot(ez)),a=Math.atan2(s,d.dot(c))*R0/INK_R;if(s<1e-9)return C.clone();return C.clone().multiplyScalar(Math.cos(a)).addScaledVector(EX,Math.sin(a)*d.dot(ex)/s).addScaledVector(EZ,Math.sin(a)*d.dot(ez)/s).normalize();};
  const rad=(d,o)=>{const r=o.clone().addScaledVector(d,-o.dot(d)).negate();return r.lengthSq()<1e-9?null:r.normalize();};
  const v=(d,f)=>{const D=p(d),r=rad(d,c);let q;if(!r)q=EX.clone().multiplyScalar(f.dot(ex)).addScaledVector(EZ,f.dot(ez));else{const t=new THREE.Vector3().crossVectors(d,r),r2=rad(D,C)||EX.clone(),t2=new THREE.Vector3().crossVectors(D,r2);q=r2.multiplyScalar(f.dot(r)).addScaledVector(t2,f.dot(t));}q.addScaledVector(D,-q.dot(D));return q.lengthSq()>1e-9?q.normalize():EX.clone();};return{p,v};}
function inkMove(st){const R0=(st.size||26)/2,V=a=>new THREE.Vector3(...a).normalize(),A=v=>v.toArray(),of=st.lots.office,al=st.lots.alley,mine=Object.keys(st.lots).filter(k=>k!=='office'&&k!=='alley');
  const oc=of?V(of.c):new THREE.Vector3(0,1,-3/R0).normalize(),oex=of?V(of.ex):new THREE.Vector3(1,0,0);oex.addScaledVector(oc,-oex.dot(oc)).normalize();
  const C=inkP(INK_PG.x,INK_PG.z),EX=inkFr(C,inkP(INK_PG.x,INK_PG.z-1).sub(C)).x.negate();/* its front (+z of the lot) faces away from town, as it always did: turn it towards it */EX.negate();
  const M=inkMap(oc,oex,C,EX,R0);let N=M,ac=null;
  if(al){ac=V(al.c);const aex=V(al.ex);aex.addScaledVector(ac,-aex.dot(ac)).normalize();const tied=Object.values(st.fills||{}).some(f=>JSON.stringify(f).includes('"alley"'))||mine.some(k=>V(st.lots[k].c).angleTo(ac)*R0<9);
    if(!tied){const p=inkP(22,99),F=inkFr(p,inkP(22,92).sub(p));/* its wall's back to the town, the pond on the far side */N=inkMap(ac,aex,p,F.x.clone(),R0);}}
  const near=d=>ac&&N!==M&&d.angleTo(ac)*R0<Math.min(7.5,d.angleTo(oc)*R0),W=d=>near(d)?N:M;
  for(const k in st.lots){const L=st.lots[k],c=V(L.c),m=k==='alley'?N:M;L.ex=A(m.v(c,V(L.ex)));L.c=A(m.p(c));}
  for(const k in st.items){const it=st.items[k];if(it.lot||!it.p)continue;const d=V(it.p),m=W(d);if(it.f)it.f=A(m.v(d,V(it.f)));it.p=A(m.p(d));}
  for(const s of st.paths||[]){if(!s.p)continue;try{const P=pathUnpack(s.p),m=P.length?W(P[0]):M;s.p=pathPack(P.map(m.p));}catch(e){}}
  for(const k in st.npcs||{}){const n=st.npcs[k],d=V(n.p),m=k==='slim'?N:W(d);n.f=A(m.v(d,V(n.f)));n.p=A(m.p(d));}
  const lakes=(st.water&&st.water.lakes||[]).map(L=>({d:V(L),r:L[3]}));let home=null;if(ac)for(const l of lakes)if(!home||l.d.angleTo(ac)<home.d.angleTo(ac))home=l;
  if(st.landing){const d=V(st.landing);st.landing=A((home&&home.d.angleTo(d)*R0<home.r+1.5?N:W(d)).p(d));}
  const keep=[];for(const l of lakes){const m=l===home?N:M,q=m.p(l.d);if(l!==home&&(q.angleTo(C)*INK_R>36||home&&q.angleTo(N.p(home.d))*INK_R<l.r+home.r+2||q.angleTo(inkP(22,99))*INK_R<l.r+7))continue;keep.push([q.x,q.y,q.z,l.r]);}
  st.water={v:6,lakes:[...INK_WATER.map(([x,z,r])=>[...inkP(x,z).toArray(),r]),...keep.sort((a,b)=>(a[3]===(home&&home.r)?-1:0)).slice(0,6)],rivers:[]};
  /* the old landing spot was often in the shallows: the nearest dry one with room */if(st.landing){const d=V(st.landing),F=inkFr(d,EX),th=[...Object.values(st.items),...Object.values(st.npcs||{})].filter(i=>i.p&&!i.lot).map(i=>V(i.p)),dry=q=>waterDist(q,st.water)>2.2&&th.every(i=>i.angleTo(q)*INK_R>1.7)&&Object.values(st.lots).every(L=>V(L.c).angleTo(q)*INK_R>Math.hypot(L.w,L.h)+1.2);
    for(let i=0;i<900;i++){const a=i*2.4,r=.32*Math.sqrt(i),q=d.clone().addScaledVector(F.x,Math.cos(a)*r/INK_R).addScaledVector(F.z,Math.sin(a)*r/INK_R).normalize();if(dry(q)){st.landing=A(q);break;}}}
  {const n=st.npcs=st.npcs||{},p=inkP(5,8.5);n.newsie={p:A(p),f:A(inkP(0,20).sub(p).normalize())};}
  st.size=INK_R*2;st.noirV=2;st.inkV=1;st.nature=1;st.loose=1;return st;}
/* where you arrive (inkA 1): Slim's alley looks at the town, you land beside it, and the first thing you see when you've climbed out is Old Street with its lamps and Slim at his wall. Turned as one piece, half round, and only where the player has built nothing near it */
function inkArrive(st){if(!st||!st.inkV||st.inkA)return st;st.inkA=1;const V=a=>new THREE.Vector3(...a).normalize(),A=v=>v.toArray(),al=st.lots&&st.lots.alley;if(!al)return st;const c=V(al.c);if(c.angleTo(inkP(22,99))*INK_R>1||Object.keys(st.lots).some(k=>k!=='alley'&&V(st.lots[k].c).angleTo(c)*INK_R<13)||Object.values(st.fills||{}).some(f=>JSON.stringify(f).includes('"alley"')))return st;
  const near=(p,r)=>V(p).angleTo(c)*INK_R<r,t=v=>v.applyAxisAngle(c,Math.PI),free=Object.values(st.items).filter(i=>i.p&&!i.lot&&i.type!=='wreck');
  al.ex=A(V(al.ex).negate());for(const i of[...free,...Object.values(st.npcs||{})])if(i.p&&near(i.p,8)){i.p=A(t(V(i.p)));if(i.f)i.f=A(t(new THREE.Vector3(...i.f)));}for(const l of st.water.lakes)if(near(l,8)){const q=t(V(l));l.splice(0,3,q.x,q.y,q.z);}
  const now=Object.values(st.items).filter(i=>i.p&&!i.lot&&i.type!=='wreck').map(i=>V(i.p)),aF=inkFr(c,inkP(22,92).sub(c));
  for(let i=0;i<260;i++){const a=i*2.4,r=.3*Math.sqrt(i),S=inkP(28.5+Math.cos(a)*r,94.5+Math.sin(a)*r),[x,z]=inkLoc(aF,S);if(now.some(q=>q.angleTo(S)*INK_R<2)||waterDist(S,st.water)<1.5||Math.abs(x)<6.2&&Math.abs(z)<3.4||inkRaw(S.x,S.y,S.z)[1]<2.2)continue;
    st.landing=A(S);/* out of the window you turn round to the rocket: it stands to the right of the street you should see */st.landF=A(inkFr(S,inkP(17,78).sub(S)).z.applyAxisAngle(S,-.55).negate());break;}return st;}
/* called by noirState (14), from any planet: waterDist measures with R, the radius of the world you're on */
function inkUp(st){if(!st)return st;const keep=R;R=INK_R;try{if(!(st.noirV>=2)){try{if(!STORE.get(NKEY+'-13'))STORE.set(NKEY+'-13',st);}catch(e){}st=inkMove(st);}return inkArrive(st);}finally{R=keep;}}
/* ---- the ink ----
   inkT(u, t, w): paper or ink at the point u (metres along a surface), t = how light it is there (0..1), w = metres a pixel covers. Lines keep the same width on the screen near and far
   (every second one goes as you step back, so nothing shimmers); darker = thicker lines, then crossed, then all ink with a few white scratches. */
const INK_GL=`
 float iH(float x){return fract(sin(x*91.7)*4375.85);}
 float iL(float x,float cov,float px){float l=log2(max(px,1e-5)*7.),n=floor(l),f=l-n,s=exp2(n),a=x/s,k=floor(a+.5),d=abs(a-k),od=mod(k,2.),w=cov*.5*(od<.5?1.+f:1.-f),aa=px/s*.75;return w<=0.?0.:smoothstep(w+aa,w-aa,d)*smoothstep(0.,.06,w);}
 float inkT(vec2 u,float t,float px){float wb=.02*sin(u.y*3.1+u.x*1.7)+.012*sin(u.x*9.3+u.y*5.);vec2 q=vec2(u.x+u.y*.55,u.y-u.x*.42)+wb;float a=iL(q.x,clamp((.80-t)*1.25,0.,.92),px),b=iL(q.y+7.3,clamp((.42-t)*1.7,0.,.80),px);
  float k=max(a,b);k=mix(k,1.,smoothstep(.17,.07,t));float sc=iL(q.x*1.0+.37,.10*smoothstep(.0,.10,t),px);return mix(k,k*(1.-sc),smoothstep(.17,.10,t));}
 const vec3 INKC=vec3(.010),PAPC=vec3(.80);
 /* the tone t as an engraver's wash with lines over it; from far (px metres a pixel) the lines melt into the wash */
 vec3 inkC(vec2 u,float t,float px){float k=inkT(u,t,px),w=.05+.95*smoothstep(.03,.80,t),fa=smoothstep(.008,.045,px);return mix(INKC,PAPC,mix(mix(mix(w,1.,.30),w*.16,k),w,fa*.72));}
`;
/* ---- the ground ---- */
var INK_GM=null;
function inkGround(){if(INK_GM)return INK_GM;const src=planetMat.fragmentShader,head=src.slice(0,src.indexOf(' void main(){vec3 n=normalize(vP);float dk=0.;')).replace('#ifdef MINE_CAVE\nvarying vec3 vNo;varying float vDk;\n#endif','');
  INK_GM=new THREE.ShaderMaterial({uniforms:{...planetMat.uniforms,...IKW.U},vertexShader:`${WG}varying vec3 vP,vW;void main(){vec3 n=normalize(position);vP=position;float rr=lotPress(n,uR*(1.-wDepth(waterD(n),n)/uR))+texture(uHt,n).r;vW=n*rr;gl_Position=projectionMatrix*modelViewMatrix*vec4(n*rr,1.);}`,
   fragmentShader:head+INK_GL+`
 uniform samplerCube uHi;uniform float uNi,uInkT,uRn;uniform vec4 uIl[14];uniform int uIn;uniform vec3 uPgc;
 /* metres round a point: rings that have the same spacing everywhere on the ball */
 float ring(vec3 n,vec3 a){return acos(clamp(dot(n,a),-1.,1.))*uR;}
 float ed(float d,float w,float px){return smoothstep(w+px,w-px*.3,abs(d));}
 void main(){vec3 n=normalize(vP);if(aboveLot(vW))discard;float px=length(fwidth(vP))*.75;LOD0=log2(max(px,1e-5)*8.);vec4 T=texture(uHt,n),Q=texture(uHi,n);float wd=waterD(n);
  float nr=1.-smoothstep(.010,.055,px),nm=1.-smoothstep(.04,.30,px);
  vec3 ax=abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),t1=normalize(cross(n,ax)),t2=cross(n,t1),tn=n;float ee=.5/uR;
  if(T.r>.01){vec3 a=normalize(n+t1*ee),b=normalize(n+t2*ee);tn=normalize(n-(t1*(texture(uHt,a).r-T.r)+t2*(texture(uHt,b).r-T.r))/.5);}
  vec3 L=normalize(uLight);float sh=planetShadow(vW,n),d=max(dot(tn,L),0.)*sh,day=1.-uNi;
  float pg=ring(n,uPgc),blank=smoothstep(40.,34.,pg);
  /* what it's made of: how light (a), lines drawn on it whatever the light (k), how wet (w) */
  float a=.92,k=0.,w=0.;vec4 c1=P3(vP,2.6,3.),c2=P3(vP,.55,11.);float road=T.g,pave=T.b;vec2 u=vec2(ring(n,normalize(vec3(.98,.05,.2))),ring(n,normalize(vec3(0.,1.,0.))));
  if(road<0.){/* cobbles, black and wet */float st=smoothstep(.02,.12,c1.g);a=mix(.16,.10+.22*c1.b,nm)*mix(1.,.35+.65*st,nr);w=1.;
   if(abs(Q.r)<5.){float r=abs(abs(Q.r)-.72);if(abs(Q.r)<1.35)a*=.75;float m=smoothstep(.075+px,.055,r);a=mix(a,1.4,m);k=max(k,smoothstep(.13+px,.10,r)*(1.-m));}
   /* the gutter */a*=1.-.6*smoothstep(-.35,-.05,road);}
  else if(pave<0.){/* pavement: big slabs, worn */vec4 s=P3(vP,.85,5.);a=.60+.16*(s.b-.5)*nm;k=smoothstep(.035+px,.012,s.g)*.8*nm;w=.35;float kb=smoothstep(.26+px,.26-px,road);a=mix(a,1.05,kb);k=mix(k,0.,kb);k=max(k,ed(road-.27,.022,px)*.9);k=max(k,ed(road,.03,px));}
  else{/* earth: paper with tufts of ink */float tf=smoothstep(.62,.80,c2.b)*(1.-blank);a=.86-.20*smoothstep(.45,.75,c2.r);float s=smoothstep(.055,.02,c1.g)*step(.80,fract(c1.b*7.))*nr;k=s*(1.-blank)*.9+tf*.25*nr*smoothstep(.5,.2,c1.r);k=max(k,ed(pave,.03,px));}
  /* light */float lm=T.a*uNi,ll=dot(lampL(vW,tn),vec3(.33))*.9;float t=mix(.30+.75*d,.24+.14*blank+.16*max(dot(tn,normalize(vec3(.3,.9,.2))),0.)*blank,uNi)+lm*.95+ll;t=a*t;
  vec3 col=mix(inkC(u,t,px),INKC,k*(.25+.75*smoothstep(.0,.5,t)));
  /* on the wet stones the lamps stand on their heads: long broken streaks */
  if(w>0.&&uNi>.05){vec3 V=normalize(vW-cameraPosition);float gz=1.-abs(dot(V,n));vec3 sd=normalize(cross(V,n)),up=cross(sd,V);float bu=(c1.b-.5)*mix(.0,.055,nm)+(c1.r-.5)*.02,q=0.;
   for(int i=0;i<14;i++){if(i>=uIn)break;vec3 l=uIl[i].xyz-vW;l-=2.*dot(l,n)*n;float D=length(l);if(D>34.)continue;l/=D;float h=dot(l,sd)+bu,v=dot(l,up)+(c1.b-.5)*.10;q+=smoothstep(.055,.012,abs(h)*(1.+D*.05))*smoothstep(.34,.05,abs(v))*smoothstep(34.,14.,D)*step(0.,dot(l,V));}
   q*=smoothstep(.25,.85,gz)*mix(.55,smoothstep(.03,.10,c1.g),nr)*w*uNi;col=mix(col,PAPC,smoothstep(.22,.55,q));}
  /* the edge of the water */col=mix(col,INKC,smoothstep(.0,-.10,wd));col=mix(col,INKC,ed(wd-.02,.06,px));
  vec4 pth=vec4(0.);vec3 pno=tn;float pgd=0.;if(uPOn>.5){pth=pathAt(vP,vW,n,tn,dFdx(vP),dFdy(vP),px,pno,pgd);float g=dot(pth.rgb,vec3(.3,.59,.11));col=mix(col,inkC(u,clamp(g*2.4,0.,1.)*mix(1.,.5,uNi)+lm,px),pth.a);}
  gl_FragColor=vec4(col,wd<.45?.98:1.);}`});
  INK_GM.uniforms.uPgc={value:inkP(INK_PG.x,INK_PG.z)};return INK_GM;}
function inkUpload(U,main){inkLots();U.uHt.value=inkField(main?288:112).texture();U.uN3.value=mineN3();U.uHN.value=0;U.uTN.value=0;if(!main){for(const k in IKW.U)U[k]={value:IKW.U[k].value};U.uIn={value:0};U.uPgc={value:inkP(INK_PG.x,INK_PG.z)};U.uHi={value:inkField2(112).texture()};}else IKW.U.uHi.value=inkField2(288).texture();}
/* ---- what's built: the kit's patterns (13n1) as a drawing ---- */
var INK_M=null,INK_GLS=null;
function inkStuff(room){if(!room&&INK_M)return INK_M;const b=bkMat(),m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,side:THREE.DoubleSide});if(!room)INK_M=m;m.shadowSide=THREE.DoubleSide;m.envMapIntensity=0;m.userData.envSet=1;m.userData.U=b.userData.U;
  m.onBeforeCompile=sh=>{b.onBeforeCompile(sh);Object.assign(sh.uniforms,IKW.U,{uHt:planetMat.uniforms.uHt},room||{});
    sh.fragmentShader=INK_GL+'uniform samplerCube uHt;uniform float uNi,uIR,uInkT;\n'+(room?'uniform vec4 uRl[10];uniform int uRn;uniform vec3 uWc,uWx,uWy,uWd;\n':'')+sh.fragmentShader.replace('#include <opaque_fragment>',`#include <opaque_fragment>
     {vec3 nW=normalize(vBn)*(gl_FrontFacing?1.:-1.),dn=normalize(vAw);vec2 u=vBu/256.;float px=max(length(fwidth(vAw))*.75,1e-5),y=length(vAw)-uIR;
      float al=dot(diffuseColor.rgb,vec3(.3,.59,.11));al=pow(clamp(al,0.,1.),.62);float li=dot(reflectedLight.directDiffuse,vec3(.3,.59,.11))/max(dot(diffuseColor.rgb,vec3(.3,.59,.11)),.03);float em=dot(bEm,vec3(.33)),t;
      `+(room?`/* a room has its own lamps (uRl: place, reach; a reach below 0 is a bare bulb, else a shade that throws a pool downwards) and one window the street's light falls through in stripes */
      float L=.30+.10*dot(nW,dn);for(int i=0;i<10;i++){if(i>=uRn)break;vec3 l=uRl[i].xyz-vAw;float D=length(l),r=abs(uRl[i].w);l/=max(D,.01);float k=max(0.,1.-D/r);k*=k*2.4;k*=.30+.80*max(dot(nW,l),0.);if(uRl[i].w>0.)k*=.16+.95*smoothstep(.40,.50,dot(l,dn));L+=k;}
      vec3 wn=cross(uWx,uWy);float wd=dot(uWd,wn);if(abs(wd)>1e-5&&uNi>.02){float s=dot(vAw-uWc,wn)/wd;if(s>.05){vec3 p=vAw-uWd*s-uWc;float a=dot(p,uWx)/dot(uWx,uWx),c=dot(p,uWy)/dot(uWy,uWy),e=fwidth(c)*7.+.01,q=abs(fract(c*7.)-.5);L+=.95*uNi*smoothstep(1.02,.98,abs(a))*smoothstep(1.02,.98,abs(c))*smoothstep(.24-e,.24+e,q)*step(.05,dot(nW,-uWd))*smoothstep(11.,4.,s);}}
      t=al*(L+min(li*.5,.7));`:`vec4 T=texture(uHt,normalize(vAw+nW*1.3));float lm=T.a*uNi*(1.-smoothstep(2.6,6.2,y-T.r))*(.62+.38*max(0.,1.-abs(dot(nW,dn))));
      float amb=mix(.34+.10*dot(nW,dn),.24+.13*dot(nW,normalize(vec3(.5,.6,.3))),uNi);t=al*(amb+lm*.95+min(li*.85,1.1));`)+`
      vec3 c=inkC(u,t,px);c=mix(c,PAPC*1.25,smoothstep(.10,.45,em));gl_FragColor.rgb=c;}`);};
  const key=room?'ink2r':'ink2';m.customProgramCacheKey=()=>key;return m;}
/* a room's own paint: its lamps C.il [{p, r}] (K.lit) and the window C.wn {c, x, y, d} */
function inkRoomStuff(C){const L=C.il||[],V=()=>new THREE.Vector3(),U={uRl:{value:[...Array(10)].map((_,i)=>L[i]?new THREE.Vector4(L[i].p.x,L[i].p.y,L[i].p.z,L[i].r):new THREE.Vector4())},uRn:{value:Math.min(10,L.length)},uWc:{value:C.wn?C.wn.c:V()},uWx:{value:C.wn?C.wn.x:V()},uWy:{value:C.wn?C.wn.y:V()},uWd:{value:C.wn?C.wn.d:V()}};if(L.length>10)console.warn('ink: '+C.id+' has '+L.length+' lamps');return C.rm=inkStuff(U);}
function inkGlass(){return bkGlass();}
/* ---- being there ---- */
function inkG(){if(!IKW.g){IKW.g=new THREE.Group();IKW.g.name='inkwell';IKW.g.visible=false;scene.add(IKW.g);}return IKW.g;}
function inkEnter(on){inkG().visible=on;if(on)planet.material=inkGround();else if(planet.material===INK_GM)planet.material=planetMat;if(on){inkUpload(planetMat.uniforms,true);if(!LND.on)inkWork();}else{IKW.near.n=-1;cloudMat.color.setHex(0xffffff);}farBlur.uniforms.uNoir.value=on?2:theme==='noir'?1:0;if(typeof inkGo2==='function')inkGo2(on);}
/* everything heavy, a few milliseconds a frame on the way there (ms left out: all of it now) */
function inkWork(ms){if(IKW.done)return;const J=IKW.job||(IKW.job=(function*(){yield*inkLotsJob();yield;yield*inkField().fill();inkField().texture();yield;yield*inkField2().fill();inkField2().texture();mineN3();yield;bkAtlas();yield;yield*inkPre();if(typeof inkBuild==='function')yield*inkBuild();if(typeof inkPeople==='function')yield*inkPeople();if(typeof inkStrays==='function')yield*inkStrays();if(typeof inkBackroom==='function')yield*inkBackroom();})());
  const t=performance.now();while(ms==null||performance.now()-t<ms)if(stepR(INK_R,J).done){IKW.done=true;if(ms!=null)gpuAsk(inkG());break;}}
/* how much it's night (1): most of the time; day is only when the sun stands high */
function inkNight(p=camera.position){const c=_iq.copy(p).normalize(),s=c.dot(sunDir);return 1-mSS(.25,.55,s);}
/* {t 0..1 through the day (0 sunrise, .5 sunset), night 0..1, n which day}: the square's own clock */
function inkDay(){const[t,n]=bolClock();return{t,night:1-mSS(.25,.55,inkP(0,0).dot(sunDir)),n};}
function inkTick(dt){const on=!!(state&&state.inkV);if(on!==IKW.on||on&&IKW.st!==state){IKW.on=on;IKW.st=on?state:null;inkEnter(on);}
  if(!on){if(typeof flight!=='undefined'&&flight&&flight.dest==='noir')inkWork(6);return;}
  const t=performance.now()/1000,U=IKW.U;IKW.t=t;IKW.night=inkNight();U.uNi.value=IKW.night;U.uInkT.value=t%1000;{const V=bkMat().userData.U;V.uBT.value=t%5000;V.uNt.value=IKW.night;}
  /* the lamps whose light lies on the wet street */if(t-(IKW.lt||0)>.25){IKW.lt=t;const c=camera.position,L=IKW.lamps.filter(l=>l.w).map(l=>[l,l.w.distanceToSquared(c)]).sort((a,b)=>a[1]-b[1]).slice(0,14);L.forEach(([l],i)=>U.uIl.value[i].set(l.w.x,l.w.y,l.w.z,1));U.uIn.value=L.length;}
  inkCull();{const k=IKW.night;cloudMat.color.setRGB(.86-.74*k,.86-.74*k,.86-.74*k);}if(IKW.done){inkPeopleTick(dt,t);for(const f of IKW.anim)f(dt,t);if(typeof inkLife==='function')inkLife(dt,t);}}
/* the lamps by you as real lights (13e): the street's, and those of the room you're in */
function inkLamps(cp,list){for(const l of IKW.lamps){if(!l.w)continue;const d=l.w.distanceTo(cp);if(d>26||IKW.night<.05)continue;const o=l._L||(l._L={w:l.w,d:0,L:[0xffffff,3.2,9,0],k:'ink'+(IKW.lk=(IKW.lk||0)+1)});o.d=d;o.L[1]=3.2*IKW.night;list.push(o);}
  for(const C of IKW.CH)if(C.il&&cp.distanceTo(C.c)<C.r+4)for(const q of C.il){const d=q.p.distanceTo(cp);if(d>13)continue;const o=q._L||(q._L={w:q.p,d:0,L:[0xffffff,2.6,7,0],k:'ink'+(IKW.lk=(IKW.lk||0)+1)});o.d=d;list.push(o);}}
function inkChunk(o){return{a:bkBuf(),i:bkBuf(),g:bkBuf(),l:bkBuf(),lamps:[],...o};}
/* f(K,C) draws one structure at a frame, once in full and once plain (K.lo). K.spot(key,x,y,z,yaw) notes a place people use: C.sp[key] {p,f} */
function*inkMake(id,F,o,f){const C=inkChunk({id,sp:{},F,...o}),r0=INK_R+(o.y??0);for(const lo of[0,1]){if(lo&&o.nolo)continue;const K=bkExt(atlBuild(0,0,0,0,o.seed||7,{frame:F,r0,buf:lo?C.l:C.a,lo:!!lo,st:IKW.ST,nosolid:!!lo}),C);
    K.spot=(k,x,y,z,a=0,e={})=>{if(lo)return null;const p=K.wp(x,y,z),q=K.wp(x+Math.sin(a)*.3,y,z+Math.cos(a)*.3).sub(p).normalize(),s={k,p,f:q,at:id,...e};let kk=k,n=1;while(C.sp[kk])kk=k+(++n);C.sp[kk]=s;s.key=kk;return s;};
    K.lit=(x,y,z,r=5)=>{if(!lo)(C.il||(C.il=[])).push({p:K.wp(x,y,z),r});};
    const r=f(K,C);if(r&&r.next)yield*r;yield;}yield*inkFlush(C);return C;}
function*inkFlush(C){const g=inkG(),mk=(b,m,sh)=>{const G=b.geo();if(!G)return null;const o=new THREE.Mesh(G,m);o.raycast=()=>{};o.matrixAutoUpdate=false;o.receiveShadow=!sh;o.castShadow=!!sh;o.userData.lsw=LIT.sw;g.add(o);return o;};
  C.ma=mk(C.a,inkStuff());yield;C.mi=mk(C.i,C.il?inkRoomStuff(C):inkStuff());yield;C.mg=mk(C.g,inkGlass());if(C.mg){C.mg.renderOrder=2;C.mg.castShadow=false;}C.ml=mk(C.l,inkStuff());if(C.ml){C.ms=new THREE.Mesh(C.ml.geometry,inkStuff());C.ms.raycast=()=>{};C.ms.matrixAutoUpdate=false;C.ms.castShadow=true;C.ms.userData.lsw=LIT.sw;C.ms.layers.set(2);sun.shadow.camera.layers.enable(2);g.add(C.ms);}
  const bs=(C.ma||C.ml||C.mi)?.geometry.boundingSphere;if(bs){C.c=bs.center.clone();C.r=bs.radius;}else{C.c=new THREE.Vector3();C.r=0;}C.tri=[C.a.k/3,C.i.k/3,C.g.k/3,C.l.k/3].map(Math.round);C.a=C.i=C.g=C.l=null;IKW.CH.push(C);yield;}
function inkCull(){const c=camera.position,cl=c.length(),q=SET.gfx,k=q==='low'?.62:q==='medium'?1:1.35,ha=Math.acos(Math.min(1,INK_R/Math.max(INK_R+.01,cl))),hi=cl>INK_R+45;for(const f of fishG.children)f.visible=f.position.distanceToSquared(c)<1600;
  for(const C of IKW.CH){const d=c.distanceTo(C.c)-C.r,ang=c.angleTo(C.c),top=C.top||20,vis=ang<ha+Math.acos(INK_R/(INK_R+top))+C.r/INK_R+.05,near=vis&&d<(C.nr||26)*k&&!hi;if(C.ma)C.ma.visible=near||vis&&!C.ml;if(C.ml)C.ml.visible=vis&&!near;if(C.mi)C.mi.visible=vis&&d<(C.ni||10)*k;if(C.mg)C.mg.visible=near;if(C.ms)C.ms.visible=vis&&d<60&&IKW.night<.95;C.near=near;}}
/* ---- walking about in it ---- */
function inkHere(p){const N=IKW.near;if(N.p.distanceToSquared(p)>9||N.n!==IKW.ST.length){N.p.copy(p);N.n=IKW.ST.length;N.L=atlNear(p,14,IKW.ST);}return N.L;}
{const g0=groundH;groundH=function(d){if(!IKW.on||!state.inkV)return g0(d);return g0(d)+inkH(d);};}
{const g0=fpGround;fpGround=function(d,y=Infinity,tol=.42){const h=g0(d,y,tol);if(!IKW.on||y>1e8)return h;return Math.max(h,bkFloor(d,y,inkHere(_ia.copy(d).multiplyScalar(R+Math.max(-20,Math.min(60,y)))),tol+.05));};}
{const c0=cavePen;cavePen=function(d,y){if(!IKW.on||y==null||y<-1e8)return c0(d,y);_ia.copy(d).multiplyScalar((R+y)/d.length());return bkPen(d,y,inkHere(_ia));};}
{const r0=fpRise;fpRise=function(dy){if(dy>0&&fp.vy>0&&!fp.wr&&IKW.on){const h=fp.y+1.66,c=bkCeil(fp.p,h,inkHere(_ia.copy(fp.p).multiplyScalar(R+fp.y)));if(c<h+dy){dy=Math.max(0,c-h-.01);fp.vy=0;}}r0(dy);};}
function inkRay(o,dir,len){return bkRay(o,dir,len,inkHere(o));}
