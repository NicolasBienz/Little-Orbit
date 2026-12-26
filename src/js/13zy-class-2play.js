/* ---------- playing with your class (13zy-class-2play) ---------- While clasOn() (13zy-class-1edit) in the War Zone and the Maze:
   the hotbar is his three weapons (places 0 to 2: clOn.w; an empty place takes a weapon he finds) and, in the fourth, the item he picked in the item wheel (clOn.it). When that is used up he has his last weapon again (clOn.lw).
   The inventory stays shut; what he finds lies in the bag at home. Crafting (E) is a panel of its own and stays.
   Keys: CLKY.A = [id, name, default]; SET.ckeys = {id: code}, only what differs. A code is a key's own (what's printed there, whatever 06b makes of it), 'Mouse1' (the wheel pressed), 'Mouse3', 'Mouse4', 'WheelUp' or 'WheelDown'. They count only while he plays with a class, so the same key may do something else everywhere else.
   Item wheel (#clWh): hold the key and point, let go = take it; a short press leaves it open for a click. Turning the wheel goes round too. Time goes on. */
var CLKY={cap:null,wh:null,A:[['c1','Weapon 1','Digit1'],['c2','Weapon 2','Digit2'],['c3','Weapon 3','Digit3'],['cnext','Next weapon','WheelDown'],['cprev','Previous weapon','WheelUp'],['cwheel','Item wheel','Mouse1']]};
function clasCode(id){return(SET.ckeys&&SET.ckeys[id])||CLKY.A.find(a=>a[0]===id)[2];}
function clasKey(id,long){const c=clasCode(id),N={Mouse1:['Wheel','Press the wheel'],Mouse3:['M4','Mouse button 4'],Mouse4:['M5','Mouse button 5'],WheelUp:['Wheel ↑','Wheel up'],WheelDown:['Wheel ↓','Wheel down']}[c];return N?N[long?1:0]:kbName(c);}
function clasPlay(){return clasOn()&&!!fp&&!fp.inRocket&&!flight&&!dlg&&!intro&&!CIN.on&&!scope&&!mousePanel();}
{const res=k=>(profile.res[k]||0)>0;
/* ---- the hotbar ---- */
const s0=hotSync;hotSync=function(){if(!clasOn())return s0();const c=profile.clOn,h=profile.hot,was=h.join();
 /* one put into his hand from outside (the Armory in Creative) takes the place */for(let i=0;i<3;i++)if(h[i]&&h[i]!==c.w[i]&&!c.w.includes(h[i])&&clasWeapon(h[i])&&res(h[i]))c.w[i]=h[i];
 for(let i=c.w.indexOf(null);i>=0;i=c.w.indexOf(null)){const k=INV.map(x=>x[0]).find(k=>clasWeapon(k)&&res(k)&&!c.w.includes(k));if(!k)break;c.w[i]=k;}
 for(let i=0;i<3;i++)h[i]=c.w[i]&&res(c.w[i])?c.w[i]:null;h[3]=c.it&&res(c.it)?c.it:null;h[4]=h[5]=null;
 if(profile.hotSel>2&&!h[3])profile.hotSel=c.lw||0;return h.join()!==was;};
const r0=renderHot;renderHot=function(){r0();const b=$('hotbar'),on=clasOn();if(b.classList.contains('cls')!==on)b.classList.toggle('cls',on);if(!on)return;for(let i=0;i<4;i++){const q=b.children[i]&&b.children[i].querySelector('i'),t=clasKey(i<3?'c'+(i+1):'cwheel');if(q&&q.textContent!==t)q.textContent=t;}};
const h0=hotSelect;hotSelect=function(i){if(clasOn()){hotSync();if(i>3||i===3&&!profile.hot[3])return;if(i<3)profile.clOn.lw=i;}return h0(i);};
const step=d=>{const h=profile.hot,c=profile.clOn;if(profile.hotSel>2)return hotSelect(h[c.lw||0]?c.lw||0:Math.max(0,h.findIndex(Boolean)));for(let n=1;n<3;n++){const i=((profile.hotSel||0)+d*n+6)%3;if(h[i])return hotSelect(i);}if(WZG&&WZG.drawn)hotSelect(profile.hotSel||0);};
/* ---- no inventory there ---- */
const o0=openInv;openInv=function(){if(clasOn()){toast('No inventory here. What you find is in your bag at home');return;}return o0();};$('bInv2').onclick=()=>openInv();
/* ---- the item wheel ---- */
const items=()=>[...new Set([...profile.clOn.i||[],...INV.map(x=>x[0])])].filter(k=>clasItem(k)&&res(k)).slice(0,10);
const mark=()=>{const w=CLKY.wh,e=$('clWh').firstChild;[...e.querySelectorAll('span')].forEach((s,i)=>s.classList.toggle('on',i===w.i));e.lastChild.innerHTML=w.i<0?'':`${esc(nameOf(w.L[w.i]))}<b>${profile.res[w.L[w.i]]}</b>`;};
const openW=()=>{const L=items();if(!L.length)return toast('No grenades, potions or healing items left');let e=$('clWh');if(!e){e=document.createElement('div');e.id='clWh';e.innerHTML='<div></div>';document.body.appendChild(e);}const n=L.length;
 CLKY.wh={L,x:0,y:0,i:Math.max(0,L.indexOf(profile.clOn.it)),t:performance.now(),hold:true,mv:false};e.firstChild.innerHTML=L.map((k,i)=>{const a=i/n*Math.PI*2-Math.PI/2;return`<span style="left:${(50+38*Math.cos(a)).toFixed(1)}%;top:${(50+38*Math.sin(a)).toFixed(1)}%">${ICON[k]||'•'}<b>${profile.res[k]}</b></span>`;}).join('')+'<em></em>';e.className='on';mark();try{sample('whoosh-medium-soft',{g:.3,rate:1.3});}catch(x){}};
const closeW=pick=>{const w=CLKY.wh;CLKY.wh=null;const e=$('clWh');if(e)e.className='';if(!pick||!w||w.i<0||!clasOn())return;const k=w.L[w.i];if(!res(k))return;profile.clOn.it=k;hotSig='';hotSync();hotSelect(3);};
const turn=d=>{const w=CLKY.wh;w.i=(w.i+d+w.L.length)%w.L.length;w.mv=true;mark();try{sample('lum-tick',{g:.3,rate:1.3});}catch(x){}};
addEventListener('mousemove',e=>{const w=CLKY.wh;if(!w)return;e.stopImmediatePropagation();w.x+=e.movementX||0;w.y+=e.movementY||0;const l=Math.hypot(w.x,w.y),T=Math.PI*2;if(l>90){w.x*=90/l;w.y*=90/l;}if(l<22)return;w.mv=true;const n=w.L.length,i=Math.floor(((Math.atan2(w.y,w.x)+Math.PI/2+T+Math.PI/n)%T)/T*n)%n;if(i!==w.i){w.i=i;mark();try{sample('lum-tick',{g:.3,rate:1.3});}catch(x){}}},true);
CLAS.wheelShut=()=>{if(CLKY.wh)closeW(false);};addEventListener('blur',CLAS.wheelShut);
/* ---- what a key does ---- down: true when it was one of his */
const of=code=>{const a=CLKY.A.find(a=>clasCode(a[0])===code);return a&&a[0];};
const down=(code,rep)=>{const id=of(code);if(!id)return false;if(rep)return true;if(id==='cwheel'){if(CLKY.wh)closeW(false);else if(!VIT.down)openW();return true;}
 if(CLKY.wh){if(id==='cnext'||id==='cprev'){turn(id==='cnext'?1:-1);return true;}closeW(false);}
 if(id==='cnext')step(1);else if(id==='cprev')step(-1);else hotSelect(+id[1]-1);return true;};
const up=code=>{if(!CLKY.wh||!CLKY.wh.hold||of(code)!=='cwheel')return;const w=CLKY.wh;w.hold=false;if(w.mv||performance.now()-w.t>260)closeW(true);};
keysFirst(e=>{const c=e.raw||e.code;if(e.type==='keyup'){up(c);return;}if(e.ctrlKey&&!/^Control/.test(c)||e.metaKey||e.altKey)return;if(CLKY.wh&&c==='Escape'){closeW(false);e.preventDefault();e.stopImmediatePropagation();return;}
 if(!clasPlay()||e.target&&e.target.closest&&e.target.closest('input,textarea'))return;if(down(c,e.repeat)||/^Digit[1-6]$/.test(c)){e.preventDefault();e.stopImmediatePropagation();}});
/* mouse buttons: mousedown, as a second button makes no pointerdown; the pointer events of the same press do nothing else (a map pin) */
let eat=-1;const stop=e=>{e.preventDefault();e.stopImmediatePropagation();};
for(const T of['pointerdown','mousedown','pointerup','mouseup','click','auxclick','contextmenu'])addEventListener(T,e=>{const b=T==='contextmenu'?2:e.button,isDown=T==='pointerdown'||T==='mousedown';
 if(isDown&&clasPlay()&&(CLKY.wh&&(b===0||b===2)||of('Mouse'+b))){if(T==='pointerdown'){eat=b;e.stopImmediatePropagation();return;}eat=b;stop(e);if(CLKY.wh&&(b===0||b===2))closeW(b===0);else down('Mouse'+b);return;}
 if(isDown){if(eat===b)eat=-1;return;}if(eat!==b)return;if(T==='mouseup'){up('Mouse'+b);setTimeout(()=>{if(eat===b)eat=-1;},60);}if(T==='pointerup')e.stopImmediatePropagation();else stop(e);},true);
let wt=0,wa=0;addEventListener('wheel',e=>{if(CLKY.cap){stop(e);const d=e.deltaY||e.deltaX;if(d)take(d>0?'WheelDown':'WheelUp');return;}if(!clasPlay()||e.ctrlKey||GUN.scoped)return;const d=e.deltaY||e.deltaX;if(!d)return;stop(e);
 /* a touchpad sends many small ones: one step for each good bit */const t=performance.now();if(t-wt>200)wa=0;wt=t;wa+=e.deltaMode?d*40:d;if(Math.abs(wa)<40)return;wa=0;down(d>0?'WheelDown':'WheelUp');},{capture:true,passive:false});
/* a panel, a scene, a faint or the flight home shuts the wheel */
let ck=0;const u0=spearUpdate;spearUpdate=function(dt){if(CLKY.wh&&(!clasPlay()||VIT.down))closeW(false);/* the last one used up, a weapon found, one thrown away and picked up again */if((ck-=dt)<0){ck=.3;if(clasOn()&&!VIT.use&&hotSync()){hotSig='';renderHot();}}return u0(dt);};
/* ================= Esc, Controls: a section of its own ================= */
const LOCK=new Set(['Escape','MetaLeft','MetaRight','AltLeft','AltRight','ContextMenu','F5','F11','F12','Mouse0','Mouse2']);
const set=(id,c)=>{SET.ckeys=SET.ckeys||{};if(c===CLKY.A.find(a=>a[0]===id)[2])delete SET.ckeys[id];else SET.ckeys[id]=c;};
const take=c=>{const id=CLKY.cap;CLKY.cap=null;if(!id)return;if(c&&c!=='Escape'){if(LOCK.has(c))toast((c==='Mouse0'?'Left click':c==='Mouse2'?'Right click':kbName(c))+" can't be bound");else{const o=of(c),old=clasCode(id);if(o&&o!==id)set(o,old);set(id,c);saveSet();hotSig='';try{renderHot();sfx('click');}catch(x){}}}kbRender();};
const live=()=>{if(CLKY.cap&&($('menuWrap').hidden||$('ctl').hidden))CLKY.cap=null;return!!CLKY.cap;};
const k0=kbRender;kbRender=function(){k0();const el=$('ctl');if(!el)return;const n=el.querySelector('.kbNote');if(!n)return;if(KB.cap)CLKY.cap=null;
 n.insertAdjacentHTML('beforebegin',`<h3>Weapon classes</h3><div class="kbList" id="kbCls">${CLKY.A.map(([id,name,d])=>{const w=CLKY.cap===id;return`<div class="kbRow"><span>${name}</span><button class="kbKey${w?' wait':''}${clasCode(id)!==d?' changed':''}" data-ck="${id}" title="Click, then press the new key, mouse button or turn the wheel (Esc cancels)">${w?'Press…':clasKey(id,1)}</button></div>`;}).join('')}</div>`);
 el.querySelectorAll('[data-ck]').forEach(b=>b.onclick=e=>{e.stopPropagation();KB.cap=null;CLKY.cap=CLKY.cap===b.dataset.ck?null:b.dataset.ck;kbRender();});
 const r=$('kbReset'),f=r&&r.onclick;if(r)r.onclick=()=>{SET.ckeys={};CLKY.cap=null;hotSig='';f();try{renderHot();}catch(x){}};};
keysFirst(e=>{if(!live())return;e.preventDefault();e.stopImmediatePropagation();if(e.type==='keydown')take(e.raw||e.code);});
let cu=-1;for(const T of['pointerdown','mousedown','mouseup','auxclick'])addEventListener(T,e=>{if(T==='mousedown'&&live()&&e.button!==0){cu=e.button;stop(e);take('Mouse'+e.button);return;}if(T==='pointerdown'&&live()&&e.button!==0){e.stopImmediatePropagation();return;}if(cu===e.button&&T!=='pointerdown'){stop(e);if(T==='auxclick')cu=-1;}},true);
}
