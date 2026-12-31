/* ---------- right click on a wardrobe ---------- (13zx-wardrobe, after 13zy-use-open: this one is asked first)
   Its doors swing open, then Customize comes up (custOpen, 12); closed again, with Confirm, Cancel or Esc, the doors shut and he's back at the crosshair. A drawer you look at opens like any drawer. Nothing is saved but his look (saveLook), as from the menu. */
var WRDUSE={k:null,t:0,open:0};
{const at=()=>{if(state.visit==='friend'/* at a friend's it only opens, like a cupboard (13zy-co-5use) */||!fp||fp.inRocket||fp.sit||fp.hs||fp.board||fp.swim||dlg||heldItem()==='hoe'||VIT.down||NEED.trip)return null;const A=useAim(1);return A&&A.type==='wardrobe'&&!state.items[A.key]?.bp?A.key:null;};
const drawer=k=>{const q=opnHas(k)&&opnAt();return q&&q.key===k&&q.q.k==='d'?q:null;};
const other=()=>!!(PIPJ.on||BZV.reach()||rslReach()||npcAt(5)||bpAt(5));
const doors=(k,to)=>{const o=objs.items.get(k),r=o&&styRec.get(o);if(!r||!opnHas(k))return;const A=opnTick.on.get(k);opnTick.rows(o).forEach((q,i)=>{if(q.k!=='l'&&q.k!=='r')return;const F=A&&A.f.get(i);if(!!(F&&F.to)!==!!to&&(to||F))opnGo({o,key:k,r,i,q});});};
const go=k=>{WRDUSE.k=k;WRDUSE.t=.55;WRDUSE.open=0;if(opnHas(k))doors(k,1);else try{sample('foley-fabric-slide',{g:.35});}catch(e){}};
const shut=()=>{const k=WRDUSE.k;WRDUSE.k=null;WRDUSE.open=0;if(k)doors(k,0);};
WRDUSE.go=go;
/* asked each frame (opnTick runs in the loop's safe()) */
const t0=opnTick;opnTick=Object.assign(function(dt){t0(dt);const W=WRDUSE;if(!W.k)return;if(!W.open){if((W.t-=dt)>0)return;if(mousePanel()||!fp||fp.inRocket){shut();return;}W.open=1;keys.clear();try{document.exitPointerLock();}catch(e){}custOpen();try{showChar();}catch(e){}}
  else if($('custom').hidden){const m=mousePanel();shut();if(!m&&fp&&!LOTCAM.on&&!fp.inRocket){keys.clear();try{lockPointer();}catch(e){}canvas.focus();}}},t0);
addEventListener('keydown',e=>{if(e.code!=='Escape'||!WRDUSE.open||$('custom').hidden)return;e.preventDefault();e.stopImmediatePropagation();KCesc=performance.now()+600;custClose(false);},true);
const f0=fpInteract;fpInteract=function(how){if(how!=='click'&&!mousePanel()){const k=at();if(k&&!other()&&!drawer(k)){if(!WRDUSE.k)go(k);return;}}return f0(how);};
const u0=updateBpTip0;let was='';updateBpTip0=function(el){const k=!mousePanel()&&!WRDUSE.k&&at();if(!k||other()||drawer(k)){if(was){was='';el.classList.remove('on');}return u0(el);}const d=ITEM_BY.wardrobe,S=state.items[k].lk&&d.sty.by[state.items[k].lk.s],h=`<b>${esc((S||d.sty.styles[0]).name)}</b><div class="keys"><span><kbd class="rc" aria-label="Right click"></kbd>Customize</span></div>`;if(was!==h||!el.querySelector('kbd')){el.innerHTML=h;was=h;}el.classList.add('on');};}
