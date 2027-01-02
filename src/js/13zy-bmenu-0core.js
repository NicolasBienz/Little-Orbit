/* ---------- three build menus, one choice (13zy-bmenu) ----------
   SET.bmenu (Settings, Gameplay; and the button in each menu): 'house' = the drawn house, garden and town you click on (13zy-bmenu-1house, and its picture in -1scenes) · 'desk' = the workbench (13zy-bmenu-2desk) · 'belt' = the conveyor belt (12d), untouched.
   (the user's rule: none of the three is ever removed.)
   All three show the same things: rooms and entries come from beltRooms/entryOf/beltList (12d), what a click does from beltPick and doAct. BELT stays the one state (cat, room, sub, fs, view), so whatever sets it still works;
   beltRender only builds the 3D belt when the belt is chosen, else it calls BMN.V[kind].paint(). A new thing put into BROOMS shows up in all three by itself; give it a place in the picture if it has a room of its own.
   BMN.at = what the cards show: {k:'room',cat,room} · {k:'tool',tool} · {k:'cat',cat} · {k:'store'} · {k:'find',q} · {k:'last'}. BMN.go(at) changes it, BMN.view() → {title, chips, cards}.
   Cards' pictures (BMN.pic): the belt's own model of the thing, photographed with the belt's renderer into a small canvas, kept (PIC_MAX); taken again a little later while its parts are still loading. The card under the mouse turns. */
var BMN={V:{},at:{k:'room',cat:'house',room:'living'},last:[],kinds:[['house','House'],['desk','Workbench'],['belt','Conveyor belt']]};
{
const PIC_W=176,PIC_H=144,PIC_MAX=220,TOOLN=Object.fromEntries(BCORE.map(([i,n])=>[i,n]));
BMN.kind=()=>BMN.kinds.some(q=>q[0]===SET.bmenu)?SET.bmenu:'house';
BMN.set=k=>{SET.bmenu=k;saveSet();BELT.key='';if(tool!=='look'&&tool!=='pick')setTool('look');renderTray();const s=$('sBmenu');if(s)s.value=k;};
/* ---- every entry there is, for a category, a room, a search ---- */
const rooms=cat=>{try{return beltRooms(cat);}catch(e){return[];}};
BMN.rooms=rooms;BMN.roomOf=id=>{for(const cat in BROOMS)for(const r of rooms(cat))if(r.list.some(e=>e.x.id===id))return{cat,room:r.id};return null;};
/* is there anything of it he may build now */BMN.open=to=>{const[k,a,b]=to.split(':');if(k==='i'){const x=ITEM_BY[a];return!!x&&avail(x);}if(k==='r')return rooms(a).some(r=>r.id===b);if(k==='c')return rooms(a).length>0;return true;};
BMN.why=to=>{const[k,a]=to.split(':'),x=k==='i'?ITEM_BY[a]:null;if(k==='c'||k==='r')return BEMPTY[a]||'Nothing here yet';if(x&&x.skill&&SKILL_BY[x.skill])return`${x.name} · Skill: ${SKILL_BY[x.skill].name} (K)`;if(x&&x.from)return`${x.name} · comes with your first landing on ${WNAME(x.from)}`;return x?`${x.name} · not here yet`:'';};
const WNAME=w=>{try{return worldName(w);}catch(e){return w;}};
const withBelt=(s,f)=>{const B=BELT,o={cat:B.cat,room:B.room,sub:B.sub,view:B.view,fs:B.fs,path:B.path};Object.assign(B,s);try{return f(B);}finally{Object.assign(B,o);}};
const holds={wall:()=>tool==='wall'&&!isFence({style:wallStyle}),fence:()=>beltFence()};BMN.holds=t=>holds[t]?holds[t]():tool===t;
const live=t=>BMN.holds(t);
/* a list of sections (doors, floors): the sections become chips, the cards are those of the open one */
const kept={};
function toolCards(t){if(!live(t)){const L=kept[t]||{chips:[],cards:[]};return{chips:[],cards:L.cards.map(e=>({...e,on:false}))};}
  let chips=[],cards;const B=BELT;
  if(t==='floor'){const S=withBelt({view:'tool',fs:null},beltList),cur=S.find(s=>s.act==='fset:'+B.fs)||S.find(s=>s.on)||S[0];if(cur)B.fs=cur.fset;chips=S.map(s=>({act:s.act,name:s.name,on:s===cur}));cards=withBelt({view:'tool'},beltList);}
  else cards=withBelt({view:'tool'},beltList);
  kept[t]={chips,cards};return{chips,cards};}
const every=()=>{const L=[],seen=new Set();for(const[cat]of BCATS)for(const r of rooms(cat))for(const e of r.list){const k=e.kind+e.x.id;if(!seen.has(k)){seen.add(k);L.push({e,r:r.name,c:BCATS.find(q=>q[0]===cat)?.[1]||''});}}return L;};
const styles=()=>[...WALLS.filter(x=>avail(x)&&wlNow(x.id)===x.id).map(x=>({key:'wall:'+x.id,act:'wall:'+x.id,name:x.name,price:x.id==='log'&&!CREATIVE?`₵${LOG_CR} each`:'Free',icon:isFence({style:x.id})?undefined:iconUrl(x.icon),css:x.icon,...(isFence({style:x.id})?{model:()=>fenceModel(x.id)}:{}),on:tool==='wall'&&wallStyle===x.id,w:isFence({style:x.id})?'fence':'wall'})),
  ...FLOORS.filter(avail).map(x=>({key:'floor:'+x.id,act:'floor:'+x.id,name:x.name,price:floorTxt(x),icon:x.icon,on:tool==='floor'&&floorStyle===x.id,w:'floor'})),
  ...ROOFS.map(s=>({key:'rf:'+s.id+ROOF.mat,act:'rf:'+s.id,name:s.name,price:'Free',model:()=>roofModel({shape:s.id,rw:s.ring===2?3:2,rd:3,mat:ROOF.mat,color:ROOF.color??undefined}),on:tool==='roof'&&ROOF.shape===s.id,w:'roof'}))];
/* a tool's picture: what it lays now (wall, floor, roof, fence), else its drawing */
const toolLook=id=>{const S={wall:'wall',floor:'floor',roof:'rf',fence:'wall'}[id];if(!S)return BMN.IC&&BMN.IC[id]?{svg:BMN.IC[id]}:{};const L=styles().filter(e=>e.w===(S==='rf'?'roof':id)),want=S+':'+(id==='floor'?floorStyle:id==='roof'?ROOF.shape:wallStyle),e=L.find(q=>q.act===want)||L[0];return e?{icon:e.icon,css:e.css,model:e.model,look:e.key}:{};};
const toolEntry=id=>({key:'tool:'+id,act:'tool:'+id,toolId:id,name:TOOLN[id],price:'',glyph:BGLYPH[id]||'▦',icon:id==='lot'?lotIcon[lotSize]:id==='path'?pathIcon():undefined,...toolLook(id),on:BMN.holds(id)});
/* a quest's way to a thing ('House → Farm', the belt's words) in the words of the menu that is chosen */
const ROAD={house:{'Structure → Lot':'House → Lot','House → Farm':'Garden → Farm','Factory → Belts':'Town → Factory → Belts','Factory → ':'Town → Factory → '},desk:{'House → Farm':'Garden → Farm','House → Kitchen':'Kitchen','House → Lights':'Living room → Lights','Factory → Belts':'Works → Factory','Factory → ':'Works → '}};
BMN.road=t=>{const M=ROAD[BMN.kind()];if(!M||!t)return t;for(const k in M)if(t.includes(k))return t.replace(k,M[k]);return t;};
BMN.toolEntry=toolEntry;BMN.style=a=>styles().find(e=>e.act===a)||null;
/* ---- the search: a whole word in the name first, then its group (Cars, Kitchen), beginnings of words, styles; the end of a word (flower in Sunflowers) last. ALSO = words people type that our names don't have: 'our words<theirs' ---- */
const ALSO={};for(const l of ('tennis<ping pong pingpong bat paddle game;pool<billiards snooker billiard eight ball cue game;dartboard<darts dart game pub;darts<dart board dartboard game pub;sofa<couch settee loveseat divan;chair<seat stool armchair;bench<seat;table<desk;television<tv telly;computer<pc laptop monitor;washstand<sink basin washbasin tap faucet;toilet<loo wc potty restroom lavatory;bathtub<bath tub;oven<stove cooker range;worktop<counter countertop;fridge<refrigerator freezer icebox;wardrobe<closet armoire;cupboard<closet shelf;'
 +'drawers<dresser;chest<box trunk;crate<box;rack<shelf bookshelf bookcase;carpet<rug mat;painting<picture art poster frame;photo<picture;lamp<bulb;light<lamp bulb;lantern<lamp;stairs<staircase steps;ladder<steps;elevator<lift;pond<pool;hedge<bush shrub;roses<bush;chicken<hen rooster chick egg;cow<milk cattle;bull<cattle;beehive<bee honey;petting<goat sheep lamb;sea<seal;escarabajo<beetle vehicle auto;'
 +'rocket<spaceship;power<electricity energy;jukebox<music;piano<music instrument;guitar<music instrument;drums<music instrument;radio<music;record<music;weapon<sword armory armoury;telephone<phone;fireplace<fire;campfire<fire bonfire;grill<bbq barbecue;griddle<bbq barbecue;espresso<coffee;vacuum<hoover roomba cleaner;laundry<washing washer;weights<gym dumbbell;treadmill<gym running;punch<gym boxing;'
 +'hot<jacuzzi whirlpool spa;sauna<spa;trolley<cart;dummy<mannequin;teleporter<portal;door<gate entrance;statue<sculpture monument figure;workbench<crafting;aid<medicine medkit health bandage;chimney<smoke;fountain<water;fence<railing;strip<led neon rgb lightstrip;camera<cctv surveillance spy security;alarm<fire detector safety;speaker<sound music stereo subwoofer hifi audio;press<gym barbell weights workout fitness;pull<gym chinup calisthenics workout fitness;shape<led neon rgb;stool<barstool seat chair;rug<carpet mat runner;towel<bathroom dry bath;rubbish<bin trash garbage waste can litter;coffee<espresso cappuccino machine maker moka;extractor<hood fan kitchen steam vent;bath mat<rug carpet;bookshelf<bookcase library books read;hoop<basket ring;basketball<ball sport sports;court<sport sports').split(';')){const[to,from]=l.split('<');for(const f of from.split(' '))(ALSO[f]=ALSO[f]||[]).push(to);}
const one1=a=>a.length>4&&a.endsWith('ies')?a.slice(0,-3)+'y':a.length>3&&a.endsWith('s')&&!a.endsWith('ss')?a.slice(0,-1):a,wrds=t=>String(t||'').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
/* the thing itself is the last word of a name, or the one before 'of', 'with', 'for'...: a Buffet table is a table, a Table lamp isn't, a Chest of drawers is a chest */const headOf=N=>{const i=N.findIndex((w,k)=>k&&/^(of|with|for|in|on|that|to|and|\d+)$/.test(w));return(i>0?i:N.length)-1;};
function hit1(a,N,G,S){const b=one1(a),is=w=>one1(w)===b,h=headOf(N);let s=0;N.forEach((w,i)=>{s=Math.max(s,is(w)?(i===h?(i?3.8:4):3):w.startsWith(a)?(i?2:2.4):0);});const g=G.some(is);if(s<2.6&&g)s=2.6;else if(g)s+=.3;if(!s&&S.some(is))s=.6;if(!s&&a.length>3&&(S.some(w=>w.startsWith(a))||G.some(w=>w.startsWith(a))))s=.4;if(!s&&b.length>2&&N.some(w=>w!=='woven'&&one1(w).endsWith(b)))s=.5;return s;}
function find(q){let w=wrds(q);const few=w.filter(a=>!/^(a|an|the|of|with|for|and|in|to|my)$/.test(a));if(few.length)w=few;if(!w.length)return[];const out=[],
  also=w.map(a=>[...new Set(Object.keys(ALSO).filter(k=>k===a||k===one1(a)||a.length>3&&k.startsWith(a)).flatMap(k=>ALSO[k]))]),
  hit=(n,g,st)=>{const N=wrds(n),G=wrds(g),S=wrds(st);let s=0;for(let i=0;i<w.length;i++){let m=hit1(w[i],N,G,S);for(const k of also[i])m=Math.max(m,.85*hit1(k,N,G,S));if(!m)return 0;s+=m;}return s;};
  for(const[id]of BCORE)if(id[0]!=='~'){const s=hit(TOOLN[id],'structure','');if(s)out.push([s+1,toolEntry(id)]);}
  for(const o of every()){const sty=o.e.x.sty?o.e.x.sty.styles.map(y=>y.name||'').join(' '):'',s=hit(o.e.x.name||'',o.r+' '+o.c,sty);if(s)out.push([s,entryOf(o.e)]);}
  for(const e of styles()){const s=hit(e.name,e.w,'');if(s)out.push([s-.2,e]);}
  return out.sort((a,b)=>b[0]-a[0]).slice(0,80).map(q=>q[1]);}
/* ---- what the cards show now ---- */
BMN.view=()=>{const A=BMN.at,B=BELT;let title='',chips=[],cards=[],opts='';
  if(A.k==='find'){cards=find(A.q);title='Search';}
  else if(A.k==='last'){title='Last used';const L=new Map([...every().map(o=>entryOf(o.e)),...styles(),...BCORE.filter(c=>c[0][0]!=='~').map(c=>toolEntry(c[0]))].map(e=>[e.act,e]));cards=BMN.last.map(a=>L.get(a)).filter(Boolean);}
  else if(A.k==='store'){title='Storage';cards=withBelt({cat:'storage',view:'cat',room:null},beltList);}
  else if(A.k==='tool'){const t=toolCards(A.tool);({chips,cards}=t);title=TOOLN[A.tool];if(live(A.tool))opts=$('beltOpts').innerHTML;}
  else if(A.k==='cat'){const R=rooms(A.cat);title=(BCATS.find(c=>c[0]===A.cat)||[])[1]||'';const r=R.find(q=>q.id===A.room);chips=R.length>1?[{go:{k:'cat',cat:A.cat},name:'All',on:!r},...R.map(q=>({go:{k:'cat',cat:A.cat,room:q.id},name:q.name,on:q===r}))]:[];cards=(r?[r]:R).flatMap(q=>withBelt({cat:A.cat,view:'cat',room:q.id,sub:null},beltList));}
  else{const V=BMN.roomView(A.cat,A.room,A.sub);({title,chips,cards}=V);}
  const em=cards.length?'':A.k==='store'?'Storage is empty':A.k==='find'?(A.q?'Nothing found':'Type a name'):A.k==='last'?'Nothing used yet':BEMPTY[A.cat]||'';
  return{title,chips,cards,opts,em};};
BMN.roomView=(cat,room,sub)=>{const A={k:'room',cat,room,sub};let title='',chips=[],cards=[];{const R=rooms(A.cat),r=R.find(q=>q.id===A.room)||R[0];if(r){title=r.name;
    if(r.id==='doors'){const S=withBelt({cat:A.cat,view:'cat',room:'doors',sub:null},beltList),held=tool==='door'&&DOOR_BY[doorType]?.set,cur=S.find(s=>s.dset===(A.sub||held))||S[0];chips=S.map(s=>({go:{...A,sub:s.dset},name:s.name,on:s===cur}));cards=withBelt({cat:A.cat,view:'cat',room:'doors',sub:cur.dset},beltList);}
    else cards=withBelt({cat:A.cat,view:'cat',room:r.id,sub:null},beltList);}}
  return{title,chips,cards};};
BMN.go=(at,quiet)=>{BMN.at=at;if(at.k==='room'||at.k==='cat'){BELT.cat=at.cat;BELT.room=at.room||null;BELT.sub=at.sub||null;BELT.view='cat';BELT.home=null;}else if(at.k==='store'){BELT.cat='storage';BELT.room=null;BELT.view='cat';}
  if(!quiet)cue('tab');BMN.top=1;renderTray();};
/* a click on something that stands for a thing, a room, a category or a tool: 'i:bed' 'r:house:kitchen' 'c:factory' 't:wall' */
BMN.to=to=>{const[k,a,b]=to.split(':');if(!BMN.open(to)){toast(BMN.why(to));return;}
  if(k==='i'){const r=BMN.roomOf(a);if(r)BMN.go({k:'room',...r},1);const e=(r?rooms(r.cat).find(q=>q.id===r.room).list:[]).find(q=>q.x.id===a);if(e)BMN.pick(entryOf(e));}
  else if(k==='r'){if(tool!=='look'&&tool!=='pick')setTool('look');BMN.go({k:'room',cat:a,room:b});}else if(k==='c'){if(tool!=='look'&&tool!=='pick')setTool('look');BMN.go({k:'cat',cat:a});}else if(k==='t')BMN.tool(a);};
BMN.tool=t=>{const L=STYLE_TOOLS.has(t)||t==='fence';if(BMN.holds(t)){setTool('look');return;}BELT.cat='structure';BELT.room=null;doAct('tool:'+t);BELT.view=L?'tool':'cat';if(L)BMN.at={k:'tool',tool:t};BMN.top=1;note('tool:'+t);renderTray();};
const note=a=>{if(!a||/^(sell|st|snap|rfm|lot|lv|skyst|wset|fset|dset)/.test(a))return;BMN.last=[a,...BMN.last.filter(q=>q!==a)].slice(0,24);};
BMN.pick=e=>{if(e.to){BMN.to(e.to);return;}if(e.toolId){BMN.tool(e.toolId);return;}
  /* another wall or floor out of a search or the last used: its tool first */const w=/^(wall|floor|rf|lv|lot|skyst):(.+)/.exec(e.act||''),t=w&&(w[1]==='wall'?(isFence({style:w[2]})?'fence':'wall'):{floor:'floor',rf:'roof',lv:'level',lot:'lot',skyst:'skybridge'}[w[1]]);
  if(t){if(e.on&&BMN.holds(t)){setTool('look');return;}if(!BMN.holds(t)){if(t==='wall')BELT.lastW=w[2];if(t==='fence')BELT.lastF=w[2];doAct('tool:'+t);BELT.view='tool';}if(t==='floor')BELT.fs=FLOORS.find(x=>x.id===w[2])?.set||null;if(t==='wall')BELT.fs='w:'+wallSetOf(WALL_BY[w[2]]);BELT.cat='structure';}
  const f=BELT.fs;note(e.act);beltPick({e});if(t){BELT.fs=f;BELT.view='tool';renderTray();}};
/* ---- pictures of things ---- */
const PIC=new Map();let sc=null,cam,hovC=null;
function studio(){if(sc)return sc;const G=BELT.G;sc=new THREE.Scene();sc.environment=G.sc.environment;sc.add(new THREE.HemisphereLight(0xf2ecff,0x4a3c60,1.25));const k=new THREE.DirectionalLight(0xfff4e0,2.5);k.position.set(2.2,4,5);sc.add(k);const r=new THREE.DirectionalLight(0x9fdcff,.9);r.position.set(-3,2.5,-4);sc.add(r);
  cam=new THREE.PerspectiveCamera(24,PIC_W/PIC_H,.1,40);cam.position.set(0,1.02,2.72);cam.lookAt(0,.49,0);return sc;}
function shoot(P,ry){const G=BELT.G;if(G.w!==-1){G.r.setPixelRatio(1);G.r.setSize(PIC_W*1.5,PIC_H*1.5,false);G.w=-1;}studio();P.m.rotation.y=ry;sc.add(P.m);P.m.traverse(o=>{if(o.userData.anim)try{o.userData.anim(performance.now()/1000);}catch(e){}});try{G.r.render(sc,cam);}finally{sc.remove(P.m);}
  const x=P.cv.getContext('2d');x.clearRect(0,0,PIC_W,PIC_H);x.drawImage(G.r.domElement,0,0,PIC_W,PIC_H);}
const flat=(P,e)=>{const x=P.cv.getContext('2d'),W=PIC_W,H=PIC_H,s=H-30,px=(W-s)/2,py=13,rr=()=>{x.beginPath();x.roundRect(px,py,s,s,14);};
  const edge=()=>{x.lineWidth=5;x.strokeStyle='#14112b';rr();x.stroke();},hx=(e.css||'').match(/#[0-9a-f]{6}/gi)||[];x.clearRect(0,0,W,H);x.fillStyle='rgba(10,7,22,.45)';x.beginPath();x.roundRect(px+4,py+7,s,s,14);x.fill();x.save();rr();x.clip();x.fillStyle=hx[hx.length-1]||'#3a3560';x.fillRect(0,0,W,H);
  if(e.svg){const im=new Image();im.onload=()=>{x.drawImage(im,px+16,py+16,s-32,s-32);shown(P);};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(e.svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" '));}
  if(e.glyph&&!e.icon&&!e.svg&&!e.css){x.fillStyle='#ffd24a';x.font='bold 74px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e.glyph,W/2,H/2+3);}x.restore();edge();
  if(e.icon){const im=new Image();im.onload=()=>{x.save();rr();x.clip();x.drawImage(im,px,py,s,s);const g=x.createLinearGradient(px,py,px,py+s);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(.4,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(20,10,40,.22)');x.fillStyle=g;x.fillRect(px,py,s,s);x.restore();edge();shown(P);};icDraw(im,e.icon);}};
const shown=P=>{P.draw&&P.draw();if(P.also)for(const f of P.also)f();};
const picKey=e=>e.key+'|'+(e.look||'');
BMN.pic=e=>{const k=picKey(e);let P=PIC.get(k);if(P){PIC.delete(k);PIC.set(k,P);return P;}const cv=document.createElement('canvas');cv.width=PIC_W;cv.height=PIC_H;P={cv,e,n:0,at:0,m:null,k};PIC.set(k,P);if(!e.model){P.n=9;P.flat=2;flat(P,e);}
  if(PIC.size>PIC_MAX)for(const[q,o]of PIC){if(PIC.size<=PIC_MAX)break;if(!o.used&&!o.also)PIC.delete(q);}return P;};
const FRONT=-.42;
function work(P,now){if(P.flat===1){P.flat=2;flat(P,P.e);shown(P);return;}if(!BELT.G){P.n=9;return;}
  if(!P.m){P.e.bad=0;P.m=beltModel(P.e);if(P.e.bad){P.m=null;P.try=(P.try||0)+1;P.at=now+350*P.try;if(P.try>14)P.n=9;return;}P.sway=slotSway(P.e,P.m);}
  shoot(P,P.sway?.24:FRONT);P.n++;P.at=now+[0,500,1500,4000][P.n];if(P.n>=4){P.n=9;P.old=P.m;}shown(P);}
/* its parts came after the first picture: it is measured anew */const again=P=>{if(P.n&&P.n<9&&!P.sway){P.e.bad=0;const m=beltModel(P.e);if(!P.e.bad)P.m=m;}};
BMN.work=(P,now)=>{again(P);work(P,now);};BMN.over=()=>hovC&&hovC.b.isConnected&&hovC.b.matches(':hover')?hovC:null;/* one that turns, into a canvas of its own size */BMN.turn=(P,x,ry)=>{const G=BELT.G;if(!G)return;shoot(P,ry);const c=x.canvas;x.clearRect(0,0,c.width,c.height);x.drawImage(G.r.domElement,0,0,c.width,c.height);P.dirty=1;};
/* ---- cards ---- */
BMN.price=e=>{const x=e.kind==='item'&&e.x||ITEM_BY[(/^item:(.+)/.exec(e.act||'')||[])[1]];return e.price;};
/* L = entries into el; keeps the cards that are there already */
BMN.cards=(el,L,o={})=>{const key=L.map(e=>(e.head?'#':'')+picKey(e)).join(',')+'|'+(o.big||'');if(el._k!==key){el._k=key;for(const c of el._c||[]){c.P.used=0;c.P.draw=null;}el.textContent='';el._c=L.map((e,i)=>{const b=document.createElement('div'),P=BMN.pic(e);b.className='bmC';b.innerHTML=`<button class="bmB" type="button"><canvas width="${PIC_W}" height="${PIC_H}"></canvas><b>${esc(e.name)}</b><i></i></button>`;const cv=b.querySelector('canvas'),x=cv.getContext('2d'),c={b,P,cv,x,e,i};P.used=1;P.e.model=P.e.model||e.model;
      c.draw=()=>{x.clearRect(0,0,PIC_W,PIC_H);x.drawImage(P.cv,0,0);};P.draw=c.draw;if(P.n||P.flat===2)c.draw();b._c=c;/* a line over a group of cards (-3kin) */if(e.head){c.h=document.createElement('h4');c.h.className='bmK';el.appendChild(c.h);}el.appendChild(b);return c;});if(BMN.top){el.scrollTop=0;el.scrollLeft=0;BMN.top=0;}}
  else for(const c of el._c)if(c.P.draw!==c.draw){/* another of the three menus showed the same pictures in between */c.P.draw=c.draw;c.P.used=1;if(c.P.n||c.P.flat===2)c.draw();}
  el._c.forEach((c,i)=>{const e=c.e=L[i],B=c.b;B.classList.toggle('on',!!e.on);B.classList.toggle('lock',!!e.lock);if(c.h&&e.head){const t=`<b>${esc(e.head.n)}</b>${e.head.t?`<span>${esc(e.head.t)}</span>`:''}`;if(c.h._t!==t)c.h.innerHTML=c.h._t=t;}const n=B.querySelector('i'),poor=!CREATIVE&&/^(item|door|win):/.test(e.act||'')&&ITEM_PRICE(e)>(state.credits||0)&&!stored(e.act.split(':')[1]);B.classList.toggle('poor',poor&&e.sell==null);if(n.textContent!==(e.price||''))n.textContent=e.price||'';
    const s=(e.sub||'')+'',q=B.querySelector('em');if(s&&!q){const m=document.createElement('em');m.textContent=s;B.firstChild.appendChild(m);}else if(q&&q.textContent!==s)s?q.textContent=s:q.remove();
    const S=e.sell!=null?(e.apart&&!CREATIVE?'Take apart':'Sell ₵'+fmt(e.sellP)):'',z=B.querySelector('.bmS');if(S&&!z){const t=document.createElement('button');t.className='bmS';t.type='button';t.dataset.act='sell:'+e.sell;t.textContent=S;B.appendChild(t);}else if(z&&z.textContent!==S)z.textContent=S;B.firstChild.setAttribute('aria-pressed',!!e.on);});
  el._see=1;};
const ITEM_PRICE=e=>{const[k,id]=e.act.split(':'),x=k==='item'?ITEM_BY[id]:k==='door'?DOOR_BY[id]:WIN_BY[id];return x?x.price||0:0;};
BMN.wire=el=>{el.addEventListener('click',ev=>{const s=ev.target.closest('.bmS');if(s){doAct(s.dataset.act);renderTray();return;}const b=ev.target.closest('.bmC');if(b){BMN.pick(b._c.e);if(document.activeElement&&document.activeElement.tagName!=='INPUT')canvas.focus();}});
  el.addEventListener('pointerover',ev=>{const b=ev.target.closest('.bmC');hovC=b?b._c:null;if(hovC){hovC.r=FRONT;hovC.t=performance.now();}});el.addEventListener('pointerleave',()=>{hovC=null;});BMN.els.push(el);};
BMN.els=[];
/* the pictures, a few milliseconds a frame, those in sight first */
let turn=null;
const loop=()=>{requestAnimationFrame(loop);BMN.tick();};
BMN.tick=()=>{if(!BELT)return;if(BMN.kind()==='belt'||fp||!$('dock').getClientRects().length){const V=BMN.V[BMN.kind()];if(V&&V.off)V.off();return;}const now=performance.now();
  if(turn&&turn!==hovC){const c=turn;turn=null;if(c.P.m&&c.P.n>=9&&c.b.isConnected)shoot(c.P,FRONT),c.draw();}
  if(hovC&&hovC.b.isConnected&&!hovC.P.flat&&hovC.P.m&&!hovC.P.sway&&now-(hovC.t0||0)>30){hovC.r=FRONT+(now-hovC.t)/1000*1.3;hovC.t0=now;shoot(hovC.P,hovC.r);hovC.draw();turn=hovC;}
  const V=BMN.V[BMN.kind()];if(V&&V.tick)V.tick(now);
  for(const el of BMN.els){if(!el._c||!el.getClientRects().length)continue;const y0=el.scrollTop-60,y1=el.scrollTop+el.clientHeight+60,x0=el.scrollLeft-60,x1=el.scrollLeft+el.clientWidth+60;
    for(const c of el._c){const P=c.P;if(P.flat===2||P.n>=9||P.at>now)continue;const b=c.b;if(b.offsetTop+b.offsetHeight<y0||b.offsetTop>y1||b.offsetLeft+b.offsetWidth<x0||b.offsetLeft>x1)continue;again(P);work(P,now);if(performance.now()-now>9)return;}}};
requestAnimationFrame(loop);
/* ---- one bar at a time ---- */
{const b0=beltRender;beltRender=function(){if(!BELT)return;const k=BMN.kind(),d=$('dock');if(d.dataset.bm!==k){d.dataset.bm=k;for(const q in BMN.V)if(q!==k&&BMN.V[q].off)BMN.V[q].off();document.body.dataset.bm=k;if(k==='belt'&&BELT.G){BELT.G.w=0;BELT.G.r.setPixelRatio(Math.min(devicePixelRatio,1.5));}}if(k==='belt'){b0();return;}
   /* the belt itself is not built, its options and its state are */const G=BELT.G;BELT.G=null;try{b0();}finally{BELT.G=G;}BELT.key='';if(BELT.slots.length&&G){for(const s of[...BELT.slots,...BELT.leaving]){G.sc.remove(s.g);s.lab.remove();}BELT.slots=[];BELT.leaving=[];}
   /* something else opened a room or a tool of the menu (a quest, the skill tree, Mecharis): the cards go there too */follow();if(BMN.V[k])BMN.V[k].paint();};}
let was='';function follow(){const B=BELT,A=BMN.at,s=[B.view,B.cat,B.room,B.sub].join();if(s===was)return;was=s;if(A.k==='find'||A.k==='last'||A.k==='kit'||A.k==='build'&&B.view!=='tool')return;if(A.k==='mix'&&B.view!=='tool'&&(B.cat==='structure'||B.room&&BMN.V.desk.in(A,B.cat,B.room)))return;if(B.view==='tool'){const t=beltFence()?'fence':tool;if(TOOLN[t])BMN.at={k:'tool',tool:t};}
  else if(B.cat==='storage'){if(A.k!=='store')BMN.at={k:'store'};}else if(B.cat!=='structure'&&!(A.cat===B.cat&&(A.room||null)===(B.room||null)))BMN.at=B.room?{k:B.cat==='house'?'room':'cat',cat:B.cat,room:B.room,sub:B.sub}:{k:'cat',cat:B.cat};}
/* ---- the choice, in Settings and beside each menu ---- */
{const l=document.createElement('label');l.innerHTML=`Build menu <select id="sBmenu">${BMN.kinds.map(([i,n])=>`<option value="${i}">${n}</option>`).join('')}</select>`;const at=$('sView').closest('label');at.after(l);$('sBmenu').onchange=e=>BMN.set(e.target.value);const s0=showSet;showSet=function(){s0();$('sBmenu').value=BMN.kind();};}
BMN.swap=()=>{const L=BMN.kinds.map(q=>q[0]).filter(k=>k==='belt'||BMN.V[k]);BMN.set(L[(L.indexOf(BMN.kind())+1)%L.length]);toast('Build menu: '+BMN.kinds.find(q=>q[0]===BMN.kind())[1],true);};
}
