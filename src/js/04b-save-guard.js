/* ---------- looking after saves ----------
   A save lives in the browser and, on claude.ai, also in the player's account (04: data/users/<uid>/ w0..w9, nhome, profile). Browser storage can vanish (another
   browser or device, cleared site data); the game must then take the account's copy, never start afresh and write over it (that happened: the user's rule is that a save is never lost).
   - Every game has an id, `profile.gid`. `saveFresh()` = nothing has been played here yet: then the account always wins, whatever the dates say (`saveMeet`), and Play waits
     for the account's answer (`playHold`, at most SAVEG.WAIT ms).
   - Anything in the account that belongs to another game is copied before it's written over: documents bak-<time>-<w0|nhome|profile> (`bakAll`, `bakNow`); one a day of the
     running game too (`daily`), the last 3 kept. They're listed under Worlds → Older saves (`bakHtml`, `bakRestore`), and a planet that was left behind is offered on the title screen (`lostCard`).
   - Changing to another save never reloads the page: `accountWrite` puts it in the account first, then `gameSwap` changes the
     running game over to it. `profile.rs` = when a save was last brought back: a game with a later one always beats one with an earlier one, whatever the dates say (`cpBeats`),
     so a second window still running the old game can't win. `STORE.lock` stops all saving meanwhile
   - Dates (`saveDate`): opening the page already saves (old saves are brought up to date, machines earn on the title). That is not playing: until the account has answered or somebody plays (SAVEG.play),
     what's here keeps the date it had, or an old copy on a second computer would pass for the newest and be written over the later one in the account. Then the later one of the two comes in through
     `gameSwap` (saveLater: planets that are newer here stay). A window left on its title screen while the game goes on elsewhere (`saveBehind`) stops saving, and Play brings in the newer save first */
var SAVEG={WAIT:12000,t0:performance.now(),known:false,play:false,behind:false,baks:{},cp:null,busy:false,late:false};
function saveDate(old){const now=Math.max(Date.now(),(old||0)+1);/* always forward, also when the other computer's clock is ahead */if(!SAVEG||SAVEG.known||SAVEG.off||SAVEG.play||!window.claude?.use)return now;
  try{if(fp||flight){SAVEG.play=true;return now;}}catch(e){/* the game is still being put together */}return old||0;}
const saveFresh=()=>!profile.introDone||!!profile.crNew;
const bakDoc=(ts,id)=>udoc(`bak-${ts}-${id}`),BAK_RE=/^bak-(\d+)-(w\d|nhome|profile)$/;
/* the account's documents as they are now → SAVEG.cp (profile), cloudMeta (planets, by 04), SAVEG.baks {time: {id: doc}} */
function saveSeen(docs){const B={};for(const d of docs){const m=BAK_RE.exec(d.id);if(m)(B[m[1]]||(B[m[1]]={}))[m[2]]=d.data();else if(d.id==='profile')SAVEG.cp=d.data();}SAVEG.baks=B;}
const cpProfile=()=>{try{return SAVEG.cp?JSON.parse(SAVEG.cp.p):null;}catch(e){return null;}};
/* is the game in the account this one? (games from before ids: the one that was already here) */
function sameGame(){const p=cpProfile();return !p||p.gid===profile.gid||(!p.gid&&!!SAVEG.old);}
function bakPut(ids,x={}){const ts=Date.now();let n=0;for(const id of ids){const c=id==='profile'?SAVEG.cp:cloudMeta[id];if(!c)continue;n++;const doc={...c,...x},at=bakDoc(ts,id);writeChain=writeChain.then(()=>cloud.doc(at).set(doc)).catch(()=>{});}return n?ts:0;}
const bakAll=x=>bakPut(['profile',...Object.keys(cloudMeta)],x);
/* the account's New Home before another planet takes its place */
function bakHome(){if(cloud&&cloudMeta.nhome)bakPut(['nhome']);}
function bakPrune(){const D=Object.keys(SAVEG.baks).filter(t=>Object.values(SAVEG.baks[t]).some(x=>x.daily)).sort((a,b)=>b-a);for(const t of D.slice(3))for(const id in SAVEG.baks[t]){const at=bakDoc(t,id);writeChain=writeChain.then(()=>cloud.doc(at).delete()).catch(()=>{});}}
function bakDaily(){const p=cpProfile();if(!p||!p.introDone)return;const last=Math.max(0,...Object.keys(SAVEG.baks).map(Number));if(Date.now()-last>20*3600e3)bakAll({daily:1});bakPrune();}
/* called by 04 when the account answers for the first time, before anything is compared or uploaded → true: the page is about to start again with the account's save */
function saveMeet(){SAVEG.known=true;const p=cpProfile(),some=(p&&p.introDone)||cloudMeta.nhome;
  if(p&&p.introDone&&(!intro||intro.menu)&&!flight&&(saveFresh()||(p.rs||0)>(profile.rs||0)||saveLater(p))){const same=sameGame();if(!saveFresh()&&!same)bakLocal();if(gameSwap(p,(p.rs||0)>(profile.rs||0)||saveFresh()||!same?cloudMeta:saveMerge()))return false;}
  else if(p&&p.introDone&&(!sameGame()||SAVEG.play&&SAVEG.cp.savedAt>(SAVEG.at||0)))bakAll();/* two different games, or he was already playing an older copy when the account answered: the one here goes on, the other is kept */
  bakDaily();setTimeout(lostCard,400);return false;}
/* the account's game was played later than the one in this browser */
const saveLater=p=>(p.rs||0)===(profile.rs||0)&&SAVEG.cp.savedAt>(profile.savedAt||0)&&!SAVEG.play;
/* the account's planets, but the browser's own where they are later or only here */
function saveMerge(){const D={...cloudMeta},put=(id,st)=>{if(st&&!st.visit&&!st.remade&&(!D[id]||(st.savedAt||0)>(D[id].savedAt||0)))D[id]=payload(st);};try{const W=localAll().worlds||{};for(const k in W)put('w'+k,W[k]);const n=STORE.get(HKEY);if(n){const v=n.visit;delete n.visit;put('nhome',n);n.visit=v;}}catch(e){console.warn('merge',e);}return D;}
/* this browser's game into the account's older saves, before the account's takes its place */
function bakLocal(){try{if(!cloud||!profile.introDone)return;const ts=Date.now(),D={profile:{p:JSON.stringify(profile),savedAt:profile.savedAt||0}},W=localAll().worlds||{};for(const k in W)if(W[k]&&!W[k].visit)D['w'+k]=payload(W[k]);const n=STORE.get(HKEY);if(n){delete n.visit;D.nhome=payload(n);}
  for(const id in D){const at=bakDoc(ts,id),d=D[id];writeChain=writeChain.then(()=>cloud.doc(at).set(d)).catch(()=>{});}}catch(e){console.warn('keep',e);}}
/* on the title screen, and the game in the account has gone on somewhere else since */
function saveBehind(){if(SAVEG.behind||!cloudReady||!intro||!intro.menu||flight||fp)return false;const p=cpProfile();if(!p||!p.introDone||p.gid!==profile.gid||(p.rs||0)!==(profile.rs||0)||SAVEG.cp.savedAt<=(profile.savedAt||0)+3000)return false;
  SAVEG.behind=true;STORE.lock=true;clearTimeout(profT);clearTimeout(cloudT);clearTimeout(nhT);return true;}
/* does the account's profile win over the one running here? */
function cpBeats(cp){let r=0;try{r=JSON.parse(cp.p).rs||0;}catch(e){return false;}const m=profile.rs||0;if(r!==m){if(r<m){if(cloudReady)saveProfile();return false;}
    if(cloudReady){STORE.lock=true;saveNote('A save was brought back in another window. Refresh this page to go on with it.');return false;}return true;}return cp.savedAt>(profile.savedAt||0);}
/* a save into the account, as the newest there is */
async function accountWrite(p,docs,t){for(const id in docs){const s=JSON.parse(docs[id].data);s.savedAt=t;const d={...docs[id],data:JSON.stringify(s),savedAt:t};delete d.daily;await cloud.doc(`data/users/${uid}/${id}`).set(d);cloudMeta[id]=d;}
  const d={p:JSON.stringify(p),savedAt:t};await cloud.doc(udoc('profile')).set(d);SAVEG.cp=d;}
/* the running game becomes this one: its profile and planets, and the title screen again above your planet */
function gameSwap(p,docs){try{const old=profile;STORE.lock=false;
    if(!p.gid)p.gid=old.gid;profile=profReal(p);profile.level=Math.min(profile.level||0,MAXLEVEL);profile.res=profile.res||{};for(const[k]of INV)profile.res[k]=profile.res[k]||0;
    hotReady();if(profile.newHome&&!profile.homeBoom)profile.homeBoom=1;
    const W={};let nh=null;for(const id in docs){let s=null;try{s=JSON.parse(docs[id].data);}catch(e){}if(!s)continue;if(id==='nhome')nh=s;else if(/^w\d$/.test(id)&&!s.visit)W[+id.slice(1)]=s;}
    STORE.set(PKEY,profile);if(nh)STORE.set(HKEY,nh);const ks=Object.keys(W).map(Number);if(ks.length){const k=W[0]?0:ks.sort((x,y)=>W[y].savedAt-W[x].savedAt)[0];STORE.set(LKEY,{active:k,worlds:W});}
    return gameShow(null,!!nh);}
  catch(e){console.error('changing to a save',e);return false;}}
function hotReady(){if(!Array.isArray(profile.hot)||profile.hot.length!==6)profile.hot=[null,null,null,null,null,null];profile.hotSel=profile.hotSel||0;profile.hotV=1;}
/* the page was closed while he was on another planet: the rocket he left with ("away" at home, 14) stands at home again; one that got lost altogether comes back on dry ground */
function rocketBack(st){if(!st||st.visit||!st.items)return st;const w=Object.values(st.items).find(x=>x.type==='wreck');if(w){if(w.away){delete w.away;delete w.float;w.land=1;}}
  else if(CREATIVE)try{const d=drySpot(st,waterSpot(st,null)).normalize();st.items.myrocket={type:'wreck',p:d.toArray(),f:basisAt(d)[0].toArray(),land:1};}catch(e){console.warn('rocket back',e);}
  return st;}
/* the title screen above the planet of the profile that's in use now; make() = a planet for a game that has none yet */
function gameShow(make,nh){const I=intro;
    if(I){scene.remove(I.g,I.ast,I.fx);for(const q of I.parts)q.m.material.dispose();intro=null;document.body.classList.remove('intro','title');}if(fp)exitFP();
    registerNewHome();const L=localAll(),k=L.active||0,st=slotState(k)||(make?make():null);
    if(profile.homeBoom&&profile.newHome&&nh){homeEnter(k);}else{enterWorld(rocketBack(st||state),k);homeSlot=k;}
    hotSig='';bagSync();hotSync();renderHot();renderInv();refreshMini();$('worlds').hidden=true;$('menuWrap').hidden=true;startTitle();$('title').hidden=false;return true;}
function saveNote(t){let el=$('saveNote');if(!el){el=document.createElement('div');el.id='saveNote';el.setAttribute('role','status');document.body.appendChild(el);}el.textContent=t||'';el.hidden=!t;}
/* Play, with nothing saved in this browser: wait for the account's answer first */
function playHold(go){if(SAVEG.behind){SAVEG.behind=false;STORE.lock=false;const p=cpProfile();if(p)gameSwap(p,cloudMeta);SAVEG.play=true;return false;}
  if(SAVEG.known||!window.claude?.use||SAVEG.off){SAVEG.play=true;return false;}if(SAVEG.busy)return true;SAVEG.busy=true;const t0=performance.now();saveNote('Looking for your saved game…');
  const f=()=>{if(STORE.lock)return;if(!SAVEG.known&&!SAVEG.off&&performance.now()-t0<SAVEG.WAIT)return setTimeout(f,150);SAVEG.busy=false;if(!SAVEG.known){SAVEG.at=profile.savedAt||0;SAVEG.off=true;}saveNote('');go();};f();return true;}
/* ---- bringing one back ---- */
const bakList=()=>Object.keys(SAVEG.baks).sort((a,b)=>b-a).map(t=>{const g=SAVEG.baks[t];let p=null;try{p=g.profile&&JSON.parse(g.profile.p);}catch(e){}const n=g.nhome;if(n&&p&&!p.newHome)p=null;/* a planet kept beside a game that had already lost it: bringing that game back would bring back nothing */const w=g.w0||g[Object.keys(g).find(k=>k[0]==='w')];return{t,g,p,n,at:n&&!p?n.savedAt||0:Math.max(...Object.values(g).map(x=>x.savedAt||0)),name:n?n.name:w?w.name:'Your progress',size:(n||w||{}).size};}).filter((b,i,L)=>!(b.n&&!b.p&&L.findIndex(x=>x.n&&!x.p&&x.n.savedAt===b.n.savedAt&&x.name===b.name)<i));
function bakHtml(){const L=bakList();return L.length?`<h3 class="bakH">Older saves</h3>`+L.map(b=>`<div class="wrow"><div class="wi"><span class="wn">${esc(b.name)}</span><span class="wm">${b.size?b.size+' m · ':''}${b.p?`rocket level ${b.p.level||0} · `:'only the planet · '}saved ${ago(b.at)}</span></div><div class="wb"><button data-bak="${b.t}">Bring back</button></div></div>`).join(''):'';}
async function bakRestore(t,play){const b=bakList().find(x=>x.t===String(t));if(!b||!cloudReady)return toast('Your account can’t be reached right now');if(flight||(fp&&fp.inRocket))return toast('Not while you’re in the rocket');
  saveNote('Bringing it back…');const no=()=>{STORE.lock=false;saveNote('');toast('That didn’t work just now. Your planet is still safe');};let p,docs;
  try{flush();saveProfile();await writeChain;await cloud.doc(udoc('profile')).set({p:JSON.stringify(profile),savedAt:profile.savedAt});SAVEG.cp={p:JSON.stringify(profile),savedAt:profile.savedAt};bakAll();await writeChain;
    STORE.lock=true;clearTimeout(profT);const now=Date.now();docs={};
    if(b.p){p=b.p;for(const id in b.g)if(id!=='profile')docs[id]=b.g[id];}
    else{/* only the planet is left of it: it joins the game you're in now */p=JSON.parse(JSON.stringify(profile));const s=JSON.parse(b.n.data),dir=new V3(-.55,-.35,-.76).normalize(),size=s.size;
      p.newHome={name:s.name,size,water:Math.round((s.water&&s.water.target!=null?s.water.target:.2)*100),pos:dir.multiplyScalar(170+size*2.4).toArray()};p.homeBoom=1;p.loc='nhome';p.visited={...(p.visited||{}),nhome:1};p.introDone=1;p.level=Math.max(1,p.level||0);docs.nhome=b.n;}
    p.rs=now;p.savedAt=now;if(!p.gid)p.gid=profile.gid;await accountWrite(p,docs,now);const all={...cloudMeta,...docs};if(!docs.nhome)delete all.nhome;docs=all;}
  catch(e){console.warn('bring back',e);return no();}
  if(!gameSwap(JSON.parse(JSON.stringify(p)),docs)){/* it's in the account: the next start has it */STORE.lock=true;saveNote('Your save is ready. Refresh the page to load it.');return;}
  saveNote('');const el=$('lostCard');if(el)el.hidden=true;if(play)playFromTitle();}
/* the title screen offers a planet that this game has lost */
function lostCard(){const b=!profile.newHome&&!STORE.lock&&bakList().find(x=>x.n)||(!profile.newHome&&cloudMeta.nhome?{n:cloudMeta.nhome,name:cloudMeta.nhome.name,size:cloudMeta.nhome.size,at:cloudMeta.nhome.savedAt,live:1}:null);
  let el=$('lostCard');if(!b||!intro||!intro.menu||STORE.text('neon-orbit-lost')===String(b.at)){if(el)el.hidden=true;return;}
  if(!el){el=document.createElement('div');el.id='lostCard';el.setAttribute('role','dialog');el.setAttribute('aria-label','A planet of yours');document.body.appendChild(el);}
  el.innerHTML=`<b>Your planet ${esc(b.name)} is still here</b><span>${b.size} m · saved ${ago(b.at)}</span><div><button class="go">Bring it back</button><button>Not now</button></div>`;el.hidden=false;
  const[y,n]=el.querySelectorAll('button');n.onclick=()=>{STORE.put('neon-orbit-lost',String(b.at));el.hidden=true;};
  y.onclick=()=>{el.hidden=true;if(b.live){const ts=bakPut(['nhome']);SAVEG.baks[ts]={nhome:b.n};bakRestore(ts,true);}else bakRestore(b.t,true);};}
$('wlist').addEventListener('click',e=>{const b=e.target.closest('[data-bak]');if(b&&armed2(b,'Sure? Click again'))bakRestore(b.dataset.bak,true);});
