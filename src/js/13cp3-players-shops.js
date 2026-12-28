/* ---------- the other players' shops: what they sell, what they buy (13cp3; the window and the right click: 13zzz-players-use.js) ----------
   Everything follows from the clock, so it is the same after a reload; only what YOU bought or sold is saved: profile.npl[player] = {w delivery, b {good: n bought}, d day, s {good: n sold to him}} and profile.npl._g = {good: n} what you still have of theirs.
   · NPL.goods(p) = [{k, n in this delivery, t 1 = a thing for your lot (a build menu entry), else for the bag}], chosen anew every day out of what his way of playing makes (POOL) as far as his level goes: the pool sorted by worth, the dear end only for high levels.
     n: about 150 x level ₵ worth of each, so one or two of a gun and sixty of iron. A delivery every NPL.DEL minutes; until the next one other customers buy too. NPL.left(p, k) = how many are there now.
   · NPL.box(fid) = what stands on his shelf 'npl|player|n' (12v5 frOf asks here): the same goods, so an empty shelf means sold out.
   · NPL.price (13cp0) for the bag, NPL.priceT for things: over what Storage pays back for one (half its price, and its parts).
   · NPL.wants(p) = [{k, n still today, p ₵ for one}]: three things a day he needs himself, for what they are worth and up to 4% more, never as much as anybody sells them for, 25 x level ₵ + 150 of each at most, only while he's online.
   · What you bought from them can't be sold on in your own store at a profit: BZV.price is their price for as many as you have of theirs (NPL.mine). Dishes aren't sold in shops at all, only eaten at the table (13cp4). */
NPL.DEL=60;
{
const nm=k=>INV.some(x=>x[0]===k),W=k=>itemWorth(k),isPot=k=>typeof MPOT!=='undefined'&&!!MPOT[k],shield=k=>/^sh[a-z]/.test(k)&&!!WPN.W[k];
const L=s=>s.split(' '),day=()=>Math.floor(Date.now()/864e5);
/* what each way of playing makes: for the bag */
const POOL={mining:p=>p.id==='grit'?L('crystal amethyst sapphire ruby emerald geode silver gold cut_crystal cut_amethyst cut_sapphire cut_ruby cut_emerald diamond cut_diamond starstone cut_starstone'):L('stone coal iron copper silver gold crystal pickaxe bcopper biron bsteel bsilver bgold mgear drbit diamond starmetal'),
 melee:()=>Object.keys(WPN.W).filter(k=>!GUN.L[k]&&!shield(k)&&W(k)>5),guns:()=>[...Object.keys(GUN.L),...Object.keys(ITEM_WORTH).filter(k=>/^am_/.test(k)),'grenade','smokebomb'],armour:()=>[...Object.keys(ARMORS),...Object.keys(WPN.W).filter(shield),'biron','bsteel'],
 magic:p=>p.id==='fizz'?[...Object.keys(typeof VPOT!=='undefined'?VPOT:{}),...L('potion vigor adrenaline bandage mcampana mseta mestre mgrulla mzamber')]:[...(typeof MPOT!=='undefined'?Object.keys(MPOT):[]),...(typeof MING!=='undefined'?Object.keys(MING):[])],
 farm:p=>p.id==='turn'?L('appleseed hoe fwheat fcorn fpotato fcarrot fonion ftomato flettuce fpepper fstraw fapple fbanana fpumpkin fcocoa fegg fmilk'):L('fflour fmilk fbutter fcheese fegg fhoney fchoc fbasil fspring fbeans frice fcoffee fbeef fpork fpepp foil flime favocado fturkey'),
 factory:()=>L('planks bricks bolts metal plastic glass screws ibar cbar plate wire gear spring steel rubber tube motors cable circuit prism piston lantern frame clock dynamo thinker eye heart engine mplate sframe mainsp'),
 electro:()=>L('chips wire cable circuit silicon quartz lamps glass prism cfibre dynamo pcell mchip pscreen emotor cpu vengine'),
 tools:()=>L('rope axe pickaxe hammer spear hoe scanner grapple chainsaw jetpack hbwing hbturbo hbnose hbjets drbit drmotor drmagnet'),
 house:()=>L('wood planks bricks glass bolts screws rope stone'),garden:()=>L('appleseed leaves sticks pebbles wood fhoney hoe'),art:()=>L('pencil glass prism sand crystal'),sea:()=>['seaweed','seashell','seacoral','seasponge','pearl','ffish','fprawn','fnori',...Object.keys(ITEM_WORTH).filter(k=>/^dv/.test(k))]};
/* ...and for your lot */
const THINGS={house:'bed chair table sofa2 bathtub toilet sink shower stove fridge kcounter kcounter1 cupboard nightstand mlampf mlampt mlampa clight fireplace mirround miroval mirbaroq mirdress jukebox piano telescope microwave',
 garden:'flowers well plbig plcact plclimb plflow plherb plbons plterr plvase plwbox plhedge pltopi plrose plgrass plbamb plshade pldry plwater pltree gplanter plring pine gtree wplant',
 art:'statue painting pn_blue_suit pn_listen_to_him pn_old_photo pn_on_stage mirsun mirhex mirwob mirpeb mirled dglobe dmobile flag piano guitar drums',tools:'telescope swisskit wproom gtarget wpnrack gunrack',electro:'fwind xled xledarch xscreen xwscreen lamp mlampa phone microwave',guns:'gunrack gtarget',melee:'wpnrack wpnstand tdummy',armour:'wpnstand tdummy',mining:'mlantern mrocks mcart',magic:'gcandles gcrystal gorb gcauldron',farm:'scarecrow hay beehive coop',factory:'fcrate fpallet fpipes fgauge',sea:'ladder barrel'};
/* what he needs himself, and buys */
const WANT={mining:'steel lantern oil coal bricks glass gear',melee:'iron steel silver wood biron bsteel gold',guns:'coal iron copper spring metal bolts steel',armour:'iron silver bsteel copper gold coal',magic:'crystal glass amethyst mseta mcampana fhoney quartz',farm:'glass gear steel copper bricks fhoney',factory:'coal iron copper silver quartz gold',electro:'copper gold silicon glass crystal silver',tools:'steel gear iron motors copper chips cable',house:'bricks glass steel copper iron rubber gear',garden:'fhoney bricks glass copper fapple seaweed',art:'gold sapphire ruby glass quartz crystal',sea:'glass copper iron lantern spring gear',chef:'ftomato fcheese fonion fegg ffish fbeef frice fflour fbutter fpotato',host:'fcoffee fmilk fegg fhoney fchoc wood glass',zoo:'fwheat fcorn fcarrot ffish flettuce fapple fbanana',park:'motors lamps glass gear fcorn chips'};
const M=p=>{const A=profile.npl||(profile.npl={}),q=A[p.id]||(A[p.id]={}),w=NPL.win(p,NPL.DEL),d=day();if(q.w!==w){q.w=w;q.b={};}if(q.d!==d){q.d=d;q.s={};}return q;};
const cap=(A,p)=>{const S=A.filter((k,i)=>A.indexOf(k)===i).sort((a,b)=>a[1]-b[1]);return S.slice(0,Math.max(5,Math.ceil(S.length*Math.min(1,.38+.62*p.lv/27))));};
const pick=(S,n,r)=>{const o=[],P=S.map((q,i)=>[q,(.7+.5*i/S.length)*(.3+r())]).sort((a,b)=>b[1]-a[1]);for(const q of P)if(o.length<n)o.push(q[0]);return o.sort((a,b)=>a[1]-b[1]);};
const thingOk=t=>{const d=ITEM_BY[t];return!!d&&d.price>0&&!d.craftOnly&&!d.no;},parts=d=>Object.entries(d.parts||{}).reduce((a,[k,n])=>a+n*W(k),0);
const uniq=(p,A,w)=>A.filter((k,i)=>A.indexOf(k)===i).map(k=>[k,w(k)]);
const TW={axe:150,pickaxe:150,hammer:140,spear:180,hoe:120,appleseed:40,rope:6};
/* these few have no worth in the table (it says 1): what the keepers count for them */
{const p0=NPL.price;NPL.price=(p,k)=>Math.max(p0(p,k),Math.ceil((TW[k]||0)*p.m),isPot(k)?Math.ceil(W(k)*1.2)/* the orders of Lumbra pay 1.15 */:0);}
NPL.priceT=(p,t)=>{const d=ITEM_BY[t];return d?Math.ceil(Math.max(d.price*p.m,d.price*.55+parts(d)*1.1+1,1)+(d.parts?parts(d)*p.m:0)):0;};
const FOODS={chef:L('ftomato fcheese fonion flime fpepper fegg'),host:L('fcoffee fmilk fapple fbanana fchoc'),zoo:L('fcarrot fwheat fcorn fapple flettuce'),park:L('fapple fbanana fstraw fcorn')};
const MENU={nood:L('f_ramen f_sushi f_salad f_fishchips f_ceviche f_spaghetti f_psoup f_kebab'),mamma:L('f_pizza f_lasagna f_spaghetti f_salad f_fondue f_applepie f_roast f_bsplit'),syrup:L('f_pancakes f_omelette f_popcorn f_churros f_applepie f_carrotcake f_burger')};
const C=new Map();
NPL.goods=p=>{const w=NPL.win(p,NPL.DEL),d=day(),c=C.get(p.id);if(c&&c.w===w&&c.d===d&&c.n===INV.length)return c.L;const out=[],r=NPL.rnd(p,'goods'+d),q=NPL.rnd(p,'stock'+w),F=POOL[p.st],T=THINGS[p.st];
 if(p.k==='shop'){const B=F?cap(uniq(p,F(p).filter(k=>nm(k)&&!PLATES[k]),k=>Math.max(W(k),TW[k]||0)),p):[],I=T?cap(uniq(p,L(T).filter(thingOk),t=>ITEM_BY[t].price),p):[],main=['house','garden','art'].includes(p.st),nb=main?4+Math.floor(p.lv/8):7+Math.floor(p.lv/3),ni=main?9+Math.floor(p.lv/3):3;
  const am=B.filter(q=>/^am_/.test(q[0]));/* ammunition is always there */for(const[k,v]of[...am,...pick(B.filter(q=>!am.includes(q)),nb,r)]){const n=Math.max(q()<.12&&v>9000?0:1,Math.min(v<1?400:60,Math.round(150*p.lv*(.5+q()*.8)/v)));out.push({k,n});}for(const[k,v]of pick(I,ni,r))out.push({k,t:1,n:Math.max(1,Math.min(6,Math.round(90*p.lv*(.5+q())/v)))});}
 /* restaurants: the dishes of the day, for eating there (e 1); hotel, zoo and park: a little fruit */
 else if(p.k==='restaurant'){const A=(MENU[p.id]||[]).filter(k=>PLATES[k]&&W(k)>0);for(const[k]of cap(uniq(p,A,W),p))out.push({k,e:1,n:3+Math.floor(q()*5)});}else for(const k of(FOODS[p.st]||[]).filter(nm))out.push({k,n:Math.round(8+q()*16)});
 C.set(p.id,{w,d,n:INV.length,L:out});return out;};
/* other customers: a few less every ten minutes */
const others=(p,g)=>{const x=(Date.now()/6e4+NPL.rnd(p,'win')()*NPL.DEL)/NPL.DEL,f=x-Math.floor(x),r=NPL.rnd(p,'cust'+g.k+Math.floor(x))();return Math.floor(g.n*r*.8*Math.floor(f*6)/6+1e-6);};
const key=g=>(g.t?'i:':g.e?'e:':'')+g.k;
NPL.left=(p,g)=>Math.max(0,g.n-others(p,g)-(M(p).b[key(g)]||0));
NPL.next=p=>{const x=(Date.now()/6e4+NPL.rnd(p,'win')()*NPL.DEL)/NPL.DEL;return Math.max(1,Math.ceil((Math.floor(x)+1-x)*NPL.DEL));};
/* ================= buying ================= */
NPL.cost=(p,g)=>g.t?NPL.priceT(p,g.k):NPL.price(p,g.k);NPL.took=(p,g,n)=>{const b=M(p).b;b[key(g)]=Math.max(0,(b[key(g)]||0)+n);};NPL.rec=M;
NPL.buy=(p,g,n)=>{const h=NPL.left(p,g);n=Math.min(n,h);if(n<1)return toast('Sold out');const c=NPL.cost(p,g)*n;if(!crFree()&&(state.credits||0)<c)return toast(`Not enough credits · that costs ₵${fmt(c)}`);
 NPL.took(p,g,n);if(!crFree())state.credits-=c;
 if(g.t){state.storage[g.k]=(state.storage[g.k]||0)+n;const P=NPL.live.get(p.id)?.P,rec=P&&Object.values(P.R.items).find(r=>r.type===g.k&&r.lk);/* it looks as the one that stands there */if(rec)try{lookStash({type:rec.type,lk:JSON.parse(JSON.stringify(rec.lk))});}catch(e){}}
 else{profile.res[g.k]=(profile.res[g.k]||0)+n;const G=profile.npl._g||(profile.npl._g={});G[g.k]=(G[g.k]||0)+n;if(isSeed(g.k))seedReg(g.k);}
 save();saveProfile();try{renderInv();hotSig='';renderHot();}catch(e){}try{sample('props-shop-bell',{g:.3});sample('ck-clink',{g:.2,rate:1.5,at:.1});}catch(e){}
 toast(`Bought ${n>1?n+' × ':''}${g.t?ITEM_BY[g.k].name:nameOf(g.k)} · ₵${fmt(c)}`,true);if(NPL.said)NPL.said(p,'sold');return true;};
/* ================= selling to them ================= */
const wantL=new Map();
NPL.wants=p=>{if(!NPL.on(p))return[];const d=day(),c=wantL.get(p.id);let A=c&&c.d===d?c.A:null;if(!A){const r=NPL.rnd(p,'want'+d),S=L(WANT[p.st]||'').filter(k=>nm(k)&&shpBuys(k)&&!PLATES[k]&&!TW[k]&&W(k)>=3).map(k=>[r(),k]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(q=>q[1]);A=S.map(k=>({k,f:1+r()*.04,N:Math.max(1,Math.min(200,Math.round((25*p.lv+150)*(.7+r()*.6)/W(k))))}));wantL.set(p.id,{d,A});}
 const s=M(p).s;return A.map(q=>({k:q.k,n:Math.max(0,q.N-(s[q.k]||0)),p:W(q.k)*SPZ.w(q.k)*q.f}));};
NPL.sell=(p,k,n)=>{const q=NPL.wants(p).find(q=>q.k===k);if(!q||CREATIVE)return;n=Math.min(n,q.n,Math.floor(profile.res[k]||0));if(n<1)return;const c=Math.floor(q.p*n+1e-6);if(c<1)return toast('Too few to be worth anything');const s=M(p).s;s[k]=(s[k]||0)+n;profile.res[k]-=n;state.credits=(state.credits||0)+c;save();saveProfile();try{renderInv();hotSig='';renderHot();}catch(e){}try{sample('props-shop-bell',{g:.3});}catch(e){}toast(`Sold ${fmt(n)} × ${nameOf(k)} · +₵${fmt(c)}`,true);if(NPL.said)NPL.said(p,'bought');return true;};
/* ================= not for reselling =================
   as many of k as you had from them and still have */
const ownN=k=>{let n=profile.res[k]||0;for(const f in profile.fridges||{})for(const q of profile.fridges[f].s||[])if(q&&q.k===k)n+=btSum(q.b);return n;};
let mT=0;const mC={};NPL.mine=k=>{const G=profile.npl&&profile.npl._g;if(!G||!(G[k]>0))return 0;if(performance.now()-mT>1500){mT=performance.now();for(const q in mC)delete mC[q];}if(!(k in mC)){mC[k]=1;const h=ownN(k);if(h<G[k])G[k]=h;if(!(G[k]>0))delete G[k];}return G[k]||0;};
NPL.sold=(k,n)=>{const G=profile.npl&&profile.npl._g;if(G&&G[k])G[k]=Math.max(0,G[k]-n);};
/* ================= on the shelves ================= */
const boxes=new Map();
NPL.box=fid=>{const[,id,i]=fid.split('|'),p=NPL.by[id];if(!p)return null;const c=boxes.get(fid),now=performance.now();if(c&&now-c.t<2500)return c.F;const G=p.k!=='restaurant'?NPL.goods(p).filter(g=>!g.t):FOODS.chef.filter(nm).map((k,j)=>({k,n:2+(j+ +i)%3})),s=[],N=12;/* the box shows as many as its places */
 for(let j=0;j<Math.min(N,G.length);j++){const g=G[(+i*3+j)%G.length],n=p.k!=='restaurant'?NPL.left(p,g):g.n;if(s.some(q=>q&&q.k===g.k))continue;s.push(n>0?{k:g.k,b:[[n,9e12]]}:null);}
 while(s.length<12)s.push(null);const F={w:'store',npc:1,at:Date.now(),on:1,s};boxes.set(fid,{t:now,F});return F;};
NPL.pools={POOL,THINGS,WANT};
}
