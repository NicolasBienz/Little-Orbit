/* ---------- the first minutes of a new player ----------
   · firstSpring(): a new game begins in spring (called by the opening film, 13jb): sticks and small rocks are hard to see in the snow, and the trees should have their leaves the first time you see them.
     The time of day stays: only whole days are added to the time you have slept (profile.skyT), as many as bring Provisional Home nearest to FST.ph. homeSpring() does the same for New Home when you launch to it
   · until you've made both an axe and a pickaxe, wild things say what a right click does with them (after that the tips would only be in the way)
   · a stick or a small rock is thin: a right click that hits nothing picks up the one nearest the crosshair, close by
   · one message in the water, one on the beach; what else has to be said (the skill tree, the Diary, Esc, how to dive) waits until the axe is made, then comes one at a time (FSQ) */
var FST={ph:.165};
function firstSpring(){const D=dayLen(),t0=orbNow(),far=(x,y)=>{const d=Math.abs(x-y);return Math.min(d,1-d);};let b=0,m=9;
 for(let n=0;n<40;n++){const e=far(ssnPh('home',t0+n*D),FST.ph);if(e<m-.02){m=e;b=n;}}profile.skyT=(profile.skyT||0)+b*D;return b;}
/* New Home has a year of its own, and only from the scanner's Launch on (14 createNewHome): it was winter there for one newcomer in four, snow over every stick and rock. Whole days again, so that he lands early in its spring */
function homeSpring(){if(CREATIVE||profile.homeBoom||!orbAll().nhome)return 0;const D=dayLen(),t0=orbNow()+90;let b=0,m=9;for(let n=0;n<48;n++){const p=ssnPh('nhome',t0+n*D),e=p<.02?.3:p<.14?0:p-.1;if(e<m-.01){m=e;b=n;}}profile.skyT=(profile.skyT||0)+b*D;return b;}
var walledAim=()=>false;/* a wall (no fence) nearer than anything else you aim at */
{const small=t=>t==='stick'||t==='pebble',up=new THREE.Vector3(),to=new THREE.Vector3(),eye=new THREE.Vector3();
 /* asked every frame while aiming: which sticks and small rocks lie within 4 m is listed again only when things came or went (ITMV), you moved half a metre, or a second went by */
 const NS={v:-1,st:null,t:0,p:new THREE.Vector3(),L:[]};
 const nearList=()=>{const now=performance.now();if(NS.v===ITMV&&NS.st===state&&now-NS.t<1000&&NS.p.distanceToSquared(eye)<.25)return NS.L;NS.v=ITMV;NS.st=state;NS.t=now;NS.p.copy(eye);NS.L.length=0;
  for(const key in state.items){const rec=state.items[key];if(!small(rec.type)||rec.bp||rec.lot)continue;const o=objs.items.get(key);if(o&&o.position.distanceToSquared(eye)<16)NS.L.push(key);}return NS.L;};
 const nearSmall=()=>{if(!fp||fp.inRocket||fp.sit||LOTCAM.on)return null;let b=null,m=.97;eye.copy(camera.position);camera.getWorldDirection(up);
  for(const key of nearList()){const rec=state.items[key],o=objs.items.get(key);if(!rec||!o||o.position.distanceToSquared(eye)>9)continue;
   const c=to.copy(o.position).sub(eye).normalize().dot(up);if(c<=m)continue;const def=ITEM_BY[rec.type];if(growP(rec,def.grow)<1)continue;m=c;b={rec,def,key};}return b;};
 /* never through a wall: from inside a house a right click picked the leaves of the tree outside (over a fence you can still reach) */
 const walled=walledAim=maxD=>{const h=pickObj([groups.walls,groups.items],maxD);return!!h&&h.userData.kind==='walls'&&!isFence(state.walls[h.userData.key]);};
 const r0=ripeAt;ripeAt=function(maxD){const r=r0(maxD);if(r&&fp&&!LOTCAM.on&&walled(maxD))return null;if(r||!fp||!(maxD<=5)||pickObj([groups.walls,groups.items],maxD))return r;return nearSmall();};
 const T={stick:['Stick','Pick up'],pebble:['Small rock','Pick up'],pine:['Tree','Pick leaves'],boulder:['Boulder',''],get wplant(){return brTip();}},learnt=()=>CREATIVE||(profile.res.axe||0)>0&&(profile.res.pickaxe||0)>0;
 const u0=updateBpTip0;let was='';updateBpTip0=function(el){
  if(!learnt()&&!fp.inRocket&&!fp.sit&&!LOTCAM.on){aimCenter();const r=!bpAt(5)&&ripeAt(4.5),t=r&&T[r.rec.type];
   if(t){const hx=heldItem(),a=r.rec.type==='pine'&&(hx==='axe'||hx==='chainsaw')?'Chop':r.rec.type==='boulder'?(profile.res.pickaxe>0?'Break':''):t[1],h=`<b>${t[0]}</b>`+(a?`<div class="keys"><span>${a==='Chop'||a==='Break'?LMB_ICON:'<kbd class="rc" aria-label="Right click"></kbd>'}${a}</span></div>`:r.rec.type==='boulder'?'<div class="keys"><span>Needs a pickaxe</span></div>':'');
    if(was!==h||!el.querySelector('.keys')||el.innerHTML!==h){el.innerHTML=h;was=h;}el.classList.add('on');return;}}
  return u0(el);};}
/* ---- a new player hears one thing at a time ---- */
var FSQ={k:null,d:0,e:0,wet:0,land:0,t:0,next:14};
{const early=()=>{try{return!CREATIVE&&!profile.newHome&&!profile.homeBoom&&!(profile.res.axe>0)&&here()==='home'&&FSQ.t<600;}catch(e){return false;}},t0=toast;
 toast=function(s,...a){if(typeof s==='string'&&early()){if(s.includes('New in your Diary')){FSQ.d++;return;}if(s.startsWith('Press Esc for the menu')){FSQ.e=1;return;}if(s.includes('press K for the skill tree')){FSQ.k=[s,...a];return;}if(s.startsWith('Swimming ·')){FSQ.wet=1;return;}}return t0(s,...a);};
 FSQ.tick=()=>{try{if(!fp||intro||flight||fp.inRocket||fp.dive||dlg||document.hidden||mousePanel())return;
  if(early()){FSQ.t++;if(fp.swim)FSQ.wet=1;else if(FSQ.wet&&!FSQ.land&&groundH(fp.p)>-.1){FSQ.land=1;t0('Pick up a stick, a small rock and 3 leaves · right click',true,6000);}return;}
  if(!(FSQ.k||FSQ.d||FSQ.e||FSQ.wet)||FSQ.next-->0)return;FSQ.next=22;if(FSQ.wet){FSQ.wet=0;fp.saidSwim=0;}
  if(FSQ.k){const k=FSQ.k;FSQ.k=null;t0(...k);}else if(FSQ.d){t0(FSQ.d===1?'📔 A new page in your Diary · press J':`📔 ${FSQ.d} new pages in your Diary · press J`);FSQ.d=0;}else if(FSQ.e){FSQ.e=0;t0('Press Esc for the menu: controls and settings');}
 }catch(e){}};setInterval(()=>FSQ.tick(),1000);}
/* ---- the crafting menu opens on something you can make ---- it stood on the rope you had just made, and the axe that comes next was far up, out of sight. Until you have axe and pickaxe it also goes on to the next of them by itself, right after the rope */
{const can=c=>c&&c.at!=='sea'&&!craftLocked(c)&&have(c.need),by=id=>RECIPES.find(c=>c.id===id),own=id=>(profile.res[id]||0)>0,
 tool=()=>CREATIVE?null:['axe','pickaxe'].map(by).find(c=>c&&!own(c.id)&&can(c)),
 show=c=>{craftShow(c.id);const b=$('invCraft').querySelector('.cIcon.on');if(b)b.scrollIntoView({block:'nearest'});};
 const o0=openCraft;openCraft=function(){const was=IVP.k,shut=$('inv').hidden;o0.apply(this,arguments);if(!shut||$('inv').hidden||SEAC.on||KCF)return;
  const t=tool(),c=t||(can(by(IVP.k))?null:(L=>L.find(c=>!own(c.id))||L[0])(craftList().filter(can)));if(c&&c.id!==was)show(c);};
 const d0=craftDo;craftDo=function(c){const r=d0.apply(this,arguments);if(c&&c.id==='rope'&&!$('inv').hidden&&document.body.classList.contains('craftonly')){const t=tool();if(t)show(t);}return r;};}
