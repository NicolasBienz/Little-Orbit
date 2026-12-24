/* ---------- Inkwell: a name in this town (13s9b) ---------- the career through the planet kit (12zw): ten ranks shared by all roles, contracts that belong to the hat you wear, counters. INR.role() decides what's offered.
   Counters: solved, proven (all three proofs), front (pages printed), star3 (perfect pictures), kindp, truep, loudp, shows, tips, clean (a set without a wrong note), talked, gifts, friends */
{const h=r=>()=>INR.role()===r,any=()=>!!INR.role(),n=(r,a,b)=>a+Math.floor(r()*(b-a+1)),K=(id,o)=>({id,...o}),f=m=>({...PW.fair('noir',m)});
PW.def('noir',{job:'Nobody yet',name:'Inkwell',acc:'#f2efe6',dark:'#17171b',
 ranks:[{n:'Stranger'},{n:'A face',gets:['Four suspects a case']},{n:'A name',gets:['Pockets as clues']},{n:'A regular',gets:['Better tips']},{n:'Known on Main Street',gets:['Five suspects a case']},{n:'Trusted',gets:['Bigger stages']},{n:'Talk of the town'},{n:'Front page name'},{n:'Big name',gets:['Doors open by themselves']},{n:'Legend in ink'}],star:4000,
 board:{who:'Slim knows a guy',slots:4,take:3,tpl:[
  K('solve',{on:h('detective'),w:3,make:(r,k)=>{const c=n(r,1,2);return{t:c>1?`Close ${c} cases`:'Close a case',ic:'book',key:'solved',n:c,pay:f(3*c)};}}),
  K('prove',{on:h('detective'),r:2,w:2,make:()=>({t:'Prove a case in full',ic:'ok',key:'proven',n:1,pay:f(5)})}),
  K('front',{on:h('reporter'),w:3,make:r=>{const c=n(r,1,3);return{t:c>1?`${c} front pages`:'A front page',ic:'paper',key:'front',n:c,pay:f(2.5*c)};}}),
  K('star3',{on:h('reporter'),r:2,w:2,make:r=>{const c=n(r,1,2);return{t:c>1?`${c} three-star pictures`:'A three-star picture',ic:'star',key:'star3',n:c,pay:f(3*c)};}}),
  K('truep',{on:h('reporter'),r:2,make:()=>({t:'Print a true headline',ic:'ok',key:'truep',n:1,pay:f(3.5)})}),K('kindp',{on:h('reporter'),make:()=>({t:'Print a kind headline',ic:'hand',key:'kindp',n:1,pay:f(3)})}),
  K('shows',{on:h('musician'),w:3,make:r=>{const c=n(r,2,3);return{t:`Play ${c} numbers`,ic:'star',key:'shows',n:c,pay:f(2.2*c)};}}),
  K('clean',{on:h('musician'),r:2,w:2,make:()=>({t:'A number with nine in ten notes right',ic:'ok',key:'clean',n:1,pay:f(4)})}),
  K('talked',{on:any,make:r=>{const c=n(r,4,7);return{t:`Say hello to ${c} people`,ic:'hand',key:'talked',n:c,pay:f(3)};}}),K('gifts',{on:any,r:2,make:()=>({t:'Bring two people a present',ic:'crate',key:'gifts',n:2,pay:f(4)})})]},
 stats:[{t:'Cases closed',key:'solved'},{t:'Front pages',key:'front'},{t:'Numbers played',key:'shows'},{t:'Friends',key:'friends'}]});
/* the four sides of your name, on a page of its own */
const bar=(t,v)=>`<li><div><b>${t}</b><span class="inrBar"><i style="left:${50+Math.min(0,v)/2}%;width:${Math.abs(v)/2}%"></i></span></div><em>${v>0?'+':''}${v}</em></li>`;
PW.def('noir',{tabs:[{id:'name',n:'Your name',html:()=>{const S=INR.S(),P=Object.entries(S.p).filter(([k,p])=>INR_CAST[k]&&(p.t||p.n)).sort((a,b)=>b[1].t-a[1].t);return`<section><h3>${PW.esc?PW.esc(INR.me()):INR.me()}${INR.role()?', '+INR.roles[INR.role()].n.toLowerCase():''}</h3><ul>${Object.entries(INR.FAME).map(([k,t])=>bar(t,S.name[k])).join('')}</ul></section><section><h3>People</h3><ul class="inrPpl">${P.map(([k,p])=>`<li><img src="${INRF.uri(k,p.t<-30?'angry':p.t>45?'smile':'calm',96)}" width="44" height="44" alt=""><div><b>${INR.nm(k)}</b><span class="inrBar"><i style="left:${50+Math.min(0,p.t)/2}%;width:${Math.abs(p.t)/2}%"></i></span></div></li>`).join('')||'<li>Nobody knows you yet</li>'}</ul></section>`;}}]});
}
