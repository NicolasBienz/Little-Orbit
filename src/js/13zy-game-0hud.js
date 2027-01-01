/* ---------- games at a thing: what stands on the screen, keys and mouse ---------- (the plan: 13zy-game-0core)
   #gamH (css z-game.css): .s the score, .w a word when something happens, .k the keys (H hides them), .m the ring or meter a kind draws itself (GAM.el), .p the panel.
   The mouse is locked while he plays; in the panel it's free. Left button = W.K.down / up, moving = K.move, wheel = K.wheel, keys = K.key(W,H,code,down). Tab view, G panel, Esc leaves. They are taken before the rest of the game sees them. */
{const on=()=>GAM.on,esc=s=>String(s).replace(/[<>&"]/g,c=>'&#'+c.charCodeAt(0)+';');GAM.esc=esc;let el=null,E=null,sig='',ssig='',wn=0;
const mk=()=>{el=document.createElement('div');el.id='gamH';el.innerHTML='<div class="m"></div><div class="w"></div><div class="s"></div><div class="k"></div><div class="p" hidden></div>';document.body.appendChild(el);E=GAM.el={m:el.querySelector('.m'),w:el.querySelector('.w'),s:el.querySelector('.s'),k:el.querySelector('.k'),p:el.querySelector('.p'),all:el};for(const n of['pointerdown','mousedown','mouseup','click','wheel','contextmenu'])E.p.addEventListener(n,e=>{e.stopPropagation();if(n==='contextmenu')e.preventDefault();});};
GAM.open=H=>{if(!el)mk();el.hidden=false;sig=ssig='';E.w.className='w';E.m.innerHTML='';E.s.innerHTML='';el.dataset.k=H.W.k;if(H.W.K.hud)H.W.K.hud(H.W,E);};
GAM.close=H=>{if(el){el.hidden=true;E.p.hidden=true;}H.menu=0;};
GAM.word=(t,g)=>{if(!GAM.on||!E)return;E.w.textContent=t;E.w.className='w';void E.w.offsetWidth;E.w.className='w on'+(g===1?' g':g===2?' r':'');};
GAM.redraw=()=>{sig=ssig='';};
GAM.frame=(H,dt)=>{const{W}=H,K=W.K,hide=H.pr.keys===0;const s=W.g?K.score(W):'';if(s!==ssig){ssig=s;E.s.innerHTML=s;}
 const L=W.g&&!H.menu?(hide?[]:K.keys(W,H)).map(([a,b])=>`<span><kbd>${a}</kbd>${b}</span>`).join('')+`<span><kbd>G</kbd>Game</span><span><kbd>Tab</kbd>View</span><span><kbd>H</kbd>${hide?'Keys':'Hide'}</span><span><kbd>Esc</kbd>Leave</span>`:'';if(L!==sig){sig=L;E.k.innerHTML=L;}if(K.frame)K.frame(W,H,E,dt);};
/* one player's box in the score; who = seat */
GAM.box=(W,i,big,small='')=>{const A=W.A[i];if(!A)return'';const t=W.K.turn(W)===A&&W.two;return`<div class="t t${i===W.me||W.me<0&&!i?0:1}${t?' on':''}"><em>${esc(A.nm)}</em><b>${big}</b>${small?`<i>${small}</i>`:''}</div>`;};
/* ================= the panel ================= */
const seg=(k,v,L)=>`<div class="sg">${L.map(([x,t])=>`<button data-k="${k}" data-v="${x}"${x===v?' class="on"':''}>${t}</button>`).join('')}</div>`;
GAM.menu=H=>{const{W}=H,K=W.K;if(!E||H.menu&&!E.p.hidden)return;H.menu=1;H.menuT=0;H.K.clear();if(K.up)K.up(W,H,0,1);const draw=()=>{const o=H.pr.o,m=GAM.net&&GAM.net.mate(H),mn=m&&(CO.P.get(m)?.n||'Friend'),run=W.g&&W.g.done<0&&W.live,w=H.pr.won;
  E.p.innerHTML=`<h3>${K.name}</h3><label>Against</label>`+(m?`<div class="sg"><button class="on">${esc(mn)}</button></div>`:seg('op',o.op,[[0,'Alone'],...GAM.LV.map((l,i)=>[i+1,l])]))+K.opts.filter(q=>q[0]!=='op').map(([k,l,L])=>`<label>${l}</label>${seg(k,o[k],L)}`).join('')+`<small>Won: ${GAM.LV.map((l,i)=>l+' '+(w[i]||0)).join(' · ')}</small><div class="bt"><button data-go="1" class="go">${run?'Start over':W.g?'Play again':'Play'}</button>${run?'<button data-go="0">Back</button>':''}<button data-go="2">Leave</button></div>`;
  for(const b of E.p.querySelectorAll('button'))b.onclick=()=>{cue('tap');if(b.dataset.k){const v=b.dataset.v;o[b.dataset.k]=+v;saveProfile();draw();return;}const g=b.dataset.go;if(g==='1')GAM.again(H);else if(g==='0')GAM.menuOff();else if(g==='2')GAM.leave();};};H.menuDraw=draw;draw();E.p.hidden=false;if(document.pointerLockElement)document.exitPointerLock();};
GAM.again=H=>{if(GAM.net&&GAM.net.again(H))return;GAM.play(H);};
GAM.menuOff=()=>{const H=on();if(E)E.p.hidden=true;if(!H)return;H.menu=0;H.mo=H.t;if(!H.gone&&!document.pointerLockElement)lockPointer();};
/* ================= keys and mouse ================= */
const down=(H,c)=>{const{W}=H,K=W.K;if(c==='Escape'){KCesc=performance.now()+600;if(H.menu&&W.live&&W.g&&W.g.done<0){GAM.menuOff();return;}GAM.leave();return;}if(H.menu){if(c==='Enter')GAM.again(H);else if(c==='KeyG'&&W.live&&W.g&&W.g.done<0)GAM.menuOff();return;}
 if(c==='KeyG'){GAM.menu(H);return;}if(c==='KeyH'){H.pr.keys=H.pr.keys===0?1:0;return;}if(c==='Tab'){const L=K.views.map(v=>v[0]);H.view=L[(L.indexOf(H.view)+1)%L.length];H.pr.view=H.view;GAM.word(K.views.find(v=>v[0]===H.view)[1],0);return;}if(c==='Space'){if(K.down)K.down(W,H,0);return;}if(K.key)K.key(W,H,c,1);};
addEventListener('keydown',e=>{const H=on();if(!H||/^F\d+$/.test(e.code)||e.metaKey||e.ctrlKey&&!/^Control/.test(e.code))return;if(H.menu&&e.code==='Tab'||H.menu&&e.target.closest&&e.target.closest('#gamH .p')&&(e.code==='Enter'||e.code==='Space')){e.stopImmediatePropagation();return;}e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;H.K.add(e.code);down(H,e.code);},true);
addEventListener('keyup',e=>{const H=on();if(!H)return;e.stopImmediatePropagation();H.K.delete(e.code);if(e.code==='Space'&&H.W.K.up)H.W.K.up(H.W,H,0);else if(H.W.K.key&&!H.menu)H.W.K.key(H.W,H,e.code,0);},true);
addEventListener('blur',()=>{const H=on();if(H){H.K.clear();if(H.W.K.up)H.W.K.up(H.W,H,0,1);}});
/* with the mouse locked the browser keeps Esc for itself and only lets go of the mouse */
document.addEventListener('pointerlockchange',()=>{const H=on();if(H&&!document.pointerLockElement&&document.hasFocus()&&H.t>.3&&!H.menu&&!(H.t-H.mo<.6)){KCesc=performance.now();GAM.leave();}});
const cv=e=>e.target===canvas||e.target===document.body||e.target===document.documentElement;
addEventListener('mousedown',e=>{const H=on();if(!H||!cv(e))return;e.preventDefault();e.stopImmediatePropagation();if(H.menu)return;if(!document.pointerLockElement)lockPointer();if(H.W.K.down)H.W.K.down(H.W,H,e.button);},true);
addEventListener('mouseup',e=>{const H=on();if(!H)return;if(cv(e)){e.preventDefault();e.stopImmediatePropagation();}if(H.W.K.up)H.W.K.up(H.W,H,e.button);},true);
for(const n of['pointerdown','pointerup','click','contextmenu','auxclick','dblclick'])addEventListener(n,e=>{if(on()&&cv(e)){if(n[0]!=='p')e.preventDefault();e.stopImmediatePropagation();}},true);
addEventListener('mousemove',e=>{const H=on();if(!H||H.menu||!(document.pointerLockElement||e.buttons))return;const k=SET.sens/100;if(H.W.K.move)H.W.K.move(H.W,H,e.movementX*k,e.movementY*k);},true);
addEventListener('wheel',e=>{const H=on();if(!H||!cv(e))return;e.preventDefault();e.stopImmediatePropagation();if(H.W.K.wheel)H.W.K.wheel(H.W,H,e.deltaY);},{capture:true,passive:false});
}
