/* ---------- the player's rocket: its level (0-100) decides how big a new planet can be ----------
   Level 0: floating where it crashed. Level 1: a boat pushes it to shore. Then upgrades cost wood, stone and food. */
const PKEY='neon-orbit-profile',MAXLEVEL=10;
let profile=(()=>{try{const p=JSON.parse(localStorage.getItem(PKEY)||'null');if(p&&p.res){p.level=Math.min(p.level||0,MAXLEVEL);if(!DEV_CREDITS&&p.devReal!=null){p.credits=p.devReal;delete p.devReal;}return p;}}catch(e){}return{level:0,res:{wood:0,stone:0,food:0},introDone:0,savedAt:0};})();
/* the biggest planet the scanner can find (and a new world can be): 60 m at rocket level 1, 100 m at 2, 150 m at 3, 200 m at 4, then 50 m more a level */
const maxPlanet=(L=profile.level)=>L<1?20:L===1?60:L===2?100:L===3?150:200+50*(L-4);
const upCost=n=>n<=1?{wood:10,stone:0,food:0}:{wood:4+3*(n-1),stone:2+2*(n-1),food:3+3*(n-1)};
let profT=null;
function saveProfile(){profile.savedAt=Date.now();/* a stack holds at most 1 trillion */for(const k in profile.res)if(profile.res[k]>1e12)profile.res[k]=1e12;try{localStorage.setItem(PKEY,JSON.stringify(profile));}catch(e){}renderLevel();
  clearTimeout(profT);profT=setTimeout(()=>{if(cloudReady)writeChain=writeChain.then(()=>cloud.doc(`data/users/${uid}/profile`).set({p:JSON.stringify(profile),savedAt:profile.savedAt})).catch(()=>{});},2000);}
/* a one-off test gift the owner asked for (the artifact is private to them): a million birdseed, once per save. Remove before sharing */
if(!profile.giftSeed1M){profile.res.birdseed=(profile.res.birdseed||0)+1e6;profile.giftSeed1M=1;try{saveProfile();}catch(e){}}
/* level 2: the parked rocket swaps to the repaired model (once you're out of it, so the cabin view isn't disturbed) */
function rkRefit(){if(rkInside||flight){setTimeout(rkRefit,500);return;}const R0=rocketObj();if(!R0?.o)return;let old=false;R0.o.traverse(o=>{if(o.userData.mine&&o.userData.lookSig!==rkLookSig())old=true;if(o.userData.rk&&o.userData.rk!=='junk'&&o.userData.rk!==rkFixedKind())old=true;});if(old)rkLookRefit();}
function renderLevel(){if(!$('rocket').hidden)renderRocket();}
/* ---------- inside the rocket: sit behind the porthole; the ship asks for birdseed ---------- */
const FUEL_MAX=10;let rkInside=null;
function rocketObj(){const k=Object.keys(state.items).find(k=>state.items[k].type==='wreck');return k?{k,o:objs.items.get(k),rec:state.items[k]}:null;}
function enterRocketNow(){const R0=rocketObj();if(!R0?.o||!fp)return;const mdl=R0.o.getObjectByName('Hull')?.parent;if(!mdl)return toast('The rocket is still loading');
  rkInside={mdl,p:fp.p.clone(),y:fp.y,o:R0.o,tp0:!!fp.tp,out:false};fp.inRocket=1;/* you always climb in looking through your own eyes; P still gives the outside view */fp.tp=false;camera.fov=64;camera.updateProjectionMatrix();
  /* the cockpit (07b) is drawn on its own over the finished picture: the rocket itself is hidden while you're in it */
  R0.o.traverse(m=>{if(m.isMesh||m.isLine){m.userData.hidIn=m.visible;m.visible=false;}});
  document.body.classList.add('inrocket');lockPointer();mountCabin(mdl);mountScreen(mdl);mountEngine(mdl);renderCock();riArrive();if(!profile.ckSeen||profile.ckSeen<3){profile.ckSeen=(profile.ckSeen||0)+1;toast('Walk around with WASD · E sits down, climbs and opens things · click a world on the screen to fly, right click it for all of them · Esc climbs out',true);}
  try{PSND.creak(0);PSND.thunk(.1);}catch(e){}}
function exitRocket(){if(!rkInside)return;$('engPanel').hidden=true;$('rhint').hidden=true;ENG.aim=false;unmountScreen();unmountEngine();unmountCabin();rkInside.o.traverse(m=>{if(m.userData.hidIn!=null){m.visible=m.userData.hidIn;delete m.userData.hidIn;}});
  const mdl=rkInside.mdl;fp.p.copy(rkInside.p);fp.y=rkInside.y;fp.vy=0;fp.inRocket=0;fp.tp=rkInside.tp0;/* back to the view you had before climbing in */rkInside=null;camera.near=.1;camera.fov=50;camera.updateProjectionMatrix();document.body.classList.remove('inrocket');canvas.style.cursor='';$('rcock').hidden=true;canvas.focus();
  /* climbing out: the same squeeze through the broken window, the other way round */
  if(TOON.tpl&&mdl)startClimbOut(mdl);}
function startClimbOut(mdl){mdl.updateMatrixWorld(true);const W=mdl.localToWorld(GLASS_C.clone()),N=mdl.localToWorld(GLASS_C.clone().add(new V3(0,0,1))).sub(W).normalize(),U=mdl.localToWorld(new V3(0,1,0)).sub(mdl.localToWorld(new V3())).normalize();
  let spot=W.clone().addScaledVector(N,2.2).normalize();if(waterDist(spot)<.3){const s=nearestShore(spot,1);if(s)spot=s;}
  if(!TOON.av){TOON.av=newToon();avatar.add(TOON.av.root);}avatar.children.forEach(ch=>ch.visible=ch===TOON.av.root);
  const up=spot.clone(),S=spot.clone().multiplyScalar(R+Math.max(groundH(spot),-.35));fp.p.copy(spot);fp.y=null;fp.vy=0;
  const f=N.clone().addScaledVector(up,-N.dot(up));if(f.lengthSq()>1e-6)fp.f.copy(f.normalize());
  fp.dive={out:true,t:0,W,N,U,S,up,snd:{},mdl};document.body.classList.add('diving');}
/* ---------- the porthole glass: thin and faintly tinted, a spiderweb of cracks around a jagged hole you can squeeze through ---------- */
const GLASS_C=new V3(0,.56,.422),GLASS_R=.2;let GLASS_MAT=null,GLASS_HOLE=null;
function glassHole(){if(GLASS_HOLE)return GLASS_HOLE;const pts=[];const n=17;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=(i%2?.085:.135)+Math.sin(i*2.7)*.018;pts.push([Math.cos(a)*r+.01,Math.sin(a)*r-.025]);}return GLASS_HOLE=pts;}
function glassMat(){if(GLASS_MAT)return GLASS_MAT;const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),P=(u,v)=>[(u/(2*GLASS_R)+.5)*S,(.5-v/(2*GLASS_R))*S];
  x.fillStyle='rgba(185,225,238,.16)';x.fillRect(0,0,S,S);
  /* a soft diagonal sheen, like light catching the glass */
  const sh=x.createLinearGradient(0,0,S,S);sh.addColorStop(.18,'rgba(255,255,255,0)');sh.addColorStop(.3,'rgba(255,255,255,.28)');sh.addColorStop(.36,'rgba(255,255,255,.05)');sh.addColorStop(.44,'rgba(255,255,255,.18)');sh.addColorStop(.52,'rgba(255,255,255,0)');x.fillStyle=sh;x.fillRect(0,0,S,S);
  /* cracks: long radial ones running out from the hole, with web-like rings between them */
  const H=glassHole(),rays=[];for(let i=0;i<H.length;i+=1){const[hx,hy]=H[i],a=Math.atan2(hy+.025,hx-.01)+(Math.random()-.5)*.25;let px=hx,py=hy;const pts=[[px,py]];
    while(Math.hypot(px,py)<GLASS_R){const st=.02+Math.random()*.025,b=a+(Math.random()-.5)*.5;px+=Math.cos(b)*st;py+=Math.sin(b)*st;pts.push([px,py]);}rays.push(pts);}
  const line=(pts,w,col)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();pts.forEach(([u,v],k)=>{const[X,Y]=P(u,v);k?x.lineTo(X,Y):x.moveTo(X,Y);});x.stroke();};
  for(const r of rays){line(r,3.2,'rgba(40,60,70,.22)');line(r,1.3,'rgba(255,255,255,.85)');}
  for(let ring=0;ring<3;ring++)for(let i=0;i<rays.length;i++){const A=rays[i],B=rays[(i+1)%rays.length],k=2+ring*2+(i%2);if(!A[k]||!B[k]||Math.random()<.3)continue;const m=[(A[k][0]+B[k][0])/2*1.04,(A[k][1]+B[k][1])/2*1.04];line([A[k],m,B[k]],2.4,'rgba(40,60,70,.18)');line([A[k],m,B[k]],1,'rgba(255,255,255,.7)');}
  /* a frosted, crushed edge right around the hole */
  x.save();x.beginPath();H.forEach(([u,v],k)=>{const[X,Y]=P(u*1.25,v*1.25);k?x.lineTo(X,Y):x.moveTo(X,Y);});x.closePath();x.clip();for(let i=0;i<900;i++){x.fillStyle=`rgba(255,255,255,${.1+Math.random()*.35})`;const a=Math.random()*7,r=Math.random()*.2*S;x.fillRect(S/2+Math.cos(a)*r,S/2+Math.sin(a)*r,1.5,1.5);}x.restore();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  return GLASS_MAT=new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.08,metalness:.35,color:0xffffff});}
function realGlass(root){const old=root.getObjectByName('GlassCracked');const hull=root.getObjectByName('Hull');if(!old||!hull)return;old.visible=false;
  const P=hull.parent,sh=new THREE.Shape();sh.absarc(0,0,GLASS_R+.004,0,Math.PI*2,false);const hl=new THREE.Path();glassHole().forEach(([u,v],k)=>k?hl.lineTo(u,v):hl.moveTo(u,v));hl.closePath();sh.holes.push(hl);
  const geo=new THREE.ShapeGeometry(sh,64),uv=geo.attributes.uv,ps=geo.attributes.position;for(let i=0;i<uv.count;i++){uv.setX(i,ps.getX(i)/(2*GLASS_R)+.5);uv.setY(i,ps.getY(i)/(2*GLASS_R)+.5);}
  const g=new THREE.Group();g.name='GlassReal';g.position.copy(GLASS_C);const pane=new THREE.Mesh(geo,glassMat());pane.name='GlassReal';pane.renderOrder=2;g.add(pane);
  /* the broken edge catches the light */
  const e=glassHole().map(([u,v])=>new V3(u,v,0));e.push(e[0].clone());const edge=new THREE.Line(new THREE.BufferGeometry().setFromPoints(e),new THREE.LineBasicMaterial({color:0xe8f6fb,transparent:true,opacity:.9}));edge.name='GlassReal';g.add(edge);
  P.add(g);}
/* ---------- getting out: the porthole swings open, head first through it, stuck at the hips with arms flailing, then *pop*,
   a tumble and a landing. The window swings shut behind you ---------- */
function climbOutUpdate(dt){const D=fp.dive,t=(D.t+=dt),T=TOON.av,once=(k,f)=>{if(!D.snd[k]){D.snd[k]=1;try{f();}catch(e){}}};avatar.visible=true;
  const HL=1.2,basis=(yb,zb)=>{const y=yb.clone().normalize(),z=zb.clone().addScaledVector(y,-zb.dot(y)).normalize(),x=new V3().crossVectors(y,z);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));};
  const fwd=D.N.clone().addScaledVector(D.up,-D.N.dot(D.up)).normalize(),qOut=basis(D.N,D.U.clone().negate()),qStand=basis(D.up,fwd);
  if(!D.init){D.init=1;sqzPatch(T);cabinDeep(D.mdl,true);hingeTo(D.mdl,0);}
  let head,q=qOut,squeeze=1,st={speed:0,air:false,vy:0,swim:false},arms=null;const O=.45;
  if(t<O){/* a push from inside and the window swings open */head=D.W.clone().addScaledVector(D.N,-.55);st={speed:0,air:false,vy:0,swim:false};if(t>.12)once('open',()=>{hingeTo(D.mdl,WIN_OPEN);OUTSND.creak(0);});}
  else if(t<O+.35){const k=(t-O)/.35,e=k*k*(3-2*k);head=D.W.clone().addScaledVector(D.N,-.55+1.05*e);arms='ahead';once('push',()=>{OUTSND.stretch(0);OUTSND.squeak(.2,1100);});}
  else if(t<O+1.65){const k=t-O-.35;head=D.W.clone().addScaledVector(D.N,.5+.04*Math.sin(k*11)+.02*Math.sin(k*27));
    q=qOut.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),.3*Math.sin(k*8)));st={speed:1,air:false,vy:0,swim:true};
    once('stuck',()=>PSND.thunk(0));/* wriggle: a rubbery squeak on every twist, two straining grunts, then a rising squeal just before the pop */
    const w=Math.floor(k*8/Math.PI);if(k>.08&&k<.85)once('w'+w,()=>OUTSND.squeak(0,780+Math.random()*420));if(k>.15)once('g1',()=>OUTSND.grunt(0,150));if(k>.55)once('g2',()=>OUTSND.grunt(0,175));if(k>.86)once('strain',()=>OUTSND.strain(0));}
  else if(t<O+2.35){/* pop! out it shoots, tumbling once, and lands on its feet in front of the rocket */const k=(t-O-1.65)/.7,e=k*k*(3-2*k);
    const H0=D.W.clone().addScaledVector(D.N,.5),H1=D.S.clone().addScaledVector(D.up,HL);head=H0.lerp(H1,e).addScaledVector(D.up,Math.sin(Math.PI*k)*.8);
    q=qOut.clone().slerp(qStand,e).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1,0,0),Math.sin(Math.PI*k)*Math.PI*.6*(1-e)));st={speed:0,air:true,vy:2,swim:false};
    once('pop',()=>{OUTSND.pop(0);OUTSND.whistle(.04);});}
  else if(t<O+2.7){head=D.S.clone().addScaledVector(D.up,HL);q=qStand;squeeze=0;st={speed:0,air:false,vy:0,swim:false};once('land',()=>{OUTSND.boing(0);T.sqv-=3;});}
  else if(t<O+3.25){/* turn round to look back at the rocket (the window swings shut), so the camera can slip in behind your head */const k=(t-O-2.7)/.55,e=k*k*(3-2*k);squeeze=0;
    once('shut',()=>{hingeTo(D.mdl,0);PSND.latch(.25);});head=D.S.clone().addScaledVector(D.up,HL);q=qStand.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),Math.PI*e));st={speed:.35*Math.sin(Math.PI*k),air:false,vy:0,swim:false};}
  else{fp.dive=null;sqzSet(0);cabinDeep(D.mdl,false);hingeTo(D.mdl,0);document.body.classList.remove('diving');fp.f.copy(fwd).negate();lockPointer();if(fp.tpAfter!=null){fp.tp=fp.tpAfter;fp.tpAfter=null;}
    camBlendFrom(camera.position,camera.quaternion,1.1,D.S.clone().addScaledVector(D.up,1.1).addScaledVector(fp.f,6),true);return;}
  avatar.quaternion.copy(q);const yb=new V3(0,1,0).applyQuaternion(q);avatar.position.copy(head).addScaledVector(yb,-HL);sqzSet(squeeze,D.W,D.N);
  toonAnim(T,dt*(squeeze&&t<O+2?2.4:1),st);
  if(arms){for(let i=0;i<2;i++)reachHand(T,i,head.clone().addScaledVector(yb,.32).addScaledVector(new V3(1,0,0).applyQuaternion(q),i?-.06:.06),1);}
  const side=new V3().crossVectors(D.U,D.N).normalize(),fol=Math.min(1,Math.max(0,(t-O-1.65)/.8)),fe=fol*fol*(3-2*fol),
    cp=D.W.clone().addScaledVector(D.N,2.4+1.6*fe).addScaledVector(side,1.6+1.4*fe).addScaledVector(D.U,.6+.3*fe),look=D.W.clone().addScaledVector(D.N,.9).addScaledVector(D.U,-.25).lerp(D.S.clone().addScaledVector(D.up,1),fe);
  if(t>O+2.7){const k=Math.min(1,(t-O-2.7)/.55),e=k*k*(3-2*k);
    cp.lerp(D.S.clone().addScaledVector(D.up,1.75).addScaledVector(fwd,2.3).addScaledVector(side,.5),e);look.lerp(D.S.clone().addScaledVector(D.up,1.2).addScaledVector(fwd,-4),e);}
  D.cp=D.cp?D.cp.lerp(cp,Math.min(1,dt*(t>O+2.7?6:3))):camera.position.clone().lerp(cp,.15);camera.position.copy(D.cp);camera.up.copy(D.U);camera.lookAt(look);}
/* ---------- getting in: a running dive, head first through the hole in the porthole... and stuck, legs kicking, then *plop* ---------- */
function enterRocket(opt={}){const R0=rocketObj();if(!R0?.o||!fp)return;const mdl=R0.o.getObjectByName('Hull')?.parent;if(!mdl)return toast('The rocket is still loading');
  if(!TOON.tpl||fp.dive)return opt.then?opt.then():enterRocketNow();
  if(!TOON.av){TOON.av=newToon();avatar.add(TOON.av.root);}avatar.children.forEach(ch=>ch.visible=ch===TOON.av.root);
  mdl.updateMatrixWorld(true);const W=mdl.localToWorld(GLASS_C.clone()),N=mdl.localToWorld(GLASS_C.clone().add(new V3(0,0,1))).sub(W).normalize(),U=mdl.localToWorld(new V3(0,1,0)).sub(mdl.localToWorld(new V3())).normalize();
  const S=fp.p.clone().multiplyScalar(R+fp.y),up=fp.up?fp.up.clone():fp.p.clone();
  fp.dive={t:0,W,N,U,S,up,ph:0,snd:{},fast:!!opt.fast,then:opt.then,mdl};document.body.classList.add('diving');}
function diveUpdate(dt){const D=fp.dive;if(D.out)return climbOutUpdate(dt);dt*=D.fast?1.8:1;const t=(D.t+=dt),T=TOON.av,once=(k,f)=>{if(!D.snd[k]){D.snd[k]=1;try{f();}catch(e){}}};avatar.visible=true;
  const HL=1.2,basis=(yb,zb)=>{const y=yb.clone().normalize(),z=zb.clone().addScaledVector(y,-zb.dot(y)).normalize(),x=new V3().crossVectors(y,z);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));};
  const side=new V3().crossVectors(D.U,D.N).normalize();
  if(!D.init){D.init=1;sqzPatch(T);cabinDeep(D.mdl,true);
    /* where you stand to open it: just in front of the window, a little to the knob's side so the swinging pane misses you */
    let sw=D.W.clone().addScaledVector(D.N,.62).addScaledVector(side,-.14).normalize();if(waterDist(sw)<.2)sw=D.S.clone().normalize();
    D.Sw=sw.clone().multiplyScalar(R+Math.max(groundH(sw),-.35));D.upW=sw.clone();D.walk=Math.min(1.4,Math.max(.25,D.S.distanceTo(D.Sw)/2.4));}
  const toW=D.W.clone().sub(D.Sw),fwdW=toW.clone().addScaledVector(D.upW,-toW.dot(D.upW)).normalize();
  const qStand=basis(D.upW,fwdW),qDive=basis(D.N.clone().negate(),D.U.clone().negate()),A=D.walk,B=A+.95,C=B+.6,E=C+.2,F=E+1.25,G=F+.45;
  let head,q=qStand,squeeze=0,st={speed:0,air:false,vy:0,swim:false},hand=null,arms=null;
  if(t<A){/* walk up to the window */const k=t/A,e=k*k*(3-2*k);const toS=D.Sw.clone().sub(D.S),f0=toS.lengthSq()>1e-4?toS.addScaledVector(D.upW,-toS.dot(D.upW)).normalize():fwdW;
    head=D.S.clone().lerp(D.Sw,e).addScaledVector(D.upW,HL);q=basis(D.upW,f0.clone().lerp(fwdW,e*e));st={speed:A>.3?.8*Math.sin(Math.PI*k):0,air:false,vy:0,swim:false};}
  else if(t<B){/* reach up, grab the knob and pull the window open */const k=(t-A)/.95;head=D.Sw.clone().addScaledVector(D.upW,HL);
    const lean=k>.3&&k<.75?Math.sin((k-.3)/.45*Math.PI)*.18:0;q=qStand.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1,0,0),-lean));
    if(k>.3)once('open',()=>hingeTo(D.mdl,WIN_OPEN));hand={k:k<.3?k/.3:k<.7?1:Math.max(0,1-(k-.7)/.3)};}
  else if(t<C){/* the leap: a hop from the window's foot, turning head first, arms out ahead */const k=(t-B)/.6,e=k*k*(3-2*k);
    const H0=D.Sw.clone().addScaledVector(D.upW,HL),H1=D.W.clone().addScaledVector(D.N,.05);head=H0.lerp(H1,e).addScaledVector(D.upW,Math.sin(Math.PI*k)*.45);
    q=qStand.clone().slerp(qDive,Math.min(1,e*1.3));st={speed:0,air:true,vy:2,swim:false};squeeze=1;arms=Math.min(1,k*2);
    if(k<.25)T.sqv-=dt*40;once('whee',()=>PSND.whoosh(0,true));}
  else if(t<E){/* in goes the head, shoulders squashing to fit the hole */const k=(t-C)/.2;head=D.W.clone().addScaledVector(D.N,.05-.62*k);q=qDive;squeeze=1;arms=1;st={speed:0,air:true,vy:0,swim:false};}
  else if(t<F){/* stuck! the hips won't go, legs kicking out of the window */const k=t-E;squeeze=1;
    const tug=.05*Math.sin(k*9)+.03*Math.sin(k*23);head=D.W.clone().addScaledVector(D.N,-.57-tug);
    q=qDive.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),.3*Math.sin(k*7)));
    st={speed:1,air:false,vy:0,swim:false};once('thunk',()=>{PSND.thunk(0);PSND.squelch(.08,.8);});
    if(k>.25&&k<1.1)once('g'+Math.floor(k*3),()=>{PSND.squelch(0,.7+Math.random()*.5);PSND.rub(.05);});}
  else if(t<G){/* plop! the rest slides in after; the window swings shut behind */const k=(t-F)/.45,e=k*k;head=D.W.clone().addScaledVector(D.N,-.57-e*1.9);q=qDive;squeeze=1;st={speed:1,air:false,vy:0,swim:false};
    once('pop',()=>PSND.suck(0));}
  else{fp.dive=null;sqzSet(0);cabinDeep(D.mdl,false);hingeTo(D.mdl,0);document.body.classList.remove('diving');avatar.visible=false;if(D.then)D.then();else enterRocketNow();return;}
  avatar.quaternion.copy(q);const yb=new V3(0,1,0).applyQuaternion(q);avatar.position.copy(head).addScaledVector(yb,-HL);sqzSet(squeeze,D.W,D.N);
  toonAnim(T,dt*(t>E&&t<G?2.6:1),st);
  if(hand)reachHand(T,1,knobWorld(D.mdl),hand.k);
  if(arms){const xr=new V3(1,0,0).applyQuaternion(q);for(let i=0;i<2;i++)reachHand(T,i,head.clone().addScaledVector(yb,.3).addScaledVector(xr,i?-.07:.07),arms);}
  if(t>F){/* once the feet are past the frame nothing is left outside to see */const feet=avatar.position.clone().sub(D.W).dot(D.N);avatar.visible=feet>-.05;}
  /* the camera watches from outside, off to one side, far enough back to see you walk up */
  const cp=D.W.clone().addScaledVector(D.N,2.5).addScaledVector(side,2.1).addScaledVector(D.U,.75),look=D.W.clone().addScaledVector(D.N,.55).addScaledVector(D.U,-.15);
  D.cp=D.cp?D.cp.lerp(cp,Math.min(1,dt*3)):cp;camera.position.copy(D.cp);camera.up.copy(D.U);camera.lookAt(look);}
let rkDest=null;
/* ---------- the engine: a little box on the cabin floor. Inside, a round, goggled bird in a running wheel.
   The box stays shut until you feed the engine; then the hatch drops open, it eats, and it runs the rocket into space ---------- */
const ENG={g:null,box:null,hatch:null,bird:null,wheel:null,seeds:[],lines:null,cine:null,dust:[]},ENG_S=.27;/* its place on the cockpit's floor (07b, metres): left of the console, facing the chair */const ENG_P=new V3(1.28,.10,.62);
const eMat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:0},o));
const ENG_INK=new THREE.MeshBasicMaterial({color:0x14100c,side:THREE.BackSide});
/* cartoon outline: a slightly bigger black copy drawn from the inside */
function engInk(m,k=1.07){const o=new THREE.Mesh(m.geometry,ENG_INK);o.scale.setScalar(k);m.add(o);return m;}
/* the engine bird: the user's own roadrunner (blender/roadrunner: dust patches dropped, eyes redrawn clean in the texture).
   It's one mesh posed mid-stride, moved in its vertex shader: the head pitches about the neck (pecking, dozing), the legs
   scissor about the hip as it runs, the tail plumes sway, and it breathes. The same handles as the old ostrich for
   engineUpdate: U.body (lean, squash), U.head (rotation.x = head down), U.gog, U.wings (unused stand-ins), U.setLegs(ph,run).
   Model space: beak toward +x, up +y, 1 long; turned to face +z here like the old bird, 1.6 long */
var RR_S=1.5;
/* the bird is rigged (blender/roadrunner/rig_run.py): actions 'Idle' and 'Run' (one stride; its feet land on the wheel's tread and
   travel back with it, never through it), mixed by the run amount. The stride gets quicker as it speeds up, and the wheel turns
   exactly as fast as a planted foot moves (RR_TREAD: how far a foot slides back during one stride's stance, in game units) */
const RR_TREAD=.25*1.5,RR_STANCE=.42,RR_RUNG=.878;
function makeEngineBird(){const B=new THREE.Group(),body=new THREE.Group();body.position.y=.5;B.add(body);
  const inner=new THREE.Group();inner.position.y=-.5;inner.rotation.y=-Math.PI/2;inner.scale.setScalar(RR_S);body.add(inner);
  const head=new THREE.Object3D(),gog=new THREE.Object3D(),wings=[new THREE.Object3D(),new THREE.Object3D()];B.add(head,gog,...wings);
  const R2={mix:null,idle:null,run:null,headB:null,last:0,run0:0,ax:new V3(),q:new THREE.Quaternion(),stride:1};
  useModel('roadrunner',M=>{const c=SkeletonUtils.clone(M);c.traverse(o=>{if(o.isMesh){o.material=new THREE.MeshStandardMaterial({map:o.material.map,roughness:.75,metalness:0});o.frustumCulled=false;}if(o.isBone&&o.name==='Head')R2.headB=o;});
    inner.add(c);const an=M.userData.anims||[];R2.mix=new THREE.AnimationMixer(c);const A=n=>{const cl=an.find(a=>a.name===n);return cl?R2.mix.clipAction(cl):null;};
    R2.idle=A('Idle');R2.run=A('Run');R2.stride=R2.run?R2.run.getClip().duration:1;for(const a of[R2.idle,R2.run])if(a){a.play();a.setEffectiveWeight(a===R2.idle?1:0);}});
  /* run 0..1: the mix, the stride rate (1 stride in .7 s → .26 s), and the wheel's turning speed to match (B.userData.wheelW, rad/s) */
  function setLegs(ph,run){const now=performance.now()/1000,dt=R2.last?Math.min(.05,now-R2.last):0;R2.last=now;if(!R2.mix)return;
    const T=.7+(.26-.7)*Math.min(1,run),k=Math.min(1,run*4);R2.idle&&R2.idle.setEffectiveWeight(1-k);R2.run&&(R2.run.setEffectiveWeight(k),R2.run.timeScale=R2.stride/T);
    B.userData.wheelW=k>0?k*RR_TREAD/(RR_STANCE*T)/RR_RUNG:0;R2.mix.update(dt);
    /* head down (dozing, pecking): turned on top of the animation, about the axis across the bird */
    const h=head.rotation.x;if(R2.headB&&h){R2.headB.parent.updateWorldMatrix(true,false);R2.ax.set(0,0,1).transformDirection(inner.matrixWorld);const inv=new THREE.Matrix4().copy(R2.headB.parent.matrixWorld).invert();R2.ax.transformDirection(inv);
      R2.q.setFromAxisAngle(R2.ax,-h*1.1);R2.headB.quaternion.premultiply(R2.q);}}
  setLegs(0,0);B.userData={body,head,wings,legs:[],knees:[],gog,eyes:[],setLegs,wheelW:0};return B;}
function makeEngineOstrich(){/* a cartoon ostrich in 1930s rubber-hose style: thick outlines, pie-cut eyes, gloved wing tips,
   bendy noodle legs in big round shoes; small enough for the wheel */
  const B=new THREE.Group(),SP=new THREE.SphereGeometry(1,22,16),
    PLM=eMat(0x2e2622),WPL=eMat(0xfaf6ee),SKN=eMat(0xf0c3a8),BEK=eMat(0xf3a96b),SHOE=eMat(0x1fb5a8),WHT=eMat(0xffffff),BLK=eMat(0x0e0e0e),BRS=eMat(0xc9a24a,{metalness:.5,roughness:.35}),DRK=eMat(0x5a3a22);
  const sph=(mat,r,x,y,z,sx=1,sy=1,sz=1,par=B,ink=1.1)=>{const m=new THREE.Mesh(SP,mat);m.scale.set(r*sx,r*sy,r*sz);m.position.set(x,y,z);par.add(m);if(ink)engInk(m,ink);return m;};
  const glove=(par,x,y,z,sd)=>{const g=new THREE.Group();g.position.set(x,y,z);par.add(g);sph(WHT,.06,0,0,0,1,1,1.1,g,1.14);
    for(let i=0;i<3;i++)sph(WHT,.028,sd*.015,-.035+i*.035,.06,1,1,1.4,g,1.16);sph(WHT,.05,0,0,-.07,.9,.9,.7,g,1.12);return g;};
  /* pear-shaped fluffy body; white plumes at the tail */
  const body=new THREE.Group();body.position.y=.96;B.add(body);
  sph(PLM,.3,0,0,0,1.05,.85,1.2,body);
  for(const[x,y,z,r]of[[0,.16,-.34,.12],[-.1,.1,-.37,.09],[.1,.1,-.37,.09],[0,.28,-.27,.08]])sph(WPL,r,x,y,z,1,1,1,body,1.12);
  const wings=[-1,1].map(sd=>{const pv=new THREE.Group();pv.position.set(sd*.3,.06,0);body.add(pv);sph(PLM,.15,sd*.04,-.08,0,.45,.95,.9,pv);glove(pv,sd*.07,-.24,.04,sd);return pv;});
  /* neck and head */
  const neck=new THREE.Group();neck.position.set(0,.16,.24);body.add(neck);sph(WPL,.1,0,0,0,1.25,.75,1.15,neck,1.12);
  const nk=new THREE.Mesh(new THREE.CylinderGeometry(.042,.05,.48,10),SKN);nk.position.y=.24;neck.add(engInk(nk,1.18));
  const head=new THREE.Group();head.position.set(0,.53,.02);neck.add(head);
  sph(SKN,.14,0,0,0,1,1.05,1.1,head);
  for(const[x,z,r]of[[-.035,0,.026],[.035,.01,.026],[0,-.035,.024]])sph(PLM,r,x,.145,z,1,1.7,1,head,0);
  /* wide grinning beak */
  sph(BEK,.09,0,-.045,.16,1.15,.32,1.55,head);const smile=new THREE.Mesh(new THREE.TorusGeometry(.07,.008,6,16,Math.PI*.8),BLK);smile.position.set(0,-.045,.2);smile.rotation.set(Math.PI/2,0,Math.PI*1.1);head.add(smile);
  /* pie-cut eyes: tall white ovals, black pupils with a little white notch */
  const eyes=[-1,1].map(sd=>{const e=sph(WHT,.072,sd*.058,.045,.105,.85,1.35,.6,head,1.12);
    const pu=sph(BLK,.036,sd*.052,.035,.15,.8,1.35,.5,head,0);const nt=new THREE.Mesh(new THREE.CircleGeometry(.014,3,0,Math.PI*.6),WHT);nt.position.set(sd*.045,.055,.17);nt.rotation.z=.6;head.add(nt);
    for(let i=0;i<3;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(.01,.045,.01),BLK);l.position.set(sd*(.03+i*.027),.15,.12);l.rotation.z=sd*(-.55+i*.45);head.add(l);}return[e,pu];});
  /* aviator goggles: up on the forehead until it's time to run */
  const gog=new THREE.Group();head.add(gog);
  const strap=new THREE.Mesh(new THREE.TorusGeometry(.145,.02,8,32),DRK);strap.rotation.x=Math.PI/2;strap.position.y=.05;gog.add(strap);
  for(const sd of[-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(.06,.02,10,20),BRS);r.position.set(sd*.06,.05,.14);gog.add(engInk(r,1.12));
    const gl=new THREE.Mesh(new THREE.CircleGeometry(.06,20),eMat(0x7fe3e8,{transparent:true,opacity:.45,metalness:.2,roughness:.1}));gl.position.set(sd*.06,.05,.145);gog.add(gl);}
  /* rubber-hose legs: one smooth bendy tube from hip to shoe, rebuilt as the foot moves */
  const legs=[-1,1].map(sd=>{const hip=new V3(sd*.11,.86,0),mesh=new THREE.Mesh(new THREE.BufferGeometry(),SKN),ink=new THREE.Mesh(new THREE.BufferGeometry(),ENG_INK);B.add(mesh,ink);
    const shoe=new THREE.Group();B.add(shoe);sph(SHOE,.1,0,.06,.06,1.05,.75,1.6,shoe,1.12);const sole=new THREE.Mesh(new THREE.BoxGeometry(.2,.035,.36),WHT);sole.position.set(0,0,.06);shoe.add(engInk(sole,1.1));
    sph(WHT,.03,0,.13,.15,1.6,.5,1,shoe,0);
    /* blur ring: when the legs whirl too fast to see */
    const blur=new THREE.Mesh(new THREE.TorusGeometry(.3,.05,8,28),new THREE.MeshBasicMaterial({color:0xe9b89a,transparent:true,opacity:0,depthWrite:false}));blur.rotation.y=Math.PI/2;blur.position.set(sd*.13,.42,.04);B.add(blur);
    return{sd,hip,mesh,ink,shoe,blur};});
  function setLegs(ph,run){for(const L of legs){const p=ph+(L.sd>0?Math.PI:0),r=Math.min(1,run*1.4);
      const foot=new V3(L.sd*.12,.04+Math.max(0,Math.cos(p))*.3*r,.06+Math.sin(p)*.36*r);
      L.shoe.position.copy(foot);L.shoe.position.y-=.0;L.shoe.rotation.x=-Math.cos(p)*.5*r;
      const mid=L.hip.clone().lerp(foot,.5).add(new V3(0,0,.1+.08*Math.cos(p)*r)),cv=new THREE.QuadraticBezierCurve3(L.hip,mid,foot.clone().add(new V3(0,.08,.02)));
      L.mesh.geometry.dispose();L.mesh.geometry=new THREE.TubeGeometry(cv,12,.032,8,false);L.ink.geometry.dispose();L.ink.geometry=new THREE.TubeGeometry(cv,12,.044,8,false);
      L.blur.material.opacity=Math.max(0,(run-.55)/.45)*.55;L.mesh.visible=L.ink.visible=run<.9;}}
  setLegs(0,0);
  B.userData={body,head:neck,wings,legs:[],knees:[],gog,eyes,setLegs};return B;}
function makeEngine(){const g=new THREE.Group(),MET=eMat(0x3a4048,{metalness:.55,roughness:.45}),IN=eMat(0x23262c,{emissive:0x0c0d10}),RIV=eMat(0xaab3bc,{metalness:.7,roughness:.3});
  const W=2.2,H=2.1,D=1.2,z0=-.55,t=.08;
  const panel=(w,h,d,x,y,z,m=MET)=>{const p=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);p.position.set(x,y,z);g.add(p);return p;};
  panel(W,t,D,0,-t/2,z0+D/2,IN);panel(W,t,D,0,H+t/2,z0+D/2);panel(W,H,t,0,H/2,z0-t/2,IN);panel(t,H,D,-W/2-t/2,H/2,z0+D/2);panel(t,H,D,W/2+t/2,H/2,z0+D/2);
  for(const x of[-W/2-t/2,W/2+t/2])for(const y of[.15,H-.15])for(const z of[z0+.12,z0+D-.12]){const r=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),RIV);r.position.set(x+(x<0?-.04:.04),y,z);g.add(r);}
  /* a warm lamp inside so you can see it once it's open */
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),new THREE.MeshBasicMaterial({color:0xffe6a0}));lamp.position.set(0,H-.1,z0+.2);g.add(lamp);
  /* the running wheel, turning about the axis that points at you */
  const wheel=new THREE.Group();wheel.position.set(0,.95,0);g.add(wheel);const COP=eMat(0xc87a2a,{metalness:.4,roughness:.4});
  for(const z of[-.32,.32]){const rim=new THREE.Mesh(new THREE.TorusGeometry(.9,.035,8,48),COP);rim.position.z=z;wheel.add(rim);}
  for(let i=0;i<18;i++){const a=i/18*Math.PI*2,r=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.64,6),COP);r.rotation.x=Math.PI/2;r.position.set(Math.cos(a)*.9,Math.sin(a)*.9,0);wheel.add(r);}
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2,sp=new THREE.Mesh(new THREE.BoxGeometry(.9,.03,.03),COP);sp.position.set(Math.cos(a)*.45,Math.sin(a)*.45,-.32);sp.rotation.z=a;wheel.add(sp);}
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.25,12),COP);hub.rotation.x=Math.PI/2;hub.position.z=-.42;wheel.add(hub);
  /* the dish at the front, and the bird */
  const dish=new THREE.Mesh(new THREE.CylinderGeometry(.22,.15,.1,16),eMat(0x8a5a32));dish.position.set(.75,.05,.38);g.add(dish);
  const bird=makeEngineBird();bird.position.set(0,.06,0);g.add(bird);
  /* speed lines behind it while it runs */
  const lines=new THREE.Group();for(let i=0;i<4;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(.45,.025,.025),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0}));l.position.set(-.6,.35+i*.22,.1);lines.add(l);}g.add(lines);
  /* the hatch: hinged at the bottom front edge, it drops toward you */
  const hatch=new THREE.Group();hatch.position.set(0,0,z0+D+.02);g.add(hatch);
  const hp=new THREE.Mesh(new THREE.BoxGeometry(W+.18,H+.12,t),MET);hp.position.y=(H+.12)/2;hatch.add(hp);
  const cv=document.createElement('canvas');cv.width=256;cv.height=256;const x=cv.getContext('2d');x.fillStyle='#3a4048';x.fillRect(0,0,256,256);
  for(let i=-4;i<12;i++){x.fillStyle=i%2?'#f2c230':'#1a1a1a';x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32+32,0);x.lineTo(i*32-8,40);x.lineTo(i*32-40,40);x.fill();}
  x.fillStyle='#f2c230';x.font='900 44px system-ui,sans-serif';x.textAlign='center';x.fillText('ENGINE',128,120);x.font='700 26px system-ui,sans-serif';x.fillStyle='#d8dee4';x.fillText('feed me birdseed',128,170);
  x.strokeStyle='#aab3bc';x.lineWidth=6;x.strokeRect(10,52,236,190);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const face=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshStandardMaterial({map:tx,roughness:.6,metalness:.3}));face.position.set(0,(H+.12)/2,t/2+.005);hatch.add(face);
  {const lc=document.createElement('canvas');lc.width=256;lc.height=64;const lt=new THREE.CanvasTexture(lc);lt.colorSpace=THREE.SRGBColorSpace;const lm=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.375),new THREE.MeshBasicMaterial({map:lt,transparent:true,toneMapped:false}));lm.position.set(0,.32,t/2+.012);hatch.add(lm);ENG.lab=lc;ENG.labT=lt;}
  const handle=new THREE.Mesh(new THREE.TorusGeometry(.16,.035,8,16,Math.PI),RIV);handle.position.set(0,H-.15,t/2+.02);hatch.add(handle);
  g.scale.setScalar(ENG_S);bird.visible=false;
  Object.assign(ENG,{g,hatch,bird,wheel,lines,dish,seeds:[]});return g;}
function mountEngine(mdl){unmountEngine();const g=makeEngine();g.position.copy(ENG_P);setTimeout(engLabel,0);g.rotation.y=Math.atan2(RI_SEAT.x-ENG_P.x,RI_SEAT.z-ENG_P.z);
  /* a low plinth, and everything in the cockpit's flat cartoon light */
  {const p=new THREE.Mesh(new THREE.BoxGeometry(2.7,.36,1.7),eMat(0x6e4124));p.position.set(0,-.26,.05);g.add(p);engInk(p,1.03);}
  const done=new Map(),toon=()=>g.traverse(o=>{const m=o.material;if(!o.isMesh||!m||!m.isMeshStandardMaterial)return;let t=done.get(m);if(!t){t=new THREE.MeshToonMaterial({color:m.color,map:m.map,emissive:m.emissive,emissiveMap:m.emissiveMap,transparent:m.transparent,opacity:m.opacity,gradientMap:machMats().toon.gradientMap});done.set(m,t);}o.material=t;});toon();useModel('roadrunner',()=>setTimeout(toon,0));
  RI.root.add(g);}
function unmountEngine(){try{osrStop(.3);}catch(e){}if(ENG.g){ENG.g.parent?.remove(ENG.g);ENG.g=null;}ENG.cine=null;}
function engDust(){const m=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:0xe8dccb,transparent:true,opacity:.7,depthWrite:false}));m.position.set(-.15+(Math.random()-.5)*.2,.08,(Math.random()-.5)*.3);m.scale.setScalar(.05);m.userData.a=0;ENG.g.add(m);ENG.dust.push(m);}
/* ---------- the engine's own birdseed store: look at the box and press E (riUse, 07b) ---------- */
function engLabel(){/* the count, painted on the hatch */if(!ENG.lab)return;const x=ENG.lab.getContext('2d'),n=profile.engSeed||0;x.clearRect(0,0,256,64);x.fillStyle='rgba(10,14,20,.85)';x.beginPath();x.roundRect(6,4,244,56,12);x.fill();
  x.font='800 34px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=n?'#7dff9c':'#ff8a6a';x.fillText(n?`STORED: ${n}`:'EMPTY',128,34);ENG.labT.needsUpdate=true;}
function openEngine(){try{document.exitPointerLock();}catch(e){}$('engPanel').hidden=false;renderEngine();}
function closeEngine(){$('engPanel').hidden=true;canvas.focus();if(rkInside)lockPointer();}
function renderEngine(){const st=profile.engSeed||0,bag=profile.res.birdseed||0,hold=rinv().birdseed||0;
  $('engBody').innerHTML=`<p class="engNote">The bird eats <b>1 birdseed</b> each time you launch. Seed kept here is eaten first, so you don't need any in your bag.</p>
   <div class="engRow"><div class="engBox"><span class="engN">${st}</span><span>in the engine</span></div><div class="engBox"><span class="engN">${bag}</span><span>in your bag</span></div><div class="engBox"><span class="engN">${hold}</span><span>in the rocket's storage</span></div></div>
   <div class="engBtns"><button data-e="in1" ${bag||hold?'':'disabled'}>Put in 1</button><button data-e="inAll" class="go" ${bag||hold?'':'disabled'}>Put in all</button><button data-e="out1" ${st?'':'disabled'}>Take out 1</button></div>`;engLabel();}
function engMove(op){const S=rinv(),from=()=>(profile.res.birdseed||0)>0?profile.res:(S.birdseed||0)>0?S:null;
  if(op==='in1'||op==='inAll'){let n=0;do{const f=from();if(!f)break;f.birdseed--;profile.engSeed=(profile.engSeed||0)+1;n++;}while(op==='inAll');if(n){engineChirp();}}
  if(op==='out1'&&(profile.engSeed||0)>0){profile.engSeed--;profile.res.birdseed=(profile.res.birdseed||0)+1;}
  saveProfile();renderInv();renderEngine();renderCock();}
function engineChirp(d=0){try{tone(2300,3100,.05,'sine',.05,d);tone(2600,3400,.05,'sine',.05,d+.08);}catch(e){}}
/* the show: camera to the box, hatch opens, seeds, pecking, goggles down, run */
function playEngine(done,noFood){if(!ENG.g||!rkInside){done();return;}rkInside.yaw=0;RI.tr=null;
  ENG.cine={t:0,last:performance.now(),done,snd:{},noFood:!!noFood};ENG.bird.visible=true;
  const s=ENG.seeds;s.forEach(m=>ENG.g.remove(m));s.length=0;
  for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),eMat(0xe8c86a));m.scale.set(1,.7,1.3);m.visible=false;m.userData={x:.75+(Math.random()-.5)*.18,z:.38+(Math.random()-.5)*.14,d:i*.07};ENG.g.add(m);s.push(m);}}
const sst=(a,b,t)=>{const k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
function engineUpdate(){const C=ENG.cine;if(!C)return null;const now=performance.now(),dt=Math.min(.05,(now-C.last)/1000);C.last=now;C.t+=dt;const t=C.t,U=ENG.bird.userData,once=(k,f)=>{if(!C.snd[k]){C.snd[k]=1;f();}};
  /* hatch */ENG.hatch.rotation.x=1.72*sst(.7,1.4,t);once('open',()=>{try{noise(.3,900,1,.08,'bandpass');}catch(e){}});
  /* seeds pour into the dish (1.5-2.1), then get eaten one by one (2.2-3.4) */
  ENG.seeds.forEach((m,i)=>{const td=1.5+m.userData.d,fall=sst(td,td+.35,t);m.visible=!C.noFood&&t>td&&t<2.3+i*.16;m.position.set(m.userData.x,.1+(1-fall)*1.6,m.userData.z);});
  if(t>1.5&&!C.noFood)once('pour',()=>{try{noise(.6,3000,1,.05,'highpass');}catch(e){}});
  const B=ENG.bird;let face=0,lean=0,run=0;
  if(t<1.4){face=0;U.head.rotation.x=.25;}/* dozing */
  else if(t<2.1){face=.9*sst(1.4,1.8,t);U.head.rotation.x=.25*(1-sst(1.4,1.7,t));once('wake',()=>engineChirp());}
  else if(t<3.5){face=.9;const pk=Math.max(0,Math.sin((t-2.1)*Math.PI*4.3));lean=.55*pk;U.head.rotation.x=.4*pk;if(pk>.95)once('pk'+Math.floor((t-2.1)*4.3),()=>{try{noise(.05,4000,1,.06,'highpass');}catch(e){}});}
  else if(t<4.2){const k=sst(3.5,4.1,t);face=.9+(Math.PI/2-.9)*k;U.head.rotation.x=0;U.gog.rotation.x=-.75*(1-sst(3.7,4.0,t));once('gog',()=>engineChirp(.05));}
  else{face=Math.PI/2;run=sst(4.2,6.2,t);lean=0;U.gog.rotation.x=0;}
  if(t<3.7)U.gog.rotation.x=-.75;
  B.rotation.y=face;U.body.rotation.x=lean;
  /* run cycle: legs, wings, a little bounce; the wheel turns with it */
  const sp=run*60;C.ph=(C.ph||0)+sp*dt;U.setLegs(C.ph,run);
  U.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*(run>0?.5+Math.sin(C.ph*1.3)*.5:.1*Math.sin(t*2)));B.position.y=.06;
  if(run>.4&&Math.random()<run*.5)engDust();ENG.dust.forEach(d=>{d.userData.a+=dt;const k=d.userData.a/.5;d.position.x-=dt*2.2;d.position.y+=dt*.6;d.scale.setScalar(.05+.12*k);d.material.opacity=.7*(1-k);});ENG.dust=ENG.dust.filter(d=>{if(d.userData.a>=.5){ENG.g.remove(d);d.material.dispose();return false;}return true;});
  ENG.wheel.rotation.z-=(U.wheelW!=null?U.wheelW:sp*.34)*dt;ENG.lines.children.forEach((l,i)=>{l.material.opacity=run>.3?.4+.4*Math.sin(t*30+i*2):0;l.position.x=-.55-((t*6+i*.3)%1)*.5;});
  /* the run's sound (12z2): a startled honk and a scramble of claws, then footfalls on the leg cycle and the wheel spinning up;
     the engine catches a moment later, under it */
  if(t>4.2)once('run',()=>{try{osrStart();osrHonk(0);osrScramble(.08);setTimeout(()=>{try{if(ENG.cine){rengIgnite();rengSet(.62,.9);setTimeout(()=>rengStop(1),1500);}}catch(e){}},650);}catch(e){}});
  if(run>0){try{osrSet(run);const n=Math.floor(C.ph/Math.PI);if(n!==C.stepN){C.stepN=n;if(run>.12&&now-(C.stepT||0)>68){C.stepT=now;osrStep(.45+.55*run,n%2?1:-1);}}}catch(e){}}
  /* camera: from the seat to a close look at the open box, shaking as the engine spins up */
  const eye=RI.root.localToWorld(riEyeNow()),g=ENG.g;g.updateMatrixWorld(true);
  const tgt=g.localToWorld(new V3(0,.95,0)),near=g.localToWorld(new V3(-.75,1.1,3.0)),k=sst(0,.8,t);
  const pos=eye.clone().lerp(near,k),shake=run*run*.005;pos.x+=(Math.random()-.5)*shake;pos.y+=(Math.random()-.5)*shake;pos.z+=(Math.random()-.5)*shake;
  const look=RI.root.localToWorld(riEyeNow().add(new V3(0,-.35,1))).lerp(tgt,k);
  if(t>6.3){try{osrStop(.5);}catch(e){}const d=C.done;ENG.cine=null;ENG.hatch.rotation.x=0;ENG.bird.visible=false;ENG.seeds.forEach(s=>s.visible=false);ENG.lines.children.forEach(l=>l.material.opacity=0);ENG.dust.forEach(x=>ENG.g.remove(x));ENG.dust=[];ENG.bird.userData.setLegs(0,0);d();return null;}
  return{pos,look};}
$('rcOut').onclick=exitRocket;
$('engX').onclick=closeEngine;$('engBody').addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(b&&!b.disabled)engMove(b.dataset.e);});
/* ---------- the hoe: dig open ground (or a dirt floor); sometimes there's birdseed in it ---------- */
const tilled=[],TILL_LIFE=60000;
/* tilled farmland: dark, moist soil raked into neat furrows with crumbly clods, ready for seeds */
const TILL_TEX=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#3f2817';x.fillRect(0,0,256,256);
  for(let i=0;i<5000;i++){const v=40+Math.random()*40;x.fillStyle=`rgba(${v+30},${v+8},${v-12},${.25+Math.random()*.35})`;x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2,1+Math.random()*2);}
  const rows=6;for(let r=0;r<rows;r++){const y=r*256/rows,h=256/rows;const g=x.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(20,10,4,.55)');g.addColorStop(.25,'rgba(0,0,0,0)');g.addColorStop(.55,'rgba(120,80,48,.28)');g.addColorStop(.8,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,10,4,.55)');x.fillStyle=g;x.fillRect(0,y,256,h);
    for(let i=0;i<26;i++){const cx=Math.random()*256,cy=y+h*.35+Math.random()*h*.35,rr=1.5+Math.random()*3.2;x.fillStyle=`rgba(${90+Math.random()*30},${58+Math.random()*20},${34+Math.random()*12},.9)`;x.beginPath();x.ellipse(cx,cy,rr*1.3,rr,0,0,7);x.fill();x.fillStyle='rgba(20,10,4,.45)';x.beginPath();x.ellipse(cx+rr*.4,cy+rr*.5,rr*1.1,rr*.5,0,0,7);x.fill();}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;})();
function tillMesh(ci){const G=pentGrid(),cl=G.cells[ci],c=cl.c,[e1,e2]=basisAt(c),ring=cl.poly.map(p=>c.clone().lerp(p,.94).normalize());
  const hAt=d=>R+Math.max(groundH(d),-.2)+.03,P=d=>d.clone().multiplyScalar(hAt(d)),pos=[],uv=[],idx=[],uvOf=d=>{const k=d.dot(c);return[d.dot(e1)/k*R/1.1,d.dot(e2)/k*R/1.1];};
  /* the soil is raked up a little: centre and inner ring raised, edge flush with the grass */
  const pts=[c.clone().multiplyScalar(hAt(c)+.05)];const uvs=[uvOf(c)];
  for(const r of ring){const m=c.clone().lerp(r,.7).normalize();pts.push(m.clone().multiplyScalar(hAt(m)+.045));uvs.push(uvOf(m));}
  for(const r of ring){pts.push(P(r));uvs.push(uvOf(r));}
  for(const p of pts)pos.push(p.x,p.y,p.z);for(const u of uvs)uv.push(u[0],u[1]);
  const n=ring.length;for(let k=0;k<n;k++){const a=1+k,b=1+(k+1)%n,A=1+n+k,B=1+n+(k+1)%n;idx.push(0,a,b,a,A,B,a,B,b);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:TILL_TEX,roughness:.95,transparent:true,opacity:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));return m;}
function hoeDig(){aimCenter();const h=ray.intersectObject(planet,false)[0];if(!h||h.distance>4.5)return toast('Aim the hoe at the ground in front of you');const d=h.point.clone().normalize();
  if(waterDist(d)<.25)return toast('Too wet to dig here');
  for(const[id,F]of LF){if(!insideLot(F,d,0))continue;const L=lotLocal(F,d),fl=state.floors[fk(id,Math.floor(L.X/T+F.w/2),Math.floor(L.Z/T+F.h/2),0)];if(fl&&fl.style!=='dirt')return toast('Dig on open ground or a dirt floor');}
  const ci=pentAt(d);if(ci<0)return;if(tilled.some(t=>t.ci===ci&&!t.fade))return toast('Already tilled · plant a seed in it');
  hotUse('hoe');spearThrust=.35;sfx('leaf');const m=tillMesh(ci);scene.add(m);tilled.push({ci,d:pentGrid().cells[ci].c.clone(),t:Date.now(),m});
  const r=Math.random();if(r<.3){const n=r<.08?2:1;profile.res.birdseed=(profile.res.birdseed||0)+n;saveProfile();renderInv();toast(`Found ${n} birdseed! 🌻`,true);sfx('pick');}
  while(tilled.length>40){const t=tilled.shift();scene.remove(t.m);t.m.geometry.dispose();t.m.material.dispose();}}
/* a tilled cell with nothing planted in it for a minute goes back to grass (fading out); a planted one stays tilled */
function planted(ci){for(const it of Object.values(state.items)){if(it.lot||!it.p||!ITEM_BY[it.type]?.plant||it.type==='pine')continue;if(pentGrid().cells[ci].c.dot(new V3(...it.p).normalize())<Math.cos(1.2/R))continue;if(pentAt(new V3(...it.p).normalize())===ci)return true;}return false;}
let tillCheck=0;
function tillStep(){const now=Date.now();if(now-tillCheck>500){tillCheck=now;for(const t of tilled){if(t.fade)continue;if(now-t.t>TILL_LIFE){if(planted(t.ci))t.t=now;else t.fade=now;}}}
  for(let i=tilled.length-1;i>=0;i--){const t=tilled[i];if(!t.fade)continue;const k=(now-t.fade)/1500;if(k>=1){scene.remove(t.m);t.m.geometry.dispose();t.m.material.dispose();tilled.splice(i,1);}else t.m.material.opacity=1-k;}}
function renderRocket(){
  const L=profile.level,r=profile.res,c=upCost(L+1),can=c.wood<=r.wood&&c.stone<=r.stone&&c.food<=r.food,need=Object.entries(c).filter(([,v])=>v).map(([k,v])=>`${v} ${k}`).join(' · ');
  $('rkBody').innerHTML=`<p><b>Level ${L}</b> of ${MAXLEVEL} · new planets up to <b>${maxPlanet()} m</b>${L<4?' · the neon city unlocks at level 4':''}</p>${L<3?'<p>Level 3 makes your rocket taller, with a second deck and a passenger seat: room to bring someone along.</p>':''}<p>You have ${r.wood} wood, ${r.stone} stone and ${r.food} food. Chop pine trees, mine boulders and harvest crops to collect more.</p>`+
    (L>=MAXLEVEL?'<p>Your rocket is fully upgraded.</p>':L===0?`<p>Your rocket is stuck out in the water. Build a boat to push it ashore.</p><button class="go" data-r="up" ${can?'':'disabled'}>Craft a boat and push it ashore · ${need}</button>`
      :`<button class="go" data-r="up" ${can?'':'disabled'}>Upgrade to level ${L+1} · ${need}</button>`);}
function upgradeRocket(){const L=profile.level,c=upCost(L+1),r=profile.res;if(L>=MAXLEVEL||c.wood>r.wood||c.stone>r.stone||c.food>r.food)return toast('Not enough resources yet');
  r.wood-=c.wood;r.stone-=c.stone;r.food-=c.food;profile.level=L+1;if(L===0&&!profile.alienAnswer)profile.alienAsk=1;saveProfile();if(L+1===2||L+1===3)rkRefit();
  if(L===0){const w=Object.entries(state.items).find(([,x])=>x.type==='wreck');if(w){const p=new V3(...w[1].p),s=nearestShore(p,1.6);if(s){w[1].p=s.toArray();const f=p.clone().sub(s);f.addScaledVector(s,-f.dot(s)).normalize();w[1].f=f.toArray();w[1].land=1;removeObj('items',w[0]);addObj('items',w[0],w[1]);save();}}
    toast('Rocket pushed ashore · level 1',true);}
  else toast(`Rocket level ${L+1} · new planets up to ${maxPlanet()} m · choose a story world to unlock on the rocket screen`+(L+1===3?' · two decks now, room for a passenger · fly to the wreck of your old home to rescue the alien':'')+(L+1===4?' · neon city unlocked':''),true);renderRocket();}
$('rkX').onclick=()=>{$('rocket').hidden=true;canvas.focus();};
$('rkBody').addEventListener('click',e=>{if(e.target.closest('[data-r="up"]'))upgradeRocket();});
/* what a harvest gives: crops give credits and food, wild trees and boulders give wood and stone */
