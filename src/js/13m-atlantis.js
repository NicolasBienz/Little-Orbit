/* ---------- Atlantis (13m): a 320 m ball of ocean, one little island, and a drowned city on the sea floor ----------
   The sea. st.water.sea = {seed}: water everywhere (waterDist, bedDepth and the planet shader ask it instead of the lakes). atlRaw(x,y,z) is how deep the sea floor lies under a
   direction (metres, negative on the island), atlPave how paved it is; both are worked out once into a cube of numbers (cubeField) that JS (atlDepth) and the shader (uHt: r depth,
   g paving) read the same way.
   Places are given as [u, v] metres from the middle of the city: +v runs away from the island, +u to the right of that (atlDir, atlUV). The city lies ATL_TH from the island.
     island (north pole, the rocket) → grand stair → harbour gate (0,-75) → avenue → acropolis (0,0) → palace (0,66); reef shelf and kelp round the island's other sides; the abyss beyond.
   The city itself: 13m2 (the builder), 13m3 (its quarters); plants and corals 13m4; fish 13m5; whales, squids and the enemies 13m6.
   Under water: the light falls off with depth and is broken up by the waves (SEA_GLSL, in every lit material: 00), the fog is drawn after everything else (farBlur, uUw) */
var ATL_R=160,ATL_TH=1.25,ATL_RB=120,ATL_KEY='neon-orbit-atlantis-v1',ATL_SEED=4217,ATL_POS=new THREE.Vector3(420,-60,260);
var ATL={on:false,st:null,g:new THREE.Group(),dep:0,under:false,job:null,glow:[],vents:[],chest:[],orr:null,heart:null,beacon:null,t:0,chunks:[],done:false};ATL.g.visible=false;scene.add(ATL.g);
/* ---- directions and places ---- */
const ATL_C0=new THREE.Vector3(0,Math.cos(ATL_TH),Math.sin(ATL_TH)),ATL_EU=new THREE.Vector3(1,0,0),ATL_EV=new THREE.Vector3(0,-Math.sin(ATL_TH),Math.cos(ATL_TH));
function atlDir(u,v,out){const r=Math.hypot(u,v),a=r/ATL_RB,k=r>1e-6?Math.sin(a)/r:1/ATL_RB;return(out||new THREE.Vector3()).copy(ATL_C0).multiplyScalar(Math.cos(a)).addScaledVector(ATL_EU,u*k).addScaledVector(ATL_EV,v*k);}
function atlUV(d){const c=Math.max(-1,Math.min(1,d.dot(ATL_C0))),a=Math.acos(c),x=d.dot(ATL_EU),y=d.dot(ATL_EV),s=Math.hypot(x,y),k=s>1e-9?a*ATL_RB/s:0;return[x*k,y*k];}
/* the frame you stand in at a place, turned by yaw: x, up, z */
function atlFrame(u,v,yaw=0){const o=atlDir(u,v),a=atlDir(u,v+.5).sub(o),z=a.addScaledVector(o,-a.dot(o)).normalize(),x=new THREE.Vector3().crossVectors(o,z).normalize(),c=Math.cos(yaw),s=Math.sin(yaw);return{o,x:x.clone().multiplyScalar(c).addScaledVector(z,-s),z:z.multiplyScalar(c).addScaledVector(x,s)};}
/* ---- a cube of numbers: raw(dir) -> [r, g], read back bilinearly the way the graphics card does ---- */
function cubeField(n,raw){const F={n,r:MCF.map(()=>new Float32Array(n*n).fill(NaN)),g:MCF.map(()=>new Float32Array(n*n)),tex:null,full:false},v=new THREE.Vector3();
  const tx=(f,i,j)=>{const k=j*n+i,h=F.r[f][k];if(h===h)return h;v.set(...MCF[f]((i+.5)/n*2-1,(j+.5)/n*2-1)).normalize();const q=raw(v.x,v.y,v.z);F.g[f][k]=q[1];return F.r[f][k]=q[0];};
  F.at=d=>{const x=d.x,y=d.y,z=d.z,ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z);let f,s,t,m;if(ax>=ay&&ax>=az){m=ax;f=x>0?0:1;s=x>0?-z:z;t=-y;}else if(ay>=az){m=ay;f=y>0?2:3;s=x;t=y>0?z:-z;}else{m=az;f=z>0?4:5;s=z>0?x:-x;t=-y;}
    const u=(s/m+1)*.5*n-.5,w=(t/m+1)*.5*n-.5,i=Math.floor(u),j=Math.floor(w),fu=u-i,fv=w-j,i0=i<0?0:i,i1=i+1>n-1?n-1:i+1,j0=j<0?0:j,j1=j+1>n-1?n-1:j+1;return(tx(f,i0,j0)*(1-fu)+tx(f,i1,j0)*fu)*(1-fv)+(tx(f,i0,j1)*(1-fu)+tx(f,i1,j1)*fu)*fv;};
  F.fill=function*(){if(F.full)return;for(let f=0;f<6;f++)for(let j=0;j<n;j++){for(let i=0;i<n;i++)tx(f,i,j);yield;}F.full=true;};
  F.texture=()=>{if(F.tex)return F.tex;for(const _ of F.fill());const H=THREE.DataUtils.toHalfFloat,im=F.r.map((A,f)=>{const D=new Uint16Array(n*n*2);for(let k=0;k<n*n;k++){D[k*2]=H(A[k]);D[k*2+1]=H(F.g[f][k]);}const t=new THREE.DataTexture(D,n,n,THREE.RGFormat,THREE.HalfFloatType);t.needsUpdate=true;return t;});
    const c=new THREE.CubeTexture(im,THREE.CubeReflectionMapping);c.format=THREE.RGFormat;c.type=THREE.HalfFloatType;c.minFilter=c.magFilter=THREE.LinearFilter;c.generateMipmaps=false;c.needsUpdate=true;return F.tex=c;};return F;}
/* ---- the sea floor ---- */
var ATL_N=null,ATL_PADS=[],ATL_FLD={};
const aSS=mSS,aMix=(a,b,t)=>a+(b-a)*t;
/* how deep the ground of the city lies at [u, v]: its terraces */
function atlCity(u,v){const r=Math.hypot(u,v),N=ATL_N;let D=40+.5*N(u*.035+9,v*.035,2);
  D-=5.5*aSS(-44,-92,u)*aSS(70,40,Math.abs(v-6));                                            /* the houses climb a hill in the west */
  D-=2.2*aSS(20,27,v)*aSS(44,38,Math.abs(u))*aSS(98,92,v);                                    /* towards the palace */
  {const x=u-48,y=(v+42)*1.18,q=Math.hypot(x,y);D+=2.6*aSS(19,12,q);}                           /* the arena's floor */
  D-=9*aSS(29.5,27.2,r);                                                                      /* the acropolis on its rock */
  return D;}
function atlRaw(x,y,z){const N=ATL_N||(ATL_N=mineNoise(ATL_SEED)),px=x*ATL_RB,py=y*ATL_RB,pz=z*ATL_RB,fb=(f,o)=>.6*N(px*f+o,py*f-o,pz*f)+.27*N(px*f*2.1+o,py*f*2.1,pz*f*2.1-o)+.13*N(px*f*4.3,py*f*4.3+o,pz*f*4.3);
  const th=Math.acos(Math.max(-1,Math.min(1,y))),ph=Math.atan2(x,z),s=th*ATL_R,ap=Math.abs(ph);_atA.set(x,y,z);
  const c=_atA.dot(ATL_C0),near=c>.35;let u=1e3,v=1e3;if(near)[u,v]=atlUV(_atA);
  /* the open sea floor: rolling, with crags */
  let D=44+15*fb(.013,3)+3.4*fb(.05,11);{const m=aSS(.02,.32,N(px*.02+4,py*.02,pz*.02)+.3*N(px*.06,py*.06+7,pz*.06));let q=1-Math.abs(N(px*.045,py*.045+3,pz*.045)*1.8);q=Math.max(0,q);D-=m*q*q*13;}
  /* round the island: a reef shelf to the right of it, kelp slopes behind, a wreck-strewn plain to the left */
  {const e=Math.exp(-(((ph-1.55)/.62)**2)),n=aSS(2.05,2.6,ap),m=aSS(150,112,s);D=aMix(D,13.5+5.5*fb(.05,21)-2.5*Math.max(0,N(px*.09,py*.09,pz*.09+4)),Math.min(1,e*1.25)*m);D=aMix(D,20+5*fb(.04,31),n*m*(1-Math.min(1,e*1.25)));}
  {const w=Math.exp(-(((ph+1.62)/.5)**2))*aSS(235,200,s)*aSS(60,95,s);D=aMix(D,35+2.6*fb(.03,41),w*.92);}
  /* the abyss: a long crooked trench on the far side, black smokers along its floor */
  {let dm=1e9;for(let i=0;i+1<ATL_TRENCH.length;i++){const a=ATL_TRENCH[i],b=ATL_TRENCH[i+1],ex=b.x-a.x,ey=b.y-a.y,ez=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*ex+(y-a.y)*ey+(z-a.z)*ez)/(ex*ex+ey*ey+ez*ez)));dm=Math.min(dm,Math.hypot(x-a.x-ex*t,y-a.y-ey*t,z-a.z-ez*t)*ATL_RB);}
    dm+=5*N(px*.045+8,py*.045,pz*.045);D=aMix(D,79+4*fb(.06,51),aSS(30,9,dm));D-=5*Math.exp(-(((dm-33)/7)**2));}
  /* the city's ground, level enough to build on */
  if(near){const e=Math.max(0,Math.hypot(Math.max(0,Math.abs(u)-78),Math.max(0,Math.abs(v-4)-72))),m=aSS(30,6,e+4*N(px*.05,py*.05+2,pz*.05));if(m>0)D=aMix(D,atlCity(u,v)+.10*N(px*.35,py*.35,pz*.35),m);}
  /* the island and its shore: a beach, then the slope down to whatever lies there */
  {const ri=19.5+2.1*Math.sin(2*ph+1)+1.5*Math.sin(3*ph+2.3)+.8*Math.sin(5*ph+.6)-2.2*Math.exp(-((ph/.35)**2)),d=s-ri;if(d<92){const L=aMix(70,34,aSS(.7,1.3,ap))+8*N(px*.03,py*.03,5),t=Math.max(0,Math.min(1,(d-4)/(L-4))),sl=.35+.13*Math.max(0,d)+(D-.35-.13*Math.max(0,d))*Math.pow(t*t*(3-2*t),1.15),h=d<0?.35-2.15*(1-Math.exp(d/6.5))*(1+.35*fb(.12,61))-.55*aSS(9,3,s):0;
      if(d<0)D=h;else D=d<L?sl:D;}}
  /* a level spot in the middle, where your rocket stands */if(s<5.2)D=aMix(-2.25,D,aSS(2.4,5.2,s));
  /* the grand stair: an even slope from the beach to the gate */
  {const w=x*ATL_RB*(1/Math.max(.2,Math.sin(th)))*Math.sin(th),k=aSS(11.5,8.2,Math.abs(w))*(z>0?1:0);if(k>0&&s>22&&s<101)D=aMix(D,aMix(1.1,40,(s-23)/(97.5-23))+.85*aSS(7.3,6.2,Math.abs(w))*aSS(24,26,s)*aSS(99,97,s),k*aSS(22,25,s)*aSS(101,97.5,s));}
  /* the ground under each building, level */
  if(near)for(const P of ATL_PADS){const a=u-P.u,b=v-P.v;if(Math.abs(a)>P.q||Math.abs(b)>P.q)continue;const lx=a*P.c-b*P.s,lz=a*P.s+b*P.c,e=Math.hypot(Math.max(0,Math.abs(lx)-P.w),Math.max(0,Math.abs(lz)-P.d));if(e<P.b)D=aMix(P.y,D,aSS(0,P.b,e));}
  let pv=0;if(near)pv=atlPave(u,v);if(s>22&&s<101&&z>0)pv=Math.max(pv,aSS(9.4,8.2,Math.abs(x*ATL_RB)));return[D,pv];}
var _atA=new THREE.Vector3(),ATL_TRENCH=[[2.25,-.75],[2.42,-.35],[2.55,.1],[2.62,.7],[2.5,1.3],[2.35,1.75]].map(([t,p])=>new THREE.Vector3(Math.sin(t)*Math.sin(p),Math.cos(t),Math.sin(t)*Math.cos(p)));
/* streets and squares: 1 in the middle of a paved place */
var ATL_ROADS=[/* [u0, v0, u1, v1, half width] */[0,-78,0,-26,6.4],[0,25,0,54,5.5],[-34,-30,-92,-40,3.2],[33,-26,58,-14,3.4],[-31,-4,-90,2,3],[31,4,58,7,3.4],[-24,22,-44,40,3.2],[24,22,40,42,3.4],[0,-68,-60,-66,3.4],[0,-68,72,-68,3.2],[-60,-66,-90,-40,2.6],[-62,2,-64,44,2.4],[-64,44,-44,60,2.6],[40,42,20,60,3],[62,8,54,38,3],[72,-68,74,-20,2.6],[74,-20,62,4,2.8]],
  ATL_SQUARES=[/* [u, v, half w, half d, round] */[0,-70,17,9,0],[-47,-46,17,13,0],[0,0,26,26,1],[0,58,20,8,0],[50,50,20,20,1],[-48,56,17,14,0],[48,-42,25,21,1],[62,5,13,11,0]];
function atlPave(u,v){let p=0;const r=Math.hypot(u,v);p=Math.max(p,aSS(36.5,35,r)*aSS(28,29,r));for(const[a,b,c,d,w]of ATL_ROADS){const ex=c-a,ey=d-b,t=Math.max(0,Math.min(1,((u-a)*ex+(v-b)*ey)/(ex*ex+ey*ey))),q=Math.hypot(u-a-ex*t,v-b-ey*t);if(q<w+1)p=Math.max(p,aSS(w+.8,w-.6,q));}
  for(const[a,b,w,d,o]of ATL_SQUARES){const e=o?Math.hypot((u-a)/w,(v-b)/d)*w-w:Math.max(Math.abs(u-a)-w,Math.abs(v-b)-d);if(e<1)p=Math.max(p,aSS(.8,-.6,e));}return p;}
function atlField(n=288){return ATL_FLD[n]||(ATL_FLD[n]=cubeField(n,atlRaw));}
/* how deep the floor lies under a direction (metres below the planet's radius; less than 0: dry land) */
function atlDepth(d){return atlField().at(d);}
function atlWD(d){const D=atlDepth(d);return(.35-D)*4;}
{const w0=waterDist;waterDist=function(dir,W=state.water){return W&&W.sea?atlWD(dir):w0(dir,W);};}
/* ---- the world ---- */
function atlState(){let st=null;try{st=fixUp(STORE.get(ATL_KEY));}catch(e){}if(!st||st.atlV!==1){st=atlNew();try{STORE.set(ATL_KEY,st);}catch(e){}}return st;}
function atlNew(){return{v:2,atlV:1,size:ATL_R*2,theme:'earth',name:'Atlantis',credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{},water:{v:6,lakes:[],rivers:[],sea:{seed:ATL_SEED}},nature:1,loose:1,plantsV:99,landing:[0,1,0]};}
/* ---- the shape of the floor into the planet's shader (its own copy, or a far one's) ---- */
function atlUpload(st,U,main){const on=!!(st&&st.water&&st.water.sea);U.uSea.value=on?1:0;if(on){U.uHt.value=atlField(main?288:96).texture();U.uN3.value=mineN3();}}
/* ================= how it looks ================= */
/* the surface from underneath: a round window straight up with the sky in it, bent by the ripples; further off it mirrors the deep */
var ATL_TOP=null,ATL_SNOW=null;
function atlTop(){if(ATL_TOP)return ATL_TOP;const m=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uT:{value:0},uSky:{value:new THREE.Color()},uDeep:{value:new THREE.Color()},uL:{value:new THREE.Vector3()},uDay:{value:1},uSt:{value:0},uN3:{value:mineN3()},...SUB_CUT,...WL_CUT},
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform highp sampler3D uN3;uniform float uT,uDay,uSt;uniform vec3 uSky,uDeep,uL;varying vec3 vP;uniform mat4 uSubM;uniform float uSubK;${SUB_INS}${WL_GLSL}
   /* the ready-made noise (uN3, 13g): its mip levels calm it down far off, where counted noise broke into blocks */
   float W0;/* how many texels of the noise one pixel covers, at size 1 */
   vec4 n4(vec3 x,float s){vec3 p=(x*s)*8.,i=floor(p-.5),f=p-.5-i;float w=W0*s;p=i+.5+mix(f*f*(3.-2.*f),f,smoothstep(.5,1.4,w));return clamp((textureLod(uN3,p*.015625,max(0.,log2(max(w,1e-4))))-.5)*1.5+.5,0.,1.);}
   /* two sizes of ripples, each leaning two ways; only the soft pattern (r): the others jump from cell to cell and drew square patches. Four looks at the picture in all: with more the surface cost twice as much as the rest of the view */
   vec4 rp4(vec3 p){float t=uT;return vec4(n4(p+vec3(t*.62,-t*.4,-t*.37),.8).r,n4(p.yzx+vec3(-t*.5,3.+t*.3,t*.55),.8).r,n4(p.zxy+vec3(t*.39,3.,-t*.35),2.3).r,n4(p+vec3(-t*.31,5.5+t*.42,t*.27),2.3).r)-.5;}
   void main(){if(uWlA.w>.5&&!wlUn(vP))discard;if(uSubK>.5&&subIns((uSubM*vec4(vP,1.)).xyz))discard;vec3 n=normalize(vP),I=normalize(vP-cameraPosition);float dl=length(vP-cameraPosition);W0=length(fwidth(vP))*8.;vec4 rr=rp4(vP);vec3 e1=normalize(cross(normalize(cameraPosition),vec3(.31,.83,.47))),e2=cross(normalize(cameraPosition),e1),dn=normalize(-n+(e1*(rr.x*.95+rr.z*.62)+e2*(rr.y*.95+rr.w*.62))*((.40+.48*uSt)/(1.+dl*.012)));float c=dot(-I,dn);vec3 T=refract(I,dn,1.33);float in_=smoothstep(.62,.70,c);
    float sg=max(dot(T,uL),0.);vec3 sky=uSky*(1.15+.35*pow(max(dot(T,n),0.),2.))+vec3(1.,.93,.78)*(pow(sg,700.)*26.+pow(sg,40.)*.9)*uDay;vec3 mir=uDeep*(1.30+1.1*rr.y+.5*rr.z)+uSky*.10*smoothstep(.02,.30,rr.x+rr.w*.5)*uDay;
    vec3 col=mix(mir,sky,in_);col+=uSky*.55*exp(-pow((c-.655)/.035,2.));gl_FragColor=vec4(col,1.);}`});
  const o=ATL_TOP=new THREE.Mesh(new THREE.SphereGeometry(ATL_R-.35,200,100),m);o.frustumCulled=false;o.raycast=()=>{};o.userData.noShadow=1;ATL.g.add(o);return o;}
/* specks drifting in the water: always the same cloud of them, wrapped round you */
function atlSnow(){if(ATL_SNOW)return ATL_SNOW;const n=900,P=new Float32Array(n*3),S=new Float32Array(n),B=26;for(let i=0;i<n;i++){P[i*3]=Math.random()*B;P[i*3+1]=Math.random()*B;P[i*3+2]=Math.random()*B;S[i]=Math.random();}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aS',new THREE.BufferAttribute(S,1));
  const m=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uUp:{value:new THREE.Vector3(0,1,0)},uC:{value:new THREE.Color()},uPx:{value:1}},transparent:true,depthWrite:false,vertexShader:`attribute float aS;uniform float uT,uPx;uniform vec3 uUp;varying float vS;void main(){float B=${B}.;vec3 q=position+uUp*(-uT*(.05+.09*aS))+vec3(sin(uT*.23+aS*40.),sin(uT*.19+aS*71.),cos(uT*.21+aS*93.))*.5;vec3 p=mod(q-cameraPosition,vec3(B))-B*.5+cameraPosition;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(uPx*(.7+1.9*aS*aS)*9./max(-v.z,.4),1.,uPx*7.);vS=aS;}`,
   fragmentShader:'uniform vec3 uC;varying float vS;void main(){vec2 q=gl_PointCoord-.5;float a=smoothstep(.25,.04,dot(q,q));gl_FragColor=vec4(uC*(.55+.7*vS),a*.85);}'});const o=ATL_SNOW=new THREE.Points(g,m);o.frustumCulled=false;o.raycast=()=>{};o.userData.noShadow=1;ATL.g.add(o);return o;}
const _atU=new THREE.Vector3(),_atC=new THREE.Color();
/* after the camera is where it will be: how deep it is decides the fog, the light and what you see of the surface */
function atlLook(){const F=farBlur.uniforms;F.uSbV.value.w=0;if(!ATL.on||flight){F.uUw.value.w=0;if(ATL.under){ATL.under=false;document.body.classList.remove('atl');}if(ATL_TOP)ATL_TOP.visible=false;if(ATL_SNOW)ATL_SNOW.visible=false;return;}
  const t=performance.now()/1000,cl=camera.position.length(),dep=ATL_R-.35-cl,un=dep>0,nr=dep>(ASB.inside&&fp&&!fp.tp?0:-.19)/* the eye just over the water: the line runs through the picture (13zz5b) */,day=LIT.dayK;ATL.dep=dep;if(un!==ATL.under){ATL.under=un;document.body.classList.toggle('atl',un);}
  const S=ATL.snow=atlSnow(),O=atlTop();O.visible=un;S.visible=un&&dep>.6;if(!nr){F.uUw.value.w=0;if(!(ASB.inside&&fp&&!fp.tp))return;}
  _atU.copy(camera.position).divideScalar(cl);const D=Math.max(0,dep),ex=(r,g,b)=>[Math.exp(-D*r),Math.exp(-D*g),Math.exp(-D*b)],k=.05+.95*day,a=ex(.052,.023,.0145),b=ex(.046,.019,.0115);
  F.uUwC.value.setRGB(.085*a[0]*k+.0015,.40*a[1]*k+.004,.47*a[2]*k+.010);F.uUwT.value.setRGB(.30*b[0]*k+.002,.74*b[1]*k+.006,.80*b[2]*k+.014);F.uUwB.value.setRGB(.022*a[0]*k+.0008,.15*a[1]*k+.002,.20*a[2]*k+.005);
  const up=_atU.clone().transformDirection(camera.matrixWorldInverse),L=sunDir.clone().transformDirection(camera.matrixWorldInverse);F.uUw.value.set(up.x,up.y,up.z,nr?.026+.00040*Math.min(D,50):0);F.uSbV.value.set(up.x,up.y,up.z,0);F.uUwL.value.set(L.x,L.y,L.z,day*Math.exp(-D*.021)*Math.max(0,Math.min(1,_atU.dot(sunDir)*2.2+.25)));F.uUwS.value=t%600;
  if(!nr){/* in the submarine, eye over the water */F.uInvP.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5]);F.uSbV.value.w=-dep;return;}
  F.uHazeK.value=0;F.uShaftK.value=0;F.uInvP.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5]);
  const U=O.material.uniforms;U.uT.value=t%1000;U.uSky.value.copy(scene.background).multiplyScalar(.95);U.uDeep.value.copy(F.uUwC.value).multiplyScalar(.9);U.uL.value.copy(sunDir);U.uDay.value=day;
  const W=S.material.uniforms;W.uT.value=t%10000;W.uUp.value.copy(_atU);W.uPx.value=renderer.getPixelRatio()*Math.max(.7,innerHeight/900);W.uC.value.setRGB(.30*a[0]*k+.02,.62*a[1]*k+.05,.62*a[2]*k+.07);}
/* ================= every frame ================= */
/* the light under water goes by how far a thing is from the planet's middle, so it's only on (SEA.l[0], the radius of the surface) while the world itself is drawn. What has a scene of its own
   (your hands, the cockpit, the pictures in the menus) lies round 0,0,0: with the sea on that counted as 159 m deep, and the tool in your hand was black */
SEA.v=0;{const b0=scene.onBeforeRender,a0=scene.onAfterRender;scene.onBeforeRender=function(...z){b0.apply(this,z);SEA.l[0]=SEA.v;};scene.onAfterRender=function(...z){SEA.l[0]=0;a0.apply(this,z);};}
function atlTick(dt){const on=!!(state&&state.water&&state.water.sea);
  if(on!==ATL.on||(on&&ATL.st!==state)){ATL.on=on;ATL.st=on?state:null;atlEnter(on);}
  if(!on){SEA.v=0;if(ATL_SEA.g&&ATL_SEA.un)atlSeaTick(0);if(typeof flight!=='undefined'&&flight&&flight.dest==='atlantis')atlWork(7);return;}
  const t=performance.now()/1000;ATL.t=t;SEA.v=ATL_R-.35;SEA.l[1]=t%2000;SEA.l[2]=1;if(ATL_MAT)ATL_MAT.userData.U.uAT.value=t%5000;atlCull();if(ATL.done){atlAliveTick(dt,t);atlFloraTick(t);gntTick(dt,t);fshTick(dt,t);atlFindTick(dt,t);}else atlSeaTick(t);}
/* draw only what you could see: near enough through the water, and not round the curve of the ball */
function atlCull(){if(ATL_FINE&&planet.geometry!==ATL_FINE)planet.geometry=ATL_FINE;const c=camera.position,un=ATL.under,q=SET.gfx,far=un?(q==='low'?62:98):42,near=q==='low'?16:q==='medium'?30:q==='high'?40:52;water.visible=!un;for(const o of ATL.chunks){const d=c.distanceTo(o.c)-o.r,v=d<far,h=v&&(!o.lo||d<near);o.hi.visible=h;if(o.lo)o.lo.visible=v&&!h;o.sh.visible=d<60;}}
function atlEnter(on){ATL.g.visible=on;atlUpload(on?state:null,planetMat.uniforms,true);if(on){if(!LND.on)atlWork();/* else the landing finishes it (13p) */}else{const F=farBlur.uniforms;F.uUw.value.w=0;water.visible=true;}}
/* the heavy part (the floor, then the city, quarter by quarter), a few milliseconds a frame while you fly there; ms left out: all of it, now */
function atlWork(ms){const J=ATL.job||(ATL.job=(function*(){yield*atlField(288).fill();atlField(288).texture();mineN3();yield;if(typeof atlCityBuild==='function')yield*atlCityBuild();if(typeof atlFloraBuild==='function')yield*atlFloraBuild();yield*fshBuild();if(typeof gntBuild==='function')yield*gntBuild();yield*atlFine();})());if(ATL.done)return;const t=performance.now();while(ms==null||performance.now()-t<ms)if(stepR(ATL_R,J).done){ATL.done=true;/* and off to the graphics card with it, while you're still in the air (13pa) */if(ms!=null)gpuAsk(ATL.g);break;}}
/* the ground's triangles are 1.8 m wide, a cliff of the city 2.3: its edge came out as a saw. Every edge along which the floor bends by more than ATL_BEND m is cut in two, twice over (once, while loading); all the rest stays as coarse as it was */
var ATL_FINE=null,ATL_BEND=.18;
function*atlFine(){if(ATL_FINE)return;const g=planetGeo(ATL_R),P=Array.from(g.attributes.position.array),v=new THREE.Vector3(),H=[];let I=g.index.array;
  const h=k=>{let q=H[k];if(q===undefined)q=H[k]=atlDepth(v.set(P[k*3],P[k*3+1],P[k*3+2]).normalize());return q;};
  for(let t=0;t<2;t++){const M=new Map(),O=[];const cut=(a,b)=>{const k=a<b?a*4194304+b:b*4194304+a;let m=M.get(k);if(m!==undefined)return m;m=-1;const ha=h(a),hb=h(b);v.set(P[a*3]+P[b*3],P[a*3+1]+P[b*3+1],P[a*3+2]+P[b*3+2]).normalize();const q=atlDepth(v),x=(ha+hb)/2;
      if(Math.abs(q-x)>ATL_BEND&&Math.min(q,x)<62){m=P.length/3;P.push(v.x*ATL_R,v.y*ATL_R,v.z*ATL_R);H[m]=q;}M.set(k,m);return m;};
    for(let i=0;i<I.length;i+=3){if(i%9000===0)yield;const a=I[i],b=I[i+1],c=I[i+2],x=cut(a,b),y=cut(b,c),z=cut(c,a),n=(x>=0)+(y>=0)+(z>=0);
      if(!n)O.push(a,b,c);else if(n===3)O.push(a,x,z,x,b,y,z,y,c,x,y,z);
      else if(n===1){if(x>=0)O.push(a,x,c,x,b,c);else if(y>=0)O.push(b,y,a,y,c,a);else O.push(c,z,b,z,a,b);}
      else if(x<0)O.push(c,z,y,z,a,b,z,b,y);else if(y<0)O.push(a,x,z,x,b,c,x,c,z);else O.push(b,y,x,y,c,a,y,a,x);}
    I=O;}
  const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));o.setIndex(new THREE.BufferAttribute(new Uint32Array(I),1));o.boundingSphere=new THREE.Sphere(new THREE.Vector3(),ATL_R);ATL_FINE=o;}
/* ================= moving about in it ================= */
/* the solid things near you (13m2 atlNear), looked up again when you've moved a few metres */
const _atQ=new THREE.Vector3();var ATL_NR={p:new THREE.Vector3(1e9,0,0),L:[]};
function atlHere(p){if(ATL_NR.p.distanceToSquared(p)>9||ATL_NR.st!==ATL_ST.length){ATL_NR.p.copy(p);ATL_NR.st=ATL_ST.length;ATL_NR.L=atlNear(p,12);}return ATL_NR.L;}
{const c0=cavePen;cavePen=function(d,y){if(!ATL.on||y==null||y<-1e8)return c0(d,y);const l=d.length();let pen=0;for(const h of[.35,.85,1.35]){_atQ.copy(d).multiplyScalar((R+y+h)/l);const q=.30-atlDist(_atQ,atlHere(_atQ),.6);if(q>pen)pen=q;}return pen;};}
/* the top of the stair on the beach: you walk on its steps, not on the sand they stand in */
{const g0=groundH;groundH=function(d){const g=g0(d);if(!ATL.on||d.z<=0)return g;const x=d.x*ATL_R;if(Math.abs(x)>6.9)return g;const s=Math.acos(Math.max(-1,Math.min(1,d.y/d.length())))*ATL_R;return s>23.4&&s<30?Math.max(g,-(1.1+38.9*(s-23)/74.5)-.02):g;};}
/* how far you can see from a point before something solid (the third-person camera) */
function atlRay(o,dir,len){const L=atlHere(o);let t=.1;for(let i=0;i<24&&t<len;i++){_atQ.copy(o).addScaledVector(dir,t);const D=atlDist(_atQ,L,2);if(D<.22)return Math.max(.1,t-.1);t+=Math.max(.08,D-.18);}return Infinity;}
