/* ---------- playing with friends: the flight there, being a guest, and home again (13zy-co-3visit) ---------- the plan: tools/friends/PLAN.md; the same way as to a party (13zx-party-5-visit)
   The friend's planet is a world of its own while the visit lasts: 'friend' in WORLDS, made of the parcel (COW.open). It isn't the visitor's New Home, nothing of his can touch it, and nothing of it reaches his saves:
   before the start everything of his is saved as always, KP = his whole profile put away (a copy), STORE.lock stops every save, and the profile he goes on with is a bare one (nothing in the bag but hoverboard and jetpack). On the way back (arrive) his own is put back first. Closes he the window in the middle, he starts where he was.
   His restaurant, shops, hotel and zoo at home go on earning, as on any planet: mine(fn) runs what counts from afar (awTick, BZV.away) on the profile that is put away, and only that one is saved, once a minute (keepSave).
   The parcel ('pl') waits until he can leave (ready). Then: COV.go. Three ways: from his walk by his own rocket; from the title through the cockpit in space (13zy-play-lands does that part); without a rocket that flies (a new game): a dark moment, and he's there.
   SKY: on the way out 'friend' has a ring of its own, outside all others. On landing it takes the place of the host's planet in ORB_ORDER (the visitor's own planet of that name goes to the end), with the host's clock and what he has slept (profile.skyT): the same sun, season and weather on both computers.
   LANDING: in a free bay of the host's rocket parking lot, else on dry ground 9 m or more from his rocket and 8 m from everybody's (COV.spot).
   A GUEST may walk, swim, ride his board, sit down, open doors, poke things. COV.USE[type]=fn(key, rec) → what a right click on a thing does here (false = nothing; 13zy-co-5use adds more), USE[type].sign=fn(key, rec) → does it answer now; COV.MORE = functions(go) for what useAim doesn't know (go 1: do it, both: does it answer), COV.OK = types whose own right click may run as it is, COV.hand = what he may use with a left click. Everything else does nothing, its sign stays away.
   HOME: COV.home() (the menu, or any world on the cockpit's screen); 20 s after the host has closed or the line is gone for good; the main menu (COV.straight, without the film). Who has no rocket that flies ends where he stood, or on the title he came from.
   COV.left() = seconds until he flies home by himself, or null. COV.there() = he's on a friend's planet. */
var COV={on:false,U:null,USE:{},MORE:[],OK:new Set(['telescope']),hand:new Set(['hoverboard','jetpack']),lost:null};
{
const V3=THREE.Vector3,KEY='neon-orbit-visiting-v1'/* nothing is ever kept there ('neon-orbit-friend-v1' is Pip's planet!) */,own=()=>profile.homeBoom&&WORLDS.nhome?'nhome':'home',there=COV.there=()=>COV.on&&!!state&&state.visit==='friend';
const safely=(f,...a)=>{try{return f(...a);}catch(e){console.error('friends',e);}},up=id=>{const e=$(id);return!!e&&!e.hidden;},vec=a=>new V3(...a).normalize();
const black=(on,s=.3)=>{const el=psFadeEl();el.style.transition=`opacity ${s}s`;el.style.opacity=on?1:0;};
/* ================= the parcel ================= */
let W=null;const models=()=>PLAY_M.every(n=>MODEL[n])||(modelAsk(...PLAY_M),false);
/* opened only when he waits for one: looking at a big one takes a moment */const waits=()=>!COV.on&&!W&&(CO.st==='lost'?CO.was:CO.st)==='loading';
CO.kind('pl',{from:'host',clean:d=>waits()?safely(COW.open,d)||{bad:1}:null,do:U=>{if(!waits())return;if(U.bad){CO.hang('bad');return;}W={U,t:0};CO.k=1;CO.changed();}});
/* can he leave now? Not in the middle of a film, a flight, a talk or a ride */
const ready=()=>{if(flight||LND.on||moving||drag||STORE.lock||SAVEG.busy||PAV.on)return false;if(intro)return!!intro.menu&&!intro.cock&&!intro.land&&!intro.takeoff&&!PSC.on&&models();
  if(!fp)return models();return!fp.hs&&!fp.dive&&!VIT.down&&!CIN.on&&!ALS&&!NEED.trip&&!dlg&&!BOL.ride&&!(rkInside&&(ENG.cine||rkInside.out))&&models();};
/* everything that lies over the game goes away */
const shut=()=>{/* in the middle of climbing out of the rocket or of a home scene: that ends first */if(fp&&fp.dive){const D=fp.dive;fp.dive=null;safely(()=>{dvEnd(D);if(D.out&&D.then)D.then();});}if(fp&&fp.hs)safely(hsStop);/* what hangs on the cursor goes back where it came from */safely(dropHeldBack);if(up('custom'))safely(()=>custClose(false));if(up('menuWrap'))safely(closeMenu);if(up('pins'))safely(togglePins);if(up('inv'))safely(closeInv);if(up('diary'))safely(closeDiary);if(up('skills'))safely(skClose);if(up('rkCust'))safely(rkcClose);if(dlg)safely(closeDlg);if(scope)safely(exitScope);
  for(const id of['bigScr','rocket','rinv','scanScr','worlds','friends','craft'])if(up(id))$(id).hidden=true;if(CAR.on)safely(carDrop);if(fp&&fp.sit)safely(sofaStand);if(fp&&fp.board)safely(boardOff);keys.clear();};COV.shut=shut;
/* ================= the sky ================= */
let sw=null;
const sky=on=>{if(on){const st=COV.U.st;WORLDS.friend={name:st.name||'Planet',pos:new V3(.62,.28,-.73).normalize().multiplyScalar(330),req:1,key:KEY,load:()=>COV.U.st,dur:12};WORLD_DOT.friend=['#ffd26a','#c9742a'];ORB_R.friend=st.size/2;if(!ORB_ORDER.includes('friend'))ORB_ORDER.push('friend');}
  else{swap(0);delete WORLDS.friend;delete WORLD_DOT.friend;delete ORB_R.friend;const i=ORB_ORDER.indexOf('friend');if(i>=0)ORB_ORDER.splice(i,1);try{STORE.del(KEY);}catch(e){}}};
/* on: it stands where the host's planet stands at his place */
const swap=on=>{const U=COV.U;if(on){if(sw||!ORB_ORDER.includes(U.h))return;ORB_ORDER.splice(ORB_ORDER.indexOf('friend'),1);ORB_ORDER[ORB_ORDER.indexOf(U.h)]='friend';ORB_ORDER.push(U.h);sw={h:U.h};ORB_R.friend=U.s.R;ORB_DAY.friend=U.s.d;COW.sk=U.s;clock();}
  else if(sw){ORB_ORDER.pop();ORB_ORDER[ORB_ORDER.indexOf('friend')]=sw.h;ORB_ORDER.push('friend');delete ORB_DAY.friend;COW.sk=null;sw=null;}};
/* his clock, and what he sleeps while we're here */
const clock=()=>{const s=COV.U&&COV.U.s;if(!sw||!s)return;if(CO.role==='guest')COV.off=CO.off;profile.skyT=s.t+(COV.off||0)/1000;ORB_DAY.friend=s.d;};
/* ================= where the rocket comes down ================= */
const rockets=()=>[...CO.P.values()].filter(p=>p.rk).map(p=>vec(p.rk.p));
const spot=COV.spot=()=>{const st=COV.U.st,h=CO.P.get('h'),L=Object.values(st.lots),c=h&&h.rk?vec(h.rk.p):st.landing?vec(st.landing):L.length?vec(L[0].c):new V3(0,1,0),rk=rockets(),R0=R;let best=null;R=st.size/2;
  try{const lots=L.map(l=>({c:vec(l.c),r:(Math.max(l.w,l.h)*T/2+2.4)/R})),its=[...Object.values(st.items).filter(x=>x.p&&!x.lot&&x.type!=='wreck').map(x=>vec(x.p)),...WCL.near(st,c,50)],pls=PLINE.stands(st),ok=q=>waterDist(q,st.water)>1.6&&lots.every(l=>l.c.angleTo(q)>l.r)&&rk.every(p=>p.angleTo(q)*R>8)&&its.every(p=>p.angleTo(q)*R>1.7)&&pls.every(p=>p.angleTo(q)*R>3);
    /* everybody begins on another side of it: two who come at the same time don't take the same place */const[e1,e2]=basisAt(c),a0=(+CO.id||1)*.89;
    for(let r=9;!best&&r<Math.max(12,Math.min(R*2.4,46));r+=1.5){const n=Math.max(8,Math.ceil(r*2));for(let k=0;k<n;k++){const a=a0+(k%2?-1:1)*Math.ceil(k/2)/n*6.2832,q=c.clone().multiplyScalar(Math.cos(r/R)).addScaledVector(e1,Math.cos(a)*Math.sin(r/R)).addScaledVector(e2,Math.sin(a)*Math.sin(r/R)).normalize();if(ok(q)){best=q;break;}}}}finally{R=R0;}
  if(!best)best=drySpot(st,c);const f=c.clone().addScaledVector(best,-c.dot(best));if(f.lengthSq()<1e-6)f.copy(basisAt(best)[0]);st.landing=best.toArray();st.landF=f.normalize().toArray();return best;};
/* a bay with somebody's rocket in it is taken */
{const f0=rkparkBay;rkparkBay=function(st){if(!COV.on||!COV.U||st!==COV.U.st)return f0.apply(this,arguments);const K=[];for(const p of CO.P.values())if(p.rk){const k='~rk'+p.id;st.items[k]={type:'wreck',p:p.rk.p,rocketOf:1};K.push(k);}try{return f0.apply(this,arguments);}finally{for(const k of K)delete st.items[k];}};}
/* ================= his own game goes on ================= */
let KP=null,KT=0,KS=0,BP=null,SK=0/* his own clock, while the host's stands in his real profile (COV.own) */;const mine=fn=>{if(BP){/* COV.own: it's in its place already */const l=STORE.lock,k=profile.skyT,cv=CREATIVE;profile.skyT=SK;STORE.lock=false;COV.mine=1;if(COB.real!=null)CREATIVE=COB.real;try{return fn();}finally{SK=profile.skyT;profile.skyT=k;COV.mine=0;CREATIVE=cv;STORE.lock=l;}}if(!KP)return;const P=profile,l=STORE.lock,cv=CREATIVE;profile=KP;STORE.lock=false;COV.mine=1;if(COB.real!=null)CREATIVE=COB.real;try{return fn();}finally{COV.mine=0;CREATIVE=cv;STORE.lock=l;profile=P;P.credits=KP.credits;}};
/* how long the game was open counts for his farm (12v-autosell) */
const keepOn=()=>{const n=Date.now(),P=BP?profile:KP;if(!P)return;P.onS=(P.onS||0)+Math.min(90,Math.max(0,(n-KT)/1000));KT=n;},keepSave=()=>{if(!KP&&!BP)return;keepOn();KS=KT;mine(saveProfile);};
{const f0=awTick;awTick=function(dt){return COV.on?mine(()=>f0(dt)):f0(dt);};const f1=BZV.away;BZV.away=dt=>COV.on?mine(()=>f1(dt)):f1(dt);}
/* his real profile while he's away */COV.kept=()=>BP?profile:KP;
/* 1: his real profile is in its place again while he's still here, to choose his class and fly out with us (9out-0trip); 0: put away again. Saves stay locked either way */
const pour=(P,Q)=>{for(const k of Object.keys(P))delete P[k];Object.assign(P,Q);},redraw=()=>{hotSig='';for(const f of[bagSync,hotSync,renderHot,renderInv,renderLevel])safely(f);};
COV.owned=()=>!!BP;COV.own=on=>{if(!COV.on||!!on===!!BP)return;/* he was building there: that puts things of the host's into the profile (8build), so it ends first */if(on){COB.close();COB.off();}keepOn();const c=JSON.parse(JSON.stringify(profile));if(on){BP=c;pour(profile,KP);KP=null;SK=profile.skyT;profile.skyT=c.skyT;}else{KP=c;KP.skyT=SK;pour(profile,BP);BP=null;profile.credits=KP.credits;}redraw();};
addEventListener('pagehide',()=>{if(COV.on&&(KP||BP)){safely(keepSave);safely(svqFlush);}});
/* ================= off he goes ================= */
/* the profile he goes on with: the bag empty but for what he may use there, no first-time films */
const bare=()=>{const p=profile,q=p.res=p.res||{},k0={};for(const k of COV.hand)if(q[k]>0)k0[k]=q[k];for(const k in q)q[k]=0;Object.assign(q,k0);p.hot=(Array.isArray(p.hot)?p.hot:Array(6).fill(null)).map(k=>k&&k0[k]?k:null);p.bag=Array(48).fill(null);
  p.introDone=1;p.level=Math.max(1,p.level||0);p.ckSeen=3;p.parkSeen=1;if(!CREATIVE&&!psStyles().length){p.psV=2;p.styles=[Object.keys(PS_BY)[0]];}hotSig='';safely(bagSync);safely(hotSync);safely(renderHot);safely(renderInv);safely(renderLevel);};
const go=U=>{const title=!!intro;safely(shut);/* from the War Zone: his class goes back into its cupboard first */if(profile.clOn)safely(clasEnd,1);if(!title&&!fp){safely(()=>{setTool('look');closePop();deselectLot();});backHere();}const I=wreckInfo(),from=here();/* the world he builds in is the one he comes back to */if(from==='home')homeSlot=active;const fly=(profile.level||0)>=1&&!!I&&I.ok&&(!title||!!(intro.rk&&intro.rk.getObjectByName('Hull')));
  /* everything of his is saved now, as when he flies anywhere (on the title nothing has changed) */
  try{if(!title){if(from==='home')flush();else{if(from==='nhome'){state.savedAt=Date.now();pushNewHome(state);}STORE.set(WORLDS[from].key,state);}saveProfile();clearTimeout(profT);profileSend();}/* no room on the disk: his planet as it stands now would be gone when he's back */svqFlush();if(SVQ.m.size)throw new Error('not saved');}catch(e){const m=e.message==='not saved';if(!m)console.error('friends',e);else toast('No room left for saves. Free some space first',false,8000);CO.hang(m?null:'bad');return false;}
  Object.assign(COV,{on:true,out:0,tit:0,U,from,title,fly,first:title&&!!intro.first,k0:active,snap:!fly&&from==='home'?snapState():null,at0:!title&&fp?{p:(rkInside?rkInside.p:fp.p).clone(),y:rkInside?rkInside.y:fp.y,f:fp.f.clone()}:null,st0:state,lost:null,lt:0,said:0,later:0,wait:0,off:CO.off});
  KP=JSON.parse(JSON.stringify(profile));KT=KS=Date.now();STORE.lock=true;document.body.classList.add('visiting');guard();
  try{bare();sky(1);spot();CO.to('flying');if(!fly){cut();return true;}
    if(title){const l=$('lostCard');if(l)l.hidden=true;$('title').hidden=true;document.body.classList.remove('title');safely(tiCredClose);PLD.want={go:'friend'};psCockStart(()=>{});}
    else{black(1);setTimeout(()=>{if(!COV.on||flight){black(0);return;}try{if(!rkInside)enterRocketNow();if(!rkInside)throw new Error('no cockpit');RI.tr=null;RI.deck=0;RI.seat='pilot';rkInside.yaw=0;rkInside.pitch=-.1;if(!launchTo('friend')&&!ENG.cine&&!flight)throw new Error('no launch');}catch(e){fail(e);}black(0,.6);},320);}
  }catch(e){fail(e);return false;}return true;};
const fail=e=>{console.error('friends',e);black(0);COV.lost=null;straight();CO.why='bad';CO.changed();};
/* no rocket that flies: dark, and he's there */
const cut=()=>{black(1);setTimeout(()=>{if(!COV.on){black(0);return;}if(CO.role!=='guest'){straight();black(0);return;}try{const st=COV.U.st,from=here();if(intro){const I=intro;homeFill();safely(openingFree,I);scene.remove(I.g,I.ast,I.fx);I.parts.forEach(p=>p.m.material.dispose());intro=null;$('title').hidden=true;document.body.classList.remove('intro','rkTrans','title');}
    if(rkInside)exitRocketQuiet();const b=rkparkBay(st);flight={t:1,dur:1,dest:'friend',from,landD:b?b.d:vec(st.landing),landF:b?b.f:new V3(...st.landF),bay:b,dst:st};arrive();}catch(e){flight=null;fail(e);}black(0,.8);},380);};
/* he stands there: from now on the changes that came after the parcel are drawn, the others see him */
const begin=()=>{COW.live(COV.U.n,COV.U.l);CO.to('there');CO.send('here',1);CO.fire('there');CO.rocket();};
/* a flight ends, but nobody lands */
const drop=F=>{domeEnd(F);flight=null;flightHold(false);try{rengStop(.9);}catch(e){}if(F.rk)scene.remove(F.rk);if(F.boom)safely(boomCleanup);document.body.classList.remove('flying');$('flyV').hidden=true;closeDlg();setTimeout(()=>{$('fade').style.opacity=0;},60);};
{const a0=arrive;arrive=function(){const F=flight;if(!F||!COV.on)return a0.apply(this,arguments);
  if(F.dest==='friend'){/* the host is gone, or he wants home: straight back */if(CO.role!=='guest'||COV.lost){drop(F);straight();menu1();return;}
    try{swap(1);if(!F.bay&&rockets().some(p=>p.angleTo(F.landD)*COV.U.st.size/2<5)){F.landD=spot().clone();F.landF=new V3(...COV.U.st.landF);}a0.apply(this,arguments);begin();}catch(e){flight=null;$('fade').style.opacity=0;fail(e);}return;}
  if(F.from==='friend'){if(!COV.fly&&!COV.out){drop(F);straight();menu1();return;}const st0=COV.st0;back();state=bindWallet({v:2,size:20,visit:'friend',items:{},lots:{},walls:{},floors:{},doors:{},windows:{},storage:{},water:{v:6,lakes:[],rivers:[]}});let r;try{r=a0.apply(this,arguments);}catch(e){/* never in the dark: at home without the landing */console.error('friends',e);drop(F);if(rkInside)exitRocketQuiet();stand({st0});return;}finally{done();}menu1();return r;}
  return a0.apply(this,arguments);};}
/* he hangs up as he takes off */
{const f0=startFlight;startFlight=function(){const r=f0.apply(this,arguments);if(COV.on&&flight&&flight.from==='friend'&&!COV.going&&!COV.out){COV.going=1;if(CO.role==='guest'){CO.send('here',2);setTimeout(()=>{if(CO.role==='guest'&&COV.going)CO.hang(null);},300);}}return r;};}
/* ================= home ================= */
/* his own game again: the profile as it was, saving on. The world he's in is thrown away */
const back=()=>{if(!COV.on)return;COB.off();COV.on=false;document.body.classList.remove('visiting');swap(0);keepOn();if(BP)profile.skyT=SK;else pour(profile,KP);KP=BP=null;STORE.lock=false;COV.going=0;COV.lost=null;CO.unlocked();/* out together: the line stays */if(CO.role==='guest'&&!COV.out)CO.hang(null);
  try{hotSig='';bagSync();hotSync();renderHot();renderInv();renderLevel();}catch(e){}};
/* once he stands somewhere else */
const done=()=>{sky(0);const m=minis.get('friend');if(m){scene.remove(m.g);if(m.imp)scene.remove(m.imp);minis.delete('friend');}COV.U=COV.st0=COV.snap=COV.at0=null;safely(()=>MAIL.badge());};
COV.home=()=>{if(!COV.on)return;COB.close();if(flight){if(flight.dest==='friend')COV.lost=COV.lost||'home';return;}if(LND.on){COV.later=1;return;}if(!there()){straight();return;}
  try{shut();if(!fp.inRocket)enterRocketNow();if(!rkInside)throw new Error('no cockpit');if(!minis.get(own()))refreshMini();startFlight(own());if(!flight)throw new Error('no flight');}catch(e){console.error('friends',e);straight();}};
/* without the film: from the menu, when the rocket can't, and for a new game: then he's exactly where he was */
const straight=COV.straight=()=>{if(!COV.on)return;const P=COV.at0,k=COV.k0,snap=COV.snap,first=COV.first,st0=COV.st0;if(PLD.on){if(rkInside)exitRocketQuiet();PLD.end();}back();if(rkInside)exitRocketQuiet();if(intro){const I=intro;scene.remove(I.g,I.ast,I.fx);I.parts.forEach(p=>p.m.material.dispose());intro=null;$('title').hidden=true;document.body.classList.remove('intro','rkTrans','title','pscock');PSC.on=false;}stand({P,k,snap,first,st0});};
const stand=({P,k,snap,first,st0})=>{if(snap)enterWorld(fixUp(JSON.parse(snap)),k);else if(own()==='nhome')homeEnter(homeSlot);else enterWorld(rocketBack(slotState(homeSlot)||st0),homeSlot);done();refreshMini();
  if(first){if(fp)exitFP(true);startTitle();return;}if(!fp)enterFP();const w=wreckInfo();fp.sit=null;fp.swim=0;fp.vy=0;fp.lp=null;fp.y=null;if(P&&snap){fp.p.copy(P.p);fp.f.copy(P.f);fp.y=P.y;}else if(w&&w.P){const p=w.P.clone(),[e1]=basisAt(p);fp.p.copy(p.applyAxisAngle(e1,3/R).normalize());}fp.up=fp.p.clone();};
{const g0=goMainMenu;goMainMenu=function(){if(COV.on&&flight){/* on the way: home first, then the title */safely(closeMenu);COV.tit=1;COV.home();return;}if(COV.on){safely(closeMenu);straight();if(intro)return;}return g0.apply(this,arguments);};}
const menu1=()=>{if(COV.tit){COV.tit=0;if(!intro)safely(goMainMenu);}};
/* who still lives on Provisional Home has one big button in the cockpit instead of the worlds: there it takes him home */
{const f0=leaveState;leaveState=function(){return COV.on?{ok:true,t:'FLY HOME',s:'Your own planet is waiting'}:f0.apply(this,arguments);};const f1=leaveGo;leaveGo=function(){if(!COV.on)return f1.apply(this,arguments);$('bigScr').hidden=true;COV.home();};}
/* he's leaving in a way nobody thought of: his own game first */
{const e0=enterWorld;enterWorld=function(st){if(there()&&COV.U&&st!==COV.U.st){console.warn('friends: left by another way');back();const r=e0.apply(this,arguments);done();return r;}return e0.apply(this,arguments);};}
/* the host has closed, or the line is gone for good */
CO.when('end',(why,role)=>{if(role!=='guest')return;W=null;if(!COV.on||COV.going)return;COV.lost=why||'left';COV.lt=0;COV.said=0;});
const SECS=()=>COV.lost==='sent'?6:20;COV.left=()=>there()&&COV.lost&&!flight?Math.max(0,Math.ceil(SECS()-COV.lt)):null;
const tick=dt=>{if(W&&!COV.on){if(CO.role!=='guest'){W=null;return;}if(ready()){const U=W.U;W=null;go(U);}else if((W.t+=dt)>90){W=null;CO.hang('busy');}return;}
  if(!COV.on)return;clock();if(Date.now()-KT>5e3)keepOn();if(Date.now()-KS>6e4)keepSave();
  if(!there()){/* the start got stuck somewhere */if(!flight&&!ENG.cine&&!PSC.on&&!LND.on&&(COV.wait+=dt)>25){COV.wait=0;fail(new Error('the start took too long'));}else if(flight)COV.wait=0;return;}
  if(flight||LND.on)return;if(COV.later){COV.later=0;COV.home();return;}
  if(COV.lost){if(!COV.said){COV.said=1;const n=CO.last&&CO.last.n||'Your friend';toastInfo(COV.lost==='sent'?`${n} sends you home`:COV.lost==='lost'?`The line to ${n} is gone. You fly home in 20 seconds`:`${n}’s planet is closed. You fly home in 20 seconds`);}if((COV.lt+=dt)>SECS()&&!fp.hs&&!VIT.down)COV.home();}};
{const b0=bolTick;bolTick=function(dt){b0(dt);if(COV.on||W)safe(tick,dt);};}
/* ================= what isn't kept, and what doesn't count there ================= */
{const f0=save;save=function(){if(there())return;return f0.apply(this,arguments);};const f1=flush;flush=function(){if(there())return;return f1.apply(this,arguments);};}
{const f0=profPush;profPush=async function(){if(COV.on)return;return f0.apply(this,arguments);};}
{const f0=achVisit;achVisit=function(id){if(id==='friend')return;return f0.apply(this,arguments);};}
{const f0=achieve;achieve=function(){if(COV.on&&!COV.mine)return false;return f0.apply(this,arguments);};}
{const f0=xpGain;xpGain=function(){if(COV.on&&!COV.mine)return;return f0.apply(this,arguments);};}
/* his Diary is at home */{const f0=toast;toast=function(s){if(COV.on&&typeof s==='string'&&/New in your Diary|press K for the skill/.test(s))return;return f0.apply(this,arguments);};}
/* nothing can hurt him there */{const f0=hurt;hurt=function(){return there()?false:f0.apply(this,arguments);};}
/* the farm waits until he's back: it counts by the clock */{const f0=autoHarvest;autoHarvest=function(){if(COV.on)return;return f0.apply(this,arguments);};}
/* nobody gets hungry or tired on a visit */{const f0=needBusy;needBusy=function(){return there()||f0.apply(this,arguments);};}
{const f0=worldRow;worldRow=function(id){if(id==='friend')return COV.on&&here()!=='friend'?{ok:true,note:'Fly ▶'}:{ok:false,note:COV.on?"You're here":''};return f0.apply(this,arguments);};}
{const f0=exitFP;exitFP=function(t){if(there()&&t!==true&&!COB.go())return;return f0.apply(this,arguments);};}
{const f0=PAV.go;PAV.go=function(){return COV.on?false:f0.apply(this,arguments);};}
/* his rocket's storage, repairs and paint are at home */
const no=()=>toast('Not while you’re visiting');
{const f0=screenClick;screenClick=function(cx,cy,btn=0){if(COV.on&&!btn&&!RI.deck&&!riBusy()){const b=screenHit(cx,cy);if(b&&(b.id==='store'||b.id==='repair')){cue('rkRocker');no();return;}}return f0.apply(this,arguments);};}
{const f0=rkcOpen;rkcOpen=function(){if(COV.on){no();return;}return f0.apply(this,arguments);};}
/* the keys of menus that are about his own things */
const OFF=new Set(['KeyE','KeyI','KeyJ','KeyK','KeyB','KeyG','KeyU','KeyN','KeyX','KeyF']);
keysFirst(e=>{if(e.type!=='keydown'||!COV.on||intro||!OFF.has(e.code)||e.ctrlKey||e.metaKey||e.target&&e.target.closest&&e.target.closest('input,textarea,select')||COB.key(e)||typeof BPL!=='undefined'&&BPL.on)return;e.preventDefault();e.stopImmediatePropagation();});
/* ================= what a guest can do ================= */
const seat=r=>!!(stySeat(r)||r.type==='chair'||r.type==='sofa2'),fine=A=>{const r=state.items[A.key];return!!r&&(seat(r)&&!!sofaSeatAt()||A.type==='wreck'||!!COV.USE[A.type]&&(!COV.USE[A.type].sign||COV.USE[A.type].sign(A.key,r))||COV.OK.has(A.type));};
/* put over everybody else's only when the first visit begins: many files that come later give the right click a meaning of their own */
let guarded=0;const guard=()=>{if(guarded)return;guarded=1;
  /* his Sell boxes and the workbench at home go on as on any other planet: with his own profile */{const f0=ecoTick;ecoTick=function(dt){if(!COV.on)return f0(dt);const q=(KP&&KP.wkq||[]).length;mine(()=>f0(dt));if(KP&&(KP.wkq||[]).length!==q)try{hotSig='';bagSync();hotSync();renderHot();renderInv();}catch(e){}};}
  {const f0=fpInteract;fpInteract=function(how){if(!there()||!fp||fp.inRocket||dlg||fp.sit||fp.board||fp.hs||CAR.on)return f0.apply(this,arguments);if(VIT.down||NEED.trip)return;
    if(how==='click'){if(COV.hand.has(heldItem()))return f0.apply(this,arguments);return;}
    const A=useAim(1);if(A&&A.door){const d=fpDoorAt(5);if(d)clickDoor(d);return;}
    if(A){const r=state.items[A.key],u=COV.USE[A.type];if(!r)return;if(u&&u(A.key,r)!==false)return;if(A.type==='wreck'){enterRocket();return;}if(seat(r)){const s=sofaSeatAt();if(s)sofaSit(s);return;}if(COV.OK.has(A.type))return f0.apply(this,arguments);}
    for(const f of COV.MORE)if(f(1))return;const q=pokeAt();if(q){if(String(q.k).startsWith('pl|'))q.P[3]();/* the meter of a power line: only looks */else pokeGo(q);}};}
  {const f0=updateBpTip0;updateBpTip0=function(el){f0.apply(this,arguments);if(!there()||!fp||fp.inRocket||fp.sit||fp.board||!el.classList.contains('on'))return;const A=useAim();if(!(A&&(A.door||fine(A))||pokeAt()||COV.MORE.some(f=>f(0))))el.classList.remove('on');};}};
COV.stat=()=>({on:COV.on,there:there(),lost:COV.lost,from:COV.from,fly:COV.fly,first:COV.first,title:COV.title,wait:!!W,lock:STORE.lock,order:ORB_ORDER.join(),sw});
}
