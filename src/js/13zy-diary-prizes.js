/* ---------- what collecting is good for (13zy-diary-prizes) ----------
   Achievements for all that came after the first planets, and milestones for everything found (DCO.sum().n, 13zy-diary-all).
   An achievement = a row in A: [id, name, what to do, picture, test()]: the test reads what the save holds anyway, so whoever did it before the achievement existed has it at once. Looked at every 5 s, one after the other, never in Creative
   mode; three or more at one time (an old save) are told in one message. A picture = a file of images/ ('dc_hen', 'ic_axe') or 'k:storm' = a drawing of DCO.IC or PW.IC; fetched only when it's shown.
   A milestone = a row in DCP.M: [things found (0 = all), title for the profile, what it opens]. profile.diary.ms {n: when}. An item with lic:'cl2' (clLic) or a style with cl:2 opens with milestone 2; profile.card.title = the title you show (0 none). */
function clLic(n){const m=profile.diary&&profile.diary.ms;return CREATIVE||!!(m&&m[n]);}
var DCP={M:[[25,'Magpie',['Trophy cabinet']],[75,'Collector',['Orbit globe']],[150,'Curator',['Museum case']],[250,'Walking Encyclopedia',['Planet mobile']],[400,'Completionist',['Brass globe','Starry mobile']],[0,'Has Everything, Wants More',['Golden cabinet','Golden globe','Golden mobile']]],i:0,t:3,mt:6};
{const c=(w,k)=>+((PW.S(w).k.c||{})[k]||0),top=w=>PW.rank(w)>=10,rk=w=>PW.rank(w),dk=p=>{const k=diaryData().k||{};let n=0;for(const q in k)if(q.startsWith(p))n++;return n;},beat=w=>!!(profile.beat&&profile.beat[w]),d=()=>diaryData(),
 seen=L=>{const D=d().c;return L.filter(e=>D[e.id]).length;},own=()=>{const T=d().t;return[Object.keys(WPN.W).concat(Object.keys(GUN.L)).filter(k=>T[k]).length,Object.keys(WPN.W).concat(Object.keys(GUN.L)).length];},
 full=(w,g)=>{const q=DCO.groups(w).find(x=>x.g===g);return!!q&&q.m>0&&q.n>=q.m;},car=()=>Object.keys(PW.W),be=w=>{const n=PW.W[w].ranks[9].n;return'Become '+(/^[AEIOU]/.test(n)?'an ':'a ')+n;};
const A=[
 /* home */
 ['hoboom','Home, shattered home','Lose your first planet in style','ic_rkfour',()=>!!profile.homeBoom],
 ['rk10','Cup holders included','Get your rocket to level 10','ic_motors',()=>(profile.level||0)>=MAXLEVEL],
 ['yodel','Free yodel','Let the marmot out of the first-aid kit','ic_fcheese',()=>!!profile.marmot],
 ['dishall','Too many cooks, one hat','Make every dish','ic_f_spaghetti',()=>dk('dish:')>=Object.keys(PLATES).length],
 ['potall','Shaken, stirred, on fire','Brew every potion of your own','ic_vigor',()=>dk('pot:')>=Object.keys(VPOT).length],
 ['seedsp','Straight-S student','Grow an S+ seed','ic_seedbag',()=>dk('seed:')>0],
 ['vivaldi','Vivaldi was right','Be at home in all four seasons','k:autumn',()=>['spring','summer','autumn','winter'].every(k=>DCO.has('sky:'+k))],
 ['weather','Under the weather','Stand in every kind of weather at home','k:storm',()=>['rain','storm','snow','fog','wind'].every(k=>DCO.has('sky:'+k))],
 ['diner50','Table for fifty','Serve 50 guests in your own restaurant','ic_f_burger',()=>Object.values(profile.rst||{}).some(S=>S&&S.tot&&S.tot.served>=50)],
 ['lap','Are we there yet?','Drive a lap in your own car','ic_beetle',()=>Object.keys(profile.laps||{}).length>0],
 ['armed','Dressed for a picnic','Own ten weapons','ic_flamberge',()=>own()[0]>=10],
 ['armall','The museum would like a word','Own every weapon there is','ic_ksword',()=>{const o=own();return o[0]>=o[1];}],
 /* who you met */
 ['folk25','People person','Meet 25 people','dc_mn_cook',()=>seen(DCF.people())>=25],
 ['folkall','You know everyone','Meet everybody there is','dc_me_rivett',()=>{const L=DCF.people();return seen(L)>=L.length;}],
 ['zoo','They were here first','See every creature there is','dc_bo_capybara',()=>{const L=diaryCreatures();return seen(L)>=L.length;}],
 /* the mine */
 ['mnboom','It was open anyway','Set off 25 blasts in the mine','dc_mn_cole',()=>c('mining','blasts')>=25],
 ['mnheart','Heart of stone','Drill down to the Heart','ic_drill',()=>(PW.S('mining').drill||0)>=10],
 ['mntop','Baron of the basement',0,'dc_mn_foreman',()=>top('mining'),'mining'],
 /* the War Zone */
 ['spko','Nobody hurt, everybody wet','Soak 100 soldiers','dc_sp_soldier',()=>c('sparta','ko')>=100],
 ['spchamp','Former champion','Beat the Champion','dc_sp_champ',()=>beat('sparta')],
 ['spfront','Seven out of seven','Win every place on the front','dc_sp_gig',()=>Object.keys(PW.S('sparta').k.c||{}).filter(k=>/^w_/.test(k)).length>=7],
 ['sptop','Little big general',0,'dc_sp_gen',()=>top('sparta'),'sparta'],
 /* the Maze */
 ['mzmimic','That chest bit first','Beat a chest with teeth','dc_mz_purple',()=>c('maze','mimics')>0],
 ['mzred','The drummer quit','Beat the Red Monster','dc_mz_red',()=>beat('maze')],
 ['mzdeep','How deep? Yes.','Reach depth 10 below the Hatch','dc_mz_tuva',()=>(MZRN.S().best||0)>=10],
 ['mztop','I know a short cut',0,'dc_mz_mungo',()=>top('maze'),'maze'],
 /* the city */
 ['stmove','There goes the neighbourhood','Get somebody to move in','dc_st_alien',()=>c('store','moved')>0],
 ['stland','You can see it from here','Finish the Landmark','k:crate',()=>full('store','The Landmark')],
 ['sttop','Skyline with a signature',0,'dc_st_mo',()=>top('store'),'store'],
 /* Bolon */
 ['boshift','Employee of the minute','Work a shift on Bolon','dc_bo_hotel',()=>c('bolon','shifts')>0],
 ['bofive','Would fry again','Work ten five-star shifts','dc_bo_food',()=>c('bolon','five')>=10],
 ['botop','The big plantain',0,'dc_bo_park',()=>top('bolon'),'bolon'],
 /* Lumbra */
 ['mgcast','It was like that already','Cast 100 spells','ic_prayo',()=>c('magic','cast')>=100],
 ['mgduel','Mind the eyebrows','Win a duel','ic_luhat',()=>c('magic','duel')>0],
 ['mgtop','Archmage, size S',0,'dc_lila',()=>top('magic'),'magic'],
 /* Trading Facilities */
 ['trhold','Tetris was a documentary','Pack ten holds','ic_gloves',()=>c('trading','holds')>=10],
 ['trsharp','Read him like a menu','Five sharp deals','ic_fcheese',()=>c('trading','sharp')>=5],
 ['trswap','From spoon to gavel','Swap five times','ic_motors',()=>(PW.S('trading').sw||0)>=5],
 ['trtop','Owner of the queue',0,'ic_robots',()=>top('trading'),'trading'],
 /* Mecharis */
 ['mefirst','Cogito ergo cog','Put up a machine on Mecharis','ic_robots',()=>c('mecharis','machines')>0],
 ['meclock','Quality time','Wind Sprocket up','dc_me_sprocket',()=>c('mecharis','wound')>0],
 ['mederby','Faster than its own wheels','Win the Derby','dc_me_penny',()=>c('mecharis','derby')>0],
 ['metop','All the right bolts',0,'dc_me_rivett',()=>top('mecharis'),'mecharis'],
 /* Inkwell */
 ['nkcase','A dark and inky night','Close a case in Inkwell','k:q',()=>c('noir','solved')>0],
 ['nkfare','Follow that car!','Drive a fare through Inkwell','ic_beetle',()=>c('noir','fares')>0],
 ['nkmag','One for sorrow','Catch the Magpie','dc_nk_cat',()=>c('noir','chases')>0],
 ['nktop','Read all over',0,'k:paper',()=>top('noir'),'noir'],
 /* Pip's farm */
 ['pieggs','Which came first?','Collect 100 eggs with Pip','dc_hen',()=>c('pip','eggs')>=100],
 ['piturnip','It was this big','Pull out a giant turnip','dc_bull',()=>c('pip','turnip')>0],
 ['pitop','Outstanding in the field',0,'dc_cow',()=>top('pip'),'pip'],
 /* Atlantis (more in 13m*) */
 ['attop','Gills not included',0,'dc_at_blubb',()=>top('atlantis'),'atlantis'],
 /* all of them */
 ['jack','Jack of all planets','Reach rank 3 in every career','k:medal',()=>car().every(w=>rk(w)>=3)],
 ['master','Ten jobs, no sleep','Reach the top of every career','k:star',()=>car().every(top)]];
const img=p=>p.startsWith('k:')?`<span class="achI">${DCO.IC[p.slice(2)]||PW.IC[p.slice(2)]}</span>`:`<img class="achI" src="${ASSET.uri(p)}" alt="" draggable="false">`;
for(const[id,name,desc,pic,ok,w]of A){const a={id,name,desc:desc||be(w),ok};Object.defineProperty(a,'icon',{get:()=>img(pic),enumerable:true});ACH.push(a);ACH_BY[id]=a;}
/* Creative earns nothing */
{const a0=achieve;achieve=function(id){return CREATIVE?false:a0(id);};}
/* one look a frame, a round every 5 s; what a round finds is told together */
const L=ACH.filter(a=>a.ok);let got=[];
DCP.round=()=>{const G=got;got=[];if(!G.length)return;if(G.length<3){for(const a of G)achieve(a.id);return;}
  profile.ach=profile.ach||{};const t=Date.now();for(const a of G)profile.ach[a.id]=t;DCO.ct=0;saveProfile();achPop({icon:img('k:medal'),name:G.length+' at once',desc:'For what you have already done'});if(!$('achList').hidden)renderAch();};
/* ---- milestones ---- */
DCP.need=i=>DCP.M[i-1][0]||DCO.sum().m;
DCP.ms=()=>{if(ACH_ON||ACHQ.length)return;/* one message at a time */const D=diaryData(),S=D.ms||(D.ms={}),n=DCO.sum().n,N=[];for(let i=1;i<=DCP.M.length;i++)if(!S[i]&&n>=DCP.need(i)){S[i]=Date.now();N.push(i);}if(!N.length)return;
  const c=profCard(),b=N[N.length-1];if(!c.title||c.title===b-N.length)c.title=b;saveProfile();try{profPushSoon();}catch(e){}
  const items=ITEMS.filter(x=>N.some(i=>x.lic==='cl'+i));for(const x of items)try{iconFor(x);}catch(e){}
  PW.card({t:DCP.M[b-1][1],n:n+' things found',sub:'Title for your profile',gets:N.flatMap(i=>DCP.M[i-1][2]),ic:PW.IC.medal,acc:'#c9a2f2',secs:9,big:1});};
DCP.tick=dt=>{if(CREATIVE||!fp||!state||!profile||flight||intro||CIN.on)return;if(DCP.i<L.length){const a=L[DCP.i++];if(!achGot(a.id))try{if(a.ok())got.push(a);}catch(e){if(!a.err){a.err=1;console.error('achievement',a.id,e);}}if(DCP.i===L.length)DCP.round();return;}
  if((DCP.mt-=dt)<0){DCP.mt=10;DCP.ms();return;}if((DCP.t-=dt)<0){DCP.t=5;DCP.i=0;}};
DCO.miles=()=>{const S=diaryData().ms||{},n=DCO.sum().n;return`<div class="dkMi">${DCP.M.map((m,i)=>{const ok=!!S[i+1],q=DCP.need(i+1);return`<div class="${ok?'got':''}"><b>${q}</b><span><strong>${esc(m[1])}</strong><small>${m[2].map(esc).join(', ')}</small></span><i>${ok?PW.IC.ok:PW.IC.lock}</i></div>`;}).join('')}</div>`;};
/* ---- the title on your profile ---- */
DCP.title=n=>DCP.M[n-1]?DCP.M[n-1][1]:'';
{const p0=profPublic,c0=profClean,r0=profRender,k0=profClick;
 profPublic=function(){const o=p0(),n=profCard().title|0;if(n&&!CREATIVE&&clLic(n))o.ti=n;return o;};
 profClean=function(d,id){const o=c0(d,id);if(o&&d.ti>=1&&d.ti<=DCP.M.length)o.ti=Math.round(d.ti);return o;};
 profRender=function(el,P){r0(el,P);if(P.ti){const s=el.querySelector('.pfHead small');if(s)s.insertAdjacentHTML('beforebegin',`<em class="pfTi">${esc(DCP.title(P.ti))}</em>`);}
  const S=diaryData().ms||{},H=Object.keys(S).map(Number),e=P.me&&!CREATIVE&&H.length&&el.querySelector('.pfEdit .pfNote');if(e)e.insertAdjacentHTML('beforebegin',`<div class="pfRow"><span>Title</span><div class="pfTools"><button data-pti="0" aria-pressed="${!P.ti}">None</button>${H.map(i=>`<button data-pti="${i}" aria-pressed="${P.ti===i}">${esc(DCP.title(i))}</button>`).join('')}</div></div>`);};
 /* before the page's own listener, which reads the button first */
 addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pti]');if(!b)return;const el=b.closest('.pf');if(!el||!el._prof||!el._prof.me)return;profCard().title=+b.dataset.pti||0;sfx('pick');saveProfile();profPushSoon();profRender(el,profMine());},true);}
const t0=diaryTick;diaryTick=function(dt){t0(dt);safe(DCP.tick,dt);};
}
