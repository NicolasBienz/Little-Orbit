/* ---------- the opening film: the first Play, after you've picked your profession (13j) ----------
   Two narrators you never see talk over it: Bers in blue, Yuni in green (OP_COL; their words are the user's, OP_SAY). introUpdate (12) calls openingUpdate
   each frame while a first landing plays. The acts, by I.op.act:
     fly   the rocket cruises, and when Bers gets to Little the camera goes in to him, his head in the window's bubble; what Bers tells is seen in a thought
           bubble over his head: his parents (Little's own model, taller: a wig, a moustache), the house in Cartoonia, the rocket to space camp
     rock  the asteroid (images ast_c, ast_n and models/asteroid.glb, made by blender/asteroid) comes, and they hit
     fall  down into the sea
     sea   it floats; the last line; then Little climbs out by himself (openingOut → startClimbOut with `wet`, 12s6). No menu here (the user's rule)
   The thought bubble is a scene of its own, drawn flat over the finished picture (opPass, after riPass). Skip or Esc: endIntro, straight into the game */
const OP_COL={Bers:'#79bdff',Yuni:'#86ee8f'};
/* who, what, seconds */
const OP_FLY=[['Bers','In a galaxy far far away...',3.4],['Yuni','We can’t use that.',2.3],['Bers','Ok, let me think. There was a planet called Krypton?',4.1],['Yuni','...',2.0],
  ['Bers','Alright alright, I got a better one now.',3.2],['Bers','Little was a happy kid, living with his parents in Cartoonia.',4.9],['Bers','His parents, not so happy.',4.0],['Bers','They decided to send Little to space camp.',4.9]];
const OP_CAMP=['Bers','In this camp, all kinds of crazy things would happen.',4.3];
const OP_FALL=[[1.5,['Bers','That wasn’t supposed to happen.',2.7]],[4.4,['Yuni','Aren’t you supposed to control the future?',3.0]]];
const OP_END=['Bers','JUST PEOPLE. I CAN’T CONTROL THE WEATHER!',3.7];
const OP_AR=3.1,OP_S=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);},OP_BACK=x=>{x=Math.max(0,Math.min(1,x))-1;return 1+2.7*x*x*x+1.7*x*x;};
function opSnd(n,o){try{sample(n,o);}catch(e){}}
/* ---- the words ---- */
function opSay(L){const I=intro,el=$('introCap'),O=I.op;O.line=L?{ch:[...L[1]],n:-1,t:0,loud:L[1]===OP_END[1]}:null;el.className=L?'say'+(O.line.loud?' loud':''):'';el.textContent='';if(!L)return;
  el.style.setProperty('--c',OP_COL[L[0]]);const b=document.createElement('b'),s=document.createElement('span'),r=document.createElement('i');b.textContent=L[0];s.textContent='';r.textContent=L[1];el.append(b,s,r);O.line.s=s;O.line.r=r;
  if(L[1]!=='...')try{magVoice(L[0]==='Bers'?'bers':'yuni',Math.min(2.6,L[1].length*.042));}catch(e){}}
function opWords(dt){const Q=intro.op.line;if(!Q)return;Q.t+=dt;const n=Math.min(Q.ch.length,Math.floor(Q.t*(Q.ch.length<4?2.2:Q.loud?30:40)));if(n===Q.n)return;Q.n=n;
  Q.s.textContent=Q.ch.slice(0,n).join('');Q.r.textContent=Q.ch.slice(n).join('');}
/* ---- the asteroid ---- */
let OP_AST=null;
loadModel('asteroid','asteroid.json',sc=>{sc.updateMatrixWorld(true);OP_AST={};sc.traverse(o=>{if(!o.isMesh)return;const g=floatGeo(o.geometry.clone());g.applyMatrix4(o.matrixWorld);g.computeVertexNormals();OP_AST[/Chunk/.test(o.name)||/Chunk/.test(o.parent&&o.parent.name)?'chunk':'big']=g;});});
function opRockMat(){if(OP_AST.mat)return OP_AST.mat;const L=(n,c)=>{const t=new THREE.Texture();ASSET.when(n,u=>{const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true;};im.src=u;});t.wrapS=THREE.RepeatWrapping;t.anisotropy=renderer.capabilities.getMaxAnisotropy();if(c)t.colorSpace=THREE.SRGBColorSpace;return t;};
  const m=new THREE.MeshStandardMaterial({map:L('ast_c',1),normalMap:L('ast_n'),normalMapType:THREE.ObjectSpaceNormalMap,roughness:.92,metalness:.04,envMapIntensity:.5});
  /* close up the pictures run out of detail: pits, grit and specks are added from noise worked out on the spot, finer and finer
     (4 sizes, each fading out before it would shimmer), and a cool light round its edge stands it off the black of space */
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRk,vRn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRk=position;vRn=normalMatrix*normal;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vRk,vRn;float rkA=1.;
vec3 rkH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
/* value noise with its slope */
vec4 rkN(vec3 p){vec3 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.);float a=rkH(i).x,b=rkH(i+vec3(1,0,0)).x,c=rkH(i+vec3(0,1,0)).x,e=rkH(i+vec3(1,1,0)).x,g=rkH(i+vec3(0,0,1)).x,h=rkH(i+vec3(1,0,1)).x,k=rkH(i+vec3(0,1,1)).x,l=rkH(i+vec3(1,1,1)).x;
  float x0=a,x1=b-a,x2=c-a,x3=g-a,x4=a-b-c+e,x5=a-c-g+k,x6=a-b-g+h,x7=-a+b+c-e+g-h-k+l;
  return vec4(d*vec3(x1+x4*u.y+x6*u.z+x7*u.y*u.z,x2+x5*u.z+x4*u.x+x7*u.z*u.x,x3+x6*u.x+x5*u.y+x7*u.x*u.y),x0+x1*u.x+x2*u.y+x3*u.z+x4*u.x*u.y+x5*u.y*u.z+x6*u.z*u.x+x7*u.x*u.y*u.z);}
/* little round pits: slope of the bowl, how deep */
vec4 rkP(vec3 p){vec3 i=floor(p),f=p-i;vec4 r=vec4(0.);for(int q=0;q<8;q++){vec3 o=vec3(q&1,(q>>1)&1,(q>>2)&1);o=mix(o-1.,o,step(.5,f));vec3 h=rkH(i+o),d=f-o-(.3+.4*h);float R=.16+.28*h.z*h.z,l=length(d)/R;if(l<1.)r+=vec4(d/R*2.*(1.-smoothstep(.75,1.,l)),1.-l*l)*step(.45,h.y);}return r;}`)
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float fw=length(fwidth(vRk));vec3 sl=vec3(0.);float al=0.;
 float k1=1.-smoothstep(.25,.8,fw*14.),k2=1.-smoothstep(.25,.8,fw*34.),k3=1.-smoothstep(.25,.8,fw*85.),k4=1.-smoothstep(.25,.8,fw*200.);
 if(k1>0.){vec4 a=rkN(vRk*14.),c=rkP(vRk*9.);sl+=(a.xyz*.34-c.xyz*.55)*k1;al+=((a.w-.5)*.35-c.w*.30)*k1;}
 if(k2>0.){vec4 a=rkN(vRk*34.),c=rkP(vRk*24.);sl+=(a.xyz*.34-c.xyz*.45)*k2;al+=((a.w-.5)*.35-c.w*.25)*k2;}
 if(k3>0.){vec4 a=rkN(vRk*85.);sl+=a.xyz*.36*k3;al+=(a.w-.5)*.45*k3;}
 if(k4>0.){vec4 a=rkN(vRk*200.);sl+=a.xyz*.30*k4;al+=(a.w-.5)*.35*k4;}
 rkA=clamp(1.+al,.35,1.6);normal=normalize(normal-mat3(viewMatrix)*normalize(mat3(uRkM)*sl+1e-5)*length(sl)*.62);}`)
     .replace('varying vec3 vRk,vRn;','uniform mat4 uRkM;\nvarying vec3 vRk,vRn;')
     .replace('#include <opaque_fragment>','{float q=1.-saturate(dot(normalize(vRn),normalize(vViewPosition)));outgoingLight*=rkA;outgoingLight+=diffuseColor.rgb*rkA*vec3(.55,.75,1.25)*(.05+1.3*q*q*q);}\n#include <opaque_fragment>');
    sh.uniforms.uRkM={value:new THREE.Matrix4()};m.userData.sh=sh;};
  m.customProgramCacheKey=()=>'opRock';return OP_AST.mat=m;}
function opRock(kind,r){const m=new THREE.Mesh(OP_AST?OP_AST[kind]||OP_AST.big:new THREE.IcosahedronGeometry(1,2),OP_AST?opRockMat():rockMat);m.scale.setScalar(r);m.frustumCulled=false;
  if(OP_AST){m.onBeforeRender=()=>{const sh=m.material.userData.sh;if(sh){sh.uniforms.uRkM.value.copy(m.matrixWorld);m.material.uniformsNeedUpdate=true;}};
    /* its ink line */const k=new THREE.MeshBasicMaterial({color:0x0b0910,side:THREE.BackSide}),w=.030/Math.sqrt(r);k.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(position)*'+w.toFixed(4)+';');};k.customProgramCacheKey=()=>'opInk'+w.toFixed(4);const l=new THREE.Mesh(m.geometry,k);l.frustumCulled=false;l.userData.noShadow=1;m.add(l);}
  return m;}
/* cartoon smoke and bangs: inked lumps, lit from one side, that swell and then shrink away. Same call as puff (12); kind 1 = a jagged BANG star */
const OP_PF=[];function opPfTex(kind){return OP_PF[kind]||(OP_PF[kind]=opCanvas(256,256,x=>{x.translate(128,128);x.lineJoin='round';
  if(kind===3){const st=(n,a,b,o)=>{x.beginPath();for(let i=0;i<n*2;i++){const t=i/n*Math.PI+o,r=i%2?b*(1+.12*Math.sin(i*5)):a*(1+.16*Math.sin(i*3.7));x.lineTo(Math.cos(t)*r,Math.sin(t)*r);}x.closePath();};st(13,104,64,0);x.fillStyle='#ffb02e';x.fill();x.lineWidth=9;x.strokeStyle=OP_INK;x.stroke();st(13,78,50,.1);x.fillStyle='#ffe678';x.fill();st(11,50,32,.2);x.fillStyle='#ffffff';x.fill();return;}
  const L=[];const n=6+kind;for(let i=0;i<n;i++){const a=i/n*6.283+kind;L.push([Math.cos(a)*(56+6*Math.sin(i*4+kind)),Math.sin(a)*(56+6*Math.sin(i*4+kind)),44+9*Math.sin(i*2.6+kind*2)]);}L.push([0,0,70]);
  const P=(g,dx=0,dy=0)=>{x.beginPath();for(const[a,b,r]of L){x.moveTo(a+dx+r+g,b+dy);x.arc(a+dx,b+dy,Math.max(1,r+g),0,7);}};P(8);x.fillStyle=OP_INK;x.fill();P(0);x.fillStyle='#b4a8a8';x.fill();x.save();P(0);x.clip();P(-7,-9,-12);x.fillStyle='#ffffff';x.fill();x.restore();
  x.strokeStyle='rgba(23,17,15,.55)';x.lineWidth=5;x.lineCap='round';for(let i=0;i<3;i++){const q=L[(i*2+1)%n];x.beginPath();x.arc(q[0]*.55,q[1]*.55,q[2]*.5,i*2.1+kind,i*2.1+kind+1.3);x.stroke();}}));}
function opPuff(pos,col,sz,vel,life,grav,bang){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:opPfTex(bang?3:Math.floor(Math.random()*3)),color:bang?0xffffff:col,alphaTest:.5,toneMapped:!bang,rotation:Math.random()*6.28}));s.position.copy(pos);s.scale.setScalar(.001);intro.fx.add(s);
  intro.parts.push({m:s,vel:vel||new V3(),life,age:0,sz:sz*2.6,grav,op:1,bang,w:(Math.random()-.5)*2});}

/* ---- set up, on the first frame after the cockpit scene ---- */
function openingStart(I){const O=I.op={act:'fly',t:0,i:-1,lt:9,rocks:[],shake:0,fov0:camera.fov};scene.remove(I.ast);
  /* Little at the window, his own head in the glass bubble */
  O.seat=new THREE.Group();O.seat.userData.keep=1;I.rk.add(O.seat);if(TOON.tpl){O.me=newToon();O.me.root.scale.setScalar(.38);O.me.root.position.set(.02,.17,.35);O.seat.add(O.me.root);opLighter(O.me,.6);}
  I.flame.userData.keep=1;I.ast=opRock('big',OP_AR);I.ast.visible=false;scene.add(I.ast);
  if(!profile.introDone){/* the sun is up where he comes down, halfway through the morning */profile.skyT=(profile.skyT||0)+((8.2-localHour(I.P)+24)%24)/24*dayLen();firstSpring();/* and it's spring (13e5) */}
  O.dv=I.C.clone().sub(I.S0).normalize();O.rad=I.S0.clone().normalize();O.side=new V3().crossVectors(O.rad,O.dv).normalize();if(O.side.dot(orbSun())<0)O.side.negate();/* the side the sun lights */O.q0=I.g.quaternion.clone();
  /* the window turned a little up and towards the camera's side */
  {const y=O.dv,z=O.rad.clone().multiplyScalar(-.55).add(O.side).addScaledVector(y,0);z.addScaledVector(y,-z.dot(y)).normalize();O.z=z;O.x=new V3().crossVectors(y,z);O.q1=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(O.x,y,z));}
  /* specks of dust and small rocks going by, or it wouldn't look like flying */
  const n=150,p=new Float32Array(n*6);O.du=[];for(let i=0;i<n;i++)O.du.push([(Math.random()-.5)*34,(Math.random()-.5)*44,(Math.random()-.5)*34]);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));O.dust=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xcfe0ff,transparent:true,opacity:.5,depthWrite:false}));O.dust.frustumCulled=false;scene.add(O.dust);
  if(OP_AST)for(let i=0;i<7;i++){const m=opRock('chunk',.16+.3*Math.random()),a=i*2.4;m.userData={o:[Math.cos(a)*(6+i*1.3),-22+44*(i/7),Math.sin(a)*(6+i*1.3)],w:new V3().randomDirection(),s:3+2*Math.random()};scene.add(m);O.rocks.push(m);}
  O.th=opBubbleMake();}
function openingFree(I){const O=I&&I.op;if(!O||O.gone)return;O.gone=1;for(const m of[O.dust,...O.rocks,I.ast])if(m)scene.remove(m);if(O.dust){O.dust.geometry.dispose();O.dust.material.dispose();}if(O.th)O.th.free();O.th=null;camera.fov=O.fov0||50;camera.updateProjectionMatrix();
  const el=$('introCap');el.className='';el.textContent='';}
function opFov(f){if(Math.abs(camera.fov-f)>.01){camera.fov=f;camera.updateProjectionMatrix();}}
function opFly(I,dt,rp,sp){const O=I.op,V=(a)=>rp.clone().addScaledVector(O.x,a[0]).addScaledVector(O.dv,a[1]).addScaledVector(O.z,a[2]),P=O.dust.geometry.attributes.position,b=new V3(),len=.10+sp*.035;
  O.du.forEach((q,i)=>{q[1]-=sp*dt;if(q[1]<-22)q[1]+=44;const v=V(q);P.setXYZ(i*2,v.x,v.y,v.z);b.copy(v).addScaledVector(O.dv,len);P.setXYZ(i*2+1,b.x,b.y,b.z);});P.needsUpdate=true;
  for(const m of O.rocks){const q=m.userData;q.o[1]-=q.s*dt;if(q.o[1]<-22)q.o[1]+=44;m.position.copy(V(q.o));m.rotateOnAxis(q.w,dt*.7);}}
/* ---- frame by frame ---- */
function openingUpdate(I,dt){if(!I.op)openingStart(I);const O=I.op,R3=(x,y,z)=>new V3(x,y,z);
  if(O.slow>0){O.slow-=dt;dt*=.25;}O.t+=dt;const T=O.t,P=I.P;let rp,look,cp,up=null,fov=50,free=false;
  const me=(st,mo)=>{if(!O.me)return;O.me.U.uMouth.value=mo==null?O.mo0??(O.mo0=O.me.U.uMouth.value):mo;toonAnim(O.me,dt,{speed:0,air:false,vy:0,swim:false,...st});};if(O.me&&O.mo0==null)O.mo0=O.me.U.uMouth.value;
  if(O.act==='fly'){O.lt-=dt;if(O.i<0||O.lt<=0&&O.i<OP_FLY.length){O.i++;const L=OP_FLY[O.i];if(L){opSay(L);O.lt=L[2];O.ls=T;}else{O.act='rock';O.t=0;O.p0=I.S0.clone();opSay(OP_CAMP);if(O.th)O.th.pop();return openingUpdate(I,0);}}
    rp=I.S0.clone().addScaledVector(O.rad,Math.sin(T*.9)*.12);I.g.quaternion.copy(O.q0).slerp(O.q1,OP_S(0,3,T)).multiply(new THREE.Quaternion().setFromAxisAngle(R3(0,1,0),.10*Math.sin(T*.7)));I.flame.scale.y=.7+Math.random()*.5;
    if(Math.random()<.8)opPuff(rp.clone().addScaledVector(O.dv,-1.5),Math.random()<.5?0xffb060:0xff7a2a,.18+Math.random()*.1,O.dv.clone().multiplyScalar(-6-Math.random()*3),.7);
    opFly(I,dt,rp,9);if(O.i>=4&&O.near==null)O.near=T;
    /* from the wide shot in to his window, the picture turning so that he's upright */
    const e=O.near==null?0:OP_S(0,2.9,T-O.near),a=.35+T*.03,W=rp.clone().addScaledVector(O.dv,-.29).addScaledVector(O.z,.42),asp=Math.min(1.6,camera.aspect),wd=camera.aspect>1.05;
    const c0=rp.clone().addScaledVector(O.rad,-2.2).addScaledVector(O.side,Math.cos(a)*7.2).addScaledVector(O.dv,Math.sin(a)*3+1),c1=W.clone().addScaledVector(O.z,3.0).addScaledVector(O.x,wd?.55:.1).addScaledVector(O.dv,.30),
      l0=rp.clone(),l1=W.clone().addScaledVector(O.x,wd?.52*asp/1.6:0).addScaledVector(O.dv,wd?.34:.52);cp=c0.lerp(c1,e);look=l0.lerp(l1,e);up=O.rad.clone().lerp(O.dv.clone().addScaledVector(O.x,.10),e).normalize();fov=50-6*e;free=true;
    const b=O.i>=5?T-(O.bt??(O.bt=T)):-1;me({headPitch:b>0?.16:.04*Math.sin(T),headYaw:b>0?.42*(wd?1:0):.5*Math.sin(T*.5)});
    if(O.th&&b>=0)O.th.at={head:W.clone().addScaledVector(O.dv,.20),i:O.i,s:T-O.ls};}
  else if(O.act==='rock'){/* it comes from ahead and a little to the side */const D=OP_CAMP[2]+.15,k=Math.min(1,T/D),A=O.dv.clone().multiplyScalar(.82).addScaledVector(O.side,.42).addScaledVector(O.rad,.30).normalize();
    rp=O.p0.clone().lerp(I.C,k);I.g.quaternion.copy(O.q1);I.flame.scale.y=.8+Math.random()*.6;I.ast.visible=true;I.ast.position.copy(I.C).addScaledVector(A,OP_AR*1.02+.75+34*(1-k));I.ast.rotation.set(.4+T*.30,T*.42,.2);
    if(Math.random()<.8)opPuff(rp.clone().addScaledVector(O.dv,-1.5),0xffb060,.2,O.dv.clone().multiplyScalar(-6),.6);opFly(I,dt,rp,9);
    if(T<D*.50){/* over its shoulder: the little rocket far ahead */once_(O,'loom',()=>{opSnd('bass-rumble-short',{g:.8,rate:.7});I.cp=null;});cp=I.ast.position.clone().addScaledVector(A,5.2-1.1*T).addScaledVector(O.rad,3.4).addScaledVector(O.side,2.4);look=I.ast.position.clone().lerp(rp,.34).addScaledVector(O.rad,.4);up=O.rad;fov=46;}
    else if(T<D*.70){/* he sees it */const W=rp.clone().addScaledVector(O.dv,-.22).addScaledVector(O.z,.42);cp=W.clone().addScaledVector(O.z,1.45-.35*OP_S(D*.5,D*.7,T)).addScaledVector(O.x,.2).addScaledVector(O.dv,.1);look=W;up=O.dv;fov=40;once_(O,'gasp',()=>opSnd('atl-breath-1',{g:.5,rate:1.7}));}
    else{const q=OP_S(D*.7,D,T);cp=I.C.clone().addScaledVector(O.side,-9.5+1.5*q).addScaledVector(O.rad,4.4).addScaledVector(O.dv,-1.0);look=I.C.clone().addScaledVector(A,1.7);up=O.rad;fov=50;once_(O,'whoosh',()=>opSnd('whoosh-medium-hard',{g:.8,rate:.6}));}
    free=true;me({headPitch:-.12,headYaw:.05*Math.sin(T*40)*(T>D*.5)},T>D*.5?5:null);if(k>=1)opHit(I,A);}
  else if(O.act==='fall'){const D=7.4,k=Math.min(1,T/D),end=I.end;rp=T<.0?I.C.clone():bez(I.C,I.C.clone().lerp(end,.42).addScaledVector(P,R*1.0).addScaledVector(I.e[1],R*.7),end,Math.pow(k,1.75));
    I.g.rotateX(dt*3.6);I.g.rotateZ(dt*2.3);if(Math.random()<.9)opPuff(rp.clone().add(R3().randomDirection().multiplyScalar(.3)),Math.random()<.3?0xff8a2a:0x4a4648,.3+Math.random()*.2,null,1.7);I.flame.scale.y=.3+Math.random()*1.0;
    I.ast.position.addScaledVector(O.av,dt);I.ast.rotation.x+=dt*.7;I.ast.rotation.z+=dt*.35;for(const m of O.rocks){m.position.addScaledVector(m.userData.v,dt);m.rotateOnAxis(m.userData.w,dt*m.userData.s);}
    for(const[a,L]of OP_FALL)if(T>=a)once_(O,'f'+a,()=>opSay(L));
    if(T<2.6){cp=I.C.clone().addScaledVector(O.side,-8.0-.6*T).addScaledVector(O.rad,4.4+.8*T).addScaledVector(O.dv,-1.0);look=I.C.clone().addScaledVector(O.hA,1.7).lerp(rp,OP_S(.5,2.2,T));up=O.rad;free=true;}
    else{once_(O,'ground',()=>{I.cp=null;opSnd('whoosh-medium-soft',{g:.6,rate:.45});});cp=end.clone().addScaledVector(P,R*.55+4.5).addScaledVector(I.e[1],R*.7+7).addScaledVector(I.e[0],4);look=rp.clone().lerp(end,.12+.45*OP_S(.6,1,k));}
    me({headYaw:.6*Math.sin(T*9),headPitch:.3*Math.sin(T*7)},5);if(k>=1){O.act='sea';O.t=0;opSplash(I);}}
  else{/* afloat: posed just like the 'wreck' thing it becomes (02), its window up */I.flame.visible=false;O.seat.visible=false;const y=T<1.5?-.3-1.7*Math.sin(Math.PI*T/1.5)*Math.exp(-T*.5):-.3+.06*Math.sin((T-1.5)*1.3)*OP_S(1.5,2.5,T);
    rp=P.clone().multiplyScalar(R+y);I.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(R3().crossVectors(P,I.e[0]),P,I.e[0]));I.g.rotateX(1.3);I.rk.rotation.y=Math.PI;
    if(T>1.4&&Math.random()<.25)opPuff(rp.clone().addScaledVector(P,.6),0x8a8688,.16,P.clone().multiplyScalar(1.1),2.0);
    const a=.9+.10*T;cp=P.clone().multiplyScalar(R+3.0-.12*T).addScaledVector(I.e[0],-Math.cos(a)*(7.4-.35*T)).addScaledVector(I.e[1],Math.sin(a)*(7.4-.35*T));look=P.clone().multiplyScalar(R+.4);once_(O,'sea',()=>{I.cp=null;});
    if(T>1.9)once_(O,'end',()=>opSay(OP_END));if(T>5.9&&(homeFill(),!modelHold())){openingOut();return P.clone().multiplyScalar(R);}}
  O.sky=O.act==='fly'||O.act==='rock'?.93:O.act==='fall'?.93*(T<2.6?1:1-OP_S(2.6,6.4,T)):null;I.g.position.copy(rp);opWords(dt);introPuffs(I,dt);
  if(free||!I.cp){I.cp=cp.clone();I.lk=look.clone();}else{I.cp.lerp(cp,Math.min(1,dt*2.2));I.lk.lerp(look,Math.min(1,dt*(O.act==='fall'?14:5)));}
  camera.position.copy(I.cp);camera.up.copy(up||I.cp.clone().normalize());camera.lookAt(I.lk);opFov(fov);
  if(O.shake>.004){O.shake*=Math.exp(-dt*3.4);if(SET.shake!==false){camera.rotateX((Math.random()-.5)*O.shake);camera.rotateY((Math.random()-.5)*O.shake);camera.rotateZ((Math.random()-.5)*O.shake);}}
  return I.lk.clone();}
/* the two meet: sparks, smoke, pieces of both, the music stops dead */
function opHit(I,A){const O=I.op;O.act='fall';O.t=0;O.hA=A;O.slow=.42;O.shake=.13;opSay(null);I.boom=1;const at=I.C.clone().addScaledVector(A,.75);
  swapRocket(I.rk,'junk');O.av=A.clone().multiplyScalar(1.5).addScaledVector(O.side,-1.1).addScaledVector(O.rad,.9);
  opPuff(at.clone().addScaledVector(O.side,-1.2),0xffffff,1.9,null,.75,0,1);
  for(let q=0;q<46;q++)opPuff(at,[0xffd76a,0xff8a2a,0x8a7a70,0x5a5256,0xffffff][q%5],.10+Math.random()*(q%5>1&&q%5<4?.5:.22),new V3().randomDirection().addScaledVector(A,-.5).multiplyScalar(2+Math.random()*8),.6+Math.random()*1.0);
  for(const m of O.rocks)scene.remove(m);O.rocks=[];if(OP_AST)for(let q=0;q<16;q++){const m=opRock('chunk',.10+.42*Math.pow(Math.random(),2));m.position.copy(at).add(new V3().randomDirection().multiplyScalar(.7));m.userData={w:new V3().randomDirection(),s:1+Math.random()*5,v:new V3().randomDirection().addScaledVector(A,-.35).multiplyScalar(1.5+Math.random()*4.5)};scene.add(m);O.rocks.push(m);}
  O.dust.visible=false;opMusicCut();opSnd('impact-deep-hard',{g:1});opSnd('cinematic-slam-massive',{g:.7,rate:1.1});opSnd('lum-glass',{g:.7,at:.05});opSnd('impact-medium-soft',{g:.7,rate:.7,at:.25});}
function opSplash(I){const P=I.P,end=I.end;for(let q=0;q<90;q++){const tv=new V3().randomDirection();tv.addScaledVector(P,-tv.dot(P)).normalize();opPuff(end,q%3?0xffffff:0xbfe6ff,.12+Math.random()*.2,P.clone().multiplyScalar(3+Math.random()*6).addScaledVector(tv,1+Math.random()*3.4),1.5,1);}
  I.op.shake=.05;for(const m of I.op.rocks)m.visible=false;I.ast.visible=false;opSnd('props-splash',{g:1,rate:.7});opSnd('impact-heavy-soft',{g:.8,rate:.7});}
function opMusicCut(){try{if(MMUS.on){const t=actx.currentTime,g=MMUS.g.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+.07);MMUS.src.stop(t+.1);MMUS.on=false;MMUS.src=MMUS.g=null;}}catch(e){}}
/* a soft light from the camera's side, so nobody is only a dark shape */
{const l0=lightTick;lightTick=function(dt){l0(dt);const O=intro&&intro.op;if(!O||O.sky==null)return;rim.position.copy(camera.position);rim.target.position.copy(intro.g.position);rim.target.updateMatrixWorld();rim.updateMatrixWorld();rim.intensity=1.1;};}
/* the menu's music plays on, under the story, until the asteroid */
{const w0=mmusWant;mmusWant=function(){return w0()||!!(typeof intro!=='undefined'&&intro&&intro.op&&!intro.boom&&SET.vol);};}
/* Little climbs out by himself and drops into the sea beside the rocket */
function openingOut(){const I=intro,cp=camera.position.clone(),f=I.e[0].clone();endIntro({f,quiet:true});const o=rocketObj(),mdl=o&&o.o&&o.o.getObjectByName('Hull')?.parent;
  if(!mdl||!TOON.tpl||!fp){openingHint();return;}o.o.userData.anim&&o.o.userData.anim(clock.elapsedTime);o.o.updateMatrixWorld(true);startClimbOut(mdl,{wet:true,then:openingHint});fp.dive.cp=cp;}
function openingHint(){toast('Swim to shore · then gather a stick, a small rock and leaves with right click',true,6500);}

/* ================= the thought bubble ================= */
const OPB={W:3.05,H:2.02};/* its size in its own units; Little's parents are about 1.4 tall in there */
function opCanvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t;}
function opPuffs(j){/* the cloud: round lumps along an oval, redrawn a little differently each time (j), as old cartoons shiver */const L=[];for(let i=0;i<13;i++){const a=i/13*6.283+.2,s=1+.10*Math.sin(i*2.7)+.012*Math.sin(j*7+i*3);L.push([512+Math.cos(a)*372*(1+.03*Math.sin(i*5)),344+Math.sin(a)*212*(1+.05*Math.sin(i*3+1)),112*s]);}return L;}
function opCloudPath(x,L,g){x.beginPath();for(const[a,b,r]of L){x.moveTo(a+r+g,b);x.arc(a,b,r+g,0,7);}x.moveTo(512+390+g,344);x.ellipse(512,344,390+g,225+g,0,0,7);}
const OP_INK='#17110f';
/* Cartoonia: hills, a road, trees and a fence, in the faded colours of an old film */
function opTown(x){const g=x.createLinearGradient(0,60,0,640);g.addColorStop(0,'#f6d9a0');g.addColorStop(.6,'#fbeecb');g.addColorStop(1,'#f4dca8');x.fillStyle=g;x.fillRect(0,0,1024,688);
  x.save();x.translate(250,190);x.fillStyle='rgba(255,247,218,.75)';for(let i=0;i<16;i++){x.rotate(Math.PI/8);x.beginPath();x.moveTo(0,0);x.lineTo(1100,-95);x.lineTo(1100,95);x.fill();}x.restore();
  const hill=(c,p)=>{x.beginPath();x.moveTo(-20,700);x.lineTo(-20,p[0]);x.bezierCurveTo(...p.slice(1));x.lineTo(1050,700);x.closePath();x.fillStyle=c;x.fill();x.lineWidth=7;x.strokeStyle=OP_INK;x.stroke();};
  hill('#b9c98a',[430,230,280,420,480,700,390]);x.beginPath();hill('#9fb873',[470,300,520,620,330,1050,430]);
  const tree=(a,b,s)=>{x.lineWidth=7*s;x.strokeStyle=OP_INK;x.fillStyle='#8a5a3a';x.beginPath();x.roundRect(a-9*s,b-70*s,18*s,74*s,6);x.fill();x.stroke();x.fillStyle='#6f9a56';for(const[p,q,r]of[[-26,-92,32],[26,-92,32],[0,-128,38]]){x.beginPath();x.arc(a+p*s,b+q*s,r*s,0,7);x.stroke();}for(const[p,q,r]of[[-26,-92,32],[26,-92,32],[0,-128,38]]){x.beginPath();x.arc(a+p*s,b+q*s,(r-2)*s,0,7);x.fill();}
    x.strokeStyle='#a9c98a';x.lineWidth=5*s;x.beginPath();x.arc(a-6*s,b-132*s,22*s,3.4,4.6);x.stroke();};tree(170,470,.9);tree(905,462,.8);tree(835,440,.55);
  x.beginPath();x.moveTo(560,452);x.bezierCurveTo(540,520,420,560,330,700);x.lineTo(720,700);x.bezierCurveTo(690,600,640,530,625,452);x.closePath();x.fillStyle='#ecd3a0';x.fill();x.lineWidth=6;x.strokeStyle=OP_INK;x.stroke();
  x.beginPath();x.moveTo(-20,560);x.bezierCurveTo(260,512,760,512,1050,560);x.lineTo(1050,700);x.lineTo(-20,700);x.closePath();x.fillStyle='rgba(135,170,95,.0)';x.fill();
  for(let i=0;i<5;i++){const a=205+i*42,b=512+i*4;x.fillStyle='#fffaf0';x.lineWidth=5;x.beginPath();x.moveTo(a,b);x.lineTo(a,b-46);x.lineTo(a+12,b-60);x.lineTo(a+24,b-46);x.lineTo(a+24,b);x.closePath();x.fill();x.stroke();}
  /* film grain and scratches */for(let i=0;i<900;i++){x.fillStyle=`rgba(90,60,30,${Math.random()*.10})`;x.fillRect(Math.random()*1024,Math.random()*688,2,2);}for(let i=0;i<5;i++){x.fillStyle='rgba(90,60,30,.10)';x.fillRect(Math.random()*1024,0,1.5,688);}}
/* the house, with a face like everything in Cartoonia. mood 0 fine, 1 fed up */
function opHouse(mood){return opCanvas(384,384,x=>{x.lineWidth=8;x.strokeStyle=OP_INK;x.lineJoin='round';const f=(c,p)=>{x.beginPath();p();x.closePath();x.fillStyle=c;x.fill();x.stroke();};
  f('#a85a44',()=>x.rect(262,40,40,90));f('#f3e2bd',()=>{x.moveTo(78,170);x.quadraticCurveTo(62,280,84,366);x.lineTo(300,366);x.quadraticCurveTo(322,280,306,170);});f('#d2553f',()=>{x.moveTo(34,190);x.quadraticCurveTo(110,120,176,38);x.quadraticCurveTo(196,20,214,38);x.quadraticCurveTo(280,120,350,190);x.quadraticCurveTo(190,150,34,190);});
  x.lineWidth=4;x.strokeStyle='rgba(60,15,10,.45)';for(const[a,b,c]of[[120,120,30],[180,86,24],[230,126,30],[160,140,26],[286,152,20]]){x.beginPath();x.arc(a,b,c*.6,.3,2.8);x.stroke();}x.lineWidth=8;x.strokeStyle=OP_INK;
  for(const a of[132,252]){f('#fffdf2',()=>x.ellipse(a,222,28,mood?26:33,0,0,7));x.fillStyle=OP_INK;x.beginPath();x.ellipse(a+(mood?0:5),mood?232:226,13,mood?14:20,0,0,7);x.fill();if(mood){x.fillStyle='#f3e2bd';x.fillRect(a-34,186,68,28);x.beginPath();x.moveTo(a-32,214);x.lineTo(a+32,214);x.stroke();}}
  f('#6b86a8',()=>{x.moveTo(160,366);x.lineTo(160,mood?318:300);x.quadraticCurveTo(192,mood?290:262,224,mood?318:300);x.lineTo(224,366);});x.fillStyle='#f2c14e';x.beginPath();x.arc(212,338,6,0,7);x.fill();});}
function opSun(mood){return opCanvas(256,256,x=>{x.translate(128,128);x.lineJoin='round';x.strokeStyle=OP_INK;x.lineWidth=7;x.fillStyle='#f7b733';x.beginPath();for(let i=0;i<24;i++){const a=i/24*6.283,r=i%2?82:118;x.lineTo(Math.cos(a)*r,Math.sin(a)*r);}x.closePath();x.fill();x.stroke();x.fillStyle='#ffd75a';x.beginPath();x.arc(0,0,72,0,7);x.fill();x.stroke();
  x.fillStyle=OP_INK;for(const a of[-24,24]){x.beginPath();x.ellipse(a,-12,10,mood?7:18,0,0,7);x.fill();}x.lineWidth=7;x.beginPath();if(mood)x.arc(0,46,24,3.7,5.7);else x.arc(0,8,34,.3,2.84);x.stroke();});}
/* Little's parents: him, taller, with a wig or a moustache */
function opParent(o){const C0=TOON.cfg;TOON.cfg={...C0,hat:'none',mouth:o.mouth,armor:null};let T;try{T=newToon();}finally{TOON.cfg=C0;}T.root.scale.set(o.sx,o.sy,o.sx);
  const add=(g,c,x,y,z,sx=1,sy=1,sz=1,par=T.head)=>{const m=inked(g,c,true);m.position.set(x,y,z);m.scale.set(sx,sy,sz);par.add(m);return m;},S=new THREE.SphereGeometry(1,20,14);
  T.brow=[1,-1].map(s=>{const m=add(new THREE.CapsuleGeometry(.017,.10,4,10).rotateZ(Math.PI/2),o.hair,s*.10-.02,.47,.245);m.rotation.y=s*.35;return m;});
  if(o.kind==='wig'){/* a big set of curls, plainly not her own */const g=T.wig=new THREE.Group();g.position.set(-.02,.27,0);T.head.add(g);
    add(S,o.hair,0,.10,-.06,.33,.29,.31,g);for(let i=0;i<9;i++){const a=-1.35+i*.3375;add(S,o.hair,Math.sin(a)*.27,.235-.06*Math.abs(a),Math.cos(a)*.20+.02,.085,.082,.085,g);}
    for(const s of[-1,1]){add(S,o.hair,s*.315,.06,.03,.10,.10,.10,g);add(S,o.hair,s*.335,-.09,.00,.11,.105,.11,g);add(S,o.hair,s*.30,-.235,-.01,.10,.095,.10,g);}for(let i=0;i<5;i++){const a=2.1+i*.52;add(S,o.hair,Math.sin(a)*.27,-.14,Math.cos(a)*.27,.12,.13,.12,g);}
    add(S,o.hair,-.10,.40,-.03,.13,.11,.12,g);add(S,o.hair,.10,.41,-.04,.13,.12,.12,g);add(S,o.hair,.0,.47,-.05,.11,.10,.11,g);}
  else{/* a handlebar moustache */const g=T.mus=new THREE.Group();g.position.set(-.025,.225,.285);T.head.add(g);for(const s of[-1,1]){const q=new THREE.CatmullRomCurve3([new V3(0,0,.02),new V3(s*.07,-.022,.022),new V3(s*.15,-.02,-.02),new V3(s*.205,.03,-.065),new V3(s*.20,.085,-.075)]),n=26,geo=new THREE.TubeGeometry(q,n,1,10,false),p=geo.attributes.position,c=new V3();
      for(let i=0;i<=n;i++){const u=i/n,r=.012+.036*Math.pow(Math.sin(Math.PI*Math.min(1,u*.80+.20)),1.2);q.getPointAt(u,c);for(let j=0;j<=10;j++){const k=i*11+j;p.setXYZ(k,c.x+(p.getX(k)-c.x)*r,c.y+(p.getY(k)-c.y)*r,c.z+(p.getZ(k)-c.z)*r);}}geo.computeVertexNormals();add(geo,o.hair,0,0,0,1,1,1,g);}}
  T.root.traverse(m=>{m.frustumCulled=false;});return T;}
/* a black skin hides his black eyes: in the bubble and behind the glass it's a shade lighter */
function opLighter(T,k){const c=T&&T.U&&T.U.uSkin&&T.U.uSkin.value;if(c&&c.isColor){const l=c.r*.2126+c.g*.7152+c.b*.0722;if(l<.07)c.lerp(new THREE.Color(.30,.28,.32),k);}}
function opBubbleMake(){const O={at:null,k:0,t:0,popT:-1};let S,Cam;
  try{S=new THREE.Scene();Cam=new THREE.OrthographicCamera(-1,1,1,-1,-20,20);S.add(new THREE.AmbientLight(0xfff4e2,1.55));const dl=new THREE.DirectionalLight(0xffffff,2.1);dl.position.set(-2,3,4);S.add(dl);
    const pl=(w,h,t,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));m.position.z=z;m.renderOrder=z+20;return m;};
    const B=O.B=new THREE.Group();S.add(B);const W=OPB.W*1024/900,H=W*688/1024,tw=document.createElement('canvas');tw.width=1024;tw.height=688;opTown(tw.getContext('2d'));
    O.cl=[0,1,2].map(j=>{const m=pl(W,H,opCanvas(1024,688,x=>{const L=opPuffs(j);x.fillStyle='rgba(10,6,20,.28)';x.save();x.translate(9,13);opCloudPath(x,L,13);x.fill();x.restore();x.fillStyle=OP_INK;opCloudPath(x,L,11);x.fill();x.fillStyle='#fffdf6';opCloudPath(x,L,0);x.fill();
      const N=L.map(([a,b,r])=>[512+(a-512)*.955,344+(b-344)*.93,r]);x.save();opCloudPath(x,N,0);x.clip();x.drawImage(tw,0,0);x.restore();}),-9);B.add(m);return m;});
    O.sun=[0,1].map(q=>{const m=pl(.46,.46,opSun(q),-8);m.position.set(-.86,.52,-8);B.add(m);return m;});O.ho=[0,1].map(q=>{const m=pl(.92,.92,opHouse(q),-7);m.geometry.translate(0,.46,0);m.position.set(.30,-.36,-7);B.add(m);return m;});
    O.dots=[0,1,2].map(i=>{const m=pl(.4-.1*i,.4-.1*i,opCanvas(128,128,x=>{x.fillStyle=OP_INK;x.beginPath();x.arc(64,64,60,0,7);x.fill();x.fillStyle='#fffdf6';x.beginPath();x.arc(64,64,47,0,7);x.fill();}),-10);S.add(m);return m;});
    O.puffT=opPfTex(1);O.st=[];for(let i=0;i<12;i++){const m=pl(.2,.2,O.puffT,5);m.visible=false;B.add(m);O.st.push(m);}
    if(TOON.tpl){O.dad=opParent({kind:'moustache',hair:'#c8752e',sx:.80,sy:.90,mouth:'smile'});O.mom=opParent({kind:'wig',hair:'#f4c948',sx:.74,sy:.95,mouth:'smile'});O.kid=newToon();O.kid.root.scale.setScalar(.50);for(const T of[O.dad,O.mom,O.kid])opLighter(T,.42);for(const T of[O.dad,O.mom,O.kid]){const g=T.stage=new THREE.Group();g.add(T.root);B.add(g);}}
    O.rk=new THREE.Group();const fl=new THREE.Mesh(CONE,new THREE.MeshBasicMaterial({color:0xff9a2e}));fl.rotation.x=Math.PI;fl.position.y=-.35;fl.scale.set(.22,.7,.22);O.fl=fl;const mm=MODEL.rocket_intact;if(mm)O.rk.add(rkClone(mm));O.rk.add(fl);O.rk.scale.setScalar(.52);O.rk.visible=false;B.add(O.rk);
  }catch(e){console.warn('thought bubble',e);return null;}
  O.pop=()=>{if(O.popT<0&&O.at){O.popT=0;opSnd('pop-large-out',{g:.8});}};
  O.free=()=>{S.traverse(m=>{if(m.isMesh&&m.material.map&&!OP_PF.includes(m.material.map)&&m.material.isMeshBasicMaterial){m.material.map.dispose();m.material.dispose();}});};
  O.draw=dt=>{if(!O.at||O.popT>.22)return;O.t+=dt;if(O.popT>=0)O.popT+=dt;opBubblePose(O,dt);
    const asp=innerWidth/innerHeight;Cam.left=-asp;Cam.right=asp;Cam.updateProjectionMatrix();
    const h=O.at.head.clone().project(camera),hx=h.x*asp,hy=h.y,wide=asp>1.05,s=wide?Math.min(.44,(asp-.05)*.30):Math.min(.44,asp*2/3.6),pop=O.popT>=0?1+O.popT*1.6:1,bx=wide?Math.min(asp-OPB.W*s*.5-.06,hx+.30+OPB.W*s*.5):0,by=wide?.36:Math.min(.42,hy+.52+s*.5),e=OP_BACK((O.t-.45)/.45);
    B0(O,s,pop,bx,by,e,hx,hy);const ac=renderer.autoClear,tm=renderer.toneMapping;renderer.autoClear=false;renderer.toneMapping=THREE.NoToneMapping;renderer.setRenderTarget(null);renderer.clearDepth();try{renderer.render(S,Cam);}finally{renderer.autoClear=ac;renderer.toneMapping=tm;}};
  const B0=(O,s,pop,bx,by,e,hx,hy)=>{O.B.visible=e>.01;O.B.scale.setScalar(Math.max(.001,s*e*pop));O.B.position.set(bx,by+.012*Math.sin(O.t*1.7),0);const j=Math.floor(O.t*7)%3;O.cl.forEach((m,i)=>{m.visible=i===j;});
    const ex=bx-OPB.W*s*.40,ey=by-OPB.H*s*.36;O.dots.forEach((m,i)=>{const u=[.80,.50,.24][i],q=OP_BACK((O.t-(2-i)*.14)/.25);m.visible=q>.01&&O.popT<0;m.scale.setScalar(Math.max(.001,q*(s/.44)*.62));m.position.set(hx+(ex-hx)*u,hy+(ey-hy)*u+.010*Math.sin(O.t*3+i),-10);});};
  return O;}
/* what goes on in it. at.i: which line (OP_FLY 5 happy, 6 not so happy, 7 off to space camp), at.s seconds into it */
function opBubblePose(O,dt){const i=O.at.i,s=O.at.s,t=O.t,F=-.70,mood=i===6||i===7&&s<.5?1:0,sad=O.sad=(O.sad||0)+((mood?1:0)-(O.sad||0))*Math.min(1,dt*9);
  if(O.i!==i){O.i=i;if(i===5)opSnd('pop-large-in',{g:.7,at:.4});if(i===6)opSnd('transform-empty',{g:.5});if(i===7)opSnd('transform-fill',{g:.5});}
  O.sun.forEach((m,q)=>{m.visible=q===mood;m.rotation.z=.12*Math.sin(t*2);m.scale.setScalar(1+.04*Math.sin(t*6));});O.ho.forEach((m,q)=>{m.visible=q===mood;const b=Math.sin(t*6.283*(mood?.8:1.5));m.scale.set(1-.03*b,1+.04*b,1);});
  if(!O.dad)return;const stand={speed:0,air:false,vy:0,swim:false},put=(T,x,y,z,ry)=>{T.stage.position.set(x,y,z);T.stage.rotation.y=ry;};
  /* the kid: hops for joy, then runs rings round them, then away he goes */
  const K=O.kid,launch=i===7?s-1.75:-1;K.stage.visible=!(i===7&&s>1.55);
  if(i===5){const h=Math.abs(Math.sin(s*5.2)),up=Math.cos(s*5.2)*Math.sign(Math.sin(s*5.2));put(K,.02,F-.06+.30*h,3,.25*Math.sin(s*2.6));toonAnim(K,dt,{...stand,dv:{pi:.4,ab:1.75+.35*Math.sin(s*10.4),el:.2,kick:.5*h,spread:.08*h,sy:1+.10*up*.6,ub:[0,0,.18*Math.sin(s*5.2)],pit:.2}});}
  else if(i===6||s<.35){const a=(O.ra=(O.ra||-1.2)+dt*3.3),c=Math.cos(a),z=Math.sin(a);put(K,c*.98,F-.05+.10*z*-1+.05,z*3.4,Math.atan2(-Math.sin(a),Math.cos(a)*.6));toonAnim(K,dt,{...stand,speed:5,run:1,dv:{pi:null,ab:1.5,el:.15,ub:null}});}
  else{const k=OP_S(.35,1.45,s);put(K,-.75+.78*k,F-.05+.42*Math.sin(Math.PI*OP_S(1.0,1.5,s)),3,1.3);toonAnim(K,dt,{...stand,speed:3.5,run:.6,dv:{pi:null,ab:.9,el:.3}});}
  /* the rocket drops in, waits for him, and off it goes out of the top of the bubble */
  O.rk.visible=i===7;if(i===7){const dn=OP_BACK((s-.25)/.55),L=Math.max(0,launch),y=F+.42+(1-Math.min(1.1,dn))*2.1+(launch>0?.10*Math.sin(L*60)*.12+2.1*Math.pow(L,2.4):0);O.rk.position.set(.03,y,2);O.rk.rotation.set(0,.25,launch>-.3&&launch<.4?.03*Math.sin(s*70):0);O.fl.visible=launch>0;O.fl.scale.y=.7+.4*Math.random();if(launch>0&&!O.go){O.go=1;opSnd('whoosh-fast-soft',{g:.7,rate:.8});}
    O.rk.visible=y<1.45;}
  /* mum and dad */const joy=i===7&&s>1.9?OP_S(1.9,2.3,s):0,ho=joy*Math.abs(Math.sin((s-1.9)*6)),look=O.kid.stage.position;
  [[O.dad,-.60,1],[O.mom,.62,-1]].forEach(([T,x,d],n)=>{const b=sad*Math.abs(Math.sin(t*2.4+n));put(T,x+(n?.10:0)*0,F+.10*0+.16*(n?ho:joy*Math.abs(Math.cos((s-1.9)*6))),0,d*.30*(1-joy*.4));T.U.uMouth.value=joy>.5?0:sad>.5?6:1;
    T.brow.forEach((m,q)=>{const e=q?-1:1;m.position.y=.485-.035*sad+.03*joy;m.rotation.z=e*(.12-.62*sad);});
    const hip=q=>({w:sad,m:new V3((q?1:-1)*.215-.02,.335,.05),pole:new V3(1,.1,-.5),palm:new V3(-.4,0,.6)}),wv=q=>({w:joy,m:new V3((q?1:-1)*(.40+.07*Math.sin(t*13+q))-.03,1.02,.12),pole:new V3(1,-.2,-.2),palm:new V3(0,0,1)});
    toonAnim(T,dt,{...stand,headYaw:joy?0:sad*.42*Math.sin(t*4.4+n*1.4),headPitch:joy*.30-.10*sad,dv:{ab:-.02+.05*Math.sin(t*3+n),pi:.12,el:.35,kick:0,flut:0,spread:.02,yaw:joy?0:sad*.42*Math.sin(t*4.4+n*1.4)+(1-sad)*(n?.22:-.0),pit:joy*.35-.12*sad,ub:[.10*sad,0,.05*Math.sin(t*(sad>.5?2:5)+n)*(1-joy)],sy:1-.035*sad+.012*Math.sin(t*9),hands:joy>.02?[wv(0),wv(1)]:sad>.02?[hip(0),hip(1)]:null}});});
  /* steam from their ears */O.st.forEach((m,q)=>{const u=(t*1.5+q/12*2)%1,n=q%2,sd=q%4<2?-1:1;m.visible=sad>.6&&i===6;m.position.set((n?.62:-.60)+sd*(.21+.26*u),F+1.02+.30*u,5);m.scale.setScalar((.35+.75*u)*(u>.8?(1-u)*5:1));});}
{const r0=riPass;let last=0;riPass=function(){r0();const O=intro&&intro.op;if(!O||!O.th)return;const now=clock.elapsedTime,dt=Math.max(0,Math.min(.05,now-last));last=now;try{O.th.draw(dt);}catch(e){console.warn('thought bubble',e);O.th=null;}};}
