/* ---------- the monkey, Cool Ass Monkey (CAM for short): the player's own model, who wanders your home planet. Aim the
   crosshair at him and his name shows ----------
   His look is the user's clothed monkey (blender/monkey2: baggy trousers, a red bandana, hands in his pockets, bare feet),
   a third of the player's height. The model has no skeleton, so the walk is done in the vertex shader (MK_GLSL), a chain
   per leg: the foot turns about the ankle to stay flat, the lower leg bends at the knee (most while it swings through), the
   whole leg swings about the hip (left and right halves of the trousers, blended across the middle), and the body comes
   down while the legs are apart so the planted foot stays on the ground. On top, a hands-in-pockets strut: the hips roll
   over the planted foot, he leans a little into the walk, the shoulders twist against the legs, the head bobs on every
   step; standing still he looks about (uLook) and breathes. Normals turn with everything, so the light stays right.
   Model frame (three.js): 1 unit tall, feet at y = 0, facing +Z; hips about y .41, knees .21, ankles .06 */
var MONKEY={name:'Cool Ass Monkey',short:'CAM',g:new THREE.Group(),m:null,U:{uPh:{value:0},uAmp:{value:0},uLook:{value:0},uT:{value:0}},p:null,f:null,face:null,st:null,walk:true,t:4,h:.4,av:null,look:0,lookT:0};
MONKEY.g.visible=false;scene.add(MONKEY.g);
const MK_LEG=.41,MK_SWING=.32,MK_KNEE=.38,MK_PERIOD=.62;   /* hip height, hip swing and knee bend (radians at full pace), seconds per stride */
const MK_GLSL=`uniform float uPh,uAmp,uLook,uT;
void mkRX(inout vec3 p,inout vec3 n,vec3 c,float a){float s=sin(a),k=cos(a);vec3 d=p-c;p=c+vec3(d.x,d.y*k-d.z*s,d.y*s+d.z*k);n=vec3(n.x,n.y*k-n.z*s,n.y*s+n.z*k);}
void mkRY(inout vec3 p,inout vec3 n,vec3 c,float a){float s=sin(a),k=cos(a);vec3 d=p-c;p=c+vec3(d.x*k+d.z*s,d.y,-d.x*s+d.z*k);n=vec3(n.x*k+n.z*s,n.y,-n.x*s+n.z*k);}
void mkRZ(inout vec3 p,inout vec3 n,vec3 c,float a){float s=sin(a),k=cos(a);vec3 d=p-c;p=c+vec3(d.x*k-d.y*s,d.x*s+d.y*k,d.z);n=vec3(n.x*k-n.y*s,n.x*s+n.y*k,n.z);}
/* one leg at phase ph: th > 0 swings it forward; the knee bends most just after the toes leave the ground and is straight again
   before the heel comes down (cos(ph+.3) > 0); w = hip, knee, foot weights */
void mkLeg(inout vec3 p,inout vec3 n,float ph,vec3 w){float A=${MK_SWING.toFixed(3)}*uAmp,th=A*sin(ph),kn=${MK_KNEE.toFixed(3)}*uAmp*pow(max(0.,cos(ph+.3)),1.4);
  mkRX(p,n,vec3(0.,.06,-.03),(th-kn)*w.z);   /* the foot: undo the leg's turn so the sole stays flat */
  mkRX(p,n,vec3(0.,.21,0.),kn*w.y);          /* the knee: the lower leg folds back */
  mkRX(p,n,vec3(0.,${MK_LEG.toFixed(3)},0.),-th*w.x);   /* the hip */
  p.y+=.045*uAmp*pow(max(0.,cos(ph+.15)),2.)*w.x;}      /* and the swinging leg is lifted a little from the hip, so the foot clears the ground */
void mkDeform(inout vec3 p,inout vec3 n){float y=p.y,ph=uPh,a=uAmp;
  vec3 w=vec3(smoothstep(.46,.28,y),smoothstep(.27,.15,y),smoothstep(.075,.035,y));
  float up=smoothstep(.36,.58,y),sh=smoothstep(.5,.74,y),hd=smoothstep(.77,.85,y);
  /* the head first (its own pivot), then the shoulders, then the pelvis carrying the whole top */
  vec3 N=vec3(0.,.79,-.01);mkRY(p,n,N,uLook*hd);
  mkRX(p,n,N,(.075*(.5-.5*cos(2.*ph))*a+.025*sin(uT*.8)*(1.-a))*hd);
  mkRY(p,n,vec3(0.,.5,0.),.13*sin(ph)*a*sh);
  mkRX(p,n,vec3(0.,.42,0.),.07*a*up);
  mkRZ(p,n,vec3(0.,.38,0.),-.05*cos(ph)*a*up);
  p.x-=.012*cos(ph)*a*up;
  /* breathing, standing still */
  float br=.012*sin(uT*1.7)*(1.-a)*smoothstep(.45,.6,y)*smoothstep(.8,.7,y);p.x*=1.+br;p.z*=1.+br;
  /* the legs: a copy for each, mixed across the middle of the trousers */
  float wl=smoothstep(-.03,.03,y<.5?p.x:0.);vec3 pl=p,nl=n,pr=p,nr=n;mkLeg(pl,nl,ph,w);mkLeg(pr,nr,ph+3.14159,w);p=mix(pr,pl,wl);n=normalize(mix(nr,nl,wl));
  /* down while the legs are apart: the planted foot stays on the ground */
  p.y-=${MK_LEG.toFixed(3)}*(1.-cos(${MK_SWING.toFixed(3)}*a*sin(ph)));}`;
loadModel('monkey','monkey.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(!o.isMesh)return;
  o.geometry=floatGeo(o.geometry.clone());o.geometry.applyMatrix4(o.matrixWorld);o.geometry.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({map:o.material.map,roughness:.8,metalness:0,envMapIntensity:.35});
  mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,MONKEY.U);
    sh.vertexShader=MK_GLSL+'\n'+sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvec3 mkP=position;mkDeform(mkP,objectNormal);')
      .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=mkP;');};
  mat.customProgramCacheKey=()=>'monkeywalk2';
  const m=new THREE.Mesh(o.geometry,mat);m.castShadow=false;m.frustumCulled=false;MONKEY.g.add(m);MONKEY.m=m;});});
/* where he's allowed: your own planet (the first home, or New Home), out of the water and clear of walls */
function monkeyOk(d){try{return waterDist(d)>.35&&!(fpBlocked(d)>0);}catch(e){return waterDist(d)>.35;}}
function monkeyUpdate(dt){const M=MONKEY,g=M.g;
  const on=!!(M.m&&state&&(here()==='nhome'||M.co&&here()==='friend')/* only on New Home (the user's rule) */&&!flight);g.visible=on;if(!on)return;
  /* a third of the player's height, measured from the player's character */
  if(TOON.av&&M.av!==TOON.av.root){M.av=TOON.av.root;const b=new THREE.Box3().setFromObject(TOON.av.root),h=b.max.y-b.min.y;if(h>.3&&h<4)M.h=h/3;}
  if(M.st!==state||!M.p){M.st=state;M.p=drySpot(state,new V3(.3,1,.25));const[e1]=basisAt(M.p);M.f=e1.clone();M.face=e1.clone();M.t=3;M.walk=true;}
  if(!M.face)M.face=M.f.clone();
  /* half a metre tall, and nobody within 70 m: he rests */if(M.ran===state&&fp&&fp.p.distanceTo(M.p)*R>70&&camera.position.distanceTo(M.p.clone().multiplyScalar(R))>70)return;M.ran=state;
  /* wander: walk for a while, stop and look about, set off a new way; turn back at water and walls */
  M.t-=dt;if(M.t<=0){M.walk=!M.walk||Math.random()<.35;M.t=M.walk?3+Math.random()*5:1.5+Math.random()*2.5;
    if(M.walk)M.f.applyAxisAngle(M.p,(Math.random()-.5)*2.4);}
  if(M.walk&&Math.random()<dt*.6)M.f.applyAxisAngle(M.p,(Math.random()-.5)*.6);
  M.f.addScaledVector(M.p,-M.f.dot(M.p)).normalize();M.face.addScaledVector(M.p,-M.face.dot(M.p)).normalize();
  /* he turns toward where he's heading (no snapping round), slowing down for a sharp turn */
  const turn=Math.atan2(new V3().crossVectors(M.face,M.f).dot(M.p),M.face.dot(M.f)),tr=Math.sign(turn)*Math.min(Math.abs(turn),dt*3.2);M.face.applyAxisAngle(M.p,tr).normalize();
  const go=(M.walk?1:0)*Math.max(0,Math.cos(Math.min(Math.PI/2,Math.abs(turn)*1.3)));
  /* the walk cycle: ease in and out of walking; he moves as far as his feet push, so they don't slide */
  M.U.uAmp.value+=(go-M.U.uAmp.value)*Math.min(1,dt*4);const amp=M.U.uAmp.value;M.U.uPh.value+=dt*Math.PI*2/MK_PERIOD*Math.min(1,amp*1.6);M.U.uT.value+=dt;
  const sp=4*MK_LEG*Math.sin(MK_SWING*amp)*M.h/MK_PERIOD;
  if(sp>1e-4){const ax=new V3().crossVectors(M.p,M.face).normalize(),nx=M.p.clone().applyAxisAngle(ax,sp*dt/(R+groundH(M.p)));
    if(monkeyOk(nx))M.p.copy(nx).normalize();else{M.f.copy(M.face).applyAxisAngle(M.p,Math.PI*(.6+Math.random()*.6));M.t=Math.max(M.t,1.5);}}
  /* standing about, he looks this way and that */
  M.lookT-=dt;if(M.lookT<=0){M.lookT=1.2+Math.random()*2.4;M.look=amp<.3?(Math.random()-.5)*1.4:0;}M.U.uLook.value+=((amp<.3?M.look:0)-M.U.uLook.value)*Math.min(1,dt*3);
  const up=M.p,fw=M.face,rt=new V3().crossVectors(up,fw).normalize();
  g.position.copy(up).multiplyScalar(R+groundH(up));g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt,up,fw));g.scale.setScalar(M.h);}
/* close enough to talk to him: within 2.5 m of you, on foot */
function monkeyNear(){const M=MONKEY;if(!fp||fp.inRocket||!M.g.visible)return false;return M.g.position.distanceTo(fp.p.clone().multiplyScalar(R+fp.y))<2.5;}
