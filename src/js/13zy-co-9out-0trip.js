/* ---------- playing with friends: flying out together (13zy-co-9out-0trip) ---------- the design: tools/friends/PLAN.md, "Step 3"
   The host picks the War Zone on his rocket's screen: everybody on his planet gets a card, chooses his class, and all land beside each other in the same world. Away from the host's planet a guest plays in his OWN game: his real profile is back in place from the start (COV.own), saves are on again from the landing (COV's back),
   only the world's state is the host's (COT.W[to]). So nothing he earns has to be carried home. The line stays open (CO.st 'out').
   T = the trip as everybody knows it {n number, to, ph 'ask' he picks his class · 'up' he's flying · 'on' he's there · null over, st the world's state, sk his clock}. OUT = the same trip once I stand in its world.
   Messages: zt the trip, zs the world's state, za a guest's answer (1 comes, 0 stays, 2 landed, 3 left), zw who is out there and where his rocket stands.
   COT.in() I'm out there with them · COT.same(id) he's where I am · COT.n() how many are out · COT.L ids out there · COT.on = functions called when I arrive (1) or leave (0) · COT.leave() a guest flies to his own planet
   COT.W[to] = {pack(st) → plain, clean(d) → st or null, make() → st, seat(st, i) → {d, f} for guest i}. Test: tools/friends/out.py */
var COT={T:null,W:{},L:new Map(),on:[],WAIT:12};
{
const V3=THREE.Vector3,C=CO.C,safely=(f,...a)=>{try{return f(...a);}catch(e){console.error('friends out',e);}},host=()=>CO.role==='host',guest=()=>CO.role==='guest',up=id=>{const e=$(id);return!!e&&!e.hidden;},own=()=>profile.homeBoom&&WORLDS.nhome?'nhome':'home';
let T=null,OUT=null,num=0,A=null/* a guest's answer: {n, a: null asked, 1 comes, 0 stays; cl the class screen is open, t seconds left, up since the host flies} */,GO=null/* a guest on his way there */,lost=0,said='',home=0;
const n1=id=>(id==='h'?CO.host&&CO.host.n:null)||CO.P.get(id)?.n||'Your friend',hostN=()=>host()?'':n1('h');
const TO=t=>worldName(t);
COT.in=()=>!!OUT&&!flight&&!!state&&state.visit===OUT.to;COT.same=id=>COT.in()===COT.L.has(id);COT.n=()=>COT.L.size+(COT.in()?1:0);COT.host=()=>COT.in()&&host();COT.guest=()=>COT.in()&&!host();COT.stat=()=>({T:T&&{n:T.n,to:T.to,ph:T.ph,st:!!T.st},out:!!OUT,A,GO:!!GO,L:[...COT.L.keys()],lost,home});
const fire=on=>{for(const f of COT.on)safely(f,on);};
/* ================= who is out there ================= */
const vec3=a=>Array.isArray(a)&&a.length===3&&a.every(x=>typeof x==='number'&&isFinite(x)&&Math.abs(x)<=1.001)&&Math.hypot(...a)>.9?a.slice():null,rkOf=d=>{d=C.obj(d);const p=d&&vec3(d.p);return p?{p,f:vec3(d.f)||[0,0,1],v:C.int(d.v,0,99),l:C.val(d.l,200,4)||null}:null;};
const myRk=()=>{try{const r=state.items.myrocket;return r&&r.p?{p:r.p,f:r.f,v:profile.level||0,l:profile.rkLook||null}:null;}catch(e){return null;}};
/* the others' rockets where I am: here (out there), or on the host's planet */
const rockets=fly=>{for(const p of CO.P.values())COP.rocket(p.id,COT.in()?(COT.L.get(p.id)||{}).rk||null:p.rk||null,fly);};
const seat=(id,rk)=>{const was=COT.L.has(id);if(rk===null){if(!was)return;COT.L.delete(id);}else COT.L.set(id,{rk:rk||null});const p=CO.P.get(id);if(p)p.out=rk!==null;if(COT.in())COP.rocket(id,rk||null,1);if(host()){tellW();CO.tell();}else CO.changed();};
const tellW=to=>{const L=[...COT.L].map(([id,q])=>[id,q.rk]);if(OUT&&COT.in())L.push(['h',OUT.rk]);CO.send('zw',L,to?{to}:{all:1});};
CO.kind('zw',{from:'host',clean:d=>Array.isArray(d)?d.slice(0,8).filter(q=>Array.isArray(q)&&/^[h1-7]$/.test(q[0])).map(q=>[q[0],rkOf(q[1])]):null,do:L=>{const on=new Set(L.map(q=>q[0]));for(const id of[...COT.L.keys()])if(!on.has(id))seat(id,null);for(const[id,rk]of L)if(id!==CO.id&&!COT.L.has(id))seat(id,rk||0);}});
/* ================= the trip, told by the host ================= */
const tell=to=>CO.send('zt',T?{n:T.n,to:T.to,ph:T.ph,s:T.t0?COT.WAIT:0,sk:profile.skyT||0}:null,to?{to}:{all:1});
const world=to=>{if(T&&T.st)CO.send('zs',{n:T.n,st:COT.W[T.to].pack(T.st)},{to});};
const ask=to=>{const w=COT.W[to],L=[...CO.P.values()].filter(p=>p.here);if(!w||!L.length)return;T=COT.T={n:++num,to,ph:'ask',st:w.make(),t0:1,a:new Map(L.map(p=>[p.id,null]))};tell();for(const p of L)world(p.id);draw();};
const over=()=>{if(!host()||!T)return;T=COT.T=null;tell();draw();};
/* what a guest's game knows of it */
CO.kind('zt',{from:'host',clean:d=>{if(d===null||d===undefined)return{n:0};d=C.obj(d);return d&&Object.hasOwn(COT.W,d.to)&&['ask','up','on'].includes(d.ph)?{n:C.int(d.n,1,1e9),to:d.to,ph:d.ph,s:C.num(d.s,0,60),sk:C.num(d.sk,0,1e10)}:{n:0};},do:d=>{
  if(!d.n){T=COT.T=null;if(A&&!GO)drop();A=null;draw();return;}
  const st=T&&T.n===d.n?T.st:null,o=WAITS&&WAITS.n===d.n?WAITS.st:null;T=COT.T={...d,st:st||o};if(OUT&&OUT.n===d.n)OUT.sk=d.sk;if(st||o)WAITS=null;
  if(OUT||GO)return;/* a new trip, and he stands there: the card */if((!A||A.n!==d.n)&&CO.st==='there'&&!COV.first)A={n:d.n,a:null,t:d.s||0,s:d.s||0,cl:0,up:0};draw();}});
let WAITS=null;/* the world came before the word */
CO.kind('zs',{from:'host',clean:d=>{d=C.obj(d);const k=T?T.to:d&&C.obj(d.st)&&Object.keys(COT.W).find(w=>COT.W[w].is(d.st)),st=d&&k&&safely(COT.W[k].clean,d.st);return st?{n:C.int(d.n,1,1e9),st}:null;},do:d=>{if(T&&T.n===d.n){if(!OUT)T.st=d.st;}else WAITS=d;}});
CO.kind('za',{from:'any',clean:d=>{d=C.obj(d);return d&&[0,1,2,3].includes(d.a)?{n:C.int(d.n,0,1e9),a:d.a,rk:rkOf(d.rk)}:null;},do:(d,by)=>{if(!host())return;const p=CO.P.get(by);if(!p)return;if(d.a===3){seat(by,null);return;}if(!T||T.n!==d.n){if(d.a===2){/* he lands, and it's over already */tell(by);}return;}
  if(d.a===2){p.w=0;/* the planet's changes don't interest him now */seat(by,d.rk||0);tellW(by);T.a.set(by,2);}else if(T.a&&T.a.get(by)!==d.a){T.a.set(by,d.a);if(T.ph!=='ask')toastInfo(d.a?`${p.n} comes along`:`${p.n} stays`);}draw();}});
/* somebody comes in, or lands on the planet while we're away */
CO.when('join',id=>{if(host()){CO.send('zt',null,{to:id});if(OUT)tellW(id);const q=COT.L.get(id);if(q){const p=CO.P.get(id);if(p)p.out=true;}}});
const late=id=>{if(!host()||!T||T.a.has(id))return;T.a.set(id,null);const s=T.t0;if(T.ph!=='ask')T.t0=0;tell(id);world(id);T.t0=s;};
CO.when('leave',id=>{if(COT.L.has(id)){COT.L.delete(id);if(host())tellW();}if(T&&T.a)T.a.delete(id);});
CO.when('start',()=>{T=COT.T=A=GO=WAITS=null;COT.L.clear();lost=home=0;draw();});
CO.when('end',(why,role)=>{T=COT.T=null;WAITS=null;COT.L.clear();if(role!=='guest'){OUT=null;fire(0);}else if(OUT){/* the host has closed, or the line is gone for good: he keeps what he has, and flies home */lost=.001;const n=CO.last&&CO.last.n||'Your friend';toastInfo(why==='sent'?`${n} sends you home`:why==='lost'?`The line to ${n} is gone. You fly home in 20 seconds`:`${n}’s planet is closed. You fly home in 20 seconds`);if(why==='sent')lost=14;}if(A&&!GO)drop();A=null;draw();});
/* ================= the host's rocket ================= */
{const f0=launchTo;launchTo=function(d){if(host()&&!T&&COT.W[d]&&here()===CO.hid0&&!CLAS.go&&worldRow(d).ok&&!landHeld0())safely(ask,d);
  /* a guest picks the War Zone himself while his friend is there: he comes along after all */if(guest()&&COV.there()&&T&&T.to===d&&!GO){if(CLAS.go===d&&A&&A.cl){A.cl=0;A.a=1;COV.own(0);answer(1);}else if(CLAS.go!==d){A={n:T.n,a:null,t:0,s:0,cl:0,up:0};pick();}return true;}
  return f0.apply(this,arguments);};}
/* also to a world he hasn't opened in his own game yet: his friend takes him along */{const f0=worldRow;worldRow=function(id){return GO&&GO.to===id?{ok:true,note:'Fly ▶'}:f0.apply(this,arguments);};}
const landHeld0=()=>LND.on;
/* the one that was made when the trip began */let MAKE=null;{const f0=spartaNew;spartaNew=function(){if(MAKE&&MAKE.sparta)return SP.cur=MAKE;return f0.apply(this,arguments);};
 const m0=mazeState;mazeState=function(){return MAKE&&MAKE.maze?MAZE_CUR=MAKE:m0();};}
{const f0=startFlight;startFlight=function(d){const was=COT.in(),r=f0.apply(this,arguments);if(!flight||flight.dest!==d)return r;
  if(host()&&T){if(d===T.to&&T.ph==='ask'){T.ph='up';tell();draw();}else if(d!==T.to&&T.ph!=='ask'){off();over();}}
  /* a guest leaves by himself: to his own planet, or any other. Flying back with the host 'friend' is where he goes, and the line stays */
  else if(was&&guest()&&d!=='friend'){off();CO.send('za',{n:0,a:3});setTimeout(()=>{if(guest()&&!COV.on)CO.hang(null);},300);}else if(was&&guest())off();else if(was)off();return r;};}
/* I'm not out there any more */
const off=()=>{if(!OUT)return;const g=!host();OUT=null;lost=home=0;fire(0);if(g&&CO.role)CO.send('za',{n:0,a:3});else if(host())tellW();if(CO.role)rockets(0);draw();};
const land=(to,rk)=>{OUT={n:T?T.n:0,to,rk,sk:T?T.sk:null};home=lost=0;fire(1);};
{const a0=arrive;arrive=function(){const F=flight;
  if(F&&host()&&T&&F.dest===T.to&&T.ph==='up'){let r;MAKE=T.st;try{r=a0.apply(this,arguments);}finally{MAKE=null;}if(state&&state.visit===T.to){T.ph='on';T.sk=profile.skyT||0;land(T.to,myRk());tell();tellW();rockets(0);}else over();return r;}
  if(F&&GO&&F.dest===GO.to){const st=GO.st,L0=st.landing,s=safely(COT.W[GO.to].seat,st,+CO.id||1);if(s){st.landing=s.d;F.landF=s.f?new V3(...s.f):null;}const T1=T;if(!T)T={to:GO.to,st,ph:'on',sk:GO.sk,n:0};let r;MAKE=st;try{r=a0.apply(this,arguments);}finally{MAKE=null;st.landing=L0;T=T1;GO=null;COV.out=0;}
    COW.end();A=null;const T2=T;if(CO.role==='guest'){CO.to('out');}T=T2||{to:F.dest,n:0,sk:null};land(F.dest,myRk());T=COT.T=T2;if(CO.role==='guest')CO.send('za',{n:OUT.n,a:2,rk:OUT.rk});else{lost=.001;toastInfo(`${CO.last&&CO.last.n||'Your friend'}’s planet is closed. You fly home in 20 seconds`);}rockets(0);draw();return r;}
  return a0.apply(this,arguments);};}
/* ================= the guest ================= */
const answer=a=>{if(guest()&&A)CO.send('za',{n:A.n,a});if(A){A.a=a;A.t=0;}draw();};
/* he can't come any more, or won't: his profile is put away again */
const drop=()=>{if(A&&A.cl){A.cl=0;if(up('clsPan'))safely(()=>$('clsPan').querySelector('.wrX').click());COV.own(0);}};
const pick=()=>{if(!A||!COV.there())return;COV.own(1);A.cl=1;draw();try{if(!CLAS.ask(T.to))throw 0;}catch(e){A.cl=0;COV.own(0);A.a=1;answer(1);}};
const free=()=>!flight&&!LND.on&&!moving&&!drag&&!SAVEG.busy&&!PAV.on&&!(fp&&(fp.hs||fp.dive))&&!VIT.down&&!CIN.on&&!ALS&&!NEED.trip&&!dlg&&!BOL.ride&&!(rkInside&&(ENG.cine||rkInside.out));
const black=(on,s=.3)=>{const el=psFadeEl();el.style.transition=`opacity ${s}s`;el.style.opacity=on?1:0;};
const go=()=>{const to=T.to,st=T.st;GO={to,st,n:T.n,sk:T.sk,t:0};draw();COV.own(1);COV.out=1;if(!CLAS.pend||CLAS.pend.to!==to)CLAS.pend=null;CO.send('here',2);const fly=(profile.level||0)>=1&&COV.fly;black(1);
  setTimeout(()=>{if(!GO||flight)return;try{if(!COV.there())throw new Error('not there');COV.shut();if(!fp){/* the building menu is open */safely(()=>{setTool('look');closePop();deselectLot();});backHere();}if(to==='sparta')SP.cur=st;else if(to==='maze')MAZE_CUR=st;
    if(fly){if(!rkInside)enterRocketNow();if(!rkInside)throw new Error('no cockpit');RI.tr=null;RI.deck=0;RI.seat='pilot';rkInside.yaw=0;rkInside.pitch=-.1;CLAS.go=to;try{if(!launchTo(to)&&!ENG.cine&&!flight)throw new Error('no launch');}finally{CLAS.go=null;}}
    else jump(to,st);}catch(e){console.error('friends out',e);stay();}black(0,.7);},340);};
const stay=()=>{GO=null;COV.out=0;COV.own(0);A={n:T?T.n:0,a:0,t:0,cl:0};if(guest()){CO.send('here',1);CO.send('za',{n:A.n,a:0});}draw();};
/* no rocket that flies: a dark moment, and he's there */
const jump=(to,st)=>{if(rkInside)exitRocketQuiet();const w=to==='home'?Object.values(st.items).find(x=>x.type==='wreck'):null,d=w?new V3(...w.p):drySpot(st,landNear(to,st)||waterSpot(st,null));flight={t:1,dur:1,dest:to,from:here(),landD:d.normalize(),landF:null,bay:null,dst:st};try{arrive();}catch(e){flight=null;throw e;}};
/* to his own planet, alone */
COT.leave=()=>{if(!COT.in()||host()||VIT.down||fp&&fp.hs)return false;lost=home=0;try{COV.shut();const to=own();if((profile.level||0)>=1&&worldRow(to).ok){if(!fp.inRocket)enterRocketNow();if(!rkInside)throw new Error('no cockpit');if(!minis.get(to))refreshMini();startFlight(to);if(flight)return true;}throw new Error('no flight');}catch(e){console.warn('friends out',e);black(1);setTimeout(()=>{try{off();if(guest())CO.hang(null);const to=own();jump(to,to==='home'?slotState(homeSlot)||state:WORLDS[to].load());}catch(x){console.error('friends out',x);safely(homeEnter,homeSlot);}black(0,.7);},340);}return true;};
{const h0=CO.home;CO.home=function(){if(guest()&&(OUT||GO)){if(GO&&flight){lost=19;return;}COT.leave();return;}return h0.apply(this,arguments);};}
{const g0=goMainMenu;goMainMenu=function(){if(OUT&&!flight&&!host()){off();if(guest())CO.hang(null);}return g0.apply(this,arguments);};}
/* the host has gone: back to his planet, as if he came for a visit */
const back=()=>{if(CO.st!=='out')return;CO.to('loading');CO.k=0;CO.changed();CO.send('want',1);};
/* ================= his sky ================= the same sun and night for all out there */
/* his own profile is in place from the moment he comes along: no more building at the host's (it would be dressed up with the host's things) */
{const m0=COB.may;COB.may=()=>!COV.owned()&&m0();}
{const f0=orbNow;orbNow=function(){return OUT&&OUT.sk!=null&&!ORB.hold&&!flight&&!(COT.host())?Date.now()/1000+(OUT.off=guest()?CO.off/1000:OUT.off||0)+OUT.sk:f0();};}
/* his class counts out there, not while his profile is put away */
{const f0=CLAS.tick;CLAS.tick=()=>{if(COV.on)return;f0();};}
/* ================= every frame ================= */
let idle=0,sec=-1;const tick=dt=>{
  if(host()){if(T&&T.ph==='ask'){/* the class screen closed again, and no launch */const on=up('clsPan')||RI.dest===T.to||!!ENG.cine||!!flight;idle=on?0:idle+dt;if(idle>.7){idle=0;over();}}
    else if(T&&T.ph==='up'&&!flight&&here()!==T.to){over();}else if(OUT&&!flight&&(!state||state.visit!==OUT.to||intro)){off();over();}
    /* he flew alone, and now somebody's on his planet: that one may come after him */if(!T&&!OUT&&!flight&&!LND.on&&!intro&&state&&COT.W[state.visit]&&[...CO.P.values()].some(p=>p.here)){T=COT.T={n:++num,to:state.visit,ph:'on',st:state,t0:0,sk:profile.skyT||0,a:new Map()};land(T.to,myRk());tellW();rockets(0);}
    if(T)for(const p of CO.P.values())if(p.here&&!COT.L.has(p.id))late(p.id);return;}
  if(GO){if(!flight&&!ENG.cine&&(GO.t+=dt)>25)stay();return;}
  if(OUT){if(!flight&&(!state||state.visit!==OUT.to||intro)){off();if(guest())CO.hang(null);return;}if(flight||LND.on||!COT.in())return;
    if(lost){if((lost+=dt)>20)COT.leave();return;}
    if(!T||T.n!==OUT.n){if(CO.st==='out'){if(!home)toastInfo(`${hostN()} flies home`);if((home+=dt)>4){home=.001;back();}}}else home=0;return;}
  if(!A||!T)return;if(CO.st!=='there'){if(CO.st!=='lost'){drop();A=null;draw();}return;}
  if(A.cl&&!up('clsPan')&&!CLAS.go){/* closed without Go: asked again */A.cl=0;COV.own(0);A.t=A.s;draw();return;}
  if(T.ph!=='ask')A.up+=dt;if(A.a===null&&!A.cl&&A.s){A.t-=dt;const s=Math.ceil(A.t);if(s!==sec){sec=s;draw();}if(A.t<=0){answer(1);}}
  /* he's still choosing while the host has long been there */if(A.cl&&A.s&&A.up>45){safely(()=>$('clsPan').querySelector('[data-a=go]').click());if(A.cl){A.cl=0;COV.own(0);answer(1);}}
  if(A.a===1&&T.ph!=='ask'&&T.st&&!A.cl&&free())go();};
{const b0=bolTick;bolTick=function(dt){b0(dt);if(CO.role||OUT||GO)safe(tick,dt);};}
/* ================= the card, and the strip on top ================= */
let card=null,strip=null,seen='';const hide=()=>{if(card&&!card.hidden){card.hidden=true;keys.clear();if(fp&&!up('clsPan'))try{lockPointer();}catch(e){}}};
const build=()=>{const{ART,svg,el,btn}=COS.part;card=el('div');card.id='coOut';card.hidden=true;card.setAttribute('role','dialog');card.setAttribute('aria-label','Fly along');const b=el('div','ob');b.appendChild(svg('op','0 0 620 300',ART.paper(608,288,11),'preserveAspectRatio="none"'));b.appendChild(svg('or','-90 -240 180 300',ART.rocket()));
  const f=card.F={fc:el('div','of'),n:el('small'),h:el('h2'),s:el('i','os'),y:btn('oy','Fly along',()=>{cue('open');hide();pick();}),x:btn('ox','Stay',()=>{cue('close');answer(0);hide();})};const r=el('div','ot'),q=el('div','oq');q.append(f.y,f.x);r.append(f.n,f.h,q);b.append(f.fc,r,f.s);card.appendChild(b);document.body.appendChild(card);MOUSE_PANELS.push('coOut');
  strip=el('div');strip.id='coOutS';strip.hidden=true;strip.setAttribute('role','status');document.body.appendChild(strip);
  addEventListener('keydown',e=>{if(card.hidden)return;if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();f.x.click();return;}if(e.code==='Enter'&&document.activeElement!==f.x){e.preventDefault();e.stopImmediatePropagation();f.y.click();return;}if(!['Tab','Enter','Space'].includes(e.code))e.stopImmediatePropagation();},true);};
const draw=()=>{if(!COS.part)return;if(!card){if(!T)return;build();}const{el,cut,disc,face}=COS.part,q=guest()&&T&&A&&!GO&&!OUT&&A.a===null&&!A.cl,F=card.F;
  if(q){F.n.textContent=cut(hostN(),14)+(T.ph==='on'?' is in the':' flies to the');F.h.textContent=TO(T.to).replace(/^The /,'');F.s.textContent=A.s?String(Math.max(0,Math.ceil(A.t))):'';if(card.hidden){F.fc.replaceChildren(F.d=disc(''));card.hidden=false;keys.clear();try{document.exitPointerLock();}catch(e){}cue('open');F.y.focus({preventScroll:true});}safely(face,F.d,{id:'h'});if(!F.lk){F.lk=setInterval(()=>{if(card.hidden){clearInterval(F.lk);F.lk=0;return;}/* nobody else makes his portrait while the Friends page is shut */safely(COS.face.step);safely(face,F.d,{id:'h'});},120);}}else hide();
  /* host: who comes along; a guest who waits: for whom */let L=[];if(host()&&T&&(T.ph==='ask'||T.ph==='up'))L=[...CO.P.values()].filter(p=>T.a.has(p.id)).map(p=>[cut(p.n,14),T.a.get(p.id)]);else if(guest()&&T&&A&&A.a===1&&!GO&&T.ph==='ask')L=[['Waiting for '+cut(hostN(),14),null]];
  const s=JSON.stringify(L);if(s===seen)return;seen=s;strip.replaceChildren(...L.map(([n,a])=>{const e=el('span',a===0?'no':a?'yes':'',n);return e;}));strip.hidden=!L.length;};
COT.draw=draw;
}
