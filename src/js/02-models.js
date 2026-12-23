/* ---------- models (local y up, front = +z, footprint about 1.8 m) ---------- */
const BOX=new THREE.BoxGeometry(1,1,1),CYL=new THREE.CylinderGeometry(1,1,1,20),SPH=new THREE.SphereGeometry(1,16,12),CONE=new THREE.ConeGeometry(1,1,8);
const std=(c,r=.45,m=.6)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
/* pale carved stone for the statue. The model has no texture coordinates, so the stone is made in the shader from the
   surface position: a fine grain of light and dark specks, soft blotchy mottling, a few faint veins, and weathering that
   darkens towards the bottom and in the folds (where the surface turns away from the sky) */
var STATUE_M=(()=>{const m=std(0xefebe3,.78,0);m.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec3 vSP;varying vec3 vSN;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSP=(modelMatrix*vec4(position,1.)).xyz;vSN=normalize(mat3(modelMatrix)*normal);');
  sh.fragmentShader='varying vec3 vSP;varying vec3 vSN;\n'+`
    float sh3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
    float sn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(mix(sh3(i),sh3(i+vec3(1,0,0)),f.x),mix(sh3(i+vec3(0,1,0)),sh3(i+vec3(1,1,0)),f.x),f.y),
                 mix(mix(sh3(i+vec3(0,0,1)),sh3(i+vec3(1,0,1)),f.x),mix(sh3(i+vec3(0,1,1)),sh3(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float sfb(vec3 p){float v=0.,a=.5;for(int k=0;k<5;k++){v+=a*sn3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return v;}
    /* the height of the chiselled surface: a soft, slightly pitted grain */
    float stoneH(vec3 p){return sfb(p*20.)*.75+sn3(p*90.)*.25;}
  `+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    {vec3 q=vSP;
     /* marble: gentle cloudy tone, veins that wander (a sine bent by turbulence), a fine crystalline grain */
     float cloud=sfb(q*1.6);
     float t=sfb(q*2.4)*5.;float v1=abs(sin((q.x*.9+q.y*1.6+q.z*.6)*3.2+t));float vein=pow(1.-v1,9.);
     float t2=sfb(q*5.+7.)*4.;float vein2=pow(1.-abs(sin((q.y*2.1-q.x*1.4+q.z)*5.+t2)),14.);
     float grain=sn3(q*210.),spk=sn3(q*420.);
     vec3 c=diffuseColor.rgb*(.94+.09*cloud);
     c=mix(c,c*vec3(.74,.74,.76),vein*.55+vein2*.3);
     c*=.975+.05*grain;c=mix(c,c*.86,smoothstep(.9,.97,spk)*.5);
     /* weathering: a faint grey in the folds and under ledges, where rain doesn't wash */
     float up=dot(normalize(vSN),normalize(vSP));c*=mix(.86,1.,smoothstep(-.5,.4,up));
     diffuseColor.rgb=c;}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    {/* a slightly rough, chiselled surface: tilt the normal by the slope of stoneH */
     vec3 q=vSP;float e=.004,h0=stoneH(q);vec3 g=vec3(stoneH(q+vec3(e,0,0))-h0,stoneH(q+vec3(0,e,0))-h0,stoneH(q+vec3(0,0,e))-h0)/e;
     vec3 gv=mat3(viewMatrix)*g;gv-=dot(gv,normal)*normal;normal=normalize(normal-gv*.0012);}
    `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor+(sn3(vSP*60.)-.5)*.18,.55,.95);`);};
  m.customProgramCacheKey=()=>'statuestone';return m;})();
var STATUE_BASE_M=(()=>{const m=STATUE_M.clone();m.color.set(0xc9c4ba);m.onBeforeCompile=STATUE_M.onBeforeCompile;m.customProgramCacheKey=STATUE_M.customProgramCacheKey;return m;})();   // the plinth: the same stone, a darker block
const mat=c=>std(c,.85,0);
const glow=(c,i=2.2)=>new THREE.MeshStandardMaterial({color:0,emissive:c,emissiveIntensity:i,roughness:.4});
const addM=(c,v)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(v),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
const DARK=std(0x1a1c24),DARK2=std(0x2a2e3a,.35,.7),BLACK=std(0x07070a,.3,.2);
const G_CY=glow(0x19f0ff),G_PK=glow(0xff2fb4),G_GR=glow(0x3dff8a),G_OR=glow(0xff9a3c,3);
const WOOD=mat(0x8a5a32),WOOD_D=mat(0x5a3a22),SOIL=mat(0x5a3a24),SOIL_D=mat(0x3e2716),LEAF=mat(0x3f8f2f),LEAF_D=mat(0x2f6f22),
  STONE=mat(0x8a8680),IRON=std(0x333333,.5,.6),WHITE=mat(0xf2efe6),RED=mat(0xa83a2a),STRAW=mat(0xd9b54a),ORANGE=mat(0xe0782a),YEL=mat(0xf0c838),WATER=std(0x3a7fb0,.1,.2);
function bx(g,w,h,d,m,x=0,y=0,z=0){const o=new THREE.Mesh(BOX,m);o.scale.set(w,h,d);o.position.set(x,y,z);g.add(o);return o;}
function cy(g,r,h,m,x=0,y=0,z=0){const o=new THREE.Mesh(CYL,m);o.scale.set(r,h,r);o.position.set(x,y,z);g.add(o);return o;}
function sp(g,m,x,y,z,sx,sy=sx,sz=sx){const o=new THREE.Mesh(SPH,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);g.add(o);return o;}
function cn(g,m,x,y,z,r,h){const o=new THREE.Mesh(CONE,m);o.scale.set(r,h,r);o.position.set(x,y,z);g.add(o);return o;}
function ring(g,r,t,m,y){const o=new THREE.Mesh(new THREE.TorusGeometry(r,t,8,32),m);o.rotation.x=Math.PI/2;o.position.y=y;g.add(o);return o;}
/* growth: rec.t0 is when it was planted; no rec (icons, previews) means fully grown */
const growP=(rec,s)=>rec&&rec.t0?Math.min(1,Math.max(0,(Date.now()-rec.t0)/1000/s)):1;
const IND_GEO=new THREE.OctahedronGeometry(.17),IND_MAT=new THREE.MeshBasicMaterial({color:new THREE.Color(1,.85,.2).multiplyScalar(1.6)});
function grower(g,rec,s,indY,upd){const ind=new THREE.Mesh(IND_GEO,IND_MAT);ind.visible=false;g.add(ind);
  g.userData.anim=t=>{const p=growP(rec,s);upd(p,t);ind.visible=!!rec&&p>=1;ind.position.y=indY+.1*Math.sin(t*3);ind.rotation.y=t*2;};g.userData.anim(0);}
function soil(g){bx(g,1.8,.12,1.8,SOIL,0,.06,0);for(const z of[-.6,0,.6])bx(g,1.7,.06,.22,SOIL_D,0,.14,z);const P=new THREE.Group();P.position.y=.14;g.add(P);return P;}
const grid3=f=>{for(const x of[-.6,0,.6])for(const z of[-.6,0,.6])f(x,z);};
function roof(g,w,d,y,m){const a=bx(g,w,.08,d*.62,m,0,y,d*.25);a.rotation.x=.6;const b=bx(g,w,.08,d*.62,m,0,y,-d*.25);b.rotation.x=-.6;}
/* a bridge arching along z (its length), with rails and legs that reach down into the banks */
/* ---- paths, a shore bridge, modern lamps and ceiling lights ---- */
/* the paths are flat pieces 2 m long you lay end to end; things can stand on them and you walk over them (STAND, .over).
   The dirt and brick ones are drawn from small canvases, the stones are flattened irregular slabs. All get the ink outline */
var PATH_TX={};
function pathTex(k){if(PATH_TX[k])return PATH_TX[k];const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let sd=k==='dirt'?7:11;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  if(k==='dirt'){x.fillStyle='#8c6a44';x.fillRect(0,0,256,256);for(let i=0;i<1600;i++){x.fillStyle=r()<.5?'#a07c52':'#6e5032';x.globalAlpha=.35+r()*.4;const s=1+r()*3;x.fillRect(r()*256,r()*256,s,s);}
    x.globalAlpha=.18;for(let i=0;i<14;i++){x.fillStyle='#5e432a';x.beginPath();x.ellipse(r()*256,r()*256,10+r()*24,6+r()*12,r()*3,0,7);x.fill();}
    x.globalAlpha=.5;x.strokeStyle='#5a3f26';x.lineWidth=2;for(let i=0;i<5;i++){const y=40+i*45+r()*10;x.beginPath();x.moveTo(0,y);for(let X=0;X<=256;X+=32)x.lineTo(X,y+Math.sin(X*.05+i)*4);x.stroke();}x.globalAlpha=1;}
  else{/* bricks in a running bond, each a slightly different red, mortar between, a highlight on the top edge */x.fillStyle='#c9b9a2';x.fillRect(0,0,256,256);const bw=64,bh=32;
    for(let row=0;row<8;row++)for(let col=-1;col<5;col++){const X=col*bw+(row%2?bw/2:0)+3,Y=row*bh+3,h=Math.floor(r()*14);x.fillStyle=`hsl(${8+h},${52+r()*12}%,${38+r()*10}%)`;x.fillRect(X,Y,bw-6,bh-6);
      x.fillStyle='rgba(255,220,190,.22)';x.fillRect(X,Y,bw-6,4);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(X,Y+bh-10,bw-6,4);x.strokeStyle='#2a1a14';x.lineWidth=2;x.strokeRect(X,Y,bw-6,bh-6);}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;PATH_TX[k]=t;return t;}
function pathMake(kind){const g=new THREE.Group(),W=1.15,L=2;let s=kind.length*97+3;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  if(kind==='dirt'){/* a worn track with a wobbly edge and a few pebbles */const sh=new THREE.Shape(),n=28;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,ex=Math.cos(a),ez=Math.sin(a),k=.92+.08*Math.sin(a*5+1)+.05*Math.sin(a*11);
      const X=Math.sign(ex)*Math.pow(Math.abs(ex),.35)*W/2*k,Z=Math.sign(ez)*Math.pow(Math.abs(ez),.25)*L/2*(.98+.02*Math.sin(a*3));sh[i?'lineTo':'moveTo'](X,Z);}
    const geo=new THREE.ShapeGeometry(sh,2);geo.rotateX(Math.PI/2);const P=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<P.count;i++){P.setY(i,.025);uv.setXY(i,P.getX(i)*.6,P.getZ(i)*.6);}geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,new THREE.MeshToonMaterial({map:pathTex('dirt'),gradientMap:toonGrad,side:THREE.DoubleSide}));m.receiveShadow=true;g.add(m);
    for(let i=0;i<6;i++){const p=new THREE.Mesh(SPH,toonMat(r()<.5?'#8a8378':'#6f685e'));p.scale.set(.035+r()*.025,.03,.03+r()*.02);p.position.set((r()-.5)*W*.75,.035,(r()-.5)*L*.85);p.rotation.y=r()*3;g.add(p);}}
  else if(kind==='rock'){/* stepping stones: four flat irregular slabs */const SM=[toonMat('#a19c93'),toonMat('#8f8a82')];
    for(let i=0;i<4;i++){const geo=new THREE.CylinderGeometry(1,1,1,11,1);const P=geo.attributes.position;const j=[...Array(11)].map(()=>.8+r()*.35);
      for(let v=0;v<P.count;v++){const a=Math.atan2(P.getZ(v),P.getX(v)),k=Math.round((a/(Math.PI*2)+1)*11)%11,rr=Math.hypot(P.getX(v),P.getZ(v));if(rr>.01){P.setX(v,P.getX(v)*j[k]);P.setZ(v,P.getZ(v)*j[k]);}}
      geo.computeVertexNormals();const st=new THREE.Mesh(geo,SM[i%2]);st.scale.set(.3+r()*.07,.07,.24+r()*.06);st.position.set((i%2?.14:-.12)+(r()-.5)*.08,.03,-.75+i*.5);st.rotation.y=r()*3;st.receiveShadow=true;g.add(st);}}
  else{/* brick path with a border of darker bricks laid along each edge */const t=pathTex('brick').clone();t.needsUpdate=true;t.repeat.set(1.15,2);
    g.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(W-.16,.05,L),new THREE.MeshToonMaterial({map:t,gradientMap:toonGrad})),{receiveShadow:true}));g.children[0].position.y=.025;
    const ED=toonMat('#7a3424');for(const x of[-W/2+.04,W/2-.04])for(let z=-L/2+.125;z<L/2;z+=.25){const b=bx(g,.08,.065,.23,ED,x,.032,z);}}
  return inkOut(g);}
/* the shore bridge: a wooden jetty 5 m long, level at the height of the walkable bridges' ends (.18): its land end sits on the
   bank, the rest reaches out over the water on posts; a rope rail and a mooring post at the far end */
function shoreBridge(g,tw){const L=5,W=1.3,PL=toonMat(tw),DK=toonMat('#5a3a22'),RO=toonMat('#c9a35e');let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let z=-L/2+.11;z<L/2;z+=.22){const p=bx(g,W,.05,.19,PL,0,.155,z);p.rotation.z=(r()-.5)*.02;p.position.y+=(r()-.5)*.006;}
  for(const x of[-W/2+.18,W/2-.18])bx(g,.12,.12,L,DK,x,.07,0);
  for(const z of[-L/2+.35,-.6,.9,L/2-.15])for(const x of[-W/2+.06,W/2-.06]){const up=z>L/2-.3?.85:0;cy(g,.065,3.2+up,DK,x,.18-1.6+up/2,z);}
  for(const x of[-W/2+.06,W/2-.06]){const rp=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1.0,6),RO);rp.rotation.x=Math.PI/2;rp.position.set(x,.82,L/2-.6);g.add(rp);
    const rp2=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.3,6),RO);rp2.position.set(x,.72,L/2-1.1);rp2.rotation.x=.5;g.add(rp2);}
  for(const x of[-W/2+.06,W/2-.06])cy(g,.07,.7,DK,x,.5,L/2-1.1);
  const bol=cy(g,.1,.3,toonMat('#3c3c40'),.3,.33,L/2-.35);const cap=new THREE.Mesh(SPH,toonMat('#3c3c40'));cap.scale.set(.12,.06,.12);cap.position.set(.3,.48,L/2-.35);g.add(cap);
  const coil=new THREE.Mesh(new THREE.TorusGeometry(.13,.025,6,18),RO);coil.rotation.x=Math.PI/2;coil.position.set(-.3,.2,L/2-.4);g.add(coil);
  return inkOut(g);}
/* modern lamps, cartoon style: toon colours, the ink outline, a warm glow inside the shade. Sizes from the item's size slider
   (SIZE_OPT): the whole lamp scales from the floor; a ceiling light keeps hanging from the ceiling and only the fitting scales */
const LAMP_GLOW=new THREE.MeshBasicMaterial({color:new THREE.Color(1,.86,.6).multiplyScalar(1.6),toneMapped:false,side:THREE.DoubleSide}),
  LAMP_IN=new THREE.MeshBasicMaterial({color:new THREE.Color(1,.78,.5).multiplyScalar(1.15),toneMapped:false,side:THREE.BackSide});
const lampGlowM=(g,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.userData.ink=1;g.add(o);return o;};
function lampShade(g,rt,rb,h,y,cloth,trim){const geo=new THREE.CylinderGeometry(rt,rb,h,32,1,true);const o=new THREE.Mesh(geo,toonMat(cloth));o.position.y=y;g.add(o);lampGlowM(g,geo,LAMP_IN,0,y,0);
  for(const[r,yy]of[[rt,y+h/2],[rb,y-h/2]]){const t=new THREE.Mesh(new THREE.TorusGeometry(r,.008,6,40),toonMat(trim));t.rotation.x=Math.PI/2;t.position.y=yy;g.add(t);}}
function lampFloor(g){const BR=toonMat('#c9a45a'),CH=toonMat('#2b2d33');
  cy(g,.17,.03,CH,0,.015,0);cy(g,.08,.03,BR,0,.045,0);cy(g,.013,1.3,BR,0,.7,0);cy(g,.025,.05,CH,0,.75,0);cy(g,.03,.06,BR,0,1.36,0);
  lampGlowM(g,new THREE.SphereGeometry(.05,14,10),LAMP_GLOW,0,1.45,0);lampShade(g,.19,.23,.3,1.5,'#efe6d2','#c9a45a');}
function lampTable(g){const BR=toonMat('#c9a45a');const pts=[[0,0],[.075,0],[.1,.03],[.115,.1],[.1,.18],[.06,.25],[.035,.28],[0,.28]].map(([a,b])=>new THREE.Vector2(a,b));
  const body=new THREE.Mesh(new THREE.LatheGeometry(pts,28),toonMat('#2f8f8a'));g.add(body);cy(g,.012,.06,BR,0,.31,0);lampGlowM(g,new THREE.SphereGeometry(.035,12,8),LAMP_GLOW,0,.36,0);lampShade(g,.1,.17,.18,.4,'#f3ead8',BR===0?'':'#c9a45a');}
function lampArc(g){const CH=toonMat('#2b2d33'),MB=toonMat('#e9e6e1');bx(g,.34,.08,.34,MB,0,.04,0);
  const cur=new THREE.QuadraticBezierCurve3(new V3(0,.08,0),new V3(0,2.25,.2),new V3(0,1.75,1.05));g.add(new THREE.Mesh(new THREE.TubeGeometry(cur,32,.016,8,false),toonMat('#b9bcc2')));
  const sh=new THREE.Group();sh.position.set(0,1.73,1.05);g.add(sh);const dg=new THREE.SphereGeometry(.21,28,12,0,Math.PI*2,0,Math.PI/2);sh.add(new THREE.Mesh(dg,CH));lampGlowM(sh,dg,LAMP_IN,0,0,0);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.21,.008,6,40),toonMat('#c9a45a'));rim.rotation.x=Math.PI/2;sh.add(rim);lampGlowM(sh,new THREE.SphereGeometry(.05,12,8),LAMP_GLOW,0,-.03,0);}
function ceilPendant(f){const CH=toonMat('#232429'),GD=toonMat('#c9a45a');cy(f,.07,.03,CH,0,-.015,0);cy(f,.006,.6,CH,0,-.33,0);cy(f,.025,.06,GD,0,-.65,0);
  const sh=new THREE.Group();sh.position.y=-.66;f.add(sh);const dg=new THREE.SphereGeometry(.2,28,12,0,Math.PI*2,0,Math.PI/2.2);const o=new THREE.Mesh(dg,CH);o.position.y=-.16;sh.add(o);lampGlowM(sh,dg,LAMP_IN,0,-.16,0).position.y=-.16;
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.195,.008,6,40),GD);rim.rotation.x=Math.PI/2;rim.position.y=-.16+.2*Math.cos(Math.PI/2.2);sh.add(rim);lampGlowM(sh,new THREE.SphereGeometry(.05,12,8),LAMP_GLOW,0,-.2,0);}
function ceilFlush(f){const WH=toonMat('#f1f1ee'),CR=toonMat('#b9bcc2');cy(f,.2,.05,WH,0,-.025,0);const t=new THREE.Mesh(new THREE.TorusGeometry(.2,.01,6,40),CR);t.rotation.x=Math.PI/2;t.position.y=-.05;f.add(t);
  const d=lampGlowM(f,new THREE.CylinderGeometry(.17,.17,.012,32),LAMP_GLOW,0,-.056,0);}
function lampMake(rec,fn){const G=new THREE.Group(),g=new THREE.Group();G.add(g);g.scale.setScalar(rec?.sz||1);fn(g);inkOut(g);return G;}
function ceilMake(rec,fn){const G=new THREE.Group(),f=new THREE.Group();f.position.y=WALL_H-.02;f.scale.setScalar(rec?.sz||1);G.add(f);fn(f);inkOut(f);return G;}
function archBridge(g,len,deck,trim,stone,neon){
  const H=stone?.55:.42,n=Math.round(len/.28),y=z=>.14+H*Math.cos(Math.PI*z/len),sl=z=>-H*Math.PI/len*Math.sin(Math.PI*z/len),W=stone?1.6:1.3;
  for(let k=0;k<n;k++){const z=-len/2+(k+.5)*len/n,o=bx(g,W,stone?.32:.07,len/n*(stone?1.04:.9),deck,0,y(z)-(stone?.12:0),z);o.rotation.x=-Math.atan(sl(z));
    if(stone){for(const x of[-W/2+.08,W/2-.08]){const p=bx(g,.16,.34,len/n*1.04,trim,x,y(z)+.2,z);p.rotation.x=-Math.atan(sl(z));}}}
  if(!stone){for(const x of[-W/2+.05,W/2-.05]){
      for(let z=-len/2+.15;z<=len/2-.1;z+=len/Math.round(len)){bx(g,.08,.62,.08,trim,x,y(z)+.28,z);}
      for(let k=0;k<n;k++){const z=-len/2+(k+.5)*len/n,o=bx(g,.06,.06,len/n*1.02,neon?trim:trim,x,y(z)+.58,z);o.rotation.x=-Math.atan(sl(z));}}
    for(const z of[-len/2+.12,len/2-.12])for(const x of[-W/2+.1,W/2-.1])bx(g,.14,1.4,.14,neon?DARK2:trim,x,y(z)-.7,z);}
  else for(const z of[-len/2+.3,len/2-.3])bx(g,W+.1,1.5,.6,deck,0,y(z)-.85,z);
}
function stepBlock(g,x0,x1,z0,z1,top){const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;bx(g,w,top-.05,d,WOOD_D,cx,(top-.05)/2,cz);bx(g,w+.02,.06,d+.02,WOOD,cx,top-.03,cz);}
function steps(g,m,trim){const run=1.8,n=10;for(let k=0;k<n;k++){const z=.9-run/n*(k+.5);bx(g,1,.07,.2,m,0,(k+1)*.3-.035,z);if(trim)bx(g,1,.02,.02,trim,0,(k+1)*.3-.07,z+.1);}
  const L=Math.hypot(3,run),th=Math.atan2(3,run);for(const x of[-.53,.53]){const s=bx(g,.07,.22,L,m===WOOD?WOOD_D:DARK,x,1.5,0);s.rotation.x=th;}}

/* paintable parts: the first colour of each palette is the default */
const WOODS=[0x8a5a32,0x5a3a22,0xc89a62,0x6b8f8a,0xa83a2a],PAINTS=[0xa83a2a,0x3d6b5a,0x4a6fa5,0xe8e0cc,0xd9b54a,0x6b3b8b],
  FABRIC=[0x9b3b3b,0x3b5f9b,0x3b8b4b,0xd9b54a,0x6b3b8b,0xe8e0cc],SHIRT=[0x4a6fa5,0x9b3b3b,0x3b8b4b,0xd9b54a,0x6b3b8b],
  LIGHT=[0xffb050,0xff6a3a,0x9fd3ff,0x7ee06a,0xff7ad0],NEON=[0xff2fb4,0x19f0ff,0xffd400,0x3dff8a,0x9a5cff,0xff6a3a],
  NEONC=[0x19f0ff,0xff2fb4,0xffd400,0x3dff8a,0x9a5cff,0xff6a3a],NEONG=[0x3dff8a,0x19f0ff,0xff2fb4,0xffd400,0x9a5cff],
  DUTCH=[0x3d6b5a,0x4a6fa5,0xa83a2a,0xe8e0cc,0xd9b54a],COTTAGE=[0x7a4a2a,0x5a3a22,0xc89a62,0x4a6fa5,0x3d6b5a];
const col=(rec,pal)=>rec&&rec.color!=null?rec.color:pal[0];
const tint=(rec,pal,fn=mat)=>fn(col(rec,pal));
/* ---------- stone: a granite-like texture (grain, speckles, hairline cracks, a little moss) on faceted pentagon rocks ---------- */
const ROCK=(()=>{const N=512,cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d'),img=x.createImageData(N,N),d=img.data;
  const rnd=(i,j,s)=>{const h=Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453;return h-Math.floor(h);};
  const vn=(u,v,f,s)=>{u*=f;v*=f;const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,w=k=>((i+k)%f+f)%f,q=k=>((j+k)%f+f)%f,sa=a*a*(3-2*a),sb=b*b*(3-2*b);
    return(rnd(w(0),q(0),s)*(1-sa)+rnd(w(1),q(0),s)*sa)*(1-sb)+(rnd(w(0),q(1),s)*(1-sa)+rnd(w(1),q(1),s)*sa)*sb;};
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i/N,v=j/N;
    const n=vn(u,v,4,1)*.45+vn(u,v,9,2)*.27+vn(u,v,23,3)*.17+vn(u,v,61,4)*.11,g=rnd(i,j,9),moss=Math.min(.55,Math.max(0,vn(u,v,6,7)-.7)*1.9);
    let L=118+n*95;if(g>.93)L-=55*(g-.93)/.07;else if(g<.05)L+=48*(1-g/.05);const vein=Math.abs(vn(u,v,5,11)-.5);if(vein<.012)L-=40*(1-vein/.012);
    let r=L*1.02,gg=L*.99,b=L*.93;r=r*(1-moss)+86*moss;gg=gg*(1-moss)+104*moss;b=b*(1-moss)+58*moss;
    const k=(j*N+i)*4;d[k]=r;d[k+1]=gg;d[k+2]=b;d[k+3]=255;}
  x.putImageData(img,0,0);
  /* hairline cracks */
  x.lineCap='round';for(let c=0;c<14;c++){let px=Math.random()*N,py=Math.random()*N,a=Math.random()*6.3;x.beginPath();x.moveTo(px,py);
    for(let t=0;t<9;t++){a+=(Math.random()-.5)*1.1;px+=Math.cos(a)*9;py+=Math.sin(a)*9;x.lineTo(px,py);}x.strokeStyle='rgba(40,36,32,.55)';x.lineWidth=1+Math.random()*1.2;x.stroke();}
  const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=4;
  const bump=new THREE.CanvasTexture(cv);bump.wrapS=bump.wrapT=THREE.RepeatWrapping;
  return{map,bump,mat:tint=>new THREE.MeshStandardMaterial({color:tint??0xffffff,map,bumpMap:bump,bumpScale:2.2,roughness:.93,metalness:0,flatShading:true,vertexColors:true})};})();
const rockMat=ROCK.mat(0xe6e0d6);
/* a pentagon-faced rock: each flat face gets its own patch of the texture and a slightly different shade, so facets stay crisp */
function rockGeo(s,seed=0){const g0=new THREE.DodecahedronGeometry(s,0),g=g0.index?g0.toNonIndexed():g0,P=g.attributes.position,n=P.count,uv=new Float32Array(n*2),col=new Float32Array(n*3);
  const a=new V3(),b=new V3(),c=new V3(),nr=new V3(),t1=new V3(),t2=new V3();
  for(let i=0;i<n;i+=3){a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1);c.fromBufferAttribute(P,i+2);nr.subVectors(c,b).cross(new V3().subVectors(a,b)).normalize();
    t1.set(Math.abs(nr.y)<.9?0:1,Math.abs(nr.y)<.9?1:0,0).cross(nr).normalize();t2.crossVectors(nr,t1);
    const h=Math.sin(nr.x*91.3+nr.y*47.1+nr.z*13.7+seed*7.1)*43758.5,f=h-Math.floor(h),sh=.82+.26*f,warm=(f-.5)*.06,ou=f*3.7,ov=f*5.3,k=.9/Math.max(s,.12);
    for(let q=0;q<3;q++){const v=q===0?a:q===1?b:c;uv[(i+q)*2]=v.dot(t1)*k+ou;uv[(i+q)*2+1]=v.dot(t2)*k+ov;col[(i+q)*3]=sh+warm;col[(i+q)*3+1]=sh;col[(i+q)*3+2]=sh-warm;}}
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(col,3));return g;}
/* ---------- the tree, modelled in Blender (tree.glb): a trunk with branches and 226 big separate leaves ---------- */
const MODEL={},modelWait={};
/* the rocket you fly: patched with planks at level 1, good as new (the intact model) from level 2 */
function rkTopKind(){try{const L=profile.level||0;return L>=3?'big':L>=2?'intact':'patched';}catch(e){return'patched';}}
/* the model your rocket wears: the one you picked in the customizer (12k2) if you've unlocked it, else your best. What it can do
   always comes from your rocket level (rkTopKind), whichever shell it wears */
function rkFixedKind(){const top=rkTopKind();try{const m=profile.rkLook&&profile.rkLook.model,ord=['patched','intact','big'];if(m&&ord.indexOf(m)>=0&&ord.indexOf(m)<=ord.indexOf(top))return m;}catch(e){}return top;}
/* the hull's paint colours and what's cut away for custom parts, per material (userData.rk); these are the factory ones */
var RK_DEFU={body:{value:new THREE.Color(.93,.86,.7)},paint:{value:new THREE.Color(.78,.09,.06)}},RK_TOON=null,RK_INKM=null;
/* the level 3 rocket: two decks. The upper deck's porthole centre (model units, same as the lower one at .56) and its floor */
var RK_UP_Y=1.5,RK_UP_Y0=1.1,RK_UP_CEIL=1.85,RK_LAD=new THREE.Vector3(-.07,0,-.25);/* ladder: cabin-local x,z */
/* the window is a glass bubble (12k3): a pane of radius R bulging out by H along +z, with a hole [[x,y]…] in it if it's broken */
var DOME_H=.17;
function domeGeo(R,H=DOME_H,hole=null,n=64,m=12){const pos=[],uv=[],ix=[],cx=hole?.01*R/.2:0,cy=hole?-.025*R/.2:0;
  for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,dx=Math.cos(a),dy=Math.sin(a),b=cx*dx+cy*dy,out=-b+Math.sqrt(b*b-(cx*cx+cy*cy)+R*R);let inn=0;
    if(hole)for(let k=0;k<hole.length;k++){const[px,py]=hole[k],[qx,qy]=hole[(k+1)%hole.length],ex=qx-px,ey=qy-py,D=dx*ey-dy*ex;if(Math.abs(D)<1e-9)continue;const t=((px-cx)*ey-(py-cy)*ex)/D,u=((px-cx)*dy-(py-cy)*dx)/D;if(t>0&&u>=0&&u<=1)inn=Math.max(inn,t);}
    for(let j=0;j<=m;j++){const f=Math.sin(j/m*Math.PI/2),r=inn+(out-inn)*f,x=cx+dx*r,y=cy+dy*r;pos.push(x,y,H*Math.sqrt(Math.max(0,1-(x*x+y*y)/(R*R))));uv.push(x/(2*R)+.5,y/(2*R)+.5);if(i<n&&j<m){const q=i*(m+1)+j;ix.push(q,q+1,q+m+2,q,q+m+2,q+m+1);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;}
/* clear cartoon glass: hardly there where you look straight through it, bluer toward its edge, with a white window-shaped shine */
function domeMat(k=1){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uK:{value:k}},vertexShader:'varying vec3 vN,vV;void main(){vec4 v=modelViewMatrix*vec4(position,1.);vV=-v.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*v;}',
  fragmentShader:`uniform float uK;varying vec3 vN,vV;void main(){vec3 n=normalize(vN);n*=sign(dot(n,vV)+1e-6);float f=1.-abs(dot(n,normalize(vV)));
    float a=.10+.42*smoothstep(.35,.95,f);vec3 c=mix(vec3(.62,.86,1.),vec3(.86,.96,1.),f);
    vec2 q=n.xy-vec2(-.42,.46);float s=smoothstep(.17,.14,length(q))*smoothstep(.10,.13,length(q-vec2(.07,-.07)));s=max(s,.7*smoothstep(.045,.03,length(n.xy-vec2(-.22,.66))));
    gl_FragColor=vec4(mix(c,vec3(1.),s),mix(a,.9,s)*uK);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`});}
function rkTwo(mdl){const h=mdl&&mdl.getObjectByName('Hull');if(!h)return false;if(!h.geometry.boundingBox)h.geometry.computeBoundingBox();return h.geometry.boundingBox.max.y>2;}
/* the cartoon wooden furniture made in Blender (blender/table, blender/chair, blender/bed; blender/woodkit.py): the
   wood shares the table's hand-painted grain texture, near-white, tinted with the wood colour chosen; fabric parts get
   plain materials. A dark back-face shell round every part draws the ink line.
   mats: mesh name → a colour (textured wood in that colour) or a material */
var WOOD_TM={},WOOD_IG={},WOOD_INK=null;
function woodModel(name,g,mats){useModel(name,sc=>useModel('table',tb=>{const map=(tb.getObjectByName('Table')||tb.children.find(o=>o.isMesh))?.material?.map||null;
  if(!WOOD_INK){WOOD_INK=TOOL_INK.clone();WOOD_INK.uniforms.uW.value=.011;}
  sc.traverse(o=>{if(!o.isMesh||!(o.name in mats))return;const v=mats[o.name];
    const mt=typeof v==='number'?(WOOD_TM[v]||(WOOD_TM[v]=new THREE.MeshStandardMaterial({color:v,map,roughness:.85,metalness:0}))):v;
    const m=new THREE.Mesh(o.geometry,mt);m.castShadow=m.receiveShadow=true;g.add(m);
    let ig=WOOD_IG[o.geometry.uuid];if(!ig){ig=new THREE.BufferGeometry();ig.setAttribute('position',o.geometry.attributes.position);if(o.geometry.index)ig.setIndex(o.geometry.index);smoothSeamNormals(ig);WOOD_IG[o.geometry.uuid]=ig;}
    const k=new THREE.Mesh(ig,WOOD_INK);k.userData.ink=1;k.castShadow=false;g.add(k);});}));}
function useModel(name,cb){if(MODEL[name])cb(MODEL[name]);else(modelWait[name]=modelWait[name]||[]).push(cb);}
/* the models (made in Blender) are stored inside this page, so nothing has to be fetched */
/* packed models store positions and normals as small whole numbers. Recomputing normals adds up tiny per-face values,
   which round to zero in that format on small, finely detailed meshes (the shading is lost): unpack to full floats first */
function floatGeo(g){for(const k of['position','normal']){const a=g.attributes[k];if(!a||a.array instanceof Float32Array)continue;
  const f=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){f[i*3]=a.getX(i);f[i*3+1]=a.getY(i);f[i*3+2]=a.getZ(i);}g.setAttribute(k,new THREE.BufferAttribute(f,3));}return g;}
function loadModel(name,file,prep){const el=document.getElementById('model-'+file.replace(/\.json$/,''));if(!el){console.warn('missing model',file);return;}
  window.modelsPending=(window.modelsPending||0)+1;
  const bin=atob(el.textContent.trim()),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  const ld=new GLTFLoader();ld.setMeshoptDecoder(MeshoptDecoder);ld.parse(u8.buffer,'',gl=>{gl.scene.userData.anims=gl.animations;gl.scene.traverse(o=>{if(o.isMesh){floatGeo(o.geometry);o.geometry.computeVertexNormals();}});prep(gl.scene);MODEL[name]=gl.scene;window.modelsPending--;(modelWait[name]||[]).splice(0).forEach(f=>f(gl.scene));const ids={tree:['pine'],apple:['apple'],table:['table','chair','bed'],chair:['chair'],bed:['bed'],logs:['logstairs','logbridge','longlogbridge'],m_drill:['mdrill'],m_wind:['fwind'],m_gen:['fcoalgen']}[name];if(ids&&typeof iconFor==='function'){setTimeout(()=>{ids.forEach(id=>iconFor(ITEM_BY[id]));try{renderTray();}catch(e){}},0);}},err=>console.warn(file,err));}
{const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
  /* leaf: midrib, side veins and a slightly darker rim, multiplied over each leaf's own colour */
  const leafTex=tex(128,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(0,0,0,.16)');g.addColorStop(.18,'rgba(0,0,0,0)');g.addColorStop(.82,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.16)');x.fillStyle=g;x.fillRect(0,0,w,h);
    x.strokeStyle='rgba(255,255,230,.75)';x.lineWidth=4;x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke();x.lineWidth=1.6;x.strokeStyle='rgba(255,255,220,.45)';
    for(let v=30;v<h-10;v+=22)for(const sx of[-1,1]){x.beginPath();x.moveTo(w/2,v);x.quadraticCurveTo(w/2+sx*w*.22,v+10,w/2+sx*w*.46,v+30);x.stroke();}});
  /* bark: vertical ridges */
  const barkTex=tex(128,128,(x,w,h)=>{x.fillStyle='#d9d2c8';x.fillRect(0,0,w,h);for(let i=0;i<70;i++){const px=Math.random()*w,a=.12+Math.random()*.3;x.strokeStyle=`rgba(40,28,18,${a})`;x.lineWidth=1+Math.random()*2.5;x.beginPath();x.moveTo(px,0);
    let yy=0,xx=px;while(yy<h){yy+=8+Math.random()*10;xx+=(Math.random()-.5)*4;x.lineTo(xx,yy);}x.stroke();}});
  barkTex.wrapS=barkTex.wrapT=THREE.RepeatWrapping;
  const barkM=new THREE.MeshStandardMaterial({vertexColors:true,map:barkTex,roughness:.95}),leafM=new THREE.MeshStandardMaterial({vertexColors:true,map:leafTex,side:THREE.DoubleSide,roughness:.62});
  for(const n of['table','chair','bed'])loadModel(n,n+'.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh)o.geometry.applyMatrix4(o.matrixWorld);});});   /* cartoon wooden furniture (blender/table, chair, bed) */
loadModel('bush','bush.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry.applyMatrix4(o.matrixWorld);o.geometry.computeVertexNormals();}});});   /* flowering bushes (12p-plants.js) */
  loadModel('tree','tree.json',sc=>sc.traverse(o=>{if(o.isMesh)o.material=o.name.startsWith('Leaves')?leafM:barkM;}));
  /* apple tree (an Earth tree, from seeds you brought): its own bark, glossy leaves, waxy apples */
  const appleLeafM=new THREE.MeshStandardMaterial({vertexColors:true,map:leafTex,side:THREE.DoubleSide,roughness:.45,color:new THREE.Color(1.9,1.9,1.6)}),appleM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.05});
  loadModel('statue','statue.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry=floatGeo(o.geometry.clone());o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();o.geometry.computeVertexNormals();}});});
loadModel('roadrunner','roadrunner.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();}});});
loadModel('jukebox','jukebox.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();}});});
loadModel('apple','apple_tree.json',sc=>sc.traverse(o=>{if(o.isMesh)o.material=o.name.startsWith('Leaves')?appleLeafM:o.name.startsWith('Apple')?appleM:barkM;}));
  /* winged fish: scaled skin, glowing eyes, glassy fins, leathery dragon-wing membranes */
  const scaleTex=tex(128,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let r=0;r<9;r++)for(let c=0;c<9;c++){const cx=c*16+(r%2)*8,cy=r*16;x.strokeStyle='rgba(0,20,40,.35)';x.lineWidth=2;x.beginPath();x.arc(cx,cy,10,.15*Math.PI,.85*Math.PI);x.stroke();
    const g=x.createRadialGradient(cx,cy+3,1,cx,cy+3,9);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(cx-9,cy-6,18,18);}});
  scaleTex.wrapS=scaleTex.wrapT=THREE.RepeatWrapping;
  const skinM=new THREE.MeshStandardMaterial({vertexColors:true,map:scaleTex,roughness:.42,metalness:.3}),eyeM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.08,metalness:.2}),
    finM=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:true,opacity:.82,roughness:.4}),wingM=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.7,color:new THREE.Color(2.6,1.7,1.8)});
  /* the alien: layered fur (a stack of see-through shells), wet eyes and mouth, glowing pink antenna ball */
  const furTex=tex(256,256,(x,w,h)=>{const id=x.createImageData(w,h),d=id.data;for(let i=0;i<w*h;i++){const v=Math.random();d[i*4]=d[i*4+1]=d[i*4+2]=180+75*Math.random();d[i*4+3]=v<.72?Math.floor(255*Math.pow(Math.random(),.6)):0;}x.putImageData(id,0,0);});
  furTex.wrapS=furTex.wrapT=THREE.RepeatWrapping;furTex.magFilter=THREE.NearestFilter;
  const skinA=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,color:new THREE.Color(1.1,1.15,1.05)}),wetA=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.12,clearcoat:1,clearcoatRoughness:.05}),
    ballA=new THREE.MeshStandardMaterial({vertexColors:true,emissive:0xff4fd8,emissiveIntensity:2.2,roughness:.3});
  const FUR={Body:[14,.045,[26,34]],ArmR:[10,.03,[8,14]],ArmL:[10,.03,[8,14]],Lids:[8,.025,[10,6]],Antenna:[4,.012,[4,12]]};
  /* fur: a stack of see-through shells pushed out along the normals, each a little shorter-haired than the last */
  window.__furify=(o,N,len,rep,col,lenAt)=>{const src=o.geometry,P=src.attributes.position,Nn=src.attributes.normal,K=new Float32Array(P.count);for(let v=0;v<P.count;v++)K[v]=lenAt?lenAt(P.getX(v),P.getY(v),P.getZ(v)):1;
    for(let i=1;i<=N;i++){const t=i/N,g=src.clone(),pp=g.attributes.position;for(let v=0;v<pp.count;v++){const l=len*K[v];pp.setXYZ(v,P.getX(v)+Nn.getX(v)*l*t,P.getY(v)+Nn.getY(v)*l*t-l*.45*t*t,P.getZ(v)+Nn.getZ(v)*l*t);}pp.needsUpdate=true;
      const tx=furTex.clone();tx.needsUpdate=true;tx.repeat.set(rep[0],rep[1]);const sh=.55+.6*t;
      const m=new THREE.MeshStandardMaterial({map:tx,alphaTest:.05+.9*Math.pow(t,.8),roughness:1,color:col.clone().multiplyScalar(sh),side:THREE.DoubleSide});
      const shell=new THREE.Mesh(g,m);shell.userData.fur=1;shell.raycast=()=>{};o.add(shell);}};
  const hullM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.35}),partsM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,metalness:.15,flatShading:true,side:THREE.DoubleSide});
  /* rocket surfaces: detail textures (also used as bump maps) on top of the model's painted colours */
  const rnd=(a=0,b=1)=>a+Math.random()*(b-a);
  const paintTex=tex(512,512,(x,w,h)=>{x.fillStyle='#e8e8e8';x.fillRect(0,0,w,h);const id=x.getImageData(0,0,w,h),d=id.data;for(let i=0;i<w*h;i++){const n=(Math.random()-.5)*16;d[i*4]+=n;d[i*4+1]+=n;d[i*4+2]+=n;}x.putImageData(id,0,0);
    for(let i=0;i<260;i++){x.strokeStyle=`rgba(${Math.random()<.5?'255,255,255':'60,55,50'},${rnd(.08,.35)})`;x.lineWidth=rnd(.4,1.4);x.beginPath();const sx=rnd(0,w),sy=rnd(0,h),a=rnd(0,6.3),l=rnd(5,40);x.moveTo(sx,sy);x.lineTo(sx+Math.cos(a)*l,sy+Math.sin(a)*l);x.stroke();}
    for(let i=0;i<180;i++){x.fillStyle=`rgba(70,50,40,${rnd(.15,.5)})`;x.beginPath();const cx=rnd(0,w),cy=rnd(0,h);for(let k=0;k<7;k++){const a=k/7*6.3,r=rnd(1,5);x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}x.fill();}
    for(let i=0;i<40;i++){const g=x.createLinearGradient(0,0,0,rnd(30,120));const cx=rnd(0,w),cy=rnd(0,h);x.fillStyle=`rgba(60,45,30,${rnd(.04,.12)})`;x.fillRect(cx,cy,rnd(2,6),rnd(30,140));}
    for(let r=0;r<h;r+=64){x.fillStyle='rgba(40,40,40,.35)';for(let c=8;c<w;c+=32){x.beginPath();x.arc(c,r+4,2.2,0,6.3);x.fill();}}});
  paintTex.wrapS=paintTex.wrapT=THREE.RepeatWrapping;
  const metalTex=tex(256,256,(x,w,h)=>{x.fillStyle='#d8d8d8';x.fillRect(0,0,w,h);for(let y=0;y<h;y++){x.fillStyle=`rgba(${Math.random()<.5?255:90},${Math.random()<.5?255:90},${Math.random()<.5?255:90},${rnd(.03,.12)})`;x.fillRect(0,y,w,1);}
    for(let i=0;i<120;i++){x.strokeStyle=`rgba(40,40,40,${rnd(.1,.4)})`;x.lineWidth=rnd(.4,1);x.beginPath();const sx=rnd(0,w),sy=rnd(0,h);x.moveTo(sx,sy);x.lineTo(sx+rnd(-30,30),sy+rnd(-6,6));x.stroke();}});
  metalTex.wrapS=metalTex.wrapT=THREE.RepeatWrapping;
  const woodTex=tex(512,256,(x,w,h)=>{x.fillStyle='#c9a27a';x.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=2){const ph=Math.random()*6;x.strokeStyle=`rgba(${rnd(60,110)},${rnd(35,60)},${rnd(15,30)},${rnd(.15,.5)})`;x.lineWidth=rnd(.6,2.2);x.beginPath();for(let X=0;X<=w;X+=8){x.lineTo(X,y+Math.sin(X*.02+ph)*2.5+Math.sin(X*.005+y)*4);}x.stroke();}
    for(let k=0;k<4;k++){const cx=rnd(30,w-30),cy=rnd(20,h-20);for(let r=14;r>1;r-=2.5){x.strokeStyle=`rgba(70,40,20,${.25+.05*(14-r)})`;x.lineWidth=1.4;x.beginPath();x.ellipse(cx,cy,r*1.8,r*.8,0,0,6.3);x.stroke();}x.fillStyle='rgba(50,28,12,.8)';x.beginPath();x.ellipse(cx,cy,3.5,2,0,0,6.3);x.fill();}
    for(let i=0;i<1500;i++){x.fillStyle=`rgba(40,25,10,${rnd(.05,.2)})`;x.fillRect(rnd(0,w),rnd(0,h),rnd(1,5),1);}
    x.fillStyle='rgba(30,18,8,.35)';x.fillRect(0,0,w,3);x.fillRect(0,h-3,w,3);});
  woodTex.wrapS=woodTex.wrapT=THREE.RepeatWrapping;
  const ropeTex=tex(128,128,(x,w,h)=>{x.fillStyle='#bfa77f';x.fillRect(0,0,w,h);for(let k=-4;k<8;k++){const g=x.createLinearGradient(0,0,32,32);x.save();x.translate(k*32,0);x.transform(1,0,.9,1,0,0);
      x.fillStyle='rgba(80,60,35,.55)';x.fillRect(0,0,5,h);x.fillStyle='rgba(255,240,210,.25)';x.fillRect(12,0,6,h);x.restore();}
    for(let i=0;i<900;i++){x.fillStyle=`rgba(${Math.random()<.5?'70,52,30':'240,225,190'},${rnd(.1,.35)})`;x.fillRect(rnd(0,w),rnd(0,h),rnd(1,4),1);}});
  ropeTex.wrapS=ropeTex.wrapT=THREE.RepeatWrapping;
  const crackTex=tex(256,256,(x,w,h)=>{x.fillStyle='#202428';x.fillRect(0,0,w,h);const cx=w*.62,cy=h*.38;x.strokeStyle='rgba(235,245,255,.85)';
    for(let k=0;k<11;k++){let a=k/11*6.3+rnd(-.2,.2),px=cx,py=cy;x.lineWidth=rnd(.8,1.8);x.beginPath();x.moveTo(px,py);for(let s=0;s<9;s++){a+=rnd(-.35,.35);px+=Math.cos(a)*rnd(8,22);py+=Math.sin(a)*rnd(8,22);x.lineTo(px,py);}x.stroke();}
    for(let r=12;r<110;r+=rnd(14,30)){x.lineWidth=.8;x.beginPath();for(let a=0;a<6.4;a+=rnd(.2,.6))x.lineTo(cx+Math.cos(a)*r*rnd(.85,1.15),cy+Math.sin(a)*r*rnd(.85,1.15));x.stroke();}
    x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.arc(cx,cy,5,0,6.3);x.fill();});
  /* the rocket, cartoon style: flat toon shading in 3 bands, simple drawn textures and thick black ink outlines (same shapes as before) */
  const rkGrad=(()=>{const d=new Uint8Array([95,95,95,255,180,180,180,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
  const cWood=tex(256,256,(x,w,h)=>{x.fillStyle='#c8874a';x.fillRect(0,0,w,h);x.strokeStyle='#8a5328';x.lineCap='round';
    for(let i=0;i<9;i++){const y=rnd(0,h);x.lineWidth=rnd(3,6);x.beginPath();x.moveTo(-10,y);x.bezierCurveTo(w*.3,y+rnd(-14,14),w*.6,y+rnd(-14,14),w+10,y+rnd(-8,8));x.stroke();}
    x.fillStyle='#6b3d1c';for(let i=0;i<3;i++){const cx=rnd(20,w-20),cy=rnd(20,h-20);x.beginPath();x.ellipse(cx,cy,rnd(7,12),rnd(4,6),0,0,7);x.fill();}
    x.fillStyle='rgba(255,230,180,.35)';for(let i=0;i<5;i++)x.fillRect(0,rnd(0,h),w,3);});
  const cRope=tex(128,128,(x,w,h)=>{x.fillStyle='#e0bd7a';x.fillRect(0,0,w,h);x.strokeStyle='#9a7038';x.lineWidth=7;for(let i=-4;i<10;i++){x.beginPath();x.moveTo(i*22,0);x.lineTo(i*22+h*.6,h);x.stroke();}
    x.strokeStyle='rgba(255,245,210,.6)';x.lineWidth=3;for(let i=-4;i<10;i++){x.beginPath();x.moveTo(i*22+9,0);x.lineTo(i*22+9+h*.6,h);x.stroke();}});
  const cCrack=tex(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='rgba(143,208,240,.22)';x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(w*.32,h*.3,w*.12,h*.05,-.6,0,7);x.fill();
    x.strokeStyle='#14202a';x.lineCap='round';x.lineJoin='round';const cx=w*.55,cy=h*.55;
    for(let k=0;k<7;k++){let px=cx,py=cy,a=k*.9+rnd(-.3,.3);x.lineWidth=5;x.beginPath();x.moveTo(px,py);for(let s=0;s<4;s++){a+=rnd(-.5,.5);px+=Math.cos(a)*rnd(20,38);py+=Math.sin(a)*rnd(20,38);x.lineTo(px,py);x.lineWidth=Math.max(2,5-s);}x.stroke();}
    x.lineWidth=3;x.beginPath();x.arc(cx,cy,30,0,7);x.stroke();});
  const toonRk=(o)=>new THREE.MeshToonMaterial({gradientMap:rkGrad,...o});RK_TOON=toonRk;
  const RKM={
    Hull:toonRk({vertexColors:true,side:THREE.DoubleSide}),
    Dark:new THREE.MeshBasicMaterial({color:0x14100e,side:THREE.BackSide}),
    Metal:toonRk({vertexColors:true,side:THREE.DoubleSide}),
    Glass:domeMat(),
    GlassCracked:toonRk({map:cCrack,emissive:0x0c2430,transparent:true,depthWrite:false,side:THREE.DoubleSide}),Cabin:new THREE.MeshBasicMaterial({color:0x1d2433,side:THREE.DoubleSide}),
    Wood:toonRk({vertexColors:true,map:cWood}),
    Rope:toonRk({vertexColors:true,map:cRope})};
  RKM.Hull.color.setScalar(1.3);
  /* the hull's paint used to be per-corner colours, smeared between far-apart corners. Now it is drawn per pixel:
     the same layout (cream body, red bands and nose, soot and rust where the old colours were dark), with crisp edges,
     fine rust specks, scratches, panel seams and rivets, so it stays sharp up close */
  const rkHullCompile=()=>function(sh){const U=(this&&this.userData&&this.userData.rk)||RK_DEFU;sh.uniforms.uRkBody=U.body;sh.uniforms.uRkPaint=U.paint;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vObjP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvObjP=position;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vObjP;
float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.55+vn(p*2.03)*.28+vn(p*4.1)*.17;}
float aa(float e,float x){float w=max(fwidth(x),1e-4)*.75;return smoothstep(e-w,e+w,x);}
uniform vec3 uRkBody,uRkPaint;`)
    .replace('#include <color_fragment>',`{
  /* 1930s cartoon paint: a few flat colours, hand-drawn wobbly edges and black ink lines round every shape */
  vec3 vc=vColor.rgb,P=vObjP;float lum=dot(vc,vec3(.333)),red=vc.r-max(vc.g,vc.b);
  vec3 CREAM=uRkBody,RED=uRkPaint,PATCH=vec3(.6,.38,.22),INK=vec3(.05,.04,.035);
  float wob=(vn(P*9.)-.5)*.07;float rv=red+wob;float isRed=aa(.27,rv);
  float dv=clamp((.46-lum)/.26,0.,1.)*(1.-isRed)+(vn(P*6.+2.)-.5)*.2;float isPatch=aa(.8,dv);
  vec3 col=mix(CREAM,RED,isRed);col=mix(col,PATCH,isPatch);
  /* ink outlines along the edges of the stripes, nose and patches (width from how fast the value changes, so lines stay even) */
  float wr=fwidth(rv)*1.6+.004,wd=fwidth(dv)*1.6+.004;
  float inkR=1.-smoothstep(wr*.5,wr,abs(rv-.27)),inkD=1.-smoothstep(wd*.5,wd,abs(dv-.8));col=mix(col,INK,max(inkR,inkD)*.92);
  /* a few cartoon rivet dots and a soft old-film grain */
  float dots=1.-aa(.09,length(vec2(fract(atan(P.z,P.x)/.2618)-.5,(fract(P.y/.3)-.5)*1.6)));col=mix(col,INK,dots*.55*(1.-isRed));
  col*=.97+.06*hh(floor(P*220.));
  col=mix(col,INK,1.-aa(.07,lum));
#ifdef RK_NEW
  {/* the repaired rocket (level 2 and up): red fins, riveted panels, access hatches, a star, soot at the bottom */
  float rr=length(P.xz),ang=atan(P.x,P.z),TAUf=6.2831853;
  float fin=aa(.433,rr+wob*.1)*(1.-aa(.13,P.y));
  /* the fins' paint is a dark red in the model (it read as rust): all of it red, like the nose */
  fin=max(fin,aa(.1,vc.r)*(1.-aa(.07,max(vc.g,vc.b)))*(1.-aa(.45,P.y)));
  col=mix(col,RED,fin);float wf=fwidth(rr)*1.6+.003;col=mix(col,INK,(1.-smoothstep(wf*.5,wf,abs(rr-.433)))*(1.-aa(.13,P.y))*.9);
  float body=(1.-fin)*(1.-aa(.44,rr))*aa(-.02,P.y);
  /* no seams or rivets across the portholes (the upper one is only on the level 3 rocket) */
  float clear=aa(.25,min(length(vec2(ang*rr,P.y-.56)),length(vec2(ang*rr,P.y-1.5))));
  /* panel seams: rings up the body and lines round it, a lighter lip above each ring like overlapping plates */
  float py=P.y/.3+.35,dy=abs(fract(py)-.5)*.3,sa=TAUf/12.,dx=abs(fract(ang/sa+.5)-.5)*sa*rr;
  float lnw=fwidth(P.y)*1.2+.0035;float seam=max(1.-smoothstep(lnw*.6,lnw,dy-.0),1.-smoothstep(lnw*.6,lnw,dx));
  col=mix(col,INK,seam*.6*body*clear);float lip=(1.-smoothstep(.004,.012,abs(fract(py)-.5)*.3-.01))*step(.5,fract(py));col=mix(col,col*1.12+.03,lip*body*(1.-seam));
  /* two rows of rivets beside every ring */
  float ra=TAUf/64.,rx=(fract(ang/ra)-.5)*ra*rr;{float ry=dy-.026;float d=length(vec2(rx,ry));float rv2=1.-aa(.0075,d);
    col=mix(col,mix(INK,vec3(.75,.72,.66),.25),rv2*body*clear*.85);col=mix(col,vec3(1.),(1.-aa(.003,length(vec2(rx+.002,ry-.002))))*body*clear*.5);}
  /* access hatches on both sides, low down, with four screws each */
  {float ca=1.65*sign(ang);vec2 q=vec2((ang-ca)*rr,P.y-.26);vec2 b=abs(q)-vec2(.085,.065);float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-.015;
    float wq=fwidth(sd)*1.4+.002;col=mix(col,col*.9,(1.-aa(0.,sd))*body);col=mix(col,INK,(1.-smoothstep(wq*.5,wq,abs(sd)))*body);
    vec2 sq=abs(q)-vec2(.07,.05);col=mix(col,INK,(1.-aa(.008,length(sq)))*body);}
  /* soot and streaks round the bottom, a little grime in every seam */
  float soot=(1.-aa(.16,P.y+(fbm(vec3(ang*3.,P.y*6.,1.))-.5)*.12))*(.55+.25*vn(vec3(ang*9.,P.y*2.,3.)));col=mix(col,INK*1.6,soot*.55);
  col*=.94+.08*fbm(P*14.);}
#endif
  diffuseColor.rgb=col;}`);
};
  RKM.Hull.onBeforeCompile=rkHullCompile();RKM.Hull.customProgramCacheKey=()=>'rkhull-crisp';
  /* the repaired rockets' hull: the same paint plus the details under RK_NEW (rkHullNew) */
  const rkHullNew=RKM.Hull.clone();rkHullNew.defines={RK_NEW:1};rkHullNew.onBeforeCompile=rkHullCompile();rkHullNew.customProgramCacheKey=()=>'rkhull-new';RKM.Metal.color.setScalar(1.35);RKM.Wood.color.setScalar(1.9);RKM.Rope.color.setScalar(1.7);
  /* the ink outline: a black shell pushed out along the normals, drawn back faces only */
  const rkInk=new THREE.MeshBasicMaterial({color:0x0b0908,side:THREE.BackSide});rkInk.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(normal)*.017;');};rkInk.customProgramCacheKey=()=>'rkink';RK_INKM=rkInk;
  /* a bigger, see-through porthole: cut the hull (and the old little rim) away where the window goes, then add curved glass,
     a new rim and a dark cockpit with a seat behind it */
  function rkWindow(sc){const hull=sc.getObjectByName('Hull'),glass=sc.getObjectByName('Glass')||sc.getObjectByName('GlassCracked');if(!hull||!glass)return;
    sc.updateMatrixWorld(true);hull.geometry.computeBoundingBox();
    /* the level 3 rocket (taller, two decks) gets a second porthole for the upper deck */
    const Ys=hull.geometry.boundingBox.max.y>2?[.56,RK_UP_Y]:[.56];
    Ys.forEach((Y0,wi)=>{const WR=.2,rc=new THREE.Raycaster(),rad=y=>{rc.set(new V3(0,y,0),new V3(0,0,1));const h=rc.intersectObject(hull,false)[0];return h?h.point.z:.44;},r0=rad(Y0-.2),r1=rad(Y0+.2),Rc=y=>r0+(r1-r0)*(y-(Y0-.2))/.4;
    const cut=(m,depth)=>{if(!m)return;let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();const P=g.attributes.position,keep=[];const n=P.count/3;
      for(let t=0;t<n;t++){let cx=0,cy=0,cz=0;for(let k=0;k<3;k++){cx+=P.getX(3*t+k)/3;cy+=P.getY(3*t+k)/3;cz+=P.getZ(3*t+k)/3;}if(cz>Rc(cy)-depth&&Math.hypot(cx,cy-Y0)<WR+.004)continue;keep.push(t);}
      const ng=new THREE.BufferGeometry();for(const[nm,at]of Object.entries(g.attributes)){const a=new at.array.constructor(keep.length*3*at.itemSize);keep.forEach((t,i)=>{for(let k=0;k<3*at.itemSize;k++)a[i*3*at.itemSize+k]=at.array[t*3*at.itemSize+k];});ng.setAttribute(nm,new THREE.BufferAttribute(a,at.itemSize,at.normalized));}
      ng.computeBoundingSphere();m.geometry=ng;};
    cut(hull,.12);cut(sc.getObjectByName('Metal'),.12);cut(sc.getObjectByName('Dark'),.2);
    const bend=(r,off,seg=48,dome=false)=>{const g=dome?domeGeo(r,0):new THREE.CircleGeometry(r,seg),P=g.attributes.position;for(let k=0;k<P.count;k++){const x=P.getX(k),y=Y0+P.getY(k),R2=Rc(y)+off+(dome?DOME_H*Math.sqrt(Math.max(0,1-(x*x+(y-Y0)*(y-Y0))/(r*r))):0),a=x/R2;P.setXYZ(k,R2*Math.sin(a),y,R2*Math.cos(a));}g.computeVertexNormals();return g;};
    const gl=wi?glass.clone():glass;gl.geometry=bend(WR,.004,48,true);if(wi){gl.name=glass.name;sc.add(gl);}
    const ring=[];for(let k=0;k<=64;k++){const a=k/64*Math.PI*2,x=Math.cos(a)*WR,y=Y0+Math.sin(a)*WR,R2=Rc(y)+.006,b=x/R2;ring.push(new V3(R2*Math.sin(b),y,R2*Math.cos(b)));}
    const rim=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring,true),96,.022,8,true),RKM.Metal);rim.name='MetalRim';rim.geometry.setAttribute('color',new THREE.Float32BufferAttribute(new Array(rim.geometry.attributes.position.count*3).fill(.62),3));sc.add(rim);
    /* the dark inside: a bowl from the ring inwards (its own middle at the ring, so cabinDeep can make it deeper) */const bw=domeGeo(WR+.02,-.24);{const P=bw.attributes.position,z0=Rc(Y0);for(let k=0;k<P.count;k++){const x=P.getX(k),y=Y0+P.getY(k),R2=Rc(y)-.006,a=x/R2;P.setXYZ(k,R2*Math.sin(a),P.getY(k),R2*Math.cos(a)+P.getZ(k)-z0);}bw.computeVertexNormals();const back=new THREE.Mesh(bw,RKM.Cabin);back.name='Cabin';back.position.set(0,Y0,z0);sc.add(back);}
    const seat=new THREE.Group();seat.name='SeatG';const sm=toonRk({color:wi?0x2c78c8:0xc8462c});const s1=new THREE.Mesh(new THREE.BoxGeometry(.2,.04,.13),sm),s2=new THREE.Mesh(new THREE.BoxGeometry(.2,.2,.04),sm);
    s1.position.set(0,Y0-.13,Rc(Y0)-.17);s2.position.set(0,Y0-.03,Rc(Y0)-.25);s1.name=s2.name='Seat';seat.add(s1,s2);sc.add(seat);});}
  /* files: rocket_level_0 (the wreck), rocket_level_1 (patched with planks and rope), rocket_level_2 (good as new: also the
     rocket you arrive in, before the crash). Inside the game they keep their old kinds */
  const RK_FILE={intact:'rocket_level_2',junk:'rocket_level_0',patched:'rocket_level_1',big:'rocket_level_3'};
  for(const k of['intact','junk','patched','big'])loadModel('rocket_'+k,RK_FILE[k]+'.json',sc=>{/* packed models keep their quantization scale on the node: bake it in first */sc.updateMatrixWorld(true);sc.traverse(o=>{if(o.isMesh){o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();}});rkWindow(sc);const ms=[];sc.traverse(o=>{if(o.isMesh)ms.push(o);});
    for(const o of ms){const n=o.name;if(n==='Seat'){const ink=new THREE.Mesh(o.geometry,rkInk);ink.raycast=()=>{};o.add(ink);continue;}const key=Object.keys(RKM).sort((a,b)=>b.length-a.length).find(m=>n.startsWith(m))||'Metal';o.material=RKM[key];if(key==='Hull'&&(k==='intact'||k==='big'))o.material=rkHullNew;
      if(key!=='Dark'&&key!=='Cabin'&&!key.startsWith('Glass')&&o.geometry.attributes.normal){const ink=new THREE.Mesh(o.geometry,rkInk);ink.userData.ink=1;ink.raycast=()=>{};o.add(ink);}}
});
  loadModel('fish','wingfish.json',sc=>sc.traverse(o=>{if(o.isMesh)o.material=o.name.startsWith('Body')?skinM:o.name.startsWith('Eyes')?eyeM:o.name.startsWith('Fins')?finM:wingM;}));
  /* every fish gets its own copy of the materials, so each one can swim with its own rhythm */
  const BODY_GLSL=`float tw=1.-smoothstep(-.36,.12,transformed.z);transformed.x+=uAmp*(.12+tw*tw)*sin(uPh-transformed.z*9.);`;
  const WING_GLSL=`float sx=transformed.x<0.?-1.:1.;float w=smoothstep(0.,.3,abs(transformed.x));vec3 q=transformed;
    float b=uFold*1.3*w*sx;q=vec3(q.x*cos(b)+q.z*sin(b),q.y,-q.x*sin(b)+q.z*cos(b));
    float c=(uFlap-uFold*.38)*w*sx;q=vec3(q.x*cos(c)-q.y*sin(c),q.x*sin(c)+q.y*cos(c),q.z);
    float ax=abs(transformed.x),r=uRow*w*sin(uPh*.55-ax*2.5);q=vec3(q.x*cos(r)+q.z*sin(r),q.y,-q.x*sin(r)+q.z*cos(r));q.x+=uSway;transformed=q;`;
  /* colour variants: the model is painted crimson; each fish recolours the saturated (red) parts with its own tint,
     keeping the pale bony parts and the dark struts as they are. Body and wings get different, matching tints */
  const RECOLOR=`
    {vec3 vc=vColor.rgb;float mx=max(vc.r,max(vc.g,vc.b)),mn=min(vc.r,min(vc.g,vc.b)),sat=clamp((mx-mn)/max(mx,1e-4),0.,1.);
     vec3 rc=mix(vec3(mx)*mix(vec3(1.),normalize(uTint+1e-4)*1.,.35),mx*uTint,sat);diffuseColor.rgb*=mix(vc,rc,uMix);}`;
  window.__fishMats=(pal)=>{const U={uPh:{value:0},uAmp:{value:0},uFlap:{value:0},uFold:{value:1},uSway:{value:0},uRow:{value:0}};
    const mk=(m,kind,tint)=>{const c=m.clone(),tu={uTint:{value:new THREE.Color(...(tint||[1,0,0]))},uMix:{value:tint?1:0}};c.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U,tu);sh.vertexShader='uniform float uPh,uAmp,uFlap,uFold,uSway,uRow;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(kind==='w'?WING_GLSL:BODY_GLSL));
        if(tint)sh.fragmentShader='uniform vec3 uTint;uniform float uMix;\n'+sh.fragmentShader.replace('#include <color_fragment>',RECOLOR);};c.customProgramCacheKey=()=>'fish-'+kind+m.uuid+(tint?'t':'');return c;};
    const P=pal||{};return{U,Body:mk(skinM,'b',P.body),Eyes:mk(eyeM,'b'),Fins:mk(finM,'b',P.wing),Wing:mk(wingM,'w',P.wing)};};}
/* noir models: flat grey toon shading in three tones, and a thick black ink outline round every part */
const NOIR_GRAD=(()=>{const d=new Uint8Array([70,70,70,255,170,170,170,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
const NG=v=>new THREE.MeshToonMaterial({color:new THREE.Color(v,v,v),gradientMap:NOIR_GRAD}),NK=NG(.05),NW=NG(.93),NL=NG(.72),NM=NG(.45),ND=NG(.2);
const NGLOW=new THREE.MeshBasicMaterial({color:0xfffdf2});
const INKM=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{w:{value:.022}},vertexShader:`uniform float w;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);mv.xyz+=n*w*min(1.,-mv.z*.35+.4);gl_Position=projectionMatrix*mv;}`,fragmentShader:`void main(){gl_FragColor=vec4(.02,.02,.02,1.);}`});
function inkOut(g){const add=[];g.traverse(m=>{if(m.isMesh&&!m.userData.ink&&m.material!==NGLOW)add.push(m);});for(const m of add){const s=new THREE.Mesh(m.geometry,INKM);s.userData.ink=1;s.raycast=()=>{};m.add(s);}return g;}
const ncyl=(g,m,r1,r2,h,x=0,y=0,z=0,seg=14)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m);o.position.set(x,y,z);g.add(o);return o;};
const ITEMS=[
 {id:'nstairs',name:'Ink staircase',cat:'stairs',th:'noir',price:300,stairs:true,make(){const g=new THREE.Group();steps(g,NL,NK);bx(g,.05,3,.05,NK,-.5,1.5,-.9);bx(g,.05,3,.05,NK,.5,1.5,-.9);return inkOut(g);}},
 {id:'ndesk',name:'Detective desk',cat:'home',th:'noir',price:180,make(){const g=new THREE.Group();bx(g,1.5,.08,.75,ND,0,.78,0);bx(g,.45,.74,.7,NM,-.5,.37,0);bx(g,.06,.74,.06,NK,.68,.37,.3);bx(g,.06,.74,.06,NK,.68,.37,-.3);
   for(const y of[.2,.45,.66])bx(g,.38,.015,.02,NK,-.5,y,.36);bx(g,.36,.12,.3,NK,.15,.88,.02);bx(g,.3,.1,.03,NW,.15,1,-.1).rotation.x=-.3;for(let k=0;k<3;k++)bx(g,.3,.012,.08,NL,.15,.95,.12-k*.05);
   bx(g,.3,.01,.4,NW,-.45,.83,0).rotation.y=.2;ncyl(g,NK,.06,.08,.03,.55,.835,-.15);ncyl(g,NK,.012,.012,.35,.55,1,-.15);const sh=ncyl(g,NW,.05,.14,.14,.5,1.15,-.15);sh.rotation.z=.4;return inkOut(g);}},
 {id:'nchair',name:'Club armchair',cat:'home',th:'noir',price:120,make(){const g=new THREE.Group();bx(g,.9,.36,.85,NM,0,.3,0);bx(g,.9,.7,.22,NM,0,.75,-.32);for(const x of[-.4,.4])bx(g,.16,.5,.85,ND,x,.55,0);bx(g,.62,.12,.6,NL,0,.53,.05);for(const x of[-.38,.38])for(const z of[-.36,.36])bx(g,.06,.12,.06,NK,x,.06,z);return inkOut(g);}},
 {id:'nfiling',name:'Filing cabinet',cat:'home',th:'noir',price:90,make(){const g=new THREE.Group();bx(g,.55,1.3,.6,NL,0,.65,0);for(let k=0;k<4;k++){const y=.18+k*.31;bx(g,.47,.26,.02,NW,0,y,.31);bx(g,.14,.03,.04,NK,0,y+.06,.33);bx(g,.1,.06,.01,NK,0,y-.04,.325);}bx(g,.3,.06,.35,NW,.05,1.33,0);return inkOut(g);}},
 {id:'ncoat',name:'Coat rack',cat:'home',th:'noir',price:70,make(){const g=new THREE.Group();ncyl(g,NK,.03,.03,1.75,0,.9,0);ncyl(g,ND,.25,.28,.05,0,.025,0);for(let k=0;k<4;k++){const a=k*Math.PI/2,h=bx(g,.2,.03,.03,NK,Math.cos(a)*.1,1.7,Math.sin(a)*.1);h.rotation.y=-a;h.rotation.z=.4;}
   const hat=new THREE.Group();hat.position.set(.15,1.78,0);hat.rotation.z=-.25;g.add(hat);ncyl(hat,ND,.2,.2,.02,0,0,0,18);ncyl(hat,ND,.11,.13,.13,0,.07,0,16);ncyl(hat,NK,.135,.135,.03,0,.03,0,16);
   const coat=new THREE.Mesh(new THREE.CylinderGeometry(.12,.3,1.05,12,1,true),NL);coat.material=NL.clone();coat.material.side=THREE.DoubleSide;coat.position.set(-.14,1.1,0);g.add(coat);return inkOut(g);}},
 {id:'nlamp',name:'Street lamp',cat:'home',th:'noir',price:110,make(){const g=new THREE.Group();ncyl(g,NK,.06,.1,3.1,0,1.55,0,10);ncyl(g,NK,.16,.18,.25,0,.12,0,10);const t=new THREE.Group();t.position.y=3.15;g.add(t);
   bx(t,.36,.05,.36,NK,0,-.2,0);for(const[x,z]of[[-.16,-.16],[.16,-.16],[-.16,.16],[.16,.16]])bx(t,.03,.42,.03,NK,x,0,z);bx(t,.3,.38,.3,NGLOW,0,0,0);const cap=new THREE.Mesh(new THREE.ConeGeometry(.3,.22,4),NK);cap.rotation.y=Math.PI/4;cap.position.y=.32;t.add(cap);return inkOut(g);}},
 {id:'nhydrant',name:'Fire hydrant',cat:'home',th:'noir',price:60,make(){const g=new THREE.Group();ncyl(g,NL,.16,.18,.6,0,.3,0);sp(g,NL,0,.62,0,.17,.12,.17);ncyl(g,NK,.04,.05,.08,0,.74,0,8);ncyl(g,ND,.22,.22,.06,0,.03,0);
   for(const s_ of[-1,1]){const n=ncyl(g,NM,.07,.07,.12,s_*.2,.42,0,10);n.rotation.z=Math.PI/2;}const f=ncyl(g,NM,.09,.09,.12,0,.38,.2,10);f.rotation.x=Math.PI/2;return inkOut(g);}},
 {id:'nbench',name:'Park bench',cat:'home',th:'noir',price:80,make(){const g=new THREE.Group();for(let k=0;k<3;k++)bx(g,1.6,.04,.12,NL,0,.46,-.15+k*.14);for(let k=0;k<2;k++){const b=bx(g,1.6,.12,.04,NL,0,.66+k*.17,-.27);b.rotation.x=-.15;}
   for(const x of[-.7,.7]){bx(g,.05,.46,.05,NK,x,.23,.12);bx(g,.05,.86,.05,NK,x,.43,-.25);bx(g,.05,.05,.45,NK,x,.44,-.05);}return inkOut(g);}},
 {id:'nplant',name:'Potted fern',cat:'home',th:'noir',price:50,make(){const g=new THREE.Group();ncyl(g,NM,.2,.15,.35,0,.175,0,12);ncyl(g,NK,.21,.21,.04,0,.35,0,12);
   for(let k=0;k<9;k++){const a=k/9*Math.PI*2,l=bx(g,.06,.6,.015,k%2?NW:NL,Math.cos(a)*.12,.62,Math.sin(a)*.12);l.rotation.set(Math.sin(a)*.6,0,-Math.cos(a)*.6);}return inkOut(g);}},
 {id:'ntree',name:'Ink tree',cat:'home',th:'noir',price:40,make(){const g=new THREE.Group();ncyl(g,ND,.1,.18,2.2,0,1.1,0,9);
   const br=(x,y,z,rx,rz,l,r)=>{const b=ncyl(g,ND,r*.6,r,l,x,y,z,7);b.rotation.set(rx,0,rz);b.translateY(l/2);return b;};br(0,1.6,0,.2,.7,1,.07);br(0,1.9,0,-.5,-.6,.9,.06);br(0,2.1,0,.6,.1,.8,.05);br(0,1.3,0,-.3,-1,.7,.05);br(0,2.2,0,0,.3,.7,.04);return inkOut(g);}},
 /* farm */
 {id:'wheat',name:'Wheat field',cat:'farm',th:'earth',price:40,grow:40,value:30,crop:'wheat',make(rec){const g=new THREE.Group(),P=soil(g),m=mat(0x6aa83a),G=new THREE.Color(0x6aa83a),Y=new THREE.Color(0xe3c04a);
   for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)cn(P,m,x*.33+(z&1)*.08,.375,z*.33,.07,.75);
   grower(g,rec,40,1.4,(p,t)=>{P.scale.set(1,.12+.88*p,1);m.color.lerpColors(G,Y,p);P.rotation.z=Math.sin(t*1.5)*.03;});return g;}},
 {id:'sunflower',name:'Sunflowers',cat:'farm',th:'earth',price:50,grow:90,value:3,res:'birdseed',crop:'birdseed',make(rec){const g=new THREE.Group(),P=soil(g),st=mat(0x5f8f2e),pe=mat(0xf2c21b),ce=mat(0x4a2e16);
   for(const[x,z]of[[-.5,-.5],[.5,-.45],[0,0],[-.45,.5],[.5,.5]]){const f=new THREE.Group();f.position.set(x,0,z);P.add(f);bx(f,.05,1.1,.05,st,0,.55,0);const h=new THREE.Group();h.position.set(0,1.12,.05);h.rotation.x=-.35;f.add(h);
     for(let k=0;k<10;k++){const a=k/10*Math.PI*2,pt=bx(h,.08,.16,.02,pe,Math.cos(a)*.14,Math.sin(a)*.14,0);pt.rotation.z=a-Math.PI/2;}sp(h,ce,0,0,.02,.1,.1,.04);bx(f,.22,.04,.1,st,.08,.5,0).rotation.z=.5;}
   grower(g,rec,90,1.5,(p,t)=>{P.scale.set(1,.15+.85*p,1);P.rotation.z=Math.sin(t*1.2)*.03;});return g;}},
 {id:'carrot',name:'Carrot patch',cat:'farm',th:'earth',price:60,grow:60,value:50,crop:'carrots',make(rec){const g=new THREE.Group(),P=soil(g),tops=[];
   grid3((x,z)=>{cn(P,LEAF,x,.2,z,.1,.4);cn(P,LEAF,x+.08,.16,z+.05,.07,.32);tops.push(cy(P,.07,.06,ORANGE,x,.02,z));});
   grower(g,rec,60,1.1,p=>{P.scale.set(.5+.5*p,.2+.8*p,.5+.5*p);tops.forEach(o=>o.visible=p>=1);});return g;}},
 {id:'corn',name:'Corn rows',cat:'farm',th:'earth',price:90,grow:90,value:80,crop:'corn',make(rec){const g=new THREE.Group(),P=soil(g),cobs=[];
   grid3((x,z)=>{cy(P,.04,1.9,LEAF_D,x,.95,z);const l=bx(P,.55,.03,.08,LEAF,x,.8,z);l.rotation.y=x*3+z*5;const l2=bx(P,.5,.03,.08,LEAF,x,1.3,z);l2.rotation.y=x*5-z*3;cobs.push(sp(P,YEL,x+.07,1.15,z,.06,.15,.06));});
   grower(g,rec,90,2.4,(p,t)=>{P.scale.set(1,.08+.92*p,1);cobs.forEach(o=>o.visible=p>.7);P.rotation.x=Math.sin(t*1.2)*.02;});return g;}},
 {id:'pumpkin',name:'Pumpkin patch',cat:'farm',th:'earth',price:140,grow:120,value:140,crop:'pumpkins',make(rec){const g=new THREE.Group(),P=soil(g),pk=[];
   bx(P,1.5,.04,.05,LEAF_D,0,.03,0).rotation.y=.8;bx(P,1.5,.04,.05,LEAF_D,0,.03,0).rotation.y=-.8;
   for(let k=0;k<6;k++)sp(P,LEAF,Math.cos(k)*.5,.06,Math.sin(k*1.7)*.5,.2,.05,.2);
   for(const[x,z]of[[-.45,-.45],[.45,-.4],[-.4,.45],[.45,.45]]){const o=new THREE.Group();o.position.set(x,.18,z);sp(o,ORANGE,0,0,0,.26,.2,.26);cy(o,.03,.12,WOOD_D,0,.22,0);P.add(o);pk.push(o);}
   grower(g,rec,120,1,p=>{const q=Math.max(.05,(p-.15)/.85);pk.forEach(o=>o.scale.setScalar(q));});return g;}},
 {id:'apple',name:'Apple tree',cat:'farm',th:'earth',price:300,grow:150,value:120,crop:'apples',make(rec){const g=new THREE.Group(),tr=new THREE.Group();g.add(tr);tr.scale.setScalar(.8);tr.rotation.y=Math.abs(Math.sin((rec?.i||1)*12.9+(rec?.j||2)*78.2))*6.28;
   let ap=[],sz=0;useModel('apple',m=>{const c=m.clone(true);tr.add(c);c.traverse(o=>{if(o.name.startsWith('Apple_'))ap.push(o);});ap.forEach(o=>{o.scale.setScalar(sz);o.visible=sz>0;});});
   grower(g,rec,150,3.2,p=>{sz=Math.max(0,(p-.3)/.7);ap.forEach(o=>{o.scale.setScalar(sz);o.visible=sz>0;});tr.scale.setScalar(.8*(.55+.45*Math.min(1,p*1.6)));});return g;}},
 {id:'chicken',name:'Chicken',cat:'farm',th:'earth',price:150,grow:45,value:25,crop:'eggs',make(rec){const g=new THREE.Group(),h=new THREE.Group();g.add(h);
   sp(h,WHITE,0,.32,0,.2,.18,.28);sp(h,WHITE,0,.4,-.25,.08,.12,.06);for(const x of[-.07,.07])bx(h,.02,.16,.02,ORANGE,x,.08,0);
   const hd=new THREE.Group();hd.position.set(0,.5,.2);h.add(hd);sp(hd,WHITE,0,0,0,.1);bx(hd,.03,.07,.09,RED,0,.1,0);const bk=cn(hd,ORANGE,0,-.01,.12,.03,.08);bk.rotation.x=Math.PI/2;
   const egg=sp(g,mat(0xf3e6cf),.55,.09,.55,.07,.09,.07),ph=Math.random()*6;
   grower(g,rec,45,1,(p,t)=>{const a=t*.35+ph;h.position.set(Math.cos(a)*.42,0,Math.sin(a)*.42);h.rotation.y=-a;hd.rotation.x=Math.max(0,Math.sin(t*3+ph))*.7;egg.visible=p>=1;});return g;}},
 {id:'coop',name:'Chicken coop',cat:'farm',th:'earth',price:400,colors:PAINTS,make(rec){const g=new THREE.Group();for(const x of[-.6,.6])for(const z of[-.45,.45])bx(g,.08,.4,.08,WOOD_D,x,.2,z);
   bx(g,1.4,.9,1.1,tint(rec,PAINTS),0,.85,0);bx(g,.35,.4,.02,BLACK,0,.7,.56);roof(g,1.6,1.3,1.5,WOOD_D);const r=bx(g,.35,.04,.8,WOOD,0,.25,.85);r.rotation.x=.55;return g;}},
 {id:'scarecrow',name:'Scarecrow',cat:'farm',th:'earth',price:90,colors:SHIRT,make(rec){const g=new THREE.Group();cy(g,.05,1.8,WOOD_D,0,.9,0);bx(g,1.2,.05,.05,WOOD_D,0,1.4,0);
   const sh=tint(rec,SHIRT);bx(g,.5,.6,.25,sh,0,1.3,0);bx(g,1,.15,.2,sh,0,1.42,0);sp(g,STRAW,0,1.8,0,.18);cn(g,mat(0x6b4a2e),0,2.05,0,.22,.3);bx(g,.5,.03,.5,mat(0x6b4a2e),0,1.92,0);return g;}},
 {id:'hay',name:'Hay bale',cat:'farm',th:'earth',price:40,make(){const g=new THREE.Group();cy(g,.42,1.1,STRAW,0,.42,0).rotation.z=Math.PI/2;for(const x of[-.25,.25]){const b=ring(g,.43,.02,WOOD_D,.42);b.rotation.set(0,Math.PI/2,0);b.position.x=x;}return g;}},
 /* home */
 {id:'bed',name:'Wooden bed',cat:'home',th:'earth',price:300,colors:FABRIC,make(rec){const g=new THREE.Group();woodModel('bed',g,{BedWood:0x8a5a32,Mattress:mat(0xeee8dc),Pillow:mat(0xf8f4ec),Blanket:tint(rec,FABRIC)});return g;}},
 {id:'chair',name:'Farm chair',cat:'home',th:'earth',price:60,colors:WOODS,make(rec){const g=new THREE.Group();woodModel('chair',g,{Chair:col(rec,WOODS)});return g;}},
 {id:'table',name:'Farm table',cat:'home',th:'earth',price:140,colors:WOODS,make(rec){const g=new THREE.Group();woodModel('table',g,{Table:col(rec,WOODS)});
   cy(g,.06,.12,mat(0xd8d0c0),.3,.85,.1);sp(g,RED,-.25,.87,-.1,.08);return g;}},
 {id:'bench',name:'Bench',cat:'home',th:'earth',price:80,colors:WOODS,make(rec){const g=new THREE.Group(),w=tint(rec,WOODS);bx(g,1.5,.08,.45,w,0,.45,0);bx(g,1.5,.3,.06,w,0,.78,-.2);for(const x of[-.65,.65]){bx(g,.08,.45,.4,WOOD_D,x,.22,0);bx(g,.06,.4,.06,WOOD_D,x,.65,-.2);}return g;}},
 {id:'barrel',name:'Barrel',cat:'home',th:'earth',price:50,colors:WOODS,make(rec){const g=new THREE.Group();cy(g,.35,.9,tint(rec,WOODS),0,.45,0);ring(g,.36,.02,IRON,.15);ring(g,.36,.02,IRON,.75);return g;}},
 {id:'bathtub',name:'Clawfoot bathtub',cat:'home',th:'earth',price:260,make(){const g=new THREE.Group(),P=mat(0xf4f1ea),V=(...a)=>a.map(([x,y])=>new THREE.Vector2(x,y));
   /* a real tub: a rounded shell you can sit in, a rolled rim, water with foam on it, and a swan-neck tap at the foot end */
   const tub=new THREE.Mesh(new THREE.LatheGeometry(V([0,.17],[.42,.17],[.6,.22],[.7,.36],[.755,.58],[.79,.70],[.835,.715],[.85,.745],[.83,.775],[.785,.775],[.75,.745],[.715,.60],[.66,.40],[.56,.28],[.4,.25],[0,.25]),44),new THREE.MeshStandardMaterial({color:0xf4f1ea,roughness:.35,side:THREE.DoubleSide}));tub.scale.z=.54;tub.castShadow=true;g.add(tub);
   const w=new THREE.Mesh(new THREE.CircleGeometry(.728,40).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x7cc8ea,roughness:.15,transparent:true,opacity:.82}));w.scale.z=.54;w.position.y=.62;g.add(w);
   const F=mat(0xffffff);for(const[x,z,r]of[[-.38,.12,.09],[-.27,.2,.07],[-.46,-.02,.07],[-.2,-.22,.08],[-.08,-.25,.06],[.02,.26,.07],[.56,.12,.07],[.55,-.1,.08],[-.55,.1,.05],[-.12,.24,.05]])sp(g,F,x,.63,z,r,r*.6,r);
   for(const x of[-.52,.52])for(const z of[-.24,.24]){const c=cy(g,.038,.26,IRON,x,.16,z);c.rotation.z=x>0?-.35:.35;sp(g,IRON,x*1.06,.05,z*1.05,.06,.05,.06);}
   cy(g,.022,.95,IRON,-.93,.47,0);const n=new THREE.Mesh(new THREE.TorusGeometry(.10,.022,10,18,Math.PI),IRON);n.position.set(-.83,.94,0);g.add(n);cy(g,.026,.05,IRON,-.73,.93,0);for(const z of[-.09,.09]){const k=cy(g,.014,.1,IRON,-.93,.84,z*.6);k.rotation.x=Math.PI/2;sp(g,mat(z<0?0x4f9be8:0xe0584a),-.93,.84,z*1.25,.03,.03,.03);}return g;}},
 {id:'toilet',name:'Porcelain toilet',cat:'home',th:'earth',price:140,make(){const g=new THREE.Group(),P=mat(0xf4f1ea);cy(g,.17,.4,P,0,.2,.08);sp(g,P,0,.42,.1,.25,.11,.31);const s=ring(g,.21,.035,WOOD,.52);s.position.z=.12;s.scale.set(1,1.22,1);
   bx(g,.5,.48,.2,P,0,.72,-.24);bx(g,.54,.05,.24,P,0,.98,-.24);bx(g,.1,.03,.04,IRON,.16,.88,-.13);return g;}},
 {id:'sink',name:'Washstand',cat:'home',th:'earth',price:120,colors:WOODS,make(rec){const g=new THREE.Group(),w=tint(rec,WOODS);bx(g,.85,.74,.5,w,0,.37,0);bx(g,.9,.05,.55,WOOD_D,0,.76,0);sp(g,mat(0xf4f1ea),0,.82,.02,.3,.08,.22);
   cy(g,.025,.22,IRON,0,.92,-.17);bx(g,.03,.03,.12,IRON,0,1.02,-.12);bx(g,.66,.76,.05,WOOD_D,0,1.5,-.24);bx(g,.56,.66,.02,mat(0xc8e2ee),0,1.5,-.21);bx(g,.02,.5,.52,WOOD_D,0,.37,.26);return g;}},
 {id:'stove',name:'Wood stove',cat:'home',th:'earth',price:220,make(){const g=new THREE.Group(),K=mat(0x2c2a2a);bx(g,.95,.78,.62,K,0,.45,0);bx(g,1.02,.06,.68,K,0,.86,0);for(const x of[-.4,.4])for(const z of[-.24,.24])bx(g,.07,.12,.07,K,x,.06,z);
   bx(g,.36,.3,.03,mat(0x45403c),-.2,.45,.32);bx(g,.26,.18,.02,addM(0xff7a2a,1.3),-.2,.45,.33);cy(g,.06,1.3,K,.32,1.5,-.18);cy(g,.17,.16,IRON,-.15,.97,0);cy(g,.18,.02,IRON,-.15,1.06,0);return g;}},
 {id:'cupboard',name:'Kitchen cupboard',cat:'home',th:'earth',price:160,colors:WOODS,make(rec){const g=new THREE.Group(),w=tint(rec,WOODS);bx(g,1.1,1.65,.5,w,0,.825,0);bx(g,1.16,.06,.56,WOOD_D,0,1.68,0);
   bx(g,.02,1.5,.02,WOOD_D,0,.85,.26);bx(g,1.02,.02,.02,WOOD_D,0,.9,.26);for(const x of[-.08,.08])sp(g,IRON,x,1.15,.27,.03);for(const x of[-.08,.08])sp(g,IRON,x,.6,.27,.03);
   for(const x of[-.3,0,.3])cy(g,.11,.02,mat(0xe8e0cf),x,1.73,0).rotation.x=Math.PI/2.4;return g;}},
 {id:'nightstand',name:'Nightstand',cat:'home',th:'earth',price:70,colors:WOODS,make(rec){const g=new THREE.Group(),w=tint(rec,WOODS);bx(g,.5,.55,.45,w,0,.3,0);bx(g,.54,.04,.49,WOOD_D,0,.59,0);bx(g,.42,.02,.02,WOOD_D,0,.36,.23);sp(g,IRON,0,.44,.24,.03);
   cy(g,.05,.16,mat(0xf6efe0),.1,.69,0);sp(g,addM(0xffc060,1.5),.1,.8,0,.025,.05,.025);bx(g,.18,.05,.13,mat(0x8a3a2a),-.1,.63,.04);return g;}}, {id:'campfire',name:'Campfire',cat:'home',th:'earth',price:120,make(){const g=new THREE.Group();for(let k=0;k<8;k++){const a=k/8*Math.PI*2;sp(g,STONE,Math.cos(a)*.45,.08,Math.sin(a)*.45,.13,.1,.13);}
   for(const a of[0,1.05,2.1]){const l=bx(g,.8,.1,.1,WOOD_D,0,.12,0);l.rotation.y=a;}const f=cn(g,addM(0xff8a2a,1.6),0,.45,0,.25,.6),f2=cn(g,addM(0xffd040,1.4),0,.38,0,.14,.4);
   const ph=Math.random()*6;g.userData.anim=t=>{const s=1+.15*Math.sin(t*13+ph)+.1*Math.sin(t*7);f.scale.set(.25,.6*s,.25);f2.scale.set(.14,.4*(2-s),.14);};return g;}},
 {id:'telescope',name:'Telescope',cat:'home',th:'earth',price:150,make(rec){const g=new THREE.Group(),brass=std(0xc8a050,.35,.8),wood=WOOD_D;
   for(let k=0;k<3;k++){const a=k/3*Math.PI*2,l=bx(g,.05,1.2,.05,wood,Math.cos(a)*.22,.55,Math.sin(a)*.22);l.rotation.set(Math.sin(a)*.32,0,-Math.cos(a)*.32);}
   const head=new THREE.Group();head.position.y=1.15;g.add(head);const tube=new THREE.Group();head.add(tube);
   const tb=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,1,16),brass);tb.rotation.x=Math.PI/2;tube.add(tb);const lens=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.06,16),std(0x2a2a2a,.4,.6));lens.rotation.x=Math.PI/2;lens.position.z=.5;tube.add(lens);
   const ep=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.16,10),std(0x2a2a2a,.4,.6));ep.rotation.x=Math.PI/2;ep.position.z=-.56;tube.add(ep);sp(g,brass,0,1.15,0,.07);
   /* it swings round to point at your friend's planet in the sky */
   g.userData.anim=()=>{if(typeof miniAim!=='function')return;const tgt=miniAim();if(!tgt)return;head.updateMatrixWorld(true);const loc=head.worldToLocal(tgt.clone());if(loc.lengthSq()<1e-6)return;tube.lookAt(tube.position.clone().add(loc.normalize()));};return g;}},
 {id:'lantern',name:'Lantern post',cat:'home',th:'earth',price:110,colors:LIGHT,make(rec){const g=new THREE.Group();cy(g,.05,1.8,WOOD_D,0,.9,0);bx(g,.4,.05,.05,WOOD_D,.18,1.75,0);bx(g,.18,.25,.18,tint(rec,LIGHT,c=>glow(c,1.8)),.35,1.55,0);bx(g,.22,.04,.22,IRON,.35,1.7,0);return g;}},
 /* the player's own Blender statue (blender/statue): three figures, arms crossed, looking up, carved in pale stone on a
    plinth. The model is 1 tall, .89 wide, feet at 0, facing +Z */
 {id:'statue',name:'Statue',cat:'home',th:'earth',price:600,make(rec){const G=new THREE.Group(),g=new THREE.Group();G.add(g);g.scale.setScalar(rec?.sz||1);/* the size slider: .1 to 2.22 (3 times the player) */
   bx(g,1.45,.22,.95,STATUE_BASE_M,0,.11,0);bx(g,1.3,.06,.82,STATUE_M,0,.25,0);
   useModel('statue',m=>{const c=m.clone(true);c.traverse(o=>{if(o.isMesh)o.material=STATUE_M;});c.scale.setScalar(1.3);c.position.y=.28;g.add(c);});return G;}},
 /* the player's own sofa (12o-sofa.js): select it and drag an end to make it 1 to 10 m long */
 {id:'sofa2',name:'Sofa',cat:'home',th:'earth',price:260,stretch:1,make(rec){return sofaMake(rec);}},
 {id:'hoverboard',name:'Hoverboard',cat:'home',th:'earth',price:900,craftOnly:1,make(rec){return boardMake(rec);}},   /* crafted (chips + iron, skill 'hb'), not bought */
 /* the player's picture, framed, hung on a wall (12q-painting.js) */
 {id:'painting',name:'Painting',cat:'home',th:'earth',price:150,wall:1,make(rec){return makePainting(rec);}},
 {id:'well',name:'Stone well',cat:'home',th:'earth',price:350,make(){const g=new THREE.Group();cy(g,.62,.7,STONE,0,.35,0);cy(g,.5,.02,WATER,0,.66,0);for(const x of[-.55,.55])bx(g,.08,1.4,.08,WOOD_D,x,1.05,0);
   roof(g,1.4,1,1.85,WOOD_D);cy(g,.04,1.1,WOOD,0,1.5,0).rotation.z=Math.PI/2;cy(g,.12,.18,WOOD,0,1.15,0);return g;}},
 {id:'flowers',name:'Flower bed',cat:'home',th:'earth',price:30,make(){const g=new THREE.Group();bx(g,1.6,.15,.8,SOIL,0,.075,0);const cols=[0xe04a6a,0xf0c838,0x9a5ce0,0xffffff,0xf08a3a].map(mat);
   for(let k=0;k<12;k++){const x=-.65+(k%6)*.26,z=k<6?-.18:.18;cy(g,.015,.3,LEAF,x,.3,z);sp(g,cols[k%5],x,.46,z,.08);}return g;}},
 /* stairs */
 {id:'stairs',name:'Plank stairs',cat:'stairs',th:'earth',price:300,stairs:true,make(){const g=new THREE.Group();steps(g,WOOD);return g;}},
 {id:'logstairs',name:'Log stairs',cat:'stairs',th:'earth',price:320,stairs:true,make(){const g=new THREE.Group();logStairs(g);return g;}},
 {id:'ladder',name:'Ladder',cat:'stairs',th:'earth',price:120,stairs:true,make(){const g=new THREE.Group();for(const x of[-.32,.32])bx(g,.07,3.2,.07,WOOD,x,1.6,-.75);for(let k=1;k<=10;k++)bx(g,.64,.05,.06,WOOD,0,k*.3,-.75);return g;}},
 {id:'spiral',name:'Spiral stairs',cat:'stairs',th:'earth',price:450,stairs:true,make(){const g=new THREE.Group();cy(g,.07,3.2,WOOD_D,0,1.6,0);
   for(let k=0;k<12;k++){const a=k*.5,s=bx(g,.8,.06,.32,WOOD,Math.cos(a)*.45,(k+1)*.25-.03,-Math.sin(a)*.45);s.rotation.y=a;}return g;}},
 {id:'lstairs',name:'L stairs',cat:'stairs',th:'earth',price:400,stairs:true,make(){const g=new THREE.Group();
   /* up the left side, onto a corner landing, then turn right */
   for(let k=0;k<4;k++)stepBlock(g,-.9,-.05,.9-(k+1)*.2375,.9-k*.2375,(k+1)*.3);
   stepBlock(g,-.9,-.05,-.9,-.05,1.5);
   for(let k=0;k<5;k++)stepBlock(g,-.05+k*.19,-.05+(k+1)*.19,-.9,-.05,1.8+k*.3);
   for(const[x,z]of[[-.88,-.88],[-.88,.88]])bx(g,.06,.9,.06,WOOD_D,x,x===z?1.95:.75,z);return g;}},
 {id:'switchstairs',name:'Switchback stairs',cat:'stairs',th:'earth',price:500,stairs:true,make(){const g=new THREE.Group();
   /* up the left side, across a landing at the back, then back down the right side going the other way */
   for(let k=0;k<4;k++)stepBlock(g,-.9,-.02,.9-(k+1)*.325,.9-k*.325,(k+1)*.3);
   stepBlock(g,-.9,.9,-.9,-.4,1.5);
   for(let k=0;k<5;k++)stepBlock(g,.02,.9,-.4+k*.26,-.4+(k+1)*.26,1.8+k*.3);
   bx(g,.04,.06,1.3,WOOD_D,0,1.85,.25);for(const z of[-.35,.85])bx(g,.05,.4,.05,WOOD_D,0,1.65,z);
   bx(g,1.8,.06,.04,WOOD_D,0,2.4,-.9);for(const x of[-.88,.88])bx(g,.05,.9,.05,WOOD_D,x,1.95,-.88);return g;}},
 {id:'bridge',name:'Plank bridge',cat:'stairs',th:'earth',price:250,bridge:true,make(rec){const g=new THREE.Group();archBridge(g,4,tint(rec,WOODS),WOOD_D,false);return g;}},
 {id:'longbridge',name:'Long bridge',cat:'stairs',th:'earth',price:450,bridge:true,make(rec){const g=new THREE.Group();archBridge(g,6.5,tint(rec,WOODS),WOOD_D,false);return g;}},
 {id:'logbridge',name:'Log bridge',cat:'stairs',th:'earth',price:270,bridge:true,make(){const g=new THREE.Group();logBridge(g,4);return g;}},
 {id:'longlogbridge',name:'Long log bridge',cat:'stairs',th:'earth',price:480,bridge:true,make(){const g=new THREE.Group();logBridge(g,6.5);return g;}},
 {id:'stonebridge',name:'Stone arch bridge',cat:'stairs',th:'earth',price:600,bridge:true,make(){const g=new THREE.Group();archBridge(g,4.5,STONE,mat(0x6d6a66),true);return g;}},
 {id:'shorebridge',name:'Shore bridge',cat:'stairs',th:'earth',price:300,bridge:true,make(rec){const g=new THREE.Group();shoreBridge(g,col(rec,WOODS)||'#8a5a32');return g;}},
 {id:'pdirt',name:'Dirt path',cat:'home',th:'earth',price:20,over:1,make(){return pathMake('dirt');}},
 {id:'prock',name:'Stepping stones',cat:'home',th:'earth',price:30,over:1,make(){return pathMake('rock');}},
 {id:'pbrick',name:'Brick path',cat:'home',th:'earth',price:45,over:1,make(){return pathMake('brick');}},
 {id:'jukebox',name:'Jukebox',cat:'home',th:'earth',price:650,make(rec){return jbMake(rec);}},
 {id:'mlampf',name:'Floor lamp',cat:'home',th:'earth',price:160,make(rec){return lampMake(rec,lampFloor);}},
 {id:'mlampt',name:'Table lamp',cat:'home',th:'earth',price:90,make(rec){return lampMake(rec,lampTable);}},
 {id:'mlampa',name:'Arc lamp',cat:'home',th:'earth',price:220,make(rec){return lampMake(rec,lampArc);}},
 {id:'clight',name:'Pendant light',cat:'home',th:'earth',price:140,over:1,ceil:1,make(rec){return ceilMake(rec,ceilPendant);}},
 {id:'cspot',name:'Ceiling light',cat:'home',th:'earth',price:110,over:1,ceil:1,make(rec){return ceilMake(rec,ceilFlush);}},
 {id:'neonbridge',name:'Neon bridge',cat:'stairs',th:'cyber',price:1200,bridge:true,make(rec){const g=new THREE.Group();archBridge(g,6,DARK2,tint(rec,NEONC,c=>glow(c)),false,true);return g;}},
 {id:'wreck',name:'Your rocket',cat:'wreck',th:'earth',price:0,make(rec){const g=new THREE.Group(),inner=new THREE.Group();if(rec&&rec.away)return g;const rk=rec&&(rec.land||rec.float)?myRocket():rocketModel('junk');inner.add(rk);g.add(inner);
   if(rec&&rec.float){rk.position.y=-.2;const ph=Math.random()*6;g.userData.anim=t=>{inner.position.y=.05*Math.sin(t*1.4+ph);inner.rotation.z=.05*Math.sin(t*.8+ph);inner.rotation.x=.04*Math.sin(t*1.1+ph);};}
   else if(rec&&rec.land){rk.position.y=.33;}
   else{rk.position.y=-.85;inner.rotation.x=1.3;inner.position.y=-.3;const ph=Math.random()*6;g.userData.anim=t=>{inner.position.y=-.3+.06*Math.sin(t*1.3+ph);inner.rotation.z=.06*Math.sin(t*.9+ph);};}return g;}},
 {id:'pine',name:'Tree',cat:'wild',th:'earth',price:80,plant:1,grow:90,value:3,res:'wood',crop:'wood',make(rec){const g=new THREE.Group(),top=new THREE.Group();g.add(top);
   const h=Math.abs(Math.sin((rec?.p?.[0]||0)*91.7+(rec?.p?.[2]||0)*37.3)),sc=.85+h*.3;top.rotation.y=h*40;
   useModel('tree',m=>{if(!top.children.length)top.add(m.clone(true));});const st=cy(g,.2,.35,WOOD,0,.17,0);
   g.userData.anim=()=>{const p=growP(rec,90),grown=p>.12;top.visible=grown;st.visible=!grown;if(grown)top.scale.setScalar((.35+.65*p)*sc);};g.userData.anim(0);return g;}},
 /* wild plants (12p-plants.js): ferns, leafy plants, grass, wildflowers and flowering bushes; they grow wild on New Home */
 {id:'wplant',name:'Wild plant',cat:'wild',th:'earth',price:25,plant:1,make(rec){return makePlant(rec||{v:3});}},
 {id:'stick',name:'Stick',cat:'wild',th:'earth',price:0,grow:60,value:1,res:'sticks',crop:'stick',make(rec){const g=new THREE.Group(),a=cy(g,.035,.9,WOOD_D,0,.04,0);a.rotation.z=Math.PI/2;const b=cy(g,.025,.35,WOOD_D,.2,.05,.08);b.rotation.set(0,.7,Math.PI/2);
   g.userData.anim=()=>{const v=growP(rec,60)>=1;a.visible=b.visible=v;};g.userData.anim(0);return g;}},
 {id:'pebble',name:'Small rock',cat:'wild',th:'earth',price:0,grow:60,value:1,res:'pebbles',crop:'rock',make(rec){const g=new THREE.Group(),m=rockMat;
   for(const[x,z,s]of[[0,0,.14],[.18,.1,.09]]){const o=new THREE.Mesh(rockGeo(s,x*9+z),m);o.position.set(x,s*.6,z);g.add(o);}
   g.userData.anim=()=>{const v=growP(rec,60)>=1;g.children.forEach(c=>c.visible=v);};g.userData.anim(0);return g;}},
 {id:'boulder',name:'Boulder',cat:'wild',th:'earth',price:60,plant:1,grow:120,value:2,res:'stone',crop:'stone',make(rec){const g=new THREE.Group(),rk=new THREE.Group(),m=rockMat;
   for(const[x,y,z,s]of[[0,.35,0,.6],[.45,.22,.2,.35],[-.35,.2,-.25,.32]]){const o=new THREE.Mesh(rockGeo(s,x*5+y*3+z),m);o.position.set(x,y,z);o.rotation.set(x*3,z*5,y*2);rk.add(o);}g.add(rk);
   g.userData.anim=()=>{const p=growP(rec,120);rk.scale.setScalar(.2+.8*p);};g.userData.anim(0);return g;}},
 {id:'neonstairs',name:'Neon stairs',cat:'stairs',th:'cyber',price:900,stairs:true,make(){const g=new THREE.Group();steps(g,DARK2,G_CY);return g;}},
 /* neon city */
 {id:'vend',name:'Snack vendor',cat:'neon',th:'cyber',price:650,make(){const g=new THREE.Group();bx(g,.95,2.05,.75,DARK2,0,1.025,0);
   bx(g,.6,1.25,.03,new THREE.MeshStandardMaterial({color:0,emissive:0xff2fb4,emissiveMap:TEX.led,emissiveIntensity:2}),-.1,1.25,.38);
   bx(g,.12,1.5,.03,G_CY,.36,1.15,.38);bx(g,.55,.16,.05,BLACK,-.1,.35,.38);bx(g,.97,.05,.77,G_CY,0,2.04,0);return g;}},
 {id:'sign',name:'Neon sign',cat:'neon',th:'cyber',price:420,make(){const g=new THREE.Group();cy(g,.05,2.4,DARK2,0,1.2,0);cy(g,.2,.08,DARK,0,.04,0);
   const m=new THREE.MeshStandardMaterial({color:0,emissive:0xffffff,emissiveMap:TEX.sign,emissiveIntensity:2.2});bx(g,1.5,.62,.1,m,0,2.6,0);
   const ph=Math.random()*9;g.userData.anim=t=>{m.emissiveIntensity=((t*1.3+ph)%6)<.15?.25:2.2;};return g;}},
 {id:'pod',name:'Sleep pod',cat:'neon',th:'cyber',price:1800,colors:NEONC,make(rec){const g=new THREE.Group();bx(g,1.75,.36,.95,DARK2,0,.18,0);
   const c=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.9,6,16),new THREE.MeshStandardMaterial({color:0x55e0ff,transparent:true,opacity:.35,roughness:.08,metalness:.9}));c.rotation.z=Math.PI/2;c.position.y=.78;g.add(c);
   bx(g,1.77,.04,.97,tint(rec,NEONC,c=>glow(c)),0,.37,0);bx(g,.3,.12,.5,std(0xff2fb4,.8,.1),-.55,.44,0);return g;}},
 {id:'desk',name:'Hacker desk',cat:'neon',th:'cyber',price:900,make(){const g=new THREE.Group();bx(g,1.5,.06,.72,DARK2,0,.76,0);bx(g,.06,.76,.66,DARK,-.7,.38,0);bx(g,.06,.76,.66,DARK,.7,.38,0);
   bx(g,.9,.5,.03,new THREE.MeshStandardMaterial({color:0,emissive:0x3dff8a,emissiveMap:TEX.term,emissiveIntensity:1.8}),0,1.2,-.22);bx(g,.06,.2,.06,DARK,0,.88,-.25);
   bx(g,.55,.02,.16,glow(0x19f0ff,1),0,.8,.08);cy(g,.24,.06,std(0x2b1838,.9,.05),0,.48,.62);cy(g,.04,.45,DARK,0,.24,.62);return g;}},
 {id:'plant',name:'Holo plant',cat:'neon',th:'cyber',price:260,colors:NEONG,make(rec){const g=new THREE.Group();const p=new THREE.Mesh(new THREE.CylinderGeometry(.28,.2,.45,16),DARK2);p.position.y=.225;g.add(p);ring(g,.28,.025,G_PK,.45);
   const l=new THREE.Mesh(new THREE.IcosahedronGeometry(.48,1),new THREE.MeshBasicMaterial({color:new THREE.Color(col(rec,NEONG)).multiplyScalar(1.8),wireframe:true}));l.position.y=1;g.add(l);
   const ph=Math.random()*6;g.userData.anim=t=>{l.rotation.y=t*.5+ph;l.position.y=1+.05*Math.sin(t*2+ph);};return g;}},
 {id:'lamp',name:'Street lamp',cat:'neon',th:'cyber',price:380,make(){const g=new THREE.Group();cy(g,.18,.15,DARK,0,.075,0);cy(g,.06,3.6,DARK2,0,1.8,0);bx(g,.8,.06,.06,DARK2,.38,3.58,0);bx(g,.42,.07,.26,G_OR,.72,3.52,0);
   return g;}},/* its light on the ground is real light now (13e), not a painted disc */
 {id:'sofa',name:'Lounge sofa',cat:'neon',th:'cyber',price:1100,colors:NEON,make(rec){const g=new THREE.Group(),f=std(0x2b1838,.9,.05);bx(g,1.7,.42,.85,f,0,.21,0);bx(g,1.7,.55,.22,f,0,.62,-.32);bx(g,.2,.6,.85,f,-.75,.3,0);bx(g,.2,.6,.85,f,.75,.3,0);
   bx(g,1.72,.03,.87,tint(rec,NEON,c=>glow(c)),0,.43,0);const c=std(0x3a2050,.9,.05);bx(g,.62,.12,.6,c,-.33,.48,.05);bx(g,.62,.12,.6,c,.33,.48,.05);return g;}},
 {id:'rack',name:'Server rack',cat:'neon',th:'cyber',price:1500,make(){const g=new THREE.Group();bx(g,.85,2.15,.8,DARK,0,1.075,0);
   const m=new THREE.MeshStandardMaterial({color:0,emissive:0xffffff,emissiveMap:TEX.led,emissiveIntensity:1.6});bx(g,.68,1.9,.02,m,0,1.08,.41);bx(g,.87,.04,.82,G_CY,0,2.16,0);
   const ph=Math.random()*6;g.userData.anim=t=>{m.emissiveIntensity=1.3+.5*Math.sin(t*6+ph);};return g;}},
 {id:'holo',name:'Hologram',cat:'neon',th:'cyber',price:2400,colors:NEONC,make(rec){const g=new THREE.Group();cy(g,.55,.18,DARK2,0,.09,0);ring(g,.5,.03,G_CY,.19);
   const c=new THREE.Mesh(new THREE.ConeGeometry(.55,1.5,32,1,true),addM(col(rec,NEONC),.35));c.material.side=THREE.DoubleSide;c.rotation.x=Math.PI;c.position.y=.95;g.add(c);
   const k=new THREE.Mesh(new THREE.TorusKnotGeometry(.26,.07,80,10),addM(col(rec,NEONC),1.6));k.position.y=1.3;g.add(k);
   g.userData.anim=t=>{k.rotation.y=t*.9;k.rotation.x=Math.sin(t*.7)*.4;k.position.y=1.3+.06*Math.sin(t*1.7);};return g;}},
 {id:'palm',name:'Neon palm',cat:'neon',th:'cyber',price:550,colors:NEON,make(rec){const g=new THREE.Group(),gm=tint(rec,NEON,c=>glow(c));cy(g,.12,2.8,DARK2,0,1.4,0);[.5,1.1,1.7,2.3].forEach(y=>ring(g,.14,.025,gm,y));
   for(let k=0;k<7;k++){const a=k/7*Math.PI*2,o=bx(g,1.3,.04,.16,gm,Math.cos(a)*.6,2.6,-Math.sin(a)*.6);o.rotation.set(0,a,-.45);}return g;}},
];
const ITEM_BY=Object.fromEntries(ITEMS.map(i=>[i.id,i]));

/* doors: built 1 wide x 2.1 tall, stretched to fit the wall opening */
const DOORS=[
 {id:'plankdoor',name:'Plank door',th:'earth',price:120,colors:WOODS,make(rec){const g=new THREE.Group();bx(g,1,2.1,.07,tint(rec,WOODS),0,1.05,0);for(const x of[-.25,0,.25])bx(g,.015,2.05,.075,WOOD_D,x,1.05,0);
   for(const y of[.45,1.65])bx(g,.9,.1,.09,WOOD_D,0,y,0);bx(g,.05,.12,.12,IRON,.38,1.05,0);return g;}},
 {id:'barndoor',name:'Barn door',th:'earth',price:180,colors:PAINTS,make(rec){const g=new THREE.Group();bx(g,1,2.1,.07,tint(rec,PAINTS),0,1.05,0);
   for(const y of[.05,2.05])bx(g,1,.1,.09,WHITE,0,y,0);for(const x of[-.46,.46])bx(g,.08,2.1,.09,WHITE,x,1.05,0);
   for(const s of[1,-1]){const b=bx(g,.08,2.2,.09,WHITE,0,1.05,0);b.rotation.z=s*Math.atan2(.92,2);}return g;}},
 {id:'dutchdoor',name:'Dutch door',th:'earth',price:220,colors:DUTCH,make(rec){const g=new THREE.Group(),m=tint(rec,DUTCH);bx(g,1,1.02,.07,m,0,.52,0);bx(g,1,1.02,.07,m,0,1.58,0);
   bx(g,1.04,.05,.18,WOOD_D,0,1.05,0);for(const y of[.52,1.58])bx(g,.7,.6,.075,mat(0x355d4e),0,y,0);bx(g,.05,.1,.12,IRON,.38,.8,0);return g;}},
 {id:'cottagedoor',name:'Cottage door',th:'earth',price:260,colors:COTTAGE,make(rec){const g=new THREE.Group();bx(g,1,2.1,.07,tint(rec,COTTAGE),0,1.05,0);
   bx(g,.42,.42,.08,std(0x9fd3ff,.1,.3),0,1.6,0);bx(g,.42,.03,.09,WOOD_D,0,1.6,0);bx(g,.03,.42,.09,WOOD_D,0,1.6,0);for(const y of[.35,.85])bx(g,.8,.06,.08,WOOD_D,0,y,0);sp(g,IRON,.36,1.05,.05,.05);return g;}},
 {id:'slidedoor',name:'Neon slider',th:'cyber',price:600,colors:NEON,make(rec){const g=new THREE.Group();bx(g,1,2.1,.06,DARK2,0,1.05,0);for(const x of[-.48,.48])bx(g,.03,2.1,.07,G_CY,x,1.05,0);bx(g,.02,2,.07,tint(rec,NEON,c=>glow(c)),0,1.05,0);return g;}},
];
const DOOR_BY=Object.fromEntries(DOORS.map(i=>[i.id,i]));
/* windows: w = opening width, y0 = sill height above the floor, h = opening height (metres); shape rect | round | arch.
   Each model is built in the opening's own frame: x across, y up from the sill, z out of the wall */
const GLASS=new THREE.MeshStandardMaterial({color:0xcfeaff,transparent:true,opacity:.28,roughness:.05,metalness:.2,depthWrite:false,side:THREE.DoubleSide});
const STAINED=[0xd23a3a,0x3a6fd2,0xe8c23a,0x3aa860,0x8a3ad2].map(c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.25,transparent:true,opacity:.75,roughness:.2,side:THREE.DoubleSide,depthWrite:false}));
function winPane(g,m,W,H,x=0,y=0){const o=new THREE.Mesh(new THREE.PlaneGeometry(W,H),m);o.position.set(x,y,0);g.add(o);return o;}
function winFrame(g,m,W,H,t=.07,d=.2){bx(g,W+t,t,d,m,0,0,0);bx(g,W+t,t,d,m,0,H,0);bx(g,t,H,d,m,-W/2,H/2,0);bx(g,t,H,d,m,W/2,H/2,0);bx(g,W+.14,.05,d+.1,m,0,-.03,0);}
function winGrid(g,m,W,H,nx,ny,t=.035){for(let i=1;i<nx;i++)bx(g,t,H,.06,m,-W/2+W*i/nx,H/2,0);for(let j=1;j<ny;j++)bx(g,W,t,.06,m,0,H*j/ny,0);}
function archShape(W,H){const r=W/2,s=new THREE.Shape();s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,H-r);s.absarc(0,H-r,r,0,Math.PI,false);s.lineTo(-r,0);return s;}
function winShapeOf(def){if(def.shape==='round'){const s=new THREE.Shape();s.absarc(0,def.h/2,def.w/2,0,Math.PI*2,false);return s;}if(def.shape==='arch')return archShape(def.w,def.h);return null;}
const WINDOWS=[
 {id:'smallwin',name:'Small window',th:'earth',price:60,w:.6,y0:1.4,h:.6,colors:WOODS,make(rec){const g=new THREE.Group(),m=tint(rec,WOODS);winPane(g,GLASS,.6,.6,0,.3);winFrame(g,m,.6,.6);winGrid(g,m,.6,.6,2,2);return g;}},
 {id:'cottagewin',name:'Cottage window',th:'earth',price:120,w:1,y0:1,h:1.1,colors:PAINTS,make(rec){const g=new THREE.Group(),m=mat(0xf2ecdc),sh=tint(rec,PAINTS);winPane(g,GLASS,1,1.1,0,.55);winFrame(g,m,1,1.1);winGrid(g,m,1,1.1,2,2);
   for(const s of[-1,1]){const p=bx(g,.46,1.1,.04,sh,s*.76,.55,.13);for(const y of[.25,.55,.85])bx(g,.4,.04,.05,mat(0x000000),s*.76,y,.135).material=std(0x222222,.8,0);}return g;}},
 {id:'tallwin',name:'Tall window',th:'earth',price:140,w:.8,y0:.5,h:1.9,colors:WOODS,make(rec){const g=new THREE.Group(),m=tint(rec,WOODS);winPane(g,GLASS,.8,1.9,0,.95);winFrame(g,m,.8,1.9);winGrid(g,m,.8,1.9,2,3);return g;}},
 {id:'widewin',name:'Wide window',th:'earth',price:160,w:1.6,y0:1,h:1,colors:WOODS,make(rec){const g=new THREE.Group(),m=tint(rec,WOODS);winPane(g,GLASS,1.6,1,0,.5);winFrame(g,m,1.6,1);winGrid(g,m,1.6,1,3,1,.05);return g;}},
 {id:'picturewin',name:'Picture window',th:'earth',price:220,w:1.8,y0:.35,h:2.1,colors:[0x2a2a2a,0xf2ecdc,0x5a3a22],make(rec){const g=new THREE.Group(),m=tint(rec,[0x2a2a2a,0xf2ecdc,0x5a3a22]);winPane(g,GLASS,1.8,2.1,0,1.05);winFrame(g,m,1.8,2.1,.05);return g;}},
 {id:'porthole',name:'Round window',th:'earth',price:110,w:.7,y0:1.25,h:.7,shape:'round',colors:[0xb08d57,0x8a5a32,0x6b8f8a],make(rec){const g=new THREE.Group(),m=tint(rec,[0xb08d57,0x8a5a32,0x6b8f8a]);
   const gl=new THREE.Mesh(new THREE.CircleGeometry(.35,28),GLASS);gl.position.y=.35;g.add(gl);const ring=new THREE.Mesh(new THREE.TorusGeometry(.36,.05,8,28),m);ring.position.y=.35;g.add(ring);bx(g,.7,.03,.05,m,0,.35,0);bx(g,.03,.7,.05,m,0,.35,0);return g;}},
 {id:'archwin',name:'Arched window',th:'earth',price:180,w:.9,y0:.8,h:1.6,shape:'arch',colors:[0xf2ecdc,0x5a3a22,0x3d6b5a],make(rec){const g=new THREE.Group(),m=tint(rec,[0xf2ecdc,0x5a3a22,0x3d6b5a]);
   g.add(new THREE.Mesh(new THREE.ShapeGeometry(archShape(.9,1.6),12),GLASS));for(const s of[-1,1])bx(g,.06,1.15,.2,m,s*.45,.575,0);bx(g,1.04,.05,.3,m,0,-.03,0);
   const a=new THREE.Mesh(new THREE.TorusGeometry(.45,.035,8,18,Math.PI),m);a.position.y=1.15;g.add(a);bx(g,.035,1.6,.06,m,0,.8,0);bx(g,.9,.035,.06,m,0,1.15,0);return g;}},
 {id:'stainedwin',name:'Stained glass',th:'earth',price:300,w:.8,y0:.9,h:1.5,shape:'arch',make(rec){const g=new THREE.Group(),lead=std(0x2a2a2a,.6,.4),r=.4;
   let n=0;for(let j=0;j<4;j++)for(let i=0;i<2;i++){winPane(g,STAINED[(n++)%5],.4,.275,-.2+i*.4,.1375+j*.275);}
   const top=new THREE.Mesh(new THREE.CircleGeometry(r,16,0,Math.PI),STAINED[2]);top.position.y=1.1;g.add(top);
   for(let j=1;j<4;j++)bx(g,.8,.025,.04,lead,0,j*.275,0);bx(g,.025,1.5,.04,lead,0,.75,0);for(const s of[-1,1])bx(g,.06,1.1,.2,std(0x8a8478,.8,0),s*.4,.55,0);
   const a=new THREE.Mesh(new THREE.TorusGeometry(.4,.04,8,18,Math.PI),std(0x8a8478,.8,0));a.position.y=1.1;g.add(a);bx(g,.94,.05,.3,std(0x8a8478,.8,0),0,-.03,0);return g;}},
 {id:'nblindwin',name:'Venetian blinds',th:'noir',price:120,w:1.2,y0:.9,h:1.3,make(){const g=new THREE.Group();winPane(g,GLASS,1.2,1.3,0,.65);winFrame(g,NK,1.2,1.3,.08);
   for(let k=0;k<9;k++){const sl=bx(g,1.16,.045,.06,NW,0,.95+k*.04,.04);sl.rotation.x=.5;}bx(g,1.2,.06,.08,NK,0,1.33,.04);bx(g,.01,.9,.01,NK,.5,.85,.06);return inkOut(g);}},
 {id:'neonwin',name:'Neon window',th:'cyber',price:200,w:1.4,y0:.9,h:1.1,colors:NEON,make(rec){const g=new THREE.Group(),gm=tint(rec,NEON,c=>glow(c));winPane(g,GLASS,1.4,1.1,0,.55);winFrame(g,DARK2,1.4,1.1,.08);
   for(const y of[.04,1.06])bx(g,1.4,.025,.21,gm,0,y,0);for(const s of[-1,1])bx(g,.025,1.1,.21,gm,s*.66,.55,0);return g;}},
 {id:'slitwin',name:'Visor slit',th:'cyber',price:180,w:1.8,y0:1.5,h:.35,colors:NEON,make(rec){const g=new THREE.Group();winPane(g,GLASS,1.8,.35,0,.175);winFrame(g,DARK2,1.8,.35,.06);bx(g,1.8,.02,.22,tint(rec,NEON,c=>glow(c)),0,-.01,0);return g;}},
 {id:'ringwin',name:'Ring port',th:'cyber',price:220,w:.8,y0:1.15,h:.8,shape:'round',colors:NEON,make(rec){const g=new THREE.Group();const gl=new THREE.Mesh(new THREE.CircleGeometry(.4,28),GLASS);gl.position.y=.4;g.add(gl);
   const ring=new THREE.Mesh(new THREE.TorusGeometry(.41,.06,8,28),DARK2);ring.position.y=.4;g.add(ring);const n=new THREE.Mesh(new THREE.TorusGeometry(.41,.015,6,28),tint(rec,NEON,c=>glow(c)));n.position.set(0,.4,.07);g.add(n);return g;}},
];
const WIN_BY=Object.fromEntries(WINDOWS.map(i=>[i.id,i]));

/* catalogue icons: render each model once in a tiny scene */
let iconFor=()=>{};
try{const tr=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});tr.setSize(128,128);tr.toneMapping=THREE.ACESFilmicToneMapping;
  const s=new THREE.Scene();s.add(new THREE.AmbientLight(0xd8d0ff,1.5));const dl=new THREE.DirectionalLight(0xffffff,2.4);dl.position.set(3,5,4);s.add(dl);
  const cm=new THREE.PerspectiveCamera(32,1,.1,50);
  iconFor=it=>{try{const g=it.make();s.add(g);const b=new THREE.Box3().setFromObject(g),sz=b.getSize(new V3()).length(),c=b.getCenter(new V3());
    cm.position.copy(c).add(new V3(1,.75,1.5).normalize().multiplyScalar(sz*1.35));cm.lookAt(c);tr.render(s,cm);it.icon=tr.domElement.toDataURL();s.remove(g);}catch(e){console.warn('icon',it.id,e);}};
  for(const it of[...ITEMS,...DOORS,...WINDOWS])iconFor(it);}catch(e){}

