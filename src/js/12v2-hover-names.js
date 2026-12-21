/* ---------- item names on hover (inventory, storage, hotbar): just the name in cartoon lettering by the pointer, no box ----------
   The slots keep their names in title attributes (also read by screen readers); the first hover moves it to data-tip so the
   browser's own grey tooltip box never shows */
var HNAME={el:null,on:null};
const HNAME_SEL=['#inv','#rinv','#hotbar'].map(p=>`${p} [data-k][title],${p} [data-k][data-tip],${p} [data-i][title],${p} [data-i][data-tip]`).join(',');
function hnameEl(){if(!HNAME.el){const d=document.createElement('div');d.id='hoverName';d.hidden=true;document.body.appendChild(d);HNAME.el=d;}return HNAME.el;}
addEventListener('pointerover',e=>{const t=e.target,el=t&&t.closest?t.closest(HNAME_SEL):null;const H=hnameEl();
  if(!el){H.hidden=true;HNAME.on=null;return;}if(el.hasAttribute('title')){el.dataset.tip=el.getAttribute('title');if(!el.getAttribute('aria-label'))el.setAttribute('aria-label',el.dataset.tip);el.removeAttribute('title');}
  const tx=el.dataset.tip||'';if(!tx||tx==='Empty'){H.hidden=true;HNAME.on=null;return;}H.textContent=tx;H.hidden=false;HNAME.on=el;H.style.left=e.clientX+'px';H.style.top=e.clientY+'px';},true);
addEventListener('pointermove',e=>{if(!HNAME.on)return;if(!HNAME.on.isConnected){HNAME.el.hidden=true;HNAME.on=null;return;}HNAME.el.style.left=e.clientX+'px';HNAME.el.style.top=e.clientY+'px';},true);
addEventListener('pointerdown',()=>{if(HNAME.el){HNAME.el.hidden=true;HNAME.on=null;}},true);
