/* ---------- the inbox (13zx-party-0-mail) ----------
   Tab menu › Inbox: letters with date and sender, the newest on top, a red number on the tab for the unread ones.
     MAIL.send({from, t title, x [lines], rows [[what, how much]], q [[what a guest said, stars]], k kind, act {n, do: id}})  a letter of his own: kept in profile.party.box, the last MAIL.MAX.
     MAIL.live = f() → the invitations of other players that are open just now (13zx-party-4-net); they aren't saved, only which ones he has read (profile.party.rd) or put away (.gone).
     MAIL.acts[id] = f(letter)   what the button under a letter does.
   Everything of others comes cleaned (PNET.clean) and is escaped here once more. Letters: Pip's first one, one after each party (13zx-party-2-host), invitations. Look: z-party.css.
   PTY.data() = profile.party = {box, rd, gone, cur the party going on, log the last parties, tk who has paid for which, my tickets}. */
var PTY={};
var MAIL={MAX:40,live:()=>[],acts:{},open:null};
{
PTY.data=()=>{const P=profile.party&&typeof profile.party==='object'?profile.party:profile.party={};for(const k of['box','log'])if(!Array.isArray(P[k]))P[k]=[];for(const k of['rd','gone','tk','my'])if(!P[k]||typeof P[k]!=='object')P[k]={};return P;};
const svg=d=>`<svg viewBox="0 0 28 28" aria-hidden="true"><g fill="#fff7e4" stroke="#14112b" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
PTY.svg=svg;const IC=PTY.IC={letter:svg('<path d="M3 7h22v15H3Z"/><path d="m3 7 11 9L25 7" fill="none"/>'),invite:svg('<path d="M3 7h22v15H3Z" fill="#ffb0d0"/><path d="m3 7 11 9L25 7" fill="none"/><path d="m14 11 1.600 3.200 3.400.5-2.500 2.400.6 3.400-3.100-1.600-3.100 1.600.6-3.400L9 14.700l3.400-.5Z" fill="#ffd84a"/>'),
 book:svg('<path d="M4 6c4-2 7-1 10 1 3-2 6-3 10-1v16c-4-2-7-1-10 1-3-2-6-3-10-1Z"/><path d="M14 7v16M7 10h4M7 14h4M17 10h4M17 14h4" fill="none"/>'),
 party:svg('<path d="M4 25 11 9l8 8Z" fill="#f6c95a"/><path d="m7 18 5 5" fill="none"/><path d="M15 8c0-3 2-4 4-4M20 13c3-1 4 0 5 1M17 11l4-4" fill="none"/><circle cx="24" cy="5" r="1.500" fill="#ff6a9a"/><circle cx="12" cy="4" r="1.500" fill="#7ac0ff"/><circle cx="24" cy="19" r="1.500" fill="#6fd37a"/>')};
const save=()=>saveProfile();
MAIL.send=o=>{const P=PTY.data(),L={id:'l'+Date.now().toString(36)+(Math.random()*1296|0).toString(36),at:Date.now(),k:'letter',...o};P.box.unshift(L);P.box.length=Math.min(P.box.length,MAIL.MAX);const on=new Set(P.box.map(q=>q.id));for(const k in P.rd)if(!on.has(k)&&P.rd[k]<Date.now()-864e5)delete P.rd[k];for(const k in P.gone)if(P.gone[k]<Date.now()-864e5)delete P.gone[k];save();badge();if(!$('pins').hidden)paint();return L;};
MAIL.list=()=>{const P=PTY.data();let I=[];try{I=MAIL.live()||[];}catch(e){}return[...I.filter(q=>!P.gone[q.id]),...P.box];};
MAIL.unread=()=>{const P=PTY.data();return MAIL.list().filter(q=>!P.rd[q.id]).length;};
/* ================= the tab ================= */
const b=document.createElement('button');b.setAttribute('role','tab');b.dataset.p='mail';b.setAttribute('aria-selected','false');b.innerHTML=`<span class="mlI">${IC.letter}</span> Inbox <em hidden></em>`;$('pinTabs').querySelector('[data-p=map]').after(b);
/* and on the map's corner: a small letter while something waits (walking, nothing open) */
const chip=document.createElement('div');chip.id='mailChip';chip.hidden=true;document.body.appendChild(chip);
let was=-1,bt=0;function badge(){if(typeof profile==='undefined'||!profile)return;const n=MAIL.unread(),e=b.querySelector('em');if(n!==was){was=n;e.textContent=n;e.hidden=!n;b.setAttribute('aria-label',n?`Inbox, ${n} unread`:'Inbox');}
 const inv=n&&fp&&!fp.inRocket&&!flight&&!intro&&!(typeof PAV!=='undefined'&&PAV.on)&&$('pins').hidden&&!mousePanel(),h=inv?`${IC.letter}<b>${n}</b><kbd>Tab</kbd>`:'';if(chip._h!==h){chip._h=h;chip.innerHTML=h;chip.hidden=!h;}}
MAIL.badge=badge;
const when=t=>{const d=new Date(t),s=(Date.now()-t)/1000;if(s<90)return'Just now';if(s<3600)return`${Math.round(s/60)} min ago`;const D=new Date();return d.toDateString()===D.toDateString()?d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString([],{day:'numeric',month:'short'})+' '+d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});};
MAIL.when=when;let sel=null;
const stars=n=>typeof BZV!=='undefined'&&BZV.stars?BZV.stars(n):n+'';
function letter(q){if(!q)return'<div class="mlN">No letters</div>';const body=q.html?q.html(q):`${(q.x||[]).map(l=>`<p>${esc(l)}</p>`).join('')}${q.rows?`<dl>${q.rows.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(String(v))}</dd></div>`).join('')}</dl>`:''}${q.q?q.q.map(([t,n,w])=>`<blockquote>${stars(+n||3)}<span>${esc(t)}</span>${w?`<small>${esc(w)}</small>`:''}</blockquote>`).join(''):''}`;
 return`<header><i>${IC[q.k]||IC.letter}</i><div><h3>${esc(q.t||'Letter')}</h3><small>${esc(q.from||'')} · ${when(q.at)}</small></div>${q.live?'':`<button data-m="del" aria-label="Throw it away">✕</button>`}</header><div class="mlB">${body}</div>${q.act&&MAIL.acts[q.act.do]?`<button class="mlA" data-m="act" ${q.act.off?'disabled':''}>${esc(q.act.n)}</button>`:''}${q.live?'<button class="mlP" data-m="del">Put it away</button>':''}`;}
/* what is on the screen is changed, not made again: a button pressed just then keeps its click, a list its place */
const same=(a,b)=>{if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName)return false;if(a.nodeType!==1){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return true;}if(a.childNodes.length!==b.childNodes.length)return false;for(const q of[...a.attributes])if(!b.hasAttribute(q.name))a.removeAttribute(q.name);for(const q of[...b.attributes])if(a.getAttribute(q.name)!==q.value)a.setAttribute(q.name,q.value);for(let i=0;i<a.childNodes.length;i++)if(!same(a.childNodes[i],b.childNodes[i]))a.replaceChild(b.childNodes[i].cloneNode(true),a.childNodes[i]);return true;};
PTY.draw=(el,h)=>{const t=el.cloneNode(false);t.innerHTML=h;if(!el.firstChild||!same(el,t))el.innerHTML=h;};
function paint(){const el=$('mailBox');if(!el||el.hidden)return;const P=PTY.data(),L=MAIL.list();if(!L.some(q=>q.id===sel))sel=L[0]?L[0].id:null;const q=L.find(q=>q.id===sel);if(q&&!P.rd[q.id]){P.rd[q.id]=Date.now();save();badge();}
 const h=`<div class="mlL" role="listbox" aria-label="Letters">${L.map(q=>`<button role="option" data-l="${esc(q.id)}" aria-selected="${q.id===sel}" class="${P.rd[q.id]?'':'new'}"><i>${IC[q.k]||IC.letter}</i><span><b>${esc(q.t||'Letter')}</b><small>${esc(q.from||'')} · ${when(q.at)}</small></span></button>`).join('')||'<p class="mlN">No letters</p>'}</div><article class="mlR">${letter(q)}</article>`;
 if(el._h===h)return;const s=el.querySelector('.mlL')?.scrollTop||0,f=document.activeElement&&el.contains(document.activeElement)?document.activeElement.dataset.l||'':'';el._h=h;PTY.draw(el,h);const l=el.querySelector('.mlL');l.scrollTop=s;if(f)[...l.children].find(e=>e.dataset.l===f)?.focus();}
MAIL.paint=paint;
function click(e){const l=e.target.closest('[data-l]'),m=e.target.closest('[data-m]');if(l){sel=l.dataset.l;try{sample('props-page-turn',{g:.25});}catch(x){}paint();return;}if(!m)return;const q=MAIL.list().find(q=>q.id===sel);if(!q)return;const P=PTY.data();
 if(m.dataset.m==='del'){if(q.live)P.gone[q.id]=Date.now();else P.box=P.box.filter(x=>x.id!==q.id);sel=null;save();badge();paint();}else if(q.act&&MAIL.acts[q.act.do])MAIL.acts[q.act.do](q);}
{const f0=pinTab;pinTab=function(p){const r=f0.apply(this,arguments);let el=$('mailBox');if(p==='mail'){if(!el){el=document.createElement('div');el.id='mailBox';$('pinMain').before(el);el.addEventListener('click',click);}el.hidden=false;el._h=null;$('pins').classList.add('wide');paint();}else if(el)el.hidden=true;return r;};}
MAIL.show=id=>{if($('pins').hidden)togglePins();sel=id||sel;pinTab('mail');};
/* the first letter, from Pip, once he walks about on a planet of his own */
const first=()=>{const P=PTY.data();if(P.hi||CREATIVE||intro||flight||!fp||!bizHere()||(profile.level||0)<1&&!profile.newHome)return;P.hi=1;MAIL.send({from:`${FRIEND.name}, ${FRIEND.planet}`,t:'You have a mailbox now',x:['Hello neighbour!','The post rocket goes round again, so you get letters now. Everybody writes here: friends, guests, whoever throws a party.','Speaking of which: I can dance. I am not good at it, but I can. If you ever put up a ticket stand and some music, send me an invitation.']});};
{const b0=bolTick;bolTick=function(dt){b0(dt);if((bt-=dt)<=0){bt=1;safe(()=>{first();badge();paint();});}};}
}
