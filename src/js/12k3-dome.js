/* ---------- flying with your head in the window's bubble ----------
   The rocket's window is a glass half sphere (domeGeo, domeMat in 02). When you launch from the chair the cockpit stays round you for a
   moment while you lean forward, your head goes through the window ring into the bubble, and you turn to face the way you're flying: the
   nose of your own rocket below, the glass round you. Move the mouse to look ahead, up, to the sides and behind (domeLook).
   Used by every flight (flightCam in 14, debrisCam in 12h): flightRocket builds the rocket, domeCam flies it and the camera, domeEnd
   puts the camera back. P shows it from outside, with your head in the bubble */
var DOME_CRK=null,DOME_EYE=new V3(0,.565,GLASS_C.z+.088),DOME_TILT=.10,DOME_NOSE=.25;
/* where the camera and the window are now, before you leave the parked rocket: the flight starts from exactly there */
/* the cracks alone, drawn fine: your eyes are a hand's width from them */
function domeCrack(){if(DOME_CRK)return DOME_CRK;const m=glassMat().map,S=2048,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d'),P=([u,v])=>[(u/(2*GLASS_R)+.5)*S,(.5-v/(2*GLASS_R))*S];x.lineCap=x.lineJoin='round';
  for(const[w,col,dx]of[[4.2,'rgba(24,34,44,.45)',1.4],[2.2,'rgba(236,246,250,.85)',0]])for(const[pts,b]of GLASS_HOLE.lines||[]){x.strokeStyle=col;x.lineWidth=w*b;x.beginPath();pts.forEach((p,i)=>{const[a,q]=P(p);i?x.lineTo(a+dx,q+dx):x.moveTo(a+dx,q+dx);});x.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.flipY=m.flipY;return DOME_CRK=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide});}
function domeFrom(){const m=rkInside&&rkInside.mdl;if(!m)return null;m.updateMatrixWorld(true);const N=m.localToWorld(new V3(0,0,1)).sub(m.localToWorld(new V3())).normalize(),U=m.localToWorld(new V3(0,1,0)).sub(m.localToWorld(new V3())),s=U.length();
  return{N,U:U.normalize(),s,q:camera.quaternion.clone(),pos:camera.position.clone(),e:m.worldToLocal(camera.position.clone()),seat:RI.on&&!fp.tp};}
/* the rocket, its window's glass and you, for outside: made while the engine starts (prepareDest, 13pa) */
function flightRocketMake(){const rm=myRocket(),gl=new THREE.Mesh(domeGeo(GLASS_R),domeMat(.3));gl.position.copy(GLASS_C);gl.renderOrder=6;gl.raycast=()=>{};rm.add(gl);let me=null;if(TOON.tpl){me=newToon();me.root.scale.setScalar(.38);me.root.position.set(.02,.17,.35);rm.add(me.root);}return{rm,gl,me,sig:rkLookSig()+rkFixedKind()};}
function flightRocket(F){let M=PREP.rk;PREP.rk=null;if(!M||M.sig!==rkLookSig()+rkFixedKind())M=flightRocketMake();const rk=new THREE.Group(),{rm,gl,me}=M,W=F.win;if(W)rm.scale.setScalar(W.s);rk.add(rm);
  const mk=(r,h,c,o)=>{const f=new THREE.Mesh(new THREE.ConeGeometry(r,h,12),new THREE.MeshBasicMaterial({color:c,transparent:o<1,opacity:o}));f.rotation.x=Math.PI;rk.add(f);return f;},f1=mk(.22,.9,0xffa23a,.85),f2=mk(.12,.55,0xfff2a0,1);f1.position.y=-.45;f2.position.y=-.3;rk.userData.fl=[f1,f2];
  scene.add(rk);F.rk=rk;const X=F.dome={rm,gl,me,T:0,yaw:0,pit:DOME_TILT,vy:0,vp:DOME_TILT,q:null,fw:W?W.N.clone():null,room:false,off:null};
  X.off=(W?W.e.clone():DOME_EYE.clone()).multiplyScalar(W?W.s:1);
  /* the room stays until your head is out in the bubble */
  if(W&&W.seat&&RI.low)try{mountCabin(rm);mountScreen(rm);renderCock();X.room=true;}catch(e){console.warn(e);}}
function domeRoomOff(X){if(!X.room)return;X.room=false;unmountScreen();unmountCabin();}
function domeEnd(F){flyEnd();const X=F.dome;$('flyV').classList.remove('dome');if(!X||X.end)return;X.end=1;domeRoomOff(X);camera.near=.1;camera.fov=50;camera.updateProjectionMatrix();}
function domeLook(dx,dy){const X=flight&&flight.dome;if(!X||X.end)return;X.man=1;const s=.0028*(SET.sens||100)/100;X.yaw-=dx*s;X.pit=Math.max(-1.25,Math.min(1.5,X.pit-dy*s));}
const _dmA=new THREE.Quaternion(),_dmB=new THREE.Quaternion(),_dmM=new THREE.Matrix4(),
  /* camera frames in the rocket's own: facing the window (up = the nose), and facing the way you fly (up = out of the window) */
  DOME_Q0=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(-1,0,0),new V3(0,1,0),new V3(0,0,-1))),
  DOME_Q1=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(1,0,0),new V3(0,0,1),new V3(0,-1,0)));
function domeCam(F,dt,p,k){const X=F.dome,rk=F.rk,NT=new V3(),NF=new V3(),k2=Math.min(1,k+.004),tan=k2>k?F.path.getPointAt(k2).sub(p):F.path.getTangentAt(k),ea=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};X.T+=dt;X.end=0;const T0=X.T;
  if(tan.lengthSq()<1e-8)tan.copy(X.tn||F.up0);tan.normalize();X.tn=X.tn?X.tn.lerp(tan,1-Math.exp(-dt*7)).normalize():(F.win?F.win.U.clone():tan.clone());const T1=X.tn;
  /* the window keeps facing the same way as the rocket turns: no rolling over */
  if(!X.fw){X.fw=new V3().crossVectors(T1,Math.abs(T1.y)<.9?new V3(0,1,0):new V3(1,0,0));}X.fw.addScaledVector(T1,-X.fw.dot(T1)).normalize();
  const side=new V3().crossVectors(T1,X.fw).normalize();/* flying, the nose dips a little so it doesn't hide where you're going */{const a=DOME_NOSE*ea((T0-.6)/2.2)*(1-ea((F.t-.9)/.1)),t0=T1.clone(),f0=X.fw.clone();NT.copy(t0).multiplyScalar(Math.cos(a)).addScaledVector(f0,-Math.sin(a));NF.copy(f0).multiplyScalar(Math.cos(a)).addScaledVector(t0,Math.sin(a));}rk.quaternion.setFromRotationMatrix(_dmM.makeBasis(side,NT,NF));
  const sh=(1-Math.abs(F.t*2-1))*.012+(X.T<4?.010*(1-X.T/4):0)*(SET.shake===false?0:1),jit=()=>(Math.random()-.5)*sh;
  rk.position.copy(p).sub(X.off.clone().applyQuaternion(rk.quaternion));const fs=.8+Math.random()*.5;rk.userData.fl.forEach(f=>f.scale.set(1,fs*(F.t>.9?.4:1),1));rk.visible=true;rk.updateMatrixWorld(true);
  const tp=!!fp?.tp,E0=F.win?F.win.e:DOME_EYE,T=X.T;$('flyV').hidden=tp;$('flyV').classList.toggle('dome',!tp);if(X.me){X.me.root.visible=tp;if(tp){toonAnim(X.me,dt,{speed:0,air:false,vy:0,swim:false});X.me.root.rotation.set(.26+.05*Math.sin(T*1.3),.35*Math.sin(T*.5),0);}}
  X.gl.visible=!tp;X.rm.traverse(o=>{if(o.isMesh&&o!==X.gl&&/^Glass/.test(o.name)&&o.name!=='GlassReal')o.visible=tp;});
  /* the broken window from inside: only its cracks, not the shine that lay like a veil over everything you fly past */if(X.gtp!==tp){X.gtp=tp;X.rm.traverse(o=>{/* the hull's ink line: from here a broad black band, black on black space, that seemed to cut planets off flat */if(o.isMesh&&o.userData.ink)o.visible=tp;if(o.isMesh&&o.name==='GlassReal')o.material=tp?glassMat():domeCrack();});}
  {const s=X.rm.getObjectByName('SeatG');if(s)s.visible=!tp;}
  if(X.room&&(tp||T>1.0))domeRoomOff(X);
  const fov=tp?50:64+6*ea((T-.8)/1.2),near=tp?.1:.02;if(Math.abs(camera.fov-fov)>.01||camera.near!==near){camera.fov=fov;camera.near=near;camera.updateProjectionMatrix();}
  if(tp){const cp=p.clone().addScaledVector(T1,-2.7).addScaledVector(X.fw,2.7).addScaledVector(side,2.6);camera.position.copy(flightOver(F,F.plan?camOutside(cp,F.plan):cp));camera.up.copy(X.fw.clone().lerp(T1,.35).normalize());camera.lookAt(p.clone().addScaledVector(T1,1.2));return;}
  if(X.room){cabinUpdate(X.rm);}
  /* lean in: from the chair up to the ring, then on into the bubble */
  const ring=new V3(0,GLASS_C.y,GLASS_C.z-.02),a=ea((T-.2)/.75),b=ea((T-.75)/.8),E=E0.clone().lerp(ring,a);E.y=E0.y+(ring.y+.03-E0.y)*ea(T/.5)-.03*ea((T-.6)/.4);E.lerp(DOME_EYE,b);
  /* until you move the mouse yourself, your eyes stay on the planet you're flying to */
  if(!X.man&&T>1.4&&F.t<.95){const D=(F.mini?F.mini.position:F.C).clone().sub(p).normalize().applyQuaternion(rk.quaternion.clone().invert()),yw=Math.atan2(-D.x,D.y),pt=Math.max(-.12,Math.min(1.2,Math.asin(Math.max(-1,Math.min(1,D.z)))-.04)),e=1-Math.exp(-dt*1.6);let dy=(yw-X.yaw)%(Math.PI*2);if(dy>Math.PI)dy-=Math.PI*2;if(dy<-Math.PI)dy+=Math.PI*2;X.yaw+=dy*e;X.pit+=(pt-X.pit)*e;}
  X.vy+=(X.yaw-X.vy)*(1-Math.exp(-dt*22));X.vp+=(X.pit-X.vp)*(1-Math.exp(-dt*22));
  const look=_dmB.setFromEuler(new THREE.Euler(X.vp+.006*Math.sin(T*1.7),X.vy+.008*Math.sin(T*1.1),.012*Math.sin(T*.8),'YXZ')).premultiply(DOME_Q1),d=new V3(0,0,-1).applyQuaternion(look);
  E.addScaledVector(d,.035*b);E.x+=jit();E.y+=jit();E.z+=jit();
  const inv=rk.quaternion.clone().invert(),q=(F.win?inv.clone().multiply(X.q0||(X.q0=F.win.q)):DOME_Q0.clone());if(!X.qs)X.qs=q.clone();
  _dmA.copy(X.qs).slerp(DOME_Q0,ea(T/.6)).slerp(look,ea((T-.7)/1.15));
  camera.position.copy(X.rm.localToWorld(E));camera.quaternion.copy(rk.quaternion).multiply(_dmA);camera.up.copy(X.fw);camera.updateMatrixWorld();}
