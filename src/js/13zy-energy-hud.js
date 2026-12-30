/* ---------- the planet's energy an hour, under the health bar ----------
   One unit of electricity (powerList, 12v5) = EN_H = 18,000 energy an hour (TELE_K, 12zs, is the same in a second). Every text of the game speaks in energy an hour:
   enH(units) → '72K' · enS(energy) → '1.3M' · enCard(id) = what the build menu's card says ('makes 72K energy an hour') · enUsed(P) = '18K of 72K used on this planet'.
   energyHour() → {made, used, short, any, bat}: made = all that gives electricity right now, batteries not counted; used = all that needs it right now and the teleports of the last hour (TELE_E each, their times in
     profile.teleH[world], optional); short = more used than made; any = something electric stands here; bat = how full the batteries are 0..1, null = none.
   ENB.tick (from hpHud, 12q7): #enB, four times a second at most and only when a number is another one; body.enon moves the buffs down (z-energy.css, which also hides the line wherever the health bar is hidden).
   Only on your own planets (Provisional Home, New Home), once something electric stands there. A new number is counted up to in four steps. */
var EN_H=18000,ENB={t:0,k:9,st:null,fp:0,v:-1,on:false,sig:'',a:null,b:null,n:4};
function enS(n){n=Math.max(0,Math.round(n));if(n<1000)return String(n);const f=v=>String(v<9.95?Math.round(v*10)/10:Math.round(v));return n<999500?f(n/1e3)+'K':n<999.5e6?f(n/1e6)+'M':f(n/1e9)+'B';}
function enH(u){return enS(u*EN_H);}
function enUsed(P){return`${enH(P.need)} of ${enH(P.have)} used on this planet`;}
/* what a kind of thing makes (or needs, below nothing) in units; 0 = has nothing to do with electricity */
function enUnits(id){const m=MCM[id];return id==='fsolar'?ELC.S:id==='freactor'?ELC.F:id==='fbatt'?ELC.B:PWR_GIVE[id]||(m&&m.g?m.k==='coil'&&!mcfOn()?30:m.g:0)||-(PWR_USE[id]||0);}
function enCard(id){if(id==='gtele')return fmt(TELE_E)+' energy a trip';const u=enUnits(id);return!u?'':u<0?`uses ${enH(-u)} energy an hour`:`${id==='fbatt'?'gives up to':id==='fsolar'?'makes up to':'makes'} ${enH(u)} energy an hour`;}
function enOwn(){const w=here();return(w==='home'||w==='nhome')&&!state.friend;}
function energyHour(){const L=itemsOf('energy',r=>r.type==='gtele'||MCM[r.type]?.k==='fly'||enUnits(r.type)!==0).filter(r=>!r.bp&&!(r.lot&&state.lots[r.lot]?.npc)),E={made:0,used:0,short:false,any:L.length>0,bat:null};
  if(!E.any)return E;const P=powerList(),B=L.filter(r=>r.type==='fbatt');E.made=Math.round(Math.max(0,P.have-(P.bat||0))*EN_H);E.used=Math.round(P.need*EN_H)+enTrips().length*TELE_E;E.short=E.used>E.made;
  if(B.length)E.bat=B.reduce((n,r)=>n+(r.e||0),0)/(B.length*ELC.CAP);return E;}
/* the teleports of the last hour on this planet */
function enTrips(){const L=profile.teleH&&profile.teleH[here()],now=Date.now();return Array.isArray(L)?L.filter(t=>t<=now&&now-t<36e5):[];}
{const f0=teleSpend;teleSpend=function(){const r=f0();if(r&&!CREATIVE){const L=[...enTrips(),Date.now()];(profile.teleH||(profile.teleH={}))[here()]=L;saveProfile();ENB.k=9;}return r;};}
/* ---- the build menus' cards ---- */
{const f0=entryOf;entryOf=function(e){const r=f0(e),s=e.kind==='item'?enCard(e.x.id):'';if(s)r.sub=r.sub?s+' · '+r.sub:s;return r;};}
/* ---- on screen ---- */
{const arrow=(c,d)=>`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${d}" fill="${c}" stroke="#14112b" stroke-width="2" stroke-linejoin="round"/></svg>`;
const UP=arrow('#6fe06a','M8 1.500 14.300 8.300H10.700V14.500H5.300V8.300H1.700Z'),DOWN=arrow('#ff9f3a','M8 14.500 1.700 7.700H5.300V1.500H10.700V7.700H14.300Z');
const build=()=>{const el=document.createElement('div');el.id='enB';el.setAttribute('role','group');el.setAttribute('aria-label','Energy of this planet');
  el.innerHTML=`${BOLT_SVG}<div class="b"><span class="m" role="img">${UP}<b></b></span><span class="u" role="img">${DOWN}<b></b></span><span class="c" role="img" hidden><i><u></u></i></span></div>`;hpBuild().after(el);return el;};
const say=(e,q,n,t)=>{const x=e.querySelector(q),s=enS(n),l=`${t}: ${fmt(n)}`,b=x.lastChild;if(b.textContent!==s)b.textContent=s;if(x.title!==l){x.title=l;x.setAttribute('aria-label',l);}return x;};
const EASE=[.4,.7,.9,1];
ENB.off=()=>{if(!ENB.on)return;ENB.on=false;document.body.classList.remove('enon');};
ENB.tick=dt=>{const S=ENB,walk=!!fp;if(!walk){S.fp=0;return;}const fresh=S.st!==state;S.t+=dt;S.k+=dt;if(S.fp&&!fresh&&S.t<.25)return;S.fp=1;S.t=0;
  if(!enOwn()){S.st=state;S.b=S.E=null;S.off();return;}
  if(fresh||S.k>=.5||S.v!==ITMV){S.k=0;S.v=ITMV;const E=energyHour();
    if(!E.any){S.st=state;S.b=[0,0];S.a=S.E=null;S.off();return;}
    if(fresh||!S.b){S.st=state;S.a=null;S.n=4;}else if(E.made!==S.b[0]||E.used!==S.b[1]){S.a=S.now||S.b;S.n=0;S.pop=[E.made>S.b[0],E.used>S.b[1]];}
    S.b=[E.made,E.used];S.E=E;}
  if(!S.E)return;/* nothing electric here, looked at again in half a second */
  const E=S.E,k=S.n<4&&S.a?EASE[S.n++]:1,now=[0,1].map(i=>k<1?Math.round(S.a[i]+(S.b[i]-S.a[i])*k):S.b[i]);S.now=now;
  const bat=E.bat==null?-1:Math.round(E.bat*20)*5,sig=now.join()+'|'+E.short+bat;if(S.on&&sig===S.sig)return;S.sig=sig;
  const el=$('enB')||build(),m=say(el,'.m',now[0],'Energy made per hour'),u=say(el,'.u',now[1],'Energy used per hour'),c=el.querySelector('.c');
  el.classList.toggle('bad',E.short);c.hidden=bat<0;if(bat>=0){const l=`Batteries: ${bat} % full`;if(c.title!==l){c.title=l;c.setAttribute('aria-label',l);c.classList.toggle('low',bat<=20);c.querySelector('u').style.transform=`scaleX(${bat/100})`;}}
  if(S.pop&&S.n===1)[m,u].forEach((x,i)=>{if(!S.pop[i])return;const b=x.lastChild;b.classList.remove('up');requestAnimationFrame(()=>b.classList.add('up'));});if(S.n>=4)S.pop=null;
  if(!S.on){S.on=true;document.body.classList.add('enon');}};
const h0=hpHud;hpHud=function(dt){h0(dt);safe(ENB.tick,dt);};}
