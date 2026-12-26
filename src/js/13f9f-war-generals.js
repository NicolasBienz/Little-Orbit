/* ---------- the other side's generals, and headquarters' weekly order (13f9f) ---------- what there is to come back for when the war is won once
   From the second campaign on somebody else commands the Spartans each time, and all of them have learnt his trick (GENS, in turn; from the eighth campaign two tricks at once). He comes out himself when Fort Yawn's tower is burst
   (health bar, his own trick every few seconds: WZB's, 13f9b). Beaten ones are in the collection ('Generals').
   A trick is numbers in WZT (13f2 asks: q quick, n next blow, w shorter warning, hop leaping) or things here: dogs, umb umbrella on the helmet (stops plume, head and splashes until it's burst), soap a bubble that swallows the first hit, big a size larger.
   Weekly order: three tasks by the week's number (Monday to Sunday, the same for everybody), counted from the counters of PW; kept in PW.S('sparta').wk {w, b counters when it began, d done}. Tests: wzGenDev('umb') = this trick now, wzWeekDev(n) = another week. */
{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),S=Math.sin,TAU=Math.PI*2,rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=L=>L[Math.floor(Math.random()*L.length)],_a=V(),_b=V(),_c=V(),_z=V(),snd=(...a)=>wzFoeSnd(...a);
const sv=d=>`<svg viewBox="0 0 32 32" aria-hidden="true"><g stroke="#14112b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" fill="none">${d}</g></svg>`;
const GENS=[
 {id:'caff',n:'General Espresso',t:'Strong coffee',tx:'They hardly blink any more',bty:'soup',line:'One more cup!',ic:sv('<path d="M6 12h16v8a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7z" fill="#fff7e4"/><path d="M22 14h3a3 3 0 0 1 0 7h-3.500"/><path d="M6.500 15h15" stroke="#7a4524" stroke-width="3.500"/><path d="M11 8c-2-2 2-3 0-5M17 8c-2-2 2-3 0-5"/>'),say:['I can hear colours!','Faster! FASTER!','I haven\'t blinked since Tuesday!']},
 {id:'dogs',n:'General Woofington',t:'Dogs in every squad',tx:'And they haven\'t been fed',bty:'dogs',line:'Fetch!',ic:sv('<path d="M8 8c-5 0-6 9-3 10 2 .5 3-2 3-4" fill="#8a5a30"/><path d="M24 8c5 0 6 9 3 10-2 .5-3-2-3-4" fill="#8a5a30"/><path d="M8 9c3-4 13-4 16 0 2 6 0 17-8 17S6 15 8 9z" fill="#d89a5a"/><path d="M12.500 14v1M19.500 14v1" stroke-width="3.400"/><path d="M14 20h4l-2 2z" fill="#14112b"/>'),say:['Who\'s a good soldier?','Sit! No, not you, Dimitri.','He only wants to play!']},
 {id:'hop',n:'General Boing',t:'Springs under their sandals',tx:'Look up',bty:'jump',line:'Boing!',ic:sv('<path d="M8 6h16M8 26h16" stroke-width="4"/><path d="M10 9l12 3.500-12 3.500 12 3.500-12 3.500" stroke="#4aa8e8" stroke-width="3.600"/>'),say:['Wheee!','I think I\'m going to be sick!','Who invented these?!']},
 {id:'umb',n:'General Drizzle',t:'Umbrellas',tx:'Burst them first, or aim low',bty:'rocks',line:'Not on my hat!',ic:sv('<path d="M16 6v19a3 3 0 0 0 6 0"/><path d="M4 17C5 9 10 6 16 6s11 3 12 11c-2-2-4-2-6 0-2-2-4-2-6 0-2-2-4-2-6 0-2-2-4-2-6 0z" fill="#e8583c"/><path d="M16 6V3"/>'),say:['Dry as a bone!','Splendid weather, isn\'t it?','My umbrella!']},
 {id:'soap',n:'General Lather',t:'Everybody in a bubble',tx:'The first hit only pops it',bty:'ghost',line:'Rinse and repeat!',ic:sv('<circle cx="14" cy="17" r="10" fill="#bfeaff"/><path d="M8.500 14c1-3 3-4 5-4.500" stroke="#fff" stroke-width="3"/><circle cx="25" cy="8" r="4" fill="#ffc8e8"/>'),say:['Squeaky clean!','Don\'t you dare pop it!','It smells of lemons in here!']},
 {id:'big',n:'General Seconds',t:'A size larger',tx:'He gave them all a second helping',bty:'rocks',line:'Dessert!',ic:sv('<path d="M5 20h22c0 5-5 8-11 8S5 25 5 20z" fill="#4aa8e8"/><path d="M8 20c0-8 16-8 16 0z" fill="#e0a850"/><path d="M12 9c-2-2 2-3 0-5M18 9c-2-2 2-3 0-5"/>'),say:['Is there any more?','I had two breakfasts!','Make way! Wide load!']}];
const F=()=>wzF(),now=()=>{const k=F().k||0;if(devG)return[devG];if(!k)return[];const a=(k-1)%6,L=[GENS[a]];if(k>6)L.push(GENS[(a+1+Math.floor((k-1)/6))%6===a?(a+1)%6:(a+1+Math.floor((k-1)/6))%6]);return L;};let devG=null;
const on=id=>WZT[id];
const set=()=>{Object.assign(WZT,{q:1,n:1,w:0,hop:0,dogs:0,umb:0,soap:0,big:0,caff:0});for(const g of now()){if(g.id==='caff')Object.assign(WZT,{caff:1,q:WZT.q*1.15,n:.85,w:.06});else if(g.id==='big'){WZT.big=1;WZT.q*=.9;}else WZT[g.id]=1;}
  WZSAY.gen=now().flatMap(g=>g.say);};
window.wzGenerals=now;window.wzGenDev=id=>{devG=GENS.find(g=>g.id===id)||null;set();return devG&&devG.n;};
window.wzGenNew=big=>{set();const L=now(),g=L[0];if(!g)return;PW.card({t:'Campaign '+(F().k+1),n:g.n,sub:'He has wound the Rooster up again',gets:L.map(g=>g.t),ic:g.ic,big:1,secs:6});};
/* ---- what they carry ---- */
wzKind('umbr',K=>{const lo=K.lo,n=8,C=[cQ(0xe8583c),cQ(0xfff2dc)];/* eight ribs, scalloped, red and cream */const st=lo?2:5,L=(a,q)=>[S(a)*.46*S(q*1.35)/S(1.35),.02+.31*(Math.cos(q*1.35)-Math.cos(1.35))-(q>.99?.0:0),Math.cos(a)*.46*S(q*1.35)/S(1.35)];for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU;for(let j=0;j<st;j++){const p=j/st,q=(j+1)/st;K.face(j?[L(a0,p),L(a0,q),L(a1,q),L(a1,p)]:[L(a0,0),L(a0,q),L(a1,q)],C[i%2]);K.face((j?[L(a0,p),L(a0,q),L(a1,q),L(a1,p)]:[L(a0,0),L(a0,q),L(a1,q)]).reverse().map(v=>[v[0]*(q>.99?1:.96),v[1]-(j===st-1?.004:.022),v[2]*(q>.99?1:.96)]),C[i%2]);}K.ball(...L(a0,1),.016,.016,.016,cB(0xe0a83a),{seg:6});}
  K.tube([[0,-.16,0],[0,.25,0]],.013,6,cB(0xe0a83a));K.ball(0,.27,0,.028,.034,.028,cB(0xe0a83a),{seg:8});},40);
wzKind('sprg',K=>{const P=[];const n=K.lo?20:44;for(let i=0;i<=n;i++){const a=i/n*TAU*3;P.push([S(a)*.075,i/n,Math.cos(a)*.075]);}K.tube(P,.014,K.lo?4:6,cB(0xd8dce4));K.lathe([[.001,0],[.10,0],[.10,.03],[.001,.03]],12,cB(0x9aa4b4),{cap:0});},80);
wzKind('mug',K=>{K.lathe([[.001,0],[.05,0],[.058,.02],[.058,.12],[.050,.12],[.050,.10],[.001,.10]],K.lo?9:18,cS(0xfff2dc),{cap:0});K.lathe([[.001,.101],[.049,.101]],12,cS(0x5a3018),{cap:0});K.tube([[.055,.10,0],[.10,.09,0],[.10,.04,0],[.055,.03,0]],.010,5,cS(0xfff2dc));},20);
const bone=(E,b,x,y,z,o)=>E.P.at(b,x,y,z,o).applyQuaternion(E.m.quaternion).add(E.m.position);
const foe=E=>E.wz===1&&!E.ally&&!E.boss&&E.P&&WZN[E.role]&&E.role!=='rec';
{const h0=window.wzPose;window.wzPose=function(E,P,dt,sp,T,sT,wT,m,o,G){if(!foe(E)||E.fan)return h0(E,P,dt,sp,T,sT,wT,m,o,G);
  if(WZT.big&&!E.big&&!E.dead){E.big=1;P.k*=1.2;G.scale.setScalar(P.k);E.api.r*=1.15;}
  const r=h0(E,P,dt,sp,T,sT,wT,m,o,G),t=WZ.t+E.p.x*9;
  if(WZT.caff&&!E.wet){/* wide awake: he trembles */T.lid=Math.min(T.lid??0,-.08);T.bx+=S(t*61)*.007;T.hz+=S(t*47)*.03;T.ex+=S(t*13)*.3;if(E.st==='idle'&&P.lo<2&&E.i%3===0)wzPutAt('mug',bone(E,'head',.02,-.02,.30,_a).clone(),E.h,E.p,1.2);}
  if(WZT.hop&&!E.gw&&(E.alt||0)<.05&&!['slip','slide','rec2'].includes(E.st)){const run=Math.min(1,(sp||0)/3),b=E.st==='wind'||E.st==='bash'?.10+.02*S(t*40):.20+(.07+.16*run)*Math.abs(S(t*(4+3*run)));G.position.y+=b;if(P.lo<2)for(const s of[1,-1]){const f=_b.crossVectors(E.p,E.h).normalize();_a.copy(E.p).multiplyScalar(R).addScaledVector(f,s*.13*P.k);const y=b/P.k;_z.copy(E.h);SPR(_a,_z,E.p,b);}}
  if(E.umb>0&&P.lo<2){const q=E.uh||0;E.uh=Math.max(0,q-dt*4);wzPutAt('umbr',bone(E,'head',0,.30,0,_a).clone().addScaledVector(E.p,-.05*S(q*12)*q),_c.copy(E.h).applyAxisAngle(E.p,t*.3),E.p,1.05*P.k);}
  if(E.sb>0){(WZ.bub||(WZ.bub=[])).push(_a.copy(E.p).multiplyScalar(R+.92*P.k+(E.alt||0)).clone());}
  return r;};}
const _m=new THREE.Matrix4(),_x=V(),_s=V();const SPR=(p,z,u,h)=>{_x.crossVectors(u,z).normalize();_c.crossVectors(_x,u);_m.makeBasis(_x,u,_c);_m.scale(_s.set(1,Math.max(.05,h),1));_m.setPosition(p);wzPut('sprg',_m);};
/* what he gets when a fight begins */
const arm=E=>{if(!WZN[E.role]||E.role==='rec'||E.armd)return;E.armd=1;const h=wzHpK(E.lv||1);if(WZT.umb)E.umb=2.4*h;if(WZT.soap)E.sb=1;if(WZT.big){E.hp*=1.45;E.maxHp*=1.45;}if(WZT.caff)E.gd0*=.8;};
{const h0=window.wzSquad;window.wzSquad=function(o){const Q=h0(o);if(o.reg!==-1||devG)for(const E of Q.m)arm(E);return Q;};}
{const h0=window.wzAlert;window.wzAlert=function(Q,E,q){const w=Q.mode;h0(Q,E,q);woof(Q,w);};}
/* the squads' own alert (13f2) doesn't come by here: dogs join when a squad has begun to fight */
const woof=(Q,w)=>{if(!WZT.dogs||Q.wf||Q.mode!=='fight'||Q.m.length<3||Q.reg===-7&&!devG)return;Q.wf=1;let n=0;for(const E of SP.list)if(E.role==='dog'&&!E.dead)n++;if(n>7)return;const E=Q.m.find(e=>!e.dead);if(!E)return;const L=[];for(const s of Q.m.length>4&&now().length<2?[1,-1]:[1]){const u=wzAt(E.p,E.h,s*2.4,-1.5);if(waterDist(u)<1)continue;const D=wzDog(u,E.h.clone(),Q.lv);D.reg=Q.reg;D.mode='chase';D.gen=1;L.push(D);}for(const D of L)D.pack=L;};
{const h0=window.wzHit;window.wzHit=function(E,o){if(E.dead||!E.armd)return h0(E,o);
  if(E.sb>0){/* the bubble bursts, he stays dry */E.sb=0;const w=E.api.pos();wzBurst(w,_a.copy(E.p),{big:1.1});wzWord(w,'POP!','');snd(w,'pop-large-bubble',.8,1.2,40);if(E.sq&&E.sq.mode!=='fight')wzAlert(E.sq,E);if(!(o.wpn&&(o.wpn.brk||1)>1.5)&&o.k!=='hydrant')return{block:1};}
  if(E.umb>0){const hi=o.spot==='plume'||o.spot==='head';if(hi||o.burst||o.k==='boom'){E.umb-=(o.dmg||1)*(o.k==='gun'?.6:1);E.uh=1;snd(o.p||E.api.pos(),'pop-large-in',.35,1.5,30);if(E.umb<=0){wzDrop2(E,'umbr');wzWord(o.p||E.api.pos(),'FLOP!','crit');snd(E.api.pos(),'transform-stretch',.5,1.4,34);if(Math.random()<.5)wzSay(E,'My umbrella!');}if(hi&&!o.burst){if(E.sq&&E.sq.mode!=='fight')wzAlert(E.sq,E);return{block:1};}o={...o,dmg:(o.dmg||1)*.4};}}
  if(E.big&&o.kb)o={...o,kb:o.kb*.5};return h0(E,o);};}
WZ.on('down',E=>{if(E.umb>0&&E.P&&E.P.lo<2){E.umb=0;wzDrop2(E,'umbr');}if(E.big&&E.hp<=0)wzPay(Math.round(4*wzRk()),null,1);});
/* ---- he comes himself ---- */
let G=null;const gone=()=>{if(!G)return;if(G.Q)wzDisband(G.Q);G=null;};
const come=(P,M)=>{const g=now()[0];const u=wzIn(P,0,-2),Q=wzSquad({at:waterDist(u)>1?u:P.d.clone(),roles:['cap','vet','vet'],lv:P.lv,mode:'patrol',r:9,reg:P.i,h:P.h}),E=Q.m[0];E.hp=E.maxHp=E.maxHp*5.2;E.bty='G'+g.id;E.trk=3;E.gen=1;E.m.scale.multiplyScalar(1.28);E.api.r*=1.28;G={g,E,Q};PW.card({t:'He comes himself',n:g.n,ic:g.ic,secs:3});snd(null,'bol-horn',.7,.8);setTimeout(()=>{if(G&&G.E===E&&!E.dead)wzAlert(Q,E);},900);};
{const M=WZR.find(q=>q.id==='fort').M,t0=M.tick,h0=M.hud,m0=M.marks,e0=M.end;
 M.tick=(P,W,dt,C)=>{if(!W.gen){const r=t0(P,W,dt,C);if(!r||!now().length)return r;W.gen=1;gone();come(P,W);return 0;}
   if(!G)return 1;const E=G.E;if(E.dead||E.gone)return 1;if(!C.me||!C.out||G.Q.mode!=='fight')return 0;E.trk-=dt;if(E.trk<=0&&E.st!=='bub'&&!(E.alt>.3)&&!E.wind){const b=WZB.find(b=>b.id===G.g.bty);E.trk=b.every*(E.hp<E.maxHp*.4?.7:1);WZ.say=0;wzSay(E,G.g.line);wzGo(E,'cheer',.9);if(G.g.id==='umb')E.umb=2.4*wzHpK(E.lv);if(G.g.id==='soap')E.sb=1;const go=()=>{if(!E.dead&&!E.gone&&SP.live&&WZ.C.me)b.trick(E,WZ.C);};if(b.id==='jump'||b.id==='ghost'||b.id==='soup')go();else setTimeout(go,900);}return 0;};
 M.hud=(P,W)=>W.gen&&G?{t:G.g.n,s:G.g.t,pr:Math.max(0,G.E.hp/G.E.maxHp)}:h0(P,W);
 M.marks=(P,W)=>W.gen&&G?[{p:G.E.p,y:3.4,ic:'champ'}]:m0(P,W);
 M.end=(P,W,won)=>{if(e0)e0(P,W,won);if(won&&G){PW.found('sparta','g_'+G.g.id);PW.count('sparta','gens');const t=wzTrophy('g_'+G.g.id);if(t)toast(t,true);wzDropAt('coin',G.E.p,18);G=null;}else gone();};}
{const n0=wzPlacesNew;wzPlacesNew=window.wzPlacesNew=P=>{G=null;set();n0(P);/* beaten before there were trophies */for(const g of GENS)if(PW.has('sparta','g_'+g.id))wzTrophy('g_'+g.id);for(const Q of WZ.Q)for(const E of Q.m)arm(E);};}
{const o0=wzFrontOff;wzFrontOff=window.wzFrontOff=()=>{G=null;o0();};}
/* ---- the week ---- */
const WK=[{k:'ko',t:n=>`Soak ${n} soldiers`,n:[120,220],ic:'foe'},{k:'cap',t:n=>`Beat ${n} captains`,n:[12,22],ic:'champ'},{k:'plume',t:n=>`${n} hits on the plume`,n:[30,50],ic:'foe'},{k:'won',t:n=>`Win ${n} places`,n:[4,8],ic:'flag'},{k:'arw',t:n=>`${n} waves in the arena`,n:[12,24],ic:'champ'},{k:'bounty',t:n=>`${n} bounties`,n:[2,4],ic:'target'},{k:'big',t:n=>`Break ${n} catapults or chariots`,n:[5,9],ic:'cat'},{k:'clean',t:n=>`${n} times ten soldiers without being hit`,n:[2,4],ic:'medal'}];
let wk0=0;const week=()=>Math.floor((Date.now()/864e5+3)/7)+wk0;
const order=w=>{let s=(w*2654435761)>>>0;const r=()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296;},L=WK.slice(),o=[];for(let i=0;i<3;i++){const q=L.splice(Math.floor(r()*L.length),1)[0];o.push({...q,m:Math.round(q.n[0]+r()*(q.n[1]-q.n[0]))});}return o;};
const mine=()=>{const P=PW.S('sparta'),w=week();if(!P.wk||P.wk.w!==w){P.wk={w,b:Object.fromEntries(WK.map(q=>[q.k,PW.n('sparta',q.k)])),d:0};PW.save();}return P.wk;};
const have=(W,q)=>Math.min(q.m,Math.max(0,PW.n('sparta',q.k)-(W.b[q.k]||0)));
const pay=()=>{const p=PW.fair('sparta',30);return{cr:Math.round(p.cr*1.5/100)*100,pts:Math.round(p.pts*1.2)};};
window.wzWeekDev=n=>{wk0=n;return order(week()).map(q=>q.t(q.m));};
let wt=0;{const f0=wzFrontTick;wzFrontTick=function(dt,me,C){f0(dt,me,C);if(WZT.dogs)for(const Q of WZ.Q)if(Q.mode==='fight'&&!Q.wf)woof(Q);if(!me||(wt-=dt)>0)return;wt=2;if(PW.rank('sparta')<3)return;const W=mine();if(W.d)return;if(order(W.w).every(q=>have(W,q)>=q.m)){W.d=1;const p=pay();PW.count('sparta','weeks');PW.found('sparta','week1');if(PW.n('sparta','weeks')>=5)PW.found('sparta','week5');PW.give(p,'sparta');PW.card({t:'Order of the week',n:'Done!',gets:CREATIVE?[]:['₵'+fmt(p.cr),'+'+p.pts],ic:wzIc('medal')||'medal',big:1});}};}
const left=()=>{const d=7-((Date.now()/864e5+3)%7);return d>=1?Math.ceil(d)+(Math.ceil(d)===1?' day':' days'):Math.ceil(d*24)+' h';};
window.wzGenHtml=()=>{const L=now(),W=PW.rank('sparta')>=3?mine():null;let h='';if(L.length&&!F().pe)h+=`<section><h3>Against you</h3><ul class="wzFr">${L.map((g,i)=>`<li class="now"><i class="pwI">${g.ic}</i><div><b>${esc(i?'And his cousin, '+g.n:g.n)}</b><p>${PW.chip('',g.t,'nxt')}${PW.has('sparta','g_'+g.id)?PW.chip(PW.IC.ok,'Beaten before'):''}</p></div></li>`).join('')}</ul></section>`;
 if(W)h+=`<section><h3>Order of the week <small>${left()} left</small><span>${W.d?PW.chip(PW.IC.ok,'Done'):PW.payChips(pay())}</span></h3><ul class="wzFr">${order(W.w).map(q=>{const a=W.d?q.m:have(W,q);return`<li class="${a>=q.m?'got':''}"><i class="pwI">${wzIc(q.ic)}</i><div><b>${esc(q.t(q.m))}</b>${PW.bar(a,q.m)}</div>${a>=q.m?`<i class="pwI">${PW.IC.ok}</i>`:''}</li>`;}).join('')}</ul></section>`;return h;};
PW.def('sparta',{stats:[{t:'Generals beaten',key:'gens'},{t:'Orders of the week',key:'weeks'}],album:[...GENS.map(g=>({n:g.n,id:'g_'+g.id,ic:()=>g.ic,g:'Generals'})),{n:'Order of the week',id:'week1',ic:()=>wzIc('medal')||'medal',g:'Games'},{n:'Five weeks',id:'week5',ic:()=>wzIc('medal')||'medal',g:'Games'}],sets:{Generals:{cr:60000,pts:2500}}});
}
