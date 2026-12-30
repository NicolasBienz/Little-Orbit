/* ---------- what else the skill Hotel brings: room classes, longer stays, a programme, the luggage trolley at work, the books ----------
   Classes  HTX.cls(m) 0 Single · 1 Double (a wide bed or two beds) · 2 Suite (a Double with its own bath, toilet and seat, and 9 squares or something of the hotel's in it). HTX.CK = what a class adds to the price (under the same lid as before: 13n5fb3 night).
            A guest asks for one (N.wcl, said at the desk); HTX.order gives him the room that fits best. A better one pleases him, a worse one doesn't.
   Stays    HTX.again: who likes it here stays another night at half price (S.day.ln counts them), twice at most.
   Programme  S.prog 'piano' | 'dance' | 'gym', chosen in the books. Its place is a row of HTX.U like any thing (pgpiano, pgdance, pggym; f.virt = no item of its own), so guests go there as to the sauna: piano = a pianist comes and plays on the lot's piano, they listen and clap;
            dance = to the lot's jukebox, radio or record player; gym = a trainer on open ground, all to one count. HTX.evening finds the places while the lot is surveyed, HTX.prog brings the pianist or trainer (V.pgN) and sends him home.
   Trolley  (bgtrolley) the bellhop fetches it, takes every suitcase that waits at the desk, leaves it before each door and brings it back: N.trl = the place at work it belongs to, N.trm = what he pushes. */
{
const V3=THREE.Vector3,cl=BZV.cl,rnd=BZV.rnd,K=BZV.K.hotel,H=BZV.H,ME=BZV.ME,PI=Math.PI,U=HTX.U,first=!HTX.live8;HTX.live8=1;const{pick,up}=HTX,sk=()=>typeof skillHas!=='function'||skillHas('k4');
/* ================= classes ================= */
const CN=HTX.CN=['Single','Double','Suite'];HTX.CK=[1,1.04,1.08];
HTX.cls=m=>{const h=m.has||{},d=h.wide||(m.beds||[]).length>1;return!d?0:h.wc&&h.wash&&h.seat&&(h.size||(m.hth||[]).length)?2:1;};
HTX.ck=m=>sk()?HTX.CK[HTX.cls(m)]:1;
/* which one he wants */const want=N=>{if(N.wcl==null)N.wcl=N.spc?2:N.rich>1.2?2:[0,0,0,0,0,1,1,1,1,2][Math.floor(Math.random()*10)];return N.wcl;};HTX.want=want;
HTX.order=(V,N,F)=>{if(!sk()||N.spc||F.length<2)return F;const w=want(N),d=m=>{const c=HTX.cls(m);return c===w?0:c>w?1+.1*c:2+w-c;};return F.slice().sort((a,b)=>d(a)-d(b)||b.m-a.m);};
/* what he thinks of it when he sees it */const seen=(N,m)=>{if(N.wseen||!sk()||N.spc)return;N.wseen=1;const c=HTX.cls(m),w=want(N);N.hx=(N.hx||0)+(c===w?.02:c>w?.03:-.03);if(c>=w)BZH.bub(N,'star',1.4);};
/* ================= another night ================= */
HTX.again=(V,N,m,nt,h,t)=>{if(!sk()||N.notes||N.spc||N.kid||N.cross||V.bye||m.off||nt>=2)return false;const c=.34+.42*m.m+.16*V.nice+h+Math.min(.10,N.hx||0);if(HTX.stay!=null?!HTX.stay:c<.62||Math.random()>.22+.5*(c-.62))return false;
 N.nights=(N.nights||0)+1;N.wake=Math.random()<.34?1:0;N.awake=0;N.hd=null;const D=bzSave('hotel').day;D.ln=(D.ln||0)+1;BZH.bub(N,'heart',1.6);t.length=0;for(const k of['tv','seat','wash'])if(t.length<2&&(k==='seat'?m.chair||m.use.seat:m.use[k])&&Math.random()<.5)t.push(k);return true;};
/* the bill: every further night at half price, and a part of what he spent in the house comes off */
HTX.due=(V,N,m,d)=>d*(1+.5*(N.nights||0))-Math.min(.5*(N.hp||0),.12*d);
/* ================= the programme ================= */
const PG=HTX.PG={piano:{n:'Piano',t:'pgpiano',need:'Needs a piano on the lot'},dance:{n:'Dance',t:'pgdance',need:'Needs a jukebox, radio or record player on the lot'},gym:{n:'Exercise',t:'pggym',need:'Needs open ground on the lot, 4 × 4 m'}},MUS=['jukebox','recplayer','radio'];
const lq=(q,x,z)=>q.o.localToWorld(new V3(x,0,z));
HTX.evening=function*(W,Q,room,F){const A={};for(const q of Q.items){if(room.has(q.k))continue;const t=q.r.type;if(t==='piano'&&!A.piano)A.piano=q;else if(MUS.includes(t)&&(!A.dance||MUS.indexOf(t)<MUS.indexOf(A.dance.r.type)))A.dance=q;}
  const row=(k,q,L,x)=>{F.push({key:'pg|'+k,k:q?q.k:'',t:PG[k].t,virt:1,l:q?q.l:0,p:(q?q.p:L[0].p).clone(),r:q&&q.r,o:q&&q.o,m:null,slots:L.map(s=>({s})),sv:null,off:0,pg:k,...x});};
  /* round it, looking at it */const ring=(q,R0,A0,n,look)=>{const L=[];for(const r of R0)for(const a of A0){if(L.length>=n)break;const p=lq(q,Math.sin(a)*r,look+Math.cos(a)*r),[X,Z]=Q.xzl(Q.F,p,q.l),e=Q.near(Q.GL[q.l],X,Z,.34,(x,z)=>Q.busy(x,z,q.l,.72));if(e)L.push(Q.use(Q.spot(e[0],e[1],lq(q,0,look),q.l)));}return L;};
  if(A.piano&&Q.GL[A.piano.l]){const q=A.piano,g=MUI.piano[styOf(q.r).id]||MUI.piano.grand,s=q.r.sz||1,st=Q.use(Q.any(q,[0],0,.8)||Q.any(q,[2,3],.3,.8));if(st){const p=q.o.localToWorld(new V3(0,.47*s,g.sz*s)),f=lq(q,0,0).sub(lq(q,0,g.sz*s)),u=p.clone().normalize();f.addScaledVector(u,-f.dot(u)).normalize();const L=ring(q,[1.75,2.45],[0,-.62,.62,-1.24,1.24,-1.85,1.85],6,g.sz*s*.6);if(L.length)row('piano',q,L,{who:{p,f,up:new V3(0,1,0).transformDirection(q.o.matrixWorld),l:q.l,at:Q.id,s:st,kind:'chair'}});}yield;}
  if(A.dance&&Q.GL[A.dance.l]){const q=A.dance,b=footBox(q.r),L=ring(q,[1.25,2.15,3.0],[0,-.55,.55,-1.1,1.1],6,b.z1);if(L.length>1)row('dance',q,L,{});yield;}
  /* open ground for six in two rows and a trainer before them, outside the house */{const G=Q.GL[0],ok=(x,z)=>{const e=Q.near(G,x,z,.30,(u,v)=>Q.busy(u,v,0,.55));return e&&Math.hypot(e[0]-x,e[1]-z)<.31?e:null;},cx=Math.max(0,Q.hw-1.6),cz=Math.max(0,Q.hh-1.6);let b=null,n=0;
   for(let x=-cx;x<=cx+.01&&!b;x+=.8){for(let z=-cz;z<=cz+.01&&!b;z+=.8)for(const[ax,az]of[[1,0],[0,1]]){const pt=(i,j)=>[x+ax*i*1.12+az*j*1.25,z+az*i*1.12+ax*j*1.25],P=[];let g=1;for(const j of[.15,-.85])for(const i of[-1,0,1]){const[u,v]=pt(i,j),e=ok(u,v);if(!e){g=0;break;}P.push(e);if(!g)break;}if(!g||P.length<6)continue;const c=ok(...pt(0,1.35));if(!c)continue;const cells=rmCells(Q.id,x/T+Q.F.w/2,z/T+Q.F.h/2,0);if(cells)continue;b=[P,c];break;}if(++n%4===0)yield;}
   if(b){const c=Q.flat(Q.G,b[1][0],b[1][1],0),mid=b[0][1],L=b[0].map(e=>Q.use(Q.spot(e[0],e[1],c,0))),w=Q.use(Q.spot(b[1][0],b[1][1],Q.flat(Q.G,mid[0],mid[1],0),0));row('gym',null,L,{who:{s:w}});}}};
const cur=HTX.cur=V=>{const S=bzSave('hotel'),k=S.prog;return k&&PG[k]&&sk()&&(V.fs||[]).find(f=>f.pg===k&&!f.off)||null;},is=(V,k)=>{const f=V.pgF;return!!(f&&!f.off&&f.pg===k&&(k==='dance'||V.pgN&&V.pgN.pgo));};
const clap=function*(V,N,f,s){yield{wait:rnd(1.6,2.4),pose:'clap',f:s.s.f};if(!V.pgC||V.t-V.pgC>5){V.pgC=V.t;EAR.cue('htClap',f.p,18);}};
Object.assign(U,{
 pgpiano:{n:'Piano',at:'listening to the piano',ev:V=>is(V,'piano')?5:0,mo:V=>is(V,'piano')?.8:0,pay:.022,hx:.035,*use(V,N,m,f,s,bad){const T=rnd(9,13),k=N.i%3;let t=0;yield{wait:T,pose:'look',f:s.s.f,each:dt=>{t+=dt;const c=(t*.13+k*.3)%1;N.pose=c<.35?'look':c<.65?'hips':'wait';if(bad())N.cmd.wait=0;}};if(bad())return 0;yield*clap(V,N,f,s);pay_(V,N,m,f);return 1;}},
 pgdance:{n:'Dance',at:'dancing',ev:V=>is(V,'dance')?5:0,mo:.0,pay:.02,hx:.035,*use(V,N,m,f,s,bad){const T=rnd(10,14),e=V.t+T,d=new V3();let a=rnd(0,6);s.in=1;yield{f:s.s.f,pose:'dance',until:dt=>{a+=dt*1.5;const u=s.s.p.clone().normalize();N.f.copy(s.s.f).applyAxisAngle(u,Math.sin(a)*1.1);N.cmd.f=N.f;return V.t>e||bad();}};s.in=0;if(bad())return 0;pay_(V,N,m,f);yield{wait:1.2,pose:'brow'};return 1;}},
 pggym:{n:'Exercise',at:'doing exercises',ev:V=>is(V,'gym')?.6:0,mo:V=>is(V,'gym')?6:0,pay:.018,hx:.03,*use(V,N,m,f,s,bad){N.hgo=f.slots.indexOf(s);const e=V.t+rnd(11,15);s.in=1;yield{f:s.s.f,pose:'htgym',until:()=>V.t>e||bad()};s.in=0;if(bad())return 0;pay_(V,N,m,f);yield{wait:1.3,pose:'brow'};return 1;}}});
const pay_=(V,N,m,f)=>HTX.pay(V,N,m,f);
/* who plays, who shows how */
const hire=(V,f)=>{const o=V.outs[Math.random()*V.outs.length|0]||f.who.s,g=f.pg==='gym',N=BZV.person(V,{role:'prog',staff:1,on:true,kid:0,sp:1.7});N.fl=(N.fl&~1)|2;BZV.mine(()=>pplDress(N,g?'dish':'waiter'));if(g){N.hat=0;N.str=1;N.slv=.20;N.trs=.5;N.cols=N.cols.slice();N.cols[1]=0xfdf6e2;N.cols[4]=N.cols[7]=0xd8302a;N.cols[2]=0x24304a;N.fx=PPF.beard;}if(N.sc<.92)N.sc=1;N.sc0=N.sc;N.fd=0;N.p.copy(o.p);N.y=N.p.length()-R;N.f.copy(o.f);N.pgf=f;N.g=play(V,N,f);return N;};
const play=function*(V,N,f){const w=f.who;yield{go:w.s};if(f.pg==='gym'){let z=3;N.pgo=1;for(;;){const L=f.slots.some(s=>s.in);yield{wait:1.0,pose:L?'htgym':'hips',f:w.s.f};if((z-=1)<0&&!L){z=rnd(6,10);yield{wait:1.6,pose:'wave',f:w.s.f};}}}
  for(;;){yield{sit:w,wait:1e6,pose:'htpno',each:()=>{if((N.sq||0)>.9)N.pgo=1;}};yield{wait:1};}};
const home=(V,N)=>{if(!N||N.gone||N.fout)return;N.pgo=0;N.hq=null;N.g=(function*(){yield{wait:.5,pose:'greet'};const L=V.outs,s=L.length&&L[Math.random()*L.length|0];if(s&&!V.gone)yield{go:s};N.fout=1;const e=BZV.t+1.5;yield{until:()=>N.fd<=.03||BZV.t>e};})();if(N.cmd&&N.cmd.sit&&(N.sq||0)>0)N.cmd.wait=0;else N.cmd=null;};
/* Bolon's own pianist has the waltz (13n9) */const tune=()=>/bolon/i.test(here())?'inkreel':'vals';
HTX.prog=(V,dt)=>{const S=bzSave('hotel'),f=S.open&&!V.miss.length&&!V.bye?cur(V):null;
  /* the place moved, or another programme */const N=V.pgN,mv=f&&V.pgF===f&&V.pgP&&f.who&&f.who.s.p.distanceTo(V.pgP)>.12;if(V.pgF!==f||mv||N&&(N.gone||N.fout)){if(N)home(V,N);V.pgN=null;V.pgF=f;V.pgP=f&&f.who?f.who.s.p.clone():null;if(f&&f.who)V.pgN=hire(V,f);}
  const p=ME&&BZV.me(),on=f&&f.pg==='piano'&&V.pgN&&V.pgN.pgo&&(V.pgN.sq||0)>.9;if(on){V.pgS=tune();tunePlay(V.pgS,hearK(f.p,24)*.75);}else if(V.pgS){tunePlay(V.pgS,0);V.pgS=null;}
  /* the jukebox goes on by itself while they dance and he can hear it */if(f&&f.pg==='dance'&&p&&(V.pgT=(V.pgT||0)-dt)<0){V.pgT=2.5;const r=state.items[f.k];if(r&&!JB.play&&f.slots.some(s=>s.in)&&p.distanceTo(f.p)<13)try{jbPlay(r);V.pgJ=1;}catch(e){}}};
HTX.progStop=V=>{if(V.pgS)tunePlay(V.pgS,0);V.pgS=V.pgN=V.pgF=null;for(const N of BZV.C?BZV.C.L:[])if(N.V===V)trOff(N);};
/* ================= the luggage trolley ================= */
const _p=new V3(),_f=new V3(),_u=new V3(),_x=new V3(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),one=new V3(1,1,1);
/* where bags stand on it: past what is on it already (x along it, y, z) */const ON=[[-.02,1.02,0],[.02,1.46,0]];
U.bgtrolley={n:'Luggage trolley',staff:1,slots(q,Q,f){f.sv=Q.use(Q.any(q,[3,2,0,1],0,.8));},
 /* every suitcase that waits goes along */jobs(V,f,L){for(const j of L)if(/^lg/.test(j.id)&&!j.tl){j.tl=1;const f0=j.fin;j.fin=x=>{f0(x);if(x===ME||x.trl!==f)return;x.hold=null;let n=1;for(const b of V.lug)if(b.st==='desk'&&!b.who&&n<4){n++;b.who=x;b.st='up';b.t1=V.t;}for(const b of V.lug)if(b.st==='desk')V.jobs.delete('lg'+b.n);V.sc=0;};}
  /* the next one is his turn as soon as one is put down */for(const j of L)if(/^lp/.test(j.id)&&!j.tl&&j.only&&j.only!==ME&&j.only.trl===f){j.tl=1;const w=j.only,f0=j.fin;j.fin=x=>{f0(x);const b=V.lug.find(b=>b.who===w&&b.st==='up');if(b){w.load={b};V.sc=0;}};}},
 late(){}};
function trOff(N){const f=N.trl;if(f){f.tw=null;const o=objs.items.get(f.k);if(o)o.visible=true;}if(N.trm){N.trm.removeFromParent();N.trm=null;}N.trl=N.trA=null;}
if(first){const p0=K.pre;K.pre=function*(V,N,b){if(N.role!=='bell'){yield*p0(V,N,b);return;}const lg=b&&/^l[gp]/.test(b.id),f=N.trl;
   if(f&&(f.off||!f.sv||!state.items[f.k]))trOff(N);
   else if(f){const m=N.trA;/* back to it first: it stands before the last door */if(m&&m.do&&!m.off){if(N.p.distanceTo(m.do.p)>.45)yield{go:m.do};N.trA=null;}
    if(!lg){yield{go:f.sv};yield{wait:.4,pose:'put',f:f.sv.f};trOff(N);N.hold=null;}}
   else if(lg&&/^lg/.test(b.id)){const f=(V.fs||[]).find(f=>f.t==='bgtrolley'&&!f.off&&!f.tw&&f.sv&&!f.m);if(f&&(V.lug.filter(q=>q.st==='desk').length>1||V.t-(b.t0||0)<30)){f.tw=N;yield{go:f.sv};if(!f.off&&objs.items.get(f.k)&&!V.gone){N.trl=f;yield{wait:.5,pose:'take',f:f.sv.f};}else f.tw=null;}}
   /* before the door it stays, he goes in with the bags in his arms */if(N.trl&&b&&/^lp/.test(b.id)){const q=V.lug.find(q=>'lp'+q.n===b.id),m=q&&q.m;if(m&&m.do&&!m.off){yield{go:m.do};N.trA=m;yield{wait:.7,pose:'take',f:m.do.f};N.hold='tub';}}};
 const l0=K.lost;K.lost=function(V,N){if(N.trl)trOff(N);l0(V,N);};}
/* it goes before him; the bags ride on it. After the people were posed (HSV.tick) */
HTX.push=dt=>{for(const N of BZV.C?BZV.C.L:[]){const f=N.trl;if(!f)continue;const V=N.V,o=objs.items.get(f.k);if(!V||V.gone||N.gone||N.fout||!o||f.off){trOff(N);continue;}if(!N.trm){N.trm=o.clone(true);N.trm.traverse(c=>{c.raycast=()=>{};});N.trm.visible=true;BZV.root.add(N.trm);N.tf=N.f.clone();N.tp=N.p.clone();N.tl=0;}
   o.visible=false;const T=N.trm,L=V.lev?V.lev(N.p):0,s=(state.items[f.k]||{}).sz||1;if(!N.trA){_u.copy(N.p).normalize();N.tf.lerp(N.f,1-Math.exp(-7*dt)).addScaledVector(_u,-N.tf.dot(_u)).normalize();N.tp.copy(N.p).addScaledVector(N.tf,.62*s+.30).setLength(N.p.length());N.tl=L;if(!N.stair)N.hold='cart';}
   const vis=!(N.stair&&!N.trA)&&(fp||showAll||!V.gr||V.gr.lv.length<2||(N.tl||0)<=lvl);T.visible=vis;/* its long side runs ahead */_u.copy(V.F.c).normalize();_x.copy(N.tf).addScaledVector(_u,-N.tf.dot(_u)).normalize();_f.crossVectors(_x,_u);T.position.copy(N.tp);T.quaternion.setFromRotationMatrix(_m.makeBasis(_x,_u,_f));
   let i=0;for(const b of V.lug)if(b.who===N){if(N.trA&&N.load&&N.load.b===b)continue;const e=ON[Math.min(i,1)],k=i++;_p.copy(N.tp).addScaledVector(_x,e[0]*s+(k>1?.3:0)).addScaledVector(_u,(TOP[styOf(state.items[f.k]).id]||.30)*s+(k%2)*.44).addScaledVector(_f,k>1?-.12:0);b.o.visible=vis;b.o.matrix.compose(_p,_q.setFromRotationMatrix(_m.makeBasis(_x,_u,_f)),one);b.o.matrixWorldNeedsUpdate=true;}
   if(N.v>.3&&!N.trA&&N.p.distanceTo(camera.position)<9&&(N.cr=(N.cr||0)-dt)<0){N.cr=1.1;EAR.cue('htBelt',N.tp,9,{g:.5});}}};
/* how high the bags stand on each trolley */const TOP={cage:.95,sack:1.0,wagon:.95,arch:.95};HTX.TOP=TOP;
/* ================= the books ================= */
const sv=BZV.svg,P=(d,c)=>`<path d="${d}"${c?` fill="${c}"`:''}/>`,IC=HTX.IC={htkey:BZV.IC.key,htcon:BZV.IC.htmap,htphone:BZV.IC.phone,htshoe:BZV.IC.htshoe,htbuf:BZV.IC.htfood,htbar:BZV.IC.htbar,htmass:BZV.IC.hthand,htbarb:BZV.IC.htsci,htwash:BZV.IC.htwash,bgtrolley:BZV.IC.bag,
 htcof:sv(P('M6 10h13v9c0 3-2 5-5 5h-3c-3 0-5-2-5-5Z','#fff')+P('M19 12h3c3 0 3 7 0 7h-3','none')+P('M9 7c-1-2 2-2 1-4M14 7c-1-2 2-2 1-4','none')+P('M7 13h11v5H7Z','#8a4a26')),
 htmini:sv(P('M6 3h16v22H6Z','#a8d8f0')+P('M11 21v-7l1-2V9h3v3l1 2v7Z','#5fae5a')+P('M6 7h16','none')),
 htsauna:sv(P('M4 21h20v4H4Z','#c8743a')+P('M7 21c0-4 3-3 3-6h8c0 3 3 2 3 6Z','#8a8f9c')+P('M10 12c-2-3 2-4 0-8M15 12c-2-3 2-4 0-8M20 12c-2-3 2-4 0-8','none')),
 httub:sv(P('M3 13h22l-2 10H5Z','#c8743a')+P('M4 13c3-3 5 2 8-1s6 3 12 1v3H4Z','#5fb8e0')+'<circle cx="10" cy="7" r="2.200" fill="#fff"/><circle cx="17" cy="5" r="1.800" fill="#fff"/><circle cx="19" cy="9" r="1.500" fill="#fff"/>'),
 httread:sv(P('M3 21h17l5 3H3Z','#4a4a58')+P('M20 21 23 6h-5','none')+'<circle cx="11" cy="5" r="2.500" fill="#f6c95a"/>'+P('M11 8l-1 6 4 2-1 4M10 14l-4 4M8 10l3-1 4 2','none')),
 htbag:sv(P('M14 2v4','none')+P('M9 6h10l1 15c0 5-12 5-12 0Z','#d8402c')+P('M8.500 13h11','none')),
 htlift:sv(P('M8 14h12','none')+P('M5 7h4v14H5ZM19 7h4v14h-4Z','#4a4a58')+P('M2 11h3v6H2ZM23 11h3v6h-3Z','#8a8f9c')),
 bglounge:sv(P('M3 16h13l7-9','none')+P('M3 15h13l6-8 2 2-7 9H3Z','#e8a52c')+P('M6 18v5M16 18v5','none')+'<circle cx="7" cy="7" r="3" fill="#ffd84a"/>'),
 vend:sv(P('M6 3h16v22H6Z','#d8402c')+P('M9 6h7v11H9Z','#a8d8f0')+P('M9 20h10v3H9Z','#4a4a58')+P('M19 7v5','none')),
 pgpiano:sv(P('M4 6h20v17H4Z','#4a3024')+P('M4 14h20v5H4Z','#fff')+P('M8 14v3M12 14v3M16 14v3M20 14v3','none')),pgdance:sv(P('M10 21V6l12-3v14','none')+'<ellipse cx="7" cy="21" rx="3.500" ry="2.800" fill="#d8302a"/><ellipse cx="19" cy="17.500" rx="3.500" ry="2.800" fill="#d8302a"/>'),pggym:sv('<circle cx="14" cy="6" r="3" fill="#f6c95a"/>'+P('M14 9v8M14 11 6 5M14 11l8-6M14 17l-6 8M14 17l6 8','none'))};IC.xvend=IC.vend;
const nm=t=>ITEM_BY[t]?ITEM_BY[t].name:U[t].n;
HTX.books=(V,S)=>{const D=S.day.ht||{},F=(V.fs||[]).filter(f=>!f.off),M=new Map();for(const f of F){if(f.pg)continue;const e=M.get(f.t)||{n:0,L:[]};e.n++;e.L.push(f);M.set(f.t,e);}
  let sum=0;for(const k in D)sum+=D[k][1];const bell=HTX.serveable(V),why=(t,e)=>{const u=U[t],f=e.L.find(f=>!f.shut&&(!u.sv||f.sv))||e.L[0];if(t==='htkey')return'Check-out twice as quick';if(t==='htwash')return e.L.some(f=>f.n>0)?`Clean linen for ${e.L.reduce((a,f)=>a+Math.max(0,f.n||0),0)} · beds twice as quick`:'Linen to wash';if(t==='bgtrolley')return'Up to 4 guests\' suitcases at once';if(f.shut||u.sv&&!f.sv)return'<span class="lo">No room beside it</span>';if(u.sv&&!bell)return'<span class="lo">Needs a bellhop</span>';const d=D[t]||[0,0],lo=u.food||t==='htmini'?e.L.filter(f=>f.n!=null).reduce((a,f)=>a+f.n,0):null,r=[...new Set(e.L.filter(f=>f.m).map(f=>H.name(V,f.m)))];return`${d[0]} ${d[0]===1?'guest':'guests'} today${lo!=null&&t!=='htcof'?` · ${lo} left`:''}${r.length?' · '+esc(r.slice(0,2).join(', '))+(r.length>2?' …':''):''}`;};
  const rows=[...M].sort((a,b)=>((D[b[0]]||[0,0])[1])-((D[a[0]]||[0,0])[1])).map(([t,e])=>`<div class="bzR"><i>${IC[t]||BZV.IC.star}</i><span>${esc(nm(t))}${e.n>1?' × '+e.n:''}<small>${why(t,e)}</small></span>${U[t].staff?'':`<b>${BZV.pTxt((D[t]||[0,0])[1])}</b>`}</div>`).join('');
  const pg=Object.keys(PG).map(k=>{const f=(V.fs||[]).find(f=>f.pg===k&&!f.off),on=S.prog===k,d=D[PG[k].t]||[0,0];return`<div class="bzR"><i>${IC[PG[k].t]}</i><span>${PG[k].n}<small>${f?d[0]?`${d[0]} ${d[0]===1?'guest':'guests'} today · ${BZV.pTxt(d[1])}`:'Ready':`<span class="lo">${PG[k].need}</span>`}</small></span><button class="bzS${on?' on':''}" data-f="k:prog:${k}" aria-pressed="${on}">${on?'On':'Off'}</button></div>`;}).join('');
  return(M.size?`<h3>For guests<small>${BZV.pTxt(sum)} today${S.day.ln?` · ${S.day.ln} stayed longer`:''}</small></h3><div class="rsM">${rows}</div>`:'')+(sk()?`<h3>Programme</h3><div class="rsM">${pg}</div>`:'');};
HTX.click=(V,f)=>{const[a,k]=f.split(':');if(a!=='prog'||!PG[k]||!sk())return;const S=bzSave('hotel');if(S.prog===k)delete S.prog;else S.prog=k;cue('pin');BZV.store();};
/* the class of a room, for the books (13n5fb3) */HTX.clN=m=>sk()?CN[HTX.cls(m)]+' · ':'';
if(first){const b0=K.books;K.books=function(V,S){return b0(V,S)+HTX.books(V,S);};const c0=K.click;K.click=function(V,f){if(c0)c0(V,f);HTX.click(V,f);};
 /* what room he asks for, at the desk */const j0=K.jobs;K.jobs=V=>{const L=j0(V);if(sk())for(const j of L)if(j.k==='key'&&j.N&&!j.N.spc)j.sub=(j.sub||'')+' · '+CN[want(j.N)];return L;};
 const g0=K.guest;K.guest=function*(V,N){const it=g0(V,N);let v,r;for(;;){r=it.next(v);if(r.done)return r.value;{const m=N.rm;if(!N.wseen&&m&&m.st===1&&m.N===N&&N.item!==6&&m.di&&N.p.distanceTo(m.di.p)<1.2)seen(N,m);}v=yield r.value;}};
 /* a right click by the player: they move and sound, nothing is given */let pk=0;const b1=bzTick;bzTick=function(dt){b1(dt);if(BZV.C&&BZV.C.L.length)safe(HTX.push,dt);if(!pk&&typeof POKE!=='undefined'&&POKE){pk=1;HTX.pokes();}if(HTX.pkL&&HTX.pkL.length)HTX.pkL=HTX.pkL.filter(q=>{const o=objs.items.get(q.k),h=o&&o.userData.ht;if((q.t-=dt)>0&&h){h[q.f]=q.v==null?1:q.v(1-q.t/q.T);return true;}if(h)h[q.f]=0;return false;});};}
const poke=(k,f,T,c,v)=>{(HTX.pkL=HTX.pkL||[]).push({k,f,t:T,T,v});if(c)cue(c);return false;};
HTX.pokes=()=>{Object.assign(POKE,{htkey:['Take a key','',[],q=>{const H=q.o.userData.ht;if(H)H.hit=0;cue('htKey');return false;}],htcon:['Ring','',[],q=>poke(q.k,'on',2.4,'htBell')],htphone:['Dial','',[],q=>poke(q.k,'on',3,'htDial')],htbuf:['Lift the lids','',[],q=>poke(q.k,'on',2.6,'htLid')],htcof:['Let off steam','',[],q=>poke(q.k,'on',2.4,'htSteam')],
  htmini:['Look inside','',[],q=>poke(q.k,'on',2.6,'htOpen')],htmass:['Pat','jelly',[],()=>{cue('htKnead');}],httread:['Switch on','',[],q=>poke(q.k,'on',5,'htBelt')],htbag:['Punch','',[],q=>{const H=q.o.userData.ht;if(H)H.hit=0;cue('htHit');return false;}],htlift:['Lift','',[],q=>poke(q.k,'u',4.6,'htBar',k=>HTX.lift(k*4.6))],htwash:['Switch on','',[],q=>poke(q.k,'on',5,'htDrum')],httub:['Bubbles','',[],q=>poke(q.k,'on',5,'htBub')],htsauna:['Open','',[],q=>poke(q.k,'d',2.4,'htOpen')]});};
}
