/* ---------- achievements: kept in your profile (profile.ach: id -> when), so they follow your Claude account.
   Unlock one from anywhere with achieve('id'). `soon`: can't be earned yet (there's one alien helper and no moon to land on), so it isn't listed or counted (achList) until its feature comes ---------- */
const achList=()=>ACH.filter(a=>!a.soon||achGot(a.id));
const ACH=[
  {id:'catchall',name:'Gotta catch them all!',desc:'Recruit every alien helper',icon:'👽',soon:1},
  {id:'moon',name:'Fly me to the moon',desc:'Land on a moon',icon:'🌙',soon:1},
  {id:'hero',name:'My hero',desc:'Save the green alien helper',icon:'🦸'},
  {id:'outerwild',name:'That was (Outer) wild',desc:'Visit every planet',icon:'🪐'},
  /* the user wants no description on this one: leave it empty */
  {id:'berg',name:'Berg Drill!',desc:'',icon:'🧊'},
  /* struck by lightning (13e4 wxHit) */{id:'kachow',name:'Kachow!',desc:'',get icon(){return`<span class="achI">${DCO.IC.storm||PW.IC.storm}</span>`;}}];
/* every planet you've set foot on is remembered (profile.visited); once that covers them all, "That was (Outer) wild" unlocks.
   Only worlds that exist count */
function achVisit(id){profile.visited=profile.visited||{};if(!profile.visited[id]){profile.visited[id]=Date.now();saveProfile();}
  /* not 'home': you start there, and it blows up */const all=['nhome','pip','store',...STORY_WORLDS.filter(w=>w.live).map(w=>w.id)];if(all.every(w=>profile.visited[w]))achieve('outerwild');}
const ACH_BY=Object.fromEntries(ACH.map(a=>[a.id,a]));
function achGot(id){return!!(profile.ach&&profile.ach[id]);}
function achieve(id){const A=ACH_BY[id];if(!A||achGot(id))return false;profile.ach=profile.ach||{};profile.ach[id]=Date.now();saveProfile();achPop(A);if(!$('achList').hidden)renderAch();return true;}
/* the pop-up: slides in at the top, holds, slides away. One at a time, and only when you can see it: during a flight, a scene, the title screen or
   a black fade it waits (the timer runs only while something is waiting) */
var ACHQ=[],ACH_IV=0,ACH_ON=false;
function achPop(A){ACHQ.push(A);if(!ACH_IV)ACH_IV=setInterval(achNext,350);achNext();}
function achNext(){if(!ACHQ.length&&!ACH_ON){clearInterval(ACH_IV);ACH_IV=0;return;}if(ACH_ON||!ACHQ.length)return;
  try{if(intro||flight||dlg||!$('title').hidden||+($('fade').style.opacity||0)>.05||document.body.classList.contains('alscene'))return;}catch(e){return;}
  const A=ACHQ.shift();let el=$('achPop');if(!el){el=document.createElement('div');el.id='achPop';el.setAttribute('role','status');document.body.appendChild(el);}
  el.innerHTML=`<i>${A.icon}</i><div><small>Achievement unlocked</small><b>${esc(A.name)}</b>${A.desc?`<span>${esc(A.desc)}</span>`:''}</div>`;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');ACH_ON=true;
  try{[523,659,784,1046,1318].forEach((f,i)=>tone(f,f,.16,'triangle',.06,i*.08));}catch(e){}setTimeout(()=>{el.classList.remove('on');setTimeout(()=>{ACH_ON=false;},500);},4800);}
/* the alien lives with you on New Home: then you saved him, however you got there (scene skipped, saved before the achievement existed). Looked at
   once each time you come into a world (enterWorld, 04), never while you play */
function heroCheck(){try{if(!achGot('hero')&&here()==='nhome'&&alienHere())achieve('hero');}catch(e){}}
function renderAch(){const all=achList(),n=all.filter(a=>achGot(a.id)).length;
  $('achList').innerHTML=`<p class="mnote">${n} of ${all.length} unlocked</p>`+all.map(a=>{const got=achGot(a.id),when=got?new Date(profile.ach[a.id]).toLocaleDateString():'';
    return`<div class="ach${got?' got':''}"><i>${got?a.icon:'🔒'}</i><div><b>${esc(a.name)}</b>${a.desc?`<span>${esc(a.desc)}</span>`:''}${got?`<small>Unlocked ${when}</small>`:''}</div></div>`;}).join('');}
