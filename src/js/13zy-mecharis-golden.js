/* ---------- Mecharis: the golden piece (13zy) ----------
   Now and then a machine that works makes one that's all gold. It rides along with the others: right click on it catches it. Where the belt would hand it in (box, machine) it jumps off instead, on two legs of its own, and hops about the works, away from you, for GLD_FREE seconds (GLD.f: d where, h heading, k how far through a hop). Not caught: it goes home into your bag as an ordinary one.
   Each good has its own in the Collection (group 'Golden pieces'), so there are as many to find as there are goods to make.
   How: facEv('made') picks the machine (GLD.arm), the next piece of that good it lays on a belt becomes the golden one (GLD.x, the thing in lane.items; facPut is told while facHand moves it on: GLD.mv). Never saved: in a save it's an ordinary piece. Test: gldDev() = the next piece made is gold ---------- */
var GLD={x:null,l:null,t:'',arm:null,at:0,wait:240,mv:0,put:null,m:null,p:new THREE.Vector3(),u:new THREE.Vector3(),s:0,f:null};
const GLD_NOT=new Set(['iron','copper','coal','sand','oil','quartz','stone']);
var gldDev=()=>{GLD.wait=0;GLD.any=1;};
{const L=[...new Set(Object.values(MCF_REC).flat().map(facGood))].filter(t=>!GLD_NOT.has(t));
 PW.def('mecharis',{album:L.map(t=>({id:'g_'+t,n:'Golden '+FAC_GOODS[t].n.toLowerCase(),ic:t,g:'Golden pieces',r:1})),sets:{'Punched cards':{cr:12000,pts:600},'Golden pieces':{cr:60000,pts:2000}}});}
{const e0=facEv;facEv=(w,N,t,n)=>{e0(w,N,t,n);if(w==='made'&&!GLD.x&&!GLD.f&&!GLD.arm&&GLD.wait<=0&&N.outB&&N.outB.length&&!GLD_NOT.has(t)&&mcfOn()&&fp&&!fp.inRocket&&!CIN.on&&!moving&&(GLD.any||gldFar(N)<38)){GLD.arm=N;GLD.t=t;GLD.any=0;GLD.at=0;}};}
function gldFar(N){const o=objs.items.get(N.k);return o?_gldA.setFromMatrixPosition(o.matrixWorld).distanceTo(camera.position):1e9;}
const _gldA=new THREE.Vector3(),_gldB=new THREE.Vector3();
{const p0=facPut;facPut=function(l,t,...z){const y=p0(l,t,...z);if(GLD.mv){GLD.x=y;GLD.l=l;GLD.moved=1;}else if(GLD.arm&&fp&&!GLD.x&&!GLD.f&&t===GLD.t&&GLD.arm.outB.includes(l)){GLD.x=y;GLD.l=l;const N=GLD.arm;GLD.arm=null;gldBorn(N);}return y;};
 const h0=facHand;facHand=function(l,x,over){if(x!==GLD.x)return h0(l,x,over);if(l.to&&l.to.node&&!l.N.hub&&GLD.key){gldOff();return true;}GLD.mv=1;GLD.moved=0;let r;try{r=h0(l,x,over);}finally{GLD.mv=0;}if(r&&!GLD.moved)gldEnd(200);return r;};}
function gldName(){return'Golden '+FAC_GOODS[GLD.t].n.toLowerCase();}
function gldBorn(N){GLD.age=0;GLD.key='';if(gldFar(N)<60){const o=objs.items.get(N.k),p=_gldA.setFromMatrixPosition(o.matrixWorld).clone();p.addScaledVector(_gldB.copy(p).normalize(),2.3);try{mcrBub(null,'star',2.6,p);mcrSpark(p,14,0xffd84a,2.6);}catch(e){}const k=hearK(p,45);if(k>.02)sample('ck-ding',{g:.55*Math.max(.35,k)});}
  toast(`A golden one! Catch it before it's gone`,true);}
/* it won't go in there: off the belt it jumps */
const GLD_FREE=55;
function gldOff(){const d=GLD.p.clone().normalize(),h=_gldB.copy(camera.position).cross(d).projectOnPlane(d);if(h.lengthSq()<1e-6)h.set(d.y,d.z,d.x).projectOnPlane(d);h.normalize();GLD.x=GLD.l=null;GLD.f={d,at:d.clone(),h:h.clone(),k:0,t:GLD_FREE,a:d.clone(),b:gldStep(d,h),y0:GLD.p.length(),y1:0,T:.7};GLD.f.y1=R+groundH(GLD.f.b);sample('move-spring',{g:.35*hearK(GLD.p,30)});}
function gldStep(d,h){const q=.95/R;return d.clone().multiplyScalar(Math.cos(q)).addScaledVector(h,Math.sin(q)).normalize();}
/* where next: away from you when you're near, else as it likes; never into anything, nor far from where it got off */
function gldNext(){const f=GLD.f,d=f.d,me=fp.p,near=d.angleTo(me)*R;let best=null,bs=-1e9;for(let i=0;i<9;i++){const h=f.h.clone().applyAxisAngle(d,i?(i&1?1:-1)*Math.ceil(i/2)*.75+(Math.random()-.5)*.4:(Math.random()-.5)*.9),b=gldStep(d,h),y=groundH(b);if(fpBlocked(b,y)>0||Math.abs(R+y-f.y1)>.9)continue;const s=(near<5?(b.angleTo(me)-d.angleTo(me))*R*2:0)-i*.12-Math.max(0,b.angleTo(f.at)*R-9)*3;if(s>bs){bs=s;best=[h,b,y];}}
  f.a=d.clone();f.y0=f.y1;f.k=0;f.T=near<5?.40:.62;if(best){f.h=best[0].projectOnPlane(best[1]).normalize();f.b=best[1];f.y1=R+best[2];}else{f.b=d.clone();f.h.negate();}}
function gldHop(dt){const f=GLD.f;if(!mousePanel()&&(f.t-=dt)<=0){const n=gldName();facBack(GLD.t,1);try{mcrSpark(GLD.p,16,0xffd84a,3);}catch(e){}sample('pop-large-out',{g:.4*hearK(GLD.p,30)});gldEnd(330+Math.random()*150);toast(n+' got away');return;}
  if((f.k+=dt/f.T)>=1){f.d=f.b;gldNext();const g=hearK(GLD.p,18);if(g>.05)sample('move-spring',{g:.13*g,rate:1.5+Math.random()*.4});}
  const k=f.k;_gldA.copy(f.a).lerp(f.b,k).normalize();GLD.u.copy(_gldA);GLD.p.copy(_gldA).multiplyScalar(f.y0+(f.y1-f.y0)*k+.30+.42*4*k*(1-k));_gldZ.copy(f.h).projectOnPlane(GLD.u).normalize();_gldX.crossVectors(GLD.u,_gldZ);
  const m=gldMesh(GLD.t),s=1.7,q=k<.12||k>.9?.82:1.06;gldLegs(true,k);m.visible=true;_gldM.makeBasis(_gldX,GLD.u,_gldZ).setPosition(GLD.p);m.matrix.copy(_gldM).scale(_gldB.set(s/q**.5,s*q,s/q**.5));m.matrixWorldNeedsUpdate=true;}
/* two rubber legs in yellow shoes, and eyes */
function gldLegs(on,k){const m=GLD.m;if(!m.userData.L){const M=c=>new THREE.MeshToonMaterial({color:c}),add=(g,c,x,y,z,p)=>{const q=new THREE.Mesh(g,M(c));q.position.set(x,y,z);q.raycast=()=>{};p.add(q);return q;},L=m.userData.L=[new THREE.Group(),new THREE.Group(),new THREE.Group()];for(const i of[0,1]){const x=i?.055:-.055;L[i].position.set(x,.02,0);add(new THREE.CylinderGeometry(.013,.013,.13,8),0x14111a,0,-.065,0,L[i]);add(new THREE.SphereGeometry(.036,12,8),0xd8402a,0,-.135,.018,L[i]).scale.set(.85,.62,1.35);const e=x*.75;add(new THREE.SphereGeometry(.036,12,10),0xffffff,e,.03,0,L[2]).scale.set(.8,1.25,.5);add(new THREE.SphereGeometry(.018,10,8),0x14111a,e*.85,.025,.016,L[2]).scale.set(.8,1.3,.5);}m.add(...L);}
  const L=m.userData.L;for(const g of L)g.visible=on;if(!on)return;const w=Math.sin(k*Math.PI)*1.0;L[0].rotation.x=-w;L[1].rotation.x=w*.8;const b=m.userData.a.geometry.boundingBox;L[2].position.set(0,m.userData.y+b.max.y+.012,Math.min(.05,b.max.z*.6));}
function gldEnd(w){GLD.x=GLD.l=GLD.arm=GLD.f=null;GLD.wait=w;if(GLD.m)GLD.m.visible=false;}
function gldTake(){const x=GLD.x,l=GLD.l;if(x){const i=l.items.indexOf(x);if(i<0)return;l.items.splice(i,1);}else if(!GLD.f)return;const t=GLD.t,n=gldName(),f=PW.fair('mecharis',1.5),w=Math.max(f.cr,20*(FAC_GOODS[t].w||1)),p=GLD.p.clone();gldEnd(420+Math.random()*240);
  const neu=PW.found('mecharis','g_'+t);PW.count('mecharis','golden');PW.give({cr:w,pts:f.pts},'mecharis');if(!CREATIVE)PW.float(p,'+₵'+fmt(w));try{mcrSpark(p,26,0xffd84a,3.4);}catch(e){}sample('mechanical-latch-light',{g:.6});sample('ck-tada',{g:.4,at:.08});MCFX.dance(5);if(!neu)toast(n+(CREATIVE?'':' · ₵'+fmt(w)),true);PW.save();}
/* after a change to the belts everything lies on new ones: look for it where it was */
function gldFind(){if(GLD.l&&GLD.l.items.includes(GLD.x)&&FAC.nodes.get(GLD.l.N.k)?.lanes.includes(GLD.l))return true;const N=FAC.nodes.get(GLD.key);let b=null,bl=null,d=.5;if(N)for(const l of N.lanes)for(const x of l.items)if(x.t===GLD.t&&Math.abs(x.d-GLD.s)<d){d=Math.abs(x.d-GLD.s);b=x;bl=l;}if(!b)return false;GLD.x=b;GLD.l=bl;return true;}
function gldMesh(t){let m=GLD.m;if(!m){m=GLD.m=new THREE.Group();const a=new THREE.Mesh(facCargoGeo(t),new THREE.MeshToonMaterial({color:0xffc21f,emissive:0x8a5200})),k=new THREE.InstancedMesh(facInkGeo(facCargoGeo(t)),facInkMat(),1);k.setMatrixAt(0,new THREE.Matrix4());k.frustumCulled=false;k.userData.ink=1;a.castShadow=true;a.raycast=k.raycast=()=>{};m.add(a,k);m.matrixAutoUpdate=false;m.userData={a,k,t};scene.add(m);}
  if(m.userData.t!==t){m.userData.t=t;m.userData.a.geometry=facCargoGeo(t);m.userData.k.geometry.dispose();m.userData.k.geometry=facInkGeo(facCargoGeo(t));}const g=m.userData.a.geometry;if(!g.boundingBox)g.computeBoundingBox();m.userData.y=-g.boundingBox.min.y;return m;}
const _gldM=new THREE.Matrix4(),_gldX=new THREE.Vector3(),_gldZ=new THREE.Vector3();
function gldTick(dt){if(!mcfOn()){if(GLD.f)facBack(GLD.t,1);if(GLD.x||GLD.arm||GLD.f)gldEnd(200);return;}
  /* building, or in a film: it waits where it is */if(!fp||CIN.on){if(GLD.f||!GLD.x)return;}
  if(GLD.f){gldHop(dt);return;}
  if(!GLD.x){if(GLD.arm){/* it couldn't get it out */if((GLD.at+=dt)>40){GLD.arm=null;GLD.wait=30;}return;}if(GLD.wait>0&&(CREATIVE||PW.rank('mecharis')>=2)&&!mousePanel())GLD.wait-=dt;return;}
  if(GLD.key&&!gldFind()){gldEnd(60);return;}GLD.key=GLD.l.N.k;GLD.s=GLD.x.d;const o=objs.items.get(GLD.key);if(!o)return;
  const a=laneAt(GLD.l,GLD.x.d,{}),e=o.matrixWorld.elements;GLD.p.set(a.x,a.y,a.z).applyMatrix4(o.matrixWorld);GLD.u.set(e[4],e[5],e[6]).normalize();_gldZ.set(e[0]*a.tx+e[4]*a.ty+e[8]*a.tz,e[1]*a.tx+e[5]*a.ty+e[9]*a.tz,e[2]*a.tx+e[6]*a.ty+e[10]*a.tz).normalize();_gldX.crossVectors(GLD.u,_gldZ);if(_gldX.lengthSq()<.01)_gldX.set(e[0],e[1],e[2]);_gldX.normalize();_gldZ.crossVectors(_gldX,GLD.u);
  /* stuck in a queue: it has had enough */if((GLD.age=(GLD.age||0)+dt)>45){const i=GLD.l.items.indexOf(GLD.x);if(i>=0){GLD.l.items.splice(i,1);gldOff();}return;}
  const m=gldMesh(GLD.t),s=1.7+.10*Math.sin(FAC.clock*7);gldLegs(false);m.visible=true;_gldM.makeBasis(_gldX,GLD.u,_gldZ).setPosition(_gldA.copy(GLD.p).addScaledVector(GLD.u,m.userData.y*s-.01));m.matrix.copy(_gldM).scale(_gldB.setScalar(s));m.matrixWorldNeedsUpdate=true;
  if((GLD.sp=(GLD.sp||0)-dt)<=0){GLD.sp=.22;try{mcrSpark(_gldA,1,0xfff0a0,.9);}catch(e){}}}
MEC_TK.push(gldTick);MEC_OUT.push(()=>{if(GLD.f)facBack(GLD.t,1);gldEnd(200);});
PW.spot('mecharis',{id:'golden',on:()=>!!GLD.f||!!GLD.x&&!!GLD.key,at:()=>GLD.p,r:2.3,t:gldName,a:'Catch it',use:gldTake});
PW.mark('mecharis',()=>GLD.f||GLD.x&&GLD.key?[{at:_gldB.copy(GLD.p).addScaledVector(GLD.u,.75).clone(),ic:GLD.t,c:'#ffd84a',edge:1,far:120,t:gldName()}]:[]);
/* ---- the machines dance ---- MCFX.dance(seconds): after a perfect line (13r6), a golden piece, a new rank; 13zx-mecharis' run() moves them, notes come out of those near you */
MCFX.dn=0;MCFX.dt=1;MCFX.dance=s=>{if(MCFX.dn<s){MCFX.dn=s;MCFX.dt=s;}};
{let rk=0,nt=0,at=0;MEC_TK.push(dt=>{if(!fp)return;const r=PW.rank('mecharis');if(rk&&r>rk)MCFX.dance(14);rk=r;if(!(MCFX.dn>0))return;MCFX.dn-=dt;if((nt-=dt)>0)return;nt=.35;let i=0,n=0;const m=FAC.nodes.size;if(!m)return;at+=7;for(const N of FAC.nodes.values()){if(i++<at%m)continue;if(++n>40)break;if(!MCM[N.rec.type]||!facMakes(N.kind)||gldFar(N)>26)continue;const o=objs.items.get(N.k),p=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);p.addScaledVector(_gldB.copy(p).normalize(),2.2+Math.random()*.5);try{mcrBub(null,Math.random()<.75?'note':'star',1.1,p);}catch(e){}break;}});
 MEC_IN.push(()=>{rk=0;MCFX.dn=0;});}
/* ---- the Loaders leave what your orders still want (FAC_ORD, 12zt): worked out twice a second ---- */
{let o={},at=-1;FAC_ORD=()=>{if(!mcfOn())return null;const t=performance.now();if(at<0||t-at>500){at=t;for(const k in o)delete o[k];const B=PW.S('mecharis').k?.b;if(B&&B.got)for(const c of B.got)if(c.need)for(const g in c.need){const n=c.need[g]-(c.in&&c.in[g]||0);if(n>0)o[g]=(o[g]||0)+n;}}return o;};}
