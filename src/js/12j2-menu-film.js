/* ---------- the main menu's film, the rocket's fire and the landing after Play ----------
   Works inside introUpdate (12): while intro.menu or intro.land is set, filmUpdate does the frame; the opening film (13jb), the cockpit scene (13j) and the take-off still run their own, only their fire is this one.
   PLM = the fire: a jet of gas walked through step by step in the shader (plumeMesh). It hangs in the rocket (I.rk) and follows I.flame, the old cone nobody sees any more: its .visible and .scale.y (0 .. 1.6) are the throttle.
     The jet is cut at the ground (uG = metres from the nozzle to it) and spreads there.
   SMK = smoke, dust and sparks: one cloud of points for all of them. smk(p, v, {s size, g growth a second, l life, c colour, a strength, d drag, hot 0..1, lift}). What is close to the ground runs along it, never into it.
   FILM = the menu's shots (SHOTS, each a function of its time 0..1): every shot looks at another of your planets, which stand all round the rocket (filmRing), evenly, near and far, high and low.
     Between two shots the picture dips to black (#filmDip). A shot gives {az,el} where the camera looks, d how far away, x,y where the rocket stands in the picture (-1..1; the menu is on the left), fov, off = along the rocket.
   Landing (filmLand): one curve in height and in the angle round the planet, both starting and ending at rest. The engine is off while the rocket turns tail first in one swing, lights once, and burns down to the ground: the
     fire is always below it. It leans against the way it's going, as a real one brakes. LT = seconds it takes. */
var PLM={},SMK={},FILM={on:0};
{
const TAU=Math.PI*2,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=k=>{k=cl(k);return k*k*(3-2*k);},s5=k=>{k=cl(k);return k*k*k*(k*(k*6-15)+10);},UP=new V3(0,1,0);
const NOISE=`float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/* ================= the fire ================= */
const PL=3.6,PW2=1.5;/* the box it lives in: length, half width */
PLM.make=()=>{const g=new THREE.BoxGeometry(PW2*2,PL,PW2*2);g.translate(0,-PL/2,0);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor/* light added, but the thick fire also covers: before a bright sky it stays orange */,side:THREE.FrontSide,uniforms:{uT:{value:0},uP:{value:0},uG:{value:99},uCam:{value:new V3()},uR:{value:.17}},
    vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 vP;uniform float uT,uP,uG,uR;uniform vec3 uCam;${NOISE}
    void main(){vec3 rd=normalize(vP-uCam),ro=vP;vec3 bn=vec3(-${PW2.toFixed(1)},-${PL.toFixed(1)},-${PW2.toFixed(1)}),bx=vec3(${PW2.toFixed(1)},0.,${PW2.toFixed(1)});
      vec3 iv=1./(rd+vec3(1e-5)),a=(bn-ro)*iv,b=(bx-ro)*iv,t2=max(a,b);float far=min(min(t2.x,t2.y),t2.z);
      /* only the part of the ray near the jet: a cylinder round it, wide where it meets the ground */
      float wide=uG<${PL.toFixed(1)}?${PW2.toFixed(1)}:.80,A=dot(rd.xz,rd.xz)+1e-6,B=dot(ro.xz,rd.xz),C=dot(ro.xz,ro.xz)-wide*wide,D=B*B-A*C;if(D<0.)discard;D=sqrt(D);
      float t0=max(0.,(-B-D)/A),t1=min(far,(-B+D)/A);if(t1<=t0)discard;
      const int N=${SET.gfx==='low'?16:26};float st=(t1-t0)/float(N),t=t0+st*h31(vec3(gl_FragCoord.xy,uT*60.));vec3 sum=vec3(0.);float od=0.;
      float L=mix(.35,3.5,uP)*(1.+.05*sin(uT*37.)+.04*sin(uT*61.));
      for(int i=0;i<N;i++,t+=st){vec3 p=ro+rd*t;float y=-p.y;if(y<0.||y>uG)continue;float d=y/L;if(d>1.15)continue;
        float r=length(p.xz),gd=uG-y;
        /* turbulence is carried down by the jet and gets coarser and wilder with the way */
        float s=y*2.2-uT*13.;float n=vn(vec3(p.x*6.,s,p.z*6.))*.62+vn(vec3(p.x*14.,s*2.1-uT*5.,p.z*14.))*.38;
        float w=uR*(1.+.75*smoothstep(0.,.30,d)-.35*smoothstep(.35,1.1,d));
        float sp=uG<8.?exp(-gd*4.5):0.;w+=sp*(1.0+.5*n)*(.35+.65*uP);
        float q=r/w+(n-.5)*(.45+1.5*d);
        float den=smoothstep(1.,.15,q)*pow(max(0.,1.-d*.87),1.25);if(den<=0.)continue;
        den*=mix(1.,.45+1.1*n,smoothstep(.05,.5,d))*(1.-.62*sp);
        float heat=clamp((1.-q*.72)*(1.-d*.72)+.18*(n-.5),0.,1.);
        vec3 c=mix(vec3(.75,.07,.01),vec3(1.,.30,.035),smoothstep(.05,.35,heat));c=mix(c,vec3(1.,.66,.20),smoothstep(.32,.62,heat));c=mix(c,vec3(1.,.93,.74),smoothstep(.60,.86,heat));
        /* the hot core with its bright knots, blue where it leaves the nozzle */
        float co=exp(-r*r/(uR*uR*.20))*(1.-smoothstep(.10,.60,d)),kn=pow(.5+.5*cos(y*15.),5.);
        od+=den*st*(.5+heat);sum+=(c*den*(1.2+3.0*heat*heat)*3.0+vec3(.62,.78,1.)*co*(1.6+5.*kn)+vec3(.12,.28,1.)*(1.-min(1.,sp*2.))*smoothstep(.16,.0,d)*smoothstep(1.,.75,q)*2.)*st;}
      gl_FragColor=vec4(sum*(.25+.9*uP),(1.-exp(-od*9.))*.92);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=6;o.userData.keep=1;const inv=new THREE.Matrix4();
  o.onBeforeRender=(r,s,cam)=>{m.uniforms.uCam.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(inv.copy(o.matrixWorld).invert());};return o;};
/* a soft round light: on the nozzle, on the ground, on sparks */
PLM.glowTex=()=>PLM.gt||(PLM.gt=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.55)');g.addColorStop(.45,'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);})());
const NZ=()=>PLM.y;PLM.y=-.36;/* the nozzle's mouth in the rocket's own measure */
/* every frame of any intro: the throttle from the old cone */
PLM.tick=(I,dt)=>{if(!I||!I.rk||!I.flame)return;if(!I.plm){I.flame.material.visible=false;I.flame.material.opacity=0;I.plm=PLM.make();I.plm.position.y=PLM.y;I.rk.add(I.plm);
    I.glo=new THREE.Sprite(new THREE.SpriteMaterial({map:PLM.glowTex(),color:0xffa050,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));I.glo.userData.keep=1;I.glo.position.y=PLM.y-.12;I.rk.add(I.glo);I.pw=0;}
  if(I.plm.parent!==I.rk){I.rk.add(I.plm,I.glo);}
  const want=I.flame.visible?cl(I.flame.scale.y/1.5,0,1):0;I.pw+=(want-I.pw)*Math.min(1,dt*(want>I.pw?9:14));const U=I.plm.material.uniforms;U.uT.value=(U.uT.value+dt)%600;U.uP.value=I.pw;
  I.plm.visible=I.pw>.015;const p=_v.setFromMatrixPosition(I.plm.matrixWorld),h=p.length()-R;U.uG.value=h>PL||h<-.5?99:Math.max(.04,h-.02);
  I.glo.visible=I.plm.visible;const k=I.pw*(.92+.08*Math.sin(U.uT.value*47)+.06*Math.sin(U.uT.value*83));I.glo.scale.setScalar(1.1+1.5*k);I.glo.material.opacity=.42*k;SMK.tick(dt);};
const _v=new V3(),_w=new V3(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion();
/* ================= smoke, dust, sparks ================= */
const SN=360;
const smkMake=()=>{const g=new THREE.BufferGeometry(),A=n=>new THREE.BufferAttribute(new Float32Array(SN*n),n).setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',A(3));g.setAttribute('col',A(4));g.setAttribute('dat',A(4));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uH:{value:600},uSun:{value:new V3(0,1,0)}},
    vertexShader:'attribute vec4 col,dat;varying vec4 vC,vD;uniform float uH;void main(){vC=col;vD=dat;vec4 q=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(900.,dat.x*uH*projectionMatrix[1][1]/max(.1,-q.z));}',
    fragmentShader:`varying vec4 vC,vD;uniform vec3 uSun;${NOISE}
     void main(){vec2 u=gl_PointCoord*2.-1.;float r2=dot(u,u);if(r2>1.)discard;
      if(vD.w>.5){float e=pow(1.-sqrt(r2),2.5);gl_FragColor=vec4(vC.rgb*e*vC.a,0.);}
      else{float c=cos(vD.y),s=sin(vD.y);vec2 q=mat2(c,-s,s,c)*u;float n=vn(vec3(q*2.1,vD.y*3.))*.6+vn(vec3(q*4.7,vD.y*5.+3.))*.4;
       float a=smoothstep(1.,.25,sqrt(r2)+(n-.5)*.9)*vC.a;if(a<.004)discard;/* round light: the sunny side of a ball of cloud */
       vec3 N=normalize(vec3(u.x,-u.y,sqrt(1.-r2)+.35)+(n-.5)*.6);float l=.52+.48*max(0.,dot(N,uSun));
       vec3 k=vC.rgb*l*(.75+.4*n);k=mix(k,vec3(1.6,.62,.16)*(.6+n),vD.z);gl_FragColor=vec4(k*a,a);}
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
     }`});
  const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=5;o.onBeforeRender=(r,s,cam)=>{r.getDrawingBufferSize(_d2);m.uniforms.uH.value=_d2.y*.5;m.uniforms.uSun.value.copy(sunDir).transformDirection(cam.matrixWorldInverse);};return o;};
const _d2=new THREE.Vector2(),_c=new THREE.Color();
const smk=(p,v,{s=.4,g=.8,l=1.4,c=0xd8d0c4,a=.5,d=1.2,hot=0,lift=0,spark=0}={})=>{SMK.L=SMK.L||[];if(SMK.L.length>=SN)SMK.L.shift();_c.set(c);SMK.L.push({p:p.clone(),v:v.clone(),s,g,l,t:0,r:_c.r,G:_c.g,b:_c.b,a,d,hot,lift,spark,w:Math.random()*TAU,sp:(Math.random()-.5)*.9});};
SMK.tick=dt=>{const L=SMK.L||(SMK.L=[]);if(!L.length){if(SMK.o){scene.remove(SMK.o);SMK.o.geometry.dispose();SMK.o.material.dispose();SMK.o=null;}return;}if(!SMK.o){SMK.o=smkMake();scene.add(SMK.o);}
  const G=SMK.o.geometry,P=G.attributes.position.array,C=G.attributes.col.array,D=G.attributes.dat.array;let n=0;
  for(let i=L.length-1;i>=0;i--){const q=L[i];q.t+=dt;if(q.t>=q.l)L.splice(i,1);}
  /* the furthest first */const cp=camera.position;for(const q of L)q.z=q.p.distanceToSquared(cp);L.sort((a,b)=>b.z-a.z);
  for(const q of L){const f=q.t/q.l;q.v.multiplyScalar(Math.exp(-q.d*dt));q.p.addScaledVector(q.v,dt);q.w+=q.sp*dt;const sz=q.spark?q.s*(1-f):q.s+q.g*(1-Math.exp(-q.t*1.6)),h=q.p.length(),lo=R+sz*.34;
    if(!q.spark&&h<R+6){_v.copy(q.p).divideScalar(h);if(q.lift)q.p.addScaledVector(_v,q.lift*dt*f);if(h<lo){const vn=q.v.dot(_v);if(vn<0)q.v.addScaledVector(_v,-vn);q.p.addScaledVector(_v,(lo-h)*Math.min(1,dt*10));}}
    P[n*3]=q.p.x;P[n*3+1]=q.p.y;P[n*3+2]=q.p.z;C[n*4]=q.r*(q.spark?3:1);C[n*4+1]=q.G*(q.spark?3:1);C[n*4+2]=q.b*(q.spark?3:1);C[n*4+3]=q.a*Math.min(1,q.t/.10)*(1-f)*(q.spark?1:(1-f*.4));D[n*4]=sz;D[n*4+1]=q.w;D[n*4+2]=q.hot*Math.max(0,1-q.t/.45);D[n*4+3]=q.spark;n++;}
  G.setDrawRange(0,n);for(const k of['position','col','dat'])G.attributes[k].needsUpdate=true;};
/* what lies on the ground there, for the dust */
const dustC=()=>theme==='desert'?0xe0b48a:theme==='earth'?0xcdc3ae:0xb9b4c4;
/* the jet hits the ground at `at` (its height over the ground h): smoke runs out in all directions, away from the rocket */
const blast=(I,at,h,pw,dt)=>{if(I.gg)I.gg.visible=false;const near=cl(1-h/5.5);if(!I.gg){const m=new THREE.MeshBasicMaterial({map:PLM.glowTex(),color:0xff9a48,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});I.gg=new THREE.Mesh(new THREE.PlaneGeometry(1,1),m);I.gg.renderOrder=4;I.fx.add(I.gg);}/* the ground lit by the jet */{const u=_w.copy(at).normalize(),k=cl(1-h/9)*pw;I.gg.visible=k>.01;I.gg.position.copy(u).multiplyScalar(R+.09);I.gg.quaternion.setFromUnitVectors(_v.set(0,0,1),u);I.gg.scale.setScalar(5+5*k+.4*Math.sin(I.t*51));I.gg.material.opacity=.75*k;}if(near<=0||pw<.05)return;I.bl=(I.bl||0)+dt*(26+80*near)*pw;const u=_w.copy(at).normalize().clone(),[ex,ez]=basisAt(u),c=dustC();while(I.bl>1){I.bl--;const a=Math.random()*TAU,o=new V3().addScaledVector(ex,Math.cos(a)).addScaledVector(ez,Math.sin(a)),r=.45+Math.random()*.35;
    smk(u.clone().multiplyScalar(R+.12).addScaledVector(o,r),o.multiplyScalar((4.5+Math.random()*4.5)*(.45+.55*near)).addScaledVector(u,.25+Math.random()*.7),{s:.30+Math.random()*.25,g:1.1+Math.random()*1.1,l:1.5+Math.random()*1.7,c,a:.16+.34*near,d:1.7,hot:.8*near,lift:.5});
    if(Math.random()<.22)smk(u.clone().multiplyScalar(R+.10).addScaledVector(o,.05),new V3().addScaledVector(ex,Math.cos(a)).addScaledVector(ez,Math.sin(a)).multiplyScalar(5+Math.random()*5).addScaledVector(u,1.5+Math.random()*3),{s:.07,g:0,l:.35+Math.random()*.4,c:0xffa040,a:1,d:1,spark:1});}};
/* sparks the jet carries away, and small white puffs of the steering jets */
const sparks=(I,pos,nose,pw,dt)=>{I.sk=(I.sk||0)+dt*22*pw;while(I.sk>1){I.sk--;const s=new V3().randomDirection().multiplyScalar(.7);smk(pos.clone().addScaledVector(nose,-.3).addScaledVector(s,.12),nose.clone().multiplyScalar(-9-Math.random()*7).add(s),{s:.035+Math.random()*.04,g:0,l:.25+Math.random()*.35,c:Math.random()<.6?0xffa040:0xffd890,a:.9,d:.4,spark:1});}};
const rcs=(I,p,out)=>{for(let i=0;i<5;i++)smk(p.clone().addScaledVector(out,.06*i),out.clone().multiplyScalar(2.4+Math.random()*1.6).add(new V3().randomDirection().multiplyScalar(.35)),{s:.05,g:.5,l:.45+Math.random()*.25,c:0xf4f6ff,a:.34,d:1.5});try{sample('spr-hiss',{g:.10,rate:1.5});}catch(e){}};
/* ================= the sky of the menu: dust clouds, a band of stars, bright ones ================= */
const skyMake=()=>{const hi=SET.gfx!=='low',W=hi?3072:1536,H=W/2,rt=new THREE.WebGLRenderTarget(W,H,{depthBuffer:false,type:THREE.HalfFloatType});rt.texture.wrapS=THREE.RepeatWrapping;
  const bm=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 v;${NOISE}
    float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<7;i++){s+=a*vn(p);p=p*2.03+vec3(7.1,3.7,1.9);a*=.5;}return s;}
    void main(){float a=v.x*6.2831853,b=(v.y-.5)*3.1415927;vec3 d=vec3(cos(b)*cos(a),sin(b),cos(b)*sin(a));
      vec3 w=d*2.3+1.6*vec3(fb(d*2.+4.),fb(d*2.+11.),fb(d*2.+19.));float n=fb(w),m=fb(w*1.9+5.);
      n=clamp((n-.5)*1.45+.5,0.,1.);m=clamp((m-.5)*1.5+.5,0.,1.);float fi=fb(d*17.+w*2.);n+=.22*(fi-.5);float band=dot(d,normalize(vec3(.35,.86,-.36)));float g=exp(-band*band*7.),lane=smoothstep(.42,.62,fb(d*5.+vec3(3.)));
      vec3 c=mix(vec3(.004,.007,.020),vec3(.010,.022,.055),n);
      c+=g*mix(vec3(.030,.035,.085),vec3(.16,.09,.12),smoothstep(.35,.75,m))*(.35+1.5*smoothstep(.35,.8,n))*(1.-.72*lane);
      c+=vec3(.02,.11,.13)*smoothstep(.52,.80,fb(d*1.7+vec3(21.)))*smoothstep(.40,.75,m)*1.3;
      c+=vec3(.16,.035,.11)*smoothstep(.54,.82,fb(d*1.5+vec3(41.)))*smoothstep(.38,.72,n)*1.2;
      gl_FragColor=vec4(c,1.);}`});
  const sc=new THREE.Scene(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),bm);q.frustumCulled=false;sc.add(q);const o=renderer.getRenderTarget(),tm=renderer.toneMapping;renderer.toneMapping=THREE.NoToneMapping;renderer.setRenderTarget(rt);renderer.render(sc,new THREE.Camera());renderer.setRenderTarget(o);renderer.toneMapping=tm;q.geometry.dispose();bm.dispose();
  const g=new THREE.Group(),dome=new THREE.Mesh(new THREE.SphereGeometry(900,48,32),new THREE.MeshBasicMaterial({map:rt.texture,side:THREE.BackSide,transparent:true,depthWrite:false,fog:false}));dome.renderOrder=-60;dome.frustumCulled=false;g.add(dome);
  /* bright stars, each with its own colour, twinkling a little */
  const N=hi?6200:3200,P=[],BN=new V3(.35,.86,-.36).normalize(),C=[],S=[];let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<N;i++){let z=r()*2-1,a=r()*TAU,k=Math.sqrt(1-z*z);if(i%5){/* most of them in the band */_v.set(k*Math.cos(a),z,k*Math.sin(a));const q=_v.dot(BN);_v.addScaledVector(BN,q*Math.abs(q)*.8-q).normalize();z=_v.y;a=Math.atan2(_v.z,_v.x);k=Math.sqrt(1-z*z);}P.push(k*Math.cos(a)*850,z*850,k*Math.sin(a)*850);const h=r();_c.setHSL(h<.5?.60:h<.8?.10:.03,.55*r(),.80);C.push(_c.r,_c.g,_c.b);S.push(i<420?1.5+5.5*Math.pow(r(),6):.55+.75*r(),r()*TAU);}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));sg.setAttribute('col',new THREE.Float32BufferAttribute(C,3));sg.setAttribute('dat',new THREE.Float32BufferAttribute(S,2));
  const smt=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:{value:0},uA:{value:1},uK:{value:1}},vertexShader:'attribute vec3 col;attribute vec2 dat;varying vec3 vC;varying float vB;uniform float uT,uK;void main(){float w=.8+.2*sin(uT*(1.5+dat.x*.2)+dat.y);vC=col*w;vB=dat.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);float s=dat.x*3.2*uK;/* one too small for a dot is a faint dot */vC*=min(1.,s*s/9.);gl_PointSize=max(3.,s);}',
    fragmentShader:'varying vec3 vC;varying float vB;uniform float uA;void main(){vec2 u=gl_PointCoord*2.-1.;float r=length(u),c=pow(max(0.,1.-r),4.)*2.2;/* the brightest have a fine cross */float x=vB>4.?(exp(-abs(u.x)*26.)*max(0.,1.-abs(u.y)*1.1)+exp(-abs(u.y)*26.)*max(0.,1.-abs(u.x)*1.1))*.45:0.;gl_FragColor=vec4(vC*(c+x)*uA,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  const st=new THREE.Points(sg,smt);st.frustumCulled=false;st.renderOrder=-59;g.add(st);g.userData={dome,smt,rt,sg};return g;};
const skyFree=()=>{FILM.lit=0;if(typeof STARS!=='undefined'&&STARS)STARS.visible=true;const g=FILM.sky;if(!g)return;FILM.sky=null;scene.remove(g);const u=g.userData;u.dome.geometry.dispose();u.dome.material.dispose();u.rt.dispose();u.sg.dispose();u.smt.dispose();};
const skyTick=(I,k)=>{FILM.lit=k;/* the everyday stars are coarser: they wait */if(typeof STARS!=='undefined'&&STARS)STARS.visible=k<.6;if(!FILM.sky){FILM.sky=skyMake();scene.add(FILM.sky);}const g=FILM.sky,u=g.userData;g.position.copy(camera.position);g.visible=k>.004;u.dome.material.opacity=k;u.smt.uniforms.uA.value=k;u.smt.uniforms.uT.value=I.t%900;u.smt.uniforms.uK.value=renderer.getPixelRatio()*innerHeight/900;};
/* ================= your planets, all round ================= */
/* evenly round the rocket: each has its own direction (az from the way it flies, el up or down), its own distance; they go round very slowly */
const EL=[.16,-.13,.26,-.03,-.24,.09,.31,-.17,.03,-.29],DI=[96,150,118,190,84,140,104,170,126,92],SZ=[1,1.5,.85,2.1,.8,1.3,1.1,1.7,1,.9];
const ring=()=>{const n=GAL.list.length;GAL.list.forEach((P,i)=>{if(P.az!=null)return;P.az=(i+.5)*TAU/Math.max(3,n)+.16*Math.sin(i*5.1);P.el=EL[i%10];P.D=DI[i%10];
    const size=P.deb?24:P.g.userData.R*2;P.sc=(6.2+2.6*Math.sqrt(size/20))*SZ[i%10]/(P.deb?DEB.Rh*3.3:P.g.userData.R);P.k0=P.sc;P.rad=P.sc*(P.deb?DEB.Rh*3.3:P.g.userData.R);});FILM.n=n;};
const ringDir=(P,B,o)=>{const a=P.az+FILM.turn,c=Math.cos(P.el);return o.copy(B.x).multiplyScalar(Math.cos(a)*c).addScaledVector(B.z,Math.sin(a)*c).addScaledVector(B.y,Math.sin(P.el));};
const ringTick=(dt,B,k)=>{if(!GAL.on){galBuild();FILM.n=-1;}if(FILM.n!==GAL.list.length)ring();for(const m of minis.values()){if(m.imp)m.imp.visible=false;if(m.g.parent===scene)scene.remove(m.g);}
  for(const P of GAL.list){ringDir(P,B,_v).multiplyScalar(P.D).add(B.o);const s=P.k0*k;if(P.deb){DEB.at=_v.clone();DEB.sc=Math.max(1e-4,s);continue;}const g=P.g;g.visible=k>.02;g.scale.setScalar(Math.max(1e-4,s));g.position.copy(_v);P.ang+=dt*P.w;g.quaternion.setFromAxisAngle(P.spin,P.ang);
    const U=g.userData.U;if(U){g.updateMatrixWorld(true);g.getWorldQuaternion(_q).invert();U.uLight.value.copy(sunDir).applyQuaternion(_q).normalize();U.uTime.value=WU.uTime.value;}for(const o of g.userData.anims||[])try{o.userData.anim(clock.elapsedTime);}catch(e){}}};
/* ================= the shots ================= */
/* k 0..1 = how far the shot is; B: x = the way it flies, y = away from your planet, z = the side; FILM.look = the azimuth of the planet this shot is about */
const mix=(a,b,k)=>a+(b-a)*k;
const SHOTS={
 wide:{T:11,f:k=>({az:FILM.look+mix(-.13,.02,k),el:mix(-.06,.05,k),d:mix(8.6,7.2,k),x:.36,y:.02,fov:46})},
 hull:{T:8,f:k=>({az:FILM.look+mix(.10,-.08,k),el:mix(.10,-.03,k),d:2.55,x:.30,y:0,off:mix(-.45,.75,sm(k)),fov:42})},
 fire:{T:8.5,f:k=>({az:FILM.look+mix(-.16,.10,k),el:mix(-.12,.02,k),d:mix(3.5,3.0,k),x:.32,y:.04,off:-1.2,fov:44})},
 pass:{T:9,f:k=>{/* it comes from far ahead and goes by */const s=mix(13,-15,s5(k)*.55+k*.45);return{abs:1,s,side:2.9,h:mix(-1.0,.8,k),fov:mix(44,52,sm(Math.abs(k-.5)*2)),x:.26,y:0};}},
 window:{T:8,f:k=>({win:1,az:mix(-.62,-.22,sm(k)),el:mix(-.20,.02,k),d:mix(2.1,1.75,k),x:.34,y:.02,fov:40})},
 far:{T:9.5,f:k=>({az:FILM.look+mix(.05,-.05,k),el:FILM.lel*mix(.9,1.05,k),d:mix(19,14.5,k),x:.40,y:mix(.16,-.02,k),fov:30})},
 home:{T:9.5,f:k=>({down:1,t:mix(.50,.62,k),yaw:mix(.20,.30,k),d:mix(9,7.4,k),x:.34,y:mix(.30,.36,k),fov:50})}};/* over your own planet, which lies below on the right */
const ORDER=['wide','fire','far','window','pass','hull','home'];
const dip=v=>{let e=FILM.el;if(!e){e=FILM.el=document.createElement('div');e.id='filmDip';e.style.cssText='position:fixed;inset:0;background:#02030a;pointer-events:none;z-index:7;opacity:0';document.body.appendChild(e);}if(FILM.dv!==v){FILM.dv=v;e.style.opacity=v;e.hidden=v<=0;}};
const quietM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}};
const next=(first,B)=>{const F=FILM;for(let i=0;i<ORDER.length;i++){F.i=first?0:(F.i+1)%ORDER.length;const id=F.want||ORDER[F.i];F.want=null;if(id==='home'&&!TRD.ready)continue;if(id==='far'&&!GAL.list.length)continue;F.id=quietM()?'wide':id;break;}F.t=0;F.S=SHOTS[F.id];
  /* the planet it's about: one that hasn't been shown for a while, with the sun on the side you see */F.no=(F.no||0)+1;let b=null,bs=-9;for(const P of GAL.list){const d=ringDir(P,B,_v),side=Math.abs(d.dot(B.x)),s=-d.dot(sunDir)*1.1-(F.id==='pass'?0:Math.max(0,side-.45)*7)+Math.min(6,F.no-(P.seen||0))*.5-Math.abs(P.el)*(F.id==='far'?0:.8)+(F.id==='far'?P.rad/P.D*4:0);if(s>bs){bs=s;b=P;}}
  if(b){b.seen=F.no;F.look=b.az+F.turn-(F.id==='far'?.10:.02);F.lel=b.el;}else{F.lel=.1;/* nothing visited yet: with the sun behind you */F.look=Math.atan2(-sunDir.dot(B.z),-sunDir.dot(B.x))+.5;}};
/* where the camera is for a shot, and what it looks at */
const _r=new V3(),_u=new V3(),_f=new V3();
const frame=(o,B,rp,I)=>{const asp=innerWidth/innerHeight,x=asp<1?o.x*.2:o.x;let cp;const tv=Math.tan(o.fov*Math.PI/360),th=tv*asp;
  if(o.abs){cp=rp.clone().addScaledVector(B.x,o.s).addScaledVector(B.z,o.side*I.big*FILM.sg).addScaledVector(B.y,o.h);_f.copy(rp).sub(cp);const d=_f.length();_f.divideScalar(d);_r.crossVectors(_f,B.y).normalize();_u.crossVectors(_r,_f);return{cp,lk:rp.clone().addScaledVector(_r,-x*d*th).addScaledVector(_u,-o.y*d*tv),fov:o.fov};}
  if(o.down){_f.copy(rp).normalize().negate();_u.copy(B.z).multiplyScalar(FILM.sg).addScaledVector(_f,-_f.dot(B.z)*FILM.sg).normalize();const f=_f.clone().multiplyScalar(Math.cos(o.t)).addScaledVector(_u,Math.sin(o.t));_u.addScaledVector(f,-_u.dot(f)).normalize();_r.crossVectors(f,_u);_f.copy(f).multiplyScalar(Math.cos(o.yaw)).addScaledVector(_r,-Math.sin(o.yaw));_r.crossVectors(_f,_u).normalize();const d=o.d*I.big;cp=rp.clone().addScaledVector(_f,-d).addScaledVector(_r,-x*d*th).addScaledVector(_u,-o.y*d*tv);return{cp,lk:cp.clone().addScaledVector(_f,d),fov:o.fov,up:_u.clone()};}
  let az=o.az;if(o.win){/* in front of the window, wherever it has turned to */_f.set(0,0,1).applyQuaternion(I.g.quaternion);_r.crossVectors(B.x,_f).normalize();const c=Math.cos(o.az),s=Math.sin(o.az);_f.multiplyScalar(-c).addScaledVector(B.x,-s).normalize();}
  else _f.copy(B.x).multiplyScalar(Math.cos(az)*Math.cos(o.el)).addScaledVector(B.z,Math.sin(az)*Math.cos(o.el)).addScaledVector(B.y,Math.sin(o.el));
  const bg=o.win?1:1+(I.big-1)*.85;o.d*=bg;const at=o.win?I.g.position.clone().addScaledVector(B.x,I.rk.position.y+.58):rp.clone().addScaledVector(B.x,(o.off||0)*bg),up=Math.abs(_f.dot(B.y))>.9?B.x:B.y;_r.crossVectors(_f,up).normalize();_u.crossVectors(_r,_f);
  cp=at.clone().addScaledVector(_f,-o.d).addScaledVector(_r,-x*o.d*th).addScaledVector(_u,-o.y*o.d*tv);return{cp,lk:cp.clone().addScaledVector(_f,o.d),fov:o.fov};};
/* how tall the rocket is (it grows with its level): y of its middle, and its size against the first one */
const measure=I=>{const b=new THREE.Box3(),m=new THREE.Matrix4(),iv=new THREE.Matrix4();I.rk.updateMatrixWorld(true);iv.copy(I.rk.matrixWorld).invert();const go=o=>{if(o===I.plm||o===I.glo||o===I.flame||I.sit&&o===I.sit.root||!o.visible)return;if(o.isMesh&&o.geometry){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const g=o.geometry.boundingBox.clone().applyMatrix4(m.multiplyMatrices(iv,o.matrixWorld));if(isFinite(g.min.y)&&g.max.y-g.min.y<9)b.union(g);}for(const c of o.children)go(c);};go(I.rk);
  const h=b.isEmpty()?2:b.max.y-b.min.y;I.mid=b.isEmpty()?.45:Math.min(1.6,(b.max.y+b.min.y)/2-.1);I.big=cl(h/2.15,1,1.9);};
const basis=I=>{const x=I.C.clone().sub(I.S0).normalize(),r=I.S0.clone().normalize(),z=new V3().crossVectors(x,r).normalize(),y=new V3().crossVectors(z,x).normalize();return{x,y,z,o:I.S0.clone()};};
/* you, as you've dressed yourself, at the window: only once Little himself has loaded (newToon gives the classic stand-in before that), made anew when the look changes. SIT = how big he is and where, all of him inside the hull */
const SIT={s:.385,x:0,y:.155,z:.34};FILM.SIT=SIT;
const lookKey=()=>{const{top,hat,cloth,lskin,lshoe,hatCol,hatDes,mouth,leye,dj}=TOON.cfg;return[top,hat,cloth,lskin,lshoe,hatCol,hatDes,mouth,leye,dj].join();};
const sitPlace=I=>{if(I.sit||I.cut){I.rk.updateWorldMatrix(true,false);for(let i=0;i<CUT.length;i++)CUT[i].copy(CUT0[i]).applyMatrix4(I.rk.matrixWorld);}};
/* nothing of him outside the round cabin behind the glass (the model's Cabin: radius .21 round x 0, y .56): twelve planes round it cut everything he has on, whatever he does and wears */
const CUT=Array.from({length:12},()=>new THREE.Plane()),CUT0=CUT.map((p,i)=>{const a=i/12*Math.PI*2,n=new V3(-Math.cos(a),-Math.sin(a),0);return new THREE.Plane(n,.198-n.y*.56);});/* and eight that lean in, so nothing comes through the bulging glass */for(let i=0;i<8;i++){const a=i/8*Math.PI*2,q=1/Math.hypot(1,.75);CUT.push(new THREE.Plane());CUT0.push(new THREE.Plane(new V3(-Math.cos(a)*.75*q,-Math.sin(a)*.75*q,-q),q*(.565+.75*Math.sin(a)*.56)));}
const sitCut=o=>{renderer.localClippingEnabled=true;const own=m=>{const c=m.clone();if(m.onBeforeCompile){c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;}c.clippingPlanes=CUT;if(c.isShaderMaterial)c.clipping=true;return c;};
  o.traverse(x=>{if(!x.isMesh)return;x.frustumCulled=false;x.castShadow=false;x.material=Array.isArray(x.material)?x.material.map(own):own(x.material);});};
/* the seat's cushion would go right through him; its back stays, behind him */
const noCushion=rk=>rk.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position||o.geometry.attributes.position.count!==24)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox.clone(),i=rk.matrixWorld.clone().invert();b.copy(g.boundingBox).applyMatrix4(i.multiply(o.matrixWorld));if(b.max.y<.5&&b.min.y>.35&&b.max.z>.28)o.visible=false;});
/* the same for the opening film's seat (13jb): T = him, sitting in I's rocket */
FILM.seat=(I,T)=>{T.root.scale.setScalar(SIT.s);T.root.position.set(SIT.x,SIT.y,SIT.z);I.rk.updateWorldMatrix(true,true);sitCut(T.root);noCushion(I.rk);I.cut=1;};
const sitter=(I,dt)=>{const k=TOON.tpl&&TOON.tplLittle?lookKey():'';if(I.sit&&I.sitK!==k){I.sit.root.removeFromParent();I.sit=null;}if(!k)return;
  if(!I.sit){I.sit=newToon();I.sitK=k;I.sit.root.userData.keep=1;try{opLighter(I.sit,.2);}catch(e){}sitCut(I.sit.root);noCushion(I.rk);}const o=I.sit.root;if(o.parent!==I.rk)I.rk.add(o);o.scale.setScalar(SIT.s);o.position.set(SIT.x,SIT.y,SIT.z);o.rotation.y=.35*Math.sin(I.t*.5)*Math.sin(I.t*.23+1);toonAnim(I.sit,dt,{speed:0,air:false,vy:0,swim:false});};
/* everything the film has put up, taken down */
FILM.off=()=>{FILM.on=0;FILM.lift=null;FILM.B=null;skyFree();dip(0);clouds.visible=theme==='earth';clouds.scale.setScalar(1);if(camera.fov!==50){camera.fov=50;camera.updateProjectionMatrix();}};
const setCam=(c,up)=>{const I=intro;I.cp=c.cp.clone();I.lk=c.lk.clone();camera.position.copy(c.cp);camera.up.copy(up);camera.lookAt(c.lk);if(Math.abs(camera.fov-c.fov)>.001){camera.fov=c.fov;camera.updateProjectionMatrix();}};
/* ================= a frame of the menu ================= */
const menuStep=(I,dt)=>{const F=FILM;if(!I.first){const w=wreckInfo();if(w)w.o.visible=false;}
  if(!F.on||F.I!==I){F.on=1;F.I=I;F.t=0;F.turn=F.turn||0;F.roll=0;F.sg=1;F.B=basis(I);F.from=I.cp?{cp:I.cp.clone(),lk:I.lk.clone(),fov:camera.fov}:null;F.q0=I.g.quaternion.clone();F.ft=0;measure(I);ringTick(dt,F.B,F.from?0:1);next(1,F.B);}
  const B=F.B;F.turn+=dt*.006;F.t+=dt;F.ft+=dt;if(F.lift){const l=F.lift,a=I.S0.length(),tau=Math.max(1.3,(l.r1-l.r0)/Math.max(2,l.v));l.t+=dt;const b=l.r1-(l.r1-l.r0)*Math.exp(-l.t/tau),d=I.S0.clone().multiplyScalar(b/a-1);I.S0.add(d);I.C.add(d);B.o.add(d);if(F.from){F.from.cp.add(d);F.from.lk.add(d);}if(l.r1-b<.05)F.lift=null;}
  ringTick(dt,B,F.from?sm((F.ft-.3)/2.6):1);skyTick(I,F.from?Math.max(sm(F.ft/2.6),sm((camera.position.length()/R-1.7)/1.5)):1);
  /* it cruises: a slow roll, a little sway, the fire half open */
  F.roll+=dt*.16;const rp=I.S0.clone().addScaledVector(B.y,Math.sin(I.t*.7)*.07).addScaledVector(B.z,Math.sin(I.t*.43)*.05);_q.setFromUnitVectors(UP,B.x);_q2.setFromAxisAngle(UP,F.roll);_q.multiply(_q2);_q2.setFromAxisAngle(B.z,.025*Math.sin(I.t*.6));_q.premultiply(_q2);
  if(F.from&&F.ft<2.5)I.g.quaternion.copy(F.q0).slerp(_q,sm(F.ft/2.5));else I.g.quaternion.copy(_q);I.g.position.copy(rp);I.flame.visible=true;I.flame.scale.y=1.02+.10*Math.sin(I.t*2.3)+.05*Math.sin(I.t*7.1);
  sparks(I,rp.clone().addScaledVector(B.x,NZ()+I.rk.position.y),B.x,.8,dt);
  sitter(I,dt);clouds.visible=F.id==='home'&&theme==='earth';
  const T=F.S.T;if(F.t>=T){next(0,B);F.sg=Math.random()<.5?-1:1;F.from=null;}
  const k=F.t/F.S.T,mid=rp.clone().addScaledVector(B.x,I.rk.position.y+I.mid);/* the middle of the rocket */let c=frame(F.S.f(k),B,mid,I);
  if(F.from){const w=s5(F.ft/3.2);c={cp:F.from.cp.lerp(c.cp,0).clone().lerp(c.cp,w),lk:F.from.lk.clone().lerp(c.lk,w),fov:mix(F.from.fov,c.fov,w)};}
  camOutside(c.cp,[[new V3(),R+2]]);const e=.38;dip(quietM()?0:F.from?0:Math.max(F.no>1?1-F.t/e:0,F.S.T-F.t<e?1-(F.S.T-F.t)/e:0));setCam(c,c.up||B.y);return I.lk.clone();};
/* ================= Play: down to the ground ================= */
/* the place on the ground to watch from: looked for ray by ray in the first frames (sideFind): the sun behind it, nothing between it and the rocket */
  const sideInit=(I,L)=>{const W=L.W,up1=W.P,[e0,e1]=basisAt(up1);L.base=up1.clone().multiplyScalar(R);L.C=[];for(let i=0;i<20;i++){const a=i*TAU/20,s=e0.clone().multiplyScalar(Math.cos(a)).addScaledVector(e1,Math.sin(a));L.C.push({s,q:s.dot(sunDir)*.8-(waterDist(_v.copy(L.base).addScaledVector(s,8).normalize())<0?.3:0)});}L.C.sort((a,b)=>b.q-a.q);L.ci=0;L.side=L.C[0].s;L.gd=7.4;L.bq=-1e9;
  L.roots=scene.children.filter(o=>o!==I.g&&o!==I.fx&&o!==clouds&&o!==FILM.sky&&o!==SMK.o&&o!==W.o&&!GAL.list.some(p=>p.g===o)&&!o.isPoints&&!o.isLight&&!o.isSprite);};
const landInit=(I,L)=>{const W=L.W,F=FILM,rk=I.rk;rk.position.y=W.ly;const up1=W.P,n0=UP.clone().applyQuaternion(I.g.quaternion);/* the rocket hangs in its group so that it stands on the ground now: the picture must not jump */
  I.g.position.addScaledVector(n0,(F.ry==null?-.85:F.ry)-rk.position.y);L.p0=I.g.position.clone();L.q0=I.g.quaternion.clone();L.r0=L.p0.length();L.d0=L.p0.clone().divideScalar(L.r0);L.th=L.d0.angleTo(up1);
  L.ax=new V3().crossVectors(L.d0,up1);if(L.ax.lengthSq()<1e-8)L.ax.copy(basisAt(up1)[0]);L.ax.normalize();L.T=7.6+1.4*L.th/Math.PI+Math.min(1.5,(L.r0-R)/110);if(!I.big)measure(I);L.sg=L.ax.dot(sunDir)<0?-1:1;L.qE=poseAt(up1,W.f);L.base=up1.clone().multiplyScalar(R);
  L.c0={cp:camera.position.clone().sub(L.p0),fov:camera.fov};L.c0.lk=camera.getWorldDirection(new V3()).multiplyScalar(L.c0.cp.length()).add(L.c0.cp);L.u0=camera.up.clone();L.dip0=F.dv||0;
  sideInit(I,L);};
const rayC=new THREE.Raycaster();
const free=(L,a,b)=>{const d=b.distanceTo(a);rayC.camera=camera;rayC.set(a,_v.copy(b).sub(a).divideScalar(d));rayC.near=.05;rayC.far=d;for(const h of rayC.intersectObjects(L.roots,true)){let o=h.object,ok=1;while(o){if(o===L.W.o||!o.visible){ok=0;break;}o=o.parent;}if(!ok)continue;const m=h.object.material;if(m&&!Array.isArray(m)&&m.transparent&&m.opacity<.6||h.object.type==='LineSegments')continue;return h.distance;}return d;};
const sideFind=(I,L)=>{if(L.ci>=L.C.length||L.done)return;const c=L.C[L.ci++],P=L.W.P,h=1.2*I.big,a=L.base.clone().addScaledVector(P,h),full=7.4+2.2*(I.big-1);let d;try{d=free(L,a,L.base.clone().addScaledVector(c.s,full).addScaledVector(P,2.3));if(d>4)d=Math.min(d,free(L,L.base.clone().addScaledVector(P,h*2.2),L.base.clone().addScaledVector(c.s,full).addScaledVector(P,2.3)));}catch(e){d=full;}
  d=Math.min(full,d-.5);const q=c.q+Math.min(0,d-full)*.9;if(q>L.bq){L.bq=q;L.side=c.s;L.gd=Math.max(2.6,d);}if(d>=full-.6)L.done=1;/* sorted: the first free one is the best */};
/* where it is at second t */
const landAt=(L,t,o)=>{const u=cl(t/L.T),th=L.th*s5(u/.66),h=(L.r0-R)*(1-u*u*(3-2*u));return o.copy(L.d0).applyAxisAngle(L.ax,th).multiplyScalar(R+h);};
const landStep=(I,dt)=>{const L=I.land,W=L.W;if(!L.base){landInit(I,L);L.t=0;}sideFind(I,L);const lt=(L.t+=dt),T=L.T,u=lt/T,P=W.P;{const o=objs.items.get(W.k);if(o){W.o=o;o.visible=false;}}
  const rp=landAt(L,lt,new V3()),up=rp.clone().normalize();
  /* which way it stands: the nose away from the ground, leaning against the way it flies */
  _v.copy(landAt(L,lt+.04,_v)).sub(landAt(L,lt-.04,_w)).divideScalar(.08);_v.addScaledVector(up,-_v.dot(up));const sp=_v.length(),lean=cl(sp/22)*.95;
  _q.setFromUnitVectors(P,up).multiply(L.qE);const n=up.clone();if(sp>.01)n.addScaledVector(_v,-lean/sp).normalize();_q2.setFromUnitVectors(up,n);const qT=_q2.multiply(_q).clone();
  const k=s5((u-.05)/.36);I.g.quaternion.copy(L.q0).slerp(qT,k);const nose=UP.clone().applyQuaternion(I.g.quaternion);
  /* engine: off, the turn, lit once, down to the ground */
  let pw=0;if(u<.05)pw=.7*(1-u/.05);else if(u>.42&&u<1)pw=cl((u-.42)/.05)*(u<.80?.82:mix(.82,1,sm((u-.80)/.10)))*(u>.95?mix(1,.55,(u-.95)/.05):1);I.flame.visible=pw>.01;I.flame.scale.y=pw*1.5*(1+.05*Math.sin(lt*31));
  const mdlY=I.rk.position.y,mid=rp.clone().addScaledVector(nose,mdlY+I.mid),noz=rp.clone().addScaledVector(nose,mdlY+NZ());
  if(u>.10)once_(L,'rcs1',()=>rcs(I,mid.clone().addScaledVector(nose,.75),_r.crossVectors(nose,UP).normalize().clone()));if(u>.31)once_(L,'rcs2',()=>rcs(I,mid.clone().addScaledVector(nose,.75),_r.crossVectors(UP,nose).normalize().clone()));
  if(u>.42)once_(L,'lit',()=>{try{rengIgnite();}catch(e){}});
  if(pw>.2&&u>.4)sparks(I,noz,nose,pw,dt);const h=noz.length()-R;blast(I,noz,Math.max(0,h),I.pw||0,dt);
  if(u>=1){once_(L,'thud',()=>{try{noise(.30,320,1,.22,'lowpass');sample('car-slam',{g:.16,rate:.6});}catch(e){}const[e0,e1]=basisAt(P);for(let i=0;i<34;i++){const a=i/34*TAU,o=e0.clone().multiplyScalar(Math.cos(a)).addScaledVector(e1,Math.sin(a));smk(L.base.clone().addScaledVector(P,.12).addScaledVector(o,.5),o.multiplyScalar(3.2+Math.random()*2.2).addScaledVector(P,.3),{s:.3,g:1.1,l:1.3+Math.random()*.9,c:dustC(),a:.34,d:2.2,lift:.4});}});
    /* it gives a little on its fins, and stands */const q=lt-T;rp.addScaledVector(P,-.055*Math.exp(-q*5.5)*Math.sin(q*15));}
  I.g.position.copy(rp);
  /* the camera: from the shot it was in, a little back beside the rocket with the planet coming up behind it, then to its place on the ground, and there it waits */
  const bg=I.big,fwd=new V3().crossVectors(L.ax,up).normalize(),A=mid.clone().addScaledVector(up,6.7*bg).addScaledVector(L.ax,3.3*L.sg*bg).addScaledVector(fwd,-2.3*bg),c0=rp.clone().add(L.c0.cp),w1=s5((u-.02)/.38),w2=s5((u-.62)/.31);
  const G=L.base.clone().addScaledVector(L.side,L.gd).addScaledVector(P,2.3);if(!L.g)L.g=G.clone();L.g.lerp(G,Math.min(1,dt*6));
  const cp=c0.lerp(A,w1);cp.lerp(L.g,w2);camOutside(cp,[[new V3(),R+1.0]]);
  const lk=rp.clone().add(L.c0.lk).lerp(mid,s5(u/.30));lk.lerp(mid.clone().lerp(L.base.clone().addScaledVector(P,1.15*bg),.18),w2);
  /* the ground trembles under the jet */const near=u<1?cl(1-h/4)*pw:Math.exp(-(lt-T)*7)*1.2;if(near>0&&!quietM())lk.addScaledVector(L.side,.012*near*Math.sin(lt*71)).addScaledVector(P,.018*near*Math.sin(lt*53));
  const upv=L.u0.clone().lerp(up,s5(u/.5)).normalize();setCam({cp,lk,fov:mix(L.c0.fov,50,s5(u/.4))},upv);dip(L.dip0*Math.max(0,1-lt/.4));
  sitter(I,dt);clouds.visible=theme==='earth';clouds.scale.setScalar(mix(.72,1,s5((u-.04)/.22)));
  /* the menu's sky and planets go while you look down */const far=1-s5((u-.22)/.40);if(FILM.B&&GAL.on&&far>.003)ringTick(dt,FILM.B,far);else if(GAL.on)galOff();skyTick(I,far);if(far<=.003)skyFree();
  if(lt>T+1.15){finishLanding();return rp.clone();}return I.lk.clone();};
/* ================= Main menu: up again ================= */
/* it shakes on the ground while the jet builds up, lifts slowly, faster and faster, and tips over; the menu takes it on from there, still climbing (F.lift) */
const TO=1.15,TE=4.7,riseAt=s=>1.1*s*s+1.55*s*s*s;
const riseStep=(I,dt)=>{const K=I.takeoff,W=K.W,P=W.P;if(!K.base){K.t=0;K.r1=I.S0.length();sideInit(I,K);measure(I);K.dir=I.S0.clone().sub(P.clone().multiplyScalar(I.S0.dot(P)));if(K.dir.lengthSq()<1e-6)K.dir.copy(basisAt(P)[1]);K.dir.normalize();/* what the sky needs is made now, while it stands */try{if(!GAL.on)galBuild();GAL.list.forEach(p=>{if(p.g)p.g.visible=false;});if(GAL.on)FILM.n=-1;}catch(e){}skyTick(I,0);}
  sideFind(I,K);const kt=K.t+=dt,s=Math.max(0,kt-TO),h=riseAt(s),bend=.22*s*s*s,rp=K.base.clone().addScaledVector(P,h).addScaledVector(K.dir,bend),vel=P.clone().multiplyScalar(2.2*s+4.65*s*s+.6).addScaledVector(K.dir,.66*s*s),v=vel.length();vel.normalize();_q.setFromUnitVectors(P,vel);
  I.g.quaternion.copy(K.q0).premultiply(_q);const pw=cl(kt/TO)*1.0;I.flame.visible=true;I.flame.scale.y=1.5*pw;const sh=(kt<TO?pw:Math.max(0,1-s*.8))*.02;I.g.position.copy(rp).addScaledVector(K.side,sh*Math.sin(kt*67));
  once_(K,'rumble',()=>{try{rengIgnite();rengSet(.45,.4);}catch(e){}});if(s>0)once_(K,'roar',()=>{try{rengSet(1,.6);}catch(e){}});
  const noz=rp.clone().addScaledVector(vel,I.rk.position.y+NZ());blast(I,noz,Math.max(0,noz.length()-R),I.pw||0,dt);sparks(I,noz,vel,I.pw||0,dt);sitter(I,dt);
  /* the camera: low beside the pad, then up after it */const mid=rp.clone().addScaledVector(vel,I.rk.position.y+I.mid),bg=I.big,w=s5((s-.9)/2.4);if(!K.g)K.g=K.base.clone().addScaledVector(K.side,K.gd).addScaledVector(P,1.5);K.g.lerp(K.base.clone().addScaledVector(K.side,K.gd).addScaledVector(P,1.5),Math.min(1,dt*6));
  const cp=K.g.clone().lerp(mid.clone().addScaledVector(K.side,7*bg).addScaledVector(P,-2.6*bg).addScaledVector(K.dir,-2*bg),w);camOutside(cp,[[new V3(),R+.8]]);if(sh)mid.addScaledVector(P,sh*.8*Math.sin(kt*53)*cl(1-h/9));setCam({cp,lk:mid,fov:50},cp.clone().normalize().lerp(P,.5).normalize());
  skyTick(I,sm((cp.length()/R-1.7)/1.5));$('introCap').textContent='';
  if(kt>=TE){try{rengStop(2.5);}catch(e){}I.takeoff=null;I.menu=true;I.t=0;I.S0=rp.clone();I.C=rp.clone().addScaledVector(K.dir.clone().addScaledVector(vel,.25).normalize(),R*3);FILM.on=0;FILM.lift={r0:rp.length(),r1:Math.max(K.r1,rp.length()+4),v,t:0};document.body.classList.remove('rkTrans');$('title').hidden=false;document.body.classList.add('title');setTimeout(()=>$('tiPlay').focus(),50);}
  return I.lk.clone();};
const step=(I,dt)=>{I.t+=dt;let r;if(I.takeoff)return riseStep(I,dt);if(I.land){if(titleHold(I.land)){I.land.hold=(I.land.hold||0)+dt;/* not all is ready yet: it flies on for a moment (13pa) */I.rk.position.y=FILM.ry;r=menuStep(I,dt);}else r=landStep(I,dt);}else{r=menuStep(I,dt);FILM.ry=I.rk.position.y;}return r;};
{const f0=introUpdate;introUpdate=function(dt){const I=intro;if(I.menu||I.land||I.takeoff){const r=step(I,dt);$('introCap').textContent='';return r;}
  if(FILM.on){/* the opening film takes over, through a dip to black */FILM.off();FILM.cut=1;}return f0(dt);};}
/* the cockpit scene (13j) flies into this rocket: the sky stays as the film had it */
{const g0=galStep;galStep=function(dt,p,l,u){if(FILM.on&&FILM.B&&intro){ringTick(dt,FILM.B,1);skyTick(intro,1);}else g0(dt,p,l,u);};}
/* the old balls of colour are gone wherever this fire burns: only the opening film draws its own */
{const p0=puff;puff=function(pos,col,sz,vel,life,grav){if(intro&&!intro.first&&!grav)return;return p0(pos,col,sz,vel,life,grav);};}
/* the film ends with the intro, however it ends */
FILM.watch=dt=>{if(intro){sitPlace(intro);PLM.tick(intro,dt);if(PSC.on&&!PSC.inside&&Math.abs(camera.fov-50)>.05){camera.fov+=(50-camera.fov)*Math.min(1,dt*4);camera.updateProjectionMatrix();}if(FILM.cut>0){FILM.cut-=dt/.6;dip(Math.max(0,FILM.cut));}else if(FILM.dv&&(PSC.on||!FILM.on))dip(0);}else{if(FILM.on||FILM.sky)FILM.off();if(SMK.L&&SMK.L.length)SMK.tick(dt);}};
}
