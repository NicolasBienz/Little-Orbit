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
/* his strut, done on the vertices (uAmp = how much he's walking, uPh = step phase): long, springy strides with the knees
   flexing and the shins wobbling side to side like rubber hoses, both arms held out from his sides with loosely bent
   elbows that bounce on every step (the waving arm comes down for it), chest puffed out, leaning back a touch, chin up,
   the head swaying to his steps, and his cheeks puffing in and out as he whistles. Head centre (-.046,.8,-.077), radius .203 */
const LITTLE_GLSL=`{vec3 o=transformed,p=o;vLo=o;vFace=smoothstep(.238,.218,length(o-vec3(-.046,.8,-.077)))*step(.6,o.y);
  float s=sin(uPh),c=cos(uPh),s2=sin(uPh*2.),walk=uAmp*(1.-uSit);
  vec3 hc=vec3(-.046,.8,-.077);float hm=smoothstep(.219,.21,length(o-hc));
  float side=smoothstep(-.06,-.01,o.x)*2.-1.,leg=smoothstep(.43,.30,o.y)*(1.-hm),shin=smoothstep(.25,.15,o.y)*leg;
  /* knees: bend as the leg swings through, straighten as it kicks out in front; a little spring on every step */
  float kb=(.8*max(0.,side*c)+.1*sin(uPh*2.+1.))*walk*shin;float y=p.y-.2,z=p.z;p.y=.2+y*cos(kb)-z*sin(kb);p.z=y*sin(kb)+z*cos(kb);
  /* rubber-hose wobble of the shins, side to side */
  p.x+=(sin(uPh*2.+side*1.3)*.022+side*.01*s2)*walk*leg*clamp((.42-o.y)/.42,0.,1.);
  /* long strides from the hip, or both legs out in front when sitting */
  float a=-side*s*.62*walk*leg-1.45*uSit*leg;y=p.y-.42;z=p.z;p.y=.42+y*cos(a)-z*sin(a);p.z=y*sin(a)+z*cos(a);
  p.y+=max(0.,side*c)*.05*walk*smoothstep(.2,0.,o.y);
  /* arms. The hanging one (his right, on the -x side) and the waving one (his left, +x), each about its shoulder */
  float la=smoothstep(-.15,-.21,o.x)*smoothstep(.62,.5,o.y)*(1.-hm),xm=mix(.14,.05,smoothstep(.6,.64,o.y)),ra=smoothstep(xm,xm+.04,o.x)*(1.-hm)*smoothstep(.45,.52,o.y);
  float bob=.1*s2;
  float th=-(.38+bob)*walk*la;float dx=p.x+.15,dy=p.y-.56;p.x=-.15+dx*cos(th)-dy*sin(th);p.y=.56+dx*sin(th)+dy*cos(th);
  float tr=(-2.1+.38+bob)*walk*ra+uWave*.32*sin(uT*7.)*ra;dx=p.x-.13;dy=p.y-.56;p.x=.13+dx*cos(tr)-dy*sin(tr);p.y=.56+dx*sin(tr)+dy*cos(tr);
  /* elbows loosely bent: the forearms come forward a little, and the arms swing gently against the legs */
  float fa=(la*smoothstep(.45,.35,o.y)+ra*smoothstep(.26,.4,o.x))*.35*walk;p.z+=fa*.12;
  float sw=(la-ra)*s*.22*walk;y=p.y-.56;z=p.z;p.y=.56+y*cos(sw)-z*sin(sw);p.z=y*sin(sw)+z*cos(sw);
  /* chest puffed out */
  p.z+=.035*walk*smoothstep(-.02,.06,o.z)*smoothstep(.44,.52,o.y)*smoothstep(.64,.55,o.y)*smoothstep(.17,.1,abs(o.x))*(1.-la)*(1.-ra)*(1.-hm);
  /* cheeks puff as he whistles */
  vec3 dn=normalize(o-hc);float ck=hm*smoothstep(.45,.75,dn.z)*exp(-pow((dn.y+.3)/.17,2.))*smoothstep(.05,.22,abs(dn.x-.08));
  p+=dn*ck*uWhis*(.01+.008*sin(uT*9.));
  /* head: chin up, swaying to the steps, and turned to where you look */
  float hw=hm*smoothstep(.58,.64,o.y),h=uYaw*hw+.05*s*walk*hw,x=p.x;z=p.z;p.x=x*cos(h)+z*sin(h);p.z=-x*sin(h)+z*cos(h);
  float rl=.07*s*walk*hw;x=p.x;y=p.y-.62;p.x=x*cos(rl)-y*sin(rl);p.y=.62+x*sin(rl)+y*cos(rl);
  float pt=(-uPit*.45-.2*walk)*hw;y=p.y-.62;z=p.z;p.y=.62+y*cos(pt)-z*sin(pt);p.z=y*sin(pt)+z*cos(pt);
  /* the whole upper body leans back a touch: proud */
  float lb=-.13*walk*smoothstep(.38,.5,o.y);y=p.y-.42;z=p.z;p.y=.42+y*cos(lb)-z*sin(lb);p.z=y*sin(lb)+z*cos(lb);
  transformed=p;}`;
/* his face while he whistles: the grin (the bright texels on the lower front of his head) is painted over with the
   head's black, and puckered lips, a small cream ring, sit a little off to one side, pulsing as he whistles */
const LITTLE_FRAG=`if(uWhis>.001){vec3 dn=normalize(vLo-vec3(-.046,.8,-.077));float hd=smoothstep(.95,1.,vFace),ff=smoothstep(.35,.6,dn.z)*hd;
  float mz=smoothstep(.05,.2,dn.z)*hd*smoothstep(LIP_TOP+.04,LIP_TOP-.04,dn.y),lum=dot(diffuseColor.rgb,vec3(.3,.59,.11));
  if(uDbg>.5){diffuseColor.rgb=vec3(hd,step(abs(dn.x-LIP_X),.02),step(abs(dn.y-LIP_Y),.02));}else{
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.033,.031,.037),mz*uWhis);
  vec2 q=(dn.xy-vec2(LIP_X,LIP_Y))*vec2(1.,.85);float r=length(q),R=.1+.016*sin(uT*9.);
  float ring=smoothstep(R+.035,R+.02,r)*smoothstep(R-.025,R-.01,r);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.78,.64),ring*ff*uWhis);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.03,.04),smoothstep(R-.01,R-.025,r)*ff*uWhis);}}`;
const LIP={TOP:.03,X:0,Y:-.4};
function newLittle(C){const L=TOON.tplLittle;if(!L)return null;const S=LITTLE.S,T={little:1};
  const root=new THREE.Group(),mov=new THREE.Group(),hips=new THREE.Group(),body=new THREE.Group(),head=new THREE.Group();root.add(mov);mov.add(hips);hips.add(body);body.add(head);
  const U={uPh:{value:0},uAmp:{value:0},uT:{value:0},uWave:{value:1},uSit:{value:0},uYaw:{value:0},uPit:{value:0},uWhis:{value:0},uDbg:{value:0}};
  L.traverse(o=>{if(!o.isMesh)return;const m=new THREE.MeshStandardMaterial({map:o.material.map,roughness:.6,metalness:0,envMapIntensity:.3});
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader='uniform float uPh,uAmp,uT,uWave,uSit,uYaw,uPit,uWhis;\nvarying vec3 vLo;varying float vFace;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+LITTLE_GLSL);
      sh.fragmentShader='uniform float uWhis,uT,uDbg;\nvarying vec3 vLo;varying float vFace;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+LITTLE_FRAG.replace(/LIP_TOP/g,'('+LIP.TOP.toFixed(3)+')').replace(/LIP_X/g,'('+LIP.X.toFixed(3)+')').replace(/LIP_Y/g,'('+LIP.Y.toFixed(3)+')'));};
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
  T.amp+=((sp>.05?Math.min(1,sp/3+.35):0)-T.amp)*Math.min(1,dt*8);T.ph+=dt*(1.8+sp*1.9)*(sp>.05?1:0);
  T.sit+=((st.sit?1:0)-T.sit)*Math.min(1,dt*10);T.swim+=((st.swim?1:0)-T.swim)*Math.min(1,dt*4);
  const walk=T.amp*(1-T.sit)*(1-T.swim),s=Math.sin(T.ph),c=Math.cos(T.ph);
  T.wh=(T.wh||0)+((walk>.3&&!st.air?1:0)-(T.wh||0))*Math.min(1,dt*(walk>.3?4:2.5));
  U.uPh.value=T.ph;U.uAmp.value=T.amp*(1-T.swim);U.uT.value=T.t;U.uWave.value=(1-T.amp)*(1-T.sit)*(1-T.swim);U.uSit.value=T.sit;U.uYaw.value=st.headYaw||0;U.uPit.value=st.headPitch||0;U.uWhis.value=T.wh;
  /* the whole body: a springy bounce on each step (highest as the legs pass), his weight shifting side to side,
     leaning into a swim, and turning about his middle for a double jump */
  const mid=.5*S,flip=st.roll!=null?st.roll:st.flip;T.mov.position.set(Math.sin(T.ph)*.015*S*walk,mid+(Math.pow(Math.abs(c),1.5)*.065+.01)*S*walk,0);
  T.mov.rotation.set(-T.swim*1.1,0,-s*.07*walk);if(flip!=null){const k=Math.min(1,Math.max(0,flip))*Math.PI*2;if(TOON.cfg.dj==='spin')T.mov.rotation.y=k;else T.mov.rotation.x-=k;}
  T.mov.children.forEach(o=>{if(o.isMesh)o.position.y=-mid;});T.hips.position.y=-mid;
  /* the hat follows his head the way the shader moves it: yaw, sway, chin up, and the lean back from the hips */
  {const W=walk*(1-T.sit),h=(st.headYaw||0)+.05*s*W,rl=.07*s*W,pt=-(st.headPitch||0)*.45-.2*W,lb=-.13*W,cen=[0,.81];
    const rx=(q,ang,cy,cz)=>{const y=q[1]-cy,z=q[2]-cz;return[q[0],cy+y*Math.cos(ang)-z*Math.sin(ang),cz+y*Math.sin(ang)+z*Math.cos(ang)];};
    let q=[-.046,.8,-.077];q=[q[0],.62+(q[1]-.62)*Math.cos(rl),q[2]];q=rx(q,pt,.62,0);q=rx(q,lb,.42,0);
    T.head.rotation.set(pt+lb,h,rl,'YXZ');const off=new V3(0,-.27*T.head.scale.y,0).applyEuler(T.head.rotation);
    T.head.position.set(q[0]*S+off.x,q[1]*S+off.y,q[2]*S+off.z);T.head.userData.pos0=1;}
  littleNotes(T,dt);}
/* ♪ notes drifting up off his puckered lips while he struts (only for you, and only when he's on screen) */
const LNOTES=[];let lNoteT=0;
function littleNotes(T,dt){for(let i=LNOTES.length-1;i>=0;i--){const N=LNOTES[i];N.t+=dt;N.s.position.addScaledVector(N.up,dt*.4).addScaledVector(N.side,dt*.1*Math.sin(N.t*5));N.s.material.opacity=Math.max(0,1-N.t/1.4);
    if(N.t>1.4){N.s.removeFromParent();N.s.material.dispose();LNOTES.splice(i,1);}}
  if(T!==TOON.av||(T.wh||0)<.6||typeof AT_NOTE_TEX==='undefined')return;let v=T.root;while(v){if(!v.visible)return;v=v.parent;}if(fp&&!fp.tp)return;
  lNoteT-=dt;if(lNoteT>0)return;lNoteT=.55+Math.random()*.35;
  const S=LITTLE.S,hc=new V3(-.046,.8,-.077),dn=new V3(LIP.X,LIP.Y,Math.sqrt(1-LIP.X*LIP.X-LIP.Y*LIP.Y)),m=hc.addScaledVector(dn,.22).multiplyScalar(S);m.y-=.5*S;
  const w=T.mov.localToWorld(m),up=w.clone().normalize(),side=new V3().randomDirection();side.addScaledVector(up,-side.dot(up)).normalize();
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:AT_NOTE_TEX,transparent:true,depthWrite:false}));sp.position.copy(w).addScaledVector(up,.06);sp.scale.setScalar(.16);scene.add(sp);LNOTES.push({s:sp,t:0,up,side});}
