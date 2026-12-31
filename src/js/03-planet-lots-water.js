/* ---------- planet: no grid on the ground any more, just soft grass or asphalt ---------- */
const MAXL=32,MAXRV=128;
/* grass: a tileable texture of blades, clover and a few bare specks, wrapped round the planet from three sides */
const grassTex=(()=>{const W=512,c=document.createElement('canvas');c.width=c.height=W;const x=c.getContext('2d');x.fillStyle='#3f6b26';x.fillRect(0,0,W,W);
  const blade=(px,py,len,ang,col,lw)=>{for(const ox of[-W,0,W])for(const oy of[-W,0,W]){x.strokeStyle=col;x.lineWidth=lw;x.beginPath();x.moveTo(px+ox,py+oy);x.quadraticCurveTo(px+ox+Math.cos(ang)*len*.5+len*.15,py+oy+Math.sin(ang)*len*.5,px+ox+Math.cos(ang)*len,py+oy+Math.sin(ang)*len);x.stroke();}};
  for(let i=0;i<260;i++){x.fillStyle=`rgba(${60+Math.random()*30},${70+Math.random()*30},${30+Math.random()*15},.35)`;const px=Math.random()*W,py=Math.random()*W,r=2+Math.random()*7;x.beginPath();x.arc(px,py,r,0,6.3);x.fill();}
  for(let i=0;i<7000;i++){const g=Math.random(),col=g<.45?`rgb(${50+Math.random()*30},${100+Math.random()*50},${25+Math.random()*20})`:g<.8?`rgb(${70+Math.random()*40},${130+Math.random()*50},${35+Math.random()*25})`:g<.95?`rgb(${30+Math.random()*20},${70+Math.random()*30},${20+Math.random()*10})`:`rgb(${140+Math.random()*40},${150+Math.random()*40},${70+Math.random()*30})`;
    blade(Math.random()*W,Math.random()*W,6+Math.random()*16,Math.random()*6.283,col,.8+Math.random()*1.4);}
  for(let i=0;i<40;i++){const px=Math.random()*W,py=Math.random()*W;for(let k=0;k<3;k++){x.fillStyle=`rgba(${60+Math.random()*20},${130+Math.random()*30},${45},.85)`;x.beginPath();x.ellipse(px+Math.cos(k*2.1)*3.5,py+Math.sin(k*2.1)*3.5,3.5,2.6,k*2.1,0,6.3);x.fill();}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;
  {const D=x.getImageData(0,0,W,W).data,m=[0,0,0];const lin=v=>Math.pow(v/255,2.2);for(let i=0;i<D.length;i+=16){m[0]+=lin(D[i]);m[1]+=lin(D[i+1]);m[2]+=lin(D[i+2]);}const n=D.length/16;t.userData.mean=new V3(m[0]/n,m[1]/n,m[2]/n);}return t;})();
/* desert sand, seen up close: soft blotches of colour at several sizes, fine wind ripples running one way (bent by the
   wind), and single grains here and there: dark mineral specks, pale quartz, a few reddish ones. Tiles seamlessly */
const sandTex=(()=>{const W=512,c=document.createElement('canvas');c.width=c.height=W;const x=c.getContext('2d'),img=x.createImageData(W,W),D=img.data;
  let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  /* periodic value noise: a random lattice that wraps, smoothly interpolated */
  const lat=n=>{const g=new Float32Array(n*n);for(let i=0;i<n*n;i++)g[i]=rnd();return(u,v)=>{const X=u*n,Y=v*n,x0=Math.floor(X),y0=Math.floor(Y),fx=X-x0,fy=Y-y0,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),
    a=(i,j)=>g[((j%n+n)%n)*n+((i%n+n)%n)];return(a(x0,y0)*(1-sx)+a(x0+1,y0)*sx)*(1-sy)+(a(x0,y0+1)*(1-sx)+a(x0+1,y0+1)*sx)*sy;};};
  const N=[lat(4),lat(8),lat(16),lat(32),lat(64),lat(128)],warp=lat(6);
  for(let j=0;j<W;j++)for(let i=0;i<W;i++){const u=i/W,v=j/W;let n=0,a=.5,t=0;for(const f of N){n+=f(u,v)*a;t+=a;a*=.6;}n/=t;
    /* ripples: crests about 14 to a tile, wavy, sharper on the lee side */
    const ph=(v*14+warp(u,v)*2.2+u*1.5)%1,rip=ph<.7?ph/.7:(1-ph)/.3,r2=rip*rip*(3-2*rip);
    let L=.88+.2*(n-.5)+.045*(r2-.5),R=218,G=190,B=146;
    const g=rnd();if(g<.008){L*=.55;R=120;G=100;B=84;}else if(g<.016){L*=1.08;R=236;G=226;B=206;}else if(g<.021){R=200;G=140;B=100;}else if(g<.3)L*=.95+.1*rnd();
    const k=(j*W+i)*4;D[k]=Math.min(255,R*L);D[k+1]=Math.min(255,G*L);D[k+2]=Math.min(255,B*L);D[k+3]=255;}
  x.putImageData(img,0,0);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;
  {const m=[0,0,0];const lin=v=>Math.pow(v/255,2.2);for(let i=0;i<D.length;i+=16){m[0]+=lin(D[i]);m[1]+=lin(D[i+1]);m[2]+=lin(D[i+2]);}const n=D.length/16;t.userData.mean=new V3(m[0]/n,m[1]/n,m[2]/n);}return t;})();
const WU={uGrass:{value:grassTex},uGMean:{value:grassTex.userData.mean},uLight:{value:new V3(0,1,0)},uEarth:{value:1},uNoir:{value:0},uDesert:{value:0},uSand:{value:sandTex},uSMean:{value:sandTex.userData.mean},uTime:{value:0},uR:{value:10},
  uL:{value:Array.from({length:MAXL},()=>new THREE.Vector4())},uLN:{value:0},uRv:{value:Array.from({length:MAXRV},()=>new THREE.Vector4())},uRN:{value:0},uWk:{value:1},uBg:{value:new THREE.Vector4(0,1,0,0)}/* the party on the iceberg: where, how bright (13c2) */,
  uLotC:{value:Array.from({length:24},()=>new THREE.Vector4())},uLotX:{value:Array.from({length:24},()=>new THREE.Vector4())},uLotH:{value:Array.from({length:24},()=>new THREE.Vector4())},uLotN:{value:0},uShMap:{value:null},uShM:{value:new THREE.Matrix4()},uLmP:{value:Array.from({length:8},()=>new THREE.Vector4())},uLmC:{value:Array.from({length:8},()=>new V3())},uLmN:{value:0},uShOn:{value:0},uShTx:{value:1/2048},uHzC:{value:new THREE.Color()},uSunDir:{value:new V3(1,0,0)},uCamP:{value:new V3()},uDry:{value:0},uMine:{value:0},uHt:{value:null},uN3:{value:null},uMo:{value:Array.from({length:4},()=>new THREE.Vector4())},uHN:{value:0},uTN:{value:0}};WU.uSea={value:0};Object.assign(WU,PATH_U);/* painted paths (02z, 12w8) */WU.uCof={value:0};WU.uSeaL={value:SEA.l};WU.uCau={value:[SEA.tex]};WU.uWn={value:0};WU.uBedD={value:1};/* the bed seen from in the water: darker at night (13zz5) */WU.uRh=WU.uR;/* the hills' own copy of the radius (a far copy sets its own, 13g mineUpload) */
/* shared by the ground and the water surface: distance to water (metres, negative inside) and how deep the bed is there */
/* the mining planet's hills and tunnel holes (13g); its tunnel tubes use the same text */
const HILL_GLSL=`
uniform float uMine;uniform float uRh;uniform highp samplerCube uHt;uniform vec4 uMo[4];uniform int uHN,uTN;
/* the mining planet's land (13g): heights in metres, from a cube of them (mineH reads the same one) */
float hillH(vec3 n){return uHN>0?texture(uHt,n).r*uRh/70.:0.;}
/* the round patches of ground the caves' own mesh draws instead (13g) */
bool inMouth(vec3 n){for(int i=0;i<4;i++){if(i>=uTN)break;if(dot(n,uMo[i].xyz)>uMo[i].w)return true;}return false;}
`;
const WG=`${HILL_GLSL}${SEA_GLSL}uniform float uSea,uCof;uniform vec4 uBg;uniform vec3 uLight,uHzC,uSunDir,uCamP;uniform float uDry,uEarth,uNoir,uDesert,uTime,uR;uniform vec4 uL[${MAXL}];uniform int uLN;uniform vec4 uRv[${MAXRV}];uniform int uRN;uniform float uWk;uniform vec4 uLotC[24],uLotX[24],uLotH[24];uniform int uLotN;
/* the ground under each flat lot is pressed down to just below the lot's top, so grass never pokes through.
   uLotC: centre dir + sink, uLotX: x axis + half width, uLotH.x: half depth. Returns the radius to use */
float lotPress(vec3 n,float r){for(int i=0;i<24;i++){if(i>=uLotN)break;vec3 c=uLotC[i].xyz,ex=uLotX[i].xyz;float dc=dot(n,c);if(dc<.3)continue;
  float pl=uR-uLotC[i].w;vec3 q=n*(pl/dc)-c*pl,ez=cross(ex,c);float qx=dot(q,ex),qz=dot(q,ez);bool sph=uLotH[i].y>.5;
  if(abs(qx)<uLotX[i].w+.15&&abs(qz)<uLotH[i].x+.15)r=min(r,sph?pl-.04:pl/dc-.04);
  else{vec2 qc=clamp(vec2(qx,qz),-vec2(uLotX[i].w,uLotH[i].x),vec2(uLotX[i].w,uLotH[i].x));float dd=length(vec2(qx,qz)-qc);if(dd<4.)r=min(r,(sph?pl:sqrt(pl*pl+dot(qc,qc)))-.04+dd*1.);}}return r;}
 /* a lake's outline: bulges and bays round its own centre (so small lakes get them too), plus a slow planet-wide wobble. Mirrored by shoreF */
 float shore(vec3 n,vec3 c){vec3 e1=normalize(cross(abs(c.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),c)),e2=cross(c,e1);float th=atan(dot(n,e2),dot(n,e1)),h=c.x*12.9898+c.y*78.233+c.z*37.719;
  return 1.+.17*sin(2.*th+h)+.1*sin(3.*th+h*1.7)+.05*sin(5.*th+h*2.3)+.04*sin(n.x*7.+c.x*13.+n.y*5.)*sin(n.z*6.-n.x*4.+c.z*11.);}
 /* how far n is from the shore (metres, less than 0 in the water). Lakes and rivers run into each other with a rounded join, never a corner (a smooth minimum
    with a limited reach, so whatever can't matter here is skipped before its costly part). It also leaves in wPr how deep the water is here at most and how far
    from its shore it gets there: both follow the size of the lake or river, blended where they meet; wPr.z is the distance again, joined much more softly, for the bed
    (no sharp ridge under water between two lakes). Mirrored by waterDist */
 vec3 wPr=vec3(1.);
 float wJoin(float m,float d,float k,vec2 p){float z=wPr.z,K=k*2.2,e=clamp(.5+.5*(z-d)/K,0.,1.),h=max(K-abs(z-d),0.)/K;wPr=vec3(mix(wPr.xy,p,e*e*(3.-2.*e)),min(z,d)-h*h*h*K/6.);h=max(k-abs(m-d),0.)/k;return min(m,d)-h*h*h*k/6.;}
 float waterD(vec3 n){if(uSea>.5)return(.35-texture(uHt,n).r)*4.;float m=1e3;wPr=vec3(1.,1.,1e3);
  for(int i=0;i<${MAXL};i++){if(i>=uLN)break;vec4 L=uL[i];bool rd=L.w<0.;L.w=abs(L.w);/* a size below 0: a basin somebody built, perfectly round (13c2) */vec3 o=n-L.xyz;float r=L.w*uR,k=clamp(r*.4,.5,3.5)*uWk,q=L.w*1.36+(m+k*2.2)/uR;if(dot(o,o)>q*q)continue;q=acos(clamp(dot(n,L.xyz),-1.,1.));
   m=wJoin(m,(q-L.w*(rd?1.:uCof>.5?shore(n,L.xyz):1.+(shore(n,L.xyz)-1.)*smoothstep(0.,.6,q/L.w)))*uR,k,vec2(max(.9,.85*r-.35),.95*r));}   /* the bays fade out before the middle of the lake, or they'd meet there in a star */
  /* a river: a smooth curve (quadratic B-spline) along its points. uRv holds them as riverPts makes them, each river after a header: the middle and radius of a ball
     round all of it, and how many points (w = -10 a point, less the radius), so a river far away costs one step */
  for(int i=0;i<uRN;){vec4 H=uRv[i];int c=int(-H.w*.1);vec3 o=n-H.xyz;float rm=1e3,rw=1.,q=-H.w-float(c)*10.+(m+(.9+.7*sqrt(uR))*uWk)/uR;int e=i+c;i+=c+1;if(dot(o,o)>q*q)continue;
   for(int j=i-c+1;j<e;j++){vec4 A=uRv[j-1],B=uRv[j],C=uRv[j+1];vec3 g=B.xyz-A.xyz,h=C.xyz-B.xyz,v=B.xyz-n;float wm=max(B.w,max(A.w,C.w));
   q=.5*sqrt(max(dot(g,g),dot(h,h)))+wm+min(rm,m+(.9+2.*wm*uR)*uWk)/uR;if(dot(v,v)>q*q)continue;
   vec3 p0=v-g*.5,b=(h-g)*.5,a=g+h;float t=clamp(-dot(p0,a)*2./dot(a,a),0.,1.);
   for(int l=0;l<2;l++){vec3 z=p0+(g+b*t)*t,dq=g+2.*b*t;t=clamp(t-dot(z,dq)/max(dot(dq,dq)+2.*dot(z,b),.3*dot(dq,dq)),0.,1.);}
   float w=mix(mix((A.w+B.w)*.5,B.w,t),mix(B.w,(B.w+C.w)*.5,t),t),d=(length(p0+(g+b*t)*t)-w)*uR;if(d<rm){rm=d;rw=w*uR;}}
   if(rm<1e2)m=wJoin(m,rm,(.4+.9*rw)*uWk,vec2(.55+.7*rw,.95*rw));}
  return m;}
 const float WL=.35; /* the water surface sits this far below the surrounding ground */
/* water depth (the user's rule: small lakes are shallower than big ones). wPr says how deep it gets here: a pond is knee to waist deep, a big lake deeper than you
    are tall several times over, never more than 3.4 m for each 10 m of the planet's radius. A round bowl from a soft beach to a flat middle. On bigger planets the
    floor has relief: rolling deeps and rises, trenches, and ridges that climb toward the light. Mirrored by bedDepth() in 11-walking */
 float seaN(vec3 p){return .55*sin(.071*p.x+1.3+.6*sin(.05*p.z))*sin(.083*p.y+.4+.5*sin(.06*p.x))+.3*sin(.13*p.z+2.1+.9*sin(.09*p.x))*sin(.15*p.x-.7+.4*sin(.11*p.y))+.15*sin(.29*p.y+1.)*sin(.31*p.z+.3);}
 float seaR(vec3 p){float s=sin(.11*p.x+.17*p.y-.5+.7*sin(.07*p.z))*sin(.12*p.z-.09*p.x+1.7),r=1.-s*s;r*=r;return r*r;}   /* rounded crests, no creases */
 float wDepth(float wd,vec3 n){if(uSea>.5)return texture(uHt,n).r;if(wd>=0.)return 0.;float k=max(1.,uR/10.),base;
  if(uCof>.5)base=3.4*k*(1.-exp(wd*1.1/pow(k,1.6)))*smoothstep(0.,-.5*sqrt(k),wd);
  else{float u=smoothstep(0.,1.5,-wd);u=clamp((-wd+(wd-wPr.z)*u)/wPr.y,0.,1.);base=min(3.4*k,wPr.x)*u*(2.-u)*smoothstep(0.,.5*min(sqrt(k),wPr.y),-wd);}
  float v=clamp((k-1.)/2.,0.,1.);if(v<=0.)return base;vec3 p=n*uR;float s=clamp((-wd-2.)/7.,0.,1.);s=s*s*(3.-2.*s);
  float d=base*(1.+v*s*.6*seaN(p))*(1.-v*s*.45*seaR(p));return max(d,min(base,1.1));}
 /* soft 3D value noise for the water: plane waves (sin of a dot product) lined up into streaks and stripes on the round
    planet, so ripples, the light on the lake bed and the surface's wobble are drawn from drifting noise instead */
 float wH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float wNoise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(wH(i),wH(i+vec3(1,0,0)),f.x),mix(wH(i+vec3(0,1,0)),wH(i+vec3(1,1,0)),f.x),f.y),mix(mix(wH(i+vec3(0,0,1)),wH(i+vec3(1,0,1)),f.x),mix(wH(i+vec3(0,1,1)),wH(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float ripple(vec3 p){return clamp(.62*wNoise(p*1.7+vec3(uTime*.32,-uTime*.21,uTime*.27))+.38*wNoise(p*3.4-vec3(uTime*.45,uTime*.31,-uTime*.38)),0.,1.);}`;
const planetMat=new THREE.ShaderMaterial({uniforms:WU,
 vertexShader:`${WG}varying vec3 vP,vW;void main(){vec3 n=normalize(position);vP=position;float rr=lotPress(n,uR*(1.-wDepth(waterD(n),n)/uR))+hillH(n);vW=n*rr;gl_Position=projectionMatrix*modelViewMatrix*vec4(n*rr,1.);}`,
 fragmentShader:`#include <packing>
${WG}uniform float uWn;uniform float uBedD;uniform sampler2D uGrass,uSand;uniform vec3 uGMean,uSMean;varying vec3 vP,vW;
#ifdef MINE_CAVE
varying vec3 vNo;varying float vDk;
#endif
 /* per pixel: ground that would show above a lot's floor is not drawn. The pressing in the vertex shader only moves the
    mesh's corners, and on big planets the triangles are big enough to bulge up between them, near a lot's edges */
 /* the sun's shadow (13e): the same map the things on the planet use, 5 taps with a little blur */
 uniform sampler2D uShMap;uniform highp sampler3D uN3;uniform mat4 uShM;uniform float uShOn,uShTx;
 /* the lamps nearest you (13e), falling off exactly as three.js does it for everything else */
 uniform vec4 uLmP[8];uniform vec3 uLmC[8];uniform int uLmN;
 vec3 lampL(vec3 w,vec3 n){vec3 c=vec3(0.);for(int i=0;i<8;i++){if(i>=uLmN)break;vec3 v=uLmP[i].xyz-w;float d=length(v),r=uLmP[i].w;if(d>=r)continue;float q=d/r;q*=q;q=1.-q*q;
   c+=uLmC[i]*(max(dot(n,v),0.)/d*q*q*pow(max(d,.1),-1.25));}return c;}
 float shTap(vec2 uv,float z){return step(z,unpackRGBAToDepth(texture2D(uShMap,uv)));}
 float planetShadow(vec3 w,vec3 n){if(uShOn<.5)return 1.;vec4 s=uShM*vec4(w+n*.03,1.);vec3 q=s.xyz/s.w;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)return 1.;float z=q.z-.0006;
  /* 4×4 texels blended with a smooth curve (cubic B-spline), so an edge is a soft even line and never shows the shadow picture's own squares */
  vec2 st=q.xy/uShTx-.5,f=fract(st),b=(floor(st)-.5)*uShTx,g=1.-f;vec4 wx=vec4(g.x*g.x*g.x,3.*f.x*f.x*f.x-6.*f.x*f.x+4.,3.*g.x*g.x*g.x-6.*g.x*g.x+4.,f.x*f.x*f.x)/6.,wy=vec4(g.y*g.y*g.y,3.*f.y*f.y*f.y-6.*f.y*f.y+4.,3.*g.y*g.y*g.y-6.*g.y*g.y+4.,f.y*f.y*f.y)/6.;float v=0.;
  for(int j=0;j<4;j++){float y=b.y+float(j)*uShTx;v+=wy[j]*dot(wx,vec4(shTap(vec2(b.x,y),z),shTap(vec2(b.x+uShTx,y),z),shTap(vec2(b.x+2.*uShTx,y),z),shTap(vec2(b.x+3.*uShTx,y),z)));}
  vec2 e=min(q.xy,1.-q.xy);return mix(1.,v,smoothstep(0.,.04,min(e.x,e.y)));}
 bool aboveLot(vec3 w){vec3 n=normalize(w);float rw=length(w);for(int i=0;i<24;i++){if(i>=uLotN)break;if(uLotH[i].y>.5)continue;vec3 c=uLotC[i].xyz,ex=uLotX[i].xyz;float dc=dot(n,c);if(dc<.3)continue;
   float pl=uR-uLotC[i].w;vec3 q=n*(pl/dc)-c*pl,ez=cross(ex,c);if(abs(dot(q,ex))<uLotX[i].w&&abs(dot(q,ez))<uLotH[i].x&&rw>pl/dc-.1-uLotH[i].z)return true;}return false;}
 vec3 tri(vec3 p,vec3 n,float s){vec3 w=pow(abs(n),vec3(6.));w/=w.x+w.y+w.z;return (texture2D(uGrass,p.yz*s).rgb*w.x+texture2D(uGrass,p.xz*s).rgb*w.y+texture2D(uGrass,p.xy*s).rgb*w.z);}
 vec3 triS(vec3 p,vec3 n,float s){vec3 w=pow(abs(n),vec3(6.));w/=w.x+w.y+w.z;return (texture2D(uSand,p.yz*s).rgb*w.x+texture2D(uSand,p.xz*s).rgb*w.y+texture2D(uSand,p.xy*s).rgb*w.z);}
 float hh3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float vn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh3(i),hh3(i+vec3(1,0,0)),f.x),mix(hh3(i+vec3(0,1,0)),hh3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh3(i+vec3(0,0,1)),hh3(i+vec3(1,0,1)),f.x),mix(hh3(i+vec3(0,1,1)),hh3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fbm3(vec3 p){return vn3(p)*.55+vn3(p*2.03)*.28+vn3(p*4.1)*.17;}
 float bN(vec3 p,float s,float w){return uWn<.5?0.:(textureLod(uN3,p*s*.125,max(0.,log2(max(w*s*8.,1e-4)))).r-.5)*1.7;}/* soft noise round 0, one look */
 float LOD0;vec4 P3(vec3 q,float s,float o){float l=LOD0+log2(s);vec3 p=(q*s+o)*8.;if(l<.5){/* close by: rounded between the texels, not in straight facets */vec3 i=floor(p-.5),f=p-.5-i;p=i+.5+mix(f*f*(3.-2.*f),f,max(0.,l*2.));}return textureLod(uN3,p*.015625,max(0.,l));}/* s cells a metre; the right mip level is worked out here (branches have no derivatives) */
 /* the green worlds' ground colour (unlit), shared with the standing grass (12q9): two greens in slow waves, brighter meadows, dry yellowish and dark
    mossy patches; close up, painted blades from the texture, clover and bare specks. fw: metres a pixel covers */
 vec3 grassTone(vec3 p,vec3 n,float fw){float fine=1.-smoothstep(.08,.45,fw),mid=1.-smoothstep(.4,2.,fw),nr=1.-smoothstep(.012,.06,fw);
  float a=sin(p.x*.9+sin(p.y*.7)*2.)*sin(p.z*.8+sin(p.x*.6)*2.)*.5+.5,b=mix(.5,sin(p.x*3.1+p.y*2.3)*sin(p.z*2.7-p.y*1.9)*.5+.5,mid);
  vec3 gt=tri(p,n,.42)*.65+tri(p,n,.11)*.35;gt=pow(gt,vec3(2.2));gt=mix(uGMean,gt,fine*.85+.15*mid);
  vec3 g=mix(vec3(.13,.33,.08),vec3(.21,.44,.11),a)*(.9+.18*b);g*=mix(vec3(1.),gt/uGMean,.75)*1.25;
  float m1=fbm3(p*.24+vec3(5.)),m2=fbm3(p*.55+vec3(11.));g=mix(g,g*vec3(1.32,1.10,.72),smoothstep(.52,.70,m1)*.75);g=mix(g,g*vec3(.62,.80,.72),smoothstep(.54,.72,m2)*.7);
  if(nr>0.){float c=vn3(p*9.),e=vn3(p*27.);g*=1.+nr*(.34*(c-.5)+.36*(e-.5));float cl=smoothstep(.62,.7,fbm3(p*1.1+vec3(23.)))*nr;g=mix(g,vec3(.10,.30,.09)*(1.+.9*smoothstep(.5,.75,vn3(p*17.))),cl*.6);}
  return g;}
 /* Atlantis: the sea floor (unlit). q: the place, tn: which way it faces, D: how deep it lies, pv: how paved. Rippled sand going to silt in the deep, pebbles, weedy crags, and the city's paving, cracked and drifted over */
 vec3 seaFloor(vec3 q,vec3 n,vec3 tn,float D,float pv){float fm=length(fwidth(q)),nr=1.-smoothstep(.02,.13,fm),nm=1.-smoothstep(.10,.60,fm),sl=1.-dot(tn,n);LOD0=log2(max(fm,1e-5)*8.);
  float big=P3(q,.07,0.).r,md=P3(q,.33,9.).r,pt=P3(q,.17,4.).r,f1=P3(q,.95,2.).r,dk=smoothstep(12.,64.,D);float f2=P3(q,.95,7.).r;vec3 wq=q+(vec3(f1,f2,.5+(f1-f2)*.7)-.5)*.62;
  vec3 sd=mix(mix(vec3(.80,.70,.50),vec3(.66,.55,.39),smoothstep(.36,.64,big)),vec3(.42,.44,.40),dk*.8);sd=mix(sd,sd*vec3(.62,.70,.58),smoothstep(.55,.74,pt)*.8);sd*=.84+.30*md;float rk=smoothstep(.10,.24,sl+.12*(md-.5)+.05*(f1-.5));
  if(nm>0.&&rk<1.){/* ripples, laid by the current */float ph=dot(q,vec3(.42,.30,.86))*9.+P3(q,.45,0.).r*11.,rm=smoothstep(.34,.56,P3(q,.11,2.).r)*(1.-rk)*nm,sw=fract(ph/6.2832),lee=smoothstep(0.,.62,sw)*(1.-smoothstep(.74,.98,sw));sd*=1.+rm*(lee-.55)*.38;sd*=1.+(P3(q,23.,0.).r-.5)*.30*nr;{float gk=1.-smoothstep(.003,.014,fm);if(gk>0.)sd*=1.+((P3(q,61.,5.).r-.5)*.34+(P3(q,140.,2.).a-.5)*.20)*gk;/* grains, right before your eyes */}
   for(int k=0;k<2;k++){float s=k==0?1.35:3.6,fd=k==0?nm:nr;vec3 w=wq*.3+q*.7;vec4 c=P3(w,s,float(k)*3.7);float e=c.a-.5+.34*smoothstep(.62,.40,P3(q,.23,17.+float(k)*5.).r);if(e<.16){sd*=1.-.40*smoothstep(.15,0.,e)*fd;vec3 L2=normalize(normalize(uLight)*.8+n*.7);float up=clamp(.5+(P3(w+L2*.11/s,s,float(k)*3.7).a-c.a)*4.6,0.,1.2);
     float h=fract(c.b*7.);vec3 st=h<.55?mix(vec3(.40,.39,.38),vec3(.70,.64,.55),h*1.8):h<.8?vec3(.50,.36,.33):vec3(.86,.80,.74);sd=mix(sd,st*(.50+.68*up),smoothstep(0.,-.03,e)*fd);}}}
  /* right before your eyes stone, weed and slabs have a grain in two sizes (two looks at the noise: a third cost too much) (they were smooth smears there, like a picture of too few pixels) */
  float gd=1.-smoothstep(.005,.018,fm),gz=0.;vec3 gn=vec3(0.);if(gd>0.&&(rk>0.||pv>.02)){float a=P3(q,11.,7.).r;gn=vec3(a-.5,a-.5,P3(q,37.,3.).r-.5)*gd;gz=gn.x*.5;}
  /* crags: dark blocky rock with a crust of weed on whatever faces up */
  if(rk>0.){float lay=length(q)*.62+P3(q,.13,1.).r*3.2,lf=fract(lay);vec3 rc=mix(vec3(.20,.22,.25),vec3(.36,.33,.30),smoothstep(.35,.65,big));rc*=.72+.5*f1;vec4 c1=P3(wq,.62,0.),c2=P3(wq,1.9,3.);rc*=.84+.32*c1.b;rc=mix(rc,vec3(.05,.07,.09),smoothstep(.06+fm*.5,.015,c1.g+gn.y*.05)*.75*nm);rc*=1.-.45*smoothstep(.07,.02,c2.g+gn.y*.11+gn.z*.05)*nr;rc*=.86+.22*smoothstep(.0,.3,lf);
   rc*=1.+gn.x*.55+gn.y*.60+gn.z*.55+gz;float we=smoothstep(.50,.66,P3(q,.42,6.).r+.25*(1.-sl)-.08+gn.x*.16+gn.y*.18)*(1.-.8*dk);rc=mix(rc,mix(vec3(.16,.27,.12),vec3(.33,.24,.10),P3(q,.30,12.).r)*(.6+.8*f1)*(1.+gn.x*.8+gn.y*1.3+gn.z*1.1+gz*1.3),we);float cr=smoothstep(.70,.76,P3(q,1.3,8.).r+gn.y*.10+gn.z*.05)*(1.-dk);rc=mix(rc,(c2.b<.4?vec3(.78,.36,.42):c2.b<.7?vec3(.80,.55,.22):vec3(.52,.38,.68))*(1.+gn.y*.9+gn.z*.7+gz),cr*.8*nm);sd=mix(sd,rc,rk);}
  if(pv>.02){/* paving: courses of slabs along the city's own lines */vec3 C0=vec3(0.,.31532,.94898),EV=vec3(0.,-.94898,.31532);float a=2.*asin(min(1.,length(n-C0)*.5)),x=n.x,y=dot(n,EV),s=length(vec2(x,y)),k=s>1e-6?a*120./s:0.;vec2 uv=vec2(x,y)*k;float rw=floor(uv.y/.92),ro=fract(sin(rw*12.99)*4375.5);vec2 g=vec2(uv.x/(1.05+.5*ro)+ro*7.,uv.y/.92),id=floor(g),f=fract(g);float h=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453);
   vec2 e2=min(f,1.-f)*vec2(1.05+.5*ro,.92);float jo=smoothstep(.055+fm,.012,min(e2.x,e2.y)),bz=smoothstep(.0,.06,min(e2.x,e2.y));vec3 sb=mix(vec3(.62,.57,.47),vec3(.47,.48,.45),h);sb*=.80+.34*fract(h*17.);sb*=.80+.42*f1;vec4 ck=P3(wq,.75,h*9.);sb*=1.-.55*smoothstep(.05+fm*.4,.012,ck.g)*step(.45,fract(h*31.));sb=mix(sb,sb*vec3(.62,.78,.60),smoothstep(.48,.66,P3(q,.5,3.).r)*.7);sb*=1.+gn.x*.35+gn.y*.50+gn.z*.45+gz*.8;sb=mix(sb,vec3(.10,.12,.11)*(1.+gn.y),jo*nm*.8);sb*=.86+.16*bz;
   float cov=smoothstep(.40,.58,P3(q,.13,21.).r*.6+md*.45+(1.-pv)*.75-.02)+step(.93,h)*.9;sd=mix(sd,sb,pv*(1.-clamp(cov,0.,1.)));}
  return sd;}
 float duneH(vec3 p){return sin(p.x*.45+sin(p.z*.37)*1.8)*sin(p.z*.41+sin(p.y*.33)*1.6)+.35*sin(p.x*1.1+p.y*.8)*sin(p.z*.95-p.x*.6);}
${PATH_GLSL} void main(){vec3 n=normalize(vP);float dk=0.;
#ifndef MINE_CAVE
  if(aboveLot(vW))discard;if(uTN>0&&inMouth(n))discard;
#endif
  /* on hills the light follows the slope: the surface normal from the height a little way off in two directions */
  vec3 tn=n;float hh=0.;
#ifdef MINE_CAVE
  tn=normalize(vNo);hh=length(vW)-uR;dk=vDk;
#else
  if(uHN>0){vec3 ax=abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),t1=normalize(cross(n,ax)),t2=cross(n,t1);float ee=.55/uR;vec3 n1=normalize(n+t1*ee),n2=normalize(n+t2*ee),n3=normalize(n-t1*ee),n4=normalize(n-t2*ee);
   hh=hillH(n);tn=normalize(cross(n1*(uR+hillH(n1))-n3*(uR+hillH(n3)),n2*(uR+hillH(n2))-n4*(uR+hillH(n4))));if(dot(tn,n)<0.)tn=-tn;}
#endif
  if(uSea>.5){/* Atlantis */vec2 T=texture(uHt,n).rg;float D=T.r;vec3 ax=abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),t1=normalize(cross(n,ax)),t2=cross(n,t1);float ee=.62/max(uR-D,1.);vec3 n1=normalize(n+t1*ee),n2=normalize(n+t2*ee),n3=normalize(n-t1*ee),n4=normalize(n-t2*ee);
   tn=normalize(cross(n1*(uR-texture(uHt,n1).r)-n3*(uR-texture(uHt,n3).r),n2*(uR-texture(uHt,n2).r)-n4*(uR-texture(uHt,n4).r)));if(dot(tn,n)<0.)tn=-tn;vec3 L=normalize(uLight);float sun=max(dot(tn,L),0.)*planetShadow(vW,n),fw=length(fwidth(vP));
   vec3 c=seaFloor(vW,n,tn,D,T.g);float dry=smoothstep(.42,.18,D);if(D<-.2){float g=smoothstep(-.95,-1.25,D+.5*(fbm3(vW*.5)-.5));if(g>0.)c=mix(c,grassTone(vP,n,fw),g);}c=mix(c,c*vec3(.62,.60,.56),smoothstep(-.30,.12,D)*smoothstep(1.6,.35,D));
   vec3 l=vec3(.42)*mix(.24,1.,smoothstep(-.22,.25,dot(n,L)))*(.55+.45*dot(tn,n))*seaAmb(vW)+.95*sun*seaSun(vW,L);c*=mix(l,vec3(.45*mix(.5,1.,smoothstep(-.22,.25,dot(n,L)))+.9*sun),dry);if(uLmN>0)c+=c/max(l,vec3(.05))*lampL(vW,tn)*.55;gl_FragColor=vec4(c,1.);return;}
  float psh=planetShadow(vW,n),d=max(dot(tn,normalize(uLight)),0.)*psh;float lk=.45+.9*d;
  /* far away a pixel covers metres of ground: fine patterns (grass blades, ripples, ink hatching, gravel) are faded to their average
     before they break up into grain and shimmer. fw = metres per pixel here */
  float fw=length(fwidth(vP)),fine=1.-smoothstep(.08,.45,fw),mid=1.-smoothstep(.4,2.,fw);
  float a=sin(vP.x*.9+sin(vP.y*.7)*2.)*sin(vP.z*.8+sin(vP.x*.6)*2.)*.5+.5,b=mix(.5,sin(vP.x*3.1+vP.y*2.3)*sin(vP.z*2.7-vP.y*1.9)*.5+.5,mid);
  vec3 cy=vec3(.04,.044,.064)*(.85+.3*a)*(.9+.15*b)*(.55+1.3*d);
  vec3 gt=uDry>.5?mix(uGMean,pow(tri(vP,n,.42)*.65+tri(vP,n,.11)*.35,vec3(2.2)),fine*.85+.15*mid):uGMean;
  vec3 gr=uMine>.5||uDesert>.5||uDry>.5?vec3(.2,.4,.1):grassTone(vP,n,fw)*(.45+.9*d);
  if(uDry>.5){/* Sparta: sun-baked ochre earth, patches of dry straw-coloured grass, pale stony streaks */
   float pg=smoothstep(.48,.72,fbm3(vP*.06)),st=smoothstep(.62,.8,fbm3(vP*.21+vec3(7.)));
   vec3 dirt=mix(vec3(.46,.31,.17),vec3(.62,.46,.27),a)*(.88+.2*b),straw=mix(vec3(.55,.47,.22),vec3(.66,.58,.3),b)*mix(vec3(1.),gt/uGMean,.6);
   gr=mix(mix(dirt,straw,pg*.8),vec3(.72,.66,.55),st*.5)*(.45+.9*d);}
  if(uMine>.5){/* the mining planet: warm sand with wind ripples, stones and dry cracks on the flats; layered rock, each layer with its own colour
      and an ink line along its edge, broken into blocks, on the slopes. Everything is laid out in real space (vW), so cliffs aren't smeared.
      uN3 (mineN3 in 13g) is a repeating block of ready-made patterns, 8 cells across: r soft noise, g how far from the crack between two
      cells, b a number for each cell, a how far from the cell's middle. One look-up each, and it blurs out by itself in the distance */
   vec3 q=vW;float fm=length(fwidth(vW)),nr=1.-smoothstep(.02,.13,fm),nm=1.-smoothstep(.10,.55,fm),sl=1.-dot(tn,n);LOD0=log2(max(fm,1e-5)*8.);
   float big=P3(q,.07,0.).r,md=P3(q,.33,9.).r,pt=P3(q,.17,4.).r,f1=P3(q,.95,2.).r,rk=clamp(smoothstep(.13,.30,sl+.14*(md-.5)+.05*(f1-.5))+smoothstep(8.,13.,hh+4.*(md-.5))*.35,0.,1.);
   vec3 sd=mix(vec3(.47,.31,.17),vec3(.61,.43,.24),smoothstep(.36,.64,big));sd=mix(sd,vec3(.38,.23,.14),smoothstep(.56,.74,pt)*.65);sd*=.86+.28*md;
   vec3 wq=q+(vec3(f1,P3(q,.95,7.).r,P3(q,.95,13.).r)-.5)*.62;
   if(nm>0.&&rk<1.){
    /* ripples: a gentle windward side, a short dark lee side; they come and go in patches */
    float ph=dot(q,vec3(.80,.18,.57))*7.5+P3(q,.45,0.).r*9.,rm=smoothstep(.44,.60,P3(q,.12,2.).r)*(1.-rk)*nm*(1.-dk),sw=fract(ph/6.2832),lee=smoothstep(.0,.62,sw)*(1.-smoothstep(.74,.98,sw));sd*=1.+rm*(lee-.55)*.42;
    sd*=1.+(P3(q,23.,0.).r-.5)*.34*nr;
    /* dry cracks in the hard, dark ground */
    float hd=smoothstep(.55,.68,pt+(f1-.5)*.12)*nm*(1.-rk);vec4 ck=P3(wq,1.25,0.);sd*=1.-hd*(.60*smoothstep(.085,.02,ck.g)-.12*(ck.b-.5));
    /* stones of two sizes, more of them in some places: lit from the sun's side, a thin ink line round them and a little shade beside them */
    for(int k=0;k<2;k++){float s=k==0?1.35:3.6,fd=k==0?nm:nr,aw=fm*s*.7;vec3 w=wq*.3+q*.7;vec4 c=P3(w,s,float(k)*3.7);float e=c.a-.5+.30*smoothstep(.56,.42,P3(q,.23,17.+float(k)*5.).r);if(e<.16){
      sd*=1.-.38*smoothstep(.15,.0,e)*fd;vec3 L2=normalize(normalize(uLight)*.8+n*.7);float up=clamp(.5+(P3(w+L2*.11/s,s,float(k)*3.7).a-c.a)*4.6,0.,1.2);vec3 st=mix(vec3(.43,.35,.32),vec3(.72,.57,.44),fract(c.b*7.))*(.50+.68*up);
      sd=mix(sd,vec3(.13,.09,.08),smoothstep(.028+aw,.008,e)*fd*(1.-smoothstep(.02,.09,fm*s)*.75));sd=mix(sd,st,smoothstep(.0,-.015-aw,e)*fd);}}}
   /* rock: layers, and blocks between angular cracks */
   float lay=hh*.62+P3(q,.13,1.).r*3.2+(md-.5)*.7,li=floor(lay),lf=fract(lay),lh=hh3(vec3(li,3.1,7.7));
   vec3 rc=lh<.25?vec3(.47,.27,.17):lh<.5?vec3(.60,.40,.24):lh<.75?vec3(.41,.33,.31):vec3(.53,.32,.25);rc*=.78+.46*f1;
   {vec3 wb=wq+n*hh*.56;vec4 c1=P3(wb,.62,0.),c2=P3(wq,1.9,3.);float w1=.05+fm*.5;rc*=.86+.28*c1.b;rc*=1.-(.10*c2.b-.05)*nm;
    rc=mix(rc,vec3(.17,.10,.09),smoothstep(w1,w1*.35,c1.g)*.62*nm);rc*=1.-.42*smoothstep(.07,.02,c2.g)*nr*smoothstep(.42,.6,pt+.3*(c1.b-.5));
    /* a light edge just inside each block, on the side the light comes from */float lg=P3(wb-normalize(normalize(uLight)*.8+n*.7)*.11,.62,0.).g;rc*=1.+.30*smoothstep(.02,.10,c1.g-lg)*nm*(1.-.6*dk);}
   float aw=min(.5,fm*.9);rc=mix(rc,vec3(.17,.10,.09),smoothstep(.055+aw,.015,min(lf,1.-lf))*.72*mid);
   float ore=smoothstep(.68,.76,P3(q,.8,3.).r)*nm;rc=mix(rc,vec3(.80,.40,.13),ore*.75);
   vec3 col=mix(sd,rc,rk);
   /* underground: cooler, damp rock; daylight gone a few metres in */
   col=mix(col,col*vec3(.72,.70,.92)+vec3(.012,.008,.03),dk);lk=.42*(1.-.70*dk)+.95*d*(1.-dk);gr=col*lk;}
  if(uDesert>.5){/* the city planet: nothing but street. Five avenues circle it (the same axes as CITY_AVE in 13c): wet
     asphalt with a double yellow middle line, dashed white lanes, kerbs and wide pavements; between them concrete paving
     slabs. Puddles catch the neon (magenta and cyan), and a few manholes and drains */
   vec3 AX[5];AX[0]=vec3(1,0,0);AX[1]=vec3(0,1,0);AX[2]=vec3(0,0,1);AX[3]=normalize(vec3(.577,.577,.577));AX[4]=normalize(vec3(-.577,.577,.577));
   float dm=1e9,sAlong=0.;for(int i=0;i<5;i++){float da=abs(dot(n,AX[i]))*uR;if(da<dm){dm=da;vec3 rf=abs(AX[i].y)<.9?vec3(0,1,0):vec3(1,0,0),b1=normalize(cross(AX[i],rf)),b2=cross(AX[i],b1);sAlong=atan(dot(n,b2),dot(n,b1))*uR;}}
   float nz=fbm3(vP*.6),nz2=fbm3(vP*3.1),lit=.35+.8*d;
   /* pavement slabs (1.5 m), each a little different, dark joints */
   vec3 ab=abs(n);vec2 q=ab.x>ab.y&&ab.x>ab.z?vP.yz:ab.y>ab.z?vP.xz:vP.xy;vec2 cell=floor(q/1.5),fq=fract(q/1.5);float hs=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
   float joint=1.-smoothstep(.0,.035,min(min(fq.x,1.-fq.x),min(fq.y,1.-fq.y)));
   vec3 walk=vec3(.2,.205,.225)*(.85+.25*hs)*(.85+.3*nz2);walk*=1.-.55*joint;
   /* the road */
   vec3 asph=vec3(.055,.058,.068)*(.8+.4*nz2)*(.9+.2*nz);
   float yl=1.-smoothstep(.05,.09,abs(dm-.22)),wl=(1.-smoothstep(.06,.1,abs(dm-2.6)))*step(.5,fract(sAlong/6.));
   float stop=0.;asph=mix(asph,vec3(.85,.66,.12),yl*.9);asph=mix(asph,vec3(.8),wl*.8);
   float kerb=smoothstep(4.95,5.0,dm)*(1.-smoothstep(5.3,5.35,dm));
   vec3 col=dm<5.?asph:dm<5.35?vec3(.32,.33,.35):walk;col=mix(col,vec3(.42,.43,.45),kerb*.6);
   /* puddles that mirror the neon, more of them on the road */
   float pud=smoothstep(.56,.68,fbm3(vP*.35+vec3(3.1)))*(dm<5.?1.:.45);vec3 neon=mix(vec3(1.,.15,.7),vec3(.1,.9,1.),smoothstep(.3,.7,fbm3(vP*.08)));
   col=mix(col*lit,vec3(.02,.02,.035)+neon*(.18+.12*sin(uTime*.7+vP.x*.3)),pud*.85);
   /* manholes on the road, drains along the kerb */
   vec2 mc=vec2(sAlong/23.,0.);float mh=length(vec2((fract(mc.x)-.5)*23.,dm-1.3));col=mix(col,vec3(.03),1.-smoothstep(.55,.6,mh));col=mix(col,vec3(.1),(1.-smoothstep(.4,.45,mh))*step(.5,fract(mh*8.))*step(dm,5.));
   gr=col*(pud>.5?1.:1.);}
  float wd=waterD(n),gd=wDepth(wd,n),dp=max(gd-WL,0.),fade=exp(-dp*.28);
  /* light on the lake bed: soft drifting patches, fading to their average far away */
  float caus=0.;if(gd>WL){/* the same threads of light as under water (seaSun, 00), crisp near by, their average far off */vec3 cL=normalize(uLight),cA=normalize(cross(cL,vec3(.31,.74,.6))),cB=cross(cL,cA);vec2 cq=(vec2(dot(vW,cA),dot(vW,cB))+dot(vW,cL)*vec2(.34,.21))*.21;cq+=.03*sin(cq.yx*9.+uTime*.7);
   caus=min(1.6,2.6*min(texture2D(uCau[0],cq+uTime*vec2(.017,.023)).r,texture2D(uCau[0],cq*.81+vec2(.37,.61)-uTime*vec2(.021,.013)).r))*(.25+.75*d);}
  /* lake bed: sand at the shore turning to dark silt in the deep middle, with light ripples in the shallows */
  vec3 sand=mix(vec3(.62,.55,.36)*(.55+.8*d),gr*vec3(.9,.86,.82),uDesert),bed=mix(vec3(.2,.17,.12),vec3(.55,.5,.34),fade)*(.50+.76*d)+vec3(.42,.42,.34)*caus*fade;bed*=mix(vec3(.2,.5,.62),vec3(.95,1.,1.),fade*fade);
  gr=mix(gr,sand,smoothstep(.32,.08,wd));gr=mix(gr,sand*mix(1.,.7,smoothstep(.1,WL,gd)),smoothstep(.02,-.02,wd));if(uSeaL.x>.5&&gd>WL){/* seen from in the water (13zz5): grains, ripples, moving light */float g1=1.-smoothstep(.004,.03,fw);bed*=1.+.13*fine*sin(dot(vP,vec3(9.,6.,17.))+bN(vP,1.7,fw)*7.)+.34*fine*bN(vW,7.,fw)+(g1>0.?g1*(.40*bN(vW,34.,fw)+.30*bN(vW,97.,fw)):0.);/* pebbles and shells */if(g1>0.){vec3 pq=vW*5.5,pi=floor(pq),pf=fract(pq)-.5;float ph=wH(pi+7.);if(ph>.66){vec3 po=vec3(wH(pi+1.),wH(pi+2.),wH(pi+3.))-.5;vec3 pd=(pf-po*.45)*vec3(1.+.9*po.y,1.+.6*po.x,1.-.6*po.z);float pr=.07+.20*fract(ph*17.),pl=length(pd)*(1.+.10*sin(pd.x*31.+ph*40.)*sin(pd.z*27.)),pw=clamp(fw*8.,.006,.06);float pm=smoothstep(pr+pw,pr-pw,pl)*g1;vec3 pc=mix(vec3(.20,.19,.17),vec3(.66,.60,.48),fract(ph*31.));/* rounded, lit from above, its foot in the sand */float ps=clamp(.55+.55*dot(pd/pr,normalize(uLight)),0.,1.);bed=mix(bed*(1.-.45*g1*smoothstep(pr*1.7,pr,pl)),pc*(.30+.75*d)*(.45+.75*ps)*(1.+.24*bN(vW,60.,fw)),pm);}}bed*=seaSun(vW,normalize(uLight))*1.15*uBedD;}gr=mix(gr,bed,smoothstep(0.,.06,gd-WL));
  vec3 kerb=vec3(.12,.13,.16)*(.6+d);cy=mix(cy,kerb*mix(.4,1.,fade),smoothstep(.4,.25,wd));
  /* painted paths (02z): over the ground, under everything that stands on it */
  vec4 pth=vec4(0.);vec3 pno=tn;float pgd=0.,plk=lk;if(uPOn>.5){pth=pathAt(vP,vW,n,tn,dFdx(vP),dFdy(vP),fw,pno,pgd);plk=.45+.9*max(dot(pno,normalize(uLight)),0.)*psh;gr*=1.-pgd;cy*=1.-pgd;}
  if(uNoir>.5){/* ink and paper: off-white ground, hatching where the light falls away, little ink tufts, a bold ink shoreline */
   vec3 q=vP*2.6;float h1=smoothstep(.62,.7,fract(q.x+q.y*.6+q.z*.3)),h2=smoothstep(.62,.7,fract(-q.x*.4+q.y+q.z*.8));
   /* hatching too fine for the pixels turns into its average grey instead of a speckle */float hf=1.-smoothstep(.06,.25,fw);h1=mix(.3,h1,hf);h2=mix(.3,h2,hf);
   float ink=0.;ink=max(ink,h1*(1.-smoothstep(.35,.6,d)));ink=max(ink,h2*(1.-smoothstep(.12,.3,d)));
   vec3 cl=floor(vP*5.);float r=fract(sin(dot(cl,vec3(12.9898,78.233,37.719)))*43758.5453);vec3 lp=fract(vP*5.)-.5;ink=max(ink,step(.93,r)*smoothstep(.06,.02,abs(lp.x+lp.z*.3))*step(abs(lp.y),.35)*(1.-smoothstep(.03,.12,fw)));
   float paper=.9+.06*b;vec3 col=vec3(paper*(1.-.88*ink));
   col=mix(col,vec3(.14)*(1.-.5*h1),smoothstep(.02,-.04,wd));col=mix(col,vec3(.03),smoothstep(.07+fw*.02,.0,abs(wd-.01)));
   if(pth.a>0.){float g=dot(pth.rgb,vec3(.3,.59,.11))*plk;col=mix(col,vec3(smoothstep(.03,.42,g)*.8+.04),pth.a);}
   gl_FragColor=vec4(col,wd<.45?.98:1.);return;}
  vec3 gc=mix(cy,gr,uEarth);if(uLmN>0)gc+=gc/max(lk,.02)*lampL(vW,tn)*(.55+.35*dk);
  if(pth.a>0.){vec3 c=pth.rgb*plk;if(uLmN>0)c+=pth.rgb*lampL(vW,pno)*.55;gc=mix(gc,c,pth.a);}
  /* alpha .98 leaves banks and beds out of the corner shading (aoMat, 00), like grass: it found the edges of the ground's triangles there and drew them as rows of dark dashes */
  gl_FragColor=vec4(gc,wd<.45&&uSea<.5?.98:1.);}`});
/* the water surface: a see-through shell that only draws over water, clearer in the shallows, darker where the bed is deep */
const SUB_CUT={uSubM:{value:new THREE.Matrix4()},uSubK:{value:0}};
/* the waterline (13zz5b): while the eye is within a hand of the surface, each point of the picture is over or under it by a spot .24 m in front of the eye. A: where he looks + on, B: up + the eye's height over the water, T: time. The same sum as uWl in farBlur (00) */
const WL_CUT={uWlA:{value:new THREE.Vector4()},uWlB:{value:new THREE.Vector4(0,1,0,9)},uWlT:{value:0}},WL_GLSL=`uniform vec4 uWlA,uWlB;uniform float uWlT;bool wlUn(vec3 w){vec3 e=w-cameraPosition;e/=max(dot(e,uWlA.xyz),1e-3);float x=dot(e,normalize(cross(uWlA.xyz,uWlB.xyz)));return uWlB.w+dot(e,uWlB.xyz)*.24+.007*sin(x*6.+uWlT*2.1)+.003*sin(x*17.-uWlT*3.3)<0.;}
`;
const WRIP_GLSL=`uniform float uWn;uniform float uBedD;uniform highp sampler3D uN3;
 /* ripples from the ready-made noise (uN3, 13g; made a bit at a time by 13zz5b, uWn = 1 once it's there): its mips calm them far off, where noise counted in the shader broke into blocks */
 vec3 wRip(vec3 p,float fw){if(uWn<.5)return vec3(0.);float t=uTime,w=fw*8.;vec3 o=vec3(0.);
  /* only r: b and a jump from cell to cell and drew square patches on the water */
  float l=max(0.,log2(max(w*.62,1e-4)));vec3 x=(p+t*vec3(.33,-.21,-.19))*.0775;o=vec3(textureLod(uN3,x,l).r,textureLod(uN3,x.yzx+vec3(.37,.11,.71),l).r,textureLod(uN3,x.zxy+vec3(.13,.59,.29),l).r)*.62;
  o+=.19+(textureLod(uN3,(p.zxy+t*vec3(-.24,.17,.29))*.2625,max(0.,log2(max(w*2.1,1e-4)))).r-.5)*vec3(.46,-.36,.30);/* the fine ones lean one way only: a fourth look, not a sixth */
  return(o-.5)*1.5;}
 /* the sun's glitter: s = how close to the sun this spot mirrors (0..1); where two ripple fields that slide through each other both rise, a flake lights up, and it goes out as they part. The flakes keep their size on the screen (two octaves, faded over by fw) */
 float glit(vec3 p,float s,float fw){if(s<.02||uWn<.5)return 0.;float t=uTime,l=log2(max(fw,.005)/.005),f=floor(l),k=smoothstep(.3,1.,l-f),o=0.;
  for(int i=0;i<2;i++){float q=2.3*exp2(-f-float(i));vec3 a=(p+t*vec3(.075,-.055,.06))*q,b=(p.yzx+t*vec3(-.07,.08,.05))*q*1.13+.37;float m=textureLod(uN3,a,0.).r+textureLod(uN3,b,0.).r,th=mix(1.60,1.20,min(1.,s*1.25));o+=smoothstep(th,th+.07,m)*(i==0?1.-k:k);}
  return min(1.,o);}
`;
const waterMat=new THREE.ShaderMaterial({uniforms:Object.assign(WU,SUB_CUT,WL_CUT),transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,/* keeps the ground's alpha mark */
 vertexShader:`varying vec3 vP,vWp,vCen;void main(){vP=position;vWp=(modelMatrix*vec4(position,1.)).xyz;vCen=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;vec4 q=modelViewMatrix*vec4(position,1.);
  /* judged a hand's breadth nearer than it is (same place in the picture): the ground is made of triangles, and their corners would nibble at the water's edge */
  float l=length(q.xyz),o=min(.12,l*.02);if(projectionMatrix[2][3]==0.)q.z+=o;else q.xyz*=1.-o/l;gl_Position=projectionMatrix*q;}`,
 fragmentShader:`${WG}varying vec3 vP,vWp,vCen;uniform mat4 uSubM;uniform float uSubK;${SUB_INS}${WL_GLSL}
${WRIP_GLSL} void main(){vec3 n=normalize(vP);float wd=waterD(n);if(uWlA.w>.5&&wlUn(vWp))discard;float dp=wDepth(wd,n)-WL;if(dp<=0.)discard;float fw=length(fwidth(vP)),rf=1.-smoothstep(.1,.6,fw);float k=1.-exp(-dp*.32),d=max(dot(n,normalize(uLight)),0.),sh=.45;vec3 rp=vec3(0.);if(uSea<.5){rp=wRip(vP,fw);sh=clamp(.47+1.05*(rp.x+rp.y),0.,1.);}
  if(uSubK>.5){/* no water inside the submarine (13m9n) */vec3 b=(uSubM*vec4(vWp,1.)).xyz;if(subIns(b))discard;}
  if(uSea>.5){/* the open sea of Atlantis: turquoise over the sand, dark blue over the deep, the sky in it at a slant, foam where it runs up the beach */
   vec3 nW=normalize(vWp-vCen),V=normalize(cameraPosition-vWp);float t=uTime,r2=1.-smoothstep(.25,2.2,fw);vec3 q=vP;
   /* the swell: thirteen trains of waves with sharp crests, each going its own way through space, their fronts bent and broken up by a slow noise */
   float H=0.;vec3 G=vec3(0.);{float w0=wNoise(q*.13+t*.03)*7.,w1=wNoise(q*.41-t*.06)*3.;vec3 dir=vec3(.36,.48,.80);float L=10.5;for(int i=0;i<13;i++){float k=6.2832/L,fd=1.-smoothstep(.10,.42,fw/L);if(fd>0.){float ph=dot(q,dir)*k+t*sqrt(9.8*k)*.62+w0*(1.+float(i)*.13)+w1,e=exp(sin(ph)-1.),am=(L*.013+.004)*fd;H+=am*e;G+=dir*(am*k*e*cos(ph));}
    dir=vec3(-.7374*dir.x+.6755*dir.y,-.6755*dir.x-.7374*dir.y,dir.z);dir=vec3(dir.x,.5403*dir.y-.8415*dir.z,.8415*dir.y+.5403*dir.z);L*=.77;}}
   G-=n*dot(G,n);vec3 Nw=normalize(nW-G*(1.15-.35*smoothstep(.4,3.,fw)));float nv=max(dot(V,Nw),0.),fr=.02+.98*pow(1.-nv,5.),dy=smoothstep(-.2,.3,dot(nW,normalize(uSunDir)));
   vec3 body=mix(vec3(.20,.74,.66),mix(vec3(.02,.44,.52),vec3(.006,.13,.27),1.-exp(-dp*.10)),1.-exp(-dp*.55))*(.10+.90*d*dy+.10*dy);
   /* light through the crests */body+=mix(vec3(.03,.16,.15),vec3(.02,.20,.20),exp(-dp*.08))*smoothstep(.27,.62,H)*dy*r2*(.5+.5*rf);
   vec3 Rf=reflect(-V,Nw);float gl=pow(max(dot(Rf,normalize(uSunDir)),0.),260.)*dy;vec3 c=mix(body,uHzC*(.35+.75*dy),fr*.85)+vec3(1.,.95,.85)*gl*4.;float a=max(mix(.93,1.,smoothstep(8.,40.,length(cameraPosition-vWp)))*(1.-exp(-dp*.42)),fr*.9);
   /* foam: the lace at the very edge, and long lines rolling in */float br=wNoise(q*1.9+t*.12),wv=wNoise(q*.28);float ed=dp+.10*sin(t*.8+wv*7.)+.16*(br-.5),f=smoothstep(.17,.05,ed);float ph=dp*1.35+t*.16+wv*1.3,s=fract(ph);f=max(f,smoothstep(.10,.02,abs(s-.5))*smoothstep(.40,.62,br)*smoothstep(1.7,.35,dp)*.8);f*=mix(.5,1.,rf);
   c=mix(c,vec3(.95,.99,1.)*(.14+.95*d*dy+.1*dy),f);a=max(a,f*.95);gl_FragColor=vec4(c,min(1.,a+gl));return;}
  if(uNoir>.5){/* an ink lake: near-black, with white cartoon ripple lines */float q=rp.x+rp.y*.7,a=abs(q-.13),w=.006+fw*.9,l=(1.-smoothstep(.016,.016+w,a*(1.+.8*rp.z)))*smoothstep(-.16,-.02,rp.z)*rf;l=max(l,smoothstep(.27,.27+w*2.,q)*rf);gl_FragColor=vec4(vec3(.05)+vec3(.85)*l,.9);return;}
  if(uCof<.5)k=1.-exp(-dp*.46);vec3 e=mix(vec3(.17,.60,.63),vec3(.02,.17,.35),k)*(.25+.95*d);
  if(uCof>.5){/* Bolon's pond: black coffee, a swirl of milk turning in it */vec3 q=vP*.33;float a=wNoise(q+vec3(uTime*.02)),b=wNoise(q*2.1+a*3.5+vec3(uTime*.035));e=mix(vec3(.060,.022,.008),vec3(.62,.40,.22),smoothstep(.56,.80,b))*(.45+.8*d);k=1.;}
  /* reflections (13e): the sky's colour, stronger at grazing angles (Fresnel), and the sun's glint off the ripples */
  /* in world space, so far copies of planets in the sky reflect the right way too */vec3 nW=normalize(vWp-vCen),V=normalize(cameraPosition-vWp),Nw=normalize(nW+(rp-nW*dot(rp,nW))*.34);
  float fr=.03+.97*pow(1.-max(dot(V,Nw),0.),5.);vec3 Rf=reflect(-V,Nw);vec3 N2=normalize(nW+(rp-nW*dot(rp,nW))*.10);float gl=pow(max(dot(reflect(-V,N2),normalize(uSunDir)),0.),15.)*smoothstep(-.05,.15,dot(nW,normalize(uSunDir)))*rf;gl=glit(vP,gl,fw)*.62+gl*gl*.07;
  /* the sky in it: pale at the horizon, deeper blue overhead, so every ripple shows; a brighter thread along the crests, and a thin lace where it laps at the shore */
  float cx=rp.x+rp.y*.7,cw=.012+fw*.8,crs=smoothstep(.150-cw,.150+cw,cx)*(1.-smoothstep(.150+.022,.150+.022+cw*2.5,cx))*(.35+.65*smoothstep(-.10,.12,rp.z))*rf*(1.-.6*uCof);e=mix(e,uHzC*mix(vec3(1.06),vec3(.42,.66,.98),smoothstep(.0,.75,dot(Rf,nW))),fr*.75)+vec3(1.,.95,.85)*gl*2.2+uHzC*crs*.20;e*=1.-.10*smoothstep(-.08,-.30,cx)*rf;
  float lap=dp-.035-.022*sin(uTime*.9+rp.y*14.),foam=smoothstep(.030,.004,abs(lap))*(.35+.65*smoothstep(-.12,.10,rp.z))*rf;if(uDesert<.5&&uCof<.5)e=mix(e,vec3(.93,.98,1.)*(.12+.88*d),foam*.8);
  if(uDesert>.5)e=mix(vec3(.10,.40,.46),vec3(.012,.050,.13),k)*(.35+.65*d)+vec3(.35,.55,.75)*sh*sh*.10*(.3+.7*d)+uHzC*fr*.35+vec3(1.,.95,.85)*gl*2.2;
  if(uDesert>.5){/* the city's neon in its lake: long upright smears of light, broken up by the ripples, coming down from the towers across the water; the party's own colours round the iceberg */
   vec3 H=normalize(-V+nW*dot(V,nW)+1e-5),wq=vec3(wNoise(vP*vec3(1.3)+uTime*.35),wNoise(vP*2.9-uTime*.5),0.)-.5;float g1=1.-max(dot(V,nW),0.),s1=wNoise(H*13.+wq.x*.35),s2=wNoise(H*29.+7.+wq.y*.5),br=.45+.75*smoothstep(.35,.7,wNoise(vP*vec3(1.6)+nW*uTime*.6)+wq.y*.5);
   vec3 nc=mix(vec3(1.,.13,.62),vec3(.08,.85,1.),smoothstep(.35,.62,wNoise(H*4.+2.)));nc=mix(nc,vec3(1.,.62,.18),smoothstep(.66,.8,wNoise(H*6.+11.)));
   e+=nc*(smoothstep(.50,.80,s1)*.75+smoothstep(.62,.85,s2)*.5)*br*(.10+.55*g1*g1)*(1.-.62*smoothstep(-.05,.35,d))*k;
   if(uBg.w>.001){float q=acos(clamp(dot(n,uBg.xyz),-1.,1.))*uR,a=atan(dot(n,vec3(uBg.y,uBg.z,uBg.x)),dot(n,vec3(uBg.z,uBg.x,uBg.y)));vec3 pc=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+q*.05-uTime*.23+.16*sin(a*3.+uTime)));e+=pc*pc*uBg.w*exp(-max(0.,q-9.)*.16)*br*.8;}}
  vec3 c=mix(vec3(.02,.06,.09),vec3(0.,.008,.025),k)+vec3(.05,.25,.35)*sh*sh*.25;float rim=smoothstep(.25,.02,dp);c+=vec3(.1,.9,1.)*1.6*rim;
  gl_FragColor=vec4(mix(c,e,uEarth),mix(min(1.,max(uDesert<.5&&uCof<.5?foam*.7:0.,.08+crs*.17)+(uCof>.5?.90:uDesert>.5?.80:.55)*k+fr*.55+gl),max(mix(.45,.97,k),rim),1.-uEarth));}`});
const water=new THREE.Mesh(new THREE.BufferGeometry(),waterMat);water.renderOrder=1;
const planet=new THREE.Mesh(new THREE.BufferGeometry(),planetMat);scene.add(planet);scene.add(water);
/* rays against the planet: its mesh is a plain sphere on the CPU side (water, lots and hills are shaped in the shader), so solve the
   sphere exactly instead of testing its ~200 000 triangles one by one (that cost milliseconds per aim test) */
planet.raycast=function(rc,out){const o=rc.ray.origin,d=rc.ray.direction,b=o.dot(d),c=o.lengthSq()-R*R,disc=b*b-c;if(disc<0)return;const s=Math.sqrt(disc);let t=-b-s;if(t<rc.near)t=-b+s;if(t<rc.near||t>rc.far)return;
  const p=o.clone().addScaledVector(d,t);out.push({distance:t,point:p,object:this,face:{normal:p.clone().normalize()},faceIndex:null});};
/* the ball every planet's ground and water is drawn on: an icosahedron cut det+1 times along each edge, the same triangles as three's IcosahedronGeometry, but each corner is kept
   once instead of six times (the shaders work the land out at every corner: that's most of what a planet costs) and only where it is, nothing else. The corners are worked out
   once per fineness (a hundredth of the time) and scaled for each size, so a planet you haven't seen yet no longer holds the game up for a third of a second */
const PGEO=new Map(),PUNIT=new Map();
function planetUnit(det){if(PUNIT.has(det))return PUNIT.get(det);const n=det+1,t=(1+Math.sqrt(5))/2,L=Math.hypot(1,t),A=[-1,t,0,1,t,0,-1,-t,0,1,-t,0,0,-1,t,0,1,t,0,-1,-t,0,1,-t,t,0,-1,t,0,1,-t,0,-1,-t,0,1].map(x=>x/L),
    F=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],m=(n+1)*(n+2)/2,p=new Float32Array(60*m),I=new Uint32Array(60*n*n);let o=0,q=0;
  for(let f=0;f<20;f++){const a=F[f*3]*3,b=F[f*3+1]*3,c=F[f*3+2]*3,base=o/3;for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const w=n-i-j;/* each corner's three shares in whole numbers: the same corner of two faces comes out exactly the same, no hairline cracks */
        let x=A[a]*w+A[b]*j+A[c]*i,y=A[a+1]*w+A[b+1]*j+A[c+1]*i,z=A[a+2]*w+A[b+2]*j+A[c+2]*i;const l=1/Math.sqrt(x*x+y*y+z*z);p[o++]=x*l;p[o++]=y*l;p[o++]=z*l;}
    let r0=base;for(let i=0;i<n;i++){const w=n-i+1,r1=r0+w;for(let k=0;k<n-i;k++){I[q++]=r0+k+1;I[q++]=r1+k;I[q++]=r0+k;if(k<n-i-1){I[q++]=r0+k+1;I[q++]=r1+k+1;I[q++]=r1+k;}}r0=r1;}}
  const u={p,i:new THREE.BufferAttribute(I,1)};PUNIT.set(det,u);return u;}
function planetGeo(r,det=Math.max(56,Math.min(100,Math.round(r*1.6)))){const k=r+'|'+det;let g=PGEO.get(k);if(!g){const U=planetUnit(det),p=new Float32Array(U.p.length);for(let i=0;i<p.length;i++)p[i]=U.p[i]*r;g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(U.i);g.boundingSphere=new THREE.Sphere(new V3(),r);PGEO.set(k,g);}return g;}
/* the same, triangle by triangle */
function planetSoup(r){const g=planetGeo(r),p=g.attributes.position.array,I=g.index.array,o=new Float32Array(I.length*3);for(let i=0,k=0;i<I.length;i++){const a=I[i]*3;o[k++]=p[a];o[k++]=p[a+1];o[k++]=p[a+2];}return o;}
function buildPlanet(){planet.geometry=planetGeo(R);water.geometry=planet.geometry;water.scale.setScalar(1-.35/R);}
const atmoMat=new THREE.ShaderMaterial({uniforms:{uFade:{value:1},uA:{value:new THREE.Color()},uB:{value:new THREE.Color()}},side:THREE.BackSide,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,
 vertexShader:`varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float uFade;uniform vec3 uA,uB;varying vec3 vN;void main(){float i=pow(clamp(.62-dot(vN,vec3(0,0,1.)),0.,1.5),4.);vec3 c=mix(uA,uB,clamp(i*.5,0.,1.));gl_FragColor=vec4(c*min(i,1.4)*.45*uFade,1.);}`});
const atmo=new THREE.Mesh(new THREE.SphereGeometry(1.14,64,48),atmoMat);scene.add(atmo);

/* sky: stars, gas giant and flying cars for the city; clouds for the farm */
/* the sky of stars is SPC (13zy-space). This material draws nothing any more: its opacity (and .visible) is how much of the stars shows, set by 13e, the weather and the planets */
const starMat=new THREE.PointsMaterial({transparent:true});
const giant=new THREE.Group();
{const bands=cv(8,256,(c,w,h)=>{const cols=['#3a1450','#5a2068','#2a1040','#6a2a70','#40185a','#7a3a7a','#301248'];for(let y=0;y<h;y+=4){c.fillStyle=cols[Math.floor((Math.sin(y*.09)+Math.sin(y*.031)*2+3)*1.1)%cols.length];c.fillRect(0,y,w,4);}});
 giant.position.set(-1500,620,-1900);giant.add(new THREE.Mesh(new THREE.SphereGeometry(380,64,48),new THREE.MeshBasicMaterial({map:tex(bands)})));
 const r=new THREE.Mesh(new THREE.RingGeometry(470,720,128),new THREE.MeshBasicMaterial({color:0x9a5cff,transparent:true,opacity:.22,side:THREE.DoubleSide}));r.rotation.set(1.2,.3,0);giant.add(r);scene.add(giant);}
const orbiters=(n,fast)=>Array.from({length:n},()=>{const axis=new V3().randomDirection(),base=new V3().randomDirection();base.addScaledVector(axis,-base.dot(axis)).normalize();
  return{axis,base,sp:(fast?.012+Math.random()*.02:.004+Math.random()*.008)*(Math.random()<.5?-1:1),alt:Math.random(),s:.8+Math.random()*.8};});
const cars=[0xff2fb4,0x19f0ff,0xffd400].map(col=>{const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.22,.22,.9),new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(3)}),28);im.frustumCulled=false;scene.add(im);return{im,list:orbiters(28,true)};});
/* clouds: smooth cartoon cumulus. Each shape is a smooth union of round blobs with a flattened base (a distance field),
   meshed by pushing a finely divided sphere out along each direction to the surface; cel shaded in three tones with a
   bluish shade, and a black ink outline (the inflated back faces, like the characters'). Three shapes, instanced */
const CLOUD_TOON=(()=>{const d=new Uint8Array([150,205,255]);const t=new THREE.DataTexture(d,3,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
function cloudGeo(seed){let sd=seed*9301+49297;const rnd=()=>((sd=(sd*9301+49297)%233280)/233280);
  const B=[[0,.05,0,.78]];const n=5+Math.floor(rnd()*2);for(let i=0;i<n;i++){const x=(i/(n-1)-.5)*2.5*(.85+rnd()*.2);B.push([x,.02+rnd()*.25-Math.abs(x)*.12,(rnd()-.5)*.55,.5+rnd()*.2-Math.abs(x)*.08]);}
  for(let i=0;i<4;i++)B.push([(rnd()-.5)*1.5,.4+rnd()*.28,(rnd()-.5)*.45,.36+rnd()*.2]);for(let i=0;i<3;i++)B.push([(rnd()-.5)*2.2,.2+rnd()*.2,(rnd()>.5?1:-1)*(.25+rnd()*.15),.3+rnd()*.12]);
  const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
  const sdf=(x,y,z)=>{let d=1e9;for(const b of B){const dx=x-b[0],dy=y-b[1],dz=z-b[2];d=smin(d,Math.sqrt(dx*dx+dy*dy+dz*dz)-b[3],.16);}
    /* the flat base: cut at y=-.3, rounded into the sides */const cut=-(y+.3);const k=.25,h=Math.max(k-Math.abs(d-cut),0)/k;return Math.max(d,cut)+h*h*k*.25;};
  const g=(cloudGeo.ball||(cloudGeo.ball=mergeVertsLite(new THREE.IcosahedronGeometry(1,24)))).clone(),P=g.attributes.position,v=new V3();/* welded first: each corner is solved once */
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).normalize();let lo=0,hi=3;for(let k=0;k<26;k++){const m=(lo+hi)/2;if(sdf(v.x*m,v.y*m+.05,v.z*m)<0)lo=m;else hi=m;}P.setXYZ(i,v.x*lo,v.y*lo+.05,v.z*lo);}
  g.computeVertexNormals();return g;}
/* IcosahedronGeometry is unindexed: weld shared corners so the normals come out smooth */
function mergeVertsLite(g){const P=g.attributes.position,map=new Map(),pos=[],idx=[];for(let i=0;i<P.count;i++){const k=Math.round(P.getX(i)*1e4)+','+Math.round(P.getY(i)*1e4)+','+Math.round(P.getZ(i)*1e4);let j=map.get(k);if(j==null){j=pos.length/3;map.set(k,j);pos.push(P.getX(i),P.getY(i),P.getZ(i));}idx.push(j);}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));o.setIndex(idx);return o;}
const cloudMat=new THREE.MeshToonMaterial({color:0xffffff,gradientMap:CLOUD_TOON});
cloudMat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','{float l=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=mix(gl_FragColor.rgb*vec3(.78,.86,1.08),gl_FragColor.rgb,smoothstep(.55,.95,l));}\n#include <dithering_fragment>');};
const cloudInk=new THREE.MeshBasicMaterial({color:0x1a1c2a,side:THREE.BackSide});cloudInk.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(normal)*.035;');};cloudInk.customProgramCacheKey=()=>'cloudink';
const clouds=new THREE.Group();scene.add(clouds);const CLOUD_IM=[];
for(let v=0;v<3;v++){const geo=cloudGeo(v+1),body=new THREE.InstancedMesh(geo,cloudMat,8),ink=new THREE.InstancedMesh(geo,cloudInk,8);body.frustumCulled=ink.frustumCulled=false;
  ink.userData.noShadow=1;body.userData.noRecv=1;/* they cast (moving cloud shadows) but don't take shadows: no self-shadow stripes */clouds.add(ink,body);CLOUD_IM.push({body,ink});}
const cloudList=orbiters(22,false);
const dummy=new THREE.Object3D(),qq=new THREE.Quaternion();
function orbit(c,t,r){qq.setFromAxisAngle(c.axis,t*c.sp);const p=c.base.clone().applyQuaternion(qq),tan=new V3().crossVectors(c.axis,p).normalize();
  dummy.position.copy(p).multiplyScalar(r);dummy.up.copy(p);dummy.lookAt(dummy.position.clone().add(tan));return{p,tan};}
const _cldB=new V3(),_cldD=new V3(),_cldE=new V3();
/* a picture in the sky makes room among the clouds: SKYH(where a cloud is) → how much of it may be there (13ou) */var SKYH=null;
function updateSky(t){
  if(theme==='cyber'||theme==='desert'){const DSk=theme==='desert';for(const{im,list}of cars){list.forEach((c,k)=>{orbit(c,t*(DSk?.35:1),DSk?R+22+38*c.alt:R+17+R*(.1+.2*c.alt));dummy.scale.setScalar(DSk?5:1);dummy.updateMatrix();im.setMatrixAt(k,dummy.matrix);});im.instanceMatrix.needsUpdate=true;}}
  else{/* clouds stay solid, except in building mode when you zoom in close: then they fade so they don't block your view */
    const zf=(maxDist()-cam.dist)/(maxDist()-6),op=fp||intro?1:zf<=.25?1:zf>=.5?.15:1-(zf-.25)/.25*.85;
    for(const cm of[cloudMat,cloudInk]){const tr=op<1;cm.opacity=op;if(cm.transparent!==tr){cm.transparent=tr;cm.depthWrite=!tr;cm.needsUpdate=true;}}
    const cr=Math.max(R,camera.position.length()),hzC=Math.acos(R/cr);const cnt=[0,0,0];cloudList.forEach((c,i)=>{const z=(.45+R*.035)*c.s,rc=R+6.5+R*.25*c.alt,{p}=orbit(c,t,rc);/* behind the horizon: not drawn (12,500 triangles each, twice) */if(p.dot(camera.position)/cr<Math.cos(Math.min(3.14,hzC+Math.acos(R/(rc+1.5*z))+2.2*z/R+.03)))return;
      const fd=Math.min(1,Math.max(0,(dummy.position.distanceTo(camera.position)-1.6*z)/(2*z)))*(MEC.on&&p.dot(mecFrame('clock').o)>.965?0:1)*(typeof BOSS!=='undefined'&&BOSS.live&&!BOSS.gone&&BOSS.C&&p.dot(BOSS.C)>Math.cos((BOSS_ROOM+16)/R)?0:1)*(SKYH?SKYH(dummy.position):1);   /* none drift through the Red Monster's hall (13i) */let fv=fd;if(!fp&&!intro){/* building: none between you and what you look at */const A=camera.position,B=_cldB.copy(cam.f).multiplyScalar(R),D=_cldD.subVectors(B,A),u=Math.max(0,Math.min(1,_cldE.subVectors(dummy.position,A).dot(D)/D.lengthSq())),q=_cldE.copy(A).addScaledVector(D,u).distanceTo(dummy.position);fv*=Math.min(1,Math.max(0,(q-1.8*z-R*.06)/(1.5*z)));}dummy.scale.set(1.45*z*fv,1.3*z*fv,1.2*z*fv);dummy.updateMatrix();
      const v=i%3,I=CLOUD_IM[v];if(cnt[v]<8){I.body.setMatrixAt(cnt[v],dummy.matrix);I.ink.setMatrixAt(cnt[v],dummy.matrix);cnt[v]++;}});
    CLOUD_IM.forEach((I,v)=>{I.body.count=I.ink.count=cnt[v];I.body.instanceMatrix.needsUpdate=I.ink.instanceMatrix.needsUpdate=true;});}
}



/* ---------- lots: a building plot placed anywhere, turned any way, with its own square grid ----------
   */
const T=2,LOT_TILE=25,LOT_SIZES=[2]/* the only lot you lay is 2 × 2; bigger and smaller by pulling its sides (12wa7; the user, Dec 26) */;
/* the longest side of a lot. The player's own planets take 12 from R 16 on and up to 16 on the largest: a zoo or a theme park needs 12 x 12 (13n5fc), and guests come up by steps where the edge stands high (13n5f-restaurant-lot flights) */
const maxSide=()=>{const m=Math.min(12,Math.floor(R*.9/T)),w=typeof here==='function'?here():'';return R>=16&&(w==='home'||w==='nhome'||w==='friend')?Math.min(16,Math.max(12,Math.floor(R*.55))):m;};
function prepLot(rec){const c=new V3(...rec.c).normalize(),ex=new V3(...rec.ex);ex.addScaledVector(c,-ex.dot(c)).normalize();const ez=new V3().crossVectors(ex,c);
  /* sink the flat lot only until the middle of its nearest edges sits just above the ground, so grass never rises over
     the floor anywhere along its border; the corners stand proud on their stone base, the middle dips into the planet
     (the ground there is pressed down to match) */
  const mid=T*Math.min(rec.w,rec.h)/2,sink=Math.max(0,Math.sqrt(R*R+mid*mid)-R-.03);return{c,ex,ez,w:rec.w,h:rec.h,k:1,s:sink};}  /* completely flat: the lot is a true plane touching the planet at its centre */
/* grid coords (corners run 0..w, 0..h) and height Y -> world */
function lp(F,gi,gj,Y,out=new V3()){const X=(gi-F.w/2)*T,Z=(gj-F.h/2)*T;return out.copy(F.c).multiplyScalar(R-(F.s||0)+Y).addScaledVector(F.ex,X).addScaledVector(F.ez,Z);}
const lotUp=(F,gi,gj,Y)=>lp(F,gi,gj,Y+1).sub(lp(F,gi,gj,Y)).normalize();
/* a direction on the planet -> lot coords (X,Z in metres from the lot centre) */
function lotLocal(F,dir){const dc=dir.dot(F.c);if(dc<=.2)return null;const pl=R-(F.s||0),q=dir.clone().multiplyScalar(pl/dc).addScaledVector(F.c,-pl);return{X:q.dot(F.ex),Z:q.dot(F.ez)};}
/* where a body actually is in a lot's frame: walls stand straight up the lot's normal, so use the real 3D point of your feet (not its shadow on the floor) */
function lotAt(F,d,y){const pl=R-(F.s||0),k=R+y;return{X:k*d.dot(F.ex),Z:k*d.dot(F.ez),H:k*d.dot(F.c)-pl};}
/* where the line from the planet's centre through d meets the lot's plane at height Y: grid coords and radial height */
function lotPlaneAt(F,d,Y){const dc=d.dot(F.c);if(dc<=.2)return null;const t=(R-(F.s||0)+Y)/dc;return{gi:t*d.dot(F.ex)/T+F.w/2,gj:t*d.dot(F.ez)/T+F.h/2,h:t-R};}
const insideLot=(F,dir,m)=>{const L=lotLocal(F,dir);return!!L&&Math.abs(L.X)<F.w*T/2+m&&Math.abs(L.Z)<F.h*T/2+m;};
function lotGeo(F,tiles,Y,gridUV,sub=2){const pos=[],uv=[],idx=[],p=new V3();let n=0;
  for(const[i,j]of tiles)for(let a=0;a<sub;a++)for(let b=0;b<sub;b++){
    for(const[u,v]of[[a/sub,b/sub],[(a+1)/sub,b/sub],[(a+1)/sub,(b+1)/sub],[a/sub,(b+1)/sub]]){lp(F,i+u,j+v,Y,p);pos.push(p.x,p.y,p.z);uv.push(gridUV?i+u:u,gridUV?j+v:v);}
    idx.push(n,n+3,n+2,n,n+2,n+1);n+=4;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}
const allTiles=F=>{const l=[];for(let i=0;i<F.w;i++)for(let j=0;j<F.h;j++)l.push([i,j]);return l;};
function frameOnLot(o,F,gi,gj,Y,r){
  const p=lp(F,gi,gj,Y),up=lotUp(F,gi,gj,Y),x=lp(F,gi+.5,gj,Y).sub(lp(F,gi-.5,gj,Y));x.addScaledVector(up,-x.dot(up)).normalize();
  o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,up,new V3().crossVectors(x,up)));
  o.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),r*Math.PI/2));o.position.copy(p);}
/* free placement: stand upright on the planet, facing f */
function freeFrame(o,dir,f,lift){const up=dir.clone().normalize(),z=f.clone();z.addScaledVector(up,-z.dot(up)).normalize();const x=new V3().crossVectors(up,z);
  o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,up,z));o.position.copy(up).multiplyScalar(R+lift);}

/* ---------- water: lakes (centre + radius in metres) and rivers (points + width in metres) ---------- */
const shoreF=(n,c)=>{const cx=c[0],cy=c[1],cz=c[2];let ex,ey,ez;if(Math.abs(cy)<.9){ex=cz;ey=0;ez=-cx;}else{ex=0;ey=-cz;ez=cy;}const el=Math.sqrt(ex*ex+ey*ey+ez*ez);ex/=el;ey/=el;ez/=el;
  const fx=cy*ez-cz*ey,fy=cz*ex-cx*ez,fz=cx*ey-cy*ex,th=Math.atan2(n.x*fx+n.y*fy+n.z*fz,n.x*ex+n.y*ey+n.z*ez),h=cx*12.9898+cy*78.233+cz*37.719;
  return 1+.17*Math.sin(2*th+h)+.1*Math.sin(3*th+h*1.7)+.05*Math.sin(5*th+h*2.3)+.04*Math.sin(n.x*7+cx*13+n.y*5)*Math.sin(n.z*6-n.x*4+cz*11);};
/* a river's points as they're drawn: the curve through them cuts corners a little, so it's that much narrower there (nothing beside a river ever gets wet);
   a last stretch too thin to hold water is left off, so it ends in a round tip and not in a strip of sand; and a point beyond each end, so the curve starts and stops on the real ends */
const RIV_PTS=new WeakMap();
function riverPts(rv){const c=RIV_PTS.get(rv);if(c&&c.R===R&&c.n===rv.length)return c.P;let P=rv.map(q=>[q[0],q[1],q[2],q[3]]);const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),MIN=.3;
  for(let e=0;e<2;e++){while(P.length>2&&P[P.length-2][3]<MIN)P.pop();const n=P.length,a=P[n-2],b=P[n-1];if(n>1&&b[3]<MIN&&a[3]>MIN)P[n-1]=mix(a,b,Math.max(.05,(a[3]-MIN)/(a[3]-b[3])));P.reverse();}
  if(P.length===1)P.push(P[0].slice());if(P.length===2)P.splice(1,0,mix(P[0],P[1],.5));
  const n=P.length,w=P.map((q,i)=>i&&i<n-1?Math.max(q[3]*.6,q[3]-Math.hypot(P[i-1][0]-2*q[0]+P[i+1][0],P[i-1][1]-2*q[1]+P[i+1][1],P[i-1][2]-2*q[2]+P[i+1][2])*R*.25):q[3]);P.forEach((q,i)=>q[3]=w[i]);
  P[0]=mix(P[1],P[0],2);P[n-1]=mix(P[n-2],P[n-1],2);/* a ball round all of it, to skip it quickly */const c0=[0,1,2].map(j=>P.reduce((a,q)=>a+q[j],0)/n);P.c=c0;P.r=Math.max(...P.map(q=>Math.hypot(q[0]-c0[0],q[1]-c0[1],q[2]-c0[2])+Math.max(0,q[3])/R));P.w=Math.max(...P.map(q=>q[3]));RIV_PTS.set(rv,{R,n:rv.length,P});return P;}
/* the middle of a river as it's drawn: [x,y,z,half width], n steps a piece */
function riverLine(rv,n=3){const P=riverPts(rv),out=[];for(let i=1;i+1<P.length;i++)for(let k=i>1?1:0;k<=n;k++){const t=k/n;out.push(P[i].map((b,j)=>{const a=(P[i-1][j]+b)/2,c=(b+P[i+1][j])/2;return a*(1-t)*(1-t)+2*b*t*(1-t)+c*t*t;}));}return out;}
/* wPr of the shader: what bedDepth needs to know about the spot waterDist was last asked for */
const WPR={D:1,s:1,z:1e3},WATER_K=new WeakMap();/* how round the joins of a world's water are (1; less where something stands in the corner between two shores: waterFit) */
function wJoin(m,d,k,D,s){const z=WPR.z,K=k*2.2;let e=.5+.5*(z-d)/K;e=e<0?0:e>1?1:e;e*=e*(3-2*e);WPR.D+=(D-WPR.D)*e;WPR.s+=(s-WPR.s)*e;const H=Math.max(K-Math.abs(z-d),0)/K;WPR.z=Math.min(z,d)-H*H*H*K/6;const h=Math.max(k-Math.abs(m-d),0)/k;return Math.min(m,d)-h*h*h*k/6;}
function waterDist(dir,W=state.water){if(!W)return 1e9;let m=1e3;const nx=dir.x,ny=dir.y,nz=dir.z,K=WATER_K.get(W)||1,cof=WU.uCof.value>.5;WPR.D=WPR.s=1;WPR.z=1e3;
  for(const L of W.lakes){let c=nx*L[0]+ny*L[1]+nz*L[2];c=c<-1?-1:c>1?1:c;const r=L[3],k=Math.min(3.5,Math.max(.5,r*.4))*K;if(Math.sqrt(2-2*c)*R-r*1.36>m+k*2.2)continue;const q=Math.acos(c);
    let f=cof?1:Math.min(1,q*R/r/.6);f*=f*(3-2*f);m=wJoin(m,q*R-r*(L[4]?1:1+(shoreF(dir,L)-1)*f)/* L[4]: a round basin (13c2) */,k,Math.max(.9,.85*r-.35),.95*r);}
  for(const rv of W.rivers){const P=riverPts(rv),ox=nx-P.c[0],oy=ny-P.c[1],oz=nz-P.c[2];if((Math.sqrt(ox*ox+oy*oy+oz*oz)-P.r)*R>m+(.9+2*P.w)*K)continue;let rm=1e3,rw=1;for(let i=1;i+1<P.length;i++){const A=P[i-1],B=P[i],C=P[i+1],gx=B[0]-A[0],gy=B[1]-A[1],gz=B[2]-A[2],hx=C[0]-B[0],hy=C[1]-B[1],hz=C[2]-B[2],vx=B[0]-nx,vy=B[1]-ny,vz=B[2]-nz,wm=Math.max(A[3],B[3],C[3]);
      if((Math.sqrt(vx*vx+vy*vy+vz*vz)-.5*Math.sqrt(Math.max(gx*gx+gy*gy+gz*gz,hx*hx+hy*hy+hz*hz)))*R-wm>Math.min(rm,m+(.9+2*wm)*K))continue;
      const px=vx-gx*.5,py=vy-gy*.5,pz=vz-gz*.5,bx=(hx-gx)*.5,by=(hy-gy)*.5,bz=(hz-gz)*.5,cx=gx+hx,cy=gy+hy,cz=gz+hz;let t=-(px*cx+py*cy+pz*cz)*2/(cx*cx+cy*cy+cz*cz||1);t=t<0?0:t>1?1:t;let qx,qy,qz;
      for(let j=0;;j++){qx=px+(gx+bx*t)*t;qy=py+(gy+by*t)*t;qz=pz+(gz+bz*t)*t;if(j===2)break;const dx=gx+2*bx*t,dy=gy+2*by*t,dz=gz+2*bz*t,dd=dx*dx+dy*dy+dz*dz||1;t-=(qx*dx+qy*dy+qz*dz)/Math.max(dd+2*(qx*bx+qy*by+qz*bz),.3*dd);t=t<0?0:t>1?1:t;}
      const a=(A[3]+B[3])*.5,c=(B[3]+C[3])*.5,w=(a+(B[3]-a)*t)*(1-t)+(B[3]+(c-B[3])*t)*t,d=Math.sqrt(qx*qx+qy*qy+qz*qz)*R-w;if(d<rm){rm=d;rw=w;}}
    if(rm<100)m=wJoin(m,rm,(.4+.9*rw)*K,.55+.7*rw,.95*rw);}
  return m;}
/* rounding the corner between two shores takes a little land away: not where the player has put something (older saves) */
function waterFit(st){const W=st.water;if(!W||W.sea||!(W.lakes.length+W.rivers.length))return 1;const P=[];
  for(const x of Object.values(st.items||{}))if(x.p&&!x.lot&&!isWild(x)&&x.type!=='wreck')P.push([new V3(...x.p).normalize(),(RAD[x.type]||.8)*.6]);
  for(const F of LF.values())for(let a=0;a<=8;a++)for(let b=0;b<=8;b++)if(a%8===0||b%8===0)P.push([lp(F,F.w*a/8,F.h*b/8,0).normalize(),.2]);
  let k=1;WATER_K.set(W,.001);const hard=P.map(q=>waterDist(q[0],W));for(;k>.01;k*=.5){WATER_K.set(W,k);if(!P.some((q,i)=>hard[i]>0&&waterDist(q[0],W)<Math.min(hard[i],q[1])-.05))break;}WATER_K.set(W,k);return k;}
/* random water for a world, kept clear of its lots and things; growing the planet adds more in the new space */
/* rivers narrow (and so get shallower) over their last stretch, ending as a thin creek */
function taperRiver(pts){const n=pts.length,w=Math.max(...pts.slice(1,4).map(q=>q[3]));
  pts.forEach((q,i)=>{const t=i/(n-1);if(t>.45)q[3]=w*Math.max(.06,Math.pow(1-(t-.45)/.55,1.3));});return pts;}
const FIB=Array.from({length:1500},(_,i)=>{const y=1-2*(i+.5)/1500,r=Math.sqrt(1-y*y),a=i*2.39996;return new V3(Math.cos(a)*r,y,Math.sin(a)*r);});
function genWater(st){
  const R0=(st.size||20)/2,keepR=R;R=R0;
  try{st.water=st.water||{lakes:[],rivers:[]};const W=st.water,sc=Math.sqrt(R0/10);
    /* things the planet grew itself (isWild) don't block water: they're cleared out of it afterwards (see waterMigrate) */
    const lots=Object.values(st.lots||{}).map(prepLot),things=Object.entries(st.items||{}).filter(([k,x])=>!x.lot&&!isWild(x)).map(([k,x])=>[new V3(...x.p),RAD[x.type]||.8]);
    const clear=(d,rad,lakes)=>{if(lots.some(F=>insideLot(F,d,rad)||d.angleTo(F.c)*R0<rad))return false;if(things.some(([p,rr])=>d.distanceTo(p)*R0<rad+rr))return false;
      if(lakes&&W.lakes.some(L=>d.angleTo(new V3(L[0],L[1],L[2]))*R0<rad+L[3]*1.35+1.2))return false;return true;};
    const nr=Math.min(8,2+Math.round(R0/8)),MINR=1.6;
    /* water covers a set share of the planet (each world picks 24-44% once). It comes as one middling lake (for the fish and the sea caves),
       a scatter of small lakes and ponds kept apart from each other, and rivers that wind off them, some running on into another lake */
    W.target=W.target||(.24+Math.random()*.2);
    const wet=new Uint8Array(FIB.length);let c=0;
    const add=part=>{let k=0;FIB.forEach((d,i)=>{if(!wet[i]&&waterDist(d,part)<0)k++;});return k/FIB.length;};
    const mark=part=>{FIB.forEach((d,i)=>{if(!wet[i]&&waterDist(d,part)<0){wet[i]=1;c+=1/FIB.length;}});};
    const lakeTo=(goal,big)=>{for(let k=0;k<600&&c<goal&&W.lakes.length<MAXL;k++){const d=new V3().randomDirection(),
        rr=big&&!W.lakes.length?Math.max(4.2,(.28+Math.random()*.08)*R0):Math.max(MINR,(.09+Math.pow(Math.random(),1.6)*.15)*R0);
      if(!clear(d,rr*1.36+.8,true))continue;const L=[...d.toArray(),rr],part={lakes:[L],rivers:[]};
      /* about half get a second, overlapping lobe so they come out kidney- or peanut-shaped rather than round */
      if(W.lakes.length+1<MAXL&&Math.random()<.55){let t=new V3().randomDirection();t.addScaledVector(d,-t.dot(d)).normalize();const r2=rr*(.5+Math.random()*.3),
        d2=d.clone().applyAxisAngle(new V3().crossVectors(d,t).normalize(),rr*(.75+Math.random()*.35)/R0);if(clear(d2,r2*1.36+.8,false))part.lakes.push([...d2.toArray(),r2]);}
      if(c+add(part)>W.target+.03)continue;W.lakes.push(...part.lakes);mark(part);}};
    mark(W);/* a planet that grew already has water: count it */
    lakeTo(W.target*.55,true);
    for(let k=0;k<200&&W.rivers.length<nr&&c<W.target-.02;k++){
      if(!W.lakes.length)break;const i0=(Math.random()*W.lakes.length)|0,L0=W.lakes[i0];let p=new V3(L0[0],L0[1],L0[2]);
      let h=new V3().randomDirection();h.addScaledVector(p,-h.dot(p)).normalize();const w=(.4+Math.random()*.35)*sc,pts=[];let joined=false;
      for(let q=0;q<24;q++){const li=W.lakes.findIndex(l=>p.angleTo(new V3(l[0],l[1],l[2]))*R0<l[3]*.9);
        if(li>=0&&li!==i0&&q>2){pts.push([...p.toArray(),w]);joined=true;break;}/* reached another lake: it flows in */
        if(li<0&&!clear(p,w+.7,false))break;pts.push([...p.toArray(),w*(q===0?1.4:1)]);
        h.applyAxisAngle(p,(Math.random()-.5)*.8);const ax=new V3().crossVectors(p,h).normalize(),st2=1.5*sc/R0;p=p.clone().applyAxisAngle(ax,st2).normalize();h.applyAxisAngle(ax,st2);h.addScaledVector(p,-h.dot(p)).normalize();}
      if(pts.length<(joined?5:10)||(MAXRV-W.rivers.reduce((a,r)=>a+r.length+1,0))<=pts.length+1)continue;
      const rv=joined?pts:taperRiver(pts),part={lakes:[],rivers:[rv]};if(c+add(part)>W.target+.03)continue;W.rivers.push(rv);mark(part);}
    lakeTo(W.target*.85,false);
    /* now and then two neighbouring lakes are joined by a short, slightly bent channel, a bit narrower in the middle */
    const ctr=L=>new V3(L[0],L[1],L[2]),pairs=[];
    W.lakes.forEach((A,i)=>W.lakes.forEach((B,j)=>{if(j<=i)return;const gap=ctr(A).angleTo(ctr(B))*R0-A[3]-B[3];if(gap>.5&&gap<Math.max(5,R0*.45))pairs.push([gap,A,B]);}));
    pairs.sort((a,b)=>a[0]-b[0]);const linked=new Set();
    for(const[gap,A,B]of pairs){if(c>=W.target-.01)break;if(Math.random()>=(linked.has(A)&&linked.has(B)?.15:.6))continue;/* most first links happen, a second one for a lake rarely */
      const a=ctr(A),b=ctr(B),ab=a.angleTo(b),ax=new V3().crossVectors(a,b).normalize(),p0=a.clone().applyAxisAngle(ax,A[3]*.75/R0),p2=a.clone().applyAxisAngle(ax,ab-B[3]*.75/R0);
      const mid=p0.clone().add(p2).normalize(),side=new V3().crossVectors(mid,ax).normalize(),p1=mid.clone().addScaledVector(side,(Math.random()-.5)*.7*gap/R0).normalize();
      const len=p0.angleTo(p2)*R0,n=Math.max(3,Math.min(9,Math.ceil(len/(1.3*sc)))),w=(.35+Math.random()*.45)*sc,pts=[];let ok=true;
      for(let i=0;i<=n;i++){const t=i/n,q=p0.clone().multiplyScalar((1-t)*(1-t)).addScaledVector(p1,2*t*(1-t)).addScaledVector(p2,t*t).normalize();
        const inLake=W.lakes.some(l=>q.angleTo(ctr(l))*R0<l[3]*.8);if(!inLake&&!clear(q,w+.6,false)){ok=false;break;}pts.push([...q.toArray(),w*(1-.35*Math.sin(Math.PI*t))]);}
      if(!ok||(MAXRV-W.rivers.reduce((s2,r)=>s2+r.length+1,0))<=pts.length+1)continue;
      const part={lakes:[],rivers:[pts]};if(c+add(part)>W.target+.03)continue;W.rivers.push(pts);mark(part);linked.add(A);linked.add(B);}
    lakeTo(W.target,false);
    /* out of room for more lakes before reaching the share: let the small ones spread a little */
    for(let k=0;k<12&&c<W.target-.02;k++){W.lakes.forEach((L,i)=>{if(i)L[3]*=1.06;});wet.fill(0);c=0;mark(W);}
  }finally{R=keepR;}
}
/* an older world gets the new water: wild things the water now covers go, and the planet grows fresh ones on the land it gained */
function waterMigrate(st){st.water={v:6,lakes:[],rivers:[]};genWater(st);const R0=(st.size||20)/2,keepR=R;R=R0;
  try{for(const[k,x]of Object.entries(st.items||{}))if(!x.lot&&isWild(x)&&waterDist(new V3(...x.p),st.water)<(x.type==='pine'||x.type==='boulder'?(RAD[x.type]||.8)+.3:.2))delete st.items[k];}finally{R=keepR;}
  topUpNature(st);}
/* the ground sits just under a lot's floor; at grazing angles the depth buffer can't tell them apart and the ground flickers
   through in thin slivers, so the ground is drawn a hair further back than it really is */
planetMat.polygonOffset=true;planetMat.polygonOffsetFactor=2;planetMat.polygonOffsetUnits=6;
/* the shader has room for 24 lots (it presses the ground down and hides it under each one). A planet with more (the market planet
   has ~170) sends the 24 nearest the camera, refreshed as you move (lotNearTick, 13e): a lot it didn't know about had the ground
   poking up through its floor */
var LOT_PICK=null;/* a far copy says itself which lots get their ground pressed (buildMini, 14) */
function lotsNearest(){if(LOT_PICK)return LOT_PICK;const all=[...LF.values()];if(all.length<=24)return all;const f=(typeof camera!=='undefined'?camera.position.clone():new V3(0,1,0)).normalize();
  return all.map(F=>[F,F.c.dot(f)]).sort((a,b)=>b[1]-a[1]).slice(0,24).map(x=>x[0]);}
function uploadLots(){const U=planetMat.uniforms;let n=0;for(const F of lotsNearest()){if(n>=24)break;U.uLotC.value[n].set(F.c.x,F.c.y,F.c.z,F.s||0);U.uLotX.value[n].set(F.ex.x,F.ex.y,F.ex.z,F.w*T/2);U.uLotH.value[n].set(F.h*T/2,0,F.pit||0,0);n++;}/* z: how deep its lowest tile is dug (12w3) */
  let FS=null;try{FS=fillShapes;}catch(e){}
  if(FS)for(const S of FS.values()){if(n>=24||S.levels[0]!==0)continue;const c=S.at(.5,.5,0).normalize(),ex=S.at(1,.5,0).sub(S.at(0,.5,0));ex.addScaledVector(c,-ex.dot(c));ex.normalize();const ez=new V3().crossVectors(ex,c);
    /* the floor follows the planet, so press the ground to a set height under it (measured in the shader's own projection) */
    let hmin=1e9,hw=0,ln=0;for(let a=0;a<=4;a++)for(let b=0;b<=8;b++){const u=a/4,v=b/8;hmin=Math.min(hmin,S.hAt(u,v,.04));const d=S.at(u,v,0).normalize(),dc=d.dot(c);if(dc<.3)continue;const q=d.clone().multiplyScalar(1/dc).sub(c).multiplyScalar(R);hw=Math.max(hw,Math.abs(q.dot(ex)));ln=Math.max(ln,Math.abs(q.dot(ez)));}
    const depth=-(hmin-.12);U.uLotC.value[n].set(c.x,c.y,c.z,depth);U.uLotX.value[n].set(ex.x,ex.y,ex.z,hw*(R-depth)/R);U.uLotH.value[n].set(ln*(R-depth)/R+.05,1,0,0);n++;}
  U.uLotN.value=n;}
function uploadWater(){const W=state.water||{lakes:[],rivers:[]},U=planetMat.uniforms;U.uR.value=R;U.uWk.value=waterFit(state);
  W.lakes.slice(0,MAXL).forEach((L,i)=>U.uL.value[i].set(L[0],L[1],L[2],(L[4]?-1:1)*L[3]/R));U.uLN.value=Math.min(MAXL,W.lakes.length);
  let n=0;for(const rv of W.rivers){const P=riverPts(rv);if(n+P.length+1>MAXRV)break;U.uRv.value[n++].set(...P.c,-(P.length*10+P.r));for(const q of P)U.uRv.value[n++].set(q[0],q[1],q[2],q[3]/R);}U.uRN.value=n;}
/* the planet's triangles are up to .55 m wide on a big planet: along the shores each is cut in four (and its neighbours to match), twice, so the banks and the water's
   edge are smooth lines. Only this world's own ground; the far copies keep the plain ball. Called when the water or the planet's size changed (rebuild, 04) */
const SHORE_G={wait:true/* starting: behind the title (titleJob, 13pa) */,key:'',geo:null,pre:null,it:null,ik:''};
/* what decides the shape: the planet's size, its water, and how round the joins are (waterFit) */
function shoreKey(st,Rf){const W=st.water;return Rf<200&&W&&!W.sea&&!st.bolV&&!st.magV&&!st.mecV&&!st.inkV&&W.lakes.length+W.rivers.length>0?Rf+JSON.stringify([W.lakes,W.rivers,WATER_K.get(W)||1]):'';}
function shoreMesh(){const key=shoreKey(state,R),old=SHORE_G.geo;if(key===SHORE_G.key){if(key)planet.geometry=old;return;}
  const pre=SHORE_G.pre,mine=key&&pre&&pre.key===key;SHORE_G.key=key;SHORE_G.geo=null;
  if(!key)planet.geometry=planetGeo(R);else if(mine){SHORE_G.geo=planet.geometry=pre.geo;SHORE_G.pre=null;}
  /* arriving somewhere and not ready: the plain ball, until the landing has it (shoreWork) */else if(SHORE_G.wait||typeof LND!=='undefined'&&LND&&LND.defer){planet.geometry=planetGeo(R);SHORE_G.key='?';}
  else{const it=shoreJob(state.water,R);for(;;){const r=it.next();if(r.done){SHORE_G.geo=planet.geometry=r.value;break;}}}
  if(old)old.dispose();}
/* seconds of work on a big planet: a little a frame, on the way there (worldWork, 13pa) and while landing. True when it's there */
function shoreWork(st,ms){const Rf=(st.size||20)/2,key=shoreKey(st,Rf),G=SHORE_G,t=performance.now(),here=st===state;if(!key||G.key===key||G.pre&&G.pre.key===key){if(here&&G.key==='?')shoreMesh();return true;}
  if(!here&&WU.uCof.value>.5)return true;/* Bolon's pond has other rules: once you've left */if(!G.it||G.ik!==key){G.it=shoreJob(st.water,Rf);G.ik=key;}
  let r;miniCtx(st,[],()=>{do r=G.it.next();while(!r.done&&performance.now()-t<ms);});if(!r.done)return false;
  if(G.pre)G.pre.geo.dispose();G.pre={key,geo:r.value};G.it=null;if(here)shoreMesh();return true;}
function*shoreJob(W,R){let p=planetSoup(R),out,lo=-1.2,hi=.3;const v=new V3();let lx=9e9,ly=0,lz=0,ld=0;
  /* near the shore? A spot far from it answers for those round it */
  const near=(x,y,z)=>{const g=Math.sqrt((x-lx)*(x-lx)+(y-ly)*(y-ly)+(z-lz)*(z-lz))*1.7;if(ld-g>hi||ld+g<lo)return false;v.set(x,y,z).normalize();ld=waterDist(v,W);lx=x;ly=y;lz=z;return ld<hi&&ld>lo;};
  const M=[0,0,0,0,0,0,0,0,0],mid=(o,a,b,k)=>{for(let c=0;c<3;c++)M[k*3+c]=(p[o+a*3+c]+p[o+b*3+c])*.5;return near(M[k*3],M[k*3+1],M[k*3+2]);};
  for(let go=2;go--;p=out,lo=-.6,hi=.1){out=[];lx=9e9;ld=0;for(let o=0;o<p.length;o+=9){if(o%5400===0)yield;const e=[mid(o,0,1,0),mid(o,1,2,1),mid(o,2,0,2)],n=e[0]+e[1]+e[2],V=k=>out.push(p[o+k*3],p[o+k*3+1],p[o+k*3+2]),N=k=>out.push(M[k*3],M[k*3+1],M[k*3+2]);
    if(!n){V(0);V(1);V(2);}else if(n===3){V(0);N(0);N(2);N(0);V(1);N(1);N(2);N(1);V(2);N(0);N(1);N(2);}
    else if(n===1){const k=e.indexOf(true),a=k,b=(k+1)%3,c=(k+2)%3;V(a);N(k);V(c);N(k);V(b);V(c);}
    else{const k=e.indexOf(false),a=k,b=(k+1)%3,c=(k+2)%3;/* edge a-b is whole */V(c);N(c);N(b);V(a);V(b);N(b);V(a);N(b);N(c);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(out,3));g.boundingSphere=new THREE.Sphere(new V3(),R*1.4);return g;}
