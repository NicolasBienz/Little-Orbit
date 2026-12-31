/* ---------- his businesses together: his own work, guests who go on to the next one, the ladder (13n5fd0) ----------
   Own work. BZV.care[kind] ('rst' and the four of BZV.K), 0..1: rises with every job he does himself there (BZV.careAdd: .10, a greeting .16, a prepared thing for a group .2) and is gone after about four minutes of nothing. How many guests want to come goes with it: BZV.careK = .55 at 0, 1 at 1. So four workers and an owner who only stands there bring little more than half. Not saved: it begins at .6. A stay somewhere else counts nothing (from afar it's half anyway, 13n5f4, 13n5fb6).
   A guest who isn't greeted yet can be greeted in the four (BZV.K[k].uses; the restaurant has its own): once each, and he leaves a little happier.
   On to the next one. Who leaves content (N.ok) may go to another open business of the same planet: LINK, the first of the list that has room; the same person comes walking there a few seconds later (BZV.hopTo, RSL.walkIn), once, not further. Counted in profile.bzg.x and, for each business, S.via (came from another one).
   The ladder: quests mg1.. (12q8's list) for whoever has an open business of any kind; done in order, each paid once. profile.bzg = {d {id: 1}, x sent on, g groups served, gg groups well prepared (13n5fd1), day, ...}. Tests: tools/playstyles/manager.js, tools/biz/ladder.js */
BZV.care={};var bzG;
{
const cl=BZV.cl,KIN=['rst',...BZV.ORD];
bzG=()=>{const G=profile.bzg||(profile.bzg={});G.d=G.d||{};return G;};
BZV.careOf=k=>BZV.care[k]??.6;
BZV.careAdd=(k,v=.10)=>{BZV.care[k]=cl(BZV.careOf(k)+v);};
/* several open at once: the care of one counts for three quarters in the others, and with nobody working anywhere each loses more (three idle ones brought 450 a minute together) */
BZV.careAny=()=>{let b=0;for(const k of BZV.opened())b=Math.max(b,BZV.careOf(k));return b;};
BZV.careK=k=>(k==='rst'?rstK():1)*care1(k);const care1=k=>{const n=Math.min(3,BZV.opened().length);if(n<2)return.55+.45*BZV.careOf(k);const c=Math.max(BZV.careOf(k),.75*BZV.careAny());const a=n<3?.43:.38;return a+(1-a)*c;};
/* what each may bring at most, of BZV.most1 */BZV.idleK=()=>{const n=Math.min(3,BZV.opened().length);return n<2?1:1-(n<3?.38:.4)*(1-Math.min(1,BZV.careAny()*1.6));};
/* the restaurant goes by its guests, not by a price that is held down: what it took a minute lately (three minutes' mean, without tips) against the most it may, and fewer guests come while it is over that */
let rR=0,rL=null;const rTot=()=>{const S=saved('rst');return S&&S.tot?(S.tot.takings||0):0;};
BZV.rstMost=()=>BZV.top()*.95/(1+.25*(Math.max(1,BZV.opened().length)-1))*BZV.idleK();
const rstK=()=>{const m=BZV.rstMost();return rR>m?Math.max(.1,(m/rR)**4):1;};
const rstGo=dt=>{const n=rTot(),d=rL===null||n<rL?0:n-rL;rL=n;rR+=d/3-rR*Math.min(1,dt/180);};
/* ================= who is open here ================= */
const saved=k=>k==='rst'?profile.rst&&profile.rst[here()]:profile.bzn&&profile.bzn[here()]&&profile.bzn[here()][k];
const rec=k=>k==='rst'?rslSave():bzSave(k),nm=k=>k==='rst'?'Restaurant':BZV.K[k].n;
const isOpen=k=>k==='rst'?!!(RSL.on&&RSL.ready&&RSL.V&&RSL.V.open()):BZV.B.some(V=>V.kind===k&&V.ready&&!V.miss.length&&bzSave(k).open);
BZV.nmOf=nm;BZV.recOf=rec;BZV.isOpen=isOpen;BZV.opened=()=>flight||!state?[]:KIN.filter(isOpen);
/* ================= on to the next one ================= */
const LINK={hotel:[['rst',.6],['zoo',.3],['park',.3],['store',.4]],zoo:[['store',.45],['rst',.35]],park:[['store',.4],['rst',.4]],rst:[['store',.2],['hotel',.12]],store:[['rst',.25]]};
BZV.LINK=LINK;
const roomIn=k=>{if(!isOpen(k))return false;if(k==='rst')return true;const V=BZV.B.find(V=>V.kind===k);return!V.K.bare(V)&&BZV.srv(V)&&V.K.room(V);};
BZV.pass=(k,N)=>{if(N.hop||N.ev||N.grp||N.reg)return null;for(const[to,p]of LINK[k]||[])if(roomIn(to)&&Math.random()<p*BZV.careK(to))return to;return null;};
const LOOK=['cols','B','build','fl','fx','str','hat','hair','nose','gait','slv','trs','fem','kid','mood','spk','head','pl','w'],same=N=>{const o={sc:N.sc0||N.sc};for(const k of LOOK)if(N[k]!==undefined)o[k]=N[k];return M=>{const{sc,...q}=o;Object.assign(M,q);if(M.sc0){M.sc0=sc;}else M.sc=sc;M.hop=1;M.item=0;};};
const GO=[];BZV.hops=GO;
BZV.hopTo=(k,N)=>{GO.push({k,f:N.sc0?same(N):same({...N,sc0:0}),t:2+Math.random()*3});};
const arrive=o=>{let N=null;if(o.k==='rst')N=RSL.walkIn(o.f);else if(roomIn(o.k)){const V=BZV.B.find(V=>V.kind===o.k);N=BZV.guest(V);if(N)o.f(N);}if(!N)return;const S=rec(o.k),G=bzG();S.via=(S.via||0)+1;G.x=(G.x||0)+1;BZV.store();};
/* ================= a greeting ================= */
const hi=N=>()=>{if(N.hi||N.over)return;N.hi=1;BZV.careAdd(N.V.kind,.16);N.V.sc=0;xpGain(1);try{sample('pop-large-bubble',{g:.3,rate:1.2});}catch(e){}};
for(const k of BZV.ORD){const K=BZV.K[k],u0=K.uses,h0=K.house;
 K.uses=V=>{const L=u0?u0(V):[];if(BZV.careOf(k)<.92&&bzSave(k).open){const me=BZV.me&&fp&&!fp.inRocket?BZV.me():null;if(me){let b=null,bd=7;for(const N of BZV.C.L){if(N.V!==V||!N.guest||N.hi||N.over||!N.on||N.lying||N.hs)continue;const d=N.p.distanceTo(me);if(d<bd){bd=d;b=N;}}if(b)L.push({k:'greet',p:b.p,m:BZV.head(b.p,1.95),name:k==='store'?'Customer':k==='hotel'?'Guest':'Visitor',tx:'Greet',calm:1,do:hi(b)});}}return L;};
 K.house=(V,S)=>[...h0(V,S),...rows(k)];}
if(!BZV.IC.greet)BZV.IC.greet='<svg viewBox="0 0 28 28" aria-hidden="true"><g fill="#fff7e4" stroke="#14112b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M9 24V13l-3-5c-.6-1.600 1.500-2.600 2.500-1.200L12 11V5c0-1.800 2.600-1.800 2.600 0v5l.6-5.500c.2-1.700 2.700-1.500 2.600.2L17.500 11l1.700-3.500c.8-1.500 3-.6 2.500 1l-2.500 9.500-2 6Z"/></g></svg>';
{const u0=rslUse;rslUse=function(){const o=rslReach(),r=u0.apply(this,arguments);if(o&&r&&o.job)BZV.careAdd('rst',o.k==='greet'?.14:o.k==='cook'?.2:.08);return r;};}
/* ================= the numbers in the books ================= */
const via=k=>{let n=0;const S=saved(k);if(S)n=S.via||0;return n;};
function rows(k){const L=[['Your own work',Math.round(BZV.careOf(k)*100)+'%']];if(BZV.opened().length>1||via(k))L.push(['From your other businesses',fmt(via(k))]);return L;}
BZV.tiles=k=>[...rows(k),...(k==='rst'?[['Most a minute','₵'+fmt(Math.round(BZV.rstMost()))]]:[])].map(q=>BZV.tile(...q)).join('');
/* ================= the ladder ================= */
const cnt=k=>k==='rst'?RSL.L.filter(N=>N.guest&&N.on&&!N.over).length:BZV.C?BZV.C.L.filter(N=>N.V&&N.V.kind===k&&N.guest&&!N.over).length:0;
/* how full: [taken, places] */const full=k=>{if(k==='rst'){const L=RSL.V.seats.filter(s=>!s.off);return[L.filter(s=>s.who).length,Math.min(12,L.length)];}const V=BZV.B.find(V=>V.kind===k);if(!V)return[0,8];if(k==='hotel'){const L=V.sh.filter(m=>!m.off);return[L.filter(m=>m.st===1).length,Math.min(8,Math.max(2,L.length))];}return[cnt(k),{store:5,zoo:6,park:6}[k]];};
const served=()=>{let n=0;for(const A of[profile.rst,profile.bzn])for(const w in A||{})if(A===profile.rst)n+=A[w].tot?.served||0;else for(const k in A[w])n+=A[w][k].tot?.served||0;return n;};
const hired=()=>{let n=0;for(const w in profile.rst||{})n+=profile.rst[w].unl||0;for(const w in profile.bzn||{})for(const k in profile.bzn[w])n+=profile.bzn[w][k].unl||0;return n;};
const best=()=>{let b=0;for(const k of BZV.opened()){const S=rec(k);if(S.hist.length>=8)b=Math.max(b,k==='rst'?rslStars(S):bzStars(S));}return b;};
BZV.servedAll=served;
const mx=(f)=>{let b=[0,1];for(const k of BZV.opened()){const q=f(k);if(q[0]/q[1]>b[0]/b[1]||b[1]===1&&b[0]===0)b=q;}return b;};
/* id, what, [have, need] now, ₵, how (short), only while this is true. What costs nothing comes before the first worker (₵3,200) */
const STEP=[['mg1','Serve your first guest',()=>[served(),1],50],['mg2','3 guests at once',()=>mx(k=>[cnt(k),3]),100],['mg3','A full house',()=>mx(full),200],['mgtb','Take orders at the table',()=>[isOpen('rst')?rslSave().tot.tb||0:0,3],200,'Books at the till · Orders: At the table',()=>isOpen('rst')],['mgmc','Write your own menu',()=>[isOpen('rst')&&!RMC.of(rslSave()).a?RMC.list().length:0,5],200,'Books at the till · Menu card',()=>isOpen('rst')&&rslMenuAll().length>4],['mgrs','Bring food to a room',()=>[isOpen('hotel')?bzSave('hotel').tot.rs||0:0,2],250,'Food in a fridge on the lot',()=>isOpen('hotel')],['mg5','Prepare for a group',()=>[bzG().gg||0,1],300,'Right click the booking at the till'],['mg4','Hire a worker',()=>[hired(),1],150,'Books at the till · Unlock a worker'],['mg6','4 stars',()=>[Math.round(best()*10)/10,4],300,'Books show what is missing'],['mg7','Open a second business',()=>[BZV.opened().length,2],400,'B to build · another lot · Store, Hotel, Zoo, Theme park'],['mg8','Guests who go on to your other business',()=>[bzG().x||0,10],400],['mg9','Serve 100 guests',()=>[served(),100],500],['mg10','Groups well prepared',()=>[bzG().gg||0,4],700],['mg11','Workers',()=>[hired(),4],800],['mg12','Open a third business',()=>[BZV.opened().length,3],1000],['mg13','Guests who go on to your other business',()=>[bzG().x||0,100],1500],['mg14','Serve 500 guests',()=>[served(),500],2000],['mg15','Groups well prepared',()=>[bzG().gg||0,15],2500]];
BZV.STEP=STEP;
const now=()=>{const D=bzG().d;return STEP.find(s=>!D[s[0]]&&(!s[5]||s[5]()));};BZV.stepNow=now;
QUESTS.push(...STEP.map(([id,t,n,cr,how])=>({id,at:'nhome',on:()=>!CREATIVE&&!!profile.newHome&&(!!profile.bzg?.d?.mg1||BZV.opened().length>0)&&now()?.[0]===id,done:()=>!!profile.bzg?.d?.[id],t,s:`${how?how+' · ':''}₵${fmt(cr)}`,n:()=>{const q=n();return[Math.min(q[0],q[1]),q[1]];}})));
let tt=0;const tick=dt=>{rstGo(dt);for(const k in BZV.care)BZV.care[k]=Math.max(0,BZV.care[k]-dt/240);for(const k of BZV.opened())if(BZV.care[k]==null)BZV.care[k]=.6;
 if(GO.length&&state)for(const o of GO.splice(0)){if((o.t-=dt)>0)GO.push(o);else if(!flight)arrive(o);}
 if((tt-=dt)>0)return;tt=.5;if(CREATIVE||!BZV.opened().length)return;/* who had a business before the ladder was there: what he has long done isn't paid once more */const G=bzG();if(!G.s){G.s=1;if(served()>40)for(const s of STEP.filter(s=>/^mg[1-9]$/.test(s[0]))){const q=s[2]();if(q[0]>=q[1])G.d[s[0]]=1;}saveProfile();}
 const s=now();if(!s)return;const q=s[2]();if(q[0]<q[1])return;G.d[s[0]]=1;saveProfile();RSL.say({t:'Goal',n:s[1],gets:[`₵${fmt(s[3])}`],ic:PW.ic('ok'),big:s[3]>=300});RSL.net=(RSL.net||0)+s[3];PW.give({cr:s[3]},here());};
{const b0=bolTick;bolTick=function(dt){b0(dt);safe(tick,dt);};}
}
