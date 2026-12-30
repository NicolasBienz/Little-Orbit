/* ---------- seasons that take their time ----------
   What the weather leaves lying on your own planets. Nothing of it is saved: it's added up from the clock, so it's right at once after a night's sleep, a flight or a week away, and the same in every view (far copies too).
   · sgNow(id,t) → {d how much snow lies 0..1, m how hard it's melting just now, th thawing (the snow has sharp wet edges and goes on the sunny side first, instead of a thin dust), w how wet everything is}. sgAdv is one
     step: snow comes only while it snows (0 to 1 in 5 to 6 minutes of a blizzard), hardly settles in the frost, melts in the thaw (6 minutes), and quicker in the rain; the wet dries in about 4. It starts where there was surely
     none, in the last autumn, and goes on from where it was: steps of SGW.G seconds, two of them are kept and it's read in between.
     With weatherDev() on, it goes on by itself, eight times as fast (tests)
   · SGT: where trees stand and how early each is (ctSpec), a picture for the ground's shader (ssnTree, 13e3): leaves lie under the trees that have lost them, snow comes there last. sgTreeAt(d) the same in JS
   · sgDrip: after rain and in the thaw it drips from the edges of roofs (sgEaves, from what cvTick knows) and out of the trees, and lumps of snow come off the boughs */
var SGW={G:6,c:{},live:null},SG0={d:0,m:0,th:0,w:0};
/* how far from freezing: 1 warm, 0 deep winter */
const sgWarm=ph=>ph<.5?1:1-wxSm((ph-.724)/.024)*(1-wxSm((ph-.930)/.028));
function sgAdv(s,ph,w,dt){const c=(a,b,k)=>a+Math.max(-k*dt,Math.min(k*dt,b-a)),warm=sgWarm(ph),gain=w.snow>.004?.0042*Math.pow(w.snow,.6)*(1-warm)*(1-s.d*s.d*s.d):0,melt=s.d>0?.00012*(1-w.ov)+.0027*warm+.0035*w.rain:0;
  s.d=Math.max(0,Math.min(1,s.d+(gain-melt)*dt));const t=s.d>0&&melt>.0006&&melt>gain;s.m=c(s.m,t?Math.min(1,melt/.0026):0,1/55);s.th=c(s.th,t?1:gain>0||s.d<=0?0:s.th,1/75);
  s.w=Math.max(0,Math.min(1,s.w+dt*((w.rain>.02?.020*Math.min(1,w.rain*1.4)*(w.rain<.3?1-s.w*.4:1):-.0042*(.55+.45*(1-w.ov))*(.7+.3*w.wind)*(1-s.m))+(s.w<.8?.010*s.m:0))));return s;}
function sgNow(id,t=orbNow()){if(!SGW||!ssnHome(id)||!orbAll()[id])return SG0;if(SGW.live&&id===SSN.on)return SGW.live;
  const G=SGW.G,n=Math.floor(t/G),k=ORB.key+(SSN.dev[id]||0),st=(s,m)=>sgAdv(s,ssnPh(id,m*G),wxAt(id,m*G),G);let c=SGW.c[id];
  if(!c||c.k!==k||n<c.n||n-c.n>600){/* from the last time there was none for sure; in the half of the year without any, a while back for the wet */const ph=ssnPh(id,t),T=orbAll()[id].T,m=ph>.22&&ph<.70?n-250:n-Math.ceil(((ph-.70+1)%1)*T/G);c=SGW.c[id]={k,n:m,a:{d:0,m:0,th:0,w:0},b:null};c.b=st({...c.a},m);}
  while(c.n<n){Object.assign(c.a,c.b);c.n++;st(c.b,c.n);}
  const f=t/G-n,a=c.a,b=c.b,o=c.o||(c.o={});for(const q in a)o[q]=a[q]+(b[q]-a[q])*f;return o;}
/* ---- the trees, for the ground ---- */
const _sgA=new THREE.Vector3();let _sgD=null;
function sgUv(v){const l=Math.abs(v.x)+Math.abs(v.y)+Math.abs(v.z);let x=v.x/l,z=v.z/l;if(v.y<0){const a=(1-Math.abs(z))*(x<0?-1:1);z=(1-Math.abs(x))*(z<0?-1:1);x=a;}return[(x*.5+.5)*SGT.S,(z*.5+.5)*SGT.S];}
function sgTreeAt(d){const[x,y]=sgUv(d),S=SGT.S;return SGT.px[(Math.min(S-1,Math.floor(y))*S+Math.min(S-1,Math.floor(x)))*2]/255;}
function*sgTrees(L){const S=SGT.S,P=new Uint8Array(S*S*2);for(let i=1;i<P.length;i+=2)P[i]=128;
  if(!_sgD){_sgD=new Float32Array(S*S*3);for(let j=0;j<S;j++)for(let i=0;i<S;i++){let x=(i+.5)/S*2-1,z=(j+.5)/S*2-1;const y=1-Math.abs(x)-Math.abs(z);if(y<0){const a=(1-Math.abs(z))*(x<0?-1:1);z=(1-Math.abs(x))*(z<0?-1:1);x=a;}const l=1/Math.hypot(x,y,z),o=(j*S+i)*3;_sgD[o]=x*l;_sgD[o+1]=y*l;_sgD[o+2]=z*l;}yield;}
  for(const[v,sz,off]of L){const r=(1.1+1.9*sz)/R,cr=Math.cos(r),[u,w]=sgUv(v),h=Math.ceil(r*S*.95)+2,g=Math.max(0,Math.min(255,Math.round((.5+off/.09)*255)));let x0=Math.floor(u)-h,x1=x0+2*h,y0=Math.floor(w)-h,y1=y0+2*h;/* over the edge of the picture: it goes on somewhere else in it */if(x0<0||y0<0||x1>=S||y1>=S)x0=y0=0,x1=y1=S-1;
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const o=(j*S+i)*3,c=_sgD[o]*v.x+_sgD[o+1]*v.y+_sgD[o+2]*v.z;if(c<cr)continue;const a=Math.acos(Math.min(1,c))/r,k=Math.round(255*Math.min(1,sz)*Math.pow(1-a*a,1.2)),q=(j*S+i)*2;if(k>P[q]){P[q]=k;P[q+1]=g;}}yield;}
  SGT.px.set(P);SGT.tex.needsUpdate=true;}
function sgTreeTick(dt){if(SGT.job){const t0=performance.now();let r;do r=SGT.job.next();while(!r.done&&performance.now()-t0<1.5);if(r.done)SGT.job=null;return;}
  if((SGT.t+=dt)<1)return;SGT.t=0;let h=0,n=0;const W=WCL.trees();/* a big planet: most of them are only drawn (12p5) */if(!W)for(const e of CTW.L.values())if(e.sz){n++;h=h*31+Math.round(e.sz*8)*7+Math.round(e.at.x*9)+Math.round(e.at.z*9)*3|0;}const sig=SSN.on+R+'/'+(W?W.sig:n+'/'+h);if(sig===SGT.sig)return;const fresh=SGT.sig.split('/')[0]!==SSN.on+R;SGT.sig=sig;
  SGT.job=sgTrees(W?W.list():[...CTW.L.values()].filter(e=>e.sz).map(e=>[e.at.clone().normalize(),e.sz,e.s.off]));/* another planet: at once */if(fresh){while(!SGT.job.next().done);SGT.job=null;}}
/* ---- drops from roofs and trees ---- */
var SGD={m:null,n:0,ac:0,i:0,N:36,L:[],snd:0,sn:3};
/* the outer edge of what covers a lot: [tile across, tile deep, metres up] */
function sgEaves(c){if(c.eav)return c.eav;const L=c.eav=[],{W,H,top}=c,open=(i,j,h)=>i<0||j<0||i>=W||j>=H||top[j*W+i]<h-1;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const h=top[j*W+i];if(h<1)continue;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(open(i+a,j+b,h)&&L.length<900)L.push([(i+.5+a*.62)/3,(j+.5+b*.62)/3,h-.06]);}return L;}
function sgDripMake(){const b=new THREE.InstancedBufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));b.setIndex([0,1,2,0,2,3]);b.instanceCount=SGD.N;for(const k of['aP','aK']){const x=new THREE.InstancedBufferAttribute(new Float32Array(SGD.N*4).fill(k==='aP'?-99:0),4);x.setUsage(THREE.DynamicDrawUsage);b.setAttribute(k,x);}
  /* a bead swells at the edge, lets go and falls, longer the faster it gets */
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:WXU.uT,uPx:WXU.uPx,uC1:{value:new THREE.Color()},uC2:{value:new THREE.Color()}},vertexShader:`uniform float uT,uPx;attribute vec4 aP,aK;varying vec2 vQ;
void main(){float u=uT-aP.w,f=max(0.,u-.55),y=4.9*f*f;gl_Position=vec4(0.,0.,-2.,1.);vQ=position.xy;if(u<0.||y>aK.x)return;vec3 up=normalize(aP.xyz);float g=smoothstep(0.,.5,u),l=.026*g+min(.11,.030*f*9.8);vec3 A=aP.xyz-up*(y+l*(f>0.?1.:.8)),B=A+up*l*1.5;
 vec3 a=(viewMatrix*vec4(A,1.)).xyz,b=(viewMatrix*vec4(B,1.)).xyz;float d=-a.z;if(d<.35)return;vec3 q=mix(a,b,position.y);q.x+=position.x*max(.0115*g,d*uPx*.9);gl_Position=projectionMatrix*vec4(q,1.);}`,
  fragmentShader:`uniform vec3 uC1,uC2;varying vec2 vQ;void main(){float w=mix(1.,.18,smoothstep(.30,1.,vQ.y))*smoothstep(0.,.16,vQ.y),e=abs(vQ.x)/max(w,.02);if(e>1.)discard;vec3 c=mix(uC2,uC1,smoothstep(.75,.45,e));gl_FragColor=vec4(c,.92*smoothstep(1.,.86,e));}`});
  const o=SGD.m=new THREE.Mesh(b,m);o.frustumCulled=false;o.raycast=()=>{};o.userData={noShadow:1};o.layers.set(WX_L);o.renderOrder=6;o.matrixAutoUpdate=false;WX.g.add(o);return o;}
function sgDrip(dt,S,lit,build){const D=SGD,W=WX,dry=1-Math.min(1,W.rain*7),af=dry*wxSm((W.wet-.12)/.5)*(1-W.snow),th=S.melt*dry*(S.snow>.03?1:0),k=build||!fp||W.inn>.6?0:Math.max(af*.8,th),T=WXU.uT.value;if(k<.02&&!D.L.length){if(D.m)D.m.visible=false;return;}
  const o=D.m||sgDripMake(),A=o.geometry.attributes.aP,K=o.geometry.attributes.aK;o.visible=true;o.material.uniforms.uC1.value.setRGB(.86,.95,1.).multiplyScalar(lit+.06);o.material.uniforms.uC2.value.setRGB(.20,.34,.52).multiplyScalar(lit*.9+.05);
  D.ac=Math.min(3,D.ac+dt*7*k);while(D.ac>=1){D.ac--;for(let q=0;q<5;q++){let p=null,ea=0;const lots=CVR.use;if(lots.length&&Math.random()<.72){const id=lots[Math.floor(Math.random()*lots.length)],c=CVR.L.get(id),F=c&&LF.get(id);if(!F||!c.any||c.F!==F)continue;const E=sgEaves(c);if(!E.length)continue;const e=E[Math.floor(Math.random()*E.length)];p=lp(F,e[0],e[1],e[2],_sgA);ea=1;}
      else{const N=D.tr&&D.trt>T-1&&D.trt<=T?D.tr:(D.trt=T,D.tr=[...CTW.L.values()].filter(e=>e.q>=0&&e.d<12&&e.sz>.6));if(!N.length)continue;const e=N[Math.floor(Math.random()*N.length)],a=Math.random()*6.283,r=1.25*e.sz*Math.sqrt(Math.random());p=_sgA.set(Math.cos(a)*r/e.sz,1.9+.5*Math.random(),Math.sin(a)*r/e.sz).applyMatrix4(e.M);}
      if(p.distanceTo(camera.position)>10||p.distanceTo(camera.position)<.8)continue;const d=_wxB.copy(p).normalize(),h=skyTop(d),H=p.length()-R-h[0];if(h[1]===3&&!ea/* right beside the edge counts as covered */||H<.4||H>9)continue;const i=D.i=(D.i+1)%D.N;A.setXYZW(i,p.x,p.y,p.z,T);K.setXYZW(i,H,Math.random(),0,0);A.needsUpdate=K.needsUpdate=true;D.L.push([T+.55+Math.sqrt(H/4.9),d.x*(R+h[0]+.015),d.y*(R+h[0]+.015),d.z*(R+h[0]+.015),h[1]]);break;}}
  /* where it lands: the same rings as the rain's (wxSplash), and now and then you hear one */
  const s=W.M.splash,a=s.geometry.attributes.aP,b=s.geometry.attributes.aK,N=s.geometry.instanceCount||(s.geometry.instanceCount=60);D.snd-=dt;for(let i=D.L.length-1;i>=0;i--){const l=D.L[i];if(l[0]>T&&l[0]<T+9)continue;D.L.splice(i,1);const j=W.sp=(W.sp+1)%N;a.setXYZW(j,l[1],l[2],l[3],T);b.setXYZW(j,.05+.035*Math.random(),Math.random(),l[4],0);a.needsUpdate=b.needsUpdate=true;D.hot=.6;
    const ds=Math.hypot(l[1]-camera.position.x,l[2]-camera.position.y,l[3]-camera.position.z);if(D.snd<=0&&ds<8){D.snd=.45+Math.random()*1.3;busIn('wx',()=>sample('props-drip',{g:.055*(1-ds/9)*(1-W.inn),rate:.9+.5*Math.random(),dur:.5}));}}
  if((D.hot=(D.hot||0)-dt)>0&&W.rain<.02){s.visible=true;s.material.uniforms.uAl.value=.8;s.material.uniforms.uC1.value.setRGB(.84,.93,1.).multiplyScalar(lit+.06);}
  /* lumps of snow off the boughs */if(th>.3&&S.snow>.10&&(D.sn-=dt)<0){D.sn=1.6+3*Math.random();const N=[...CTW.L.values()].filter(e=>e.q>=0&&e.d<18&&e.sz>.6);if(N.length)ctShed(N[Math.floor(Math.random()*N.length)],1+Math.floor(Math.random()*2),2);}}
/* ---- every frame, first thing in seasonTick ---- */
function sgTick(dt,id){if(!id){SGW.live=null;return;}if(WX.dev){const L=SGW.live||(SGW.live={...sgNow(id)});sgAdv(L,ssnPh(id),WX,dt*8);}else SGW.live=null;sgTreeTick(dt);}
