/* ---------- item names on hover (inventory, storage, hotbar): just the name in cartoon lettering by the pointer, no box ----------
   The slots keep their names in title attributes (also read by screen readers); the first hover moves it to data-tip so the
   browser's own grey tooltip box never shows */
/* a small line under a name, for any item: ITEM_SUB[key]='...' (12q7b: the poisonous berries). On hover (bag, storage, hotbar), when it is chosen (over the hotbar), and as subTag(key) in the lists that write names out (fridge, city shops, what a recipe costs) */
var ITEM_SUB=ITEM_SUB||{};
var subTag=k=>ITEM_SUB[k]?`<em class="isub">${esc(ITEM_SUB[k])}</em>`:'';
var HNAME={el:null,on:null};
/* which item a slot holds */
function hnameKey(el){const d=el.dataset;if(d.k)return d.k;if(d.i==null)return null;return el.closest('#hotbar')?profile.hot[+d.i]:el.closest('#invBag')?slotGet('G',+d.i):el.closest('#inv')?slotGet('H',+d.i):null;}
const HNAME_SEL=['#inv','#rinv','#hotbar'].map(p=>`${p} [data-k][title],${p} [data-k][data-tip],${p} [data-i][title],${p} [data-i][data-tip]`).join(',');
function hnameEl(){if(!HNAME.el){const d=document.createElement('div');d.id='hoverName';d.hidden=true;document.body.appendChild(d);HNAME.el=d;}return HNAME.el;}
addEventListener('pointerover',e=>{const t=e.target,el=t&&t.closest?t.closest(HNAME_SEL):null;const H=hnameEl();
  if(!el){H.hidden=true;HNAME.on=null;return;}if(el.hasAttribute('title')){el.dataset.tip=el.getAttribute('title');if(!el.getAttribute('aria-label'))el.setAttribute('aria-label',el.dataset.tip);el.removeAttribute('title');}
  const tx=el.dataset.tip||'';if(!tx||tx==='Empty'){H.hidden=true;HNAME.on=null;return;}H.innerHTML=esc(tx)+subTag(hnameKey(el));H.hidden=false;HNAME.on=el;H.style.left=e.clientX+'px';H.style.top=e.clientY+'px';},true);
addEventListener('pointermove',e=>{if(!HNAME.on)return;if(!HNAME.on.isConnected){HNAME.el.hidden=true;HNAME.on=null;return;}HNAME.el.style.left=e.clientX+'px';HNAME.el.style.top=e.clientY+'px';},true);
addEventListener('pointerdown',()=>{if(HNAME.el){HNAME.el.hidden=true;HNAME.on=null;}},true);
{const h0=hotSelect;hotSelect=function(i){h0(i);const k=profile.hot[i],el=$('hotbarName');if(!k)return;if(BRY.n[k])el.textContent+=' · click to eat';if(ITEM_SUB[k])el.insertAdjacentHTML('beforeend',subTag(k));};}
