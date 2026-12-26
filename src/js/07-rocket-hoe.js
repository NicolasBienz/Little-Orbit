/* ---------- the player's rocket: its level (0-100) decides how big a new planet can be ----------
   Level 0: floating where it crashed. Level 1: a boat pushes it to shore. Then upgrades cost wood, stone and food. */
const PKEY='neon-orbit-profile',MAXLEVEL=10;
let profile=(()=>{try{const p=STORE.get(PKEY);if(p&&p.res){p.level=Math.min(p.level||0,MAXLEVEL);return profReal(p);}}catch(e){}return{level:0,res:{wood:0,stone:0,food:0},introDone:0,savedAt:0};})();
if(!profile.gid){SAVEG.old=!!profile.introDone;profile.gid=Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
/* the biggest planet the scanner can find (and a new world can be): 60 m at rocket level 1, 100 m at 2, 150 m at 3, 200 m at 4, then 50 m more a level */
const maxPlanet=(L=profile.level)=>L<1?20:L===1?60:L===2?100:L===3?150:200+50*(L-4);
/* the high levels need advanced parts too (13zw, the user's wish) */const RK_PART={6:{mplate:1},7:{mplate:2,mchip:1},8:{sframe:2,mchip:2,pcell:1},9:{jetth:1,mplate:3,mchip:2},10:{fusion:1,jetth:1,cpu:1}},upCost=n=>n<=1?{wood:10,stone:0,food:0}:{wood:4+3*(n-1),stone:2+2*(n-1),food:3+3*(n-1),...RK_PART[n]};
let profT=null;
function saveProfile(){profile.savedAt=saveDate(profile.savedAt);/* a stack holds at most 1 trillion */for(const k in profile.res)if(profile.res[k]>1e12)profile.res[k]=1e12;try{STORE.set(PKEY,profile);}catch(e){}renderLevel();
  clearTimeout(profT);profT=setTimeout(profileSend,2000);}
function profileSend(){if(!cloudReady||STORE.lock)return;const at=udoc('profile'),d={p:JSON.stringify(profile),savedAt:profile.savedAt};writeChain=writeChain.then(()=>cloud.doc(at).set(d)).catch(()=>{});}
/* birdseed used to be the rocket's fuel; it's gone from the game, also from old bags and storage */
try{delete profile.res.birdseed;delete profile.res.fuel;delete profile.engSeed;delete profile.giftSeed1M;if(profile.rinv){delete profile.rinv.birdseed;delete profile.rinv.fuel;}for(const k of['hot','inv'])if(Array.isArray(profile[k]))profile[k]=profile[k].map(x=>x==='birdseed'?null:x);}catch(e){}
/* level 2: the parked rocket swaps to the repaired model (once you're out of it, so the cabin view isn't disturbed) */
function rkRefit(){if(rkInside||flight){setTimeout(rkRefit,500);return;}const R0=rocketObj();if(!R0?.o)return;let old=false;R0.o.traverse(o=>{if(o.userData.mine&&o.userData.lookSig!==rkLookSig())old=true;if(o.userData.rk&&o.userData.rk!=='junk'&&o.userData.rk!==rkFixedKind())old=true;});if(old)rkLookRefit();}
function renderLevel(){if(!$('rocket').hidden)renderRocket();}
/* ---------- inside the rocket: sit behind the porthole ---------- */
let rkInside=null;
function rocketObj(){const k=Object.keys(state.items).find(k=>state.items[k].type==='wreck');return k?{k,o:objs.items.get(k),rec:state.items[k]}:null;}
function enterRocketNow(){const R0=rocketObj();if(!R0?.o||!fp)return;const mdl=R0.o.getObjectByName('Hull')?.parent;if(!mdl)return toast('The rocket is still loading');
  rkInside={mdl,p:fp.p.clone(),y:fp.y,o:R0.o,tp0:!!fp.tp,out:false};fp.inRocket=1;/* you always climb in looking through your own eyes; P still gives the outside view */fp.tp=false;camera.fov=64;camera.updateProjectionMatrix();
  /* the cockpit (07b) is drawn on its own over the finished picture: the rocket itself is hidden while you're in it */
  R0.o.traverse(m=>{if(m.isMesh||m.isLine){m.userData.hidIn=m.visible;m.visible=false;}});
  document.body.classList.add('inrocket');lockPointer();mountCabin(mdl);mountScreen(mdl);mountEngine(mdl);renderCock();riArrive();if(!profile.ckSeen||profile.ckSeen<3){profile.ckSeen=(profile.ckSeen||0)+1;toast('Walk around with WASD · right click sits down, climbs and opens things · click a world on the screen to fly, right click it for all of them · click the window to climb out',true);}
  try{PSND.creak(0);PSND.thunk(.1);}catch(e){}}
function exitRocket(){if(!rkInside||landHeld())return;$('rhint').hidden=true;ENG.aim=false;unmountScreen();unmountEngine();unmountCabin();rkInside.o.traverse(m=>{if(m.userData.hidIn!=null){m.visible=m.userData.hidIn;delete m.userData.hidIn;}});
  const mdl=rkInside.mdl;fp.p.copy(rkInside.p);fp.y=rkInside.y;fp.vy=0;fp.inRocket=0;fp.tp=rkInside.tp0;/* back to the view you had before climbing in */rkInside=null;camera.near=.1;camera.fov=50;camera.updateProjectionMatrix();document.body.classList.remove('inrocket');canvas.style.cursor='';$('rcock').hidden=true;canvas.focus();
  /* climbing out: the same squeeze through the broken window, the other way round */
  if(TOON.tpl&&mdl)startClimbOut(mdl);}
/* o.wet: he drops into the sea right there instead of on the shore (the opening film, 13jb); o.then when he's out */
function startClimbOut(mdl,o={}){mdl.updateMatrixWorld(true);const W=mdl.localToWorld(GLASS_C.clone()),N=mdl.localToWorld(GLASS_C.clone().add(new V3(0,0,1))).sub(W).normalize(),U=mdl.localToWorld(new V3(0,1,0)).sub(mdl.localToWorld(new V3())).normalize();
  let spot=W.clone().addScaledVector(N,2.2).normalize();if(o.wet){const n=W.clone().normalize(),h=N.clone().addScaledVector(n,-N.dot(n)).normalize();spot=n.applyAxisAngle(new V3().crossVectors(n,h).normalize(),2.1/R);}else if(waterDist(spot)<.3){const s=nearestShore(spot,1);if(s)spot=s;}
  if(!TOON.av){TOON.av=newToon();avatar.add(TOON.av.root);}avatar.children.forEach(ch=>ch.visible=ch===TOON.av.root);
  const up=spot.clone(),S=spot.clone().multiplyScalar(R+(o.wet?-.55:Math.max(groundH(spot),-.35)));fp.p.copy(spot);fp.y=null;fp.vy=0;
  const f=N.clone().addScaledVector(up,-N.dot(up));if(f.lengthSq()>1e-6)fp.f.copy(f.normalize());
  fp.dive={out:true,t:0,W,N,U,S,up,snd:{},mdl,wet:!!o.wet,then:o.then};document.body.classList.add('diving');if(o.wet)document.body.classList.add('wetout');}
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
  const line=(pts,w,col)=>{if(w<2)(GLASS_HOLE.lines||(GLASS_HOLE.lines=[])).push([pts,w]);x.strokeStyle=col;x.lineWidth=w;x.beginPath();pts.forEach(([u,v],k)=>{const[X,Y]=P(u,v);k?x.lineTo(X,Y):x.moveTo(X,Y);});x.stroke();};
  for(const r of rays){line(r,3.2,'rgba(40,60,70,.22)');line(r,1.3,'rgba(255,255,255,.85)');}
  for(let ring=0;ring<3;ring++)for(let i=0;i<rays.length;i++){const A=rays[i],B=rays[(i+1)%rays.length],k=2+ring*2+(i%2);if(!A[k]||!B[k]||Math.random()<.3)continue;const m=[(A[k][0]+B[k][0])/2*1.04,(A[k][1]+B[k][1])/2*1.04];line([A[k],m,B[k]],2.4,'rgba(40,60,70,.18)');line([A[k],m,B[k]],1,'rgba(255,255,255,.7)');}
  /* a frosted, crushed edge right around the hole */
  x.save();x.beginPath();H.forEach(([u,v],k)=>{const[X,Y]=P(u*1.25,v*1.25);k?x.lineTo(X,Y):x.moveTo(X,Y);});x.closePath();x.clip();for(let i=0;i<900;i++){x.fillStyle=`rgba(255,255,255,${.1+Math.random()*.35})`;const a=Math.random()*7,r=Math.random()*.2*S;x.fillRect(S/2+Math.cos(a)*r,S/2+Math.sin(a)*r,1.5,1.5);}x.restore();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  return GLASS_MAT=new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.08,metalness:.35,color:0xffffff});}
function realGlass(root){const old=root.getObjectByName('GlassCracked');const hull=root.getObjectByName('Hull');if(!old||!hull)return;old.visible=false;
  const P=hull.parent,geo=domeGeo(GLASS_R+.004,DOME_H,glassHole(),96,10);
  const g=new THREE.Group();g.name='GlassReal';g.position.copy(GLASS_C);const pane=new THREE.Mesh(geo,glassMat());pane.name='GlassReal';pane.renderOrder=2;g.add(pane);
  /* the broken edge catches the light */
  const e=glassHole().map(([u,v])=>new V3(u,v,DOME_H*Math.sqrt(1-(u*u+v*v)/(GLASS_R*GLASS_R))+.001));e.push(e[0].clone());const edge=new THREE.Line(new THREE.BufferGeometry().setFromPoints(e),new THREE.LineBasicMaterial({color:0xe8f6fb,transparent:true,opacity:.9}));edge.name='GlassReal';g.add(edge);
  P.add(g);}
/* ---------- getting in: a running dive, head first through the hole in the porthole... and stuck, legs kicking, then *plop* ---------- */
function enterRocket(opt={}){const R0=rocketObj();if(!R0?.o||!fp)return;const mdl=R0.o.getObjectByName('Hull')?.parent;if(!mdl)return toast('The rocket is still loading');
  if(fp.dive&&!opt.then)return;/* already on his way in or out */
  if(!TOON.tpl||fp.dive)return opt.then?opt.then():enterRocketNow();
  if(!TOON.av){TOON.av=newToon();avatar.add(TOON.av.root);}avatar.children.forEach(ch=>ch.visible=ch===TOON.av.root);
  mdl.updateMatrixWorld(true);const W=mdl.localToWorld(GLASS_C.clone()),N=mdl.localToWorld(GLASS_C.clone().add(new V3(0,0,1))).sub(W).normalize(),U=mdl.localToWorld(new V3(0,1,0)).sub(mdl.localToWorld(new V3())).normalize();
  const S=fp.p.clone().multiplyScalar(R+fp.y),up=fp.up?fp.up.clone():fp.p.clone();
  fp.dive={t:0,W,N,U,S,up,ph:0,snd:{},fast:!!opt.fast,then:opt.then,mdl};document.body.classList.add('diving');}
/* how it looks, frame by frame: diveUpdate and climbOutUpdate in 12s6 */
let rkDest=null;
/* ---------- the engine: a little box on the cabin floor. Inside, a roadrunner in a running wheel.
   The box stays shut until you launch; then the hatch drops open, the bird looks round at you, gets ready, and runs the rocket into space ---------- */
const ENG={g:null,box:null,hatch:null,bird:null,wheel:null,lines:null,cine:null,dust:[]},ENG_S=.27;/* its place on the cockpit's floor (07b, metres): left of the console, facing the chair */const ENG_P=new V3(1.28,.10,.62);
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
   travel back with it, never through it), mixed by the run amount. Idle is seven seconds of standing about: he looks round at you and cocks his head
   (.7-2.2 s), flicks his tail (2.3), preens (3.7), shakes himself (5.1); U.idleAt(s) starts it from a moment. The stride gets quicker as it speeds up, and the wheel turns
   exactly as fast as a planted foot moves (RR_TREAD: how far a foot slides back during one stride's stance, in game units) */
const RR_TREAD=.365*1.5,RR_STANCE=.42,RR_RUNG=.878;
function makeEngineBird(){const B=new THREE.Group(),body=new THREE.Group();body.position.y=.5;B.add(body);
  const inner=new THREE.Group();inner.position.y=-.5;inner.rotation.y=-Math.PI/2;inner.scale.setScalar(RR_S);body.add(inner);
  const head=new THREE.Object3D(),gog=new THREE.Object3D(),wings=[new THREE.Object3D(),new THREE.Object3D()];B.add(head,gog,...wings);
  const R2={mix:null,idle:null,run:null,headB:null,last:0,run0:0,ax:new V3(),q:new THREE.Quaternion(),stride:1};
  useModel('roadrunner',M=>{const c=SkeletonUtils.clone(M);c.traverse(o=>{if(o.isMesh){o.material=new THREE.MeshStandardMaterial({map:o.material.map,roughness:.75,metalness:0});o.frustumCulled=false;}if(o.isBone&&o.name==='Head')R2.headB=o;});
    inner.add(c);const an=M.userData.anims||[];R2.mix=new THREE.AnimationMixer(c);const A=n=>{const cl=an.find(a=>a.name===n);return cl?R2.mix.clipAction(cl):null;};
    R2.idle=A('Idle');R2.run=A('Run');R2.stride=R2.run?R2.run.getClip().duration:1;for(const a of[R2.idle,R2.run])if(a){a.play();a.setEffectiveWeight(a===R2.idle?1:0);}});
  /* run 0..1: the mix, the stride rate (1 stride in .66 s → .36 s, slow enough to see his legs go), and the wheel's turning speed to match (B.userData.wheelW, rad/s) */
  let steps=0;const idleAt=s=>{if(R2.idle)R2.idle.time=s;};
  function setLegs(ph,run){const now=performance.now()/1000,dt=R2.last?Math.min(.05,now-R2.last):0;R2.last=now;if(!R2.mix)return;
    const T=.66+(.36-.66)*Math.min(1,run),k=Math.min(1,run*4);if(k>.2)steps+=dt/T*2;B.userData.steps=steps;R2.idle&&R2.idle.setEffectiveWeight(1-k);R2.run&&(R2.run.setEffectiveWeight(k),R2.run.timeScale=R2.stride/T);
    B.userData.wheelW=k>0?k*RR_TREAD/(RR_STANCE*T)/RR_RUNG:0;R2.mix.update(dt);
    /* head down (dozing, pecking): turned on top of the animation, about the axis across the bird */
    const h=head.rotation.x;if(R2.headB&&h){R2.headB.parent.updateWorldMatrix(true,false);R2.ax.set(0,0,1).transformDirection(inner.matrixWorld);const inv=new THREE.Matrix4().copy(R2.headB.parent.matrixWorld).invert();R2.ax.transformDirection(inv);
      R2.q.setFromAxisAngle(R2.ax,-h*1.1);R2.headB.quaternion.premultiply(R2.q);}}
  setLegs(0,0);B.userData={body,head,wings,legs:[],knees:[],gog,eyes:[],setLegs,idleAt,steps:0,wheelW:0};return B;}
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
/* clear glass: almost nothing of it, and two slanting glints */
function engGlass(){if(ENG.gl)return ENG.gl;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='rgba(205,236,255,.07)';x.fillRect(0,0,256,256);
  x.fillStyle='rgba(255,255,255,.30)';for(const[a,w]of[[34,26],[72,9]]){x.beginPath();x.moveTo(a+70,14);x.lineTo(a+70+w,14);x.lineTo(a+w-20,118);x.lineTo(a-20,118);x.fill();}x.fillStyle='rgba(255,255,255,.16)';x.beginPath();x.moveTo(226,150);x.lineTo(240,150);x.lineTo(196,240);x.lineTo(182,240);x.fill();
  const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;return ENG.gl=new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});}
function makeEngine(){const g=new THREE.Group(),MET=eMat(0x3a4048,{metalness:.55,roughness:.45}),IN=eMat(0x23262c,{emissive:0x0c0d10}),RIV=eMat(0xaab3bc,{metalness:.7,roughness:.3});
  const W=2.2,H=2.1,D=1.2,z0=-.55,t=.08;
  const panel=(w,h,d,x,y,z,m=MET)=>{const p=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);p.position.set(x,y,z);g.add(p);return p;};
  /* a clear glass box in a thin metal frame: the bird shows all the time (the user's wish) */
  const GL=engGlass(),pane=(w,h,x,y,z,ry,to,rx=0)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),GL);p.position.set(x,y,z);p.rotation.set(rx,ry,0);p.renderOrder=3;to.add(p);return p;},f=.07;
  panel(W+.16,t,D+.1,0,-t/2,z0+D/2,IN);pane(W,H,0,H/2,z0,0,g);pane(D,H,-W/2,H/2,z0+D/2,Math.PI/2,g);pane(D,H,W/2,H/2,z0+D/2,Math.PI/2,g);pane(W,D,0,H,z0+D/2,0,g,-Math.PI/2);
  for(const x of[-W/2,W/2]){panel(f,H,f,x,H/2,z0);panel(f,H,f,x,H/2,z0+D-f/2);panel(f,f,D,x,H,z0+D/2);panel(f,f,D,x,f/2,z0+D/2);}for(const z of[z0,z0+D-f/2]){panel(W+f,f,f,0,H,z);panel(W+f,f,f,0,f/2,z);}
  for(const x of[-W/2,W/2])for(const z of[z0,z0+D-f/2]){const r=new THREE.Mesh(new THREE.SphereGeometry(.062,10,8),RIV);r.position.set(x,H,z);g.add(r);}
  /* a warm lamp inside so you can see it once it's open */
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),new THREE.MeshBasicMaterial({color:0xffe6a0}));lamp.position.set(0,H-.1,z0+.2);g.add(lamp);
  /* the running wheel, turning about the axis that points at you */
  const wheel=new THREE.Group();wheel.position.set(0,.95,0);g.add(wheel);/* cool steel, so his orange legs stand out against it */const COP=eMat(0x6f93ad,{metalness:.4,roughness:.4});
  for(const z of[-.32,.32]){const rim=new THREE.Mesh(new THREE.TorusGeometry(.9,.035,8,48),COP);rim.position.z=z;wheel.add(rim);}
  for(let i=0;i<18;i++){const a=i/18*Math.PI*2,r=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.64,6),COP);r.rotation.x=Math.PI/2;r.position.set(Math.cos(a)*.9,Math.sin(a)*.9,0);wheel.add(r);}
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2,sp=new THREE.Mesh(new THREE.BoxGeometry(.9,.03,.03),COP);sp.position.set(Math.cos(a)*.45,Math.sin(a)*.45,-.32);sp.rotation.z=a;wheel.add(sp);}
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.25,12),COP);hub.rotation.x=Math.PI/2;hub.position.z=-.42;wheel.add(hub);
  const bird=makeEngineBird();bird.position.set(0,.06,0);g.add(bird);
  /* speed lines behind it while it runs */
  const lines=new THREE.Group();for(let i=0;i<4;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(.45,.025,.025),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0}));l.position.set(-.6,.35+i*.22,.1);lines.add(l);}g.add(lines);
  /* the hatch: hinged at the bottom front edge, it drops toward you */
  const hatch=new THREE.Group();hatch.position.set(0,0,z0+D+.02);g.add(hatch);
  pane(W-.06,H-.06,0,H/2,0,0,hatch);for(const[w,h,x,y]of[[W+.02,.09,0,.045],[W+.02,.09,0,H-.045],[.09,H,-W/2+.035,H/2],[.09,H,W/2-.035,H/2]]){const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,.06),MET);q.position.set(x,y,0);hatch.add(q);}
  {const lc=document.createElement('canvas');lc.width=512;lc.height=128;const lt=new THREE.CanvasTexture(lc);lt.colorSpace=THREE.SRGBColorSpace;const lm=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.375),new THREE.MeshBasicMaterial({map:lt,transparent:true,toneMapped:false}));lm.position.set(0,.25,.045);hatch.add(lm);ENG.lab=lc;ENG.labT=lt;}
  const handle=new THREE.Mesh(new THREE.TorusGeometry(.16,.035,8,16,Math.PI),RIV);handle.position.set(0,H-.17,.04);hatch.add(handle);
  g.scale.setScalar(ENG_S);bird.rotation.y=1.15;
  Object.assign(ENG,{g,hatch,bird,wheel,lines});return g;}
function mountEngine(mdl){unmountEngine();const g=makeEngine();g.position.copy(ENG_P);setTimeout(engLabel,0);g.rotation.y=Math.atan2(RI_SEAT.x-ENG_P.x,RI_SEAT.z-ENG_P.z);
  /* a low plinth, and everything in the cockpit's flat cartoon light */
  {const p=new THREE.Mesh(new THREE.BoxGeometry(2.7,.36,1.7),eMat(0x6e4124));p.position.set(0,-.26,.05);g.add(p);engInk(p,1.03);}
  const done=new Map(),toon=()=>g.traverse(o=>{const m=o.material;if(!o.isMesh||!m||!m.isMeshStandardMaterial)return;let t=done.get(m);if(!t){t=new THREE.MeshToonMaterial({color:m.color,map:m.map,emissive:m.emissive,emissiveMap:m.emissiveMap,transparent:m.transparent,opacity:m.opacity,gradientMap:machMats().toon.gradientMap});done.set(m,t);}o.material=t;});toon();useModel('roadrunner',()=>setTimeout(toon,0));
  RI.root.add(g);}
function unmountEngine(){try{osrStop(.3);}catch(e){}if(ENG.g){ENG.g.parent?.remove(ENG.g);ENG.g=null;}ENG.cine=null;ENG.pet=null;}
function engDust(){const m=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:0xe8dccb,transparent:true,opacity:.7,depthWrite:false}));m.position.set(-.15+(Math.random()-.5)*.2,.08,(Math.random()-.5)*.3);m.scale.setScalar(.05);m.userData.a=0;ENG.g.add(m);ENG.dust.push(m);}
/* ---------- the engine: knock on it (E) and the bird pops her head out to say hello ---------- */
function engLabel(){/* the only words on it */if(!ENG.lab)return;const x=ENG.lab.getContext('2d');x.clearRect(0,0,512,128);x.fillStyle='#f2c230';x.strokeStyle='#14110c';x.lineWidth=9;x.beginPath();x.roundRect(24,14,464,100,22);x.fill();x.stroke();
  x.font='700 62px Fredoka,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#14110c';x.fillText('1 birdpower',256,68);ENG.labT.needsUpdate=true;}
function engPet(){if(!ENG.g||ENG.cine||ENG.pet)return;ENG.pet={t:0,last:performance.now(),s:{}};try{sample('impact-light-soft',{rate:1.3,g:.6});sample('impact-light-soft',{at:.16,rate:1.4,g:.6});}catch(e){}}
/* you see him all the time through the glass: he stands about, and runs for as long as the rocket is out in space */
function engLive(){if(!ENG.g||ENG.cine)return;const now=performance.now(),dt=Math.min(.05,(now-(ENG.lt||now))/1000),U=ENG.bird.userData,want=RI.fixed?0:.75;ENG.lt=now;ENG.lr=(ENG.lr||0)+(want-(ENG.lr||0))*Math.min(1,dt*2);const r=ENG.lr<.02?0:ENG.lr;ENG.lp=(ENG.lp||0)+r*60*dt;
  if(r||!ENG.pet)ENG.bird.rotation.y=1.15+(Math.PI/2-1.15)*Math.min(1,r*3);U.setLegs(ENG.lp,r);ENG.wheel.rotation.z-=(U.wheelW||0)*dt;}
function engPetTick(){engLive();const P=ENG.pet;if(!P)return;if(!ENG.g||!RI.fixed){ENG.pet=null;if(ENG.hatch)ENG.hatch.rotation.x=0;return;}const now=performance.now(),dt=Math.min(.05,(now-P.last)/1000);P.last=now;P.t+=dt;const t=P.t,U=ENG.bird.userData,B=ENG.bird,once=(k,f)=>{if(!P.s[k]){P.s[k]=1;f();}};
  ENG.hatch.rotation.x=1.72*sst(.35,.8,t)*(1-sst(2.7,3.1,t));if(t>.8)once('a',()=>engineChirp());if(t>1.5)once('b',()=>{engineChirp();engineChirp(.18);});
  B.rotation.y=1.15-.75*sst(.5,.9,t)*(1-sst(2.7,3.1,t));B.position.y=.06+.16*Math.abs(Math.sin(Math.max(0,t-1.4)*9))*(t<2.4?1:0);U.head.rotation.x=.25*(1-sst(.7,1,t))-.2*Math.sin(Math.max(0,t-1.4)*18)*(t<2.4?1:0);U.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*(t>1.4&&t<2.4?.5+Math.sin(t*34)*.5:.05));
  if(t>3.2){ENG.pet=null;ENG.hatch.rotation.x=0;B.rotation.y=1.15;B.position.y=.06;U.head.rotation.x=0;}}
function engineChirp(d=0){try{tone(2300,3100,.05,'sine',.05,d);tone(2600,3400,.05,'sine',.05,d+.08);}catch(e){}}
/* the show: camera to the box, the hatch drops; the roadrunner is standing in his wheel, looks round at you, cocks his head, flicks his tail, ducks... and runs */
function playEngine(done){if(!ENG.g||!rkInside){done();return;}ENG.pet=null;rkInside.yaw=0;RI.tr=null;ENG.lr=0;ENG.cine={t:0,last:performance.now(),done,snd:{}};ENG.bird.visible=true;ENG.bird.userData.idleAt(6.6);}
const sst=(a,b,t)=>{const k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
const ENG_RUN=3.75,ENG_END=6.1;/* seconds: when he sets off, when it's over */
function engineUpdate(){const C=ENG.cine;if(!C)return null;const now=performance.now(),dt=Math.min(.05,(now-C.last)/1000);C.last=now;C.t+=dt;const t=C.t,U=ENG.bird.userData,once=(k,f)=>{if(!C.snd[k]){C.snd[k]=1;f();}};
  /* hatch */ENG.hatch.rotation.x=1.72*sst(.7,1.3,t);if(t>.7)once('open',()=>{try{PSND.creak(0);sample('impact-medium-soft',{at:.52,rate:.8,g:.6});}catch(e){}});
  const B=ENG.bird,run=sst(ENG_RUN,ENG_RUN+1.7,t),duck=sst(ENG_RUN-.42,ENG_RUN-.12,t)*(1-sst(ENG_RUN-.04,ENG_RUN+.16,t)),go=sst(ENG_RUN,ENG_RUN+.16,t)*(1-sst(ENG_RUN+.2,ENG_RUN+.7,t));
  if(t>1.35)once('look',()=>U.idleAt(.55));if(t>1.62)once('chirp',()=>engineChirp());if(t>2.35)once('chirp2',()=>{engineChirp();engineChirp(.16);});
  /* standing three quarters on, he turns square to the wheel as he gets ready; ducks low, leans in, off */
  B.rotation.y=1.15+(Math.PI/2-1.15)*sst(ENG_RUN-.6,ENG_RUN-.1,t);U.head.rotation.x=0;U.body.rotation.x=-.10*duck+.16*go;U.body.scale.set(1+.05*duck,1-.16*duck+.05*go,1+.05*duck);U.gog.rotation.x=0;
  const sp=run*60;C.ph=(C.ph||0)+sp*dt;U.setLegs(C.ph,run);
  U.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*(run>0?.5+Math.sin(C.ph*1.3)*.5:.1*Math.sin(t*2)));B.position.y=.06;
  if(run>.4&&Math.random()<run*.5)engDust();ENG.dust.forEach(d=>{d.userData.a+=dt;const k=d.userData.a/.5;d.position.x-=dt*2.2;d.position.y+=dt*.6;d.scale.setScalar(.05+.12*k);d.material.opacity=.7*(1-k);});ENG.dust=ENG.dust.filter(d=>{if(d.userData.a>=.5){ENG.g.remove(d);d.material.dispose();return false;}return true;});
  ENG.wheel.rotation.z-=(U.wheelW||0)*dt;ENG.lines.children.forEach((l,i)=>{l.material.opacity=run>.3?.4+.4*Math.sin(t*30+i*2):0;l.position.x=-.55-((t*6+i*.3)%1)*.5;});
  /* the run's sound (12z2): a startled honk and a scramble of claws, then a footfall each time a foot really lands, the wheel spinning up;
     the engine catches a moment later, under it */
  if(t>ENG_RUN)once('run',()=>{try{osrStart();osrHonk(0);osrScramble(.08);setTimeout(()=>{try{if(ENG.cine){rengIgnite();rengSet(.62,.9);setTimeout(()=>rengStop(1),1500);}}catch(e){}},650);}catch(e){}});
  if(run>0){try{osrSet(run);const n=Math.floor(U.steps||0);if(n!==C.stepN){C.stepN=n;if(run>.12)osrStep(.45+.55*run,n%2?1:-1);}}catch(e){}}
  /* camera: from the seat to a close look at the open box, shaking as the engine spins up */
  const eye=RI.root.localToWorld(riEyeNow()),g=ENG.g;g.updateMatrixWorld(true);
  const tgt=g.localToWorld(new V3(.02,.72,0)),near=g.localToWorld(new V3(-.30,.92,2.12)),k=sst(0,.8,t);
  const pos=eye.clone().lerp(near,k),shake=SET.shake===false?0:run*run*.004;pos.x+=(Math.random()-.5)*shake;pos.y+=(Math.random()-.5)*shake;pos.z+=(Math.random()-.5)*shake;
  const look=RI.root.localToWorld(riEyeNow().add(new V3(0,-.35,1))).lerp(tgt,k);
  if(t>ENG_END){try{osrStop(.5);}catch(e){}const d=C.done;ENG.cine=null;ENG.hatch.rotation.x=0;ENG.bird.rotation.y=1.15;U.body.scale.set(1,1,1);ENG.lines.children.forEach(l=>l.material.opacity=0);ENG.dust.forEach(x=>ENG.g.remove(x));ENG.dust=[];d();return null;}
  return{pos,look};}
$('rcOut').onclick=exitRocket;

/* ---------- the hoe: dig open ground (or a dirt floor); now and then an apple tree's seeds turn up ---------- */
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
  const r=Math.random();if(r<.16){profile.res.appleseed=(profile.res.appleseed||0)+1;saveProfile();renderInv();toast('Found apple tree seeds! 🌱',true);sfx('pick');}
  while(tilled.length>40){const t=tilled.shift();scene.remove(t.m);t.m.geometry.dispose();t.m.material.dispose();}}
/* a tilled cell with nothing planted in it for a minute goes back to grass (fading out); a planted one stays tilled */
function planted(ci){for(const it of Object.values(state.items)){if(it.lot||!it.p||!ITEM_BY[it.type]?.plant||it.type==='pine'||it.type==='gtree')continue;if(pentGrid().cells[ci].c.dot(new V3(...it.p).normalize())<Math.cos(1.2/R))continue;if(pentAt(new V3(...it.p).normalize())===ci)return true;}return false;}
let tillCheck=0;
function tillStep(){const now=Date.now();if(now-tillCheck>500){tillCheck=now;for(const t of tilled){if(t.fade)continue;if(now-t.t>TILL_LIFE){if(planted(t.ci))t.t=now;else t.fade=now;}}}
  for(let i=tilled.length-1;i>=0;i--){const t=tilled[i];if(!t.fade)continue;const k=(now-t.fade)/1500;if(k>=1){scene.remove(t.m);t.m.geometry.dispose();t.m.material.dispose();tilled.splice(i,1);}else t.m.material.opacity=1-k;}}
/* one big button and what it costs, no words about it (the user's rule); the numbers you're short of are red */
function renderRocket(){const L=profile.level,r=profile.res;if(L>=MAXLEVEL){$('rkBody').innerHTML=`<button class="go" disabled>Level ${L}</button>`;return;}
  const C=Object.entries(upCost(L+1)).filter(([,v])=>v),can=have(upCost(L+1));
  $('rkBody').innerHTML=`<button class="go" data-r="up" ${can?'':'disabled'}>Upgrade to level ${L+1}</button><div class="rkCost">${C.map(([k,v])=>{const h=r[k]||0;return`<span class="${h>=v?'':'no'}" title="${esc(RESN[k]||k)}"><i>${ICON[k]||''}</i><b>${stackTxt(h)} / ${v}</b><small>${esc(RESN[k]||k)}</small></span>`;}).join('')}</div>`;}
function upgradeRocket(){if(CIN.on||UP.on||flight)return;const L=profile.level,c=upCost(L+1),r=profile.res;if(L>=MAXLEVEL||!have(c))return toast('Not enough resources yet');
  needPay(c);profile.level=L+1;if(L===0&&!profile.alienAnswer)profile.alienAsk=1;saveProfile();let msg;
  if(L===0){const w=Object.entries(state.items).find(([,x])=>x.type==='wreck');if(w){const p=new V3(...w[1].p),s=nearestShore(p,1.6);if(s){if(rkInside&&typeof upWatch==='function'){const q=rkInside;exitRocketQuiet();fp.p.copy(q.p);fp.y=q.y;fp.tp=q.tp0;UP.was=q;}
      w[1].p=s.toArray();const f=p.clone().sub(s);f.addScaledVector(s,-f.dot(s));if(f.lengthSq()>1e-8)w[1].f=f.normalize().toArray();/* already ashore: it keeps facing the way it did */delete w[1].float;w[1].land=1;removeObj('items',w[0]);addObj('items',w[0],w[1]);save();}}
    msg=['Rocket pushed ashore · level 1',true];}
  else msg=[`Rocket level ${L+1} · new planets up to ${maxPlanet()} m · choose a story world to unlock on the rocket screen`+(L+1===3?' · two decks now, room for a passenger · fly to the wreck of your old home to rescue the alien':'')+(L+1===4?' · neon city unlocked':''),true];
  renderRocket();/* paid for and saved: now the alien helper shows how it's done (13q) */upWatch(L,msg);}
$('rkX').onclick=()=>{$('rocket').hidden=true;canvas.focus();riLock();};
/* a panel opened inside the rocket is closed: the mouse looks round the cabin again */
function riLock(){if(fp&&fp.inRocket&&!flight&&!mousePanel())try{lockPointer();}catch(e){}}
$('rkBody').addEventListener('click',e=>{if(e.target.closest('[data-r="up"]'))upgradeRocket();});
/* what a harvest gives: crops give credits and food, wild trees and boulders give wood and stone */
