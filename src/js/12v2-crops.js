/* ---------- crops ----------
   Eleven beds (wheat, sunflowers, carrots, corn, pumpkins, potatoes, strawberries, tomatoes, peppers, lettuces, onions) and three trees (apple, banana, cocoa). The plants are single models (blender/crops → models/crop_*.glb: 4 stages, 2 variants,
   3 levels of detail); cropGeo sets them out over a bed of soil (each turned, sized and tinted a bit differently) and keeps the result, so every bed
   of the same kind, stage and detail draws the same shape: one draw for the bed, one more for its ink line when you're near (CROP_LOD, CROP_INK: metres).
   cropMake(id,rec) is the items' make (02). cropTurn(bed) decides what it shows from growP. Growing, wind, the give round your feet, the spring when a
   stage is reached and the ripe little dance are all in the vertex shader (CROP_GLSL), and in the shadow's too. Every bed shares the same three
   materials, so what is a bed's own goes to the shader inside its mesh's scale: y/x = how grown (0..1, 1.5 = ready to pick), z/x = where it is in its
   spring (0 = still), both squeezed into CROP_K hundredths; the shader takes that scale out again.
   aP on every corner: the plant's foot x, z, what it is (whole number: how limp ×10, 1 = tree; fraction: its own random number), flex (0..1; +2 = the
   part you harvest; -1 = soil). Harvest (cropHarvest): the bed's plants are copied into a one-off mesh that yanks them out one by one (CROP_FX),
   with leaves, crumbs of soil and puffs of dust (cropBits).
   Trees keep standing when picked; one you've just planted has rec.yt (young tree) until its first harvest and grows up from a sapling. A tree's own measures are in its CROP_DEF row: hts its three heights, hit where the mouse
   finds it (balls [x,y,z,r]), trunk [half width, height], fall what drops when it's picked (one_0 of the model, at [x,y,z,turn]). */
var CRP;const CROP_K=16,CROP_Y=.165,CROP_LOD=[6.5,12],CROP_INK=9;
var CROP_DEF={/* at: where the plants stand; h: height at the end of each stage; limp: how much the wind bends it; top: how high the star floats */
  wheat:{at:[-.62,0,.62].flatMap(z=>[-.70,-.42,-.14,.14,.42,.70].map((x,i)=>[x+(z?.0:.06),z+(i%2?.05:-.05)])),h:[.17,.40,.72,.86],limp:26,top:1.35},
  sunflower:{at:[[-.52,-.6],[.52,-.6],[0,0],[-.52,.6],[.52,.6]],h:[.13,.55,1.05,1.36],limp:9,top:1.95,face:1},
  carrot:{at:[-.6,0,.6].flatMap(z=>[-.6,0,.6].map(x=>[x,z])),h:[.13,.25,.37,.47],limp:20,top:1.0},
  corn:{at:[-.6,0,.6].flatMap(z=>[-.58,0,.58].map(x=>[x,z])),h:[.2,.62,1.42,1.85],limp:8,top:2.35},
  pumpkin:{at:[[-.42,-.44],[.46,-.40],[-.46,.42],[.42,.46]],h:[.12,.14,.2,.24],limp:12,top:1.05},
  potato:{at:[-.58,.02,.6].flatMap(z=>[-.44,.44].map((x,i)=>[x+(z>-.1&&z<.1?.06:-.03),z+(i?.05:-.05)])),h:[.12,.22,.46,.48],limp:14,top:1.1},
  strawberry:{at:[-.58,0,.58].flatMap(z=>[-.5,.5].map((x,i)=>[x+(z?0:.05),z+(i?.05:-.05)])),h:[.09,.16,.24,.26],limp:12,top:.95},
  tomato:{at:[[-.5,-.56],[.5,-.56],[0,0],[-.5,.56],[.5,.56]],h:[.15,.62,1.15,1.3],limp:4,top:1.85},
  pepper:{at:[[-.5,-.54],[.5,-.54],[0,0],[-.5,.54],[.5,.54]],h:[.15,.32,.56,.64],limp:8,top:1.2},
  lettuce:{at:[-.59,0,.59].flatMap(z=>[-.5,.5].map((x,i)=>[x+(z?0:.05),z+(i?.04:-.04)])),h:[.09,.12,.17,.22],limp:6,top:.9},
  onion:{at:[-.6,0,.6].flatMap(z=>[-.6,0,.6].map(x=>[x,z])),h:[.16,.3,.5,.5],limp:14,top:1.0},
  apple:{at:[[0,0]],h:[1,1,1,1],limp:1,top:3.25,tree:1,hts:[.75,1.7,2.95],trunk:[.2,1.4],hit:[[0,2.25,0,.78],[.6,1.85,.2,.55],[-.55,1.9,.25,.57],[.12,1.85,-.6,.57]],
    fall:[...Array(24).keys()].map(i=>{const h=Math.sin(i*127.1+2*311.7)*43758.5453,y=1.55+.75*(h-Math.floor(h)),r=y>2.1?.62:.98;return[Math.sin(i*2.4)*r,y,Math.cos(i*2.4)*r,i*2.4];})},
  banana:{at:[[0,0]],h:[1,1,1,1],limp:1,top:3.2,tree:1,hts:[.7,1.6,2.95],trunk:[.2,1.7],hit:[[0,2.2,0,.62],[.7,2.3,.1,.42],[-.7,2.2,.1,.45],[0,2.2,-.75,.45],[.36,1.3,.36,.34]],
    fall:[...Array(8).keys()].map(i=>[.36+.10*Math.sin(i*2.4),1.72-i*.10,.36+.10*Math.cos(i*2.4),i*2.4])},
  cocoa:{at:[[0,0]],h:[1,1,1,1],limp:1,top:3.0,tree:1,hts:[.65,1.7,2.8],trunk:[.27,1.4],hit:[[0,2.05,0,.75],[.66,1.85,.2,.55],[-.6,1.88,.3,.55],[.1,1.86,-.66,.55]],
    fall:[[.30,.35],[.42,2.5],[.52,5.2],[.60,1.2],[.68,3.7],[.79,.1],[.85,2.2],[.36,4.4]].map(([t,a])=>[Math.sin(a)*.2,1.5*t-.2,Math.cos(a)*.2,a])}};
const cropTree=t=>!!(CROP_DEF[t]&&CROP_DEF[t].tree);
const CROP_GLSL=`attribute vec4 aP;uniform float uCT;uniform vec3 uCF;
vec3 cropP;vec3 cropN;float cropG;
void cropDeform(vec3 p0,vec3 n0){vec3 S=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vec3 q=S.yzx/S.x;/* q.x=y/x, q.y=z/x */
 float gk=(q.x-1.)*${CROP_K}.,pk=(q.y-1.)*${CROP_K}.;vec3 un=vec3(1.,1./q.x,1./q.y);cropN=n0*vec3(1.,q.x,q.y);cropG=0.;if(aP.w<-.5){cropP=p0*un;return;}
 float fr=step(1.5,aP.w),fl=aP.w-2.*fr,kd=floor(aP.z),sd=fract(aP.z),tree=step(kd,1.5),limp=kd*.1;vec3 root=vec3(aP.x,${CROP_Y}*(1.-tree),aP.y),p=(p0-root)*min(gk,1.);float rdy=smoothstep(1.2,1.4,gk);
 /* the spring when a stage is reached: down a little, then up past its height and settling */
 float sy=1.;if(pk>.002){float a=clamp(pk*4.,0.,1.),b=clamp((pk-.25)*1.333*1.35-sd*.35,0.,1.);sy=1.-.42*sin(a*1.5708)*exp(-5.5*b)*cos(b*15.);}
 /* ripe: it bobs in time, like everything that's happy in a cartoon */
 sy+=rdy*.035*sin(uCT*4.2+sd*2.);sy=mix(sy,1.+(sy-1.)*.22,tree);p.y*=sy;p.xz*=mix(1.,1./sqrt(max(sy,.3)),.8);
 vec3 W=(modelMatrix*vec4(root*un,1.)).xyz,N=normalize(modelMatrix[1].xyz),ax=abs(N.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),e1=normalize(cross(ax,N)),e2=cross(N,e1);
 /* the same gusts as the grass (12q9) */
 float g=sin(dot(W,vec3(.31,.23,.27))+uCT*1.1)*.6+sin(dot(W,vec3(.9,.4,-.7))+uCT*2.3)*.25+sin(uCT*5.+sd*9.)*.10,h=max(p.y,0.),hh=h*sqrt(h);
 vec3 w=(e1*g+e2*g*.6)*hh*.085*limp+(e1*cos(sd*6.28)+e2*sin(sd*6.28))*rdy*sin(uCT*2.1+sd*2.)*.022*h*(1.-tree);
 vec3 df=W-uCF;df-=N*dot(df,N);float fd=length(df),pr=smoothstep(.85,.25,fd)*(1.-tree);w+=df/max(fd,.05)*pr*min(h,.5)*.62;
 /* leaves tremble on their own */
 float fq=sin(uCT*6.3+sd*21.+dot(p0,vec3(9.,7.,11.))),fa=fl*(.007+.010*abs(g))*(tree>.5?1.6:1.);w+=(N*fq+e1*sin(uCT*4.7+dot(p0,vec3(13.,5.,8.))))*fa*min(1.,gk);
 vec3 lw=vec3(dot(w,modelMatrix[0].xyz)/(S.x*S.x),dot(w,modelMatrix[1].xyz)/(S.x*S.y),dot(w,modelMatrix[2].xyz)/(S.x*S.z));p+=lw;p.y-=dot(lw.xz,lw.xz)/(2.*h+.25);
 cropG=fr*rdy*pow(max(0.,sin(uCT*2.4-p.y*3.-dot(W,vec3(.5)))),10.);
 cropP=(root+p)*un;cropP.y=max(cropP.y,-.05);/* no roots through the floor of an upper storey */}
`;
/* the same for the plants being pulled out: aH is the middle of what flies off, uHv the time since, uTo where you stand (in the bed's own frame) */
const CROP_FX=`attribute vec4 aP;attribute vec3 aH;uniform float uHv,uAp;uniform vec3 uTo;vec3 cropP;vec3 cropN;float cropG;
mat3 cropR(vec3 u,float a){float c=cos(a),s=sin(a);vec3 k=u*(1.-c);return mat3(k.x*u.x+c,k.x*u.y+u.z*s,k.x*u.z-u.y*s,k.y*u.x-u.z*s,k.y*u.y+c,k.y*u.z+u.x*s,k.z*u.x+u.y*s,k.z*u.y-u.x*s,k.z*u.z+c);}
void cropDeform(vec3 p0,vec3 n0){float sd=fract(aP.z),t=uHv-sd*.22;vec3 root=vec3(aP.x,aH.y,aP.y),p=p0-aH;cropG=0.;cropN=n0;vec3 at=aH;float s=1.;
 if(uAp<.5){/* crouch, then out it comes, long and thin, turning over in the air */
  float a=smoothstep(0.,.13,t),b=clamp((t-.13)/.42,0.,1.),up=b*(2.-b);float sy=1.-.34*a*(1.-smoothstep(.13,.19,t))+.42*smoothstep(.13,.19,t)*(1.-smoothstep(.19,.36,t));p.y*=sy;p.xz*=1./sqrt(sy);
  mat3 M=cropR(normalize(vec3(sin(sd*40.),.25,cos(sd*40.))),smoothstep(.2,.8,t)*(1.4+sd*1.2));p=M*p;cropN=M*n0;at.y+=up*(.55+.25*sd);}
 else{/* fruit: let go, fall, bounce */
  float f=max(0.,t-.05),y0=max(.05,aH.y-.09),T=sqrt(y0/6.),y=f<T?y0-6.*f*f:(f<T+.36?abs(sin((f-T)/.36*3.1416))*.30:0.);at.y=.09+y;vec2 o=normalize(aH.xz+.001);at.xz+=o*.28*smoothstep(T,T+.5,f);float sq=f>T&&f<T+.07?.25:0.;p.y*=1.-sq;p.xz*=1.+sq*.6;t-=.28;}
 float c=smoothstep(.62,1.02,t);at=mix(at,uTo,c*c);at.y+=sin(c*3.1416)*.25;s=1.-smoothstep(.72,1.04,t);cropP=at+p*s;}
`;
function cropInit(){if(CRP&&CRP.toon)return CRP;const C=CRP=CRP||{};C.uT=WU.uTime;C.feet=new THREE.Vector3(1e4,0,0);C.parts=new Map();C.geo=new Map();C.fx=[];C.wait=new Set();
  const d=new Uint8Array([92,92,96,255,165,165,168,255,226,226,226,255,255,255,255,255]),gr=C.grad=new THREE.DataTexture(d,4,1,THREE.RGBAFormat);gr.minFilter=gr.magFilter=THREE.NearestFilter;gr.needsUpdate=true;
  const U={uCT:C.uT,uCF:{value:C.feet}};const M=C.mats=(glsl,U,key)=>{
    const toon=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gr});toon.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
      sh.vertexShader=sh.vertexShader.replace('void main() {','varying float vCropG;\n'+glsl+'void main() {').replace('#include <beginnormal_vertex>','cropDeform(position,normal);vec3 objectNormal=cropN;vCropG=cropG;').replace('#include <begin_vertex>','vec3 transformed=cropP;');
      sh.fragmentShader=sh.fragmentShader.replace('void main() {','varying float vCropG;\nvoid main() {').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=(diffuseColor.rgb*.8+vec3(.18,.14,.03))*vCropG;');};toon.customProgramCacheKey=()=>'crop1'+key;
    const ink=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:U,vertexShader:`attribute vec4 color;varying vec3 vC;\n${glsl}void main(){cropDeform(position,normal);vec4 mv=modelViewMatrix*vec4(cropP,1.);float w=clamp(-mv.z*.0014,.0022,.011);mv.xyz+=normalize(normalMatrix*cropN)*w;mv.z-=w*.6;vC=color.rgb;gl_Position=projectionMatrix*mv;}`,
      fragmentShader:'varying vec3 vC;void main(){gl_FragColor=vec4(vC*.10+vec3(.006,.005,.004),1.);}'});
    const depth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});depth.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=sh.vertexShader.replace('void main() {',glsl+'void main() {').replace('#include <begin_vertex>','cropDeform(position,vec3(0.,1.,0.));vec3 transformed=cropP;');};depth.customProgramCacheKey=()=>'cropD1'+key;
    return{toon,ink,depth};};
  Object.assign(C,M(CROP_GLSL,U,''));
  /* a four-pointed star, gold on ink, over what's ready */
  const P=[],K=[],put=(r,z,c)=>{for(let k=0;k<8;k++){const a=k*Math.PI/4,b=a+Math.PI/4,q=k%2?.42:1,s=k%2?1:.42;for(const f of[1,-1]){const A=[[0,0,z*f],[Math.sin(a)*r*q,Math.cos(a)*r*q,(z-.012)*f],[Math.sin(b)*r*s,Math.cos(b)*r*s,(z-.012)*f]];for(const v of f>0?[A[0],A[2],A[1]]:A){P.push(...v);K.push(...c);}}}};put(.18,.012,[.02,.015,.01]);put(.146,.032,[1.5,.86,.05]);
  C.star=new THREE.BufferGeometry();C.star.setAttribute('position',new THREE.Float32BufferAttribute(P,3));C.star.setAttribute('color',new THREE.Float32BufferAttribute(K,3));C.starM=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  C.none=new THREE.BufferGeometry();C.none.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,0,0,0,0],3));C.none.setAttribute('normal',new THREE.Float32BufferAttribute(9,3));C.none.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(12),4));C.none.setAttribute('aP',new THREE.Float32BufferAttribute(new Float32Array(12),4));return C;}
const cropHash=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s);};
/* one plant's shape: positions in metres, soft normals, colours with the flex in the fourth */
function cropPart(id,name){const k=id+'/'+name;let P=CRP.parts.get(k);if(P!==undefined)return P;P=null;const sc=MODEL['crop_'+id];let o=null;if(!sc)return null;sc.traverse(m=>{if(m.isMesh&&m.name===name)o=m;});
  if(o){const g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);smoothSeamNormals(g);const p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,N=p.count,col=new Float32Array(N*4);for(let i=0;i<N;i++){col[i*4]=c.getX(i);col[i*4+1]=c.getY(i);col[i*4+2]=c.getZ(i);col[i*4+3]=c.itemSize>3?c.getW(i):0;}
    P={p:new Float32Array(p.array),n:new Float32Array(n.array),c:col,x:g.index?Array.from(g.index.array):[...Array(N).keys()],N};}
  CRP.parts.set(k,P);return P;}
/* parts put together: L = [part, {x,y,z,turn,size,lean,leanTo,hue,lum,seed,kind,fruit}] */
function cropMerge(L,centre){let n=0,t=0;for(const[P]of L){n+=P.N;t+=P.x.length;}const p=new Float32Array(n*3),nn=new Int8Array(n*4),c=new Uint8Array(n*4),a=new Float32Array(n*4),h=centre?new Float32Array(n*3):null,X=n>65535?new Uint32Array(t):new Uint16Array(t);let o=0,q=0;
  const M=new THREE.Matrix4(),E=new THREE.Quaternion(),E2=new THREE.Quaternion(),v=new V3(),up=new V3(0,1,0);
  for(const[P,s]of L){E.setFromAxisAngle(up,s.turn||0);if(s.lean)E.premultiply(E2.setFromAxisAngle(v.set(Math.cos(s.leanTo),0,-Math.sin(s.leanTo)),s.lean));M.makeRotationFromQuaternion(E);const m=M.elements,z=s.size||1,hu=s.hue||0,lu=s.lum||1,ce=[0,0,0],soil=s.kind<0;
    if(h){const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let i=0;i<P.N*3;i++){const w=P.p[i],k=i%3;if(w<b[k])b[k]=w;if(w>b[k+3])b[k+3]=w;}for(let k=0;k<3;k++)ce[k]=s.root?[0,.0,0][k]:(b[k]+b[k+3])/2;}
    for(let i=0;i<P.N;i++){const x=P.p[i*3]*z,y=P.p[i*3+1]*z,w=P.p[i*3+2]*z,j=o+i;p[j*3]=m[0]*x+m[4]*y+m[8]*w+s.x;p[j*3+1]=m[1]*x+m[5]*y+m[9]*w+s.y;p[j*3+2]=m[2]*x+m[6]*y+m[10]*w+s.z;
      const nx=P.n[i*3],ny=P.n[i*3+1],nz=P.n[i*3+2];nn[j*4]=127*(m[0]*nx+m[4]*ny+m[8]*nz);nn[j*4+1]=127*(m[1]*nx+m[5]*ny+m[9]*nz);nn[j*4+2]=127*(m[2]*nx+m[6]*ny+m[10]*nz);
      const f=P.c[i*4+3];c[j*4]=255*Math.sqrt(Math.min(1,P.c[i*4]*lu*(1+hu)));c[j*4+1]=255*Math.sqrt(Math.min(1,P.c[i*4+1]*lu));c[j*4+2]=255*Math.sqrt(Math.min(1,P.c[i*4+2]*lu*(1-hu)));c[j*4+3]=255*f;
      a[j*4]=s.x;a[j*4+1]=s.z;a[j*4+2]=soil?0:s.kind+Math.min(.98,s.seed);a[j*4+3]=soil?-1:f+(s.fruit?2:0);if(h){h[j*3]=m[0]*ce[0]+m[8]*ce[2]+s.x;h[j*3+1]=ce[1]*z+s.y;h[j*3+2]=m[2]*ce[0]+m[10]*ce[2]+s.z;}}
    for(let i=0;i<P.x.length;i++)X[q++]=P.x[i]+o;o+=P.N;}
  /* colours are kept as their square roots in 8 bits (no banding in the darks), squared again here into 16 for the card */
  const c16=new Uint16Array(n*4);for(let i=0;i<n*4;i++){const w=c[i]/255;c16[i]=65535*((i&3)===3?w:w*w);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,4,true));g.setAttribute('color',new THREE.BufferAttribute(c16,4,true));g.setAttribute('aP',new THREE.BufferAttribute(a,4));if(h)g.setAttribute('aH',new THREE.BufferAttribute(h,3));g.setIndex(new THREE.BufferAttribute(X,1));return g;}
/* the plants of a bed (stage k, arrangement v, detail q): what cropMerge wants */
function cropList(id,k,v,q){const D=CROP_DEF[id],L=[];
  if(D.tree){const S={x:0,y:0,z:0,turn:0,size:1,kind:1,seed:.5},a=k[0]==='s'?k.slice(0,2):'s2',P=cropPart(id,a+'_0_'+q);if(P)L.push([P,S]);const F=k==='s0'||k==='s1'||k==='t0'?null:cropPart(id,k.slice(1)+'_0_'+q);if(F)L.push([F,{...S,fruit:1}]);return L;}
  D.at.forEach(([x,z],i)=>{const r=j=>cropHash(i*7.3+v*31+j*3.1+1,k+j),va=r(0)<.5?0:1,S={x:x+(r(1)-.5)*.07,y:CROP_Y,z:z+(r(2)-.5)*.06,turn:D.face?(r(3)-.5)*1.1:r(3)*6.2832,size:.88+.24*r(4),lean:.10*r(5),leanTo:r(6)*6.28,hue:(r(7)-.5)*.16,lum:.92+.16*r(8),kind:D.limp,seed:r(9)};
    for(const f of['','f']){const P=cropPart(id,f+'s'+k+'_'+va+'_'+q);if(P)L.push([P,f?{...S,fruit:1}:S]);}});return L;}
function cropGeo(id,k,v,q){const K=[id,k,v,q].join('|');let g=CRP.geo.get(K);if(g)return g;if(!MODEL.crop_soil||!MODEL['crop_'+id])return null;const D=CROP_DEF[id],L=cropList(id,k,v,q);if(!D.tree){const S=cropPart('soil','bed'+v+'_'+q);if(S)L.unshift([S,{x:0,y:0,z:0,kind:-1,seed:0}]);}if(!L.length)return null;g=cropMerge(L);
  /* its box is the bed itself (the room it takes on a lot must not depend on which way a leaf hangs), its ball leaves room for the wind */
  const top=D.tree?D.hts[{s0:0,s1:1}[k]??2]:CROP_Y+D.h[k]*1.08;g.boundingBox=D.tree&&!(k in{s0:1,s1:1})?new THREE.Box3(new V3(-1.4523,0,-1.3285),new V3(1.4111,top,1.5344)):new THREE.Box3(new V3(-.9,0,-.9),new V3(.9,top,.9));g.boundingSphere=new THREE.Sphere(new V3(0,top/2,0),Math.hypot(top/2+.15,D.tree?1.7:1.5));CRP.geo.set(K,g);return g;}
/* what a bed shows: [stage, size] at p (0..1 grown) */
function cropStage(id,rec,p){const D=CROP_DEF[id];
  if(D.tree){if(rec&&rec.yt&&p<1)return p<.3?['s0',.45+.55*p/.3]:p<.65?['s1',.6+.4*(p-.3)/.35]:[p<.85?'tb':'tg',.72+.28*(p-.65)/.35];return[p<.12?'t0':p<.45?'tb':p<.8?'tg':'tr',1];}
  const T=[0,.12,.42,.8,1],k=p<.12?0:p<.42?1:p<.8?2:3,u=(p-T[k])/(T[k+1]-T[k]),a=k?Math.max(k===3?.8:.5,Math.min(.95,D.h[k-1]/D.h[k])):.4;return[k,a+(1-a)*Math.min(1,u)];}
function cropMake(id,rec){if(!CROP_DEF)return new THREE.Group();/* the build menu's first pictures, made before this file has run */const C=cropInit(),D=CROP_DEF[id],g=new THREE.Group(),m=new THREE.Mesh(C.none,C.toon);m.customDepthMaterial=C.depth;m.castShadow=m.receiveShadow=true;g.add(m);const A={id,rec,g,m,k:null,q:-1,pop:0,nx:0,v:0,ink:null,star:null};
  A.v=rec?Math.floor(cropHash(rec.p?rec.p[0]*91+rec.p[1]*57:(rec.gx??rec.i??1)*12.9,rec.p?rec.p[2]*33:(rec.gy??rec.j??2)*7.7)*4):0;/* two arrangements, each also turned half round */if(D.tree){if(rec&&(rec.p||rec.i!=null))m.rotation.y=A.v/4*6.283+cropHash(A.v,3);/* {} is how its room on a lot is measured: unturned */}else if(A.v>1&&!D.face)m.rotation.y=Math.PI;A.v&=1;if(D.tree)A.v=0;
  m.raycast=(R0,out)=>cropHit(A,R0,out);
  if(!rec||!rec.bp){const k=A.ink=new THREE.Mesh(C.none,C.ink);k.userData.ink=1;k.castShadow=false;k.raycast=()=>{};m.add(k);}
  Object.defineProperty(g.userData,'crop',{value:A,enumerable:false,writable:true,configurable:true});/* hidden from clone(), which copies userData as JSON and would trip over it (the Destroy tool's red copy) */g.userData.anim=t=>cropTurn(A,t);if(rec&&rec.t0&&growP(rec,ITEM_BY[id].grow)<.01)A.pop=C.uT.value-.25;cropTurn(A,0,1);if(!MODEL['crop_'+id]||!MODEL.crop_soil)C.wait.add(A);return g;}
/* the mouse and your aim: boxes and balls, not leaves (easier to hit too) */
const _chR=new THREE.Ray(),_chM=new THREE.Matrix4(),_chP=new V3(),_chB=new THREE.Box3(),_chS=new THREE.Sphere();
function cropHit(A,R0,out){const m=A.m;if(m.geometry===CRP.none)return;_chM.copy(A.g.matrixWorld).invert();_chR.copy(R0.ray).applyMatrix4(_chM);let best=null;const hit=p=>{if(!p)return;const w=p.clone().applyMatrix4(A.g.matrixWorld),d=w.distanceTo(R0.ray.origin);if(d>=R0.near&&d<=R0.far&&(!best||d<best.distance))best={distance:d,point:w,object:m,face:null};};
  const D=CROP_DEF[A.id],y=D.tree?0:Math.max(.3,CROP_Y+D.h[A.k]*.9*(A.s||1));
  if(D.tree){const s=A.k==='s0'?0:A.k==='s1'?.55:A.s||1;const w=D.trunk[0]*(s||.6);_chB.min.set(-w,0,-w);_chB.max.set(w,s?D.trunk[1]*s:.6,w);hit(_chR.intersectBox(_chB,_chP));if(s)for(const[a,b,c,r]of D.hit)hit(_chR.intersectSphere(_chS.set(new V3(a*s,b*s,c*s),r*s),_chP));}
  else{_chB.min.set(-.9,0,-.9);_chB.max.set(.9,.2,.9);hit(_chR.intersectBox(_chB,_chP));_chB.min.set(-.78,0,-.78);_chB.max.set(.78,y,.78);hit(_chR.intersectBox(_chB,_chP));}
  if(best)out.push(best);}
const _ctP=new V3();
function cropTurn(A,t,first){const C=CRP,T=C.uT.value;if(!first&&!A.pop&&T<A.nx&&A.nx-T<2)return;const m=A.m,D=CROP_DEF[A.id],rec=A.rec,p=growP(rec,ITEM_BY[A.id].grow),[k,s]=cropStage(A.id,rec,p),rdy=!!(rec&&rec.t0&&p>=1);
  /* how near: the menus' little pictures always get the full plant */
  let r=A.g;while(r.parent)r=r.parent;A.g.getWorldPosition(_ctP);const inS=r===scene,d=inS?_ctP.distanceTo(camera.position)/(D.tree?1.7:1)/(GFX.q==='low'?.6:GFX.q==='medium'?.85:GFX.q==='ultra'?1.4:1):0,q=d<CROP_LOD[0]*(A.q===0?1.08:1)?0:d<CROP_LOD[1]*(A.q===1?1.08:1)?1:2;
  A.nx=T+(q<2?.12:.5)*(1+.3*cropHash(_ctP.x,_ctP.z));let sw=k;
  if(A.k!==null&&k!==A.k&&!A.pop&&inS&&d<30&&!first){A.pop=T;if(rdy===true||k===3||k==='tr')cropRipeSound(_ctP);}
  if(A.pop){const a=(T-A.pop)/1.05;if(a<0||a>=1)A.pop=0;else{if(a<.25)sw=A.k??k;m.scale.z=1+a/CROP_K;}}if(!A.pop)m.scale.z=1;
  if(sw!==A.k||q!==A.q||m.geometry===C.none){const g=cropGeo(A.id,sw,A.v,q);if(g){m.geometry=g;A.k=sw;A.q=q;if(A.ink){A.ink.geometry=g;}}else A.k=sw;}
  if(A.ink)A.ink.visible=d<CROP_INK;A.s=sw===k?s:1;m.scale.y=1+(rdy&&sw===k?1.5:A.s)/CROP_K;
  const st=rdy&&d<26;if(st&&!A.star){A.star=new THREE.Mesh(C.star,C.starM);A.star.raycast=()=>{};A.star.userData.noShadow=1;A.star.userData.ink=1;A.g.add(A.star);}
  if(A.star){A.star.visible=st;if(st){A.nx=0;const y=T*2.4+A.v;A.star.position.y=D.top+.07*Math.sin(y);A.star.rotation.y=T*1.7+A.v;const b=1+.08*Math.sin(y*2);A.star.scale.set(b,1/b,b);}}}
function cropRipeSound(p){const C=CRP,T=C.uT.value;if(C.rs&&T-C.rs<1.2&&T>C.rs)return;const h=typeof hearK==='function'?hearK(p,9):0;if(h<.04)return;C.rs=T;sample('pop-large-bubble',{rate:1.5+.3*Math.random(),g:.16*h});}
/* once a frame: your feet, what flies off */
function cropTick(){const C=CRP;if(!C)return;const T=C.uT.value,dt=Math.min(.05,Math.max(0,T-(C.t||T)));C.t=T;if(fp&&(fp.y||0)<.8&&!fp.inRocket)C.feet.copy(fp.p).multiplyScalar(R+groundH(fp.p)+(fp.y||0));else C.feet.set(1e4,0,0);
  for(const F of C.fx)if(F.g.visible){F.t+=dt;F.U.uHv.value=F.t;if(F.me&&fp)F.U.uTo.value.copy(fp.p).multiplyScalar(R+groundH(fp.p)+(fp.y||0)+.95).applyMatrix4(F.inv);if(F.t>(F.U.uAp.value?2.0:1.3)){F.g.visible=false;if(F.own){F.own.dispose();F.own=null;}scene.remove(F.g);}}
  if(C.bits&&C.bits.n)cropBitsTick(dt);}
anims.add({userData:{anim:cropTick}});
/* leaves, crumbs of soil and dust: three small instanced draws, there only while something flies */
function cropBits(p,up,n,cols,o={}){const C=cropInit();let B=C.bits;if(!B){const lf=new THREE.OctahedronGeometry(1,0);lf.scale(.45,.10,1);const bl=new THREE.SphereGeometry(1,14,10),mt=new THREE.MeshToonMaterial({gradientMap:C.grad});B=C.bits={L:[],n:0,ms:[lf,bl].map((g,k)=>{const m=new THREE.InstancedMesh(g,mt,140);m.count=0;m.frustumCulled=false;m.raycast=()=>{};m.setColorAt(0,new THREE.Color());m.userData.noShadow=1;return m;})};const k=new THREE.InstancedMesh(bl,new THREE.MeshBasicMaterial({color:0x1c120b,side:THREE.BackSide}),140);k.count=0;k.frustumCulled=false;k.raycast=()=>{};k.userData.noShadow=k.userData.ink=1;B.ms.push(k);}
  if(!B.ms[0].parent)for(const m of B.ms)scene.add(m);const e1=new V3().crossVectors(up,Math.abs(up.y)<.9?new V3(0,1,0):new V3(1,0,0)).normalize(),e2=new V3().crossVectors(up,e1);
  for(let i=0;i<n&&B.L.length<260;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*(o.r??.75),d=e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2,Math.sin(a)),c=new THREE.Color(cols[Math.floor(Math.random()*cols.length)]);
    B.L.push({k:o.leaf?0:1,p:p.clone().addScaledVector(d,r).addScaledVector(up,(o.y??.2)+Math.random()*(o.dy??.3)),v:d.clone().multiplyScalar((o.out??1)*(.4+Math.random())).addScaledVector(up,(o.up??2.4)*(.6+.7*Math.random())),up,c,s:(o.s??.05)*(.7+.7*Math.random()),t:-(o.wait||0)-Math.random()*(o.spread??.12),T:(o.T??.9)*(.8+.5*Math.random()),puff:!!o.puff,gr:o.g??7,sp:(Math.random()-.5)*14,ax:new V3().randomDirection(),a:Math.random()*6});}
  B.n=B.L.length;}
const _cbM=new THREE.Matrix4(),_cbQ=new THREE.Quaternion(),_cbS=new V3();
function cropBitsTick(dt){const B=CRP.bits,n=[0,0];B.L=B.L.filter(b=>(b.t+=dt)<b.T);for(const b of B.L){if(b.t<0)continue;if(b.puff)b.v.multiplyScalar(Math.exp(-4*dt));else{b.v.addScaledVector(b.up,-b.gr*dt);if(!b.k)b.v.multiplyScalar(Math.exp(-2.2*dt));}b.p.addScaledVector(b.v,dt);b.a+=b.sp*dt;const u=b.t/b.T,s=b.s*(b.puff?Math.sin(Math.min(1,u*1.05+.12)*3.1)*1.3:u>.75?(1-u)*4:1),m=B.ms[b.k];if(n[b.k]>=140)continue;
    _cbM.compose(b.p,_cbQ.setFromAxisAngle(b.ax,b.a),_cbS.setScalar(Math.max(.0001,s)));m.setMatrixAt(n[b.k],_cbM);m.setColorAt(n[b.k],b.c);if(b.k){_cbM.scale(_cbS.setScalar(1+.009/Math.max(.004,s)));B.ms[2].setMatrixAt(n[1],_cbM);}n[b.k]++;}
  B.ms.forEach((m,k)=>{m.count=n[Math.min(k,1)];m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;});B.n=B.L.length;if(!B.n)for(const m of B.ms)scene.remove(m);}
const CROP_BIT={wheat:['#eab63a','#ffe07a','#c98a24'],sunflower:['#ffd52e','#f08a12','#5fa53a'],carrot:['#4f9a33','#8fbf55','#79bd45'],corn:['#74b53c','#c3da7e','#ffce2b'],pumpkin:['#5d9a3c','#3d8a36','#a3c75a'],potato:['#4f9436','#a2c452','#e8c088'],strawberry:['#3a8f38','#6fbb45','#f0303c'],tomato:['#3d8c35','#76b545','#ee3a28'],pepper:['#2f8536','#62ae40','#f03a28'],lettuce:['#5cab36','#a9d65a','#dff0a4'],onion:['#7fc25e','#d9c04f','#c8669a'],
  apple:['#4f9a33','#74b840','#3a8a34'],banana:['#4d9f38','#8cc84a','#ffe04a'],cocoa:['#2c6e33','#7cb845','#d9804a']};
/* pulled up: a rustle, a pop, a thud in the soil, and it lands in your pocket (recorded sounds) */
function cropSound(id){const tree=!!CROP_DEF[id].tree;const rt=tree?.9:{wheat:1.35,carrot:1.15,sunflower:1,corn:.95,pumpkin:.75,potato:.9,strawberry:1.35,tomato:1.05,pepper:1.1,lettuce:1.2,onion:1.15}[id]||1;
  sample('foley-fabric-slide',{rate:1.7*rt,g:.5,dur:.35});sample('pop-large-out',{at:.13,rate:1.15*rt,g:.42});sample('impact-light-soft',{at:.16,rate:1.1,g:.35});if(id==='pumpkin'||id==='potato'||tree)sample('impact-medium-soft',{at:tree?.55:.18,rate:1.4,g:.35});for(let i=0;i<4;i++)sample('pop-large-bubble',{at:(tree?1.0:.78)+i*.055,rate:1.5+i*.16,g:.22});sample('whoosh-fast-soft',{at:.55,rate:1.3,g:.22});}
/* the bed at key has just been harvested (before its clock starts again): mine = by hand. True if it made its own sounds */
function cropHarvest(key,mine){const o=objs.items.get(key),A=o&&o.userData.crop;if(!A||!CRP||A.m.geometry===CRP.none)return false;const C=CRP,D=CROP_DEF[A.id];delete A.rec.yt;o.updateWorldMatrix(true,true);const p=o.getWorldPosition(new V3()),up=new V3(0,1,0).transformDirection(o.matrixWorld),d=p.distanceTo(camera.position);
  if(!mine&&(d>14||flight||C.fx.filter(F=>F.g.visible).length>=3))return false;
  let F=C.fx.find(F=>!F.g.visible);if(!F){const U={uHv:{value:0},uAp:{value:0},uTo:{value:new V3()}},M=C.mats(CROP_FX,U,'fx'),g=new THREE.Group(),a=new THREE.Mesh(C.none,M.toon),k=new THREE.Mesh(C.none,M.ink);a.customDepthMaterial=M.depth;k.userData.ink=1;for(const m of[a,k]){m.frustumCulled=false;m.raycast=()=>{};g.add(m);}g.matrixAutoUpdate=false;F={g,a,k,U};C.fx.push(F);}
  const q=mine||d<7?0:1,key2=A.id+'|'+A.v+'|'+q;C.hv=C.hv||new Map();let G=C.hv.get(key2);
  if(!G){let L;if(D.tree){const P=cropPart(A.id,'one_0_'+q);L=[];if(P)D.fall.forEach(([x,y,z,turn],i)=>L.push([P,{x,y,z,turn,kind:1,seed:cropHash(i,5),fruit:1}]));}
    else L=cropList(A.id,3,A.v,q).map(([P,s])=>[P,{...s,root:1}]);if(!L.length)return false;G=cropMerge(L,1);C.hv.set(key2,G);}
  F.a.geometry=F.k.geometry=G;F.g.matrix.copy(A.m.matrixWorld);/* without the numbers hidden in its scale */{const x=new V3(),y=new V3(),z=new V3();F.g.matrix.extractBasis(x,y,z);x.normalize();y.normalize();z.normalize();const pp=new V3().setFromMatrixPosition(F.g.matrix);F.g.matrix.makeBasis(x,y,z).setPosition(pp);}F.g.matrixWorldNeedsUpdate=true;F.inv=F.g.matrix.clone().invert();F.me=mine&&!!fp;F.t=0;F.U.uHv.value=0;F.U.uAp.value=D.tree?1:0;F.U.uTo.value.set(0,D.tree?.4:1.5,0);F.g.visible=true;scene.add(F.g);
  A.pop=C.uT.value-.26;A.nx=0;A.k=null;
  const y=D.tree?(A.id==='cocoa'?1.4:1.7):.3,big=mine?1:.55;cropBits(p,up,Math.round(26*big),CROP_BIT[A.id],{leaf:1,y,dy:D.tree?.7:.5,s:D.tree?.075:.06,up:D.tree?.6:2.6,out:1.1,wait:.12,T:1.25,g:D.tree?3:6,r:D.tree?.9:.75});
  if(!D.tree){cropBits(p,up,Math.round(18*big),['#6e4529','#4a2d1b','#8a5a36'],{y:.15,dy:.08,s:.032,up:2.7,out:1,wait:.13,T:.75});cropBits(p,up,Math.round(20*big),['#f1e3cd','#e6d2b4','#f7eee0'],{puff:1,y:.14,dy:.08,s:.085,up:.75,out:2.3,wait:.14,T:.55,r:.7});}
  if(!mine)return false;cropSound(A.id);return true;}
/* the models, then the build menu's pictures again */
for(const n of['soil',...Object.keys(CROP_DEF)])loadModel('crop_'+n,'crop_'+n+'.json',sc=>{sc.updateMatrixWorld(true);setTimeout(()=>{const id=n;if(CRP)for(const A of CRP.wait)if(MODEL.crop_soil&&MODEL['crop_'+A.id]){CRP.wait.delete(A);A.nx=0;cropTurn(A,0,1);}if(id==='soil')return;try{iconFor(ITEM_BY[id]);renderTray();}catch(e){}},0);});
