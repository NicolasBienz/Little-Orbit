/* ---------- the Tab menu (#pins) and the Friends window (#friends, F) in the look of the Esc menu ----------
   The frame is the Esc menu's (z-escmenu.css, classes .emWrap .emBox .emIn .emNav .emPage), what stands on the pages is dressed in z-tabmenu.css. The pages' own code stays where it was:
   08 (pins, tabs), 12q5b companion, 12q8 quests, 12zw careers, 12i achievements, 13k profile and the Friends window's list, 14 Pip.
   There is one ink wash, one glove and one Little on his planet: they are lent to whichever of the menus is open and go back to the Esc menu when it closes (lend, back).
   However a menu opens or closes (many places write .hidden), sync sees it. body.tmOn hides what lies over the game (the list in z-escmenu.css).
   A new page: a button in #pinTabs, its box before #pinMain; rows are dressed by z-tabmenu.css (.emPage gives buttons, h3 and the scrolling). */
var TMN={cur:null};
{const P=$('pins'),F=$('friends'),K='#14112b',C='#f6ecd2',Y='#ffd24a',calm=matchMedia('(prefers-reduced-motion:reduce)'),nav=w=>w.querySelector('.emNav'),chosen=w=>w.querySelector('.emTabs [aria-selected=true]');
const uri=(vb,s)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><g stroke="${K}" stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>`)}")`;
const ART={lock:uri('0 0 40 44',`<path d="M12 21C10 8 15 4 20.500 4C27 4 31 9 28.500 21" fill="none" stroke-width="11"/><path d="M12 21C10 8 15 4 20.500 4C27 4 31 9 28.500 21" fill="none" stroke="#c9bda3" stroke-width="4.500"/><path d="M6 20C14 18 27 18 35 20C37 27 36 35 34 40C26 42 14 42 7 40C4 34 4 26 6 20Z" fill="#c9bda3" stroke-width="3.600"/><path d="M20.500 27L20.500 34" fill="none" stroke-width="5"/>`),
  ok:uri('0 0 44 36',`<path d="M4 19C8 20 13 25 16 30C21 19 30 9 41 4C32 13 24 23 18 34C15 35 13 34 12 32C10 27 7 23 4 19Z" fill="${Y}" stroke="${Y}" stroke-width="2.500"/>`),
  /* a worn ring of ink for a picture or a number to stand in */
  ring:uri('0 0 60 60',`<path d="M29 5C45 3 56 15 55 30C55 46 44 56 30 55C14 55 4 45 5 29C5 15 15 5 29 5Z" fill="#2c2347" stroke="${C}" stroke-width="3.600"/>`),
  moon:uri('0 0 240 240',`<path d="M120 7C180 5 232 54 233 118C235 182 184 232 121 233C58 234 8 184 7 121C6 58 57 8 120 7Z" fill="#ead9a8" stroke="none"/><g fill="none" stroke="#c9b173" stroke-width="4"><path d="M190 60C199 56 211 62 211 73C211 84 198 88 190 82M26 92C34 86 46 92 44 103C42 111 30 112 24 106M186 176C196 170 209 176 208 188M40 176C46 184 56 184 62 178"/></g>`)};
for(const w of[P,F])for(const k in ART)w.querySelector('.emBox').style.setProperty('--tm-'+k,ART[k]);
/* a pin without a picture of its own (08) */
TMN.pin='<svg viewBox="0 0 32 40" aria-hidden="true"><path d="M16 38C12 29 4 23 4.500 14.500C5 7 10 3 16.500 3C23 3 28 8 27.500 15C27 23 20 29 16 38Z" fill="#fffaf0" stroke="#14112b" stroke-width="3.200" stroke-linejoin="round"/><circle cx="16" cy="15" r="4.600" fill="#14112b"/></svg>';
/* Pip on his paper moon, like the others' portraits (13zy-co-7screen) */
const PIP=`<g stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M48 256C50 226 76 212 130 211C184 212 210 226 212 256C192 278 164 289 130 289C96 289 68 278 48 256Z" fill="#3f7fd8"/><path d="M92 214L92 250M168 214L168 250" stroke="${K}" stroke-width="17"/><path d="M92 213L92 250M168 213L168 250" stroke="#2f5a2a" stroke-width="8"/><path d="M84 252C112 247 148 247 176 252L178 282C150 291 110 291 82 282Z" fill="#2f5a2a"/>
 <path d="M113 196L113 216C122 226 138 226 147 216L147 196Z" fill="#b87f5a"/><path d="M78 120C66 138 68 162 80 168M182 120C194 138 192 162 180 168" fill="none" stroke="${K}" stroke-width="25"/><path d="M78 120C66 138 68 162 80 168M182 120C194 138 192 162 180 168" fill="none" stroke="#d9822b" stroke-width="15"/>
 <path d="M78 112C78 92 182 92 182 112C187 152 178 208 130 210C82 208 73 152 78 112Z" fill="#e0aa80"/><g stroke="none" fill="${K}"><ellipse cx="108" cy="146" rx="7" ry="11"/><ellipse cx="152" cy="146" rx="7" ry="11"/></g><path d="M100 126C105 121 112 121 117 125M143 125C148 121 155 121 160 126M126 152C120 162 124 168 133 166" fill="none" stroke-width="4"/><path d="M102 176C116 188 144 188 158 176C154 198 106 198 102 176Z" fill="#fffaf0" stroke-width="4"/><g fill="#c98058" stroke="none"><circle cx="92" cy="166" r="3"/><circle cx="100" cy="163" r="2.600"/><circle cx="168" cy="166" r="3"/><circle cx="160" cy="163" r="2.600"/></g>
 <path d="M82 98C80 52 96 34 130 34C164 34 180 52 178 98Z" fill="#f0c65a"/><path d="M82 82C110 92 150 92 178 82L178 98L82 98Z" fill="#d8382e" stroke-width="4"/><path d="M30 104C52 88 96 90 130 90C164 90 208 88 230 104C214 124 170 122 130 122C90 122 46 124 30 104Z" fill="#f0c65a"/><path d="M52 106C74 111 102 112 124 112M150 112C174 112 192 110 208 105M100 60C104 52 110 48 118 46" fill="none" stroke="#b98a2c" stroke-width="3.400"/></g>`;
/* ---- lent and given back ---- */
const lend=w=>{w.querySelector('.emBox').prepend($('emWash'));nav(w).append($('emStage'),$('emGlove'));},back=()=>{$('menu').prepend($('emWash'));$('emNav').append($('emStage'),$('emGlove'));};
let tm=0;
function show(w){TMN.cur=EMN.host=w;document.body.classList.add('tmOn');lend(w);EMN.paint();EMN.gy=null;EMN.at=null;EMN.point(chosen(w),1);w.querySelector('.emPage').scrollTop=0;
  w.classList.remove('in');void w.offsetWidth;w.classList.add('in');setTimeout(()=>w.classList.remove('in'),700);clearTimeout(tm);tm=setTimeout(()=>{if(!charR)showChar();step();},60);}
function hide(){const w=TMN.cur;clearTimeout(tm);TMN.cur=EMN.host=null;document.body.classList.remove('tmOn');w.classList.remove('in');back();EMN.at=null;if(!EMN.open)EMN.rest();if(w===F&&$('profView')&&!$('profView').hidden)profViewClose();}
function sync(){/* one at a time: the newer one stays */if(!P.hidden&&!F.hidden){if(TMN.cur===P){pinTab('map');P.hidden=true;}else F.hidden=true;}
  const w=!P.hidden?P:!F.hidden?F:null;if(w===TMN.cur)return;if(TMN.cur)hide();if(w)show(w);}
new MutationObserver(sync).observe(P,{attributes:true,attributeFilter:['hidden']});new MutationObserver(sync).observe(F,{attributes:true,attributeFilter:['hidden']});
/* 15 times a second while one is open: Little, and a portrait that isn't drawn yet */
function step(){clearTimeout(tm);if(!TMN.cur)return;try{if($('emStage').offsetParent)EMN.little();if(TMN.cur===F)faces();}catch(e){console.warn('tab menu',e);}tm=setTimeout(step,66);}
function faces(){const Q=COS.part;for(const f of F.querySelectorAll('.frFace')){const p=f._p;if(!p)continue;if(!f.firstChild){f.append(Q.disc());if(p.npc)f.firstChild.append(Q.svg('frPip','0 0 260 300',PIP));}if(!p.npc)Q.face(f.firstChild,{id:p.id,me:p.me,l:p.look});}
  if(COS.face.J||COS.face.q.length)COS.face.step();}
/* ---- pages ---- */
const slide=e=>{if(!calm.matches&&e)e.animate([{transform:'translateX(5%) skewX(-2deg)',opacity:0},{transform:'none',opacity:1}],{duration:170,easing:'cubic-bezier(.2,.8,.3,1)'});};
{const t0=pinTab;pinTab=function(p){const was=P.dataset.p;/* the page's own picture of him needs the small renderer at its own size */if(p==='char'&&!P.hidden)EMN.rest();const r=t0.apply(this,arguments);P.dataset.p=p;if(TMN.cur===P&&!P.hidden){EMN.point(chosen(P));if(p!==was){const g=P.querySelector('.emPage');g.scrollTop=0;slide([...g.querySelectorAll('#pinExtra>*,.emPage>*')].find(e=>e.id!=='pinExtra'&&e.offsetParent));}}return r;};P.dataset.p='map';}
/* somebody's profile stands in the place of the list: the word leads back to it */
TMN.view=()=>{const v=$('profView');v.scrollTop=0;if(!v._on){v._on=1;v.addEventListener('pointerover',eye);}slide(v.querySelector('.pvBody'));};
$('frAll').onclick=()=>{if($('profView')&&!$('profView').hidden)profViewClose();};
/* Esc: from a profile to the list, from the list back to the game (not on to the Esc menu) */
addEventListener('keydown',e=>{if(e.code!=='Escape'||F.hidden||!$('menuWrap').hidden||!$('inv').hidden)return;e.preventDefault();e.stopPropagation();if($('profView')&&!$('profView').hidden)profViewClose();else $('frX').click();},true);
/* ---- mouse ---- */
const eye=e=>{const l=e.target.closest('button,input,li,article,.pinRow,.ach,.pfAr,.frPr,#pinMail,.fr');if(l)EMN.look=l;};
for(const w of[P,F]){const n=nav(w);n.addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b&&TMN.cur===w)EMN.point(b);});n.addEventListener('pointerleave',()=>{if(TMN.cur===w)EMN.point(chosen(w));});n.addEventListener('focusin',e=>{const b=e.target.closest('button');if(b&&TMN.cur===w)EMN.point(b);});
  w.querySelector('.emPage').addEventListener('pointerover',eye);
  /* a click beside it closes it, not while it opens */w.addEventListener('pointerdown',e=>{if(e.target===w&&!w.classList.contains('in'))$(w===P?'pinsX':'frX').click();});}
let rs=0;addEventListener('resize',()=>{if(!TMN.cur)return;clearTimeout(rs);rs=setTimeout(()=>{if(!TMN.cur)return;EMN.paint();EMN.at=null;EMN.point(chosen(TMN.cur),1);},60);});}
