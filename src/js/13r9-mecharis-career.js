/* ---------- the Automator's career, orders, and what the Great Clockwork is given (13r9) ----------
   PW.def('mecharis'): ten ranks from Oil Boy to Master of Machines, the board of orders, the Clockwork's own page.
   Orders (MCORD): made from the goods you can make at your rank (MCF_GOODS[k].r), so that they pay about 2.2 times what the goods are worth: one good · a mix · rush (clock) · bulk · rate (so many a minute, held for some minutes; mcfRate). Goods come by hand (board, hatch) or by belt.
   Hatches: brass mouths where a belt may end. mcrHatches() → [{where:'clock'|'ship', p, f, r}] · mcrWant(where) → {good: still wanted} ('orders' = your orders only, what goes in by hand at the hatch; 'ship' = orders, then the ships of 13r9a) · mcrTake(where, good, n) → how many were taken (counted and paid here).
   The Clockwork: S.phase 0..10, S.cin {good: n given for the next phase}. When a phase is full nothing happens by itself: the lever beside the hatch glows, you pull it (mcrLever), the film is 13r9c. The tenth is wound with the key at the back. */
const MCACC='#e8a03c';
const mcrPh=()=>MCF_PHASES[mcrS().phase||0];
function mcrLeft(){const S=mcrS(),q=mcrPh(),o={};if(!q)return o;const c=S.cin||{};for(const k in q.need){const l=q.need[k]-(c[k]||0);if(l>0)o[k]=l;}return o;}
const mcrFull=()=>!!mcrPh()&&!Object.keys(mcrLeft()).length;
const mcrOpenK=k=>CREATIVE||(MCF_GOODS[k]?.r||1)<=PW.rank('mecharis');
/* orders you have that want goods */
const mcrOrd=()=>PW.active('mecharis').filter(c=>c.need);
function mcrWant(w){if(w==='clock')return mcrLeft();const o={};if(w!=='clock')for(const c of mcrOrd())for(const k in c.need){const l=c.need[k]-(c.in&&c.in[k]||0);if(l>0)o[k]=(o[k]||0)+l;}return o;}
function mcrTake(w,k,n){n=Math.floor(n);if(!(n>0))return 0;const S=mcrS();if(w==='clock'){const l=mcrLeft()[k]||0,q=Math.min(l,n);if(!q)return 0;const c=S.cin||(S.cin={});c[k]=(c[k]||0)+q;PW.count('mecharis','clockin',q);PW.save();if(mcrFull())mcrReady();else if(CLK.g&&MEC.on){CLK.gulp=1;}return q;}
 let left=n;for(const c of mcrOrd()){if(!left)break;const h=c.in||(c.in={}),l=(c.need[k]||0)-(h[k]||0),q=Math.min(l,left);if(!(q>0))continue;h[k]=(h[k]||0)+q;left-=q;PW.count('mecharis','shipped',q);if(Object.keys(c.need).every(g=>(h[g]||0)>=c.need[g])){/* the kit finishes what needs nothing any more */c.had=c.need;delete c.need;c.n=1;c.x=1;}}
 if(left<n)PW.save();return n-left;}
/* everything of it you carry; returns how much went in */
function mcrGive(w){const W=mcrWant(w);let s=0;for(const k in W){const h=CREATIVE?W[k]:Math.min(W[k],profile.res[k]||0);if(h>0){const q=mcrTake(w,k,h);if(q&&!CREATIVE)profile.res[k]-=q;s+=q;}}if(s){try{renderInv();hotSig='';renderHot();}catch(e){}PW.save();}return s;}
const mcrHas=w=>{const W=mcrWant(w);return Object.keys(W).some(k=>CREATIVE||(profile.res[k]||0)>0);};
function mcrReady(){if(!MEC.on)return;const t=mcrT0();mcrOn('phase');PW.card({t:'The Great Clockwork',n:`Phase ${(mcrS().phase||0)+1} is complete`,ic:'clock',acc:MCACC,gets:[(mcrS().phase||0)===9?'Wind the key':'Pull the lever']});}
/* ================= the orders ================= */
const mcrNice=n=>n>=200?Math.round(n/20)*20:n>=60?Math.round(n/10)*10:n>=20?Math.round(n/5)*5:Math.max(1,Math.round(n));
/* a good for an order: mostly from the newest ranks, never raw stuff */
function mcrGood(r,k,no=[]){const L=[];for(const g in MCF_GOODS){const q=MCF_GOODS[g];if((!q.tier&&k>1)||q.r>k||no.includes(g))continue;const a=k-q.r;L.push([g,a<=1?4:a<=3?2:.6]);}let s=0;for(const l of L)s+=l[1];let x=r()*s;for(const l of L){x-=l[1];if(x<=0)return l[0];}return L.length?L[0][0]:'ibar';}
const mcrPlu=(k,n)=>`${n} ${n===1&&RES1[k]||RESN[k]||k}`,MCWHO=['Captain Bilge','Captain Foghorn','Captain Lulu Funnel','Captain Pontoon','Captain Barnacle Bea'];
function mcrOffer(r,k,mins,x=1,o={}){const P=PW.fair('mecharis',mins),g=mcrGood(r,k),w=MCF_GOODS[g].w,n=Math.max(1,mcrNice(P.cr/(2.2*w))),cr=Math.round(n*w*2.2*x/10)*10;return{ic:g,need:{[g]:n},pay:{cr,pts:Math.round(P.pts*x/5)*5},cap:Math.floor(r()*5),g,n,...o};}
/* rare parts a captain leaves behind: a handful of what you can't make yet */
const mcrRare=(r,k)=>{const L=Object.keys(MCF_GOODS).filter(g=>MCF_GOODS[g].tier&&MCF_GOODS[g].tier<5&&MCF_GOODS[g].r>k&&MCF_GOODS[g].r<=k+2);if(!L.length)return{chips:4};const g=L[Math.floor(r()*L.length)];return{[g]:Math.max(2,Math.min(20,Math.round(PW.fair('mecharis',2).cr/MCF_GOODS[g].w)))};};
const MCORD=[
 {id:'one',w:4,make(r,k){const q=mcrOffer(r,k,4+r()*3);return{...q,t:`${mcrPlu(q.g,q.n)} for ${MCWHO[q.cap]}`};}},
 {id:'mix',r:2,w:3,make(r,k){const a=mcrOffer(r,k,3.5),g=mcrGood(r,k,[a.g]),n=mcrNice(PW.fair('mecharis',3.5).cr/(2.2*MCF_GOODS[g].w));return{...a,need:{...a.need,[g]:n},pay:{cr:a.pay.cr+Math.round(n*MCF_GOODS[g].w*2.4/10)*10,pts:a.pay.pts*2+5},t:`Mixed crate for ${MCWHO[a.cap]}`};}},
 {id:'rush',r:2,w:2,make(r,k){const q=mcrOffer(r,k,4,1.7);return{...q,t:`Rush: ${mcrPlu(q.g,q.n)}`,secs:600};}},
 {id:'bulk',r:3,w:1.5,make(r,k){const q=mcrOffer(r,k,18,1.1);return{...q,t:`Full hold: ${mcrPlu(q.g,q.n)}`,pay:{...q.pay,res:mcrRare(r,k)}};}},
 {id:'rate',w:2,on:()=>mcfS().own.length>0,make(r,k){const g=mcrGood(r,k),T=MCF_GOODS[g].tier,one=T<3?30:T<5?15:T<6?7.5:3.75,n=one*(k>=6?3:k>=3?2:1),P=PW.fair('mecharis',6);return{t:`Make ${n} ${RESN[g]} a minute, for five minutes`,ic:g,g,rate:n,n:300,pay:{cr:Math.round(P.cr*1.2/10)*10,pts:Math.round(P.pts*1.2/5)*5}};},prog:c=>[Math.min(c.n,Math.floor(c.x||0)),c.n]}];
/* the rate orders' clock: runs while the goods come fast enough, and slowly runs back when they don't */
MCRTK.push((dt)=>{for(const c of PW.active('mecharis'))if(c.rate){const q=mcfRate(c.g)>=c.rate*.97;c.x=Math.max(0,(c.x||0)+(q?dt:-dt*.25));}});
const MCGETS=[['Smelter','Iron','Belts'],['Press','Copper and coal','Steam engine','Rush orders'],['Assembler','Sand','Fast belts','Full holds'],['Steel','Springs','Pipes','Clocks'],['Refinery','Oil','Lanterns','Cable'],['Circuit boards','Frames','Dynamos','Overclocking'],['Pistons','Quartz','Express belts'],['Clockmaker’s bench','Engines','Hearts'],['Thinking boxes','Star eyes','Heartbeat coil'],['Mainsprings','Dream drums','Little suns']];
PW.def('mecharis',{name:'Mecharis',job:'Automator',acc:MCACC,builds:1,ranks:['Oil Boy','Bolt Turner','Belt Runner','Gear Smith','Line Boss','Foreman','Engineer','Clockmaker','Works Director','Master of Machines'].map((n,i)=>({n,gets:MCGETS[i],...(i?{pay:{cr:[0,300,600,1000,1800,3000,5000,8000,12000,20000][i]}}:{})})),star:6000,
 onRank(){mcrOn('rank');},board:{who:'Mr. Rivett',hand:'To Mr. Rivett',slots:5,take:3,tpl:MCORD},
 stats:[{t:'Goods shipped',key:'shipped'},{t:'Given to the Clockwork',key:'clockin'},{t:'Goods sold',key:'sold'},{t:'Friends made',key:'met'},{t:'Favours done',key:'favours'}],
 tabs:[{id:'clock',n:'Great Clockwork',live:1,html(S){const p=S.phase||0,q=MCF_PHASES[p],c=S.cin||{},near=mcrAtHatch();if(!q)return'<section class="mcrC"><h3>Awake</h3><p class="mcrDots">'+mcrDots(10)+'</p></section>';const full=mcrFull();
  return`<section class="mcrC"><h3>Phase ${p+1} of 10</h3><p class="mcrDots">${mcrDots(p)}</p><ul>${Object.keys(q.need).map(k=>{const n=q.need[k],h=Math.min(n,c[k]||0),b=CREATIVE?n-h:Math.min(n-h,profile.res[k]||0),lk=!mcrOpenK(k);return`<li class="${h>=n?'rd':''}"><i class="pwI">${PW.ic(k)}</i><div><b>${esc(FAC_GOODS[k].n)}</b><p>${lk?PW.chip(PW.IC.lock,'Rank '+MCF_GOODS[k].r):h<n&&b>0&&!CREATIVE?PW.chip('',b+' in your bag'):''}</p><div class="mcrBar"><u style="width:${(100*h/n).toFixed(1)}%"></u><em>${h} / ${n}</em></div></div></li>`;}).join('')}</ul>${full?`<p class="mcrGo">${p===9?'Wind the key at the back':'Pull the lever'}</p>`:PW.btn('give','Hand it over',{c:'go',off:!near||!mcrHas('clock')})}</section>`;},click(f,a,S,el){if(f==='give'){const n=mcrGive('clock');if(n){mcrGulp();}else toast('You have none of it with you');}}}]});
const mcrDots=p=>Array.from({length:10},(_,i)=>`<i class="${i<p?'on':i===p?'nx':''}">${i+1}</i>`).join('');
/* ================= the places where goods go in ================= */
var MCH=null;
function mcrHatches(){if(MCH)return MCH;const h=(where,at,x,z,yaw,r=1.5)=>{const F=mecLocal(at,x,z,yaw);const g=F.o.clone().multiplyScalar(MEC_R+mecH(F.o));return{where,at,g,p:g.clone().addScaledVector(F.o,1.3),f:F.z.clone().negate(),r};};return MCH=[h('clock','clock',6.6,18.2,0),h('ship','dock',MCSHIP.hx,MCSHIP.hz,MCSHIP.yaw)];}
var MCSHIP={on:0,g:0,hx:12.2,hz:9.4,yaw:.4};
const mcrAtHatch=()=>!!fp&&MEC.on&&mcrHatches()[0].g.distanceTo(mcrMe(_mlA))<14;
/* the mouth takes a gulp: a clank, sparks, its rim swells */
function mcrGulp(w='clock'){const H=mcrHatches().find(h=>h.where===w);if(!H||!MEC.on)return;const p=H.p.clone();mcrSpark(p,14);if(w==='ship')MCSHIP.g=1;busIn('npc',()=>{const k=hearK(H.p,40);sample('mechanical-latch-heavy',{g:.5*k,rate:.7});sample('mechanical-ratchet-heavy',{g:.4*k,rate:.8,at:.12,dur:.7});});mcrBub(null,'gear',1.8,p.clone().addScaledVector(_mlU,.9));}
{const P=[new THREE.Vector3(),new THREE.Vector3()],up=(i,h)=>{const H=mcrHatches()[i];return P[i].copy(H.g).addScaledVector(_mlU.copy(H.g).normalize(),h);};
 PW.spot('mecharis',{id:'hatch',r:2.8,at:()=>up(0,1.1),on:()=>!!CLK.g&&!!mcrPh()&&!mcrFull(),t:()=>`Great Clockwork · phase ${(mcrS().phase||0)+1}`,a:()=>mcrHas('clock')?'Hand it over':'What it wants',use(){if(mcrHas('clock')){const n=mcrGive('clock');mcrGulp();toast(`${n} went in`);if(!mcrFull()&&!mcrHas('clock'))return;}else PW.open('mecharis','clock');}});
 PW.spot('mecharis',{id:'shiph',r:2.8,at:()=>up(1,1.1),on:()=>MCSHIP.on,t:'Loading hatch',a:()=>mcrHas('orders')?'Load your orders':'Orders',use(){if(mcrHas('orders')){const n=mcrGive('orders');mcrGulp('ship');toast(`${n} loaded`);}else PW.open('mecharis','contracts');}});}
/* the lever */
const mcrLevP=new THREE.Vector3();function mcrLever(){const S=mcrS();if(!mcrFull()||CIN.on)return;const p=(S.phase||0)+1;busIn('npc',()=>{sample('mechanical-latch-heavy',{g:.6,rate:.6});sample('mechanical-ratchet-heavy',{g:.6,rate:.7,at:.1});});CLK.lev=1;S.cin={};S.phase=p;PW.save();const pay=()=>{const q=MCF_PHASES[p-1].need;let w=0;for(const k in q)w+=q[k]*MCF_GOODS[k].w;const cr=Math.round(w*1.2/50)*50,pts=[60,120,220,380,600,900,1300,1800,2400,3000][p-1];mcrOn('phase');PW.count('mecharis','phases');PW.card({t:`Phase ${p} of 10`,n:MCPHN[p-1],ic:'clock',acc:MCACC,big:p===10,gets:CREATIVE?[]:['₵'+fmt(cr),`+${pts} Automator`]});PW.give({cr,pts},'mecharis');xpGain(pts*.5);};
 if(typeof mcrFilm==='function')mcrFilm(p,pay);else{MEC.wake(p);pay();}}
const MCPHN=['The first wheel','The pendulum','The great train of wheels','Dial, hands and lamps','The pistons','Hammer and bells','The carillon','The bridge of gears','The heart','Good morning'];
PW.spot('mecharis',{id:'lever',r:2.4,at:()=>CLK.lv?CLK.lv.getWorldPosition(mcrLevP):null,on:()=>!!CLK.lv&&mcrFull()&&(mcrS().phase||0)<9,t:()=>`Phase ${(mcrS().phase||0)+1}: ${MCPHN[mcrS().phase||0]}`,a:'Pull the lever',use:mcrLever});
{const q=new THREE.Vector3();PW.spot('mecharis',{id:'key',r:4.6,at:()=>CLBR.wp?q.copy(CLBR.wp):null,on:()=>!!CLBR.wp&&mcrFull()&&mcrS().phase===9,t:'The key',a:'Wind it up',use:()=>{CLK.keyV+=2.4;mcrLever();}});}
PW.mark('mecharis',()=>{const L=[],S=mcrS();if(!MCLIFE.ready||!CLK.lv||!mcrPh())return L;if(mcrFull()){const k=S.phase===9&&CLBR.wp;L.push({at:k?CLBR.wp:CLK.lv.getWorldPosition(mcrLevP),ic:'clock',c:MCACC,edge:1,t:k?'Wind the key':'Pull the lever'});}else if(mcrHas('clock')&&!CREATIVE&&S.st>=2){const H=mcrHatches()[0];L.push({at:H.g.clone().addScaledVector(_mlU.copy(H.g).normalize(),2.7),ic:'clock',c:MCACC,far:90,edge:(S.phase||0)<1,t:'Great Clockwork'});}
 if(MCSHIP.on&&mcrHas('orders')&&!CREATIVE){const H=mcrHatches()[1];L.push({at:H.g.clone().addScaledVector(_mlU.copy(H.g).normalize(),2.7),ic:'crate',c:'#8ac8e0',far:90,edge:0,t:'Loading hatch'});}return L;});
PW.goal('mecharis',[{id:'bars',t:'Bring iron bars to the Great Clockwork',s:'Its brass mouth is hungry',on:()=>mcrS().st>=2&&(PW.n('mecharis','made_ibar')>0||(profile.res.ibar||0)>0),done:()=>PW.n('mecharis','clockin')>0,pts:15},
 {id:'order1',t:'Fill an order',s:'Mr. Rivett has the board',on:()=>mcrS().st>=2&&PW.n('mecharis','clockin')>0,done:()=>PW.n('mecharis','contracts')>0,pts:20},
 {id:'ph1',t:'Wake the first wheel',s:'60 iron bars',on:()=>mcrS().st>=2&&PW.n('mecharis','contracts')>0,n:()=>[60-(mcrLeft().ibar||0),60],done:()=>(mcrS().phase||0)>=1},
 {id:'town',t:'Get to know the others',on:()=>(mcrS().phase||0)>=1,n:()=>[Math.min(6,PW.n('mecharis','met')),6],done:()=>PW.n('mecharis','met')>=6,pts:40},
 ...[2,3,4,5,6,7,8,9,10].map(p=>({id:'ph'+p,t:()=>`The Great Clockwork: phase ${p}`,s:()=>mcrFull()?(p===10?'Wind the key at the back':'Pull the lever'):Object.keys(mcrLeft()).map(k=>mcrPlu(k,mcrLeft()[k])).join(', '),on:()=>(mcrS().phase||0)===p-1,done:()=>(mcrS().phase||0)>=p}))]);
/* what the factory's files call (13r5, 13r6) */
Object.assign(window,{mcrOn});MCO.jobs=1;
/* the loading hatch on the dock: a chute into the hold of whoever lies there */
MEC_LD.push(function*(){const q=MCSHIP;yield*mecMake('dock',q.hx,q.hz-.8*0,q.yaw,{seed:410,nr:60,ni:36,top:5},K=>{const ir=bm(BM.metal,0x5a6470),br=bm(BM.brass,0xb8862f),bl=bm(BM.paint,0x2f6f8a);K.at(0,0,-.8,0,()=>{K.box(2.1,.95,1.5,bl,{b:.08});K.box(2.3,.13,1.7,br,{y:.95,b:.04,bot:1});K.push();K.mv(0,1.48,.05);K.rx(Math.PI/2);K.lathe([[.40,-.8],[.44,.2],[.58,.58],[.72,.80],[.78,.82],[.74,.75],[.52,.42],[.34,.1],[.32,-.7]],K.lo?10:24,br,{cap:0});K.lathe([[.38,-.25],[.01,-.25]],12,bm(BM.dglass,0x0c0a08),{cap:0});K.pop();/* the chute behind it goes down into the deck, where the hold is loaded from */K.tube([[0,1.48,-.6],[0,1.62,-1.3],[0,1.0,-2.0],[0,-.3,-2.2]],[.42,.42,.40,.40],K.lo?7:14,ir);K.lathe([[.62,0],[.62,.10],[.45,.16]].map(p=>p),6,ir,{cap:0});if(!K.lo){K.at(0,0,-2.2,0,()=>K.lathe([[.66,0],[.66,.12],[.44,.18]],20,br,{cap:0}));for(const s of[-1,1])K.lamp(s*.9,1.08,.55,1.0,{kind:'flame'});}K.cb(0,.5,0,1.08,.55,.8);K.cb(0,1.5,-.1,.75,.5,.8);K.cc(.55,-.5,1.9,0,-1.75);});});q.on=1;});
