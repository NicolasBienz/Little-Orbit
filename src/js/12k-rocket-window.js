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
  const kx=-.16,ka=kx/Rz,knob=new THREE.Mesh(new THREE.SphereGeometry(.022,12,8),mat);knob.name='WinBit';knob.position.set(Rz*Math.sin(ka)+.0,WIN_Y-.02,Rz*Math.cos(ka)+.03).sub(H);piv.add(knob);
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
function cabinDeep(mdl,on){const c=mdl&&mdl.getObjectByName('Cabin');if(!c)return;const s=on?1.75:1;c.scale.set(s,s,1);c.position.set(0,on?WIN_Y*(1-s):0,on?-.4:0);}

/* ---------- squeezing through: a cartoon squash done on the character's vertices. Anything near the window's plane is
   pinched toward the middle of the opening (never wider than the hole), the part that has gone in piles up inside like an
   accordion instead of poking out the back of the rocket, and the part still outside springs back to its full size ---------- */
const SQZ={uSqOn:{value:0},uSqW:{value:new V3()},uSqN:{value:new V3(0,0,1)},uSqR:{value:GLASS_R*.82},uSqK:{value:.42},uSqD:{value:.45}};
const SQZ_GLSL=`if(uSqOn>0.){vec4 wp=modelMatrix*vec4(transformed,1.);vec3 q=wp.xyz-uSqW;float d=dot(q,uSqN);vec3 l=q-d*uSqN;
  float f=(1.-smoothstep(.03,.45,d))*uSqOn;l*=mix(1.,uSqK,f);
  float L=length(l),lim=mix(1e3,uSqR,(1.-smoothstep(0.,.12,abs(d)))*uSqOn);if(L>lim)l*=lim/L;
  if(d<0.)d=mix(d,-uSqD*(1.-exp(d/uSqD)),uSqOn);
  wp.xyz=uSqW+l+d*uSqN;transformed=(inverse(modelMatrix)*wp).xyz;}
`;
function sqzPatch(T){if(!T)return;T.root.traverse(o=>{if(!o.isMesh||!o.material)return;const m0=o.material;if(m0.userData.sqz)return;
  const ob=m0.onBeforeCompile,ck=m0.customProgramCacheKey,m=m0.clone();m.userData.sqz=1;
  m.onBeforeCompile=(sh,r)=>{if(ob&&ob!==THREE.Material.prototype.onBeforeCompile)ob.call(m0,sh,r);Object.assign(sh.uniforms,SQZ);
    sh.vertexShader='uniform float uSqOn,uSqR,uSqK,uSqD;uniform vec3 uSqW,uSqN;\n'+sh.vertexShader.replace('#include <project_vertex>',SQZ_GLSL+'#include <project_vertex>');};
  m.customProgramCacheKey=()=>(ck?ck.call(m0):'')+'|sqz';o.material=m;});}
function sqzSet(on,W,N){SQZ.uSqOn.value=on;if(W)SQZ.uSqW.value.copy(W);if(N)SQZ.uSqN.value.copy(N);}
/* a hand reaching for a point in the world: the glove goes there, the arm hose bends to follow */
function reachHand(T,i,pt,k=1){const sx=i?-1:1;T.root.updateMatrixWorld(true);const inv=T.root.matrixWorld.clone().invert();
  const sho=new V3(sx*.2,.33,0).applyMatrix4(T.body.matrixWorld).applyMatrix4(inv),to=pt.clone().applyMatrix4(inv),hand=T.gl[i].position.clone().lerp(to,k);
  const L=sho.distanceTo(hand),mx=.62;if(L>mx)hand.copy(sho).addScaledVector(hand.clone().sub(sho).normalize(),mx);
  const elbow=sho.clone().lerp(hand,.5).add(new V3(sx*.08,-.06,0));bendHose(T.arms[i],sho,hand,elbow);T.gl[i].position.copy(hand);}
