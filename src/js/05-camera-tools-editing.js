/* ---------- camera ---------- */
const cam={f:new V3(0,1,.25).normalize(),t:new V3(0,0,-1),dist:24,pitch:.58};
cam.t.addScaledVector(cam.f,-cam.t.dot(cam.f)).normalize();
function camMove(df,dr){
  const f=cam.f,t=cam.t;
  if(df){const q=new THREE.Quaternion().setFromAxisAngle(new V3().crossVectors(f,t).normalize(),df);f.applyQuaternion(q);t.applyQuaternion(q);}
  if(dr){const r=new V3().crossVectors(t,f).normalize(),q=new THREE.Quaternion().setFromAxisAngle(new V3().crossVectors(f,r).normalize(),dr);f.applyQuaternion(q);t.applyQuaternion(q);}
  f.normalize();t.addScaledVector(f,-t.dot(f)).normalize();
}
const ss=(a,b,x)=>{const k=Math.min(Math.max((x-a)/(b-a),0),1);return k*k*(3-2*k);};
let focusR=0;
/* the lot whose "up" you follow right now (on it or close beside it), or null over sky bridges, connectors and open ground */
function fpLotUp(m=0){if(!fp)return null;
  if([...skyPaths.values()].some(P=>{const q=skyNear(P,fp.p);return q&&q.lat<=SKY_W/2+.5&&q.out<.6&&fp.y>q.h-.35&&fp.y<q.h+3.2;}))return null;
  if([...fillShapes.values()].some(S=>{const uv=fillUVy(S,fp.p,fp.y);return uv&&uv[0]>-.05&&uv[0]<1.05&&uv[1]>-.02&&uv[1]<1.02;}))return null;
  let best=null,bo=m;for(const F of LF.values()){const L=lotLocal(F,fp.p);if(!L)continue;const o=Math.max(Math.abs(L.X)-F.w*T/2,Math.abs(L.Z)-F.h*T/2);if(o<bo){bo=o;best=F;}}
  return best&&fp.y>groundH(fp.p)-.3?best:null;}
/* rise or fall by dy: near a house that's straight up its walls, so a jump can't carry you sideways into one */
function fpRise(dy){if(!dy)return;
  /* on a connector, "up" is the connector's own up (its ends lean with the houses' walls) */
  let up=null;for(const S of fillShapes.values()){const uv=fillUVy(S,fp.p,fp.y);if(!uv||uv[0]<-.05||uv[0]>1.05||uv[1]<-.05||uv[1]>1.05)continue;const u=cl01(uv[0]),v=cl01(uv[1]),Y=fp.y-S.hAt(u,v,0);up=S.at(uv[0],uv[1],Y+.5).sub(S.at(uv[0],uv[1],Y)).normalize();break;}
  const F=up?null:fpLotUp(1.6);if(F)up=F.c;if(!up){fp.y+=dy;return;}
  const P=fp.p.clone().multiplyScalar(R+fp.y).addScaledVector(up,dy),np=P.clone().normalize(),q=new THREE.Quaternion().setFromUnitVectors(fp.p,np);
  fp.p.copy(np);fp.y=P.length()-R;fp.f.applyQuaternion(q);fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();}
/* a short glide from one camera pose into whatever the camera does next, so scene changes don't cut */
var EMO_T=3.3;/* how long the emote is (13zy-moves) */
let CAMB=null;function camBlendFrom(p,q,dur=1,look=null,av=false){CAMB={p:p.clone(),q:q.clone(),t:0,dur,look:look&&look.clone(),av};}
/* gliding from a third-person shot into your eyes: keep your character in view almost all the way, and nothing in your hand until you're there */
const camBlendAv=()=>!!(CAMB&&CAMB.av&&!CAMB.in&&CAMB.t<CAMB.dur*.93),camBlendOn=()=>!!(CAMB&&CAMB.av);
function camBlendApply(dt){if(!CAMB)return;CAMB.t+=dt;const k=Math.min(1,CAMB.t/CAMB.dur),e=k*k*(3-2*k),eye=CAMB.av&&fp&&!fp.tp?camera.position.clone():null;
  if(CAMB.look){/* glide the point we look at, from the old target to where the camera now looks on the planet, so the view never swings off into the sky */
    const dir=new V3();camera.getWorldDirection(dir);const o=camera.position,b=o.dot(dir),c=o.lengthSq()-R*R,disc=b*b-c,dd=disc>0?-b-Math.sqrt(disc):o.length();
    const tgt=o.clone().addScaledVector(dir,Math.max(1,dd)),up=camera.up.clone();camera.position.lerpVectors(CAMB.p,o.clone(),e);
    camera.up.copy(camera.position.clone().normalize().lerp(up,e).normalize());camera.lookAt(CAMB.look.clone().lerp(tgt,e));}
  else{camera.position.lerpVectors(CAMB.p,camera.position,e);camera.quaternion.slerpQuaternions(CAMB.q,camera.quaternion,e);}
  /* the last bit into his head: he's gone before the view reaches his hat, or it goes right through it */if(eye&&k>.4/* the first picture still has the old place */&&camera.position.distanceTo(eye)<(TOON.cfg.wear&&TOON.cfg.wear.hat||(TOON.cfg.hat||'none')!=='none'?.7:.42))CAMB.in=1;
  if(k>=1)CAMB=null;}
var SIZE_OPT={statue:{min:.1,max:8.88/* 14 m: the user's wish */,h:1.58},mlampf:{min:.6,max:1.15,h:1.65},mlampt:{min:.6,max:1.6,h:.49},mlampa:{min:.75,max:1.1,h:2},
  clight:{min:.6,max:1.6,w:.4},cspot:{min:.6,max:1.8,w:.4}};
/* how strongly the ground pulls, how high you jump, and the fastest fall (0: no limit) */
var FPG={g:1,j:1,fall:0};
function updateCamera(dt){if(flight){flightCam(dt);return;}if(scope&&fp){scopeCam();return;}if(fp&&fp.inRocket&&rkInside){if(fp.swim){/* boarded from the water: it's dry in here */fp.swim=fp.under=false;document.body.classList.remove('swim','under');}rocketCam(dt);return;}if(fp&&fp.dive){diveUpdate(Math.min(dt,.05));return;}if(fp&&fp.hs){/* at home: bed, bath, toilet, washstand (12q61) */hsUpdate(dt);if(!fp)return;}else HS.film=0;
  let focus,cf=cam.f,ct=cam.t;
  if(intro){focus=introUpdate(dt);if(!intro)return;cf=focus.clone().normalize();ct=basisAt(cf)[0];}
  else if(fp&&HS.film){cf=fp.p;ct=fp.f;focus=fp.p.clone().multiplyScalar(R);}/* a scene at home is being filmed (12q61) */
  else if(fp){cf=fp.p;ct=fp.f;focus=fp.p.clone().multiplyScalar(R+(ATL.on&&fp.y<-2?fp.y:0));
    /* your feet sit at fp.y. On land: gravity and jumping. In deep water you float with your head above the surface;
       hold C to dive, Space to swim up, and Space at the surface leaps you out, high enough to get up a bank */
    const gh=groundH(fp.p),surf=(MW.on&&MW.inT)?mnSurf(fp.p,fp.y):poolTop(fp.p)??(waterDist(fp.p)>.8||lvDry(fp.p)?-1e4:-.35)/* the ground also goes below the water's level in dry places: the mining planet, lowered parts of a lot */,EYE=1.6,floatY=surf+.22-EYE,tt=performance.now()/1000;
    if(fp.y==null)fp.y=surf-gh>1.3?floatY:gh;
    const deep=!fp.board&&!fp.lead&&surf-gh>1.3&&fp.y<surf-1.0;
    if(deep!==fp.swim){if(!deep){sfx('splashOut');fp.under=false;/* or the hook and the jetpack stay off on dry land (airOff) */}/* going in: 12z6 */fp.swim=deep;document.body.classList.toggle('swim',deep);if(deep&&!fp.saidSwim){fp.saidSwim=1;toast('Swimming · look where you want to go · Ctrl dives, Space swims up · Space at the surface jumps out');}}
    if(fp.board)boardHover(dt,gh,surf);   /* on the hoverboard (12u): no gravity, no swimming, just floating */
    else if(deep){fp.roll=null;/* you swim where you look: forward while looking down takes you down. Ctrl dives, Space swims up.
         Underwater you hang where you stop (no more bobbing back up); at the surface you float */
      const dive=keys.has('KeyC')||keys.has('ControlLeft')||keys.has('ControlRight'),rise=keys.has('Space'),fw=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);
      const sv=swimV(),look=fw*Math.sin(fp.pitch)*1.7*sv,tv=Math.max(-2*sv,Math.min(2*sv,look+(rise?1.8:0)*sv-(dive?1.8:0)*sv)),atSurf=fp.y>floatY-.3;fp.under=!atSurf;/* head under water (the swim animation picks its stroke from this) */
      if(atSurf&&tv<=.05&&!(tv<-.3))fp.vy+=((floatY+.04*Math.sin(tt*2.2)-fp.y)*4-fp.vy*2.5)*dt;   // floating at the surface
      else if(atSurf&&tv>0&&fp.y>=floatY-.05&&fp.vy<3)fp.vy+=((floatY-fp.y)*4-fp.vy*2.5)*dt;           // can't swim higher than the surface (Space jumps out)
      else fp.vy+=(tv-fp.vy)*Math.min(1,dt*4);
      {const y0=fp.y;fp.y+=fp.vy*dt;/* a cave's roof (or floor) stops you */if(cavePen(fp.p,fp.y)>Math.max(1e-4,cavePen(fp.p,y0))){fp.y=y0;fp.vy=0;}}if(fp.y<gh+.1){fp.y=gh+.1;fp.vy=Math.max(0,fp.vy);}}
    else if(fp.sit&&fp.sit.hy!=null){fp.y=fp.sit.hy;fp.vy=0;}   /* sitting on a chair: held at the seat (gravity would pull you through it) */
    else{let fl=0;const wet=fp.y<surf-.3,tol=fp.vy>.5?0:.42+Math.max(0,-fp.vy)*dt*1.5,top=Math.max(fpGround(fp.p,fp.y,tol),/* what you've placed: 13zy-stand-on */frnTop(fp.p,fp.y,tol)),fl0=top>fp.y+1.3?gh:top,airborne=fp.y>fl0+(fp.vy<=0&&pathStep(fp.y-fl0)?.2:.06);fl=fl0;
      if(!airborne&&fp.vy<=0){fp.dj=0;if(fp.wr)wrEnd('land');fp.wj=0;fp.grab=0;WRA.hop=null;}
      /* wall riding: in the air, holding forward, beside a wall you're not facing away from */
      const nearSky=[...skyPaths.values()].some(P=>{const q=skyNear(P,fp.p);return q&&q.lat<SKY_W/2+.4&&q.out<.6&&fp.y>q.h-.3&&fp.y<q.h+2.5;});
      /* no wall running inside a lot (only on the outside of buildings) */
      const inLot=[...LF.values()].some(F=>insideLot(F,fp.p,-.05));
      /* the ride itself: 11b */
      const rode=wrTick(dt,{ok:airborne&&!wet,fwd:keys.has('KeyW')||keys.has('ArrowUp'),back:keys.has('KeyS')||keys.has('ArrowDown'),run:needRunOK(),inLot,nearSky,fl});
      if(!rode){fp.vy-=(wet?7:14*FPG.g)*dt;if(FPG.fall&&fp.vy<-FPG.fall)fp.vy=-FPG.fall;}
      /* walking down a roof you stay on it */if(!rode&&!wet&&roofHug(fl)){fp.vy=0;fpRise(fl-fp.y);fp.y=fl;}
      if(airborne&&!rode&&!wet)frnSlip(dt);if(!rode)lvSlip(dt);
      if(fp.kick){fpNudge(fp.kick.clone().multiplyScalar(dt));fp.kick.multiplyScalar(Math.pow(.08,dt));if(fp.kick.length()<.2)fp.kick=null;}
      if(fp.flipT!=null){fp.flipT+=dt/.5;if(fp.flipT>=1)fp.flipT=null;}
      /* up or down in steps of .3 m at most, however fast: your head stops under whatever is over it (headLid, 10), your feet on the first thing below. Near a house you move along its walls, so what's over and under you changes on the way */
      {let f=fl;const n=Math.max(1,Math.min(40,Math.ceil(Math.abs(fp.vy*dt)/.3))),one=fp.vy*dt/n;
        for(let i=0;i<n;i++){let dy=one;if(i)f=Math.max(fpGround(fp.p,fp.y,dy<0?.42:0),frnTop(fp.p,fp.y,dy<0?.42:0));
          if(fp.vy>0){const u=headLid(fp.p,fp.y,fp.y+1.74+dy);if(u<1e8){fp.y=Math.min(fp.y,Math.max(u-1.73,fp.y-.25,f));/* never down into what he stands on */fp.vy=0;dy=0;i=n;}}
          const land=fp.y+dy<=f;if(land){dy=f-fp.y;/* up a step: your eyes follow in a moment, not at once */if(dy>.1&&dy<.45)fp.ez=Math.max(-.45,(fp.ez||0)-dy);fp.vy=Math.max(0,fp.vy);}
          if(rode)wrRise(dy);else fpRise(dy);if(fp.y<f)fp.y=f;fl=f;if(land)break;}}fp.gnd=fl;}
    wrView(dt);
    fp.h=fp.y;fp.jy=fp.y<=(deep?gh:fp.gnd??gh)+.01||(!fp.swim&&fp.vy<=0&&fp.gnd!=null&&pathStep(fp.y-fp.gnd))?0:1;
    if(fp.ez){fp.ez*=Math.exp(-dt*13);if(fp.ez>-.004||fp.swim||fp.sit||fp.board)fp.ez=0;}
    const eyeH=fp.y+EYE,under=eyeH<surf-.03&&surf-gh>.05;document.body.classList.toggle('under',SWC.un(under));
    /* "up": away from the planet's centre normally, but straight up from the lot while you stand on a flat lot, so the floor feels level */
    let upT=fp.p;/* on or jumping above a sky bridge: keep the planet's up, so the view doesn't swing toward a house */
    /* on a lot, stand along the lot's own up (only once you're actually on it) */
    /* over a connector (it's curved like the planet), use the planet's up too */
    {const VF=fpLotUp();if(VF)upT=VF.c;fp.onLot=!!VF;}
    if(!scope){const ft=fpFovNow();if(Math.abs(camera.fov-ft)>.01){camera.fov+=(ft-camera.fov)*Math.min(1,dt*4);camera.updateProjectionMatrix();}}
    if(!fp.up)fp.up=fp.p.clone();fp.up.lerp(upT,Math.min(1,dt*5)).normalize();const U=fp.up;
    const fh=fp.f.clone().addScaledVector(U,-fp.f.dot(U)).normalize();
    /* the pause menu never moves your view (the user's rule) */
    const eye=fp.p.clone().multiplyScalar(R+fp.y).addScaledVector(U,EYE-(fp.sit?.55:0)-(fp.cr||0)+(fp.ez||0)),look=fh.clone().multiplyScalar(Math.cos(fp.pitch)).addScaledVector(U,Math.sin(fp.pitch));let UT=U;
    /* tripping: seen through his own eyes, the ground comes up; asleep, his eyes are down on the pillow */
    if(!fp.tp&&NEED.trip){const q=tripPose(NEED.trip.t);eye.addScaledVector(U,-1.32*q.down).addScaledVector(fh,.55*q.down);look.applyAxisAngle(new V3().crossVectors(fh,U).normalize(),-.75*Math.min(1,q.a)-fp.pitch*q.down);UT=U.clone().applyAxisAngle(look,.22*q.down);}
    else if(fp.sit&&fp.sit.bed){if(fp.tp)eye.addScaledVector(U,-.4);else eye.addScaledVector(U,-.62).addScaledVector(fp.sit.f,-.5);}
    /* riding a wall: the camera steps out from it so he isn't squeezed against the edge of the picture; through his own eyes, the view leans out with him */
    if(WRA.k>0&&WRA.n&&!fp.inRocket){const k=Math.min(1,WRA.k);if(fp.tp)eye.addScaledVector(WRA.n,.6*k).addScaledVector(U,-.3*k);else{eye.addScaledVector(WRA.n,.2*k).addScaledVector(U,-.14*k);UT=U.clone().applyAxisAngle(look,(WRA.sg||1)*-.1*k);}}
    /* a gun in his hands: over his right shoulder, nearer while he aims (13zx-guns-1) */if(fp.tp&&!fp.front&&GUN.sh>.01)eye.addScaledVector(new V3().crossVectors(fh,U).normalize(),GUN.sh);
    tpEye.copy(eye);
    if(fp.emote!=null){const fwd=fh.clone(),k=Math.min(1,fp.emote*4,(EMO_T-fp.emote)*4),back=eye.clone().addScaledVector(look,-3.4).addScaledVector(U,.45),front=eye.clone().addScaledVector(fwd,1.55).addScaledVector(U,-.15);
      camera.position.copy(back.lerp(front,k*k*(3-2*k)));SWC.put(camera.position,eye,U,dt);camera.up.copy(U);camera.lookAt(eye.clone().addScaledVector(U,-.28));}
    else if(fp.tp){/* from behind, or (fp.front) out in front looking back at your face; looking up or down swings it round you */const cp=fp.front&&!fp.inRocket?eye.clone().addScaledVector(fh,3*Math.cos(fp.pitch)).addScaledVector(U,.3-3*Math.sin(fp.pitch)):eye.clone().addScaledVector(look,-3.4+GUN.near).addScaledVector(U,.45-GUN.near*.2),cd=cp.clone().normalize(),minH=R+(ATL.on?groundH(cd):Math.max(groundH(cd),-.35))+.35;/* in the water: 13zy-swimcam */if(!SWC.put(cp,eye,U,dt)&&cp.length()<minH&&!(MW.on&&MW.inT))cp.setLength(minH);
      /* keep the camera on your side of walls, floors, connectors and sky bridges. Cast both ways: one-sided panels
         (a connector's roof seen from below) only register from their front, so the reverse ray catches those */{const dir=cp.clone().sub(eye),len=dir.length();dir.divideScalar(len);
        const okH=h=>h.object.visible&&!h.object.userData.bpMesh&&!(h.object.material&&h.object.material.transparent&&h.object.material.opacity<.6),tg=[groups.walls,groups.floors,fillG,skyG,CAVE.g,typeof MW!=='undefined'&&MW.on?MW.g:null,typeof MZ!=='undefined'&&MZ.on?MZ.wg:null].filter(Boolean);
        /* back off from the surface by a gap measured square to it, not along the ray: at a glancing angle .25 m along the ray
           leaves the lens a few cm from the wall, and the edge of the view pokes through it (you'd see outside, and yourself through the wall) */
        const _n=new V3(),stop=(h,d0)=>{let k=1;if(h.face){_n.copy(h.face.normal).transformDirection(h.object.matrixWorld);k=Math.max(.22,Math.abs(_n.dot(dir)));}return d0-.3/k;};
        let near=Infinity;tpRay.set(eye,dir);tpRay.far=len;const h1=tpRay.intersectObjects(tg,true).find(okH);if(h1)near=stop(h1,h1.distance);
        tpRay.set(cp,dir.clone().negate());tpRay.far=len;for(const h of tpRay.intersectObjects(tg,true))if(okH(h))near=Math.min(near,stop(h,len-h.distance));
        near=Math.min(near,roofRay(eye,dir,len),SWC.ray(eye,dir,len));if(ATL.on)near=Math.min(near,atlRay(eye,dir,len));if(BOL.on)near=Math.min(near,bolRay(eye,dir,len));if(MAG.on)near=Math.min(near,magRay(eye,dir,len));if(MEC.on)near=Math.min(near,mecRay(eye,dir,len));if(IKW.on)near=Math.min(near,inkRay(eye,dir,len));if(MC.on)near=Math.min(near,mcRay(eye,dir,len));if(PIP.on)near=Math.min(near,pipRay(eye,dir,len));if(BERG.f)near=Math.min(near,SWC.ice(eye,dir,len));if(ARM.on)near=Math.min(near,armRay(eye,dir,len));if(MZ.on)near=Math.min(near,bossRay(eye,dir,len),MZRD.on?MZRN.doorRay(eye,dir,len):Infinity);
        /* in at once, back out gently */const nl=Math.max(.12,Math.min(len,near));fp.camL=fp.camL==null?nl:fp.camL>nl?SWC.in(nl):Math.min(nl,fp.camL+Math.min(SWC.act?6*dt:9,Math.max(.2,nl-fp.camL)*Math.min(1,dt*6)));if(fp.camL<len)cp.copy(eye).addScaledVector(dir,fp.camL);/* the Maze: a wall close behind, and you look over his head instead of at the back of it */if(MZ.on&&!fp.front&&fp.camL<2.4)cp.addScaledVector(U,.8*(1-fp.camL/2.4));}
      SWC.end(cp,dt);camera.position.copy(cp);camera.up.copy(U);camera.lookAt(fp.front&&!fp.inRocket?eye.clone().addScaledVector(U,-.15):SWC.look(cp,eye.clone().addScaledVector(look,1.5),eye,U));}
    else{camera.position.copy(eye);camera.up.copy(UT);camera.lookAt(eye.add(look));}
    lotCam(U,eye,dt);zenCam(U,fh);vitKick(camera);}
  else{if(!focusR)focusR=R;focusR+=(R+lvl*WALL_H-focusR)*Math.min(1,dt*6);focus=cam.f.clone().multiplyScalar(focusR);
    camera.position.copy(focus).addScaledVector(cam.t,-Math.cos(cam.pitch)*cam.dist).addScaledVector(cam.f,Math.sin(cam.pitch)*cam.dist);camera.up.copy(cam.f);camera.lookAt(focus);}
  camSky(focus,cf);
}
/* what goes with a camera: the sun over the place you look at (focus), the colour of the sky, the stars (scenes with their own camera call it too) */
function camSky(focus,cf){skyUpdate();
  /* ceilings: always there when you walk around; in the editor only for levels below the one you're looking into */
  for(const o of objs.floors.values())if(o.userData.ceil)o.visible=fp&&!LOTCAM.on?!o.userData.hzOff:o.userData.l<lvl;
  /* real sunlight from the sun; a soft cool fill from the opposite side so the night side stays playable */
  sun.position.copy(focus).addScaledVector(sunDir,60);sun.target.position.copy(focus);
  rim.position.copy(focus).addScaledVector(sunDir,-40).addScaledVector(cf,25);rim.target.position.copy(focus);
  const dayK=ss(-.2,.25,focus.clone().normalize().dot(sunDir));
  planetMat.uniforms.uLight.value.copy(sun.position).sub(focus).normalize();
  const cr=camera.position.length();atmoMat.uniforms.uFade.value=ss(R*1.16,R*1.6,cr);
  if(theme==='earth'||theme==='desert'){const k=flight&&flight.boom&&flight.boom.burst?1/* Provisional Home is gone, its blue sky too */:Math.max(ss(R*1.5,R*4.2,cr),(1-dayK)*.92);scene.background.copy(theme==='desert'?DSKY:SKY).lerp(SPACE,k);starMat.opacity=k;amb.intensity=.75+.35*dayK;rim.intensity=.5+.35*(1-dayK);}else{scene.background.copy(SPACE);starMat.opacity=1;}
}

/* ---------- tools & hover ---------- */
/* Select is the resting tool unless you switch it off yourself */
let selDefault=(()=>{try{return STORE.text('neon-orbit-seldef')!=='0';}catch(e){return true;}})();
const saveSelDef=()=>{try{STORE.put('neon-orbit-seldef',selDefault?'1':'0');}catch(e){}};
/* after you place, build or demolish something, go back to Select (unless you switched it off) */
const doneTool=()=>setTool('look');let skyFrom=null,fillPick=null,fillEdit=null;let tab='build',tool='pick',wallStyle='log',floorStyle='oak',ceilStyle='plaster',itemType='wheat',doorType='plankdoor',windowType='cottagewin',rot=0,lotSize=2,lotRot=0;
const ghost=new THREE.Group();scene.add(ghost);
/* the top of a lot in hand: a lot is flat, so the middle of it lies under the round ground until it's laid (then the ground is pushed down); it shows through, or it had a hole in it */
const ghostTop=bad=>{const k=bad?'b':'o',C=ghostTop.c||(ghostTop.c={});if(!C[k]){C[k]=(bad?ghostBad:ghostOk).clone();C[k].depthTest=false;C[k].side=THREE.FrontSide;}return C[k];};
const ghostOk=new THREE.MeshBasicMaterial({color:0x19f0ff,transparent:true,opacity:.38,depthWrite:false,side:THREE.DoubleSide});
const ghostGlaze=new THREE.MeshBasicMaterial({color:0xff2244,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const ghostBad=new THREE.MeshBasicMaterial({color:0xff3355,transparent:true,opacity:.45,depthWrite:false,side:THREE.DoubleSide});
const hlMat=new THREE.MeshBasicMaterial({color:0x19f0ff,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false});
const hl=new THREE.Mesh(new THREE.BufferGeometry(),hlMat);hl.visible=false;scene.add(hl);
/* where a wall will start or end: a wall-high comic-book pillar standing on the corner, like the Sims' wall cursor. A round
   yellow post (two-tone cel shading, thick black ink outline, a white shine down the side facing you) that ends in an
   arrowhead pointing down at the corner, with a yellow-and-ink dot on the floor. It pops (squash and stretch) each time it
   moves to a new corner, and the arrowhead gives a little nudge down every second */
function comicPillar(){const g=new THREE.Group(),pop=new THREE.Group(),spin=new THREE.Group();g.add(pop);
  /* outline of the post, from the arrow's tip at 0 up to a rounded top a little under the wall's height */
  const H=WALL_H-.15,prof=(o,tip)=>{const p=[new THREE.Vector2(0,tip)];p.push(new THREE.Vector2(.22+o,.34+o*.4),new THREE.Vector2(.095+o,.34+o*.4),new THREE.Vector2(.095+o,H-.08));
    for(let i=1;i<=6;i++){const a=i/6*Math.PI/2;p.push(new THREE.Vector2((.095+o)*Math.cos(a),H-.08+(.095+o)*Math.sin(a)));}return p;};
  const body=new THREE.Mesh(new THREE.LatheGeometry(prof(0,0),20),new THREE.MeshToonMaterial({color:0xffd02a,emissive:0xa06400}));
  const ink=new THREE.Mesh(new THREE.LatheGeometry(prof(.028,-.07),20),new THREE.MeshBasicMaterial({color:0x14100c,side:THREE.BackSide}));
  const shine=new THREE.Mesh(new THREE.PlaneGeometry(.026,H-.55),new THREE.MeshBasicMaterial({color:0xfffbe8}));shine.position.set(-.045,.42+(H-.55)/2,.084);shine.rotation.y=-.45;
  const sh2=new THREE.Mesh(new THREE.PlaneGeometry(.05,.14),new THREE.MeshBasicMaterial({color:0xfffbe8}));sh2.position.set(-.08,.27,.12);sh2.rotation.set(-.55,-.5,0);
  spin.add(shine,sh2);pop.add(ink,body,spin);
  const dot=new THREE.Group();dot.add(new THREE.Mesh(new THREE.CircleGeometry(.17,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x14100c})));
  const dy=new THREE.Mesh(new THREE.CircleGeometry(.12,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffc21a}));dy.position.y=.004;dot.add(dy);g.add(dot);
  g.traverse(o=>{if(o.isMesh){o.renderOrder=4;o.frustumCulled=false;}});g.userData={pop,spin,dot,popT:9,at:''};return g;}
const marker=comicPillar();marker.visible=false;scene.add(marker);
function markerTick(t){if(!marker.visible)return;const U=marker.userData,k=marker.position.toArray().map(v=>v.toFixed(2)).join();if(k!==U.at){U.at=k;U.popT=0;}
  /* the pop on arriving at a corner: squashed, stretched tall, settling with a wobble */
  U.popT+=1/60;const e=Math.exp(-U.popT*7),w=Math.sin(U.popT*26)*e,ph=(t*1.1)%1,nud=ph<.15?Math.sin(ph/.15*Math.PI):0;
  U.pop.scale.set(1+.22*w,1-.16*w,1+.22*w);U.pop.position.y=.06*nud;U.dot.scale.setScalar(1+.3*nud+.3*Math.max(0,w));
  /* the shine stays on the side facing the camera */
  marker.updateMatrixWorld();const c=marker.worldToLocal(camera.getWorldPosition(new V3()));U.spin.rotation.y=Math.atan2(c.x,c.z);}
const ringMat=new THREE.MeshBasicMaterial({color:0x19f0ff,transparent:true,opacity:.7,depthWrite:false});
const foot=new THREE.Mesh(new THREE.RingGeometry(.9,1,48).rotateX(-Math.PI/2),ringMat);foot.visible=false;scene.add(foot);
/* what follows the mouse while you place something: the real thing itself, exactly as it will stand (the user's rule: no blue
   hologram). Where it can't go it gets a red glaze over it */
function placeModel(def,extra,sz,bad){return ghostReal(moving?def.make({...moving.rec,...extra,p:undefined,f:undefined,rot:undefined,y:extra.y,lot:extra.lot}):def.make(def.sty?{...styNew(def),sz,...extra}:{sz,...lookHand(def.id),...extra}),bad);}
function ghostReal(o,bad){if(!bad)return o;const add=[];o.traverse(m=>{if(m.isMesh&&!m.userData.ink&&m.visible&&m.geometry)add.push(m);});
  for(const m of add){const r=m.isInstancedMesh?m.clone(false):new THREE.Mesh(m.geometry,ghostGlaze);r.material=ghostGlaze;if(!m.isInstancedMesh){r.renderOrder=m.renderOrder+1;}r.position.set(0,0,0);r.quaternion.identity();r.scale.set(1,1,1);r.updateMatrix();r.userData={noShadow:1};m.add(r);}return o;}
const clearGhost=()=>{for(const c of ghost.children)if(c.userData.disp)c.traverse(m=>{if(m.isMesh&&m.userData.own)m.geometry.dispose();});ghost.clear();};
const ghostify=(o,bad)=>{o.traverse(m=>{if(m.userData.ink)m.visible=false;else if(m.isMesh)m.material=bad?ghostBad:ghostOk;});return o;};
const hideAll=()=>{if(hoverKey){hoverKey='';clearGhost();}hl.visible=marker.visible=foot.visible=false;};
function setHL(F,i0,j0,i1,j1,bad){const l=[];for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)l.push([i,j]);hl.geometry.dispose();hl.geometry=lotGeo(F,l,LY(F,lvl)+.07,false,2);hlMat.color.set(bad?0xff3355:0x19f0ff).multiplyScalar(.6);hl.visible=true;}
function placeMarker(F,gi,gj){marker.position.copy(lp(F,gi,gj,LY(F,lvl)+.07));marker.quaternion.setFromUnitVectors(new V3(0,1,0),lotUp(F,gi,gj,LY(F,lvl)));marker.visible=true;}
/* the pieces a drag from (si, sj) to (ci, cj) lays: along the squares' lines, or corner to corner across them; the first and last one shorter when the length steps say so (12wa2) */
function wallPath(d){if(WSZ.curve===3){/* Shape: Room = the four walls of a rectangle, from corner to corner */const a=Math.round(d.si),b=Math.round(d.sj),c=Math.round(d.ci),e=Math.round(d.cj),L=(D,line,p,q)=>runSegs({lot:d.lot,d:D,l:lvl},line,Math.min(p,q),Math.max(p,q));d.end=[c,e];return[...L(0,b,a,c),...(b!==e?L(0,e,a,c):[]),...L(1,a,b,e),...(a!==c?L(1,c,b,e):[])];}
  if(WSZ.curve)return cvPath(d);const di=d.ci-d.si,dj=d.cj-d.sj,ai=Math.abs(di),aj=Math.abs(dj),fi=d.si%1!==0,fj=d.sj%1!==0,lay=(D,line,a,b)=>runSegs({lot:d.lot,d:D,l:lvl},line,a,b);d.end=null;
  if(!fi&&!fj&&Math.min(ai,aj)>Math.max(ai,aj)*.5){const F=LF.get(d.lot),sx=Math.sign(di),sy=Math.sign(dj),n=Math.min(wszSnap((ai+aj)/2),sx>0?F.w-d.si:d.si,sy>0?F.h-d.sj:d.sj),D=sx*sy>0?2:3,x=d.si+n*sx;
    d.end=[x,d.sj+n*sy];return lay(D,D===2?d.sj-d.si:d.sj+d.si,Math.min(d.si,x),Math.max(d.si,x));}
  if(fi||(!fj&&ai>=aj)){d.end=[d.ci,d.sj];return lay(0,d.sj,Math.min(d.si,d.ci),Math.max(d.si,d.ci));}d.end=[d.si,d.cj];return lay(1,d.si,Math.min(d.sj,d.cj),Math.max(d.sj,d.cj));}
const rect=d=>[Math.min(d.si,d.ci),Math.min(d.sj,d.cj),Math.max(d.si,d.ci),Math.max(d.sj,d.cj)];
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function nearestEdge(P){const F=P.F,ri=Math.round(P.gi),rj=Math.round(P.gj);
  return Math.abs(P.gj-rj)<Math.abs(P.gi-ri)?{lot:P.lot,i:cl(Math.floor(P.gi),0,F.w-1),j:cl(rj,0,F.h),d:0,l:lvl}:{lot:P.lot,i:cl(ri,0,F.w),j:cl(Math.floor(P.gj),0,F.h-1),d:1,l:lvl};}
/* new lots line up with the screen; R turns them */
function exFor(dir){const r=new V3().crossVectors(cam.t,cam.f);r.addScaledVector(dir,-r.dot(dir)).normalize();return r.applyAxisAngle(dir,lotRot);}
function fFor(dir){const f=cam.t.clone().negate();f.addScaledVector(dir,-f.dot(dir)).normalize();return f.applyAxisAngle(dir,rot*Math.PI/4);}
const lotPrice=(w,h)=>w*h*LOT_TILE;

const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
let pointer=null,drag=null,hoverKey='',hover=null;
function aim(p){const r=cvRect();ndc.set((p.x-r.left)/r.width*2-1,-(p.y-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);}
function pickSphere(){const o=ray.ray.origin,d=ray.ray.direction,b=o.dot(d),c=o.dot(o)-R*R,disc=b*b-c;if(disc<0)return null;const t=-b-Math.sqrt(disc);return t<0?null:o.clone().addScaledVector(d,t).normalize();}
/* distance along the mouse ray to the ground, so lots on the far side of the planet are never picked through it */
/* how far the ray goes before the ground: measured to a sphere a bit inside the planet, as deep as the most sunken lot, so sunk lot floors can still be clicked */
function groundT(){let sk=0;for(const F of LF.values())sk=Math.max(sk,(F.s||0)+(F.pit||0));const rr=R-sk-.1,o=ray.ray.origin,d=ray.ray.direction,b=o.dot(d),c=o.dot(o)-rr*rr,disc=b*b-c;if(disc<0)return Infinity;const t=-b-Math.sqrt(disc);return t>0?t:Infinity;}
function pickLot(){const h=ray.intersectObjects(picks.children.filter(m=>m.userData.l===lvl),false)[0],lim=groundT()+1.5,q=lvl?null:pickSide(Math.min(lim,h?h.distance:1e9));if(q)return q;if(!h||!h.uv||h.distance>lim)return null;const lot=h.object.userData.lot;return{lot,F:LF.get(lot),gi:h.uv.x,gj:h.uv.y};}
/* walls and fences: the lot's edge catches the mouse from .6 of a tile outside it, or you'd have to hit its corners to the pixel */
function pickEdge(){let b=null;const O=ray.ray.origin,D=ray.ray.direction,g=groundT()+1.5;for(const[lot,F]of LF){const dh=D.dot(F.c);if(dh>-1e-4)continue;const t=(R-(F.s||0)+LY(F,lvl)+.04-O.dot(F.c))/dh;if(t<0||t>g||b&&t>b.t)continue;const x=O.dot(F.ex)/T+F.w/2+D.dot(F.ex)/T*t,y=O.dot(F.ez)/T+F.h/2+D.dot(F.ez)/T*t,u=cl(x,0,F.w),v=cl(y,0,F.h);if(Math.hypot(x-u,y-v)<.6)b={t,lot,F,gi:u,gj:v};}return b;}
/* the upright side of a lowered or raised tile, nearer than max: counts as the tile at its foot, right at that side (the picks are flat, so the mouse went between them) */
function pickSide(max){let b=null;const O=ray.ray.origin,D=ray.ray.direction;for(const[lot,F]of LF){if(!F.hs)continue;let lo=0,hi=0;for(const v of Object.values(F.hs)){lo=Math.min(lo,v);hi=Math.max(hi,v);}const h0=O.dot(F.c)-(R-(F.s||0)),dh=D.dot(F.c);if(dh>-1e-4)continue;const x0=O.dot(F.ex)/T+F.w/2,dx=D.dot(F.ex)/T,y0=O.dot(F.ez)/T+F.h/2,dy=D.dot(F.ez)/T,t1=Math.min((lo-h0)/dh,max);let i=null,j=null;
  for(let t=Math.max(0,(hi+.05-h0)/dh);t<=t1;t+=.04){const u=Math.floor(x0+dx*t),v=Math.floor(y0+dy*t),y=h0+dh*t,inn=u>=0&&v>=0&&u<F.w&&v<F.h;if(inn&&y<lvH(F,u,v)-.03){if(i!=null&&(u!==i||v!==j)&&t<(b?b.t:max)-.05)b={t,lot,F,gi:cl(x0+dx*t,i+.02,i+.98),gj:cl(y0+dy*t,j+.02,j+.98)};break;}if(inn){i=u;j=v;}else i=null;}}return b;}
/* in the raised view on a lot the ray starts behind you (aimCenter): there the reach counts from your own eyes */
const reachFar=m=>fp&&LOTCAM.on&&m<30?m+2.6:m,reachOk=(h,m)=>!(fp&&LOTCAM.on&&m<30)||h.point.distanceTo(tpEye)<=m;
function pickObj(list,maxD=Infinity){const gT=Math.min(groundT()+.3,reachFar(maxD)),S=fp||!list.includes(groups.items)?null:softAt(gT);for(const h of ray.intersectObjects(list,true)){if(h.distance>gT)break;if(!reachOk(h,maxD))continue;if(S&&S.d<h.distance)return S.o;let a=h.object;while(a&&!a.userData.kind)a=a.parent;if(a&&(a.userData.l===lvl||fp&&!LOTCAM.on||tallHere(a,h.point)))return a;}return S?S.o:null;}
/* a thing of a storey below that reaches up into this one (a big statue, stairs): it counts here too, where it is above this floor (the user's rule) */
function tallHere(o,p){const U=o.userData;if(fp&&!LOTCAM.on||U.kind!=='items'||!(U.l<lvl))return false;const r=state.items[U.key],F=r&&LF.get(r.lot);if(!F)return false;const y0=R-(F.s||0)+LY(F,lvl);return p.dot(F.c)>y0+.02&&reachUp(o,F)>y0+.12;}
/* how high the top of a thing is over the middle of the planet, along its lot's up (looked at again when it was made anew or scaled) */
const _ruB=new THREE.Box3(),_ruM=new THREE.Matrix4(),_ruR=new THREE.Matrix4(),_ruC=new WeakMap();
function reachUp(o,F){const q=_ruC.get(o),now=performance.now();if(q&&now-q.t<2000/* its style may only arrive later */&&q.n===o.children.length&&q.s===o.scale.y&&q.x===o.position.x&&q.y===o.position.y&&q.z===o.position.z)return q.h;o.updateMatrixWorld(true);_ruR.makeBasis(F.ex,F.c,F.ez).invert();let h=-1e9;o.traverse(m=>{if(!m.isMesh||!m.visible||!m.geometry)return;const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();h=Math.max(h,_ruB.copy(g.boundingBox).applyMatrix4(_ruM.multiplyMatrices(_ruR,m.matrixWorld)).max.y);});_ruC.set(o,{t:now,n:o.children.length,s:o.scale.y,x:o.position.x,y:o.position.y,z:o.position.z,h});return h;}
/* things with gaps in them (blades of grass, pots on a rail): while building, a click between the blades means the thing too. type → how much of its box counts sideways */
const SOFT_HIT={plgrass:.72,plherb:1,plhang:.8},softB=new WeakMap(),_shR=new THREE.Ray(),_shM=new THREE.Matrix4(),_shP=new V3();
function softAt(gT){let b=null;for(const k in state.items){const rec=state.items[k],w=SOFT_HIT[rec.type];if(!w||(rec.l||0)!==lvl)continue;const o=objs.items.get(k);if(!o||!o.visible)continue;let q=softB.get(o);if(!q||q.n!==o.children.length){o.updateMatrixWorld(true);const inv=_shM.copy(o.matrixWorld).invert(),B=new THREE.Box3(),m4=new THREE.Matrix4();
    o.traverse(m=>{if(m.isMesh&&m.visible&&m.geometry){if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();B.union(m.geometry.boundingBox.clone().applyMatrix4(m4.multiplyMatrices(inv,m.matrixWorld)));}});if(B.isEmpty())continue;const x=(B.max.x-B.min.x)*(1-w)/2,z=(B.max.z-B.min.z)*(1-w)/2;B.min.x+=x;B.max.x-=x;B.min.z+=z;B.max.z-=z;softB.set(o,q={B,n:o.children.length});}
  if(_shR.copy(ray.ray).applyMatrix4(_shM.copy(o.matrixWorld).invert()).intersectBox(q.B,_shP)){const d=_shP.applyMatrix4(o.matrixWorld).distanceTo(ray.ray.origin);if(d<=gT&&(!b||d<b.d))b={o,d};}}return b;}
/* what a lamp or a plant can hang from at this place on a lot: the floor of the storey above, an old ceiling tile, a roof. gi,gj in tiles */
function hangsFrom(lot,gi,gj,l){const i=Math.floor(gi),j=Math.floor(gj),up=state.floors[fk(lot,i,j,l+1)];if(up&&!overStairs(up)||state.floors[fk(lot,i,j,l)+'|c'])return true;const h=roofRoomAt(lot,gi,gj,l);return h!=null&&h<2*WALL_H;}
const NO_CEIL='It needs a ceiling or a roof above it';
/* the fence the mouse is over, taken as one closed face: the ray slips between its bars and would mean the ground behind. ev(t) = that spot on it */
function fenceAt(){let b=null;const gT=groundT()+.3,D=ray.ray.direction,O=ray.ray.origin,n=new V3(),q=new V3();for(const[k,w]of Object.entries(state.walls)){if((w.l||0)!==lvl||!isFence(w))continue;const o=objs.walls.get(k),F=LF.get(w.lot);if(!o||!F)continue;const y=LY(w.lot,w.l)+lvWallBase(w),A=wallP(w,0),B=wallP(w,1),a=lp(F,A[0],A[1],y),e=lp(F,B[0],B[1],y).sub(a),u=F.c,L=e.lengthSq();n.crossVectors(e,u);const dn=D.dot(n);if(Math.abs(dn)<1e-6)continue;
    const d=q.copy(a).sub(O).dot(n)/dn;if(d<=0||d>gT||(b&&d>=b.distance))continue;q.copy(D).multiplyScalar(d).add(O).sub(a);const t=q.dot(e)/L,h=q.dot(u);if(t<0||t>1||h<0||h>FENCE_H)continue;b={distance:d,o,p:q.clone().add(a)};}return b;}
function ripeAt(maxD){const o=pickObj([groups.items],maxD);if(!o)return null;const rec=state.items[o.userData.key],def=rec&&ITEM_BY[rec.type];if(def&&def.cat==='farm'&&farmTheirs(o.userData.key))return null;
  /* a tree that is a quarter grown already gives leaves (whoever felled every tree had none for 15 minutes); wood only when it's full grown */
  return def&&!rec.bp&&def.grow&&growP(rec,def.grow)>=(rec.type==='pine'&&!/axe|saw/.test(heldItem()||'')?.25:1)?{rec,def,key:o.userData.key}:null;}
const isNatural=o=>{const r=o?.userData.kind==='items'&&state.items[o.userData.key];return!!r&&((ITEM_BY[r.type]?.cat==='wild'&&!r.placed)||r.type==='wreck');};
/* trees, bushes and rocks that grew here can be cleared with the Destroy tool (the user's wish): they're just gone, nothing goes to storage */
const canClear=o=>['pine','boulder','wplant','stick','pebble'].includes(state.items[o.userData.key]?.type);
const clickable=()=>{const pn=pickPin();if(pn)return pn;const o=pickNear(pickObj([groups.items,groups.walls,groups.lots]));return o&&o.userData.kind!=='walls'&&(!isNatural(o)||state.items[o.userData.key]?.type==='wreck')?o:null;};

function updateHover(){if(drag?.type==='pipe')return;
  if(fp||intro)return;
  if(!pointer||drag?.type==='cam'||drag?.type==='pan'||drag?.type==='resize'||drag?.type==='lotmove'||drag?.type==='sofa'||drag?.type==='winsize'||drag?.type==='beltpt')return;
  aim(pointer);
  if((tool==='look'||tool==='pick')){canvas.style.cursor=tool==='pick'?(((selLot||PULL.lv)&&pickArrow())||pickSofaArrow()?'grab':clickable()?'pointer':wallCursor()):'';hl.visible=marker.visible=foot.visible=false;return;}
  canvas.style.cursor='';
  if(tool==='path'){hl.visible=marker.visible=foot.visible=false;return;}/* 12w8 */
  if(tool==='connect'){hl.visible=marker.visible=foot.visible=false;if(fillEdit)return;const L=lotUnder(),edge=L?edgeAt(LF.get(L.lot),L.d):-1,hk='cn'+(L?.lot)+edge+JSON.stringify(fillPick);canvas.style.cursor=L?'pointer':'';if(hk===hoverKey)return;hoverKey=hk;clearGhost();
    const line=(lot,e,mat)=>{const F=LF.get(lot);if(!F)return;const[a,b]=lotEdgeG(F,e),pts=[];for(let k=0;k<=8;k++)pts.push(lp(F,a[0]+(b[0]-a[0])*k/8,a[1]+(b[1]-a[1])*k/8,.25));const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,.09,6),mat);m.userData.disp=1;ghost.add(m);};
    if(fillPick)line(fillPick.lot,fillPick.edge,ghostOk);if(L)line(L.lot,edge,fillPick&&(L.lot===fillPick.lot||!fillShape({a:fillPick,b:{lot:L.lot,edge},levels:[0]}))?ghostBad:ghostOk);return;}
  if(tool==='skybridge'){hl.visible=marker.visible=foot.visible=false;const k=pickDoorAny();canvas.style.cursor=k?'pointer':'';const hk='sky'+skyFrom+'|'+k;if(hk===hoverKey)return;hoverKey=hk;clearGhost();
    if(skyFrom&&k&&k!==skyFrom){const P=skyPath(skyFrom,k),cost=P?Math.ceil(P.len)*SKY_PRICE:0,bad=!P||state.credits<cost;if(P){const g=skyGeo(P);g.traverse(o=>{if(o.isMesh)o.material=bad?ghostBad:ghostOk;});g.userData.disp=1;ghost.add(g);}
      setHint(P?`Sky bridge · ${P.len.toFixed(1)} m · ₵${fmt(cost)} · click to build`:'Too close or too far apart for a bridge');}
    else if(skyFrom){const D=doorInfo(skyFrom);if(D){const m=new THREE.Mesh(new THREE.TorusGeometry(.55,.06,8,24),ghostOk);m.position.copy(D.p).addScaledVector(D.dir,.05);m.quaternion.setFromUnitVectors(new V3(0,0,1),D.dir);m.userData.disp=1;ghost.add(m);}}
    return;}
  if(tool==='delete'){
    hl.visible=marker.visible=foot.visible=false;let o=pickObj([groups.items,groups.walls,groups.floors]);if(!o||o.userData.kind==='floors')o=fenceAt()?.o||o;if(isNatural(o)&&!canClear(o))o=null;const bs=bscHit(o);/* a belt: one section of it (12zt1f), Shift the whole */
    /* one press only deletes one kind of thing: taking a door out must not take the wall that comes back behind it a moment later */
    if(o&&drag?.type==='del'){/* this runs every frame: a click must not go on through to what stands behind, so the mouse has to move on before the next one goes */if(drag.at&&Math.hypot(pointer.x-drag.at.x,pointer.y-drag.at.y)<9)return;drag.at={x:pointer.x,y:pointer.y};
      const kd=isNatural(o)?'wild':o.userData.kind,D=drag.kind||(drag.kind=kd);if(kd===D)bs?bs.del():del(o.userData.kind,o.userData.key);else if(D==='walls'&&(kd==='doors'||kd==='windows'))del('walls',o.userData.key);return;}
    const k=bs?bs.id:o?o.userData.kind+'|'+o.userData.key:'';
    if(k!==hoverKey){hoverKey=k;clearGhost();const g=bs&&bs.ghost();if(o)ghost.add(g||ghostify(o.clone(),true));}
    return;
  }
  if(tool==='drain'){hl.visible=marker.visible=foot.visible=false;clearGhost();const d=pickSphere(),w=d&&waterAt(d);canvas.style.cursor=w?'pointer':'';const k=w?waterKey(w):'';if(k===hoverKey||popSel)return;hoverKey=k;waterShow(w);setHint(w?`${w.river!=null?'River':w.big?'Big lake':'Small lake'} · click to remove it for ₵${fmt(waterPrice(w))}`:'Point at a lake or a river');return;}
  if(tool==='lot'){
    const dir=drag?.type==='lotturn'?drag.dir:pickSphere();if(!dir||lvl){hideAll();return;}
    const k='L'+dir.toArray().map(x=>x.toFixed(3))+lotSize+lotRot;if(k===hoverKey)return;hoverKey=k;
    const rec=(r=>lotSnap?snapLotRec(r):r)({c:dir.toArray(),ex:exFor(dir).toArray(),w:lotSize,h:lotSize}),bad=!lotValid(rec)||crHave()<lotPrice(lotSize,lotSize);hover={rec,bad};
    clearGhost();const g=slab(prepLot(rec),.05,bad?ghostBad:ghostOk,ghostTop(bad));g.userData.disp=1;ghost.add(g);if(lotSnap==='mid')lotMidLine(ghost);hl.visible=marker.visible=foot.visible=false;return;
  }
  if(tool==='select'){hl.visible=marker.visible=false;const dir=pickSphere();ringMat.color.set(0x19f0ff);
    if(drag?.type==='select'){if(dir)drag.b=dir;const S=selRect(drag.B,drag.b);selBoxShow(S);foot.visible=false;
      const C=selContents(S);setHint(`${Math.max(1,Math.round(S.x1-S.x0))} × ${Math.max(1,Math.round(S.y1-S.y0))} m · ${C.cell?CELL.say(C):`${C.lots.length} lot${C.lots.length===1?'':'s'} · ${C.items.length} thing${C.items.length===1?'':'s'}`}${C.paths.length?` · ${C.paths.length} path${C.paths.length===1?'':'s'}`:''} selected`);return;}
    selBoxShow(selArea);if(selArea)foot.visible=false;else if(dir){freeFrame(foot,dir,basisAt(dir)[0],.05);foot.scale.setScalar(.6);foot.visible=true;}else foot.visible=false;return;}
  selBox.visible=false;
  if(tool==='cell'){cellHover();return;}/* a copied piece of a lot (13zy-cell-copy) */
  if(tool==='paste'){hl.visible=marker.visible=foot.visible=false;const dir=lvl?null:pickSphere();if(!clip||!dir){hideAll();hover=null;return;}if(!modelsHand(clip.items.map(i=>i.type))){clearGhost();hideAll();hover=null;hoverKey='~';return;}
    const k='P'+dir.toArray().map(x=>x.toFixed(3))+pasteRot;if(k===hoverKey)return;hoverKey=k;const plan=clipPlan(dir,pasteRot);hover={plan};
    clearGhost();const gm=plan.bad?ghostBad:ghostOk;for(const L of plan.lots){const g=slab(prepLot(L.rec),.06,gm,gm);g.userData.disp=1;ghost.add(g);}
    if(plan.paths.length)ghost.add(clipPathGhost(plan.paths,!!plan.bad));for(const it of plan.items){const def=ITEM_BY[it.type];if(!def)continue;const o=ghostReal(def.make(it),!!plan.bad);freeFrame(o,it.p,it.f,.02);ghost.add(o);}
    setHint(`Paste · ${clipTxt()}`+(plan.bad==='lock'?' · not unlocked yet: '+clipLocked(clip).slice(0,3).join(', '):plan.bad==='money'?' · you don\'t have that much':plan.bad?' · no room here':'')+' · R turns it');return;}
  if(tool==='roof')roofFollow();const P=pickLot()||(tool==='wall'?pickLotEdge():null)||(tool==='wall'?pickEdge():null);foot.visible=false;
  if(tool==='wall'){
    hl.visible=false;const w=WALL_BY[wallStyle];
    if(drag?.type==='wall'){if(!P||P.lot!==drag.lot)return;[drag.ci,drag.cj]=wallPt(P,1);
      const k='w'+drag.ci+','+drag.cj+wallStyle+wszKey();if(k===hoverKey)return;hoverKey=k;clearGhost();
      const path=wallPath(drag);let n=0,bad=0;const GW=drag.gw||(drag.gw=new Map());/* pieces made during this drag, shown again instead of made again */
      for(const s of path){const o=wallRec(s),q=wszOn(s),ok=drag.out?null:o?wallJoin(o,q):supported(q);if(ok)n++;else if(!o)bad++;const gr={...(ok&&o?ok:q),style:wallStyle},gk=JSON.stringify(gr)+!!ok;let gw=GW.get(gk);if(!gw)GW.set(gk,gw=makeWall(gr,ok?null:ghostBad));ghost.add(gw);}
      placeMarker(P.F,...(drag.end||[drag.ci,drag.cj]));{const wd=wallStyle==='log'&&n&&!CREATIVE?wallCost(path.map(s=>({...wszOn(s),style:'log'}))):0,no=wd>crHave();walTag(drag.out?'Over the edge':bad&&!n?'Nothing below':wd?`${n} · ₵${fmt(wd)}`:`${n}${CREATIVE?'':' · Free'}`,drag.out||bad||no);}setHint(`${n} wall${n===1?'':'s'}`+(wallStyle==='log'&&n&&!CREATIVE?` · ₵${fmt(wallCost(path.map(s=>({...s,style:'log'}))))}`:'')+(drag.out?' · over the edge of the lot':bad?` · ${bad} need support below`:'')+(WSZ.curve===1?' · mouse wheel bends it, R turns it over':''));
    }else{if(!P){hideAll();return;}const[ci,cj]=wallPt(P),k='c'+P.lot+ci+','+cj;if(k!==hoverKey){hoverKey=k;clearGhost();placeMarker(P.F,ci,cj);}}
    return;
  }
  marker.visible=false;
  if(tool==='roof'){roofHover(P);return;}if(tool==='level'){lvHover(P);return;}
  if(tool==='floor'){
    const fs=floorStyle,sfx_='',fl=FLOOR_BY[fs];
    if(drag?.type==='floor'){if(!P||P.lot!==drag.lot)return;drag.ci=cl(Math.floor(P.gi),0,P.F.w-1);drag.cj=cl(Math.floor(P.gj),0,P.F.h-1);
      const k='r'+drag.ci+','+drag.cj;if(k===hoverKey)return;hoverKey=k;const[a,b,c,d]=rect(drag);setHL(P.F,a,b,c,d);
      let n=0;for(let i=a;i<=c;i++)for(let j=b;j<=d;j++)if(state.floors[fk(drag.lot,i,j,lvl)+sfx_]?.style!==fs)n++;
      setHint(`${n} tile${n===1?'':'s'} · ${fl.price?'₵'+fmt(n*fl.price):'free'}`);
    }else{if(!P){hideAll();return;}const i=cl(Math.floor(P.gi),0,P.F.w-1),j=cl(Math.floor(P.gj),0,P.F.h-1),k='t'+P.lot+i+','+j;if(k!==hoverKey){hoverKey=k;setHL(P.F,i,j,i,j);}}
    return;
  }
  if(tool==='door'||tool==='window'){
    /* pointing straight at a wall picks that wall; otherwise the grid edge nearest the mouse */
    const isW=tool==='window',ty=isW?windowType:doorType,wo=pickObj([groups.walls])||(isW?null:fenceAt()?.o),wr=wo&&state.walls[wo.userData.key];
    if(!P&&!wr){hideAll();hover=null;return;}
    const e=wr?{...wr,l:wr.l||0}:nearestEdge(P),key=wk(e.lot,e.i,e.j,e.d,e.l);if(!isW){doorHover(P,wo,wr,wr||state.walls[key]||e,key);return;}const k='w'+key+ty+JSON.stringify(winHand(ty));if(k===hoverKey)return;hoverKey=k;hl.visible=false;
    const fn=isFence(state.walls[key]),bad=!state.walls[key]||fn||(doorsOn(key)||[]).some(q=>!q.own)||winUps(state.walls[key]).length>0;hover={key,bad};
    /* the window sits inside the (thicker) wall, so draw its preview on top or the wall hides it */
    clearGhost();const dg=ghostReal(makeWindow(e,ty,key,winHand(ty),null),bad);
    dg.traverse(m=>{if(!m.isMesh)return;const f=x=>{const c=x.clone();c.onBeforeCompile=x.onBeforeCompile;c.customProgramCacheKey=x.customProgramCacheKey;c.polygonOffset=true;c.polygonOffsetFactor=-60;c.polygonOffsetUnits=-400;return c;};m.material=Array.isArray(m.material)?m.material.map(f):f(m.material);});ghost.add(dg);return;
  }
  if(tool==='item'){
    const def=ITEM_BY[itemType];if(def?.line&&!moving){btHover(P);return;}const poor=(moving?moving.copy>0&&state.credits<moving.copy:stored(itemType)<=0&&state.credits<(def?.price||0));
    /* the look it will have (12w8b) */const lkq=def?.sty?(moving?(moving.rec.lk?{lk:moving.rec.lk}:{}):styNew(def)):{},lkK=(lkq.lk?JSON.stringify(lkq.lk):'')+(lookTake(itemType)?JSON.stringify(STY.take):'');
    /* its model is still on its way (02) */if(!modelsHand([itemType])){clearGhost();hideAll();hover=null;hoverKey='~';return;}
    /* its shape is still being made: the ghost waits (12w8b2) */if(def?.sty){const q=moving?moving.rec:{...styNew(def),sz:lookSz(itemType),...(P?{lot:P.lot}:{})};if(!styReady(q,0)){STY.hand=styPKey(def,styLook(def,q),q);hover=null;return;}}
    /* what hangs on a wall (12w-lot-grid) */if(def?.wall&&hangHover(def,P,lkq,lkK,poor))return;
    if(P){backTurn(P);const r4=Math.round(rot/2)%4,rq=def.stairs?r4:(rot/2)%4,sz=moving?moving.rec.sz||1:lookSz(itemType);
      /* everything else keeps to the small squares: as many as its real size covers, centred on the mouse */
      const ext=def.stretch?sofaSnapRec({lot:P.lot,len:moving?.rec.len||2,off:moving?.rec.off||0}):null,full={lot:P.lot,l:lvl,type:itemType,rot:rq,sz,...lkq,...(ext?{len:ext.len,off:ext.off}:{}),...(def.roof&&moving?roofLook(moving.rec):{}),...(moving&&bedKeep(moving.rec)),...(def.fac==='lift'?{rh:BT.rh,td:BT.td}:{}),...(def.fac&&moving?beltKeep(moving.rec):{})};
      /* a small statue over a table goes on top of it, in its middle */
      let top=0,tk=onTopOk(itemType,sz)?tableAim(P.lot,P.F,lvl)||lotTableAt(P.lot,lvl,P.gi,P.gj):null;if(tk&&state.items[tk+'|t'])tk=null;if(tk)top=styTopOf(state.items[tk]);
      /* or on a low wall (12wa2) */const wt=!tk&&onTopOk(itemType,sz)?wallTopAim(P,lvl):null;if(wt)top=wt.top;
      const t=tk&&state.items[tk],SN=def.fac&&!t?facSnap(full,P):null,rr=SN?SN.r:rq,c=t?itemC(t):wt?wt.c:SN?SN.c:P.tuck?P.tuck:snapOrigin(full,P.gi,P.gj,rq,P.F),[i,j]=t?[t.i,t.j]:itemType==='spiral'?[cvR(c[0]-.5),cvR(c[1]-.5)]:tileOf(P.F,c);
      const rec={lot:P.lot,i,j,l:lvl,...(def.stairs||(t&&t.gx==null)?{}:{gx:c[0],gy:c[1]}),...(ext?{len:ext.len,off:ext.off}:{}),...(wt?{wt:1}:{})};Object.assign(full,rec);
      /* belts, splitters, lifts: joined to what's there, as high as it is (12zt1c) */
      if(def.fac){if(SN){full.rot=rr;delete full.el;delete full.eh;delete full.dn;if(SN.eh)full.eh=SN.eh;if(SN.rh)full.rh=SN.rh;if(SN.dn)full.dn=1;if(SN.wy&&!full.wy)full.wy=SN.wy;}else if(moving&&!def.line){delete full.eh;delete full.el;}Object.assign(rec,beltKeep(full),{rot:rr});}
      const k=`i${P.lot},${c[0]},${c[1]},${itemType},${rr},${top},${SN?JSON.stringify(SN):''},${full.rh||''},${full.td||''},${lkK}`;if(k===hoverKey)return;hoverKey=k;
      const fit=top?{ok:true,why:'',f:footRect(full)}:lotFits(P.F,full,moving?.key,{cut:SN?.cut?.k});
      let bad=!fit.ok||poor||!!wt&&wallTopBusy(P,lvl,c,moving?.key)||!!def.bridge||(def.stairs&&lvl>=maxLv()-1),why=fit.why;if(def.wet&&!(lvl===0&&state.lots[P.lot].wt?.[i+','+j])){bad=true;why='wet';}/* water plants: only where there's water */if(storeBlocks(P.lot)){bad=true;why='notyours';}if(def.freeOnly){bad=true;why='freeonly';}if(def.ground&&lvl>0){bad=true;why='ground';}/* the start line, road signs...: never on an upper storey */let say=fit.say;if(def.ceil&&!hangsFrom(P.lot,c[0],c[1],lvl)){bad=true;why='noceil';say=NO_CEIL;}if(fit.ok&&!top&&why!=='ground'&&waiNoFloor(P.F,full,fit.f)){bad=true;why='nofloor';say=NO_FLOOR_UP;}/* the desert city: only your own lot */
      /* a statue that's been made big also needs room up to the ceiling */
      if(STATUES.has(itemType)&&!top&&!(sz>1?freeOkSz(moving?.key||'~',full,sz):headOk(full,sz))){bad=true;why=why||freeWhy;}
      hover={rec,bad,top,why,cut:SN?.cut,say};
      clearGhost();const o=def.fac?ghostReal(def.make({...(moving?.rec||{}),...full}),bad):placeModel(def,{lot:P.lot,...(ext?{len:ext.len,off:ext.off}:{}),...(top?{y:top}:{}),...(def.roof&&moving?roofLook(moving.rec):{}),...(def.sty?.place?def.sty.place(rec,full):{})},def.chim&&!moving&&sz===1?chimStart(full):sz,bad);frameOnLot(o,P.F,c[0],c[1],lotY(rec)+.01+top,rr);ghost.add(o);seatsGhost(P.F,full);setHLRect(P.F,fit.f,bad);return;}
    hl.visible=false;let dir=lvl?null:pickSphere();const sz=moving?moving.rec.sz||1:lookSz(itemType),tT=!lvl&&onTopOk(itemType,sz)?tableAimOut():null;if(tT)dir=tT.dir;if(!dir){hideAll();hover=null;return;}
    const RS=def.road&&!tT?roadSnap(def,dir,fFor(dir)):null;if(RS)dir=RS.dir;/* onto the road painted there (13zy-car-build) */
    const tk=tT?tT.key:null,top=tk?styTopOf(state.items[tk]):0;
    const f=RS?RS.f:fFor(dir),pkr=itemType==='rkpark'?(moving?.rec||{pk:RKP.pk}):null,r=pkr?rkparkRad(pkr):Math.max(moving?.rec.type==='bed'?radRec(moving.rec):styRad({type:itemType,...lkq})*sz,def.stretch?(moving?.rec.len||2)*SOFA.SC/2:0),one=def.onePerPlanet&&Object.entries(state.items).some(([k,x])=>x.type===itemType&&k!==moving?.key),pkw=pkr?rkpFits(dir,f,pkr,moving?.key):'',bad=one||poor||!!def.ceil||!!def.stairs||!!def.sbelt||!!def.fac||storeHere()||(!def.pipe&&!top&&(pkr?!!pkw:def.wet?!PLN.wetOk(dir,moving?.key):def.bridge?!bridgeOk(dir,r,f,itemType):!roomFor(dir,r,moving?.key,def.weeds,STATUES.has(itemType)&&sz>1)));hover={dir,f,bad,free:1,top,say:def.ceil?NO_CEIL:undefined,why:one?'onepark':pkw==='water'?'water':pkw?pkw:def.wet&&bad?'wet':def.bridge&&bad&&bridgeWhy?bridgeWhy:''};
    const k='f'+dir.toArray().map(x=>x.toFixed(3))+itemType+rot+top+bad+lkK+(RS?f.x.toFixed(2)+f.z.toFixed(2):'')+(pkr?'p'+rkpPk(pkr):'');if(k!==hoverKey){hoverKey=k;clearGhost();const o=placeModel(def,pkr?{pk:rkpPk(pkr)}:top?{y:top}:{},sz,bad);freeFrame(o,dir,f,.01+top);ghost.add(o);}
    freeFrame(foot,dir,f,.03);foot.scale.setScalar(r);ringMat.color.set(bad?0xff3355:0x19f0ff);foot.visible=true;
  }
}
/* rec: the thing itself, so that it comes out looking as it did (12w8b2) */var stash=(t,n=1,rec)=>{state.storage[t]=(state.storage[t]||0)+n;if(rec)lookStash(rec);};
const stored=t=>state.storage[t]||0;
const priceOf=(kind,rec)=>kind==='walls'?(WALL_BY[rec.style]?.price||0):kind==='floors'?(rec.pd||0/* what was paid for it (12w9) */):(ITEM_BY[rec.type]?.price||0)*beltUnits(rec);
function del(kind,key){
  clearGhost();hoverKey='';const tops=kind==='items'&&state.items[key]?topsOn(key,state.items[key]):[];
  if(kind==='windows'){const d=state.windows?.[key];if(!d)return;changed();stash(d.type,1,d);delete state.windows[key];wallRedraw(key);commit();renderTray();return;}
  if(kind==='doors'){const d=state.doors[key];if(!d)return;changed();if(d.bp)bpRefund(d.bp);else stash(d.type);delete state.doors[key];wallRedraw(key);commit();renderTray();return;}
  const rec=state[kind][key];if(!rec)return;changed();
  if(rec.bp)bpRefund(rec.bp);else if(kind==='items'&&isWild(rec)){try{sample(rec.type==='boulder'||rec.type==='pebble'?'impact-light-soft':'foley-fabric-slide',{rate:rec.type==='boulder'?.6:1.1,g:.6,dur:.5});}catch(e){}}else if(kind==='items'&&(ITEM_BY[rec.type]?.roof||ITEM_BY[rec.type]?.nostash)){}else if(kind==='items'){cropStash(rec);stash(rec.type,beltUnits(rec),rec);state.credits+=sofaExtra(rec);}else if(kind==='walls')wallBack(rec);else state.credits+=priceOf(kind,rec);
  if(kind==='items'&&SOFA.sel===key)sofaDeselect();
  if(kind==='walls'&&drag?.type==='del')(drag.gone||(drag.gone=[])).push(rec);
  if(kind==='walls')for(const q of doorsOn(key)||[]){if(!state.doors[q.k])continue;if(q.d.bp)bpRefund(q.d.bp);else stash(q.d.type);delete state.doors[q.k];}/* also a door that stood half in it */
  if(kind==='walls'&&state.windows?.[key]){stash(state.windows[key].type,1,state.windows[key]);delete state.windows[key];}
  delete state[kind][key];if(kind==='items')removeObj(kind,key);else if(kind==='lots')rebuild();else houseRedo();
  /* a table taken away drops what stood on it into your storage */
  topsDrop(tops);
  commit();if(kind!=='floors')renderTray();
}
/* removing a lot: its furniture and doors go to Storage, walls, floors and the lot itself are refunded */
function removeLot(id){const L=state.lots[id];if(!L)return;begin();changed();
  for(const[k,it]of Object.entries(state.items))if(it.lot===id){if(it.bp)bpRefund(it.bp);else{cropStash(it);stash(it.type,beltUnits(it),it);}delete state.items[k];}
  for(const[k,w]of Object.entries(state.walls))if(w.lot===id){wallBack(w);const d=state.doors[k];if(d){if(d.bp)bpRefund(d.bp);else stash(d.type);delete state.doors[k];}if(state.windows?.[k]){stash(state.windows[k].type,1,state.windows[k]);delete state.windows[k];}delete state.walls[k];}
  for(const[k,f]of Object.entries(state.floors))if(f.lot===id){if(f.bp)bpRefund(f.bp);else state.credits+=priceOf('floors',f);delete state.floors[k];}
  lotBack(L,L.w*L.h);delete state.lots[id];if(selLot===id)deselectLot();rebuild();commit();renderTray();toast('Lot removed · its things are in Storage',true);}
/* growing a lot adds a column (+i side) or a row (+j side); the centre slides so nothing already built moves */
function growLot(id,col){const L=state.lots[id],F=LF.get(id);if(!L||!F)return;
  const w=L.w+(col?1:0),h=L.h+(col?0:1);if(Math.max(w,h)>maxSide())return toast(`Lots on this planet can be at most ${maxSide()} × ${maxSide()}`);
  const c=F.c.clone().multiplyScalar(R).addScaledVector(col?F.ex:F.ez,T/2).normalize(),ex=F.ex.clone();ex.addScaledVector(c,-ex.dot(c)).normalize();
  const rec={c:c.toArray(),ex:ex.toArray(),w,h,...(L.fh?{fh:{...L.fh}}:{})},cost=lotPrice(w,h)-lotPrice(L.w,L.h);
  if(!lotValid(rec,id))return toast('Not enough room to grow this lot');if(!crCan(cost,'that'))return;
  begin();changed();lotChange(L,rec);state.lots[id]=rec;rebuild();commit();toast(`Lot is now ${w} × ${h}`,true);}
/* ---------- Sims-style wall editing: with Select on, drag a wall to slide the whole straight wall, or drag one of its ends to make it longer or shorter ---------- */
function pickWall(){const gT=groundT()+.3;for(const h of ray.intersectObjects([groups.walls],true)){if(h.distance>gT)break;let a=h.object;while(a&&a.userData.kind!=='walls')a=a.parent;if(a&&(a.userData.l||0)===lvl)return a;}return fenceAt()?.o||null;}
function wallCursor(){const wo=pickWall();if(!wo)return'';const r=wallRun(wo.userData.key),g=r&&gridAt(r.lot);if(!g)return'';const par=runPar(r,g);return par-r.a<.4||r.b-par<.4?'ew-resize':'move';}
function wallRun(key){const w=state.walls[key];if(!w)return null;if(w.d===4)return cvRun(w);const d=w.d||0,line=d===0?w.j:d===1?w.i:d===2?w.j-w.i:w.j+w.i,par=d===1?w.j:w.i,l=w.l||0;
  const r={lot:w.lot,d,l,line,a:par,b:par+1},at=q=>{const x=state.walls[segKey(runSeg(r,line,q))];return x&&(x.h||1)===(w.h||1)?x:null;};let p=w,x;while(!(p.a>0)&&(x=at(r.a-1))&&!(x.b<6)){r.a--;p=x;}r.a+=wallA(p);p=w;while(!(p.b<6)&&(x=at(r.b))&&!(x.a>0)){r.b++;p=x;}r.b-=1-wallB(p);if(w.h)r.h=w.h;return r;}
/* piece q of a straight wall, and where grid point g is along it (diagonal walls count along i) */
const runSeg=(r,line,q)=>({lot:r.lot,i:r.d===1?line:q,j:r.d===0?line:r.d===1?q:r.d===2?line+q:line-q,d:r.d,l:r.l});
const runSegs=(r,line=r.line,a=r.a,b=r.b)=>{if(r.cv)return r.cv.map(w=>cvBare(w));const o=[];for(let q=Math.floor(a+1e-6);q<b-1e-6;q++){const s=runSeg(r,line,q),x=Math.round((a-q)*6),y=Math.round((b-q)*6);if(x>0)s.a=x;if(y<6)s.b=y;if(r.h)s.h=r.h;o.push(s);}return o;};
const runPar=(r,g)=>r.d===0?g.gi:r.d===1?g.gj:r.d===2?(g.gi+g.gj-r.line)/2:(g.gi+r.line-g.gj)/2,runOff=(r,g)=>r.d===0?g.gj:r.d===1?g.gi:r.d===2?g.gj-g.gi:g.gj+g.gi;
const segKey=g=>wk(g.lot,g.i,g.j,g.d,g.l);
function gridAt(lot){const F=LF.get(lot);if(!F)return null;const hit=ray.ray.intersectPlane(new THREE.Plane(F.c,-R),new V3());if(!hit)return null;const L=lotLocal(F,hit.normalize());return L&&{gi:L.X/T+F.w/2,gj:L.Z/T+F.h/2,F};}
/* a wall with rooms on both sides all along: pulled, it moves (an outside wall pulls out a new room) */
function wallSplits(r){if(r.d>1||r.cv)return false;const S=roomTris(r.lot,r.l||0),n=r.line;for(let q=Math.floor(r.a+1e-6);q<r.b-1e-6;q++)if(!(r.d?S.has((n-1)+','+q+',1')&&S.has(n+','+q+',3'):S.has(q+','+(n-1)+',2')&&S.has(q+','+n+',0')))return false;return true;}
function wallRunPlan(d){const r=d.r,g=gridAt(r.lot);if(!g)return d.plan;const F=g.F,par=runPar(r,g),maxPar=r.d?F.h:F.w,maxLine=r.d?F.w:F.h;if(r.cv)return cvMove(d,g);let line=r.line,a=r.a,b=r.b;
  if(d.mode==='box'&&(a%1||b%1))d.mode='move';/* side walls start where squares meet */
  if(d.mode==='box'){/* pull out a box: this wall stays, a twin goes where you drag, and side walls join their ends */
    const l2=r.line+Math.round((r.d?g.gi-d.g0.gi:g.gj-d.g0.gj)),lo=Math.min(r.line,l2),hi=Math.max(r.line,l2);
    if(l2===r.line)return{line:l2,a,b,segs:[],add:[],bad:'',same:true,box:true};
    const out=l2<0||l2>maxLine,segs=out?[]:[...runSegs(r,l2,a,b)];
    if(!out)for(const end of[a,b])for(let q=lo;q<hi;q++)segs.push({...(r.d?{lot:r.lot,i:q,j:end,d:0,l:r.l}:{lot:r.lot,i:end,j:q,d:1,l:r.l}),...(r.h?{h:r.h}:{})});
    const add=segs.filter(s2=>!state.walls[segKey(s2)]);let bad=out?'lot':'';for(const s2 of add)if(!supported(s2)){bad=bad||'support';}
    return{line:l2,a,b,segs,add,bad,same:!add.length,box:true,depth:hi-lo};}
  if(d.mode==='move')line=r.line+Math.round(runOff(r,g)-runOff(r,d.g0));else if(d.mode==='start')a=Math.min(wszSnap(par),b-1/WSZ.len);else b=Math.max(wszSnap(par),a+1/WSZ.len);
  const inL=q=>edgeEnds(q).every(([x,y])=>x>=0&&y>=0&&x<=F.w&&y<=F.h),out=!runSegs(r,line,a,b).every(inL),old=new Set(runSegs(r).map(segKey)),segs=out?[]:runSegs(r,line,a,b);
  let bad=out?'lot':'';for(const g2 of segs){const k=segKey(g2);if(!old.has(k)&&(state.walls[k]||!supported(g2)))bad=bad||(state.walls[k]?'wall':'support');}
  if(!bad)for(const k of old)if(!segs.some(g2=>segKey(g2)===k)){const w=state.walls[k];if(w&&state.walls[wk(w.lot,w.i,w.j,w.d,(w.l||0)+1)])bad='above';}
  return{line,a,b,segs,bad,same:line===r.line&&a===r.a&&b===r.b};}
function showWallRunPlan(d){const P=d.plan=wallRunPlan(d),k='wr'+P.line+','+P.a+','+P.b;if(k===hoverKey)return;hoverKey=k;clearGhost();wallsHide(P.box?null:runSegs(d.r).map(segKey),P.segs.map(segKey));const style=state.walls[segKey(runSegs(d.r)[0])]?.style||wallStyle;
  for(const g2 of P.segs){const gw=makeWall({...g2,style},P.bad?ghostBad:null);gw.userData.disp=1;ghost.add(gw);}
  const n=P.b-P.a,o=d.r.b-d.r.a;setHint(P.bad==='lot'?'Walls can only go where there is lot · make the lot bigger first':P.bad==='wall'?'Another wall is in the way':P.bad==='support'?'Walls up here need a wall below them or a floor to stand on':P.bad==='above'?'There is a wall on top of this one':
    d.mode==='box'?(P.same?'':`Room ${P.b-P.a} × ${P.depth||0}`):d.mode==='move'?'Sliding the wall · let go to place it':`${n} segment${n===1?'':'s'}`+(n>o?` · ${n-o} new piece${n-o===1?'':'s'}`:n<o?` · ${o-n} removed`:''));}
function applyWallRun(d){const P=d.plan;if(!P||P.same)return;if(P.bad){toast(P.bad==='lot'?'Walls can only go where there is lot':P.bad==='wall'?'Another wall is in the way':P.bad==='support'?'Walls up here need a wall below them or a floor to stand on':'Remove the wall above first');return;}
  const r=d.r,oldSegs=runSegs(r);if(d.mode!=='move'&&state.walls[segKey(oldSegs[0])]?.style==='log'){const n=P.segs.filter(g2=>!state.walls[segKey(g2)]).length;if(!crCan(n*LOG_CR,wallsTxt(n)))return;}begin();changed();
  if(d.mode==='box'){const style=state.walls[segKey(oldSegs[0])].style,pw=style==='log'?{pw:2}:null;if(pw)crTake(LOG_CR*P.add.length);for(const g2 of P.add){const n={...g2,style,...pw};n.bp=bpNew('walls',n);state.walls[segKey(g2)]=n;}
    toast(`Room walled in · ${P.add.length} new piece${P.add.length>1?'s':''}`,true);}
  else if(d.mode==='move'){const moved=oldSegs.map(g2=>{const k=segKey(g2);return{rec:state.walls[k],door:state.doors[k],win:state.windows?.[k],k};});
    for(const m of moved){delete state.walls[m.k];delete state.doors[m.k];if(m.win)delete state.windows[m.k];}
    P.segs.forEach((g2,i)=>{const m=moved[i],k=segKey(g2);state.walls[k]={...m.rec,i:g2.i,j:g2.j};if(m.door)state.doors[k]=m.door;if(m.win)state.windows[k]=m.win;});toast('Wall moved',true);}
  else{const style=state.walls[segKey(oldSegs[0])].style,keep=new Set(P.segs.map(segKey));let add=0;
    for(const g2 of oldSegs){const k=segKey(g2);if(!keep.has(k)){const w=state.walls[k];wallBack(w);const dr=state.doors[k];if(dr){if(dr.bp)bpRefund(dr.bp);else stash(dr.type);delete state.doors[k];}if(state.windows?.[k]){stash(state.windows[k].type,1,state.windows[k]);delete state.windows[k];}delete state.walls[k];}}
    for(const g2 of P.segs){const k=segKey(g2);if(state.walls[k])wallCutTo(state.walls[k],g2);else{const n={...g2,style};if(style==='log'){n.pw=2;crTake(LOG_CR);}n.bp=bpNew('walls',n);state.walls[k]=n;add++;}}
    toast(add?`Wall stretched · ${add} new piece${add>1?'s':''}`:'Wall shortened',true);}
  {const g0=P.segs[0]||oldSegs[0];if(g0?.lot){const n=autoRoof([g0.lot],g0.l||0);if(n)toast(`Room closed · ${n} floor tile${n>1?'s':''} added on top`,true);}}
  doorsFix();houseRedo();commit();renderTray();}
/* like the Sims: when walls close a room, the room gets a floor on the level above  */
function roomTris(lot,l){const ck='t'+lot+'|'+l;if(roomCache.has(ck))return roomCache.get(ck);const F=LF.get(lot),rooms=new Set();rooms.id=new Map();/* which room a quarter is in */if(!F)return rooms;const W=new Set();for(const w of Object.values(state.walls))if(w.lot===lot&&(w.l||0)===l&&wallShut(w))W.add((w.d||0)+'|'+w.i+'|'+w.j);
  /* every tile as four triangles (0 top, 1 right, 2 bottom, 3 left), so a diagonal wall can split it. Fill outwards from each: what never reaches the lot's edge is a room */
  const seen=new Uint8Array(F.w*F.h*4),CV=curvesAt(lot,l);
  for(let s0=0;s0<seen.length;s0++){if(seen[s0])continue;const q=[s0],cells=[];seen[s0]=1;let open=false;const goN=n=>{if(!seen[n]){seen[n]=1;q.push(n);}};
    while(q.length){let go=goN;const n=q.pop(),t=n&3,c=n>>2,i=c%F.w,j=(c/F.w)|0;cells.push(i+','+j+','+t);
      if(CV.length){/* a curved wall between the middles of two neighbouring quarters keeps them apart */const m=triMid(i,j,t),z=n=>{const c2=n>>2;return !cvCross(CV,m,triMid(c2%F.w,(c2/F.w)|0,n&3));},g0=go;go=n=>{if(z(n))g0(n);};}
      const a=W.has('2|'+i+'|'+j),b=W.has('3|'+i+'|'+(j+1));/* its corners: 0-3 and 1-2 meet on diagonal a, 0-1 and 2-3 on diagonal b */
      if(!a)go(c*4+3-t);if(!b)go(c*4+(t^1));
      const[di,dj,key]=t===0?[0,-1,'0|'+i+'|'+j]:t===1?[1,0,'1|'+(i+1)+'|'+j]:t===2?[0,1,'0|'+i+'|'+(j+1)]:[-1,0,'1|'+i+'|'+j];if(W.has(key))continue;const ni=i+di,nj=j+dj;
      if(ni<0||nj<0||ni>=F.w||nj>=F.h){open=true;continue;}go((nj*F.w+ni)*4+((t+2)&3));}
    if(!open)for(const c of cells){rooms.add(c);rooms.id.set(c,s0);}}
  roomCache.set(ck,rooms);return rooms;}
function roomCells(lot,l){const S=new Set([...roomTris(lot,l)].map(c=>c.slice(0,c.lastIndexOf(','))));cvCells(lot,l,S);return[...S].map(c=>c.split(',').map(Number));}
/* only: just these tiles (Set of 'i,j'). A room set higher or open (13n5f0) gets no floor over it */
function autoRoof(lots,l,only){if(l+1>=maxLv())return 0;let n=0;roomCache=new Map();
  for(const lot of lots)for(const[i,j]of rmCeil(lot,l)){const key=fk(lot,i,j,l+1);if(only&&!only.has(i+','+j)||state.floors[key]||isStair(state.items[fk(lot,i,j,l)]))continue;
    const f={lot,i,j,l:l+1,style:'oak'};f.bp=bpNew('floors',f);state.floors[key]=f;n++;}
  return n;}
function finishDrag(){
  const d=drag;drag=null;if(!d)return;
  if(d.type==='select'){selArea=selRect(d.B,d.b);selBoxShow(selArea);openSelPop();setHint();return;}
  if(d.type==='wall'){
    if(d.rm&&d.ci===d.si&&d.cj===d.sj)roomPaint(d.rm);else wallBuild(d);WSZ.man=0;
  }else if(d.type==='level'){lvApply(d);hoverKey='~';
  }else if(d.type==='roof'){const h=hover?.rec;if(h){if(hover.bad)toast('You can only build on your own lot');else roofBuild(h);}hoverKey='~';
  }else if(d.type==='floor'){
    const st_=d.ceil?ceilStyle:floorStyle,sx_=d.ceil?'|c':'';const[a,b,c,e]=rect(d),list=[];for(let i=a;i<=c;i++)for(let j=b;j<=e;j++){const key=fk(d.lot,i,j,lvl)+sx_;if(state.floors[key]?.style!==st_)list.push([key,i,j]);}
    if(list.length&&floorsPay(list,st_)){for(const[key,i,j]of list){if(state.floors[key]?.bp)bpRefund(state.floors[key].bp);const n={lot:d.lot,i,j,l:lvl,style:st_};if(d.ceil)n.ceil=1;else if(lvl)n.hd=1;/* laid by hand (12wa8) */floorMark(n);n.bp=bpNew('floors',n);state.floors[key]=n;}houseRedo();toast(`${list.length} ${d.ceil?'ceiling':'floor'} tile${list.length>1?'s':''} built`,true);}
  }
  pending=null;clearGhost();commit();setHint();/* walls, floors and ceilings stay in your hand, so you can keep building with the same one (the user's rule); Esc or a right click puts them away */if(d.type==='wall'||d.type==='floor')hoverKey='~';
}

/* ---------- resizing a selected lot with arrows ---------- */
let selLot=null;const arrows=new THREE.Group();scene.add(arrows);
const arrowMat=new THREE.MeshBasicMaterial({color:new THREE.Color(0x19f0ff).multiplyScalar(1.4),depthTest:false,transparent:true,opacity:.95});
const moveMat=new THREE.MeshBasicMaterial({color:new THREE.Color(0xffd23f).multiplyScalar(1.3),depthTest:false,transparent:true,opacity:.9});
const SIDES={px:{ax:'ex',s:1},nx:{ax:'ex',s:-1},pz:{ax:'ez',s:1},nz:{ax:'ez',s:-1}};
function showArrows(){
  arrows.clear();const L=selLot&&state.lots[selLot],F=L&&LF.get(selLot);if(!F){selLot=null;return;}
  for(const[side,S]of Object.entries(SIDES)){const X=S.ax==='ex',gi=X?(S.s>0?F.w:0):F.w/2,gj=X?F.h/2:(S.s>0?F.h:0);
    const base=lp(F,gi,gj,.3),up=lotUp(F,gi,gj,.3),out=F[S.ax].clone().multiplyScalar(S.s);out.addScaledVector(up,-out.dot(up)).normalize();
    const g=new THREE.Group();g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(out,up,new V3().crossVectors(out,up)));g.position.copy(base).addScaledVector(out,.75);
    bx(g,.7,.12,.26,arrowMat,-.1,0,0);const c=new THREE.Mesh(CONE,arrowMat);c.scale.set(.32,.5,.32);c.rotation.z=-Math.PI/2;c.position.x=.45;g.add(c);
    g.userData.side=side;g.renderOrder=3;g.traverse(m=>m.renderOrder=3);arrows.add(g);}
  /* move handle: a disc with four little arrows in the middle of the lot */
  {const base=lp(F,F.w/2,F.h/2,.35),up=lotUp(F,F.w/2,F.h/2,.35),x=F.ex.clone();x.addScaledVector(up,-x.dot(up)).normalize();const g=new THREE.Group();
   g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,up,new V3().crossVectors(x,up)));g.position.copy(base);
   const disc=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.06,28),moveMat);g.add(disc);
   for(let k=0;k<4;k++){const c=new THREE.Mesh(CONE,arrowMat);c.scale.set(.2,.3,.2);const a=k*Math.PI/2;c.position.set(Math.cos(a)*.62,0,Math.sin(a)*.62);c.rotation.set(0,0,0);c.quaternion.setFromUnitVectors(new V3(0,1,0),new V3(Math.cos(a),0,Math.sin(a)));g.add(c);}
   g.userData.side='move';g.renderOrder=3;g.traverse(m=>m.renderOrder=3);arrows.add(g);}
  /* turning handle: a round arrow off the lot's corner */
  {const base=lp(F,F.w,F.h,.35),up=lotUp(F,F.w,F.h,.35),x=F.ex.clone().add(F.ez);x.addScaledVector(up,-x.dot(up)).normalize();const g=new THREE.Group();
   g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,up,new V3().crossVectors(x,up)));g.position.copy(base).addScaledVector(x,.95);
   g.add(new THREE.Mesh(new THREE.CylinderGeometry(.68,.68,.04,28),turnMat));const A=Math.PI*1.42,t=new THREE.Mesh(new THREE.TorusGeometry(.44,.085,8,32,A),moveMat);t.rotation.x=-Math.PI/2;g.add(t);
   const c=new THREE.Mesh(CONE,moveMat),d=new V3(-Math.sin(A),0,-Math.cos(A));c.scale.set(.3,.36,.3);c.position.set(Math.cos(A)*.44,0,-Math.sin(A)*.44).addScaledVector(d,.1);c.quaternion.setFromUnitVectors(new V3(0,1,0),d);g.add(c);
   g.userData.side='turn';g.traverse(m=>m.renderOrder=3);g.children[0].renderOrder=2.9;arrows.add(g);}
}
/* a lot turned about its middle, everything on it with it (degrees) */
const turnMat=new THREE.MeshBasicMaterial({color:0x14112b,depthTest:false,transparent:true,opacity:.6});
function lotTurnRec(L,deg){const c=new V3(...L.c).normalize(),ex=new V3(...L.ex).applyAxisAngle(c,deg*Math.PI/180);ex.addScaledVector(c,-ex.dot(c)).normalize();return{...L,ex:ex.toArray()};}
const lotAngle=(L,g)=>{const c=new V3(...L.c).normalize(),x=new V3(...L.ex),z=new V3().crossVectors(c,x),d=g.clone().normalize();return Math.atan2(d.dot(z),d.dot(x))*180/Math.PI;};
/* its menu's two buttons and R */
function lotTurnBy(id,deg){const L=state.lots[id];if(!L)return;const rec=lotTurnRec(L,deg);if(!lotValid(rec,id))return toast('No room to turn it that way');begin();changed();clearNature(rec);state.lots[id]=rec;rebuild();commit();selLot=id;showArrows();}
/* moving a lot: everything on it is stored relative to the lot, so it all comes along */
function moveRec(orig,g0,g1){const q=new THREE.Quaternion().setFromUnitVectors(g0,g1),c=new V3(...orig.c).normalize().applyQuaternion(q),ex=new V3(...orig.ex).applyQuaternion(q);
  ex.addScaledVector(c,-ex.dot(c)).normalize();return{...orig,c:c.toArray(),ex:ex.toArray()};}
/* how lots line up while you place or drag them: freely, on the nearest lot's grid, or middle to middle with it */
var LOT_SNAP_T={'':'Align lots: off',grid:'Align lots: edges',mid:'Align lots: middles'};
function lotSnapNext(){lotSnap=!lotSnap?'grid':lotSnap==='grid'?'mid':false;try{STORE.put('neon-orbit-lotsnap',lotSnap||'0');}catch(e){}hoverKey='~';toast(lotSnap==='mid'?'Lots line up middle to middle with the nearest lot':lotSnap?'Lots line up with the edges of the nearest lot':'Lots move freely');}
/* optional alignment: snap to an imaginary grid lined up with the nearest other lot (same direction, edges on whole tiles) */
function snapLotRec(rec,skip,mode=lotSnap){let best=null,bd=1e9;const c=new V3(...rec.c).normalize();lotMid=null;
  for(const[id,F]of LF){if(id===skip)continue;const d=F.c.angleTo(c)*R-(mode==='mid'?Math.min(F.w,F.h)*T/2:0);if(d<bd){bd=d;best=F;}}
  if(!best||bd>40)return rec;const L=lotLocal(best,c);if(!L)return rec;let X,Z;const hx=(rec.w+best.w)*T/2,hz=(rec.h+best.h)*T/2;
  if(mode==='mid'){/* middle to middle: straight out from the side it's on, its middle on the other lot's middle line, a whole number of tiles apart */
    const s=(v,h)=>(v<0?-1:1)*(h+Math.max(0,Math.round((Math.abs(v)-h)/T))*T);if(Math.abs(L.X)-hx>Math.abs(L.Z)-hz){X=s(L.X,hx);Z=0;}else{X=0;Z=s(L.Z,hz);}}
  else{X=Math.round((L.X-(rec.w-best.w)*T/2)/T)*T+(rec.w-best.w)*T/2;Z=Math.round((L.Z-(rec.h-best.h)*T/2)/T)*T+(rec.h-best.h)*T/2;}
  const nc=best.c.clone().multiplyScalar(R).addScaledVector(best.ex,X).addScaledVector(best.ez,Z).normalize();
  const q=new THREE.Quaternion().setFromUnitVectors(best.c,nc),ex=best.ex.clone().applyQuaternion(q);ex.addScaledVector(nc,-ex.dot(nc)).normalize();if(mode==='mid')lotMid=[best.c.clone(),nc.clone()];
  return{...rec,c:nc.toArray(),ex:ex.toArray()};}
/* the line through both middles, shown while lots line up middle to middle */
let lotMid=null;function lotMidLine(g){if(!lotMid)return;const[a,b]=lotMid,P=[];for(let k=0;k<=16;k++)P.push(a.clone().lerp(b,k/16).normalize().multiplyScalar(R+.35));const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),32,.06,6),moveMat);m.renderOrder=3;m.userData.disp=1;m.userData.own=1;g.add(m);
  for(const e of[a,b]){const o=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),moveMat);o.position.copy(e).multiplyScalar(R+.35);o.renderOrder=3;o.userData.disp=1;o.userData.own=1;g.add(o);}}
/* the selected lot, lined up with its nearest neighbour's middle (its menu's button) */
function lotCentre(id){const L=state.lots[id],rec=snapLotRec(L,id,'mid');if(!L||!lotMid){return toast('There\'s no other lot near enough to line up with');}if(!lotValid(rec,id)){lotMid=null;return toast('No room there · something is in the way of lining up the middles');}
  begin();changed();clearNature(rec);state.lots[id]=rec;rebuild();commit();selectLot(id);lotMidLine(arrows);lotMid=null;toast('Lined up middle to middle',true);}
function lotMovePreview(d){const g1=pickSphere();if(!g1)return;let rec=d.turn?lotTurnRec(d.orig,-(d.deg=Math.round((((lotAngle(d.orig,d.g0)-lotAngle(d.orig,g1))%360+540)%360-180)/5)*5)):moveRec(d.orig,d.g0,g1);if(d.turn)setHint(`${Math.abs(d.deg)}°`);if(lotSnap&&!d.turn)rec=snapLotRec(rec,d.lot);d.rec=rec;d.ok=lotValid(rec,d.lot);
  const now=performance.now();if(now-d.t<90)return;d.t=now;state.lots[d.lot]=rec;rebuild();showArrows();if(lotSnap==='mid'&&!d.turn)lotMidLine(arrows);moveMat.color.set(d.ok?0xffd23f:0xff4040).multiplyScalar(1.3);}
function lotMoveEnd(d){moveMat.color.set(0xffd23f).multiplyScalar(1.3);
  if(!d.rec||!d.ok){state.lots[d.lot]=d.orig;rebuild();showArrows();if(d.rec)toast('Lots need open, dry ground · keep clear of water, other lots and things');return;}
  state.lots[d.lot]=d.orig;begin();changed();clearNature(d.rec);state.lots[d.lot]=d.rec;rebuild();commit();showArrows();if(d.turn){if(d.deg)toast(`Lot turned ${Math.abs(d.deg)}°`,true);}else toast('Lot moved',true);}
function selectLot(id){selLot=id;showArrows();}
function deselectLot(){selLot=null;arrows.clear();}
/* ---------- a selected wall, Sims style: the whole straight wall glows inside a bright frame, with handles on the floor:
   the yellow two-way arrow across the middle slides it, the cyan arrows at its ends stretch it (more wall) or shorten it ---------- */
let selWall=null;const wallSelG=new THREE.Group();scene.add(wallSelG);
const wsFill=new THREE.MeshBasicMaterial({color:0x19f0ff,transparent:true,opacity:.25,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
const wsLine=new THREE.MeshBasicMaterial({color:new THREE.Color(0x7ff6ff).multiplyScalar(1.5),depthTest:false,transparent:true,opacity:.95});
function selectWall(key){if(!state.walls[key])return deselectWall();deselectLot();selWall={key};showWallSel();}
function deselectWall(){selWall=null;wallSelG.clear();}
function showWallSel(){wallSelG.clear();wallSelG.visible=true;if(!selWall)return;const r=wallRun(selWall.key),F=r&&LF.get(r.lot);if(!F){selWall=null;return;}
  selWall.key=segKey(runSegs(r)[0]);const rec0=state.walls[selWall.key],L=LY(rec0.lot,r.l),h=wallCut(rec0)?.7:wallH(rec0);
  for(const g2 of runSegs(r)){const gw=makeWall({...g2,style:rec0.style},wsFill);gw.traverse(m=>{m.renderOrder=2;});wallSelG.add(gw);}
  if(r.cv)return cvSelShow(r,F,L,h);
  const pt=t=>{const q=runSeg(r,r.line,t);return[q.i,q.j];},P=(t,Y)=>lp(F,...pt(t),Y),A0=P(r.a,L),B0=P(r.b,L),along=B0.clone().sub(A0).normalize(),up=lotUp(F,...pt((r.a+r.b)/2),L);
  along.addScaledVector(up,-along.dot(up)).normalize();const perp=new V3().crossVectors(up,along).normalize();
  /* the frame: bars along the bottom and top and up both ends, a little proud of the wall on both faces */
  const bar=(p,q,w=.07)=>{const m=new THREE.Mesh(BOX,wsLine),d=q.clone().sub(p),len=d.length();m.scale.set(w,len+w,w);m.position.copy(p).add(q).multiplyScalar(.5);
    m.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());m.renderOrder=4;wallSelG.add(m);};
  for(const s of[-1,1]){const o=perp.clone().multiplyScalar(s*.14),A=A0.clone().add(o),B=B0.clone().add(o),At=P(r.a,L+h).add(o),Bt=P(r.b,L+h).add(o);bar(A,B);bar(At,Bt);bar(A,At);bar(B,Bt);}
  /* handles on the floor */
  const handle=(pos,dir,side,mat,two)=>{const g=new THREE.Group();g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(dir,up,new V3().crossVectors(dir,up)));g.position.copy(pos);
    if(two){bx(g,1.0,.1,.22,mat,0,0,0);for(const s of[-1,1]){const c=new THREE.Mesh(CONE,mat);c.scale.set(.3,.45,.3);c.rotation.z=-s*Math.PI/2;c.position.x=s*.66;g.add(c);}}
    else{bx(g,.62,.1,.24,mat,-.12,0,0);const c=new THREE.Mesh(CONE,mat);c.scale.set(.34,.5,.34);c.rotation.z=-Math.PI/2;c.position.x=.42;g.add(c);}
    /* a bigger invisible pad makes the handle easy to grab */
    const pad=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({visible:false}));pad.scale.set(two?1.7:1.1,.5,.7);g.add(pad);
    g.userData.wside=side;g.traverse(m=>{m.renderOrder=5;});wallSelG.add(g);return g;};
  handle(A0.clone().addScaledVector(along,-.8).addScaledVector(up,.25),along.clone().negate(),'start',arrowMat);
  handle(B0.clone().addScaledVector(along,.8).addScaledVector(up,.25),along.clone(),'end',arrowMat);
  handle(P((r.a+r.b)/2,L+.25),perp.clone(),'move',moveMat,true);}
function pickWallArrow(){if(!selWall||!wallSelG.visible)return null;for(const h of ray.intersectObjects(wallSelG.children,true)){let a=h.object;while(a&&!a.userData.wside)a=a.parent;if(a)return a.userData.wside;}return null;}
function wallSelTick(t){if(WSEL.key){const w=state.walls[WSEL.key];if(!w||!state.windows?.[WSEL.key]||fp)winDeselect();}if(!selWall)return;if(!state.walls[selWall.key]){deselectWall();return;}
  wsFill.opacity=.18+.12*(.5+.5*Math.sin(t*4.2));wsLine.opacity=.75+.25*(.5+.5*Math.sin(t*4.2));}
function pickArrow(){for(const h of ray.intersectObjects(arrows.children,true)){let a=h.object;while(a&&!a.userData.side)a=a.parent;if(a)return a.userData.side;}return null;}
/* the lot after moving one side by k tiles (negative shrinks); the centre slides so the other sides stay put */
function resized(id,side,k){const L=state.lots[id],F=prepLot(L),S=SIDES[side],X=S.ax==='ex';
  const w=L.w+(X?k:0),h=L.h+(X?0:k),c=F.c.clone().multiplyScalar(R).addScaledVector(F[S.ax],S.s*k*T/2).normalize(),ex=F.ex.clone();ex.addScaledVector(c,-ex.dot(c)).normalize();
  return{rec:{c:c.toArray(),ex:ex.toArray(),w,h},di:side==='nx'?k:0,dj:side==='nz'?k:0};}
/* shrinking only works over empty ground on that lot */
function stripEmpty(id,side,k){if(k>=0)return true;const L=state.lots[id],n=-k;
  const tileGone=(i,j)=>side==='px'?i>=L.w-n:side==='nx'?i<n:side==='pz'?j>=L.h-n:j<n;
  for(const x of[...Object.values(state.items),...Object.values(state.floors)])if(x.lot===id&&tileGone(x.i,x.j))return false;
  for(const w of Object.values(state.walls))if(w.lot===id){const[a,b]=edgeEnds(w);const lo=[Math.min(a[0],b[0]),Math.min(a[1],b[1])],hi=[Math.max(a[0],b[0]),Math.max(a[1],b[1])];
    if(side==='px'?hi[0]>L.w-n:side==='nx'?lo[0]<n:side==='pz'?hi[1]>L.h-n:lo[1]<n)return false;}
  return true;}
function resizeOk(id,side,k,R2){const{rec}=R2;if(rec.w<1||rec.h<1||Math.max(rec.w,rec.h)>maxSide())return'size';if(!stripEmpty(id,side,k))return'busy';
  if(!lotValid(rec,id))return'room';const cost=lotPrice(rec.w,rec.h)-lotPrice(state.lots[id].w,state.lots[id].h);if(cost>crHave())return'money';return'';}
/* re-number everything on the lot when its first row or column moves */
function shiftLot(id,di,dj){if(!di&&!dj)return;const W={},D={},Fl={},It={},N={};for(const[k,d]of Object.entries(state.windows||{}))if(state.walls[k]?.lot!==id)N[k]=d;
  for(const[k,d]of Object.entries(state.doors))if(state.walls[k]?.lot!==id)D[k]=d;
  for(const[k,w]of Object.entries(state.walls)){if(w.lot!==id){W[k]=w;continue;}const n={...w,i:w.i+di,j:w.j+dj},nk=wk(id,n.i,n.j,n.d,n.l);W[nk]=n;if(state.doors[k])D[nk]=state.doors[k];if(state.windows?.[k])N[nk]=state.windows[k];}
  for(const[k,f]of Object.entries(state.floors)){if(f.lot!==id){Fl[k]=f;continue;}const n={...f,i:f.i+di,j:f.j+dj};Fl[fk(id,n.i,n.j,n.l)]=n;}
  for(const[k,it]of Object.entries(state.items)){if(it.lot!==id){It[k]=it;continue;}const n={...it,i:it.i+di,j:it.j+dj};if(n.gx!=null){n.gx+=di;n.gy+=dj;}It[itemKeyFor(n)]=n;}
  Object.assign(state,{walls:W,doors:D,windows:N,floors:Fl,items:It});}
function applyResize(id,side,k){if(!k)return;const R2=resized(id,side,k),why=resizeOk(id,side,k,R2);
  if(why)return toast({size:`Lots here can be 1 to ${maxSide()} tiles on a side`,busy:'Clear that strip of the lot first',room:'Not enough room · keep clear of water, other lots and things',money:`Not enough credits · ₵${LOT_TILE} for each new square`}[why]);
  const cost=lotPrice(R2.rec.w,R2.rec.h)-lotPrice(state.lots[id].w,state.lots[id].h);
  begin();changed();lotChange(state.lots[id],R2.rec);clearNature(R2.rec);state.lots[id]=R2.rec;shiftLot(id,R2.di,R2.dj);rebuild();commit();toast(`Lot is now ${R2.rec.w} × ${R2.rec.h}`+(cost>0&&!CREATIVE?` · ₵${fmt(cost)}`:''),true);}
function resizePreview(){const d=drag,F0=prepLot(state.lots[d.lot]),hit=ray.ray.intersectPlane(new THREE.Plane(F0.c,-R),new V3());if(!hit)return;const Lc=lotLocal(F0,hit.normalize());if(!Lc)return;const S=SIDES[d.side],X=S.ax==='ex';
  const edge=(X?F0.w:F0.h)*T/2,pos=(X?Lc.X:Lc.Z)*S.s,k=Math.round((pos-edge)/T);if(k===d.k&&d.shown)return;d.k=k;d.shown=1;
  const R2=resized(d.lot,d.side,k),why=k?resizeOk(d.lot,d.side,k,R2):'';clearGhost();
  if(R2.rec.w>=1&&R2.rec.h>=1){const g=slab(prepLot(R2.rec),.06,why?ghostBad:ghostOk,ghostTop(why));g.userData.disp=1;ghost.add(g);}
  const cost=lotPrice(R2.rec.w,R2.rec.h)-lotPrice(state.lots[d.lot].w,state.lots[d.lot].h);
  setHint(`Lot ${Math.max(R2.rec.w,0)} × ${Math.max(R2.rec.h,0)}`+(cost>0&&!CREATIVE?` · ₵${fmt(cost)}`:'')+(why==='busy'?' · that strip is not empty':why==='room'?' · no room there':why==='money'?' · not enough credits':why==='size'?` · 1 to ${maxSide()} tiles`:''));}

/* ---------- object menu (Look mode) ---------- */
let popSel=null;
function popInfo(sel){if(sel.kind==='lots'){const L=state.lots[sel.key];return L&&{rec:L,def:{name:`Lot ${L.w} × ${L.h}`}};}
  const rec=sel.kind==='items'?state.items[sel.key]:sel.kind==='windows'?state.windows?.[sel.key]:state.doors[sel.key];return rec&&{rec,def:sel.kind==='items'?ITEM_BY[rec.type]:sel.kind==='windows'?WIN_BY[rec.type]:DOOR_BY[rec.type]};}
function startMove(key){const rec=state.items[key];if(!rec)return;if(rec.bp?.alien)return toast('The alien helper is building this one · move it when he is done');if(rec.lot&&(rec.l||0)!==lvl)setLvl(rec.l||0);/* one that reaches up from a storey below: it's moved on its own */const snap=JSON.stringify(state);setTool('look');
  const tops=topsOn(key,rec),seats=tableSeats(key,rec);for(const[k]of[[key],...seats]){delete state.items[k];removeObj('items',k);}for(const k of tops)if(objs.items.get(k))objs.items.get(k).visible=false;itemType=rec.type;tool='item';const def=ITEM_BY[rec.type];tab=def.cat==='farm'||def.cat==='home'||def.cat==='neon'?def.cat:def.stairs||def.bridge?'stairs':tab;
  setTool('item');moving={key,rec,snap,tops,seats};ROTH=0;cue('take');
  /* keep the way it's turned: on a lot rot is in quarter turns (rot here is in eighths), out in the open it's the way it faces */
  rot=turnRot(rec);/* 12w8d */
  setHint();toast(`Moving ${def.name} · let go or click where it should go · right click turns it · Esc cancels`,true);}
function cancelMove(){const m=moving;moving=null;if(!m||m.copy!=null)return;/* a copy was never in the world */cue('put');state.items[m.key]=m.rec;addObj('items',m.key,m.rec);for(const[k,it]of m.seats||[]){state.items[k]=it;addObj('items',k,it);}for(const k of m.tops||[])if(objs.items.get(k))objs.items.get(k).visible=true;}
/* its size slider, for types in SIZE_OPT */
function sizeRow(rec){const SO=SIZE_OPT[rec.type];return(SO?`<label class="szl" style="display:block;margin:0 0 6px;font-size:13px;color:var(--mut)">Size <span id="stSzT"></span><input id="stSz" type="range" min="${SO.min}" max="${rec.y&&STATUES.has(rec.type)&&!PLN.top.has(rec.type)?ON_TOP_MAX:SO.max}" step=".01" value="${rec.sz||1}" style="width:100%"></label>`:'')+hangRow(rec);}
/* the size slider (statue, lamps, ceiling lights): it resizes as you drag. The statue goes from an ornament for a table up to
     14 m; lamps only between sizes a real lamp could be (the user's rule: no giant lamps) */
function sizeWire(sel,rec){hangWire(sel);if(SIZE_OPT[rec.type]&&$('stSz')){const SO=SIZE_OPT[rec.type],sl=$('stSz'),tx=()=>{$('stSzT').textContent=SO.h?`· ${((SO.hBy?SO.hBy(rec):SO.h)*rec.sz).toFixed(2)} m tall`:`· ${Math.round(SO.w*rec.sz*100)} cm across`;};rec.sz=rec.sz||1;tx();sl._tx=()=>{rec=state.items[sel.key]||rec;rec.sz=rec.sz||1;tx();};/* its look changed: its height may too */
    let on=0;sl.oninput=()=>{rec=state.items[sel.key]||rec;if(!on){on=1;begin();if(rec.lot&&roofOpen([rec.lot],(rec.l||0)+1))houseRedo();}let v=+sl.value;
      /* growing into something else stops at the biggest size that still fits */
      if(!rec.y&&v>rec.sz&&!freeOkSz(sel.key,rec,v)){let lo=rec.sz,hi=v;for(let k=0;k<12;k++){const m=(lo+hi)/2;if(freeOkSz(sel.key,rec,m))lo=m;else hi=m;}v=Math.floor(lo*100)/100;sl.value=v;if(!rec.fullT||Date.now()-rec.fullT>1500){toast(`No room to make it any bigger · ${freeWhy||'something'} is in the way`);}}
      rec.sz=v;tx();if(ITEM_BY[rec.type].wall&&rec.lot){hangSet(rec,hangFit(rec,rec.hy||0));$('hgS')?._sync(true);}removeObj('items',sel.key);addObj('items',sel.key,rec);if(!rec.y)styOnTop(sel.key,rec);if(STATUES.has(rec.type))natAside();};
    sl.onchange=()=>{on=0;changed();if(ITEM_BY[rec.type].wall)hangKeyNow(sel);commit();};}}
/* Customize (the palette in the top bar; the user's rule): choosing or clicking a thing only selects it. How it looks (styles, colours, pictures, a roof's shape...) opens only while CUZ.on: in the menu of a
   thing you click (openPop) and beside the one in your hand (styPan, 12w8b). It lasts through the build menu's things, doors and windows; another tool or going back to the world ends it (setTool, 06) */
var CUZ={on:false};
function openPop(o,x,y){/* the desert city's own buildings and signs aren't yours to move or sell */{const r=o.userData.kind==='items'&&state.items[o.userData.key];if(r&&ITEM_BY[r.type]?.city)return;}
  if(o.userData.kind==='pins'){const pn=pinList().find(q=>q.id===o.userData.key);if(!pn)return;styPopHide();popSel={kind:'pins',key:pn.id};$('popT').textContent='Map pin';$('popC').hidden=true;
    $('popB').innerHTML=`<input id="pinName" maxlength="24" value="${esc(pn.name)}" aria-label="Pin name" style="width:100%;margin:0 0 6px;padding:7px 9px;border-radius:6px;border:1px solid var(--line);background:rgba(255,255,255,.06);color:#fff;font:inherit">${pn.fixed?'<button data-p="hidepin">Hide pin</button>':'<button data-p="rmpin" class="warnb">Remove pin</button>'}`;
    const pp=$('pop');pp.hidden=false;pp.style.left=Math.min(x+14,bmRight()-pp.offsetWidth-8)+'px';pp.style.top=Math.min(y+14,innerHeight-pp.offsetHeight-8)+'px';
    $('pinName').oninput=e=>{pn.name=e.target.value.trim()||'Pin';commit();};return;}
  const sel={kind:o.userData.kind,key:o.userData.key},I=popInfo(sel);if(!I)return;popSel=sel;const{rec,def}=I;$('popT').textContent=def.name+(CAR_OF[def.id]?' · '+growTxt(def):'');
  if(sel.kind==='items'&&(def.stretch||def.bedsz)&&!rec.bp)sofaSelect(sel.key);else sofaDeselect();if(sel.kind==='windows')winSelect(sel.key);else winDeselect();
  const pal=CUZ.on&&sel.kind!=='lots'&&def.colors,cur=pal?col(rec,pal):0;$('popC').hidden=!pal;
  $('popC').innerHTML=pal?pal.map(c=>`<button data-c="${c}" style="background:${hex(c)}" class="${c===cur?'on':''}" aria-label="Colour ${hex(c)}"></button>`).join(''):'';
  if(sel.kind==='lots'){$('popB').innerHTML=`<p style="margin:0 0 4px;font-size:14px;color:var(--mut)">Blue arrows: size · yellow: move and turn${CREATIVE?'':` · ₵${LOT_TILE} a square`}</p><button data-p="bprint">Copy blueprint</button> <span class="lotTurn"><button data-p="lotL" aria-label="Turn left 15 degrees">Turn −15°</button><button data-p="lotR" aria-label="Turn right 15 degrees">Turn +15°</button></span><button data-p="lotmid" title="Its middle on the middle line of the nearest lot">⌖ Centre it on the nearest lot</button><button data-p="snapmode">${LOT_SNAP_T[lotSnap||'']}</button><button data-p="rmlot" class="warnb">Remove lot</button>`;}
  else if(rec.bp){$('popC').hidden=true;$('popB').innerHTML=`<p style="margin:0 0 4px;font-size:13px;color:var(--mut)">${rec.bp.alien?'The alien helper is building this.':`Blueprint · still needs ${needTxt(bpLeft(rec.bp))||'nothing'}. Walk up to it in the world and click it to add materials${alienShy()?'':', or pay the alien'}.`}</p>${rec.bp.alien||alienShy()?'':alienReady()?`<button data-p="alien">Pay the alien ₵${fmt(alienPrice(sel.kind,rec))} · he builds it in 1 min</button>`:`<p style="margin:4px 0;font-size:13px;color:var(--mut)">The alien helper needs ${alienWants()} before he can build. Give it to him in the world.</p>`}<button data-p="cancelbp" class="warnb">Cancel blueprint</button>`;}
  else if(rec.type==='wreck'){$('popC').hidden=true;$('popB').innerHTML=`<p style="margin:0 0 4px;font-size:13px;color:var(--mut)">Upgrade it from inside: walk up to it and right click it, then Repairs on its screen. It can't be sold or stored. Drag it to move it.</p>`;}
  else if(rec.type==='rkpark'){$('popB').innerHTML=rkparkPop(sel,rec);rkparkPopWire(sel,rec);}
  else if(rec.type==='steps'){$('popB').innerHTML='<button data-st="mat">Stone or wood</button><button data-st="rm" class="warnb">Remove steps</button>';$('popB').onclick=e=>{const b=e.target.closest('[data-st]');if(!b||state.items[sel.key]!==rec)return;begin();if(b.dataset.st==='rm'){del('items',sel.key);closePop();commit();}else{changed();rec.mat=rec.mat==='wood'?'stone':'wood';removeObj('items',sel.key);addObj('items',sel.key,rec);commit();}};}
  else if(rec.type==='roof'){$('popB').innerHTML=roofPop(rec);roofWire(sel,rec);}
  else if(sel.kind==='doors'&&DOOR_BY[rec.type])$('popB').innerHTML=doorPop(rec,def);
  else if(sel.kind==='items'&&COMFORT[rec.type]){$('popB').innerHTML=bedPop(rec);bedWire(sel,def);}
  else if(sel.kind==='items'&&def.fac&&facCfg(rec)){$('popB').innerHTML=facCfg(rec);facPopWire(sel);}
  else if(sel.kind==='items'&&def.fpop)$('popB').innerHTML=sizeRow(rec)+finPop(rec,def);
  else $('popB').innerHTML=sizeRow(rec)+(def.skins?skinPop(rec,def):'');
  sizeWire(sel,rec);
  /* Sims style: storage and sell are little icons floating over the thing (objIconsTick keeps them there); the menu itself
     only opens when there's something else in it (colours, a size slider, a note) */
  const plain=sel.kind!=='lots'&&!rec.bp&&rec.type!=='wreck'&&rec.type!=='roof'&&rec.type!=='steps',looks=CUZ.on&&styPopOpen(sel,rec,def);if(!CUZ.on)styPopHide();objIcons(plain&&!CUZ.on?sel:null,def,rec);
  const p=$('pop');p.classList.toggle('plain',!CUZ.on);p.hidden=false;
  if(plain&&!looks&&$('popC').hidden&&![...$('popB').children].some(q=>q.offsetHeight)){p.hidden=true;if(CUZ.on){closePop();toast(`Nothing to customize on the ${def.name.toLowerCase()}`);}return;}
  if(sel.kind==='lots'||(sel.kind==='items'&&(def.stretch||def.bedsz||def.roof||def.line))){x=-2;y=98;}/* lot and sofa menus sit in the corner so they never hide the arrows *//* lot menu sits in the corner so it never hides the arrows */
  popPlace(x,y);
}
/* room to grow a free-standing statue to size v */
/* is there room for the statue at size v? It can't grow through anything: on a lot, not through a wall, not up through
   the floor or roof above it (a ceiling is the next storey's floor), and not into the things on the tiles round it or
   the things just outside the lot; out in the open, not into trees, rocks or other things, and not onto a lot.
   STAT: its half-width and height at size 1 (it is 1.45 wide, .95 deep and 1.58 tall: the circle is a little generous
   along its depth, so it can still stand close to things in front and behind) */
const STAT={r:.62,h:1.58};let freeWhy='';   // what stopped it, for the message
function freeOkSz(key,rec,v){freeWhy='';if(rec.y)return true;/* on a table: its size is capped there (ON_TOP_MAX) */const r=STAT.r*v,top=STAT.h*v;
  if(!rec.lot){const d=new V3(...rec.p).normalize();const rw=styRad(rec)*v;if(!freeOk(d,rw,key)){freeWhy=freeBlocker(d,rw,key)||'a building or the water';return false;}for(const F of LF.values())if(insideLot(F,d,r)){freeWhy='a building';return false;}return true;}
  const F=LF.get(rec.lot);if(!F)return true;const C0=itemC(rec),st=STATUES.has(rec.type);
  /* the storey above, or the roof: things with a size slider by their real shape (headOk), anything else once it's taller than the room */
  if(st||SIZE_OPT[rec.type]&&ITEM_BY[rec.type]?.sty&&!ITEM_BY[rec.type].ceil){if(!headOk(rec,v))return false;}else if(top>SH(rec.lot,rec.l)-.06){const l=rec.l||0,cx=C0[0]*T,cy=C0[1]*T,ci=Math.floor(C0[0]),cj=Math.floor(C0[1]),n=Math.ceil(r/T);for(let i=ci-n;i<=ci+n;i++)for(let j=cj-n;j<=cj+n;j++){
    const nx=Math.max(i*T,Math.min(cx,(i+1)*T)),ny=Math.max(j*T,Math.min(cy,(j+1)*T));if(Math.hypot(nx-cx,ny-cy)<r&&state.floors[fk(rec.lot,i,j,l+1)]){freeWhy='the ceiling';return false;}}}
  /* walls and the things round it: the small squares it covers at that size (it may reach past the lot's edge) */
  {const fr=lotFits(F,{...rec,sz:v},key,{edge:false});if(!fr.ok){freeWhy=fr.why;return false;}}
  /* and what's just outside the lot */
  const d=lp(F,C0[0],C0[1],0).normalize(),b=freeBlocker(d,r,key);if(b){freeWhy=b;return false;}return true;}
/* ---------- the room over a statue ----------
   shapeMap(rec): its outline at size 1 as it stands now (style, with or without the stone), cells of SHM m: [x, z, lowest, highest] in its own frame.
   headOk(rec,v): does it fit at size v under what's over that spot: the floors and ceilings of every storey above, the roof's own slope, the walls up there. Measured from what it stands on (lotY: a tile lowered or raised too). */
const SHM=.1,SHAPES=new Map();
function shapeMap(rec){const d=ITEM_BY[rec.type],k=rec.type+'|'+styKey(rec)+'|'+(rec.skin||'');let S=SHAPES.get(k);if(S)return S;const G=new Map(),put=(x0,x1,z0,z1,lo,hi)=>{for(let a=Math.floor(x0/SHM);a<=Math.floor(x1/SHM);a++)for(let b=Math.floor(z0/SHM);b<=Math.floor(z1/SHM);b++){const q=a+','+b,c=G.get(q);if(!c)G.set(q,[(a+.5)*SHM,(b+.5)*SHM,lo,hi]);else{if(lo<c[2])c[2]=lo;if(hi>c[3])c[3]=hi;}}};
  if(d.sty)try{const o=d.make({...rec,sz:1});o.updateMatrixWorld(true);const A=[new V3(),new V3(),new V3()],B=new THREE.Box3();o.traverse(m=>{if(!m.isMesh||!m.visible||m.userData.ink||m.userData.fine||m.userData.soft||m.userData.sty||m.material?.visible===false&&!m.userData.room/* stands in for a model on its way */)return;if(m.isInstancedMesh){B.setFromObject(m);if(!B.isEmpty())put(B.min.x,B.max.x,B.min.z,B.max.z,B.min.y,B.max.y);return;}
    const P=m.geometry?.attributes.position,X=m.geometry?.index;if(!P)return;for(let i=0,n=X?X.count:P.count;i+2<n;i+=3){for(let q=0;q<3;q++)A[q].fromBufferAttribute(P,X?X.getX(i+q):i+q).applyMatrix4(m.matrixWorld);const[a,b,c]=A;put(Math.min(a.x,b.x,c.x),Math.max(a.x,b.x,c.x),Math.min(a.z,b.z,c.z),Math.max(a.z,b.z,c.z),Math.min(a.y,b.y,c.y),Math.max(a.y,b.y,c.y));}});}catch(e){console.error(e);}
  if(!G.size){const SO=SIZE_OPT[rec.type],h=SO?.hBy?SO.hBy(rec):SO?.h||STAT.h,r=Math.min(STAT.r,radOf(rec.type));put(-r,r,-r,r,0,h);if(d.sty)return[...G.values()];}
  S=[...G.values()];S.top=Math.max(...S.map(c=>c[3]));if(SHAPES.size>80)SHAPES.clear();SHAPES.set(k,S);return S;}
function headOk(rec,v){freeWhy='';const F=LF.get(rec.lot);if(!F||rec.y)return true;const S=shapeMap(rec),l=rec.l||0,y0=lotY(rec),c=itemC(rec),th=(rec.rot||0)*Math.PI/2,cs=Math.cos(th),sn=Math.sin(th),hf=SHM*v/2;
  const rf=[],ws=[];for(const it of Object.values(state.items))if(it.type==='roof'&&it.lot===rec.lot&&(it.l||0)>=l){const q=itemC(it),a=(it.rot||0)*Math.PI/2;rf.push([it,lotY(it),q[0],q[1],Math.cos(a),Math.sin(a)]);}
  for(const w of Object.values(state.walls))if(w.lot===rec.lot&&(w.l||0)>l)ws.push([w,LY(w.lot,w.l),wallLen(w)]);
  for(const[x,z,,hi]of S){const u=c[0]+(x*cs+z*sn)*v/T,w=c[1]+(z*cs-x*sn)*v/T,y=y0+hi*v,e=hf*.7/T;
    for(let m=l+1;LY(F,m)-.05<y&&m<=maxLv();m++)for(const[p,q]of e<.1?[[0,0]]:[[0,0],[e,e],[-e,e],[e,-e],[-e,-e]])if(state.floors[fk(rec.lot,Math.floor(u+p),Math.floor(w+q),m)]){freeWhy='the ceiling';return false;}
    for(const[it,b,gx,gy,C,N]of rf){const a=(u-gx)*T,d=(w-gy)*T,h=roofAt(it,a*C-d*N,a*N+d*C);if(h!=null&&y>b+h-.17&&y0<b+h){freeWhy='the roof';return false;}}
    for(const[q,b,L]of ws)if(y>b){const[a,o]=wallLocal(q,u,w);if(a>-.03&&a<1.03&&Math.abs(o)*T<hf+.09){freeWhy='a wall';return false;}}}
  return true;}
/* the biggest size up to v that fits */
function headFit(rec,v){if(headOk(rec,v))return v;const min=SIZE_OPT[rec.type]?.min||.1;if(!headOk(rec,min))return 0;let lo=min,hi=v;for(let k=0;k<12;k++){const m=(lo+hi)/2;if(headOk(rec,m))lo=m;else hi=m;}return Math.floor(lo*100)/100;}
/* a floor, a ceiling, a roof built over a statue, or a look that makes it taller (back on its stone): it comes down to what fits, in the same step (undo brings it back) */
var headLate=0;
function headAll(){let n=0;if(!state||!LF.size||!STATUES)return n;for(const[k,it]of Object.entries(state.items)){if(!STATUES.has(it.type)||!it.lot||it.y||it.bp||!LF.has(it.lot)||storeBlocks(it.lot)||!objs.items.has(k))continue;
   /* still being drawn: looked at again in a moment */if(!styReady(it,8)){if(!headLate)headLate=setTimeout(()=>{headLate=0;try{if(headAll())commit();}catch(e){console.error(e);}},1200);continue;}
   const v=headFit(it,it.sz||1);if(!v||v>=(it.sz||1))continue;n++;it.sz=v;removeObj('items',k);addObj('items',k,it);if(popSel?.key===k&&$('stSz')){$('stSz').value=v;$('stSz')._tx?.();}toast(`${ITEM_BY[it.type].name} made smaller to fit under ${freeRoof(it,v)}`,true);}return n;}
{const c0=commit;commit=function(){try{headAll();}catch(e){console.error(e);}return c0.apply(this,arguments);};}
function freeRoof(it,v){headOk(it,v+.03);return freeWhy||'the ceiling';}
/* the menu gets longer or shorter while it's open (another style has other rows): it moves up so that all of it stays on the screen */
if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{const p=$('pop');if(p.hidden)return;const t=parseFloat(p.style.top)||0,m=Math.max(8,innerHeight-p.offsetHeight-8);if(t>m)p.style.top=m+'px';}).observe($('pop'));
/* where a thing is on the screen: {x0,x1,y0,y1} px, null = behind the camera */
function scrBox(o){const b=new THREE.Box3().setFromObject(o);if(b.isEmpty())return null;const r=cvRect(),q=new V3(),B={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9};
  for(let i=0;i<8;i++){q.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).project(camera);if(q.z>1)return null;const x=r.left+(q.x+1)/2*r.width,y=r.top+(1-q.y)/2*r.height;B.x0=Math.min(B.x0,x);B.x1=Math.max(B.x1,x);B.y0=Math.min(B.y0,y);B.y1=Math.max(B.y1,y);}return B;}
/* the right end of the room for panels: the workbench (13zy-bmenu-2desk) stands at the right side */
function bmRight(){const p=$('bmPanel');return p&&!p.hidden&&p.offsetWidth?p.getBoundingClientRect().left:innerWidth;}
/* a thing's menu opens beside where you clicked and beside its floating storage and sell buttons, never under them */
function popPlace(x,y){const p=$('pop'),w=p.offsetWidth,q=OI.el&&!OI.el.hidden&&OI.el.style.display!=='none'?OI.el.getBoundingClientRect():null;let l=x+14;const cor=x<0&&q&&q.width&&(q.left>w+20||q.top>y+p.offsetHeight||q.bottom<y-30);/* in the corner, where the buttons don't reach */if(!cor&&q&&q.width){l=Math.max(l,q.right+10);if(l+w>bmRight()-8&&Math.min(x-14,q.left-10)-w>=8)l=Math.min(x-14,q.left-10)-w;}
  /* Customize: beside the thing itself, so you see what you change (on the side with more room, if there's room for it at all) */
  if(CUZ.on&&popSel){const o=popSel.kind==='items'?objs.items.get(popSel.key):null,b=o&&scrBox(o);if(b&&b.x1>0&&b.x0<bmRight()){const r=bmRight()-b.x1,k=r>=w+24||r>=b.x0;l=k?Math.min(b.x1+14,bmRight()-w-8):Math.max(8,b.x0-14-w);}}
  p.style.left=Math.max(8,Math.min(l,bmRight()-w-8))+'px';p.style.top=Math.max(8,Math.min(y-24,innerHeight-p.offsetHeight-8))+'px';}
/* another style can have more rows: when the menu grows past the bottom of the screen it moves up */
function popFit(){const p=$('pop');if(p.hidden)return;const r=p.getBoundingClientRect(),o=r.bottom-innerHeight+8;if(o>0)p.style.top=Math.max(8,r.top-o)+'px';}
if(window.ResizeObserver)new ResizeObserver(popFit).observe($('pop'));addEventListener('resize',popFit);
/* as freeOk; a big statue: wild things step aside */function roomFor(d,r,skip,weeds,give){if(give)NTA.grow++;try{return freeOk(d,r,skip,weeds);}finally{if(give)NTA.grow--;}}
function freeBlocker(d,r,skip){for(const[k,it]of Object.entries(state.items)){if(it.lot||it.y||k===skip||natGive()&&ITEM_BY[it.type]?.cat==='wild'&&!it.bp)continue;if(d.distanceTo(new V3(...it.p))*R<r+radRec(it)-.05)return 'the '+(ITEM_BY[it.type]?.name||it.type).toLowerCase();}return '';}   /* the loose thing in the way, if any */
/* ---------- floating object icons (Sims style): put in storage, sell ---------- */
/* turning, tilting, zooming or panning the view closes a selected thing's buttons and popup */
const _pcP=new V3(),_pcQ=new THREE.Quaternion();let popCamOn=false;
function popCamCheck(){if(!popSel||fp){popCamOn=false;return;}
  if(!popCamOn){popCamOn=true;_pcP.copy(camera.position);_pcQ.copy(camera.quaternion);return;}
  if(camera.position.distanceTo(_pcP)>.03*Math.max(1,cam.dist)||camera.quaternion.angleTo(_pcQ)>.01){popCamOn=false;closePop(true);}}
/* ---------- a selected window: four corner arrows make it bigger or smaller keeping its shape, four side arrows make it wider or taller
   (the opposite side stays where it is). It can grow over the neighbouring pieces of the same straight wall ---------- */
const WSEL={key:null,g:new THREE.Group(),L:null};scene.add(WSEL.g);const winArrM=arrowMat.clone(),winArrC=arrowMat.clone();winArrC.color.set(0xffd23f).multiplyScalar(1.3);winArrM.side=winArrC.side=THREE.DoubleSide;
function winDeselect(){WSEL.key=null;WSEL.g.clear();}
function winSelect(key){WSEL.key=key;winHandles();}
function winHandles(){const k=WSEL.key,G=WSEL.g;G.traverse(m=>{if(m.isMesh&&m.userData.own)m.geometry.dispose();});G.clear();const rec=k&&state.walls[k],win=k&&state.windows?.[k];if(!rec||!win||fp){WSEL.key=null;return;}
  const f=winFit(rec,win),fr=winFrameAt(rec);G.position.copy(fr.position);G.quaternion.copy(fr.quaternion);G.updateMatrixWorld(true);
  /* where its walls are cut low or a storey is hidden, the window itself shows all the same */for(let u=0;u<=f.U;u++){const w=winOver(rec,0,u);if(showAll||!w||(w.l||0)<=lvl&&!wallCut(w))continue;const o=makeWindow(rec,win.type,k,win,null,u);o.position.set(0,0,0);o.quaternion.identity();o.traverse(m=>{if(m.isMesh)m.userData.noShadow=1;});G.add(o);}
  /* on the side of the wall you're looking from */const z=G.worldToLocal(camera.position.clone()).z>=0?.24:-.24;
  const bar=(x0,y0,x1,y1)=>{const L=Math.hypot(x1-x0,y1-y0),m=new THREE.Mesh(BOXG,wsLine);m.scale.set(L,.025,.025);m.position.set((x0+x1)/2,(y0+y1)/2,z);m.rotation.z=Math.atan2(y1-y0,x1-x0);m.renderOrder=3;G.add(m);};
  const x0=f.x-f.w/2-.05,x1=f.x+f.w/2+.05,y0=f.y-.05,y1=f.y+f.h+.05;WSEL.top=[f.x,y1,z];bar(x0,y0,x1,y0);bar(x0,y1,x1,y1);bar(x0,y0,x0,y1);bar(x1,y0,x1,y1);
  for(const sx of[-1,0,1])for(const sy of[-1,0,1]){if(!sx&&!sy)continue;const a=new THREE.Group(),m=sx&&sy?winArrC:winArrM,o=.02;a.position.set(sx?(sx>0?x1+o:x0-o):(x0+x1)/2,sy?(sy>0?y1+o:y0-o):(y0+y1)/2,z);a.rotation.z=Math.atan2(sy,sx);
    const b=new THREE.Mesh(BOXG,m);b.scale.set(.16,.05,.05);a.add(b);for(const s of[-1,1]){const c=new THREE.Mesh(CONE,m);c.scale.set(.085,.15,.085);c.rotation.z=-s*Math.PI/2;c.position.x=s*.13;a.add(c);}
    /* a bigger, unseen target to grab */const hit=new THREE.Mesh(BOXG,WIN_HIT);hit.scale.set(.42,.24,.12);a.add(hit);a.userData.ws=[sx,sy];a.traverse(q=>q.renderOrder=4);G.add(a);}}
const WIN_HIT=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,depthTest:false});
function pickWinArrow(){if(!WSEL.key)return null;for(const h of ray.intersectObjects(WSEL.g.children,true)){let a=h.object;while(a&&!a.userData.ws)a=a.parent;if(a)return a.userData.ws;}return null;}
function winPoint(){const G=WSEL.g,n=new V3(0,0,1).applyQuaternion(G.quaternion),p=ray.ray.intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n,G.position),new V3());return p&&G.worldToLocal(p);}
function winDragStart(ws){const k=WSEL.key,rec=state.walls[k],win=state.windows[k],p=winPoint();if(!rec||!win||!p)return null;const f=winFit(rec,win.w!=null?win:{...win,w:WIN_BY[win.type].w});f.top=Math.max(f.top,winTop(rec,win,f));
  return{type:'winsize',key:k,ws,p0:p,f0:f,orig:{...win},snap:snapState(),t:0,had:new Set(STY.geo.keys())};}
function winDragMove(d){const p=winPoint();if(!p)return;const f=d.f0,[sx,sy]=d.ws,sn=v=>Math.round(v*20)/20,win=state.windows[d.key];let w=f.w,h=f.h,x=f.x,y=f.y;const dx=(p.x-d.p0.x)*sx,dy=(p.y-d.p0.y)*sy;
  /* the room there is on the side(s) being pulled */const mw=sx>0?f.hi-(f.x-f.w/2):sx<0?f.x+f.w/2-f.lo:f.w,mh=sy>0?f.top-f.y:sy<0?f.y+f.h-.13:f.h;
  if(sx&&sy){let k=1+(dx*f.w+dy*f.h)/(f.w*f.w+f.h*f.h);k=Math.max(WIN_MIN/Math.min(f.w,f.h),Math.min(k,mw/f.w,mh/f.h));w=f.w*k;h=f.h*k;}
  else if(sx)w=Math.max(WIN_MIN,Math.min(mw,sn(f.w+dx)));else h=Math.max(WIN_MIN,Math.min(mh,sn(f.h+dy)));
  if(sx)x=f.x+sx*(w-f.w)/2;if(sy<0)y=f.y+f.h-h;d.moved=true;const r=v=>+v.toFixed(3);Object.assign(win,{w:r(w),h:r(h),x:r(x),y:r(y)});WTL=null;setHint(`Window · ${w.toFixed(2)} m wide · ${h.toFixed(2)} m tall`);
  const now=performance.now();if(now-d.t<50)return;d.t=now;wallRedraw(d.key);winHandles();}
function winDragEnd(d){setHint();if(d.moved){winForget(d.had);pending=d.snap;changed();wallRedraw(d.key);commit();}winHandles();
  /* its storage and sell buttons come back once you let go */const w=state.windows[d.key];if(w){popSel={kind:'windows',key:d.key};popCamOn=false;objIcons(popSel,WIN_BY[w.type],w);}}
/* ---------- filling in a lake or a river ---------- */
const WATER_SMALL=5000,WATER_BIG=20000,waterHi=new THREE.Group();scene.add(waterHi);
/* the water at a spot: a river, or a lake with every lake that runs into it (they look like one) */
function waterAt(d){const W=state.water;if(!W||waterDist(d)>=0)return null;const one=(l,r)=>({lakes:l,rivers:r});let best=null,bd=0;
  W.lakes.forEach((L,i)=>{const q=waterDist(d,one([L],[]));if(q<bd){bd=q;best=i;}});
  if(best==null){let r=null;W.rivers.forEach((v,i)=>{const q=waterDist(d,one([],[v]));if(q<bd){bd=q;r=i;}});return r==null?null:{river:r,lakes:[],big:false};}
  const S=new Set([best]),c=i=>new V3(...W.lakes[i].slice(0,3)).normalize();for(let go=true;go;){go=false;W.lakes.forEach((L,i)=>{if(!S.has(i)&&[...S].some(j=>c(i).angleTo(c(j))*R<L[3]+W.lakes[j][3])){S.add(i);go=true;}});}
  const l=[...S];return{river:null,lakes:l,big:Math.max(...l.map(i=>W.lakes[i][3]))>=BIG_LAKE};}
const waterPrice=w=>w.big?WATER_BIG:WATER_SMALL,waterKey=w=>w.river!=null?'r'+w.river:'l'+w.lakes.slice().sort().join();
const waterHiM=new THREE.MeshBasicMaterial({color:0xffd23f,depthTest:false,transparent:true,opacity:.9});
/* a bright line all round it */
function waterShow(w){waterHi.traverse(m=>m.geometry&&m.geometry.dispose());waterHi.clear();if(!w)return;const W=state.water,tube=(P,closed)=>{if(P.length<3)return;const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>p.multiplyScalar(R+.12)),closed),P.length*2,.07,5,closed),waterHiM);m.renderOrder=3;waterHi.add(m);};
  if(w.river!=null){const v=riverLine(W.rivers[w.river]),n=v.length,A=[],B=[];for(let i=0;i<n;i+=Math.max(1,Math.floor(n/60))){const p=new V3(v[i][0],v[i][1],v[i][2]).normalize(),a=v[Math.max(0,i-1)],b=v[Math.min(n-1,i+1)],t=new V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),s=new V3().crossVectors(p,t).normalize().multiplyScalar(v[i][3]/R);A.push(p.clone().add(s).normalize());B.push(p.clone().sub(s).normalize());}tube([...A,...B.reverse()],true);return;}
  for(const i of w.lakes){const L=W.lakes[i],c=new V3(L[0],L[1],L[2]).normalize(),[e1,e2]=basisAt(c),P=[],O={lakes:[L],rivers:[]},rest={lakes:w.lakes.filter(j=>j!==i).map(j=>W.lakes[j]),rivers:[]};let seg=[];
    for(let k=0;k<72;k++){const a=k/72*2*Math.PI,ax=e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2,Math.sin(a));let lo=0,hi=L[3]*1.8/R;for(let q=0;q<14;q++){const m=(lo+hi)/2;if(waterDist(c.clone().applyAxisAngle(ax,m),O)<0)lo=m;else hi=m;}
      const p=c.clone().applyAxisAngle(ax,lo);P.push(rest.lakes.length&&waterDist(p,rest)<-.05?null:p);}
    if(P.every(Boolean)){tube(P,true);continue;}const s=P.indexOf(null);for(let k=1;k<=P.length;k++){const p=P[(s+k)%P.length];if(p)seg.push(p);else{tube(seg,false);seg=[];}}tube(seg,false);}}
function openWaterPop(d,x,y){const w=waterAt(d);if(!w)return false;if(state.visit&&!COB.on||storeHere())return false;closePop();popSel={kind:'water',key:waterKey(w),w};waterShow(w);
  $('popT').textContent=w.river!=null?'River':w.big?'Big lake':'Small lake';$('popC').hidden=true;$('popB').innerHTML=`<p style="margin:0 0 6px;font-size:13px;color:var(--mut)">Fill it in with earth and grass. Bridges and things you built stay.</p><button data-p="drain" class="warnb">Remove it · ₵${fmt(waterPrice(w))}</button>`;
  const p=$('pop');p.hidden=false;popPlace(x,y);return true;}
function drainWater(w){const cost=waterPrice(w),W=state.water,what=w.river!=null?'River':'Lake';if(state.credits<cost)return toast(`Not enough credits · filling it in costs ₵${fmt(cost)}`);begin();changed();state.credits-=cost;
  if(w.river!=null)W.rivers.splice(w.river,1);else W.lakes=W.lakes.filter((L,i)=>!w.lakes.includes(i));
  /* a rocket that was floating there now stands on the ground */for(const it of Object.values(state.items))if(it.type==='wreck'&&!it.land&&it.p&&waterDist(new V3(...it.p).normalize())>0){it.land=1;delete it.float;}
  rebuild();commit();sfx('built');toast(`${what} filled in · ₵${fmt(cost)}`,true);}
const OI={el:null,sel:null};
function objIcons(sel,def,rec){if(!OI.el){OI.el=document.createElement('div');OI.el.id='objIcons';OI.el.setAttribute('role','toolbar');OI.el.setAttribute('aria-label','Object actions');document.body.appendChild(OI.el);
    OI.el.addEventListener('pointerdown',e=>e.stopPropagation());
    OI.el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!popSel)return;const t=document.createElement('button');t.dataset.p=b.dataset.p;t.hidden=true;$('popB').appendChild(t);t.click();t.remove();});}
  OI.sel=sel;OI.o=null;if(!sel){OI.el.hidden=true;return;}
  const half=ncbGone(def.id,1)?0:Math.floor(SPZ.sold(()=>def.price)*(sel.kind==='items'?bscUnits(sel.key,rec):1)/2)+(sel.kind==='items'?sofaExtra(rec):0);
  OI.el.innerHTML=`<button data-p="store" title="Put in storage" aria-label="Put in storage">📦</button>${copyBtn(sel,def,rec)}${CREATIVE?'<button data-p="sell" class="sell" title="Remove" aria-label="Remove">✕</button>':`<button data-p="sell" class="sell" title="Sell for ₵${fmt(half)}" aria-label="Sell for ${fmt(half)} credits">₵<small>${fmt(half)}</small></button>`}`;
  OI.el.hidden=false;objIconsTick();}
const _oiV=new V3();
function objIconsTick(){hangTick();if(!OI.sel||!OI.el||OI.el.hidden)return;const o=OI.sel.kind==='items'?objs.items.get(OI.sel.key):objs.walls.get(OI.sel.key);if(!o||fp){OI.el.style.display='none';return;}
  /* its top, measured in its own upright frame (cached), plus a little */
  if(OI.o!==o){OI.o=o;o.updateMatrixWorld(true);const inv=o.matrixWorld.clone().invert(),b=new THREE.Box3(),m4=new THREE.Matrix4();
    o.traverse(m=>{if(m.isMesh&&m.visible&&m.geometry){if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox.clone().applyMatrix4(m4.multiplyMatrices(inv,m.matrixWorld)));}});
    OI.top=b.isEmpty()?1:b.max.y;OI.bot=b.isEmpty()?0:b.min.y;OI.cx=b.isEmpty()?0:(b.min.x+b.max.x)/2;OI.cz=b.isEmpty()?0:(b.min.z+b.max.z)/2;}
  if(OI.sel.kind==='windows'&&WSEL.key===OI.sel.key&&WSEL.top!=null){/* over a window's own arrows, not over its wall */_oiV.set(WSEL.top[0],WSEL.top[1]+.35,WSEL.top[2]);WSEL.g.localToWorld(_oiV);}else{_oiV.set(OI.cx,OI.top+.15,OI.cz);o.localToWorld(_oiV);}_oiV.project(camera);
  if(_oiV.z>1){OI.el.style.display='none';return;}OI.el.style.display='';{/* a tall thing's buttons stay on the screen: under the top bar, above the build menu */
    const w=OI.el.offsetWidth/2+8,h=OI.el.offsetHeight,tb=(OI.bar||(OI.bar=$('top')))?.getBoundingClientRect(),y0=(tb&&tb.height&&tb.top<20?tb.bottom:0)+h+8,y1=$('dock').offsetHeight?$('dock').getBoundingClientRect().top-6:innerHeight-8;
    let ox=(_oiV.x+1)/2*innerWidth,y=(1-_oiV.y)/2*innerHeight;/* over a belt's handles, not on them (12zt1e) */const bt=BHN.key&&BHN.key===OI.sel.key?bhnBox():null;if(bt){ox=bt[0];y=bt[1]-6;if(y<y0)y=bt[2]+h+10;}const x=Math.max(w,Math.min(ox,bmRight()-w));/* no room over it: under it, so they don't cover it; a thing as tall as the screen has them over its top */
    if(!bt&&y<y0){_oiV.set(OI.cx,OI.bot,OI.cz);o.localToWorld(_oiV);_oiV.project(camera);const u=(1-_oiV.y)/2*innerHeight+h+16;if(_oiV.z<1&&u>y0&&u<y1)y=u;}
    OI.el.style.left=x+'px';OI.el.style.top=Math.max(y0,Math.min(y,y1))+'px';GRIP.clear(OI.el);}}
/* turning a selected thing (right click on it): 45° at a time; on a lot its rot is in quarter turns, out in the open
   it's the way it faces. Stairs turn 90° (their steps line up with the floor squares); paintings stay flat on their wall */
function rotateItem(key,to,deg){const rec=state.items[key],def=rec&&ITEM_BY[rec.type];if(!def||rec.bp)return false;/* to: the record already turned by deg degrees by hand (turnRec, 12w8d) */
  if(def.wall){toast(`${def.name} hangs flat on its wall`);return false;}
  if(rec.lot){const step=to?deg/90:def.stairs||def.quarter?1:.5,r=to?to.rot:(((rec.rot||0)+step)%4+4)%4,F=LF.get(rec.lot);
    /* on a lot it keeps to the small squares: turned, it may cover others (a long thing turns about its middle), and they must be free */
    let n=to?{...to}:{...rec,rot:r};if(!to&&F&&!def.stairs&&!rec.y){const f=footRect(rec),q=fitNear(F,rec,key,(f.x0+f.x1)/2,(f.y0+f.y1)/2,r),fit=q.fit;n=q.m;
      if(!fit.ok){toast(fit.say?fit.say:fit.why==='edge'?'No room to turn it here · it would go off the lot':`No room to turn it here · ${fit.why} is in the way`);return false;}}
    const nk=itemKeyFor(n),seats=tableSeats(key,rec);begin();changed();
    if(nk!==key){delete state.items[key];removeObj('items',key);
      /* what stands on it goes with it */
      const tk=key+'|t',t=state.items[tk];if(t){delete state.items[tk];removeObj('items',tk);const m={...t,i:n.i,j:n.j};if(n.gx!=null){m.gx=n.gx;m.gy=n.gy;}state.items[nk+'|t']=m;addObj('items',nk+'|t',m);}}
    else removeObj('items',key);
    /* what stands on it turns too */{const q=nk+'|t',t=state.items[q];if(t){removeObj('items',q);state.items[q]={...t,rot:(((t.rot||0)+step)%4+4)%4};addObj('items',q,state.items[q]);}}
    state.items[nk]=n;addObj('items',nk,n);seatsCarry(seats,rec,n);commit();cue('bmTurn');if(SOFA.sel===key)sofaSelect(nk);return nk;}
  const tops=topsOn(key,rec),was={...rec};begin();{const up=new V3(...rec.p).normalize(),f=rec.f?new V3(...rec.f):basisAt(up)[0];if(to)f.set(...to.f);else f.applyAxisAngle(up,-Math.PI/4);f.addScaledVector(up,-f.dot(up)).normalize();rec.f=f.toArray();}
  changed();removeObj('items',key);addObj('items',key,rec);topsCarry(tops,was,key,rec);commit();cue('bmTurn');return key;}
/* after undo or redo the open menu of a thing shows it as it is now; gone things take their menu along */
function popAgain(){if(!popSel||popSel.kind!=='items'||$('pop').hidden)return;const s=popSel,q=$('pop'),x=q.style.left,y=q.style.top;if(!popInfo(s))return closePop();const o=objs.items.get(s.key);if(!o)return closePop();openPop({userData:s},0,0);q.style.left=x;q.style.top=y;}
{const u0=undo;undo=function(...a){const r=u0(...a);popAgain();return r;};const r0=redo;redo=function(...a){const r=r0(...a);popAgain();return r;};}
function closePop(cam){styPopHide();sofaDeselect();if(!cam)winDeselect();waterShow(null);objIcons(null);if(!popSel)return;$('pop').hidden=true;popSel=null;}
$('pop').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!popSel)return;
  if(popSel.kind==='water'){if(b.dataset.p==='drain'){const w=popSel.w;closePop();drainWater(w);}return;}
  if(popSel.kind==='sel'){if(b.dataset.p==='copy'&&selArea){const q=selContents(selArea).cell;if(q){selArea=null;selBoxShow(null);closePop();CELL.take(q);return;}const c=makeClip(selArea);if(!c.lots.length&&!c.items.length&&!c.paths){toast('Nothing in that area to copy');}else{clip=c;try{STORE.set(CKEY,clip);}catch(err){}toast('Copied · choose Paste in any world',true);renderTray();}}
    selArea=null;foot.visible=false;selBoxShow(null);closePop();return;}const sel=popSel,I=popInfo(sel);if(!I)return closePop();const{rec,def}=I;
  if(b.dataset.p==='bprint'){closePop();bprCopy(sel.key);return;}
  if(b.dataset.skin!=null){skinPopClick(sel,b);return;}
  if(b.dataset.df){(sel.kind==='items'||sel.kind==='windows'?finPopClick:doorPopClick)(sel,b);return;}
  if(b.dataset.bd)return;/* a bed's size (bedWire, 12q62): the menu stays open */
  if(b.dataset.rs||b.dataset.rm||b.dataset.rf||b.dataset.rw!=null)return;/* a roof's shape, tiles, wall, turning (roofWire, 12w2): it stays open too */
  if(b.dataset.c){begin();changed();rec.color=+b.dataset.c;if(sel.kind==='items'){removeObj('items',sel.key);addObj('items',sel.key,rec);}else{removeObj('walls',sel.key);addObj('walls',sel.key,state.walls[sel.key]);}
    commit();$('popC').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));return;}
  const p=b.dataset.p;
  if(p==='move'){closePop();if(sel.kind==='items')startMove(sel.key);return;}
  if(p==='copy'){closePop();copyThing(sel);return;}
  if(p==='hidepin'){const q=allPins().find(x=>x.id===sel.key);closePop();if(q){q.hidden=true;rebuildPins();commit();toast('Pin hidden · show it again in the pins menu (Tab)');}return;}
  if(p==='rmpin'){closePop();removePin(sel.key);toast('Pin removed');return;}
  if(p==='pin'){closePop();const d=objDir(sel);if(d)addPin(d,sel.kind==='lots'?'Lot':popInfo(sel)?.def?.name);return;}
  if(p==='col'||p==='row'){growLot(sel.key,p==='col');const o=objs.lots.get(sel.key);if(o)openPop(o,parseFloat($('pop').style.left)-14,parseFloat($('pop').style.top)+24);return;}
  if(p==='lotmid'){closePop();lotCentre(sel.key);return;}
  if(p==='lotL'||p==='lotR'){lotTurnBy(sel.key,p==='lotL'?15:-15);return;}
  if(p==='snapmode'){lotSnapNext();b.textContent=LOT_SNAP_T[lotSnap||''];return;}
  if(p==='rmlot'){if(!armed2(b,'Sure? Click again'))return;closePop();removeLot(sel.key);return;}
  closePop();
  if(p==='alien'){hireAlien(sel.kind,sel.key);return;}
  if(p==='cancelbp'){begin();del(sel.kind,sel.key);toast('Blueprint removed · materials you added are back in your inventory',true);return;}
  if((p==='store'||p==='sell')&&bscDo(p,sel))return;/* only some sections of a belt */
  if(p==='store'){begin();del(sel.kind,sel.key);toast(`${def.name} put in storage`,true);}
  else if(p==='sell'){const half=Math.floor(SPZ.sold(()=>def.price)*(sel.kind==='items'?beltUnits(state.items[sel.key]):1)/2)+(sel.kind==='items'?sofaExtra(state.items[sel.key]):0),was=sel.kind==='items'&&state.items[sel.key],tops=was?topsOn(sel.key,was):[];begin();changed();if(SOFA.sel===sel.key)sofaDeselect();
    if(sel.kind==='items'){delete state.items[sel.key];removeObj('items',sel.key);if(facThru(def.fac))facHeal(was);topsDrop(tops);}else{if(sel.kind==='windows')delete state.windows[sel.key];else delete state.doors[sel.key];wallRedraw(sel.key);}
    const got=ncbGone(def.id)?0:half;/* it came with the first plot of the city (13c3) */state.credits+=got;commit();toast(got||CREATIVE?`Sold ${def.name} · +₵${fmt(got)}`:`${def.name} is gone · it came with the house, ₵0`,true);}
});
/* the mouse just beside a lot (up to EDGE_OUT squares): the nearest place on its edge. So a wall can be started and ended at a corner without hitting it exactly */
const EDGE_OUT=.6;function pickLotEdge(){let b=null;const pl=new THREE.Plane(),h=new V3(),far=groundT()+1.5;
  for(const[lot,F]of LF){const o=lp(F,0,0,LY(F,lvl)+.04),x=lp(F,1,0,LY(F,lvl)+.04).sub(o),z=lp(F,0,1,LY(F,lvl)+.04).sub(o);pl.setFromNormalAndCoplanarPoint(h.crossVectors(z,x).normalize(),o);if(!ray.ray.intersectPlane(pl,h)||h.distanceTo(ray.ray.origin)>far)continue;
    h.sub(o);const gi=h.dot(x)/x.lengthSq(),gj=h.dot(z)/z.lengthSq(),ci=Math.max(0,Math.min(F.w,gi)),cj=Math.max(0,Math.min(F.h,gj)),d=Math.hypot(gi-ci,gj-cj);if(d<EDGE_OUT&&(!b||d<b.d))b={lot,F,gi:ci,gj:cj,d};}
  return b;}
