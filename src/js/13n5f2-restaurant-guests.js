/* ---------- the player's restaurant: guests, staff, money, larder (13n5f2) ----------
   Runs only while RSL.on (13n5f: RST_LOT or rstDev). rslTick is called from bolTick, once a frame.
   People: RSL.C keeps their own drawing (PPL's fields, 13n5): mine(f) puts them in PPL's place while f runs, so Bolon's own people are never touched. RSL.L everybody here, each with N.V=V.
   The chiva comes while it's open, brings as many guests as there is room for (fewer with few stars or high prices) and takes home whoever has finished; no level ground for it by the lot: they walk in from further off.
   Saved in profile.rst[world] = {lot, open, price {dish: ₵}, off {dish: 1} switched off before there was a card, mc his menu card (13zx-biz-rest-8-menu0), unl how many workers he has unlocked, staff {role: how many of them do that}, hist [the last 20 guests' stars], day {d, guests, served, lost, takings, tips}, tot {served, takings},
     k {seats, st [stations], fids [ids of the lot's fridges and crates]}} (k is what 13n5f4 needs to run it from afar).
   The user's rules:
   · A worker is unlocked once, for good, and never costs anything again; each one is dearer than the last (rslCost: 500, twice as much every time, RSL_MOST in all). What they do can be changed at any time.
   · What a dish costs: rslWorth(id), from the Food level that teaches it, how good its buffs are (dishBuff), what goes into it and how hard that is to get (sold only in shops: dearer). The player may ask more or less (rslPriceSet).
   · Plates cooked ahead (12v8c) are served first: from the diner's fridges and from the stations they stand on. platesOf(). A job 'cook' whose dish is ready is only fetching it (j.row.st 'r:'+key of the fridge or station); waiters do that too when no cook does.
   · The staff's cooks make a batch of up to RSL_BATCH from the lot's own fridges and crates, never from his bag; the rest goes in the fridge. He himself cooks by hand, from his bag (kcCook).
   A dish is on the card while there's a plate of it, or all it takes, less what's wanted already (rslCan, RSL.due).
   With RST_LOT on: a room labelled Diner (rmLot, 13n5f0) is one from then on; closed until he opens it. */
var RSL_TILL=['mgdiner'],RSL_ROLES=['cashier','cook','waiter','dish'],RSL_MAX={cook:2,waiter:2,cashier:1,dish:1},RSL_MOST=6,RSL_BATCH=8,rslTick,rslStart,rslStop,rslSave,rslOpenSet,rslPrice,rslPriceSet,rslCan,rslStaff,rslCost,rslUnlock,rslMenuAll,rslStars,rstDev,rslHist,rslWorth,dishBuff,rslWish,rslPlates;
{
const F_=['L','n','tex','im','ink','data','lv','root'],_v=new THREE.Vector3(),_q=new THREE.Quaternion(),_X=new THREE.Vector3(1,0,0),_Z=new THREE.Vector3(0,0,1);
/* f with this restaurant's people in PPL's place */
function mine(f){const C=RSL.C,k={};for(const n of F_){k[n]=PPL[n];PPL[n]=C[n];}try{return f();}finally{for(const n of F_){C[n]=PPL[n];PPL[n]=k[n];}}}
RSL.mine=mine;
/* ================= what's saved ================= */
const today=()=>{const d=new Date();return d.getFullYear()*372+d.getMonth()*31+d.getDate();};
rslSave=(w=here())=>{const A=profile.rst=profile.rst||{},S=A[w]=A[w]||{};S.price=S.price||{};S.off=S.off||{};S.staff=S.staff||{};S.hist=S.hist||[];S.tot=S.tot||{served:0,takings:0};if(!S.day||S.day.d!==today()){if(S.day&&S.day.guests)S.yest=S.day;S.day={d:today(),guests:0,served:0,lost:0,takings:0,tips:0};}return S;};
const store=()=>{RSL.sv=2;};/* written within 2 s */
rslStars=(S=rslSave())=>{const h=S.hist;return h.length?Math.min(/* not five before the critics' evening (13n5f5) */S.eve||S.goal&&S.goal.s5?5:4.7,h.reduce((a,b)=>a+b,0)/h.length):3;};
rslHist=s=>{const h=rslSave().hist;h.push(Math.max(0,Math.min(5,s)));while(h.length>20)h.shift();store();};
/* ================= the card ================= */
const REC=id=>RECIPES.find(r=>r.id===id);
/* how good its buffs are, as a number (see the rule in 12v4) */
dishBuff=id=>{const P=PLATES[id],B=BUFFS[P.buff]||{t:240}/* level 1 and 2 have none */,f=(v,k)=>v==null?0:(v-1)*k;return((B.hp||0)*1.1+f(B.speed,220)+f(B.dmg,110)-f(B.take,180)+f(B.jump,90)+f(B.loot,60)-f(B.notice,70))*Math.pow(B.t/240,.6)+(P.heal||0)*.35;};
{const M={};rslWorth=id=>{if(M[id])return M[id];const P=PLATES[id],mine=new Set(Object.values(FOOD_FROM).map(q=>q[0]).concat(RECIPES.map(q=>q.id),'ffish'));/* the level counts for more where there's no buff, so levels 1 and 2 cost what they did */let w=30+({fd2:70,fd3:20}[P.skill]||25)+.7*dishBuff(id);for(const k in P.need)w+=FOOD_ING[k][1]*P.need[k]*.9+(mine.has(k)?0:3);return M[id]=Math.round(w/5)*5;};}
rslPrice=(id,S=rslSave())=>S.price[id]||rslWorth(id);
rslPriceSet=(id,p)=>{const w=rslWorth(id);rslSave().price[id]=Math.max(5,Math.min(w*3,Math.round(p/5)*5));store();};
/* V.menu and V.row, twice a second; never empty for the engine: V.bare says so */
function card(V){const L=menu(V);V.bare=!L.length;if(L.length||!V.menu.length)V.menu=L.length?L:[Object.keys(PLATES)[0]];for(const id of V.menu)V.row[id]=row(id);for(const id in V.row)if(PLATES[id])V.row[id].price=rslPrice(id);}
const row=id=>{let o=null;try{o=typeof RSP!=='undefined'&&RSP&&RSP.own?RSP.own(id):null;}catch(e){}return{...(o||{id,secs:{oven:9,counter:6,micro:5}[KC_OF[id]],kind:'dish'}),id,name:PLATES[id].n,price:rslPrice(id),st:KC_OF[id]};};
/* every dish he knows how to cook */
rslMenuAll=()=>Object.keys(PLATES).filter(id=>{const c=REC(id);return c&&!craftLocked(c);});
/* the fridges and crates of a diner, here or far away: RSL.k0(S) = its fids */
const boxes=S=>(S.k&&S.k.fids||[]).map(frOf).filter(F=>F&&F.t!=='fpallet');
/* k → how many of it there are for the kitchen; what he cooks himself comes out of his bag */
function larder(S,bag){const M={},add=(k,n)=>{M[k]=(M[k]||0)+n;};if(bag)for(const k in FOOD_ING)add(k,bagN(k));for(const F of boxes(S))for(const q of F.s)if(q&&FOOD_ING[fishAs(q.k)])add(fishAs(q.k),frAll(q));return M;}
/* ready plates: id → how many, in the lot's fridges and (while he's there) on the stations */
function platesOf(S,V){const M={},add=q=>{if(q&&PLATES[q.k])M[q.k]=(M[q.k]||0)+frAll(q);};for(const F of boxes(S))F.s.forEach(add);if(V)for(const c of srcs(V))if(c.stk)add(c.F.s[0]);return M;}
rslPlates=(S=rslSave(),V=RSL.V)=>platesOf(S,V);
/* where they stand: one entry a fridge or station of the room */
function srcs(V){const L=[],on=new Set();for(const c of V.cook||[]){if(!c.cold||on.has(c.key))continue;on.add(c.key);const r=state.items[c.key];if(!r)continue;const s=stkOf(r);if(s&&!s.hid&&stkN(s))L.push({c,F:s,stk:1});if(FR_BOX[r.type]){const F=frOf(r.fid);if(F)L.push({c,F});}}return L;}
RSL.srcs=()=>RSL.V?srcs(RSL.V):[];
const poss=(id,M)=>{if(CREATIVE)return 99;let n=99;for(const k in PLATES[id].need)n=Math.min(n,Math.floor(Math.max(0,M[k]||0)/PLATES[id].need[k]));return Math.min(99,n*KCB.SET);};
/* what other orders will use up: whole sets of ingredients (12v8c), and what's left of a set is there for the next */
const using=(L,M,P)=>{const C={};for(const id of L)C[id]=(C[id]||0)+1;for(const id in C){const n=C[id],s=KCB.sets(n);if(P&&poss(id,M)>=n)P[id]=(P[id]||0)+s*KCB.SET-n;for(const k in PLATES[id]?.need||{})M[k]=(M[k]||0)-PLATES[id].need[k]*s;}};
/* everything there is less everything that's wanted: {M ingredients, P plates} */
function stock(S,V){const M=larder(S,!!V&&!(S.staff.cook>0)),P=platesOf(S,V);const U=[];if(V)for(const id of RSL.due)if(P[id]>0)P[id]--;else if(!CREATIVE)U.push(id);using(U,M,P);return{M,P};}
rslCan=(id,Q=stock(rslSave(),RSL.V))=>Math.min(99,(Q.P[id]||0)+poss(id,Q.M));
/* n times what it takes, out of the lot's fridges and crates */
function take(S,id,n=1){if(CREATIVE)return true;const need=PLATES[id]?.need;if(!need)return true;if(poss(id,larder(S))<n)return false;for(const k in need){let m=need[k]*KCB.sets(n);for(const F of boxes(S))for(const q of fishSmall(F.s))if(q&&fishAs(q.k)===k&&m>0)m-=cut(F,q,m);}FR.v++;store();return true;}
function cut(F,q,m){const got=btSumN(btTake(q.b,Math.min(m,frAll(q))));if(!q.b.length)F.s[F.s.indexOf(q)]=null;return got;}
const btSumN=L=>L.reduce((a,b)=>a+b[0],0);
/* one ready plate, the oldest first */
function takePlate(S,id,V,key){const L=V?srcs(V).filter(q=>(!key||q.c.key===key)&&q.F.s.some(x=>x&&x.k===id)):boxes(S).filter(F=>F.s.some(x=>x&&x.k===id)).map(F=>({F}));if(!L.length)return false;const o=L[0];if(o.stk){if(!stkOut(o.F))return false;}else{if(!cut(o.F,o.F.s.find(q=>q&&q.k===id),1))return false;FR.v++;}store();return true;}
/* n plates put away: in a fridge that's cold, else any, else on a station; else in his bag */
function putAway(S,id,n){if(!(n>0))return;const L=boxes(S).filter(F=>F.t==='fridge'||!F.t).sort((a,b)=>b.on-a.on);for(const F of L){const q=F.s.find(q=>q&&q.k===id),i=F.s.indexOf(null);if(!q&&i<0)continue;btPut((q||(F.s[i]={k:id,b:[]})).b,[[n,FOOD_LASTS]]);FR.v++;store();return;}
  const V=state===RSL.st&&RSL.V,c=V&&V.cook.find(c=>{const r=!c.only&&c.st===KC_OF[id]&&state.items[c.key],F=r&&stkOf(r);return r&&(!stkN(F)||F.s[0].k===id);});if(c){const r=state.items[c.key],F=stkOf(r);stkPut(r,id,n,F&&F.p||c.o.userData.kit&&c.st==='oven'?[.40,.81,.02]:[0,c.st==='micro'?.02:styTopOf(r)||KC_H,c.st==='micro'?.42:.02]);store();return;}profile.res[id]=(profile.res[id]||0)+n;hotSig='';renderHot();store();}
RSL.take=take;RSL.putAway=putAway;RSL.takePlate=takePlate;RSL.poss=poss;RSL.larder=larder;
/* how many of a dish may be cooked at once without using up what other guests have ordered (1 at least) */
const spare=(id,M)=>{const Q={...M},U=[],P=platesOf(rslSave(),RSL.V);for(const d of RSL.due||[]){if(d===id)continue;if((P[d]||0)+(profile.res[d]||0)>0){P[d]=(P[d]||0)-1;continue;}U.push(d);}using(U,Q);return Math.max(KCB.SET,poss(id,Q));};
/* ordered, and there's nothing left to make it from: after a moment the guest takes another dish; with nothing at all to offer they get their money back and go */
function swap(V,dt){if(CREATIVE||fp&&fp.hs)return;let A=null;const Bg=()=>A||(A=larder(rslSave(),true));for(const j of V.jobs.slice()){if(j.k!=='cook'||j.who||j.step||j.off||j.rd)continue;const id=j.d.id,G=j.for;if(!PLATES[id]||!G||(profile.res[id]||0)>0||poss(id,Bg())>0){j.no=0;continue;}if((j.no=(j.no||0)+dt)<3)continue;
  const L=menu(V).filter(q=>q!==id).sort((a,b)=>Math.abs(rslWorth(a)-rslWorth(id))-Math.abs(rslWorth(b)-rslWorth(id))),n=L[0];if(!n){if(j.no>20){toast(`No more ${PLATES[id].n}${G.tb?'':' · money back'}`);mine(()=>rsLeave(V,G,1));}continue;}
  const i=G.want.indexOf(id);if(i>=0)G.want[i]=n;j.d.id=n;j.d.row=j.row=V.row[n]||(V.row[n]=row(n));j.secs=j.row.secs;j.no=0;j.t0=V.t;G.hap-=.12;RSL.due.push(n);toast(`No more ${PLATES[id].n} · ${PLATES[n].n} instead`);}}
/* what the card offers */
/* what could be served now, on the card or not */
function can(V){const S=rslSave(),st=new Set((V.cook||[]).flatMap(c=>c.only?[...c.only]:[c.st])),Q=stock(S,V);return rslMenuAll().filter(id=>(Q.P[id]||0)>0||(st.has(KC_OF[id])||st.has(id))&&poss(id,Q.M)>0);}RSL.can=can;
/* and what of it is on his card (13zx-biz-rest-8-menu0) */const menu=V=>RSL.cardOn(rslSave(),can(V));
/* every 'cook' job nobody has begun: is there a plate of it, and where? */
const base=V=>id=>V.row[id];
function assign(V){const left=new Map();for(const q of srcs(V))for(const x of q.F.s)if(x&&PLATES[x.k]){const L=left.get(x.k)||left.set(x.k,[]).get(x.k);L.push({key:q.c.key,n:frAll(x)});}for(const j of V.jobs){if(j.k!=='cook'||j.who||j.step||j.off)continue;const id=j.d.id,B=base(V)(id)||j.row,L=(left.get(id)||[]).find(q=>q.n>0);if(L){L.n--;j.rd=L.key;j.row={...B,st:'r:'+L.key,secs:1.3};j.secs=1.3;}else if(j.rd||j.row.st!==B.st){j.rd=null;j.row=B;j.secs=B.secs;}}}
{const o0=rsOrder;rsOrder=function(V,G){const r=o0(V,G);if(V===RSL.V)assign(V);return r;};
 /* nobody of the staff starts on what there's nothing for: he may still make it himself */const c0=rsCan;rsCan=function(V,j,who){if(V===RSL.V&&j.k==='cook'&&!j.rd&&who&&!who.me&&!(poss(j.d.id,RSL.raw||(RSL.raw=larder(rslSave())))>0))return false;return c0(V,j,who);};
 /* a plate that's ready: a waiter fetches it when there's no cook, or he's slow */const f0=rstFind;rstFind=function(V,who,K){const j=f0(V,who,K);if(j||V!==RSL.V||!who||who.role!=='waiter')return j;const ck=V.staff.some(n=>n.role==='cook');let b=null;for(const q of V.jobs)if(q.k==='cook'&&q.rd&&!q.who&&!q.off&&(!ck||V.t-q.t0>5)&&rsCan(V,q,who)&&(!b||q.t0<b.t0))b=q;return b;};}
/* ================= money ================= */
function pay(N,n,kind,S=rslSave()){n=Math.round((kind==='tip'?S.k&&S.k.fr?2:1:1)*n*(kind==='tip'&&RSL.hello?1.1:1));if(!n)return;const D=S.day;state.credits=Math.max(0,(state.credits||0)+n);RSL.net=(RSL.net||0)+n;if(kind==='tip')D.tips+=n;else{D.takings+=n;S.tot.takings+=n;}bindWallet(state);const e=$('credits');if(e)e.textContent=crFree()?'₵ ∞':'₵ '+fmt(state.credits);
  if(N&&N.p&&n>0&&N.p.distanceTo(camera.position)<16)cue('coin',{g:.8});RSL.pops&&N&&N.p&&RSL.pops(N.p,n);store();}
RSL.pay=pay;
/* ================= the chiva ================= */
function chiva(){const V=RSL.V,L=V.land;if(!L){if(RSL.ch)RSL.ch.g.visible=false;return null;}let C=RSL.ch;if(!C){C=RSL.ch={g:chivaMake(),st:'away',t:0,w:4,n:0};RSL.root.add(C.g);C.g.visible=false;}
  const u=L.p.clone().normalize(),z=L.f.clone(),x=new THREE.Vector3().crossVectors(u,z).normalize();z.crossVectors(x,u);C.F={o:u,x,z};C.base=L.p.clone().addScaledVector(u,.10);C.q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,u,z));C.door=C.base.clone().addScaledVector(x,.72).addScaledVector(z,.75).addScaledVector(u,.55);return C;}
const T_IN=6,T_OUT=5;
/* how many more can be fed: plates that stand ready, and of the dish there is most for, what can still be cooked; less those who wait for theirs */
function foodFor(V){const P=rslPlates()||{},M=larder(rslSave(),true);let n=0,m=0;for(const id of V.menu){n+=P[id]||0;m=Math.max(m,poss(id,M)||0);}return n+m-RSL.L.filter(N=>N.guest&&!N.over&&!N.rqo&&!(N.rg&&N.rg.served)).length;}
function room(){/* nobody works there and he isn't there either: nobody comes, or every guest would be a lost one */const V=RSL.V;if(!busy(rslSave())&&!(fp&&!fp.inRocket&&V.till&&fp.p.clone().multiplyScalar(R+fp.y).distanceTo(V.till.p)<45))return 0;const s=V.seats.filter(s=>!s.off&&!s.who).length,on=RSL.L.filter(N=>N.guest&&!N.over&&!N.rqo).length;/* alone: three at a time, one more for every worker *//* never more than there are chairs for (one waits for every two chairs past the first), nor than there is food for */const T_=V.seats.filter(s=>!s.off).length;return Math.max(0,Math.min(T_+Math.floor((T_-1)/2)-on,foodFor(V),RSL.busK()>1.5?8:Math.min(6,3+busy(rslSave())),Math.min(s,4+busy(rslSave())*2)+Math.min(3,V.queue.length)-on));}
/* how many want to come: stars and prices */
/* a new restaurant isn't known yet: from .4 at the first guest to 1 after 260 served (27 Dec: the first evening brought ₵600 a minute with nobody hired, six times what any other trade pays a beginner). It counts for how many come and how often the bus comes, at home and from afar */
var rslKnown=S=>.55+.45*Math.min(1,(S.tot&&S.tot.served||0)/260);
rslWish=(S,M)=>{if(!M.length)return 0;let q=0;for(const id of M)q+=rslPrice(id,S)/rslWorth(id);q/=M.length;return rslKnown(S)*(S.k&&S.k.fr?1.2:1)*Math.max(1,(1.5+rslStars(S)*.9)*Math.max(.25,Math.min(1.3,1.9-.9*q)));};const wish=()=>RSL.V.bare?0:rslWish(rslSave(),RSL.V.menu)*RSL.busK()*BZV.careK('rst');
RSL.room=room;RSL.wish=wish;RSL.halves=()=>RSL.V.seats.length<=10&&busy(rslSave())<2;
function chivaGo(dt,t){const S=rslSave(),V=RSL.V,C=RSL.ch;const W=RSL.L.filter(N=>N.over&&N.on&&!N.foot);if(!C){/* on foot */RSL.foot=(RSL.foot??3)-dt;if(RSL.foot<=0&&V.open()&&!V.bare&&V.see){RSL.foot=(22+Math.random()*16)/rslKnown(S);const n=Math.min(room(),2);for(let i=0;i<n;i++)guest(i);}return;}
  C.t+=dt;const out=RSL.L.filter(N=>N.guest&&N.trip===C.n&&!N.off);if(C.st==='away'){if(C.t>C.w&&(W.length||V.open()&&room()>0&&!V.bare)){C.st='in';C.t=0;C.n++;const E=V.open()?RSL.bus():null;let n=E&&!E.plus?E.n:V.open()?Math.min(room(),Math.max(1,Math.round(wish()*(.7+.6*Math.random())))):0;/* a small new place: half of them now and the other half soon after, so somebody orders while somebody eats (as many an hour as before) */C.hf=!E&&n>0&&RSL.halves()?n:0;if(C.hf)n=Math.ceil(n/2);const Gr=[];for(let i=0;i<n;i++)Gr.push(guest(i,E&&!E.plus?E.o(i):null));if(E&&E.plus)guest(n,E.o(n));if(E&&E.grp){const B={L:Gr};for(const N of Gr)N.grp=B;}}}
  else if(C.st==='in'){if(C.t>=T_IN){C.st='open';C.t=0;if(C.d<30)cue('boBus',{g:Math.max(.3,1-C.d/34)});}}else if(C.st==='open'){if((C.t>4&&!out.length&&!W.length)||C.t>40){C.st='out';C.t=0;}}else if(C.t>=T_OUT){C.st='away';C.t=0;C.w=RSL.busW((24+Math.random()*16+(5-rslStars())*5)/Math.sqrt(rslKnown(S)));if(C.hf)C.w=C.hf>1?Math.max(4,(C.w+19)*Math.ceil(C.hf/2)/C.hf-19):C.w*(V.seats.length<5?.75:1);}
  const k=C.st==='in'?C.t/T_IN:C.st==='out'?1-C.t/T_OUT:C.st==='open'?1:0,g=C.g;g.visible=C.st!=='away';if(!g.visible)return;C.d=C.base.distanceTo(camera.position);const z=Math.pow(1-k,1.8),dir=C.st==='in'?-1:1,F=C.F;g.position.copy(C.base).addScaledVector(F.x,dir*z*90).addScaledVector(F.o,z*60+(C.st==='open'?.04*Math.sin(t*1.7):0));g.quaternion.copy(C.q).multiply(_q.setFromAxisAngle(_Z,C.st==='in'?-.28*Math.min(1,z*4):C.st==='out'?.34*Math.min(1,z*5):.008*Math.sin(t*2.1))).multiply(_q.setFromAxisAngle(_X,.02*Math.sin(t*1.3)));}
/* ================= the people ================= */
function person(o){return mine(()=>{const N=pplLook(pplNew({}));Object.assign(N,{V:RSL.V,at:RSL.V.lot,sp:1.45+.25*Math.random(),lat:0,on:false,y:null,...o});return N;});}
function guest(i,o){const C=RSL.ch,N=person({guest:1,trip:C?C.n:0,off:0,sl:i});if(N.kid)N.sp=1.7;RSL.dressGuest(N,o||{});N.g=visit(N,i);return N;}
/* one who comes on foot, from another of his businesses (13n5fd0); same = who it is */RSL.walkIn=same=>{if(!RSL.ready||!RSL.V.open()||room()<1)return null;const N=person({guest:1,foot:1,trip:-1,off:0,sl:0});same(N);if(N.kid)N.sp=1.7;N.g=visit(N,0);return N;};
function*visit(N,i){let V=RSL.V,C=N.foot?null:RSL.ch;if(C){yield{until:()=>C.st==='open'};yield{wait:.4+i*.75};N.p.copy(C.door);N.y=N.p.length()-R;N.f.copy(C.F.z);N.on=true;const a=V.land.off,d=RSL.near(V,_v.copy(a.p).addScaledVector(C.F.x,((i%3)-1)*.7),.9)||a.p.clone().normalize();yield{hop:d.clone().multiplyScalar(R+V.floor(d)),h:.5,T:.6};N.off=1;}
  else{const e=V.see[0],d=RSL.near(V,lp(V.F,e[0]/T+V.F.w/2+(i-.5),e[1]/T+V.F.h/2,0),2);N.p.copy(d).multiplyScalar(R+V.floor(d));N.on=true;N.off=1;}
  rslSave().day.guests++;/* those who came together go in together */if(N.grp){const e=RSL.t+25;yield{until:()=>RSL.t>e||N.grp.L.every(m=>m.gone||m.off)};}/* again if the place was rebuilt under him (rslSwap) */do{N.redo=0;yield{wait:.05};N.V=V=RSL.V;yield*rstVisit(V,N);V=RSL.V;}while(N.redo);N.mood=N.mood||0;N.over=1;/* content: on to another business of his (13n5fd0) */const nx=N.ok&&BZV.pass('rst',N);if(nx){C=null;N.foot=1;N.off=1;}
  if(C){/* a waiting place of his own, and in one by one: walkers push each other off a place they share, for ever */const w=V.land?V.land.wait:[],o=new Set(RSL.L.filter(q=>q!==N).map(q=>q.ws)),s=N.ws=w.find(q=>!o.has(q))||null;if(s)yield{go:s};yield{until:()=>C.st==='open'&&C.n>N.trip&&C.t<37&&(!C.bd||C.bd===N||C.bd.gone||!RSL.L.includes(C.bd))&&!!(C.bd=N),pose:'stand',f:s?s.f:N.f};N.ws=null;if(RSL.V.land)yield{go:RSL.V.land.off};C.bd=null;yield{hop:C.door.clone(),h:.6,T:.6};}
  else{const e=V.see[0];yield{go:{p:lp(V.F,e[0]/T+V.F.w/2,e[1]/T+V.F.h/2,0),f:N.f.clone(),at:V.lot}};if(nx)BZV.hopTo(nx,N);}}
/* staff: he unlocks them one by one and says what they do */
rslCost=(n=rslSave().unl||0)=>500*Math.pow(2,n);
const busy=S=>RSL_ROLES.reduce((n,r)=>n+(S.staff[r]||0),0);RSL.busy=busy;
rslUnlock=()=>{const S=rslSave(),n=S.unl||0,c=rslCost(n);if(n>=RSL_MOST)return false;if(!crFree()){if((state.credits||0)<c){toast(`That costs ₵${fmt(c)} · you have ₵${fmt(state.credits||0)}`);return false;}state.credits-=c;RSL.net=(RSL.net||0)-c;bindWallet(state);const e=$('credits');if(e)e.textContent='₵ '+fmt(state.credits);save();}
  S.unl=n+1;/* does what's missing first */const r=RSL_ROLES.find(r=>!(S.staff[r]>0))||['waiter','cook'].find(r=>S.staff[r]<RSL_MAX[r]);if(r)rslStaff(r,(S.staff[r]||0)+1);cue('boHire');saveProfile();return true;};
rslStaff=(role,n)=>{const S=rslSave(),V=RSL.V;if(n!=null){const free=Math.max(0,(S.unl||0)-busy(S)+(S.staff[role]||0));S.staff[role]=Math.max(0,Math.min(RSL_MAX[role],free,n));store();}if(!V||!RSL.ready)return S.staff[role]||0;
  for(const r of RSL_ROLES){const want=S.staff[r]||0,L=RSL.L.filter(N=>N.r0===r);while(L.length>want){const N=L.pop();mine(()=>rstFire(V,N));RSL.L=RSL.C.L=RSL.C.L.filter(q=>q!==N);}while(L.length<want){const i=L.length,N=person({role:r,r0:r,staff:1,on:true,sp:1.8*BRC.wk(r),kid:0});if(N.sc<.9)N.sc=1;N.sc=Math.max(.94,N.sc);N.fl=(N.fl&~1)|2;N.hat=r==='cook'?10:r==='dish'?14:r==='waiter'?0:N.hat===5?0:N.hat;if(N.hat===10||N.hat===14)N.hair=N.hair===2||N.hair===4?1:N.hair;if(r!=='cook')N.cols[1]=0xf4ead6;else N.cols[1]=0xfffdf6;N.cols[2]=0x2a2a34;
      const s=(r==='cook'?V.cook[i%V.cook.length]:r==='cashier'?V.till:r==='dish'?V.sink:V.rest[i%Math.max(1,V.rest.length)])||V.till;N.p.copy(s.p);N.y=N.p.length()-R;N.f.copy(s.f);mine(()=>rstHire(V,N,r));L.push(N);}}return S.staff[role]||0;};
/* ================= open, close, start, stop ================= */
rslOpenSet=o=>{const S=rslSave();if(o&&(!RSL.V||RSL.V.miss.length))return false;S.open=o?1:0;store();if(o&&RSL.ch&&RSL.ch.st==='away')RSL.ch.w=Math.min(RSL.ch.w,RSL.ch.t+2);cue(o?'boOpen':'boClose');return true;};
rslStart=lot=>{if(RSL.V||!LF.get(lot))return;RSL.on=true;RSL.gone=0;const S=rslSave();S.lot=lot;RSL.w=here();RSL.st=state;RSL.due=[];RSL.redo=[];RSL.bt=[];RSL.raw=null;RSL.broke=0;RSL.root=new THREE.Group();RSL.root.name='rst';scene.add(RSL.root);RSL.C={L:[],n:0};RSL.L=RSL.C.L;RSL.ready=0;RSL.job=rslMake(lot);RSL.jobN=1;};
function ready(V){RSL.V=V;V.root=RSL.root;RSL.fl=RSL.fl&&RSL.fl.root===RSL.root?RSL.fl:{root:RSL.root};RSL.fl.gr=V.gr;RSL.fl.F=V.F;RSL.flights(RSL.fl,RSL.root);V.row={};V.menu=[];V.plates=24;V.me=RSL.me;V.late=1;V.open=()=>!!rslSave().open&&!V.miss.length&&!V.bare;V.has=N=>!N.gone;V.hand=N=>N.me?RSL.hand():rsHand(N);V.quiet=()=>!!RSL.open;V.on=on;if(RSL.fit)RSL.fit(V);
  if(V.miss.length)return;keep(V);card(V);go();}
/* what's remembered of the place for when he's away */
function keep(V){const S=rslSave(),fids=[];for(const k of V.fr||[]){const r=state.items[k];if(!r)continue;if(!r.fid)frMake(r);if(r.fid)fids.push(r.fid);}S.k={seats:V.seats.length,st:[...new Set(V.cook.filter(c=>!c.cold).flatMap(c=>c.only?[...c.only]:[c.st]))],fids,fr:Object.values(state.items).some(r=>r.type==='bgsarten')?1:0};}
RSL.keep=keep;
/* what the engine tells: money, larder, numbers, sounds */
function on(k,d){const V=RSL.V,S=rslSave(),D=S.day,snd=(n,p,g,r=1)=>{const h=hearK(p,10);if(h>.05)try{sample(n,{g:g*h,rate:r*(.94+Math.random()*.12)});}catch(e){}};
  if(k==='pay'){pay(d.N,d.cost,'order');const G=d.G||d;let q=0;for(const id of G.want)q+=PLATES[id]?rslPrice(id)/rslWorth(id):1;q/=G.want.length;/* dear or cheap */G.hap-=G.hp=Math.max(-.1,Math.min(.45,(q-1.05)*.4));}
  else if(k==='lost'){D.lost++;if(d.ordered&&d.cost&&!d.tb)pay(null,-d.cost,'refund');RSL.lost(V,d,S);}
  else if(k==='tip')pay({p:d.s.tp},d.c,'tip');
  else if(k==='bye'){D.served++;S.tot.served++;RSL.bye(V,d,S);d.N.ok=d.hap>.45?1:0;}
  else if(k==='cook'){const id=d.d.id;if(d.took);else if(d.rd){if(takePlate(S,id,V,d.rd)){d.took=1;d.back=1;d.pose='take';RSL.bt.push(d);}else RSL.redo.push(d);}else{const M=larder(S),n=CREATIVE?1:Math.min(RSL_BATCH,poss(id,M),spare(id,M));if(n>0&&take(S,id,n)){RSL.raw=null;d.took=1;d.back=n;RSL.bt.push(d);}else RSL.redo.push(d);}}
  else if(k==='serve'){if(d.G.seat)EAR.cue('boPlate',d.G.seat.tp,10);if(d.who.me&&d.G.o)for(const q of d.G.o.d)q.h&&q.h.vis(true);}
  else if(k==='ready'){if(d.back>1)putAway(S,d.d.id,d.back-1);d.back=0;if(d.d.h)d.d.h.vis(true);snd('ck-ding',V.hatch.p,.25);}else if(k==='clear')EAR.cue('boPlates',d.p,10);else if(k==='sink')EAR.cue('boSink',d.p,10);}
/* things were moved: the same places → only the ways are new; else everybody starts again there (what was paid and not served is paid back) */
const sig=V=>[...V.seats,V.till,...V.queue,V.hatch,...V.cook,V.sink,...V.rest].map(s=>s?[s.p.x,s.p.y,s.p.z,(s.st||'')+(s.only?'+':'')+(s.rq?'q':'')].map(v=>v.toFixed?v.toFixed(2):v).join():'-').join('|');
function away(V,again,f){for(const G of V.G.slice()){if(f&&!f(G))continue;const wait=!G.served;if(G.tb){if(G.served&&G.bill){pay(null,G.bill,'order');G.bill=0;}}else if(wait&&G.ordered&&G.cost)pay(null,-G.cost,'refund');G.N.redo=again&&wait?1:0;rsLeave(V,G,0);}}
/* begun and never served: what was taken for it is put away again */
function leftOver(all){RSL.bt=RSL.bt.filter(j=>{if(!j.back)return false;if(!j.off&&!all&&(j.who||j.step))return true;/* (or put down before it was done) */putAway(rslSave(RSL.w),j.d.id,j.back-(j.step?1:0));j.back=0;if(!j.step)j.took=0;return false;});}
function rslSwap(W){const V=RSL.V;if(!RSL.ready){ready(W);return;}if(RSL.fl){RSL.fl.gr=W.gr;RSL.fl.F=W.F;RSL.flights(RSL.fl,RSL.root);}
  if(W.miss.length){V.miss=W.miss;RSL.broke=1;if(rslSave().open){rslOpenSet(false);toast(`Restaurant closed: it needs ${W.miss[0]}`);}mine(()=>away(V,0));for(const k of['gr','F','way','floor','free','ck'])if(W[k])V[k]=W[k];RSL.reset&&RSL.reset();return;}
  if(!RSL.broke&&sig(W)===sig(V)){for(const k of['gr','F','way','floor','free','see','see0','land','fr','door','room','ck'])V[k]=W[k];V.miss=[];V.placed=0;for(const c of V.cook){const q=W.cook.find(q=>q.key===c.key&&q.st===c.st);if(q)c.o=q.o;}keep(V);chiva();/* who's on his way goes round what stands there now */for(const N of RSL.C.L)if(N.cmd&&N.cmd.go&&N.way&&!N.stair){N.way=V.way(N,N.cmd.go);N.wi=0;}return;}
  RSL.broke=0;RSL.reset&&RSL.reset();const S=V.staff.slice();mine(()=>{away(V,1);for(const N of S)rstFire(V,N);rstEnd(V);});RSL.ready=0;ready(W);mine(()=>{for(const N of PPL.L)N.V=W;S.forEach(N=>{const r=N.r0;N.p.copy(RSL.stand(W,N.p,3)||W.till.p);N.y=N.p.length()-R;rstHire(W,N,r);});});rslStaff();}
function go(){const V=RSL.V;if(RSL.ready)return;const first=!RSL.C.lv;RSL.ready=1;mine(()=>{if(first)pplInit(RSL.root);rstNew(V);});card(V);chiva();if(first)rslStaff();if(typeof RSP!=='undefined'&&RSP.warm)RSL.wm=RSP.warm([...rslMenuAll(),'tip','tray','tub']);}
rslStop=()=>{RSL.boardOff();rslChairHome();const V=RSL.V;if(RSL.ready)try{for(const G of V.G)if(G.tb&&G.served&&G.bill){pay(null,G.bill,'order');G.bill=0;}mine(()=>rstEnd(V));leftOver(1);}catch(e){console.error(e);}RSL.act=null;RSL.carry=null;for(const k of RSL.doors.keys())if(state===RSL.st&&openDoors.has(k)){const o=doorObj(k);RSL.mute=1;try{if(o)toggleDoor(o);}finally{RSL.mute=0;}}RSL.doors.clear();
  if(RSL.root){RSL.root.removeFromParent();if(typeof RSP!=='undefined'&&RSP.leave)RSP.leave(RSL.root);RSL.root.traverse(o=>{if(!o.isMesh)return;if(RSL.C.lv&&RSL.C.lv.some(l=>l.a===o||l.k===o)){o.geometry.dispose();o.dispose&&o.dispose();}});if(RSL.ch){RSL.ch.g.geometry&&RSL.ch.g.geometry.dispose();}}if(RSL.C&&RSL.C.tex)RSL.C.tex.dispose();RSL.root=RSL.ch=RSL.V=RSL.C=RSL.job=RSL.st=RSL.wm=null;RSL.L=[];RSL.ready=0;RSL.on=false;if(RSL.sv)saveProfile();RSL.sv=0;if(RSL.shut)RSL.shut();};
/* ================= every frame ================= */
let tw=0;
rslTick=dt=>{if(RSL.on&&(state!==RSL.st||flight)){rslStop();return;}if(!RSL.on){/* a diner of his here? */if(!RST_LOT||(tw-=dt)>0)return;tw=1;if(flight||intro||LND.on)return;const id=rmLot();if(id)rslStart(id);return;}
  if(RSPUL.size)rslChairs(dt);const t=performance.now()/1000;RSL.t=t;
  if(RSL.job){const t0=performance.now();let r;do r=RSL.job.next();while(!r.done&&performance.now()-t0<3);if(r.done){const V=r.value;RSL.job=null;if(!V){rslStop();return;}if(RSL.jobN){RSL.jobN=0;ready(V);}else rslSwap(V);/* everything there: it opens by itself, unless he closed it by hand (S.shut) */const S=rslSave();if(!RSL.V.miss.length&&!S.open&&!S.shut&&RSL.ready&&rslOpenSet(true))toast(!RSL.V.bare?'Restaurant open':CREATIVE||Object.values(PLATES).some(p=>!p.skill||skillHas(p.skill))?'Restaurant open · it needs food':'Restaurant open · it needs the skill Food level 1 (K)',true);RSL.paint&&RSL.paint();}}
  else if(RSL.dirty>0&&RSL.V){RSL.dirty-=dt;if(RSL.dirty<=0){const id=rmLot();if(!RSL.V||id!==RSL.V.lot){/* the label is gone, or on another lot */const S=rslSave();if(!id&&S.open){S.open=0;store();}delete S.lot;delete S.k;/* taken off by hand: the guests get up and walk off first */if(!id&&RSL.ready&&LF.get(RSL.V.lot)&&RSL.L.some(N=>N.on)){if(!RSL.gone){RSL.gone=LBO.T;mine(()=>LBO.close(RSL.V,away));}}else rslStop();RSL.paint&&RSL.paint();if(!RSL.on)return;}else{if(RSL.gone){RSL.gone=0;rslSave().lot=id;mine(()=>LBO.back(RSL.V));}RSL.job=rslMake(id);}}}
  if(RSL.gone&&((RSL.gone-=dt)<=0||!RSL.L.some(N=>N.on))){rslStop();RSL.paint&&RSL.paint();return;}
  if(RSL.sv){RSL.sv-=dt;if(RSL.sv<=0){RSL.sv=0;saveProfile();}}
  const V=RSL.V;if(!V||!RSL.ready)return;/* the plates' shapes, a bit a frame */if(RSL.wm){const t0=performance.now();let r;do r=RSL.wm.next();while(!r.done&&performance.now()-t0<2);if(r.done)RSL.wm=null;}chivaGo(dt,t);
  mine(()=>{for(const j of V.jobs)if(j.k==='serve'&&!j.step)if(!j.for.seat&&!j.who)j.who={idle:1};else if(j.for.seat&&j.who&&j.who.idle)j.who=null;rstTick(V,dt,t);for(const N of PPL.L)if(RSL.slow(N,dt),RSL.shutIn(N,dt)){/* walled in: after half a minute he's gone, his table free */if(N.nt>30&&!N.staff&&!N.over){const G_=V.G.find(g=>g.N===N);if(G_)rsLeave(V,G_,1);N.over=1;}if(N.nt>30){if(N.staff){N.nw=0;N.p.copy(V.till.p);N.y=N.p.length()-R;N.cmd=null;}else{N.gone=1;N.on=false;}}}else if(N.g)try{pplStep(N,dt,t);}catch(e){if(!RSL.err){RSL.err=1;console.error('restaurant',e);}N.g=null;N.gone=1;N.on=false;}
    /* nobody walks through anybody, or through you */const W=PPL.L.filter(N=>N.on&&N.cmd&&N.cmd.go),me=fp&&!fp.inRocket?_v.copy(fp.p).multiplyScalar(R+fp.y).clone():null;for(let i=0;i<W.length;i++){for(let j=i+1;j<W.length;j++){const d=W[i].p.clone().sub(W[j].p),s=d.length();if(s>.48||s<1e-3||RSL.slip(W[i])||RSL.slip(W[j]))continue;const m=(.49-s)*.5*Math.min(1,dt*8);pplPush(W[i],d,m/s);pplPush(W[j],d,-m/s);}if(me&&W[i].cmd.go.p.distanceTo(me)>1.1){/* (not if you stand where he has to be) */const d=W[i].p.clone().sub(me),s=d.length();/* stood in his way for 2 s: he squeezes past, or he'd walk against you for ever */W[i].inw=Math.max(0,(W[i].inw||0)+(s<.6?dt:-dt));if(s<.6&&s>.01&&W[i].inw<2)pplPush(W[i],d,(.62-s)/s*Math.min(1,dt*7));}}
    if(PPL.L.some(N=>N.gone))PPL.L=PPL.L.filter(N=>!N.gone);/* while building, what is on a higher storey than the one looked at isn't drawn */const cut=showAll?9:lvl,up=V.gr.lv.length>1;if(up&&(cut<9||RSL.cut<9))for(const h of V.hs)h.cut&&h.cut(cut<9&&V.lev(h.p0)>cut);RSL.cut=up?cut:9;if(up&&cut<9){const L=PPL.L;PPL.L=L.filter(N=>V.lev(N.p)<=cut);pplDraw(dt,t);RSL.heads(PPL.L,dt);PPL.L=L;}else{pplDraw(dt,t);RSL.heads(PPL.L,dt);}rstLate(V);});RSL.L=V.L=RSL.C.L;
  rslDoors(V,RSL.L,dt);
  /* what's wanted and not cooked yet; nothing left to cook: the line goes home; a plate waits till its guest has a chair */if((RSL.ct=(RSL.ct||0)-dt)<=0){RSL.ct=.5;const due=[];for(const G of V.G)if(G.want&&!G.ordered)due.push(...G.want);for(const j of V.jobs)if(j.k==='cook'&&!j.took)due.push(j.d.id);RSL.due=due;RSL.raw=null;leftOver();assign(V);card(V);swap(V,.5);if(V.bare){RSL.out=(RSL.out||0)+.5;if(RSL.out>3)mine(()=>{for(const G of V.G.slice())if(!G.ordered)rsLeave(V,G,1);});if(RSL.out===3.5&&rslSave().open&&rslSave().day.guests)toast('Restaurant: nothing left to serve');}else RSL.out=0;}
  if(RSL.redo.length)mine(()=>{for(const j of RSL.redo.splice(0))if(!j.off&&j.who){rstDrop(V,j);j.rd=null;}assign(V);});
  RSL.stars(dt);RSL.own&&RSL.own(dt,t);};
/* rain or snow: nobody sits down out in it while a chair under a roof is free */
{const s0=rsSeat;rsSeat=function(V,N,any){if(V===RSL.V&&(WX.rain>.15||WX.snow>.15)){const L=V.seats.filter(s=>!s.who&&(any||!s.dirt)&&cvOver(s.p)>.5);if(L.length)return s0({...V,seats:L},N,any);}return s0(V,N,any);};}
{const b0=bolTick;bolTick=function(dt){b0(dt);if(RSL.on||RST_LOT)rslTick(dt);};}
/* a test: labels the biggest closed room of this lot (else of the biggest lot) and starts */
rstDev=lot=>{if(RSL.on)rslStop();const id=lot||Object.keys(state.lots).sort((a,b)=>state.lots[b].w*state.lots[b].h-state.lots[a].w*state.lots[a].h)[0];if(!id)return'no lot here';for(const k in state.lots)if(k!==id)delete state.lots[k].rm;if(!rmDiner(id)){let L=new Set(roomTris(id,0)),b=null;while(L.size){const c=[...L][0].split(',').map(Number),S=rmCells(id,c[0]+.5+(c[2]===1?.3:c[2]===3?-.3:0),c[1]+.5+(c[2]===2?.3:c[2]===0?-.3:0));if(!S)break;for(const q of S)L.delete(q);if(!b||S.size>b.size)b=S;}if(b){const m=rmMid(b);state.lots[id].rm=[{x:m[0],y:m[1],d:1}];}else state.lots[id].rm=[{x:state.lots[id].w/2,y:state.lots[id].h/2,d:1}];}rslStart(id);return id;};
/* in the diner's own kitchen a batch is as big as it can be (12v8c), less what the other orders need */KCB.keep=id=>spare(id,larder({},true));KCB.shop=N=>!!(RSL.ready&&RSL.V&&RSL.V.cook.some(c=>c.key===N.key));
}
