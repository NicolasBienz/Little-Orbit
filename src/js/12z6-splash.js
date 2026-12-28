/* ---------- jumping into water: the higher the drop, the bigger the splash (the user's wish) ----------
   splashTick watches your feet: the highest point since you last stood or swam is how far you fell when they go through the surface.
   waterSplash(d,h) at direction d, a drop of h metres: a crown of water with a ragged edge that flares and falls back, a jet from the middle and
   a last ball of water for the high ones (SPL sets: crown, jet, rings), drops flung out (one pool), and rings running out over the water.
   All of it is drawn along the planet's curve: a point is (x, z metres along the ground, y above the water) round uN. */
var SPL={sets:[],i:0,top:null,was:null,D:null,di:0,t:0};
const SPL_N=220,SPL_SURF=-.35,
  SPL_AT=`uniform vec3 uN,uA,uB;uniform float uR;vec3 at(vec3 p){return normalize(uN*uR+uA*p.x+uB*p.z)*(uR+p.y);}`,
  SPL_H=`float h1(float n){return fract(sin(n*127.1)*43758.5);}`;
/* its colours: water, its shade, its light, and the ink */
function splCol(){return state.bolV?[0x9a5a2c,0x5e3216,0xe8c49a]:theme==='noir'?[0xf2f2f2,0xa8a8a8,0xffffff]:state.magV?[0x5a6ee0,0x3a3f9a,0xcfd8ff]:theme==='desert'?[0x58b0e8,0x3a78b8,0xe0f4ff]:[0x5fbcf2,0x3488cc,0xeafaff];}
function splSet(){const U={uN:{value:new V3()},uA:{value:new V3()},uB:{value:new V3()},uR:{value:10},uK:{value:2},uS:{value:1},uE:{value:0},uL:{value:1},uC:{value:new THREE.Color()},uD:{value:new THREE.Color()},uW:{value:new THREE.Color()}},g=new THREE.Group();
  const grid=(nx,ny)=>{const G=new THREE.PlaneGeometry(1,1,nx,ny);return G;},mk=(geo,vs,fs,o={})=>{const m=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:SPL_AT+SPL_H+'uniform float uK,uS,uE;varying vec2 v;varying float vY,vF;'+vs,fragmentShader:SPL_H+'uniform float uK,uS,uE,uL;uniform vec3 uC,uD,uW;varying vec2 v;varying float vY,vF;'+fs+'',...o}));m.frustumCulled=false;m.raycast=()=>{};m.userData.noShadow=1;g.add(m);return m;};
  const OUT='gl_FragColor=vec4(c*uL,a);\n#include <colorspace_fragment>\n}';
  /* the crown: v.x round, v.y up. Its teeth lean out and stretch, then the whole thing sinks */
  mk(grid(320,18),`void main(){v=uv;float a=uv.x*6.28318,y=uv.y,k=clamp(uK/.62,0.,1.);float n=floor(9.+uS*2.5),q=uv.x*n,i=floor(q),f=fract(q);float t=pow(.5-.5*cos(f*6.28318),.62)*(.45+.75*h1(mod(i,n)+uE));/* rounded fingers */
      float up=sin(3.14159*pow(k,.62)),H=uS*.95*up*(.46+.54*t),r=uS*(.30+.62*sqrt(k))+uS*.42*y*y*(.35+k)*(.6+.6*t);vF=t;vY=H*y;float w=1.+.05*sin(a*5.+uE);vec3 p=vec3(cos(a)*r*w,H*y-.05-.25*uS*smoothstep(.75,1.,k),sin(a)*r*w);gl_Position=projectionMatrix*viewMatrix*vec4(at(p),1.);}`,
    `void main(){if(uK>.62)discard;float k=uK/.62;vec3 c=mix(uD,uC,smoothstep(.10,.13,v.y));float s=fract(v.x*(floor(9.+uS*2.5))*2.+.25);c=mix(c,uW,step(.72,v.y+.16*vF)*(1.-step(.93,v.y)));c=mix(c,uW,step(.42,s)*step(s,.56)*step(.25,v.y)*step(v.y,.80));if(!gl_FrontFacing)c=mix(c,uD,.45);
      /* it comes apart: holes near the top */float o=sin(v.x*61.+uE)*sin(v.y*13.-k*6.+uE);if(o>1.35-k*.9*(.4+v.y))discard;float e=smoothstep(.955,.965,v.y);c=mix(c,vec3(.03,.05,.10),e);float a=1.;`+OUT);
  /* the jet: up out of the middle a moment later, a fat blob on top */
  mk(grid(36,72),`void main(){v=uv;float a=uv.x*6.28318,y=uv.y,k=clamp((uK-.13)/.80,0.,1.),big=smoothstep(.95,1.5,uS);float H=uS*1.75*big*sin(3.14159*pow(k,.75)),pinch=smoothstep(.45,.85,k);
      float r=uS*(.20*(1.-y)*(1.-y)+.06*(1.-.8*pinch*smoothstep(.3,.6,y)*smoothstep(.85,.7,y))+.13*sqrt(max(0.,1.-pow((y-.90)/.10,2.))));r=mix(r,uS*.19*sqrt(max(0.,1.-pow((y-.90)/.10,2.))),smoothstep(.88,.92,y));vF=k;vY=H*y;vec3 p=vec3(cos(a)*r+.04*uS*sin(y*5.+uE)*y,H*y-.12,sin(a)*r);gl_Position=projectionMatrix*viewMatrix*vec4(at(p),1.);}`,
    `void main(){if(vF<=0.||vF>=1.||vY<.01)discard;float s=fract(v.x+.1);vec3 c=mix(uD,uC,step(.18,s));c=mix(c,uW,step(.52,s)*step(s,.66)+step(.90,v.y)*step(.40,s)*step(s,.75));float a=1.;`+OUT);
  /* on the water: a froth with a wobbly edge, and rings running out, thinner as they go */
  const rg=mk(grid(72,16),`void main(){v=uv;float a=uv.x*6.28318,r=uv.y*uS*3.4;vF=r;vec4 q=viewMatrix*vec4(at(vec3(cos(a)*r,.035,sin(a)*r)),1.);vY=length(q.xyz);gl_Position=projectionMatrix*q;}`,
    `void main(){float r=vF/uS,a6=v.x*6.28318,wb=.05*sin(a6*7.+uE)+.04*sin(a6*11.-uE*2.);float fr=.95*sqrt(min(1.,uK*2.2))*(1.-.4*uK*.6);float on=step(r+wb,fr)*step(uK,1.5);/* it tears into a lace: threads between bubbles that grow, no pattern in it */vec2 lp=vec2(cos(a6),sin(a6))*r*7.;lp+=.75*sin(lp.yx*1.3+uE+vec2(0.,2.))+.4*sin(lp.yx*2.9-uE*2.);float lh=abs(sin(lp.x+uE)+sin(-.5*lp.x+.87*lp.y+1.)+sin(-.5*lp.x-.87*lp.y+2.7*uE)),lw=2.6-uK*2.35;on*=smoothstep(lw+fwidth(lh)+.05,lw,lh)*smoothstep(1.5,1.05,uK);vec3 c=uW;float a=on*.92;
      for(int i=0;i<3;i++){float q=uK-.10-.22*float(i);if(q>0.){float R0=3.2*(1.-exp(-q*1.15)),w=.052*(1.-q/1.7)*(.75+.5*sin(a6*5.+uE+float(i)*2.));a=max(a,smoothstep(w+fwidth(r),w,abs(r+wb*.35-R0))*(.9-.22*float(i))*smoothstep(1.75,.9,uK)*step(sin(a6*9.-uE*3.+float(i)*4.)*sin(a6*4.+uE),1.5-uK*.95));}}a*=smoothstep(.7,2.2,vY);/* a ring that runs past the camera was a white bar across the picture */if(a<.02)discard;`+OUT,{transparent:true,depthWrite:false});rg.renderOrder=3;
  scene.add(g);g.visible=false;return{g,U};}
/* the drops: teardrops pointing the way they fly, inked */
function splDrops(){const g=new THREE.InstancedBufferGeometry(),n=SPL_N;g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('iP',new THREE.InstancedBufferAttribute(new Float32Array(n*4),4));g.setAttribute('iV',new THREE.InstancedBufferAttribute(new Float32Array(n*4).fill(-99),4));g.instanceCount=n;
  const U={uT:{value:0},uL:{value:1},uC:{value:new THREE.Color()},uD:{value:new THREE.Color()},uW:{value:new THREE.Color()},uSf:{value:10}},m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,vertexShader:`attribute vec4 iP,iV;uniform float uT,uSf;varying vec2 vQ;varying float vA;void main(){float a=uT-iV.w;vec3 u=normalize(iP.xyz),c=iP.xyz+iV.xyz*a-u*4.9*a*a,vel=iV.xyz-u*9.8*a;vQ=position.xy;float s=iP.w*smoothstep(0.,.06,a);vA=step(0.,a)*step(uSf-.05,length(c));
      vec4 q=viewMatrix*vec4(c,1.);vec2 d=(viewMatrix*vec4(vel,0.)).xy;float l=length(d);d=l>.01?d/l:vec2(0.,1.);float st=1.+min(1.1,l*.11);q.xy+=(d*position.y*st+vec2(d.y,-d.x)*position.x)*s*vA;gl_Position=projectionMatrix*q;}`,
    fragmentShader:`uniform float uL;uniform vec3 uC,uD,uW;varying vec2 vQ;varying float vA;void main(){if(vA<.5)discard;vec2 q=vQ;q.x/=.98-.42*smoothstep(-.1,-1.,q.y);float r=length(q);if(r>1.)discard;vec3 c=mix(uC,uD,step(.25,-q.x*.5-q.y*.4));c=mix(c,uW,step(length(q-vec2(.28,.30)),.26));c=mix(c,vec3(.03,.05,.10),step(.80,r));gl_FragColor=vec4(c*uL,1.);
      #include <colorspace_fragment>
    }`}));m.frustumCulled=false;m.raycast=()=>{};m.userData.noShadow=1;scene.add(m);return{m,U,P:g.attributes.iP,V:g.attributes.iV};}
const splSize=h=>Math.min(4.6,.38+.64*Math.sqrt(Math.max(0,h)));
function waterSplash(d,h,sf){const s=splSize(h),n=d.clone().normalize(),[a,b]=basisAt(n),B=new V3().crossVectors(n,a).normalize(),S=SPL.sets[SPL.i%3]||(SPL.sets[SPL.i%3]=splSet()),D=SPL.D||(SPL.D=splDrops()),C=splCol(),rs=R+(sf??SPL_SURF);SPL.i++;
  const U=S.U,L=.38+.62*(typeof LIT!=='undefined'&&LIT.dayK!=null?LIT.dayK:1);U.uN.value.copy(n);U.uA.value.copy(a);U.uB.value.copy(B);U.uR.value=rs;U.uS.value=s;U.uK.value=0;U.uE.value=Math.random()*60;for(const X of[U,D.U]){X.uL.value=L;['uC','uD','uW'].forEach((k,i)=>X[k].value.set(C[i]));}D.U.uSf.value=rs;S.T=.62+.62*Math.sqrt(s);S.g.visible=true;
  const N=Math.min(110,Math.round(10+22*s)),ps=new V3(),v=new V3(),t=D.U.uT.value;for(let k=0;k<N;k++){const i=SPL.di=(SPL.di+1)%SPL_N,w=Math.random()*6.283,out=(.5+Math.random()*1.5)*Math.sqrt(s)*1.05,up=(2.0+Math.random()*2.5)*Math.sqrt(s)*(k%7?1:1.25),r=.28*s;
    ps.copy(n).multiplyScalar(rs).addScaledVector(a,Math.cos(w)*r).addScaledVector(B,Math.sin(w)*r);v.copy(n).multiplyScalar(up).addScaledVector(a,Math.cos(w)*out).addScaledVector(B,Math.sin(w)*out);D.P.setXYZW(i,ps.x,ps.y,ps.z,(.028+.05*Math.random()*Math.random()*2)*(.7+.35*s));D.V.setXYZW(i,v.x,v.y,v.z,t+Math.random()*.10);}
  D.P.needsUpdate=D.V.needsUpdate=true;
  /* a real splash, deeper and louder the bigger it is */
  try{const g=Math.min(1,.28+.24*s);sample('props-splash',{g,rate:Math.max(.55,1.35-.24*s)});if(s>1.2)sample('props-splash',{at:.07,g:g*.55,rate:Math.max(.42,.95-.16*s)});if(s>1.9){sample('impact-deep-hard',{g:Math.min(.8,.2*s),rate:.8});if(fp)AXE.shake=Math.max(AXE.shake||0,.012*Math.min(3,s-1.4));}
    /* and the drops coming down after a big one */if(s>1.5)for(let i=0;i<4;i++)sample('props-drip',{at:.7+i*.13+Math.random()*.1,g:.16,rate:.8+Math.random()*.7});}catch(e){}return s;}
function splashTick(dt){const D=SPL.D;if(D)D.U.uT.value+=dt;for(const S of SPL.sets)if(S.g.visible){S.U.uK.value+=dt/S.T;if(S.U.uK.value>1.8)S.g.visible=false;}
  if(!fp||fp.y==null||flight||fp.inRocket||fp.dive||fp.sit||fp.board){SPL.top=SPL.was=null;return;}
  const y=fp.y,was=SPL.was;SPL.was=y;if(SPL.top==null||fp.swim||was==null){SPL.top=y;return;}
  /* standing somewhere: the fall is counted from here */if(fp.gnd!=null&&Math.abs(fp.vy)<.01)SPL.top=y;SPL.top=Math.max(SPL.top,y);
  const pt=MW.on&&MW.inT?mnSurf(fp.p,fp.y):poolTop(fp.p),SF=pt??SPL_SURF;if(was>SF&&y<=SF&&fp.vy<-1.2&&(pt!=null||!lvDry(fp.p)&&waterDist(fp.p)<.1)&&SF-groundH(fp.p)>.1){waterSplash(fp.p,SPL.top-SF,SF);SPL.top=y;}}
