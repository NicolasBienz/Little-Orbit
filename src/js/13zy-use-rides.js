/* ---------- rides at home, a closer look, a snack at a stall ----------
   More rows for POKE (13zy-use-poke), sorted after 13zy-use-small.
   · Carousel, big wheel: a right click sits you on the nearest animal, swing, cup or cabin while it goes round. RID = the ride you're on {k key, o its model, s the moving part you sit on, w seat [x,y,z,turn] in it}: BOL.ride does the camera and the
     pose (13n6, q.home). Right click or a step gets you off where you got on. The fairground organ plays (tunePlay 'rueda'), your companion sits in the next seat. SEATS[type](style) = which parts are seats and how he sits in them.
   · Paintings and statues: RCLO = the camera goes up to the thing, round a statue it sways a little; any step, a right click or a menu brings it back.
   · Stalls: one snack for six times what it's worth (Bolon's price, 13p), only where real food fits (SNK); the others have a small gesture. */
var RID=null,RCLO={on:0,k:0},SNK,rideTick;
{const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},S=(n,o)=>{try{sample(n,o);}catch(e){}};
const flat=a=>Math.hypot(a.x,a.z);
/* [is it a seat?, x, y, z, turn] in the part's own frame, y = where he sits */
const SEATS={bgcarou:s=>s==='swing'?[(m,p)=>!m.isMesh&&flat(p)>1.5,0,-1.55,0,0,1]:s==='cups'?[(m,p)=>m.isMesh&&flat(p)>1.6&&flat(p)<1.7&&p.y<.2,0,.44,-.12,0]:[(m,p)=>m.isMesh&&flat(p)>1.9&&flat(p)<2.1&&p.y>.3,0,s==='space'?.24:.20,-.03,0],
 bgwheel:s=>[(m,p)=>m.isMesh&&Math.abs(Math.hypot(p.x,p.y)-2.95)<.05,0,CAB[s]??-.74,-.10,0]};
/* a cabin or a cup is small: he is a little smaller in it, and his feet stand higher */const CAB={steel:-.80,neon:-.80},SMALL=.76;
const styOf=r=>r.lk?.s||ITEM_BY[r.type].sty?.styles[0].id;
/* the moving parts he can sit on */
const seats=(o,F)=>{let L=[];o.traverse(g=>{if(L.length||g.isMesh||g.children.length<6)return;const A=g.children.filter(m=>F(m,m.position));if(A.length>=6)L=A;});return L;};
const _p=V(),_q=new THREE.Quaternion(),_s=V(),_o=V();
const board=q=>{if(RID||BOL.ride||!fp||fp.sit||PET.carry)return false;const T=SEATS[q.r.type](styOf(q.r)),L=seats(q.o,T[0]);if(!L.length)return false;let b=0,bd=1e9;const me=fp.p.clone().multiplyScalar(R+(fp.y||0)+.5);
  L.forEach((m,i)=>{const d=m.getWorldPosition(_p).distanceTo(me);if(d<bd){bd=d;b=i;}});
  const at=m=>{const h=new THREE.Object3D();h.position.set(T[1],T[2],T[3]);h.rotation.y=T[4];(T[5]&&m.children[0]||m).add(h);return h;};
  const h=at(L[b]),h2=at(L[(b+L.length-1)%L.length]);RID={k:q.k,o:q.o,h,h2,id:q.r.type,s:styOf(q.r),sm:q.r.type==='bgwheel'||styOf(q.r)==='cups',t:0,from:me.clone().addScaledVector(fp.p,-.04),fq:null};
  BOL.ride={home:1,R:{id:'home',st:'load',k:0},o:h,n:ITEM_BY[q.r.type].name,yaw:0,t:0,back:fp.p.clone(),by:fp.y,bf:fp.f.clone()};
  fp.sit={key:'bol',f:fp.f.clone(),hy:fp.y,x:0,zo:0,bol:1,...(RID.sm?{st:{sh:.45,fr:.10,fl:0,ft:.22}}:null)};fp.vy=0;fp.pitch=0;fp.swim=false;S('mechanical-latch-heavy',{g:.3,rate:1.15});S('foley-fabric-slide',{g:.3});
  if(!window._ridT){window._ridT=1;toast('Right click or walk to get off');}return false;};
/* a seat on each of its places, for the visitors of his theme park (13n5fb5) */BZV.rideSeats=(r,o)=>{const T=SEATS[r.type]&&SEATS[r.type](styOf(r));return T?seats(o,T[0]).map(m=>{const h=new THREE.Object3D();h.position.set(T[1],T[2],T[3]);h.rotation.y=T[4];(T[5]&&m.children[0]||m).add(h);return h;}):[];};
const off=()=>{const Q=BOL.ride,D=RID;RID=null;avatar.scale.setScalar(1);if(D&&D.g)D.g.scale.setScalar(1);if(D){D.h.removeFromParent();D.h2.removeFromParent();}try{tunePlay('rueda',0);}catch(e){}if(!Q||!Q.home)return;BOL.ride=null;if(!fp)return;fp.sit=null;fp.p.copy(Q.back);fp.y=Q.by;fp.vy=0;fp.f.copy(Q.bf);fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();fp.pitch=0;lastP.copy(fp.p);S('foley-fabric-slide',{g:.3,rate:1.1});};
{const o0=bolOff;bolOff=function(quiet){const Q=BOL.ride;if(Q&&Q.home){off();return true;}return o0(quiet);};
 const s0=sofaStand;sofaStand=function(){if(RID){if(RID.t>.4)off();return;}return s0();};
 /* the hop from the ground onto the seat: bolRideTick reads where the seat is, for a moment it's still on its way */
 const r0=bolRideTick;bolRideTick=function(dt){const Q=BOL.ride;if(!Q||!Q.home)return r0(dt);const D=RID;if(!D||!fp||fp.inRocket||flight||VIT.down||objs.items.get(D.k)!==D.o||!D.h.parent){off();return;}
  D.t+=dt;const u=sm(D.t/.45);if(u>=1){D.a&&D.a.removeFromParent();D.a=null;Q.o=D.h;r0(dt);return;}
  D.o.updateWorldMatrix(true,true);D.h.matrixWorld.decompose(_p,_q,_s);const a=D.a||(D.a=new THREE.Object3D());const up=_o.copy(_p).normalize();a.position.copy(D.from).lerp(_p,u).addScaledVector(up,.28*Math.sin(Math.PI*u));
  if(!D.fq){D.fq=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(fp.p,Q.bf),fp.p,Q.bf));}a.quaternion.copy(D.fq).slerp(_q,u);a.updateMatrixWorld(true);Q.o=a;r0(dt);Q.o=D.h;};}
/* the companion in the next seat, put there after his own tick */
const comp=()=>{const k=compWith('marmot')?'marmot':compWith('alien')?'alien':null,g=k==='marmot'?MARMOT.g:k?alien:null;if(!g||!g.visible)return;RID.h2.updateWorldMatrix(true,false);RID.h2.matrixWorld.decompose(_p,_q,_s);_o.set(0,1,0).applyQuaternion(_q);g.position.copy(_p).addScaledVector(_o,k==='alien'?.32:.0);g.quaternion.copy(_q);g.scale.setScalar(k==='alien'?.55:.9);RID.g=g;};
{const l0=lightTick;lightTick=function(dt){if(RID&&RID.t>.4)try{comp();}catch(e){}return l0(dt);};}
rideTick=dt=>{if(RID){if(!BOL.ride||!BOL.ride.home){const D=RID;RID=null;D.h.removeFromParent();D.h2.removeFromParent();tunePlay('rueda',0);}else{if(!BOL.on&&!INKT_on())bolRideTick(dt);if(RID){tunePlay('rueda',.34*sm(RID.t/1.5),.9);}}}else if(BOL.ride&&BOL.ride.home)BOL.ride=null;cloTick(dt);if(DR.size)drTick();};
const INKT_on=()=>here()==='noir';/* 13s4 runs bolRideTick itself there */
for(const t of['bgcarou','bgwheel'])POKE[t]=[q=>q.r.type==='bgwheel'?'Ride the wheel':styOf(q.r)==='swing'?'Take a swing':styOf(q.r)==='cups'?'Sit in a cup':'Hop on','',[],board];
{const c0=updateCamera,a=V(),u=V();updateCamera=function(dt){c0(dt);if(!RID||!RID.sm||!fp||!BOL.ride)return;const o=BOL.ride.o;if(!o)return;RID.h.getWorldPosition(a);u.copy(a).normalize();if(!fp.tp){camera.position.addScaledVector(u,(RID.id==='bgwheel'?-.30:-.12)*sm(RID.t/.45));camera.updateMatrixWorld();}};
 const a0=avatarUpdate;avatarUpdate=function(dt){a0(dt);if(RCLO.k>.4){avatar.visible=false;return;}/* he'd stand in the way */if(!RID||!RID.sm||!fp||!BOL.ride)return;const k=1-(1-SMALL)*sm(RID.t/.45);avatar.scale.setScalar(k);if(RID.t>=.45){RID.h.getWorldPosition(a);avatar.position.copy(a).addScaledVector(u.copy(a).normalize(),-.46*k);}avatar.updateMatrixWorld(true);};}
/* ================= a closer look ================= */
const box=o=>{o.updateMatrixWorld(true);const b=new THREE.Box3(),I=new THREE.Matrix4().copy(o.matrixWorld).invert(),M=new THREE.Matrix4();o.traverse(m=>{if(!m.isMesh||!m.visible||!m.geometry||m.userData.sty)return;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const q=m.geometry.boundingBox.clone().applyMatrix4(M.multiplyMatrices(I,m.matrixWorld));if(isFinite(q.min.x)&&isFinite(q.max.x))b.union(q);});return b;};
const close=q=>{const b=box(q.o);if(b.isEmpty())return false;Object.assign(RCLO,{on:1,o:q.o,key:q.k,wall:!!ITEM_BY[q.r.type].wall,b,t:0,p:fp.p.clone()});S('foley-fabric-slide',{g:.16,rate:1.3});return false;};
const stop=()=>{if(RCLO.on)RCLO.on=0;};
const cloTick=dt=>{if(!RCLO.on&&!RCLO.k)return;RCLO.t+=dt;/* a model may still be on its way */if((RCLO.bt=(RCLO.bt||0)+dt)>.5&&RCLO.o&&RCLO.o.parent){RCLO.bt=0;const b=box(RCLO.o);if(!b.isEmpty())RCLO.b=b;}if(RCLO.on&&(!fp||fp.sit||fp.hs||fp.inRocket||flight||VIT.down||mousePanel()||objs.items.get(RCLO.key)!==RCLO.o||fp.p.angleTo(RCLO.p)*R>.35))RCLO.on=0;RCLO.k=Math.max(0,Math.min(1,RCLO.k+(RCLO.on?dt/.55:-dt/.35)));if(!RCLO.k)RCLO.o=null;};
{const c0=updateCamera,_e=V(),_c=V(),_d=V(),_m=new THREE.Matrix4(),_u=V(),_k=new THREE.Quaternion();updateCamera=function(dt){c0(dt);if(!RCLO.k||!RCLO.o||!fp||flight)return;const{o,b}=RCLO,sz=b.getSize(_s),t=Math.tan(camera.fov*Math.PI/360);
   b.getCenter(_c);const eye=o.worldToLocal(_e.copy(camera.position));let d;
   if(RCLO.wall){_d.set(0,0,Math.sign(eye.z-_c.z)||1);d=Math.max(sz.y,sz.x/camera.aspect)/2/t*1.18+sz.z/2;}
   else{_d.set(eye.x-_c.x,0,eye.z-_c.z).normalize();const a=.30*Math.sin(RCLO.t*.55);_d.applyAxisAngle(_u.set(0,1,0),a);_d.y=.16;_d.normalize();const w=Math.hypot(sz.x,sz.z)*.5;d=Math.min(Math.max(sz.y,w*2/camera.aspect)/2/t*1.10+w*.6,Math.max(.8,eye.distanceTo(_c)));}
   const E=o.localToWorld(_c.clone().addScaledVector(_d,d)),T=o.localToWorld(_c.clone()),up=T.clone().normalize();_m.lookAt(E,T,up);_k.setFromRotationMatrix(_m);const u=sm(RCLO.k);camera.position.lerp(E,u);camera.quaternion.slerp(_k,u);camera.updateMatrixWorld();};
 const f0=fpInteract;fpInteract=function(how){if(RCLO.on&&RCLO.k>.3){stop();return;}return f0(how);};
 const s0=fpStep;fpStep=function(dt,fw,st){if(RCLO.on&&(fw||st))stop();return s0(dt,fw,st);};
 const v0=vmRenderPass;vmRenderPass=function(m){if(RCLO.k>.25)return;return v0(m);};
 const t0=updateBpTip0;updateBpTip0=function(el){if(RCLO.on){el.classList.remove('on');el.innerHTML='';return;}return t0(el);};}
const look=['Look closer','',[],close];for(const id of['painting',...PNT.ids])POKE[id]=look;for(const id of['statue','hlrifle','hlriflehd'])if(ITEM_BY[id]&&!POKE[id])POKE[id]=look;
/* ================= the corner cupboard's drawer ================= the kitchen's own moving part (13zx-kitchen2): out, and shut again when you go */
const DR=new Map(),kitOf=o=>{let k=null;o.traverse(g=>{if(!k&&g.userData.kit&&g.userData.kit.t&&'drw'in g.userData.kit.t)k=g.userData.kit;});return k;};
POKE.kcounter1=[q=>DR.has(q.k)?'Close':'Open','',[],q=>{const K=kitOf(q.o);if(!K)return false;const op=!DR.has(q.k);if(op)DR.set(q.k,{K,o:q.o});else DR.delete(q.k);K.t.drw=op?1:0;useHand(q.o,q.o.localToWorld(V(0,.62,.34)),.6);S('foley-wood-slide',{g:.22,rate:op?1:1.12});if(!op)S('car-wood',{g:.16,rate:1.3,at:.2});return false;}];
const drTick=()=>{for(const[k,D]of DR)if(objs.items.get(k)!==D.o||!fp||D.o.position.distanceTo(_p.copy(fp.p).multiplyScalar(R+(fp.y||0)))>3.6){D.K.t.drw=0;DR.delete(k);}};
/* ================= stalls ================= type|style or type → food, or a gesture */
SNK={'mgstall|fruit':'fapple','mgstall|cheese':'fcheese','bgfruit|stand':'fbanana','bgfruit|canoe':'fplantain','bgfruit|bike':'fstraw','bgfruit|tiers':'fapple','bgfruit|juice':'fstraw'};
const cost=k=>Math.max(1,Math.round(itemWorth(k)*6)),nm=k=>(INV.find(x=>x[0]===k)?.[1]||k);
const buy=k=>q=>{const p=CREATIVE?0:cost(k);if(state.credits<p){toast(`Not enough credits · that costs ₵${fmt(p)}`);return false;}state.credits-=p;profile.res[k]=(profile.res[k]||0)+1;saveProfile();try{renderInv();hotSig='';renderHot();}catch(e){}useHand(q.o,q.o.localToWorld(V(0,.9,.35)),.6);S('pop-large-in',{g:.25,rate:1.3});toast(CREATIVE?`${nm(k)} · in your bag`:`${nm(k)} for ₵${fmt(p)}`,true);return false;};
for(const a in SNK){const k=SNK[a];if(!INV.some(x=>x[0]===k)){continue;}POKE[a]=[()=>CREATIVE?'Take: '+nm(k):`Buy: ${nm(k)} · ₵${fmt(cost(k))}`,'',[],buy(k)];}
const bell=[['props-shop-bell',{g:.28}]];Object.assign(POKE,{'mgstall|bread':['Smell the bread','jelly',[['foley-fabric-slide',{g:.2}]]],'mgstall|fish':['Poke the ice','knock',[['ck-clink',{g:.2,rate:1.3}]]],'mgstall|flowers':['Smell the flowers','jelly',[['foley-fabric-slide',{g:.2,rate:1.4}]]],
 bgshop:['Ring','',bell],bgticket:['Knock','knock',[['car-wood',{g:.3}],['car-wood',{g:.26,rate:1.06,at:.2}]]],xshop:['Ring','',bell],mgdiner:['Ring for service','',[['props-shop-bell',{g:.28,rate:1.25}]]],bgtrolley:['Push','bell',[['mechanical-slider-heavy',{g:.2}],['kn-impact-metal-light-001',{g:.2,rate:.7,at:.1}]]],bgballoon:['Squeeze a balloon','jelly',[['car-spring',{g:.16,rate:1.9}]]]});
}
