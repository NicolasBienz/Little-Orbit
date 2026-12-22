/* ---------- the solar system: every world orbits one sun (ORB.S), on its own circle, the far ones slower (Kepler-ish:
   period ∝ radius^1.5), and spins on its own tilted axis. The world you're on stays put at the centre of the scene, so the
   others are drawn where they are now relative to it (orbRel, which posOf uses). Time is the real clock, so every visit and
   every telescope look agree. The circles come from where the worlds used to hang (measured from Provisional Home), pushed
   apart so no two orbits ever cross. Far-off copies are still built only on the side facing you: as they spin and orbit
   that side turns, and orbTick rebuilds the copy a few things per frame once it has turned ORB_REB away ---------- */
var ORB={S:new V3(-330,-20,90),T0:1800,list:null,key:'',rb:null};
var ORB_REB=.35,ORB_SPIN={home:360,pip:420,noir:540,store:1500,nhome:480,sparta:1900,maze:900,mining:600};
/* inner to outer, like the planets round a real sun: each world has its own ring, far enough from its neighbours'
   that two worlds are never close (gap ORB_GAP between their surfaces even when lined up), all in one flat plane.
   ORB_R: rough world radii. The innermost goes round in ORB_T0 seconds; the others take longer (period ∝ ring radius^1.5) */
var ORB_ORDER=['home','pip','nhome','noir','mining','sparta','store','maze'],ORB_R={home:10,pip:12,nhome:40,noir:25,mining:70,sparta:250,store:150,maze:100},ORB_R0=170,ORB_GAP=100,ORB_T0=420;
/* during a flight everything holds still (ORB.hold), so nothing drifts into the rocket's way */
function orbNow(){return ORB.hold||Date.now()/1000;}
function orbBase(id){if(id==='home')return new V3(0,0,0);const W=WORLDS[id];return W&&W.pos?W.pos:null;}
function orbAll(){const key=ORB_ORDER.map(id=>orbBase(id)?id:'-').join('|');if(ORB.list&&ORB.key===key)return ORB.list;
  const L={};let r=ORB_R0,prev=null;ORB_ORDER.forEach((id,i)=>{if(prev)r+=ORB_R[prev]+ORB_R[id]+ORB_GAP;prev=id;if(!orbBase(id))return;/* New Home's ring is kept even before it exists, so the outer rings never move */
    const h=Math.sin((i+1)*91.7)*43758.5453%1,ax=new V3(Math.sin(i*2.3+.4)*.22,1,Math.cos(i*1.7+.9)*.22).normalize();
    /* start positions spread round by the golden angle, so they begin on different sides of the sun */
    L[id]={r,ph:i*2.39996323+.7,y:0,T:ORB_T0*Math.pow(r/ORB_R0,1.5),spinT:ORB_SPIN[id]||480,ax,s0:Math.abs(h)*6.283};});
  ORB.list=L;ORB.key=key;return L;}
/* Settings → 'Show the orbit of every planet': the real circles the worlds travel on (orbAll), each in its planet's colour */
var ORB_LG=null,ORB_LK='';
function orbLinesTick(){const on=!!SET.orbits;if(!on){if(ORB_LG)ORB_LG.visible=false;return;}orbAll();
  if(!ORB_LG||ORB_LK!==ORB.key){if(ORB_LG)scene.remove(ORB_LG);ORB_LK=ORB.key;ORB_LG=new THREE.Group();for(const[id,o]of Object.entries(orbAll())){const pts=[];for(let k=0;k<=720;k++){const a=k/360*Math.PI;pts.push(new V3(o.r*Math.cos(a),o.y,o.r*Math.sin(a)));}
      const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:(typeof WORLD_DOT!=='undefined'&&WORLD_DOT[id]||['#ffffff'])[0],transparent:true,opacity:.9,depthWrite:false,fog:false,toneMapped:false}));l.frustumCulled=false;l.raycast=()=>{};ORB_LG.add(l);}scene.add(ORB_LG);}
  ORB_LG.visible=true;let cur='home';try{cur=here();}catch(e){}ORB_LG.position.copy(ORB.S).sub(orbPos(cur));}
function orbPos(id,t=orbNow()){const o=orbAll()[id];if(!o)return ORB.S.clone();const a=o.ph+2*Math.PI*t/o.T;return new V3(ORB.S.x+o.r*Math.cos(a),ORB.S.y+o.y,ORB.S.z+o.r*Math.sin(a));}
function orbRel(id,t=orbNow()){let cur='home';try{cur=here();}catch(e){}if(id===cur)return new V3();return orbPos(id,t).sub(orbPos(cur,t));}
/* how a world is turned on its own axis right now */
function orbSpin(id,t=orbNow()){const o=orbAll()[id];if(!o)return new THREE.Quaternion();return new THREE.Quaternion().setFromAxisAngle(o.ax,o.s0+2*Math.PI*((t/o.spinT)%1));}
/* the side of a world that faces you, in its own frame */
function orbFace(g){return g.position.clone().negate().normalize().applyQuaternion(g.quaternion.clone().invert());}
/* the flat snapshot hangs where the world is now, facing you */
var _om=new THREE.Matrix4();
function impPose(m){const g=m.g,c=g.position,dir=c.clone().negate().normalize();_om.lookAt(c.clone().add(dir),c,Math.abs(dir.y)>.95?new V3(1,0,0):new V3(0,1,0));m.imp.position.copy(c);m.imp.quaternion.setFromRotationMatrix(_om);}
/* rebuild a far-off copy whose lived-in side has turned away, a few things at a time (about 3 ms a frame) */
function orbTick(){if(ORB.rb){const B=ORB.rb;if(!minis.get(B.m.id)||B.m.g!==B.g){ORB.rb=null;return;}const t0=performance.now();
    while(performance.now()-t0<3){const r=miniCtx(B.m.st,B.g.userData.lf||[],()=>B.it.next());if(r.done){const g=B.g,old=g.userData.cont;
      if(old){g.remove(old);old.traverse(o=>{if(o.isMesh&&o.geometry)try{o.geometry.dispose();}catch(e){}});}g.add(B.out.g);g.userData.cont=B.out.g;g.userData.anims=B.out.anims;g.userData.face=B.face;
      if(B.m.layered)B.out.g.traverse(x=>x.layers.enable(SCOPE_L));ORB.rb=null;break;}}return;}
  for(const m of minis.values()){const g=m.g;if(!g.userData.culled||!g.userData.face)continue;const f=orbFace(g);
    if(f.angleTo(g.userData.face)>ORB_REB){const out={g:new THREE.Group(),anims:[]};ORB.rb={m,g,face:f,out,it:miniContent(m.st,f,true,out)};return;}}}
