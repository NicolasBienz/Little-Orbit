/* ---------- right click is the Interact button (the user's wish; E opens the crafting menu) ----------
   A right click sends the key event 'Use' through the page, so everything that waits for Interact (walking, the cockpit, films, panels) listens to
   one code, and it can be bound to a key as well (06b). The left button uses what's in your hand; with an empty slot it's the finger gun (12y).
   In the raised view on a lot the right button also turns the camera: it only counts as a click if the mouse hardly moved. */
const RCL={at:null};
const useSend=t=>window.dispatchEvent(new KeyboardEvent(t,{code:'Use',key:'Use',bubbles:true,cancelable:true}));
function useClick(){keys.delete('Use');useSend('keydown');useSend('keyup');}
/* the left button, walking: a bare hand shoots, unless it's the rocket (its storage), the boss's eye, or someone's talking to you */
function leftUse(){if(dlg||heldItem()||!wgCanShoot())return fpInteract('click');aimCenter();const o=pickObj([groups.items],5);if(o&&state.items[o.userData.key]?.type==='wreck')return fpInteract('rclick');if(typeof bossMelee==='function'&&bossMelee())return;wgHold();}
addEventListener('mouseup',e=>{if(e.button!==2||!RCL.at)return;const a=RCL.at;RCL.at=null;if(fp&&LOTCAM.on&&Math.hypot(e.clientX-a.x,e.clientY-a.y)<6&&performance.now()-a.t<450)useClick();});
/* E: the crafting menu alone, nothing else of the inventory */
function openCraft(){if($('inv').hidden===false)return closeInv();document.body.classList.add('craftonly','invopen');const el=$('inv');el.hidden=false;fpDrag=null;keys.clear();renderInv();craftGridRender();if(!IVP.k){const c=craftList()[0];if(c)craftShow(c.id);}try{document.exitPointerLock();}catch(e){}try{sfx('pick');}catch(e){}}
