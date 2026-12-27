/* ---------- the shell telephone (13m9t) ---------- a conch with a brass dial: from rank 3 on, contracts are taken anywhere on Atlantis.
   The thing itself is a row in OGD (13m8, `dvshell`: bought at the Commodore's or made at the sea remote, both from rank 3), its picture images/ic_dvshell.webp. Its model is made here, in code: atxConch() → parts as ogGet gives them (13m8), so holding, ink, first person and the turning picture are those of all water gear.
   Left click = he dials, holds it to his ear and the board opens with {far:2} (12zw): take (for 40 % less ₵: board.tel, 13m9i; points stay whole), turn down, give up. What has to be shown (weed, shells, coral, sponges), the shop and the workshop stay at the hut.
   OG.tel {t since when, on the board is open, end} · Test: ogTool('dvshell') with it in hand */
const ATX_SHELL_R=3,atxShellOk=()=>CREATIVE||PW.rank('atlantis')>=ATX_SHELL_R;
{const PAL=['#fff3dc','#ffd9b8','#f79a7a','#e4674f','#ff8fa0','#ffc2bd','#c98a2c','#f3c14b','#5c3a14','#2b1f3a','#fffaf0','#2f8f8a','#1d5f63','#7dfff0','#b3324a'],lin=new Float32Array(PAL.length*3);PAL.forEach((h,i)=>[1,3,5].forEach((o,j)=>{lin[i*3+j]=Math.pow(parseInt(h.substr(o,2),16)/255,2.2);}));
const Q=2e4,M1=new THREE.Matrix4().makeScale(1/Q,1/Q,1/Q),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
/* gathers pieces into one part; c = a colour or f(x,y,z of the piece, its number) */
const bag=()=>{const P=[],C=[],I=[];return{P,C,I,add(g,c,m){const p=g.attributes.position,b=P.length/3,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);C.push(typeof c==='function'?c(v,i):c);if(m)v.applyMatrix4(m);P.push(Math.round(v.x*Q),Math.round(v.y*Q),Math.round(v.z*Q));}const ix=g.index;if(ix)for(let i=0;i<ix.count;i++)I.push(b+ix.getX(i));else for(let i=0;i<p.count;i++)I.push(b+i);return this;},
 done(f,pv,ax){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('_c',new THREE.Float32BufferAttribute(C,1));g.setIndex(I);const X=ogCrease(g,lin,M1,pv||null);X.f=f;if(pv){X.pv=V(...pv);X.ax=V(...ax);}return X;}};};
const at=(x,y,z,rx=0,ry=0,rz=0,s=1)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),typeof s==='number'?V(s,s,s):V(...s));
/* the conch: a tube that grows as it winds down an axis; knobs on the shoulder of the last turns, bands of colour that follow the turns, a flared lip with a pink inside */
function shell(B){const T=5.6*Math.PI*2,N=330,K=60,k=.118,rows=[],cols=[];const r0=t=>.105*Math.exp(k*(t-T));/* axis: from the tip (up) to the mouth (down) */const ring=(t,sc,lip,push,col)=>{const r=r0(t),d=r*.86,y=.42-r*2.62,a=t,c=V(Math.cos(a)*d,y,Math.sin(a)*d),e=V(Math.cos(a),0,Math.sin(a)),tan=V(-Math.sin(a),-.16,Math.cos(a)).normalize(),R=[],L=[];
   for(let j=0;j<K;j++){const u=j/K*Math.PI*2,co=Math.cos(u),si=Math.sin(u);let q=r*sc*(1+.16*Math.max(0,Math.cos(u-.95)));const kn=Math.pow(Math.max(0,Math.cos(t*4.5)),6)*Math.pow(Math.max(0,Math.cos(u-.95)),10);if(!lip)q+=r*.62*kn*Math.min(1,t/9);if(lip)q*=1-.40*Math.max(0,-si)*Math.min(1,Math.max(0,sc-.5)*2);/* the lip stays clear of the handle */q+=lip?r*.055*Math.sin(u*7)*(lip>1?0:Math.max(0,sc-1)*2):r*.022*Math.sin(t*46);/* fine ribs */
    R.push(c.clone().addScaledVector(e,co*q).addScaledVector(V(0,1,0),si*q*1.22).addScaledVector(tan,push*r));const w=(u/(Math.PI*2)+.02*Math.sin(t*9))%1;L.push(col!=null?col:kn>.25?2:w>.06&&w<.10||w>.27&&w<.30?3:w>.45&&w<.5?2:w>.12&&w<.24?0:(w>.6?1:0));}rows.push(R);cols.push(L);};
  for(let i=0;i<=N;i++)ring(T*i/N,1,0,0);/* flares, rolls back at its edge, and goes in pink */for(const[sc,l,p,c]of[[1.06,1,.12,1],[1.16,1,.25,1],[1.29,1,.34,1],[1.42,1,.36,5],[1.52,1,.30,5],[1.575,1,.22,5],[1.60,1,.27,4],[1.57,1,.36,4],[1.48,1,.44,4],[1.34,1,.48,4],[1.17,1,.45,4],[1.02,2,.36,4],[.88,2,.20,4],[.76,2,-.02,2],[.66,2,-.25,3],[.52,2,-.5,3],[.40,2,-.7,14],[.24,2,-.9,14],[.08,2,-1,9]])ring(T,sc,l,p,c);
  const g=new THREE.BufferGeometry(),P=[],C=[],I=[];rows.forEach((R,i)=>R.forEach((v,j)=>{P.push(v.x,v.y,v.z);C.push(cols[i][j]);if(i<rows.length-1){const n=(j+1)%K,a=i*K+j,b=i*K+n,c=a+K,d=b+K;I.push(a,b,c,b,d,c);}}));g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);
  B.add(g,(v,i)=>C[i]);return rows;}
function make(){const P={},body=bag(),brass=bag(),dial=bag(),lamp=bag(),gem=bag();
  shell(body);
  /* a handle of rope below it, and the cord of kelp that winds round it */
  body.add(new THREE.CylinderGeometry(.030,.034,.17,20,10),(v)=>11,at(0,.0,0));for(let i=0;i<9;i++)body.add(new THREE.TorusGeometry(.0335,.0085,10,24),i%2?11:12,at(0,-.070+i*.0172,0,Math.PI/2+.12,0,0));
  {const p=[];for(let i=0;i<=120;i++){const t=i/120,a=t*Math.PI*2*9;p.push(V(.055+.055*Math.sin(t*Math.PI)+.014*Math.cos(a),-.085+.20*t,.030+.014*Math.sin(a)));}body.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),200,.0055,8,false),11);}
  /* brass: the collar, the foot with its knob, the ear trumpet, the ring round the dial, rivets */
  const lathe=(L,n=36)=>new THREE.LatheGeometry(L.map(q=>new THREE.Vector2(q[0],q[1])),n);
  brass.add(lathe([[.001,-.128],[.018,-.126],[.024,-.114],[.018,-.102],[.040,-.098],[.046,-.090],[.040,-.080],[.001,-.080]]),7);brass.add(lathe([[.001,.074],[.040,.074],[.050,.082],[.050,.096],[.066,.112],[.074,.128],[.060,.132],[.001,.132]]),(v)=>v.y>.12?6:7);
  brass.add(lathe([[.001,0],[.016,0],[.018,.012],[.014,.03],[.016,.055],[.028,.082],[.052,.106],[.058,.108],[.058,.113],[.050,.114],[.026,.092],[.010,.06],[.001,.055]]),(v)=>v.y>.05&&Math.hypot(v.x,v.z)<.027&&v.y<.1?8:7,at(.008,.385,0,0,0,-.42));
  const DP=[-.006,.235,-.158];brass.add(new THREE.TorusGeometry(.066,.0095,14,48),7,at(...DP));brass.add(new THREE.CylinderGeometry(.064,.050,.05,40,1),6,at(DP[0],DP[1],DP[2]+.026,Math.PI/2,0,0));brass.add(new THREE.CylinderGeometry(.060,.060,.006,40),10,at(DP[0],DP[1],DP[2]-.002,Math.PI/2,0,0));
  for(let i=0;i<10;i++){const a=i*Math.PI/5+.2;brass.add(new THREE.SphereGeometry(.0042,10,8),6,at(DP[0]+Math.cos(a)*.0665,DP[1]+Math.sin(a)*.0665,DP[2]-.0085));}
  /* the dial: a disc with ten holes (dark cups with a pearl light in none), a finger stop beside it, a pearl in the middle */
  {const sh=new THREE.Shape();sh.absarc(0,0,.055,0,Math.PI*2);for(let i=0;i<10;i++){const a=.55+i*.56,h=new THREE.Path();h.absarc(Math.cos(a)*.040,Math.sin(a)*.040,.0088,0,Math.PI*2,true);sh.holes.push(h);}const g=new THREE.ExtrudeGeometry(sh,{depth:.006,bevelEnabled:true,bevelThickness:.0016,bevelSize:.0014,bevelSegments:2,curveSegments:20});dial.add(g,3,at(DP[0],DP[1],DP[2]-.016));dial.add(new THREE.TorusGeometry(.0235,.0028,10,32),7,at(DP[0],DP[1],DP[2]-.017));}
  brass.add(new THREE.CapsuleGeometry(.0045,.020,6,12),7,at(DP[0]+.046,DP[1]-.036,DP[2]-.022,0,0,-.75));
  for(let i=0;i<10;i++){const a=.55+i*.56;brass.add(new THREE.SphereGeometry(.0035,10,8),9,at(DP[0]+Math.cos(a)*.040,DP[1]+Math.sin(a)*.040,DP[2]-.007,0,0,0,[1,1,.5]));}
  gem.add(new THREE.SphereGeometry(.0185,24,18),10,at(DP[0],DP[1],DP[2]-.018,0,0,0,[1,1,.75]));
  lamp.add(new THREE.SphereGeometry(.0135,18,14),13,at(.062,.108,-.052));brass.add(new THREE.CylinderGeometry(.010,.014,.014,18),7,at(.058,.097,-.048,.4,0,-.3));
  P.Body=body.done('m');P.Brass=brass.done('s');P.Dial=dial.done('s',DP,[0,0,1]);P.Pearl=gem.done('s');P.Lamp=lamp.done('g');return P;}
let P0=null;OGM.shellphone={st:2,w:[],get P(){return P0||(P0=make());}};}
/* ---- in his hand ---- */
OG_TP.dvshell={s:.60,land:[-.225,.42,.135,.05,.15,0],up:[-.20,.46,.15,0,.12,0],flat:[-.175,.70,.205,-1.3,0,0],use:[-.33,.60,.03,-.05,.5,-.18],useF:[-.28,.88,.08,-1.45,.4,-.18],one:1,g:[[0,0,0]],pl:[[1,0,0]],f:[[0,-.1,1]],pole:[.9,-.7,-.3]};
OG_FP.dvshell={s:.50,p:[.245,-.235,-.56],e:[-.06,-.30,0],use:[.30,-.17,-.42],one:1,g:[[0,-.01,0]],h:[[0,2.3,0]]};OG_VIEW.dvshell=[.05,3.35,0,1.1];
{const u0=ogUse;ogUse=function(k){if(k!=='dvshell')return u0(k);const T=OG.tel;if(!T)return{k:0,pitch:fp?fp.pitch||0:0};return{k:Math.max(0,Math.min(1,(T.t-.85)*4))*(T.end?Math.max(0,1-T.end*4):1),pitch:fp?fp.pitch||0:0,di:T.t};};
 const t0=ogToolTick;ogToolTick=function(g,k,dt,X,own){t0(g,k,dt,X,own);if(k!=='dvshell')return;const P=g.userData.P;if(!P||!P.Dial)return;/* three turns of the dial, each quick there and slow back */const t=X&&X.di||0,q=t<.9&&t>0?(t%.3)/.3:0,a=q<.35?q/.35:q>0?1-(q-.35)/.65:0;P.Dial.rotation.z=-2.4*a;const call=t>0||own&&atxShellOk()&&here()==='atlantis'&&PW.active('atlantis').length<3;P.Lamp.visible=t>0?Math.sin(OG.T*22)>-.2:call?Math.sin(OG.T*3.2)>.3:false;};
 const g0=ogTool;ogTool=function(k){if(k==='dvshell')return atxDial();return g0(k);};}
function atxDial(){if(OG.tel||!fp)return;if(here()!=='atlantis'||!ATX.made||!atxS().jr){toast('No one answers here');return;}if(!atxShellOk()){toast('Rank '+ATX_SHELL_R);return;}OG.tel={t:0,n:0};}
{const h0=hpTick;hpTick=function(dt){h0(dt);const T=OG.tel;if(!T)return;T.t+=dt;if(!fp||fp.inRocket||flight||VIT.down||heldItem()!=='dvshell'){if(T.on&&PW.opened()==='atlantis')PW.close();OG.tel=null;return;}
 while(T.n<3&&T.t>T.n*.3){T.n++;atxSnd('mechanical-ratchet-heavy',{g:.30,rate:1.9,dur:.24});}if(T.t>.95&&!T.r){T.r=1;atxSnd('atl-whale-click',{g:.4,rate:1.5});atxSnd('lum-gurgle',{g:.35,rate:1.8,dur:.7});if(OG.un)oxBub(_ogA.copy(camera.position).addScaledVector(camera.getWorldDirection(_ogB),.6),{n:7,sp:.12,s:.02,j:.6});}
 if(T.t>1.45&&!T.on){T.on=1;PW.open('atlantis','contracts',{far:2});}else if(T.on&&!T.end&&PW.opened()!=='atlantis'){T.end=.001;atxSnd('mechanical-latch-light',{g:.4});}if(T.end&&(T.end+=dt)>.4)OG.tel=null;};
/* made at the sea remote from rank 3 on, like it's sold */
const c0=craftList;craftList=function(){const L=c0();return SEAC.on&&!atxShellOk()?L.filter(c=>c.id!=='dvshell'):L;};}
