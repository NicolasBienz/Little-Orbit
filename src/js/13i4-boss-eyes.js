/* ---------- the Red Monster's eyes (13i4) ----------
   Eight real ones (the places, sizes and what a blow does are 13i's: e.c, e.r, e.n, e.ex, e.ez, e.shut; these take the place of its plain balls and shells). Everything is in "eye angles": b = sideways (ex), a = up (ez) from straight
   out of the socket, so the lids' edges run from corner to corner and slide round the ball as real ones do (BE_LID, the same formula for the lids, the ball under them and the plaster).
   - The ball (beBall): a clear cornea bulging over an iris that lies deep behind it: the look through it is bent and followed down to the iris (BE_EYE), so from the side you see into it. Fibres, pits and flecks from a picture
     painted once by the graphics card (beIris), veins from a canvas (beVeins). Shiny and wet, a tear line on the lower lid, the upper lid's shadow, a pupil that opens and closes.
   - The lids (beLids): one mesh an eye with thickness, a fold, warts, lashes, the pink corner, and the plaster cross that shows once he's shut for good. They bulge over the cornea as it turns under them.
   - Life (bossEyes): e.V = its numbers now {up, lo margins, sl slant, pu pupil, ...}. Small jumps of the look, blinks one by one, squinting at somebody near with a tool, wide with fright when a neighbour is hit, narrow pupils when his hands
     strike, veins and slant with BOSS.anger. A blow: beSplat (drops), swollen, bruised, twitching, tears.
   BOSS.anger 0..1 comes from 13i3 (until then: shut eyes / 7). */
const BE_TI=.66,BE_A={up:.86,lo:-.90,shut:-.24};
/* margins of the lids; b 0 = the middle, corners at ±1.24 */
const BE_LID=`uniform float uAu,uAl,uSl,uIn,uSk,uSw,uShut,uSeed;uniform vec3 uLk;
float beK(float b){return pow(clamp(1.-pow(abs(b)/1.24,2.3),0.,1.),.62);}
float beU(float b){return mix(-.05,uAu-uSl*(.42+.75*uIn*uSk*sin(b)),beK(b));}
float beL(float b){return mix(-.05,uAl+uSl*.10,beK(b));}
vec3 beD(float b,float a){return vec3(sin(b),cos(b)*sin(a),cos(b)*cos(a));}`;
const BE_NOISE=`float bh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float bn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(bh(i),bh(i+vec3(1,0,0)),f.x),mix(bh(i+vec3(0,1,0)),bh(i+vec3(1,1,0)),f.x),f.y),mix(mix(bh(i+vec3(0,0,1)),bh(i+vec3(1,0,1)),f.x),mix(bh(i+vec3(0,1,1)),bh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/* ---- the pictures ---- */
var BE_TX=null;
/* across: round the iris, up: from the pupil's edge to the rim. r fibres, g pits, b flecks, a the frill round the pupil */
function beIris(rt){rt=rt||new THREE.WebGLRenderTarget(1024,256,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,depthBuffer:false});rt.texture.anisotropy=4;
  const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,w),b=mod(i.x+1.,w);return mix(mix(h(vec2(a,i.y)),h(vec2(b,i.y)),f.x),mix(h(vec2(a,i.y+1.)),h(vec2(b,i.y+1.)),f.x),f.y);}
    float rg(vec2 p,float w){return 1.-abs(2.*n(p,w)-1.);}
    void main(){float u=v.x,y=v.y,wv=n(vec2(u*22.,y*3.),22.)-.5,w2=n(vec2(u*9.,y*2.+7.),9.)-.5;
      float f1=pow(rg(vec2(u*96.+wv*3.2*y,y*1.7),96.),2.2),f2=pow(rg(vec2(u*210.+wv*5.*y,y*3.1+3.),210.),1.7),f3=n(vec2(u*420.,y*6.),420.);
      float f=f1*.55+f2*.35+f3*.16;f*=.72+.5*n(vec2(u*14.,y*1.5+9.),14.);
      float cq=rg(vec2(u*17.+w2*1.6,y*3.2+1.5),17.),pit=smoothstep(.70,.97,n(vec2(u*24.+w2*2.,y*4.4+20.),24.))*smoothstep(.10,.24,y)*smoothstep(.86,.6,y);pit=max(pit,.55*smoothstep(.93,1.,cq)*smoothstep(.3,.5,y)*smoothstep(.95,.7,y));
      float fl=smoothstep(.86,.93,n(vec2(u*58.,y*9.+40.),58.))*smoothstep(.15,.4,y);
      float edge=.25+.10*(n(vec2(u*30.,1.),30.)-.5)+.06*(n(vec2(u*70.,2.),70.)-.5),co=exp(-pow((y-edge)/.07,2.));
      gl_FragColor=vec4(clamp(f+co*.28,0.,1.),pit,fl,co);}`});
  const s=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m),c=new THREE.Camera(),o=renderer.getRenderTarget(),tm=renderer.toneMapping;q.frustumCulled=false;s.add(q);renderer.toneMapping=THREE.NoToneMapping;renderer.setRenderTarget(rt);renderer.render(s,c);renderer.setRenderTarget(o);renderer.toneMapping=tm;m.dispose();q.geometry.dispose();return rt;}
/* the picture lies only on the graphics card: if the card lost it (or nothing could be drawn when it was made) it's painted again. Asked on arrival, when a fight starts and when the card comes back */
var BE_BAD=0;
function beIrisOk(){const T=BE_TX;if(!T||renderer.getContext().isContextLost())return;const p=new Uint8Array(32);renderer.readRenderTargetPixels(T.rt,500,64,8,1,p);let s=0;for(const v of p)s+=v;if(s)return;BE_BAD=(BE_BAD||0)+1;beIris(T.rt);}
renderer.domElement.addEventListener('webglcontextrestored',()=>setTimeout(()=>{try{beIrisOk();}catch(e){console.error('iris',e);}},300));
/* across: round the look, up: from the look's pole (top) backwards. r the thick veins, g the hairs, b stains */
function beVeins(){const W=1024,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,W,H);let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;x.globalCompositeOperation='lighter';x.lineCap='round';
  for(let i=0;i<46;i++){const px=rnd()*W,py=H*(.24+.4*rnd()),r=30+rnd()*70;for(const o of[-W,0,W]){const g=x.createRadialGradient(px+o,py,0,px+o,py,r);g.addColorStop(0,`rgba(0,0,${70+rnd()*60|0},.8)`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px+o-r,py-r,2*r,2*r);}}
  const grow=(px,py,a,w,len,thick)=>{let k=0;while(k++<len&&w>.35&&py>H*.215){const nx=px+Math.cos(a)*7,ny=py+Math.sin(a)*7,v=Math.min(255,90+w*48)|0;x.strokeStyle=thick?`rgb(${v},0,0)`:`rgb(0,${Math.min(255,v+50)},0)`;x.lineWidth=w;for(const o of[-W,0,W]){x.beginPath();x.moveTo(px+o,py);x.lineTo(nx+o,ny);x.stroke();}
      px=nx;py=ny;a+=(rnd()-.5)*.75;a+=(-Math.PI/2-a)*.07;w*=thick?.972:.985;if(rnd()<(thick?.13:.10))grow(px,py,a+(rnd()<.5?-1:1)*(.4+rnd()*.6),w*.66,len-k,thick&&w>1.6);}};
  for(let i=0;i<17;i++)grow((i+rnd()*.8)/17*W,H*(.60+.1*rnd()),-Math.PI/2+(rnd()-.5)*.8,2.6+rnd()*2.4,60,true);
  for(let i=0;i<62;i++)grow(rnd()*W,H*(.36+.26*rnd()),-Math.PI/2+(rnd()-.5)*1.6,.9+rnd()*.7,40,false);
  const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.anisotropy=4;t.flipY=false;return t;}
/* ---- the ball ---- */
const BE_EYE=`uniform sampler2D uIr,uVe;uniform mat3 uRot;uniform float uPu,uAng,uPain;uniform vec3 uSun;uniform vec3 uTint;varying vec3 vP,vV,vNo;float beWet,beOcc,beTear,beIrL;${BE_NOISE}${BE_LID}
  /* where the iris is; beIrL = the light of its own it gets: sky gathered by the cornea, or the lids' shade swallows it */float co0(float th){return 1.-smoothstep(${(BE_TI-.055).toFixed(3)},${(BE_TI+.075).toFixed(3)},th);}
  vec3 beCol(){vec3 P=vP,V=normalize(vV),N=normalize(vNo);float len=length(P),th=acos(clamp(P.y/len,-1.,1.));
    /* the white: cream, yellower and pinker towards the back, stains, veins with a soft red halo */
    float fu=atan(P.z,P.x)/6.28318+uSeed*.137,lv=log2(max(length(fwidth(P))*170.,1.));vec3 ve=textureLod(uVe,vec2(fu,th/3.14159),lv).rgb,vb=textureLod(uVe,vec2(fu,th/3.14159),lv+3.5).rgb;
    float bk=smoothstep(.75,1.75,th),A=clamp(uAng+uPain*.5,0.,1.);
    vec3 c=mix(vec3(.94,.80,.54),vec3(.88,.56,.34),bk*.8);c=mix(c,vec3(.80,.62,.30),vb.b*.75);c*=.96+.08*bn(P*9.);
    c=mix(c,vec3(.80,.28,.22),clamp((vb.r*1.5+vb.g*A*1.2)*(.30+.70*A)+.16*A,0.,.75));
    c=mix(c,vec3(.52,.035,.03),clamp(smoothstep(.10,.75,ve.r)*(.62+.5*A)+smoothstep(.12,.7,ve.g)*(.50+.70*A),0.,.95)*smoothstep(${(BE_TI+.02).toFixed(2)},.95,th));
    /* through the cornea down to the iris: a shallow bowl, its rim at the angle TI */
    const float RI=${Math.sin(BE_TI).toFixed(4)},H0=${(Math.cos(BE_TI)-.06).toFixed(4)};vec3 rd=refract(-V,N,.745);rd.y=min(rd.y,-.14);float hh=H0,tt;vec3 q=P;for(int i=0;i<3;i++){tt=max(0.,(hh-P.y)/rd.y);q=P+rd*tt;hh=H0-.13*max(0.,1.-dot(q.xz,q.xz)/(RI*RI));}
    float ro=length(q.xz)/RI,an=atan(q.z,q.x),sp=uPu*(1.+.012*sin(an*7.+uSeed)+.007*sin(an*17.)),y=clamp((ro-sp)/(1.-sp),0.,1.),li=log2(max(length(fwidth(q.xz))*230.,1.));
    vec4 f=textureLod(uIr,vec2(an/6.28318+uSeed*.31,y),li);
    vec3 dk=uTint*vec3(.10,.13,.22),md=uTint*.62,lt=mix(uTint*1.75,vec3(.62,.72,.24),.28),ir=mix(dk,md,smoothstep(.10,.52,f.r));ir=mix(ir,lt,smoothstep(.46,1.,f.r)*.80);/* two fibre layers: the front one throws its shadow on the one behind */{float s2=textureLod(uIr,vec2(an/6.28318+uSeed*.31+.004,y+.02),li).r;ir*=1.-.50*smoothstep(.05,.45,s2-f.r);}/* furrows round the iris where it folds */{float fw=.5+.5*sin((ro+.020*(bn(vec3(q.xz*7./RI,uSeed))-.5)*3.)*46.);ir*=1.-.20*pow(fw,5.)*smoothstep(.42,.62,ro);}
    ir=mix(ir,vec3(.52,.27,.035)*(.30+1.05*f.r),clamp(smoothstep(.34,.02,y)*.8+f.a*.45,0.,.9));ir*=1.-.84*f.g;ir=mix(ir,vec3(.40,.20,.04),f.b*.7);
    ir*=mix(1.,.05,smoothstep(.68+.05*(f.r-.5),.97,ro));ir*=.62+.38*smoothstep(0.,.12,y);
    /* the light that comes in on one side gathers on the other; the side it comes from lies in shade */
    vec2 lq=uSun.xz,qd=q.xz/RI;float cs=dot(qd,lq);ir*=clamp(1.05-cs*.85,.62,2.);
    /* the ring of light the bulging cornea throws on the far side */ir+=lt*(.15+1.1*f.r)*pow(max(0.,-cs/max(.2,length(lq))),2.)*exp(-pow((ro-.74)/.17,2.))*.65;beIrL=co0(th)*(1.-smoothstep(sp+.03,sp,ro));
    float pp=smoothstep(sp+.018+.4*fwidth(ro),sp-.006,ro);ir=mix(ir,vec3(.10,.045,.02),smoothstep(sp+.055,sp,ro)*.8);ir=mix(ir,vec3(.004,.002,.003)+vec3(.022,.002,.002)*smoothstep(.93,1.,V.y),pp);
    float co=1.-smoothstep(${(BE_TI-.055).toFixed(3)},${(BE_TI+.075).toFixed(3)},th);c=mix(c,vec3(.10,.11,.07),.62*exp(-pow((th-${(BE_TI+.02).toFixed(2)})/.075,2.)));c=mix(c,ir,co);
    /* under the lids: shade, the wet line on the lower one, pink corners */
    vec3 E=normalize(uRot*P);float b=asin(clamp(E.x,-1.,1.)),a=atan(E.y,E.z),du=beU(b)-a,dl=a-beL(b);beOcc=mix(.24,1.,smoothstep(-.03,.36,du))*mix(.55,1.,smoothstep(-.02,.16,dl))*mix(.6,1.,smoothstep(1.24,.95,abs(b)));
    c=mix(c,vec3(.78,.42,.36),smoothstep(.45,1.05,abs(b))*.40);c=mix(c,vec3(.62,.13,.11),smoothstep(.84,1.18,abs(b))*.80);c=mix(c,vec3(.74,.26,.21),smoothstep(.13,.0,min(du,dl))*.55);
    beTear=smoothstep(.062,.03,dl)*smoothstep(-.03,.0,dl);beWet=co;return c;}`;
function beBallGeo(){const g=new THREE.SphereGeometry(1,56,40),P=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const t=Math.acos(Math.max(-1,Math.min(1,v.y)))/(BE_TI+.10);v.multiplyScalar(1+(t<1?.125*Math.pow(1-t*t,1.35):0));P.setXYZ(i,v.x,v.y,v.z);}
  g.computeVertexNormals();/* the seam and the pole */const N=g.attributes.normal,W=57;for(let j=0;j<=40;j++){const a=j*W,b=a+56;v.set(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();if(j===0)v.set(0,1,0);N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z);if(j===0)for(let i=0;i<W;i++)N.setXYZ(i,0,1,0);}return g;}
function beBallMat(U){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.07,metalness:0});m.defines={...m.defines,NOSNOW:1};
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader='varying vec3 vP,vV,vNo;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vNo=normal;vV=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz-position;');
    sh.fragmentShader=BE_EYE+'\n'+sh.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb=beCol()*beOcc;').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.20+.12*bn(vP*14.),.035,max(beWet,beTear));')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 w=vec3(bn(vP*26.),bn(vP*26.+9.),bn(vP*26.+17.))-.5;normal=normalize(normal+w*.075*(1.-beWet)+w*.022*beWet+vec3(0.,.55,.1)*beTear);}')
      .replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.06,.93,.90),.4);outgoingLight+=beIrL*diffuseColor.rgb/max(beOcc,.3)*(.05+min(1.,reflectedLight.indirectDiffuse.r/max(diffuseColor.r,.02))*.48);{vec3 rr=reflect(-normalize(vViewPosition),normal);vec2 wq=rr.xy/max(.25,1.+rr.z)-vec2(-.30,.40);wq.x+=wq.y*.28;float ww=(1.-smoothstep(.105,.150,abs(wq.x)))*(1.-smoothstep(.13,.19,abs(wq.y)));ww*=.86+.14*bn(vP*18.);vec2 w2=rr.xy/max(.25,1.+rr.z)-vec2(.33,-.36);ww+=.30*(1.-smoothstep(.02,.075,length(w2*vec2(1.,1.5))));outgoingLight+=ww*beWet*beOcc*vec3(.62,.66,.70)*(reflectedLight.indirectDiffuse.b/max(diffuseColor.b,.04)*.55+.10);}outgoingLight+=beTear*vec3(.22,.20,.19)*beOcc*(reflectedLight.indirectDiffuse.g*1.6+.05);\n#include <opaque_fragment>');};
  m.customProgramCacheKey=()=>'bosseyeball';return m;}
/* ---- the lids ---- aT = v (0 the edge .. 1 back in the head; plaster and corner: the angle a itself), da (moved by this angle), rr (height over the ball in lid thicknesses), aK = side ±1 skin, ±2 lash, 3 plaster, 4 the pink corner */
const BE_LIDV=`attribute vec4 aT;attribute float aK;varying vec4 vL;varying float vKi;varying vec3 vE;${BE_NOISE}${BE_LID}
  float beW(float b,float v){float s=0.;for(int i=0;i<5;i++){float k=float(i)*7.3+uSeed*3.1,cb=(fract(sin(k*12.9)*437.)-.5)*1.9,cv=.18+.62*fract(sin(k*78.2)*437.),r=.05+.05*fract(sin(k*3.7)*91.);float d=length(vec2(b-cb,(v-cv)*1.35))/r;s=max(s,r*.75*sqrt(max(0.,1.-d*d)));}return s;}
  vec3 beP(float b,vec4 T,float K){float ak=abs(K),s=sign(K),a,rr=T.z,R=1.;if(ak>1.5&&ak<2.5&&rr>1.)rr=1.+(rr-1.)*(1.-uShut*mix(1.,.5,smoothstep(.85,1.05,abs(b))));/* flat under the plaster */
    if(ak>2.5){a=T.x;vec3 d=beD(b,a);if(ak<3.5){if(uShut<.5)return vec3(0.);R=1.13+uSw*.17*beK(b*.8)+.09*exp(-dot(d-uLk,d-uLk)/.28)+rr;return d*R;}return d*(1.+rr);}
    float m=s>0.?beU(b):beL(b),e=s*2.05,v=T.x;a=mix(m,e,min(v,1.))+max(v-1.,0.)*1.5*s+T.y*s;vec3 d=beD(b,a);
    float op=clamp((m*s+.1)/.95,0.,1.),th=.085+.03*(s>0.?beK(b):0.);
    float body=.95*th*(1.+.35*v)+.075*exp(-pow((v-.42)/.13,2.))*(s>0.?mix(.55,1.,beK(b)):.55)*(.45+.55*op)-.055*exp(-pow((v-.235)/.045,2.))*(s>0.?1.:.6)*(.55+.45*op)-.028*exp(-pow((v-.60)/.05,2.));
    body+=(bn(vec3(b*5.,v*8.,uSeed))-.5)*.030*smoothstep(0.,.2,v)+beW(b*s+s*.3,v)*step(.05,v);body+=uSw*(.17*beK(b*.8)*smoothstep(1.,.1,v)+.03*sin(b*7.+uSeed)*smoothstep(0.,.3,v));body=max(body*smoothstep(1.02,.70,v),.03);
    R=1.+body*min(rr,1.)+max(0.,rr-1.)*th;R+=.115*exp(-dot(d-uLk,d-uLk)/.20)*smoothstep(1.,.5,v);return d*R;}
  vec3 beN(float b,vec4 T,float K){float e=.012;vec4 T1=T,T0=T;vec3 x=beP(b+e,T,K)-beP(b-e,T,K);if(T.w>.5&&abs(K)<1.5){T1.y+=e*cos(T.w-1.)*0.;}T1.x+=e;T0.x-=(abs(K)<1.5&&T.x<e)?0.:e;vec3 y=beP(b,T1,K)-beP(b,T0,K);vec3 n=cross(x,y)*(abs(K)<1.5?sign(K):1.);return length(n)>1e-9?normalize(n):vec3(0.,0.,1.);}`;
/* T.w: for the rounded edge, the angle of its little curve (1 = none): the normal there leans over from facing the opening (0) to outwards */
function beLidGeo(){const P=[],T=[],K=[],I=[];const put=(b,t,k)=>{P.push(b,0,0);T.push(...t);K.push(k);return K.length-1;};
  for(const s of[1,-1]){const nb=34,V=[[0,.10,.0,0],[0,.02,.02,0],[0,-.018,.25,.35],[0,-.020,.62,.7],[0,-.004,.94,1.2]];for(const v of[.022,.06,.11,.16,.20,.235,.27,.32,.38,.44,.51,.57,.61,.66,.74,.84,1,1.3,1.62])V.push([v,0,1,1.571]);
    const row=[];for(const v of V){const r=[];for(let i=0;i<=nb;i++){const u=i/nb*2-1;r.push(put(Math.sign(u)*Math.pow(Math.abs(u),.92)*1.5,v,s));}row.push(r);}
    for(let j=0;j<row.length-1;j++)for(let i=0;i<nb;i++){const a=row[j][i],b=row[j][i+1],c=row[j+1][i],d=row[j+1][i+1];s>0?I.push(a,b,d,a,d,c):I.push(a,d,b,a,c,d);}
    /* lashes: many thin ones, curled, long and short by turns, some leaning on their neighbours */const nl=s>0?27:17;for(let q=0;q<nl;q++){const u=(q+.5)/nl*2-1,h=(q*37%10)/10,h2=(q*53%17)/17,b=u*1.02+.018*Math.sin(q*5.1),w=(s>0?.0155:.0105)*(.8+.4*h2),L=(s>0?1.25:.62)*(1-.30*u*u)*(q%2?1:.70)*(.80+.4*h),tb=b+u*.20+(h2-.5)*.085;
      const R3=[[0,1,.62,-.012],[.30,.92,1+.62*L,-.034],[.62,.66,1+1.38*L,-.030]].map(([q2,wd,rr,da])=>{const g=[];for(let c=0;c<5;c++){const a=c/5*6.283;g.push(put(b+(tb-b)*q2*q2+w*wd*Math.cos(a),[0,da+w*.85*wd*Math.sin(a),rr,0],2*s));}return g;});
      const tip=put(tb,[0,(s>0?.055:-.02)*1,1.+2.3*L,0],2*s);for(let c=0;c<5;c++){const d=(c+1)%5;for(let q2=0;q2<2;q2++)I.push(R3[q2][c],R3[q2][d],R3[q2+1][d],R3[q2][c],R3[q2+1][d],R3[q2+1][c]);I.push(R3[2][c],R3[2][d],tip);}}}
  /* the plaster cross */
  for(const t of[1,-1]){const nl=14,nw=4,ro=[];for(let i=0;i<=nl;i++){const r=[],l=(i/nl*2-1),end=Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,Math.abs(l)-.80)/.20,2)));for(let j=0;j<=nw;j++){const w=(j/nw*2-1)*.155*Math.max(.25,end),L=l*.74,c=.76,sn=.65*t,x=L*c-w*sn,y=L*sn+w*c;r.push(put(x,[y-.02,(j/nw*2-1),(j===0||j===nw||i===0||i===nl?.012:.040)+(t>0?.022:0),l],3));}ro.push(r);}
    for(let i=0;i<nl;i++)for(let j=0;j<nw;j++){const a=ro[i][j],b=ro[i+1][j],c=ro[i][j+1],d=ro[i+1][j+1];I.push(a,b,d,a,d,c);}}
  /* the pink corner: at the side towards the middle of his face (b is turned with uIn in the shader) */
  {const n=8,m=5,ro=[];for(let j=0;j<=m;j++){const r=[];for(let i=0;i<=n;i++){const a=i/n*6.283,q=j/m;r.push(put(1.03+.15*q*Math.cos(a),[-.05+.13*q*Math.sin(a),0,.10*Math.sqrt(1-q*q)-.01,0],4));}ro.push(r);}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=ro[j][i],b=ro[j][i+1],c=ro[j+1][i],d=ro[j+1][i+1];I.push(a,c,d,a,d,b);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===2?1:0),3));g.setAttribute('aT',new THREE.Float32BufferAttribute(T,4));g.setAttribute('aK',new THREE.Float32BufferAttribute(K,1));g.setIndex(I);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1.6);return g;}
const BE_LIDN=`float bb=position.x*(aK>3.5?uIn:1.);vec3 bePos=beP(bb,aT,aK);vec3 objectNormal=beN(bb,aT,aK);if(abs(aK)<1.5&&aT.x<.001){vec3 o=normalize(bePos),dn=normalize(vec3(0.,-sign(aK),0.)-o*dot(vec3(0.,-sign(aK),0.),o));objectNormal=normalize(mix(dn,o,sin(min(aT.w,1.571))));}if(abs(aK)>1.5&&abs(aK)<2.5)objectNormal=normalize(bePos+vec3(0.,.5*sign(aK),0.));
  if(aK>3.5&&uIn<0.)objectNormal=-objectNormal;vL=vec4(bb,aT.x,aK>2.5?aT.y:aT.z,aT.w);vKi=aK;vE=bePos;`;
function beLidMat(U){const m=new THREE.MeshToonMaterial({color:0xffffff,gradientMap:toonGrad,side:THREE.DoubleSide});m.defines={...m.defines,NOSNOW:1};
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=BE_LIDV+'\n'+sh.vertexShader.replace('#include <beginnormal_vertex>',BE_LIDN).replace('#include <begin_vertex>','vec3 transformed=bePos;');
    sh.fragmentShader=`varying vec4 vL;varying float vKi;varying vec3 vE;uniform float uShut,uSw,uAng,uSeed;${BE_NOISE}\nfloat beSh;\n`+sh.fragmentShader.replace('#include <map_fragment>',`{float K=abs(vKi),v=vL.y;vec3 c;beSh=0.;
      if(K<1.5){float g=bn(vE*7.+uSeed),g2=bn(vE*19.);c=mix(vec3(.44,.008,.012),vec3(.60,.020,.018),smoothstep(.25,.75,g));c*=.86+.28*g2;
        c*=1.-.62*exp(-pow((v-.235)/.030,2.))-.40*exp(-pow((v-.60)/.03,2.))-.22*exp(-pow((v-.115)/.016,2.))-.18*exp(-pow((v-.34)/.016,2.));/* the folds */
        float vn=smoothstep(.80,.98,1.-abs(2.*bn(vE*4.6+uSeed*2.)-1.))*smoothstep(.05,.3,v);c=mix(c,vec3(.23,.006,.05),vn*(.18+.7*uAng));c=mix(c,vec3(.40,.012,.02),uAng*.45);
        float rim=1.-smoothstep(.90,1.05,vL.z+v*30.);{float gl=smoothstep(.16,.05,length(vec2(fract(vL.x*17.)-.5,(vL.z-.62)*2.2)));vec3 wl=mix(vec3(.36,.030,.030),vec3(.56,.115,.095),smoothstep(.15,.75,vL.z));wl*=.82+.36*bn(vE*30.);wl=mix(wl,vec3(.62,.24,.16),gl*.55);c=mix(c,wl,rim);}beSh=rim;
        c=mix(c,mix(vec3(.12,.012,.10),vec3(.30,.02,.13),g)*(.8+.5*g2),uShut*smoothstep(.95,.35,v)*(1.-.4*rim));c=mix(c,vec3(.42,.20,.06),uShut*.45*smoothstep(.45,.62,v)*smoothstep(.95,.7,v));}
      else if(K<2.5)c=vec3(.035,.008,.012);
      else if(K<3.5){float l=vL.w,w=vL.z,pad=smoothstep(.30,.285,abs(l));c=mix(vec3(.80,.56,.34),vec3(.90,.78,.60),pad);
        vec2 q=vec2(l*13.,w*2.6);float ho=1.-smoothstep(.13,.20,length(fract(q)-.5));c*=1.-.55*ho*(1.-pad)*step(abs(w),.78);c*=.93+.12*bn(vE*34.);c*=1.-.45*exp(-pow((abs(l)-.29)/.012,2.));
        float ed=max(abs(w),(abs(l)-.80)/.20);c=mix(c,vec3(.02,.008,.01),smoothstep(.86,.91,max(abs(w),smoothstep(.93,.99,abs(l)))));}
      else{c=vec3(.50,.07,.06)*(.75+.5*bn(vE*22.));beSh=1.;}
      diffuseColor.rgb=c;}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{vec3 w=vec3(bn(vE*13.),bn(vE*13.+9.),bn(vE*13.+17.))-.5+.5*(vec3(bn(vE*31.),bn(vE*31.+5.),bn(vE*31.+11.))-.5);normal=normalize(normal+w*(abs(vKi)<1.5?.34:.02));}`)
      .replace('#include <opaque_fragment>',`{vec3 vd=normalize(vViewPosition);float fr=pow(1.-abs(dot(vd,normal)),3.);vec3 hv=normalize(vd+vec3(.25,.8,.5));float sp=pow(max(0.,dot(normal,hv)),mix(16.,70.,beSh));outgoingLight+=(sp*mix(.10,.55,max(beSh,uShut*.6))+fr*.05)*vec3(1.,.80,.74)*clamp(reflectedLight.directDiffuse.r*1.5+reflectedLight.indirectDiffuse.r*2.,0.,1.);}\n#include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>'bosseyelid';return m;}
function beInkMat(U){return new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:U,vertexShader:BE_LIDV+`\nvoid main(){${BE_LIDN.replace('vec3 objectNormal=','vec3 objectNormal=')}vec4 mv=modelViewMatrix*vec4(bePos,1.);if(abs(aK)>1.5&&abs(aK)<2.5||aK>3.5||abs(aK)<1.5&&aT.z<.2)mv.xyz-=normalize(normalMatrix*bePos)*.01;else mv.xyz+=normalize(normalMatrix*objectNormal)*clamp(-mv.z*.0024,.010,.16);gl_Position=projectionMatrix*mv;}`,fragmentShader:'void main(){gl_FragColor=vec4(.03,.008,.01,1.);}'});}
/* ---- building ---- */
var BE_G=null;
{const s0=bossSetup;bossSetup=function(st){s0(st);if(!BOSS.live)return;try{beMake();}catch(e){console.error('boss eyes',e);}};}
function beMake(){if(!BE_TX){const rt=beIris();BE_TX={rt,iris:rt.texture,veins:beVeins()};}else beIrisOk();if(!BE_G)BE_G={ball:beBallGeo(),lid:beLidGeo()};if(!BED.im)beDropsMake();BED.L=[];BOSS.g.add(BED.im);
  BOSS.eyes.forEach((e,i)=>{for(const m of[e.ball,...e.lids])e.grp.remove(m);const u=v=>({value:v}),U={uIr:u(BE_TX.iris),uVe:u(BE_TX.veins),uRot:u(new THREE.Matrix3()),uPu:u(.36),uAng:u(0),uPain:u(0),uSun:u(new THREE.Vector3(0,1,0)),uTint:u(new THREE.Color().setRGB(...[[.075,.36,.045],[.17,.37,.03],[.04,.33,.11],[.25,.32,.03],[.09,.40,.04],[.05,.34,.06],[.20,.38,.05],[.05,.36,.09]][i%8])),
      uAu:u(BE_A.up),uAl:u(BE_A.lo),uSl:u(0),uIn:u((e.c.x-BOSS.tpl.hc.x)*e.ex.x>0?-1:1),uSk:u(Math.min(1,Math.abs(e.c.x-BOSS.tpl.hc.x)*BOSS_S/1.6)),uSw:u(0),uShut:u(0),uSeed:u(i*1.7+.4),uLk:u(new THREE.Vector3(0,0,1))};
    const F=new THREE.Group();F.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(e.ex,e.ez,e.n));F.scale.setScalar(e.r);e.grp.add(F);const ball=new THREE.Mesh(BE_G.ball,beBallMat(U)),lid=new THREE.Mesh(BE_G.lid,beLidMat(U)),ink=new THREE.Mesh(BE_G.lid,beInkMat(U));
    ink.userData.ink=1;ink.userData.noShadow=1;for(const m of[ball,lid,ink]){m.frustumCulled=false;m.raycast=()=>{};}F.add(ball,lid,ink);e.F=F;e.ball=ball;e.U=U;
    e.V={up:BE_A.up,lo:BE_A.lo,sl:0,pu:.36,sw:e.shut?1:0,wide:0,fear:0,sac:new THREE.Vector2(),sT:Math.random(),tw:2+Math.random()*3,tr:0,look:new THREE.Vector3(0,0,1)};});}
/* ---- every frame ---- */
const _beQ=new THREE.Quaternion(),_beV=new THREE.Vector3(),_beW=new THREE.Vector3(),_beM=new THREE.Matrix4(),_beZ=new THREE.Vector3(0,1,0);
function beAnger(){const B=BOSS;return B.anger!=null?B.anger:Math.min(1,B.eyes.filter(e=>e.shut).length/7);}
bossEyes=function(dt){const B=BOSS;if(!B.eyes.length||!B.eyes[0].F)return;if(B.mode!==B.irM){B.irM=B.mode;if(B.mode==='fight')beIrisOk();}const me=fp&&!fp.inRocket?_beV.copy(fp.p).multiplyScalar(R+fp.y+1.45):null,an=beAnger(),t=B.t,held=!!(typeof heldItem==='function'&&heldItem()),strike=B.hands.some(h=>h.a&&h.a.k!=='beat'),night=1-Math.max(0,Math.min(1,sunDir.dot(B.C)*3+.4));
  if(!isFinite(B.piv.position.y+(me?me.x:0)))return;
  for(const e of B.eyes){const V=e.V,U=e.U;e.F.updateWorldMatrix(true,false);_beM.copy(e.F.matrixWorld).invert();let near=99;
    /* where he looks, in the eye's own frame: at you, within 52°, with small jumps */
    const L=_beW,you=COMR.on?COMR.eye(e,me):me;/* with friends each eye has one of you */if(you&&!B.dead){L.copy(you).applyMatrix4(_beM);near=L.length()*e.r*B.hm.scale.x;L.normalize();}else L.set(.35*Math.sin(t*.5+e.i),.25*Math.sin(t*.37+e.i*2),1).normalize();/* dizzy: they roll, each its own way round (13i9c) */if(B.dizzy>0&&!e.shut){const q=Math.min(1,B.dizzy*2.5),w=t*(e.i%2?7:-7)+e.i;L.set(L.x*(1-q)+.62*Math.cos(w)*q,L.y*(1-q)+.62*Math.sin(w)*q,L.z).normalize();e.cl=Math.max(e.cl,.22*q);}
    if((V.sT-=dt)<0){const big=Math.random()<.14;V.sT=big?.25+Math.random()*.3:.25+Math.random()*1.1;V.sac.set(Math.random()-.5,Math.random()-.5).multiplyScalar(big?.55:.085*(1+an));}
    const j=V.fear>.2?.05*Math.sin(t*61+e.i):0;L.x+=V.sac.x+j;L.y+=V.sac.y;L.normalize();const a=Math.acos(Math.max(-1,Math.min(1,L.z)));if(a>.9){const s=Math.sin(.9)/Math.max(1e-5,Math.hypot(L.x,L.y));L.set(L.x*s,L.y*s,Math.cos(.9));}
    V.look.lerp(L,Math.min(1,dt*17)).normalize();e.ball.quaternion.setFromUnitVectors(_beZ,V.look);U.uLk.value.copy(V.look);U.uRot.value.setFromMatrix4(_beM.makeRotationFromQuaternion(e.ball.quaternion));e.look.copy(e.ex).multiplyScalar(V.look.x).addScaledVector(e.ez,V.look.y).addScaledVector(e.n,V.look.z);
    U.uSun.value.copy(sunDir).transformDirection(_beM.copy(e.ball.matrixWorld).invert());
    /* blinks, one by one; e.cl 0 open .. 1 shut (the song's beat and his moods push it from outside) */
    if(!e.shut){e.bT-=dt;if(e.bT<=0){e.blink=.001;e.bT=(2.2+Math.random()*5)*(1-.4*an);}if(e.blink>0){e.blink+=dt/.24;if(e.blink>=1)e.blink=0;}}
    const c=e.shut?1:B.dead?Math.min(1,B.dead/1.5):e.blink>0?Math.pow(Math.sin(e.blink*Math.PI),.7):0;e.cl+=(c-e.cl)*Math.min(1,dt*(e.shut?16:34));
    V.wide=Math.max(0,V.wide-dt*.8);V.fear=Math.max(0,V.fear-dt*.55);const sq=e.shut||B.dead?0:Math.max(held&&near<9?bossSm(9,3.5,near):0,.35*an),w=bossSm(0,.4,V.wide);
    const k=1-Math.exp(-dt*9);V.up+=((BE_A.up-.40*sq)*(1-w)+1.12*w-V.up)*k;V.lo+=((BE_A.lo+.34*sq)*(1-w)-1.10*w-V.lo)*k;V.sl+=((.10+.42*an)*(1-w)*(e.shut?0:1)-V.sl)*k;
    /* the pupil: small in light and when he strikes, wide in the dark and when hurt */
    const p=e.shut?.3:w>0?.36+.34*w:strike?.17:.25+.17*night-.05*an+.03*(1-Math.min(1,near/9));V.pu+=(p+.012*Math.sin(t*2.1+e.i*1.9)+.008*Math.sin(t*5.3+e.i)-V.pu)*(1-Math.exp(-dt*(strike||w?11:4)));
    /* shut for good: swells up, twitches now and then */
    V.sw+=((e.shut?1:0)-V.sw)*(1-Math.exp(-dt*3.2));let tw=0;if(e.shut){if((V.tw-=dt)<0){V.tw=1.4+Math.random()*3.6;V.tr=.5;}V.tr=Math.max(0,V.tr-dt);tw=V.tr*Math.sin(t*46+e.i);if((V.dr=(V.dr||.5)-dt)<0){V.dr=1.3+Math.random()*2.6;beDrop(e);}}
    U.uAu.value=V.up+(BE_A.shut-V.up)*e.cl+tw*.05;U.uAl.value=V.lo+(BE_A.shut-.015-V.lo)*Math.pow(e.cl,1.6);U.uSl.value=V.sl*(1-e.cl);U.uPu.value=V.pu;U.uAng.value+=(an-U.uAng.value)*Math.min(1,dt*2);U.uPain.value=V.fear;
    U.uSw.value=V.sw*(1+.05*Math.sin(t*3+e.i)+tw*.4);U.uShut.value=e.shut?Math.min(1,V.sw*1.5):0;e.ball.visible=!(e.shut&&e.cl>.99);}
  beDropsTick(dt);};
/* ---- the blow: a wet splat; the others go wide ---- */
{const h0=bossHitEye;bossHitEye=function(e,w){const was=e.shut;h0(e,w);if(was||!e.V)return;if(!e.shut){/* hit, not shut yet: it flinches and squints */e.V.fear=1.3;e.bT=.5;return;}beSplat(e);for(const o of BOSS.eyes)if(o!==e&&!o.shut){const d=o.c.distanceTo(e.c)*BOSS_S;o.V.wide=1.5-Math.min(.8,d*.12);o.V.fear=1.3;o.blink=0;o.bT=1+Math.random()*3;}};}
var BED={im:null,L:[]};const BE_DN=48;
function beDropsMake(){const m=new THREE.MeshStandardMaterial({color:0xe9f3c6,roughness:.08,transparent:true,opacity:.86});m.defines={...m.defines,NOSNOW:1};const im=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,9),m,BE_DN);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.setColorAt(0,new THREE.Color(1,1,1));im.count=0;im.frustumCulled=false;im.userData.noShadow=1;im.raycast=()=>{};BED.im=im;}
/* p, v in his frame (BOSS.g); y down at 14 m/s² */
function beDropAdd(p,v,s,c,life){if(BED.L.length>=BE_DN)BED.L.shift();BED.L.push({p:p.clone(),v:v.clone(),s,c,t:0,life});}
function beLoc(e,x,y,z){return new THREE.Vector3(x,y,z).applyMatrix4(e.F.matrixWorld).applyMatrix4(_beM.copy(BOSS.g.matrixWorld).invert());}
const BE_DC=[new THREE.Color(1,1,1),new THREE.Color(.62,.95,.42),new THREE.Color(1,.62,.55)];
function beSplat(e){const c=beLoc(e,0,0,1.05),n=beLoc(e,0,0,2).sub(beLoc(e,0,0,1)).normalize(),r=e.r*BOSS_S;for(let i=0;i<26;i++){const d=new THREE.Vector3().randomDirection().addScaledVector(n,1.0).normalize();beDropAdd(c.clone().addScaledVector(d,r*.35),d.multiplyScalar(3+Math.random()*6.5).add(new THREE.Vector3(0,2.2,0)),r*(.025+.07*Math.pow(Math.random(),2)),BE_DC[i%5===0?2:i%3===0?1:0],1.5);}
  try{busIn('foe',()=>{sample('ck-crack',{g:.45,rate:.6});sample('props-splash',{g:.55,rate:.75});sample('props-splash',{g:.35,rate:1.4,at:.07});});}catch(x){}}
function beDrop(e){const s=e.U.uIn.value,p=beLoc(e,.55*s*(Math.random()<.5?1:-.6),-.42,1.02);beDropAdd(p,new THREE.Vector3(0,-.3,0),e.r*BOSS_S*.055,BE_DC[0],1.7);}
function beDropsTick(dt){if(!BED.im){if(!BED.L.length)return;beDropsMake();}if(BED.im.parent!==BOSS.g)BOSS.g.add(BED.im);const im=BED.im,L=BED.L;for(let i=L.length-1;i>=0;i--){const d=L[i];d.t+=dt;d.v.y-=14*dt;d.p.addScaledVector(d.v,dt);if(d.t>d.life||d.p.y<0)L.splice(i,1);}
  im.count=L.length;im.visible=L.length>0;L.forEach((d,i)=>{const v=d.v.length();_beQ.setFromUnitVectors(_beZ,v>.01?_beW.copy(d.v).multiplyScalar(1/v):_beZ);const st=Math.min(1.1,v*.07),f=d.s*Math.min(1,(d.life-d.t)*5);_beV.set(f*(1-.3*st),f*(1+st),f*(1-.3*st));im.setMatrixAt(i,_beM.compose(d.p,_beQ,_beV));im.setColorAt(i,d.c);});im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;}
