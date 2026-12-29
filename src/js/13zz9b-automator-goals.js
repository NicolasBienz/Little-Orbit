/* ---------- the Automator's goals at home (13zz9b) ----------
   Mecharis has its lessons (13r6), the Manager his ladder (13n5fd0); a factory on New Home had none: after the first smelter nothing said what comes next, and an advanced part is seven machines away.
   FAG.STEP: one after the other, each paid once, in the list under the map (12q8, `keep` = it stands beside the two others) and in build mode. The line under it says the very next thing that is missing, worked out from what stands there:
   FAG.lack(good) → a text, or '' when everything for it stands and is joined (then the reward is shown). It walks from the machine that makes it back to the ground: no machine · the wrong recipe · a way in without a belt.
   FAG.reach() → Map machine key → Set of the goods that come to it on belts (once a second at most), also what the panel of a big machine reads (prtFrom, 13zw).
   profile.fag = {d {step: 1}, m {good: made at home}, s {good: sold at home}}. For who has the skill Machines and either the profession or a machine of this kind at home. Test: tools/belts/goals.js
   The first metal plate: 500 to 600 bars are needed, one drill digs 20 ore a minute, one Smelter makes 40 bars: 31 minutes with one drill, 16 with two. So until the first one is made, whatever goal he is at, the machines whose goods end in that Combiner work seven times as fast (`rush`, RUSH, facRate; and only while nothing is missing; at most RUSH_S seconds in all, profile.fag.rs; it was 3x before, profile.fag.r), then never again: one drill is enough, the belt (212 a minute) is the limit with two.
   All the ore is dug and all the work is done, nothing is given. What he gets sooner is taken off the goals round it: the plate, the one in the bag and the second drill pay 500 instead of 1,800, the 1,300 come with the second plate (fa13; 9,800 in all as before); the second drill is asked for after the first plate, when it doubles what the line brings.
   A step with a heap (fa7, fa9: 5th entry = 1) pays 15% at each quarter of the heap and the rest at the end, the same in all (profile.fag.q {step: quarters paid}). pace() says the good that is furthest behind and which machine is the slowest (at work more than nine tenths of the last minute). ---------- */
var FAG={},prtFrom;
{const G=()=>{const g=profile.fag||(profile.fag={});g.d=g.d||{};g.m=g.m||{};g.s=g.s||{};return g;},made=t=>G().m[t]||0,nm=t=>FAC_GOODS[t]?.n||t;
/* which machine makes a good, and who makes it here */
const MK={},ID={};for(const k in PREC)for(const r of PREC[k])if(!(facGood(r) in MK)){MK[facGood(r)]=[k,r];}
const idOf=k=>ID[k]||(ID[k]=ITEMS.find(x=>x.fac===k&&!x.hide)?.id||''),mName=k=>ITEM_BY[idOf(k)]?.name||k,ns=()=>[...FAC.nodes.values()],makes=N=>facMakes(N.kind)?facGood(facRec(N.kind,N.rec)):N.kind==='loader'?N.rec.res||'stone':null;
let RC=null,RT=-9,RN=null;
FAG.reach=()=>{if(RC&&RN===FAC.nodes&&Math.abs(FAC.clock-RT)<1)return RC;const M=new Map(),E=new Map();for(const N of FAC.nodes.values()){const g=makes(N);if(!g||!N.outB||!N.outB.length)continue;const st=[...N.outB],seen=new Set(st),end=[];while(st.length){const l=st.pop(),q=l.to&&l.to.node;if(q){end.push(q);let S=M.get(q.k);if(!S)M.set(q.k,S=new Set());S.add(g);if((q.kind==='buf'||q.kind==='loader')&&q!==N)for(const n of q.outB||[])if(!seen.has(n)){seen.add(n);st.push(n);}}else for(const n of facNext(l))if(!seen.has(n)){seen.add(n);st.push(n);}}E.set(N.k,end);}
 RT=FAC.clock;RN=FAC.nodes;FAG.ends=E;return RC=M;};
const belt=(a,b)=>{const lk=locked('fbelt');if(lk)return lk;if(!fp&&BT.on)return`Click an orange arrow · ${b}`;const d=!fp&&tool==='item'?ITEM_BY[itemType]:null;if(d&&d.line&&!d.walk)return`Click a green arrow · ${a}`;return`B to build, Factory → Belts · ${a} → ${b}`;},/* the skill it hangs on comes first: the Oil pump, the Refinery and the Assembly line have one of their own (f8) */locked=id=>{const k=ITEM_BY[id]?.skill||(/^f(belt|sell|store|loader|split)/.test(id)?'f6':'');return k&&SKILL_BY[k]&&!skillHas(k)?`K · ${SKILL_BY[k].name} · ${SKILL_BY[k].cost||1} skill point`:'';},put=(id,why)=>locked(id)?locked(id):!fp&&tool==='item'&&itemType===id?`Click where the ${ITEM_BY[id].name} goes`:`B to build, Factory → ${id==='fsell'||id==='floader'||id==='fstore'?'In & out':'Machines'} · ${ITEM_BY[id].name}${why?' for '+low(why):''}${ITEM_BY[id].price>state.credits?' · ₵'+fmt(ITEM_BY[id].price):''}`;
const low=t=>/^[A-Z][a-z]/.test(t)?t[0].toLowerCase()+t.slice(1):t,/* which Smelter, which Combiner: with several of a kind the name alone says nothing */who=(n,g)=>`${n} (${low(nm(g))})`;
/* a belt for good t to b. A machine has one way out: when that is taken, a splitter goes into the belt that is there, and the next one starts at the splitter */
const from=(t,b)=>{const P=ns().filter(N=>makes(N)===t&&(N.mach||N.kind==='loader')),a=who(MK[t]?mName(MK[t][0]):'Loader',t);if(P.some(N=>!(N.outB&&N.outB.length)))return belt(a,b);
 for(const N of P){const st=[...N.outB],seen=new Set(st);while(st.length){const l=st.pop(),q=l.N;if(q&&/^(s2|s3|smart)$/.test(q.kind)&&q.outs.some(p=>!p.l.to))return belt(who('Splitter',t),b);if(l.to&&l.to.node)continue;for(const n of facNext(l))if(!seen.has(n)){seen.add(n);st.push(n);}}}
 const nS=ITEM_BY.fsplit2.name;return locked('fsplit2')||(!fp&&tool==='item'&&itemType==='fsplit2'?`Click the belt from the ${a}`:`B to build, Factory → Belts · ${nS} · into the belt from the ${a}`);};
/* the goods a step wants, all the way down: a machine that makes one of them isn't free for another */
const chain=(g,S=new Set())=>{if(S.has(g))return S;S.add(g);const q=MK[g];if(q)for(const t in q[1].need)chain(t,S);return S;};
FAG.lack=g=>{const L=ns(),R=FAG.reach(),all=chain(g),walk=(g,d,to)=>{if(d>7)return'';const q=MK[g];let P=L.filter(N=>makes(N)===g&&(N.mach||N.kind==='loader'));
  if(!q){/* wood, gold: out of the bag */if(!P.length){const f=L.find(N=>N.kind==='loader'&&!all.has(makes(N))&&!(N.outB&&N.outB.length));return f?`${fp?'Right click':'Click'} the Loader · ${nm(g)}`:put('floader',nm(g));}return(profile.res[g]||0)>0||oreHas(g)>0||P.some(N=>N.outB&&N.outB.some(l=>l.items.length))||to&&(to.R.inv[g]||0)>=(facRec(to.kind,to.rec).need[g]||1)?'':`${nm(g)}: 0 in your bag`;}
  if(!P.length){/* only one that has no work yet: nobody has set it and it never ran, or nothing comes to it and nothing leaves it */const idle=N=>!R.has(N.k)&&!(N.outB&&N.outB.length),fresh=N=>N.rec.recipe==null&&!N.R.n&&!N.R.out&&!(N.R.busy>0),K=L.filter(N=>N.kind===q[0]),/* a new one starts out making the first good of its list: as long as nothing is joined to it, it is free for anything */free=K.find(N=>fresh(N)&&idle(N))||K.find(N=>!all.has(makes(N))&&(idle(N)||fresh(N)&&!(N.outB&&N.outB.length)));return free?`${fp?'Right click':'Click'} the ${mName(q[0])} · ${nm(g)}`:put(idOf(q[0]),nm(g));}
  /* the one that has most of what it needs */const T=Object.keys(q[1].need);let M=P[0],b=-1;for(const N of P){const S=R.get(N.k),n=T.filter(t=>S&&S.has(t)).length;if(n>b){b=n;M=N;}}
  for(const t of T){const w=walk(t,d+1,M);if(w)return w;if(!(R.get(M.k)&&R.get(M.k).has(t)))return from(t,who(mName(M.kind),g));}return'';};return walk(g,0);};
/* sold: is there a Sell box the good comes to */
FAG.lackSell=g=>{const w=FAG.lack(g);if(w)return w;const L=ns();if(!L.some(N=>N.kind==='sell'))return put('fsell');const R=FAG.reach();return L.some(N=>N.kind==='sell'&&R.get(N.k)&&R.get(N.k).has(g))?'':belt(who(mName(MK[g][0]),g),'Sell box');};
const digs=()=>ns().filter(N=>N.kind==='dig').length,tier=n=>Object.keys(PRTS).filter(k=>PRTS[k].tier===n),kinds=n=>tier(n).filter(k=>made(k)>0).length;
/* how far the heap for an advanced part is */
const heap=g=>{const[k,r]=MK[g],T=Object.entries(r.need);let b=0,all=0;for(const[,n]of T)all+=n;if(made(g))return[all,all];for(const N of ns())if(N.kind===k&&makes(N)===g){let s=0;for(const[t,n]of T)s+=N.R.busy>0?n:Math.min(n,N.R.inv[t]||0);b=Math.max(b,s);}return[Math.min(all-1,b),all];};
/* which machine holds a good up: down from the one that makes it to the first that never stands still */
const ran=()=>{const U={};for(const N of ns())if(PREC[N.kind])U[N.k]=N.R.n||0;return U;},slow=(U,dt)=>{const Z=new Map(),L=ns().filter(N=>PREC[N.kind]&&N.k in U),R=FAG.reach(),full=N=>((N.R.n||0)-U[N.k])*facRec(N.kind,N.rec).time/(dt*(facRate(N)||1))>.9;
 const walk=(g,d)=>{const P=L.filter(N=>makes(N)===g);if(!P.length&&ns().some(N=>N.kind==='loader'&&makes(N)===g))return'Loader';if(!P.length||d>6)return'';if(P.every(full))return mName(P[0].kind);for(const N of P)for(const t in facRec(N.kind,N.rec).need)if(!((N.R.inv[t]||0)>=facRec(N.kind,N.rec).need[t]*2)){const w=walk(t,d+1);if(w)return w;}return'';};
 for(const r of PREC.bcomb)if(PRTS[r.id]?.tier)for(const t in r.need)if(!Z.has(t)){const w=walk(t,0);if(w)Z.set(t,w);}return Z;};
/* something the heap needs runs into a Sell box as well */const sold=g=>{const C=chain(g),R=FAG.reach();for(const N of ns())if(N.kind==='sell'){const S=R.get(N.k);if(S)for(const t of S)if(t!==g&&C.has(t))return` · ${low(nm(t))} go to the Sell box too`;}return'';};
/* how fast the good that is furthest behind comes in, and when the heap is there: measured over a minute */
const PC={};const pace=g=>{const[k,r]=MK[g];let M=null,b=-1;for(const N of ns())if(N.kind===k&&makes(N)===g){let q=0;for(const t in r.need)q+=(N.R.inv[t]||0)/r.need[t];if(q>b){b=q;M=N;}}if(!M||M.R.busy>0)return'';let P=PC[g];const T=FAC.clock;if(!P||P.k!==M.k||P.T>T||P.n!==M.R.n)P=PC[g]={k:M.k,T,n:M.R.n,i:{...M.R.inv},u:ran(),v:P&&P.k===M.k?P.v:null,z:P&&P.k===M.k?P.z:null};if(T-P.T>30){const v={};for(const t in r.need)v[t]=Math.max(0,((M.R.inv[t]||0)-(P.i[t]||0))*60/(T-P.T));P.v=v;P.z=slow(P.u,T-P.T);if(T-P.T>60){P.T=T;P.i={...M.R.inv};P.u=ran();}}if(!P.v)return'';
 let w=null,m=0;for(const t in r.need){const h=r.need[t]-(M.R.inv[t]||0);if(h<=0)continue;const q=P.v[t]>.2?h/P.v[t]:1e4;if(q>m){m=q;w=t;}}return!w?'':m>=1e4?`${nm(w)}: none coming in`:`${nm(w)}: ${Math.round(P.v[w])} a minute · ${Math.max(1,Math.ceil(m))} min${sold(g)||(P.z&&P.z.has(w)?` · slowest: ${P.z.get(w)}`:'')}`;};
/* into the bag: a Storage box at its way out */
const lackBag=g=>{const w=FAG.lack(g);if(w)return w;const L=ns().filter(N=>N.kind==='store'),R=FAG.reach();return L.some(N=>R.get(N.k)&&R.get(N.k).has(g))?'':L.length?belt(who(mName(MK[g][0]),g),'Storage box'):put('fstore');};
const adv=()=>tier(1).find(k=>!made(k)&&ns().some(N=>makes(N)===k))||tier(1).find(k=>!made(k))||'mplate',top=()=>tier(2).find(k=>ns().some(N=>makes(N)===k))||'vengine';
/* id, what, [have, need], what is missing, ₵, 1 = paid by quarters. Not more than 24 of a good: that's what a machine holds with no belt at its way out */
const STEP=FAG.STEP=[['fa1','Put down an Ore drill',()=>[digs(),1],()=>_qLot()?put('bdrill'):`B to build, Structure → Lot · ₵${LOT_TILE} a square`,100],
 ['fa2','Make 10 iron bars',()=>[made('ibar'),10],()=>FAG.lack('ibar'),200],
 ['fa3','Sell 20 iron bars',()=>[G().s.ibar||0,20],()=>FAG.lackSell('ibar'),300],
 ['fa4','Make 20 metal sheets',()=>[made('plate'),20],()=>FAG.lack('plate'),500],
 ['fa5','Make 20 screws',()=>[made('screws'),20],()=>FAG.lack('screws'),600],
 ['fa7','Make a metal plate',()=>heap('mplate'),()=>FAG.lack('mplate')||pace('mplate'),200,1],
 ['fa12','A metal plate in your bag',()=>[profile.res.mplate||0,1],()=>lackBag('mplate')||pace('mplate'),100],
 ['fa6','2 Ore drills',()=>[ns().filter(N=>N.kind==='dig'&&N.outB&&N.outB.length).length,2],()=>digs()<2?put('bdrill'):belt(who(mName('dig'),makes(ns().find(N=>N.kind==='dig'&&!(N.outB&&N.outB.length))||{kind:'dig',rec:{}})),mName('forge')),200],
 ['fa13','Make 2 metal plates',()=>[made('mplate'),2],()=>FAG.lack('mplate')||pace('mplate'),1300],
 ['fa8','Make 20 circuit boards',()=>[made('circuit'),20],()=>FAG.lack('circuit'),800],
 ['fa9','Make a chip',()=>heap('mchip'),()=>FAG.lack('mchip')||pace('mchip'),1000,1],
 ['fa10','Make 4 kinds of advanced parts',()=>[kinds(1),4],()=>FAG.lack(adv())||pace(adv()),1500],
 ['fa11','Make an engine, a processor, a jet engine or a fusion core',()=>[kinds(2),1],()=>FAG.lack(top()),3000]];
const now=()=>{const D=G().d;return STEP.find(s=>!D[s[0]]);};FAG.now=now;
let onT=-9,onV=false;const on=()=>{const t=performance.now();if(t-onT>1000||t<onT){onT=t;onV=!CREATIVE&&!!profile.newHome&&here()==='nhome'&&skillHas('f7')&&(psStyles().includes('automator')||ns().some(N=>PREC[N.kind]));}return onV;};FAG.on=on;
const small=q=>[Math.min(q[0],q[1]),q[1]];
for(const s of STEP){QUESTS.push({id:s[0],at:'nhome',keep:1,on:()=>on()&&now()?.[0]===s[0],done:()=>!!profile.fag?.d?.[s[0]],t:s[1],get s(){let w='';try{w=s[3]();}catch(e){}return w||'₵'+fmt(left(G(),s));},n:()=>small(s[2]())});Q_BUILD.add(s[0]);}
/* what is made and sold at home */
{const e0=facEv;facEv=(w,N,t,n)=>{if(e0)e0(w,N,t,n);if(w!=='made'&&w!=='sold'||CREATIVE||mcfOn()||!PREC[N.kind]&&w==='made')return;const g=G();if(w==='made')g.m[t]=(g.m[t]||0)+n;else g.s[t]=(g.s[t]||0)+1;};}
/* the first plate */
let RU=null,RSB=null;const RUSH=7,RUSH_S=900,rush=(g,dt)=>{if(made('mplate')||g.d.fa7||(g.rs||0)>RUSH_S||!ns().some(N=>N.kind==='bcomb'&&makes(N)==='mplate')||FAG.lack('mplate')){RU=null;return;}FAG.reach();const E=FAG.ends,S=new Set();for(const N of ns())if(N.kind==='bcomb'&&makes(N)==='mplate')S.add(N.k);if(!S.size){RU=null;return;}const n0=S.size;for(let n=-1;n!==S.size;){n=S.size;for(const[k,L]of E)if(!S.has(k)&&L.some(q=>S.has(q.k)))S.add(k);}if(S.size===n0){RU=null;return;}
 let w=0;for(const N of ns())if(S.has(N.k)&&N.R.busy>0){w=1;break;}if(w)g.rs=(g.rs||0)+dt;if(!RU&&!g.ru){g.ru=1;RSL.say({t:'First metal plate',n:`Machines ${RUSH}× as fast`,gets:[],ic:ICON.mplate});}RU=S;RSB=new Set();for(const k of S)for(const q of E.get(k)||[])if(q.kind==='sell'||q.kind==='store')RSB.add(q.k);};
{const r0=facRate;facRate=N=>RU&&RU.has(N.k)&&PREC[N.kind]?r0(N)*RUSH:r0(N);}
/* what goes past the plate isn't faster: a Sell box or Storage box at that line takes one thing in 6 s meanwhile, about what a drill's line sent there before. The rest stays on the way to the Combiner */
{const t0=facTake;facTake=function(M,t,does,f=1){const b=RU&&t!=='mplate'&&RSB.has(M.k);if(b&&!(does&&!f)/* that one had its place already */&&(FAC.clock-(M.R.rsT??-9)<6||M.R.pend[t]>0))return false;const v=t0(M,t,does,f);if(b&&does&&v)M.R.rsT=FAC.clock;return v;};}
/* a quarter of a heap */
const quarter=(g,s,q)=>{const Q=g.q||(g.q={}),n=Math.min(3,Math.floor(q[0]/q[1]*4+1e-6)),h=Q[s[0]]||0;if(n<=h)return;Q[s[0]]=n;const c=Math.round(s[4]*.15)*(n-h);RSL.say({t:s[1],n:n*25+' %',gets:[`₵${fmt(c)}`],ic:PW.ic('ok')});PW.give({cr:c},here());saveProfile();QST.t=0;},left=(g,s)=>s[4]-(s[5]?Math.round(s[4]*.15)*((g.q||{})[s[0]]||0):0);
let tt=0;const tick=dt=>{if((tt-=dt)>0)return;tt=.5;if(!profile||!state||flight||!on()){RU=null;return;}const g=G();
 /* a factory that was there before the goals: what it has long done isn't paid */if(!g.v){g.v=1;for(const t in PRTS)if((profile.res[t]||0)>0)g.m[t]=profile.res[t];if(Object.keys(PRTS).some(t=>PRTS[t].tier&&g.m[t])||ns().filter(N=>PREC[N.kind]).length>6)STEP.forEach((s,i)=>{const q=s[2]();if(i<5||s[0]==='fa6'||q[0]>=q[1])g.d[s[0]]=1;});}
 /* paid the old way for the first plate: the second one was in it */if(g.v===1){g.v=2;if(g.d.fa7)g.d.fa13=1;}
 const s=now();if(!s){RU=null;return;}rush(g,.5);const q=s[2]();if(q[0]<q[1]){if(s[5])quarter(g,s,q);return;}RU=null;const c=left(g,s);g.d[s[0]]=1;saveProfile();RSL.say({t:'Goal',n:s[1],gets:[`₵${fmt(c)}`],ic:PW.ic('ok'),big:s[4]>=1000||!!s[5]});PW.give({cr:c},here());QST.t=0;};
{const f0=facFrame;facFrame=function(dt){f0(dt);safe(tick,dt);};}
/* in the panel of a big machine: which of its goods no belt brings yet, and who makes them; and that nothing takes away what it makes */
prtFrom=(N,rc)=>{if(!N.outB)return'';const S=FAG.reach().get(N.k),L=Object.keys(rc.need).filter(t=>!(S&&S.has(t))),O=!N.outB.length;if(!L.length&&!O)return'';
 return`<div class="ptU ptN">${L.map(t=>`<span>${ICON[t]||''}${esc(nm(t))} · no belt from ${MK[t]?'the '+esc(mName(MK[t][0])):'a Loader'}</span>`).join('')}${O?'<span>No belt out</span>':''}</div>`;};
}
