/* ---------- the skill Restaurant: what the guests do with its things (13zx-biz-rest-4) ----------
   RXB.look(V) → V.ck.rx: what of it stands in the room (rslMake calls it with every survey, so after something was moved it's new): {n how many, host [], coat [], bench [], coffee [], cakes [], buffet [], soda [], kids [], stage [], cart [], tip [], wash [], booth [], oven [], grill [], pass []}, nearest to the door first. Each: {k key, type, r record, o object, l storey, xz} and its places:
     f {p,f,xz,l} where you stand at it · host also b (behind it) · coffee, buffet: L of such places, buffet also c (the cook's side) · bench: L of {k, s the seat, st where you stand before it} · kids: L of {k, w 'ride'|'floor'|'stand', p, f, fl the bit of floor before it}.
   One place, one guest: RXB.grab(N,key), RXB.held(key), RXB.drop(N) (N.rxk).
   drive() stands round the engine's rstVisit (13n5c) and puts something between its commands:
     arrive  his hat on a peg (N.rqhat), greeted at the host's stand (job 'rqhello', N.rqh: waits longer, and with table service goes straight to a free table)
     bench   whoever has to wait, for the line or for a table, sits: his patience runs at half the speed (from a bench he goes straight to his table)
     before  on the way to his chair: a small salad from the buffet (N.rqb; eaten while he waits, s.sl, and that wait counts half; no dessert later), a glass from the fountain (N.rqs; he orders no drink)
     sitX    his meal: the engine's own one, cut in pieces so children can get up and play till their food is there
     leave   coffee, a cake out of the stock, a coin in the jar, his hat
   Prices RXB.PR, how often RXB.HOW (balance: SKEARN in tools/restaurant/lot/skill.js); everything goes through RSL.pay. What he carries himself: N.rqP (plate, left hand), N.rqG (glass, right hand), holds 'rqdish' 'rqglass' 'rqboth'. Poses of his: rq*.
   The staff's side and the machines: -5. */
RXB.PR={coffee:6,soda:4,salad:.15/* of a plate's price */};/* how many of them do it; fewer: guests at a time with every thing (they stay longer) */RXB.HOW={coffee:.25,cakes:.03,tip:.3,cart:.15,fewer:.006,/* so much more often with live music they like (-6): on the way out; from the trolley at the till, at the table */mu:.5,muc:[3,.6]};RXB.TAPCUP=['chest','fridge'];/* fountains that show the glass under the tap themselves */
{
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),rnd=Math.random,V3_=THREE.Vector3,_a=new V3_(),_b=new V3_(),_u=new V3_(),_s=new V3_();
cues({/*cues*/
rqBell:'kn-impact-bell-heavy-000 .2 r2.7 ~.01 + kn-impact-bell-heavy-000 .2 r2.7 ~.01 @.2',    /* the bell on the host's stand: somebody is waiting */
rqHat:'foley-fabric-touch .5',                                                                  /* a hat on its peg */
rqCoffee:'lum-hiss .2 r1.3 d1.3 + ck-pour .16 r1.2 @.8 d1.3',                                   /* steam, then the coffee runs */
rqSip:'bol-sip .3',
rqSoda:'mechanical-latch-light .35 + ck-pour .24 r1.25 @.1 d1.4 + lum-hiss .1 r1.8 @.1 d.8',     /* the lever, the glass fills, it fizzes */
rqScoop:'kn-impact-plate-light-002 .16 r1.4 ~.08',                                              /* the spoon at the bowl */
rqPlay:'bol-laugh2|bol-laugh3 .16 r1.45 ~.08',                                                  /* a child plays */
/*end*/});
/* ================= what stands there ================= */
const TY={rqhost:'host',rqcoat:'coat',rqcart:'cart',rqwash:'wash',rqbuffet:'buffet',rqsoda:'soda',rqcoffee:'coffee',rqcakes:'cakes',rqtip:'tip',rqbench:'bench',rqkids:'kids',rqstage:'stage',rqbooth:'booth',rqoven:'oven',rqgrill:'grill',rqpass:'pass'};
RXB.look=V=>{const X={n:0};for(const k in TY)X[TY[k]]=[];if(V.miss.length||!V.gr)return X;
 const G=V.gr,F=V.F,{near,flat,xzl,cell,wallHit}=RSL.geo,tk=[],P=rmPriv(V.lot),rs=!!state.lots[V.lot].rs;for(const s of[...V.queue,V.till,V.hatch,V.hatch&&V.hatch.back,...V.cook,V.sink,...V.rest,V.owner])if(s&&s.xz)tk.push(s.xz);
 const inR=(x,z,l)=>{const t=rmTri(x/T+F.w/2,z/T+F.h/2);return l?rs&&!!G.lv[l]&&!(P[l]&&P[l].has(t)):!!V.room&&V.room.has(t);};
 /* a place to stand at the thing's own (x,z), looking at its (tx,tz); keep: nobody else's from now on */
 const at=(q,x,z,tx,tz,r=.5,gap=.42,keep=1)=>{const U=G.lv[q.l];if(!U)return null;const p=q.o.localToWorld(new V3_(x,0,z)),c=q.o.localToWorld(new V3_(tx,0,tz)),[X0,Z0]=xzl(F,p,q.l),e=near(U,X0,Z0,r,(u,v)=>!!U.rc&&!U.rc[cell(U,u,v)]||tk.some(t=>(t[2]||0)===q.l&&Math.hypot(t[0]-u,t[1]-v)<gap));
  if(!e||wallHit(V.lot,q.xz,[e[0],e[1],q.l]))return null;const w=flat(G,e[0],e[1],q.l),u=w.clone().normalize(),f=c.sub(w);f.addScaledVector(u,-f.dot(u));if(f.lengthSq()<1e-6)return null;if(keep)tk.push([e[0],e[1],q.l]);return{p:w,f:f.normalize(),at:V.lot,xz:[e[0],e[1],q.l],l:q.l};};
 const dir=(q,t)=>new V3_(Math.sin(t),0,Math.cos(t)).transformDirection(q.o.matrixWorld),level=(p,f)=>{const u=_u.copy(p).normalize();return f.addScaledVector(u,-f.dot(u)).normalize();};
 const front=(q,b)=>at(q,0,b.z1+.38,0,0)||at(q,b.x1+.36,0,0,0)||at(q,b.x0-.36,0,0,0),row=(q,b,L)=>L.map(x=>at(q,x,b.z1+.38,x,0)).filter(Boolean);
 const DO={host:(q,b)=>{q.f=at(q,0,b.z1+.44,0,0);q.b=q.f&&at(q,0,b.z0-.38,0,0);return q.b;},
  coat:(q,b)=>q.f=front(q,b)||at(q,0,b.z0-.36,0,0),cart:(q,b)=>q.f=at(q,0,b.z1+.36,0,0),wash:(q,b)=>q.f=front(q,b),cakes:(q,b)=>q.f=front(q,b),soda:(q,b)=>q.f=front(q,b),stage:(q,b)=>q.f=front(q,b)||at(q,0,b.z0-.4,0,0),
  buffet:(q,b)=>{q.L=row(q,b,[-.40,.40]);q.c=at(q,0,b.z0-.38,0,0)||q.L[0];return q.L.length;},coffee:(q,b)=>{q.L=row(q,b,[-.34,.34]);return q.L.length;},
  tip:(q,b)=>{const k=q.k.replace(/\|t$/,''),r=k!==q.k&&state.items[k],o=r&&objs.items.get(k);if(!o){q.f=front(q,b);return q.f;}const g=footBox(r),v=o.worldToLocal(q.o.getWorldPosition(new V3_())),t={...q,o,r};q.f=at(t,v.x,g.z1+.38,v.x,v.z,.7)||at(t,v.x,g.z0-.38,v.x,v.z,.7);return q.f;},
  bench:q=>{const E=stySeat(q.r),s=q.r.sz||1;q.L=[];if(E)E.at.forEach(([x,z,t=0],i)=>{const k=q.k+'|'+i;if(V.seats.some(s=>s.key===k))return;/* it stands at a table: a chair like the others */const p=q.o.localToWorld(new V3_(x*s,E.h*s-(E.soft?.05:0),z*s)),st=at(q,x*s,z*s+.62*s,x*s,z*s,.45,.30,0);if(!st)return;const f=level(p,dir(q,t));st.f=f.clone();q.L.push({k,q,s:{p,f,at:V.lot,l:q.l},st});});return q.L.length;},
  kids:(q,b)=>{q.f=front(q,b)||at(q,0,b.z0-.36,0,0);const s=q.r.sz||1;q.L=(RXB.KIDS[styOf(q.r).id]||[]).map(([x,z,t,w,h=.03],i)=>{const p=q.o.localToWorld(new V3_(x*s,h*s,z*s)),f=level(p,dir(q,t));return{k:q.k+'|'+i,q,w,p,f,fl:q.o.localToWorld(new V3_(x*s+Math.sin(t)*.24,.03,z*s+Math.cos(t)*.24))};});return q.f;}};
 const L=[];for(const[k,r]of Object.entries(state.items)){const n=TY[r.type];if(!n||r.lot!==V.lot||r.bp)continue;const o=objs.items.get(k),l=r.l||0;if(!o)continue;o.updateWorldMatrix(true,true);const[x,z]=xzl(F,o.getWorldPosition(new V3_()),l);if(inR(x,z,l))L.push({n,q:{k,type:r.type,r,o,l,xz:[x,z,l]}});}
 const O=Object.values(TY),d0=V.door&&V.door.xz||[0,0];L.sort((a,b)=>O.indexOf(a.n)-O.indexOf(b.n)||Math.hypot(a.q.xz[0]-d0[0],a.q.xz[1]-d0[1])+a.q.l*9-Math.hypot(b.q.xz[0]-d0[0],b.q.xz[1]-d0[1])-b.q.l*9);
 for(const{n,q}of L){let ok=1;try{if(DO[n])ok=DO[n](q,footBox(q.r));}catch(e){ok=0;console.error(q.type,e);}if(ok){X[n].push(q);X.n++;}}return X;};
{const m0=rslMake;rslMake=function*(id,sv){const V=yield*m0(id,sv);if(V&&!sv&&V.ck){let X=null;try{X=RXB.look(V);}catch(e){console.error('restaurant things',e);}V.ck.rx=X||{n:0};}return V;};}
RXB.X=V=>V&&V.ck&&V.ck.rx&&V.ck.rx.n?V.ck.rx:null;
const rx=RXB.X,there=RXB.there=(V,q)=>!!q&&!!state.items[q.k]&&!!rx(V)&&rx(V)[TY[q.type]].some(x=>x.k===q.k);
/* ================= one place, one guest ================= */
const OCC=new Map(),held=RXB.held=k=>{const N=OCC.get(k);return N&&N.on&&!N.gone&&N.rxk===k?N:null;},drop=RXB.drop=N=>{if(N.rxk){if(OCC.get(N.rxk)===N)OCC.delete(N.rxk);N.rxk=null;}},
 grab=RXB.grab=(N,k)=>{const w=held(k);if(w&&w!==N)return false;drop(N);OCC.set(k,N);N.rxk=k;return true;};
/* the nearest one that's free: Q things, each with its places L or just f → {q,s,k} */
const free=(N,Q,ok)=>{let b=null,bd=1e9;for(const q of Q){if(ok&&!ok(q))continue;(q.L&&!q.w?q.L:[q.f]).forEach((s,i)=>{const k=q.k+'@'+i;if(!s||held(k))return;const d=N.p.distanceTo(s.p);if(d<bd){bd=d;b={q,s,k};}});}return b;};
const bad=(V,N)=>!!V.dead||V!==RSL.V||!!(N.rg&&N.rg.gone),at=(n,p,far=14,o)=>EAR.cue(n,p,far,o);
/* ================= poses ================= */
/* the hat off, up to the peg; rqunhat: the other way round */
const hatArm=(T,N,Y,k,g)=>{/* k 0 at his head .. 1 at the peg, g how much the arm is up at all */hnd(T,1,pM(.17,pM(.135,.055,k),g),pM(.47,pM(1.17,1.10,k),g)+Y,pM(.04,pM(.02,.40,k),g),pV([.08,-1,.16],pV([-.5,.8,.1],[-.1,.35,1],k),g),pV([-1,0,-.1],pV([-1,-.2,.1],[-.2,-1,.2],k),g),.75,.45);body(T,.022*k*g,.03+.09*k*g,-.05*g,-.16*k*g,-.02,0,0,-.02*k*g);T[3]=T[7]=.28*k*g;T[1]=T[5]=.012*k*g;headT(T,.10*k*g,-.18*k*g,-.05*g);mth(T,PPM.smile);brow(T,.3*g,0);};
POSE.rqhat=(T,a,u,N,Y)=>hatArm(T,N,Y,pS(.36,.80,u),pS(0,.26,u)*(1-pS(1.05,1.35,u)));
POSE.rqunhat=(T,a,u,N,Y)=>hatArm(T,N,Y,1-pS(.46,.90,u),pS(0,.34,u)*(1-pS(1.05,1.35,u)));
/* standing with a small cup: blows on it, sips, enjoys it */
POSE.rqsip=(T,a,u,N,Y)=>{const c=(u*.42)%1,k=pS(.14,.32,c)*(1-pS(.62,.80,c)),ti=pS(.34,.44,c)*(1-pS(.54,.62,c)),bl=pBump(.02,.16,c),ah=pS(.66,.74,c)*(1-pS(.90,.98,c));hnd(T,1,pM(.125,.075,k),pM(.68,.905+.02*ti,k)+Y,pM(.215,.170,k),pV([-.45,.05,1],[-.75,.30+.2*ti,.30],k),pV([-1,.1,-.1],[-.45,.05,-.85],k),.80,.35+.25*k);T[53]=PPT.cup;hnd(T,-1,.045,.605+Y,.190,[-.9,.1,.4],PPU,.25,.25);body(T,-.012+.01*ah,.02-.05*ti,.02*_S(a*.7),.05*_S(a*.5),.02);headT(T,.05*_S(a*.6),.10*bl-.20*ti,.05*ah);mth(T,bl>.2||ti>.3?PPM.o:PPM.smile,bl>.2?.35:.6);T[46]=.85*Math.max(ti,ah);brow(T,.4*ah+.2*bl,0);};
/* a plate on the left hand, the spoon goes to the bowl and back, bowl after bowl */
POSE.rqscoop=(T,a,u,N,Y)=>{const c=(u*.95)%1,g=pS(0,.34,c)*(1-pS(.50,.86,c)),up=pBump(.40,.86,c),sd=[-.03,.10,.17][Math.floor(u*.95)%3];tip(T,1,[pM(-.02,sd,g),pM(.70,.66,g)+Y*.6+.09*up,pM(.28,.52,g)],pV([-.55,-.35,.35],[-.15,-.60,.75],g),[-.3,-.8,-.45],.20,.95,.35);T[53]=PPT.spoon;hnd(T,-1,.100,.605+Y,.235,[-.45,.0,1],PPU,.10,.25);body(T,-.015-.02*g,.06+.17*g,0,-.08*g,.05,0,0,-.04*g);headT(T,.12*(g-.5)*(sd>.05?1:-.4),.16,.03);T[45]=-.4;mth(T,g>.6?PPM.o:PPM.smile,.5);brow(T,.3*g,0);};
/* pulls the lever down with one hand, the other holds the glass under it */
POSE.rqpull=(T,a,u,N,Y)=>{const k=pS(.10,.42,u)*(1-pS(1.62,1.92,u)),r=pS(0,.12,u);hnd(T,1,.135,pM(.60,.985-.12*k,r)+Y*.7,pM(.16,.365-.03*k,r),[-.15,.25-.7*k,1],PDN,.85,.5);hnd(T,-1,.020,.655+Y*.5,.330*r+.05,[-.75,.05,.75],[-.6,.1,-.6],.68,.25);body(T,-.012-.025*k,.07+.05*k,.05*k,-.10*k,.03);headT(T,-.06,.13,.08*k);T[45]=-.45;mth(T,k>.5?PPM.o:PPM.smile,.55);brow(T,.45*k,0);};
/* a coin into the jar */
POSE.rqcoin=(T,a,u,N,Y)=>{const g=pS(0,.28,u),k=pS(.30,.52,u)*(1-pS(.80,1.10,u));hnd(T,1,pM(.150,.045,k),pM(.52+.10*g,.86,k)+Y*(1-.4*k),pM(.10+.05*g,.40,k),pV([-.3,-.5,.6],[-.1,-.55,1],k),pV(PIN,PDN,k),.62-.45*pS(.50,.56,u)*k,.35);if(u<.56)T[53]=PPT.coin;body(T,-.01,.03+.09*k,.02,-.14*k,.03);headT(T,-.05*k,.16*k,.06);T[45]=-.35*k;mth(T,u>.6?PPM.grin:PPM.smile);T[47]=.5*k;};
/* on the floor among the bricks: one goes on the tower, a look, the next one */
POSE.rqfloor=(T,a,u,N)=>{const c=(a*.52)%1,n=Math.floor(a*.52)%4,g=pS(.05,.30,c)*(1-pS(.62,.92,c)),h=.03+.052*n;hnd(T,1,pM(.175,.030,g),pM(.105,.150+h,g)+.07*pBump(.10,.60,c),pM(.255,.330,g),[-.25,-.55,1],PDN,.60-.35*pS(.48,.60,c)*(1-pS(.85,1,c)),.4);hnd(T,-1,.075,.100+h*.7,.290,[-.5,-.35,.8],[.9,-.2,.1],.35,.35);T[2]=.300;T[6]=.310;T[0]-=.05;T[4]+=.05;T[33]=.16;T[38]=.12;headT(T,.10*(1-g),.22-.25*h,.05*_S(a*.8));T[45]=-.4;const y=n===3&&c>.62;mth(T,y?PPM.laugh:PPM.o,y?.9:.45);T[47]=y?.8:.2;brow(T,.35,0);};
/* at the ship's wheel */
POSE.rqhelm=(T,a,u,N,Y)=>{const w=_S(a*1.6)*.9;for(const s of[-1,1])hnd(T,s,.13*_K(w),.72+Y+s*.13*_S(w),.300,[-.25,.2,1],PDN,.9,.5);body(T,-.012,.05,.10*w,-.12*w,.02,.05*w,.03*w);headT(T,.22*w,-.06,.06*w);mth(T,Math.abs(w)>.75?PPM.laugh:PPM.grin,.8);T[47]=.6;brow(T,.5,-.1);};
PSEAT.add('rqfloor');
/* what he carries himself */
{const c0=pCarry;pCarry=function(T,N,Y,a,P){const h=N.hold;if(h!=='rqdish'&&h!=='rqglass'&&h!=='rqboth')return c0(T,N,Y,a,P);const j=P==='walk'?.006*_S(N.ph*2):0;if(P==='rqscoop'||P==='rqpull'){if(P==='rqpull'&&h!=='rqglass')hnd(T,-1,.105,.605+Y,.235,[-.45,.0,1],PPU,.10,.25);return;}
 if(h!=='rqglass')hnd(T,-1,.105,.605+Y+j,.235,[-.45,.0,1],PPU,.10,.25);if(h!=='rqdish')hnd(T,1,.120,.660+Y+j,.235,[-.40,.05,1],[-1,.1,-.1],.72,.25);T[35]*=.3;T[33]-=.03;};}
/* ================= plate and glass in a guest's hands ================= */
const hold=N=>{N.hold=N.rqP?N.rqG?'rqboth':'rqdish':N.rqG?'rqglass':null;},put1=(V,N)=>{for(const k of['rqP','rqG'])if(N[k]){if(V.hs.has(N[k]))rsFree(V,N[k]);N[k]=null;}hold(N);};
/* a plate drawn smaller */RXB.small=(h,k)=>{if(!h.m)return h;const a0=h.at;h.at=function(p,f,u){a0.call(h,p,f,u);h.m.scale(_s.setScalar(k));return h;};h.at(h.p0,h.f0);return h;};
/* on which side of the plate his glass stands (13n5fe0) */const side=RXB.side=s=>s.sd||(s.sd=rsAt(s.tp,s.f,.2,0).distanceToSquared(s.sv.p)<rsAt(s.tp,s.f,-.2,0).distanceToSquared(s.sv.p)?1:-1);
function hands(V){for(const N of RSL.C.L){if(!N.rqP&&!N.rqG)continue;for(const[k,h]of[['rqP','l'],['rqG','r']]){const q=N[k];if(!q)continue;if(!V.hs.has(q)){N[k]=null;hold(N);continue;}if(q.mv)continue;_u.copy(N.p).normalize();if(N.d<30&&N.C0){const v=k==='rqG'&&N.pose==='rqpull'?pplHand(N,'l',_a):pplHand(N,h,_a);if(v)rsPut(q,_b.copy(v).addScaledVector(_u,k==='rqP'?.012:-.055),N.f);}else rsPut(q,_b.copy(N.p).addScaledVector(_u,.66*N.sc).addScaledVector(N.f,.30*N.sc),N.f);}}}
/* down on the table: the salad where his plate will be, the glass beside it */
function lay(V,N,s){const P=N.rqP,g=N.rqG;N.rqP=N.rqG=null;hold(N);if(P){if(s.sl)rsFree(V,s.sl);s.sl=P;rsMove(V,P,s.tp.clone(),s.f,.4);}if(g){if(s.dr)rsFree(V,g);else{s.dr=g;rsMove(V,g,rsAt(s.tp,s.f,side(s)*.25,-.01),s.f,.4);}}}
/* ================= hats on pegs ================= */
const HATS={1:[.24,(K,c)=>{K.add(new THREE.LatheGeometry([[.196,.055],[.19,.12],[.14,.185],[.01,.205]].map(p=>new THREE.Vector2(...p)),18),c);K.b(.22,.018,.15,c,0,.058,.19,.12,0,0,.008);}],
 2:[.22,(K,c)=>{const S=0xf4ecd6;K.add(new THREE.LatheGeometry([[.185,-.012],[.31,-.012],[.32,0],[.30,.012],[.185,.008]].map(p=>new THREE.Vector2(...p)),22),S);K.add(new THREE.LatheGeometry([[.186,0],[.180,.10],[.150,.135],[.08,.125],[.01,.115]].map(p=>new THREE.Vector2(...p)),20),S);K.add(new THREE.LatheGeometry([[.189,.006],[.187,.045]].map(p=>new THREE.Vector2(...p)),20),0x1a1614);}],
 3:[.24,(K,c)=>K.add(new THREE.LatheGeometry([[.18,-.004],[.25,.012],[.26,.02],[.245,0],[.185,0],[.18,.09],[.12,.155],[.01,.17]].map(p=>new THREE.Vector2(...p)),22),c)],
 5:[.23,(K,c)=>K.add(new THREE.LatheGeometry([[.19,-.004],[.36,-.05],[.37,-.04],[.19,.012],[.18,.10],[.12,.145],[.01,.155]].map(p=>new THREE.Vector2(...p)),22),c)],
 6:[.26,(K,c)=>{K.add(new THREE.LatheGeometry([[.196,.04],[.20,.075],[.19,.12],[.13,.19],[.01,.215]].map(p=>new THREE.Vector2(...p)),18),c);K.s(.038,0xfffdf6,0,.235,0,1,1,1,10);}],
 7:[.21,(K,c,b)=>{K.add(new THREE.LatheGeometry([[.186,-.006],[.250,-.018],[.258,-.006],[.236,.006],[.186,.006],[.176,.09],[.150,.140],[.085,.128],[.01,.105]].map(p=>new THREE.Vector2(...p)),20),c);K.add(new THREE.LatheGeometry([[.190,.010],[.186,.046]].map(p=>new THREE.Vector2(...p)),20),b);}],
 9:[.22,(K,c)=>{K.add(new THREE.LatheGeometry([[.190,0],[.205,.055],[.215,.085],[.150,.125],[.01,.135]].map(p=>new THREE.Vector2(...p)),18),c);K.b(.21,.016,.12,0x1a1614,0,.012,.215,.18,0,0,.007);}]};
const PEG=new Map();/* coat stand → who hung his hat on which peg */
RXB.hats=k=>(PEG.get(k)||[]).filter(Boolean).length;const pegs=k=>{let L=PEG.get(k);if(!L)PEG.set(k,L=[]);return L;},pegFree=(q)=>{const P=RXB.PEG[styOf(q.r).id]||[],L=pegs(q.k),n=[];for(let i=0;i<P.length;i++)if(!L[i])n.push(i);return n.length?pick(n):-1;};
const hatMesh=N=>{const H=HATS[N.hat],c=N.hat===2?0:N.cols[4],b=N.hat===7?N.cols[7]??0x1a1614:0,g=new THREE.Group();supMesh(g,`rqhat${N.hat}_${c}_${b}`,K=>H[1](K,c,b),{ink:.007});g.traverse(o=>{o.raycast=()=>{};});g.name='hat';g.userData.co=`hat.${N.hat}.${c}.${b}`;g.scale.setScalar(N.sc);RSL.root&&RSL.root.add(g);return g;};
RSL.MK.hat=(h,c,b)=>HATS[h]?hatMesh({hat:+h,sc:1,cols:[0,0,0,0,+c||0,0,0,+b||0]}):null;
/* on peg i of the stand: it hangs from its crown, tipped outwards */
const _hx=new V3_(),_hy=new V3_(),_hz=new V3_(),_hm=new THREE.Matrix4(),onPeg=(q,i,sc,h,p=new V3_(),r=new THREE.Quaternion())=>{const s=q.r.sz||1,P=(RXB.PEG[styOf(q.r).id]||[])[i]||[0,1.5,0],o=q.o;o.updateWorldMatrix(true,false);_hy.set(P[0],0,P[2]);const l=_hy.length();if(l<1e-3)_hy.set(0,0,1);else _hy.divideScalar(l);_hz.set(0,-1,0).addScaledVector(_hy,.55).normalize();_hy.addScaledVector(_b.set(0,1,0),.75).normalize();_hx.crossVectors(_hy,_hz).normalize();_hz.crossVectors(_hx,_hy);for(const v of[_hx,_hy,_hz])v.transformDirection(o.matrixWorld);o.localToWorld(p.set(P[0]*s,P[1]*s,P[2]*s)).addScaledVector(_hy,-h*.62*sc);r.setFromRotationMatrix(_hm.makeBasis(_hx,_hy,_hz));return[p,r];};
const onHead=(N,p=new V3_(),r=new THREE.Quaternion())=>{const u=_u.copy(N.p).normalize();if(N.d<40&&N.C0)pplHead(N,p);else p.copy(N.p).addScaledVector(u,1.18*N.sc);p.addScaledVector(u,.07*N.sc);_hx.crossVectors(u,N.f).normalize();r.setFromRotationMatrix(_hm.makeBasis(_hx,u,_hz.copy(N.f)));return[p,r];};
const lose=N=>{const h=N.rqhat;if(!h)return;if(h.m)h.m.removeFromParent();const L=PEG.get(h.k);if(L&&L[h.i]===N)L[h.i]=null;N.rqhat=null;};
function fly(h,A,B,x){const k=x*x*(3-2*x);h.position.copy(A[0]).lerp(B[0],k).addScaledVector(_u.copy(A[0]).normalize(),.10*Math.sin(x*PI));h.quaternion.copy(A[1]).slerp(B[1],k);}
function*hatOff(V,N){if(!rx(V)||N.rqhat||!HATS[N.hat])return;const q=rx(V).coat.find(q=>!held(q.k)&&pegFree(q)>=0);if(!q||!grab(N,q.k))return;const i=pegFree(q);yield{go:q.f};if(bad(V,N)||!there(V,q)){drop(N);return;}
 pegs(q.k)[i]=N;const H=N.rqhat={k:q.k,i,id:N.hat,m:null};let u=0,A=null;yield{wait:1.35,pose:'rqhat',f:q.f.f,each:dt=>{u+=dt;if(u>.34&&!H.m){A=onHead(N);H.m=hatMesh(N);N.hat=0;}if(H.m)fly(H.m,A,onPeg(q,i,N.sc,HATS[H.id][0]),cl((u-.36)/.50));if(u>.84&&!H.ok){H.ok=1;at('rqHat',q.f.p);}}};
 if(!H.m){N.rqhat=null;pegs(q.k)[i]=null;}else fly(H.m,A||onHead(N),onPeg(q,i,N.sc,HATS[H.id][0]),1);drop(N);}
function*hatOn(V,N){const H=N.rqhat;if(!H)return;const q=rx(V)&&rx(V).coat.find(q=>q.k===H.k);if(q&&!V.dead){for(const e=V.t+3;held(q.k)&&V.t<e&&!V.dead;)yield{wait:.3,pose:'stand'};grab(N,q.k);yield{go:q.f};}
 if(q&&!V.dead&&there(V,q)&&N.rqhat){let u=0,B=null;yield{wait:1.30,pose:'rqunhat',f:q.f.f,each:dt=>{u+=dt;if(u>.44&&H.m){B=B||onPeg(q,H.i,N.sc,HATS[H.id][0]);const x=cl((u-.46)/.46);fly(H.m,B,onHead(N),x);if(x>=1){N.hat=H.id;at('rqHat',q.f.p);lose(N);}}}};}
 drop(N);if(N.rqhat){N.hat=H.id;lose(N);}}
/* whoever went off without it (everything was taken down round him): it doesn't hang there for ever */
RXB.hats=V=>{for(const[k,L]of PEG){const q=rx(V)&&rx(V).coat.find(q=>q.k===k);L.forEach((N,i)=>{if(!N)return;if(N.gone||!N.on||!N.rqhat)lose(N),L[i]=null;else if(!q){/* the stand is gone: back on his head */N.hat=N.rqhat.id;lose(N);}else if(N.rqhat.ok&&N.rqhat.m)fly(N.rqhat.m,[N.rqhat.m.position,N.rqhat.m.quaternion],onPeg(q,i,N.sc,HATS[N.rqhat.id][0]),1);});}};
/* ================= he comes ================= */
function*arrive(V,N){if(N.rqa||!rx(V)||V.open&&!V.open())return;N.rqa=1;const X=rx(V),M=rsParty(V,N);N.rqs=X.soda.length&&rnd()<(N.kid?.6:.4)?1:0;N.rqb=X.buffet.length&&!N.kid&&rnd()<.35?1:0;if(N.rg&&!N.rg.gone||M&&(M.find(m=>!m.kid)||M[0])!==N)return;/* his friends hang theirs up on the way to the table */yield*hatOff(V,N);if(!V.dead)yield*hello(V,N);}
/* the host's stand: one at a time; nobody behind it: he rings, and after a moment walks on */
function*hello(V,N){const q=rx(V)&&rx(V).host[0];if(!q||held(q.k)||!grab(N,q.k))return;yield{go:q.f};if(bad(V,N)||!there(V,q)){drop(N);return;}
 const S=RXB.st(q.r),j=rsJob(V,'rqhello',{x:q,p:q.b.p,f:q.b.f,to:N,secs:1.7,pose:'greet',till:V.t+9}),t0=V.t;let rang=0;yield{until:()=>{if(V.dead||j.off)return true;const w=V.t-t0;if(!j.who&&w>2.4&&!rang){rang=1;S.ring=RXB.now();at('rqBell',q.f.p,18);}return!j.who&&w>(V.staff.length?5:8)||w>14;},pose:'look',f:q.f.f};if(!j.off&&!V.dead)rsOver(V,j);if(j.ok)N.rqh=1;drop(N);}
/* ================= he waits ================= */
const seat1=(V,N,G,any)=>{const s=G.hs||rsSeat(V,N,any);if(s){G.hs=s;s.who=N;}return s;},benchAt=(V,N)=>{let b=null,bd=14;for(const q of rx(V).bench)for(const a of q.L){if(held(a.k))continue;const d=N.p.distanceTo(a.st.p);if(d<bd){bd=d;b=a;}}return b;};
/* k 'line': in line · 'seek': for a table. → true if he sat (the engine looks again how things are) */
function*bench(V,N,G,k){if(!rx(V).bench.length||V.t<(N.rqnb||0))return false;const b=benchAt(V,N);if(!b||!grab(N,b.k))return false;if(!G.tl)G.tl=V.t;const t0=G.rqt||(G.rqt=V.t),pat=G.pat;let pt=0,end=0;
 const done=()=>{if(end)return true;if(bad(V,N)||!there(V,b.q))return end=1;const i=V.Q.indexOf(G);if(k==='line'&&!G.tb)return(i<=1||V.t-G.tl>G.pat*.75)&&(end=1);if((k==='seek'||i===0)&&seat1(V,N,G,V.t-t0>16))return end=1;return V.t-(k==='seek'&&!G.tb?t0:G.tl)>(k==='seek'&&!G.tb?70:G.pat*.75)&&(end=1);};
 yield{go:b.st};if(!done()){const c={sit:b.s,wait:1e9,pose:'sit',each(dt){G.tl+=dt*.5;if(k==='seek')G.pat+=dt*1.1;N.mood=Math.max(N.mood||0,.1);if((pt-=dt)<=0){c.pose=pick(N.kid?['sit','sit','chat']:['sit','menu','menu','lounge']);pt=pR(3,6);}if(done())c.wait=0;}};yield c;}
 drop(N);if(G.hs){G.pat=pat;N.rqsat=1;}else N.rqnb=V.t+25;return true;}
/* those who came with somebody, while he stands in line for all */
function*friends(V,N,c){let ok=0;const t0=V.t,u=(dt,t)=>ok||(ok=c.until(dt,t)?1:0);yield{until:(dt,t)=>u(dt,t)||V.t-t0>2.5,pose:c.pose};if(ok||V.dead)return;const b=rx(V)&&benchAt(V,N);if(!b||!grab(N,b.k)){yield{until:u,pose:c.pose};return;}yield{go:b.st};if(!u()){const m={sit:b.s,wait:1e9,pose:'sit',each(dt,t){if(u(dt,t)||!there(V,b.q))m.wait=0;}};yield m;}drop(N);}
/* ================= on the way to his chair ================= */
function*before(V,N,G){const t0=V.t;if(N.grp&&!N.rqa2){N.rqa2=1;yield*hatOff(V,N);}if(N.rqb&&!bad(V,N)){N.rqb=0;yield*salad(V,N,G);}if(N.rqs&&!bad(V,N)){N.rqs=0;yield*soda(V,N,G);}if(!bad(V,N))G.tw+=V.t-t0;}
/* what's left in the buffet: S.bf[key]=[helpings, of what] */
const BF=RXB.bf=(k,n,id)=>{const S=rslSave(),B=S.bf||(S.bf={});if(n!=null){if(n>0||id)B[k]=[n,id||(B[k]||[])[1]||'f_salad'];else if(B[k])B[k][0]=0;RSL.sv=2;}return B[k]||[0,'f_salad'];};
function*salad(V,N,G){const q=free(N,rx(V).buffet,q=>BF(q.k)[0]>0);if(!q||!grab(N,q.k))return;yield{go:q.s};if(bad(V,N)||!there(V,q.q)||!(BF(q.q.k)[0]>0)){drop(N);return;}
 const[n,id]=BF(q.q.k);BF(q.q.k,n-1);RXB.st(q.q.r).k=(n-1)/8;let u=0,h=null,s=-1;N.toolR='spoon';yield{wait:3.1,pose:'rqscoop',f:q.s.f,each:dt=>{u+=dt;if(!h&&u>.3&&!V.dead){h=N.rqP=RXB.small(rsH(V,id,N.p,N.f),.74);h.k=.92;hold(N);}if(h)h.k=Math.max(0,.92*(1-(u-.4)/2.3));const i=Math.floor(u*.95);if(i!==s){s=i;at('rqScoop',q.s.p,9);}}};N.toolR=null;drop(N);if(bad(V,N))return;if(h)h.k=0;
 const c=Math.max(3,Math.round(rslPrice(id)*RXB.PR.salad));V.st.takings+=c;RSL.pay(N,c,'order');N.rqx=(N.rqx||0)+c;if(G.tb&&G.sw==null)G.sw=3;}
function*soda(V,N,G){const q=free(N,rx(V).soda);if(!q||!grab(N,q.k))return;yield{go:q.s};if(bad(V,N)||!there(V,q.q)){drop(N);return;}const S=RXB.st(q.q.r);S.T=1.7;S.run=RXB.now()+1.9;at('rqSoda',q.s.p,12);
 const own=N.rqP||RXB.TAPCUP.includes(styOf(q.q.r).id);let u=0,h=null;yield{wait:2.05,pose:'rqpull',f:q.s.f,each:dt=>{u+=dt;if(!h&&u>(own?1.74:.12)&&!V.dead){h=N.rqG=rsH(V,'mora',N.p,N.f);h.k=.94;hold(N);}if(h)h.k=.94*(1-cl((u-.4)/1.3));}};drop(N);if(bad(V,N))return;if(h)h.k=0;V.st.takings+=RXB.PR.soda;RSL.pay(N,RXB.PR.soda,'order');N.rqx=(N.rqx||0)+RXB.PR.soda;}
/* ================= at his table ================= */
function*sitX(V,N,G,c){for(;;){let det=null;const m={sit:c.sit,wait:1e9,pose:c.pose,each(dt,t){c.each(dt,t);m.pose=c.pose;/* what he spent at the buffet and the fountain comes off his tip */if(G.tip&&N.rqx){G.tip=Math.max(1,G.tip-N.rqx);N.rqx=0;}if(!(c.wait>0)){m.wait=0;return;}if(bad(V,N))return;const s=G.seat;if(!s)return;if(N.rqP||N.rqG)lay(V,N,s);
   /* the salad while he waits for the rest */if(s.sl&&!G.rqe&&!G.served&&G.ordered){const x=G.rqx=(G.rqx||0)+dt/13;G.tw+=dt*.5;s.sl.k=Math.min(.98,Math.floor(x*8)/8);if(x>=1){s.sl.k=1;G.rqe=1;}else m.pose='eat';}
   if(!det&&N.kid&&!G.rqk&&!G.served&&rx(V)&&rx(V).kids.length&&(G.ordered||G.tb&&G.rd&&V.t-G.rd>1.5&&G.P&&G.P.lead!==G)){G.rqk=1;const p=toy(V,N);if(p){G.dec=1;det=play(V,N,G,p);m.wait=0;}}}};
  yield m;if(!det)return;yield*det;if(bad(V,N)||!G.seat){return;}}}
const toy=(V,N)=>{const L=[];for(const q of rx(V).kids)for(const p of q.L)if(!held(p.k))L.push(p);if(!L.length)return null;const p=pick(L);return grab(N,p.k)?p:null;};
function*play(V,N,G,p){const q=p.q,t0=V.t,S=RXB.st(q.r);let end=0,nx=V.t+pR(2,6);const done=()=>end||(end=bad(V,N)||G.served||!there(V,q)||V.t-t0>80?1:0),out={p:q.f.p.clone(),f:q.f.f,at:V.lot,xz:q.f.xz,l:q.f.l},fun=()=>{if(V.t>nx){nx=V.t+pR(9,16);at('rqPlay',p.p,11);}N.mood=.7;};
 yield{go:out};if(!done()){if(p.w==='stand'){yield{hop:p.p.clone(),h:.16,T:.45};yield{until:()=>{fun();S.run=RXB.now()+.3;return done();},pose:'rqhelm',f:p.f};}
  else{yield{hop:p.fl.clone(),h:.12,T:.45};const m={sit:{p:p.p,f:p.f},wait:1e9,pose:p.w==='ride'?'ride':'rqfloor',each(){fun();if(p.w==='ride')S.run=RXB.now()+.3;if(done())m.wait=0;}};yield m;}yield{hop:out.p.clone(),h:.12,T:.45};}
 drop(N);if(bad(V,N)||!G.seat)return;const a=Math.max(t0,G.tw||t0),b=G.served||V.t;if(b>a)G.tw+=(b-a)*.85;G.hap+=.04;yield{go:G.seat};}
/* ================= on his way out ================= */
function*leave(V,N){const X=rx(V),h=N.rqhap||0,mu=RXB.like(N)/* live music, -6 */,H=RXB.HOW;N.rqo=1;const go=(n,p)=>!N.kid&&!V.dead&&V.open()&&rx(V)&&rx(V)[n].length&&h>.5&&rnd()<p;if(go('coffee',H.coffee*(1+H.mu*mu)))yield*coffee(V,N);if(go('cakes',H.cakes*(1+H.mu*mu)))yield*cake(V,N);if(go('tip',H.tip*(1+H.mu*mu)))yield*coin(V,N);yield*hatOn(V,N);}
function*coffee(V,N){const q=free(N,rx(V).coffee);if(!q||!grab(N,q.k))return;yield{go:q.s};if(V.dead||!there(V,q.q)){drop(N);return;}const S=RXB.st(q.q.r);S.T=2.6;S.run=RXB.now()+2.8;at('rqCoffee',q.s.p,12);V.st.takings+=RXB.PR.coffee;RSL.pay(N,RXB.PR.coffee,'order');
 yield{wait:2.7,pose:'wait',f:q.s.f};let n=0,u=0;N.mood=.6;yield{wait:4.7,pose:'rqsip',f:q.s.f,each:dt=>{u+=dt;if(u>1+n*2.4){n++;at('rqSip',N.p,8);}}};drop(N);}
/* a real one from the stock (RXB.sweet, -5: what nobody has ordered) */
const sweet=V=>RXB.sweet(V);
function*cake(V,N){const q=free(N,rx(V).cakes);if(!q||!sweet(V).length||!grab(N,q.k))return;yield{go:q.s};if(V.dead||!there(V,q.q)){drop(N);return;}yield{wait:1.5,pose:'point',f:q.s.f};const L=V.dead?[]:sweet(V),id=L.length?pick(L):null;if(id&&RSL.takePlate(rslSave(),id,V)){const c=rslPrice(id);V.st.takings+=c;RSL.pay(N,c,'order');yield{wait:1.1,pose:'take',f:q.s.f};N.item=14;}drop(N);}
function*coin(V,N){const q=free(N,rx(V).tip);if(!q||!grab(N,q.k))return;yield{go:q.s};if(V.dead||!there(V,q.q)){drop(N);return;}let u=0,d=0;yield{wait:1.2,pose:'rqcoin',f:q.s.f,each:dt=>{u+=dt;if(u>.55&&!d&&!V.dead){d=1;RXB.st(q.q.r).run=RXB.now()+.55;const c=1+Math.floor(rnd()*3);V.st.tips+=c;RSL.pay(N,c,'tip');}}};drop(N);}
/* ================= round the engine's own visit ================= */
function*drive(V,N,v0){if(!(N.rg&&!N.rg.gone)){N.rqh=N.rqsat=0;put1(V,N);N.toolR=null;drop(N);}yield*arrive(V,N);if(V.dead)return-1;
 const g=v0(V,N);let r=g.next();const next=()=>{r=g.next();};
 while(!r.done){const c=r.value,G=N.rg&&!N.rg.gone?N.rg:null,st=G&&G.st;if(!rx(V)&&!N.rqhat){yield c;next();continue;}
  if(G&&!G.rq0){G.rq0=1;if(N.rqh){G.pat*=1.35;G.hap+=.025;}if(N.rqhat)G.hap+=.01;}
  if(c.go&&c.go===V.door&&!G){put1(V,N);if(N.rqbye){N.rqbye=0;yield*leave(V,N);}else yield*hatOn(V,N);}
  else if(!G){if(c.until&&N.grp&&rx(V)){yield*friends(V,N,c);next();continue;}}
  else if(!rx(V));
  else if(st==='line'&&(c.go||c.wait===.4)){const i=V.Q.indexOf(G),fr=G.tb&&i===0&&(G.hs||V.seats.some(s=>!s.who&&!s.dirt));
   /* greeted, or up from the bench: straight to the table */if(c.go&&fr&&(N.rqh||N.rqsat||rx(V).bench.length)){next();continue;}
   if((G.tb?!fr:i>=2)&&(yield*bench(V,N,G,'line'))){next();continue;}}
  else if(st==='seek'&&G.tb&&c.wait===.6){if(yield*bench(V,N,G,'seek')){next();continue;}}
  else if(st==='seek'&&!G.tb&&c.go&&c.go!==V.door){if(yield*bench(V,N,G,'seek')){next();if(!r.done&&r.value.wait===1.5)next();continue;}}
  else if(st==='walk'&&c.go===G.seat){yield*before(V,N,G);if(bad(V,N)){next();continue;}}
  else if(c.sit&&c.sit===G.seat){yield*sitX(V,N,G,c);next();continue;}
  yield c;next();}
 return r.value;}
{const v0=rstVisit;rstVisit=function*(V,N){return V===RSL.V&&(rx(V)||N.rqhat)?yield*drive(V,N,v0):yield*v0(V,N);};
 /* he fetched his drink himself */const w0=rsWant;rsWant=function(V,N){const w=w0(V,N);return N.rqs&&w.length>1?w.filter((id,i)=>!i||rsRow(V,id).kind!=='drink'):w;};
 /* what he had in his hands or before him when he left */const l0=rsLeave;rsLeave=function(V,G,lost){const s=G.seat||G.hs,N=G.N,r=l0(V,G,lost);if(s&&s.sl&&!s.who){s.sl.k=1;if(!s.dirt){s.dirt=1;rsClear(V,s.T);}}if(N&&(N.rqP||N.rqG)&&V.hs)put1(V,N);if(N&&N.rxk&&V.dead)drop(N);return r;};
 const d0=rstDay;rstDay=function(V){const r=d0(V);for(const s of V.seats)s.sl=null;V.rqC=null;V.rqw=null;return r;};
 const h0=rstLate;rstLate=function(V){h0(V);if(V===RSL.V&&RSL.C)hands(V);};
 /* the salad plate goes when the table is cleared */RXB.plates=V=>{for(const s of V.seats)if(s.sl&&!s.who&&!s.dirt){rsFree(V,s.sl);s.sl=null;}};
 const s0=rslStop;rslStop=function(){for(const L of PEG.values())for(const N of L)if(N)lose(N);PEG.clear();OCC.clear();return s0.apply(this,arguments);};}
}
