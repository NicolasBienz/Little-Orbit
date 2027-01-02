/* ---------- the solar system: every world, the one you're on too, goes round the one sun, each on its own circle, the far ones slower (Kepler:
   period ∝ radius^1.5), and turns on its own axis, which is what makes day and night. The world you're on is the still centre of the scene, so
   everything else is worked out from the sun's side (orbPos, orbQ) and then turned into that world's own view: the sun itself (orbSun, which
   skyUpdate in 00 draws and lights everything from), the other worlds (orbRel = posOf, orbSpin) and the orbit lines. So the sun in your sky is the
   very point they all circle. Time is the real clock plus what you've slept (profile.skyT), so visits, telescope and sky agree.
   THE USER (2 Jan 2027): never all in one line, never all at one speed; the outer ones slower. So each circle leans its own way (ORB_INC, orbLean) and the worlds run along them at ORB.TV · (r/r0)^1.5, quick enough to be seen
   overtaking each other. Seasons and days don't know: the whole world is turned along with its circle (orbTurn is in orbPos AND in orbQ), so its own sun goes as it always did; only o.T (the season's year) counts for that. Test: tools/worlds/orbits.js
   Far-off copies are still built only on the side facing you: as they turn, that side changes, and orbTick rebuilds the copy a few things per
   frame once it has turned ORB_REB away ---------- */
/* T0: the innermost world's year in seconds: a season lasts 17 minutes on Provisional Home, 45 on New Home (the user: slower orbits; it was 1200). Days (ORB_DAY) don't depend on it */
var ORB={T0:4080,/* the innermost world's way round, as it's seen */TV:600,list:null,key:'',rb:null,hold:0};
/* seconds from noon to noon */
var ORB_REB=.35,ORB_DAY={home:480,pip:420,nhome:480,noir:540,bolon:540,mining:600,mecharis:600,atlantis:600,magic:720,sparta:600,store:720,maze:600};
/* inner to outer: each world has its own ring, far enough from its neighbours' that two worlds are never close (gap ORB_GAP between their
   surfaces even when lined up), however the circles lean. ORB_R: rough world radii; SUN_R: the sun's. Worlds that don't exist (yet) keep their ring */
/* how far each circle leans (degrees), and towards where */
var ORB_INC={home:9,pip:27,nhome:14,noir:31,bolon:-24,mining:17,mecharis:38,atlantis:-35,magic:22,sparta:-15,store:34,maze:-29};
var ORB_ORDER=['home','pip','nhome','noir','bolon','mining','mecharis','atlantis','magic','sparta','store','maze'],ORB_R={home:10,pip:12,nhome:40,noir:64,bolon:80,mining:70,mecharis:140,atlantis:160,magic:110,sparta:250,store:150,maze:100},ORB_R0=300,ORB_GAP=100,SUN_R=20;
/* during a flight everything holds still (ORB.hold), so nothing drifts into the rocket's way */
function orbNow(){return ORB.hold||Date.now()/1000+((typeof profile!=='undefined'&&profile&&profile.skyT)||0);}
function orbBase(id){if(id==='home')return new V3(0,0,0);const W=WORLDS[id];return W&&W.pos?W.pos:null;}
function orbAll(){const key=ORB_ORDER.map(id=>orbBase(id)?id:'-').join('|');if(ORB.list&&ORB.key===key)return ORB.list;
  const L={},Y=new V3(0,1,0);let r=ORB_R0,prev=null;ORB_ORDER.forEach((id,i)=>{if(prev)r+=ORB_R[prev]+ORB_R[id]+ORB_GAP;prev=id;if(!orbBase(id))return;
    /* ax: its axis, nearly upright (a little tilt: seasons). b: where that axis comes out of the world itself, well away from the spot at (0,1,0) where
       houses and landings are, so days there are proper days with the sun high at noon */
    const h=Math.abs(Math.sin((i+1)*91.7)*43758.5453%1),ax=new V3(Math.sin(i*2.3+.4)*.17,1,Math.cos(i*1.7+.9)*.17).normalize(),b=new V3(Math.cos(i*1.3+.6)*.954,.30,Math.sin(i*1.3+.6)*.954).normalize(),T=ORB.T0*Math.pow(r/ORB_R0,1.5),day=ORB_DAY[id]||480;
    /* start positions spread round by the golden angle, so they begin on different sides of the sun. w: how fast it turns so that a day lasts `day` */
    L[id]={r,ph:i*2.39996323+.7,T,day,ax,q0:new THREE.Quaternion().setFromUnitVectors(b,ax),s0:h*6.283,tv:ORB.TV*Math.pow(r/ORB_R0,1.5),lean:new THREE.Quaternion().setFromAxisAngle(new V3(Math.cos(i*1.9+.5),0,Math.sin(i*1.9+.5)),(ORB_INC[id]||0)*Math.PI/180),w:2*Math.PI*(1/day-1/T)};});
  ORB.list=L;ORB.key=key;return L;}
const _orbA=t=>2*Math.PI*(t%1);
/* the Orbit Stopper (13zy-orbstop): a world that stands still on its ring. Its year goes by orbT(id,t) instead of t: profile.orbS[id] = {l seconds stood still before, a since when (orbNow), e until when, 0 = it still does}. Its days go on */
function orbS(id){return id==='friend'?(typeof COW!=='undefined'&&COW.sk&&COW.sk.o)||null:(typeof profile!=='undefined'&&profile&&profile.orbS&&profile.orbS[id])||null;}
function orbT(id,t){const s=orbS(id);return!s?t:t<s.a?t-s.l:s.e&&t>=s.e?t-s.l-(s.e-s.a):s.a-s.l;}
/* the seasons' year → the way it is really seen going: further along its circle (radians), and leaning */
function orbTurn(o,t){return new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),_orbA(t/o.T)-_orbA(t/o.tv)).premultiply(o.lean);}
/* where a world is, with the sun at the middle */
function orbPos(id,t=orbNow()){const o=orbAll()[id];if(!o)return new V3(ORB_R0,0,0);t=orbT(id,t);const a=o.ph+_orbA(t/o.T);return new V3(o.r*Math.cos(a),0,o.r*Math.sin(a)).applyQuaternion(orbTurn(o,t));}
/* how a world is turned, seen from outside */
function orbQ(id,t=orbNow()){const o=orbAll()[id];if(!o)return new THREE.Quaternion();return new THREE.Quaternion().setFromAxisAngle(o.ax,o.s0+_orbA(t/o.day)-_orbA(orbT(id,t)/o.T)).multiply(o.q0).premultiply(orbTurn(o,orbT(id,t)));}
const orbHere=()=>{try{return here();}catch(e){return'home';}};
/* the turn from the outside view into the view from the world you're on */
function orbView(t=orbNow()){return orbQ(orbHere(),t).invert();}
/* the sun's middle, seen from the world you're on */
function orbSun(t=orbNow()){return orbPos(orbHere(),t).negate().applyQuaternion(orbView(t));}
/* up out of the plane the worlds circle in, as you see it: snapshots of far worlds keep this way up */
function orbUp(){return new V3(0,1,0).applyQuaternion(orbView());}
/* Settings → 'Show the orbit of every planet': the real circles the worlds travel on (orbAll), each in its planet's colour */
var ORB_LG=null,ORB_LK='';
function orbLinesTick(){const on=!!SET.orbits;if(!on){if(ORB_LG)ORB_LG.visible=false;return;}orbAll();
  if(!ORB_LG||ORB_LK!==ORB.key){if(ORB_LG)scene.remove(ORB_LG);ORB_LK=ORB.key;ORB_LG=new THREE.Group();for(const[id,o]of Object.entries(orbAll())){const pts=[];for(let k=0;k<=720;k++){const a=k/360*Math.PI;pts.push(new V3(o.r*Math.cos(a),0,o.r*Math.sin(a)));}
      const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:(typeof WORLD_DOT!=='undefined'&&WORLD_DOT[id]||['#ffffff'])[0],transparent:true,opacity:.9,depthWrite:false,fog:false,toneMapped:false}));l.frustumCulled=false;l.raycast=()=>{};l.quaternion.copy(o.lean);ORB_LG.add(l);}scene.add(ORB_LG);}
  ORB_LG.visible=true;ORB_LG.position.copy(orbSun());ORB_LG.quaternion.copy(orbView());}
/* another world's middle, and how it's turned, seen from the world you're on */
function orbRel(id,t=orbNow()){const cur=orbHere();if(id===cur)return new V3();return orbPos(id,t).sub(orbPos(cur,t)).applyQuaternion(orbView(t));}
function orbSpin(id,t=orbNow()){return orbView(t).multiply(orbQ(id,t));}
/* the side of a world that faces you, in its own frame */
function orbFace(g){return g.position.clone().negate().normalize().applyQuaternion(g.quaternion.clone().invert());}
/* the flat snapshot hangs where the world is now, facing you */
var _om=new THREE.Matrix4();
function orbUp2(){return new V3(1,0,0).applyQuaternion(orbView());}
function impPose(m){const g=m.g,c=g.position,dir=c.clone().negate().normalize();const u=orbUp();_om.lookAt(c.clone().add(dir),c,Math.abs(dir.dot(u))>.97?orbUp2():u);m.imp.position.copy(c);m.imp.quaternion.setFromRotationMatrix(_om);}
/* rebuild a far-off copy whose lived-in side has turned away, a few things at a time (about 3 ms a frame) */
function orbTick(){if(LND.on/* the landing first: nobody sees the sky yet */||ORB.rb&&TRD.it&&!intro&&!flight&&!TRD.odd)return;if(ORB.rb){const B=ORB.rb;if(!minis.get(B.m.id)||B.m.g!==B.g){ORB.rb=null;return;}const t0=performance.now();
    while(performance.now()-t0<3){const r=miniCtx(B.m.st,B.g.userData.lf||[],()=>B.it.next());if(r.value==='sty')return;if(r.done){const g=B.g,old=g.userData.cont;
      if(old){g.remove(old);old.traverse(o=>{if(o.isMesh&&o.geometry)try{o.geometry.dispose();}catch(e){}});}g.add(B.out.g);g.userData.cont=B.out.g;g.userData.anims=B.out.anims;g.userData.face=B.face;
      B.m.ok=B.m.ask=0;if(B.m.layered)B.out.g.traverse(x=>x.layers.enable(SCOPE_L));if(g.userData.lazy){g.userData.lazy=0;B.m.snapT=1e9;}ORB.rb=null;break;}}return;}
  for(const m of minis.values()){const g=m.g;if(!g.userData.culled||!g.userData.face)continue;const f=orbFace(g);
    if(g.userData.lazy||!PREP.it&&f.angleTo(g.userData.face)>ORB_REB){const out={g:new THREE.Group(),anims:[],wait:1};ORB.rb={m,g,face:f,out,it:miniContent(m.st,f,true,out)};return;}}}
