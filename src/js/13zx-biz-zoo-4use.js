/* ---------- the zoo's things at work ---------- (13zx-biz-zoo-4use)
   ZTX.U[type] = what visitors do with it: ch how many of them want it (0..1), pay its price as a share of a ticket, zh how much happier it makes him (added to his rating), first 1 before he looks at the first enclosure,
     at(q,Q) the places round it (Q of 13n5fb0's survey) or null, use*(V,N,f,s,p) the visit itself (yields as in 13n5fb0), sub(V,f) its line in the books, full(V,f) false = nothing left.
   V.zt = the things on the lot, found by the survey, their state kept over a rebuild by the item's key: {key, t type, p, o, r, S places, n how much is left 0..1}; n is saved in bzSave('zoo').zt[key].
   The guest (13n5fb4) calls BZV.zooIn when he has paid and BZV.zooStop after each enclosure: N.zq = what he still wants to do. N.zf = the thing he is at (K.lost frees it), N.mor = more enclosures than he meant to see, N.zh = happier.
   V.xs = 3/4 of what a visitor spends at these things on average, taken off the ticket: a zoo with all of them earns a few percent more (tools/biz/balance.js). bzSave('zoo').day.zt[type] = [times, coins].
   ZTX.force = 'bzfeed' (tests): everybody goes there; ZTX.pen = 'bzgir': feeds only those. Films: tools/biz/zoo_things.js */
{
const V3=THREE.Vector3,cl=BZV.cl,rnd=BZV.rnd,K=BZV.K.zoo,U=ZTX.U,ME=BZV.ME,_a=new V3(),_b=new V3(),_c=new V3(),zoo=()=>bzSave('zoo');
cues({/*cues*/
zoCrank:'mechanical-ratchet-light .30 r.95 ~.04 + mechanical-ratchet-light .26 r1.1 @.42 + mechanical-ratchet-light .24 r1.0 @.86',  /* the handle of a feed machine */
zoPellet:'car-stone .16 r2.2 ~.06 d.5 + car-stone .13 r2.5 @.30 d.5 + foley-paper-touch .20 r1.2 @.05',                           /* pellets run into a paper cup */
zoScoop:'car-stone .15 r1.9 ~.06 d.4 + foley-wood-touch .16 r1.3 @.10 + car-stone .15 r2.4 @1.25 d.5',                            /* a scoop goes into the barrel, then over the cup */
zoHippo:'lum-gulp .22 r.72 ~.04 + foley-wood-slide .16 r.7',                                                                      /* the stone jaw opens */
zoFill:'foley-fabric-slide .30 r.8 + car-stone .20 r1.7 @.15 d.6 + car-stone .18 r1.9 @.6 d.6',                                   /* a sack is emptied into it */
/*end*/});
/* ================= poses ================= */
Object.assign(POSE,{
 /* turns the handle, the other hand holds the cup under the spout */
 zocrank(T,a,u,N,Y){const k=pS(0,.35,u),w=u*6.2,[h,l]=N.zy||[.735,.585];hnd(T,1,.050+.036*_K(w)*k,pM(.55,h-.02,k)+.038*_S(w)*k,pM(.16,.335,k)+.012*_S(w),[-.12,.10,1],[-.95,-.25,.1],.85,.45);hnd(T,-1,.050,pM(.52,l,k),pM(.12,.300,k),[-.35,.0,1],[-.9,.3,0],.62,.25);body(T,-.012,.09+.015*_S(w),.02*_S(w),.05*_K(w),.05);headT(T,-.05,.24,.05*_S(w*.5));T[45]=-.3;mth(T,PPM.smile,1);brow(T,.25,0);},
 /* food on the open palm over the fence, on his toes, the cup before his chest */
 zofeed(T,a,u,N,Y){const k=pS(0,.5,u),w=_S(a*2.1),l=.012*_S(a*5.3),h=N.zy?N.zy[0]:.745,z=.42-.09*pS(.75,1.0,h);hnd(T,1,pM(.15,.045,k)+l*.4,pM(.52,h,k)+.012*w,pM(.12,z,k)+l,[-.12,.10,1],[.05,1,-.08],.06,.10);hnd(T,-1,.085,.605+Y,.185,[-.45,.1,1],[-.9,.25,.0],.66,.2);const e=.024*k;feet(T,.070,.045,.078,-.06,.20);T[1]=T[5]=e*.8;T[3]=T[7]=.45*k;body(T,e*.7,.10*k+.01*w,.0,-.16*k,.07*k);headT(T,.10*k,(.16-.45*pS(.75,1.0,h))*k+.03*w,.05*w);T[45]=-.25;mth(T,PPM.grin,.9);brow(T,.55,0);},
 /* bent to a telescope, both hands on its grips */
 zoscope(T,a,u,N,Y){const k=pS(0,.45,u),w=_S(a*.9);for(const s of[1,-1])hnd(T,s,pM(.17,.130,k),pM(.52,.940,k)+Y*.3,pM(.10,.385,k),[s*-.05,1,.12],[-1,.02,.1],.80,.45);feet(T,.075,.05,.082,-.05,.20);body(T,-.010*k,.09*k+.006*w,0,.05*w*k,.05*k);headT(T,.03*k,.05*k+.02*w,.02*w);T[45]=-.1;mth(T,_S(a*.45)>.35?PPM.o:PPM.smile,.9);brow(T,.4*k,.1);},
 /* throws a handful over the fence */
 zothrow(T,a,u,N,Y){const c=(a*.62)%1,b=pS(.50,.86,c)*(1-0)+1-pS(0,.10,c),g=pS(.06,.26,c)*(1-pS(.34,.60,c)),k=pS(.36,.50,c)*(1-pS(.60,.92,c)),dip=pBump(.02,.24,c);hnd(T,1,pM(.13,.10,k)-.03*dip,pM(.56,.96,k)+Y+.06*dip-.02*g,pM(.10,.36,k)-.16*g+.06*dip,pV([-.2,-.3,1],[0,.7,.7],k),pV([-.7,.6,0],[-.1,.1,1],k),pM(.65,.05,k),.25);hnd(T,-1,.075,.615+Y,.185,[-.45,.1,1],[-.9,.25,0],.66,.2);feet(T,.07,.08,.08,-.07,.22);body(T,-.012,.05-.10*g+.14*k,0,-.18+.36*k*1,.04);headT(T,.04,-.06+.10*(1-k),0);mth(T,k>.4?PPM.o:PPM.smile,1);brow(T,.4*k,0);},
});
/* ================= the things on the lot ================= */
/* its state for the picture (13zx-biz-hotel-1); while its shape is still being made: one that nobody sees */const hd=ZTX.hd=f=>{const o=objs.items.get(f.key)||f.o;f.o=o;return o.userData.ht||f.h0||(f.h0={on:0,u:0});};
ZTX.at=(f,x,y,z)=>(objs.items.get(f.key)||f.o).localToWorld(new V3(x,y,z));
const off=f=>{const H=hd(f);H.on=0;H.u=0;f.who=null;},pens=V=>(V.sh||[]).filter(m=>!m.off),st=m=>{const P=zoo().pens;return P&&P[m.key]||[1,1,0,0];},near=(p,d=30)=>p.distanceTo(camera.position)<d;
const keep=(f,n)=>{f.n=cl(n);const S=zoo(),Z=S.zt=S.zt||{};if(f.n>=.999)delete Z[f.key];else Z[f.key]=+f.n.toFixed(3);hd(f).n=f.n;BZV.store();};
const s0=K.survey;K.survey=function*(W,Q){yield*s0(W,Q);const L=[],no=[];for(const q of Q.items){const u=U[q.r.type];if(!u||!u.at)continue;const S=(u.at(q,Q)||[]).filter(Boolean);if(!S.length){no.push(ITEM_BY[q.r.type].name.toLowerCase());continue;}const f={key:q.k,t:q.r.type,p:q.p,o:q.o,r:q.r,S,n:1};if(u.more)u.more(f,q,Q,W);L.push(f);yield;}W.zt=L;W.ztNo=no;};
const b0=K.built;K.built=function(V,first){b0.call(this,V,first);const Z=zoo().zt||{},ty=new Set();let xs=0;for(const f of V.zt||[]){f.n=Z[f.key]??1;const H=hd(f);H.n=f.n;H.on=0;H.u=0;ty.add(f.t);}for(const k in Z)if(!(V.zt||[]).some(f=>f.key===k))delete Z[k];for(const t of ty)xs+=(U[t].pay||0)*(U[t].ch||0);V.xs=xs*.75;V.quick=ty.has('bzhut')?.4:1;for(const t of ty)if(U[t].built)U[t].built(V);};
/* places before it (dx: beside each other); at its sides when there is no room */
const front=ZTX.front=(q,Q,dx=[0],r=.5)=>{const L=[];for(const d of dx){const s=Q.stand(q,0,d,r);if(s&&!L.some(o=>o.p.distanceTo(s.p)<.5)){s.fr=1;L.push(Q.use(s));}}if(!L.length){const s=Q.any(q,[2,3],0,r);if(s)L.push(Q.use(s));}return L;};
/* up to it and back: x, z in the thing's own metres, z = where his hands are to be */
const dirOf=ZTX.dir=(f,x,z)=>ZTX.at(f,x,0,z).sub(ZTX.at(f,0,0,0)).normalize(),up=(N,f,s,x,z,h=.335)=>s.fr?HTX.step(N,ZTX.at(f,x,0,z+h*N.sc),dirOf(f,0,-1)):{wait:.01,f:s.f},back=(N,s)=>HTX.step(N,s.p,s.f);ZTX.up=up;ZTX.back=back;
/* people stand upright towards the planet's middle, things on the flat lot: at the edge of a big one that is up to 20 degrees, .4 m at the height of a head. So: where to stand (on the thing's floor y0, looking along fx, fz) that what he has `a` ahead of him meets the point x y z of the thing.
   p the place, b how high that is for him (in his own size), y the height it comes to when b0 is given instead (eyes) */
const reach=(N,f,x,y,z,a,fx=0,fz=-1,y0=0,b0=0)=>{const F=dirOf(f,fx,fz),O=ZTX.at(f,0,0,0),o=objs.items.get(f.key)||f.o,L=v=>o.worldToLocal(O.clone().add(v)),sc=N.sc||1;let p=ZTX.at(f,x,y0,z),b=b0||1,Y=y,u;for(let i=0;i<4;i++){u=p.clone().normalize();const d=F.clone().addScaledVector(u,-F.dot(u)).normalize(),q=L(u),e=L(d);if(!b0)b=(y-y0-e.y*a*sc)/Math.max(.5,q.y)/sc;Y=y0+(q.y*b+e.y*a)*sc;p=ZTX.at(f,x-(q.x*b+e.x*a)*sc,y0,z-(q.z*b+e.z*a)*sc);}return{p,b,y:Y,u,f:F};};ZTX.reach=reach;
/* ---- who wants what ---- */
const pick=(V,N)=>{const ty=[...new Set((V.zt||[]).map(f=>f.t))].filter(t=>U[t].use);return ZTX.force?ty.filter(t=>t===ZTX.force):ty.filter(t=>Math.random()<(U[t].ch||0));};
const places=(V,t)=>(V.zt||[]).filter(f=>f.t===t&&state.items[f.key]&&!f.busy&&(!U[t].full||U[t].full(V,f))).flatMap(f=>f.S.filter(s=>!s.who).map(s=>({f,s})));
const pay=ZTX.pay=(V,N,f,p,k=1)=>{const n=Math.max(1,Math.round(p/(1-(V.xs||0))*U[f.t].pay*k*(N.kid?.7:1)));bzPay(V,N,n);tally(f.t,n);return n;};
const tally=ZTX.tally=(t,n=0)=>{const D=zoo().day,A=D.zt=D.zt||{},e=A[t]=A[t]||[0,0];e[0]++;e[1]+=n;};
const free=ZTX.free=N=>{const z=N.zf;N.zf=null;if(!z)return;if(z.s&&z.s.who===N)z.s.who=null;if(N.sat===z.s)N.sat=null;if(z.f.who===N)off(z.f);if(z.end)z.end();N.hold=null;N.zy=null;BZH.take(N,'r');BZH.take(N,'l');};
const go=function*(V,N,t,p){let L=places(V,t);if(!L.length)return 0;L.sort((a,b)=>N.p.distanceTo(a.s.p)-N.p.distanceTo(b.s.p));const{f,s}=L[0];s.who=N;N.sat=s;N.zf={f,s};N.item=0;yield{go:s};if(V.bye||!state.items[f.key]){free(N);return 0;}yield*U[t].use(V,N,f,s,p);free(N);N.zh=(N.zh||0)+(U[t].zh||0);return 1;};
BZV.zooIn=function*(V,N,p){if(!(V.zt||[]).length)return;N.zq=pick(V,N);for(const t of N.zq.filter(t=>U[t].first)){N.zq=N.zq.filter(q=>q!==t);yield*go(V,N,t,p);}};
BZV.zooStop=function*(V,N,p,n){if(!N.zq||!N.zq.length||V.bye)return 0;const last=n>=pens(V).length;/* one thing between two enclosures; after the last one what is left */
 const L=N.zq.filter(t=>places(V,t).length).sort((a,b)=>N.p.distanceTo(places(V,a)[0].s.p)-N.p.distanceTo(places(V,b)[0].s.p));for(const t of last?L:L.slice(0,1)){N.zq=N.zq.filter(q=>q!==t);yield*go(V,N,t,p);if(V.bye)break;}return 0;};
const l0=K.lost;K.lost=function(V,N){free(N);l0.call(this,V,N);};
const t0=K.late;K.late=function(V,dt){t0.call(this,V,dt);for(const f of V.zt||[]){const H=hd(f);if(H.n!==f.n)H.n=f.n;if(U[f.t].late)U[f.t].late(V,f,H,dt);}};
/* ================= the feed dispenser ================= */
/* what is held out to an enclosure's animals: the first thing on their list (a carrot, a leaf), goats and sheep and flamingos get the pellets themselves */
/* not the monkeys: nobody reaches over their glass */const LIKE={bzpet:9,bzgir:6,bzele:6,bzfla:4,bzpan:4},PELL={bzpet:1,bzfla:1},GREENS=['wheat','leaves','flettuce','fcorn','fcarrot','fapple'];
Object.assign(BZH.MK,{
 cup:K=>{const w=cP(0xfdf6e2),r=cP(0xd8322a),g=bm(BM.food,0xc08a42);K.lathe([[0,0],[.030,0],[.043,.088],[.047,.092],[.043,.096],[.040,.090]],14,w);for(let i=0;i<7;i++){const a=i/7*TAU_;K.tube([[cos_(a)*.0315,.004,sin_(a)*.0315],[cos_(a)*.0435,.086,sin_(a)*.0435]],.0045,4,r);}K.ball(0,.086,0,.040,.016,.040,g,{seg:12});for(let i=0;i<13;i++){const a=i*2.4,q=.034*Math.sqrt((i+.5)/13);K.ball(cos_(a)*q,.097-.010*q/.034,sin_(a)*q,.0085,.0065,.0065,bm(BM.food,[0xc9994e,0xa8722e,0xd8b060][i%3]),{seg:5});}
  K.push();K.mv(.012,.090,-.010);K.rz(-.45);K.rx(-.2);K.tube([[0,-.02,0],[0,.045,0],[0,.058,0]],[.0115,.0085],8,bm(BM.food,0xf07a22));for(let i=0;i<4;i++)K.tube([[0,.055,0],[.012*cos_(i*1.6),.085,.012*sin_(i*1.6)]],.0035,4,bm(BM.leaf,0x5fa03a));K.pop();},
 pellets:K=>{for(let i=0;i<9;i++){const a=i*2.4,q=.022*Math.sqrt((i+.5)/9);K.ball(cos_(a)*q,.006+.006*(i<3),sin_(a)*q,.0085,.0062,.0062,bm(BM.food,[0xc9994e,0xa8722e,0xd8b060][i%3]),{seg:6});}}
});
const TAU_=Math.PI*2,cos_=Math.cos,sin_=Math.sin;
/* free ground on the other side of the fence there */const open=(Z,s)=>{Z.g.worldToLocal(_c.copy(s.p));const X=Math.abs(_c.x)>Math.abs(_c.z);return Z.A.some(A=>{if(!A.map||A.bb)return false;const m=Z.D.S/2-.22-A.r-.1;for(const d of[0,.45,-.45])if(A.map.f(cl(_c.x+(X?0:d),-m,m),cl(_c.z+(X?d:0),-m,m)))return true;return false;});};
const target=(V,N)=>{const L=[];for(const m of pens(V)){const Z=m.o&&m.o.userData.zoo,S=m.spots.filter(s=>!s.who&&(!Z||open(Z,s)));if(!S.length||m.meal||st(m)[0]<=.12)continue;if(ZTX.pen&&m.kind!==ZTX.pen)continue;if(Z?(!LIKE[m.kind]||Z.dark||Z.vgN&&Z.vgN!==N):!m.E.eats.some(k=>GREENS.includes(k)))continue;const s=S.sort((a,b)=>N.p.distanceTo(a.p)-N.p.distanceTo(b.p))[0];L.push([(Z?LIKE[m.kind]:2)-.22*N.p.distanceTo(s.p)+rnd(0,2.5),m,s]);}return L.sort((a,b)=>b[0]-a[0])[0];};
/* out of the hand */
function*handFeed(V,N,m,s){const Z=m.o.userData.zoo,W=ZOX.w,h=W.line(Z),key=m.E.eats.find(k=>Z.A.some(A=>W.eats(Z,A.k,k)))||m.E.eats[0];Z.g.worldToLocal(_a.copy(N.p));const ax=Math.abs(_a.x),az=Math.abs(_a.z),nx=ax>az?Math.sign(_a.x):0,nz=nx?0:Math.sign(_a.z)||1,g={on:1,H:new V3(),x:_a.x,y:_a.y,z:_a.z,nx,nz,d:Math.max(ax,az)-h,hand:key,loud:0,still:9,cr:0,v:0,N},palm=v=>{BZV.mine(()=>pplHand(N,'r',v));return Z.g.worldToLocal(v);};
 const hold=()=>{palm(_a);const u=Math.max(_a.x*nx+_a.z*nz,h+.12),l=cl(nx?_a.z:_a.x,-(h-.32),h-.32);g.H.set(nx?nx*u:l,Math.max(_a.y,W.top(Z)+.08),nz?nz*u:l);};const sc=N.sc||1;N.zy=[cl((W.top(Z)+.07)/sc,.66,1.0)];{const q=new V3(_a.x,_a.y,_a.z),o=h+Math.max(.27,(.42-.09*pS(.75,1.0,N.zy[0]))*sc-.10);Z.g.worldToLocal(q.copy(N.p));if(nx)q.x=nx*o;else q.z=nz*o;yield HTX.step(N,Z.g.localToWorld(q),s.f);}
 g.x=nx?nx*(h+.3):g.x;g.z=nz?nz*(h+.3):g.z;g.d=.3;hold();Z.vg=g;const e0=N.zf&&N.zf.end;const done=()=>{g.on=0;/* those who beg from him give up */if(Z.vg===g)Z.vg=null;};N.zf&&(N.zf.end=()=>{e0&&e0();done();});
 const bit=()=>{BZH.give(N,'r',PELL[m.kind]?BZH.mesh('pellets'):ZOX.piece(key,.13),{y:.012,sw:0});};bit();let n=0,t=0,nx_=.9,w=0,full=0;
 yield{until:dt=>{/* while they do something for somebody he waits */t+=Z.show||Z.m?dt*.2:dt;hold();if(V.bye||t>(n?32:22)||!m.o.parent||Z.dark)return true;if(n>=3)return t>w;const A=Z.A.find(A=>A.md&&A.md.k==='beg'&&A.md.at&&!A.md.eat&&A.md.g===g&&!(A.full>Z.at));
   if(A&&t>nx_){W.eat(Z,A,key,palm(new V3()));if(PELL[m.kind]&&A.pcs){const q=A.pcs.g;while(q.children.length)q.remove(q.children[0]);q.add(BZH.mesh('pellets'));}BZH.take(N,'r');EAR.cue('zoHand',N.p,14,{g:.8});n++;nx_=t+2.6;w=t+2.4;full=t+1.5;if(n!==2)BZH.bub(N,'heart',1.4,{at:.9});if(n===1&&Math.random()<.6)BZH.snd('bol-laugh'+(1+N.i%3),N.p,{g:.18});const q=st(m);q[0]=Math.min(1,q[0]+.02);}
   if(full&&t>full&&n<3){full=0;bit();}return false;},pose:'zofeed',f:s.f};
 done();N.zy=null;yield HTX.step(N,s.p,s.f);return n;}
/* over the fence to those who don't eat out of a hand */
function*throwFeed(V,N,m,s){let i=0;const T=1/.62;yield{until:dt=>{const c=(N.pt||0)/T;if(N.pose===N.pp&&c-.44>i){i++;if(near(N.p)){const b=m.o?m.o.localToWorld(new V3(rnd(-.4,.4),.1,rnd(-.4,.4))):m.p.clone();b.lerp(N.p,.35);for(let j=0;j<3;j++){const o=BZH.mesh('pellets');BZH.fly(o,v=>{BZV.mine(()=>pplHand(N,'r',v));return v;},b.clone().addScaledVector(s.f,rnd(-.3,.3)),{T:.5+.06*j,h:.5,s0:1.6,s1:1.6,spin:5});}EAR.cue('zoThrow',N.p,14,{g:.6});}if(i===2){BZH.bub(N,'heart',1.4);if(m.A)for(const a of m.A)if(a.o.userData.an)a.o.userData.an.joy=1.2;}}return i>=3&&c>i-.02||V.bye;},pose:'zothrow',f:s.f};return i;}
/* where he stands before each style (x, and z of his hands), how high the handle and the cup are */const AT={penny:[0,.21,.905,.64],cart:[.30,.22,1.02,.90],deco:[.08,.21,.60,.585],hippo:[0,.20,.93,.80]};
U.bzfeed={ch:.42,pay:.05,zh:.05,/* at night they sleep */full:(V,f)=>f.n>.02&&LIT.dayK>=.2,at:(q,Q)=>front(q,Q,[0]),/* who fills it up stands behind it or beside it */more(f,q,Q){const s=Q.any(q,[1,2,3],0,.5);f.sv=s?Q.use(s):f.S[0];},sub:(V,f)=>`Feed ${Math.round(f.n*100)}%`,
 *use(V,N,f,s,p){const y=(f.r.lk&&f.r.lk.s)||'penny',hip=y==='hippo',ba=y==='cart';const[mx,mz,h1,h2]=AT[y]||AT.penny;const Q=s.fr?reach(N,f,mx,h1,mz,.335):null;N.zy=Q?[cl(Q.b,.45,1),cl(ZTX.at(f,mx,h2,mz).sub(Q.p).dot(Q.u)/N.sc,.42,.94)]:[cl(h1/N.sc,.45,.98),cl(h2/N.sc,.42,.92)];yield Q?HTX.step(N,Q.p,Q.f):{wait:.01,f:s.f};if(f.n<.01){yield{wait:1.4,pose:'think'};return;}yield{wait:.9,pose:'pay'};if(V.bye)return;pay(V,N,f,p);f.who=N;let e=0,u=0;const T=ba?3:2.6;
  yield{until:dt=>{const H=hd(f);H.on=1;H.u=u=Math.min(1,u+dt/T);if(e<1&&u>.12){e=1;EAR.cue(ba?'zoScoop':hip?'zoHippo':'zoCrank',f.p,16,{});}if(e<2&&!ba&&u>.31){e=2;EAR.cue('zoPellet',f.p,16,{});}return u>=1;},pose:'zocrank'};
  off(f);keep(f,f.n-1/30);N.hold='cup';BZH.give(N,'r',BZH.mesh('cup'),{y:-.035,s:1.1});yield back(N,s);const q=target(V,N);s.who=null;
  if(!q){N.hold=null;yield{wait:2.5,pose:'think',f:s.f};return;}
  const[,m,z]=q;z.who=N;N.sat=z;N.pen=m;m.at=(m.at||0)+1;N.zf.s=z;const c0=N.zf.end;const Z0=m.o&&m.o.userData.zoo;if(Z0)Z0.vgN=N;/* no acts for others until he is done (BZV.zooAct) */N.zf.end=()=>{c0&&c0();if(Z0&&Z0.vgN===N)Z0.vgN=null;m.at=Math.max(0,(m.at||1)-1);if(N.pen===m)N.pen=null;};yield{go:z};if(V.bye)return;
  N.hold=null;BZH.take(N,'r');BZH.give(N,'l',BZH.mesh('cup'),{y:-.035,s:1.1});const Z=m.o&&m.o.userData.zoo;const n=yield*(Z?handFeed(V,N,m,z):throwFeed(V,N,m,z));BZH.take(N,'r');BZH.take(N,'l');
  if(n){yield{wait:rnd(1,1.8),pose:N.i%2?'laugh':'clap',f:z.f};}else yield{wait:1.2,pose:'think',f:z.f};}};
/* ================= the keeper's hut ================= */
/* the keepers wait before it; for a meal one takes a pail out of it, for cleaning a broom, and brings it back when there is nothing left to do. V.hut = it; N.hb what he has out of it, N.dr while he is at the door. Everything a keeper (or you) does for the animals takes .4 of the time (V.quick) */
U.bzhut={at:(q,Q)=>front(q,Q,[-.25,.55],.5),ic:'clean',sub:()=>'Feeding and cleaning 2.5× as fast',
 built(V){const f=V.hut=(V.zt||[]).find(f=>f.t==='bzhut'),r0=V.rest;V.rest=(r,i)=>r==='keeper'&&V.hut===f&&state.items[f.key]?f.S[(i||0)%f.S.length]:r0(r,i);},
 late(V,f,H){if(V.hut!==f)return;let d=0,on=0;for(const N of BZV.C.L)if(N.V===V&&N.role==='keeper'&&!N.gone){if(N.hb==='pail')d++;if(N.dr){on=1;/* he was sent away at the door */if(N.fout)N.dr=0;}else if(N.hb&&!N.job&&!(N.cmd&&N.cmd.go)){N.hbT=(N.hbT||0)+1/60;if(N.hbT>2){N.hb=null;N.hbT=0;BZH.take(N,'a');N.item=0;}}else N.hbT=0;}H.on=on;H.d=d;}};
/* where he stands at each style's door (x, z) and the wagon's steps [y, z] */const HUT={shed:[-.25,1.0],round:[0,1.30],wagon:[0,1.42,[[.148,1.16],[.298,.99],[.448,.82]]],kitchen:[-.29,1.04]},pr0=K.pre;K.pre=function*(V,N,b){if(pr0)yield*pr0(V,N,b);const h=V.hut;if(N.role!=='keeper'||!h||!state.items[h.key])return;const s=h.S[(N.nr||0)%h.S.length],want=b?b.k==='clean'?'broom':b.k==='feed'?'pail':null:null;
 const[hx,hz,st]=HUT[(h.r.lk&&h.r.lk.s)||'shed']||HUT.shed,door=function*(T){yield up(N,h,s,hx,hz,0);if(st)for(const[y,z]of st)yield HTX.step(N,ZTX.at(h,hx,y,z),dirOf(h,0,-1),.7);N.dr=1;EAR.cue('htDoor',h.p,12,{});yield{wait:T,pose:'take',f:dirOf(h,0,-1)};},down=function*(){if(st)for(const[y,z]of[...st].reverse().slice(1))yield HTX.step(N,ZTX.at(h,hx,y,z),dirOf(h,0,-1),.7);yield back(N,s);};
 if(b){if(!want)return;if(!N.hb&&N.p.distanceTo(s.p)<2.2){N.item=0;if(N.p.distanceTo(s.p)>.35)yield{go:s};yield*door(.9);N.hb=want;N.dr=0;if(want==='broom')N.item=7;else BZH.give(N,'a',BZH.mesh('pail'),{arm:'pail'});yield*down();}else if(N.hb){N.hb=want;if(want==='pail'){N.item=0;BZH.give(N,'a',BZH.mesh('pail'),{arm:'pail'});}else{BZH.take(N,'a');N.item=7;}}return;}
 if(N.hb){if(N.hb==='pail')BZH.give(N,'a',BZH.mesh('pail'),{arm:'pail'});else N.item=7;yield{go:s};yield*door(.8);BZH.take(N,'a');N.item=0;N.hb=null;yield{wait:.25,pose:'stand',f:dirOf(h,0,-1)};N.dr=0;yield*down();}};
/* ================= the viewing platform ================= */
/* f.st = who is on the stairs (one at a time); S[i] goes to place i up there: 0 the telescope (a coin), 1 left, 2 right. Up and down along the slope of the steps (ZTV, 13zx-biz-zoo-4d) */
const aim=(V,f,a,b)=>{/* the way to an enclosure, as an angle round -z in the thing's own space, between a and b */const o=objs.items.get(f.key)||f.o,L=[];for(const m of pens(V)){o.worldToLocal(_a.copy(m.p));const q=Math.atan2(-_a.x,-_a.z);if(q>=a&&q<=b)L.push([q,m]);}return L.length?L[Math.floor(Math.random()*L.length)]:[cl(rnd(a,b),-1.2,1.2),null];};
/* where a visitor's eye is, bent to a telescope: ahead of his feet, above them, for N.sc 1 */const EYE=[.30,1.17];
U.bzview={ch:.40,pay:.035,zh:.07,ic:'star',
 at(q,Q){const S=front(q,Q,[0,.62,-.62],.5);while(S.length&&S.length<3)S.push({...S[0]});return S;},
 late(V,f,H){if(f.st&&(f.st.gone||f.st.fout||f.st.V!==V))f.st=null;const N=f.S[0].who;H.on=N&&N.scp?1:0;},
 *use(V,N,f,s,p){const i=Math.max(0,f.S.indexOf(s)),at=(x,y,z)=>ZTX.at(f,x,y,z),gone=()=>!state.items[f.key],h=ZTV.H,fall=()=>HTX.step(N,s.p,s.f,3),free_=dt=>!f.st||f.st===N||gone();
  yield{until:free_,pose:'stand',f:s.f};if(gone()||V.bye)return;f.st=N;const e0=N.zf.end;N.zf.end=()=>{e0&&e0();if(f.st===N)f.st=null;N.scp=0;};
  yield HTX.step(N,at(0,0,1.50),dirOf(f,0,-1));if(!gone())yield HTX.step(N,at(0,0,1.36),dirOf(f,0,-1),.8);if(!gone())yield HTX.step(N,at(0,h,-.13),dirOf(f,0,-1),.62);if(gone()){yield fall();return;}
  const[a,m]=aim(V,f,i===1?.3:i?-1.9:-.6,i===1?1.9:i?-.3:.6),dx=-sin_(a),dz=-cos_(a);
  if(!i){/* the telescope */const l=.250,Q=reach(N,f,-dx*l,0,ZTV.tz-dz*l,EYE[0],dx,dz,h,EYE[1]);yield HTX.step(N,Q.p,Q.f);f.st=null;if(gone()){yield fall();return;}const H=hd(f);H.yaw=a;H.hy=cl(Q.y-h-ZTV.ty,-.42,.40);yield{wait:.9,pose:'pay'};pay(V,N,f,p);EAR.cue('zoCrank',f.p,12,{g:.5});N.scp=1;const T=rnd(5,8);let t=0;yield{until:dt=>{t+=dt;return t>T||V.bye||gone();},pose:'zoscope'};N.scp=0;}
  else{yield HTX.step(N,at(i===1?-.56:.56,h,-.58),dirOf(f,dx,dz));f.st=null;const L=['look','point','photo','wave','cheer','laugh'].sort(()=>Math.random()-.5).slice(0,rnd(2,3.9)|0);for(const q of['look',...L]){if(V.bye||gone())break;N.item=q==='photo'?8:0;let t=0,k=0;const T=rnd(1.6,3);yield{until:dt=>{t+=dt;if(q==='photo'&&!k&&t>T*.55){k=1;BZH.flash(N);}return t>T||V.bye||gone();},pose:q,f:dirOf(f,dx,dz)};}N.item=0;tally('bzview');}
  if(gone()){yield fall();return;}BZH.bub(N,m&&Math.random()<.5?'heart':'star',1.4,{at:.9});if(!V.bye)yield{wait:1.2,pose:N.i%2?'laugh':'point',f:dirOf(f,dx,dz)};
  yield{until:free_,pose:'stand'};f.st=N;if(!gone())yield HTX.step(N,at(0,h,-.13),dirOf(f,-dx,0));if(!gone())yield HTX.step(N,at(0,0,1.36),dirOf(f,0,1),.7);yield gone()?fall():HTX.step(N,s.p,dirOf(f,0,1));f.st=null;}};
/* ================= jobs ================= */
const FD=['wheat','fwheat','fcorn','fcarrot','flettuce','fapple','fpotato'],FE={eats:FD,e:'wheat'};
const j0=K.jobs;K.jobs=function(V){const L=j0.call(this,V),S=zoo();for(const f of V.zt||[]){if(f.t!=='bzfeed'||f.n>.34)continue;const w=S.staff.keeper>0&&BZV.zooLot(V,FE),b=BZV.zooBag(FE),s=f.sv;
  L.push({id:'zfill'+f.key,k:'feed',role:w?'keeper':'he',s,m:BZV.head(f.p,1.9),T:3*(V.quick||1),pose:'serve',name:'Feed dispenser',sub_:b?'':'wheat',tx:b?`Fill up · 2 ${nameOf(b).toLowerCase()}`:'Needs 2 wheat',calm:f.n>.1,start(who){if(who!==ME){who.item=0;BZH.give(who,'a',BZH.mesh('pail'),{arm:'pail'});}EAR.cue('zoFill',f.p,16,{});},drop(){},fin(who){if(who!==ME)BZH.take(who,'a');if(who===ME){const k=BZV.zooBag(FE);if(!k){toast('Feed dispenser · you need 2 wheat');return;}profile.res[k]-=2;try{renderInv();hotSig='';renderHot();}catch(e){}}else{const w=BZV.zooLot(V,FE);if(!w)return;btTake(w[0].s[w[1]].b,2);if(!w[0].s[w[1]].b.length)w[0].s[w[1]]=null;FR.v++;}keep(f,1);}});}
 return L;};
/* ================= the books ================= */
const p0=K.parts;K.parts=function(V){const L=p0.call(this,V);for(const n of V.ztNo||[])L.push([false,'Room at the '+n,'']);for(const f of V.zt||[])if(f.t==='bzfeed'&&f.n<=.02)L.push([false,'Feed dispenser is empty','']);return L;};
const k0=K.books;K.books=function(V){const T_=new Map();for(const f of V.zt||[]){const e=T_.get(f.t);if(e)e.push(f);else T_.set(f.t,[f]);}if(!T_.size)return k0.call(this,V);const D=zoo().day.zt||{};let n=0;for(const k in D)n+=D[k][1];
 return k0.call(this,V)+`<h3>For visitors<small>${BZV.pTxt(n)} today</small></h3><div class="rsM">${[...T_].map(([t,L])=>{const d=D[t]||[0,0],u=U[t],p=u.pay?BZV.pTxt(Math.max(1,BZV.zooNow(V)[1]/(1-(V.xs||0))*u.pay)):'';return`<div class="bzR"><i>${BZV.IC[u.ic||'feed']||BZV.IC.feed}</i><span>${esc(ITEM_BY[t].name)}${L.length>1?' × '+L.length:''}<small>${[p,u.sub?u.sub(V,L[0]):'',d[0]?`${d[0]} today`:''].filter(Boolean).join(' · ')}</small></span></div>`;}).join('')}</div>`;};
}
