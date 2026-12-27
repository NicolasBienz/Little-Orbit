/* ---------- bounties (13f9b) ---------- champions with a name, a trick of their own and guards; offered as contracts from rank 4 (tpl 'bty'); what's different about one this time (guards, a condition, where he walks): 13f9i
   WZB: a row each {id, n name, role, hp times a captain's health, k size, line, every seconds between tricks, trick(E,C)}. The trick is announced (a word and .9 s with his arms up) and then happens.
   Where one walks: wzBtAt (13f9i), marked while the contract runs; beaten ones are in the collection ('Wanted'). */
const WZB=[
 {id:'jump',n:'Bouncing Nikos',role:'hop',hp:7,k:1.25,line:'Hup!',every:5,trick(E,C){const u=C.me.clone();wzAheadRing(u,3,1);setTimeout(()=>{if(E.dead||E.gone||!SP.live)return;if(waterDist(u)>1.5)E.p.copy(u);E.alt=.8;E.fallV=-4;wzSlam(E,u,3,15,{low:1});},950);}},
 {id:'dogs',n:'Aunt Barka',role:'cap',hp:3,k:1.15,line:'Supper!',every:14,trick(E){const n=SP.list.filter(q=>q.bty===E.bty&&q!==E&&!q.dead).length;if(n>5)return;const P={d:E.p.clone(),h:E.h.clone(),i:-7};const L=[];for(let i=0;i<2;i++){const D=wzDog(wzAt(E.p,E.h,i?2:-2,1),E.h.clone(),E.lv);D.reg=-7;D.bty=E.bty;D.mode='chase';L.push(D);}for(const D of L)D.pack=L;}},
 {id:'rocks',n:'Pelting Petros',role:'fat',hp:3.4,k:1.2,line:'Catch!',every:6,trick(E,C){const p=E.api.pos().clone().addScaledVector(E.p,1.4);for(let i=0;i<3;i++){const u=wzAt(C.me,fp.f,(i-1)*3.4,i===1?0:2.4);wzRock(E,p,u.multiplyScalar(R+.3),1.25+i*.22,{r:2.1,dmg:13});}}},
 {id:'ghost',n:'Sneaky Sotiria',role:'swd',hp:7,k:1.1,line:'Over here…',every:6.5,trick(E,C){wzPuffAt(E);const f=fp.f;setTimeout(()=>{if(E.dead||E.gone||!SP.live||!WZ.C.me)return;const u=wzAt(WZ.C.me,fp.f,0,-4.2);if(waterDist(u)>1.5&&!(fpBlocked(u,0)>0))E.p.copy(u);wzPuffAt(E);wzToward(E.p,WZ.C.me,E.h);},700);}},
 {id:'soup',n:'Soupy Stavros',role:'bear',hp:3.6,k:1.2,line:'Soup break!',every:9,trick(E){const h0=E.hp;setTimeout(()=>{if(E.dead||E.gone||!SP.live)return;/* a good splash meanwhile and he spills it */if(h0-E.hp<E.maxHp*.08){E.hp=Math.min(E.maxHp,E.hp+E.maxHp*.16);wzWord(E.api.pos(),'Slurp!','');wzFoeSnd(E.api.pos(),'bol-sip',.8,.7);}else wzWord(E.api.pos(),'Spilled!','crit');},1700);}},
 {id:'horn',n:'Colonel Trumpet',role:'cap',hp:3.4,k:1.25,line:'To me!',every:16,trick(E,C){wzFoeSnd(E.api.pos(),'bol-horn',.9,.9,70);if(WZ.Q.filter(Q=>Q.reg===-7).length>3)return;const Q=wzSquad({at:wzAt(E.p,E.h,0,-9),roles:['hop','lite','hop'],lv:E.lv,mode:'patrol',r:12,reg:-7});Q.wave=1;wzAlert(Q,Q.m[0],true);}}];
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a=1,b=0)=>b+Math.random()*(a-b);
/* a ring on the ground where it will come down, for secs */
const RINGS=[];window.wzAheadRing=(u,r,secs)=>RINGS.push({u:u.clone(),r,t:0,T:secs});
window.wzPuffAt=E=>{spxDust({p:E.p.clone(),h:E.h.clone()},16,1.8,.14);wzFoeSnd(E.api.pos(),'whoosh-medium-soft',.6,.7);};
let B=null;/* {b row, E, Q, c contract} */
const off=()=>{if(!B)return;for(const Q of[...WZ.Q])if(Q.reg===-7)wzDisband(Q);for(const E of[...SP.list])if(E.reg===-7)wzRemove(E);B=null;};
const put=c=>{off();const b=WZB.find(q=>q.id===c.key.slice(4));if(!b||!SP.live||!WF.hd)return;const d=spDir();const u=wzBtAt(c,d);if(!u)return;const lv=Math.max(2,PW.rank('sparta')),Q=wzSquad({at:u,roles:[b.role,...wzBtMen(c)],lv,mode:'patrol',r:12,reg:-7,see:1.2}),E=Q.m[0];
  E.hp=E.maxHp=E.maxHp*b.hp/(1);E.bty=b.id;E.m.scale.multiplyScalar(b.k);E.trk=3;E.api.r=(E.api.r||.6)*b.k;B={b,E,Q,c};wzBtNew(B);};
window.wzBounty=()=>B;
const tick=(dt,me,C)=>{for(let i=RINGS.length-1;i>=0;i--){const q=RINGS[i];q.t+=dt;if(q.t>q.T){RINGS.splice(i,1);continue;}wzRing(q.u,q.r*(.3+.7*q.t/q.T));wzRing(q.u,q.r,.04);}
  const c=PW.active('sparta').find(c=>c.key&&c.key.startsWith('bty_'));if(!c){if(B&&!B.E.dead)off();return;}if(!B||B.c!==c&&B.c.key!==c.key){if(me)put(c);return;}
  const{E,b}=B;if(E.dead||E.gone){if(E.dead&&!B.done){B.done=1;}return;}if(!me||!C.out||B.Q.mode!=='fight')return;if(!B.hi){B.hi=1;PW.card({t:'Wanted',n:b.n,ic:wzIc('champ'),secs:3});}
  PW.hud({t:b.n,pr:E.hp/E.maxHp,...wzBtSay(B,dt)});B.hud=1;E.trk-=dt;if(E.trk<=0&&E.st!=='bub'&&E.alt<.3){E.trk=b.every*(E.hp<E.maxHp*.4?.7:1);WZ.say=0;wzSay(E,b.line);wzGo(E,'cheer',.9);if(b.id==='jump'||b.id==='ghost')b.trick(E,C);else setTimeout(()=>{if(!E.dead&&!E.gone&&SP.live&&WZ.C.me)b.trick(E,WZ.C);},b.id==='soup'?1:900);}};
{const f0=wzFrontTick;wzFrontTick=function(dt,me,C){f0(dt,me,C);const h=B&&B.hud;if(B)B.hud=0;tick(dt,me,C);if(h&&!(B&&B.hud)&&!WF.m&&!WF.arena)PW.hud(null);};}
{const o0=wzFrontOff;wzFrontOff=window.wzFrontOff=()=>{B=null;RINGS.length=0;o0();};}
WZ.on('down',(E,o)=>{if(E.bty&&B&&B.E===E){wzBtDone(B,o);PW.hud(null);PW.found('sparta','b_'+E.bty);PW.count('sparta','bounty');PW.count('sparta','bty_'+E.bty);wzDropAt('coin',E.p,14);B=null;for(const Q of WZ.Q)if(Q.reg===-7)wzRout(Q,Q.m.filter(q=>!q.dead));}});
PW.def('sparta',{board:{tpl:[{id:'bty',w:3,r:4,on:()=>!PW.active('sparta').some(c=>c.key&&c.key.startsWith('bty_')),make:(r,k)=>{const L=WZB.filter(b=>!PW.has('sparta','b_'+b.id)),A=L.length?L:WZB,b=A[Math.floor(r()*A.length)],p=PW.fair('sparta',4.5),q=wzBtx(r),m=1.1*(q.lim?BTX_PAY:1);return{t:'Wanted: '+b.n+(q.xt?' · '+q.xt:''),...q,ic:wzIc('champ'),key:'bty_'+b.id,n:1,pay:{cr:Math.round(p.cr*m/10)*10,pts:Math.round(p.pts*m)}};}}]},
 stats:[{t:'Bounties',key:'bounty'}],album:WZB.map(b=>({n:b.n,id:'b_'+b.id,ic:()=>wzIc('champ'),g:'Wanted'})),sets:{Wanted:{cr:25000,pts:800}}});
{const n0=wzPlacesNew;wzPlacesNew=window.wzPlacesNew=P=>{n0(P);B=null;PW.mark('sparta',()=>B&&!B.E.dead&&!WF.m&&!WF.arena?[{at:B.E.p.clone().multiplyScalar(R+3.6),ic:wzIc('champ'),c:'#ffd84a',edge:1,far:1e9,t:B.b.n}]:null);};}
}
