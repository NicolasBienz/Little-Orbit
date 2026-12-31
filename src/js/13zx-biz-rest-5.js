/* ---------- the skill Restaurant: the staff and the machines (13zx-biz-rest-5) ----------
   Jobs (RSL.jobs, put among the roles by ADD): rqhello greets at the host's stand · rqload 12 dirty plates into the dishwasher (V.load; it runs 14 s by itself, V.rqw) · rqfill a cook makes a salad or a soup out of the stock for the buffet (RXB.bf, 8 helpings) · rqcart the trolley rolls to whoever has eaten well (RSL.eatx; its own object is moved, V.rqt) with something sweet out of the stock · rqbook, rqsign: a table that was booked by telephone (-7).
   The ovens: V.cook[].only (13n5f) = the dishes of RXB.DO, RXB.SET plates at once, RXB.quick × the time; what the cook does there: ACT (called by CKP.tick, 13n5fe1). The pass: V.hatch.rq, six plates on it and on a tray (V.trayN), a waiter takes along what is for a table V.trayD m away.
   Cake display and trolley show the sweet dishes that are really in stock (shelves). Booths: the first choice of whoever comes with friends, and soft. With booths or a children's corner part of the guests come as families (RSL.bus): as many as would have come anyway.
   The owner does the first three by hand as well (marks: mark()). */
{
const PI=Math.PI,rnd=Math.random,now=RXB.now,W3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),own=V=>V===RSL.V&&!V.dead,rx=RXB.X,there=RXB.there,st=q=>RXB.st(state.items[q.k]||q.r),sty=q=>styOf(state.items[q.k]||q.r).id,hear=(n,p,far=14,o)=>EAR.cue(n,p,far,o);
const dir=(o,a)=>{o.updateWorldMatrix(true,false);const p=o.getWorldPosition(W3()).normalize(),f=W3(Math.sin(a),0,Math.cos(a)).transformDirection(o.matrixWorld);return f.addScaledVector(p,-f.dot(p)).normalize();};
cues({/*cues*/
rqOven:'mechanical-latch-heavy .3 r.8',                                    /* the oven's door */
rqWash:'mechanical-latch-heavy .3 + ck-pour .16 r.7 @.4 d2.5',             /* shut, and it runs */
rqWashEnd:'lum-hiss .2 r.9 d1 + mechanical-latch-light .3 @.3',            /* done: steam */
rqFill:'kn-impact-plate-light-002 .2 r.8 + foley-wood-slide .15 @.1',      /* a full bowl onto the buffet */
/*end*/});
/* ---- what's sweet and in stock, and nobody has ordered: [[dish, how many]] ---- */
const sweets=RXB.sweets=V=>{const P=rslPlates()||{},L=[];for(const id in P){let n=P[id];for(const d of RSL.due||[])if(d===id)n--;if(n>0&&PLATES[id]&&rsRow(V,id).kind==='dessert')L.push([id,n]);}return L;};RXB.sweet=V=>sweets(V).map(q=>q[0]);
const bfN=q=>RXB.bf(q.k)[0],bfSet=(q,n,id)=>{RXB.bf(q.k,n,id);st(q).k=cl(n/8);};
const fillId=()=>{const M=RSL.larder(rslSave()),A=rslMenuAll();return['f_salad','f_psoup'].find(id=>PLATES[id]&&A.includes(id)&&RSL.poss(id,M)>=KCB.SET);};
/* ================= jobs ================= */
const MINE=new Set(['rqhello','rqload','rqfill','rqcart','rqbook','rqsign']),RK=new Map(),over=(V,who,j)=>{rsOver(V,j);return rsNext(who);};
const ADD={waiter:K=>{K=K.slice();K.splice(K.indexOf('serve')+1,0,'rqhello','rqbook','rqsign');const i=K.indexOf('drink');K.splice(i<0?K.length:i,0,'rqcart');return[...K,'rqfill','rqload'];},cashier:K=>['rqhello','rqbook','rqsign',...K],cook:K=>[...K,'rqfill'],dish:K=>['rqload',...K]};
/* at the till the cashier stays at his till */const roles=(V,r,K)=>{const f=ADD[r];if(!f||r==='cashier'&&!(V.tabs&&V.tabs()))return K;const k=r+K.join();let L=RK.get(k);if(!L)RK.set(k,L=f(K));return L;};
RS_MEET.rqhello=1;{const h0=RS_HOME.cashier;RS_HOME.cashier=(V,N)=>{const X=own(V)&&rx(V),h=X&&X.host[0];return h&&V.tabs&&V.tabs()?h.b:h0(V,N);};}
RSL.jobs.rqhello=(V,who,j)=>{j.ok=1;st(j.x).run=now()+1.6;return over(V,who,j);};
RSL.jobs.rqload=(V,who,j)=>{const q=j.x;if(!there(V,q)){if(j.step)V.st.dirty+=j.n;rsHands(V,who);return over(V,who,j);}
 if(who.me||j.step){if(who.me){j.n=Math.min(12,V.st.dirty);V.st.dirty-=j.n;}rsHands(V,who);const S=st(q);S.load=0;S.run=now()+14;(V.rqw=V.rqw||[]).push({x:q,n:j.n,t:V.t+14});hear('rqWash',q.f.p);return over(V,who,j);}
 j.n=Math.min(12,V.st.dirty);if(j.n<1)return over(V,who,j);V.st.dirty-=j.n;j.step=1;j.secs=1.6;j.pose='put';j.p=q.f.p;j.f=q.f.f;who.hold='plates';who.TH=rsH(V,'stack',who.p,j.f);who.TH.k=Math.min(1,j.n/12);return j;};
RSL.jobs.rqfill=(V,who,j)=>{const q=j.x;if(!there(V,q)){rsHands(V,who);return over(V,who,j);}
 if(who.me||!j.step){const id=fillId();if(!id||!RSL.take(rslSave(),id,KCB.SET)){V.rqno=V.t+20;if(who.me)toast('Nothing left for the buffet');return over(V,who,j);}j.id=id;if(!who.me){if(j.stn){if(j.stn.who===who)j.stn.who=null;j.stn=null;}j.step=1;j.secs=1.6;j.pose='put';j.p=q.c.p;j.f=q.c.f;who.hold='plates';who.TH=rsH(V,id,who.p,j.f);return j;}}
 rsHands(V,who);bfSet(q,8,j.id);hear('rqFill',q.f?q.f.p:q.c.p);return over(V,who,j);};
/* → 1: nobody has to stand at the sink */
const load=V=>{const X=rx(V);if(!X||!X.wash.length)return 0;const J=V.jobs.filter(j=>j.k==='rqload'),q=X.wash.find(q=>!(V.rqw||[]).some(w=>w.x.k===q.k)&&!J.some(j=>j.x.k===q.k));if(!q)return V.st.plates<V.plates0*.4&&!J.some(j=>!j.who)?0:1;const n=Math.min(12,V.st.dirty);if(n>=5||V.st.plates<V.plates0*.6||!V.G.length)rsJob(V,'rqload',{x:q,n,p:V.sink.p,f:V.sink.f,secs:.9,pose:'take'});return 1;};
/* ================= the trolley ================= */
const beside=(V,s)=>{const c=s.sv.p,l=c.length(),u=c.clone().normalize(),H={p:c,y:l-R},ok=p=>V.free(p.clone().normalize(),H)&&s.p.distanceTo(p)>.42&&!V.seats.some(q=>q!==s&&q.p.distanceTo(p)<.5);for(const a of[0,.6,-.6,1.2,-1.2,1.57,-1.57,2.3,-2.3]){const f=s.sv.f.clone().applyAxisAngle(u,a),p=c.clone().addScaledVector(f,-.74).setLength(l);if(ok(p)&&ok(p.clone().addScaledVector(f,.37).setLength(l)))return{p,f};}return null;};
const cartGo=(V,x,who,j)=>{const o=objs.items.get(x.k);if(!o)return;V.rqt={x,who,j,o,p0:o.position.clone(),q0:o.quaternion.clone(),d:cl(x.f.p.distanceTo(o.position),.55,.85),k:0};};
const cartHome=V=>{const C=V&&V.rqt;if(!C)return;V.rqt=null;C.o.position.copy(C.p0);C.o.quaternion.copy(C.q0);C.o.updateMatrixWorld(true);const S=st(C.x);S.mv=0;S.open=0;if(C.who.hold==='rqpush')C.who.hold=null;};
const _y=W3(),_z=W3(),_x=W3(),_p=W3(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion();
const cartMove=(V,dt)=>{const C=V.rqt;if(!C)return;const N=C.who;if(objs.items.get(C.x.k)!==C.o||N.J!==C.j||C.j.off){cartHome(V);return;}const w=!!(N.cmd&&N.cmd.go),S=st(C.x);if(w)N.hold='rqpush';else if(N.hold==='rqpush')N.hold=null;S.mv=w?1:0;S.open=!w&&C.j.step===1?1:0;if(!w)return;
 C.k=Math.min(1,C.k+dt/.35);_y.copy(N.p).normalize();_z.copy(N.f).negate();_z.addScaledVector(_y,-_z.dot(_y)).normalize();_x.crossVectors(_y,_z);_p.copy(N.p).addScaledVector(_z,-C.d).setLength(N.p.length());C.o.position.copy(C.p0).lerp(_p,C.k);C.o.quaternion.copy(C.q0).slerp(_q.setFromRotationMatrix(_m.makeBasis(_x,_y,_z)),C.k);C.o.updateMatrixWorld(true);};
{const c0=pCarry;pCarry=function(T,N,Y,a,P){if(N.hold!=='rqpush')return c0(T,N,Y,a,P);const j=P==='walk'?.006*_S(N.ph*2):0;for(const s of[-1,1])hnd(T,s,.15,.585+Y+j,.250,[-.1,-.1,1],PDN,.85,.35);T[33]+=.05;T[35]*=.3;};}
RSL.jobs.rqcart=(V,who,j)=>{const x=j.x,G=j.for,s=G&&G.seat,home=()=>{if(V.rqt&&V.rqt.j===j){j.step=2;j.for=null;j.secs=.3;j.pose='stand';j.p=x.f.p;j.f=x.f.f;return j;}rsHands(V,who);return over(V,who,j);};
 if(j.step===2){cartHome(V);rsHands(V,who);return over(V,who,j);}if(!G||G.gone||!s||!there(V,x)||G.rqc!==1){if(j.step)RSL.putAway(rslSave(),j.id,1);if(G)G.rqc=4;return home();}
 if(!j.step){if(!RSL.takePlate(rslSave(),j.id,V)){G.rqc=4;return home();}const b=beside(V,s);j.step=1;j.secs=1.3;j.pose='put';if(b){cartGo(V,x,who,j);j.p=b.p;j.f=b.f;}else{j.p=s.sv.p;j.f=s.sv.f;who.hold='plates';who.TH=rsH(V,j.id,who.p,j.f);}return j;}
 const h=who.TH||rsH(V,j.id,x.o.localToWorld(W3(0,.86,0)),s.f);who.TH=null;if(who.hold==='plates')who.hold=null;if(s.pl){rsFree(V,s.pl);V.st.dirty++;}s.pl=h;if(V.st.plates>0)V.st.plates--;rsMove(V,h,s.tp,s.f,.5);hear('boPlate',s.tp);
 const c=rslPrice(j.id);G.cost+=c;G.all=(G.all||G.want.slice()).concat(j.id);if(G.tb)G.bill+=c;else{V.st.takings+=c;RSL.pay(G.N,c,'order');}G.rqc=3;return home();};
/* G.rqc: 0 not asked yet · 1 he waves, it's on its way · 3 he eats it · 4 over */
RSL.eatx.push((V,G,c,k,dt,mates)=>{if(G.rqc===4||!G.rqc&&k<.99)return 0;const X=rx(V),N=G.N,s=G.seat;if(!X||!s)return 0;
 if(!G.rqc){G.rqc=4;const x=X.cart[0];if(!x||V.rqt||V.bare||N.ev||G.sw!=null||!(G.hap>.55)||rsRow(V,G.want[0]).kind==='dessert'||!V.staff.some(n=>n.role==='waiter')||V.jobs.some(j=>j.k==='rqcart'))return 0;const L=sweets(V).filter(q=>!G.want.includes(q[0]));if(!L.length)return 0;
  const mu=RXB.like(N)/* live music, -6 */,p=(N.kid?.5:.3)*Math.min(1,.4+L.length*.3)*(1+RXB.HOW.muc[G.tb?1:0]*mu);if(rnd()>p*(G.tb?1:RXB.HOW.cart)){if(G.tb)G.sw=3;return 0;}G.rqc=1;G.sw=3;G.rqt0=V.t;G.pq=0;const id=pick(L)[0];G.rqj=rsJob(V,'rqcart',{for:G,x,id,p:x.f.p,f:x.f.f,secs:.6,pose:'take',till:V.t+24});rsBub(V,G,id);return 1;}
 if(G.rqc===1){const j=G.rqj;if(j.off||V.t-G.rqt0>60){rsBub(V,G,null);if(!j.off&&!j.who)rsOver(V,j);G.rqc=4;return 0;}if(V.t>(G.pq||0)){c.pose=c.pose==='call'?'sit':'call';G.pq=V.t+pR(2,3);}return 1;}
 if(G.rqc===3){rsBub(V,G,null);G.rqet=(G.rqet||0)+dt;const q=G.rqet/13;if(s.pl)s.pl.k=q<1?Math.min(.97,Math.floor(q*9)/9):1;if(q<1){c.pose=mates&&Math.floor(G.rqet/5)%3===2?'chat':'eat';return 1;}G.rqc=4;G.hap+=.03;}return 0;});
/* ================= the real plates in the cake display and on the trolley ================= */
RXB.PLATE=.8;const shelves=(V,X)=>{const C=V.rqC||(V.rqC=new Map()),L=[],seen=new Set();if(!X.cakes.length&&!X.cart.length&&!C.size)return;for(const[id,n]of sweets(V))for(let i=0;i<n&&i<6;i++)L.push([id,i]);L.sort((a,b)=>a[1]-b[1]);
 for(const[Q,P,end]of[[X.cakes,RXB.CAKE,0],[X.cart,RXB.CART,1]])for(const x of Q){const A=P[sty(x)];if(!A)continue;seen.add(x.k);const z=end?Math.max(0,L.length-A.length):0;let c=C.get(x.k);if(!c||c.o!==x.o){if(c)c.h.forEach(h=>h&&rsFree(V,h));C.set(x.k,c={o:x.o,h:[],x,A});}const s=x.r.sz||1;
  A.forEach((p,i)=>{const id=L[z+i]&&L[z+i][0],h=c.h[i];if(h&&h.id0!==id){rsFree(V,h);c.h[i]=null;}if(id&&!c.h[i]){const g=c.h[i]=RXB.small(rsH(V,id,x.o.localToWorld(W3(p[0]*s,p[1]*s,p[2]*s)),dir(x.o,0)),RXB.PLATE);g.id0=id;}});}
 for(const[k,c]of C)if(!seen.has(k)){c.h.forEach(h=>h&&rsFree(V,h));C.delete(k);}};
/* they go along: with the trolley, and round on the turning stand */
const turn=V=>{if(!V.rqC)return;for(const c of V.rqC.values()){const mv=V.rqt&&V.rqt.x.k===c.x.k,a=st(c.x).a||0;if(!mv&&!c.mv&&!(a&&c.x.type==='rqcakes'&&c.o.position.distanceTo(camera.position)<16))continue;c.mv=mv;const f=dir(c.o,0),q=Math.cos(a),e=Math.sin(a),s=c.x.r.sz||1;c.A.forEach((p,i)=>{if(c.h[i])rsPut(c.h[i],c.o.localToWorld(_p.set((p[0]*q+p[2]*e)*s,p[1]*s,(-p[0]*e+p[2]*q)*s)).clone(),f);});}};
/* ================= the two ovens, the pass, the booths ================= */
const ACT={rqoven(N,cm,u,t,j,c){const S=RXB.st(state.items[c.key]),b=now();if(S.j!==j){S.j=j;S.t0=b;S.dish=j.d&&j.d.id;hear('rqOven',c.p);}S.run=b+(1-u)*(N.ckS||4);cm.pose=u<.16||u>.86?'ckput':u<.55?'ckpeek':'ckwait';},
 rqgrill(N,cm,u,t,j,c){const S=RXB.st(state.items[c.key]);S.run=now()+.4;cm.pose=u<.1?'ckput':'cksalt';if(t>(S.nx||0)){S.nx=t+1.3;RSL.snd('bol-fry',c.p,.15,1);}}};
{const s0=rsStn;rsStn=function(V,j,who){if(!own(V)||!j.d||j.rd||!V.cook.some(c=>c.only))return s0(V,j,who);const id=j.d.id;let b=null,bd=1e9;for(const c of V.cook){if(!c.only||c.who||c.out||!c.only.has(id))continue;const d=who&&who.p?who.p.distanceTo(c.p):0;if(d<bd){bd=d;b=c;}}return b||s0({...V,cook:V.cook.filter(c=>!c.only||c.only.has(id))},j,who);};
 const t0=rstTake;rstTake=function(V,who,j){const r=t0(V,who,j);if(r&&own(V)&&!who.me){if(r.k==='cook'&&r.stn&&r.stn.only&&!r.rd&&!r.pan){r.secs=r.row.secs*(V.quick||1)*RXB.quick/BRC.wk('cook');r.fs=r.secs;}else if(r.k==='rqfill'&&!r.step){const c=V.cook.find(c=>c.st==='counter'&&!c.who);if(c){c.who=who;r.stn=c;r.p=c.p;r.f=c.f;}}}return r;};
 const g0=rstDrop;rstDrop=function(V,j){const w=j.who;if(!w||!MINE.has(j.k))return g0(V,j);if(w.nx){const x=w.nx;w.nx=null;if(x!==j&&!x.off)rstDrop(V,x);}if(!j.off&&j.step){if(j.k==='rqload')V.st.dirty+=j.n;else if(j.k==='rqfill')bfSet(j.x,8,j.id);else if(j.k==='rqcart'&&j.step===1&&j.for&&j.for.rqc===1)RSL.putAway(rslSave(),j.id,1);}if(j.k==='rqcart')cartHome(V);w.J=null;rsHands(V,w);if(!j.off)rsOver(V,j);};
 /* along the pass, never nearer or further off */const along=(j,s,q)=>{const u=s.p.clone().normalize(),x=u.clone().cross(s.f).normalize(),d=cl(q.p.clone().sub(s.p).dot(x),-.34,.34);j.p=s.p.clone().addScaledVector(x,d).setLength(s.p.length());j.f=s.f;};
 const h0=rsHatchAt;rsHatchAt=function(V,j,q){if(own(V)&&q.h===V.hatch&&V.hatch.rq)return along(j,V.hatch,q);return h0(V,j,q);};
 const d0=rstDone;rstDone=function(V,who,j){const c=j&&j.k==='cook'&&!j.step,r=d0(V,who,j);if(r&&c&&own(V)&&r.step===1&&!r.pass&&V.hatch.rq)along(r,V.hatch.back||V.hatch,r.q||V.slots[0]);return r;};
 const k0=rstHold;rstHold=function(V,N){k0(V,N);const L=N.carry;if(!L||L.length<5||!N.tray)return;const h=V.hand?V.hand(N):rsHand(N);L.forEach((d,i)=>{if(d.h)rsPut(d.h,rsAt(h[0],h[1],(i%3-1)*.15,i>2?-.10:.10,.025),h[1]);});};
 const isB=s=>{const r=state.items[String(s.key).replace(/\|\d+$/,'')];return!!r&&r.type==='rqbooth';},b0=rsTable;rsTable=function(V,N,n){const X=own(V)&&n>1&&rx(V);if(X&&X.booth.length){const B={};let m=0;for(const k in V.T){const T=V.T[k];if(T.s[0]&&isB(T.s[0])&&T.s.filter(q=>!q.who&&!q.dirt).length>=n){B[k]=T;m++;}}if(m){const T0=V.T;let r=null;V.T=B;try{r=b0(V,N,n);}finally{V.T=T0;}if(r)return r;}}return b0(V,N,n);};
 const p0=rslPlace;rslPlace=V=>{p0(V);for(const s of V.seats)if(isB(s)){s.soft=1;if(s.nr)s.nr.sofa=1;}};}
/* families: as many as would have come anyway, but together */
{const k0=RSL.busK;RSL.busK=()=>{const X=rx(RSL.V);return k0()*(X?1-RXB.HOW.fewer*Math.min(17,X.n):1);};const b0=RSL.bus;RSL.bus=()=>{const E=b0();if(E)return E;const V=RSL.V,X=rx(V);if(!X||!(X.booth.length||X.kids.length)||V.bare||RSL.halves()||!RSL.room)return null;const n=Math.min(RSL.room(),Math.max(1,Math.round(RSL.wish()*(.7+.6*rnd()))));if(n<3||n>4||rnd()<.35)return null;return{n,grp:1,o:i=>({fam:1,i,home:1})};};
 const g0=RSL.dressGuest;RSL.dressGuest=(N,o={})=>{const r=g0(N,o);if(o.fam&&!N.reg){if(o.i<2)dyGrown(N);else{dyKid(N);N.sp=1.7;}}return r;};}
/* ================= every frame ================= */
/* what bakes in the pizza oven lies in it as it is (its drawing has only a pizza) */
const inOven=V=>{for(const c of V.cook||[]){const r=c.only&&state.items[c.key];if(!r||r.type!=='rqoven')continue;const S=RXB.st(r),id=S.run>now()&&!(S.pk>now())&&S.dish&&S.dish!=='f_pizza'?S.dish+'~'/* without cutlery */:null;const o=objs.items.get(c.key)||c.o;if(c.inO&&(c.inO.id0!==id||c.inW!==o||!c.inP.equals(o.position))/* another dish, or the oven got another look or place */){rsFree(V,c.inO);c.inO=null;}
 if(id&&!c.inO){const z=o.getObjectByName('pz');if(z){c.inW=o;c.inP=o.position.clone();c.inO=RXB.small(rsH(V,id,z.getWorldPosition(W3()),dir(o,0)),.9);}}}};
let T1=0;const tick=(V,dt)=>{inOven(V);const X=rx(V);if((T1-=dt)<=0){T1=.5;RXB.hats(V);RXB.plates(V);if(X){for(const q of X.pass){let n=0;for(const j of V.jobs)if(j.k==='cook')n++;st(q).n=Math.min(6,n);}
  for(const q of X.buffet){st(q).k=cl(bfN(q)/8);if(bfN(q)<=2&&V.open()&&V.t>(V.rqno||0)&&!V.jobs.some(j=>j.k==='rqfill'&&j.x.k===q.k)){if(fillId()){const c=V.cook.find(c=>c.st==='counter')||V.hatch.back||V.hatch;rsJob(V,'rqfill',{x:q,p:c.p,f:c.f,secs:2.4,pose:'ckchop'});}else V.rqno=V.t+12;}}shelves(V,X);}}
 if(!X)return;if(V.rqw&&V.rqw.length)for(const w of V.rqw.slice())if(V.t>=w.t||!there(V,w.x)){V.rqw.splice(V.rqw.indexOf(w),1);V.st.plates+=w.n;hear('rqWashEnd',w.x.f.p);}
 if(V.rqz)V.rqz=V.rqz.filter(([h,t])=>V.t<t||(rsFree(V,h),false));for(const j of V.jobs)if(j.k==='rqload'&&j.step&&j.who&&j.who.p&&j.who.p.distanceTo(j.p)<.5)st(j.x).load=now()+.35;};
{let er=0;const t0=rstTick;rstTick=function(V,dt,t){t0(V,dt,t);if(own(V))try{tick(V,dt);}catch(e){if(!er++)console.error('restaurant things',e);}};
 const l0=rstLate;rstLate=function(V){l0(V);if(own(V)&&rx(V)){cartMove(V,RSL.dt||.016);turn(V);}};
 const d0=rstDay;rstDay=function(V){cartHome(V);if(V.rqw)for(const w of V.rqw)V.st.plates+=w.n;return d0(V);};
 const s0=rslStop;rslStop=function(){cartHome(RSL.V);return s0.apply(this,arguments);};
 const f0=RSL.fit;RSL.fit=V=>{f0(V);const r0=V.roles,o0=V.on;V.roles=r=>{const K=(r0&&r0(r))||RST_ROLE[r];return K&&rx(V)?roles(V,r,K):K;};V.load=()=>load(V);for(const c of V.cook||[])if(c.only&&state.items[c.key])c.act=ACT[state.items[c.key].type];if(V.hatch&&V.hatch.rq){V.trayN=6;V.trayD=5;}
  V.on=(k,d)=>{if(k==='cook'&&d.stn&&d.stn.only&&!d.rd&&(V.fr||[]).some(q=>state.items[q]&&state.items[q].type==='fridge')){const b=RSL_BATCH;RSL_BATCH=RXB.SET;try{o0(k,d);}finally{RSL_BATCH=b;}return;}
   if(k==='bye'){d.N.rqbye=1;d.N.rqhap=d.hap;}
   /* the waiter takes the salad plate along */else if(k==='serve'){const s=d.G&&d.G.seat;if(s&&s.sl){const h=s.sl,w=d.who&&d.who.p;s.sl=null;V.st.dirty++;if(V.st.plates>0)V.st.plates--;if(w){rsMove(V,h,w.clone().addScaledVector(w.clone().normalize(),.85),s.f,.35);(V.rqz=V.rqz||[]).push([h,V.t+.4]);}else rsFree(V,h);}}
   else if(k==='ready'&&V.hatch.rq){const r=state.items[V.hatch.key];if(r)RXB.st(r).ring=now();}return o0(k,d);};};}
/* ================= the owner by hand ================= */
const mark=(k,svg,nm,say,T0,up)=>{RSL.todos[k]=(j,L,head)=>{if(j.step||!there(RSL.V,j.x))return;const p=k==='rqhello'?j.p:k==='rqfill'?j.x.c.p:j.x.f.p,o=j.x.o.getWorldPosition(W3());L.push({k,p,m:head(o,up),job:j,svg,nm,say,do:()=>{if(!RSL.takeJob(j))return;RSL.actStart(j,T0,p,o);RSL.act.k=k;}});};RSL.IC[k]=svg;};
mark('rqload',RSL.IC.wash,'Dirty plates','Load the dishwasher',1.3,1.2);mark('rqfill',RSL.IC.cook,'Salad buffet','Fill it up',1.6,1.3);mark('rqhello',RSL.IC.greet,'A guest','Say hello',.8,1.5);
}
