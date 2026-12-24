/* ---------- Sparta (13f): a 500 m battle planet, made anew every time you fly there ----------
   spartaNew() builds the world: sun-baked ground (planet shader's uDry), a few lakes, olive-dark pines, boulders, broken
   column ruins, and one safe spot where you land: a round stone plaza ringed by columns with two braziers ('ssafe'). Enemies
   (spartan soldiers, simple toon models with ink) roam everywhere else; exactly one boss waits in a ring of columns on the
   far side. Enemies aren't saved: they're spawned when you arrive (spartaTick) and cleared when you leave.
   Enemies: wander; chase you when you're near and outside the safe spot (not while you meditate: playerIgnored); never step
   onto the plaza; knock you back when they reach you. The water shot (12y) hits them through ENEMIES: soldiers take 3 hits,
   the boss 30; a beaten soldier topples and another turns up somewhere else a while later. Far-off ones are hidden and still */
var SPARTA_POS=new THREE.Vector3(250,-70,-205),SPKEY='neon-orbit-sparta-v1',SP_SAFE_R=13,SP_N=140;
var SP={cur:null,live:false,list:[],boss:null,inSafe:null,hitT:0,g:null,respawn:[]};
function spartaState(){if(!SP.cur)SP.cur=spartaNew();return SP.cur;}
function spartaNew(){const size=500,R0=size/2,keepR=R;
  const s={v:2,size,theme:'earth',sparta:1,name:'Sparta',credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{},water:{v:6,lakes:[],rivers:[],target:.05},nature:1,loose:1,plantsV:99};
  R=R0;try{genWater(s);let n=0;const things=[];
    const ok=(d,r)=>waterDist(d,s.water)>r+1.5&&!things.some(([p,rr])=>d.distanceTo(p)*R0<r+rr+.5);
    const put=(type,d,extra)=>{const f=new THREE.Vector3().randomDirection();f.addScaledVector(d,-f.dot(d)).normalize();s.items['s'+(n++)]=Object.assign({type,p:d.toArray(),f:f.toArray(),t0:Date.now()-1e7},extra||{});things.push([d.clone(),RAD[type]||.8]);};
    /* the safe spot: dry ground, away from water */
    let safe=null;for(let k=0;k<400&&!safe;k++){const d=new THREE.Vector3().randomDirection();if(waterDist(d,s.water)>SP_SAFE_R+12)safe=d;}safe=safe||new THREE.Vector3(0,1,0);
    put('ssafe',safe,{placed:1});things[things.length-1][1]=SP_SAFE_R+6;s.landing=safe.toArray();s.spSafe=safe.toArray();
    /* the boss: far round the planet, in a ring of columns */
    let boss=null;for(let k=0;k<400&&!boss;k++){const d=new THREE.Vector3().randomDirection();if(d.angleTo(safe)>2.2&&waterDist(d,s.water)>20)boss=d;}boss=boss||safe.clone().negate();s.spBoss=boss.toArray();
    {const[e1,e2]=basisAt(boss);for(let i=0;i<10;i++){const a=i/10*Math.PI*2,d=boss.clone().addScaledVector(e1,Math.cos(a)*12/R0).addScaledVector(e2,Math.sin(a)*12/R0).normalize();put('scol',d,{placed:1,h:i%3===1?1.4:3.8+(i%2)*.6});}}
    /* ruins: little clusters of broken columns */
    for(let c=0;c<26;c++){const d0=new THREE.Vector3().randomDirection();if(d0.angleTo(safe)<(SP_SAFE_R+20)/R0||d0.angleTo(boss)<30/R0)continue;const[e1,e2]=basisAt(d0);const m=3+Math.floor(Math.random()*4);
      for(let i=0;i<m;i++){const d=d0.clone().addScaledVector(e1,(Math.random()-.5)*14/R0).addScaledVector(e2,(Math.random()-.5)*14/R0).normalize();if(ok(d,.8))put('scol',d,{placed:1,h:.8+Math.random()*3.4});}}
    for(const[type,count]of[['boulder',230],['pine',130]]){let made=0;for(let k=0;k<count*20&&made<count;k++){const d=new THREE.Vector3().randomDirection();if(d.angleTo(safe)<(SP_SAFE_R+4)/R0)continue;if(!ok(d,RAD[type]||.8))continue;put(type,d);made++;}}
  }finally{R=keepR;}SP.cur=s;return s;}
/* ---- the plaza and the columns ---- */
var SP_STONE=null;
function spStone(){if(SP_STONE)return SP_STONE;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#d9c49a';x.fillRect(0,0,256,256);
  for(let i=0;i<1600;i++){const v=180+Math.random()*60|0;x.fillStyle=`rgba(${v},${v*.9|0},${v*.7|0},.35)`;x.fillRect(Math.random()*256,Math.random()*256,2+Math.random()*3,2+Math.random()*3);}
  x.strokeStyle='rgba(90,70,45,.55)';x.lineWidth=2;for(let y=0;y<=256;y+=64){x.beginPath();x.moveTo(0,y);x.lineTo(256,y);x.stroke();for(let xx=(y/64%2)*32;xx<=256;xx+=64){x.beginPath();x.moveTo(xx,y);x.lineTo(xx,y+64);x.stroke();}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;SP_STONE=t;return t;}
function spColumn(g,h,x,z){const col=0xe6d8b8;const sh=inked(new THREE.CylinderGeometry(.34,.4,h,14,1),col);sh.position.set(x,h/2,z);g.add(sh);
  if(h>2.2){const cap=inked(new THREE.BoxGeometry(1,.24,1),col);cap.position.set(x,h+.12,z);g.add(cap);}
  else{const br=inked(new THREE.CylinderGeometry(.3,.34,.25,7,1),0xcbbd9c);br.position.set(x,h+.1,z);br.rotation.z=.3;g.add(br);}
  const base=inked(new THREE.CylinderGeometry(.52,.56,.2,14),0xcbbd9c);base.position.set(x,.1,z);g.add(base);}
{const sc={id:'scol',name:'Old column',cat:'city',th:'earth',city:1,price:0,make(rec){const g=new THREE.Group();spColumn(g,(rec&&rec.h)||3.6,0,0);return g;}};ITEMS.push(sc);ITEM_BY.scol=sc;RAD.scol=.55;
 const ss={id:'ssafe',name:'Safe spot',cat:'city',th:'earth',city:1,price:0,make(rec){const g=new THREE.Group(),Rr=Math.max(R,10);
    /* the plaza: a disc of paving bent to the planet, a step round its edge, columns, braziers, a glowing boundary line */
    const disc=new THREE.CircleGeometry(SP_SAFE_R,64,0,Math.PI*2).rotateX(-Math.PI/2);const P=disc.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);P.setY(i,.06-(x*x+z*z)/(2*Rr));}disc.computeVertexNormals();
    const tex=spStone();const m=new THREE.MeshStandardMaterial({map:tex,roughness:.9,metalness:0});tex.repeat.set(6,6);
    const uv=disc.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,P.getX(i)/SP_SAFE_R*.5+.5,P.getZ(i)/SP_SAFE_R*.5+.5);g.add(new THREE.Mesh(disc,m));
    const ring=new THREE.Mesh(new THREE.TorusGeometry(SP_SAFE_R,.09,8,96).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(1.6,1.25,.5),toneMapped:false}));ring.position.y=.1-(SP_SAFE_R*SP_SAFE_R)/(2*Rr);g.add(ring);
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2+Math.PI/8,r=SP_SAFE_R-1.1,x=Math.cos(a)*r,z=Math.sin(a)*r,cg=new THREE.Group();cg.position.y=-(r*r)/(2*Rr);g.add(cg);spColumn(cg,4.2,x,z);}
    const fl=[];for(const s of[-1,1]){const b=new THREE.Group();b.position.set(s*3,0,0);g.add(b);const bowl=inked(new THREE.CylinderGeometry(.55,.22,.45,16),0xb07a2a);bowl.position.y=1.15;b.add(bowl);
      const leg=inked(new THREE.CylinderGeometry(.07,.12,1,8),0x6a4a22);leg.position.y=.5;b.add(leg);
      const f=new THREE.Mesh(new THREE.ConeGeometry(.38,.9,10),new THREE.MeshBasicMaterial({color:new THREE.Color(2.2,1.1,.35),toneMapped:false}));f.position.y=1.75;b.add(f);fl.push(f);}
    g.userData.anim=t=>{fl.forEach((f,i)=>{f.scale.set(1+.12*Math.sin(t*13+i),.85+.3*Math.abs(Math.sin(t*9.3+i*2)),1+.12*Math.cos(t*11+i));});ring.material.color.setRGB(1.3+.4*Math.sin(t*2),1.05+.3*Math.sin(t*2),.45);};
    return g;}};ITEMS.push(ss);ITEM_BY.ssafe=ss;RAD.ssafe=0;}
/* ---- enemies ---- */
/* every soldier shares the same few materials and shapes (a material per mesh per soldier would be thousands) */
var SP_MAT=new Map(),SP_GEO=new Map();
function spGeo(k,f){let g=SP_GEO.get(k);if(!g){g=f();SP_GEO.set(k,g);}return g;}
function spInk(k,f,col,thin){const geo=spGeo(k,f);let m=SP_MAT.get(col);if(!m){m=toonMat(col);SP_MAT.set(col,m);}const g=new THREE.Group(),me=new THREE.Mesh(geo,m),o=new THREE.Mesh(geo,thin?INK_THIN:INK);g.add(o,me);return g;}
function spModel(boss){const g=new THREE.Group(),body=new THREE.Group();g.add(body);
  const tunic=boss?0x3a2a6a:0xb52a22,metal=boss?0xf0c040:0xc0873a,skin=0xe0a878,crest=boss?0xff3a2a:0xd8302a;
  const torso=spInk('torso',()=>new THREE.CapsuleGeometry(.26,.42,6,12),tunic);torso.position.y=1.05;body.add(torso);
  const chest=spInk('chest',()=>new THREE.SphereGeometry(.29,16,12,0,Math.PI*2,0,Math.PI*.55),metal,true);chest.position.y=1.12;chest.scale.set(1,.9,.85);body.add(chest);
  const head=new THREE.Group();head.position.y=1.62;body.add(head);head.add(spInk('head',()=>new THREE.SphereGeometry(.2,16,12),skin));
  const helm=spInk('helm',()=>new THREE.SphereGeometry(.23,18,12,0,Math.PI*2,0,Math.PI*.62),metal);helm.position.y=.03;head.add(helm);
  const ch=spInk('crest',()=>new THREE.BoxGeometry(.06,.34,.5),crest);ch.position.set(0,.3,-.02);head.add(ch);
  for(const s of[-1,1]){const e=new THREE.Mesh(spGeo('eye',()=>new THREE.SphereGeometry(.035,8,6)),spEyeMat(boss));e.position.set(s*.075,0,.185);head.add(e);}
  const legs=[],arms=[];
  for(const s of[-1,1]){const hip=new THREE.Group();hip.position.set(s*.13,.72,0);body.add(hip);const l=spInk('leg',()=>new THREE.CapsuleGeometry(.08,.45,4,8),skin);l.position.y=-.32;hip.add(l);
    const boot=spInk('boot',()=>new THREE.BoxGeometry(.15,.12,.24),0x5a3a1e);boot.position.set(0,-.66,.04);hip.add(boot);legs.push(hip);
    const sh=new THREE.Group();sh.position.set(s*.33,1.32,0);body.add(sh);const a=spInk('arm',()=>new THREE.CapsuleGeometry(.07,.4,4,8),skin);a.position.y=-.26;sh.add(a);arms.push(sh);}
  /* shield on the left arm, spear in the right hand */
  const shield=spInk('shield',()=>new THREE.CylinderGeometry(.42,.42,.07,24).rotateX(Math.PI/2),metal);shield.position.set(-.12,-.3,.22);arms[0].add(shield);
  const boss2=spInk('boss',()=>new THREE.SphereGeometry(.08,10,8),crest,true);boss2.position.set(-.12,-.3,.27);arms[0].add(boss2);
  const spear=new THREE.Group();spear.position.set(0,-.5,.05);spear.rotation.x=-.25;arms[1].add(spear);
  spear.add(spInk('shaft',()=>new THREE.CylinderGeometry(.025,.025,2.1,6),0x7a5a32,true));const tip=spInk('tip',()=>new THREE.ConeGeometry(.06,.24,8),0xd0d0d8,true);tip.position.y=1.15;spear.add(tip);
  const cape=spInk('cape',()=>new THREE.BoxGeometry(.5,.8,.04),crest,true);cape.position.set(0,1.0,-.27);cape.rotation.x=.1;body.add(cape);
  const s=boss?2.3:1;g.scale.setScalar(s);g.userData={legs,arms,body,spear};return g;}
function spEyeMat(boss){const k=boss?'eyeB':'eye';let m=SP_MAT.get(k);if(!m){m=new THREE.MeshBasicMaterial({color:boss?new THREE.Color(3,.6,.2):0x111111,toneMapped:!boss});SP_MAT.set(k,m);}return m;}
function spDir(){return new THREE.Vector3(...(state.spSafe||state.landing||[0,1,0])).normalize();}
function spSpawnOne(boss,p){const m=spModel(boss);const h=new THREE.Vector3().randomDirection();h.addScaledVector(p,-h.dot(p)).normalize();
  const E={boss,p:p.clone(),h,m,hp:boss?30:3,maxHp:boss?30:3,ph:Math.random()*6,mode:'wander',turnT:0,fall:0,flash:0,dead:false};
  E.api={pos:()=>E.p.clone().multiplyScalar(R+(boss?2:1.1)),r:boss?1.4:.6,hit:o=>spHit(E,o)};ENEMIES.push(E.api);SP.list.push(E);if(boss)SP.boss=E;return E;}
function spRandomSpot(){const safe=spDir();for(let k=0;k<200;k++){const d=new THREE.Vector3().randomDirection();if(d.angleTo(safe)<(SP_SAFE_R+30)/R)continue;if(waterDist(d)<2)continue;return d;}return safe.clone().negate();}
function spSpawn(){SP.g=new THREE.Group();scene.add(SP.g);SP.list=[];SP.boss=null;SP.respawn=[];
  for(let i=0;i<SP_N;i++)spSpawnOne(false,spRandomSpot());
  const b=new THREE.Vector3(...(state.spBoss||spDir().negate().toArray())).normalize();spSpawnOne(true,b);SP.live=true;SP.inSafe=null;}
function spClear(){if(SP.g){scene.remove(SP.g);}SP.g=null;for(const E of SP.list){const i=ENEMIES.indexOf(E.api);if(i>=0)ENEMIES.splice(i,1);}SP.list=[];SP.boss=null;SP.live=false;SP.fight=0;SP.wonT=0;}
function spHit(E,o){if(E.dead)return;E.hp-=o.dmg||1;E.flash=1;if(o.dir){const t=o.dir.clone().addScaledVector(E.p,-o.dir.dot(E.p));if(t.lengthSq()>1e-6)spMove(E,t.normalize(),E.boss?.25:.7);}
  try{tone(E.boss?140:220,E.boss?90:150,.12,'square',.05);}catch(e){}
  if(E.hp<=0){needKill(E.boss);E.dead=true;E.fall=0;const i=ENEMIES.indexOf(E.api);if(i>=0)ENEMIES.splice(i,1);
    if(!E.boss)xpKill(12);if(E.boss){bossBeaten('sparta');setTimeout(()=>{const o={credits:6000,gold:12,crystal:8,starmetal:3},k=buffMul('loot');for(const q in o)o[q]*=k;lootGive(o);xpGain(900);lootCard('You beat the Spartan Champion!',o,900);},1100);try{[392,523,659,784].forEach((f,i)=>tone(f,f,.18,'square',.06,i*.12));}catch(e){}}
    else SP.respawn.push(performance.now()/1000+40);}}
/* move along the ground by a distance in metres, keeping off the plaza and out of deep water */
function spMove(E,dir,dist){const ax=new THREE.Vector3().crossVectors(E.p,dir).normalize(),np=E.p.clone().applyAxisAngle(ax,dist/R).normalize();
  if(np.angleTo(spDir())*R<SP_SAFE_R+1.5)return false;if(waterDist(np)<.3)return false;E.p.copy(np);E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();return true;}
function spartaTick(dt){const on=!!(state&&state.sparta);try{planetMat.uniforms.uDry.value=on?1:0;}catch(e){}
  if(on&&!SP.live)spSpawn();if(!on&&SP.live)spClear();if(!on)return;
  const now=performance.now()/1000,cam=camera.position,me=fp&&!fp.inRocket?fp.p.clone().normalize():null,safeC=spDir();
  /* the safe spot: tell the player when they step in or out */
  if(me){const inS=me.angleTo(safeC)*R<SP_SAFE_R;if(SP.inSafe!==null&&inS!==SP.inSafe)toast(inS?'🛡️ Safe spot · enemies can\'t reach you here':'⚔️ You left the safe spot · watch out');SP.inSafe=inS;}
  while(SP.respawn.length&&SP.respawn[0]<now){SP.respawn.shift();spSpawnOne(false,spRandomSpot());}
  const ign=typeof playerIgnored==='function'&&playerIgnored(),meOut=me&&me.angleTo(safeC)*R>=SP_SAFE_R;spFightTick(dt,me,!!meOut,ign);
  for(let i=SP.list.length-1;i>=0;i--){const E=SP.list[i],w=E.p.clone().multiplyScalar(R),dc=w.distanceTo(cam),near=dc<(E.boss?160:110);/* only nearby soldiers are in the scene */if(near!==(E.m.parent===SP.g)){if(near)SP.g.add(E.m);else SP.g.remove(E.m);}
    if(E.dead){E.fall+=dt*2.2;if(near)spPose(E,dt,0);if(E.fall>2.2){SP.g.remove(E.m);SP.list.splice(i,1);}continue;}
    if(!near&&!(E.mode==='chase'))continue;
    let speed=0;const dme=me?E.p.angleTo(me)*R:1e9;
    if(me&&meOut&&!ign&&dme<(E.boss?28:18)*needNotice()){E.mode='chase';const t=me.clone().addScaledVector(E.p,-me.dot(E.p));if(t.lengthSq()>1e-8){E.h.lerp(t.normalize(),Math.min(1,dt*6)).normalize();}speed=dme>1.1&&!spHold(E)/* he drums first: 13l2 */?(E.boss?2.8:3.4):0;
      if(dme<(E.boss?2.2:1.2)&&now-SP.hitT>.8){SP.hitT=now;spBonk(E,me);}}
    else{E.mode='wander';E.turnT-=dt;if(E.turnT<=0){E.turnT=2+Math.random()*4;E.wait=Math.random()<.35;const r=new THREE.Vector3().randomDirection();r.addScaledVector(E.p,-r.dot(E.p));E.want=r.normalize();}
      if(E.want)E.h.lerp(E.want,Math.min(1,dt*1.5)).normalize();speed=E.wait?0:1.3;}
    if(speed>0&&!spMove(E,E.h,speed*dt)){E.h.negate();E.turnT=1;}
    E.ph+=dt*speed*3.2;spPose(E,dt,speed);}}
function spPose(E,dt,speed){const m=E.m,U=m.userData,up=E.p;m.position.copy(up).multiplyScalar(R-.02);const f=E.h.clone().addScaledVector(up,-E.h.dot(up)).normalize(),x=new THREE.Vector3().crossVectors(up,f).normalize();
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,up,f));
  if(E.dead){U.body.rotation.x=Math.min(Math.PI/2,E.fall*1.4);U.body.position.y=0;return;}
  const sw=Math.sin(E.ph)*Math.min(1,speed/2);U.legs[0].rotation.x=sw*.7;U.legs[1].rotation.x=-sw*.7;U.arms[0].rotation.x=-sw*.35;U.arms[1].rotation.x=E.mode==='chase'?-1.1:sw*.35;
  U.body.position.y=Math.abs(Math.cos(E.ph))*.05*Math.min(1,speed/2);U.body.rotation.x=E.mode==='chase'?.12:0;
  if(E.flash>0){E.flash=Math.max(0,E.flash-dt*4);}const fs=1+.18*Math.sin(E.flash*9)*E.flash;U.body.scale.set(fs,2-fs,fs);}
/* an enemy reaches you: you're knocked back and up */
function spBonk(E,me){const away=me.clone().sub(E.p);away.addScaledVector(me,-away.dot(me));if(away.lengthSq()<1e-8)return;away.normalize();
  const ax=new THREE.Vector3().crossVectors(me,away).normalize();fp.p.applyAxisAngle(ax,(E.boss?3.2:1.6)/R).normalize();fp.vy=Math.max(fp.vy||0,E.boss?6:4);hurt(E.boss?24:9,{big:E.boss});
  try{tone(180,90,.18,'sawtooth',.08);}catch(e){}toast(E.boss?'💥 The champion sends you flying!':'💢 Ouch!');}
