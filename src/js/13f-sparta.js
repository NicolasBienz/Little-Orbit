/* ---------- Sparta (13f): a 500 m battle planet, made anew every time you fly there ----------
   spartaNew() builds the world: sun-baked ground (planet shader's uDry), a few lakes, olive-dark pines, boulders, broken
   column ruins, and one safe spot where you land: a round stone plaza ringed by columns with two braziers ('ssafe'). Enemies
   (13f2, 13f3) hold the rest of the planet; exactly one boss waits in a ring of columns on the
   far side. Enemies aren't saved: they're spawned when you arrive (spartaTick) and cleared when you leave.
   Enemies: wander; chase you when you're near and outside the safe spot (not while you meditate: playerIgnored); never step
   onto the plaza; knock you back when they reach you. The water shot (12y) hits them through ENEMIES: the boss SP_BHP.
   Soldiers have their own rules now: 13f2 (squads and roles), 13f3 (the big ones), 13f4 on (the front, the missions, the camp, the arena) */
var SPARTA_POS=new THREE.Vector3(250,-70,-205),SPKEY='neon-orbit-sparta-v1',SP_SAFE_R=13,SP_N=140,SP_LEASH=40,SP_BHP=240,spRingC=new THREE.Vector3();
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
    /* the places of the front: 13f4 */for(const q of wzPlan(s,R0,safe,boss))if(q[0].angleTo(boss)>.01)things.push(q);
    {/* the way to the front leads out between two columns */const h=new THREE.Vector3(...s.wzr[0].d);h.addScaledVector(safe,-h.dot(safe)).normalize().applyAxisAngle(safe,Math.PI/4);s.items.s0.f=h.toArray();}
    wzComfort(s,safe,put);
    /* ruins: little clusters of broken columns */
    for(let c=0;c<26;c++){const d0=new THREE.Vector3().randomDirection();if(d0.angleTo(safe)<(SP_SAFE_R+20)/R0||d0.angleTo(boss)<30/R0)continue;const[e1,e2]=basisAt(d0);const m=3+Math.floor(Math.random()*4);
      for(let i=0;i<m;i++){const d=d0.clone().addScaledVector(e1,(Math.random()-.5)*14/R0).addScaledVector(e2,(Math.random()-.5)*14/R0).normalize();if(ok(d,.8))put('scol',d,{placed:1,h:.8+Math.random()*3.4});}}
    for(const[type,count]of[['boulder',230],['pine',130]]){let made=0;for(let k=0;k<count*20&&made<count;k++){const d=new THREE.Vector3().randomDirection();if(d.angleTo(safe)<(SP_SAFE_R+4)/R0)continue;if(!ok(d,RAD[type]||.8))continue;put(type,d);made++;}}
  }finally{R=keepR;}SP.cur=s;return s;}
{const sc={id:'scol',name:'Old column',cat:'city',th:'earth',city:1,price:0};ITEMS.push(sc);ITEM_BY.scol=sc;RAD.scol=.55;
 const ss={id:'ssafe',name:'Safe spot',cat:'city',th:'earth',city:1,price:0};ITEMS.push(ss);ITEM_BY.ssafe=ss;RAD.ssafe=0;}
/* ---- enemies ---- */
var spModel;
function spDir(){return new THREE.Vector3(...(state.spSafe||state.landing||[0,1,0])).normalize();}
function spSpawnOne(boss,p){const m=spModel(boss);const h=new THREE.Vector3().randomDirection();h.addScaledVector(p,-h.dot(p)).normalize();
  const E={boss,p:p.clone(),h,m,hp:boss?SP_BHP:3,maxHp:boss?SP_BHP:3,ph:Math.random()*6,mode:'wander',turnT:0,fall:0,flash:0,dead:false};
  E.api={pos:()=>E.p.clone().multiplyScalar(R+(boss?2:1.1)),r:boss?1.4:.6,hit:o=>spHit(E,o)};ENEMIES.push(E.api);SP.list.push(E);if(boss)SP.boss=E;return E;}
function spRandomSpot(){const safe=spDir();for(let k=0;k<200;k++){const d=new THREE.Vector3().randomDirection();if(d.angleTo(safe)<(SP_SAFE_R+30)/R)continue;if(waterDist(d)<2)continue;return d;}return safe.clone().negate();}
function spSpawn(){SP.g=new THREE.Group();scene.add(SP.g);SP.list=[];SP.boss=null;SP.respawn=[];
  wzArmyNew();
  const b=new THREE.Vector3(...(state.spBoss||spDir().negate().toArray())).normalize();spSpawnOne(true,b);SP.live=true;SP.inSafe=null;}
function spClear(){wzArmyOff();if(SP.g){scene.remove(SP.g);}SP.g=null;for(const E of SP.list){const i=ENEMIES.indexOf(E.api);if(i>=0)ENEMIES.splice(i,1);}SP.list=[];SP.boss=null;SP.live=false;SP.fight=0;SP.wonT=0;}
function spHit(E,o){if(E.dead)return;E.hp-=o.dmg||1;E.flash=1;if(o.dir){const t=o.dir.clone().addScaledVector(E.p,-o.dir.dot(E.p));if(t.lengthSq()>1e-6)spMove(E,t.normalize(),E.boss?.25*Math.min(1,(o.dmg||1)/4):.7);}
  cue('warPlate',{rate:E.boss?.85:1.2});
  if(E.hp<=0){needKill(E.boss);E.dead=true;E.fall=0;const i=ENEMIES.indexOf(E.api);if(i>=0)ENEMIES.splice(i,1);
    if(!E.boss)xpKill(12);if(E.boss){{/* his chest once a campaign, when the front has come to him; anybody who walks round the planet to him before that, or again, gets what the few minutes are worth: a beginner took ₵9,000 a round trip.
      What he gets is written down at the blow (f.due) and handed over a second later, or after a reload in between (chDue, from spartaTick) */const f=wzF(),k=buffMul('loot'),big=f.bk!==(f.k||0)&&(f.t>=7||CREATIVE);if(big)f.bk=f.k||0;const o=big?{credits:1000,gold:6,crystal:4,starmetal:1}:{credits:PW.fair('sparta',3).cr,gold:2},xp=big?((profile.beat||{}).sparta>0?300:900):60;for(const q in o)o[q]=Math.round(o[q]*k);f.due={o,xp};PW.save();SP.dueT=performance.now()+1100;}bossBeaten('sparta');cue('warChampion');}
    else SP.respawn.push(performance.now()/1000+40);}}
/* move along the ground by a distance in metres, keeping off the plaza and out of deep water */
function spMove(E,dir,dist){const ax=new THREE.Vector3().crossVectors(E.p,dir).normalize(),np=E.p.clone().applyAxisAngle(ax,dist/R).normalize();
  if(!E.ally&&np.angleTo(spDir())*R<SP_SAFE_R+1.5||armNo(E,np))return false;{const w=waterDist(np);if(w<.3&&w<=waterDist(E.p))return false;}/* out of the water again he may */E.p.copy(np);E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();return true;}
function chDue(){const f=wzF(),d=f.due;if(!d||performance.now()<(SP.dueT||0))return;delete f.due;PW.save();lootGive(d.o);xpGain(d.xp);lootCard('You beat the Spartan Champion!',d.o,d.xp);}
function spartaTick(dt){const on=!!(state&&state.sparta);if(fp&&!flight)safe(chDue);try{planetMat.uniforms.uDry.value=on?1:0;}catch(e){}
  if(on&&SP.live&&SP.b0!==state.spBoss?.[0])spClear();/* another War Zone than a moment ago */SP.b0=state.spBoss?.[0];
  if(on&&!SP.live)spSpawn();if(!on&&SP.live)spClear();if(!on)return;
  const now=performance.now()/1000,cam=camera.position,me=fp&&!fp.inRocket?fp.p.clone().normalize():null,safeC=spDir();
  /* the safe spot: tell the player when they step in or out */
  if(me){const inS=me.angleTo(safeC)*R<SP_SAFE_R;if(SP.inSafe!==null&&inS!==SP.inSafe)wzGate(inS);SP.inSafe=inS;}
  const ign=typeof playerIgnored==='function'&&playerIgnored(),meOut=me&&me.angleTo(safeC)*R>=SP_SAFE_R;spFightTick(dt,me,!!meOut,ign);wzArmyTick(dt,now,me,!!meOut,ign);
  for(let i=SP.list.length-1;i>=0;i--){const E=SP.list[i],w=E.p.clone().multiplyScalar(R),dc=w.distanceTo(cam),near=dc<(E.far||(E.boss?160:110))||COF.on&&COF.near(w)/* friends out there: 13zy-co-9out-1foes */;/* only nearby soldiers are in the scene */if(near!==(E.m.parent===SP.g)){if(near)SP.g.add(E.m);else SP.g.remove(E.m);}
    if(E.tick){/* soldiers and everything else of the army: 13f2 */if(COF.on?COF.tick(E,dt,near,dc):E.tick(E,dt,near,dc))SP.list.splice(i,1);continue;}
    if(E.dead){E.fall+=dt*2.2;if(near)spPose(E,dt,0);if(E.fall>2.2){SP.g.remove(E.m);SP.list.splice(i,1);}continue;}
    if(!near&&!(E.mode==='chase'))continue;
    if(COF.on)COF.boss(E,(m,o,g)=>spWalk(E,dt,now,m,o,g),dt);else spWalk(E,dt,now,me,meOut,ign);}}
function spWalk(E,dt,now,me,meOut,ign){{
    let speed=0;const dme=me?E.p.angleTo(me)*R:1e9;
    /* the Champion stays by his ring: he comes after you up to SP_LEASH m from it, then he goes back */const H=E.boss&&state.spBoss?spRingC.fromArray(state.spBoss).normalize():null;
    if(me&&meOut&&!ign&&dme<(E.boss?28:18)*needNotice()&&(!H||me.angleTo(H)*R<SP_LEASH)){E.mode='chase';const q=spbRush(E,dt,dme),t=me.clone().addScaledVector(E.p,-me.dot(E.p));if(t.lengthSq()>1e-8&&!(q>0)){E.h.lerp(t.normalize(),Math.min(1,dt*6)).normalize();}speed=q!=null?q/* he storms: 13l2 */:dme>1.1&&!spHold(E)/* he drums first: 13l2 */?(E.boss?2.8:3.4):0;
      if(dme<(E.boss?2.2:1.2)&&(!COF.on||COF.mine())&&now-SP.hitT>.8&&!(E.puffed>0)){SP.hitT=now;spBonk(E,me);}}
    else if(H&&E.p.angleTo(H)*R>7){E.mode='wander';E.wind=0;const t=H.clone().addScaledVector(E.p,-H.dot(E.p)).normalize();E.h.lerp(t,Math.min(1,dt*4)).normalize();speed=2.6;}
    else{E.mode='wander';E.turnT-=dt;if(E.turnT<=0){E.turnT=2+Math.random()*4;E.wait=Math.random()<.35;const r=new THREE.Vector3().randomDirection();r.addScaledVector(E.p,-r.dot(E.p));E.want=r.normalize();}
      if(E.want)E.h.lerp(E.want,Math.min(1,dt*1.5)).normalize();speed=E.wait?0:1.3;}
    if(speed>0&&!spMove(E,E.h,speed*dt)){E.h.negate();E.turnT=1;}
    E.ph+=dt*speed*3.2;spPose(E,dt,speed);}}
var spPose;
/* an enemy reaches you: you're knocked back and up */
function spBonk(E,me){const away=me.clone().sub(E.p);away.addScaledVector(me,-away.dot(me));if(away.lengthSq()<1e-8)return;away.normalize();
  const ax=new THREE.Vector3().crossVectors(me,away).normalize();fp.p.applyAxisAngle(ax,(E.boss?3.2:1.6)/R).normalize();fp.vy=Math.max(fp.vy||0,E.boss?6:4);hurt(E.boss?24:9,{big:E.boss});
  if(E.boss)cue('warFling');if(!E.boss)toast('💢 Ouch!');else if(performance.now()-SP.flyT>9000||!SP.flyT){SP.flyT=performance.now();toast('💥 The champion sends you flying!');}}
