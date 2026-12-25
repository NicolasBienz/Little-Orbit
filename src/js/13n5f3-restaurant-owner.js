/* ---------- the player as the owner of the restaurant (13n5f3) ----------
   The jobs of the engine (V.jobs) as round marks over people and things (#rstMk, IC); right click (Interact) on what's under the crosshair, or right beside him, does the nearest one (rslReach, rslUse):
     greet, calm, order   stand there for a moment (RSL.act {job, t, T}); an order brings the money in
     cook     a dish somebody ordered and nobody has made: the mark is on its station, right click opens the crafting menu on it; he cooks it by hand (12v8, a whole batch: 12v8c)
     fetch    a plate of it stands ready in a fridge or on a station: into his bag (RSL.show: it's in his hands)
     give     he has one in his bag: straight to the guest who ordered it
     serve    from the hatch to the guest it's for (a white mark shows where)
     clear    everything dirty on that table and the tips, to the sink · wash   at the sink
   What he carries for the engine is RSL.carry {k 'serve' | 'clear', id, job}: the engine's own plate is hidden meanwhile (hide).
   Whatever he carries he can't use his hands for anything else (hook in heldItem, 12); littleHeld and useVMTick show it as the plates of 12v4, first and third person.
   Right click at the till with nothing to do there, or rslOpen(): the screen #rstPan (z-restaurant.css). The engine knows him as ME {me:1, p, f}. */
var rslReach,rslUse,rslOpen,rslClose,rslPaint;
{
const ME={me:1,get p(){return fp?fp.p.clone().multiplyScalar(R+fp.y):null;},get f(){return fp?fp.f.clone():null;}},_p=new THREE.Vector3(),_u=new THREE.Vector3();RSL.me=ME;RSL.hand=()=>{const u=fp.p.clone(),f=fp.f.clone();return[ME.p.addScaledVector(u,.735).addScaledVector(f,.44),f];};
const hide=()=>{for(const h of[ME.TH,ME.tray,...(ME.carry||[]).map(d=>d.h)])if(h)h.vis(false);};
const sv=d=>`<svg viewBox="0 0 28 28" aria-hidden="true"><g fill="#fff7e4" stroke="#14112b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
const IC={greet:sv('<path d="M9 24V13l-3-5c-.6-1.600 1.500-2.600 2.500-1.200L12 11V5c0-1.800 2.600-1.800 2.600 0v5l.6-5.500c.2-1.700 2.700-1.500 2.600.2L17.500 11l1.700-3.500c.8-1.500 3-.6 2.500 1l-2.500 9.500-2 6Z"/>'),order:sv('<path d="M7 4h14v20l-3-2-2 2-2-2-2 2-2-2-3 2Z"/><path d="M10.500 9h7M10.500 13h7M10.500 17h4" fill="none"/>'),cook:sv('<path d="M9 23v-7c-5 0-5-8 .5-7.500C10.500 3.500 17.500 3.500 18.500 8.500 24 8 24 16 19 16v7Z"/><path d="M9 20h10" fill="none"/>'),
 serve:sv('<path d="M4 20h20l-2 3H6Z"/><path d="M6 19c0-11 16-11 16 0Z"/><path d="M14 10.500V8" fill="none"/><circle cx="14" cy="7" r="1.500"/>'),clear:sv('<circle cx="14" cy="14" r="10"/><circle cx="14" cy="14" r="5.500" fill="#e9dcc0"/><path d="M12 13l3 2M15 12.500l1 1" fill="none"/>'),wash:sv('<circle cx="11" cy="16" r="7.500" fill="#a8e4f6"/><circle cx="19.500" cy="10" r="4.500" fill="#d8f6ff"/><circle cx="20" cy="20" r="2.500" fill="#d8f6ff"/>'),
 calm:sv('<path d="M14 24C2 16 4 6 9.500 6 12 6 14 9 14 9s2-3 4.500-3C24 6 26 16 14 24Z" fill="#ff8a9a"/>'),cashier:sv('<path d="M4 14h20v10H4Z"/><path d="M8 5h12v5H8Z" fill="#a8e4f6"/><path d="M7 14l1-4h12l1 4" /><path d="M4 19h20M12.500 21.500h3" fill="none"/>'),star:'<svg viewBox="0 0 28 28" aria-hidden="true"><path d="m14 3 3.300 7 7.700 1-5.700 5.300 1.500 7.700L14 20.200 7.200 24l1.500-7.700L3 11l7.700-1Z" fill="currentColor" stroke="#14112b" stroke-width="2" stroke-linejoin="round"/></svg>'};
IC.till=IC.cashier;IC.waiter=IC.serve;IC.dish=IC.wash;
const SAY={greet:['A guest','Say hello'],order:['A guest','Take the order'],calm:['An angry guest','Calm them down'],cook:['','Cook it'],fetch:['','Take one'],give:['','Serve'],serve:['','Take the plate'],clear:['Dirty plate','Clear the table'],wash:['Dirty plates','Wash up']};
const seatOf=j=>j&&j.for&&j.for.seat;
const head=(p,h)=>_p.copy(p).addScaledVector(_u.copy(p).normalize(),h).clone();
/* what there is to do: [{k, p where he stands by, m where the mark is, job, do}] */
function todo(){const V=RSL.V,L=[],C=RSL.carry;if(!V||!RSL.ready)return L;if(C){const j=C.job;if(C.k==='serve'){const s=seatOf(j);if(s)L.push({k:'serve',p:s.tp,m:head(s.tp,.75),job:j,put:'Serve',id:C.id});}else L.push({k:'wash',p:V.sink.p,m:head(V.sink.p,1.55),job:j,put:'Put them in'});return L;}
  /* closed, and he has hardly begun: which worktop is the till */{const S=rslSave();if(!S.open&&V.till&&!V.miss.length&&!V.bare&&S.tot.served<10){const o=objs.items.get(V.till.key);if(o)L.push({k:'till',p:V.till.p,m:head(o.getWorldPosition(new THREE.Vector3()),1.35)});}}
  const seen=new Set(),bag={};let src=null;for(const j of V.jobs){if(j.who||j.off||j.k==='seat'||j.k==='thank')continue;const G=j.for,N=G&&G.N;
    if(j.k==='cook'){if(j.step)continue;const id=j.d.id;if(bag[id]==null)bag[id]=PLATES[id]?profile.res[id]||0:0;if(bag[id]>0){const s=seatOf(j);if(s&&N&&N.p.distanceTo(s.p)<1.2){bag[id]--;L.push({k:'give',p:s.tp,m:head(s.tp,.75),job:j,id});}continue;}
      if(j.rd){const q=(src||(src=RSL.srcs())).find(q=>q.c.key===j.rd&&q.F.s.some(x=>x&&x.k===id));if(q&&!seen.has('f'+j.rd+id)){seen.add('f'+j.rd+id);const n=L.filter(o=>o.k==='fetch'&&o.key===j.rd).length;L.push({k:'fetch',p:q.c.p,m:head(q.c.o.getWorldPosition(new THREE.Vector3()),(q.stk?1.3:1.75)+n*.55),job:j,id,key:j.rd,F:q.F,stk:q.stk});}continue;}
      if(!(V.staff.some(n=>n.role==='cook')&&V.t-j.t0<12))for(const c of V.cook)if(c.st===KC_OF[id]&&!seen.has(c.key)){seen.add(c.key);L.push({k:'cook',p:c.p,m:head(c.o.getWorldPosition(new THREE.Vector3()),1.25),job:j,id,key:c.key,st:c.st});break;}continue;}
    if(j.k==='greet'||j.k==='calm'){if(N&&N.on)L.push({k:j.k,p:N.p,m:head(N.p,j.k==='calm'?1.45:1.85),job:j});continue;}
    if(j.k==='order'){L.push({k:'order',p:N.p,q:V.till.p,m:head(N.p,1.85),job:j});continue;}
    if(j.k==='serve'){const q=j.o.d.find(d=>d.q),p=q?q.q.p:V.hatch.p;L.push({k:'serve',p,m:head(p,.6),job:j,id:j.o.d[0].id});continue;}
    if(j.k==='clear'){const s=j.T.s.find(q=>q.dirt&&!q.who);if(s)L.push({k:'clear',p:s.tp,m:head(s.tp,.6),job:j});continue;}
    if(j.k==='wash')L.push({k:'wash',p:V.sink.p,m:head(V.sink.p,1.55),job:j});}RSL.talks(L);return L;}
/* the one he means */
rslReach=()=>{if(!RSL.V||!fp||!frFree()||RSL.act&&RSL.act.t<RSL.act.T)return null;/* a batch stands there: it's that he means, unless he looks rather at a mark */const E=KCB.at();aimCenter();if(E&&!RSL.todo?.some(o=>o.k==='fetch'&&o.stk)){const d=ray.ray.distanceToPoint(E.g.getWorldPosition(_p).addScaledVector(fp.p,.06));if(!RSL.todo?.some(o=>ray.ray.distanceToPoint(o.m)<d&&ME.p.distanceTo(o.p)<2.5))return null;}const me=ME.p;let b=null,bs=1e9;for(const o of RSL.todo||[]){const d=Math.min(me.distanceTo(o.p),o.q?me.distanceTo(o.q):9);if(d>2.5)continue;const r=Math.min(ray.ray.distanceToPoint(o.m),ray.ray.distanceToPoint(o.p));if(r>1.3&&d>1.25)continue;const s=d*.6+r;if(s<bs){bs=s;b=o;}}
  if(!b&&!RSL.carry&&RSL.V.till){const d=me.distanceTo(RSL.V.till.p),o=objs.items.get(RSL.V.till.key);if(d<2.2&&o&&ray.ray.distanceToPoint(o.getWorldPosition(new THREE.Vector3()).addScaledVector(fp.p,.6))<.7)return{k:'till'};}return b;};
const take=j=>RSL.mine(()=>rstTake(RSL.V,ME,j)),done=j=>RSL.mine(()=>{const r=rstDone(RSL.V,ME,j);hide();return r;}),snd=(n,o)=>{try{sample(n,o);}catch(e){}};
rslUse=()=>{const o=rslReach();if(!o)return false;if(o.k==='till'){rslOpen();return true;}if(o.k==='talk'){RSL.talkTo(o.N);return true;}const j=o.job,V=RSL.V;
  if(o.put){const r=done(j);if(r)toast('No room at the hatch');else{const k=RSL.carry.k;RSL.carry=null;if(k==='serve')xpGain(2);}return true;}
  if(o.k==='cook'){kcOpen(o.st,o.key);craftShow(o.id);return true;}
  if(o.k==='fetch'){const m=o.stk?stkTake(o.F,1):frOut(o.F,o.F.s.findIndex(x=>x&&x.k===o.id),1);if(!m)return true;if(!o.stk){FR.v++;saveProfile();hotSig='';renderHot();snd('foley-glass-slide',{g:.4,rate:1.15});}RSL.show={id:o.id,h:profile.hotSel,t:0};try{foodGet(o.id.slice(2));}catch(e){}return true;}
  if(o.k==='give'){give(o);return true;}
  if(!take(j)){toast('Somebody else is on it');return true;}
  if(PLATES[o.id])try{foodGet(o.id.slice(2));}catch(e){}/* its plate for his hands */
  if(o.k==='serve'){if(done(j)){RSL.carry={k:'serve',id:o.id,job:j};snd('foley-glass-slide',{g:.4,rate:1.2});}return true;}
  if(o.k==='clear'){const s=j.T.s.find(q=>q.dirt&&q.pl&&!q.who),id=s&&s.pl.id0;if(done(j))RSL.carry={k:'clear',id:id||'f_salad',job:j};return true;}
  RSL.act={job:j,p:o.q||o.p,m:o.k==='wash'?V.sink.p:o.p,t:0,T:{greet:.7,calm:1.6,order:1,wash:Math.min(3.5,.7+j.n*.45)}[o.k]||1,k:o.k};snd(o.k==='wash'?'props-drip':o.k==='order'?'writing-eraser':'pop-large-bubble',{g:.35});return true;};
/* a plate out of his bag, before the guest who ordered it */
function give(o){const V=RSL.V,j=o.job,id=o.id,G=j.for;if(!G||!G.seat||j.off||j.who||!(profile.res[id]>0))return;if(V.st.plates<1){toast('No clean plates · wash up first');return;}profile.res[id]--;saveProfile();hotSig='';renderHot();
  RSL.mine(()=>{const h=RSL.hand();V.st.plates--;j.d.h=rsH(V,id,h[0],h[1]);j.d.h.vis(true);j.d.st='ready';j.d.t=V.t;rsOver(V,j);rsGive(V,ME,{o:j.d.o,k:'serve'},G,1);});if(!RSL.show||RSL.show.id===id)RSL.show=null;xpGain(2);}
RSL.own=(dt,t)=>{const V=RSL.V,mineJ=j=>!j.off&&j.who===ME;
  /* the plate in his hands, till he has given it, takes up something else or walks off with it */{const W=RSL.show;if(W){W.t+=dt;if(!(profile.res[W.id]>0)||W.h!==profile.hotSel||!fp||fp.inRocket||fp.hs||W.t>90||ME.p.distanceTo(V.till.p)>30)RSL.show=null;}}
  const A=RSL.act;if(A){if(!mineJ(A.job))RSL.act=null;else if(!fp||fp.inRocket||ME.p.distanceTo(A.p)>3.4){A.off=(A.off||0)+dt;if(A.off>1.2){RSL.act=null;RSL.mine(()=>rstDrop(V,A.job));}}else{A.off=0;A.t+=dt;if(A.t>=A.T){RSL.act=null;done(A.job);if(A.k==='order')xpGain(1);}}}
  const C=RSL.carry;if(C){if(!mineJ(C.job)){RSL.carry=null;if(C.k==='serve')toast('The guest has left');}else if(!fp||fp.inRocket||fp.swim||ME.p.distanceTo(V.till.p)>70){RSL.carry=null;RSL.mine(()=>rstDrop(V,C.job));}else hide();}
  RSL.todo=todo();marks();if((RSL.pt=(RSL.pt||0)-dt)<=0){RSL.pt=.5;if(RSL.open)rslPaint();}};
/* ================= the marks ================= */
const _s=new THREE.Vector3(),MK=[];let box=null;
function scr(p){_s.copy(p).project(camera);if(_s.z>1||_s.z<-1)return null;const r=canvas.getBoundingClientRect();return[(_s.x+1)/2*r.width+r.left,(1-_s.y)/2*r.height+r.top];}
function marks(){if(!box){box=document.createElement('div');box.id='rstMk';document.body.appendChild(box);}const show=fp&&!fp.inRocket&&!RSL.open&&!mousePanel()&&$('menuWrap').hidden!==false&&!flight,L=[];if(show){const me=ME.p;for(const o of RSL.todo)L.push(o);if(RSL.act)L.push({k:RSL.act.k,m:head(RSL.act.m,1.85),pr:RSL.act.t/RSL.act.T});for(const o of L)o.d=o.m.distanceTo(me);}
  let n=0;for(const o of L){if(o.d>26||n>=16)continue;const q=scr(o.m);if(!q)continue;let e=MK[n];if(!e){e=MK[n]=document.createElement('div');box.appendChild(e);}n++;const h=o.id&&ICON[o.id]&&o.k!=='clear'?ICON[o.id]:o.svg||IC[o.k];if(e._k!==h){e._k=h;e.innerHTML='<i></i><b>'+h+'</b>';}const w=o.job&&o.pr==null?RSL.V.t-o.job.t0:0;const c='mk k-'+o.k+(o.pr!=null?' run':o.put?' to':w>30?' late':'');if(e.className!==c)e.className=c;e.style.setProperty('--p',o.pr!=null?Math.round(o.pr*100)+'%':'0%');const z=Math.max(.62,Math.min(1,1.25-o.d*.045));e.style.transform=`translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-100%) scale(${z.toFixed(2)})`;e.style.display='';}
  for(;n<MK.length;n++)MK[n].style.display='none';}
/* money going up from where it came in */
RSL.pops=(p,n)=>{if(!box||!fp)return;const q=scr(head(p,1.9));if(!q)return;const e=document.createElement('em');e.textContent='+₵'+fmt(n);e.style.left=q[0]+'px';e.style.top=q[1]+'px';box.appendChild(e);setTimeout(()=>e.remove(),1300);};
RSL.reset=()=>{RSL.act=RSL.carry=RSL.show=null;RSL.todo=[];for(const k of['J','TH','tray','carry','tub','hold'])delete ME[k];};
RSL.shut=()=>{rslClose();RSL.reset();for(const e of MK)e.style.display='none';};
/* ================= in his hands ================= */
const held=()=>!fp||fp.inRocket||fp.hs?null:RSL.carry||(RSL.show?{k:'bag',id:RSL.show.id}:null),dish=C=>PLATES[C.id]?C.id:'f_salad';
{const h0=littleHeld;littleHeld=function(T,dt,st){const C=T===TOON.av&&st.held===undefined&&st.use===undefined?held():null;if(!C)return h0(T,dt,st);const r=h0(T,dt,{...st,held:dish(C)});if(C.k==='clear'&&T.plate&&T.plate.o)plateLeft(T.plate.o,0);return r;};
 const u0=useVMTick;useVMTick=function(dt,h){const C=held();if(!C)return u0(dt,h);u0(dt,dish(C));if(C.k==='clear'&&PVM.set[dish(C)])plateLeft(PVM.set[dish(C)],0);};
 const f0=fpInteract;fpInteract=function(how){if(RSL.on&&!dlg){if(how!=='click'){if(rslUse())return;if(RSL.carry)return;}else if(RSL.carry||RSL.show)return;}return f0(how);};
 const b0=updateBpTip0;updateBpTip0=function(el){const o=RSL.on?rslReach():null;if(!o)return b0(el);const V=RSL.V,nm=o.id?(PLATES[o.id]||{}).n||'Dish':'',T=o.k==='till'?['Till','Open the books']:o.k==='talk'?[o.nm,'Talk']:o.put?[nm||'Sink',o.put]:[nm||SAY[o.k][0],SAY[o.k][1]];el.innerHTML=`<b>${esc(T[0])}</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>${T[1]}</span></div>`;el.classList.add('on');};}
/* ================= the screen ================= */
MOUSE_PANELS.push('rstPan');
const stars=n=>{let h='';for(let i=0;i<5;i++)h+=`<i class="${n>=i+.75?'on':n>=i+.25?'half':''}">${IC.star}</i>`;return`<span class="rsS" aria-label="${n.toFixed(1)} stars">${h}</span>`;};
const ROLE={cook:'Cook',waiter:'Waiter',cashier:'Cashier',dish:'Dishwasher'};
const LV={fd1:1,fd2:2,fd3:3};
rslPaint=()=>{const el=$('rstPan'),V=RSL.V;if(!el||el.hidden)return;if(!V){rslClose();return;}const S=rslSave(),D=S.day,sc=el.querySelector('.rsM')?.scrollTop||0,ae=document.activeElement?.closest?.('#rstPan button'),foc=ae&&ae.dataset.f,st=new Set(V.cook.map(c=>c.st)),RD=rslPlates(),M=rslMenuAll().map(id=>({id,r:RD[id]||0,n:RD[id]||st.has(KC_OF[id])?rslCan(id):-1})).sort((a,b)=>(b.id===RSL.hot(S))-(a.id===RSL.hot(S))||(b.n>0)-(a.n>0)||rslWorth(b.id)-rslWorth(a.id)),miss=V.miss.length,nm=(state.lots[V.lot]?.rm||[]).find(m=>m.d&&m.n)?.n||'Diner',un=S.unl||0,bz=RSL.busy(S),cost=rslCost(un),aw=rslAwayNeeds(S);
  const tile=(t,v,c='')=>`<div class="${c}"><b>${v}</b><small>${t}</small></div>`;
  const h=`<div class="rsBox" role="dialog" aria-label="${esc(nm)}"><header><h2>${esc(nm)}</h2>${stars(rslStars())}<b class="rsK">${S.hist.length?rslStars().toFixed(1):'–'}</b><button class="rsO${S.open&&!miss?' on':''}" data-f="open" ${miss?'disabled':''} aria-pressed="${!!(S.open&&!miss)}"><i></i>${S.open&&!miss?'Open':'Closed'}</button><button class="rsX" data-f="x" aria-label="Close">✕</button></header>
  <nav class="rsY">${RSL.tabs.map(t=>`<button data-f="tab:${t[0]}" class="${RSL.tab===t[0]?'on':''}" aria-pressed="${RSL.tab===t[0]}">${t[1]}</button>`).join('')}</nav>${RSL.tab!=='diner'?RSL.tabs.find(t=>t[0]===RSL.tab)[2](S)+'</div>':`${miss?`<div class="rsN"><b>Needs</b>${V.miss.map(m=>`<span>${esc(m)}</span>`).join('')}</div>`:''}
  <section class="rsT" aria-label="Today">${tile('Guests',D.guests)}${tile('Served',D.served)}${tile('Lost',D.lost,D.lost?'bad':'')}${tile('Takings','₵'+fmt(D.takings))}${tile('Tips','₵'+fmt(D.tips))}${tile('Today','₵'+fmt(D.takings+D.tips),'net')}</section>
  <div class="rsG"><section><h3>Menu</h3><div class="rsM">${M.map(({id,n,r})=>{const off=S.off[id],p=rslPrice(id),w=rslWorth(id),dr=RSL.dishRow(id,S);return`<div class="rsD${off?' off':n<1?' out':''}"><button class="rsI" data-f="off:${id}" aria-pressed="${!off}" title="${off?'Put on the menu':'Take off the menu'}">${ICON[id]||''}${dr.medal}</button><span><b>${esc(PLATES[id].n)}${dr.hot}</b><small>Level ${LV[PLATES[id].skill]||1} · ${off?'Off the menu':n<0?{oven:'Needs an oven',micro:'Needs a microwave',counter:'Needs a worktop'}[KC_OF[id]]:n<1?'No ingredients':r?r+' ready':n>98?'Can be made':n+(n===1?' portion':' portions')}</small>${dr.bar}</span><span class="rsP"><button data-f="dn:${id}" aria-label="Cheaper" ${p<=5?'disabled':''}>−</button><b class="${p>w*1.35?'hi':p<w*.8?'lo':''}">₵${p}</b><button data-f="up:${id}" aria-label="Dearer" ${p>=w*3?'disabled':''}>+</button></span></div>`;}).join('')||`<p>${skillHas('fd1')?'No dishes':'Dishes: skill Food level 1 (K)'}</p>`}</div></section>
  <section><h3>Workers<small>${bz} of ${un} at work</small></h3><div class="rsH">${RSL_ROLES.map(r=>{const n=S.staff[r]||0;return`<div class="${n?'on':''}"><i>${IC[r]}</i><span><b>${ROLE[r]}</b>${BRC.wl(r)?`<small>Trained ${BRC.wl(r)} of 5</small>`:''}</span><span class="rsP"><button data-f="fire:${r}" aria-label="One ${ROLE[r].toLowerCase()} less" ${n?'':'disabled'}>−</button><b>${n}</b><button data-f="hire:${r}" aria-label="One ${ROLE[r].toLowerCase()} more" ${n>=RSL_MAX[r]||bz>=un?'disabled':''}>+</button></span></div>`;}).join('')}</div>
  ${un<RSL_MOST?`<button class="rsU" data-f="unl" ${!crFree()&&(state.credits||0)<cost?'disabled':''}>Unlock a worker<b>${crFree()?'Free':'₵'+fmt(cost)}</b></button>`:''}
  <h3>While you're away</h3><div class="rsA${aw.length?'':' ok'}">${aw.length?`Needs ${aw.join(', ')}`:'Keeps working'}</div>
  <h3>House</h3><div class="rsE">${tile('Seats',V.seats.length)}${tile('Stations',V.cook.filter(c=>!c.cold).length)}${tile('Served so far',fmt(S.tot.served))}</div></section></div></div>`}`;
  if(el._h===h)return;el._h=h;el.innerHTML=h;const m=el.querySelector('.rsM');if(m)m.scrollTop=sc;if(foc)[...el.querySelectorAll('button')].find(b=>b.dataset.f===foc)?.focus();};
RSL.paint=()=>{rslPaint();rmPaint();};
rslOpen=()=>{if(!RSL.V)return;let el=$('rstPan');if(!el){el=document.createElement('div');el.id='rstPan';document.body.appendChild(el);el.addEventListener('click',e=>{if(e.target===el)return rslClose();const b=e.target.closest('[data-f]');if(!b||b.disabled)return;const[f,a]=b.dataset.f.split(':'),S=rslSave();if(f==='x')return rslClose();if(RSL.tabClick(f,a)){rslPaint();return;}if(f==='open')rslOpenSet(!S.open);else if(f==='off'){if(S.off[a])delete S.off[a];else S.off[a]=1;}else if(f==='up'||f==='dn'){const w=rslWorth(a),s=w>=100?10:5;rslPriceSet(a,rslPrice(a)+(f==='up'?s:-s));}else if(f==='unl')rslUnlock();else if(f==='hire'||f==='fire')rslStaff(a,(S.staff[a]||0)+(f==='hire'?1:-1));RSL.sv=RSL.sv||.5;snd('pop-large-bubble',{g:.3,rate:1.5});rslPaint();});}
  el._h=null;el.hidden=false;RSL.open=1;keys.clear();try{document.exitPointerLock();}catch(e){}rslPaint();};
rslClose=()=>{const el=$('rstPan');RSL.open=0;if(!el||el.hidden)return;el.hidden=true;canvas.focus();try{if(fp)lockPointer();}catch(e){}};
addEventListener('keydown',e=>{if(RSL.open&&['Escape','KeyE','KeyI','Use'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();rslClose();}},true);
}
