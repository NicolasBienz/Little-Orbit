/* ---------- first-person hands: the player's own Blender model (blender/userhands/hands.fbx → prep.py) ----------
   Two white cartoon gloves gripping a stick. prep.py removes the stick (the real axe or pickaxe handle takes its place)
   and splits off the forearm stub below the cuff ring. Here the hands are placed in front of the camera the way they
   were modelled (seen from the front, the cut-off bottom of the model just below the bottom of the screen), and the
   tool's resting pose is worked out so its handle runs exactly where the stick was. The hands are children of the tool,
   so they follow every swing. Model frame (three.js): +Y up, +Z towards the viewer, the bottom of the model at y = 0 */
var FPH={tpl:null,done:new Set()};
loadModel('userhands','userhands.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry=floatGeo(o.geometry.clone());o.geometry.applyMatrix4(o.matrixWorld);o.geometry.computeVertexNormals();}});FPH.tpl=sc;});
/* the hand-drawn look: one flat colour (no shading at all, no shine) and a thick ink outline whose width wobbles like a
   pen line. uEdge also inks the grooves between fingers and around the thumb, where the surface turns away from you */
const DRAWN_V=`varying vec3 vN,vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
const DRAWN_F=`uniform vec3 uCol,uInk;uniform float uEdge;varying vec3 vN,vV;
void main(){vec3 n=normalize(vN);float f=dot(n,normalize(vV));
  float e=uEdge>0.?1.-smoothstep(uEdge-.06,uEdge+.02,abs(f)):0.;
  gl_FragColor=vec4(mix(uCol,uInk,e),1.);}`;
function drawnMat(col,edge){return new THREE.ShaderMaterial({uniforms:{uCol:{value:new THREE.Color(col)},uInk:{value:new THREE.Color('#15100d')},uEdge:{value:edge||0}},vertexShader:DRAWN_V,fragmentShader:DRAWN_F,side:THREE.DoubleSide});}
const INK_PEN=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uW:{value:.0055}},
  vertexShader:`uniform float uW;void main(){vec3 p=position;float w=uW*(.7+.45*sin(p.x*95.+p.y*61.)*sin(p.z*83.+p.y*37.)+.15*sin(p.y*210.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p+normalize(normal)*w,1.);}`,
  fragmentShader:`void main(){gl_FragColor=vec4(.08,.06,.05,1.);}`});
const GLOVE_M=drawnMat('#fffdf3',.14),ARM_M=drawnMat('#2b221d');
/* the stick in the model (prep.py prints these): a point on its axis, its direction, radius, and where along it the
   hands begin and end */
const UH={p0:new V3(-.2096,.1602,.0336),d:new V3(.5918,.798,-.1138).normalize(),R:.0891,s0:-.283,s1:.575};
/* where the model sits in front of the camera (viewmodel camera space: x right, y up, -z ahead): the point at the
   bottom centre of the model, how much it leans back (radians), and its size. The size makes the stick exactly as thick
   as the real handle (.02 tool units at .6 scale), so the handle fills the hands. BUTT is how far along the stick, in
   model units, the end of the handle sits (below the hands, out of view) */
const UH_CAM={p:new V3(.04,-.115,-.18),lean:-.3,yaw:.1,s:.012*1.04/UH.R,butt:-.75};
const _uhM=new THREE.Matrix4();
function uhCamMatrix(out){return out.compose(UH_CAM.p,new THREE.Quaternion().setFromEuler(new THREE.Euler(UH_CAM.lean,UH_CAM.yaw,0)),new V3(UH_CAM.s,UH_CAM.s,UH_CAM.s));}
/* the tool's resting pose that puts its handle along the stick, the head pointing the same way as before */
function uhToolIdle(){const M=uhCamMatrix(_uhM),H=UH.d.clone().transformDirection(M),butt=UH.p0.clone().addScaledVector(UH.d,UH_CAM.butt).applyMatrix4(M);
  return {p:butt.addScaledVector(H,.13*.6),q:axeQ(H,new V3(-.75,.5,-.3))};}
function fpHand(local){const g=new THREE.Group();
  FPH.tpl.traverse(o=>{if(!o.isMesh)return;const geo=o.geometry.clone().applyMatrix4(local);geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo,INK_PEN),new THREE.Mesh(geo,o.name==='UHArm'?ARM_M:GLOVE_M));});
  g.traverse(o=>{o.frustumCulled=false;});return g;}
function fpHandsAttach(){if(!FPH.tpl)return;
  const I=uhToolIdle();
  for(const[vm,K]of[[typeof AXE!=='undefined'&&AXE.vm,typeof AXE_VM!=='undefined'&&AXE_VM],[typeof PICK!=='undefined'&&PICK.vm,typeof PICK_VM!=='undefined'&&PICK_VM]]){
    if(!vm||!K||FPH.done.has(vm))continue;const tool=vm.children[0];if(!tool)continue;
    K.idle.p.copy(I.p);K.idle.q.copy(I.q);
    /* hands in the tool's own frame: undo the tool's resting pose (and its .6 scale), then apply the camera placement */
    const G=new THREE.Matrix4().compose(I.p,I.q,new V3(.6,.6,.6)),local=G.invert().multiply(uhCamMatrix(new THREE.Matrix4()));
    const h=fpHand(local);h.userData.fpHand=1;h.userData.local=local;tool.add(h);FPH.done.add(vm);}}
/* the arms: black rubber hoses from each wrist (the cut-off bottom of the model) back to a shoulder below the screen.
   They're out of view while the tool rests, and stretch cartoon-style to follow the hands through a swing */
const UH_WRIST=[new V3(.15,.03,-.13),new V3(-.32,.0,.08)],UH_SHOULDER=[new V3(.2,-.34,.05),new V3(-.16,-.34,.05)];
const INK_ARM=INK_PEN.clone();INK_ARM.uniforms.uW.value=.0034;
const FPA={arms:[],w:[new V3(),new V3()]};
function fpArmsTick(held){
  const vm=held==='axe'&&typeof AXE!=='undefined'?AXE.vm:held==='pickaxe'&&typeof PICK!=='undefined'?PICK.vm:null;
  const h=vm&&vm.visible&&vm.children[0]&&vm.children[0].children.find(c=>c.userData.fpHand);
  if(!FPA.arms.length)for(let i=0;i<2;i++){const a=new THREE.Mesh(new THREE.BufferGeometry(),ARM_M),k=new THREE.Mesh(a.geometry,INK_ARM);a.add(k);a.frustumCulled=k.frustumCulled=false;a.visible=false;vmCam.add(a);FPA.arms.push(a);}
  FPA.arms.forEach((a,i)=>{a.visible=!!h;if(!h)return;
    h.updateWorldMatrix(true,false);const w=UH_WRIST[i].clone().applyMatrix4(h.userData.local);h.localToWorld(w);vmCam.worldToLocal(w);
    const s=UH_SHOULDER[i],m=w.clone().lerp(s,.5);m.y=Math.min(m.y,w.y)-.03;   // sag a little like a hose
    const g=new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(w.clone().addScaledVector(s.clone().sub(w).normalize(),-.006),m,s),16,.011,8,false);
    a.geometry.dispose();a.geometry=g;a.children[0].geometry=g;});}
