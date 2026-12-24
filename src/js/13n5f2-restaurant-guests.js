/* ---------- the player's restaurant: guests, staff, money, larder (13n5f2) ----------
   Runs only while RSL.on (13n5f: RST_LOT or rstDev). rslTick is called from bolTick, once a frame.
   People: RSL.C keeps their own drawing (PPL's fields, 13n5): mine(f) puts them in PPL's place while f runs, so Bolon's own people are never touched. RSL.L everybody here, each with N.V=V.
   The chiva comes while it's open, brings as many guests as there is room for (fewer with few stars or high prices) and takes home whoever has finished; no level ground for it by the lot: they walk in from further off.
   Saved in profile.rst[world] = {lot, open, price {dish: ₵}, off {dish: 1} not on the card, staff {role: how many}, hist [the last 20 guests' stars], day {d, guests, served, lost, takings, tips, wages}, tot {served, takings}}.
   Food: a dish is on the card only while the bag and the fridges on this planet hold what it takes, less what's wanted and not cooked yet (rslCan, RSL.due). It's taken when somebody starts cooking (on 'cook'); is it gone by then, that guest gets his money back and leaves.
   With RST_LOT on: a lot with a counter for a till on it (RSL_TILL) is a restaurant from the moment you step on it (closed); from then on profile.rst[world].lot says which.
   Wages: RSL_WAGE ₵ for each guest served, by role; nobody costs anything while nothing is sold. */
var RSL_TILL=['mgdiner'],RSL_WAGE={cook:15,waiter:12,cashier:10,dish:8},RSL_MAX={cook:2,waiter:2,cashier:1,dish:1},rslTick,rslStart,rslStop,rslSave,rslOpenSet,rslPrice,rslPriceSet,rslCan,rslStaff,rslMenuAll,rslStars,rstDev,rslHist;
{
const F_=['L','n','tex','im','ink','data','lv','root'],_v=new THREE.Vector3(),_q=new THREE.Quaternion(),_X=new THREE.Vector3(1,0,0),_Z=new THREE.Vector3(0,0,1);
/* f with this restaurant's people in PPL's place */
function mine(f){const C=RSL.C,k={};for(const n of F_){k[n]=PPL[n];PPL[n]=C[n];}try{return f();}finally{for(const n of F_){C[n]=PPL[n];PPL[n]=k[n];}}}
RSL.mine=mine;
/* ================= what's saved ================= */
const today=()=>{const d=new Date();return d.getFullYear()*372+d.getMonth()*31+d.getDate();};
rslSave=()=>{const A=profile.rst=profile.rst||{},w=here(),S=A[w]=A[w]||{};S.price=S.price||{};S.off=S.off||{};S.staff=S.staff||{};S.hist=S.hist||[];S.tot=S.tot||{served:0,takings:0};if(!S.day||S.day.d!==today())S.day={d:today(),guests:0,served:0,lost:0,takings:0,tips:0,wages:0};return S;};
const store=()=>{RSL.sv=2;};/* written within 2 s */
rslStars=()=>{const h=rslSave().hist;return h.length?h.reduce((a,b)=>a+b,0)/h.length:3;};
rslHist=s=>{const h=rslSave().hist;h.push(Math.max(0,Math.min(5,s)));while(h.length>20)h.shift();store();};
/* ================= the card ================= */
const REC=id=>RECIPES.find(r=>r.id===id);
rslPrice=id=>rslSave().price[id]||PLATES[id].worth;
rslPriceSet=(id,p)=>{const w=PLATES[id].worth;rslSave().price[id]=Math.max(5,Math.min(w*3,Math.round(p/5)*5));store();};
/* V.menu and V.row, twice a second; never empty for the engine: V.bare says so */
function card(V){const L=menu(V);V.bare=!L.length;if(L.length||!V.menu.length)V.menu=L.length?L:[Object.keys(PLATES)[0]];for(const id of V.menu)V.row[id]=row(id);for(const id in V.row)if(PLATES[id])V.row[id].price=rslPrice(id);}
const row=id=>{let o=null;try{o=typeof RSP!=='undefined'&&RSP&&RSP.own?RSP.own(id):null;}catch(e){}return{...(o||{id,secs:{oven:9,counter:6,micro:5}[KC_OF[id]],kind:'dish'}),id,name:PLATES[id].n,price:rslPrice(id),st:KC_OF[id]};};
/* every dish he knows how to cook */
rslMenuAll=()=>Object.keys(PLATES).filter(id=>{const c=REC(id);return c&&!craftLocked(c);});
const boxes=()=>{const L=[];for(const k in state.items){const r=state.items[k];if(FR_BOX[r.type]&&r.type!=='fpallet'&&!r.bp&&r.fid){const F=frOf(r.fid);if(F)L.push(F);}}return L;};
/* k → how many there are, in the bag and the fridges, less what is promised */
function larder(){const M={},add=(k,n)=>{M[k]=(M[k]||0)+n;};for(const k in FOOD_ING)add(k,profile.res[k]||0);for(const F of boxes())for(const q of F.s)if(q)add(q.k,frAll(q));for(const id of RSL.due.values())for(const k in PLATES[id]?.need||{})add(k,-PLATES[id].need[k]);return M;}
rslCan=(id,M=larder())=>{if(CREATIVE)return 99;let n=99;for(const k in PLATES[id].need)n=Math.min(n,Math.floor(Math.max(0,M[k]||0)/PLATES[id].need[k]));return n;};
function take(id){if(CREATIVE)return true;const need=PLATES[id]?.need;if(!need)return true;const M={};for(const k in need)M[k]=profile.res[k]||0;const B=boxes();for(const F of B)for(const q of F.s)if(q&&q.k in M)M[q.k]+=frAll(q);for(const k in need)if(M[k]<need[k])return false;
  for(const k in need){let n=need[k];/* the fridge first: what's in the bag is his to eat */for(const F of B)for(let i=0;i<F.s.length&&n>0;i++)if(F.s[i]&&F.s[i].k===k)n-=frOut(F,i,n);profile.res[k]-=need[k];}hotSig='';renderHot();store();return true;}
function menu(V){const S=rslSave(),st=new Set((V.cook||[]).map(c=>c.st)),M=larder();return rslMenuAll().filter(id=>!S.off[id]&&st.has(KC_OF[id])&&rslCan(id,M)>0);}
/* ================= money ================= */
function pay(N,n,kind){n=Math.round(n);if(!n)return;const S=rslSave(),D=S.day;state.credits=Math.max(0,(state.credits||0)+n);if(kind==='tip')D.tips+=n;else if(kind==='wage')D.wages-=n;else{D.takings+=n;S.tot.takings+=n;}bindWallet(state);const e=$('credits');if(e)e.textContent=crFree()?'₵ ∞':'₵ '+fmt(state.credits);
  if(N&&N.p&&n>0&&N.p.distanceTo(camera.position)<16)try{sample('ck-clink',{g:.22,rate:1.5});}catch(e){}RSL.pops&&N&&N.p&&RSL.pops(N.p,n);store();}
/* ================= the chiva ================= */
function chiva(){const V=RSL.V,L=V.land;if(!L){if(RSL.ch)RSL.ch.g.visible=false;return null;}let C=RSL.ch;if(!C){C=RSL.ch={g:chivaMake(),st:'away',t:0,w:4,n:0};RSL.root.add(C.g);C.g.visible=false;}
  const u=L.p.clone().normalize(),z=L.f.clone(),x=new THREE.Vector3().crossVectors(u,z).normalize();z.crossVectors(x,u);C.F={o:u,x,z};C.base=L.p.clone().addScaledVector(u,.10);C.q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,u,z));C.door=C.base.clone().addScaledVector(x,.72).addScaledVector(z,.75).addScaledVector(u,.55);return C;}
const T_IN=6,T_OUT=5;
function room(){const V=RSL.V,s=V.seats.filter(s=>!s.off&&!s.who).length,on=RSL.L.filter(N=>N.guest&&!N.over).length;return Math.max(0,Math.min(6,s+Math.min(3,V.queue.length)-on));}
/* how many want to come: stars and prices */
function wish(){const V=RSL.V,M=V.menu;if(V.bare)return 0;let q=0;for(const id of M)q+=rslPrice(id)/PLATES[id].worth;q/=M.length;return Math.max(1,(1.5+rslStars()*.9)*Math.max(.25,Math.min(1.3,1.9-.9*q)));}
function chivaGo(dt,t){const S=rslSave(),V=RSL.V,C=RSL.ch;const W=RSL.L.filter(N=>N.over&&N.on);if(!C){/* on foot */RSL.foot=(RSL.foot??3)-dt;if(RSL.foot<=0&&V.open()&&!V.bare&&V.see){RSL.foot=22+Math.random()*16;const n=Math.min(room(),2);for(let i=0;i<n;i++)guest(i);}return;}
  C.t+=dt;const out=RSL.L.filter(N=>N.guest&&N.trip===C.n&&!N.off);if(C.st==='away'){if(C.t>C.w&&(W.length||V.open()&&room()>0&&!V.bare)){C.st='in';C.t=0;C.n++;const n=V.open()?Math.min(room(),Math.max(1,Math.round(wish()*(.7+.6*Math.random())))):0;for(let i=0;i<n;i++)guest(i);}}
  else if(C.st==='in'){if(C.t>=T_IN){C.st='open';C.t=0;try{if(C.d<30)sample('props-shop-bell',{g:.25});}catch(e){}}}else if(C.st==='open'){if((C.t>4&&!out.length&&!W.length)||C.t>40){C.st='out';C.t=0;}}else if(C.t>=T_OUT){C.st='away';C.t=0;C.w=24+Math.random()*16+(5-rslStars())*5;}
  const k=C.st==='in'?C.t/T_IN:C.st==='out'?1-C.t/T_OUT:C.st==='open'?1:0,g=C.g;g.visible=C.st!=='away';if(!g.visible)return;C.d=C.base.distanceTo(camera.position);const z=Math.pow(1-k,1.8),dir=C.st==='in'?-1:1,F=C.F;g.position.copy(C.base).addScaledVector(F.x,dir*z*90).addScaledVector(F.o,z*60+(C.st==='open'?.04*Math.sin(t*1.7):0));g.quaternion.copy(C.q).multiply(_q.setFromAxisAngle(_Z,C.st==='in'?-.28*Math.min(1,z*4):C.st==='out'?.34*Math.min(1,z*5):.008*Math.sin(t*2.1))).multiply(_q.setFromAxisAngle(_X,.02*Math.sin(t*1.3)));}
/* ================= the people ================= */
function person(o){return mine(()=>{const N=pplLook(pplNew({}));Object.assign(N,{V:RSL.V,at:RSL.V.lot,sp:1.45+.25*Math.random(),lat:0,on:false,y:null,...o});return N;});}
function guest(i){const C=RSL.ch,N=person({guest:1,trip:C?C.n:0,off:0,sl:i});if(N.kid)N.sp=1.7;N.g=visit(N,i);return N;}
function*visit(N,i){let V=RSL.V;const C=RSL.ch;if(C){yield{until:()=>C.st==='open'};yield{wait:.4+i*.75};N.p.copy(C.door);N.y=N.p.length()-R;N.f.copy(C.F.z);N.on=true;const a=V.land.off,d=RSL.near(V,_v.copy(a.p).addScaledVector(C.F.x,((i%3)-1)*.7),.9)||a.p.clone().normalize();yield{hop:d.clone().multiplyScalar(R+V.floor(d)),h:.5,T:.6};N.off=1;}
  else{const e=V.see[0],d=RSL.near(V,lp(V.F,e[0]/T+V.F.w/2+(i-.5),e[1]/T+V.F.h/2,0),2);N.p.copy(d).multiplyScalar(R+V.floor(d));N.on=true;N.off=1;}
  rslSave().day.guests++;/* again if the place was rebuilt under him (rslSwap) */do{N.redo=0;yield{wait:.05};N.V=V=RSL.V;yield*rstVisit(V,N);V=RSL.V;}while(N.redo);N.mood=N.mood||0;N.over=1;
  if(C){const w=V.land?V.land.wait:[],s=w.length?w[N.i%w.length]:V.land?V.land.off:V.door;yield{go:s};yield{until:()=>C.st==='open'&&C.n>N.trip,pose:'stand',f:s.f};yield{wait:.3+Math.random()*3};if(RSL.V.land)yield{go:RSL.V.land.off};yield{hop:C.door.clone(),h:.6,T:.6};}
  else{const e=V.see[0];yield{go:{p:lp(V.F,e[0]/T+V.F.w/2,e[1]/T+V.F.h/2,0),f:N.f.clone(),at:V.lot}};}}
/* staff: as many of each as he has hired */
rslStaff=(role,n)=>{const S=rslSave(),V=RSL.V;if(n!=null){S.staff[role]=Math.max(0,Math.min(RSL_MAX[role],n));store();}if(!V||!RSL.ready)return S.staff[role]||0;
  for(const r in RSL_WAGE){const want=S.staff[r]||0,L=RSL.L.filter(N=>N.r0===r);while(L.length>want){const N=L.pop();mine(()=>rstFire(V,N));RSL.L=RSL.C.L=RSL.C.L.filter(q=>q!==N);}while(L.length<want){const i=L.length,N=person({role:r,r0:r,staff:1,on:true,sp:1.8,kid:0});if(N.sc<.9)N.sc=1;N.sc=Math.max(.94,N.sc);N.fl=(N.fl&~1)|2;N.hat=r==='cook'?10:r==='dish'?14:r==='waiter'?0:N.hat===5?0:N.hat;if(N.hat===10||N.hat===14)N.hair=N.hair===2||N.hair===4?1:N.hair;if(r!=='cook')N.cols[1]=0xf4ead6;else N.cols[1]=0xfffdf6;N.cols[2]=0x2a2a34;
      const s=(r==='cook'?V.cook[i%V.cook.length]:r==='cashier'?V.till:r==='dish'?V.sink:V.rest[i%Math.max(1,V.rest.length)])||V.till;N.p.copy(s.p);N.y=N.p.length()-R;N.f.copy(s.f);mine(()=>rstHire(V,N,r));L.push(N);}}return S.staff[role]||0;};
/* ================= open, close, start, stop ================= */
rslOpenSet=o=>{const S=rslSave();if(o&&(!RSL.V||RSL.V.miss.length))return false;S.open=o?1:0;store();if(o&&RSL.ch&&RSL.ch.st==='away')RSL.ch.w=Math.min(RSL.ch.w,RSL.ch.t+2);try{sample('props-shop-bell',{g:.3,rate:o?1:.8});}catch(e){}return true;};
rslStart=lot=>{if(RSL.V||!LF.get(lot))return;RSL.on=true;const S=rslSave();S.lot=lot;RSL.w=here();RSL.st=state;RSL.due=[];RSL.bad=[];RSL.broke=0;RSL.root=new THREE.Group();RSL.root.name='rst';scene.add(RSL.root);RSL.C={L:[],n:0};RSL.L=RSL.C.L;RSL.ready=0;RSL.job=rslMake(lot);RSL.jobN=1;};
function ready(V){RSL.V=V;V.root=RSL.root;V.row={};V.menu=[];V.plates=24;V.me=RSL.me;V.open=()=>!!rslSave().open&&!V.miss.length&&!V.bare;V.has=N=>!N.gone;V.hand=N=>N.me?RSL.hand():rsHand(N);V.quiet=()=>!!RSL.open;V.on=on;
  if(V.miss.length)return;card(V);go();}
/* what the engine tells: money, larder, numbers, sounds */
function on(k,d){const V=RSL.V,S=rslSave(),D=S.day,snd=(n,p,g,r=1)=>{const h=hearK(p,10);if(h>.05)try{sample(n,{g:g*h,rate:r*(.94+Math.random()*.12)});}catch(e){}};
  if(k==='pay'){pay(d.N,d.cost,'order');let q=0;for(const id of d.want)q+=PLATES[id]?rslPrice(id)/PLATES[id].worth:1;q/=d.want.length;/* dear or cheap */d.hap-=Math.max(-.1,Math.min(.45,(q-1.05)*.4));}
  else if(k==='lost'){D.lost++;if(d.ordered&&d.cost)pay(null,-d.cost,'refund');rslHist(0);}
  else if(k==='tip')pay({p:d.s.tp},d.c,'tip');
  else if(k==='bye'){D.served++;S.tot.served++;rslHist(Math.max(0,Math.min(1,d.hap))*5.4);let w=0;for(const r in RSL_WAGE)w+=(S.staff[r]||0)*RSL_WAGE[r];if(w)pay(null,-w,'wage');}
  else if(k==='cook'){if(!d.took){if(take(d.d.id))d.took=1;else RSL.bad.push(d.for);}}
  else if(k==='serve'){if(d.G.seat)snd('foley-glass-slide',d.G.seat.tp,.35);if(d.who.me&&d.G.o)for(const q of d.G.o.d)q.h&&q.h.vis(true);}
  else if(k==='ready'){if(d.d.h)d.d.h.vis(true);snd('ck-ding',V.hatch.p,.25);}else if(k==='clear')snd('ck-clink',d.p,.3,.9);else if(k==='sink')snd('ck-clink',d.p,.35,.75);}
/* things were moved: the same places → only the ways are new; else everybody starts again there (what was paid and not served is paid back) */
const sig=V=>[...V.seats,V.till,...V.queue,V.hatch,...V.cook,V.sink,...V.rest].map(s=>s?[s.p.x,s.p.y,s.p.z,s.st||''].map(v=>v.toFixed?v.toFixed(2):v).join():'-').join('|');
function away(V,again){for(const G of V.G.slice()){const wait=!G.served;if(wait&&G.ordered&&G.cost)pay(null,-G.cost,'refund');G.N.redo=again&&wait?1:0;rsLeave(V,G,0);}}
function rslSwap(W){const V=RSL.V;if(!RSL.ready){ready(W);return;}
  if(W.miss.length){V.miss=W.miss;RSL.broke=1;if(rslSave().open){rslOpenSet(false);toast(`Restaurant closed: it needs ${W.miss[0]}`);}mine(()=>away(V,0));for(const k of['gr','F','way','floor','free'])if(W[k])V[k]=W[k];RSL.reset&&RSL.reset();return;}
  if(!RSL.broke&&sig(W)===sig(V)){for(const k of['gr','F','way','floor','free','see','see0','land','fr','door'])V[k]=W[k];V.miss=[];chiva();return;}
  RSL.broke=0;RSL.reset&&RSL.reset();const S=V.staff.slice();mine(()=>{away(V,1);for(const N of S)rstFire(V,N);rstEnd(V);});RSL.ready=0;ready(W);mine(()=>{for(const N of PPL.L)N.V=W;S.forEach(N=>{const r=N.r0;N.p.copy(RSL.near(W,N.p,3)||W.till.p.clone().normalize()).multiplyScalar(1);N.p.multiplyScalar(R+W.floor(N.p));rstHire(W,N,r);});});rslStaff();}
function go(){const V=RSL.V;if(RSL.ready)return;const first=!RSL.C.lv;RSL.ready=1;mine(()=>{if(first)pplInit(RSL.root);rstNew(V);});card(V);chiva();if(first)rslStaff();if(typeof RSP!=='undefined'&&RSP.warm)RSL.wm=RSP.warm([...rslMenuAll(),'tip','tray','tub']);}
rslStop=()=>{const V=RSL.V;if(RSL.ready)try{mine(()=>rstEnd(V));}catch(e){console.error(e);}RSL.act=null;RSL.carry=null;for(const k of RSL.doors.keys())if(state===RSL.st&&openDoors.has(k)){const o=doorObj(k);RSL.mute=1;try{if(o)toggleDoor(o);}finally{RSL.mute=0;}}RSL.doors.clear();
  if(RSL.root){RSL.root.removeFromParent();RSL.root.traverse(o=>{if(!o.isMesh)return;if(RSL.C.lv&&RSL.C.lv.some(l=>l.a===o||l.k===o)){o.geometry.dispose();o.dispose&&o.dispose();}});if(RSL.ch){RSL.ch.g.geometry&&RSL.ch.g.geometry.dispose();}}if(RSL.C&&RSL.C.tex)RSL.C.tex.dispose();RSL.root=RSL.ch=RSL.V=RSL.C=RSL.job=RSL.st=RSL.wm=null;RSL.L=[];RSL.ready=0;RSL.on=false;if(RSL.sv)saveProfile();RSL.sv=0;if(RSL.shut)RSL.shut();};
/* ================= every frame ================= */
let tw=0;
rslTick=dt=>{if(RSL.on&&(state!==RSL.st||flight)){rslStop();return;}if(!RSL.on){/* a restaurant of his here? */if(!RST_LOT||(tw-=dt)>0)return;tw=1;const S=profile.rst&&profile.rst[here()];if(S&&S.lot&&state.lots[S.lot]&&!flight&&!intro&&!LND.on)rslStart(S.lot);else if(fp&&!fp.inRocket&&!flight&&!intro&&!LND.on&&(here()==='home'||here()==='nhome'))for(const[id,F]of LF)if(insideLot(F,fp.p,.2)&&Object.values(state.items).some(r=>r.lot===id&&!r.bp&&RSL_TILL.includes(r.type))){rslStart(id);break;}return;}
  const t=performance.now()/1000;RSL.t=t;
  if(RSL.job){const t0=performance.now();let r;do r=RSL.job.next();while(!r.done&&performance.now()-t0<3);if(r.done){const V=r.value;RSL.job=null;if(!V){rslStop();return;}if(RSL.jobN){RSL.jobN=0;ready(V);}else rslSwap(V);RSL.paint&&RSL.paint();}}
  else if(RSL.dirty>0){RSL.dirty-=dt;if(RSL.dirty<=0){if(!state.lots[RSL.V?.lot]){delete profile.rst[here()].lot;rslStop();return;}RSL.job=rslMake(RSL.V.lot);}}
  if(RSL.sv){RSL.sv-=dt;if(RSL.sv<=0){RSL.sv=0;saveProfile();}}
  const V=RSL.V;if(!V||!RSL.ready)return;/* the plates' shapes, a bit a frame */if(RSL.wm){const t0=performance.now();let r;do r=RSL.wm.next();while(!r.done&&performance.now()-t0<2);if(r.done)RSL.wm=null;}chivaGo(dt,t);
  mine(()=>{for(const j of V.jobs)if(j.k==='serve'&&!j.step)if(!j.for.seat&&!j.who)j.who={idle:1};else if(j.for.seat&&j.who&&j.who.idle)j.who=null;rstTick(V,dt,t);for(const N of PPL.L)if(N.g)try{pplStep(N,dt,t);}catch(e){if(!RSL.err){RSL.err=1;console.error('restaurant',e);}N.g=null;N.gone=1;N.on=false;}
    /* nobody walks through anybody, or through you */const W=PPL.L.filter(N=>N.on&&N.cmd&&N.cmd.go),me=fp&&!fp.inRocket?_v.copy(fp.p).multiplyScalar(R+fp.y).clone():null;for(let i=0;i<W.length;i++){for(let j=i+1;j<W.length;j++){const d=W[i].p.clone().sub(W[j].p),s=d.length();if(s>.48||s<1e-3)continue;const m=(.49-s)*.5*Math.min(1,dt*8);pplPush(W[i],d,m/s);pplPush(W[j],d,-m/s);}if(me&&W[i].cmd.go.p.distanceTo(me)>1.1){/* (not if you stand where he has to be) */const d=W[i].p.clone().sub(me),s=d.length();if(s<.6&&s>.01)pplPush(W[i],d,(.62-s)/s*Math.min(1,dt*7));}}
    if(PPL.L.some(N=>N.gone))PPL.L=PPL.L.filter(N=>!N.gone);pplDraw(dt,t);});RSL.L=V.L=RSL.C.L;
  rslDoors(V,RSL.L,dt);
  /* what's wanted and not cooked yet; nothing left to cook: the line goes home; a plate waits till its guest has a chair */if((RSL.ct=(RSL.ct||0)-dt)<=0){RSL.ct=.5;const due=[];for(const G of V.G)if(G.want&&!G.ordered)due.push(...G.want);for(const j of V.jobs)if(j.k==='cook'&&!j.took)due.push(j.d.id);RSL.due=due;card(V);if(V.bare){RSL.out=(RSL.out||0)+.5;if(RSL.out>3)mine(()=>{for(const G of V.G.slice())if(!G.ordered)rsLeave(V,G,1);});if(RSL.out===3.5&&rslSave().open)toast('Restaurant: out of ingredients');}else RSL.out=0;}
  if(RSL.bad.length)mine(()=>{for(const G of RSL.bad.splice(0))if(!G.gone)rsLeave(V,G,1);});
  RSL.own&&RSL.own(dt,t);};
/* rain or snow: nobody sits down out in it while a chair under a roof is free */
{const s0=rsSeat;rsSeat=function(V,N,any){if(V===RSL.V&&(WX.rain>.15||WX.snow>.15)){const L=V.seats.filter(s=>!s.who&&(any||!s.dirt)&&cvOver(s.p)>.5);if(L.length)return s0({...V,seats:L},N,any);}return s0(V,N,any);};}
{const b0=bolTick;bolTick=function(dt){b0(dt);if(RSL.on||RST_LOT)rslTick(dt);};}
/* a test: the restaurant on this lot (else the biggest one here), for this visit */
rstDev=lot=>{if(RSL.on)rslStop();const id=lot||Object.keys(state.lots).sort((a,b)=>state.lots[b].w*state.lots[b].h-state.lots[a].w*state.lots[a].h)[0];if(!id)return'no lot here';rslStart(id);return id;};
}
