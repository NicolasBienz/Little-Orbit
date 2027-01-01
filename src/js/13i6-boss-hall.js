/* ---------- the Red Monster's hall in the fight (13i6) ----------
   The user's rules: the doors close when the fight begins; after every second eye little gaps open in the wall and enemies come in.
   - Doors: the two leaves of each gate (mzxLeaf, 13zx-maze) hang here. BOSS.shut 0..1 = how far closed, both gates together; they slam (HALL.want) once you're HALL_IN metres clear of them and he has woken;
     open again when he's beaten, or when you've been knocked out. Shut (over .5) mazePen (13zx-maze) stops you and the monsters, and the leaves stand in MZ.wg for the camera's ray.
   - Gaps: HALL_GAPS places at the foot of the wall. A slab grinds aside, eyes look out of the dark, and after the 2nd, 4th and 6th eye HALL_WAVE purple monsters walk in, one after the other, never more than
     HALL_MAX alive. They are the maze's own monsters (13h, 13h1) with E.hall=1: they stay in here (mzNoGo), hunt you wherever you are, go round his clouds (bossHallWay) and leap up at low hands.
     A hand that comes down on one squashes it (bossSquash). Gone (bossHallClear) when he's beaten or you're knocked out. ---------- */
/* seconds the view is drawn to his face when the doors slam: once a landing, not on another try */var HALL_LOOK=2.3,HALL_IN=5,HALL_GAPS=6,HALL_WAVE=[4,6,8],HALL_MAX=10,HALL={g:null,st:null,leaves:[],gaps:[],want:0,q:[],wave:0,t:0,open:0};
const _hlA=new THREE.Vector3(),_hlB=new THREE.Vector3(),_hlC=new THREE.Vector3(),_hlM=new THREE.Matrix4();
function bossHallOff(){if(!HALL.st)return;for(const l of HALL.leaves)MZ.wg.remove(l.m);for(const g of HALL.gaps)scene.remove(g.g);HALL.leaves=[];HALL.gaps=[];HALL.st=null;HALL.q=[];HALL.wave=0;HALL.want=0;HALL.open=0;BOSS.shut=0;}
/* the frame of a wall between cell c and its side s: middle at the foot, x along it, z into c */
function hallFrame(c,s){const[A,B]=mzGrid().cor[c*4+s],up=A.clone().add(B).normalize(),x=B.clone().sub(A);x.addScaledVector(up,-x.dot(up)).normalize();const z=new THREE.Vector3().crossVectors(x,up),i=mzCellDir(c,_hlA).clone().sub(up);if(z.dot(i)<0){x.negate();z.negate();}return{up,x,z};}
function hallGapFrame(K){const ids=[0x74696a,0x685e62,0x7e7272,0x5e575c],b=(w,h,x,y,d=.56)=>{K.rt(.05,.95);K.box(w,h,d,bm(BM.rock,K.pick(ids)),{x,y,z:.50+d/2-.1,b:.09,bot:1});};for(const s of[1,-1])for(let i=0;i<4;i++)b(.62+K.r(.16),.66,s*(1.62+K.r(.08)),i*.66-.06);for(let i=0;i<5;i++)b(.84,.62+K.r(.12),(i-2)*.80,2.56);
  K.rt();K.face([[-1.7,-.1,.50],[1.7,-.1,.50],[1.7,2.7,.50],[-1.7,2.7,.50]],cS(0x030204));K.box(3.7,.10,.50,bm(BM.rock,0x4a4448),{y:-.05,z:.72,b:.03});}
function hallSlab(K){K.rt(.1,.9);for(const[w,h,x,y]of[[1.7,1.36,-.86,0],[1.68,1.3,.86,0],[1.2,1.30,-1.1,1.36],[2.2,1.30,.62,1.32]])K.box(w,h,.30,bm(BM.rock,K.pick([0x8a7d7a,0x7e7272,0x827674])),{x,y,b:.07,bot:1});const I=cM(0x3d3a3a);K.push();K.mv(0,1.3,.17);K.rx(Math.PI/2);K.ring(.26,.045,I,{n:K.lo?10:20,seg:5});K.pop();}
function hallEyes(K){for(const[x,y,s]of[[-.7,1.1,1],[.55,1.35,1.15],[0,.55,.7],[1.0,.5,.6]])for(const e of[1,-1])K.ball(x+e*.15*s,y,.53,.085*s,.12*s,.02,cG(0xd07aff),{seg:8});}
function bossHallMake(){bossHallOff();HALL.st=state;const b=BOSS;
  MZX.doors.forEach((D,k)=>{for(const s of[1,-1]){const m=zxInked(zxGeo('mzgate|leaf'+s,K=>mzxLeaf(K,s)));m.matrixAutoUpdate=false;m.frustumCulled=false;m.raycast=THREE.Mesh.prototype.raycast;m.traverse(o=>{o.frustumCulled=false;});MZ.wg.add(m);HALL.leaves.push({m,F:D.F,s});}});
  /* the places of the gaps: all round, not by the gates */const G=mzGrid(),L=[];for(const c of MZ.boss)for(let s=0;s<4;s++){const n=G.nb[c*4+s];if(MZ.boss.has(n)||MZ.open.has(mzEdge(c,n)))continue;const F=hallFrame(c,s);if(MZX.doors.some(D=>D.F.up.distanceTo(F.up)*R<9))continue;L.push({c,F,a:Math.atan2(F.up.dot(b.X),F.up.dot(b.F))});}
  for(let k=0;k<HALL_GAPS;k++){const a=-Math.PI+(k+.5)/HALL_GAPS*6.2832;let q=null,qd=9;for(const o of L){let d=Math.abs(o.a-a);d=Math.min(d,6.2832-d);if(d<qd&&!HALL.gaps.some(g=>g.F.up.distanceTo(o.F.up)*R<8)){qd=d;q=o;}}if(!q)continue;
    const g=new THREE.Group();g.matrixAutoUpdate=false;g.matrix.makeBasis(q.F.x,q.F.up,q.F.z).setPosition(_hlA.copy(q.F.up).multiplyScalar(R));const fr=zxInked(zxGeo('mzgate|gap',hallGapFrame)),sl=zxInked(zxGeo('mzgate|slab',hallSlab)),ey=zxMesh(zxGeo('mzgate|eyes',hallEyes));sl.position.z=.80;ey.userData.noShadow=1;ey.castShadow=false;g.add(fr,sl,ey);g.updateMatrixWorld(true);scene.add(g);HALL.gaps.push({g,sl,ey,F:q.F,c:q.c,k:0,snd:0});}
  hallLeaves(0);}
function hallLeaves(k){for(const l of HALL.leaves){const o=-Math.PI/2+l.s*.10,c=l.s>0?-Math.PI:0,a=o+(c-o)*k;l.m.matrix.makeRotationY(a).setPosition(l.s*2.02,.08,.62-.10*k).premultiply(_hlM.makeBasis(l.F.x,l.F.up,l.F.z).setPosition(_hlA.copy(l.F.up).multiplyScalar(R)));l.m.matrixWorldNeedsUpdate=true;}}
/* your view goes k of the way to a point y metres up in the middle of his hall */
function hallGaze(y,k){const e=_hlA.copy(fp.p).multiplyScalar(R+fp.y+1.6),v=_hlB.copy(BOSS.C).multiplyScalar(R+y).sub(e).normalize(),q=Math.asin(Math.max(-1,Math.min(1,v.dot(fp.p))));v.addScaledVector(fp.p,-v.dot(fp.p)).normalize();
  fp.f.applyAxisAngle(fp.p,Math.atan2(_hlC.crossVectors(fp.f,v).dot(fp.p),fp.f.dot(v))*k).normalize();fp.pitch+=(q-fp.pitch)*k;}
const hallNear=F=>fp?fp.p.angleTo(F.up)*R:99;
/* every frame of the maze (from bossTick, before the hands) */
function bossHallTick(dt){const B=BOSS,H=HALL;if(!state||!state.maze||typeof MZRD==='object'&&MZRD.on)return;if(!B.live||!B.g||!MZX.doors.length){if(H.st&&!MZX.doors.length)bossHallOff();return;}
  if(H.st!==state||!H.leaves.length||H.d!==MZX.doors){bossHallMake();H.d=MZX.doors;}
  const cd=camera.position,inn=bossOn()&&!B.koMove,on=COMR.on?COMR.fight():inn;
  /* the doors */
  if(!on)H.want=0;else if(COMR.on){if(COMR.shut())H.want=1;}else if(!H.want&&MZX.doors.every(D=>hallNear(D.F)>HALL_IN))H.want=1;
  if(B.dead&&B.dead<3)H.want=1;const was=B.shut||0;
  if(H.want){if(was<1){if(!was)try{busIn('foe',()=>{sample('whoosh-medium-hard',{g:.7,rate:.6});});}catch(e){}H.v=(H.v||.4)+dt*9;B.shut=Math.min(1,was+H.v*dt);if(B.shut>=1){H.v=0;H.jolt=.5;B.shake=Math.max(B.shake,.75);
        for(const D of MZX.doors){const p=bossToLocal(_hlB.copy(D.F.up).multiplyScalar(R)),f=bhF(p);bhDust(f.x,f.z,1.6,9,1.1,0);bhDust(f.x*.97,f.z*.97,.8,5,.8,0,3);}
        try{busIn('foe',()=>{sample('cinematic-slam-massive',{g:.75,rate:1.15});sample('impact-deep-hard',{g:1,rate:.7});noise(.5,240,.7,.3,'lowpass');});}catch(e){}if(!H.said){H.said=1;toast('The doors slam shut!',false);}if(inn&&H.look0!==state){H.look0=state;H.look=HALL_LOOK;B.roar={t:-.45,d:2.2,k:1};H.lr=0;}}}}
  else if(was>0){if(was===1)try{busIn('foe',()=>{sample('bass-rumble-short',{g:.6});noise(1.6,320,3,.08,'bandpass');});}catch(e){}H.v=0;B.shut=Math.max(0,was-dt/1.8);}
  H.jolt=Math.max(0,(H.jolt||0)-dt);{const k=B.shut||0,e=H.want?k:k*k*(3-2*k);hallLeaves(e-.035*Math.sin(H.jolt*38)*H.jolt*2);const v=H.leaves.length&&camera.position.distanceTo(_hlA.copy(B.C).multiplyScalar(R))<110;for(const l of H.leaves)l.m.visible=v;for(const g of H.gaps)g.g.visible=v&&cd.dot(B.C)>0;}
  /* nothing strikes before the doors are shut and you have had your look: a blow in the doorway threw you out again and he went back to sleep */
  if(inn&&!B.dead&&((B.shut||0)<1||H.look>0))B.atkT=Math.max(B.atkT||0,1.6);
  if(H.look>0){H.look-=dt;if(!inn||B.dead||B.grab||!fp||fp.jy&&fp.y>3)H.look=0;else{if(!H.lr&&H.look<HALL_LOOK-.45){H.lr=1;bossSnd('roar',1);B.shake=Math.max(B.shake,.9);}
      hallGaze(BOSS_HC,1-Math.exp(-dt*7*Math.min(1,H.look/.5)*Math.min(1,(HALL_LOOK-H.look)/.35+.1)));}}
  /* his end: his last breath blows you clear of his clouds (you fell through them and saw black when they burst), and your eyes stay on him while he goes */
  if(B.dead&&fp&&!fp.inRocket&&bossInRoom()){const p=bossToLocal(_hlB.copy(fp.p).multiplyScalar(R+fp.y)),r=Math.hypot(p.x,p.z);if(!H.bye&&B.dead>.75){H.bye=1;if(r<17){for(const h of B.hands)if(h===B.standOn&&h.drop)h.drop.wait=0;B.shake=1;bossFling(_hlC.set(p.x/(r||1),0,r?p.z/r:1),17,8.5);try{busIn('foe',()=>sample('whoosh-medium-hard',{g:.9,rate:.5}));}catch(e){}}}
    if(H.bye&&B.dead<5.4)hallGaze(BOSS_HC*(1-.9*bossSm(2.5,6,B.dead)),1-Math.exp(-dt*6*Math.min(1,(B.dead-.75)/.4)*Math.min(1,(5.4-B.dead)/.8)));}else if(!B.dead)H.bye=0;
  /* the gaps: a wave a few seconds after the 2nd, 4th and 6th eye */
  const shut=B.eyes.filter(e=>e.shut).length,due=Math.min(3,Math.floor(shut/2));
  if(COMR.g)COMR.gaps(H);else if(!on||B.dead){if(H.q.length||H.wave<due||MZ.mons.some(E=>E.hall))bossHallClear();H.wave=due;H.q=[];}
  else if(H.wave<due&&!(COMR.on?COMR.held():B.held)){if(H.t<=0)H.t=.9;else if((H.t-=dt)<=0){H.t=0;H.wave++;const n=mzMany(HALL_WAVE[H.wave-1]);const O=H.gaps.slice().sort((a,b)=>Math.abs(hallNear(a.F)-22)-Math.abs(hallNear(b.F)-22)).slice(0,3+(H.wave>2?1:0));for(const g of O){g.on=1;g.t=0;}for(let i=0;i<n;i++)H.q.push({g:O[i%O.length],t:1.7+.7*Math.floor(i/O.length)+.2*(i%O.length),small:i%2});bossSnd('roar',.5);toast('Something is coming out of the walls!',false);}}
  for(const g of H.gaps){const go=g.on&&(COMR.g||H.q.some(q=>q.g===g)||g.t<3.2);if(g.on){g.t+=dt;if(!go)g.on=0;}const k0=g.k;g.k=Math.max(0,Math.min(1,g.k+(go?dt/1.2:-dt/1.5)));if(g.k!==k0){const e=g.k*g.k*(3-2*g.k);g.sl.position.set(3.35*e+.02*Math.sin(H.st?g.k*160:0),.015*Math.sin(g.k*120),.80);if((g.snd-=dt)<=0){g.snd=.16;const n=Math.max(0,1-hallNear(g.F)/60);try{busIn('foe',()=>{noise(.22,170+60*Math.random(),1.2,.30*n,'bandpass');noise(.12,900,.8,.05*n,'bandpass');});}catch(e){}const f=bhF(bossToLocal(_hlB.copy(g.F.up).multiplyScalar(R)));if(Math.random()<.5)bhDust(f.x*.96,f.z*.96,.9,3,.5,0);}}
    const bl=(B.t*1.3+g.c)%3.1;g.ey.visible=g.k>.25&&bl>.14;g.ey.position.x=.10*Math.sin(B.t*1.7+g.c);}
  for(let i=H.q.length-1;i>=0;i--){const q=H.q[i];q.t-=dt;if(q.t<=0&&q.g.k>.9){const L=mzLevel().en,ok=MZ.mons.reduce((n,E)=>n+(E.hall&&!E.dead?1:0),0)<HALL_MAX*Math.min(2,L);/* on Normal and Hard those that find it full wait their turn */if(!ok&&L>1){q.t=.4;continue;}if(ok&&MZ_TPL)hallMon(q.g,q.small);H.q.splice(i,1);}}}
/* one comes in: a small quick one or a grown one */
function hallMon(g,small){const k=mzHp(small?.34:.8),h=g.F.z.clone(),p=g.F.up.clone().multiplyScalar(R).addScaledVector(h,-1.4).addScaledVector(g.F.x,(Math.random()-.5)*1.1).normalize();h.addScaledVector(p,-h.dot(p)).normalize();
  const E={p,cell:g.c,prevCell:-1,to:-1,h,mode:'wander',part:MZP.map(q=>q.hp*k),b:{y:0,vy:0,pt:0,vp:0,rl:0,vr:0,off:0,roll:0},near:30,dead:false,fall:0,idleT:0,atkT:0,jumpT:0,cur:null,clipT:0,mdl:null,hitDone:false,sq:0,hall:1,sc:small?.56:.92,spd:small?1.3:1.1,dmg:small?.45:.8,ent:{t:0,T:small?.8:1.1}};MZ.mons.push(E);return E;}
/* walking in through the gap (true: nothing else this frame), and its size */
function bossHallMon(E,dt){if(E.mdl&&!E.scd){E.mdl.root.scale.setScalar(E.sc);E.scd=1;}const n=E.ent;if(!n)return false;n.t+=dt;const v=4.4/n.T;E.sp=v*.6;(E.vel||(E.vel=new THREE.Vector3())).copy(E.h).multiplyScalar(E.sp);E.p.applyAxisAngle(_hlA.crossVectors(E.p,E.h).normalize(),v*dt/R).normalize();E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();if(E.mdl){mzPlay(E,'Idle',{ts:2});mzPose(E,dt);}
  if(n.t>=n.T){E.ent=null;E.cell=mzCellOf(E.p);E.mode='chase';E.jumpT=performance.now()/1000+.6+Math.random();}return true;}
/* straight at you, or round his clouds if they're in the way */
function bossHallWay(E,me){const B=BOSS,x=E.p.dot(B.X)*R,z=E.p.dot(B.F)*R,mx=me.dot(B.X)*R,mz=me.dot(B.F)*R,dx=mx-x,dz=mz-z,l2=dx*dx+dz*dz||1,u=Math.max(0,Math.min(1,-(x*dx+z*dz)/l2)),RC=bossFog(0)+1.1;if(Math.hypot(x+dx*u,z+dz*u)>RC)return me;
  const a=Math.atan2(x,z),t=Math.atan2(mx,mz);let d=(t-a)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;const r=Math.max(RC+.8,Math.hypot(x,z)*.92),q=a+Math.sign(d||1)*.5;return bossWorld(Math.sin(q)*r,0,Math.cos(q)*r,_hlB).normalize().clone();}
/* a hand comes down on them */
function bossSquash(a,hf){for(const E of MZ.mons)if(E.hall&&!E.dead&&!E.ent&&Math.hypot(E.p.dot(BOSS.X)*R-a.x,E.p.dot(BOSS.F)*R-a.z)<hf*.95+.4){mzGoo(mzWorld(E),14);mzDie(E);}}
function bossHallClear(){for(let i=MZ.mons.length-1;i>=0;i--){const E=MZ.mons[i];if(!E.hall)continue;mzAim(E,false);if(E.mdl){if(E.mdl.root.parent)mzGoo(mzWorld(E).multiplyScalar(1+.6/R),12);mzMdlOff(E);}MZ.mons.splice(i,1);}for(const g of HALL.gaps)g.on=0;}
{const bt0=bossTick;bossTick=function(dt){bt0(dt);try{bossHallTick(dt);}catch(e){if(!window._bhtErr){window._bhtErr=1;console.error(e);}}};}
/* the first look: the picture closes in on his face while he roars, and opens again (an offset, taken off before every camera step, as the super jump does) */
{const u0=updateCamera;updateCamera=function(dt){const H=HALL;if(H.fv){camera.fov+=H.fv;H.fv=0;camera.updateProjectionMatrix();}u0(dt);const t=H.look>0?HALL_LOOK-H.look:9,k=bossSm(.25,.75,t)*(1-bossSm(HALL_LOOK-.5,HALL_LOOK-.02,t));if(k>.002){H.fv=camera.fov*.56*k;camera.fov-=H.fv;camera.updateProjectionMatrix();}};}
