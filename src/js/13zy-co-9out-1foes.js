/* ---------- playing with friends: the same enemies for all (13zy-co-9out-1foes) ---------- the design: tools/friends/PLAN.md, "Step 3"
   The host's game alone thinks for the enemies, his friends' games show the same ones, made by the same makers. What is the War Zone's own (which kinds there are, the front, the shots): 9out-2war.
   COF.on = somebody else is out there with me. All hooks in the old files ask it first, so alone nothing changes.
   Host: COF.as(id, f) = f runs with friend id in his place: WZ.C and fp are that friend's for as long as it lasts, and what is done to him (COF.strike) goes over the line instead of into the host's health.
     Whom somebody goes for (COF.pick): the nearest who can be hurt; who hit him in the last 6 s counts 12 m nearer; he changes his mind every 2 s at most.
     'zn' (safe): n new, s what one is doing [id, [..KIND.put]], x numbers of the big ones that changed, d gone [id, how, by, ..], v things that happen (COF.ev). 'zp' (quick): where they are, 8 times a second near, 2 times far.
   Guest: KIND[ty] = {make(info, p, h) → E, set(E, st)}; everything is shown LATE ms behind, between two places he knows. His blow is worked out at once on his own screen by the same code (nobody dies of it) and goes to the host ('zh'), who looks whether it can be true.
     Who's down pays each who hit him, or stood within 60 m, in his own game (COF.far = no pay).
   'zd' what a guest gets: he is hit by the same wzStrikeMe as alone. 'zi' what the host has to know of him: ignored, down.
   COF.k(E) = how much harder a big one is for several: its health counts 1 + .6 for each further one near (the Champion, bounties; .5 machines and beasts, .3 captains, .1 the rest). COF.stat() for the tests: tools/friends/out.py */
var COF={on:false,KIND:{},EV:{},hf:null};
{
const V3=THREE.Vector3,C=CO.C,{num,int,obj}=C,LATE=170,MOD=1e7,HZ=.1,_a=new V3(),_b=new V3(),_c=new V3(),rnd=Math.round,KIND=COF.KIND,EV=COF.EV,FAR=170,PAY=60;
const fin=x=>typeof x==='number'&&isFinite(x),vec=(a,m=1.01)=>Array.isArray(a)&&a.length===3&&a.every(x=>fin(x)&&Math.abs(x)<=m)?new V3(...a):null,arr=(v,n)=>Array.isArray(v)&&v.length<=n?v:[];
const host=()=>COT.host(),guest=()=>COT.guest(),now=()=>Date.now()%MOD;
const word=(v,n=16)=>typeof v==='string'&&v.length<=n&&/^[\w-]*$/.test(v)&&!(v in{})?v:'';COF.word=word;COF.vec=vec;
/* ================= who is out there ================= id → {id, p on the unit ball, y, vel, up can be hurt, ig, dn, fp in his place} */
const PL=new Map();let WHO=null,near1={};COF.PL=PL;COF.who=()=>WHO;COF.mine=()=>!WHO||WHO===me();
const me=()=>host()?'h':CO.id;
const look=dt=>{const L=new Set(host()?[]:['h']);for(const id of COT.L.keys())L.add(id);for(const id of[...PL.keys()])if(!L.has(id))PL.delete(id);
  for(const id of L){if(id===CO.id)continue;const a=COP.at(id);let q=PL.get(id);if(!a||!a.p)continue;if(!q)PL.set(id,q={id,p:new V3(),y:0,vel:new V3(),ig:0,dn:0,inv:0,fp:{p:null,f:new V3(),y:0,vy:0,tp:1,co:id},C:{}});
    _a.copy(a.p).normalize();if(q.fp.p&&dt>0){_b.copy(_a).sub(q.p).multiplyScalar(R/dt);if(_b.lengthSq()<400)q.vel.lerp(_b,Math.min(1,dt*6));else q.vel.set(0,0,0);}q.p.copy(_a);q.y=a.y||0;q.fp.p=q.p;q.fp.up=q.p;q.fp.y=q.y;if(a.f)q.fp.f.copy(a.f);q.inv=Math.max(0,q.inv-dt);q.out=q.p.angleTo(spDir())*R>=SP_SAFE_R;q.up=q.out&&!q.ig&&!q.dn;}};
/* f, with friend id in the host's place (or in mine, at a guest's) */
const as=(id,f)=>{const q=id===me()?null:PL.get(id),C=WZ.C;if(!q||!C||WHO===id){const w=WHO,n=WZ.near;if(!w&&C&&near1[id]!=null)WZ.near=near1[id];try{return f();}finally{if(!w)WZ.near=n;}}
  const w=WHO,fp0=fp,vd=VIT.down,k={me:C.me,out:C.out,ign:C.ign,can:C.can,cam:C.cam,vel:C.vel,quiet:C.quiet},m0=WZ.me,n0=WZ.near,t0=WZG.tank,s0=WZG.shake;
  try{WHO=id;fp=q.fp;VIT.down=null;C.me=q.p;C.out=q.out;C.ign=!!q.ig;C.can=q.up;C.cam=q.p;C.vel=q.vel;C.quiet=1;WZ.me=q.p;WZ.near=near1[id]||0;return f();}
  finally{WHO=w;fp=fp0;VIT.down=vd;Object.assign(C,k);WZ.me=m0;WZ.near=n0;WZG.tank=t0;WZG.shake=s0;}};COF.as=as;
/* f(id) once for each who's out there, in his place */COF.each=f=>{const w=WHO||'h';for(const[id]of ALL)safe(()=>id===w?f(id):id==='h'?back(()=>f('h')):as(id,()=>f(id)));};
/* everybody who's out there: [id, p, can be hurt] */
const all=()=>{const L=[];if(fp&&fp.p&&!fp.inRocket&&WHO===null)L.push([me(),_c.copy(fp.p).normalize().clone(),WZ.C?!!WZ.C.can&&!HID.on/* nobody plays him while his window is covered */:false]);for(const q of PL.values())if(q.fp.p)L.push([q.id,q.p,q.up]);return L;};let ALL=[];
COF.all=()=>ALL;COF.near=w=>{for(const q of PL.values())if(q.fp.p&&_a.copy(q.p).multiplyScalar(R).distanceTo(w)<110)return true;return false;};
COF.close=(d,m)=>[...PL.values()].some(q=>q.fp.p&&q.p.angleTo(d)*R<m);
/* how many come along, counted from the moment they said so */
COF.n=()=>{const a=COT.T&&COT.T.a;let n=0;if(a)for(const v of a.values())if(v===1||v===2)n++;return Math.max(COT.n(),1+n);};
/* whom o {co, coT, coH who hit him, coHT} goes for */
const pick=(o,p)=>{const t=WZ.t;let best=null,bd=1e9,cur=null;for(const[id,q,up]of ALL){if(!up)continue;if(id===o.co)cur=1;const d=q.angleTo(p)*R-(o.coH===id&&t-o.coHT<6?12:0)-(o.co===id?3:0);if(d<bd){bd=d;best=id;}}
  if(best===null)return o.co!=null&&(o.co==='h'||PL.has(o.co))?o.co:'h';if(best!==o.co&&(!cur||!(t-(o.coT??-9)<2))){o.co=best;o.coT=t;}return o.co;};COF.pick=pick;
/* ================= the hooks ================= */
COF.squad=(Q,f)=>{if(guest())return;as(pick(Q,Q.c.lengthSq()>.5?Q.c:Q.p),f);};
COF.tick=(E,dt,near,dc)=>{if(guest())return E.tick(E,dt,near,dc);if(E.ally)return E.tick(E,dt,near,dc);const id=E.sq?E.sq.co??'h':pick(E,E.p);return as(id,()=>E.tick(E,dt,near,dc));};
/* the Champion: he goes for one of them; whoever he touches is hit in his own game (spBonk there) */
COF.boss=(E,f,dt)=>{if(guest()){if(!E.coId)return spPose(E,dt,0);const v=glide(E);E.ph+=dt*v*3.2;if(E.wind>0)E.wind+=dt;spPose(E,dt,v);const m=fp&&!fp.inRocket?_c.copy(fp.p).normalize().clone():null,t=performance.now()/1000;if(m&&WZ.C&&WZ.C.can&&E.mode==='chase'&&m.angleTo(E.p)*R<2.2&&(fp.y||0)<3&&t-SP.hitT>.8&&!(E.puffed>0)){SP.hitT=t;spBonk(E,m);}return;}
  const id=pick(E,E.p),q=id==='h'?null:PL.get(id);if(!q){const C=WZ.C;return f(C.me,C.out,C.ign);}const w=WHO;WHO=id;try{f(q.p,q.out,!!q.ig);}finally{WHO=w;}};
/* → null: go on as alone; else what the blow did */
let PASS=0;COF.strike=(E,dmg,dir,kick,up,big)=>{if(guest())return PASS?null:false;const q=WHO&&WHO!=='h'?PL.get(WHO):null;if(!q)return null;if(!q.up||q.inv>0)return false;q.inv=.55;
  CO.send('zd',[E&&E.coId||0,rnd(dmg*10),dir?[rnd(dir.x*100),rnd(dir.y*100),rnd(dir.z*100)]:0,rnd(kick*10),rnd(up*10),big?1:0,E&&E.lv||1],{to:q.id});if(E&&E.sq&&Math.random()<.3)wzSay(E,'cheer');return true;};
/* something heavy: everybody near is hit, not only the one it was meant for */
{const f0=window.wzSlam;window.wzSlam=function(E,u,r,dmg,o={}){const w=f0.apply(this,arguments);if(!COF.on||guest())return w;const own=WHO||'h',low=o.low;for(const[id,p]of ALL){if(id===own)continue;const d=wzDist(p,u);if(d>=r+.3)continue;const hit=()=>{if(low&&(fp.y||0)>.55)return;wzToward(u,p,_a);if(_a.lengthSq()<.5)_a.copy(basisAt(u)[0]);wzStrikeMe(E,dmg,_a.clone(),{kick:o.kick??6,up:o.up??5,big:dmg>20});};if(id==='h'){const c=WZ.C,k=WHO;if(k===null)continue;safe(()=>back(hit));}else as(id,hit);}return w;};}
/* out of a friend's place, back to the host's own, for a moment */
let HOME=null;const back=f=>{const q=HOME;if(!q)return;const w=WHO,fp0=fp,vd=VIT.down,C=WZ.C,k={me:C.me,out:C.out,ign:C.ign,can:C.can,cam:C.cam,vel:C.vel,quiet:C.quiet};try{WHO=null;fp=q.fp;VIT.down=q.dn;Object.assign(C,q.C);f();}finally{WHO=w;fp=fp0;VIT.down=vd;Object.assign(C,k);}};
/* ================= who has hurt whom ================= */
const wrap=E=>{if(E.coW||!E.api)return;E.coW=new Map();const h0=E.api.hit;E.api.hit=o=>{if(!COF.on)return h0(o);
  if(guest())return blow(E,o,h0);const by=BY||'h';if(!E.ally){E.coW.set(by,WZ.t);E.coH=by;E.coHT=WZ.t;if(E.sq){E.sq.coH=by;E.sq.coHT=WZ.t;}E.coB={by,spot:o.spot||null,k:o.k,kb:o.kb||.3,dir:o.dir?o.dir.clone():E.h.clone(),gun:o.gun||null};}
  const k=COF.k(E);return h0(k===1?o:{...o,dmg:(o.dmg||1)/k});};};
const BIG=new Set(['cap','fat']);COF.k=E=>{if(!COF.on||E.ally)return 1;let n=0;for(const[,p]of ALL)if(p.angleTo(E.p)*R<70)n++;if(n<2)return 1;return 1+(E.boss||E.bty?.6:E.thing?.5:BIG.has(E.role)?.3:.1)*(n-1);};
let BY=null;COF.by=()=>BY;
/* no pay for the host's own purse: it was somebody else's, far from here */
COF.far=E=>{if(!COF.on||!E.coW)return false;if(PAYS!==null)return!PAYS;if(E.coW.has(me()))return false;const m=ALL.find(q=>q[0]===me());return!m||m[1].angleTo(E.p)*R>PAY;};let PAYS=null;
/* ---- a guest's blow ---- */
const KS=new Set(['can','hose','balloon','bubble','hydrant','bucket','finger','water','gun','wpn','boom','friend']);let HB=[];
let HOLD=0;COF.hold=()=>HOLD;/* 1: nobody ends of what a guest does here, the host says it */
const blow=(E,o,h0)=>{if(E.dead||!E.coId)return null;E.coW.set(CO.id,WZ.t);E.coO=o;const d=o.dir||E.h;
  if(HB.length<80)HB.push([E.coId,rnd((o.dmg||1)*100),typeof o.spot==='string'?o.spot:0,o.k||0,rnd((o.kb||.3)*100),rnd(d.x*100),rnd(d.y*100),rnd(d.z*100),o.burst?1:0,typeof o.gun==='string'?o.gun:0,o.wpn&&o.wpn.brk?rnd(o.wpn.brk*10):0]);
  /* the same code shows at once what it does; that he goes down is said by the host */const hp=E.hp,k=COF.k(E);E.hp=hp+1e8;E.coHt=WZ.t;let r=null;HOLD=1;try{r=h0(k===1?o:{...o,dmg:(o.dmg||1)/k});}finally{HOLD=0;E.hp=Math.max(.01,Math.min(hp,E.hp-1e8));}if(r&&r.ko)r={crit:r.crit};return r;};
CO.kind('zh',{from:'guest',clean:d=>Array.isArray(d)&&d.length<=80?d:null,do:(L,by)=>{if(!host())return;const q=PL.get(by);if(!q||q.dn)return;const t=performance.now();if(!(t-q.bT<1000)){q.bT=t;q.bN=0;q.bD=0;}
  for(const a of L){if(!Array.isArray(a)||++q.bN>70)continue;const E=byId.get(a[0]);if(!E||E.dead||E.gone||E.ally)continue;const m=wzDist(E.p,q.p),k=KS.has(a[3])?a[3]:'water',dmg=num(a[1],0,60000)/100;if(m>(k==='wpn'?14:k==='gun'?320:90)||(q.bD+=dmg)>2400)continue;
    const dir=new V3(num(a[5],-100,100),num(a[6],-100,100),num(a[7],-100,100));if(dir.lengthSq()<1)dir.copy(E.p).sub(q.p);dir.normalize();const o={dmg,p:E.api.pos().addScaledVector(dir,-.35),dir,k,spot:word(a[2])||null,kb:num(a[4],0,600)/100};if(a[8])o.burst=1;if(a[9]&&word(a[9],24))o.gun=word(a[9],24);if(a[10])o.wpn={brk:num(a[10],0,60)/10};
    BY=by;try{as(by,()=>E.api.hit(o));}catch(e){console.warn('friends foes',e);}finally{BY=null;}}}});
/* ================= the host: what there is, and what changed ================= */
let ids=0,byId=new Map(),G=new Map(),ht=0,EVQ=[],bytes=0,rows=0;
const kindOf=E=>{for(const k in KIND)if(KIND[k].is(E))return k;return null;};
const q5=v=>rnd(v*1e5),pos=E=>[q5(E.p.x),q5(E.p.y),q5(E.p.z),rnd(E.h.x*100),rnd(E.h.y*100),rnd(E.h.z*100),rnd((E.alt||0)*50)];
/* something short that happens, to all who are near enough: COF.EV[k](d) at theirs */
COF.ev=(k,p,d,far=130)=>{if(host()&&EVQ.length<300)EVQ.push([k,p?p.clone().normalize():null,d,far,BY]);};/* who struck that blow has seen it already */
const send=(L,id,o)=>{CO.send(L,o,{to:id,...(L==='zp'?{u:1}:{})});bytes+=JSON.stringify(o).length;};
const source=()=>{const T=now(),S=new Set();for(const E of SP.list){if(E.gone||E.coNo)continue;if(!E.coId){const k=kindOf(E);if(!k){E.coNo=1;continue;}wrap(E);E.coK=k;E.coId=++ids;byId.set(ids,E);if(E.dead)E.coX=1;}if(E.coX)continue;S.add(E.coId);const K=KIND[E.coK],st=K.put(E),s=JSON.stringify(st);if(s!==E.coS){E.coS=s;E.coV=(E.coV||0)+1;E.coSt=st;}}
  const dead=[];for(const[i,E]of byId){if(E.dead&&!E.coX||!S.has(i)){E.coX=1;byId.delete(i);const b=E.coB,d=E.dead&&b?[i,1,b.by,b.k||0,b.spot||0,rnd((b.kb||0)*100),rnd(b.dir.x*100),rnd(b.dir.y*100),rnd(b.dir.z*100),[...E.coW.keys()].join('')]:[i,E.dead?2:0];dead.push([i,d]);}}
  for(const id of COT.L.keys()){const q=PL.get(id);if(!q||!q.fp.p)continue;let g=G.get(id);if(!g)G.set(id,g=new Map());const N=[],St=[],D=[],P=[],X=[];
    for(const[i,d]of dead)if(g.delete(i))D.push(d);
    for(const[i,E]of byId){const m=E.p.angleTo(q.p)*R,h=g.get(i);if(m>(E.boss?1e9:h?FAR+15:FAR)){if(h){g.delete(i);D.push([i,0]);}continue;}
      if(!h){N.push([i,E.coK,KIND[E.coK].info(E),pos(E),E.coSt,rnd(E.t*100)]);g.set(i,{v:E.coV,t:T,k:0});rows++;if(N.length>24)break;continue;}
      if(h.v!==E.coV){h.v=E.coV;St.push([i,E.coSt,rnd(Math.min(E.t,1e5)*100)]);rows++;}
      const w=m<70?120:m<115?240:500;if((T-h.t+MOD)%MOD>=w){const a=pos(E),s=a.join();if(s!==h.s){h.s=s;h.t=T;h.k=1;P.push([i,...a]);}else if(h.k){h.k=0;P.push([i,...a]);h.t=T;}}
      if(KIND[E.coK].more&&(h.x=(h.x||0)+HZ)>=.3){h.x=0;const n=KIND[E.coK].more(E),o=h.n||(h.n={}),c={};let any=0;for(const k in n){const s=JSON.stringify(n[k]);if(s!==o[k]){o[k]=s;c[k]=n[k];any=1;}}if(any)X.push([i,c]);}}
    const v=[];for(const[k,p,d,far,by]of EVQ)if(by!==id)if(!p||p.angleTo(q.p)*R<far)v.push([k,d]);
    if(N.length||St.length||D.length||X.length||v.length)send('zn',id,{T,n:N,s:St,x:X,d:D,v});
    for(let i=0;i<P.length;i+=22)send('zp',id,[T,P.slice(i,i+22)]);}
  EVQ.length=0;for(const id of G.keys())if(!COT.L.has(id))G.delete(id);};
/* ================= the guest: the same ones ================= */
const E_=new Map();COF.E=E_;COF.byId=i=>host()?byId.get(i):E_.get(i);
const T0=T=>{let d=T-CO.now()%MOD;if(d>MOD/2)d-=MOD;if(d<-MOD/2)d+=MOD;return CO.now()+d;};
const row=a=>{if(!Array.isArray(a)||a.length!==7||!a.every(x=>fin(x)&&Math.abs(x)<=110000))return null;const p=new V3(a[0],a[1],a[2]),h=new V3(a[3],a[4],a[5]);if(p.length()<5e4)return null;p.normalize();h.addScaledVector(p,-h.dot(p));if(h.lengthSq()<1)h.copy(basisAt(p)[0]);return[p,h.normalize(),Math.max(0,a[6]/50)];};
const add=(a,T)=>{if(!Array.isArray(a)||a.length!==6||E_.size>400)return;const id=int(a[0],1,1e9),K=Object.hasOwn(KIND,a[1])?KIND[a[1]]:null,r=row(a[3]);if(!id||!K||!r)return;if(E_.has(id))gone([id,0]);const info=K.clean(obj(a[2])||{}),st=K.st(a[4]);if(!info||!st)return;let E;MK=1;try{E=K.make(info,r[0],r[1]);}catch(e){console.error('friends foes',e);}finally{MK=0;}if(!E)return;
  E.coId=id;E.coK=a[1];E.coB_=[[T,...r]];E.coQ=[];E.alt=r[2];E.co=null;wrap(E);if(!E.boss){E.coT0=E.tick;E.tick=puppet;}E_.set(id,E);K.set(E,st,num(a[5],0,1e8)/100,1);};
let MK=0;COF.making=()=>MK;
/* he's gone: beaten (he pays, if he should), or only out of sight */
const gone=d=>{const id=d[0],E=E_.get(id);if(!E)return;E_.delete(id);E.coQ=[];if(!d[1]){if(E.boss)return;wzRemove(E);return;}if(E.dead)return;
  const by=d[2],dir=new V3(num(d[6],-100,100)||0,num(d[7],-100,100)||0,num(d[8],-100,100)||0);if(dir.lengthSq()<1)dir.copy(E.h);dir.normalize();const o={k:KS.has(d[3])?d[3]:'water',spot:word(d[4])||null,kb:num(d[5],0,600)/100||.3,dir,p:E.api.pos(),dmg:1},had=d[1]===1&&typeof d[9]==='string'&&d[9].includes(CO.id),mine=ALL.find(q=>q[0]===CO.id);
  if(by===CO.id&&E.coO){o.gun=E.coO.gun;if(E.coO.wpn)o.wpn=E.coO.wpn;wzMark('ko');}PAYS=d[1]===1&&(had||!!mine&&mine[1].angleTo(E.p)*R<=PAY);E.hp=0;if(E.coT0)E.tick=E.coT0;try{KIND[E.coK].die(E,o,PAYS);}catch(e){console.error('friends foes',e);}finally{PAYS=null;}};
const wipe=()=>{for(const id of[...E_.keys()])gone([id,0]);E_.clear();HB=[];};
CO.kind('zn',{from:'host',clean:d=>{d=obj(d);return d?{T:num(d.T,0,MOD),n:arr(d.n,60),s:arr(d.s,400),x:arr(d.x,80),d:arr(d.d,400),v:arr(d.v,300)}:null;},do:d=>{if(!guest()||!SP.live)return;const T=T0(d.T);for(const a of d.d)if(Array.isArray(a))gone(a);for(const a of d.n)add(a,T);
  for(const a of d.s){const E=Array.isArray(a)&&E_.get(a[0]),st=E&&KIND[E.coK].st(a[1]);if(st&&E.coQ.length<60)E.coQ.push([T,st,num(a[2],0,1e8)/100]);}
  for(const a of d.x){const E=Array.isArray(a)&&E_.get(a[0]),x=E&&obj(a[1]);if(x&&KIND[E.coK].take)safely(()=>KIND[E.coK].take(E,x));}
  for(const a of d.v)if(Array.isArray(a)&&Object.hasOwn(EV,a[0]))later.push([T,a[0],a[1]]);}});
const safely=f=>{try{return f();}catch(e){console.error('friends foes',e);}};let later=[];
CO.kind('zp',{from:'host',clean:d=>Array.isArray(d)&&fin(d[0])&&Array.isArray(d[1])&&d[1].length<40?d:null,do:d=>{if(!guest())return;const T=T0(num(d[0],0,MOD));for(const a of d[1]){const E=Array.isArray(a)&&E_.get(a[0]),r=E&&row(a.slice(1));if(!r)continue;const B=E.coB_,l=B[B.length-1];if(l&&T<=l[0])continue;/* he stood still till just now */if(l&&T-l[0]>700)B.push([T-130,l[1],l[2],l[3]]);B.push([T,...r]);if(B.length>14)B.shift();}}});
/* where he is now, and what he does */
const glide=E=>{const t=CO.now()-LATE,B=E.coB_;while(E.coQ.length&&E.coQ[0][0]<=t){const q=E.coQ.shift();KIND[E.coK].set(E,q[1],q[2]+Math.min(1,(t-q[0])/1000),0);}while(B.length>1&&B[1][0]<=t)B.shift();const a=B[0],b=B[1];if(!a)return 0;let v=0;if(!b||t<=a[0]){E.p.copy(a[1]);E.h.lerp(a[2],.4);E.alt=a[3];}else{const k=(t-a[0])/(b[0]-a[0]);E.p.copy(a[1]).lerp(b[1],k).normalize();E.h.lerp(_a.copy(a[2]).lerp(b[2],k),.6);E.alt=a[3]+(b[3]-a[3])*k;v=a[1].angleTo(b[1])*R/((b[0]-a[0])/1000);}E.h.addScaledVector(E.p,-E.h.dot(E.p));if(E.h.lengthSq()<1e-4)E.h.copy(basisAt(E.p)[0]);E.h.normalize();return E.sp=(E.sp||0)+(Math.min(14,v)-(E.sp||0))*.3;};
const puppet=(E,dt,near,dc)=>{if(E.gone)return true;const K=KIND[E.coK];if(!K)return false;/* a blow that didn't count */if(E.coHt&&WZ.t-E.coHt>1.5){E.coHt=0;if(E.coHp!=null)E.hp=E.coHp;}return K.step(E,dt||0,near,dc,glide);};
COF.puppet=E=>!!(E.coId&&guest());
/* ================= hit by one of them ================= */
CO.kind('zd',{from:'host',clean:d=>Array.isArray(d)&&d.length===7?d:null,do:d=>{if(!guest()||!fp||fp.inRocket)return;const E=E_.get(d[0])||null,dir=vec(arr(d[2],3).map(x=>x/100),1.1);PASS=1;try{const l=int(d[6],1,99);wzStrikeMe(E||{lv:l},num(d[1],0,3000)/10,dir&&dir.lengthSq()>.01?dir:null,{kick:num(d[3],0,200)/10,up:num(d[4],0,200)/10,big:d[5]?1:0});}finally{PASS=0;}}});
/* what the host has to know of me */
let is='';CO.kind('zi',{from:'guest',clean:d=>Array.isArray(d)?[d[0]?1:0,d[1]?1:0]:null,do:(d,by)=>{const q=PL.get(by);if(q){q.ig=d[0];q.dn=d[1];}}});
/* ================= every frame ================= before the enemies' turn, and after it */
let zt=0;const begin=dt=>{const on=COT.in()&&(host()?COT.L.size>0:guest()||!!CO.role);if(on!==COF.on){COF.on=on;if(!on){if(E_.size)wipe();PL.clear();G.clear();later=[];ALL=[];for(const f of COF.END)safely(f);}is='';}
  if(!on)return;look(dt);const C=WZ.C;ALL=all();HOME={fp,dn:VIT.down,C:C?{me:C.me,out:C.out,ign:C.ign,can:C.can,cam:C.cam,vel:C.vel,quiet:C.quiet}:{}};
  /* how many have somebody by the collar: each has his own four */near1={};for(const E of SP.list)if(!E.dead&&E.wind){const id=(E.sq?E.sq.co:E.co)??'h';near1[id]=(near1[id]||0)+1;}for(const q of ALL)near1[q[0]]=near1[q[0]]||0;
  if(guest()){const s=[typeof playerIgnored==='function'&&playerIgnored()?1:0,VIT.down&&!VIT.down.moved?1:0/* lies there: not any more once he's set on his feet, though his picture still opens */],k=s.join();if((zt-=dt)<0||k!==is){zt=3;is=k;CO.send('zi',s);}const t=CO.now()-LATE;while(later.length&&later[0][0]<=t){const e=later.shift();safely(()=>EV[e[1]](e[2]));}}};COF.END=[];COF.HOST=[];
const end=dt=>{if(!COF.on)return;if(guest()){if(HB.length){CO.send('zh',HB);HB=[];}return;}if((ht-=dt)>0)return;ht=ht<-HZ?HZ:ht+HZ;for(const f of COF.HOST)safely(f);if(SP.live)source();};
{const f0=spartaTick;spartaTick=function(dt){safe(begin,dt);f0(dt);safe(end,dt);};}
{const f0=spClear;spClear=function(){f0.apply(this,arguments);E_.clear();byId.clear();G.clear();later=[];};}
COF.stat=()=>({on:COF.on,n:host()?byId.size:E_.size,pl:PL.size,bytes,rows,by:[...(host()?byId:E_).values()].reduce((o,E)=>{o[E.coK]=(o[E.coK]||0)+1;return o;},{})});
}
