/* ---------- the drill: a mining tool found on the Mining facilities ----------
   A chunky cartoon power drill, all built here: a mustard-yellow motor housing with a hazard band, cooling vents, a
   pressure gauge and a headlamp on top, a riveted steel collar and a three-jaw chuck, a long spiral auger bit with a
   teal carbide tip, a rubber pistol grip with finger grooves, a red trigger, a side handle, and a battery pack with
   charge lights. Toon colours and the ink outline like the rest of the game.
   It's in a crate by the landing spot on the Mining facilities (E opens it). With it in hand, E or a click on a mineral
   vein (on the hills and along the tunnel walls) drills it for a couple of seconds: the bit spins and bites, sparks,
   grit and chips of the mineral fly, the motor whines and grinds, and you get iron ore, copper ore, gold nuggets or
   crystals. A drilled vein grows back in a few minutes. */
INV.push(['drill','Drill'],['iron','Iron ore'],['copper','Copper ore'],['gold','Gold nuggets'],['crystal','Crystals']);
Object.assign(ICON,{drill:'🪛',iron:'🟤',copper:'🟠',gold:'🟡',crystal:'💎'});
HOT_ORDER.splice(2,0,'drill');for(const k of['drill','iron','copper','gold','crystal'])profile.res[k]=profile.res[k]||0;
var MINERALS={iron:{name:'Iron ore',col:'#8a5a3c',fleck:'#c9b8a8',n:[2,3]},copper:{name:'Copper ore',col:'#d9773a',fleck:'#3fbfa8',n:[2,3]},
  gold:{name:'Gold nuggets',col:'#f2c43a',fleck:'#fff1a8',n:[1,2]},crystal:{name:'Crystals',col:'#a46cf2',fleck:'#7af0ff',n:[1,2]}};
var DRILL={on:null,fx:[],vm:null,snd:null,fist:null};
/* the user's fist glove (blender/fist from models/hands/fist.glb) closes round the drill's grip in first person */
loadModel('fist','fist.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh&&!DRILL.fist){const g=floatGeo(o.geometry.clone());g.applyMatrix4(o.matrixWorld);g.computeVertexNormals();DRILL.fist=g;}});});
/* ---- the model: origin in the grip, bit along +x, up +y; about 55 cm from the battery to the tip ---- */
function drillModel(){const g=new THREE.Group(),M=c=>toonMat(c),YEL=M('#f2b630'),YD=M('#c98a1a'),STL=M('#aeb4bc'),DK=M('#2c2f36'),RUB=M('#3a3a42'),RED=M('#e0402e'),TEAL=M('#2fc4b2');
  const add=(geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;g.add(o);return o;},H=Math.PI/2;
  /* housing: a fat capsule lying along x above the grip, a darker belly, the hazard band */
  add(new THREE.CapsuleGeometry(.062,.17,6,18),YEL,.02,.1,0,0,0,H);
  add(new THREE.CylinderGeometry(.064,.064,.05,24),DK,-.035,.1,0,0,0,H);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const s=add(new THREE.BoxGeometry(.03,.012,.026),M(i%2?'#1c1c20':'#f2c230'),-.035,.1+Math.cos(a)*.0655,Math.sin(a)*.0655,a,0,0);s.rotation.order='YXZ';s.userData.ink=1;}
  /* cooling vents along both sides, a back cap */
  for(const z of[-1,1])for(let i=0;i<5;i++)add(new THREE.BoxGeometry(.012,.04,.006),DK,-.1+i*.02+.07,.1,z*.061).userData.ink=1;
  add(new THREE.SphereGeometry(.058,18,12),YD,-.095,.1,0).scale.set(.45,1,1);
  /* the gauge on top at the back, and the headlamp at the front */
  add(new THREE.CylinderGeometry(.022,.022,.012,18),STL,-.05,.163,0);add(new THREE.CylinderGeometry(.018,.018,.004,18),M('#f4f1e6'),-.05,.17,0).userData.ink=1;
  add(new THREE.BoxGeometry(.016,.002,.003),RED,-.044,.1725,0,0,.6,0).userData.ink=1;
  add(new THREE.CylinderGeometry(.02,.024,.04,16),DK,.07,.167,0,0,0,H);const lens=add(new THREE.CircleGeometry(.017,16),new THREE.MeshBasicMaterial({color:new THREE.Color(1,.92,.6).multiplyScalar(1.6),toneMapped:false}),.0905,.167,0,0,H,0);lens.userData.ink=1;
  /* the steel collar with rivets, and the chuck with three jaws */
  add(new THREE.CylinderGeometry(.05,.056,.04,24),STL,.125,.1,0,0,0,H);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;add(new THREE.SphereGeometry(.006,8,6),DK,.125,.1+Math.cos(a)*.054,Math.sin(a)*.054).userData.ink=1;}
  add(new THREE.CylinderGeometry(.03,.042,.05,20),DK,.17,.1,0,0,0,H);for(let i=0;i<3;i++){const a=i/3*Math.PI*2;add(new THREE.BoxGeometry(.04,.01,.012),STL,.17,.1+Math.cos(a)*.035,Math.sin(a)*.035,a,0,0).userData.ink=1;}
  /* the auger bit: a shaft, a double spiral flute and a carbide tip; it spins (userData.bit) */
  const bit=new THREE.Group();bit.position.set(.195,.1,0);g.add(bit);
  const sh=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.27,10),STL);sh.rotation.z=-H;sh.position.x=.135;bit.add(sh);
  for(const ph of[0,Math.PI]){const pts=[];for(let i=0;i<=80;i++){const t=i/80,a=t*Math.PI*2*4.5+ph;pts.push(new V3(.01+t*.23,Math.cos(a)*.026*(1-.35*t),Math.sin(a)*.026*(1-.35*t)));}
    const fl=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),160,.0075,6,false),M('#c9ced6'));fl.userData.ink=1;bit.add(fl);}
  const tip=new THREE.Mesh(new THREE.ConeGeometry(.02,.05,10),TEAL);tip.rotation.z=-H;tip.position.x=.29;bit.add(tip);
  /* the pistol grip, angled back, with finger grooves, the trigger, the side handle */
  const grip=new THREE.Group();grip.rotation.z=-.22;g.add(grip);
  const gr=new THREE.Mesh(new THREE.CapsuleGeometry(.03,.08,6,14),RUB);gr.scale.set(1,1,.85);grip.add(gr);
  for(let i=0;i<3;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.028,.006,6,14,Math.PI),DK);t.position.set(.012,.03-i*.026,0);t.rotation.set(0,H,-H);t.userData.ink=1;grip.add(t);}
  add(new THREE.BoxGeometry(.018,.03,.016),RED,.045,.045,0,0,0,-.3);
  add(new THREE.CylinderGeometry(.014,.016,.09,12),RUB,.08,.1,.09,H,0,0);add(new THREE.SphereGeometry(.018,10,8),RUB,.08,.1,.135);
  /* the battery pack under the grip, with three green charge lights */
  add(new THREE.BoxGeometry(.11,.05,.075),DK,-.02,-.085,0);add(new THREE.BoxGeometry(.112,.012,.077),YEL,-.02,-.066,0).userData.ink=1;
  for(let i=0;i<3;i++){const l=add(new THREE.BoxGeometry(.008,.008,.004),new THREE.MeshBasicMaterial({color:new THREE.Color(.3,1,.45).multiplyScalar(1.4),toneMapped:false}),-.05+i*.015,-.085,.039);l.userData.ink=1;}
  inkOut(g);g.userData.bit=bit;return g;}
/* ---- in your hand: first person (vmCam) and third person (12s2 lhMake) ---- */
/* the drill with the fist closed round its grip: the fist's hole runs along the grip, the wrist goes back, the thumb on top */
var FIST_AT={s:.62,hole:new V3(0,.035,-.012),tilt:-.22};
function drillHeld(){const g=new THREE.Group(),d=drillModel();g.add(d);g.userData.bit=d.userData.bit;
  if(DRILL.fist&&typeof drawnMat==='function'){const c=Math.cos(FIST_AT.tilt),sn=Math.sin(FIST_AT.tilt),fx=new V3(-sn,c,0),fy=new V3(c,sn,0),fz=new V3(0,0,-1);
    const M=new THREE.Matrix4().makeBasis(fx,fy,fz).scale(new V3(FIST_AT.s,FIST_AT.s,FIST_AT.s));M.setPosition(FIST_AT.hole.clone().multiplyScalar(-FIST_AT.s).applyMatrix4(new THREE.Matrix4().makeBasis(fx,fy,fz)));
    const geo=DRILL.fist.clone().applyMatrix4(M);geo.computeVertexNormals();const h=new THREE.Group();h.add(new THREE.Mesh(geo,penMat(.0045)),new THREE.Mesh(geo,drawnMat('#fffdf3',.14)));h.userData.fist=1;g.add(h);}
  return g;}
function drillVM(){if(DRILL.vm&&(DRILL.vm.userData.hasFist||!DRILL.fist))return DRILL.vm;if(DRILL.vm)vmCam.remove(DRILL.vm);const g=new THREE.Group(),d=drillHeld();d.rotation.y=Math.PI/2+.3;d.scale.setScalar(.8);g.add(d);g.userData.bit=d.userData.bit;g.userData.hasFist=!!DRILL.fist;
  g.position.set(.3,-.33,-.55);g.visible=false;vmCam.add(g);g.traverse(o=>{if(o.isMesh){o.frustumCulled=false;}});DRILL.vm=g;return g;}
var H2=Math.PI/2;
/* ---- mineral veins: a rocky outcrop with chunks of its mineral, smaller while it grows back ---- */
/* shared: the four rock shapes and one material per mineral; each vein's chunks are merged into one mesh (and the flecks into
   another), so a vein is 6 meshes, not 30 (there are ~80 on the planet) */
var VEIN_ROCK=null,VEIN_M={};
function veinMats(min){if(VEIN_M[min])return VEIN_M[min];const D=MINERALS[min];
  return VEIN_M[min]={ore:min==='crystal'?new THREE.MeshToonMaterial({color:new THREE.Color(D.col),emissive:new THREE.Color(D.col).multiplyScalar(.45),gradientMap:toonGrad}):toonMat(D.col),fleck:toonMat(D.fleck)};}
function veinMake(rec){const g=new THREE.Group(),min=MINERALS[rec?.min]?rec.min:'iron',VM=veinMats(min);let s=(rec?.p?Math.abs(rec.p[0]*9973+rec.p[1]*7919)|0:7)+3;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  if(!VEIN_ROCK)VEIN_ROCK={geo:[[.5,1],[.32,2],[.3,3],[.25,4]].map(([sc,sd])=>rockGeo(sc,sd)),m:[toonMat('#7d7468'),toonMat('#655d53')]};
  [[0,.3,0],[.35,.18,.15],[-.3,.16,-.2],[.05,.12,.38]].forEach(([x,y,z],i)=>{const o=new THREE.Mesh(VEIN_ROCK.geo[i],VEIN_ROCK.m[(r()*2)|0]);o.position.set(x,y,z);o.rotation.set(r()*3,r()*3,r()*3);g.add(o);});
  const parts=[],flecks=[],m4=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new V3(0,1,0);
  for(let i=0;i<12;i++){const a=i*2.4+r()*.4,el=-.05+(i/11)*1.35+r()*.1,rr=.5+r()*.06,p=new V3(Math.cos(a)*Math.cos(el)*rr,.22+Math.sin(el)*rr*.85,Math.sin(a)*Math.cos(el)*rr);
    let geo,sc;if(min==='crystal'){geo=new THREE.OctahedronGeometry(.09+r()*.06,0);sc=new V3(.6,2.2,.6);}else if(min==='gold'){geo=new THREE.DodecahedronGeometry(.06+r()*.04,0);sc=new V3(1,1,1);}else{geo=new THREE.DodecahedronGeometry(.075+r()*.045,0);sc=new V3(1.3,.75,1.1);}
    q.setFromUnitVectors(Y,p.clone().sub(new V3(0,.22,0)).normalize());parts.push(geo.applyMatrix4(m4.compose(p,q,sc)));
    if(min!=='crystal'&&i%2===0){const f=new THREE.TetrahedronGeometry(.04,0);flecks.push(f.applyMatrix4(m4.compose(p.clone().multiplyScalar(1.1),q,new V3(1,1,1))));}}
  const ore=new THREE.Group();g.add(ore);const og=mergeGeometries(parts);og.computeVertexNormals();{const m=new THREE.Mesh(og,VM.ore);m.userData.own=1;ore.add(m);}parts.forEach(x=>x.dispose());
  if(flecks.length){const fg=mergeGeometries(flecks);fg.computeVertexNormals();{const m=new THREE.Mesh(fg,VM.fleck);m.userData.own=1;ore.add(m);}flecks.forEach(x=>x.dispose());}
  inkOut(g);grower(g,rec,ITEM_BY.mvein.grow,1.15,p=>{ore.scale.setScalar(.15+.85*p);});return g;}
var DRILL_ITEMS=[
  {id:'mvein',name:'Mineral vein',cat:'wild',th:'earth',price:0,plant:1,grow:240,value:2,crop:'minerals',make:veinMake},
  {id:'mdrillbox',name:'Drill crate',cat:'wild',th:'earth',price:0,make(rec){const g=new THREE.Group(),W=toonMat('#a8743e'),WD=toonMat('#7a5028'),MT=toonMat('#9aa2ac');
    bx(g,.9,.5,.55,W,0,.25,0);for(const y of[.08,.42])bx(g,.92,.07,.57,WD,0,y,0);for(const x of[-.44,.44])for(const z of[-.27,.27])bx(g,.06,.52,.06,MT,x,.26,z);
    const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#1c1c20';x.font='900 64px Fredoka,system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('DRILL',128,58);x.font='600 22px Fredoka,system-ui';x.fillText('⚠ MINING CO.',128,104);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const lab=new THREE.Mesh(new THREE.PlaneGeometry(.6,.3),new THREE.MeshBasicMaterial({map:t,transparent:true}));lab.position.set(0,.25,.281);lab.userData.ink=1;g.add(lab);
    const lid=new THREE.Group();lid.position.set(0,.5,-.28);g.add(lid);bx(lid,.92,.05,.57,W,0,.025,.28);const open=(profile.res.drill||0)>0;lid.rotation.x=open?-1.9:0;
    if(!open){const d=drillModel();d.position.set(-.08,.5,0);d.rotation.set(-H2,0,.1);d.scale.setScalar(.9);d.visible=false;g.add(d);}
    inkOut(g);return g;}}];
for(const x of DRILL_ITEMS){ITEMS.push(x);ITEM_BY[x.id]=x;}Object.assign(RAD,{mvein:.75,mdrillbox:.55});
/* ---- the mining world: veins on the hillsides and along the tunnel walls, the crate by the landing (old saves get them once) ---- */
function mineExtras(st){if(!st||!st.mine||st.drillV===1)return false;const M=st.mine,R0=(st.size||140)/2,mins=['iron','iron','copper','copper','gold','crystal'];let n=0;
  const put=(type,d,extra)=>{const f=new THREE.Vector3().randomDirection();f.addScaledVector(d,-f.dot(d)).normalize();st.items['dv'+(n++)]=Object.assign({type,p:d.toArray(),f:f.toArray(),t0:Date.now()-1e7},extra);};
  const near=(d,r)=>Object.values(st.items).some(it=>it.p&&new THREE.Vector3(...it.p).distanceTo(d)*R0<r);
  /* on the hills: anywhere from the foot to most of the way up */
  let made=0;for(let k=0;k<4000&&made<34;k++){const d=new THREE.Vector3().randomDirection(),h=mineH(d,M,R0);if(h<.8||mineTun(d,M,R0)||near(d,2.2))continue;
    put('mvein',d,{y:h-.15,min:mins[made%mins.length],placed:0});made++;}
  /* in the tunnels: against the walls, every few metres */
  for(const T of M.tunnels){for(let i=4;i<T.pts.length-4;i+=7){const a=new THREE.Vector3(...T.pts[i]).normalize(),b=new THREE.Vector3(...T.pts[i+1]).normalize(),fw=b.clone().sub(a).normalize(),side=new THREE.Vector3().crossVectors(a,fw).normalize();
      const d=a.clone().addScaledVector(side,(((i/7)|0)%2?1:-1)*(T.rad[i]*.62)/R0).normalize();if(near(d,1.6))continue;put('mvein',d,{y:0,min:mins[(i+made)%mins.length],placed:0});made++;}}
  /* the crate, a few metres from where you land */
  const L=new THREE.Vector3(...st.landing),[e1]=basisAt(L);put('mdrillbox',L.clone().addScaledVector(e1,4.5/R0).normalize(),{y:0,placed:0});
  st.drillV=1;return true;}
/* ---- E at the crate: the drill is yours ---- */
function drillBoxNear(){if(!fp||!state)return null;const me=fp.p.clone().multiplyScalar(R+fp.h);let best=null,bd=2;
  for(const[k,rec]of Object.entries(state.items))if(rec.type==='mdrillbox'){const o=objs.items.get(k);if(!o)continue;const d=o.getWorldPosition(new V3()).distanceTo(me);if(d<bd){bd=d;best=k;}}return best;}
function drillBoxOpen(k){if((profile.res.drill||0)>0){toast('The crate is empty · the drill is in your bag');return;}
  profile.res.drill=1;saveProfile();try{renderInv();renderHot();hotUse('drill');}catch(e){}
  removeObj('items',k);addObj('items',k,state.items[k]);try{sfx('pick');tone(520,1040,.25,'triangle',.06);tone(780,1560,.3,'triangle',.05,.12);}catch(e){}
  toast('🪛 You found the Drill! · aim at a mineral vein and press E to drill out ore, gold and crystals',true);try{xpGain(20);}catch(e){}}
/* ---- drilling a vein (harvest in 10 calls drillStart) ---- */
const DRILL_T=2.1;
function drillStart(x){if(DRILL.on)return true;
  /* still in the bag (the hotbar was full): it swaps places with something on the hotbar that isn't a tool */
  if(!profile.hot.includes('drill')){const junk=k=>!k||!['axe','pickaxe','spear','hoverboard','hoe','hammer','drill'].includes(k);let i=profile.hot.findIndex(k=>!k);if(i<0&&junk(profile.hot[profile.hotSel||0]))i=profile.hotSel||0;if(i<0)i=profile.hot.findIndex(junk);if(i<0)i=5;profile.hot[i]='drill';hotSync();bagSync();hotSig='';renderHot();}
  hotUse('drill');DRILL.on={t:0,x,rec:x.rec,key:x.key,min:MINERALS[x.rec.min]?x.rec.min:'iron'};drillSound(true);return true;}
function drillEnd(ok){const C=DRILL.on;DRILL.on=null;drillSound(false);if(!ok||!C)return;const R_=profile.res,D=MINERALS[C.min],n=D.n[0]+Math.floor(Math.random()*(D.n[1]-D.n[0]+1));
  R_[C.min]=(R_[C.min]||0)+n;C.rec.t0=Date.now();saveProfile();save();try{renderInv();}catch(e){}toast(`+${n} ${D.name.toLowerCase()}`,true);try{xpGain(8);}catch(e){}}
function drillTick(dt,vmHeld){const held=fp?heldItem():null,vm=drillVM();
  vm.visible=vmHeld==='drill';const C=DRILL.on,now=performance.now()/1000;
  if(C){C.t+=dt;const TT=C.air?.75:DRILL_T;if(!fp||held!=='drill'||C.t>TT){drillEnd(!C.air&&C.t>TT&&held==='drill');}}
  const on=!!DRILL.on,k=on?Math.min(1,DRILL.on.t/.35):0,bite=on&&!DRILL.on.air&&DRILL.on.t>.35;
  /* the bit spins up, the drill pushes in and shakes while it bites */
  DRILL.spin=(DRILL.spin||0)+dt*(on?60:Math.max(0,(DRILL.spin2||0)));DRILL.spin2=on?60:Math.max(0,(DRILL.spin2||0)-dt*90);
  if(vm.visible){vm.userData.bit.rotation.x=DRILL.spin;const sh=bite?.006:0;vm.position.set(.3+(Math.random()-.5)*sh,-.33+Math.sin(now*2.2)*.006+(Math.random()-.5)*sh,-.55-.09*k);vm.rotation.z=bite?(Math.random()-.5)*.03:0;}
  /* third person: the held drill's bit */
  if(TOON.av&&TOON.av.held&&TOON.av.held.k==='drill'&&TOON.av.held.o)TOON.av.held.o.userData.bit.rotation.x=DRILL.spin;
  /* sparks, grit and chips at the vein */
  if(bite&&C){const o=objs.items.get(C.key);if(o&&Math.random()<dt*40){const w=o.getWorldPosition(new V3()),up=w.clone().normalize(),me=fp.p.clone().multiplyScalar(R+fp.h);
      const p=w.clone().addScaledVector(up,.45).lerp(me.clone().addScaledVector(up,.6),.18);drillFx(p,up,C.min);}}
  drillFxTick(dt);if(DRILL.snd)drillSoundTick(on,bite);}
const DRILL_SPARK=new THREE.MeshBasicMaterial({color:new THREE.Color(1,.75,.3).multiplyScalar(2),toneMapped:false}),DRILL_GEO=new THREE.BoxGeometry(.02,.02,.06);
function drillFx(p,up,min){const kind=Math.random();let m;
  if(kind<.45){m=new THREE.Mesh(DRILL_GEO,DRILL_SPARK);}else if(kind<.75){m=new THREE.Mesh(new THREE.TetrahedronGeometry(.03,0),toonMat(MINERALS[min].col));}else{m=new THREE.Mesh(new THREE.SphereGeometry(.05,6,5),new THREE.MeshBasicMaterial({color:0xb8aa96,transparent:true,opacity:.6,depthWrite:false}));}
  m.position.copy(p);const v=new V3().randomDirection().addScaledVector(up,1.2).normalize().multiplyScalar(kind<.45?3.5:kind<.75?2:.6);scene.add(m);DRILL.fx.push({m,v,a:0,life:kind<.45?.35:kind<.75?.8:.9,up,dust:kind>=.75});}
function drillFxTick(dt){for(const f of DRILL.fx){f.a+=dt;f.m.position.addScaledVector(f.v,dt);if(!f.dust)f.v.addScaledVector(f.up,-9.8*dt);else{f.m.scale.setScalar(1+f.a*2.5);f.m.material.opacity=.6*(1-f.a/f.life);}f.m.rotation.x+=dt*9;f.m.rotation.y+=dt*7;}
  DRILL.fx=DRILL.fx.filter(f=>{if(f.a<f.life)return true;scene.remove(f.m);if(f.dust)f.m.material.dispose();if(f.m.geometry!==DRILL_GEO)f.m.geometry.dispose();return false;});}
/* the motor: a sawtooth hum rising with speed through a body resonance, a high whine, and a grinding rasp while it bites */
function drillSound(on){const A=audio();if(on){if(!A||!SET.vol||DRILL.snd)return;const t=A.currentTime,out=A.createGain();out.gain.value=0;out.gain.setTargetAtTime(.55,t,.05);out.connect(sfxGain);
    const mo=A.createOscillator();mo.type='sawtooth';mo.frequency.setValueAtTime(70,t);mo.frequency.exponentialRampToValueAtTime(190,t+.35);const bp=A.createBiquadFilter();bp.type='bandpass';bp.frequency.value=700;bp.Q.value=1.4;const mg=A.createGain();mg.gain.value=.12;mo.connect(bp);bp.connect(mg);mg.connect(out);
    const wh=A.createOscillator();wh.type='sine';wh.frequency.setValueAtTime(600,t);wh.frequency.exponentialRampToValueAtTime(1900,t+.35);const wg=A.createGain();wg.gain.value=.025;wh.connect(wg);wg.connect(out);
    const nb=A.createBuffer(1,A.sampleRate,A.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const ns=A.createBufferSource();ns.buffer=nb;ns.loop=true;
    const nf=A.createBiquadFilter();nf.type='bandpass';nf.frequency.value=2400;nf.Q.value=.9;const ng=A.createGain();ng.gain.value=0;ns.connect(nf);nf.connect(ng);ng.connect(out);
    const am=A.createOscillator();am.frequency.value=31;const ag=A.createGain();ag.gain.value=.05;am.connect(ag);ag.connect(ng.gain);
    mo.start();wh.start();ns.start();am.start();DRILL.snd={A,out,mo,wh,ns,am,ng};}
  else{const S=DRILL.snd;if(!S)return;DRILL.snd=null;const t=S.A.currentTime;S.out.gain.setTargetAtTime(0,t,.08);S.mo.frequency.setTargetAtTime(60,t,.15);S.wh.frequency.setTargetAtTime(300,t,.15);for(const n of[S.mo,S.wh,S.ns,S.am])try{n.stop(t+.6);}catch(e){}}}
function drillSoundTick(on,bite){const S=DRILL.snd,t=S.A.currentTime;S.ng.gain.setTargetAtTime(bite?.11:0,t,.05);S.mo.frequency.setTargetAtTime(bite?150+Math.random()*25:190,t,.03);}

/* ---- swinging a tool at nothing (a click with no tree, rock or vein to work on): the same swing, a whoosh, no hit ---- */
function toolWhoosh(){try{noise(.24,1300,1.4,.12,'bandpass');tone(380,170,.22,'sine',.025);}catch(e){}}
function toolAirSwing(){if(!fp||fp.inRocket||fp.dive||fp.sit)return;const h=heldItem();
  if(h==='axe'&&AXE.tpl||h==='pickaxe'&&typeof PICK!=='undefined'&&PICK.tpl){toolSwing(h);return;}
  if(h==='drill'){if(!DRILL.on){DRILL.on={t:0,air:true};drillSound(true);}return;}
  if(h==='hammer'||h==='hoe'||h==='spear'){if(spearThrust<=0){spearThrust=.35;toolWhoosh();}}}
