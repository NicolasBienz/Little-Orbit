/* ---------- the build menu: a conveyor belt ----------
   Top: see-through category tabs (House, Mining, Factory, Magic, Cartoon, and Storage).
   Middle: a 3D conveyor belt you slide with the mouse (drag or wheel). It first carries the kinds of thing in the
   category (Bedroom, Kitchen, Bathroom…); click one and they tumble off and a new run of models rolls in with every
   style of that kind (door 1, door 2…). Click a model to build it.
   Bottom: the tools used most (lot, walls, floor, roof, sky bridge, connector) in small boxes, always there.
   Picking one of those puts its styles on the belt. */
var BELT=null;
const BCATS=[['structure','Structure'],['house','House'],['mining','Mining'],['factory','Factory'],['magic','Magic'],['cartoon','Cartoon']];
const BROOMS={
  house:[['bedroom','Bedroom',['bed','nightstand','pod']],['kitchen','Kitchen',['kcounter','kcounter1','stove','microwave','sink','table','chair','cupboard','fridge','hmill','barrel','vend']],['bathroom','Bathroom',['bathtub','shower','toilet','sink']],
    /* every room needs a lamp: near the front, not on the fourth page */['lights','Lights & signs',['mlampf','mlampt','mlampa','clight','cspot','lantern','lamp','sign']],['living','Living room',['sofa2','sofa']],['doors','Doors','DOORS'],['windows','Windows','WINDOWS'],
    ['stairs','Stairs & bridges','STAIRS'],['garden','Garden',['flowers','well','campfire','plant','palm']],['farm','Farm','FARM']],
  cartoon:[['inkoffice','Inkwell office',['ndesk','nchair','nfiling','ncoat']],['inkstreet','Inkwell street',['nlamp','nhydrant','nbench','nplant','ntree','nstairs']]],
  mining:[],factory:[],magic:[]};
const BEMPTY={mining:'Nothing to build for mining yet.',factory:'Nothing to build for factories yet.',magic:'Nothing magical to build yet.',cartoon:'Fly to Inkwell to unlock the cartoon builds.'};
const STYLE_TOOLS=new Set(['lot','wall','floor','roof','skybridge','level']);
/* ~doors, ~windows, ~stairs: rooms of House that belong to building a house as well: a click opens them, Back comes back here */
const BCORE=[['lot','Lot'],['wall','Walls'],['~doors','Doors'],['~windows','Windows'],['floor','Floor'],['~stairs','Stairs'],['roof','Roof'],['fence','Fences'],['level','Raise & lower'],['skybridge','Sky bridge'],['connect','Connector'],['path','Paths'],['drain','Remove water'],['select','Copy area'],['prints','Blueprints']];
const BGLYPH={skybridge:'⌒',connect:'⧉',drain:'≋',select:'◌',prints:'▦',paste:'⎘'};

/* ---- what is on the belt right now ---- */
function beltRooms(cat){const used=new Set(),rooms=[];
  for(const[id,name,src]of BROOMS[cat]||[]){let list;
    if(src==='DOORS')list=DOORS.filter(x=>avail(x)&&!x.gate).map(x=>({kind:'door',x}));
    else if(src==='WINDOWS')list=WINDOWS.filter(avail).map(x=>({kind:'win',x}));
    else if(src==='STAIRS')list=ITEMS.filter(x=>x.cat==='stairs'&&x.th!=='noir'&&avail(x)).map(x=>({kind:'item',x}));
    else if(src==='FARM')list=ITEMS.filter(x=>(x.cat==='farm'||x.plant)&&x.cat!=='wild'&&avail(x)).map(x=>({kind:'item',x}));
    else list=src.map(k=>ITEM_BY[k]).filter(x=>x&&avail(x)).map(x=>({kind:'item',x}));
    list.forEach(e=>e.kind==='item'&&used.add(e.x.id));if(list.length)rooms.push({id,name,list});}
  /* anything new that no room claims yet still shows up */
  if(cat==='house'){for(const r of Object.values(BROOMS))for(const[, ,src]of r)if(Array.isArray(src))src.forEach(k=>used.add(k));
    const more=ITEMS.filter(x=>!used.has(x.id)&&x.cat!=='wild'&&x.cat!=='wreck'&&!x.craftOnly&&!x.roof&&!x.hide&&x.th!=='noir'&&avail(x)&&!(x.cat==='stairs')&&!(x.cat==='farm'||x.plant)).map(x=>({kind:'item',x}));
    if(more.length)rooms.push({id:'more',name:'Decorations',list:more});}
  return rooms;}
const growTxt=x=>x.grow&&!TRADE.has(x.id)?`${x.res?x.value+' '+x.res:'₵'+Math.round(x.value*carK(x.id))} every ${x.grow<60?x.grow+'s':(x.grow<300?Math.round(x.grow/60*10)/10:Math.round(x.grow/60))+' min'}`:'';
function entryOf(e){const x=e.x,act=(e.kind==='item'?'item:':e.kind==='door'?'door:':'win:')+x.id,n=stored(x.id);
  const on=e.kind==='item'?tool==='item'&&itemType===x.id:e.kind==='door'?tool==='door'&&doorType===x.id:tool==='window'&&windowType===x.id;
  return{key:act,act,name:x.name,price:CREATIVE?'Free':'₵'+fmt(x.price||0),sub:[n?`${n} in storage`:'',growTxt(x),x.sty&&x.sty.styles.length>1?`${x.sty.styles.length} styles`:''].filter(Boolean).join(' · '),model:()=>x.make(x.sty?styNew(x):undefined),look:x.sty?JSON.stringify(styNew(x).lk||0):'',hang:!!x.wall,on};}
const iconUrl=s=>{const m=/url\(([^)]+)\)/.exec(s||'');return m?m[1].replace(/^["']|["']$/g,''):null;};
/* the fences' own submenu: open while a fence or a gate is in hand */
function beltFence(){return(tool==='wall'&&isFence({style:wallStyle}))||(tool==='door'&&!!DOOR_BY[doorType]?.gate);}
function fenceModel(id){const g=new THREE.Group();for(const[M,G]of fenceGeo(id,2,null))g.add(new THREE.Mesh(G,M));return g;}
function beltList(){const B=BELT;
  if(B.view==='tool'&&(STYLE_TOOLS.has(tool)||beltFence())){B.path=({lot:'Lots',wall:'Walls',floor:'Floors',roof:'Roofs',level:'Raise & lower',skybridge:'Sky bridges'})[tool];
    if(tool==='lot'){const L=LOT_SIZES.filter(n=>n<=maxSide()).map(n=>({key:'lot:'+n,act:'lot:'+n,name:`${n} × ${n} lot`,price:CREATIVE?'Free':'₵'+fmt(lotPrice(n,n)),sub:'',icon:lotIcon[n],on:lotSize===n}));
      return L;}
    if(beltFence()){B.path='Structure › Fences and gates';return[...FENCES.filter(avail).map(s=>({key:'wall:'+s.id,act:'wall:'+s.id,name:s.name,price:'Free',model:()=>fenceModel(s.id),on:tool==='wall'&&wallStyle===s.id})),...DOORS.filter(x=>x.gate&&avail(x)).map(x=>entryOf({kind:'door',x}))];}
    if(tool==='wall')return wallCards(B);
    if(tool==='floor')return floorCards(B);
    if(tool==='level')return LV_OPTS.map(o=>({key:'lv:'+o[0],act:'lv:'+o[0],name:o[1],price:'Free',model:()=>lvModel(o),on:LVT===o[0]}));
    if(tool==='roof')return ROOFS.map(s=>({key:'rf:'+s.id+ROOF.mat,act:'rf:'+s.id,name:s.name,price:'Free',model:()=>roofModel({shape:s.id,rw:s.ring===2?3:2,rd:3,mat:ROOF.mat,color:ROOF.color??undefined}),on:ROOF.shape===s.id}));
    if(tool==='skybridge')return theme==='earth'?[{key:'skyst:plank',act:'skyst:plank',name:'Plank sky bridge',price:'Style',icon:FLOOR_BY_ID.plank?.icon||FLOORS[0].icon,on:skyStyle!=='log'},{key:'skyst:log',act:'skyst:log',name:'Log sky bridge',price:'Style',icon:iconUrl(WALL_BY.log?.icon),on:skyStyle==='log'}]:[];}
  B.view='cat';
  if(B.cat==='storage'){B.path='Storage';const out=[];
    for(const[kind,arr]of[['item',ITEMS],['door',DOORS],['win',WINDOWS]])for(const x of arr)if(stored(x.id)>0)for(const c of kind!=='door'?lookCards(x.id):[{o:null,n:stored(x.id)}]){const e=entryOf({kind,x}),i=c.o?lookList(x.id).findIndex(o=>lookEq(o,c.o))+1:0;e.key='st:'+e.key+(c.o?JSON.stringify(c.o):'');e.price=`×${c.n}`;if(x.sty&&x.sty.styles.length>1)e.price+=' · '+styOf({type:x.id,...c.o}).name;e.sub='';e.sell=x.id+(i?':'+i:'');e.sellP=ncbGone(x.id,1)?0:Math.floor(x.price/2);e.look='';/* the look it had (12w8b2) */if(kind!=='door'){e.model=()=>x.make({type:x.id,...c.o});e.take={t:x.id,o:c.o||{},use:c.o};e.on=e.on&&!!STY.take&&lookEq(STY.take.use,c.o);}out.push(e);}
    return out;}
  if(B.cat==='structure'){B.path='Structure';
    const wi=iconUrl(WALL_BY[BELT.lastW||'log']?.icon)||iconUrl(WALLS.find(avail)?.icon),fi=(FLOOR_BY_ID?.[floorStyle]||FLOORS.find(avail))?.icon;
    const icon={lot:lotIcon[lotSize],wall:wi,floor:fi,path:pathIcon()},css={wall:WALL_BY[BELT.lastW||'log']?.icon};
    return[...BCORE,...(clip?[['paste','Paste']]:[])].map(([id,n])=>{if(id[0]==='~'){const r=beltRooms('house').find(r=>r.id===id.slice(1)),f=r&&r.list[0].x;return r?{key:'jump:'+r.id,act:'jump:'+r.id,name:n,price:'Styles ›',model:()=>f.make(f.sty?styNew(f):undefined),jump:r.id,on:id==='~doors'?tool==='door'&&!beltFence():id==='~windows'&&tool==='window'}:null;}return({key:'tool:'+id,act:'tool:'+id,toolId:id,name:n,price:id==='lot'?(CREATIVE?'Free':'₵'+fmt(lotPrice(lotSize,lotSize))):STYLE_TOOLS.has(id)||id==='fence'?'Styles ›':'',icon:icon[id],css:css[id],glyph:BGLYPH[id],on:tool===id,...(id==='fence'?{model:()=>fenceModel(BELT.lastF||'fpicket'),on:beltFence()}:id==='wall'?{on:tool==='wall'&&!isFence({style:wallStyle})}:id==='level'?{model:()=>lvModel(LV_OPTS[1])}:id==='roof'?{model:()=>roofModel({shape:ROOF.shape,rw:2,rd:3,mat:ROOF.mat,color:ROOF.color??undefined})}:{})});}).filter(Boolean);}
  const rooms=beltRooms(B.cat),name=BCATS.find(c=>c[0]===B.cat)[1];
  const R0=B.room&&rooms.find(r=>r.id===B.room);if(B.room&&!R0)B.room=null;
  if(!B.room){B.path=name;return rooms.map(r=>{const f=r.list[0].x;return{key:'room:'+r.id,act:'room:'+r.id,name:r.name,price:`${r.list.length} ${r.list.length===1?'thing':'things'}`,model:()=>f.make(f.sty?styNew(f):undefined),hang:!!f.wall,room:true,on:false};});}
  /* doors come in kinds: pick one, then the door */
  if(R0.id==='doors'){const S=DOOR_SETS.map(([id,n])=>[id,n,R0.list.filter(e=>e.x.set===id)]).filter(q=>q[2].length),c=S.find(q=>q[0]===B.sub);if(!c){B.sub=null;B.path=name+' › Doors';return S.map(([id,n,l])=>({key:'dset:'+id,act:'dset:'+id,name:n,price:`${l.length} ${l.length===1?'style':'styles'}`,model:()=>l[0].x.make(),sub:'',dset:id,on:false}));}
    B.path=name+' › Doors › '+c[1];return c[2].map(entryOf);}
  B.path=name+' › '+R0.name;return R0.list.map(entryOf);}

/* ---- the 3D belt ---- */
function beltInit(){const cv=$('beltCv');let r;
  try{r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});}catch(e){console.warn('belt',e);return null;}
  r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.setClearColor(0x000000,0);
  const sc=new THREE.Scene();sc.environment=studioEnv(r);sc.add(new THREE.HemisphereLight(0xe4dcff,0x241a38,.95));
  const key=new THREE.DirectionalLight(0xffffff,2.3);key.position.set(2,4,5);sc.add(key);const rim=new THREE.DirectionalLight(0x9fdcff,1);rim.position.set(-3,2.5,-4);sc.add(rim);
  const cam=new THREE.PerspectiveCamera(26,4,.1,60);
  /* belt: dark rubber slats on a machine body, with glowing trim along the front like the rest of the HUD */
  const tc=document.createElement('canvas');tc.width=64;tc.height=64;const x=tc.getContext('2d');x.fillStyle='#1d1b25';x.fillRect(0,0,64,64);
  x.fillStyle='#2b2836';x.fillRect(0,0,52,64);x.fillStyle='#0d0c12';x.fillRect(52,0,4,64);x.fillStyle='rgba(255,255,255,.05)';x.fillRect(4,0,3,64);
  const bt=new THREE.CanvasTexture(tc);bt.wrapS=bt.wrapT=THREE.RepeatWrapping;bt.repeat.set(60/.32,1);bt.colorSpace=THREE.SRGBColorSpace;
  const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:.6},o));
  const belt=new THREE.Mesh(new THREE.BoxGeometry(60,.07,1.12),[M(0x14131a),M(0x14131a),new THREE.MeshStandardMaterial({map:bt,roughness:.85,metalness:.1}),M(0x14131a),M(0x14131a),M(0x14131a)]);belt.position.y=.165;sc.add(belt);
  const body=new THREE.Mesh(new THREE.BoxGeometry(60,.26,1.3),M(0x0e0d14,{roughness:.4,metalness:.8}));body.position.y=.02;sc.add(body);
  for(const z of[.62,-.62]){const rail=new THREE.Mesh(new THREE.BoxGeometry(60,.12,.07),M(0x24222e,{roughness:.3,metalness:.9}));rail.position.set(0,.22,z);sc.add(rail);}
  const glow=new THREE.Mesh(new THREE.BoxGeometry(60,.018,.01),new THREE.MeshBasicMaterial({color:0xa98bff}));glow.position.set(0,.12,.66);sc.add(glow);
  const glow2=new THREE.Mesh(new THREE.BoxGeometry(60,.01,.01),new THREE.MeshBasicMaterial({color:0x7ff6ff}));glow2.position.set(0,-.08,.66);sc.add(glow2);
  /* rollers peeking out under the front lip, turning with the belt */
  const rollers=[];const rg=new THREE.CylinderGeometry(.055,.055,.08,14),rm=M(0x3a3746,{roughness:.25,metalness:.9});
  for(let i=-30;i<=30;i++){const c=new THREE.Mesh(rg,rm);c.rotation.x=Math.PI/2;c.position.set(i*.5,.04,.67);sc.add(c);rollers.push(c);}
  const ped={geo:new THREE.CylinderGeometry(.56,.6,.07,48),mat:M(0x1c1a26,{roughness:.35,metalness:.85}),ring:new THREE.TorusGeometry(.575,.012,8,64),pick:new THREE.BoxGeometry(1.5,1.45,1.2),pickM:new THREE.MeshBasicMaterial({visible:false})};
  return{r,sc,cam,bt,rollers,ped,cv,w:0,h:0,halfW:4,ray:new THREE.Raycaster(),ptr:new THREE.Vector2()};}
const BELT_S=1.8,RING={off:0x8f6bff,hover:0xffd66b,on:0x7ff6ff};
function slotX(i){return -BELT.G.halfW+BELT_S*.75+i*BELT_S;}
function offRange(){const n=BELT.slots.length,span=n?(n-1)*BELT_S:0,view=2*BELT.G.halfW-1.5*BELT_S;return[0,Math.max(0,span-view)];}
var B_ERR=null;/* why the last card couldn't be drawn */
function beltModel(e){let m;
  if(e.model){try{m=e.model();}catch(err){m=null;e.bad=1;B_ERR=err;}}
  if(!m){/* a display panel for textures (wall, floor, ceiling and lot styles) */m=new THREE.Group();
    const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
    const hx=(e.css||'').match(/#[0-9a-f]{6}/gi)||[];x.fillStyle=hx[hx.length-1]||'#555';x.fillRect(0,0,128,128);if(hx[0]){x.fillStyle=hx[0];x.fillRect(0,23,128,8);x.fillRect(0,100,128,8);}
    if(e.glyph&&!e.icon){x.fillStyle='#1b1830';x.fillRect(0,0,128,128);x.fillStyle='#7ff6ff';x.font='bold 84px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e.glyph,64,70);}
    if(e.icon){const im=new Image();im.onload=()=>{x.drawImage(im,0,0,128,128);tex.needsUpdate=true;};icDraw(im,e.icon);}
    const fr=new THREE.MeshStandardMaterial({color:0x2a2734,roughness:.4,metalness:.7}),face=new THREE.MeshStandardMaterial({map:tex,roughness:.7});
    const p=new THREE.Mesh(new THREE.BoxGeometry(.9,.9,.06),[fr,fr,fr,fr,face,fr]);p.position.y=.62;p.rotation.x=-.12;m.add(p);
    const leg=new THREE.Mesh(new THREE.BoxGeometry(.08,.2,.08),fr);leg.position.y=.1;m.add(leg);m.userData.panel=1;}
  /* fit it on the pedestal: about 1.05 tall and 1.25 across */
  const b=shownBox(m),sz=b.getSize(new V3());const s=Math.min(.98/Math.max(sz.y,.01),1.02/Math.max(sz.x,sz.z,.01),m.userData.panel?1:3);
  const wrap=new THREE.Group(),inner=new THREE.Group();inner.add(m);m.position.sub(new V3((b.min.x+b.max.x)/2,b.min.y,(b.min.z+b.max.z)/2));inner.scale.setScalar(s);wrap.add(inner);wrap.userData.inner=inner;
  m.traverse(o=>{if(o.isMesh)o.frustumCulled=false;});return wrap;}
/* sways instead of turning round: flat panels, and what hangs on a wall (a painting's back looks like an empty canvas) */
const slotSway=(e,m)=>!!(e.hang||m.userData.inner.children[0].userData.panel);
function makeSlot(e,i){const G=BELT.G,g=new THREE.Group();g.position.set(slotX(i)-BELT.off,0,0);
  const ped=new THREE.Mesh(G.ped.geo,G.ped.mat);ped.position.y=.235;g.add(ped);
  const ring=new THREE.Mesh(G.ped.ring,new THREE.MeshBasicMaterial({color:RING.off}));ring.rotation.x=Math.PI/2;ring.position.y=.27;g.add(ring);
  const model=beltModel(e);model.position.y=.27;g.add(model);
  const pick=new THREE.Mesh(G.ped.pick,G.ped.pickM);pick.position.y=.85;g.add(pick);
  const lab=document.createElement('div');lab.className='blab';
  lab.innerHTML=`<b>${esc(e.name)}</b>${e.price?`<i>${esc(e.price)}</i>`:''}${e.sub?`<em>${esc(e.sub)}</em>`:''}${e.sell!=null?`<button data-act="sell:${e.sell}">${e.apart&&!CREATIVE?'Take apart':'Sell ₵'+fmt(e.sellP)}</button>`:''}`;
  $('beltLabels').appendChild(lab);G.sc.add(g);
  const sl={e,i,g,ring,model,pick,lab,spin:Math.random()*6,lift:0,panel:slotSway(e,model)};pick.userData.slot=sl;return sl;}
function beltRender(){if(!BELT)return;const B=BELT;
  /* category tabs */
  const sc=Object.values(state.storage||{}).reduce((a,b)=>a+b,0);
  const tabs=BCATS.map(([id,n])=>`<button data-cat="${id}" class="${(B.home&&B.cat==='house'?B.home:B.cat)===id&&(B.view==='cat'||id==='structure')?'on':''}" role="tab">${n}</button>`).join('')+`<button data-cat="storage" class="store${B.cat==='storage'&&B.view==='cat'?' on':''}">Storage${sc?` (${sc})`:''}</button>`;
  if($('bcatBtns').innerHTML!==tabs)$('bcatBtns').innerHTML=tabs;
  /* options and breadcrumb */
  if(B.view==='tool'&&!STYLE_TOOLS.has(tool)&&!beltFence())B.view='cat';
  const opts=tool==='lot'?`<button data-act="snap:1" class="${lotSnap?'on':''}">${LOT_SNAP_T[lotSnap||'']}</button>`:tool==='roof'?ROOF_MATS.map(m=>`<button data-act="rfm:${m.id}" class="rfm ${ROOF.mat===m.id?'on':''}" title="${esc(m.name)}" aria-label="${esc(m.name)}" style="background-image:url(${roofPic(m.id)})"></button>`).join(''):tool==='wall'&&B.view==='tool'&&!beltFence()?wallOpts():'';if($('beltOpts').innerHTML!==opts)$('beltOpts').innerHTML=opts;
  if(!B.G)return;
  const list=beltList(),key=B.view+'|'+B.cat+'|'+(B.room||'')+'|'+(B.sub||'')+'|'+(B.fs||'')+'|'+list.map(e=>e.key).join(',');
  $('beltPath').textContent=B.path||'';$('beltBack').hidden=!(B.room||B.view==='tool');
  const em=!list.length?(B.cat==='storage'?'Storage is empty. Click a placed thing and choose Put in storage, or pick it up with the Delete tool.':B.view==='tool'?'No styles to choose here.':BEMPTY[B.cat]||'Nothing here yet.'):'';
  $('beltEmpty').hidden=!em;$('beltEmpty').textContent=em;
  if(key!==B.key){B.key=key;
    /* the old run tumbles off the back of the belt, the new one rolls in from the right */
    for(const s of B.slots){s.leave=0;s.lab.style.opacity=0;B.leaving.push(s);}
    /* nobody sees the bar (you walk about, a landing): away at once, or they'd pile up behind it, names and models */if(!$('dock').getClientRects().length)for(const s of B.leaving.splice(0)){B.G.sc.remove(s.g);s.lab.remove();s.ring.material.dispose();}
    B.slots=list.map((e,i)=>makeSlot(e,i));const G=B.G;B.enter={t:0,from:-(2*G.halfW+BELT_S)};B.off=B.enter.from;B.vel=0;if($('dock').getClientRects().length)cue('bmRoll');}
  else B.slots.forEach((s,i)=>{const n=list[i];s.e.on=n.on;/* another look chosen (12w8b): its model changes where it stands */if(n.look!==s.e.look){s.e.look=n.look;s.e.model=n.model;const m=beltModel(n);m.position.copy(s.model.position);s.model.userData.inner.rotation.y&&(m.userData.inner.rotation.y=s.model.userData.inner.rotation.y);s.g.remove(s.model);s.g.add(m);s.model=m;}});
  B.slots.forEach(s=>{s.lab.classList.toggle('on',!!s.e.on);});}
function beltResize(){const G=BELT.G,cv=G.cv,w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return false;
  if(w!==G.w||h!==G.h){G.w=w;G.h=h;G.r.setSize(w,h,false);G.cam.aspect=w/h;
    /* frame the belt: it fills the width, with room above for the models and below for their names */
    const vh=2.05,d=vh/2/Math.tan(THREE.MathUtils.degToRad(G.cam.fov/2));G.cam.position.set(0,1.05,d);G.cam.lookAt(0,.42,0);G.cam.updateProjectionMatrix();
    G.halfW=vh/2*G.cam.aspect*.98;}
  return true;}
let beltLast=performance.now();
function beltLoop(){requestAnimationFrame(beltLoop);const B=BELT;if(!B||!B.G)return;const now=performance.now(),dt=Math.min(.05,(now-beltLast)/1000);beltLast=now;
  if(!$('dock').getClientRects().length||!beltResize())return;const G=B.G,t=now/1000;
  /* a card whose thing couldn't be drawn yet (its parts still loading): again, one a try, a little later each time */
  B.badT=(B.badT||0)-dt;if(B.badT<=0){B.badT=.4;const s=B.slots.find(s=>s.e.bad&&(s.try||0)<12&&!(s.at>now));if(s){s.try=(s.try||0)+1;s.at=now+s.try*400;s.e.bad=0;const m=beltModel(s.e);if(!s.e.bad){m.position.copy(s.model.position);s.g.remove(s.model);s.g.add(m);s.model=m;s.panel=slotSway(s.e,m);}}}
  /* sliding: rolling in, inertia after a fling, springing back at the ends */
  const[lo,hi]=offRange();
  if(B.enter){B.enter.t+=dt;const k=Math.min(1,B.enter.t/.65),e=1-Math.pow(1-k,3);B.off=B.enter.from+(lo-B.enter.from)*e;if(k>=1)B.enter=null;}
  else if(!B.drag){B.off+=B.vel*dt;B.vel*=Math.exp(-dt*3.5);if(B.off<lo){B.off+=(lo-B.off)*Math.min(1,dt*9);B.vel=0;}if(B.off>hi){B.off+=(hi-B.off)*Math.min(1,dt*9);B.vel=0;}}
  G.bt.offset.x=B.off/.32;G.rollers.forEach(r=>{r.rotation.y=-B.off/.055;});
  {const L=B.off>lo+.15,R=B.off<hi-.15;if(L!==B.aL){B.aL=L;$('beltL').hidden=!L;}if(R!==B.aR){B.aR=R;$('beltR').hidden=!R;}}
  for(const s of B.slots){s.g.position.x=slotX(s.i)-B.off;const hov=B.hover===s,on=!!s.e.on;s.lift+=((hov?.08:0)-s.lift)*Math.min(1,dt*10);
    s.spin+=dt*(hov?1.6:.45);s.model.rotation.y=s.panel?.32*Math.sin(s.spin*.9):s.spin;s.model.position.y=.27+s.lift;s.ring.material.color.setHex(on?RING.on:hov?RING.hover:RING.off);
    const sc=on?1+.03*Math.sin(t*5):1;s.ring.scale.setScalar(sc);
    s.model.traverse(o=>{if(o.userData.anim)try{o.userData.anim(t);}catch(e){}});
    const p=new V3(0,.02,.7).project(G.cam),px=(new V3(s.g.position.x,.02,0).project(G.cam).x+1)/2*G.w/* right under its plate */,py=(1-p.y)/2*G.h,vis=px>-80&&px<G.w+80;
    s.lab.style.display=vis?'':'none';if(vis){s.lab.style.left=px.toFixed(1)+'px';s.lab.style.top=py.toFixed(1)+'px';s.lab.style.opacity=Math.max(0,Math.min(1,(Math.min(px,G.w-px)-.03*G.w)/(.06*G.w))).toFixed(2);}}
  for(let i=B.leaving.length-1;i>=0;i--){const s=B.leaving[i];s.leave+=dt;const k=s.leave/.32;s.g.position.y-=dt*2.5*k;s.g.position.z-=dt*2;s.g.rotation.x-=dt*2.2;s.g.scale.setScalar(Math.max(.001,1-k));
    if(k>=1){G.sc.remove(s.g);s.lab.remove();s.ring.material.dispose();B.leaving.splice(i,1);}}
  G.r.render(G.sc,G.cam);}
function beltHit(ev){const G=BELT.G,rc=G.cv.getBoundingClientRect();G.ptr.set((ev.clientX-rc.left)/rc.width*2-1,-(ev.clientY-rc.top)/rc.height*2+1);G.ray.setFromCamera(G.ptr,G.cam);
  const h=G.ray.intersectObjects(BELT.slots.map(s=>s.pick),false)[0];if(h)return h.object.userData.slot;/* its name under the belt is as good as the thing itself */for(const s of BELT.slots){const r=s.lab.getBoundingClientRect();if(r.width&&ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top&&ev.clientY<=r.bottom)return s;}return null;}
/* a card chosen: if other things roll in for it, that's heard already */{const p0=beltPick;beltPick=function(){const k=BELT.key,r=p0.apply(this,arguments);if(BELT.key===k)cue('tap');return r;};}
function beltPick(s){const e=s.e;
  if(e.jump){setTool('look');BELT.cat='house';BELT.room=e.jump;BELT.sub=null;BELT.home='structure';BELT.view='cat';renderTray();return;}
  if(e.room){BELT.room=e.act.split(':')[1];BELT.sub=null;beltRender();return;}if(e.dset){BELT.sub=e.dset;beltRender();return;}if(e.fset){BELT.fs=e.fset;beltRender();return;}
  if(e.toolId){const was=tool===e.toolId;BELT.cat='structure';doAct(e.act);BELT.view=(!was&&STYLE_TOOLS.has(e.toolId))||(e.toolId==='fence'&&beltFence())?'tool':'cat';renderTray();return;}
  /* another look of the same thing from the storage: that one instead */if(e.take&&!e.on&&(tool==='item'&&itemType===e.take.t||tool==='window'&&windowType===e.take.t))setTool('look');STY.take=e.take||null;doAct(e.act);renderTray();}
function beltSetup(){BELT={cat:'structure',room:null,view:'cat',slots:[],leaving:[],off:0,vel:0,key:'',G:null,hover:null,drag:null,enter:null,path:''};
  BELT.G=beltInit();
  $('bcats').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b)return;BELT.cat=b.dataset.cat;BELT.room=null;BELT.home=null;BELT.view='cat';
    if(tool==='item'||tool==='door'||tool==='window'||STYLE_TOOLS.has(tool))setTool('look');renderTray();canvas.focus();});
  $('beltBack').onclick=()=>{if(BELT.view==='tool'&&tool==='floor'&&BELT.fs)BELT.fs=null;else if(BELT.view==='tool'){if(tool==='door'&&beltFence())setTool('look');BELT.view='cat';}else if(BELT.sub)BELT.sub=null;else{BELT.room=null;if(BELT.home){BELT.cat=BELT.home;BELT.home=null;if(tool==='door'||tool==='window'||tool==='item')setTool('look');}}renderTray();canvas.focus();};
  $('beltOpts').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){doAct(b.dataset.act);renderTray();}});
  for(const[id,d]of[['beltL',-1],['beltR',1]])$(id).onclick=()=>{BELT.enter=null;BELT.vel=d*BELT.G.halfW*1.5*3.5;};
  $('beltLabels').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){doAct(b.dataset.act);renderTray();}});
  const cv=$('beltCv');if(!BELT.G){cv.hidden=true;return;}
  cv.addEventListener('pointerdown',e=>{if(e.button!==0)return;cv.setPointerCapture(e.pointerId);BELT.drag={x:e.clientX,x0:e.clientX,t:performance.now(),moved:false};BELT.vel=0;BELT.enter=null;});
  cv.addEventListener('pointermove',e=>{const D=BELT.drag,G=BELT.G;
    if(D){const dx=e.clientX-D.x,now=performance.now(),wpp=2*G.halfW/Math.max(1,G.w);D.x=e.clientX;if(Math.abs(e.clientX-D.x0)>5){D.moved=true;cv.classList.add('drag');}
      BELT.off-=dx*wpp;const v=-dx*wpp/Math.max(.016,(now-D.t)/1000);BELT.vel=Math.max(-25,Math.min(25,BELT.vel*.5+v*.5));D.t=now;return;}
    const s=beltHit(e);if(s!==BELT.hover){BELT.hover=s;cv.style.cursor=s?'pointer':'grab';}});
  cv.addEventListener('pointerup',e=>{const D=BELT.drag;BELT.drag=null;if(D&&performance.now()-D.t>120)BELT.vel=0;cv.classList.remove('drag');if(D&&!D.moved){const s=beltHit(e);if(s)beltPick(s);}});
  cv.addEventListener('pointerleave',()=>{BELT.hover=null;});
  cv.addEventListener('wheel',e=>{e.preventDefault();const G=BELT.G,wpp=2*G.halfW/Math.max(1,G.w);BELT.enter=null;BELT.off+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*wpp*.9;},{passive:false});
  renderTray();requestAnimationFrame(beltLoop);}
beltSetup();

/* ---------- on Provisional Home, entering building mode brings the alien helper in from the side.
   His bubble says, in emoji only: don't build here 🧱🔨❌ · this world will blow up 🌍💥 · leave by rocket 🚀⬆️ ---------- */
var AW=null;
const AW_LINES=['🧱🔨❌','🌍💥','🚀⬆️'],AW_STEP=2.3;
function alienWarn(){/* not in Creative (the user's rule) */try{if(here()!=='home'||intro||CREATIVE)return;}catch(e){return;}
  if(!AW){let r;try{r=new THREE.WebGLRenderer({canvas:$('alienWarnCv'),antialias:true,alpha:true});}catch(e){return;}
    r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(200,230,false);r.setClearColor(0,0);r.toneMapping=THREE.ACESFilmicToneMapping;
    const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xeaf2ff,0x3a3050,1.6));const dl=new THREE.DirectionalLight(0xffffff,2.2);dl.position.set(2,3,4);sc.add(dl);
    const m=alienModel(),g=new THREE.Group();g.add(m);const b=new THREE.Box3().setFromObject(m),sz=b.getSize(new V3()),c=b.getCenter(new V3());m.position.sub(c);sc.add(g);
    const cm=new THREE.PerspectiveCamera(30,200/230,.1,50);cm.position.set(0,sz.y*.15,sz.y*2.6);cm.lookAt(0,0,0);AW={r,sc,g,cm,t:0,run:false};}
  AW.t=0;AW.shown=-1;$('alienWarnB').classList.remove('on');$('alienWarn').classList.add('on');aliSay('Warn');
  if(!AW.run){AW.run=true;AW.last=performance.now();requestAnimationFrame(alienWarnStep);}}
function alienWarnStep(){if(!AW)return;const now=performance.now(),dt=Math.min(.5,(now-AW.last)/1000);AW.last=now;AW.t+=dt;const t=AW.t,el=$('alienWarn'),B=$('alienWarnB');
  if(fp||!el.classList.contains('on')){el.classList.remove('on');AW.run=false;return;}
  /* bob and wave while he talks, a little hop with each new bubble */
  const k=Math.floor((t-.6)/AW_STEP),ph=(t-.6)-k*AW_STEP,hop=k>=0&&ph<.3?Math.sin(ph/.3*Math.PI)*.12:0;
  AW.g.position.y=.04*Math.sin(t*3)+hop;AW.g.rotation.y=-.5+.25*Math.sin(t*1.7);AW.g.rotation.z=.08*Math.sin(t*5);
  if(k>=0&&k<AW_LINES.length&&k!==AW.shown){AW.shown=k;B.classList.remove('on');B.textContent=AW_LINES[k];void B.offsetWidth;B.classList.add('on');try{if(typeof aliSay==='function')aliSay('Ask');else busIn('npc',()=>cue('alien'));}catch(e){}}
  if(k>=0&&ph>AW_STEP-.35&&k<AW_LINES.length-1)B.classList.remove('on');
  if(t>.6+AW_STEP*AW_LINES.length+.8){B.classList.remove('on');el.classList.remove('on');AW.run=false;}
  AW.r.render(AW.sc,AW.cm);if(AW.run)requestAnimationFrame(alienWarnStep);}
