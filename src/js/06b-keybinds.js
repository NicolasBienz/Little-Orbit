/* ---- Key bindings (Esc menu → Controls) ----
   The game's code checks keys by their default codes (e.code==='KeyE', keys.has('ShiftLeft') ...). Rather than change
   every check, a capture listener on window (registered here, before any other) rewrites each key event's code: the key
   the player bound to an action reports that action's default code, and an action's own default keys report 'Unbound'
   once it has moved elsewhere. Typing in text fields is left alone. Bindings live in SET.keys {action: code} (only the
   ones that differ from the defaults). A key used in walking and in the planet editor (E, C, W A S D) is one binding. */
const KB_ACTIONS=[
  /* [id, section, name, default codes (the first is the one checks use; the rest are alternates)] */
  ['fwd','walk','Move forward',['KeyW']],['left','walk','Move left',['KeyA']],['back','walk','Move back',['KeyS']],['right','walk','Move right',['KeyD']],
  ['run','walk','Run',['ShiftLeft','ShiftRight']],['jump','walk','Jump · swim up',['Space']],['roll'/* its old name in the saves */,'walk','Dive',['ControlLeft','ControlRight']],
  ['use','walk','Interact',['Use']],['craft','walk','Crafting',['KeyE']],['dash','walk','Dash',['AltLeft']],['dive','walk','Crouch · slide · dive',['KeyC']],['inv','walk','Inventory',['KeyI']],['diary','walk','Diary',['KeyJ']],
  ['skills','walk','Skill tree',['KeyK']],['map','walk','Big map',['KeyM']],['pins','walk','Map pins',['Tab']],['friends','walk','Friends',['KeyF']],
  ['view','walk','First / third person',['KeyP']],['lotv','walk','Raised view on lots',['KeyL']],['scope','walk','Telescope',['KeyT']],['emote','walk','Emote',['KeyY']],['carry','walk','Pick up · put down a companion',['KeyX']],['stay','walk','Tell a companion to stay',['KeyN']],['crop','walk','Crop: autosell or inventory',['KeyU']],['edit','walk','Planet editor',['KeyB']],
  ['camL','edit','Turn camera left',['KeyQ']],['camR','edit','Turn camera right',['KeyE']],['rot','edit','Turn what you place',['KeyR']],
  ['lvlU','edit','Level up',['PageUp']],['lvlD','edit','Level down',['PageDown']],['cut','edit','Next wall view',['KeyC']],['walls','edit','Walls up',['KeyV']],['grid','edit','Grid',['KeyG']]];
/* actions that share one key between walking and the editor: the editor row just shows the walking binding */
const KB_SAME={camR:'craft',cut:'dive'};
/* things that can't be rebound (mouse, menu, number keys, shortcuts), shown as they are */
const KB_FIXED={walk:[['Look around','Mouse'],['Use what you hold','Left click'],['Finger gun','Left click, empty slot'],['Drop a map pin','Middle click'],['Hotbar slot','1 – 6 · Wheel'],['Menu','Esc']],
  edit:[['Move around','Left drag'],['Orbit and tilt','Right drag'],['Zoom','Wheel'],['Fly there','Double click'],['Drop a map pin','Middle click'],['Tools','1 – 6'],['Undo · Redo','Ctrl Z · Ctrl Y'],['Cancel · menu','Esc']]};
const KB_LOCK=new Set(['Escape','MetaLeft','MetaRight','AltRight','ContextMenu','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','F5','F11','F12']);
const KB={map:new Map(),cap:null,names:null};
function kbBind(id){const a=KB_ACTIONS.find(x=>x[0]===id);return (SET.keys&&SET.keys[id])||a[3][0];}
function kbRebuild(){KB.map.clear();const dflt=new Map();
  for(const a of KB_ACTIONS){if(KB_SAME[a[0]])continue;const b=kbBind(a[0]);if(b!==a[3][0])for(const d of a[3])dflt.set(d,'Unbound');}
  for(const a of KB_ACTIONS){if(KB_SAME[a[0]])continue;const b=kbBind(a[0]);if(b!==a[3][0])KB.map.set(b,a[3][0]);}
  for(const[d,v]of dflt)if(!KB.map.has(d))KB.map.set(d,v);}
/* the name printed on a key: the player's own keyboard layout when the browser tells us (a Swiss or French keyboard has
   Z and Y or A and Q swapped), else a name made from the code */
function kbName(code){if(!code)return '—';if(KB.names&&KB.names.has(code)){const n=KB.names.get(code);if(n&&n.trim())return n.length===1?n.toUpperCase():n;}
  const N={Use:'Right click',Space:'Space',ShiftLeft:'Shift',ShiftRight:'Right Shift',ControlLeft:'Ctrl',ControlRight:'Right Ctrl',AltLeft:'Left Alt',Tab:'Tab',Enter:'Enter',Backspace:'Backspace',
    CapsLock:'Caps Lock',PageUp:'Page Up',PageDown:'Page Down',Home:'Home',End:'End',Insert:'Insert',Delete:'Delete',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',
    BracketLeft:'[',BracketRight:']',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`',IntlBackslash:'<'};
  if(N[code])return N[code];let m=/^Key(.)$/.exec(code);if(m)return m[1];m=/^Digit(.)$/.exec(code);if(m)return m[1];m=/^Numpad(.+)$/.exec(code);if(m)return 'Num '+m[1];return code;}
try{navigator.keyboard?.getLayoutMap?.().then(m=>{KB.names=m;if(!$('ctl')?.hidden)kbRender();}).catch(()=>{});}catch(e){}
/* every key event passes through here first */
function kbRemap(e){if(!KB.built){KB.built=1;kbRebuild();}
  if(KB.cap){if($('menuWrap').hidden||$('ctl').hidden)KB.cap=null;else{kbCapture(e);return;}}
  const t=e.target;if(t&&t.closest&&t.closest('input,textarea,select,[contenteditable="true"]'))return;
  if(!KB.map.size)return;const v=KB.map.get(e.code);if(v==null)return;e.raw=e.code;/* the key itself */try{Object.defineProperty(e,'code',{value:v,configurable:true});}catch(er){}}
addEventListener('keydown',kbRemap,true);addEventListener('keyup',kbRemap,true);
/* A game whose controls are letters gets each key before every other listener: keysFirst(h), h(e) for keydown and keyup. h looks whether its game is on, and calls e.stopImmediatePropagation() for what it takes.
   (Listeners run in the order they were made: the skill tree's K used to open over a song.) Not while a choice or the skill tree is up. */
const KEYS1=[];function keysFirst(h){KEYS1.push(h);}
/* keysHold(on): while on() is true the keys that open a menu do nothing (E crafting, I, J, K, F, T, N): for games against the clock, where a slip beside W would cover everything. Esc always works. but 'N' = these keys stay as they are */
function keysHold(on,but=''){keysFirst(e=>{if(e.type==='keydown'&&!e.ctrlKey&&!e.metaKey&&/^Key[EIJKFTN]$/.test(e.code)&&!but.includes(e.code[3])&&on()){e.preventDefault();e.stopImmediatePropagation();}});}
for(const T of['keydown','keyup'])addEventListener(T,e=>{if(!KEYS1.length||[$('pwPick'),$('skills')].some(q=>q&&!q.hidden))return;let done=false;const s0=e.stopImmediatePropagation;e.stopImmediatePropagation=function(){done=true;s0.call(e);};for(const h of KEYS1){h(e);if(done)return;}},true);
/* waiting for the new key: Esc cancels, a key used by another action swaps with it */
function kbCapture(e){e.preventDefault();e.stopImmediatePropagation();if(e.type!=='keydown')return;const id=KB.cap;KB.cap=null;const c=e.code;
  if(c==='Escape'||!c){kbRender();return;}
  if(KB_LOCK.has(c)){toast(kbName(c)+" can't be bound");kbRender();return;}
  const old=kbBind(id);SET.keys=SET.keys||{};
  for(const a of KB_ACTIONS){if(a[0]===id||KB_SAME[a[0]])continue;if(kbBind(a[0])===c)kbSet(a[0],old);}
  kbSet(id,c);saveSet();kbRebuild();kbRender();try{cue('tap');}catch(er){}}
function kbSet(id,c){const a=KB_ACTIONS.find(x=>x[0]===id);SET.keys=SET.keys||{};if(c===a[3][0])delete SET.keys[id];else SET.keys[id]=c;}
function kbRender(){const el=$('ctl');if(!el)return;const back=$('bHelpX');let h='';
  for(const[sec,title]of[['walk','Walking around'],['edit','Planet editor']]){h+=`<h3>${title}</h3><div class="kbList">`;
    for(const a of KB_ACTIONS){if(a[1]!==sec)continue;const src=KB_SAME[a[0]]||a[0],b=kbBind(src),wait=KB.cap===src;
      h+=`<div class="kbRow"><span>${a[2]}</span><button class="kbKey${wait?' wait':''}${b!==KB_ACTIONS.find(x=>x[0]===src)[3][0]?' changed':''}" data-kb="${src}" title="Click, then press the new key (Esc cancels)">${wait?'Press a key…':kbName(b)}</button></div>`;}
    for(const[n,k]of KB_FIXED[sec])h+=`<div class="kbRow fixed"><span>${n}</span><span class="kbFix">${k}</span></div>`;
    h+='</div>';}
  h+=`<p class="kbNote">Click a key, then press the new one. Keys shared by walking and the editor (Crafting and Turn camera right, Dive and Next wall view) change together.</p>`;
  h+=`<div class="kbFoot"><button id="kbReset">Reset to defaults</button></div>`;
  el.innerHTML=h;if(back)el.querySelector('.kbFoot').appendChild(back);
  el.querySelectorAll('[data-kb]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();KB.cap=KB.cap===b.dataset.kb?null:b.dataset.kb;kbRender();});
  $('kbReset').onclick=()=>{SET.keys={};KB.cap=null;saveSet();kbRebuild();kbRender();toast('Keys back to their defaults',true);};}
/* ---- the big map (M) ---- the user's rule: left click, right click, Tab, M or Esc closes it, and that press does nothing else.
   Esc also lets go of the mouse (the browser does that): no Esc menu then, and the next key or click takes the mouse back. */
const MAPX={held:0,re:false,skip:false};
function mapClose(){mapBig=false;$('minimap').classList.remove('big');}
{const on=()=>mapBig&&fp&&!mousePanel(),eat=e=>{e.preventDefault();e.stopImmediatePropagation();};
addEventListener('keydown',e=>{if(MAPX.re&&e.code!=='Escape'){MAPX.re=false;if(fp&&!document.pointerLockElement&&!mousePanel()&&!LOTCAM.on)lockPointer();}
  if(!on()||e.ctrlKey||e.metaKey||e.altKey||!/^(Tab|KeyM|Escape)$/.test(e.code))return;eat(e);if(!e.repeat){mapClose();MAPX.esc=e.code==='Escape'?performance.now():0;}},true);
for(const T of['pointerdown','mousedown','pointerup','mouseup','click','contextmenu','auxclick'])addEventListener(T,e=>{
  if(T==='pointerdown'&&on()&&(e.button===0||e.button===2)){mapClose();MAPX.held=performance.now();MAPX.up=0;eat(e);return;}
  if(T==='pointerdown'){MAPX.held=0;if(MAPX.re){MAPX.re=false;if(fp&&!document.pointerLockElement&&!mousePanel()&&!LOTCAM.on){lockPointer();MAPX.held=performance.now();MAPX.up=0;eat(e);}}return;}
  if(!MAPX.held)return;/* the rest of that same press */if(T==='pointerup')MAPX.up=performance.now();if(MAPX.up&&performance.now()-MAPX.up>250){MAPX.held=0;return;}eat(e);},true);
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement){MAPX.re=false;return;}if(fp&&(mapBig||scope&&document.hasFocus()/* Esc in a telescope only tells this */||performance.now()-(MAPX.esc||-1e9)<300)&&!mousePanel()&&!LOTCAM.on){if(scope)exitScope();mapClose();MAPX.skip=true;MAPX.re=true;}});}
