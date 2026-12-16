/* ---------- first-person hands: 1930s cartoon gloves gripping the tool (blender/gloves/make_grip_glove.py) ----------
   Two gloved hands on the handle of the axe and the pickaxe, flat cartoon shading with a thick ink outline, three stitch
   lines on the back, rolled cuffs, and black rubber-hose arms running out of view. They're children of the tool, so they
   follow every swing. Glove frame (three.js): the handle along +Y through the origin, the forearm along -X, back of the hand +Z */
var FPH={tpl:null,done:new Set()};
loadModel('gripglove','gripglove.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry=floatGeo(o.geometry.clone());o.geometry.applyMatrix4(o.matrixWorld);o.geometry.computeVertexNormals();}});FPH.tpl=sc;});
/* the hand-drawn look: two flat tones with a crisp edge (no soft gradient, no shine), pen hatching in the shadow, and a
   thick ink outline whose width wobbles like a pen line. Colours are given as they should appear on screen */
const DRAWN_V=`varying vec3 vN,vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
const DRAWN_F=`uniform vec3 uCol,uShade,uInk;varying vec3 vN,vV;
void main(){vec3 n=normalize(vN);if(dot(n,vV)<0.)n=-n;   /* always the side you're looking at */float d=dot(n,normalize(vec3(-.35,.35,.87)));
  float s=smoothstep(.2,.27,d);vec3 c=mix(uShade,uCol,s);
  float h=1.-s,st=fract((gl_FragCoord.x-gl_FragCoord.y)/9.);c=mix(c,uInk,step(st,.14)*step(.5,h)*.5);
  gl_FragColor=vec4(c,1.);}`;
function drawnMat(col,shade){return new THREE.ShaderMaterial({uniforms:{uCol:{value:new THREE.Color(col)},uShade:{value:new THREE.Color(shade)},uInk:{value:new THREE.Color('#15100d')}},vertexShader:DRAWN_V,fragmentShader:DRAWN_F,side:THREE.DoubleSide});}
const INK_PEN=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uW:{value:.0095}},
  vertexShader:`uniform float uW;void main(){vec3 p=position;float w=uW*(.7+.45*sin(p.x*95.+p.y*61.)*sin(p.z*83.+p.y*37.)+.15*sin(p.y*210.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p+normalize(normal)*w,1.);}`,
  fragmentShader:`void main(){gl_FragColor=vec4(.08,.06,.05,1.);}`});
const GLOVE_M=drawnMat('#fffdf3','#c3c7d6'),ARM_M=drawnMat('#2b221d','#120d0b');
function fpHand(){const g=new THREE.Group(),T=FPH.tpl;
  T.traverse(o=>{if(!o.isMesh)return;if(o.name==='GripLines'){g.add(new THREE.Mesh(o.geometry,new THREE.MeshBasicMaterial({color:0x15100d})));return;}
    g.add(new THREE.Mesh(o.geometry,INK_PEN),new THREE.Mesh(o.geometry,GLOVE_M));});
  /* the arm: a black rubber hose from inside the cuff back along the forearm, curving down out of view */
  const curve=new THREE.CatmullRomCurve3([new V3(-.1,0,0),new V3(-.15,-.06,.04),new V3(-.18,-.24,.1),new V3(-.19,-.55,.18)]);
  const arm=new THREE.TubeGeometry(curve,24,.02,10,false);g.add(new THREE.Mesh(arm,ARM_M),new THREE.Mesh(arm,INK_PEN));
  g.traverse(o=>{o.frustumCulled=false;});return g;}
/* where the hands sit on the handle (tool units: the grip is at 0, the butt end at -.13) and which way the forearms point */
/* the right hand high on the handle with its arm from the bottom right; the left hand (a mirror image) down near the end
   with its arm from the bottom left, the way you'd really hold an axe or a pickaxe with both hands */
const FPH_POSE=[{y:.27,ry:-.5,m:1},{y:.04,ry:.6,m:-1}];
function fpHandsAttach(){if(!FPH.tpl)return;
  for(const vm of[typeof AXE!=='undefined'&&AXE.vm,typeof PICK!=='undefined'&&PICK.vm]){if(!vm||FPH.done.has(vm))continue;const tool=vm.children[0];if(!tool)continue;
    for(const P of FPH_POSE){const h=fpHand();h.position.y=P.y;h.rotation.y=P.ry;h.scale.set(1.35*P.m,1.35,1.35);h.userData.fpHand=1;tool.add(h);}
    FPH.done.add(vm);}}
