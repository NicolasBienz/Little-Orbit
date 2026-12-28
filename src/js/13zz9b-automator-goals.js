/* ---------- the Automator's goals at home (13zz9b) ----------
   Mecharis has its lessons (13r6), the Manager his ladder (13n5fd0); a factory on New Home had none: after the first smelter nothing said what comes next, and an advanced part is seven machines away.
   FAG.STEP: one after the other, each paid once, in the list under the map (12q8, `keep` = it stands beside the two others) and in build mode. The line under it says the very next thing that is missing, worked out from what stands there:
   FAG.lack(good) → a text, or '' when everything for it stands and is joined (then the reward is shown). It walks from the machine that makes it back to the ground: no machine · the wrong recipe · a way in without a belt.
   FAG.reach() → Map machine key → Set of the goods that come to it on belts (once a second at most), also what the panel of a big machine reads (prtFrom, 13zw).
   profile.fag = {d {step: 1}, m {good: made at home}, s {good: sold at home}}. For who has the skill Machines and either the profession or a machine of this kind at home. Test: tools/belts/goals.js ---------- */
var FAG={},prtFrom;
{const G=()=>{const g=profile.fag||(profile.fag={});g.d=g.d||{};g.m=g.m||{};g.s=g.s||{};return g;},made=t=>G().m[t]||0,nm=t=>FAC_GOODS[t]?.n||t;
/* which machine makes a good, and who makes it here */
const MK={},ID={};for(const k in PREC)for(const r of PREC[k])if(!(facGood(r) in MK)){MK[facGood(r)]=[k,r];}
const idOf=k=>ID[k]||(ID[k]=ITEMS.find(x=>x.fac===k&&!x.hide)?.id||''),mName=k=>ITEM_BY[idOf(k)]?.name||k,ns=()=>[...FAC.nodes.values()],makes=N=>facMakes(N.kind)?facGood(facRec(N.kind,N.rec)):N.kind==='loader'?N.rec.res||'stone':null;
let RC=null,RT=-9,RN=null;
FAG.reach=()=>{if(RC&&RN===FAC.nodes&&Math.abs(FAC.clock-RT)<1)return RC;const M=new Map(),E=new Map();for(const N of FAC.nodes.values()){const g=makes(N);if(!g||!N.outB||!N.outB.length)continue;const st=[...N.outB],seen=new Set(st),end=[];while(st.length){const l=st.pop(),q=l.to&&l.to.node;if(q){end.push(q);let S=M.get(q.k);if(!S)M.set(q.k,S=new Set());S.add(g);if((q.kind==='buf'||q.kind==='loader')&&q!==N)for(const n of q.outB||[])if(!seen.has(n)){seen.add(n);st.push(n);}}else for(const n of facNext(l))if(!seen.has(n)){seen.add(n);st.push(n);}}E.set(N.k,end);}
 RT=FAC.clock;RN=FAC.nodes;FAG.ends=E;return RC=M;};
const belt=(a,b)=>{const lk=locked('fbelt');if(lk)return lk;if(!fp&&BT.on)return`Click an orange arrow · ${b}`;const d=!fp&&tool==='item'?ITEM_BY[itemType]:null;if(d&&d.line&&!d.walk)return`Click a green arrow · ${a}`;return`B to build, Factory → Belts · ${a} → ${b}`;},/* the skill it hangs on comes first: the Oil pump, the Refinery and the Assembly line have one of their own (f8) */locked=id=>{const k=ITEM_BY[id]?.skill||(/^f(belt|sell|store|loader|split)/.test(id)?'f6':'');return k&&SKILL_BY[k]&&!skillHas(k)?`K · ${SKILL_BY[k].name} · ${SKILL_BY[k].cost||1} skill point`:'';},put=(id,why)=>locked(id)?locked(id):!fp&&tool==='item'&&itemType===id?`Click where the ${ITEM_BY[id].name} goes`:`B to build, Factory → ${id==='fsell'||id==='floader'||id==='fstore'?'In & out':'Machines'} · ${ITEM_BY[id].name}${why?' for '+(/^[A-Z][a-z]/.test(why)?why[0].toLowerCase()+why.slice(1):why):''}${ITEM_BY[id].price>state.credits?' · ₵'+fmt(ITEM_BY[id].price):''}`;
/* the goods a step wants, all the way down: a machine that makes one of them isn't free for another */
const chain=(g,S=new Set())=>{if(S.has(g))return S;S.add(g);const q=MK[g];if(q)for(const t in q[1].need)chain(t,S);return S;};
FAG.lack=g=>{const L=ns(),R=FAG.reach(),all=chain(g),walk=(g,d,to)=>{if(d>7)return'';const q=MK[g];let P=L.filter(N=>makes(N)===g&&(N.mach||N.kind==='loader'));
  if(!q){/* wood, gold: out of the bag */return P.length?'':put('floader',nm(g));}
  if(!P.length){/* only one that has no work yet: nobody has set it and it never ran, or nothing comes to it and nothing leaves it */const free=L.find(N=>N.kind===q[0]&&!all.has(makes(N))&&(N.rec.recipe==null&&!N.R.n&&!N.R.out&&!(N.R.busy>0)||!R.has(N.k)&&!(N.outB&&N.outB.length)));return free?`${fp?'Right click':'Click'} the ${mName(q[0])} · ${nm(g)}`:put(idOf(q[0]),nm(g));}
  /* the one that has most of what it needs */const T=Object.keys(q[1].need);let M=P[0],b=-1;for(const N of P){const S=R.get(N.k),n=T.filter(t=>S&&S.has(t)).length;if(n>b){b=n;M=N;}}
  for(const t of T){const w=walk(t,d+1,M);if(w)return w;if(!(R.get(M.k)&&R.get(M.k).has(t)))return belt(MK[t]?mName(MK[t][0]):'Loader',mName(M.kind));}return'';};return walk(g,0);};
/* sold: is there a Sell box the good comes to */
FAG.lackSell=g=>{const w=FAG.lack(g);if(w)return w;const L=ns();if(!L.some(N=>N.kind==='sell'))return put('fsell');const R=FAG.reach();return L.some(N=>N.kind==='sell'&&R.get(N.k)&&R.get(N.k).has(g))?'':belt(mName(MK[g][0]),'Sell box');};
const digs=()=>ns().filter(N=>N.kind==='dig').length,tier=n=>Object.keys(PRTS).filter(k=>PRTS[k].tier===n),kinds=n=>tier(n).filter(k=>made(k)>0).length;
/* how far the heap for an advanced part is */
const heap=g=>{const[k,r]=MK[g],T=Object.entries(r.need);let b=0,all=0;for(const[,n]of T)all+=n;if(made(g))return[all,all];for(const N of ns())if(N.kind===k&&makes(N)===g){let s=0;for(const[t,n]of T)s+=N.R.busy>0?n:Math.min(n,N.R.inv[t]||0);b=Math.max(b,s);}return[Math.min(all-1,b),all];};
/* how fast the good that is furthest behind comes in, and when the heap is there: measured over a minute */
const PC={};const pace=g=>{const[k,r]=MK[g];let M=null,b=-1;for(const N of ns())if(N.kind===k&&makes(N)===g){let q=0;for(const t in r.need)q+=(N.R.inv[t]||0)/r.need[t];if(q>b){b=q;M=N;}}if(!M||M.R.busy>0)return'';let P=PC[g];const T=FAC.clock;if(!P||P.k!==M.k||P.T>T||P.n!==M.R.n)P=PC[g]={k:M.k,T,n:M.R.n,i:{...M.R.inv},v:P&&P.k===M.k?P.v:null};if(T-P.T>30){const v={};for(const t in r.need)v[t]=Math.max(0,((M.R.inv[t]||0)-(P.i[t]||0))*60/(T-P.T));P.v=v;if(T-P.T>60){P.T=T;P.i={...M.R.inv};}}if(!P.v)return'';
 let w=null,m=0;for(const t in r.need){const h=r.need[t]-(M.R.inv[t]||0);if(h<=0)continue;const q=P.v[t]>.2?h/P.v[t]:1e4;if(q>m){m=q;w=t;}}return!w?'':m>=1e4?`${nm(w)}: none coming in`:`${nm(w)}: ${Math.round(P.v[w])} a minute · ${Math.max(1,Math.ceil(m))} min`;};
/* into the bag: a Storage box at its way out */
const lackBag=g=>{const w=FAG.lack(g);if(w)return w;const L=ns().filter(N=>N.kind==='store'),R=FAG.reach();return L.some(N=>R.get(N.k)&&R.get(N.k).has(g))?'':L.length?belt(mName(MK[g][0]),'Storage box'):put('fstore');};
const adv=()=>tier(1).find(k=>!made(k)&&ns().some(N=>makes(N)===k))||tier(1).find(k=>!made(k))||'mplate',top=()=>tier(2).find(k=>ns().some(N=>makes(N)===k))||'vengine';
/* id, what, [have, need], what is missing, ₵. Not more than 24 of a good: that's what a machine holds with no belt at its way out */
const STEP=FAG.STEP=[['fa1','Put down an Ore drill',()=>[digs(),1],()=>_qLot()?put('bdrill'):`B to build, Structure → Lot · ₵${LOT_TILE} a square`,100],
 ['fa2','Make 10 iron bars',()=>[made('ibar'),10],()=>FAG.lack('ibar'),200],
 ['fa3','Sell 20 iron bars',()=>[G().s.ibar||0,20],()=>FAG.lackSell('ibar'),300],
 ['fa4','Make 20 metal sheets',()=>[made('plate'),20],()=>FAG.lack('plate'),500],
 ['fa5','Make 20 screws',()=>[made('screws'),20],()=>FAG.lack('screws'),600],
 ['fa6','2 Ore drills',()=>[digs(),2],()=>put('bdrill'),500],
 ['fa7','Make a metal plate',()=>heap('mplate'),()=>FAG.lack('mplate')||pace('mplate'),1000],
 ['fa12','A metal plate in your bag',()=>[profile.res.mplate||0,1],()=>lackBag('mplate')||pace('mplate'),300],
 ['fa8','Make 20 circuit boards',()=>[made('circuit'),20],()=>FAG.lack('circuit'),800],
 ['fa9','Make a chip',()=>heap('mchip'),()=>FAG.lack('mchip')||pace('mchip'),1000],
 ['fa10','Make 4 kinds of advanced parts',()=>[kinds(1),4],()=>FAG.lack(adv())||pace(adv()),1500],
 ['fa11','Make an engine, a processor, a jet engine or a fusion core',()=>[kinds(2),1],()=>FAG.lack(top()),3000]];
const now=()=>{const D=G().d;return STEP.find(s=>!D[s[0]]);};FAG.now=now;
let onT=-9,onV=false;const on=()=>{const t=performance.now();if(t-onT>1000||t<onT){onT=t;onV=!CREATIVE&&!!profile.newHome&&here()==='nhome'&&skillHas('f7')&&(psStyles().includes('automator')||ns().some(N=>PREC[N.kind]));}return onV;};FAG.on=on;
const small=q=>[Math.min(q[0],q[1]),q[1]];
for(const s of STEP){QUESTS.push({id:s[0],at:'nhome',keep:1,on:()=>on()&&now()?.[0]===s[0],done:()=>!!profile.fag?.d?.[s[0]],t:s[1],get s(){let w='';try{w=s[3]();}catch(e){}return w||'₵'+fmt(s[4]);},n:()=>small(s[2]())});Q_BUILD.add(s[0]);}
/* what is made and sold at home */
{const e0=facEv;facEv=(w,N,t,n)=>{if(e0)e0(w,N,t,n);if(w!=='made'&&w!=='sold'||CREATIVE||mcfOn()||!PREC[N.kind]&&w==='made')return;const g=G();if(w==='made')g.m[t]=(g.m[t]||0)+n;else g.s[t]=(g.s[t]||0)+1;};}
let tt=0;const tick=dt=>{if((tt-=dt)>0)return;tt=.5;if(!profile||!state||flight||!on())return;const g=G();
 /* a factory that was there before the goals: what it has long done isn't paid */if(!g.v){g.v=1;for(const t in PRTS)if((profile.res[t]||0)>0)g.m[t]=profile.res[t];if(Object.keys(PRTS).some(t=>PRTS[t].tier&&g.m[t])||ns().filter(N=>PREC[N.kind]).length>6)STEP.forEach((s,i)=>{const q=s[2]();if(i<6||q[0]>=q[1])g.d[s[0]]=1;});}
 const s=now();if(!s)return;const q=s[2]();if(q[0]<q[1])return;g.d[s[0]]=1;saveProfile();RSL.say({t:'Goal',n:s[1],gets:[`₵${fmt(s[4])}`],ic:PW.ic('ok'),big:s[4]>=1000});PW.give({cr:s[4]},here());QST.t=0;};
{const f0=facFrame;facFrame=function(dt){f0(dt);safe(tick,dt);};}
/* in the panel of a big machine: which of its goods no belt brings yet, and who makes them; and that nothing takes away what it makes */
prtFrom=(N,rc)=>{if(!N.outB)return'';const S=FAG.reach().get(N.k),L=Object.keys(rc.need).filter(t=>!(S&&S.has(t))),O=!N.outB.length;if(!L.length&&!O)return'';
 return`<div class="ptU ptN">${L.map(t=>`<span>${ICON[t]||''}${esc(nm(t))} · no belt from ${MK[t]?'the '+esc(mName(MK[t][0])):'a Loader'}</span>`).join('')}${O?'<span>No belt out</span>':''}</div>`;};
}
