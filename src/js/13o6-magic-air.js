/* ---------- things in the air on Lumbra (13o6) ----------
   Everything small that floats: smoke, bubbles, sparks, fireflies, falling star dust, halos round the lamps, mist, and the flames on the wicks (group g burns once g towers are lit). One draw for the whole planet: MAG.fx is filled while things are built (K.fx), a corner's place worked out in the shader. */
var MAG_FX=null;
function magFxMake(){const L=MAG.fx,W=MAG.wicks;let n=W.length;for(const q of L)n+=q.n;const g=new THREE.InstancedBufferGeometry(),b=new THREE.PlaneGeometry(1,1);g.index=b.index;g.attributes.position=b.attributes.position;const P=new Float32Array(n*4),Q=new Float32Array(n*4),D=new Float32Array(n*4),rnd=atlRng(77);let i=0;const col=c=>[(c>>16&255)/255,(c>>8&255)/255,(c&255)/255];
  for(const q of L)for(let k=0;k<q.n;k++,i++){P.set([q.p.x,q.p.y,q.p.z,(k+rnd()*.6)/q.n],i*4);Q.set([q.r,q.h,q.s*(.7+.6*rnd()),q.v*(.8+.4*rnd())],i*4);D.set([...col(Array.isArray(q.c)?q.c[Math.floor(rnd()*q.c.length)]:q.c),q.k],i*4);}
  for(const q of W){P.set([q.p.x,q.p.y,q.p.z,rnd()],i*4);Q.set([q.g,0,q.s,1],i*4);D.set([...col(q.c),7],i*4);i++;}
  g.setAttribute('aP',new THREE.InstancedBufferAttribute(P,4));g.setAttribute('aQ',new THREE.InstancedBufferAttribute(Q,4));g.setAttribute('aC',new THREE.InstancedBufferAttribute(D,4));g.instanceCount=n;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uT:{value:0},uNt:{value:1},uL:{value:0},uLi:{value:new THREE.Vector4()}},vertexShader:`attribute vec4 aP,aQ,aC;uniform float uT,uNt,uL;uniform vec4 uLi;varying vec2 vU;varying vec3 vC;varying vec4 vS;
   float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
   void main(){int k=int(aC.w+.5);float ph=aP.w,s=aQ.z,a=1.,ad=0.;vec3 up=normalize(aP.xyz),rx=normalize(cross(up,vec3(.31,.22,.925))),rz=cross(rx,up),p=aP.xyz;vU=position.xy*2.;vC=pow(aC.rgb,vec3(2.2));float d0=distance(cameraPosition,p),far=k==5||k==7?170.:k==6?120.:85.;
    float t=fract(uT*aQ.w*.12+ph),q=h1(ph*7.3+aQ.x)*6.283,r1=h1(ph*13.7);vec2 sz=vec2(1.);
    if(d0>far){gl_Position=vec4(0.,0.,-2.,1.);return;}
    if(k==0){/* smoke */p+=up*aQ.y*t+(rx*cos(q)+rz*sin(q))*aQ.x*(.25+t)+rx*sin(uT*.4+ph*9.+t*4.)*aQ.x*.6*t;s*=.55+2.1*t;a=.42*smoothstep(0.,.12,t)*(1.-t);}
    else if(k==1){/* bubbles */p+=up*aQ.y*t+(rx*cos(q)+rz*sin(q))*aQ.x*sqrt(r1)+(rx*sin(uT*1.7+ph*20.)+rz*cos(uT*1.3+ph*31.))*.12;float po=smoothstep(.95,1.,t);s*=(.6+.5*r1)*smoothstep(0.,.10,t)*(1.+po*.7);a=(1.-po);ad=.55;}
    else if(k==2){/* sparks */p+=up*aQ.y*t*(.6+.6*r1)+(rx*cos(q+t*3.)+rz*sin(q+t*3.))*aQ.x*(.3+t);s*=(1.-t)*(.6+.6*r1);a=smoothstep(0.,.08,t);ad=1.;}
    else if(k==3){/* fireflies */vec3 w=vec3(sin(uT*.31*aQ.w+q)+.5*sin(uT*.73+q*2.),sin(uT*.43+q*3.),cos(uT*.27*aQ.w+q*1.7)+.5*cos(uT*.61+q));p+=(rx*w.x+rz*w.z)*aQ.x*(.35+.65*r1)+up*(aQ.y*(.5+.45*w.y));a=smoothstep(-.2,.7,sin(uT*(.9+r1)+ph*50.))*(.25+.75*uNt);ad=1.;}
    else if(k==4){/* what falls: star dust, petals */p+=up*aQ.y*(1.-t)+(rx*(cos(q)*sqrt(r1)*aQ.x+sin(uT*.8+ph*30.)*.35)+rz*(sin(q)*sqrt(r1)*aQ.x+cos(uT*.6+ph*17.)*.35));a=smoothstep(0.,.1,t)*smoothstep(1.,.85,t)*(.5+.5*sin(uT*5.+ph*70.));ad=.9;}
    else if(k==5){/* a halo */a=(.75+.25*sin(uT*(3.+4.*r1)+ph*40.)*sin(uT*7.3+ph*9.))*uNt;ad=1.;p+=normalize(cameraPosition-p)*min(.5,s*.3);}
    else if(k==6){/* mist */p+=(rx*(cos(q)*sqrt(r1)*aQ.x+sin(uT*.05+ph*9.)*3.)+rz*(sin(q)*sqrt(r1)*aQ.x+cos(uT*.04+ph*7.)*3.))+up*(aQ.y*r1);a=.10*(.6+.4*sin(uT*.2+ph*20.))*smoothstep(2.,11.,d0);sz=vec2(2.2,.8);}
    else{/* a flame on a wick */float on=aQ.x<.5?1.:aQ.x>9.5?(aQ.x<10.5?uLi.x:aQ.x<11.5?uLi.y:aQ.x<12.5?uLi.z:uLi.w):smoothstep(aQ.x-.75+.55*r1,aQ.x-.25+.25*r1+.1,uL);on*=uNt*.35+.65;if(aQ.x>9.5)on*=1.+.25*sin(on*3.14159);if(on<=.001){gl_Position=vec4(0.,0.,-2.,1.);return;}vec3 V=normalize(cameraPosition-p),R=normalize(cross(up,V));float fl=sin(uT*9.+ph*40.)*.5+sin(uT*14.3+ph*17.)*.5;p+=R*position.x*2.*s*2.6*on+(up*(position.y*2.+.42)+R*fl*.05*max(0.,position.y+.1))*s*2.6*on;vS=vec4(on,1.,7.,fl);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);return;}
    vS=vec4(a,ad,float(k),r1);vec4 mv=viewMatrix*vec4(p,1.);mv.xy+=position.xy*s*2.*sz;gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`uniform float uT,uNt;varying vec2 vU;varying vec3 vC;varying vec4 vS;
   void main(){int k=int(vS.z+.5);float r=length(vU),a=vS.x,ad=vS.y;vec3 c=vC;
    if(k==0){float d=smoothstep(1.,.15,r+.18*sin(vU.x*4.+vS.w*30.)*sin(vU.y*5.+vS.w*9.));a*=d;c*=.55+.35*vU.y;}
    else if(k==1){float ring=smoothstep(.72,.93,r)*smoothstep(1.,.95,r),hi=smoothstep(.20,.05,length(vU-vec2(-.40,.42))),hi2=smoothstep(.13,.03,length(vU-vec2(.45,-.42)));a*=ring*.75+hi+hi2*.5+.10*step(r,.95);c=mix(c,vec3(1.),hi*.8)*(1.+hi);c+=.25*vec3(sin(vU.x*5.+uT),sin(vU.y*5.+2.),sin(vU.x*4.+vU.y*4.+4.))*ring;}
    else if(k==2||k==3){float g=exp(-r*r*7.)+.9*exp(-r*r*60.);a*=g*smoothstep(1.,.7,r);c*=2.4;}
    else if(k==4){float g=exp(-r*r*24.)+.6*exp(-abs(vU.x)*16.)*exp(-abs(vU.y)*3.5)+.6*exp(-abs(vU.y)*16.)*exp(-abs(vU.x)*3.5);a*=g*smoothstep(1.,.7,r);c*=1.6;}
    else if(k==5){a*=(pow(max(0.,1.-r),2.4)*.42);}
    else if(k==6){a*=smoothstep(1.,.1,r);}
    else{vec2 u=vU*2.6;u.y+=1.05;/* the drop: wide at the bottom, a tip that sways */float y=clamp(u.y/2.05,0.,1.),w=.62*sqrt(max(0.,y))*pow(max(0.,1.-y),.72)*1.65;float x=abs(u.x-.12*vS.w*y*y);float d=u.y>0.&&u.y<2.05?smoothstep(w+.05,w-.06,x):0.;float y2=clamp(u.y/1.25,0.,1.),w2=.36*sqrt(max(0.,y2))*pow(max(0.,1.-y2),.72)*1.65,in2=u.y>0.&&u.y<1.25?smoothstep(w2+.05,w2-.05,x):0.;
      vec3 f=mix(vC*vec3(1.5,1.05,.9),vec3(1.9,1.55,.9),in2);f=mix(f,vec3(.35,.5,1.6),smoothstep(.22,.0,y)*.6);float hl=pow(max(0.,1.-length(vU-vec2(0.,-.12))),2.6)*.38*uNt*(.9+.1*vS.w);gl_FragColor=vec4(f*d*1.5*vS.x+vC*hl*(1.-d)*vS.x,d*.92*vS.x);return;}
    if(a<.003)discard;gl_FragColor=vec4(c*a,a*(1.-ad));}`});
  const o=MAG_FX=new THREE.Mesh(g,m);o.frustumCulled=false;o.raycast=()=>{};o.renderOrder=6;o.name='lumbraAir';o.userData.lsw=LIT.sw;magG().add(o);return o;}
function magFx(t){if(MAG_BU)MAG_BU.material.uniforms.uT.value=t%5000;if(!MAG_FX){if(!MAG.done)return;magFxMake();}const U=MAG_FX.material.uniforms;U.uT.value=t%5000;U.uNt.value=MAG.night??1;U.uL.value=MAG.lit.reduce((a,b)=>a+b,0);U.uLi.value.set(...MAG.lit);}
