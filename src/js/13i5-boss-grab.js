/* ---------- the Red Monster's grab (13i5) ----------
   The user's wish: when an eye is destroyed one of his hands grabs you and throws you to the ground, and for 10 seconds you can't super jump (BOSS.noSJ, counted down by 13i3).
   bossGrab(eye) starts it; BOSS.grab = G while it runs (GR below = the moments, seconds): a hand swoops in and closes round him, lifts him up before the monster's face, he roars at him, winds up, hurls him down; flat as a pancake,
   up again like an accordion, stars. It costs no health; nothing can hurt him till BOSS.safeT (BOSS.t).
   - Everything is worked out in his group's own frame (BOSS.g: x to his right, y up, z where he faces). grBody(t) = where Little is (p his feet, q), grHand = the hand that holds him.
   - The hand is one of 13i2's: it lends its place (h.ret with no end keeps it out of everything there) and is hidden; what you see is a mesh of its own from the same shape, whose fingers and thumb close in the shader (grP, uG 0 open .. 1 shut).
   - Little: zenSt's st.dv (12s6), the camera: grCam. Lines, stars: one instanced mesh each. */
const GR={shut:.24,grab:.32,up:.98,roar:1.74,wind:2.06,let:2.18,hit:2.52,pop:2.98,end:3.5,Sc:9.8};
var GRM=null;
const _rgA=new THREE.Vector3(),_rgB=new THREE.Vector3(),_rgC=new THREE.Vector3(),_rgQ=new THREE.Quaternion(),_rgM=new THREE.Matrix4(),_rgS=new THREE.Vector3();
const GR_GLSL=`uniform float uG,uMir;
vec3 grP(vec3 p){p.z*=uMir;float k=uG,th=smoothstep(-.050,-.072,p.z)*smoothstep(.005,-.025,p.x);
  if(th>0.){vec3 c=vec3(-.050,-.030,-.052),d=p-c;float a=1.45*k*th;d.yz=vec2(d.y*cos(a)+d.z*sin(a),-d.y*sin(a)+d.z*cos(a));float b=.75*k*th;d.xy=vec2(d.x*cos(b)-d.y*sin(b),d.x*sin(b)+d.y*cos(b));d*=1.+.25*k*th;p=c+d;}
  p.z*=1.-.34*k;float s=(p.x-.004);if(s>0.&&k>.001&&th<.5){s*=1.+.55*k;float ro=.080/k,yn=-.010,q=s/ro,r=ro+(p.y-yn)*(1.-.25*k);p.x=.004+r*sin(q);p.y=yn-ro+r*cos(q);}
  p.z*=uMir;return p;}
vec3 grN(vec3 p,vec3 n){vec3 t=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(n,t);vec3 o=grP(p);vec3 r=cross(grP(p+t*.002)-o,grP(p+b*.002)-o);return length(r)>1e-12?normalize(r):n;}
`;
const GR_AX=[.004,-.092,0];/* the middle of his grip in the hand's own numbers */
function grMake(){return GRM&&GRM.for===BOSS.g?GRM:GRM=grNew();}
function grNew(){const K=bhShapes().spread,U={uG:{value:0},uMir:{value:1}},g=new THREE.Group();g.visible=false;
  const skin=new THREE.MeshToonMaterial({color:new THREE.Color('#c72a1d'),emissive:0x4a0c08,gradientMap:toonGrad});skin.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=GR_GLSL+sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=grN(position,normal);').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=grP(transformed);');};skin.customProgramCacheKey=()=>'bossgrip';
  const ink=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:U,vertexShader:GR_GLSL+`void main(){vec4 mv=modelViewMatrix*vec4(grP(position),1.);mv.xyz+=normalize(normalMatrix*grN(position,normal))*clamp(-mv.z*.0026,.012,.22);gl_Position=projectionMatrix*mv;}`,fragmentShader:'void main(){gl_FragColor=vec4(.03,.01,.01,1.);}'});
  const H=[0,1].map(m=>{const b=new THREE.Mesh(K.geo[m][0],skin),k=new THREE.Mesh(K.geo[m][0],ink);k.userData.ink=1;k.userData.noShadow=1;b.userData.recvShadow=1;for(const o of[b,k]){o.frustumCulled=false;o.raycast=()=>{};}const q=new THREE.Group();q.add(b,k);g.add(q);return q;});BOSS.g.add(g);
  /* speed lines and stars */
  const lm=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false}),L=new THREE.InstancedMesh(new THREE.CylinderGeometry(.5,.08,1,5,1),lm,26),s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.42:1;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}
  const sg=new THREE.ExtrudeGeometry(s,{depth:.28,bevelEnabled:true,bevelSize:.10,bevelThickness:.10,bevelSegments:2,curveSegments:1}).translate(0,0,-.14),S=new THREE.InstancedMesh(sg,new THREE.MeshToonMaterial({color:0xffd23c,emissive:0x5a3a00,gradientMap:toonGrad}),5),SK=new THREE.InstancedMesh(sg,new THREE.MeshBasicMaterial({color:0x1a0c08,side:THREE.BackSide}),5);SK.userData.ink=1;
  for(const o of[L,S,SK]){o.frustumCulled=false;o.userData.noShadow=1;o.raycast=()=>{};o.visible=false;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);BOSS.g.add(o);}
  return{for:BOSS.g,g,H,U,L,S,SK,star:0};}
/* ---- helpers in his frame ---- */
const grW=v=>v.clone().applyMatrix4(BOSS.g.matrixWorld),grL=v=>v.clone().applyMatrix4(_rgM.copy(BOSS.g.matrixWorld).invert());
/* a direction in his frame out in the world */
const grD=v=>_rgC.copy(BOSS.X).multiplyScalar(v.x).addScaledVector(BOSS.C,v.y).addScaledVector(BOSS.F,v.z).clone();
const grUp=p=>new THREE.Vector3(p.x,p.y+R,p.z).normalize();
/* feet up along y, facing z */
function grQ(y,z){return dvQ(y,z);}
/* from a to b round his head and not through it: turned about him, out to r at least in between */
function grWay(a,b,f,r,o){const r0=Math.hypot(a.x,a.z),r1=Math.hypot(b.x,b.z),g=bhLerpA(Math.atan2(a.x,a.z),Math.atan2(b.x,b.z),f),m=Math.sin(Math.PI*f),turn=Math.min(1,Math.abs(bhLerpA(Math.atan2(a.x,a.z),Math.atan2(b.x,b.z),1)-Math.atan2(a.x,a.z))/1.2),q=r0+(r1-r0)*f;const rr=q+Math.max(0,r-q)*m*turn;return(o||new THREE.Vector3()).set(Math.sin(g)*rr,a.y+(b.y-a.y)*f,Math.cos(g)*rr);}
/* ---- the start ---- */
/* which hand, where to, from which side: {h, to, side}. With friends the host works it out for whoever it is (9out-7red) */
function grPlan(me,p0){const B=BOSS;
  /* which hand: a middle sized one that's free, near, with nothing of him in between; not the one he stands on */
  let h=null,bs=1e9;for(const c of B.hands){if(c.wl||c.a||c.ret||c.drop||c===B.standOn||c.z<1||c.z>4)continue;const d=c.P.distanceTo(p0)+(c.z===2||c.z===3?0:9)+(bhFree(c.L.top==null?c.home:{x:c.L.x,z:c.L.z,y:c.L.top},me)?0:16)+(c.P.distanceTo(p0)<2.4?8:0);if(d<bs){bs=d;h=c;}}
  if(!h)h=B.hands.find(c=>c!==B.standOn&&!c.wl)||B.hands[0];
  /* where he's thrown: in front, on the side with the fewest hands in the way */
  const H0=new THREE.Vector3(0,16.0,8.6);let to=null,best=-1e9;for(let i=0;i<24;i++){const a=(Math.random()-.5)*1.9,r=17+Math.random()*7,q={x:Math.sin(a)*r,z:Math.cos(a)*r,y:0},P=bhP(q.x,0,q.z);let v=-Math.abs(a)*.4;for(const c of B.hands){if(c===h)continue;const d=grSeg(c.P,H0,P)-BH_SIZE[c.z]*.5;v-=d<1.2?(1.2-d)*3:0;const n=c.P.distanceTo(P)-BH_SIZE[c.z]*.5;v-=n<2?4:0;}if(typeof waterDist==='function'&&waterDist(grW(P).normalize())<2)v-=9;if(v>best){best=v;to={...q,P};}}
  /* the side the camera films from: the one with more air */
  let side=1,sb=-1e9;for(const s of[1,-1]){let v=0;const C=new THREE.Vector3(s*8.5,18,14.5);for(const c of B.hands){if(c===h)continue;const d=grSeg(c.P,C,new THREE.Vector3(0,17,6))-BH_SIZE[c.z]*.45;if(d<1)v-=1-Math.max(-2,d);}if(to.x*s<0)v+=.5;if(v>sb){sb=v;side=s;}}
  return{h,to,side,H0};}
/* P: the plan, if it's made already */
function bossGrab(e,P){const B=BOSS;if(B.grab||B.dead||!fp||fp.inRocket||flight||VIT.down||B.koT)return false;const me=bhMe();if(!me)return false;const M=grMake(),p0=bhP(me.x,me.y,me.z),{h,to,side,H0}=P||grPlan(me,p0);
  try{if(fp.board)boardOff();if(fp.sit)sofaStand();}catch(x){}fp.roll=null;fp.emote=null;fp.flipT=null;fp.kick=null;fp.wr=null;fp.sj=null;B.fling=null;fp.vy=0;try{petDrop&&PET.carry&&petDrop();}catch(x){}
  for(const c of B.hands)if(c.a&&c.a.k!=='beat'&&(!COMR.on||c.a.co===COMR.id()))bhHome(c);const from=grTake(h);
  const f0=grL(fp.p.clone().multiplyScalar(R).add(fp.f)).sub(grL(fp.p.clone().multiplyScalar(R))),u0=grUp(p0);f0.addScaledVector(u0,-f0.dot(u0)).normalize();
  B.grab={t:0,h,e,from,p0,u0,q0:grQ(u0,f0),H0,to,side,snd:{},p:p0.clone(),q:new THREE.Quaternion(),sy:1,cam:null,look:null,up:null,pitch:fp.pitch,mir:h.mir?1:0,r:Math.random()};B.held=1;B.inv=9;B.safeT=B.t+GR.end+1.5;B.roar=null;document.body.classList.add('grabbed');return true;}
function grTake(h){h.a=null;h.act=null;const from={P:h.P.clone(),Q:h.Q.clone(),Sc:h.Sc||h.S};h.ret={t:0,d:1e9,s:bhSnap(h)};h.held=1;return from;}
function grSeg(p,a,b){const d=_rgA.copy(b).sub(a),k=Math.max(0,Math.min(1,_rgB.copy(p).sub(a).dot(d)/d.lengthSq()));return _rgB.copy(a).addScaledVector(d,k).distanceTo(p);}
/* ---- where he is at t ---- */
function grBody(G,t){const s=dvS,P=G.p,Q=G.q,Up=_rgS.set(0,1,0),qH=G.qH||(G.qH=grQ(new THREE.Vector3(0,1,.10),new THREE.Vector3(0,0,-1))),W=G.W||(G.W=G.H0.clone().add(new THREE.Vector3(-G.side*1.5,4.6,3.4))),T=G.T||(G.T=G.to.P),up1=grUp(T);G.sy=1;
  const Rl=G.Rl||(G.Rl=G.H0.clone().lerp(T,.26));
  if(t<GR.grab){P.copy(G.p0);Q.copy(G.q0);if(t>GR.shut)P.addScaledVector(G.u0,.05*Math.sin((t-GR.shut)*70));}
  else if(t<GR.up){const u=(t-GR.grab)/(GR.up-GR.grab),e=dvBack(u*u*(3-2*u)*.35+u*.65);grWay(G.p0,G.H0,Math.min(1,e),9.5,P);if(e>1)P.y+=(e-1)*3;Q.copy(G.q0).slerp(qH,s(0,.8,u));Q.multiply(_rgQ.setFromAxisAngle(_rgA.set(0,0,1),.35*Math.sin(u*9)*(1-u)));G.sy=1+.16*Math.sin(Math.min(1,u*1.6)*Math.PI);}
  else if(t<GR.roar){const u=(t-GR.up)/(GR.roar-GR.up),b=s(.10,.25,u)*(1-s(.85,1,u)),q=Math.sin(t*61)*.05*b;P.copy(G.H0);P.x+=q+.10*Math.sin(t*5);P.y+=.06*Math.sin(t*47)*b;P.z+=.55*b;Q.copy(qH).multiply(_rgQ.setFromAxisAngle(_rgA.set(1,0,0),-.22*b+.03*Math.sin(t*39)*b));}
  else if(t<GR.wind){const u=s(0,1,(t-GR.roar)/(GR.wind-GR.roar));P.copy(G.H0).lerp(W,u);P.y+=.8*Math.sin(u*Math.PI);Q.copy(qH).multiply(_rgQ.setFromAxisAngle(_rgA.set(1,0,0),-.75*u)).multiply(_rgQ.setFromAxisAngle(_rgA.set(0,0,1),G.side*.5*u));}
  else if(t<GR.let){let u=(t-GR.wind)/(GR.let-GR.wind);u=u*u;P.copy(W).lerp(Rl,u);P.z+=2.2*Math.sin(u*Math.PI);Q.copy(qH).multiply(_rgQ.setFromAxisAngle(_rgA.set(1,0,0),-.75+2.0*u));G.sy=1+.2*u;}
  else if(t<GR.hit){let u=(t-GR.let)/(GR.hit-GR.let);G.u=u;P.copy(Rl).lerp(T,u*(.75+.25*u));const d=_rgB.copy(T).sub(Rl).normalize();/* over and over, then feet towards the ground */const y=d.clone().negate(),z=new THREE.Vector3(0,0,-1);Q.copy(grQ(y,z)).multiply(_rgQ.setFromAxisAngle(_rgA.set(1,0,0),Math.PI*2*(1-u)*(1-u)));G.sy=1.32;}
  else{P.copy(T);const u=t-GR.hit;let y;if(t<GR.pop){y=.13+.05*Math.exp(-u*14)*Math.cos(u*50)+.012*Math.sin(u*22);if(t>GR.pop-.12)y-=.05*s(GR.pop-.12,GR.pop,t);}
    else{const v=t-GR.pop;/* the accordion: shoots up, too long, too short, right */y=1-.92*Math.exp(-v*7.5)*Math.cos(v*21);}G.sy=Math.max(.10,y);const fz=_rgB.set(-T.x,0,-T.z).normalize(),w=t>GR.pop?Math.exp(-(t-GR.pop)*4):0;Q.copy(grQ(up1,fz)).multiply(_rgQ.setFromAxisAngle(_rgA.set(0,0,1),.28*Math.sin((t-GR.pop)*13)*w));}
  return G;}
/* the hand that holds him: his middle in its grip, its back behind him, the thumb at his chest */
function grHand(G,t,o){const m=G.mir?1:-1,y=_rgA.set(0,0,-1).applyQuaternion(G.q).clone(),z=_rgA.set(0,1,0).applyQuaternion(G.q).clone().multiplyScalar(m),x=new THREE.Vector3().crossVectors(y,z);o.q=(o.q||new THREE.Quaternion()).setFromRotationMatrix(_rgM.makeBasis(x,y,z));
  const S=LITTLE.S,c=new THREE.Vector3(-.034*S,.29*S*Math.min(1.25,G.sy),-.05*S).applyQuaternion(G.q).add(G.p);o.p=(o.p||new THREE.Vector3()).set(GR_AX[0],GR_AX[1],GR_AX[2]*m).multiplyScalar(-GR.Sc).applyQuaternion(o.q).add(c);o.y=y;o.x=x;/* through his own eyes: it closes round him from below, not through his head */if(fp&&!fp.tp&&!G.o&&G.t<GR.grab+.2)o.p.addScaledVector(_rgA.set(0,1,0).applyQuaternion(G.q),-.95*(1-dvS(GR.shut,GR.grab+.2,G.t)));return o;}
/* what you see of the hand t seconds in (M its meshes) */
function grShow(G,M,t,dt){const s=dvS,h=G.h;
  const g=M.H[G.mir];M.g.visible=t<GR.let+.62;M.H[0].visible=!G.mir;M.H[1].visible=!!G.mir;M.U.uMir.value=G.mir?-1:1;const N=G.n||(G.n={});if(t<GR.let){grHand(G,t,N);const m=G.last||(G.last={p:new THREE.Vector3(),v:new THREE.Vector3(),q:new THREE.Quaternion()});if(dt>1e-4)m.v.copy(N.p).sub(m.p).divideScalar(dt);m.p.copy(N.p);m.q.copy(N.q);
      if(t<GR.shut+.02){/* swooping in: from behind him, wide open, and the last bit home */const u=Math.min(1,t/GR.shut),e=u*u*(3-2*u),f=G.from,A=_rgC.copy(N.p).addScaledVector(N.y,2.6*(1-s(.45,1,u)));const p=grWay(f.P,A,e,8.5,_rgS);p.y+=(fp&&fp.tp||G.o?1.6:-3)*Math.sin(Math.PI*u);g.position.copy(p);g.quaternion.copy(f.Q).slerp(N.q,s(0,.8,u));g.scale.setScalar(f.Sc+(GR.Sc-f.Sc)*e);M.U.uG.value=-.16*s(.1,.6,u)*(1-s(.7,1,u));}
      else{g.position.copy(N.p);g.quaternion.copy(N.q);const k=1+.05*Math.sin(t*33)*(t<GR.roar?.4:1);g.scale.setScalar(GR.Sc);M.U.uG.value=Math.min(1,s(GR.shut-.04,GR.grab+.03,t)*(1+.10*Math.exp(-Math.max(0,t-GR.grab)*9)))+(k-1)*.5;}
      if(t<GR.shut+.02)M.U.uG.value=Math.max(M.U.uG.value,s(GR.shut-.04,GR.grab+.03,t));}
  else if(t<GR.let+.62){/* lets go: the fingers fly open, it swings through and turns to its own flat way of floating */const u=t-GR.let,m=G.last,v=_rgA.copy(m.v).clampLength(0,26);g.position.copy(m.p).addScaledVector(v,.16*(1-Math.exp(-u*7)));M.U.uG.value=(1-s(0,.07,u))-.22*s(.03,.1,u)*(1-s(.25,.6,u));
      const a=G.fl||(G.fl=(()=>{const up=grUp(m.p),x=new THREE.Vector3(1,0,0).applyQuaternion(m.q);x.addScaledVector(up,-x.dot(up)).normalize();return{q:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,up,new THREE.Vector3().crossVectors(x,up))),yaw:Math.atan2(x.x,x.z)-Math.PI/2};})());g.quaternion.copy(m.q).slerp(a.q,s(.08,.6,u));g.scale.setScalar(GR.Sc+(h.S*bhShapes()[h.own].half/bhShapes().spread.half-GR.Sc)*s(.1,.6,u));}
  return g;}
/* ---- every frame (from updateCamera) ---- */
function grOnce(G,k,f){if(G.snd[k])return;G.snd[k]=1;try{f();}catch(e){if(!window._grE){window._grE=1;console.error('grab',e);}}}
function grTick(dt){const B=BOSS,G=B.grab,M=GRM,h=G.h,s=dvS;/* the first two in full; after that the lift and the roar go by quicker, and from the sixth quicker still */const n=B.eyes.filter(e=>e.shut).length,q=n>5?2.1:n>2?1.55:1;dt*=G.t<GR.wind||G.t>GR.pop?q:G.t<GR.let?1:Math.min(q,1.25);const t=G.t+=dt;B.inv=9;B.atkT=Math.max(B.atkT,1.5);
  if(!B.live||B.g!==M.for||B.dead||B.koT||VIT.down||flight||fp.inRocket){grEnd(true);return;}
  grOnce(G,'come',()=>sample('whoosh-medium-hard',{g:.7,rate:.75}));if(t>GR.shut)grOnce(G,'shut',()=>{sample('impact-heavy-soft',{g:.8,rate:.9});sample('foley-fabric-slide',{g:.6,rate:.7});B.shake=Math.max(B.shake,.55);});if(t>GR.grab+.05)grOnce(G,'lift',()=>sample('whoosh-medium-soft',{g:.7,rate:.7}));
  if(t>GR.up+.06)grOnce(G,'roar',()=>{B.roar={t:0,d:GR.roar-GR.up+.12,k:1.15};bossSnd('roar',.95);B.shake=.75;});
  if(t>GR.up+.12&&t<GR.roar-.1&&(G.sp=(G.sp||0)+dt)>.028){G.sp=0;/* spit, out of his mouth past Little */for(let i=0;i<2;i++){const a=grMouth(_rgA);a.x+=(Math.random()-.5)*3.4;a.y+=(Math.random()-.5)*1.2;const v=_rgB.copy(G.p).sub(a);v.y+=1;v.normalize().multiplyScalar(17+Math.random()*7);v.x+=(Math.random()-.5)*7;v.y+=(Math.random()-.4)*5;beDropAdd(a,v,.05+.13*Math.random()*Math.random(),BE_DC[i%2],1.1);}B.shake=Math.max(B.shake,.55);}
  if(t>GR.roar+.04)grOnce(G,'wind',()=>{sample('reverse-whoosh-short-soft',{g:.8,rate:.8});});if(t>GR.wind+.02)grOnce(G,'throw',()=>{sample('whoosh-medium-hard',{g:1,rate:.95});bossSnd('rush');});
  if(t>=GR.hit)grOnce(G,'hit',()=>{B.shake=1.05;sample('cinematic-slam-massive',{g:.55,rate:1.15});sample('impact-heavy-soft',{g:1});sample('pop-large-in',{g:.5,rate:.6,at:.05});bhCrack(G.to.x,G.to.z,3.4,G.r*6);bhWave(G.to.x,G.to.z,.8,7.5,.5,0,0);bhDust(G.to.x,G.to.z,1.7,12,.95,0);bhHop(G.to.x,G.to.z,9,1.2);
      B.noSJ=10;profile.hp=profile.hp;});
  if(t>GR.pop)grOnce(G,'pop',()=>{sample('move-spring',{g:.9,rate:1.15});sample('pop-large-out',{g:.5,rate:.8});M.star=2.6;});
  grBody(G,Math.min(t,GR.end));
  /* ---- the hand ---- */
  const g=grShow(G,M,t,dt);
  if(t>=GR.let+.62)grGive(G);if(h.held){h.k=.004;h.Sc=1e-4;h.P.copy(g.position);}
  /* ---- him ---- */
  const w=grW(G.p),d=w.clone().normalize();fp.p.copy(d);fp.y=w.length()-R;fp.vy=0;fp.h=fp.y;fp.jy=t<GR.hit?1:0;fp.gnd=t<GR.hit?null:fp.y;fp.swim=false;fp.flipT=null;fp.roll=null;fp.kick=null;fp.dj=1;const f=grD(_rgA.set(0,0,1).applyQuaternion(t<GR.hit&&t>GR.let?G.q0:G.q));f.addScaledVector(d,-f.dot(d));if(f.lengthSq()>1e-6)fp.f.copy(f.normalize());
  grLines(G,t,dt);grCam(G,t,dt);camSky(d.clone().multiplyScalar(R),d);if(t>=GR.end)grEnd(false);}
/* its place is its own again */
function grGive(G){const h=G.h;if(!h.held)return;h.held=0;const M=G.M||GRM,g=M.H[G.mir],a=G.fl||{yaw:0},F=bhF(g.position);h.L.x=F.x;h.L.z=F.z;h.L.y=F.y;h.L.top=F.y+bhShapes()[h.own].top*h.S;h.yaw=a.yaw;h.ti=0;h.ro=0;h.pose=h.own;h.Sc=h.S;h.k=1;h.ret=null;bhHome(h,1.6);M.g.visible=false;}
function grEnd(cut){const B=BOSS,G=B.grab;if(!G)return;grGive(G);GRM.g.visible=false;GRM.L.visible=false;B.grab=null;B.held=0;B.inv=1.5;B.safeT=B.t+1.5;document.body.classList.remove('grabbed');if(!fp)return;fp.up=null;fp.dj=0;fp.sj=null;fp.camL=null;
  if(!cut){fp.y=groundH(fp.p);fp.gnd=fp.y;fp.jy=0;fp.pitch=.25;}B.grOut={t:0,p:camera.position.clone(),q:camera.quaternion.clone()};}
function grMouth(o){const B=BOSS;return o.set(0,-.045,.075).applyMatrix4(B.hm.matrixWorld).applyMatrix4(_rgM.copy(B.g.matrixWorld).invert());}
/* ---- lines and stars ---- */
function grLines(G,t,dt){const L=GRM.L,on=t>GR.wind+.03&&t<GR.hit+.10||t>GR.up+.1&&t<GR.roar&&0;L.visible=on;if(!on)return;const T=G.T,d=_rgA.copy(T).sub(G.Rl).normalize().clone(),a=new THREE.Vector3().crossVectors(d,_rgB.set(1,0,0)).normalize(),b=new THREE.Vector3().crossVectors(d,a),q=new THREE.Quaternion().setFromUnitVectors(_rgB.set(0,1,0),d),n=26,f=t>GR.hit?1-(t-GR.hit)/.10:1;
  for(let i=0;i<n;i++){const g=i*2.4,r=.55+1.5*((i*.618)%1),l=(1.6+3.2*((i*.377)%1))*f,k=((i*.71+t*3.1)%1);_rgC.copy(G.p).addScaledVector(a,Math.cos(g)*r).addScaledVector(b,Math.sin(g)*r).addScaledVector(d,-(.5+k*4.5)-l*.5);_rgC.y+=.6;L.setMatrixAt(i,_rgM.compose(_rgC,q,_rgS.set(.028,l,.028)));}L.instanceMatrix.needsUpdate=true;}
/* round his head for as long as he's dazed; after the grab too */
function grStars(dt){const M=GRM;if(!M||M.for!==BOSS.g)return;const on=M.star>0&&fp&&!fp.inRocket&&BOSS.live;if(on)M.star-=dt;M.S.visible=M.SK.visible=!!on;if(!on)return;const t=BOSS.t,k=Math.min(1,M.star*2,(2.6-M.star)*5),p=grL(fp.p.clone().multiplyScalar(R+fp.y+(fp.tp?1.62:1.78))),u=grUp(p),x=_rgA.set(1,0,0).addScaledVector(u,-u.x).normalize().clone(),z=new THREE.Vector3().crossVectors(x,u);
  for(let i=0;i<5;i++){const a=t*4.6+i*1.2566,r=fp.tp?.52:.95;_rgC.copy(p).addScaledVector(x,Math.cos(a)*r).addScaledVector(z,Math.sin(a)*r).addScaledVector(u,.10*Math.sin(a*2+i));_rgQ.setFromEuler(new THREE.Euler(.2,-a*1.5,.3*Math.sin(t*5+i)));const s=(fp.tp?.085:.062)*k;M.S.setMatrixAt(i,_rgM.compose(_rgC,_rgQ,_rgS.setScalar(Math.max(1e-4,s))));M.SK.setMatrixAt(i,_rgM.compose(_rgC,_rgQ,_rgS.setScalar(Math.max(1e-4,s*1.22))));}M.S.instanceMatrix.needsUpdate=M.SK.instanceMatrix.needsUpdate=true;}
/* ---- the camera ---- all in his frame */
function grCam(G,t,dt){const s=dvS,B=BOSS;if(!G.cam){G.cam=grL(camera.position);G.qc=camera.quaternion.clone();G.c0=G.cam.clone();G.look=grL(camera.position.clone().add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(4)));G.cu=new THREE.Vector3(0,1,0);}
  const up=_rgS.set(0,1,0),mid=_rgA.set(0,.6*LITTLE.S*G.sy,0).applyQuaternion(G.q).add(G.p).clone();let shake=B.shake*B.shake;
  if(fp.tp){const T=G.T,S=G.side,near=GR_NEAR(S),far=new THREE.Vector3(T.x+S*4.2,T.y+3.0,T.z+5.2);let want,lk;
    if(t<GR.grab){want=G.c0;lk=mid;}else if(t<GR.roar+.1){want=grWay(G.c0,near,s(GR.grab,GR.up,t),13,new THREE.Vector3());lk=mid.clone().lerp(new THREE.Vector3(0,16.9,3.6),.36*s(GR.grab+.1,GR.up,t));}
    else if(t<GR.let){const u=s(GR.roar+.1,GR.let,t);want=near.clone().lerp(new THREE.Vector3(S*6.5,18.5,17),u);lk=mid.clone().lerp(new THREE.Vector3(0,16.9,3.6),.3*(1-u));}
    else{const u=s(GR.let,GR.hit-.02,t);want=new THREE.Vector3(S*6.5,18.5,17).lerp(far,u);lk=mid;if(t>GR.hit)want.lerp(new THREE.Vector3(T.x+S*1.9,T.y+1.35,T.z+2.5),s(GR.hit+.1,GR.pop+.1,t));}
    const k=1-Math.exp(-dt*(t<GR.grab?6:t<GR.let?12:30));G.cam.lerp(want,k);G.look.lerp(lk,1-Math.exp(-dt*(t<GR.let?14:40)));
    /* never in a hand */const v=_rgB.copy(G.cam).sub(G.look),L=v.length();v.divideScalar(L);let l=L;for(const c of B.hands){if(c.held)continue;const r=BH_SIZE[c.z]*.55+.3,q=_rgC.copy(c.P).sub(G.look),a=q.dot(v);if(a<1.2||a>l+r)continue;const o=Math.sqrt(Math.max(0,q.lengthSq()-a*a));if(o<r&&a<l+r&&Math.abs(a-l)<r)l=Math.max(1.6,a-r);}
    const p=grW(_rgC.copy(G.look).addScaledVector(v,l));camera.position.copy(p);camera.up.copy(grD(grUp(G.look)));camera.lookAt(grW(G.look));}
  else{/* through his own eyes */const S=LITTLE.S,ey=t>=GR.hit?Math.max(.22,1.55*Math.min(1.12,G.sy)):1.55+(1.18-1.55)*s(GR.shut,GR.grab+.1,t),p=_rgB.set(0,ey,t<GR.hit?.04:0).applyQuaternion(G.q).add(G.p).clone(),face=new THREE.Vector3(0,16.6+.5*Math.sin(t*3),2.6);let L=G.look,F,U=_rgA.set(0,1,0).applyQuaternion(G.q).clone();
    if(t<GR.shut)F=G.look0||(G.look0=G.look.clone());else if(t<GR.wind)F=face.clone().lerp(p.clone().add(new THREE.Vector3(0,-1.9,-3)),.28*(1-s(GR.up,GR.up+.2,t))+.12);else if(t<GR.hit)F=G.T.clone().addScaledVector(grUp(G.T),.2);else F=p.clone().addScaledVector(_rgC.set(-G.T.x,0,-G.T.z).normalize(),4).addScaledVector(grUp(G.T),t<GR.pop?1.1+.3*Math.sin((t-GR.hit)*5):1.6);
    L.lerp(F,1-Math.exp(-dt*(t<GR.wind?13:t<GR.hit?20:22)));if(t>GR.let-.05&&t<GR.hit){U.copy(grUp(p)).applyAxisAngle(_rgC.copy(L).sub(p).normalize(),1.5*(1-(t-GR.let)/(GR.hit-GR.let)));}else if(t>=GR.hit)U.copy(grUp(p)).applyAxisAngle(_rgC.copy(L).sub(p).normalize(),t<GR.pop?.30:.30*Math.exp(-(t-GR.pop)*4)*Math.cos((t-GR.pop)*13));
    G.cu.lerp(U,1-Math.exp(-dt*16)).normalize();camera.position.copy(grW(p));camera.up.copy(grD(G.cu));camera.lookAt(grW(L));}
  if(shake>0){const k=shake*(fp.tp?.10:.055);camera.position.x+=(Math.random()-.5)*k;camera.position.y+=(Math.random()-.5)*k;camera.position.z+=(Math.random()-.5)*k;}tpEye.copy(fp.p).multiplyScalar(R+fp.y+1.5);}
const GR_NEAR=S=>new THREE.Vector3(S*4.6,17.9,12.9);
/* the other hands make room for the picture: out of the line between the camera and his face, and off the way down */
{const d0=bossHandsDraw;bossHandsDraw=function(){const B=BOSS,G=B.grab;if(G&&G.cam&&!BHST.noRoom){const t=G.t,k=dvS(GR.grab,GR.up-.1,t)*(1-dvS(GR.hit,GR.end,t));if(k>0){const E=fp&&fp.tp?GR_NEAR(G.side):new THREE.Vector3(0,17,9),F=new THREE.Vector3(0,16.9,2.5);for(const h of B.hands){if(h.held||h.a&&h.a.set)continue;const r=BH_SIZE[h.z]*.5;
    for(const[a,b,w]of[[E,F,2.6],[G.H0,G.to.P,1.6]]){const d=new THREE.Vector3().subVectors(b,a),u=Math.max(0,Math.min(1,_rgB.copy(h.P).sub(a).dot(d)/d.lengthSq())),q=_rgB.copy(h.P).sub(_rgC.copy(a).addScaledVector(d,u)),l=q.length()||1,m=r+w-l;if(m>0){if(Math.abs(q.x)<.3)q.x+=h.i%2?.6:-.6;q.z*=.3;h.P.addScaledVector(q.normalize(),m*k);}}}}}d0();};}
/* when he opens his mouth wide the clouds under his chin sink out of its way */
{const c0=bossClouds;bossClouds=function(dt){const B=BOSS,k=Math.max(0,Math.min(1,(B.jaw.value-.045)/.2))*(B.dead?0:1);if(!k)return c0(dt);const P=B.cl.puffs,H=P.map(p=>[p.h,p.s]);for(const p of P){const a=p.a+p.w*B.t,z=Math.cos(a)*p.r,x=Math.sin(a)*p.r;if(z>-2&&Math.abs(x)<6.5){const top=p.h+p.s*.85,d=k*Math.max(0,top-7.6)*Math.min(1,(z+2)/2);p.h-=d*.8;p.s*=1-.05*d;}}c0(dt);P.forEach((p,i)=>{p.h=H[i][0];p.s=H[i][1];});};}
/* ---- his body ---- */
function grPose(G){const t=G.t,s=dvS,S=LITTLE.S,f=t*27,held=t>GR.shut&&t<GR.let,o={pi:0,pid:0,ab:.2,el:.5,kick:0,flut:0,spread:.03,yaw:0,pit:0,ub:[0,0,0],sy:G.sy,an:0};
  if(t<GR.shut){/* he sees it coming */const u=s(.04,.16,t);o.pi=1.2*u;o.pid=.25*Math.sin(f);o.ab=.2+.7*u;o.pit=.25*u;o.yaw=.8*u*(G.mir?1:-1);o.sy=1-.10*u;}
  else if(held){const r=s(GR.up+.1,GR.up+.25,t)*(1-s(GR.roar-.12,GR.roar,t)),w=1-.6*r;/* arms free above the fist, beating on it and waving; legs running on the spot */
    o.pi=(1.55+.35*Math.sin(f*.55))*(1-r)+2.75*r;o.pid=(.85*Math.sin(f))*w;o.ab=.55+.25*Math.sin(f*.7)*w;o.el=.75-.55*r;o.kick=.18+.2*Math.sin(f*.8);o.flut=.95*Math.sin(f*1.1);o.spread=.05;o.ub=[-.22*r,.22*Math.sin(f*.6)*w,.20*Math.sin(f*.45)*w];o.yaw=.35*Math.sin(f*.5)*w;o.pit=.55*r+.12*Math.sin(f*.9)*w;o.an=.4;}
  else if(t<GR.hit){o.pi=2.5+.3*Math.sin(f*1.4);o.pid=.6*Math.sin(f*1.7);o.ab=.7;o.el=.15;o.kick=.2;o.flut=1.0*Math.sin(f*1.8);o.spread=.12;o.pit=.4;o.an=.5;}
  else if(t<GR.pop){o.pi=.1;o.ab=1.35;o.el=.1;o.spread=.16;o.pit=.2;}
  else{const v=t-GR.pop,q=Math.exp(-v*2);o.pi=.5*q;o.ab=.25+.6*q;o.el=.4;o.yaw=.85*Math.sin(v*24)*s(.12,.25,v)*(1-s(.42,.52,v));o.ub=[.1*q,.18*Math.sin(v*24)*q,.12*Math.sin(v*11)];o.pit=-.1;}
  o.mouth=t<GR.shut?5:t<GR.hit?2:t<GR.pop?5:3;return o;}
/* ---- hooks ---- */
{const u0=updateCamera;updateCamera=function(dt){const B=BOSS;if(B.grab&&fp){try{grTick(Math.min(dt,.05));}catch(e){console.error('grab',e);grEnd(true);}if(B.grab||fp)return;}u0(dt);
    const O=B.grOut;if(O){O.t+=dt/.55;if(O.t>=1||!fp)B.grOut=null;else{const k=1-O.t*O.t*(3-2*O.t);camera.position.lerp(O.p,k);camera.quaternion.slerp(O.q,k);}}};}
{const a0=avatarUpdate;avatarUpdate=function(dt){a0(dt);const G=BOSS.grab;if(G&&fp&&avatar.visible){avatar.position.copy(grW(G.p));avatar.quaternion.copy(G.q).premultiply(_rgQ.setFromRotationMatrix(BOSS.g.matrixWorld));}};}
{const z0=zenSt;zenSt=function(st){const r=z0(st),G=BOSS.grab;if(G){r.speed=0;r.run=0;r.air=false;r.swim=false;r.flip=null;r.roll=null;r.wr=null;r.dv=grPose(G);}return r;};}
{const h0=littleHeld;littleHeld=function(T,dt,st){h0(T,dt,st);const m=st.dv&&st.dv.mouth;if(m!=null){if(T.grM==null)T.grM=T.U.uMouth.value;T.U.uMouth.value=m;/* the wind of his roar */if(BOSS.grab&&T===TOON.av){const G=BOSS.grab,r=dvS(GR.up+.1,GR.up+.25,G.t)*(1-dvS(GR.roar-.12,GR.roar,G.t));if(r>0){T.head.rotateX(-.10*r+.05*r*Math.sin(G.t*70));}}}else if(T.grM!=null){T.U.uMouth.value=T.grM;T.grM=null;}};}
{const s0=fpStep;fpStep=function(dt,fw,st){if(BOSS.grab)return;s0(dt,fw,st);};}
{const f0=fpInteract;fpInteract=function(...a){if(BOSS.grab)return;return f0(...a);};}
{const m0=bossMelee;bossMelee=function(sw){return BOSS.grab?false:m0(sw);};}
{const u0=bossHandUnder;bossHandUnder=function(){return BOSS.grab?null:u0();};}
{const h0=hurt;hurt=function(...a){const B=BOSS;if(B.live&&(B.grab||B.safeT>B.t))return false;return h0(...a);};}
{const b0=bossHitEye;bossHitEye=function(e,w){const was=e.shut;b0(e,w);const B=BOSS;if(!was&&e.shut/* on Normal and Hard an eye takes more than one blow: only the one that shuts it brings the hand */&&!B.dead&&!B.grab&&B.eyes.some(x=>!x.shut)&&bossGrab(e)){B.fling=null;B.lunge=0;}};}
{const s0=bossSetup;bossSetup=function(st){s0(st);BOSS.grab=null;BOSS.safeT=0;BOSS.grOut=null;if(BOSS.live)try{grMake();}catch(e){console.error('grab',e);}};}
{const t0=bossTick;bossTick=function(dt){t0(dt);grStars(dt);};}
