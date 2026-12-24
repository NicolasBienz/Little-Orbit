/* ---------- bought plants: what hooks them into the game (kit: 13zx-plants, care: 13zx-plants8). Rebuild after a change: never load this file twice ---------- */
{const f0=seasonTick;seasonTick=function(dt){f0(dt);PLN.tick(dt);PLN.care(dt);};
const g0=fpInteract;fpInteract=function(how){if(how!=='click'&&!dlg&&fp){const q=PLN.look();if(q){PLN.water(q);return;}}return g0(how);};
const u0=updateBpTip0;let k=null,n=0;updateBpTip0=function(el){if(n++%5===0)k=PLN.look();if(k){const S=k.rec.lk&&ITEM_BY[k.rec.type].sty?.by[k.rec.lk.s];el.innerHTML=`<b>${esc((S||ITEM_BY[k.rec.type]).name)}</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>Water it</span></div>`;el.classList.add('on');return;}return u0(el);};}
PLN.menu();
