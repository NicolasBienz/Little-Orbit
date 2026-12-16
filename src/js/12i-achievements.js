/* ---------- achievements: kept in your profile (profile.ach: id -> when), so they follow your Claude account.
   Unlock one from anywhere with achieve('id'). Some can't be earned yet; their triggers come with the features they belong to ---------- */
const ACH=[
  {id:'catchall',name:'Gotta catch them all!',desc:'Recruit every alien helper',icon:'👽'},
  {id:'moon',name:'Fly me to the moon',desc:'Land on a moon',icon:'🌙'},
  {id:'hero',name:'My hero',desc:"Save the green alien helper's planet before it explodes",icon:'🦸'},
  {id:'outerwild',name:'That was (Outer) wild',desc:'Visit every planet',icon:'🪐'}];
/* every planet you've set foot on is remembered (profile.visited); once that covers them all, "That was (Outer) wild" unlocks.
   The story worlds can't be visited yet, so for now it can't be earned */
function achVisit(id){profile.visited=profile.visited||{};if(!profile.visited[id]){profile.visited[id]=Date.now();saveProfile();}
  const all=['home','nhome','pip',...STORY_WORLDS.map(w=>w.id)];if(all.every(w=>profile.visited[w]))achieve('outerwild');}
const ACH_BY=Object.fromEntries(ACH.map(a=>[a.id,a]));
function achGot(id){return!!(profile.ach&&profile.ach[id]);}
function achieve(id){const A=ACH_BY[id];if(!A||achGot(id))return false;profile.ach=profile.ach||{};profile.ach[id]=Date.now();saveProfile();achPop(A);if(!$('achList').hidden)renderAch();return true;}
/* the pop-up: slides in at the top, holds, slides away */
function achPop(A){let el=$('achPop');if(!el){el=document.createElement('div');el.id='achPop';el.setAttribute('role','status');document.body.appendChild(el);}
  el.innerHTML=`<i>${A.icon}</i><div><small>Achievement unlocked</small><b>${esc(A.name)}</b><span>${esc(A.desc)}</span></div>`;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');
  try{[523,659,784,1046,1318].forEach((f,i)=>tone(f,f,.16,'triangle',.06,i*.08));}catch(e){}clearTimeout(achPop.t);achPop.t=setTimeout(()=>el.classList.remove('on'),4800);}
function renderAch(){const n=ACH.filter(a=>achGot(a.id)).length;
  $('achList').innerHTML=`<p class="mnote">${n} of ${ACH.length} unlocked</p>`+ACH.map(a=>{const got=achGot(a.id),when=got?new Date(profile.ach[a.id]).toLocaleDateString():'';
    return`<div class="ach${got?' got':''}"><i>${got?a.icon:'🔒'}</i><div><b>${esc(a.name)}</b><span>${esc(a.desc)}</span>${got?`<small>Unlocked ${when}</small>`:''}</div></div>`;}).join('');}
