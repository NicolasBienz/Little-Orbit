/* ---------- first-person hands: 1930s cartoon gloves gripping the tool (blender/gloves/make_grip_glove.py) ----------
   Two gloved hands on the handle of the axe and the pickaxe, flat cartoon shading with a thick ink outline, three stitch
   lines on the back, rolled cuffs, and black rubber-hose arms running out of view. They're children of the tool, so they
   follow every swing. Glove frame (three.js): the handle along +Y through the origin, the forearm along -X, back of the hand +Z */
var FPH={tpl:null,done:new Set()};
loadModel('gripglove','gripglove.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.geometry.applyMatrix4(o.matrixWorld);o.geometry.computeVertexNormals();}});FPH.tpl=sc;});
const FPH_INK=inkMat(.006);
function fpHand(){const g=new THREE.Group(),T=FPH.tpl,geo=n=>T.getObjectByName(n).geometry;
  for(const n of['GripGlove','GripCuff']){const m=new THREE.Mesh(geo(n),toonMat('#fbfbf6')),o=new THREE.Mesh(geo(n),FPH_INK);g.add(o,m);}
  g.add(new THREE.Mesh(geo('GripLines'),new THREE.MeshBasicMaterial({color:0x0b0908})));
  /* the arm: a black rubber hose from inside the cuff back along the forearm, curving down out of view */
  const curve=new THREE.CatmullRomCurve3([new V3(-.1,0,0),new V3(-.15,-.06,.04),new V3(-.18,-.24,.1),new V3(-.19,-.55,.18)]);
  const arm=new THREE.Mesh(new THREE.TubeGeometry(curve,24,.02,10,false),toonMat('#16110e'));g.add(arm,new THREE.Mesh(arm.geometry,FPH_INK));
  g.traverse(o=>{o.frustumCulled=false;});return g;}
/* where the hands sit on the handle (tool units: the grip is at 0, the butt end at -.13) and which way the forearms point */
const FPH_POSE=[{y:.25,ry:-.5},{y:.1,ry:-.5}];
function fpHandsAttach(){if(!FPH.tpl)return;
  for(const vm of[typeof AXE!=='undefined'&&AXE.vm,typeof PICK!=='undefined'&&PICK.vm]){if(!vm||FPH.done.has(vm))continue;const tool=vm.children[0];if(!tool)continue;
    for(const P of FPH_POSE){const h=fpHand();h.position.y=P.y;h.rotation.y=P.ry;h.scale.setScalar(1.35);h.userData.fpHand=1;tool.add(h);}
    FPH.done.add(vm);}}
