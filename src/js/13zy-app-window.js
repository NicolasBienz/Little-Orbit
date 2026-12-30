/* ---------- the window of the Windows app ---------- Settings, Graphics: Window = Windowed · Borderless · Fullscreen. Only where the program can do it: window.orbitApp.win (desktop/preload.js, from app 1.1.0 on); a browser has no such row.
   What he chose is kept by the program (desktop/window.js, window.json), not in SET: it must be known before the game is loaded, and F11 and Alt+Enter change it too: onWin tells the row, through showSet, which draws the settings anew. */
if(window.orbitApp&&window.orbitApp.win){
const row=document.createElement('label');row.innerHTML='Window <select id="sWin"><option value="windowed">Windowed</option><option value="borderless">Borderless</option><option value="fullscreen">Fullscreen</option></select>';$('sGfx').closest('label').before(row);
let mode='windowed';{const s0=showSet;showSet=function(){s0.apply(this,arguments);$('sWin').value=mode;};}
$('sWin').onchange=e=>window.orbitApp.win(e.target.value);window.orbitApp.onWin(m=>{mode=m;showSet();});window.orbitApp.win();}
