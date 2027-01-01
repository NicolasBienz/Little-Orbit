/* ---------- playing with friends: the Depths together (13zy-co-9out-6deep) ---------- after 9out-4maze (the monsters) and 5rooms (mini boss 'd', mimics); alone it is 13h4 to 13h9
   All are in the same layer: above ground, or on the same floor of the same run. M = that, as the host says it ('md'): {n the run's number, k 1 below / 0 above, w brought home, d depth, seed, ord, tw, pk relics to start, t0}. Every game does what M says as soon as it can (follow), so who comes late or was away gets there too.
   Each has his OWN run (MZRD.run: bag, relics, offers, what it pays), only seed, places and twist are the same; r.cn = M.n; r.co = it isn't the run of his own save, which stays untouched.
   Going on: whoever uses the Hatch says where he'd like to go ('mv'); from then on 30 s, at once when all have said it (or stand at the hatch above). Most votes count, then the host's.
   A floor is built from the seed in every game (riddles, mimics, places the same). Shared, 'mf' {o doors open, k the key is found, h the hall}: whoever opens, finds or breaks says it ('me'). Chests, urns, riddles, shrines, people: each has his own. Traps run by the host's clock.
   Down: he lies 8 s, gets up at the start of the floor (in the hall while they fight there); his bag stays where he fell, his relics don't. All down at the same time: the run is over, as alone.
   Monsters: the 'x' of put (what a job adds: shield, lantern, a guardian's health and what he does). What flies or spreads (goo, spots, rings) is told ('mx') and tested in every game against its own player. +35 % health a further player, guardians and the mini boss +60 %. Test: tools/friends/out.py mzdeep, mzhall */
Object.assign(COMZ,{deepM:[],ign:false,xput:()=>0,xclean:()=>0,xset(){},xstep(){},lay:()=>0});
{
const V3=THREE.Vector3,C=CO.C,{num,int,obj}=C,rnd=Math.round,LATE=170,_a=new V3(),_b=new V3(),fin=x=>typeof x==='number'&&isFinite(x),vec=(a,n=3)=>Array.isArray(a)&&a.length===n&&a.every(fin);
const safely=(f,...a)=>{try{return f(...a);}catch(e){console.error('friends deep',e);}},host=()=>COMZ.on&&!COMZ.g,mine=()=>COMZ.g?CO.id:'h',FR=()=>COMZ.fr(),name=id=>id==='h'?CO.host&&CO.host.n||'Your friend':CO.P.get(id)?.n||'Your friend';
const lucky=(s,f)=>{const m=Math.random,r=mzRand(s>>>0);r();r();Math.random=r;try{return f();}finally{Math.random=m;}};
let M=null,num0=0,own=0/* 1: the old code's own way, for me */,V=null/* the vote */,FS=null,later=[];
const lay=COMZ.lay=()=>MZRD.on&&MZRD.F&&MZRD.run&&MZRD.run.cn?MZRD.run.cn*100+MZRD.F.d:0,co=()=>COMZ.on&&MZRD.on&&!!MZRD.run&&!!MZRD.run.cn,pay=b=>{b={...b};for(const k in b)if(!(b[k]>0))delete b[k];if(Object.keys(b).length)lootGive(b);};
const alone=f=>{own=1;try{return f();}finally{own=0;}};
/* ================= where we all are ================= */
const say=()=>CO.send('md',M,{all:1}),PK=d=>Math.floor((d-1)*.7);let told='';
const cleanM=d=>{d=obj(d);if(!d)return null;const ord=Array.isArray(d.ord)&&d.ord.length===5&&d.ord.every(i=>Number.isInteger(i)&&i>=0&&i<5)?d.ord.slice():null;return{n:int(d.n,1,1e6),k:d.k?1:0,w:d.w?1:0,d:int(d.d,1,60),seed:int(d.seed,0,4294967295),ord,tw:typeof d.tw==='string'&&Object.hasOwn(MZRN.TW,d.tw)?d.tw:null,pk:int(d.pk,0,45),d0:int(d.d0,1,60),t0:num(d.t0,0,1e14)};};
CO.kind('md',{from:'host',clean:cleanM,do:d=>{M=d;V=null;}});
CO.kind('ma',{from:'guest',clean:d=>int(d,0,1e9),do:(d,by)=>{const q=COF.PL.get(by);if(q)q.lay=d;if(host()){/* there he is: how it stands on this floor */if(M)CO.send('md',M,{to:by});if(FS&&d===lay()&&d)CO.send('mf',pack(),{to:by});}}});
/* my game does what M says */let wait=0,mylay=-1;
const follow=dt=>{const r=MZRD.run;if(host()){/* he was below already, by himself, when the first friend came */if(MZRD.on&&r&&!r.cn){M={n:++num0,k:1,w:0,d:r.d,d0:r.n0||r.d,seed:r.seed,ord:r.ord||null,tw:r.tw||null,pk:0,t0:rnd(CO.now()-MZRD.t*1000)};r.cn=M.n;floorNew();MZRD.F.doors.forEach(D=>{if(D.open&&D.k!=='move'&&D.k!=='grate')FS.o.add(D.i);});const H=MZRN.hall();if(H){FS.h=H.st;if(H.B&&!H.B.coK)COMZ.tie(H.B,'d');}say();}
   const k=JSON.stringify(M)+[...COT.L.keys()].join();if(M&&k!==told){told=k;say();}}
 else{const l=lay();if(l!==mylay||(wait-=dt)<0){mylay=l;wait=4;CO.send('ma',l);}}
 if(!M||MZRD.tr||flight||LND.on||!fp||fp.inRocket)return;
 if(!M.k){if(MZRD.on&&r&&r.cn){if(VIT.down&&!M.w)return;/* he gets up above, see hpWake */MZRN.shut();alone(()=>M.w?MZRN.home():MZRN.quit());}return;}
 if(!r||r.cn!==M.n||!MZRD.on){if(VIT.down)return;MZRN.shut();const s=MZRN.S(),nx=s.nx,ls=s.ls,pk=/* who comes later has a relic for every floor he wasn't there */M.pk+Math.max(0,M.d-M.d0);alone(()=>MZRN.start({d:M.d,x:{co:1,cn:M.n,seed:M.seed,ord:M.ord,tw:M.tw,pick:pk}}));if(!host()){s.nx=nx;s.ls=ls;}return;}
 if(r.d<M.d){MZRN.shut();/* who wasn't at the hatch gets what the floor gives all the same */if(!r.offer||r.offer.d!==r.d){r.offer={d:r.d,L:MZRN.draw(3),got:null,re:0};if(MZRN.onHatch)MZRN.onHatch(r);}if(!r.offer.got&&r.offer.L[0]){r.offer.got=r.offer.L[0];MZRN.addRel(r.offer.L[0]);}r.d=M.d-1;if(VIT.down){VIT.down=null;const e=$('iris');if(e)e.hidden=true;NEED.trip=null;profile.hp=Math.max(profile.hp||0,rnd(hpMax()*.5));}alone(()=>MZRN.next(M.tw));}};
/* ================= the vote ================= */
const cleanV=d=>Array.isArray(d)&&['down','deep','home'].includes(d[0])?[d[0],int(d[1],1,60),typeof d[2]==='string'&&Object.hasOwn(MZRN.TW,d[2])?d[2]:null]:null;
const vote=(id,v)=>{if(!host())return;if(MZRD.on!==(v[0]!=='down'))return;if(!V){V={t:CO.now()+30000,m:new Map()};}V.m.set(id,v);V.s='';};
const choose=v=>{if(COMZ.g)CO.send('mv',v);else vote('h',v);cue('open');};
CO.kind('mv',{from:'guest',clean:cleanV,do:(d,by)=>vote(by,d)});
/* what everybody sees of it: [seconds, [[who, what, depth, twist]..]] */let see=null;
CO.kind('mw2',{from:'host',clean:d=>d===0?0:Array.isArray(d)&&fin(d[0])&&Array.isArray(d[1])&&d[1].length<9?[num(d[0],0,1e14),d[1].filter(q=>Array.isArray(q)&&/^[h1-7]$/.test(q[0])).map(q=>[q[0],q[1]?cleanV(q[1]):null])]:0,do:d=>{see=d||null;}});
const best=()=>{const N=new Map();for(const[id,v]of V.m){const k=v[0]+(v[0]==='down'?v[1]:v[2]||''),o=N.get(k)||{n:0,v};o.n+=1+(id==='h'?.5:0);N.set(k,o);}return[...N.values()].sort((a,b)=>b.n-a.n)[0].v;};
const goOn=v=>{V=null;see=null;CO.send('mw2',0,{all:1});const r=MZRD.run;
 if(v[0]==='down'){const s=MZRN.S(),seed=MZRN.nx(),ord=MZRN.ord(seed);s.nx=null;s.ls=ord?ord[0]:0;M={n:++num0,k:1,w:0,d:v[1],d0:v[1],seed,ord,tw:null,pk:PK(v[1]),t0:CO.now()};}
 else if(v[0]==='home')M={...M,k:0,w:1};else M={...M,d:M.d+1,tw:v[2]};};
const voting=()=>{if(!V)return;const L=[];if(!!MZRD.on===[...V.m.values()].some(v=>v[0]==='down')||MZRD.tr){V=null;see=null;CO.send('mw2',0,{all:1});return;}
 const at=MZRD.on?null:MZRN.hatchAt(),th=p=>at&&p&&_a.copy(p).normalize().multiplyScalar(R).distanceTo(at)<8;let all=true;const m=(id,p,dn)=>{const v=V.m.get(id);L.push([id,v||null]);if(!v&&!th(p)&&!dn)all=false;};m('h',fp&&fp.p,!!VIT.down);for(const id of COT.L.keys()){const q=COF.PL.get(id);m(id,q&&q.p,q&&q.dn);}
 const s=JSON.stringify(L);if(s!==V.s){V.s=s;see=[V.t,L];CO.send('mw2',see,{all:1});}
 /* a breath, so that everybody sees who said what */if(all){V.a=V.a||CO.now()+1200;}else V.a=0;if(CO.now()>=V.t||V.a&&CO.now()>=V.a)goOn(best());};
let el=null,sig='';const WH={home:()=>'Home',down:v=>`Depth ${v[1]}`,deep:v=>v[2]?MZRN.TW[v[2]].n:'Deeper'};
const strip=()=>{const on=see&&COMZ.on&&!MZRD.tr;if(!on){if(el&&!el.hidden)el.hidden=true;sig='';return;}const s=Math.max(0,Math.ceil((see[0]-CO.now())/1000)),k=s+JSON.stringify(see[1]);if(k===sig)return;sig=k;const cut=t=>t.length>14?t.slice(0,13)+'…':t,E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
 if(!el){el=E('div');el.id='coDeep';el.setAttribute('role','status');document.body.appendChild(el);}const f=see[1].map(q=>q[1]).find(Boolean),d=E('div'),p=E('p');d.append(E('h4','',f&&f[0]==='down'?`Down to depth ${f[1]}`:'On from here'),p);for(const[id,v]of see[1])p.append(E('span',v?'ok':'',(id===mine()?'You':cut(name(id)))+(v?' · '+WH[v[0]](v):'')));el.replaceChildren(E('b','',s),d);el.hidden=false;};
{const s0=MZRN.start;MZRN.start=function(o={}){if(own||!COMZ.on)return s0.apply(this,arguments);choose(['down',int(o.d,1,60),null]);};
 const n0=MZRN.next;MZRN.next=function(tw){if(own||!co())return n0.apply(this,arguments);choose(['deep',MZRD.run.d+1,tw||null]);};
 const h0=MZRN.home;MZRN.home=function(){if(own||!co())return h0.apply(this,arguments);choose(['home',MZRD.run.d,null]);};
 /* his own run of before waits till he's alone again: the others begin a new one */const g0=MZRN.gate;MZRN.gate=function(){if(!COMZ.on)return g0.apply(this,arguments);const s=MZRN.S(),r=s.run;s.run=null;try{return g0.apply(this,arguments);}finally{s.run=r;}};}
/* ================= down, up again, out ================= */
{const w0=hpWake;hpWake=function(){const r=MZRD.run;if(!co()||M&&(!M.k||M.n!==r.cn))return w0.apply(this,arguments);MZRD.run=null;try{w0.apply(this,arguments);}finally{MZRD.run=r;}const lost=Object.values(r.bag).some(n=>n>0);r.bag={};profile.hp=rnd(hpMax()*.6);inside();MZRN.hud(1);r.dn=lost?1:2;};
 const t0=hpDownTick;hpDownTick=function(dt){const D=VIT.down,c=D&&co()&&M&&M.k;if(c&&!D.moved&&D.t+dt>.95&&(D.co=(D.co||0)+dt)<8)dt=Math.max(0,.95-D.t);const tt=toast;if(co())toast=t=>{const r=MZRD.run;tt(r&&r.dn===1?'Up again · your bag stayed where you fell':'Up again');};try{t0(dt);}finally{toast=tt;}};}
/* at the start of the floor; with the others while they fight in the hall */
const inside=()=>{const F=MZRD.F,H=MZRN.hall();if(!F)return;if(H&&H.st===1){const a=Math.random()*6.3,m=(F.hall.w>3?3.4:2);MZRN.stand(MZRN.at(H.W,Math.cos(a)*m,Math.sin(a)*m),H.W.o);return;}const c=F.st.cells,p=mzCellDir(c[0],new V3()).add(mzCellDir(c[3]??c[1],new V3())).normalize();MZRN.stand(p.multiplyScalar(R),MZRN.at(F.st.doors[0].c));};
/* he leaves in the middle of it, the line is gone, the host has closed: what's in the bag is his */
const leave=()=>{const r=MZRD.run;if(!MZRD.on||!r||!r.co)return;const b=r.bag;MZRD.tr=null;const f=$('mzrFade');if(f)f.className='';MZRN.shut();r.bag={...b};MZRN.finish(r,true);pay(b);M=null;};
{const f0=startFlight;startFlight=function(){if(state&&state.maze)safely(leave);return f0.apply(this,arguments);};const g0=goMainMenu;goMainMenu=function(){safely(leave);return g0.apply(this,arguments);};const l0=COT.leave;COT.leave=function(){if(COT.in()&&!COT.host()&&!VIT.down)safely(leave);return l0.apply(this,arguments);};}
/* ================= one floor, for all ================= */
const floorNew=()=>{FS={l:lay(),o:new Set(),k:0,u:0,h:0,s:''};},pack=()=>({l:FS.l,o:[...FS.o],k:FS.k,h:FS.h}),told2=()=>{if(!host()||!FS)return;const s=JSON.stringify(pack());if(s!==FS.s){FS.s=s;CO.send('mf',pack(),{all:1});}};
let REMO=0;const remote=f=>{REMO++;try{return f();}finally{REMO--;}},tell=(...a)=>{if(REMO||!co())return;CO.send('me',[lay(),...a]);};
{const r0=MZRN.rooms;MZRN.rooms=F=>{COMZ.deepM=[];const r=MZRD.run;if(!COMZ.on||!r||!r.cn)return r0(F);floorNew();F.used0=new Set(F.used);lucky(F.seed^0x2f6e2b1,()=>r0(F));later=[];
  F.put.forEach((P,i)=>{if(P.go){const g=P.go;P.go=()=>{if(!REMO)tell('r',i);g();};}});const H=MZRN.hall();if(!H)return;if(H.B)COMZ.tie(H.B,'d');
  /* the way in while the gates are down */for(const D of F.hall.doors){if(D.k!=='grate')continue;const o=mzCellDir(D.n,new V3()),p=D.W.o.clone().lerp(o,.45).normalize().multiplyScalar(R);MZRN.add({p,r:2.4,t:()=>COMZ.on&&H.st===1&&fp&&!F.hall.cells.includes(mzCellOf(fp.p))?'Go in':null,use(){if(H.st===1)MZRN.stand(D.W.o.clone().lerp(mzCellDir(D.c,new V3()),.5).normalize().multiplyScalar(R),H.W.o);}});}};
 /* who has been led out, which picture was found: that's in each one's own save, so these have luck of their own and shift nobody else's */
 const own1=(k,seed)=>{const f=MZRN[k];MZRN[k]=(...a)=>{const F=a[a.length-1];return COMZ.on?lucky(F.seed^seed^(typeof a[0]==='number'?a[0]*7919:a[0].c?a[0].c*7919:0),()=>f(...a)):f(...a);};};own1('explorer',0x51);own1('mural',0x52);own1('merchant',0x53);own1('mimic',0x54);
 const t0=MZRN.merchant;MZRN.merchant=F=>{const u=F.used;if(COMZ.on&&F.used0)F.used=F.used0;try{return t0(F);}finally{F.used=u;}};
 const m0=MZRN.mimic;MZRN.mimic=(c,F)=>{const m=m0(c,F);if(COMZ.on&&m)COMZ.deepM.push(m);return m;};
 const o0=MZRN.monsters;MZRN.monsters=F=>{if(!COMZ.g)return o0(F);mzMonClear();MZXM.L=MZ.mons;MZRN.goo.length=0;};
 const d0=MZRN.door;MZRN.door=(i,open,quiet)=>{const D=MZRD.F&&MZRD.F.doors[i],was=D&&D.open;d0(i,open,quiet);if(!co()||!D||!open||was||D.k==='move'||D.k==='grate')return;if(D.k==='key')used();FS.o.add(i);tell('d',i);};
 const c0=MZRN.crack;MZRN.crack=i=>{const D=MZRD.F&&MZRD.F.doors[i],was=D&&D.open;c0(i);if(co()&&D&&!was){FS.o.add(i);tell('d',i);}};
 const k0=MZRN.gotKey;MZRN.gotKey=p=>{if(!co())return k0(p);if(FS.k)return;FS.k=1;k0(p);tell('k');};
 const w0=MZRN.wave;MZRN.wave=(W,n,hall)=>{if(!COMZ.g)return w0(W,n,hall);if(!hall)tell('w',rnd(W.o.x*1e5),rnd(W.o.y*1e5),rnd(W.o.z*1e5),n);};
 let nt=0;const n0=MZRN.noise;MZRN.noise=(p,r)=>{if(!COMZ.g||!MZRD.on)return n0(p,r);const t=performance.now();if(t-nt<220&&r<8)return;nt=t;tell('n',...p.toArray().map(v=>rnd(v*100)),rnd(r*10));};
 const y0=MZRN.by;MZRN.by=E=>{if(!COMZ.on||COMZ.who()===null)y0(E);};const s0=MZRN.shove;MZRN.shove=(...a)=>{if(COMZ.on&&COMZ.who()!==null)return;return s0(...a);};}
/* the one key is used up for all */const used=()=>{if(REMO&&FS.k&&!FS.u&&MZRD.run.key>0){MZRD.run.key--;MZRN.hud(1);}FS.u=1;};
const openD=i=>{const F=MZRD.F,D=F&&F.doors[i];if(!D||D.open||D.k==='move'||D.k==='grate')return;remote(()=>{if(D.k==='crack')MZRN.crack(i);else MZRN.door(i,true);if(D.k==='lever')for(const P of F.put)if(P.door===i&&P.pull)P.pull();});FS.o.add(i);};
const keyF=()=>{if(FS.k)return;const P=MZRD.F.put.find(p=>p.k==='key'),p=P&&P.take?P.take().clone().setLength(R+1.4):_a.copy(fp.p).multiplyScalar(R+2).clone();remote(()=>MZRN.gotKey(p));};
CO.kind('me',{from:'any',pass:1,clean:d=>Array.isArray(d)&&d.length<8&&fin(d[0])&&['d','k','r','w','n'].includes(d[1])&&d.slice(2).every(fin)?d:null,do:(d,by)=>{if(!co()||!FS||d[0]!==lay())return;const x=d[1];
 if(x==='d')openD(int(d[2],0,99));else if(x==='k')keyF();else if(x==='r'){const P=MZRD.F.put[int(d[2],0,199)];if(P&&P.k==='roller'&&P.go)remote(P.go);}
 else if(host()&&x==='w'&&vec(d.slice(2,6),4)){const o=new V3(d[2],d[3],d[4]);if(o.lengthSq()<1e9)return;const q=MZRD.F.room.get(mzCellOf(o.normalize()));if(q&&q.t==='riddle'&&!q.coW){q.coW=1;MZRN.wave(MZRN.mid(q),int(d[5],1,4));}}
 else if(host()&&x==='n'&&vec(d.slice(2,6),4))MZRN.noise(new V3(d[2],d[3],d[4]).multiplyScalar(.01),num(d[5],0,150)/10);}});
let FN=null;CO.kind('mf',{from:'host',clean:d=>{d=obj(d);return d&&Array.isArray(d.o)&&d.o.length<80?{l:int(d.l,0,1e9),o:d.o.map(i=>int(i,0,99)),k:d.k?1:0,h:int(d.h,0,2)}:null;},do:d=>{FN=d;}});
const floorIn=()=>{if(!COMZ.g||!FN||!FS||FN.l!==lay())return;for(const i of FN.o)if(!FS.o.has(i))openD(i);if(FN.k&&!FS.k)keyF();FS.h=FN.h;};
/* ================= the hall that locks ================= */
const inHall=(p,F)=>p&&F.hall.cells.includes(mzCellOf(p));
COMZ.hall=(dt,H,F,grate,won)=>{if(!FS)return;const clear=p=>{for(const D of F.hall.doors)if(_a.copy(p).normalize().multiplyScalar(R).distanceTo(_b.copy(D.W.o).multiplyScalar(R))<2.4)return false;return true;};
 const begin=()=>{H.st=1;H.t=0;H.w=0;grate(false);if(H.B)MZRN.pop(H.W.o.clone().multiplyScalar(R+5),H.B.name,'#ff9a8a');else{if(MZRN.onAmbush)MZRN.onAmbush();if(!F.guard)toast('The gates shut');}};
 if(COMZ.g){if(FS.h>=1&&H.st===0)begin();if(FS.h===2&&H.st===1&&(!H.B||H.B.dead||(H.x=(H.x||0)+dt)>4.5)){remote(won);if(F.guard)MZRN.bar(null);}return;}
 const L=[];if(fp&&!VIT.down)L.push(fp.p);for(const q of FR())if(!q.dn&&!q.ig)L.push(q.p);const n=L.filter(p=>inHall(p,F)).length;
 if(H.st===0){if(!L.some(p=>inHall(p,F)&&clear(p)))return;begin();FS.h=1;if(H.B)H.B.start();else if(F.guard){H.E=MZRN.guardian(H.W,F);const k=1+.6*FR().length;H.E.hp*=k;H.E.hp0*=k;MZRN.bar(H.E);}return;}
 if(H.st===1){H.t+=dt;if(H.B){COMZ.grow(H.B,Math.max(1,n));if(!H.B.dead)return;}else if(F.guard){if(H.E&&!H.E.dead&&MZ.mons.includes(H.E)||H.t<1.5)return;}else{if(MZ.mons.some(E=>E.hall&&!E.dead))return;const W=F.d<4?2:3;if(H.w<W){if((H.p=(H.p||.9)-dt)>0)return;H.p=1.2;H.w++;MZRN.wave(H.W,Math.min(6,2+Math.floor(F.d/4)+(H.w>1?1:0)),true);return;}}
  won();FS.h=2;}};
/* ================= the monsters with a job ================= */
const RO=['runt','prowl','shield','spit','lamp','thief','boss','mimic'],BT=['in','rest','slam','charge','fan','sting','steam','rocks','line','cross','call'];
{const s0=MZRN.spawn;MZRN.spawn=(c,role,o)=>{const E=s0(c,role,o);if(host()&&role!=='boss'){const k=1+.35*FR().length;E.k*=k;for(let i=0;i<E.part.length;i++)E.part[i]*=k;if(E.sh)E.sh*=k,E.sh0*=k;}return E;};}
const deep=E=>MZRD.on&&RO.includes(E.role);
{const i0=COMZ.info;COMZ.info=E=>deep(E)?[...i0(E),RO.indexOf(E.role),rnd((E.dmg||0)*100),E.xp||0,rnd((E.pay||0)*10),E.gd??-1,(E.poor?1:0)|(E.hall?2:0)|(E.minion?4:0),E.L||E.role!=='lamp'?1:0]:i0(E);
 const m0=COMZ.make;COMZ.make=(a,E)=>{m0(a,E);if(!MZRD.on||!vec(a,10))return;E.sc=int(a[0],40,400)/100;E.spd=num(a[2],10,400)/100;E.role=E.coR=RO[int(a[3],0,RO.length-1)];E.dmg=num(a[4],0,1000)/100;E.xp=int(a[5],0,2000);E.pay=num(a[6],0,9000)/10;const f=int(a[8],0,7);if(f&1)E.poor=1;if(f&2)E.hall=1;if(f&4)E.minion=1;E.ph=0;E.side=1;E.hp=E.hp0=E.sh=E.sh0=1;
  if(E.role==='boss'){E.gd=int(a[7],0,4);E.bt='rest';E.bT=0;MZRN.bossDress(E);MZRN.bar(E);if(MZRN.hall()&&MZRN.hall().st<2){toast(MZRN.GD[E.gd].n,true,2600);purpleVoice('roar',E,{size:2.2,far:60,force:1});}}else MZRN.dress(E);};}
COMZ.xput=E=>{if(!deep(E))return 0;const r=RO.indexOf(E.role);if(E.role==='boss')return[r,BT.indexOf(E.bt),rnd(E.hp*10),rnd(E.hp0*10),E.stun>0?1:0,E.bite>0?1:0,E.bi||0];if(E.role==='shield')return[r,rnd(Math.max(0,E.sh)*10),rnd(E.sh0*10)];if(E.role==='lamp')return[r,E.ring>0?1:0];if(E.role==='spit')return[r,E.puff>0?1:0];if(E.role==='thief')return[r,E.ran?1:0];return[r];};
COMZ.xclean=x=>Array.isArray(x)&&x.length&&x.length<8&&x.every(fin)&&RO[x[0]]?x:null;
COMZ.xset=(E,x,t,first)=>{if(!x){E.role=E.coR;return;}const r=RO[x[0]];
 if(r!==E.coR){if(E.L)remote(()=>MZRN.lampOut(E));if(E.plate&&E.coR==='shield')noPlate(E);}/* a shield that broke at my place first stays broken */E.role=E.coR=E.coR==='prowl'&&r==='shield'?'prowl':r;
 if(r==='boss'){const b=BT[int(x[1],0,BT.length-1)],hp=num(x[2],0,1e8)/10,new0=x[6]!==E.bi||b!==E.bt;E.hp0=num(x[3],1,1e8)/10;E.hp=E.coBt&&CO.now()-E.coBt<500?Math.min(E.hp,Math.max(.5,hp)):Math.max(.5,hp);MZRN.bar(E);E.coSt=x[4]?1:0;E.bi=x[6];if(x[5]&&!E.bite){E.bite=Math.max(.001,t);E.bB=0;mzPlay(E,'Bite',{once:true,fade:.1,ts:.8});purpleVoice('snarl',E,{force:1});}else if(!x[5])E.bite=0;if(new0){E.bt=b;E.bT=t;E.cB=0;if(!first)omen(E);}}
 else if(r==='shield'){E.sh0=num(x[2],1,1e6)/10;if(E.role==='shield')E.sh=Math.max(.1,num(x[1],0,1e6)/10);}
 else if(r==='lamp'){if(x[1]&&!E.ring)E.ring=.001;else if(!x[1])E.ring=0;}
 else if(r==='spit'){if(x[1]&&!E.puff){E.puff=.001;purpleVoice('hiss',E,{force:1,r:.8});MZRN.at_('transform-stretch',mzWorld(E),{g:.3,rate:.8,far:30});}else if(!x[1]){E.puff=0;if(E.ball)E.ball.visible=false;}}
 else if(r==='thief'&&x[1]&&!E.ran){E.ran=1;if(!first){MZRN.at_('bol-laugh2',mzWorld(E),{g:.5,rate:1.7,far:30});toast('It has your gold · 30 s');}}};
const noPlate=E=>{MZRN.unwear(E,E.plate);E.plate=null;const p=mzWorld(E).setLength(R+1);MZRN.at_('impact-deep-hard',p,{g:.8,rate:1.3});for(let k=0;k<9;k++)MZRN.bit('rock',p,.16,E.p,3);};
/* the sign before a guardian's blow, for the ears */
const cry=(E,n,o)=>MZRN.at_(n,mzWorld(E),{g:.6,far:30,...o}),omen=E=>{const b=E.bt;if(b==='slam')purpleVoice('growl',E,{force:1,g:1.3});else if(b==='charge'){purpleVoice('screech',E,{force:1});purpleVoice('scrape',E,{at:.25,force:1});}else if(b==='fan')cry(E,'transform-stretch',{g:.9,rate:.6});else if(b==='steam')cry(E,'lum-gurgle');else if(b==='line')cry(E,'kn-impact-glass-heavy-001',{g:.5,rate:.75});else if(b==='cross')cry(E,'mechanical-ratchet-heavy',{g:.9});else if(b==='call')purpleVoice('roar',E,{force:1});};
/* every frame, at a guest's: what the job looks like */
COMZ.xstep=(E,dt,near)=>{if(E.mdl&&!E.scd){E.mdl.root.scale.setScalar(E.sc);E.scd=1;}if(E.mdl)E.mdl.root.visible=!(E.mode==='fall'&&E.hop>7.2);
 if(E.L){if(E.mdl)E.L.w.setFromMatrixPosition(E.lan.matrixWorld);const on=near&&!!E.mdl;if(on!==!!E.lampOn){E.lampOn=on;const i=ENEMIES.indexOf(E.lampEn);if(on&&i<0)ENEMIES.push(E.lampEn);else if(!on&&i>=0)ENEMIES.splice(i,1);}if(E.ring>0){const r=E.ring;E.ring+=dt;E.b.y+=.05*Math.sin(E.ring*30);for(const q of[.05,.45,.85])if(r<q&&E.ring>=q)cry(E,'kn-impact-tin-medium-000',{g:.8,rate:.9,far:50});E.L.L[1]=5+6*Math.abs(Math.sin(E.ring*8));}}
 if(E.role==='spit'&&E.mdl){if(!E.ball){E.ball=MZRN.gooBall();scene.remove(E.ball);MZRN.wear(E,E.ball2=new THREE.Group(),'tripoSpine_4',[-.04,1.0,1.22]);E.ball2.add(E.ball);}if(E.puff>0){E.puff+=dt;const k=Math.min(1,E.puff/.85);E.ball.visible=true;E.ball.scale.setScalar(.05+.2*k);E.b.pt=-.25*k;}}
 if(E.role==='thief'&&E.ran&&near&&Math.random()<dt*5)MZRN.bit('gold',mzWorld(E).setLength(R+.9),.07,null,1);
 if(E.role==='boss'){E.bT+=dt;if(E.bite>0)E.bite+=dt;const q=E.hp<E.hp0*.5?.75:1;if(E.stars){E.stars.visible=!!E.coSt;E.stars.rotation.y+=dt*4;}if(E.key)E.key.children.forEach(m=>m.rotation.y+=dt*(E.bt==='charge'?9:1.4));if(E.coSt)E.b.rl=.12*Math.sin(E.bT*7);else if(E.bt==='slam'&&E.bT<.85*q)E.b.y=-.25*Math.min(1,E.bT*3);else if(E.bt==='charge'&&E.bT<q){E.b.pt=.22;if(Math.random()<dt*20)MZRN.bit('rock',mzWorld(E),.1,null,2);}else if(E.bt==='fan'&&E.bT<.85*q)E.b.pt=-.2;}};
/* a guardian's bite and his run, tested here against me (at the host only when he's after somebody else: for himself the old code does it) */
COMZ.boss=E=>{const d=E.p.angleTo(fp.p)*R,me=fp.p,y=fp.y||0;if(playerIgnored()||MZRN.shown())return;
 if(E.bt==='rest'){if(!(E.bite>0))E.bB=0;else if(E.bite>.55&&!E.bB){E.bB=1;if(E.bite<.9&&d<3.4)mzBonk(E,'Leap');}E.cB=0;}
 else if(E.bt==='charge'&&E.bT>=(E.hp<E.hp0*.5?.75:1)&&!E.cB&&d<2.5&&y<1.6&&mzSees(E)){E.cB=1;MZRN.by(E);hurt(mzBig(16*E.dmg/1.3),{big:1});MZRN.shove(E.h.clone(),3,5);}};
/* blows on a shield, on a guardian, a thief's gold */
{const f0=MZRN.onHit;MZRN.onHit=(E,i,o)=>{if(!COMZ.on||!E.coId)return f0(E,i,o);if(COMZ.rem()){if(E.role==='thief'){E.ran=E.ran||1;return;}return f0(E,i,o);}if(!COMZ.g)return f0(E,i,o);
  const b=E.role==='boss',sh=E.role==='shield'&&E.sh>0;if(!b&&!sh)return f0(E,i,o);if(sh){const r=f0(E,i,o);if(r===false){COMZ.blow(E,i,o.dmg,o.dir);if(E.role!=='shield'){E.plate=null;E.coR='prowl';}}return r;}
  const h=E.hp;E.hp=h+1e6;const r=f0(E,i,o),d=h+1e6-E.hp;E.hp=Math.max(.5,h-d);if(d>0){E.coBt=CO.now();COMZ.blow(E,i,o.dmg,o.dir);MZRN.bar(E);}return r;};
 const k0=MZRN.onKill;MZRN.onKill=(E,p)=>{if(COMZ.g&&E.role==='boss')MZRN.bar(null);return k0(E,p);};}
/* ---- what flies, what spreads ---- */
const v2=v=>v.toArray().map(x=>rnd(x*100)),ZK=['rock','steam','xtal','spark'];
COMZ.ev=(k,...a)=>{if(REMO||!co())return;if(COMZ.g){if(k==='l'&&a[0].coId)CO.send('ml2',a[0].coId);return;}if(k==='l')return;const T=rnd(CO.now());let m;if(k==='g'){const[E,to,sp,dmg]=a;m=['g',E.coId||0,...v2(to),rnd(sp*10),rnd(dmg*10)];}else if(k==='w')m=['w',a[0].coId||0,...v2(a[1])];else{const[p,r,D,dmg,o]=a;m=['z',Math.max(0,ZK.indexOf(o.k)),...v2(p),rnd(r*100),rnd(D*100),rnd(dmg*10),rnd((o.up||0)*10),rnd((o.h||0)*10)];}for(const q of FR())CO.send('mx',[T,lay(),...m],{to:q.id});};
CO.kind('ml2',{from:'guest',clean:d=>int(d,1,1e9),do:(d,by)=>{const E=host()&&COMZ.byId(d);if(E&&E.L){E.coH=by;E.coHT=performance.now()/1000;MZRN.lampOut(E);}}});
CO.kind('mx',{from:'host',clean:d=>Array.isArray(d)&&d.length>6&&d.length<14&&['g','w','z'].includes(d[2])&&d.every((x,i)=>i===2||fin(x))?d:null,do:d=>{if(COMZ.g&&d[1]===lay()&&later.length<60)later.push(d);}});
const evs=()=>{const t=CO.now()-LATE;while(later.length&&(later[0][0]<=t||later[0][0]>t+3000)){const d=later.shift(),k=d[2],p=new V3(d[4],d[5],d[6]).multiplyScalar(.01),E=k!=='z'&&COMZ.byId(d[3]);if(p.length()<R*.8||p.length()>R*1.3)continue;remote(()=>{if(k==='g'){if(E&&d.length===9)MZRN.spit(E,p,num(d[7],20,300)/10,num(d[8],0,400)/10);}else if(k==='w'){if(E)MZRN.ring(p,E);}else if(d.length===12){const K=ZK[int(d[3],0,3)],r=num(d[7],20,500)/100,o={k:K};if(d[10])o.up=num(d[10],0,150)/10;if(d[11])o.h=num(d[11],0,60)/10;const z=MZRN.zone(p,r,num(d[8],10,400)/100,num(d[9],0,600)/10,o);if(z&&K==='rock'&&r<2)MZRN.stoneFor(z);}});}};
/* ================= every frame ================= */
let overT=0;const over=()=>{/* all of them lie there, for half a second: somebody may just have got up and his word is still on the line */const t=performance.now(),no=()=>{overT=0;};if(!co()||!M||!M.k||!VIT.down||VIT.down.moved)return no();for(const id of COT.L.keys()){const q=COF.PL.get(id);if(!q||!q.dn||(q.lay||0)!==lay())return no();}overT=overT||t;if(t-overT<500)return;no();M={...M,k:0,w:0};};
{const t0=MZRN.tick;MZRN.tick=dt=>{t0(dt);if(co()&&M){const t=(CO.now()-M.t0)/1000;if(t>=0)MZRD.t=t;}};
 let was='';const m0=mazeTick;mazeTick=function(dt){if(COMZ.on&&MZ.on)safely(evs);m0(dt);const on=COMZ.on,s=on?COMZ.g?'g':'h':'';if(s!==was){const w=was;was=s;V=see=null;told='';mylay=-1;if(on)M=null;else{later=[];const r=MZRD.run;/* the host goes on alone: his own run now, if he has no other */if(MZRD.on&&r&&r.co&&w==='h'&&!MZRN.S().run){r.co=0;MZRN.S().run=r;}if(r)r.cn=0;M=null;}}
  if(!on||!MZ.on){strip();return;}safely(follow,dt);if(host()){safely(over);safely(voting);}if(co()&&FS){if(FS.l!==lay())FS.l=lay();if(host())safely(told2);else safely(floorIn);}safely(strip);};}
COMZ.deep=()=>JSON.stringify({M:M&&[M.n,M.k,M.d,M.tw],lay:lay(),V:V&&[...V.m],see:!!see,o:FS&&[...FS.o],k:FS&&FS.k,h:FS&&FS.h,H:MZRN.hall()&&MZRN.hall().st,r:MZRD.run&&[MZRD.run.d,MZRD.run.cn,MZRD.run.key||0]});
}
