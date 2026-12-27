/* ---------- Intergalactic Trading Facilities (13p2): the space port, its ground and being there ----------
   A ball 192 m across: plum tarmac round the pole, lilac dunes on the rest. Everything lies round the pole in rings: place = [a degrees round (0 = +z, 90 = +x), r metres from the middle].
   Files: 13p2 land, being there · 13p3 the kit and what stands there · 13p4 ships · 13p5 people · 13p6 goods, prices, news, the panel · 13p7 haggling, talk, swaps · 13p8 loading, customs · 13p9 auction, career, living there. Plan: tools/worlds/trading/PLAN.md
   TRP holds what's running; TRP.st = the saved world (st.trpV). What the game keeps: trpS() = PW.S('trading').
     trpP(a,r) → direction    trpAt(a,r,yaw) a frame {o,x,z} there, z looking at the middle (yaw turns it)    trpH(d) height of the ground
     trpT() = seconds played on this planet (S.t): every clock of the port runs on it, never the computer's, so neither changing that nor loading again moves a price.
     TRP_TK (dt, t) every frame there, TRP_IN on arriving, TRP_OUT on leaving, TRP_LD generators that build during the flight, TRP_USE: what a right click does (as MEC_USE, 13r2). */
var TRP_R=96,TRP_KEY='neon-orbit-trading-v1',TRP_POS=new THREE.Vector3(430,170,-360),TRP={on:false,st:null,g:null,job:null,done:false,CH:[],ST:[],anim:[],prop:[],t:0,night:0,near:{p:new THREE.Vector3(1e9,0,0),L:[],n:-1},busy:null};
var TRP_TK=[],TRP_IN=[],TRP_OUT=[],TRP_LD=[],TRP_LP=[],TRP_USE=[];
/* the berths: [a, r, colour of the ring]; pad 0 is yours */
const TRP_BR=56,TRP_BP=10,TRP_BE=[[38,0xf0a030],[78,0x35b0a6],[118,0xe2583e],[-118,0x7a62d8],[-78,0x5fae4a],[-38,0xe07aa8]],TRP_PAD=[180,50],TRP_INN=[147,50],TRP_CUS=[-147,50],TRP_TOW=[0,54],TRP_SHED=[163,33];
const trpS=()=>PW.S('trading'),trpT=()=>trpS().t||0;
function trpP(a,r,out=new THREE.Vector3()){const t=r/TRP_R,p=a*Math.PI/180;return out.set(Math.sin(t)*Math.sin(p),Math.cos(t),Math.sin(t)*Math.cos(p));}
const _trA=new THREE.Vector3(),_trB=new THREE.Vector3(),_trC=new THREE.Vector3(),_trM=new THREE.Matrix4();
/* +z towards the middle of the port; yaw turns it round the upright */
function trpFr(o,yaw=0){o=o.clone().normalize();const z=o.y>.99999?new THREE.Vector3(0,0,1):new THREE.Vector3(0,1,0).addScaledVector(o,-o.y).normalize(),x=new THREE.Vector3().crossVectors(o,z).normalize(),c=Math.cos(yaw),s=Math.sin(yaw);return{o,x:x.clone().multiplyScalar(c).addScaledVector(z,-s),z:z.clone().multiplyScalar(c).addScaledVector(x,s)};}
const trpAt=(a,r,yaw=0)=>trpFr(trpP(a,r),yaw);
/* a world point x, z metres from a frame, y up */
function trpW(F,x,y,z,out=new THREE.Vector3()){const r=Math.hypot(x,z);if(r<1e-6)return out.copy(F.o).multiplyScalar(TRP_R+y);const a=r/TRP_R,s=Math.sin(a)/r;return out.copy(F.o).multiplyScalar(Math.cos(a)).addScaledVector(F.x,x*s).addScaledVector(F.z,z*s).multiplyScalar(TRP_R+y);}
const trpPole=d=>Math.acos(Math.max(-1,Math.min(1,d.y/d.length())))*TRP_R;
/* ================= the shape of the land ================= */
var TRP_N=null,TRP_FL={},TRP_CR=null;
function trpRaw(x,y,z){const N=TRP_N||(TRP_N=mineNoise(2077)),px=x*TRP_R,py=y*TRP_R,pz=z*TRP_R,r=Math.acos(Math.max(-1,Math.min(1,y)))*TRP_R,e=mSS(77,92,r+3*N(px*.05,py*.05,pz*.05));if(e<=0)return[0,1,0,.5+.5*N(px*.05,py*.05,pz*.05)];
  /* dunes: long backs, one side steep */const w=N(px*.013,py*.013+5,pz*.013),q=Math.sin(px*.11+pz*.05+w*5+py*.07);let h=1.5*Math.pow(.5+.5*q,1.6)+1.7*N(px*.024+3,py*.024,pz*.024)+.18*N(px*.2,py*.2,pz*.2),pit=0;
  if(!TRP_CR){const R0=PW.rnd('trpcr');TRP_CR=[...Array(26)].map(()=>{const t=1.05+R0()*2,a=R0()*6.283;return[Math.sin(t)*Math.sin(a),Math.cos(t),Math.sin(t)*Math.cos(a),3+R0()*8];});}
  for(const c of TRP_CR){const k=x*c[0]+y*c[1]+z*c[2];if(k<.98)continue;const d=Math.acos(Math.min(1,k))*TRP_R/c[3];if(d>1.6)continue;const b=d<1?-(1-d*d)*c[3]*.30+.10*c[3]*d*d:c[3]*.10*(1-(d-1)/.6);h=h*mSS(.5,1.6,d)+b;pit=Math.max(pit,mSS(1.05,.6,d));}
  return[h*e,1-e,pit*e,.5+.5*N(px*.05,py*.05,pz*.05)];}
function trpField(n=256){return TRP_FL[n]||(TRP_FL[n]=cubeField4(n,trpRaw));}
function trpH(d){return trpField().at(Math.abs(d.lengthSq()-1)<.001?d:_trA.copy(d).normalize());}
function trpState(){let st=null;try{st=fixUp(STORE.get(TRP_KEY));}catch(e){}if(!st||!st.trpV){st=trpNew();try{STORE.set(TRP_KEY,st);}catch(e){}}return st;}
function trpNew(){return{v:2,trpV:1,size:TRP_R*2,theme:'earth',name:'Intergalactic Trading Facilities',credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{},water:{v:6,lakes:[],rivers:[]},nature:1,loose:1,plantsV:99,landing:trpP(...TRP_PAD).toArray()};}
/* ================= the ground ================= everything painted on it is worked out from the ring and the angle */
var TRP_GM=null;
function trpGround(){if(TRP_GM)return TRP_GM;const src=planetMat.fragmentShader,head=src.slice(0,src.indexOf(' void main(){vec3 n=normalize(vP);float dk=0.;')).replace('#ifdef MINE_CAVE\nvarying vec3 vNo;varying float vDk;\n#endif',''),f=v=>'('+v.toFixed(4)+')',c3=h=>{const c=new THREE.Color(h);return`vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)})`;};
  const pads=[...TRP_BE.map(([a,c])=>[a,TRP_BR,TRP_BP,c]),[...TRP_PAD,8,0xffd35a]].map(([a,r,q,c],i)=>`{vec3 o=vec3(${trpP(a,r).toArray().map(f).join()});float d=acos(clamp(dot(n,o),-1.,1.))*uR;if(d<pd){pd=d;pr=${f(q)};pc=${c3(c)};po=o;}}`).join('\n  ');
  TRP_GM=new THREE.ShaderMaterial({uniforms:planetMat.uniforms,vertexShader:`${WG}varying vec3 vP,vW;void main(){vec3 n=normalize(position);vP=position;float rr=uR+texture(uHt,n).r;vW=n*rr;gl_Position=projectionMatrix*modelViewMatrix*vec4(n*rr,1.);}`,
   fragmentShader:head+`
 uniform vec4 uMe;
 float bh2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float ln(float d,float w,float f){return smoothstep(w+f*.7,w-f*.7-.0005,d);}
 float gH(vec3 n){return texture(uHt,n).r;}
 vec2 cel(vec2 u,vec2 s){vec2 q=u/s,f=fract(q)*s,e=min(f,s-f);return vec2(min(e.x,e.y),bh2(floor(q)+.5));}
 void main(){vec3 n=normalize(vP);vec4 T=texture(uHt,n);float fw=length(fwidth(vW));
  vec3 ax=abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),t1=normalize(cross(n,ax)),t2=cross(n,t1);float ee=.42/uR;vec3 n1=normalize(n+t1*ee),n2=normalize(n+t2*ee),n3=normalize(n-t1*ee),n4=normalize(n-t2*ee);
  vec3 tn=normalize(cross(n1*(uR+gH(n1))-n3*(uR+gH(n3)),n2*(uR+gH(n2))-n4*(uR+gH(n4))));if(dot(tn,n)<0.)tn=-tn;
  vec3 q=vW,L=normalize(uLight),V=normalize(cameraPosition-vW);LOD0=log2(max(fw,1e-5)*8.);float nm=1.-smoothstep(.10,.8,fw),nr=1.-smoothstep(.015,.10,fw),nf=1.-smoothstep(.5,3.,fw);
  float big=P3(q,.05,0.).r,md=P3(q,.27,9.).r,f1=P3(q,.95,2.).r,fi=P3(q,5.,1.).r;vec4 c2=P3(q,1.05,3.);
  float r=acos(clamp(n.y,-1.,1.))*uR,th=atan(n.x,n.z),deg=th*57.29578,ar=sin(r/uR)*uR;/* metres round per radian */float gl=.05,bp=.05;
  /* the dunes: lilac sand with ripples, darker in the hollows, a sprinkle of grit */
  vec3 s0=mix(vec3(.38,.23,.42),vec3(.66,.46,.60),smoothstep(.25,.75,md*.6+f1*.4));float rp=sin(dot(q,normalize(vec3(.8,.15,.5)))*7.+md*9.+big*14.);s0*=1.+.10*rp*nm;s0=mix(s0,vec3(.86,.62,.62),smoothstep(.6,1.6,T.r)*.45);s0*=1.-.35*T.b;s0*=.86+.28*fi*nm;s0=mix(s0,vec3(.20,.11,.26),smoothstep(.045,.0,c2.g)*nm*.35);vec3 c=s0;
  if(T.g>.001){
   /* the tarmac: big poured fields with tarred joints, patches, tyre marks */
   vec2 u=vec2(n.x,n.z)/max(.2,n.y)*uR;vec2 pl=cel(u+vec2(.9,1.3)*md,vec2(9.,7.));vec3 p=mix(vec3(.125,.090,.150),vec3(.180,.130,.205),pl.y*.7+.3*md);p*=.80+.40*fi*nm+.20*(1.-nm);p*=1.+.35*smoothstep(.60,.9,c2.b)*nr;p=mix(p,vec3(.045,.03,.07),ln(pl.x,.05,fw)*nf*.8);
   {float cr=smoothstep(.02,.0,c2.g)*step(.55,md);p=mix(p,vec3(.05,.03,.08),cr*nm*.8);p=mix(p,p*.62,smoothstep(.60,.72,P3(q,.18,3.).r)*.6);}
   float wear=smoothstep(.30,.62,f1*.6+fi*.25+.22);vec3 yl=vec3(.90,.56,.07),cm=vec3(.80,.72,.55);float pt=0.;vec3 pc0=yl;
   /* rings: the road round the market, two lines and dashes; the outer one along the berths */
   {float d=abs(r-38.);p=mix(p,vec3(.150,.105,.20)*(.8+.4*fi),smoothstep(3.4,3.1,d)*.75);pt=max(pt,ln(abs(d-3.1),.09,fw));float ds=step(.5,fract(th*ar/2.6));pt=max(pt,ln(d,.10,fw)*ds);}
   {float d=abs(r-72.);float hz=step(.5,fract(th*ar/1.6+r*.45));pt=max(pt,ln(d,.55,fw)*hz);}
   /* spokes from the middle to the berths: arrows on them */
   {float a=abs(deg);float b=a<58.?38.:a<98.?78.:118.;float dx=(a-b)/57.29578*ar;if(r>33.&&r<46.){pt=max(pt,ln(abs(abs(dx)-2.3),.08,fw));vec2 v=vec2(dx,fract(r/3.2)*3.2-1.6);float ch=abs(v.y-.4+abs(v.x)*.9)-.18;pt=max(pt,smoothstep(fw,-fw,ch)*step(abs(v.x),.95));}
    float e=180.-a,ex=e/57.29578*ar;if(r>33.&&r<43.&&ex<2.6){pt=max(pt,ln(abs(ex-2.3),.08,fw));}}
   /* parking bays between the berths */
   {float a=mod(deg+18.,40.)-20.;if(abs(deg)<140.&&r>47.&&r<53.&&abs(a)<5.5){float x=a/57.29578*ar;pt=max(pt,ln(abs(fract(x/2.2)-.5)*2.2,.06,fw));pc0=mix(pc0,cm,step(47.,r));}}
   p=mix(p,pc0,pt*wear*.9);
   /* the market: setts in rings, cream and terracotta, with a scalloped edge */
   {float e=33.6+.35*abs(sin(th*36.))-r;float k=smoothstep(-fw,fw,e);if(k>0.){float rg=floor(r/.62),cn=max(6.,floor(6.2832*sin((rg+.5)*.62/uR)*uR/.92));vec2 v=vec2(th/6.2832*cn+.5*mod(rg,2.),r/.62);float h=bh2(floor(v)+vec2(3.,7.));vec2 fr=fract(v);float ex=min(min(fr.x,1.-fr.x)*.92,min(fr.y,1.-fr.y)*.62);
     vec3 m=mix(vec3(.42,.20,.15),vec3(.60,.33,.22),h);m=mix(m,vec3(.72,.60,.44),step(.86,h));float star=abs(mod(deg+15.,30.)-15.)/57.2958*ar;/* a pale path between every two stalls */m=mix(m,vec3(.66,.56,.44)*(.85+.3*h),smoothstep(1.5,1.35,star)*step(19.,r));
     m*=.82+.32*fi;m=mix(m,vec3(.15,.08,.14),ln(ex,.035,fw)*nm+.10*(1.-nm));m=mix(m,vec3(.80,.70,.50),ln(abs(e-.35),.14,fw));p=mix(p,m,k);bp=.06*k;}}
   /* the plaza round Gavel Hall: a sunburst of plum and cream */
   {float e=18.6-r,k=smoothstep(-fw,fw,e);if(k>0.){float w=floor(r/2.35),sg=(fract(th/6.28318*24.)-.5);float ck=step(.5,fract(th/6.28318*24.+.5*mod(w,2.)));vec3 m=mix(vec3(.22,.11,.30),vec3(.78,.69,.52),ck);vec2 g=vec2(abs(fract(th/6.28318*48.)-.5)/48.*6.28318*ar,abs(fract(r/2.35+.5)-.5)*2.35);
     m*=.86+.22*md+.10*fi;m=mix(m,vec3(.10,.05,.13),ln(min(abs(abs(sg)-.5)*6.28318/24.*ar,g.y),.035,fw)*nf);m=mix(m,vec3(.75,.44,.08),ln(abs(e-.5),.30,fw));p=mix(p,m,k);gl=mix(gl,.55,k);bp*=1.-k;}}
   /* the pads: a cream disc, a coloured ring, scorched where the engines are */
   {float pd=1e9,pr=1.;vec3 pc=vec3(1.),po=n;${pads}
    float e=pr-pd,k=smoothstep(-fw,fw,e);if(e>-1.6){p=mix(p,vec3(.07,.045,.10),smoothstep(-1.6,0.,e)*.8);vec3 X=normalize(cross(vec3(0.,1.,0.),po)),Z=cross(po,X);float a=atan(dot(n,X),dot(n,Z));vec2 w=vec2(dot(n,X),dot(n,Z))*uR;vec2 g=cel(w,vec2(2.4));vec3 m=mix(vec3(.36,.31,.36),vec3(.47,.42,.45),g.y)*(.82+.32*md);m=mix(m,vec3(.16,.12,.18),ln(g.x,.03,fw)*nf);
     m=mix(m,pc,smoothstep(fw,-fw,abs(e-1.2)-.55)*(.55+.45*wear));m=mix(m,vec3(.85,.80,.68),ln(abs(e-2.2),.10,fw)*wear);m=mix(m,vec3(.85,.80,.68),ln(abs(e-.35),.12,fw)*wear);/* ticks round it */m=mix(m,vec3(.85,.80,.68),step(abs(e-3.),.35)*step(abs(fract(a/6.2832*36.)-.5),.10)*wear);
     float so=smoothstep(.55,.12,pd/pr+.35*(f1-.5));m=mix(m,vec3(.055,.045,.065),so*.72);gl=mix(gl,.18,k);p=mix(p,m,k);}}
   /* spilt oil, puddles of coolant */{float o=smoothstep(.76,.79,P3(q,.31,6.).r+.05*f1)*step(34.,r);p=mix(p,vec3(.03,.025,.05),o*.85);gl=mix(gl,1.5,o);}
   float edge=smoothstep(.35,.65,T.g+.35*(f1-.5));c=mix(s0,p,edge);gl*=edge;}
  {float k=nm*(bp+.03);tn=normalize(tn-(t1*(P3(q+t1*.06,1.9,3.).r-P3(q-t1*.06,1.9,3.).r)+t2*(P3(q+t2*.06,1.9,3.).r-P3(q-t2*.06,1.9,3.).r))*k*6.);}
  float sh=planetShadow(vW,n),d=max(dot(tn,L),0.)*sh,hd=smoothstep(-.22,.28,dot(n,L)),hm=mix(.40,1.,hd);vec3 l=vec3(.46,.44,.50)*mix(vec3(.88,.94,1.25),vec3(1.),hd)*hm*(.62+.38*dot(tn,n))+vec3(1.05,.95,.84)*.98*d;
  if(uLmN>0)c+=c/max(l,vec3(.05))*lampL(vW,tn)*.55;c*=l;
  {vec3 Hv=normalize(L+V);float hn=max(dot(tn,Hv),0.),fr=pow(1.-max(dot(tn,V),0.),4.);c+=(vec3(1.,.92,.8)*(pow(hn,60.)*.7+pow(hn,9.)*.10)*d+uHzC*fr*.32*hm)*gl;}
  c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.14);gl_FragColor=vec4(c,1.);}`});
  TRP_GM.uniforms.uMe=TRP_GM.uniforms.uMe||{value:new THREE.Vector4()};return TRP_GM;}
function trpUpload(U,main){U.uHt.value=trpField(main?256:112).texture();U.uN3.value=mineN3();U.uHN.value=0;U.uTN.value=0;if(!U.uMe||!main)U.uMe={value:new THREE.Vector4()};}
/* ================= being there ================= */
function trpG(){if(!TRP.g){TRP.g=new THREE.Group();TRP.g.name='trading';TRP.g.visible=false;scene.add(TRP.g);}return TRP.g;}
function trpSafe(f,...a){try{return f(...a);}catch(e){if(!f._er){f._er=1;console.error('trading',e);}}}
function trpEnter(on){trpG().visible=on;if(on){planet.material=trpGround();trpUpload(planetMat.uniforms,true);if(!LND.on)trpWork();for(const f of TRP_IN)trpSafe(f);}else{if(planet.material===TRP_GM)planet.material=planetMat;TRP.near.n=-1;for(const f of TRP_OUT)trpSafe(f);}}
/* the port's own clock stands still while he reads a page of the panel, talks or watches: nobody loses a ship by reading */
const trpRuns=()=>!!fp&&!dlg&&!CIN.on&&!document.hidden&&!mousePanel();
function trpTick(dt){const on=!!(state&&state.trpV);if(on!==TRP.on||on&&TRP.st!==state){TRP.on=on;TRP.st=on?state:null;trpEnter(on);}
  if(!on){if(typeof flight!=='undefined'&&flight&&flight.dest==='trading')trpWork(7);return;}
  const t=performance.now()/1000;TRP.t=t;TRP.night=bolNight();if(BK_MAT){const U=BK_MAT.userData.U;U.uBT.value=t%5000;U.uNt.value=TRP.night;}
  if(!TRP.done)return;if(trpRuns()){const S=trpS();S.t=(S.t||0)+dt;if((TRP.sv=(TRP.sv||0)+dt)>10){TRP.sv=0;PW.save();}}
  trpCull();for(const f of TRP_TK)trpSafe(f,dt,t);}
function trpWork(ms){if(TRP.done)return;const J=TRP.job||(TRP.job=(function*(){yield*trpField().fill();trpField().texture();yield;mineN3();yield;bkAtlas();yield;for(const f of TRP_LD)yield*f();})());const t=performance.now();while(ms==null||performance.now()-t<ms)if(J.next().done){TRP.done=true;if(ms!=null)gpuAsk(trpG());break;}}
/* what you could see from here (chunks: trpMake, 13p3) */
function trpCull(){const c=camera.position,cl=c.length(),q=SET.gfx,k=q==='low'?.62:q==='medium'?1:1.35,ha=Math.acos(Math.min(1,TRP_R/Math.max(TRP_R+.01,cl))),hi=cl>TRP_R+60;
  for(const C of TRP.CH){const d=c.distanceTo(C.c)-C.r,top=C.top||24,vis=c.angleTo(C.c)<ha+Math.acos(TRP_R/(TRP_R+top))+C.r/TRP_R+.05,near=vis&&d<(C.nr||34)*k&&!hi;if(C.ma)C.ma.visible=near||vis&&!C.ml;if(C.ml)C.ml.visible=vis&&!near;if(C.mi)C.mi.visible=vis&&d<(C.ni||15)*k;if(C.mg)C.mg.visible=near;if(C.ms)C.ms.visible=vis&&d<70;}}
function trpHere(p){const N=TRP.near;if(N.p.distanceToSquared(p)>9||N.n!==TRP.ST.length){N.p.copy(p);N.n=TRP.ST.length;N.L=atlNear(p,14,TRP.ST);}return N.L;}
{const g0=groundH;groundH=function(d){if(!TRP.on||!state.trpV)return g0(d);return g0(d)+trpH(d);};}
{const g0=fpGround;fpGround=function(d,y=Infinity,tol=.42){const h=g0(d,y,tol);if(!TRP.on||y>1e8)return h;return Math.max(h,bkFloor(d,y,trpHere(_bd.copy(d).multiplyScalar(R+Math.max(-25,Math.min(70,y)))),tol+.05));};}
{const c0=cavePen;cavePen=function(d,y){if(!TRP.on||y==null||y<-1e8)return c0(d,y);_bd.copy(d).multiplyScalar((R+y)/d.length());return bkPen(d,y,trpHere(_bd));};}
function trpRay(o,dir,len){return bkRay(o,dir,len,trpHere(o));}
function trpLamps(cp,list){for(const C of TRP.CH)for(const p of C.lamps){const k=p.in?1:TRP.night;if(k<.03)continue;const d=p.distanceTo(cp);if(d>(p.in?20:44))continue;const o=p._L||(p._L={w:p,d:0,L:[p.c||0xffc27a,p.k||3.4,p.r||12,0],k:'trp'+(TRP.lk=(TRP.lk||0)+1)});o.d=d;o.L[1]=(p.k||3.4)*k;list.push(o);}}
/* ================= what a right click does ================= near(point, reach, {t title, s what it does, go()}, weight) */
function trpReach(){if(!fp||!TRP.on||!TRP.done||flight||fp.inRocket||fp.hs||dlg||CIN.on||TRP.busy)return null;if(TRP.sit&&fp.sit)return{t:'Seat',s:'Get up',go:trpStand};if(fp.sit)return null;const me=_trB.copy(fp.p).multiplyScalar(R+(fp.y||0));let b=null,bd=1e9;const near=(p,r,o,w=1)=>{const d=p.distanceTo(me);if(d<r&&d*w<bd){bd=d*w;b=o;}};for(const f of TRP_USE)f(near,me);return b;}
{const f0=fpInteract;fpInteract=function(how){if(TRP.on&&how!=='click'&&!mousePanel()){const q=trpReach();if(q&&q.go){q.go(q);return;}}return f0(how);};
 const u0=updateBpTip0;updateBpTip0=function(el){const q=TRP.on?trpReach():null;if(q){const v=typeof q.t==='function'?q.t():q.t;el.innerHTML=`<b>${esc(v)}</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>${esc(typeof q.s==='function'?q.s():q.s)}</span></div>`;el.classList.add('on');return;}return u0(el);};}
/* a seat of the port's own (as 13r2) */
function trpSit(s){s.who=1;TRP.sit={s,back:fp.p.clone(),by:fp.y};fp.sit={key:'bol',f:s.f.clone(),hy:s.p.length()-R-.46,x:0,zo:0,bol:1};fp.p.copy(s.p).normalize();fp.f.copy(s.f).addScaledVector(fp.p,-s.f.dot(fp.p)).normalize();fp.y=fp.sit.hy;fp.vy=0;busIn('sfx',()=>sample('foley-fabric-slide',{g:.35,rate:.9}));}
function trpStand(){const q=TRP.sit;if(!q)return;q.s.who=0;TRP.sit=null;if(!fp)return;fp.sit=null;fp.p.copy(q.back);fp.y=q.by;fp.vy=0;fp.f.addScaledVector(fp.p,-fp.f.dot(fp.p)).normalize();if(typeof lastP!=='undefined')lastP.copy(fp.p);}
TRP_TK.push(()=>{if(TRP.sit&&(!fp||!fp.sit||flight))trpStand();});
/* a sound from a place: louder the nearer */
function trpHear(p,n,o={},far=34){if(!fp)return;const d=p.distanceTo(camera.position);if(d>far)return;const k=Math.pow(1-d/far,1.6);busIn(o.bus||'npc',()=>sample(n,{...o,g:(o.g||.4)*k}));}
