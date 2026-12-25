/* ---------- El Bolón de Oro (13n5d) ----------
   Bolon's restaurant on the engine of 13n5c: bolFood() (13n2) says where everything stands (the spots till, queue, seat and r...), BOL.rst is its V. Doña Meche owns it (she's the manager you talk to), with a cashier,
   three cooks, somebody at the grill outside, three waiters and a dishwasher. rsbBoard: today's numbers on the wall. A visitor's meal: dayFood. Your shift (13n6's BOL.job with live): rsbShift, rsbShiftTick (which job the
   arrow shows, V.mine: the staff leave that one to you), rsbDo. What you carry is drawn by the engine (BOL.carry='rst' only holds your arms). */
var RSB_ME={me:1,p:new THREE.Vector3(),f:new THREE.Vector3(0,0,1)};
function rsbPlace(){const S=(k,f)=>BOL.spots.food.filter(s=>s.k===k&&(!f||f(s))),one=k=>S(k)[0],P=k=>S(k).map(s=>s.p),g=one('gpick'),ck=S('rcook');for(const c of ck)if(c.out)c.pass={p:g.p,f:g.f,put:P('gput'),back:one('gback')};
  const h=one('rhatch'),st=one('rstack');h.put=P('rput');h.back=one('rback');st.put=one('rstackput').p;for(const s of S('seat'))s.tp=s.tp||rsAt(s.p,s.f,0,.44,.30);
  const V={id:'food',at:'food',R:BOL_R,root:bolG(),seats:S('seat'),till:one('till'),queue:S('queue').sort((a,b)=>a.n-b.n),hatch:h,cook:ck,sink:one('rsink'),drop:one('rdrop'),sinkPut:one('rsinkput').p,stack:st,rest:S('rrest'),door:one('rdoor'),owner:one('rowner'),board:one('rmenu').p,plates:40,menu:null,fire:1,quick:.4,count:one('rcount'),
    open:()=>{const c=bolClock()[0];return c>.01&&c<.67;},quiet:()=>!!BOL.warm,has:N=>PPL.L.includes(N),hand:rsbHand,on:rsbOn};return V;}
/* the staff, made like everybody else (13n5b) and hired */
function rsbOpen(){if(!BOL.spots.food)return;const V=BOL.rst=rstNew(rsbPlace()),mk=(role,s,o={})=>{const N=pplDress(pplLook(pplNew({})),role);Object.assign(N,{staff:1,on:true,at:'food',sp:1.6,lat:0,kid:0},o);N.sc=pR(1.0,1.08);N.p.copy(s.p);N.f.copy(s.f);N.ft=s.f;N.y=s.p.length()-BOL_R;STF.push(N);return rstHire(V,N,role);},ck=V.cook.filter(c=>!c.out),out=V.cook.find(c=>c.out);
  mk('cashier',V.till);for(const c of[ck[0],ck[2],ck[3]])mk('cook',c,{sp:2});if(out)mk('cook',out,{out:1,sp:1.9});
  for(let i=0;i<3;i++)mk('waiter',V.rest[i],{sp:2.3});mk('dish',V.sink,{sp:1.9});
  const M=MGR.find(m=>m.mgr==='food');if(M){M.sp=1.75;rstHire(V,M,'owner');}rsbBoard(V);}
/* the shapes of the dishes are made on the way here */
{const s0=bolPeople;bolPeople=function*(){if(typeof RSP!=='undefined'&&RSP.warm)yield*RSP.warm();yield*s0();};}
{const s0=bolStaff;bolStaff=function(){const r=s0();rsbOpen();return r;};}
{const s0=bolSpawn;bolSpawn=function(day){if(BOL.rst)rstDay(BOL.rst);return s0(day);};}
{const p0=pplAll;pplAll=function(dt,t){const V=BOL.rst;if(V&&BOL.spots.food)rstTick(V,dt,t);p0(dt,t);const M=MGR.find(m=>m.mgr==='food');if(V&&M){/* the manager's own habits (looking at you, waving, 13n5) only while she has nothing to do */M.f0=M.f;M.busy=!!(M.J||M.cmd&&M.cmd.go);if(M.busy){M.hi=t;M.sv=M.sv||{f:new THREE.Vector3()};M.sv.f.copy(M.f);M.sv.pose=M.pose;M.sv.hold=M.hold;}if(dlg&&dlg.id==='bol_food')M.hold2=t+.3;}if(V)rsbBoardTick(V,dt);};}
{const d0=pplDraw;pplDraw=function(dt,t){const M=BOL.rst&&MGR.find(m=>m.mgr==='food');if(M&&M.busy&&M.sv&&!(dlg&&dlg.id==='bol_food')){M.f.copy(M.sv.f);M.pose=M.sv.pose;M.hold=M.sv.hold;}d0(dt,t);if(BOL.rst){BOL.rst.late=1;rstLate(BOL.rst);}};}
{const l0=bolLeave;bolLeave=function(){l0();const V=BOL.rst;if(V&&V.me)rsbShiftEnd();};}
/* a visitor has a meal here */
function*dayFood(N){const V=BOL.rst;if(!V)return;if(V.Q.length>=V.queue.length&&!(N.grp&&N.grp.L.length>1)){/* a long line: a look round first */const s=spotFree('food','seat',s=>s.t>=10);if(s)yield*gSit(N,s,pR(8,14),'sit');}yield*rstVisit(V,N);}
/* the till rings, the takings of the day (13n5b), sounds near by */
function rsbOn(k,d){const D=BOL.day.food=BOL.day.food||{n:0,c:0},snd=(n,p,g,r=1)=>{if(BOL.warm)return;const h=hearK(p,10);if(h>.05)busIn('npc',()=>{try{sample(n,{g:g*h,rate:r*pR(.94,1.06)});}catch(e){}});};
  if(k==='pay')bolPay(d.N,'food',d.cost);else if(k==='lost'){if(d.o||d.ordered)D.c-=d.cost;}else if(k==='tip'){D.c+=d.c;if(d.who.me)lootGive({credits:d.c});if(!BOL.warm&&camera.position.distanceTo(d.s.tp)<16)bolCoin(rsAt(d.s.tp,d.s.f,0,0,-1.1),d.c);}
  else if(k==='serve'){if(d.G.seat)snd('foley-glass-slide',d.G.seat.tp,.35);}else if(k==='clear')snd('foley-glass-slide',d.p,.30,.8);else if(k==='sink')snd('foley-glass-slide',d.p,.4,.7);else if(k==='ready')snd('props-shop-bell',BOL.rst.hatch.p,.10,1.5);}
/* ================= today's numbers on the wall ================= */
function rsbBoard(V){const s=BOL.spots.food.find(s=>s.k==='rboard');if(!s)return;const v=document.createElement('canvas');v.width=512;v.height=352;const T=new THREE.CanvasTexture(v);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(1.88,1.29),new THREE.MeshStandardMaterial({map:T,roughness:.95}));const u=s.p.clone().normalize(),f=s.f.clone().addScaledVector(u,-s.f.dot(u)).normalize();m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u.clone().cross(f),u,f));m.position.copy(s.p).addScaledVector(u,.645).addScaledVector(f,.012);m.raycast=()=>{};m.receiveShadow=true;m.userData.far=45;V.root.add(m);if(BOL.prop)BOL.prop.push(m);V.bd={v,T,m,k:'',t:0};}
function rsbBoardTick(V,dt){const B=V.bd;if(!B||BOL.warm)return;B.t-=dt;if(B.t>0||camera.position.distanceTo(B.m.position)>45)return;B.t=.6;const S=V.st,k=[S.guests,S.served,S.lost,S.takings,S.tips,S.stars.toFixed(1)].join();if(k===B.k)return;B.k=k;const x=B.v.getContext('2d');x.fillStyle='#24332c';x.fillRect(0,0,512,352);x.fillStyle='rgba(255,255,255,.03)';for(let i=0;i<60;i++)x.fillRect((i*97)%512,(i*53)%352,60,3);x.textBaseline='middle';x.textAlign='center';bkT(x,'HOY',256,36,300,44,'#ffe08a');
  /* stars, filled as far as they go */for(let i=0;i<5;i++){const cx=136+i*60,cy=92,P=()=>{x.beginPath();for(let q=0;q<10;q++){const a=-Math.PI/2+q*Math.PI/5,r=q&1?11:25;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}x.closePath();};const e=Math.max(0,Math.min(1,S.stars-i));P();x.save();x.clip();x.fillStyle='#ffc83a';x.fillRect(cx-25,cy-26,50*e,52);x.restore();P();x.lineWidth=3;x.strokeStyle='#f4ead2';x.stroke();}
  [['Guests',S.guests],['Served',S.served],['Lost',S.lost],['Till','₵'+S.takings],['Tips','₵'+S.tips]].forEach(([a,b],i)=>{const y=150+i*42;x.textAlign='left';bkT(x,a,70,y,220,32,'#f4ead2');x.textAlign='right';bkT(x,''+b,442,y,190,34,i===2&&b?'#ff9a7a':'#ffe08a');});B.T.needsUpdate=true;}
/* ================= your shift ================= */
/* where what's carried is drawn: yours before you, the others' where the engine says */
function rsbHand(N){if(!N.me)return rsHand(N);const u=_rsA.copy(fp.p),f=_rsB.copy(fp.f).addScaledVector(u,-fp.f.dot(u)).normalize();if(fp.tp)return[u.clone().multiplyScalar(R+fp.y+.735).addScaledVector(f,.44),f.clone()];const d=camera.getWorldDirection(new THREE.Vector3());return[camera.position.clone().addScaledVector(d,.62).addScaledVector(camera.up,-.34+.008*Math.sin(performance.now()/160)),f.clone()];}
/* the trial shift has a table of its own: three guests who come in when it starts, so there's no waiting for an order, also at night (RTR: the guests' small shift for BRR, 13n5h; when no table is free it's the restaurant's own jobs, as below) */
let RTR=null;
const rtrOff=()=>{const x=RTR;RTR=null;if(x)BRR.end(x);},
 rtrNew=()=>{rtrOff();const S={x:{G:[],dishes:[]},t:0,lv:0,sk:0,hard:1,run:0,ok:0,bad:0,at:'food',def:{id:'trial',at:'food'}},L=['bolon_queso','patacones','mora'],g=BRR.group(S,{n:3,pat:1e6,dish:i=>L[i%3]});if(!g||g.L.length<3){BRR.end(S);return;}g.chat=0;for(const u of g.L)u.reg=null;S.g=g;RTR=S;S.d=BRR.cook(S,g.L[0],.6);},
 rtrTick=dt=>{const S=RTR;if(!S||!BOL.rst){RTR=null;return;}if(BRC.on){rtrOff();return;}S.t+=dt;BRR.tick(S,dt,S.t);const g=S.g;if(g.st==='order'){g.st='wait';g.t=0;}if(g.st==='bill'){for(const u of g.L)if(u.h){u.h.free();u.h=null;}BRR.off(S,g,1);}if(S.fed&&(!S.x.G.length||S.t>S.fed+60))rtrOff();},
 rtrJob=j=>{const S=RTR,u=S&&S.g.L[j.n];if(!u||S.fed)return null;const d=S.d;return d.on?{u,d,k:u.sat?'give':'sit',T:{N:u.N},txt:u.sat?'Take it to the guest':'They\'re just sitting down',act:u.sat?'Serve':''}:{u,d,k:d.h?'take':'cook',T:{p:d.q?d.q.p:BOL.rst.hatch.p},txt:'Fetch the order at the hatch',act:d.h?'Pick it up':''};},
 rtrDo=j=>{const S=RTR,q=rtrJob(j);if(!q||!q.act)return;const{u,d}=q;if(q.k==='take'){BRR.hands('tray');BRR.lift(S,d);RSB_ME.carry=[d];try{sample('pop-large-in',{g:.4,rate:1.2});sample('foley-glass-slide',{g:.35,rate:1.2});}catch(e){}rsbShiftTick();return;}
  S.x.dishes=S.x.dishes.filter(e=>e!==d);u.h=d.h;d.h=null;u.h.at(u.s.tp,u.s.f);BRR.pose(u,'eat');u.N.mood=.9;BRR.hands(null);try{sample('foley-glass-slide',{g:.4});}catch(e){}toast(`“${BJOBS.food.say[j.n%3]}”`,true);
  const n=S.g.L[j.n+1];if(n)S.d=BRR.cook(S,n,.2);else{S.fed=S.t;S.g.st='eat';S.g.t=0;S.g.eT=14;S.g.happy=1;}bolJobPaid();};
{const l0=bolLife;bolLife=function(dt,t){l0(dt,t);if(RTR)rtrTick(dt);};}
function rsbShift(){const V=BOL.rst;if(!V)return;V.me=RSB_ME;RSB_ME.J=null;BOL.carry=null;BOL.job={id:'food',live:1,n:0,N:3,st:'from',T:null,q:null,txt:'',act:''};rtrNew();rsbShiftTick();toast(BOL.job.txt,true);}
function rsbShiftEnd(){const V=BOL.rst;if(RTR&&!RTR.fed)rtrOff();if(!V||!V.me)return;if(V.me.J)rstDrop(V,V.me.J);rsHands(V,V.me);V.me=V.mine=null;}
/* the floor under the dirty plate: the arrow is over it */
function rsbDirt(j){const q=j.T&&j.T.s.find(q=>q.dirt&&!q.who);return q&&q.tp?q.tp.clone().addScaledVector(q.tp.clone().normalize(),-.30):null;}
function rsbShiftTick(){const V=BOL.rst,j=BOL.job,me=RSB_ME;if(!V||!fp)return;me.p.copy(fp.p).multiplyScalar(R+fp.y);{const w=rtrJob(j);if(w){j.T=w.T;j.act=w.act;j.st=w.d.on?'to':'from';if(w.txt!==j.txt){j.txt=w.txt;bolJobHud();}return;}}let q=j.q;
  if(q&&(q.off||q.who!==me)){/* the guest is gone, or it took too long */j.q=q=null;BOL.carry=null;j.st='from';toast('That guest has left');}
  if(!q){const m=V.mine;if(!m||m.off||m.who&&m.who!==me)V.mine=rstFind(V,me,['serve'])||rstFind(V,me,['clear']);}const T=q||V.mine,k=T?T.k+T.step:'';
  const txt={'':'Wait for the next order',serve0:'Fetch the order at the hatch',serve1:'Take it to the guest',clear0:'Clear the table',clear1:'Take it to the sink'}[k];j.act={serve0:'Pick it up',serve1:'Serve',clear0:'Clear',clear1:'Put it down'}[k];j.T=!T?null:k==='serve1'?{N:T.for.N}:{p:k==='clear0'&&rsbDirt(T)||T.p};if(txt!==j.txt){j.txt=txt;bolJobHud();}}
function rsbDo(){const V=BOL.rst,j=BOL.job,me=RSB_ME;if(rtrJob(j)){rtrDo(j);return;}let q=j.q||V.mine;if(!q||q.off)return;if(!j.q){if(q.who===me||rstTake(V,me,q))j.q=q;else{V.mine=null;return;}}const G=q.for,k=q.k+q.step,r=rstDone(V,me,q);if(r){j.st='to';BOL.carry='rst';if(k!=='clear0')try{sample('pop-large-in',{g:.4,rate:1.2});}catch(e){}rsbShiftTick();return;}
  j.q=null;V.mine=null;BOL.carry=null;if(k==='serve1'&&G){G.N.hold2=GNOW()+2.4;toast(`“${BJOBS.food.say[j.n%3]}”`,true);}bolJobPaid();}
