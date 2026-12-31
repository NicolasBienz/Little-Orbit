/* ---------- the map, drawn (13zy-map-0-draw; what lies on it: 13zy-map-1-marks) ----------
   The user's wish (29 Dec): "the map looks ugly in the minimap". It was a second picture of the world, 132 pixels wide. Now it's a drawing, kept and only moved and turned:
   MMAP.draw(kind, {x, y, w, h (its place on the page), sz (metres to each side), P (over which spot), up})   kind 'corner' | 'big' | 'inv'. Asked every frame by renderMap (08) and invMapFrame (12), which set mapCam.
   Each kind has a SHEET: a square picture of the ground round an anchor A, conformal (stereographic: seen from the far side of the ball), so circles stay circles and it reaches past the horizon.
   The sheet is made a piece a frame (job): 1 what stands there is looked for (walk: every mesh of the scene that's big enough, still and solid) · 2 the ground, with the planet's own material, evenly lit
   · 3 the things, flat colours and their height (flat(): one small shader for all of them, colours from material, texture (blurred), vertex colours or the kits' aC) · 4 a brush (Kuwahara: flat patches, small stuff
   gone, edges kept) · 5 ink: a line where the height jumps, a thinner one where colours meet, the shore from the lakes' own formula (waterD, 03), painted paths' edges, a flat shadow · 6 walls as strong lines (plan()).
   A new sheet is begun when you've gone a third of its margin, when something was built (sig) and every few seconds; the old one stays until it's ready. In between a frame costs two small draws.
   Lines are LW pixels on the page whatever the zoom: a sheet belongs to one zoom and is made anew for another (while the car's zoom glides the old one is stretched).
   To leave something off the map: userData.nomap=1. MMAP.pal[world] = the colours of its water, ink and sky. */
var MMAP={on:true,sh:{},job:null,pal:{},stat:{n:0}};
{
const V=()=>new THREE.Vector3(),X=V(),Y=V(),v1=V(),v2=V(),m4=new THREE.Matrix4(),LW=1.55,NOW=()=>performance.now();
const COL=h=>new THREE.Color(h),v3=c=>new THREE.Vector3(c.r,c.g,c.b);
/* water, its light band, ink, sky, stars or not, how much the ground's colours are lifted (sat, light), k: how strongly colour edges are inked */
const PAL=(o={})=>({wa:COL(o.wa||'#4fb0d8'),wd:COL(o.wd||'#2f86bd'),wl:COL(o.wl||'#a9e2ee'),ink:COL(o.ink||'#22160f'),sky:COL(o.sky||'#1b2550'),sat:o.sat??1.18,li:o.li??1.12,k:o.k??1,sd:COL(o.sd||'#f3dfa6')});
Object.assign(MMAP.pal,{def:PAL(),noir:PAL({wa:'#3a3a3e',wd:'#232326',wl:'#e9e4d6',ink:'#0c0c0e',sky:'#111114',sat:0,li:1.05,sd:'#d8d2c2'}),store:PAL({wa:'#2b7fb0',wd:'#1d5a8c',wl:'#7fe0ec',ink:'#120c1c',sky:'#1c1036',li:1.9,sat:1.1}),sparta:PAL({sky:'#2a1a33'}),mining:PAL({sky:'#2b1c3c',sat:1.12}),
 maze:PAL({sky:'#160e2a'}),bolon:PAL({wa:'#7a4a26',wd:'#4c2a14',wl:'#c99a68',sky:'#2a1c4a',sat:1.1,li:1.05}),mecharis:PAL({wa:'#3c3a4a',wd:'#26242f',wl:'#8a86a0',sky:'#1c1830',li:1.35}),magic:PAL({wa:'#5a4ab8',wd:'#3a2e86',wl:'#b9a8f4',sky:'#120c2c',li:2.2,sat:1.15}),atlantis:PAL({sd:'#f1e2b4'})});
const pal=()=>MMAP.pal[state&&state.visit||'home']||MMAP.pal.def;
/* ================= what stands there ================= */
const SKIP=()=>new Set([planet,water,clouds,fishG,atmo,sunGlow,sunBall,giant,pinG,picks,overlay,fineG,camera,avatar,...cars.map(c=>c.im),...(typeof minis!=='undefined'?[...minis.values()].map(m=>m.g):[]),...(MZF.m?[MZF.m]:[]),...(MZRD.ceil?[MZRD.ceil]:[]),...(ATL.on&&ATL.under?[ATL_TOP,ATL_SNOW,ATLA.puff,ATLA.bub,ATLA.beam,FSH.g,GNT.g,ATLF.g]:[])].filter(Boolean));
const WAS=new WeakMap(),FM=new WeakMap();let WHITE=null;
const FV=`uniform vec3 uA,uX,uY;uniform float uRr,uE,uVc;uniform float uDt;attribute vec3 color,aC,iA;varying vec3 vC;varying vec2 vU;varying float vH,vS,vD;uniform mat3 uvT;
/* Atlantis' materials (AM, 13m2) */const vec3 AP[17]=vec3[17](vec3(.72,.64,.50),vec3(.20,.21,.24),vec3(.80,.80,.78),vec3(.24,.48,.38),vec3(.58,.26,.15),vec3(.66,.42,.20),vec3(.95,.62,.18),vec3(.12,.85,.80),vec3(.32,.20,.11),vec3(.36,.52,.60),vec3(.85,.36,.30),vec3(.24,.16,.11),vec3(.05,.06,.07),vec3(.85,.30,.08),vec3(.14,.40,.08),vec3(.68,.48,.20),vec3(.66,.24,.16));
void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
 p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
 p=modelMatrix*p;n=normalize(mat3(modelMatrix)*n+1e-6);float r=length(p.xyz);vec3 d=p.xyz/r;float k=dot(d,uA);vD=k;vH=r-uRr;vU=(uvT*vec3(uv,1.)).xy;vC=mix(vec3(1.),color,uVc)*mix(aC*aC,vec3(1.),step(.5,uDt));if(uDt>1.5)vC=AP[int(clamp(aC.x*255.+.5,0.,16.))]*(.7+.45*aC.z);
#ifdef USE_INSTANCING_COLOR
 vC*=instanceColor;
#endif
 /* two tones, so that a roof shows its ridge */vec3 l=normalize(uA+uX*.55+uY*.35);vS=dot(n,d)<0.?dot(-n,l):dot(n,l);
 gl_Position=vec4(2.*uRr*vec2(dot(d,uX),dot(d,uY))/max(1.+k,.05)/uE,-clamp((r-uRr)/160.,-.98,.98),1.);}`;
const FF=`uniform vec3 uC,uEm;uniform sampler2D map;uniform float uMp,uAt,uRo;varying vec3 vC;varying vec2 vU;varying float vH,vS,vD;
void main(){if(vD<-.55)discard;vec4 t=texture2D(map,vU,3.5);if(uAt>0.&&t.a<uAt*.6)discard;vec3 c=uC*vC*mix(vec3(1.),t.rgb,uMp)+uEm;c*=mix(mix(.74,.46,uRo),mix(1.06,1.35,uRo),mix(smoothstep(.30,.78,vS),step(.66,vS),uRo));/* uRo: a roof, two clear sides */gl_FragColor=vec4(c,vH);}`;
const U0={uA:{value:V()},uX:{value:V()},uY:{value:V()},uRr:{value:1},uE:{value:1}};
function flat(m,g){const vc=!!(m.vertexColors||g.attributes.color&&m.type==='ShaderMaterial'),dt=g.attributes.aC&&!g.attributes.aM?(g.attributes.iA||g.attributes.iS?4:2):0,/* aC without aM: not a colour but what kind of part it is (plants, Atlantis' stones) */key=(vc?1:0)+dt;let q=FM.get(m);if(!q)FM.set(m,q=[]);if(!q[key]){
  if(!WHITE){WHITE=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);WHITE.needsUpdate=true;}
  const f=q[key]=new THREE.ShaderMaterial({uniforms:{...U0,uC:{value:new THREE.Color(1,1,1)},uEm:{value:new THREE.Color(0)},map:{value:WHITE},uMp:{value:0},uAt:{value:0},uRo:{value:0},uVc:{value:vc?1:0},uDt:{value:dt===2&&!g.attributes.iS?2:dt?1:0},uvT:{value:new THREE.Matrix3()}},vertexShader:FV,fragmentShader:FF,side:THREE.DoubleSide,blending:THREE.NoBlending});
  f.defaultAttributeValues={color:[1,1,1],aC:[1,1,1],iA:[0,0,0],uv:[0,0],uv1:[0,0],normal:[0,1,0]};}
 const f=q[key],U=f.uniforms;if(m.color)U.uC.value.copy(m.color);else if(m.uniforms){const c=m.uniforms.uC||m.uniforms.uCol||m.uniforms.color;if(c&&c.value&&c.value.isColor)U.uC.value.copy(c.value);else if(m.defines&&'MINE_CAVE'in m.defines)U.uC.value.setRGB(.50,.35,.20);else if(!g.attributes.aC)U.uC.value.set(0x8a8078);}
 const rc=/^roof_\w+\|(\d+)/.exec(m.name||'');/* a roof's colour stands in its shader (roofMat): here from its name */if(rc)U.uC.value.set(+rc[1]);U.uRo.value=rc?1:0;
 if(dt)U.uC.value.set(dt===2&&!g.attributes.iS?0xffffff:0x5f9f45);
 if(m.emissive&&!m.emissiveMap)U.uEm.value.copy(m.emissive).multiplyScalar(Math.min(1,(m.emissiveIntensity||0)*.6));const t=rc?null:m.map;if(t&&t.image&&!t.isVideoTexture){U.map.value=t;U.uMp.value=1;t.updateMatrix&&t.matrixAutoUpdate&&t.updateMatrix();U.uvT.value.copy(t.matrix);U.uAt.value=m.alphaTest||0;}else U.uMp.value=U.uAt.value=0;return f;}
const okMat=m=>m&&m.visible!==false&&m.side!==THREE.BackSide&&m.blending!==THREE.AdditiveBlending&&!(m.transparent&&(m.opacity<.72||m.depthWrite===false))&&!m.isMeshDepthMaterial&&!(m.type==='ShaderMaterial'&&m.transparent)&&!(m.userData&&(m.userData.line||m.userData.nomap));
/* every mesh that's worth drawing within reach of the anchor, a few hundred objects at a time */
function*walk(J,out){const S=SKIP(),st=[...scene.children].reverse(),cr=Math.cos(Math.min(3.1,J.th)),min=J.min;let n=0,t=NOW();
 while(st.length){const o=st.pop();if((++n&63)===0&&NOW()-t>1.2){yield;t=NOW();}
  {const u=o.userData;if(u.kind==='items'&&MMAP.symOf&&state.items[u.key]&&MMAP.symOf(state.items[u.key],1))continue;}
  if(S.has(o)||o.isSprite||o.isPoints||o.isLight||o.isCamera||o.userData.nomap||o.userData.tree)continue;if(!o.visible&&!o.userData.hzOff)continue;
  if(o.userData.rf&&o.userData.kind){/* a roof: the flat sheet it has for far away, not every tile */const T=[];o.traverse(m=>{if(m.isMesh&&/^(roof|rfcap)_/.test([].concat(m.material)[0].name)&&m.geometry.attributes.position.count<400)T.push(m);});if(T.length){st.push(...T.filter(m=>m!==o));if(!o.isMesh)continue;}else for(let i=o.children.length;i--;)st.push(o.children[i]);}else for(let i=o.children.length;i--;)st.push(o.children[i]);if(o.isSkinnedMesh){J.mov.push(o);continue;}if(!o.isMesh||o.isLine||!(o.layers.mask&1)||!o.geometry||!o.geometry.attributes.position)continue;
  const g=o.geometry,E=o.matrixWorld.elements;if(g.attributes.iA&&g.attributes.aC&&!ATL.on)continue;/* reeds: only soot at this size */const mats=Array.isArray(o.material)?o.material:null;if(mats?!mats.some(okMat):!okMat(o.material))continue;if(o.isInstancedMesh&&!o.count)continue;
  if(!g.boundingSphere)g.computeBoundingSphere();const b=g.boundingSphere,sc=Math.sqrt(Math.max(E[0]*E[0]+E[1]*E[1]+E[2]*E[2],E[4]*E[4]+E[5]*E[5]+E[6]*E[6],E[8]*E[8]+E[9]*E[9]+E[10]*E[10]));let r=b.radius*sc;
  if(o.isInstancedMesh){const I=o.instanceMatrix.array,k=Math.hypot(I[0],I[1],I[2]),k2=Math.hypot(I[4],I[5],I[6]);if(r*Math.max(k,k2)<min)continue;v1.copy(b.center).applyMatrix4(m4.fromArray(I)).applyMatrix4(o.matrixWorld);if(o.count<40&&v1.length()-r*Math.max(k,k2)>R+7)continue;}
  else{if(r<min||r>R*2.2)continue;v1.copy(b.center).applyMatrix4(o.matrixWorld);const l=v1.length();if(l<R*.4||l-r>R+90)continue;if(l-r>R+7)continue;/* clouds, birds, flying cars */const c=v1.dot(J.A)/l;if(c<cr&&Math.acos(Math.max(-1,Math.min(1,c)))-r/R>J.th)continue;
   /* what moves isn't part of the land */const w=WAS.get(o);if(w){if(Math.abs(w[0]-E[12])+Math.abs(w[1]-E[13])+Math.abs(w[2]-E[14])+Math.abs(w[3]-E[0])+Math.abs(w[4]-E[6])>.02){if(Math.hypot(w[0]-E[12],w[1]-E[13],w[2]-E[14])>.12&&r<2)w[6]=1;w[0]=E[12];w[1]=E[13];w[2]=E[14];w[3]=E[0];w[4]=E[6];w[5]=NOW();if(w[6])J.mov.push(o);continue;}if(w[5]&&NOW()-w[5]<20000){if(w[6])J.mov.push(o);continue;}}else WAS.set(o,[E[12],E[13],E[14],E[0],E[6],0]);}
  out.push(o);}}
const NOMAT=new THREE.MeshBasicMaterial({visible:false});
function proxy(o){const M=Array.isArray(o.material)?o.material.map(m=>okMat(m)?flat(m,o.geometry):NOMAT):flat(o.material,o.geometry);let p;
 if(o.isInstancedMesh){p=new THREE.InstancedMesh(o.geometry,M,1);p.instanceMatrix=o.instanceMatrix;p.instanceColor=o.instanceColor;p.count=o.count;}else p=new THREE.Mesh(o.geometry,M);
 p.frustumCulled=false;p.matrixAutoUpdate=p.matrixWorldAutoUpdate=false;p.matrixWorld.copy(o.matrixWorld);return p;}
/* ================= the walls of your lots: strong lines, gaps where the doors are ================= */
function plan(J){const P=[],q=V();for(const w of Object.values(state.walls||{})){const F=LF.get(w.lot);if(!F||F.c.dot(J.A)<Math.cos(Math.min(3.1,J.th+.2)))continue;const l=w.l||0;
  /* a storey stands on it: it isn't seen from above */const up=l+1,D=w.d||0;if(D<2){const a=state.floors[fk(w.lot,w.i,w.j,up)],b=D?state.floors[fk(w.lot,w.i-1,w.j,up)]:state.floors[fk(w.lot,w.i,w.j-1,up)];if(a&&b)continue;}
  const k=segKey(w),d=state.doors&&state.doors[k],top=LY(w.lot,l)+wallH(w),th=isFence(w)?.55:1,gap=d?Math.min(.36,.95/2/(wallLen(w)*T)):0,m=.5+(d&&d.x?d.x/(wallLen(w)*T):0),n=D===4?4:1;
  const seg=(t0,t1)=>{for(let i=0;i<n;i++){const a=wallP(w,t0+(t1-t0)*i/n),b=wallP(w,t0+(t1-t0)*(i+1)/n);P.push([lp(F,a[0],a[1],top,V()),lp(F,b[0],b[1],top,V()),th]);}};if(d){seg(0,m-gap);seg(m+gap,1);}else seg(0,1);}
 return P;}
const WV=`attribute vec4 aB;attribute float aT;uniform vec3 uA,uX,uY;uniform float uRr,uE,uL;varying float vH;varying vec2 vQ;varying float vLn;varying vec2 vT;
vec2 pr(vec3 p){vec3 d=normalize(p);return 2.*uRr*vec2(dot(d,uX),dot(d,uY))/max(1.+dot(d,uA),.05)/uE;}
void main(){vec2 a=pr(position),b=pr(aB.xyz),t=normalize(b-a+1e-7),n=vec2(-t.y,t.x);float w=uL*aT,e=mod(aB.w,2.)*2.-1.,s=aB.w>1.5?1.:-1.;vLn=length(b-a)/w;vec2 p=mix(a,b,e*.5+.5)+t*e*w+n*s*w;vQ=vec2(e>0.?vLn+1.:-1.,s);vH=length(position)-uRr;vT=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const WF=`uniform sampler2D tK;uniform vec3 uI;varying float vH;varying vec2 vQ,vT;varying float vLn;void main(){float x=clamp(vQ.x,0.,vLn),d=length(vec2(vQ.x-x,vQ.y));if(d>1.)discard;if(texture2D(tK,vT).a-.6>max(vH,0.)+.5)discard;gl_FragColor=vec4(uI,1.);}`;
/* ================= the passes over the whole sheet ================= */
const QV='varying vec2 vT;void main(){vT=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
let Q=null;const quad=()=>{if(Q)return Q;const mk=(fs,U,o={})=>new THREE.ShaderMaterial({uniforms:U,vertexShader:QV,fragmentShader:fs,depthTest:false,depthWrite:false,blending:THREE.NoBlending,...o}),g=new THREE.PlaneGeometry(2,2),m=new THREE.Mesh(g);m.frustumCulled=false;const s=new THREE.Scene();s.add(m);s.matrixWorldAutoUpdate=false;
 return Q={m,s,c:new THREE.OrthographicCamera(-1,1,1,-1,0,1),
  /* ground and things in one: rgb, height (0 the ground, a thing .6 higher than it is) */
  mix:mk(`${WG}uniform sampler2D tG,tM;uniform vec3 mA,mX,mY;uniform float mE,mUn;varying vec2 vT;void main(){vec4 g=texture2D(tG,vT),m=texture2D(tM,vT);m.rgb=min(m.rgb,vec3(2.));vec4 o=vec4(max(g.rgb,vec3(0.)),0.);
   if(m.a>-900.){vec2 p=(vT*2.-1.)*mE;float q=dot(p,p)/(4.*uR*uR);vec3 n=(mA*(1.-q)+(mX*p.x+mY*p.y)/uR)/(1.+q);/* how high it is over the ground there; what lies under the ground or the sea isn't seen */float gh=uSea>.5?-texture(uHt,n).r:uHN>0?hillH(n):0.,r=m.a-gh;bool in_=uHN>0&&inMouth(n);
    if((r>(uHN>0?-1.2:-6.)||in_)&&!(uSea>.5&&mUn<.5&&m.a<-.3))o=vec4(m.rgb,in_?max(m.a,0.)*.0+.6+max(r,0.):max(r,0.)+.6);}gl_FragColor=o;}`,Object.assign({tG:{value:null},tM:{value:null},mUn:{value:0},mE:U0.uE,mA:U0.uA,mX:U0.uX,mY:U0.uY},WU)),
  /* the brush */
  kuw:mk(`uniform sampler2D tB;uniform float uN,uK;varying vec2 vT;void main(){vec2 e=vec2(1./uN)*uK;vec4 bm=vec4(0.);float bv=1e9;for(int q=0;q<4;q++){vec2 s=vec2(q==0||q==3?-1.:1.,q<2?-1.:1.);vec4 m=vec4(0.);vec3 m2=vec3(0.);float h2=0.;
   for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec4 c=texture2D(tB,vT+s*vec2(float(i),float(j))*e);c.rgb=sqrt(c.rgb);m+=c;m2+=c.rgb*c.rgb;float h=min(c.a,6.);h2+=h*h;}
   m/=16.;m2=m2/16.-m.rgb*m.rgb;float mh=min(m.a,6.),v=m2.r+m2.g+m2.b+max(0.,h2/16.-mh*mh)*.10;if(v<bv){bv=v;bm=m;}}gl_FragColor=vec4(bm.rgb*bm.rgb,bm.a);}`,{tB:{value:null},uN:{value:1},uK:{value:1}}),
  /* the ink */
  ink:mk(`${WG}uniform sampler2D tK;uniform float mN,mL,mE,mPx1,mPo,mSat,mLi,mCk,mNo,mUn;uniform highp samplerCube uPm;uniform vec3 mA,mX,mY,mWa,mWd,mWl,mIk,mSd;varying vec2 vT;
   vec3 sq(vec3 c){return sqrt(max(c,vec3(0.)));}
   void main(){vec2 p=(vT*2.-1.)*mE;float q=dot(p,p)/(4.*uR*uR);vec3 n=(mA*(1.-q)+(mX*p.x+mY*p.y)/uR)/(1.+q);vec2 e=vec2(mL/mN);float mp=2.*mE/mN;/* metres a texel */
    vec4 c=texture2D(tK,vT);vec3 s=sq(c.rgb);float dc=0.,lo=0.;bool wet=false;for(int i=0;i<8;i++){float a=float(i)*.7854;vec4 t=texture2D(tK,vT+vec2(cos(a),sin(a))*e*.55);float h=t.a-c.a;if(abs(h)<.3)dc=max(dc,length(sq(t.rgb)-s));vec2 oe=vec2(cos(a),sin(a))*e;/* a jump, not a slope: what it falls on the other side doesn't count */lo=max(lo,texture2D(tK,vT+oe).a-c.a-1.3*max(0.,c.a-texture2D(tK,vT-oe).a));}
    vec3 o=c.rgb;float L=dot(o,vec3(.3,.59,.11));/* flat, lively colours: two or three steps of light */o=mix(vec3(L),o,mSat)*mLi;o=max(o,vec3(0.));
    float l=sqrt(max(dot(o,vec3(.3,.59,.11)),1e-4)),st=.085,f=l/st,k=floor(f)+smoothstep(.42,.58,fract(f));o*=pow((k*st+.012)/l,1.4);/* nothing burns out: bright things keep their hue */{float m=max(o.r,max(o.g,o.b)),t=m<.55?m:.55+.36*(1.-exp((.55-m)/.36));o*=t/max(m,1e-4);}
    if(c.a<.3){float wd=waterD(n)*1.;bool any=uLN>0||uRN>0||uSea>.5&&mUn<.5;if(any){wet=wd<0.;float w=mL*mp*.5,sB=min(.55,mL*mp*2.4),lB=min(.62,mL*mp*2.6),wo=min(1.25,lB*2.1),gp=abs(wd)/max(fwidth(wd),1e-4);
      if(uSea>.5){float D=-wd/4.+.0;vec3 wc=mix(mWa,mWd,step(2.2,D)*.55+step(7.,D)*.45);wc=mix(wc,mWl,step(D,.55));if(wd<0.)o=wc;o=mix(o,mWl*1.1,step(abs(D-1.25),.10)*step(0.,D));}
      else{if(wd<0.){o=mix(mWa,mWd,step(1.7,-wd));o=mix(o,mWl,smoothstep(lB+mp,lB-mp,-wd));/* a wave line that comes and goes */float a=sin(dot(n,vec3(37.,51.,43.))*uR*.055+sin(dot(n,vec3(19.,-27.,31.))*uR*.05)*2.);o=mix(o,mWl,smoothstep(w*.75+mp*.5,w*.75-mp*.5,abs(-wd-wo-.12*a))*step(-.15,a));}
       else o=mix(o,mSd,smoothstep(sB+mp,sB-mp,wd)*(1.-mNo));}
      o=mix(o,mIk,smoothstep(mL*.5+.7,mL*.5-.5,gp));}
     if(mPo>.5){float D=(texture(uPm,n).b*255.-128.)*.01,w=mL*mp*.42;/* trodden in the snow */o=mix(o,vec3(.56,.44,.33),smoothstep(0.,mp,D)*.55*smoothstep(.45,.75,min(o.r,min(o.g,o.b))));o=mix(o,mIk,.85*smoothstep(w+mp*.6,w-mp*.6,abs(D+w*.5)));}
     /* a flat shadow to one side of whatever is high */float sh=0.;for(int i=1;i<4;i++){float r=float(i)*.75;vec2 a=vec2(-.72,.69)*r/(2.*mE);sh=max(sh,step(r*.8+.7,texture2D(tK,vT+a).a));}o*=mix(vec3(1.),vec3(.62,.60,.72),sh);}
    if(mUn>.5)o=o*vec3(.50,.84,1.)+vec3(0.,.02,.05);float ce=smoothstep(.13,.22,dc)*mCk*(wet?0.:1.)*(c.a<.3&&lo<.3?.62:.8),he=smoothstep(.36,.52,lo);o=mix(o,mIk,max(he,ce));gl_FragColor=vec4(o,1.);}`,
   Object.assign({tK:{value:null},mN:{value:1},mL:{value:1},mE:U0.uE,mPx1:{value:1},mPo:{value:0},mSat:{value:1},mLi:{value:1},mCk:{value:1},mNo:{value:0},mUn:{value:0},mA:U0.uA,mX:U0.uX,mY:U0.uY,mWa:{value:V()},mWd:{value:V()},mWl:{value:V()},mIk:{value:V()},mSd:{value:V()}},WU)),
  /* the sheet laid on the ball, seen from above you: every frame. Outside the ball the night with a few drawn stars */
  ball:mk(`uniform sampler2D tS;uniform vec3 uA,uX,uY,uP,uPx,uPy,uIk,uSky,uSun,uNg;uniform float uRr,uE,uZ,uPix,uDay,uClr;varying vec2 vT;
   float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
   void main(){vec2 q=(vT*2.-1.)*uZ;float r=length(q)/uRr,px=uPix/uRr;vec3 c;
    if(r<1.){vec3 d=uPx*q.x/uRr+uPy*q.y/uRr+uP*sqrt(max(0.,1.-r*r));vec2 s=2.*uRr*vec2(dot(d,uX),dot(d,uY))/max(1.+dot(d,uA),.02)/uE*.5+.5;c=texture2D(tS,s,-.35).rgb;/* past the sheet's edge: the planet's own mean colour */vec2 of=abs(s-.5);if(max(of.x,of.y)>.497||dot(d,uA)<-.6)c=textureLod(tS,vec2(.5),7.).rgb;
     float rim=sqrt(max(0.,1.-r*r));c*=mix(1.,.80,step(rim,.42)*step(uRr*.98,uZ));/* a darker edge, like a drawn ball */
     float dy=smoothstep(-.10,.02,dot(d,uSun));c*=mix(uNg,vec3(1.),mix(1.,dy,uDay));if(r>1.-px*1.9)c=uIk;gl_FragColor=vec4(c,1.);return;}
    if(uClr>.5){gl_FragColor=vec4(uIk,smoothstep(1.+px*1.4,1.+px*.4,r));return;}
    c=uSky;vec2 g=(vT-.5)*2.*uZ/uPix/22.,id=floor(g);float h=h1(id);if(h>.74){vec2 f=fract(g)-.5-(vec2(h1(id+3.),h1(id+7.))-.5)*.55;float sz=h>.93?.115:.055;f=abs(f);float st=h>.93?max(f.x*3.2+f.y,f.y*3.2+f.x)*.55+0.*sz:length(f);if(h>.93?min(f.x*3.4+f.y,f.y*3.4+f.x)<.17:st<sz)c=vec3(1.,.93,.70);}
    if(r<1.+px*1.4)c=uIk;gl_FragColor=vec4(c,1.);}`,{tS:{value:null},uA:{value:V()},uX:{value:V()},uY:{value:V()},uP:{value:V()},uPx:{value:V()},uPy:{value:V()},uIk:{value:V()},uSky:{value:V()},uSun:{value:V()},uNg:{value:V()},uRr:{value:1},uE:{value:1},uZ:{value:1},uPix:{value:1},uDay:{value:1},uClr:{value:0}}),
  /* onto the page */
  put:mk(`uniform sampler2D tS;varying vec2 vT;void main(){vec4 c=texture2D(tS,vT);vec3 s=mix(c.rgb*12.92,1.055*pow(max(c.rgb,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c.rgb));gl_FragColor=vec4(s*c.a,c.a);}`,{tS:{value:null}},{transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,toneMapped:false})};};
const fresh=m=>{SMO.seen[m.id&(SMO.seen.length-1)]=0;}/* one mesh for all the passes: 13pc mustn't take the next one's shader for one that was in the picture a moment ago */;const pass=(mat,rt)=>{const q=quad();q.m.material=mat;fresh(q.m);renderer.setRenderTarget(rt);renderer.render(q.s,q.c);};
const RTs=MMAP._RT=new Map();const work=(n,N,t=THREE.HalfFloatType,o={})=>{let r=RTs.get(n);if(!r||r.width!==N){if(r)r.dispose();r=new THREE.WebGLRenderTarget(N,N,{type:t,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:n==='M'||n==='G',...o});RTs.set(n,r);}return r;};
/* the renderer as it was, whatever happens in between */
const guard=f=>{const rt=renderer.getRenderTarget(),ac=renderer.autoClear,ca=renderer.getClearAlpha(),cc=renderer.getClearColor(new THREE.Color()),sn=renderer.shadowMap.needsUpdate,sa=renderer.shadowMap.autoUpdate,se=renderer.shadowMap.enabled;renderer.autoClear=false;renderer.shadowMap.needsUpdate=renderer.shadowMap.autoUpdate=false;try{return f();}finally{renderer.setRenderTarget(rt);renderer.autoClear=ac;renderer.setClearColor(cc,ca);renderer.shadowMap.needsUpdate=sn;renderer.shadowMap.autoUpdate=sa;}};
const setU=J=>{U0.uA.value.copy(J.A);U0.uX.value.copy(J.X);U0.uY.value.copy(J.Y);U0.uRr.value=R;U0.uE.value=J.E;};
/* the ground with the planet's own material: the eye on the far side of the ball, looking through it (mirrored, so its inside counts as the outside) */
const gS=new THREE.Scene(),gM=new THREE.Mesh(),gC=new THREE.PerspectiveCamera();gS.add(gM);gM.frustumCulled=false;gM.matrixAutoUpdate=false;gS.matrixWorldAutoUpdate=false;
function ground(J){const U=planet.material.uniforms||{},L=[],set=(k,f)=>{const u=U[k];if(!u)return;const v=u.value;if(typeof v==='number'){L.push(()=>u.value=v);u.value=f;}else{const c=v.clone();L.push(()=>v.copy(c));f(v);}};
 set('uLight',v=>v.copy(J.A));set('uSunDir',v=>v.copy(J.A));/* day everywhere; Inkwell's lamps and night (13s) */set('uNi',0);set('uIn',0);set('uShOn',0);set('uLmN',0);set('uLotN',0);set('uPx',0);set('uPOk',0);set('uCof',U.uCof?U.uCof.value:0);set('uWx',v=>v.set(1,0,0,v.w));set('uSf',v=>v.w=0);/* no rain puddles */set('uSg',v=>v.w=0);set('uBg',v=>v.w=0);set('uPbD',v=>v.w=0);if(U.uMe&&U.uMe.value.isVector4)set('uMe',v=>v.w=0);
 const t=J.E/(2*R),n=R*.3,f=R*2.6,C=gC;C.position.copy(J.A).multiplyScalar(-R);C.up.copy(J.Y);C.lookAt(0,0,0);C.updateMatrixWorld();/* seen from inside, x runs the other way: mirrored back */C.projectionMatrix.makePerspective(t*n,-t*n,t*n,-t*n,n,f);C.projectionMatrixInverse.copy(C.projectionMatrix).invert();
 if(!planet.visible){for(const g of L)g();renderer.setRenderTarget(J.G);renderer.setClearColor(0x06040a,1);renderer.clear();return;}gM.geometry=planet.geometry;gM.material=planet.material;gM.matrixWorld.copy(planet.matrixWorld);try{renderer.setRenderTarget(J.G);renderer.setClearColor(0x000000,0);renderer.clear();renderer.render(gS,C);}finally{for(const g of L)g();}}
/* ================= one sheet, a piece a frame ================= */
const mS=new THREE.Scene();mS.matrixWorldAutoUpdate=false;
let wM=null;function wallMesh(J,P){if(!P.length)return null;if(!wM){wM=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.ShaderMaterial({uniforms:{...U0,uL:{value:1},tK:{value:null},uI:{value:V()}},vertexShader:WV,fragmentShader:WF,depthTest:false,depthWrite:false,side:THREE.DoubleSide}));wM.frustumCulled=false;wM.matrixAutoUpdate=false;}
 const n=P.length,p=new Float32Array(n*12),b=new Float32Array(n*16),t=new Float32Array(n*4),I=[];P.forEach(([a,c,h],i)=>{for(let k=0;k<4;k++){a.toArray(p,(i*4+k)*3);c.toArray(b,(i*4+k)*4);b[(i*4+k)*4+3]=k;t[i*4+k]=h;}I.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2);});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aB',new THREE.BufferAttribute(b,4));g.setAttribute('aT',new THREE.BufferAttribute(t,1));g.setIndex(I);wM.geometry.dispose();wM.geometry=g;return wM;}
/* a shader that isn't finished never holds the game up: the piece is drawn again in the next frame (smoTry, 13pc) */
function*soon(f){for(const t=NOW();!(MMAP.ms>=1e3)&&NOW()-t<9000;){if(wM)fresh(wM);if(smoTry(()=>guard(f)))return;yield 1;}guard(f);}
/* a pass over the sheet in strips, one a frame (yield 1): the graphics card's work can't be timed from here, so it's cut small */
function*strips(rt,n,f){n=Math.max(1,Math.round(n*(J_N(rt)/600)**2));for(let i=0;i<n;i++){const a=Math.floor(rt.height*i/n),b=Math.floor(rt.height*(i+1)/n);yield*soon(()=>{rt.scissorTest=true;rt.scissor.set(0,a,rt.width,b-a);try{f(i===n-1);}finally{rt.scissorTest=false;}});yield 1;}}
const J_N=rt=>rt.width;
function*make(J){const L=[],D=MMAP.stat;yield*walk(J,L);D.meshes=L.length;yield;
 const N=J.N;J.G=work('G',J.k==='corner'?Math.ceil(Math.max(256,N/2)):N);/* the brush blurs it anyway */J.M=work('M',N);J.B=work('B',N);const K=work('K',N);
 yield*strips(J.G,J.k==='corner'?0:3,()=>{setU(J);ground(J);});guard(()=>{setU(J);renderer.setRenderTarget(J.M);renderer.setClearColor(0x000000,-1e3);renderer.setClearAlpha(-1e3);renderer.clear();});yield;
 for(let i=0;i<L.length;i+=140){if(J.dead)return;yield*soon(()=>{const P=[];for(const o of L.slice(i,i+140))if(o.parent)P.push(proxy(o));mS.children=P;try{setU(J);renderer.setRenderTarget(J.M);renderer.render(mS,quad().c);}finally{mS.children=[];for(const p of P)if(p.isInstancedMesh){p.instanceMatrix=p.instanceColor=null;}}});yield 1;}
 yield*strips(J.B,3,()=>{const q=quad();q.mix.uniforms.tG.value=J.G.texture;q.mix.uniforms.tM.value=J.M.texture;setU(J);q.mix.uniforms.mUn.value=ATL.on&&ATL.under?1:0;pass(q.mix,J.B);});
 yield*strips(K,7,()=>{const q=quad(),U=q.kuw.uniforms;U.tB.value=J.B.texture;U.uN.value=N;U.uK.value=J.br;pass(q.kuw,K);});
 const W=plan(J);PLINE.map(J,W);yield;if(MMAP.syms)MMAP.syms(J);yield;
 const O=J.S.rt[1-J.S.i]&&J.S.rt[1-J.S.i].width===N?J.S.rt[1-J.S.i]:(J.S.rt[1-J.S.i]&&J.S.rt[1-J.S.i].dispose(),J.S.rt[1-J.S.i]=new THREE.WebGLRenderTarget(N,N,{type:THREE.UnsignedByteType,colorSpace:THREE.SRGBColorSpace,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true,depthBuffer:false,anisotropy:4}));
 let wl;yield*strips(O,8,last=>{setU(J);const q=quad(),U=q.ink.uniforms,p=pal(),s=(k,c)=>U[k].value.set(c.r,c.g,c.b);U.tK.value=K.texture;U.mN.value=N;U.mL.value=J.L;U.mPo.value=PATH_U.uPOn.value>.5&&PATH_U.uPm.value?1:0;U.mSat.value=p.sat;U.mLi.value=p.li;U.mCk.value=p.k;U.mNo.value=WU.uNoir.value;U.mUn.value=ATL.on&&ATL.under?1:0;s('mWa',p.wa);s('mWd',p.wd);s('mWl',p.wl);s('mIk',p.ink);s('mSd',p.sd);
  O.texture.generateMipmaps=false;const w=last?(wl===undefined?wl=wallMesh(J,W):wl):null;O.texture.generateMipmaps=last&&!w;if(w){w.material.uniforms.uL.value=J.L/N*(J.k==='corner'?.85:1.05);w.material.uniforms.tK.value=K.texture;w.material.uniforms.uI.value.copy(v3(p.ink));}pass(q.ink,O);if(w){O.texture.generateMipmaps=true;O.scissorTest=false;renderer.setRenderTarget(O);mS.children=[w];renderer.render(mS,q.c);mS.children=[];}});
 J.S.n=J.S.st===state&&J.S.R===R?(J.S.n||1)+1:1;/* the first ones on a planet are made anew soon: its textures are still being baked */Object.assign(J.S,{i:1-J.S.i,A:J.A,X:J.X,Y:J.Y,E:J.E,sz:J.sz,at:NOW(),R,w:J.wd,sig:J.sig,st:state,sym:J.sym,mov:J.mv||[],ok:true});D.n++;}
/* what makes a kept picture wrong: anything built, the land, the season, under water or over it */
const sig=()=>{let s='';try{s=(state.visit||'home'+active)+'|'+R+'|'+ITMV+'|'+(GLB&&GLB.rev?GLB.rev[here()]||0:0)+'|'+(SSN.S?SSN.S.key||'':'')+'|'+(ATL.on&&ATL.under?1:0)+'|'+PATH_U.uPOn.value+(MZRD.on?'d'+(MZRD.F&&MZRD.F.seed||MZRD.st&&1):'')+planet.visible;}catch(e){}return s;};
function plan1(k,o){if(MMAP.job&&(MMAP.job.st!==state||MMAP.job.R!==R))MMAP.job=null;const S=MMAP.sh[k]||(MMAP.sh[k]={rt:[null,null],i:0}),r=Math.min(1,o.sz*1.415/R),th0=Math.asin(r),mv=Math.min(.27,Math.max(2.5,o.sz*(k==='corner'?.36:.10))/R),far=S.ok?S.A.angleTo(o.P):9;
 S.th=th0;const J=MMAP.job,g=S.ok?sig():'',z=S.ok?Math.abs(Math.log(S.sz/o.sz)):9;S.mv=mv;const bad=!S.ok||S.R!==R||S.st!==state||S.w!==Math.round(o.w);if(bad)S.ok=S.ok&&S.R===R&&S.st===state;
 const due=bad||far>S.mv*.45||z>.09||g!==S.sig&&NOW()-S.at>700||NOW()-S.at>(S.n<3?900*S.n:k==='corner'?6000:15000);if(!due||J&&J.k===k&&J.sz===o.sz||J&&J.k===k&&!J.old&&z<1)return S;
 if(J){if(J.k===k||J.pr>=(k==='corner'?1:2))return S;J.dead=1;}
 const th=Math.min(2.2,th0+mv),E=2*R*Math.tan(th/2),ppm=o.w/2/o.sz,cs=ppm*2;let N=Math.ceil(2*E*cs/32)*32;N=Math.max(256,Math.min(k==='corner'?1024:GFX.q==='low'?1024:1536,N));const A=o.P.clone().normalize(),b=basisAt(A),kk=N/(2*E)/ppm;
 const j={k,S,A,X:b[0].clone(),Y:V().crossVectors(A,b[0]).normalize(),th,E,N,sz:o.sz,wd:Math.round(o.w),L:LW*kk*1.0,br:Math.max(.75,.55*kk),min:Math.max(.42,2.6/ppm),pr:k==='corner'?1:2,sig:sig(),st:state,R,mov:[]};/* X, Y, A right-handed */if(j.X.clone().cross(j.Y).dot(A)<0)j.Y.negate();j.it=make(j);MMAP.job=j;return S;}
function step(ms){const J=MMAP.job;if(!J)return;const t=NOW();try{do{const q=J.dead?{done:1}:J.it.next();if(q.done){if(MMAP.job===J)MMAP.job=null;return;}if(q.value===1&&ms<1e3)return;}while(NOW()-t<ms);}catch(e){MMAP.job=null;if(!MMAP.err){MMAP.err=1;console.error('map',e);}}}
MMAP.busy=()=>!!MMAP.job;
/* ================= every frame ================= */
MMAP.draw=function(k,o){if(k==='inv')ASK.inv=o.w;let S=plan1(k,o);if(k==='corner')idle();if(!S.ok)for(const q of['big','inv','corner']){const Z=MMAP.sh[q];/* not ready yet: another map's sheet for the moment */if(Z&&Z.ok&&Z.st===state&&Z.R===R){S=Z;break;}}const rush=k!=='corner'&&!MMAP.sh[k].ok?4:1;for(let i=0;i<rush;i++)step(MMAP.ms||(k==='corner'?.6:2.5));const q=quad(),pr=renderer.getPixelRatio(),W=Math.round(o.w*pr*2),B=k==='corner'?MAPRT:MMAP['b'+k]||(MMAP['b'+k]={});
 if(!B.rt||B.rt.width!==W){if(B.rt)B.rt.dispose();B.rt=new THREE.WebGLRenderTarget(W,W,{type:THREE.UnsignedByteType,colorSpace:THREE.SRGBColorSpace,depthBuffer:false});}
 X.crossVectors(o.up,o.P).normalize();Y.crossVectors(o.P,X).normalize();const p=pal();
 const ow=SMO.own;SMO.own=1;try{guard(()=>{const U=q.ball.uniforms,c=(k,c)=>U[k].value.set(c.r,c.g,c.b);renderer.setRenderTarget(B.rt);renderer.setClearColor(p.sky,1);renderer.clear();
  if(S.ok){U.tS.value=S.rt[S.i].texture;U.uA.value.copy(S.A);U.uX.value.copy(S.X);U.uY.value.copy(S.Y);U.uE.value=S.E;}else U.tS.value=null;U.uP.value.copy(o.P).normalize();U.uPx.value.copy(X);U.uPy.value.copy(Y);c('uIk',p.ink);c('uSky',p.sky);U.uSun.value.copy(sunDir);U.uNg.value.set(...(WU.uNoir.value>.5?[.68,.68,.68]:[.60,.66,.94]));U.uRr.value=R;U.uZ.value=o.sz;U.uPix.value=2*o.sz/o.w;U.uDay.value=.75;U.uClr.value=k==='inv'?1:0;if(k==='inv'){renderer.setClearColor(0x000000,0);renderer.clear();}
  if(S.ok)pass(q.ball,B.rt);if(MMAP.marks)MMAP.marks(k,o,B.rt,X,Y,S,q);
  if(MZ.on){mzFogShow(true);const a=MZF.m&&MZF.m.visible;if(a){renderer.setRenderTarget(B.rt);renderer.render(MZF.m,mapCam);}if(MZRN.signs&&MZRN.signs.visible){renderer.setRenderTarget(B.rt);renderer.render(MZRN.signs,mapCam);}mzFogShow(false);}
  renderer.setRenderTarget(null);const x=o.x,y=innerHeight-o.y-o.h;renderer.setScissorTest(true);renderer.setScissor(x,y,o.w,o.h);renderer.setViewport(x,y,o.w,o.h);q.put.uniforms.tS.value=B.rt.texture;pass(q.put,null);renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);});}finally{SMO.own=ow;}};
/* a rehearsal behind the title (titleJob, 13pa): every shader of the map is asked for once, as it's drawn later (smoDry, 13pc) */
MMAP.prep=()=>{const q=quad(),t=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType}),b=new THREE.BoxGeometry(1,1,1),m=new THREE.MeshBasicMaterial(),im=c=>{const i=new THREE.InstancedMesh(b,flat(m,b),1);if(c)i.setColorAt(0,new THREE.Color());return i;},L=[new THREE.Mesh(b,flat(m,b)),im(0),im(1)];for(const o of L)o.frustumCulled=false;
 try{guard(()=>{for(const k of['mix','kuw','ink','ball'])pass(q[k],t);renderer.setRenderTarget(t);mS.children=[...L,wallMesh({},[[V(),V(),1]])];renderer.render(mS,q.c);if(MMAP.markPrep)MMAP.markPrep(t);
  ground({A:V().set(0,1,0),X:V().set(1,0,0),Y:V().set(0,0,1),E:R,G:t});renderer.setScissorTest(true);renderer.setScissor(0,0,1,1);pass(q.put,null);renderer.setScissorTest(false);});}finally{mS.children=[];t.dispose();}};
/* the big map's and the inventory's sheet are made at a quiet moment before they're opened (and again once you've walked far), so opening shows them at once */
const ASK={big:null,inv:null};let wt=0;
const idle=()=>{const S=MMAP.sh.corner,t=NOW();if(MMAP.job||mapBig||!S||!S.ok||S.n<3||t-S.at<1500||t<wt)return;wt=t+1000;for(const k of['big','inv']){const Z=MMAP.sh[k],P=fp.p;if(Z&&Z.ok&&Z.st===state&&Z.A.angleTo(P)<.5)continue;let sz,w;if(k==='big'){w=Math.min(innerHeight,innerWidth)*.8-8;sz=invMapSize.own&&invMapSize.own()||Math.min(R*1.08,80);}else{w=ASK.inv||170;sz=invMapSize();}plan1(k,{w,sz,P});if(MMAP.job)return;}};
MMAP.idle=idle;MMAP.warm=()=>{wt=0;};
}
