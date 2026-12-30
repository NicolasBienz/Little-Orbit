/* ---------- the Diary knows it all (13zy-diary-all) ----------
   The completionist's game: a Collections section in the Diary (12t) with everything there is to find, planet by planet, n of m, and a total for the whole game.
   Nothing is collected here that a planet already keeps: its album (PW.def's `album`, 12zw) is shown as it is. DCO.more[world] = [()=>({g:'Machines', L:[{n name, ic icon, got}]})] adds what a planet keeps in its own way;
   a new collection of a planet = its album (then it's here by itself) or a row in DCO.more.
   What nobody kept until now is noted in profile.diary.k {'dish:f_pizza': when} by DCO.note(key), looked at every 2 s (DCO.look): dishes, crops, perfect seeds, potions, seasons and weather.
   DCO.sum() = everything counted {n, m, W:[{w,n,m,G}], S:{p,c,t,r,ach}}; kept for a second, worked out only while the Diary is open or a milestone is looked for (every 10 s).
   Icons that have to be drawn by the graphics card (an `ic` that is a function) come one at a time once the page is open. */
var DCO={more:{},w:'all',c:null,ct:0,pic:new Map(),q:[],t:0,lt:0};
{const sv=(d,f)=>`<svg viewBox="0 0 32 32" aria-hidden="true"><g stroke="#14112b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" fill="${f||'none'}">${d}</g></svg>`;
const I=DCO.IC={
 all:sv('<path d="M4 9h24v18H4z" fill="#d9a35c"/><path d="M4 9l3-5h18l3 5M4 15h24M12 9v18M20 9v18"/><circle cx="8" cy="21" r="2" fill="#ffd84a"/><path d="M14 23l2-4 2 4z" fill="#6fd37a"/><path d="M22.500 19h3v4h-3z" fill="#e4574a"/>'),
 spring:sv('<path d="M16 29V15M16 24c-6 0-8-3-8-6 5 0 8 2 8 6z" fill="#6fd37a"/><g fill="#ffa8c8"><circle cx="16" cy="6" r="3"/><circle cx="12" cy="9" r="3"/><circle cx="20" cy="9" r="3"/><circle cx="13.500" cy="13" r="3"/><circle cx="18.500" cy="13" r="3"/></g><circle cx="16" cy="10" r="2.500" fill="#ffd84a"/>'),
 summer:sv('<circle cx="16" cy="16" r="6.500" fill="#ffd84a"/><path d="M16 3v3M16 26v3M3 16h3M26 16h3M7 7l2 2M23 23l2 2M25 7l-2 2M7 25l2-2"/>'),
 autumn:sv('<path d="M16 28V13" /><path d="M16 23l-9 1 2-5-5-3 5-2-1-6 5 3 3-7 3 7 5-3-1 6 5 2-5 3 2 5z" fill="#e8823a"/>'),
 winter:sv('<path d="M16 3v26M5 9.500l22 13M27 9.500l-22 13M12.500 5.500L16 9l3.500-3.500M12.500 26.500L16 23l3.500 3.500" stroke="#3f8fc8"/>'),
 rain:sv('<path d="M8 17a5 5 0 0 1 1-9.500 7 7 0 0 1 13 1.500 4.500 4.500 0 0 1 1 8z" fill="#c4d2e4"/><path d="M10 21l-2 5M16 21l-2 5M22 21l-2 5" stroke="#3f8fc8"/>'),
 storm:sv('<path d="M8 16a5 5 0 0 1 1-9.500 7 7 0 0 1 13 1.500 4.500 4.500 0 0 1 1 8z" fill="#8a90a8"/><path d="M17 15l-5 7h4l-2 7 7-9h-4l3-5z" fill="#ffd84a"/>'),
 snow:sv('<circle cx="16" cy="22" r="6.500" fill="#fff"/><circle cx="16" cy="11.500" r="4.800" fill="#fff"/><path d="M11 7.500h10M13 7V3h6v4" fill="#4a4a62"/><path d="M14.500 11v.1M17.500 11v.1M16 20v.1M16 24v.1" stroke-width="2.600"/>'),
 fog:sv('<path d="M5 9h16M9 14h18M4 19h18M10 24h16" stroke="#8a96aa" stroke-width="3.400"/>'),
 wind:sv('<path d="M3 12h16a4 4 0 1 0-4-4M3 17h22a4 4 0 1 1-4 4M3 22h11a3 3 0 1 1-3 3" stroke="#4a8a9a"/>'),
 fish:sv('<path d="M4 16c5-8 14-8 19 0-5 8-14 8-19 0z" fill="#5fc4d8"/><path d="M22 16l7-5v10z" fill="#5fc4d8"/><path d="M9.500 14.500v.1" stroke-width="3"/>'),
 plant:sv('<path d="M16 29c-5-6 4-8 0-14s3-7 0-12M16 20c-6 0-8-3-8-6 5 0 8 2 8 6zM16 15c6 0 8-3 8-6-5 0-8 2-8 6z" fill="#5fc48a"/>'),
 cog:sv('<path d="M14 3h4l.8 3.600 3.200 1.400 3.200-2 2.800 2.800-2 3.200 1.400 3.200 3.600.8v4l-3.600.8-1.400 3.200 2 3.200-2.800 2.800-3.200-2-3.200 1.400-.8 3.600h-4" transform="translate(-1 -2) scale(.95)" fill="none" stroke="none"/><circle cx="16" cy="16" r="8.500" fill="#e0a53a"/><circle cx="16" cy="16" r="3" fill="#fff"/><path d="M16 3v4.500M16 24.500V29M3 16h4.500M24.500 16H29M6.800 6.800L10 10M22 22l3.200 3.200M25.200 6.800L22 10M10 22l-3.200 3.200" stroke-width="3.600"/>'),
 flame:sv('<path d="M16 3c1 6 8 8 8 16a8 8 0 0 1-16 0c0-4 3-5 3-9 3 1 4 3 4.500 5 1-3 1-8 .5-12z" fill="#ff9a3a"/><path d="M16 26a4 4 0 0 1-4-4c0-3 3-4 4-7 2 3 4 4 4 7a4 4 0 0 1-4 4z" fill="#ffe08a"/>'),
 seal:sv('<path d="M11 19l-3 10 5-2 3 3 3-3 5 2-3-10" fill="#e4574a"/><circle cx="16" cy="13" r="9.500" fill="#ffd84a"/><path d="M11.500 13.500l3 3 6-6.500" stroke-width="3"/>')};
const D=()=>{const d=diaryData();return d.k||(d.k={});},stat=()=>profile.pw||{};
DCO.note=k=>{const d=D();if(d[k])return false;d[k]=Date.now();DCO.ch=1;DCO.ct=0;return true;};
DCO.has=k=>!!D()[k];
/* ---- what's looked at now and then: things in the bag, the sky over your head ---- */
DCO.look=()=>{const R=profile.res||{};for(const k in PLATES)if(R[k]>0)DCO.note('dish:'+k);for(const k in VPOT)if(R[k]>0)DCO.note('pot:'+k);
  for(const k in R)if(k[0]==='s'&&k[1]==='d'&&k[2]==='_'&&R[k]>0){const[,c,q]=k.split('_');if(SEED_T[c]){DCO.note('crop:'+c);if(q==='88888888')DCO.note('seed:'+c);}}
  try{const h=ssnHere();if(h&&fp){const s=season(h);if(s)DCO.note('sky:'+s.key);const w=WX.ty,k=w==='shower'||w==='drizzle'?'rain':w==='storm'?'storm':w==='snow'||w==='blizzard'?'snow':w==='fog'?'fog':w==='wind'?'wind':'';if(k)DCO.note('sky:'+k);}}catch(e){}
  if(DCO.ch){DCO.ch=0;saveProfile();}};
const its=(p,o,n,ic)=>Object.keys(o).map(k=>({n:n(o[k],k),ic:ic(k),got:DCO.has(p+':'+k)}));
const SKY=[['spring','Spring'],['summer','Summer'],['autumn','Autumn'],['winter','Winter'],['rain','Rain'],['storm','Thunder'],['snow','Snow'],['fog','Fog'],['wind','Gale']];
DCO.more.nhome=[()=>({g:'Dishes',L:its('dish',PLATES,(p,k)=>p.n||p.name||nameOf(k),k=>k)}),
  ()=>({g:'Potions',L:its('pot',VPOT,p=>p.n,k=>k)}),
  ()=>({g:'Crops',L:its('crop',SEED_T,p=>p[0],k=>k)}),
  ()=>({g:'S+ seeds',L:its('seed',SEED_T,p=>p[0],k=>k)}),
  ()=>({g:'Seasons and weather',L:SKY.map(([k,n])=>({n,ic:I[k],got:DCO.has('sky:'+k)}))})];
DCO.more.atlantis=[()=>{const S=(stat().atlantis||{}).note||{};return{g:'Field journal',L:[...Object.keys(ATX_NB),...Object.keys(ATX_PL).map(k=>'f_'+k)].map(k=>({n:(atxNB(k)||[k])[0],ic:k[1]==='_'?I.plant:I.fish,got:(S[k]||0)===7,part:!!S[k]}))};},
  ()=>{const S=(stat().atlantis||{}).m||{};return{g:'Machines',L:ATX.L.map(m=>({n:m.n,ic:I.cog,got:!!S[m.id]}))};}];
DCO.more.magic=[()=>{const P=profile.mag||{};return{g:'The four towers',L:['Garden Tower','Library','Clock','Observatory'].map((n,i)=>({n,ic:I.flame,got:!!(P.free||P.lit&&P.lit[i])}))};},
  ()=>{const b=(profile.mag||{}).bw||{};return{g:"Zarza's recipes",L:Object.keys(MPOT).map(k=>({n:MPOT[k].n||nameOf(k),ic:k,got:!!b[k]}))};}];
DCO.more.bolon=[()=>({g:'Licences',L:Object.keys(MGR_DEF).map(k=>({n:MGR_DEF[k].job,ic:I.seal,got:!!(profile.bolM&&profile.bolM[k]&&profile.bolM[k].st>=2)}))})];
/* ---- counting ---- */
DCO.order=()=>['nhome','pip','noir','mining','sparta','store','maze','atlantis','bolon','magic','mecharis'];
DCO.name=w=>w==='nhome'?(profile.newHome&&profile.newHome.name||'New Home'):worldName(w);
DCO.groups=w=>{const G=[],A=(stat()[w]&&stat()[w].k||{}).a||{},d=PW.W[w],by={};if(d)for(const a of d.album){const g=a.g||'Collection';if(!by[g])G.push(by[g]={g,w,L:[]});by[g].L.push({n:a.n,ic:a.ic,got:!!A[a.id],r:a.r});}
  for(const f of DCO.more[w]||[])try{const g=f();g.w=w;G.push(g);}catch(e){if(!f.err){f.err=1;console.error('collections',w,e);}}
  for(const g of G){g.m=g.L.length;g.n=g.L.reduce((n,x)=>n+(x.got?1:0),0);}return G;};
/* a section of the book: only what can be found at all (planets nobody can fly to yet don't count) */
const live=id=>{const w=STORY_WORLDS.find(q=>q.id===id);return!w||w.live;};
DCO.sec=s=>{const L=diaryList(s).filter(e=>s!=='p'||live(e.id)),d=diaryData()[s];return[L.filter(e=>d[e.id]).length,L.length];};
DCO.sum=()=>{const t=performance.now();if(DCO.c&&t-DCO.ct<1000&&DCO.ct)return DCO.c;const o={n:0,m:0,W:[],S:{}};
  for(const w of DCO.order()){const G=DCO.groups(w),q={w,G,n:0,m:0};for(const g of G){q.n+=g.n;q.m+=g.m;}o.W.push(q);o.n+=q.n;o.m+=q.m;}
  for(const s of DIARY_SEC)if(s.id!=='k'){const q=DCO.sec(s.id);o.S[s.id]=q;o.n+=q[0];o.m+=q[1];}const a=[ACH.filter(x=>achGot(x.id)).length,ACH.length];o.S.ach=a;o.n+=a[0];o.m+=a[1];DCO.c=o;DCO.ct=t;return o;};
/* how much of a planet you've seen: what it has to collect, and who lives there ('' where there's nothing to count) */
DCO.seen=w=>{let n=0,m=0;for(const g of DCO.groups(w)){n+=g.n;m+=g.m;}const d=diaryData().c;for(const e of diaryCreatures().concat(DCF.people()))if(e.w===w){m++;if(d[e.id])n++;}return m?(n>=m?100:Math.min(99,Math.ceil(n/m*100)))+' % seen':'';};
/* what to do next: the groups you've begun with the least missing, one a planet */
DCO.next=(k=4)=>{const L=[];for(const q of DCO.sum().W){const B=q.G.filter(g=>g.n&&g.n<g.m).sort((a,b)=>(a.m-a.n)/a.m-(b.m-b.n)/b.m)[0];if(B)L.push(B);}return L.sort((a,b)=>(a.m-a.n)-(b.m-b.n)).slice(0,k);};
/* ---- the pages ---- */
DIARY_SEC.push({id:'k',name:'Collections',icon:I.all,col:'#7a4a9a'});DY.sel.k=0;diaryData().k;
{const nav=document.querySelector('#diary .dMarks');nav.insertAdjacentHTML('beforeend',`<button data-s="k" style="--c:#7a4a9a" title="Collections"><span>${I.all}</span><b>Collections</b></button>`);}
const pc=(n,m)=>m?Math.floor(100*n/m):0,bar=(n,m)=>`<i class="dkB"><u style="width:${m?(100*n/m).toFixed(1):0}%"></u></i>`;
/* an icon: at once if it's a drawing, else asked for and filled in */
const icon=x=>{if(typeof x!=='function')return PW.ic(x);let k=DCO.pic.get(x);if(k!==undefined&&typeof k==='string')return k;if(k===undefined){k=DCO.pic.size+1;DCO.pic.set(x,k);DCO.q.push([x,k]);pump();}return`<s data-dq="${k}"></s>`;};
let pt=0;const pump=()=>{if(pt||!DCO.q.length)return;pt=setTimeout(()=>{pt=0;if($('diary').hidden){return;}const[f,k]=DCO.q.shift();let h='';try{h=PW.ic(f());}catch(e){}DCO.pic.set(f,h||PW.IC.crate);document.querySelectorAll(`#diary [data-dq="${k}"]`).forEach(s=>s.outerHTML=DCO.pic.get(f));pump();},45);};
DCO.pump=()=>pump();
/* a planet's picture: its photo once you've been there, else as it's drawn on the map */
const wPic=DCO.wPic=w=>{const p=diaryPic('p',{id:w});return p?`<img src="${p.url}" ${diaryData().p[w]?`data-pk="${p.k}" data-dk="0"`:''} alt="">`:'';};
DCO.left=()=>{const o=DCO.sum(),row=(id,ic,nm,n,m)=>`<button class="dkR${DCO.w===id?' on':''}${n>=m&&m?' full':''}" data-k="${id}"><span>${ic}</span><b>${esc(nm)}</b>${bar(n,m)}<em>${n} / ${m}</em></button>`;
  return`<h2>Collections</h2><p class="dCount">Found ${o.n} of ${o.m}</p><div class="dkL">${row('all',I.all,'Everything',o.n,o.m)}${o.W.map(q=>row(q.w,wPic(q.w),DCO.name(q.w),q.n,q.m)).join('')}</div>`;};
DCO.right=()=>{const o=DCO.sum();if(DCO.w==='all'){const S=o.S,sn=s=>DIARY_SEC.find(x=>x.id===s).name,N=DCO.next();
    return`<div class="dkT"><b>${pc(o.n,o.m)}%</b>${bar(o.n,o.m)}<em>${o.n} / ${o.m}</em></div>${N.length?`<h4>Nearly full</h4><div class="dkN">${N.map(g=>{const x=g.L.find(q=>!q.got);return`<button data-k="${g.w}"><span class="dkM">${icon(x.ic)}</span><b>${esc(g.g)}</b><small>${esc(DCO.name(g.w))}</small><em>${g.m-g.n} missing</em></button>`;}).join('')}</div>`:''}<div class="dkS">${Object.keys(S).map(s=>`<button data-go="${s}"><b>${s==='ach'?'Achievements':sn(s)}</b><em>${S[s][0]} / ${S[s][1]}</em></button>`).join('')}</div>${DCO.miles?DCO.miles():''}`;}
  const q=o.W.find(x=>x.w===DCO.w)||o.W[0],d=PW.W[q.w],b=!!(stat()[q.w]&&stat()[q.w].k);
  return`<div class="dkH">${wPic(q.w)}<div><h3>${esc(DCO.name(q.w))}</h3>${d&&b&&!CREATIVE?`<small>${esc(d.job||'Career')} · ${esc(d.ranks[PW.rank(q.w)-1].n)} · rank ${PW.rank(q.w)} / ${d.ranks.length}</small>`:''}${bar(q.n,q.m)}<em>${q.n} / ${q.m}</em></div></div>
  ${q.G.map(g=>`<section class="dkG${g.n>=g.m?' full':''}"><h4>${esc(g.g)} <em>${g.n} / ${g.m}</em></h4><div>${g.L.map(x=>`<span class="${x.got?'got':x.part?'part':''}${x.r?' rare':''}"><i>${icon(x.ic)}</i><small>${x.got||x.part?esc(x.n):'???'}</small></span>`).join('')}</div></section>`).join('')}`;};
const r0=diaryRender,q0=diaryRight;
diaryRender=function(turn){if(DY.sec!=='k')return r0(turn);const l=$('dLeft'),y=l.scrollTop;document.querySelectorAll('#diary .dMarks button').forEach(b=>b.classList.toggle('on',b.dataset.s==='k'));l.innerHTML=DCO.left();l.scrollTop=turn?0:y;diaryRight();
  if(turn)for(const el of[l,$('dRight')]){el.classList.remove('turn');void el.offsetWidth;el.classList.add('turn');}};
diaryRight=function(){const r=$('dRight');r.classList.toggle('dkP',DY.sec==='k');if(DY.sec!=='k')return q0();const y=DCO.rw===DCO.w?r.scrollTop:0;DCO.rw=DCO.w;r.innerHTML=DCO.right();r.scrollTop=y;pump();};
$('diary').addEventListener('click',e=>{if(DY.sec!=='k')return;const k=e.target.closest('[data-k]'),g=e.target.closest('[data-go]');if(k){DCO.w=k.dataset.k;document.querySelectorAll('#dLeft .dkR').forEach(b=>b.classList.toggle('on',b.dataset.k===DCO.w));diaryRight();cue('tab');}
  else if(g){if(g.dataset.go!=='ach')cue('page');if(g.dataset.go==='ach'){closeDiary();openInv();pinTab('ach');}else{DY.sec=g.dataset.go;diaryRender(true);}}});
const o0=openDiary;openDiary=function(){DCO.ct=0;try{DCO.look();}catch(e){console.error(e);}o0();pump();};
const t0=diaryTick;diaryTick=function(dt){t0(dt);if((DCO.lt-=dt)>0)return;DCO.lt=2;try{DCO.look();}catch(e){if(!DCO.err){DCO.err=1;console.error(e);}}};
}
