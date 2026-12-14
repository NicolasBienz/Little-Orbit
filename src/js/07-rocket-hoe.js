/* ---------- the player's rocket: its level (0-100) decides how big a new planet can be ----------
   Level 0: floating where it crashed. Level 1: a boat pushes it to shore. Then upgrades cost wood, stone and food. */
const PKEY='neon-orbit-profile',MAXLEVEL=10;
let profile=(()=>{try{const p=JSON.parse(localStorage.getItem(PKEY)||'null');if(p&&p.res){p.level=Math.min(p.level||0,MAXLEVEL);return p;}}catch(e){}return{level:0,res:{wood:0,stone:0,food:0},introDone:0,savedAt:0};})();
const maxPlanet=()=>Math.min(100,20+10*Math.max(0,profile.level-1));
const upCost=n=>n<=1?{wood:10,stone:0,food:0}:{wood:4+3*(n-1),stone:2+2*(n-1),food:3+3*(n-1)};
let profT=null;
function saveProfile(){profile.savedAt=Date.now();try{localStorage.setItem(PKEY,JSON.stringify(profile));}catch(e){}renderLevel();
  clearTimeout(profT);profT=setTimeout(()=>{if(cloudReady)writeChain=writeChain.then(()=>cloud.doc(`data/users/${uid}/profile`).set({p:JSON.stringify(profile),savedAt:profile.savedAt})).catch(()=>{});},2000);}
function renderLevel(){if(!$('rocket').hidden)renderRocket();}
/* ---------- inside the rocket: sit behind the porthole; the ship asks for birdseed ---------- */
const FUEL_MAX=10;let rkInside=null;
function rocketObj(){const k=Object.keys(state.items).find(k=>state.items[k].type==='wreck');return k?{k,o:objs.items.get(k),rec:state.items[k]}:null;}
function enterRocket(){const R0=rocketObj();if(!R0?.o||!fp)return;const mdl=R0.o.getObjectByName('Hull')?.parent;if(!mdl)return toast('The rocket is still loading');
  rkInside={mdl,p:fp.p.clone(),y:fp.y,o:R0.o};fp.inRocket=1;camera.near=.01;camera.updateProjectionMatrix();
  /* from inside: hide the ink shells (they'd paint the cabin black) and the empty seat */
  R0.o.traverse(m=>{if(m.isMesh&&(m.userData.ink||m.name==='Seat'||m.name==='Cabin')){m.userData.hidIn=m.visible;m.visible=false;}});
  document.body.classList.add('inrocket');try{document.exitPointerLock();}catch(e){}rkInside.pitch=-.5;mountScreen(mdl);mountEngine(mdl);renderCock();toast('Click the screen to fly · drag to look around · P outside view · E climb out',true);
  try{tone(880,880,.12,'square',.05);tone(660,660,.12,'square',.05,.16);tone(880,880,.2,'square',.05,.32);}catch(e){}}
function exitRocket(){if(!rkInside)return;unmountScreen();unmountEngine();rkInside.o.traverse(m=>{if(m.isMesh&&m.userData.hidIn!=null){m.visible=m.userData.hidIn;delete m.userData.hidIn;}});
  fp.p.copy(rkInside.p);fp.y=rkInside.y;fp.vy=0;fp.inRocket=0;rkInside=null;camera.near=.1;camera.updateProjectionMatrix();document.body.classList.remove('inrocket');$('rcock').hidden=true;canvas.focus();}
function rocketCam(){const m=rkInside.mdl,R0=rkInside;m.updateMatrixWorld(true);
  if(ENG.cine){const c=engineUpdate();if(c){if(R0.out){R0.out=false;R0.o.traverse(o=>{if(o.isMesh&&o.userData.hidIn!=null)o.visible=false;});camera.near=.01;camera.updateProjectionMatrix();}camera.position.copy(c.pos);camera.up.copy(m.localToWorld(new V3(0,1,0)).sub(m.localToWorld(new V3(0,0,0))).normalize());camera.lookAt(c.look);return;}}
  const out=!!fp.tp;
  if(out!==R0.out){R0.out=out;R0.o.traverse(o=>{if(o.isMesh&&o.userData.hidIn!=null)o.visible=out?o.userData.hidIn:false;});camera.near=out?.1:.01;camera.updateProjectionMatrix();}
  const yw=R0.yaw||0,pt=R0.pitch||0,up=m.localToWorld(new V3(0,1,0)).sub(m.localToWorld(new V3(0,0,0))).normalize();
  if(out){/* outside: orbit the rocket */const c=m.localToWorld(new V3(0,.75,0)),off=new V3(Math.sin(yw)*5.5,2+pt*6,Math.cos(yw)*5.5),pos=m.localToWorld(off.add(new V3(0,0,0)));camera.position.copy(pos);camera.up.copy(up);camera.lookAt(c);return;}
  const eye=m.localToWorld(CK_EYE.clone()),dir=new V3(Math.sin(yw)*Math.cos(pt),Math.sin(pt),Math.cos(yw)*Math.cos(pt)),look=m.localToWorld(CK_EYE.clone().add(dir));
  camera.position.copy(eye);camera.up.copy(up);camera.lookAt(look);}
function rocketLook(dx,dy){if(!rkInside)return;const k=.004,out=!!fp.tp;rkInside.yaw=out?(rkInside.yaw||0)-dx*k:Math.max(-.55,Math.min(.55,(rkInside.yaw||0)-dx*k));rkInside.pitch=Math.max(out?-.3:-.95,Math.min(out?.6:.35,(rkInside.pitch||0)-dy*k));}
let rkDest=null;
/* ---------- the rocket's computer: a little screen under the porthole, drawn on a canvas and clicked in the world ---------- */
const CK_EYE=new V3(0,.6,.18),CK={cv:null,tex:null,g:null,scr:null,btns:[],hover:null};
function mountScreen(mdl){if(!CK.cv){CK.cv=document.createElement('canvas');CK.cv.width=800;CK.cv.height=500;CK.tex=new THREE.CanvasTexture(CK.cv);CK.tex.colorSpace=THREE.SRGBColorSpace;CK.tex.anisotropy=4;}
  unmountScreen();const g=new THREE.Group(),W=.2,H=.125;g.position.set(0,.39,.36);
  const bez=new THREE.Mesh(new THREE.BoxGeometry(W+.02,H+.02,.015),new THREE.MeshStandardMaterial({color:0x2a2f38,roughness:.5,metalness:.4}));bez.position.z=-.009;g.add(bez);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:CK.tex,toneMapped:false}));g.add(scr);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(.02,.06,.02),new THREE.MeshStandardMaterial({color:0x2a2f38}));arm.position.set(0,-.07,-.01);g.add(arm);
  /* face the seat, upright in the rocket's own frame */const z=CK_EYE.clone().sub(g.position).normalize(),y=new V3(0,1,0).addScaledVector(z,-z.y).normalize(),x=new V3().crossVectors(y,z);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
  mdl.add(g);CK.g=g;CK.scr=scr;}
function unmountScreen(){if(CK.g){CK.g.parent?.remove(CK.g);CK.g=null;CK.scr=null;}}
function renderCock(){if(!CK.cv||!rkInside)return;const x=CK.cv.getContext('2d'),W=800,H=500,S=rinv(),B=profile.res.birdseed||0,Hs=S.birdseed||0,L=profile.level,dests=['home','pip','noir'].filter(id=>id!==here()).map(id=>[id,worldName(id).toUpperCase(),WORLDS[id]?.req||1]);
  if(rkDest&&!dests.some(d=>d[0]===rkDest&&L>=d[2]))rkDest=null;const can=L>=1&&rkDest&&(B+Hs)>0;CK.btns=[];
  x.fillStyle='#06140c';x.fillRect(0,0,W,H);for(let y=0;y<H;y+=4){x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,y,W,2);}
  const G='#6dff9c',D='#2f7a4a',A='#ffd24a';x.textBaseline='middle';
  const txt=(t,X,Y,sz=26,c=G,al='left')=>{x.font=`700 ${sz}px ui-monospace,Menlo,Consolas,monospace`;x.fillStyle=c;x.textAlign=al;x.fillText(t,X,Y);};
  const btn=(id,label,X,Y,w,h,on=true,hot=false)=>{const hv=CK.hover===id&&on;x.strokeStyle=on?(hot?A:G):D;x.lineWidth=4;x.fillStyle=hv?(hot?'rgba(255,210,74,.25)':'rgba(109,255,156,.2)'):hot&&on?'rgba(255,210,74,.08)':'rgba(0,0,0,0)';
    x.fillRect(X,Y,w,h);x.strokeRect(X,Y,w,h);txt(label,X+w/2,Y+h/2,24,on?(hot?A:G):D,'center');if(on)CK.btns.push({id,X,Y,w,h});};
  txt('ROCKET OS 1.0',28,34,28);txt(`BIRDSEED  BAG ${B}  HOLD ${Hs}`,W-28,34,22,G,'right');x.fillStyle=D;x.fillRect(28,58,W-56,3);
  const msg=L<1?'ENGINE OFFLINE · REPAIR TO LEVEL 1':rkDest?'DESTINATION SET · FEED THE ENGINE':'WHERE TO? · CHOOSE A DESTINATION';txt('> '+msg+(Math.floor(Date.now()/500)%2?'_':''),28,92,24,A);
  txt('1. DESTINATION',28,140,22,D);let bx_=28;for(const[k,n,req]of dests){const ok=L>=req,lab=ok?(rkDest===k?'▶ ':'')+n:`${n} · LVL ${req}`,w=Math.min(360,Math.max(200,lab.length*14+40));btn('d:'+k,lab,bx_,160,w,58,ok,rkDest===k);bx_+=w+14;}
  txt('2. FEED THE ENGINE · 1 BIRDSEED PER TRIP',28,252,22,D);btn('feed','FEED THE ENGINE & LAUNCH',28,272,W-56,70,!!can,true);
  if(!(B+Hs))txt('NO BIRDSEED · GROW SUNFLOWERS OR DIG WITH A HOE',28,366,20,A);
  btn('repair','REPAIRS',28,400,230,62);btn('store','STORAGE',274,400,230,62);btn('out','CLIMB OUT',520,400,252,62);
  CK.tex.needsUpdate=true;}
/* clicks and hover on the screen: a ray from the mouse onto it */
function screenHit(cx,cy){if(!CK.scr)return null;ndc.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const h=ray.intersectObject(CK.scr,false)[0];if(!h||!h.uv)return null;
  const X=h.uv.x*800,Y=(1-h.uv.y)*500;return CK.btns.find(b=>X>=b.X&&X<=b.X+b.w&&Y>=b.Y&&Y<=b.Y+b.h)||{id:null};}
function screenHover(cx,cy){const b=screenHit(cx,cy),id=b?.id||null;canvas.style.cursor=id?'pointer':'';if(id!==CK.hover){CK.hover=id;renderCock();}}
function screenClick(cx,cy){const b=screenHit(cx,cy);if(!b?.id)return;const k=b.id,S=rinv();try{tone(660,880,.06,'square',.04);}catch(e){}
  if(k.startsWith('d:')){rkDest=k.slice(2);renderCock();return;}
  if(k==='feed'){if(profile.level<1||!rkDest)return;const src=(profile.res.birdseed||0)>0?profile.res:(S.birdseed||0)>0?S:null;if(!src)return toast('No birdseed');src.birdseed--;saveProfile();renderInv();
    const dest=rkDest;prepareDest(dest);playEngine(()=>startFlight(dest));return;}
  if(k==='repair'){$('rocket').hidden=false;renderRocket();return;}if(k==='store'){openRinv();return;}if(k==='out'){canvas.style.cursor='';exitRocket();}}
setInterval(()=>{if(rkInside&&!flight)renderCock();},500);
/* ---------- the engine: a little box on the cabin floor. Inside, a round, goggled bird in a running wheel.
   The box stays shut until you feed the engine; then the hatch drops open, it eats, and it runs the rocket into space ---------- */
const ENG={g:null,box:null,hatch:null,bird:null,wheel:null,seeds:[],lines:null,cine:null},ENG_S=.065,ENG_P=new V3(.21,.27,.36);
const eMat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:0},o));
const ENG_INK=new THREE.MeshBasicMaterial({color:0x14100c,side:THREE.BackSide});
/* cartoon outline: a slightly bigger black copy drawn from the inside */
function engInk(m,k=1.07){const o=new THREE.Mesh(m.geometry,ENG_INK);o.scale.setScalar(k);m.add(o);return m;}
function makeEngineBird(){/* a cartoon ostrich, small enough for the wheel: fluffy body, long legs, long bare neck, big-eyed head */
  const B=new THREE.Group(),SP=new THREE.SphereGeometry(1,20,14),
    PLM=eMat(0x3b2f2a),WPL=eMat(0xfaf6ee),SKN=eMat(0xf0c3a8),BEK=eMat(0xf3a96b),TEAL=eMat(0x1fb5a8),WHT=eMat(0xffffff),BLK=eMat(0x111111),BRS=eMat(0xc9a24a,{metalness:.5,roughness:.35}),DRK=eMat(0x5a3a22);
  const sph=(mat,r,x,y,z,sx=1,sy=1,sz=1,par=B,ink=true)=>{const m=new THREE.Mesh(SP,mat);m.scale.set(r*sx,r*sy,r*sz);m.position.set(x,y,z);par.add(m);if(ink)engInk(m);return m;};
  const cyl=(mat,r,h,par,y)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.85,h,10),mat);m.position.y=y;par.add(engInk(m,1.12));return m;};
  /* fluffy body with white plumes at the tail and on the wings */
  const body=new THREE.Group();body.position.y=.94;B.add(body);
  sph(PLM,.3,0,0,0,1.05,.82,1.25,body);
  for(const[x,y,z,r]of[[0,.14,-.36,.13],[-.09,.08,-.4,.1],[.09,.08,-.4,.1],[0,.24,-.3,.09]])sph(WPL,r,x,y,z,1,1,1,body);
  const wings=[-1,1].map(sd=>{const pv=new THREE.Group();pv.position.set(sd*.3,.06,-.02);body.add(pv);sph(PLM,.16,sd*.04,-.04,-.02,.45,.8,1.1,pv);sph(WPL,.08,sd*.05,-.12,-.16,1,1,1,pv);return pv;});
  /* the long neck bends from its base, with a ruff of feathers where it meets the body */
  const neck=new THREE.Group();neck.position.set(0,.14,.26);body.add(neck);sph(PLM,.11,0,0,0,1.2,.8,1.1,neck);
  cyl(SKN,.045,.5,neck,.25);
  const head=new THREE.Group();head.position.set(0,.54,.03);neck.add(head);
  sph(SKN,.13,0,0,0,1,.95,1.1,head);
  for(const[x,z]of[[-.03,0],[.03,.02],[0,-.04]])sph(PLM,.03,x,.13,z,1,1.6,1,head,false);/* a little fuzz on top */
  const beak=sph(BEK,.085,0,-.035,.16,1.05,.33,1.6,head);
  const eyes=[-1,1].map(sd=>{const e=sph(WHT,.065,sd*.062,.035,.1,1,1.15,.7,head);const pu=sph(BLK,.032,sd*.06,.03,.145,1,1.15,.6,head,false);
    for(let i=0;i<3;i++){const l=new THREE.Mesh(new THREE.BoxGeometry(.008,.04,.008),BLK);l.position.set(sd*(.035+i*.025),.11,.12);l.rotation.z=sd*(-.5+i*.4);head.add(l);}return[e,pu];});
  /* aviator goggles: up on the forehead until it's time to run */
  const gog=new THREE.Group();head.add(gog);
  const strap=new THREE.Mesh(new THREE.TorusGeometry(.135,.02,8,32),DRK);strap.rotation.x=Math.PI/2;strap.position.y=.04;gog.add(strap);
  for(const sd of[-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(.055,.018,10,20),BRS);r.position.set(sd*.062,.04,.13);gog.add(engInk(r,1.1));
    const gl=new THREE.Mesh(new THREE.CircleGeometry(.055,20),eMat(0x7fe3e8,{transparent:true,opacity:.45,metalness:.2,roughness:.1}));gl.position.set(sd*.062,.04,.135);gog.add(gl);}
  /* long legs with knees, ending in big sneakers */
  const knees=[],legs=[-1,1].map(sd=>{const hip=new THREE.Group();hip.position.set(sd*.12,.84,0);B.add(hip);
    sph(SKN,.07,0,-.02,0,1,1.5,1,hip);cyl(SKN,.05,.38,hip,-.19);
    const knee=new THREE.Group();knee.position.y=-.38;hip.add(knee);knees.push(knee);cyl(SKN,.034,.42,knee,-.21);
    sph(TEAL,.1,0,-.42,.06,.95,.6,1.6,knee);const sole=new THREE.Mesh(new THREE.BoxGeometry(.18,.035,.34),WHT);sole.position.set(0,-.455,.06);knee.add(sole);
    const lace=new THREE.Mesh(new THREE.BoxGeometry(.11,.02,.04),WHT);lace.position.set(0,-.37,.12);knee.add(lace);return hip;});
  B.userData={body,head:neck,wings,legs,knees,gog,eyes};return B;}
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
  const handle=new THREE.Mesh(new THREE.TorusGeometry(.16,.035,8,16,Math.PI),RIV);handle.position.set(0,H-.15,t/2+.02);hatch.add(handle);
  g.scale.setScalar(ENG_S);bird.visible=false;
  Object.assign(ENG,{g,hatch,bird,wheel,lines,dish,seeds:[]});return g;}
function mountEngine(mdl){unmountEngine();const g=makeEngine();g.position.copy(ENG_P);
  /* face the seat */const to=CK_EYE.clone().sub(ENG_P);to.y=0;g.rotation.y=Math.atan2(to.x,to.z);mdl.add(g);}
function unmountEngine(){if(ENG.g){ENG.g.parent?.remove(ENG.g);ENG.g=null;}ENG.cine=null;}
function engineChirp(d=0){try{tone(2300,3100,.05,'sine',.05,d);tone(2600,3400,.05,'sine',.05,d+.08);}catch(e){}}
/* the show: camera to the box, hatch opens, seeds, pecking, goggles down, run */
function playEngine(done){if(!ENG.g||!rkInside){done();return;}rkInside.yaw=0;
  ENG.cine={t:0,last:performance.now(),done,snd:{}};ENG.bird.visible=true;
  const s=ENG.seeds;s.forEach(m=>ENG.g.remove(m));s.length=0;
  for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),eMat(0xe8c86a));m.scale.set(1,.7,1.3);m.visible=false;m.userData={x:.75+(Math.random()-.5)*.18,z:.38+(Math.random()-.5)*.14,d:i*.07};ENG.g.add(m);s.push(m);}}
const sst=(a,b,t)=>{const k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
function engineUpdate(){const C=ENG.cine;if(!C)return null;const now=performance.now(),dt=Math.min(.05,(now-C.last)/1000);C.last=now;C.t+=dt;const t=C.t,U=ENG.bird.userData,once=(k,f)=>{if(!C.snd[k]){C.snd[k]=1;f();}};
  /* hatch */ENG.hatch.rotation.x=1.72*sst(.7,1.4,t);once('open',()=>{try{noise(.3,900,1,.08,'bandpass');}catch(e){}});
  /* seeds pour into the dish (1.5-2.1), then get eaten one by one (2.2-3.4) */
  ENG.seeds.forEach((m,i)=>{const td=1.5+m.userData.d,fall=sst(td,td+.35,t);m.visible=t>td&&t<2.3+i*.16;m.position.set(m.userData.x,.1+(1-fall)*1.6,m.userData.z);});
  if(t>1.5)once('pour',()=>{try{noise(.6,3000,1,.05,'highpass');}catch(e){}});
  const B=ENG.bird;let face=0,lean=0,run=0;
  if(t<1.4){face=0;U.head.rotation.x=.25;}/* dozing */
  else if(t<2.1){face=.9*sst(1.4,1.8,t);U.head.rotation.x=.25*(1-sst(1.4,1.7,t));once('wake',()=>engineChirp());}
  else if(t<3.5){face=.9;const pk=Math.max(0,Math.sin((t-2.1)*Math.PI*4.3));lean=.55*pk;U.head.rotation.x=.4*pk;if(pk>.95)once('pk'+Math.floor((t-2.1)*4.3),()=>{try{noise(.05,4000,1,.06,'highpass');}catch(e){}});}
  else if(t<4.2){const k=sst(3.5,4.1,t);face=.9+(Math.PI/2-.9)*k;U.head.rotation.x=0;U.gog.rotation.x=-.75*(1-sst(3.7,4.0,t));once('gog',()=>engineChirp(.05));}
  else{face=Math.PI/2;run=sst(4.2,6.2,t);lean=.28*run;U.gog.rotation.x=0;}
  if(t<3.7)U.gog.rotation.x=-.75;
  B.rotation.y=face;U.body.rotation.x=lean;
  /* run cycle: legs, wings, a little bounce; the wheel turns with it */
  const sp=run*26;C.ph=(C.ph||0)+sp*dt;const st_=Math.min(1,run*3);U.legs.forEach((h,i)=>{const ph=C.ph+(i?Math.PI:0);h.rotation.x=Math.sin(ph)*.9*st_;U.knees[i].rotation.x=(.55+.55*Math.cos(ph))*st_;});
  U.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*(run>0?.5+Math.sin(C.ph*1.3)*.5:.1*Math.sin(t*2)));B.position.y=.06+Math.abs(Math.sin(C.ph))*.06*run;
  ENG.wheel.rotation.z-=sp*dt*.34;ENG.lines.children.forEach((l,i)=>{l.material.opacity=run>.3?.4+.4*Math.sin(t*30+i*2):0;l.position.x=-.55-((t*6+i*.3)%1)*.5;});
  if(t>4.2)once('run',()=>{try{tone(700,1100,.1,'triangle',.07);tone(900,1300,.1,'triangle',.07,.14);noise(2.4,300,.8,.35,'lowpass');tone(110,480,2.3,'sawtooth',.05,.2);}catch(e){}});
  /* camera: from the seat to a close look at the open box, shaking as the engine spins up */
  const m=rkInside.mdl,eye=m.localToWorld(CK_EYE.clone()),g=ENG.g;g.updateMatrixWorld(true);
  const tgt=g.localToWorld(new V3(0,.95,0)),near=g.localToWorld(new V3(.15,1.25,4.2)),k=sst(0,.8,t);
  const pos=eye.clone().lerp(near,k),shake=run*run*.004;pos.x+=(Math.random()-.5)*shake;pos.y+=(Math.random()-.5)*shake;pos.z+=(Math.random()-.5)*shake;
  const look=m.localToWorld(CK_EYE.clone().add(new V3(0,-.35,1))).lerp(tgt,k);
  if(t>6.3){const d=C.done;ENG.cine=null;ENG.hatch.rotation.x=0;ENG.bird.visible=false;ENG.seeds.forEach(s=>s.visible=false);ENG.lines.children.forEach(l=>l.material.opacity=0);d();return null;}
  return{pos,look};}
$('rcOut').onclick=exitRocket;
/* ---------- the hoe: dig open ground (or a dirt floor); sometimes there's birdseed in it ---------- */
const tilled=[],TILL_GEO=(()=>{const g=new THREE.CircleGeometry(.3,14),P=g.attributes.position;for(let k=1;k<P.count;k++){const f=.8+Math.random()*.35;P.setXY(k,P.getX(k)*f*1.25,P.getY(k)*f*.85);}return g.rotateX(-Math.PI/2);})(),TILL_MAT=new THREE.MeshStandardMaterial({color:0x6e4a2c,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
function hoeDig(){aimCenter();const h=ray.intersectObject(planet,false)[0];if(!h||h.distance>4.5)return toast('Aim the hoe at the ground in front of you');const d=h.point.clone().normalize();
  if(waterDist(d)<.25)return toast('Too wet to dig here');
  for(const[id,F]of LF){if(!insideLot(F,d,0))continue;const L=lotLocal(F,d),fl=state.floors[fk(id,Math.floor(L.X/T+F.w/2),Math.floor(L.Z/T+F.h/2),0)];if(fl&&fl.style!=='dirt')return toast('Dig on open ground or a dirt floor');}
  const now=Date.now();if(tilled.some(t=>now-t.t<300000&&t.d.angleTo(d)*R<.75))return toast('Already dug here · try a fresh spot');
  hotUse('hoe');spearThrust=.35;sfx('leaf');const m=new THREE.Mesh(TILL_GEO,TILL_MAT);freeFrame(m,d,basisAt(d)[0],groundH(d)+.015);scene.add(m);tilled.push({d,t:now,m});
  const r=Math.random();if(r<.3){const n=r<.08?2:1;profile.res.birdseed=(profile.res.birdseed||0)+n;saveProfile();renderInv();toast(`Found ${n} birdseed! 🌻`,true);sfx('pick');}
  while(tilled.length>40){const t=tilled.shift();scene.remove(t.m);}}
function tillStep(){const now=Date.now();while(tilled.length&&now-tilled[0].t>300000){scene.remove(tilled.shift().m);}}
function renderRocket(){
  const L=profile.level,r=profile.res,c=upCost(L+1),can=c.wood<=r.wood&&c.stone<=r.stone&&c.food<=r.food,need=Object.entries(c).filter(([,v])=>v).map(([k,v])=>`${v} ${k}`).join(' · ');
  $('rkBody').innerHTML=`<p><b>Level ${L}</b> of ${MAXLEVEL} · new planets up to <b>${maxPlanet()} m</b>${L<4?' · the neon city unlocks at level 4':''}</p><p>You have ${r.wood} wood, ${r.stone} stone and ${r.food} food. Chop pine trees, mine boulders and harvest crops to collect more.</p>`+
    (L>=MAXLEVEL?'<p>Your rocket is fully upgraded.</p>':L===0?`<p>Your rocket is stuck out in the water. Build a boat to push it ashore.</p><button class="go" data-r="up" ${can?'':'disabled'}>Craft a boat and push it ashore · ${need}</button>`
      :`<button class="go" data-r="up" ${can?'':'disabled'}>Upgrade to level ${L+1} · ${need}</button>`);}
function upgradeRocket(){const L=profile.level,c=upCost(L+1),r=profile.res;if(L>=MAXLEVEL||c.wood>r.wood||c.stone>r.stone||c.food>r.food)return toast('Not enough resources yet');
  r.wood-=c.wood;r.stone-=c.stone;r.food-=c.food;profile.level=L+1;saveProfile();
  if(L===0){const w=Object.entries(state.items).find(([,x])=>x.type==='wreck');if(w){const p=new V3(...w[1].p),s=nearestShore(p,1.6);if(s){w[1].p=s.toArray();const f=p.clone().sub(s);f.addScaledVector(s,-f.dot(s)).normalize();w[1].f=f.toArray();w[1].land=1;removeObj('items',w[0]);addObj('items',w[0],w[1]);save();}}
    toast('Rocket pushed ashore · level 1',true);}
  else toast(`Rocket level ${L+1} · new planets up to ${maxPlanet()} m`+(L+1===4?' · neon city unlocked':''),true);renderRocket();}
$('rkX').onclick=()=>{$('rocket').hidden=true;canvas.focus();};
$('rkBody').addEventListener('click',e=>{if(e.target.closest('[data-r="up"]'))upgradeRocket();});
/* what a harvest gives: crops give credits and food, wild trees and boulders give wood and stone */
