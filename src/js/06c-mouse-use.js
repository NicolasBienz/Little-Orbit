/* ---------- right click is the Interact button (the user's wish; E opens the crafting menu) ----------
   A right click sends the key event 'Use' through the page, so everything that waits for Interact (walking, the cockpit, films, panels) listens to
   one code, and it can be bound to a key as well (06b). The left button uses what's in your hand; with an empty slot it's the finger gun (12y).
   In the raised view on a lot the right button also turns the camera: it only counts as a click if the mouse hardly moved. */
const RCL={at:null};
/* from the page's body, like a real key: sent to window itself, Chrome runs listeners in the order they were added, and a panel that closes on 'Use' closed in the very click that opened it */
const useSend=t=>(document.body||window).dispatchEvent(new KeyboardEvent(t,{code:'Use',key:'Use',bubbles:true,cancelable:true}));
function useClick(){keys.delete('Use');useSend('keydown');useSend('keyup');}
/* the left button, walking: a bare hand shoots, unless it's the boss's eye, or someone's talking to you */
function leftUse(){if(dlg||heldItem()||!wgCanShoot())return fpInteract('click');if(typeof bossMelee==='function'&&bossMelee())return;wgHold();}
addEventListener('mouseup',e=>{if(e.button!==2||!RCL.at)return;const a=RCL.at;RCL.at=null;if(fp&&LOTCAM.on&&Math.hypot(e.clientX-a.x,e.clientY-a.y)<6&&performance.now()-a.t<450)useClick();});
/* E: the crafting menu alone, nothing else of the inventory */
function openCraft(){if($('inv').hidden===false)return closeInv();document.body.classList.add('craftonly','invopen');const el=$('inv');el.hidden=false;fpDrag=null;keys.clear();renderInv();if(!IVP.k){const c=craftList()[0];if(c)craftShow(c.id);}/* what's picked must be in sight */const on=el.querySelector('#invCraft .cIcon.on');if(on)on.scrollIntoView({block:'nearest'});try{document.exitPointerLock();}catch(e){}try{sfx('pick');}catch(e){}}
