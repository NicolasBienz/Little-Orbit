/* ---------- looking after saves ----------
   A save lives in the browser and, on claude.ai, also in the player's account (04: data/users/<uid>/ w0..w9, nhome, profile). Browser storage can vanish (another
   browser or device, cleared site data); the game must then take the account's copy, never start afresh and write over it (that happened: the user's rule is that a save is never lost).
   - Every game has an id, `profile.gid`. `saveFresh()` = nothing has been played here yet: then the account always wins, whatever the dates say (`accountLoad`), and Play waits
     for the account's answer (`playHold`, at most SAVEG.WAIT ms).
   - Anything in the account that belongs to another game is copied before it's written over: documents bak-<time>-<w0|nhome|profile> (`bakAll`, `bakNow`); one a day of the
     running game too (`daily`), the last 3 kept. They're listed under Worlds → Older saves (`bakHtml`, `bakRestore`), and a planet that was left behind is offered on the title screen (`lostCard`).
   - `STORE.lock` stops all saving while the page reloads onto another save */
var SAVEG={WAIT:12000,t0:performance.now(),known:false,baks:{},cp:null,busy:false,late:false};
const saveFresh=()=>!profile.introDone;
const bakDoc=(ts,id)=>`data/users/${uid}/bak-${ts}-${id}`,BAK_RE=/^bak-(\d+)-(w\d|nhome|profile)$/;
/* the account's documents as they are now → SAVEG.cp (profile), cloudMeta (planets, by 04), SAVEG.baks {time: {id: doc}} */
function saveSeen(docs){const B={};for(const d of docs){const m=BAK_RE.exec(d.id);if(m)(B[m[1]]||(B[m[1]]={}))[m[2]]=d.data();else if(d.id==='profile')SAVEG.cp=d.data();}SAVEG.baks=B;}
const cpProfile=()=>{try{return SAVEG.cp?JSON.parse(SAVEG.cp.p):null;}catch(e){return null;}};
/* is the game in the account this one? (games from before ids: the one that was already here) */
function sameGame(){const p=cpProfile();return !p||p.gid===profile.gid||(!p.gid&&!!SAVEG.old);}
function bakPut(ids,x={}){const ts=Date.now();let n=0;for(const id of ids){const c=id==='profile'?SAVEG.cp:cloudMeta[id];if(!c)continue;n++;const doc={...c,...x};writeChain=writeChain.then(()=>cloud.doc(bakDoc(ts,id)).set(doc)).catch(()=>{});}return n?ts:0;}
const bakAll=x=>bakPut(['profile',...Object.keys(cloudMeta)],x);
/* the account's New Home before another planet takes its place */
function bakHome(){if(cloud&&cloudMeta.nhome)bakPut(['nhome']);}
function bakPrune(){const D=Object.keys(SAVEG.baks).filter(t=>Object.values(SAVEG.baks[t]).some(x=>x.daily)).sort((a,b)=>b-a);for(const t of D.slice(3))for(const id in SAVEG.baks[t])writeChain=writeChain.then(()=>cloud.doc(bakDoc(t,id)).delete()).catch(()=>{});}
function bakDaily(){const p=cpProfile();if(!p||!p.introDone)return;const last=Math.max(0,...Object.keys(SAVEG.baks).map(Number));if(Date.now()-last>20*3600e3)bakAll({daily:1});bakPrune();}
/* called by 04 when the account answers for the first time, before anything is compared or uploaded → true: the page is about to start again with the account's save */
function saveMeet(){SAVEG.known=true;const p=cpProfile(),some=(p&&p.introDone)||cloudMeta.nhome;
  if(some&&saveFresh()&&(!intro||intro.menu)&&!flight){if(p&&p.introDone)return accountLoad({p:SAVEG.cp.p,docs:cloudMeta});}
  else if(p&&p.introDone&&!sameGame())bakAll();/* two different games: the newer one goes on (04), the other is kept */
  bakDaily();setTimeout(lostCard,400);return false;}
/* puts a save in this browser and starts the page again on it. now: it's to win over what's in the account */
function accountLoad({p,docs},now){const t=Date.now();try{const pr=JSON.parse(p);if(now)pr.savedAt=t;if(!pr.gid)pr.gid=profile.gid;const a={active:0,worlds:{}};let nh=null;
    for(const id in docs){let s=null;try{s=JSON.parse(docs[id].data);}catch(e){}if(!s)continue;if(now)s.savedAt=t;if(id==='nhome')nh=s;else if(!s.visit)a.worlds[+id.slice(1)]=s;}
    const ks=Object.keys(a.worlds).map(Number);if(ks.length&&!a.worlds[0])a.active=ks.sort((x,y)=>a.worlds[y].savedAt-a.worlds[x].savedAt)[0];
    if(!STORE.set(PKEY,pr))return false;if(ks.length)STORE.set(LKEY,a);if(nh)STORE.set(HKEY,nh);else if(now)STORE.del(HKEY);}catch(e){console.warn('account save',e);return false;}
  return saveReload();}
/* window.name lives through a reload: never twice in a row, in case this browser forgets what was just saved */
function saveReload(){if(window.name==='orbit-again'&&performance.now()<30000)return false;try{if(!STORE.text(PKEY))return false;window.name='orbit-again';STORE.lock=true;
    saveNote('Loading your saved game…');setTimeout(()=>location.reload(),350);setTimeout(()=>saveNote('Your save is ready. Refresh the page to load it.'),6000);return true;}catch(e){STORE.lock=false;return false;}}
function saveNote(t){let el=$('saveNote');if(!el){el=document.createElement('div');el.id='saveNote';el.setAttribute('role','status');document.body.appendChild(el);}el.textContent=t||'';el.hidden=!t;}
/* Play, with nothing saved in this browser: wait for the account's answer first */
function playHold(go){if(!saveFresh()||SAVEG.known||!window.claude?.use||SAVEG.off)return false;if(SAVEG.busy)return true;SAVEG.busy=true;const t0=performance.now();saveNote('Looking for your saved game…');
  const f=()=>{if(STORE.lock)return;if(!SAVEG.known&&!SAVEG.off&&performance.now()-t0<SAVEG.WAIT)return setTimeout(f,150);SAVEG.busy=false;SAVEG.off=true;saveNote('');go();};f();return true;}
/* ---- bringing one back ---- */
const bakList=()=>Object.keys(SAVEG.baks).sort((a,b)=>b-a).map(t=>{const g=SAVEG.baks[t];let p=null;try{p=g.profile&&JSON.parse(g.profile.p);}catch(e){}const n=g.nhome,w=g.w0||g[Object.keys(g).find(k=>k[0]==='w')];return{t,g,p,n,at:Math.max(...Object.values(g).map(x=>x.savedAt||0)),name:n?n.name:w?w.name:'Your progress',size:(n||w||{}).size};});
function bakHtml(){const L=bakList();return L.length?`<h3 class="bakH">Older saves</h3>`+L.map(b=>`<div class="wrow"><div class="wi"><span class="wn">${esc(b.name)}</span><span class="wm">${b.size?b.size+' m · ':''}${b.p?`rocket level ${b.p.level||0} · `:'only the planet · '}saved ${ago(b.at)}</span></div><div class="wb"><button data-bak="${b.t}">Bring back</button></div></div>`).join(''):'';}
async function bakRestore(t){const b=bakList().find(x=>x.t===String(t));if(!b||!cloudReady)return toast('Your account can’t be reached right now');
  saveNote('Bringing it back…');try{flush();saveProfile();await writeChain;await cloud.doc(`data/users/${uid}/profile`).set({p:JSON.stringify(profile),savedAt:profile.savedAt});SAVEG.cp={p:JSON.stringify(profile),savedAt:profile.savedAt};bakAll();await writeChain;}catch(e){saveNote('');return toast('That didn’t work just now. Nothing was changed');}
  let p=b.p,docs=b.g;if(!p){/* only the planet is left of it: it joins the game you're in now */p=JSON.parse(JSON.stringify(profile));const s=JSON.parse(b.n.data),dir=new V3(-.55,-.35,-.76).normalize(),size=s.size;
    p.newHome={name:s.name,size,water:Math.round((s.water&&s.water.target!=null?s.water.target:.2)*100),pos:dir.multiplyScalar(170+size*2.4).toArray()};p.homeBoom=1;p.loc='nhome';p.visited={...(p.visited||{}),nhome:1};p.introDone=1;p.level=Math.max(1,p.level||0);docs={...cloudMeta,nhome:b.n};}
  window.name='';if(!accountLoad({p:JSON.stringify(p),docs},true)){STORE.lock=false;saveNote('');toast('That didn’t work just now. Nothing was changed');}}
/* the title screen offers a planet that this game has lost */
function lostCard(){const b=!profile.newHome&&!STORE.lock&&bakList().find(x=>x.n)||(!profile.newHome&&cloudMeta.nhome?{n:cloudMeta.nhome,name:cloudMeta.nhome.name,size:cloudMeta.nhome.size,at:cloudMeta.nhome.savedAt,live:1}:null);
  let el=$('lostCard');if(!b||!intro||!intro.menu||STORE.text('neon-orbit-lost')===String(b.at)){if(el)el.hidden=true;return;}
  if(!el){el=document.createElement('div');el.id='lostCard';el.setAttribute('role','dialog');el.setAttribute('aria-label','A planet of yours');document.body.appendChild(el);}
  el.innerHTML=`<b>Your planet ${esc(b.name)} is still here</b><span>${b.size} m · saved ${ago(b.at)}</span><div><button class="go">Bring it back</button><button>Not now</button></div>`;el.hidden=false;
  const[y,n]=el.querySelectorAll('button');n.onclick=()=>{STORE.put('neon-orbit-lost',String(b.at));el.hidden=true;};
  y.onclick=()=>{el.hidden=true;if(b.live){const ts=bakPut(['nhome']);SAVEG.baks[ts]={nhome:b.n};bakRestore(ts);}else bakRestore(b.t);};}
$('wlist').addEventListener('click',e=>{const b=e.target.closest('[data-bak]');if(b&&armed2(b,'Sure? Click again'))bakRestore(b.dataset.bak);});
