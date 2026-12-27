/* manager.js: the Manager's first hour with a person's time, from the empty lot 'tst' (tools/headless/vclock.js, tools/items/lot.js, tools/biz/biz.js, tools/playstyles/pace.js, quiet.js before it; tools/restaurant/lot/house.js as window.HOUSE).
   MGO('rest'|'hotel'|'store'|'zoo'|'park') a new save with ₵4,000, the minutes until that business stands added (stone, building, the way to the shops: MPLAN); then MRUN(seconds) again and again; MSUM().
   He walks (3.4 m/s), needs .7 s to see and choose, 14 s for a cooking film, buys what MPLAN lists as soon as he can pay for it and keep 500. o.idle = he only stands there. o.ladder etc.: what 13n5fd adds is used when it is there (MGR). */
(()=>{const W=window,V3_=THREE.Vector3;
const price=t=>ITEM_BY[t]?.price||0;
/* one tick of what runs for the businesses */
W.MGTICK=(dt=.05)=>{VC.tick(dt);profile.needs&&(profile.needs.food=90);if(fp){fp.p.normalize();fp.y=fp.y||0;}try{swingStep(dt);}catch(e){}bolTick(dt);questTick(dt);PACE.tick();};
const me=()=>fp.p.clone().multiplyScalar(R+(fp.y||0));
let B=null;
const stand=(p)=>{fp.p.copy(p).normalize();fp.y=p.length()-R;};
/* where the next job is, and does it: walk there, look, right click */
const PR=['sup','ask','put','box','give','serve','calm','pay','key','ticket','order','deco','fetch','cook','clear','wash','bed','fix','clean','feed','greet','pack','till'];
const jobs=()=>{const L=[];if(RSL.on&&RSL.ready)for(const o of RSL.todo||[])if(!o.no&&o.k!=='stock'&&o.k!=='till'&&o.k!=='talk')L.push(o.do?{o,k:o.k,p:o.p,m:o.m}:{r:1,o,k:o.k,p:o.q||o.p,m:o.m});for(const o of BZV.todo||[])if(o.j&&!o.j.who&&!o.j.off&&!(o.k==='feed'&&/^Needs/.test(o.tx))||o.do&&['greet','ask','put','box','sup'].includes(o.k)&&!(/^Needs/.test(o.tx)))L.push({o,k:o.k,p:o.p,m:o.m});if(W.MGRB)L.push(...MGRB());return L;};
const doIt=q=>{const o=q.o;if(q.r){const V=RSL.V;const a=me(),f=o.p.clone().sub(a);f.addScaledVector(fp.p,-f.dot(fp.p));if(f.lengthSq()>1e-4)fp.f.copy(f.normalize());camera.position.copy(a).addScaledVector(fp.p,1.5);camera.up.copy(fp.p);camera.lookAt(o.m);camera.updateMatrixWorld();const a0=LOTCAM.on;LOTCAM.on=false;try{const r=rslReach();if(!r){B.bad++;return.4;}
   if(r.k==='cook'){const c=RECIPES.find(q=>q.id===r.id),N={rec:state.items[r.key],o:objs.items.get(r.key)},m=KCB.many(c),n={};if(!have(c.need))return 1;for(const i in c.need)n[i]=c.need[i]*KCB.sets(m);needPay(n);stkPut(N.rec,c.id,m,[0,.81,0]);B.did.cook=(B.did.cook||0)+1;return 14;}
   rslUse();}finally{LOTCAM.on=a0;}}
  else if(o.do){o.do();if(o.k==='ask'){PACE.did('menu');B.pickT=.8;B.did.ask=(B.did.ask||0)+1;return 3;}}else if(!o.j.who){o.j.who=BZV.ME;BZV.act={V:o.V,j:o.j,t:0,T:o.j.T*.7,off:0};if(o.j.start)o.j.start(BZV.ME);}
  B.did[q.k]=(B.did[q.k]||0)+1;return .35;};
const L0=()=>RSL.act||BZV.act;
const person=dt=>{if(dlg)closeDlg();if(B.pickT>0&&(B.pickT-=dt)<=0){const b=document.querySelector('#pwPick [data-i="0"]');if(b&&!$('pwPick').hidden)b.click();}if(B.wait>0){B.wait-=dt;PACE.did(B.d);return;}if(B.wait<=0&&!L0()&&RSL.on&&RSL.ready){const r=BZV.party&&BZV.party();/* the plates the group asked for */if(r&&r.st==='prep'&&r.k==='rst'&&!RSL.carry&&(rslPlates()[r.g]||0)+(profile.res[r.g]||0)<r.need){const c=RECIPES.find(q=>q.id===r.g),K=RSL.V.cook.find(c=>!c.cold&&c.st===KC_OF[r.g]&&state.items[c.key]);if(c&&K&&have(c.need)){const N={rec:state.items[K.key]},m=Math.min(KCB.many(c),r.need),n={};for(const i in c.need)n[i]=c.need[i]*KCB.sets(m);needPay(n);stkPut(N.rec,c.id,m,[0,.81,0]);B.did.batch=(B.did.batch||0)+1;B.wait=16;B.d='serve';BZV.careAdd('rst',.2);return;}}}if(RSL.act||BZV.act){PACE.did('serve');return;}
  if(!B.go){const L=jobs();if(!L.length){PACE.did('wait');B.idleT+=dt;return;}const a=me(),C=RSL.carry?L.filter(q=>q.r).slice(0,1):L.map(q=>[PR.indexOf(q.k)*1.6+a.distanceTo(q.p),q]).sort((x,y)=>x[0]-y[0]).map(q=>q[1]);if(!C.length)return;B.go=C[0];B.see=.7;B.gt=0;}
  if((B.see-=dt)>0)return;const q=B.go,a=me(),d=a.distanceTo(q.p);PACE.did('serve');if((B.gt+=dt)>25){B.go=null;return;}if(d>.7){const s=Math.min(d,3.4*dt);stand(a.add(q.p.clone().sub(a).multiplyScalar(s/d)));return;}
  B.go=null;B.wait=doIt(q);B.d='serve';};
W.MPERSON=person;
/* money he spends */
const buy=(n,c,f)=>({n,c,f});
W.MSTEP=(s,dt=.05)=>{const N=Math.round(s/dt);for(let i=0;i<N;i++){if(!B.o.idle)person(dt);MGTICK(dt);B.t+=dt;if((B.pt=(B.pt||0)-dt)<=0){B.pt=2;plan();B.S.push([PACE.R.t,PACE.R.in]);}}};
const plan=()=>{const q=B.L[0];if(q&&state.credits>=q.c()+(q.keep??500)){const c=q.c(),r=q.f();if(r!==false){B.L.shift();PACE.note('buys '+q.n+' '+c);PACE.did('build');PACE.skip(q.s??20);}}B.extra&&B.extra();};
W.MGOINFO=()=>B;
/* ingredients: a trip of 7 minutes to Bolon and the city; or the supplier's crate */
/* he buys for the four cheapest dishes he can cook here */const DISH=()=>rslMenuAll().filter(id=>KC_OF[id]!=='micro').sort((a,b)=>cost(a)-cost(b)).slice(0,4),cost=id=>Object.entries(PLATES[id].need).reduce((a,[k,n])=>a+n*FOOD_ING[k][1],0);W.MDISH=DISH;
const FOODS=()=>{const S=new Set();for(const id of DISH())for(const k in PLATES[id].need)S.add(k);return[...S];};
const left=()=>{let m=0;for(const id of DISH())m+=RSL.poss(id,RSL.larder(rslSave(),true));for(const k in rslPlates())m+=rslPlates()[k];return m;};
W.MTRIP=(first)=>{const L=FOODS(),n=first?25:45;let c=0;for(const k of L){const p=(FOOD_ING[k][1]*1.2);if(state.credits-c<p*n+100)continue;c+=p*n;profile.res[k]=(profile.res[k]||0)+n;}state.credits-=Math.round(c);PACE.did('flight');for(let i=0;i<4*60;i++){VC.tick(1);awTick(1);BZV.away(1);}PACE.last=performance.now();PACE.skip(240);PACE.did('shop');PACE.skip(155);PACE.note('trip for ingredients '+Math.round(c)+' of '+L.length);if(RSL.V&&rslSave().staff.cook>0)stockF();return c;};
const stockF=()=>{/* with a cook the food belongs into the fridge */const F=Object.values(state.items).filter(r=>r.lot==='tst'&&(r.type==='fridge'||r.type==='fcrate')).map(r=>frMake(r));for(const k in FOOD_ING){const n=profile.res[k]||0;if(!n)continue;let f=F.find(F=>F.s.some(q=>q&&q.k===k)),q=f&&f.s.find(q=>q&&q.k===k);if(!q){f=F.find(F=>F.s.includes(null)||F.s.length<12);if(!f)continue;let i=f.s.indexOf(null);if(i<0)i=f.s.length;q=f.s[i]={k,b:[]};}btPut(q.b,[[n,FOOD_LASTS]]);profile.res[k]=0;}FR.v++;};W.MSTOCKF=stockF;
/* the supplier by telephone (13n5fd2), once he has bought one: 420 */
W.MSUP=()=>{if(!BZV.supplier||!B.phone)return false;const s=profile.bzg&&profile.bzg.sup;if(s&&s.st)return true;const L=BZV.supplier.offers().filter(o=>o.k===B.k);if(!L.length)return false;const a=L.find(o=>o.c<=state.credits);if(!a||!BZV.supplier.order(a))return false;PACE.did('phone');PACE.skip(14);PACE.note('supplier: '+a.n+' '+a.c);B.did.phone=(B.did.phone||0)+1;return true;};
const phone={n:'telephone',c:()=>price('phone')||420,s:15,keep:400,f:()=>{if(!BZV.supplier)return;state.credits-=price('phone')||420;B.phone=1;}};
/* biz.js fills his bag with feed: only the zoo's */const noFood=k=>{if(k!=='zoo')for(const q of['ffish','flettuce','fbanana','fcorn'])profile.res[q]=0;if(k==='hotel'||k==='park')profile.res.food=Math.max(40,profile.res.food||0);};
const worker=(k)=>k==='rest'?{n:'worker (restaurant)',c:()=>rslCost(),f:()=>rslUnlock(),s:15,get keep(){return 700;}}:{n:'worker ('+k+')',c:()=>(BZV.cost?BZV.cost(k):rslCost()),f:()=>bzHire(k),s:15,keep:700};
/* a bigger one of the same: built by biz.js, the goods and the record go on */
const bigger=(k,o,n,c)=>({n,c:()=>c,s:150,f:()=>{const keep=profile.bzn.nhome,box=k==='store'?goods():null,cr=state.credits;const p=fp.p.clone(),y=fp.y;BHOUSE(k,o);noFood(k);profile.bzn={nhome:keep};bzStop();BRUN(4);state.credits=cr-c;if(box)lay(box);fp.p.copy(p);fp.y=y;for(const r in keep[k].staff)bzStaff(k,r,keep[k].staff[r]);}});
const goods=()=>{const M={};for(const k in state.items){const r=state.items[k];if(SHELF[r.type]&&r.fid){const F=frOf(r.fid);for(const q of F.s)if(q)M[q.k]=(M[q.k]||0)+frAll(q);}}return M;};
/* what a beginner has to sell: what he gathers and digs, and what he buys with the money (nothing is given): L = {good: how many}; gathering takes 1 s a coin of worth */
const lay=M=>{const S=Object.values(state.items).filter(r=>r.lot==='tst'&&SHELF[r.type]);let i=0;for(const k in M){if(!(M[k]>0))continue;const r=S[i++%S.length],F=frMake(r);while(F.s.length<SHELF[r.type])F.s.push(null);const q=F.s.find(q=>q&&q.k===k);if(q)btPut(q.b,[[M[k],FOOD_LASTS]]);else{const j=F.s.indexOf(null);if(j>=0)F.s[j]={k,b:[[M[k],FOOD_LASTS]]};}}for(const V of BZV.B)V.fT=null;FR.v++;};
W.MLAY=lay;W.MGOODS=goods;
const GATHER0=new Set(['food','pickaxe','axe','pebbles','rope']),GATHER={ftomato:4,fcorn:4,fegg:5,wood:3,iron:8,copper:9,coal:5,fapple:5};
W.MGO=(k,o={})=>{B={k,o,t:0,wait:0,idleT:0,bad:0,did:{},L:[],S:[],go:null};delete profile.rst;delete profile.bzn;delete profile.bzr;delete profile.bzg;BZV.care={};if(BZV.hops)BZV.hops.length=0;profile.stacks={};profile.eco=null;delete profile.eco;profile.fridges={};profile.skills={fd1:1};profile.xp=370;profile.storage;state.storage={};state.credits=4000;for(const q in profile.res)if(typeof profile.res[q]==='number')profile.res[q]=0;profile.styles=['manager'];BL(1);QUIET(1);if(RSL.on)rslStop();bzStop();VC.tick(1);
 const skip=(d,s)=>{PACE.did(d);PACE.skip(s);};PACE.go('manager',o.how||k);
 if(k==='rest'){skip('gather',330);skip('build',295);BCLEAR(10,10);(0,eval)(0);__t.evalT(W.HOUSE);const L=state.lots.tst;L.rs=1;L.w=10;state.credits-=669;fp.p.copy(L_(5,6.4,0).normalize());fp.y=0;commit();W.MTRIP(1);skip('flight',0);for(let i=0;i<60;i++)MGTICK(.05);
  B.L=[phone,worker(k),worker(k),worker(k),worker(k)];B.extra=()=>{if(!RSL.ready)return;if(left()<8&&!(W.MSUP&&MSUP()))MTRIP(0);if(rslSave().staff.cook>0&&Object.keys(FOOD_ING).some(q=>profile.res[q]>0))stockF();};}
 else if(k==='hotel'){skip('gather',420);skip('build',360);const c=2000;BHOUSE('hotel',{n:2});noFood('hotel');state.credits=4000-c;B.L=[{...bigger('hotel',{n:4,nice:1},'four good rooms',2378)},worker(k),worker(k),{...bigger('hotel',{n:8,nice:1},'eight good rooms',4400)}];}
 else if(k==='store'){skip('gather',300);skip('build',200);BHOUSE('store',{n:3});noFood('store');state.credits=4000-300;/* buys at the farm what sells, and brings what he found */lay({ftomato:40,fcorn:40,fegg:30,wood:60});state.credits-=800;skip('flight',300);B.L=[phone,bigger('store',{n:5,nice:1},'five shelves',500),worker(k),bigger('store',{n:10,nice:1},'ten shelves',620),worker(k)];
  B.extra=()=>{/* what the crate brought goes on the shelves */{const N={};let v=0;for(const k in profile.res)if(typeof profile.res[k]==='number'&&profile.res[k]>0&&shpBuys(k)&&!GATHER0.has(k)){N[k]=profile.res[k];profile.res[k]=0;v++;}if(v){lay(N);PACE.did('serve');PACE.skip(20);}}const M=goods();let w=0;for(const q in M)w+=M[q]*itemWorth(q);if(w<900&&W.MSUP())return;if(w<250&&!(profile.bzg&&profile.bzg.sup&&profile.bzg.sup.st)){/* he gathers and digs for four minutes: ₵100 of goods a minute, the goal of rank 1 */const r=Math.max(1,ecoGoal(1)/100),N={};let v=0;for(const q in GATHER){N[q]=Math.round(400*r/8/GATHER[q]);v+=N[q]*itemWorth(q);}PACE.did('gather');for(let i=0;i<240;i++)for(let j=0;j<4;j++)MGTICK(.25);lay(N);B.goods=(B.goods||0)+v;PACE.note('gathers goods worth '+Math.round(v));}};}
 else if(k==='zoo'){skip('gather',420);skip('build',200);BHOUSE('zoo',{n:1});state.credits=4000-740;BFOOD();B.L=[bigger('zoo',{n:2},'llamas',1734),worker(k),worker(k),bigger('zoo',{n:4,farm:1,nice:1},'four habitats and a farm',3335)];}
 else if(k==='park'){skip('gather',420);skip('build',200);BHOUSE('park',{n:1});noFood('park');state.credits=4000-2640;B.L=[bigger('park',{n:2},'a wheel',4000),worker(k),worker(k)];}
 return'at '+(PACE.R.t/60).toFixed(1)+' min, credits '+state.credits;};
W.MRUN=s=>{const t=Date.now?VC.rst&&0:0;MSTEP(s);return MSUM();};
W.MSUM=()=>{const S=PACE.R;return (S.t/60).toFixed(1)+' min · in '+Math.round(S.in)+' out '+Math.round(S.out)+' cash '+Math.round(state.credits)+' waits '+Math.round(B.idleT)+' s · '+JSON.stringify(B.did)+' bad '+B.bad+(profile.rst?.nhome?' · rest '+JSON.stringify(rslSave().day).slice(0,140)+' stars '+rslStars().toFixed(1):'')+Object.keys(profile.bzn?.nhome||{}).map(k=>' · '+k+' '+JSON.stringify(bzSave(k).day)+' '+bzStars(bzSave(k)).toFixed(1)).join('');};
/* to minute m; the table: what he took in till each minute (money of the businesses, not what he started with; goods gathered for the shelves are not counted twice) */
W.MTO=m=>{let g=0;while(PACE.R.t<m*60&&g++<4000)MSTEP(2);return MSUM();};
W.MTAB=()=>[5,10,15,20,25,30,35,40,45,50,55,60].map(m=>m+': '+Math.round(B.S.filter(s=>s[0]<=m*60).pop()?.[1]??0)).join(' · ');
return'manager ready';})()
