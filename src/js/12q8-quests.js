/* ---------- quests under the map, the buffs over your character in the inventory, and the crafting search ----------
   Quests (the user's rule: under the map, and they say so when you have skill points to spend). QUESTS, in story order: `on` whether it's open,
   `done` whether it's finished, `t` what to do, `s` how, `n` [have, need] for a count. The first two open ones are shown; the ones for the
   world you're on come first (`at`). A finished one is ticked for a moment before the next slides in. Looked at twice a second */
const _qr=k=>profile.res[k]||0,_qb=id=>!!(profile.beat&&profile.beat[id]);
const _qFarm=()=>!!state&&here()==='nhome'&&Object.entries(state.items).some(([k,r])=>!r.bp&&ITEM_BY[r.type]&&earns(ITEM_BY[r.type])&&!farmTheirs(k));
const _qLot=()=>state&&here()==='nhome'?Object.keys(state.lots).length:0;
/* walls, a door, a roof, a bed: what of the four is still missing on New Home, and how many stand */
const _qHM=()=>{if(!state||here()!=='nhome')return['walls','a door','a roof','a bed'];const I=Object.values(state.items),L=[];if(Object.values(state.walls).filter(w=>!w.bp).length<4)L.push('walls');if(!Object.keys(state.doors||{}).length)L.push('a door');if(!I.some(r=>r.type==='roof'))L.push('a roof');if(!I.some(r=>/^bed/.test(r.type)))L.push('a bed');return L;};
/* a dish of level 1 for the oven that he has everything for */const _qDish=()=>{for(const id in PLATES)if(PLATES[id].skill==='fd1'&&KC_OF[id]==='oven'&&!craftLocked(RECIPES.find(r=>r.id===id)||{id})&&Object.entries(PLATES[id].need).every(([k,n])=>_qr(k)>=n))return PLATES[id].n;return'';};
const _qKit=()=>!!state&&Object.values(state.items).some(r=>!r.bp&&r.type==='stove');/* the oven: no electricity, and most dishes of Food level 1 */
const _qHouse=()=>4-_qHM().length;
/* the quests that are done in build mode are shown there too, without "B to build" */
const Q_BUILD=new Set(['lot','house','farm','cook','dn1','dn2']);
/* the planet of his profession, until he has been there */const _qOwn=()=>{for(const id of psStyles())for(const w in WORLD_SKILL)if(w!=='maze'&&WORLD_SKILL[w]===id&&!been(w))return w;return'';};
var QUESTS=[
  {id:'axe',on:()=>profile.level<1,done:()=>_qr('axe')>0||profile.level>0,t:'Make an axe',s:'1 stick, 1 small rock, 1 rope (3 leaves) · E to craft',n:()=>[Math.min(1,_qr('sticks'))+Math.min(1,_qr('pebbles'))+Math.min(1,_qr('rope')),3]},
  {id:'wood',on:()=>profile.level<1,done:()=>_qr('wood')>=10||profile.level>0,t:'Chop 10 wood',s:'Swing the axe at a tree',n:()=>[_qr('wood'),10]},
  {id:'boat',on:()=>profile.level<1,done:()=>profile.level>0,t:'Bring your rocket ashore',s:'Get inside · Repairs on its screen · 10 wood'},
  {id:'home',on:()=>profile.level>=1&&!profile.newHome,done:()=>!!profile.newHome,t:'Find a new home',s:'In the rocket: the big button on its screen'},
  {id:'fly',at:'home',on:()=>!!profile.newHome&&!homeLeft(),done:()=>homeLeft(),t:'Fly to your new home',s:'In the rocket: the big button, then right click the chair to sit down'},
  /* the planet his profession is about comes first (27 Dec: it stood behind the house, the farm and rocket level 3, half an hour away, and the only unlock could go to another world) */
  {id:'own',at:'nhome',on:()=>!CREATIVE&&!!profile.newHome&&!!_qOwn(),done:()=>!_qOwn(),get t(){const w=_qOwn();return w?(storyOpen(w)?'Fly to ':'Unlock ')+worldName(w):'Fly to your profession\'s planet';},get s(){const w=_qOwn();return w&&!storyOpen(w)?storyLeft()>0?'In the rocket: right click the screen, then Details':'Your next rocket level opens it':'In the rocket: click it on the screen';}},
  /* the first house, on New Home */
  {id:'pick',at:'nhome',on:()=>!!profile.newHome&&profile.level<3,done:()=>_qr('pickaxe')>0||_qr('stone')>0||_qLot()>0,t:'Make a pickaxe',s:'1 stick, 2 small rocks, 1 rope · E to craft',n:()=>[Math.min(1,_qr('sticks'))+Math.min(2,_qr('pebbles'))+Math.min(1,_qr('rope')),4]},
  {id:'eat',at:'nhome',on:()=>!!profile.newHome&&!profile.qAte&&_qr('food')>0&&(profile.needs?.food??100)<60,done:()=>!!profile.qAte||(profile.needs?.food??100)>=60,t:'Eat something',s:'I for your bag · right click the food',end:()=>{profile.qAte=1;}},
  {id:'sk',at:'nhome',on:()=>!CREATIVE&&!!profile.newHome&&!profile.qSk&&skillPoints()>0,done:()=>!!profile.qSk||Object.keys(profile.skills||{}).length>0,t:'Spend a skill point',s:'K for the skill tree · click one with a blinking ring',end:()=>{profile.qSk=1;}},
  {id:'lot',at:'nhome',on:()=>!!profile.newHome&&(_qr('pickaxe')>0||_qLot()>0),done:()=>_qLot()>0||!!profile.qHouse,t:'Lay out a lot for your house',s:'Break boulders: 10 stone a square · B to build, Structure → Lot',n:()=>[_qr('stone'),90]},
  {id:'house',at:'nhome',on:()=>!!profile.newHome&&_qLot()>0,done:()=>!!profile.qHouse||_qHouse()>=4,t:'Build your first house',get s(){return'B to build · still needs '+_qHM().join(', ');},n:()=>[_qHouse(),4],end:()=>{profile.qHouse=1;}},
  {id:'farm',at:'nhome',on:()=>!!profile.newHome&&(!!profile.qHouse||_qr('stone')>0)&&profile.level<3,done:()=>_qFarm()||_qr('food')>5,t:'Start a farm',s:'B to build, House → Farm · it brings food and ₵ by itself'},
  /* a first dish: the skill, a place to cook, the dish itself; profile.qCook: he has cooked (12v8c) */
  {id:'cook',at:'nhome',on:()=>!CREATIVE&&!!profile.newHome&&!!profile.qHouse&&_qFarm()&&profile.level<6,done:()=>!!profile.qCook,t:'Cook a meal',get s(){return!skillHas('fd1')?'K for the skill tree · Food · '+SKILL_BY.fd1.name:!_qKit()?'B to build, House → Kitchen · an oven':_qDish()?'Right click the oven · '+_qDish():'Omelette: a chicken, a dairy cow, onions, peppers · U on a field keeps what grows';},n:()=>[(skillHas('fd1')?1:0)+(_qKit()?1:0),3]},
  {id:'lv3',on:()=>!!profile.newHome&&profile.level<3,done:()=>profile.level>=3,t:'Repair the rocket to level 3',s:'Wood, stone and food · Repairs on its screen',n:()=>[profile.level,3]},
  {id:'alien',on:()=>profile.level>=3&&!!profile.homeBoom,done:()=>!!profile.alienSaved,t:'Rescue the alien',s:'Fly to the remains of Provisional Home'},
  {id:'world',on:()=>!!profile.newHome&&storyLeft()>0&&STORY_WORLDS.some(w=>w.live&&!storyOpen(w.id)),done:()=>storyLeft()<=0,t:'Unlock a story world',s:'On the rocket\'s big screen'},
  {id:'drill',at:'mining',/* after the foreman and his first contract: two first goals at once confused people */on:()=>storyOpen('mining')&&PW.n('mining','contracts')>0,done:()=>_qr('drill')>0,t:'Get a drill',s:'Craft one (E), or find the crate on the mining planet'},
  {id:'crys',at:'mining',on:()=>_qr('drill')>0,done:()=>_qr('crystal')>=5||!!profile.qCrys,t:'Drill 5 crystals',s:'The best veins are down in the old mine',n:()=>[_qr('crystal'),5],end:()=>{profile.qCrys=1;}},
  {id:'champ',at:'sparta',/* there the front's own goals lead to him: he's two hours away */on:()=>storyOpen('sparta')&&state.visit!=='sparta',done:()=>_qb('sparta'),t:'Beat the Spartan Champion',s:'On the far side of the War Zone'},
  {id:'red',at:'maze',on:()=>storyOpen('maze')&&(MZRN.S().best||0)>=3,done:()=>_qb('maze'),t:'Beat the Red Monster',s:'Behind the tallest walls of the Maze'},
  {id:'store',at:'store',/* not beside the foreman's own first errands: "a lot" and "plot 1" are two things */on:()=>profile.level>=1&&!!profile.newHome&&(state.visit!=='store'||PW.rank('store')>2),done:()=>!!profile.storeLot,t:'Buy a lot for your store',s:'Walk up to a FOR SALE sign on the market planet'},
  {id:'lv10',on:()=>profile.level>=3,done:()=>profile.level>=MAXLEVEL,t:'Finish the rocket',s:'Repair it to level 10',n:()=>[profile.level,MAXLEVEL]}];
var QST={t:0,last:null,tick:{},sig:'',st:null};
/* creative mode (04c) has only the quests that belong to the world you're standing on: there's no home to look for and nothing to earn */
const qOn=q=>!(CREATIVE&&q.at!==here())&&q.on();
function questOpen(){const h=here(),L=[];for(const q of QUESTS){let ok=false;try{ok=!profile.qOff?.[q.id]&&qOn(q)&&!q.done()&&(q.at!=='nhome'||h===q.at||homeLeft())&&!(q.id==='lv3'&&!homeLeft());}catch(e){}if(ok)L.push(q);}return L.sort((a,b)=>(b.at===h)-(a.at===h)).slice(0,2);}
function questTick(dt){QST.t-=dt;if(QST.t>0||!profile||!state)return;QST.t=.5;let el=$('quests');if(!el){el=document.createElement('section');el.id='quests';el.setAttribute('aria-label','Quests');document.body.appendChild(el);}
  const L=questOpen(),ids=L.map(q=>q.id),now=performance.now(),pts=CREATIVE?0:skillPoints();
  /* one that was open and is finished now: ticked for three seconds */
  if(QST.last)for(const id of QST.last)if(!ids.includes(id)&&!QST.tick[id]&&!profile.qOff?.[id]){const q=QUESTS.find(x=>x.id===id);let d=false;try{d=q.done();}catch(e){}if(d){QST.tick[id]=now+3000;if(q.end){q.end();saveProfile();}try{tone(784,784,.1,'triangle',.08);tone(1175,1175,.16,'triangle',.08,.09);}catch(e){}}}
  QST.last=ids;const T=Object.keys(QST.tick).filter(id=>QST.tick[id]>now).map(id=>QUESTS.find(q=>q.id===id));for(const id in QST.tick)if(QST.tick[id]<=now)delete QST.tick[id];
  const row=(q,ok)=>{const n=!ok&&q.n?q.n():null;return`<li class="${ok?'ok':''}"${Q_BUILD.has(q.id)?' data-b="1"':''}><i></i><div><b>${esc(q.t)}</b>${ok?'':`<span>${esc(fp?q.s:q.s.replace(/(^| · )B to build( · |, )/,(m,a)=>a).replace(/^./,c=>c.toUpperCase()))}</span>`}${n?`<em><u style="width:${Math.min(100,100*n[0]/n[1])}%"></u><small>${fmt(Math.min(n[0],n[1]))} / ${n[1]}</small></em>`:''}</div></li>`;};
  const h=PW.chipHTML()/* your job and rank here (12zw) */+(T.length||L.length?`<ul>${T.map(q=>row(q,true)).join('')}${L.slice(0,Math.max(1,(L.m||2)-T.length)).map(q=>row(q)).join('')}</ul>`:'')+(pts>0&&!profile.qOff?._sk&&!ids.includes('sk')/* the quest says it already */?`<p class="qsk"><b>${pts}</b> skill point${pts>1?'s':''} to spend <kbd>K</kbd></p>`:'');
  if(h!==QST.sig){QST.sig=h;el.innerHTML=h;}el.hidden=!h||mapBig;}
/* ---- the Quests page of the Tab menu: every quest you've come to, each with a switch (off: it isn't shown under the map) ---- */
{const b=document.createElement('button');b.setAttribute('role','tab');b.dataset.p='quest';b.setAttribute('aria-selected','false');b.textContent='📜 Quests';$('pinTabs').querySelector('[data-p=char]').before(b);const f0=pinTab;
 pinTab=function(p){const r=f0.apply(this,arguments);let el=$('qBox');if(p==='quest'){if(!el){el=document.createElement('div');el.id='qBox';$('pinMain').before(el);el.addEventListener('click',qBoxClick);}qBoxRender();}if(el)el.hidden=p!=='quest';return r;};}
function qBoxRender(){const off=profile.qOff||{},sw=(id,t)=>`<button role="switch" aria-checked="${!off[id]}" aria-label="${esc(t)}" data-q="${id}"><i></i></button>`,O=[],D=[];for(const q of QUESTS){let on=false,done=false;try{on=qOn(q);done=(on||!CREATIVE)&&q.done();}catch(e){}if(done)D.push(q);else if(on)O.push(q);}
  const row=q=>{const n=q.n?q.n():null;return`<li class="${off[q.id]?'off':''}"><div><b>${esc(q.t)}</b><span>${esc(q.s)}</span>${n?`<em><u style="width:${Math.min(100,100*n[0]/n[1])}%"></u><small>${fmt(Math.min(n[0],n[1]))} / ${n[1]}</small></em>`:''}</div>${sw(q.id,'Show '+q.t)}</li>`;};
  $('qBox').innerHTML=`<p class="qHead"><span>Quests you switch off don't show under the map.</span><button data-q="all">${O.every(q=>off[q.id])&&O.length?'Switch all on':'Switch all off'}</button></p><ul>${O.map(row).join('')||'<li><div><b>No open quests right now</b></div></li>'}<li class="${off._sk?'off':''}"><div><b>Skill points to spend</b><span>The yellow reminder under the quests</span></div>${sw('_sk','Show the skill point reminder')}</li></ul>${D.length?`<h3>Finished</h3><ul class="qDone">${D.map(q=>`<li>✓ ${esc(q.t)}</li>`).join('')}</ul>`:''}`;}
function qBoxClick(e){const b=e.target.closest('[data-q]');if(!b)return;const off=profile.qOff||(profile.qOff={}),id=b.dataset.q;if(id==='all'){const O=QUESTS.filter(q=>{try{return qOn(q)&&!q.done();}catch(x){return false;}}),all=O.every(q=>off[q.id]);for(const q of O)if(all)delete off[q.id];else off[q.id]=1;}else if(off[id])delete off[id];else off[id]=1;saveProfile();QST.t=0;const f=`#qBox [data-q="${id}"]`;qBoxRender();document.querySelector(f)?.focus();}
/* a boss beaten: remembered for the quests */
function bossBeaten(id){profile.beat=profile.beat||{};profile.beat[id]=(profile.beat[id]||0)+1;saveProfile();}
/* ---- over your character in the inventory: every buff and debuff with its time left (∞: until something changes it, or while you wear it);
   what it does is written underneath: the one you point at, else each in turn ---- */
var IVB={sig:'',pick:null,t:0,i:0};
function ivBuffs(dt){if($('inv').hidden||!profile)return;let el=$('ivBuffs');if(!el){el=document.createElement('div');el.id='ivBuffs';el.innerHTML='<div class="r"></div><p aria-live="polite"></p>';const c=$('charHome');c.parentNode.insertBefore(el,c);
    el.addEventListener('pointerover',e=>{const b=e.target.closest('[data-b]');IVB.pick=b?b.dataset.b:null;});el.addEventListener('pointerleave',()=>IVB.pick=null);el.addEventListener('focusin',e=>{const b=e.target.closest('[data-b]');IVB.pick=b?b.dataset.b:null;});}
  const L=buffList(),sig=L.map(b=>b.id).join();if(sig!==IVB.sig){IVB.sig=sig;IVB.i=0;el.firstChild.innerHTML=L.map(b=>`<button class="bf ${BUFFS[b.id].good?'good':'bad'}" data-b="${b.id}" aria-label="${esc(buffName(b.id))}">${buffSvg(b.id)}<small></small></button>`).join('');}
  el.hidden=!L.length;if(!L.length)return;for(const b of L){const e=el.querySelector(`[data-b="${b.id}"]`);e.style.setProperty('--p',b.left===Infinity?1:Math.min(1,b.left/(BUFFS[b.id].t||60)));const s=b.tag?b.tag:b.left===Infinity?'∞':buffTime(b.left);if(e.lastChild.textContent!==s)e.lastChild.textContent=s;}
  IVB.t+=dt;if(IVB.t>4){IVB.t=0;IVB.i++;}const b=L.find(x=>x.id===IVB.pick)||L[IVB.i%L.length],B=BUFFS[b.id],left=b.left===Infinity?(B.until?'∞ '+B.until:'∞ while you wear it'):buffTime(b.left)+' left',d=typeof B.d==='function'?B.d():B.d,h=`<b>${esc(typeof B.n==='function'?B.n():B.n)}</b> ${esc(d)} <i>${left}</i>`,p=el.lastChild;
  if(p.dataset.h!==h){p.dataset.h=h;p.innerHTML=h;}el.querySelectorAll('[data-b]').forEach(e=>e.classList.toggle('on',e.dataset.b===b.id));}
/* ---- the crafting search: by name, by what it does, or by what it's made of; and only what you can make right now ---- */
var CSR={q:'',can:false};
{const g=$('invCraft'),d=document.createElement('div');d.id='craftFind';d.innerHTML='<input id="craftQ" type="search" placeholder="Search…" aria-label="Search things to craft" autocomplete="off" spellcheck="false"><button id="craftCan" aria-pressed="false" title="Only what you can make now">Can make</button>';g.parentNode.insertBefore(d,g);
  const q=$('craftQ');q.addEventListener('input',()=>{CSR.q=q.value.trim().toLowerCase();craftGridRender();});
  for(const t of['keydown','keyup','keypress'])q.addEventListener(t,e=>{if(t==='keydown'&&e.code==='Escape'){if(q.value){q.value='';CSR.q='';craftGridRender();}else q.blur();}if(t==='keydown'&&e.code==='Enter'){const L=craftList();if(L.length)craftShow(L[0].id);}e.stopPropagation();});
  $('craftCan').onclick=e=>{CSR.can=!CSR.can;e.currentTarget.setAttribute('aria-pressed',CSR.can);craftGridRender();};}
{const c0=craftList;craftList=function(){let L=c0();if(CSR.can)L=L.filter(c=>!craftLocked(c)&&have(c.need));if(CSR.q){const w=CSR.q.split(/\s+/);L=L.filter(c=>{const s=(c.name+' '+c.note+' '+Object.keys(c.need).map(nameOf).join(' ')).toLowerCase();return w.every(x=>s.includes(x));}).sort((a,b)=>b.name.toLowerCase().includes(CSR.q)-a.name.toLowerCase().includes(CSR.q));}return L;};
  const r0=craftGridRender;craftGridRender=function(){r0();if(!craftList().length)setHTML($('invCraft'),'<p class="cNone">Nothing found</p>');};}
