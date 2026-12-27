/* ---------- Bolon (13n): a planet that is a bolón mixto ----------
   A ball of mashed, fried plantain 160 m across with cheese and chicharrón in it. Round the plaza where you land: a restaurant, a hotel, a store, a zoo and a theme park, each with
   a manager, and fifty visitors a day who come on a flying chiva. One flat height map (bolRaw: how high the ground lies, how paved it is, how much cheese, how much green) is shared by
   JS (bolH) and the ground's own shader (bolGround). The places are built with the kit (13n1) in 13n2 and 13n3, the people live in 13n4, what the managers teach you is in 13n5. */
var BOL_R=80,BOL_KEY='neon-orbit-bolon-v1',BOL_POS=new THREE.Vector3(-260,40,300),BOL_SEED=1937;
var BOL={on:false,st:null,g:null,job:null,done:false,CH:[],ST:[],t:0,near:{p:new THREE.Vector3(1e9,0,0),L:[],n:-1}};
/* where things are: c from the plaza (degrees down the ball), a round it; r how far its flat ground reaches (metres); every place faces the plaza (+z) */
const BOL_AT={plaza:{c:0,a:0,r:18},hotel:{c:47,a:0,r:25},food:{c:44,a:72,r:21},store:{c:45,a:-72,r:22},zoo:{c:60,a:146,r:33},park:{c:60,a:214,r:33}},BOL_ID=['plaza','food','hotel','store','zoo','park'];
function bolDir(c,a){const t=c*Math.PI/180,p=a*Math.PI/180;return new THREE.Vector3(Math.sin(t)*Math.cos(p),Math.cos(t),Math.sin(t)*Math.sin(p));}
function bolFrame(id,yaw=0){const S=BOL_AT[id];if(S.F&&!yaw)return S.F;const o=S.o||bolDir(S.c,S.a),z=S.c<1?new THREE.Vector3(0,0,1):new THREE.Vector3(0,1,0).addScaledVector(o,-o.y).normalize(),x=new THREE.Vector3().crossVectors(o,z).normalize(),c=Math.cos(yaw),s=Math.sin(yaw),F={o,x:x.clone().multiplyScalar(c).addScaledVector(z,-s),z:z.clone().multiplyScalar(c).addScaledVector(x,s)};if(!yaw)S.F=F;return F;}
/* a place's own ground [x, z] in metres -> direction, and back */
function bolP(id,x,z,out=new THREE.Vector3()){const F=bolFrame(id),r=Math.hypot(x,z);if(r<1e-6)return out.copy(F.o);const a=r/BOL_R,s=Math.sin(a)/r;return out.copy(F.o).multiplyScalar(Math.cos(a)).addScaledVector(F.x,x*s).addScaledVector(F.z,z*s);}
function bolXZ(id,d){const F=bolFrame(id),c=d.dot(F.o),a=d.dot(F.x),b=d.dot(F.z),s=Math.hypot(a,b),k=s>1e-9?Math.atan2(s,c)*BOL_R/s:BOL_R;return[a*k,b*k];}
/* roads between places (who, who, half width) and the landmarks on the far side: a fried egg, a bite taken out of the ball, a pond of coffee */
const BOL_RD=[['plaza','food',2.6],['plaza','hotel',3.0],['plaza','store',2.6],['plaza','zoo',2.6],['plaza','park',2.6],['food','hotel',1.7],['hotel','store',1.7],['food','zoo',1.7],['store','park',1.7],['zoo','park',1.7]],BOL_EGG={c:128,a:180,r:19},BOL_BITE={c:122,a:20,r:15},BOL_POND={c:84,a:-14,r:10.5};
function bolSeg(d,A,B){/* how far from the great circle between A and B (metres), and how far along (0..1) */const n=_bn.crossVectors(A,B).normalize(),s=d.dot(n);const T=A.angleTo(B),a=Math.atan2(_bm.crossVectors(n,A).dot(d),A.dot(d));if(a<0)return[d.angleTo(A)*BOL_R,0];if(a>T)return[d.angleTo(B)*BOL_R,1];return[Math.abs(Math.asin(Math.max(-1,Math.min(1,s))))*BOL_R,a/T];}
const _bn=new THREE.Vector3(),_bm=new THREE.Vector3(),_bd=new THREE.Vector3();
/* ---- the ground ---- */
var BOL_N=null,BOL_FL={};
/* cells: how far to the nearest middle, and that cell's own numbers */
function bolCell(x,y,z,sd){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let b=9,h=0,h2=0;/* its own cell first; the others only if they can still be nearer */const fx=x-X,fy=y-Y,fz=z-Z,mx=[0,(fx+.1)**2,(1.1-fx)**2],my=[0,(fy+.1)**2,(1.1-fy)**2],mz=[0,(fz+.1)**2,(1.1-fz)**2];for(let u=0;u<3;u++){if(mx[u]>=b)continue;const a=X+(u===1?-1:u===2?1:0);for(let v=0;v<3;v++){const m2=mx[u]+my[v];if(m2>=b)continue;const c=Y+(v===1?-1:v===2?1:0);for(let w=0;w<3;w++){if(m2+mz[w]>=b)continue;const e=Z+(w===1?-1:w===2?1:0);let q=(a*374761393+c*668265263+e*2147483647+sd*974634533)|0;q=Math.imul(q^q>>>13,1274126177);q^=q>>>16;const r1=(q&1023)/1023,r2=(q>>>10&1023)/1023,r3=(q>>>20&1023)/1023,dx=a+.1+.8*r1-x,dy=c+.1+.8*r2-y,dz=e+.1+.8*r3-z,d=dx*dx+dy*dy+dz*dz;if(d<b){b=d;h=(r1*7.13+r2*3.7+r3)%1;h2=(r1*2.9+r2*9.1+r3*5.3)%1;}}}}return[Math.sqrt(b),h,h2];}
var BOL_RN=null;
function bolRaw(x,y,z){const N=BOL_N||(BOL_N=mineNoise(BOL_SEED)),d=_bd.set(x,y,z),px=x*BOL_R,py=y*BOL_R,pz=z*BOL_R;
  let pv=0,gr=0,fl=0,h=0,ch=0;
  /* the places and roads are pressed flat */
  for(const id of BOL_ID){const S=BOL_AT[id],F=bolFrame(id),c=d.dot(F.o);if(c<Math.cos((S.r+7.5)/BOL_R))continue;const a=Math.acos(Math.min(1,c))*BOL_R;fl=Math.max(fl,mSS(S.r+7,S.r+.6,a));pv=Math.max(pv,mSS(S.r+.25,S.r-.25,a+.35*N(px*.4,py*.4,pz*.4)));}
  if(!BOL_RN)BOL_RN=BOL_RD.map(([p,q])=>new THREE.Vector3().crossVectors(bolFrame(p).o,bolFrame(q).o).normalize());
  BOL_RD.forEach(([p,q,wd],i)=>{if(Math.abs(d.dot(BOL_RN[i]))*BOL_R>wd+7.2)return;const[s]=bolSeg(d,bolFrame(p).o,bolFrame(q).o);if(s>wd+7)return;fl=Math.max(fl,mSS(wd+5.5,wd+.7,s));pv=Math.max(pv,mSS(wd+.22,wd-.22,s));});
  {const S=BOL_POND,a=d.angleTo(S.o||(S.o=bolDir(S.c,S.a)))*BOL_R;fl=Math.max(fl,mSS(S.r+13,S.r+5.5,a));}
  if(fl<.999){/* the mash: big soft lumps, smaller ones between them */
    const w=N(px*.05+3,py*.05,pz*.05)*3,A=bolCell(px/8.6+w*.12,py/8.6,pz/8.6+w*.1,1),B=bolCell(px/3.1+w*.2,py/3.1+w*.1,pz/3.1,2);h=1.35*N(px*.022+9,py*.022,pz*.022)*1.6+1.55*(.62-A[0])+.62*(.55-B[0])+.18*N(px*.55,py*.55,pz*.55);
    /* cheese, in lumps that have run a little */
    const C=bolCell(px/15.5+w*.06,py/15.5+4,pz/15.5,3),cs=.30+.30*C[2]+.07*N(px*.35,py*.35,pz*.35+7);ch=C[1]<.40?mSS(cs+.055,cs-.035,C[0]):0;const cb=C[1]<.40?Math.max(0,1-C[0]/cs):0;h=h*(1-.75*ch)+ch*(.35+1.15*Math.sqrt(cb));}
  h*=1-fl;ch*=1-fl;
  /* green: sprigs of coriander grow in the hollows round the places */{const g=N(px*.045+21,py*.045,pz*.045);gr=mSS(.10,.34,g)*(1-pv)*(1-ch)*(fl>.02?1:.75);}
  /* the bite: three rows of teeth marks */{const S=BOL_BITE,o=S.o||(S.o=bolDir(S.c,S.a)),a=d.angleTo(o)*BOL_R;if(a<S.r+4){const[u,v]=bolLoc(d,o);let m=0;for(let k=0;k<9;k++){const t=k/9*6.283,bx=Math.cos(t)*S.r*.62,bz=Math.sin(t)*S.r*.62,q=Math.hypot(u-bx,v-bz);m=Math.max(m,1-q/(S.r*.47));}m=Math.max(m,1-Math.hypot(u,v)/(S.r*.85));const dp=6.4*Math.sqrt(Math.max(0,m))+.35*N(px*.9,py*.9,pz*.9);if(m>0){h=Math.min(h,.4-dp);gr=0;ch=m>.06&&N(px*.16,py*.16,pz*.16+4)>.22?.9:ch*.3;pv=-mSS(0,.07,m);}}}
  /* the egg: a white with a wavy edge, a yolk on top */{const S=BOL_EGG,o=S.o||(S.o=bolDir(S.c,S.a)),a=d.angleTo(o)*BOL_R;if(a<S.r+6){const[u,v]=bolLoc(d,o),t=Math.atan2(v,u),R1=S.r*(.80+.10*Math.sin(t*3+.6)+.07*Math.sin(t*5+2)+.04*Math.sin(t*9)),e=mSS(R1+.5,R1-.9,a);if(e>0){const yk=Math.hypot(u-1.6,v+.8),Y=yk<6.6?3.9*Math.sqrt(Math.max(0,1-(yk/6.6)**2)):0;h=h*(1-e)*.6+e*(1.05+.35*N(px*.25,py*.25,pz*.25)*(1-Math.min(1,Y))+Y);gr=0;ch=0;pv=-(1+e+(Y>.05?1:0));}}}
  return[h,pv,ch,gr];}
function bolLoc(d,o){const y=Math.abs(o.y)<.9?_bn.set(0,1,0):_bn.set(1,0,0),x=_bm.crossVectors(y,o).normalize(),c=d.dot(o),a=d.dot(x),b=o.x*(x.y*d.z-x.z*d.y)+o.y*(x.z*d.x-x.x*d.z)+o.z*(x.x*d.y-x.y*d.x),s=Math.hypot(a,b),k=s>1e-9?Math.atan2(s,c)*BOL_R/s:BOL_R;return[a*k,b*k];}
/* a cube of four numbers a corner, read back in JS the way the graphics card reads it */
function cubeField4(n,raw){const F={n,D:MCF.map(()=>new Float32Array(n*n*4)),tex:null,full:false},v=new THREE.Vector3();
  F.at=(d,c=0)=>{const x=d.x,y=d.y,z=d.z,ax=Math.abs(x),ay=Math.abs(y),az=Math.abs(z);let f,s,t,m;if(ax>=ay&&ax>=az){m=ax;f=x>0?0:1;s=x>0?-z:z;t=-y;}else if(ay>=az){m=ay;f=y>0?2:3;s=x;t=y>0?z:-z;}else{m=az;f=z>0?4:5;s=z>0?x:-x;t=-y;}
    const u=(s/m+1)*.5*n-.5,w=(t/m+1)*.5*n-.5,i=Math.floor(u),j=Math.floor(w),fu=u-i,fv=w-j,i0=i<0?0:i,i1=i+1>n-1?n-1:i+1,j0=j<0?0:j,j1=j+1>n-1?n-1:j+1,A=F.D[f];return(A[(j0*n+i0)*4+c]*(1-fu)+A[(j0*n+i1)*4+c]*fu)*(1-fv)+(A[(j1*n+i0)*4+c]*(1-fu)+A[(j1*n+i1)*4+c]*fu)*fv;};
  F.fill=function*(){if(F.full)return;for(let f=0;f<6;f++)for(let j=0;j<n;j++){const A=F.D[f];for(let i=0;i<n;i++){v.set(...MCF[f]((i+.5)/n*2-1,(j+.5)/n*2-1)).normalize();const q=raw(v.x,v.y,v.z),k=(j*n+i)*4;A[k]=q[0];A[k+1]=q[1];A[k+2]=q[2];A[k+3]=q[3];}yield;}F.full=true;};
  F.texture=()=>{if(F.tex)return F.tex;for(const _ of F.fill());const H=THREE.DataUtils.toHalfFloat,im=F.D.map(A=>{const D=new Uint16Array(A.length);for(let k=0;k<A.length;k++)D[k]=H(A[k]);const t=new THREE.DataTexture(D,n,n,THREE.RGBAFormat,THREE.HalfFloatType);t.needsUpdate=true;return t;});
    const c=new THREE.CubeTexture(im,THREE.CubeReflectionMapping);c.format=THREE.RGBAFormat;c.type=THREE.HalfFloatType;c.minFilter=c.magFilter=THREE.LinearFilter;c.generateMipmaps=false;c.needsUpdate=true;return F.tex=c;};return F;}
function bolField(n=288){return BOL_FL[n]||(BOL_FL[n]=cubeField4(n,bolRaw));}
/* how high the ground is at a direction (metres above the ball's 80) */
function bolH(d){const l=d.lengthSq();if(l>.999&&l<1.001)return bolField().at(d);return bolField().at(_bq.copy(d).normalize());}const _bq=new THREE.Vector3();
/* ---- the planet ---- */
function bolState(){let st=null;try{st=fixUp(STORE.get(BOL_KEY));}catch(e){}if(!st||st.bolV!==1){st=bolNew();try{STORE.set(BOL_KEY,st);}catch(e){}}if(st.water&&st.water.lakes[0])st.water.lakes[0][3]=BOL_POND.r;return st;}
function bolNew(){const p=BOL_POND.o||(BOL_POND.o=bolDir(BOL_POND.c,BOL_POND.a)),L=bolP('plaza',-3.9,11.3);return{v:2,bolV:1,size:BOL_R*2,theme:'earth',name:'Bolon',credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{},water:{v:6,lakes:[[p.x,p.y,p.z,BOL_POND.r]],rivers:[]},nature:1,loose:1,plantsV:99,landing:L.toArray()};}
/* ---- its ground, drawn by a shader of its own (it shares the helpers and the numbers of the ordinary one, 03) ---- */
var BOL_GM=null;
function bolGround(){if(BOL_GM)return BOL_GM;const src=planetMat.fragmentShader,head=src.slice(0,src.indexOf(' void main(){vec3 n=normalize(vP);float dk=0.;')).replace('#ifdef MINE_CAVE\nvarying vec3 vNo;varying float vDk;\n#endif','');
  BOL_GM=new THREE.ShaderMaterial({uniforms:planetMat.uniforms,vertexShader:`${WG}varying vec3 vP,vW;void main(){vec3 n=normalize(position);vP=position;float rr=uR*(1.-wDepth(waterD(n),n)/uR)+texture(uHt,n).r;vW=n*rr;gl_Position=projectionMatrix*modelViewMatrix*vec4(n*rr,1.);}`,
   fragmentShader:head+`
 uniform vec3 uBo[6],uBx[6];
 float bh2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float ln(float d,float w,float f){return smoothstep(w+f*.7,w-f*.7-.0005,d);}
 vec2 brk(vec2 u,vec2 s){float r=floor(u.y/s.y);float x=u.x/s.x+.5*mod(r,2.);vec2 f=vec2(fract(x)*s.x,fract(u.y/s.y)*s.y),e=min(f,s-f);return vec2(min(e.x,e.y),bh2(vec2(floor(x),r)+.5));}
 float gH(vec3 n){return texture(uHt,n).r;}
 /* the crust up close, in metres: lumps a metre wide, crumbs, blisters */float mh(vec3 w,vec3 q){float a=P3(w,1.05,3.).g,b=P3(w,3.3,5.).g;return .13*smoothstep(0.,.30,a)+.050*smoothstep(0.,.34,b)+.035*P3(q,5.1,2.).r+.014*P3(q,14.,1.).r;}
 void main(){vec3 n=normalize(vP);vec4 T=texture(uHt,n);float fw=length(fwidth(vW));
  vec3 ax=abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),t1=normalize(cross(n,ax)),t2=cross(n,t1);float ee=.34/uR;vec3 n1=normalize(n+t1*ee),n2=normalize(n+t2*ee),n3=normalize(n-t1*ee),n4=normalize(n-t2*ee);
  vec3 tn=normalize(cross(n1*(uR+gH(n1))-n3*(uR+gH(n3)),n2*(uR+gH(n2))-n4*(uR+gH(n4))));if(dot(tn,n)<0.)tn=-tn;
  vec3 q=vW,L=normalize(uLight),V=normalize(cameraPosition-vW);LOD0=log2(max(fw,1e-5)*8.);float nm=1.-smoothstep(.10,.8,fw),nr=1.-smoothstep(.015,.12,fw);
  float big=P3(q,.055,0.).r,md=P3(q,.27,9.).r,f1=P3(q,.95,2.).r;vec3 wq=q+(vec3(f1,P3(q,.95,7.).r,P3(q,.95,13.).r)-.5)*.7;
  vec4 c0=P3(q+(vec3(md)-.5)*4.,.115,1.),c1=P3(wq,.36,4.),c2=P3(wq,1.05,3.),c3=P3(wq,3.3,5.);float cr=P3(q,12.,1.).r;
  /* fried plantain: browner where the lumps stand out, yellow mash down in the cracks */
  float up=smoothstep(-.9,1.5,T.r+(md-.5)*1.7),toast=clamp(up*.55+smoothstep(.40,.66,big)*.42+(c1.b-.5)*.34+(f1-.5)*.5,0.,1.);
  vec3 mash=vec3(.80,.545,.165),gold=vec3(.60,.292,.052),brown=vec3(.305,.105,.018),burnt=vec3(.105,.034,.009);
  vec3 c=mix(mash,gold,smoothstep(.06,.42,toast));c=mix(c,brown,smoothstep(.46,.86,toast));c=mix(c,burnt,smoothstep(.84,1.05,toast+.25*(c2.b-.5))*.75);
  c*=.80+.34*c2.b;c=mix(c,mash*1.04,smoothstep(.10+fw*.3,.02,c1.g)*.70*nm);c=mix(c,c*vec3(.55,.42,.32),smoothstep(.05+fw,.0,c1.g)*.75*nm);c=mix(c,mash*.92,smoothstep(.09,.02,c2.g)*.45*nm);c*=1.-.40*smoothstep(.045,.0,c2.g)*nm;c*=1.-.30*smoothstep(.07,.0,c3.g)*nr;c*=.80+.40*mix(.5,cr,nr);
  float gl=.22+.42*toast;
  /* crumbs: little toasted ones, little pale ones */{vec4 k=P3(wq,7.5,6.);c=mix(c,k.b<.3?burnt*1.6:k.b<.55?brown*1.2:mash*1.12,smoothstep(.02,-.04,k.a-.44)*nr*.75);}
  /* chicharrón worked into it: crackling, dark red-brown with a pale streak of fat */
  {float s0=step(.80,c0.b)*smoothstep(.40,.31,sqrt(max(0.,c0.a*c0.a)));float k=0.;k=max(k,step(.83,c1.b)*smoothstep(.10,.17,c1.g));k=max(k,step(.86,c2.b)*smoothstep(.06,.13,c2.g)*nm);k*=1.-smoothstep(.05,.3,T.b);
   if(k>0.){float b=P3(wq,2.3,8.).r,s=sin(dot(q,vec3(.7,.5,.6))*5.+b*10.);vec4 bl=P3(wq,4.6,9.);vec3 m=mix(vec3(.17,.040,.012),vec3(.36,.115,.030),smoothstep(.35,.7,b));m=mix(m,vec3(.66,.36,.14),smoothstep(.72,.97,s)*.6);m=mix(m*.55,m*1.45,smoothstep(.0,.30,bl.g)*(.6+.4*bl.b));c=mix(c,m,k);gl=mix(gl,1.0,k);}}
  /* cheese: white, soft, browned where it touched the pan */
  {float k=smoothstep(.25,.55,T.b+.10*(f1-.5));if(k>0.){float b=smoothstep(.66,.42,T.b+.25*(md-.5)+.12*(c3.b-.5));vec3 m=mix(vec3(.90,.80,.55),vec3(.86,.66,.32),smoothstep(.45,.68,md));m*=.90+.16*c2.b;m=mix(m,vec3(.62,.26,.05),b*.85);m=mix(m,vec3(.42,.15,.03),smoothstep(.70,.80,P3(q,.7,21.).r)*.7);m*=1.-.20*smoothstep(.10,.02,c2.g)*nm;c=mix(c,m,k);gl=mix(gl,.8,k);}
   else c=mix(c,c*vec3(.7,.55,.45),smoothstep(.02,.25,T.b)*.6);}
  /* where someone took a bite: the soft yellow inside, steaming */if(T.g<-.02&&T.g>-1.02){float k=smoothstep(0.,-.8,T.g);vec3 m=mix(vec3(.84,.62,.24),vec3(.92,.76,.40),c2.b)*(.72+.4*f1);m=mix(m,m*vec3(.62,.42,.25),smoothstep(.10,.0,c1.g)*nm);m=mix(m,vec3(.93,.86,.66),smoothstep(.35,.7,T.b));if(c2.b>.88)m=mix(m,vec3(.36,.11,.03),smoothstep(.06,.12,c2.g));c=mix(c,m,k);gl=mix(gl,.3,k);}
  /* the egg */if(T.g<-1.02){float e=clamp(-T.g-1.,0.,1.),y=clamp(-T.g-2.,0.,1.);float lace=smoothstep(.0,.9,e);vec3 m=mix(vec3(.42,.17,.035),vec3(.90,.88,.82),smoothstep(.25,.95,lace+.35*(f1-.5)));m*=.90+.14*md;m=mix(m,vec3(.55,.28,.07),smoothstep(.70,.78,P3(q,.8,3.).r)*smoothstep(1.,.5,lace)*nm);m=mix(m,vec3(1.0,.50,.03)*(.92+.16*md),smoothstep(.45,.75,y));m+=vec3(1.,.8,.4)*.05*y;c=mix(c,m,smoothstep(.0,.3,e));gl=mix(gl,1.9,smoothstep(.3,1.,e));}
  /* green: coriander on the ground between the lumps */
  if(T.a>.02){float k=smoothstep(.30,.62,T.a+.34*(c3.b-.5)+.3*(f1-.5));vec3 g=grassTone(vP,n,fw)*vec3(1.05,1.12,.8);c=mix(c,g,k);gl*=1.-k;}
  /* ---- paving, a different floor for every place ---- */
  if(T.g>.01){float bd=1e9;int bi=0;for(int i=0;i<6;i++){float a=acos(clamp(dot(n,uBo[i]),-1.,1.))*uR-(i==0?18.:i==1?21.:i==2?25.:i==3?22.:33.);if(a<bd){bd=a;bi=i;}}
   vec3 X=uBx[bi],Z=cross(X,uBo[bi]);float a=acos(clamp(dot(n,uBo[bi]),-1.,1.)),s=length(vec2(dot(n,X),dot(n,Z))),kk=s>1e-6?a*uR/s:uR;vec2 u=vec2(dot(n,X),dot(n,Z))*kk;float r=length(u),th=atan(u.y,u.x);vec3 p;float j=0.;
   if(bd>.0){/* a road: herringbone bricks, a kerb of plantain leaves */vec2 v=u/.21;float A=floor(v.x),B=floor(v.y),d=mod(A-B,4.);vec2 id,f;if(d<2.){id=vec2(A-d,B);f=vec2((v.x-id.x)/2.,fract(v.y));}else{id=vec2(A,B-(3.-d));f=vec2((v.y-id.y)/2.,fract(v.x));id+=.37;}float h=bh2(id);p=mix(vec3(.50,.24,.115),vec3(.70,.42,.20),h)*(.8+.35*f1);vec2 e=min(f,1.-f)*vec2(.42,.21);j=ln(min(e.x,e.y),.008,fw);p=mix(vec3(.60,.33,.16)*(.85+.3*f1),p,nm);}
   else if(bi==0){/* the plaza: rings of fans round a star */float rg=floor(r/1.15),n0=floor(6.2832*(rg+.5)*1.15/1.2+.5),k=(th+3.14159)/6.2832*n0+.5*mod(rg,2.);float h=bh2(vec2(floor(k),rg));p=mix(vec3(.80,.66,.44),vec3(.62,.29,.15),step(.5,mod(rg,2.)*.6+h*.55));p*=.86+.2*h;j=max(ln(min(fract(r/1.15),1.-fract(r/1.15))*1.15,.012,fw),ln(min(fract(k),1.-fract(k))*1.2,.012,fw));float st=r-(5.4+2.6*abs(fract((th+3.14159)/6.2832*8.)-.5)*2.);if(st<0.)p=mix(vec3(.13,.32,.34),vec3(.80,.55,.16),smoothstep(-.02,.02,st+.30))*(.85+.25*h);p*=.88+.2*f1;}
   else if(bi==1){vec2 k=u/.46;float h=bh2(floor(k));p=mix(vec3(.52,.19,.085),vec3(.66,.29,.13),h)*(.82+.3*f1);vec2 e=min(fract(k),1.-fract(k))*.46;j=ln(min(e.x,e.y),.012,fw);if(mod(floor(k.x),4.)<.5&&mod(floor(k.y),4.)<.5){vec2 z=abs(fract(k)-.5);p=mix(p,vec3(.80,.74,.58),step(z.x+z.y,.42));p=mix(p,vec3(.05,.22,.36),step(z.x+z.y,.24));}}
   else if(bi==2){vec2 k=u/.95;float h=bh2(floor(k));p=vec3(.72,.66,.54)*(.86+.18*h);vec2 e=min(fract(k),1.-fract(k))*.95;j=ln(min(e.x,e.y),.010,fw);float dm=.17-(e.x+e.y);p=mix(p,vec3(.10,.17,.16),smoothstep(-fw,fw,dm));p=mix(p,p*vec3(.75,.70,.68),smoothstep(.05,.0,abs(P3(q,.45,2.).r-.5))*.35);p*=.92+.12*f1;}
   else if(bi==3){vec2 b=brk(u,vec2(.36,.24));p=mix(vec3(.30,.29,.29),vec3(.50,.45,.40),b.y)*(.78+.4*f1);j=ln(b.x,.018,fw);}
   else if(bi==4){p=mix(vec3(.56,.40,.215),vec3(.69,.53,.31),md)*(.78+.42*f1);vec4 k=P3(wq,3.6,1.);p=mix(p,mix(vec3(.42,.36,.30),vec3(.75,.66,.52),fract(k.b*7.)),smoothstep(.03,-.03,k.a-.46)*nr);j=0.;}
   else{vec2 k=u/1.25;vec2 id=floor(k),f=fract(k);float tr=step(1.,mod(id.x+id.y,2.)<.5?f.x+f.y:1.+f.x-f.y);float h=bh2(id+tr*.5);p=h<.27?vec3(.80,.40,.36):h<.52?vec3(.82,.64,.33):h<.76?vec3(.30,.56,.52):vec3(.82,.75,.62);p*=.86+.22*f1;vec2 e=min(f,1.-f)*1.25;j=ln(min(e.x,e.y),.012,fw);}
   p*=1.-.5*j*nm;float pk=smoothstep(.45,.55,T.g);/* a kerb where the paving ends */vec3 kb=vec3(.62,.50,.34)*(.8+.3*f1);p=mix(kb,p,smoothstep(.72,.86,T.g));c=mix(c,p,pk);c*=1.-.35*smoothstep(.5,.3,abs(T.g-.42)*4.)*step(.02,T.g);gl=mix(gl,.25,pk);}
  /* the light follows the crust's own little bumps */
  {float cv=max(clamp(T.g*2.-.2,0.,1.),clamp(-T.g-1.,0.,1.));float k=nm*(1.-cv)*(1.-.75*smoothstep(.3,.6,T.a));if(k>.01){float e=.045,h0=mh(wq,q);tn=normalize(tn-(t1*(mh(wq+t1*e,q+t1*e)-h0)+t2*(mh(wq+t2*e,q+t2*e)-h0))/e*.85*k*mix(1.,.45,smoothstep(.3,.6,T.b)));}}
  /* light */
  float d=max(dot(tn,L),0.)*planetShadow(vW,n),hm=mix(.22,1.,smoothstep(-.22,.28,dot(n,L)));vec3 l=vec3(.44,.445,.46)*hm*(.62+.38*dot(tn,n))+vec3(1.0,.965,.89)*.98*d;
  float wd=waterD(n),gd=wDepth(wd,n);if(wd<1.2){vec3 sd=vec3(.46,.27,.10)*(.8+.4*f1);c=mix(sd,c,smoothstep(.2,1.2,wd));if(gd>0.)c=mix(c,vec3(.14,.055,.02),smoothstep(0.,1.2,gd));}
  if(uLmN>0)c+=c/max(l,vec3(.05))*lampL(vW,tn)*.55;c*=l;
  /* the shine of the frying oil: bumps catch it */
  if(gl>.02){vec3 bmp=normalize(tn+((vec3(P3(q,3.1,1.).r,P3(q,3.1,8.).r,P3(q,3.1,15.).r)-.5)*.55*nm+(vec3(P3(q,.8,1.).r,P3(q,.8,8.).r,P3(q,.8,15.).r)-.5)*.35));vec3 Hv=normalize(L+V);float sp=pow(max(dot(bmp,Hv),0.),46.)*d*.75+pow(max(dot(bmp,Hv),0.),10.)*d*.10,fr=pow(1.-max(dot(bmp,V),0.),4.)*.20*hm;c+=(vec3(1.,.93,.78)*sp+uHzC*fr)*gl;}
  gl_FragColor=vec4(c,1.);}`});
  const U=BOL_GM.uniforms;U.uBo={value:BOL_ID.map(k=>bolFrame(k).o)};U.uBx={value:BOL_ID.map(k=>bolFrame(k).x)};return BOL_GM;}
/* the numbers its shader needs, for the planet you're on or a far copy (U: that copy's own) */
function bolUpload(U,main){U.uHt.value=bolField(main?288:112).texture();U.uN3.value=mineN3();U.uHN.value=0;U.uTN.value=0;U.uBo={value:BOL_ID.map(k=>bolFrame(k).o)};U.uBx={value:BOL_ID.map(k=>bolFrame(k).x)};}
/* ---- being there ---- */
function bolTick(dt){const on=!!(state&&state.bolV);if(on!==BOL.on||on&&BOL.st!==state){BOL.on=on;BOL.st=on?state:null;bolEnter(on);}
  if(!on){if(typeof flight!=='undefined'&&flight&&flight.dest==='bolon')bolWork(7);return;}
  const t=performance.now()/1000;BOL.t=t;if(BK_MAT){const U=BK_MAT.userData.U;U.uBT.value=t%5000;U.uNt.value=bolNight();}bolCull();if(BOL.done&&typeof bolLife==='function')bolLife(dt,t);}
/* 0 by day, 1 at night, where the camera is */
function bolNight(){const c=_bq.copy(camera.position).normalize(),s=c.dot(sunDir);return 1-mSS(-.06,.22,s);}
function bolG(){if(!BOL.g){BOL.g=new THREE.Group();BOL.g.name='bolon';BOL.g.visible=false;/* until you're there */scene.add(BOL.g);}return BOL.g;}
function bolEnter(on){bolG().visible=on;if(on)planet.material=bolGround();else if(planet.material===BOL_GM)planet.material=planetMat;/* another world may have put its own there already */planetMat.uniforms.uCof.value=on?1:0;if(on){bolUpload(planetMat.uniforms,true);if(!LND.on)bolWork();/* else the landing finishes it (13p) */}else{BOL.near.n=-1;if(typeof bolLeave==='function')bolLeave();}}
/* everything heavy, a few milliseconds a frame while you fly there (ms left out: all of it now) */
function bolWork(ms){if(BOL.done)return;const J=BOL.job||(BOL.job=(function*(){yield*bolField().fill();bolField().texture();mineN3();yield;bkAtlas();yield;if(typeof bolBuild==='function')yield*bolBuild();if(typeof bolPeople==='function')yield*bolPeople();})());const t=performance.now();while(ms==null||performance.now()-t<ms)if(stepR(BOL_R,J).done){BOL.done=true;if(ms!=null)gpuAsk(bolG());break;}}
/* a place: its meshes, and how near you must be to see each of them */
function bolChunk(o){return{a:bkBuf(),i:bkBuf(),g:bkBuf(),l:bkBuf(),lamps:[],...o};}
function*bolFlush(C){const g=bolG(),mk=(b,m,sh)=>{const G=b.geo();if(!G)return null;const o=new THREE.Mesh(G,m);o.raycast=()=>{};o.matrixAutoUpdate=false;o.receiveShadow=!sh;o.castShadow=!!sh;o.userData.lsw=LIT.sw;if(sh){o.layers.set(2);sun.shadow.camera.layers.enable(2);}g.add(o);return o;};
  C.ma=mk(C.a,bkMat());yield;C.mi=mk(C.i,bkMat());yield;C.mg=mk(C.g,bkGlass());if(C.mg){C.mg.renderOrder=2;C.mg.castShadow=false;}C.ml=mk(C.l,bkMat());if(C.ml){C.ms=new THREE.Mesh(C.ml.geometry,bkMat());C.ms.raycast=()=>{};C.ms.matrixAutoUpdate=false;C.ms.castShadow=true;C.ms.userData.lsw=LIT.sw;C.ms.layers.set(2);sun.shadow.camera.layers.enable(2);g.add(C.ms);}
  const bs=(C.ma||C.ml||C.mi)?.geometry.boundingSphere;if(bs){C.c=bs.center.clone();C.r=bs.radius;}else{C.c=new THREE.Vector3();C.r=0;}C.tri=[C.a.k/3,C.i.k/3,C.g.k/3,C.l.k/3].map(Math.round);C.a=C.i=C.g=C.l=null;BOL.CH.push(C);yield;}
/* what you could see from here: over the curve of the ball, and only near things in full */
function bolCull(){const c=camera.position,cl=c.length(),q=SET.gfx,k=q==='low'?.62:q==='medium'?1:1.35,ha=Math.acos(Math.min(1,BOL_R/Math.max(BOL_R+.01,cl)));const hi=cl>BOL_R+45;
  for(const C of BOL.CH){const d=c.distanceTo(C.c)-C.r,ang=c.angleTo(C.c),top=C.top||24,vis=ang<ha+Math.acos(BOL_R/(BOL_R+top))+C.r/BOL_R+.05,near=vis&&d<(C.nr||34)*k&&!hi;if(C.ma)C.ma.visible=near||vis&&!C.ml;if(C.ml)C.ml.visible=vis&&!near;if(C.mi)C.mi.visible=vis&&d<(C.ni||15)*k;if(C.mg)C.mg.visible=near;if(C.ms)C.ms.visible=vis&&d<70;C.near=near;}}
/* ---- walking about in it ---- floors, stairs and walls are the solid boxes the kit noted down */
function bolHere(p){const N=BOL.near;if(N.p.distanceToSquared(p)>9||N.n!==BOL.ST.length){N.p.copy(p);N.n=BOL.ST.length;N.L=atlNear(p,14,BOL.ST);}return N.L;}
/* the highest thing your feet (y metres above the ball) can stand on at d */
/* a world's work on the way there: R is still the world you left, and bkFloor, bkPen and groundH count from R (without this the people's ways went through every wall) */
function stepR(r,J){const k=R;R=r;try{return J.next();}finally{R=k;}}
function bkFloor(d,y,L,tol=.46){let best=-1e9;for(const S of L){const F=S.F,c=d.dot(F.o),a=d.dot(F.x),b=d.dot(F.z),s=Math.sqrt(a*a+b*b),k=s>1e-7?Math.atan2(s,c)*S.r0/s:S.r0,X=a*k,Z=b*k,o=S.r0-R;if(X*X+Z*Z>(S.R+1)**2)continue;
    for(const q of S.b){const top=q[1]+q[4]+o;if(top>y+tol||top<=best)continue;const ex=X-q[0],ez=Z-q[2];if(Math.abs(ex*q[6]+ez*q[7])<q[3]+.10&&Math.abs(ez*q[6]-ex*q[7])<q[5]+.10)best=top;}
    for(const q of S.c){const top=q[4]+o;if(top>y+tol||top<=best)continue;if((X-q[0])**2+(Z-q[1])**2<(q[2]+.05)**2)best=top;}
    for(const q of S.q){const ex=X-q[0],ez=Z-q[1],u=ex*q[4]+ez*q[5],v=ez*q[4]-ex*q[5];if(Math.abs(u)>q[2]+.1||Math.abs(v)>q[3]+.1)continue;const t=Math.max(0,Math.min(1,.5-v/(2*q[3]))),h=q[6]+(q[7]-q[6])*t+o;if(h<=y+Math.max(tol,.7)&&h>best)best=h;}}
  return best;}
{const g0=groundH;groundH=function(d){if(!BOL.on||!state.bolV)return g0(d);const n=d.lengthSq()>.999&&d.lengthSq()<1.001?d:_bq.clone().copy(d).normalize();return g0(n)+bolField().at(n);};}
{const g0=fpGround;fpGround=function(d,y=Infinity,tol=.42){const h=g0(d,y,tol);if(!BOL.on||y>1e8)return h;const f=bkFloor(d,y,bolHere(_bd.copy(d).multiplyScalar(R+Math.max(-20,Math.min(60,y)))),tol+.05);return Math.max(h,f);};}
/* walls: your body from the knees up; a step you could climb doesn't count */
function bkPen(d,y,L){const l=d.length();let pen=0;for(const h of[.62,1.0,1.35]){_atQ.copy(d).multiplyScalar((R+y+h)/l);const q=.24-atlDist(_atQ,L,.6);if(q>pen)pen=q;}return pen;}
{const c0=cavePen;cavePen=function(d,y){if(!BOL.on||y==null||y<-1e8)return c0(d,y);_bd.copy(d).multiplyScalar((R+y)/d.length());return bkPen(d,y,bolHere(_bd));};}
function bkRay(o,dir,len,L){let t=.1;for(let i=0;i<24&&t<len;i++){_atQ.copy(o).addScaledVector(dir,t);const D=atlDist(_atQ,L,2);if(D<.22)return Math.max(.1,t-.1);t+=Math.max(.08,D-.18);}return Infinity;}
function bolRay(o,dir,len){return bkRay(o,dir,len,bolHere(o));}
