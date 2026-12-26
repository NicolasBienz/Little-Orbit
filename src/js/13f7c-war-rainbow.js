/* ---------- the rainbow over the plaza (13f7c) ---------- the user's little film: you (as you've dressed yourself) on the left, General Nap on the right, a rainbow behind. Words are the user's, don't change them.
   wzRainbow(E, done): E = the general (13f7). RBW.fin(P) -> shots played after "Say that again?". Bodies: E.film(T, P) sets his pose (13f2's wzPose calls it), your mouth is TOON.av.U.uMouth. Test: wzRainbowDev(shot, k). */
var RBW={on:false,m:null,fin:null};
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),S=Math.sin,sm=k=>{k=Math.min(1,Math.max(0,k));return k*k*(3-2*k);};
/* the bow itself: seven soft bands, a paler one outside, fading at the feet */
const bowMake=()=>{const g=new THREE.RingGeometry(.70,1.22,160,1,-.12,Math.PI+.24),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uA:{value:0},uT:{value:0}},vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float uA,uT;vec3 h(float t){vec3 c=clamp(abs(fract(vec3(t*.80)+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.);return pow(c,vec3(.8));}
   void main(){float r=length(v),a=atan(v.y,v.x),q=(1.-r)/.20,o=(r-1.07)/.13;float n=.92+.08*sin(a*9.+uT*.3)*sin(a*23.-uT*.2);vec3 c=vec3(0.);float k=0.;
    if(q>0.&&q<1.){c=h(q);k=smoothstep(0.,.14,q)*smoothstep(1.,.80,q)*.80;}else if(o>0.&&o<1.){c=h(1.-o);k=smoothstep(0.,.25,o)*smoothstep(1.,.75,o)*.20;}else if(q>=1.){c=vec3(1.);k=.07*smoothstep(1.5,1.,q);}
    k*=uA*n*smoothstep(-.10,.28,v.y);if(k<.004)discard;gl_FragColor=vec4(c*1.05,k);\n#include <colorspace_fragment>\n}`});const o=new THREE.Mesh(g,m);o.renderOrder=2;o.frustumCulled=false;return o;};
window.wzRainbow=(E,done)=>{if(!fp||RBW.on||CIN.on)return;const d=WF.hd,h=WF.hh.clone().addScaledVector(E.p,-WF.hh.dot(E.p)).normalize(),r=V().crossVectors(h,E.p).normalize(),g=E.p.clone().multiplyScalar(R),A=(x,y,z)=>g.clone().addScaledVector(r,x).addScaledVector(E.p,y).addScaledVector(h,z);
  /* he stands on the right, you on the left; both turn a little to the camera, which looks out over the plaza's edge */
  const P={A,E,r,h,up:E.p.clone(),g,GX:1.7,say:null,look:0,t:0};RBW.on=true;const h0=E.h.clone(),ph0=E.ph0,p1=wzAt(E.p,h,-P.GX,0);fp.p.copy(p1);fp.y=null;fp.vy=0;try{setHeld&&0;}catch(e){}
  const faceMe=()=>{fp.p.copy(p1);fp.f.copy(P.look>.5?h.clone().addScaledVector(r,.35):r.clone().addScaledVector(h,-.42)).addScaledVector(p1,-fp.f.dot(p1)).normalize();fp.pitch=P.look>.5?.25:0;};
  const faceHim=()=>{E.h.copy(P.hlook>.5?h.clone().addScaledVector(r,-.4):r.clone().negate().addScaledVector(h,-.42)).normalize();E.ph0=wzAt(E.p,E.h,0,30);};
  const U=()=>TOON.av&&TOON.av.U&&TOON.av.U.uMouth,m0=U()?U().value:0;
  E.film=(T,Q)=>{const t=P.t,q=P.him||0;E.nap=0;P.dn=(P.dn||0)+((P.think?0:1)-(P.dn||0))*.12;/* his hands hang by his sides, but for the moment he thinks */if(P.dn>.5&&Q&&Q.H){Q.H(T,1,.46,-.42,.10+.02*S(t*1.4));Q.H(T,-1,.46,-.42,.10-.02*S(t*1.4));}P.tk=(P.tk||0)+((P.think||0)-(P.tk||0))*.08;T.hx-=.38*P.tk;T.rz+=.10*P.tk;T.hx+=-.02+.10*(P.hlook||0)*-1.6;T.lid=q?Math.max(.12,T.lid||0):.42;T.mo=q&&P.say==='him'?.30+.45*Math.abs(S(t*11))*Math.abs(S(t*4.3+1)):.04;T.br=(P.brow||0);T.hy=(T.hy||0)+(P.hy||0);T.rz=(T.rz||0)+.03*S(t*1.1);};
  if(!RBW.m)RBW.m=bowMake();const B=RBW.m;scene.add(B);B.scale.setScalar(74);B.position.copy(A(.6,-26,118));B.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(r.clone().negate(),E.p,V().crossVectors(r.clone().negate(),E.p)));
  const tick=(k,dt)=>{P.t+=dt;faceMe();faceHim();B.material.uniforms.uA.value=Math.min(1,B.material.uniforms.uA.value+dt*.8);B.material.uniforms.uT.value=P.t;const u=U();if(u){const s=CIN.sub;u.value=P.say==='me'&&s&&s.i<s.s.length?(S(P.t*21)>.15?2:S(P.t*13)>0?5:m0):m0;}};
  const me='You',him='General Nap',say=(w,f)=>()=>{P.say=w;P.him=w==='him'||P.wake?1:0;if(f)f();},c=(e0,e1,t0,t1,f0,f1)=>{const q=cinCam(A(...e0),A(...e1),A(...t0),A(...t1),f0,f1);return k=>({...q(k),up:P.up});},X=-P.GX;P.wake=1;
  /* the last shot */
  const p2=wzAt(E.p,h,-1.42,.62),cv=$('c'),grade=n=>{cv.style.filter=n===2?'brightness(0)':n?'saturate(.42) brightness(.62) contrast(1.14) sepia(.28) hue-rotate(150deg)':'';};
  const endT=(k,dt)=>{tick(k,dt);P.et+=dt;const t=P.et,T=TOON.av&&TOON.av.U,to=sm((t-1.0)/1.5),inn=sm((t-2.9)/1.2);B.visible=false;
    fp.p.copy(p2);fp.y=.30+.03*inn;fp.vy=0;fp.f.copy(h).multiplyScalar(-1).addScaledVector(r,-.30+.45*to).addScaledVector(p2,-fp.f.dot(p2));fp.f.addScaledVector(p2,-fp.f.dot(p2)).normalize();
    P.yaw=P.ys*(1.0*(1-to)-.30*to);P.pit=-.02-.16*inn+.05*S(t*1.2);if(T){T.uLid.value=.16+.36*sm((t-.7)/1.2)+.12*inn;const w=P.end===2?P.st=(P.st||0)+dt:9;T.uMouth.value=w>.12&&w<1.25?(S(w*24)>.55?2:S(w*17+1)>0?5:4):4;}};
  P.ys=1;P.yaw=0;P.pit=0;
  const Q=[
   {T:3.4,in:.7,do:say(null),cam:c([-.75,1.55,-4.7],[-.85,1.5,-3.9],[-.85,2.6,0],[-.85,1.6,0],54,46),tick},
   {T:4.4,say:[me,'I\'m sure you\'ve seen a lot of suffering in this place,'],do:say('me'),cam:c([.35,1.45,-2.2],[.15,1.40,-1.95],[X,1.18,0],[X,1.18,0],36,33),tick},
   {T:4.0,say:[me,'but look, there is a rainbow today.'],do:say('me',()=>{P.look=1;P.hlook=1;fp.emote=0;}),cam:c([-.85,1.15,-4.4],[-.85,1.0,-4.9],[-.75,1.9,0],[-.6,3.0,0],50,56),tick},
   {T:3.3,say:[me,'It\'s a sign I will fix this.'],do:say('me',()=>{P.look=0;P.hlook=0;}),cam:c([-.35,1.35,-1.7],[-.55,1.32,-1.45],[X,1.22,0],[X,1.22,0],34,30),tick},
   {T:5.6,say:[me,'It\'s too perfect to be a coincidence, how many have you seen in your life?'],do:say('me'),cam:c([-.85,1.5,-4.0],[-.85,1.45,-3.5],[-.85,1.35,0],[-.85,1.35,0],42,40),tick},
   {T:2.0,do:say(null,()=>{P.brow=.5;P.think=1;}),cam:c([-1.55,1.65,-1.75],[-1.4,1.62,-1.6],[0,1.62,0],[0,1.62,0],38,35),tick},
   {T:2.8,say:[him,'Rainbows? Six'],do:say('him',()=>{P.brow=0;P.think=0;}),cam:c([-1.4,1.62,-1.6],[-1.3,1.6,-1.48],[0,1.62,0],[0,1.62,0],35,33),tick},
   /* one shot like in the user's video: cold light, you further back on the left, the general big on the right. You look away, turn slowly to him with half-closed eyes, a smirk, lean in, and say it; then black */
   {T:3.3,do:say(null,()=>{P.end=1;P.et=0;P.wake=0;grade(1);}),cam:c([-.98,1.47,-1.52],[-1.0,1.46,-1.46],[-.80,1.42,0],[-.82,1.42,0],44,43),tick:endT},
   {T:2.5,say:[me,'say that again?'],do:say('me',()=>{P.end=2;}),cam:c([-1.0,1.46,-1.46],[-1.02,1.46,-1.41],[-.82,1.42,0],[-.84,1.42,0],43,42),tick:endT},
   {T:1.1,do:say(null,()=>{P.end=3;grade(2);cinSubShow(null);if(!CIN.skip){boomSnd('bass-rumble-short',{rate:.8,g:.8});}}),cam:c([-1.02,1.46,-1.41],[-1.02,1.46,-1.41],[-.84,1.42,0],[-.84,1.42,0],42,42),tick:endT}];
  if(RBW.fin)Q.push(...RBW.fin(P,{c,tick,say,X}));
  RBW.P=P;cinPlay(Q,{done(){RBW.on=false;grade(0);B.visible=true;{const T=TOON.av&&TOON.av.U;if(T)T.uLid.value=0;}fp.p.copy(p1);fp.y=null;delete E.film;E.h.copy(h0);E.ph0=ph0;scene.remove(B);B.material.uniforms.uA.value=0;const u=U();if(u)u.value=m0;fp.emote=null;fp.pitch=0;PW.S('sparta').rbw=1;PW.save();if(done)done();}});};
{const z0=zenSt;zenSt=function(st){const r=z0(st),P=RBW.on&&RBW.P;if(P&&TOON.av){/* nothing out there changes his pose in the film */Object.assign(r,{trip:null,eat:null,wr:null,wall:0,flip:null,roll:null,air:false,vy:0,swim:false,speed:0,run:0});r.dv=r.sj=undefined;TOON.av.air=0;}if(P&&P.end&&TOON.av){r.emote=null;r.headYaw=P.yaw;r.headPitch=P.pit;}return r;};}
}
