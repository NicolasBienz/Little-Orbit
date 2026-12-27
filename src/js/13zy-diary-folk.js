/* ---------- the Diary: people and creatures of every planet (13zy-diary-folk) ----------
   DCF.def[world] = [{id, n name, job?, c:1 (a creature, else somebody), img (images/dc_<id>.webp) or draw:()=>canvas}] · DCF.at[world] = say=>{...} calls say(id, world point about its middle, what it faces (vector), how big) for everybody who's there now.
   The same list notes who you meet (DCF.tick: within 6 m, or as far as `big` things need) and says where to point the camera for the portraits (tools/diary/portraits.js). What you've met is in profile.diary.c, as ever; ids start with the planet's letters.
   People have a section of their own (h = who): it shares diary.c with the creatures, so nothing in a save moves. Somebody new = a row here, a line in DCF.at if nothing there finds them, and a portrait. */
var DCF={def:{},at:{},t:1};
{const P=(id,n,job)=>({id,n,job}),C=(id,n)=>({id,n,c:1});
DCF.def={
 nhome:[C('hen','Hen'),C('cow','Dairy cow'),C('bull','Highland bull'),C('turkey','Turkey'),C('beehive','Bees')],
 noir:Object.keys(INR_CAST).filter(k=>k!=='slim'&&k!=='newsie').map(k=>({id:'nk_'+k,n:INR_CAST[k].n,job:INR_CAST[k].job,draw:()=>DCF.face(k)})).concat([C('nk_cat','Alley cat'),C('nk_dog','Stray dog')]),
 mining:MCREW.filter(q=>!q.m).map(q=>P('mn_'+q.id,q.n,q.job)),
 sparta:[P('sp_gen','General Nap','General'),P('sp_qm','Quartermaster Sponge','Quartermaster'),P('sp_doc','Doc Plaster','Doctor'),P('sp_gig','Private Giggle','Recruit'),P('sp_arm','Clatter','Armourer'),C('sp_soldier','Soldier'),C('sp_dog','Clay dog'),C('sp_elephant','Jumbronze'),C('sp_champ','The Champion')],
 store:[P('st_mo','Mo Mortar','Foreman'),P('st_alien','Shopkeepers','Market')],
 maze:[P('mz_mungo','Mungo','Camp leader'),P('mz_tuva','Old Tuva','Storyteller'),P('mz_pfennig','Pfennig','Merchant'),C('mz_purple','Purple monster'),...['king','bones','cook','nest','boxer'].map(k=>C('mz_'+k,MBS.D[k].name)),C('mz_red','The Red Monster')],
 atlantis:[P('at_blubb','Commodore Blubb','Explorer'),P('at_gran','Granny Moss','Turtle'),P('at_pico','Pico','Dolphin'),C('at_star','Star whale')],
 bolon:Object.keys(MGR_DEF).map(k=>P('bo_'+k,MGR_DEF[k].n,MGR_DEF[k].job)).concat([['giraffe','Giraffe'],['llama','Llama'],['penguin','Galápagos penguin'],['tortoise','Giant tortoise'],['booby','Blue-footed booby'],['flamingo','Flamingo'],['jaguar','Jaguar'],['capybara','Capybara'],['monkey','Capuchin'],['parrot','Macaw'],['condor','Condor']].map(q=>C('bo_'+q[0],q[1]))),
 trading:[['t0','Trader'],['t1','Trader'],['t2','Trader'],['t3','Trader'],['t4','Trader'],['t5','Trader'],['dolly','Dockmaster'],['auct','Auctioneer'],['cook','Cook'],['officer','Customs']].map(([k,j],i)=>({...P('tp_'+k,TPPN[i],j),draw:()=>trpFace(i)})),
 mecharis:Object.keys(MCCAST).map(k=>P('me_'+k,MCCAST[k].n,(MCCAST[k].kind||'').replace(/^./,c=>c.toUpperCase())))};
const v1=new V3(),v2=new V3(),up=(d,y)=>v1.copy(d).normalize().multiplyScalar(R+y);
DCF.at={
 nhome(say){for(const k in state.items){const r=state.items[k],i=['chicken','cow','bull','turkey','beehive'].indexOf(r.type);if(i<0)continue;const m=objs.items.get(k);if(m)say(['hen','cow','bull','turkey','beehive'][i],m.getWorldPosition(v1).addScaledVector(v2.copy(v1).normalize(),[.32,.85,.85,.42,.6][i]),new V3(0,0,1).transformDirection(m.matrixWorld),[.5,1.35,1.35,.6,.9][i]);}},
 noir(say){for(const k in INK_WHO){const W=INK_WHO[k];if(k==='slim'||k==='newsie'||!W.on||!W.on())continue;const p=W.p();if(p)say('nk_'+(DCF.nk||(DCF.nk=Object.fromEntries(Object.keys(INR_CAST).map(q=>[INR_CAST[q].n.replace(/\W/g,'').toLowerCase(),q]))))[W.n.replace(/\W/g,'').toLowerCase()],v1.copy(p).addScaledVector(v2.copy(p).normalize(),1.2),W.f(),.7);}for(const A of INKA.L)if(A.p)say(A.k==='inkcat'?'nk_cat':'nk_dog',up(A.p,.3),A.f,.5);},
 mining(say){for(const N of MCW.L)if(!N.m&&!N.gone)say('mn_'+N.id,mcV(N.x,N.z,(N.y||0)+.72*N.sc,v1),mcV(N.x+Math.sin(N.a),N.z+Math.cos(N.a),(N.y||0)+.72*N.sc,v2.clone()).sub(v1),.8);},
 sparta(say){for(const E of SP.list){if(E.dead||!E.p)continue;const id=E.folk?'sp_'+E.folk.id:E.role==='dog'?'sp_dog':E.role==='ele'?'sp_elephant':E===SP.boss?'sp_champ':E.friend||E.role&&/cat|tower|chariot/.test(E.role)?'':'sp_soldier';if(id)say(id,up(E.p,id==='sp_champ'?2:id==='sp_elephant'?2.4:1),E.h,id==='sp_champ'?3:id==='sp_elephant'?3.4:.9);}if(SP.boss&&!SP.boss.dead&&SP.boss.p)say('sp_champ',up(SP.boss.p,2),SP.boss.h,3);},
 maze(say){for(const N of MZRN.folk?MZRN.folk():[])DCF.pup(say,['mz_mungo','mz_tuva','mz_pfennig'][N.lk],N);for(const E of MZ.mons)if(!E.dead&&E.p)say('mz_purple',mzWorld(E,v1),E.f,1.1);for(const B of MBS.live)if(!B.dead&&B.on)say('mz_'+B.id,B.root.getWorldPosition(v1).addScaledVector(v2.copy(v1).normalize(),1.6),null,2);if(BOSS.g&&BOSS.g.visible&&BOSS.mode!=='sleep')say('mz_red',bossWorld(0,16,0),null,60);},
 atlantis(say){if(ATXC.P&&ATXC.P.g.visible)DCF.pup(say,'at_blubb',ATXC.P);for(const[id,S,r]of[['at_gran',ATXG.S,2.5],['at_pico',ATXD.S,1.5]])if(S&&S.P)say(id,v1.set(S.P[0],S.P[1],S.P[2]),null,r);if(ATXW.g&&ATXW.g.visible)say('at_star',ATXW.g.getWorldPosition(v1),null,30);},
 bolon(say){for(const N of MGR)say('bo_'+N.mgr,up(N.p,(N.y||0)+1.1),N.f,.7);const F=bolFrame('zoo');for(const k in ZOO.kinds)for(const A of ZOO.kinds[k].L||[])if(A.p)say('bo_'+k,v1.copy(A.p).setLength(A.p.length()+.55*A.sc),v2.copy(F.z).multiplyScalar(Math.cos(A.a)).addScaledVector(F.x,Math.sin(A.a)),1.1*A.sc);},
 trading(say){for(const N of TFK)if(N.p0&&N.g.visible){const i=/^bid/.test(N.id)?'t'+N.kind:N.id;if(!N.hat)say('tp_'+i,v1.copy(N.p0).addScaledVector(N.up,1.2),N.fw,.8);}},
 mecharis(say){for(const k in mcrFolk){const N=mcrFolk[k];if(N.on!==false&&N.p)say('me_'+k,up(N.p,(N.y||0)+1),N.f,1);}},
 store(say){for(const N of NCP.L)if(N.key==='foreman'&&N.p)say('st_mo',up(N.p,(N.y||0)+1.1),N.f,.7);for(const k in state.items)if(state.items[k].type==='cshop'){const m=objs.items.get(k);if(m)say('st_alien',m.getWorldPosition(v1).addScaledVector(v2.copy(v1).normalize(),1),new V3(0,0,1).transformDirection(m.matrixWorld),1);}}};
DCF.face=k=>{const c=document.createElement('canvas');c.width=c.height=256;INRF.draw(c.getContext('2d'),k,'calm',{s:256});return c;};
/* a puppet (13o8) */
DCF.pup=(say,id,Q)=>{if(!id)return;const g=Q.g||Q;g.getWorldPosition(v1);const h=(Q.def&&Q.def.h||1.5)*g.scale.y;say(id,v1.addScaledVector(v2.copy(v1).normalize(),h*.62),new V3(0,0,1).transformDirection(g.matrixWorld),h*.42);};
}
{/* ---- the pages: People and Creatures, planet by planet ---- */
const W0={pip:'pip',slim:'noir',newsie:'noir',monkey:'nhome',alien:'nhome',fish:'nhome',marmot:'nhome'},FOLKS=new Set(['pip','slim','newsie',...['lila','ambrosio','mecha','zarza','musgo','tinta','pendulo','cometa','estrella','snuffer','farolito'].map(k=>'lu_'+k)]);
const c0=diaryCreatures,all=()=>{const L=c0().map(e=>({...e,w:W0[e.id]||'magic',c:FOLKS.has(e.id)?0:1}));for(const w in DCF.def)for(const e of DCF.def[w])L.push({...e,name:e.n,w,img:e.draw?null:'dc_'+e.id});const O=DCO.order();return L.sort((a,b)=>O.indexOf(a.w)-O.indexOf(b.w));};
diaryCreatures=()=>all().filter(e=>e.c);DCF.people=()=>all().filter(e=>!e.c);
/* the tools stand in the sections of the crafting panel */
const l0=diaryList,tools=()=>{const S=CRAFT_SECS.map(s=>s[0]),W=Object.fromEntries(RECIPES.map(r=>[r.id,S.includes(craftSec(r))?craftSec(r):'water']));S.splice(S.indexOf('armour')+1,0,'water');return l0('t').map(e=>({...e,w:W[e.id]})).sort((a,b)=>S.indexOf(a.w)-S.indexOf(b.w));};
diaryList=s=>s==='h'?DCF.people():s==='t'?tools():l0(s);const head=x=>DY.sec==='t'?(CRAFT_SECS.find(s=>s[0]===x.w)||[0,'Water gear'])[1]:DCO.name(x.w);
const d0=diaryData;diaryData=function(){const d=d0();if(!('h'in d))Object.defineProperty(d,'h',{get(){return this.c;},enumerable:false,configurable:true});return d;};
const ic=`<svg viewBox="0 0 32 32" aria-hidden="true"><g stroke="#14112b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M4 29c0-7 5-10 12-10s12 3 12 10z" fill="#ff8f6a"/><circle cx="16" cy="11.500" r="7.500" fill="#ffe0bd"/><path d="M13.500 11v.1M18.500 11v.1" stroke-width="3"/><path d="M13 14.500c2 1.500 4 1.500 6 0" fill="none"/></g></svg>`;
DIARY_SEC.splice(1,0,{id:'h',name:'People',icon:ic,col:'#c4587a'});DY.sel.h=0;
document.querySelector('#diary .dMarks button[data-s="p"]').insertAdjacentHTML('afterend',`<button data-s="h" style="--c:#c4587a" title="People"><span>${ic}</span><b>People</b></button>`);
/* weapons, guns, ammunition: their pictures from the bag */
const ico=id=>new Promise(ok=>ASSET.when('ic_'+id,u=>{if(!u)return ok(null);const m=new Image();m.onload=()=>ok(diaryCanvas(x=>{const k=236/Math.max(m.width,m.height);x.drawImage(m,128-m.width*k/2,128-m.height*k/2,m.width*k,m.height*k);}));m.onerror=()=>ok(null);m.src=u;}));
/* nothing is drawn while the page opens: a tool's model is built in the queue (12t, one at a time), what can't be held shows its picture from the bag; portraits and drawn faces come 5 ms at a time */
const PQ=[],PK=new Set();let pt=0;const pump=()=>{pt=0;const t=performance.now();while(PQ.length&&performance.now()-t<5){const[k,f]=PQ.shift();PK.delete(k);let P=null;try{P=DY.pics[k]=diaryPicOf(f());}catch(e){console.warn('diary picture',k,e);continue;}for(const im of document.querySelectorAll('#diary img[data-pk="'+k+'"]'))im.src=im.dataset.dk==='1'?P.dark:P.url;}if(PQ.length)pt=setTimeout(pump,16);};
const wait=k=>({k,url:DIARY_BLANK,dark:DIARY_BLANK,pending:1}),armour=id=>/^ar[a-z]/.test(id);
const p0=diaryPic;diaryPic=function(s,e){if(s==='t'&&!OGD[e.id]){const k='t:'+e.id;if(DY.pics[k])return Object.assign({k},DY.pics[k]);const pic=ASSET.has('img/ic_'+e.id);
    diaryQueue(k,()=>{if(pic&&armour(e.id))return ico(e.id);const m=tkDiary(e.id);return m?diaryShot(m,m.userData.dv||{yaw:.9,roll:-.75,pitch:.05}):pic?ico(e.id):null;});return wait(k);}
  if(s!=='h'&&s!=='c')return p0(s,e);if(typeof e.draw!=='function')return p0('c',e);const k='c:'+e.id;if(DY.pics[k])return Object.assign({k},DY.pics[k]);if(!PK.has(k)){PK.add(k);PQ.push([k,e.draw]);if(!pt)pt=setTimeout(pump,16);}return wait(k);};
const mine=()=>DY.sec==='h'||DY.sec==='c',r0=diaryRender,q0=diaryRight;
diaryRender=function(turn){if(!mine()&&DY.sec!=='t')return r0(turn);const s=DY.sec,L=diaryList(s),d=diaryData()[s],sec=DIARY_SEC.find(x=>x.id===s),l=$('dLeft'),y=l.scrollTop;DY.sel[s]=Math.min(DY.sel[s],L.length-1);
  document.querySelectorAll('#diary .dMarks button').forEach(b=>b.classList.toggle('on',b.dataset.s===s));let h=`<h2>${sec.name}</h2><p class="dCount">Found ${L.filter(e=>d[e.id]).length} of ${L.length}</p>`,w='';
  L.forEach((x,i)=>{if(x.w!==w){const G=L.filter(q=>q.w===x.w);h+=`${w?'</div>':''}<h4 class="dkW">${esc(head(x))}<em>${G.filter(q=>d[q.id]).length} / ${G.length}</em></h4><div class="dGrid">`;w=x.w;}const ok=!!d[x.id],p=diaryPic(s,x);
    h+=`<button class="dCard${ok?'':' lock'}${i===DY.sel[s]?' on':''}" data-i="${i}">${p?`<img src="${ok?p.url:p.dark}" data-pk="${p.k}" data-dk="${ok?0:1}" alt="">`:'<i>?</i>'}<span>${ok?esc(x.name):'???'}</span></button>`;});l.innerHTML=h+'</div>';l.scrollTop=turn?0:y;diaryRight();
  if(turn)for(const el of[l,$('dRight')]){el.classList.remove('turn');void el.offsetWidth;el.classList.add('turn');}};
diaryRight=function(){if(!mine())return q0();const s=DY.sec,e=diaryList(s)[DY.sel[s]],t=diaryData().c[e.id],p=diaryPic(s,e),r=$('dRight');r.classList.remove('dkP');
  const at=`<p class="dkAt">${DCO.wPic(e.w)}<b>${esc(DCO.name(e.w))}</b></p>`,pic=`<div class="dPic${t?'':' lock'}">${p?`<img src="${t?p.url:p.dark}" data-pk="${p.k}" data-dk="${t?0:1}" alt="">`:'<i>?</i>'}</div>`;
  r.innerHTML=t?`${pic}<h3>${esc(e.name)}</h3>${e.job?`<p class="dkJ">${esc(e.job)}</p>`:''}${at}${e.desc?`<p>${esc(typeof e.desc==='function'?e.desc():e.desc)}</p>`:''}<p class="dWhen">First ${s==='h'?'met':'seen'} ${new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})}</p>`:`${pic}<h3>???</h3>${at}`;};
/* ---- who you meet: twice a second, one at a time, nobody in a film ---- */
DCF.tick=dt=>{if((DCF.t-=dt)>0)return;DCF.t=.5;if(!fp||!state||flight||dlg&&!/^bol_|^mec_/.test(dlg.id||'')||fp.inRocket||CIN.on)return;const w=here()==='home'?'nhome':here(),f=DCF.at[w];if(!f)return;const d=diaryData().c,me=_dfA.copy(fp.p).multiplyScalar(R+(fp.y||0)+1);let id=null;
  f((q,p,a,r)=>{if(!id&&q&&!d[q]&&p.distanceTo(me)<5+r*2.2&&DCF.def[w].some(e=>e.id===q))id=q;});if(!id)return;d[id]=Date.now();DCO.ct=0;saveProfile();DCF.t=2;const e=DCF.def[w].find(q=>q.id===id);if(!$('diary').hidden)diaryRender();toast(`📔 New in your Diary: ${e.n} · press J`);};
const _dfA=new V3(),t0=diaryTick;diaryTick=function(dt){t0(dt);safe(DCF.tick,dt);};
}
