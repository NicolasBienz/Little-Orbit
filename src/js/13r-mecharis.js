/* ---------- Mecharis (13r): the planet of machines ----------
   A ball 280 m across that looks like the inside of a watch: toothed wheels let into the ground, plates with rivets between them, canyons, ponds of oil. It is a robot, asleep.
   Who does what: 13r (the ground, being there), 13r1 (drawing kit, scenery that moves), 13r2 (Cogtown), 13r3 (old factory, scrap yard, sky, sounds): the planet.  13r4-13r6: the factory you build.  13r7-13r9: robots and the story.
   MEC holds everything; MEC.st = the saved world (st.mecV). Places: MEC_AT, level ground at height 0 out to r metres; every place's +z looks towards the works.
     mecP(site,x,z) -> direction    mecXZ(site,d) -> [x,z]    mecOffR(site,d) metres from its middle    mecH(d) height of the ground    mecLocal(site,x,z,yaw) a frame {o,x,z} there
   One height map (mecRaw: height, paving, pit or oil, grime) is shared by JS and the ground's own shader (mecGround). Which wheel or place a spot belongs to: a small cube of numbers (mecIdx) into the list MEC_DL.
   Every wheel in the ground (MEC_G) has a phase `ph`: from that phase of the story on it turns, and carries you (13r1). mecPhase() = 0 .. 10. */
var MEC_R=140,MEC_KEY='neon-orbit-mecharis-v1',MEC_POS=new THREE.Vector3(-420,-140,-330),MEC_SEED=1931;
var MEC={on:false,st:null,g:null,job:null,done:false,CH:[],ST:[],spots:{},anim:[],prop:[],lamps:[],t:0,night:0,ph:0,near:{p:new THREE.Vector3(1e9,0,0),L:[],n:-1}};
/* where things are: c from the middle of the works (degrees down the ball), a round it, r how far the level ground reaches (metres) */
const MEC_AT={works:{c:0,a:0,r:70},clock:{c:48,a:0,r:34},dock:{c:45,a:43,r:24},town:{c:52,a:-51,r:44},
  iron:{c:51,a:78,r:14},copper:{c:62,a:108,r:14},coal:{c:49,a:140,r:14},sand:{c:64,a:172,r:14},oil:{c:51,a:206,r:14},quartz:{c:65,a:240,r:14},
  vents:{c:92,a:132,r:18},junk:{c:97,a:275,r:26},old:{c:112,a:30,r:34}},MEC_ID=Object.keys(MEC_AT),MEC_DEP=['iron','copper','coal','sand','oil','quartz'];
/* yards: round pads kept free for the big machines you see from everywhere: c, a, r, what stands there (13r1b) */
const MEC_YD=[[33.9,64,8,'gears'],[33.9,93,8,'beam'],[33.9,124,8,'stacks'],[33.9,156,8,'pist'],[33.9,189,8,'gears'],[33.9,223,8,'beam'],[33.9,260,8,'stacks'],[34.5,283,8,'boiler'],[33.8,22,7,'pist'],[62,-22,8,'stacks'],[63,24,8,'gears'],[60,60,8,'boiler'],[74,-46,9,'gears'],[70,-69,8,'beam'],[75,68,9,'stacks'],[89,115,8,'pist'],[70,148,8,'gears'],[74,192,8,'boiler'],[69,222,8,'stacks'],[88,258,7,'pist'],[106,152,9,'beam'],[118,186,9,'stacks'],[116,250,9,'gears'],[124,290,9,'boiler'],[104,335,9,'pist'],[126,350,10,'gears'],[130,62,9,'stacks'],[124,128,9,'gears'],[140,96,9,'beam'],[150,200,11,'gears'],[160,30,10,'stacks'],[146,262,9,'pist'],[168,300,10,'boiler']];
/* the two lids on the horizon behind the Great Clockwork, and the grin below them */
const MEC_EYE=[{c:84,a:-8.4,r:17},{c:84,a:8.4,r:17}];
/* roads: who, who, half width */
const MEC_RD=[['dock','clock',2.6],['clock','works',3.2],['dock','works',2.6],['clock','town',2.6],['town','works',2.6],['works','iron',1.7],['works','copper',1.7],['works','coal',1.7],['works','sand',1.7],['works','oil',1.7],['works','quartz',1.7],['coal','vents',1.6],['town','junk',1.6],['quartz','junk',1.6],['dock','old',1.8]];
/* canyons: [c,a] points, half width, depth */
const MEC_CAN=[{P:[[71.6,-17.5],[69.4,-12],[67.4,-6],[66.8,0],[67.4,6],[69.4,12],[71.6,17.5]],w:4.4,dp:6.5,grin:1},
  {P:[[86,52],[92,66],[98,82],[107,96],[118,106]],w:7.5,dp:13},{P:[[84,160],[93,172],[100,188],[104,206],[101,224],[106,240]],w:8.5,dp:15},{P:[[132,300],[140,330],[146,10],[143,50]],w:9,dp:14}];
function mecDir(c,a){const t=c*Math.PI/180,p=a*Math.PI/180;return new THREE.Vector3(Math.sin(t)*Math.sin(p),Math.cos(t),Math.sin(t)*Math.cos(p));}
function mecFrameAt(o){const z=o.y>.9999?new THREE.Vector3(0,0,1):new THREE.Vector3(0,1,0).addScaledVector(o,-o.y).normalize();return{o,x:new THREE.Vector3().crossVectors(o,z).normalize(),z};}
function mecFrame(id){const S=MEC_AT[id];return S.F||(S.F=mecFrameAt(mecDir(S.c,S.a)));}
function mecOff(F,x,z,out=new THREE.Vector3()){const r=Math.hypot(x,z);if(r<1e-6)return out.copy(F.o);const a=r/MEC_R,s=Math.sin(a)/r;return out.copy(F.o).multiplyScalar(Math.cos(a)).addScaledVector(F.x,x*s).addScaledVector(F.z,z*s);}
function mecIn(F,d){const c=d.dot(F.o),a=d.dot(F.x),b=d.dot(F.z),s=Math.hypot(a,b),k=s>1e-9?Math.atan2(s,c)*MEC_R/s:MEC_R;return[a*k,b*k];}
/* a place's own ground [x, z] in metres -> direction, and back */
function mecP(id,x,z,out){return mecOff(mecFrame(id),x,z,out);}
function mecXZ(id,d){return mecIn(mecFrame(id),d);}
function mecOffR(id,d){return Math.acos(Math.max(-1,Math.min(1,d.dot(mecFrame(id).o)/d.length())))*MEC_R;}
/* an upright frame at a spot of a place, turned by yaw: +z the way it looks */
function mecLocal(id,x,z,yaw=0){return mecTurn(typeof id==='string'?mecFrame(id):id,x,z,yaw);}
function mecTurn(F,x,z,yaw=0){const o=mecOff(F,x,z),zz=mecOff(F,x,z+.5).sub(o);zz.addScaledVector(o,-zz.dot(o)).normalize();const xx=new THREE.Vector3().crossVectors(o,zz).normalize(),c=Math.cos(yaw),s=Math.sin(yaw);return{o,x:xx.clone().multiplyScalar(c).addScaledVector(zz,-s),z:zz.clone().multiplyScalar(c).addScaledVector(xx,s)};}
/* the story's phase, 0 asleep .. 10 awake (13r7 keeps it). MEC.phDev: for tests */
function mecPhase(){if(MEC.phDev!=null)return MEC.phDev;try{const S=typeof PW!=='undefined'&&PW.S&&PW.S('mecharis');return Math.max(0,Math.min(10,S&&S.phase||0));}catch(e){return 0;}}
/* ================= the wheels in the ground ================= grown one from the other so that their teeth meet; MEC_PT metres from tooth to tooth */
var MEC_PT=4.4,MEC_G=null,MEC_DL=null,MEC_RN=null,MEC_CN=null,MEC_N=null;
const _mcD=new THREE.Vector3(),_mcN=new THREE.Vector3(),_mcM=new THREE.Vector3();
function mecSeg(d,A,B){/* metres from the great circle A-B, and how far along (0..1) */const n=_mcN.crossVectors(A,B).normalize(),s=d.dot(n),T=A.angleTo(B),a=Math.atan2(_mcM.crossVectors(n,A).dot(d),A.dot(d));if(a<0)return[d.angleTo(A)*MEC_R,0];if(a>T)return[d.angleTo(B)*MEC_R,1];return[Math.abs(Math.asin(Math.max(-1,Math.min(1,s))))*MEC_R,a/T];}
function mecCans(){return MEC_CN||(MEC_CN=MEC_CAN.map(C=>{const P=C.P.map(q=>mecDir(q[0],q[1])),c=P.reduce((a,b)=>a.add(b),new THREE.Vector3()).normalize();return{...C,P,o:c,cr:Math.cos(Math.max(...P.map(p=>p.angleTo(c)))+(C.w+14)/MEC_R)};}));}
/* how far from the middle line of canyon C, and how far along (0..1) */
function mecCanD(C,d){let b=1e9,u=0;const n=C.P.length-1;for(let i=0;i<n;i++){const[s,t]=mecSeg(d,C.P[i],C.P[i+1]);if(s<b){b=s;u=(i+t)/n;}}return[b,u];}
var MEC_YL=null;function mecYards(){return MEC_YL||(MEC_YL=MEC_YD.map(([c,a,r,t])=>{const o=mecDir(c,a);return{o,F:mecFrameAt(o),r,t,kind:41,n:0,h:0};}));}
function mecWheels(){if(MEC_G)return MEC_G;const L=[],rnd=mecRng(MEC_SEED),V=()=>new THREE.Vector3(rnd()*2-1,rnd()*2-1,rnd()*2-1).normalize(),rad=n=>Math.asin(Math.min(1,n*MEC_PT/6.28319/MEC_R))*MEC_R;
  /* is there room for a wheel r wide at o? */
  const ok=(o,r,skip)=>{for(const id of MEC_ID)if(o.angleTo(mecFrame(id).o)*MEC_R<MEC_AT[id].r+r+3)return false;for(const E of MEC_EYE)if(o.angleTo(mecDir(E.c,E.a))*MEC_R<E.r+r+3)return false;
    for(const[p,q,w]of MEC_RD)if(mecSeg(o,mecFrame(p).o,mecFrame(q).o)[0]<r+w+2.2)return false;for(const C of mecCans())if(mecCanD(C,o)[0]<r+C.w+4)return false;
    for(const Y of mecYards())if(Y.o.angleTo(o)*MEC_R<Y.r+r+2.4)return false;if(o.y<.35&&o.y>-.25&&mecBeltD(o)<r+3.4)return false;for(const g of L)if(g!==skip&&o.angleTo(g.o)*MEC_R<g.r+r+2.6)return false;return true;};
  const add=(o,n,from)=>{const F=mecFrameAt(o),k=rnd(),r=rad(n),g={i:L.length,o,F,n,r,h:0,kind:Math.floor(rnd()*5),a0:0,w:0,ph:0,dir:from?-from.dir:rnd()<.5?1:-1,ch:from?from.ch:L.length,from:from?from.i:-1};
    if(from){/* its teeth fall into the other's gaps */const[x,z]=mecIn(from.F,o),[x2,z2]=mecIn(F,from.o),A=Math.atan2(x,z),B=Math.atan2(x2,z2),p1=6.28319/from.n,p2=6.28319/n,f=((A-from.a0)/p1%1+1)%1;g.a0=B+p2*(f-.5);g.h=from.h;g.ph=from.ph;}else g.h=[.45,.7,.9,.45,1.6,.6][Math.floor(k*6)];L.push(g);return g;};
  for(const n0 of[38,34,30,26,22,18])for(let t=0,m=0;t<260&&m<(n0>28?3:5);t++){const o=V(),r=rad(n0);if(!ok(o,r))continue;let g=add(o,n0);m++;
      for(let c=0;c<5;c++){/* a chain of smaller ones */const n=8+Math.floor(rnd()*18),q=rad(n);for(let e=0;e<14;e++){const from=rnd()<.6?g:L[L.length-1],a=rnd()*6.283,s=mecOff(from.F,Math.sin(a)*(from.r+q),Math.cos(a)*(from.r+q));if(ok(s,q,from)){add(s,n,from);break;}}}}
  for(let t=0;t<900&&L.length<150;t++){const o=V(),n=8+Math.floor(rnd()*7);if(ok(o,rad(n)))add(o,n);}
  /* when a chain wakes: a few at once, those round the works at 4, further off later, some only at the very end */for(const g of L){const c=L[g.ch],a=Math.acos(c.o.y)*57.3,k=(c.i*.618)%1;g.ph=a<62?(k<.3?1:4):a<100?(k<.25?4:k<.7?6:8):(k<.2?5:k<.85?8:10);}return MEC_G=L;}
function mecRng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
/* everything round, places first: {o, F, r, kind}. kinds 0-4 wheels, 20.. places in the order of MEC_ID, 40 the lids */
function mecDiscs(){return MEC_DL||(MEC_DL=[...MEC_ID.map((id,i)=>({o:mecFrame(id).o,F:mecFrame(id),r:MEC_AT[id].r,kind:20+i,n:0,h:0,id})),...MEC_EYE.map((E,i)=>{const o=mecDir(E.c,E.a);return{o,F:mecFrameAt(o),r:E.r,kind:40,n:0,h:0,eye:i};}),...mecYards(),...mecWheels()]);}
/* ================= the shape of the land ================= */
function mecRaw(x,y,z){const N=MEC_N||(MEC_N=mineNoise(MEC_SEED)),d=_mcD.set(x,y,z),px=x*MEC_R,py=y*MEC_R,pz=z*MEC_R,D=mecDiscs();let pv=0,fl=0,gh=0,gk=0,pit=0;
  const far=mSS(.72,.35,y);/* near the works it's calm, further off the plates heave */
  let h=-.55-.25*far+far*(1.5*N(px*.018,py*.018,pz*.018)+.8*N(px*.05+7,py*.05,pz*.05));
  for(const S of D){const c=d.dot(S.o);if(c<(S.cs||(S.cs=Math.cos((S.r+9)/MEC_R))))continue;const a=Math.acos(Math.min(1,c))*MEC_R;if(S.n){/* the step hides under the wheel's rim */const k=mSS(S.r-.5,S.r-1.9,a);if(k>gk){gk=k;gh=S.h;}fl=Math.max(fl,mSS(S.r+8,S.r+2,a)*.75);}else fl=Math.max(fl,mSS(S.r+7,S.r+.8,a));}
  if(!MEC_RN)MEC_RN=MEC_RD.map(([p,q])=>new THREE.Vector3().crossVectors(mecFrame(p).o,mecFrame(q).o).normalize());
  MEC_RD.forEach(([p,q,wd],i)=>{if(Math.abs(d.dot(MEC_RN[i]))*MEC_R>wd+6)return;const[s]=mecSeg(d,mecFrame(p).o,mecFrame(q).o);if(s>wd+6)return;fl=Math.max(fl,mSS(wd+5,wd+.8,s));pv=Math.max(pv,mSS(wd+.45,wd-.45,s));});
  for(const id of MEC_ID){const S=MEC_AT[id];if(d.dot(mecFrame(id).o)>(S.cp||(S.cp=Math.cos((S.r+1)/MEC_R))))pv=Math.max(pv,mSS(S.r+.4,S.r-.4,d.angleTo(mecFrame(id).o)*MEC_R));}
  /* oil in the hollows */const o=N(px*.028+40,py*.028,pz*.028),ol=mSS(.30,.42,o)*(1-fl)*mSS(.9,.6,y);h=h*(1-fl)+(-.0)*fl;if(ol>0){h=h*(1-ol)+(-2.0)*ol;pit=ol*.5;}
  h=h*(1-gk)+gh*gk;
  /* the works' building field (13r4): a true plane .6 m under the ball in its middle, 27 m to each side, then a gentle slope */if(d.y>.93){const q=(MEC_R-.6)/d.y,e=Math.hypot(Math.max(0,Math.abs(d.x*q)-27),Math.max(0,Math.abs(d.z*q)-27)),k=mSS(20,0,e);if(k>0)h=h*(1-k)+(q-MEC_R)*k;}
  for(const C of mecCans()){if(d.dot(C.o)<C.cr)continue;const[s,u]=mecCanD(C,d),e=C.grin?Math.sqrt(Math.max(0,1-(2*u-1)**2)):mSS(0,.10,u)*mSS(1,.90,u),w=C.w*(C.grin?.25+.75*e:.55+.45*e);if(s<w+4.4){if(e>.05)pit=Math.max(pit,.55*mSS(w+4.4,w+2.2,s));const k=mSS(w+1.6,w-1.6,s)*(C.grin?Math.min(1,e*2):e);if(k>0){h=h*(1-k)+(-C.dp*e)*k;pit=Math.max(pit,.5+.5*k);pv*=1-k;}}}
  return[h,pv,pit,.5+.5*N(px*.035+31,py*.035,pz*.035)+far*.15];}
var MEC_FL={},MEC_IX=null;
function mecField(n=352){return MEC_FL[n]||(MEC_FL[n]=cubeField4(n,mecRaw));}
/* how high the ground is at a direction (metres above the ball's 140) */
function mecH(d){const l=d.lengthSq();if(l>.999&&l<1.001)return mecField().at(d);return mecField().at(_bq.copy(d).normalize());}
/* for each spot of the ball the wheel or place it belongs to: a cube of numbers, and what the shader needs to know of each */
function mecIdx(){if(MEC_IX)return MEC_IX;const n=128,D=mecDiscs(),A=MCF.map(()=>new Uint8Array(n*n*4)),I=MEC_IX={n,A,tex:null,dt:null,done:false},v=new THREE.Vector3();
  I.fill=function*(){if(I.done)return;for(let f=0;f<6;f++)for(let j=0;j<n;j++){for(let i=0;i<n;i++){v.set(...MCF[f]((i+.5)/n*2-1,(j+.5)/n*2-1)).normalize();let b=1e9,k=0;for(let q=0;q<D.length;q++){const c=v.dot(D[q].o);if(c<.5)continue;const s=Math.acos(Math.min(1,c))*MEC_R-D[q].r;if(s<b){b=s;k=q;}}A[f][(j*n+i)*4]=k;}yield;}
    const c=new THREE.CubeTexture(A.map(a=>{const t=new THREE.DataTexture(a,n,n);t.needsUpdate=true;return t;}));c.minFilter=c.magFilter=THREE.NearestFilter;c.generateMipmaps=false;c.needsUpdate=true;I.tex=c;
    const T=I.T=new Float32Array(256*3*4);D.forEach((S,q)=>{T.set([S.o.x,S.o.y,S.o.z,S.r],q*4);T.set([S.F.x.x,S.F.x.y,S.F.x.z,S.a0||0],(256+q)*4);T.set([S.kind,S.n,S.h,0],(512+q)*4);});const t=I.dt=new THREE.DataTexture(T,256,3,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;I.done=true;};return I;}
/* which wheel or place a direction belongs to (an entry of mecDiscs), and how far inside its edge */
function mecDiscAt(d){let b=1e9,k=null;for(const S of mecDiscs()){const c=d.dot(S.o);if(c<.8)continue;const s=Math.acos(Math.min(1,c))*MEC_R-S.r;if(s<b){b=s;k=S;}}return[k,-b];}
/* ---- the planet ---- */
function mecState(){let st=null;try{st=fixUp(STORE.get(MEC_KEY));}catch(e){}if(!st||!st.mecV){st=mecNew();try{STORE.set(MEC_KEY,st);}catch(e){}}return st;}
function mecNew(){return{v:2,mecV:1,size:MEC_R*2,theme:'earth',name:'Mecharis',credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{},water:{v:6,lakes:[],rivers:[]},nature:1,loose:1,plantsV:99,landing:mecP('dock',0,0).toArray()};}
/* ================= the ground, drawn by a shader of its own ================= (helpers and numbers of the ordinary one, 03) */
var MEC_GM=null;
function mecGround(){if(MEC_GM)return MEC_GM;const src=planetMat.fragmentShader,head=src.slice(0,src.indexOf(' void main(){vec3 n=normalize(vP);float dk=0.;')).replace('#ifdef MINE_CAVE\nvarying vec3 vNo;varying float vDk;\n#endif','');
  MEC_GM=new THREE.ShaderMaterial({uniforms:planetMat.uniforms,vertexShader:`${WG}varying vec3 vP,vW;void main(){vec3 n=normalize(position);vP=position;float rr=uR+texture(uHt,n).r;vW=n*rr;gl_Position=projectionMatrix*modelViewMatrix*vec4(n*rr,1.);}`,
   fragmentShader:head+`
 uniform samplerCube uMi;uniform highp sampler2D uMd;uniform vec4 uMe;
 float bh2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float ln(float d,float w,float f){return smoothstep(w+f*.7,w-f*.7-.0005,d);}
 float gH(vec3 n){return texture(uHt,n).r;}
 vec2 cel(vec2 u,vec2 s){vec2 q=u/s,f=fract(q)*s,e=min(f,s-f);return vec2(min(e.x,e.y),bh2(floor(q)+.5));}
 /* rivets along the edges of a plate s big: distance to the nearest one's middle */float riv(vec2 u,vec2 s,float p,float in0){vec2 f=mod(u,s),e=min(f,s-f);vec2 g=abs(fract(u/p)-.5)*p;return min(length(vec2(e.x-in0,g.y)),length(vec2(g.x,e.y-in0)));}
 void main(){vec3 n=normalize(vP);vec4 T=texture(uHt,n);float fw=length(fwidth(vW));
  vec3 ax=abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),t1=normalize(cross(n,ax)),t2=cross(n,t1);float ee=.40/uR;vec3 n1=normalize(n+t1*ee),n2=normalize(n+t2*ee),n3=normalize(n-t1*ee),n4=normalize(n-t2*ee);
  vec3 tn=normalize(cross(n1*(uR+gH(n1))-n3*(uR+gH(n3)),n2*(uR+gH(n2))-n4*(uR+gH(n4))));if(dot(tn,n)<0.)tn=-tn;float slope=1.-dot(tn,n);
  vec3 q=vW,L=normalize(uLight),V=normalize(cameraPosition-vW);LOD0=log2(max(fw,1e-5)*8.);float nm=1.-smoothstep(.10,.8,fw),nr=1.-smoothstep(.015,.10,fw),nf=1.-smoothstep(.5,3.,fw);
  float big=P3(q,.04,0.).r,md=P3(q,.27,9.).r,f1=P3(q,.95,2.).r,fi=P3(q,5.,1.).r;vec4 c1=P3(q+(f1-.5)*.6,.36,4.),c2=P3(q,1.05,3.),c3=P3(q,3.3,5.);
  /* whose ground is it */
  int id=int(texture(uMi,n).r*255.+.5);vec4 A=texelFetch(uMd,ivec2(id,0),0),B=texelFetch(uMd,ivec2(id,1),0),E=texelFetch(uMd,ivec2(id,2),0);vec3 X=B.xyz,Z=cross(X,A.xyz);
  float ca=acos(clamp(dot(n,A.xyz),-1.,1.)),sl=length(vec2(dot(n,X),dot(n,Z))),kk=sl>1e-6?ca*uR/sl:uR;vec2 u=vec2(dot(n,X),dot(n,Z))*kk;float r=length(u),th=atan(u.x,u.y)-B.w,in0=A.w-r;int kd=int(E.x+.5);
  /* plates laid over the ball, on the six sides of a cube */
  vec3 an=abs(n);vec2 g;if(an.x>=an.y&&an.x>=an.z)g=vec2(n.z,n.y)/an.x;else if(an.y>=an.z)g=vec2(n.x,n.z)/an.y;else g=vec2(n.x,n.y)/an.z;g=atan(g)*uR;
  vec3 dirv=t1;/* the way the metal is brushed */float gl=.5,me=.6,an0=.6;vec3 em=vec3(0.);
  vec3 steel=vec3(.30,.33,.36),brass=vec3(.60,.41,.15),copper=vec3(.52,.235,.11),dark=vec3(.085,.095,.12),blue=vec3(.05,.10,.26);
  /* the main plate: gunmetal, riveted, here and there a sheet of brass or copper */
  vec2 ps=vec2(6.4,4.2),gg=g;gg.x+=3.2*mod(floor(g.y/4.2),2.);vec2 pl=cel(gg,ps);vec3 c=mix(vec3(.155,.165,.175),vec3(.245,.245,.235),pl.y);c=mix(c,brass*.52,step(.86,pl.y));c=mix(c,copper*.55,step(.74,pl.y)*step(pl.y,.80));
  c*=.80+.30*md+.16*(P3(vec3(g.x*.35,g.y*6.,pl.y*9.),1.,0.).r-.5)*nm;
  c*=1.-.62*ln(pl.x,.035,fw)*nf;c*=1.+.30*ln(abs(pl.x-.075),.022,fw)*nm;{float rv=riv(gg,ps,.70,.26);c=mix(c,c*1.7,ln(rv,.055,fw)*nm);c*=1.-.45*ln(abs(rv-.075),.018,fw)*nr;}
  dirv=normalize(t1*(pl.y-.5)+t2*.6);
  /* rust runs from the joints, more where nobody goes */
  float ru=smoothstep(.50,.80,T.a*.62+.30*c2.b*0.+.42*big+.16*(f1-.5))*(1.-uMe.y*.6);{vec3 rs=mix(vec3(.20,.070,.022),vec3(.36,.15,.05),f1)*(.7+.5*c3.b);float k=clamp(ru*(.35+.9*smoothstep(.35,.7,md)),0.,.85);c=mix(c,rs,k);gl*=1.-.85*k;me*=1.-k;}
  float paint=0.;
  if(kd<20&&in0>-1.2){/* ---- a wheel ---- */float al=E.w;vec3 m0=kd==0?brass:kd==1?steel:kd==2?copper:kd==3?vec3(.20,.22,.26):vec3(.46,.42,.33);vec3 p=m0*(.80+.26*md);float R0=A.w,hub=max(1.1,R0*.17),ri=R0-2.2,sg=6.28318;float j=0.;vec3 rd=normalize(n*0.+X*u.x+Z*u.y),tg=normalize(cross(rd,n));dirv=tg;an0=1.2;
   int sp=kd==0?6:kd==1?5:kd==2?8:kd==3?4:3;float se=(fract(th/sg*float(sp)+.5)-.5)*sg/float(sp)*r;/* metres from the nearest spoke */
   /* what the rings are like: straight stripes (Geneva), little overlapping circles, a snail */
   if(kd==0){float s=u.x*cos(B.w)-u.y*sin(B.w);float w0=1.15,f=fract(s/w0);p*=.80+.42*f*nf+.21*(1.-nf);j=ln(min(f,1.-f)*w0,.02,fw)*.6;dirv=normalize(X*cos(B.w)-Z*sin(B.w)+(f-.5)*n*0.);}
   else if(kd==1){vec2 v=mat2(cos(B.w),-sin(B.w),sin(B.w),cos(B.w))*u/.62;v.x+=.5*mod(floor(v.y),2.);vec2 f=fract(v)-.5;float d0=length(f);p*=mix(1.,.80+.40*fract(d0*2.4),nm);dirv=normalize(X*f.y-Z*f.x+tg*.001);}
   else if(kd==2){float f=fract(r/.50+th/sg);p*=mix(1.,.84+.28*f,nm);}
   else if(kd==3){p*=.9+.2*fract(sin(floor(r/.12)*7.1)*91.)*nr;}
   else{vec2 v=cel(vec2(th/sg*floor(sg*(floor(r/1.4)+.5)*1.4/1.6)*1.6,r),vec2(1.6,1.4));p*=.82+.36*v.y;j=ln(v.x,.025,fw);}
   /* openings between the spokes: the works below */
   float ho=min(min(ri-1.0-r,r-hub-.9),abs(se)-(.45+.035*r));if(R0>6.5&&kd!=0&&ho>-.35){float k=smoothstep(-fw,fw,ho);vec3 dp=mix(vec3(.018,.020,.028),vec3(.10,.075,.04),smoothstep(.45,.75,c1.b)*.7*(1.-smoothstep(.02,.10,abs(c1.a-.30))));/* little wheels in the dark */p=mix(p*(1.+.45*ln(abs(ho+.13),.07,fw)),dp,k);gl*=1.-k;an0*=1.-k;em+=vec3(1.,.42,.10)*k*al*(.10+.10*sin(uMe.x*2.+r))*smoothstep(1.4,.0,ho);}
   else{p*=1.-.5*max(ln(abs(r-ri+.4),.035,fw),ln(abs(r-hub-.5),.035,fw))*nf;}
   /* the jewel in the middle, in a gold setting, and three blued screws */
   {float gs=ln(abs(r-hub*.80),hub*.16,fw);p=mix(p,brass*1.25,gs);float jw=smoothstep(fw,-fw,r-hub*.64);vec3 rb=mix(vec3(.30,.006,.030),vec3(.85,.05,.12),pow(max(0.,1.-length(u-vec2(-.25,.3)*hub)/hub),1.5));p=mix(p,rb,jw);p=mix(p,vec3(.02),smoothstep(fw,-fw,r-hub*.16));gl=mix(gl,1.6,jw);an0*=1.-max(jw,gs);em+=rb*jw*(.10+.55*al);
    float sa=(fract(th/sg*3.)-.5)*sg/3.;vec2 sc=vec2(sin(sa),cos(sa))*r-vec2(0.,hub*1.42);float d0=length(sc),sr=hub*.26;float k=smoothstep(fw,-fw,d0-sr);p=mix(p,mix(blue,vec3(.16,.28,.62),.5+.5*sc.y/sr),k);p=mix(p,vec3(.01,.015,.04),k*ln(abs(sc.x+sc.y*.4),sr*.13,fw));}
   p*=1.-.55*j*nf;float k=smoothstep(.5,.9,in0);p=mix(p,p*vec3(.62,.42,.30),clamp(ru*.8,0.,.7)*(1.-al*.8));c*=1.-.45*smoothstep(-1.2,-.4,in0);c=mix(c,p,k);gl=mix(gl,1.*gl/.5,k);me=mix(me,.9,k);}
  else if(kd==40&&in0>-1.2)c*=.7;
  else if(kd==41&&in0>-.6){/* a yard: a pad of concrete in an iron hoop */vec2 a=cel(vec2(th/6.28318*floor(6.28318*(floor(r/1.7)+.5))*1.7,r),vec2(1.7));vec3 p=mix(vec3(.17,.165,.155),vec3(.25,.24,.22),a.y)*(.8+.3*md);p*=1.-.5*ln(a.x,.02,fw)*nf;p=mix(p,vec3(.03,.026,.024),smoothstep(.55,.72,P3(q,.30,3.).r)*.7);float h=smoothstep(fw,-fw,abs(in0-.35)-.35);p=mix(p,steel*.8,h);float rv=(fract(th/6.28318*floor(A.w*9.))-.5)*r*6.28318/floor(A.w*9.);p=mix(p,p*1.7,h*ln(length(vec2(rv,in0-.35)),.09,fw)*nm);float k=smoothstep(-fw,fw,in0);c=mix(c,p,k);gl=mix(gl,.2,k);an0*=1.-k;me=mix(me,.3,k);}
  else if(kd>=20&&in0>-2.2){/* ---- a place ---- */int bi=kd-20;float e=in0;vec3 p=c;float k=smoothstep(-.15,.15,e),pg=.25,an1=.3;
   if(bi==0){/* the works: clean pale plates, two metres, a thin line every one, a yellow edge */vec2 a=cel(u,vec2(8.,8.)),b=cel(u,vec2(2.,2.));p=mix(vec3(.335,.350,.355),vec3(.405,.415,.41),a.y)*(.95+.10*b.y)*(.94+.12*md);p*=1.-.42*ln(b.x,.012,fw)*nf;p*=1.-.45*ln(a.x,.030,fw)*nf;{vec2 f=abs(mod(u,2.)-1.);float d0=length(f-.86);p=mix(p,p*1.5,ln(d0,.035,fw)*nm);}
    {vec2 f=mod(u+vec2(.0),vec2(.5));vec2 w=mod(u,vec2(.25))-.125;float dm=abs(w.x)+abs(w.y);p*=1.+.10*ln(dm,.05,fw)*nr*step(.5,a.y);}
    float y=smoothstep(fw,-fw,abs(e-1.6)-.55);float hz=step(.5,fract((u.x+u.y)/1.8));float hz2=step(.5,fract(th*A.w/6.28318/ .5*.35));p=mix(p,mix(vec3(.62,.40,.04),vec3(.05,.05,.055),step(.5,fract(th/6.28318*floor(A.w*6.28318/2.2)+e*.45))),y*.85);pg=.34;an1=.45;}
   else if(bi==1){/* round the Great Clockwork: a dial, enamel and gold */float en=smoothstep(fw,-fw,abs(r-27.5)-4.3);p=mix(vec3(.13,.145,.18),vec3(.19,.20,.235),cel(u,vec2(1.9)).y)*(.85+.25*md);{float rg=floor(r/1.9),cn=floor(6.28318*(rg+.5)+.5);vec2 a=cel(vec2(th/6.28318*cn*1.9,r),vec2(1.9));p=mix(vec3(.15,.155,.175),vec3(.235,.235,.24),a.y)*(.88+.2*md);p*=1.-.5*ln(a.x,.02,fw)*nf;}
    vec3 cr=vec3(.74,.69,.56)*(.92+.12*md);p=mix(p,cr,en);float mn=(fract(th/6.28318*60.+.5)-.5)*r*6.28318/60.,hr=(fract(th/6.28318*12.+.5)-.5)*r*6.28318/12.;float ik=max(step(abs(r-30.6),.65)*ln(abs(mn),.07,fw),step(abs(r-27.2),2.3)*ln(abs(hr),.34-.07*(r-27.2),fw));p=mix(p,vec3(.05,.05,.075),ik*en);float gd=max(ln(abs(r-23.),.16,fw),ln(abs(r-32.),.16,fw));p=mix(p,brass*1.2,gd);pg=mix(.3,.8,max(en,gd));an1=.3+gd;}
   else if(bi==2){/* the dock: a target to land on */p=mix(vec3(.25,.265,.285),vec3(.33,.34,.345),cel(u,vec2(3.,3.)).y)*(.85+.25*md);p*=1.-.5*ln(cel(u,vec2(3.,3.)).x,.025,fw)*nf;{float rv=riv(u,vec2(3.),.5,.16);p=mix(p,p*1.7,ln(rv,.035,fw)*nm);}
    float rg=smoothstep(fw,-fw,abs(r-9.)-.45)+smoothstep(fw,-fw,abs(r-20.5)-.30);p=mix(p,vec3(.72,.66,.52),min(1.,rg)*.9*(.75+.25*f1));float cr=smoothstep(fw,-fw,min(abs(u.x),abs(u.y))-.22)*step(10.4,r)*step(r,16.);p=mix(p,vec3(.60,.10,.045),cr*.9);float ch=step(abs(r-18.3),1.3)*step(.5,fract(th/6.28318*48.+r*.2));p=mix(p,vec3(.62,.40,.04),ch*.8);p*=1.-.45*smoothstep(.45,.75,P3(q,.33,3.).r)*exp(-r*.12);pg=.3;}
   else if(bi==3){/* Cogtown: setts of brass, copper and slate in fans */vec2 v=u/vec2(1.5,.75);v.x+=.5*mod(floor(v.y),2.);vec2 f=fract(v)-vec2(.5,0.);float h1=bh2(floor(v));/* scales */float d0=length(vec2(f.x*1.5,f.y*.75));if(d0>.75){vec2 w=v+vec2(.5,1.);h1=bh2(floor(vec2(v.x+(f.x>0.?.5:-.5)+.0,v.y+1.))+.3);}
    vec2 s=cel(vec2(u.x+.22*mod(floor(u.y/.38),2.),u.y),vec2(.46,.38));p=mix(vec3(.20,.150,.120),vec3(.32,.255,.205),s.y)*(.90+.18*h1);p=mix(p,vec3(.135,.17,.185),step(s.y,.13));p=mix(p,brass*.62,step(.955,s.y));p*=(.80+.35*f1);p*=1.-.55*smoothstep(.05+fw,.0,s.x-.004)*nm;float mr=ln(abs(r-13.5),.55,fw)+ln(abs(r-14.6),.09,fw)+ln(abs(r-12.4),.09,fw);p=mix(p,brass*.8,min(1.,mr)*.8);pg=.22;}
   else if(bi<10){/* the ground under the plates, where something is dug: ragged, the plates torn open round it */e+=1.5*(P3(q,.45,2.).r-.5)+1.2*(f1-.5);k=smoothstep(-.05,.10,e);vec3 a0,a1;float gq=.05;
    if(bi==4){a0=vec3(.17,.060,.028);a1=vec3(.36,.135,.060);}else if(bi==5){a0=vec3(.055,.17,.135);a1=vec3(.42,.21,.095);}else if(bi==6){a0=vec3(.016,.017,.021);a1=vec3(.055,.057,.067);gq=.5;}else if(bi==7){a0=vec3(.46,.355,.205);a1=vec3(.66,.55,.36);}else if(bi==8){a0=vec3(.020,.016,.014);a1=vec3(.12,.085,.055);gq=1.2;}else{a0=vec3(.24,.215,.31);a1=vec3(.60,.56,.68);gq=.8;}
    float v=clamp(.55*md+.55*(c1.b-.25)+.25*(f1-.5),0.,1.);p=mix(a0,a1,smoothstep(.2,.75,v))*(.72+.5*c2.b);p*=1.-.45*smoothstep(.05,.0,c1.g)*nm;p*=1.-.30*smoothstep(.06,.0,c2.g)*nm;
    if(bi==7){float w=sin(dot(q,t1)*2.1+4.*md+dot(q,t2)*.5);p=mix(a0,a1,.5+.35*w*nm+.3*(f1-.5));}
    if(bi==8){float w=smoothstep(.46,.50,P3(q,.30,3.).r+.08*(f1-.5));p=mix(p,vec3(.012,.010,.013),w);gq=mix(.1,2.2,w);}if(bi==9){em+=vec3(.55,.42,.9)*smoothstep(.72,.9,c2.b)*smoothstep(.02,.10,c2.g)*.10*nm;}
    pg=gq;an1=0.;p*=1.-.55*smoothstep(1.3,.0,e);/* a bright torn edge */c=mix(c,c*1.55+.03,smoothstep(.22,.0,abs(e+.14))*nm*step(e,.02));}
   else if(bi==10){/* vents: a grating, a glow under it */float w=.5;vec2 f=mod(u,w)-w*.5;float b=max(abs(f.x),abs(f.y)*.0);float bar=smoothstep(fw,-fw,abs(f.x)-.15);vec2 a=cel(u,vec2(3.,3.));p=mix(vec3(.02),vec3(.20,.195,.19)*(.8+.4*f1),mix(.62,bar,nm));p=mix(p,vec3(.25,.22,.19)*(.8+.4*f1),ln(a.x,.20,fw));em+=vec3(1.,.30,.05)*(1.-bar)*nm*(1.-ln(a.x,.20,fw))*(.10+.12*sin(uMe.x*1.1+a.y*30.))*step(.55,a.y);p=mix(p,vec3(.42,.17,.05),smoothstep(.5,.8,md)*.4);pg=.3;}
   else if(bi==11){/* the scrap yard: trodden dirt, oil, little bits */k=smoothstep(-.1,.3,e+1.4*(f1-.5));p=mix(vec3(.10,.072,.050),vec3(.21,.155,.105),md)*(.7+.5*c2.b);vec4 s=P3(q,2.2,6.);p=mix(p,mix(vec3(.36,.34,.32),brass*.8,step(.5,fract(s.b*9.))),smoothstep(.02,-.03,s.a-.36)*step(.42,s.b)*nr);float ow=smoothstep(.62,.68,P3(q,.22,3.).r);p=mix(p,vec3(.018,.015,.018),ow);pg=mix(.05,1.8,ow);an1=0.;}
   else{/* the old factory: broken tiles, dust, soot */vec2 a=cel(u,vec2(1.2,1.2));float ck=mod(floor(u.x/1.2)+floor(u.y/1.2),2.);p=mix(vec3(.105,.105,.115),vec3(.23,.215,.19),ck*.8)*(.72+.4*a.y);p*=1.-.5*ln(a.x,.018,fw)*nm;p=mix(p,vec3(.045,.042,.045),smoothstep(.035,.0,c1.g)*nm);p=mix(p,vec3(.17,.14,.11),smoothstep(.42,.72,md)*.6);p=mix(p,vec3(.06,.055,.06),smoothstep(.72,.9,a.y)*.8);pg=.08;an1=0.;}
   c=mix(c,p,k);gl=mix(gl,pg,k);an0=mix(an0,an1,k);me=mix(me,.4,k);em*=k;}
  /* roads: chequer plate between two rails of brass */
  {float inn=(kd>=20&&kd!=40)?smoothstep(-.5,.3,in0):0.;float k=smoothstep(.30,.55,T.g)*(1.-inn);if(k>.01){vec2 v=g/.36;vec2 i2=floor(v),f=fract(v)-.5;if(mod(i2.x+i2.y,2.)>.5)f=f.yx;float d0=length(vec2(f.x*.42,max(0.,abs(f.y)-.16)))-.055;vec3 p=mix(vec3(.23,.235,.235),vec3(.31,.305,.29),pl.y)*(.82+.32*md);p=mix(p,p*1.55,smoothstep(fw*2.8,-fw*2.8,d0)*nr);vec2 a=cel(g,vec2(3.2,3.2));p*=1.-.5*ln(a.x,.025,fw)*nf;p=mix(brass*.85,p,smoothstep(.72,.86,T.g));c=mix(c,p,k);gl=mix(gl,.35,k);an0=mix(an0,.3,k);}}
  /* canyon walls: beams and pipes let into the rock; oil in the hollows */
  if(T.b>.02){float w=smoothstep(.06,.30,slope);vec3 a0=mix(vec3(.12,.075,.05),vec3(.27,.165,.10),fract(T.r*.42+.2*md));a0*=.65+.5*c2.b;a0*=1.-.5*smoothstep(.06,.0,abs(fract(T.r*.42)-.5)-.44)*nm;if(T.b>.5){c=mix(c,a0,max(w,.0)*smoothstep(.5,.6,T.b));c*=1.-.72*smoothstep(-2.,-9.,T.r);gl*=1.-w*.8;}
   else{float o0=smoothstep(-1.45,-1.62,T.r)*step(.06,T.b);vec3 oc=vec3(.012,.010,.013);c=mix(c,c*.35,smoothstep(-.9,-1.6,T.r));c=mix(c,oc,o0);gl=mix(gl,2.4,o0);an0*=1.-o0;/* rainbows on it */float fr=1.-max(dot(V,n),0.);float s=P3(q+vec3(uMe.x*.02),.22,3.).r*3.+fr*2.;em+=o0*(.5+.5*cos(6.28318*(s+vec3(0.,.33,.67))))*.028*smoothstep(.35,.65,md);tn=normalize(mix(tn,n,o0));}}
  /* small bumps */{float k=nm*.05*(1.-.5*smoothstep(.3,.6,T.g));tn=normalize(tn-(t1*(P3(q+t1*.06,1.9,3.).r-P3(q-t1*.06,1.9,3.).r)+t2*(P3(q+t2*.06,1.9,3.).r-P3(q-t2*.06,1.9,3.).r))*k*6.);}
  /* light */
  float sh=planetShadow(vW,n),d=max(dot(tn,L),0.)*sh,hd=smoothstep(-.22,.28,dot(n,L)),hm=mix(.44,1.,hd);/* starlight: a little blue, never black */vec3 l=vec3(.43,.445,.47)*mix(vec3(.90,1.,1.22),vec3(1.),hd)*hm*(.62+.38*dot(tn,n))+vec3(1.0,.955,.87)*.98*d;
  if(uLmN>0)c+=c/max(l,vec3(.05))*lampL(vW,tn)*.55;vec3 cs=c;c*=l;
  /* metal: the sky in it, and the bright fan that turns as you walk (brushed along dirv) */
  {vec3 Hv=normalize(L+V);vec3 bt=normalize(tn+(vec3(P3(q,1.3,1.).r,P3(q,1.3,8.).r,P3(q,1.3,15.).r)-.5)*.22*nm);float hn=max(dot(bt,Hv),0.),th0=dot(normalize(dirv-bt*dot(dirv,bt)+1e-5),Hv);float aS=pow(max(0.,1.-th0*th0),40.)*pow(hn,6.)*an0,iS=pow(hn,70.);float fr=pow(1.-max(dot(bt,V),0.),4.);vec3 rf=reflect(-V,bt);float up=clamp(dot(rf,n),0.,1.);vec3 sk=mix(uHzC,uHzC*vec3(.62,.78,1.05),up)*hm;
   vec3 tint=mix(vec3(1.),cs*2.4,me);c+=(tint*(vec3(1.,.94,.82)*(aS*.85+iS*.9)*d+sk*(.10+.30*fr))+0.)*gl*.8;}
  c*=.80;c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.18);if(uMe.w>0.){/* the wave when it wakes a little more */float s=acos(clamp(n.y,-1.,1.))*uR-uMe.w;em+=vec3(1.,.62,.22)*(exp(-s*s*.02)*.8+exp(-max(0.,-s)*.05)*step(s,0.)*.25)*(.4+.6*smoothstep(.05,.0,abs(pl.x-.03)));}
  c+=em;gl_FragColor=vec4(c,1.);}`});
  mecNums(MEC_GM.uniforms);return MEC_GM;}
function mecNums(U){const I=mecIdx();if(!I.done)for(const _ of I.fill());U.uMi={value:I.tex};U.uMd={value:I.dt};U.uMe=U.uMe||{value:new THREE.Vector4()};}
function mecUpload(U,main){U.uHt.value=mecField(main?352:112).texture();U.uN3.value=mineN3();U.uHN.value=0;U.uTN.value=0;mecNums(U);if(!main)U.uMe={value:new THREE.Vector4(0,mecPhase()/10,0,0)};}
/* ================= being there ================= */
function mecG(){if(!MEC.g){MEC.g=new THREE.Group();MEC.g.name='mecharis';MEC.g.visible=false;scene.add(MEC.g);}return MEC.g;}
/* what the other files hang on: MEC_TK functions (dt, t) every frame there, MEC_IN when you arrive, MEC_OUT when you leave, MEC_LD generators run during the flight (after the ground) */
var MEC_TK=[],MEC_IN=[],MEC_OUT=[],MEC_LD=[],MEC_LP=[];
function mecSafe(f,...a){try{return f(...a);}catch(e){if(!f._er){f._er=1;console.error('mecharis',e);}}}
function mecEnter(on){mecG().visible=on;if(on){planet.material=mecGround();mecUpload(planetMat.uniforms,true);if(!LND.on)mecWork();/* else the landing finishes it (13p) */MEC.ph=mecPhase();for(const f of MEC_IN)mecSafe(f);}else{if(planet.material===MEC_GM)planet.material=planetMat;MEC.near.n=-1;for(const f of MEC_OUT)mecSafe(f);}}
function mecTick(dt){const on=!!(state&&state.mecV);if(on!==MEC.on||on&&MEC.st!==state){MEC.on=on;MEC.st=on?state:null;mecEnter(on);}
  if(!on){if(typeof flight!=='undefined'&&flight&&flight.dest==='mecharis')mecWork(7);return;}
  const t=performance.now()/1000;MEC.t=t;MEC.night=bolNight();MEC.ph=mecPhase();if(BK_MAT){const U=BK_MAT.userData.U;U.uBT.value=t%5000;U.uNt.value=MEC.night;}const U=planetMat.uniforms;if(U.uMe)U.uMe.value.set(t%5000,MEC.ph/10,MEC.night,0);
  if(!MEC.done)return;mecCull();for(const f of MEC_TK)mecSafe(f,dt,t);}
/* everything heavy, a few milliseconds a frame while you fly there (ms left out: all of it now) */
function mecWork(ms){if(MEC.done)return;const J=MEC.job||(MEC.job=(function*(){mecDiscs();yield;yield*mecField().fill();mecField().texture();yield;yield*mecIdx().fill();mineN3();yield;bkAtlas();yield;for(const f of MEC_LD)yield*f();})());const t=performance.now();while(ms==null||performance.now()-t<ms)if(stepR(MEC_R,J).done){MEC.done=true;if(ms!=null)gpuAsk(mecG());break;}}
/* what you could see from here: over the curve of the ball, and only near things in full (chunks: 13r1's mecMake) */
function mecCull(){const c=camera.position,cl=c.length(),q=SET.gfx,k=q==='low'?.62:q==='medium'?1:1.35,ha=Math.acos(Math.min(1,MEC_R/Math.max(MEC_R+.01,cl))),hi=cl>MEC_R+60;
  for(const C of MEC.CH){const d=c.distanceTo(C.c)-C.r,top=C.top||24,vis=c.angleTo(C.c)<ha+Math.acos(MEC_R/(MEC_R+top))+C.r/MEC_R+.05&&(!C.see||d<C.see*k),near=vis&&d<(C.nr||34)*k&&!hi;if(C.ma)C.ma.visible=near||vis&&!C.ml;if(C.ml)C.ml.visible=vis&&!near;if(C.mi)C.mi.visible=vis&&d<(C.ni||15)*k;if(C.mg)C.mg.visible=near;if(C.ms)C.ms.visible=vis&&d<70;C.near=near;C.vis=vis;}}
/* ---- walking about in it ---- floors, stairs and walls are the solid boxes the kit noted down */
function mecHere(p){const N=MEC.near;if(N.p.distanceToSquared(p)>9||N.n!==MEC.ST.length){N.p.copy(p);N.n=MEC.ST.length;N.L=atlNear(p,14,MEC.ST);}return N.L;}
{const g0=groundH;groundH=function(d){if(!MEC.on||!state.mecV)return g0(d);const n=d.lengthSq()>.999&&d.lengthSq()<1.001?d:_bq.clone().copy(d).normalize(),F=LF.get(MCFW.L);
  /* on the works the lot has its height already: adding the land's put your feet 1.5 m under the cobbles */if(F){const L=lotLocal(F,n);if(L){const ox=Math.abs(L.X)-F.w*T/2,oz=Math.abs(L.Z)-F.h*T/2;if(ox<4&&oz<4)return ox<=0&&oz<=0?g0(n):mecField().at(n);}}
  return g0(n)+mecField().at(n);};}
{const g0=fpGround;fpGround=function(d,y=Infinity,tol=.42){const h=g0(d,y,tol);if(!MEC.on||y>1e8)return h;return Math.max(h,bkFloor(d,y,mecHere(_bd.copy(d).multiplyScalar(R+Math.max(-25,Math.min(70,y)))),tol+.05));};}
{const c0=cavePen;cavePen=function(d,y){if(!MEC.on||y==null||y<-1e8)return c0(d,y);_bd.copy(d).multiplyScalar((R+y)/d.length());return bkPen(d,y,mecHere(_bd));};}
function mecRay(o,dir,len){return bkRay(o,dir,len,mecHere(o));}
/* lamps near the camera, for the pool of lights (13e): the kit's K.lamp notes them in their chunk; {in:1} burns by day too, off:1 is out */
function mecLamps(cp,list){for(const C of MEC.CH)for(const p of C.lamps){const k=p.in?1:MEC.night;if(k<.03||p.off)continue;const d=p.distanceTo(cp);if(d>(p.in?20:44))continue;const o=p._L||(p._L={w:p,d:0,L:[p.c||0xffb878,p.k||3.4,p.r||12,0],k:'mec'+(MEC.lk=(MEC.lk||0)+1)});o.d=d*(p.pr||1);o.L[1]=(p.k||3.4)*k;list.push(o);}for(const f of MEC_LP)mecSafe(f,cp,list);}
