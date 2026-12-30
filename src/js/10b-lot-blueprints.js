/* ---------- blueprints: whole lots you keep ----------
   A lot's menu → Copy blueprint saves the lot with everything on it; Build → Structure → Blueprints shows them (photo, name, cost) to place on any planet, rename or delete. At most BPR_MAX.
   They belong to the player, not to a planet or a game: normal and creative mode see the same ones (SAME, 00). Placing is a paste (tool 'paste', clipPlan/applyPaste in 10), so it costs what
   building it would (clipNeed), and what you haven't unlocked keeps it from being placed (clipLocked).
   Saved: 'neon-orbit-bprints' = the list [{id,name,w,h,n things,at made,ed changed,up in the account}], 'neon-orbit-bprint-<id>' = {clip,pic}. In the account a document each, bp-<id> {m: list entry, d: the rest}
   (bprCloud merges both ways; one that was in the account and isn't any more was deleted on another device). */
const BPR_MAX=50,BPR_KEY='neon-orbit-bprints';var BPR={list:null,cl:{},ren:null,seen:false};
const bprList=()=>BPR.list||(BPR.list=(L=>Array.isArray(L)?L.filter(b=>b&&b.id):[])(STORE.get(BPR_KEY,[]))),bprKeep=()=>STORE.set(BPR_KEY,bprList()),bprPath=id=>`data/users/${uid}/bp-${id}`;
function bprData(id){const D=STORE.get('neon-orbit-bprint-'+id);if(D&&D.clip){wlRenew(D.clip);return D;}try{const c=BPR.cl[id],o=c?JSON.parse(c.d):null;if(o)wlRenew(o.clip);return o;}catch(e){return null;}}
function bprSend(b){if(!BPR.seen||!cloud||!uid)return;const D=bprData(b.id);if(!D)return;const at=bprPath(b.id),{up,...m}=b,doc={m:JSON.stringify(m),d:JSON.stringify(D)};
  writeChain=writeChain.then(()=>cloud.doc(at).set(doc)).then(()=>{b.up=1;bprKeep();}).catch(()=>{});}
function bprCloud(docs,cached){const C={};for(const d of docs)if(d.id.startsWith('bp-'))try{const v=d.data();C[d.id.slice(3)]={m:JSON.parse(v.m),d:v.d};}catch(e){}
  BPR.cl=C;if(cached)return;const first=!BPR.seen;BPR.seen=true;let L=bprList(),ch=false;
  for(const id in C){const m=C[id].m,b=L.find(x=>x.id===id);if(b){if(!b.up){b.up=1;ch=true;}if((m.ed||0)>(b.ed||0)){Object.assign(b,m);ch=true;}else if(first&&(b.ed||0)>(m.ed||0))bprSend(b);}
    else{L.push({...m,id,up:1});ch=true;try{STORE.put('neon-orbit-bprint-'+id,C[id].d,true);}catch(e){}}}
  const gone=L.filter(b=>b.up&&!C[b.id]);if(gone.length){ch=true;for(const b of gone)STORE.del('neon-orbit-bprint-'+b.id);BPR.list=L=L.filter(b=>!gone.includes(b));}
  if(first)for(const b of L)if(!b.up)bprSend(b);if(ch){L.sort((a,b)=>b.at-a.at);bprKeep();bprRender();}}
/* a photo of a lot as it stands: only its own things, on nothing, in daylight */
function bprPhoto(id){const F=LF.get(id),L=state.lots[id];if(!F)return'';const roots=[objs.lots.get(id)];for(const k of['walls','floors','items'])for(const key in state[k])if(state[k][key].lot===id)roots.push(objs[k].get(key));
  const c=lp(F,F.w/2,F.h/2,.6),up=c.clone().normalize(),dir=lp(F,F.w/2+.62,F.h/2+1,0).sub(lp(F,F.w/2,F.h/2,0)).normalize().addScaledVector(up,.95).normalize();
  const vis=[],G=roots.filter(Boolean),hi=G.reduce((m,o)=>{const b=new THREE.Box3().setFromObject(o),q=new V3();for(let i=0;i<8;i++){q.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z);const h=q.dot(up)-R;if(h>m&&h<30)m=h;}return m;},.5);
  for(const o of G)o.traverse(x=>x.layers.enable(DIARY_L));for(const o of G){vis.push([o,o.visible]);o.visible=true;}
  try{const cv=diaryShoot({c:c.addScaledVector(up,Math.max(0,hi/2-.8)),dir,up,rb:lp(F,0,0,0).distanceTo(lp(F,F.w,F.h,0))*.47+hi*.2});const k=document.createElement('canvas');k.width=k.height=224;k.getContext('2d').drawImage(cv,0,0,224,224);return k.toDataURL('image/webp',.8);}
  catch(e){console.warn('blueprint photo',e);return'';}finally{for(const[o,v]of vis)o.visible=v;for(const o of G)o.traverse(x=>x.layers.disable(DIARY_L));}}
function bprCopy(id){const L=state.lots[id];if(!L)return;const B=bprList();if(B.length>=BPR_MAX){toast(`${BPR_MAX} blueprints is the most · delete one first`);bprOpen();return;}
  const c=makeClip({c:new V3(...L.c)},{lots:[id],items:[]}),S=c.lots[0].src;for(const it of S.items){delete it.fid;delete it.srt;delete it.bp;}
  let n=1;while(B.some(b=>b.name==='Lot '+n))n++;const now=Date.now(),b={id:now.toString(36)+Math.random().toString(36).slice(2,6),name:'Lot '+n,w:L.w,h:L.h,n:S.walls.length+S.floors.length+S.items.length,at:now,ed:now};
  B.unshift(b);const txt=JSON.stringify({clip:c,pic:bprPhoto(id)}),acc=!!(cloud&&uid&&BPR.seen);let ok=STORE.put('neon-orbit-bprint-'+b.id,txt,acc);if(!ok&&acc){/* no room in this browser: your account keeps it */BPR.cl[b.id]={m:b,d:txt};ok=true;}
  if(!(ok&&bprKeep())){STORE.del('neon-orbit-bprint-'+b.id);BPR.list=B.filter(x=>x!==b);bprKeep();return;}
  bprSend(b);cue('copy');toast(`${b.name} saved · ${B.length} of ${BPR_MAX} in Structure › Blueprints`,true);}
function bprDel(id){const b=bprList().find(x=>x.id===id);if(!b)return;BPR.list=bprList().filter(x=>x!==b);STORE.del('neon-orbit-bprint-'+id);bprKeep();if(cloud&&uid){const at=bprPath(id);writeChain=writeChain.then(()=>cloud.doc(at).delete()).catch(()=>{});}bprRender();}
function bprPlace(id){const D=bprData(id);if(!D)return toast('This blueprint can’t be read just now');if(fp)return;const no=clipLocked(D.clip);if(no.length)return toast(`Not unlocked yet: ${no.slice(0,3).join(', ')}${no.length>3?` and ${no.length-3} more`:''}`);
  clip=D.clip;pasteRot=0;hoverKey='~';bprClose();if(lvl)setLvl(0,true);setTool('paste');renderTray();toast(`Click open ground to place it · R turns it · ${clipTxt()}`,true);}
function bprEl(){let el=$('bprints');if(el)return el;el=document.createElement('section');el.id='bprints';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-label','Blueprints');document.body.appendChild(el);
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===el||b&&b.dataset.x){bprClose();return;}if(!b)return;const id=b.closest('[data-id]').dataset.id;
    if(b.dataset.go)bprPlace(id);else if(b.dataset.del){if(armed2(b,'Delete?'))bprDel(id);}});
  el.addEventListener('change',e=>{const i=e.target.closest('input');if(!i)return;const b=bprList().find(x=>x.id===i.closest('[data-id]').dataset.id),v=i.value.trim().slice(0,28);if(!b)return;if(!v){i.value=b.name;return;}b.name=v;b.ed=Date.now();bprKeep();bprSend(b);});
  for(const t of['keydown','keyup'])el.addEventListener(t,e=>{if(e.code==='Escape'){if(t==='keydown'){e.preventDefault();bprClose();}}else if(e.target.tagName==='INPUT'&&e.code==='Enter'&&t==='keydown')e.target.blur();e.stopPropagation();});return el;}
function bprRender(){const el=$('bprints');if(!el||el.hidden)return;const L=bprList();
  el.innerHTML=`<div class="bprBox"><header><h2>Blueprints</h2><span>${L.length} / ${BPR_MAX}</span><button data-x="1" aria-label="Close">✕</button></header>${L.length?`<div class="bprG">${L.map(b=>{const D=bprData(b.id);
    return`<article data-id="${esc(b.id)}"><div class="bprP">${D&&/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(D.pic||'')?`<img src="${D.pic}" alt="">`:''}</div><input value="${esc(b.name)}" maxlength="28" aria-label="Name" spellcheck="false"><small>${+b.w||0} × ${+b.h||0} · ${+b.n||0} pieces</small><small class="c">${D?esc(clipTxt(D.clip)):''}</small><div class="r"><button class="pri" data-go="1">Place</button><button data-del="1">Delete</button></div></article>`;}).join('')}</div>`
    :'<p>Click a lot, then Copy blueprint.</p>'}</div>`;}
function bprOpen(){closePop();const el=bprEl();el.hidden=false;bprRender();const f=el.querySelector('.pri,button');if(f)f.focus();}
function bprClose(){const el=$('bprints');if(el)el.hidden=true;canvas.focus();}
addEventListener('keydown',e=>{const el=$('bprints');if(el&&!el.hidden&&e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();bprClose();}},true);
