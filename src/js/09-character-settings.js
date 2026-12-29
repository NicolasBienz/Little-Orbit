/* ================= cartoon character (1930s rubber-hose style, original design) =================
   Smooth parts modelled in Blender (head, body, gloves, shoes); arms and legs are bendy hoses rebuilt every frame.
   Toon shading with black ink outlines. Eyes are big pie-eyes, kept as settings for later customisation. */
const TOON={tpl:null,cfg:{eyeSize:1,eyeGap:1,pupil:'pie',skin:'#f2c8a0',shorts:'#d8342c',shirt:'#f4ead2',shoe:'#5a3218',glove:'#fbfbf6',hose:'#1a1412',hair:'#1a1412',dj:'flip',top:'none',hat:'none',cloth:'#3a6ea5',model:'little',lskin:'#28272b',lshoe:'#a3000f',mouth:'grin',leye:'black',hatCol:'#3a7bd5',hatDes:'plain'}};
/* your look (character menu), kept in this browser */
try{Object.assign(TOON.cfg,STORE.get('neon-orbit-look',{}));}catch(e){}
/* Little is the only player character; Classic and Guy stay in the code for NPCs later (newToon reads cfg.model) */
TOON.cfg.model='little';if(!TOON.cfg.hatCol)TOON.cfg.hatCol='#3a7bd5';
/* Sunny was removed: anyone still set to him is back to the classic character */
try{const l=STORE.get('neon-orbit-look');if(l?.model==='sunny'){l.model='classic';STORE.set('neon-orbit-look',l);}}catch(e){}
function saveLook(){try{const{pupil,hair,dj,top,hat,cloth,model,lskin,lshoe,hatCol,hatDes,mouth,leye}=TOON.cfg;STORE.set('neon-orbit-look',{pupil,hair,dj,top,hat,cloth,model,lskin,lshoe,hatCol,hatDes,mouth,leye});}catch(e){}if(TOON.av){TOON.av.root.removeFromParent();TOON.av=null;}}
loadModel('toon','toon.json',sc=>{TOON.tpl=sc;});
loadModel('guy','guy.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry=floatGeo(o.geometry.clone());o.geometry.applyMatrix4(o.matrixWorld);o.geometry.computeVertexNormals();}});TOON.tplGuy=sc;
  if(TOON.cfg.model==='guy'&&TOON.av){TOON.av.root.removeFromParent();TOON.av=null;}});
loadModel('guybody','guybody.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry=floatGeo(o.geometry.clone());o.geometry.applyMatrix4(o.matrixWorld);o.geometry.computeVertexNormals();}});TOON.tplGuyBody=sc;
  if(TOON.cfg.model==='guy'&&TOON.av){TOON.av.root.removeFromParent();TOON.av=null;}});
const GUYBODY={parts:[['G_Shirt','#cc7570',.78],['G_Collar','#f5ede6',.7],['G_Neck','#ffeb9e',.6],['G_Cord','#dbad4d',.45],['G_Jacket','#f2e8cc',.65],['G_Buttons','#f5e6c2',.35],
    /* no shorts: just his legs below the belt */['G_Belt','#33211a',.45],['G_Buckle','#e6c266',.3]],
  mat:(c,r)=>new THREE.MeshStandardMaterial({color:new THREE.Color(c),roughness:r,metalness:0,envMapIntensity:.25}),
  group(GB,list){const g=new THREE.Group();for(const[n,c,r]of list){const o=GB.getObjectByName(n);if(o){const m=new THREE.Mesh(o.geometry,GUYBODY.mat(c,r));g.add(m);if(!/Laces/.test(n))guyInk(m);}}return g;}};
const toonGrad=(()=>{const d=new Uint8Array([90,90,90,255,175,175,175,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
const toonMat=c=>new THREE.MeshToonMaterial({color:new THREE.Color(c),gradientMap:toonGrad});
const inkMat=(w=.012)=>{const m=new THREE.MeshBasicMaterial({color:0x0b0908,side:THREE.BackSide});m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(normal)*'+w.toFixed(4)+';');};m.customProgramCacheKey=()=>'ink'+w;return m;};
const INK=inkMat(.019),INK_THIN=inkMat(.009);
/* Guy's outline: a thick black line round every part of him that stays the same width on screen whichever way and from
   however close you look (thinning a little when he's far away), like a cartoon drawn in ink. It's a shell of each part
   drawn from behind, pushed out along the surface in screen space. Parts whose mesh is split along texture seams get
   "inkN", a normal averaged over every copy of a vertex, so the shell doesn't crack open at the seams */
const GUY_INK_U={uRes:{value:new THREE.Vector2(1280,720)},uPx:{value:7.5}};
const guyInkMat=(seam,side)=>{const m=new THREE.ShaderMaterial({side:side||THREE.BackSide,uniforms:GUY_INK_U,
  vertexShader:`uniform vec2 uRes;uniform float uPx;${seam?'attribute vec3 inkN;':''}
    void main(){vec4 c=projectionMatrix*modelViewMatrix*vec4(position,1.);vec3 nv=normalize(normalMatrix*${seam?'inkN':'normal'});
      vec2 d=(projectionMatrix*vec4(nv,0.)).xy;float l=length(d);if(l>1e-5)d/=l;
      float px=uPx*(uRes.y/900.)*clamp(6./c.w,.7,1.);c.xy+=d*px*2./uRes*c.w;c.z+=.00002*c.w;gl_Position=c;}`,
  fragmentShader:`void main(){gl_FragColor=vec4(.03,.025,.02,1.);}`,depthWrite:false});
  return m;};
const GUY_INK=guyInkMat(true),GUY_INK_HOSE=guyInkMat(false);
const _inkRes=new THREE.Vector2();
function inkNormals(geo){if(geo.attributes.inkN)return geo;const P=geo.attributes.position,N=geo.attributes.normal,acc=new Map(),key=i=>`${Math.round(P.getX(i)*2e4)},${Math.round(P.getY(i)*2e4)},${Math.round(P.getZ(i)*2e4)}`;
  for(let i=0;i<P.count;i++){const k=key(i);let a=acc.get(k);if(!a)acc.set(k,a=new V3());a.x+=N.getX(i);a.y+=N.getY(i);a.z+=N.getZ(i);}
  const out=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const a=acc.get(key(i)).clone().normalize();out[i*3]=a.x;out[i*3+1]=a.y;out[i*3+2]=a.z;}
  geo.setAttribute('inkN',new THREE.BufferAttribute(out,3));return geo;}
function guyInk(mesh){const o=new THREE.Mesh(inkNormals(mesh.geometry),GUY_INK);o.frustumCulled=false;
  o.onBeforeRender=r=>{r.getDrawingBufferSize(_inkRes);GUY_INK_U.uRes.value.copy(_inkRes);};mesh.add(o);return o;}
/* ---------- clothes: tops sit on the body (an egg about 41 cm wide, centred 20 cm up), hats on the head (centred 27 cm up) ---------- */
function dressToon(body,head,C){const col=C.cloth||'#3a6ea5',dark=new THREE.Color(col).multiplyScalar(.6).getStyle(),SPH=(r,ts,tl,ps=0,pl=Math.PI*2)=>new THREE.SphereGeometry(r,28,18,ps,pl,ts,tl);
  const add=(par,geo,c,x,y,z,sx=1,sy=1,sz=1,thin)=>{const m=inked(geo,c,thin);m.position.set(x,y,z);m.scale.set(sx,sy,sz);par.add(m);return m;};
  /* the body egg is .207 × .249 × .167: a shell a little bigger than that */const shell=(ts,tl,ps,pl,k=1.06)=>[SPH(1,ts,tl,ps,pl),.207*k,.249*k,.167*k*1.04];
  const top=C.top||'none';
  if(top==='overalls'){const[g,sx,sy,sz]=shell(Math.PI*.52,Math.PI*.48);add(body,g,col,0,.2,0,sx,sy,sz);
    const[b,bx,by,bz]=shell(Math.PI*.22,Math.PI*.34,Math.PI*.5-.55,1.1,1.07);add(body,b,col,0,.2,0,bx,by,bz);
    for(const s of[-1,1]){const st=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(s*.1,.37,.15),new V3(s*.13,.46,.06),new V3(s*.12,.44,-.12),new V3(s*.09,.3,-.17)]),12,.018,6,false);add(body,st,col,0,0,0,1,1,1,true);
      add(body,new THREE.CylinderGeometry(.02,.02,.012,12).rotateX(Math.PI/2),'#e8c060',s*.1,.36,.163,1,1,1,true);}
    add(body,new THREE.BoxGeometry(.1,.06,.012),dark,0,.29,.172,1,1,1,true);}
  else if(top==='hoodie'){const[g,sx,sy,sz]=shell(0,Math.PI*.78);add(body,g,col,0,.2,0,sx,sy,sz);
    /* the hood, bunched up behind the neck */add(body,SPH(1,0,Math.PI),col,0,.47,-.14,.2,.12,.13);
    add(body,new THREE.BoxGeometry(.2,.08,.012),dark,0,.15,.175,1,1,1,true);
    for(const s of[-1,1])add(body,new THREE.CylinderGeometry(.008,.008,.12,6),'#f4ead2',s*.05,.39,.17,1,1,1,true);}
  else if(top==='vest'){const[g,sx,sy,sz]=shell(Math.PI*.1,Math.PI*.62,Math.PI*.5+.42,Math.PI*2-.84,1.07);add(body,g,col,0,.2,0,sx,sy,sz);
    for(const s of[-1,1])add(body,new THREE.CylinderGeometry(.016,.016,.01,12).rotateX(Math.PI/2),'#e8c060',s*.085,.2,.172,1,1,1,true);}
  else if(top==='scarf'){add(body,new THREE.TorusGeometry(.13,.055,10,24).rotateX(Math.PI/2),col,0,.45,0);
    const tail=add(body,new THREE.BoxGeometry(.09,.22,.04),col,.08,.34,.17);tail.rotation.z=.12;add(body,new THREE.BoxGeometry(.09,.02,.045),dark,.095,.24,.17,1,1,1,true);}
  const hat=C.hat||'none';if(hat!=='none')dressHat(head,hat,C,add,SPH);}
/* hats: a colour (C.hatCol, or the clothes colour) and a design (C.hatDes): plain, two-tone (cream brim and band), stripes,
   panels (six, like a baseball cap), propeller (red/blue/yellow panels, green brim, a spinning propeller on beads on top).
   Panels and stripes are separate pieces, so their ink lines read as seams */
var HAT_CREAM='#f4ead2',PROP_PANELS=['#2a49a8','#f2b233','#d42a2a','#2a49a8','#f2b233','#d42a2a'];
function dressHat(head,hat,C,add,SPH){/* the other players of the city (13cp2): higher and further back, off the eyes */if(C.hatUp){const g=new THREE.Group();g.position.set(0,.13,-.05);g.rotation.x=-.17;g.scale.set(.96,.94,.96);head.add(g);head=g;}const des=C.hatDes||'plain',col=C.hatCol||C.cloth||'#3a6ea5',dark=new THREE.Color(col).multiplyScalar(.6).getStyle(),prop=des==='propeller';
  const trim=prop?'#1f9a4a':des==='twotone'?HAT_CREAM:dark;/* brim and band */
  const panelCol=i=>prop?PROP_PANELS[i%6]:des==='panels'?(i%2?HAT_CREAM:col):col;
  /* a dome (top of a sphere, down to thetaLen) or the side of a cylinder, in panels or stripes as the design asks */
  const dome=(par,y,sx,sy,sz,tl=Math.PI*.5)=>{if(des==='panels'||prop){for(let i=0;i<6;i++)add(par,SPH(1,0,tl,i*Math.PI/3,Math.PI/3),panelCol(i),0,y,0,sx,sy,sz);}
      else if(des==='stripes'){const n=4;for(let i=0;i<n;i++)add(par,SPH(1,tl*i/n,tl/n),i%2?HAT_CREAM:col,0,y,0,sx,sy,sz);}else add(par,SPH(1,0,tl),col,0,y,0,sx,sy,sz);};
  const tube=(par,rt,rb,h,y)=>{if(des==='panels'||prop){for(let i=0;i<6;i++)add(par,new THREE.CylinderGeometry(rt,rb,h,8,1,false,i*Math.PI/3,Math.PI/3),panelCol(i),0,y,0);}
      else if(des==='stripes'){const n=4;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;add(par,new THREE.CylinderGeometry(rb+(rt-rb)*b,rb+(rt-rb)*a,h/n,28),i%2?HAT_CREAM:col,0,y-h/2+h*(a+b)/2,0);}}
      else add(par,new THREE.CylinderGeometry(rt,rb,h,28),col,0,y,0);};
  let top=null;/* where a propeller goes: [parent, y] */
  if(hat==='cap'){dome(head,.37,.322,.27,.322);
    /* the bill: flat and straight out in front, level with the bottom edge of the crown, so the crown stops where it starts */
    const sh=new THREE.Shape(),ri=.27,A=1.35;for(let k=0;k<=16;k++){const a=-A+2*A*k/16;sh[k?'lineTo':'moveTo'](ri*Math.sin(a),ri*Math.cos(a));}
    for(let k=0;k<=20;k++){const a=1.72-3.44*k/20;sh.lineTo(.3*Math.sin(a),.1+.42*Math.cos(a));}
    const g=new THREE.ExtrudeGeometry(sh,{depth:.022,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:1,curveSegments:4}).rotateX(Math.PI/2);
    g.computeVertexNormals();
    const br=add(head,g,trim,0,.398,0);/* its underside on the crown's rim (y .37), dead level */
    /* its outline from a welded copy with smooth normals: the extrusion's faces each have their own normals, so pushed out
       one by one they came apart at the edges and left a gap between the outline and the brim */
    {const gi=g.clone();gi.deleteAttribute('normal');gi.deleteAttribute('uv');const w=mergeVertices(gi,1e-4);w.computeVertexNormals();br.children[0].geometry=w;}
    add(head,SPH(.03),prop?'#d42a2a':trim,0,.64,0,1,1,1,true);top=[head,.66];}
  else if(hat==='beanie'){dome(head,.37,.32,.3,.32);add(head,new THREE.TorusGeometry(.31,.045,10,32).rotateX(Math.PI/2),trim,0,.39,0);if(!prop)add(head,SPH(.075),des==='twotone'?col:HAT_CREAM,0,.7,0);top=[head,.67];}
  else if(hat==='tophat'){const g=new THREE.Group();g.position.set(.02,.56,0);g.rotation.z=-.12;head.add(g);const base=des==='plain'?'#2a2830':col;
    add(g,new THREE.CylinderGeometry(.27,.27,.025,28),des==='plain'?base:trim,0,0,0);if(des==='plain')add(g,new THREE.CylinderGeometry(.16,.17,.34,28),base,0,.18,0);else tube(g,.16,.17,.34,.18);
    add(g,new THREE.CylinderGeometry(.172,.175,.06,28),des==='plain'?col:trim,0,.06,0,1,1,1,true);top=[g,.36];}
  else if(hat==='straw'){const g=new THREE.Group();g.position.set(0,.5,0);g.rotation.x=-.08;head.add(g);const straw=des==='plain'?'#e3c271':col;
    add(g,new THREE.CylinderGeometry(.48,.5,.025,36),des==='plain'?straw:trim,0,0,0);if(des==='plain')add(g,new THREE.CylinderGeometry(.2,.23,.17,28),straw,0,.09,0);else tube(g,.2,.23,.17,.09);
    add(g,new THREE.CylinderGeometry(.232,.236,.05,28),des==='plain'?col:trim,0,.03,0,1,1,1,true);top=[g,.19];}
  if(prop&&top)hatProp(top[0],top[1],add,SPH);}
/* the propeller: three beads on a stalk, two twisted red blades, spinning (faster while it's moving) */
function hatProp(par,y,add,SPH){const g=new THREE.Group();g.position.y=y;par.add(g);
  ['#f2c533','#5ab4e0','#f28a2e'].forEach((c,i)=>add(g,SPH(1),c,0,.025+i*.042,0,.026,.022,.026,true));
  const rot=new THREE.Group();rot.position.y=.14;g.add(rot);add(rot,SPH(.016),'#d42a2a',0,0,0,1,1,1,true);
  for(const s of[-1,1]){const bl=new THREE.BoxGeometry(.26,.007,.065,8,1,1),P=bl.attributes.position;for(let k=0;k<P.count;k++){const x=P.getX(k),z=P.getZ(k),t=.5*x/.13;/* twist and taper */
      P.setZ(k,z*(1-.3*Math.abs(x)/.13));P.setY(k,P.getY(k)+z*Math.sin(t)*s*.9);}bl.computeVertexNormals();add(rot,bl,'#d42a2a',s*.14,0,0,1,1,1,true);}
  const m=rot.children[0].userData.mesh;let last=performance.now(),prevW=null;
  m.onBeforeRender=()=>{const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;const w=new V3();rot.getWorldPosition(w);const v=prevW?w.distanceTo(prevW)/Math.max(dt,1e-3):0;prevW=w;
    rot.rotation.y+=dt*(5+Math.min(30,v*6));};return g;}
function inked(geo,col,thin){const g=new THREE.Group(),m=new THREE.Mesh(geo,toonMat(col)),o=new THREE.Mesh(geo,thin?INK_THIN:INK);g.add(o,m);g.userData.mesh=m;return g;}
/* a bendy hose: a tube along a quadratic curve, its vertices rewritten in place each frame */
function makeHose(r,col){const S=14,Rn=8,pos=new Float32Array((S+1)*Rn*3),nor=new Float32Array((S+1)*Rn*3),idx=[];
  for(let i=0;i<S;i++)for(let k=0;k<Rn;k++){const a=i*Rn+k,b=i*Rn+(k+1)%Rn,c=(i+1)*Rn+k,d=(i+1)*Rn+(k+1)%Rn;idx.push(a,b,c,b,d,c);}   /* wound so the outside faces the viewer */
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setIndex(idx);
  const g=inked(geo,col);g.userData.r=r;g.userData.S=S;g.userData.Rn=Rn;g.traverse(o=>o.frustumCulled=false);return g;}
const _h={a:new V3(),b:new V3(),c:new V3(),p:new V3(),t:new V3(),n:new V3(),bn:new V3(),up:new V3(0,0,1)};
function bendHose(h,p0,p1,ctrl){const{S,Rn,r}=h.userData,geo=h.userData.mesh.geometry,P=geo.attributes.position.array,N=geo.attributes.normal.array;
  for(let i=0;i<=S;i++){const t=i/S,u=1-t;
    _h.p.set(u*u*p0.x+2*u*t*ctrl.x+t*t*p1.x,u*u*p0.y+2*u*t*ctrl.y+t*t*p1.y,u*u*p0.z+2*u*t*ctrl.z+t*t*p1.z);
    _h.t.set(2*u*(ctrl.x-p0.x)+2*t*(p1.x-ctrl.x),2*u*(ctrl.y-p0.y)+2*t*(p1.y-ctrl.y),2*u*(ctrl.z-p0.z)+2*t*(p1.z-ctrl.z)).normalize();
    _h.n.crossVectors(_h.t,Math.abs(_h.t.z)>.9?_h.a.set(1,0,0):_h.up).normalize();_h.bn.crossVectors(_h.t,_h.n);
    const rr=r*(1+.12*Math.sin(t*Math.PI));
    for(let k=0;k<Rn;k++){const a=k/Rn*Math.PI*2,cx=Math.cos(a),sy=Math.sin(a),j=(i*Rn+k)*3;
      const nx=_h.n.x*cx+_h.bn.x*sy,ny=_h.n.y*cx+_h.bn.y*sy,nz=_h.n.z*cx+_h.bn.z*sy;N[j]=nx;N[j+1]=ny;N[j+2]=nz;P[j]=_h.p.x+nx*rr;P[j+1]=_h.p.y+ny*rr;P[j+2]=_h.p.z+nz*rr;}}
  geo.attributes.position.needsUpdate=true;geo.attributes.normal.needsUpdate=true;geo.computeBoundingSphere();}
/* big pie-eyes: a white oval, a black pupil with a slice cut out, and a lid for blinking */
function makeEye(cfg){const g=new THREE.Group(),s=cfg.eyeSize;
  const white=inked(new THREE.SphereGeometry(1,24,16),'#ffffff',true);white.scale.set(.075*s,.105*s,.035*s);g.add(white);
  /* classic pie-eye: a tall black oval with a slice cut out at the upper right */
  const heart=()=>{const sh=new THREE.Shape();sh.moveTo(0,-.9);sh.bezierCurveTo(-1.3,.05,-.75,1.05,0,.45);sh.bezierCurveTo(.75,1.05,1.3,.05,0,-.9);return new THREE.ShapeGeometry(sh,12);};
  const P=cfg.pupil,pg=P==='pie'?new THREE.CircleGeometry(1,32,Math.PI*.25+.38,Math.PI*2-.76):P==='heart'?heart():new THREE.CircleGeometry(1,24);
  const pupil=new THREE.Mesh(pg,new THREE.MeshBasicMaterial({color:P==='heart'?0xe0304a:0x0b0908}));pupil.scale.set(.04*s,.068*s,1);
  if(P==='dot')pupil.scale.set(.026*s,.03*s,1);if(P==='heart')pupil.scale.set(.05*s,.05*s,1);if(P==='sleepy'){pupil.scale.set(.045*s,.03*s,1);pupil.position.y=-.02*s;}pupil.position.z=.037*s;g.add(pupil);
  const shine=new THREE.Mesh(new THREE.CircleGeometry(1,12),new THREE.MeshBasicMaterial({color:0xffffff}));shine.scale.setScalar(.008*s);shine.position.set(-.012*s,.03*s,.038*s);g.add(shine);
  g.userData={pupil,shine,white,s};return g;}
function newToon(){const C=TOON.cfg,T={},get=n=>TOON.tpl.getObjectByName(n).geometry;
  /* Little (12s-little.js): his own model and animation; the classic character stands in until he has loaded */
  if(C.model==='little'){const L=newLittle(C);if(L)return L;}
  const root=new THREE.Group(),hips=new THREE.Group(),body=new THREE.Group(),head=new THREE.Group();root.add(hips);hips.add(body);body.add(head);
  let nose,ears,hair,eyes,smile,oh,cheek,ohm;
  if(C.model==='guy'&&TOON.tplGuy){/* Guy: the player's own head from Blender (blender/guy), textured, on the classic body */
    /* his own body, designed around his head (blender/guy/body.py): rose shirt with a rounded collar and cord tie, an open
       cream bolero jacket with rolled edges, puffy brown shorts with a belt. The classic body until it has loaded */
    const GB=TOON.tplGuyBody;
    if(GB){for(const[n,c,r]of GUYBODY.parts){const o=GB.getObjectByName(n);if(!o)continue;const m=new THREE.Mesh(o.geometry,GUYBODY.mat(c,r));m.position.y=.2;body.add(m);if(!/Buttons|Cord/.test(n))guyInk(m);}}
    else{body.add(inked(get('T_Body'),C.shirt).translateY(.2));body.add(inked(get('T_Shorts'),C.shorts).translateY(.2));const bt=inked(get('T_Buttons'),'#f6d04a',true);bt.position.y=.2;body.add(bt);}
    head.position.y=.47;const src=TOON.tplGuy.getObjectByName('G_Head'),g=new THREE.Group(),m=new THREE.Mesh(src.geometry,new THREE.MeshStandardMaterial({map:src.material.map,roughness:.7,metalness:0,envMapIntensity:.2}));
    /* soft shading, with the screen-space outline (the old fixed-width shell showed through on this mesh) */g.add(m);guyInk(m);/* the head was modelled turned: its ears sit at (-.245,-.187,.193) and (.121,-.144,-.207). Turn it 47.6° and shift it
       sideways so the ears are straight across from each other, each .27 from the middle of his body */
    g.rotation.y=-47.55*Math.PI/180;g.position.x=.0367;
    /* then the whole head tilted 12° towards his left shoulder (your right, looking at him from the front), round the neck */
    const gt=new THREE.Group();gt.position.y=.27;gt.rotation.z=-12*Math.PI/180;gt.add(g);head.add(gt);
    /* his face is painted on, so the eyes and mouth don't move: stand-ins keep the animation code happy */
    hair=new THREE.Group();head.add(hair);eyes=[0,1].map(()=>{const e=new THREE.Group();e.userData={pupil:new THREE.Object3D(),shine:new THREE.Object3D(),s:1};head.add(e);return e;});
    /* blinking: a skin-coloured lid over each painted eye (made from the head's own surface, prep_guy.py), shown only above a
       line that sweeps down over the eye and back up, with a dark lash line on its edge. Timed by the usual blink */
    ['G_LidR','G_LidL'].forEach((n,i)=>{const lo=TOON.tplGuy.getObjectByName(n);if(!lo)return;lo.geometry.computeBoundingBox();const bb=lo.geometry.boundingBox,top=bb.max.y+.004,bot=bb.min.y+.003;
      const U={uCut:{value:top}},lm=new THREE.MeshStandardMaterial({color:new THREE.Color('#ffe994'),roughness:.7,metalness:0,envMapIntensity:.2});
      lm.onBeforeCompile=sh=>{sh.uniforms.uCut=U.uCut;sh.vertexShader='varying float vLY;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLY=position.y;');
        sh.fragmentShader='uniform float uCut;varying float vLY;\n'+sh.fragmentShader.replace('void main() {','void main() {\nif(vLY<uCut)discard;').replace('#include <dithering_fragment>','if(vLY<uCut+.007)gl_FragColor.rgb=vec3(.07,.05,.04);\n#include <dithering_fragment>');};
      lm.customProgramCacheKey=()=>'guylid';const lid=new THREE.Mesh(lo.geometry,lm);g.add(lid);const e=eyes[i];
      lid.onBeforeRender=()=>{const k=Math.min(1,Math.max(0,(1-e.scale.y)/.9));U.uCut.value=top-k*(top-bot);};});
    smile=new THREE.Group();head.add(smile);oh=new THREE.Group();head.add(oh);cheek=[];}
  else{
  body.add(inked(get('T_Body'),C.shirt).translateY(.2));body.add(inked(get('T_Shorts'),C.shorts).translateY(.2));const bt=inked(get('T_Buttons'),'#f6d04a',true);bt.position.y=.2;body.add(bt);
  head.position.y=.47;const hd=inked(get('T_Head'),C.skin);hd.position.y=.27;head.add(hd);
  nose=inked(get('T_Nose'),'#e06a4e',true);nose.position.set(0,.22,.31);head.add(nose);
  ears=inked(get('T_Ears'),C.skin,true);ears.position.y=.27;head.add(ears);hair=inked(get('T_Hair'),C.hair,true);hair.position.y=.27;head.add(hair);
  eyes=[1,-1].map(sx=>{const e=makeEye(C);e.position.set(sx*.085*C.eyeGap,.34,.272);e.rotation.y=sx*.22;head.add(e);return e;});
  /* mouth: a wide smile that can open into an "O" */
  smile=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new V3(-.1,.17,.27),new V3(0,.085,.33),new V3(.1,.17,.27)),16,.011,6,false),new THREE.MeshBasicMaterial({color:0x0b0908}));head.add(smile);
  oh=new THREE.Group();const ohm=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0x2a0606}));ohm.scale.set(.04,.05,.02);oh.add(ohm);oh.position.set(0,.13,.3);oh.visible=false;head.add(oh);
  cheek=[1,-1].map(sx=>{const m=new THREE.Mesh(new THREE.CircleGeometry(.035,16),new THREE.MeshBasicMaterial({color:0xf08a7a,transparent:true,opacity:.55}));m.position.set(sx*.17,.18,.25);m.rotation.y=sx*.6;head.add(m);return m;});
  }
  /* hands and feet, plus the hoses that join them to the body */
  const GB=C.model==='guy'&&TOON.tplGuy?TOON.tplGuyBody:null;
  const gl=[1,-1].map(sx=>{const g=GB?GUYBODY.group(GB,[['G_Glove','#faf7f0',.5],['G_GloveCuff','#cc7570',.75]]):inked(get('T_Glove'),C.glove);g.scale.set(sx,1,1);root.add(g);return g;});
  const sh=[1,-1].map(()=>{let g=new THREE.Group();if(GB){g=GUYBODY.group(GB,[['G_Shoe','#6b2e1f',.28],['G_Laces','#f5ede6',.6],['G_Sole','#2b1c14',.6]]);}else{g.add(inked(get('T_Shoe'),C.shoe));g.add(inked(get('T_Sole'),'#2a1a10',true));}root.add(g);return g;});
  const arms=[makeHose(.026,C.hose),makeHose(.026,C.hose)],legs=[makeHose(.03,C.hose),makeHose(.03,C.hose)];arms.forEach(a=>root.add(a));legs.forEach(l=>root.add(l));
  /* Guy's arms are his cream jacket sleeves and his legs dark socks, softly shaded like the rest of him, with his outline */
  if(GB){T.shW=.15;/* his slimmer shoulders */T.hipX=.06;T.hipY=.12;/* legs start up inside his shirt: he wears no shorts */for(const[h,c,r]of[...arms.map(a=>[a,'#f2e8cc',.032]),...legs.map(l=>[l,'#4d3326',.03])]){h.userData.r=r;h.children[0].material=GUY_INK_HOSE;h.children[0].onBeforeRender=r=>{r.getDrawingBufferSize(_inkRes);GUY_INK_U.uRes.value.copy(_inkRes);};h.userData.mesh.material=GUYBODY.mat(c,.65);}}
  root.traverse(o=>{o.frustumCulled=false;});
  dressToon(body,head,C);
  /* Guy's outline only round the outside: every ink shell is drawn after the world but before Guy himself and doesn't
     mark the depth, so Guy then paints over every bit of it that falls on him, leaving just the ring round his silhouette */
  if(GB)root.traverse(o=>{if(o.isMesh)o.renderOrder=o.material===GUY_INK||o.material===GUY_INK_HOSE?1:2;});if(C.hat&&C.hat!=='none')hair.visible=false;
  Object.assign(T,{root,hips,body,head,eyes,smile,oh,gl,sh,arms,legs,t:0,ph:0,blink:0,nextBlink:2,look:new THREE.Vector2(),lookT:new THREE.Vector2(),nextLook:1.5,air:0,land:0,sq:1,sqv:0});
  return T;}
/* ---------- cartoon animation: idle bob, springy strut, squash-and-stretch jumps, paddling ---------- */
const _v=[new V3(),new V3(),new V3(),new V3(),new V3(),new V3(),new V3(),new V3()],_zv=new V3();
/* breaststroke key poses, in the body's own space (x out to the side, y toward the head, z toward the belly):
   glide with arms ahead, sweep out, pull in under the chest, shoot forward again; the legs frog-kick as the arms recover */
const BS_ARM=[[0,.06,.8,.06],[.3,.38,.64,.08],[.55,.15,.36,.22],[.75,.08,.52,.14],[1,.06,.8,.06]];
const BS_LEG=[[0,.06,-.48,-.02],[.45,.07,-.46,-.02],[.68,.2,-.2,-.22],[.83,.36,-.42,-.06],[1,.06,-.48,-.02]];
function bsKey(K,p){for(let i=0;i<K.length-1;i++)if(p<=K[i+1][0]){const a=K[i],b=K[i+1],t=(p-a[0])/(b[0]-a[0]),e=t*t*(3-2*t);return[a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e,a[3]+(b[3]-a[3])*e];}return K[0].slice(1);}
function toonAnim(T,dt,st){if(!T)return;dt=Math.min(dt,.05);if(T.little){littleAnim(T,dt,st);return;}T.t+=dt;const z=st.zen||0;   /* z: meditating (Esc menu, 12x), 0 to 1 */const roll=st.roll,wall=st.wall||0,flip=roll!=null?roll:st.flip,sp=st.swim?0:wall?1:st.speed,air=st.air&&!st.swim&&!wall;
  T.run=(T.run||0)+((st.run||0)-(T.run||0))*Math.min(1,dt*6);const rn=st.swim||air?0:T.run;   /* running: blends in a run (see the limbs below) */
  T.ph+=dt*(st.swim?5:(4+sp*7)*1.5*(1+.5*rn))*Math.max(sp,st.swim?.6:.0001);   /* steps 50% quicker than they were, so the feet keep up with the ground */const s=Math.sin(T.ph),c=Math.cos(T.ph);
  /* landing squash: a spring on the body's height scale */
  if(T.air&&!air){T.sqv-=2.6;}T.air=air;
  const sqT=air?(st.vy>0?1.16:1.06):1+(sp>.05?.04*Math.abs(c):.025*Math.sin(T.t*2.4));
  T.sqv+=(sqT-T.sq)*dt*180;T.sqv*=Math.pow(.0009,dt);T.sq+=T.sqv*dt;const sq=Math.max(.6,Math.min(1.4,T.sq)),wide=1/Math.sqrt(sq);
  /* body: bounce, lean, squash */
  const bounce=air?.06:sp>.05?Math.abs(s)*.075*sp:.012*Math.sin(T.t*2.4);
  T.hips.position.y=.5+bounce*(1-rn)+rn*.1*(1-Math.abs(c));   /* running: in the air between steps, lowest as a foot lands */T.hips.scale.set(wide,sq,wide);T.hips.rotation.x=air?-.1:st.swim?1.3:sp*.16+rn*.22;if(st.swim)T.bs=(T.bs||0)+dt/1.35;T.hips.rotation.z=sp>.05?s*.06*sp:Math.sin(T.t*1.2)*.02;
  /* wall run: lean out from the wall, chest forward · double jump: a full forward somersault */
  if(wall){T.hips.rotation.z=wall*.42;T.hips.rotation.x=.22;}
  if(st.sit){T.hips.position.y=.32;T.hips.rotation.x=-.06;T.hips.rotation.z=0;T.hips.scale.set(1,1,1);}   /* sitting: down on the cushion, leaning back a touch */
  /* meditating: sitting up straight in the air, breathing slowly */
  if(z>0){T.hips.position.y+=(.44-T.hips.position.y)*z;T.hips.rotation.x*=1-z;T.hips.rotation.z*=1-z;const b=1+.02*Math.sin(T.t*1.3);T.hips.scale.set(T.hips.scale.x+(1-T.hips.scale.x)*z,T.hips.scale.y+(b-T.hips.scale.y)*z,T.hips.scale.z+(1-T.hips.scale.z)*z);}
  const dj=roll!=null?'flip':TOON.cfg.dj||'flip';T.hips.rotation.y=0;
  if(flip!=null){const e=flip<.5?2*flip*flip:1-2*(1-flip)*(1-flip);if(dj==='flip'){T.hips.rotation.x=e*Math.PI*2;T.hips.position.y+=(roll!=null?-.42:.4)*Math.sin(Math.PI*flip);}   /* a roll tumbles low along the ground, a double jump flips high */else if(dj==='spin'){T.hips.rotation.y=e*Math.PI*2;T.hips.position.y+=.12*Math.sin(Math.PI*flip);}else T.hips.position.y+=.1*Math.sin(Math.PI*flip);}
  T.head.rotation.x=(flip!=null?0:-T.hips.rotation.x*.6)+(sp>.05?Math.sin(T.ph*2+.6)*.06:Math.sin(T.t*1.7)*.03);T.head.rotation.z=sp>.05?-s*.08:Math.sin(T.t*.9)*.04;if(st.swim){const bp=T.bs%1;T.head.rotation.x=-.85-.4*Math.max(0,Math.sin((bp-.4)/.4*Math.PI));T.head.rotation.z=0;}T.head.position.y=.47+(air&&st.vy>0?.03:0);
  /* sitting: the body keeps still, the head turns towards where you look (up to 90° either side) and tips up or down a little */
  if(st.sit){T.head.rotation.y=st.headYaw||0;T.head.rotation.x=-(st.headPitch||0)*.45;T.head.rotation.z=0;}else T.head.rotation.y=0;
  if(z>0){T.head.rotation.x+=(.14+.02*Math.sin(T.t*1.3)-T.head.rotation.x)*z;T.head.rotation.z*=1-z;}   /* meditating: head bowed a little */
  /* face: blinking, glancing, an "O" mouth in the air */
  T.blink-=dt;if(T.blink<-.12){T.nextBlink-=dt;if(T.nextBlink<0){T.blink=.12;T.nextBlink=1.6+Math.random()*3.4;}}
  const lid=(T.blink>0?Math.max(.08,Math.abs(T.blink/.06-1)):1)*(1-z)+.07*z;   /* eyes closed while meditating */T.nextLook-=dt;if(T.nextLook<0){T.lookT.set((Math.random()-.5)*1.4,(Math.random()-.5)*.8);T.nextLook=1+Math.random()*2.5;}
  if(sp>.2||air)T.lookT.set(0,air?.6:0);T.look.lerp(T.lookT,Math.min(1,dt*10));
  for(const e of T.eyes){e.scale.y=lid*(air?1.12:1);const u=e.userData;u.pupil.position.x=T.look.x*.025*u.s;u.pupil.position.y=T.look.y*.03*u.s;u.shine.position.x=-.012*u.s+T.look.x*.025*u.s;}
  T.oh.visible=air&&flip==null;T.smile.visible=!T.oh.visible;
  /* the "awooga" emote: eyes shoot out on springs, boing twice, then snap back */
  {const em=st.emote;T.eyes.forEach((e,i)=>{const u=e.userData;if(!u.base){u.base=e.position.clone();u.ry=e.rotation.y;
      const pts=[];for(let k=0;k<=140;k++){const a=k/140*Math.PI*2*7;pts.push(new V3(Math.cos(a)*.024,Math.sin(a)*.024,k/140));}
      u.spring=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),280,.0055,5,false),new THREE.MeshBasicMaterial({color:0x1a1412}));u.spring.visible=false;e.parent.add(u.spring);}
    let ext=0;if(em!=null){const t=em;
      if(t<2.05){ext=.34*(1-Math.exp(-5*t)*Math.cos(17*t));for(const t0 of[.75,1.35])if(t>t0&&t<t0+.38)ext+=.11*Math.sin((t-t0)/.38*Math.PI);}
      else{const r=(t-2.05)/.3;ext=Math.max(0,.34*(1-r))*(1+.15*Math.sin(r*9));}}
    const dir=new V3(Math.sin(u.ry),0,Math.cos(u.ry));e.position.copy(u.base).addScaledVector(dir,ext);const sc=1+ext*1.7;if(ext>0)e.scale.set(sc,e.scale.y*sc,sc);else e.scale.x=e.scale.z=1;
    u.spring.visible=ext>.012;if(u.spring.visible){u.spring.position.copy(u.base);u.spring.rotation.set(0,u.ry,0);u.spring.scale.set(1,1,ext);}});
    if(em!=null&&em<2.2){T.oh.visible=true;T.smile.visible=false;T.oh.scale.set(1.5,1.9+.3*Math.sin(em*14),1.5);T.head.rotation.x-=.18*Math.exp(-3*em);}}T.oh.scale.setScalar(st.vy>0?1.1:.85);
  axeBody(T);
  /* limbs: work out shoulder/hip anchors in the character's own space after the body moved */
  T.root.updateMatrixWorld(true);const inv=T.root.matrixWorld.clone().invert();
  const anchor=(x,y,z,out)=>out.set(x,y,z).applyMatrix4(T.body.matrixWorld).applyMatrix4(inv);
  for(let i=0;i<2;i++){const sx=i?-1:1,ph=i?Math.PI:0,ls=Math.sin(T.ph+ph),lc=Math.cos(T.ph+ph);
    /* legs */
    const hip=anchor(sx*(T.hipX||.095),T.hipY||.02,0,_v[0]),foot=_v[1];
    if(st.swim){const[x,y,z]=bsKey(BS_LEG,T.bs%1);anchor(sx*x,y,z,foot);}
    else if(air)foot.set(sx*.13,st.vy>0?.3:.16,st.vy>0?.12:.04*ls);
    else if(sp>.05)foot.set(sx*.11,.15+Math.max(0,lc)*.16*sp,ls*.26*sp);
    else foot.set(sx*.12,.15,0);
    /* running: the foot pushes off behind with the heel kicked up, then the knee drives forward and up before it lands */
    if(rn>0&&!st.swim&&!air&&sp>.05){const sw=Math.max(0,lc),bk=Math.max(0,-ls);foot.lerp(_zv.set(sx*.1,.15+sw*.24+sw*bk*.14,ls*.36-sw*bk*.1),rn);}
    if(wall)foot.set(sx*.11+wall*.09,.16+Math.max(0,lc)*.22,ls*.3);
    if(st.sit)foot.set(sx*.13,.08,.5);   /* sitting: feet on the floor in front of the seat */
    if(flip!=null){if(dj==='flip')anchor(sx*.09,-.17,.18,foot);else if(dj==='spin')foot.set(sx*.06,.12,0);else foot.set(sx*.3,.1+.05*Math.sin(Math.PI*flip),0);}
    /* meditating: legs crossed, each foot tucked in under the other knee, knees out wide */
    if(z>0)foot.lerp(_zv.set(-sx*.09,T.hips.position.y-.15+(i?.045:0),.27),z);
    const kneeOut=st.sit?_v[2].set(hip.x,hip.y+.02,.5):_v[2].copy(hip).lerp(foot,.5).add(_v[3].set(sx*(st.swim?.13:.04),st.swim?.05:0,st.swim?-.02:.09+(air?.08:0)));if(z>0)kneeOut.lerp(_zv.set(sx*.34,T.hips.position.y-.06,.22),z);if(rn>0&&sp>.05)kneeOut.z+=rn*(.08+.08*Math.max(0,lc));bendHose(T.legs[i],hip,_v[4].copy(foot).add(_v[5].set(0,.02,.0)),kneeOut);
    T.sh[i].position.copy(foot);T.sh[i].rotation.x=air?-.4:sp>.05?-ls*.35*sp:0;T.sh[i].rotation.x*=1-z;T.sh[i].rotation.y=-sx*1.25*z;T.sh[i].scale.setScalar(1);
    /* arms */
    const sho=anchor(sx*(T.shW||.2),.33,0,_v[0]),hand=_v[1];
    if(st.swim){const[x,y,z]=bsKey(BS_ARM,T.bs%1);anchor(sx*x,y,z,hand);}
    else if(air){hand.set(sx*.42,st.vy>0?1.45:1.15,.05);}
    else if(sp>.05){hand.set(sx*(.3+Math.abs(ls)*.04),.62+Math.max(0,-ls)*.12*sp+bounce,-ls*.32*sp);}
    else hand.set(sx*(.3+.01*Math.sin(T.t*1.3+i)),.6+.012*Math.sin(T.t*2.4+.5)+bounce,.03);
    /* running: arms bent at the elbow, pumping forward and back against the legs, close to the body */
    if(rn>0&&!st.swim&&!air&&sp>.05)hand.lerp(_zv.set(sx*.24,.66+Math.max(0,-ls)*.1+bounce,-ls*.3+.04),rn);
    if(wall){if(sx===wall)hand.set(wall*.5,1.02+.03*Math.sin(T.t*10),.18);else hand.set(-wall*.4,.82,-ls*.3);}
    if(flip!=null){if(dj==='flip')anchor(sx*.15,.02,.24,hand);else if(dj==='spin')hand.set(sx*.56,.95,0);else hand.set(sx*.48,1.38,0);}
    axeHand(T,i,hand);
    if(z>0)hand.lerp(_zv.set(sx*.29,T.hips.position.y-.01,.24),z);   /* meditating: hands resting on the knees */
    const elbow=_v[2].copy(sho).lerp(hand,.5).add(_v[3].set(sx*.1,air?-.05:.02,-.06));if(z>0)elbow.lerp(_zv.set(sx*.36,(sho.y+hand.y)*.5,.03),z);if(rn>0&&sp>.05)elbow.lerp(_zv.set(sx*.3,sho.y-.2,Math.min(sho.z,hand.z)-.08),rn*.85);bendHose(T.arms[i],sho,hand,elbow);
    const g=T.gl[i];g.position.copy(hand);
    g.rotation.set(air&&st.vy>0?Math.PI:sp>.05?ls*.6:0,0,air?sx*-.5:sx*-.15+(sp>.05?0:.06*Math.sin(T.t*2+i)));if(z>0){g.rotation.x*=1-z;g.rotation.z=g.rotation.z*(1-z)-sx*1.2*z;}}}

/* ---------- settings (kept in this browser) and the Esc menu ---------- */
const SET=Object.assign({vol:70,music:100,sfx:100,npc:100,foe:100,rck:100,wx:100,res:100,bri:100,shake:true,lamp:true,lotcam:false,fps:false,hit:false,fov:72,sens:100,hex:false},(()=>{try{return STORE.get(KEY+'-settings',{});}catch(e){return{};}})());
/* the raised view on lots is off unless he switches it on himself (the user's rule). It used to be on, and every saved setting holds that without anybody having chosen it: switched off once */
if(!SET.lotOff){SET.lotOff=1;SET.lotcam=false;}
if(SET.fovLot==null)SET.fovLot=SET.fov;
/* walking field of view: one for the open, curved ground and one for standing on a lot; the view blends between them */
let fpFovNow=()=>fp&&fp.onLot?SET.fovLot:SET.fov;
function saveSet(){try{STORE.set(KEY+'-settings',SET);}catch(e){}}
var SET_VOLS=[['vol','Vol'],['music','Mus'],['sfx','Sfx'],['npc','Npc'],['foe','Foe'],['rck','Rck'],['wx','Wx']];
function showSet(){$('sHex').checked=!!SET.hex;for(const[k,id]of SET_VOLS){$('s'+id).value=SET[k];$('o'+id).textContent=SET[k]+'%';}$('sView').value=SET.view==='third'||SET.view==='front'?SET.view:'';$('sShake').checked=SET.shake!==false;$('sLamp').checked=SET.lamp!==false;$('sFps').checked=!!SET.fps;$('sRes').value=SET.res;$('oRes').textContent=SET.res+'%';$('sBri').value=SET.bri;$('oBri').textContent=SET.bri+'%';$('sFov').value=SET.fov;$('oFov').textContent=SET.fov+'°';$('sFovL').value=SET.fovLot;$('oFovL').textContent=SET.fovLot+'°';$('sSens').value=SET.sens;$('oSens').textContent=(SET.sens/100).toFixed(2)+'×';}
/* the volumes: everything, and each kind of sound on top of it (each its own gain, see audio() in 10). Moving one plays a little of what it changes */
for(const[k,id]of SET_VOLS)$('s'+id).oninput=e=>{SET[k]=+e.target.value;saveSet();showSet();setVols();const n=performance.now();if(n-(showSet.t||0)<220)return;showSet.t=n;try{if(k==='npc')sfx('alien');else if(k==='foe')busIn('foe',()=>sample('impact-medium-soft',{rate:.6,g:.8}));else if(k==='rck')busIn('rck',()=>noise(.35,260,.8,.4));else if(k==='wx'){if(!WSN['wx-rain'])busIn('wx',()=>sample('wx-rain',{g:.06,dur:1.2}));}else if(k!=='music')sample('impact-light-soft',{g:.8});}catch(err){}};
$('sView').onchange=e=>{SET.view=e.target.value;saveSet();if(fp){fp.tp=!!SET.view;fp.front=SET.view==='front';}};
$('sShake').onchange=e=>{SET.shake=e.target.checked;saveSet();};$('sLamp').onchange=e=>{SET.lamp=e.target.checked;saveSet();};
$('sFps').onchange=e=>{SET.fps=e.target.checked;saveSet();};
$('sRes').oninput=e=>{SET.res=+e.target.value;saveSet();showSet();clearTimeout(showSet.rt);showSet.rt=setTimeout(()=>{try{gfxApply();}catch(err){}},160);};
$('sBri').oninput=e=>{SET.bri=+e.target.value;saveSet();showSet();};
/* frames per second, bottom right (Graphics tab) */
var FPSB={n:0,t:0,el:null};
function fpsTick(){if(!SET.fps){if(FPSB.el)FPSB.el.hidden=true;return;}if(!FPSB.el){FPSB.el=document.createElement('div');FPSB.el.id='fpsBox';document.body.appendChild(FPSB.el);}FPSB.el.hidden=false;const t=performance.now();FPSB.n++;if(t-FPSB.t>500){FPSB.el.textContent=Math.round(FPSB.n*1000/(t-FPSB.t))+' fps';FPSB.t=t;FPSB.n=0;}}
$('sFov').oninput=e=>{SET.fov=+e.target.value;saveSet();showSet();};
$('sFovL').oninput=e=>{SET.fovLot=+e.target.value;saveSet();showSet();};
$('sSens').oninput=e=>{SET.sens=+e.target.value;saveSet();showSet();};
$('sLot').checked=SET.lotcam!==false;$('sLot').onchange=e=>{SET.lotcam=e.target.checked;saveSet();};
$('sOrb').checked=!!SET.orbits;$('sOrb').onchange=e=>{SET.orbits=e.target.checked;saveSet();};
$('sHex').onchange=e=>{SET.hex=e.target.checked;saveSet();hexRefresh();};
