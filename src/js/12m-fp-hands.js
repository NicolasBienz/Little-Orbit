/* ---------- first-person hands: the player's own Blender model (blender/userhands/hands.fbx → prep.py) ----------
   Two white cartoon gloves gripping a stick. prep.py removes the stick (the real axe or pickaxe handle takes its place)
   and splits off the forearm stub below the cuff ring. Here the hands are placed in front of the camera the way they
   were modelled (seen from the front, the cut-off bottom of the model just below the bottom of the screen), and the
   tool's resting pose is worked out so its handle runs exactly where the stick was. The hands are children of the tool,
   so they follow every swing. Model frame (three.js): +Y up, +Z towards the viewer, the bottom of the model at y = 0 */
var FPH={tpl:null,done:new Set()};
loadModel('userhands','userhands.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry=floatGeo(o.geometry.clone());o.geometry.applyMatrix4(o.matrixWorld);o.geometry.computeVertexNormals();}});FPH.tpl=sc;});
/* the hand-drawn look: one flat colour (no shading at all, no shine) and a thick ink outline whose width wobbles like a
   pen line. uEdge also inks the grooves between fingers and around the thumb, where the surface turns away from you.
   The stick in the model stays in the mesh (cutting it out left holes and scraps): anything closer to the stick's axis
   than uR*1.12 is painted the colour of the real handle, which runs through the same place, with an ink line where the
   gloves meet it, and the outline skips it */
const STICK_GLSL=`uniform vec3 uP0,uD;uniform float uR;float stickR(vec3 p){return length(cross(p-uP0,uD));}`;
const DRAWN_V=`varying vec3 vN,vV,vP;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
/* ...but only where the gloves are: past them (STICK_END, in handle radii from uP0) the painted stick is left out and you see the real handle, which can bend (12c) */
const DRAWN_F=`#define STICK_END 6.7
uniform vec3 uCol,uInk,uHaft;uniform float uEdge;varying vec3 vN,vV,vP;${STICK_GLSL}
void main(){if(uR>0.&&stickR(vP)<uR*1.12&&dot(vP-uP0,uD)>uR*STICK_END)discard;vec3 n=normalize(vN);float f=dot(n,normalize(vV));
  float e=uEdge>0.?1.-smoothstep(uEdge-.06,uEdge+.02,abs(f)):0.;vec3 c=mix(uCol,uInk,e);
  if(uR>0.){float r=stickR(vP),k=uR*1.12,w=fwidth(r);/* the handle: lit from the same side as the tool, with a little bark */vec3 q=(vP-uP0)/uR;float a=dot(q,uD);q-=uD*a;float g=.5+.5*sin(q.x*4.3+q.z*3.7+1.6*sin(a*.9)+.7*sin(a*2.3));
    vec3 h=uHaft*(.62+.62*max(0.,dot(n,vec3(.424,.707,.566))))*(.80+.30*g);c=r<k?h:mix(uInk,c,smoothstep(k+uR*.06,k+uR*.06+w,r));}
  gl_FragColor=vec4(c,1.);}`;
function drawnMat(col,edge,stick,haft){return new THREE.ShaderMaterial({uniforms:{uCol:{value:new THREE.Color(col)},uInk:{value:new THREE.Color('#15100d')},uEdge:{value:edge||0},
  uHaft:{value:new THREE.Color(haft||'#1d1612')},uP0:{value:stick?stick.p0:new V3()},uD:{value:stick?stick.d:new V3(0,1,0)},uR:{value:stick?stick.R:0}},
  vertexShader:DRAWN_V,fragmentShader:DRAWN_F,side:THREE.DoubleSide,extensions:{derivatives:true}});}
function penMat(w,stick){return new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uW:{value:w},uP0:{value:stick?stick.p0:new V3()},uD:{value:stick?stick.d:new V3(0,1,0)},uR:{value:stick?stick.R:0}},
  vertexShader:`uniform float uW;varying vec3 vP;void main(){vec3 p=position;vP=p;float w=uW*(.7+.45*sin(p.x*95.+p.y*61.)*sin(p.z*83.+p.y*37.)+.15*sin(p.y*210.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p+normalize(normal)*w,1.);}`,
  fragmentShader:`varying vec3 vP;${STICK_GLSL}void main(){if(uR>0.&&stickR(vP)<uR*1.25)discard;gl_FragColor=vec4(.08,.06,.05,1.);}`});}
/* the same shape in the outline's mask (12c, toolOutlinePass) */
function gloveMaskMat(st){return new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{uP0:{value:st.p0},uD:{value:st.d},uR:{value:st.R}},vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 vP;${STICK_GLSL}void main(){if(stickR(vP)<uR*1.12&&dot(vP-uP0,uD)>uR*6.7)discard;gl_FragColor=vec4(0.,1.,0.,1.);}`});}
const INK_PEN=penMat(.0055);
const ARM_M=drawnMat('#2b221d');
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
function fpHand(local,haft){const g=new THREE.Group();
  /* the stick's axis in the baked geometry's frame */
  const st={p0:UH.p0.clone().applyMatrix4(local),d:UH.d.clone().transformDirection(local),R:UH.R*new V3().setFromMatrixScale(local).x};
  const glove=drawnMat('#fffdf3',.14,st,haft),ink=penMat(.0055,st),mk=gloveMaskMat(st);
  /* the model's own bit of right forearm (UHArm, and the lid on its cut end, below y .05) is left out: the hose comes out of the cuff itself */
  FPH.tpl.traverse(o=>{if(!o.isMesh||o.name==='UHArm')return;const g0=o.geometry,P=g0.attributes.position,I=g0.index,ix=[],lid=i=>P.getX(i)>0&&P.getY(i)<.05;for(let i=0;i<I.count;i+=3){const a=I.getX(i),b=I.getX(i+1),c=I.getX(i+2);if(!(lid(a)&&lid(b)&&lid(c)))ix.push(a,b,c);}
    const geo=g0.clone().setIndex(ix).applyMatrix4(local);geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo,ink),new THREE.Mesh(geo,glove));});
  g.traverse(o=>{o.frustumCulled=false;if(o.material===glove)o.userData.maskH=mk;});return g;}
function fpHandsAttach(){if(!FPH.tpl)return;
  const I=uhToolIdle();
  for(const[vm,K,haft]of[[typeof AXE!=='undefined'&&AXE.vm,typeof AXE_VM!=='undefined'&&AXE_VM,'#4f321e'],[typeof PICK!=='undefined'&&PICK.vm,typeof PICK_VM!=='undefined'&&PICK_VM,'#4a3628'],...swtVMs()]){
    if(!vm||!K||FPH.done.has(vm))continue;const tool=vm.children[0];if(!tool)continue;
    K.idle.p.copy(I.p);K.idle.q.copy(I.q);if(K.off)K.idle.p.add(K.off);
    /* hands in the tool's own frame: undo the tool's resting pose (and its .6 scale), then apply the camera placement */
    const G=new THREE.Matrix4().compose(I.p,I.q,new V3(.6,.6,.6)),local=G.invert().multiply(uhCamMatrix(new THREE.Matrix4()));
    const h=fpHand(local,haft);h.userData.fpHand=1;h.userData.local=local;tool.add(h);FPH.done.add(vm);}}
/* the arms: black rubber hoses from each wrist (the cut-off bottom of the model) back to a shoulder below the screen.
   They're out of view while the tool rests, and stretch cartoon-style to follow the hands through a swing */
const UH_WRIST=[new V3(.155,.155,-.05),new V3(-.32,.0,.08)],UH_SHOULDER=[new V3(.2,-.34,.05),new V3(-.16,-.34,.05)];
const INK_ARM=INK_PEN.clone();INK_ARM.uniforms.uW.value=.0034;
const _ud=new V3(),_ud2=new V3(),_uc=new THREE.Matrix4();
const FPA={r:.0155,arms:[],w:[new V3(),new V3()]};
function fpArmsTick(held){
  const vm=held==='axe'&&typeof AXE!=='undefined'?AXE.vm:held==='pickaxe'&&typeof PICK!=='undefined'?PICK.vm:swtHand(held);
  const h=vm&&vm.visible&&vm.children[0]&&vm.children[0].children.find(c=>c.userData.fpHand);
  if(!FPA.arms.length)for(let i=0;i<2;i++){const a=new THREE.Mesh(invhHose(),ARM_M),k=new THREE.Mesh(a.geometry,INK_ARM);a.add(k);a.frustumCulled=k.frustumCulled=false;a.visible=false;vmCam.add(a);FPA.arms.push(a);}
  if(h&&typeof fpArmCol==='function')ARM_M.uniforms.uCol.value.copy(fpArmRgb());
  FPA.arms.forEach((a,i)=>{a.visible=!!h;if(!h)return;
    h.updateWorldMatrix(true,false);const w=UH_WRIST[i].clone().applyMatrix4(h.userData.local);h.localToWorld(w);vmCam.worldToLocal(w);
    /* one soft curve: out of the glove the way the forearm points (the model's own "down"), then easing to the shoulder below the
       screen, so the arm never folds back on itself or kinks at the cuff, whatever the hands are doing */
    const s=UH_SHOULDER[i],d=_ud.set(0,-1,0).transformDirection(h.userData.local);d.transformDirection(h.matrixWorld);d.transformDirection(_uc.copy(vmCam.matrixWorld).invert());
    /* the same hose as the inventory's arms (12z4): its points are moved, nothing is made anew */
    const L=Math.min(.3,w.distanceTo(s)*.42);invhHoseSet(a.geometry,w.clone().addScaledVector(d,-.008),w.clone().addScaledVector(d,L),s.clone().add(_ud2.set(0,L*.5,-L*.35)),s,FPA.r,FPA.r);});}

/* drawing the first-person view: the tool first, then the gloves and arms on top of it (their own depth only). The
   handle is a slightly crooked branch while the gloves were shaped round a straight stick, so drawn together the two cut
   into each other: glove white showing on the handle, the handle poking out between the fingers. Drawn in this order, the
   gloves always close round the handle. `mask` (optional): [tool material, glove material] for the outline's mask */
function vmParts(){const tool=[],hand=[];for(const g of vmCam.children){if(!g.visible)continue;if(typeof FPA!=='undefined'&&FPA.arms.includes(g)){g.traverse(o=>{if(o.isMesh)hand.push(o);});continue;}
    g.traverse(o=>{if(!o.isMesh||!o.visible)return;let h=false;for(let a=o;a;a=a.parent)if(a.userData.fpHand){h=true;break;}(h?hand:tool).push(o);});}return{tool,hand};}
/* under water they get a little of the sea's light (SEA, 00): as if a few metres down, however deep you are, so that you always see what you hold */
function vmRenderPass(mask){const w=!mask&&typeof ATL!=='undefined'&&ATL.on&&ATL.under&&fp&&fp.y<0;SEA.l[0]=w?.8+Math.min(4,-fp.y*.3):0;try{vmDraw(mask);}finally{SEA.l[0]=0;}}
function vmDraw(mask){const{tool,hand}=vmParts(),swap=[],hid=[];
  if(mask){for(const o of tool){if(o.userData.ink){hid.push(o);continue;}swap.push([o,o.material]);o.material=o.userData.maskM||(o.parent&&o.parent.userData.smear?TO.mS:mask[0]);}
    for(const o of hand){if(o.material&&o.material.side===THREE.BackSide){hid.push(o);continue;}swap.push([o,o.material]);o.material=o.userData.maskH||mask[1];}hid.forEach(o=>o.visible=false);}
  hand.forEach(o=>{if(o.visible){o.userData._v=1;o.visible=false;}});renderer.render(vmScene,vmCam);
  renderer.clearDepth();hand.forEach(o=>{if(o.userData._v){o.visible=true;delete o.userData._v;}});
  tool.forEach(o=>{if(o.visible){o.userData._t=1;o.visible=false;}});if(hand.length)renderer.render(vmScene,vmCam);tool.forEach(o=>{if(o.userData._t){o.visible=true;delete o.userData._t;}});
  if(mask){for(const[o,m]of swap)o.material=m;hid.forEach(o=>o.visible=true);}}
