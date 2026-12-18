/* ---------- Little: the player's own character model (blender/little), picked in Customize ----------
   A round-headed cartoon fellow in black with white gloves and red shoes, one hand up in a wave. The model is one piece
   with no skeleton, so he's animated in the vertex shader: his legs swing from the hips as he walks and his feet lift,
   his hanging arm swings, the raised hand waves while he stands, his legs go out in front when he sits and his head turns
   to where you look. His whole body bobs, leans into a swim and flips or spins on a double jump. Hats sit on his head
   (an invisible head the size of the classic one, scaled to his). Model frame (three.js): 1 tall, feet at 0, facing +Z;
   legs split at x = -.035 below the hips (y .42), hanging arm at x < -.17, raised arm at x > .14 */
const LITTLE={S:1.17};
loadModel('little','little.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();}});
  TOON.tplLittle=sc;if(TOON.cfg.model==='little'&&TOON.av){TOON.av.root.removeFromParent();TOON.av=null;}if(TOON.inv){TOON.inv.root.removeFromParent();TOON.inv=null;}});
const LITTLE_GLSL=`{vec3 o=transformed,p=o;
  float side=smoothstep(-.06,-.01,o.x)*2.-1.,leg=smoothstep(.43,.30,o.y);
  /* legs: swing about the hip (walking), or out in front (sitting) */
  float a=-side*sin(uPh)*.5*uAmp*leg-1.45*uSit*leg,y=p.y-.42,z=p.z;p.y=.42+y*cos(a)-z*sin(a);p.z=y*sin(a)+z*cos(a);
  p.y+=max(0.,side*cos(uPh))*.05*uAmp*smoothstep(.2,0.,o.y)*(1.-uSit);
  /* the hanging arm swings opposite the leg on its side */
  float la=smoothstep(-.15,-.21,o.x)*smoothstep(.62,.5,o.y),b=sin(uPh)*.45*uAmp*la;y=p.y-.55;z=p.z;p.y=.55+y*cos(b)-z*sin(b);p.z=y*sin(b)+z*cos(b);
  /* the raised hand waves (side to side about the shoulder) */
  float ra=smoothstep(.14,.2,o.x)*(1.-smoothstep(.6,.64,o.y)*(1.-smoothstep(.19,.23,o.x)));float c=uWave*.32*sin(uT*7.)*ra,dx=p.x-.13,dy=p.y-.55;p.x=.13+dx*cos(c)-dy*sin(c);p.y=.55+dx*sin(c)+dy*cos(c);
  /* head: turns and tips towards where you look (sitting) */
  float hw=smoothstep(.58,.66,o.y)*(1.-ra),h=uYaw*hw,x=p.x;z=p.z;p.x=x*cos(h)+z*sin(h);p.z=-x*sin(h)+z*cos(h);
  float pt=-uPit*.45*hw;y=p.y-.62;z=p.z;p.y=.62+y*cos(pt)-z*sin(pt);p.z=y*sin(pt)+z*cos(pt);
  transformed=p;}`;
function newLittle(C){const L=TOON.tplLittle;if(!L)return null;const S=LITTLE.S,T={little:1};
  const root=new THREE.Group(),mov=new THREE.Group(),hips=new THREE.Group(),body=new THREE.Group(),head=new THREE.Group();root.add(mov);mov.add(hips);hips.add(body);body.add(head);
  const U={uPh:{value:0},uAmp:{value:0},uT:{value:0},uWave:{value:1},uSit:{value:0},uYaw:{value:0},uPit:{value:0}};
  L.traverse(o=>{if(!o.isMesh)return;const m=new THREE.MeshStandardMaterial({map:o.material.map,roughness:.6,metalness:0,envMapIntensity:.3});
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader='uniform float uPh,uAmp,uT,uWave,uSit,uYaw,uPit;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+LITTLE_GLSL);};
    m.customProgramCacheKey=()=>'little';const k=new THREE.Mesh(o.geometry,m);k.scale.setScalar(S);k.castShadow=true;mov.add(k);});
  /* a head the size of the classic one, where his is, for hats: his head is .2 across, its middle .81 up */
  const hk=.2*S/.29;head.scale.setScalar(hk);head.position.y=.81*S-.27*hk;
  dressToon(body,head,{...C,top:'none'});
  /* hands (for anything that reaches for them) and stand-in arms, hidden: his are part of the model */
  const gl=[[.27,.72],[-.3,.3]].map(([x,y])=>{const g=new THREE.Group();g.position.set(x*S,y*S,.04);root.add(g);return g;}),sh=[0,1].map(()=>new THREE.Group());
  const arms=[makeHose(.026,'#111'),makeHose(.026,'#111')],legs=[makeHose(.03,'#111'),makeHose(.03,'#111')];[...arms,...legs].forEach(h=>{h.visible=false;root.add(h);});
  root.traverse(o=>{o.frustumCulled=false;});
  Object.assign(T,{root,mov,hips,body,head,U,eyes:[],smile:new THREE.Group(),oh:new THREE.Group(),gl,sh,arms,legs,t:0,ph:0,amp:0,sit:0,swim:0,blink:0,nextBlink:2,look:new THREE.Vector2(),lookT:new THREE.Vector2(),nextLook:1.5,air:0,land:0,sq:1,sqv:0});
  return T;}
function littleAnim(T,dt,st){const S=LITTLE.S,U=T.U,sp=st.swim?0:(st.speed||0);T.t+=dt;
  T.amp+=((sp>.05?Math.min(1,sp/3+.35):0)-T.amp)*Math.min(1,dt*8);T.ph+=dt*(2.2+sp*2.4)*(sp>.05?1:0);
  T.sit+=((st.sit?1:0)-T.sit)*Math.min(1,dt*10);T.swim+=((st.swim?1:0)-T.swim)*Math.min(1,dt*4);
  U.uPh.value=T.ph;U.uAmp.value=T.amp*(1-T.sit);U.uT.value=T.t;U.uWave.value=(1-T.amp)*(1-T.sit)*(1-T.swim);U.uSit.value=T.sit;U.uYaw.value=st.headYaw||0;U.uPit.value=st.headPitch||0;
  T.head.rotation.y=st.headYaw||0;
  /* the whole body: bob with each step, lean into a swim, and turn about his middle for a double jump */
  const mid=.5*S,flip=st.roll!=null?st.roll:st.flip;T.mov.position.set(0,mid+Math.abs(Math.sin(T.ph))*.035*S*T.amp,0);
  T.mov.rotation.set(-T.swim*1.1,0,0);if(flip!=null){const k=Math.min(1,Math.max(0,flip))*Math.PI*2;if(TOON.cfg.dj==='spin')T.mov.rotation.y=k;else T.mov.rotation.x-=k;}
  T.mov.children.forEach(c=>{if(c.isMesh)c.position.y=-mid;});T.hips.position.y=-mid;}
