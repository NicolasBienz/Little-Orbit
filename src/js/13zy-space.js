/* ---------- space: one sky for the menu's film, the nights and the flights ----------
   SPC.g = the dome of dust clouds (a texture drawn once, SPC.rt) and the stars on it (one cloud of points). It has no place, only directions: it lies behind everything at the far end of the depth,
     for every camera there is (yours, the telescope's, a mirror's), and never writes depth. Two draw calls, no lights.
   How much of it shows: SPC.film (0..1, the menu's film: skyTick in 12j2) or, in the game, starMat.opacity (03), which is no longer a material of anything: it's just the number that says how many stars there are.
     13e sets it from the time of day and the height, weather (13e4), Atlantis (13m9k), Lumbra (13o) and Inkwell (13s4b) take from it. Whoever wants the stars gone sets that number, not SPC.
     Low above the ground a little of the sky's own colour stays along the horizon (SPC.air): rising out of it there's no jump.
   A render with scene.background = null (pictures of planets, the map) gets no sky.
   SPC.q = how it's turned: still in the menu; from there on it hangs still while the worlds turn under it (orbView), starting from where the menu left it, so Play doesn't move it.
   SPC.out (0..1) = flying, out of the air: then things are as in the film: exposure 1.5 (13e), no blur on far things (farBlur, 00), the bubble you look through (12k3) clear.
   The texture: 8 bits a channel, the square root of the light, with a grain that hides the steps: 19 MB high, 8 medium, 5 low (it was 38 of half floats, for the menu alone). In the menu it's drawn in one go, later
     (another graphics setting, a lost context) a strip a frame while the old one stays. */
var SPC={film:0,q:new THREE.Quaternion(),off:new THREE.Quaternion(),rt:null,job:null,W:0,in:0,air:.5,out:0};
{
const TAU=Math.PI*2,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x);},BN=new V3(.35,.86,-.36).normalize(),NS=6200,NL=3200;
const wantW=()=>GFX.q==='low'?1536:GFX.q==='medium'?2048:3072;
/* the dust, as the light it gives in a direction */
const dustMat=()=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;${FILM.NOISE}
    float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<7;i++){s+=a*vn(p);p=p*2.03+vec3(7.1,3.7,1.9);a*=.5;}return s;}
    void main(){float a=v.x*6.2831853,b=(v.y-.5)*3.1415927;vec3 d=vec3(cos(b)*cos(a),sin(b),cos(b)*sin(a));
      vec3 w=d*2.3+1.6*vec3(fb(d*2.+4.),fb(d*2.+11.),fb(d*2.+19.));float n=fb(w),m=fb(w*1.9+5.);
      n=clamp((n-.5)*1.45+.5,0.,1.);m=clamp((m-.5)*1.5+.5,0.,1.);float fi=fb(d*17.+w*2.);n+=.22*(fi-.5);float band=dot(d,normalize(vec3(.35,.86,-.36)));float g=exp(-band*band*7.),lane=smoothstep(.42,.62,fb(d*5.+vec3(3.)));
      vec3 c=mix(vec3(.004,.007,.020),vec3(.010,.022,.055),n);
      c+=g*mix(vec3(.030,.035,.085),vec3(.16,.09,.12),smoothstep(.35,.75,m))*(.35+1.5*smoothstep(.35,.8,n))*(1.-.72*lane);
      c+=vec3(.02,.11,.13)*smoothstep(.52,.80,fb(d*1.7+vec3(21.)))*smoothstep(.40,.75,m)*1.3;
      c+=vec3(.16,.035,.11)*smoothstep(.54,.82,fb(d*1.5+vec3(41.)))*smoothstep(.38,.72,n)*1.2;
      float h=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=vec4(sqrt(clamp(c,0.,1.))+h/255.,1.);}`});
/* n strips of 24 more; true when it's all there */
const strips=n=>{const W=wantW();let J=SPC.job;if(!J||J.W!==W){if(J){J.rt.dispose();J.q.geometry.dispose();J.q.material.dispose();}
    const rt=new THREE.WebGLRenderTarget(W,W/2,{depthBuffer:false});rt.texture.wrapS=THREE.RepeatWrapping;rt.scissorTest=true;const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),dustMat()),sc=new THREE.Scene();q.frustumCulled=false;sc.add(q);J=SPC.job={W,rt,q,sc,c:new THREE.Camera(),i:0};}
  const h=J.W/2/24,o=renderer.getRenderTarget(),tm=renderer.toneMapping,ac=renderer.autoClear,sn=renderer.shadowMap.needsUpdate;renderer.toneMapping=THREE.NoToneMapping;renderer.autoClear=false;renderer.shadowMap.needsUpdate=false;
  try{n=Math.min(n,24-J.i);J.rt.scissor.set(0,J.i*h,J.W,n*h);renderer.setRenderTarget(J.rt);renderer.render(J.sc,J.c);J.i+=n;}finally{renderer.setRenderTarget(o);renderer.toneMapping=tm;renderer.autoClear=ac;renderer.shadowMap.needsUpdate=sn;}
  if(J.i<24)return false;J.q.geometry.dispose();J.q.material.dispose();if(SPC.rt)SPC.rt.dispose();SPC.rt=J.rt;SPC.W=J.W;SPC.job=null;U.uM.value=SPC.rt.texture;return true;};
/* what both draw with: how much film, how much game, light, turn, and the air along the horizon */
const U={uM:{value:null},uF:{value:0},uG:{value:0},uS:{value:0},uL:{value:1},uR:{value:new THREE.Matrix3()},uUp:{value:new THREE.Vector4(0,1,0,0)},uT:{value:0},uK:{value:1}};
const DIR='uniform mat3 uR;vec4 far(vec3 d){vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*d*10.,1.);p.z=p.w;return p;}\n';
const dome=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,uniforms:U,
  vertexShader:DIR+'uniform float uF,uG;varying vec3 vD,vW;void main(){vD=position;vW=uR*position;gl_Position=uF+uG<.004?vec4(2.,2.,2.,1.):far(vW);}',
  fragmentShader:`uniform sampler2D uM;uniform float uF,uG,uL;uniform vec4 uUp;varying vec3 vD,vW;void main(){vec3 d=normalize(vD),t=texture2D(uM,vec2(atan(d.z,-d.x)*.15915494,.5+asin(clamp(d.y,-1.,1.))*.31830989)).rgb;
    float h=max(0.,1.-max(0.,dot(normalize(vW),uUp.xyz)+.08));h*=h;gl_FragColor=vec4(t*t*uL,max(uF,uG*(1.-uUp.w*h*h)));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));
/* bright stars, each with its own colour, twinkling a little; most of them in the band */
const sg=new THREE.BufferGeometry();{const P=[],C=[],S=[],v=new V3(),c=new THREE.Color();let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<NS;i++){const z=r()*2-1,a=r()*TAU,k=Math.sqrt(1-z*z);v.set(k*Math.cos(a),z,k*Math.sin(a));if(i%5){const q=v.dot(BN);v.addScaledVector(BN,q*Math.abs(q)*.8-q).normalize();}P.push(v.x,v.y,v.z);
    const h=r();c.setHSL(h<.5?.60:h<.8?.10:.03,.55*r(),.80);C.push(c.r,c.g,c.b);S.push(i<420?1.5+5.5*Math.pow(r(),6):.55+.75*r(),r()*TAU);}
  sg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));sg.setAttribute('col',new THREE.Float32BufferAttribute(C,3));sg.setAttribute('dat',new THREE.Float32BufferAttribute(S,2));}
const stars=new THREE.Points(sg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:U,
  vertexShader:DIR+'attribute vec3 col;attribute vec2 dat;varying vec3 vC;varying float vB;uniform float uT,uK,uF,uS;uniform vec4 uUp;void main(){vec3 d=uR*position;float w=.8+.2*sin(uT*(1.5+dat.x*.2)+dat.y),h=1.-max(0.,dot(d,uUp.xyz)+.08);h=max(0.,h);h*=h;float A=max(uF,uS*(1.-uUp.w*h*h));vC=col*w*A;vB=dat.x;gl_Position=A<.004?vec4(2.,2.,2.,1.):far(d);float s=dat.x*3.2*uK;/* one too small for a dot is a faint dot */vC*=min(1.,s*s/9.);gl_PointSize=max(3.,s);}',
  fragmentShader:'varying vec3 vC;varying float vB;void main(){vec2 u=gl_PointCoord*2.-1.;float r=length(u),c=pow(max(0.,1.-r),4.)*2.2;/* the brightest have a fine cross */float x=vB>4.?(exp(-abs(u.x)*26.)*max(0.,1.-abs(u.y)*1.1)+exp(-abs(u.y)*26.)*max(0.,1.-abs(u.x)*1.1))*.45:0.;gl_FragColor=vec4(vC*(c+x),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
const g=SPC.g=new THREE.Group();[dome,stars].forEach((o,i)=>{o.frustumCulled=false;o.renderOrder=i-60;o.raycast=()=>{};o.layers.enable(5);o.userData.noShadow=1;g.add(o);});g.visible=false;scene.add(g);
/* set for every render there is, from what holds at that moment */
const _m=new THREE.Matrix4(),onto=(r,s)=>{const no=s.background===null||!SPC.rt,op=starMat.visible===false?0:starMat.opacity,f=no?0:SPC.film;
  U.uF.value=f;U.uG.value=no?0:ss(.10,.86,op)*SPC.in;U.uS.value=no?0:ss(.25,.92,op);U.uL.value=f+(1-f)*cl(1.5/renderer.toneMappingExposure,.5,2);/* your eyes get used to the dark, the sky stays as it is */
  U.uR.value.setFromMatrix4(_m.makeRotationFromQuaternion(SPC.q));U.uT.value=performance.now()/1000%900;const rt=r.getRenderTarget();U.uK.value=(rt?rt.height:r.getPixelRatio()*innerHeight)/900;
  const p=camera.position,l=p.length();U.uUp.value.set(p.x/l,p.y/l,p.z/l,SPC.air*(1-ss(R*1.25,R*2.6,l)));};
dome.onBeforeRender=stars.onBeforeRender=onto;
/* once a drawn frame, when light and weather have said how many stars there are (in a flight too, where skyUpdate rests) */
SPC.tick=()=>{const v=orbView();if(intro&&(intro.menu||SPC.film>.99))SPC.off.copy(v).invert().multiply(SPC.q);else SPC.q.copy(v).multiply(SPC.off);
  const F=flight;SPC.out=F||PLD.on?ss(1.6,4,camera.position.length()/R):0;const gl=F&&F.dome&&F.dome.gl;if(gl&&gl.material.uniforms)gl.material.uniforms.uK.value=.3-.26*SPC.out;
  sg.setDrawRange(0,GFX.q==='low'?NL:NS);if(SPC.W!==wantW())strips(SPC.film>0&&!SPC.rt?24:1);SPC.in=SPC.rt?Math.min(1,SPC.in+.02):0;
  g.visible=SPC.film>.004||starMat.visible!==false&&starMat.opacity>.1;};
{const l0=lightTick;lightTick=function(dt){try{l0(dt);}finally{safe(SPC.tick);}};}
/* the film can't wait for it */
SPC.now=()=>{if(!SPC.rt)strips(24);};
try{renderer.domElement.addEventListener('webglcontextrestored',()=>{SPC.W=0;SPC.in=0;});}catch(e){}
}
