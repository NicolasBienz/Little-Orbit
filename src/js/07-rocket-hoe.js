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
  rkInside={mdl,p:fp.p.clone(),y:fp.y,o:R0.o,tp0:!!fp.tp};fp.inRocket=1;/* you always climb in looking through your own eyes; P still gives the outside view */fp.tp=false;camera.near=.01;camera.updateProjectionMatrix();
  /* the metal cabin below replaces the model's own interior: keep only the porthole */
  R0.o.traverse(m=>{if((m.isMesh||m.isLine)&&m.name!=='GlassCracked'&&m.name!=='MetalRim'&&m.name!=='GlassReal'){m.userData.hidIn=m.visible;m.visible=false;}});
  document.body.classList.add('inrocket');lockPointer();rkInside.pitch=-.45;mountScreen(mdl);mountEngine(mdl);mountCabin(mdl);rkInside.yaw=-.22;renderCock();toast('Look around with the mouse · aim the dot at a screen button and click · P outside view · E climb out'+(CAB.two?' · Space climb the ladder':''),true);
  try{PSND.creak(0);PSND.thunk(.1);}catch(e){}}
function exitRocket(){if(!rkInside)return;$('engPanel').hidden=true;$('rhint').hidden=true;ENG.aim=false;unmountScreen();unmountEngine();unmountCabin();rkInside.o.traverse(m=>{if(m.isMesh&&m.userData.hidIn!=null){m.visible=m.userData.hidIn;delete m.userData.hidIn;}});
  const mdl=rkInside.mdl;fp.p.copy(rkInside.p);fp.y=rkInside.y;fp.vy=0;fp.inRocket=0;fp.tp=rkInside.tp0;/* back to the view you had before climbing in */rkInside=null;camera.near=.1;camera.updateProjectionMatrix();document.body.classList.remove('inrocket');$('rcock').hidden=true;canvas.focus();
  /* climbing out: the same squeeze through the broken window, the other way round */
  if(TOON.tpl&&mdl)startClimbOut(mdl);}
function startClimbOut(mdl){mdl.updateMatrixWorld(true);const W=mdl.localToWorld(GLASS_C.clone()),N=mdl.localToWorld(GLASS_C.clone().add(new V3(0,0,1))).sub(W).normalize(),U=mdl.localToWorld(new V3(0,1,0)).sub(mdl.localToWorld(new V3())).normalize();
  let spot=W.clone().addScaledVector(N,2.2).normalize();if(waterDist(spot)<.3){const s=nearestShore(spot,1);if(s)spot=s;}
  if(!TOON.av){TOON.av=newToon();avatar.add(TOON.av.root);}avatar.children.forEach(ch=>ch.visible=ch===TOON.av.root);
  const up=spot.clone(),S=spot.clone().multiplyScalar(R+Math.max(groundH(spot),-.35));fp.p.copy(spot);fp.y=null;fp.vy=0;
  const f=N.clone().addScaledVector(up,-N.dot(up));if(f.lengthSq()>1e-6)fp.f.copy(f.normalize());
  fp.dive={out:true,t:0,W,N,U,S,up,snd:{},mdl};document.body.classList.add('diving');}
function rocketCam(){const m=rkInside.mdl,R0=rkInside;m.updateMatrixWorld(true);
  if(ENG.cine){const c=engineUpdate();if(c){if(R0.out){R0.out=false;R0.o.traverse(o=>{if(o.isMesh&&o.userData.hidIn!=null)o.visible=false;});camera.near=.01;camera.updateProjectionMatrix();}camera.position.copy(c.pos);camera.up.copy(m.localToWorld(new V3(0,1,0)).sub(m.localToWorld(new V3(0,0,0))).normalize());camera.lookAt(c.look);return;}}
  const out=!!fp.tp;cabinUpdate(m);
  if(out!==R0.out){R0.out=out;R0.o.traverse(o=>{if(o.isMesh&&o.userData.hidIn!=null)o.visible=out?o.userData.hidIn:false;});camera.near=out?.1:.01;camera.updateProjectionMatrix();}
  const yw=R0.yaw||0,pt=R0.pitch||0,up=m.localToWorld(new V3(0,1,0)).sub(m.localToWorld(new V3(0,0,0))).normalize();
  if(out){/* outside: orbit the rocket */const c=m.localToWorld(new V3(0,.75,0)),off=new V3(Math.sin(yw)*5.5,2+pt*6,Math.cos(yw)*5.5),pos=m.localToWorld(off.add(new V3(0,0,0)));camera.position.copy(pos);camera.up.copy(up);camera.lookAt(c);return;}
  if(document.pointerLockElement===canvas&&!ENG.cine&&!CAB.deck&&!CAB.climb)screenHover(innerWidth/2,innerHeight/2);
  {const on=engAimed();if(on!==ENG.aim){ENG.aim=on;$('rhint').hidden=!on;}}
  const cl=rkClimbLook(),yw2=cl?cl.yaw:yw,pt2=cl?cl.pt:pt,E=rkEyeNow(),eye=m.localToWorld(E.clone()),dir=new V3(Math.sin(yw2)*Math.cos(pt2),Math.sin(pt2),Math.cos(yw2)*Math.cos(pt2)),look=m.localToWorld(E.clone().add(dir));
  camera.position.copy(eye);camera.up.copy(up);camera.lookAt(look);}
function rocketLook(dx,dy){if(!rkInside)return;const k=.004,out=!!fp.tp;const sens=.0028*(SET.sens||100)/100;rkInside.yaw=out?(rkInside.yaw||0)-dx*k:Math.max(-2.5,Math.min(2.5,(rkInside.yaw||0)-dx*sens));rkInside.pitch=Math.max(out?-.3:-1.3,Math.min(out?.6:1.2,(rkInside.pitch||0)-dy*(out?k:sens)));}
/* ---------- the cabin from the inside: dented, riveted steel, scorched and rusted after the crash ---------- */
const CAB={g:null,fx:[],t:0,last:0,sparks:null,steam:[],gauges:[],lampM:null},CAB_C=new V3(0,0,.18),CAB_R=.37,CAB_Y0=.12,CAB_Y1=1.0;
/* the cabin lights live in the scene all the time (switching lights on and off makes every material rebuild); they're only bright while you're inside */
const cabLight=new THREE.PointLight(0xffdcae,0,1.6,2),cabRed=new THREE.PointLight(0xff2a1a,0,1.4,2),cabUp=new THREE.PointLight(0xfff0d8,0,1.8,2);scene.add(cabLight,cabRed,cabUp);
function cabCanvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c;}
const cRnd=(a,b)=>a+Math.random()*(b-a);
/* the wall plates: drawn twice from the same random seed-free layout, once in colour and once as a height map for the bump */
function cabWallTex(fixed){const W=2048,H=640,cols=10,rows=3,plates=[],scr=[],rust=[],burns=[],dents=[],tape=[];
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)plates.push({x:i*W/cols,y:j*H/rows,w:W/cols,h:H/rows,g:cRnd(-14,14)});
  if(!fixed)for(let i=0;i<140;i++)scr.push([cRnd(0,W),cRnd(0,H),cRnd(-.6,.6),cRnd(10,90)]);
  if(!fixed)for(let i=0;i<26;i++)rust.push([cRnd(0,W),cRnd(0,H*.8),cRnd(30,140),cRnd(3,9)]);
  if(!fixed)for(let i=0;i<7;i++)burns.push([cRnd(0,W),cRnd(0,H),cRnd(60,170)]);
  if(!fixed)for(let i=0;i<12;i++)dents.push([cRnd(0,W),cRnd(0,H),cRnd(18,55)]);
  if(!fixed)tape.push([W*.12,H*.55],[W*.63,H*.3],[W*.86,H*.7]);
  const hole=[W*.555,H*.5];/* where the torn panel was ripped open */
  const draw=(x,bump)=>{
    for(const p of plates){const g=bump?128:120+p.g;x.fillStyle=bump?'#808080':`rgb(${g},${g+4},${g+10})`;x.fillRect(p.x,p.y,p.w,p.h);
      if(!bump){const gr=x.createLinearGradient(p.x,p.y,p.x+p.w,p.y+p.h);gr.addColorStop(0,'rgba(255,255,255,.07)');gr.addColorStop(1,'rgba(0,0,0,.12)');x.fillStyle=gr;x.fillRect(p.x,p.y,p.w,p.h);}
      /* seams: a dark groove with a bright lip */x.strokeStyle=bump?'#202020':'#2a2d31';x.lineWidth=6;x.strokeRect(p.x+3,p.y+3,p.w-6,p.h-6);x.strokeStyle=bump?'#d0d0d0':'rgba(220,228,236,.35)';x.lineWidth=2;x.strokeRect(p.x+8,p.y+8,p.w-16,p.h-16);
      /* rivets along the edges */for(let k=0;k<7;k++)for(const[rx,ry]of[[p.x+16+k*(p.w-32)/6,p.y+18],[p.x+16+k*(p.w-32)/6,p.y+p.h-18]]){x.fillStyle=bump?'#f0f0f0':'#8b939b';x.beginPath();x.arc(rx,ry,5,0,7);x.fill();if(!bump){x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.arc(rx-1.5,ry-1.5,2,0,7);x.fill();}}}
    for(const[sx,sy,a,l]of scr){x.strokeStyle=bump?'#6a6a6a':`rgba(210,220,230,${cRnd(.12,.35)})`;x.lineWidth=cRnd(.6,1.8);x.beginPath();x.moveTo(sx,sy);x.lineTo(sx+Math.cos(a)*l,sy+Math.sin(a)*l);x.stroke();}
    for(const[dx,dy,r]of dents){const gr=x.createRadialGradient(dx-r*.3,dy-r*.3,1,dx,dy,r);if(bump){gr.addColorStop(0,'#3a3a3a');gr.addColorStop(1,'rgba(128,128,128,0)');}else{gr.addColorStop(0,'rgba(0,0,0,.28)');gr.addColorStop(.6,'rgba(255,255,255,.08)');gr.addColorStop(1,'rgba(0,0,0,0)');}x.fillStyle=gr;x.beginPath();x.arc(dx,dy,r,0,7);x.fill();}
    if(!bump){for(const[rx,ry,l,w]of rust){const gr=x.createLinearGradient(rx,ry,rx,ry+l);gr.addColorStop(0,'rgba(140,62,20,.75)');gr.addColorStop(1,'rgba(140,62,20,0)');x.fillStyle=gr;x.fillRect(rx-w/2,ry,w,l);x.fillStyle='rgba(120,50,15,.6)';x.beginPath();x.arc(rx,ry,w*.9,0,7);x.fill();}
      for(const[bx,by,r]of burns){const gr=x.createRadialGradient(bx,by,2,bx,by,r);gr.addColorStop(0,'rgba(10,8,6,.85)');gr.addColorStop(.5,'rgba(30,22,14,.5)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.beginPath();x.arc(bx,by,r,0,7);x.fill();}
      for(const[tx,ty]of tape){x.save();x.translate(tx,ty);for(const a of[.7,-.7]){x.rotate(a);x.fillStyle='rgba(176,178,170,.92)';x.fillRect(-60,-11,120,22);x.strokeStyle='rgba(90,90,85,.5)';x.lineWidth=1;for(let k=-56;k<60;k+=6){x.beginPath();x.moveTo(k,-11);x.lineTo(k,11);x.stroke();}x.rotate(-a);}x.restore();}}
    /* the torn hole: dark, with a jagged bright edge */
    if(!fixed){x.beginPath();for(let k=0;k<=24;k++){const a=k/24*Math.PI*2,r=58+((k*37)%11)*4;x.lineTo(hole[0]+Math.cos(a)*r*1.4,hole[1]+Math.sin(a)*r);}x.closePath();x.fillStyle=bump?'#000':'#0b0b0c';x.fill();x.strokeStyle=bump?'#fff':'#b9c2ca';x.lineWidth=3;x.stroke();}};
  const col=cabCanvas(W,H,x=>draw(x,false)),bmp=cabCanvas(W,H,x=>draw(x,true));
  const t1=new THREE.CanvasTexture(col),t2=new THREE.CanvasTexture(bmp);t1.colorSpace=THREE.SRGBColorSpace;t1.anisotropy=t2.anisotropy=4;return{map:t1,bump:t2,hole:hole[0]/W};}
function cabPlateTex(){/* diamond tread plate for the floor */const c=cabCanvas(256,256,(x,W,H)=>{x.fillStyle='#5d6268';x.fillRect(0,0,W,H);
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.save();x.translate(i*32+(j%2)*16+8,j*32+16);x.rotate(j%2?.8:-.8);x.fillStyle='#868d94';x.fillRect(-10,-3,20,6);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(-10,2,20,2);x.restore();}
    for(let i=0;i<40;i++){x.fillStyle=`rgba(0,0,0,${cRnd(.05,.2)})`;x.beginPath();x.arc(cRnd(0,W),cRnd(0,H),cRnd(4,24),0,7);x.fill();}});
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);t.colorSpace=THREE.SRGBColorSpace;return t;}
function cabGaugeTex(n,fixed){return new THREE.CanvasTexture(cabCanvas(128,128,(x)=>{x.fillStyle='#e9e3d2';x.beginPath();x.arc(64,64,60,0,7);x.fill();x.strokeStyle='#222';x.lineWidth=3;
    for(let i=0;i<=10;i++){const a=Math.PI*.75+i/10*Math.PI*1.5;x.beginPath();x.moveTo(64+Math.cos(a)*48,64+Math.sin(a)*48);x.lineTo(64+Math.cos(a)*56,64+Math.sin(a)*56);x.stroke();}
    x.fillStyle='#b32';x.beginPath();x.arc(64,64,52,Math.PI*1.95,Math.PI*2.25);x.lineTo(64,64);x.fill();x.fillStyle='#222';x.font='bold 16px monospace';x.textAlign='center';x.fillText(['FUEL','PSI','TEMP'][n],64,96);
    /* cracked glass */if(!fixed){x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=1.2;const cx=cRnd(40,88),cy=cRnd(40,80);for(let k=0;k<7;k++){const a=cRnd(0,7);x.beginPath();x.moveTo(cx,cy);let px=cx,py=cy;for(let s=0;s<3;s++){px+=Math.cos(a+cRnd(-.4,.4))*cRnd(10,22);py+=Math.sin(a+cRnd(-.4,.4))*cRnd(10,22);x.lineTo(px,py);}x.stroke();}}}));}
function mountCabin(mdl){unmountCabin();const g=new THREE.Group();g.position.copy(CAB_C);const two=rkTwo(mdl)||rkTopKind()==='big';/* two decks come with level 3, whichever shell it wears */CAB.two=two;CAB.deck=0;
  /* from level 2 on the ship has been repaired: clean plates, a whole pipe, no torn panel, no loose cables, no warning light */
  const fixed=rkFixedKind()!=='patched';CAB.fixed=fixed;
  const T=fixed?(CAB.texF||(CAB.texF=cabWallTex(true))):(CAB.tex||(CAB.tex=cabWallTex(false))),MET=new THREE.MeshStandardMaterial({map:T.map,bumpMap:T.bump,bumpScale:2.2,metalness:.45,roughness:.55,side:THREE.BackSide}),
    STEEL=new THREE.MeshStandardMaterial({color:0x7d858d,metalness:.6,roughness:.4}),DARK=new THREE.MeshStandardMaterial({color:0x2c3035,metalness:.5,roughness:.6}),RUST=fixed?STEEL:new THREE.MeshStandardMaterial({color:0x7a4426,metalness:.2,roughness:.9});
  /* the curved wall, open at the front where the porthole is */
  const H=(two?RK_UP_Y0:CAB_Y1)-CAB_Y0,win=.86,front=Math.PI/2;/* three's cylinder: theta 0 points at +z... measured from +z toward +x */
  const band=(y0,y1,t0,tl)=>{const geo=new THREE.CylinderGeometry(CAB_R,CAB_R,y1-y0,48,4,true,t0,tl);const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++){uv.setX(i,(t0+uv.getX(i)*tl)/(Math.PI*2));uv.setY(i,((y0-CAB_Y0)+uv.getY(i)*(y1-y0))/H);}
    const m=new THREE.Mesh(geo,MET);m.position.y=(y0+y1)/2;g.add(m);return m;};
  band(CAB_Y0,.2,0,Math.PI*2);band(.2,.93,win,Math.PI*2-2*win);band(.93,two?RK_UP_Y0:CAB_Y1,0,Math.PI*2);
  /* a flat bulkhead in front, with a round bolted frame around the porthole */
  {const PZ=.41-CAB_C.z,sh=new THREE.Shape();sh.moveTo(-.31,.2);sh.lineTo(.31,.2);sh.lineTo(.31,.935);sh.lineTo(-.31,.935);sh.closePath();const hl=new THREE.Path();hl.absarc(0,.56,.2,0,Math.PI*2,true);sh.holes.push(hl);
    const geo=new THREE.ShapeGeometry(sh,48),uv=geo.attributes.uv,ps=geo.attributes.position;for(let i=0;i<uv.count;i++){uv.setX(i,.45+ps.getX(i)/(2*Math.PI*CAB_R));uv.setY(i,(ps.getY(i)-CAB_Y0)/H);}
    const bh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:T.map,bumpMap:T.bump,bumpScale:2.2,metalness:.45,roughness:.55,side:THREE.DoubleSide}));bh.position.z=PZ;g.add(bh);
    const fr=new THREE.Mesh(new THREE.TorusGeometry(.205,.014,10,48),STEEL);fr.position.set(0,.56,PZ-.006);g.add(fr);
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2,b=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.01,6),STEEL);b.rotation.x=Math.PI/2;b.position.set(Math.cos(a)*.232,.56+Math.sin(a)*.232,PZ-.006);g.add(b);}}
  /* domed ceiling with a hatch, and a tread-plate floor */
  if(two)cabUpperDeck(g,STEEL,RUST);else{
  const dome=new THREE.Mesh(new THREE.SphereGeometry(CAB_R,40,12,0,Math.PI*2,0,Math.PI/2),MET);dome.scale.y=.35;dome.position.y=CAB_Y1;g.add(dome);
  const hatch=new THREE.Mesh(new THREE.TorusGeometry(.1,.012,8,32),STEEL);hatch.rotation.x=Math.PI/2;hatch.position.y=CAB_Y1+.115;g.add(hatch);
  const wheelH=new THREE.Mesh(new THREE.TorusGeometry(.05,.006,6,24),RUST);wheelH.rotation.x=Math.PI/2;wheelH.position.y=CAB_Y1+.11;g.add(wheelH);}
  const floor=new THREE.Mesh(new THREE.CircleGeometry(CAB_R,40),new THREE.MeshStandardMaterial({map:cabPlateTex(),metalness:.5,roughness:.6}));floor.rotation.x=-Math.PI/2;floor.position.y=CAB_Y0+.002;g.add(floor);
  /* ribs and stringers */
  for(const y of[.2,.93]){const r=new THREE.Mesh(new THREE.TorusGeometry(CAB_R-.006,.01,6,64),STEEL);r.rotation.x=Math.PI/2;r.position.y=y;g.add(r);}
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2+.31;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<win+.05)continue;const b=new THREE.Mesh(new THREE.BoxGeometry(.022,H,.014),STEEL);b.position.set(Math.sin(a)*(CAB_R-.008),CAB_Y0+H/2,Math.cos(a)*(CAB_R-.008));b.rotation.y=a;g.add(b);}
  /* the torn panel: a jagged flap of wall peeled inward from the hole */
  if(!fixed){const a=T.hole*Math.PI*2,sh=new THREE.Shape();sh.moveTo(0,0);[[.12,.01],[.14,.05],[.11,.09],[.13,.13],[.06,.16],[.02,.12],[-.01,.06]].forEach(([u,v])=>sh.lineTo(u,v));sh.closePath();
    const flap=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshStandardMaterial({color:0x8a9299,metalness:.55,roughness:.5,side:THREE.DoubleSide}));
    const pv=new THREE.Group();pv.position.set(Math.sin(a)*(CAB_R-.01),.6,Math.cos(a)*(CAB_R-.01));pv.rotation.y=a+Math.PI;pv.add(flap);flap.position.x=-.05;flap.rotation.x=-.9;flap.rotation.z=.25;g.add(pv);
    /* wires spilling out of it */
    for(const[c,dx]of[[0xd23a2a,-.02],[0xe3c22a,.01],[0x2a6ad2,.03]]){const p0=new V3(Math.sin(a)*(CAB_R+.01)+dx,.6,Math.cos(a)*(CAB_R+.01)),p1=new V3(Math.sin(a)*(CAB_R-.12)+dx,.42,Math.cos(a)*(CAB_R-.12)),p2=new V3(Math.sin(a)*(CAB_R-.16)+dx*2,.3,Math.cos(a)*(CAB_R-.15));
      const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p0,p1,p2),14,.006,6,false),new THREE.MeshStandardMaterial({color:c,roughness:.5}));g.add(t);}}
  /* cables torn loose from the ceiling, one sparking at its cut end */
  CAB.sparks=null;if(!fixed){const cut=[];for(const[c,ang,len]of[[0x1a1a1a,2.4,.42],[0xc83a24,2.55,.36],[0xe0b020,2.75,.5]]){const top=new V3(Math.sin(ang)*.22,CAB_Y1+.06,Math.cos(ang)*.22),end=new V3(Math.sin(ang)*.15,CAB_Y1-len,Math.cos(ang)*.15);
    const mid=top.clone().lerp(end,.5).add(new V3(.04,0,.03));const cv=new THREE.QuadraticBezierCurve3(top,mid,end);g.add(new THREE.Mesh(new THREE.TubeGeometry(cv,16,.008,6,false),new THREE.MeshStandardMaterial({color:c,roughness:.55})));
    const cu=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.02,5),new THREE.MeshStandardMaterial({color:0xd08a4a,metalness:.8,roughness:.3}));cu.position.copy(end).add(new V3(0,-.012,0));g.add(cu);cut.push(end);}
  const spk=new THREE.Group();for(let i=0;i<10;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.004,5,4),new THREE.MeshBasicMaterial({color:0xfff2a0}));s.visible=false;s.userData={v:new V3(),a:9};spk.add(s);}g.add(spk);CAB.sparks={grp:spk,at:cut[2].clone().add(new V3(0,-.02,0)),next:0};}
  /* a pipe along the back wall, cracked and hissing */
  {const a0=Math.PI*.78,a1=Math.PI*1.22,pts=[];for(let k=0;k<=12;k++){const a=a0+(a1-a0)*k/12;pts.push(new V3(Math.sin(a)*(CAB_R-.035),.84,Math.cos(a)*(CAB_R-.035)));}
    const half=k=>new THREE.CatmullRomCurve3(fixed?pts:k?pts.slice(7):pts.slice(0,6));for(const k of(fixed?[0]:[0,1])){const p=new THREE.Mesh(new THREE.TubeGeometry(half(k),16,.018,10,false),RUST);g.add(p);}
    for(const k of[0,12]){const cl=new THREE.Mesh(new THREE.TorusGeometry(.024,.006,6,12),STEEL);cl.position.copy(pts[k]);cl.lookAt(pts[k===0?1:11].clone().add(CAB_C));g.add(cl);}
    CAB.steamAt=fixed?null:pts[6].clone();}
  /* the gauge cluster on the left wall: cracked glass, needles twitching */
  {const a=-Math.PI*.66,pn=new THREE.Group();pn.position.set(Math.sin(a)*(CAB_R-.02),.62,Math.cos(a)*(CAB_R-.02));pn.rotation.y=a+Math.PI;g.add(pn);
    const back=new THREE.Mesh(new THREE.BoxGeometry(.2,.09,.012),DARK);pn.add(back);CAB.gauges=[];
    for(let i=0;i<3;i++){const rim=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.012,20),STEEL);rim.rotation.x=Math.PI/2;rim.position.set(-.065+i*.065,0,.008);pn.add(rim);
      const face=new THREE.Mesh(new THREE.CircleGeometry(.025,24),new THREE.MeshBasicMaterial({map:cabGaugeTex(i,fixed)}));face.position.set(-.065+i*.065,0,.0145);pn.add(face);
      const nd=new THREE.Group();nd.position.set(-.065+i*.065,0,.016);const n=new THREE.Mesh(new THREE.BoxGeometry(.002,.02,.001),new THREE.MeshBasicMaterial({color:0xc01818}));n.position.y=.009;nd.add(n);pn.add(nd);CAB.gauges.push({nd,base:fixed?[1.2,.4,-.3][i]:[-2.1,.2,1.7][i],jit:fixed?[.02,.05,.03][i]:[.06,.5,.15][i]});}}
  /* a red warning lamp in a little cage */
  {const a=-Math.PI*.7,lp=new THREE.Group();lp.position.set(Math.sin(a)*(CAB_R-.03),.9,Math.cos(a)*(CAB_R-.03));g.add(lp);
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.022,14,10),new THREE.MeshStandardMaterial(fixed?{color:0x0a4012,emissive:0x30ff70,emissiveIntensity:1}:{color:0x550a06,emissive:0xff2010,emissiveIntensity:1}));lp.add(bulb);CAB.lampM=bulb.material;
    for(let i=0;i<4;i++){const w=new THREE.Mesh(new THREE.TorusGeometry(.026,.002,4,16,Math.PI),STEEL);w.rotation.y=i*Math.PI/4;lp.add(w);}CAB.lampAt=lp.position.clone();}
  /* a few bolts and a bent plate on the floor */
  if(!fixed)for(let i=0;i<6;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.006,6),STEEL);const a=cRnd(Math.PI*.6,Math.PI*1.6),r=cRnd(.12,.3);b.position.set(Math.sin(a)*r,CAB_Y0+.004,Math.cos(a)*r);b.rotation.set(cRnd(0,.3),cRnd(0,3),0);g.add(b);}
  if(!fixed){const pl=new THREE.Mesh(new THREE.BoxGeometry(.12,.004,.08),RUST);pl.position.set(-.18,CAB_Y0+.02,-.05);pl.rotation.set(.3,.6,.15);g.add(pl);}
  g.traverse(o=>{if(o.isMesh)o.raycast=()=>{};});/* never in the way of the screen's buttons */
    /* you, sitting behind the porthole: only shown when the camera is outside, so your face peers out of the window */
  if(TOON.tpl){const me=newToon();me.root.scale.setScalar(.38);me.root.position.set(0,CAB_Y0-.02,-.02);g.add(me.root);me.root.visible=false;CAB.me=me;}
  mdl.add(g);CAB.g=g;CAB.last=performance.now();cabLight.intensity=.55;cabRed.intensity=0;cabUp.intensity=two?.45:0;}
/* ---------- the level 3 rocket's second deck: a clean new cabin above the old one, a ladder up through a round hatch,
   and a passenger seat behind its own porthole (RK_UP_Y). Space climbs up or down (rkClimb) ---------- */
function cabUpperDeck(g,STEEL,RUST){const Y0=RK_UP_Y0,Y1=RK_UP_CEIL,H=Y1-Y0,PZ=.41-CAB_C.z,LX=RK_LAD.x,LZ=RK_LAD.z,HR=.105,win=.86;
  const T=CAB.upTex||(CAB.upTex=cabUpTex()),WALL=new THREE.MeshStandardMaterial({map:T,metalness:.35,roughness:.5,side:THREE.BackSide}),
    PLATE=new THREE.MeshStandardMaterial({map:cabPlateTex(),metalness:.5,roughness:.6}),BRASS=new THREE.MeshStandardMaterial({color:0xc49a3a,metalness:.7,roughness:.35});
  const band=(y0,y1,t0,tl)=>{const geo=new THREE.CylinderGeometry(CAB_R,CAB_R,y1-y0,48,2,true,t0,tl),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++){uv.setX(i,(t0+uv.getX(i)*tl)/(Math.PI*2)*3);uv.setY(i,((y0-Y0)+uv.getY(i)*(y1-y0))/H);}
    const m=new THREE.Mesh(geo,WALL);m.position.y=(y0+y1)/2;g.add(m);};
  band(Y0,Y0+.08,0,Math.PI*2);band(Y0+.08,Y1-.03,win,Math.PI*2-2*win);band(Y1-.03,Y1,0,Math.PI*2);
  /* front bulkhead round the upper porthole */
  {const sh=new THREE.Shape();sh.moveTo(-.31,Y0+.08);sh.lineTo(.31,Y0+.08);sh.lineTo(.31,Y1-.025);sh.lineTo(-.31,Y1-.025);sh.closePath();const hl=new THREE.Path();hl.absarc(0,RK_UP_Y,.2,0,Math.PI*2,true);sh.holes.push(hl);
    const geo=new THREE.ShapeGeometry(sh,48),uv=geo.attributes.uv,ps=geo.attributes.position;for(let i=0;i<uv.count;i++){uv.setX(i,1.35+ps.getX(i)/(2*Math.PI*CAB_R)*3);uv.setY(i,(ps.getY(i)-Y0)/H);}
    const bh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:T,metalness:.35,roughness:.5,side:THREE.DoubleSide}));bh.position.z=PZ;g.add(bh);
    const fr=new THREE.Mesh(new THREE.TorusGeometry(.205,.016,10,48),BRASS);fr.position.set(0,RK_UP_Y,PZ-.006);g.add(fr);
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2,b=new THREE.Mesh(new THREE.SphereGeometry(.009,8,6),BRASS);b.position.set(Math.cos(a)*.235,RK_UP_Y+Math.sin(a)*.235,PZ-.006);g.add(b);}}
  /* dome ceiling with a lamp */
  const dome=new THREE.Mesh(new THREE.SphereGeometry(CAB_R,40,12,0,Math.PI*2,0,Math.PI/2),WALL);dome.scale.y=.3;dome.position.y=Y1;g.add(dome);
  {const lamp=new THREE.Mesh(new THREE.SphereGeometry(.045,16,10,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0xfff3d6,emissive:0xffe6b0,emissiveIntensity:1}));lamp.rotation.x=Math.PI;lamp.position.set(0,Y1+.1,.05);g.add(lamp);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.046,.006,6,24),BRASS);ring.rotation.x=Math.PI/2;ring.position.copy(lamp.position);g.add(ring);}
  /* the deck between the two floors: tread plate on top, steel underneath, a round hole for the ladder */
  {const sh=new THREE.Shape();sh.absarc(0,0,CAB_R,0,Math.PI*2,false);const hl=new THREE.Path();hl.absarc(LX,-LZ,HR,0,Math.PI*2,true);sh.holes.push(hl);
    const top=new THREE.Mesh(new THREE.ShapeGeometry(sh,48),PLATE);top.rotation.x=-Math.PI/2;top.position.y=Y0+.002;g.add(top);
    const bot=new THREE.Mesh(new THREE.ShapeGeometry(sh,48),new THREE.MeshStandardMaterial({color:0x5b6168,metalness:.5,roughness:.6,side:THREE.BackSide}));bot.rotation.x=-Math.PI/2;bot.position.y=Y0-.1;g.add(bot);
    const well=new THREE.Mesh(new THREE.CylinderGeometry(HR,HR,.1,32,1,true),new THREE.MeshStandardMaterial({color:0x4a5056,metalness:.5,roughness:.6,side:THREE.DoubleSide}));well.position.set(LX,Y0-.05,LZ);g.add(well);
    for(const y of[Y0+.004,Y0-.1]){const r=new THREE.Mesh(new THREE.TorusGeometry(HR+.006,.01,8,32),y>Y0?BRASS:STEEL);r.rotation.x=Math.PI/2;r.position.set(LX,y,LZ);g.add(r);}
    /* the hatch lid, swung open against the wall */
    const lid=new THREE.Group();lid.position.set(LX,Y0+.01,LZ-HR);const disc=new THREE.Mesh(new THREE.CylinderGeometry(HR+.01,HR+.01,.016,32),STEEL);disc.position.set(0,HR+.01,0);disc.rotation.x=Math.PI/2;lid.add(disc);
    const wh=new THREE.Mesh(new THREE.TorusGeometry(.05,.007,6,24),RUST);wh.position.set(0,HR+.01,.012);lid.add(wh);lid.rotation.x=-.18;g.add(lid);}
  /* ribs and stringers, a little cleaner than downstairs */
  for(const y of[Y0+.08,Y1-.03]){const r=new THREE.Mesh(new THREE.TorusGeometry(CAB_R-.006,.01,6,64),STEEL);r.rotation.x=Math.PI/2;r.position.y=y;g.add(r);}
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2+.31;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<win+.05)continue;const b=new THREE.Mesh(new THREE.BoxGeometry(.022,H,.014),STEEL);b.position.set(Math.sin(a)*(CAB_R-.008),Y0+H/2,Math.cos(a)*(CAB_R-.008));b.rotation.y=a;g.add(b);}
  /* the ladder: from the lower floor up through the hatch, rails sticking out above it to hold on to */
  {const y0=CAB_Y0,y1=Y0+.3,lz=LZ-.05,rail=x=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,y1-y0,8),STEEL);m.position.set(LX+x,(y0+y1)/2,lz);g.add(m);};rail(-.055);rail(.055);
    for(let y=y0+.09;y<y1-.05;y+=.09){const r=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.11,6),BRASS);r.rotation.z=Math.PI/2;r.position.set(LX,y,lz);g.add(r);}
    for(const x of[-.055,.055]){const t=new THREE.Mesh(new THREE.TorusGeometry(.03,.009,6,12,Math.PI),STEEL);t.position.set(LX+x,y1,lz+.03);t.rotation.y=Math.PI/2;g.add(t);}}
  /* the passenger seat, facing its porthole, with a seat belt and a little brass plate */
  {const st=new THREE.Group();st.position.set(0,Y0,-.02);g.add(st);const CUSH=new THREE.MeshStandardMaterial({color:0x2c78c8,roughness:.7});
    const base=new THREE.Mesh(new THREE.CylinderGeometry(.03,.05,.14,12),STEEL);base.position.y=.07;st.add(base);
    const seat=new THREE.Mesh(new THREE.BoxGeometry(.2,.045,.17),CUSH);seat.position.y=.16;st.add(seat);
    const back=new THREE.Mesh(new THREE.BoxGeometry(.2,.22,.045),CUSH);back.position.set(0,.28,-.13);back.rotation.x=-.12;st.add(back);
    for(const x of[-.11,.11]){const arm=new THREE.Mesh(new THREE.BoxGeometry(.025,.025,.15),STEEL);arm.position.set(x,.22,0);st.add(arm);}
    CAB.upSeat=st;}
  {const c=cabCanvas(256,64,(x,W,H)=>{x.fillStyle='#c49a3a';x.fillRect(0,0,W,H);x.strokeStyle='#5a4210';x.lineWidth=6;x.strokeRect(4,4,W-8,H-8);x.fillStyle='#3a2a08';x.font='bold 30px monospace';x.textAlign='center';x.textBaseline='middle';x.fillText('PASSENGER',W/2,H/2+2);});
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const a=Math.PI*.62,pl=new THREE.Mesh(new THREE.PlaneGeometry(.16,.04),new THREE.MeshStandardMaterial({map:t,metalness:.5,roughness:.4}));
    pl.position.set(Math.sin(a)*(CAB_R-.02),Y0+.5,Math.cos(a)*(CAB_R-.02));pl.rotation.y=a+Math.PI;g.add(pl);}
  /* a porthole-side cubby: a thermos and a folded map, so it looks lived in */
  {const a=-Math.PI*.55,sh=new THREE.Mesh(new THREE.BoxGeometry(.16,.012,.07),STEEL);sh.position.set(Math.sin(a)*(CAB_R-.04),Y0+.34,Math.cos(a)*(CAB_R-.04));sh.rotation.y=a;g.add(sh);
    const th=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.07,12),new THREE.MeshStandardMaterial({color:0xc83a24,roughness:.5}));th.position.copy(sh.position).add(new V3(0,.04,0));g.add(th);
    const mp=new THREE.Mesh(new THREE.BoxGeometry(.06,.008,.045),new THREE.MeshStandardMaterial({color:0xe8dcb0,roughness:.9}));mp.position.copy(sh.position).add(new V3(.04*Math.cos(a),.011,-.04*Math.sin(a)));mp.rotation.y=a+.3;g.add(mp);}}
function cabUpTex(){/* fresh riveted panels, cream and pale steel: the new deck hasn't crashed anywhere yet */
  const c=cabCanvas(512,256,(x,W,H)=>{x.fillStyle='#a9b0b6';x.fillRect(0,0,W,H);
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){const px=i*128,py=j*128;x.fillStyle=j?'#9aa2a9':'#b4bac0';x.fillRect(px+4,py+4,120,120);x.strokeStyle='#6c747b';x.lineWidth=3;x.strokeRect(px+3,py+3,122,122);
      x.fillStyle='rgba(255,255,255,.25)';x.fillRect(px+6,py+6,116,3);for(let k=0;k<6;k++)for(const ry of[py+12,py+116]){x.fillStyle='#7e868d';x.beginPath();x.arc(px+12+k*20.8,ry,3.2,0,7);x.fill();x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.arc(px+11+k*20.8,ry-1,1.2,0,7);x.fill();}}
    x.fillStyle='#e8e0cc';x.fillRect(0,118,W,20);x.fillStyle='#c8462c';x.fillRect(0,124,W,8);});
  const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
/* where your eyes are inside the rocket (model units): in the pilot's seat, in the passenger seat, or on the ladder in between */
const UP_EYE=new V3(0,RK_UP_Y+.04,.15);
function rkEyeNow(){const C=CAB.climb;if(!C)return CAB.deck?UP_EYE.clone():CK_EYE.clone();
  const k=Math.min(1,(performance.now()-C.t0)/C.dur),P=C.pts,seg=[.22,.8,1];let i=0;while(i<2&&k>seg[i])i++;const a=i?seg[i-1]:0,u=(k-a)/(seg[i]-a),e=u*u*(3-2*u);
  const p=P[i].clone().lerp(P[i+1],e);if(i===1)p.y+=Math.sin(u*Math.PI*6)*.012;/* a little bob on every rung */return p;}
function rkClimb(){if(!CAB.two||CAB.climb||!rkInside||rkInside.out||ENG.cine)return;const up=!CAB.deck,lad=CAB_C.clone().add(new V3(RK_LAD.x,0,RK_LAD.z+.04)),
    lo=CK_EYE.clone(),loF=new V3(lad.x,CK_EYE.y-.02,lad.z),hiF=new V3(lad.x,RK_UP_Y0+.42,lad.z),hi=UP_EYE.clone();
  const pts=up?[lo,loF,hiF,hi]:[hi,hiF,loF,lo],y0=rkInside.yaw||0;
  CAB.climb={t0:performance.now(),dur:1900,pts,up,y0,yb:y0>=0?Math.PI:-Math.PI,p0:rkInside.pitch||0};canvas.style.cursor='';CK.hover=null;
  try{PSND.latch(0);for(let i=0;i<5;i++)sample('impact-light-soft',{at:.45+i*.22,rate:1.1+i*.04,g:.35});PSND.thunk(1.75);}catch(e){}}
/* while climbing the view turns round to face the ladder, looks up (or down) the hatch, then turns back to the front */
function rkClimbLook(){const C=CAB.climb;if(!C)return null;const k=Math.min(1,(performance.now()-C.t0)/C.dur);
  if(k>=1){CAB.deck=C.up?1:0;CAB.climb=null;rkInside.yaw=0;rkInside.pitch=C.up?-.3:-.45;renderCock();return null;}
  const sm=u=>u*u*(3-2*u),yaw=k<.22?C.y0+(C.yb-C.y0)*sm(k/.22):k<.8?C.yb:C.yb+(-C.yb)*sm((k-.8)/.2)*1,pt=k<.22?C.p0+((C.up?.9:-.9)-C.p0)*sm(k/.22):k<.8?(C.up?.9:-.9):(C.up?.9:-.9)*(1-sm((k-.8)/.2))+(C.up?-.3:-.45)*sm((k-.8)/.2);
  return{yaw,pt};}
function unmountCabin(){document.body.classList.remove('rkout');CAB.out=undefined;if(CAB.g){CAB.g.parent?.remove(CAB.g);CAB.g=null;}CAB.steam.forEach(s=>s.parent?.remove(s));CAB.steam=[];cabLight.intensity=0;cabRed.intensity=0;cabUp.intensity=0;CAB.two=false;CAB.deck=0;CAB.climb=null;}
function cabinUpdate(m){if(!CAB.g)return;const now=performance.now(),dt=Math.min(.05,(now-CAB.last)/1000);CAB.last=now;CAB.t+=dt;const t=CAB.t;
  /* outside view: only you in the seat shows through the window (the metal cabin would poke through the hull); inside: the cabin, not you */
  {const out=!!(rkInside&&rkInside.out);if(CAB.out!==out){CAB.out=out;document.body.classList.toggle('rkout',out);CAB.g.children.forEach(ch=>ch.visible=CAB.me&&ch===CAB.me.root?out:!out);ENG.g&&(ENG.g.visible=!out);if(CK.g)CK.g.visible=!out;}
   if(out&&CAB.me)toonAnim(CAB.me,dt,{speed:0,air:false,vy:0,swim:false});}
  const W=p=>CAB.g.localToWorld(p.clone());cabLight.position.copy(W(new V3(0,CAB_Y1-.05,0)));if(CAB.two)cabUp.position.copy(W(new V3(0,RK_UP_CEIL-.08,.05)));
  if(CAB.fixed){CAB.lampM.emissiveIntensity=.9+.15*Math.sin(t*1.5);cabRed.intensity=0;cabLight.intensity=.6;}else{
  /* the warning lamp pulses, with the odd stutter */const pulse=(.5+.5*Math.sin(t*5))*(Math.random()<.04?0:1);CAB.lampM.emissiveIntensity=.3+pulse*1.6;cabRed.position.copy(W(CAB.lampAt));cabRed.intensity=pulse*.35;
  /* the main light flickers now and then */cabLight.intensity=Math.random()<.015?.12:.55;
  }
  /* sparks from the cut cable, in bursts */const S=CAB.sparks;if(S){if(t>S.next){S.next=t+cRnd(.6,2.4);S.grp.children.forEach(s=>{s.visible=true;s.position.copy(S.at);s.userData.v.set(cRnd(-.4,.4),cRnd(-.2,.5),cRnd(-.4,.4));s.userData.a=0;});try{noise(.08,5000,2,.04,'highpass');}catch(e){}}
  S.grp.children.forEach(s=>{if(!s.visible)return;s.userData.a+=dt;s.userData.v.y-=3*dt;s.position.addScaledVector(s.userData.v,dt);if(s.userData.a>.35)s.visible=false;});}
  /* steam from the cracked pipe */if(CAB.steamAt&&Math.random()<dt*14){const p=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:0xeef2f4,transparent:true,opacity:.35,depthWrite:false}));p.position.copy(CAB.steamAt);p.scale.setScalar(.01);p.userData={v:CAB.steamAt.clone().setY(0).normalize().multiplyScalar(-.12).add(new V3(cRnd(-.03,.03),.05,cRnd(-.03,.03))),a:0};CAB.g.add(p);CAB.steam.push(p);}
  CAB.steam=CAB.steam.filter(p=>{p.userData.a+=dt;const k=p.userData.a/1.4;p.position.addScaledVector(p.userData.v,dt);p.scale.setScalar(.01+.07*k);p.material.opacity=.35*(1-k);if(k>=1){CAB.g.remove(p);p.material.dispose();p.geometry.dispose();return false;}return true;});
  for(const G of CAB.gauges)G.nd.rotation.z=-(G.base+Math.sin(t*(3+G.jit*9))*G.jit+(Math.random()-.5)*G.jit*.3);}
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
/* ---------- the rocket's computer: a little screen under the porthole, drawn on a canvas and clicked in the world ---------- */
const CK_EYE=new V3(0,.6,.18),CK={cv:null,tex:null,g:null,scr:null,btns:[],hover:null};
const CK_W=1024,CK_H=768,CK_P=new V3(-.25,.5,.275);
function mountScreen(mdl){if(!CK.cv){CK.cv=document.createElement('canvas');CK.cv.width=CK_W;CK.cv.height=CK_H;CK.tex=new THREE.CanvasTexture(CK.cv);CK.tex.colorSpace=THREE.SRGBColorSpace;CK.tex.anisotropy=8;}
  unmountScreen();const g=new THREE.Group(),W=.2,H=.15;g.position.copy(CK_P);
  const MET=new THREE.MeshStandardMaterial({color:0x2a2f38,roughness:.45,metalness:.5});
  const bez=new THREE.Mesh(new THREE.BoxGeometry(W+.024,H+.024,.02),MET);bez.position.z=-.011;g.add(bez);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:CK.tex,toneMapped:false}));g.add(scr);
  /* a wall bracket behind it, with four bolts on the bezel */
  const arm=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,.07),MET);arm.position.set(0,0,-.05);g.add(arm);
  for(const[x,y]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const b=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.006,8),new THREE.MeshStandardMaterial({color:0x9aa3ac,metalness:.7,roughness:.3}));b.rotation.x=Math.PI/2;b.position.set(x*(W/2+.006),y*(H/2+.006),.001);g.add(b);}
  /* face the seat, upright in the rocket's own frame */const z=CK_EYE.clone().sub(g.position).normalize(),y=new V3(0,1,0).addScaledVector(z,-z.y).normalize(),x=new V3().crossVectors(y,z);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));
  mdl.add(g);CK.g=g;CK.scr=scr;}
function unmountScreen(){if(CK.g){CK.g.parent?.remove(CK.g);CK.g=null;CK.scr=null;}}
/* what a world's row says, and whether you can fly there */
function worldRow(id){const L=profile.level,req=id==='home'?0:WORLDS[id]?.req||1,fuel=(profile.engSeed||0)+(profile.res.birdseed||0)+(rinv().birdseed||0);
  if(id===here())return{ok:false,note:"You're here"};if((id==='noir'||id==='sparta'||id==='mining')&&!storyOpen(id))return{ok:false,note:'Locked'};if(L<1)return{ok:false,note:'Repair the rocket first'};if(L<req)return{ok:false,note:`Needs rocket level ${req}`};if(!fuel&&!isFriendWorld(id))return{ok:false,note:'No birdseed'};return{ok:true,note:'Fly ▶'};}
const WORLD_DOT={home:['#5fd068','#2e8a3a'],pip:['#6aa8ff','#2f5fb8'],noir:['#f2f2f2','#222222'],nhome:['#ffd26a','#c9742a'],store:['#ffb35a','#ff3fb8'],sparta:['#9aa0b0','#2a2433'],mining:['#ff8a3c','#3a2a1e']};
function renderCock(){if(!CK.cv||!rkInside)return;const x=CK.cv.getContext('2d'),W=CK_W,H=CK_H;CK.btns=[];
  /* a calm dark screen with a faint glow */
  const bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0e1a2a');bg.addColorStop(1,'#081019');x.fillStyle=bg;x.fillRect(0,0,W,H);
  for(let y=0;y<H;y+=4){x.fillStyle='rgba(255,255,255,.018)';x.fillRect(0,y,W,1);}
  const font=(w,sz)=>`${w} ${sz}px system-ui,'Segoe UI',Roboto,sans-serif`;x.textBaseline='middle';
  x.font=font(800,72);x.fillStyle='#ffffff';x.textAlign='left';x.fillText('Worlds:',56,84);
  const ids=['home',...(WORLDS.nhome?['nhome']:[]),'store',...(storyOpen('noir')?['noir']:[])];let y=160;const gap=14,rh=Math.min(148,Math.floor((H-160-140)/ids.length)-gap);
  for(const id of ids){const r=worldRow(id),hv=CK.hover==='w:'+id&&r.ok;
    /* the row */x.fillStyle=hv?'rgba(64,224,160,.22)':r.ok?'rgba(255,255,255,.07)':'rgba(255,255,255,.03)';const rr=(X,Y,w,h,rad)=>{x.beginPath();x.roundRect(X,Y,w,h,rad);};rr(40,y,W-80,rh,22);x.fill();
    if(r.ok){x.lineWidth=hv?6:3;x.strokeStyle=hv?'#40e0a0':'rgba(64,224,160,.55)';rr(40,y,W-80,rh,22);x.stroke();}
    /* the planet */const[c1,c2]=WORLD_DOT[id]||['#ccc','#666'],cx=40+84,cy=y+rh/2,gr=x.createRadialGradient(cx-14,cy-16,4,cx,cy,46);gr.addColorStop(0,c1);gr.addColorStop(1,c2);x.fillStyle=gr;x.beginPath();x.arc(cx,cy,44,0,7);x.fill();
    if(id==='noir'){x.strokeStyle='#bbb';x.lineWidth=3;x.stroke();}
    x.globalAlpha=r.ok||id===here()?1:.55;x.font=font(700,60);x.fillStyle='#ffffff';x.textAlign='left';x.fillText(worldName(id),cx+76,cy);
    x.font=font(r.ok?800:600,r.ok?50:38);x.fillStyle=r.ok?'#40e0a0':id===here()?'#ffd24a':'#9fb0c2';x.textAlign='right';x.fillText(r.note,W-76,cy);x.globalAlpha=1;
    if(r.ok)CK.btns.push({id:'w:'+id,X:40,Y:y,w:W-80,h:rh});y+=rh+gap;}
  /* repairs: smaller, at the bottom */
  const bw=300,bh=88,bx=(W-bw)/2,by=H-bh-30,hv=CK.hover==='repair';x.fillStyle=hv?'rgba(255,210,74,.25)':'rgba(255,255,255,.06)';x.beginPath();x.roundRect(bx,by,bw,bh,20);x.fill();x.lineWidth=hv?5:3;x.strokeStyle=hv?'#ffd24a':'rgba(255,210,74,.6)';x.beginPath();x.roundRect(bx,by,bw,bh,20);x.stroke();
  x.font=font(700,46);x.fillStyle='#ffd24a';x.textAlign='center';x.fillText('🔧 Repairs',W/2,by+bh/2);CK.btns.push({id:'repair',X:bx,Y:by,w:bw,h:bh});
  if(profile.level>=1){x.font=font(700,34);x.fillStyle=CK.hover==='big'?'#7ff6ff':'rgba(127,246,255,.75)';x.textAlign='right';x.fillText('🛰 ⤢',W-56,84);}
  CK.tex.needsUpdate=true;}
/* clicks and hover on the screen: a ray from the dot onto it */
function screenHit(cx,cy){if(!CK.scr)return null;ndc.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const h=ray.intersectObject(CK.scr,false)[0];if(!h||!h.uv)return null;
  const X=h.uv.x*CK_W,Y=(1-h.uv.y)*CK_H;return CK.btns.find(b=>X>=b.X&&X<=b.X+b.w&&Y>=b.Y&&Y<=b.Y+b.h)||{id:null};}
function screenHover(cx,cy){const b=screenHit(cx,cy),id=b&&profile.level>=1&&b.id!=='repair'?'big':b?.id||null;canvas.style.cursor=id?'pointer':'';if(id!==CK.hover){CK.hover=id;renderCock();}}
function screenClick(cx,cy){if(CAB.deck||CAB.climb)return;const b=screenHit(cx,cy);if(!b)return;
  /* from rocket level 1: the screen comes up big, with the worlds and the planet scanner */
  if(profile.level>=1&&b.id!=='repair'){try{tone(520,980,.12,'sine',.06);}catch(e){}openBigScreen();return;}
  if(!b.id)return;const k=b.id;try{tone(660,880,.06,'square',.04);}catch(e){}
  if(k.startsWith('w:')){launchTo(k.slice(2));return;}
  if(k==='repair'){try{document.exitPointerLock();}catch(e){}$('rocket').hidden=false;renderRocket();}}
/* the normal launch: the bird eats from its own store first, then from your bag, then from the rocket's storage, and runs us off */
/* visiting a friend is free: the engine bird is too excited to eat */
const isFriendWorld=id=>id==='pip';
function launchTo(dest){if(!worldRow(dest).ok)return false;const S=rinv(),free=isFriendWorld(dest);
  if(free)setTimeout(()=>toast("Birdie is so excited to see your friend that she doesn't want food",true),300);
  else if((profile.engSeed||0)>0)profile.engSeed--;else{const src=(profile.res.birdseed||0)>0?profile.res:(S.birdseed||0)>0?S:null;if(!src){toast('No birdseed');return false;}src.birdseed--;}
  saveProfile();engLabel();renderInv();rkDest=dest;renderCock();prepareDest(dest);playEngine(()=>startFlight(dest),free);return true;}
setInterval(()=>{if(rkInside&&!flight)renderCock();},500);
/* ---------- the engine: a little box on the cabin floor. Inside, a round, goggled bird in a running wheel.
   The box stays shut until you feed the engine; then the hatch drops open, it eats, and it runs the rocket into space ---------- */
const ENG={g:null,box:null,hatch:null,bird:null,wheel:null,seeds:[],lines:null,cine:null,dust:[]},ENG_S=.065,ENG_P=new V3(.21,.27,.36);
const eMat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:0},o));
const ENG_INK=new THREE.MeshBasicMaterial({color:0x14100c,side:THREE.BackSide});
/* cartoon outline: a slightly bigger black copy drawn from the inside */
function engInk(m,k=1.07){const o=new THREE.Mesh(m.geometry,ENG_INK);o.scale.setScalar(k);m.add(o);return m;}
/* the engine bird: the user's own roadrunner (blender/roadrunner: dust patches dropped, eyes redrawn clean in the texture).
   It's one mesh posed mid-stride, moved in its vertex shader: the head pitches about the neck (pecking, dozing), the legs
   scissor about the hip as it runs, the tail plumes sway, and it breathes. The same handles as the old ostrich for
   engineUpdate: U.body (lean, squash), U.head (rotation.x = head down), U.gog, U.wings (unused stand-ins), U.setLegs(ph,run).
   Model space: beak toward +x, up +y, 1 long; turned to face +z here like the old bird, 1.6 long */
var RR_S=1.6;
function makeEngineBird(){const B=new THREE.Group(),body=new THREE.Group();body.position.y=.5;B.add(body);
  const inner=new THREE.Group();inner.position.y=-.5;inner.rotation.y=-Math.PI/2;inner.scale.setScalar(RR_S);body.add(inner);
  const head=new THREE.Object3D(),gog=new THREE.Object3D(),wings=[new THREE.Object3D(),new THREE.Object3D()];B.add(head,gog,...wings);
  const U={uHead:{value:0},uPh:{value:0},uRun:{value:0},uT:{value:0}};
  useModel('roadrunner',M=>{const c=M.clone(true);c.traverse(o=>{if(!o.isMesh)return;const m=new THREE.MeshStandardMaterial({map:o.material.map,roughness:.75,metalness:0});
      m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader='uniform float uHead,uPh,uRun,uT;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        {vec3 p=transformed;
         /* breathing */ transformed.y+=(p.y-.15)*.012*sin(uT*2.4)*(1.-uRun);
         /* head: about the neck, nose down for uHead > 0 */
         float hw=smoothstep(.22,.3,p.x)*smoothstep(.24,.32,p.y);float a=-uHead*1.1*hw;vec2 d=p.xy-vec2(.26,.3);
         transformed.xy=mix(transformed.xy,vec2(.26,.3)+vec2(d.x*cos(a)-d.y*sin(a),d.x*sin(a)+d.y*cos(a)),hw);
         /* legs: below the body each swings about the hip, front and back leg opposite: they scissor shut and open again */
         float lw=smoothstep(.19,.12,p.y);float sd=p.x>0.?1.:-1.,kc=(.5-.5*cos(uPh))*min(1.,uRun*1.6);float la=-sd*.42*kc;   /* toward each other: the front foot back, the back foot forward */
         vec2 e=p.xy-vec2(.0,.2);vec2 r=vec2(e.x*cos(la)-e.y*sin(la),e.x*sin(la)+e.y*cos(la))+vec2(.0,.2);transformed.xy=mix(transformed.xy,r,lw);
         transformed.y+=.1*kc;   /* legs under him reach lower: the whole bird rides up so his feet stay on the tread */
         /* tail plumes sway */ float tw=smoothstep(-.12,-.3,p.x)*smoothstep(.18,.26,p.y);float ta=(.05*sin(uT*1.7)+.12*sin(uPh*.5)*uRun)*tw;vec2 f=transformed.xy-vec2(-.1,.22);
         transformed.xy=mix(transformed.xy,vec2(-.1,.22)+vec2(f.x*cos(ta)-f.y*sin(ta),f.x*sin(ta)+f.y*cos(ta)),tw);}`);};
      m.customProgramCacheKey=()=>'roadrunner';o.material=m;o.onBeforeRender=()=>{U.uHead.value=head.rotation.x;U.uT.value=performance.now()/1000;};o.frustumCulled=false;});
    inner.add(c);});   /* no ink shell: the model is painted with its own outlines, and a shell wouldn't follow the shader's moves */
  /* the blur of legs going too fast to see */
  const blur=new THREE.Mesh(new THREE.TorusGeometry(.13,.035,8,28),new THREE.MeshBasicMaterial({color:0xe39a4c,transparent:true,opacity:0,depthWrite:false}));blur.position.set(0,.13,0);inner.add(blur);
  function setLegs(ph,run){U.uPh.value=ph;U.uRun.value=run;blur.material.opacity=Math.max(0,(run-.6)/.4)*.5;}
  setLegs(0,0);B.userData={body,head,wings,legs:[],knees:[],gog,eyes:[],setLegs};return B;}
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
function mountEngine(mdl){unmountEngine();const g=makeEngine();g.position.copy(ENG_P);setTimeout(engLabel,0);
  /* face the seat */const to=CK_EYE.clone().sub(ENG_P);to.y=0;g.rotation.y=Math.atan2(to.x,to.z);mdl.add(g);}
function unmountEngine(){try{osrStop(.3);}catch(e){}if(ENG.g){ENG.g.parent?.remove(ENG.g);ENG.g=null;}ENG.cine=null;}
function engDust(){const m=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:0xe8dccb,transparent:true,opacity:.7,depthWrite:false}));m.position.set(-.15+(Math.random()-.5)*.2,.08,(Math.random()-.5)*.3);m.scale.setScalar(.05);m.userData.a=0;ENG.g.add(m);ENG.dust.push(m);}
/* ---------- the engine's own birdseed store: aim at the box and press E ---------- */
function engAimed(){if(!ENG.g||!rkInside||rkInside.out||ENG.cine||CAB.deck||CAB.climb)return false;ndc.set(0,0);ray.setFromCamera(ndc,camera);const h=ray.intersectObject(ENG.g,true)[0];return!!h&&h.distance<1.2;}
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
function playEngine(done,noFood){if(!ENG.g||!rkInside){done();return;}rkInside.yaw=0;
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
  else{face=Math.PI/2;run=sst(4.2,6.2,t);lean=.28*run;U.gog.rotation.x=0;}
  if(t<3.7)U.gog.rotation.x=-.75;
  B.rotation.y=face;U.body.rotation.x=lean;
  /* run cycle: legs, wings, a little bounce; the wheel turns with it */
  const sp=run*60;C.ph=(C.ph||0)+sp*dt;U.setLegs(C.ph,run);
  U.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*(run>0?.5+Math.sin(C.ph*1.3)*.5:.1*Math.sin(t*2)));B.position.y=.06+Math.abs(Math.sin(C.ph))*.05*run;U.body.scale.set(1-.08*run,1-.1*run+.04*Math.sin(C.ph*2)*run,1+.22*run);U.head.rotation.x=Math.max(U.head.rotation.x,.28*run);
  if(run>.4&&Math.random()<run*.5)engDust();ENG.dust.forEach(d=>{d.userData.a+=dt;const k=d.userData.a/.5;d.position.x-=dt*2.2;d.position.y+=dt*.6;d.scale.setScalar(.05+.12*k);d.material.opacity=.7*(1-k);});ENG.dust=ENG.dust.filter(d=>{if(d.userData.a>=.5){ENG.g.remove(d);d.material.dispose();return false;}return true;});
  ENG.wheel.rotation.z-=sp*dt*.34;ENG.lines.children.forEach((l,i)=>{l.material.opacity=run>.3?.4+.4*Math.sin(t*30+i*2):0;l.position.x=-.55-((t*6+i*.3)%1)*.5;});
  /* the run's sound (12z2): a startled honk and a scramble of claws, then footfalls on the leg cycle and the wheel spinning up;
     the engine catches a moment later, under it */
  if(t>4.2)once('run',()=>{try{osrStart();osrHonk(0);osrScramble(.08);setTimeout(()=>{try{if(ENG.cine){rengIgnite();rengSet(.62,.9);setTimeout(()=>rengStop(1),1500);}}catch(e){}},650);}catch(e){}});
  if(run>0){try{osrSet(run);const n=Math.floor(C.ph/Math.PI);if(n!==C.stepN){C.stepN=n;if(run>.12&&now-(C.stepT||0)>68){C.stepT=now;osrStep(.45+.55*run,n%2?1:-1);}}}catch(e){}}
  /* camera: from the seat to a close look at the open box, shaking as the engine spins up */
  const m=rkInside.mdl,eye=m.localToWorld(CK_EYE.clone()),g=ENG.g;g.updateMatrixWorld(true);
  const tgt=g.localToWorld(new V3(0,.95,0)),near=g.localToWorld(new V3(-.75,1.1,3.0)),k=sst(0,.8,t);
  const pos=eye.clone().lerp(near,k),shake=run*run*.004;pos.x+=(Math.random()-.5)*shake;pos.y+=(Math.random()-.5)*shake;pos.z+=(Math.random()-.5)*shake;
  const look=m.localToWorld(CK_EYE.clone().add(new V3(0,-.35,1))).lerp(tgt,k);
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
