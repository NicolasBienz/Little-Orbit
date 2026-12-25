/* ---------- wishes: what the robots of Mecharis need you for (13r8c) ----------
   Up to three ordinary robots have a wish at a time (a mark over their head; a right click = the 'folk' spot of 13r8b, which asks mcwAct / mcwUse first). S = PW.S('mecharis'): S.wi [wish] · S.wn wishes fulfilled (= hearts, 13r8d gives the town its presents for them) · S.wf {name: how often you helped} · S.wt when the next one comes (seconds of play).
   A wish is plain data, saved: {n robot's name, k kind, ...}
     goods {g, q}      a few of something you can make already
     wind  {m}         his spring has run down: every right click is a turn; stop when the bar is full. One too many and he races off in circles
     parcel {to, s}    carry it to somebody else on the planet; in time = full pay, late = half
     hide  {s}         a child hides near its place; it giggles; the strip says cold, warm, hot
   MCWK[kind] = {on(N) may this robot have it now, make(N) → fields, ic(w), a(w) the words on the button, use(w,N), tick(w,N,dt)}. A new kind = a row here.
   Whoever you've helped wears a flower and greets you from further away. */
const MCWP={town:'Cogtown',clock:'Great Clockwork',dock:'Dock',works:'Works'};
const MCWK={},mcwS=()=>{const S=mcrS();if(!S.wi)S.wi=[];if(!S.wf)S.wf={};return S;},mcwN=n=>MCR.L.find(N=>N.name===n),mcwOf=N=>mcrS().wi?.find(w=>w.n===N.name),mcwOpen=()=>mcrS().st>=2&&(PW.rank('mecharis')>=2||(mcrS().phase||0)>=1);
/* the running one, if it runs by the clock */let MCWR=null;
const MCWI={wind:'<svg viewBox="0 0 32 32" aria-hidden="true"><g stroke="#14112b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M14 15h4v13h-4z" fill="#cfd6e4"/><circle cx="9.5" cy="9.500" r="6" fill="#ffd84a"/><circle cx="22.500" cy="9.500" r="6" fill="#ffd84a"/><circle cx="9.500" cy="9.500" r="2" fill="#14112b"/><circle cx="22.500" cy="9.500" r="2" fill="#14112b"/></g></svg>',
 heart:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 27.500C2 18 4 6.500 10.500 6.500c3 0 4.500 2 5.500 4 1-2 2.500-4 5.500-4C28 6.500 30 18 16 27.500z" fill="#ff6a78" stroke="#14112b" stroke-width="2.4" stroke-linejoin="round"/></svg>',
 eye:'<svg viewBox="0 0 32 32" aria-hidden="true"><g stroke="#14112b" stroke-width="2.4" stroke-linejoin="round"><path d="M2.500 16C8 7.500 24 7.500 29.500 16 24 24.500 8 24.500 2.500 16z" fill="#fff"/><circle cx="16" cy="16" r="5" fill="#14112b"/></g></svg>'};
const mcwSay=(N,lines,ans,end)=>{mcrFace(N,90);mcrVoice(N,5);PW.say('mec_r'+N.id,N.name,lines,ans&&ans.map(([t,f])=>[t,()=>{mcrDone(N);if(f)f();}]),{pitch:N.kind==='kid'?440:N.kind==='porter'?120:210+(N.id%6)*22,end:()=>{mcrDone(N);if(end)end();}});};
/* thank you: k = how well it went (1 = full pay) */
function mcwDone(w,N,k=1,sub=''){const S=mcwS(),i=S.wi.indexOf(w);if(i<0)return;S.wi.splice(i,1);S.wn=(S.wn||0)+1;S.wf[N.name]=(S.wf[N.name]||0)+1;S.wt=mcrRnd(45,90);if(MCWR===w){MCWR=null;PW.hud(null);}N.flags|=MCFL.flower;
  const F=PW.fair('mecharis',MCWK[w.k].min||1),v=w.k==='goods'?w.q*(MCF_GOODS[w.g]?.w||1)*2:0,cr=Math.round((F.cr*k+v)/5)*5,pts=Math.max(5,Math.round(F.pts*k*.8/5)*5),n=S.wn,gift=n%4===0?mcrRare(Math.random,PW.rank('mecharis')):null;
  PW.count('mecharis','wishes');PW.save();mcrSpark(N.p.clone().addScaledVector(_mlU.copy(N.p).normalize(),1.2),16,0xff8a98);mcrBub(N,'heart',2.6);
  PW.card({t:N.name,n:'Wish fulfilled',sub,ic:MCWI.heart,acc:'#e8a03c',gets:[...(CREATIVE?[]:['₵'+fmt(cr)]),`+${pts} Automator`,...(gift&&!CREATIVE?Object.keys(gift).map(g=>`${gift[g]} ${RESN[g]||g}`):[])]});PW.give({cr,pts,...(gift?{res:gift}:{})},'mecharis',N.p);
  if(typeof mctHeart==='function')mctHeart(n);}
/* ================= the kinds ================= */
const mcwGoods=()=>{const r=PW.rank('mecharis');return Object.keys(MCF_GOODS).filter(g=>MCF_GOODS[g].tier&&MCF_GOODS[g].r<=r&&PW.n('mecharis','made_'+g)>0);};
const MCWG=['I had one once. Then I leaned on it.','It’s for my window. I don’t have a window. One thing at a time.','My brother-in-law has some. He never stops talking about it.','Don’t ask what it’s for. It’s a hat.','I’d pay! I’ve been saving since the year the clock stopped.'];
MCWK.goods={min:.8,on:N=>N.role!=='kid'&&mcwGoods().length>0,make(){const L=mcwGoods().sort((a,b)=>MCF_GOODS[b].r-MCF_GOODS[a].r),g=mcrPick(L.slice(0,4)),q=Math.max(1,Math.min(30,mcrNice(PW.fair('mecharis',1).cr/MCF_GOODS[g].w)));return{g,q,l:Math.floor(Math.random()*MCWG.length)};},ic:w=>w.g,
 a:w=>CREATIVE||(profile.res[w.g]||0)>=w.q?'Here you are':'Talk',
 use(w,N){const need={[w.g]:w.q},t=mcrPlu(w.g,w.q);if(have(need)&&w.s){mcwGive(w,N,need);return;}w.s=1;PW.save();mcwSay(N,[MCWG[w.l]||MCWG[0],`Could you spare ${t}?`],have(need)?[[`Here, ${t}`,()=>mcwGive(w,N,need)],['Not now',null]]:null);}};
function mcwGive(w,N,need){if(!have(need))return;needPay(need);try{renderInv();renderHot();}catch(e){}N.re={p:'cheer',t:mcrT0()+3};mcrVoice(N,4);mcwDone(w,N);}
/* the spring */
MCWK.wind={min:.7,on:N=>N.role!=='lamp'&&N.role!=='kid',make:()=>({m:6+Math.floor(Math.random()*5)}),ic:()=>MCWI.wind,a:w=>w.c?'One more turn':'Wind him up',
 use(w,N){if(N.wz>mcrT0())return;w.c=(w.c||0)+1;w.i=1.5;MCWR=w;N.wz=mcrT0()+.16;const p=N.p,q=w.c/w.m;mcrHear(p,'mechanical-ratchet-heavy',{g:.4,rate:.95+q*.75,dur:.26});if(q>.7)mcrHear(p,'lum-creak',{g:.16,rate:1.2+q,dur:.25});N.sq=.2;
  if(w.c>w.m){/* one too many */w.k2=1;mcrHear(p,'move-spring',{g:.5,rate:1.2});mcrBub(N,'bang',1.6);MCWR=null;PW.hud(null);N.wind0=0;mcwCrazy(N);mcwDone(w,N,.5,'Wound too tight');}},
 tick(w,N,dt){/* he stands where the spring gave up */if(!N.sit&&!N.crew)N.re={p:'frozen',t:mcrT0()+.6};if(!w.c)return;const q=w.c/w.m;if(MCWR===w)PW.hud({t:N.name,s:`${w.c} / ${w.m}`,pr:q});w.i-=dt;if(w.i>0)return;if(q>.7){N.re={p:'startled',t:mcrT0()+1,then:()=>{N.re={p:q>.99?'dance':'cheer',t:mcrT0()+4};}};mcwDone(w,N,q>.99?1.5:1,q>.99?'Wound to the last tooth':'');}else if(w.i<-1.5){w.c=0;if(MCWR===w){MCWR=null;PW.hud(null);}mcrHear(N.p,'move-spring',{g:.25,rate:.7});mcrBub(N,'zzz',2);}}};
/* round and round, arms up, for eight seconds */
function mcwCrazy(N){const at=N.at&&MCN[N.at]?N.at:'town',[x0,z0]=mecXZ(at,N.p.clone().normalize()),a0=Math.random()*6.28;mcrSend(N,function*(){for(let i=0;i<14;i++){const a=a0+i*.9;yield{go:mcrSpotAt(at,x0+Math.sin(a)*2.2,z0+Math.cos(a)*2.2),run:3.2};if(i%4===0)mcrBub(N,mcrPick(['!','star','bang']),1);}N.v=0;yield{wait:1.5,pose:'startled'};yield{wait:2.5,pose:'laugh'};}());}
/* the parcel */
MCWK.parcel={min:1.3,on:N=>N.role!=='kid'&&mcrHour()!=='night',make(N){const T=MCR.L.filter(M=>M!==N&&M.on&&M.role!=='dog'&&M.role!=='kid'&&(M.cast||M.role==='hand'||M.role==='dock')&&(M.cast||!mcwOf(M))&&M.cid!=='rivett'&&M.at&&M.p.distanceTo(N.p)>38);return T.length?{to:mcrPick(T).name}:null;},ic:()=>'crate',a:w=>w.s==null?'Talk':'“Hurry!”',
 use(w,N){const T=mcwN(w.to);if(!T){mcwDrop(w);return;}if(w.s!=null){mcrBub(N,'!');mcrVoice(N,2);return;}const M=Math.round(T.p.distanceTo(N.p)),s=Math.round(20+M*.42);mcwSay(N,[mcrPick(['I promised this parcel for today. Today was yesterday.','My wheel squeaks on the long road. Could you run this over?','Don’t shake it. Or do. It’s bolts. Everything here is bolts.'])],MCWR?[['I’m already busy',null]]:[[`To ${w.to} · ${MCWP[T.at]||'on the road'} · ${PW.time(s)}`,()=>{w.s=w.s0=s;MCWR=w;PW.save();mcrHear(N.p,'pop-large-in',{g:.4});}],['Not now',null]]);},
 tick(w,N,dt){if(w.s==null)return;if(!MCWR)MCWR=w;const T=mcwN(w.to);if(!T){mcwDrop(w);return;}if(!dlg&&!mousePanel()&&!CIN.on)w.s-=dt;if(MCWR===w)PW.hud(w.s>0?{t:`Parcel for ${w.to}`,secs:Math.ceil(w.s),pr:w.s/w.s0}:{t:`Parcel for ${w.to}`,s:'Late'});if(!T.re&&!T.crew&&T.p.distanceTo(mcrMe(_mlA))<16)T.re={p:'wave',t:mcrT0()+1.5,look:mcrMe().addScaledVector(fp.p,1.1)};}};
/* the one it's for: his spot comes before what else you could do with him */
{const v=new THREE.Vector3(),T=()=>MCWR&&MCWR.k==='parcel'&&MCWR.s!=null?mcwN(MCWR.to):null;PW.spot('mecharis',{id:'parcel',r:3.2,at:()=>{const N=T();return N?v.copy(N.p).addScaledVector(_mlU.copy(N.p).normalize(),1.02):null;},on:()=>MCLIFE.ready&&!!T(),t:()=>MCWR.to,a:'Hand over the parcel',use(){const w=MCWR,N=T();if(!N)return;N.re={p:'cheer',t:mcrT0()+3};mcrVoice(N,5);mcrHear(N.p,'pop-large-in',{g:.4,rate:.8});mcwDone(w,mcwN(w.n)||N,w.s>0?1:.5,w.s>0?`${PW.time(Math.floor(w.s))} left`:'Late');}});
 PW.mark('mecharis',()=>{const N=T();return N?[{at:N.p.clone().addScaledVector(_mlU.copy(N.p).normalize(),1.75),ic:'crate',c:'#ffd84a',edge:1,t:N.name}]:null;});}
/* hide and seek */
MCWK.hide={min:1,on:N=>N.role==='kid'&&mcrHour()!=='night',make:()=>({}),ic:()=>MCWI.eye,a:w=>w.s==null?'Talk':'Found you!',
 use(w,N){if(w.s!=null){N.re=null;mcrSend(N,function*(){yield{wait:3,pose:'cheer'};}());mcrVoice(N,6);mcrBub(N,'!',1.4);mcwDone(w,N,w.s>0?1:.5,w.s>0?`${PW.time(Math.floor(w.s))} left`:'');return;}
  mcwSay(N,[mcrPick(['I hide, you seek! No peeking. I can hear your eyes.','Nobody ever finds me. Last time it took them a year!'])],MCWR?[['I’m already busy',null]]:[['One, two, three …',()=>{const at=MCN[N.at]?N.at:'town',G=MCN[at];let best=null,bq=1e9;for(let i=0;i<90;i++){const s=mcrAny(at,9,Math.min(24,G.r-3)),k=navK(G,...s.xz);if(k<0)continue;let q=0;for(const[a,b]of[[3,0],[-3,0],[0,3],[0,-3],[2,2],[-2,-2]]){const j=navK(G,s.xz[0]+a,s.xz[1]+b);if(j>=0&&G.ok[j])q++;}const d=s.p.distanceTo(N.p);if(d<8)q+=4;if(q<bq){bq=q;best=s;}}if(!best)return;w.s=w.s0=95;w.h=0;MCWR=w;mcrSend(N,function*(){yield{go:best,run:2.6};let g=2;yield{pose:'cower',until:()=>w.s==null||!mcwS().wi.includes(w),each:dt=>{if((g-=dt)<0){g=mcrRnd(3,5.5);mcrHear(N.p,'lum-voice',{g:.3,rate:2.3,dur:.14,reach:30});mcrHear(N.p,'lum-voice',{g:.3,rate:2.6,dur:.12,at:.16,reach:30});}}};}());}],['Later',null]]);},
 tick(w,N,dt){if(w.s==null)return;if(!MCWR)MCWR=w;if(MCWR!==w)return;if(!dlg&&!mousePanel())w.s-=dt;const d=N.p.distanceTo(mcrMe(_mlA));PW.hud({t:`Find ${N.name}`,s:d<7?'Hot':d<14?'Warm':'Cold',secs:Math.max(0,Math.ceil(w.s))});if(w.s<-1){/* he gives up waiting and comes out */w.s=null;MCWR=null;PW.hud(null);mcrSend(N,function*(){yield{wait:2.5,pose:'laugh'};}());toast(`${N.name} won`);}}};
/* ================= they come and go ================= */
const mcwDrop=w=>{const S=mcwS(),i=S.wi.indexOf(w);if(i>=0)S.wi.splice(i,1);if(MCWR===w){MCWR=null;PW.hud(null);}PW.save();};
function mcwNew(){const S=mcwS(),L=MCR.L.filter(N=>N.on&&N.life&&!N.cast&&N.role!=='dog'&&!N.sit&&!N.crew&&!N.re&&N.at&&N.name!==S.wl&&!mcwOf(N)),near=L.filter(N=>N.at==='town');if(!L.length)return 0;
  /* the first ones live in Cogtown: that's how you get to know it; and every kind has its turn */
  const ks=Object.keys(MCWK).sort((a,b)=>S.wi.filter(w=>w.k===a).length-S.wi.filter(w=>w.k===b).length+(Math.random()-.5)*.9+(a===S.wk?.8:0)-(b===S.wk?.8:0));
  for(const k of ks){const M=((S.wn||0)<3&&near.length?near:L).filter(N=>MCWK[k].on(N));if(!M.length)continue;const N=mcrPick(M),o=MCWK[k].make(N);if(!o)continue;S.wi.push({n:N.name,k,...o});S.wl=N.name;S.wk=k;PW.save();return 1;}return 0;}
/* what the spot over an ordinary robot says and does (13r8b) */
function mcwAct(N){const w=mcwOf(N);return w?MCWK[w.k].a(w):null;}
function mcwUse(N){const w=mcwOf(N);if(!w)return false;MCWK[w.k].use(w,N);return true;}
let mcwT=0;MCRTK.push((dt,t)=>{if(!fp||fp.inRocket||flight||!mcwOpen())return;const S=mcwS();
  for(const w of[...S.wi]){const N=mcwN(w.n);if(!N||!MCWK[w.k]){mcwDrop(w);continue;}if(MCWK[w.k].tick)MCWK[w.k].tick(w,N,dt);}
  if((mcwT-=dt)>0)return;mcwT=1;for(const n in S.wf){const N=mcwN(n);if(N&&!(N.flags&MCFL.flower))N.flags|=MCFL.flower;
    /* your friends see you from further away */if(N&&!N.re&&!N.crew&&!N.sit&&!N.cmd?.sit&&N.d<13&&N.d>4&&N.pose!=='sleep'&&t>(N.hiT||0)&&!mcwOf(N)){N.hiT=t+70;N.re={p:mcrPick(['wave','salute','cheer']),t:t+2.2,look:mcrMe().addScaledVector(fp.p,1.1)};mcrBub(N,'heart',2);}}
  if(S.wt==null)S.wt=0;if(S.wi.length<3&&(S.wt-=1)<=0){mcwNew();S.wt=S.wi.length<2?4:mcrRnd(60,120);}});
MEC_OUT.push(()=>{if(MCWR){MCWR=null;PW.hud(null);}});
/* coming back: a clock that ran when you left starts again from the beginning */
MEC_IN.push(()=>{const S=mcrS();for(const w of S.wi||[]){if(w.k==='wind')w.c=0;else if(w.k==='hide'||w.k==='parcel')w.s=null;}});
PW.mark('mecharis',()=>{const S=mcrS();if(!MCLIFE.ready||!S.wi||!mcwOpen()||MCWR&&MCWR.k!=='goods')return null;const L=[],first=!(S.wn>0);let b=0;for(const w of S.wi){const N=mcwN(w.n);if(!N||!MCWK[w.k])continue;L.push({at:N.p.clone().addScaledVector(_mlU.copy(N.p).normalize(),(N.kind==='kid'?1.25:1.75)*N.sc),ic:MCWK[w.k].ic(w),c:'#ff8a98',edge:first&&!b++?1:0,far:first?900:75,t:N.name});}return L;});
PW.goal('mecharis',[{id:'wish1',t:'Fulfil a wish in Cogtown',on:()=>mcwOpen()&&PW.n('mecharis','firstjob')>0,done:()=>(mcrS().wn||0)>0,pts:20}]);
