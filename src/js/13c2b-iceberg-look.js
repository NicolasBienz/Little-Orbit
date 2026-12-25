/* ---------- the iceberg, what you see (13c2 says what it is) ----------
   bergBuild makes everything on the first visit; bergShow(dt,t) moves it. BGV: the parts. The body turns about the line to the side (x); the deck hangs under it, upside down.
   One set of cartoon materials: BGM.ice (cracks that spread and glow with the drilling: uCr how far, uCg how bright), BGM.floor (the dance floor, everything on the beat: uBt), BGM.beam,
   BGM.wave (foam round it, the big rings when it turns), BGM.drop (spray, chips, snow: bergBurst). The beat comes from the clock (bergBeat), so everyone dances to the same one. ---------- */
for(const n of['iceberg','bergdeck'])loadModel(n,n+'.json',sc=>{sc.updateMatrixWorld(true);sc.traverse(o=>{if(!o.isMesh)return;o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();const p=o.userData.pivot;if(p)o.geometry.translate(-p[0],-p[1],-p[2]);});});
var BGV=null,BGM=null,BG_T={value:0};
const BG_VOR=`float bgV(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(float(x),float(y),float(z)),q=i+g;vec3 h=fract(sin(vec3(dot(q,vec3(127.1,311.7,74.7)),dot(q,vec3(269.5,183.3,246.1)),dot(q,vec3(113.5,271.9,124.6))))*43758.5453);float d=length(g+h-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
 float bgN(vec3 p){return .5+.25*(sin(p.x*1.1+1.7*sin(p.z*.7+1.))+sin(p.z*1.3+1.3*sin(p.y*.9+p.x*.6)));}`;
function bergMats(){if(BGM)return BGM;const gr=new THREE.DataTexture(new Uint8Array([118,118,118,255,178,178,178,255,226,226,226,255,255,255,255,255]),4,1);gr.needsUpdate=true;
  const U={uCr:{value:0},uCg:{value:0},uNi:{value:0},uPty:{value:0}};
  const ice=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gr});ice.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{uT:BG_T});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vO;uniform float uCr,uCg,uNi,uT,uPty;${BG_VOR}`)
     .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      /* the city's light is pink: keep the ice cold */diffuseColor.rgb*=vec3(.55,.92,1.16);
      {vec3 V=normalize(vViewPosition);float fr=pow(1.-abs(dot(normalize(vNormal),V)),2.6);
       /* the city's neon along its edges and a faint cold light from inside, after dark */
       totalEmissiveRadiance+=(mix(vec3(.10,.55,.75),vec3(.60,.12,.55),smoothstep(-4.,4.,vO.x+vO.z*.4))*fr*.26+diffuseColor.rgb*vec3(.10,.16,.22)*.9)*uNi;
       if(uCr>.002){float far=1.-smoothstep(12.,60.,length(vViewPosition)),n=bgN(vO*.8)*.8+.1,on=smoothstep(n-.02,n+.16,uCr*1.12);if(on>0.){float w=(.015+.050*uCr)*on,e=bgV(vO*.62+.35*sin(vO.yzx*1.7)),c=smoothstep(w+.012,w*.45,e);float e2=on>.5?bgV(vO*1.9+3.):9.;c=max(c,smoothstep(w*.9,w*.3,e2)*smoothstep(.5,1.,on)*.8*far);
        float hl=smoothstep(w+.09,w,e)*(1.-c);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.16,.30),c);diffuseColor.rgb+=hl*.10*on;totalEmissiveRadiance+=vec3(.10,.85,1.)*c*(.25+uCg*(.85+.45*sin(uT*9.+vO.x*2.)))*(.35+.65*uCr);}}
      }`);};
  ice.customProgramCacheKey=()=>'bergice';
  const add={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false};
  const FU={uBt:{value:0},uOn:{value:0},uB:{value:1},uT:BG_T};
  /* the dance floor: 11 x 11 tiles of glass with a lamp under each. A new pattern every 8 beats */
  const floor=new THREE.ShaderMaterial({uniforms:FU,vertexShader:'varying vec2 vQ;varying vec3 vV;void main(){vQ=position.xz;vec4 v=modelViewMatrix*vec4(position,1.);vV=v.xyz;gl_Position=projectionMatrix*v;}',
   fragmentShader:`uniform float uBt,uOn,uB,uT;varying vec2 vQ;varying vec3 vV;float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    vec3 pal(float k){k=fract(k)*6.;vec3 a=vec3(1.,.12,.55),b=vec3(.05,.85,1.),c=vec3(1.,.72,.08),d=vec3(.50,.20,1.),e=vec3(.15,1.,.45),f=vec3(1.,.30,.12);return k<1.?a:k<2.?b:k<3.?c:k<4.?d:k<5.?e:f;}
    float pat(float n,vec2 i,float b,out float hue){float s=floor(b),f=fract(b),r=length(i);hue=h1(i+floor(s/2.)*7.);
     if(n<1.){hue=mod(i.x+i.y+s,2.)<.5?.02+floor(s/4.)*.1667:.19+floor(s/4.)*.1667;return .35+.65*pow(1.-f,1.6)*1.;}
     if(n<2.){float w=r-f*8.-0.;hue=floor(r*.7-s)*.1667+.05;return .22+.95*smoothstep(1.5,0.,abs(w));}
     if(n<3.){return h1(i+s*3.1)<.42?1.-.5*f:.12;}
     if(n<4.){float w=mod(i.x+i.y-b*2.,6.);hue=floor((i.x+i.y-floor(b*2.))/6.)*.1667+.05;return .18+.9*smoothstep(3.,0.,w);}
     if(n<5.){float hgt=2.+7.*h1(vec2(i.x,s))*(1.-.6*f);hue=(i.y+5.)/11.*.8;return(5.-i.y)<hgt?1.:.10;}
     float a=atan(i.y,i.x)/6.2832+b*.125;hue=floor(fract(a)*6.)/6.+.05;return .30+.7*pow(1.-f,1.3);}
    void main(){vec2 q=vQ/1.0,i=floor(q+.5),f=q-i;float fw=max(fwidth(q.x),fwidth(q.y));float ed=max(abs(f.x),abs(f.y)),line=smoothstep(.455-fw,.475,ed);float n=mod(floor(uBt/8.),6.),hu;float k=pat(n,i,uBt,hu);
     float on=smoothstep(0.,.12,uOn*1.35-length(i)*.05-h1(i)*.18);vec3 c=pal(hu+.01);
     float gl=1.-.45*dot(f,f)*3.,rim=smoothstep(.36,.45,ed)*.35;vec3 col=c*c*(k*k*1.9+.05)*gl+c*k*rim*.6;col*=on*uB;
     /* the glass over them: a soft shine, screws of light; the ball's dots wandering across */
     vec2 g=vec2(atan(q.y,q.x)+uT*.35,atan(length(q),3.55));vec2 dc=vec2(g.x*18./6.2832*max(1.,floor(g.y*4.)),g.y*9.),di=floor(dc),df=fract(dc)-.5;float dt=smoothstep(.20,.05,length(df*vec2(1.,1.)))*step(.45,h1(di))*on;col+=vec3(1.,.97,.9)*dt*.85;
     float fr=pow(1.-max(0.,-normalize(vV).z*.0+abs(normalize(vV).y)),4.);col+=vec3(.12,.10,.2)*fr*.5+vec3(.020,.018,.035);col=mix(col,vec3(.012,.010,.02),line);gl_FragColor=vec4(col,1.);}`});
  const beam=c=>new THREE.ShaderMaterial({...add,side:THREE.DoubleSide,uniforms:{uC:{value:new THREE.Color(c)},uK:{value:0},uT:BG_T},vertexShader:'varying float vL;varying vec3 vN,vV,vP;void main(){vL=-position.y/9.;vN=normalize(normalMatrix*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vec4 v=viewMatrix*w;vV=normalize(-v.xyz);gl_Position=projectionMatrix*v;}',
   fragmentShader:'uniform vec3 uC;uniform float uK,uT;varying float vL;varying vec3 vN,vV,vP;void main(){float e=pow(abs(dot(normalize(vN),normalize(vV))),1.7),s=.72+.28*sin(vP.x*1.7+uT*.8+sin(vP.z*1.3+uT*.5)*2.)*sin(vP.y*1.9-uT*.6);float a=e*pow(max(0.,1.-vL),1.35)*s*uK;gl_FragColor=vec4(uC*a,1.);}'});
  /* foam round the ice, and the rings and swell of the turn (uW: seconds since it hit the water, <0 none) */
  const wave=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:BG_T,uW:{value:-1},uW2:{value:-1},uL:{value:1},uPty:U.uPty},vertexShader:`uniform float uW,uW2,uT;varying float vR,vA,vH;varying vec3 vV;
    float wv(float r,float t){if(t<0.)return 0.;float s=r-9.-t*6.2;return(cos(s*1.15)*exp(-s*s*.055)*1.05+.35*sin(r*2.1-t*7.)*exp(-t*.9))*exp(-t*.42)*smoothstep(27.5,22.,r)*smoothstep(0.,.35,t);}
    void main(){vR=length(position.xz);vA=atan(position.x,position.z);vH=wv(vR,uW)+wv(vR,uW2)*.8;vec3 p=position;p.y+=vH*.85;vec4 v=modelViewMatrix*vec4(p,1.);vV=v.xyz;gl_Position=projectionMatrix*v;}`,
   fragmentShader:`uniform float uT,uW,uW2,uL,uPty;varying float vR,vA,vH;varying vec3 vV;float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 q=vec2(sin(vA),cos(vA))*vR;float n=nz(q*1.7+uT*.25),n2=nz(q*4.3-uT*.4);float rag=9.75+.55*nz(vec2(vA*7.,1.))+.25*n;
     float f=smoothstep(rag+.42,rag+.10,vR)*.95;float lap=fract(uT*.13),rr=rag+.45+lap*2.2;f=max(f,smoothstep(.13,.02,abs(vR-rr+.25*(n2-.5)))*(1.-lap)*.7*step(.35,n));
     float t=max(uW,uW2>=0.?uW2:-1.);float big=t>=0.?exp(-t*.45):0.;f=max(f,smoothstep(.18,.62,vH*1.2*n2+vH*.25)*1.);f=max(f,big*smoothstep(.45,.8,n*.6+n2*.4)*smoothstep(20.,9.,vR));
     float w=clamp(abs(vH)*1.3,0.,.8);vec3 c=mix(vec3(.05,.34,.50)+vH*.12,vec3(.93,.98,1.),clamp(f,0.,1.));float a=max(clamp(f,0.,1.)*.92,w);if(a<.01)discard;gl_FragColor=vec4(c*(.16+.84*uL),a);}`});
  /* blobs that fly: water, ice chips, snow (one instanced ball or chip each; where, how fast and when: attributes) */
  const drop=new THREE.ShaderMaterial({uniforms:{uT:BG_T,uL:{value:1},uS:{value:new V3(0,1,0)}},transparent:false,vertexShader:`attribute vec4 iP,iV;attribute vec3 iC;uniform float uT;varying vec3 vN,vC,vV;void main(){float a=uT-iP.w;vec3 u=normalize(iP.xyz),c=iP.xyz+iV.xyz*a-u*7.*a*a;float life=3.2,s=a<0.||a>life?0.:iV.w*smoothstep(0.,.10,a)*(1.-smoothstep(life*.55,life,a));if(dot(c,u)<length(iP.xyz)-1.6)s=0.;vec3 vel=iV.xyz-u*14.*a;float sp=length(vel);vec3 d=vel/max(sp,.01);vec3 p=position;float al=dot(p,d);p+=d*al*min(.9,sp*.055);
     float r=a*(3.+iV.w*9.);p=vec3(p.x*cos(r)-p.z*sin(r),p.y,p.x*sin(r)+p.z*cos(r));vec4 v=viewMatrix*vec4(c+p*s,1.);vN=normalize(normal);vC=iC;vV=normalize(cameraPosition-c);gl_Position=projectionMatrix*v;}`,
   fragmentShader:'uniform float uL;uniform vec3 uS;varying vec3 vN,vC,vV;void main(){float l=dot(normalize(vN),normalize(uS)),e=dot(normalize(vN),normalize(vV));vec3 c=vC*(l>.15?1.:.74);c=mix(vec3(.03,.10,.20),c,smoothstep(.20,.36,e));gl_FragColor=vec4(c*(.22+.78*uL),1.);}'});
  return BGM={ice,U,floor,FU,beam,wave,drop,add};}
/* ---- building with coloured blocks that follow the ground's curve: K.box(x,z,y,[w,h,d],colour,turn) in metres from the middle, z toward the pier ---- */
function bergKit(F){const L=[],GL=[],m=new THREE.Matrix4(),X=new V3(),Y=new V3(),Z=new V3();
  const K={at(x,z,y,ry=0,out){const r=Math.hypot(x,z),k=r/R;Y.copy(F.c).multiplyScalar(Math.cos(k));if(r>1e-6)Y.addScaledVector(F.ex,x/r*Math.sin(k)).addScaledVector(F.ez,z/r*Math.sin(k));Y.normalize();Z.copy(F.ez).addScaledVector(Y,-F.ez.dot(Y)).normalize();if(ry)Z.applyAxisAngle(Y,ry);X.crossVectors(Y,Z);return(out||new THREE.Matrix4()).makeBasis(X,Y,Z).setPosition(Y.x*(R+y),Y.y*(R+y),Y.z*(R+y));},
   put(g,c,M,glow){g=g.index?g.toNonIndexed():g;for(const n of Object.keys(g.attributes))if(n!=='position'&&n!=='normal')g.deleteAttribute(n);g.applyMatrix4(M);const C=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([C.r,C.g,C.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));(glow?GL:L).push(g);},
   box(x,z,y,[w,h,d],c,ry=0,glow,rx=0){K.at(x,z,y,ry,m);if(rx)m.multiply(new THREE.Matrix4().makeRotationX(rx));K.put(new THREE.BoxGeometry(w,h,d),c,m,glow);},
   cyl(x,z,y,[r1,r2,h],c,glow,n=12){K.at(x,z,y,0,m);K.put(new THREE.CylinderGeometry(r1,r2,h,n),c,m,glow);},
   ball(x,z,y,r,c,glow,sy=1){K.at(x,z,y,0,m);K.put(new THREE.SphereGeometry(r,14,10).scale(1,sy,1),c,m,glow);},
   ring(x,z,y,r,t,c,ry=0,glow){K.at(x,z,y,ry,m);K.put(new THREE.TorusGeometry(r,t,8,20),c,m,glow);},
   done(g){const M=machMats(),o=new THREE.Mesh(mergeGeometries(L),M.toon);o.castShadow=o.receiveShadow=true;g.add(o);const ig=new THREE.BufferGeometry();ig.setAttribute('position',o.geometry.attributes.position);smoothSeamNormals(ig);const k=new THREE.Mesh(ig,M.ink);k.userData.ink=1;k.raycast=()=>{};g.add(k);if(GL.length){const q=new THREE.Mesh(mergeGeometries(GL),M.glow.clone());q.userData.noShadow=1;g.add(q);K.glow=q.material;}for(const x of[...L,...GL])x.dispose();return o;}};return K;}
function*bergQuay(F,g){const K=bergKit(F),ST=0x8f95a8,SD=0x6b7086,DK=0x2b2838,WD=0xb07a45,WL=0xc9935a,WX=0x7a4f2c,PK=0xff3fa4,CY=0x24e0f0,YL=0xffc933,WH=0xf7f4ec,RD=0xe2483a,N=96,L=BG_LAKE;BERG.posts=[];
  /* the kerb: stones two and two different, a wall down into the water, a neon line under its lip */
  for(let i=0;i<N;i++){if(i%16===15)yield;const a=(i+.5)/N*Math.PI*2,s=Math.sin(a),c=Math.cos(a),w=2*Math.PI/N;K.box(s*(L+.55),c*(L+.55),.02,[(L+1.2)*w*.985,.30,1.36],i%2?ST:0x9ba1b4,a);K.box(s*(L+.02),c*(L+.02),-.75,[L*w*.99,1.5,.30],i%2?SD:0x747a90,a);K.box(s*(L-.16),c*(L-.16),-.10,[L*w*1.0,.07,.06],i%24<12?PK:CY,a,1);
    if(i%8===4)K.box(s*(L+.55),c*(L+.55),.19,[.5,.05,1.0],YL,a);}
  /* railings: posts, two rails, a neon tube along the top; lifebelts on some */
  const n=12;for(let i=1;i<n;i++){yield;const m=i/n*Math.PI*2,h=.34*Math.PI*2/n,q=6;for(let j=0;j<q;j++){const a=m-h+(j+.5)/q*2*h,s=Math.sin(a),c=Math.cos(a),w=2*h/q*(L+.42);for(const y of[.52,.80])K.box(s*(L+.42),c*(L+.42),y,[w*1.02,.05,.05],DK,a);K.box(s*(L+.42),c*(L+.42),1.12,[w*1.02,.09,.12],DK,a);K.box(s*(L+.42),c*(L+.42),1.185,[w*1.02,.045,.06],i%2?CY:PK,a,1);}
    for(let j=0;j<=q;j+=1){const a=m-h+j/q*2*h,s=Math.sin(a),c=Math.cos(a);K.box(s*(L+.42),c*(L+.42),.64,[.10,1.0,.10],DK,a);}
    if(i%3===1){const s=Math.sin(m),c=Math.cos(m);K.ring(s*(L+.55),c*(L+.55),.72,.27,.075,WH,m);for(let j=0;j<4;j++){const k=K.at(s*(L+.55),c*(L+.55),.72,m).multiply(new THREE.Matrix4().makeRotationZ(j*Math.PI/2));K.put(new THREE.TorusGeometry(.27,.082,8,6,.5),RD,k);}}
    /* street lamps in the gaps, a round lantern each, and a bench looking at the ice */
    const e=(i+.5)/n*Math.PI*2;if(i<n-1){const s=Math.sin(e),c=Math.cos(e),x=s*(L+2.3),z=c*(L+2.3);K.cyl(x,z,.12,[.18,.24,.24],DK);K.cyl(x,z,1.7,[.055,.075,3.0],DK);K.ball(x,z,3.42,.27,i%2?0xffe0a0:0xa8f4ff,1);K.cyl(x,z,3.16,[.20,.12,.10],YL);K.cyl(x,z,3.72,[.06,.22,.14],DK);BERG.posts.push([x,z,.30]);}
    if(i%2===0){const s=Math.sin(m),c=Math.cos(m),b=L+2.6;for(let j=0;j<3;j++)K.box(s*(b+(j-1)*.17),c*(b+(j-1)*.17),.46,[1.9,.06,.14],j%2?WL:WD,m);for(let j=0;j<2;j++)K.box(s*(b+.33),c*(b+.33),.68+j*.2,[1.9,.13,.05],WL,m);for(const o of[-.75,.75]){const x=s*b+c*o,z=c*b-s*o;K.box(x,z,.22,[.10,.44,.5],DK,m);K.box(x+s*.27,z+c*.27,.62,[.08,.75,.07],DK,m);}for(const o of[-.6,0,.6])BERG.posts.push([s*(b+.1)+c*o,c*(b+.1)-s*o,.5]);}}
  /* the pier: planks on piles, bollards with a neon ring and a rope between them, lanterns at its end */
  yield;const P=BGP;let k=0;for(let z=P.b+.14;z<P.a;z+=.30){const j=((k*7919)%13)/13;K.box(0,z,P.h-.05-.01*j,[2*P.w+.05+.10*j,.09,.275],[WD,WL,0xa56f3c][k++%3],(j-.5)*.02);}
  for(const s of[-1,1])for(let z=P.b+1;z<P.a-1;z+=2)K.box(s*(P.w-.12),z,P.h-.19,[.16,.18,2.04],WX);
  for(let z=P.b+.2;z<P.a-1.2;z+=2.55)for(const s of[-1,1]){yield;K.cyl(s*(P.w+.05),z,-1.1,[.13,.15,4.0],WX);K.cyl(s*(P.w+.05),z,.93,[.16,.16,.08],YL);K.cyl(s*(P.w+.05),z,.80,[.145,.145,.05],s<0?PK:CY,1);BERG.posts.push([s*(P.w+.12),z,.24]);
    if(z+2.55<P.a-1.2)for(let j=0;j<6;j++){const u=(j+.5)/6,y=u2=>.78-.24*(1-Math.pow(2*u2-1,2)),sl=Math.atan2(y((j+1)/6)-y(j/6),2.55/6);K.box(s*(P.w+.05),z+u*2.55,y(u),[.055,.055,2.55/6/Math.cos(sl)+.02],0xe8d5a8,0,0,-sl);}}
  /* the gate at the quay: two posts and a board */
  for(const s of[-1,1]){K.cyl(s*1.95,L+2.0,.2,[.26,.32,.4],DK);K.cyl(s*1.95,L+2.0,1.9,[.10,.12,3.4],DK);K.ball(s*1.95,L+2.0,3.75,.2,YL,1);BERG.posts.push([s*1.95,L+2.0,.34]);}
  K.box(0,L+2.0,3.05,[4.4,1.28,.22],DK);K.box(0,L+2.0,3.72,[4.56,.07,.28],PK,0,1);K.box(0,L+2.0,2.38,[4.56,.07,.28],CY,0,1);
  /* buoys in the water */yield;K.done(g);yield;
  const cv=document.createElement('canvas');cv.width=1024;cv.height=288;const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;const bm=new THREE.MeshBasicMaterial({map:tx,toneMapped:false,color:new THREE.Color(1.5,1.5,1.5)});
  for(const s of[-1,1]){const b=new THREE.Mesh(new THREE.PlaneGeometry(4.2,1.18),bm);b.applyMatrix4(K.at(0,L+2.0+s*.115,3.05,s<0?Math.PI:0));b.userData.noShadow=1;g.add(b);}
  const buoy=[];for(let i=0;i<7;i++){const a=.55+i*.86,r=20+2.5*Math.sin(i*2.3),k2=bergKit(F),w=new THREE.Group(),col=i%2?RD:YL;const M=k2.at(Math.sin(a)*r,Math.cos(a)*r,-.35),inv=M.clone().invert();k2.cyl(Math.sin(a)*r,Math.cos(a)*r,-.32,[.38,.46,.34],col);k2.cyl(Math.sin(a)*r,Math.cos(a)*r,.02,[.16,.36,.40],WH);k2.cyl(Math.sin(a)*r,Math.cos(a)*r,.40,[.05,.12,.45],col);k2.ball(Math.sin(a)*r,Math.cos(a)*r,.70,.11,i%2?CY:PK,1);k2.done(w);yield;
    w.children.forEach(o=>o.geometry.applyMatrix4(inv));w.applyMatrix4(M);w.userData.q=w.quaternion.clone();w.userData.p=w.position.clone();g.add(w);buoy.push(w);}
  return{K,cv,tx,buoy,glow:K.glow};}
/* the board over the pier: how far everybody has got, or how long the party lasts */
function bergBoard(V,P){const x=V.quay.cv.getContext('2d'),W=1024,H=288,s=bergSum(),ph=P.up==='deck'||P.to==='deck'&&P.t<BG_PARTY&&P.t>=0&&bergLoad().n,k=ph?1:s.s/BG_NEED,mm=v=>Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0'),sig=[ph?'p'+mm(P.left):mm(s.s),s.on].join();if(sig===V.sig)return;V.sig=sig;
  x.fillStyle='#0d0a1c';x.fillRect(0,0,W,H);x.fillStyle='rgba(120,140,255,.10)';for(let i=0;i<W;i+=8)x.fillRect(i,0,1,H);for(let i=0;i<H;i+=8)x.fillRect(0,i,W,1);
  x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';const T=(t,px,y,c,sz,al)=>{x.textAlign=al||'center';x.font=`700 ${sz}px Fredoka,system-ui`;x.shadowColor=c;x.shadowBlur=22;x.fillStyle=c;x.fillText(t,px,y);x.shadowBlur=0;};
  T(ph?'PARTY ON THE ICEBERG':'ICEBERG LAKE',W/2,62,ph?'#ff5fb4':'#7ff0ff',74);
  x.strokeStyle='#fff';x.lineWidth=6;x.fillStyle='#1c1838';x.beginPath();x.roundRect(60,122,W-120,62,31);x.fill();x.stroke();if(k>.004){x.save();x.beginPath();x.roundRect(68,130,W-136,46,23);x.clip();const g=x.createLinearGradient(68,0,W-68,0);g.addColorStop(0,'#24e0f0');g.addColorStop(1,'#ff3fa4');x.fillStyle=g;x.fillRect(68,130,(W-136)*(ph?P.left/BG_PARTY:k),46);x.restore();}
  T(ph?`turns back in ${mm(P.left)}`:`drilled ${mm(s.s)} of 60:00`,ph||!s.on?W/2:80,236,'#ffd76a',52,ph||!s.on?'center':'left');if(!ph&&s.on)T(`${s.on} drilling`,W-80,236,'#8dffb0',52,'right');V.quay.tx.needsUpdate=true;}
/* ---- all of it, a piece at a time (bergTick gives it a few milliseconds a frame) ---- */
function*bergBuild(F){const M=bergMats(),g=new THREE.Group(),V={g,F,quay:null,lamps:[],L:[]};g.name='iceberg';g.matrixAutoUpdate=true;
  const base=new THREE.Group();base.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(F.ex,F.c,F.ez));base.position.copy(F.c).multiplyScalar(R);g.add(base);V.base=base;const body=new THREE.Group();base.add(body);V.body=body;
  const geos=[];MODEL.iceberg.traverse(o=>{if(!o.isMesh)return;const m=new THREE.Mesh(o.geometry,M.ice);m.castShadow=m.receiveShadow=true;body.add(m);geos.push(o.geometry);const ig=new THREE.BufferGeometry();ig.setAttribute('position',o.geometry.attributes.position);if(o.geometry.index)ig.setIndex(o.geometry.index);smoothSeamNormals(ig);const ink=machMats().ink.clone();ink.uniforms.uW.value=/snow/i.test(o.name)?.016:.013;const k=new THREE.Mesh(ig,ink);k.userData.ink=1;k.raycast=()=>{};body.add(k);});yield;
  /* the party, upside down underneath */
  yield;const deck=new THREE.Group();deck.rotation.x=Math.PI;deck.position.y=-3;body.add(deck);V.deck=deck;const P=V.P=machineModel('bergdeck',deck);const solid=[];for(const n in P){if(/^(Rim|Booth|Spk\d|Leg)$/.test(n))solid.push(P[n].w.children[0].geometry);}
  yield;const T=bergRaster(geos,true);yield;const B=bergRaster(geos,false);yield;BERG.G={T,B,D:bergRaster(solid,true)};yield;
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(11.3,11.3).rotateX(-Math.PI/2),M.floor);fl.position.y=.055;fl.userData.noShadow=1;fl.userData.recvShadow=0;deck.add(fl);V.floor=fl;
  const cone=new THREE.CylinderGeometry(.11,1.15,9,28,1,true).translate(0,-4.5,0),lensG=new THREE.CircleGeometry(.135,20).rotateX(Math.PI/2);
  for(let i=0;i<8;i++){const L=P['Lamp'+i];if(!L)continue;const bm=M.beam(['#ff2f9a','#22d8ff','#ffc21f','#9a4bff'][i%4]),b=new THREE.Mesh(cone,bm);b.position.y=-.22;b.renderOrder=6;b.userData.noShadow=1;b.raycast=()=>{};L.w.add(b);const ln=new THREE.Mesh(lensG,new THREE.MeshBasicMaterial({toneMapped:false}));ln.position.y=-.235;ln.userData.noShadow=1;L.w.add(ln);V.lamps.push({w:L.w,p:L.p,b,m:bm,ln:ln.material});}
  /* lasers from the DJ's booth, a string of lights... and mist over the floor */
  V.las=[];const lg=new THREE.CylinderGeometry(.012,.012,1,5,1,true).translate(0,.5,0);for(let i=0;i<10;i++){const m=new THREE.Mesh(lg,new THREE.MeshBasicMaterial({...M.add,color:0xffffff}));m.userData.noShadow=1;m.raycast=()=>{};m.position.set((i-4.5)*.10,1.5,-6.5);m.renderOrder=7;m.frustumCulled=false;deck.add(m);V.las.push(m);}
  {const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),q=x.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,'rgba(255,255,255,.55)');q.addColorStop(.5,'rgba(255,255,255,.18)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);V.haze=[];for(let i=0;i<9;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,...M.add,opacity:.1}));s.scale.set(6.5,3.2,1);s.raycast=()=>{};s.userData.a=i*2.4;s.renderOrder=5;deck.add(s);V.haze.push(s);}}
  const wg=new THREE.RingGeometry(8.6,28.3,96,44).rotateX(-Math.PI/2);{const p=wg.attributes.position;for(let i=0;i<p.count;i++){const r2=p.getX(i)**2+p.getZ(i)**2;p.setY(i,-r2/(2*R));}}V.wave=new THREE.Mesh(wg,M.wave);V.wave.position.y=-.335;V.wave.renderOrder=2;V.wave.userData.noShadow=1;V.wave.raycast=()=>{};V.wave.frustumCulled=false;base.add(V.wave);
  yield;/* the gangway: hinged at the pier's end */
  {const G=new THREE.Group(),K=[],put=(w,h,d,x,y,z,c)=>{const q=new THREE.BoxGeometry(w,h,d).toNonIndexed();q.deleteAttribute('uv');q.translate(x,y,z);const C=new THREE.Color(c),n=q.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([C.r,C.g,C.b],i*3);q.setAttribute('color',new THREE.BufferAttribute(a,3));K.push(q);},len=BGP.b-BGP.g;
   for(let i=0;i<12;i++)put(2.1,.07,len/12*.9,0,0,-(i+.5)*len/12,i%2?0xc9935a:0xb07a45);for(const s of[-1,1]){put(.12,.14,len,s*1.08,-.02,-len/2,0xffc933);put(.09,.5,.09,s*1.08,.28,-.3,0x2b2838);put(.09,.5,.09,s*1.08,.28,-len+.4,0x2b2838);put(.06,.06,len-.5,s*1.08,.52,-len/2,0xe8d5a8);}
   const geo=mergeGeometries(K),o=new THREE.Mesh(geo,machMats().toon),ig=new THREE.BufferGeometry();ig.setAttribute('position',geo.attributes.position);smoothSeamNormals(ig);const k=new THREE.Mesh(ig,machMats().ink);k.userData.ink=1;G.add(o,k);const y=BGP.h-.04-BGP.b*BGP.b/(2*R);G.position.set(0,y,BGP.b);base.add(G);V.gang=G;}
  /* what flies about */
  {const N=420,q=new THREE.InstancedBufferGeometry(),b=new THREE.IcosahedronGeometry(1,1);q.setAttribute('position',b.attributes.position);q.setAttribute('normal',b.attributes.normal);q.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(N*4).fill(-99),4));q.setAttribute('iV',new THREE.InstancedBufferAttribute(new Float32Array(N*4),4));q.setAttribute('iC',new THREE.InstancedBufferAttribute(new Float32Array(N*3),3));q.instanceCount=N;const m=new THREE.Mesh(q,M.drop);m.frustumCulled=false;m.raycast=()=>{};m.userData.noShadow=1;g.add(m);V.drop=m;V.di=0;V.dn=N;}
  yield;V.quay=yield*bergQuay(F,g);for(let i=0;i<4;i++)V.L.push({w:new V3(),d:0,L:[0xff3fa4,16,15,0],k:'berg'+i});V.L.push({w:F.c.clone(),d:0,L:[0xffe0a0,6,9,0],k:'bergp'});
  scene.add(g);return V;}
/* n blobs from p (world), flying up (vu) and out (vo) m/s, size s, colours */
function bergBurst(p,n,vu,vo,s,cols,spread=.3,late=0){const V=BGV;if(!V)return;const A=V.drop.geometry.attributes,u=_bgA.copy(p).normalize().clone(),[a,b]=basisAt(u),t=BG_T.value;for(let i=0;i<n;i++){const k=V.di++%V.dn,w=Math.random()*6.2832,q=Math.sqrt(Math.random()),o=a.clone().multiplyScalar(Math.cos(w)).addScaledVector(b,Math.sin(w)),x=p.clone().addScaledVector(o,q*spread),v=o.multiplyScalar(vo*(.3+.9*Math.random())).addScaledVector(u,vu*(.45+.75*Math.random())),c=new THREE.Color(cols[Math.random()*cols.length|0]);
    A.iP.setXYZW(k,x.x,x.y,x.z,t+Math.random()*late);A.iV.setXYZW(k,v.x,v.y,v.z,s*(.45+.9*Math.random()));A.iC.setXYZ(k,c.r,c.g,c.b);}A.iP.needsUpdate=A.iV.needsUpdate=A.iC.needsUpdate=true;}
const BG_WET=['#e9fbff','#a9e6fa','#5cc3ea','#ffffff'],BG_CHIP=['#ffffff','#c8f0fc','#8fd6f2'];
function bergBeat(now=Date.now()){return Math.max(0,(now-bergLoad().at)/1000-BG_TR-BG_RO)*BG_BPM/60;}
function bergShow(dt,t){const V=BGV,P=BERG.P,M=BGM,q=BERG.pose,S=bergLoad();BG_T.value=t%5000;V.body.position.y=q.y;V.body.quaternion.setFromEuler(new THREE.Euler(q.rx,0,q.rz)).multiply(_bgQ.setFromAxisAngle(_bgA.set(1,0,0),P.a));
  const cd=camera.position.distanceTo(V.base.position),night=1-LIT.dayK,sum=bergSum(),flipT=P.t>=0&&P.t<BG_END;
  /* the ice: how cracked, how bright */
  const cr=P.to==='deck'&&P.t<BG_TR+BG_RO+2&&S.n?1-bgS(BG_TR+BG_RO,BG_TR+BG_RO+2,P.t):P.up==='ice'&&!(P.to==='ice'&&P.t<0)?Math.pow(sum.s/BG_NEED,.75):0;M.U.uCr.value=cr;BERG.glow+=((BERG.dr||sum.on?1:0)-BERG.glow)*Math.min(1,dt*3);M.U.uCg.value=.12+.5*BERG.glow+(flipT&&P.t<BG_TR?1.1*P.t/BG_TR:0);M.U.uNi.value=.25+.75*night;
  /* the party comes up out of the deck once it lies still, and goes down again before it turns back */
  const T0=BG_TR+BG_RO+.1,back=dvBack,up=P.to==='deck'&&S.n&&P.t>=0?Math.min(bgS(0,1,(P.t-T0)/.5)*2,1)*bgS(1.0,4,P.left):0,k1=up>0?back((P.t-T0)/1.0)*(P.left<4?bgS(1,3.5,P.left):1):0,k2=up>0?back((P.t-T0-.5)/.9)*(P.left<4?bgS(1,3.5,P.left):1):0;BERG.party=up;
  V.deck.visible=cd<220;const D=V.P,sh=(X,k)=>{if(!X)return;X.w.visible=k>.02;X.w.scale.y=Math.max(.02,k);if(X.p.y)X.w.position.y=X.p.y*k;};
  if(V.deck.visible){for(const n in D)if(n!=='Rim')sh(D[n],/^(Booth)$/.test(n)?k2:k1);
   const bt=bergBeat(),f=bt%1,kick=Math.exp(-f*5)*up,bar=Math.floor(bt/4)%32,brk=(bar===15||bar===31)&&bt%4>=2;for(let i=0;i<4;i++)if(D['Woof'+i])D['Woof'+i].w.position.addScaledVector(_bgA.copy(D['Woof'+i].p).setY(D['Woof'+i].p.y*k1).sub(D['Woof'+i].w.position),1).addScaledVector(D['Woof'+i].ax,(brk?0:kick)*.085);
   if(D.Glow)D.Glow.mt.color.setScalar(up*(1.1+1.5*kick)+.10);for(let i=0;i<4;i++)if(D['Spk'+i]){const s=1+.012*kick;D['Spk'+i].w.scale.set(1,Math.max(.02,k1)*s,1);}
   if(D.Ball)D.Ball.w.rotation.y=t*.6;M.FU.uBt.value=bt;M.FU.uOn.value=P.to==='deck'&&S.n?bgS(0,1,(P.t-T0+.2)/1.6)*bgS(.5,3,P.left):0;M.FU.uB.value=.85-.45*night;V.floor.visible=true;M.floor.uniforms=M.FU;
   /* moving heads: together, crossing, sweeping, up into the sky; the colours change with the bars */
   const mo=Math.floor(bt/16)%4,hx=['#ff2f9a','#22d8ff','#ffc21f','#9a4bff','#38ff8a','#ff5a2a'],g=.55+.45*night;V.lamps.forEach((L,i)=>{const a=bt*Math.PI/8,p=L.p;let tx,tz,ty=0;if(mo===0){tx=2.6*Math.sin(a+i*.8);tz=2.6*Math.cos(a*1.5+i*.8);}else if(mo===1){tx=-p.x*.5*Math.sin(a*2);tz=-p.z*.5*Math.sin(a*2);}else if(mo===2){tx=4*Math.sin(a*2);tz=4*Math.cos(a+i*.4);}else{const w=a+i*Math.PI/4;tx=p.x+7*Math.sin(w);tz=p.z+7*Math.cos(w);ty=9;}
     _bgB.set(tx-p.x,ty-p.y,tz-p.z).normalize();_bgQ.setFromUnitVectors(_bgC.set(0,-1,0),_bgB);L.w.quaternion.slerp(_bgQ,Math.min(1,dt*5));const on=k1>.9?(brk?(Math.floor(bt*4)%2):(.55+.45*kick)):0;L.m.uniforms.uC.value.set(hx[(Math.floor(bt/8)+i)%6]);L.m.uniforms.uK.value=on*g*1.0;L.b.visible=on>.01;L.ln.color.copy(L.m.uniforms.uC.value).multiplyScalar(on*4+.05);});
   const las=up>.9&&(Math.floor(bt/16)%2===1||brk);V.las.forEach((m,i)=>{m.visible=las;if(!las)return;const a=(i-4.5)*.16*(1+.5*Math.sin(bt*.39)),b=.10+.22*Math.sin(bt*.785+(i%2)*1.6);_bgB.set(Math.sin(a),b,Math.cos(a)).normalize();m.quaternion.setFromUnitVectors(_bgC.set(0,1,0),_bgB);m.scale.set(1,26,1);m.material.color.set(i%2?'#2bff7a':'#ff2f9a').multiplyScalar((.35+.9*kick)*g);});
   V.haze.forEach((s,i)=>{s.visible=up>.5;const a=s.userData.a+t*.05,r=2+3.5*((i*.37)%1);s.position.set(Math.cos(a)*r,.6+.25*Math.sin(t*.4+i),Math.sin(a)*r);s.material.color.set(hx[(Math.floor(bt/8)+i)%6]);s.material.opacity=.085*up*g*(1+.6*kick);});
   /* jets of white mist when the tune comes round */if(up>.95&&cd<70&&(bar===0||bar===16)&&bt%4<.3&&BERG.jet!==Math.floor(bt/4)){BERG.jet=Math.floor(bt/4);for(const x of[-2.2,2.2])bergBurst(V.deck.localToWorld(new V3(x,.4,-5.9)),26,9,1.2,.26,['#ffffff','#ffe6f6','#dff8ff'],.2,.6);}}
  /* light on the people and the water */const pk=up*(.4+.6*night);planetMat.uniforms.uBg.value.set(V.F.c.x,V.F.c.y,V.F.c.z,pk*(.7+.5*Math.exp(-(bergBeat()%1)*4)));
  /* foam, waves, light */M.wave.uniforms.uL.value=M.drop.uniforms.uL.value=.18+.82*LIT.dayK+.12*up;M.drop.uniforms.uS.value.copy(sunDir).lerp(V.F.c,.5);const w=P.t-BG_TR-.45,w2=P.t-BG_TR-BG_RO+.55;M.wave.uniforms.uW.value=P.t<BG_END+6&&S.n&&w>0?w:-1;M.wave.uniforms.uW2.value=P.t<BG_END+6&&S.n&&w2>0?w2:-1;
  /* the gangway lies on the ice, up while it turns */{const want=P.t>=.3&&P.t<BG_TR+BG_RO+2.2&&S.n?1:0;BERG.gang=BERG.gang==null?want:BERG.gang+(want-BERG.gang)*Math.min(1,dt*(want?4:2.2));const e=bergTopH({x:0,z:BGP.g,k:Math.cos(BGP.g/R),r:BGP.g},P.up),y=e?Math.max(.15,Math.min(1,e[0]+.10)):.3;V.gang.rotation.x=BERG.gang*1.15-Math.atan2(BGP.h-y-(BGP.b*BGP.b-BGP.g*BGP.g)/(2*R),BGP.b-BGP.g);}
  for(let i=0;i<V.quay.buoy.length;i++){const b=V.quay.buoy[i],u=_bgA.copy(b.userData.p).normalize(),big=S.n&&P.t>BG_TR&&P.t<BG_END+3?Math.exp(-(P.t-BG_TR)*.35):0;b.position.copy(b.userData.p).addScaledVector(u,.05*Math.sin(t*1.3+i)+.75*big*Math.sin(P.t*2.6-i));b.quaternion.copy(b.userData.q).multiply(_bgQ.setFromAxisAngle(_bgB.set(Math.sin(i),0,Math.cos(i)),.09*Math.sin(t*1.1+i*2)+.5*big*Math.sin(P.t*3-i)));}
  if(V.quay.glow)V.quay.glow.color.setScalar(1.15+.5*night);if((V.bt=(V.bt||0)-dt)<0){V.bt=.5;if(cd<90)bergBoard(V,P);}
  {const dl=['#ff2f9a','#22d8ff','#ffc21f','#9a4bff'],b=Math.floor(bergBeat());V.L.forEach((l,i)=>{if(i<4){V.deck.localToWorld(l.w.set(i&1?3:-3,2.6,i&2?3:-3));l.L[0]=new THREE.Color(dl[(b+i)%4]).getHex();l.L[1]=up*(10+12*Math.exp(-(bergBeat()%1)*4));}else l.w.copy(V.F.c).applyAxisAngle(V.F.ex,(BGP.b+1)/R).multiplyScalar(R+1.5);});}}
{const p0=potLamps;potLamps=function(cp,list){p0(cp,list);if(!BGV||!BERG.f||!BERG.on)return;for(let i=0;i<5;i++){const l=BGV.L[i];if(i<4&&!(BERG.party>.05))continue;l.d=l.w.distanceTo(cp);if(l.d<60)list.push({...l,d:l.d*.5});}};}
