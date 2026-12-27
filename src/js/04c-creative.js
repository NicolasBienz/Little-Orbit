/* ---------- creative mode ----------
   The title screen's second button. Everything is free and unlocked there: credits, materials, skills, licences, every world, the finished rocket, teleporters. It's a game of its own beside
   the normal one: its saves have their own keys (STORE, 00: 'neon-orbit-c~...') and their own documents in the account (udoc, 04: 'c-w0', 'c-profile'...), so nothing goes from one to the other.
   Only settings, looks, copied things and blueprints are shared (SAME in 00).
   CREATIVE (00) = playing it now. Ask `have(need)`/`needPay(need)` (12) for materials, `matHave`, coins `crHave/crCan/crTake` (05b), `skillHas`, `been`, `bolLic`, `storyOpen`; code that takes something in another way must ask CREATIVE itself.
   The game always starts on the normal one; `modeGo(true|false)` is what the two buttons do. */
/* a first creative game: a bigger green planet with the finished rocket parked on it */
function creativeNew(){return{level:MAXLEVEL,res:{wood:0,stone:0,food:0},introDone:1,crNew:1,keptV:1,giftV:1,credits:DEV_CR,savedAt:0,gid:Date.now().toString(36)+Math.random().toString(36).slice(2,8)};}
function creativeHome(){const st=makeNewHome({size:80,name:'Creative Planet',water:20}),d=drySpot(st,waterSpot(st,null)).normalize();
  st.items.myrocket={type:'wreck',p:d.toArray(),f:basisAt(d)[0].toArray(),land:1};return st;}
/* over to the other game. What's open now is saved as it is first (its dates stay as they are, so a newer copy from another device still wins) */
/* messages say nothing about prices where everything is free */
function crTxt(s){return typeof s!=='string'?s:s.replace(/^Sold (.+?)( · \+₵\S+)?$/,'$1 removed').replace(/^Paid ₵\S+ · (.)/,(m,c)=>c.toUpperCase()).replace(/ (·|for) \+?₵[\w.,]+( back)?/g,'');}
function modeSwitch(on){if(on===CREATIVE)return true;
  clearTimeout(walletT);clearTimeout(profT);clearTimeout(cloudT);clearTimeout(nhT);
  try{STORE.set(PKEY,profile);}catch(e){}profileSend();if(state.visit==='nhome')pushNewHome(state);else push(active,persisted());
  CREATIVE=on;cloudReady=false;SAVEG.cp=null;SAVEG.baks={};SAVEG.known=false;SAVEG.play=false;if(SAVEG.behind){SAVEG.behind=false;STORE.lock=false;}SAVEG.t0=performance.now();document.body.classList.toggle('creative',on);
  const cp=CLOUD_DOCS?cloudRead(cloudMine(CLOUD_DOCS)):(cloudMeta={},null);let p=null;try{p=STORE.get(PKEY);if(p&&!p.res)p=null;}catch(e){}
  if(cp)try{const q=JSON.parse(cp.p);if(q&&q.res&&(!p||(q.rs||0)>(p.rs||0)||(q.rs||0)===(p.rs||0)&&cp.savedAt>(p.savedAt||0)))p=q;}catch(e){}
  profile=profReal(p||(on?creativeNew():{level:0,res:{wood:0,stone:0,food:0},introDone:0,savedAt:0}));if(!profile.gid)profile.gid=Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  if(on){profile.level=MAXLEVEL;profile.credits=DEV_CR;}profile.res=profile.res||{};for(const[k]of INV)profile.res[k]=profile.res[k]||0;hotReady();
  try{DPHOTO.saved=STORE.get(DPKEY,{})||{};DPHOTO.fresh={};}catch(e){}
  gameShow(on?creativeHome:()=>Object.assign(starter(),{name:'World 1'}),!!cloudMeta.nhome||!!STORE.text(HKEY));renderLevel();
  if(CLOUD_DOCS)cloudSeen(CLOUD_DOCS,false);return true;}
function modeGo(on){if(STORE.lock&&!SAVEG.behind||SAVEG.busy||flight||!intro||!intro.menu)return;if(on!==CREATIVE)try{modeSwitch(on);}catch(e){console.error('changing mode',e);toast('That didn’t work just now. Your saves are safe');return;}
  if(playHold(()=>modeGo(on)))return;/* the account may still hold an older one: wait for its answer first */
  playFromTitle();if(profile.crNew){delete profile.crNew;saveProfile();}}
