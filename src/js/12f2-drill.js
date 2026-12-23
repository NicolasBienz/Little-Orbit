/* ---------- the drill: a jackhammer you ride ----------
   Little's version of the one in Club Penguin: a fat yellow body with a steel handle on each side, a gauge, a headlamp, an exhaust pipe with a
   chattering flap, foot pegs, a red spring and a chisel with an arrow tip (models/drill.glb, blender/drill/make_drill.py).
   You craft it (12: RECIPES), or find one in the crate by the landing spot on the Mining facilities (E opens it). With it in hand, E or a click on a
   mineral vein (on the hills and along the tunnel walls) drills it for a couple of seconds, and you get iron ore, copper ore, gold nuggets or
   crystals. A drilled vein grows back in a few minutes.
   Here: the model, first person, the veins, the crate, what a drilling pays, chips, smoke and sound. How Little carries it and rides it: 12s7.
   Everything that moves on it comes from one clock, `drillBeat`, so the chisel, the spring, his bounce, the noise and the smoke stay together. */
INV.push(['drill','Drill'],['iron','Iron ore'],['copper','Copper ore'],['gold','Gold nuggets'],['crystal','Crystals']);
Object.assign(ICON,{drill:'🛠️',iron:'🟤',copper:'🟠',gold:'🟡',crystal:'💎'});
HOT_ORDER.splice(2,0,'drill');for(const k of['drill','iron','copper','gold','crystal'])profile.res[k]=profile.res[k]||0;
var MINERALS={iron:{name:'Iron ore',col:'#8a5a3c',fleck:'#c9b8a8',n:[2,3]},copper:{name:'Copper ore',col:'#d9773a',fleck:'#3fbfa8',n:[2,3]},
  gold:{name:'Gold nuggets',col:'#f2c43a',fleck:'#fff1a8',n:[1,2]},crystal:{name:'Crystals',col:'#a46cf2',fleck:'#7af0ff',n:[1,2]}};
var DRILL={on:null,fx:[],vm:null,fist:null,puffs:[],rev:0,n:0,set:0};
/* the user's fist glove (blender/fist from models/hands/fist.glb) closes round the drill's grip in first person */
loadModel('fist','fist.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh&&!DRILL.fist){const g=floatGeo(o.geometry.clone());g.applyMatrix4(o.matrixWorld);g.computeVertexNormals();DRILL.fist=g;}});});
/* ---- the model ---- 1 tall, the chisel's tip at the origin, the rider behind it (-z). userData.P: its moving parts (machineModel, 12zs) */
loadModel('drill','drill.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(!o.isMesh)return;o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();
  const p=o.userData.pivot;if(p)o.geometry.translate(-p[0],-p[1],-p[2]);});});
var DRILL_AT={hand:.335,y:.783,z:-.008,peg:new V3(.2,.492,-.045),spring:.115,pipe:new V3(-.27,1.04,.105)};
function drillModel(){const g=new THREE.Group();g.userData.P=machineModel('drill',g);return g;}
/* how it stands at time t of a drilling that lasts `dur`: on 0..1 (he's on it and it's hammering), hop (jumping on, jumping off), b 0..1 the body
   thrown up by the blow, n the number of the blow. t null: in his hands, the engine just ticking over */
const DRILL_HZ=9.2,DRILL_ON=.34,DRILL_OFF=.34;
function drillBeat(t,dur){const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};if(t==null)return{ride:0,on:0,hop:0,b:0,n:-1,p:0};if(dur==null||dur>1e5)dur=t+9;/* no end yet */
  const a=sm(0,DRILL_ON*.8,t),z=sm(dur-DRILL_OFF*.85,dur,t),on=sm(DRILL_ON*.7,DRILL_ON*1.15,t)*(1-sm(dur-DRILL_OFF-.10,dur-DRILL_OFF,t)),p=Math.max(0,t-DRILL_ON*.7)*DRILL_HZ;
  return{ride:a*(1-z),on,hop:Math.sin(Math.PI*Math.min(1,t/DRILL_ON))+.8*Math.sin(Math.PI*Math.max(0,Math.min(1,(t-dur+DRILL_OFF)/DRILL_OFF))),b:Math.pow(Math.abs(Math.sin(Math.PI*p)),.7),n:on>.3?Math.floor(p):-1,p};}
/* its moving parts for this frame. lift: how far the body is above where it rests on the chisel (model units), rev 0..1 the engine */
function drillPose(g,lift,rev,on){const P=g&&g.userData.P;if(!P||!P.Chisel)return;const t=performance.now()/1000,put=Math.max(0,Math.sin(t*19))*(1-rev);
  machSlide(P.Chisel,-lift);if(P.Spring){P.Spring.w.scale.y=Math.max(.35,1+lift/DRILL_AT.spring);P.Spring.w.scale.x=P.Spring.w.scale.z=1-.12*Math.max(-1,Math.min(1,lift/DRILL_AT.spring));}
  machSpin(P.Needle,1.7-2.9*rev+.10*Math.sin(t*41)*(rev+.15)+.05*Math.sin(t*23));machSpin(P.Flap,-(.12+.35*put+rev*(.55+.45*Math.sin(t*70))));machSpin(P.Lever,-.22*Math.min(1,rev*1.4));machGlow(P.Glow,.85+.55*rev+.1*Math.sin(t*50)*rev);}
/* ---- in your hands, first person: both fists on the side handles, looking down over the lid along the chisel (vmCam) ---- */
/* where a fist's hole is and how it leans: also used by 12s5's hands */
var FIST_AT={s:.62,hole:new V3(0,.035,-.012),tilt:-.22};
function drillVM(){if(DRILL.vm)return DRILL.vm;if(!DRILL.fist||typeof uvFist!=='function')return null;const g=DRILL.vm=new THREE.Group(),d=drillModel(),b=new THREE.Group();b.add(d);g.add(b);d.scale.setScalar(DVM.s);d.rotation.y=Math.PI;d.position.y=-DRILL_AT.y*DVM.s;
  const R=uvFist(),L=uvFist();L.scale.z=-1;g.add(R,L);const arm=[0,1].map(()=>{const a=new THREE.Mesh(new THREE.BufferGeometry(),ARM_M),k=new THREE.Mesh(a.geometry,INK_ARM);a.add(k);g.add(a);return a;});
  Object.assign(g.userData,{d,b,R,L,arm});for(const h of[R,L,...arm])h.traverse(o=>{o.userData.fpHand=true;});g.traverse(o=>{o.frustumCulled=false;});g.visible=false;vmCam.add(g);return g;}
var DVM={s:.46,e:0,sx:0,sv:0,tl:.80,q:new THREE.Quaternion()};
function drillVMPose(g,dt,K){const D=g.userData,t=performance.now()/1000,mv=fp&&(keys.has('KeyW')||keys.has('KeyS')||keys.has('KeyA')||keys.has('KeyD'))&&!K.ride?1:0,X=DVM;ARM_M.uniforms.uCol.value.set(fpArmCol());
  /* a spring for the recoil: each blow kicks it, and when it's over it rocks back to rest */
  if(K.n>=0&&K.n!==X.n)X.sv+=1.5+.7*Math.random();X.n=K.n;X.sv+=(-190*X.sx-13*X.sv)*dt;X.sx+=X.sv*dt;
  const r=K.ride,on=K.on,j=on*.0055,rj=()=>(Math.random()-.5)*2,put=.0016*Math.sin(t*38)*(1-on),wk=Math.sin(t*9)*mv,lift=K.b*on*.050;
  const tl=.92+.26*r-.10*X.sx*8*.12+.05*K.hop*(1-r),y=-.315+.075*r-.36*(1-X.e)+.10*K.hop*(1-on)*.5+lift*.95-.016*on+put+.007*Math.abs(wk)+.005*Math.sin(t*1.9)*(1-on);
  g.position.set(.010*wk+rj()*j,y+rj()*j,-.50-.03*r-X.sx*.12);
  D.b.rotation.set(tl+rj()*.012*on,.05*Math.sin(t*5.1)*on+.02*wk,.045*Math.sin(t*7.7)*on+rj()*.014*on+.02*wk+put*2,'XYZ');
  drillPose(D.d,lift/X.s*1.25+K.on*-.02,Math.max(on,.25*K.ride),on);D.b.updateMatrix();
  for(let i=0;i<2;i++){const s=i?-1:1,H=i?D.L:D.R,ax=new V3(s,-.14,0).applyQuaternion(D.b.quaternion).normalize(),y1=ax.clone().negate(),back=new V3(s*.16,-.50,.85);back.addScaledVector(y1,-back.dot(y1)).normalize();
    const x1=back.clone().negate(),q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x1,y1,new V3().crossVectors(x1,y1)));
    H.position.set(s*DRILL_AT.hand*X.s,-.004,-DRILL_AT.z*X.s).applyMatrix4(D.b.matrix).add(new V3(rj()*j*.5,rj()*j*.5,0));H.quaternion.copy(q);H.updateMatrix();
    uvArm(i,H,new V3(s*.36,-.44,.36),false,D.arm);}}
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
    const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#1c1c20';x.font='900 52px Fredoka,system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('DRILL',146,58);x.lineWidth=5;x.strokeStyle='#1c1c20';x.lineJoin=x.lineCap='round';x.fillStyle='#ffcf1c';x.beginPath();x.moveTo(18,46);x.lineTo(62,46);x.moveTo(40,72);x.lineTo(40,90);x.stroke();x.beginPath();x.moveTo(26,30);x.lineTo(54,30);x.lineTo(50,72);x.lineTo(30,72);x.closePath();x.fill();x.stroke();x.fillStyle='#1c1c20';x.beginPath();x.moveTo(32,86);x.lineTo(48,86);x.lineTo(40,98);x.fill();x.font='600 22px Fredoka,system-ui';x.fillText('⚠ MINING CO.',146,104);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const lab=new THREE.Mesh(new THREE.PlaneGeometry(.6,.3),new THREE.MeshBasicMaterial({map:t,transparent:true}));lab.position.set(0,.25,.281);lab.userData.ink=1;g.add(lab);
    const lid=new THREE.Group();lid.position.set(0,.5,-.28);g.add(lid);bx(lid,.92,.05,.57,W,0,.025,.28);const open=drillBoxTaken();lid.rotation.x=open?-1.9:0;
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
/* taken already? (saves from before the drill could be crafted: having one means it came from here) */
function drillBoxTaken(){return !!profile.drillBox||(profile.res.drill||0)>0&&!profile.drillMade;}
function drillBoxOpen(k){if(drillBoxTaken()){toast('The crate is empty · you already took what was in it');return;}
  const had=(profile.res.drill||0)>0,R_=profile.res;profile.drillBox=1;if(had){R_.iron=(R_.iron||0)+4;R_.copper=(R_.copper||0)+2;}else R_.drill=1;
  saveProfile();try{renderInv();renderHot();if(!had)hotUse('drill');}catch(e){}
  removeObj('items',k);addObj('items',k,state.items[k]);try{sample('foley-wood-slide',{rate:.9,g:.6});sample('mechanical-latch-heavy',{at:.12,rate:.8,g:.7});drillPutt(.35,5);}catch(e){}
  toast(had?'Another drill, but yours is still good · you take it apart for 4 iron ore and 2 copper ore':'You found the Drill! · aim at a mineral vein and right click to drill out ore, gold and crystals',true);try{xpGain(20);}catch(e){}}
/* ---- drilling a vein (harvest in 10 calls drillStart) ---- */
const DRILL_T=2.1;
function drillStart(x){if(DRILL.on)return true;
  /* still in the bag (the hotbar was full): it swaps places with something on the hotbar that isn't a tool */
  if(!profile.hot.includes('drill')){const junk=k=>!k||!['axe','pickaxe','spear','hoverboard','hoe','hammer','drill'].includes(k);let i=profile.hot.findIndex(k=>!k);if(i<0&&junk(profile.hot[profile.hotSel||0]))i=profile.hotSel||0;if(i<0)i=profile.hot.findIndex(junk);if(i<0)i=5;profile.hot[i]='drill';hotSync();bagSync();hotSig='';renderHot();}
  hotUse('drill');const C=DRILL.on={t:0,x,rec:x.rec,key:x.key,min:MINERALS[x.rec.min]?x.rec.min:'iron',dur:DRILL_T,face:0};
  const o=objs.items.get(C.key);if(o&&fp)drillStepUp(C,o.getWorldPosition(new V3()),1.15);
  return true;}
/* on foot he turns to what he drills and steps up to it (as far as `gap` metres), so the chisel comes down where it should */
function drillStepUp(C,w,gap){const up=fp.p.clone().normalize(),wd=w.clone().normalize(),to=wd.clone().addScaledVector(up,-wd.dot(up)),fw=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize();C.at=w;if(to.length()*R<.05)return;to.normalize();C.face=Math.atan2(new V3().crossVectors(fw,to).dot(up),fw.dot(to));
    const d=up.angleTo(wd)*R;if(fp.tp&&d>gap&&!fp.jy&&!fp.swim){C.from=up;C.to=up.clone().applyAxisAngle(new V3().crossVectors(up,wd).normalize(),Math.min(1.2,d-gap)/R).normalize();}}
/* ---- drilling without an end or a payout (the iceberg in Neon City): the same hop on, blows, noise and dust until drillHoldEnd().
   o = {p: the point on the ground (V3, world), tint: colour of the chips, tick(dt): called every frame while the chisel is going, end(): it's over}.
   `DRILL.hold` is true from the start until he begins to hop off. It ends by itself when you walk off or jump, swim, sit, go down, fly, open a panel or
   put the drill away. What another player's avatar needs to show it: `drillSwing()` → st.swing {kind:'drill',t,dur,face} (dur null = no end yet) with st.held 'drill' */
function drillHoldStart(o){if(DRILL.on||!fp||heldItem()!=='drill'||drillCant())return false;const C=DRILL.on={t:0,hold:o,tint:o.tint||'#cfeeff',min:'iron',dur:1e9,face:0};if(o.p)drillStepUp(C,o.p.clone(),.25);return true;}
function drillHoldEnd(){const C=DRILL.on;if(!C||!C.hold||C.off)return;C.off=1;C.dur=C.t+(C.t<DRILL_ON?.01:DRILL_OFF+.10);}
function drillCant(){return !fp||!!(fp.swim||fp.sit||fp.dive||fp.inRocket||fp.board||fp.roll||fp.wr||fp.hs||flight||VIT.down||NEED.trip||ZEN.k||mousePanel());}
function drillSwing(){const D=DRILL.on;return D?{kind:'drill',t:D.t,dur:D.dur<1e5?D.dur:null,face:D.face||0}:null;}
Object.defineProperty(DRILL,'hold',{get(){const C=DRILL.on;return !!(C&&C.hold&&!C.off);}});
function drillEnd(ok){const C=DRILL.on;DRILL.on=null;if(C)drillVeinBack(C);if(C&&C.hold){if(C.hold.end)try{C.hold.end();}catch(e){console.error(e);}return;}if(!ok||!C)return;const R_=profile.res,D=MINERALS[C.min],n=D.n[0]+Math.floor(Math.random()*(D.n[1]-D.n[0]+1));
  R_[C.min]=(R_[C.min]||0)+n;C.rec.t0=Date.now();saveProfile();save();try{renderInv();}catch(e){}toast(`+${n} ${D.name.toLowerCase()}`,true);try{xpGain(8);}catch(e){}}
function drillTick(dt,vmHeld){const held=fp?heldItem():null,vm=held==='drill'||DVM.e>.02?drillVM():DRILL.vm,C=DRILL.on;
  if(C&&C.hold&&!C.off){if(drillCant()){drillEnd(false);}else if(C.t>.6&&(fp.jy||['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(k=>keys.has(k))))drillHoldEnd();}
  if(C&&DRILL.on===C){C.t+=dt;if(C.to&&fp&&C.t<.32)fp.p.copy(C.from).lerp(C.to,ease(Math.min(1,C.t/.28))).normalize();if(!fp||held!=='drill'||fp.swim||fp.sit||VIT.down||C.t>C.dur)drillEnd(!C.air&&C.t>C.dur&&held==='drill');}
  const D=DRILL.on,K=drillBeat(D?D.t:null,D?D.dur:0),show=vmHeld==='drill';DVM.e+=((show?1:0)-DVM.e)*Math.min(1,dt*9);if(!show&&DVM.e<.3)DVM.e=0;
  if(vm){vm.visible=show;if(show)drillVMPose(vm,Math.min(dt,.03),K);}
  /* taken in hand: it coughs into life */
  if(held!==DRILL.was){DRILL.was=held;if(held==='drill'&&!D)drillPutt(.22,4);}
  /* the blows: noise, chips and dust where the chisel goes in, a puff out of the pipe */
  if(D){if(D.t-dt<=.02&&D.t>0)drillPutt(.5,3,.09);if(K.n>=0&&K.n!==DRILL.n)drillBlow(D,K);if(D.at&&K.on>.1){const o=objs.items.get(D.key);if(o){if(!D.q0){D.o=o;D.q0=o.quaternion.clone();}if(D.o===o)o.quaternion.copy(D.q0).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((Math.random()-.5)*.05*K.on,0,(Math.random()-.5)*.05*K.on)));}}
    if(D.hold&&K.on>.5&&D.hold.tick)try{D.hold.tick(dt);}catch(e){console.error(e);}
    if(!D.end&&D.t>D.dur-DRILL_OFF){D.end=1;drillVeinBack(D);sample('move-spring',{rate:1.5,g:.16,dur:.5});if(D.at)for(let i=0;i<9;i++)drillFx(drillHit(D),fp.p.clone().normalize(),D.min,.5,D.tint);drillPutt(.35,4,.13);}}
  else if(held==='drill'&&!fp.inRocket){/* ticking over: a small puff now and then */DRILL.idle=(DRILL.idle||0)-dt;if(DRILL.idle<=0){DRILL.idle=.55+.5*Math.random();drillSmoke(.45);}}
  DRILL.n=K.n;drillFxTick(dt);}
/* the vein stands still again */
function drillVeinBack(C){if(C.o&&C.q0)C.o.quaternion.copy(C.q0);C.q0=null;C.o=null;}
/* where the chisel strikes: under him in third person, in the side of the vein facing you in first */
function drillHit(D){const up=fp.p.clone().normalize(),g=fp.p.clone().multiplyScalar(R+(fp.y||0));
  if(fp.tp&&TOON.av&&TOON.av.drTip)return TOON.av.drTip.clone();if(D.hold&&D.at)return D.at.clone().addScaledVector(up,.03);if(D.at){const m=g.clone().sub(D.at),l=m.length();return D.at.clone().addScaledVector(m,Math.min(.62,.5*l)/Math.max(l,.01)).addScaledVector(up,.42+.16*Math.random()).add(new V3().randomDirection().multiplyScalar(.22));}
  const f=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize();return g.addScaledVector(f,1.1);}
function drillBlow(D,K){const up=fp.p.clone().normalize(),p=drillHit(D);drillHitSound(K.on,!!D.at);if(K.n%3===0)drillSmoke(1);
  if(D.at)for(let i=0;i<4;i++)drillFx(p,up,D.min,1,D.tint);if(K.n%2===0)drillPuff(p.clone().addScaledVector(up,.03),up.clone().multiplyScalar(.35).add(new V3().randomDirection().addScaledVector(up,-.2).multiplyScalar(1.1)),D.tint&&D.hold?0xeaf6ff:D.at?0xcdbfa8:0xe3dccb,.075+.05*Math.random(),.5);
  D.kick=.010;}
/* cartoon smoke: a round inked puff that swells as it leaves, slows down, and shrinks to nothing */
var DPUFF=null;
function drillPuff(p,v,col,s,life){if(!DPUFF){/* three lumps, like a comic's puff */const ge=mergeGeometries([[0,-.05,0,.78],[.62,.12,.1,.52],[-.58,.02,.16,.56],[.08,.55,-.1,.56],[.05,.0,-.6,.5]].map(([x,y,z,r])=>new THREE.SphereGeometry(r,16,12).translate(x,y,z)));DPUFF={ge,m:{},ink:new THREE.MeshBasicMaterial({color:0x17131f,side:THREE.BackSide})};}
  let f=DRILL.puffs.find(q=>!q.g.visible);if(!f){if(DRILL.puffs.length>=26)return;const g=new THREE.Group(),a=new THREE.Mesh(DPUFF.ge),k=new THREE.Mesh(DPUFF.ge,DPUFF.ink);a.userData.own=1;k.scale.setScalar(1.12);k.userData.ink=1;g.add(a,k);g.traverse(o=>{o.castShadow=false;o.raycast=()=>{};});scene.add(g);f={g,a};DRILL.puffs.push(f);}
  f.a.material=DPUFF.m[col]||(DPUFF.m[col]=new THREE.MeshToonMaterial({color:col,gradientMap:toonGrad,emissive:col,emissiveIntensity:.18}));f.g.position.copy(p);f.g.quaternion.random();f.w=(Math.random()-.5)*3;f.v=v;f.t=0;f.s=s;f.l=life;f.g.scale.setScalar(.001);f.g.visible=true;}
/* out of the exhaust. First person: from beside the lid, so you see it drift off */
function drillSmoke(k){if(!fp)return;const up=fp.p.clone().normalize();let p,sd;
  if(fp.tp){const T=TOON.av,o=T&&T.held&&T.held.k==='drill'&&T.held.o;if(!o||!o.visible||!avatar.visible)return;p=DRILL_AT.pipe.clone().applyMatrix4(o.matrixWorld);sd=new V3(-1,0,.2).transformDirection(o.matrixWorld);}
  else{if(k<1)return;p=new V3(.30,-.24,-.8).applyMatrix4(camera.matrixWorld);sd=new V3(.5,.1,-.4).transformDirection(camera.matrixWorld);}
  drillPuff(p,up.clone().multiplyScalar(.45+.3*Math.random()).addScaledVector(sd,.9+.5*Math.random()),k<1?0xf6f1e6:0xd9d4cc,(.045+.030*Math.random())*(k<1?.7:1.1),.9);}
const DRILL_SPARK=new THREE.MeshBasicMaterial({color:new THREE.Color(1,.75,.3).multiplyScalar(2),toneMapped:false}),DRILL_GEO=new THREE.BoxGeometry(.02,.02,.06);
var DRCH={};function drillChip(c){return DRCH[c]||(DRCH[c]=toonMat(c));}
function drillFx(p,up,min,far,tint){const kind=Math.random()*(far===.5?.7:.8);let m;
  if(kind<.45){m=new THREE.Mesh(DRILL_GEO,DRILL_SPARK);}else if(kind<.75){m=new THREE.Mesh(new THREE.TetrahedronGeometry(.03+.03*Math.random(),0),drillChip(tint||MINERALS[min].col));}else{m=new THREE.Mesh(new THREE.SphereGeometry(.05,6,5),new THREE.MeshBasicMaterial({color:0xb8aa96,transparent:true,opacity:.6,depthWrite:false}));}
  m.position.copy(p);const v=new V3().randomDirection().addScaledVector(up,1.2).normalize().multiplyScalar(kind<.45?3.5:kind<.75?2.4:.6);scene.add(m);DRILL.fx.push({m,v,a:0,life:kind<.45?.35:kind<.75?.8:.9,up,dust:kind>=.75});}
function drillFxTick(dt){for(const f of DRILL.puffs){if(!f.g.visible)continue;f.t+=dt/f.l;if(f.t>=1){f.g.visible=false;continue;}f.v.multiplyScalar(Math.pow(.18,dt));f.g.position.addScaledVector(f.v,dt);f.g.rotateZ(f.w*dt);const t=f.t;f.g.scale.setScalar(f.s*(t<.55?.4+1.1*Math.sin(t/.55*Math.PI/2):1.5*(1-Math.pow((t-.55)/.45,1.6)))+.0005);}
  for(const f of DRILL.fx){f.a+=dt;f.m.position.addScaledVector(f.v,dt);if(!f.dust)f.v.addScaledVector(f.up,-9.8*dt);else{f.m.scale.setScalar(1+f.a*2.5);f.m.material.opacity=.6*(1-f.a/f.life);}f.m.rotation.x+=dt*9;f.m.rotation.y+=dt*7;}
  DRILL.fx=DRILL.fx.filter(f=>{if(f.a<f.life)return true;scene.remove(f.m);if(f.dust)f.m.material.dispose();if(f.m.geometry!==DRILL_GEO)f.m.geometry.dispose();return false;});}
/* the sound, all recorded: steel on rock for every blow, the works rattling after it, and the engine's putter in between (a truck's, played fast) */
function drillHitSound(k,rock){const r=.94+Math.random()*.12;sample('mechanical-latch-heavy',{rate:1.25*r,g:.34*k,dur:.13});sample(rock?'impact-medium-soft':'impact-light-soft',{rate:(rock?1.15:.9)*r,g:.62*k,dur:.16});
  if(rock)sample('impact-deep-hard',{rate:2.3*r,g:.13*k,dur:.20});if(DRILL.n%2)sample('mechanical-ratchet-heavy',{at:.045,rate:1.9*r,g:.14*k,off:.1,dur:.10});sample('bol-engine',{rate:2.1*r,g:.22*k,off:.4+Math.random()*2,dur:.24});}
function drillPutt(g,n,gap=.12){for(let i=0;i<n;i++)sample('bol-engine',{at:i*gap*(1+.12*Math.random()),rate:1.75+.1*Math.random(),g:g*(1-.12*i),off:.3+Math.random()*2.4,dur:.15});}

/* ---- swinging a tool at nothing (a click with no tree, rock or vein to work on): the same swing, a whoosh, no hit ---- */
function toolWhoosh(){try{noise(.24,1300,1.4,.12,'bandpass');tone(380,170,.22,'sine',.025);}catch(e){}}
function toolAirSwing(){if(!fp||fp.inRocket||fp.dive||fp.sit)return;const h=heldItem();
  if(h==='axe'&&AXE.tpl||h==='pickaxe'&&typeof PICK!=='undefined'&&PICK.tpl){toolSwing(h);return;}
  if(h==='drill'){if(!DRILL.on&&!drillCant())DRILL.on={t:0,air:true,dur:1.25,face:0};return;}
  if(h==='hammer'||h==='hoe'||h==='spear'){if(spearThrust<=0){spearThrust=.35;toolWhoosh();}}}
