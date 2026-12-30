/* ---------- the mouse comes back by itself ----------
   Inventory, crafting, the Esc menu, Diary, skill tree, pins: they let go of the mouse, and after closing them the view stood still until you clicked, and that click was lost (the first swing of a new axe).
   MSBK.on = a panel of MOUSE_PANELS (11) had the mouse. The key or the click that closes it takes the mouse back. The browser doesn't give it back on Esc: then the next key does (MAPX.re, 06b). */
var MSBK={on:false};
{const free=()=>fp&&!intro&&!LOTCAM.on&&!flight&&!scope&&!fp.hs&&!ALS&&!CIN.on&&!(fp.inRocket&&fp.tp),
 look=esc=>{if(mousePanel()){MSBK.on=true;return;}if(!MSBK.on)return;MSBK.on=false;if(!free()||document.pointerLockElement)return;if(!esc)lockPointer();
  setTimeout(()=>{if(free()&&!document.pointerLockElement&&!mousePanel())MAPX.re=true;},esc?0:150);};
 for(const T of['keydown','click'])addEventListener(T,e=>{if(e.repeat)return;if(mousePanel())MSBK.on=true;setTimeout(()=>look(e.code==='Escape'),0);},true);}
