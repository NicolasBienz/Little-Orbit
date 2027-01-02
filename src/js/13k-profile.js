/* ---------- your profile (13k): a page about you that your friends see ----------
   Tab menu → 👤 Profile shows yours, to edit; Friends (F) → View profile shows Pip's and other players'. The card: a painted
   background you choose (PROF_BGS: the skill branches' planets from portPaint in 12zs, deep space, a sunset), your name (your
   Claude account's, looked up each time, never stored), your level, your profession or two (13j), your character holding a tool
   you own (you pick which; a tool you no longer have isn't shown) and your rocket as you've customized it, drawn live (PFR),
   and one achievement you pin. Its Achievements tab lists every achievement, side by side with yours on someone else's page.
   What others see is published to the shared db as profiles/<your id> (profPublic: rules let everyone who can open the game
   read them and each player write only their own), checked every 20 s and on edits, written only when it changed. Other
   players' pages are cleaned (profClean) before anything of theirs is drawn */
var PROF={names:{},list:null,tab:'main',busy:false,last:'',fails:0,pushT:0,view:null};
var PROF_TOOLS=['axe','pickaxe','drill','hammer','hoe','spear'],PROF_TOOL_NAME={axe:'Axe',pickaxe:'Pickaxe',drill:'Drill',hammer:'Hammer',hoe:'Hoe',spear:'Spear'};
var PROF_BGS=[['space','Deep space'],['home','Home'],['factory','Factory'],['mining','Mining'],['magic','Magic'],['cartoon','Inkwell'],['city','Neon City'],['manage','Main street'],['warzone','War Zone'],['atlantis','Atlantis'],['sunset','Sunset']];
var PROF_BG_URL={},PROF_BG_THUMB={};
function profBgId(b){return PROF_BGS.some(q=>q[0]===b)?b:'home';}
function profBgUrl(b){b=profBgId(b);return PROF_BG_URL[b]||(PROF_BG_URL[b]=portPaint(b,960,400).toDataURL('image/jpeg',.88));}
function profBgThumb(b){b=profBgId(b);return PROF_BG_THUMB[b]||(PROF_BG_THUMB[b]=portPaint(b,144,64).toDataURL('image/jpeg',.85));}
function profToolIcon(k,look){return look?tkIcon(k,look):ICON[k]||'🧰';}
function profCard(){return profile.card||(profile.card={bg:'home',tool:null,pin:null});}
function profOwns(k){return (profile.res[k]||0)>0;}
/* the tool you've chosen to hold, while you still own it */
function profTool(){const k=profCard().tool;return k&&PROF_TOOLS.includes(k)&&profOwns(k)?k:null;}
function profLook(){const C=TOON.cfg,o={};for(const k of['pupil','pupCol','hair','dj','top','hat','cloth','model','lskin','lshoe','hatCol','hatDes','leye'])if(C[k]!=null)o[k]=C[k];return o;}
/* what your friends see (no name: theirs come from their accounts) */
function profPublic(){const c=profCard(),ach={};for(const a of achList())if(achGot(a.id))ach[a.id]=+profile.ach[a.id]||1;
  return{v:1,lv:xpLevel(profile.xp||0).L,rkl:profile.level||0,styles:psStyles(),look:profLook(),rk:rkLook(),kind:rkFixedKind(),bg:profBgId(c.bg),tool:profTool(),pin:c.pin&&achGot(c.pin)?c.pin:null,ach};}
function profMine(){return{...profPublic(),id:uid||'me',me:1};}
async function profPush(){if(CREATIVE||!cloud||!uid||!cloudReady||PROF.busy||PROF.fails>4)return;let d;try{d=profPublic();}catch(e){return;}const js=JSON.stringify(d);if(js===PROF.last)return;
  PROF.busy=true;try{await cloud.doc('profiles/'+uid).set({...d,t:Date.now()});PROF.last=js;PROF.fails=0;}catch(e){PROF.fails++;}PROF.busy=false;}
function profPushSoon(){clearTimeout(PROF.pushT);PROF.pushT=setTimeout(profPush,1500);}
setInterval(()=>{try{profPush();}catch(e){}},20000);
/* someone else's page, as stored: only what the game knows how to draw gets through */
function profClean(d,id){if(!d||typeof d!=='object')return null;const hex=v=>typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v)?v:null,word=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,24}$/.test(v)?v:null,
    num=(v,a,b,df)=>typeof v==='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):df;
  const L=d.look&&typeof d.look==='object'?d.look:{},look={model:'little'};for(const k of['pupil','dj','top','hat','hatDes','leye'])if(word(L[k]))look[k]=L[k];for(const k of['hair','cloth','lskin','lshoe','hatCol','pupCol'])if(hex(L[k]))look[k]=L[k];
  const K=d.rk&&typeof d.rk==='object'?d.rk:{},kinds=['patched','intact','big'],rk={model:kinds.includes(K.model)?K.model:null,body:hex(K.body),paint:hex(K.paint),fin:['matte','metal','gloss'].includes(K.fin)?K.fin:'matte',
    wings:word(K.wings)||'classic',win:word(K.win)||'classic',ant:word(K.ant)||'classic',st:(Array.isArray(K.st)?K.st:[]).slice(0,RK_STK_MAX).filter(q=>q&&RK_STK.includes(q.k)).map(q=>({k:q.k,a:num(q.a,-7,7,0),y:num(q.y,0,4,1),s:num(q.s,.08,.6,.16)}))};
  const ach={};if(d.ach&&typeof d.ach==='object')for(const a of achList())if(d.ach[a.id])ach[a.id]=num(d.ach[a.id],0,1e13,1);
  return{id:String(id||''),lv:Math.round(num(d.lv,1,999,1)),rkl:Math.round(num(d.rkl,0,99,0)),styles:(Array.isArray(d.styles)?d.styles:[]).filter(s=>PS_BY[s]).slice(0,2),look,rk,kind:kinds.includes(d.kind)?d.kind:'intact',
    bg:profBgId(d.bg),tool:PROF_TOOLS.includes(d.tool)?d.tool:null,pin:ACH_BY[d.pin]&&ach[d.pin]?d.pin:null,ach,t:num(d.t,0,1e13,0)};}
/* Pip, the farmer next door (14), has a page too */
function profPip(){return{id:'pip',npc:1,name:FRIEND.name,lv:9,rkl:2,styles:['manager','miner'],look:{model:'classic',shirt:'#3f7fd8',shorts:'#2f5a2a',skin:'#c8946a',hair:'#d9822b',eyeSize:.9,pupil:'dot',hat:'straw'},
  rk:{model:'intact',body:null,paint:'#3f9a4a',fin:'matte',wings:'classic',win:'classic',ant:'classic',st:[{k:'🍀',a:.5,y:1.2,s:.18}]},kind:'intact',bg:'home',tool:null,pin:'outerwild',
  ach:{moon:Date.UTC(2026,8,14),outerwild:Date.UTC(2026,10,2)}};}
async function profLoadList(){if(!cloud){PROF.list=[];return PROF.list;}
  try{const s=await cloud.collection('profiles').get(),L=[];for(const doc of s.docs){if(doc.id===uid)continue;const P=profClean(doc.data(),doc.id);if(P)L.push(P);}L.sort((a,b)=>(b.t||0)-(a.t||0));PROF.list=L.slice(0,40);}catch(e){PROF.list=[];}
  return PROF.list;}
/* names come from the players' accounts, every time they're shown */
async function profNames(ids){ids=[...new Set(ids.filter(id=>id&&id!=='pip'&&id!=='me'))];if(!ids.length)return;
  try{const U=window.claude&&claude.use?await claude.use('user'):null,ps=U&&U.profiles?await U.profiles(ids):null;for(const id of ids)PROF.names[id]=(ps&&ps[id]&&ps[id].name)||'';}catch(e){}}
function profName(P){if(P.npc)return P.name;return PROF.names[P.id]||(P.me?'You':'Someone');}
/* ---- the live picture: your character and your rocket on a little stage, own renderer (like the character preview, 08) ---- */
var PFR={r:null,cv:null,sc:null,cam:null,g:null,toon:null,rk:null,rkFit:false,key:'',raf:0,last:0,t:0,tool:null,shadow:null};
function pfrSetup(){if(PFR.r)return true;const cv=document.createElement('canvas');cv.className='pf3d';cv.setAttribute('aria-hidden','true');
  try{PFR.r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});}catch(e){return false;}PFR.r.setPixelRatio(Math.min(devicePixelRatio||1,1.5));PFR.r.setClearColor(0,0);PFR.cv=cv;
  const sc=new THREE.Scene();sc.add(new THREE.AmbientLight(0xffffff,1.1));const dl=new THREE.DirectionalLight(0xffffff,2);dl.position.set(2,3,4);sc.add(dl);
  PFR.sc=sc;PFR.g=new THREE.Group();sc.add(PFR.g);PFR.cam=new THREE.PerspectiveCamera(30,1.5,.1,60);PFR.cam.position.set(.12,1.12,5.1);PFR.cam.lookAt(.12,1.0,0);
  /* soft round shadows to stand on */
  const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
  PFR.shadow=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false});return true;}
function pfrBlob(x,z,r){const m=new THREE.Mesh(new THREE.CircleGeometry(r,24),PFR.shadow);m.rotation.x=-Math.PI/2;m.position.set(x,.005,z);m.scale.y=.55;return m;}
function pfrSet(P){if(!pfrSetup())return;const key=JSON.stringify([P.look,P.rk,P.kind,P.rkl,!!TOON.tpl]);PFR.tool=P.tool||null;if(key===PFR.key)return;PFR.key=key;
  for(const c of[...PFR.g.children])PFR.g.remove(c);PFR.toon=null;PFR.rk=null;PFR.rkFit=false;
  if(TOON.tpl){const C0=TOON.cfg;TOON.cfg={...C0,...P.look};try{PFR.toon=newToon();}catch(e){PFR.toon=null;}TOON.cfg=C0;
    if(PFR.toon){PFR.toon.root.position.set(-.75,0,.25);PFR.g.add(PFR.toon.root,pfrBlob(-.75,.25,.42));}}
  try{const rk=myRocket({...P.rk,kl:P.rkl||0},P.kind);const w=new THREE.Group();w.add(rk);w.position.set(.95,0,-.35);PFR.g.add(w,pfrBlob(.95,-.35,.72));PFR.rk=w;}catch(e){console.warn('profile rocket',e);}}
/* the rocket model loads in its own time: once it has, stand it on the floor at about twice his height */
function pfrFitRocket(){if(PFR.rkFit||!PFR.rk)return;const b=new THREE.Box3().setFromObject(PFR.rk.children[0]);if(b.isEmpty())return;const h=b.max.y-b.min.y;if(!(h>.2))return;
  const k=2.15/h,R0=PFR.rk.children[0];R0.scale.multiplyScalar(k);R0.position.y-=b.min.y*k;PFR.rkFit=true;}
function pfrDraw(dt){const cv=PFR.cv;if(!cv||!PFR.r)return;PFR.t+=dt;const w=cv.clientWidth|0,h=cv.clientHeight|0;if(!w||!h)return;
  if(PFR.sz!==w+'x'+h){PFR.sz=w+'x'+h;PFR.r.setSize(w,h,false);PFR.cam.aspect=w/h;PFR.cam.updateProjectionMatrix();}
  pfrFitRocket();if(PFR.toon){PFR.toon.root.rotation.y=.35+Math.sin(PFR.t*.6)*.22;toonAnim(PFR.toon,dt,{speed:0,air:false,vy:0,swim:false,wall:0,held:PFR.tool});}
  if(PFR.rk)PFR.rk.rotation.y=-.6+PFR.t*.22;PFR.r.render(PFR.sc,PFR.cam);}
function pfrLoop(){PFR.raf=0;const cv=PFR.cv;if(!cv||!cv.isConnected||!cv.offsetParent)return;PFR.raf=requestAnimationFrame(pfrLoop);const now=performance.now();if(now-PFR.last<30)return;
  const dt=Math.min(.05,(now-PFR.last)/1000);PFR.last=now;try{pfrDraw(dt);}catch(e){console.warn('profile picture',e);}}
function pfrStart(){PFR.last=performance.now();if(!PFR.raf)PFR.raf=requestAnimationFrame(pfrLoop);}
/* ---- the page ---- */
function profStyleChips(P){if(!P.styles.length)return P.me?'<span class="pfNone">No profession yet · pick one in Customize</span>':'<span class="pfNone">No profession yet</span>';
  return P.styles.map(id=>`<span class="pfStyle" style="--ac:${psCol(id)}"><i>${psBadge(id)}</i>${PS_BY[id].name}</span>`).join('');}
function profDate(t){try{return new Date(t).toLocaleDateString();}catch(e){return'';}}
function profAchHTML(P){const me=profile.ach||{},them=P.ach||{},mine=!!P.me,n=o=>ACH.filter(a=>o[a.id]).length,nm=esc(profName(P)),pin=profCard().pin;
  const cell=(o,a)=>o[a.id]?`<span class="pfC got" title="Unlocked ${profDate(o[a.id])}"><i class="tmOk"></i><small>${profDate(o[a.id])}</small></span>`:'<span class="pfC no" title="Not yet"><i class="tmLock"></i></span>';
  let h=mine?`<p class="pfSum">${n(me)} of ${ACH.length} unlocked · pin one to show it on your profile</p>`
    :`<p class="pfSum"><b>${nm}</b> ${n(them)} of ${ACH.length} · <b>You</b> ${n(me)} of ${ACH.length}</p>`;
  h+=`<div class="pfAr pfHd"><span></span><span></span>${mine?'<b>You</b><span></span>':`<b>${nm}</b><b>You</b>`}</div>`;
  for(const a of achList()){const got=mine?me[a.id]:them[a.id]||me[a.id];
    h+=`<div class="pfAr${got?' got':''}"><i>${got?a.icon:'<u class="tmLock"></u>'}</i><div class="pfAt"><b>${esc(a.name)}</b>${a.desc?`<span>${esc(a.desc)}</span>`:''}</div>${mine?cell(me,a):cell(them,a)+cell(me,a)}`
      +(mine?(me[a.id]?`<button class="pfPinB${pin===a.id?' on':''}" data-ppin="${a.id}" aria-pressed="${pin===a.id}">${pin===a.id?'Pinned':'Pin'}</button>`:'<span></span>'):'')+'</div>';}
  return h;}
function profRender(el,P){el.classList.add('pf');const mine=!!P.me,c=profCard(),pin=P.pin&&ACH_BY[P.pin],tool=P.tool;
  el.innerHTML=`<div class="pfTabs" role="tablist"><button role="tab" data-pft="main" aria-selected="${PROF.tab==='main'}">Profile</button><button role="tab" data-pft="ach" aria-selected="${PROF.tab==='ach'}">Achievements</button></div>
    <div class="pfMain"${PROF.tab==='main'?'':' hidden'}>
      <div class="pfCard" style="background-image:url(${profBgUrl(P.bg)})"><div class="pf3dHost"></div>
        <div class="pfInfo"><div class="pfHead"><span class="pfLv" title="Level ${P.lv}">${P.lv}</span><div><b class="pfName"></b><small>Level ${P.lv}${P.rkl?` · rocket level ${P.rkl}`:''}</small></div></div>
          <div class="pfStyles">${profStyleChips(P)}</div>
          ${tool?`<div class="pfHold">${profToolIcon(tool,P.tl)} Holding: ${PROF_TOOL_NAME[tool]}</div>`:''}
          ${pin?`<div class="pfPin"><i>${pin.icon}</i><div><small>Pinned achievement</small><b>${esc(pin.name)}</b>${pin.desc?`<span>${esc(pin.desc)}</span>`:''}</div></div>`:mine?'<div class="pfPin empty">Pin an achievement in the Achievements tab to show it here</div>':''}</div></div>
      ${mine?`<div class="pfEdit"><div class="pfRow"><span>Background</span><div class="pfBgs">${PROF_BGS.map(([id,nm])=>`<button data-pbg="${id}" aria-pressed="${profBgId(c.bg)===id}" title="${nm}"><img src="${profBgThumb(id)}" alt=""><small>${nm}</small></button>`).join('')}</div></div>
        <div class="pfRow"><span>Holding</span><div class="pfTools"><button data-ptool="" aria-pressed="${!profTool()}">Nothing</button>${PROF_TOOLS.filter(profOwns).map(k=>`<button data-ptool="${k}" aria-pressed="${profTool()===k}">${profToolIcon(k)} ${PROF_TOOL_NAME[k]}</button>`).join('')}${PROF_TOOLS.some(profOwns)?'':'<span class="pfNone">Craft or find a tool to hold one here</span>'}</div></div>
        <p class="pfNote">${cloud?'Friends who play Little Orbit can see this page.':'Saved in this browser only: friends will see this page once you play signed in to your Claude account.'}</p></div>`:''}
    </div>
    <div class="pfAch"${PROF.tab==='ach'?'':' hidden'}>${profAchHTML(P)}</div>`;
  el.querySelector('.pfName').textContent=profName(P);
  if(PROF.tab==='main'&&pfrSetup()){el.querySelector('.pf3dHost').appendChild(PFR.cv);pfrSet(P);pfrStart();}
  el._prof=P;}
/* edits to your own page; tabs on any */
function profClick(e){const el=e.currentTarget,P=el._prof;if(!P)return;const t=e.target.closest('button');if(!t)return;
  if(t.dataset.pft){PROF.tab=t.dataset.pft;profRender(el,P.me?profMine():P);return;}
  if(!P.me)return;const c=profCard();
  if(t.dataset.pbg!=null){c.bg=profBgId(t.dataset.pbg);}else if(t.dataset.ptool!=null){c.tool=t.dataset.ptool||null;}else if(t.dataset.ppin){c.pin=c.pin===t.dataset.ppin?null:t.dataset.ppin;}else return;
  cue(t.dataset.ppin!=null?'pin':t.dataset.ptool!=null?'take':'swap');saveProfile();profPushSoon();profRender(el,profMine());}
function profBox(){let el=$('profBox');if(el)return el;el=document.createElement('div');el.id='profBox';el.addEventListener('click',profClick);return el;}
/* your own page, in the Tab menu */
async function profOpenMine(){const el=profBox();$('pinExtra').appendChild(el);el.hidden=false;profRender(el,profMine());if(uid){await profNames([uid]);if(el.isConnected&&!el.hidden)el.querySelector('.pfName').textContent=profName(profMine());}}
{const f0=pinTab;pinTab=function(p){const r=f0.apply(this,arguments);const on=p==='prof';$('pins').classList.toggle('wide',p==='char'||on);const el=$('profBox');if(on)profOpenMine();else if(el)el.hidden=true;return r;};}
/* someone else's page, from Friends */
function profViewEl(){let el=$('profView');if(el)return el;el=document.createElement('section');el.id='profView';el.className='emPage';el.hidden=true;el.setAttribute('role','region');el.setAttribute('aria-label','Profile');
  el.innerHTML='<header><button class="pvX" aria-label="Back"><i></i></button><h3 class="pvT"></h3></header><div class="pvBody"></div>';$('frPage').after(el);/* in the Friends window, in place of its list */
  el.querySelector('.pvX').onclick=profViewClose;el.querySelector('.pvBody').addEventListener('click',profClick);return el;}
async function profView(P){const el=profViewEl(),b=el.querySelector('.pvBody');PROF.view=P;el.hidden=false;try{document.exitPointerLock();}catch(e){}
  const title=()=>{el.querySelector('.pvT').textContent=P.me?'Your profile':`${profName(P)}'s profile`;};title();profRender(b,P);TMN.view();
  await profNames([P.id,uid]);if(PROF.view===P&&!el.hidden){title();b.querySelector('.pfName')&&(b.querySelector('.pfName').textContent=profName(P));}}
function profViewClose(){const el=$('profView');if(el)el.hidden=true;PROF.view=null;try{canvas.focus();}catch(e){}}
addEventListener('keydown',e=>{const el=$('profView');if(e.code==='Escape'&&el&&!el.hidden){e.preventDefault();e.stopImmediatePropagation();profViewClose();}},true);
/* Friends (F): your page, Pip's, and the other players' */
{const f0=renderFriends;renderFriends=function(){const r=f0.apply(this,arguments);const host=$('frBody');if(!host)return r;
  const d=document.createElement('div'),C=document.createElement('div');d.className='frProf';C.className='frPeople';C.append(profFace(profMine()),profFace(profPip()));d.append(C);
  d.insertAdjacentHTML('beforeend',`<div class="frPlayers"><p class="mnote">${cloud?'Looking for other players…':'Other players show up here when you play signed in to your Claude account.'}</p></div>`);
  host.prepend(d);d.addEventListener('click',e=>{const b=e.target.closest('[data-pv]');if(!b)return;const k=b.dataset.pv;if(k==='me')profView(profMine());else if(k==='pip')profView(profPip());else{const P=(PROF.list||[]).find(q=>q.id===k);if(P)profView(P);}});
  if(cloud)profFriendsList(d.querySelector('.frPlayers'));return r;};}
async function profFriendsList(box){const L=await profLoadList();await profNames(L.map(P=>P.id));if(!box.isConnected)return;
  if(!L.length){box.innerHTML='<p class="mnote">No other players yet. When friends play your Little Orbit, their profiles appear here.</p>';return;}
  box.innerHTML='';for(const P of L)box.previousElementSibling.append(profFace(P));}
/* one of them: his portrait (drawn by 13zy-tabmenu, TMN.step), name, level, professions */
function profFace(P){const e=document.createElement('div'),f=document.createElement('span'),n=document.createElement('b'),s=document.createElement('small'),b=document.createElement('button');e.className='frPr';f.className='frFace';f._p=P;n.textContent=profName(P);s.textContent='level '+P.lv+(P.npc||P.me?'':P.styles.map(id=>' · '+PS_BY[id].name).join(''));
  b.dataset.pv=P.me?'me':P.id;b.textContent=P.me?'View your profile':'View profile';e.append(f,n,s,b);return e;}
