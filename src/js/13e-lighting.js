/* ---------- lighting (13e): sun shadows, sky and bounce light, reflections, lamps, exposure, graphics quality ----------
   What the pipeline does each frame (lightTick, called from the loop just before the composer renders):
   - the sun: a DirectionalLight whose shadow map covers a box round where you are (sized from the camera distance), snapped
     to whole shadow texels so edges don't crawl as you move. The planet ground is a custom shader, so it samples the same map
     itself (planetShadow in 03). The sun's strength follows its height in YOUR sky (the planet is round): it fades out across
     the terminator and warms to orange near the horizon, on top of each planet's own sun colour (setTheme in 04).
   - sky and bounce: a HemisphereLight pointing along the local up: the sky's own colour from above, the ground's colour from
     below (light bounced off grass, street or paper). The old flat ambient stays only as a small floor.
   - reflections: an environment map (PMREM) of the local sky, ground and sun glow, rebuilt when you've moved far enough
     round the planet or the light has changed. Metal, glass and paint reflect it; water reflects the sky in its own shader.
   - lamps: a few point lights (how many: quality) move to the lamps, lanterns, campfires and candles nearest the camera,
     brighter at night, campfires and candles flicker.
   - post (farBlur in 00): ambient occlusion from the depth buffer (half resolution, blurred keeping edges), haze with distance
     in the sky's colour, light shafts round the sun, and exposure that adapts to a measured average brightness.
   Quality (GFX, Settings): low / medium / high / ultra */
/* how lamp light thins out with distance (the user: a bigger circle of light, just as bright at the lamp). Softer than the real
   inverse square and reaching LAMP_REACH times as far; LAMP_K keeps it as bright as before 1.4 m from the bulb */
var LAMP_DECAY=1.25,LAMP_REACH=2.3,LAMP_K=Math.pow(1.4,LAMP_DECAY-2);
var GFX_Q={low:{sh:0,ao:0,shaft:0,lamps:2,pr:1},medium:{sh:2048,ao:8,shaft:12,lamps:3,pr:1.5},high:{sh:3072,ao:12,shaft:20,lamps:4,pr:1.5},ultra:{sh:4096,ao:16,shaft:28,lamps:6,pr:2}};
var GFX={q:'high',P:null};
var LIT={th:null,base:null,hemi:null,pool:[],env:null,envUp:new THREE.Vector3(),envT:-99,envDay:-1,pm:null,envScene:null,envMat:null,sweepT:0,lampT:0,lamps:[],
  exp:1,expT:1,lumRT:null,lumBuf:null,lumQ:null,lumN:0,dayK:1,up:new THREE.Vector3(0,1,0)};
/* sky above / ground below for the bounce light and the reflections, per planet look */
var LIT_GROUND={earth:0x3d6a28,desert:0x24232c,cyber:0x141226,noir:0xbdbab2,bolon:0x93714a,magic:0x4a4a78,mecharis:0x6a5a44};
/* the light that comes up off the ground: grass green, city grey, fried plantain... */function litGround(){return typeof BOL!=='undefined'&&BOL.on?LIT_GROUND.bolon:typeof MAG!=='undefined'&&MAG.on?LIT_GROUND.magic:typeof MEC!=='undefined'&&MEC.on?LIT_GROUND.mecharis:LIT_GROUND[theme]||LIT_GROUND.earth;}
var LIT_HEMI={earth:[.85,.55],desert:[.75,.45],cyber:[.65,.4],noir:[.9,.6]};/* [hemisphere strength, how much of the old flat ambient stays] */
function gfxLoad(){try{const q=(typeof SET!=='undefined'&&SET.gfx)||'high';GFX.q=GFX_Q[q]?q:'high';}catch(e){GFX.q='high';}GFX.P=GFX_Q[GFX.q];}
gfxLoad();
/* the Sharpness slider (Esc menu, Graphics): a share of the full resolution */
function gfxRes(){return Math.max(.4,Math.min(1,(SET.res||100)/100));}
function gfxApply(){GFX.P=GFX_Q[GFX.q];const P=GFX.P;
  renderer.setPixelRatio(Math.min(devicePixelRatio,P.pr)*gfxRes());renderer.setSize(innerWidth,innerHeight,false);composer.setPixelRatio?composer.setPixelRatio(Math.min(devicePixelRatio,P.pr)*gfxRes()):0;composer.setSize(innerWidth,innerHeight);
  const on=P.sh>0;if(renderer.shadowMap.enabled!==on){renderer.shadowMap.enabled=on;scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];ms.forEach(m=>m.needsUpdate=true);});}
  sun.castShadow=on;if(on&&sun.shadow.mapSize.x!==P.sh){sun.shadow.mapSize.set(P.sh,P.sh);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
  /* the lamp pool: a fixed number of lights (changing the count recompiles every shader, so only here) */
  while(LIT.pool.length<P.lamps){const l=new THREE.PointLight(0xffc27a,0,7,LAMP_DECAY);l.visible=true;scene.add(l);LIT.pool.push(l);}
  while(LIT.pool.length>P.lamps){const l=LIT.pool.pop();scene.remove(l);l.dispose&&l.dispose();}
  farBlur.uniforms.uAOOn.value=P.ao?1:0;farBlur.uniforms.uShaftN.value=P.shaft;smaa.enabled=P.sh>0;/* anti-aliasing from Medium up */}
/* ---- setup ---- */
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
/* the shadow map is drawn once a frame (lightTick asks for it), not again for every other render (minimap, hands, previews) */
renderer.shadowMap.autoUpdate=false;
/* things on a layer only the sun's camera has on (tower and mountain stand-ins on 2, your own figure in first person) do cast: three.js asks
   the main camera's layers, so they never did */
{const r0=renderer.shadowMap.render;renderer.shadowMap.render=function(ls,sc,cam){const m=cam.layers.mask;cam.layers.mask=m|sun.shadow.camera.layers.mask;try{r0.call(this,ls,sc,cam);}finally{cam.layers.mask=m;}};}
sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun.shadow.camera.near=.5;
LIT.hemi=new THREE.HemisphereLight(0xbfdfff,0x3d6a28,.8);scene.add(LIT.hemi);
for(const o of[sunBall,moon])o.userData.noShadow=1;
gfxApply();
/* the ground's textures seen at a slant: anisotropic filtering keeps them sharp instead of smearing or sparkling */
try{const an=renderer.capabilities.getMaxAnisotropy();for(const t of[grassTex,sandTex])if(t){t.anisotropy=an;t.needsUpdate=true;}}catch(e){}
/* ---- which things cast and catch shadows ----
   every mesh that is lit and solid casts and catches; ink outlines (back faces), see-through and glowing (additive) things
   don't cast; custom-shader things (planet, water, sky) are left alone. New things are picked up by a sweep twice a second */
function litMatOk(m){return m&&(m.isMeshStandardMaterial||m.isMeshToonMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshPhysicalMaterial);}
/* how much of the sky's light a material gets, once */
function litEnv(m){if(m.isMeshStandardMaterial&&m.userData.envSet!==1){m.userData.envSet=1;const glass=m.transparent||m.roughness<.18;m.envMapIntensity=glass?1.1:m.metalness>.4?.85:.45;}}
function litSweep(){if(!renderer.shadowMap.enabled)return;
  scene.traverse(o=>{if(o.userData.lsw===LIT.sw)return;
    /* faint guide lines (grids, outlines) must not write depth, or the occlusion sees them */
    if(o.isLine||o.isPoints){o.userData.lsw=LIT.sw;const m=o.material;if(m&&m.transparent&&m.depthWrite){m.depthWrite=false;}return;}
    if(!o.isMesh)return;o.userData.lsw=LIT.sw;
    if(o.userData.noShadow||o.isSprite){o.castShadow=false;o.receiveShadow=!!o.userData.recvShadow;return;}
    const ms=Array.isArray(o.material)?o.material:[o.material];let cast=true,recv=false;
    for(const m of ms){if(!m){cast=false;continue;}if(m.isShaderMaterial||m.isRawShaderMaterial){cast=false;continue;}
      if(m.side===THREE.BackSide&&m.isMeshBasicMaterial)cast=false;/* ink */
      if(m.blending===THREE.AdditiveBlending||(m.transparent&&m.opacity<.9)||m.alphaTest>0&&m.transparent)cast=false;
      if(m.colorWrite===false||m.visible===false)cast=false;if(litMatOk(m))recv=true;
      litEnv(m);}
    o.castShadow=cast;o.receiveShadow=recv&&!o.userData.noRecv;});}
LIT.sw=1;
/* ---- the environment: the local sky (scene background colour, already blended to space at night or from orbit), a
   brighter horizon, the ground colour below, a soft warm glow round the sun ---- */
function litEnvBuild(up){if(!LIT.pm){LIT.pm=new THREE.PMREMGenerator(renderer);
    LIT.envMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uUp:{value:new THREE.Vector3()},uSun:{value:new THREE.Vector3()},uSky:{value:new THREE.Color()},uGround:{value:new THREE.Color()},uSunC:{value:new THREE.Color()}},
      vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform vec3 uUp,uSun,uSky,uGround,uSunC;varying vec3 vD;void main(){vec3 d=normalize(vD);float h=dot(d,uUp);
        vec3 c=mix(uSky*1.35,uSky*.9,smoothstep(0.,.6,h));c=mix(uGround,c,smoothstep(-.06,.04,h));
        float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,12.)*.9+pow(s,400.)*6.)*step(-.05,h);gl_FragColor=vec4(c,1.);}`});
    LIT.envScene=new THREE.Scene();LIT.envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),LIT.envMat));}
  const U=LIT.envMat.uniforms;U.uUp.value.copy(up);U.uSun.value.copy(sunDir);U.uSky.value.copy(scene.background);
  U.uGround.value.set(litGround()).multiplyScalar(.25+.75*LIT.dayK);U.uSunC.value.copy(sun.color).multiplyScalar(LIT.dayK);if(MW.deep>.02){/* deep in the mine there's no sky to reflect */const k=1-.88*MW.deep;U.uSky.value.multiplyScalar(k);U.uGround.value.multiplyScalar(k);U.uSunC.value.multiplyScalar(k);}LIT.envDeep=MW.deep||0;
  const old=LIT.env;LIT.env=LIT.pm.fromScene(LIT.envScene,0,.1,100);scene.environment=LIT.env.texture;if(old)old.dispose();
  LIT.envUp.copy(up);LIT.envDay=LIT.dayK;LIT.envT=performance.now()/1000;}
/* ---- lamps ---- */
var LIT_LAMP={mirled:[0xf6f2ff,2.4,4.5,1.5],mirvan:[0xffe0b4,3.4,5.5,1.5],mlampf:[0xffd49a,4,6.5,1.45],mlampt:[0xffd49a,2.5,4.5,.38],mlampa:[0xffd49a,4.5,7,1.6],clight:[0xfff0d0,4.5,7.5,2.1],cspot:[0xfff4e2,4,7.5,2.9],lamp:[0xffc27a,17,9,3.4,0,.72],lantern:[0xffb35a,4,6,.9],nlamp:[0xfff2d8,5,7,2.3],campfire:[0xff8a3a,7,8,.5,1],mlantern:[0xffb35a,4,6,.9],mghotel:[0xffd49a,2.5,4.5,1.4],mgdiner:[0xffb070,2.5,5,1.8],gcandles:[0xffc070,2.5,5,.6,1],xled:[0xff4fd0,3,6,1],xledarch:[0x4ff0ff,4,7,2.5],ssafe:[0xff9a40,9,16,1.7,1],gcrystal:[0x7af0ff,4,8,.7]};
var LIT_MINE=[0xffb866,11,9.5,1.45];/* the mine's lanterns have to light whole halls */
function litLamps(dt){const P=GFX.P,t=performance.now()/1000;if(t-LIT.lampT>.5){LIT.lampT=t;const cp=camera.position,list=[];
    if(state&&state.items&&typeof objs!=='undefined')for(const[k,it]of Object.entries(state.items)){const L=MW.on&&it.type==='mlantern'?LIT_MINE:styLampOf(it);if(!L)continue;const o=objs.items.get(k);if(!o||!o.visible)continue;const Q=ROOM.lamps.get(k);if(Q&&!Q.on)continue;
      const w=new THREE.Vector3();o.getWorldPosition(w);const d=w.distanceTo(cp);if(d>40)continue;{const sz=it.sz||1,hh=ITEM_BY[it.type]?.ceil?WALL_H-(WALL_H-L[3])*sz:L[3]*sz;w.addScaledVector(w.clone().normalize(),hh);if(L[5]||L[6])w.add(new THREE.Vector3(L[5]||0,0,L[6]||0).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion())));}   /* resized lamps: the light moves with the bulb */list.push({w,d,L,k,Q,gid:Q?Q.gid:0});}
    if(MW.on)for(const g of MW.glow){const d=g.w.distanceTo(cp);if(d<26)list.push({w:g.w,d:d+4,L:g.L,k:g.k});}/* glowing mushrooms in the mine */
    if(BOL.on&&typeof bolLamps==='function')bolLamps(cp,list);if(MAG.on)magLamps(cp,list);if(MEC.on)mecLamps(cp,list);if(IKW.on)inkLamps(cp,list);potLamps(cp,list);if(ATL.on)atlLamps(cp,list);/* crystals and braziers of the drowned city, your diving lamp */
    /* lamps in the room you're in first, then the nearest */const me=fp&&RM.b[0]?roomAt(_rmB.copy(fp.p).multiplyScalar(R+(fp.y||0)+1)):null,mg=me?me.gid:0;for(const q of list){q.q=q.d;if(RM.b[0]&&q.gid!==undefined&&q.gid!==mg)q.q+=q.gid?14*(1-(ROOM.conn.get(q.gid<mg?q.gid*1000+mg:mg*1000+q.gid)||0)):4;}
    list.sort((a,b)=>a.q-b.q);LIT.lamps=list.slice(0,P.lamps);}
  const night=Math.max(.35+.65*(1-LIT.dayK),MW.deep||0,ATL.under?.8:0);
  /* a lamp keeps its light while it's among the nearest; a light changing lamps fades out and in, so nothing pops as you walk */
  const want=new Map(LIT.lamps.map(s=>[s.k,s]));for(const l of LIT.pool)if(l.userData.k!=null&&want.has(l.userData.k)){l.userData.s=want.get(l.userData.k);want.delete(l.userData.k);l.userData.out=0;}else l.userData.out=1;
  const free=[...want.values()],WUl=planetMat.uniforms,st=Math.min(1,(dt||.016)*4);let n=0;
  LIT.pool.forEach((l,i)=>{const U=l.userData;U.e=U.e||0;if(U.out){U.e=Math.max(0,U.e-st);if(!U.e&&free.length){U.s=free.shift();U.k=U.s.k;}else if(!U.e){U.k=null;U.s=null;}}else U.e=Math.min(1,U.e+st);
    const s=U.s;if(!s||!U.e){l.intensity=0;return;}l.position.copy(s.w);l.color.set(s.L[0]);const fx=s.L.fx?LED.light(s.L.fx,l.color):1/* an LED that breathes or changes its colour (13zx-led) */;l.distance=s.L[2]*LAMP_REACH;const ck=s.L.ck||0;l.decay=1.25+ck*.0025/* how coloured, read in 00 (rmTone) */;
    U.gid=s.gid||0;if(RM.b[0])l.distance=Math.floor(l.distance)+(i+1)/1000;/* which light of the pool it is, for the rooms (RM in 00) */const fl=s.L[4]?(.82+.18*Math.sin(t*11+i*3.1)*Math.sin(t*7.3+i)):1,nt=s.Q?Math.max(night,.35+.65*(1-(s.Q.v??0))):night;l.intensity=s.L[1]*LAMP_K*nt*fl*fx*U.e;const ot=U.gid&&RM.b[0]?(ROOM.conn.get(U.gid)||0)*.5:1;/* what reaches the ground outside */
    /* the planet's ground is its own shader: it gets the same lamps */
    if(n<8){WUl.uLmP.value[n].set(s.w.x,s.w.y,s.w.z,l.distance);WUl.uLmC.value[n].set(l.color.r*(1+ck*.3),l.color.g,l.color.b*(1+ck*.8)).multiplyScalar(l.intensity*ot);n++;}});WUl.uLmN.value=n;roomPool(LIT.pool);}
/* ---- exposure: average brightness of the frame (log average of a 16×16 grid), read back four times a second, the exposure
   eases towards a target around each planet's own setting, so a dark room or night opens up a little and bright noon
   calms down, never more than about a stop either way ---- */
function litMeasure(tex){if(!LIT.lumRT){LIT.lumRT=new THREE.WebGLRenderTarget(16,16,{type:THREE.FloatType,depthBuffer:false});LIT.lumBuf=new Float32Array(16*16*4);
    LIT.lumQ=new FullScreenQuadLite(new THREE.ShaderMaterial({uniforms:{tD:{value:null}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`uniform sampler2D tD;varying vec2 vUv;void main(){float s=0.;for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec3 c=texture2D(tD,vUv+(vec2(i,j)-1.5)/64.).rgb;s+=log(dot(c,vec3(.2126,.7152,.0722))+.0005);}gl_FragColor=vec4(s/16.,0.,0.,1.);}`}));}
  /* read back without waiting: the pixels go into a buffer on the graphics card, and a fence says when they're there; reading
     them straight away (readPixels) made the processor sit and wait for the whole frame to finish, a stutter every 15 frames */
  const gl=renderer.getContext();
  if(LIT.fence){const st=gl.clientWaitSync(LIT.fence,0,0);if(st===gl.TIMEOUT_EXPIRED)return;gl.deleteSync(LIT.fence);LIT.fence=null;
    try{gl.bindBuffer(gl.PIXEL_PACK_BUFFER,LIT.pbo);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,LIT.lumBuf);let s=0;for(let i=0;i<256;i++)s+=LIT.lumBuf[i*4];if(isFinite(s))LIT.avg=Math.exp(s/256);}catch(e){}finally{gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);}return;}
  if(!LIT.pbo){LIT.pbo=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,LIT.pbo);gl.bufferData(gl.PIXEL_PACK_BUFFER,16*16*4*4,gl.STREAM_READ);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);}
  LIT.lumQ.material.uniforms.tD.value=tex;const prev=renderer.getRenderTarget();renderer.setRenderTarget(LIT.lumRT);LIT.lumQ.render(renderer);
  try{gl.bindBuffer(gl.PIXEL_PACK_BUFFER,LIT.pbo);gl.readPixels(0,0,16,16,gl.RGBA,gl.FLOAT,0);LIT.fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();}catch(e){}finally{gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);}
  renderer.setRenderTarget(prev);}
function FullScreenQuadLite(mat){const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat),c=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.material=mat;this.render=r=>r.render(m,c);}
var LIT_KEY={earth:.2,desert:.075,cyber:.05,noir:.3};
/* ---- each frame ---- */
function lightTick(dt){const P=GFX.P,focus=sun.target.position.clone(),up=focus.lengthSq()>1e-6?focus.clone().normalize():new THREE.Vector3(0,1,0);LIT.up.copy(up);
  if(theme!==LIT.th){/* setTheme has just set this planet's own sun, ambient and exposure: keep them as the base */
    LIT.th=theme;LIT.base={sun:sun.intensity,sunC:sun.color.clone(),amb:amb.intensity,ambC:amb.color.clone(),exp:renderer.toneMappingExposure,rim:rim.intensity};LIT.exp=LIT.base.exp;LIT.envT=-99;}
  /* on foot on a small planet you see the sun until it's well below the level of your feet (the ground curves away): the sky keeps its day as long as the sun is really in view */
  const dip=fp&&!flight?Math.sqrt(Math.max(0,1-(R/(R+1.6))**2))*.85:0;
  const B=LIT.base,e0=up.dot(sunDir)+dip,elev=e0+(Math.max(e0,.6)-e0)*(FILM.lit||0)/* out in space the menu's rocket is in the sun, whatever hour it is below (12j2) */,inSpace=camera.position.length()>R*3.5;/* well out in space: no air between you and things */
  const dayK=THREE.MathUtils.smoothstep(elev,-.1,.18);LIT.dayK=dayK;
  /* the sky over where you are: day colour, to space at night or from high up (was in 05) */
  if(theme==='earth'||theme==='desert'){const cr=camera.position.length(),k0=Math.max(THREE.MathUtils.smoothstep(cr,R*1.5,R*4.2),(1-dayK)*.92),k=flight&&flight.boom&&flight.boom.burst?1/* the planet has gone, and its blue sky with it */:intro&&intro.op&&intro.op.sky!=null?intro.op.sky/* the opening film (13jb) paints its own */:k0;scene.background.copy(theme==='desert'?DSKY:SKY).lerp(SPACE,k);starMat.opacity=k;rim.intensity=B.rim*(.6+.5*(1-dayK));}
  /* the sun: theme colour, warmer and weaker low in the sky (more air to go through), gone below the horizon */
  const warm=THREE.MathUtils.smoothstep(elev,-.05,.5);const tint=new THREE.Color(1,.62+.38*warm,.38+.62*warm);
  sun.color.copy(B.sunC).multiply(tint);sun.intensity=B.sun*1.15*dayK*(.55+.45*THREE.MathUtils.smoothstep(elev,-.05,.35));
  const H=LIT_HEMI[theme]||LIT_HEMI.earth;LIT.hemi.position.copy(up);
  LIT.hemi.color.copy(scene.background).lerp(new THREE.Color(1,1,1),.35);LIT.hemi.groundColor.set(litGround());
  const cv=1-.86*(MW.deep||0);/* deep in the mine no daylight reaches you *//* Mecharis is dark iron: its nights keep more of the sky's light */const nt=MEC.on?.3+.55*(1-dayK):.3;LIT.hemi.intensity=H[0]*(nt+(1-nt)*dayK)*cv;amb.color.copy(B.ambC);amb.intensity=B.amb*H[1]*(.75+.25*dayK)*(MEC.on?1+.8*(1-dayK):1)*cv;
  /* shadows: the sun's box round the focus, sized to what you can see, snapped to whole texels */
  LIT.sh=!!P.sh&&dayK>0;if(LIT.sh){const cd=camera.position.distanceTo(focus);let S=Math.max(14,Math.min(theme==='desert'?60:90,cd*1.15+8));
    /* standing on a lot, the box takes in the whole lot: in a big house the far end of the room was outside it, unshadowed, so the
       sun seemed to shine in through the roof there */
    if(typeof fp!=='undefined'&&fp&&fp.onLot&&!fp.inRocket){const F=fpLotUp();if(F&&F.c)S=Math.max(S,Math.min(130,focus.distanceTo(F.c.clone().normalize().multiplyScalar(R))+Math.hypot(F.w,F.h)*T/2+3));}
    S=Math.ceil(S/4)*4;const D=S*2+40,c=sun.shadow.camera;
    if(c.right!==S){c.left=-S;c.right=S;c.top=S;c.bottom=-S;c.far=D*2+S;c.updateProjectionMatrix();}
    const fwd=sunDir.clone().negate(),rt=new THREE.Vector3().crossVectors(c.up,fwd).normalize(),u2=new THREE.Vector3().crossVectors(fwd,rt),tx=2*S/P.sh;
    const a=focus.dot(rt),b=focus.dot(u2),sf=focus.clone().addScaledVector(rt,Math.round(a/tx)*tx-a).addScaledVector(u2,Math.round(b/tx)*tx-b);
    sun.target.position.copy(sf);sun.position.copy(sf).addScaledVector(sunDir,D);}
  /* at night the shadow map just isn't drawn. The sun stays a light that casts shadows: turning castShadow off and on (every dusk, and on every flight) made every lit
     shader compile again */
  sun.castShadow=P.sh>0;
  sun.target.updateMatrixWorld();sun.updateMatrixWorld();planetMat.uniforms.uLight.value.copy(sunDir);renderer.shadowMap.needsUpdate=LIT.sh&&!((FLY.on||PLD.on)&&camera.position.length()>R+45);/* up there the last one will do: nothing on the ground moves */try{alienGlow();}catch(e){}
  /* the planet ground's own copy of the shadow map (filled after this frame's shadow pass: one frame behind, unnoticeable) */
  const WUu=planetMat.uniforms;WUu.uHzC.value.copy(scene.background).lerp(new THREE.Color(1,1,1),.2);WUu.uSunDir.value.copy(sunDir);WUu.uCamP.value.copy(camera.position);if(WUu.uShOn){const m=sun.shadow.map;WUu.uShOn.value=LIT.sh&&m?1:0;if(m){WUu.uShMap.value=m.texture;WUu.uShM.value.copy(sun.shadow.matrix);WUu.uShTx.value=1/P.sh;}}
  /* reflections */
  const now=performance.now()/1000;/* rebuilding the environment map is a GPU hitch: only now and then (it changes slowly), not every few metres you walk, and not in flight */if(FLY.on);else if(now-LIT.envT>30||(Math.abs((MW.deep||0)-(LIT.envDeep||0))>.3&&now-LIT.envT>.8)||(up.angleTo(LIT.envUp)>.7&&now-LIT.envT>4)||(Math.abs(dayK-LIT.envDay)>.12&&now-LIT.envT>4))litEnvBuild(up);
  if((now-LIT.sweepT>.5&&!FLY.on)||LIT.sweepT===0){LIT.sweepT=now;litSweep();}
  try{roomTick(dt);}catch(e){if(!window._rmErr){window._rmErr=1;console.error(e);}}litLamps(dt);try{litTowerShadows(focus);}catch(e){}try{lotNearTick();}catch(e){}
  /* post: haze in the sky's colour, the sun on screen for shafts */
  const F=farBlur.uniforms;F.uHazeC.value.copy(scene.background).lerp(new THREE.Color(1,1,1),.15);F.uHazeK.value=theme==='noir'?0:inSpace?0:(theme==='earth'?.004:theme==='desert'?.006:.004)*Math.min(1,40/Math.max(R,10));F.uHazeMax.value=theme==='earth'?.35:.45;F.uHazeZ.value=R*3.2;
  F.uInvP.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5]);
  const sp=sunBall.position.clone().project(camera),vis=sp.z<1&&camera.getWorldDirection(new THREE.Vector3()).dot(sunBall.position.clone().sub(camera.position).normalize())>0;
  F.uSunUV.value.set(sp.x*.5+.5,sp.y*.5+.5,vis?1:0);F.uShaftK.value=(theme==='noir'?0:theme==='earth'?.5:.38)*dayK*(inSpace?.3:1);F.uShaftC.value.copy(sun.color).multiplyScalar(.6);
  F.uAOStr.value=theme==='noir'?.5:theme==='earth'?.85:.8;F.uAOR.value=theme==='desert'?1.1:.75;
  /* exposure: ease towards the target */
  if(LIT.avg){/* the frame is measured before tone mapping, so the reading doesn't depend on the exposure itself */const key=MW.on?.155:ATL.under?.088:(LIT_KEY[theme]||.15)*(MEC.on?(1+.9*(1-LIT.dayK))*(1-.72*(MEC.dim||0)):1);const r=Math.pow(key/Math.max(LIT.avg,1e-4),.5);LIT.expT=B.exp*Math.min(MEC.on?1.35-.15*LIT.dayK:1+(.35*LIT.dayK+.15)*ROOM.lit/* a dark room isn't brightened again: 13e2 */,Math.max(ATL.under?.5:.7,r));}if(SPC.out)LIT.expT+=(B.exp*1.5-LIT.expT)*SPC.out;/* out in space as in the menu's film (13zy-space) */if(IKW.on)LIT.expT=1;/* ink is drawn as it should look (13s) */
  LIT.exp+=(LIT.expT-LIT.exp)*Math.min(1,dt*1.2);renderer.toneMappingExposure=LIT.exp*Math.max(.5,Math.min(1.6,(SET.bri||100)/100));HERO.value=.62/Math.max(.35,LIT.exp);/* the least light Little ever gets (12s) */}
/* ---- city towers' shadows: the skyline is drawn as a few huge instanced batches (a sixth of the planet each), far too much
   to draw again into the shadow map every frame. Instead plain boxes the size of each tower near you cast the shadows; they
   live on a layer only the sun's shadow camera sees ---- */
var LIT_PROXY={im:null,t:0,N:160};
function litTowerShadows(focus){const now=performance.now()/1000;
  if(theme!=='desert'||!renderer.shadowMap.enabled||!state||!state.sky){if(LIT_PROXY.im)LIT_PROXY.im.visible=false;return;}
  if(!LIT_PROXY.im){const g=new THREE.BoxGeometry(1,1,1).translate(0,.5,0);LIT_PROXY.im=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial(),LIT_PROXY.N);LIT_PROXY.im.layers.set(2);
    LIT_PROXY.im.castShadow=true;LIT_PROXY.im.frustumCulled=false;LIT_PROXY.im.userData.lsw=-1;scene.add(LIT_PROXY.im);sun.shadow.camera.layers.enable(2);}
  const P=LIT_PROXY.im;P.visible=true;if(now-LIT_PROXY.t<.6)return;LIT_PROXY.t=now;
  const f=focus.clone().normalize(),lim=Math.cos(Math.min(1.2,95/R)),list=[];
  for(const t of state.sky){const p=new THREE.Vector3(t[0],t[1],t[2]).normalize();if(p.dot(f)>lim)list.push(skyUnpack(t));}
  for(const it of Object.values(state.items))if(it.type==='ctower'){const p=new THREE.Vector3(...it.p).normalize();if(p.dot(f)<=lim)continue;const fv=new THREE.Vector3(...it.f),e0=basisAt(p)[0];
    list.push({p,a:Math.atan2(new THREE.Vector3().crossVectors(e0,fv).dot(p),e0.dot(fv))-Math.PI/2,w:it.w||8,d:it.d||it.w||8,h:it.h||30});}
  list.sort((a,b)=>b.p.dot(f)-a.p.dot(f));const m=new THREE.Matrix4(),n=Math.min(list.length,LIT_PROXY.N);
  for(let i=0;i<n;i++){const o=list[i],e=basisAt(o.p)[0].applyAxisAngle(o.p,o.a),ez=new THREE.Vector3().crossVectors(e,o.p).normalize();
    m.makeBasis(e.clone().multiplyScalar(o.w*.96),o.p.clone().multiplyScalar(o.h),ez.multiplyScalar(o.d*.96)).setPosition(o.p.clone().multiplyScalar(R-.05));P.setMatrixAt(i,m);}
  P.count=n;P.instanceMatrix.needsUpdate=true;}
/* more lots than the planet shader has room for: keep the nearest 24 uploaded as you move (uploadLots, 03) */
var LOTNEAR={t:0,sig:''};
function lotNearTick(){if(LF.size<=24)return;const now=performance.now();if(now-LOTNEAR.t<400)return;LOTNEAR.t=now;
  const sig=lotsNearest().map(F=>F.c.x.toFixed(4)).join(',');if(sig===LOTNEAR.sig)return;LOTNEAR.sig=sig;uploadLots();}
/* the graphics quality setting (Settings) */
function gfxSet(q){if(!GFX_Q[q])return;GFX.q=q;try{SET.gfx=q;saveSet();}catch(e){}gfxApply();}
try{const el=$('sGfx');el.value=GFX.q;el.onchange=e=>{gfxSet(e.target.value);};}catch(e){}
