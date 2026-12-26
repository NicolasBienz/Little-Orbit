/* ---------- your rocket's look (the 🎨 Customize button on the rocket screen) ----------
   profile.rkLook: {model, body, paint, wings, win, ant, st:[{k,a,y,s}]}. model picks the shell among the ones you've
   unlocked (rkFixedKind in 02); what the rocket can do still comes from your best level (rkTopKind). body/paint recolour the
   hull's cream and red (uniforms of the hull shader, per material). wings/win/ant swap the fins, add frames or portholes
   round the window and swap the antenna: the model's own fins and antenna are cut away in the shader (rkCutMat) and
   new ones built here. Stickers are little curved decals on the hull, placed by clicking the preview.
   myRocket() is your rocket wherever it shows (parked, flying, the rescue); visitors' rockets stay factory-made */
var RK_WINGS=[['classic','Classic'],['swept','Swept'],['delta','Delta'],['round','Round'],['tiny','Stubby'],['big','Big']],
  RK_WINS=[['classic','Porthole'],['bolted','Bolted'],['triple','Three portholes'],['visor','Visor']],
  RK_ANTS=[['classic','Classic'],['none','None'],['twin','Twin'],['dish','Dish'],['zigzag','Zigzag'],['beacon','Beacon']],
  RK_STK_MAX=5,RK_STK=['⭐','⚡','❤️','😀','🔥','👽','🌈','🍀','💀','🚀','🌙','🎯','🍕','👑','🐱','💎','☮️','🦄'],
  RK_SW_BODY=['#f8eedb','#ffffff','#2b2f3a','#7fc8ff','#ffd84a','#9be37a','#ff9ad8','#c9a0ff'],RK_SW_PAINT=['#e8401f','#1f6fe8','#19c37a','#ffb400','#8a3dff','#ff3fb8','#111111','#f2f2f2'];
function rkLook(){const L=profile&&profile.rkLook||{};return{model:L.model||null,body:L.body||null,paint:L.paint||null,fin:L.fin||'matte',wings:L.wings||'classic',win:L.win||'classic',ant:L.ant||'classic',st:L.st||[]};}
function rkLookSig(){try{return JSON.stringify(profile.rkLook||{})+'|'+rkFixedKind()+'|'+Math.max(3,profile.level||0);}catch(e){return'';}}
const rkHex=c=>'#'+c.clone().convertLinearToSRGB().getHexString();
function rkColors(L){return{body:L.body?new THREE.Color(L.body):RK_DEFU.body.value.clone(),paint:L.paint?new THREE.Color(L.paint):RK_DEFU.paint.value.clone()};}
/* your rocket */
function myRocket(L=rkLook(),kind=rkFixedKind()){
  const g=rocketModel(kind);g.userData.mine=1;g.userData.lookSig=rkLookSig();useModel('rocket_'+kind,()=>{try{rkApplyLook(g,kind,L);}catch(e){console.warn('rocket look',e);}});return g;}
/* a material that keeps its own look but cuts away the model's fins (finR: how far out from the axis counts as fin, below
   y .5) and anything above cutY (the antenna) */
function rkCutMat(base,U,finR,finPaint=false){const m=base.clone();m.userData={rk:U};const pre=base.onBeforeCompile,key=base.customProgramCacheKey?base.customProgramCacheKey():'';
  m.onBeforeCompile=function(sh,r){if(pre)pre.call(this,sh,r);sh.uniforms.uCut=U.cut;sh.uniforms.uRkFin=U.paint;sh.uniforms.uFin=U.fin;
    sh.vertexShader='varying vec3 vCutP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCutP=position;');
    sh.fragmentShader='varying vec3 vCutP;uniform vec3 uCut,uRkFin;uniform float uFin;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      if(uCut.x>.5&&length(vCutP.xz)>(vCutP.y<.06?${(finR-.012).toFixed(3)}:${finR.toFixed(3)})&&vCutP.y<.5)discard;if(vCutP.y>uCut.y)discard;`)
      /* the model's own fins (out past the hull, below the window) take the paint colour all over */
      .replace('#include <alphamap_fragment>',(finPaint?'if(length(vCutP.xz)>.446&&vCutP.y<.5&&vCutP.y>-.45)diffuseColor.rgb=uRkFin;':'')+'\n#include <alphamap_fragment>');
    /* the finish needs the lit shaders' normal: not for the ink shells (MeshBasic), which only get cut */
    if(sh.fragmentShader.includes('#include <normal_fragment_begin>'))rkFinishInject(sh,true);};
  m.customProgramCacheKey=()=>key+'|rkcut2'+finR+(finPaint?'f':'');return m;}
/* the paint's finish (profile.rkLook.fin): matte is the plain cartoon paint; metallic reflects a cartoon sky-and-ground band with a soft
   highlight; glossy keeps the colour and adds a crisp white highlight and a bright rim. A fixed light from the upper left keeps it graphic */
function rkFinishInject(sh,hull){if(!/uFin/.test(sh.fragmentShader))sh.fragmentShader='uniform float uFin;\n'+sh.fragmentShader;
  /* the hull is a body of turning: its normal round the axis comes from the position itself (exact between vertices), only
     the up-down tilt from the mesh. With the mesh normal alone the thin highlights followed the polygons in little steps */
  if(hull){sh.vertexShader='varying vec3 vRkR,vRkU;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRkR=normalMatrix*vec3(position.x,0.,position.z);vRkU=normalMatrix*vec3(0.,1.,0.);');
    sh.fragmentShader='varying vec3 vRkR,vRkU;\n'+sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {vec3 U=normalize(vRkU),rad=vRkR-dot(vRkR,U)*U;float rl=length(rad);if(rl>1e-4){rad/=rl;float ny=clamp(dot(normal,U),-.999,.999);vec3 Na=normalize(rad*sqrt(1.-ny*ny)+U*ny);
       float k=smoothstep(.8,.95,dot(normalize(normal-U*ny+1e-5),rad));normal=normalize(mix(normal,Na,k));}}`);}   /* the light and shade too, not just the shine */
  sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`if(uFin>.5){vec3 Nn=normalize(normal),Vv=normalize(vViewPosition),Ld=normalize(vec3(-.5,.8,.6)),Hh=normalize(Ld+Vv);
    ${hull?`{vec3 U=normalize(vRkU),rad=vRkR-dot(vRkR,U)*U;float rl=length(rad);if(rl>1e-4){rad/=rl;float ny=clamp(dot(Nn,U),-.999,.999);vec3 Na=normalize(rad*sqrt(1.-ny*ny)+U*ny);
      float k=smoothstep(.8,.95,dot(normalize(Nn-U*ny+1e-5),rad));Nn=normalize(mix(Nn,Na,k));}}`:''}
    float sp=max(dot(Nn,Hh),0.),fr=pow(1.-max(dot(Nn,Vv),0.),3.);
    /* cartoon shine, not a mirror: the wide see-through stripe and the reflected horizon read as smears on the round hull.
       glossy: one crisp thin highlight line and a fainter one beside it, a little rim sheen.
       metallic: chrome bands (a bright and a dark streak running along the hull, from which way the surface faces), a thin glint */
    float e1=fwidth(sp)*1.2,l1=smoothstep(.987-e1,.993+e1,sp),sp2=max(dot(Nn,normalize(normalize(vec3(-.8,.55,.6))+Vv)),0.),e2=fwidth(sp2)*1.2,l2=smoothstep(.989-e2,.994+e2,sp2);
    if(uFin>1.5){outgoingLight=outgoingLight*1.03+vec3(1.)*(l1*.85+l2*.45)+vec3(1.)*fr*.12;}
    else{vec3 Rr=reflect(-Vv,Nn);float v=Rr.x,ev=fwidth(v),hi=smoothstep(.12-ev,.2+ev,v)*(1.-smoothstep(.42-ev,.5+ev,v)),dk=smoothstep(-.4-ev,-.32+ev,v)*(1.-smoothstep(-.1-ev,-.02+ev,v));
      outgoingLight=outgoingLight*(.84+.6*hi-.38*dk)+vec3(1.)*l1*.7+vec3(.9,.92,1.)*fr*.14;}}
#include <opaque_fragment>`);}
/* the hull's radius at height y (from the model: the body, not the fins) */
function rkProfile(mdl){const h=mdl.getObjectByName('Hull');if(!h)return y=>.43;if(h.userData.prof)return h.userData.prof;const P=h.geometry.attributes.position,B={};
  for(let i=0;i<P.count;i++){const y=P.getY(i),r=Math.hypot(P.getX(i),P.getZ(i));if(r>.445&&y<.5)continue;const b=Math.round(y*20);B[b]=Math.max(B[b]||0,r);}
  const ks=Object.keys(B).map(Number).sort((a,b)=>a-b),f=y=>{const b=y*20,i0=Math.floor(b),t=b-i0;const r0=B[i0]??B[ks.reduce((p,k)=>Math.abs(k-i0)<Math.abs(p-i0)?k:p,ks[0])],r1=B[i0+1]??r0;return r0+(r1-r0)*t;};
  h.geometry.computeBoundingBox();f.top=h.geometry.boundingBox.max.y;f.bot=h.geometry.boundingBox.min.y;h.userData.prof=f;return f;}
var RK_STK_TX={};
function rkStickerTex(k){if(RK_STK_TX[k])return RK_STK_TX[k];const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';x.font='84px "Orbit Icons","Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",system-ui,sans-serif';
  /* die-cut: a white outline all round, then the picture */x.filter='brightness(0) invert(1)';for(let a=0;a<16;a++)x.fillText(k,64+Math.cos(a/16*6.283)*6,68+Math.sin(a/16*6.283)*6);x.filter='none';x.fillText(k,64,68);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return RK_STK_TX[k]=t;}
function rkApplyLook(g,kind,L){const mdl=g.children.find(c=>!c.userData.rkDecor);if(!mdl)return;for(const c of[...g.children])if(c.userData.rkDecor)g.remove(c);
  const prof=rkProfile(mdl),top=prof.top,C=rkColors(L),wings=L.wings!=='classic',ant=L.ant!=='classic';
  const U={body:{value:C.body},paint:{value:C.paint},fin:{value:{matte:0,metal:1,gloss:2}[L.fin]||0},cut:{value:new V3(wings?1:0,ant?top+.015:99,0)},lv:{value:L.kl??(profile.level||0)}};
  const need=wings||ant;
  mdl.traverse(o=>{if(!o.isMesh||o.userData.rkOwn)return;const n=o.name||'',parent=o.parent;
    if(o.userData.ink){const pn=parent&&parent.name||'';if(need&&!/^(MetalRim|Glass|Cabin|Seat)/.test(pn)){o.material=rkCutMat(o.material,U,pn.startsWith('Hull')?.433:.5);}o.userData.rkOwn=1;return;}
    if(n.startsWith('Hull')){o.material=rkCutMat(o.material,U,.433);if(!need)U.cut.value.set(0,99,0);}
    /* the other painted parts always get the material too: the classic fins (in Metal/Wood) take the paint colour, and every part the finish */
    else if(!/^(MetalRim|Glass|Cabin|Seat|Dark)/.test(n)&&o.material&&!o.material.isMeshBasicMaterial)o.material=rkCutMat(o.material,U,.5,!wings&&/^(Metal|Wood)/.test(n));o.userData.rkOwn=1;});
  const D=new THREE.Group();D.userData.rkDecor=1;g.add(D);
  const toon=c=>{const m=RK_TOON?RK_TOON({color:c}):new THREE.MeshToonMaterial({color:c});m.onBeforeCompile=sh=>{sh.uniforms.uFin=U.fin;rkFinishInject(sh);};m.customProgramCacheKey=()=>'rkfinish';return m;},PAINT=toon(C.paint),DRUM=rkDrumMat(C.paint,U),METAL=toon(new THREE.Color(.62,.64,.68)),DARKG=toon(new THREE.Color(.05,.07,.1));
  const ink=(mesh,w=.017)=>{if(!RK_INKM)return;const k=new THREE.Mesh(mesh.geometry,RK_INKM);k.userData.ink=1;k.raycast=()=>{};mesh.add(k);};
  const add=(geo,mat,ik=true)=>{const m=new THREE.Mesh(geo,mat);m.castShadow=true;D.add(m);if(ik)ink(m);return m;};
  const surf=(a,y,off=0)=>{const r=prof(y)+off;return new V3(r*Math.sin(a),y,r*Math.cos(a));};
  /* fins */
  if(wings){const SH={swept:[[0,.78],[0,.05],[.44,-.33],[.53,-.33],[.2,.28]],delta:[[0,.88],[0,-.08],[.5,-.33],[.58,-.33]],tiny:[[0,.36],[0,-.05],[.22,-.33],[.29,-.33],[.16,.05]],
      big:[[0,.95],[0,-.02],[.52,-.33],[.66,-.33],[.66,.08],[.32,.52]],round:null}[L.wings];
    const shape=new THREE.Shape();if(SH){shape.moveTo(...SH[0]);for(const p of SH.slice(1))shape.lineTo(...p);shape.closePath();}
    else{shape.moveTo(0,.8);shape.quadraticCurveTo(.62,.55,.5,-.33);shape.lineTo(.36,-.33);shape.quadraticCurveTo(.3,.05,0,-.04);shape.closePath();}
    const geo=new THREE.ExtrudeGeometry(shape,{depth:.055,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:1,curveSegments:10});geo.translate(0,0,-.0275);
    const FINM=rkPartSkin(toon(C.paint),'fin',prof(.1)-.03);/* three, where the model's own fins were (so their roots are hidden) */for(let i=0;i<3;i++){const a=Math.PI+i*Math.PI*2/3+(kind==='patched'?(i===1?-.15:i===2?.15:0):0),f=add(geo,FINM);const r0=prof(.1)-.03;f.position.set(Math.sin(a)*r0,0,Math.cos(a)*r0);f.rotation.y=a-Math.PI/2;}}
  /* the window(s): frames and extra portholes round the model's own */
  const Ys=[.56];if(top>2)Ys.push(1.5);
  for(const Y0 of Ys){if(L.win==='bolted'){for(let k=0;k<10;k++){const t=k/10*6.283,y=Y0+Math.sin(t)*.255,a=Math.cos(t)*.255/prof(y);const b=add(new THREE.SphereGeometry(.022,8,6),METAL,false);b.position.copy(surf(a,y,.012));}
      const ring=[];for(let k=0;k<=48;k++){const t=k/48*6.283,y=Y0+Math.sin(t)*.235,a=Math.cos(t)*.235/prof(y);ring.push(surf(a,y,.008));}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring,true),64,.02,6,true),PAINT);}
    if(L.win==='triple')for(const s of[-1,1]){const a=s*.62,y=Y0-.04,c=surf(a,y,.004),n=new V3(Math.sin(a),0,Math.cos(a));
      const gl=add(new THREE.CircleGeometry(.085,24),toon(new THREE.Color(.55,.8,.95)),false);gl.position.copy(c);gl.lookAt(c.clone().add(n));
      const rim=add(new THREE.TorusGeometry(.09,.016,6,24),METAL);rim.position.copy(c);rim.lookAt(c.clone().add(n));}
    if(L.win==='visor'){const pts=[];for(let k=0;k<=24;k++){const t=Math.PI*(.08+.84*k/24),y=Y0+Math.sin(t)*.27,a=Math.cos(t)*.29/prof(y);pts.push(surf(a,y,.03));}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.04,8,false),PAINT);}}
  /* what the alien helper built on at levels 4 to 10 (13q2) */
  try{rkKit(D,prof,top,L.kl??(profile.level||0),{PAINT,METAL,DRUM});}catch(e){console.warn('kit',e);}
  /* antenna */
  if(ant){const T=top-.01,rod=(x,z,h,lean)=>{const m=add(new THREE.CylinderGeometry(.012,.016,h,6),METAL,false);m.position.set(x+Math.sin(lean)*h/2,T+Math.cos(lean)*h/2,z);m.rotation.z=-lean;return m;};
    if(L.ant==='twin'){for(const s of[-1,1]){rod(0,0,.32,s*.35);const b=add(new THREE.SphereGeometry(.035,10,8),PAINT);b.position.set(Math.sin(s*.35)*.32,T+Math.cos(.35)*.32,0);}}
    if(L.ant==='dish'){rod(0,0,.16,0);const d=add(new THREE.SphereGeometry(.12,16,8,0,Math.PI*2,0,Math.PI*.38),METAL);d.material=d.material.clone();d.material.side=THREE.DoubleSide;d.position.set(0,T+.12,0);d.rotation.x=-.9;
      const f=add(new THREE.CylinderGeometry(.006,.006,.12,4),METAL,false);f.position.set(0,T+.2,.05);f.rotation.x=.9;}
    if(L.ant==='zigzag'){const pts=[[0,0],[.05,.09],[-.04,.16],[.05,.25],[-.02,.33]].map(([x,y])=>new V3(x,T+y,0));add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'catmullrom',0),20,.014,6,false),toon(new THREE.Color(1,.75,.05)));}
    if(L.ant==='beacon'){rod(0,0,.08,0);const b=add(new THREE.SphereGeometry(.06,14,10,0,Math.PI*2,0,Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(1,.15,.1).multiplyScalar(2.2),toneMapped:false}),true);b.position.set(0,T+.08,0);
      g.userData.anim2=t=>{b.visible=Math.sin(t*5)>-.2;};}}
  /* stickers */
  /* each sticker is a patch of the hull's own curve: every row of it sits at the hull's radius at that height (a straight
     strip between its top and bottom dipped under the bulge of the hull in the middle, and vanished there) */
  for(const S of(L.st||[]).slice(0,RK_STK_MAX)){if(!RK_STK.includes(S.k))continue;const s=S.s||.16,y=Math.max(prof.bot+.12,Math.min(top-.2,S.y)),r=prof(y)+.01,th=s/r;
    const geo=new THREE.CylinderGeometry(1,1,s,16,12,true,S.a-th/2,th),P=geo.attributes.position;
    for(let i=0;i<P.count;i++){const vy=P.getY(i),a=Math.atan2(P.getX(i),P.getZ(i)),rr=Math.max(.02,prof(y+vy))+.01;P.setXYZ(i,Math.sin(a)*rr,vy,Math.cos(a)*rr);}geo.computeVertexNormals();
    const m=add(geo,new THREE.MeshToonMaterial({map:rkStickerTex(S.k),transparent:true,alphaTest:.4,gradientMap:null}),false);m.position.y=y;m.userData.sticker=S;}}
/* the parked rocket takes its new look once you're out of it */
function rkLookRefit(){if(rkInside||flight){setTimeout(rkLookRefit,600);return;}try{const R0=rocketObj();if(!R0)return;const rec=R0.rec;if(!(rec.land||rec.float))return;removeObj('items',R0.k);addObj('items',R0.k,rec);}catch(e){console.warn(e);}}

/* ---- the customizer: a turning preview on the left (drag to turn it; with a sticker chosen, click the hull to stick it,
   click a sticker to peel it off), the choices on the right ---- */
var RKC={el:null,r:null,sc:null,cam:null,g:null,yaw:.4,pitch:.12,drag:null,stk:null,ss:.16,raf:0,L:null};
/* Esc: this one first, before the rocket's screen it was opened from (14) or the Esc menu */
addEventListener('keydown',e=>{if(e.code==='Escape'&&RKC.el&&!RKC.el.hidden){e.preventDefault();e.stopImmediatePropagation();rkcExit();riLock();}},true);
function rkcOpen(o){const el=rkcEl();RKC.menu=!!(o&&o.menu);el.querySelector('.cuTabs').hidden=!RKC.menu;el.querySelector('header b').textContent=RKC.menu?'Customization':'🎨 Customize your rocket';RKC.L=JSON.parse(JSON.stringify(profile.rkLook||{}));RKI.L=JSON.parse(JSON.stringify(profile.rkIn||{}));el.hidden=false;try{document.exitPointerLock();}catch(e){}rkcBuild();rkiTab(!!(rkInside&&!RKC.menu));if(!RKC.raf)rkcLoop();}
function rkcClose(){if(RKC.el)RKC.el.hidden=true;}
/* Done: keep it; opened from the main menu's Customization, back to the title screen */
function rkcExit(){rkcSave();rkcClose();try{if(intro&&intro.rk&&!intro.first)swapMyRocket(intro.rk);}catch(e){}if(RKC.menu){RKC.menu=0;if(typeof CUST!=='undefined'){CUST.menu=0;custTabs();}if(intro&&intro.menu){$('title').hidden=false;$('tiChar').focus();}}}
function rkcEl(){if(RKC.el)return RKC.el;const el=document.createElement('section');el.id='rkCust';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label','Customize your rocket');
  el.innerHTML=`<div class="rkcBox"><header><b>🎨 Customize your rocket</b><div class="cuTabs" hidden role="tablist"><button data-tab="char" role="tab">Character</button><button data-tab="rocket" class="on" role="tab">Rocket</button></div><span><button id="rkcReset">Reset</button><button id="rkcDone" class="pri">Done</button></span></header>
    <div class="rkcMain"><div class="rkcPrev"><div class="cuTabs rkSide" role="tablist"><button role="tab">Outside</button><button role="tab">Inside</button></div><canvas id="rkcCv"></canvas><p id="rkcHint">Drag to turn it</p></div><div id="rkcOpts"></div></div></div>`;
  document.body.appendChild(el);RKC.el=el;$('rkcDone').onclick=rkcExit;el.querySelectorAll('.rkSide button').forEach((b,i)=>b.onclick=()=>rkiTab(!!i));$('rkcReset').onclick=()=>{if(RKI.on){RKI.L={};rkiUI();rkiBuild();return;}RKC.L={};rkcUI();rkcBuild();};
  const cv=$('rkcCv');cv.addEventListener('pointerdown',e=>{RKC.drag={x:e.clientX,y:e.clientY,yaw:RKI.on?RKI.yaw:RKC.yaw,pitch:RKI.on?RKI.pitch:RKC.pitch,moved:false};RKI.to=null;cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',e=>{const D=RKC.drag;if(!D)return;const dx=e.clientX-D.x,dy=e.clientY-D.y;if(Math.hypot(dx,dy)>4)D.moved=true;if(D.moved&&RKI.on){RKI.yaw=D.yaw+dx*.005;RKI.pitch=Math.max(-1.1,Math.min(1.1,D.pitch+dy*.004));}else if(D.moved){RKC.yaw=D.yaw-dx*.01;RKC.pitch=Math.max(-.5,Math.min(.8,D.pitch+dy*.006));}});
  cv.addEventListener('pointerup',e=>{const D=RKC.drag;RKC.drag=null;if(D&&!D.moved&&!RKI.on)rkcClick(e);});
  $('rkcOpts').addEventListener('click',e=>{const q=e.target.closest('[data-i]');if(q){const i=q.dataset.i.indexOf(':');return rkiPick(q.dataset.i.slice(0,i),q.dataset.i.slice(i+1));}const b=e.target.closest('[data-o]');if(!b)return;const[o,v]=b.dataset.o.split(':');const L=RKC.L;
    if(o==='stk'){RKC.stk=RKC.stk===v?null:v;rkcUI();return;}if(o==='clear'){L.st=[];}else if(o==='body'||o==='paint'){L[o]=v==='def'?null:v;}else L[o]=v;rkcUI();rkcBuild();});
  $('rkcOpts').addEventListener('input',e=>{const t=e.target;if(t.dataset.ic){RKI.L[t.dataset.ic]=t.value;RKI.to=RKI_AT[t.dataset.ic];rkiBuild();}if(t.dataset.c){RKC.L[t.dataset.c]=t.value;rkcBuild();}if(t.id==='rkcSize'){RKC.ss=+t.value;}});
  return el;}
function rkcUI(){const L=RKC.L,top=rkTopKind(),ord=['patched','intact','big'],names={patched:'Level 1 · Patched',intact:'Level 2 · Classic',big:'Level 3 · Two-deck'},cur=L.model&&ord.indexOf(L.model)<=ord.indexOf(top)?L.model:top;
  const btns=(o,list,cv)=>list.map(([v,n])=>`<button data-o="${o}:${v}" class="${cv===v?'on':''}">${n}</button>`).join('');
  const C=rkColors({body:L.body,paint:L.paint}),sw=(o,list,val)=>list.map(c=>`<button class="sw${(val||'').toLowerCase()===c?' on':''}" data-o="${o}:${c}" style="--c:${c}" aria-label="${c}"></button>`).join('')+`<input type="color" data-c="${o}" value="${val||rkHex(C[o])}" aria-label="Any colour"><button data-o="${o}:def" class="sm">Factory</button>`;
  $('rkcOpts').innerHTML=`<h4>Model</h4><div class="rkcRow">${ord.map(k=>`<button data-o="model:${k}" class="${cur===k?'on':''}" ${ord.indexOf(k)>ord.indexOf(top)?'disabled title="Upgrade your rocket to unlock"':''}>${names[k]}</button>`).join('')}</div>
    <p class="rkcNote">Whichever shell you pick, your rocket keeps everything your best level can do${top==='big'?' (two decks, the passenger seat)':''}.</p>
    <h4>Body colour</h4><div class="rkcRow">${sw('body',RK_SW_BODY,L.body)}</div><h4>Paint (nose, stripes, fins)</h4><div class="rkcRow">${sw('paint',RK_SW_PAINT,L.paint)}</div>
    <h4>Paint finish</h4><div class="rkcRow">${btns('fin',[['matte','Matte'],['metal','Metallic'],['gloss','Glossy']],L.fin||'matte')}</div><h4>Wings</h4><div class="rkcRow">${btns('wings',RK_WINGS,L.wings||'classic')}</div><h4>Windows</h4><div class="rkcRow">${btns('win',RK_WINS,L.win||'classic')}</div>
    <h4>Antenna</h4><div class="rkcRow">${btns('ant',RK_ANTS,L.ant||'classic')}</div>
    <h4>Stickers <small>${RKC.stk?'click the rocket to stick it on':'choose one, then click the rocket'}</small></h4><div class="rkcRow stk">${RK_STK.map(k=>`<button data-o="stk:${k}" class="${RKC.stk===k?'on':''}">${k}</button>`).join('')}</div>
    <div class="rkcRow"><label>Size <input id="rkcSize" type="range" min=".08" max=".6" step=".01" value="${RKC.ss}"></label><button data-o="clear:1" class="sm">Peel them all off</button><span class="rkcNote">${(L.st||[]).length} of ${RK_STK_MAX} · click one to peel it off</span></div>`;
  $('rkcHint').textContent=RKC.stk?`Click the rocket to stick on ${RKC.stk} · drag to turn it`:'Drag to turn it';}
function rkcBuild(){if(!RKC.sc){RKC.sc=new THREE.Scene();RKC.sc.add(new THREE.HemisphereLight(0xdfe8ff,0x3a3040,1.3));const d=new THREE.DirectionalLight(0xffffff,2.3);d.position.set(3,5,4);RKC.sc.add(d);const d2=new THREE.DirectionalLight(0x9ab8ff,.8);d2.position.set(-4,2,-3);RKC.sc.add(d2);
    const fl=new THREE.Mesh(new THREE.CircleGeometry(1.6,40),new THREE.MeshStandardMaterial({color:0x2a3040,roughness:.9}));fl.rotation.x=-Math.PI/2;RKC.sc.add(fl);RKC.cam=new THREE.PerspectiveCamera(30,1,.05,50);}
  if(RKC.g)RKC.sc.remove(RKC.g);const L=Object.assign({wings:'classic',win:'classic',ant:'classic',fin:'matte',st:[]},RKC.L),top=rkTopKind(),ord=['patched','intact','big'];
  const kind=L.model&&ord.indexOf(L.model)<=ord.indexOf(top)?L.model:top;const g=rocketModel(kind);useModel('rocket_'+kind,()=>{try{rkApplyLook(g,kind,L);}catch(e){console.warn(e);}});
  const piv=new THREE.Group();g.position.y=.33;piv.add(g);RKC.g=piv;RKC.kind=kind;RKC.sc.add(piv);}
function rkcLoop(){if(!RKC.el||RKC.el.hidden){RKC.raf=0;return;}RKC.raf=requestAnimationFrame(rkcLoop);const cv=$('rkcCv'),W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;
  if(!RKC.r){RKC.r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});RKC.r.toneMapping=THREE.ACESFilmicToneMapping;RKC.r.setPixelRatio(Math.min(2,devicePixelRatio));}
  if(cv.width!==Math.round(W*RKC.r.getPixelRatio())||cv.height!==Math.round(H*RKC.r.getPixelRatio()))RKC.r.setSize(W,H,false);
  if(RKI.on){rkiFrame(RKC.r,W,H);return;}
  if(!RKC.drag&&!RKC.stk)RKC.yaw+=.004;const tall=RKC.kind==='big'?1:0,cy=1.05+tall*.4,d=4.2+tall*1.2;RKC.cam.aspect=W/H;RKC.cam.updateProjectionMatrix();
  RKC.cam.position.set(Math.sin(RKC.yaw)*Math.cos(RKC.pitch)*d,cy+Math.sin(RKC.pitch)*d,Math.cos(RKC.yaw)*Math.cos(RKC.pitch)*d);RKC.cam.lookAt(0,cy,0);
  const a2=RKC.g&&RKC.g.children[0]&&RKC.g.children[0].userData.anim2;if(a2)a2(performance.now()/1000);RKC.r.render(RKC.sc,RKC.cam);}
function rkcClick(e){if(!RKC.g)return;const cv=$('rkcCv'),r=cv.getBoundingClientRect(),m=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),ray=new THREE.Raycaster();ray.setFromCamera(m,RKC.cam);
  const L=RKC.L;L.st=L.st||[];const hits=ray.intersectObject(RKC.g,true);const st=hits.find(h=>h.object.userData.sticker);
  if(st&&!RKC.stk||st&&hits[0]===st){const S=st.object.userData.sticker,i=L.st.findIndex(q=>q.a===S.a&&q.y===S.y&&q.k===S.k);if(i>=0)L.st.splice(i,1);rkcUI();rkcBuild();return;}
  if(!RKC.stk)return;const h=hits.find(q=>q.object.name&&q.object.name.startsWith('Hull'));if(!h)return;const mdl=RKC.g.children[0];const p=mdl.worldToLocal(h.point.clone());
  if(L.st.length>=RK_STK_MAX)return toast(`${RK_STK_MAX} stickers at most · click one to peel it off first`);L.st.push({k:RKC.stk,a:+Math.atan2(p.x,p.z).toFixed(3),y:+p.y.toFixed(3),s:RKC.ss});try{sample('shimmer-short-soft',{g:.5});}catch(err){}rkcUI();rkcBuild();}
function rkcSave(quiet){rkiSave();const L=RKC.L||{};for(const k of Object.keys(L))if(L[k]==null||L[k]==='classic'||(k==='fin'&&L[k]==='matte')||(Array.isArray(L[k])&&!L[k].length))delete L[k];profile.rkLook=L;saveProfile();rkLookRefit();if(!quiet)toast('Your rocket has its new look',true);}
