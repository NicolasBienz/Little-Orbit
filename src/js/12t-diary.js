/* ---------- the Diary (J): a Pokédex-like notebook of the planets, creatures and tools you've found ----------
   A leather book with ribbon bookmarks down its right edge (Planets, Creatures, Tools, Rockets), like the survival guide in
   The Forest: click one to turn to that section. The left page lists the entries, numbered; ones you haven't found yet are a
   dark silhouette and "???". Click one to read about it on the right page. What you've found is kept in profile.diary
   ({p,c,t}: id → when you first found it), filled in by diaryTick: planets you've been to or unlocked, creatures you've
   been near and tools you've had. The pictures are drawn from the game's own models with a small renderer of their own. */
const DIARY_SEC=[{id:'p',name:'Planets',icon:'🪐',col:'#b8432f'},{id:'c',name:'Creatures',icon:'🐾',col:'#3f7d3a'},{id:'t',name:'Tools',icon:'🪓',col:'#2f5f8f'},{id:'r',name:'Rockets',icon:'🚀',col:'#b07a1e'}];
const DIARY_PLANET_COL={home:['#7fd36a','#2f6fa8'],nhome:['#9fe07a','#2a86c0'],pip:['#e8d36a','#5a9a3a']};
function diaryPlanets(){const nh=profile.newHome;return[
  {id:'home',name:'Provisional Home',desc:()=>profile.homeBoom?'Where it all began: the little planet you woke up on. It isn\'t there any more. It blew to pieces as you left, and the bits still drift in the sky.':'Where it all began: the little planet you woke up on.',hint:'Where you start.'},
  {id:'nhome',name:nh&&nh.name||'New Home',desc:()=>nh?`Your home, made to order with the rocket's planet scanner: ${nh.size} m across, ${nh.water}% water. Wild plants grow here, and a certain monkey wanders about.`:'Your new home.',hint:'Find a new home with the rocket\'s planet scanner.'},
  {id:'pip',name:FRIEND.planet,desc:()=>`${FRIEND.name}'s farm. Crops grow on the real clock while ${FRIEND.name} walks his rounds. Watch through a telescope, or fly there in your rocket.`,hint:'A friend lives out there. Fly over in your rocket.'},
  ...STORY_WORLDS.map(w=>({id:w.id,name:w.name,desc:()=>w.blurb+(w.live?'':' Nobody has landed there yet.'),hint:'Unlock it from the rocket.'}))];}
function diaryCreatures(){return[
  {id:'monkey',name:'Cool Ass Monkey',model:'monkey',desc:'CAM for short. Wanders the planet as if he owns it, a third of your height and twice as cool. Doesn\'t follow orders.',hint:'Something small and cool wanders around on New Home.'},
  {id:'alien',name:'Green alien helper',model:'alien',desc:'A little green alien who floats about whistling a tune and nodding along to it. Bring him a hammer and he builds things for you.',hint:'Someone at home needs rescuing.'},
  {id:'fish',name:'Winged alien fish',mk:()=>fishShow(0),yaw:.95,desc:'Swims in lakes and rivers and now and then leaps out to glide on little dragon wings. Comes in crimson, green, light blue and purple. Any tool or weapon catches one.',hint:'Something swims in the lakes.'},
  {id:'pip',name:FRIEND.name,draw:'pip',desc:`Your farmer friend on ${FRIEND.planet}. Always out and about, tending his crops.`,hint:'A friend lives on another planet.'},
  {id:'slim',name:'Slim',draw:'slim',desc:'Lanky, in a trench coat with his hat pulled low, leaning on a wall in Inkwell. He knows things, and he\'ll tell you, pal.',hint:'Somebody hangs around in the ink-drawn city.'},
  {id:'marmot',name:'Yodelling marmot',mk:()=>marmotModel(),desc:'A marmot in lederhosen and a feathered hat, freed from a first-aid kit. He potters about in the grass and yodels when he thinks nobody is listening. There is only one of him.',hint:'Something Swiss is hiding in a first-aid kit.'},
  {id:'newsie',name:'Newsboy',draw:'newsie',desc:'Sells the papers on the streets of Inkwell and shouts the headlines at anyone who passes.',hint:'Somebody hangs around in the ink-drawn city.'}];}
/* the rocket, one entry per model it goes through as you upgrade it */
const DIARY_ROCKETS=[
  {id:'junk',lv:0,name:'The wreck',desc:'Level 0. The rocket as you found it: crashed out in the water, battered and rusty. Build a boat to push it ashore.',hint:''},
  {id:'patched',lv:1,name:'Patched-up rocket',desc:'Level 1. Pushed ashore and patched with wooden planks. It flies, just about: far enough to find yourself a new home.',hint:'Push the wreck ashore (rocket level 1).'},
  {id:'intact',lv:2,name:'Rocket, good as new',desc:'Level 2. Fully repaired and shining: riveted panels, red fins and a red star on its back. Every upgrade from here lets it fly farther.',hint:'Upgrade your rocket to level 2.'},
  {id:'big',lv:3,name:'Two-deck rocket',desc:'Level 3 and up. Taller, with a second deck: climb the ladder through the hatch (Space) to the passenger seat behind its own porthole. Room enough to fly to the wreck of Provisional Home and bring the alien back, and to take a friend along.',hint:'Upgrade your rocket to level 3.'}];
function diaryTools(){return RECIPES.filter(r=>r.sec!=='food').map(r=>({id:r.id,name:r.name,desc:r.note+'. Made from '+Object.entries(r.need).map(([k,v])=>v+' '+(v===1?{sticks:'stick',pebbles:'small rock',leaves:'leaf'}[k]||(INV.find(x=>x[0]===k)||[k,k])[1].toLowerCase():(INV.find(x=>x[0]===k)||[k,k])[1].toLowerCase())).join(', ')+'.',hint:'Craft it in your inventory (I).'}));}
const DY={sec:'p',sel:{p:0,c:0,t:0,r:0},t:0,pics:{},R:null,first:true};
function diaryData(){const d=profile.diary=profile.diary||{};d.p=d.p||{};d.c=d.c||{};d.t=d.t||{};d.r=d.r||{};return d;}
function diaryList(s){return s==='p'?diaryPlanets():s==='c'?diaryCreatures():s==='r'?DIARY_ROCKETS:diaryTools();}
/* ---- what you've found ---- */
function planetFound(id){if(id==='home')return true;if(id==='nhome')return!!(profile.newHome||profile.homeBoom);const v=profile.visited||{};if(v[id]||profile.loc===id)return true;
  return Array.isArray(profile.story)&&profile.story.includes(id)||id==='noir'&&!!profile.noir||id==='maze'&&!!profile.mazeFree;}
function diaryTick(dt){DY.t-=dt;if(DY.t>0)return;DY.t=.5;const D=diaryData();let ch=false,news=[];
  const see=(s,id,name)=>{if(D[s][id])return;D[s][id]=Date.now();ch=true;if(!DY.first)news.push(name);};
  for(const p of diaryPlanets())if(planetFound(p.id))see('p',p.id,p.name);
  for(const r of RECIPES)if(r.sec!=='food'&&(profile.res[r.id]||0)>0)see('t',r.id,r.name);
  for(const k of DIARY_ROCKETS)if((profile.level||0)>=k.lv)see('r',k.id,k.name);
  let at='';try{at=here();}catch(e){}
  if(at==='pip')see('c','pip',FRIEND.name);
  if(fp&&typeof avatar!=='undefined'){const me=avatar.position,near=(o,r)=>o&&o.visible!==false&&o.position.distanceTo(me)<r;
    if(typeof MONKEY!=='undefined'&&near(MONKEY.g,10))see('c','monkey','Cool Ass Monkey');
    if(typeof alien!=='undefined'&&alien.parent&&near(alien,10))see('c','alien','Green alien helper');if(typeof MARMOT!=='undefined'&&MARMOT.g&&near(MARMOT.g,10))see('c','marmot','Yodelling marmot');
    if(typeof fishes!=='undefined')for(const F of fishes)if(F.m&&!F.gone&&F.m.position.distanceTo(me)<12){see('c','fish','Winged alien fish');break;}
    if(typeof flats!=='undefined'&&flats)for(const id of['slim','newsie'])if(near(flats[id],10))see('c',id,id==='slim'?'Slim':'Newsboy');}
  DY.first=false;if(ch){saveProfile();if(!$('diary').hidden)diaryRender();}
  /* one after the other, and never over what is being said right now ("Atlantis unlocked") */let w=$('toast').classList.contains('show')?1800:0;for(const n of news){const say=()=>toast(`📔 New in your Diary: ${n} · press J`,true);if(w)setTimeout(say,w);else say();w+=1800;}}
/* ---- pictures ---- */
/* the small canvas they're taken on. The crafting films play on it too (12, craftPaste: one canvas less, and the same shaders do for both). That's why it has as many lamps as the films: the second one gives no light */
function diaryRen(){if(DY.R)return DY.R;const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(256,256,false);r.outputColorSpace=THREE.SRGBColorSpace;
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xfff4e0,0x6a5a48,1.7));const d=new THREE.DirectionalLight(0xffffff,1.8);d.position.set(2,3,4);sc.add(d,new THREE.DirectionalLight(0,0));
  return DY.R={r,sc,cam:new THREE.PerspectiveCamera(28,1,.01,100)};}
/* its size now, in dots: 256 for a picture, more for a film. Whoever draws on it says so first */
function diarySize(w=256,h=256){const r=diaryRen().r,c=r.domElement;if(c.width!==w||c.height!==h)r.setSize(w,h,false);}
function diaryShot(src,{yaw=.55,roll=0,pitch=.18}={}){diarySize();const{r,sc,cam}=diaryRen(),o=src.clone(true);o.position.set(0,0,0);o.quaternion.identity();o.scale.setScalar(1);o.visible=true;
  const h=new THREE.Group();o.rotation.set(0,yaw,roll);h.add(o);o.traverse(m=>{if(m.isSprite||m.isLight||m.isPoints)m.visible=false;if(m.isMesh&&m.material&&m.material.transparent&&m.material.opacity<.6)m.visible=false;});sc.add(h);h.updateMatrixWorld(true);
  const bb=new THREE.Box3();o.traverse(m=>{if(m.isMesh&&m.visible){m.geometry.computeBoundingBox();bb.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld));}});
  const c=bb.getCenter(new V3()),rad=bb.getSize(new V3()).length()/2||1,dist=rad/Math.sin(14*Math.PI/180);
  cam.position.set(c.x,c.y+Math.sin(pitch)*dist,c.z+Math.cos(pitch)*dist);cam.near=dist/50;cam.far=dist*3;cam.updateProjectionMatrix();cam.lookAt(c);r.render(sc,cam);sc.remove(h);
  /* crop to what was drawn and fit it to the picture, so long thin things and small ones fill it alike */
  const tmp=document.createElement('canvas');tmp.width=tmp.height=256;const tx=tmp.getContext('2d');tx.drawImage(r.domElement,0,0);const px=tx.getImageData(0,0,256,256).data;
  let x0=256,y0=256,x1=-1,y1=-1;for(let y=0;y<256;y++)for(let x=0;x<256;x++)if(px[(y*256+x)*4+3]>16){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  if(x1<0)return null;const w=x1-x0+1,hh=y1-y0+1,k=224/Math.max(w,hh);return diaryCanvas(x=>x.drawImage(tmp,x0,y0,w,hh,128-w*k/2,128-hh*k/2,w*k,hh*k));}
function diaryCanvas(f){const cv=document.createElement('canvas');cv.width=cv.height=256;f(cv.getContext('2d'));return cv;}
function diaryPlanetPic(id){const w=STORY_WORLDS.find(x=>x.id===id),[a,b]=w?w.c:DIARY_PLANET_COL[id]||['#ccc','#555'];
  return diaryCanvas(x=>{const g=x.createRadialGradient(100,96,10,128,128,112);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.beginPath();x.arc(128,128,100,0,7);x.fill();
    /* ink: a few continents and a line round the edge, as if drawn in the book */
    x.save();x.beginPath();x.arc(128,128,100,0,7);x.clip();x.globalAlpha=.28;x.fillStyle=b;let s=[...id].reduce((h,c)=>h*31+c.charCodeAt(0)|0,7);const rnd=()=>((s=s*16807%2147483647)&65535)/65536;
    for(let i=0;i<5;i++){x.beginPath();x.ellipse(50+rnd()*156,50+rnd()*156,14+rnd()*30,8+rnd()*18,rnd()*3,0,7);x.fill();}x.restore();
    if(id==='home'&&profile.homeBoom){x.strokeStyle='#2a1a10';x.lineWidth=4;x.beginPath();x.moveTo(70,60);x.lineTo(118,118);x.lineTo(96,170);x.moveTo(118,118);x.lineTo(190,110);x.lineTo(206,150);x.stroke();}
    x.strokeStyle='#2a1d12';x.lineWidth=5;x.beginPath();x.arc(128,128,100,0,7);x.stroke();});}
/* a photo of the planet itself (what's built on it and all), for the planets you've found; the blown-up first home shows its
   drifting pieces. Ones not found yet keep the drawn outline. A planet in your sky is photographed as it hangs there: its copy is
   already built and on the graphics card, so that's one small picture and no wait (building a whole second copy of every planet for
   the book is what made it lag). The one you're standing on is built a few things per frame. Photos are kept between visits
   (STORE, DPKEY), so the book opens with them */
const DPKEY='neon-orbit-diary-photos';var DPHOTO={rt:null,out:null,q:null,saved:(()=>{try{return STORE.get(DPKEY,{})||{};}catch(e){return{};}})(),fresh:{}};
function diaryKeep(id,url){DPHOTO.saved[id]=url;try{STORE.set(DPKEY,DPHOTO.saved,true);}catch(e){}}
function diarySkyShot(g,st){
  const own=g.parent!==scene,vis=g.visible;if(own){g.position.set(0,-5200,0);g.quaternion.identity();scene.add(g);}g.visible=true;g.updateMatrixWorld(true);g.traverse(x=>x.layers.enable(DIARY_L));
  const q=g.quaternion,dir=(g.userData.face||MINI_UP).clone().applyQuaternion(q).normalize();
  try{return diaryShoot({c:g.position.clone(),dir,rb:g.userData.R*1.05+(st.sky?34:st.maze?16:Math.min(5,g.userData.R*.35)),q,uL:g.userData.U&&g.userData.U.uLight});}
  finally{g.traverse(x=>x.layers.disable(DIARY_L));g.visible=vis;if(own)scene.remove(g);}}
/* what's on layer DIARY_L of the scene, from outside, on nothing: middle c, seen from the direction dir, half as wide as rb → a 256 px canvas */
function diaryShoot({c,dir,rb,up,q,uL:UL}){const P=DPHOTO;if(!P.rt){P.rt=new THREE.WebGLRenderTarget(512,512,{samples:4,type:THREE.HalfFloatType});P.out=new THREE.WebGLRenderTarget(256,256,{depthBuffer:false});
    P.q=new FullScreenQuadLite(new THREE.ShaderMaterial({uniforms:{tD:{value:P.rt.texture}},depthTest:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'uniform sampler2D tD;varying vec2 vUv;void main(){vec4 c=texture2D(tD,vUv);vec3 k=c.rgb/max(c.a,.02);k=k*(1.+k*.12)/(1.+k*.42);gl_FragColor=vec4(pow(clamp(k*1.12,0.,1.),vec3(1./2.2)),c.a);}'}));}
  const oc=new THREE.OrthographicCamera(-rb,rb,rb,-rb,.1,rb*8);
  oc.position.copy(c).addScaledVector(dir,rb*3);oc.up.copy(up||(Math.abs(dir.y)>.95?new V3(1,0,0):new V3(0,1,0)));oc.lookAt(c);oc.layers.set(DIARY_L);oc.updateMatrixWorld();
  /* its own daylight, from over your shoulder, whatever the hour up there */
  const L=dir.clone().addScaledVector(new V3(0,1,0).transformDirection(oc.matrixWorld),.55).addScaledVector(new V3(-1,0,0).transformDirection(oc.matrixWorld),.45).normalize(),sv={p:sun.position.clone(),t:sun.target.position.clone(),i:sun.intensity,c:sun.color.clone(),bg:scene.background,cc:renderer.getClearColor(new THREE.Color()),ca:renderer.getClearAlpha(),rt:renderer.getRenderTarget(),nu:renderer.shadowMap.needsUpdate},uL=UL?UL.value.clone():null;
  scene.traverse(x=>{if(x.isLight)x.layers.enable(DIARY_L);});sun.target.position.copy(c);sun.position.copy(c).addScaledVector(L,60);sun.intensity=2.6;sun.color.set(0xfff4e0);sun.updateMatrixWorld();sun.target.updateMatrixWorld();if(uL)UL.value.copy(L).applyQuaternion(q.clone().invert());
  let cv=null;try{renderer.shadowMap.needsUpdate=false;scene.background=null;renderer.setClearColor(0,0);renderer.setRenderTarget(P.rt);renderer.clear();renderer.render(scene,oc);renderer.setRenderTarget(P.out);renderer.clear();P.q.render(renderer);
    const b=new Uint8Array(256*256*4);renderer.readRenderTargetPixels(P.out,0,0,256,256,b);const im=new ImageData(256,256);for(let y=0;y<256;y++)im.data.set(b.subarray((255-y)*1024,(256-y)*1024),y*1024);cv=diaryCanvas(x=>x.putImageData(im,0,0));}
  finally{renderer.setRenderTarget(sv.rt);renderer.setClearColor(sv.cc,sv.ca);scene.background=sv.bg;sun.position.copy(sv.p);sun.target.position.copy(sv.t);sun.intensity=sv.i;sun.color.copy(sv.c);sun.updateMatrixWorld();sun.target.updateMatrixWorld();renderer.shadowMap.needsUpdate=sv.nu;if(uL)UL.value.copy(uL);}
  return cv;}
const DIARY_L=8;
/* → a canvas, a promise of one, or null */
function diaryPlanetPhoto(id){try{if(id==='home'&&profile.homeBoom){return typeof DEB!=='undefined'&&DEB.g?diaryShot(DEB.g,{yaw:.4,pitch:.25}):null;}
  const m=minis.get(id);if(m)return diarySkyShot(m.g,m.st);let cur='home';try{cur=here();}catch(e){}if(id!==cur)return null;
  /* where you are: the bare planet first, then everything on the side you're on, a few milliseconds a frame */
  const st=state,face=(fp?fp.p:cam.f).clone().normalize(),g=buildMini({...st,items:{},walls:{},floors:{},npcs:null},true,face),out={g:new THREE.Group(),anims:[]},it=miniContent({...st},face,true,out),lf=g.userData.lf||[];
  return new Promise(ok=>{const step=()=>{try{const t0=performance.now();while(performance.now()-t0<4){if(miniCtx(st,lf,()=>it.next()).done){g.add(out.g);ok(diarySkyShot(g,st));return;}}}catch(e){console.warn('diary photo',e);ok(null);return;}setTimeout(step,24);};step();});}catch(e){console.warn('diary photo',id,e);return null;}}
/* Pictures: drawn ones are made at once; photos (a 3D shot of a model or of a whole planet) are slow, so they're queued and
   made one at a time after the book is open, each filling in its <img data-pk> when ready (opening the Diary used to
   stall while every photo was taken, and the planet you're on was rebuilt for a fresh photo on every open) */
const DIARY_BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
function diaryPicOf(cv,photo){/* a photo is only ever shown once it's found: no dark copy to make */if(photo){const u=cv.toDataURL('image/webp',.86);return{url:u,dark:u,t:Date.now()};}return{url:cv.toDataURL(),dark:diaryCanvas(x=>{x.drawImage(cv,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#2b2018';x.fillRect(0,0,256,256);}).toDataURL(),t:Date.now()};}
function diaryQueue(k,make){DY.qk=DY.qk||new Set();DY.q=DY.q||[];if(DY.qk.has(k))return;DY.qk.add(k);DY.q.push([k,make]);diaryPump();}
function diaryPump(){if(DY.pt)return;const next=()=>{DY.pt=DY.q.length?setTimeout(run,$('diary').hidden?400:90):null;},run=()=>{const job=DY.q.shift();if(!job){DY.pt=null;return;}const[k,make]=job;let r=null;const ms=modelMiss.n;try{r=make();}catch(err){if(ms===modelMiss.n)console.warn('diary picture',k,err);}
    /* its model isn't here yet (02): again when it is */if(ms!==modelMiss.n){DY.qk.delete(k);modelThen(()=>diaryQueue(k,make));next();return;}
    Promise.resolve(r).then(cv=>{DY.qk.delete(k);if(cv){const pid=/^p:(.+):photo$/.exec(k),P=DY.pics[k]=diaryPicOf(cv,!!pid);if(pid)diaryKeep(pid[1],P.url);document.querySelectorAll('#diary img[data-pk]').forEach(im=>{if(im.dataset.pk===k)im.src=im.dataset.dk==='1'?P.dark:P.url;});}next();},()=>{DY.qk.delete(k);next();});};DY.pt=setTimeout(run,260);}
function diaryPic(s,e){const photo=s==='p'&&!!diaryData().p[e.id],k=s+':'+e.id+(photo?':photo':'');if(DY.pics[k])return Object.assign({k},DY.pics[k]);let cv=null,make=null;
  try{if(s==='p'){if(photo)make=()=>diaryPlanetPhoto(e.id);const dk='p:'+e.id;if(!DY.pics[dk])DY.pics[dk]=diaryPicOf(diaryPlanetPic(e.id));if(make){const kept=DPHOTO.saved[e.id];if(kept)DY.pics[k]={url:kept,dark:kept,t:0};else diaryQueue(k,make);return Object.assign({k},DY.pics[k]||DY.pics[dk]);}return Object.assign({k:dk},DY.pics[dk]);}
    else if(s==='c'){if(e.mk)make=()=>diaryShot(e.mk(),{yaw:e.yaw??.45});else if(e.model)make=()=>diaryShot(MODEL[e.model],{yaw:e.id==='fish'?1.1:.45});
      else if(e.draw==='slim'||e.draw==='newsie'){const im=flatTex(e.draw).image;cv=diaryCanvas(x=>{const k2=236/im.height;x.drawImage(im,128-im.width*k2/2,10,im.width*k2,im.height*k2);});}
      else if(e.draw==='pip')cv=diaryCanvas(x=>{x.font='170px "Orbit Icons",serif';x.textAlign='center';x.textBaseline='middle';x.fillText(FRIEND.emoji,128,140);});}
    else if(s==='r')make=()=>diaryShot(MODEL['rocket_'+e.id],{yaw:.6,pitch:.12});
    else{const src=tkDiary(e.id);
      if(src)make=()=>diaryShot(src,src.userData.dv||{yaw:.9,roll:-.75,pitch:.05});
      else cv=diaryCanvas(x=>{/* a coil of rope */x.strokeStyle='#a07a3e';x.lineWidth=14;for(let i=0;i<4;i++){x.beginPath();x.ellipse(128,150-i*16,84-i*6,40-i*3,0,0,7);x.stroke();}x.strokeStyle='#5a3f1c';x.lineWidth=3;for(let i=0;i<4;i++){x.beginPath();x.ellipse(128,150-i*16,84-i*6,40-i*3,0,0,7);x.stroke();}});}
  }catch(err){console.warn('diary picture',k,err);}
  if(make){diaryQueue(k,make);return{k,url:DIARY_BLANK,dark:DIARY_BLANK,pending:1};}
  if(!cv)return null;return Object.assign({k},DY.pics[k]=diaryPicOf(cv));}
/* ---- the book ---- */
document.body.insertAdjacentHTML('beforeend',`<div id="diary" hidden><div class="dBook" role="dialog" aria-label="Diary"><div class="dPage dL" id="dLeft"></div><div class="dPage dR" id="dRight"></div>
  <nav class="dMarks">${DIARY_SEC.map(s=>`<button data-s="${s.id}" style="--c:${s.col}" title="${s.name}"><span>${s.icon}</span><b>${s.name}</b></button>`).join('')}</nav><button class="dX" title="Close (J)">✕</button></div></div>`);
function diaryRender(turn){const s=DY.sec,L=diaryList(s),D=diaryData()[s],sec=DIARY_SEC.find(x=>x.id===s),n=L.filter(e=>D[e.id]).length;
  DY.sel[s]=Math.min(DY.sel[s],L.length-1);const e=L[DY.sel[s]],got=!!D[e.id],num=i=>'No. '+String(i+1).padStart(2,'0');
  document.querySelectorAll('#diary .dMarks button').forEach(b=>b.classList.toggle('on',b.dataset.s===s));
  $('dLeft').innerHTML=`<h2>${sec.name}</h2><p class="dCount">Found ${n} of ${L.length}</p><div class="dGrid">${L.map((x,i)=>{const ok=!!D[x.id],p=diaryPic(s,x);
    return`<button class="dCard${ok?'':' lock'}${i===DY.sel[s]?' on':''}" data-i="${i}"><small>${num(i)}</small>${p?`<img src="${ok?p.url:p.dark}" data-pk="${p.k}" data-dk="${ok?0:1}" alt="">`:'<i>?</i>'}<span>${ok?esc(x.name):'???'}</span></button>`;}).join('')}</div>`;
  diaryRight();
  if(turn){const r=$('dRight'),l=$('dLeft');[l,r].forEach(el=>{el.classList.remove('turn');void el.offsetWidth;el.classList.add('turn');});}}
/* the right page: the one picked on the left (picking another changes only this page) */
function diaryRight(){const s=DY.sec,L=diaryList(s),D=diaryData()[s],e=L[DY.sel[s]],got=!!D[e.id],num=i=>'No. '+String(i+1).padStart(2,'0');
  const p=diaryPic(s,e),when=got?new Date(D[e.id]).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'}):'';
  $('dRight').innerHTML=`<div class="dPic${got?'':' lock'}">${p?`<img src="${got?p.url:p.dark}" data-pk="${p.k}" data-dk="${got?0:1}" alt="">`:'<i>?</i>'}</div><h3><small>${num(DY.sel[s])}</small> ${got?esc(e.name):'???'}</h3>
    ${got?(s==='p'?`<textarea class="dNote" data-note="${e.id}" placeholder="Write about this planet…" aria-label="Your notes on ${esc(e.name)}">${esc((profile.diaryNotes||{})[e.id]||'')}</textarea><p class="dWhen">First found ${when}</p>`
      :s==='r'?`<p class="dWhen">Unlocked ${when}</p>`:`<p>${esc(typeof e.desc==='function'?e.desc():e.desc)}</p><p class="dWhen">First found ${when}</p>`):`<p class="dHint">Not found yet.</p><p class="dHint">${esc(e.hint)}</p>`}`;}
function openDiary(){const el=$('diary');if(!el.hidden)return;diaryTick(1);/* fresh photos of your own planets (you may have built since), taken in the background, every couple of minutes at most */for(const id of['nhome','home'])try{if(planetFound(id)&&!(Date.now()-(DPHOTO.fresh[id]||0)<120000)&&(id!=='home'||!profile.homeBoom)&&(id===here()||minis.has(id))){DPHOTO.fresh[id]=Date.now();diaryQueue('p:'+id+':photo',()=>diaryPlanetPhoto(id));}}catch(e){}el.hidden=false;keys.clear();try{document.exitPointerLock();}catch(e){}diaryRender();}
function closeDiary(){const el=$('diary');if(el.hidden)return;el.hidden=true;canvas.focus();}
$('diary').addEventListener('click',e=>{const m=e.target.closest('.dMarks button');if(m){if(DY.sec!==m.dataset.s){DY.sec=m.dataset.s;diaryRender(true);cue('page');}return;}
  const c=e.target.closest('.dCard');if(c){DY.sel[DY.sec]=+c.dataset.i;document.querySelectorAll('#dLeft .dCard').forEach(b=>b.classList.toggle('on',b===c));diaryRight();cue('tab');return;}
  if(e.target.closest('.dX')||e.target.id==='diary')closeDiary();});


/* the planets' pages are yours to write: what you type is kept with your profile (profile.diaryNotes) */
$('diary').addEventListener('input',e=>{const t=e.target.closest('.dNote');if(!t)return;profile.diaryNotes=profile.diaryNotes||{};profile.diaryNotes[t.dataset.note]=t.value.slice(0,2000);
  clearTimeout(DY.noteT);DY.noteT=setTimeout(saveProfile,600);});
$('diary').addEventListener('keydown',e=>{if(e.target.closest('.dNote')){e.stopPropagation();if(e.key==='Escape')e.target.blur();}});
