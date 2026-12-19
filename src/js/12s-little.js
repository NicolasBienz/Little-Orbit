/* ---------- Little: the player's own character model (blender/little), picked in Customize ----------
   A round-headed cartoon fellow in black with white gloves and red shoes, one hand up in a wave. The model is one piece
   with no skeleton, so he's animated in the vertex shader: his legs swing from the hips as he walks and his feet lift,
   his hanging arm swings, the raised hand waves while he stands, his legs go out in front when he sits and his head turns
   to where you look. His whole body bobs, leans into a swim and flips or spins on a double jump. Hats sit on his head
   (an invisible head the size of the classic one, scaled to his). Model frame (three.js): 1 tall, feet at 0, facing +Z;
   legs split at x = -.035 below the hips (y .42), hanging arm at x < -.17, raised arm at x > .14 */
const LITTLE={S:1.17};
/* his mesh is split at every texture seam with its own normals on each side, so the light jumped at the (jagged) seams:
   smooth normals over all vertices that share a position, seams or not */
function smoothSeamNormals(g){const P=g.attributes.position,I=g.index,n=P.count,key=new Map(),id=new Int32Array(n),acc=[];
  for(let i=0;i<n;i++){const k=Math.round(P.getX(i)*1e4)+','+Math.round(P.getY(i)*1e4)+','+Math.round(P.getZ(i)*1e4);let j=key.get(k);if(j==null){j=acc.length/3;key.set(k,j);acc.push(0,0,0);}id[i]=j;}
  const a=new V3(),b=new V3(),c=new V3(),ab=new V3(),ac=new V3(),tri=I?I.count/3:n/3;
  for(let t=0;t<tri;t++){const i0=I?I.getX(t*3):t*3,i1=I?I.getX(t*3+1):t*3+1,i2=I?I.getX(t*3+2):t*3+2;a.fromBufferAttribute(P,i0);b.fromBufferAttribute(P,i1);c.fromBufferAttribute(P,i2);
    ab.subVectors(b,a);ac.subVectors(c,a);ab.cross(ac);for(const i of[i0,i1,i2]){const j=id[i]*3;acc[j]+=ab.x;acc[j+1]+=ab.y;acc[j+2]+=ab.z;}}
  const N=new Float32Array(n*3);for(let i=0;i<n;i++){const j=id[i]*3;a.set(acc[j],acc[j+1],acc[j+2]).normalize();N[i*3]=a.x;N[i*3+1]=a.y;N[i*3+2]=a.z;}
  g.setAttribute('normal',new THREE.BufferAttribute(N,3));}
loadModel('little','little.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry.applyMatrix4(o.matrixWorld);smoothSeamNormals(o.geometry);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();}});
  TOON.tplLittle=sc;if(TOON.cfg.model==='little'&&TOON.av){TOON.av.root.removeFromParent();TOON.av=null;}if(TOON.inv){TOON.inv.root.removeFromParent();TOON.inv=null;}});
/* his strut, done on the vertices (uAmp = how much he's walking, uPh = step phase). Both legs run exactly the same
   motion half a step apart (lp), and his shoes move as solid pieces, so neither foot ever looks bigger than the other.
   Goofy rubber-hose legs: each swings from the hip, and while it swings through it bends up into a soft arc with the
   knee poking forward; the shins wobble and bow outward like noodles; toes flap up as the foot lands. Both arms are
   held out from his sides with loosely bent elbows that bounce on every step (the waving arm comes down for it), chest
   puffed out, leaning back a touch, chin up, the head swaying to his steps. Head centre (-.046,.8,-.077), radius .203.
   The hanging hand (x < -.16, above y .13) and the shoe below it are told apart by height, so each moves only with its own limb */
const LITTLE_GLSL=`{vec3 o=transformed,p=o;vLo=o;
  float s=sin(uPh),s2=sin(uPh*2.),walk=uAmp*(1.-uSit);
  vec3 hc=vec3(-.046,.8,-.077);float hm=smoothstep(.219,.21,length(o-hc));
  float la=smoothstep(-.155,-.18,o.x)*smoothstep(.62,.5,o.y)*smoothstep(.12,.145,o.y)*(1.-hm),xm=mix(.14,.05,smoothstep(.6,.64,o.y)),ra=smoothstep(xm,xm+.04,o.x)*(1.-hm)*smoothstep(.45,.52,o.y);
  /* which leg: split along the real gap between them (measured on the model): at the shoes it lies between x -.045 and
     -.011, so the blend stays inside that empty space and neither shoe is ever partly moved with the other leg; higher
     up, where the thighs touch, the split follows the seam between them */
  float sc=mix(-.028,-.035,smoothstep(.24,.36,o.y)),sw0=mix(.012,.02,smoothstep(.16,.36,o.y));
  float side=smoothstep(sc-sw0,sc+sw0,o.x)*2.-1.,leg=smoothstep(.44,.32,o.y)*(1.-hm)*(1.-la)*(1.-ra);
  float lp=uPh+3.14159*(1.-side)*.5,ls=sin(lp),lc=cos(lp);           /* this leg's own phase */
  float t=clamp((.42-o.y)/.3,0.,1.),bow=sin(3.14159*t),low=t*t*(3.-2.*t);  /* t: 0 at the hip, 1 at the ankle and all the shoe */
  float lift=max(0.,lc)*walk*leg;
  /* toes flap up as the foot comes down in front, and point down as it pushes off (the shoe turns as one piece about the ankle) */
  float fm=smoothstep(.14,.115,o.y)*leg,f=-.32*ls*walk*fm;float y=p.y-.11,z=p.z+.03;p.y=.11+y*cos(f)-z*sin(f);p.z=-.03+y*sin(f)+z*cos(f);
  /* swinging through: the foot comes up and the leg bends into an arc, knee forward */
  p.y+=lift*.085*low;p.z+=lift*.13*bow;
  /* rubber-hose wobble: the shins bow outward and jiggle side to side and back and forth */
  p.x+=walk*leg*bow*(side*.03+.045*sin(2.*lp+1.)+.015*sin(uT*13.+side*2.));p.z+=walk*leg*bow*.03*sin(3.*lp);
  /* long strides from the hip, or both legs out in front when sitting */
  float a=-.55*ls*walk*leg-1.45*uSit*leg;y=p.y-.42;z=p.z;p.y=.42+y*cos(a)-z*sin(a);p.z=y*sin(a)+z*cos(a);
  /* arms. The hanging one (his right, on the -x side) and the waving one (his left, +x), each about its shoulder */
  float bob=.1*s2;
  float th=-(.38+bob)*walk*la;float dx=p.x+.15,dy=p.y-.56;p.x=-.15+dx*cos(th)-dy*sin(th);p.y=.56+dx*sin(th)+dy*cos(th);
  float tr=(-2.1+.38+bob)*walk*ra+uWave*.32*sin(uT*7.)*ra;dx=p.x-.13;dy=p.y-.56;p.x=.13+dx*cos(tr)-dy*sin(tr);p.y=.56+dx*sin(tr)+dy*cos(tr);
  /* elbows loosely bent: the forearms come forward a little, and the arms swing gently against the legs */
  float fa=(la*smoothstep(.45,.35,o.y)+ra*smoothstep(.26,.4,o.x))*.35*walk;p.z+=fa*.12;
  float sw=(la-ra)*s*.22*walk;y=p.y-.56;z=p.z;p.y=.56+y*cos(sw)-z*sin(sw);p.z=y*sin(sw)+z*cos(sw);
  /* chest puffed out */
  p.z+=.035*walk*smoothstep(-.02,.06,o.z)*smoothstep(.44,.52,o.y)*smoothstep(.64,.55,o.y)*smoothstep(.17,.1,abs(o.x))*(1.-la)*(1.-ra)*(1.-hm);
  /* head: chin up, swaying to the steps, and turned to where you look */
  float hw=hm*smoothstep(.58,.64,o.y),h=uYaw*hw+.05*s*walk*hw,x=p.x;z=p.z;p.x=x*cos(h)+z*sin(h);p.z=-x*sin(h)+z*cos(h);
  float rl=.07*s*walk*hw;x=p.x;y=p.y-.62;p.x=x*cos(rl)-y*sin(rl);p.y=.62+x*sin(rl)+y*cos(rl);
  float pt=(-uPit*.45-.2*walk)*hw;y=p.y-.62;z=p.z;p.y=.62+y*cos(pt)-z*sin(pt);p.z=y*sin(pt)+z*cos(pt);
  /* the whole upper body leans back a touch: proud */
  float lb=-.13*walk*smoothstep(.38,.5,o.y);y=p.y-.42;z=p.z;p.y=.42+y*cos(lb)-z*sin(lb);p.z=y*sin(lb)+z*cos(lb);
  transformed=p;}`;
/* his skin: the texture comes in hundreds of small pieces with jagged, darker edges on black, and the pieces were painted
   in slightly different greys, so seams showed as blocky, pixelly patches all over his body. Every dark, uncoloured texel
   is drawn as one even skin black instead, except on the front of his head (eyes, mouth), so his face, white gloves,
   teeth and red shoes keep their texture exactly; the game's lighting does the shading */
const LITTLE_SKIN=`{vec3 dn=normalize(vLo-vec3(-.046,.8,-.077));float face=smoothstep(.235,.215,length(vLo-vec3(-.046,.8,-.077)))*smoothstep(.0,.25,dn.z);
  vec3 cc=diffuseColor.rgb;float lm=dot(cc,vec3(.2126,.7152,.0722)),sat=max(cc.r,max(cc.g,cc.b))-min(cc.r,min(cc.g,cc.b));
  float k=smoothstep(.16,.11,lm)*smoothstep(.07,.035,sat)*(1.-face);diffuseColor.rgb=mix(cc,vec3(.0215,.0205,.0235),k);}`;
function newLittle(C){const L=TOON.tplLittle;if(!L)return null;const S=LITTLE.S,T={little:1};
  const root=new THREE.Group(),mov=new THREE.Group(),hips=new THREE.Group(),body=new THREE.Group(),head=new THREE.Group();root.add(mov);mov.add(hips);hips.add(body);body.add(head);
  const U={uPh:{value:0},uAmp:{value:0},uT:{value:0},uWave:{value:1},uSit:{value:0},uYaw:{value:0},uPit:{value:0}};
  L.traverse(o=>{if(!o.isMesh)return;const m=new THREE.MeshStandardMaterial({map:o.material.map,roughness:.6,metalness:0,envMapIntensity:.3});
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader='uniform float uPh,uAmp,uT,uWave,uSit,uYaw,uPit;\nvarying vec3 vLo;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+LITTLE_GLSL);
      sh.fragmentShader='varying vec3 vLo;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+LITTLE_SKIN);};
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
  U.uPh.value=T.ph;U.uAmp.value=T.amp*(1-T.swim);U.uT.value=T.t;U.uWave.value=(1-T.amp)*(1-T.sit)*(1-T.swim);U.uSit.value=T.sit;U.uYaw.value=st.headYaw||0;U.uPit.value=st.headPitch||0;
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
    T.head.position.set(q[0]*S+off.x,q[1]*S+off.y,q[2]*S+off.z);T.head.userData.pos0=1;}}
