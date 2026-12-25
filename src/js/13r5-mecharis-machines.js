/* ---------- the factory of Mecharis 2: its machines, electricity, their panels (13r5) ----------
   Makers (FAC_KINDS, 13r4): msmelt Smelter, mpress Press, massem Assembler, mrefine Refinery, mbench Clockmaker's bench. Others (FAC_HOOK): mgate Intake (an overland belt ends in it), mship Dispatch (sends what the planet asks for), msteam Steam engine.
   Without goods: mspring Mainspring motor (wound by hand: rec.wu = until when it runs), mfly Flywheel (keeps electricity), mcoil Heartbeat coil, mboard Switchboard. A row in MCM: {kind, rank, price, need (electricity), give}. They work at home too, once their rank is reached.
   Electricity: mcfPower every .25 s. MCFX.pw = {have, need, sat 0..1 how fast everything runs, trip seconds left of a blackout, st what the flywheels hold, cap}. Too little: all go slower; more than a third too much for a while: the breaker trips. The first floor of it all is 12v5's powerList (mills, turbines, generators, fridges), wrapped here.
   Each machine: R.sp speed, R.st 1 works 2 waits 3 full 4 no electricity, R.use 0..1 how busy over the last minute, rec.oc overclocking .5 1 1.5 2 (takes oc² electricity). ---------- */
var MCM={msmelt:{k:'smelt',r:1,p:400,u:1,n:'Smelter'},mpress:{k:'press',r:2,p:700,u:1,n:'Press'},massem:{k:'assem',r:3,p:1800,u:2,n:'Assembler'},mrefine:{k:'refine',r:5,p:3200,u:2,n:'Refinery'},mbench:{k:'bench',r:8,p:12000,u:4,n:"Clockmaker's bench"},
 mgate:{k:'gate',r:1,p:150,n:'Intake',on:1},mship:{k:'ship',r:1,p:300,n:'Dispatch',on:1},mspring:{k:'spr',r:1,p:350,g:6,n:'Mainspring motor'},msteam:{k:'steam',r:2,p:1600,g:20,n:'Steam engine'},mfly:{k:'fly',r:6,p:4000,n:'Flywheel'},mcoil:{k:'coil',r:9,p:38000,g:100,n:'Heartbeat coil'},mboard:{k:'board',r:2,p:200,n:'Switchboard'}};
var MCM_K={};for(const id in MCM)MCM_K[MCM[id].k]=id;
var mcfOc=()=>CREATIVE||DEV_BUILD||mcfRank()>=6,mcfWind=()=>240+60*PWU('wind'),MCF_COAL=15;
for(const id in MCM){const m=MCM[id];ITEMS.push({id,name:m.n,cat:'home',th:'earth',price:m.p,mcr:m.r,mcOn:m.on,fac:m.k,quarter:1,make:LATER});ITEM_BY[id]=ITEMS[ITEMS.length-1];if(m.u)PWR_USE[id]=m.u;FAC_ASK[m.k]=m.k==='board'?2.2:2.8;}
/* the build menu */BROOMS.factory.unshift(['mcmake','Works',['msmelt','mpress','massem','mrefine','mbench','mgate','mship']]);{const r=BROOMS.factory.find(q=>q[0]==='fpower');r[2]=['mspring','msteam','mfly','mcoil','mboard',...r[2]];}
/* two thumps, a pause: 0..1 */
function mcfBeat(t){const q=t/2.6%1;return q<.5?Math.max(0,Math.sin(q/.16*Math.PI))*(q<.16?1:q<.34?0:0)+(q>.2&&q<.36?.7*Math.sin((q-.2)/.16*Math.PI):0):0;}
/* ================= electricity ================= */
{const p0=powerList;powerList=function(){const P=p0(),now=Date.now(),on=mcfOn();for(const k in state.items){const r=state.items[k],m=MCM[r.type];if(!m||r.bp)continue;if(m.k==='spr'){if(r.wu>now)P.have+=m.g;}else if(m.k==='steam'){const R=FAC.rt.get(k);if(R&&R.burn>0)P.have+=m.g;}else if(m.k==='coil')P.have+=on?m.g*(.6+.9*mcfBeat(performance.now()/1000)):30;else if(m.u&&r.oc&&r.oc!==1)P.need+=m.u*(r.oc*r.oc-1);}
  if(on&&MCFX.more)MCFX.more(P);return P;};}
function mcfPower(dt){const p=MCFX.pw,P=powerList();let cap=0,has=0;for(const N of FAC.nodes.values()){const m=MCM[N.rec.type];if(!m)continue;has=1;if(m.k==='fly')cap+=600;}if(!has&&!mcfOn()){p.sat=1;return;}
  p.have=P.have;p.need=P.need;p.cap=cap;p.st=Math.min(cap,p.st||0);
  if(p.trip>0){p.trip-=dt;p.sat=0;if(p.trip<=0)mcfReset();return;}
  let have=P.have;const d=have-p.need;if(d>0)p.st=Math.min(cap,p.st+d*dt);else if(p.st>0){const u=Math.min(p.st,-d*dt);p.st-=u;have+=u/dt;}
  const s=p.need>0?Math.min(1,have/p.need):1;p.sat+=(s-p.sat)*Math.min(1,dt*4);if(s>.999&&p.sat>.98)p.sat=1;
  /* much too much for eight seconds: out it goes */if(have>0&&p.need>have*1.34){p.ov=(p.ov||0)+dt;if(p.ov>1.5&&!p.warn){p.warn=1;sample('lum-hiss',{g:.35,rate:1.4});toast(`Too little electricity · ${Math.round(have)} of ${Math.round(p.need)}`,false,4000);}if(p.ov>8)mcfTrip();}else{p.ov=Math.max(0,(p.ov||0)-dt*2);if(!p.ov)p.warn=0;}}
function mcfTrip(){const p=MCFX.pw;p.trip=30;p.ov=0;p.sat=0;p.warn=0;sample('impact-heavy-soft',{g:.7,rate:.7});sample('transform-empty',{g:.6,rate:.6,at:.08});toast('Blackout · too many machines for the electricity there is',false,5000);window.mcrOn?.('blackout',{});if(MCFX.lights)MCFX.lights(0);}
function mcfReset(){const p=MCFX.pw;p.trip=0;p.ov=0;sample('mechanical-switch-heavy',{g:.7});sample('transform-fill',{g:.5,rate:.8,at:.15});window.mcrOn?.('poweron',{});if(MCFX.lights)MCFX.lights(1);}
/* how fast a machine works */
{const r0=facRate;facRate=N=>{const m=MCM[N.rec.type];return m&&m.u?(mcfOc()&&N.rec.oc||1)*MCFX.pw.sat:r0(N);};}
/* ================= the ones that make nothing ================= */
var mcfHas=R=>{let n=0;for(const k in R.inv)n+=R.inv[k];return n;};
/* an Intake with several ores gives a belt only what the machines at its end can use; one that leads nowhere yet gets something only while there's one sort */
FAC_HOOK.gate={src:1,step(N,R,dt,give){R.sw=(R.sw||0)+dt;if(R.sw>2){R.sw=0;for(const l of N.outB)facSweep([l],Object.keys(R.inv).some(q=>facUses(l,q)===2)?2:1);}R.emit-=dt;if(R.emit>0)return;R.emit=.03;const L=Object.keys(R.inv);for(let i=0;i<L.length;i++){const t=L[(R.gi=((R.gi||0)+1))%L.length];if(R.inv[t]>=1){if(give(t,l=>facUses(l,t)===2||L.length<2&&facUses(l,t)!==0||facUses(l,t)===1&&!L.some(q=>facUses(l,q)===2))){R.inv[t]--;if(!R.inv[t])delete R.inv[t];R.blink=1.2;}return;}}},open:mcfPanel};
FAC_HOOK.steam={take(N,t,does,f){const R=N.R;if(t!=='coal'||f&&(R.inv.coal||0)+(R.pend.coal||0)>=20)return false;if(does)R.inv.coal=(R.inv.coal||0)+1;return true;},step(N,R,dt){R.sp=1;if(R.burn>0)R.burn-=dt;if(!(R.burn>0)&&(R.inv.coal||0)>=1&&!(MCFX.pw.trip>0)){R.inv.coal--;R.burn=(R.burn||0)+60/MCF_COAL;facEv&&facEv('used',N,'coal',1);}},open:mcfPanel};
/* Dispatch: takes only what somebody wants (rec.to 'clock' or 'ship'), hands it over in a parcel every second and a half */
var mcfWants=w=>{try{return typeof mcrWant==='function'&&mcrWant(w)||{};}catch(e){return{};}},mcfTo=r=>r.to||'clock';
FAC_HOOK.ship={take(N,t,does,f){const R=N.R,w=R.want&&R.want[t]||0;if(f&&(R.inv[t]||0)+(R.pend[t]||0)>=Math.min(w,8))return false;if(does){R.inv[t]=(R.inv[t]||0)+1;R.blink=1.6;}return true;},
 step(N,R,dt){R.wt=(R.wt||0)-dt;if(R.wt>0)return;R.wt=1.5;R.want=mcfWants(mcfTo(N.rec));for(const t in R.inv){const n=R.inv[t];if(!n)continue;let a=0;try{a=typeof mcrTake==='function'?mcrTake(mcfTo(N.rec),t,n)|0:0;}catch(e){}if(a>0){facEv&&facEv('ship',N,t,a);MCFX.sent&&MCFX.sent(N,t,a);}/* not wanted after all: into your bag */if(n>a)facBack(t,n-a);delete R.inv[t];R.want[t]=Math.max(0,(R.want[t]||0)-a);}},open:mcfPanel};
for(const k of['spr','fly','coil','board'])FAC_HOOK[k]={open:mcfPanel};
/* winding a motor by hand: right click, no menu */
function mcfWindUp(N){const now=Date.now(),r=N.rec,F=mcfWind()*1e3,on=r.wu>now;r.wu=Math.min(now+F*2,Math.max(now,r.wu||0)+F);const o=objs.items.get(N.k);if(o){let G=o;o.traverse(q=>{if(q.userData.parts&&q.userData.parts.Key)G=q;});G.userData.wind=1;}for(let i=0;i<4;i++)sample('mechanical-ratchet-heavy',{g:.4,at:i*.17,rate:1+.06*i,dur:.16});FAC.dirtySave=1;toast(`Wound · ${Math.round((r.wu-now)/60e3)} min`,true);MCFX.did&&MCFX.did('wind');return on;}
/* ================= what state is it in, how busy ================= four times a second */
function mcfLook(dt){const p=MCFX.pw;for(const N of FAC.nodes.values()){const k=N.kind,R=N.R;/* a motor that has just run down says so */if(k==='spr'){const on=N.rec.wu>Date.now();if(R.on&&!on&&mcfOn())toast(`${MCM[N.rec.type].n} has run down`);R.on=on;}if(!facMakes(k)){if(MCM[N.rec.type])R.st=k==='spr'?(N.rec.wu>Date.now()?1:4):k==='steam'?(R.burn>0?1:p.trip>0?4:2):k==='fly'||k==='coil'||k==='board'?(p.trip>0?4:1):k==='gate'?(R.blink>0?1:mcfHas(R)?3:2):R.blink>0?1:2;continue;}
   const mc=!!MCM[N.rec.type],rc=facRec(k,N.rec),full=R.out+rc.n>facOutMax(k);R.st=mc&&p.sat<.02?4:R.busy>0?1:full?3:2;R.why=R.st===2?Object.keys(rc.need).filter(t=>(R.inv[t]||0)<rc.need[t]):null;
   /* the share of the last minute it was at work, at the speed it should have */const b=R.st===1?(mc?p.sat:1):0;R.us=(R.us??b);R.use=R.us=R.us+(b-R.us)*Math.min(1,dt/20);}}
var mcfStTxt=(N)=>{const R=N.R;return R.st===1?'Working':R.st===3?'Full · nothing takes what it makes':R.st===4?MCFX.pw.trip>0?'Blackout':'No electricity':R.why&&R.why.length?'Waiting for '+R.why.map(t=>FAC_GOODS[t].n.toLowerCase()).join(' and '):'Waiting';};
var MCF_STC={1:'#7dff6a',2:'#ffc02a',3:'#ffc02a',4:'#ff5a4a'};
/* ================= the panels ================= */
var mcfN=v=>v>=10||Math.abs(v-Math.round(v))<.05?String(Math.round(v)):v.toFixed(1),mcfGoodB=(t,x,c='')=>`<span class="mcG ${c}">${ICON[t]||''}<b>${x}</b><small>${esc(FAC_GOODS[t].n)}</small></span>`;
var mcfPwLine=()=>{const p=MCFX.pw,o=p.need>p.have+p.st;return`<div class="mcP ${p.trip>0||o?'bad':''}">${BOLT_SVG}<b>${Math.round(p.need)} of ${Math.round(p.have)}</b><small>${p.trip>0?`Blackout · ${Math.ceil(p.trip)} s`:'used on this planet'}</small></div>`;};
function mcfPanel(N,el){const k=N.kind,m=MCM[N.rec.type],R=N.R,X='<button data-x="1" class="x">Close</button>',H=`<h3>${esc(m.n)}<i class="mcL" style="background:${MCF_STC[R.st]||'#888'}"></i></h3>`;
  if(FAC_KINDS[k]){const rc=facRec(k,N.rec),sp=(mcfOc()&&N.rec.oc||1),g=facGood(rc),all=FAC_KINDS[k].L,cl=all.find(r=>!r.alt&&!r.ok());
   el.innerHTML=H+`<p class="mcS">${mcfStTxt(N)}</p><div class="mcU"><i style="width:${Math.round((R.use||0)*100)}%"></i><b>${Math.round((R.use||0)*100)} %</b></div>
    <div class="mcR">${Object.entries(rc.need).map(([t,n])=>mcfGoodB(t,mcfN(mcfPer(rc,n)*sp),R.why&&R.why.includes(t)?'no':'')).join('')}<em>→</em>${mcfGoodB(g,mcfN(mcfPer(rc)*sp),'out')}<small>a minute</small></div>
    ${mcfOc()?`<div class="mcO"><span>Speed</span>${[.5,1,1.5,2].map(v=>`<button data-m="oc:${v}" class="${sp===v?'on':''}">${v*100} %<small>${BOLT_SVG}${mcfN(m.u*v*v)}</small></button>`).join('')}</div>`:''}${mcfPwLine()}
    <div class="mcC">${facList(k).map(r=>`<button data-m="rc:${r.id}" class="${r.id===rc.id?'on':''}">${ICON[facGood(r)]}<b>${esc(r.name)}</b><small>${Object.entries(r.need).map(([t,n])=>`${mcfN(mcfPer(r,n))} ${FAC_GOODS[t].n.toLowerCase()}`).join(' + ')} → ${mcfN(mcfPer(r))}</small></button>`).join('')}${cl?`<button disabled>${ICON[facGood(cl)]}<b>${esc(cl.name)}</b><small>Rank ${cl.r}</small></button>`:''}</div>${X}`;}
  else if(k==='steam')el.innerHTML=H+`<p class="mcS">${R.burn>0?'Working':'Waiting for coal'}</p><div class="mcR">${mcfGoodB('coal',MCF_COAL)}<em>→</em><span class="mcG out">${BOLT_SVG}<b>${m.g}</b><small>Electricity</small></span><small>a minute</small></div><p>Coal inside: ${R.inv.coal||0} of 20${(profile.res.coal||0)>0&&(R.inv.coal||0)<20?` <button data-m="coal">Put in ${Math.min(20-(R.inv.coal||0),profile.res.coal)}</button>`:''}</p>${mcfPwLine()}${X}`;
  else if(k==='ship'){const w=mcfWants(mcfTo(N.rec)),L=Object.entries(w).filter(q=>q[1]>0);el.innerHTML=H+`<div class="mcO"><span>Sends to</span>${[['clock','Great Clockwork'],['ship','Orders']].map(([v,n])=>`<button data-m="to:${v}" class="${mcfTo(N.rec)===v?'on':''}">${n}</button>`).join('')}</div><p class="mcS">${L.length?'Still wanted':'Nothing wanted right now'}</p><div class="mcR wrap">${L.map(([t,n])=>mcfGoodB(t,fmt(n))).join('')}</div>${X}`;}
  else if(k==='gate')el.innerHTML=H+(MCFX.gateTxt?MCFX.gateTxt(N):'')+X;
  else{const p=MCFX.pw;el.innerHTML=H+`<div class="mcB"><span><b>${Math.round(p.have)}</b><small>made</small></span><span><b>${Math.round(p.need)}</b><small>used</small></span><span><b>${p.cap?Math.round(p.st/p.cap*100)+' %':'–'}</b><small>in flywheels</small></span></div>${p.trip>0?`<p class="mcS">Blackout · ${Math.ceil(p.trip)} s</p>`:`<p class="mcS">${p.need>p.have*1.34?'Far too little: the breaker is about to trip':p.need>p.have?'Too little: everything runs at '+Math.round(p.sat*100)+' %':'All right'}</p>`}${k==='board'?`<button class="mcBig" data-m="${p.trip>0?'reset':'cut'}">${p.trip>0?'Switch it on again':'Switch everything off'}</button>`:''}${X}`;}
  el.hidden=false;MCFX.pn=N;}
for(const k in MCF_REC)FAC_KINDS[k].open=mcfPanel;
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#facPanel [data-m]'),N=FAC.open;if(!b||!N)return;const[w,v]=b.dataset.m.split(':');sfx('pick');
  if(w==='oc'){N.rec.oc=+v===1?undefined:+v;if(N.rec.oc==null)delete N.rec.oc;try{commit();}catch(e){}}if(w==='rc'){facChoose(N.rec,'recipe',v);try{commit();}catch(e){}}if(w==='to'){N.rec.to=v;N.R.want=null;N.R.wt=0;try{commit();}catch(e){}MCFX.lnDirty=1;}
  if(w==='coal'){const n=Math.min(20-(N.R.inv.coal||0),profile.res.coal||0);if(n>0){N.R.inv.coal=(N.R.inv.coal||0)+n;if(!CREATIVE)profile.res.coal-=n;FAC.dirtyProf=1;}}
  if(w==='reset')mcfReset();if(w==='cut'){mcfTrip();MCFX.pw.trip=3600;}
  const M=[...FAC.nodes.values()].find(q=>q.rec===N.rec)||N;FAC.open=M;mcfPanel(M,facPanel());});
/* what the tip over a machine says */
{const t0=facTip;facTip=N=>{const m=MCM[N.rec.type];if(!m)return t0(N);const k=t=>`<div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>${t}</span></div>`,R=N.R;
  if(m.k==='spr'){const s=(N.rec.wu||0)-Date.now();return`<b>${m.n}</b> · ${s>0?`${Math.floor(s/6e4)}:${String(Math.floor(s/1e3)%60).padStart(2,'0')} left`:'run down'}`+k('Wind it up');}
  if(FAC_KINDS[m.k]){const rc=facRec(m.k,N.rec);return`<b>${m.n}</b> · ${esc(rc.name)}<small style="display:block;font-size:14px;margin-top:3px;color:${MCF_STC[R.st]||'#fff'}">${mcfStTxt(N)} · ${Math.round((R.use||0)*100)} % busy</small>`+k('Open');}
  if(m.k==='steam')return`<b>${m.n}</b> · ${R.burn>0?'gives '+m.g:'waiting for coal'}`+k('Open');if(m.k==='ship')return`<b>${m.n}</b> · to ${mcfTo(N.rec)==='clock'?'the Great Clockwork':'orders'}`+k('Open');return`<b>${m.n}</b>`+k(m.k==='board'?'Use the switch':'Open');};}
/* ---- every frame: a few times a second is enough ---- */
function mcfMachTick(dt){MCFX.pt=(MCFX.pt||0)+dt;if(MCFX.pt<.25)return;const d=MCFX.pt;MCFX.pt=0;mcfPower(d);mcfLook(d);MCFX.pr=(MCFX.pr||0)+d;if(FAC.open&&MCFX.pn===FAC.open&&MCFX.pr>1&&MCM[FAC.open.rec.type]&&!$('facPanel').hidden&&!$('facPanel').matches(':active')){MCFX.pr=0;const el=$('facPanel'),y=el.scrollTop;mcfPanel(FAC.open,el);el.scrollTop=y;}}
/* a motor is wound without a menu */{const o0=facOpen;facOpen=function(N){if(N.kind==='spr')return mcfWindUp(N);return o0(N);};}
/* the machines light up the works at night: fire, sparks, lamps (13e's lamp pool: the number of lights stays the same) */
Object.assign(LIT_LAMP,{msmelt:[0xffa050,7,8,2.7,1],mcoil:[0x9fd8ff,9,11,3,1],msteam:[0xffa050,6,8,2.6,1],mgate:[0xffc27a,5,7.5,2.6],mship:[0xffd49a,6,9,2.4],mbench:[0xffd49a,3,5.5,1.6],mpress:[0xffd08a,3,6,2.2],massem:[0xffd08a,3,6,2.2],mrefine:[0xffe0a0,2.2,6,2.8],mextr:[0xffc27a,5,8,2.4]});
