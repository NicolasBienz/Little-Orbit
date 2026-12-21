/* ---------- the solar system: every world orbits one sun (ORB.S), on its own circle, the far ones slower (Kepler-ish:
   period ∝ radius^1.5), and spins on its own tilted axis. The world you're on stays put at the centre of the scene, so the
   others are drawn where they are now relative to it (orbRel, which posOf uses). Time is the real clock, so every visit and
   every telescope look agree. The circles come from where the worlds used to hang (measured from Provisional Home), pushed
   apart so no two orbits ever cross. Far-off copies are still built only on the side facing you: as they spin and orbit
   that side turns, and orbTick rebuilds the copy a few things per frame once it has turned ORB_REB away ---------- */
var ORB={S:new V3(-330,-20,90),T0:1800,list:null,key:'',rb:null};
var ORB_REB=.35,ORB_ORDER=['home','pip','noir','store','nhome','sparta','mining'],ORB_SPIN={home:360,pip:420,noir:540,store:1500,nhome:480,sparta:1900,mining:600};
function orbNow(){return Date.now()/1000;}
function orbBase(id){if(id==='home')return new V3(0,0,0);const W=WORLDS[id];return W&&W.pos?W.pos:null;}
function orbAll(){const key=ORB_ORDER.map(id=>{const b=orbBase(id);return b?b.toArray().join(','):'-';}).join('|');if(ORB.list&&ORB.key===key)return ORB.list;
  const L={},used=[];ORB_ORDER.forEach((id,i)=>{const b=orbBase(id);if(!b)return;const d=b.clone().sub(ORB.S);let r=Math.max(90,Math.hypot(d.x,d.z));
    /* keep 110 m (more for the big city) between any two circles */const gap=q=>(id==='store'||q.id==='store')?240:110;
    for(let k=0;k<20&&used.some(q=>Math.abs(q.r-r)<gap(q));k++)r+=60;used.push({id,r});
    const h=Math.sin((i+1)*91.7)*43758.5453%1,ax=new V3(Math.sin(i*2.3+.4)*.22,1,Math.cos(i*1.7+.9)*.22).normalize();
    /* where on its orbit each world is: spread round by the golden angle (the old fixed positions all sat on one side of the sun,
       so every planet started bunched together on the same side) */
    L[id]={r,ph:i*2.39996323+.7,y:d.y,T:ORB.T0*Math.pow(r/360,1.5),spinT:ORB_SPIN[id]||480,ax,s0:Math.abs(h)*6.283};});
  ORB.list=L;ORB.key=key;return L;}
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
