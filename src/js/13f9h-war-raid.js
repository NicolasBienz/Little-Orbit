/* ---------- the night raid (13f9h) ---------- what the War Zone is between the Champion's Ring and the Coop (the hour in which he earns ranks 5 to 7): out of the dark they come for three of your places at once; you choose which one you save, the other two look after themselves.
   WF.raid = {L:[{i place, k kind, z prize}], t seconds left to choose}: three signs with what is at stake (wzRaidMarks); the first one you reach is your choice. The next raid comes RD_GAP seconds after the last one, at places where it's night now; if the front lies in daylight for long (all seven places are on one side of the planet), by day (rdN = its name).
   Kinds (RK): fire = heaps of supplies burn, squirt them out before they're ash, runners with torches light them again · thief = they carry your sacks off into the dark; soak one and he drops it · horn = somebody out there blows for more soldiers: follow the sound, he moves twice.
   They run as WF.m like every place (13f4: K.tick, hud, marks, end) but end here, in finish(): stars 0 to 3 = what's left. Losing costs nothing but the prize. Prizes (PRZ): a helmet for your recruits, a part for your next gun, ammunition, double pay.
   window.wzRaidDev(kind) starts one at the nearest place that's yours (tests). */
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),S=Math.sin,CS=Math.cos,TAU=Math.PI*2,rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=L=>L[Math.floor(Math.random()*L.length)],snd=(...a)=>wzFoeSnd(...a),_a=V(),_b=V(),_s=V();
const RD_WAIT=240,RD_GAP=[150,260],D=(P,x,z)=>wzIn(P,x,z),P3=(u,y=0)=>u.clone().multiplyScalar(R+Math.max(0,groundH(u))+y),flag=P=>P.flag||[-3.5,P.r-6];
const sv=(d,f)=>`<svg viewBox="0 0 32 32" aria-hidden="true"><g stroke="#14112b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" fill="${f||'none'}">${d}</g></svg>`;
const IC={fire:sv('<path d="M16 3c2 5 8 8 8 15a8 8 0 0 1-16 0c0-4 3-5 3-9 2 1 3 2 4 4 1-3 2-6 1-10z" fill="#ff8a3a"/><path d="M16 26a4 4 0 0 1-4-4c0-3 3-4 4-7 1 3 4 4 4 7a4 4 0 0 1-4 4z" fill="#ffe07a"/>'),
 thief:sv('<path d="M11 10c-5 4-7 8-7 12 0 5 4 7 12 7s12-2 12-7c0-4-2-8-7-12z" fill="#d8b070"/><path d="M10 10h12M12 10c-2-3-3-5-2-7 3 2 9 2 12 0 1 2 0 4-2 7"/><path d="M12 19h8M12 23h8"/>'),
 horn:sv('<path d="M4 13c8 1 14-1 20-8v20c-6-7-12-9-20-8z" fill="#f0b840"/><path d="M9 17l2 9h4l-1-8"/><path d="M28 11c1.500 2.500 1.500 5.500 0 8" stroke-width="3"/>')};
/* ================= shapes ================= */
wzKind('rdHeap',K=>{const s=bm(BM.fabric,0xd8bf86),W=cW(0xb08048),D2=cW(0x6e4a2c);K.box(1.25,.62,.8,W,{y:.02,b:.02});for(const x of[-.6,.6])for(const z of[.38,-.38])K.box(.1,.7,.1,D2,{x,z,b:.01});for(let i=0;i<3;i++)K.box(1.28,.05,.02,D2,{y:.16+i*.18,z:.41});for(const[x,y,z,a]of[[-.33,.86,0,.2],[.34,.84,.05,-.3],[0,1.18,-.02,.6]]){K.push();K.mv(x,y,z);K.ry(a);K.ball(0,0,0,.34,.24,.27,s,{seg:14});K.ball(.33,.03,0,.07,.09,.09,s,{seg:8});K.ring(.09,.018,D2,{n:14,seg:5});K.pop();}},4);
wzKind('rdAsh',K=>{const c=cS(0x2a2420);K.ball(0,.05,0,.75,.16,.5,c,{seg:14});for(let i=0;i<5;i++)K.box(.6,.07,.09,cS(0x3a2e28),{x:S(i*2.4)*.3,z:CS(i*2.4)*.22,y:.12+i*.025,ry:i*.9,b:.01});},4);
wzKind('rdFire',K=>zxFire(K,1.25,7),4);
wzKind('rdTorch',K=>{K.tube([[0,-.25,0],[0,.35,0]],.028,7,cW(0x6e4a2c));K.ring(.045,.018,cS(0x2a1a14),{n:12,seg:5,y:.32});K.push();K.mv(0,.34,0);zxFire(K,.3,3);K.pop();},10);
wzKind('rdSack',K=>{const s=bm(BM.fabric,0xd8bf86);K.lathe([[.001,0],[.24,.03],[.31,.18],[.27,.38],[.13,.52],[.09,.56],[.15,.66],[.001,.64]],K.lo?10:20,s,{cap:0});K.ring(.10,.022,cW(0x7a5230),{n:16,seg:5,y:.56});K.push();K.mv(0,.24,.292);K.ball(0,0,0,.10,.10,.015,cS(0x3a7ac0),{seg:14});K.pop();},10);
/* ================= prizes ================= */
const PRZ={hat:{ok:()=>typeof wzHatGift==='function'&&!!wzHatGift(1),n:()=>wzHatGift(1)+' helmet',give:()=>wzHatGift()},
 part:{ok:()=>true,n:z=>nameOf(z.p||'sframe'),give:z=>PW.give({res:{[z.p||'sframe']:1}},'sparta')},
 ammo:{ok:()=>typeof GUN==='object'&&Object.keys(GUN.L).some(k=>(profile.res[k]||0)>0),n:()=>'Ammunition',give(){const g=GUN.L[pick(Object.keys(GUN.L).filter(k=>(profile.res[k]||0)>0))];PW.give({res:{[GUN.AMMO[g.ammo][0]]:g.mag*4}},'sparta');}},
 iron:{ok:()=>true,n:()=>'20 iron',give:()=>PW.give({res:{iron:20}},'sparta')},cash:{ok:()=>true,n:()=>'Double pay',give(){}}};
/* ================= the end of one ================= */
let RDN='Night raid';const rdN=()=>RDN;window.wzRaidN=rdN;
const finish=(P,M,stars)=>{if(M.done)return;M.done=1;wzStop(stars>0);wipe(M);const f=wzF();f.nr=rnd(...RD_GAP);const c=M.c||{z:{k:'cash'}},Z=PRZ[c.z.k],p=PW.fair('sparta',3),k=stars/3*(c.z.k==='cash'?2:1),cr=Math.round(p.cr*.8*k/10)*10,pts=Math.round(PW.fair('sparta',5).pts*1.2*(.4+.2*stars));PW.count('sparta','raids');
  if(!stars){PW.card({t:rdN(),n:P.n,sub:M.K.lost,ic:IC[M.K.id]});return;}
  const pz=stars>1&&c.z.k!=='cash'?Z.n(c.z):null;PW.give({cr,pts},'sparta',P3(P.d,1.8));if(pz)Z.give(c.z);PW.count('sparta','rd_'+M.K.id);PW.found('sparta','rd_'+M.K.id);if(stars>2&&PW.count('sparta','rd3')>=3)PW.found('sparta','rd_3');heal(20);WZG.tank=wzMax();snd(null,'bol-cheer',.5);for(const E of SP.list)if(E.ally&&!E.dead&&wzDist(E.p,P.d)<P.r+6)wzGo(E,'cheer',2.6);
  PW.card({t:rdN(),n:P.n,stars,gets:CREATIVE?[]:['₵'+fmt(cr),'+'+pts,...(pz?[pz]:[])],ic:IC[M.K.id],big:stars>2});};
const wipe=M=>{for(const q of M.own||[])if(!q.gone)wzRemove(q);for(const Q of M.Q||[])if(!Q.done){const L=Q.m.filter(E=>!E.dead&&!E.gone);if(L.length){wzRout(Q,L);Q.T=99;}setTimeout(()=>Q.done||wzDisband(Q),7000);}M.own=[];};
/* run off or knocked out: the raid is over, nothing else is lost */
const given=(P,M)=>{if(VIT.down||(M.away||0)>18||WF.fly){finish(P,M,0);return true;}return false;};
const foes=(P,M,n)=>{const a=rnd(TAU),Q=wzWave(P,S(a)*27,CS(a)*27,Math.max(1,PW.rank('sparta')-1),n);wzAlertAll(Q);(M.Q||(M.Q=[])).push(Q);return Q;};
/* one who has something else to do than fight you: act(E,dt) moves him; hit him like any other */
const runner=(M,at,act,role='lite')=>{const E=wzMake(role,at,Math.max(1,PW.rank('sparta')-2),{h:V().randomDirection()});E.awake=1;E.reg=null;E.rd=1;E.act=(E,dt)=>{E.sp=act(E,dt)||0;};(M.own||(M.own=[])).push(E);return E;};
const go=(E,to,v,dt,near=.5)=>{const d=wzToward(E.p,to,_a);if(d<near)return 0;const p=E.p.clone();if(!wzSteer(E,_a.clone(),v,dt,8)||wzDist(p,E.p)<v*dt*.2){/* round what stands there */E.sd=E.sd||(Math.random()<.5?1:-1);E.h.applyAxisAngle(E.p,E.sd*1.3);spMove(E,E.h.clone(),v*dt);if(Math.random()<dt)E.sd=-E.sd;}return v;};
const hand=(E,k,s=1)=>{const x=V().crossVectors(E.p,E.h).normalize();wzPutAt(k,P3(E.p,(E.alt||0)+1.35).addScaledVector(x,.42).addScaledVector(E.h,.18),E.h,E.p,s);},back=E=>wzPutAt('rdSack',P3(E.p,(E.alt||0)+.95).addScaledVector(E.h,-.34),E.h.clone().negate(),E.p,1);
const RK={
/* ================= fire ================= */
fire:{id:'fire',t:'Put out the fires',lost:'All burnt down',n:'Fire',start(P,M){M.T=0;M.n=0;M.H=[[-7,-1.5],[6.5,3.5],[1,-9]].map(([x,z],i)=>{let u=D(P,x,z);for(let k=0;k<24&&(fpBlocked(u,0)>0||waterDist(u)<1.5);k++)u=D(P,x+S(k)*k*.35,z+CS(k)*k*.35);return{u,s:1,i};});light(P,M,M.H[0]);light(P,M,M.H[1]);},
 tick(P,M,dt){if(given(P,M))return 0;M.T+=dt;let on=0,up=0;for(const h of M.H){if(h.f&&!h.f.dead){on++;h.s=Math.max(0,h.s-dt/60);if(!h.s){const f=h.f;h.f=null;wzRemove(f);snd(P3(h.u),'impact-heavy-soft',.8,.8,60);wzWord(P3(h.u,1.6),'Gone','');}}if(h.s)up++;wzPutAt(h.s?'rdHeap':'rdAsh',P3(h.u),P.h,h.u,1);if(h.f){const q=h.f.hp/h.f.maxHp;wzPutAt('rdFire',P3(h.u,.55),basisAt(h.u)[0].applyAxisAngle(h.u,.25*S(M.T*7+h.i)),h.u,(.55+.55*q)*(1+.08*S(M.T*13+h.i*2)));}}
  if(!up){finish(P,M,0);return 0;}
  if(M.n<3&&M.T>[4,30,58][M.n]){M.n++;foes(P,M,M.n-2);for(let k=0;k<(M.n>1?3:2);k++){const a=rnd(TAU),E=runner(M,D(P,S(a)*29,CS(a)*29),(E,dt)=>{const L=M.H.filter(h=>h.s&&!h.f).sort((a,b)=>wzDist(a.u,E.p)-wzDist(b.u,E.p)),h=L[E.q%Math.max(1,L.length)]||L[0];hand(E,'rdTorch');if(!h)return go(E,D(P,S(M.T*.4+E.q*2)*9,CS(M.T*.4+E.q*2)*9),2.6,dt);const v=go(E,h.u,4.3,dt,1.5);if(!v){E.li=(E.li||0)+dt;if(E.li>1.7){E.li=0;light(P,M,h);}}else E.li=0;return v;});E.q=k;E.nm='Torch runner';}snd(null,'bol-horn',.45,1.25);}
  const run=(M.own||[]).filter(E=>E.rd&&!E.dead&&!E.gone).length;M.on=on;M.run=run;if(M.n>=3&&!on&&!run&&M.T>62||M.T>125)finish(P,M,up);return 0;},
 hud:(P,M)=>({s:M.on?M.on+' burning':M.run?M.run+' with torches':'',pr:M.H.reduce((a,h)=>a+h.s,0)/3}),marks:(P,M)=>[...M.H.filter(h=>h.f).map(h=>({p:h.u,y:3.1,ic:'fire',pr:h.s})),...(M.own||[]).filter(E=>E.rd&&!E.dead&&!E.gone).map(E=>({p:E.p,y:2.7,ic:'foe'}))],end(P,M){for(const h of M.H)if(h.f){wzRemove(h.f);h.f=null;}}},
/* ================= thieves ================= */
thief:{id:'thief',t:'Stop the thieves',lost:'They took everything',n:'Thieves',start(P,M){M.T=0;M.n=0;const[x,z]=flag(P);M.S=Array.from({length:6},(_,i)=>{const a=i/6*TAU;return{u:D(P,x+S(a)*1.5+1,z+CS(a)*1.5-3.4),st:0};});},
 tick(P,M,dt,C){if(given(P,M))return 0;M.T+=dt;const here=M.S.filter(s=>s.st===0);for(const s of M.S){if(s.st===0)wzPutAt('rdSack',P3(s.u),P.h,s.u,1);else if(s.st===2){/* dropped: touch it and it's back */wzPutAt('rdSack',P3(s.p,.08+.06*S(M.T*4)),P.h,s.p,1.1);if((s.t-=dt)<0||C.me&&wzDist(C.me,s.p)<1.9){s.st=0;if(s.t>0){snd(P3(s.p),'pop-large-in',.6,1.2);wzWord(P3(s.p,1.2),'Saved!','crit');}}}}
  if(M.n<3&&M.T>[3,26,52][M.n]){M.n++;if(M.n>1)foes(P,M,M.n-2);for(let k=0;k<(M.n<3?3:4);k++){const a=rnd(TAU)+k*1.7,out=D(P,S(a)*44,CS(a)*44),E=runner(M,D(P,S(a)*30,CS(a)*30),(E,dt)=>{if(E.sk){back(E);if(wzDist(E.p,P.d)>40){E.sk.st=3;E.sk=null;snd(P3(E.p),'bol-laugh2',.6,1.2,80);toast('A sack is gone');setTimeout(()=>E.gone||wzRemove(E),0);return 0;}return go(E,out,4.1,dt);}
     const s=E.to&&E.to.st===0?E.to:E.to=M.S.filter(s=>s.st===0&&!(M.own||[]).some(F=>F!==E&&!F.dead&&!F.gone&&F.to===s))[0]||null;if(!s)return go(E,out,4,dt);const v=go(E,s.u,3.9,dt,1.0);if(!v){E.li=(E.li||0)+dt;if(E.li>1.3){s.st=1;E.sk=s;E.to=null;E.li=0;WZ.say=0;wzSay(E,pick(['Finders keepers!','Run!','Mine now!']));}}return v;},k%2?'hop':'lite');E.nm='Thief';E.off2=1;}snd(null,'bol-laugh1',.5,1.1);}
  for(const E of M.own||[])if(E.dead&&E.sk){const s=E.sk;E.sk=null;s.st=2;s.p=E.p.clone();s.t=30;}
  const run=(M.own||[]).filter(E=>!E.dead&&!E.gone&&(E.sk||here.length)).length,n=M.S.filter(s=>s.st!==3).length;M.left=n;if(!n)finish(P,M,0);else if(M.n>=3&&!run&&!M.S.some(s=>s.st===2)||M.T>140)finish(P,M,n>=5?3:n>=3?2:1);return 0;},
 hud:(P,M)=>({s:(M.left??6)+' of 6 sacks',pr:(M.left??6)/6}),marks:(P,M)=>[...(M.own||[]).filter(E=>!E.dead&&!E.gone).map(E=>({p:E.p,y:2.7,ic:E.sk?'thief':'foe'})),...M.S.filter(s=>s.st===2).map(s=>({p:s.p,y:1.6,ic:'thief',pr:s.t/30}))]},
/* ================= the horn in the dark ================= */
horn:{id:'horn',t:'Follow the horn',lost:'He blew until morning',n:'Horn',start(P,M){M.T=0;M.b=2;M.n=0;M.k=0;M.a=rnd(TAU);hide(P,M);foes(P,M,0);},
 tick(P,M,dt,C){if(given(P,M))return 0;M.T+=dt;const B=M.B;if(!B||B.gone&&!B.dead){hide(P,M);return 0;}if(B.dead)return finish(P,M,M.T<110?3:M.T<175?2:1),0;if(M.T>240)return finish(P,M,0),0;
  if((M.b-=dt)<0){M.b=5;M.bl=2;snd(P3(B.p,1.4),'bol-horn',1,.75+.08*M.k,95);wzWord(P3(B.p,2.6),'TOOT!','crit');wzGo(B,'cheer',1.2);if(++M.n%6===0&&WZ.Q.filter(Q=>(M.Q||[]).includes(Q)&&!Q.done).length<2)foes(P,M,M.k);}M.bl=Math.max(0,(M.bl||0)-dt);
  /* a third of his health gone: off to another corner */if(B.hp<B.maxHp*(1-(M.k+1)/3)&&M.k<2){M.k++;const hp=B.hp;wzPuffAt(B);WZ.say=0;wzSay(B,pick(['You can\'t catch the music!','Encore!','Different corner!']));wzRemove(B);M.own=M.own.filter(E=>E!==B);hide(P,M);M.B.hp=hp;M.b=1.2;}return 0;},
 hud:(P,M)=>({s:M.bl>0?'There!':'Listen',pr:M.B?Math.max(0,M.B.hp/M.B.maxHp):1}),marks:(P,M)=>M.B&&!M.B.dead&&M.bl>0?[{p:M.B.p,y:3,ic:'horn'}]:[]}};
const hide=(P,M)=>{M.a+=1.7+rnd(1.6);let u=null;for(let k=0;k<40;k++){const a=M.a+k*.3,r=P.r+rnd(15,7),q=D(P,S(a)*r,CS(a)*r);if(waterDist(q)>2&&!(fpBlocked(q,0)>0)&&wzDist(q,spDir())>SP_SAFE_R+4){u=q;break;}}u=u||D(P,0,P.r+6);const old=M.B&&M.B.maxHp;const B=M.B=runner(M,u,(E,dt)=>{if(WZ.C.me){wzToward(E.p,WZ.C.me,_a);E.h.lerp(_a,Math.min(1,dt*4));E.h.addScaledVector(E.p,-E.h.dot(E.p)).normalize();}return 0;},'cap');B.nm='The horn blower';B.maxHp=old||B.maxHp*1.9;B.hp=B.maxHp;};
/* a fire: a thing you can squirt at */
const light=(P,M,h)=>{if(h.f||!h.s)return;const n=PW.rank('sparta');h.f=wzThing({p:h.u,h:P.h.clone(),lv:1,name:'Fire',role:'blaze',hp:7+n*1.5,r:.8,ay:1,far:110,balls:[[0,1.1,0,1.0,'fire',1]],make:()=>({}),tick(){},die(E){h.f=null;const w=P3(h.u,1);wzWord(w,'Psssh!','crit');snd(w,'ck-pour',.8,.7,50);wzBurst(w,h.u.clone(),{big:1});spxDust({p:h.u.clone(),h:P.h.clone()},14,1.4,.16);}});h.f.awake=1;snd(P3(h.u),'ignite',.8,.9,60);};
for(const k in RK){const e0=RK[k].end;RK[k].end=(P,M)=>{if(e0)e0(P,M);wipe(M);};}
{const f0=wzIc;wzIc=window.wzIc=k=>IC[k]||f0(k);}
/* ================= three call for help ================= */
const dark=P=>_b.copy(orbSun(orbNow())).normalize().dot(P.d)<.12,mine=()=>WF.P.filter(P=>P.d&&P.i<7&&wzMine(P.i));
const call=day=>{let L=mine().filter(dark);RDN='Night raid';if(L.length<3){if(!day)return false;L=mine();if(L.length<3)return false;RDN='Raid';}L.sort(()=>Math.random()-.5);const Z=['part','cash',...['hat','ammo','iron'].filter(k=>PRZ[k].ok()).sort(()=>Math.random()-.5)].slice(0,3).sort(()=>Math.random()-.5),K=['fire','thief','horn'].sort(()=>Math.random()-.5);WF.raid={t:RD_WAIT,L:L.slice(0,3).map((P,j)=>({i:P.i,k:K[j],z:{k:Z[j],p:pick(['sframe','mplate'])}}))};
  PW.card({t:rdN(),n:'Save one of three',gets:WF.raid.L.map(q=>`${WF.P[q.i].n}: ${PRZ[q.z.k].n(q.z)}`),ic:IC.fire,secs:6});snd(null,'bol-horn',.7,.7);snd(null,'bol-horn',.6,.9,1,.7);return true;};
const chose=q=>{const P=WF.P[q.i],K=RK[q.k];WF.raid=null;wzBegin(P,K);WF.m.c=q;};
window.wzRaidMarks=()=>{const r=WF.raid;return r&&!WF.m?r.L.map(q=>({at:P3(WF.P[q.i].d,7),ic:IC[q.k],c:'#ffb04a',edge:1,far:1e9,t:PRZ[q.z.k].n(q.z)+' · '+PW.time(r.t),pr:r.t/RD_WAIT})):null;};
window.wzRaidAt=i=>{const r=WF.raid,q=r&&r.L.find(q=>q.i===i);return q?RK[q.k].n+' · '+PRZ[q.z.k].n(q.z):'';};
window.wzRaidDev=(k,z)=>{const P=WF.P.filter(P=>P.d&&P.i<7).sort((a,b)=>wzDist(a.d,fp.p)-wzDist(b.d,fp.p))[0];chose({i:P.i,k,z:{k:z||'cash'}});return P.n;};window.wzRaidCall=call;
{const f0=wzFrontTick;wzFrontTick=function(dt,me,C){f0(dt,me,C);const f=wzF();if(!me||f.pe)return;const r=WF.raid;if(r){f.na=Math.max(f.na||0,90);r.t-=dt;if(r.t<=0){WF.raid=null;f.nr=rnd(...RD_GAP);toast('The raid is over. Your places stand');return;}if(WF.m||WF.arena||WF.fly)return;const q=r.L.find(q=>wzDist(WF.P[q.i].d,me)<WF.P[q.i].r+11);if(q)chose(q);return;}
  if(f.t<7||f.t>8||PW.rank('sparta')<5||WF.m||WF.att||WF.arena||WF.fly||SP.fight||(f.nr=(f.nr??50)-dt)>0)return;WF.rw=(WF.rw||0)+1;if(call(WF.rw>3))WF.rw=0;else f.nr=20;};}
{const n0=wzPlacesNew;wzPlacesNew=window.wzPlacesNew=P=>{n0(P);WF.raid=null;PW.mark('sparta',wzRaidMarks);};const o0=wzFrontOff;wzFrontOff=window.wzFrontOff=()=>{WF.raid=null;o0();};}
QUESTS.unshift({id:'wzraid',at:'sparta',on:()=>!!(WF.raid&&!WF.m),done:()=>false,get t(){return wzRaidN()+': save one of three';},get s(){return WF.raid?WF.raid.L.map(q=>WF.P[q.i].n).join(' · '):'';}});
PW.def('sparta',{stats:[{t:'Night raids',key:'raids'}],album:[['Fire brigade','rd_fire','fire'],['Hands off','rd_thief','thief'],['Lights out, music off','rd_horn','horn'],['Nothing missing, three times','rd_3','horn']].map(q=>({n:q[0],id:q[1],ic:()=>IC[q[2]],g:'Night raids'})),sets:{'Night raids':{cr:3000,pts:300}}});
}
