/* ---------- Atlantis, the explorer's planet (13m9a): what everything of it stands on ----------
   All names start with ATX / atx. The files: 13m9a this · 13m9b the camp and Commodore Blubb · 13m9c chart, journal, pictures · 13m9d, 13m9e the city's 17 machines · 13m9f treasure and Pico the dolphin ·
   13m9h the gate and the star whale · 13m9g the pilot fish (help when stuck) · 13m9j Granny Moss, the turtle · 13m9k currents and storms · 13m9l the submarine (13m9m him in it, 13m9n sailing, 13m9o your companion, 13m9p how you get her, 13m9q the big animals that come and her sounds) · 13m9i career, contracts, shop, quests (PW.def).
   Saved in PW.S('atlantis') = atxS(): m {machine id: when it was solved}, seed, map (squares he has been in), seen {place id: 1}, note {animal: bits}, pic {animal: stars}, rel [relics], gate ... Nothing of it is in the world's own save.
   A machine (atxM(id, {...})): n name of its quarter, q [u, v, r] the part of the city that lights up when it runs, at [u, v, yaw, w, d, y] where it stands (its own metres: x, y up, z in front), hint what the Commodore says,
     st(K, m) what stands still (drawn into the city's own meshes, solid with K.cb / K.cc), mk(m) makes what moves, tk(m, dt, t) every frame while you're within 60 m, sp: what can be used [{p point, r reach, t name, s what the click does, f()}].
     m.o(geo, x, y, z, yaw) puts a moving thing there; m.wp(x, y, z) a place of it in the world; atxSolve(m) when it's done.
   Lit quarters: uQl in atlMat (13m2) = middle and radius; the light runs out from the machine (atxLitTick). Each also gets a pillar of light, an air spring, fish of its own, and its note in the city's song. */
var ATX={M:{},L:[],G:null,on:false,sp:[],t:0,q:null,lit:0,made:false,F:[],tick:[],near:[],start:[]};
const _axA=new THREE.Vector3(),_axB=new THREE.Vector3(),_axC=new THREE.Vector3(),_axD=new THREE.Vector3(),_axM=new THREE.Matrix4(),_axQ=new THREE.Quaternion(),axY=new THREE.Vector3(0,1,0),axSS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const atxP=(f,...a)=>typeof PW!=='undefined'&&typeof PW[f]==='function'?PW[f](...a):undefined;
function atxS(){let S;if(typeof PW!=='undefined'&&PW.S)S=PW.S('atlantis');else S=profile.atx=profile.atx||{};if(!S.m){S.m={};S.seed=1+Math.floor(Math.random()*9e5);S.seen={};S.note={};S.pic={};S.rel=[];}return S;}
const atxSave=()=>{if(typeof PW!=='undefined'&&PW.save)PW.save();else saveProfile();};
const atxHas=id=>!!atxS().m[id],atxN=()=>{const m=atxS().m;let n=0;for(const M of ATX.L)if(m[M.id])n++;return n;};
/* a sound at a place, never an error */
function atxSnd(n,o={},p,far=40){let k=1;if(p){k=hearK(p,far);if(k<.02)return;}try{sample(n,{...o,g:(o.g??.5)*k});}catch(e){}}
function atxNote(i,m,o={},p,far=50){let v=o.v??1;if(p)v*=hearK(p,far);if(v<.02||!actx)return;try{mNote(i,m,{t:actx.currentTime+(o.at||0),d:o.d||1.2,v});}catch(e){}}
function atxMe(out=_axD){return out.copy(fp.p).multiplyScalar(R+fp.y+.8);}
/* ---- shapes that move: the city's own stone, bronze and crystal ---- */
var ATX_GEO={};
function atxGeo(k,f,seed=5){let g=ATX_GEO[k];if(!g){const K=atlParts(atlFlatKit(seed));f(K);g=ATX_GEO[k]=K.B.geo();}return g;}
function atxMesh(g,sh=1){const m=new THREE.Mesh(g,atlMat());m.raycast=()=>{};m.castShadow=!!sh;m.receiveShadow=true;m.userData.lsw=1e9;return m;}
/* a point and a turn in a frame (o up, x, z) at radius r0, laid round the ball like the kit does */
function atxPt(F,r0,x,y,z,out=new THREE.Vector3()){const r=Math.hypot(x,z);if(r<1e-6)return out.copy(F.o).multiplyScalar(r0+y);const a=r/r0,s=Math.sin(a)/r;return out.copy(F.o).multiplyScalar(Math.cos(a)).addScaledVector(F.x,x*s).addScaledVector(F.z,z*s).multiplyScalar(r0+y);}
function atxStand(o,F,r0,x,y,z,yaw=0){atxPt(F,r0,x,y,z,o.position);const u=_axA.copy(o.position).normalize(),f=_axB.copy(F.z).addScaledVector(u,-F.z.dot(u)).normalize();if(yaw)f.applyAxisAngle(u,yaw);_axC.crossVectors(u,f);o.quaternion.setFromRotationMatrix(_axM.makeBasis(_axC,u,f));return o;}
/* ---- machines ---- */
function atxM(id,D){const[u,v,yaw,w,d,y]=D.at,m={id,sp:[],...D,F:atlFrame(u,v,yaw),g:null,B:null};const B=atlPut(u,v,yaw,w||0,d||0,K=>{if(D.st)D.st(atlParts(K),m);},{b:3,seed:900+ATX.L.length*7,...(y!=null?{y}:{})});if(!w){B.y=y??atlRaw(...atlDir(u,v).toArray())[0];}m.B=B;m.r0=ATL_R-B.y;m.wp=(x,y,z,o)=>atxPt(m.F,m.r0,x,y,z,o);m.c=m.wp(0,1,0);
  m.o=(g,x,y,z,yaw=0,sh=1)=>{const o=g.isObject3D?g:atxMesh(g,sh);atxStand(o,m.F,m.r0,x,y,z,yaw);m.g.add(o);return o;};
  m.lamp=(x,y,z,s=1)=>{const G=new THREE.Group(),a=atxMesh(atxGeo('lampOn',K=>{for(let i=0;i<5;i++){K.tone(.05+.1*i);K.crystal(Math.cos(i*1.6)*.07*(i>0),0,Math.sin(i*1.6)*.07*(i>0),.075,i?.30:.46,K.pm(.35),K.pm(.35));}}),0),b=atxMesh(atxGeo('lampOff',K=>{for(let i=0;i<5;i++){K.rt(.1,.4);K.crystal(Math.cos(i*1.6)*.07*(i>0),0,Math.sin(i*1.6)*.07*(i>0),.075,i?.30:.46,K.pm(.35),K.pm(.35),AM.dark);}}),0);G.add(a,b);G.scale.setScalar(s);m.o(G,x,y,z);a.visible=false;return{o:G,s,on:0,set(k){this.on=k;a.visible=!!k;b.visible=!k;},puls(k){G.scale.setScalar(s*k);}};};
  m.rnd=n=>{const q=atlRng(atxS().seed+ATX.L.indexOf(m)*131+(n||0));q();return q;};m.can=()=>!atxHas(id);
  ATX.M[id]=m;ATX.L.push(m);return m;}
/* the light of a quarter: 17 times middle + radius */
var ATX_K={value:1},ATX_Q={value:Array.from({length:17},()=>new THREE.Vector4(0,0,0,0))};
function atxSolve(m,quiet){const S=atxS();if(S.m[m.id])return;S.m[m.id]=Date.now();m.dawn=ATX.t;const n=atxN(),L=ATX.L.length;atxSave();m.can1=0;
  const p=m.c;atxSnd('cinematic-slam-massive',{g:.35,rate:.8});atxSnd('bass-rumble-short',{g:.7,rate:.6});atxSnd('lum-gurgle',{g:.7,rate:.7});[0,4,7,12,16,19].forEach((k,i)=>atxNote('hrp',55+k,{at:.25+i*.13,v:.9}));[12,16,19,24].forEach((k,i)=>atxNote('glk',60+k,{at:1+i*.16,v:.6}));atxNote('cho',60,{at:.5,d:3.5,v:.7});atxNote('cho',67,{at:.5,d:3.5,v:.7});setTimeout(()=>atxSnd('atl-whale-song',{g:.3,rate:.8}),1800);
  VIT.shake=Math.max(VIT.shake||0,.5);for(let i=0;i<5;i++)atlBubble(m.wp((i-2)*.8,.4,(i%2)*.8),9,.8);
  const pay=250+120*n;state.credits=(state.credits||0)+pay;try{commit();}catch(e){}
  setTimeout(()=>{atxP('card',{t:m.n,n:n===L?'The whole city sings':`${n} of ${L} machines run`,gets:['₵'+fmt(pay),...(m.gets||[])]});atxP('pts','atlantis',90+n*6,p);atxP('count','atlantis','machine');xpGain(120);},1500);
  atxLight(m,1);if(m.done)m.done();for(const f of ATX.start)f(m);ACH_BY.atxall&&n===L&&achieve('atxall');}
/* what a solved one has round it: brighter lamps, an air spring, fish */
function atxLight(m,now){if(m.isLit)return;m.isLit=true;m.r=now?0:1;for(const g of ATL.glow)if(!g.lq&&g.hue<1.5&&g.p.distanceTo(m.qc)<m.q[2]){g.lq=1;g.s*=1.5;g.L=null;}
  const w=m.well||[2.6,-2.2],F0=m.F,p=m.wp(w[0],0,w[1]),d=p.clone().normalize(),D=atlDepth(d);const W0=SEAC.wells[0];if(W0&&D>4&&m.well!==0){const F=seaFrame(d,1),h=ATL_R-D,o=new THREE.Group(),b=new THREE.Mesh(W0.o.children[0].geometry,atlMat()),k=new THREE.Mesh(W0.k.geometry,SEAC.colM);o.matrixAutoUpdate=false;o.matrix.copy(seaMat4(F,h));b.castShadow=b.receiveShadow=true;b.userData.lsw=1e9;k.renderOrder=3;k.userData.noShadow=1;k.frustumCulled=false;o.add(b,k);for(const q of[b,k])q.raycast=()=>{};o.visible=false;SEAC.W.add(o);
    const K=atlBuild(...atlUV(d),0,D,7300+ATX.L.indexOf(m),{frame:F,buf:atlBuf()});K.cc(1.02,-.3,.56);const X={d,h,D,top:Math.min(9.5,D-.35),F,o,k,p:d.clone().multiplyScalar(h+.8),L:[0xffe2a0,3.8,9,0],atx:m.id};SEAC.wells.push(X);m.W=X;}
  if(FSH.ready&&m.fish)try{const[k,n]=m.fish;fshSchool(k,n,atlDir(m.q[0],m.q[1]),{r:Math.min(16,m.q[2]*.5),h0:1.5,h1:6,sol:1});}catch(e){console.error(e);}}
/* ---- pillars of light over the lit quarters, up through the water ---- */
function atxBeams(){const g=new THREE.CylinderGeometry(1,.55,1,22,1,true).translate(0,.5,0),n=ATX.L.length,m=new THREE.InstancedMesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uT:{value:0},uK:{value:1}},vertexShader:'varying vec3 vN,vV;varying float vY,vI;void main(){vY=position.y;vI=float(gl_InstanceID);vec4 v=viewMatrix*instanceMatrix*vec4(position,1.);vN=mat3(viewMatrix)*mat3(instanceMatrix)*(normal*vec3(1.,0.,1.));vV=-v.xyz;gl_Position=projectionMatrix*v;}',
    fragmentShader:'uniform float uT,uK;varying vec3 vN,vV;varying float vY,vI;void main(){float e=abs(dot(normalize(vN+1e-5),normalize(vV))),d=length(vV);float a=pow(e,2.2)*pow(clamp(1.-vY,0.,1.),1.3)*smoothstep(.0,.16,vY)*smoothstep(4.,26.,d)*(.8+.2*sin(uT*.8+vI*2.1-vY*9.));vec3 c=mix(vec3(1.,.80,.42),vec3(.35,1.,.88),fract(vI*.382));gl_FragColor=vec4(c*a*uK,1.);}'}),n);m.frustumCulled=false;m.raycast=()=>{};m.userData.noShadow=1;m.renderOrder=3;ATX.G.add(m);return m;}
function atxBeamSet(){const B=ATX.beam;if(!B)return;ATX.L.forEach((m,i)=>{const u=_axA.copy(m.qc).normalize(),k=m.isLit?Math.min(1,m.r*1.2):0;_axQ.setFromUnitVectors(axY,u);const s=k*(m.id==='gate'?2.6:1.5+.05*m.q[2]);B.setMatrixAt(i,_axM.compose(_axB.copy(u).multiplyScalar(m.qc.length()-1),_axQ,_axC.set(s||1e-4,(ATL_R-m.qc.length()+16)*k||1e-4,s||1e-4)));});B.instanceMatrix.needsUpdate=true;}
/* ---- the floating lamps: every lit quarter lets its paper-thin glass lanterns up again ---- one draw for all of them, bobbing in the shader; aQ = which quarter, where it starts, phase */
const ATX_LN=30;function*atxLanterns(){const g0=new THREE.IcosahedronGeometry(.23,1),g=new THREE.InstancedBufferGeometry(),n=ATX.L.length*ATX_LN,P=new Float32Array(n*3),Q=new Float32Array(n*3);g.setAttribute('position',g0.attributes.position);g.setAttribute('normal',new THREE.BufferAttribute(g0.attributes.position.array.map(x=>x/.23),3));let k=0;
  for(let i=0;i<ATX.L.length;i++){const m=ATX.L[i],q=atlRng(77+i*13),r=Math.min(34,m.q[2]);for(let j=0;j<ATX_LN;j++){let a,b=null;for(let t=0;t<7;t++){const u=m.q[0]+(q()*2-1)*r*.85,v=m.q[1]+(q()*2-1)*r*.85,d=atlDir(u,v);a=d.multiplyScalar(ATL_R-Math.min(ATL_R*.5,atlRaw(d.x,d.y,d.z)[0])+2.4+q()*q()*9);if(a.length()>ATL_R-2)continue;if(atlDist(a,atlNear(a,2),2)>.7){b=a;break;}}b=b||a;P.set([b.x,b.y,b.z],k*3);Q.set([i,Math.min(1,b.distanceTo(m.c)/(r*1.6)),q()*6.28],k*3);k++;}yield;}
  g.setAttribute('aP',new THREE.InstancedBufferAttribute(P,3));g.setAttribute('aQ',new THREE.InstancedBufferAttribute(Q,3));g.instanceCount=n;const o=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uT:{value:0},uR:{value:new Float32Array(17)},uB:{value:1}},vertexShader:'attribute vec3 aP,aQ;uniform float uT,uR[17];varying float vF,vH;varying vec3 vC;void main(){float r=uR[int(aQ.x+.5)],k=smoothstep(aQ.y*.75,aQ.y*.75+.22,r);vec3 u=normalize(aP),p=position;float y=dot(p,u);p+=u*y*.35;vec3 w=aP+u*(sin(uT*.5+aQ.z)*.35-(1.-k)*2.2)+cross(u,vec3(.3,.5,.8))*sin(uT*.23+aQ.z*2.)*.4;w+=p*k*(1.+.4*sin(aQ.z*7.));vec4 v=viewMatrix*vec4(w,1.);vF=pow(max(0.,dot(normalize(mat3(viewMatrix)*normal),normalize(-v.xyz))),1.5)*(.86+.14*sin(uT*2.3+aQ.z*3.));vH=y/.23;vC=mix(vec3(1.,.60,.20),fract(aQ.z*1.7)<.3?vec3(.25,1.,.80):vec3(1.,.42,.26),step(.55,fract(aQ.z*2.9)));gl_Position=k<.01?vec4(2.,2.,2.,1.):projectionMatrix*v;}',
    fragmentShader:'uniform float uB;varying float vF,vH;varying vec3 vC;void main(){vec3 c=vC*(.35+.95*vF)+vec3(1.,.8,.4)*pow(max(vF,0.),5.)*.5;gl_FragColor=vec4(c*uB*(vH<-.72||vH>.80?.25:1.),1.);}'}));o.frustumCulled=false;o.raycast=()=>{};o.userData.noShadow=1;ATX.G.add(o);ATX.lan=o;}
/* ---- making it: during the flight ---- */
function*atxBuild(){while(!SEAC.done)yield'wait';const G=ATX.G=new THREE.Group();ATL.g.add(G);
  for(const m of ATX.L){m.qc=atlDir(m.q[0],m.q[1]).multiplyScalar(ATL_R-Math.min(76,atlDepth(atlDir(m.q[0],m.q[1])))+2);m.g=new THREE.Group();G.add(m.g);try{m.mk&&m.mk(m);}catch(e){console.error('atx '+m.id,e);}m.g.visible=false;m.g.traverse(o=>{o.frustumCulled=o.frustumCulled&&!o.isInstancedMesh;});yield;}
  ATX.beam=atxBeams();yield;yield*atxLanterns();for(const f of ATX.F){const r=f(G);if(r&&r.next)yield*r;yield;}
  const S=atxS();for(const m of ATX.L)if(S.m[m.id]){atxLight(m);yield;}atxBeamSet();ATX.made=true;}
function atxWork(ms){if(ATX.made||ATX.dead)return;const J=ATX.job||(ATX.job=atxBuild()),t=performance.now();do{let r;try{r=J.next();}catch(e){console.error('atx',e);ATX.dead=true;return;}if(r.done||r.value==='wait')return;}while(ms==null||performance.now()-t<ms);}
{const w0=atlWork;atlWork=function(ms){w0(ms);if(ATL.done&&SEAC.done)atxWork(ms==null?60:ms);};}
/* ---- what's within reach ---- the nearest, the one you look at counts for more */
function atxNear(){if(!fp||!ATX.made||fp.inRocket||fp.dive||fp.hs||fp.sit||flight||VIT.down||GNT.held||ATL.ride||SEAC.on)return null;const me=atxMe(_axD),d=camera.getWorldDirection(_axC),c=camera.position;let b=null,bs=1e9;
  const see=q=>{if(q.on&&!q.on())return;const l=q.p.distanceTo(me),r=q.r||2.1;if(l>r+1)return;const v=_axA.copy(q.p).sub(c),k=v.lengthSq()>1e-6?v.normalize().dot(d):1;/* looked straight at: a metre further, or the coral at your side would get the click meant for a lever */if(l>r&&k<.985)return;const s=l*.35+(1-k)*(q.w??9)+(q.last?50:0);/* last: only when nothing else is there to use */if(s<bs){bs=s;b=q;}};
  for(const m of ATX.near)for(const q of m.sp)see(q);for(const q of ATX.sp)see(q);return b;}
{const r0=atlReach;atlReach=function(){const q=r0();if(!ATL.on||!ATX.made)return q;if(q&&q.k==='off')return q;if(ATX.rf!==ATX.fr){ATX.rf=ATX.fr;ATX.q=atxNear();}const a=ATX.q;if(a&&a.last&&q)return q;return a?{k:'atx',t:typeof a.t==='function'?a.t():a.t,s:typeof a.s==='function'?a.s():a.s,q:a}:q;};
 const u0=atlUse;atlUse=function(){const q=atlReach();if(q&&q.k==='atx'){ATX.rf=-1;q.q.f();return true;}return u0();};}
/* ---- the city's song ---- seventeen steps, one note a machine; you hear the ones that run and are near. All together it's a tune */
const ATX_SONG=[[62,'hrp'],[69,'hrp'],[74,'glk'],[72,'hrp'],[69,'flt'],[67,'hrp'],[69,'glk'],[65,'hrp'],[62,'flt'],[64,'hrp'],[67,'hrp'],[72,'glk'],[74,'hrp'],[77,'glk'],[76,'flt'],[72,'hrp'],[74,'glk']];
function atxSong(dt){if(!ATL.under||!actx||oxPause()||ATX.film)return;ATX.sb=(ATX.sb||0)-dt;if(ATX.sb>0)return;ATX.sb=.46;const i=ATX.si=((ATX.si||0)+1)%20,m=ATX.L[i];if(!m||!m.isLit)return;const v=.30*Math.pow(hearK(m.qc,m.q[2]+34),.8);if(v>.015){const[k,n]=ATX_SONG[i];atxNote(n,k,{v,d:.9});if(n==='glk')atxNote('hrp',k-24,{v:v*.8,d:1.6});}}
/* ---- every frame ---- */
function atxTick(dt){if(!ATL.on){if(ATX.on){ATX.on=false;for(const f of ATX.tick)if(f.off)f.off();}return;}if(!ATL.done)return;if(!ATX.made){atxWork(6);return;}ATX.on=true;ATX.fr=(ATX.fr||0)+1;const t=ATX.t=ATL.t,c=camera.position,N=ATX.near;N.length=0;
  let ch=false;for(let i=0;i<ATX.L.length;i++){const m=ATX.L[i],l=m.c.distanceTo(c)<(m.far||58);if(m.g.visible!==l)m.g.visible=l;if(l){N.push(m);if(m.tk)m.tk(m,dt,t);if(m.isLit&&ATL_MAT)m.lt=1;}
    if(m.isLit&&m.r<1){m.r=Math.min(1,m.r+dt/4.5);ch=true;}const q=ATX_Q.value[i];q.set(m.qc.x,m.qc.y,m.qc.z,m.isLit?m.q[2]*(1.15*m.r):0);}
  ATX_K.value=.5+.5*LIT.dayK;if(ch)atxBeamSet();const B=ATX.beam;B.material.uniforms.uT.value=t%600;B.material.uniforms.uK.value=(ATL.under?.30:.22)*(1-.72*LIT.dayK);B.visible=B.material.uniforms.uK.value>.02;
  if(ATX.lan){const u=ATX.lan.material.uniforms;u.uT.value=t%900;u.uB.value=ATL.under?1.35:1;for(let i=0;i<ATX.L.length;i++)u.uR.value[i]=ATX.L[i].isLit?ATX.L[i].r:0;}
  atxSong(dt);for(const f of ATX.tick)f(dt,t);}
{const h0=hpTick;hpTick=function(dt){h0(dt);if(profile&&state)atxTick(dt);};}
ACH.push({id:'atxall',name:'The city sings',desc:'Start all seventeen machines of Atlantis',icon:'🔱'});ACH_BY.atxall=ACH[ACH.length-1];
