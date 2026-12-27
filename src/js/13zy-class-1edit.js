/* ---------- your class for the War Zone and the Maze (13zy-class-1edit) ---------- Before a flight there launchTo (07b) asks CLAS.ask(dest): the screen #clsPan with three weapons and up to six kinds of items out of the weapon room (13zy-class-0room), five classes with names; for the Maze also the difficulty (13h0).
   profile.cl = {s: which class, L: [{n: name, w: [three ids or null], i: [[id, how many], …]}]}. A class only says what he wants: what isn't in the room (any more) stays behind.
   Up there: profile.clOn = {to, w, got: {id: n} out of the weapon room, hid: {id: n} weapons and items of the bag that stay at home, b0: {id: n} what of a thing of `got` was in the bag already, hot, sel: the hotbar as it was, cr: Creative (made of nothing)}.
     clasBegin(to, class) puts all that into the one profile at once; clasEnd() turns it back: of what was `got` goes back into the room what's left of it, anything more than that was found and stays in the bag.
     Both are called from CLAS.tick by where he IS, not by how he got there: landing, fainting home, a page closed in the middle (Play always starts at home) all come out right. So nothing is ever in two places, and nothing lost.
   Without a weapon in the room he takes one of his bag (clasSpare), and the finger gun, as ever; weapons he finds up there fill his empty places (13zy-class-2play). Ammunition: all rounds of the room that fit his guns come along, and those in his bag. */
Object.assign(CLAS,{to:null,sel:'w0',go:null,pend:null,MAX:5,KINDS:6,TO:{sparta:'War Zone',maze:'The Maze'}});
function clasAt(){return!!state&&(state.visit==='sparta'||state.visit==='maze');}
function clasOn(){return!!(profile&&profile.clOn)&&clasAt();}
function clasL(){const q=profile.cl&&Array.isArray(profile.cl.L)&&profile.cl.L.length?profile.cl:profile.cl={s:0,L:[{n:'Class 1',w:[null,null,null],i:[]}]};q.s=Math.max(0,Math.min(q.L.length-1,q.s|0));return q;}
const clasWeapon=k=>{const q=wrmKind(k);return q==='gun'||q==='melee';},clasItem=k=>{const q=wrmKind(k);return q==='heal'||q==='throw';};
/* the most of one kind he takes along */
function clasCap(k){return WPN.W[k]?30:k==='grenade'?8:k==='dvspray'?2:clasItem(k)?5:1;}
/* what of the class he has on him would go back */
function clasBack(k){const c=profile.clOn;return!c||c.cr||!c.got[k]?0:Math.max(0,Math.min(c.got[k],(profile.res[k]||0)-(c.b0[k]||0)));}
/* how many of k there are to choose from */
function clasPool(k){return CREATIVE?clasCap(k):(wrmS()[k]||0)+clasBack(k);}
/* the class as it can be today */
function clasReal(C){const w=[0,1,2].map(i=>{const k=C&&C.w[i];return k&&clasWeapon(k)&&C.w.indexOf(k)===i&&clasPool(k)>0?k:null;}),i=[],had=new Set();for(const[k,n]of(C&&C.i)||[]){const m=clasItem(k)&&!had.has(k)?Math.min(n,clasCap(k),clasPool(k)):0;if(m>0&&i.length<CLAS.KINDS){i.push([k,m]);had.add(k);}}return{w,i};}
/* no weapon in the room at all: one of his bag comes along (what's in his hand, else on the hotbar, else the first), so nobody goes with nothing who has something */
function clasSpare(){if(CREATIVE||clasOn()||wrmAll().some(k=>clasWeapon(k)&&clasPool(k)>0))return null;const h=profile.hot||[],ok=k=>k&&clasWeapon(k)&&(profile.res[k]||0)>0;return[h[profile.hotSel||0],...h,...INV.map(x=>x[0])].find(ok)||null;}
function clasBegin(to,C){if(profile.clOn)clasEnd(true);const q=clasReal(C),sp=clasSpare(),r=profile.res,s=wrmS(),c={to,w:q.w.slice(),i:q.i.map(a=>a[0]),got:{},hid:{},b0:{},hot:(profile.hot||[]).slice(),sel:profile.hotSel||0};if(CREATIVE)c.cr=1;if(sp)c.w[0]=q.w[0]=sp;
  for(const k in r)if(r[k]>0&&k!==sp&&(clasWeapon(k)||clasItem(k))){c.hid[k]=r[k];r[k]=0;}
  const take=(k,n)=>{if(!CREATIVE)n=Math.min(n,s[k]||0);if(!(n>0))return;c.b0[k]=r[k]||0;c.got[k]=n;r[k]=(r[k]||0)+n;if(!CREATIVE&&!((s[k]-=n)>0))delete s[k];};
  for(const k of q.w)if(k){if(k!==sp)take(k,clasCap(k));const g=GUN.L[k],a=g&&GUN.AMMO[g.ammo][0];if(a&&!c.got[a]&&!CREATIVE)take(a,Infinity);}
  for(const[k,n]of q.i)take(k,n);
  profile.clOn=c;profile.hot=[...q.w,null,null,null];profile.hotSel=Math.max(0,q.w.findIndex(Boolean));WRM.v++;hotSig='';saveProfile();try{renderHot();}catch(e){}}
function clasEnd(quiet){const c=profile.clOn;if(!c)return;const r=profile.res,s=wrmS();let n=0;
  for(const k in c.got){const m=Math.max(0,Math.min(c.got[k],(r[k]||0)-(c.b0[k]||0)));if(m>0){r[k]-=m;if(!c.cr){s[k]=(s[k]||0)+m;n+=m;}}}
  for(const k in c.hid)r[k]=(r[k]||0)+c.hid[k];
  profile.hot=Array.isArray(c.hot)&&c.hot.length===6?c.hot:[null,null,null,null,null,null];profile.hotSel=c.sel||0;delete profile.clOn;WRM.v++;hotSig='';saveProfile();try{renderHot();if(!$('inv').hidden)renderBag();}catch(e){}
  if(!quiet&&n&&$('title').hidden)toast('What is left of your class is back in the weapon room',true);}
CLAS.tick=()=>{if(!profile||!state)return;const c=profile.clOn;if(clasAt()){if(!c||c.to!==state.visit){const p=CLAS.pend;clasBegin(state.visit,p&&p.to===state.visit?p.C:clasL().L[clasL().s]);CLAS.pend=null;}}else if(c)clasEnd();};
{const f0=spearUpdate;spearUpdate=function(dt){safe(CLAS.tick);return f0(dt);};setInterval(()=>safe(CLAS.tick),1000);}
/* ================= the screen ================= */
{MOUSE_PANELS.push('clsPan');
const pic=k=>ICON[k]||'•',cur=()=>{const q=clasL();return q.L[q.s];},open=()=>{const e=$('clsPan');return!!e&&!e.hidden;};
const stats=k=>{let L=[];try{L=craftStat({id:k})||[];}catch(e){}/* how it is made says nothing here */return L.filter(s=>!/^makes |of work$|at a time$/.test(s));};
const save=()=>{saveProfile();draw();};
/* what can be chosen for the place that's picked */
const choice=()=>wrmAll().filter(k=>(CLAS.sel[0]==='w'?clasWeapon(k):clasItem(k))&&clasPool(k)>0);
const note=()=>{if(CREATIVE)return'';const sp=clasSpare(),free=sp?`You go with your ${esc(nameOf(sp).toLowerCase())}.`:'You go with your finger gun.';if(!wrmHas())return`<p class="clN">You have no weapon room yet. ${skillHas('w0')?'Build it at home: B, House. It is free.':'It is the first skill of War Zone (K). After that you build it at home for free.'} ${free}</p>`;const any=f=>wrmAll().some(k=>f(k)&&clasPool(k)>0);if(!any(clasWeapon))return`<p class="clN">${any(clasItem)?'No weapons in your weapon room':'Your weapon room is empty'}. Put your weapons in it at home. ${free}</p>`;return'';};
const wslot=(C,i)=>{const k=C.w[i],ok=k&&clasPool(k)>0,on=CLAS.sel==='w'+i;return`<div class="clW${on?' on':''}${k&&!ok?' gone':''}"><button class="p" data-s="w${i}" aria-pressed="${on}" aria-label="Weapon ${i+1}: ${k?esc(nameOf(k)):'empty'}"><kbd>${clasKey('c'+(i+1))}</kbd>${k?`<i>${pic(k)}</i><b>${esc(nameOf(k))}</b>`:'<i class="e"></i><b>Empty</b>'}</button>${k?`<div class="st">${ok?stats(k).map(s=>`<span>${s}</span>`).join(''):'<span>Not in the weapon room</span>'}</div><button class="x" data-c="w${i}" aria-label="Take out">✕</button>`:C.w.some(Boolean)?'<div class="st"></div>':clasFirst(i)||'<div class="st"></div>'}</div>`;};
const islot=(C,i)=>{const q=C.i[i],on=CLAS.sel==='i'+i;if(!q)return`<div class="clI${on?' on':''}"><button class="p" data-s="i${i}" aria-label="Item ${i+1}: empty"><i class="e"></i></button></div>`;const[k,n]=q,mx=Math.min(clasCap(k),clasPool(k));return`<div class="clI${on?' on':''}${mx?'':' gone'}"><button class="p" data-s="i${i}" title="${esc(nameOf(k))}" aria-label="Item ${i+1}: ${esc(nameOf(k))}"><i>${pic(k)}</i><b>${esc(nameOf(k))}</b></button><div class="n"><button data-m="${i}" aria-label="One less">−</button><em>${Math.min(n,mx)}</em><button data-p="${i}" ${n<mx?'':'disabled'} aria-label="One more">+</button></div></div>`;};
/* the Maze: how hard (13h0) */const dif=()=>CLAS.to!=='maze'?'':`<div class="clD" role="group" aria-label="Difficulty">${MZLV.map((q,i)=>`<button class="d${(profile.mzDif|0)===i?' on':''}" data-d="${i}" aria-pressed="${(profile.mzDif|0)===i}"><b>${q.n}</b><span>Enemies ×${q.en}</span><span>Health ×${q.hp}</span><span>Damage ×${q.dmg}</span><span>Boss damage ×${q.big}</span></button>`).join('')}</div>`;
const draw=()=>{const el=$('clsPan');if(!open())return;const Q=clasL(),C=cur(),L=choice(),kinds=[...new Set(L.map(wrmKind))],sc=el.querySelector('.clP')?.scrollTop||0,used=k=>C.w.includes(k)||C.i.some(q=>q[0]===k),f=document.activeElement&&el.contains(document.activeElement)?Object.entries(document.activeElement.dataset)[0]:null;
 el.innerHTML=`<div class="wrBox clBox" role="dialog" aria-label="Edit your class"><header><h2>Edit your class</h2>${CLAS.to?`<span class="to">${esc(CLAS.TO[CLAS.to])}</span>`:''}<button class="wrX" data-a="x" aria-label="Back">✕</button></header>
  <nav>${Q.L.map((c,i)=>`<button class="t${i===Q.s?' on':''}" data-t="${i}" aria-pressed="${i===Q.s}">${esc(c.n)}</button>`).join('')}${Q.L.length<CLAS.MAX?'<button class="t new" data-a="new">+ New class</button>':''}<span></span><label>Name <input id="clName" maxlength="18" value="${esc(C.n)}" autocomplete="off"></label>${Q.L.length>1?'<button class="t" data-a="del">Delete</button>':''}</nav>
  ${note()}<div class="clR">${[0,1,2].map(i=>wslot(C,i)).join('')}</div><div class="clQ">${Array.from({length:CLAS.KINDS},(_,i)=>islot(C,i)).join('')}</div>
  ${dif()}<div class="clP">${L.length?kinds.map(q=>`<h4>${(WRM.KIND.find(x=>x[0]===q)||['',''])[1]}</h4><div class="wrG">${L.filter(k=>wrmKind(k)===q).map(k=>`<button class="wrS${used(k)?' used':''}" data-k="${k}" title="${esc(nameOf(k)+' · '+stats(k).map(s=>String(s).replace(/<[^>]+>/g,'')).join(' · '))}"><span>${pic(k)}${clasPool(k)>1?`<b>${stackTxt(clasPool(k))}</b>`:''}</span><small>${esc(nameOf(k))}</small></button>`).join('')}</div>`).join(''):`<p>${CLAS.sel[0]==='w'?'No weapons':'No grenades, potions or healing items'} in the weapon room</p>`}</div>
  <footer>${CLAS.to?'<button class="wrB back" data-a="x">Back</button><button class="wrB go" data-a="go">Go</button>':'<button class="wrB go" data-a="x">Done</button>'}</footer></div>`;
 el.querySelector('.clP').scrollTop=sc;if(f){const q=el.querySelector(`[data-${f[0]}="${f[1]}"]`);if(q)q.focus();}};
const put=k=>{const C=cur(),i=+CLAS.sel[1];if(CLAS.sel[0]==='w'){const j=C.w.indexOf(k);if(j===i){C.w[i]=null;return save();}if(j>=0)C.w[j]=C.w[i]||null;C.w[i]=k;const n=C.w.indexOf(null);if(n>=0)CLAS.sel='w'+n;}
 else{const j=C.i.findIndex(q=>q[0]===k);if(j>=0)C.i.splice(j,1);else{const q=[k,Math.min(clasCap(k),clasPool(k))];if(C.i[i])C.i[i]=q;else C.i.push(q);}CLAS.sel='i'+Math.min(CLAS.KINDS-1,C.i.length);}try{sample('ck-clink',{g:.2,rate:.9+Math.random()*.2});}catch(e){}save();};
const named=()=>{const e=$('clName');if(!e||!open())return;const n=e.value.trim().slice(0,18);if(n&&n!==cur().n){cur().n=n;saveProfile();}};
const click=e=>{const el=$('clsPan'),b=e.target.closest('button');if(!b||b.disabled)return;named();const d=b.dataset,Q=clasL(),C=cur();
 if(d.s){CLAS.sel=d.s[0]==='i'?'i'+Math.min(+d.s[1],C.i.length):d.s;sfx('pick');return draw();}if(d.c){C.w[+d.c[1]]=null;CLAS.sel=d.c;return save();}if(d.k)return put(d.k);
 if(d.d){profile.mzDif=+d.d;sfx('pick');return save();}if(d.t){Q.s=+d.t;CLAS.sel='w0';sfx('pick');return save();}
 if(d.m){const i=+d.m,q=C.i[i],m=Math.min(q[1],clasCap(q[0]),clasPool(q[0]))-1;if(m>0)q[1]=m;else C.i.splice(i,1);return save();}if(d.p){const q=C.i[+d.p];q[1]=Math.min(q[1]+1,clasCap(q[0]),clasPool(q[0]));return save();}
 if(d.a==='new'){let n=1;while(Q.L.some(c=>c.n==='Class '+n))n++;Q.L.push({n:'Class '+n,w:[null,null,null],i:[]});Q.s=Q.L.length-1;CLAS.sel='w0';return save();}
 if(d.a==='del'){Q.L.splice(Q.s,1);Q.s=Math.max(0,Q.s-1);CLAS.sel='w0';return save();}if(d.a==='x')return shut();if(d.a==='go')return fly();};
const show=to=>{let el=$('clsPan');if(!el){el=document.createElement('div');el.id='clsPan';document.body.appendChild(el);el.addEventListener('click',click);el.addEventListener('change',e=>{if(e.target.id==='clName'){named();draw();}});el.addEventListener('contextmenu',e=>{e.preventDefault();const b=e.target.closest('.clW .p,.clI .p');if(!b)return;const i=+b.dataset.s[1];if(b.dataset.s[0]==='w')cur().w[i]=null;else cur().i.splice(i,1);save();});}
 CLAS.to=to;CLAS.sel='w0';el.hidden=false;keys.clear();try{document.exitPointerLock();}catch(e){}draw();el.querySelector(to?'[data-a=go]':'.wrX').focus();};
const shut=()=>{const el=$('clsPan');if(!open())return;named();el.hidden=true;CLAS.to=null;keys.clear();canvas.focus();try{if(fp)lockPointer();}catch(e){}};
const fly=()=>{const to=CLAS.to;shut();if(!to)return;CLAS.pend={to,C:JSON.parse(JSON.stringify(cur()))};CLAS.go=to;try{launchTo(to);}finally{CLAS.go=null;}};
CLAS.edit=show;
/* from launchTo: true = the screen is up, he flies when he presses Go */
CLAS.ask=to=>{if(!CLAS.TO[to]||CLAS.go===to)return false;show(to);return true;};
addEventListener('keydown',e=>{if(!open())return;const t=e.target&&e.target.id==='clName';if(e.code==='Escape'||!t&&['KeyE','KeyI'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();shut();return;}if(t){if(e.code==='Enter'){named();draw();}e.stopImmediatePropagation();return;}if(!['Tab','Enter','Space'].includes(e.code)&&!/^Arrow/.test(e.code))e.stopImmediatePropagation();},true);
}
