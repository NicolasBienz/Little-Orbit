/* ---------- the planet's specialization, and what each planet is about ----------
   Specialization (the user's wish): your own planet is good at one playstyle: what belongs to it costs a third. profile.spec = its id (PLAYSTYLES, 12zs; not Completionist: that would be everything). The scanner asks for it when it has found
   the first planet, and it can be changed any time on your planet's card on the rocket screen (SPZ.open).
   What counts: SPZ.recipe(c) for crafting (RECIPES, Lumbra's brews MPOT, the workshops' tools PW.W[w].ups), SPZ.thing(x) for the build menu (ITEMS, DOORS, WINDOWS, floors). `need`, `price` and `parts` of those are getters, so every menu, check and payment
   sees the lower number by itself. Each amount is a third, rounded up (never nothing).
   No free money by changing it: profile.spH = every specialization there has been; what belongs to one of those brings back a third as well when it's sold or taken apart (SPZ.sold), and a thing made in no time is worth what
   its fewer materials make it (SPZ.w, asked by shpQuote). SPZ.raw(fn) = the usual prices while fn runs (what a plot is worth in the city).
   The planets' page (SPZ.info(id)): what it is, what there is to do, its playstyle. Unlocking happens there. PLANETS = the texts. ---------- */
var SPZ={raw0:0,back:0};
{
const L=PLAYSTYLES.filter(p=>!p.all),cut=n=>Math.max(1,Math.ceil(n/3)),cr=n=>n>0?cut(n):n;
const NOW=k=>typeof profile!=='undefined'&&!!profile&&!SPZ.raw0&&!!k&&(profile.spec===k||SPZ.back>0&&Array.isArray(profile.spH)&&profile.spH.includes(k));
SPZ.list=L;SPZ.on=NOW;SPZ.cut=cr;SPZ.raw=f=>{SPZ.raw0++;try{return f();}finally{SPZ.raw0--;}};SPZ.sold=f=>{SPZ.back++;try{return f();}finally{SPZ.back--;}};
const RID={axe:'builder',hammer:'builder',rope:'builder',chainsaw:'builder',pickaxe:'miner',drill:'miner',drbit:'miner',drmotor:'miner',drmagnet:'miner',hoe:'manager',spear:'killer',grenade:'killer',bandage:'killer',adrenaline:'killer',hoverboard:'explorer',hbturbo:'explorer',hbjets:'explorer',hbwing:'explorer',hbnose:'explorer',jetpack:'explorer',scanner:'explorer',grapple:'explorer',dvspray:'explorer'};
SPZ.recipe=c=>RID[c.id]||(c.at==='sea'?'explorer':c.sec==='guns'||c.sec==='weapons'||ARMORS[c.id]?'killer':c.sec==='food'?'manager':/^gp/.test(c.skill||'')||VPOT[c.id]?'wizard':null);
const S=s=>new Set(s.split(' ')),TH={
 killer:S('gunrack gtarget wpnrack wpnstand tdummy hlrifle'),
 miner:S('mrocks mlantern mcart mentrance mdrill mexcav fbench campfire gcrystal'),
 wizard:S('gtele gcandles gcauldron grunes gorb'),
 explorer:S('telescope hoverboard rkpark beetle racestart racegate racecone carramp dtrophy dglobe roadsign roadlight roadblock flag'),
 manager:S('stove fridge microwave kcounter kcounter1 hmill mgfount mgpicnic mgstall mgdiner mghotel mgzoo xvend vend xshop bggrill bgtill bgbell bgapron scarecrow dnalab'),
 roleplayer:S('jukebox arcade tvset tvwall phone statue painting cbomb cspring dmobile well'),
 automator:S('fcrate fpallet fpipes elevator robovac fsolar fbatt freactor dcomp dctrl dsrv msmelt mpress massem mrefine mbench mgate mship mspring msteam mfly mcoil mboard')};
SPZ.thing=x=>{for(const k in TH)if(TH[k].has(x.id))return k;if(x.th==='noir'||x.from==='noir'||/^pn_/.test(x.id))return'roleplayer';if(/^lu/.test(x.id)||x.from==='magic')return'wizard';if(x.from==='mining')return'miner';if(x.from==='bolon'||/^bg/.test(x.id)||x.cat==='farm')return'manager';
 if(x.from==='mecharis'||/^f\d|^fs$/.test(x.skill||'')||/^b(fab|smelt|comb|manu|drill|pump|refi)$/.test(x.id))return'automator';return x.wild||x.cat==='wild'?null:'builder';};
const third=o=>{const r={};for(const k in o)r[k]=cr(o[k]);return r;};
/* a number or a list of materials that asks what your planet is good at; whoever set it before (the rising prices of machines, 13zz9) stays underneath */
const lower=(o,f,kind,fn)=>{if(!o||!kind)return;const d=Object.getOwnPropertyDescriptor(o,f);if(!d||!d.configurable)return;let v=d.value,c=null,cv=null;const base=()=>d.get?d.get.call(o):v;
 Object.defineProperty(o,f,{configurable:true,enumerable:true,get:()=>{const b=base();if(b==null||!NOW(kind)||CREATIVE)return b;if(typeof b!=='object')return fn(b);if(cv!==b){cv=b;c=fn(b);}return c;},set(n){if(d.set)d.set.call(o,n);else v=n;}});};
for(const c of RECIPES)lower(c,'need',SPZ.recipe(c),third);
if(typeof MPOT!=='undefined')for(const k in MPOT)if(!RECIPES.some(c=>c===MPOT[k]))lower(MPOT[k],'need','wizard',third);
for(const x of[...ITEMS,...DOORS,...WINDOWS]){const k=ITEM_BY[x.id]===x?SPZ.thing(x):x.from==='noir'?'roleplayer':'builder';if(x.price>0)lower(x,'price',k,cr);if(x.parts)lower(x,'parts',k,third);}
for(const k in FLOOR_BY)if(FLOOR_BY[k].price>0)lower(FLOOR_BY[k],'price','builder',cr);
/* the workshops on the planets: better tools for that planet's playstyle (the city's is the builder's) */
for(const w in PW.W)for(const u of PW.W[w].ups||[])for(const v of u.lv||[])if(v&&typeof v==='object'){const k=WORLD_SKILL[w]==='community'?'builder':WORLD_SKILL[w];if(v.cr>0)lower(v,'cr',k,cr);if(v.need)lower(v,'need',k,third);}
/* selling and taking apart */
{const b0=prtBack;prtBack=(d,n=1)=>SPZ.sold(()=>b0(d,n));const v0=ncbLotValue;ncbLotValue=l=>SPZ.raw(()=>v0(l));}
SPZ.biz=(t,n)=>NOW(ITEM_BY[t]&&SPZ.thing(ITEM_BY[t]))?cr(n):n;
/* what one is worth to a shopkeeper: made in no time out of a third, it can't bring three times what's in it */
const WR={};SPZ.w=k=>{if(WKB[k]>0||PLATES[k])return 1;const c=k in WR?WR[k]:WR[k]=RECIPES.find(r=>r.id===k)||null;if(!c||!SPZ.recipe(c))return 1;const m=n=>Object.entries(n||{}).reduce((a,[i,v])=>a+itemWorth(i)*v,0),full=SPZ.raw(()=>m(c.need));return full>0?Math.min(1,SPZ.sold(()=>m(c.need))/full):1;};
SPZ.set=id=>{if(!L.some(p=>p.id===id)||id===profile.spec)return;profile.spec=id;profile.spH=[...new Set([...(profile.spH||[]),id])];undoStack.length=0;redoStack.length=0;saveProfile();try{renderInv();}catch(e){}try{beltRender();}catch(e){}};

/* ================= the texts ================= the user asked for them here: what there is to do, and more about the playstyle */
const STYLE={
killer:'Everything turns round fighting: better weapons, armour and grenades, a class of your own for every fight, and enemies that get smarter as your rank goes up. Move, dodge and pick your moment.',
builder:'You plan, build and decorate: houses, streets and whole districts, floor by floor and tile by tile. What you make is there to be lived in, and people judge how well it works.',
automator:'You set up machines that do the work. Belts bring the ore, machines turn it into parts, and parts into better things. The fun is in finding what holds everything up and making it run without you.',
wizard:'You learn spells, choose a class and grow a tree of abilities. Fights and puzzles are solved with the right spell at the right moment, and potions give you an edge.',
miner:'You dig, sort and sell. The deeper you go, the rarer what you find and the bigger the risk. Better tools, bars and cut gems make every lump worth more.',
explorer:'You go where nobody has been. You need the right gear, a full tank and a good eye, and every discovery opens the way to a harder one.',
manager:'You serve others and run the place: the menu, the rooms, the shelves, the staff. Quick hands bring tips, good planning brings regulars, and one day the business is yours.',
roleplayer:'You become somebody in a living town. Talk to people, follow what they tell you, pick a job for the evening and make a name for yourself.',
community:'For every playstyle. This is where everybody comes together to trade, build next to each other and spend what they earned.'};
var PLANETS={
noir:{t:'A town drawn in black ink, where it is always evening and everybody has something to hide. People walk the streets, keep their own hours and remember you.',d:['Solve detective cases: search the scene, question suspects, name the culprit','Follow suspects and wait in stake-outs','Play tunes and do tricks on the stage','Drive the taxi through town','Rise from a stranger to a name everybody knows','Opens the ink and paper style for your houses']},
atlantis:{t:'One small island, and around it a whole drowned city. The water gets darker and colder the deeper you dive, and very big things live down there.',d:['Dive for pearls, wrecks and sunken treasure','Take pictures of sea animals with your camera','Craft diving gear: tanks, suits, lamps and scooters','Find and repair a submarine','Watch your oxygen and stay clear of the hunters','Rise from Paddler through the ranks of the divers']},
bolon:{t:'A sunny town on a bolón mixto the size of a planet. Five managers run a restaurant, a hotel, a store, a zoo and a theme park, and each of them teaches you the trade.',d:['Work shifts in the restaurant, hotel, store, zoo and theme park','Cook orders, carry bags, fill shelves, feed animals, run rides','Earn tips and climb the career of each business','Earn licences to open the same business at home','Eat and shop in town']},
magic:{t:'A world where night never ends. Its four towers have gone dark, and the candle people have been waiting a hundred years for a lamplighter.',d:['Light the four towers and defeat what lives in them','Learn spells and choose a class','Brew potions','Fight duels, close rifts and walk through dream doors','Ride a dragon','Help the candle people with their orders']},
trading:{t:'A round space port where a ship comes down almost every minute. Six traders, one auctioneer and a cook with one recipe live off what’s inside.',d:['Pack the holds of ships against the clock','Haggle: read the face and stop just before the limit','Buy short before a shortage and sell into it','Find the fakes at customs','Bid at Gavel Hall against four regulars','Swap a bent spoon into something bigger']},
mecharis:{t:'A planet of gears and pipes, where robots never stop working. The works stand still until somebody builds them up again: you.',d:['Build production lines with belts and machines','Turn ore into plates, gears and robots','Fill orders and sell at the market','Give power to bigger and better machines','Help the robots of the town with their wishes','Rise to Master of Machines']},
mining:{t:'A rocky world with an open pit and a cave system under it. Crystals glow in the dark, and the best veins are at the bottom.',d:['Mine ore, gems and geodes with pickaxe, drill and dynamite','Go deeper for rarer minerals','Prop up the roof before it comes down','Melt bars and cut gems at the camp','Take contracts and buy claims of your own','Fill the museum']},
sparta:{t:'A burnt planet with a front line that moves. Pick a class, choose your weapons and take the land back piece by piece.',d:['Choose a class before every battle','Take and hold flags, fight off waves, hunt bounties','Beat the generals and the champion','Unlock and upgrade weapons','Lead recruits','Rise from Private through the ranks']},
maze:{t:'A whole planet of stone corridors. Purple monsters crawl along the walls, and something huge is asleep in the tallest hall.',d:['Find your way, floor after floor','Collect relics that change every run','Find keys, open chests and mind the ones that bite','Fight mini bosses in closed rooms','Face the Red Monster to the beat of his song','Upgrade yourself in the workshop between runs']},
store:{t:'A neon city around the whole planet, and the market of the galaxy. Shopkeepers from every planet buy, sell and swap here.',d:['Buy, sell and swap goods','Own a lot in the middle of the city','Build a district: shops, homes and offices for tenants','Take commissions from clients and collect rent','Drill the iceberg together with everybody else']},
pip:{t:'Pip lives here with a small farm and more ideas than time. Your closest neighbour, and always happy to see you.',d:['Help with the animals and the fields','Do the jobs Pip thinks up','Take orders and deliver them','Become good friends']}};
const what=id=>WORLD_SKILL[id]||(id==='pip'?'manager':null);

/* ================= the planet's page ================= */
const esc0=s=>esc(s),box=(id,lab)=>{let el=$(id);if(!el){el=document.createElement('div');el.id=id;el.className='plBox';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label',lab);document.body.appendChild(el);MOUSE_PANELS.push(id);el.addEventListener('pointerdown',e=>{if(e.target===el)close(id);});}return el;};
const close=id=>{const el=$(id);if(!el||el.hidden)return;el.hidden=true;el.innerHTML='';if(id==='spPick'&&SPZ.then){const f=SPZ.then;SPZ.then=null;f();}};
addEventListener('keydown',e=>{if(e.code!=='Escape')return;for(const id of['spPick','plInfo'])if($(id)&&!$(id).hidden){e.stopImmediatePropagation();e.preventDefault();close(id);return;}},true);
const X=`<button class="plX" data-x="1" aria-label="Close">✕</button>`;
SPZ.icon=(id,n)=>PLANETS[id]?`<button class="plI" data-info="${id}" aria-label="About ${esc0(n)}" title="Details"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="6.200" r="2.100"/><path d="M9 10.500h4.700v7h1.800v2.400H8.500v-2.400H10.300v-4.600H9Z"/></svg></button>`:'';
SPZ.info=id=>{const P=PLANETS[id];if(!P)return;const W=STORY_WORLDS.find(w=>w.id===id),c=W?W.c:WORLD_DOT[id],n=W?W.name:worldName(id),k=what(id),pc=k==='community',lk=W&&!storyOpen(id),left=storyLeft(),f=lk?null:flyStatus(id),el=box('plInfo','About '+n);
 const foot=!lk?(f.ok?`<button class="go" data-fly="${id}">Fly there</button>`:f.html):!homeLeft()?'<div class="st">Find your new home first</div>':left?`<button class="go" data-un="${id}">Unlock ${esc0(n)}</button><small>${left} unlock${left>1?'s':''} available</small>`:`<div class="st">${(profile.level||0)<1?'Repair the rocket to unlock a planet':'Upgrade your rocket to unlock another planet'}</div>`;
 el.innerHTML=`<div class="plC" style="--ac:${pc?'#7ff6ff':psCol(k)}">${X}<div class="plL">${glbHTML(id,c)}<h2>${esc0(n)}</h2>${ORB_R[id]?`<small>${ORB_R[id]*2} m</small>`:''}<div class="plF">${foot}</div></div><div class="plR"><p class="plT">${P.t}</p><h3>What there is to do</h3><ul>${P.d.map(q=>`<li>${q}</li>`).join('')}</ul>
  <div class="plS"><img src="${imgUri('ps_'+k)}" alt=""><div><h3>${pc?'Community':'Playstyle · '+PS_BY[k].name}</h3><p>${STYLE[k]}</p></div></div></div></div>`;el.hidden=false;
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;if(D.x)close('plInfo');else if(D.fly){close('plInfo');$('bigScr').hidden=true;try{lockPointer();}catch(err){}launchTo(D.fly);}else if(D.un&&storyLeft()>0&&!storyOpen(D.un)){close('plInfo');storyUnlock(D.un);}};
 el.querySelector('.go,.plX').focus({preventScroll:true});};

/* ================= choosing the specialization ================= */
const THINGS={killer:'Weapons, armour, ammo, grenades, bandages',builder:'Floors, doors, windows, stairs, furniture, plants, axe, hammer',automator:'Belts, machines, power, computers',wizard:'Potions and everything magical',miner:'Pickaxe, drill and its upgrades, mining machines',explorer:'Diving gear, hoverboard, jetpack, scanner, grappling hook, car',manager:'Food, kitchen, farm, shops, businesses',roleplayer:'Ink and paper things, paintings, statues, music, television'};
SPZ.open=then=>{const el=box('spPick','Specialization');SPZ.then=then||null;el.innerHTML=`<div class="plC sp">${X}<header><h2>${profile.newHome?esc0(profile.newHome.name):'Your planet'} · Specialization</h2><p>Things of this playstyle cost 3× less</p></header><div class="psCards">${L.map(p=>`<button class="psCard" data-sp="${p.id}" aria-pressed="${profile.spec===p.id}" style="--ac:${psCol(p.id)}"><i class="psIco">${psBadge(p.id)}</i><div><b>${p.name}</b><span>${THINGS[p.id]}</span></div></button>`).join('')}</div></div>`;el.hidden=false;
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x){close('spPick');return;}const id=b.dataset.sp;if(!id)return;SPZ.set(id);try{sfx('pick');}catch(err){}el.querySelectorAll('.psCard').forEach(q=>q.setAttribute('aria-pressed',q.dataset.sp===id));setTimeout(()=>{close('spPick');if(!$('bigScr').hidden)renderBigScreen();},260);};};
/* on your planet's card */
SPZ.card=()=>{const p=PS_BY[profile.spec];return`<button class="spB" data-spec="1" title="Change the specialization">${p?`<img src="${imgUri('ps_'+p.id)}" alt="">`:'<i>?</i>'}<span><small>Specialization</small><b>${p?p.name:'Choose'}</b>${p?'<em>3× cheaper</em>':''}</span></button>`;};
/* the scanner: as soon as it has found its first planet */
{const s0=scnStat;let due=0;scnStat=function(){const r=s0.apply(this,arguments);if(SCN.ph==='on'&&!profile.spec&&!SCN.spAsk&&!due&&!SCN.busy){due=1;setTimeout(()=>{due=0;if(!SCN.el||SCN.el.hidden||SCN.busy||profile.spec)return;SCN.spAsk=1;SPZ.open();},500);}return r;};}
}
