/* ---------- the miner's career (13g9) ---------- through the planet kit (12zw): ranks, the foreman's board, Penny's shop, Olga's workshop, the panels of the smelter and the Great Drill, who says what, what to do next.
   Kept in mcS() = PW.S('mining'): drill 0..10 (the mine below reads it), met, fav {who: when}, fr {who: hearts}, gift {who:1}, plus what the other files keep there.
   Goods: MC_ORES (the mine's own list MN_ORE once it's there), MC_BARS (what the furnace makes: from, rank, colour), cut gems cut_<ore>, gears mgear, geodes geode. mcGood(id,{...}) makes a new one known to the bag. */
var MC_ORE0={coal:{n:'Coal',lv:1,worth:5,col:'#2e2c34'},iron:{n:'Iron ore',lv:1,worth:8,col:'#a8705a'},copper:{n:'Copper ore',lv:1,worth:9,col:'#d9773a'},crystal:{n:'Crystal',lv:1,worth:14,col:'#8fe0ff',gem:1},silver:{n:'Silver ore',lv:2,worth:18,col:'#cfd6e4'},amethyst:{n:'Amethyst',lv:2,worth:24,col:'#a06ae0',gem:1},gold:{n:'Gold ore',lv:2,worth:28,col:'#ffcf4a'},
  sapphire:{n:'Sapphire',lv:3,worth:45,col:'#3a6ae8',gem:1},ruby:{n:'Ruby',lv:3,worth:48,col:'#e8344a',gem:1},emerald:{n:'Emerald',lv:3,worth:52,col:'#2fb868',gem:1},diamond:{n:'Diamond',lv:4,worth:110,col:'#d8f6ff',gem:1},starstone:{n:'Starstone',lv:4,worth:260,col:'#ffe27a',gem:1}};
const mcDeep=typeof MN_ORE!=='undefined',MC_ORES=mcDeep?MN_ORE:MC_ORE0,MC_PICK={coal:0,iron:0,copper:0,crystal:0,silver:1,amethyst:1,gold:1,sapphire:2,ruby:3,emerald:3,diamond:4,starstone:5};
var MC_BARS={bcopper:{n:'Copper bar',from:{copper:3,coal:1},w:64,r:1,c:0xd9773a},biron:{n:'Iron bar',from:{iron:3,coal:1},w:60,r:2,c:0x8a929c},bsteel:{n:'Steel bar',from:{iron:3,coal:3},w:92,r:4,c:0x6f86a8},bsilver:{n:'Silver bar',from:{silver:3,coal:1},w:112,r:5,c:0xdfe6f0},bgold:{n:'Gold bar',from:{gold:3,coal:1},w:165,r:6,c:0xffc93a}};
const mcHex=c=>typeof c==='string'?c:'#'+c.toString(16).padStart(6,'0'),mcSv=d=>`<svg viewBox="0 0 32 32" width="1em" height="1em" style="font-size:1.15em" aria-hidden="true"><g stroke="#14112b" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
const mcMix=(c,k)=>'#'+new THREE.Color(c).lerp(new THREE.Color(k>0?0xffffff:0x14112b),Math.abs(k)).getHexString();
var MC_IC={bar:c=>mcSv(`<path d="M3 22l4-9h18l4 9z" fill="${c}"/><path d="M7 13l3-5h12l3 5z" fill="${mcMix(c,.45)}"/><path d="M10 18h8" stroke="#fff" fill="none"/>`),
  cut:c=>mcSv(`<path d="M3.500 13L9 5.500h14l5.500 7.500L16 28z" fill="${c}"/><path d="M9 5.500L12 13h8l3-7.500z" fill="${mcMix(c,.55)}"/><path d="M3.500 13H12l4 15 4-15h8.500" fill="none"/>`),
  ore:c=>mcSv(`<path d="M4 21l3-10 8-5 9 3 5 9-4 8-11 1z" fill="#8d8494"/><path d="M11 12l4-2 3 4-4 3zM19 18l4-2 2 4-4 2zM9 20l3-1 2 3-3 2z" fill="${c}"/>`),
  gem:c=>mcSv(`<path d="M9 27L6 13l5-9 5 7 4-6 6 9-3 13z" fill="${c}"/><path d="M11 4l1 13-3 10M20 5l-1 12 4 10" fill="none"/>`),
  gear:mcSv('<path d="M14 3h4l1 4 3 1 3.500-2 3 3-2 3.500 1 3 .5 0v4l-4 1-1 3 2 3.500-3 3-3.500-2-3 1-1 4h-4l-1-4-3-1-3.500 2-3-3 2-3.500-1-3-3-1v-4l4-1 1-3-2-3.500 3-3 3.500 2 3-1z" fill="#c08a4a" transform="translate(.7 .3) scale(.95)"/><circle cx="16" cy="16.500" r="4.500" fill="#fff7e4"/>'),
  geode:mcSv('<path d="M4 18C4 9 10 4 17 4s11 6 11 13-6 11-13 11S4 25 4 18z" fill="#8a7a72"/><path d="M10 18c0-5 3-8 7-8s6 3 6 7-3 6-7 6-6-1-6-5z" fill="#a06ae0"/><path d="M13 18l3-4 3 3-2 3z" fill="#e8d0ff"/>'),
  drill:mcSv('<path d="M8 4h16v7H8z" fill="#e4574a"/><path d="M10 11h12l-1 5H11z" fill="#cfd6e4"/><path d="M11 16h10l-5 13z" fill="#ffd84a"/><path d="M12.500 20l7-2M14 24l4-1.500" fill="none"/>'),
  helmet:mcSv('<path d="M5 21c0-9 5-14 11-14s11 5 11 14z" fill="#ffd84a"/><path d="M3 21h26v4H3z" fill="#ffb03a"/><circle cx="16" cy="13" r="4" fill="#fff"/>'),
  lamp:mcSv('<path d="M10 11h12v14H10z" fill="#ffe890"/><path d="M8 25h16v4H8zM9 11l3-5h8l3 5z" fill="#6a7480"/><path d="M12 6c0-5 8-5 8 0" fill="none"/>'),
  boots:mcSv('<path d="M8 4h9v14l9 4v6H8z" fill="#a8643a"/><path d="M8 24h18M8 8h9" fill="none"/>'),
  dyn:mcSv('<path d="M7 12h5v16H7zM13.500 12h5v16h-5zM20 12h5v16h-5z" fill="#e4574a"/><path d="M6 18h20" stroke-width="3.500"/><path d="M16 12c0-5 4-3 5-8" fill="none"/>'),
  pack:mcSv('<path d="M8 10c0-8 16-8 16 0v18H8z" fill="#c07a3a"/><path d="M11 17h10v7H11z" fill="#e0a45a"/><path d="M12 6V3h8v3" fill="none"/>'),
  fire:mcSv('<path d="M16 3c2 6 9 8 9 16a9 9 0 0 1-18 0c0-4 3-5 3-9 3 1 4 3 4 5 2-3 3-7 2-12z" fill="#ff8a3a"/><path d="M16 27c-3 0-4.500-2-4.500-4.500S14 19 16 16c2 3 4.500 4 4.500 6.500S19 27 16 27z" fill="#ffe27a"/>'),
  bowl:mcSv('<path d="M3 15h26c0 8-5 12-13 12S3 23 3 15z" fill="#e4574a"/><path d="M4 15c2-4 22-4 24 0z" fill="#c07a3a"/><path d="M11 9c-2-2 2-3 0-5M17 9c-2-2 2-3 0-5" fill="none"/>'),
  bone:mcSv('<path d="M8 12c-5-1-5-7-1-7 0-4 6-3 6 1l7 9c5-1 8 3 5 6 1 4-5 5-7 1z" fill="#fff7e4" transform="translate(1 2)"/>'),
  map:mcSv('<path d="M4 7l8-3 8 3 8-3v21l-8 3-8-3-8 3z" fill="#f2dca8"/><path d="M8 20c3-6 6 2 10-5M20 12l5 5M25 12l-5 5" fill="none" stroke="#c8382a"/>'),
  cards:mcSv('<path d="M6 9l11-4 6 17-11 4z" fill="#fff"/><path d="M13 13l2-1 1 3-2 1z" fill="#e4574a"/>'),
  heart:mcSv('<path d="M16 27C6 20 3 15 4.500 10 6 5 13 4 16 10c3-6 10-5 11.500 0C29 15 26 20 16 27z" fill="#ff6f86"/>')};
Object.assign(PW.IC,{mcgear:MC_IC.gear,mcgeode:MC_IC.geode,mcdrill:MC_IC.drill,mchelm:MC_IC.helmet,mclamp:MC_IC.lamp,mcboots:MC_IC.boots,mcdyn:MC_IC.dyn,mcpack:MC_IC.pack,mcfire:MC_IC.fire,mcbowl:MC_IC.bowl,mcbone:MC_IC.bone,mcmap:MC_IC.map,mccards:MC_IC.cards,mcheart:MC_IC.heart});
/* ---- goods the bag didn't know ---- */
var MC_GOOD={};
function mcGood(k,o){MC_GOOD[k]=o;if(!INV.some(x=>x[0]===k))INV.push([k,o.n]);if(!HOT_ORDER.includes(k))HOT_ORDER.push(k);if(!RESN[k])RESN[k]=o.pl||o.n.toLowerCase()+'s';if(!RES1[k])RES1[k]=o.n.toLowerCase();if(ITEM_WORTH[k]==null)ITEM_WORTH[k]=o.w||1;if(!ICON[k])ICON[k]=o.ic;if(profile.res[k]==null)profile.res[k]=0;}
for(const k in MC_ORES){const q=MC_ORES[k];mcGood(k,{n:q.n,pl:q.n.toLowerCase(),w:q.worth,ic:(q.gem?MC_IC.gem:MC_IC.ore)(mcHex(q.col)),sh:q.gem?'gem':'ore',c:new THREE.Color(q.col).getHex()});if(q.gem)mcGood('cut_'+k,{n:'Cut '+q.n.toLowerCase(),pl:'cut '+q.n.toLowerCase().replace(/s$|y$/,m=>m==='y'?'ie':'')+'s',w:Math.round(q.worth*2.3),ic:MC_IC.cut(mcHex(q.col)),sh:'cut',c:new THREE.Color(q.col).getHex()});}
for(const k in MC_BARS)mcGood(k,{n:MC_BARS[k].n,w:MC_BARS[k].w,ic:MC_IC.bar(mcHex(MC_BARS[k].c)),sh:'bar',c:MC_BARS[k].c});
mcGood('mgear',{n:'Gear',w:110,ic:MC_IC.gear,sh:'gear',c:0xc08a4a});mcGood('geode',{n:'Geode',w:55,ic:MC_IC.geode,sh:'geode',c:0x8a7a72});
{const l0=lhMake;lhMake=function(k){const o=MC_GOOD[k];if(!o)return l0(k);const r0=l0(k);if(r0)return r0;const g=new THREE.Group(),m=(geo,c,x=0,y=0,z=0)=>{const q=new THREE.Mesh(geo,toonMat(c));q.position.set(x,y,z);q.castShadow=true;g.add(q);return q;};
  if(o.sh==='bar'){const q=m(new THREE.CylinderGeometry(.105,.15,.10,4,1).rotateY(Math.PI/4),o.c);q.scale.set(1.9,1,.85);}else if(o.sh==='cut'){m(new THREE.CylinderGeometry(.085,.15,.06,8),o.c,0,.03);m(new THREE.ConeGeometry(.15,.17,8).rotateX(Math.PI),o.c,0,-.085);}
  else if(o.sh==='gear'){m(new THREE.TorusGeometry(.12,.04,8,20),o.c);for(let i=0;i<8;i++){const a=i*Math.PI/4,q=m(new THREE.BoxGeometry(.07,.07,.075),o.c,Math.cos(a)*.17,Math.sin(a)*.17,0);q.rotation.z=a;}}
  else if(o.sh==='gem'){for(const[x,h,r]of[[0,.34,.06],[.07,.24,.05],[-.08,.20,.05]]){const q=m(new THREE.CylinderGeometry(r,r,h,6),o.c,x,h/2-.12);m(new THREE.ConeGeometry(r,r*1.3,6),o.c,x,h-.12+r*.6);q.rotation.y=x*9;}}
  else{m(new THREE.IcosahedronGeometry(.16,1),o.sh==='geode'?o.c:0x8d8494);if(o.sh!=='geode')for(let i=0;i<5;i++){const a=i*1.9;m(new THREE.IcosahedronGeometry(.055,0),o.c,Math.cos(a)*.12,.09*Math.sin(i*2.3),Math.sin(a)*.12);}}
  return g;};}
/* ---- what can be had: by the pick and by how deep the drill has gone ---- */
const mcOpenLv=()=>{const d=mcS().drill|0;return CREATIVE||d>=10?4:d>=6?3:d>=3?2:1;},mcCan=k=>(MC_ORES[k].lv||1)<=mcOpenLv()&&(MC_PICK[k]||0)<=Math.max(PW.up('mining','pick'),CREATIVE||(profile.res.drill||0)>0?PW.up('mining','drill')+1:0);
const mcOreList=f=>Object.keys(MC_ORES).filter(k=>mcCan(k)&&(!f||f(MC_ORES[k],k))),mcBarList=()=>Object.keys(MC_BARS).filter(k=>PW.rank('mining')>=MC_BARS[k].r&&Object.keys(MC_BARS[k].from).every(mcCan)),mcW=k=>MC_GOOD[k].w;
const mcRnd=(r,L)=>L[Math.floor(r()*L.length)%L.length],mcRound=n=>n<20?Math.max(2,Math.round(n)):Math.round(n/5)*5;
/* a bigger share of the pay for what you hand over: what it would have brought, and the work */
const mcOrd=(k,n,min,f=1)=>{const q=PW.fair('mining',min),c=Math.round((mcW(k)*n+q.cr*.55)*f/10)*10;return{cr:c,pts:Math.round(q.pts*f/5)*5};};
const mcCount=(k,min)=>mcRound(PW.fair('mining',min).cr*.55/mcW(k));
/* ================= the career ================= */
const mcStage=n=>({ok:S=>(S.drill|0)>=n,needs:S=>[[`Great Drill: ${MC_DSTG[n].n}`,(S.drill|0)>=n]]});
PW.def('mining',{name:'Nugget Hollow',job:'Miner',acc:'#ffb23e',dark:'#4a2a1c',builds:1,star:7000,
 ranks:[{n:'Trainee',gets:['Copper bars']},{n:'Mucker',gets:['Iron bars','Gears'],pay:{cr:200}},{n:'Hewer',gets:['Gem wheel','First claim'],pay:{res:{geode:2}}},{n:'Blaster',gets:['Steel bars'],pay:{cr:900},...mcStage(1)},{n:'Smelter',gets:['Silver bars','Second claim'],pay:{res:{geode:3}}},
  {n:'Shift boss',gets:['Gold bars','Big orders'],pay:{cr:3000},...mcStage(3)},{n:'Gem master',gets:['Third claim'],pay:{res:{geode:5}}},{n:'Surveyor',gets:['Self-running furnace'],pay:{cr:8000},...mcStage(5)},{n:'Overseer',gets:['Fourth claim'],pay:{cr:12000}},{n:'Mine Baron',gets:['Top prices'],pay:{cr:30000,res:{geode:10}},...mcStage(7)}],
 onRank(r){mcCheer();},
 board:{who:"Mortimer's board",slots:5,take:3,tpl:[
  {id:'first',to:1,w:1e6,make:(r)=>({t:'Copper for the kettle',ic:'copper',need:{copper:6},pay:{cr:mcS().lent?220:320,pts:45}}),on:S=>!S.fst,start:(c,S)=>{S.fst=1;}},
  {id:'ore',w:3,make(r,k){const o=mcRnd(r,mcOreList()),n=Math.min(60,mcCount(o,3+r()*2));return{t:`${n} ${RESN[o]}`,ic:o,need:{[o]:n},pay:mcOrd(o,n,4)};}},
  {id:'mix',w:2,make(r,k){const L=mcOreList(),a=mcRnd(r,L),b=mcRnd(r,L.filter(x=>x!==a)),x=Math.min(40,mcCount(a,2)),y=Math.min(40,mcCount(b,2)),p=mcOrd(a,x,2.3),q=mcOrd(b,y,2.3);return{t:'Mixed cartload',ic:'crate',need:{[a]:x,[b]:y},pay:{cr:p.cr+q.cr,pts:p.pts+q.pts}};}},
  {id:'bars',w:3,make(r,k){const L=mcBarList(),b=mcRnd(r,L.slice(-3)),n=Math.max(3,Math.min(24,mcCount(b,4)));return{t:`${n} ${PW.many(n,RESN[b])}`,ic:b,need:{[b]:n},pay:mcOrd(b,n,5)};}},
  {id:'gears',r:2,w:1.5,make(r,k){const n=2+Math.floor(k*.7+r()*2);return{t:`${n} gears for the lift`,ic:'mgear',need:{mgear:n},pay:mcOrd('mgear',n,4)};}},
  {id:'gems',r:3,w:2,make(r,k){const o='cut_'+mcRnd(r,mcOreList(q=>q.gem).slice(-3)),n=Math.max(2,Math.min(10,mcCount(o,4)));return{t:`${n} ${RESN[o]}`,ic:o,need:{[o]:n},pay:mcOrd(o,n,5)};}},
  {id:'rush',r:2,w:1.6,make(r,k){const o=mcRnd(r,mcOreList()),n=Math.min(40,mcCount(o,3));return{t:`Rush: ${n} ${RESN[o]}`,ic:'time',need:{[o]:n},secs:300,pay:mcOrd(o,n,5,1.45)};}},
  {id:'big',r:6,w:.7,make(r,k){const b=mcRnd(r,mcBarList().slice(-2)),n=30+Math.floor(r()*5)*5;return{t:`Big order: ${n} ${PW.many(n,RESN[b])}`,ic:'crate',need:{[b]:n,mgear:8},pay:{cr:Math.round((mcW(b)*n*1.5+mcW('mgear')*12+PW.fair('mining',12).cr)/100)*100,pts:PW.fair('mining',34).pts,res:{geode:4}}};}},
  {id:'perf',w:1.4,make(r,k){const n=2+(k>4?1:0);return{t:`${n} perfect pours`,ic:'mcfire',key:'perfect',n,pay:PW.fair('mining',2.5*n)};}},
  {id:'crack',r:2,w:1,on:()=>(profile.res.geode||0)>1||PW.rank('mining')>=3,make(r,k){const n=2+Math.floor(r()*2);return{t:`Crack ${n} geodes`,ic:'geode',key:'geodes',n,pay:PW.fair('mining',2*n)};}},
  {id:'shine',r:3,w:1.2,make(r,k){const n=2+Math.floor(r()*2);return{t:`${n} perfect cuts`,ic:'cut_crystal',key:'percut',n,pay:PW.fair('mining',2*n)};}},
  {id:'dig',w:3,on:()=>mcDeep,make(r,k){const n=mcRound(20+k*5+r()*15);return{t:`Dig ${n} pieces of ore`,ic:'pickaxe',key:'ore',n,pay:PW.fair('mining',4)};}},
  {id:'clean',w:2,on:()=>mcDeep,make(r,k){const n=18+k*4;return{t:`Hit the sparkle ${n} times`,ic:'star',key:'clean',n,pay:PW.fair('mining',3)};}},
  {id:'veins',w:2,on:()=>mcDeep,make(r,k){const n=4+Math.floor(k/2);return{t:`Dig out ${n} whole veins`,ic:'mcdrill',key:'veins',n,pay:PW.fair('mining',4.5)};}},
  {id:'blast',r:4,w:1.3,on:()=>PW.n('mining','blasts')>0,make(r,k){const n=2+Math.floor(r()*2);return{t:`${n} blasts`,ic:'mcdyn',key:'blasts',n,pay:PW.fair('mining',4)};}},
  {id:'finds',r:2,w:1,on:()=>PW.n('mining','finds')>0,make(r,k){return{t:'Bring up a find',ic:'mcbone',key:'finds',n:1,pay:PW.fair('mining',5)};}},
  {id:'carts',r:3,w:1,on:()=>mcDeep,make(r,k){const n=1+(k>5?1:0);return{t:n>1?`${n} full carts`:'A full cart',ic:'crate',key:'carts',n,pay:PW.fair('mining',4.5*n)};}}]},
 ups:[{id:'pick',n:'Pickaxe',ic:'pickaxe',lv:[{t:'Copper, iron'},{t:'Silver, gold',cr:500,need:{bcopper:4}},{t:'Sapphire',cr:3000,need:{biron:8,mgear:2},r:3},{t:'Ruby, emerald',cr:9000,need:{bsteel:8,bsilver:3},r:5},{t:'Diamond',cr:26000,need:{bsteel:12,bgold:6},r:7},{t:'Starstone',cr:60000,need:{bgold:10,cut_diamond:3},r:9}]},
  {id:'pack',n:'Backpack',ic:'mcpack',lv:[{t:'40 ore'},{t:'55 ore',cr:350},{t:'70 ore',cr:1500,need:{biron:4},r:2},{t:'90 ore',cr:5000,need:{bsteel:4},r:4},{t:'110 ore',cr:14000,need:{bsteel:8,bsilver:4},r:6},{t:'130 ore',cr:36000,need:{bgold:6},r:8}]},
  {id:'lamp',n:'Lamp',ic:'mclamp',lv:[{t:'9 m'},{t:'12 m',cr:300,need:{bcopper:2}},{t:'15 m',cr:1800,need:{bcopper:6},r:3},{t:'19 m',cr:7000,need:{bsilver:3},r:5},{t:'24 m',cr:25000,need:{bsilver:6,cut_crystal:4},r:7}]},
  {id:'drill',n:'Hand drill',ic:'drill',lv:[{t:'Normal'},{t:'12% faster',cr:900,need:{mgear:2},r:2},{t:'24% faster',cr:4000,need:{mgear:4,bsteel:3},r:4},{t:'36% faster',cr:13000,need:{mgear:6,bsteel:8},r:6},{t:'48% faster',cr:40000,need:{mgear:10,bgold:4},r:8}]},
  {id:'helmet',n:'Helmet',ic:'mchelm',lv:[{t:'No protection'},{t:'40% less from rocks',cr:600,need:{biron:3},r:2},{t:'70% less from rocks',cr:4500,need:{bsteel:5},r:4},{t:'90% less from rocks',cr:16000,need:{bsteel:8,bgold:3},r:7}]},
  {id:'boots',n:'Boots',ic:'mcboots',lv:[{t:'Normal'},{t:'30% less from lava and steam',cr:700,need:{biron:3},r:2},{t:'55% less from lava and steam',cr:6000,need:{bsteel:6},r:5},{t:'80% less from lava and steam',cr:22000,need:{bsteel:10,bgold:3},r:7}]},
  {id:'dyn',n:'Dynamite',ic:'mcdyn',lv:[{t:'3 sticks',},{t:'5 sticks',cr:3500,r:4},{t:'8 sticks',cr:11000,r:6},{t:'12 sticks',cr:30000,r:8}]},
  {id:'cruc',n:'Crucible',ic:'mcfire',lv:[{t:'4 bars'},{t:'6 bars',cr:1200,need:{biron:4},r:2},{t:'9 bars',cr:8000,need:{bsteel:8,mgear:4},r:5},{t:'12 bars',cr:28000,need:{bsteel:14,mgear:8},r:7}]},
  {id:'auto',n:'Self-running furnace',ic:'mcfire',lv:[{t:'Not built'},{t:'A bar every 40 s',cr:20000,need:{bsteel:10,mgear:10},r:8},{t:'A bar every 25 s',cr:38000,need:{bgold:6,mgear:12},r:9},{t:'A bar every 15 s',cr:75000,need:{bgold:10,mgear:16,cut_emerald:4},r:10}]},
  {id:'wheel',n:'Gem wheel',ic:'cut_crystal',lv:[{t:'Normal'},{t:'Steadier',cr:2500,need:{bcopper:6,mgear:2},r:3},{t:'Very steady',cr:15000,need:{bsilver:6,mgear:6},r:6}]}],
 shop:{sell:[],buy:[{k:'pickaxe',n:1,p:180,has:()=>(profile.res.pickaxe||0)>0},{k:'coal',n:10,p:120},{k:'geode',n:1,p:420,r:3},{item:'mlantern',p:260},{item:'mrocks',p:180},{item:'mcart',p:900,r:2},{item:'mentrance',p:1800,r:4}]},
 stats:[{t:'Ore dug',key:'ore'},{t:'Bars',key:'bars'},{t:'Perfect pours',key:'perfect'},{t:'Gems cut',key:'cuts'},{t:'Geodes',key:'geodes'},{t:'Sold',key:'sold'}],
 tabs:[{id:'smelt',n:'Smelter',live:1,html:S=>mcSmeltTab(S),click:(f,a,S)=>mcSmeltPress(f,a,S)},{id:'drill',n:'Great Drill',html:S=>mcDrillTab(S),click:(f,a,S)=>{if(f==='mcrep')mcDrillPay();}}]});
/* what Penny buys: all that you have or once had */
function mcSellList(){const S=mcS(),seen=S.seen||(S.seen={}),L=[];for(const k in MC_GOOD){if((profile.res[k]||0)>0)seen[k]=1;if(seen[k])L.push({k,p:()=>Math.round(mcW(k)*(PW.rank('mining')>=10&&!CREATIVE?1.15:1)*(mcEv&&mcEv.id==='pay'?1.25:1)*10)/10});}L.sort((a,b)=>(profile.res[b.k]>0)-(profile.res[a.k]>0)||mcW(a.k)-mcW(b.k));return L;}
function mcOpen(tab,o){PW.W.mining.shop.sell=mcSellList();PW.open('mining',tab,o);}
{const o0=PW.open;PW.open=function(w,...a){if(w==='mining')PW.W.mining.shop.sell=mcSellList();return o0(w,...a);};}
/* ---- paying at a bench of ours ---- */
const mcCanPay=q=>(CREATIVE||(state.credits||0)>=(q.cr||0))&&(!q.need||have(q.need));
function mcPay(q){if(!mcCanPay(q))return false;if(!CREATIVE&&q.cr)state.credits-=q.cr;if(q.need)needPay(q.need);PW.save();mcBag();return true;}
function mcBag(){try{renderInv();hotSig='';renderHot();commit();}catch(e){}}
function mcGet(o,p){PW.give(o,'mining',p);mcBag();}
/* ================= the panel of the Great Drill ================= */
function mcDrillTab(S){const n=S.drill|0,far=PW.P.far;return`<div class="pw1"><ul>${MC_DSTG.slice(1).map((q,i)=>{const k=i+1,on=k<=n,nx=k===n+1;return`<li class="${on?'':nx?'now':'lk'}"><i class="pwR">${k}</i><div><b>${esc(q.n)}</b><p>${q.lv?PW.chip(on?PW.IC.ok:PW.IC.lock,'Opens '+q.lv,'nd'):''}${on?'':PW.costChips(q)}</p></div><nav>${on?`<i class="pwI">${PW.IC.ok}</i>`:nx?PW.btn('mcrep','Repair',{c:'go',off:far||!mcCanPay(q)}):''}</nav></li>`;}).join('')}</ul></div>`;}
function mcDrillPay(){const S=mcS(),n=(S.drill|0)+1,q=MC_DSTG[n];if(!q||!mcPay(q))return;PW.close();mcDrillNext(k=>{PW.card({t:'The Great Drill',n:q.n,sub:`${k} of 10`,gets:q.lv?[q.lv+' is open']:[],ic:'mcdrill',acc:'#ffb23e',big:!!q.lv});PW.pts('mining',30+k*k*14);PW.count('mining','repairs');});}
/* ================= the smelter's panel: what goes in ================= */
const mcCruc=()=>[4,6,9,12][PW.up('mining','cruc')],mcFit=k=>{const F=MC_BARS[k].from;let n=mcCruc();if(!CREATIVE)for(const q in F)n=Math.min(n,Math.floor((profile.res[q]||0)/F[q]));return n;};
function mcSmeltTab(S){const r=PW.rank('mining'),far=PW.P.far,au=PW.up('mining','auto'),A=S.auto||{};let h=`<div class="${au?'pw2':'pw1'}"><section><h3>Furnace <small>${mcCruc()} bars at a time</small></h3><ul>${Object.keys(MC_BARS).map(k=>{const b=MC_BARS[k],n=mcFit(k),lk=b.r>r;return`<li class="${lk?'lk':''}"><i class="pwI">${ICON[k]}</i><div><b>${esc(b.n)}</b><p>${Object.entries(b.from).map(([q,m])=>PW.chip(ICON[q],`${CREATIVE?'':(profile.res[q]||0)+' / '}${m}`,!CREATIVE&&(profile.res[q]||0)<m?'no':'')).join('')}</p></div><nav>${lk?PW.chip(PW.IC.lock,'Rank '+b.r):PW.btn('mcpour:'+k,n>0?`Smelt ${n}`:'Smelt',{c:'go',off:far||n<1})}</nav></li>`;}).join('')}</ul></section>`;
 if(au){const lim=40;h+=`<section><h3>Self-running <small>${['','40','25','15'][au]} s a bar</small></h3><ul><li><i class="pwI">${ICON[A.k||'bcopper']}</i><div><b>${A.n||0} to go</b>${PW.bar(A.n||0,lim)}<p>${PW.chip(ICON[A.k||'bcopper'],(A.out||0)+' done')}</p></div><nav>${PW.btn('mctake','Take',{c:'go',off:far||!(A.out>0)})}</nav></li>${Object.keys(MC_BARS).map(k=>{const n=Math.min(10,mcFitN(k,10),lim-(A.k===k?A.n||0:0)),busy=(A.n>0||A.out>0)&&A.k!==k;return`<li><i class="pwI">${ICON[k]}</i><div><b>${esc(MC_BARS[k].n)}</b></div><nav>${PW.btn('mcload:'+k,'Load '+Math.max(1,n),{off:far||busy||n<1})}</nav></li>`;}).join('')}</ul></section>`;}
 return h+'</div>';}
const mcFitN=(k,n)=>{if(!CREATIVE)for(const q in MC_BARS[k].from)n=Math.min(n,Math.floor((profile.res[q]||0)/MC_BARS[k].from[q]));return n;},mcNeed=(k,n)=>{const o={};for(const q in MC_BARS[k].from)o[q]=MC_BARS[k].from[q]*n;return o;};
function mcSmeltPress(f,k,S){if(f==='mcpour'){const n=mcFit(k);if(n<1||MC_BARS[k].r>PW.rank('mining'))return;PW.close();mcSmelt(k,n);}
 else if(f==='mcload'){const A=S.auto||(S.auto={k,n:0,out:0,t:0});if((A.n>0||A.out>0)&&A.k!==k)return;const n=Math.min(10,mcFitN(k,10),40-(A.k===k?A.n||0:0));if(n<1||!mcPay({need:mcNeed(k,n)}))return;A.k=k;A.n=(A.n||0)+n;try{sample('foley-wood-slide',{g:.4});}catch(e){}}
 else if(f==='mctake'){const A=S.auto;if(A&&A.out>0){const n=A.out;A.out=0;PW.count('mining','bars',n);mcGet({res:{[A.k]:n}});try{sample('mechanical-lock-heavy',{g:.4});}catch(e){}}}}
/* ================= talk ================= each: lines by turn; ask = what they'd like (once in 25 minutes): need, pay, thanks */
const MC_SAY={
 foreman:{l:['A miner never quits. He just digs in.','I run a tight ship. Well, a tight hole.','Watch the pit. It has a way of being there.','My bowler has seen three cave-ins. It winced at none.'],ask:{need:{coal:8},t:'My office stove is cold',ty:'Toasty. Good work.'}},
 assayer:{l:['Everything has a price. Yours is on the scale.','Gold is a feeling, dear. A heavy one.','Buy low, sell high, wash hands.','Prices change overnight. So does my hair.'],ask:{need:{crystal:2},t:'Two crystals for my window',ty:'Look at that sparkle!'}},
 smith:{l:['Bring me metal. I bring the noise.','If it bends, it\'s not finished.','I sneezed once. Made a horseshoe.','Hot? This is a cold day.'],ask:{need:{biron:3},t:'I\'m short of iron bars',ty:'Ha! Now we hammer.',r:2}},
 cole:{l:['Red is warm. Yellow is right. White is running.','Keep the bellows breathing, like a sleepy cow.','My eyebrows? Somewhere in bar number nine.','Pour slow. Swear quietly.'],ask:{need:{coal:12},t:'The furnace is hungry',ty:'She says thank you. Crackle.'}},
 cook:{l:['Stew today. Stew yesterday. Bold plans for tomorrow.','Nobody leaves thin. Nobody leaves fast, either.','The secret is love. And a boot, for body.','Eat first, dig later.'],ask:{need:{food:4},t:'My pot needs something fresh',ty:'In it goes! Don\'t look.'}},
 curator:{l:['This creature lived two million years. Then I dropped it.','Do not lick the exhibits. Again.','Every bone tells a story. This one says "ow".','History is just very slow gossip.'],ask:{need:{geode:1},t:'A geode, for science',ty:'Marvellous. I shall name it Geoff.'}},
 grandpa:{l:['I once found a nugget so big I live behind it.','In my day we dug uphill. Both ways.','I fought a worm for this harmonica. It played better.','Lost my lucky map. Four times. Same map.'],ask:{need:{copper:5},t:'Some copper for my teeth',ty:'Heh! Shiny again.'}},
 tilda:{l:['Lift goes down. Lift comes up. Mostly in that order.','That rattle is normal. This rattle is not.','I oiled everything. Even lunch.','One more gear and she\'ll hum.'],ask:{need:{mgear:1},t:'Got a spare gear?',ty:'Listen to that hum!',r:2}},
 soapy:{l:['You could plant potatoes behind those ears.','Hot water! Second use today, nearly clean.','I found a miner in the drain once. Nice fellow.','Scrub, rinse, regret nothing.'],ask:{need:{leaves:6},t:'Leaves, for the bath water',ty:'Mmm. Forest.'}},
 _:{l:['Dig, dig, sandwich, dig.','I named my pick Susan.','Is it lunch? Tell me it\'s lunch.','I saw daylight today. Overrated.','You\'re tall. That must hurt down there.','I dug left once. Big mistake.','My cousin is a worm. By marriage.','Shh. I\'m on a break from my break.']}};
const MC_NAME=N=>N.n;
function mcTalk(N){if(!N||N.gone)return;const S=mcS(),D=MC_SAY[N.id]||MC_SAY._,A=[],id=N.id,say=(l,a)=>{N.tk=1;PW.say('mc_'+id,N.n,l,a,{pitch:N.p,end(){N.tk=null;}});},bye=['See you',()=>{N.tk=null;}],go=f=>()=>{N.tk=null;f();};
 S.ln=S.ln||{};const i=S.ln[id]=((S.ln[id]??-1)+1)%D.l.length;let L=[D.l[(i+(D.l===MC_SAY._.l?N.i*3:0))%D.l.length]];
 /* no pickaxe? he lends his spare, and it comes off the first pay */const lend=id==='foreman'&&!CREATIVE&&!S.lent&&!(profile.res.pickaxe>0)&&!(profile.res.drill>0)?()=>{S.lent=1;for(const c of[...S.k.b.off,...S.k.b.got])if(c.tp==='first'&&c.pay&&c.pay.cr>100)c.pay.cr-=100;mcGet({res:{pickaxe:1}});}:null;
 if(id==='foreman'&&!S.met){S.met=1;PW.save();if(lend){say(['Fresh paws! Mortimer Digby, foreman of Nugget Hollow.','That rusty giant over the pit is the Great Drill. It has slept for thirty years.','No pickaxe? Take my spare. It comes off your first pay.'],[['Take the pickaxe',go(()=>{lend();mcOpen('contracts');})]]);return;}say(['Fresh paws! Mortimer Digby, foreman of Nugget Hollow.','That rusty giant over the pit is the Great Drill. It has slept for thirty years.','Dig ore, make bars, wake it up. The board is right outside.'],[['Show me the board',go(()=>mcOpen('contracts'))],bye]);return;}
 /* full hands: he takes it from you straight away */if(id==='foreman'&&!CREATIVE){const C=S.k.b.got.filter(c=>c.need&&PW.prog('mining',c)[0]>=PW.prog('mining',c)[1]);if(C.length){for(const c of C)PW.hand('mining',c);N.re={act:'cheer',t:1.4};say([mcPick(['Good ore. Good miner.','Right on time. Or late. Who counts.','Heavy! I like heavy.','That goes straight to the pile.'])],[['Contracts',go(()=>mcOpen('contracts'))],bye]);return;}}
 if(N.act==='lie'||N.act==='doze'&&N.sit!=null)L=['Zzz… five more minutes… zzz…'];
 const q=D.ask,f=S.fav||(S.fav={}),rdy=q&&(q.r||1)<=PW.rank('mining')&&Date.now()-(f[id]||0)>15e5;
 if(lend)A.push(['Borrow your pickaxe',()=>{lend();N.tk=null;}]);
 if(rdy){const k=Object.keys(q.need)[0],h=CREATIVE||(profile.res[k]||0)>=q.need[k];if(h)A.push([`Here: ${q.need[k]} ${RESN[k]}`,()=>{if(!mcPay({need:q.need})){N.tk=null;return;}f[id]=Date.now();S.fr=S.fr||{};const n=S.fr[id]=Math.min(5,(S.fr[id]||0)+1),P=PW.fair('mining',1.6);mcGet({cr:P.cr,pts:P.pts});PW.count('mining','favours');bolShot('bol-cheer',N.p,20,.2,1.3);
    let end=null;if(n===5&&!(S.gift||(S.gift={}))[id]){S.gift[id]=1;const G=MC_GIFT[id]||{res:{geode:3}};end=()=>{mcGet(G);PW.card({t:N.n,n:'Best friends',sub:'5 of 5 hearts',ic:'mcheart',acc:'#ff9ab0',gets:mcSays(G)});};}
    N.re={act:'cheer',t:1.6};say([q.ty+' '+(n<5?`(${n} of 5 hearts)`:'You\'re family now.')],[['Any time',()=>{N.tk=null;if(end)end();}]]);}]);L.push(`${q.t}. ${q.need[k]} ${RESN[k]}?`);}
 const at={foreman:['Contracts',()=>mcOpen('contracts')],assayer:['Sell and buy',()=>mcOpen('shop')],smith:['Workshop',()=>mcOpen('ups')],cole:['Smelt something',()=>mcOpen('smelt')],cook:['A bowl of stew',()=>mcStew()],curator:['Collection',()=>mcOpen('album')],tilda:['The Great Drill',()=>mcOpen('drill',{far:1})],grandpa:['Tell me a story',()=>mcTale(N)],soapy:typeof mcBathe==='function'?['A hot bath',()=>mcBathe()]:null}[id];
 if(at&&at[1])A.push([at[0],go(at[1])]);A.push(bye);say(L,A);}
const MC_GIFT={foreman:{item:{mcart:1}},assayer:{res:{cut_crystal:4}},smith:{res:{mgear:4}},cole:{res:{bsteel:6}},cook:{res:{food:20}},curator:{res:{geode:4}},grandpa:{res:{gold:12}},tilda:{res:{mgear:5}},soapy:{res:{geode:2}}};
const mcSays=o=>{const L=[];if(o.cr&&!CREATIVE)L.push('₵'+fmt(o.cr));for(const k in o.res||{})L.push(o.res[k]+' '+PW.many(o.res[k],RESN[k]));for(const t in o.item||{})L.push(ITEM_BY[t].name);return L;};
/* Grandpa's tales: a true end is a map (13g9c) */
const MC_TALE=[['I dug for forty days. On the forty-first I found my own hat.','I was wearing it.'],['There was a gold vein as long as a train.','It was a train.'],['A giant worm asked me the way to the Heart.','I sent it left. Nobody goes left.'],['We had no lamps then. We held up the shiniest miner.','I was very handsome.'],['The Great Drill once sneezed.','That\'s the pit.']];
function mcTale(N){const S=mcS();S.tl=((S.tl??-1)+1)%MC_TALE.length;N.tk=1;const L=[...MC_TALE[S.tl]];const m=typeof mcMapGive==='function'&&mcMapGive(1);if(m)L.push('Here, my map. X marks the spot. Or lunch.');PW.say('mc_grandpa',N.n,L,m?[['Give me that map',()=>{N.tk=null;mcMapGive();}]]:null,{pitch:N.p,end(){N.tk=null;}});}
/* nobody waits for ever when a talk is cut off */
MC.life.push(()=>{if(!dlg)for(const N of MCW.L)if(N.tk)N.tk=null;});
/* ================= places to use ================= */
const mcSp=(k,h=.9)=>{const s=mcSpot(k);return s?(s.u||(s.u=mcV(s.x+Math.sin(s.a)*.55,s.z+Math.cos(s.a)*.55,s.y+h))):null;},mcOK=()=>MC.on&&MC.done&&!MW.inT;
/* no wall between you and it: looked at over counters and desks, four times a second for each thing near you */
function cmpSeen(p,o){if(!p||!fp)return false;const e=_cmpA.copy(fp.p).multiplyScalar(R+fp.y+1.5),l=e.distanceTo(p);if(l>5)return true;const t=performance.now();if(o.st>t-250&&o.st<=t)return o.sv;o.st=t;const q=_cmpB.copy(p),h=q.length()-R-fp.y;if(h<1.4)q.setLength(R+fp.y+1.4);q.sub(e);const n=q.length();return o.sv=n<.7||mcRay(e,q.divideScalar(n),n-.45)>=n-.45;}
const _cmpA=new THREE.Vector3(),_cmpB=new THREE.Vector3(),cmpSeeO={};
/* where the mark for a place indoors stands while you can't see in: at the way in (the first corner on the moles' own way from you that sees it) */
const cmpWayO={};function cmpDoorTo(p,h=1.7){const o=cmpWayO,t=performance.now();if(!fp||!MC.nav)return p;const a=mcXZ(fp.p),b=mcXZ(_cmpA.copy(p).normalize());if(o.t>t-600&&o.t<=t&&o.k===b.join())return o.p||p;o.t=t;o.k=b.join();o.p=null;
  const G=MC.nav,W=navWay(G,a[0],a[1],b[0],b[1]);if(!W||W.length<2)return p;const see=q=>{const e=mcV(q[0],q[1],mcFloorY(q[0],q[1])+1.6),d=p.clone().setLength(Math.max(p.length(),e.length())).sub(e),n=d.length();return n<.8||mcRay(e,d.divideScalar(n),n-.7)>=n-.7;};if(see(a))return p;const q=W.find(q=>Math.hypot(q[0]-b[0],q[1]-b[1])<6&&see(q));return o.p=q?mcV(q[0],q[1],mcFloorY(q[0],q[1])+h):p;}
const mcPlace=(id,k,h,t,a,use,r=1.7,on)=>PW.spot('mining',{id,at:()=>mcSp(k,h),r,t,a,use,on:()=>mcOK()&&(!on||on())&&cmpSeen(mcSp(k,h),cmpSeeO[id]||(cmpSeeO[id]={}))});
PW.spot('mining',{id:'mole',r:2.8,at:()=>{const N=mcNearMole();return N?mcV(N.x,N.z,(N.y||0)+(N.act==='lie'?.5:1.12*N.sc)):null;},t:()=>mcNearMole()?.n||'',a:'Talk',use:()=>mcTalk(mcNearMole()),on:()=>mcOK()&&!!mcNearMole()});
/* the one you face, near enough to talk over a desk */
/* the parked rocket stands on the pad at (0, 12): nobody is spoken to through it */function mcByRkt(me,x,z){const rx=-me[0],rz=12-me[1],l=x*x+z*z||1,k=(rx*x+rz*z)/l;return k>0&&k<1&&Math.hypot(rx-x*k,rz-z*k)<.95;}
function mcNearMole(){let b=null,bs=1e9;const me=mcXZ(fp.p),f=mcXZ(_mnmA.copy(fp.p).addScaledVector(fp.f,.05).normalize()),fx=(f[0]-me[0])/3.5,fz=(f[1]-me[1])/3.5;for(const N of MCW.L){if(N.gone||N.act==='dive'||N.act==='rise'||N.ld>2.8)continue;const x=N.x-me[0],z=N.z-me[1],l=Math.hypot(x,z)||1,q=l-1.6*(x*fx+z*fz)/l;if(q<bs&&!mcByRkt(me,x,z)&&cmpSeen(mcV(N.x,N.z,(N.y||0)+1.2),N.sn||(N.sn={}))){bs=q;b=N;}}return b;}
const _mnmA=new THREE.Vector3();
mcPlace('board','board',1.5,"Mortimer's board",'Contracts',()=>mcOpen('contracts'),2.2);mcPlace('shop','assay',1.0,'Assay office','Sell and buy',()=>mcOpen('shop'),1.8);mcPlace('work','bench',.9,'Workshop','Upgrades',()=>mcOpen('ups'));mcPlace('smelt','furnace',1.0,'Furnace','Smelt',()=>mcOpen('smelt'),2);
mcPlace('drill','drill',1.0,'The Great Drill',()=>(mcS().drill|0)<10?'Repair':'Look',()=>mcOpen('drill'),2.2);
/* ================= what to do next ================= */
PW.goal('mining',[{id:'met',t:'Meet the foreman',s:'The mole in the black bowler hat',done:()=>mcS().met,pts:10},
 {id:'take',t:'Take a contract',s:"Mortimer's board",done:()=>mcS().k.b.got.length>0||PW.n('mining','contracts')>0,pts:10},
 {id:'ore',t:'Ride down the shaft',s:'The lift under the big wheel',done:()=>MW.inT&&MN.lv>0||PW.n('mining','ore_copper')>0||PW.n('mining','contracts')>0,pts:15},
 {id:'job',t:'Hand in a contract',s:"Mortimer's board",done:()=>PW.n('mining','contracts')>0,pts:15},
 {id:'pour',t:'Make copper bars',s:()=>CREATIVE||profile.res.coal?'At the smelter: 3 copper and 1 coal a bar':'First some coal: black lumps in the mine',done:()=>PW.n('mining','bars')>0,pts:20},
 {id:'rep',t:'Repair the Great Drill',s:'The sign at the edge of the pit',done:()=>(mcS().drill|0)>=1,pts:30},
 {id:'up',t:'Upgrade a tool',s:"Olga's workshop",done:()=>PW.n('mining','ups')>0,pts:20},
 {id:'lv2',t:'Drill down to Level 2',s:'Three repairs',n:()=>[Math.min(3,mcS().drill|0),3],done:()=>(mcS().drill|0)>=3,pts:60}]);
/* underground, what's on your back counts too */{const p0=PW.prog;PW.prog=(w,c)=>{if(w!=='mining'||!c.need||CREATIVE||!MW.inT)return p0(w,c);const P=mnPack();let h=0,n=0;for(const k in c.need){const q=c.need[k];n+=q;h+=Math.min(q,(c.in&&c.in[k]||0)+(profile.res[k]||0)+(P[k]||0));}return[h,n];};}
const MC_GOAL={met:['desk','paper'],take:['board','paper'],ore:['lift','pickaxe'],job:['board','paper'],pour:['furnace','mcfire'],rep:['drill','mcdrill'],up:['bench','hammer']};
PW.mark('mining',()=>{if(!mcOK()||MCG.on)return null;const S=mcS(),L=[],g=S.k.g;let n=null;for(const k in MC_GOAL)if(!g[k]&&!(k==='gem1'||k==='claim'?PW.rank('mining')<3:k==='lv2')){n=k;break;}if(n&&!CREATIVE){const q=MC_GOAL[n==='pour'&&!profile.res.coal?'ore':n==='ore2'&&PW.up('mining','pick')<1&&PW.up('mining','drill')<1?'up':n],p=n==='met'&&MCW.by.foreman?MCW.by.foreman:null,a=p?mcV(p.x,p.z,(p.y||0)+1.35):q&&mcSp(q[0],1.7);if(a&&!(q[0]==='lift'&&fp&&a.clone().normalize().angleTo(fp.p)*R<3.2))L.push({at:cmpDoorTo(a),ic:q[1],edge:1});}
 if(!CREATIVE){const B=S.k.b;if(n!=='job'&&B.got.some(c=>c.need&&PW.prog('mining',c)[0]>=PW.prog('mining',c)[1])){const a=mcSp('board',1.9);if(a)L.push({at:a,ic:'paper',c:'#a5ec9a',edge:1});}const q=MC_DSTG[(S.drill|0)+1];if(q&&n!=='rep'&&mcCanPay(q)){const a=mcSp('drill',2);if(a)L.push({at:a,ic:'mcdrill',edge:1});}}
 for(const N of MCW.L){const q=MC_SAY[N.id]?.ask;if(!q||!S.met||N.gone||N.ld>16||N.ld<2.2||(q.r||1)>PW.rank('mining')||Date.now()-((S.fav||{})[N.id]||0)<15e5)continue;const k=Object.keys(q.need)[0];if((profile.res[k]||0)>=q.need[k])L.push({at:mcV(N.x,N.z,(N.y||0)+1.4),ic:'mcheart',c:'#ff9ab0',far:16});}return L;});
/* the furnace that keeps going: also counts the time you were away, up to two hours */
setInterval(()=>{if(!profile||!state||CREATIVE)return;const S=profile.pw&&profile.pw.mining,A=S&&S.auto,l=S?PW.up('mining','auto'):0;if(!A||!l||!(A.n>0)){if(A)A.t=Date.now();return;}const e=[0,40,25,15][l]*1e3;if(!A.t||Date.now()-A.t>72e5)A.t=Date.now()-Math.min(72e5,A.t?72e5:0);const n=Math.min(A.n,Math.floor((Date.now()-A.t)/e));if(n>0){A.n-=n;A.out=(A.out||0)+n;A.t+=n*e;PW.save();}},5000);
