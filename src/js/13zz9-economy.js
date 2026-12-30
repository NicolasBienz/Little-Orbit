/* ---------- the economy (13zz9) ---------- the user's plan of 25 Dec 2026 (tools/economy/PLAN.md): every playstyle brings about the same an hour, cash and what its goods sell for together: ecoGoal(rank) = 100 a minute at rank 1, 1,000 at rank 10.
   One rule for prices: a thing = its materials + the minutes of work in it × what the rank that makes it earns.
   Set here, after all lists are filled: the big machines' speed, what goods are worth at home (Mecharis keeps its own prices), weapons and potions, the one rising price of all businesses (BIZ), what business brings while he works elsewhere, the ore on belts, and the
   Corner Store's shopkeepers who also buy and swap (shp*). Kept in profile: eco {b:{world: steps owned}, m:{good:[sold ₵, time]}, r:{world: ₵ a minute of its Sell boxes}}, orePc {ore: pieces of the opened lump}, wkq [[id,n,seconds left]] (the workbench). ---------- */
var ECO=()=>profile.eco||(profile.eco={b:{},m:{},r:{}}),ecoGoal=(r,n=10)=>100*Math.pow(10,Math.max(0,Math.min(1,(r-1)/(n-1)))),ECO_MIN=20,ecoUp=0,ecoMec=()=>!!ecoUp&&mcfOn();/* `here` (14) isn't there while the files are read: ecoUp comes with the first frame */
/* ================= the big machines ================= a third as fast as they were; what each good is worth at home = materials + ECO_MIN a machine minute */
{for(const k in PREC)for(const r of PREC[k])r.time*=3;
 const RAW={iron:1,copper:1,coal:1,sand:1,stone:1,oil:1,wood:1,food:1,quartz:2,gold:22,starmetal:900},V={...RAW},all=[...Object.values(PREC).flat(),...FAC_RECIPES,...COMB_RECIPES],busy=new Set();
 const val=k=>{if(k in V)return V[k];if(busy.has(k))return 1e9;busy.add(k);let b=1e9;for(const r of all)if((r.g||r.id)===k){let s=r.time/60*ECO_MIN;for(const i in r.need)s+=val(i)*r.need[i];b=Math.min(b,s/r.n);if(Object.values(PREC).some(L=>L.includes(r)))break;}busy.delete(k);return V[k]=b;};
 var ECO_W={};for(const r of all){const k=r.g||r.id,v=val(k);if(v<1e8)ECO_W[k]=v>=100?Math.round(v/10)*10:Math.max(1,Math.round(v));}
 /* on Mecharis its own worths stand (its orders and its market are reckoned with them) */
 for(const k in FAC_GOODS){const g=FAC_GOODS[k],w0=g.w,h=RAW[k]??ECO_W[k];if(h==null)continue;const mc=MCF_GOODS[k]?w0:null,W=k==='gold'?11:k==='starmetal'?450:h;Object.defineProperty(g,'w',{configurable:true,enumerable:true,get:()=>mc!=null&&ecoMec()?mc:W});
   if(k in ECO_W&&!/^(iron|copper|coal)$/.test(k)/* a lump in the bag is worth more than a piece on a belt: below */||k==='sand'||k==='oil'){const b0=ITEM_WORTH[k];Object.defineProperty(ITEM_WORTH,k,{configurable:true,enumerable:true,get:()=>mc!=null&&ecoMec()?b0:h,set(){}});}if(PRTS[k])PRTS[k].w=h;}
 /* plain goods are for the beginning: a Sell box soon has enough of them */
 for(const k in PMK)if(!(PRTS[k]?.tier))PMK[k]=Math.min(PMK[k],k==='robots'?100:60);}
/* Mecharis: its market takes a third less at the top, and about a quarter at ranks 1 to 4 (27 Dec: over the first hour an automator made half as much again as a miner, tools/playstyles) */
{const c0=mcfCap,e=[.3,.28,.26,.25,.35,.6,.8];mcfCap=t=>{const r=mcfRank();return c0(t)*(1-.35*(r-1)/9)*(e[r-1]||1);};}
/* what a full market still pays: most of a works' money came from there, double the goal from rank 4 on (measured: tools/worlds/mecharis/econ.js) */
{const l0=mcfLow;mcfLow=t=>mcfRank()<3?l0(t):Math.max(1,Math.round(l0(t)*.4));}
/* ================= ore on belts ================= a lump of ore out of the bag is broken up: as many pieces on the belt as it is worth (iron 8, copper 9, coal 5), and that many pieces make a lump again */
const ORE_PC={iron:8,copper:9,coal:5};for(const k in ORE_PC)ITEM_WORTH[k]=ORE_PC[k];
var oreHas=k=>(profile.orePc||{})[k]||0,oreOut=k=>{const n=ORE_PC[k];if(!n){profile.res[k]--;return;}const P=profile.orePc||(profile.orePc={});if(!(P[k]>0)){profile.res[k]--;P[k]=n;}P[k]--;},oreIn=(k,q)=>{const n=ORE_PC[k];if(!n)return q;const P=profile.orePc||(profile.orePc={}),s=(P[k]||0)+q;P[k]=s%n;return Math.floor(s/n);};
/* ================= one rising price for every business ================= a step costs 1,500 and each one after it 15% more; it brings about ECO_MIN a minute by itself */
var BIZ={bdrill:1,bpump:1,bsmelt:1,bfab:1,brefi:1,bcomb:1,bmanu:4,ffab:1,fcomb:1,fcoalgen:1,fwind:1,mdrill:1,mexcav:2},BIZ_CREW=2,BIZ_AT={home:1,nhome:1};
var bizSum=(n,u)=>{let s=0;for(let i=0;i<u;i++)s+=1500*Math.pow(1.15,n+i);return Math.round(s/50)*50;};
var bizOwn=()=>{const E=ECO(),w=here();if(BIZ_AT[w]&&state&&state.items&&!flight){const c=bizOwn;let st=0;for(const t in BIZ)st+=(state.storage?.[t]||0)*BIZ[t];if(c.v!==ITMV||c.I!==state.items||c.s!==st||!(performance.now()-c.t<900)){c.v=ITMV;c.I=state.items;c.s=st;c.t=performance.now();let n=st;for(const k in state.items)n+=BIZ[state.items[k].type]||0;E.b[w]=n;}}
  let n=0;for(const w in E.b)if(w!=='home'||!profile.homeBoom)n+=E.b[w];for(const w in BIZ_AT){n+=BIZ_CREW*((profile.rst&&profile.rst[w]&&profile.rst[w].unl)||0);/* and those of his store, hotel, zoo, park (13n5fb0) */const Q=profile.bzn&&profile.bzn[w];for(const k in Q||{})n+=BIZ_CREW*(Q[k].unl||0);}return n;};
{for(const t in BIZ){const x=ITEM_BY[t];if(!x)continue;const p0=x.price;Object.defineProperty(x,'price',{configurable:true,enumerable:true,get:()=>mcfFree()?0/* machines are free on Mecharis (13r5b), these came after its list or were set anew here */:ecoUp&&p0&&BIZ_AT[here()]&&!CREATIVE?bizSum(bizOwn(),BIZ[t]):p0});if(x.grow&&x.value&&!x.yield)x.value=ECO_MIN*BIZ[t]*x.grow/60;}
 rslCost=()=>bizSum(bizOwn(),BIZ_CREW);}
/* the prices under the build belt go up with each one placed */
var bizLab=()=>{if(BMN.kind()!=='belt'&&!fp){renderTray();return;}/* the other two menus read the price anew */for(const s of BELT.slots){const x=s.e.kind==='item'&&s.e.x||ITEM_BY[(/^item:(.+)/.exec(s.e.act||'')||[])[1]];if(!x||!BIZ[x.id]||s.e.sell!=null)continue;const i=s.lab.querySelector('i');if(i)i.textContent='₵'+fmt(x.price);}};
/* many at once (a pasted lot): each next one dearer */
var bizMany=L=>{if(CREATIVE||!BIZ_AT[here()])return 0;let n=bizOwn(),d=0;for(const t of L)if(BIZ[t]&&ITEM_BY[t].price){d+=SPZ.biz(t,bizSum(n,BIZ[t]))-ITEM_BY[t].price;n+=BIZ[t];}return d;};
/* while he's away on another planet the Sell boxes at home go on at half of what they brought by themselves (not what a Loader fed them out of his bag) */
var ecoAway=0;{const L=[],e0=facEv;let sold=0,fed=0,t=0;facEv=function(k,N,g,n){if(e0)e0(k,N,g,n);if(BIZ_AT[here()]){if(k==='sold')sold+=n;else if(k==='load')fed+=(FAC_GOODS[g]?.w||0)*(n||1);}};
 let c=0,wr=0;var ecoTick=dt=>{ecoUp=1;if(!profile||CREATIVE)return;wkTick(dt);if(BELT&&ITMV!==bizLab.v){bizLab.v=ITMV;bizLab();}if((t+=dt)<2)return;const d=t;t=0;const w=here(),E=ECO();if(BIZ_AT[w]&&!flight){L.push([d,sold,fed]);sold=fed=0;let T=0,s=0,f=0;for(const q of L){T+=q[0];s+=q[1];f+=q[2];}while(T>300){const q=L.shift();T-=q[0];s-=q[1];f-=q[2];}if(T>60)E.r[w]=Math.round(Math.max(0,Math.min((s-f)*60/T,ECO_MIN*(E.b[w]||0))));return;}
  L.length=0;sold=fed=0;if(intro)return;let r=0;for(const q in E.r)if(q!=='home'||!profile.homeBoom)r+=E.r[q];if(!(r>0))return;c+=r/2*d/60;if((wr+=d)>10){wr=0;const n=Math.floor(c);if(n>0){c-=n;state.credits=(state.credits||0)+n;ecoAway+=n;const el=$('credits');if(el&&!crFree())el.textContent='₵ '+fmt(state.credits);saveProfile();}}};}
/* a diner far away earns half while he works on another planet */
{const a0=awRate;awRate=(S,L)=>a0(S,L)*(BIZ_AT[here()]&&!flight?1:.5);}
/* ================= pay ================= */
/* mining, measured with the test player (tools/worlds/mining/play): at rank 1 the ore is most of it and 40% of a contract's fair pay is enough; at the top the rocks don't bring more by themselves, so contracts pay 140% at rank 6 and 20% more with every rank after it (26 Dec: the test player, slow at finding the ore asked for, makes 330 a minute at rank 9 with 5% and 430 with 40%; somebody who goes straight for it makes about twice that, meant are 775) */
{for(const T of PW.W.mining?.board?.tpl||[]){const m0=T.make;if(!m0||T.id==='first'||T.id==='mech'/* Mecharis' goods have their own price (13zy-mecharis-trade) */)continue;T.make=(r,k)=>{const q=m0(r,k);if(!q||!q.pay||!q.pay.cr)return q;let g=0;for(const i in q.need||{})g+=mcPr(i)*q.need[i];const f=q.pay.pts*7.5;q.pay.cr=Math.max(10,Math.round((g+(.4+Math.min(1,((PW.rank('mining')||1)-1)/5)+Math.max(0,(PW.rank('mining')||1)-6)*.2)*f)/10)*10);return q;};}
 /* whoever fills an order in no time (bought goods) waits a little longer for the next one */
 const t0=PW.take;PW.take=(w,id)=>{const c=t0(w,id);if(c&&c.need&&c.pay&&c.pay.cr){const B=PW.S(w).k.b;B.next=Math.max(B.next,Date.now()+Math.min(19e4,6e4*.6*c.pay.cr/PW.fair(w,1).cr));}return c;};}
/* what a planet's own shop sells is never worth more in the city than it costs there */
for(const w in PW.W)for(const q of PW.W[w].shop?.buy||[]){const k=q.k||q.res,c=q.p/(q.n||1);if(k&&typeof ITEM_WORTH[k]==='number'&&ITEM_WORTH[k]>c*.9)ITEM_WORTH[k]=Math.max(1,Math.floor(c*.9));}
/* ================= weapons, armour and potions ================= [materials, parts, minutes at the bench]; ITEM_WORTH = what one sells for */
var WKB={};{const rate=p=>100*Math.pow(10,Math.max(0,Math.min(1,Math.log(p/180)/Math.log(40)))),mats=n=>Object.entries(n||{}).reduce((a,[k,v])=>a+itemWorth(k)*v,0),rec=id=>RECIPES.find(r=>r.id===id),
  set=(r,w)=>{const n=r.n||1,m=mats(r.need),c=Math.max(m*1.15+30,w);ITEM_WORTH[r.id]=Math.round(c/n>=100?Math.round(c/n/10)*10:c/n);const t=Math.round((c-m)/rate(c)*60);if(t>=60)WKB[r.id]=t;};
 const P1={mg:['sframe','mplate'],bazooka:['hydcyl','sframe'],sniper:['pscreen','mplate'],marksman:['mplate','pscreen'],rifle:['mplate','sframe'],smg:['mplate','sframe'],shotgun:['mplate','sframe']};
 for(const r of RECIPES){if(r.sec==='guns'&&r.gcls!=='ammo'){/* the Armory's price (GUN.add) is about ten times this worth, like every shop's; better guns want parts; the work: 2 minutes at War Zone rank 1, 6 at rank 10, each worth what that rank earns. Times: tools/guns/README.md */
    const p=GUN.L[r.id]?.price||5500,k=GUN.L[r.id]?.rank||1,L=P1[r.gcls]||['mplate','sframe'],[a,b]=p>=86e3?[3,2]:p>=46e3?[2,1]:p>=29e3?[1,0]:[0,0];if(a)r.need={...r.need,[L[0]]:a,...(b?{[L[1]]:b}:{})};
    const m=mats(r.need),t=2+(k-1)*.45,c=m+t*ecoGoal(k);ITEM_WORTH[r.id]=Math.round(c/10)*10;WKB[r.id]=Math.round(t*60);}
  else if(r.gcls==='ammo')ITEM_WORTH[r.id]=Math.round(mats(r.need)*110/(r.n||1))/100;
  else if(r.sec==='weapons'){const w=(ITEM_WORTH[r.id]||200)*(r.n||1);set(r,mats(r.need)+.8*Math.max(150,w));}
  else if(ARMORS[r.id])set(r,mats(r.need)+.35*(ITEM_WORTH[r.id]||400));
  else if(r.sec==='gadgets'||['drbit','drmotor','drmagnet','chainsaw','grapple'].includes(r.id))ITEM_WORTH[r.id]=Math.round(mats(r.need)*1.15/(r.n||1)/10)*10||1;
  /* diving gear is made in no time: it sells for little more than what's in it */else if(OGD[r.id])ITEM_WORTH[r.id]=Math.max(1,Math.round(mats(r.need)*1.15/(r.n||1)));
  else if(r.id==='pmight'||r.id==='pstone')ITEM_WORTH[r.id]=330;/* two of them out of a rope and leaves from the shops */else if(r.id==='bandage')ITEM_WORTH[r.id]=Math.min(ITEM_WORTH[r.id],24);}
 for(const k of['powl','pswift','pmoon','pmight','pstone','pluck','vigor','adrenaline']){const r=rec(k);if(r)WKB[k]=Math.max(60,Math.round((itemWorth(k)-mats(r.need))/200*60));}
 /* Lumbra's: the more towers it takes, the dearer; brewing takes its time */
 if(typeof MPOT!=='undefined')for(const k in MPOT){const t=Math.min(4,MPOT[k].t||0);ITEM_WORTH[k]=[700,1000,1300,1500,1600][t];WKB[k]=[180,165,150,130,120][t];}}
const wkTime=s=>s>=60?`${Math.floor(s/60)} min${s%60?` ${s%60} s`:''}`:s+' s',wkOn=id=>!CREATIVE&&WKB[id]>0,wkQ=()=>profile.wkq||(profile.wkq=[]);
{for(const id in WKB){const s0=CRAFT_STAT[id];CRAFT_STAT[id]=()=>[...(s0?s0():[]),...(CREATIVE?[]:[`${wkTime(WKB[id])} of work`])];}}
/* like a business: half as fast while he works on a planet that has nothing to do with it */
const wkSp=id=>{const w=here();return BIZ_AT[w]||w==='store'||w==='sparta'&&(WPN.W[id]||GUN.L[id]||ARMORS[id])||w==='magic'&&shpAt(id)===5?1:.5;},wkLeft=()=>wkTime(Math.ceil(wkQ().reduce((a,q)=>a+q[2]/wkSp(q[0]),0)));
/* one thing after another, wherever he is; three may wait */
function wkPut(id,n){const Q=wkQ();if(Q.length>=3){toast(`The workbench is busy · ${wkTime(Math.ceil(Q[0][2]/wkSp(Q[0][0])))} left`);return false;}Q.push([id,n||1,WKB[id]]);saveProfile();return true;}
function wkTick(dt){const Q=profile.wkq;if(!Q||!Q.length)return;const q=Q[0],a=q[2];q[2]-=dt*wkSp(q[0]);if(q[2]>0){if(Math.floor(a/15)!==Math.floor(q[2]/15))saveProfile();return;}Q.shift();profile.res[q[0]]=(profile.res[q[0]]||0)+q[1];saveProfile();try{renderInv();hotSig='';renderHot();}catch(e){}toast(`${INV.find(x=>x[0]===q[0])?.[1]||q[0]} finished · in your bag`,true);try{sample('celebration-popper',{g:.3});}catch(e){}}
{const c0=craftDo;craftDo=function(c){if(!c||!wkOn(c.id)||craftLocked(c)||!have(c.need))return c0(c);if(c.one&&((profile.res[c.id]||0)>0||wkQ().some(q=>q[0]===c.id))){toast(wkQ().some(q=>q[0]===c.id)?`${c.name} is on the workbench`:'You already have a '+c.name.toLowerCase());return;}
  if(!wkPut(c.id,c.n||1))return;needPay(c.need);saveProfile();renderInv();toast(`${c.name} on the workbench · ${wkLeft()}`,true);try{xpGain(6);}catch(e){}};
 const b0=brewDo;brewDo=function(k){const P=MPOT[k];if(!wkOn(k)||!have(P.need))return b0(k);if(!wkPut(k,1))return;b0(k);profile.res[k]=Math.max(0,(profile.res[k]||0)-1);saveProfile();try{hotSig='';renderHot();}catch(e){}brewRender();toast(`${P.n} is brewing · ${wkLeft()}`,true);};}
/* ================= the shopkeepers buy and swap ================= shpFull ₵ of one good at the full price, then down to 30% over as much again; an hour brings it back */
var SHW={tab:'buy',pick:null};
/* the city's keepers sell at ten times what a thing is worth (the user, 26 Dec: they're only there in case no player sells it); what they pay hasn't changed */
const SHP_X=10,SHP_MARG=1.2,SHP_LOW=.3,shpFull=k=>PLATES[k]?Math.max(1800,4*itemWorth(k))/* 6,000 until 27 Dec: a cook without a restaurant sold 40 plates of one cheap dish at the full price, ₵800 a minute from minute 15 */:Math.max(3*itemWorth(k),WPN.W[k]||GUN.L[k]||ARMORS[k]?4000:/^p|potion|vigor|adrenaline|bandage/.test(k)&&shpAt(k)===5?WKB[k]?4000:1500:12000);
/* whose goods these are (index in MSHOPS) */
function shpAt(k){if(MC_GOOD[k]||ORE_PC[k]||k==='gold'||k==='crystal'||k==='starmetal')return 3;if(k==='tberry'||FOOD_ING[fishAs(k)]||PLATES[k]||/^f_/.test(k)||k==='food'||k==='appleseed')return 1;if(VPOT[k]||typeof MPOT!=='undefined'&&(MPOT[k]||MING[k])||['potion','vigor','adrenaline','bandage','mzamber'].includes(k))return 5;
  if(WPN.W[k]||GUN.L[k]||ARMORS[k]||/^am_/.test(k)||/^dv/.test(k)||['axe','pickaxe','hammer','spear','hoe','chainsaw','grapple','jetpack','scanner'].includes(k))return 7;if(['wood','stone','sticks','pebbles','leaves','rope'].includes(k)||/^sea|^pearl$/.test(k))return 0;return FAC_GOODS[k]?4:-1;}
const SHP_NO=new Set(['fspoiled','carkey','luxwand','drill','hoverboard','computer','fabricator','phone']),shpBuys=k=>!SHP_NO.has(k)&&shpAt(k)>=0&&itemWorth(k)>0;
/* cooked food counts as one good: many dishes don't sell for more than one */
const shpKey=k=>PLATES[k]?'_plates':fishAs(k),shpSold=k=>{const M=ECO().m,b=M[shpKey(k)];if(!b)return 0;const F=2*shpFull(k),v=b[0]-F*Math.max(0,Date.now()-b[1])/36e5;return v>0?v:0;};
/* what n of k bring here, one after the other as the price falls: [₵, price of the first] */
function shpQuote(k,n,si=MSH.si){const w=itemWorth(k)*SPZ.w(k)*(shpAt(k)===si?1:.8),F=shpFull(k),at=s=>s<=F?1:Math.max(SHP_LOW,1-(1-SHP_LOW)*(s-F)/F);let s=shpSold(k),v=0,L=n;const st=Math.max(1,Math.ceil(n/200));while(L>0){const q=Math.min(st,L);v+=w*q*at(s+itemWorth(k)*q/2);s+=itemWorth(k)*q;L-=q;}return[Math.floor(v+1e-6),w*at(shpSold(k)),s];}
const shpTake=(k,n)=>{ECO().m[shpKey(k)]=[shpQuote(k,n)[2],Date.now()];needPay({[k]:n});},shpName=k=>INV.find(x=>x[0]===k)?.[1]||k,shpCity=()=>typeof MSH.si==='number',shpRe=()=>{saveProfile();try{renderInv();hotSig='';renderHot();}catch(e){}const c=$('credits');if(c&&!crFree())c.textContent='₵ '+fmt(state.credits);mshopRender();};
function shpSell(k,n){n=Math.min(n||1e9,profile.res[k]||0);if(CREATIVE||!(n>0)||!shpBuys(k))return;const v=shpQuote(k,n)[0];if(!(v>0))return toast('Too few to be worth anything');shpTake(k,n);state.credits+=v;try{save();sample('props-shop-bell',{g:.3});}catch(e){}toast(`Sold ${fmt(n)} × ${shpName(k)} · +₵${fmt(v)}`,true);shpRe();}
/* what one of g counts for in a swap: its price here, or swapping would go round it */
const shpVal=g=>Math.max(itemWorth(g),mshopResPrice(g));
/* m of g for as many k as pay for them */
function shpNeed(k,g,m){const v=shpVal(g)*m,h=profile.res[k]||0;if(h<1||shpQuote(k,h)[0]<v)return 0;let a=1,b=h;while(a<b){const c=(a+b)>>1;if(shpQuote(k,c)[0]>=v)b=c;else a=c+1;}return a;}
function shpSwap(k,g,m){const n=shpNeed(k,g,m);if(CREATIVE||!n||k===g)return;shpTake(k,n);profile.res[g]=(profile.res[g]||0)+m;try{sample('props-shop-bell',{g:.3});}catch(e){}toast(`${fmt(n)} × ${shpName(k)} for ${m} × ${shpName(g)}`,true);shpRe();}
/* the most any planet's own shop may ever pay for one (their prices swing up to 30% a day): the city never sells below that */
const ecoTop=k=>{let m=MC_GOOD[k]?mcPr(k):0;for(const w in PW.W)for(const q of PW.W[w]?.shop?.sell||[])if(q.k===k)try{const p=typeof q.p==='function'?q.p(PW.S(w)):q.p;m=Math.max(m,q.fix?p:p*1.3);}catch(e){}return m;};
{/* what's for sale: the finer factory goods and the plain ore too, at SHP_X times their worth; goods Mecharis pays for by order never below what it pays */
 const by=n=>MSHOPS.find(s=>s.n===n),F=by('Factory Surplus'),M=by('Mining Supplies'),E=by('Magic Emporium');for(const k in PRTS)if(PRTS[k].tier&&!F.res.includes(k))F.res.push(k);for(const k of['iron','copper','coal'])if(!M.res.includes(k))M.res.push(k);for(const k of['potion','vigor','bandage'])if(!E.res.includes(k))E.res.push(k);
 F.greet='Factory fresh, slightly dented. I buy as well.';
 const TOOL={axe:150,pickaxe:150,hammer:140,spear:180,hoe:120,appleseed:40},p0=mshopResPrice;mshopResPrice=function(k){const S=MSHOPS[MSH.si];if(!S||MSH.si==='mecharis')return p0(k);const w=itemWorth(k);return Math.ceil(Math.max(mshopCut((MSH.si==='bolon'?SHP_MARG:SHP_X)*Math.max(w,TOOL[k]||0)),w*1.05,ecoTop(k),MCF_GOODS[k]&&MCF_GOODS[k].tier?MCF_GOODS[k].w*2.4:0));};
 const r0=mshopRender;mshopRender=function(){r0();const el=$('mshop'),S=MSHOPS[MSH.si],L=$('mshL');let T=el.querySelector('.mshT');if(!T){T=document.createElement('div');T.className='mshT';T.setAttribute('role','tablist');T.innerHTML=[['buy','Buy'],['sell','Sell'],['swap','Swap']].map(([k,n])=>`<button role="tab" data-st="${k}">${n}</button>`).join('');L.before(T);
    el.addEventListener('click',e=>{const b=e.target.closest('[data-st],[data-ss],[data-sp],[data-sw]');if(!b||b.disabled)return;const d=b.dataset;if(d.st){SHW.tab=d.st;mshopRender();$('mshop').querySelector('.mshBox').scrollTop=0;}else if(d.ss){const[k,n]=d.ss.split(':');shpSell(k,+n);}else if(d.sp){SHW.pick=d.sp;mshopRender();}else{const[g,m]=d.sw.split(':');shpSwap(SHW.pick,g,+m);}});}
  const on=shpCity()&&!CREATIVE;T.hidden=!on;if(!on)return;for(const b of T.children)b.setAttribute('aria-selected',b.dataset.st===SHW.tab);if(SHW.tab==='buy')return;const nt=el.querySelector('.mshNote');if(nt)nt.hidden=true;
  const mine=INV.map(x=>x[0]).filter((k,i,A)=>A.indexOf(k)===i&&(profile.res[k]||0)>0&&shpBuys(k)).sort((a,b)=>(shpAt(b)===MSH.si)-(shpAt(a)===MSH.si)||itemWorth(b)*profile.res[b]-itemWorth(a)*profile.res[a]),ic=k=>`<span class="mshI">${ICON[k]||'•'}</span>`,pr=v=>'₵'+(v<10?String(Math.round(v*10)/10):fmt(Math.round(v)));
  if(!mine.length){L.innerHTML='<p>Your bag has nothing to sell.</p>';return;}
  if(SHW.tab==='sell'){L.innerHTML=mine.map(k=>{const h=profile.res[k],[v,p]=shpQuote(k,h),f=p/itemWorth(k),lo=f<(shpAt(k)===MSH.si?.995:.795);return`<div class="mshR s">${ic(k)}<b>${esc(shpName(k))}${subTag(k)}</b><small>${fmt(h)} in your bag${shpAt(k)===MSH.si?'':' · 80%'}${lo?' · price is down':''}</small><em class="${lo?'lo':''}">${pr(p)}</em><button data-ss="${k}:1">1</button><button data-ss="${k}:10" ${h<10?'disabled':''}>10</button><button data-ss="${k}:0" class="go">All · ₵${fmt(v)}</button></div>`;}).join('');return;}
  if(!mine.includes(SHW.pick))SHW.pick=mine[0];const k=SHW.pick,G=S.res.filter((g,i,A)=>A.indexOf(g)===i&&g!==k);
  L.innerHTML=`<h4>You give</h4><div class="mshP">${mine.map(q=>`<button data-sp="${q}" aria-pressed="${q===k}">${ICON[q]||''}<b>${esc(shpName(q))}${subTag(q)}</b><small>${fmt(profile.res[q])}</small></button>`).join('')}</div><h4>You get</h4>`+(G.map(g=>{const a=Math.max(1,Math.floor(shpQuote(k,1)[1]/shpVal(g))),c=[a,a*10].map(m=>[m,shpNeed(k,g,m)]);/* the first: as many as one of yours brings */return`<div class="mshR s">${ic(g)}<b>${esc(shpName(g))}</b><small>${fmt(profile.res[g]||0)} in your bag</small><em></em>${c.map(([m,n])=>`<button data-sw="${g}:${m}" ${n?'':'disabled'}>${fmt(m)} for ${n?fmt(n):'—'} ${n?(ICON[k]||''):''}</button>`).join('')}</div>`;}).join('')||'<p>Nothing to swap here.</p>');};
 const o0=mshopOpen;mshopOpen=function(si){SHW.tab='buy';return o0(si);};
 if(MSHOPS.bolon)MSHOPS.bolon.mul=SHP_MARG;}
