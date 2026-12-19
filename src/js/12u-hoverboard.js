/* ---------- the hoverboard: a cartoon board that floats a hand's width off the ground ----------
   Build it (House > Rides), walk up to it and press E to hop on. It glides twice as fast as you run (Shift), over grass,
   floors and water alike, banking into turns; E again hops off and it waits, bobbing, where you left it.
   Made here in code: a chunky teal deck with turned-up nose and tail, yellow rails, a purple belly, two orange stripes,
   and two hover pads with glowing cyan rings and a soft glow underneath; a dark ink outline round the deck and pads.
   Model frame: long along +Z (the way you ride), deck top at y = 0 of the inner group */
const BOARD={SPEED:12,H:.3,LEN:1.05,W:.36,ride:null,yaw:0,bank:0};
const BOARD_INK=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uW:{value:.016}},
  vertexShader:`uniform float uW;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*uW,1.);}`,fragmentShader:`void main(){gl_FragColor=vec4(.07,.05,.06,1.);}`});
/* the deck: a box cut into a stadium (round ends), its nose and tail bent up */
const BOARD_DECK=(()=>{const L=BOARD.LEN,W=BOARD.W,T=.055,r=W/2,g=new THREE.BoxGeometry(W,T,L,6,1,28),P=g.attributes.position,C=[];
  const top=new THREE.Color(0x2ec4b6),rim=new THREE.Color(0xffcc33),belly=new THREE.Color(0x6b3fa0),N=g.attributes.normal;
  for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const e=Math.max(0,Math.abs(z)-(L/2-r)),half=Math.sqrt(Math.max(0,r*r-e*e));
    x=x/(W/2)*Math.max(.02,half);const bend=Math.max(0,Math.abs(z)-.3);y+=bend*bend*1.6-T/2;P.setXYZ(i,x,y,z);
    const ny=N.getY(i),c=ny>.5?top:ny<-.5?belly:rim;C.push(c.r,c.g,c.b);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return g;})();
const BOARD_M={deck:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.05}),stripe:new THREE.MeshStandardMaterial({color:0xff7a2f,roughness:.5}),
  pad:new THREE.MeshStandardMaterial({color:0x3a3d4a,roughness:.45,metalness:.3}),ring:new THREE.MeshBasicMaterial({color:0x7ff9ff})};
function boardMake(rec){const G=new THREE.Group(),inner=new THREE.Group();G.add(inner);
  const deck=new THREE.Mesh(BOARD_DECK,BOARD_M.deck);inner.add(deck);
  for(const z of[-.2,.2]){const s=new THREE.Mesh(new THREE.BoxGeometry(BOARD.W*.86,.006,.05),BOARD_M.stripe);s.position.set(0,.002,z);inner.add(s);}
  const glows=[];
  for(const z of[-.3,.3]){const pad=new THREE.Mesh(new THREE.CylinderGeometry(.11,.13,.06,24),BOARD_M.pad);pad.position.set(0,-.085,z);inner.add(pad);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.1,.016,8,28),BOARD_M.ring);ring.rotation.x=Math.PI/2;ring.position.set(0,-.118,z);inner.add(ring);
    const gm=new THREE.MeshBasicMaterial({color:0x6ff7ff,transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false}),gl=new THREE.Mesh(new THREE.CircleGeometry(.2,24),gm);
    gl.rotation.x=Math.PI/2;gl.position.set(0,-.16,z);inner.add(gl);glows.push(gl);}
  /* ink outline round the deck and pads */
  inner.children.filter(m=>m.isMesh&&(m.geometry===BOARD_DECK||m.geometry.type==='CylinderGeometry')).forEach(m=>{const k=new THREE.Mesh(m.geometry,BOARD_INK);m.add(k);});
  inner.traverse(o=>{if(o.isMesh)o.castShadow=o.material!==BOARD_INK&&!glows.includes(o);});
  /* parked over water, it floats over the surface instead of on the lake bed */
  let lift=0;if(rec&&rec.p&&typeof waterDist==='function'){const d=new V3(...rec.p).normalize();if(waterDist(d)<0)lift=Math.max(0,-.35-groundH(d));}
  const ph=Math.random()*6;G.userData.board=inner;
  G.userData.anim=t=>{const riding=BOARD.ride&&BOARD.ride.o===G;if(!riding){inner.position.y=BOARD.H+lift+.04*Math.sin(t*2.1+ph);inner.rotation.set(.03*Math.sin(t*1.3+ph),0,.04*Math.sin(t*1.7+ph));}
    const k=.38+.12*Math.sin(t*9+ph)+(riding?.2:0);glows.forEach(g=>{g.material.opacity=k;g.scale.setScalar(1+.08*Math.sin(t*9+ph));});};
  return G;}
/* the board you're standing next to (within 1.8 m), if any */
function boardNear(){if(!fp||BOARD.ride)return null;let best=null,bd=1.8;
  for(const[k,it]of Object.entries(state.items)){if(it.type!=='hoverboard'||it.bp)continue;const d=new V3(...it.p).distanceTo(fp.p)*R;if(d<bd){bd=d;best=k;}}return best;}
function boardOn(key){const o=objs.items.get(key),rec=state.items[key];if(!o||!rec)return;
  BOARD.ride={key,o,rec};fp.board=1;fp.vy=0;fp.roll=null;fp.wr=null;
  const f=new V3(...(rec.f||fp.f.toArray()));f.addScaledVector(fp.p,-f.dot(fp.p));if(f.lengthSq()>1e-6)fp.f.copy(f.normalize());
  try{ctone([[0,180],[.35,620]],{type:'triangle',g:.08,vib:[14,30]});}catch(e){}
  toast('On the hoverboard · glide with WASD (twice your running speed) · E to hop off');}
function boardOff(){const B=BOARD.ride;BOARD.ride=null;if(fp){fp.board=0;fp.vy=0;}if(!B)return;
  const rec=state.items[B.key];if(rec&&fp){rec.p=fp.p.toArray();rec.f=fp.f.clone().addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize().toArray();
    removeObj('items',B.key);addObj('items',B.key,rec);commit();}
  try{ctone([[0,560],[.3,170]],{type:'triangle',g:.07,vib:[14,30]});}catch(e){}}
/* every frame while riding: the board under your feet, turned the way you face, banking into turns and tipping its nose
   up as you speed off. The save keeps up with it, so it's where you left it even if you leave mid-ride */
function boardTick(dt){const B=BOARD.ride;if(!B)return;if(!fp||!state.items[B.key]||!objs.items.get(B.key)){BOARD.ride=null;if(fp)fp.board=0;return;}
  const o=objs.items.get(B.key);if(o!==B.o)B.o=o;const up=fp.p,fw=fp.f.clone().addScaledVector(up,-fp.f.dot(up)).normalize(),rt=new V3().crossVectors(up,fw);
  const yaw=Math.atan2(fw.dot(basisAt(up)[1]),fw.dot(basisAt(up)[0])),dy=Math.atan2(Math.sin(yaw-BOARD.yaw),Math.cos(yaw-BOARD.yaw));BOARD.yaw=yaw;
  const speed=lastBoardP?lastBoardP.distanceTo(fp.p)*R/Math.max(dt,1e-3):0;lastBoardP=fp.p.clone();
  BOARD.bank+=(Math.max(-.45,Math.min(.45,-dy/Math.max(dt,1e-3)*.06))-BOARD.bank)*Math.min(1,dt*6);
  o.position.copy(up).multiplyScalar(R+fp.y-BOARD.H);o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt,up,fw));
  const inner=o.userData.board;if(inner){inner.position.y=BOARD.H+.015*Math.sin(performance.now()/180);inner.rotation.set(-Math.min(.12,speed/BOARD.SPEED*.1),0,BOARD.bank);}
  const rec=B.rec;rec.p=up.toArray();rec.f=fw.toArray();}
let lastBoardP=null;
/* height while riding: a hand's width over whatever is below (ground, a floor, or the water's surface) */
function boardHover(dt,gh,surf){const top=Math.max(fpGround(fp.p,fp.y,.6),gh),base=waterDist(fp.p)<0?Math.max(top,surf):top,want=base+BOARD.H;
  fp.y+=(want-fp.y)*Math.min(1,dt*12);fp.vy=0;fp.gnd=fp.y;fp.wr=null;fp.roll=null;}
