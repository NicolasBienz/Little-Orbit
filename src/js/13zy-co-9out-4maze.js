/* ---------- playing with friends: the Maze for several (13zy-co-9out-4maze) ---------- the design: tools/friends/PLAN.md, "Step 3", "The Maze"; the trip 9out-0trip, who is where (COF.PL) 9out-1foes
   The maze itself: mazeNew's state is the host's (COT.W.maze: the seed, the landmarks, the plan of its rooms); walls and rooms follow from it and stand in every game by themselves. COMZ.lv = the host's difficulty, for all (13h0); the class screen shows the others which one it is.
   The purple monsters: the host's game moves them, each after one of us (COMZ.turn puts that friend in fp's place for its turn, 13h mazeTick), his friends hold the same ones as puppets in MZ.mons (COMZ.step), drawn by the same mzPose, LATE ms behind.
   A blow of theirs is tested by each game against its own player only: at the host's in the old way for those that are after himself, else by brush(E). So you're hit when you see it, and only then, and nothing about it goes over the line.
   A blow of ours counts at once on our own screen (mzHitPart, parts come off, it dies) and goes to the host ('mh'), who does the same. XP for one that dies: who has hit it, or stands within 60 m (COMZ.far).
   Messages: ml the difficulty · mn (safe) n new, s what it does, d gone · mp (quick) where they are · mh a guest's blows · mq a guest asks for all of them again. COMZ.stat() for the tests: tools/friends/out.py */
{
const V3=THREE.Vector3,C=CO.C,{num,int,obj}=C,PI=Math.PI,LATE=170,MOD=1e7,HZ=.1,SEE=66,PAY=60,rnd=Math.round,q5=v=>rnd(v*1e5),_a=new V3(),_b=new V3(),_c=new V3();
const fin=x=>typeof x==='number'&&isFinite(x),safely=(f,...a)=>{try{return f(...a);}catch(e){console.error('friends maze',e);}},now=()=>Date.now()%MOD,sec=()=>performance.now()/1000;
const vec=(a,n=3)=>Array.isArray(a)&&a.length===n&&a.every(fin),unit=a=>{if(!vec(a))return null;const l=Math.hypot(...a);return l>.5&&l<2?Math.abs(l-1)<1e-6?a.slice()/* to the last digit: the walls are worked out from it */:a.map(x=>x/l):null;};
/* ================= the world ================= */
const LM=new Set(['ssafe','mzchest','mzalien','mzmono',...MZL_DECO]),NC=6*MZ_N*MZ_N,cell=v=>int(v,0,NC-1,-1),cells=(L,n)=>Array.isArray(L)&&L.length<=n&&L.every(c=>Number.isInteger(c)&&c>=0&&c<NC)?L.slice():null;
COT.W.maze={is:d=>!!C.obj(d)&&Array.isArray(d.mzRm)&&!('wzr'in d),
  make:()=>{const s=mazeState();mzCarve(s);return s;},
  pack:st=>({seed:st.mazeSeed,F:st.mzrF,landing:st.landing,heart:st.mzHeart,boss:st.mzBoss,halls:st.mzHalls,lv:lvl(),mzRm:(st.mzRm||[]).map(r=>[r.t,r.c,r.q,r.s,r.e?1:0,r.x&&r.x.o?1:0]),I:Object.entries(st.items).filter(([,r])=>LM.has(r.type)).map(([k,r])=>[k,r.type,r.p,r.f])}),
  clean:d=>{d=C.val(d,30000,7);if(!C.obj(d)||!Array.isArray(d.I)||!Array.isArray(d.mzRm)||!Array.isArray(d.halls))return null;
    const st={v:1,size:200,theme:'earth',maze:1,name:'The Maze',credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{},water:{v:6,lakes:[],rivers:[],target:0},nature:1,loose:1,plantsV:99};
    st.mazeSeed=int(d.seed,0,4294967295);st.mzrF=int(d.F,0,5);const L=unit(d.landing),H=unit(d.heart),B=unit(d.boss);if(!L||!H||!B)return null;st.landing=L;st.spSafe=L;st.mzHeart=H;st.mzBoss=B;st.mzHalls=d.halls.slice(0,20).map(unit);if(st.mzHalls.some(h=>!h))return null;
    for(const q of d.I.slice(0,60)){if(!Array.isArray(q)||typeof q[0]!=='string'||!/^mz[a-z]{1,8}\d{0,2}$/.test(q[0])||!LM.has(q[1]))continue;const p=unit(q[2]),f=unit(q[3]);if(p&&f)st.items[q[0]]={type:q[1],p,f,placed:1};}if(!st.items.mzsafe||!st.items.mzchest)return null;
    st.mzRm=[];st.mzRmV=2;for(const q of d.mzRm.slice(0,120)){if(!Array.isArray(q)||!Object.hasOwn(MZRM.K,q[0]))return null;const c=cells(q[1],30),D=Array.isArray(q[2])&&q[2].length&&q[2].length<9?q[2].map(e=>{const r=cells(e,2);return r&&r.length===2&&mzSideTo(r[0],r[1])>=0?r:null;}):null;if(!c||!c.length||!D||D.some(e=>!e))return null;const r={t:q[0],c,q:D,s:int(q[3],0,1e6),x:{}};if(q[4])r.e=1;if(q[5])r.x.o=1;st.mzRm.push(r);}
    return st;},
  /* round the clearing, each in his own slice, clear of the camp (13h8) and of the walls */
  seat:(st,i)=>{const d=new V3(...st.landing).normalize(),it=st.items.mzsafe,z=new V3(...it.f);z.addScaledVector(d,-z.dot(d)).normalize();const x=new V3().crossVectors(d,z),R0=100,a=[2.55,3.75,1.75,4.55,.9,5.4,.2][(i-1)%7],p=d.clone().multiplyScalar(Math.cos(9.6/R0)).addScaledVector(z.clone().multiplyScalar(Math.cos(a)).addScaledVector(x,Math.sin(a)),Math.sin(9.6/R0)).normalize(),f=d.clone().addScaledVector(p,-d.dot(p)).normalize();return{d:p.toArray(),f:f.toArray()};}};
/* ================= how hard: the host's choice ================= */
const lvl=()=>COMZ.lv??(profile&&profile.mzDif|0),host=()=>COMZ.on&&!COMZ.g;let told='';
const show=()=>{const L=document.querySelectorAll('#clsPan .clD .d');L.forEach((b,i)=>{const on=i===lvl();b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.disabled=COMZ.lv!=null;});};
CO.kind('ml',{from:'host',clean:d=>int(d,0,MZLV.length-1),do:d=>{if(!COT.T||COT.T.to!=='maze')return;COMZ.lv=d;show();}});
const level=()=>{const T=COT.T,mz=T&&T.to==='maze';if(CO.role==='host'){if(!mz){told='';return;}const s=lvl()+'|'+[...CO.P.keys()].join();if(s!==told){told=s;CO.send('ml',lvl(),{all:1});}}
  else if(COMZ.lv!=null&&!mz&&!(COT.in()&&state.maze)&&!(flight&&flight.dest==='maze')){COMZ.lv=null;show();}};CO.pulse.push(()=>safely(level));
COT.on.push(on=>{if(on&&state&&state.maze&&COT.host())COMZ.lv=lvl();if(!on)COMZ.lv=null;});
/* ================= each one's place in the host's game ================= */
const KEYS=['hold','hn','hc','trT','lpT','pv'],S=new Map(),slot=id=>{let s=S.get(id);if(!s)S.set(id,s={hold:1e9,hn:0,hc:0,trT:0,lpT:0,pv:null});return s;};
let WHO=null,HOME=null,CUR=null,HQ={me:null,c:-1,safe:true,ign:true},FR=[],lastM=null,quiet=0;
const spot=(p,ign)=>{const c=p?mzCellOf(p):-1;return{me:p,c,safe:p?MZ.safe.has(c):true,ign:!!ign};};
const rest=COMZ.rest=()=>{if(WHO===null)return;const s=slot(WHO);for(const k of KEYS){s[k]=MZ[k];MZ[k]=HOME.k[k];}fp=HOME.fp;VIT.down=HOME.dn;MZRM.spd=HOME.spd;WHO=null;};
const enter=q=>{HOME={fp,dn:VIT.down,spd:MZRM.spd,k:{}};const s=slot(q.id);for(const k of KEYS){HOME.k[k]=MZ[k];MZ[k]=s[k];}MZ.pv=q.vel;fp=q.fp;VIT.down=q.dn?{}:null;MZRM.spd=q.vel.length();WHO=q.id;};
/* f in the host's own place, for a moment */const home=f=>{if(WHO===null)return f();const w=WHO,a=fp,b=VIT.down,E=CUR,n=E&&E.near;fp=HOME.fp;VIT.down=HOME.dn;WHO=null;if(E)E.near=E.coD;try{return f();}finally{fp=a;VIT.down=b;WHO=w;if(E)E.near=n;}};
/* f in friend id's place */const as=COMZ.as=(id,f)=>{const q=id==='h'||id===WHO?null:COF.PL.get(id);if(!q||!q.fp.p)return id==='h'?home(f):f();return home(()=>{enter(q);try{return f();}finally{rest();}});};
COMZ.who=()=>WHO;COMZ.fr=()=>FR;COMZ.other=E=>E.co!=null&&E.co!==(COMZ.g?CO.id:'h');COMZ.near=E=>E.coN<58;
/* fp of the one it is after (its eyes follow him) */COMZ.of=E=>{const id=E.co;if(id==null||id===(COMZ.g?CO.id:'h'))return HOME&&WHO!==null?HOME.fp:fp;const q=COF.PL.get(id);return q&&q.fp.p?q.fp:fp;};
/* whom it goes for: the nearest who can be hurt; who hit it in the last 6 s counts 12 m nearer, and it stays with one it has */
const pick=E=>{const T=sec();let b=null,bd=1e9,near=1e9,any='h',ad=1e9;const m=(id,p,ok)=>{const d=p.angleTo(E.p)*R;if(id==='h')E.coD=d;else near=Math.min(near,d);if(d<ad){ad=d;any=id;}const s=d-(E.coH===id&&T-E.coHT<6?12:0)-(E.co===id?3:0);if(ok&&s<bd){bd=s;b=id;}};E.coD=99;if(HQ.me)m('h',HQ.me,!HQ.safe&&!HQ.ign);for(const q of FR)m(q.id,q.p,!q.mz.safe&&!q.mz.ign);E.coN=near;return b??any;};
COMZ.turn=E=>{const id=E.co=pick(E);CUR=E;grow(E);/* nobody has a body for it here, but a friend sees it: is it on a wall when he comes? */if(!E.mdl&&!E.coW&&E.coN<58){E.coW=1;if(!E.wl&&E.coN>14&&E.coD>14&&Math.random()<(E.lurk?1:.4))mzWallPut(E);}
  if(id==='h'){rest();COMZ.ign=HQ.ign||HQ.safe;return HQ;}const q=COF.PL.get(id);if(WHO!==id){rest();enter(q);}COMZ.ign=q.mz.ign||q.mz.safe;return q.mz;};
/* two of us at it: it stands more, once (in the Depths: 6deep) */const grow=E=>{if(E.coG||E.role||MZRD.on||!(E.coD<30&&E.coN<30))return;E.coG=1;let n=0;for(const q of FR)if(q.p.angleTo(E.p)*R<30)n++;const k=1+.35*n;E.k*=k;for(let i=0;i<E.part.length;i++)E.part[i]*=k;};
/* what the old code does with his ears and eyes */
{const f0=purpleVoice;purpleVoice=function(){return WHO===null?f0.apply(this,arguments):home(()=>f0.apply(this,arguments));};}
{const f0=mzCry;mzCry=function(){return WHO===null?f0.apply(this,arguments):home(()=>f0.apply(this,arguments));};}
{const f0=sample;sample=function(){if(WHO!==null&&CUR&&CUR.coD>16)return null;return f0.apply(this,arguments);};}
{const f0=mzSide;mzSide=function(E,f){if(WHO===null)return f0.apply(this,arguments);_a.copy(mzWorld(E)).normalize().sub(fp.p);const u=fp.p,x=_b.crossVectors(fp.f,u),a=Math.atan2(_a.dot(x),_a.dot(fp.f));return f?Math.sin(a):Math.abs(a);};}
{const f0=mzBonk;mzBonk=function(E,k){if(WHO!==null)return;return f0.apply(this,arguments);};}
{const f0=hurt;hurt=function(){return WHO!==null?false:f0.apply(this,arguments);};}
{const f0=mzRandomCell;mzRandomCell=function(m){let c=f0.apply(this,arguments);if(host())for(let k=0;k<12&&FR.some(q=>mzCellDir(c,_a).angleTo(q.p)*R<(m||0));k++)c=f0.apply(this,arguments);return c;};}
/* how many come right up to one, how many come after him at all: counted for each of us */
{const f0=mzRanks;mzRanks=function(){if(!host()||!FR.length)return f0();const L=new Map([['h',[]]]);for(const q of FR)L.set(q.id,[]);for(const E of MZ.mons)if(!E.dead&&E.mode!=='wander'&&E.mode!=='idle'){const l=L.get(E.co??'h'),q=E.co&&E.co!=='h'?COF.PL.get(E.co):null,d=q?q.p.angleTo(E.p)*R:E.near;if(l&&d<14)l.push(d);}
  for(const[id,l]of L){l.sort((a,b)=>a-b);const w=()=>MZRD.on?99:rnd(6*mzWild()*mzLevel().en)-1,o=id==='h'?MZ:slot(id);o.hold=l[2]??1e9;o.hn=l.length;o.hc=id==='h'?w():as(id,w);}};}
/* he comes to in the clearing: those that got him don't stand there waiting */
const woke=q=>{if(!q.dn&&q.dw&&!MZRD.on)safely(mzAway);q.dw=q.dn;};
/* ================= hit by one of them: tested here, against me ================= */
const brush=E=>{if(E.dead||!fp||fp.inRocket||VIT.down)return;const G=E.role==='boss';if(G&&!E.tail){COMZ.boss(E);return;}const m=G?'sting':E.mode,X=m==='sting'?E.tail:null,J=m==='jump'?E.j:null;if(m!=='attack'&&!X&&!(J&&J.ph!=='crouch')){E.bH=0;return;}
  /* a new one of the same kind right after the last */const t=m==='attack'?E.clipT:X?X.t:J.t;if(t<(E.bT||0)-.25&&!(J&&J.ph==='land'))E.bH=0;E.bT=t;if(E.bH)return;
  const me=_c.copy(fp.p).normalize(),d=E.p.angleTo(me)*R,y=fp.y||0;if(d>14||typeof playerIgnored==='function'&&playerIgnored()||!MZRD.on&&MZ.safe.has(mzCellOf(me)))return;
  if(m==='attack'){if(t>.5){E.bH=1;if(t<.75&&d<MZ_MS*1.25)mzBonk(E,'Bite');}}
  else if(X){if(t>.57&&t<.82&&_a.copy(me).multiplyScalar(R+y+.9).distanceTo(X.to)<1.15){E.bH=1;mzBonk(E,'Sting');}}
  else if(J.ph==='fly'?d<1.35&&Math.abs((E.hop||0)-y)<1.6:t<.14&&d<2.1&&y<1.3){E.bH=1;mzBonk(E,'Leap');}};
/* ================= who has hit it, and who is paid ================= */
COMZ.far=E=>COMZ.g?E.coPay===false:!!E.coHit&&!E.coHit.has('h')&&!(E.p.angleTo((HOME&&WHO!==null?HOME.fp:fp).p)*R<PAY);
let REM=0,HB=[];
{const f0=mzTell;mzTell=function(){if(REM)return;return f0.apply(this,arguments);};}
{const f0=mzHitPart;mzHitPart=function(E,i,o){if(!COMZ.on||REM||E.dead||!(E.part[i]>0))return f0.apply(this,arguments);if(!COMZ.g){(E.coHit||(E.coHit=new Set())).add('h');E.coH='h';E.coHT=sec();return f0.apply(this,arguments);}
  if(!E.coId)return f0.apply(this,arguments);const had=E.part[i],r=f0.apply(this,arguments),d=had-Math.max(0,E.part[i]),v=o&&o.dir||E.h;if(d>0&&HB.length<80)HB.push([E.coId,i,rnd(d*100),E.part[i]>0?0:1,rnd(v.x*100),rnd(v.y*100),rnd(v.z*100)]);if(E.dead)E.coDt=sec();return r;};}
/* on a shield, on a guardian: no part goes, the whole blow is told */COMZ.blow=(E,i,dmg,dir)=>{const v=dir||E.h;if(HB.length<80)HB.push([E.coId,i,rnd(dmg*100),2,rnd(v.x*100),rnd(v.y*100),rnd(v.z*100)]);};COMZ.rem=()=>REM;
CO.kind('mh',{from:'guest',clean:d=>Array.isArray(d)&&d.length<=80?d:null,do:(L,by)=>{if(!host())return;const q=COF.PL.get(by);if(!q||q.dn)return;const t=sec();if(!(t-q.mT<1)){q.mT=t;q.mN=0;}
  for(const a of L){if(!vec(a,7)||++q.mN>90)continue;const E=byId.get(a[0]),i=int(a[1],0,MZP.length-1);if(!E||E.dead||!(E.part[i]>0)||E.p.angleTo(q.p)*R>130)continue;const dir=new V3(num(a[4],-100,100),num(a[5],-100,100),num(a[6],-100,100));if(dir.lengthSq()<1)dir.copy(E.h);dir.normalize();const dmg=num(a[2],0,40000)/100;
    (E.coHit||(E.coHit=new Set())).add(by);E.coH=by;E.coHT=t;REM=1;try{mzHitPart(E,i,{dmg:a[3]===2?dmg:a[3]?Math.max(dmg,E.part[i]):Math.min(dmg,E.part[i]*.98),dir,raw:1,own:false,chain:1});}catch(e){console.warn('friends maze',e);}finally{REM=0;}}}});
/* ================= the host: what there is, and what it does ================= */
let ids=0,ht=0,bytes=0;const byId=new Map(),G=new Map(),MODE=['wander','idle','chase','attack','jump','sting','drop','fall'],MOVE=[];
const zaOf=E=>{const A=E.za;if(!A||E.den||!E.mdl||A.wall&&!A.on||A.id==='greet'&&!A.on||A.id==='sleep')return 0;return[A.id,A.s?1:0,rnd(Math.min(A.d,60)*100),rnd((A.y||0)*100),A.wall?rnd((E.zd||1)*100):0];};
const put=E=>{const m=E.role==='boss'&&E.tail?'sting':E.mode,J=E.j,X=E.tail,D=E.drop;let j=0;if(m==='jump'&&J)j=J.ph==='crouch'?[0,rnd(J.c*100)]:J.ph==='fly'?[1,rnd(J.T*100),rnd(J.h*100),rnd((J.y0||0)*100),...J.from.toArray().map(q5),...J.to.toArray().map(q5)]:[2];else if(m==='sting'&&X)j=X.t<.48?[0]:[1,...X.to.toArray().map(v=>rnd(v*100))];else if(m==='drop'&&D)j=[rnd(D.T*100),rnd(D.y*100),...D.P.toArray().map(v=>rnd(v*100))];
  const N=E.den;return[Math.max(0,MODE.indexOf(m)),E.part.map(v=>rnd(Math.max(0,v)*100)),E.co||'h',zaOf(E),j,N?[MZXM.dens.indexOf(N.D),N.D.kd,N.s,...N.h.toArray().map(v=>rnd(v*100))]:0,E.role==='nap'?1:0,E.pat&&E.pat.L===E?1:0,COMZ.xput(E)];};
const time=E=>E.role==='boss'?E.tail?E.tail.t:E.bt==='rest'&&E.bite>0?E.bite:E.bT:E.mode==='attack'?E.clipT:E.mode==='jump'&&E.j?E.j.t:E.mode==='sting'&&E.tail?E.tail.t:E.mode==='drop'&&E.drop?E.drop.t:0;
/* where: on the ground [p, h, hop], or on a wall [the wall's foot, its normal, how far up, heading, how far over the top, which side] */
const pos=E=>{const W=E.wl;if(!W)return[q5(E.p.x),q5(E.p.y),q5(E.p.z),rnd(E.h.x*100),rnd(E.h.y*100),rnd(E.h.z*100),rnd((E.hop||0)*50)];const g=_b.copy(W.x).normalize();return[q5(g.x),q5(g.y),q5(g.z),rnd(W.n.x*200),rnd(W.n.y*200),rnd(W.n.z*200),rnd(W.a*100),rnd(W.th*100),W.c==null?-1:rnd(W.c*100),_c.crossVectors(g,W.n).dot(W.t)>0?1:0];};
COMZ.info=E=>[rnd((E.sc||1)*100),rnd((E.k||1)*100),rnd((E.spd||1)*100)];
const send=(k,o,id)=>{CO.send(k,o,k==='mp'?{to:id,u:1}:{to:id});bytes+=JSON.stringify(o).length;};
const source=()=>{const T=now(),dead=[],live=new Set();for(const E of MZ.mons){if(E.coX)continue;if(!E.coId){if(E.dead)continue;E.coId=++ids;byId.set(ids,E);}else if(!E.dead&&!byId.has(E.coId))byId.set(E.coId,E);/* back above ground */live.add(E.coId);if(E.dead){E.coX=1;byId.delete(E.coId);const v=E.vel||E.h;dead.push([E.coId,[E.coId,1,E.part[7]>0?0:1,rnd(v.x*50),rnd(v.y*50),rnd(v.z*50),E.coHit?[...E.coHit].join(''):'']]);}}
  for(const[i,E]of byId)if(!live.has(i)){byId.delete(i);dead.push([i,[i,0]]);}
  const memo=new Map(),of=E=>{let m=memo.get(E);if(!m){const s=put(E),j=JSON.stringify(s);if(j!==E.coS){E.coS=j;E.coV=(E.coV||0)+1;}memo.set(E,m={s,t:rnd(time(E)*100),p:null});}return m;};
  for(const q of FR){let g=G.get(q.id);if(!g)G.set(q.id,g=new Map());const N=[],St=[],D=[],P=[];for(const[i,d]of dead)if(g.delete(i))D.push(d);
    for(const[i,E]of byId){const m=E.p.angleTo(q.p)*R,h=g.get(i);if(m>(h?SEE+8:SEE)){if(h){g.delete(i);D.push([i,0]);}continue;}const M=of(E);
      if(!h){if(N.length>30)continue;N.push([i,COMZ.info(E),M.s,M.t,pos(E)]);g.set(i,{v:E.coV,t:T,s:'',k:0});continue;}
      if(h.v!==E.coV){h.v=E.coV;St.push([i,M.s,M.t,rnd((E.k||1)*100)]);}
      if((T-h.t+MOD)%MOD>=(m<26?90:m<45?180:300)){const a=M.p||(M.p=pos(E)),s=a.join();if(s!==h.s){h.s=s;h.k=1;h.t=T;P.push([i,...a]);}else if(h.k){h.k=0;h.t=T;P.push([i,...a]);}}}
    if(N.length||St.length||D.length)send('mn',{T,l:COMZ.lay(),n:N,s:St,d:D},q.id);for(let i=0;i<P.length;i+=20)send('mp',[T,P.slice(i,i+20)],q.id);}
  for(const id of G.keys())if(!COT.L.has(id))G.delete(id);};
CO.kind('mq',{from:'guest',clean:d=>d===0?[]:vec(d,d&&d.length)&&d.length<60?d:null,do:(d,by)=>{const g=G.get(by);if(!g)return;if(!d.length)g.clear();else for(const i of d)g.delete(i);}});
/* ================= the guest: the same ones ================= */
const E_=new Map(),T0=T=>{let d=T-CO.now()%MOD;if(d>MOD/2)d-=MOD;if(d<-MOD/2)d+=MOD;return CO.now()+d;},arr=(v,n)=>Array.isArray(v)&&v.length<=n?v:[];
/* a row of a place → {p,h,hop} or {w, x,n,a,th,c,sg} */
const row=a=>{if(vec(a,7)){const p=new V3(a[0],a[1],a[2]),h=new V3(a[3],a[4],a[5]);if(p.length()<5e4||p.length()>2e5)return null;p.normalize();h.addScaledVector(p,-h.dot(p));if(h.lengthSq()<1)h.copy(basisAt(p)[0]);return{p,h:h.normalize(),hop:num(a[6],0,1500)/50};}
  if(!vec(a,10))return null;const x=new V3(a[0],a[1],a[2]),n=new V3(a[3],a[4],a[5]);if(x.length()<5e4||x.length()>2e5||n.length()<50)return null;x.normalize();n.addScaledVector(x,-n.dot(x)).normalize();return{w:1,x,n,a:num(a[6],-400,900)/100,th:num(a[7],-400,400)/100,c:a[8]<0?null:num(a[8],0,315)/100,sg:a[9]?1:-1};};
const wall=(E,d)=>{const x=d.x.clone().multiplyScalar(R),t=new V3().crossVectors(d.x,d.n).multiplyScalar(d.sg).normalize(),c=mzCellOf(_a.copy(x).addScaledVector(d.n,.6).normalize()),W={X:[x.clone().addScaledVector(t,-5),x.clone().addScaledVector(t,5)],N:[d.n,d.n],S:[0,10],C:[c,c],Q:[null,null],s:5,s0:0,i:0,end:10,a:d.a,th:d.th,c:d.c,go:d.c!=null?{p:{c},m:c}:null,T:1,y:0,x:new V3(),n:new V3(),t:new V3(),P:new V3(),up:new V3(),f:new V3()};mzWallAt(E,W);return W;};
const STx=s=>{if(!Array.isArray(s)||s.length!==9||!vec(s[1],MZP.length))return null;const j=s[4]===0?null:Array.isArray(s[4])&&s[4].length<=10&&s[4].every(fin)?s[4]:null,z=Array.isArray(s[3])&&s[3].length===5&&typeof s[3][0]==='string'&&MZXM.DO&&Object.hasOwn(MZXM.DO,s[3][0])?[s[3][0],...s[3].slice(1).map(v=>num(v,-1e4,1e4))]:0,N=Array.isArray(s[5])&&s[5].length===6&&['sleep','tug','feed','dig','spar'].includes(s[5][1])?s[5]:0;return{m:MODE[int(s[0],0,MODE.length-1)],part:s[1].map(v=>num(v,0,1e6)/100),co:/^[h1-7]$/.test(s[2])?s[2]:'h',za:z,j,den:N&&vec(s[5].slice(3))&&int(N[0],0,200,-1)>=0?N:0,nap:s[6]?1:0,lamp:s[7]?1:0,x:COMZ.xclean(s[8])};};
const den=(E,N)=>{if(!N){if(E.den){const D=E.den.D,i=D.m.indexOf(E);if(i>=0)D.m.splice(i,1);if(!D.m.length){const k=MZXM.dens.indexOf(D);if(k>=0)MZXM.dens.splice(k,1);for(const o of[D.o,D.o2])if(o&&o.parent)o.parent.remove(o);}E.den=null;E.za=null;}return;}if(E.den&&E.den.k===N[0])return;let D=MZXM.dens.find(q=>q.co===N[0]);if(!D)MZXM.dens.push(D={co:N[0],kd:N[1],heap:N[1]==='sleep',na:1,c:mzCellOf(E.p),m:[],o:null});const h=new V3(N[3],N[4],N[5]);h.addScaledVector(E.p,-h.dot(E.p));if(h.lengthSq()<1)h.copy(E.h);E.den={D,s:int(N[2],0,2),p:E.p.clone(),h:h.normalize(),k:N[0]};D.m.push(E);};
const lamp=(E,on)=>{const P=MZRM.pat.find(p=>p.L===E);if(on&&!P)MZRM.pat.push({L:E,m:[E],T:{w:new V3(),k:'mzc'+E.coId}});};
/* what it does now, begun t seconds ago */
const set=(E,s,t,first)=>{if(E.dead)return;for(let i=0;i<s.part.length;i++){const v=Math.min(first?1e9:E.part[i],s.part[i]);if(!first&&E.part[i]>0&&!(v>0)&&i!==7){E.part[i]=0;mzLose(E,i,E.h);}else if(v>0||i!==7||first)E.part[i]=v;}
  E.co=s.co;E.role=s.nap?'nap':E.coR||null;if(E.coR)COMZ.xset(E,s.x,t,first);den(E,s.den);if(s.lamp)lamp(E,1);const z=s.za;if(z&&!(E.za&&E.za.id===z[0])&&!E.den){E.zs=0;E.za={id:z[0],s:z[1],t:0,w:0,d:z[2]/100,y:z[3]/100};if(z[4]){E.zd=z[4]/100;E.za.wall={n:E.h.clone()};E.za.on=1;}}else if(!z&&E.za&&!E.den&&E.za.id!=='roar')E.za.d=Math.min(E.za.d,E.za.t);
  const m=s.m,j=s.j;if(m!=='jump')E.j=null;if(m!=='sting')E.tail=null;if(m!=='drop')E.drop=null;if(m!=='jump'&&E.mode==='jump')E.hop=0;
  if(m==='attack'){if(E.mode!=='attack'||t<E.clipT-.3){E.clipT=t;E.bH=0;E.cur=null;mzPlay(E,'Bite',{once:true,fade:.12});}}
  else if(m==='jump'&&j){if(j[0]===0){E.j={ph:'crouch',t,k:0,c:num(j[1],10,300)/100,T:.7,aim:null};E.bH=0;if(!first&&j[1]>50)purpleVoice('snarl',E,{force:1,g:1.2});}
    else if(j[0]===1&&j.length===10){const a=new V3(j[4],j[5],j[6]).normalize(),b=new V3(j[7],j[8],j[9]).normalize(),x=new V3().crossVectors(a,b);if(x.lengthSq()<1e-12)x.copy(E.h).cross(a);E.j={ph:'fly',t,k:0,T:num(j[1],10,500)/100,h:num(j[2],0,900)/100,y0:num(j[3],0,900)/100,from:a,to:b,ax:x.normalize(),ang:a.angleTo(b)};E.wl=null;if(!first){E.cur=null;mzPlay(E,'Bite',{once:true,fade:.08,ts:1.1});purpleVoice('screech',E,{force:1,r:1.06});mzCry(E,'whoosh-medium-soft',{g:.5,rate:.8});}}
    else if(j[0]===2){E.j={ph:'land',t,k:1};E.hop=0;if(!first){E.b.vy=-3.4;if(E.near<16)sample('impact-medium-soft',{rate:.7,g:.5*(1-E.near/16)});}}}
  else if(m==='sting'&&j){if(j[0]===0||!E.tail){if(!E.tail){E.tail={t,to:E.p.clone().multiplyScalar(R+.8)};E.bH=0;mzPlay(E,'Idle',{ts:1.6});if(!first)purpleVoice('click',E,{force:1,g:1.2});}}if(j[0]===1&&j.length===4){E.tail.fin=new V3(j[1],j[2],j[3]).multiplyScalar(.01);E.tail.t=Math.max(t,.48);}}
  else if(m==='drop'&&j&&j.length===5){E.drop={t,T:num(j[0],5,500)/100,y:num(j[1],0,1200)/100,P:new V3(j[2],j[3],j[4]).multiplyScalar(.01)};E.wl=null;if(!first&&E.near<24)cue('mazeDrop',{g:hearK(E.p.clone().multiplyScalar(R),24)});}
  if(E.mode==='drop'&&m!=='drop'){E.b.vy=-3.4;if(E.near<16)sample('impact-medium-soft',{rate:.8,g:.4*(1-E.near/16)});}
  E.mode=E.coM=m;};
/* between two places it was at */
const glide=(E,t,dt)=>{const B=E.coB;while(B.length>1&&B[1][0]<=t)B.shift();const a=B[0],b=B[1];if(!a)return;const A=a[1],Z=b&&t>a[0]?b[1]:null,k=Z?Math.min(1,(t-a[0])/(b[0]-a[0])):0;let sp=0;const at=d=>d.w?d.x:d.p;E.hop=0;
  if(Z){_a.copy(at(Z)).sub(at(A)).multiplyScalar(R/((b[0]-a[0])/1000));sp=Math.min(14,_a.length());(E.vel||(E.vel=new V3())).lerp(_a,Math.min(1,dt*14));}else if(E.vel)E.vel.multiplyScalar(Math.pow(.001,dt));
  if(!A.w&&(!Z||!Z.w)){E.wl=null;if(Z){E.p.copy(A.p).lerp(Z.p,k).normalize();E.h.lerp(_a.copy(A.h).lerp(Z.h,k),.6);E.hop=A.hop+(Z.hop-A.hop)*k;}else{E.p.copy(A.p);E.h.lerp(A.h,.4);E.hop=A.hop;}E.h.addScaledVector(E.p,-E.h.dot(E.p));if(E.h.lengthSq()<1e-4)E.h.copy(A.h);E.h.normalize();E.cell=mzCellOf(E.p);}
  else if(!Z)E.wl=wall(E,A);
  else if(A.w&&Z.w&&(A.c==null)===(Z.c==null)&&A.sg===Z.sg){E.wl=wall(E,{x:A.x.clone().lerp(Z.x,k).normalize(),n:A.n.clone().lerp(Z.n,k).normalize(),a:A.a+(Z.a-A.a)*k,th:A.th+(Z.th-A.th)*k,c:A.c==null?null:A.c+(Z.c-A.c)*k,sg:A.sg});sp=Math.hypot(sp,(Z.a-A.a)/((b[0]-a[0])/1000));}
  else{/* off the floor onto the wall, or over its top: from the one to the other */const f=d=>{if(d.w)return wall(E,d);E.p.copy(d.p);E.h.copy(d.h);return{P:d.p.clone().multiplyScalar(R+Math.max(0,groundH(d.p))),up:d.p.clone(),f:d.h.clone()};},u=f(A),v=f(Z),W=Z.w?v:u;const P=u.P.clone().lerp(v.P,k),U=u.up.clone().lerp(v.up,k).normalize(),F=u.f.clone().lerp(v.f,k);F.addScaledVector(U,-F.dot(U)).normalize();W.P.copy(P);W.up.copy(U);W.f.copy(F);E.wl=W;E.p.copy(P).normalize();}
  E.sp=(E.sp||0)+(sp-(E.sp||0))*Math.min(1,dt*10);};
COMZ.step=(E,dt,near)=>{if(!E.coB)return;const t=CO.now()-LATE;while(E.coQ.length&&E.coQ[0][0]<=t){const q=E.coQ.shift();set(E,q[1],q[2]+Math.min(1.5,(t-q[0])/1000));if(E.dead)return;}E.mode=E.coM;
  const J=E.mode==='jump'?E.j:null;if(J&&J.ph==='fly'){J.t+=dt;const k=J.k=Math.min(1,J.t/J.T);E.wl=null;E.p.copy(J.from).applyAxisAngle(J.ax,J.ang*k).normalize();E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();E.hop=J.h*4*k*(1-k)*(J.y0?.6:1)+(J.y0||0)*(1-k*k);E.cell=mzCellOf(E.p);}
  else{glide(E,t,dt);if(J)J.t+=dt;if(J&&J.ph==='land')E.hop=0;}
  if(E.coR)COMZ.xstep(E,dt,near);if(E.mode==='attack')E.clipT+=dt;else if(E.mode==='drop'&&E.drop){E.wl=null;E.drop.t+=dt;}
  else if(E.mode==='sting'&&E.tail){const X=E.tail,q=COMZ.of(E);X.t+=dt;if(X.fin)X.to.copy(X.fin);else if(q&&X.t<.48){const l=mzClip2(E.p,q.p.clone().normalize(),8.2)||E.p.clone().addScaledVector(E.h,2/R).normalize();X.to.copy(l).multiplyScalar(R+(X.t<.3?.9:Math.max(.35,Math.min(2.2,(q.y||0)+.8))));}if(!X.snd&&X.t>.5){X.snd=1;mzCry(E,'whoosh-fast-soft',{g:.7,rate:1.15});purpleVoice('hiss',E,{force:1,r:1.15});}}
  if(E.mdl&&near){const m=E.mode;if(m!=='attack'&&m!=='jump'&&m!=='sting')mzPlay(E,'Idle',{ts:1+E.sp*.3});mzPose(E,dt);}};
const drop=E=>{mzAim(E,false);if(E.coR)MZRN.monOff(E);den(E,0);mzMdlOff(E);const i=MZ.mons.indexOf(E);if(i>=0)MZ.mons.splice(i,1);};
COMZ.make=(info,E)=>{E.sc=int(info[0],40,400)/100;E.k=num(info[1],1,1e5)/100;E.spd=num(info[2],10,400)/100;if(E.sc===1)delete E.sc;if(E.spd===1)delete E.spd;};
const add=(a,T)=>{if(!Array.isArray(a)||a.length!==5||E_.size>300)return;const id=int(a[0],1,1e9),s=STx(a[2]),r=row(a[4]);if(!id||!Array.isArray(a[1])||!s||!r)return;const old=E_.get(id);if(old){E_.delete(id);drop(old);}
  const E={p:new V3(),cell:0,prevCell:-1,to:-1,h:new V3(1,0,0),mode:'wander',k:1,part:MZP.map(()=>1),b:{y:0,vy:0,pt:0,vp:0,rl:0,vr:0,off:0,roll:0},near:99,dead:false,fall:0,idleT:9e9,atkT:0,jumpT:0,cur:null,clipT:0,mdl:null,hitDone:false,sq:0,coId:id,coB:[[T,r]],coQ:[],coW:1};
  if(r.w){E.p.copy(r.x);E.h.copy(r.n);}else{E.p.copy(r.p);E.h.copy(r.h);}E.cell=mzCellOf(E.p);COMZ.make(a[1],E);E_.set(id,E);MZ.mons.push(E);set(E,s,num(a[3],0,1e6)/100,1);glide(E,0,.016);};
const gone=d=>{const E=E_.get(d[0]);if(!E)return;E_.delete(d[0]);if(d[1]!==1){if(!E.dead)drop(E);return;}if(E.dead)return;const dir=new V3(num(d[3],-900,900)||0,num(d[4],-900,900)||0,num(d[5],-900,900)||0);if(dir.lengthSq()<1)dir.copy(E.h);dir.normalize();
  const had=typeof d[6]==='string'&&d[6].includes(CO.id);E.coPay=had||!!fp&&E.p.angleTo(fp.p)*R<PAY;den(E,0);REM=1;try{if(d[2]&&E.part[7]>0){E.part[7]=0;mzLose(E,7,dir);}if(!E.dead)mzDie(E);}finally{REM=0;}};
const wipe=()=>{for(const E of E_.values())drop(E);E_.clear();HB=[];if(MZXM.dens.some(D=>D.co!=null))MZXM.dens=[];};
CO.kind('mn',{from:'host',clean:d=>{d=obj(d);return d?{T:num(d.T,0,MOD),l:int(d.l,0,1e9),n:arr(d.n,60),s:arr(d.s,400),d:arr(d.d,400)}:null;},do:d=>{if(!COMZ.g||!MZ.on||MZ.mons!==lastM||d.l!==COMZ.lay())return;const T=T0(d.T);for(const a of d.d)if(Array.isArray(a))safely(gone,a);for(const a of d.n)safely(add,a,T);for(const a of d.s){const E=Array.isArray(a)&&E_.get(a[0]),s=E&&STx(a[1]);if(s&&!MZRD.on&&fin(a[3])){/* it has grown since he told me of it (grow): its parts stand more here too */const k=num(a[3],1,1e5)/100/(E.k||1);if(k>1.02&&k<12){E.k*=k;for(let i=0;i<E.part.length;i++)E.part[i]*=k;}}if(s&&E.coQ.length<60)E.coQ.push([T,s,num(a[2],0,1e6)/100]);}}});
CO.kind('mp',{from:'host',clean:d=>Array.isArray(d)&&fin(d[0])&&Array.isArray(d[1])&&d[1].length<40?d:null,do:d=>{if(!COMZ.g)return;const T=T0(num(d[0],0,MOD));for(const a of d[1]){const E=Array.isArray(a)&&E_.get(a[0]),r=E&&row(a.slice(1));if(!r)continue;const B=E.coB,l=B[B.length-1];if(l&&T<=l[0])continue;/* it stood still till just now */if(l&&T-l[0]>450)B.push([T-120,l[1]]);B.push([T,r]);if(B.length>14)B.shift();}}});
/* ================= every frame ================= */
let mt=0,away=0;const begin=dt=>{const g=!!(MZ.on&&COT.guest()&&CO.role),on=MZ.on&&!!state&&!!state.maze&&COT.in()&&(g||COT.host()&&COT.L.size>0);if(on!==COMZ.on||g!==COMZ.g){COMZ.on=on;COMZ.g=g;lastM=null;G.clear();FR=[];if(!on||!g){E_.clear();}if(!on){S.clear();for(const E of MZ.mons)E.co=E.coW=undefined;/* a guest whose friend is gone has a maze of his own from now on */for(let i=MZ.mons.length-1;i>=0;i--)if(MZ.mons[i].coB)drop(MZ.mons[i]);}else if(g){mzMonClear();MZXM.dens=[];}}
  if(!on)return;
  if(g){MZ.respawn.length=0;if(MZ.mons!==lastM){for(const E of MZ.mons.slice())if(E.coB)drop(E);E_.clear();MZXM.L=MZ.mons;MZRM.mons=MZ.mons;MZXM.dens=[];MZRM.pat=[];lastM=MZ.mons;CO.send('mq',0);mt=2;}/* the line was gone and is back: all of them anew, also those that stand still */if(CO.st!=='out')away=1;else if(away){away=0;CO.send('mq',0);}if((mt-=dt)<0){mt=1;const L=[],t=sec();for(const[i,E]of E_)if(E.dead&&t-(E.coDt||t)>2.5)L.push(i);for(const i of L)E_.delete(i);if(L.length)CO.send('mq',L.slice(0,50));}return;}
  FR=[];for(const id of COT.L.keys()){const q=COF.PL.get(id);if(!q||!q.fp.p||(q.lay||0)!==COMZ.lay())continue;q.mz=spot(q.p,q.ig||q.dn);q.fp.p=q.p;woke(q);FR.push(q);}HQ=spot(fp&&!fp.inRocket?fp.p.clone().normalize():null,HID.on||playerIgnored()||MZRD.on&&(!!MZRD.tr||CIN.on||MZRN.shown()));};
const end=dt=>{if(!COMZ.on)return;const L=MZ.mons;if(host()){for(let i=0;i<L.length;i++){const E=L[i];if(E.co!=null&&E.co!=='h'&&E.coD<14)brush(E);E.near=E.coD!=null&&!E.dead?mzWorld(E).distanceTo(_a.copy(fp.p).multiplyScalar(R)):E.near;}if((ht-=dt)<=0){ht=ht<-HZ?HZ:ht+HZ;source();}}else{for(let i=0;i<L.length;i++)if(L[i].near<14)brush(L[i]);if(HB.length){CO.send('mh',HB);HB=[];}}};
{const f0=mazeTick;mazeTick=function(dt){if(CO.role||COMZ.on)safely(begin,dt);if(!COMZ.on)return f0(dt);try{f0(dt);}finally{rest();}safely(end,dt);};}
{const f0=mzMonClear;mzMonClear=function(){f0.apply(this,arguments);E_.clear();byId.clear();for(const g of G.values())g.clear();};}
COMZ.stat=()=>({on:COMZ.on,g:COMZ.g,lv:COMZ.lv,n:COMZ.g?E_.size:byId.size,all:MZ.mons.length,fr:FR.map(q=>q.id),bytes});COMZ.byId=i=>COMZ.g?E_.get(i):byId.get(i);
}
