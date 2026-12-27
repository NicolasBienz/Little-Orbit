/* ---------- the Forbidden Forest (13v1): the land, its fog and being there ----------
   A ball 176 m across under giant trees. Grandfather, the biggest, stands on the pole; everything has a place [a degrees round (0 = +z, 90 = +x), r metres from the pole].
   Files: 13v1 land, fog, being there · 13v2 trees and what grows · 13v3 the places, Grandfather · 13v4 who lives there · 13v5 lantern, noise, listening · 13v6 the rules of the eyes · 13v7 notes, ranks, shop, map · 13v8 Hazel, living there · 13v9 surprises. Plan: tools/worlds/forest/PLAN.md
   GLM holds what's running; GLM.st = the saved world (st.glmV). What the game keeps: glmS() = PW.S('forest').
     glmP(a,r) → direction   glmAt(a,r,yaw) a frame {o,x,z}, z looking at the pole (yaw turns it)   glmW(F,x,y,z) a world point   glmH(d) height of the ground   glmF(d) [height, path, clearing, wet]
     GLM_TK (dt,t) every frame there, GLM_IN on arriving, GLM_OUT on leaving, GLM_LD generators that build during the flight, GLM_USE what a right click does, GLM_LP lamps. */
var GLM_R=88,GLM_KEY='neon-orbit-forest-v1',GLM_POS=new THREE.Vector3(-420,-150,-430),GLM={on:false,st:null,g:null,job:null,done:false,CH:[],ST:[],prop:[],t:0,night:0,dusk:0,near:{p:new THREE.Vector3(1e9,0,0),L:[],n:-1},busy:null,fog:1,spots:{}};
var GLM_TK=[],GLM_IN=[],GLM_OUT=[],GLM_LD=[],GLM_LP=[],GLM_USE=[];
/* the places: [a, r, radius of the clearing, name] */
const GLM_PL={gran:[0,0,17,'Grandfather'],land:[0,58,11,'The landing'],camp:[24,47,9.5,'Hazel\'s stump'],well:[62,72,7,'The Crooked Well'],stones:[116,64,8,'The Whispering Stones'],toad:[-58,78,8,'Toadstool Row'],pond:[-116,72,12,'Frog Pond'],log:[172,74,8,'The Hollow Log'],bell:[22,122,7,'The Bell Tree'],house:[84,136,9,'The Wrong Way Up House'],umb:[146,130,7,'The Lost Umbrellas'],stair:[-152,130,8,'The Stairs to Nowhere'],fern:[-92,138,8,'The Fern Sea'],shoe:[-32,134,7,'The Shoe Tree'],mid:[0,258,8,'The Middle of Nowhere']};
const GLM_WAY=[['land','camp'],['land','gran'],['camp','gran'],['gran','well'],['gran','stones'],['gran','log'],['gran','pond'],['gran','toad'],['camp','bell'],['camp','well'],['land','toad'],['well','house'],['stones','umb'],['log','stair'],['pond','fern'],['toad','shoe'],['bell','house'],['house','umb'],['umb','stair'],['stair','fern'],['fern','shoe'],['shoe','bell'],['umb','mid'],['fern','mid']];
const glmS=()=>PW.S('forest'),glmV=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),glmDist=(a,b)=>a.angleTo(b)*GLM_R;
function glmP(a,r,out=glmV()){const t=r/GLM_R,p=a*Math.PI/180;return out.set(Math.sin(t)*Math.sin(p),Math.cos(t),Math.sin(t)*Math.cos(p));}
const _glA=glmV(),_glB=glmV(),_glC=glmV(),_glM=new THREE.Matrix4();
function glmFr(o,yaw=0){o=o.clone().normalize();const z=o.y>.99999?glmV(0,0,1):glmV(0,1,0).addScaledVector(o,-o.y).normalize(),x=glmV().crossVectors(o,z).normalize(),c=Math.cos(yaw),s=Math.sin(yaw);return{o,x:x.clone().multiplyScalar(c).addScaledVector(z,-s),z:z.clone().multiplyScalar(c).addScaledVector(x,s)};}
const glmAt=(a,r,yaw=0)=>glmFr(glmP(a,r),yaw);
function glmW(F,x,y,z,out=glmV()){const r=Math.hypot(x,z);if(r<1e-6)return out.copy(F.o).multiplyScalar(GLM_R+y);const a=r/GLM_R,s=Math.sin(a)/r;return out.copy(F.o).multiplyScalar(Math.cos(a)).addScaledVector(F.x,x*s).addScaledVector(F.z,z*s).multiplyScalar(GLM_R+y);}
/* ================= the shape of the land ================= */
var GLM_N=null,GLM_FL={},GLM_PD=null;
function glmSet(){if(GLM_PD)return GLM_PD;const P={};for(const k in GLM_PL)P[k]=glmP(GLM_PL[k][0],GLM_PL[k][1]);const W=GLM_WAY.map(([a,b],i)=>{const A=P[a],B=P[b],n=glmV().crossVectors(A,B).normalize();return{a:A,b:B,n,ab:A.dot(B),k:[a,b],s:i*3.7};});return GLM_PD={P,W};}
/* metres to the nearest path */
function glmWay(x,y,z,w=0){let m=99;for(const q of glmSet().W){const A=q.a,B=q.b,n=q.n,s=x*n.x+y*n.y+z*n.z;if(Math.abs(s)>.12)continue;const da=x*A.x+y*A.y+z*A.z,db=x*B.x+y*B.y+z*B.z;if(da<q.ab-.03||db<q.ab-.03)continue;let u=Math.acos(Math.min(1,da))*GLM_R;const L=Math.acos(q.ab)*GLM_R,e=Math.min(1,Math.min(u,L-u)/12);const d=Math.abs(Math.asin(s)*GLM_R+Math.max(0,e)*(2.6*Math.sin(u*.13+q.s)+w));const over=da<q.ab||db<q.ab?.3:0;if(d+over*4<m)m=d+over*4;}return m;}
function glmRaw(x,y,z){const N=GLM_N||(GLM_N=mineNoise(1313)),px=x*GLM_R,py=y*GLM_R,pz=z*GLM_R,S=glmSet();let cl=0,wet=0,fl=0;
  for(const k in S.P){const q=S.P[k],c=x*q.x+y*q.y+z*q.z;if(c<.94)continue;const d=Math.acos(Math.min(1,c))*GLM_R,R=GLM_PL[k][2],w=1.6*N(px*.12,py*.12,pz*.12);cl=Math.max(cl,1-mSS(R-1.5,R+2,d+w));fl=Math.max(fl,1-mSS(R,R+7,d));if(k==='pond')wet=1-mSS(6.2,8.2,d+.7*w);}
  const wy=glmWay(x,y,z,1.2*N(px*.06,py*.06+7,pz*.06)),path=1-mSS(1.0,2.2,wy+.35*N(px*.5,py*.5,pz*.5));
  let h=2.3*N(px*.028,py*.028,pz*.028)+.9*N(px*.075+9,py*.075,pz*.075)+.14*N(px*.4,py*.4,pz*.4);h=h*(1-fl)*(1-.35*(1-mSS(1.5,6,wy)))-.10*path*(1-cl);h-=wet*.55;return[h,path*(1-cl*.55),cl,wet];}
function glmField(n=256){return GLM_FL[n]||(GLM_FL[n]=cubeField4(n,glmRaw));}
function glmH(d){return glmField().at(Math.abs(d.lengthSq()-1)<.001?d:_glA.copy(d).normalize());}
function glmState(){let st=null;try{st=fixUp(STORE.get(GLM_KEY));}catch(e){}if(!st||!st.glmV){st=glmNew();try{STORE.set(GLM_KEY,st);}catch(e){}}return st;}
function glmNew(){return{v:2,glmV:1,size:GLM_R*2,theme:'earth',name:'Forbidden Forest',credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{},water:{v:6,lakes:[],rivers:[]},nature:1,loose:1,plantsV:99,landing:glmP(GLM_PL.land[0],GLM_PL.land[1]).toArray()};}
/* ================= the ground ================= moss, fallen leaves, trodden paths, a black pond */
var GLM_GM=null;
function glmGround(){if(GLM_GM)return GLM_GM;const src=planetMat.fragmentShader,head=src.slice(0,src.indexOf(' void main(){vec3 n=normalize(vP);float dk=0.;')).replace('#ifdef MINE_CAVE\nvarying vec3 vNo;varying float vDk;\n#endif','');
  GLM_GM=new THREE.ShaderMaterial({uniforms:planetMat.uniforms,vertexShader:`${WG}varying vec3 vP,vW;void main(){vec3 n=normalize(position);vP=position;float rr=uR+texture(uHt,n).r;vW=n*rr;gl_Position=projectionMatrix*modelViewMatrix*vec4(n*rr,1.);}`,
   fragmentShader:head+`
 float gH(vec3 n){return texture(uHt,n).r;}
 void main(){vec3 n=normalize(vP);vec4 T=texture(uHt,n);float fw=length(fwidth(vW));
  vec3 ax=abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),t1=normalize(cross(n,ax)),t2=cross(n,t1);float ee=.42/uR;vec3 n1=normalize(n+t1*ee),n2=normalize(n+t2*ee),n3=normalize(n-t1*ee),n4=normalize(n-t2*ee);
  vec3 tn=normalize(cross(n1*(uR+gH(n1))-n3*(uR+gH(n3)),n2*(uR+gH(n2))-n4*(uR+gH(n4))));if(dot(tn,n)<0.)tn=-tn;
  vec3 q=vW,L=normalize(uLight),V=normalize(cameraPosition-vW);LOD0=log2(max(fw,1e-5)*8.);float nm=1.-smoothstep(.10,.8,fw),nr=1.-smoothstep(.015,.10,fw);
  float big=P3(q,.05,0.).r,md=P3(q,.27,9.).r,f1=P3(q,.95,2.).r,fi=P3(q,5.,1.).r;vec4 c2=P3(q,1.05,3.),c3=P3(q,2.3,5.);float gl=.05,bp=.13;
  /* moss in cushions, dark earth between them */
  float mo=smoothstep(.36,.60,md*.55+f1*.45);vec3 ea=mix(vec3(.105,.072,.062),vec3(.165,.112,.080),f1)*(.72+.56*fi*nm+.28*(1.-nm));vec3 ms=mix(vec3(.060,.130,.085),vec3(.150,.235,.095),smoothstep(.3,.75,f1*.6+fi*.4));ms=mix(ms,vec3(.075,.150,.150),smoothstep(.45,.75,big));ms*=.78+.44*fi*nm+.22*(1.-nm);vec3 c=mix(ea,ms,mo);
  /* fallen leaves: plum, rust and mustard, each with its own edge */
  {float lf=smoothstep(.22,.05,c2.r)*nm;float dn=smoothstep(.42,.66,P3(q,.16,4.).r);vec3 lc=c2.b<.4?vec3(.36,.14,.10):c2.b<.7?vec3(.42,.27,.07):vec3(.24,.10,.20);c=mix(c,lc*(.7+.5*fi),lf*dn*.85);c=mix(c,vec3(.20,.11,.08),(1.-nm)*dn*.35);
   float l2=smoothstep(.16,.04,c3.r)*nr;c=mix(c,vec3(.34,.20,.08)*(.6+.6*c3.b),l2*.6*dn);}
  /* roots under the skin of the ground */
  {float r=abs(P3(q,.33,7.).r-.5);float rt=smoothstep(.030,.006,r)*(1.-T.g)*(1.-T.b);c=mix(c,vec3(.085,.058,.060)*(.8+.5*fi),rt*.8*nm);bp+=.10*rt;}
  /* the path: trodden pale, stones in it, darker at the rims */
  {float p=smoothstep(.30,.62,T.g+.30*(f1-.5));vec3 pc=mix(vec3(.250,.185,.140),vec3(.345,.265,.190),md)*(.74+.52*fi*nm+.26*(1.-nm));float st=smoothstep(.30,.24,c2.r)*step(.35,c2.b)*nm;pc=mix(pc,mix(vec3(.24,.23,.27),vec3(.36,.34,.37),c2.b),st*.85);pc*=1.-.45*smoothstep(.34,.30,abs(c2.r-.30)+.29)*nm;c=mix(c,pc,p);c*=1.-.40*smoothstep(.12,.40,T.g)*(1.-smoothstep(.40,.66,T.g));}
  /* clearings: short grass, trampled in the middle */
  {float k=T.b*(1.-T.a);vec3 g=mix(vec3(.120,.190,.090),vec3(.200,.270,.110),f1)*(.72+.56*fi*nm+.28*(1.-nm));g=mix(g,vec3(.215,.165,.120)*(.75+.5*fi),smoothstep(.40,.66,md*.5+f1*.5));c=mix(c,g,k*.8);}
  /* the pond: black, with a ring of mud */
  if(T.a>.002){float w=smoothstep(.45,.62,T.a+.08*(f1-.5));c=mix(c,vec3(.045,.034,.034)*(.7+.6*fi),smoothstep(.05,.4,T.a));c=mix(c,vec3(.010,.022,.028),w);gl=mix(gl,.42,w);bp*=1.-w;tn=normalize(mix(tn,n,w));}
  {float k=nm*bp;tn=normalize(tn-(t1*(P3(q+t1*.05,1.9,3.).r-P3(q-t1*.05,1.9,3.).r)+t2*(P3(q+t2*.05,1.9,3.).r-P3(q-t2*.05,1.9,3.).r))*k*6.);tn=normalize(tn-(t1*(P3(q+t1*.02,6.,3.).r-P3(q-t1*.02,6.,3.).r)+t2*(P3(q+t2*.02,6.,3.).r-P3(q-t2*.02,6.,3.).r))*nr*bp*3.);}
  float sh=planetShadow(vW,n),d=max(dot(tn,L),0.)*sh;vec3 l=uFoA*(.62+.38*dot(tn,n))+uFoS*d;
  if(uLmN>0)c+=c/max(l,vec3(.05))*lampL(vW,tn)*.62;c*=l;
  {vec3 Hv=normalize(L+V);float hn=max(dot(tn,Hv),0.),fr=pow(1.-max(dot(tn,V),0.),4.);c+=(uFoS*(pow(hn,60.)*.7+pow(hn,9.)*.10)*d+uFoA*1.6*fr*.5)*gl;}
  gl_FragColor=vec4(c,1.);}`.replace(' float gH',' uniform vec3 uFoA,uFoS;\n float gH')});
  const U=GLM_GM.uniforms;U.uFoA=U.uFoA||{value:new THREE.Color(.42,.50,.56)};U.uFoS=U.uFoS||{value:new THREE.Color(.42,.42,.36)};return GLM_GM;}
function glmUpload(U,main){U.uHt.value=glmField(main?256:112).texture();U.uN3.value=mineN3();U.uHN.value=0;U.uTN.value=0;if(!U.uFoA||!main){U.uFoA={value:new THREE.Color(.42,.50,.56)};U.uFoS={value:new THREE.Color(.42,.42,.36)};}}
/* ================= being there ================= */
function glmG(){if(!GLM.g){GLM.g=new THREE.Group();GLM.g.name='forest';GLM.g.visible=false;scene.add(GLM.g);}return GLM.g;}
function glmSafe(f,...a){try{return f(...a);}catch(e){if(!f._er){f._er=1;console.error('forest',e);}}}
function glmEnter(on){glmG().visible=on;document.body.classList.toggle('glm',on);if(on){glmUpload(planetMat.uniforms,true);planet.material=glmGround();if(!LND.on)glmWork();for(const f of GLM_IN)glmSafe(f);}else{if(planet.material===GLM_GM)planet.material=planetMat;GLM.near.n=-1;GLM.busy=null;farBlur.uniforms.uUw.value.w=0;for(const f of GLM_OUT)glmSafe(f);}}
/* nothing hunts, runs out or moves on while he reads, talks or watches */
const glmRuns=()=>!!fp&&!dlg&&!CIN.on&&!document.hidden&&!mousePanel();
function glmTick(dt){const on=!!(state&&state.glmV);if(on!==GLM.on||on&&GLM.st!==state){GLM.on=on;GLM.st=on?state:null;glmEnter(on);}
  if(!on){if(typeof flight!=='undefined'&&flight&&flight.dest==='forest')glmWork(7);return;}
  const t=performance.now()/1000;GLM.t=t;GLM.night=bolNight();if(BK_MAT){const U=BK_MAT.userData.U;U.uBT.value=t%5000;U.uNt.value=1;}
  if(!GLM.done)return;glmCull();for(const f of GLM_TK)glmSafe(f,dt,t);}
function glmWork(ms){if(GLM.done)return;const J=GLM.job||(GLM.job=(function*(){yield*glmField().fill();glmField().texture();yield;mineN3();yield;bkAtlas();yield;for(const f of GLM_LD)yield*f();})());const t=performance.now();while(ms==null||performance.now()-t<ms)if(J.next().done){GLM.done=true;if(ms!=null)gpuAsk(glmG());break;}}
/* the fog ends the view: nothing further than C.far metres is drawn */
function glmCull(){const c=camera.position,k=SET.gfx==='low'?.7:1,hi=c.length()>GLM_R+70;for(const C of GLM.CH){const d=c.distanceTo(C.c)-C.r,vis=d<(C.far||80)&&!hi,near=vis&&d<(C.nr||30)*k;if(C.ma)C.ma.visible=near||vis&&!C.ml;if(C.ml)C.ml.visible=vis&&!near;if(C.mi)C.mi.visible=vis&&d<(C.ni||14)*k;if(C.mg)C.mg.visible=near;if(C.ms)C.ms.visible=vis&&d<50;}
  for(const m of GLM.prop)m.visible=!m.userData.hid&&m.position.distanceTo(c)<(m.userData.far||46);}
function glmHere(p){const N=GLM.near;if(N.p.distanceToSquared(p)>9||N.n!==GLM.ST.length){N.p.copy(p);N.n=GLM.ST.length;N.L=atlNear(p,14,GLM.ST);}return N.L;}
{const g0=groundH;groundH=function(d){if(!GLM.on||!state.glmV)return g0(d);return g0(d)+glmH(d);};}
{const g0=fpGround;fpGround=function(d,y=Infinity,tol=.42){const h=g0(d,y,tol);if(!GLM.on||y>1e8)return h;return Math.max(h,bkFloor(d,y,glmHere(_bd.copy(d).multiplyScalar(R+Math.max(-25,Math.min(70,y)))),tol+.05));};}
{const c0=cavePen;cavePen=function(d,y){if(!GLM.on||y==null||y<-1e8)return c0(d,y);_bd.copy(d).multiplyScalar((R+y)/d.length());return bkPen(d,y,glmHere(_bd));};}
function glmRay(o,dir,len){return bkRay(o,dir,len,glmHere(o));}
function glmLamps(cp,list){for(const f of GLM_LP)f(cp,list);for(const C of GLM.CH)for(const p of C.lamps){const d=p.distanceTo(cp);if(d>34)continue;const o=p._L||(p._L={w:p,d:0,L:[p.c||0xffb45a,p.k||3.4,p.r||12,p.fl?1:0],k:'glm'+(GLM.lk=(GLM.lk||0)+1)});o.d=d;list.push(o);}}
/* ================= the light ================= the leaves let little through: a green dusk by day, blue dark at night. After lightTick; Little keeps his own least light (HERO) */
const _glD=new THREE.Color(),_glE=new THREE.Color(),glmMix=(o,a,b,k)=>o.setRGB(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k);
function glmLook(dt){if(!GLM.on||flight&&!LND.on||!state||!state.glmV)return;const alt=Math.max(0,camera.position.length()-GLM_R),in_=1-mSS(26,70,alt),k=GLM.dusk=LIT.dayK,F=farBlur.uniforms,U=planetMat.uniforms;
  if(U.uFoA){glmMix(U.uFoA.value,[.13,.18,.30],[.30,.38,.38],k);glmMix(U.uFoS.value,[0,0,0],[.52,.48,.32],k);}
  sun.intensity*=.42;glmMix(LIT.hemi.color,[.30,.42,.72],[.62,.80,.72],k);LIT.hemi.groundColor.setRGB(.09,.10,.12);LIT.hemi.intensity=.42+.36*k;amb.intensity*=.55;rim.intensity*=.4;
  LIT.exp+=(1.12-LIT.exp)*Math.min(1,dt*2);renderer.toneMappingExposure=LIT.exp*Math.max(.5,Math.min(1.6,(SET.bri||100)/100));HERO.value=.62/Math.max(.35,LIT.exp);
  /* fog: the same pass as Atlantis' water */const th=.0195*in_*GLM.fog;_glA.copy(camera.position).normalize();if(in_>.01){const up=_glB.copy(_glA).transformDirection(camera.matrixWorldInverse),L=_glC.copy(sunDir).transformDirection(camera.matrixWorldInverse);
    glmMix(F.uUwC.value,[.012,.020,.040],[.042,.072,.074],k);glmMix(F.uUwT.value,[.008,.013,.034],[.082,.118,.106],k);glmMix(F.uUwB.value,[.008,.014,.024],[.026,.044,.042],k);
    F.uUw.value.set(up.x,up.y,up.z,th);F.uSbV.value.w=0;F.uUwL.value.set(L.x,L.y,L.z,k*.62*Math.max(0,Math.min(1,_glA.dot(sunDir)*2+.2)));F.uUwS.value=GLM.t*.4%600;scene.background.copy(F.uUwC.value);starMat.opacity=0;}else F.uUw.value.w=0;
  F.uShaftK.value=0;clouds.visible=alt>70;}
{const l0=lightTick;lightTick=function(dt){l0(dt);safe(glmLook,dt);};const a0=atlLook;atlLook=function(){if(GLM.on&&!ATL.on&&!(flight&&!LND.on))return;return a0();};}
/* ================= what a right click does ================= near(point, reach, {t title, s what it does, go()}, weight) */
function glmReach(){if(!fp||!GLM.on||!GLM.done||flight||fp.inRocket||fp.hs||dlg||CIN.on||GLM.busy)return null;if(GLM.sit&&fp.sit)return GLM.sit.o||{t:'Seat',s:'Get up',go:glmStand};if(fp.sit)return null;const me=_glB.copy(fp.p).multiplyScalar(R+(fp.y||0)).clone();let b=null,bd=1e9;const near=(p,r,o,w=1)=>{const d=p.distanceTo(me);if(d<r&&d*w<bd){bd=d*w;b=o;}};for(const f of GLM_USE)glmSafe(f,near,me);return b;}
{const f0=fpInteract;fpInteract=function(how){if(GLM.on&&how!=='click'&&!mousePanel()){const q=glmReach();if(q&&q.go){q.go(q);return;}}return f0(how);};
 const u0=updateBpTip0;updateBpTip0=function(el){const q=GLM.on?glmReach():null;if(q){const v=typeof q.t==='function'?q.t():q.t;el.innerHTML=`<b>${esc(v)}</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>${esc(typeof q.s==='function'?q.s():q.s)}</span></div>`;el.classList.add('on');return;}return u0(el);};}
function glmSit(p,f,o){GLM.sit={o,back:fp.p.clone(),by:fp.y};fp.sit={key:'bol',f:f.clone(),hy:p.length()-R-.46,x:0,zo:0,bol:1};fp.p.copy(p).normalize();fp.f.copy(f).addScaledVector(fp.p,-f.dot(fp.p)).normalize();fp.y=fp.sit.hy;fp.vy=0;busIn('sfx',()=>sample('foley-fabric-slide',{g:.35,rate:.9}));}
function glmStand(){const q=GLM.sit;if(!q)return;GLM.sit=null;if(!fp)return;fp.sit=null;fp.p.copy(q.back);fp.y=q.by;fp.vy=0;fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();lastP.copy(fp.p);}
GLM_TK.push(()=>{if(GLM.sit&&(!fp||!fp.sit||flight))glmStand();});
/* a sound from a place: louder the nearer, from the side it comes from */
function glmHear(p,n,o={},far=34){if(!fp)return 0;const d=p.distanceTo(camera.position);if(d>far)return 0;const k=Math.pow(1-d/far,1.5);busIn(o.bus||'npc',()=>sample(n,{...o,g:(o.g||.4)*k}));return k;}
const glmSnd=(n,g=.4,rate=1,o={})=>{try{busIn('sfx',()=>sample(n,{g,rate:rate*(.96+.08*Math.random()),...o}));}catch(e){}};
/* where he is, and his ground */
const glmMe=(y=0,out=glmV())=>out.copy(fp.p).multiplyScalar(GLM_R+(fp.y||0)+y),glmOn=(d,y=0,out=glmV())=>{const u=out.copy(d).normalize();return u.multiplyScalar(GLM_R+glmH(u)+y);};
/* the place he's at (id), and the nearest one */
function glmPlace(d,more=6){const P=glmSet().P;let b=null,m=1e9;for(const k in P){const q=glmDist(P[k],d)-GLM_PL[k][2];if(q<m){m=q;b=k;}}return m<more?b:null;}
