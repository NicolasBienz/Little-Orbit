/* ---------- the porthole opens: the glass swings out on a hinge at its side, with a little knob to pull it by ----------
   The frame (MetalRim) stays on the hull; only the pane moves. Built once per rocket model, the first time it's needed */
var HINGE={mdl:null,a:0,v:0,tg:0,clunk:false};
const WIN_Y=.56,WIN_OPEN=1.9;
function rkHinge(mdl){if(mdl.userData.hinge)return mdl.userData.hinge;
  const Rz=GLASS_C.z,ax=GLASS_R/Rz,H=new V3(Rz*Math.sin(ax),WIN_Y,Rz*Math.cos(ax)),piv=new THREE.Group();piv.name='WinHinge';piv.position.copy(H);mdl.add(piv);mdl.updateMatrixWorld(true);
  for(const n of['Glass','GlassCracked','GlassReal']){const o=mdl.getObjectByName(n);if(o&&o.parent!==piv&&o.parent===mdl)piv.attach(o);}
  const rim=mdl.getObjectByName('MetalRim'),mat=rim?rim.material:new THREE.MeshStandardMaterial({color:0x9aa3ac,metalness:.6,roughness:.35});
  /* the hinge knuckles on the frame, and a knob on the far side of the pane */
  for(const dy of[-.11,.11]){const k=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.06,10),mat);k.name='WinBit';k.position.set(H.x+.01,WIN_Y+dy,H.z+.01);mdl.add(k);}
  const kx=-.16,ka=kx/Rz,knob=new THREE.Mesh(new THREE.SphereGeometry(.022,12,8),mat);knob.name='WinBit';knob.position.set(Rz*Math.sin(ka)+.0,WIN_Y-.02,Rz*Math.cos(ka)+DOME_H*.6+.012).sub(H);piv.add(knob);
  return mdl.userData.hinge={piv,knob,H};}
function hingeTo(mdl,tg){if(!mdl)return;rkHinge(mdl);if(HINGE.mdl!==mdl){HINGE.mdl=mdl;HINGE.a=mdl.userData.hinge.piv.rotation.y;HINGE.v=0;}
  if(tg>HINGE.tg+.01)try{tone(330,190,.35,'sawtooth',.025);noise(.25,900,3,.05,'bandpass');}catch(e){}/* a rusty creak */
  if(tg<HINGE.tg-.01)HINGE.clunk=true;HINGE.tg=tg;}
function hingeTick(dt){const M=HINGE.mdl;if(!M)return;const P=M.userData.hinge;if(!P)return;dt=Math.min(dt,.05);
  /* a springy swing: it overshoots a touch and settles; shutting ends in a clunk */
  HINGE.v+=(HINGE.tg-HINGE.a)*dt*70;HINGE.v*=Math.pow(.02,dt);HINGE.a+=HINGE.v*dt;
  if(HINGE.tg===0&&HINGE.a<0){HINGE.a=0;HINGE.v=Math.abs(HINGE.v)*.25;if(HINGE.clunk){HINGE.clunk=false;try{noise(.1,500,1,.18,'lowpass');tone(160,90,.1,'square',.05);}catch(e){}}}
  P.piv.rotation.y=HINGE.a;}
const knobWorld=mdl=>{const P=rkHinge(mdl);mdl.updateMatrixWorld(true);return P.knob.getWorldPosition(new V3());};
/* the dark backing disc behind the glass sits close to it; while you climb through, it moves further back so there's room */
function cabinDeep(mdl,on){const c=mdl&&mdl.getObjectByName('Cabin');if(!c)return;c.scale.z=on?2.4:1;{const s=mdl.getObjectByName('SeatG');if(s)s.visible=!on;}}

/* ---------- squeezing through: a cartoon squash done on the character's vertices, in the window's own frame (uSqN out of the window, uSqS
   sideways, uSqU up; d = how far out). Going through, he is never wider than the hole; just outside it he bulges against the ring; what's
   inside is folded up like an accordion and kept inside the hull (uSqH: the hull is a round tube), so nothing can poke out of the rocket.
   What's outside wriggles in a wave running along him (uSqA: sideways, up and down, phase). uSqX: his arms stay out of all this (braced on the hull).
   Stuck (uSqF 0..1): whatever part of him is in the ring swells until it fills the whole hole like a cork, right up to the rim all the way round, and rolls out over it
   (uSqB: how far over the rim, the crease between his cheeks, how far they stick out). The ring is bent round the hull, so 'in the ring' is measured from that curve.
   It works because his middle runs exactly through the window's middle (dvMid in 12s6).
   Armour (SQZ_SUIT) would come through the skin there: the rim strips what's round his chest and hips up inside (on the way out only what's in the ring), plates on his legs tuck in under him ---------- */
const SQZ={uSqOn:{value:0},uSqW:{value:new V3()},uSqN:{value:new V3(0,0,1)},uSqS:{value:new V3(1,0,0)},uSqU:{value:new V3(0,1,0)},uSqR:{value:GLASS_R*.84},uSqH:{value:.42},uSqG:{value:0},uSqX:{value:0},uSqA:{value:new V3()},uSqF:{value:0},uSqB:{value:new V3()},uSqHm:{value:new THREE.Matrix4()},uSqHi:{value:new THREE.Matrix4()}};
const SQZ_CORE=`float sqW;vec3 sqNr=vec3(0.);vec3 q=wp.xyz-uSqW;float d=dot(q,uSqN);vec2 l=vec2(dot(q,uSqS),dot(q,uSqU));float k=uSqOn*(1.-uSqX*SQZ_ARM);
  float sc=uSqH/.42,g=smoothstep(.02,.55,d);l+=vec2(uSqA.x*sin(uSqA.z-d*5.),uSqA.y*sin(uSqA.z*1.31+1.-d*4.3))*g*k;
  l*=1.+uSqG*k*smoothstep(.0,.07,d)*(1.-smoothstep(.10,.34,d))*(1.-smoothstep(.19,.28,length(l)));
  float L=length(l),lim=d>0.?mix(uSqR,.9,smoothstep(0.,.20*sc,d)):mix(uSqR,.34*sc,smoothstep(0.,.22*sc,-d)),L2=L<lim*.7?L:lim*(1.-.3*exp(-(L-lim*.7)/(lim*.3)));l*=mix(1.,L2/max(L,1e-4),k);
  sqW=0.;if(uSqF>0.){float r=uSqR*1.02,o=d/sc+(.42-sqrt(max(.0,.1764-min(l.x*l.x/(sc*sc),.1))))-.020,w=uSqF*k*smoothstep(-.17,-.07,o)*(1.-smoothstep(.085,.20,o));
#ifdef SQZ_SUIT
    if(aPart>7.5){float a=uSqF*k*(1.-smoothstep(.05,.11,o-uSqB.y*9.));l*=mix(1.,min(1.,uSqR*.8/max(length(l),1e-4)),a*smoothstep(-.24,-.06,o));d=mix(d,min(d,-.12*sc),a);w=0.;}
#endif
    if(w>0.){float M=length(l),u=M/(r*.40),q=u/pow(1.+u*u*u*u,.25);vec2 n=l/max(M,1e-4);
      float ov=smoothstep(.0,.045,o)*(1.-smoothstep(.075,.20,o)),cr=exp(-n.x*n.x*7.)*step(0.,n.y);
      float T=(r+uSqB.x*sc*ov*(1.-.30*uSqB.y*cr))*q+M*.03;l=mix(l,n*T,w);
#ifdef SQZ_SUIT
      l*=1.-.2*w;
#endif
      float pk=1.-min(1.,T*T/(r*r*1.9));
      d+=w*sc*smoothstep(-.03,.05,o)*(uSqB.z*pk-uSqB.y*.045*exp(-l.x*l.x/(sc*sc*.0011))*smoothstep(-.10,.06,l.y/sc));sqW=w;
      sqNr=normalize((n.x*uSqS+n.y*uSqU)*mix(1.,.55,smoothstep(.04,.10,o))+uSqN*(smoothstep(.015,.10,o)*1.1-.0));}}
  if(d<0.){d=mix(d,-.52*sc*(1.-exp(d/(.52*sc))),k);float h=uSqH-.03*sc,c=h+.02*sc+d,w=max(uSqR,sqrt(max(0.,h*h-c*c)));l.x=mix(l.x,clamp(l.x,-w,w),k);}
  wp.xyz=uSqW+l.x*uSqS+l.y*uSqU+d*uSqN;`;
const SQZ_GLSL=`if(uSqOn>0.){vec4 wp=modelMatrix*vec4(transformed,1.);${SQZ_CORE}transformed=(inverse(modelMatrix)*wp).xyz;
#if !defined(FLAT_SHADED) && defined(USE_SQN)
  if(sqW>0.)vNormal=normalize(mix(vNormal,mat3(viewMatrix)*sqNr,sqW*.85));
#endif
}
`;
/* what he wears on his head (hats, helmets) stays put on the head beneath it: every point goes with the point of his head it stands over (uSqHm: a ball of
   radius 1 → his head in the world, uSqHi back), as far off it as before. Squashed by its own place instead, a hat came loose from him. Inside, a brim
   wider than the rocket is folded in, or it comes out through the hull */
const SQZ_HEADF=`vec3 sqzF(vec3 w0){vec4 wp=vec4(w0,1.);${SQZ_CORE.replace('SQZ_ARM','0.')}return wp.xyz;}
vec3 sqzOn(vec3 w){vec3 u=(uSqHi*vec4(w,1.)).xyz;float L=max(length(u),1e-3);vec3 n=u/L,h=sqzF((uSqHm*vec4(n,1.)).xyz),g=sqzF((uSqHm*vec4(n*.8,1.)).xyz),t=h-g;
  vec3 q=h+t/max(length(t),1e-5)*length(mat3(uSqHm)*n)*(L-1.)-uSqW;float d=dot(q,uSqN),sc=uSqH/.42;if(d<0.){float D=max(d,-.68*sc),r=uSqH-.05*sc,c=r+.02*sc+D,m=max(uSqR,sqrt(max(0.,r*r-c*c))),x=dot(q,uSqS);q+=uSqOn*((D-d)*uSqN+(clamp(x,-m,m)-x)*uSqS);}return uSqW+q;}
`,SQZ_HEAD='transformed=(inverse(modelMatrix)*vec4(sqzOn((modelMatrix*vec4(transformed,1.)).xyz),1.)).xyz;';
function sqzPatch(T){if(!T)return;const wn=new Set(),su=new Set(T.armO||[]);if(T.head)T.head.traverse(o=>wn.add(o));T.root.traverse(o=>{if(!o.isMesh||!o.material)return;const hat=wn.has(o),suit=su.has(o),m0=o.material;if(m0.userData.sqz)return;
  const ob=m0.onBeforeCompile,ck=m0.customProgramCacheKey,m=m0.clone();m.userData.sqz=1;if(m0.defines)m.defines={...m0.defines};/* clone() leaves these out */
  m.onBeforeCompile=(sh,r)=>{if(ob&&ob!==THREE.Material.prototype.onBeforeCompile)ob.call(m0,sh,r);Object.assign(sh.uniforms,SQZ);
    const little=sh.vertexShader.includes('attribute float aPart');
    sh.vertexShader=(/varying vec3 vNormal|<normal_pars_vertex>/.test(sh.vertexShader)?'#define USE_SQN\n':'')+(suit&&little?'#define SQZ_SUIT\n':'')+'uniform float uSqOn,uSqR,uSqH,uSqG,uSqX,uSqF;uniform vec3 uSqW,uSqN,uSqS,uSqU,uSqA,uSqB;uniform mat4 uSqHm,uSqHi;\n'+sh.vertexShader.replace('void main() {',SQZ_HEADF+'void main() {').replace('#include <project_vertex>',hat?'if(uSqOn>0.)'+SQZ_HEAD+'\n#include <project_vertex>':(little?'float sqArm=max(step(2.5,aPart)*step(aPart,6.5),step(abs(aPart),.5)*smoothstep(-.10,-.15,-abs(position.x+.0255)+.0)*smoothstep(.62,.56,position.y)*smoothstep(.2,.26,position.y));\n':'')+(little?'if(uSqOn>0.&&aPart>6.5&&aPart<7.5)'+SQZ_HEAD+'else ':'')+SQZ_GLSL.replace('SQZ_ARM',little?'sqArm':'0.')+'#include <project_vertex>');};
  m.customProgramCacheKey=()=>(ck?ck.call(m0):'')+'|sqz5'+(hat?'h':suit?'s':'');o.material=m;});}
/* where his head is now, for what sits on it; after toonAnim, once he's in place */
function sqzHead(T){const h=T&&T.head;if(!h)return;h.updateWorldMatrix(true,false);const r=.203*LITTLE.S/h.scale.x;SQZ.uSqHm.value.copy(h.matrixWorld).multiply(new THREE.Matrix4().makeTranslation(0,.27,0)).multiply(new THREE.Matrix4().makeScale(r,r,r));SQZ.uSqHi.value.copy(SQZ.uSqHm.value).invert();}
function sqzSet(on,W,N,U){SQZ.uSqOn.value=on;if(W)SQZ.uSqW.value.copy(W);if(N)SQZ.uSqN.value.copy(N);if(U){SQZ.uSqU.value.copy(U).addScaledVector(N,-U.dot(N)).normalize();SQZ.uSqS.value.crossVectors(SQZ.uSqU.value,N).normalize();}}
/* a hand reaching for a point in the world: the glove goes there, the arm hose bends to follow */
function reachHand(T,i,pt,k=1){const sx=i?-1:1;T.root.updateMatrixWorld(true);const inv=T.root.matrixWorld.clone().invert();
  const sho=new V3(sx*.2,.33,0).applyMatrix4(T.body.matrixWorld).applyMatrix4(inv),to=pt.clone().applyMatrix4(inv),hand=T.gl[i].position.clone().lerp(to,k);
  const L=sho.distanceTo(hand),mx=.62;if(L>mx)hand.copy(sho).addScaledVector(hand.clone().sub(sho).normalize(),mx);
  const elbow=sho.clone().lerp(hand,.5).add(new V3(sx*.08,-.06,0));bendHose(T.arms[i],sho,hand,elbow);T.gl[i].position.copy(hand);}
