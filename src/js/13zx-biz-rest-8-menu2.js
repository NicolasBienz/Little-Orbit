/* ---------- the menu card: the page where he writes it (13zx-biz-rest-8-menu2, z-rest-menu.css) ----------
   RMC.page() opens #rmcPan (from the books: 13n5f3, by right click on a card or board in the world: -menu3), RMC.shut() closes it; opened from the books it goes back there.
   Left every dish he can cook, on slips of paper (a click puts it on or takes it off, or drag it over); right the card itself: paper by RMC.paper (-menu1), the words on it are real buttons: a click on a dish or dragging it moves it, off the card takes it away, − + its price, the star the dish of the day.
   Keys: Tab and Enter everywhere, on a line of the card Arrow up/down moves it, Delete takes it off, Esc closes. RSL.V only: closes by itself when the restaurant does. */
{
MOUSE_PANELS.push('rmcPan');
let el=null,back=0,q='',sec='',lev=0,can=0,drag=null,last=null,pt=0,LN=new Set(),sigP='';const cvs={};
const snd=(n,g=.4,rate=1)=>{try{sample(n,{g,rate});}catch(e){}},K='#14112b';
/* ---- drawings of the page: slips, tick, heart, star, padlock ---- */
const uri=(vb,s)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="none">${s}</svg>`)}")`;
const SL=['M6 7C60 3 150 5 214 4C217 26 215 60 216 84C150 87 70 85 5 87C3 60 4 30 6 7Z','M4 5C70 7 150 3 215 6C214 30 217 58 214 86C140 84 60 88 6 85C4 56 6 30 4 5Z','M7 4C80 6 140 4 213 5C216 34 213 62 215 85C130 88 80 84 4 86C5 60 3 32 7 4Z'];
const ART={};SL.forEach((d,i)=>{for(const[k,c]of[['a','#fbf3df'],['b','#ffdf7e'],['c','#d9cfc3']])ART['s'+k+i]=uri('0 0 220 92',`<path d="${d}" transform="translate(2.500 3.500)" fill="${K}"/><path d="${d}" fill="${c}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`);});
ART.tag=uri('0 0 220 60','<path d="M7 9C70 5 150 6 211 8C216 22 214 40 212 50C150 54 60 53 8 51C4 38 4 22 7 9Z" transform="translate(2 4)" fill="#14112b"/><path d="M7 9C70 5 150 6 211 8C216 22 214 40 212 50C150 54 60 53 8 51C4 38 4 22 7 9Z" fill="#ffd24a" stroke="#14112b" stroke-width="3.500"/>');ART.tagw=ART.tag.replace('%23ffd24a','%23fbf3df');
ART.stamp=uri('0 0 90 90',`<path d="M45 4C58 3 64 10 73 16C83 22 87 33 86 45C87 58 82 68 73 75C64 83 56 87 45 86C32 87 24 82 16 74C7 66 3 57 4 45C3 33 8 23 16 16C25 8 32 4 45 4Z" fill="#d2402e" stroke="${K}" stroke-width="4"/><circle cx="45" cy="45" r="33" fill="none" stroke="#fff4da" stroke-width="2.500"/>`);
const sv=(d,c='')=>`<svg viewBox="0 0 28 28" aria-hidden="true" class="${c}"><g stroke="${K}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round" fill="none">${d}</g></svg>`;
const TICK=sv('<path d="M5 15C8 17 10 20 11.500 23C14 15 18 9 24 5" stroke-width="7"/><path d="M5 15C8 17 10 20 11.500 23C14 15 18 9 24 5" stroke="#4fc25f" stroke-width="3.600"/>','tick'),HEART=sv('<path d="M14 24C3 16 4 6 9.500 6C12 6 14 9 14 9C14 9 16 6 18.500 6C24 6 25 16 14 24Z" fill="#ff7a8a"/>','hrt'),STAR=sv('<path d="M14 3.500L17.200 10.200L24.500 11.200L19 16.200L20.600 23.700L14 20.100L7.400 23.700L9 16.200L3.500 11.200L10.800 10.200Z"/>'),LOCK=sv('<path d="M9 13V9C9 2.500 19 2.500 19 9V13"/><path d="M6 13C11 12.300 17 12.300 22 13C22.600 17 22.400 21 21.700 24.300C16 25 12 25 6.300 24.300C5.600 21 5.400 17 6 13Z" fill="#ffd24a"/><path d="M14 17V20"/>','lock');
const ST=[['full','Full',sv('<path d="M7 4C12 3.300 17 3.300 21 4C21.700 11 21.700 18 21 24.500C16 25 12 25 7 24.500C6.300 18 6.300 11 7 4Z" fill="#fff7e4"/><path d="M10.500 9H17.500M10.500 13.500H17.500M10.500 18H17.500"/>')],['secs','Sections',sv('<path d="M8 24V14M4.500 4V10C4.500 15 11.500 15 11.500 10V4M8 4V10" stroke="#fff7e4" stroke-width="3"/><path d="M15 7H25C25 12 23.500 15.500 20 15.500C16.500 15.500 15 12 15 7ZM20 15.500V23M16 24H24" fill="#a8e4f6"/>')],['price','Prices',sv('<path d="M5 19C5 16 23 16 23 19V23C23 26 5 26 5 23Z" fill="#ffd24a"/><ellipse cx="14" cy="19" rx="9" ry="3" fill="#ffd24a"/><ellipse cx="14" cy="13" rx="9" ry="3" fill="#ffd24a"/><path d="M5 13V17M23 13V17"/><ellipse cx="14" cy="7" rx="9" ry="3" fill="#ffd24a"/><path d="M5 7V13M23 7V13"/>')],['liked','Liked',HEART.replace('class="hrt"','')]];
/* ---- the page ---- */
const S=()=>rslSave(),name=()=>rmName(RSL.V.lot),mx=document.createElement('canvas').getContext('2d');
/* letters as big as fit in w */
const fit=(t,f,px,w)=>{mx.font=`500 100px ${f}`;return Math.min(px,w/(mx.measureText(t).width/100)).toFixed(1);};
function build(){el=document.createElement('section');el.id='rmcPan';el.hidden=true;el.tabIndex=-1;el.setAttribute('role','dialog');el.setAttribute('aria-label','Menu card');
  el.innerHTML=`<canvas id="rmcWash"></canvas><div class="rcS"><div class="rcL"><header><h2><span>Menu card</span></h2><label class="rcQ"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M18 18L24.500 24.500M12 4C17 4 20.200 7.500 20 12C19.800 17 16.500 20 12 20C7 20 3.800 16.500 4 12C4.200 7 7.500 4 12 4Z" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/></svg><input type="text" maxlength="24" placeholder="Search" aria-label="Search" spellcheck="false" autocomplete="off"></label></header><nav class="rcF"></nav><div class="rcG"></div><div class="rcN"></div></div>
  <div class="rcC"><canvas></canvas><div class="rcT"></div><div class="rcB"></div></div><div class="rcK"></div><div class="rcW"></div><button class="rcX" data-f="x" aria-label="Close">✕</button></div>`;document.body.appendChild(el);
  for(const k in ART)el.style.setProperty('--rc-'+k,ART[k]);for(const k of['card','under','hair1','hair2','thumb'])el.style.setProperty('--em-'+k,EMN.art[k]);
  const i=el.querySelector('input');i.addEventListener('input',()=>{q=i.value.trim().toLowerCase();paint();el.querySelector('.rcG').scrollTop=0;});
  el.addEventListener('click',e=>{if(e.target===el)return RMC.shut();const b=e.target.closest('[data-f]');if(!b||b.disabled||last&&performance.now()-last<250)return;act(b.dataset.f,b);});
  el.addEventListener('pointerdown',down);el.addEventListener('contextmenu',e=>e.preventDefault());el.addEventListener('dragstart',e=>e.preventDefault());}
function full(){const c=el.querySelector('.rcC');c.classList.remove('no');void c.offsetWidth;c.classList.add('no');snd('foley-paper-touch',.5,.8);}
const saved=()=>{RSL.sv=RSL.sv||.5;};
function act(f,b){const[k,a]=[f.slice(0,2),f.slice(3)],s=S();
  if(f==='x')return RMC.shut();
  if(k==='se'){sec=sec===a?'':a;snd('writing-pencil-tick',.35);}else if(k==='lv'){lev=lev===+a?0:+a;snd('writing-pencil-tick',.35);}else if(k==='cn'){can=can?0:1;snd('writing-pencil-tick',.35);}
  else if(k==='tg'){if(RMC.list(s).includes(a)){RMC.take(a);snd('writing-eraser',.4);}else if(RMC.put(a))snd('writing-pen-tick',.55);else return full();}
  else if(k==='rm'){RMC.take(a);snd('writing-eraser',.4);}
  else if(k==='up'||k==='dn'){const w=rslWorth(a),d=w>=100?10:5;rslPriceSet(a,rslPrice(a)+(k==='up'?d:-d));saved();snd('writing-pencil-tick',.4,k==='up'?1.1:.95);}
  else if(k==='ho'){RMC.hot(a);snd('writing-pen-tick',.5);}
  else if(k==='lk'){if((s.mc.l||'plain')===a)return;RMC.look(a);snd('foley-paper-slide',.55);const c=el.querySelector('.rcC');c.classList.remove('tn');void c.offsetWidth;c.classList.add('tn');}
  else if(k==='fi'){LN=new Set();RMC.fill();snd('props-page-turn',.45);for(let i=0;i<4;i++)setTimeout(()=>{if(!el.hidden)snd('writing-pen-tick',.4,.95+.1*Math.random());},140+i*130);}
  else if(k==='cl'){if(!RMC.list(s).length)return;RMC.clear();snd('writing-eraser',.5);}
  paint();}
/* what stands on the left */
function slips(s,Q,on){const L=rslMenuAll().map(id=>({id,s:RMC.sec(id),v:RMC.lv(id),...RMC.stat(id,s,Q)})),lk=RMC.liked(s),hit=L.filter(o=>(!sec||o.s===sec)&&(!lev||o.v===lev)&&(!can||o.n>0)&&(!q||PLATES[o.id].n.toLowerCase().includes(q)));let h='',i=0;
  for(const[k,n]of RMC.SEC){const A=hit.filter(o=>o.s===k).sort((a,b)=>rslWorth(b.id)-rslWorth(a.id)||(a.id<b.id?-1:1));if(!A.length)continue;h+=`<h3>${n}</h3>`;for(const o of A){const y=on.has(o.id),nm=PLATES[o.id].n,z=+fit(nm,'"Orbit-Hand"',21,y?92:112),w2=z<17&&nm.includes(' ');h+=`<button class="sl v${i++%3}${y?' on':''}${o.n<1?' out':''}" data-f="tg:${o.id}" data-d="${o.id}" aria-pressed="${y}"><i>${ICON[o.id]||''}</i><span><b class="${w2?'w2':''}" style="--z:${w2?y?15:17:z}">${esc(nm)}</b><small>₵${rslPrice(o.id,s)} · Level ${o.v}</small><small class="k" title="${o.t}">${o.t[0]==='I'?'Not in the fridge':o.t}</small></span>${lk.has(o.id)?`<u title="Liked">${HEART}</u>`:''}${y?TICK:''}</button>`;}}
  return h||`<p>${L.length?'Nothing found':'Dishes: skill Food level 1 (K)'}</p>`;}
/* the words on the card */
function lines(s,Q,l,W,H){const[a,t,b,e]=l.box(W,H),ids=RMC.list(s),cap=RMC.cap(s),secs=RMC.secs(s,ids),free=cap-ids.length,rows=ids.length+secs.length+free,u=Math.min(40,(e-t)/rows),hot=s.day&&s.day.hot,f=l.f.split(',')[0];let h='',i=0;
  for(const[n,d]of secs){h+=`<h4 style="height:${u.toFixed(1)}em"><span style="font-size:${Math.min(27,u*.8).toFixed(1)}em">${l.up?n.toUpperCase():n}</span></h4>`;for(const id of d){const o=RMC.stat(id,s,Q),p=rslPrice(id,s),w=rslWorth(id),nm=PLATES[id].n;h+=`<div class="ln${o.n<1?' out':''}${LN.has(id)?'':' nw'}" data-l="${id}" style="height:${u.toFixed(1)}em;--i:${i++}"><button class="st${id===hot?' on':''}" data-f="ho:${id}" aria-pressed="${id===hot}" title="Today · tips +50%" aria-label="Dish of the day">${STAR}</button><button class="nm" data-d="${id}" data-c="1" title="${o.t}"><i>${ICON[id]||''}</i><b style="font-size:${fit(nm,f,Math.min(25,u*.74),b-a-218)}em">${esc(nm)}</b><s></s></button><button class="pm" data-f="dn:${id}" aria-label="Cheaper" ${p<=5?'disabled':''}><b>−</b></button><em class="${p>w*1.35?'hi':p<w*.8?'lo':''}"><b>₵${p}</b></em><button class="pm" data-f="up:${id}" aria-label="Dearer" ${p>=w*3?'disabled':''}><b>+</b></button><button class="rm" data-f="rm:${id}" aria-label="Take off"><b>✕</b></button></div>`;}}
  for(let k=0;k<free;k++)h+=`<div class="em v${k%2}" style="height:${u.toFixed(1)}em"><i></i></div>`;
  return{h,ids,cap,css:`left:${a}em;top:${t}em;width:${b-a}em;height:${e-t}em;font-family:${l.f};--th:${l.h};--tr:${l.r};--tp:${l.p};--tx:${l.x};--fw:${l.w||500}`};}
const put=(sel,h)=>{const e=typeof sel==='string'?el.querySelector(sel):sel;if(e._h===h)return e;e._h=h;const a=document.activeElement,k=a&&e.contains(a)&&(a.dataset.f||a.dataset.d),c=a&&a.dataset.c,y=e.scrollTop;e.innerHTML=h;e.scrollTop=y;if(k){const n=[...e.querySelectorAll('button')].find(b=>(b.dataset.f||b.dataset.d)===k&&b.dataset.c==c);n&&n.focus({preventScroll:true});}return e;};
function paint(){if(!el||el.hidden)return;if(!RSL.V||!RSL.ready)return RMC.shut();if(drag&&drag.on)return;const s=S(),Q=RMC.stock(),C=RMC.of(s),l=RMC.lookOf(s),on=new Set(RMC.list(s)),nm=name();
  put('.rcF',`<div>${[['','All'],...RMC.SEC].map(k=>`<button data-f="se:${k[0]}" aria-pressed="${sec===k[0]}">${k[1]}</button>`).join('')}</div><div>${[1,2,3].map(n=>`<button data-f="lv:${n}" aria-pressed="${lev===n}">Level ${n}</button>`).join('')}<button data-f="cn:" aria-pressed="${!!can}">Can cook now</button></div>`);
  put('.rcG',slips(s,Q,on));
  const T=lines(s,Q,l,500,700),t=el.querySelector('.rcT');if(t._c!==T.css)t.style.cssText=t._c=T.css;put(t,T.h);LN=new Set(T.ids);el.querySelector('.rcC').dataset.k=C.l||'plain';
  const b=put('.rcB',`<b class="${T.ids.length>9?'n2':''}">${T.ids.length} / ${T.cap}</b>`);b.classList.toggle('fu',T.ids.length>=T.cap);
  const m=RMC.mix(s);put('.rcK',`<div class="rcM">${ST.map(([k,n,d])=>`<span class="${m[k]>.95?'on':m[k]>.45?'hf':''}"><i style="--v:${Math.round(m[k]*100)}">${d}</i><small>${n}</small></span>`).join('')}</div><button class="tg" data-f="fi:">Fill for me</button><button class="tg w" data-f="cl:" ${T.ids.length?'':'disabled'}>Clear</button>`);
  const nx=RMC.next(s);put('.rcN',nx.length?`${LOCK}<b>More places</b>${nx.map(n=>`<span>${n[0]}<b>+${n[1]}</b></span>`).join('')}`:'');
  put('.rcW',Object.entries(RMC.LOOK).map(([k,o])=>`<button data-f="lk:${k}" aria-pressed="${(C.l||'plain')===k}" aria-label="${o.n}" title="${o.n}"><canvas data-k="${k}"></canvas></button>`).join(''));
  sheet(l,nm,s);}
/* the paper, only when its look, its name or its size changed; the samples one after the other */
function sheet(l,nm,s){const c=el.querySelector('.rcC>canvas'),w=Math.max(200,Math.round(c.clientWidth*Math.min(2,devicePixelRatio||1))),k=l.n+nm+w+(RMC.fok||0);if(c._k!==k){c._k=k;c.width=w;c.height=Math.round(w*1.4);const x=c.getContext('2d');x.scale(w/500,w/500);RMC.paper(x,500,700,l,nm);}
  for(const m of el.querySelectorAll('.rcW canvas')){const o=RMC.LOOK[m.dataset.k],z=Math.max(60,Math.round(m.clientWidth*Math.min(2,devicePixelRatio||1))),j=nm+z+(RMC.fok||0);if(m._k===j)continue;m._k=j;m.width=z;m.height=Math.round(z*1.4);const x=m.getContext('2d');x.scale(z/500,z/500);RMC.paper(x,500,700,o,nm);RMC.text(x,500,700,o,RMC.shown());}}
/* ---- dragging ---- */
function down(e){if(e.button||drag)return;const b=e.target.closest('[data-d]');if(!b)return;drag={id:b.dataset.d,c:!!b.dataset.c,x:e.clientX,y:e.clientY,p:e.pointerId,on:0};addEventListener('pointermove',move,true);addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);}
const over=(x,y)=>{const r=el.querySelector('.rcC').getBoundingClientRect();return x>r.left-12&&x<r.right+12&&y>r.top-12&&y<r.bottom+12;};
/* before which line it would stand (its own section only) */
function target(y){for(const n of el.querySelectorAll('.ln')){if(RMC.sec(n.dataset.l)!==RMC.sec(drag.id)||n.dataset.l===drag.id)continue;const r=n.getBoundingClientRect();if(y<r.top+r.height/2)return n;}return null;}
function move(e){const D=drag;if(!D)return;if(!D.on){if(Math.hypot(e.clientX-D.x,e.clientY-D.y)<7)return;D.on=1;D.g=document.createElement('div');D.g.className='rcD';D.g.innerHTML=`<i>${ICON[D.id]||''}</i><b>${esc(PLATES[D.id].n)}</b>`;el.appendChild(D.g);el.classList.add('dg');if(D.c)[...el.querySelectorAll('.ln')].find(n=>n.dataset.l===D.id)?.classList.add('me');snd('foley-paper-slide',.35,1.15);}
  D.g.style.transform=`translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%) rotate(${Math.max(-9,Math.min(9,(e.movementX||0)*.5))-3}deg)`;const o=over(e.clientX,e.clientY),t=o?target(e.clientY):null;D.t=t&&t.dataset.l;D.o=o;el.classList.toggle('ov',o);el.classList.toggle('aw',!o&&D.c);for(const n of el.querySelectorAll('.ln'))n.classList.toggle('bf',n===t);}
function up(e){removeEventListener('pointermove',move,true);removeEventListener('pointerup',up,true);removeEventListener('pointercancel',up,true);const D=drag;drag=null;if(!D||!D.on)return;last=performance.now();D.g.remove();el.classList.remove('dg','ov','aw');el.querySelector('.rcT')._h=null;if(e.type==='pointercancel'){paint();return;}
  if(D.o){const has=RMC.list().includes(D.id);if(!RMC.put(D.id,D.t)){paint();return full();}snd(has?'foley-paper-touch':'writing-pen-tick',.5);}else if(D.c){RMC.take(D.id);snd('writing-eraser',.45);}paint();}
/* ---- keys ---- */
addEventListener('keydown',e=>{if(!el||el.hidden)return;const a=document.activeElement,ty=a&&a.tagName==='INPUT';e.stopImmediatePropagation();
  if(e.code==='Escape'){e.preventDefault();return RMC.shut();}if(ty){if(e.code==='Enter')a.blur();return;}
  const n=a&&a.dataset&&a.dataset.c&&a.dataset.d;if(n&&(e.code==='Delete'||e.code==='Backspace')){e.preventDefault();RMC.take(n);snd('writing-eraser',.4);paint();el.focus();}
  else if(n&&(e.code==='ArrowUp'||e.code==='ArrowDown')){e.preventDefault();const L=RMC.list().filter(id=>RMC.sec(id)===RMC.sec(n)),i=L.indexOf(n),j=i+(e.code==='ArrowUp'?-1:1);if(j<0||j>=L.length)return;RMC.put(n,e.code==='ArrowUp'?L[j]:L[j+1]||null);snd('foley-paper-touch',.35);paint();}
  else if(e.code==='KeyE'||e.code==='KeyI'||e.code==='Use'){e.preventDefault();RMC.shut();}else if(!['Tab','Enter','Space','PageUp','PageDown'].includes(e.code)&&!/^F\d/.test(e.code))e.preventDefault();},true);
addEventListener('resize',()=>{if(el&&!el.hidden){EMN.paint(el.firstChild);paint();}});
RMC.fonts.then(()=>{RMC.fok=1;paint();});
/* ---- open and close ---- */
RMC.page=()=>{if(!RSL.V||!RSL.ready)return;if(!el)build();const p=$('rstPan');back=RSL.open?1:0;if(back){RSL.open=0;p.hidden=true;}q='';sec='';lev=0;can=0;el.querySelector('input').value='';el.hidden=false;document.body.classList.add('rmcOn');keys.clear();try{document.exitPointerLock();}catch(e){}EMN.paint(el.firstChild);LN=new Set(RMC.list());paint();el.querySelector('.rcG').scrollTop=0;el.focus({preventScroll:true});snd('props-page-turn',.6);};
RMC.shut=()=>{if(!el||el.hidden)return;if(drag&&drag.g)drag.g.remove();drag=null;el.classList.remove('dg','ov','aw');el.hidden=true;document.body.classList.remove('rmcOn');snd('foley-paper-slide',.45);if(back&&RSL.V){back=0;return rslOpen();}back=0;canvas.focus();try{if(fp)lockPointer();}catch(e){}};
RMC.isOpen=()=>!!el&&!el.hidden;
{const t0=rslTick;rslTick=function(dt){const r=t0.apply(this,arguments);if(el&&!el.hidden&&(pt-=dt)<=0){pt=.5;paint();}return r;};const s0=rslStop;rslStop=function(){const r=s0.apply(this,arguments);if(el&&!el.hidden){back=0;RMC.shut();}return r;};}
}
