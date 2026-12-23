/* ---------- the alien helper builds your rocket's next level: the stage ----------
   upgradeRocket (07) pays, raises the level and saves first; the film (upFilm) only shows it, so watching, skipping (hold Space or Esc) or closing the
   page all leave the same rocket. The scenes are in 13q2: UPS[n] = the film for reaching level n (UPS[0] when the rocket wears a shell the upgrade doesn't change).
   The film runs on the director (cinPlay, 13oe), but by its own clock UP.t: a scene = {T, build(S), act(S,t,dt), cue:[[t,fn]], cam:[[t0,{e,e1,t,t1,f,f1}]]}.
   Places are in the rocket's own space (metres; x to its left, y up, z out of the window; the ground is y -.36): upW(x,y,z) turns them into the world and
   follows the planet's curve further out. S.rk holds the stand-in rocket(s) (S.pose: px,py,pz,rx,rz,sy,sx), the parked one is hidden meanwhile.
   Actors: S.A the alien ({p, look, ln, rl, sp, sx, sy, hd:[yaw,pitch,roll], r/l: an arm's direction in his body's space or {to: point}, tool, tip: where the tool's
   head is, sw: how far it's swung back 0..1}), S.M Little ({x,z,do}). upMat: hull materials that can be shown cell by cell (5 round × 4 high, fins apart), bulged, stretched, unpainted, glowing at the seams */
var UP={on:false,S:null,t:0},UPS={};
const UP_G=-.36,UP_YB=[-9,.3,.82,1.22,9],UP_NA=5,UP_YA=.80,UP_DY=.85,UP_Y=new THREE.Vector3(0,1,0);
const upCell=(ia,ib)=>ib*UP_NA+ia,upE=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},upR=(a,b,x)=>upE((x-a)/(b-a)),upL=(a,b,k)=>a+(b-a)*k,upHump=(a,b,x)=>x<=a||x>=b?0:Math.sin((x-a)/(b-a)*Math.PI),
  /* a spring let go at t=0 */upSpr=(t,f=17,d=5)=>t<0?0:Math.exp(-t*d)*Math.cos(t*f),upWob=(t,f=17,d=5)=>t<0?0:Math.exp(-t*d)*Math.sin(t*f);
/* a value (or a list of them) along keys [[t, v], ...], eased between them */
function upK(t,K){if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<K[i][0]){const a=K[i-1],b=K[i],k=upE((t-a[0])/(b[0]-a[0]));return Array.isArray(a[1])?a[1].map((v,j)=>upL(v,b[1][j],k)):upL(a[1],b[1],k);}return K[K.length-1][1];}
const upV=a=>new V3(a[0],a[1],a[2]);
/* ---- places ---- */
function upW(x,y,z){const S=UP.S,r=Math.hypot(x,z),flat=new V3(x,y,z).applyMatrix4(S.M0);if(r<1.2)return flat;const d=S.gp.clone().addScaledVector(S.X,x).addScaledVector(S.N,z).normalize(),k=upR(1.2,2.3,r),g=upL(S.g0,upGround(d),k);return flat.lerp(d.multiplyScalar(R+g+y-UP_G),k);}
function upGround(d){try{return Math.max(groundH(d),waterDist(d)<0?-.12:-.5);}catch(e){return 0;}}
/* a point on the rocket as it is now: angle a (0 the window, + its left), height y, off = out from the hull */
function upOn(a,y,off=0){const S=UP.S,r=S.prof(y)+off;return new V3(r*Math.sin(a),y+upLift(y),r*Math.cos(a)).applyMatrix4(S.rk.matrixWorld);}
function upLift(y){const s=UP.S.U.uStr.value;return y<UP_YA?0:-UP_DY*(1-s)*Math.min(1,(y-UP_YA)/UP_DY);}
/* ---- hull materials ---- */
function upUni(){return{uMask:{value:new Float32Array(23).fill(1)},uHeat:{value:new Float32Array(23)},uOnly:{value:-1},uInvU:{value:new THREE.Matrix4()},uStr:{value:1},uPaint:{value:1},uSw:{value:9},uRing:{value:new THREE.Vector2(0,0)},uB1:{value:new THREE.Vector4(0,0,0,.2)},uB2:{value:new THREE.Vector4(0,0,0,.2)}};}
const UP_VS=`varying vec3 vUpP;uniform mat4 uInvU;uniform float uStr;uniform vec4 uB1,uB2;
float upB(vec3 s,vec4 b){float a=atan(s.x,s.z)-b.x;a=atan(sin(a),cos(a));float d=length(vec2(a*.43,s.y-b.y))/b.w;return b.z*exp(-d*d*2.2);}\n`,
UP_VM=`{vec4 us=uInvU*modelMatrix*vec4(position,1.);vUpP=us.xyz;if(us.y>${UP_YA.toFixed(3)})transformed.y-=${UP_DY.toFixed(3)}*(1.-uStr)*min(1.,(us.y-${UP_YA.toFixed(3)})/${UP_DY.toFixed(3)});float ur=length(us.xz);if(ur>.05&&ur<.5)transformed.xz+=normalize(position.xz+1e-5)*(upB(us.xyz,uB1)+upB(us.xyz,uB2));}`,
UP_FS=`varying vec3 vUpP;uniform float uMask[23],uHeat[23],uOnly,uPaint,uSw;uniform vec2 uRing;
int upId(out float seam){float a=atan(vUpP.x,vUpP.z)/6.2831853,r=length(vUpP.xz);if(r>UPFR&&vUpP.y<.86){seam=9.;float q=fract(a+.5+1./6.)*3.;return 20+int(min(q,2.));}
 float c=fract(a+.1)*5.;int ia=int(min(c,4.));float f=fract(c),w=6.2831853/5.*max(r,.05);int ib=vUpP.y<.3?0:vUpP.y<.82?1:vUpP.y<1.22?2:3;float lo=ib==0?-9.:ib==1?.3:ib==2?.82:1.22,hi=ib==0?.3:ib==1?.82:ib==2?1.22:9.;
 seam=min(min(f,1.-f)*w,min(vUpP.y-lo,hi-vUpP.y));return ib*5+ia;}\n`;
function upMat(base,U,fr,kind){const m=base.clone();m.userData=base.userData;const pre=base.onBeforeCompile,key=(base.customProgramCacheKey?base.customProgramCacheKey():'')+'|up2'+fr+kind;
  m.onBeforeCompile=function(sh,r){if(pre)pre.call(this,sh,r);Object.assign(sh.uniforms,U);sh.vertexShader=UP_VS+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+UP_VM);
    let f=UP_FS.replace('UPFR',fr.toFixed(3))+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
     float upSeam;int upI=upId(upSeam);if(uOnly>-.5?upI!=int(uOnly+.5):uMask[upI]<.5)discard;${kind==='rope'?'if(fract(atan(vUpP.x,vUpP.z)/6.2831853+1.)+(vUpP.y>.55?1.:0.)>uSw)discard;':''}`);
    if(kind==='hull'||kind==='metal')f=f.replace('#include <opaque_fragment>',`{float pa=fract(atan(vUpP.x,vUpP.z)/6.2831853+.97),e=.012*sin(vUpP.y*43.)+.008*sin(vUpP.y*97.+1.);if(pa>uPaint*1.05+e){float l=dot(outgoingLight,vec3(.34));outgoingLight=vec3(.60,.66,.74)*(.28+.95*l)*(.93+.07*step(.5,fract(vUpP.y*9.)));}
      else if(uPaint<1.&&pa>uPaint*1.05+e-.05)outgoingLight=outgoingLight*1.12+.06;/* still wet */}
     {float h=uHeat[upI]*smoothstep(.030,.012,upSeam);outgoingLight=mix(outgoingLight,mix(vec3(1.4,.25,.02),vec3(3.2,2.2,1.),h),h*step(.02,h));float q=smoothstep(.030,.010,abs(vUpP.y-${UP_YA.toFixed(3)}))*uRing.y*step(fract(atan(vUpP.x,vUpP.z)/6.2831853+1.),uRing.x);outgoingLight=mix(outgoingLight,mix(vec3(1.4,.3,.03),vec3(3.2,2.1,.9),q),q);}
     #include <opaque_fragment>`);
    sh.fragmentShader=f;};
  m.customProgramCacheKey=()=>key;return m;}
/* one stand-in rocket with those materials. Its glass and seats can't be cut: they come with the cell the window is in */
function upRocket(kind,U,look){const g=kind==='junk'?rocketModel('junk'):myRocket(look,kind),S=UP.S;g.userData.win=[];g.userData.win2=[];g.updateMatrixWorld(true);const M=[];g.traverse(o=>{if(o.isMesh||o.isLine)M.push(o);});
  for(const o of M){o.castShadow=!!o.isMesh&&!o.userData.ink&&!o.isLine;let own=o;while(own.parent&&own.parent!==g&&!/^(Glass|Cabin|SeatG|MetalRim)/.test(own.name||''))own=own.parent;const p=o,n=(p.userData.ink?p.parent.name:p.name)||'',up=/^(Glass|Cabin|Seat|MetalRim)/.test(n)||/^(Glass|SeatG)/.test(p.parent.name||'');
    if(up){const y=(()=>{const c=new THREE.Box3().setFromObject(o).getCenter(new V3());g.worldToLocal(c);return c.y;})();(y>1.02?g.userData.win2:g.userData.win).push(o);if(p.userData.ink||/^Rope|^Dark/.test(n))continue;continue;}
    if(!o.isMesh)continue;const decor=n===''&&!/^(Hull|Metal|Wood|Rope|Dark)/.test(p.name||''),ink=!!p.userData.ink;o.material=[].concat(o.material).map(m=>m.isShaderMaterial?m:upMat(m,U,decor?.34:.446,ink?'ink':/^Rope/.test(n)?'rope':/^Hull/.test(n)||decor?'hull':/^Metal$/.test(n)?'metal':'x'))[0];if(/^Rope/.test(n)&&ink)o.material=upMat(RK_INKM||o.material,U,.446,'rope');}
  g.traverse(o=>{if(o.isMesh)o.frustumCulled=false;});return g;}
function upMask(g,U,f){for(let i=0;i<23;i++)U.uMask.value[i]=f(i)?1:0;upWins(g,U);}
function upWins(g,U){const v=U.uMask.value[upCell(0,1)]>.5&&U.uOnly.value<-.5||U.uOnly.value===upCell(0,1);for(const o of g.userData.win)o.visible=v&&o.userData.hid0!==1;}
/* one cell of a rocket on its own (a plate, a fin), turning about its own middle */
function upPiece(kind,id,look){const U=upUni();U.uOnly.value=id;const g=new THREE.Group(),m=upRocket(kind,U,look),fin=id>=20,a=fin?[Math.PI,Math.PI*5/3,Math.PI/3][id-20]:(id%5)*2*Math.PI/5,ib=Math.floor(id/5),y=fin?.12:[.02,.56,1.02,1.42][ib],r=fin?.58:.40;const c=new V3(Math.sin(a)*r,y,Math.cos(a)*r);
  m.position.copy(c).negate();g.add(m);upWins(m,U);for(const o of m.userData.win2)o.visible=false;g.userData={U,m,c,a,id};g.visible=false;return g;}
const upHome=P=>{P.position.copy(P.userData.c);P.rotation.set(0,0,0);P.scale.setScalar(1);};
/* ---- shapes for tools and props ---- */
function upTM(c,o){return RK_TOON?RK_TOON({color:c,...o}):new THREE.MeshToonMaterial({color:c,...o});}
function upM(g,geo,c,x=0,y=0,z=0,o={}){const m=new THREE.Mesh(geo,c&&c.isMaterial?c:upTM(c));m.position.set(x,y,z);if(o.r)m.rotation.set(...o.r);if(o.s)m.scale.set(...o.s);m.castShadow=true;m.raycast=()=>{};m.frustumCulled=false;g.add(m);if(o.ink!==0&&RK_INKM){const k=new THREE.Mesh(geo.attributes.position&&!geo.index?geo:geo,upInk(o.ink||.012));k.raycast=()=>{};k.userData.ink=1;k.frustumCulled=false;m.add(k);}return m;}
var UP_INK;function upInk(w){UP_INK=UP_INK||{};return UP_INK[w]||(UP_INK[w]=(()=>{const m=new THREE.MeshBasicMaterial({color:0x0c0a09,side:THREE.BackSide});m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\ntransformed+=normalize(normal)*${w.toFixed(4)};`);};m.customProgramCacheKey=()=>'upink'+w;return m;})());}
function upBx(w,h,d,r=.012){const s=new THREE.Shape(),x=w/2-r,y=h/2-r;s.moveTo(-x-r,-y);s.lineTo(-x-r,y);s.quadraticCurveTo(-x-r,y+r,-x,y+r);s.lineTo(x,y+r);s.quadraticCurveTo(x+r,y+r,x+r,y);s.lineTo(x+r,-y);s.quadraticCurveTo(x+r,-y-r,x,-y-r);s.lineTo(-x,-y-r);s.quadraticCurveTo(-x-r,-y-r,-x-r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r*.6,bevelSegments:2,curveSegments:3});g.translate(0,0,-d/2+r);return g;}
function upCy(r,h,r2=r,n=20){return new THREE.CylinderGeometry(r2,r,h,n);}
function upSp(r,n=20){return new THREE.SphereGeometry(r,n,Math.round(n*.7));}
function upTo(r,t,a=Math.PI*2){return new THREE.TorusGeometry(r,t,10,32,a);}
/* tools: grip at the origin, the working end at +y; userData.L = how far off that is */
const UP_TOOLS={
  hammer(g){upM(g,upCy(.022,.40,.017),0xb87a3c,0,.12,0);upM(g,upCy(.026,.13),0x3a5ea8,0,-.03,0);upM(g,upCy(.062,.21),0x8d97a6,0,.36,0,{r:[Math.PI/2,0,0]});upM(g,upCy(.072,.035),0x6b7482,0,.36,.10,{r:[Math.PI/2,0,0]});upM(g,upCy(.072,.035),0x6b7482,0,.36,-.10,{r:[Math.PI/2,0,0]});return .36;},
  mallet(g){upM(g,upCy(.024,.50,.02),0xb87a3c,0,.16,0);upM(g,upCy(.13,.34),0xd9402e,0,.47,0,{r:[Math.PI/2,0,0]});for(const z of[-.15,.15])upM(g,upTo(.13,.018),0xf0b429,0,.47,z);return .47;},
  torch(g){upM(g,upCy(.034,.17),0xd9402e,0,.01,0);upM(g,upCy(.018,.17),0xd8b04a,0,.17,0);upM(g,upCy(.026,.06,.014),0xd8b04a,0,.28,0);upM(g,upTo(.026,.008),0x2f6fd0,.045,.05,0,{r:[0,Math.PI/2,0]});const f=new THREE.Group();f.position.y=.31;const c=(r,h,col,a)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,14),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:a,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));m.position.y=h/2;m.raycast=()=>{};f.add(m);};c(.030,.15,0x3f8cff,.75);c(.016,.10,0xffffff,.95);g.add(f);g.userData.f=f;return .40;},
  spanner(g){upM(g,upBx(.05,.34,.028),0x9aa6b5,0,.10,0);upM(g,upTo(.055,.022,Math.PI*1.5),0x9aa6b5,0,.32,0,{r:[0,0,-Math.PI*.25]});upM(g,upTo(.036,.018),0x9aa6b5,0,-.08,0);return .33;},
  crowbar(g){upM(g,upCy(.020,.48),0xd9402e,0,.12,0);upM(g,upTo(.055,.020,Math.PI*.75),0xd9402e,-.055,.36,0);upM(g,upBx(.045,.07,.02),0x5a6270,-.098,.41,0,{r:[0,0,.7]});return .42;},
  roller(g){upM(g,upCy(.018,.46),0xe8c89a,0,.10,0);upM(g,upCy(.024,.14),0x2f6fd0,0,-.06,0);upM(g,upCy(.009,.13),0x8d97a6,.06,.34,0,{r:[0,0,Math.PI/2],ink:.006});upM(g,upCy(.009,.10),0x8d97a6,.12,.38,0,{ink:.006});g.userData.roll=upM(g,upCy(.052,.24),0xffffff,0,.43,0,{r:[0,0,Math.PI/2]});return .47;},
  cloth(g){upM(g,upSp(.075),0xfff2c4,0,.06,0,{s:[1.25,.55,1.1]});upM(g,upSp(.045),0xffe39a,.05,.10,.02,{s:[1.2,.6,1]});return .07;},
  brush(g){upM(g,upCy(.014,.24),0xb87a3c,0,.06,0);upM(g,upCy(.024,.05),0xd8b04a,0,.19,0);upM(g,upCy(.026,.09,.008),0xffd24a,0,.26,0);return .29;},
  drill(g){upM(g,upBx(.07,.16,.07),0xf0b429,0,.02,0);upM(g,upCy(.05,.17),0xf0b429,0,.14,0);upM(g,upCy(.03,.05,.02),0x5a6270,0,.25,0);g.userData.bit=upM(g,upCy(.012,.14,.006),0xb8c2cf,0,.34,0,{ink:.006});return .41;}};
/* ---- sparks, stars, smoke: small pictures flying about in the rocket's space ---- */
var UP_TX={};function upTex(k){return UP_TX[k]||(UP_TX[k]=(()=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');x.translate(48,48);x.lineJoin='round';x.lineCap='round';x.strokeStyle='#17110f';
  const star=(n,a,b,rot=0)=>{x.beginPath();for(let i=0;i<n*2;i++){const t=i/n*Math.PI-Math.PI/2+rot,r=i%2?b:a;x.lineTo(Math.cos(t)*r,Math.sin(t)*r);}x.closePath();};
  if(k==='spark'){const g=x.createRadialGradient(0,0,2,0,0,44);g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffe9a0');g.addColorStop(.5,'rgba(255,150,40,.6)');g.addColorStop(1,'rgba(255,90,0,0)');x.fillStyle=g;x.fillRect(-48,-48,96,96);}
  else if(k==='star'){star(5,40,18);x.fillStyle='#ffd24a';x.fill();x.lineWidth=7;x.stroke();}
  else if(k==='glint'){star(4,46,7);x.fillStyle='#fff';x.fill();star(4,24,6,Math.PI/4);x.fill();}
  else if(k==='sweat'){x.beginPath();x.moveTo(0,-38);x.quadraticCurveTo(26,2,20,18);x.arc(0,16,20,0,Math.PI);x.quadraticCurveTo(-26,2,0,-38);x.fillStyle='#8fdcff';x.fill();x.lineWidth=6;x.stroke();}
  else if(k==='note'){x.lineWidth=17;const p=()=>{x.beginPath();x.moveTo(-4,24);x.lineTo(-4,-34);x.lineTo(24,-22);x.stroke();x.beginPath();x.ellipse(-16,26,15,11,-.3,0,7);x.fill();};x.fillStyle=x.strokeStyle='#17110f';p();x.lineWidth=8;x.strokeStyle=x.fillStyle='#ffe07a';x.beginPath();x.moveTo(-4,24);x.lineTo(-4,-34);x.lineTo(24,-22);x.stroke();x.beginPath();x.ellipse(-16,26,11,7.5,-.3,0,7);x.fill();}
  else if(k==='bang'){star(9,44,25,.2);x.fillStyle='#fff';x.fill();x.lineWidth=6;x.stroke();star(9,28,16,.2);x.fillStyle='#ffd24a';x.fill();}
  else if(k==='drop'){x.beginPath();x.arc(0,0,34,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=7;x.stroke();}
  else if(k==='splat'){x.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.283,r=26+7*Math.sin(a*5+1)+5*Math.sin(a*8);x.lineTo(Math.cos(a)*r,Math.sin(a)*r-6);}x.fillStyle='#fff';x.lineWidth=5;x.fill();x.stroke();for(const[u,v,r]of[[-6,28,6],[12,34,5]]){x.beginPath();x.ellipse(u,v,r,r*1.9,0,0,7);x.stroke();x.fill();}x.beginPath();x.arc(-4,8,18,0,7);x.fill();}
  else if(k==='conf'){x.fillStyle='#fff';x.fillRect(-22,-34,44,68);x.lineWidth=6;x.strokeRect(-22,-34,44,68);}
  else if(k==='wave'){x.lineWidth=13;for(const r of[16,30,43]){x.beginPath();x.arc(0,30,r,-Math.PI*.78,-Math.PI*.22);x.stroke();}x.strokeStyle='#7ff6ff';x.lineWidth=7;for(const r of[16,30,43]){x.beginPath();x.arc(0,30,r,-Math.PI*.78,-Math.PI*.22);x.stroke();}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})());}
/* p: a world point. o: v speed (rocket's space), n how many, sp spread, g gravity, life, s size, col, grow, flat (keeps its angle) */
function upFx(k,p,o={}){const S=UP.S;if(!S||UP.skip)return;const n=o.n||1,l=S.fx.worldToLocal(p.clone());for(let i=0;i<n&&S.pt.length<240;i++){const smoke=k==='smoke',m=new THREE.Sprite(new THREE.SpriteMaterial({map:smoke?opPfTex(i%3):upTex(k),color:o.col||0xffffff,transparent:true,depthWrite:false,alphaTest:smoke?.35:0,toneMapped:false,blending:k==='spark'?THREE.AdditiveBlending:THREE.NormalBlending,rotation:o.flat?0:Math.random()*6.28}));m.position.copy(l);m.raycast=()=>{};m.renderOrder=6;
  const sp=o.sp==null?1:o.sp,v=(o.v?upV(o.v):new V3()).add(new V3().randomDirection().multiplyScalar(sp*(.4+.6*Math.random())));S.fx.add(m);S.pt.push({m,v,g:o.g==null?(k==='spark'?5:k==='smoke'?-.35:3):o.g,a:0,L:(o.life||.7)*(.7+.6*Math.random()),s:(o.s||.1)*(.75+.5*Math.random()),gr:o.grow||(smoke?1.6:0),w:o.flat?0:(Math.random()-.5)*(k==='spark'?0:8),sm:smoke||k==='wave',bo:k==='spark'||k==='conf'||k==='drop',dg:k==='conf'?2.2:0});}}
function upFxTick(dt){const S=UP.S;for(let i=S.pt.length-1;i>=0;i--){const q=S.pt[i];q.a+=dt/q.L;if(q.a>=1){S.fx.remove(q.m);q.m.material.dispose();S.pt.splice(i,1);continue;}q.v.y-=q.g*dt;if(q.sm||q.dg)q.v.multiplyScalar(Math.exp(-dt*(q.dg||2.5)));q.m.position.addScaledVector(q.v,dt);if(q.bo&&q.m.position.y<UP_G+.02&&q.v.y<0){q.v.y*=-.35;q.v.x*=.6;q.v.z*=.6;q.m.position.y=UP_G+.02;}q.m.material.rotation+=q.w*dt;const e=q.sm?Math.min(1,q.a*5)*(1+q.a*q.gr):Math.min(1,q.a*9)*(1-Math.max(0,q.a-.6)/.4);q.m.scale.setScalar(Math.max(.001,q.s*e));q.m.material.opacity=q.sm?1-Math.max(0,q.a-.55)/.45:1;}}
const upS=(n,rate=1,g=.6,at=0,o)=>{if(!UP.skip)try{sample(n,{rate,g,at,...o});}catch(e){}};
const upHit=(g=.7,r=1)=>{upS('impact-medium-soft',.95*r,g);upS('impact-light-soft',1.5*r,g*.6,.01);},upClang=(g=.6,r=1)=>{upS('mechanical-latch-heavy',1.35*r,g);upS('impact-medium-soft',1.3*r,g*.7);},upBoing=(g=.7,r=1)=>upS('move-spring',.9*r,g),upFizz=(d=.8,g=.35)=>{upS('bol-fry',1.7,g,0,{dur:d,off:.3});upS('lum-hiss',1.3,g*.35,0,{dur:d});},upWhoo=(g=.5,r=1)=>upS('whoosh-fast-soft',r,g);
/* ---- the alien ---- */
function upArmQ(sx,rest,H,spec,sh){if(!spec)return null;let d;if(spec.to){d=H.worldToLocal(spec.to.clone()).multiplyScalar(1/ALIEN_H).sub(sh);}else d=new V3(sx<0?spec[0]:-spec[0],spec[1],spec[2]);return new THREE.Quaternion().setFromUnitVectors(rest,d.normalize());}
const UP_SR=new THREE.Vector3(-.08,.23,.14),UP_HR=new THREE.Vector3(-.19,.21,.28),UP_SL=new THREE.Vector3(.1,.19,.14),UP_HL=new THREE.Vector3(.22,.17,.27),UP_NK=new THREE.Vector3(0,.36,.02);
function upAlien(dt){const S=UP.S,A=S.A,U=alien.userData,b=U.body;AT.U.uIdle.value+=dt;AT.U.uAmp.value=0;alien.visible=A.vis!==false;if(!alien.visible)return;const k=A.snap?1:1-Math.exp(-dt*(A.k||13)),ka=1-Math.exp(-dt*20),t=UP.t;
  const fl=A.nb?0:1;S.ap=S.ap||A.p.clone();S.ap.lerp(A.p,k);S.al=S.al||A.look.clone();S.al.lerp(A.look,A.snap?1:1-Math.exp(-dt*11));
  S.of=S.of||new V3();const up=S.ap.clone().normalize(),p=S.ap.clone().add(S.of).addScaledVector(up,fl*(.022*Math.sin(t*3.1)+.008*Math.sin(t*7.3)));alien.position.copy(p);let f=S.al.clone().sub(p);f.addScaledVector(up,-f.dot(up));if(f.lengthSq()<1e-6)f.copy(S.N);f.normalize();
  alien.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3().crossVectors(up,f),up,f));alien.scale.setScalar(A.big||1);
  S.ln=S.ln??0;S.rl=S.rl??0;S.ln+=((A.ln||0)-S.ln)*ka;S.rl+=((A.rl||0)-S.rl)*ka;b.position.set(0,0,0);b.rotation.set(S.ln,A.sp||0,S.rl);const sy=A.sy||1,sx=A.sx||1/Math.sqrt(sy);b.scale.set(sx,sy,A.sz||sx);
  if(A.tum){/* head over heels about his own middle */const c=.42*ALIEN_H;b.rotation.x=A.tum;b.position.set(0,c-c*Math.cos(A.tum),-c*Math.sin(A.tum));}
  alien.updateMatrixWorld(true);const hd=A.hd||[0,0,0];S.hd=(S.hd||[0,0,0]).map((v,i)=>v+((hd[i]||0)-v)*ka);AT.U.uHeadM.value.setFromMatrix4(_apM4.makeRotationFromEuler(_apE.set(S.hd[1],S.hd[0],S.hd[2],'YXZ')));
  S.qr=S.qr||new THREE.Quaternion();S.ql=S.ql||new THREE.Quaternion();const idle=i=>[-.5,-.25+.08*Math.sin(t*2.3+i),.75],T=A.tool&&S.tools[A.tool];
  const tip=T&&A.tip?A.tip:null,rs=tip&&!A.r?{to:tip}:A.r||idle(0);let qr=upArmQ(-1,AP_REST_R,b,rs,UP_SR);
  if(A.sw>0&&tip){/* wound up: the arm goes back over his shoulder */qr=new THREE.Quaternion().setFromUnitVectors(AP_REST_R,new V3(-.35,1,.35).normalize()).slerp(qr,1-Math.min(1,A.sw));}
  S.qr.slerp(qr,A.sw!=null?1:ka);S.ql.slerp(upArmQ(1,AP_REST_L,b,A.l||idle(1),UP_SL),ka);AT.U.uArmRM.value.setFromMatrix4(_apM4.makeRotationFromQuaternion(S.qr));AT.U.uArmLM.value.setFromMatrix4(_apM4.makeRotationFromQuaternion(S.ql));
  const pawR=UP_HR.clone().sub(UP_SR).applyQuaternion(S.qr).add(UP_SR).multiplyScalar(ALIEN_H),pawL=UP_HL.clone().sub(UP_SL).applyQuaternion(S.ql).add(UP_SL).multiplyScalar(ALIEN_H);S.pawR=b.localToWorld(pawR.clone());S.pawL=b.localToWorld(pawL.clone());
  /* he stands just as far off as the tool is long, so it never leaves his paw */if(tip&&!A.r){if(!(A.sw>.05)){const v=tip.clone().sub(S.pawR),d=v.length();S.of.addScaledVector(v.multiplyScalar(1/Math.max(d,.01)),(d-T.userData.L*.96)*(1-Math.exp(-dt*12)));if(S.of.length()>.7)S.of.setLength(.7);}}else S.of.multiplyScalar(Math.exp(-dt*9));
  for(const n in S.tools){if(n==='__sh')continue;const g=S.tools[n];g.visible=n===A.tool;if(!g.visible)continue;if(A.grab&&S.tk!==n){S.tk=n;}const L=g.userData.L;let ax;
    if(tip){const l=b.worldToLocal(tip.clone());ax=l.clone().sub(pawR);const far=ax.length();ax.normalize();if(A.sw>0)ax.lerp(new V3(-.15,.95,-.75).normalize(),Math.min(1,A.sw)).normalize();const s=A.sw>0?Math.min(1,A.sw):0;g.position.copy(l).addScaledVector(ax,-L).lerp(pawR,Math.max(s,upR(L*1.5,L*2.4,far)));}
    else{ax=A.ax?upV(A.ax).normalize():new V3(-.25,.9,.45).normalize();g.position.copy(pawR);}
    g.quaternion.setFromUnitVectors(UP_Y,ax);if(A.roll)g.rotateY(A.roll);if(g.userData.f)g.userData.f.scale.set(1+.2*Math.random(),A.fire?.8+.5*Math.random():.001,1+.2*Math.random());}
  /* the welder's mask sits on his face, or up on his forehead */
  if(S.mask){S.mask.visible=A.mask!=null;if(A.mask!=null){S.mk=(S.mk??0)+(A.mask-(S.mk??0))*(1-Math.exp(-dt*16));const q=new THREE.Quaternion().setFromEuler(_apE.set(S.hd[1],S.hd[0],S.hd[2],'YXZ'));S.mask.position.copy(new V3(0,.541,.176).sub(UP_NK).applyQuaternion(q).add(UP_NK).multiplyScalar(ALIEN_H));S.mask.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(AP_X,-1.45*(1-S.mk)));}}
  if(S.held){/* carried in front of him in both arms */const c=b.localToWorld(new V3(0,(S.held.y??.22),(S.held.z??.46)));S.held.g.parent.worldToLocal(c);S.held.g.position.copy(c);const q=new THREE.Quaternion(),pq=new THREE.Quaternion();b.getWorldQuaternion(q);S.held.g.parent.getWorldQuaternion(pq);S.held.g.quaternion.copy(pq.invert().multiply(q)).multiply(S.held.q||new THREE.Quaternion());}
  const h=p.length()-R-upGround(p.clone().normalize());U.shadow.position.y=-h+.03;U.shadow.visible=h<1.6;U.shadow.scale.setScalar(Math.max(.3,1-h*.35));U.hm.visible=false;if(U.tip){const q=1+.12*Math.sin(t*3.2)+(A.glow||0);U.tip.scale.setScalar(q);U.tip.children[1].intensity=.7+(A.glow||0)+(A.arc||0);}}
/* black with soot, or as he was (k 0..1) */
function upSoot(k){const S=UP.S;if(!S.sk){S.sk=[];alien.userData.body.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&o.material.onBeforeCompile&&/alien/.test(o.material.customProgramCacheKey()))S.sk.push([o.material,o.material.color.clone()]);});}for(const[m,c]of S.sk)m.color.copy(c).multiplyScalar(1-.86*k);}
/* ---- Little looks on from beside the rocket ---- */
function upLittle(dt){const S=UP.S,M=S.M,T=hsAv();if(!T||!fp)return;avatar.visible=true;try{selfHide(false);selfNoHead(false);}catch(e){}M.t=(M.t||0)+dt;if(M.do!==M.d0){M.d0=M.do;M.t=0;}const t=M.t,G=UP.t;
  const p=upW(M.x,UP_G,M.z),up=p.clone().normalize();fp.p.copy(up);fp.y=Math.max(groundH(up),-.35);const tg=M.look||alien.position,f0=S.M0r.clone().sub(p),f=f0.addScaledVector(up,-f0.dot(up)).normalize(),rt=new V3().crossVectors(up,f),d=tg.clone().sub(p.clone().addScaledVector(up,1.1));let yaw=Math.atan2(d.dot(rt),d.dot(f)),pit=-Math.atan2(d.dot(up),Math.hypot(d.dot(rt),d.dot(f)));yaw=Math.max(-.9,Math.min(.9,yaw));M.yw=(M.yw||0)+(yaw-(M.yw||0))*Math.min(1,dt*8);M.pt=(M.pt||0)+(Math.max(-.7,Math.min(.5,pit))-(M.pt||0))*Math.min(1,dt*8);
  const m=(x,y,z,pl,dir)=>[0,1].map(i=>({w:1,m:new V3((i?1:-1)*x,y,z),pole:new V3(1,-.4,-.2),palm:pl||new V3(-1,0,.1),dir:dir||new V3(-.1,1,.35)}));
  let dv={kick:0,flut:0,spread:.03,yaw:M.yw,pit:M.pt,pi:.04*Math.sin(G*1.7),pid:0,ab:.06,el:.28,ub:[0,M.yw*.18,0],sy:1+.008*Math.sin(G*2),an:0},hop=0;
  if(M.do==='clap'){const c=.03+.11*Math.abs(Math.sin(t*9));dv.hands=m(c,.60,.27);dv.ub=[.04,0,.04*Math.sin(t*4.5)];hop=.05*Math.abs(Math.sin(t*4.5));dv.sy=1+.03*Math.sin(t*9);if(Math.sin(t*9)*Math.sin((t-dt)*9)<0)upS('impact-light-soft',2.1,.22);}
  else if(M.do==='cheer'){const j=(t*1.7)%1;hop=.42*4*j*(1-j)*(t<3?1:0);{const w=.05*Math.sin(t*13);dv.hands=[0,1].map(i=>({w:1,m:new V3((i?1:-1)*(.36+w*(i?1:-1)),.98,.10),pole:new V3(1,.1,-.4),palm:new V3(0,.1,1),dir:new V3(.25,1,.1)}));}dv.kick=.25*Math.sin(j*Math.PI);dv.spread=.10;dv.sy=1+.10*Math.sin(j*6.28);dv.pit=-.25;}
  else if(M.do==='flinch'){const k=Math.min(1,t/.12);dv.ub=[-.22*k,0,.04*Math.sin(t*40)*Math.exp(-t*3)];dv.hands=m(.15,.74,.17,new V3(-.8,0,-.5),new V3(-.25,1,.1));dv.sy=1-.07*k;dv.spread=.06;hop=.12*upHump(0,.28,t);}
  else if(M.do==='cover'){dv.ub=[-.10,.15,0];dv.pit=.22;dv.hands=m(.10,.80,.27,new V3(-.2,0,-1),new V3(-.35,1,-.1));}
  else if(M.do==='dance'){const b=t*6.6;hop=.05*Math.abs(Math.sin(b));dv.ub=[.04,.18*Math.sin(b),.12*Math.sin(b)];dv.pi=.7+.5*Math.sin(b);dv.pid=.6*Math.cos(b);dv.el=1.0;dv.ab=.2;dv.kick=.12*Math.sin(b);dv.flut=.22*Math.sin(b);dv.sy=1+.03*Math.sin(b*2);}
  else if(M.do==='point'){dv.pi=.1;dv.hands=[{w:Math.min(1,t*5),m:new V3(-.16,.72,.42),pole:new V3(1,-.5,-.3),palm:new V3(0,-1,0),dir:new V3(0,.35,1)},null];}
  else if(M.do==='laugh'){const h=Math.sin(t*16);dv.ub=[.22+.05*h,0,0];dv.pit=.25+.06*h;dv.hands=m(.10,.44,.20,new V3(-.2,0,-1),new V3(-1,.1,.2));dv.sy=1+.025*h;hop=.02*Math.abs(h);}
  dvPut(dvQ(up,f),0,p.addScaledVector(up,hop));toonAnim(T,dt,{speed:0,air:false,vy:0,swim:false,dv});}
/* ---- a film ---- */
function upFilm(from,done){const to=from+1,R0=rocketObj();if(!R0||!R0.o||!fp||!TOON.tpl||UP.on){if(done)done();return false;}const mdl=R0.o.getObjectByName('Hull')?.parent;if(!mdl){if(done)done();return false;}
  R0.o.updateMatrixWorld(true);const kinds=['junk','patched','intact','big','big'],look=rkLook(),kNew=rkFixedKind(),kOld=from===0?'junk':(()=>{const l=profile.level;profile.level=from;try{return rkFixedKind();}finally{profile.level=l;}})();
  const same=from>0&&from<3&&kOld===kNew,Q=UPS[same?0:to]||UPS[0],M0=mdl.matrixWorld.clone(),N=new V3(0,0,1).transformDirection(M0),X=new V3(1,0,0).transformDirection(M0),O=new V3(0,UP_G,0).applyMatrix4(M0);
  const S=UP.S={from,to,Q,look,kOld,kNew,M0,N,X,gp:O.clone(),g0:O.length()-R,M0r:new V3(0,.5,0).applyMatrix4(M0),fx:new THREE.Group(),rk:new THREE.Group(),g:new THREE.Group(),pt:[],tools:{},U:upUni(),pose:{},A:null,M:{x:1.75,z:1.35,do:'watch'},hid:[],ci:0,o:R0.o,ov:R0.o.visible,mdl};
  UP.on=true;UP.t=0;UP.skip=0;scene.add(S.g);S.g.matrixAutoUpdate=false;S.g.matrix.copy(M0);S.g.updateMatrixWorld(true);S.g.add(S.rk,S.fx);R0.o.visible=false;S.prof=y=>.42;
  for(const n of Q.tools||[]){const g=new THREE.Group();g.userData.L=UP_TOOLS[n](g);g.visible=false;alien.userData.body.add(g);S.tools[n]=g;}
  if(Q.mask){const g=new THREE.Group();const sh=(r,h,w,c,y=0,ink=.010)=>{const q=new THREE.CylinderGeometry(r*.94,r,h,22,4,true,-w,w*2),P=q.attributes.position;for(let i=0;i<P.count;i++){const v=P.getY(i)/h;P.setXYZ(i,P.getX(i)*(1-.5*v*v),P.getY(i)+y,P.getZ(i)*(1-.35*v*v));}q.computeVertexNormals();return upM(g,q,upTM(c,{side:THREE.DoubleSide}),0,0,0,{ink});};sh(.200,.34,1.35,0x53657f);sh(.212,.115,.75,0xf0b429,.02,.006);sh(.217,.07,.62,0x0b1a10,.02,.001);for(const x of[-1,1])upM(g,upCy(.03,.03),0x2a2f38,x*.195,.02,.02,{r:[0,0,Math.PI/2],ink:.006});S.mask=g;g.visible=false;alien.userData.body.add(g);}
  try{upClear(S);}catch(e){console.warn('clear',e);}
  S.free=alienP?alienP.clone():null;S.av=alien.visible;S.ready=0;try{Q.build(S);}catch(e){console.error('upgrade film',e);upOff();if(done)done();return false;}
  S.home=upComesBy();upStep(0);const L=Q.cam,shots=[{T:3,keep:1,cam:()=>upCam(L[0][1],0),tick:(k,dt)=>{/* in the dark until its shaders are ready */if(S.ready)CIN.t=9;else CIN.t=Math.min(CIN.t,2.6),S.wt=(S.wt||0)+dt,S.wt>2.4&&(S.ready=1);cinEl().querySelector('.fd').style.opacity=1;},end(){}}];
  for(let i=0;i<L.length;i++){const a=L[i][0],b=i+1<L.length?L[i+1][0]:Q.T;shots.push({T:b-a,in:i?0:.45,out:i===L.length-1?.5:0,do(){UP.t=Math.max(UP.t,a);const c=L[i][1],q=typeof c==='function'?c(S):c;S.Mp=q.M||null;upHide(q);},cam:(k,t)=>upCam(L[i][1],k,t),tick:(k,dt)=>upStep(dt)});}
  try{const rt=renderer.getRenderTarget();renderer.setRenderTarget(composer.renderTarget1);const p=renderer.compileAsync(S.g,camera,scene);renderer.compileAsync(alien,camera,scene).catch(()=>{});renderer.setRenderTarget(rt);p.then(()=>{S.ready=1;}).catch(()=>{S.ready=1;});}catch(e){S.ready=1;}
  CIN.me=0;cinPlay(shots,{done:()=>{CIN.me=undefined;upOff();if(done)done();}});return true;}
function upCam(c,k,t=0){if(typeof c==='function')c=c(UP.S);const q=c.lin?k:upE(k),l=(a,b)=>b?a.map((v,i)=>upL(v,b[i],q)):a,e=l(c.e,c.e1),g=l(c.t,c.t1),S=UP.S;let E=upW(e[0],e[1]+.1,e[2]),G=upW(g[0],g[1]+.17,g[2]);if(c.fo){const p=(typeof c.fo==='function'?c.fo(S):alien.position.clone().addScaledVector(alien.position.clone().normalize(),.4));G.lerp(p,c.fk||.6);}
  const d=E.clone().normalize(),lo=R+upGround(d)+.22;if(E.length()<lo)E=d.multiplyScalar(lo);if(S.shk>.001){E.add(new V3().randomDirection().multiplyScalar(S.shk*.05));}return{e:E,t:G,fov:2+upL(c.f||42,c.f1||c.f||42,q),up:S.gp.clone().normalize().lerp(E.clone().normalize(),.5).normalize(),roll:c.roll||0};}
/* what stands in the working space (2.4 m round the rocket) or between it and the camera steps aside while the film runs; not what the rocket stands on */
function upClear(S){const own=S.gp;for(const k in state.items){const x=state.items[k],o=objs.items.get(k);if(!o||o===S.o||!o.visible||!x||/park|path|bridge|floor|pdirt|prock|pbrick|dock|jetty|ssafe/.test(x.type))continue;const p=x.p?new V3(...x.p).normalize():o.position.clone().normalize();if(p.angleTo(own.clone().normalize())*R<2.4){o.visible=false;S.hid.push(o);}else{const v=p.clone().multiplyScalar(R).sub(own);S.near=S.near||[];if(v.length()<9)S.near.push([o,v.dot(S.X),v.dot(S.N)]);}}}
function upHide(c){try{const S=UP.S;if(typeof c==='function')c=c(S);const rc=new THREE.Raycaster();for(const e of[c.e,c.e1||c.e])for(const g of[c.t,[0,.2,0],[S.M.x,.5,S.M.z]]){const a=upW(...e),b=upW(...g),d=b.clone().sub(a),L=d.length();rc.set(a,d.normalize());rc.near=0;rc.far=L-.5;rc.camera=camera;for(const h of rc.intersectObjects([groups.items,groups.walls],true)){let o=h.object;while(o.parent&&o.parent!==groups.items&&o.parent!==groups.walls)o=o.parent;if(/park/.test(state.items[o.userData.key]?.type||''))continue;if(o!==S.o&&o.visible&&o.parent){o.visible=false;S.hid.push(o);}}}
    /* and whatever stands in the lane from the lens to the rocket, or right by the lens */
    for(const[o,x,z]of S.near||[]){if(!o.visible)continue;for(const e of[c.e,c.e1||c.e]){const L=e[0]*e[0]+e[2]*e[2],q=Math.max(0,Math.min(1.25,(x*e[0]+z*e[2])/L));if(Math.hypot(x-e[0]*q,z-e[2]*q)<(q>.5?1.7:1.3)){o.visible=false;S.hid.push(o);break;}}}}catch(e){}}
function upStep(dt){const S=UP.S,Q=S.Q;UP.t+=dt;const t=UP.t;S.A={p:null,look:S.M0r.clone(),hd:[0,0,0]};S.pose={px:0,py:0,pz:0,rx:0,rz:0,sy:1,sx:0};S.shk=Math.max(0,(S.shk||0)-dt*2.2);S.held=null;
  try{Q.act(S,t,dt);}catch(e){if(!S.err){S.err=1;console.error('upgrade film',e);}}
  if(!S.A.p)S.A.p=upW(1.2,.2,1.2);if(S.Mp){S.M.x=S.Mp[0];S.M.z=S.Mp[1];}const P=S.pose,sx=P.sx||1/Math.sqrt(P.sy);S.rk.rotation.set(P.rx,P.ry||0,P.rz);S.rk.scale.set(sx,P.sy,sx);/* it leans and is squashed from the ground up */S.rk.position.set(0,-UP_G*P.sy,0).applyEuler(S.rk.rotation).add(new V3(P.px,P.py+UP_G,P.pz));S.g.updateMatrixWorld(true);if(!S.in){S.in=1;}
  while(S.ci<Q.cue.length&&Q.cue[S.ci][0]<=t){try{Q.cue[S.ci][1](S);}catch(e){console.warn('cue',e);}S.ci++;}
  S.g.traverse(o=>{const u=o.userData.upU;if(u){u.uInvU.value.copy(o.matrixWorld).invert();}});upFxTick(dt);}
/* is he here, or does he have to be fetched (he comes down on a bungee and is pulled up again) */
function upComesBy(){try{return!!(alienHere()||compWith('alien')&&compShown());}catch(e){return false;}}
function upOff(){const S=UP.S;if(!S)return;UP.on=false;UP.S=null;try{upSoot0(S);}catch(e){}for(const n in S.tools)alien.userData.body.remove(S.tools[n]);if(S.mask)alien.userData.body.remove(S.mask);scene.remove(S.g);S.o.visible=S.ov;for(const o of S.hid)if(!o.userData.hzOff)o.visible=true;alien.scale.setScalar(1);const b=alien.userData.body;b.scale.set(1,1,1);b.rotation.set(0,0,0);b.position.set(0,0,0);alien.userData.shadow.visible=true;alien.userData.shadow.scale.setScalar(1);alien.visible=S.av;
  const T=TOON.av;if(T&&T.U){T.dvOn=0;T.U.uWl.value=0;T.U.uUb.value.set(0,0,0);T.mov.scale.set(1,1,1);}for(const q of S.pt)q.m.material.dispose();S.g.traverse(o=>{if(o.isMesh&&o.userData.upOwn)o.geometry.dispose();});}
function upSoot0(S){if(S.sk)for(const[m,c]of S.sk)m.color.copy(c);}
{const a0=alienUpdate;alienUpdate=function(dt,t){if(UP.on&&UP.S&&UP.S.A){upAlien(dt);return;}a0(dt,t);};
 const v0=avatarUpdate;avatarUpdate=function(dt){if(UP.on&&UP.S&&UP.S.A){upLittle(dt);return;}v0(dt);};}
/* a stand-in put into S.rk (or a piece into S.g): its inverse matrix is kept up to date for the shader */
function upAdd(S,g,U,par){g.userData.upU=U;(par||S.rk).add(g);return g;}
/* ---- from the button on the rocket's screen ---- the level is already paid for and saved: out of the cabin, the film, back into the cabin */
function upWatch(from,msg){const was=UP.was;UP.was=null;const inside=!!rkInside,p0=fp&&fp.p.clone(),y0=fp&&fp.y,f0=fp&&fp.f.clone(),rp=inside?{p:rkInside.p.clone(),y:rkInside.y,tp:rkInside.tp0}:was?{p:was.p.clone(),y:was.y,tp:was.tp0}:null,say=()=>toast(...msg);
  if(!fp||flight||CIN.on){say();return;}$('rocket').hidden=true;if(inside){exitRocketQuiet();fp.tp=rp.tp;}try{rkRefit();}catch(e){}
  const back=()=>{if(!fp)return;const e=cinEl().querySelector('.fd');if(rp){fp.p.copy(rp.p);fp.y=rp.y;fp.vy=0;/* the shore the rocket was pushed onto may be somewhere else now */const R1=rocketObj();if(R1&&R1.o&&fp.p.angleTo(R1.o.position.clone().normalize())*R>4){const w=upBeside(R1.o);fp.p.copy(w);fp.y=null;}delete fp.tpAfter;enterRocketNow();if(!rkInside)fp.tp=rp.tp;}else{delete fp.tpAfter;fp.p.copy(p0);fp.y=y0;fp.f.copy(f0);}lastP.copy(fp.p);say();};
  if(!upFilm(from,back))back();}
function upBeside(o){const n=new V3(0,0,1).transformDirection(o.matrixWorld);const d=o.position.clone().addScaledVector(n,1.6).normalize();if(waterDist(d)>.2)return d;const s=nearestShore(d,.6);return s||d;}
