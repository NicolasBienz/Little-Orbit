/* ---------- the monkey, Cool Ass Monkey (CAM for short): the player's own model (blender/monkey), who wanders your home
   planet. Aim the crosshair at him and his name shows ----------
   A third of the player's height. The model has no skeleton, so the walk is done in the vertex shader: below the hips
   each leg swings forward and back about its hip (the left and right halves of the trousers, blended across the
   middle), the stepping foot lifts, the body sways side to side and bobs twice per stride, and the head nods.
   Model frame (three.js): 1 unit tall, feet at y = 0, facing +Z, hips at about y = .5 */
var MONKEY={name:'Cool Ass Monkey',short:'CAM',g:new THREE.Group(),m:null,U:{uPh:{value:0},uAmp:{value:0}},p:null,f:null,st:null,walk:true,t:4,h:.4,av:null};
MONKEY.g.visible=false;scene.add(MONKEY.g);
loadModel('monkey','monkey.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(!o.isMesh)return;
  o.geometry=floatGeo(o.geometry.clone());o.geometry.applyMatrix4(o.matrixWorld);o.geometry.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({map:o.material.map,roughness:.85,metalness:0,envMapIntensity:.25});
  mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,MONKEY.U);
    sh.vertexShader='uniform float uPh,uAmp;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      {float leg=smoothstep(.53,.36,transformed.y),side=smoothstep(-.035,.035,transformed.x)*2.-1.;
       /* each leg swings about its hip: right forward while the left goes back */
       float a=-side*sin(uPh)*.42*uAmp*leg,yy=transformed.y-.5,zz=transformed.z;
       transformed.y=.5+yy*cos(a)-zz*sin(a);transformed.z=yy*sin(a)+zz*cos(a);
       /* the foot swinging forward lifts off the ground */
       transformed.y+=max(0.,side*cos(uPh))*.06*uAmp*smoothstep(.25,0.,transformed.y);
       /* above the hips: sway over the standing leg, a little twist, and a nod of the head */
       float up=smoothstep(.45,.62,transformed.y);transformed.x+=up*sin(uPh)*.02*uAmp;
       float tw=up*sin(uPh)*.08*uAmp,tx=transformed.x,tz=transformed.z;transformed.x=tx*cos(tw)+tz*sin(tw);transformed.z=-tx*sin(tw)+tz*cos(tw);
       float hd=smoothstep(.78,.86,transformed.y);transformed.z+=hd*(transformed.y-.8)*sin(uPh*2.)*.12*uAmp;}`);};
  mat.customProgramCacheKey=()=>'monkeywalk';
  const m=new THREE.Mesh(o.geometry,mat);m.castShadow=false;MONKEY.g.add(m);MONKEY.m=m;});});
/* where he's allowed: your own planet (the first home, or New Home), out of the water and clear of walls */
function monkeyOk(d){try{return waterDist(d)>.35&&!(fpBlocked(d)>0);}catch(e){return waterDist(d)>.35;}}
function monkeyUpdate(dt){const M=MONKEY,g=M.g;
  const on=!!(M.m&&state&&(here()==='home'||here()==='nhome')&&!flight);g.visible=on;if(!on)return;
  /* a third of the player's height, measured from the player's character */
  if(TOON.av&&M.av!==TOON.av.root){M.av=TOON.av.root;const b=new THREE.Box3().setFromObject(TOON.av.root),h=b.max.y-b.min.y;if(h>.3&&h<4)M.h=h/3;}
  if(M.st!==state||!M.p){M.st=state;M.p=drySpot(state,new V3(.3,1,.25));const[e1]=basisAt(M.p);M.f=e1.clone();M.t=3;M.walk=true;}
  /* wander: walk for a while, stop and look about, set off a new way; turn back at water and walls */
  M.t-=dt;if(M.t<=0){M.walk=!M.walk||Math.random()<.35;M.t=M.walk?3+Math.random()*5:1.5+Math.random()*2.5;
    if(M.walk)M.f.applyAxisAngle(M.p,(Math.random()-.5)*2.4);}
  if(M.walk&&Math.random()<dt*.6)M.f.applyAxisAngle(M.p,(Math.random()-.5)*.6);
  const sp=M.walk?.55*M.h/.4:0;
  if(sp>0){const ax=new V3().crossVectors(M.p,M.f).normalize(),nx=M.p.clone().applyAxisAngle(ax,sp*dt/(R+groundH(M.p)));
    if(monkeyOk(nx))M.p.copy(nx).normalize();else M.f.applyAxisAngle(M.p,Math.PI*(.6+Math.random()*.6));}
  M.f.addScaledVector(M.p,-M.f.dot(M.p)).normalize();
  /* the walk cycle: one stride per .55 s at full pace; ease in and out of walking */
  M.U.uAmp.value+=((M.walk?1:0)-M.U.uAmp.value)*Math.min(1,dt*5);M.U.uPh.value+=dt*Math.PI*2/.55*M.U.uAmp.value;
  const up=M.p,fw=M.f,rt=new V3().crossVectors(up,fw).normalize(),bob=Math.abs(Math.cos(M.U.uPh.value))*.025*M.U.uAmp.value*M.h;
  g.position.copy(up).multiplyScalar(R+groundH(up)+bob);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt,up,fw));g.scale.setScalar(M.h);}
/* close enough to talk to him: within 2.5 m of you, on foot */
function monkeyNear(){const M=MONKEY;if(!fp||fp.inRocket||!M.g.visible)return false;return M.g.position.distanceTo(fp.p.clone().multiplyScalar(R+fp.y))<2.5;}
