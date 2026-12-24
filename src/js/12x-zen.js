/* ---------- meditating: while the Esc menu is open, the player floats up and sits cross-legged in the air like a monk ----------
   He rises over about a second and a half, bobs gently, breathes, and a soft glow ring pulses on the ground under him. The
   view stays where it was, and in first person he isn't drawn (ZEN_CAM off; it used to swing out to look at him from the front, or the clearest side),
   swaying slowly round him, and on a wide screen it frames him on the left with
   the menu moved to the right. Closing the menu brings him down and the view back.
   For enemies (none yet): playerIgnored() is true once he has meditated for ZEN_IGNORE_DELAY seconds without a break,
   and false again the moment the menu closes. Enemy code should leave him alone (stop chasing, forget him) while it's true */
var ZEN_IGNORE_DELAY=5;
var ZEN={t:0,k:0,e:0,a:0,base:null,off:false,ring:null};
function zenWanted(){const sk=$('skills');return !!fp&&!intro&&(!$('menuWrap').hidden||!!sk&&!sk.hidden)&&!fp.inRocket&&!fp.dive&&!fp.board&&!fp.sit&&!flight&&!scope;}
function playerIgnored(){return ZEN.t>=ZEN_IGNORE_DELAY;}
/* how high he floats (m above where he stood), bobbing. In the water he rises out of it and floats over the surface */
function zenLift(){return ZEN.e*((ZEN.lb||.5)+.06*Math.sin(performance.now()/1000*1.4));}
function zenRing(){if(ZEN.ring)return ZEN.ring;const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'rgba(255,240,200,.35)');g.addColorStop(.55,'rgba(255,226,160,.22)');g.addColorStop(.72,'rgba(255,250,230,.75)');g.addColorStop(.8,'rgba(255,220,150,.25)');g.addColorStop(1,'rgba(255,220,150,0)');
  x.fillStyle=g;x.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.5).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));
  m.renderOrder=3;m.frustumCulled=false;scene.add(m);return ZEN.ring=m;}
function zenTick(dt){const on=zenWanted();ZEN.t=on?ZEN.t+dt:0;document.body.classList.toggle('zenOn',on);
  ZEN.k+=((on?1:0)-ZEN.k)*Math.min(1,dt*(on?1.3:3.5));if(!on&&ZEN.k<.002)ZEN.k=0;ZEN.e=ZEN.k*ZEN.k*(3-2*ZEN.k);if(fp){const lb=fp.swim?Math.max(.5,-.25-fp.y):.5;ZEN.lb=ZEN.lb==null||!ZEN.k?lb:ZEN.lb+(lb-ZEN.lb)*Math.min(1,dt*3);}ZEN.a+=dt*ZEN.e;if(!ZEN.k){ZEN.a=0;ZEN.base=null;}
  if(!fp&&ZEN.off){camera.clearViewOffset();ZEN.off=false;}
  const r=ZEN.k>0?zenRing():ZEN.ring;if(r){r.visible=ZEN.k>0&&!!fp&&(!!fp.tp||skTreeUp());if(r.visible){const up=avatar.position.clone().normalize();r.position.copy(up).multiplyScalar(R+(fp.swim?Math.max(fp.y,-.33):fp.y)+.04);   /* on the water's surface when he's in it */r.quaternion.copy(avatar.quaternion);
    const p=performance.now()/1000;r.scale.setScalar(.85+.08*Math.sin(p*1.4)+.15*ZEN.e);r.material.opacity=ZEN.e*(.75+.25*Math.sin(p*1.4+1));}}}
/* the state handed to the character's animation: still, out of the water, and meditating */
function zenSt(st){if(!(ZEN.k>0))return st;return Object.assign(st,{zen:ZEN.e,speed:0,air:false,swim:false,under:false,wall:0,flip:null,roll:null,headPitch:0});}
/* after the normal camera has been placed: blend it out to a slow orbit in front of him */
var zenHit=h=>h.object.visible&&!h.object.userData.bpMesh&&!(h.object.material&&h.object.material.transparent&&h.object.material.opacity<.6);
/* the player's own view doesn't move while they meditate (the user's call): whatever perspective you were in, you stay in.
   The old swing out to the front (ZEN_CAM) is kept for a cutscene or a photo mode */
var ZEN_CAM=false;
function zenCam(U,fh){if(!ZEN_CAM||!(ZEN.k>0)||!fp){if(ZEN.off){camera.clearViewOffset();ZEN.off=false;}return;}const e=ZEN.e;
  const tgt=fp.p.clone().multiplyScalar(R+fp.y).addScaledVector(U,zenLift()+.62);
  /* once, as he starts: the side to watch from. Front and a little to one side if that's clear for 3.5 m, else the clearest */
  if(ZEN.base==null){let best=-1;const tg=[groups.walls,groups.floors,groups.items,fillG,skyG,CAVE.g,planet].filter(Boolean);
    for(let i=0;i<16;i++){const a=.55+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/8,d=fh.clone().applyAxisAngle(U,a).multiplyScalar(3).addScaledVector(U,.5).normalize();
      tpRay.set(tgt,d);tpRay.far=3.6;const h=tpRay.intersectObjects(tg,true).find(zenHit),c=h?h.distance:3.6;if(c>best+.05){best=c;ZEN.base=a;}if(c>=3.6)break;}}
  const dir=fh.clone().applyAxisAngle(U,ZEN.base+.3*Math.sin(ZEN.a*.16));
  const cp=tgt.clone().addScaledVector(dir,3).addScaledVector(U,.5);
  /* stay on his side of walls, floors and bridges */
  {const d=cp.clone().sub(tgt),len=d.length();d.divideScalar(len);tpRay.set(tgt,d);tpRay.far=len;
    const h=tpRay.intersectObjects([groups.walls,groups.floors,fillG,skyG,CAVE.g].filter(Boolean),true).find(zenHit);
    if(h)cp.copy(tgt).addScaledVector(d,Math.max(.6,h.distance-.3));}
  const p0=camera.position.clone(),q0=camera.quaternion.clone();camera.position.copy(cp);camera.up.copy(U);camera.lookAt(tgt);const q1=camera.quaternion.clone();
  camera.position.lerpVectors(p0,cp,e);camera.quaternion.copy(q0).slerp(q1,e);
  /* wide screens: him on the left, the menu on the right (see .zenOn in the stylesheet) */
  const W=innerWidth,H=innerHeight;if(W>=900){camera.setViewOffset(W,H,W*.2*e,0,W,H);ZEN.off=true;}else if(ZEN.off){camera.clearViewOffset();ZEN.off=false;}}
