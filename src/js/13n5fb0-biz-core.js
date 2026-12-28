/* ---------- his store, hotel, zoo and theme park: the engine (13n5fb0) ----------
   The user's rules (26 Dec): each is a LABEL ON A LOT like the restaurant (13n5f0), never a finished building; money only comes from a visitor who came, walked in, did the thing and paid. Nothing pays by standing there.
   state.lots[id].bz = 'store' | 'hotel' | 'zoo' | 'park', .bn = its name; one of each kind a planet, on his own planets (home, nhome); a lot is one thing (.rs or .bz).
   BZV.K[kind] = what makes a kind what it is (13n5fb2 store, 3 hotel, 4 zoo, 5 park): {n name, col, svg, till [types], roles [{id, n, max}], survey*(W, T) finds its places and says what's missing (W.miss), parts(V) the tick list, bare(V) nothing to offer,
     wish(V) visitors a minute, room(V) may another one come, guest*(V, N) a visit from the door on, jobs(V) what there is to do now, uses(V) other things to right click, late(V, dt), stop(V), look(V, N), pre*(V, N, job|null) before a worker sets off}. N.load {at} = he carries something: only jobs with `only` are his.
   The ground, the ways, stairs and doors are the restaurant's (rslMake with another survey, RSL.geo), the people its bodies (PPL): BZV.C is one crowd for all of them, BZV.mine(f) puts it in PPL's place while f runs. Panel, books, marks, right click: 13n5fb1.
   V = one business while he's there: {lot, kind, K, F, gr, way, floor, free, lev (13n5f), miss, outs [where they come from, 6 to 8 m off the lot], till {p, f} who serves, q {L the line, spots}, shop = things found, jobs Map id → {id, k icon (or ic), role, only = nobody but this one (BZV.ME: the player), s where one stands, m where the mark is, T seconds, pose, item, fin(who)}, t}.
   Visitors come only while somebody can serve them: he's near (45 m, not in build mode) or a worker is hired. BZV.line*(V, N, Q) = stand in line until N.srv; false = gave up.
   Saved: profile.bzn[world][kind] = {open, shut 1 = closed by hand, unl how many workers were bought (one ladder with the restaurant's: rslCost, bizOwn in 13zz9), staff {role: n}, hist the last 20 visitors' stars, day {d, guests, served, lost, takings}, yest, tot, k what 13n5fb6 needs from afar}.
   Rebuilt half a second after a commit, only if something on that lot changed (sig); people inside go on. Tests: tools/biz/README.md */
var BZV={K:{},ORD:['store','hotel','zoo','park'],B:[],X:[],st:null,C:null,root:null,act:null,todo:[],dirty:0,sv:0,t:0};
var bzSave,bzLot,bzLabel,bzOpenSet,bzHire,bzStaff,bzStars,bzRate,bzPay,bzTick,bzStop,bzTitle,BZ_NEAR=45;
{
const V3=THREE.Vector3,F_=['L','n','tex','im','ink','data','lv','root'],_v=new V3(),_w=new V3(),G_=RSL.geo;
const own=bizHere,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+(b-a)*Math.random();
/* f with these people in PPL's place */
function mine(f){const C=BZV.C,k={};for(const n of F_){k[n]=PPL[n];PPL[n]=C[n];}try{return f();}finally{for(const n of F_){C[n]=PPL[n];PPL[n]=k[n];}}}
BZV.mine=mine;BZV.rnd=rnd;BZV.cl=cl;
/* ================= what's saved ================= */
const today=()=>{const d=new Date();return d.getFullYear()*372+d.getMonth()*31+d.getDate();};
bzSave=(k,w=here())=>{const A=profile.bzn=profile.bzn||{},W=A[w]=A[w]||{},S=W[k]=W[k]||{};S.staff=S.staff||{};S.hist=S.hist||[];S.tot=S.tot||{served:0,takings:0};if(!S.day||S.day.d!==today()){if(S.day&&S.day.guests)S.yest=S.day;S.day={d:today(),guests:0,served:0,lost:0,takings:0};}return S;};
const store=()=>{BZV.sv=BZV.sv||2;};BZV.store=store;
bzStars=S=>{const h=S.hist;return h.length?h.reduce((a,b)=>a+b,0)/h.length:3;};
bzRate=(S,s)=>{const h=S.hist;h.push(Math.round(cl(s,1,5)*100)/100);while(h.length>20)h.shift();store();};
/* how much a minute may bring at most: never more than playing does (ecoGoal, 13zz9), by the best rank he has on any planet or by what all his businesses (the restaurant too) have taken in so far, whichever is more: ₵270 a minute at the first guest, 540 after 21,000, 1,000 at most (27 Dec, the common pace: 5,000 to 7,000 after half an hour, 15,000 to 20,000 after an hour) */
BZV.taken=()=>{let n=0;for(const w in profile.bzn||{})for(const k in profile.bzn[w])n+=profile.bzn[w][k].tot?.takings||0;for(const w in profile.rst||{})n+=profile.rst[w].tot?.takings||0;return n;};
BZV.top=()=>{let r=1;for(const w in PW.W)try{r=Math.max(r,PW.rank(w)||1);}catch(e){}return Math.max(ecoGoal(Math.min(10,r)),Math.min(1000,255*(1+BZV.taken()/21000)));};
/* several on one planet share the people who come: together 1.4 times one with two of them, 1.6 with three, 1.75 with four; how many ways it is shared: BZV.nOpen() */
BZV.nOpen=()=>Math.max(1,['rst','store','hotel','zoo','park'].filter(k=>BZV.isOpen(k)).length);
BZV.most1=k=>{const n=BZV.nOpen();return BZV.top()*{store:1.7,hotel:1,zoo:1,park:1}[k]/(1+.43*(n-1))*(BZV.idleK?BZV.idleK():1);};
/* what the next worker of that kind costs: in a store he only pays or fills shelves, half the price */BZV.cost=k=>Math.round(rslCost()*(k==='store'?.5:1)/50)*50;
/* ================= the label ================= */
bzLot=k=>{if(!own())return null;for(const id in state.lots)if(state.lots[id].bz===k&&bizMine(id))return id;return null;};
bzTitle=id=>{const L=state.lots[id]||{};return L.bn||BZV.K[L.bz]?.n||'';};
bzLabel=(lot,k)=>{const L0=state.lots[lot];if(!L0||!bizMine(lot))return false;const o=k&&bzLot(k);if(o&&o!==lot){toast(`This planet already has a ${BZV.K[k].n.toLowerCase()} on another lot`);return false;}begin();changed();const L=state.lots[lot];if(k){L.bz=k;/* a lot is one thing */if(L.rs){delete L.rs;delete L.rn;}if(L0.bz!==k)delete L.bn;}else{delete L.bz;delete L.bn;}commit();return true;};
/* the label goes where the lot goes */
{const z0=resized;resized=function(id,side,k){const r=z0(id,side,k),L=state.lots[id];if(L.bz)r.rec.bz=L.bz;if(L.bn)r.rec.bn=L.bn;return r;};
 const g0=growLot;growLot=function(id,col){const L0=state.lots[id]||{},r=g0(id,col),L1=state.lots[id];if(L1&&L0.bz&&!L1.bz){L1.bz=L0.bz;if(L0.bn)L1.bn=L0.bn;save();}return r;};
 const l0=rmLabel;rmLabel=function(lot,on){const L=state.lots[lot];if(on&&L&&L.bz)return false;return l0(lot,on);};}
/* ================= the places ================= */
/* tools for a survey: T.items what stands on the lot and counts, T.spot, T.stand, T.any, T.pair, T.line */
function*survey(G,W){const K=BZV.K[state.lots[G.id].bz],F=G.F,id=G.id,GL=G.lv,near=G_.near,flat=G_.flat,xzl=G_.xzl,hw=F.w*T/2,hh=F.h*T/2;Object.assign(W,{gr:G,F,miss:[],outs:[],kind:state.lots[id].bz});if(!K)return;
  const PV={};for(const m of state.lots[id].rm||[])if(m.pv)for(const c of rmCells(id,m.x,m.y,m.l||0)||[])(PV[m.l||0]||(PV[m.l||0]=new Set())).add(c);
  const items=[];for(const[k,r]of Object.entries(state.items)){if(r.lot!==id||r.bp)continue;const o=objs.items.get(k),D=ITEM_BY[r.type],l=r.l||0;if(!o||!D)continue;o.updateWorldMatrix(true,true);const p=o.getWorldPosition(new V3()),[x,z]=xzl(F,p,l);if(PV[l]&&PV[l].has(rmTri(x/T+F.w/2,z/T+F.h/2)))continue;items.push({k,r,o,D,l,p,xz:[x,z]});}
  yield;
  const taken=[],busy=(x,z,l,d=.5)=>taken.some(t=>t[2]===l&&Math.hypot(t[0]-x,t[1]-z)<d);
  const spot=(x,z,look,l=0,f)=>{const p=flat(G,x,z,l),u=p.clone().normalize(),d=f?f.clone():look.clone().sub(p);d.addScaledVector(u,-d.dot(u));if(d.lengthSq()<1e-6)d.set(u.z,0,-u.x);d.normalize();return{p,f:d,at:id,xz:[x,z,l],l};};
  /* the free place at a thing: side 0 front, 1 back, 2 right, 3 left; dx along it */const at=(q,side,dx)=>{const b=footBox(q.r),z=side===0?b.z1+.38:side===1?b.z0-.38:dx,x=side===2?b.x1+.38:side===3?b.x0-.38:dx;return[q.o.localToWorld(new V3(x,0,z)),q.o.localToWorld(side<2?new V3(dx,0,0):new V3(0,0,dx))];};
  const stand=(q,side=0,dx=0,r=.45,free=1)=>{if(!GL[q.l])return null;const[p,c]=at(q,side,dx),[X,Z]=xzl(F,p,q.l),e=near(GL[q.l],X,Z,r,free?(u,v)=>busy(u,v,q.l):null);return e?spot(e[0],e[1],c,q.l):null;};
  /* there would be room, only nobody can get to it */const shut=(q,sides=[0,1,2,3])=>{const U=GL[q.l];if(!U)return true;const rc=U.rc;U.rc=null;try{return sides.some(s=>{const[p]=at(q,s,0),[X,Z]=xzl(F,p,q.l),e=near(U,X,Z,.45);return e&&!rc[G_.cell(U,e[0],e[1])];});}finally{U.rc=rc;}};
  const use=s=>{if(s)taken.push(s.xz);return s;},any=(q,L=[0,1,2,3],dx=0,r=.45,free=1)=>{for(const s of L){const e=stand(q,s,dx,r,free);if(e)return e;}return null;};
  /* where they come from: open ground 6 to 8 m off the lot */
  for(let i=0;i<16;i++){const a=i/16*6.2832+.2,c=Math.cos(a),s=Math.sin(a),d=Math.min(hw/Math.max(1e-6,Math.abs(c)),hh/Math.max(1e-6,Math.abs(s)))+6.8,e=near(G,cl(c*d,-hw-7.8,hw+7.8),cl(s*d,-hh-7.8,hh+7.8),1.2);if(e&&G.rc[G_.cell(G,e[0],e[1])]===1&&!W.outs.some(o=>Math.hypot(o.xz[0]-e[0],o.xz[1]-e[1])<1.5))W.outs.push(spot(e[0],e[1],F.c.clone().multiplyScalar(R)));}
  yield;
  const len=(a,b)=>{const w=G_.trip(G,a,b);if(!w)return 1e3;let l=0,p=a;for(const q of w){l+=Math.hypot(q[0]-p[0],q[1]-p[1])+(q[4]?2:0);p=q;}return l;};
  /* who serves on one side of a counter, the visitors on another; sv = the side made for serving */const pair=(q,sv=1)=>{const S=[0,1,2,3].map(s=>[s,stand(q,s,0,.45)]).filter(e=>e[1]),o=W.outs[0];if(!S.length||!o)return null;for(const e of S)e.d=len(e[1].xz,o.xz);let b=null,bs=-1e9;for(const a of S)for(const c of S){if(a[0]===c[0])continue;const v=(a[0]+c[0]===1?3:0)+(a[0]===sv?3:0)+cl(a.d-c.d,-6,6)*.35;if(v>bs){bs=v;b=[a[1],c[1]];}}if(!b)b=(()=>{const l=stand(q,S[0][0],-.42),r=l&&near(GL[q.l],l.xz[0],l.xz[1],1.2,(x,z)=>Math.hypot(x-l.xz[0],z-l.xz[1])<.62);return r?[spot(r[0],r[1],q.p,q.l),l]:null;})();if(b)b.forEach(use);return b;};
  /* a line that runs back the way they came, n places */const line=(g,n=8)=>{const Q=[g],o=W.outs[0],w=o&&G_.trip(G,g.xz,o.xz);if(!w)return Q;let a=g.xz,left=.74;const D=Object.keys(state.doors).filter(k=>state.walls[k]?.lot===id).map(k=>doorInfo(k)).filter(Boolean).map(d=>xzl(F,d.p,0));for(const q of w){if(q[4])break;let l=Math.hypot(q[0]-a[0],q[1]-a[1]);while(l>=left&&Q.length<n){const x=a[0]+(q[0]-a[0])*left/l,z=a[1]+(q[1]-a[1])*left/l;l-=left;a=[x,z];left=.74;if(!g.l&&D.some(d=>Math.hypot(d[0]-x,d[1]-z)<.55))continue;const s=spot(x,z,Q[Q.length-1].p,g.l);Q.push(s);use(s);}left-=l;a=q;if(Q.length>=n)break;}return Q;};
  const T_={G,F,id,GL,PV,items,spot,stand,shut,use,any,pair,line,near,flat,xzl,busy,len,taken,W,hw,hh,miss:s=>{if(!W.miss.includes(s))W.miss.push(s);}};
  if(!W.outs.length)T_.miss('open ground around the lot');
  yield*K.survey(W,T_);
  /* nice things around: plants, art, water, lamps, music */const deco={plant:0,art:new Set(),water:0,lamp:0,seat:0,music:0};for(const q of items){const d=RSL.kindOf(q.r.type);if(d==='plant')deco.plant++;else if(d==='water')deco.water=1;else if(d==='art')deco.art.add(q.r.type+(q.r.lk?.s||''));if(q.r.type==='jukebox'||q.r.type==='recplayer'||q.r.type==='radio')deco.music=1;if(styLampOf(q.r)||LIT_LAMP[q.r.type])deco.lamp++;if(stySeat(q.r)||['chair','sofa2','bench','mgpicnic'].includes(q.r.type))deco.seat++;}
  W.nice=cl(cl(deco.plant/5)*.30+cl(deco.art.size/4)*.25+deco.water*.12+cl(deco.lamp/4)*.18+cl(deco.seat/3)*.10+deco.music*.05);}
/* everything on a lot that matters for it, as one text: the same = nothing to do */
const sig=id=>{const L=state.lots[id];if(!L)return'';const a=[L.w,L.h,L.hs,L.fh,L.bz,JSON.stringify(L.rm||0),(L.c||[]).join()];for(const k in state.items){const r=state.items[k];if(r.lot===id)a.push(k,r.type,r.i,r.j,r.gx,r.gy,r.l,r.rot,r.sz,r.bp?1:0,r.y?1:0,r.hy,r.lk?.s);}for(const k in state.walls){const w=state.walls[k];if(w.lot===id)a.push(k,w.bp?1:0,wallShut(w)?1:0,w.style,w.h,state.doors[k]?.type,state.windows[k]?.type);}for(const k in state.floors)if(state.floors[k].lot===id&&(state.floors[k].l||k.endsWith('c')))a.push(k);return a.join('|');};
{const c0=commit;commit=function(...a){const r=c0(...a);BZV.dirty=.5;return r;};}
/* ================= start, stop ================= */
function open_(){if(BZV.root)return;BZV.root=new THREE.Group();BZV.root.name='bz';scene.add(BZV.root);BZV.C={L:[],n:0};mine(()=>pplInit(BZV.root));}
function start(id){open_();const kind=state.lots[id].bz,K=BZV.K[kind],V={id:'bz:'+here()+':'+id,lot:id,kind,K,ready:0,t:0,q:{L:[],spots:[]},jobs:new Map(),miss:[],acc:.8,staff:[],shop:{}};V.sig=sig(id);V.job=rslMake(id,survey);BZV.B.push(V);bzSave(kind).lot=id;return V;}
/* the same places keep their object: who's on his way there goes on */
BZV.merge=(old,L)=>{const M=new Map((old||[]).map(s=>[s.key,s])),R_=L.map(s=>{const o=M.get(s.key);if(!o)return s;M.delete(s.key);const spots=s.spots,os=o.spots;Object.assign(o,s);o.off=0;return o;});for(const o of M.values())o.off=1;return R_;};
function built(V,W){const first=!V.ready,q=V.q,S=bzSave(V.kind);if(!W){end(V);return;}V.sh=BZV.merge(V.sh,W.sh||[]);delete W.sh;const qs=W.qspots||[];delete W.qspots;delete W.id;Object.assign(V,W);V.q=q;q.spots=qs;RSL.flights(V,BZV.root);V.ready=1;V.miss=W.miss;V.K.built&&V.K.built(V,first);
  for(const N of BZV.C.L)if(N.V===V&&N.cmd&&N.cmd.go&&N.way)try{N.way=V.way(N,N.cmd.go);N.wi=0;}catch(e){}
  if(V.miss.length){if(S.open){S.open=0;store();toast(`${V.K.n} closed: it needs ${V.miss[0]}`);}}else if(!S.open&&!S.shut&&bzOpenSet(V.kind,true))toast(V.K.bare(V)?`${V.K.n} open · ${V.K.bareTxt}`:`${V.K.n} open`,true);
  /* building: what's still missing after each thing put there */{const m=V.miss.join();if(!fp&&m&&V.ms!=null&&V.ms!==m&&!V.wasOk)toast(`${V.K.n}: needs ${V.miss[0]}`,true);V.ms=m;V.wasOk=!m;}
  V.bye=V.miss.length?1:0;if(first||!V.miss.length)bzStaff(V.kind);BZV.paint&&BZV.paint();}
function end(V){V.gone=1;if(V.flM){V.flM.removeFromParent();V.flM.geometry.dispose();V.flM=null;}V.bye=1;BZV.B=BZV.B.filter(q=>q!==V);if(BZV.act&&BZV.act.V===V)BZV.act=null;/* the label taken away: they put down what isn't theirs and walk off; the ground gone too, or he flies away: at once */const walk=state===BZV.st&&!flight&&LF.get(V.lot)&&V.way&&V.outs.length;for(const N of BZV.C.L)if(N.V===V){V.K.lost&&N.guest&&!N.over&&V.K.lost(V,N);N.g=walk&&!N.fout&&N.on?off(V,N):fade(N);N.cmd=null;N.seat=null;N.pit=0;N.up=0;N.lying=0;N.ft=null;}V.K.stop&&V.K.stop(V);doorsShut(V);if(walk)BZV.X.push(V);}
function*off(V,N){N.over=1;N.item=0;yield{wait:.4+Math.random()*.6,pose:'look'};yield{go:V.outs[Math.random()*V.outs.length|0]};yield*fade(N);}
function doorsShut(V){for(const k of[...RSL.doors.keys()])if(state.walls[k]?.lot===V.lot&&state===BZV.st){if(openDoors.has(k)){const o=doorObj(k);RSL.mute=1;try{if(o)toggleDoor(o);}finally{RSL.mute=0;}}RSL.doors.delete(k);}}
bzStop=()=>{for(const V of BZV.B.slice())end(V);BZV.B=[];BZV.X=[];BZV.act=null;BZV.todo=[];if(BZV.root){BZV.root.removeFromParent();BZV.root.traverse(o=>{if(o.isMesh&&BZV.C.lv&&BZV.C.lv.some(l=>l.a===o||l.k===o)){o.geometry.dispose();o.dispose&&o.dispose();}});if(BZV.C.tex)BZV.C.tex.dispose();}BZV.root=BZV.C=null;BZV.st=null;if(BZV.sv){BZV.sv=0;saveProfile();}BZV.shut&&BZV.shut();};
bzOpenSet=(k,o)=>{const S=bzSave(k),V=BZV.B.find(q=>q.kind===k);if(o&&(!V||!V.ready||V.miss.length))return false;S.open=o?1:0;if(o&&V)V.acc=Math.max(V.acc,.8);store();try{sample('props-shop-bell',{g:.3,rate:o?1:.8});}catch(e){}return true;};
/* ================= who can serve ================= */
const me=()=>fp&&!fp.inRocket&&!flight?_w.copy(fp.p).multiplyScalar(R+(fp.y||0)):null;BZV.me=me;
BZV.near=V=>{const p=me();return!!(p&&V.till&&p.distanceTo(V.till.p)<BZ_NEAR);};
/* somebody does what `role` does: a worker of that kind, or he himself */BZV.srv=(V,role)=>BZV.near(V)||(bzSave(V.kind).staff[role||V.K.roles[0].id]||0)>0;
/* ================= people ================= */
/* anybody is born small and grows in half a second, far from the house; the same when leaving */
function person(V,o){return mine(()=>{const N=pplLook(pplNew({}));Object.assign(N,{V,at:V.lot,sp:1.35+.3*Math.random(),lat:0,on:false,y:null,...o});return N;});}
function guest(V){const o=V.outs.filter(s=>!V.near1||s.p.distanceTo(V.near1)>4);if(!o.length)return null;/* one he doesn't see, if there is one */const f=camera.getWorldDirection(_v).clone(),h=o.filter(s=>s.p.clone().sub(camera.position).normalize().dot(f)<.55),s=(h.length?h:o)[Math.random()*(h.length||o.length)|0];
  const N=person(V,{guest:1,hap:.62,pat:rnd(50,80)});if(N.kid)N.sp=1.65;const W=RSL.fromWorlds();if(!N.kid&&Math.random()<PLG_K(W.length))try{RSL.planetGuest(N,W[Math.random()*W.length|0]);}catch(e){}N.wk=null;V.K.look&&V.K.look(V,N);
  N.p.copy(s.p);N.y=N.p.length()-R;N.f.copy(s.f);N.sc0=N.sc;N.fd=0;N.sc=.01;N.on=true;N.g=visit(V,N);return N;}
function*visit(V,N){const D=bzSave(V.kind).day;D.guests++;store();yield{wait:.3};yield*V.K.guest(V,N);N.over=1;const nx=!V.gone&&N.ok&&BZV.pass(V.kind,N);N.item=N.item===8?0:N.item;const L=V.outs,s=L.length&&L[Math.random()*L.length|0];if(s&&!V.gone)yield{go:s};yield*fade(N);if(nx)BZV.hopTo(nx,N);}
function*fade(N){N.fout=1;const e=BZV.t+1.5;yield{until:()=>N.fd<=.03||BZV.t>e};}
BZV.guest=guest;BZV.person=person;
/* stand in a line until somebody has served him (N.srv); false: he waited too long, or it's closing */
BZV.line=function*(V,N,Q=V.q){Q.L.push(N);N.srv=0;N.at0=0;N.qt=0;N.qs=null;const out=r=>{const j=Q.L.indexOf(N);if(j>=0)Q.L.splice(j,1);N.at0=0;return r;},pl=()=>Q.spots[Math.min(Q.L.indexOf(N),Q.spots.length-1)];
  for(;;){if(N.srv)return out(true);if(V.bye||N.qf||!Q.L.includes(N))return out(false);const s=pl();if(!s)return out(false);if(N.qs!==s){N.qs=s;N.at0=0;yield{go:s};continue;}
    N.at0=Q.L[0]===N?1:0;yield{until:dt=>{if(N.srv||V.bye||!Q.L.includes(N)||pl()!==N.qs)return true;/* nobody can blame him who isn't there: then they wait longer */if(!N.busy)N.qt+=dt*(BZV.srv(V)?1:.35);if(N.qt>N.pat){N.qf=1;return true;}return false;},pose:N.at0?'stand':'wait',f:s.f};}};
/* he leaves with an opinion, 0..1 → 1 to 5 stars; ok = he got what he came for */
BZV.bye=(V,N,ok,h=N.hap)=>{N.ok=ok&&h>.45?1:0;if(N.hi)h+=.05;const S=bzSave(V.kind);if(ok){S.day.served++;S.tot.served++;}else S.day.lost++;N.hap=cl(h);bzRate(S,1+4*N.hap);};
bzPay=(V,N,n,S=bzSave(V.kind))=>{n=Math.round(n);if(!(n>0))return 0;state.credits=Math.max(0,(state.credits||0)+n);RSL.net=(RSL.net||0)+n;S.day.takings+=n;S.tot.takings+=n;bindWallet(state);const e=$('credits');if(e)e.textContent=crFree()?'₵ ∞':'₵ '+fmt(state.credits);if(N&&N.p){if(N.p.distanceTo(camera.position)<18)try{sample('ck-clink',{g:.24,rate:1.5});}catch(e){}BZV.pop&&BZV.pop(N.p,n);}store();return n;};
/* ================= workers ================= bought once, each dearer than the last (one ladder for all his businesses), no wages */
const busy=S=>Object.values(S.staff).reduce((a,b)=>a+b,0);BZV.busy=busy;BZV.most=K=>K.roles.reduce((a,r)=>a+r.max,0);
bzHire=k=>{const S=bzSave(k),K=BZV.K[k],c=BZV.cost(k);if((S.unl||0)>=BZV.most(K))return false;if(!crFree()){if((state.credits||0)<c){toast(`That costs ₵${fmt(c)} · you have ₵${fmt(state.credits||0)}`);return false;}state.credits-=c;RSL.net=(RSL.net||0)-c;bindWallet(state);const e=$('credits');if(e)e.textContent='₵ '+fmt(state.credits);save();}
  S.unl=(S.unl||0)+1;const r=K.roles.find(r=>!(S.staff[r.id]>0))||K.roles.find(r=>S.staff[r.id]<r.max);if(r)bzStaff(k,r.id,(S.staff[r.id]||0)+1);try{sample('ck-tada',{g:.35});}catch(e){}saveProfile();return true;};
bzStaff=(k,role,n)=>{const S=bzSave(k),K=BZV.K[k],V=BZV.B.find(q=>q.kind===k);if(role&&n!=null){const r=K.roles.find(r=>r.id===role);S.staff[role]=Math.max(0,Math.min(r.max,(S.unl||0)-busy(S)+(S.staff[role]||0),n));store();}if(!V||!V.ready)return S.staff[role]||0;
  for(const r of K.roles){const want=V.miss.length?0:S.staff[r.id]||0,L=BZV.C.L.filter(N=>N.V===V&&N.role===r.id&&!N.fout&&!N.gone);while(L.length>want){const N=L.pop();if(N.job&&N.job.who===N)N.job.who=null;N.g=fade(N);N.cmd=null;}while(L.length<want){const N=person(V,{role:r.id,staff:1,on:true,kid:0,sp:1.75});N.fl=(N.fl&~1)|2;mine(()=>pplDress(N,r.dress||'clerk'));if(N.sc<.92)N.sc=1;N.sc0=N.sc;N.fd=0;const s=V.rest&&V.rest(r.id,L.length)||V.till||V.outs[0];if(!s){N.gone=1;break;}N.p.copy(s.p);N.y=N.p.length()-R;N.f.copy(s.f);N.nr=L.length;N.g=work(V,N);L.push(N);}}return S.staff[role]||0;};
/* he gives up whatever he was about: his place in the line, his goods, his room, his seat */
function drop(N){const V=N.V,i=V.q.L.indexOf(N);if(i>=0)V.q.L.splice(i,1);if(!N.over){BZV.bye(V,N,0,.1);N.over=1;}V.K.lost&&V.K.lost(V,N);}
function*work(V,N){for(;;){let b=null,bd=1e9;for(const j of V.jobs.values()){if(j.who||j.off||j.role!==N.role||!j.s||j.bad>V.t||j.only&&j.only!==N||N.load&&j.only!==N)continue;const d=N.p.distanceTo(j.s.p)-(V.t-j.t0)*.4;if(d<bd){bd=d;b=j;}}
    if(b){b.who=N;N.job=b;N.item=b.via?0:b.item||0;/* first where it is fetched */if(b.via){if(N.p.distanceTo(b.via.p)>.35)yield{go:b.via};yield{wait:.9,pose:'take',f:b.via.f};N.item=b.item||0;}if(V.K.pre)yield*V.K.pre(V,N,b);if(N.p.distanceTo(b.s.p)>.35)yield{go:b.s};if(!b.off&&b.who===N){if(b.start)b.start(N);yield{wait:b.T*(b.slow||1),pose:b.pose||'count',f:b.s.f};if(!b.off&&b.who===N){try{b.fin(N);}catch(e){console.error('biz job',e);}b.off=1;V.jobs.delete(b.id);}}if(b.who===N)b.who=null;N.job=null;N.item=0;V.sc=0;yield{wait:.12};continue;}
    const r=N.load&&N.load.at||V.rest&&V.rest(N.role,N.nr);if(r&&V.K.pre&&!N.load&&N.p.distanceTo(r.p)>.7)yield*V.K.pre(V,N,null);if(r&&N.p.distanceTo(r.p)>.7){yield{go:r};continue;}yield{wait:.35,pose:N.role===V.K.roles[0].id?'stand':'wait',f:r&&r.f};}}
/* ================= jobs ================= */
function scan(V){const M=new Map();if(!V.miss.length)for(const j of V.K.jobs(V)){const o=V.jobs.get(j.id);if(o){const{who,t0,bad}=o;Object.assign(o,j);o.who=who;o.t0=t0;o.bad=bad;M.set(j.id,o);}else{j.t0=V.t;j.who=null;j.V=V;M.set(j.id,j);}}for(const[id,o]of V.jobs)if(!M.has(id))o.off=1;V.jobs=M;}
BZV.scan=scan;
/* a ticket booth is closed: whoever sells stands in front of it, beside the window, so that he and the visitor see each other */
BZV.booth=(q,Q)=>{const g=Q.stand(q,0,0,.6);if(g){const u=[1.05,-1.05,1.4,-1.4];for(const d of u){const e=Q.stand(q,0,d,.4);if(!e)continue;const l=e.p.distanceTo(g.p);if(l<.7||l>1.9)continue;const s=Q.spot(e.xz[0],e.xz[1],g.p,q.l);[s,g].forEach(Q.use);return[s,g];}}return Q.pair(q);};
/* the first in line pays: the job most kinds have */
BZV.payJob=(V,o)=>{const N=V.q.L[0];if(!N||!N.at0||N.srv||!V.till)return null;return{id:'pay'+N.i,k:'pay',s:V.till,m:V.tillM,T:1.6,pose:'count',N,start(){N.busy=1;},drop(){N.busy=0;},...o,fin(w){N.busy=0;N.srv=1;o.fin(w,N);}};};
/* ================= every frame ================= */
let tw=0;
bzTick=dt=>{BZV.t+=dt;if(BZV.st&&(state!==BZV.st||flight||!own())){bzStop();return;}if((tw-=dt)<=0){tw=.8;if(!own()||flight||intro||LND.on||!state||!state.lots)return;for(const id in state.lots){const k=state.lots[id].bz;if(k&&bizMine(id)&&BZV.K[k]&&!BZV.B.some(V=>V.lot===id)&&!BZV.B.some(V=>V.kind===k)&&LF.get(id)){BZV.st=state;start(id);}}}
  if(BZV.sv&&(BZV.sv-=dt)<=0){BZV.sv=0;saveProfile();}if(!BZV.st)return;
  if(BZV.dirty>0&&(BZV.dirty-=dt)<=0){BZV.dirty=0;for(const V of BZV.B.slice()){const L=state.lots[V.lot];if(!L||L.bz!==V.kind){const S=bzSave(V.kind);if(!bzLot(V.kind)){S.open=0;delete S.lot;delete S.k;store();}end(V);tw=0;BZV.paint&&BZV.paint();continue;}const s=sig(V.lot);if(s!==V.sig){V.sig=s;V.job=rslMake(V.lot,survey);}}}
  {const V=BZV.B.find(V=>V.job);if(V){const t0=performance.now();let r;do r=V.job.next();while(!r.done&&performance.now()-t0<3);if(r.done){V.job=null;built(V,r.value);}}}
  const t=performance.now()/1000,p=me(),p1=p?p.clone():null;
  for(const V of BZV.B){if(!V.ready)continue;V.t+=dt;V.near1=p1;const S=bzSave(V.kind);
    if(S.open&&!V.miss.length&&!V.K.bare(V)&&BZV.srv(V)){V.rate=V.K.wish(V)*BZV.careK(V.kind);V.acc+=dt*V.rate/60*rnd(.6,1.4);if(V.acc>=1){if(V.K.room(V)){V.acc-=1;guest(V);if(Math.random()<.18&&V.K.room(V)){const N=guest(V);if(N)V.acc-=.8;}}else V.acc=1;}}
    if((V.sc=(V.sc||0)-dt)<=0){V.sc=.35;scan(V);if(!V.miss.length&&V.K.roles.some(r=>(S.staff[r.id]||0)>BZV.C.L.filter(N=>N.V===V&&N.role===r.id&&!N.gone).length))bzStaff(V.kind);/* one who was walled in and left: the next one */}V.K.late&&V.K.late(V,dt);}
  const L0=BZV.C.L;if(!L0.length&&!BZV.B.length){bzStop();return;}
  if(L0.length)mine(()=>{for(const N of PPL.L){N.fd=cl(N.fd+(N.fout?-1:1)*dt*2.4);N.sc=N.sc0*Math.max(.02,N.fd*N.fd*(3-2*N.fd));if(RSL.shutIn(N,dt)){if(N.staff){/* somebody else, or later */if(N.nt>4){const j=N.job;if(j&&j.id){if(j.who===N)j.who=null;j.bad=N.V.t+20;N.job=null;}const o=N.V.outs[0];if(o&&N.V.way)N.V.way(N,o);/* walled in altogether: gone, and the next one starts at the right place (hire below) */N.g=N.nw?fade(N):work(N.V,N);N.cmd=null;N.nw=0;N.item=0;}}else if(N.nt>30&&!N.fout){/* nobody lets him out */N.item=0;drop(N);N.g=fade(N);N.cmd=null;N.nw=0;}}else if(N.g)try{pplStep(N,dt,t);}catch(e){if(!BZV.err){BZV.err=1;console.error('biz',e);}N.g=null;N.gone=1;N.on=false;}RSL.slow(N,dt);/* lost for ever: he goes */if(N.guest&&!N.fout&&N.cmd&&N.cmd.go){N.gt=(N.gt||0)+dt;if(N.gt>70){drop(N);N.item=0;N.g=fade(N);N.cmd=null;}}else N.gt=0;}
    /* nobody walks through anybody, or through him */const W=PPL.L.filter(N=>N.on&&N.cmd&&N.cmd.go&&!N.seat);for(let i=0;i<W.length;i++){for(let j=i+1;j<W.length;j++){const d=_v.copy(W[i].p).sub(W[j].p).clone(),s=d.length();if(s>.48||s<1e-3||RSL.slip(W[i])||RSL.slip(W[j]))continue;const m=(.49-s)*.5*Math.min(1,dt*8);pplPush(W[i],d,m/s);pplPush(W[j],d,-m/s);}if(p1&&!RSL.slip(W[i])&&W[i].cmd.go.p.distanceTo(p1)>1.1){const d=W[i].p.clone().sub(p1),s=d.length();if(s<.6&&s>.01)pplPush(W[i],d,(.62-s)/s*Math.min(1,dt*7));}}
    if(PPL.L.some(N=>N.gone))PPL.L=PPL.L.filter(N=>!N.gone);const cut=showAll?9:lvl,A=PPL.L;if(!fp&&cut<9)PPL.L=A.filter(N=>!N.V.lev||N.V.gr.lv.length<2||N.V.lev(N.p)<=cut);pplDraw(dt,t);const r0=RSL.root;RSL.root=BZV.root;try{RSL.heads(PPL.L,dt);}finally{RSL.root=r0;}PPL.L=A;});
  else if(BZV.C.lv&&BZV.C.lv[0].a.visible)mine(()=>pplDraw(dt,t));
  BZV.X=BZV.X.filter(V=>BZV.C.L.some(N=>N.V===V));for(const V of BZV.X.length?[...BZV.B,...BZV.X]:BZV.B)if(V.ready&&V.gr){const d=RSL.dT;RSL.dT=V.dT||0;try{rslDoors(V,BZV.C.L.filter(N=>N.V===V),dt);}finally{V.dT=RSL.dT;RSL.dT=d;}}
  BZV.own&&BZV.own(dt,t);};
{const b0=bolTick;bolTick=function(dt){b0(dt);safe(bzTick,dt);};}
/* undo and redo: only what was built goes back. What guests have paid since then and what workers cost stays (RSL.net, the restaurant's too); the visitors stay as well, and a box or shelf keeps what he has put in it since */
{const n0=snapState;snapState=()=>{if(!RSL.net)return n0();state.bzN=RSL.net;try{return n0();}finally{delete state.bzN;}};
 const wrap=(f,L)=>function(){const s=L[L.length-1],n=L.length,was=state,at=s&&!moving?+(/"bzN":(-?\d+)/.exec(s)||[0,0])[1]:null,r=f.apply(this,arguments);if(at==null||L.length!==n-1||state===was)return r;delete state.bzN;const d=(RSL.net||0)-at;if(d)state.credits=Math.max(0,(state.credits||0)+d);
   for(const k in state.items){const q=state.items[k],o=was.items[k];if(FR_BOX[q.type]&&!q.fid&&o&&o.fid&&o.type===q.type)q.fid=o.fid;}
   if(BZV.st===was){BZV.st=state;for(const V of BZV.B)V.sig=null;BZV.dirty=.01;}if(RSL.on&&RSL.st===was)RSL.st=state;return r;};undo=wrap(undo,undoStack);redo=wrap(redo,redoStack);}
}
