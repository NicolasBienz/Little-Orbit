/* ===================== the Intergalactic Corner Store: a cyberpunk city planet =====================
   A city all the way round, no desert and no water: avenues circling the planet, districts where they cross (plazas ringed
   by tall towers wearing giant LED screens, Times Square style), a skyline of towers filling every block, blade signs and
   screens everywhere, and empty lots of different sizes for sale round the plazas, where players open their own stores. Open to fly to from the start (rocket level 1, like any trip).
   Lots: each has a hologram FOR SALE sign out front; walk up and press E to buy. One lot per player, and you can only
   build on the lot you own: anything else you try to change here is put back (storeCheck, from commit).
   Its items are the city's own (city:1): never in the build menus, never sold or moved */
var SKEY='neon-orbit-store-v1',STORE_POS=new V3(210,-70,150).normalize().multiplyScalar(950);/* far out: it's 300 m across, so it has to be far away not to fill the sky */
var CITY={ads:[],t:0,on:false};
/* ---- the city's look ---- */
const cityCv=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c;};
const cityTex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
/* the avenues: great circles round the planet (every point a distance |n·axis|·R from one). Towers keep off them; the
   ground shader paints them as roads (CITY_AVE there too). Districts sit where two avenues cross */
var CITY_AVE=[[1,0,0],[0,1,0],[0,0,1],[.577,.577,.577],[-.577,.577,.577]].map(a=>new V3(...a).normalize());
var AVE_ROAD=5,AVE_WALK=3.2;/* half the road's width, then the pavement on each side (metres) */
function aveDist(p){let m=1e9;for(const a of CITY_AVE)m=Math.min(m,Math.abs(p.dot(a))*R);return m;}
/* tower facades: five kinds of building in plain, neutral materials (a dark glass curtain wall, concrete flats, steel
   panels with ribbon windows, an old brick block with a fire escape, a megablock of little windows). The colour on them
   comes from light, not paint: lit rooms in warm and cool whites (now and then a room glowing with coloured neon) in a
   light picture of their own, and the washes where the tower's own neon strips shine on its walls (sizedUV's wash).
   Picture 1024 px, light 512 px, one tile = 15 m wide × 20 m tall (8 floors of 2.5 m, 8 bays) */
const NEON_COL=['#19f0ff','#ff3fb8','#ffc84a','#9a6bff','#3cff9a'];
function towerNeon(v){return v<5?(v*2)%5:(v*2+1)%5;}
const TOWER_STYLE=[...Array(5)].map((_,v)=>{let s=v*97+11;const rnd=()=>(s=(s*9301+49297)%233280)/233280;
  const S=1024,A=cityCv(S,S,()=>{}),L=cityCv(512,512,()=>{}),a=A.getContext('2d'),l=L.getContext('2d'),fl=8,cols=8,fw=S/cols,fh=S/fl;
  l.fillStyle='#000';l.fillRect(0,0,512,512);
  /* a room's light: warm, cool or office white, sometimes coloured neon inside */
  const roomCol=()=>{const r=rnd();return r<.07?NEON_COL[(rnd()*5)|0]:r<.5?['#ffd9a0','#ffc98a','#ffe6c0'][(rnd()*3)|0]:r<.85?['#d8ecff','#c8e0ff'][(rnd()*2)|0]:'#eafff4';};
  const glow=(X,Y,W,H,c,al)=>{l.globalAlpha=al;l.fillStyle=c;l.fillRect(X/2,Y/2,W/2,H/2);l.globalAlpha=1;a.globalAlpha=.85;a.fillStyle=c;a.fillRect(X,Y,W,H);a.globalAlpha=1;};
  const grain=(n,c0,c1,sz)=>{for(let i=0;i<n;i++){a.fillStyle=rnd()<.5?c0:c1;a.globalAlpha=.05+rnd()*.12;const z=1+rnd()*sz;a.fillRect(rnd()*S,rnd()*S,z,z);}a.globalAlpha=1;};
  const streaks=(n,al)=>{for(let i=0;i<n;i++){const X=rnd()*S,Y=rnd()*S,H=40+rnd()*160,g=a.createLinearGradient(0,Y,0,Y+H);g.addColorStop(0,`rgba(10,10,12,${al})`);g.addColorStop(1,'rgba(10,10,12,0)');a.fillStyle=g;a.fillRect(X,Y,3+rnd()*6,H);}};
  /* a room seen through glass: back wall, a ceiling light, maybe blinds, a plant or someone standing there */
  const room=(X,Y,W,H,lit,c)=>{if(!lit){const g=a.createLinearGradient(X,Y,X+W*.3,Y+H);g.addColorStop(0,'#2a3240');g.addColorStop(.45,'#10141b');g.addColorStop(1,'#1a202a');a.fillStyle=g;a.fillRect(X,Y,W,H);
      a.fillStyle='rgba(170,190,220,.09)';a.beginPath();a.moveTo(X,Y+H);a.lineTo(X+W*.45,Y);a.lineTo(X+W*.62,Y);a.lineTo(X+W*.17,Y+H);a.fill();return;}
    const al=.55+rnd()*.45;glow(X,Y,W,H,c,al);a.fillStyle='rgba(255,255,255,.55)';a.fillRect(X+W*.15,Y+H*.06,W*.7,H*.05);l.fillStyle='rgba(255,255,255,.4)';l.fillRect((X+W*.15)/2,(Y+H*.06)/2,W*.35,H*.03);
    const k=rnd();if(k<.3){a.fillStyle='rgba(0,0,0,.32)';l.fillStyle='rgba(0,0,0,.45)';for(let i=0;i<6;i++){a.fillRect(X,Y+i*H/6,W,H/14);l.fillRect(X/2,(Y+i*H/6)/2,W/2,H/28);}}
    else if(k<.45){a.fillStyle='rgba(0,0,0,.6)';l.fillStyle='#000';const px=X+W*(.25+rnd()*.5);a.beginPath();a.arc(px,Y+H*.5,H*.1,0,7);a.fill();a.fillRect(px-H*.09,Y+H*.6,H*.18,H*.4);l.beginPath();l.arc(px/2,(Y+H*.5)/2,H*.05,0,7);l.fill();l.fillRect((px-H*.09)/2,(Y+H*.6)/2,H*.09,H*.2);}
    else if(k<.55){a.fillStyle='rgba(20,40,20,.7)';a.beginPath();a.ellipse(X+W*.8,Y+H*.75,W*.1,H*.18,0,0,7);a.fill();}
    else if(k<.7){/* curtains drawn half across */a.fillStyle='rgba(60,40,30,.55)';l.fillStyle='rgba(0,0,0,.55)';a.fillRect(X,Y,W*.3,H);a.fillRect(X+W*.75,Y,W*.25,H);l.fillRect(X/2,Y/2,W*.15,H/2);l.fillRect((X+W*.75)/2,Y/2,W*.125,H/2);}};
  let rough=.6,metal=.2;
  if(v===0){/* dark glass curtain wall: silver mullions, dark spandrels, whole office floors lit */rough=.12;metal=.7;
    for(let j=0;j<fl;j++){const on=rnd()<.45,c=rnd()<.7?'#dcecff':'#ffe2b8';for(let i=0;i<cols*2;i++){const X=i*fw/2,Y=j*fh+fh*.2;room(X+3,Y,fw/2-6,fh*.8,on&&rnd()<.9,c);}
      a.fillStyle='#1b1f26';a.fillRect(0,j*fh,S,fh*.2);a.fillStyle='#4a525e';a.fillRect(0,j*fh+fh*.2-4,S,4);a.fillRect(0,j*fh,S,3);
      for(let i=0;i<=cols*2;i++){a.fillStyle='#5d6672';a.fillRect(i*fw/2-3,j*fh,6,fh);a.fillStyle='rgba(255,255,255,.18)';a.fillRect(i*fw/2-3,j*fh,2,fh);}}
    const g=a.createLinearGradient(0,0,S,S);g.addColorStop(0,'rgba(180,200,230,.06)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(180,200,230,.05)');a.fillStyle=g;a.fillRect(0,0,S,S);}
  else if(v===1){/* concrete flats: punched windows with sills and frames, AC units, rain stains */
    a.fillStyle='#6d6b66';a.fillRect(0,0,S,S);grain(14000,'#8a8780','#4c4a46',3);
    for(let j=0;j<fl;j++){a.fillStyle='rgba(0,0,0,.18)';a.fillRect(0,j*fh,S,6);a.fillStyle='rgba(255,255,255,.08)';a.fillRect(0,j*fh+6,S,3);
      for(let i=0;i<cols;i++){const X=i*fw+fw*.18,Y=j*fh+fh*.22,W=fw*.64,H=fh*.56;room(X,Y,W,H,rnd()<.45,roomCol());
        a.strokeStyle='#2a2a2c';a.lineWidth=7;a.strokeRect(X,Y,W,H);a.lineWidth=4;a.beginPath();a.moveTo(X+W/2,Y);a.lineTo(X+W/2,Y+H);a.moveTo(X,Y+H*.3);a.lineTo(X+W,Y+H*.3);a.stroke();
        a.fillStyle='#9a978f';a.fillRect(X-8,Y+H+2,W+16,9);a.fillStyle='rgba(0,0,0,.25)';a.fillRect(X-8,Y+H+11,W+16,5);
        if(rnd()<.35){const ax=X+rnd()*(W-50);a.fillStyle='#b8b8b2';a.fillRect(ax,Y+H+18,50,30);a.fillStyle='#5a5a58';for(let k=0;k<5;k++)a.fillRect(ax+4,Y+H+22+k*5,42,2);a.beginPath();a.fillStyle='#3a3a38';a.arc(ax+38,Y+H+33,9,0,7);a.fill();}}}
    streaks(60,.35);}
  else if(v===2){/* steel panels with seams and rivets, a ribbon window on every floor, vents */rough=.45;metal=.6;
    a.fillStyle='#3d424a';a.fillRect(0,0,S,S);grain(8000,'#59606a','#262a30',2);
    for(let j=0;j<fl;j++){const Y=j*fh+fh*.42,H=fh*.3,on=rnd()<.5;for(let i=0;i<cols*2;i++)room(i*fw/2+2,Y,fw/2-4,H,on?rnd()<.85:rnd()<.12,on&&rnd()<.6?'#e6f4ff':roomCol());
      a.fillStyle='#22262c';a.fillRect(0,Y-6,S,6);a.fillRect(0,Y+H,S,8);for(let i=0;i<=cols*2;i++)a.fillRect(i*fw/2-2,Y,4,H);
      for(let i=0;i<cols;i++){a.strokeStyle='rgba(0,0,0,.45)';a.lineWidth=3;a.strokeRect(i*fw+2,j*fh+4,fw-4,fh*.36);a.strokeRect(i*fw+2,Y+H+10,fw-4,fh-(Y+H+10-j*fh)-4);
        a.fillStyle='rgba(200,210,220,.35)';for(const[px,py]of[[8,10],[fw-10,10],[8,fh*.36-4],[fw-10,fh*.36-4]]){a.beginPath();a.arc(i*fw+px,j*fh+py,2.5,0,7);a.fill();}
        if(rnd()<.25){const vx=i*fw+fw*.2,vy=j*fh+fh*.08;a.fillStyle='#1a1d22';a.fillRect(vx,vy,fw*.6,fh*.22);a.fillStyle='#4a515a';for(let k=0;k<6;k++)a.fillRect(vx+3,vy+4+k*fh*.035,fw*.6-6,4);}}}
    streaks(30,.25);}
  else if(v===3){/* an old brick block: bricks, lintels, four-pane windows, iron fire escape */
    a.fillStyle='#4e4340';a.fillRect(0,0,S,S);for(let y=0;y<S;y+=12){const off=(y/12)%2?14:0;for(let x=-off;x<S;x+=28){const t=rnd()*.12;a.fillStyle=`rgba(${120+t*300|0},${95+t*200|0},${85+t*150|0},.35)`;a.fillRect(x+1,y+1,26,10);}a.fillStyle='rgba(30,28,28,.5)';a.fillRect(0,y,S,1.5);}
    grain(6000,'#6a5c56','#2a2422',2);
    for(let j=0;j<fl;j++)for(let i=0;i<cols;i++){const X=i*fw+fw*.22,Y=j*fh+fh*.25,W=fw*.56,H=fh*.58;room(X,Y,W,H,rnd()<.5,roomCol());
      a.strokeStyle='#8e8880';a.lineWidth=6;a.strokeRect(X,Y,W,H);a.lineWidth=3;a.beginPath();a.moveTo(X+W/2,Y);a.lineTo(X+W/2,Y+H);a.moveTo(X,Y+H/2);a.lineTo(X+W,Y+H/2);a.stroke();
      a.fillStyle='#8a8378';a.fillRect(X-10,Y-14,W+20,12);a.fillRect(X-6,Y+H,W+12,8);}
    /* the fire escape across bays 3-4 */a.strokeStyle='#15151a';a.fillStyle='#15151a';for(let j=0;j<fl;j++){const y=j*fh+fh*.86;a.fillRect(fw*2.7,y,fw*1.6,7);a.lineWidth=2;for(let k=0;k<12;k++){a.beginPath();a.moveTo(fw*2.7+k*fw*.14,y);a.lineTo(fw*2.7+k*fw*.14,y-fh*.22);a.stroke();}
      a.fillRect(fw*2.7,y-fh*.22,fw*1.6,3);a.lineWidth=5;a.beginPath();a.moveTo(fw*3.1,y);a.lineTo(fw*3.9,y-fh);a.stroke();}
    streaks(40,.3);}
  else{/* a megablock: little windows packed close, pipes, every room a different light */
    a.fillStyle='#5a5d60';a.fillRect(0,0,S,S);grain(12000,'#75787b','#35383b',3);
    for(let j=0;j<fl*2;j++)for(let i=0;i<cols*3;i++){const X=i*S/(cols*3)+7,Y=j*fh/2+fh*.12,W=S/(cols*3)-14,H=fh*.28;room(X,Y,W,H,rnd()<.55,roomCol());a.strokeStyle='#2c2e30';a.lineWidth=4;a.strokeRect(X,Y,W,H);
      if(rnd()<.12){a.fillStyle='#8c8e8a';a.fillRect(X,Y+H+3,W*.7,H*.45);}}
    a.fillStyle='#3a3d40';for(let i=0;i<3;i++){const X=rnd()*S;a.fillRect(X,0,9,S);a.fillStyle='rgba(255,255,255,.12)';a.fillRect(X+2,0,2,S);a.fillStyle='#3a3d40';}
    streaks(70,.3);}
  const ta=cityTex(A),tl=cityTex(L);ta.wrapS=ta.wrapT=tl.wrapS=tl.wrapT=THREE.RepeatWrapping;return{a:ta,l:tl,rough,metal};});
/* the city is drawn instanced (one shared box, scaled and placed per part), so the facades work out their own texture
   coordinates from each box's size: a window grid that keeps its real size (8 floors to 20 m) on every face.
   wash (a colour): the tower's neon light on its walls, strongest under the neon ledge at the top of each block, rising
   from the neon below it and spreading from the neon on its corners; it lights the wall's own colour, like real light */
function sizedUV(m,sx,sy,podium,wash){m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
  {vec3 isc=vec3(1.);
  #ifdef USE_INSTANCING
  isc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  #endif
  vec3 lp=position*isc,an=abs(normal);vec2 fu=an.x>.5?vec2(lp.z,lp.y):an.y>.5?vec2(lp.x,lp.z):vec2(lp.x,lp.y);fu/=vec2(${sx.toFixed(1)},${sy.toFixed(1)});
  ${podium?'fu.y=position.y+.5;fu.x*=an.x>.5?-sign(normal.x):sign(normal.z);/* read from outside on every side */':''}
  ${wash?'vWL=lp;vWH=isc*.5;vWN=normal;':''}
  #ifdef USE_MAP
  vMapUv=fu;
  #endif
  #ifdef USE_EMISSIVEMAP
  vEmissiveMapUv=fu;
  #endif
  }`);
  if(wash){const c=new THREE.Color(wash),k=v=>v.toFixed(3);
    sh.vertexShader='varying vec3 vWL,vWH,vWN;\n'+sh.vertexShader;
    sh.uniforms.uWash=WASH_U;sh.fragmentShader='uniform float uWash;varying vec3 vWL,vWH,vWN;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  {vec3 an=abs(vWN);if(an.y<.5){float dT=max(vWH.y-vWL.y,0.),dB=max(vWL.y+vWH.y,0.),dE=max(an.x>.5?vWH.z-abs(vWL.z):vWH.x-abs(vWL.x),0.);
    float w=1.3*exp(-dT/1.3)+.9*exp(-dB/1.7)+.6*exp(-dE/.55);totalEmissiveRadiance+=vec3(${k(c.r)},${k(c.g)},${k(c.b)})*w*uWash*(diffuseColor.rgb*1.5+.035);}}`);}};
  m.customProgramCacheKey=()=>'sizeduv'+sx+sy+(podium?1:0)+(wash||'');return m;}
var WASH_U={value:1};
/* rooms behind the windows (interior mapping): every window looks into a little room with depth (back wall, side walls,
   floor, a ceiling light) traced from your eye, lit warm, cool, office white or neon, or dark; furniture or someone standing
   inside, blinds now and then, and dark glass that reflects the purple sky at a slant. Per style: the window grid of its
   picture (columns and rows per 15 × 20 m tile, the glass's place inside each cell), room depth and how many are lit */
var ROOM_SPEC=[{c:16,r:8,u0:.05,u1:.95,f0:.02,f1:.79,D:3.6,lit:.55},{c:8,r:8,u0:.19,u1:.81,f0:.23,f1:.77,D:3,lit:.45},{c:16,r:8,u0:.04,u1:.96,f0:.29,f1:.57,D:4,lit:.5},
  {c:8,r:8,u0:.23,u1:.77,f0:.18,f1:.74,D:3,lit:.5},{c:24,r:16,u0:.17,u1:.83,f0:.21,f1:.75,D:2.6,lit:.55}];
function towerRooms(m,sty){const S=ROOM_SPEC[sty],pre=m.onBeforeCompile,key=m.customProgramCacheKey(),f=v=>v.toFixed(3);
  m.onBeforeCompile=function(sh,r){pre.call(this,sh,r);
    sh.vertexShader='varying vec2 vRU;varying vec3 vRV;flat varying float vRS;\n'+sh.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
  {vec3 isc=vec3(1.);mat4 mi=modelMatrix;
  #ifdef USE_INSTANCING
  isc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));mi=modelMatrix*instanceMatrix;
  #endif
  vec3 lp=position*isc,an=abs(normal);vRU=(an.x>.5?vec2(lp.z,lp.y):vec2(lp.x,lp.y))/vec2(15.,20.);
  vec3 wp=(mi*vec4(position,1.)).xyz;mat3 R3=mat3(normalize(mi[0].xyz),normalize(mi[1].xyz),normalize(mi[2].xyz));vRV=transpose(R3)*(wp-cameraPosition);vRS=floor(fract(sin(dot(floor(mi[3].xyz*.37),vec3(12.9898,78.233,37.719)))*43758.5453)*97.);}`);
    sh.fragmentShader='varying vec2 vRU;varying vec3 vRV;flat varying float vRS;float rWin=0.;vec3 rEm=vec3(0.);\nfloat rh2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+sh.fragmentShader
    .replace('#include <map_fragment>',`#include <map_fragment>
  {vec3 an=abs(vWN);vec2 g=vRU*vec2(${f(S.c)},${f(S.r)}),cid=floor(g),cf=fract(g);
   if(an.y<.5&&cf.x>${f(S.u0)}&&cf.x<${f(S.u1)}&&cf.y>${f(S.f0)}&&cf.y<${f(S.f1)}){
    float cw=${f(15/S.c)},rh=${f(20/S.r)},D=${f(S.D)};vec3 n=normalize(vWN),ax=an.x>.5?vec3(0.,0.,1.):vec3(1.,0.,0.),V=normalize(vRV);
    float dz=-dot(V,n);vec3 d=vec3(dot(V,ax),V.y,max(dz,.03)),o=vec3(cf.x*cw,cf.y*rh,0.);
    float tx=d.x>0.?(cw-o.x)/d.x:o.x/max(-d.x,1e-4),ty=d.y>0.?(rh-o.y)/d.y:o.y/max(-d.y,1e-4),tz=D/d.z,t=min(min(tx,ty),tz);vec3 h=o+d*t;
    vec2 ci=cid+vec2(vRS*13.,vRS*7.);float s1=rh2(ci),s2=rh2(ci+vec2(41.,17.)),s3=rh2(ci+vec2(-23.,59.)),dk=h.z/D;
    vec3 L=s2<.45?vec3(1.,.72,.42):s2<.8?vec3(.76,.88,1.):s2<.92?vec3(.95,1.,.96):(s3<.5?vec3(1.,.22,.72):vec3(.2,.9,1.));
    vec3 wall=mix(vec3(.6,.56,.5),vec3(.42,.48,.56),s3),c;bool ceil=false;
    if(t==tz){c=wall;vec2 q=h.xy/vec2(cw,rh);if(s3>.55&&abs(q.x-.5)<.17&&abs(q.y-.62)<.11)c=mix(vec3(.12),vec3(.85,.42,.3),s2);/* a picture */
      if(s3<.2&&abs(q.x-.3)<.2&&q.y<.55)c=vec3(.18,.2,.24);/* shelves */}
    else if(t==ty){if(d.y<0.)c=mix(vec3(.3,.22,.16),vec3(.22,.24,.3),s3);else{c=vec3(.8);ceil=true;}}else c=wall*.75;
    float zf=D*(.42+.3*s2),tf=zf/d.z;bool fur=false;if(tf<t){vec2 p=(o+d*tf).xy/vec2(cw,rh);float k=fract(s3*7.3);
      if(k<.3)fur=abs(p.x-.5)<.3&&p.y<.36&&p.y>.0;else if(k<.55)fur=length((p-vec2(.4,.66))*vec2(cw,rh))<.13||(abs(p.x-.4)*cw<.17&&p.y<.6);else if(k<.75)fur=abs(p.x-.78)<.12&&p.y<.82;}
    vec3 col;
    if(s1<${f(S.lit)}){col=c*L*(1.3-.6*dk);if(ceil){vec2 cp=h.xz/vec2(cw,D);if(abs(cp.x-.5)<.22&&abs(cp.y-.4)<.18)col=L*3.;}
      if(fur)col=L*.05;if(s2>.68&&s3<.4)col=mix(col,L*.55,.6*step(.5,fract(cf.y*rh*6.)));}
    else{col=c*vec3(.012,.014,.024)*(1.-.5*dk);if(s2>.93)col+=vec3(.04,.1,.28)*(1.-dk)*(.7+.3*sin(vRS*50.+cid.x));/* a TV on in the dark */}
    float fr=.05+.6*pow(1.-clamp(dz,0.,1.),4.);vec3 refl=mix(vec3(.03,.02,.07),vec3(.38,.2,.55),clamp(-V.y*.5+.5,0.,1.));
    rEm=col*(1.-fr)+refl*fr*.6;rWin=1.;diffuseColor.rgb=vec3(.015,.02,.03);}}`)
    .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.06,rWin);metalnessFactor=mix(metalnessFactor,.1,rWin);')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(rWin>.5)totalEmissiveRadiance=rEm;');};
  m.customProgramCacheKey=()=>key+'|rooms'+sty;return m;}
const TOWER_M=[...Array(10)].map((_,v)=>{const st=TOWER_STYLE[v%5];
  return towerRooms(sizedUV(new THREE.MeshStandardMaterial({map:st.a,emissiveMap:st.l,emissive:0xffffff,emissiveIntensity:1.3,roughness:st.rough,metalness:st.metal}),15,20,false,NEON_COL[towerNeon(v)]),v%5);});
const NEON_M=NEON_COL.map(c=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(2.4),toneMapped:false}));
const ROOF_M=std(0x1b1e28,.6,.5),FRAME_M=std(0x0d0f16,.45,.7),POLE_M=std(0x2a2f3c,.4,.7),CITY_INK=new THREE.MeshBasicMaterial({color:0x07060a,side:THREE.BackSide}),
  CONC_M=std(0x3a3d46,.85,.1),RED_LAMP=new THREE.MeshBasicMaterial({color:new THREE.Color(0xff2a2a).multiplyScalar(2.5),toneMapped:false});
/* shop fronts along the bottom of every tower: lit windows, shutters, a sign band */
const SHOP_TEX=(()=>{const c=cityCv(512,128,(x,w,h)=>{x.fillStyle='#0b0d14';x.fillRect(0,0,w,h);const hues=['#ff3fb8','#19f0ff','#ffc84a','#3cff9a','#ff7a2a','#9a6bff'];
    for(let i=0;i<4;i++){const X=i*128+6;x.fillStyle=hues[i%6];x.fillRect(X,8,116,22);x.fillStyle='#05060a';x.font='900 15px system-ui';x.textAlign='center';x.fillText(['NOODLES','24/7','PARTS','BAR'][i],X+58,25);
      if(i===2){x.fillStyle='#2b2f38';x.fillRect(X,36,116,86);x.fillStyle='#1c1f26';for(let k=0;k<9;k++)x.fillRect(X,40+k*9,116,4);}
      else{const g=x.createLinearGradient(0,36,0,122);g.addColorStop(0,'#ffe2b0');g.addColorStop(1,'#b8662a');x.fillStyle=g;x.fillRect(X,36,116,86);x.fillStyle='rgba(0,0,0,.5)';x.fillRect(X+10,70,30,52);x.fillRect(X+60,90,40,6);}
      x.strokeStyle='#05060a';x.lineWidth=5;x.strokeRect(X,36,116,86);}});const t=cityTex(c);t.wrapS=THREE.RepeatWrapping;return t;})();
const SHOP_M=sizedUV(new THREE.MeshStandardMaterial({map:SHOP_TEX,emissiveMap:SHOP_TEX,emissive:0xffffff,emissiveIntensity:1,roughness:.4,metalness:.3}),8,3.6,true);
/* vertical blade signs hanging off tower corners: one atlas of neon lettering, 8 signs side by side */
const BLADE_N=8,BLADE_TEX=(()=>{const words=['ホテル','ラーメン','BAR','バー','CLUB','寿司','ZORP','カラオケ'],cols=['#ff3fb8','#19f0ff','#ffc84a','#3cff9a','#ff5a3a','#9a6bff','#ff3fb8','#19f0ff'];
  const c=cityCv(128*BLADE_N,512,(x,w,h)=>{for(let i=0;i<BLADE_N;i++){const X=i*128;x.fillStyle='#0a0b12';x.fillRect(X,0,128,512);x.strokeStyle=cols[i];x.lineWidth=6;x.shadowColor=cols[i];x.shadowBlur=14;x.strokeRect(X+10,10,108,492);
    x.fillStyle=cols[i];x.textAlign='center';const wd=[...words[i]],n=wd.length,fs=Math.min(92,440/n);x.font=`900 ${fs}px "Hiragino Sans","Noto Sans JP",system-ui,sans-serif`;
    wd.forEach((ch,k)=>{x.shadowBlur=22;x.fillText(ch,X+64,40+(k+.8)*(460/n));x.shadowBlur=0;x.fillStyle='#fff';x.globalAlpha=.55;x.fillText(ch,X+64,40+(k+.8)*(460/n));x.globalAlpha=1;x.fillStyle=cols[i];});x.shadowBlur=0;}});
  return cityTex(c);})();
/* one material per sign, each showing its slice of the atlas */
const BLADE_MS=[...Array(BLADE_N)].map((_,i)=>{const t=BLADE_TEX.clone();t.repeat.set(1/BLADE_N,1);t.offset.set(i/BLADE_N,0);t.needsUpdate=true;const m=new THREE.MeshBasicMaterial({map:t,toneMapped:false});m.color.setScalar(1.6);return m;});
const PLANE1=new THREE.PlaneGeometry(1,1);
/* light boxes: signs that stick out from the walls, lit both sides, one atlas of 12 */
const LBOX_N=12,LBOX_TEX=(()=>{const words=[['ホテル','#ff3fb8'],['BAR','#19f0ff'],['24H','#ffc84a'],['ラーメン','#ff5a3a'],['CLUB','#9a6bff'],['寿司','#3cff9a'],['TECH','#19f0ff'],['カラオケ','#ff3fb8'],['NOODLE','#ffc84a'],['薬','#3cff9a'],['CAFE','#ff7a2a'],['ZORP','#9a6bff']];
  const c=cityCv(256*4,128*3,(x)=>{words.forEach(([w,col],i)=>{const X=(i%4)*256,Y=Math.floor(i/4)*128;const g=x.createLinearGradient(0,Y,0,Y+128);g.addColorStop(0,'#14101e');g.addColorStop(1,'#070510');x.fillStyle=g;x.fillRect(X,Y,256,128);
    x.strokeStyle=col;x.lineWidth=5;x.shadowColor=col;x.shadowBlur=12;x.strokeRect(X+8,Y+8,240,112);x.fillStyle=col;x.textAlign='center';x.textBaseline='middle';const n=[...w].length;x.font=`900 ${Math.min(70,220/Math.max(2,n*.62))}px "Hiragino Sans","Noto Sans JP",system-ui,sans-serif`;
    x.shadowBlur=18;x.fillText(w,X+128,Y+66);x.shadowBlur=0;x.fillStyle='rgba(255,255,255,.6)';x.fillText(w,X+128,Y+66);});});return cityTex(c);})();
const LBOX_MS=[...Array(LBOX_N)].map((_,i)=>{const t=LBOX_TEX.clone();t.repeat.set(1/4,1/3);t.offset.set((i%4)/4,1-(Math.floor(i/4)+1)/3);t.needsUpdate=true;const m=new THREE.MeshBasicMaterial({map:t,toneMapped:false});m.color.setScalar(1.5);return m;});
/* rooftop holograms: an advert floating over the roof, see-through and glowing (the screens' own animated pictures) */
var HOLO_M={};
function holoMat(i){if(HOLO_M[i])return HOLO_M[i];const a=adObj(i);return HOLO_M[i]=new THREE.MeshBasicMaterial({map:a.tex,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false});HOLO_M[i].color.setScalar(1.4);return HOLO_M[i];}

/* a box whose window texture keeps its real size (8 floors of windows to 30 m) on every face */
function towerBox(g,w,h,d,m,x,y,z){return bx(g,w,h,d,m,x,y,z);}
/* ---- the giant screens: animated adverts on canvases, redrawn a few at a time; their material makes them look like
   real LED walls up close (a grid of red, green and blue sub-pixels with dark gaps, which melts into a smooth picture
   further away), bright enough to bloom ---- */
const AD_W=640,AD_H=360,ADP_W=320,ADP_H=576;
const adGlow=(x,t,X,Y,font,col,blur=18)=>{x.font=font;x.shadowColor=col;x.shadowBlur=blur;x.fillStyle=col;x.fillText(t,X,Y);x.shadowBlur=0;x.fillStyle='rgba(255,255,255,.75)';x.fillText(t,X,Y);};
const bokeh=(x,w,h,t,cols,n=26,seed=1)=>{for(let i=0;i<n;i++){const s=Math.sin(i*12.9898+seed*78.233)*43758.5453,f=s-Math.floor(s),X=(f*w+t*(8+i%5*4))%w,Y=(Math.sin(i*4.1+seed)*.5+.5)*h,r=8+(i%7)*6;
  const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,cols[i%cols.length]);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=.35;x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.globalAlpha=1;}};
const ADS=[
  (x,t,W,H)=>{/* the Corner Store */const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#16052e');g.addColorStop(1,'#5a0a48');x.fillStyle=g;x.fillRect(0,0,W,H);
    for(let i=0;i<18;i++){const a=i/18*6.283+t*.4;x.fillStyle=i%2?'rgba(255,216,74,.12)':'rgba(25,240,255,.1)';x.beginPath();x.moveTo(W/2,H/2);x.arc(W/2,H/2,700,a,a+.17);x.fill();}
    bokeh(x,W,H,t,['#ff3fb8','#19f0ff','#ffd84a'],30,2);
    x.fillStyle='rgba(8,4,18,.75)';x.beginPath();x.roundRect(60,96,520,168,22);x.fill();x.strokeStyle='#19f0ff';x.lineWidth=4;x.stroke();
    x.textAlign='center';adGlow(x,'INTERGALACTIC',W/2,166,'900 60px system-ui','#ffd84a',26);adGlow(x,'CORNER STORE',W/2,228,'900 50px system-ui','#19f0ff',26);
    x.globalAlpha=Math.sin(t*5)>0?1:.35;adGlow(x,'OPEN 24/7 · ALL GALAXIES',W/2,320,'800 26px system-ui','#ff3fb8',14);x.globalAlpha=1;},
  (x,t,W,H)=>{/* Space Cola: a glossy bottle turning, bubbles, a slogan */const g=x.createRadialGradient(W*.7,H*.5,10,W*.7,H*.5,420);g.addColorStop(0,'#ff3a2e');g.addColorStop(1,'#5a0408');x.fillStyle=g;x.fillRect(0,0,W,H);
    for(let i=0;i<40;i++){const b=(t*60+i*53)%(H+40),X=360+((i*97)%240);x.strokeStyle='rgba(255,255,255,.45)';x.lineWidth=2;x.beginPath();x.arc(X,H+20-b,3+i%4*2,0,7);x.stroke();}
    x.save();x.translate(470,190+Math.sin(t*2)*8);x.rotate(Math.sin(t*1.3)*.1);const bg=x.createLinearGradient(-48,0,48,0);bg.addColorStop(0,'#1a0503');bg.addColorStop(.25,'#6a1a0c');bg.addColorStop(.45,'#ffb07a');bg.addColorStop(.55,'#8a2a12');bg.addColorStop(1,'#120302');
    x.fillStyle=bg;x.beginPath();x.moveTo(-20,-150);x.lineTo(20,-150);x.lineTo(22,-110);x.quadraticCurveTo(50,-80,48,-30);x.lineTo(48,130);x.quadraticCurveTo(48,150,28,150);x.lineTo(-28,150);x.quadraticCurveTo(-48,150,-48,130);x.lineTo(-48,-30);x.quadraticCurveTo(-50,-80,-22,-110);x.closePath();x.fill();
    x.fillStyle='#f4f0ea';x.fillRect(-48,-6,96,52);x.fillStyle='#d8141e';x.font='italic 900 26px Georgia,serif';x.textAlign='center';x.fillText('Cola',0,30);x.fillStyle='#c8c8c8';x.fillRect(-22,-168,44,20);
    x.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<14;i++){x.beginPath();x.ellipse(-30+(i*37)%60,-80+(i*53)%200,2,3.5,0,0,7);x.fill();}x.restore();
    x.textAlign='left';adGlow(x,'Space',40,130,'italic 900 78px Georgia,serif','#ffffff',20);adGlow(x,'Cola!',70,210,'italic 900 78px Georgia,serif','#ffe08a',20);
    x.fillStyle='#fff';x.font='700 24px system-ui';x.fillText('Tastes like a supernova',44,270);x.font='600 16px system-ui';x.globalAlpha=.7;x.fillText('★★★★★  now with 30% more gravity',44,300);x.globalAlpha=1;},
  (x,t,W,H)=>{/* Neon Noodles: a steaming bowl */x.fillStyle='#07130f';x.fillRect(0,0,W,H);bokeh(x,W,H,t,['#3cff9a','#ff5fd2','#ffc84a'],22,3);
    for(let i=0;i<4;i++){x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=8;x.beginPath();const sx=420+i*36;x.moveTo(sx,170);for(let k=0;k<6;k++)x.quadraticCurveTo(sx+18*Math.sin(t*2+k+i),150-k*20,sx,140-k*20);x.stroke();}
    const bg=x.createLinearGradient(330,0,610,0);bg.addColorStop(0,'#6a1a10');bg.addColorStop(.5,'#e84a2a');bg.addColorStop(1,'#5a120a');x.fillStyle=bg;x.beginPath();x.ellipse(470,220,140,90,0,0,Math.PI);x.fill();
    x.fillStyle='#ffd48a';x.beginPath();x.ellipse(470,220,140,30,0,0,7);x.fill();x.strokeStyle='#e8b060';x.lineWidth=3;for(let i=0;i<10;i++){x.beginPath();x.moveTo(350+i*24,214);x.bezierCurveTo(370+i*24,230,380+i*24,200,400+i*24,222);x.stroke();}
    x.fillStyle='#fff';x.beginPath();x.ellipse(430,214,28,12,0,0,7);x.fill();x.fillStyle='#ffb020';x.beginPath();x.arc(430,214,9,0,7);x.fill();x.fillStyle='#3a8a3a';for(let i=0;i<6;i++){x.beginPath();x.arc(500+i*12,206+i%2*6,5,0,7);x.fill();}
    x.save();x.translate(520,120);x.rotate(-.55+Math.sin(t*3)*.06);x.fillStyle='#c88a4a';x.fillRect(-3,-100,7,190);x.fillRect(14,-100,7,190);x.restore();
    x.textAlign='left';adGlow(x,'NEON',36,110,'900 70px system-ui','#3cff9a',24);adGlow(x,'NOODLES',36,180,'900 70px system-ui','#ff5fd2',24);adGlow(x,'ラーメン',40,250,'900 44px "Hiragino Sans","Noto Sans JP",system-ui','#ffc84a',16);
    x.fillStyle='#fff';x.font='700 20px system-ui';x.fillText('slurp at light speed · ₵9',40,300);},
  (x,t,W,H)=>{/* lots for sale */const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ff8a1a');g.addColorStop(1,'#ffd84a');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.fillStyle='#1a0f2e';for(let i=0;i<16;i++){const bw=30+(i*17)%30,bh=60+(i*53)%150;x.fillRect(i*42,H-bh,bw,bh);}x.fillStyle='#ffd84a';for(let i=0;i<60;i++)x.fillRect((i*37)%W,H-20-(i*61)%140,4,6);
    x.textAlign='center';x.fillStyle='#1a0f2e';x.font='900 72px system-ui';x.fillText(Math.sin(t*4)>0?'LOTS FOR SALE':'BUILD YOUR STORE',W/2,110);
    x.font='800 28px system-ui';x.fillText('walk up to a FOR SALE sign · right click',W/2,160);x.font='900 34px ui-monospace,monospace';x.fillText('FROM ₵'+fmt(LOT_PRICE(2,2)),W/2,210);},
  (x,t,W,H)=>{/* Zorp's Parts: a robot arm and a winking alien */x.fillStyle='#0e1636';x.fillRect(0,0,W,H);x.strokeStyle='rgba(25,240,255,.18)';x.lineWidth=1;for(let i=0;i<W;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke();}for(let i=0;i<H;i+=32){x.beginPath();x.moveTo(0,i);x.lineTo(W,i);x.stroke();}
    const a1=Math.sin(t*1.5)*.6-.6,a2=Math.sin(t*2.1)*.8+.6;x.save();x.translate(470,320);x.strokeStyle='#ffd84a';x.lineWidth=18;x.lineCap='round';x.beginPath();x.moveTo(0,0);const p1=[Math.cos(a1-1.2)*120,Math.sin(a1-1.2)*120];x.lineTo(...p1);x.lineTo(p1[0]+Math.cos(a1+a2-1.2)*100,p1[1]+Math.sin(a1+a2-1.2)*100);x.stroke();
    x.fillStyle='#19f0ff';x.beginPath();x.arc(0,0,16,0,7);x.arc(...p1,12,0,7);x.fill();x.restore();
    x.fillStyle='#7cf06a';x.beginPath();x.ellipse(110,190,70,82,0,0,7);x.fill();const bl=(t%3)<.18;x.fillStyle='#fff';x.beginPath();x.ellipse(86,176,20,bl?3:24,0,0,7);x.fill();x.beginPath();x.ellipse(136,176,20,24,0,0,7);x.fill();
    x.fillStyle='#000';if(!bl){x.beginPath();x.arc(90+Math.sin(t)*5,182,9,0,7);x.fill();}x.beginPath();x.arc(140+Math.sin(t)*5,182,9,0,7);x.fill();x.strokeStyle='#000';x.lineWidth=5;x.beginPath();x.arc(112,218,22,.2,2.9);x.stroke();
    x.textAlign='left';adGlow(x,"ZORP'S",220,120,'900 60px system-ui','#ffd84a',20);adGlow(x,'PARTS',220,184,'900 60px system-ui','#ffd84a',20);x.fillStyle='#fff';x.font='700 20px system-ui';x.fillText('robots fixed · no questions asked',222,226);},
  (x,t,W,H)=>{/* Orbit News: an anchor, a chart, a ticker */x.fillStyle='#04060d';x.fillRect(0,0,W,H);const g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'#0a2a4a');g.addColorStop(1,'#02060c');x.fillStyle=g;x.fillRect(0,0,W,H-46);
    x.fillStyle='#19f0ff';x.fillRect(0,0,W,40);x.fillStyle='#04060d';x.font='900 26px system-ui';x.textAlign='left';x.fillText('ORBIT NEWS · LIVE',16,30);x.fillStyle='#ff2a4a';x.beginPath();x.arc(W-28,20,9*(Math.sin(t*6)>0?1:.5),0,7);x.fill();
    x.fillStyle='#1d2a3a';x.beginPath();x.arc(150,180,54,0,7);x.fill();x.fillRect(80,230,140,90);x.fillStyle='#e8c8a8';x.beginPath();x.arc(150,175,40,0,7);x.fill();x.fillStyle='#2a1a10';x.beginPath();x.arc(150,160,42,Math.PI,0);x.fill();
    x.strokeStyle='#3cff9a';x.lineWidth=4;x.beginPath();for(let i=0;i<=40;i++){const X=300+i*8,Y=250-60*Math.sin(i*.35+t)*Math.exp(-i*.01)-i*2;i?x.lineTo(X,Y):x.moveTo(X,Y);}x.stroke();
    for(let i=0;i<3;i++){const up=Math.sin(t*.7+i*2)>0;x.fillStyle=up?'#3cff9a':'#ff4f6a';x.font='800 20px ui-monospace,monospace';x.fillText(['STAR CORN','SPACE COLA','ROCKETS'][i]+(up?' ▲ ':' ▼ ')+(3+Math.abs(Math.sin(t*.3+i))*9).toFixed(1)+'%',300,80+i*28);}
    x.fillStyle='#ffd84a';x.fillRect(0,H-46,W,46);x.fillStyle='#04060d';x.font='800 24px system-ui';const msg='  ★ NEW LOTS FOR SALE DOWNTOWN ★ VISIT THE CORNER STORE ★ PIP SAYS HI ★ SMOG LEVEL: CRUNCHY ★';const w=x.measureText(msg).width,o=(t*90)%w;x.fillText(msg,-o,H-15);x.fillText(msg,w-o,H-15);},
  (x,t,W,H)=>{/* NEXUS optics: an eye, its iris turning, scan rings */x.fillStyle='#020308';x.fillRect(0,0,W,H);const cx=420,cy=H/2;
    const eg=x.createRadialGradient(cx,cy,10,cx,cy,170);eg.addColorStop(0,'#fff');eg.addColorStop(.7,'#dfe6f0');eg.addColorStop(1,'#3a4252');x.fillStyle=eg;x.beginPath();x.ellipse(cx,cy,190,110,0,0,7);x.fill();
    const ig=x.createRadialGradient(cx,cy,8,cx,cy,90);ig.addColorStop(0,'#000');ig.addColorStop(.25,'#0a3a4a');ig.addColorStop(.7,'#19f0ff');ig.addColorStop(1,'#063848');x.fillStyle=ig;x.beginPath();x.arc(cx,cy,90,0,7);x.fill();
    x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;for(let i=0;i<24;i++){const a=i/24*6.283+t*.5;x.beginPath();x.moveTo(cx+Math.cos(a)*30,cy+Math.sin(a)*30);x.lineTo(cx+Math.cos(a)*86,cy+Math.sin(a)*86);x.stroke();}
    x.fillStyle='#000';x.beginPath();x.arc(cx,cy,26+Math.sin(t*1.7)*6,0,7);x.fill();x.fillStyle='rgba(255,255,255,.9)';x.beginPath();x.arc(cx-30,cy-30,12,0,7);x.fill();
    x.strokeStyle='#ff3fb8';x.lineWidth=3;for(let k=0;k<3;k++){x.beginPath();x.arc(cx,cy,110+k*26,t*(k+1)*.6,t*(k+1)*.6+2.2);x.stroke();}
    const sy=(t*120)%H;x.fillStyle='rgba(25,240,255,.18)';x.fillRect(0,sy,W,6);
    x.textAlign='left';adGlow(x,'NEXUS',30,120,'900 64px system-ui','#19f0ff',22);x.fillStyle='#fff';x.font='700 22px system-ui';x.fillText('OPTICS',34,156);x.font='600 18px system-ui';x.globalAlpha=.8;x.fillText('see further.',34,300);x.fillText('zoom ×40 · night mode',34,326);x.globalAlpha=1;},
  (x,t,W,H)=>{/* Hover Grand Prix: speed lines and a racer */x.fillStyle='#120018';x.fillRect(0,0,W,H);for(let i=0;i<40;i++){const y=(i*37)%H,l=80+(i*53)%200,X=(W-((t*900+i*97)%(W+l)));x.fillStyle=i%3?'rgba(255,63,184,.6)':'rgba(25,240,255,.6)';x.fillRect(X,y,l,3);}
    x.save();x.translate(400+Math.sin(t*2)*20,200+Math.sin(t*3)*8);x.rotate(-.08);x.fillStyle='#ffd84a';x.beginPath();x.roundRect(-150,-10,300,26,13);x.fill();x.fillStyle='#ff3fb8';x.fillRect(-120,16,40,10);x.fillRect(80,16,40,10);
    x.fillStyle='rgba(25,240,255,.7)';x.fillRect(-120,26,40,8+Math.random()*10);x.fillRect(80,26,40,8+Math.random()*10);x.fillStyle='#1a1030';x.beginPath();x.ellipse(-10,-60,26,44,0,0,7);x.fill();x.beginPath();x.arc(-6,-118,20,0,7);x.fill();x.restore();
    x.textAlign='left';x.save();x.transform(1,0,-.2,1,0,0);adGlow(x,'HOVER',70,90,'italic 900 64px system-ui','#19f0ff',22);adGlow(x,'GRAND PRIX',70,330,'italic 900 52px system-ui','#ff3fb8',22);x.restore();},
  (x,t,W,H)=>{/* Synth Sushi: a conveyor of sushi */x.fillStyle='#1a0a06';x.fillRect(0,0,W,H);const g=x.createLinearGradient(0,220,0,300);g.addColorStop(0,'#3a2418');g.addColorStop(1,'#120804');x.fillStyle=g;x.fillRect(0,230,W,70);
    for(let i=0;i<6;i++){const X=((i*130+t*60)%(W+140))-70;x.fillStyle='#f4f2ea';x.beginPath();x.roundRect(X,214,90,34,10);x.fill();x.fillStyle=['#ff7a5a','#ffb08a','#e84a3a'][i%3];x.beginPath();x.roundRect(X-4,200,98,24,12);x.fill();
      x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=3;for(let k=0;k<4;k++){x.beginPath();x.moveTo(X+10+k*20,204);x.lineTo(X+22+k*20,220);x.stroke();}}
    x.textAlign='center';adGlow(x,'SYNTH SUSHI',W/2,100,'900 62px system-ui','#ff7a5a',22);adGlow(x,'寿司 · 100% real fish-ish',W/2,150,'700 26px "Hiragino Sans","Noto Sans JP",system-ui','#ffd8b0',10);},
  (x,t,W,H)=>{/* a holo idol concert: a singer in light beams, an equaliser */const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a0636');g.addColorStop(1,'#050212');x.fillStyle=g;x.fillRect(0,0,W,H);
    for(let i=0;i<6;i++){const a=Math.sin(t*1.2+i)*.4;x.save();x.translate(80+i*100,0);x.rotate(a);const bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,['rgba(255,63,184,.5)','rgba(25,240,255,.5)'][i%2]);bg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=bg;x.beginPath();x.moveTo(-8,0);x.lineTo(8,0);x.lineTo(60,H);x.lineTo(-60,H);x.fill();x.restore();}
    x.fillStyle='rgba(180,240,255,.85)';x.save();x.translate(W/2,150);const sw=Math.sin(t*3)*.15;x.rotate(sw);x.beginPath();x.arc(0,-40,28,0,7);x.fill();x.beginPath();x.moveTo(-34,-6);x.lineTo(34,-6);x.lineTo(46,110);x.lineTo(-46,110);x.fill();
    x.lineWidth=10;x.strokeStyle='rgba(180,240,255,.85)';x.beginPath();x.moveTo(30,0);x.lineTo(70,-50+Math.sin(t*4)*10);x.stroke();x.restore();
    for(let i=0;i<32;i++){const h=20+Math.abs(Math.sin(t*5+i*.7)*Math.sin(t*2.3+i))*90;x.fillStyle=i%2?'#ff3fb8':'#19f0ff';x.fillRect(16+i*19.5,H-h,14,h);}
    x.textAlign='left';adGlow(x,'STELLA ✦ LIVE',24,60,'900 40px system-ui','#ff8ad8',20);x.fillStyle='#fff';x.font='700 18px system-ui';x.fillText('tonight · orbit arena',26,88);}];
const ADSP=[
  (x,t,W,H)=>{/* hotel, vertical */x.fillStyle='#0a0612';x.fillRect(0,0,W,H);x.textAlign='center';adGlow(x,'HOTEL',W/2,110,'900 72px system-ui','#ff3fb8',26);for(let i=0;i<5;i++){x.globalAlpha=Math.sin(t*3+i)>-.3?1:.3;adGlow(x,'★',W/2-100+i*50,180,'900 40px system-ui','#ffd84a',14);}x.globalAlpha=1;
    adGlow(x,'ホテル',W/2,300,'900 70px "Hiragino Sans","Noto Sans JP",system-ui','#19f0ff',24);x.fillStyle='#fff';x.font='700 26px system-ui';x.fillText('ROOMS ₵40',W/2,400);x.fillText('VACANCY',W/2,450);adGlow(x,Math.sin(t*2)>0?'OPEN':'',W/2,530,'900 40px system-ui','#3cff9a',18);},
  (x,t,W,H)=>{/* cola can, vertical */const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ff3a2e');g.addColorStop(1,'#3a0204');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.save();x.translate(W/2,290);x.rotate(Math.sin(t)*.12);const cg=x.createLinearGradient(-70,0,70,0);cg.addColorStop(0,'#5a0a08');cg.addColorStop(.3,'#ff6a4a');cg.addColorStop(.45,'#fff0e0');cg.addColorStop(.6,'#d8141e');cg.addColorStop(1,'#3a0204');x.fillStyle=cg;x.beginPath();x.roundRect(-70,-150,140,300,18);x.fill();
    x.fillStyle='#d8d8d8';x.fillRect(-60,-162,120,16);x.fillStyle='#fff';x.font='italic 900 34px Georgia,serif';x.textAlign='center';x.fillText('Cola',0,10);x.restore();x.textAlign='center';adGlow(x,'ICE COLD',W/2,70,'900 44px system-ui','#ffffff',16);adGlow(x,'₵3',W/2,520,'900 60px system-ui','#ffe08a',18);},
  (x,t,W,H)=>{/* a bar: cocktail */x.fillStyle='#06101a';x.fillRect(0,0,W,H);x.textAlign='center';adGlow(x,'BAR',W/2,120,'900 96px system-ui','#19f0ff',28);
    x.strokeStyle='#ff3fb8';x.lineWidth=8;x.shadowColor='#ff3fb8';x.shadowBlur=20;x.beginPath();x.moveTo(W/2-80,200);x.lineTo(W/2+80,200);x.lineTo(W/2,300);x.closePath();x.moveTo(W/2,300);x.lineTo(W/2,400);x.moveTo(W/2-50,400);x.lineTo(W/2+50,400);x.stroke();x.shadowBlur=0;
    x.fillStyle='#ffd84a';x.beginPath();x.arc(W/2+40+Math.sin(t*2)*4,190,14,0,7);x.fill();adGlow(x,'バー',W/2,500,'900 64px "Hiragino Sans","Noto Sans JP",system-ui','#ffd84a',20);},
  (x,t,W,H)=>{/* noodles, vertical with kanji */x.fillStyle='#120a04';x.fillRect(0,0,W,H);x.textAlign='center';['ラ','ー','メ','ン'].forEach((c,i)=>adGlow(x,c,W/2,110+i*110,'900 100px "Hiragino Sans","Noto Sans JP",system-ui',i%2?'#ffc84a':'#ff5a3a',26));
    x.globalAlpha=.6+.4*Math.sin(t*4);x.strokeStyle='#ffc84a';x.lineWidth=4;x.strokeRect(14,14,W-28,H-28);x.globalAlpha=1;}];
function adObj(i,port){const L=port?ADSP:ADS,key=(port?'p':'l')+(i%L.length);let a=CITY.ads.find(q=>q&&q.key===key);if(a)return a;
  const W=port?ADP_W:AD_W,H=port?ADP_H:AD_H,c=cityCv(W,H,()=>{}),tex=cityTex(c);tex.generateMipmaps=true;tex.minFilter=THREE.LinearMipmapLinearFilter;
  a={key,c,x:c.getContext('2d'),tex,W,H,draw:L[i%L.length]};a.draw(a.x,0,W,H);tex.needsUpdate=true;
  /* the LED look: a sub-pixel grid (about one LED per 2.5 cm on a 10 m screen) that fades into a smooth picture with distance */
  const m=new THREE.MeshBasicMaterial({map:tex,toneMapped:false});m.color.setScalar(1.55);
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    {vec2 px=vMapUv*vec2(${(W/1.4).toFixed(1)},${(H/1.4).toFixed(1)});vec2 f=fract(px);float w=max(fwidth(px.x),fwidth(px.y));float near=1.-smoothstep(.25,.75,w);
     float sb=floor(f.x*3.);vec3 mk=vec3(sb==0.?1.:0.,sb==1.?1.:0.,sb==2.?1.:0.)*2.2+.12;float gap=smoothstep(.0,.14,f.y)*smoothstep(1.,.86,f.y)*smoothstep(.0,.05,fract(f.x*3.))*smoothstep(1.,.95,fract(f.x*3.));
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*mk*gap,near*.9);
     /* a faint sheen of glass across it and slightly darker edges */vec2 e=abs(vMapUv-.5)*2.;diffuseColor.rgb*=1.-.18*pow(max(e.x,e.y),6.);diffuseColor.rgb+=vec3(.04,.05,.07)*smoothstep(.2,.0,abs(vMapUv.x-vMapUv.y*.6-.35));}`);};
  m.customProgramCacheKey=()=>'cityled'+W;a.m=m;m.onBeforeRender=()=>{a.seen=performance.now();};/* drawn this frame: worth animating */CITY.ads.push(a);return a;}
function adMat(i,port){return adObj(i,port).m;}
/* the screens play while you're on the planet: a few redrawn each frame, so every one moves about 10 times a second */
function cityTick(dt){skyTick();try{skyCull();hzItems();}catch(e){}if(!CITY.ads.length)return;CITY.t+=dt;CITY.acc=(CITY.acc||0)+dt;
  /* away from the city only the screens you built at home (Neon City branch) play, about 10 times a second */
  if(theme!=='desert'){if(CITY.acc<.1)return;CITY.acc=0;for(const a of CITY.ads)if(a&&a.home){a.draw(a.x,CITY.t,a.W,a.H);a.tex.needsUpdate=true;}return;}
  /* only adverts that were on screen in the last half second, each about 12 times a second, at most two per frame */
  const now=performance.now(),n=CITY.ads.length;let done=0;for(let i=0;i<n&&done<2;i++){const a=CITY.ads[(CITY.rr=((CITY.rr||0)+1)%n)];if(!a||!(now-(a.seen||0)<500)||now-(a.last||0)<80)continue;a.last=now;a.draw(a.x,CITY.t,a.W,a.H);a.tex.needsUpdate=true;done++;}}
/* a screen on a wall: a dark bezel of LED panels with seams, brackets, a little catwalk with spotlights under big ones */
function cityScreen(g,w,h,ad,x,y,z,ry,port){const s=new THREE.Group();s.position.set(x,y,z);s.rotation.y=ry;g.add(s);
  bx(s,w+.5,h+.5,.35,FRAME_M,0,0,-.18);const k=new THREE.Mesh(BOX,CITY_INK);k.scale.set(w+.66,h+.66,.5);k.position.z=-.18;s.add(k);
  const p=new THREE.Mesh(PLANE1,adMat(ad,port));p.scale.set(w,h,1);p.position.z=.005;s.add(p);
  for(let i=1;i<Math.round(w/2.5);i++)bx(s,.03,h,.02,FRAME_M,-w/2+i*w/Math.round(w/2.5),0,.012);for(let j=1;j<Math.round(h/2.5);j++)bx(s,w,.03,.02,FRAME_M,0,-h/2+j*h/Math.round(h/2.5),.012);
  for(const sx of[-1,1])bx(s,.25,h*.8,.5,FRAME_M,sx*w*.42,0,-.45);
  if(w>5){bx(s,w,.08,.9,POLE_M,0,-h/2-.6,.35);bx(s,w,.5,.04,POLE_M,0,-h/2-.36,.78);for(let i=0;i<4;i++){const lx=-w*.38+i*w*.25;cy(s,.12,.25,FRAME_M,lx,-h/2-.45,.6);sp(s,NEON_M[2],lx,-h/2-.32,.62,.09);}}
  return s;}
/* towers are built from many small parts: they're merged into one mesh per material, so a planet full of them stays quick */
function cityMerge(g,into){g.updateMatrixWorld(true);const by=into||new Map();
  g.traverse(o=>{if(!o.isMesh)return;let geo=o.geometry.clone().applyMatrix4(o.matrixWorld);if(geo.index)geo=geo.toNonIndexed();for(const k of Object.keys(geo.attributes))if(!['position','normal','uv'].includes(k))geo.deleteAttribute(k);
    if(!geo.attributes.uv)geo.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count*2),2));
    const l=by.get(o.material)||[];l.push(geo);by.set(o.material,l);});
  if(into)return into;const out=new THREE.Group();for(const[m,l]of by){const geo=mergeGeometries(l,false);if(!geo)continue;out.add(new THREE.Mesh(geo,m));}return out;}
/* ---- one tower, in its own frame (y up, base at 0): a lit shop podium, a shaft of glowing windows that steps back once or
   twice, neon on its corners and ledges, roof clutter (AC units, a water tank, masts with red lights, sometimes a helipad),
   a vertical blade sign on a corner, and its screens. o: {w,d,h,v,seed,scr:[{side,y,w,h,ad,port}],blade} ---- */
const MULL_M=std(0x59606b,.3,.8),LEDGE_M=std(0x2b2e34,.55,.5),RAIL_M=std(0x16181d,.5,.7),TANK_M=std(0x6a5a48,.8,.2),GREEN_M=std(0x2f5a34,.9,0),DISH_M=std(0xb8bcc2,.4,.5);
function towerBuild(g,o){let s=(o.seed|0)*7919+13;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  const v=(o.v||0)%TOWER_M.length,sty=v%5,m=TOWER_M[v],ne=NEON_M[towerNeon(v)],W=o.w,D=o.d,H=o.h,pod=3.6;
  if(o.lite){/* far away (another planet's sky): just the blocks and their neon */const h1=pod+(H-pod)*(.55+r()*.2),w2=W*(.72+r()*.12),d2=D*(.72+r()*.12);
    towerBox(g,W,h1,D,m,0,h1/2,0);towerBox(g,w2,H-h1,d2,m,0,(h1+H)/2,0);bx(g,W+.25,.3,D+.25,ne,0,h1,0);return;}
  /* the shop podium: lit shop fronts, a slab with neon under its edge, awnings, an entrance canopy */
  towerBox(g,W+1,pod,D+1,SHOP_M,0,pod/2,0);bx(g,W+1.4,.3,D+1.4,CONC_M,0,pod+.15,0);bx(g,W+1.5,.12,D+1.5,ne,0,pod+.36,0);
  for(const sx of[-1,1]){bx(g,W+1.2,.12,.9,POLE_M,0,pod-.4,sx*(D/2+.9));}
  bx(g,3.2,.25,2.2,FRAME_M,0,3.1,D/2+1.6);for(const sx of[-1,1])cy(g,.07,3,POLE_M,sx*1.4,1.5,D/2+2.5);bx(g,3.3,.05,.08,ne,0,2.96,D/2+2.68);
  const h1=pod+(H-pod)*(.55+r()*.2),h2=h1+(H-h1)*(.55+r()*.2),w2=W*(.72+r()*.12),d2=D*(.72+r()*.12),w3=w2*(.7+r()*.1),d3=d2*(.7+r()*.1);
  const tiers=[[W,D,pod,h1],[w2,d2,h1,h2],[w3,d3,h2,H]];
  /* something stuck on a face: f 0..3 (+z, +x, -z, -x), u along the face, y up, size (along, high, out) */
  const onFace=(w,d,f,u,y,al,hi,out,mt,gap=0)=>{const n=[[0,1],[1,0],[0,-1],[-1,0]][f],off=(f%2?w:d)/2+gap+out/2;
    return f%2?bx(g,out,hi,al,mt,n[0]*off,y,-n[0]*u):bx(g,al,hi,out,mt,n[1]*u,y,n[1]*off);};
  tiers.forEach(([w,d,y0,y1],ti)=>{const th=y1-y0;towerBox(g,w,th,d,m,0,(y0+y1)/2,0);
    /* neon on all four corners and round the top, a dark parapet, a roof */
    for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])if(ti<2||r()<.5)bx(g,.16,th,.16,ne,a*(w/2+.03),(y0+y1)/2,b*(d/2+.03));
    bx(g,w+.25,.18,d+.25,ne,0,y1,0);bx(g,w+.1,.7,d+.1,FRAME_M,0,y1+.35,0);bx(g,w-.3,.1,d-.3,ROOF_M,0,y1+.05,0);
    if(th<3)return;const floors=Math.floor(th/2.5);
    if(sty===0){/* glass: slim metal fins up every face, a slab line every second floor */
      for(let f=0;f<4;f++){const fw=f%2?d:w,n=Math.max(2,Math.round(fw/1.875));for(let i=1;i<n;i++)onFace(w,d,f,-fw/2+i*fw/n,(y0+y1)/2,.1,th,.3,MULL_M);}
      for(let k=2;k<floors;k+=2)bx(g,w+.5,.12,d+.5,LEDGE_M,0,y0+k*2.5,0);}
    else if(sty===1){/* concrete flats: balconies with railings on the long faces */
      for(const f of w>=d?[0,2]:[1,3]){const fw=f%2?d:w,nb=Math.max(1,Math.floor(fw/3.8));for(let k=1;k<floors;k+=2)for(let i=0;i<nb;i++){if(r()<.25)continue;const u=-fw/2+(i+.5)*fw/nb,y=y0+k*2.5;
        onFace(w,d,f,u,y,1.9,.14,1,CONC_M);onFace(w,d,f,u,y+.5,1.9,.9,.05,RAIL_M,.95);}}
      bx(g,w+.3,.3,d+.3,CONC_M,0,y0+.15,0);}
    else if(sty===2){/* steel: a ledge every floor, a bundle of pipes up one side */
      for(let k=1;k<floors;k++)bx(g,w+.22,.09,d+.22,LEDGE_M,0,y0+k*2.5,0);
      const f=(r()*4)|0,fw=f%2?d:w;for(let i=0;i<3;i++)onFace(w,d,f,fw*.3+i*.32,(y0+y1)/2,.22,th,.22,i===1?MULL_M:POLE_M);}
    else if(sty===3){/* old brick: an iron fire escape zigzagging down one face, a heavy cornice */
      if(ti===0){const f=0,fw=w,u=fw*.05;for(let k=1;k<floors;k++){const y=y0+k*2.5;onFace(w,d,f,u,y,3.2,.08,1.1,RAIL_M);onFace(w,d,f,u,y+.45,3.2,.06,.06,RAIL_M,1.05);
        const st=onFace(w,d,f,u+(k%2?.5:-.5),y-1.25,.08,2.8,.7,RAIL_M,.2);st.rotation.z=(k%2?1:-1)*.9;st.scale.x=.08;}}
      bx(g,w+.6,.45,d+.6,CONC_M,0,y1-.3,0);bx(g,w+.4,.2,d+.4,CONC_M,0,y0+th*.5,0);}
    else{/* megablock: AC units all over, pipes, a vertical strip of light */
      const n=Math.min(22,Math.round(floors*2.2));for(let i=0;i<n;i++){const f=(r()*4)|0,fw=f%2?d:w,u=(r()-.5)*(fw-1),y=y0+1+Math.floor(r()*floors)*2.5;onFace(w,d,f,u,y,.8,.55,.5,DISH_M);}
      for(let i=0;i<2;i++){const f=(r()*4)|0,fw=f%2?d:w;onFace(w,d,f,(r()-.5)*(fw-1),(y0+y1)/2,.18,th,.18,POLE_M);}}
    /* lines of light running up the front of the lowest block, now and then */
    if(ti===0&&r()<.45){const fw=w;for(const u of[-fw*.3,fw*.3])onFace(w,d,0,u,(y0+y1)/2,.09,th*.9,.06,ne,.02);}
    /* the roof of each block: units with fans, a garden on the lower terraces */
    const rw=ti<2?(tiers[ti+1][0]):0,rd=ti<2?(tiers[ti+1][1]):0;
    for(let k=0;k<2+(r()*3|0);k++){const ax=(r()-.5)*(w-1.8),az=(r()-.5)*(d-1.8);if(Math.abs(ax)<rw/2+.6&&Math.abs(az)<rd/2+.6)continue;
      bx(g,1+r(),.8,.8+r()*.6,ROOF_M,ax,y1+.45,az);cy(g,.3,.06,FRAME_M,ax,y1+.88,az);bx(g,.08,.08,.5,DISH_M,ax,y1+.92,az);}
    if(ti<2&&r()<.6)for(let k=0;k<4;k++){const ax=(r()<.5?-1:1)*(rw/2+(w-rw)/4),az=(r()-.5)*(d-1.2);sp(g,GREEN_M,ax,y1+.45,az,.55,.45,.55);}});
  /* the top: a water tank on legs, masts with red lights, a satellite dish, a hut for the stairs, maybe a helipad or a sign */
  if(r()<.55){const tx=w3*.22,tz=-d3*.18;for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])cy(g,.06,1.2,POLE_M,tx+a*.55,H+.6,tz+b*.55);cy(g,.9,1.7,TANK_M,tx,H+2.05,tz);sp(g,TANK_M,tx,H+2.9,tz,.92,.35,.92);
    for(let k=0;k<4;k++)cy(g,.92,.05,FRAME_M,tx,H+1.45+k*.4,tz);}
  bx(g,2,2.2,2.2,ROOF_M,-w3*.25,H+1.1,d3*.2);bx(g,.8,1.7,.05,FRAME_M,-w3*.25,H+.9,d3*.2+1.12);bx(g,2.2,.12,2.4,FRAME_M,-w3*.25,H+2.25,d3*.2);
  const masts=1+(r()*3|0);for(let k=0;k<masts;k++){const mx=(r()-.5)*w3*.6,mz=(r()-.5)*d3*.6,mh=3+r()*8;cy(g,.08,mh,POLE_M,mx,H+mh/2,mz);sp(g,RED_LAMP,mx,H+mh,mz,.2);
    for(let q=1;q<3;q++)bx(g,.9-q*.25,.04,.04,POLE_M,mx,H+mh*q/3,mz);}
  if(r()<.5){const dx=w3*.3,dz=d3*.3,dd=sp(g,DISH_M,dx,H+1.1,dz,.9,.25,.9);dd.rotation.x=-.7;dd.rotation.y=r()*6;cy(g,.08,1,POLE_M,dx,H+.5,dz);}
  if(r()<.2&&w3>5){cy(g,Math.min(w3,d3)*.42,.15,CONC_M,0,H+.2,0);bx(g,.3,.02,2,NEON_M[2],0,H+.29,0);bx(g,1.3,.02,.3,NEON_M[2],0,H+.29,0);}
  else if(r()<.4){/* a rooftop sign: a dark board on posts, outlined in neon */const sw=Math.min(w3*.8,6+r()*4),sh=1.6+r()*1.4,sy=H+1.2+sh/2,sz=d3*.35;
    for(const a of[-1,1])bx(g,.2,sy+sh/2-H,.2,POLE_M,a*sw*.4,(H+sy+sh/2)/2,sz-.3);bx(g,sw,sh,.15,FRAME_M,0,sy,sz);
    bx(g,sw,.1,.1,ne,0,sy+sh/2,sz+.1);bx(g,sw,.1,.1,ne,0,sy-sh/2,sz+.1);bx(g,.1,sh,.1,ne,-sw/2,sy,sz+.1);bx(g,.1,sh,.1,ne,sw/2,sy,sz+.1);
    const n2=NEON_M[(towerNeon(v)+2)%5];for(let i=0;i<4;i++)bx(g,sw*.15,sh*.45,.06,n2,-sw*.3+i*sw*.2,sy,sz+.1);}
  /* light boxes sticking out of the walls of the lower blocks, and strips of LED up some corners */
  {const nb=1+(r()*4|0);for(let k=0;k<nb;k++){const ti=r()<.7?0:1,[w,d,y0,y1]=tiers[ti];if(y1-y0<5)continue;const f=(r()*4)|0,fw=f%2?d:w,u=(r()-.5)*(fw-1.6),sw=.9+r()*.9,sh=sw*(.45+r()*.25),y=y0+2+r()*(y1-y0-4),out=sw*.5+.25;
    const nrm=[[0,1],[1,0],[0,-1],[-1,0]][f],off=(f%2?w:d)/2+out,px=f%2?nrm[0]*off:u,pz=f%2?-u:nrm[1]*off,rot=f%2?0:Math.PI/2,mi=(o.seed*7+k*5)%LBOX_N;
    const fr=bx(g,f%2?sw+.1:.14,sh+.1,f%2?.14:sw+.1,FRAME_M,px,y,pz);for(const sd of[1,-1]){const p=new THREE.Mesh(PLANE1,LBOX_MS[mi]);p.scale.set(sw,sh,1);p.rotation.y=rot+(sd<0?Math.PI:0);
      p.position.set(px+(f%2?0:sd*.075),y,pz+(f%2?sd*.075:0));g.add(p);}
    onFace(w,d,f,u,y+sh/2+.12,.06,.06,out+.1,POLE_M);onFace(w,d,f,u,y-sh/2-.12,.06,.06,out+.1,POLE_M);}}
  /* a hologram advert floating over the roof */
  if(r()<.3&&w3>4){const hs=Math.min(w3,d3)*(1.3+r()*.6),hy=H+2.2+hs*.3,ai=(o.seed*3)%ADS.length,hm=holoMat(ai);cy(g,.5,.4,FRAME_M,0,H+.2,0);sp(g,NEON_M[0],0,H+.45,0,.25);
    for(const a of[0,Math.PI/2]){const p=new THREE.Mesh(PLANE1,hm);p.scale.set(hs,hs*.5625,1);p.position.set(0,hy,0);p.rotation.y=a+(o.seed%3)*.4;g.add(p);}}
  /* a blade sign hanging off a corner, both sides lit */
  if(o.blade!=null){const bi=o.blade%BLADE_N,bh=Math.min(14,(h1-pod)*.7),by=pod+1.5+bh/2,c1=r()<.5?1:-1;
    const bxp=c1*(W/2+1.4),bz=D/2-1.2;bx(g,2.4,bh+.3,.35,FRAME_M,bxp,by,bz);for(const sd of[1,-1]){const p=new THREE.Mesh(PLANE1,BLADE_MS[bi]);p.scale.set(2.2,bh,1);p.position.set(bxp,by,bz+sd*.19);if(sd<0)p.rotation.y=Math.PI;g.add(p);}
    for(const yy of[by+bh*.35,by-bh*.35])bx(g,1.4,.12,.12,POLE_M,c1*(W/2+.4),yy,bz);}
  /* screens on its faces */
  for(const q of o.scr||[]){const a=[0,Math.PI/2,Math.PI,-Math.PI/2][q.side],half=(q.side%2?W:D)/2,face=q.y>h2?(q.side%2?w3:d3)/2:q.y>h1?(q.side%2?w2:d2)/2:half;
    cityScreen(g,q.w,q.h,q.ad,Math.sin(a)*(face+.45),q.y,Math.cos(a)*(face+.45),a,q.port);}}
/* a tower's screens: big landscape ones and tall portrait ones, on one or two faces */
function towerScreens(H,W,D,seed,big){let s=seed*9301+7;const r=()=>(s=(s*16807+3)%2147483647)/2147483647,out=[];
  const n=big?2+(r()*2|0):(r()<.55?1:0)+(r()<.25?1:0);for(let i=0;i<n;i++){const side=big&&i===0?0:(r()*4)|0,face=side%2?D:W,port=r()<.3;
    const w=port?Math.min(face*.55,4+r()*3):Math.min(face*.9,6+r()*(big?10:6)),h=port?w*1.8:w*.5625,y=4.2+h/2+r()*Math.max(0,H*.5-h);
    if(y+h/2>H-1)continue;if(out.some(q=>q.side===side&&Math.abs(q.y-y)<(q.h+h)/2+.6))continue;out.push({side,y,w,h,ad:(r()*(port?ADSP.length:ADS.length))|0,port});}
  return out;}
var TOWER_C=new Map(),SALE_M=new Map();
/* ---- the city's things ---- */
/* ---- the rocket car park (downtown, beside the avenue): a big deck of 36 landing bays, PARK_W × PARK_D metres, bent to the
   planet. Four rows of nine: two face the main walkway down the middle, two more the footpaths beyond them. Each bay has a
   raised landing plate with a glowing ring and a service post with its number; lamp posts along the walkways, glowing rails
   round the edge, a gate with the park's sign, a control tower with a turning radar dish, the pay booth and the sign pylon.
   Bay 1 is kept for your rocket (makeStoreWorld lands you there); the rest are for everyone else who visits: their rockets
   come and go on their own timetable (parkAnim), taking off and landing with flames (storeV 7) ---- */
var PARK_COLS=9,PARK_SP=4.2,PARK_W=PARK_COLS*PARK_SP+3.4,PARK_D=23.2,PARK_ROWS=[3.45,-3.45,9.05,-9.05],
  PARK_BAYS=PARK_ROWS.flatMap(z=>[...Array(PARK_COLS)].map((_,i)=>[(i-(PARK_COLS-1)/2)*PARK_SP,z]));
var PARK_TX=null;
function parkTex(){if(PARK_TX)return PARK_TX;const S=32,W=Math.round(PARK_W*S),H=Math.round(PARK_D*S),X=x=>(x+PARK_W/2)*S,Z=z=>(z+PARK_D/2)*S;let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const A=cityCv(W,H,(a)=>{a.fillStyle='#2a2c32';a.fillRect(0,0,W,H);
    /* poured concrete: slabs 4 m square with dark joints, each a slightly different shade, speckles and old stains */
    for(let x=0;x<W;x+=4*S)for(let z=0;z<H;z+=4*S){a.fillStyle=`rgba(${rnd()<.5?'255,255,255':'0,0,0'},${.02+rnd()*.04})`;a.fillRect(x,z,4*S,4*S);}
    for(let i=0;i<16000;i++){a.fillStyle=rnd()<.5?'#3d4048':'#16171b';a.globalAlpha=.08+rnd()*.15;const z=1+rnd()*2.5;a.fillRect(rnd()*W,rnd()*H,z,z);}a.globalAlpha=1;
    for(let i=0;i<26;i++){const r0=20+rnd()*60,g=a.createRadialGradient(0,0,0,0,0,r0);g.addColorStop(0,'rgba(8,8,10,.3)');g.addColorStop(1,'rgba(8,8,10,0)');a.save();a.translate(rnd()*W,rnd()*H);a.scale(1,.5+rnd()*.7);a.fillStyle=g;a.beginPath();a.arc(0,0,r0,0,7);a.fill();a.restore();}
    a.strokeStyle='rgba(8,8,10,.55)';a.lineWidth=3;for(let x=0;x<=W;x+=4*S){a.beginPath();a.moveTo(x,0);a.lineTo(x,H);a.stroke();}for(let z=0;z<=H;z+=4*S){a.beginPath();a.moveTo(0,z);a.lineTo(W,z);a.stroke();}
    /* the walkways: smooth darker strips */a.fillStyle='#34373f';a.fillRect(0,Z(-1.15),W,Z(1.15)-Z(-1.15));for(const zc of[6.25,-6.25])a.fillRect(0,Z(zc-.5),W,S);});
  const L=cityCv(W/2,H/2,(l)=>{l.fillStyle='#000';l.fillRect(0,0,W/2,H/2);});
  const a=A.getContext('2d'),l=L.getContext('2d');
  /* paint: drawn on the picture and (dimmer) on the light picture, so the markings glow a little in the dark */
  const paint=(fn,al=.75)=>{fn(a,1);l.save();l.scale(.5,.5);l.globalAlpha=al;fn(l,1);l.restore();};
  /* walkway edges and arrows pointing to the gate (at -x) */
  paint(x=>{x.fillStyle='#19f0ff';for(let i=0;i<W;i+=48){x.fillRect(i,Z(-1.15),26,4);x.fillRect(i,Z(1.15)-4,26,4);}
    x.fillStyle='rgba(25,240,255,.55)';for(let i=96;i<W-40;i+=8*S){const cx=i,cz=Z(0);x.beginPath();x.moveTo(cx-18,cz);x.lineTo(cx+6,cz-16);x.lineTo(cx+6,cz-6);x.lineTo(cx+26,cz-6);x.lineTo(cx+26,cz+6);x.lineTo(cx+6,cz+6);x.lineTo(cx+6,cz+16);x.closePath();x.fill();}},.5);
  paint(x=>{x.fillStyle='#ffc84a';for(const zc of[6.25,-6.25])for(let i=0;i<W;i+=40){x.fillRect(i,Z(zc)-2,22,4);}},.35);
  /* hazard stripes round the edge */
  a.save();a.beginPath();a.rect(0,0,W,H);a.rect(14,14,W-28,H-28);a.clip('evenodd');for(let i=-H;i<W+H;i+=28){a.fillStyle='#e8b81a';a.beginPath();a.moveTo(i,0);a.lineTo(i+14,0);a.lineTo(i+14-H,H);a.lineTo(i-H,H);a.fill();}a.restore();
  PARK_BAYS.forEach(([bx,bz],i)=>{const cx=X(bx),cz=Z(bz),inward=Math.abs(bz)<6?(bz>0?-1:1):(bz>0?-1:1),wz=bz+inward*2.3;
    /* scorch marks where rockets sit */const g=a.createRadialGradient(cx,cz,3,cx,cz,58);g.addColorStop(0,'rgba(5,5,6,.9)');g.addColorStop(.55,'rgba(22,16,12,.5)');g.addColorStop(1,'rgba(0,0,0,0)');a.fillStyle=g;a.beginPath();a.arc(cx,cz,58,0,7);a.fill();
    paint(x=>{x.strokeStyle='#f2f2ee';x.lineWidth=4;x.strokeRect(cx-2*S,cz-2.25*S,4*S,4.5*S);
      /* chevrons leading in from the walkway */x.strokeStyle=i===0?'#3cff9a':'#ffc84a';x.lineWidth=4;for(let k=0;k<2;k++){const zz=Z(wz)-inward*(k*.45*S);x.beginPath();x.moveTo(cx-.6*S,zz+inward*.35*S);x.lineTo(cx,zz);x.lineTo(cx+.6*S,zz+inward*.35*S);x.stroke();}
      x.save();x.translate(cx-1.55*S,cz);x.rotate(inward>0?-Math.PI/2:Math.PI/2);x.fillStyle=i===0?'#3cff9a':'#f2f2ee';x.font='900 22px system-ui';x.textAlign='center';x.textBaseline='middle';
      x.fillText('P'+(i+1)+(i===0?' · YOU':''),0,0);x.restore();});});
  const ta=cityTex(A),tl=cityTex(L);ta.anisotropy=tl.anisotropy=8;PARK_TX={a:ta,l:tl};return PARK_TX;}
var PARK_SIGN=null,PARK_GATE=null;
function parkSignMat(){if(PARK_SIGN)return PARK_SIGN;const c=cityCv(256,640,(x,w,h)=>{x.fillStyle='#08070f';x.fillRect(0,0,w,h);x.strokeStyle='#19f0ff';x.lineWidth=8;x.shadowColor='#19f0ff';x.shadowBlur=18;x.strokeRect(10,10,w-20,h-20);
    x.fillStyle='#19f0ff';x.beginPath();x.arc(w/2,120,82,0,7);x.fill();x.shadowBlur=0;x.fillStyle='#08070f';x.font='900 130px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('P',w/2,128);
    x.shadowColor='#ff3fb8';x.shadowBlur=16;x.fillStyle='#ff3fb8';x.font='900 46px system-ui';['ROCKET','PARKING'].forEach((t,i)=>x.fillText(t,w/2,268+i*58));x.shadowBlur=0;
    x.fillStyle='#ffc84a';x.font='800 26px system-ui';[PARK_BAYS.length+' BAYS','ALL GALAXIES','FREE FOR','VISITORS'].forEach((t,i)=>x.fillText(t,w/2,410+i*48));});
  PARK_SIGN=new THREE.MeshBasicMaterial({map:cityTex(c),toneMapped:false});PARK_SIGN.color.setScalar(1.4);return PARK_SIGN;}
function parkGateMat(){if(PARK_GATE)return PARK_GATE;const c=cityCv(1024,160,(x,w,h)=>{x.fillStyle='#07060e';x.fillRect(0,0,w,h);x.strokeStyle='#ff3fb8';x.lineWidth=7;x.shadowColor='#ff3fb8';x.shadowBlur=20;x.strokeRect(8,8,w-16,h-16);
    x.textAlign='center';x.textBaseline='middle';x.font='900 92px system-ui';x.fillStyle='#19f0ff';x.shadowColor='#19f0ff';x.shadowBlur=26;x.fillText('ROCKET PARK',w/2-60,h/2+4);x.shadowBlur=0;x.fillStyle='#e8fbff';x.globalAlpha=.6;x.fillText('ROCKET PARK',w/2-60,h/2+4);x.globalAlpha=1;
    x.fillStyle='#ffc84a';x.beginPath();x.arc(w-110,h/2,52,0,7);x.fill();x.fillStyle='#07060e';x.font='900 74px system-ui';x.fillText('P',w-110,h/2+4);});
  PARK_GATE=new THREE.MeshBasicMaterial({map:cityTex(c),toneMapped:false});PARK_GATE.color.setScalar(1.3);return PARK_GATE;}
const PARK_PAD_M=std(0x5b6270,.35,.8),PARK_GLASS=new THREE.MeshStandardMaterial({color:0x0c2a3a,emissive:0x1b8fb0,emissiveIntensity:.9,roughness:.08,metalness:.4}),
  PARK_OCT=(()=>{const g=new THREE.CylinderGeometry(1,1,1,8);g.rotateY(Math.PI/8);return g;})(),PARK_RING=new THREE.TorusGeometry(1,.035,4,40).rotateX(Math.PI/2);
function parkMake(rec){const g=new THREE.Group(),Rr=rec?.R||R,drop=(x,z)=>-(x*x+z*z)/(2*Rr),W2=PARK_W/2,D2=PARK_D/2;
  /* the deck, bent to the ground */const geo=new THREE.PlaneGeometry(PARK_W,PARK_D,48,28);geo.rotateX(-Math.PI/2);const pa=geo.attributes.position;
  for(let i=0;i<pa.count;i++)pa.setY(i,.07+drop(pa.getX(i),pa.getZ(i)));geo.computeVertexNormals();const T2=parkTex();
  const deck=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:T2.a,emissiveMap:T2.l,emissive:0xffffff,emissiveIntensity:1,roughness:.85,metalness:.1}));deck.receiveShadow=true;
  const st=new THREE.Group(),at=(o,x,z,y=0)=>{o.position.set(x,drop(x,z)+y,z);o.quaternion.setFromUnitVectors(new V3(0,1,0),new V3(x/Rr,1,z/Rr).normalize());st.add(o);return o;};
  /* a curb round the deck: a dark kerb with a thin glowing strip, open at the walkways */
  const gaps=[[-1.15,1.15],[5.75,6.75],[-6.75,-5.75]];
  for(let x=-W2;x<W2-.01;x+=2){const cx=x+1;for(const z of[-D2+.12,D2-.12]){const k=at(new THREE.Mesh(BOX,FRAME_M),cx,z,.1);k.scale.set(2.02,.2,.24);const n=at(new THREE.Mesh(BOX,NEON_M[0]),cx,z+(z>0?-.13:.13),.15);n.scale.set(2,.04,.03);}}
  for(let z=-D2;z<D2-.01;z+=1){const cz=z+.5;if(gaps.some(([a,b])=>cz>a-.3&&cz<b+.3))continue;for(const x of[-W2+.12,W2-.12]){const k=at(new THREE.Mesh(BOX,FRAME_M),x,cz,.1);k.scale.set(.24,.2,1.02);}}
  /* landing plates: a raised octagon of steel with a glowing ring, and a service post at the walkway end with the bay's number light */
  PARK_BAYS.forEach(([x,z],i)=>{const p=at(new THREE.Mesh(PARK_OCT,PARK_PAD_M),x,z,.1);p.scale.set(1.62,.06,1.62);
    const r=at(new THREE.Mesh(PARK_RING,i===0?NEON_M[3]:NEON_M[2]),x,z,.135);r.scale.set(1.5,1,1.5);
    const inward=z>0?-1:1,pz=z+inward*2.05,px=x+1.6;if(typeof parkDress==='function'){parkDress(at,'post',px,pz,inward>0?0:Math.PI,i,st);return;}/* 13zx-shops */const post=at(new THREE.Mesh(BOX,POLE_M),px,pz,.65);post.scale.set(.32,1.3,.32);
    const cap=at(new THREE.Mesh(BOX,FRAME_M),px,pz,1.34);cap.scale.set(.42,.08,.42);const lamp=at(new THREE.Mesh(BOX,i===0?NEON_M[3]:NEON_M[0]),px,pz+inward*.165,1.05);lamp.scale.set(.22,.3,.02);
    const hose=at(new THREE.Mesh(new THREE.TorusGeometry(.16,.035,5,12,Math.PI*1.4),RAIL_M),px+.17,pz,.55);hose.rotation.y=Math.PI/2;});
  /* lamp posts along the walkways: a pole, an arm over the path and a glowing head */
  for(let x=-W2+4;x<W2-2;x+=8)for(const[z,sd]of[[-1.35,1],[1.35,-1],[6.95,-1],[-6.95,1]]){if(Math.abs(z)>6&&((x/8|0)%2))continue;if(typeof parkDress==='function'){parkDress(at,'lamp',x,z,sd>0?0:Math.PI,1,st);continue;}
    const pl=at(new THREE.Mesh(CYL,POLE_M),x,z,2.4);pl.scale.set(.07,4.8,.07);const arm=at(new THREE.Mesh(BOX,POLE_M),x,z+sd*.45,4.75);arm.scale.set(.07,.07,.9);
    const hd=at(new THREE.Mesh(BOX,FRAME_M),x,z+sd*.9,4.7);hd.scale.set(.34,.12,.5);const lt=at(new THREE.Mesh(BOX,NEON_M[2]),x,z+sd*.9,4.63);lt.scale.set(.28,.03,.42);}
  /* the gate over the main walkway, at the -x end */
  {const x=-W2-.6;for(const z of[-1.9,1.9]){const c=at(new THREE.Mesh(BOX,FRAME_M),x,z,2.6);c.scale.set(.6,5.2,.6);const n=at(new THREE.Mesh(BOX,NEON_M[1]),x+.31,z,2.6);n.scale.set(.03,5,.12);}
    const b=at(new THREE.Mesh(BOX,FRAME_M),x,0,5.6);b.scale.set(.7,1.3,5.2);for(const sd of[1,-1]){const p=at(new THREE.Mesh(PLANE1,parkGateMat()),x+sd*.36,0,5.6);p.scale.set(4.9,.77,1);p.rotateY(sd>0?Math.PI/2:-Math.PI/2);}
    const k=at(new THREE.Mesh(BOX,CITY_INK),x,0,5.6);k.scale.set(.82,1.42,5.32);}
  /* the control tower at the far end: a stem, a glass cab with a roof, a mast with a red light (the radar dish turns, below) */
  const TX=W2+3.2,TZ=-D2+3;{const s1=at(new THREE.Mesh(CYL,CONC_M),TX,TZ,4.5);s1.scale.set(1.2,9,1.2);for(let k=0;k<4;k++){const b=at(new THREE.Mesh(CYL,FRAME_M),TX,TZ,1.5+k*2.2);b.scale.set(1.26,.18,1.26);}
    const base=at(new THREE.Mesh(CYL,FRAME_M),TX,TZ,9.1);base.scale.set(2.2,.3,2.2);const cab=at(new THREE.Mesh(CYL,PARK_GLASS),TX,TZ,10.1);cab.scale.set(2.05,1.7,2.05);
    for(let k=0;k<8;k++){const a=k/8*Math.PI*2,m=at(new THREE.Mesh(BOX,FRAME_M),TX+Math.cos(a)*2.06,TZ+Math.sin(a)*2.06,10.1);m.scale.set(.12,1.7,.12);}
    const roof=at(new THREE.Mesh(CYL,ROOF_M),TX,TZ,11.1);roof.scale.set(2.45,.35,2.45);const rn=at(new THREE.Mesh(CYL,NEON_M[1]),TX,TZ,10.94);rn.scale.set(2.47,.05,2.47);
    const mast=at(new THREE.Mesh(CYL,POLE_M),TX+1,TZ,12.6);mast.scale.set(.05,2.6,.05);const rl=at(new THREE.Mesh(SPH,RED_LAMP),TX+1,TZ,13.95);rl.scale.setScalar(.14);
    const ink=at(new THREE.Mesh(CYL,CITY_INK),TX,TZ,4.5);ink.scale.set(1.3,9.05,1.3);}
  /* the sign pylon and the pay booth */
  {const x=W2+1.4,z=D2-1.4,y=drop(x,z);cy(st,.25,9,POLE_M,x,y+4.5,z);bx(st,2.7,6.6,.5,FRAME_M,x,y+6,z);for(const s of[1,-1]){const p=new THREE.Mesh(PLANE1,parkSignMat());p.scale.set(2.5,6.25,1);p.position.set(x,y+6,z+s*.26);if(s<0)p.rotation.y=Math.PI;st.add(p);}
    const k=new THREE.Mesh(BOX,CITY_INK);k.scale.set(2.85,6.75,.6);k.position.set(x,y+6,z);st.add(k);}
  {const x=-W2-1.6,z=-4,y=drop(x,z);bx(st,2.4,2.6,2,ROOF_M,x,y+1.3,z);bx(st,2.8,.2,2.4,FRAME_M,x,y+2.7,z);bx(st,.05,.9,1.6,NEON_M[2],x+1.21,y+1.6,z);bx(st,.1,.1,2.6,NEON_M[1],x+1.4,y+2.6,z);}
  g.add(deck);if(st.userData.dress)st.userData.dress(g);g.add(cityMerge(st));
  /* the radar dish on the tower turns */
  const dish=new THREE.Group();{const d=new THREE.Mesh(new THREE.SphereGeometry(.9,16,8,0,Math.PI*2,0,Math.PI/2.6),DISH_M);d.rotation.x=-Math.PI/2+.5;d.position.z=.3;dish.add(d);
    const arm=new THREE.Mesh(CYL,POLE_M);arm.scale.set(.06,.8,.06);arm.position.y=-.4;dish.add(arm);}
  dish.position.set(TX-.8,drop(TX,TZ)+12.25,TZ);g.add(dish);
  /* the visitors' rockets: one holder per bay, standing upright on the planet there */
  const bays=PARK_BAYS.map(([x,z],i)=>{const h=new THREE.Group();h.position.set(x,drop(x,z)+.07,z);h.quaternion.setFromUnitVectors(new V3(0,1,0),new V3(x/Rr,1,z/Rr).normalize());g.add(h);
    const fl=new THREE.Group(),f1=new THREE.Mesh(new THREE.ConeGeometry(.22,.9,12),new THREE.MeshBasicMaterial({color:0xffa23a,transparent:true,opacity:.85,toneMapped:false})),f2=new THREE.Mesh(new THREE.ConeGeometry(.12,.55,10),new THREE.MeshBasicMaterial({color:0xfff2a0,toneMapped:false}));
    f1.rotation.x=f2.rotation.x=Math.PI;f1.position.y=-.45;f2.position.y=-.3;fl.add(f1,f2);fl.visible=false;h.add(fl);return{h,fl,rk:null,kind:null};});
  g.userData.anim=t=>{dish.rotation.y=t*.9;parkAnim(bays,t);};parkAnim(bays,0);return g;}
const PARK_KIND=['patched','intact','big','intact'];
function parkHash(n){const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);}
function parkAnim(bays,t){for(let j=1;j<bays.length;j++){const B=bays[j],P=70+parkHash(j)*90,tt=t+parkHash(j+31)*P,c=Math.floor(tt/P),u=tt-c*P;
  const occ=k=>parkHash(j*97+k*13.7)<.5,kind=k=>PARK_KIND[Math.floor(parkHash(j*7.3+k*29.1)*PARK_KIND.length)];
  let show=null,y=0,fire=0;if(u<P-20){if(occ(c))show=kind(c);}else if(u<P-12){if(occ(c)){const s=u-(P-20);show=kind(c);y=1.1*s*s;fire=1;}}
  else if(u>=P-8){if(occ(c+1)){const s=P-u;show=kind(c+1);y=1.1*s*s;fire=1;}}
  if(show&&B.kind!==show){if(B.rk)B.h.remove(B.rk);B.rk=rocketModel(show);B.rk.position.y=.33;B.h.add(B.rk);B.kind=show;}
  if(B.rk){B.rk.visible=!!show&&y<90;B.rk.position.y=.33+y;}B.fl.visible=!!(show&&fire&&y<90);if(B.fl.visible){B.fl.position.y=.33+y;const k=.85+Math.random()*.3;B.fl.scale.set(k,k*(1+Math.min(1,y/6)),k);}}}
const CITY_ITEMS=[
  /* a tower round a plaza: rec.h height, rec.w/rec.d size, rec.v colours, rec.scr screens, rec.blade a sign */
  {id:'ctower',name:'Tower',cat:'city',th:'desert',city:1,price:0,make(rec){/* drawn with the rest of the skyline (skyGroup), instanced */return new THREE.Group();}},
  /* a giant billboard on a truss tower */
  {id:'cboard',name:'Billboard',cat:'city',th:'desert',city:1,price:0,make(rec){const g=new THREE.Group(),w=rec?.w||10,h=rec?.h||5.6,y=rec?.by||6;
    for(const x of[-w*.3,w*.3]){bx(g,.5,y,.5,POLE_M,x,y/2,-.4);for(let k=0;k<Math.floor(y/1.5);k++){const b=bx(g,.06,1.9,.06,POLE_M,x,k*1.5+.75,-.4);b.rotation.z=k%2?.7:-.7;}const kk=new THREE.Mesh(BOX,CITY_INK);kk.scale.set(.62,y,.62);kk.position.set(x,y/2,-.4);g.add(kk);}
    cityScreen(g,w,h,rec?.ad||0,0,y+h/2,0,0);return cityMerge(g);}},
  /* a hologram sign in front of an empty lot: its size and price, glowing */
  {id:'csale',name:'For sale sign',cat:'city',th:'desert',city:1,price:0,make(rec){const g=new THREE.Group();cy(g,.06,1.3,POLE_M,0,.65,0);
    const key=`${rec?.w||3}x${rec?.hh||3}x${rec?.price||0}`;let sm=SALE_M.get(key);if(!sm){
    const c=cityCv(256,160,(x,w,h)=>{x.fillStyle='rgba(6,20,26,.92)';x.fillRect(0,0,w,h);x.strokeStyle='#3cff9a';x.lineWidth=6;x.strokeRect(5,5,w-10,h-10);
      x.fillStyle='#3cff9a';x.font='900 36px system-ui';x.textAlign='center';x.fillText('FOR SALE',w/2,50);x.fillStyle='#fff';x.font='800 26px system-ui';
      x.fillText(`${rec?.w||3} × ${rec?.hh||3} lot · ₵${fmt(rec?.price||0)}`,w/2,92);x.fillStyle='#ffd84a';x.font='700 20px system-ui';x.fillText('right click to buy',w/2,130);});
    /* readable from both sides (a double-sided plane would show it mirrored from behind); one picture per size, shared */sm=new THREE.MeshBasicMaterial({map:cityTex(c),toneMapped:false,transparent:true,opacity:.95});SALE_M.set(key,sm);}
    for(const r of[0,Math.PI]){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1),sm);p.position.set(0,1.75,r?-.045:.005);p.rotation.y=r;g.add(p);}
    const k=new THREE.Mesh(BOX,CITY_INK);k.scale.set(1.66,1.06,.03);k.position.set(0,1.75,-.02);g.add(k);return cityMerge(g);}},
  /* the rocket car park downtown */
  {id:'cpark',name:'Rocket car park',cat:'city',th:'desert',city:1,price:0,make(rec){return parkMake(rec);}},
  /* (old saves only: the desert's cacti) */
  {id:'cactus',name:'Cactus',cat:'city',th:'desert',city:1,price:0,make(rec){const g=new THREE.Group();return g;}}];
for(const x of CITY_ITEMS){ITEMS.push(x);ITEM_BY[x.id]=x;}
Object.assign(RAD,{cpark:.2,ctower:.2,cboard:.6,csale:.3,cactus:.01});
/* ---- the skyline: all the towers that fill the planet between the avenues. They aren't things in the world's list
   (there are over a thousand): st.sky holds them compactly, they're built into a few merged meshes per patch of the planet
   when you arrive, and you bump into them through cityPen (11's fpBlocked). Towers round the plazas are ordinary
   'ctower' things, and bump the same way ---- */
var CSKY={g:null,for:null,grid:new Map(),cell:14};
function skyUnpack(t){return{p:new V3(t[0],t[1],t[2]).normalize(),a:t[3],w:t[4],d:t[5],h:t[6],v:t[7],seed:t[8],scr:t[9]?towerScreens(t[6],t[4],t[5],t[8],false):[],blade:t[10]};}
/* the merged skyline of a world's towers (on its own planet's frame); cull: leave out what faces away (far-off copies) */
function skyGroup(sky,Rr,cull,lite,items){const bins=new Map(),mw=new THREE.Matrix4();
  const specs=(sky||[]).map(skyUnpack);
  /* the plaza towers ('ctower' things) are drawn the same way */
  for(const it of Object.values(items||{}))if(it.type==='ctower'){const p=new V3(...it.p).normalize(),f=new V3(...it.f),e0=basisAt(p)[0];
    specs.push({p,a:Math.atan2(new V3().crossVectors(e0,f).dot(p),e0.dot(f))-Math.PI/2,w:it.w||8,d:it.d||it.w||8,h:it.h||30,v:it.v||0,seed:it.seed||0,scr:it.scr||[],blade:it.blade});}
  /* on its own planet the skyline is cut into 54 patches (each side of a cube, 3×3), each with a full and a plain far version:
     skyCull (every frame) hides patches below your horizon and swaps far ones for the plain version. Far-off copies: one batch per material */
  const cells=new Map();
  const addTo=(ck,lod,g)=>g.traverse(m=>{if(!m.isMesh)return;const k=ck+'|'+lod+'|'+m.geometry.uuid+'|'+m.material.uuid;let b=bins.get(k);if(!b){b={geo:m.geometry,mat:m.material,a:[],ck,lod};bins.set(k,b);}for(const v of m.matrixWorld.elements)b.a.push(v);});
  for(const o of specs){if(cull&&o.p.y<MINI_CULL-.05)continue;if(lite){o.lite=1;o.scr=[];}
    const e=basisAt(o.p)[0].applyAxisAngle(o.p,o.a),ez=new V3().crossVectors(e,o.p).normalize(),place=g=>{g.matrix.makeBasis(e,o.p,ez).setPosition(o.p.clone().multiplyScalar(Rr-.05));g.matrixAutoUpdate=false;g.updateMatrixWorld(true);};
    const g=new THREE.Group();towerBuild(g,o);place(g);
    if(lite){addTo(0,0,g);continue;}
    const ax=Math.abs(o.p.x)>Math.abs(o.p.y)?(Math.abs(o.p.x)>Math.abs(o.p.z)?0:2):(Math.abs(o.p.y)>Math.abs(o.p.z)?1:2),m=Math.abs(o.p.getComponent(ax)),a1=(ax+1)%3,a2=(ax+2)%3;
    const iu=Math.min(2,Math.floor((o.p.getComponent(a1)/m+1)/2*3)),iv=Math.min(2,Math.floor((o.p.getComponent(a2)/m+1)/2*3)),ck=((ax*2+(o.p.getComponent(ax)>0?1:0))*9+iu*3+iv)+1;
    let C=cells.get(ck);if(!C){C={dirs:[],h:0};cells.set(ck,C);}C.dirs.push(o.p.clone());C.h=Math.max(C.h,o.h+10);/* rooftop signs and holograms stand above the roof */
    addTo(ck,0,g);const gl=new THREE.Group();towerBuild(gl,Object.assign({},o,{lite:1,scr:[]}));place(gl);addTo(ck,1,gl);}
  /* each patch: its middle, how wide it is (an angle) and its tallest tower */
  for(const C of cells.values()){const c=new V3();C.dirs.forEach(d=>c.add(d));c.normalize();let a=0;for(const d of C.dirs)a=Math.max(a,d.angleTo(c));C.c=c;C.a=a+.03;delete C.dirs;}
  const out=new THREE.Group();out.userData.cells=cells;for(const b of bins.values()){const n=b.a.length/16,im=new THREE.InstancedMesh(b.geo,b.mat,n);im.instanceMatrix.array.set(b.a);im.instanceMatrix.needsUpdate=true;
    im.computeBoundingSphere();im.receiveShadow=true;if(!lite){im.userData.noShadow=1;im.userData.recvShadow=1;im.userData.cell=cells.get(b.ck);im.userData.lod=b.lod;}/* shadows come from box stand-ins near you (litTowerShadows, 13e) */out.add(im);}return out;}
/* what you can see from the camera: things past the planet's edge (below your horizon) aren't drawn. hz(c): the angle round the
   planet from the point under the camera to its horizon; something h metres tall stays in view up to hz + acos(R/(R+h)) beyond */
var SKY_FULL=130;
function hzAngle(r){return Math.acos(Math.min(1,R/Math.max(r,R)));}
function skyCull(){if(!CSKY.g)return;const cp=camera.position,rc=cp.length(),cu=cp.clone().divideScalar(rc||1),hc=hzAngle(rc);
  for(const im of CSKY.g.children){const C=im.userData.cell;if(!C)continue;
    if(C.f!==CSKY.frame){C.f=CSKY.frame;const ang=Math.acos(Math.max(-1,Math.min(1,cu.dot(C.c))));C.vis=ang-C.a<hc+hzAngle(R+C.h)+.02;
      const near=Math.max(0,ang-C.a)*R;C.full=C.vis&&Math.hypot(near,Math.max(0,rc-R-C.h))<SKY_FULL;}
    im.visible=C.vis&&(im.userData.lod===1?!C.full:C.full);}
  CSKY.frame=(CSKY.frame||0)+1;}
function skyAddBox(c,a,w,d){/* a footprint for bumping into: centre, its axis along the ground, half sizes */const e=basisAt(c)[0].applyAxisAngle(c,a),ez=new V3().crossVectors(c,e).normalize();
  const B={c:c.clone(),e,ez,hw:w/2+.6,hd:d/2+.6},s=CSKY.cell,k=(v)=>Math.floor(v*R/s);
  const key=[k(c.x),k(c.y),k(c.z)].join(',');const l=CSKY.grid.get(key)||[];l.push(B);CSKY.grid.set(key,l);}
function skyMount(){skyUnmount();CSKY.for=state;CSKY.grid.clear();if(!state.sky)return;
  CSKY.g=skyGroup(state.sky,R,false,false,state.items);scene.add(CSKY.g);for(const t of state.sky){const p=new V3(t[0],t[1],t[2]).normalize();skyAddBox(p,t[3],t[4]+1,t[5]+1);}
  for(const it of Object.values(state.items))if(it.type==='ctower'){const p=new V3(...it.p).normalize(),f=new V3(...it.f),e0=basisAt(p)[0];let a=Math.atan2(new V3().crossVectors(e0,f).dot(p),e0.dot(f))-Math.PI/2;skyAddBox(p,a,(it.w||8)+1,(it.d||it.w||8)+1);}}
function skyUnmount(){if(CSKY.g){scene.remove(CSKY.g);CSKY.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();});}CSKY.g=null;CSKY.for=null;CSKY.grid.clear();}
function skyTick(){const on=storeHere();if(on&&CSKY.for!==state)skyMount();else if(!on&&CSKY.for)skyUnmount();}
/* how far d (a direction) is inside a tower, 0 if outside. The grid cells are bigger than any tower's half size, so the
   neighbouring cells are enough */
function cityPen(d){if(!CSKY.for||!CSKY.grid.size)return 0;const s=CSKY.cell,k=v=>Math.floor(v*R/s),x0=k(d.x),y0=k(d.y),z0=k(d.z);let pen=0;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let q=-1;q<=1;q++){const l=CSKY.grid.get((x0+i)+','+(y0+j)+','+(z0+q));if(!l)continue;
    for(const B of l){if(d.dot(B.c)<.9)continue;const v=d.clone().sub(B.c).multiplyScalar(R),x=Math.abs(v.dot(B.e)),z=Math.abs(v.dot(B.ez));if(x<B.hw&&z<B.hd)pen=Math.max(pen,Math.min(B.hw-x,B.hd-z));}}
  return pen;}
/* ---- making the planet ---- */
function storeState(){let st=null;try{st=fixUp(STORE.get(SKEY));}catch(e){}if(!st||!st.storeV||st.storeV<7){/* v7: the rocket car park got bigger (36 bays) *//* v4: the desert became a city all round; v5: fewer towers, many more lots, the rocket car park; v6: bigger lots (4×4 to 10×10). It's made anew.
  From v5 on, a lot you'd bought stays where it was with everything on it (storeKeepLot); before that it's paid back. Your credits and storage there carry over */
  const old=st;st=makeStoreWorld();const mine=old&&old.storeV>=5&&Object.keys(old.lots||{}).find(k=>old.lots[k].owner==='you');
  if(old){st.storage=Object.assign({},old.storage||{});st.credits=old.credits||0;}
  if(mine){storeKeepLot(st,old,mine);setTimeout(()=>toast(old.storeV>=6?'The market planet\'s rocket car park was rebuilt bigger · your own lot and everything on it stayed':'The market planet\'s lots for sale got bigger · your own lot and everything on it stayed',true),2500);}
  else if(old){const mine=Object.values(old.lots||{}).find(L=>L.owner==='you'),back=mine?.price||0;st.credits=(old.credits||0)+back;if(back)setTimeout(()=>toast(`The Corner Store planet was rebuilt · your lot is gone and its ₵${fmt(back)} were paid back`,true),2500);}
  if(profile.storeLot){delete profile.storeLot;saveProfile();}try{STORE.set(SKEY,st);}catch(e){}}
  /* no rocks, bushes, trees, sticks or pebbles in the city (older saves had them sprinkled about) */
  if(st){let gone=0;for(const[k,x]of Object.entries(st.items||{}))if(!x.lot&&['pine','boulder','wplant','stick','pebble','flowers'].includes(x.type)&&!x.placed&&!x.owner){delete st.items[k];gone++;}
    st.nature=st.plants=st.loose=1;if(gone)try{STORE.set(SKEY,st);}catch(e){}}
  if(st&&st.shopsV!==1){storeShops(st);try{STORE.set(SKEY,st);}catch(e){}}
  if(st&&st.bergV!==1){bergPlace(st);/* the lake with the iceberg (13c2), once for every save */try{STORE.set(SKEY,st);}catch(e){}}return st;}
function LOT_PRICE(w,h){return w*h*120;}
/* a big planet, 300 m across (STORE_SIZE), a city all the way round: five avenues circle it, districts sit where two cross
   (a plaza ringed by tall towers wearing giant screens, Times Square style, with lots for sale round it), and towers fill
   every block in between. The first district is downtown, where you land, with the most lots */
var STORE_SIZE=300;
function makeStoreWorld(){const size=STORE_SIZE,s={v:2,storeV:7,size,theme:'desert',name:'Intergalactic Corner Store',credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{},
    water:{v:6,lakes:[],rivers:[],target:0},sky:[]},keep=R;R=size/2;
  try{let n=0;let seed=4242;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    const put=(type,p,f,extra={})=>{const ff=f.clone().addScaledVector(p,-f.dot(p)).normalize();s.items['c'+(n++)]={type,p:p.toArray(),f:ff.toArray(),placed:1,...extra};};
    const move=(p,dirT,m)=>{const ax=new V3().crossVectors(p,dirT).normalize();return p.clone().applyAxisAngle(ax,m/R).normalize();};
    const toward=(p,q)=>{const t=q.clone().sub(p);t.addScaledVector(p,-t.dot(p));return t.lengthSq()<1e-12?basisAt(p)[0]:t.normalize();};
    const dist=(a,b)=>a.angleTo(b)*R,road=AVE_ROAD+AVE_WALK;
    const around=(c,r0,r1,step)=>{const e=basisAt(c)[0],out=[];for(let r=r0;r<=r1;r+=step){const k=Math.max(6,Math.round(2*Math.PI*r/step));for(let i=0;i<k;i++)out.push(move(c,e.clone().applyAxisAngle(c,(i+(r%2)*.5)/k*Math.PI*2),r));}return out;};
    const towers=[],lots=[];let lid=0;
    /* districts: where two avenues cross, well apart */
    const cross=[];for(let i=0;i<CITY_AVE.length;i++)for(let j=i+1;j<CITY_AVE.length;j++){const c=new V3().crossVectors(CITY_AVE[i],CITY_AVE[j]).normalize();cross.push(c,c.clone().negate());}
    const centres=[];for(const c of cross){if(centres.length>=7)break;if(centres.some(q=>dist(q,c)<95))continue;centres.push(c);}
    /* lots for sale: 4×4 tiles at the smallest, up to 10×10 (storeV 6) */
    const ringR=24,SIZES=[[[10,10],[9,10],[9,9],[8,10],[8,8],[8,8],[7,9],[7,8],[7,7],[6,8],[6,7],[6,6],[6,6],[5,7],[5,6],[5,5],[5,5],[4,6],[4,5],[4,4],[4,4],[4,4]],
      [[10,10],[8,9],[8,8],[7,8],[7,7],[6,7],[6,6],[6,6],[5,6],[5,5],[5,5],[4,5],[4,4],[4,4]]];
    /* the rocket car park: a deck of 12 bays beside an avenue (PARK_* sizes), off the avenues and clear of the plaza.
       Your rocket lands in bay 1 (s.landing); the others are for everyone else who visits ('cpark' draws their rockets) */
    const park=(P0,ax0)=>{for(const[dirSign,sideSign]of[[1,1],[1,-1],[-1,1],[-1,-1],[1,1]]){const ax=ax0.clone().multiplyScalar(dirSign),a=move(P0,ax,ringR+30),
        side=new V3().crossVectors(a,toward(a,P0)).normalize().multiplyScalar(sideSign),c=move(a,side,AVE_ROAD+AVE_WALK+PARK_D/2+.8);
        const ez=toward(c,a),ex=new V3().crossVectors(c,ez).normalize(),at=(x,z)=>c.clone().multiplyScalar(R).addScaledVector(ex,x).addScaledVector(ez,z).normalize();
        const corners=[at(-PARK_W/2,-PARK_D/2),at(PARK_W/2,-PARK_D/2),at(-PARK_W/2,PARK_D/2-.5),at(PARK_W/2,PARK_D/2-.5)];
        if(corners.some(q=>aveDist(q)<AVE_ROAD+AVE_WALK-.2)||towers.some(([q,r])=>dist(q,c)<r+PARK_W/2+1))continue;
        put('cpark',c,ez,{R});towers.push([c,PARK_W/2+1]);s.park={c:c.toArray(),ex:ex.toArray(),ez:ez.toArray()};
        s.bays=PARK_BAYS.map(([x,z])=>at(x,z).toArray().map(v=>Math.round(v*1e5)/1e5));s.landing=s.bays[0];return;}
      s.landing=move(P0,ax0,ringR+16).toArray();};
    centres.forEach((P0,di)=>{/* the gate faces down one of the avenues through it */let ax0=null;for(const a of CITY_AVE)if(Math.abs(P0.dot(a))<.02){ax0=new V3().crossVectors(a,P0).normalize();break;}if(!ax0)ax0=basisAt(P0)[0];
      /* Times Square: tall towers round the plaza wearing giant screens, leaving the avenues open */
      for(let k=0;k<16;k++){const dirT=ax0.clone().applyAxisAngle(P0,(k+.5)/16*Math.PI*2),p=move(P0,dirT,ringR+5);if(aveDist(p)<road+5)continue;if(towers.some(([q,r])=>dist(q,p)<r+5))continue;
        const W=8+rnd()*3,H=34+rnd()*22,sd=(di*31+k*7)|0,scr=towerScreens(H,W,W,sd,true);put('ctower',p,toward(p,P0),{v:(k+di)%TOWER_M.length,w:W,d:W,h:H,seed:sd,scr,blade:rnd()<.6?(k+di)%BLADE_N:null});towers.push([p,W*.75]);}
      /* billboards on truss towers either side of the way in */
      {const gate=move(P0,ax0,ringR-6);for(const sgn of[-1,1]){const side=new V3().crossVectors(P0,ax0).normalize().multiplyScalar(sgn),p=move(gate,side,AVE_ROAD+AVE_WALK+2);
        put('cboard',p,toward(p,P0).negate().applyAxisAngle(p,sgn*.5),{ad:(sgn<0?0:3+di)%ADS.length,w:11,h:6.2,by:7});towers.push([p,2]);}
      }
      /* downtown: the rocket car park, beside the avenue a little way out from the plaza */
      if(di===0)park(P0,ax0);
      for(let k=0;k<8;k++){const dirT=ax0.clone().applyAxisAngle(P0,(k+.5)/8*Math.PI*2+.3),p=move(P0,dirT,9);if(aveDist(p)<AVE_ROAD+1)continue;put(k%3===0?'vend':k%3===1?'lamp':'holo',p,toward(p,P0));}
      /* its lots for sale, biggest first, between the plaza towers and the blocks round them */
      const cand=around(P0,ringR+12,ringR+64,3.2).sort((a,b)=>dist(a,P0)-dist(b,P0));
      for(const[w,h]of SIZES[di?1:0]){const rl=T*Math.hypot(w,h)/2;
        for(const c of cand){if(dist(c,P0)<ringR+8+rl)continue;if(lots.some(([q,r])=>dist(q,c)<r+rl+3.5)||towers.some(([q,r])=>dist(q,c)<r+rl+2))continue;if(aveDist(c)<road+rl+1)continue;
          const ez=toward(c,P0),ex=new V3().crossVectors(c,ez).normalize();const sign=move(c,ez,h*T/2+1.3);if(aveDist(sign)<AVE_ROAD+.5)continue;
          const id='plot'+(++lid);s.lots[id]={c:c.toArray(),ex:ex.toArray(),w,h,sale:1,price:LOT_PRICE(w,h)};lots.push([c,rl]);
          put('csale',sign,ez,{sale:id,w,hh:h,price:LOT_PRICE(w,h)});break;}}});
    /* more lots along the avenues between the districts, facing the street */
    {const AV_SIZES=[[4,4],[4,4],[4,5],[5,5],[5,6],[6,6],[4,6],[6,7],[7,7],[6,8],[8,8],[8,10],[10,10]];
      for(const A of CITY_AVE){const u=new V3(Math.abs(A.x)<.9?1:0,Math.abs(A.x)<.9?0:1,0).cross(A).normalize(),v2=new V3().crossVectors(A,u),steps=Math.round(2*Math.PI*R/19);
        for(let k=0;k<steps;k++){const th=k/steps*2*Math.PI,q=u.clone().multiplyScalar(Math.cos(th)).addScaledVector(v2,Math.sin(th));
          for(const sg of[-1,1]){if(rnd()<.55)continue;const[w,h]=AV_SIZES[(rnd()*AV_SIZES.length)|0],rl=T*Math.hypot(w,h)/2,dirA=A.clone().multiplyScalar(sg);
            const c=move(q,dirA,road+T*h/2+1.2);if(centres.some(P=>dist(P,c)<ringR+14+rl))continue;
            if(lots.some(([q2,r])=>dist(q2,c)<r+rl+3)||towers.some(([q2,r])=>dist(q2,c)<r+rl+2))continue;if(aveDist(c)<road+T*h/2+.6)continue;
            /* no other avenue running through its corners */const ez=toward(c,q),ex=new V3().crossVectors(c,ez).normalize();
            if([[-1,-1],[1,-1],[-1,1],[1,1]].some(([a,b])=>aveDist(c.clone().multiplyScalar(R).addScaledVector(ex,a*w*T/2).addScaledVector(ez,b*h*T/2).normalize())<road+.4))continue;
            const sign=move(c,ez,h*T/2+1.3);const id='plot'+(++lid);s.lots[id]={c:c.toArray(),ex:ex.toArray(),w,h,sale:1,price:LOT_PRICE(w,h)};lots.push([c,rl]);
            put('csale',sign,ez,{sale:id,w,hh:h,price:LOT_PRICE(w,h)});}}}}
    /* the skyline: blocks of towers everywhere else, off the avenues, the plazas and the lots; taller near the districts */
    const N=1500;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,rr=Math.sqrt(1-y*y),a=i*2.39996,p=new V3(Math.cos(a)*rr,y,Math.sin(a)*rr);
      const W=6+rnd()*3.5,D=6+rnd()*3.5,half=Math.hypot(W,D)/2;if(aveDist(p)<road+half)continue;
      if(centres.some(c=>dist(c,p)<ringR+12+half))continue;if(lots.some(([q,r])=>dist(q,p)<r+half+3))continue;if(towers.some(([q,r])=>dist(q,p)<r+half+1))continue;if(rnd()<.18)continue;
      if(s.landing&&dist(new V3(...s.landing),p)<10)continue;
      const near=Math.min(...centres.map(c=>dist(c,p))),H=14+rnd()*16+Math.max(0,24-near*.25)*rnd();
      /* face along the nearest avenue */let best=null,bd=1e9;for(const q of CITY_AVE){const dd=Math.abs(p.dot(q));if(dd<bd){bd=dd;best=q;}}const along=new V3().crossVectors(best,p).normalize(),e0=basisAt(p)[0],ang=Math.atan2(new V3().crossVectors(e0,along).dot(p),e0.dot(along));
      const r4=v=>Math.round(v*1e4)/1e4,sd=(i*13+7)|0;s.sky.push([r4(p.x),r4(p.y),r4(p.z),r4(ang),r4(W),r4(D),Math.round(H*10)/10,i%TOWER_M.length,sd,rnd()<.45?1:0,rnd()<.3?(i%BLADE_N):null]);}
  }finally{R=keep;}return s;}
/* ---- owning a lot ---- */
function storeHere(){return typeof state!=='undefined'&&!!state&&state.visit==='store';}
function storeMine(){return storeHere()?Object.keys(state.lots||{}).find(k=>state.lots[k].owner==='you')||null:null;}
/* building is only for your own lot here */
function storeBlocks(lot){return storeHere()&&(!lot||state.lots[lot]?.owner!=='you');}
var storeBypass=false,storeLen=0;
/* after each change on this planet: anything that touched something other than your lot is put back */
function storeCheck(){if(!storeHere()||storeBypass){storeLen=undoStack.length;return true;}
  if(undoStack.length<=storeLen){storeLen=undoStack.length;return true;}storeLen=undoStack.length;
  let prev;try{prev=JSON.parse(undoStack[undoStack.length-1]);}catch(e){return true;}
  const mine=storeMine(),lotOfKey=k=>k.split('|')[0],okRec=(r,k,kind)=>{if(!r)return true;if(kind==='lots')return false;
    if(kind==='items'){if(!r.lot){const d=ITEM_BY[r.type];return r.type==='wreck'||(d&&d.cat==='wild'&&!d.city);}return r.lot===mine;}
    return (r.lot||lotOfKey(k))===mine;};
  let bad=false;for(const kind of['lots','walls','floors','items','doors','windows']){const A=prev[kind]||{},B=state[kind]||{};
    for(const k of new Set([...Object.keys(A),...Object.keys(B)])){const a=A[k],b=B[k];if(JSON.stringify(a)===JSON.stringify(b))continue;
      if(kind==='doors'||kind==='windows'){if(lotOfKey(k)!==mine)bad=true;}else if(!okRec(a,k,kind)||!okRec(b,k,kind))bad=true;if(bad)break;}if(bad)break;}
  if(!bad)return true;
  const visit=state.visit;Object.assign(state,prev,{visit});undoStack.pop();storeLen=undoStack.length;rebuild();
  toast(mine?'You can only build on your own lot':'Buy a lot first · walk up to a FOR SALE sign and right click');return false;}
/* walking up to a FOR SALE sign and pressing E */
function storeSignNear(){if(!storeHere()||!fp)return false;let best=null,bd=3.2;
  for(const[k,it]of Object.entries(state.items)){if(it.type!=='csale')continue;const d=new V3(...it.p).distanceTo(fp.p)*R;if(d<bd){bd=d;best=[k,it];}}
  if(!best)return false;const[k,it]=best,L=state.lots[it.sale];if(!L){return false;}
  const mine=storeMine();if(mine){toast(`You already own a lot here · one each (yours is the ${state.lots[mine].w} × ${state.lots[mine].h})`);return true;}
  try{document.exitPointerLock();}catch(e){}
  $('buyTxt').innerHTML=`A <b>${L.w} × ${L.h}</b> lot (${L.w*L.h} tiles) for <b>₵${fmt(L.price)}</b>.<br>You can own one lot on this planet, and build your store on it.`;
  $('buyLot').hidden=false;$('buyYes').onclick=()=>{$('buyLot').hidden=true;storeBuy(it.sale,k);try{lockPointer();}catch(e){}};$('buyNo').onclick=()=>{$('buyLot').hidden=true;try{lockPointer();}catch(e){}};$('buyYes').focus();return true;}
function storeBuy(lid,signKey){const L=state.lots[lid];if(!L||L.owner||storeMine())return;
  if(!DEV_CREDITS&&state.credits<L.price)return toast(`Not enough credits · this lot costs ₵${fmt(L.price)}`);
  storeBypass=true;try{begin();changed();if(!DEV_CREDITS)state.credits-=L.price;L.owner='you';delete L.sale;delete state.items[signKey];removeObj('items',signKey);profile.storeLot=lid;saveProfile();try{xpGain(20);}catch(e){}rebuild();commit();}finally{storeBypass=false;storeLen=undoStack.length;}
  try{[523,659,784,1046].forEach((f,i)=>tone(f,f,.14,'square',.05,i*.09));}catch(e){}toast(`The ${L.w} × ${L.h} lot is yours! Press B to build your store on it`,true);}
/* do you own a lot there (for the rocket screen's card), without loading the planet */
function storeLotOwned(){if(storeHere())return!!storeMine();return!!profile.storeLot;}

/* ---------- the Neon City branch of the skill tree (K): things from the market planet to build at home. LED light bars
   and arches, a vending machine (earns a little), LED screens playing the city's adverts, elevated highway sections and a
   ramp, and a store front (earns the most), the furthest out. Built here because they use the city's own materials ---------- */
var XSHOP_N=['NOODLES','24/7','RAMEN','PARTS','ARCADE','SUSHI','BAR','TECH'],XSHOP_C=['#ff3fb8','#19f0ff','#ffc84a','#3cff9a','#9a6bff','#ff7a2a'];
const glowM=c=>{const m=new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(2.2),toneMapped:false});return m;};
var XVEND_TX=null;
function xvendTex(){if(XVEND_TX)return XVEND_TX;const c=cityCv(256,512,(x,w,h)=>{x.fillStyle='#0c1424';x.fillRect(0,0,w,h);x.fillStyle='#19f0ff';x.fillRect(0,0,w,64);x.fillStyle='#04121a';x.font='900 40px system-ui';x.textAlign='center';x.fillText('COLA',w/2,46);
    const cols=['#ff3a2e','#3cff9a','#ffc84a','#ff3fb8','#7fd6ff'];for(let r=0;r<5;r++){x.fillStyle='rgba(180,220,255,.14)';x.fillRect(12,80+r*72,w-24,62);for(let k=0;k<5;k++){x.fillStyle=cols[(r+k)%5];x.beginPath();x.roundRect(22+k*44,88+r*72,30,48,6);x.fill();x.fillStyle='rgba(255,255,255,.5)';x.fillRect(27+k*44,92+r*72,5,38);}
      x.fillStyle='#e8f6ff';x.fillRect(12,140+r*72,w-24,4);}});XVEND_TX=cityTex(c);return XVEND_TX;}
var XHWY_TX=null;
function xhwyTex(){if(XHWY_TX)return XHWY_TX;const c=cityCv(256,512,(x,w,h)=>{x.fillStyle='#24262b';x.fillRect(0,0,w,h);for(let i=0;i<4000;i++){x.fillStyle=Math.random()<.5?'#33363c':'#18191c';x.globalAlpha=.3;x.fillRect(Math.random()*w,Math.random()*h,2,2);}x.globalAlpha=1;
    x.fillStyle='#e8e4d8';x.fillRect(14,0,6,h);x.fillRect(w-20,0,6,h);x.fillStyle='#ffc84a';for(let y=0;y<h;y+=64)x.fillRect(w/2-4,y,8,36);});XHWY_TX=cityTex(c);XHWY_TX.wrapT=THREE.RepeatWrapping;return XHWY_TX;}
var XSHOP_TX={};
function xshopTex(i){const k=i%XSHOP_N.length;if(XSHOP_TX[k])return XSHOP_TX[k];const col=XSHOP_C[k%XSHOP_C.length];const c=cityCv(512,384,(x,w,h)=>{
    const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffe2b0');g.addColorStop(1,'#b8662a');x.fillStyle=g;x.fillRect(0,0,w,h);
    /* shelves and goods inside */for(let r=0;r<3;r++){x.fillStyle='#5a3a22';x.fillRect(0,90+r*90,w,8);for(let s=0;s<14;s++){x.fillStyle=XSHOP_C[(s+r+k)%XSHOP_C.length];x.fillRect(10+s*36,62+r*90,24,28);}}
    x.fillStyle='rgba(0,0,0,.55)';x.fillRect(300,170,40,140);x.beginPath();x.arc(320,160,18,0,7);x.fill();/* the shopkeeper */
    x.fillStyle='rgba(255,255,255,.15)';x.beginPath();x.moveTo(0,h);x.lineTo(120,0);x.lineTo(180,0);x.lineTo(60,h);x.fill();x.strokeStyle='#0b0d14';x.lineWidth=10;x.strokeRect(0,0,w,h);x.beginPath();x.moveTo(w*.62,0);x.lineTo(w*.62,h);x.stroke();});
  const s=cityCv(512,96,(x,w,h)=>{x.fillStyle='#0a0b12';x.fillRect(0,0,w,h);x.strokeStyle=col;x.lineWidth=5;x.shadowColor=col;x.shadowBlur=14;x.strokeRect(8,8,w-16,h-16);x.fillStyle=col;x.font='900 58px system-ui';x.textAlign='center';x.fillText(XSHOP_N[k],w/2,70);x.shadowBlur=0;x.fillStyle='rgba(255,255,255,.6)';x.fillText(XSHOP_N[k],w/2,70);});
  return XSHOP_TX[k]={win:cityTex(c),sign:cityTex(s),col};}
const XITEMS=[
  {id:'xled',name:'LED light bar',cat:'home',th:'earth',price:120,skill:'x1',colors:NEONC,make(rec){const g=new THREE.Group(),m=glowM(col(rec,NEONC));cy(g,.16,.08,FRAME_M,0,.04,0);bx(g,.14,2.3,.14,FRAME_M,0,1.2,0);
    bx(g,.06,2.1,.03,m,0,1.2,.085);bx(g,.06,2.1,.03,m,0,1.2,-.085);sp(g,m,0,2.4,0,.09);cy(g,.12,.06,POLE_M,0,2.32,0);return g;}},
  {id:'xledarch',name:'LED arch',cat:'home',th:'earth',price:260,skill:'x1',colors:NEONC,make(rec){const g=new THREE.Group(),m=glowM(col(rec,NEONC));
    for(let i=0;i<=12;i++){const a=i/12*Math.PI,x0=Math.cos(a)*1.1,y0=Math.sin(a)*1.6+.15;const s=bx(g,.12,.4,.12,FRAME_M,x0,y0,0);s.rotation.z=a;const l=bx(g,.05,.36,.05,m,x0*1.06,y0*1.02+.0,.0);l.rotation.z=a;}
    for(const sx of[-1,1])bx(g,.3,.15,.3,POLE_M,sx*1.1,.075,0);return g;}},
  {id:'xvend',name:'Vending machine',cat:'home',th:'earth',price:420,skill:'x2',machine:1,grow:30,value:3,make(){const g=new THREE.Group();bx(g,.9,1.95,.7,std(0x1b2130,.35,.6),0,.975,0);
    const f=new THREE.Mesh(PLANE1,new THREE.MeshStandardMaterial({map:xvendTex(),emissiveMap:xvendTex(),emissive:0xffffff,emissiveIntensity:1.1,roughness:.2}));f.scale.set(.62,1.5,1);f.position.set(-.08,1.12,.352);g.add(f);
    bx(g,.66,1.56,.04,std(0xbfe8ff,.05,.2),-.08,1.12,.37).material.transparent=true;bx(g,.2,1.2,.05,FRAME_M,.32,1.2,.36);bx(g,.12,.18,.02,glowM('#3cff9a'),.32,1.45,.39);
    bx(g,.1,.04,.02,std(0x888888,.3,.9),.32,1.2,.39);bx(g,.56,.2,.06,std(0x0a0c12,.4,.6),-.08,.22,.37);bx(g,.92,.08,.72,glowM('#19f0ff'),0,1.98,0);bx(g,.9,.06,.06,glowM('#ff3fb8'),0,.04,.35);
    const k=new THREE.Mesh(BOX,CITY_INK);k.scale.set(.96,2.02,.76);k.position.y=.99;g.add(k);return g;}},
  {id:'xscreen',name:'LED screen',cat:'home',th:'earth',price:900,skill:'x3',make(rec){const g=new THREE.Group(),ad=((rec&&rec.seed)||Math.floor(Math.random()*1e4))%ADS.length;if(rec&&rec.seed==null)rec.seed=ad;
    for(const sx of[-1,1]){bx(g,.16,2.6,.16,POLE_M,sx*1.3,1.3,-.25);bx(g,.5,.1,.5,FRAME_M,sx*1.3,.05,-.25);}const s=cityScreen(g,3.2,1.8,ad,0,2.5,0,0);adObj(ad).home=1;return g;}},
  {id:'xwscreen',name:'Portrait screen',cat:'home',th:'earth',price:600,skill:'x3',make(rec){const g=new THREE.Group(),ad=((rec&&rec.seed)||Math.floor(Math.random()*1e4))%ADSP.length;if(rec&&rec.seed==null)rec.seed=ad;
    bx(g,.8,.08,.5,FRAME_M,0,.04,0);bx(g,.12,.6,.12,POLE_M,0,.3,-.05);cityScreen(g,1,1.8,ad,0,1.55,0,0,true);adObj(ad,true).home=1;return g;}},
  {id:'xhwy',name:'Highway section',cat:'home',th:'earth',price:1200,skill:'x4',quarter:1,make(){const g=new THREE.Group(),L=4,W=3,H=3;
    const deck=new THREE.Mesh(BOX,[CONC_M,CONC_M,new THREE.MeshStandardMaterial({map:xhwyTex(),roughness:.85}),CONC_M,CONC_M,CONC_M]);deck.scale.set(W,.35,L);deck.position.y=H;g.add(deck);
    for(const z of[-L/2+.6,L/2-.6]){bx(g,.7,H-.2,.7,CONC_M,0,(H-.2)/2,z);bx(g,2.6,.35,.8,CONC_M,0,H-.3,z);}
    for(const sx of[-1,1]){bx(g,.14,.55,L,CONC_M,sx*(W/2-.07),H+.45,0);bx(g,.06,.06,L,glowM('#19f0ff'),sx*(W/2-.15),H+.6,0);
      cy(g,.05,2.4,POLE_M,sx*(W/2-.1),H+1.4,0);bx(g,.7,.06,.06,POLE_M,sx*(W/2-.4),H+2.6,0);bx(g,.4,.06,.18,glowM('#ffc84a'),sx*(W/2-.65),H+2.56,0);}
    return g;}},
  {id:'xhwyramp',name:'Highway ramp',cat:'home',th:'earth',price:1400,skill:'x4',quarter:1,make(){const g=new THREE.Group(),L=6,W=3,H=3,a=Math.atan2(H,L);
    const deck=new THREE.Mesh(BOX,[CONC_M,CONC_M,new THREE.MeshStandardMaterial({map:xhwyTex(),roughness:.85}),CONC_M,CONC_M,CONC_M]);deck.scale.set(W,.35,Math.hypot(L,H));deck.position.set(0,H/2,0);deck.rotation.x=a;g.add(deck);
    bx(g,2.6,H*.45,.8,CONC_M,0,H*.22,-L/4);for(const sx of[-1,1]){const r=bx(g,.14,.55,Math.hypot(L,H),CONC_M,sx*(W/2-.07),H/2+.4,0);r.rotation.x=a;const n=bx(g,.06,.06,Math.hypot(L,H),glowM('#ff3fb8'),sx*(W/2-.15),H/2+.55,0);n.rotation.x=a;}return g;}},
  {id:'xshop',name:'Store front',cat:'home',th:'earth',price:2500,skill:'x5',machine:1,grow:30,value:20,make(rec){const g=new THREE.Group(),i=((rec&&rec.seed)||Math.floor(Math.random()*1e4));if(rec&&rec.seed==null)rec.seed=i;const T2=xshopTex(i),W=3.8,D=2,H=3.2;
    bx(g,W,H,D,std(0x2b2e36,.7,.3),0,H/2,0);bx(g,W+.2,.3,D+.2,FRAME_M,0,H+.15,0);bx(g,W,.12,D,ROOF_M,0,H+.31,0);
    const win=new THREE.Mesh(PLANE1,new THREE.MeshStandardMaterial({map:T2.win,emissiveMap:T2.win,emissive:0xffffff,emissiveIntensity:.9,roughness:.15}));win.scale.set(W-.5,1.9,1);win.position.set(0,1.25,D/2+.01);g.add(win);
    bx(g,W-.4,.1,.12,FRAME_M,0,.25,D/2+.05);bx(g,.1,2.05,.1,FRAME_M,-W/2+.2,1.25,D/2+.05);bx(g,.1,2.05,.1,FRAME_M,W/2-.2,1.25,D/2+.05);
    const sg=new THREE.Mesh(PLANE1,new THREE.MeshBasicMaterial({map:T2.sign,toneMapped:false}));sg.material.color.setScalar(1.5);sg.scale.set(W-.4,.68,1);sg.position.set(0,2.72,D/2+.08);g.add(sg);bx(g,W-.25,.8,.1,FRAME_M,0,2.72,D/2+.02);
    /* a striped awning */for(let k=0;k<8;k++){const s=bx(g,(W-.2)/8,.05,.9,k%2?std(0xf2f2ee,.8,0):new THREE.MeshStandardMaterial({color:new THREE.Color(T2.col),roughness:.7}),-W/2+.1+(k+.5)*(W-.2)/8,2.28,D/2+.42);s.rotation.x=.35;}
    bx(g,W-.2,.06,.06,glowM(T2.col),0,2.18,D/2+.85);for(const sx of[-1,1])bx(g,.08,H,.08,glowM(T2.col),sx*(W/2+.04),H/2,D/2+.04);
    for(let k=0;k<2;k++){bx(g,.9,.5,.5,ROOF_M,-.8+k*1.4,H+.6,-.2);cy(g,.18,.05,FRAME_M,-.8+k*1.4,H+.87,-.2);}
    const ink=new THREE.Mesh(BOX,CITY_INK);ink.scale.set(W+.08,H+.08,D+.08);ink.position.y=H/2;g.add(ink);return g;}}];
for(const x of XITEMS){ITEMS.push(x);ITEM_BY[x.id]=x;}Object.assign(RAD,{xled:.25,xledarch:.6,xvend:.55,xscreen:.9,xwscreen:.4,xhwy:1.4,xhwyramp:1.6,xshop:1.6});
SKILL_TREES.push({id:'city',name:'Neon City',col:'#ff3fb8',nodes:[
  {id:'x1',name:'Master builder',cost:1,items:[],icon:'brick',desc:'Building gives you twice the XP',got:'Building gives twice the XP'},
  {id:'x2',name:'Vending machine',cost:1,items:['xvend'],desc:'A humming drinks machine: sells ₵3 of cola every 30 s'},
  {id:'x3',name:'Advertising',cost:2,items:[],icon:'advert',desc:'Everything that earns by itself, except crops and animals, earns 20% more',got:'Your machines and businesses earn more'},
  {id:'x4',name:'Fast lane',cost:2,items:[],icon:'fast',desc:'Your hoverboard goes 30% faster',got:'Your hoverboard goes faster'},
  {id:'x5',name:'VIP card',cost:3,items:[],icon:'vip',desc:'The shops in the city charge you 25% less',got:'The city\'s shops are cheaper for you'}]});
{const T=SKILL_TREES[SKILL_TREES.length-1];T.nodes.forEach((n,i)=>{n.tree=T;n.prev=i?T.nodes[i-1].id:null;SKILL_BY[n.id]=n;});}
BCATS.push(['city','Neon City']);BROOMS.city=[['xlights','Lights & screens',['xled','xledarch','xscreen','xwscreen']],['xstreet','Street',['xvend','xhwy','xhwyramp','xshop']]];BEMPTY.city='Unlock Neon City builds in the skill tree: press K';
setTimeout(()=>{for(const x of XITEMS)try{iconFor(x);}catch(e){}},0);

/* ---------- shops on the plaza towers' ground floors: each run by an alien shopkeeper, each selling the goods of one
   planet (materials into your bag, things into this planet's storage, to put on your lot here), all at galactic prices.
   'cshop' things (rec.shop = which shop), added in front of every plaza tower (storeShops, once per save); E at the
   counter opens the shop (mshopOpen). The keepers are the alien helper's model in other colours, only drawn up close ---------- */
var MSHOPS=[
  {n:'Provisional Home Supply',i:'🌲',c:'#5fd36a',tint:0x7cff6a,greet:'Fresh from the little green planet! Sticks, stones, the works.',res:['sticks','pebbles','leaves','wood','stone','food','appleseed'],items:['well','flowers']},
  {n:"Pip's Farm Market",i:'🌾',c:'#ffd84a',tint:0xffd04a,greet:"Straight off Pip's farm. Apples? Best in the galaxy.",res:['food','appleseed','rope'],items:[]},
  {n:'Inkwell Curios',i:'🖋️',c:'#f2f2f2',tint:0xd8d8d8,greet:'Genuine black and white, from Inkwell. No colour, no refunds.',res:[],items:['nlamp','nhydrant','nbench','nplant','ntree','ndesk','nchair','nfiling','ncoat','cbomb']},
  {n:'Mining Supplies',i:'⛏️',c:'#9aa3ad',tint:0x9ab0c8,greet:'Rocks! Lanterns! Carts! Dug up somewhere very far away.',res:['stone','pebbles','pickaxe'],items:['mrocks','mlantern','mcart','mentrance']},
  {n:'Factory Surplus',i:'🏭',c:'#e0873a',tint:0xff9a4a,greet:'Factory fresh, slightly dented. Planks, bricks, bolts, chips.',res:['planks','bricks','bolts','glass','chips','rope'],items:['fcrate','fpallet','fwpipe','fgauge','fbench']},
  {n:'Magic Emporium',i:'✨',c:'#a77bf0',tint:0xb48aff,greet:'Crystals that hum and candles that never go out. Mostly.',res:[],items:['gcrystal','gcandles','gcauldron','grunes','gorb']},
  {n:'Neon Wares',i:'💡',c:'#ff3fb8',tint:0xff6ad0,greet:'Lights! Screens! Everything glows if you pay enough.',res:[],items:['xled','xledarch','xwscreen','xscreen','xvend']},
  {n:'Space Tools & Co.',i:'🚀',c:'#19f0ff',tint:0x6ae8ff,greet:'Tools for the travelling builder. Rope, axes, the lot.',res:['axe','pickaxe','hammer','spear','hoe','rope'],items:[]}];
/* galactic prices: a lot more than anything's worth at home */
var MSHOP_RES={sticks:40,pebbles:40,leaves:25,rope:160,wood:90,stone:90,food:120,appleseed:220,axe:1500,pickaxe:1500,hammer:1400,spear:1800,hoe:1200,planks:260,bricks:320,bolts:420,glass:480,chips:1300};
const mshopCut=p=>skillHas('x5')?Math.round(p*.75):p;
function mshopResPrice(k){return mshopCut(Math.max(MSHOP_RES[k]||0,Math.round((ITEM_WORTH[k]||0)*15))||100);}
function mshopItemPrice(t){const d=ITEM_BY[t];return mshopCut(Math.max(800,Math.round(((d&&d.price)||100)*6/10)*10));}
var MSHOP_SKIN={};
function mshopKeeper(si,g){const S=MSHOPS[si%MSHOPS.length],h=new THREE.Group();g.add(h);
  useModel('alien',m=>{const c=m.clone(true);c.scale.setScalar(.95);c.traverse(o=>{if(!o.isMesh)return;const key=si+'|'+o.material.uuid;let mt=MSHOP_SKIN[key];
      if(!mt){mt=o.material.clone();const pre=o.material.onBeforeCompile,pk=o.material.customProgramCacheKey?o.material.customProgramCacheKey():'',tc=new THREE.Color(S.tint),f=v=>v.toFixed(3);
        /* his skin in this shop's colour: the finished green pixels turn round the colour wheel to the shop's hue (Inkwell's go grey) */
        const hsl={};tc.getHSL(hsl);const ang=(hsl.h-.33)*6.2832,sat=hsl.s<.1?0:1.15;
        mt.onBeforeCompile=function(sh,r){if(pre)pre.call(this,sh,r);sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>',`{vec3 c=gl_FragColor.rgb;float gm=smoothstep(.0,.08,c.g-max(c.r,c.b));
          float Y=dot(c,vec3(.299,.587,.114)),I=dot(c,vec3(.596,-.274,-.322)),Q=dot(c,vec3(.211,-.523,.312));float ca=cos(${f(ang)}),sa=sin(${f(ang)});vec2 iq=vec2(I*ca-Q*sa,I*sa+Q*ca)*${f(sat)};
          vec3 h=vec3(Y+.956*iq.x+.621*iq.y,Y-.272*iq.x-.647*iq.y,Y-1.106*iq.x+1.703*iq.y);gl_FragColor.rgb=mix(c,max(h,0.),gm);}
          #include <dithering_fragment>`);};
        mt.customProgramCacheKey=()=>pk+'|tint'+si;MSHOP_SKIN[key]=mt;}o.material=mt;});h.add(c);});
  return h;}
function mshopSignTex(si){const S=MSHOPS[si%MSHOPS.length];const c=cityCv(512,128,(x,w,h)=>{x.fillStyle='#0a0810';x.fillRect(0,0,w,h);x.strokeStyle=S.c;x.lineWidth=6;x.shadowColor=S.c;x.shadowBlur=14;x.strokeRect(8,8,w-16,h-16);
  x.font='64px "Orbit Icons","Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.shadowBlur=0;x.fillText(S.i,64,68);
  const T=S.n.toUpperCase();let fs=44;x.font=`900 ${fs}px system-ui`;while(x.measureText(T).width>370&&fs>18){fs-=2;x.font=`900 ${fs}px system-ui`;}x.fillStyle=S.c;x.shadowBlur=14;x.fillText(T,300,68);x.shadowBlur=0;x.fillStyle='rgba(255,255,255,.55)';x.fillText(T,300,68);});return cityTex(c);}
var MSHOP_SIGN={};
{const def={id:'cshop',name:'Shop counter',cat:'city',th:'desert',city:1,price:0,make(rec){const si=(rec&&rec.shop)||0,S=MSHOPS[si%MSHOPS.length],g=new THREE.Group(),neon=new THREE.MeshBasicMaterial({color:new THREE.Color(S.c).multiplyScalar(2.2),toneMapped:false});
    bx(g,2.8,.85,.7,std(0x3a3550,.55,.3),0,.425,.35);bx(g,2.9,.08,.8,std(0x5a5468,.3,.5),0,.89,.35);bx(g,2.8,.06,.04,neon,0,.8,.72);bx(g,2.8,.04,.04,neon,0,.06,.72);
    for(let i=0;i<4;i++)bx(g,.6,.5,.02,std(new THREE.Color(S.c).multiplyScalar(.35).getHex(),.7,.1),-1.05+i*.7,.42,.71);
    /* goods on the counter */for(let i=0;i<5;i++){const c=new THREE.Color(S.c).offsetHSL(i*.07,0,(i%2)*.1);bx(g,.22,.16+(i%3)*.08,.2,std(c.getHex(),.6,.1),[-1.15,-.8,.8,1.15,-.45][i],1.01+(i%3)*.04,.55);}
    for(const sx of[-1,1])cy(g,.05,3,POLE_M,sx*1.4,1.5,.65);bx(g,3.1,.12,1.2,std(0x23262e,.6,.4),0,3.02,.15);bx(g,3.1,.05,.05,neon,0,2.95,.75);
    const sm=MSHOP_SIGN[si]||(MSHOP_SIGN[si]=new THREE.MeshBasicMaterial({map:mshopSignTex(si),toneMapped:false}));sm.color.setScalar(1.4);const sg=new THREE.Mesh(PLANE1,sm);sg.scale.set(2.6,.65,1);sg.position.set(0,2.55,.76);g.add(sg);
    const st=cityMerge(g),keep=new THREE.Group();keep.add(st);const k=mshopKeeper(si,keep);k.position.set(0,.95,-.2);k.rotation.y=Math.PI;
    keep.userData.anim=t=>{const show=camera.position.distanceTo(keep.getWorldPosition(_mshV))<45;k.visible=show;if(show){k.position.y=.97+.05*Math.sin(t*2.2+si);k.rotation.y=Math.PI+.25*Math.sin(t*.7+si*1.7);}};return keep;}};
  ITEMS.push(def);ITEM_BY.cshop=def;RAD.cshop=1.3;}
var _mshV=new V3();
/* every plaza tower gets a shop in front of its ground floor, the kinds taking turns */
function storeShops(st){if(!st||st.shopsV===1)return st;let i=0,keep=R;R=(st.size||STORE_SIZE)/2;
  try{const tw=Object.entries(st.items).filter(([,x])=>x.type==='ctower');for(const[k,t]of tw){const p=new V3(...t.p).normalize(),f=new V3(...t.f);f.addScaledVector(p,-f.dot(p)).normalize();
      const d=(t.d||t.w||8)/2+2.2,ax=new V3().crossVectors(p,f).normalize(),q=p.clone().applyAxisAngle(ax,d/R).normalize();
      st.items['shop'+(i)]={type:'cshop',p:q.toArray(),f:f.toArray(),placed:1,shop:i%MSHOPS.length};i++;}}finally{R=keep;}
  st.shopsV=1;return st;}
/* the counter you're standing at, if any */
function mshopNear(){if(!storeHere()||!fp)return null;let best=null,bd=3.4;for(const[k,it]of Object.entries(state.items)){if(it.type!=='cshop')continue;const d=new V3(...it.p).distanceTo(fp.p)*R;if(d<bd){bd=d;best=[k,it];}}return best;}
setInterval(()=>{try{const n=mshopNear();if(n&&MSHOPS[n[1].shop]&&mshopNear.last!==n[0]){mshopNear.last=n[0];toast(`${MSHOPS[n[1].shop].i} ${MSHOPS[n[1].shop].n} · right click to shop`);}if(!n)mshopNear.last=null;}catch(e){}},500);
/* ---- the shop window ---- */
var MSH={si:0};
function mshopEl(){let el=$('mshop');if(el)return el;el=document.createElement('section');el.id='mshop';el.hidden=true;el.setAttribute('role','dialog');
  el.innerHTML='<div class="mshBox"><header><span id="mshT"></span><span id="mshW"></span><button id="mshX">Close</button></header><p id="mshG"></p><div id="mshL"></div><p class="mshNote">Materials go into your bag. Things go into your storage on this planet: place them on your lot here from the build menu.</p></div>';
  document.body.appendChild(el);$('mshX').onclick=mshopClose;el.addEventListener('pointerdown',e=>{if(e.target===el)mshopClose();});
  el.addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='KeyE'||e.code==='Use'){e.stopPropagation();e.preventDefault();mshopClose();}});
  $('mshL').addEventListener('click',e=>{const b=e.target.closest('[data-buy]');if(!b)return;const[kind,k,n]=b.dataset.buy.split(':');mshopBuy(kind,k,+n);});return el;}
function mshopOpen(si){MSH.si=si;const el=mshopEl();el.hidden=false;keys.clear();try{document.exitPointerLock();}catch(e){}mshopRender();try{sfx('alien');}catch(e){}el.tabIndex=-1;el.focus();}
function mshopClose(){const el=$('mshop');if(!el||el.hidden)return;el.hidden=true;if(fp&&!LOTCAM.on)try{lockPointer();}catch(e){}canvas.focus();}
function mshopRender(){const S=MSHOPS[MSH.si],w=state.credits;$('mshT').innerHTML=`<b style="color:${S.c}">${S.i} ${S.n}</b>`;$('mshW').textContent=`You have ₵${fmt(w)}`;$('mshG').textContent=`👽 “${S.greet}”`;
  const rows=[];for(const k of S.res){const p=mshopResPrice(k),nm=INV.find(x=>x[0]===k)?.[1]||k;rows.push(`<div class="mshR"><span class="mshI">${ICON[k]||'•'}</span><b>${nm}</b><small>in your bag: ${fmt((profile.res&&profile.res[k])||0)}</small><em>₵${fmt(p)}</em>
      <button data-buy="r:${k}:1" ${w<p?'disabled':''}>Buy</button><button data-buy="r:${k}:10" ${w<p*10?'disabled':''}>×10</button></div>`);}
  for(const t of S.items){const d=ITEM_BY[t];if(!d)continue;const p=mshopItemPrice(t);rows.push(`<div class="mshR"><span class="mshI">${d.icon?`<img src="${d.icon}" alt="">`:'📦'}</span><b>${esc(d.name)}</b><small>in storage here: ${state.storage[t]||0}</small><em>₵${fmt(p)}</em>
      <button data-buy="i:${t}:1" ${w<p?'disabled':''}>Buy</button></div>`);}
  $('mshL').innerHTML=rows.join('')||'<p>Sold out!</p>';}
function mshopBuy(kind,k,n){const p=(kind==='r'?mshopResPrice(k):mshopItemPrice(k))*n;if(state.credits<p)return toast(`Not enough credits · that costs ₵${fmt(p)}`);
  state.credits-=p;if(kind==='r'){profile.res[k]=(profile.res[k]||0)+n;saveProfile();try{renderInv();renderHot&&(hotSig='',renderHot());}catch(e){}}
  else{state.storage[k]=(state.storage[k]||0)+n;try{save();}catch(e){}}
  try{sample('celebration-popper',{g:.25,rate:1.4});}catch(e){}toast(`Bought ${n>1?n+' × ':''}${kind==='r'?(INV.find(x=>x[0]===k)?.[1]||k):ITEM_BY[k].name} for ₵${fmt(p)}`,true);mshopRender();}

/* street things (signs, billboards, shops, your lot's walls and floors) below your horizon aren't drawn either; sticks, pebbles
   and plants only within 60 m. Only on planets big enough for it to matter. Whatever this hides it shows again itself */
var HZ_FAR={stick:60,pebble:60,wplant:60,flowers:60,csale:160,cshop:140,pine:260,boulder:260};/* how far each kind of thing is drawn at all (metres) */
function hzItems(){if(FLY.on)return;/* in flight: flyHere (13pa) */if(R<60){if(HZ_ITEMS_ON){HZ_ITEMS_ON=false;for(const m of[objs.items,objs.walls,objs.floors,objs.lots])for(const o of m.values())if(o.userData.hzOff){o.userData.hzOff=0;o.visible=true;}}return;}
  HZ_ITEMS_ON=true;const cp=camera.position,rc=cp.length(),cu=cp.clone().divideScalar(rc||1),hc=hzAngle(rc),tmp=new V3(),ug=MW.on&&(MW.inT||rc<R-1.5);/* down in the mine there's no horizon: by distance */
  for(const m of[objs.items,objs.walls,objs.floors,objs.lots]){if(!showAll&&m!==objs.items)continue;/* storeys are being shown/hidden by the lot view: leave those alone */
   for(const[k,o]of m){let U=o.userData;if(m===objs.items&&!showAll&&state.items[k]&&state.items[k].lot)continue;
    if(m===objs.items&&typeof BOARD!=='undefined'&&BOARD.ride&&BOARD.ride.key===k){U.hzD=null;if(U.hzOff){U.hzOff=0;o.visible=true;}continue;}   /* it moves with you: its cached place would be wrong */
    if(U.hzD==null){const b=new THREE.Box3().setFromObject(o);if(b.isEmpty()){U.hzD=false;continue;}const c=b.getCenter(new V3());U.hzD=c.clone().normalize();U.hzR=b.getSize(tmp).length()/2;U.hzH=Math.max(1,c.length()+U.hzR-R);
      const rec=m===objs.items&&state.items[k];U.hzFar=(rec&&HZ_FAR[rec.type])||0;}
    if(!U.hzD)continue;const ang=Math.acos(Math.max(-1,Math.min(1,cu.dot(U.hzD))))-U.hzR/R;let show=ang<hc+hzAngle(R+U.hzH)+.02;
    if(m===objs.items&&MW.on){const ry=state.items[k]&&state.items[k].y;if(ug)show=o.position.distanceTo(cp)<60;else if(ry<-4)show=o.position.distanceTo(cp)<42;}
    if(show&&U.hzFar)show=U.hzD.clone().multiplyScalar(R).distanceTo(cp)<U.hzFar;
    if(!show&&o.visible){o.visible=false;U.hzOff=1;}else if(show&&U.hzOff){U.hzOff=0;o.visible=true;}}}}
var HZ_ITEMS_ON=false;

/* a rebuilt market planet keeps the lot you own: clear the new layout around it (lots for sale and their signs, towers, street
   things; never the car park), then copy the lot and everything built on it across */
function storeKeepLot(st,old,id){const L=old.lots[id],c=new V3(...L.c).normalize(),Rr=(st.size||STORE_SIZE)/2,rl=2*Math.hypot(L.w,L.h)/2,d=p=>new V3(...p).normalize().angleTo(c)*Rr;
  for(const[k,l]of Object.entries(st.lots)){if(d(l.c)<rl+2*Math.hypot(l.w,l.h)/2+3){delete st.lots[k];for(const[ik,it]of Object.entries(st.items))if(it.type==='csale'&&it.sale===k)delete st.items[ik];}}
  for(const[k,it]of Object.entries(st.items)){if(it.type==='cpark'||!it.p)continue;if(d(it.p)<rl+(it.type==='ctower'?(it.w||8)*.75+2:3))delete st.items[k];}
  if(st.sky)st.sky=st.sky.filter(t=>d([t[0],t[1],t[2]])>rl+Math.hypot(t[4],t[5])/2+2);
  /* a new lot for sale that happens to have the same name moves aside */
  if(st.lots[id]){const nid=id+'n';st.lots[nid]=st.lots[id];delete st.lots[id];for(const it of Object.values(st.items))if(it.type==='csale'&&it.sale===id)it.sale=nid;}
  st.lots[id]=L;const pre=id+'|';
  for(const kind of['walls','floors','items']){st[kind]=st[kind]||{};for(const[k,r]of Object.entries(old[kind]||{}))if(r.lot===id||k.startsWith(pre))st[kind][k]=r;}
  for(const kind of['doors','windows']){st[kind]=st[kind]||{};for(const[k,r]of Object.entries(old[kind]||{}))if(st.walls[k]||k.startsWith(pre))st[kind][k]=r;}}
