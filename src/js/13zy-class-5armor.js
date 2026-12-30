/* ---------- armour belongs to the class (13zy-class-5armor) ---------- The user's rule: a suit is worn only in the War Zone and the Maze, chosen in the class screen; everywhere else he wears clothes.
   A class keeps its suit in `ar` (profile.cl.L[i].ar, one of ARMORS or null); up there profile.clOn.ar is the one of this visit. The suit itself never moves: it stays in the bag or the weapon room, wherever it lies, so no way home can lose or double it.
   CLAS.suitSync (from CLAS.tick) is the only thing that says what profile.armor is: the suit of clOn while he is up there and still owns it (suitN), else nothing. So health, buff, looks and all that ask profile.armor follow by themselves; an old save that wears one gets it off here, with one toast.
   Health: going up he keeps the same share of it (full stays full), coming home it is cut to what he has without the suit.
   The class screen (13zy-class-1edit) calls CLAS.suitCard (his figure in the suit, on the left), suitList (what can be chosen while CLAS.sel is 'r0'), suitPut, suitDraw and suitShut. The figure is the inventory's (TOON.inv, charR), its canvas is only lent.
   Tests that need a suit: profile.clOn.ar='arknight' with one in profile.res, not profile.armor (tools/weapons/armor.js). */
CLAS.suits=()=>Object.keys(ARMORS).sort((a,b)=>ARMORS[a].hp-ARMORS[b].hp);
/* how many of a suit he has, wherever they lie */
function suitN(k){return(profile.res[k]||0)+(profile.wr&&profile.wr.s&&profile.wr.s[k]||0);}
/* the four of 12s4 say their health here: 13zz9 adds the minutes of work to what stands in CRAFT_STAT and would leave only those */for(const k in ARMORS)CRAFT_STAT[k]=CRAFT_STAT[k]||(()=>['+'+ARMORS[k].hp+' health']);
/* its numbers, without how long it takes to make (13zz9) */
CLAS.suitStat=k=>craftStat({id:k}).filter(s=>!/of work$/.test(s));
/* no use in the hand any more: a new one goes into the bag, not onto the hotbar */for(let i=HOT_ORDER.length;i--;)if(ARMORS[HOT_ORDER[i]])HOT_ORDER.splice(i,1);
CLAS.suitHas=k=>!!ARMORS[k]&&(CREATIVE||suitN(k)>0);
/* ---- in the weapon room ---- */
{const f0=wrmKind;wrmKind=function(k){return ARMORS[k]?'armour':f0(k);};
 const a0=wrmAll;wrmAll=function(){const L=a0();for(const k of CLAS.suits())if(!L.includes(k))L.push(k);return L;};
 WRM.KIND.splice(2,0,['armour','Armour']);}
/* ---- on and off ---- */
{let old=null;
CLAS.suitSync=()=>{if(!profile||!state)return;const c=profile.clOn,was=profile.armor||null,k=c&&c.ar&&clasAt()&&c.to===state.visit&&CLAS.suitHas(c.ar)?c.ar:null;if(was===k)return;
 const mine=c&&c.ar===was;hpNow();armorWear(k);profile.hp=Math.min(profile.hp,hpMax());saveProfile();if(was&&!mine&&!k&&ARMORS[was]&&suitN(was)>0){old=was;profile.hot=(profile.hot||[]).map(q=>ARMORS[q]?null:q);hotSig='';}};
{const b0=clasBegin;clasBegin=function(to,C){const q=hpNow()/hpMax();b0(to,C);const c=profile.clOn;if(!c)return;c.ar=C&&CLAS.suitHas(C.ar)?C.ar:null;CLAS.suitSync();profile.hp=q*hpMax();VIT.sig='';saveProfile();};}
/* before the class is gone, or its suit would look like one of an old save */
{const e0=clasEnd;clasEnd=function(q){const c=profile.clOn;if(c&&c.ar){c.ar=null;if(profile.armor){hpNow();armorWear(null);profile.hp=Math.min(profile.hp,hpMax());}}return e0(q);};}
{const t0=CLAS.tick;CLAS.tick=()=>{t0();CLAS.suitSync();if(old&&fp&&!intro&&!flight&&!CIN.on&&$('title').hidden){toast(ARMORS[old].n+' is in your bag',true);old=null;}};}}
/* ---- at home it is a thing like others: no click puts it on, a right click in the bag shows its panel in place of the map ---- */
{const FOR='For the War Zone and the Maze',u0=useItem;let bag=null;useItem=function(k){return ARMORS[k]?false:u0(k);};
 $('invBag').addEventListener('contextmenu',e=>{const b=e.target.closest('.bs'),k=b&&slotGet('G',+b.dataset.i);if(!ARMORS[k])return;e.preventDefault();bag=k;craftShow(k);sfx('pick');});
 const s0=craftShow;craftShow=function(id){if(id!==bag)bag=null;return s0(id);};
 const c0=craftFill;craftFill=function(c){c0(c);if(c&&c.id===bag)$('invItemTxt').insertAdjacentHTML('beforeend',`<em class="arFor">${FOR}</em>`);};
 const b0=renderBag;renderBag=function(){b0();const V=bagView();for(const el of $('invBag').querySelectorAll('.bs')){const k=V[+el.dataset.i];if(ARMORS[k]&&!el.title.includes(FOR))el.title+=' · '+CLAS.suitStat(k).join(' · ')+' · '+FOR;}};}
/* ================= in the class screen ================= */
{const own=C=>C.ar&&ARMORS[C.ar]?C.ar:null,chips=k=>CLAS.suitStat(k).map(s=>`<span>${s}</span>`).join('');
let C1=null,raf=0,last=0;
CLAS.suitCard=C=>{C1=C;const k=own(C),ok=k&&CLAS.suitHas(k),on=CLAS.sel==='r0';return`<div class="clA${on?' on':''}${k&&!ok?' gone':''}"><button class="p" data-s="r0" aria-pressed="${on}" aria-label="Armour: ${k?esc(ARMORS[k].n):'none'}"><i class="fig"></i><b>${k?esc(ARMORS[k].n):'No armour'}</b><span class="st">${!k?'':ok?chips(k):'<span>You have none</span>'}</span></button>${k?'<button class="x" data-ar="" aria-label="Take off">✕</button>':''}</div>`;};
CLAS.suitList=C=>{const k=own(C),L=CLAS.suits().filter(CLAS.suitHas),card=(id,pic,n,st)=>`<button class="arA${(k||'')===id?' on':''}" data-ar="${id}" aria-pressed="${(k||'')===id}"><i>${pic}</i><span><b>${esc(n)}</b>${st}</span><em>${(k||'')===id?'On':''}</em></button>`;
 return`<h4>Armour</h4><div class="arG pk">${card('','<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="10.500" fill="none" stroke="#14112b" stroke-width="3"/><path d="M8.800 23.200 23.200 8.800" stroke="#14112b" stroke-width="3" stroke-linecap="round"/></svg>','None','')}${L.map(id=>card(id,ICON[id]||'',ARMORS[id].n,CLAS.suitStat(id).map(s=>`<u>${s}</u>`).join(''))).join('')}</div>`;};
CLAS.suitPut=(C,k)=>{const n=k&&CLAS.suitHas(k)?k:null;if(own(C)===n)return;C.ar=n;CLAS.sel='r0';try{const st=(n||'arstone')==='arstone';for(const[a,r]of st?[[0,.7],[.12,.9]]:[[0,1.1],[.09,1.35],[.2,.95]])sample(st?'impact-medium-soft':'mechanical-latch-heavy',{at:a,rate:r,g:.35});}catch(e){}};
/* his figure: the suit of the class on him */
const pic=()=>charR&&charR.domElement;
CLAS.figure=()=>{const v=pic();if(!v||!C1||!TOON.tpl||!v.isConnected||!v.closest('#clsPan'))return false;if(!TOON.inv){TOON.inv=newToon();charScene.add(TOON.inv.root);}charFig.visible=false;const T=TOON.inv,now=performance.now(),dt=Math.min(.05,Math.max(.001,(now-last)/1000));last=now;const a=own(C1);
 T.root.position.y=0;T.root.rotation.y=.25+Math.sin(now/1700)*.55;toonAnim(T,dt,{speed:0,air:false,vy:0,swim:false,armor:a&&CLAS.suitHas(a)?a:null,held:null});charCam.position.set(0,.86,3.45);charCam.lookAt(0,.80,0);charR.render(charScene,charCam);return true;};
const loop=()=>{raf=0;const e=$('clsPan');if(!e||e.hidden)return;if($('title').hidden||fp)safe(CLAS.figure);raf=requestAnimationFrame(loop);};
CLAS.suitDraw=el=>{const h=el.querySelector('.clA .fig');if(!h)return;if(!charR){showChar();cancelAnimationFrame(charRaf);}const v=pic();if(!v)return;h.appendChild(v);if(!raf)raf=requestAnimationFrame(loop);};
CLAS.suitShut=()=>{cancelAnimationFrame(raf);raf=0;const v=pic(),e=$('clsPan');if(v&&(!v.isConnected||e&&e.contains(v)))$('charHome').appendChild(v);};
/* a right click takes it off, as with weapons */
document.addEventListener('contextmenu',e=>{const b=e.target.closest&&e.target.closest('#clsPan .clA');if(b){const x=b.querySelector('.x');if(x)x.click();}});}
