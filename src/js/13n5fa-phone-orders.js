/* ---------- the restaurant's telephone: orders to take away (13n5fa) ----------
   Only with a telephone (item 'phone', 13zx-telephone) on the restaurant's lot, while it's open and he's there. RSL.ph() → {ring, O}.
     ring   now and then it rings (RG: the bell, the whole phone hops, a mark over it), RG_N times; right click picks it up (phuTake, 13zy-phone-use; X.inc: somebody calls, no dial tone). Nobody picks up: nothing is lost.
     O      the order {n {dish: how many}, got {dish: how many are packed}, t, T, pay}: 1 to 4 plates of what can be had now. PW.hud says what and how long.
     pack   a paper bag stands on a worktop (bagAt); every plate from his bag goes in with a right click. Marks (RSL.talks, the todo of 13n5f3) show where a plate of it stands or can be cooked.
     carry  the full bag in both hands (RSL.carry {k 'parcel', id 'f_parcel'}: a dish nobody can cook, not enumerable in PLATES, only so that the hands of 12v4 hold it), to the courier.
     courier  comes on foot as soon as it's packed, or for the last WAIT seconds; stands inside the door; pays rslPrice of all of it and a tip for being quick; goes with the bag.
   Too late, closed, or left: the packed plates are put back (RSL.putAway); S.ph (profile.rst[world]) remembers them if the page is closed meanwhile. Nothing here makes light. Test: tools/restaurant/lot/phone.js */
{
const IC_={ring:'<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M7 4c-3 2-4 5-2 9 3 6 6 8 11 11 3 1 6-1 7-3l-5-5-3 2c-2-1-4-4-5-6l2-3Z" fill="#fff7e4" stroke="#14112b" stroke-width="2" stroke-linejoin="round"/><path d="M18 4c3 1 5 3 6 6M17 8c2 1 3 2 3 4" fill="none" stroke="#14112b" stroke-width="2" stroke-linecap="round"/></svg>',
 bag:'<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M10 9V6c0-3 8-3 8 0v3" fill="none" stroke="#14112b" stroke-width="2" stroke-linecap="round"/><path d="M6 9l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1v15H6Z" fill="#f0c98a" stroke="#14112b" stroke-width="2" stroke-linejoin="round"/><path d="M10 18h8" fill="none" stroke="#14112b" stroke-width="2" stroke-linecap="round"/></svg>'};
const RG_N=8,RG_T=2.7,LEN=300,WAIT=85,V3_=()=>new THREE.Vector3(),rnd=(a,b)=>a+(b-a)*Math.random(),pickOne=a=>a[Math.floor(Math.random()*a.length)];
let next=rnd(60,110),RG=null,O=null,C=null,B=null,fn=null,hud=0;
Object.defineProperty(PLATES,'f_parcel',{value:{n:'Order',eat:{},need:{},skill:'',buff:''},enumerable:false});
RSL.ph=()=>({ring:RG,O,C,B,next});
const snd=(n,p,g,o={})=>{const h=hearK(p,o.far||12);if(h>.03)try{busIn('npc',()=>sample(n,{...o,g:g*h}));}catch(e){}};
const up=p=>p.clone().normalize(),over=(p,h)=>p.clone().addScaledVector(up(p),h),sum=n=>Object.values(n).reduce((a,b)=>a+b,0),me=()=>fp&&!fp.inRocket?fp.p.clone().multiplyScalar(R+fp.y):null;
/* ================= the phones of the lot ================= */
const phones=V=>Object.keys(state.items).filter(k=>{const r=state.items[k];return r.type==='phone'&&r.lot===V.lot&&!r.bp&&objs.items.get(k);});
const still=()=>{if(RG&&RG.C&&!RG.C.busy&&RG.C.recv){RG.C.g.position.y=RG.C.g.rotation.z=0;RG.C.home();RG.C.g.updateMatrix();}RG=null;};
RSL.phoneRing=()=>{/* (tests) */next=0;};
function ringTick(V,dt){if(!RG){const m=me();if(O||C||!V.open()||!m||PHU.X)return;if((next-=dt)>0)return;const L=phones(V).filter(k=>objs.items.get(k).getWorldPosition(V3_()).distanceTo(m)<45);if(!L.length){next=5;return;}if(!offer(V)){next=20;return;}const key=pickOne(L);RG={key,t:0,n:0};}
 const o=objs.items.get(RG.key);if(!o||!V.open()){still();next=60;return;}RG.p=o.getWorldPosition(V3_());RG.C=RG.C||phoneOf(o);const Q=RG.C;
 if(Q&&Q.busy==='me'&&PHU.X&&PHU.X.key===RG.key){PHU.X.inc=RG;RG.X=PHU.X;const L=PHU.X.L;if(L){L.s='wait';L.t=0;L.wa=.25;}fn=PHU.X;RG=null;return;}
 RG.t+=dt;const u=RG.t%RG_T,n=Math.floor(RG.t/RG_T);if(n>=RG.n){if(n>=RG_N){still();next=rnd(110,200);return;}RG.n=n+1;if(RSL.rang)RSL.rang(RG.key,RG.p);EAR.cue('boPhone',RG.p,34,{bus:'npc'});}
 RSL.hop(Q,u,dt);}
/* the whole phone hops, u seconds after it began to ring */
RSL.hop=(Q,u,dt)=>{if(!Q||!Q.recv)return;const e=u<1.1?Math.min(1,u*12)*Math.min(1,(1.1-u)*8):0,g=Q.g;g.position.y=Math.abs(Math.sin(u*31))*.028*e;g.rotation.z=Math.sin(u*47)*.075*e;Q.recv.position.copy(PHN.rest.p);Q.recv.position.y+=(Math.abs(Math.sin(u*31+.7))*.07)*e;g.updateMatrix();if(e>0)Q.cord(Math.min(dt,.034));};
/* on the phone: once they have said what they want, it's an order */
function callTick(V,dt){const X=PHU.X;if(X!==fn){fn=null;next=rnd(90,150);return;}if(X.k==='hold'&&X.L.calls>=2&&X.t>2.6){fn=null;const n=offer(V);if(n)begin(V,n);else next=60;}}
/* ================= the order ================= */
/* what could be had now: ready plates first, else what the kitchen has the food for */
function offer(V){const S=rslSave(),P={...rslPlates()};for(const d of RSL.due||[])if(P[d]>0)P[d]--;const M=RSL.larder(S,true),st=new Set(V.cook.flatMap(c=>c.only?[...c.only]:[c.st])),L=V.menu.filter(id=>PLATES[id]&&!V.bare).map(id=>[id,P[id]||0,st.has(KC_OF[id])||st.has(id)?RSL.poss(id,M):0]).filter(q=>q[1]+q[2]>0);if(!L.length)return null;
 const most=1+Math.min(3,Math.floor(rslStars(S)*.9)),n={};let left=1+Math.floor(Math.random()*most),guard=0;while(left>0&&guard++<20){const W=L.filter(q=>q[1]+q[2]>0);if(!W.length)break;let s=0;for(const q of W)s+=q[1]>0?3:1;let r=Math.random()*s,q=W[0];for(const w of W){r-=w[1]>0?3:1;if(r<=0){q=w;break;}}if(!n[q[0]]&&Object.keys(n).length>1)break;n[q[0]]=(n[q[0]]||0)+1;q[1]>0?q[1]--:q[2]--;left--;}return n;}
const names=()=>Object.keys(O.n).map(k=>[PLATES[k].n,`${O.got[k]||0} / ${O.n[k]}`]);
function begin(V,n){let pay=0;for(const k in n)pay+=n[k]*rslPrice(k);O={n,got:{},t:0,T:LEN,pay,w:RSL.w};rslSave().ph={};bag(V);RSL.say({t:'Phone order',n:'₵'+fmt(pay),ic:IC_.ring,rows:Object.keys(n).map(k=>[PLATES[k].n,'× '+n[k]]),gets:[Math.floor(LEN/60)+' min'],secs:4.5});try{sample('writing-eraser',{g:.35});}catch(e){}}
const full=()=>O&&Object.keys(O.n).every(k=>(O.got[k]||0)>=O.n[k]);
/* over: with (ok) or without */
function finish(ok){const S=rslSave(O&&O.w);if(O&&!ok){let n=0;for(const k in O.got){n+=O.got[k];RSL.putAway(S,k,O.got[k]);}if(RSL.carry&&RSL.carry.k==='parcel')RSL.carry=null;}delete S.ph;RSL.sv=2;O=null;unbag();next=rnd(170,320);if(hud){hud=0;PW.hud(null);}}
/* ================= the bag ================= a paper bag: folded sides, a zigzag edge, two twisted handles; the boxes in it rise as it fills. Metres, on its bottom */
let MT=null,GEO=null;
function mats(){if(MT)return MT;const c=cv(512,256,(x,w,h)=>{x.fillStyle='#d9ac6c';x.fillRect(0,0,w,h);const r=PW.rnd(7);for(let i=0;i<900;i++){x.strokeStyle=r()<.5?'rgba(120,76,34,.10)':'rgba(255,236,196,.13)';x.beginPath();const a=r()*w,b=r()*h,l=6+r()*22;x.moveTo(a,b);x.lineTo(a+(r()-.5)*l,b+(r()-.5)*l);x.stroke();}
   /* the print on the front: a cloche on a red round */for(const X of[96,352]){x.fillStyle='#b8372c';x.beginPath();x.arc(X,140,54,0,7);x.fill();x.strokeStyle='#fff3d8';x.lineWidth=4;x.beginPath();x.arc(X,140,46,0,7);x.stroke();x.fillStyle='#fff3d8';x.beginPath();x.arc(X,150,29,Math.PI,0);x.fill();x.fillRect(X-35,153,70,7);x.beginPath();x.arc(X,118,5,0,7);x.fill();}
   x.fillStyle='rgba(90,52,20,.16)';for(const X of[190,446])x.fillRect(X,0,2,h);});
 const t=tex(c);t.wrapS=THREE.RepeatWrapping;const toon=o=>new THREE.MeshToonMaterial({gradientMap:toonGrad,...o}),ik=INKM.clone();ik.uniforms.w.value=.006;return MT={paper:toon({map:t,side:THREE.DoubleSide}),cord:toon({color:0x9a6a34}),box:toon({color:0xfff6e4}),lid:toon({color:0xc8402c}),nap:toon({color:0xffffff,side:THREE.DoubleSide}),ink:ik};}
const W_=.27,H_=.33,D_=.17;
function bagGeo(){if(GEO)return GEO;const N=96,M=9,p=[],uv=[],ix=[],r=PW.rnd(11),per=2*(W_+D_);for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const s=i/N*per,v=j/M;let x,z;if(s<W_){x=-W_/2+s;z=D_/2;}else if(s<W_+D_){x=W_/2;z=D_/2-(s-W_);}else if(s<2*W_+D_){x=W_/2-(s-W_-D_);z=-D_/2;}else{x=-W_/2;z=-D_/2+(s-2*W_-D_);}
   const side=Math.abs(Math.abs(x)-W_/2)<1e-6?1-Math.abs(z)/(D_/2):0,gus=side*.034*Math.pow(v,1.3);x-=Math.sign(x)*gus;const sd=i%N;const q=Math.sin(sd*1.7+j*2.3)*.0022+Math.sin(sd*.6-j*1.1)*.0026;const l=Math.hypot(x,z)||1;x+=x/l*q*(j&&j<M?1:0);z+=z/l*q*(j&&j<M?1:0);const y=v*H_+(j===M?(i%2?.010:-.004):0);p.push(x*(1+.03*v),y,z*(1+.05*v));uv.push(s/per+.0,v);}
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;ix.push(a,b,c,b,d,c);}const o=p.length/3;p.push(-W_/2,0,-D_/2,W_/2,0,-D_/2,W_/2,0,D_/2,-W_/2,0,D_/2);uv.push(.95,.02,.99,.02,.99,.05,.95,.05);ix.push(o,o+1,o+2,o,o+2,o+3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const h=s=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-.065,-.05],[-.06,.03],[-.045,.085],[0,.105],[.045,.085],[.06,.03],[.065,-.05]].map(([x,y])=>new THREE.Vector3(x,H_+y,s*(D_/2-.006)+s*Math.max(0,y)*.18))),22,.0062,7);
  const nap=new THREE.PlaneGeometry(.11,.10,6,6);{const a=nap.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i);a.setXYZ(i,x*(.5+.6*(y+.05)/.1),y,.012*Math.sin(x*70)+.01*Math.sin(y*40));}nap.computeVertexNormals();}
  return GEO={bag:g,h:[h(1),h(-1)],box:new THREE.BoxGeometry(.215,.058,.128),lid:new THREE.BoxGeometry(.222,.014,.135),nap};}
/* k: how full, 0..1 */
function bagMake(){const M=mats(),G=bagGeo(),g=new THREE.Group(),add=(geo,m,ink=1,to=g)=>{const o=new THREE.Mesh(geo,m);o.castShadow=true;o.receiveShadow=true;if(ink){const k=new THREE.Mesh(geo,M.ink);k.userData.ink=1;k.raycast=()=>{};o.add(k);}o.raycast=()=>{};to.add(o);return o;};add(G.bag,M.paper);for(const h of G.h)add(h,M.cord);const L=[];for(let i=0;i<4;i++){const b=add(G.box,M.box,0);b.position.y=.034+i*.073;b.rotation.y=(i%2?-.05:.06);const l=add(G.lid,M.lid,0,b);l.position.y=.034;b.visible=false;L.push(b);}const nap=add(G.nap,M.nap,0);nap.position.set(.06,H_+.012,.02);nap.rotation.set(-.12,.3,-.28);nap.visible=false;g.userData.fill=(n,all)=>{L.forEach((b,i)=>{b.visible=i<n;b.position.y=.034+i*(all>3?.073:.082);});nap.visible=n>=all;g.userData.tx=n+'|'+all;};g.userData.co='bag';return g;}
(RSL.MK=RSL.MK||{}).bag=()=>{const g=bagMake();g.userData.paint=t=>{const[n,a]=t.split('|');g.userData.fill(+n||0,+a||0);};return g;};
{const p0=plateMake;plateMake=function(k,then){if(k!=='f_parcel')return p0(k,then);const G=new THREE.Group(),g=bagMake(),f=new THREE.Group();g.scale.setScalar(4.6);g.rotation.y=Math.PI;g.userData.fill(4,4);G.add(g,f);G.userData.food=f;G.traverse(o=>{o.frustumCulled=false;});return G;};}
/* a worktop with room for it: the till's, else the hatch's, else any */
function bagAt(V){const ks=[V.till&&V.till.key,V.hatch&&V.hatch.key,...Object.keys(state.items).filter(k=>state.items[k].lot===V.lot&&!state.items[k].y&&/^kcounter1?$/.test(state.items[k].type))];for(const k of ks){const r=state.items[k],o=objs.items.get(k);if(!r||!o||!/^kcounter1?$/.test(r.type)||state.items[k+'|t'])continue;const b=footBox(r),t=styTopOf(r)||KC_H,x=b.x1-b.x0>.7?b.x1-.22:(b.x0+b.x1)/2;return{k,p:o.localToWorld(new THREE.Vector3(x,t+.002,(b.z0+b.z1)/2)),q:o.getWorldQuaternion(new THREE.Quaternion()),y:t};}const s=V.hatch;return{k:s.key,p:s.put[s.put.length-1].clone(),q:objs.items.get(s.key).getWorldQuaternion(new THREE.Quaternion()),y:.8};}
function bag(V){if(!B){B={g:bagMake()};}if(B.g.parent!==RSL.root)RSL.root.add(B.g);const A=bagAt(V);B.V=V;B.at=A;B.g.position.copy(A.p);B.g.quaternion.copy(A.q);B.g.scale.setScalar(1);B.foot=over(A.p,-A.y);fill();}
function fill(){if(B&&O)B.g.userData.fill(sum(O.got),sum(O.n));}
function unbag(){if(B){B.g.removeFromParent();B=null;}}
/* ================= the courier ================= */
const spotIn=V=>{const i=Math.min(V.see.length-1,V.see0+6),q=V.see[i],a=V.see[Math.max(0,i-3)],dx=q[0]-a[0],dz=q[1]-a[1],l=Math.hypot(dx,dz)||1,F=V.F,at=(x,z)=>lp(F,x/T+F.w/2,z/T+F.h/2,0);for(const s of[1,-1]){const d=RSL.near(V,at(q[0]-dz/l*s*.85,q[1]+dx/l*s*.85),.45);if(d){const p=d.multiplyScalar(R+V.floor(d)),f=at(q[0]+dx/l*2,q[1]+dz/l*2).sub(p);return{p,f:f.addScaledVector(up(p),-f.dot(up(p))).normalize(),at:V.lot};}}return V.door;};
function courier(V){const N=RSL.mine(()=>{const N=pplLook(pplNew({}));N.kid=0;N.sc=1;pBuild(N,pickOne(['slim','tall','round']));Object.assign(N,{V,at:V.lot,sp:1.95,lat:0,on:false,y:null,item:0,gait:'stroll',mood:.5});N.cols=N.cols.slice();/* his own uniform: a red cap and jacket, a yellow scarf */N.cols[1]=0xc8402c;N.cols[2]=0x2a3a5a;N.cols[4]=0xc8402c;N.cols[7]=0xd9ac6c;N.hat=1;if([1,2,4,8].includes(N.hair))N.hair=N.fem?9:7;N.str=0;N.slv=.94;N.trs=.92;N.fl=0;N.fx=PPF.collar|PPF.buttons|PPF.belt|PPF.brass;return N;});
 C={N,st:'in',V};N.g=trip(V,N);}
function*trip(V,N){const e=V.see[0],F=V.F,d=RSL.near(V,lp(F,e[0]/T+F.w/2,e[1]/T+F.h/2,0),2)||V.door.p.clone().normalize(),home={p:d.clone().multiplyScalar(R+V.floor(d)),f:V.door.f.clone().negate(),at:V.lot},s=spotIn(V);N.p.copy(home.p);yield{wait:rnd(4,9)};N.on=true;yield{go:s};if(C)C.st='wait';EAR.cue('boDoor',N.p,12,{bus:'npc'});N.open=RSL.t+1.6;yield{wait:1.5,pose:'wave',f:s.f};let k=0;yield{until:dt=>{k+=dt;N.pose=k%14<9?'wait':'look';const m=me();if(m&&m.distanceTo(N.p)<5)N.look3=over(m,1.1);else N.look3=null;return!C||C.st!=='wait';},f:s.f};N.look3=null;if(C&&C.st==='paid'){yield{wait:1.0,pose:'take'};N.item=1;N.mood=1;N.open=RSL.t+1.4;yield{wait:1.1,pose:'wave'};}else{N.mood=-.5;yield{wait:1.2,pose:'cross'};}yield{go:home};N.gone=1;if(C&&C.N===N)C=null;}
/* ================= what he does ================= */
{const t0=RSL.talks;RSL.talks=L=>{t0(L);const V=RSL.V;if(RG&&RG.p)L.push({k:'ring',p:RG.p,m:over(RG.p,.95),svg:IC_.ring,no:1});if(!O||!B)return;const m=over(B.g.position,.62);if(full()){L.push({k:'pack',ph:'take',p:B.foot,m,svg:IC_.bag,nm:'Order',say:'Take it'});return;}
  let put=null;const seen=new Set();let src=null;for(const id in O.n){const need=O.n[id]-(O.got[id]||0);if(need<=0)continue;if((profile.res[id]||0)>0){put=put||id;continue;}
   const q=(src||(src=RSL.srcs())).find(q=>q.F.s.some(x=>x&&x.k===id));if(q){if(seen.has(q.c.key)||L.some(o=>o.k==='fetch'&&o.key===q.c.key&&o.id===id))continue;seen.add(q.c.key);const n=L.filter(o=>o.k==='fetch'&&o.key===q.c.key).length;L.push({k:'fetch',p:q.c.p,m:over(q.c.o.getWorldPosition(V3_()),(q.stk?1.3:1.75)+n*.55),id,key:q.c.key,F:q.F,stk:q.stk});continue;}
   for(const c of V.cook)if(!c.cold&&!c.only&&c.st===KC_OF[id]&&!L.some(o=>o.k==='cook'&&o.key===c.key)){L.push({k:'cook',p:c.p,m:over(c.o.getWorldPosition(V3_()),1.25),id,key:c.key,st:c.st});break;}}
  L.push({k:'pack',ph:put?'put':'',no:put?0:1,p:B.foot,m,svg:IC_.bag,id0:put,nm:put?PLATES[put].n:'Order',say:'Pack it'});};}
/* the marks while he carries the bag (13n5f3 asks for these instead of the others) */
RSL.phTodo=L=>{if(B)L.push({k:'pack',ph:'back',p:B.foot,m:over(B.g.position,.5),svg:IC_.bag,nm:'Order',say:'Put it down'});if(!O||!C||C.st!=='wait'){const d=RSL.V.door;L.push({k:'pack',no:1,p:d.p,m:over(d.p,1.5),svg:IC_.bag});return;}L.push({k:'pack',ph:'give',p:C.N.p,m:over(C.N.p,1.95),svg:IC_.bag,nm:'Courier',say:'Give the order'});};
RSL.phUse=o=>{const V=RSL.V;if(!O)return true;if(o.ph==='put'){const id=o.id0;if(!((profile.res[id]||0)>0))return true;profile.res[id]--;O.got[id]=(O.got[id]||0)+1;const S=rslSave();S.ph={...O.got};saveProfile();hotSig='';renderHot();if(RSL.show&&RSL.show.id===id&&!(profile.res[id]>0))RSL.show=null;fill();B.pop=1;try{sample('foley-paper-slide',{g:.5});}catch(e){}xpGain(1);}
 else if(o.ph==='take'){RSL.show=null;RSL.carry={k:'parcel',id:'f_parcel',job:{who:RSL.me,k:'parcel'}};try{sample('foley-paper-slide',{g:.5,rate:.85});}catch(e){}}
 else if(o.ph==='back')RSL.carry=null;
 else if(o.ph==='give'&&C&&C.st==='wait'){const S=rslSave(),D=S.day,k=Math.max(0,1-O.t/O.T),tip=Math.round(O.pay*.25*k);RSL.pay(C.N,O.pay,'order');if(tip)RSL.pay(C.N,tip,'tip');D.phone=(D.phone||0)+1;S.tot.phone=(S.tot.phone||0)+1;C.st='paid';RSL.carry=null;try{sample('foley-paper-slide',{g:.5});}catch(e){}RSL.say({t:'Phone order',n:'Picked up',ic:IC_.bag,rows:[['Order','₵'+fmt(O.pay)],...(tip?[['Tip','₵'+fmt(tip)]]:[])]});xpGain(6);finish(1);}return true;};
/* ================= every frame ================= */
{const o0=RSL.own;RSL.own=(dt,t)=>{const V=RSL.V,Q=RSL.carry;if(Q&&Q.k==='parcel'){const m=me();if(!O)RSL.carry=null;else if(!m||fp.swim||m.distanceTo(V.till.p)>70)RSL.carry=null;/* it's on the worktop again */}
  if(!V.miss.length)tick(V,dt);o0(dt,t);};}
function tick(V,dt){const S=rslSave();if(!O&&S.ph){for(const k in S.ph)if(PLATES[k])RSL.putAway(S,k,S.ph[k]);delete S.ph;RSL.sv=2;}
 if(fn)callTick(V,dt);else ringTick(V,dt);
 if(C&&(C.V!==V||!RSL.L.includes(C.N))&&C.st!=='paid'){if(RSL.L.includes(C.N)){C.N.V=V;C.V=V;}else C=null;}
 if(C&&C.st==='paid'&&(C.pt=(C.pt||0)+dt)>45){C.N.gone=1;C=null;}
 if(!O)return;O.t+=dt;if(B.V!==V)bag(V);const held=RSL.carry&&RSL.carry.k==='parcel';B.g.visible=!held;if(B.pop>0){B.pop=Math.max(0,B.pop-dt*3);const e=Math.sin(B.pop*Math.PI*2)*.10*B.pop;B.g.scale.set(1+e,1-e*1.4,1+e);}
 if(!C&&(full()||O.t>O.T-WAIT))courier(V);
 if(O.t>=O.T||!S.open){const c=!S.open;if(C&&C.st!=='paid')C.st='no';finish(0);toast(c?'Phone order cancelled':'Too late for the phone order');return;}
 const near=fp&&!fp.inRocket&&me().distanceTo(V.till.p)<60;if(!RSL.ev()&&near&&!RSL.open&&O.t>5.5/* (after the card) */){hud=1;PW.hud({t:'Phone order',s:full()?C&&C.st==='wait'?'Courier waiting':'Packed':names().map(q=>q.join(' ')).join(' · '),secs:Math.max(0,O.T-O.t),pr:sum(O.got)/sum(O.n)});}else if(hud&&!RSL.ev()){hud=0;PW.hud(null);}}
{const s0=rslStop;rslStop=function(){if(RSL.on){still();fn=null;C=null;if(O)finish(0);next=rnd(60,110);}return s0();};}
}
