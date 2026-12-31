/* ---------- playing with friends: the War Zone for several (13zy-co-9out-2war) ---------- the design: tools/friends/PLAN.md, "Step 3"; the trip there 9out-0trip, the foes on the line 9out-1foes
   The world itself: spartaNew (13f) makes it from chance, so the host's is sent (COT.W.sparta): water, places of the front, boulders, pines and columns. The ruins between them (13zx-sparta sppPlace) follow from it and are the same everywhere. */
var COZ={};
{
const V3=THREE.Vector3,C=CO.C,KIND=new Set(['ssafe','scol','bed','bathtub','sink','boulder','pine']),SEAT=17.5;
const vec=(a,n=3)=>Array.isArray(a)&&a.length>=n&&a.every(x=>typeof x==='number'&&isFinite(x)),unit=a=>{if(!vec(a))return null;const l=Math.hypot(a[0],a[1],a[2]);return l>.5&&l<2?Math.abs(l-1)<1e-6?a.slice(0,3)/* to the last digit: the ruins are worked out from it */:[a[0]/l,a[1]/l,a[2]/l]:null;};
const wet=(L,n)=>(Array.isArray(L)?L:[]).filter(a=>vec(a,4)&&unit(a.slice(0,3))&&a[3]>0&&a[3]<200).slice(0,n);/* [x, y, z, width] */
COT.W.sparta={is:d=>!!C.obj(d)&&Array.isArray(d.wzr),
  make:()=>spartaNew(),
  pack:st=>({water:st.water,landing:st.landing,spSafe:st.spSafe,spBoss:st.spBoss,wzr:st.wzr,F:COZ.front(),I:Object.entries(st.items).filter(([,r])=>KIND.has(r.type)).map(([k,r])=>[k,r.type,r.p,r.f,r.h||0])}),
  /* trust nothing: another computer sent it */
  clean:d=>{d=C.val(d,30000,7);if(!C.obj(d)||!Array.isArray(d.I)||!Array.isArray(d.wzr)||!C.obj(d.water))return null;const st={v:2,size:500,theme:'earth',sparta:1,name:'Sparta',credits:0,lots:{},walls:{},floors:{},items:{},doors:{},storage:{},windows:{},nature:1,loose:1,plantsV:99,water:{v:6,lakes:wet(d.water.lakes,60),rivers:(Array.isArray(d.water.rivers)?d.water.rivers:[]).slice(0,40).map(r=>wet(r,400)).filter(r=>r.length>1),target:.05}};
    st.coF=COZ.frontClean(d.F);
    for(const k of['landing','spSafe','spBoss'])if(!(st[k]=unit(d[k])))return null;
    if(d.wzr.length!==12)return null;st.wzr=[];for(const q of d.wzr){const o=C.obj(q)&&unit(q.d),h=o&&unit(q.h);if(!h)return null;st.wzr.push({d:o,h,r:C.num(q.r,4,40,18)});}
    const t0=Date.now()-1e7;for(const q of d.I.slice(0,1500)){if(!Array.isArray(q)||typeof q[0]!=='string'||!/^s\d{1,5}$/.test(q[0])||!KIND.has(q[1]))continue;const p=unit(q[2]),f=unit(q[3]);if(!p||!f)continue;const r={type:q[1],p,f,t0};if(q[1]!=='boulder'&&q[1]!=='pine')r.placed=1;if(q[4])r.h=C.num(q[4],.3,8,2);st.items[q[0]]=r;}
    return st;},
  /* guest i's rocket: in a row behind the plaza, his friends' beside it, clear of ruins, trees and water */
  seat:(st,i)=>{const Rr=st.size/2,d=new V3(...st.spSafe).normalize(),h=new V3(...st.wzr[0].d);h.addScaledVector(d,-h.dot(d)).normalize();const x=new V3().crossVectors(h,d).normalize(),R0=R;R=Rr;try{const B=sppPlace(st).filter(o=>o.d.angleTo(d)*Rr<34).map(o=>[o.d,SPP[o.k].r]);for(const r of Object.values(st.items))if(r.type!=='ssafe'){const p=new V3(...r.p);if(p.angleTo(d)*Rr<34)B.push([p,RAD[r.type]||.8]);}for(const q of st.wzr)B.push([new V3(...q.d),q.r]);
      const at=(a,m)=>d.clone().multiplyScalar(Math.cos(m/Rr)).addScaledVector(h.clone().multiplyScalar(-Math.cos(a)).addScaledVector(x,Math.sin(a)),Math.sin(m/Rr)).normalize(),ok=p=>waterDist(p,st.water)>3&&B.every(([q,r])=>q.angleTo(p)*Rr>r+1.7);
      /* each has a slice of his own, so nobody has to know where the others are */const a0=(i%2?1:-1)*Math.ceil((i-1)/2)*.36*(i===1?0:1);let best=null;for(const m of[0,1.6,3.2,4.8,6.4]){for(const a of[0,.09,-.09])if(ok(at(a0+a,SEAT+m))){best=at(a0+a,SEAT+m);break;}if(best)break;}best=best||at(a0,SEAT+8);const f=d.clone().addScaledVector(best,-d.dot(best)).normalize();return{d:best.toArray(),f:f.toArray()};}finally{R=R0;}}};
/* ================= the front, as it stands at the host's ================= at a guest's WF.hf stands in for his own (wzF, 13f4), which stays as it is */
const own=()=>{const Q=PW.S('sparta');return Q.f||(Q.f={t:0,l:{},k:0});},IDS=()=>WZR.map(q=>q.id);
COZ.front=()=>{const f=own();return{t:f.t|0,k:f.k|0,pe:f.pe?1:0,l:Object.keys(f.l||{})};};
COZ.frontClean=d=>{d=C.obj(d)||{};const l={},I=IDS();for(const k of Array.isArray(d.l)?d.l.slice(0,12):[])if(I.includes(k))l[k]=1;return{t:C.int(d.t,0,I.length),k:C.int(d.k,0,99),l,...(d.pe?{pe:1}:{})};};
const guest=()=>COF.on&&COT.guest(),shut=()=>guest()&&!COF.making(),num=C.num,int=C.int,obj=C.obj,rnd=Math.round,V=a=>new V3(...a);
/* nobody of the guest's own game walks about out there: the host's do */
const NOQ=o=>({m:[],p:(o.at||new V3(0,1,0)).clone().normalize(),h:new V3(1,0,0),c:new V3(),home:new V3(0,1,0),mode:'patrol',n:0,lv:1,done:1,gone:1}),NOE=(p,h)=>({p:p&&p.isVector3?p.clone():new V3(0,1,0),h:h&&h.isVector3?h.clone():new V3(1,0,0),m:new THREE.Group(),api:{},balls:[],hp:0,maxHp:1,st:'idle',t:0,dead:true,gone:1,ally:1});
{const f0=window.wzSquad;window.wzSquad=function(o){if(shut())return NOQ(o);/* more of them for several */const n=COF.on&&COT.host()?COF.n():1;if(n>1&&o.roles&&o.reg!==-7){const L=['hop','lite',...(o.lv>2?['vet','bow']:[]),...(o.lv>4?['swd']:[])],R0=[...o.roles],m=Math.min(4,Math.ceil((n-1)*.5*Math.min(1,R0.length/4+.35)));for(let i=0;i<m;i++)R0.push(L[Math.floor(Math.random()*L.length)]);o={...o,roles:R0};}return f0(o);};}
for(const k of['wzDog','wzCatapult','wzChariot','wzElephant','wzRooster','wzEgg']){const f0=window[k];if(f0)window[k]=function(p,h){return shut()?NOE(p,h):f0.apply(this,arguments);};}
{const f0=window.wzTower;window.wzTower=function(p,to){if(shut())return NOE(p);const E=f0.apply(this,arguments);E.coTo=to.clone();return E;};}
{const f0=window.wzCart;window.wzCart=function(P,a,b){if(shut())return NOE(a);const E=f0.apply(this,arguments);E.coTo=b.clone();E.coP=P.i;return E;};}
{const f0=window.wzLock;window.wzLock=function(P){if(shut())return{p:P.d,man:[],open:true,draw(){},quit(){}};const o=f0.apply(this,arguments);o.E.coP=P.i;return o;};}
{const f0=window.wzFriend;window.wzFriend=function(o){const E=f0.apply(this,arguments);/* his posts throw at the host's, here they only stand */if(guest()&&o.post&&!COF.making())E.cool=1e9;return E;};}
{const f0=window.wzArmyNew;window.wzArmyNew=function(){WF.hf=guest()?(state.coF||{t:0,l:{},k:0}):null;return f0.apply(this,arguments);};}
{const f0=window.wzAgain;if(f0)window.wzAgain=function(){if(guest())return toast('Only your host can start it');return f0.apply(this,arguments);};}
/* ================= the soldiers on the line ================= */
const ST=['idle','form','wind','feint','bash','lunge','leap','belly','slide','slip','drop','rec2','bub','sneeze','empty','stag','rec','shoot','order','flee','cheer','trip','sat','duck'],MO=['patrol','fight','flee','hold','back'],MEN=['hop','vet','swd','fat','cap','bow','lite','bear','drm'],HATS=['hop','vet','swd','bow','fat','cap'];
const T1=E=>E.T>1e4?-1:rnd(E.T*100),st1=E=>Math.max(0,ST.indexOf(E.st)),QM=new Map();let qid=0;
const squadOf=(i,E,info)=>{let Q=QM.get(i[0]);if(!Q){if(QM.size>90)QM.clear();QM.set(i[0],Q={m:[],mode:'patrol',m0:'patrol',p:E.p.clone(),h:E.h.clone(),c:E.p.clone(),home:E.p.clone(),n:i[2],lv:info.l,reg:i[1]<0?null:i[1],t:0,T:9,call:0,see:1});}Q.m=Q.m.filter(e=>!e.gone);E.i=Q.m.length;Q.m.push(E);E.sq=Q;};
COF.KIND.s={is:E=>E.wz===1&&!E.ally&&MEN.includes(E.role0||E.role),
  info:E=>{const Q=E.sq;return{r:E.role0||E.role,l:E.lv,h:rnd(E.maxHp*10),z:rnd(E.m.scale.x*100),...(E.bty?{b:E.bty}:{}),...(Q?{q:[Q.coN||(Q.coN=++qid),Q.reg==null?-1:Q.reg<0?90:Q.reg,Q.n]}:{})};},
  clean:d=>MEN.includes(d.r)?{r:d.r,l:int(d.l,1,99,1),h:num(d.h,1,1e7,30)/10,z:num(d.z,50,250,100)/100,b:COF.word(d.b),q:Array.isArray(d.q)?[int(d.q[0],1,1e9),int(d.q[1],-1,99),int(d.q[2],1,40)]:null}:null,
  put:E=>[st1(E),T1(E),rnd(E.hp*10),(E.up?1:0)|(E.noSh?2:0)|(E.open>0?4:0)|(E.mode==='chase'?8:0)|(E.sb>0?16:0)|(E.umb>0?32:0),rnd(Math.min(1.2,E.wet||0)*5),Math.max(0,MO.indexOf(E.sq?E.sq.mode:'patrol'))],
  st:a=>Array.isArray(a)&&a.length===6&&a.every(x=>typeof x==='number'&&isFinite(x))?[ST[a[0]]||'idle',a[1]<0?1e9:Math.min(99,a[1]/100),num(a[2],0,1e7)/10,a[3]|0,num(a[4],0,6)/5,MO[a[5]]||'patrol']:null,
  make:(i,p,h)=>{const E=wzMake(i.r,p,i.l,{h});E.maxHp=i.h;E.m.scale.setScalar(i.z);E.api.r*=i.z;if(i.b)E.bty=i.b;E.armd=1;if(i.q)squadOf(i.q,E,i);return E;},
  set(E,s,t,first){const f=s[3];if(first||E.st!==s[0]||E.t>t+.35||t>E.t+.35){E.st=s[0];E.t=t;}E.T=s[1];if(!first&&s[2]<E.coHp-.05&&!(WZ.t-(E.coW&&E.coW.get(CO.id)||-9)<.4)){E.flash=1;if(E.P){E.P.stag=.45;E.P.sd=Math.random()<.5?-1:1;}}E.hp=E.coHp=s[2];E.up=f&1;if(f&2)E.noSh=1;E.open=f&4?.3:0;E.mode=f&8?'chase':'wander';E.sb=f&16?1:0;E.umb=f&32?E.umb>0?E.umb:2:0;E.wet=s[4];E.wind=E.st==='wind'||E.st==='bash'||E.st==='feint'?1:0;if(E.sq){E.sq.mode=s[5];E.sq.c.copy(E.p);E.sq.p.copy(E.p);}},
  step(E,dt,near,dc,glide){const sp=glide(E);E.t+=dt;E.ph+=dt*sp*3.2;E.kv.set(0,0,0);if(!near)return false;if(E.st==='bub'){WZ.bub=WZ.bub||[];WZ.bub.push(new V3().copy(E.p).multiplyScalar(R+E.alt+.85));}
    if(E.st==='belly'&&Math.random()<dt*14)spxDust(E,2,.6,.05,-.4);spPose(E,dt,sp);return false;},
  die(E,o,pay){E.kv.set(0,0,0);wzDownE(E,o,o.spot==='plume'||o.spot==='head'&&o.k==='gun');}};
/* the host's recruits who walk with him */
COF.KIND.r={is:E=>E.ally&&E.fol!=null,info:E=>({h:E.man&&E.man.hat||'',l:E.lv}),clean:d=>({h:HATS.includes(d.h)?d.h:'',l:int(d.l,1,99,1)}),put:E=>[st1(E),T1(E)],st:a=>Array.isArray(a)&&a.length===2?[ST[a[0]]||'idle',a[1]<0?1e9:num(a[1],0,9900)/100]:null,
  make:(i,p,h)=>{const E=wzFriend({at:p,h,lv:i.l,man:i.h?{hat:i.h}:null});E.fol=null;return E;},set(E,s,t){E.st=s[0];E.t=t;E.T=s[1];},step(E,dt,near,dc,glide){const sp=glide(E);E.t+=dt;E.ph+=dt*sp*3.2;if(near)spPose(E,dt,sp);return false;},die(E){wzRemove(E);}};
/* ================= the big ones ================= their own code runs at the guest's too, so they move as they do; what they decide, where they are and what they throw comes from the host */
const D9=(p,h,m)=>wzAt(p,h,0,m),MK={dog:(p,h,i)=>wzDog(p,h,i.l),cat:(p,h,i)=>wzCatapult(p,h,i.l),chariot:(p,h,i)=>wzChariot(p,h,i.l),ele:(p,h,i)=>wzElephant(p,h,i.l,i.n?{name:i.n}:{}),rooster:(p,h,i)=>wzRooster(p,h,i.l),egg:(p,h,i)=>wzEgg(p,h,i.l),
  tower:(p,h,i)=>wzTower(p,i.to||D9(p,h,72),i.l,{pay:260}),cart:(p,h,i)=>wzCart({i:i.p,lv:i.l},p,i.to||D9(p,h,48)),lock:(p,h,i)=>wzLock({d:p.clone(),h:h.clone(),lv:i.l,i:i.p},[0,0,0]).E};
/* what belongs to each page alone, or is told another way */const NO=new Set('p h m a o t T st hp maxHp alt sp ph kv fk flash fl0 fl far wz thing name role lv balls api tick off cool ct tk sn fall dead gone wet sq i P men coTo reg pack sd home go wt rest sc ally E'.split(' '));
const plain=v=>typeof v==='number'?isFinite(v)?Math.round(v*100)/100:0:typeof v==='boolean'?v:typeof v==='string'&&v.length<12?v:v&&v.isVector3?{v:[v.x,v.y,v.z].map(x=>Math.round(x*1e5)/1e5)}:Array.isArray(v)&&v.length<9&&v.every(x=>typeof x==='number'&&isFinite(x))?v.map(x=>Math.round(x*100)/100):null;
COF.KIND.t={is:E=>E.thing&&!!MK[E.role]&&!E.play,info:E=>({r:E.role,l:E.lv,h:rnd(Math.min(E.maxHp,9e6)*10),z:rnd((E.sc||1)*100),n:E.role==='ele'&&E.name!=='Jumbronze'?E.name:0,p:E.coP??0,to:E.coTo?E.coTo.toArray():0}),
  clean:d=>Object.hasOwn(MK,d.r)?{r:d.r,l:int(d.l,1,99,1),h:num(d.h,1,1e8,100)/10,z:num(d.z,30,400,100)/100,n:C.txt(d.n||'',24),p:int(d.p,0,12),to:COF.vec(d.to)}:null,
  put:E=>[E.st,rnd(Math.min(E.hp,9e6)*10),E.co==null?'h':E.co,E.balls.reduce((n,b,i)=>n|(b.off&&i<24?1<<i:0),0),E.mode==='chase'?1:0],
  st:a=>Array.isArray(a)&&a.length===5&&COF.word(a[0],12)&&/^[h1-7]$/.test(a[2])?[a[0],num(a[1],-1e4,1e8)/10,a[2],a[3]|0,a[4]?1:0]:null,
  make:(i,p,h)=>{const E=MK[i.r](p,h,i);E.maxHp=i.h;if(i.z!==1)E.sc=i.z;E.awake=1;return E;},
  set(E,s,t,first){if(first||E.st!==s[0]||E.t>t+.5||t>E.t+.5){E.st=s[0];E.t=t;}E.coFz=0;if(!first&&s[1]<E.hp-.05)E.flash=1;E.hp=E.coHp=s[1];E.co=s[2];E.mode=s[4]?'chase':'wander';E.balls.forEach((b,i)=>{b.off=s[3]&(1<<i)?1:b.off&&!(s[3]&(1<<i))?0:b.off;if(b[6]&&E.a&&E.a[b[6]]&&E.role==='tower')E.a[b[6]].visible=!b.off;});},
  more:E=>{const o={};for(const k in E){if(NO.has(k)||k.startsWith('co'))continue;const v=plain(E[k]);if(v!==null)o[k]=v;}return o;},
  take(E,x){let n=0;for(const k in x){if(++n>40||NO.has(k)||k.startsWith('co')||!/^[a-zA-Z]\w{0,7}$/.test(k)||k in{})continue;const v=x[k],w=E[k],o=obj(v);if(o){const q=COF.vec(o.v,1e4);if(q&&(w==null||w.isVector3))E[k]=q;}else if(Array.isArray(v)){if(v.length<9&&v.every(q=>typeof q==='number'&&isFinite(q))&&(w==null||Array.isArray(w)))E[k]=v.slice();}else if((typeof v==='number'&&isFinite(v)||typeof v==='boolean'||typeof v==='string'&&v.length<12)&&(w==null||typeof w!=='object'&&typeof w!=='function'))E[k]=v;}},
  step(E,dt,near,dc,glide){const sp=glide(E),p=E.p.clone(),h=E.h.clone(),y=E.alt,st=E.st,t=E.t,hp=E.hp;E.kv.set(0,0,0);if(E.coFz>0&&(E.coFz-=dt)>0){if(near)wzPlace(E);return false;}SIM=1;let gone=false;try{gone=COF.as(E.co,()=>E.coT0(E,dt,near,dc));}finally{SIM=0;}E.sp=sp;
    /* where, how high and what: only the host says so */E.p.copy(p);E.h.copy(h);E.alt=y;if(!E.dead)E.hp=hp;if(E.st!==st){E.st=st;E.t=t;E.coFz=.6;}return gone;},
  die(E,o){wzEndThing(E,o);}};
/* the Champion stands there from the beginning */
COF.KIND.B={is:E=>!!E.boss,info:()=>({}),clean:()=>({}),put:E=>[rnd(E.hp*10),E.mode==='chase'?1:0,E.wind>0?1:0,E.puffed>0?1:0],st:a=>Array.isArray(a)&&a.length===4?[num(a[0],0,1e5)/10,a[1]?1:0,a[2]?1:0,a[3]?1:0]:null,
  make:(i,p)=>SP.boss&&!SP.boss.dead?SP.boss:spSpawnOne(true,p),set(E,s,t,first){if(!first&&s[0]<E.hp-.05)E.flash=1;E.hp=E.coHp=s[0];E.mode=s[1]?'chase':'wander';if(s[2]&&!(E.wind>0)&&E.P)E.P.alarm=1.3;E.wind=s[2]?E.wind||.001:0;E.puffed=s[3]?.4:0;},step:()=>false,
  die(E,o,pay){if(pay){const Q=own(),f=wzF(),b=Q.bk===(Q.k||0);f.bk=b?f.k||0:-1;spHit(E,{...o,dmg:1e9});if(!b&&f.due)Q.bk=Q.k||0;}else{E.dead=true;E.fall=0;const i=ENEMIES.indexOf(E.api);if(i>=0)ENEMIES.splice(i,1);}}};
/* ================= what is heard, shouted and thrown ================= */
let SIM=0;
COF.snd=(p,n,g,r,reach,at)=>{if(SIM)return true;if(COT.host()&&p)COF.ev('n',p,[rnd(p.x*10),rnd(p.y*10),rnd(p.z*10),n,rnd(g*100),rnd(r*100),rnd(reach),rnd((at||0)*100)],reach+14);return false;};
const P9=(a,i=0)=>{const v=new V3(num(a[i],-9e3,9e3)/10,num(a[i+1],-9e3,9e3)/10,num(a[i+2],-9e3,9e3)/10);return v.length()>50?v:null;};
COF.EV.n=a=>{if(!Array.isArray(a)||a.length!==8)return;const p=P9(a),n=COF.word(a[3],40);if(p&&n&&SND().has(n))wzFoeSnd(p,n,num(a[4],0,150)/100,num(a[5],30,300)/100,num(a[6],1,200),num(a[7],0,300)/100);};
let sn=null;const SND=()=>sn||(sn={has:n=>typeof SMP!=='undefined'&&(n in SMP.buf||/^[a-z][a-z0-9-]*$/.test(n))});
{const f0=window.wzWord;window.wzWord=function(p,s,c=''){if(SIM)return;if(COF.on&&COT.host()&&c!=='ko'&&p)COF.ev('w',p,[rnd(p.x*10),rnd(p.y*10),rnd(p.z*10),String(s).slice(0,60),c],40);return f0.apply(this,arguments);};}
COF.EV.w=a=>{if(!Array.isArray(a)||a.length!==5)return;const p=P9(a),t=C.txt(a[3],60);if(p&&t)wzWord(p,t.replace(/[<>&]/g,''),['say','crit',''].includes(a[4])?a[4]:'');};
const SHOT=['arrow','stone','rockb','ballB'],d3=v=>[v.x,v.y,v.z].map(x=>Math.round(x*100)/100),u3=(a,m)=>Array.isArray(a)&&a.length===3&&a.every(x=>typeof x==='number'&&Math.abs(x)<=m)?new V3(...a):null;
{const f0=window.wzThrow;window.wzThrow=function(E,k){if(SIM)return{};const s=f0.apply(this,arguments);if(!COF.on||COT.guest())return s;const who=COF.who(),t0=s.tick;COF.ev('s',s.p,[SHOT.indexOf(k),d3(s.p),d3(s.v),s.g,Math.round(s.T0*100)/100,s.land?d3(s.land):0,0]);
  /* it hits whom it was thrown at, and is over for all */if(who&&who!=='h'&&t0)s.tick=(s,dt)=>COF.as(who,()=>t0(s,dt));return s;};}
{const f0=window.wzRock;window.wzRock=function(E,p,q,T,o={}){if(SIM)return{};const s=f0.apply(this,arguments);if(COF.on&&COT.host()){const who=COF.who(),t0=s.tick;COF.ev('s',p,[2,d3(p),d3(q),o.g??12,Math.round(T*100)/100,0,o.r??2.4]);if(who&&who!=='h'&&t0)s.tick=(s,dt)=>COF.as(who,()=>t0(s,dt));}return s;};}
{const f0=window.wzShot;window.wzShot=function(o){if(COF.on&&COT.host()&&o.by===1&&o.k==='own'&&o.g===9&&o.r===.10)COF.ev('s',o.p,[3,d3(o.p),d3(o.v),9,Math.round(o.T*100)/100,0,0],70);return f0.apply(this,arguments);};}
COF.EV.s=a=>{if(!Array.isArray(a)||a.length!==7)return;const k=SHOT[a[0]],p=u3(a[1],600),v=u3(a[2],600),g=num(a[3],0,30),T=num(a[4],.1,9);if(!k||!p||!v)return;if(k==='rockb'){wzRock(null,p,v,T,{r:num(a[6],.5,8),dmg:0,g});return;}if(v.length()>90)return;
  const land=a[5]?u3(a[5],600):null,s=wzShot({p,v,k:'own',g,r:.12,T:T+1.6,by:1}),A=new V3(),B=new V3();s.tick=(s,dt)=>{if(s.stuck){s.stuck-=dt;s.v.set(0,0,0);if(s.stuck<=0)return true;wzPutAt(k,s.p.clone(),s.dir,B.copy(s.p).normalize().clone());return false;}const l=s.p.length();B.copy(s.p).divideScalar(l);
    if(k==='ballB'&&s.t>T-.4){wzBurst(s.p,B.clone(),{big:.35});return true;}if(fp&&k!=='ballB'&&A.copy(fp.p).multiplyScalar(R+(fp.y||0)+.8).distanceTo(s.p)<.8)return true;if(l<R+Math.max(0,groundH(B))+.05){if(k!=='arrow')return true;s.stuck=3;s.g=0;s.dir=s.v.clone().normalize();return false;}if(land)wzRing(land,.5+.7*Math.max(0,1-s.t/T));wzPutAt(k,s.p.clone(),A.copy(s.v).normalize().clone(),B.clone());return false;};};
/* ================= the place they fight for ================= the host's front runs as the friend who's nearest to it */
let MF=null;const lead=()=>{const M=WF.m,T=wzF().t,P=M?M.P:WF.att?WF.P[WF.att.i]:WF.P&&WF.P[T];if(M&&M.co&&M.got)return M.co;if(!P||!P.d)return'h';let b='h',bd=1e9;for(const[id,p,up]of COF.all()){const d=wzDist(p,P.d)-(id==='h'?4:0)+(up?0:60);if(d<bd){bd=d;b=id;}}return b;};
{const f0=wzFrontTick;wzFrontTick=window.wzFrontTick=function(dt,me,C0){if(!COF.on)return f0(dt,me,C0);if(COT.guest())return f0(dt,null,C0);/* night raids (13f9h) and what happens on the way (13f9g) have things of their own that a friend wouldn't see: not while he's along */const Q=own();if(Q.nr!=null&&Q.nr<30)Q.nr=30;if(typeof WZH!=='undefined'&&!WZH.h&&WZH.t<20)WZH.t=20;const id=lead();if(id==='h')return f0(dt,me,C0);return COF.as(id,()=>f0(dt,WZ.C.me,C0));};}
const KT=M=>M.K===M.P.M?0:M.K.t==='Hold it'?1:2,hudOf=M=>{const h=M.K.hud?M.K.hud(M.P,M):null;return h?{s:String(h.s||(M.t<9?M.K.t:'')||'').slice(0,60),...(h.t?{t:String(h.t).slice(0,40)}:{}),...(h.pr!=null?{pr:Math.round(h.pr*100)/100}:{}),...(h.secs!=null?{secs:Math.round(h.secs)}:{})}:0;};
const now=()=>{const M=WF.m,o={F:COZ.front()};if(M){let mk=[];try{mk=(M.K.marks?M.K.marks(M.P,M):[]).slice(0,8).map(m=>[d3(m.w||m.p.clone().normalize().multiplyScalar(R+(m.y||2))),String(m.ic).slice(0,12),m.pr!=null?Math.round(m.pr*50)/50:-1]);}catch(e){}o.M={i:M.P.i,k:KT(M),q:String(M.K.t||'').slice(0,60),h:hudOf(M),f:M.f!=null?Math.round(M.f*20)/20:-1,g:M.got?1:0,mk};}if(WF.att)o.A=[WF.att.i,Math.ceil(WF.att.t/5)*5];return o;};
let zs='',zt=0;COF.HOST.push(()=>{if((zt-=.1)>0&&(!!WF.m)===MF)return;zt=.4;MF=!!WF.m;const o=now(),s=JSON.stringify(o);if(s===zs)return;zs=s;for(const id of COT.L.keys())CO.send('zf',o,{to:id});});
COT.on.push(()=>{zs='';});
CO.kind('zf',{from:'host',clean:d=>obj(d),do:d=>{if(!guest()||!SP.live||!WF.P)return;const f=COZ.frontClean(d.F),f0=WF.hf||{};if(f0.due)f.due=f0.due;if(f0.bk!=null)f.bk=f0.bk;const t0=f0.t|0;WF.hf=f;if(f.t!==t0&&typeof wzSpots==='function')wzSpots();
  WF.att=Array.isArray(d.A)&&WF.P[int(d.A[0],0,12)]?{i:int(d.A[0],0,12),t:num(d.A[1],0,2e3)}:null;const m=obj(d.M);if(!m){if(WF.m){WF.m=null;PW.hud(null);}return;}
  const P=WF.P[int(m.i,0,12)];if(!P||!P.d)return;const t=C.txt(m.q,60),h=obj(m.h),H=h?{s:C.txt(h.s||'',60),...(h.t?{t:C.txt(h.t,40)}:{}),...(h.pr!=null?{pr:num(h.pr,0,1)}:{}),...(h.secs!=null?{secs:num(h.secs,0,3600)}:{})}:null,mk=(Array.isArray(m.mk)?m.mk.slice(0,8):[]).map(q=>Array.isArray(q)&&u3(q[0],600)&&COF.word(q[1],12)?{w:u3(q[0],600),ic:q[1],pr:q[2]>=0?num(q[2],0,1):undefined}:null).filter(Boolean),k=int(m.k,0,2);
  const M=WF.m&&WF.m.P===P&&WF.m.k===k?WF.m:null,N=M||(WF.m={P,k,t:0,e0:0,h0:0,K:{t,tick:()=>0,hud:()=>N.H,marks:()=>N.mk}});N.H=H;N.mk=mk;N.got=m.g?1:0;N.f=m.f>=0?num(m.f,0,1):null;if(!M)PW.card({t:k===1?'Counter-attack':k===2?'Lost ground':'The front',n:P.n,sub:t,ic:wzIc(P.ic),secs:2.6});}});
/* won: everybody who was there gets it as if he had taken it alone (win, 13f4), and his own front goes on if it was his next place too */
WZ.on('taken',(P,M,first)=>{if(!COF.on||!COT.host())return;for(const[id,p]of COF.all())if(id!=='h'&&wzDist(p,P.d)<P.r+110)CO.send('zg',{i:P.i,k:KT(M),b:M.bonus?1:0,e:first?1:0,F:COZ.front()},{to:id});});
CO.kind('zg',{from:'host',clean:d=>{d=obj(d);return d?{i:int(d.i,0,12),k:int(d.k,0,2),b:d.b?1:0,F:COZ.frontClean(d.F)}:null;},do:d=>{if(!guest()||!WF.P||!fp)return;const P=WF.P[d.i];if(!P||!P.d||P.id==='ring'&&0)return;const m0=P.M,K=WF.m&&WF.m.P===P?WF.m.K:{t:d.k===1?'Hold it':'',tick:()=>0};if(d.k===0)P.M=K;else if(K===P.M)P.M=null;if(d.k===1)K.t='Hold it';WF.hf=d.F;WF.m={P,K,t:9,e0:0,h0:0,bonus:d.b?1.6:0};try{wzWinNow();}finally{P.M=m0;}
  const f=own();if(d.k===0&&f.t===P.i&&!f.pe){f.t=P.i+1;PW.save();}}});
/* the bell under a guest's arm */
CO.kind('zb',{from:'guest',clean:()=>1,do:(d,by)=>{const M=WF.m,q=COF.PL.get(by);if(!COT.host()||!M||M.P.id!=='temple'||M.K!==M.P.M||M.got||!q||wzDist(q.p,M.P.d)>5)return;M.got=1;M.co=by;}});
{const f0=PW.spot;PW.spot=function(w,o){if(w==='sparta'&&o){if(o.id==='arena'){const a=o.on;o={...o,on:()=>!COF.on&&(!a||a())};}/* for one alone, till now */else if(o.id==='bell'){const a=o.on,u=o.use;o={...o,on:()=>guest()?!!WF.m&&WF.m.P.id==='temple'&&WF.m.k===0&&!WF.m.got:a(),use:()=>{if(!guest())return u();CO.send('zb',1);cue('warBell');}};}}return f0.call(this,w,o);};}
COF.END.push(()=>{WF.hf=null;if(WF.m&&WF.m.k!=null){WF.m=null;PW.hud(null);}QM.clear();zs='';});
}
