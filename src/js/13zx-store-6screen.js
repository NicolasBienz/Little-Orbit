/* ---------- the screen of a storage ----------
   #stPan: right click on a chest, a cabinet … (STO.T), and on the fridge, the crate and the sacks too (12v5 frOpen comes here for STO.scr; the boot and shop shelves keep #frPan). On the left what's in it, on the right the bag; its name on top is a field (rec.stn, STO.NLEN letters: the plate on the thing itself shows it).
   Everything goes through frGo / frIn / frOut (12v5), so clocks of food, single fish and "it's full" are the same as in the fridge. While it's open the picture slides over (camera.setViewOffset), so that the thing itself is seen beside the panel, open.
   stMatch(words, k): what every search field here and in the sorter looks for: the name, and the type (ITEM_KIND, 13zy-sort-0core). */
var stMatch=(q,k)=>{q=q.trim().toLowerCase();if(!q)return true;const t=(nameOf(k)+' '+(ITEM_SUB[k]||'')+' '+(typeof kindName==='function'?kindName(k):'')).toLowerCase();return q.split(/\s+/).every(w=>t.includes(w));};
{const D=document,LENS='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500" fill="#cfeefa" stroke="#14112b" stroke-width="2.200"/><path d="m15.500 15.500 5 5" stroke="#14112b" stroke-width="3.200" stroke-linecap="round"/></svg>';
STO.LENS=LENS;STO.NLEN=18;STO.scr=new Set([...Object.keys(STO.T),'fridge','fcrate','fpallet']);MOUSE_PANELS.push('stPan');
let q='',el=null,sh=0,dr=null;const open=()=>!!(el&&!el.hidden);STO.isOpen=open;
const box=()=>FR_BOX[(frOf(FR.fid)||{}).t]||FR_BOX.stchest;
STO.nameOf=r=>r&&(r.stn||(FR_BOX[r.type]||{}).n||ITEM_BY[r.type]?.name)||'';
/* what stays with him when a whole lot of things goes in: what's on the hotbar */STO.stays=k=>profile.hot.includes(k);
const bagKs=X=>INV.map(x=>x[0]).filter((k,i,L)=>(profile.res[k]||0)>0&&X.ok(k)&&L.indexOf(k)===i);
const build=()=>{el=D.createElement('div');el.id='stPan';el.hidden=true;el.innerHTML=`<div class="stBox" role="dialog" aria-label="Storage"><header><input class="stN" maxlength="${STO.NLEN}" spellcheck="false" autocomplete="off" aria-label="Its name"><label class="stQ">${LENS}<input type="search" placeholder="Search" autocomplete="off" spellcheck="false" aria-label="Search"></label><button class="stX" data-x="1" aria-label="Close">✕</button></header><p class="stP" hidden></p>
  <div class="stC"><section><h3><span class="a"></span><button class="stB" data-all="1">Take all</button></h3><div class="stL in"></div></section><section><h3><span class="b"></span><button class="stB" data-same="1">Put all the same in</button></h3><div class="stL bag"></div></section></div>
  <footer><span>${LMB_ICON}All of it</span><span><kbd class="rc" aria-label="Right click"></kbd>One</span><span><kbd>Shift</kbd>${LMB_ICON}One</span></footer></div>`;D.body.appendChild(el);panCue('stPan','','');
  const nm=el.querySelector('.stN'),se=el.querySelector('.stQ input');
  nm.addEventListener('change',()=>{const r=FR.rec&&FR.rec();if(r)STO.rename(r,nm.value);});
  se.addEventListener('input',()=>{q=se.value;render();});
  el.addEventListener('keydown',e=>{const t=e.target;if(t.tagName!=='INPUT')return;e.stopPropagation();if(e.code==='Enter'||e.code==='NumpadEnter'){t.blur();}else if(e.code==='Escape'){e.preventDefault();if(t===se&&se.value){se.value=q='';render();}else{if(t===nm){const r=FR.rec();nm.value=r&&r.stn||'';}t.blur();frClose();}}});
  el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-x]'))return frClose();if(e.target.closest('[data-all]'))return takeAll();if(e.target.closest('[data-same]'))return putSame();const b=e.target.closest('.frS');if(b&&b.dataset.k)frGo(b.dataset.side,+b.dataset.i,b.dataset.k,e.shiftKey);});
  el.addEventListener('contextmenu',e=>{e.preventDefault();const b=e.target.closest('.frS');if(b&&b.dataset.k)frGo(b.dataset.side,+b.dataset.i,b.dataset.k,true);});
  el.addEventListener('dragstart',e=>{const b=e.target.closest('.frS');if(!b||!b.dataset.k)return e.preventDefault();dr={s:b.dataset.side,i:+b.dataset.i,k:b.dataset.k};e.dataTransfer.setData('text/plain','thing');e.dataTransfer.effectAllowed='move';});
  el.addEventListener('dragover',e=>{if(dr&&e.target.closest('.stL'))e.preventDefault();});el.addEventListener('dragend',()=>dr=null);
  el.addEventListener('drop',e=>{const L=e.target.closest('.stL'),d=dr;dr=null;if(!d||!L)return;e.preventDefault();const inn=L.classList.contains('in'),b=e.target.closest('.frS'),to=inn&&b?+b.dataset.i:-1;
    if(d.s==='F'&&inn){const F=frOf(FR.fid);if(!F||to<0||to===d.i)return;[F.s[to],F.s[d.i]]=[F.s[d.i],F.s[to]];frMoved(1);}else if(d.s==='F'&&!inn||d.s==='B'&&inn)frGo(d.s,d.i,d.k,e.shiftKey,to);});};
STO.rename=(r,v)=>{v=String(v||'').replace(/\s+/g,' ').trim().slice(0,STO.NLEN);if(v===(r.stn||''))return;if(v)r.stn=v;else delete r.stn;save();cue('put');};
const takeAll=()=>{const F=frOf(FR.fid);if(!F)return;frAge(F,Date.now());let n=0,no=0;for(let i=0;i<F.s.length;i++){const s=F.s[i];if(!s||!stMatch(q,s.k))continue;if(isFish(s.k)&&!fishRoom()){no++;continue;}n+=frOut(F,i,Infinity);}if(n)frMoved(n);if(no)toast('Your bag is full');};
const putSame=()=>{const F=frOf(FR.fid);if(!F)return;frAge(F,Date.now());let n=0;for(const s of F.s.slice())if(s&&!STO.stays(s.k)&&stMatch(q,s.k)&&(profile.res[s.k]||0)>0)n+=Math.max(0,frIn(F,s.k,Infinity));if(n)frMoved(n);};
const cell=(side,i,k,n,ms)=>{const h=frSlot(side,i,k,n,ms,1);if(side!=='B'||!k)return h;const j=profile.hot.indexOf(k);return j<0?h:h.replace('</button>',`<kbd class="hk">${j+1}</kbd></button>`);};
const render=()=>{if(!open())return;const F=frOf(FR.fid),r=FR.rec();if(!F||!r)return frClose();freshSync();const X=box(),P=X.pw?powerAt(r):null,n=F.s.filter(Boolean).length,L=bagKs(X),V=L.filter(k=>stMatch(q,k)),foc=D.activeElement&&D.activeElement.closest&&D.activeElement.closest('#stPan .frS'),fk=foc&&[foc.dataset.side,foc.dataset.i];if(P)F.on=P.on?1:0;
  const nm=el.querySelector('.stN');nm.placeholder=X.n;if(D.activeElement!==nm)nm.value=r.stn||'';
  const p=el.querySelector('.stP');p.hidden=!P;if(P){p.className='stP '+(P.on?'on':'off');setHTML(p,`${BOLT_SVG}<span>${powerTxt(P,r.type)}</span>`);}
  setHTML(el.querySelector('.a'),`${esc(X.n)} <em>${n} of ${F.s.length}</em>`);setHTML(el.querySelector('.b'),`${esc(X.mine)} <em>${V.length}</em>`);
  const s=F.s.map((c,i)=>q&&!(c&&stMatch(q,c.k))?'':cell('F',i,c&&c.k,frAll(c),c&&foodOld(c.k)?c.b[0][1]:null)).join('');
  setHTML(el.querySelector('.in'),s||'<p>Nothing found</p>');setHTML(el.querySelector('.bag'),V.length?V.map((k,i)=>cell('B',i,k,profile.res[k],freshLeft(k))).join(''):`<p>${L.length?'Nothing found':esc(X.none)}</p>`);
  el.querySelector('[data-all]').disabled=!F.s.some(c=>c&&stMatch(q,c.k));el.querySelector('[data-same]').disabled=!F.s.some(c=>c&&!STO.stays(c.k)&&stMatch(q,c.k)&&(profile.res[c.k]||0)>0);
  if(fk&&D.activeElement===D.body)el.querySelector(`.frS[data-side="${fk[0]}"][data-i="${fk[1]}"]`)?.focus();};
const mine=r=>!(r.lot&&state.lots[r.lot]&&state.lots[r.lot].npc);
{const f0=frOpen;frOpen=function(x){const r=x.rec;if(!STO.scr.has(r.type))return f0(x);if(!mine(r))return;const F=frMake(r);frAge(F,Date.now());if(!el)build();const X=FR_BOX[r.type];q='';el.querySelector('.stQ input').value='';el.dataset.t=X.pw?'cold':'wood';
  FR.fid=r.fid;FR.v++;FR.rec=()=>{const id=FR.fid;for(const k in state.items)if(state.items[k].fid===id)return state.items[k];return null;};FR.on[r.fid]=X.pw?powerAt(r).on:!X.age;el.hidden=false;keys.clear();try{D.exitPointerLock();}catch(e){}saveProfile();for(const c of el.querySelectorAll('.stL'))c.scrollTop=0;render();};}
{const f0=frRender;frRender=function(){return open()?render():f0();};}
{const f0=frClose;frClose=function(){if(!open())return f0();const nm=el.querySelector('.stN');if(D.activeElement===nm){const r=FR.rec();if(r)STO.rename(r,nm.value);}FR.fid=null;el.hidden=true;canvas.focus();try{if(fp)lockPointer();}catch(e){}};}
addEventListener('keydown',e=>{if(open()&&(e.code==='Escape'||e.code==='KeyE')&&!(e.target&&e.target.tagName==='INPUT')){e.preventDefault();e.stopImmediatePropagation();frClose();}},true);
/* the picture slides to the left of the panel; STO.shift: the sorter's menu wants that too */
STO.want=()=>open()?el.querySelector('.stBox').getBoundingClientRect():null;
let vo=false;const slide=dt=>{const b=STO.want(),W=innerWidth,H=innerHeight,g=b?Math.max(0,(W-b.left)/2/W):0;if(!g&&!vo)return;sh+=(g-sh)*Math.min(1,dt*9);if(!g&&sh<.002){sh=0;vo=false;camera.clearViewOffset();return;}if(!fp||flight){sh=0;vo=false;camera.clearViewOffset();return;}vo=true;camera.setViewOffset(W,H,Math.round(sh*W),0,W,H);};
{const f0=useTick;useTick=function(dt){slide(dt);return f0(dt);};}
}
