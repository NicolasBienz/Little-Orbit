/* ---------- skills: XP, levels and the skill tree (K) ----------
   You earn XP by playing: chopping, mining, building, finishing blueprints, crafting, harvests (also the automatic ones),
   buying a lot. Every level up gives a skill point. The tree (K) has a branch per profession, all open at once (Factory, Resource
   gathering, Neon City, Management, Roleplaying, Magic, War Zone, Exploration). In each, the first skills unlock decorations, the later ones the things that work: generators and
   wind turbines that sell power, drill rigs and excavators that dig stone, teleporter pads, spring pads. Each skill needs
   the one before it in its branch. House things are always free. profile.xp, profile.skills {id:1} (saved with the
   profile). Items with a .skill only show in the build menu once it's unlocked (avail in 04).
   Skills only unlock abilities and things that do something; walls, stairs, buildings and decorations come with a visit to their planet (the user's rule: 13zz) */
/* what the skills change, in one place: the game counts with these numbers and the texts show them. jump is speed off the ground (height goes with its square, jumpH in 12v4) */
var SKX={fire:1.5,aim:2,splash:2,hard:1.5,ball:2,swim:1.5,run:1.25,jump:1.14,warp:2,gather:2,swing:.5,comfy:.5,food:1.25};
const skP=v=>Math.round(Math.abs(v-1)*100)+'%',skMin=s=>s%60?s+' s':s/60+(s===60?' minute':' minutes'),skEarn=id=>{const d=ITEM_BY[id];return`₵${d.value} every ${d.grow} s`;},skDig=id=>{const d=ITEM_BY[id];return`${d.yield.stone} stone and ₵${d.value} every ${d.grow} s`;};
var SKILL_TREES=[ /* every skill costs 1 point (the user's rule) */
  /* between Magic and Exploration: open from the first skill of either path */
  {id:'hover',name:'Hoverboard',col:'#7fe0ff',between:['gp','e1'],nodes:[{id:'hb',name:'Hoverboard',icon:'hboard',cost:1,items:[],prevAny:['gp','e1'],desc:'Lets you craft a hoverboard in your inventory (I): 1 metal plate and 1 chip. Hold it and click to glide at twice your running speed'}]},
  /* Supply: a mix of Factory and Food, drawn between them (the user's rule). `mix`: having either of these branches whole gives this one whole too (psWhole). Its things: 12zt2 */
  {id:'supply',name:'Supply',col:'#d9b45a',between:['f4','fd1'],mix:['factory','food'],nodes:[
    {id:'f1',name:'Crates & sacks',cost:1,items:['fcrate','fpallet'],prevAny:['f4','fd1'],desc:'Ingredients in a crate and seeds in sacks never go bad'},
    {id:'f2',name:'Pipes & gauges',cost:1,items:['fwpipe','fgauge'],desc:'Running water: no 24 h wait at the washstand, toilet, bathtub and shower'},
    {id:'fs',name:'Small conveyor belts',cost:1,items:['sbelt','sbturnl','sbturnr'],desc:'Carry plates of food to the table, or into a fridge'}]},
  /* War Zone: the water shot gets better (12y reads these with skillHas) */
  {id:'warzone',name:'War Zone',col:'#d8463a',nodes:[
    {id:'w0',name:'Weapon room',cost:1,items:['wproom'],tab:'House',desc:'A storage at home for your weapons, grenades, potions and healing items: what lies in it can go into your class for the War Zone and the Maze'},
    {id:'w1',name:'Quick trigger',cost:1,items:[],icon:'trigger',get desc(){return`Your water shot fires ${skP(SKX.fire)} faster`;},got:'Your water shot fires faster'},
    {id:'w2',name:'Lock-on',cost:1,items:[],icon:'lock',desc:'Shots home in on enemies twice as far from the crosshair',got:'Your shots home in on enemies from further off'},
    {id:'w3',name:'Big splash',cost:1,items:[],icon:'splash',get desc(){return`Bigger drops that also soak every enemy within ${SKX.splash} m of where they burst, for half the damage`;},got:'Your drops are bigger and splash nearby enemies'},
    {id:'w4',name:'Pressure nozzle',cost:1,items:[],icon:'gauge',get desc(){return`Shots fly faster and hit ${skP(SKX.hard)} harder`;},got:'Your shots fly faster and hit harder'},
    {id:'w5',name:'Cannonball',cost:1,items:[],icon:'triple',desc:'Every shot is one great big drop that hits twice as hard',got:'Your drops are huge and hit twice as hard'}]},
  /* Exploration (Atlantis's branch): you get about faster. Read with skillHas where you swim, run (11), jump (06), fly and unlock worlds (14) */
  {id:'atlantis',name:'Exploration',col:'#3ec8d8',nodes:[
    {id:'e1',name:'Strong swimmer',cost:1,items:[],icon:'pk_swim',get desc(){return`Under water: you swim ${skP(SKX.swim)} faster`;},got:'You swim faster'},
    {id:'e2',name:'Trail runner',cost:1,items:[],icon:'pk_run',get desc(){return`Through land: you run ${skP(SKX.run)} faster (hold Shift)`;},got:'You run faster'},
    {id:'e3',name:'High jumper',cost:1,items:[],icon:'pk_jump',get desc(){return`You jump ${skP(jumpH(SKX.jump))} higher, double jumps too`;},got:'You jump higher'},
    {id:'e4',name:'Warp cruise',cost:1,items:[],icon:'pk_warp',desc:'Across space: your rocket gets there in half the time',got:'Your rocket flies twice as fast'},
    {id:'e5',name:'World scout',cost:1,items:[],icon:'pk_scout',desc:'One extra world to unlock on the rocket\'s screen',got:'Pick one more world on the rocket\'s screen'}]},
  {id:'factory',name:'Factory',col:'#e0873a',nodes:[
    {id:'f4',name:'Coal generator',cost:1,items:['fcoalgen'],get desc(){return`Puffs smoke and sells power: ${skEarn('fcoalgen')}`;}},
    {id:'f5',name:'Wind turbine',cost:1,items:['fwind'],get desc(){return`Spins in the wind and sells power: ${skEarn('fwind')}`;}}]},
  {id:'mining',name:'Resource gathering',col:'#9aa3ad',nodes:[
    {id:'m1',name:'Forager',cost:1,items:[],icon:'forage',desc:'By hand you pick up twice the sticks, small rocks and leaves',got:'You gather twice as much by hand'},
    {id:'m2',name:'Strong arms',cost:1,items:[],icon:'arms',desc:'Swinging the axe or pickaxe takes half the stamina',got:'Swinging tires you half as much'},
    {id:'m4',name:'Drill rig',cost:1,items:['mdrill'],get desc(){return`Drills by itself: ${skDig('mdrill')}`;}},
    {id:'m5',name:'Excavator',cost:1,items:['mexcav'],get desc(){return`Digs by itself: ${skDig('mexcav')}`;}}]},
  {id:'magic',name:'Magic',col:'#a77bf0',nodes:[
    {id:'gp',name:'Potions level 1',cost:1,items:[],icon:'potion',get desc(){return`Brew healing potions (${POTION_HP} health at once) and extra health potions (${BUFFS.vigor.hp} more health for ${skMin(BUFFS.vigor.t)})`;},got:'You can brew potions now: craft them in your inventory (I)'},
    {id:'gp2',name:'Potions level 2',cost:1,items:[],icon:'potion2',get desc(){return`Brew swift potions (${skP(BUFFS.swift.speed)} faster for ${skMin(BUFFS.swift.t)}) and moon potions (jump ${skP(jumpH(BUFFS.moonlegs.jump))} higher for ${skMin(BUFFS.moonlegs.t)})`;},got:'You can brew swift potions and moon potions now (I)'},
    {id:'g5',name:'Teleporter pads',cost:1,items:['gtele'],desc:'Stand on one and right click: you appear at another on the planet. Each use takes 1,000 energy, from what the planet makes and doesn\'t use'},
    {id:'gp3',name:'Potions level 3',cost:1,items:[],icon:'potion3',desc:'Brew might potions (hit twice as hard), stone potions (half the damage) and lucky potions (twice the loot)',got:'You can brew might, stone and lucky potions now (I)'}]},
  {id:'cartoon',name:'Roleplaying',col:'#f2f2f2',nodes:[
    {id:'c1',name:'Easygoing',cost:1,items:[],icon:'easy',desc:'Your comfort bar goes down half as fast',got:'You stay comfortable for longer'},
    {id:'c2',name:'Good eater',cost:1,items:[],icon:'eater',get desc(){return`All food fills you ${skP(SKX.food)} more`;},got:'Food fills you more'},
    {id:'c4',name:'Spring pad',cost:1,items:['cspring'],desc:'Step on it and it boings you high into the air'}]}];
var SKILL_BY={};for(const T of SKILL_TREES)T.nodes.forEach((n,i)=>{n.tree=T;n.prev=i?T.nodes[i-1].id:null;SKILL_BY[n.id]=n;});
function skillHas(id){if(typeof profile!=='undefined'&&profile&&profile.skV!==2)skillFix();if(crFree()&&SKILL_BY[id])return true;if(SKILL_BY[id]&&psWhole(SKILL_BY[id].tree.id))return true;return !!(typeof profile!=='undefined'&&profile&&profile.skills&&profile.skills[id]);}
/* levels: each one takes more XP than the one before, and by more each time (the user's rule): 156 for the first, 500 for the fifth, 1200 for the
   tenth, 3400 for the twentieth. XP from before the curve got steeper is carried over at the same level and the same way into it (xpFix) */
function xpNeed(L){return 100+50*L+6*L*L;}
function xpLevel(xp){let L=1,x=xp||0;while(x>=xpNeed(L)){x-=xpNeed(L);L++;}return{L,into:x,need:xpNeed(L)};}
function xpFix(){if(!profile||profile.xpV===2)return;let L=1,x=profile.xp||0,t=0;while(x>=80+40*L){x-=80+40*L;t+=xpNeed(L);L++;}profile.xp=Math.round(t+x/(80+40*L)*xpNeed(L));profile.xpV=2;try{saveProfile();}catch(e){}}
function skillPoints(){const{L}=xpLevel(profile.xp||0),spent=Object.keys(profile.skills||{}).reduce((a,k)=>a+(profile.skillFree?.[k]||SKILL_BY[k]&&psWhole(SKILL_BY[k].tree.id)?0:Math.max(0,(SKILL_BY[k]?.cost||0)-(profile.psUsed?.[k]||0))),0);return L-1-spent;}
/* ---- professions (picked in the rocket on the first Play, 13j; changed in Customize whenever you like; the user's rules): one profession gives
   its whole branch (`psWhole`: owned while you have it, nothing to buy), a mix of two gives PS_FREE free skill points for each one's branch instead;
   Completionist (all of them mixed) gives PS_ALL for any branch, at most PS_ALLMAX in each. profile.styles [id] or [id,id] (called playstyles before),
   profile.psUsed {skill: free points it took}: in a branch they come off its own profession's points first, then off the completionist's.
   `psSet` changes it: skills got with free points go back, points of your own are never lost. Skills that came with the profession wear a gold outline.
   In the texts a branch is called a "skill", as the user does ---- */
var PS_FREE=5,PS_ALL=8,PS_ALLMAX=2;
var PLAYSTYLES=[
  {id:'killer',name:'Killer',desc:'Shoot everything on sight',tree:'warzone'},
  {id:'automator',name:'Automator',desc:'Build Machines and perfect efficiency',tree:'factory'},
  {id:'wizard',name:'Wizard',desc:'You enjoy complex Skill trees, classes and abilities',tree:'magic'},
  {id:'miner',name:'Miner',desc:'Get your pickaxe and get rich by finding the rarest materials',tree:'mining'},
  {id:'explorer',name:'Explorer',desc:'Through land, Under Water, Across space, you seek to see it all.',tree:'atlantis'},
  {id:'manager',name:'Manager',desc:'Service others, build restaurants, hotels, zoos, parks, stores and more!',tree:'food'},
  {id:'roleplayer',name:'Roleplayer',desc:'Immerse yourself in your character',tree:'cartoon'},
  {id:'completionist',name:'Completionist',desc:'Collect all items, creatures and achievements.',all:1}];
var PS_BY={};for(const P of PLAYSTYLES)PS_BY[P.id]=P;
/* once a save: the profession Builder is gone, the Manager has all of it (the user, 27 Dec); points spent on Neon City's skills come back by themselves (SKILL_BY knows them no more) */
function psFix(){const P=profile;P.psV=2;const u=(L,m)=>[...new Set(L.map(s=>s==='builder'?m:s))],S=P.skills||{},b=Array.isArray(P.styles)&&P.styles.includes('builder');if(S.x2||b&&P.styles.length===1)(P.kept=P.kept||{}).xvend=1;if(b&&P.styles.length===1&&!P.keptV)for(const k of['xled','xledarch','xscreen','xwscreen','xhwy','xhwyramp','xshop'])P.kept[k]=1;for(const k of['x1','x2','x3','x4','x5'])if(P.psUsed)delete P.psUsed[k];
  if(Array.isArray(P.spH))P.spH=u(P.spH,'manager');if(P.spec==='builder')P.spec='manager';if(b)psSet(u(P.styles,'manager'));else saveProfile();}
function psStyles(){if(typeof profile!=='undefined'&&profile&&profile.psV!==2&&typeof saveProfile==='function'&&SKILL_BY.k2)psFix();return (typeof profile!=='undefined'&&profile&&Array.isArray(profile.styles))?profile.styles.filter(id=>PS_BY[id]).slice(0,2):[];}
function psWhole(tid){psStyles();const s=typeof profile!=='undefined'&&profile&&profile.styles;return !!(Array.isArray(s)&&s.length===1&&typeof PS_BY!=='undefined'&&PS_BY[s[0]]&&(PS_BY[s[0]].tree===tid||(psMix(tid)||[]).includes(PS_BY[s[0]].tree)));}
/* a branch mixed from others: their ids */
function psMix(tid){const T=SKILL_TREES.find(t=>t.id===tid);return T&&T.mix;}
/* a profession's branch, with the mixed ones that come with it */
function psTreeAll(tid){return[psTreeName(tid),...SKILL_TREES.filter(T=>T.mix&&T.mix.includes(tid)).map(T=>T.name)].join(' + ');}
/* a new choice: what the old one's free points bought goes back, and so do your own points in a branch you now have whole */
function psSet(ids){profile.styles=ids.slice(0,2);const S=profile.skills||{},U=profile.psUsed||{},F=profile.skillFree||{};for(const k in S)if(!F[k]&&SKILL_BY[k]&&(U[k]||psWhole(SKILL_BY[k].tree.id)))delete S[k];profile.psUsed={};
  /* a skill of your own whose way in is gone goes back too */for(let n=1;n;){n=0;for(const k in S)if(!F[k]&&SKILL_BY[k]&&!skOpenN(SKILL_BY[k])&&!(SKILL_BY[k].prevAny&&SKILL_BY[k].tree.mix)/* Crates & sacks used to open Factory: whoever has it keeps it */){delete S[k];n=1;}}saveProfile();try{skSpendSync();beltRender();}catch(e){}}
/* what your choice gives you, in a few words */
function psWhat(){const s=psStyles(),t=s.length===1&&PS_BY[s[0]].tree;return t?`★ The whole ${psTreeAll(t)} skill`:`★ ${psFreeTotal()} free skill points`;}
function psTreeName(tid){if(!tid)return'All';const T=SKILL_TREES.find(t=>t.id===tid);return T?T.name:tid;}
function psTreeCol(tid){const T=SKILL_TREES.find(t=>t.id===tid);return T?T.col:'#ffd24a';}
/* free points used so far: in one branch, or in all */
/* (a branch with `pool` shares the free points of that one: Management with Food) */
function psPool(tid){const T=SKILL_TREES.find(t=>t.id===tid);return T&&T.pool||tid;}
function psUsedIn(tid){const U=(profile&&profile.psUsed)||{};let n=0;for(const k in U)if(SKILL_BY[k]&&(!tid||psPool(SKILL_BY[k].tree.id)===psPool(tid)))n+=U[k]||0;return n;}
function psOwn(tid){return !psWhole(tid)&&psStyles().some(id=>PS_BY[id].tree===psPool(tid));}
function psOwnLeft(tid){return psOwn(tid)?Math.max(0,PS_FREE-psUsedIn(tid)):0;}
/* the completionist's points: used in one branch, left in all, left for one branch */
function psAll(){return psStyles().some(id=>PS_BY[id].all);}
function psPoolUsed(tid){return Math.max(0,psUsedIn(tid)-(psOwn(tid)?PS_FREE:0));}
function psPoolLeft(){if(!psAll())return 0;let n=PS_ALL;for(const T of SKILL_TREES)if(!T.pool)n-=psPoolUsed(T.id);return Math.max(0,n);}
function psPoolFor(tid){return psAll()?Math.max(0,Math.min(PS_ALLMAX-psPoolUsed(tid),psPoolLeft())):0;}
/* free points you could spend in a branch now, and in all */
function psFreeLeft(tid){return psOwnLeft(tid)+psPoolFor(tid);}
function psFreeTotal(){let n=psPoolLeft();for(const id of psStyles())if(PS_BY[id].tree&&!psWhole(PS_BY[id].tree))n+=psOwnLeft(PS_BY[id].tree);return n;}
/* what a profession gives, in words */
function psGives(S){return S.all?`${PS_ALL} free points · All (max ${PS_ALLMAX} per skill)`:`The whole ${psTreeAll(S.tree)} skill`;}
var XPQ={n:0,t:0};
function xpKill(n){xpGain(n);xpPop(n);}
function xpPop(n){const x=$('xpBar');if(!x||x.hidden)return;let e=$('xpPops');if(!e){e=document.createElement('div');e.id='xpPops';e.setAttribute('aria-hidden','true');document.body.appendChild(e);}const r=x.getBoundingClientRect();e.style.left=r.left+r.width/2+'px';e.style.bottom=innerHeight-r.top+4+'px';const b=document.createElement('b');b.textContent=`+${n} XP`;e.appendChild(b);setTimeout(()=>b.remove(),1200);}
function xpGain(n){if(CREATIVE||!profile||!(n>0))return;/* creative mode has everything already: nothing to earn */xpFix();if(n>=100)xpPop(n);const before=xpLevel(profile.xp||0).L;profile.xp=(profile.xp||0)+Math.round(n);const after=xpLevel(profile.xp).L;
  XPQ.n+=n;skHud();if(after>before){cue('levelUp');toast(`Level ${after}! You have a skill point: press K for the skill tree`,true,2600);/* held: the "+5 stone" of the same blow would wipe it at once */}
  clearTimeout(XPQ.t);XPQ.t=setTimeout(()=>{saveProfile();XPQ.n=0;},1500);}
/* XP from building: things added since the last save of this planet (not when moving or selling) */
var XPB={st:null,n:0};
function xpBuildCheck(){if(!state||state.visit&&state.visit!=='nhome'&&state.visit!=='store')return;const n=Object.keys(state.items||{}).length+Object.keys(state.walls||{}).length+Object.keys(state.floors||{}).length+Object.keys(state.lots||{}).length;
  if(XPB.st!==state){XPB.st=state;XPB.n=n;return;}if(n>XPB.n)xpGain(Math.min(45,3*(n-XPB.n)));XPB.n=Math.max(XPB.n,n);}
/* the old saves: Inkwell's cartoon builds were unlocked by visiting it; keep them unlocked, free */
function skillMigrate(){if(!profile)return;profile.skills=profile.skills||{};if(profile.skV!==2)skillFix();}
/* once a save, when the tree changed: every skill became 1 point; Home cooking (k1) and what the businesses (k2..k5) taught became Food level 1..3 (fd1..fd3), Rune ward (g3) Potions level 2, Lasting magic (g1) went.
   Whatever could be cooked or built before still can; the points that are left over come back by themselves (skillPoints asks today's cost) */
function skillFix(){if(!SKILL_BY.fd1||!SKILL_BY.k2||!SKILL_BY.f7)return;/* the whole tree is there */profile.skV=2;const S=profile.skills=profile.skills||{},U=profile.psUsed=profile.psUsed||{},F=profile.skillFree=profile.skillFree||{};
  const to=[];for(const[old,nw]of[['k1','fd1'],['k3','fd2'],['k4','fd3'],['g3','gp2']])if(S[old]&&!S[nw]){S[nw]=1;if(F[old])F[nw]=1;else if(U[old])U[nw]=1;else to.push(nw);}
  for(const k in U)if(!SKILL_BY[k]||!S[k])delete U[k];else U[k]=Math.min(U[k],SKILL_BY[k].cost);
  for(const k of to)if(S[k]&&skillPoints()<0){if(psFreeLeft(SKILL_BY[k].tree.id)>0)U[k]=1;else F[k]=1;}}
function skOpenN(N){return N.prevAny?N.prevAny.some(skillHas):!N.prev||skillHas(N.prev);}
function skillBuy(id){skillMigrate();const N=SKILL_BY[id];if(!N||skillHas(id))return;if(N.prev&&!skillHas(N.prev))return toast(`Unlock ${SKILL_BY[N.prev].name} first`);if(N.prevAny&&!skOpenN(N))return toast(`Unlock ${N.prevAny.map(i=>SKILL_BY[i].name).join(' or ')} first`);
  const free=Math.min(N.cost,psFreeLeft(N.tree.id)),need=N.cost-free;
  if(skillPoints()<need)return toast(`${N.name} needs ${need} more skill point${need>1?'s':''}${free?` (after your ${free} free one${free>1?'s':''})`:''} · level up by building, chopping, mining and farming`);
  profile.skills[id]=1;if(free>0){profile.psUsed=profile.psUsed||{};profile.psUsed[id]=free;}saveProfile();cue('skillUp');
  const how=free?` with ${free===N.cost?'':free+' '}free profession point${free>1?'s':''}`:'';
  SKV.un.push(id);toast(N.id==='hb'?`Unlocked: Hoverboard${how} · craft one in your inventory (I)`:N.items.length?`Unlocked: ${N.name}${how} · find it in the build menu (B), ${N.tab||skTab(N.tree)} tab${N.got?' · '+N.got+' (I)':''}`:`Unlocked: ${N.name}${how} · ${N.got||N.desc}`,true);skRender();skSpendSync();try{beltRender();}catch(e){}}
/* a click spends the point at once: as long as the tree stays open it can be taken back, the last one first (SKV.un; the button Undo, Ctrl+Z) */
function skUndo(){const id=SKV.un.pop(),N=SKILL_BY[id];if(!N||!profile.skills[id])return skRender();const fr=profile.psUsed?.[id]||0;delete profile.skills[id];if(profile.psUsed)delete profile.psUsed[id];saveProfile();cue('swap');
  toast(`${N.name} taken back · ${N.cost}${fr===N.cost?' free':''} point${N.cost>1?'s':''}`,true);SKV.hov=null;skRender();skSpendSync();try{beltRender();}catch(e){}}
/* the War Zone skills' pictures: minimal cartoon drawings (flat fills, one ink line), like the title buttons */
var SK_ICON_SVG={hboard:'<g transform="rotate(-10)"><ellipse cx="-9" cy="10.500" rx="6" ry="2.600" fill="#7fe0ff"/><ellipse cx="9" cy="10.500" rx="6" ry="2.600" fill="#7fe0ff"/><path d="M-20-6.500c2 5 4.500 6.500 8 6.500h25c3.500 0 6-2.500 7.500-6 1.200 7-2 11-7.500 11h-25c-5.500 0-9-4-8-11.500Z" fill="#19b89a"/><path d="M-5 0v5M4 0v5" stroke="#ff9a2e" stroke-width="3.600"/></g><path d="M-19 17h9M-6 20h12M10 16h8" fill="none" stroke="#7fe0ff"/>',
  forage:'<path d="M-2 18 C-18 10 -18 -8 -4 -18 C8 -8 10 8 -2 18Z" fill="#6fcf5a"/><path d="M-3 18 V-8" fill="none"/><circle cx="12" cy="11" r="8" fill="#b9bec8"/>',
  arms:'<path d="M-14 19 L4 -9" fill="none" stroke-width="8"/><path d="M-14 19 L4 -9" fill="none" stroke="#c08648" stroke-width="3.500"/><path d="M-6 -15 Q6 -22 17 -8 L10 -1 Q5 -9 -6 -15Z" fill="#dfe6ee"/>',
  easy:'<path d="M-13 -13 Q-13 -18 -7 -18 H7 Q13 -18 13 -13 V4 H-13Z" fill="#ff8a7a"/><path d="M-20 -3 Q-13 -8 -11 2 H11 Q13 -8 20 -3 V13 H-20Z" fill="#e8584a"/><path d="M-14 13 V19 M14 13 V19" fill="none"/>',
  eater:'<path d="M-18 1 H18 C18 12 11 17 0 17 C-11 17 -18 12 -18 1Z" fill="#fff"/><path d="M-14 1 Q-10 -10 0 -9 Q10 -10 14 1Z" fill="#ffb84a"/><path d="M-5 -14 Q-9 -17 -5 -21 M5 -14 Q1 -17 5 -21" fill="none"/>',
  cook1:'<path d="M-11 4 C-21 2 -20 -13 -10 -11 C-7 -21 7 -21 10 -11 C20 -13 21 2 11 4 V17 H-11Z" fill="#fff"/><path d="M-11 10 H11" fill="none"/><circle cx="0.0" cy="-4" r="2.600" fill="#ffb84a" stroke-width="2"/>',
  cook2:'<path d="M-11 4 C-21 2 -20 -13 -10 -11 C-7 -21 7 -21 10 -11 C20 -13 21 2 11 4 V17 H-11Z" fill="#fff"/><path d="M-11 10 H11" fill="none"/><circle cx="-3.5" cy="-4" r="2.600" fill="#ffb84a" stroke-width="2"/><circle cx="3.5" cy="-4" r="2.600" fill="#ffb84a" stroke-width="2"/>',
  cook3:'<path d="M-11 4 C-21 2 -20 -13 -10 -11 C-7 -21 7 -21 10 -11 C20 -13 21 2 11 4 V17 H-11Z" fill="#fff"/><path d="M-11 10 H11" fill="none"/><circle cx="-7.0" cy="-4" r="2.600" fill="#ffb84a" stroke-width="2"/><circle cx="0.0" cy="-4" r="2.600" fill="#ffb84a" stroke-width="2"/><circle cx="7.0" cy="-4" r="2.600" fill="#ffb84a" stroke-width="2"/>',
  brick:'<rect x="-18" y="1" width="17" height="13" rx="2" fill="#e8743a"/><rect x="1" y="1" width="17" height="13" rx="2" fill="#e8743a"/><rect x="-9" y="-14" width="18" height="13" rx="2" fill="#ffd24a"/>',
  advert:'<rect x="-19" y="-16" width="38" height="25" rx="3" fill="#ff3fb8"/><path d="M-8 9 V19 M8 9 V19" fill="none"/><path d="M-9 1 L-2 -6 L3 -1 L10 -9 M4 -9 H10 V-3" fill="none" stroke="#fff" stroke-width="3"/>',
  fast:'<path d="M-19 5 Q0 11 19 5" fill="none" stroke-width="9"/><path d="M-19 5 Q0 11 19 5" fill="none" stroke="#2ec4b6" stroke-width="4"/><path d="M-9 -15 L-1 -8 L-9 -1 M3 -15 L11 -8 L3 -1" fill="none"/>',
  vip:'<rect x="-19" y="-13" width="38" height="26" rx="4" fill="#ffd24a"/><path d="M0 -8 L2.500 -2.500 L8 -2 L4 2 L5 8 L0 5 L-5 8 L-4 2 L-8 -2 L-2.500 -2.500Z" fill="#fff" stroke-width="2"/>',
  potion:'<path d="M-4 -20 V-8 A14 14 0 1 0 4 -8 V-20 Z" fill="#eaf6ff"/><path d="M-13.300 3 Q-7 -1 0 3 T13.300 3 A13 13 0 1 1 -13.300 3Z" fill="#ff4a5e" stroke="none"/><path d="M-4 -20 V-8 A14 14 0 1 0 4 -8 V-20 Z" fill="none"/><rect x="-6" y="-24" width="12" height="7" rx="2" fill="#c08648"/><path d="M0 15 C-6 11 -8 8 -8 5.500 A4 4 0 0 1 0 4 A4 4 0 0 1 8 5.500 C8 8 6 11 0 15Z" fill="#fff"/>',
  potion2:'<path d="M-4 -20 V-8 A14 14 0 1 0 4 -8 V-20 Z" fill="#eaf6ff"/><path d="M-13.300 3 Q-7 -1 0 3 T13.300 3 A13 13 0 1 1 -13.300 3Z" fill="#35c8f0" stroke="none"/><path d="M-4 -20 V-8 A14 14 0 1 0 4 -8 V-20 Z" fill="none"/><rect x="-6" y="-24" width="12" height="7" rx="2" fill="#c08648"/><path d="M-7 11 L0 4 L7 11 M-7 4 L0 -3 L7 4" fill="none" stroke="#fff" stroke-width="3"/>',
  potion3:'<path d="M-4 -20 V-8 A14 14 0 1 0 4 -8 V-20 Z" fill="#eaf6ff"/><path d="M-13.300 3 Q-7 -1 0 3 T13.300 3 A13 13 0 1 1 -13.300 3Z" fill="#ffc02e" stroke="none"/><path d="M-4 -20 V-8 A14 14 0 1 0 4 -8 V-20 Z" fill="none"/><rect x="-6" y="-24" width="12" height="7" rx="2" fill="#c08648"/><path d="M0 -3 L2.6 2.8 L8.6 3.4 L4 7.400 L5.400 13.400 L0 10.200 L-5.400 13.400 L-4 7.400 L-8.600 3.400 L-2.600 2.800Z" fill="#fff" stroke="none"/>',
  trigger:'<path d="M-2 -15 C5 -6 9 0 9 5 A9 9 0 0 1 -9 5 C-9 0 -5 -6 -2 -15Z" fill="#4fb8ff"/><path d="M-20 -4 H-13 M-21 3 H-12 M-19 10 H-13" fill="none"/>',
  lock:'<circle r="13" fill="#fff"/><path d="M0 -21 V-8 M0 8 V21 M-21 0 H-8 M8 0 H21" fill="none"/><path d="M0 -6 C3 -2 5 0 5 3 A5 5 0 0 1 -5 3 C-5 0 -3 -2 0 -6Z" fill="#4fb8ff"/>',
  splash:'<path d="M-17 12 Q-15 0 -9 -2 Q-8 -14 -3 -6 Q0 -19 3 -6 Q8 -14 9 -2 Q15 0 17 12 Z" fill="#4fb8ff"/><circle cx="-14" cy="-12" r="2.6" fill="#4fb8ff"/><circle cx="14" cy="-13" r="2.2" fill="#4fb8ff"/><circle cx="0" cy="-19" r="2" fill="#4fb8ff"/>',
  gauge:'<path d="M-17 8 A17 17 0 0 1 17 8 Z" fill="#fff"/><path d="M-11 2 L-13 -1 M0 -9 V-12 M11 2 L13 -1" fill="none"/><path d="M0 7 L10 -7" fill="none" stroke="#e0402a"/><circle cy="7" r="3" fill="#e0402a"/>',
  triple:'<path d="M0 -17 C9 -6 14 1 14 6 A14 12 0 0 1 -14 6 C-14 1 -9 -6 0 -17Z" fill="#4fb8ff"/><path d="M-7 6 A7 6 0 0 0 0 12" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none"/>'};
var SK_ICON_URI={};
/* the build menu tab a branch's builds are in */
function skTab(T){const c=BCATS.find(b=>b[0]===T.id);return c?c[1]:T.name;}
/* the pictures (images/*.webp): the professions' badges ps_*, the Exploration skills pk_* (blender/playstyles) */
function imgUri(n){return ASSET.uri(n);}
function skIconUri(k){if(SK_ICON_URI[k])return SK_ICON_URI[k];if(/^pk_/.test(k))return imgUri(k);const b=SK_ICON_SVG[k];if(!b)return null;
  return SK_ICON_URI[k]='data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -24 48 48"><g stroke="#14112b" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${b}</g></svg>`);}
/* ---- the medallion's picture: you, meditating (the skill tree makes you meditate, like the Esc menu: 12x), floating in
   front of the planet of the branch you've put most points into. Your character is drawn live into it: the main renderer
   draws only him (layer PORT_L), with the painted planet as the backdrop, straight onto its own canvas (the tree covers the
   screen and the world isn't drawn meanwhile) and that is copied into the medallion: sharp, smooth edges, nothing read back
   from the graphics card. About 20 times a second while the tree is open ---- */
var PORT_L=6,PORT={bg:{},tex:{},t:0,raf:0,lit:false};
function skMainBranch(){let best=null,bs=0;for(const T of SKILL_TREES){const s=T.nodes.reduce((a,n)=>a+(skillHas(n.id)&&!profile.skillFree?.[n.id]?n.cost:0),0);if(s>bs){bs=s;best=T.id;}}return best;}
/* the planet behind you: home's green world until you specialise, then the branch's own world */
function portBg(id){id=id||'home';if(id==='supply')id='factory';if(id==='food')id='manage';if(PORT.bg[id])return PORT.bg[id];return PORT.bg[id]=portPaint(id,384,384,2);}
/* the painting of a branch's planet, any size (the profile card's backgrounds use it wide, 13k): the planet's top arc with its
   things on the rim, under a sky of the branch's colours */
function portPaint(id,PW,PH,q=1){const S=Math.min(PW,PH),c=document.createElement('canvas');c.width=PW*q;c.height=PH*q;const x=c.getContext('2d');x.scale(q,q);let sd=11+id.length*7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  /* two that aren't branches, for the profile card: deep space, and a sunset over hills */
  if(id==='space'){let g=x.createLinearGradient(0,0,0,PH);g.addColorStop(0,'#1c1450');g.addColorStop(1,'#04050e');x.fillStyle=g;x.fillRect(0,0,PW,PH);
    for(const[u,v,r,col]of[[.25,.35,.45,'rgba(150,80,255,.32)'],[.7,.6,.5,'rgba(40,200,255,.22)'],[.5,.15,.3,'rgba(255,90,200,.18)']]){g=x.createRadialGradient(u*PW,v*PH,4,u*PW,v*PH,r*Math.max(PW,PH));g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,PW,PH);}
    for(let i=0;i<Math.round(PW*PH/900);i++){x.fillStyle=`rgba(255,255,255,${.2+rnd()*.8})`;x.beginPath();x.arc(rnd()*PW,rnd()*PH,rnd()*1.5+.3,0,7);x.fill();}
    const px=PW*.84,py=PH*.26,pr=S*.13;g=x.createRadialGradient(px-pr*.4,py-pr*.4,2,px,py,pr);g.addColorStop(0,'#ffd8a8');g.addColorStop(1,'#c2563a');x.fillStyle=g;x.beginPath();x.arc(px,py,pr,0,7);x.fill();
    x.strokeStyle='rgba(255,230,190,.8)';x.lineWidth=Math.max(2,S*.012);x.beginPath();x.ellipse(px,py,pr*1.9,pr*.42,-.35,0,7);x.stroke();return c;}
  if(id==='sunset'){let g=x.createLinearGradient(0,0,0,PH);g.addColorStop(0,'#2e1f5e');g.addColorStop(.45,'#d9577a');g.addColorStop(.75,'#ffad5c');g.addColorStop(1,'#ffe0a0');x.fillStyle=g;x.fillRect(0,0,PW,PH);
    const sx=PW*.62,sy=PH*.72,sr=S*.2;g=x.createRadialGradient(sx,sy,sr*.2,sx,sy,sr*2.2);g.addColorStop(0,'rgba(255,240,190,.9)');g.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=g;x.fillRect(0,0,PW,PH);x.fillStyle='#fff3c8';x.beginPath();x.arc(sx,sy,sr,0,7);x.fill();
    for(let i=0;i<40;i++){x.fillStyle=`rgba(255,255,255,${.3+rnd()*.5})`;x.beginPath();x.arc(rnd()*PW,rnd()*PH*.3,rnd()*1.2+.3,0,7);x.fill();}
    for(const[y0,amp,col]of[[.78,.07,'#5a2a5e'],[.86,.06,'#3a1a44'],[.93,.05,'#22102c']]){x.fillStyle=col;x.beginPath();x.moveTo(0,PH);for(let k=0;k<=40;k++){const u=k/40;x.lineTo(u*PW,PH*(y0-amp*(.5+.5*Math.sin(u*9+y0*20)*Math.sin(u*3.1+y0*7))));}x.lineTo(PW,PH);x.fill();}return c;}
  const TH={home:['#cfffb0','#3f8f4a','#0d2416','#9fe07a','#3f8f3c','#123a1c'],factory:['#ffcf8a','#a0461c','#26100a','#e0873a','#8a3d1c','#2a1208'],mining:['#c8d6e8','#4a5a6a','#0c1218','#b8c0c8','#6a727c','#22262c'],
    magic:['#f0c8ff','#6a2fa8','#120624','#c79cff','#6a3fb8','#1c0c3a'],cartoon:['#ffffff','#8a8a8a','#0c0c0c','#f2f2f2','#9a9a9a','#1a1a1a'],city:['#ffb0f0','#5a1a7a','#0a0620','#7a6aa8','#3a2a5e','#120a24'],
    manage:['#fff0b8','#d8743a','#2a120c','#a8d878','#4f9a45','#173a1c'],
    warzone:['#ffd0a0','#9a3a22','#1c0806','#c8674a','#7a2e20','#2a0c08'],atlantis:['#b8f6ff','#1a6a8a','#04141c','#4ad0e0','#1a6a8a','#062a34']}[id]||['#cfffb0','#3f8f4a','#0d2416','#9fe07a','#3f8f3c','#123a1c'];
  const wide=PW>PH*1.2;let g=x.createRadialGradient(PW*.5,PH*.35,8,PW*.5,PH*.5,Math.max(PW,PH)*.62);g.addColorStop(0,TH[0]);g.addColorStop(.45,TH[1]);g.addColorStop(1,TH[2]);x.fillStyle=g;x.fillRect(0,0,PW,PH);
  for(let i=0;i<(wide?320:140);i++){x.fillStyle=`rgba(255,255,255,${.15+rnd()*.6})`;x.beginPath();x.arc(rnd()*PW,rnd()*PH*.6,rnd()*1.4+.3,0,7);x.fill();}
  const cx=PW*.5,R=wide?PW*.7:S*.56,cy=wide?PH*.64+R:S*1.02;g=x.createRadialGradient(cx-R*.3,cy-R*.5,R*.1,cx,cy,R);g.addColorStop(0,TH[3]);g.addColorStop(.6,TH[4]);g.addColorStop(1,TH[5]);x.fillStyle=g;x.beginPath();x.arc(cx,cy,R,0,7);x.fill();
  const on=(a,h)=>[cx+Math.sin(a)*R,cy-Math.cos(a)*R,a];/* a point on the rim, a degrees from the top */
  const rimDo=(a,fn)=>{const[px,py]=on(a);x.save();x.translate(px,py);x.rotate(a);fn();x.restore();};
  if(id==='home'){x.fillStyle='#2f7fbf';x.beginPath();x.ellipse(cx-R*.35,cy-R*.62,R*.2,R*.06,.1,0,7);x.fill();for(const a of[-.55,-.3,.35,.6])rimDo(a,()=>{x.fillStyle='#1f5a2a';x.beginPath();x.moveTo(-10,0);x.lineTo(0,-34);x.lineTo(10,0);x.fill();});}
  if(id==='factory'){for(const a of[-.62,-.38,.42,.66])rimDo(a,()=>{x.fillStyle='#3a1a0e';x.fillRect(-9,-60,18,60);x.fillStyle='#ff7a2a';x.fillRect(-9,-52,18,4);for(let k=0;k<5;k++){x.fillStyle=`rgba(80,60,50,${.45-k*.07})`;x.beginPath();x.arc(4+k*7,-70-k*16,9+k*4,0,7);x.fill();}});
    x.strokeStyle='rgba(255,170,90,.35)';x.lineWidth=6;for(let k=0;k<3;k++){x.beginPath();x.arc(cx-R*.3+k*R*.3,cy-R*.75,14,0,7);x.stroke();}}
  if(id==='mining'){for(let k=0;k<14;k++){const a=(rnd()-.5)*1.5,d=R*(.65+rnd()*.3),px=cx+Math.sin(a)*d,py=cy-Math.cos(a)*d;x.fillStyle='rgba(20,24,30,.5)';x.beginPath();x.ellipse(px,py,6+rnd()*14,3+rnd()*6,a,0,7);x.fill();}
    for(const a of[-.5,.55])rimDo(a,()=>{x.strokeStyle='#2a2f36';x.lineWidth=5;x.beginPath();x.moveTo(-18,0);x.lineTo(0,-70);x.lineTo(18,0);x.moveTo(-12,-24);x.lineTo(12,-24);x.moveTo(-6,-48);x.lineTo(6,-48);x.stroke();x.fillStyle='#ffc84a';x.beginPath();x.arc(0,-72,5,0,7);x.fill();});}
  if(id==='magic'){for(let k=0;k<9;k++){const a=-.8+k*.2+(rnd()-.5)*.1;rimDo(a,()=>{x.fillStyle=k%2?'#d8a8ff':'#8ff0ff';x.globalAlpha=.85;x.beginPath();x.moveTo(-7,0);x.lineTo(0,-20-rnd()*30);x.lineTo(7,0);x.fill();x.globalAlpha=1;});}
    x.strokeStyle='rgba(220,180,255,.5)';x.lineWidth=2;x.beginPath();x.ellipse(cx,cy-R*.86,R*.5,R*.1,0,0,7);x.stroke();for(let i=0;i<40;i++){x.fillStyle='rgba(240,210,255,.7)';x.fillRect(rnd()*PW,rnd()*PH*.7,2,2);}}
  if(id==='cartoon'){x.strokeStyle='#0c0c0c';x.lineWidth=5;x.beginPath();x.arc(cx,cy,R,0,7);x.stroke();for(const a of[-.62,-.42,-.18,.2,.4,.62])rimDo(a,()=>{const h=40+rnd()*50,w=22+rnd()*16;x.fillStyle='#f2f2f2';x.fillRect(-w/2,-h,w,h);x.lineWidth=4;x.strokeRect(-w/2,-h,w,h);x.fillStyle='#1a1a1a';for(let r=0;r<3;r++)x.fillRect(-w/2+5,-h+8+r*14,w-10,6);});
    for(let i=0;i<300;i++){x.fillStyle='rgba(0,0,0,.08)';x.beginPath();x.arc((i*37)%PW,(i*53)%(PH*.6),3,0,7);x.fill();}}
  if(id==='city'){for(let k=0;k<12;k++){const a=-.85+k*.155;rimDo(a,()=>{const h=40+rnd()*70,w=14+rnd()*12;x.fillStyle='#120a20';x.fillRect(-w/2,-h,w,h);for(let r=0;r<6;r++){x.fillStyle=['#19f0ff','#ff3fb8','#ffc84a'][(r+k)%3];x.globalAlpha=.7;x.fillRect(-w/2+3,-h+6+r*9,w-6,3);x.globalAlpha=1;}});}}
  if(id==='atlantis'){/* kelp swaying off the rim, bubbles rising */for(const a of[-.6,-.45,-.2,.25,.5,.64])rimDo(a,()=>{x.strokeStyle='#1f8a5a';x.lineWidth=5;x.beginPath();x.moveTo(0,0);for(let k=1;k<=6;k++)x.lineTo(Math.sin(k*1.3+a*5)*6,-k*9);x.stroke();});
    for(let i=0;i<30;i++){x.strokeStyle=`rgba(220,250,255,${.3+rnd()*.5})`;x.lineWidth=1.5;x.beginPath();x.arc(cx+(rnd()-.5)*R*1.2,cy-R*(1.02+rnd()*.5),2+rnd()*5,0,7);x.stroke();}}
  if(id==='manage'){/* shops with striped awnings, a hotel and trees along the rim */[-.72,-.5,-.26,.02,.28,.5,.7].forEach((a,k)=>rimDo(a,()=>{const tall=k===3,h=tall?78:36+rnd()*10,w=tall?40:44;x.lineWidth=3;x.strokeStyle='#2a120c';
      x.fillStyle=['#f6ead0','#f2b52e','#cfe6f4','#e8d2b0','#f4b6a0','#f6ead0','#b8dcc0'][k];x.fillRect(-w/2,-h,w,h);x.strokeRect(-w/2,-h,w,h);x.fillStyle='#4a2a1c';x.fillRect(-5,-16,10,16);x.fillStyle='#ffe9a0';
      if(tall)for(let r=0;r<4;r++)for(const q of[-13,0,13])x.fillRect(q-4,-h+8+r*13,8,8);
      else{const n=5,c=k%2?'#d9472b':'#3d7fc4';for(let q=0;q<n;q++){x.fillStyle=q%2?'#fff8ea':c;x.beginPath();x.moveTo(-w/2-4+q*(w+8)/n,-h+4);x.lineTo(-w/2-4+(q+1)*(w+8)/n,-h+4);x.lineTo(-w/2-4+(q+1)*(w+8)/n,-h+16);x.arc(-w/2-4+(q+.5)*(w+8)/n,-h+16,(w+8)/n/2,0,Math.PI);x.fill();}}}));
    for(const a of[-.84,-.61,-.38,.15,.4,.6,.82])rimDo(a,()=>{x.fillStyle='#6e4022';x.fillRect(-2.5,-14,5,14);x.fillStyle='#2f7a3a';x.beginPath();x.arc(0,-24,12,0,7);x.fill();});}
  if(id==='warzone'){/* broken columns on the rim, smoke drifting off */for(const a of[-.6,-.36,.3,.58])rimDo(a,()=>{const h=34+rnd()*34;x.fillStyle='#d8c8b0';x.fillRect(-8,-h,16,h);x.fillStyle='#b8a890';x.fillRect(-11,-h-6,22,7);x.fillStyle='#2a0c08';x.fillRect(-3,-h+6,2,h-8);x.fillRect(3,-h+6,2,h-8);});
    for(let k=0;k<7;k++){x.fillStyle=`rgba(60,30,24,${.35-k*.04})`;x.beginPath();x.arc(cx+R*.1+k*12,cy-R*1.05-k*16,16+k*5,0,7);x.fill();}}
  g=x.createRadialGradient(cx,cy,R*.96,cx,cy,R*1.12);g.addColorStop(0,TH[0]+'66');g.addColorStop(1,TH[0]+'00');x.fillStyle=g;x.beginPath();x.arc(cx,cy,R*1.12,0,7);x.fill();
  return c;}
function portDraw(){const cv=document.getElementById('skPort');if(!cv)return;const x=cv.getContext('2d'),S=cv.width;x.drawImage(portBg(skMainBranch()),0,0,S,S);
  const ok=typeof fp!=='undefined'&&fp&&avatar&&avatar.visible&&!fp.inRocket;if(!ok){if(!PORT.lit){x.fillStyle='rgba(0,0,0,.35)';x.font='600 36px system-ui';x.textAlign='center';x.fillStyle='#fff8';x.fillText('walk around to see yourself here',S/2,S*.32);}return;}
  avatar.traverse(o=>o.layers.enable(PORT_L));if(ZEN.ring)ZEN.ring.layers.enable(PORT_L);if(!PORT.lit){scene.traverse(o=>{if(o.isLight)o.layers.enable(PORT_L);});PORT.lit=true;}
  avatar.updateMatrixWorld(true);const up=avatar.position.clone().normalize(),fw=new V3(0,0,1).applyQuaternion(avatar.quaternion),c=avatar.position.clone().addScaledVector(up,zenLift()+.86);   /* he sits low in the picture, so there's room for a hat */
  const cam=PORT.cam||(PORT.cam=new THREE.PerspectiveCamera(30,1,.05,50));cam.layers.set(PORT_L);cam.position.copy(c).addScaledVector(fw,4.3).addScaledVector(up,.35);cam.up.copy(up);cam.lookAt(c);cam.updateMatrixWorld();
  const id=skMainBranch()||'home',tex=PORT.tex[id]||(PORT.tex[id]=(()=>{return new THREE.CanvasTexture(portBg(id));/* as it is, its colours are put in after the light's */})()),pr=renderer.getPixelRatio(),
    N=Math.min(S,renderer.domElement.width,renderer.domElement.height),n=N/pr,prev=renderer.getRenderTarget(),bg=scene.background,fogS=scene.fog,vp=renderer.getViewport(new THREE.Vector4()),ac=renderer.autoClear,sv={p:sun.position.clone(),t:sun.target.position.clone(),i:sun.intensity,c:sun.color.clone(),e:renderer.toneMappingExposure};
  /* studio light: whatever the hour outside, a warm lamp from his upper left */
  sun.target.position.copy(c);sun.position.copy(c).addScaledVector(fw,6).addScaledVector(up,5).addScaledVector(new V3().crossVectors(up,fw),-3.5);sun.intensity=3;sun.color.set(0xfff2dc);sun.updateMatrixWorld();sun.target.updateMatrixWorld();renderer.toneMappingExposure=1.15;
  /* into a picture of its own first, as the world is drawn: straight onto the screen three.js makes every shader he wears a second time, and the first look at the skill tree stood still for it */
  if(!PORT.rt||PORT.rt.width!==N){if(PORT.rt)PORT.rt.dispose();PORT.rt=new THREE.WebGLRenderTarget(N,N,{samples:4,type:THREE.HalfFloatType});if(!PORT.q)PORT.q=new FullScreenQuadLite(new THREE.ShaderMaterial({uniforms:{tD:{value:null},tB:{value:null}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'uniform sampler2D tD,tB;varying vec2 vUv;void main(){vec4 c=texture2D(tD,vUv);float a=clamp(c.a,0.,1.);gl_FragColor=vec4(max(c.rgb,0.)/max(a,.004),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor=vec4(mix(texture2D(tB,vUv).rgb,gl_FragColor.rgb,a),1.);}'}));}
  const U=PORT.q.material.uniforms,cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha();U.tD.value=PORT.rt.texture;U.tB.value=tex;
  try{scene.background=null;scene.fog=null;renderer.setClearColor(0,0);renderer.setRenderTarget(PORT.rt);renderer.autoClear=true;try{renderer.render(scene,cam);}finally{renderer.setClearColor(cc,ca);}
    renderer.setRenderTarget(null);renderer.setViewport(0,0,n,n);renderer.setScissor(0,0,n,n);renderer.setScissorTest(true);PORT.q.render(renderer);x.drawImage(renderer.domElement,0,renderer.domElement.height-N,N,N,0,0,S,S);}finally{renderer.setScissorTest(false);renderer.setViewport(vp);renderer.setRenderTarget(prev);renderer.autoClear=ac;scene.background=bg;scene.fog=fogS;
    sun.position.copy(sv.p);sun.target.position.copy(sv.t);sun.intensity=sv.i;sun.color.copy(sv.c);sun.updateMatrixWorld();sun.target.updateMatrixWorld();renderer.toneMappingExposure=sv.e;}}
function portLoop(){const el=$('skills');if(!el||el.hidden){PORT.raf=0;return;}PORT.raf=requestAnimationFrame(portLoop);const t=performance.now();if(t-PORT.t<48)return;PORT.t=t;try{portDraw();}catch(e){console.warn('portrait',e);}}
/* ---- the panel: a passive tree in the style of Path of Exile 2. A round medallion in the middle (a painting of a little
   planet in an ornate frame) with a socket for each branch; each branch's skills run outward from its socket along curved
   gold paths, the cheap decorations close in, the machines that earn far out, the biggest at the end. Faint paths and dots
   between the branches are only decoration. Drag to pan, wheel to zoom, hover for details, click to unlock ---- */
var SKV={x:0,y:0,s:1,fit:true,drag:null,hov:null,un:[]};
/* round the circle clockwise from the top: Resource gathering, Factory, Food, Management, Roleplaying, Magic, Exploration, War Zone
   (the user's order), with the hoverboard between Magic and Exploration, Supply between Factory and Food */
const SK_ANG={},SK_RC=150;['mining','factory','food','manage','cartoon','magic','atlantis','warzone'].forEach((k,i)=>SK_ANG[k]=-90+i*360/8);
function skLayout(){const L={nodes:[],links:[],sockets:[]};
  for(const T of SKILL_TREES){if(T.between)continue;const a0=(SK_ANG[T.id]??0)*Math.PI/180,dir=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];
    const sock=dir(a0,SK_RC+4);L.sockets.push({T,x:sock[0],y:sock[1],a:a0});let prev={x:sock[0],y:sock[1],sock:true};const n=T.nodes.length;
    T.nodes.forEach((N,i)=>{/* the fewer, the further apart: their names need room */const r=SK_RC+92+i*(n>4?86:n>3?106:124),a=a0+.13*Math.sin(i*1.25+a0*2),[x,y]=dir(a,r),big=i===n-1?2:1;
      const P={N,T,x,y,big,i,last:i===n-1};L.nodes.push(P);L.links.push({a:prev,b:P,T});prev=P;});}
  /* a skill between two branches: out past the first skills of both, linked to each */
  for(const T of SKILL_TREES){if(!T.between)continue;const ends=T.between.map(id=>L.nodes.find(P=>P.N.id===id)).filter(Boolean);if(ends.length<2)continue;
    const mx=(ends[0].x+ends[1].x)/2,my=(ends[0].y+ends[1].y)/2,r=Math.hypot(mx,my);let prev=null;const n=T.nodes.length;T.nodes.forEach((N,i)=>{/* several of them run on outward */const q=r+120+i*124,w=Math.atan2(my,mx)+(n>1?(T.id==='manage'?.02-.035*i:.05+.02*i):0),P={N,T,x:Math.cos(w)*q,y:Math.sin(w)*q,big:n>1?(i===n-1?2:1):1,i:1+i,last:i===n-1};L.nodes.push(P);if(prev)L.links.push({a:prev,b:P,T});else for(const E of ends)L.links.push({a:E,b:P,T});prev=P;});if(n>1)L.sockets.push({T,a:Math.atan2(my,mx)+.09,mid:1});}
  /* a wide window: the branches reach further out to the sides, so there's room for the names */const[W,H]=skSize(),[mx,my]=skReach(L),k=Math.max(1,Math.min(1.7,W/(H-130)*my/mx));if(k>1)for(const P of L.nodes)P.x*=1+(k-1)*Math.max(0,Math.min(1,(Math.hypot(P.x,P.y)-SK_RC)/240));
  return L;}
const skSize=()=>{const b=$('skSvg')?.getBoundingClientRect();return[b&&b.width||innerWidth,b&&b.height||innerHeight];};
/* half the width and height the whole tree takes, with the names of the branches at the ends */
function skReach(L){let mx=SK_RC+40,my=SK_RC+40;for(const P of L.nodes){mx=Math.max(mx,Math.abs(P.x)+(P.last&&Math.abs(P.x)>Math.abs(P.y)*.37?210:75));my=Math.max(my,Math.abs(P.y)+(P.last?96:75));}return[mx+40,my+40];}
const skScale=L=>{const[W,H]=skSize(),[mx,my]=skReach(L);return Math.min(1.25,W/2/mx,(H-130)/2/my);},skFs=q=>Math.max(15,Math.min(28,13/q));/* a name stays 12 to 13 px on the screen, however far out */
/* a skill's name in one line or in two (as even as it goes) */
function skLines(n){const w=n.split(' ');let b=null;for(let i=1;i<w.length;i++){const q=[w.slice(0,i).join(' '),w.slice(i).join(' ')],m=Math.max(q[0].length,q[1].length);if(!b||m<b.m)b={q,m};}return b?[[n],b.q]:[[n]];}
/* where each name stands: under its circle, above, right or left of it, in one line or two, wherever it covers least of the circles, the names of the branches (T: boxes) and the names before it */
function skPlace(L,T,fs){const B=T.map(b=>[...b,3]),out=new Map(),w1=fs*.57;for(const P of L.nodes){const q=[15,20,26][P.big]+7;B.push([P.x-q,P.y-q,P.x+q,P.y+q,3,P]);}
  for(const K of L.links)for(const t of[.35,.5,.65]){const x=K.a.x+(K.b.x-K.a.x)*t,y=K.a.y+(K.b.y-K.a.y)*t;B.push([x-6,y-6,x+6,y+6,.8]);}B.push([-SK_RC-14,-SK_RC-14,SK_RC+14,SK_RC+14,.6]);
  for(const P of L.nodes){const q=[15,20,26][P.big]+9;let b=null;for(const ln of skLines(P.N.name)){const w=Math.max(...ln.map(t=>t.length))*w1,h=ln.length*fs;for(const[k,x,y,c]of[['middle',P.x-w/2,P.y+q,0],['middle',P.x-w/2,P.y-q-h,60],['start',P.x+q+3,P.y-h/2,90],['end',P.x-q-3-w,P.y-h/2,90]]){
      let m=c+(ln.length-1)*(P.N.name.length>12?25:200);for(const o of B){if(o[5]===P)continue;m+=o[4]*Math.max(0,Math.min(x+w+4,o[2])-Math.max(x-4,o[0]))*Math.max(0,Math.min(y+h+2,o[3])-Math.max(y-2,o[1]));}
      if(!b||m<b.m)b={m,ln,k,x,y,w,h,v:y>P.y?0:y+h<P.y?2:1};}}
    out.set(P,b);B.push([b.x,b.y,b.x+b.w,b.y+b.h,2]);}
  return out;}
function skEl(){let el=$('skills');if(el)return el;el=document.createElement('section');el.id='skills';el.hidden=true;el.setAttribute('aria-label','Skill tree');
  el.innerHTML='<svg id="skSvg" xmlns="http://www.w3.org/2000/svg"></svg><header class="skTop"><h2>Skill tree</h2><div id="skLvl"></div><button id="skUn" title="Ctrl+Z" hidden>Undo</button><button id="skFit" title="Show the whole tree">Fit</button><button id="skX">Close</button></header>'
    +'<div id="skTip" hidden></div><p class="skNote">The number under the Professions indicate how many points have been spent by players in each profession. Lower numbers mean lower supply, which could indicate high demand in the market</p>';
  document.body.appendChild(el);$('skX').onclick=skClose;$('skUn').onclick=skUndo;addEventListener('keydown',e=>{if(el.hidden||!(e.ctrlKey||e.metaKey)||e.code!=='KeyZ')return;e.preventDefault();e.stopImmediatePropagation();if(SKV.un.length)skUndo();},true);$('skFit').onclick=()=>{SKV.fit=true;skView();};
  const sv=$('skSvg');
  sv.addEventListener('click',e=>{if(SKV.moved)return;const b=e.target.closest('[data-sk]');if(b)skillBuy(b.dataset.sk);});
  sv.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const b=e.target.closest('[data-sk]');if(b){e.preventDefault();skillBuy(b.dataset.sk);}});
  sv.addEventListener('pointerdown',e=>{SKV.drag={x:e.clientX,y:e.clientY,vx:SKV.x,vy:SKV.y};SKV.moved=false;});
  addEventListener('pointermove',e=>{const D=SKV.drag;if(D&&!el.hidden){const dx=e.clientX-D.x,dy=e.clientY-D.y;if(Math.hypot(dx,dy)>4)SKV.moved=true;if(SKV.moved){SKV.fit=false;SKV.x=D.vx-dx/SKV.s;SKV.y=D.vy-dy/SKV.s;skView();}}
    const n=e.target.closest&&e.target.closest('#skSvg [data-sk]');skTip(n?n.dataset.sk:null,e);});
  addEventListener('pointerup',()=>{SKV.drag=null;});
  sv.addEventListener('wheel',e=>{e.preventDefault();const r=sv.getBoundingClientRect(),mx=e.clientX-r.left-r.width/2,my=e.clientY-r.top-r.height/2,wx=SKV.x+mx/SKV.s,wy=SKV.y+my/SKV.s;
    SKV.s=Math.max(.35,Math.min(2.4,SKV.s*Math.exp(-e.deltaY*.0015)));SKV.x=wx-mx/SKV.s;SKV.y=wy-my/SKV.s;SKV.fit=false;skView();},{passive:false});
  addEventListener('resize',()=>{if(!el.hidden)skRender();});return el;}
function skView(){const sv=$('skSvg');if(!sv)return;const[W,H]=skSize();
  if(SKV.fit){SKV.s=skScale(skLayout());SKV.x=0;SKV.y=-20/SKV.s;}const f=skFs(SKV.s);sv.style.setProperty('--skf',f.toFixed(1)+'px');sv.style.setProperty('--skb',Math.max(22,f*1.05).toFixed(1)+'px');
  sv.setAttribute('viewBox',`${SKV.x-W/2/SKV.s} ${SKV.y-H/2/SKV.s} ${W/SKV.s} ${H/SKV.s}`);}
function skTip(id,e){const t=$('skTip');if(!t)return;if(!id){t.hidden=true;SKV.hov=null;return;}const N=SKILL_BY[id];if(!N)return;
  if(SKV.hov!==id){SKV.hov=id;const has=skillHas(id),open=skOpenN(N),pts=skillPoints();
    const its=N.items.map(k=>ITEM_BY[k]).filter(Boolean).map(it=>`<span class="skIt">${it.icon?`<img src="${it.icon}" alt="">`:''}${it.name}</span>`).join('');
    t.style.setProperty('--c',N.tree.col);
    const fr=has?(profile.psUsed?.[id]||0):Math.min(N.cost,psFreeLeft(N.tree.id)),need=N.cost-fr,gotTxt=N.items.length?'in the build menu (B), '+(N.tab||skTab(N.tree))+' tab':(N.got||'');
    t.innerHTML=`<h4>${N.name}</h4><div class="skTb">${N.tree.name} · ${N.cost} point${N.cost>1?'s':''}${!has&&fr?` · <b class="skFr">★ ${fr} free</b>`:''}</div><p>${N.desc}</p><div class="skIts">${its}</div><div class="skSt">${has?'✓ Unlocked'+(psWhole(N.tree.id)?' <b class="skFr">with your profession</b>':fr?` <b class="skFr">with ${fr} free profession point${fr>1?'s':''}</b>`:'')+(gotTxt?' · '+gotTxt:''):open?(pts>=need?(fr?`Click to unlock · ★ ${fr} free point${fr>1?'s':''} from your profession${need?` + ${need} of yours`:''}`:'Click to unlock'):`Needs ${need} point${need>1?'s':''}${fr?` besides your ${fr} free`:''} · you have ${pts}`):'Unlock '+(N.prevAny?N.prevAny.map(i=>SKILL_BY[i].name).join(' or '):SKILL_BY[N.prev].name)+' first'}</div>`;}
  t.hidden=false;const W=innerWidth,H=innerHeight,w=t.offsetWidth,h=t.offsetHeight;let x=e.clientX+18,y=e.clientY+18;if(x+w>W-8)x=e.clientX-w-18;if(y+h>H-8)y=H-h-8;t.style.left=x+'px';t.style.top=y+'px';}
/* the picture of a skill's thing. Made one by one once the tree is there: all at once, the first look at it stood still for a second or more. made: only one that's there already */
function skThing(N,made){return N.items.map(k=>ITEM_BY[k]).find(q=>q&&(made?q.iconIs??q.icon:q.icon));}
var SKPQ=0;
function skPics(){if(SKPQ)return;let W=null,id='';const go=()=>{SKPQ=0;const el=$('skills');if(!el||el.hidden)return;const m=el.querySelector('image[data-lz]');if(!m)return;const N=SKILL_BY[m.dataset.lz];
   try{const it=N&&N.items.map(k=>ITEM_BY[k]).find(q=>q);if(it&&id!==N.id){id=N.id;W=iconWarm(()=>it.make());}if(it&&W&&!W()){SKPQ=setTimeout(go,30);return;}const q=N&&skThing(N);for(const e of el.querySelectorAll(`image[data-lz="${m.dataset.lz}"]`)){if(q)e.setAttribute('href',q.icon);e.removeAttribute('data-lz');}}catch(e){console.warn('skill picture',e);m.removeAttribute('data-lz');}
   SKPQ=setTimeout(go,30);};SKPQ=setTimeout(go,60);}
function skRender(){const el=skEl();if(el.hidden)return;$('skUn').hidden=!SKV.un.length;/* the line at the foot explains the numbers under the branches: only when there are any */{const n=el.querySelector('.skNote');if(n)n.hidden=!SKSPEND.tot;}const{L,into,need}=xpLevel(profile.xp||0),pts=skillPoints();
  const fTot=psFreeTotal(),fTip=psStyles().map(id=>PS_BY[id].all?`${PS_BY[id].name}: ${psPoolLeft()} free, max ${PS_ALLMAX} in each skill`:psWhole(PS_BY[id].tree)?`${PS_BY[id].name}: all of ${psTreeAll(PS_BY[id].tree)}`:`${PS_BY[id].name}: ${psOwnLeft(PS_BY[id].tree)} free in ${psTreeName(PS_BY[id].tree)}`).join(' · ');
  $('skLvl').innerHTML=`<b>Level ${L}</b><span class="skBar"><i style="width:${Math.round(into/need*100)}%"></i></span><span>${into} / ${need} XP</span><b class="skPts">${pts} point${pts===1?'':'s'}</b>${fTot?`<b class="skFreeH" title="${fTip}">★ ${fTot} free</b>`:''}`;
  const LY=skLayout(),fs=skFs(skScale(LY)),fb=Math.max(22,fs*1.05),TB=[],o=[],RC=SK_RC;let sd=3;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  o.push(`<defs><radialGradient id="skBg"><stop offset="0" stop-color="#0d1a24"/><stop offset=".6" stop-color="#060b14"/><stop offset="1" stop-color="#02040a"/></radialGradient>
    <linearGradient id="skGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc93"/><stop offset=".5" stop-color="#b8893e"/><stop offset="1" stop-color="#6e4f22"/></linearGradient>
    <linearGradient id="skGoldB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".35" stop-color="#ffd24a"/><stop offset=".7" stop-color="#e09a1a"/><stop offset="1" stop-color="#ffe9a0"/></linearGradient>
    <filter id="skGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="skGrey"><feColorMatrix type="saturate" values=".15"/><feComponentTransfer><feFuncR type="linear" slope=".55"/><feFuncG type="linear" slope=".55"/><feFuncB type="linear" slope=".6"/></feComponentTransfer></filter>
    <clipPath id="skMed"><circle r="${RC-14}"/></clipPath>${LY.nodes.map((P,i)=>`<clipPath id="skC${i}"><circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="${[15,20,26][P.big]}"/></clipPath>`).join('')}</defs>`);
  o.push(`<rect x="-4000" y="-4000" width="8000" height="8000" fill="url(#skBg)"/>`);
  /* stars, and the faint web between the branches (decoration) */
  for(let i=0;i<260;i++){const a=rnd()*6.283,r=RC+rnd()*900;o.push(`<circle cx="${(Math.cos(a)*r).toFixed(0)}" cy="${(Math.sin(a)*r).toFixed(0)}" r="${(.4+rnd()*1.1).toFixed(1)}" fill="#9fb4c8" opacity="${(.15+rnd()*.35).toFixed(2)}"/>`);}
  for(const rr of[RC+60,RC+230,RC+410,RC+600]){o.push(`<circle r="${rr}" fill="none" stroke="#2a2618" stroke-width="1.2" opacity=".55"/>`);
    for(let k=0;k<Math.round(rr/18);k++){const a=k/Math.round(rr/18)*6.283+rr;if(LY.sockets.some(S=>Math.abs(Math.atan2(Math.sin(a-S.a),Math.cos(a-S.a)))<.2))continue;if(rnd()<.55)continue;
      o.push(`<circle cx="${(Math.cos(a)*rr).toFixed(1)}" cy="${(Math.sin(a)*rr).toFixed(1)}" r="${rnd()<.15?5:2.6}" fill="#1b1a14" stroke="#4a4130" stroke-width="1.2"/>`);}}
  for(const S of LY.sockets)if(!S.mid)for(const k of[-1,1]){const a=S.a+k*.42,p=[Math.cos(a)*(RC+60),Math.sin(a)*(RC+60)],q=[Math.cos(a+k*.2)*(RC+300),Math.sin(a+k*.2)*(RC+300)];
    o.push(`<path d="M${(Math.cos(S.a)*(RC+8)).toFixed(1)} ${(Math.sin(S.a)*(RC+8)).toFixed(1)} Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}" fill="none" stroke="#2c271b" stroke-width="2"/>`);}
  /* the paths of each branch: lit gold where both ends are yours, a pulsing gold where you could go next */
  for(const K of LY.links){const a=K.a,b=K.b,own=(a.sock||skillHas(a.N.id))&&skillHas(b.N.id),next=(a.sock||skillHas(a.N.id))&&!skillHas(b.N.id);
    const mx=(a.x+b.x)/2,my=(a.y+b.y)/2,dx=b.x-a.x,dy=b.y-a.y,bend=.18*(b.i%2?1:-1),cx=mx-dy*bend,cy=my+dx*bend,d=`M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    o.push(`<path d="${d}" fill="none" stroke="#000" stroke-width="7" opacity=".6"/><path d="${d}" fill="none" stroke="${own?'#f0cd78':next?'#b08a45':'#4d4130'}" stroke-width="${own?4:3}"${own?' filter="url(#skGlow)"':''}${next?' class="skNext"':''}/>`);}
  /* the medallion */
  o.push(`<circle r="${RC+16}" fill="#05070b"/><foreignObject x="${-(RC-14)}" y="${-(RC-14)}" width="${2*(RC-14)}" height="${2*(RC-14)}"><canvas id="skPort" xmlns="http://www.w3.org/1999/xhtml" width="768" height="768" style="width:100%;height:100%;border-radius:50%;display:block"></canvas></foreignObject>
    <circle r="${RC-12}" fill="none" stroke="#1a140a" stroke-width="5"/><circle r="${RC-6}" fill="none" stroke="url(#skGold)" stroke-width="7"/><circle r="${RC+3}" fill="none" stroke="#3a2c14" stroke-width="5"/>
    <circle r="${RC+9}" fill="none" stroke="url(#skGold)" stroke-width="2.5" stroke-dasharray="2 7"/>`);
  for(let k=0;k<16;k++){const a=k/16*6.283+.2;o.push(`<circle cx="${(Math.cos(a)*(RC+3)).toFixed(1)}" cy="${(Math.sin(a)*(RC+3)).toFixed(1)}" r="3.4" fill="url(#skGold)" stroke="#1a1208"/>`);}
  for(const S of LY.sockets){const x=S.x,y=S.y,col=S.T.col,any=S.T.nodes.some(n=>skillHas(n.id));
    if(!S.mid)o.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(S.a*180/Math.PI+90).toFixed(1)})"><path d="M0 -22 L14 -6 L22 0 L14 6 L0 22 L-14 6 L-22 0 L-14 -6 Z" fill="#120d06" stroke="url(#skGold)" stroke-width="3"/>
      <circle r="8" fill="${any?col:'#2a2418'}" ${any?'filter="url(#skGlow)"':''} stroke="#e8c770" stroke-width="2"/></g>`);
    /* the branch's name past its last skill: beside it for the branches going sideways, above or below it otherwise; under the name the points everyone has
       spent in it (SKSPEND) and your free points for it */
    const E=LY.nodes.filter(P=>P.T===S.T).pop(),nTot=SKSPEND.tot?(+SKSPEND.tot[S.T.id]||0):null,pl=psStyles().find(id=>PS_BY[id].tree===S.T.id||S.T.mix&&psWhole(S.T.id)),fl=psFreeLeft(S.T.id),rows=1+(nTot!=null)+!!(pl||fl||S.T.soon);
    const er=E?[15,20,26][E.big]:0,ex=E?E.x:Math.cos(S.a)*(SK_RC+90),ey=E?E.y:Math.sin(S.a)*(SK_RC+90),el=Math.atan2(ey,ex),sd=Math.cos(el)>.35?1:Math.cos(el)<-.35?-1:0;
    const tx=(ex+sd*(er+20)).toFixed(1),an=sd>0?'start':sd<0?'end':'middle';let ty=sd?ey+5-(rows-1)*10:ey<0?ey-er-18-(rows-1)*fb*.95:ey+er+20+fs+fb*.8;{const w=S.T.name.length*fb*.86,x0=sd>0?+tx:sd<0?+tx-w:+tx-w/2;TB.push([x0,ty-fb*.8,x0+w,ty+(rows-1)*fb*.95+4]);}
    const row=(cls,txt,extra='')=>{o.push(`<text x="${tx}" y="${ty.toFixed(1)}" class="${cls}" ${extra} text-anchor="${an}">${txt}</text>`);ty+=fb*.95;};
    row('skBranch',S.T.name.toUpperCase(),`fill="${col}"`);if(nTot!=null)row('skCount',`(${fmt(nTot)})`,`fill="${col}"`);
    if(S.T.soon)row('skLbl','coming soon','opacity=".7"');
    else if(pl||fl)row('skFreeB',`★ ${[pl?PS_BY[pl].name.toUpperCase():'',psWhole(S.T.id)?'ALL YOURS':fl?fl+' FREE':''].filter(Boolean).join(' · ')}`);}
  /* the skills */
  const NM=skPlace(LY,TB,fs);LY.nodes.forEach((P,i)=>{const N=P.N,has=skillHas(N.id),open=skOpenN(N),fl=psFreeLeft(P.T.id),can=open&&!has&&pts+fl>=N.cost,r=[15,20,26][P.big],it=N.icon?null:skThing(N,1),lz=!N.icon&&!it&&N.items.some(k=>ITEM_BY[k]),ic=N.icon?skIconUri(N.icon):it&&it.icon,col=P.T.col,gold=has&&(psWhole(P.T.id)||profile.psUsed&&profile.psUsed[N.id]>0);
    o.push(`<g class="skN ${has?'own':open?'open':'shut'}${can?' can':''}${gold?' free':''}" data-sk="${N.id}" tabindex="0" role="button" aria-label="${N.name}${has?', unlocked':''}${gold?' with your profession':''}">`);
    /* came with your profession: a gold outline */
    if(gold)o.push(`<circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="${r+12}" fill="none" stroke="#ffd24a" stroke-width="9" opacity=".35" filter="url(#skGlow)"/><circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="${r+11}" fill="none" stroke="url(#skGoldB)" stroke-width="5"/>`);
    if(has)o.push(`<circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="${r+12}" fill="${col}" opacity=".22" filter="url(#skGlow)"/>`);
    if(can)o.push(`<circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="${r+9}" fill="none" stroke="#ffd34d" stroke-width="2.5" class="skPulse"/>`);
    o.push(`<circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="${r+5}" fill="#0b0906" stroke="${has?'#f2d27e':P.big?'url(#skGold)':'#7a6640'}" stroke-width="${P.big?4.5:3}"/>`);
    o.push(`<circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="${r}" fill="${has?col:'#1c1a16'}" opacity="${has?.35:1}"/>`);
    if(ic||lz){const k=N.icon?.82:1.25;o.push(`<image ${lz?`data-lz="${N.id}"`:`href="${ic}"`} clip-path="url(#skC${i})" x="${(P.x-r*k).toFixed(1)}" y="${(P.y-r*k).toFixed(1)}" width="${(r*2*k).toFixed(1)}" height="${(r*2*k).toFixed(1)}" ${has?'':'filter="url(#skGrey)"'}/>`);}
    if(P.big===2)for(let k=0;k<8;k++){const a=k/8*6.283,x=P.x+Math.cos(a)*(r+7),y=P.y+Math.sin(a)*(r+7);o.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="${has?'#f6dc93':'#8a7346'}"/>`);}
    const b=NM.get(P),y0=b.v===0?.8:b.v===2?-b.ln.length+.85:.35-(b.ln.length-1)/2,yy=b.v===0?b.y:b.v===2?b.y+b.h:P.y,xx=b.k==='middle'?P.x:b.k==='start'?b.x:b.x+b.w;
    o.push(`<text class="skLbl${has?' own':''}" text-anchor="${b.k}" transform="translate(${xx.toFixed(1)} ${yy.toFixed(1)})">${b.ln.map((t,q)=>`<tspan x="0" y="${(y0+q).toFixed(2)}em">${t}</tspan>`).join('')}</text></g>`);});
  $('skSvg').innerHTML=o.join('');skPics();skView();try{portDraw();}catch(e){}if(SKV.hov){const h=SKV.hov;SKV.hov=null;const t=$('skTip');if(t&&!t.hidden)skTip(h,{clientX:parseFloat(t.style.left)-18,clientY:parseFloat(t.style.top)-18});}}
function skOpen(){if(intro||!profile)return;skillMigrate();const el=skEl();el.hidden=false;SKV.un.length=0;keys.clear();try{document.exitPointerLock();}catch(e){}SKV.fit=true;skRender();skSpendSync();if(!PORT.raf)portLoop();}
function skClose(){const el=$('skills');if(!el||el.hidden)return;el.hidden=true;const t=$('skTip');if(t)t.hidden=true;canvas.focus();}
addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea'))return;const el=$('skills'),open=el&&!el.hidden;
  if(e.code==='Escape'&&open){e.preventDefault();e.stopImmediatePropagation();skClose();return;}
  if(e.code==='KeyK'&&!e.ctrlKey&&!e.metaKey&&!intro&&$('title').hidden){if(!open&&useSmall())return;/* not on top of a thing's small panel (13zy-use-aim) */e.preventDefault();e.stopImmediatePropagation();open?skClose():skOpen();}},true);
/* the little level badge by the credits */
function skHud(){let b=$('skHud');if(!b){b=document.createElement('button');b.id='skHud';b.title='Skill tree (K)';b.onclick=()=>skOpen();document.body.appendChild(b);}
  if(!profile)return;xpFix();const{L,into,need}=xpLevel(profile.xp||0),pts=skillPoints(),R=String(L);
  /* the level number, top left (the user wants plain numbers, not Roman numerals); the XP bar sits under the hotbar, as wide as it */
  const html=`<b>${R}</b>${pts>0?`<em>${pts}</em>`:''}`;if(b.innerHTML!==html)b.innerHTML=html;b.setAttribute('aria-label',`Level ${L}${pts?`, ${pts} skill point${pts>1?'s':''} to spend`:''} · skill tree (K)`);b.hidden=!!intro||!$('title').hidden||!fp&&!!$('dock').getClientRects().length/* not over the build menu's labels */;
  xpBarSync(into/need);}
function roman(n){n=Math.max(1,Math.floor(n));const T=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];let r='';for(const[v,c]of T)while(n>=v){r+=c;n-=v;}return r;}
/* the XP bar stays put under the hotbar's usual place, also while the inventory is open (the user's rule: it doesn't move or
   disappear then; the inventory sits just above it, see #inv in style.css) */
function xpBarSync(k){let x=$('xpBar');if(!x){x=document.createElement('div');x.id='xpBar';x.innerHTML='<i></i>';x.setAttribute('aria-hidden','true');document.body.appendChild(x);addEventListener('resize',()=>xpBarSync());}
  if(k!=null)x.firstChild.style.width=Math.round(Math.max(0,Math.min(1,k))*100)+'%';const h=$('hotbar'),r=h&&h.getBoundingClientRect(),show=!!r&&r.width>0&&getComputedStyle(h).visibility!=='hidden'&&!intro&&$('title').hidden;
  x.hidden=!show;if(show){x.style.left=r.left+'px';x.style.width=r.width+'px';x.style.top='auto';x.style.bottom='10px';}}
setInterval(()=>{try{skHud();}catch(e){}},1000);setInterval(()=>{try{xpBarSync();}catch(e){}},250);

/* ---- the things the skills unlock ---- */
/* the Blender-made machines (blender/machines/make_machines.py): one flat colour per part (vertex colours), toon shaded,
   an ink outline; the parts that move come with a pivot and an axis (node extras), Glow is drawn unlit */
var MACH={mats:null,ig:{}};
function machMats(){if(MACH.mats)return MACH.mats;const d=new Uint8Array([90,90,90,255,175,175,175,255,255,255,255,255]),gr=new THREE.DataTexture(d,3,1);gr.needsUpdate=true;
  const ink=TOOL_INK.clone();ink.uniforms.uW.value=.011;
  return MACH.mats={toon:new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gr}),glow:new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),ink};}
/* metal finish (the fabricator): the same colours, with a sheen from a soft sky-to-floor reflection */
function machMetal(){if(MACH.metal)return MACH.metal;let env=null;try{const pm=new THREE.PMREMGenerator(renderer),es=new THREE.Scene(),geo=new THREE.SphereGeometry(10,32,16),c=[],P=geo.attributes.position;
    for(let i=0;i<P.count;i++){const y=P.getY(i)/10,k=Math.max(0,y);const v=y>0?.55+.45*k:.18+.1*(1+y);c.push(v,v*1.02,v*1.06);}geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
    es.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));const b=new THREE.Mesh(new THREE.BoxGeometry(6,.3,1),new THREE.MeshBasicMaterial({color:0xffffff}));b.position.set(3,6,-4);es.add(b);
    env=pm.fromScene(es,.02).texture;pm.dispose();}catch(e){}
  return MACH.metal=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.6,roughness:.38,envMap:env,envMapIntensity:1.1});}
function machineModel(name,g,opt={}){const P={};useModel(name,sc=>{const M=machMats();
  sc.traverse(o=>{if(!o.isMesh)return;const piv=o.userData.pivot,w=new THREE.Group();w.name=o.name;g.add(w);
    const glow=o.name==='Glow'||o.name==='Core'||/^Arr\d/.test(o.name),mt=/^Arr\d/.test(o.name)?new THREE.MeshBasicMaterial({color:0x1e1f22,toneMapped:false}):glow?M.glow.clone():opt.metal?machMetal():M.toon,m=new THREE.Mesh(o.geometry,mt);m.castShadow=!glow;m.receiveShadow=true;w.add(m);
    if(!glow){let ig=MACH.ig[o.geometry.uuid];if(!ig){ig=new THREE.BufferGeometry();ig.setAttribute('position',o.geometry.attributes.position);if(o.geometry.index)ig.setIndex(o.geometry.index);smoothSeamNormals(ig);MACH.ig[o.geometry.uuid]=ig;}
      const k=new THREE.Mesh(ig,M.ink);k.userData.ink=1;k.castShadow=false;k.raycast=()=>{};w.add(k);}
    if(piv)w.position.set(...piv);P[o.name]={w,p:new V3(...(piv||[0,0,0])),ax:new V3(...(o.userData.axis||[0,1,0])).normalize(),mt};});});return P;}
function machSpin(X,a){if(X)X.w.quaternion.setFromAxisAngle(X.ax,a);}
function machSlide(X,d){if(X)X.w.position.copy(X.p).addScaledVector(X.ax.y>.9?new V3(0,1,0):X.ax,d);}
function machGlow(X,k){if(X)X.mt.color.setScalar(k);}
for(const n of['m_drill','m_wind','m_gen'])loadModel(n,n+'.json',sc=>{/* bake the quantization transform, then move each moving part's pivot to its origin */
  sc.updateMatrixWorld(true);sc.traverse(o=>{if(!o.isMesh)return;o.geometry.applyMatrix4(o.matrixWorld);o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);o.updateMatrix();
    const p=o.userData.pivot;if(p)o.geometry.translate(-p[0],-p[1],-p[2]);});});
var SKM={};function skm(c,o={}){const k=c+JSON.stringify(o);return SKM[k]||(SKM[k]=new THREE.MeshStandardMaterial({color:c,roughness:.75,metalness:0,...o}));}
const skGlow=(c,i=1.4)=>skm(c,{emissive:c,emissiveIntensity:i,roughness:.4});
function skTorus(g,r,t,m,x,y,z,rx=Math.PI/2){const o=new THREE.Mesh(new THREE.TorusGeometry(r,t,10,28),m);o.position.set(x,y,z);o.rotation.x=rx;g.add(o);return o;}
function skCone(g,r,h,m,x,y,z){const o=new THREE.Mesh(CONE,m);o.scale.set(r,h,r);o.position.set(x,y,z);g.add(o);return o;}
const SK_WL=0xb07a45,SK_WD=0x6b4423,SK_MT=0x8d9aa6,SK_MD=0x4b545e,SK_IR=0x2b2b30;
const SKILL_ITEMS=[
  /* factory */
  {id:'fcrate',name:'Crate',cat:'home',th:'earth',price:40,skill:'f1',make(){const g=new THREE.Group();bx(g,.7,.7,.7,skm(SK_WL),0,.35,0);
    for(const s of[-1,1]){for(const y of[.06,.64])bx(g,.72,.08,.08,skm(SK_WD),0,y,s*.33);bx(g,.08,.7,.72,skm(SK_WD),s*.33,.35,0);}
    const d=bx(g,.9,.07,.04,skm(SK_WD),0,.35,.36);d.rotation.z=.78;return g;}},
  {id:'fpallet',name:'Sacks',cat:'home',th:'earth',price:60,skill:'f1',make(){const g=new THREE.Group();for(const z of[-.3,0,.3])bx(g,1,.06,.18,skm(SK_WL),0,.14,z);for(const x of[-.42,0,.42])bx(g,.12,.1,.8,skm(SK_WD),x,.05,0);
    [[-.22,-.15],[.22,-.15],[-.22,.2],[.22,.2],[0,.02]].forEach(([x,z],i)=>sp(g,skm(0xd9c08a),x,i===4?.52:.3,z,.24,.14,.18));return g;}},
  {id:'fpipes',name:'Pipe stack',cat:'home',th:'earth',price:70,hide:1/* only a decoration in old saves: the pipes that carry water are 'fwpipe' (12zt2) */,make(){const g=new THREE.Group();const P=[[-.22,.13],[.0,.13],[.22,.13],[-.11,.34],[.11,.34],[0,.55]];
    for(const[x,y]of P){const c=cy(g,.11,1.4,skm(SK_MT,{metalness:.5,roughness:.45}),x,y,0);c.rotation.x=Math.PI/2;const f=cy(g,.13,.05,skm(SK_MD,{metalness:.4}),x,y,.7);f.rotation.x=Math.PI/2;}return g;}},
  {id:'fgauge',name:'Gauge panel',cat:'home',th:'earth',price:90,skill:'f2',make(){const g=new THREE.Group();bx(g,.06,.9,.06,skm(SK_MD),-.35,.45,0);bx(g,.06,.9,.06,skm(SK_MD),.35,.45,0);bx(g,.8,.5,.08,skm(0x5d7a8c),0,.95,0);
    const nd=[];for(const x of[-.18,.18]){const f=cy(g,.14,.03,skm(0xf4efe2),x,.98,.05);f.rotation.x=Math.PI/2;skTorus(g,.145,.02,skm(SK_MT,{metalness:.6}),x,.98,.06,0);
      const p=new THREE.Group();p.position.set(x,.98,.075);bx(p,.015,.12,.01,skm(0xc8302a),0,.05,0);g.add(p);nd.push(p);}
    sp(g,skGlow(0x6aff6a),-.3,1.15,.05,.03);g.userData.anim=t=>{nd[0].rotation.z=-.6+.5*Math.sin(t*1.7)+.08*Math.sin(t*23);nd[1].rotation.z=.4+.3*Math.sin(t*1.1+2)+.05*Math.sin(t*31);};return g;}},
  {id:'fbench',name:'Workbench',cat:'home',th:'earth',price:120,skill:'f3',make(){const g=new THREE.Group();bx(g,1.4,.1,.7,skm(SK_WL),0,.85,0);for(const x of[-.6,.6])for(const z of[-.28,.28])bx(g,.09,.8,.09,skm(SK_WD),x,.4,z);
    bx(g,1.3,.06,.6,skm(SK_WD),0,.25,0);bx(g,.22,.12,.16,skm(SK_MD,{metalness:.5}),.55,.96,.3);bx(g,.05,.05,.2,skm(SK_MT,{metalness:.5}),.55,.96,.42);
    const h=new THREE.Group();h.position.set(-.3,.92,.05);h.rotation.y=.4;bx(h,.4,.035,.035,skm(SK_WD),0,0,0);bx(h,.07,.06,.14,skm(SK_IR),.2,0,0);g.add(h);
    for(let i=0;i<4;i++)bx(g,.08,.02,.03,skm(0xd0b060),.1+i*.06,.91,-.2);return g;}},
  {id:'fcoalgen',name:'Coal generator',cat:'home',th:'earth',price:900,skill:'f4',machine:1,grow:30,value:12,make(){const g=new THREE.Group();const P=machineModel('m_gen',g);
    const puffs=[];for(let i=0;i<5;i++){const p=sp(g,skm(0x9a9a9a,{transparent:true,opacity:.7,roughness:1}),-.62,2.4,-.05,.12);puffs.push(p);}
    g.userData.anim=t=>{const a=t*3.2;machSpin(P.Fly,a);machSlide(P.Piston,.07*Math.cos(a));machSpin(P.Needle,.15*Math.sin(t*.7)+.04*Math.sin(t*13));machGlow(P.Glow,1+.35*Math.sin(t*9)+.2*Math.sin(t*23));
      puffs.forEach((p,i)=>{const k=(t*.4+i/5)%1;p.position.set(-.62+k*.35,2.38+k*1.5,-.05+Math.sin(i*2.1+t*.3)*.15*k);p.scale.setScalar(.1+k*.32);p.material.opacity=.7*(1-k);});};return g;}},
  {id:'fwind',name:'Wind turbine',cat:'home',th:'earth',price:1500,skill:'f5',machine:1,grow:30,value:25,make(){const g=new THREE.Group();const P=machineModel('m_wind',g);
    g.userData.anim=t=>{machSpin(P.Rotor,-t*1.6);machSpin(P.Cups,t*5);machGlow(P.Glow,Math.sin(t*2.2)>.6?1.4:.75);};return g;}},
  /* mining */
  {id:'mrocks',name:'Rock pile',cat:'home',th:'earth',price:30,skill:'m1'},
  {id:'mlantern',name:'Mine lantern post',cat:'home',th:'earth',price:60,skill:'m1',make(){const g=new THREE.Group();bx(g,.12,1.7,.12,skm(SK_WD),0,.85,0);bx(g,.5,.08,.08,skm(SK_WD),.2,1.62,0);
    const L=new THREE.Group();L.position.set(.4,1.45,0);g.add(L);bx(L,.04,.12,.04,skm(SK_IR),0,.1,0);cy(L,.09,.16,skGlow(0xffc060,1.5),0,-.03,0);cy(L,.1,.03,skm(SK_IR),0,.06,0);cy(L,.1,.03,skm(SK_IR),0,-.12,0);
    g.userData.anim=t=>{L.rotation.z=.08*Math.sin(t*1.3);};return g;}},
  {id:'mcart',name:'Mine cart',cat:'home',th:'earth',price:90,skill:'m2',make(){const g=new THREE.Group();for(const x of[-.25,.25])bx(g,.05,.06,1.8,skm(SK_MD,{metalness:.5}),x,.03,0);for(let i=0;i<6;i++)bx(g,.7,.04,.12,skm(SK_WD),0,.01,-.8+i*.32);
    const b=new THREE.Group();b.position.y=.38;g.add(b);bx(b,.6,.4,.8,skm(0x7a5a3a),0,.1,0);for(const s of[-1,1])bx(b,.62,.06,.06,skm(SK_IR),0,.3,s*.4);
    for(let i=0;i<7;i++)sp(b,skm(i%3?0x5b5b60:0xc9a24a,{roughness:.8,metalness:i%3?0:.4}),(i%3-1)*.15,.34+.05*(i%2),(i-3)*.09,.11);
    for(const x of[-.25,.25])for(const z of[-.25,.25]){const w=cy(g,.12,.06,skm(SK_IR),x,.14,z);w.rotation.z=Math.PI/2;}return g;}},
  {id:'mentrance',name:'Mine entrance',cat:'home',th:'earth',price:200,skill:'m3',make(){const g=new THREE.Group();const W=skm(SK_WD);
    sp(g,skm(0x7f7a72,{roughness:1}),0,.7,-.55,1.5,1.1,.7);bx(g,1.5,1.8,.05,skm(0x0b0a09),0,.9,-.06);
    for(const x of[-.8,.8])bx(g,.2,2,.2,W,x,1,0);bx(g,2,.24,.24,W,0,2.05,0);for(const s of[-1,1]){const b=bx(g,.12,.6,.12,W,s*.6,1.8,0);b.rotation.z=s*.8;}
    const sg=bx(g,.8,.3,.04,skm(SK_WL),0,2.35,.08);sg.rotation.z=.05;for(const x of[-.25,.25])bx(g,.05,.05,1.6,skm(SK_MD),x,.03,.7);return g;}},
  {id:'mdrill',name:'Drill rig',cat:'home',th:'earth',price:800,skill:'m4',machine:1,grow:20,value:6,yield:{stone:1},make(){const g=new THREE.Group();const P=machineModel('m_drill',g);
    g.userData.anim=t=>{machSpin(P.Bit,t*9);machSlide(P.Bit,-.04+.04*Math.sin(t*5));machSpin(P.Wheel,-t*12);machGlow(P.Glow,(t*1.4)%1<.5?1.4:.6);};return g;}},
  {id:'mexcav',name:'Excavator',cat:'home',th:'earth',price:1800,skill:'m5',machine:1,grow:20,value:10,yield:{stone:3},make(){const g=new THREE.Group();const Y=skm(0xf2b413,{roughness:.55}),D=skm(0x2a2a2e,{roughness:.8});
    for(const z of[-.45,.45]){bx(g,1.6,.3,.3,D,0,.2,z);for(const x of[-.7,.7]){const w=cy(g,.17,.32,D,x,.2,z);w.rotation.x=Math.PI/2;}}
    const top=new THREE.Group();top.position.y=.4;g.add(top);bx(top,1.2,.5,1,Y,-.1,.3,0);bx(top,.5,.55,.55,Y,.15,.8,.2);bx(top,.46,.4,.02,skm(0x9fd3ef,{roughness:.1,metalness:.2}),.15,.85,.48);bx(top,.04,.4,.5,skm(0x9fd3ef,{roughness:.1}),.41,.85,.2);
    cy(top,.05,.4,D,-.5,.75,-.25);const arm=new THREE.Group();arm.position.set(.4,.55,-.2);top.add(arm);const a1=bx(arm,1.4,.16,.16,Y,.65,0,0);
    const fore=new THREE.Group();fore.position.set(1.35,0,0);arm.add(fore);bx(fore,.14,1,.14,Y,0,-.5,0);const bucket=new THREE.Group();bucket.position.set(0,-1,0);fore.add(bucket);
    bx(bucket,.35,.25,.4,D,.1,-.05,0);for(let i=0;i<4;i++)skCone(bucket,.03,.1,skm(SK_MT,{metalness:.5}),.25,-.17,-.15+i*.1).rotation.z=Math.PI/2;
    g.userData.anim=t=>{const k=Math.sin(t*.9);arm.rotation.z=.45+.25*k;fore.rotation.z=-.3-.35*Math.sin(t*.9+.8);bucket.rotation.z=.2+.5*Math.sin(t*.9+1.6);top.rotation.y=.25*Math.sin(t*.3);};return g;}},
  /* magic */
  {id:'gcrystal',name:'Crystal cluster',cat:'home',th:'earth',price:80,skill:'g1'},
  {id:'gcandles',name:'Candles',cat:'home',th:'earth',price:50,skill:'g1'},
  {id:'gcauldron',name:'Cauldron',cat:'home',th:'earth',price:150,skill:'g2'},
  {id:'grunes',name:'Rune circle',cat:'home',th:'earth',price:250,skill:'g3'},
  {id:'gorb',name:'Floating orb lamp',cat:'home',th:'earth',price:300,skill:'g4'},
  {id:'gtele',name:'Teleporter pad',cat:'home',th:'earth',price:600,skill:'g5'},
  /* cartoon */
  {id:'cbomb',name:'Cartoon bomb',cat:'home',th:'earth',price:80,skill:'c3'},
  {id:'cspring',name:'Spring pad',cat:'home',th:'earth',price:500,skill:'c4'}];
for(const x of SKILL_ITEMS){ITEMS.push(x);ITEM_BY[x.id]=x;}
/* the Inkwell builds now come from the Cartoon branch */
BROOMS.factory=[['fdecor','Workshop',['fbench']],['fpower','Power',['hmill','fcoalgen','fwind']]];
BROOMS.mining=[['mdecor','Mine props',['mrocks','mlantern','mcart','mentrance']],['mmach','Machines',['mdrill','mexcav']]];
BROOMS.magic=[['gdecor','Mystic decor',['gcrystal','gcandles','gcauldron','grunes','gorb']],['gportal','Portals',['gtele']]];
BROOMS.cartoon.push(['cfun','Cartoon gadgets',['cbomb','cspring']]);
for(const k of Object.keys(BEMPTY))BEMPTY[k]=`Unlock ${k} builds in the skill tree: press K`;

/* ---- what the working things do ---- */
/* teleporter pads: E on one takes you to the next one round the planet */
function teleNear(){if(!fp||!state)return null;const me=fp.p.clone().multiplyScalar(R+fp.y);let best=null,bd=1.3;
  for(const[k,rec]of Object.entries(state.items))if(rec.type==='gtele'&&!rec.bp){const o=objs.items.get(k);if(!o)continue;const d=o.getWorldPosition(new V3()).distanceTo(me);if(d<bd){bd=d;best=k;}}return best;}
function teleGo(k){const pads=Object.entries(state.items).filter(([,r])=>r.type==='gtele'&&!r.bp).map(([kk])=>kk);if(pads.length<2){toast('Build a second teleporter pad to teleport to');return true;}
  const to=pads[(pads.indexOf(k)+1)%pads.length],o=objs.items.get(to);if(!o||!teleSpend())return true;const w=o.getWorldPosition(new V3()),up=w.clone().normalize();
  try{sample('appear-materialise',{g:.9});}catch(e){}fp.p.copy(up);fp.y=w.length()-R+.2;fp.vy=0;lastP.copy(fp.p);toast('Whoosh! Teleported',true);return true;}
/* a teleport takes TELE_E energy (the user's rule): the planet's spare electricity (12v5: what the generators give, less what is used) fills a store for the pads, TELE_K energy a second for each
   unit, also while you're away; it holds one trip a pad. profile.tele[world] {v energy, t when, r a second since then}: in the profile, so undo can't give energy back */
var TELE_E=1000,TELE_K=5;
function teleStore(){let n=0;for(const k in state.items)if(state.items[k].type==='gtele'&&!state.items[k].bp)n++;const P=powerList(),A=profile.tele||(profile.tele={}),w=here(),E=A[w]||(A[w]={v:0,t:Date.now(),r:0}),now=Date.now(),cap=n*TELE_E;
  E.v=Math.min(cap,Math.max(0,E.v+E.r*Math.max(0,now-E.t)/1000));E.t=now;E.r=Math.max(0,P.have-P.need)*TELE_K;return{E,v:Math.floor(E.v),r:E.r,cap,wait:E.r>0?Math.ceil((TELE_E-E.v)/E.r):0};}
const teleT=s=>s>=90?Math.ceil(s/60)+' min':s+' s';
function teleSpend(){if(CREATIVE)return true;const S=teleStore();if(S.v<TELE_E){toast(S.r?`Teleporting takes 1,000 energy · ${fmt(S.v)} so far, ready in ${teleT(S.wait)}`:'Teleporting takes 1,000 energy · this planet has to make more',false);return false;}S.E.v-=TELE_E;saveProfile();return true;}
setInterval(()=>{try{if(profile&&state&&fp&&Object.values(state.items).some(r=>r.type==='gtele'))teleStore();}catch(e){}},5000);
{const t0=frTip;frTip=function(){if(frFree()){aimCenter();const x=labCropAt();if(x&&x.rec.type==='gtele'){const S=teleStore();return`<b>${esc(x.def.name)}</b><small class="${S.v>=TELE_E?'pwOn':'pwOff'}">${BOLT_SVG}${fmt(S.v)} of ${fmt(TELE_E)} energy${S.v>=TELE_E?'':S.r?' · ready in '+teleT(S.wait):' · this planet has to make more'}</small><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>Teleport</span></div>`;}}return t0();};}
/* spring pads: step on one and it boings you up. By type: from what height to what height over its foot, how wide, how hard */
var SPRINGS={cspring:[-.1,.75,.5,12.5]};
function springTick(){if(!fp||!state||fp.inRocket||fp.swim||fp.board||fp.sit)return;const me=fp.p.clone().multiplyScalar(R+fp.y);
  for(const[k,rec]of Object.entries(state.items)){const SP=SPRINGS[rec.type];if(!SP||rec.bp)continue;const o=objs.items.get(k);if(!o)continue;const w=o.getWorldPosition(new V3()),d=me.clone().sub(w),up=w.clone().normalize(),h=d.dot(up);
    if(h>SP[0]&&h<SP[1]&&d.addScaledVector(up,-h).length()<SP[2]&&!(fp.vy>1)){fp.vy=SP[3];fp.dj=0;o.traverse(c=>{if(c.userData.spring)c.userData.boing=1;});try{sample('move-spring',{g:1});}catch(e){}break;}}}
setInterval(()=>{try{springTick();}catch(e){}},50);
/* ---- points spent by all players in each profession (branch), shown in brackets under the branch names. Each player keeps one shared
   document skillspend/<their id> with their own spend per branch (written only when it changes); once a day (UTC) the first player to
   open the tree adds them all up into skilltotals/day, which everyone reads. Free (grandfathered) skills don't count. ---- */
var SKSPEND={tot:null,day:'',mine:'',busy:false};
function skSpendMine(){const o={};for(const T of SKILL_TREES)o[T.id]=T.nodes.reduce((a,n)=>a+(skillHas(n.id)&&!profile.skillFree?.[n.id]?n.cost:0),0);return o;}
async function skSpendSync(){if(CREATIVE||SKSPEND.busy||!cloud||!uid)return;SKSPEND.busy=true;
  try{const mine=skSpendMine(),js=JSON.stringify(mine);
    if(js!==SKSPEND.mine){await cloud.doc('skillspend/'+uid).set({p:mine,t:Date.now(),...bergMine()/* what you've drilled of the iceberg stays in there (13c2) */});SKSPEND.mine=js;}
    const today=new Date().toISOString().slice(0,10),snap=await cloud.doc('skilltotals/day').get();let D=snap.exists?snap.data():null;
    if(!D||D.day!==today){const all=await cloud.collection('skillspend').get(),t={};
      for(const d of all.docs){const p=d.data()?.p||{};for(const k in p){const v=+p[k];if(v>0&&v<1e4)t[k]=(t[k]||0)+Math.round(v);}}
      D={day:today,t};await cloud.doc('skilltotals/day').set(D);}
    SKSPEND.tot=D.t||{};SKSPEND.day=D.day;}
  catch(e){console.warn('skill totals',e);}
  SKSPEND.busy=false;if($('skills')&&!$('skills').hidden)skRender();}
