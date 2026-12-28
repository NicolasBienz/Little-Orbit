/* ---------- inside the rocket: a cockpit you can walk about in ----------
   Bigger inside than out: the room is in real metres (models/ck_low.glb and ck_up.glb, blender/cockpit), shrunk by RI_K so it
   fits in the hull round the porthole. It has its own scene (riScene), drawn on top of the finished frame (riPass, from the loop):
   you see the world only through the window hole, and nothing outside can poke in. Frame: x, y up, front (window, console) +z,
   the origin in the middle of the pilot's deck; your right is -x.
   Walk with WASD (riStep), E uses what you look at (riTarget, riUse): the chair (sit; that's how a launch starts), the ladder on a
   rocket with two decks, the engine (say hello to the bird), the window (climb out), the horn. The big screen: aim the dot at it, left click
   flies to a recent world, right click opens the worlds menu (renderCock, screenClick). No hotbar and no items in here.
   P looks from outside, where nothing changed: your face in the porthole (CAB.me). 13j's first-Play scene uses the same room */
var riScene=new THREE.Scene();
const RI_K=.195,RI_WIN=new V3(0,2.08,1.5),RI_O=new V3(0,.56-RI_K*2.08,.422-RI_K*1.5),RI_UPY=2.9;
/* metres in the room → the rocket model's own units */
const riM=v=>new V3(v.x*RI_K+RI_O.x,v.y*RI_K+RI_O.y,v.z*RI_K+RI_O.z);
const RI_SEAT=new V3(0,1.27,-.05),RI_SEAT2=new V3(0,1.27,.13),RI_SCR=new V3(0,1.0655,.9132),RI_TILT=13*Math.PI/180;
const CK_EYE=riM(RI_SEAT),CK_P=riM(RI_SCR),CK_SW=1.16*RI_K,CK_SH=.87*RI_K,CK_W=1280,CK_H=960;
/* where Play lands (13zy-play-lands) */var PLD={on:false,pick:false};
const CK={cv:null,tex:null,g:null,scr:null,btns:[],hover:null},CAB={g:null,me:null};
var RI={root:new THREE.Group(),mroot:new THREE.Group(),low:null,up:null,P:{},on:false,mdl:null,two:false,fixed:true,
  x:0,z:0,deck:0,seat:null,tr:null,dest:null,tgt:null,bob:0,mv:0,t:0,last:0,lever:0,horn:9,eye:new V3(),fx:[]};
RI.root.matrixAutoUpdate=RI.mroot.matrixAutoUpdate=false;riScene.add(RI.root,RI.mroot);
const RI_M0=new THREE.Matrix4().compose(RI_O,new THREE.Quaternion(),new V3(RI_K,RI_K,RI_K));
/* ---- the look: flat colours with the corner shadows baked in (blender/cockpit), a warm ceiling lamp in cartoon steps, the sky's
   light from the window, and the sun itself: a round patch of sunlight through the porthole that travels over the floor and walls ---- */
var RI_U={uInv:{value:new THREE.Matrix4()},uEye:{value:new V3()},uLamp:{value:new V3(0,2.3,0)},uLampC:{value:new THREE.Color(.40,.35,.26)},uAmb:{value:new THREE.Color(.49,.475,.54)},
  uWin:{value:RI_WIN.clone()},uWinC:{value:new THREE.Color()},uSun:{value:new V3()},uSunC:{value:new THREE.Color()}};
var RI_MAT=new THREE.ShaderMaterial({vertexColors:true,uniforms:RI_U,
  vertexShader:`uniform mat4 uInv;varying vec3 vC,vN,vP;void main(){vC=color.rgb;mat4 m=uInv*modelMatrix;vP=(m*vec4(position,1.)).xyz;vN=mat3(m)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform vec3 uEye,uLamp,uLampC,uAmb,uWin,uWinC,uSun,uSunC;varying vec3 vC,vN,vP;
    float band(float x){return .6*smoothstep(-.02,.05,x)+.4*smoothstep(.44,.52,x);}
    void main(){vec3 n=normalize(vN),L=uLamp-vP;float d=length(L);L/=d;float lit=band(dot(n,L))/(1.+.07*d*d);
      vec3 W=uWin-vP;float wd=length(W);W/=wd;float wl=max(0.,dot(n,W))*max(0.,W.z)/(1.+.22*wd*wd);
      vec3 c=vC*(uAmb+uLampC*lit+uWinC*wl);
      if(uSun.z>.04&&vP.z<uWin.z-.03){vec2 q=vP.xy+uSun.xy*((uWin.z-vP.z)/uSun.z)-uWin.xy;c+=vC*uSunC*(1.-smoothstep(.53,.56,length(q)))*smoothstep(0.,.1,dot(n,uSun));}
      vec3 H=normalize(L+normalize(uEye-vP));c+=vec3(1.,.96,.86)*smoothstep(.972,.982,dot(n,H))*.045*lit;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`});
/* ink round things: a dark shell pushed out along the normals, about the same width on screen near and far (metres in the room) */
function riInk(u){return new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:u||RI_INKU,vertexShader:`uniform float uW,uK;void main(){vec4 v=modelViewMatrix*vec4(position,1.);float d=-v.z/uK,w=clamp(d*.0052,.0022,.013)*uW*(.8+.35*sin(position.x*31.+position.y*47.)*sin(position.z*39.+position.y*23.));gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*w,1.);}`,
  fragmentShader:`uniform vec3 uC;void main(){gl_FragColor=vec4(uC,1.);}`});}
var RI_INKU={uW:{value:1},uK:{value:RI_K},uC:{value:new THREE.Color(.012,.010,.018)}},RI_CHINK={uW:{value:1},uK:{value:RI_K},uC:{value:new THREE.Color(.012,.010,.018)}},RI_INKM=null,RI_IG={};
const RI_INKED=/^(Body|Chair|One|Two|Broken|Fixed|Dice|Fan|Bob|Valve|Lever)$/;
function riInkGeo(geo){let g=RI_IG[geo.uuid];if(g)return g;g=new THREE.BufferGeometry();g.setAttribute('position',geo.attributes.position);if(geo.index)g.setIndex(geo.index);smoothSeamNormals(g);return RI_IG[geo.uuid]=g;}
for(const n of['ck_low','ck_up'])loadModel(n,n+'.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(!o.isMesh)return;o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();
    const p=o.userData.pivot;if(p)o.geometry.translate(-p[0],-p[1],-p[2]);});
  /* the outlines' smooth normals take a moment to work out: get them ready while nothing much is going on */
  const todo=[];sc.traverse(o=>{if(o.isMesh&&RI_INKED.test(o.name))todo.push(o.geometry);});const step=()=>{const g=todo.shift();if(g){riInkGeo(g);setTimeout(step,250);}};setTimeout(step,n==='ck_low'?6000:9000);});
/* own: {mat, ink} for a room drawn somewhere else (the customizer, 12k4). Each room has its own colours, so its shapes share all but those */
function riGroup(name,own){const g=new THREE.Group(),P={},sc=MODEL[name];if(!sc)return{g,P};RI_INKM=RI_INKM||riInk();
  sc.traverse(o=>{if(!o.isMesh)return;const n=o.name,piv=o.userData.pivot,w=new THREE.Group(),glow=/^(Glow|Sweep)/.test(n);w.name=n;if(piv)w.position.set(...piv);g.add(w);
    const m=new THREE.Mesh(riOwnGeo(o.geometry),glow?new THREE.MeshBasicMaterial({vertexColors:true}):own?own.mat:RI_MAT);w.add(m);
    if(RI_INKED.test(n)){const k=new THREE.Mesh(riInkGeo(o.geometry),own?own.ink:n==='Chair'&&name==='ck_low'?riInk(RI_CHINK):RI_INKM);w.add(k);}
    P[n]={w,m,p:new V3(...(piv||[0,0,0])),ax:new V3(...(o.userData.axis||[0,1,0])).normalize()};});
  g.traverse(o=>{if(o.isMesh)o.raycast=()=>{};});return{g,P};}
function riOwnGeo(g){const n=new THREE.BufferGeometry();for(const k in g.attributes)n.setAttribute(k,g.attributes[k]);n.setIndex(g.index);n.userData.src=g;return n;}
const riTurn=(X,a)=>{if(X)X.w.quaternion.setFromAxisAngle(X.ax,a);};
/* ---- putting the room in the rocket, and taking it out ---- */
function riPlace(mdl){mdl.updateMatrixWorld(true);RI.root.matrix.copy(mdl.matrixWorld).multiply(RI_M0);RI.mroot.matrix.copy(mdl.matrixWorld);RI.root.updateMatrixWorld(true);RI.mroot.updateMatrixWorld(true);RI_U.uInv.value.copy(RI.root.matrixWorld).invert();}
/* the hanging lamps: a lit inside for each shade (from below you saw only its black outline), and only the bulb of the lamp that hangs there (one deck: the middle one, two decks: the one beside the hatch) */
function riShades(){const mk=(root,x,y,z)=>{const g=new THREE.CylinderGeometry(.049,.166,.126,28,3,true),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const k=(p.getY(i)+.063)/.126;c.push(1-.28*k,.90-.34*k,.66-.36*k);}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide}));m.position.set(x,y+.065,z);root.add(m);return m;};
  const G=RI.P.GlowL;if(!RI.shd){RI.shd=[mk(RI.low||RI.root,0,2.362,-.02),mk(RI.low||RI.root,.35,2.252,.10)];if(G){const q=G.m.geometry.attributes.position;RI.shd.p=q.array.slice();}}
  /* the middle of the ceiling under the upper floor was modelled face up: turned round (else you look at its black outline from below) */
  if(!RI.cei&&RI.P.Two){RI.cei=1;const S=new Set();RI.P.Two.w.traverse(m=>{const g=m.isMesh&&m.geometry;if(!g||S.has(g)||!g.index)return;S.add(g);const P=g.attributes.position,N=g.attributes.normal,I=g.index,A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3();for(let i=0;i<I.count;i+=3){const a=I.getX(i),b=I.getX(i+1),c=I.getX(i+2);A.fromBufferAttribute(P,a);B.fromBufferAttribute(P,b);C.fromBufferAttribute(P,c);if([A,B,C].some(q=>Math.abs(q.y-2.70)>.012||Math.hypot(q.x,q.z)>.36))continue;if((B.x-A.x)*(C.z-A.z)-(B.z-A.z)*(C.x-A.x)>=0)continue;I.setX(i+1,c);I.setX(i+2,b);for(const v of[a,b,c])N.setXYZ(v,0,-1,0);}I.needsUpdate=N.needsUpdate=true;});}
  if(RI.up&&!RI.shdU)RI.shdU=mk(RI.up,0,2.342,.05);RI.shd[0].visible=!RI.two;RI.shd[1].visible=!!RI.two;
  if(G&&RI.shd.p){RI.root.updateMatrixWorld(true);const q=G.m.geometry.attributes.position,M=RI.root.matrixWorld.clone().invert().multiply(G.m.matrixWorld),v=new THREE.Vector3(),x=RI.two?0:.35,y=RI.two?2.377:2.267,z=RI.two?-.02:.10;let f=-1;q.array.set(RI.shd.p);for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i).applyMatrix4(M);if(Math.hypot(v.x-x,v.y-y,v.z-z)<.1){if(f<0)f=i;q.setXYZ(i,q.getX(f),q.getY(f),q.getZ(f));}}q.needsUpdate=true;}}
function mountCabin(mdl,opt={}){unmountCabin();RI.mdl=mdl;RI.two=rkTwo(mdl)||rkTopKind()==='big';/* two decks come with level 3, whichever shell it wears */RI.fixed=opt.fixed!=null?opt.fixed:rkFixedKind()!=='patched';
  if(!RI.low&&MODEL.ck_low){const L=riGroup('ck_low');RI.low=L.g;RI.P=L.P;RI.root.add(L.g);riGlass();}
  if(RI.two&&!RI.up&&MODEL.ck_up){const U=riGroup('ck_up');RI.up=U.g;RI.PU=U.P;U.g.position.y=RI_UPY;RI.root.add(U.g);}
  const P=RI.P,vis=(n,on)=>{if(P[n])P[n].w.visible=on;};vis('One',!RI.two);vis('Two',RI.two);vis('Broken',!RI.fixed);vis('Fixed',RI.fixed);if(RI.up)RI.up.visible=RI.two;riShades();
  if(RI.pane){RI.pane.material=RI.fixed?RI.glassF:RI.glassB;RI.pane.geometry=RI.fixed?RI.gF:RI.gB;}
  if(!RI.hemi){RI.hemi=new THREE.HemisphereLight(0xfff6e6,0x9a88a8,2.1);RI.key=new THREE.DirectionalLight(0xffe9c8,1.6);RI.mroot.add(RI.hemi);RI.root.add(RI.key,RI.key.target);RI.key.position.set(.4,3,.8);RI.key.target.position.set(0,0,0);}
  Object.assign(RI,{deck:0,seat:null,tr:null,dest:null,tgt:null,bob:0,mv:0,x:-.62,z:-.85,on:true,last:performance.now()});RI_CHINK.uC.value.setRGB(.012,.010,.018);RI_CHINK.uW.value=1;
  try{riDress();}catch(e){console.warn('inside look',e);}
  /* you, behind the porthole: only shown when the camera is outside, so your face peers out of the window */
  const g=new THREE.Group();if(TOON.tpl){const me=newToon();me.root.scale.setScalar(.38);me.root.position.set(.02,.17,.35);me.root.rotation.x=.3;g.add(me.root);me.root.visible=false;CAB.me=me;}mdl.add(g);CAB.g=g;riPlace(mdl);}
function unmountCabin(){document.body.classList.remove('rkout');RI.on=false;RI.tr=null;RI.dest=null;RI.seat=null;if(CAB.g){CAB.g.parent?.remove(CAB.g);CAB.g=null;CAB.me=null;}riFxClear();}
/* the porthole's glass: a faint sheen, or cracked with a hole in it on the crashed ship (07's glassMat) */
function riGlass(){const K=.6/GLASS_R,flat=m=>new THREE.MeshBasicMaterial({map:m.map,transparent:true,depthWrite:false,side:THREE.DoubleSide});RI.glassB=flat(glassMat());
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,256,256);g.addColorStop(.14,'rgba(255,255,255,0)');g.addColorStop(.24,'rgba(255,255,255,.30)');g.addColorStop(.30,'rgba(255,255,255,.05)');g.addColorStop(.36,'rgba(255,255,255,.16)');g.addColorStop(.42,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256);x.fillStyle='rgba(170,220,235,.07)';x.fillRect(0,0,256,256);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;RI.glassF=flat({map:t});
  RI.gF=domeGeo(.6,DOME_H*K);RI.gB=domeGeo(.6,DOME_H*K,glassHole().map(([u,v])=>[u*K,v*K]),96,10);RI.pane=new THREE.Mesh(RI.gF,RI.glassF);RI.pane.position.set(0,RI_WIN.y,RI_WIN.z+.03);RI.pane.renderOrder=5;RI.pane.raycast=()=>{};RI.root.add(RI.pane);
  const p2=new THREE.Mesh(RI.gF,RI.glassF);p2.position.set(0,RI_UPY+1.9,RI_WIN.z+.03);p2.renderOrder=5;p2.raycast=()=>{};RI.pane2=p2;RI.root.add(p2);}
/* drawn after the world's own frame: the hull is hidden, so the picture already there shows through the window hole */
function riPass(){if(!RI.on||!RI.mdl||(rkInside&&rkInside.out)||!RI.low)return;const n=camera.near,ac=renderer.autoClear,tm=renderer.toneMapping;
  camera.near=.004;camera.updateProjectionMatrix();renderer.autoClear=false;renderer.toneMapping=THREE.NoToneMapping;renderer.setRenderTarget(null);renderer.clearDepth();
  try{renderer.render(riScene,camera);}finally{camera.near=n;camera.updateProjectionMatrix();renderer.autoClear=ac;renderer.toneMapping=tm;}}
/* ---- every frame: the light, the dials, the fan, the dice, blinking lights, sparks and steam on the crashed ship ---- */
const _riC=new THREE.Color();
function cabinUpdate(m){const now=performance.now(),dt=Math.min(.05,(now-RI.last)/1000);RI.last=now;RI.t+=dt;const t=RI.t,P=RI.P;riPlace(m);
  {const out=!!(rkInside&&rkInside.out);if(CAB.me){CAB.me.root.visible=out;if(out){const s=m.getObjectByName('SeatG');if(s)s.visible=false;}if(out)toonAnim(CAB.me,dt,{speed:0,air:false,vy:0,swim:false});}document.body.classList.toggle('rkout',out);if(out)return;}
  /* the window's light: the sky's colour, and the sun when it stands in front of the porthole */
  const day=typeof LIT!=='undefined'&&LIT.dayK!=null?LIT.dayK:1;RI_U.uWinC.value.copy(scene.background).lerp(_riC.setRGB(1,1,1),.35).multiplyScalar(.18+.62*day);
  RI_U.uSun.value.copy(sunDir).transformDirection(_riM.copy(RI.root.matrixWorld).invert());RI_U.uSunC.value.setRGB(.62,.50,.28).multiplyScalar(day);RI_U.uWin.value.y=(RI.deck?RI_UPY+1.9:RI_WIN.y);RI_U.uEye.value.copy(RI.eye);
  /* the ceiling lamp; on the crashed ship it stutters */
  const fl=RI.fixed?1:(Math.random()<.02?.25:Math.random()<.06?.8:1);RI.fl=RI.fl==null?1:RI.fl+(fl-RI.fl)*.6;RI_U.uLampC.value.setRGB(...riLampC(profile.rkIn)).multiplyScalar(RI.fl);RI_U.uLamp.value.set(RI.two&&!RI.deck?.35:0,RI.deck?RI_UPY+2.35:2.25,RI.two&&!RI.deck?.1:0);
  for(const Q of[P,RI.PU||{}]){if(Q.GlowL)Q.GlowL.m.material.color.setScalar(.35+.75*RI.fl);
    const bl=(k,o)=>((t*1.25+o)%1)<.55?1.15:.32;if(Q.GlowA)Q.GlowA.m.material.color.setScalar(Q===P?bl(1,0):.75+.35*Math.sin(t*1.7));if(Q.GlowB)Q.GlowB.m.material.color.setScalar(Q===P?bl(1,.34):.75+.35*Math.sin(t*1.7+2.1));
    if(Q.GlowC)Q.GlowC.m.material.color.setScalar(Q===P?(RI.fixed?bl(1,.67):.35+.85*(.5+.5*Math.sin(t*6.5))):.75+.35*Math.sin(t*1.7+4.2));if(Q.GlowS)Q.GlowS.m.material.color.setScalar(.8+.2*Math.sin(t*2.3));}
  riTurn(P.Fan,t*(RI.fixed?7:2.2+2*Math.sin(t*.7)));riTurn(P.Sweep,-t*1.9);
  const sh=ENG.cine&&ENG.cine.t>ENG_RUN?1:0,jit=(RI.fixed?.03:.16)+sh*.5;[[-.5,3.1],[.4,2.2],[1.1,2.7],[-.7,1.9],[.6,2.4],[1.3,3.3]].forEach(([b,f],i)=>riTurn(P['N'+(i+1)],-(b+(RI.fixed?0:(i%3-1)*.9)+jit*Math.sin(t*f*2.3+i)+jit*.5*Math.sin(t*17+i*2))*(i<3?-1:1)));
  /* the dice and the bird keep swinging after every bump (your steps, the engine) */
  RI.sw=(RI.sw||0)*Math.pow(.35,dt)+RI.mv*dt*.9+sh*dt*2;const sw=Math.min(.6,.05+RI.sw);riTurn(P.Dice,sw*.7*Math.sin(t*3.3));riDecoTick(RI.dec,t,sw);riTurn(P.Bob,sw*.8*Math.sin(t*9)+.05*Math.sin(t*2));
  RI.lever+=((RI.dest||ENG.cine?1:0)-RI.lever)*Math.min(1,dt*7);riTurn(P.Lever,-.55*RI.lever+.25);riTurn(P.Valve,.12*Math.sin(t*.4));
  RI.horn+=dt;
  /* a destination is set and the chair is empty: its outline glows gold until you sit */
  {const on=RI.dest&&!RI.seat,k=on?.5+.5*Math.sin(t*5):0;RI_CHINK.uW.value=on?2.6+1.6*k:1;RI_CHINK.uC.value.setRGB(on?1:.012,on?.55+.2*k:.010,on?.05:.018);}
  if(CK.scr)CK.scr.material.uniforms.uT.value=t;riFx(dt);}
const _riM=new THREE.Matrix4();
/* sparks from the cut cable and steam from the cracked pipe, only on the crashed ship */
function riFxClear(){for(const p of RI.fx)p.m.removeFromParent();RI.fx=[];}
var RI_BALL=new THREE.SphereGeometry(1,8,6);
function riFx(dt){if(!RI.fixed&&RI.on){const at=new V3(-.886,1.84,.96),st=new V3(-1.72,.78,-.25);if(RI.t>(RI.nextSp||0)){RI.nextSp=RI.t+.6+Math.random()*2.2;
      for(let i=0;i<9;i++){const m=new THREE.Mesh(RI_BALL,new THREE.MeshBasicMaterial({color:i%3?0xffe27a:0xffffff}));m.position.copy(at);m.scale.setScalar(.012+Math.random()*.012);RI.root.add(m);RI.fx.push({m,k:0,v:new V3((Math.random()-.5)*2.2,Math.random()*1.4,(Math.random()-.5)*2.2),t:0,L:.55});}try{noise(.08,5000,2,.04,'highpass');}catch(e){}}
    if(Math.random()<dt*9){const m=new THREE.Mesh(RI_BALL,new THREE.MeshBasicMaterial({color:0xf4f8fa,transparent:true,opacity:.4,depthWrite:false}));m.position.copy(st);RI.root.add(m);RI.fx.push({m,k:1,v:new V3(.55,.25+(Math.random()-.5)*.2,(Math.random()-.5)*.25),t:0,L:1.3});}}
  RI.fx=RI.fx.filter(p=>{p.t+=dt;const k=p.t/p.L;if(!p.k)p.v.y-=6*dt;p.m.position.addScaledVector(p.v,dt);if(p.k){p.m.scale.setScalar(.03+.22*k);p.m.material.opacity=.4*(1-k);}else p.m.scale.multiplyScalar(1-dt*1.2);if(k>=1){p.m.removeFromParent();p.m.material.dispose();return false;}return true;});}
/* ---- walking: your feet on a deck, kept off the furniture (circles) and the walls ---- */
const RI_OBS=[[[0,-.10,.55],[1.28,.62,.50],[1.67,-.22,.36],[-1.73,.28,.42],[.30,-1.73,.44],[.84,-1.46,.44],[1.30,-1.12,.44]],
  [[0,.18,.55],[-1.02,-1.02,.74],[1.62,-.32,.52],[1.40,-.75,.52],[1.12,-1.18,.52],[1.02,.72,.40],[-1.76,-.30,.34],[-1.80,.10,.34],[-1.76,.50,.34]]];
function riCollide(x,z){const L=RI_OBS[RI.deck];for(let i=0;i<4;i++){for(const[a,b,r]of L){const dx=x-a,dz=z-b,d=Math.hypot(dx,dz);if(d<r&&d>1e-4){x=a+dx/d*r;z=b+dz/d*r;}}
    if(RI.two&&!RI.deck){const dx=x+1.15,dz=z+1.15,d=Math.hypot(dx,dz);if(d<.36){x=-1.15+dx/d*.36;z=-1.15+dz/d*.36;}}if(!RI.fixed&&!RI.deck){const dx=x+.62,dz=z+1.18,d=Math.hypot(dx,dz);if(d<.36){x=-.62+dx/d*.36;z=-1.18+dz/d*.36;}}
    const d=Math.hypot(x,z);if(d>1.62){x*=1.62/d;z*=1.62/d;}const F=RI.deck?.86:.60;if(z>F)z=F;}return[x,z];}
function riBusy(){return !rkInside||rkInside.out||!!RI.tr||!!ENG.cine||!!flight||!$('bigScr').hidden||!!(SCN.el&&!SCN.el.hidden)||!$('rocket').hidden||!$('menuWrap').hidden||!!(RKC.el&&!RKC.el.hidden)||!$('rinv').hidden;}
function riStep(dt,fw,st){RI.mv*=Math.pow(.02,dt);if(!RI.on||riBusy())return;if(RI.seat){if(fw||st)riStand();return;}if(!fw&&!st)return;
  const y=rkInside.yaw||0,s=(keys.has('ShiftLeft')||keys.has('ShiftRight')?3.1:2.0)*dt/Math.hypot(fw,st),[x,z]=riCollide(RI.x+(Math.sin(y)*fw-Math.cos(y)*st)*s,RI.z+(Math.cos(y)*fw+Math.sin(y)*st)*s),d=Math.hypot(x-RI.x,z-RI.z);RI.x=x;RI.z=z;
  RI.mv=Math.min(1,d/Math.max(dt,1e-3)/2);const b0=Math.floor(RI.bob/Math.PI);RI.bob+=d*4.3;if(Math.floor(RI.bob/Math.PI)!==b0){RI.sw=(RI.sw||0)+.05;try{sample('impact-light-soft',{rate:(RI.deck?.62:.95)+Math.random()*.12,g:.16});}catch(e){}}}
const riFloor=()=>(RI.deck?RI_UPY:0)+.02;
function riEyeNow(){return RI.seat?(RI.seat==='pilot'?RI_SEAT.clone():RI_SEAT2.clone().setY(RI_SEAT2.y+RI_UPY)):new V3(RI.x,riFloor()+1.58+Math.abs(Math.sin(RI.bob))*.022*Math.min(1,RI.mv*2),RI.z);}
/* a scripted move of your eyes: fn(k) gives {p,yaw,pitch} for k 0..1 */
function riMove(dur,fn,end){RI.tr={t:0,dur,fn,end};}
const riEase=k=>k*k*(3-2*k),riAng=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d;};
/* coming in: you drop from the window over the console, land with a wobble, and turn round to the front */
function riArrive(){const a=new V3(0,1.98,1.1),b=new V3(RI.x,1.60,RI.z),Y=-.24;
  riMove(1.55,k=>{const u=Math.min(1,k/.42),e=u*u,p=a.clone().lerp(new V3(-.5,.95,-.35),u);p.y=1.98+.25*Math.sin(u*Math.PI*.7)-1.0*e;let yaw=Math.PI,pt=-.35-.35*u;
    if(k>.42){const v=(k-.42)/.58,s=riEase(v);p.set(-.5,.95,-.35).lerp(b,s);p.y+=.10*Math.sin(v*Math.PI*3)*(1-v);yaw=Math.PI+(Math.PI+Y)*s;pt=-.70+(.70-.10)*s;}return{p,yaw,pitch:pt};},
    ()=>{rkInside.yaw=Y;rkInside.pitch=-.10;});
  RI.tr.snd=[[.42,()=>{try{sample('impact-medium-soft',{rate:.85,g:.7});RI.sw=.9;}catch(e){}}]];}
function riSit(which){const p0=riEyeNow(),y0=rkInside.yaw||0,t0=rkInside.pitch||0,p1=which==='pilot'?RI_SEAT.clone():RI_SEAT2.clone().setY(RI_SEAT2.y+RI_UPY),dy=riAng(y0,0),pt=which==='pilot'?-.10:.22;
  try{PSND.whoosh(0,false);}catch(e){}
  riMove(.8,k=>{const e=riEase(k),p=p0.clone().lerp(p1,e);p.y+=.14*Math.sin(e*Math.PI)-(k>.72?.05*Math.sin((k-.72)/.28*Math.PI):0);return{p,yaw:y0+dy*e,pitch:t0+(pt-t0)*e};},()=>{RI.seat=which;rkInside.yaw=0;rkInside.pitch=pt;RI.sw=.5;
    try{sample('transform-stretch',{rate:.6,g:.45,dur:.25});PSND.latch(.18);}catch(e){}renderCock();
    if(which==='pilot'&&RI.dest){const d=RI.dest;setTimeout(()=>{if(rkInside&&RI.seat==='pilot'&&RI.dest===d){RI.dest=null;if(!launchTo(d))renderCock();}},420);}
    else toast(which==='pilot'?profile.level<1?'Strapped in · the rocket needs a repair first: Repairs on the screen':'Strapped in · pick a world on the screen and off you go':'Comfy up here · the pilot\'s chair is downstairs');});}
function riStand(){if(!RI.seat||RI.tr)return;const w=RI.seat,p0=riEyeNow(),y0=rkInside.yaw||0,t0=rkInside.pitch||0,to=w==='pilot'?[-.68,-.02]:[-.68,.24];RI.seat=null;RI.x=to[0];RI.z=to[1];RI.bob=0;RI.mv=0;const p1=riEyeNow();try{PSND.latch(0);}catch(e){}
  riMove(.6,k=>{const e=riEase(k),p=p0.clone().lerp(p1,e);p.y+=.05*Math.sin(e*Math.PI);return{p,yaw:y0,pitch:t0};},()=>{rkInside.yaw=y0;rkInside.pitch=t0;});}
/* the ladder: walk to it, turn to the wall, up (or down) rung by rung through the hatch, and off at the top */
function rkClimb(){if(!RI.two||RI.tr||!rkInside||rkInside.out||ENG.cine||RI.seat)return;const up=!RI.deck,p0=riEyeNow(),y0=rkInside.yaw||0,t0=rkInside.pitch||0,Y=-Math.PI*.75,L=[-.93,-.93],lo=new V3(L[0],1.45,L[1]),hi=new V3(L[0],RI_UPY+1.62,L[1]),
    A=up?lo:hi,B=up?hi:lo,out=up?new V3(-.34,RI_UPY+1.6,-.36):new V3(-.52,1.6,-.62),dy=riAng(y0,Y),yE=up?.0:-.2,dyE=riAng(Y,yE);
  try{PSND.latch(0);for(let i=0;i<6;i++)sample('impact-light-soft',{at:.5+i*.21,rate:1.15+(up?i:5-i)*.05,g:.35});}catch(e){}
  riMove(2.3,k=>{let p,yaw,pt;if(k<.2){const e=riEase(k/.2);p=p0.clone().lerp(A,e);yaw=y0+dy*e;pt=t0+((up?.75:-.8)-t0)*e;}
    else if(k<.78){const u=(k-.2)/.58,e=u+.022*Math.sin(u*Math.PI*12);p=A.clone().lerp(B,e);p.x+=.03*Math.sin(u*Math.PI*6);yaw=Y+.06*Math.sin(u*Math.PI*6);pt=(up?.75:-.8)*(1-.35*u);}
    else{const e=riEase((k-.78)/.22);p=B.clone().lerp(out,e);yaw=Y+dyE*e;pt=(up?.75:-.8)*.65*(1-e)-.05*e;}return{p,yaw,pitch:pt};},
    ()=>{RI.deck=up?1:0;RI.x=out.x;RI.z=out.z;RI.bob=0;rkInside.yaw=yE;rkInside.pitch=-.05;renderCock();if(up)toast('The passenger deck · there\'s room for a friend up here');});}
/* ---- what you're looking at: [what, middle, size, how close] ---- */
function riTargets(){const L=[];if(!RI.deck){L.push(['chair',new V3(0,.78,-.12),.52,1.75],['engine',new V3(1.28,.34,.60),.36,1.7],['window',RI_WIN,.60,2.5],['horn',new V3(-1.09,.78,1.13),.085,1.45]);if(RI.two)L.push(['ladder',new V3(-1.15,1.5,-1.15),.5,1.6]);}
  else L.push(['chair2',new V3(0,RI_UPY+.78,.16),.52,1.75],['down',new V3(-1.02,RI_UPY+.05,-1.02),.45,2.1]);return L;}
function riTarget(eye,dir){if(RI.seat||riBusy())return null;let best=null,bs=1e9;for(const[id,p,r,far]of riTargets()){const v=p.clone().sub(eye),d=v.length();if(d>far+(id==='ladder'?1:0)&&Math.hypot(v.x,v.z)>far)continue;const a=Math.acos(Math.max(-1,Math.min(1,v.dot(dir)/d))),lim=Math.atan(r/d)+.05;if(a<lim){const s=a/lim+(id==='horn'?-1:0);if(s<bs){bs=s;best=id;}}}return best;}
const RI_SAY={chair:()=>RI.dest?`Sit down and launch to ${worldName(RI.dest)}`:'Sit down',chair2:()=>'Sit down',engine:()=>'Say hi to the engine bird',window:()=>'Climb out',ladder:()=>'Climb up',down:()=>'Climb down',horn:()=>'Honk!'};
const RI_MOUSE=b=>`<svg viewBox="0 0 22 30" width="17" height="23" aria-hidden="true"><rect x="2" y="2" width="18" height="26" rx="9" fill="#fff" stroke="#14112b" stroke-width="2.4"/><path d="${b?'M11 2 h0 a9 9 0 0 1 9 9 v2 h-9 z':'M11 2 h0 a9 9 0 0 0 -9 9 v2 h9 z'}" fill="#ff5a4a" stroke="#14112b" stroke-width="2"/><path d="M11 3 V13 M2 13 H20" stroke="#14112b" stroke-width="2"/></svg>`;
function riHint(){const el=$('rhint');let h='';if(!riBusy()){if(CK.over)h=(CK.hover&&CK.hover!=='x'?`${RI_MOUSE(0)} ${CK.hover==='repair'?'Repairs':CK.hover==='play'?'Where Play lands':CK.hover.startsWith('pl:')?'Choose':PLD.on&&CK.hover==='w:'+here()?'Land there':CK.hover==='store'?'Storage':CK.hover==='dest'?'Cancel':CK.hover==='leave'?profile.level>=1?'Leave':'Repair the rocket first':'Fly there'} &nbsp; `:'')+(profile.level>=1?`${RI_MOUSE(1)} All worlds`:'');else if(RI.tgt)h=`<kbd class="rc" aria-label="Right click"></kbd> ${RI_SAY[RI.tgt]()}`;else if(RI.seat&&(RI.t-(RI.satT||0))<0)h='';/* the first landing of all */else if(!RI.seat&&!RI.dest&&here()==='nhome'&&!(profile.res.pickaxe>0)&&!profile.qHouse)h='<kbd class="rc" aria-label="Right click"></kbd> the round window: climb out';}
  if(h!==RI.hint){RI.hint=h;el.innerHTML=h;el.hidden=!h;}}
/* E, or a click on the thing itself */
function riUse(){if(!RI.on||riBusy())return false;if(RI.seat){riStand();return true;}switch(RI.tgt){
  case'chair':riSit('pilot');return true;case'chair2':riSit('pass');return true;case'ladder':case'down':rkClimb();return true;case'engine':engPet();return true;case'window':exitRocket();return true;
  case'horn':RI.horn=0;RI.sw=.6;try{for(const[f,a]of[[311,0],[415,0],[311,.32],[415,.32]])tone(f,f*.985,.24,'sawtooth',.07,a);}catch(e){}return true;}return false;}
/* ---- the camera while you're inside (called from updateCamera) ---- */
function rocketCam(dt){const m=rkInside.mdl,R0=rkInside,up=m.localToWorld(new V3(0,1,0)).sub(m.localToWorld(new V3())).normalize();dt=Math.min(.05,dt||.016);
  const out=!!fp.tp&&!ENG.cine;if(ENG.cine)fp.tp=false;
  if(out!==R0.out){R0.out=out;R0.o.traverse(o=>{if(o.userData.hidIn!=null)o.visible=out?o.userData.hidIn:false;});camera.fov=out?50:64;camera.updateProjectionMatrix();}
  cabinUpdate(m);
  if(out){/* outside: orbit the rocket */const c=m.localToWorld(new V3(0,.75,0)),yw=R0.oyaw||0,pt=R0.opit||0;camera.position.copy(m.localToWorld(new V3(Math.sin(yw)*5.5,2+pt*6,Math.cos(yw)*5.5)));camera.up.copy(up);camera.lookAt(c);riHint();return;}
  engPetTick();if(ENG.cine){engineUpdate();if(!rkInside||flight)return;}
  let E,yw,pt;if(RI.tr){const T=RI.tr,k0=T.t/T.dur;T.t+=dt;const k=Math.min(1,T.t/T.dur),o=T.fn(k);if(T.snd)for(const[a,f]of T.snd)if(k0<a&&k>=a)f();E=o.p;yw=o.yaw;pt=o.pitch;if(k>=1){RI.tr=null;R0.yaw=yw;R0.pitch=pt;T.end&&T.end();if(!rkInside)return;}}
  else{E=riEyeNow();yw=R0.yaw||0;pt=R0.pitch||0;}
  RI.eye.copy(E);const d=new V3(Math.sin(yw)*Math.cos(pt),Math.sin(pt),Math.cos(yw)*Math.cos(pt));RI.dir=d;
  camera.position.copy(RI.root.localToWorld(E.clone()));camera.up.copy(up);camera.lookAt(RI.root.localToWorld(E.clone().add(d)));if(ENG.cine&&ENG.shk)for(const a of'xyz')camera.position[a]+=(Math.random()-.5)*ENG.shk;camera.updateMatrixWorld();
  if(document.pointerLockElement===canvas&&!riBusy()&&!RI.deck)screenHover(innerWidth/2,innerHeight/2);else if(CK.over&&(riBusy()||RI.deck)){CK.over=false;CK.hover=null;}
  RI.tgt=CK.over?null:riTarget(E,d);riHint();}
function rocketLook(dx,dy){const R0=rkInside;if(!R0||RI.tr)return;const out=!!fp.tp;if(out){R0.oyaw=(R0.oyaw||0)-dx*.004;R0.opit=Math.max(-.3,Math.min(.6,(R0.opit||0)-dy*.004));return;}
  const s=.0028*(SET.sens||100)/100;let y=(R0.yaw||0)-dx*s;if(RI.seat)y=Math.max(-2.3,Math.min(2.3,y));R0.yaw=y;R0.pitch=Math.max(RI.seat?-1.15:-1.35,Math.min(1.3,(R0.pitch||0)-dy*s));}
/* ---- the big screen ---- */
function mountScreen(mdl){if(!CK.cv){CK.cv=document.createElement('canvas');CK.cv.width=CK_W;CK.cv.height=CK_H;CK.tex=new THREE.CanvasTexture(CK.cv);CK.tex.colorSpace=THREE.SRGBColorSpace;CK.tex.anisotropy=8;}
  unmountScreen();const g=new THREE.Group(),y=new V3(0,Math.cos(RI_TILT),Math.sin(RI_TILT)),z=new V3(0,Math.sin(RI_TILT),-Math.cos(RI_TILT)),x=new V3().crossVectors(y,z);g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));g.position.copy(CK_P);
  const M=new THREE.ShaderMaterial({uniforms:{map:{value:CK.tex},uT:{value:0},uMap:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    /* an old television: rounded corners, scan lines, a slow bright band rolling down, darker edges, the window's sheen, and the star map's radar sweep */
    fragmentShader:`uniform sampler2D map;uniform float uT,uMap;varying vec2 vUv;void main(){vec2 q=abs(vUv-.5)*vec2(1.16,.87),b=vec2(.58,.435)-.045;float r=length(max(q-b,0.))-.045;if(r>0.)discard;
      vec3 c=texture2D(map,vUv).rgb;c*=.93+.07*sin(vUv.y*960.*3.14159*.5);float y=fract(vUv.y+uT*.09);c*=1.+.07*smoothstep(.0,.05,y)*smoothstep(.13,.05,y);
      if(uMap>.5){vec2 p=(vec2(vUv.x*1280.,(1.-vUv.y)*960.)-vec2(243.,392.))/182.;float l=length(p);if(l<1.){float a=fract((atan(p.y,p.x)-uT*1.4)/6.28318);c+=vec3(.16,.75,.62)*pow(a,7.)*.55*(1.-l*.25);}}
      vec2 v=vUv-.5;c*=1.-.55*dot(v,v);c+=vec3(.55,.75,.8)*.05*smoothstep(.12,.0,abs(vUv.x+vUv.y*.6-1.12));gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`});
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(CK_SW,CK_SH),M);g.add(scr);RI.mroot.add(g);RI.mroot.matrix.copy(mdl.matrixWorld);RI.mroot.updateMatrixWorld(true);CK.g=g;CK.scr=scr;CK.over=false;CK.hover=null;try{document.fonts.load('700 40px Fredoka').then(()=>renderCock());}catch(e){}}
function unmountScreen(){if(CK.g){CK.g.removeFromParent();CK.scr.material.dispose();CK.scr.geometry.dispose();CK.g=null;CK.scr=null;}CK.over=false;}
/* what a world's row says, and whether you can fly there */
function worldRow(id){const L=profile.level,req=id==='home'?0:WORLDS[id]?.req||1;
  if(id===here())return{ok:false,note:"You're here"};if(id!=='home'&&id!=='nhome'&&!homeLeft())return{ok:false,note:L<1?'Repair the rocket first':'Find your new home first'};if((STORY_WORLDS.some(w=>w.id===id))&&!storyOpen(id))return{ok:false,note:'Locked'};if(L<1)return{ok:false,note:'Repair the rocket first'};if(L<req)return{ok:false,note:`Needs rocket level ${req}`};return{ok:true,note:'Fly ▶'};}
const WORLD_DOT={magic:['#a98bff','#241250'],bolon:['#f0b04a','#7a3a12'],mecharis:['#c8d0d8','#3a4450'],atlantis:['#5ff0d6','#145a78'],home:['#5fd068','#2e8a3a'],pip:['#6aa8ff','#2f5fb8'],noir:['#f2f2f2','#222222'],nhome:['#ffd26a','#c9742a'],store:['#ffb35a','#ff3fb8'],sparta:['#e0b070','#7a4a22'],maze:['#a8b89a','#4a3a5a'],mining:['#c8a07a','#4a3a30']};
/* ---- the four rows of the screen (the user's rules): the planets you pinned in the planets menu (`profile.pinW`, at most 4) on top, then the
   worlds you've been to most recently (profile.trips, filled in arrive, 14), then others you have; with fewer than four worlds the rest stays empty ---- */
function tripAdd(id){profile.trips=[...(profile.trips||[]),id].slice(-20);profile.tripN=(profile.tripN||0)+1;}
const worldHave=id=>id==='home'?!profile.homeBoom||!WORLDS.nhome:id==='nhome'?!!WORLDS.nhome&&!!profile.newHome:!!WORLDS[id]&&(!STORY_WORLDS.some(w=>w.id===id)||storyOpen(id));
const pinWorlds=()=>(Array.isArray(profile.pinW)?profile.pinW:[]).filter(worldHave).slice(0,4);
function pinWorld(id){const L=pinWorlds();if(L.includes(id))L.splice(L.indexOf(id),1);else if(L.length>=4)return toast('4 planets at most · unpin one first');else L.push(id);profile.pinW=L;saveProfile();try{sfx('pick');}catch(e){}if(bigFriends)renderFriendCards();else renderWorldCards();try{renderCock();}catch(e){}}
function recentWorlds(n=4){const L=pinWorlds().map(id=>({id,pin:1})),/* not the ones your rocket's level can't reach yet */reach=id=>id===here()||id==='home'||(WORLDS[id]?.req||1)<=Math.max(1,profile.level),add=id=>{if(L.length<n&&worldHave(id)&&reach(id)&&!L.some(e=>e.id===id))L.push({id});};
  [...(profile.trips||[])].reverse().forEach(add);[...(WORLDS.nhome&&profile.newHome?['nhome']:['home']),'store','pip',...storyGot()].forEach(add);const C={};for(const id of profile.trips||[])C[id]=(C[id]||0)+1;for(const e of L)e.n=C[e.id]||0;return L;}
function renderCock(){if(!CK.cv||!rkInside)return;const x=CK.cv.getContext('2d'),W=CK_W,H=CK_H,hv=CK.hover;CK.btns=[];if(CK.scr)CK.scr.material.uniforms.uMap.value=ENG.cine?0:1;
  const F=(w,s)=>`${w} ${s}px Fredoka,system-ui,sans-serif`,rr=(X,Y,w,h,r,f,s,lw=3)=>{x.beginPath();x.roundRect(X,Y,w,h,r);if(f){x.fillStyle=f;x.fill();}if(s){x.strokeStyle=s;x.lineWidth=lw;x.stroke();}},
    tx=(s,X,Y,f,c,a='left',max)=>{x.font=f;x.textAlign=a;x.fillStyle=c;if(max){let q=s;while(q.length>3&&x.measureText(q).width>max)q=q.slice(0,-1);if(q!==s)s=q.trimEnd()+'…';}x.fillText(s,X,Y);};x.textBaseline='middle';x.lineJoin=x.lineCap='round';
  /* a deep blue screen with a faint chart grid and stars */
  const bg=x.createRadialGradient(W*.5,H*.42,60,W*.5,H*.5,W*.72);bg.addColorStop(0,'#123456');bg.addColorStop(.6,'#0a2038');bg.addColorStop(1,'#061224');x.fillStyle=bg;x.fillRect(0,0,W,H);
  x.strokeStyle='rgba(110,200,230,.06)';x.lineWidth=2;for(let i=40;i<W;i+=48){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke();}for(let i=24;i<H;i+=48){x.beginPath();x.moveTo(0,i);x.lineTo(W,i);x.stroke();}
  let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<90;i++){x.fillStyle=`rgba(255,255,255,${.12+rnd()*.35})`;x.beginPath();x.arc(rnd()*W,rnd()*H,rnd()*2+.6,0,7);x.fill();}
  const PNL='rgba(9,24,46,.78)',LN='#2f9fb0',INK='#081426';
  /* the top bar: the ship's name, where you are, level */
  rr(28,24,W-56,92,26,PNL,LN,4);{const cx=82,cy=70,g=x.createRadialGradient(cx-9,cy-10,3,cx,cy,28);g.addColorStop(0,'#ffe9a0');g.addColorStop(1,'#e8862a');x.fillStyle=g;x.beginPath();x.arc(cx,cy,25,0,7);x.fill();x.strokeStyle=INK;x.lineWidth=4;x.stroke();x.strokeStyle='#7ff6ff';x.lineWidth=6;x.beginPath();x.ellipse(cx,cy,42,11,-.32,.25,Math.PI-.05);x.stroke();}
  tx('LITTLE ORBIT',138,58,F(700,38),'#ffffff');tx('flight computer',139,92,F(500,22),'#7fd6e0');
  const chip=(X,w,ic,s,c)=>{rr(X,42,w,56,28,'rgba(127,246,255,.08)','rgba(127,246,255,.35)',3);ic(X+32,70);tx(s,X+58,71,F(700,30),c||'#ffffff');};
  const rk=(X,Y)=>{x.save();x.translate(X,Y);x.rotate(.5);x.fillStyle='#ff5a4a';x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.moveTo(-9,4);x.lineTo(-15,15);x.lineTo(15,15);x.lineTo(9,4);x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.moveTo(0,-20);x.quadraticCurveTo(12,-6,9,13);x.lineTo(-9,13);x.quadraticCurveTo(-12,-6,0,-20);x.fill();x.stroke();x.fillStyle='#4fb8ff';x.beginPath();x.arc(0,-3,4.5,0,7);x.fill();x.stroke();x.restore();},
    pin=(X,Y)=>{x.fillStyle='#ff5a4a';x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.moveTo(X,Y+17);x.quadraticCurveTo(X-14,Y-1,X-11,Y-8);x.arc(X,Y-7,11.5,Math.PI,0);x.quadraticCurveTo(X+14,Y-1,X,Y+17);x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(X,Y-7,4.5,0,7);x.fill();};
  {x.font=F(700,30);const w3=x.measureText('LV '+profile.level).width+84,w2=0;let X=W-52-w3;chip(X,w3,rk,'LV '+profile.level,'#ffffff');X-=w2;const nm=PLD.on?'In space':worldName(here());const w1=Math.min(X-14-420,x.measureText(nm).width+88);if(w1>150){rr(X-14-w1,42,w1,56,28,'rgba(255,90,74,.12)','rgba(255,120,100,.5)',3);pin(X-14-w1+32,70);tx(nm,X-14-w1+58,71,F(700,30),'#ffd2c8','left',w1-78);}}
  /* the star map: every world on its ring round the sun, where it is right now */
  rr(28,136,430,520,26,PNL,LN,4);tx('STAR MAP',52,172,F(700,30),'#7ff6ff');{const cx=243,cy=392,R0=182;x.strokeStyle='rgba(127,246,255,.35)';x.lineWidth=3;x.beginPath();x.arc(cx,cy,R0,0,7);x.stroke();x.fillStyle='rgba(40,150,160,.10)';x.fill();x.lineWidth=2;for(let k=1;k<=ORB_ORDER.length;k++){x.strokeStyle='rgba(127,214,224,.16)';x.beginPath();x.arc(cx,cy,R0*k/(ORB_ORDER.length+.6),0,7);x.stroke();}
    for(let k=0;k<24;k++){const a=k/24*Math.PI*2;x.strokeStyle='rgba(127,246,255,.4)';x.beginPath();x.moveTo(cx+Math.cos(a)*R0,cy+Math.sin(a)*R0);x.lineTo(cx+Math.cos(a)*(R0-(k%6?7:15)),cy+Math.sin(a)*(R0-(k%6?7:15)));x.stroke();}
    const sg=x.createRadialGradient(cx,cy,2,cx,cy,26);sg.addColorStop(0,'#fff6c0');sg.addColorStop(.5,'#ffc83a');sg.addColorStop(1,'rgba(255,160,40,0)');x.fillStyle=sg;x.beginPath();x.arc(cx,cy,26,0,7);x.fill();
    try{const ids=ORB_ORDER.filter(id=>id==='home'?!profile.homeBoom:id==='nhome'?!!WORLDS.nhome:!!WORLDS[id]);for(const id of ids){const p=orbPos(id,orbNow()),a=Math.atan2(p.z,p.x),r=R0*(ORB_ORDER.indexOf(id)+1)/(ORB_ORDER.length+.6),X=cx+Math.cos(a)*r,Y=cy+Math.sin(a)*r,me=id===here(),lk=worldRow(id).note==='Locked',dst=RI.dest===id||CK.hover==='w:'+id,c=WORLD_DOT[id]||['#ccc','#666'];
        if(dst){x.strokeStyle='#40e0a0';x.lineWidth=4;x.setLineDash([10,8]);const h=orbPos(here(),orbNow()),ha=Math.atan2(h.z,h.x),hr=R0*(ORB_ORDER.indexOf(here())+1)/(ORB_ORDER.length+.6);x.beginPath();x.moveTo(cx+Math.cos(ha)*hr,cy+Math.sin(ha)*hr);x.lineTo(X,Y);x.stroke();x.setLineDash([]);}
        const g=x.createRadialGradient(X-4,Y-4,1,X,Y,14);g.addColorStop(0,lk?'#7a8696':c[0]);g.addColorStop(1,lk?'#3a4454':c[1]);x.fillStyle=g;x.beginPath();x.arc(X,Y,me?11:8.5,0,7);x.fill();x.strokeStyle=INK;x.lineWidth=3;x.stroke();if(me){x.strokeStyle='#ff5a4a';x.lineWidth=4;x.beginPath();x.arc(X,Y,20+4*Math.sin(performance.now()/160),0,7);x.stroke();}}}catch(e){}
    pin(66,622);tx('you',84,623,F(600,24),'#ffd2c8');x.fillStyle='#7a8696';x.strokeStyle=INK;x.lineWidth=3;x.beginPath();x.arc(166,622,9,0,7);x.fill();x.stroke();tx('locked',184,623,F(600,24),'#a8b8c8');tx(`${fmt(profile.tripN||0)} trip${(profile.tripN||0)===1?'':'s'} flown`,436,623,F(600,24),'#7fd6e0','right');}
  /* what the ship has: two bars */
  rr(28,676,430,142,26,PNL,LN,4);const bar=(Y,n,k,c,s)=>{tx(n,52,Y,F(600,24),'#bfe6ee');rr(184,Y-13,164,26,13,'rgba(255,255,255,.09)',null);if(k>0)rr(184,Y-13,Math.max(26,164*k),26,13,c,null);rr(184,Y-13,164,26,13,null,INK,3);tx(s,436,Y,F(700,24),'#ffffff','right');};
  bar(720,'Bird',1,'#ffc83a','happy');bar(772,'Rocket',profile.level/MAXLEVEL,'#40e0a0',`${profile.level}/${MAXLEVEL}`);
  /* recent worlds (or, just landed, the air check: 13p) */
  rr(478,136,W-506,682,26,PNL,LN,4);if(LND.on){landScreen(x,478,136,W-506,682);CK.tex.needsUpdate=true;return;}
  const left=homeLeft();if(!left)PLD.pick=false;if(PLD.pick)PLD.draw(x,F,tx,rr,INK,hv);else if(!left)leaveDraw(x,F,tx,rr,INK,hv==='leave');else{tx(pinWorlds().length?'PINNED WORLDS':'RECENT WORLDS',506,178,F(700,40),'#ffffff');}
  const L=left&&!PLD.pick?recentWorlds(4):[];L.forEach((e,i)=>{const id=e.id,r=worldRow(id),X=500,Y=216+i*148,w=W-550,h=134,on=hv==='w:'+id&&r.ok,me=id===here(),dst=RI.dest===id;
    rr(X,Y,w,h,24,on?'rgba(64,224,160,.24)':dst?'rgba(255,210,74,.16)':r.ok?'rgba(255,255,255,.07)':'rgba(255,255,255,.035)',on?'#40e0a0':dst?'#ffd24a':r.ok?'rgba(64,224,160,.6)':'rgba(255,255,255,.14)',on||dst?7:4);
    const cx=X+72,cy=Y+h/2,th=typeof wmThumb==='function'?wmThumb(id):null;if(th)x.drawImage(th,cx-66,cy-66,132,132);else{const c=WORLD_DOT[id]||['#ccc','#666'],g=x.createRadialGradient(cx-14,cy-16,4,cx,cy,50);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);x.fillStyle=g;x.beginPath();x.arc(cx,cy,48,0,7);x.fill();x.strokeStyle=INK;x.lineWidth=4;x.stroke();}
    if(e.pin){x.save();x.translate(X+22,Y+22);x.rotate(-.55);x.strokeStyle=INK;x.lineWidth=4;x.fillStyle='#e6edf2';x.beginPath();x.rect(-2.5,8,5,19);x.stroke();x.fill();x.fillStyle='#ff5a4a';x.beginPath();x.roundRect(-9,-14,18,20,4);x.stroke();x.fill();x.beginPath();x.roundRect(-14,4,28,8,4);x.stroke();x.fill();x.restore();}
    x.globalAlpha=r.ok||me?1:.6;tx(worldName(id),X+146,Y+46,F(700,38),'#ffffff','left',w-146-214);
    if(e.n){for(let k=0;k<Math.min(e.n,12);k++){x.fillStyle=k<e.n?'#7ff6ff':'#345';x.beginPath();x.arc(X+154+k*19,Y+95,6.5,0,7);x.fill();}tx(`${e.n} trip${e.n>1?'s':''}`,X+164+Math.min(e.n,12)*19,Y+96,F(600,25),'#bfe6ee');}else tx(me?PLD.on?'Below you':'You are here':been(e.id)?'Not lately':'New',X+146,Y+96,F(500,25),'#8fa8bc');x.globalAlpha=1;
    const bw=168,bx=X+w-bw-20,by=Y+h/2-33;if(r.ok){rr(bx,by,bw,66,33,on?'#6affc0':dst?'#ffd24a':'#40e0a0',INK,5);tx(dst?'SET ✓':PLD.on&&id===here()?'LAND':'FLY',bx+(dst?84:PLD.on&&id===here()?50:62),by+35,F(700,36),INK,'center');if(!dst){x.fillStyle=INK;x.beginPath();x.moveTo(bx+104,by+19);x.lineTo(bx+130,by+33);x.lineTo(bx+104,by+47);x.closePath();x.fill();}CK.btns.push({id:'w:'+id,X,Y,w,h});}
    else tx(r.note,X+w-26,Y+h/2+2,F(600,27),me?'#ffd24a':'#9fb0c2','right',240);});
  /* the bottom bar: repairs on the left; on the right what the mouse does, or where you're off to */
  const sbar=(id,X,w,name,ic)=>{const on=hv===id;rr(X,838,w,94,26,on?'rgba(255,210,74,.28)':PNL,on?'#ffd24a':'#b8923a',on?7:4);x.save();x.translate(X+42,885);x.lineJoin='round';ic();x.restore();tx(name,X+78,886,F(700,32),'#ffe08a');CK.btns.push({id,X,Y:838,w,h:94});};
  sbar('repair',28,212,'Repairs',()=>{x.scale(.8,.8);x.rotate(-.75);x.strokeStyle=INK;x.lineWidth=20;x.beginPath();x.moveTo(-24,0);x.lineTo(16,0);x.stroke();x.strokeStyle='#ffd24a';x.lineWidth=12;x.stroke();x.beginPath();x.arc(27,0,13,.7,Math.PI*2-.7);x.strokeStyle=INK;x.lineWidth=18;x.stroke();x.strokeStyle='#ffd24a';x.lineWidth=10;x.stroke();});
  sbar('store',250,212,'Storage',()=>{x.strokeStyle=INK;x.lineWidth=5;x.fillStyle='#ffd24a';x.beginPath();x.rect(-25,-8,50,30);x.fill();x.stroke();x.fillStyle='#ffe58a';x.beginPath();x.rect(-29,-23,58,16);x.fill();x.stroke();x.fillStyle=INK;x.fillRect(-9,2,18,6);});
  const mouse=(X,Y,b)=>{x.fillStyle='#fff';x.strokeStyle=INK;x.lineWidth=4;x.beginPath();x.roundRect(X-16,Y-24,32,48,16);x.fill();x.stroke();x.fillStyle='#ff5a4a';x.beginPath();x.moveTo(X,Y-24);if(b){x.arcTo(X+16,Y-24,X+16,Y-6,16);x.lineTo(X+16,Y-3);}else{x.arcTo(X-16,Y-24,X-16,Y-6,16);x.lineTo(X-16,Y-3);}x.lineTo(X,Y-3);x.closePath();x.fill();x.stroke();};
  const pb=left&&profile.level>=1&&!ENG.cine&&!RI.dest,hx=pb?792:478;if(pb){sbar('play',472,310,'',()=>{x.fillStyle='#ffd24a';x.strokeStyle=INK;x.lineWidth=5;x.beginPath();x.moveTo(-14,-22);x.lineTo(22,0);x.lineTo(-14,22);x.closePath();x.fill();x.stroke();});tx('Play lands on',550,866,F(600,23),'#ffe08a');tx(PLD.at()==='space'?'The rocket':worldName(PLD.at()||(profile.homeBoom&&WORLDS.nhome?'nhome':'home')),550,900,F(700,30),'#ffffff','left',222);}
  const blink=(performance.now()/600|0)%2;if(ENG.cine){rr(478,838,W-506,94,26,'rgba(64,224,160,.22)','#40e0a0',6);tx(`LAUNCHING · ${worldName(rkDest||here())}`,(478+W-28)/2,887,F(700,40),'#d8ffec','center',W-560);}
  else if(RI.dest){rr(478,838,W-506,94,26,blink?'rgba(255,210,74,.34)':'rgba(255,210,74,.16)','#ffd24a',6);tx(`${worldName(RI.dest)}`,506,887,F(700,38),'#ffffff','left',340);tx('SIT DOWN TO LAUNCH',W-56,887,F(700,36),'#ffd24a','right');CK.btns.push({id:'dest',X:478,Y:838,w:W-506,h:94});}
  else{rr(hx,838,W-28-hx,94,26,PNL,LN,4);mouse(hx+(pb?36:48),885,0);tx(PLD.pick?'Choose':left?'Fly there':'Press',hx+(pb?62:78),887,F(600,32),'#dff6fa');if(profile.level>=1){mouse(pb?1048:780,885,1);tx('All worlds',pb?1074:810,887,F(600,32),'#dff6fa');}tx(RI.seat==='pilot'&&!pb?'ready':'',W-60,887,F(700,30),'#40e0a0','right');}
  CK.tex.needsUpdate=true;}
/* before you've left Provisional Home: one big button where the recent worlds go (13z2) */
function leaveDraw(x,F,tx,rr,INK,on){const L=leaveState(),X=504,Y=164,w=CK_W-558,h=626,t=performance.now()/1000,cx=X+w/2,ok=L.ok;x.save();x.beginPath();x.roundRect(X,Y+14,w,h-14,56);x.fillStyle=ok?'#a8620c':'#39434f';x.fill();x.strokeStyle=INK;x.lineWidth=9;x.stroke();const g=x.createLinearGradient(0,Y,0,Y+h);if(ok){g.addColorStop(0,on?'#ffe27a':'#ffd24a');g.addColorStop(1,on?'#ffb52e':'#ffa51e');}else{g.addColorStop(0,'#8a95a3');g.addColorStop(1,'#66717f');}
  x.beginPath();x.roundRect(X,Y,w,h-22,56);x.fillStyle=g;x.fill();x.save();x.clip();/* rays turning behind it */if(ok){x.translate(cx,Y+212);x.rotate(t*.12);x.fillStyle='rgba(255,255,255,.17)';for(let i=0;i<12;i++){x.beginPath();x.moveTo(0,0);x.arc(0,0,700,i*Math.PI/6,i*Math.PI/6+Math.PI/12);x.fill();}}x.restore();x.beginPath();x.roundRect(X,Y,w,h-22,56);x.lineWidth=9;x.strokeStyle=INK;x.stroke();x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=6;x.beginPath();x.roundRect(X+15,Y+15,w-30,h-52,43);x.stroke();
  /* a rocket leaving a little planet that cracks */x.translate(cx-20,Y+196+(ok?5*Math.sin(t*2.2):0));x.lineJoin=x.lineCap='round';x.strokeStyle=INK;x.lineWidth=7;const p=x.createRadialGradient(-160,40,10,-130,80,120);p.addColorStop(0,ok?'#8fe07a':'#aab4bf');p.addColorStop(1,ok?'#2e8a3a':'#6a7684');x.fillStyle=p;x.beginPath();x.arc(-130,78,82,0,7);x.fill();x.stroke();x.fillStyle=ok?'#4fb0f0':'#8a96a4';x.beginPath();x.ellipse(-158,58,27,17,-.4,0,7);x.fill();x.beginPath();x.ellipse(-104,120,22,11,.3,0,7);x.fill();x.lineWidth=6;x.beginPath();x.moveTo(-72,20);x.lineTo(-98,42);x.lineTo(-86,60);x.lineTo(-116,82);x.lineTo(-104,98);x.stroke();
  x.save();x.translate(92,-28);x.rotate(.72);if(ok){const fl=1+.16*Math.sin(t*23);x.fillStyle='#ff6a2e';x.beginPath();x.moveTo(-27,72);x.quadraticCurveTo(-34,120*fl,0,166*fl);x.quadraticCurveTo(34,120*fl,27,72);x.fill();x.stroke();x.fillStyle='#ffe27a';x.beginPath();x.moveTo(-13,76);x.quadraticCurveTo(-15,104,0,124*fl);x.quadraticCurveTo(15,104,13,76);x.fill();}x.fillStyle=ok?'#ff4f42':'#98a2ae';for(const s of[-1,1]){x.beginPath();x.moveTo(s*38,14);x.quadraticCurveTo(s*80,40,s*74,94);x.lineTo(s*34,70);x.closePath();x.fill();x.stroke();}
  x.fillStyle='#fff8ea';x.beginPath();x.moveTo(0,-112);x.bezierCurveTo(56,-64,54,20,34,76);x.lineTo(-34,76);x.bezierCurveTo(-54,20,-56,-64,0,-112);x.fill();x.stroke();x.fillStyle=ok?'#ff4f42':'#98a2ae';x.beginPath();x.moveTo(0,-112);x.bezierCurveTo(24,-92,36,-70,41,-48);x.lineTo(-41,-48);x.bezierCurveTo(-36,-70,-24,-92,0,-112);x.fill();x.stroke();x.fillStyle=ok?'#4fb8ff':'#c4ccd4';x.beginPath();x.arc(0,-8,20,0,7);x.fill();x.stroke();x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.arc(-6,-14,6,0,7);x.fill();x.restore();x.restore();
  const two=L.t.length>16,W=L.t.split(' ');let a=L.t,b='';if(two){let k=1;while(k<W.length-1&&W.slice(0,k+1).join(' ').length<=L.t.length/2+2)k++;a=W.slice(0,k).join(' ');b=W.slice(k).join(' ');}
  const big=(s,yy)=>{let z=80;x.font=F(700,z);while(z>34&&x.measureText(s).width>w-90)x.font=F(700,z-=4);x.textAlign='center';x.lineWidth=16;x.strokeStyle=INK;x.strokeText(s,cx,yy);x.fillStyle='#ffffff';x.fillText(s,cx,yy);};if(b){big(a,Y+410);big(b,Y+490);}else big(a,Y+450);tx(L.s,cx,Y+556,F(600,32),INK,'center',w-60);CK.btns.push({id:'leave',X,Y,w,h});}
/* clicks and hover on the screen: a ray from the dot onto it */
function screenHit(cx,cy){if(!CK.scr||!rkInside)return null;ndc.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const h=ray.intersectObject(CK.scr,false)[0];if(!h||!h.uv)return null;
  const X=h.uv.x*CK_W,Y=(1-h.uv.y)*CK_H;return CK.btns.find(b=>X>=b.X&&X<=b.X+b.w&&Y>=b.Y&&Y<=b.Y+b.h)||{id:null};}
function screenHover(cx,cy){if(riBusy()||RI.deck)return;const b=screenHit(cx,cy),id=b?.id||null;CK.over=!!b;canvas.style.cursor=id?'pointer':'';if(id!==CK.hover){CK.hover=id;renderCock();if(id)try{tone(740,740,.03,'sine',.02);}catch(e){}}}
/* a click inside the rocket: on the screen (left: that world or button; right: the big menu), else on what you're looking at */
function screenClick(cx,cy,btn=0){if(riBusy())return;const b=RI.deck?null:screenHit(cx,cy);if(!b){if(!btn)riUse();return;}
  if(btn===2){if(profile.level<1){toast('Repair the rocket first: it can\'t fly anywhere yet');return;}try{tone(520,980,.12,'sine',.06);}catch(e){}openBigScreen();return;}
  if(!b.id)return;const k=b.id;try{tone(660,880,.06,'square',.04);}catch(e){}
  if(PLD.click(k))return;if(k==='leave'){leaveGo();return;}if(k==='dest'){RI.dest=null;renderCock();return;}if(k.startsWith('w:')){launchTo(k.slice(2));return;}
  if(k==='store'){openRinv();return;}
  if(k==='repair'){try{document.exitPointerLock();}catch(e){}$('rocket').hidden=false;renderRocket();}}
/* ---- the launch: from the pilot's chair. Picked while you're on your feet, the place is set and the chair glows: sit down and
   you're off. The engine bird runs us off; flying costs nothing (the user's rule) ---- */
function launchTo(dest){if(!worldRow(dest).ok)return false;if(landHeld())return false;
  if(rkInside&&!rkInside.out&&RI.on&&RI.seat!=='pilot'){RI.dest=dest;renderCock();try{tone(880,880,.07,'triangle',.05);tone(1320,1320,.12,'triangle',.05,.08);}catch(e){}toast(`${worldName(dest)} it is · sit in the pilot's chair to launch`,true);return true;}
  RI.dest=null;if(CLAS.ask(dest))return true;/* War Zone and Maze: first his class (13zy-class-1edit) */
  saveProfile();engLabel();renderInv();rkDest=dest;prepareDest(dest);playEngine(()=>startFlight(dest));renderCock();return true;}
setInterval(()=>{if(rkInside&&!flight&&!rkInside.out&&$('bigScr').hidden)renderCock();},500);
