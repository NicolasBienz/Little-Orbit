/* ---------- perks (13zy-perks) ---------- Three a class, chosen in the class editor; they count only while he plays with that class (War Zone, Maze): ARMS.perk(id). This file must come after 13zy-moves (DSH).
   Opened by fighting: `at` = weapon levels won, all weapons together (ARMS.sum); 'boss' by the first boss beaten. PK = how much each does, in one place.
   Where they work: reload, swap, rate = the clock of a gun's tracks and a blow's (ARMS.gunT in 13zx-guns-1, ARMS.spd, ARMS.draw in 13zx-weapons-0), so hands, parts and sounds stay in step · steps needNotice · wind staUse · medic useTick, heal · dash DSH · pocket clasCap · scav drop in 13f9d · ko, boss here. */
var PKN={reload:1.4,swap:2,rate:1.2,blow:1.15,steps:.6,wind:.65,medic:1.6,mheal:1.25,dash:1.4,dcost:.7,pocket:1.5,scav:1.8,ko:4,kobig:20};
{const x=n=>'×'+(+n.toFixed(2)),pc=n=>(n>1?'+':'−')+Math.round(Math.abs(n-1)*100)+'%';
ARMS.P={
 reload:{n:'Fast reload',at:1,stats:[['Reload speed',pc(PKN.reload)]],ic:'<path d="M11 9h9l-1 19h-9z" fill="#8c98a4"/><path d="M11 14h9M10.800 19h9"/><path d="M26 17V5M22.500 8.500 26 5l3.500 3.500" stroke="#2f9a4a" stroke-width="3"/><path d="M4 23V11" stroke="#2f9a4a" stroke-width="3"/>'},
 swap:{n:'Fast weapon swap',at:2,stats:[['Swap speed',x(PKN.swap)]],ic:'<path d="M5 12h20M20 6l6 6-6 6" stroke="#2f7fe0" stroke-width="4"/><path d="M27 22H8M12 17l-5 5 5 5" stroke="#e0452f" stroke-width="4"/>'},
 rate:{n:'Fast fire',at:4,stats:[['Fire rate',pc(PKN.rate)],['Blow speed',pc(PKN.blow)]],ic:'<path d="M3 8h12l4 2-4 2H3zM8 15h12l4 2-4 2H8zM13 22h12l4 2-4 2H13z" fill="#ffb52e"/>'},
 boss:{n:'Boss refill',boss:1,stats:[['Boss beaten','items back']],ic:'<path d="M9 14c0-8 14-8 14 0v5c0 6-14 6-14 0z" fill="#a34be0"/><path d="M9 11 4 5M23 11l5-6"/><path d="M13 14v2M19 14v2" stroke-width="3"/><path d="M12.500 20h7"/><path d="M25 19v10M20 24h10" stroke="#2f9a4a" stroke-width="3.400"/>'},
 steps:{n:'Quiet steps',at:6,stats:[['Noticed from',x(PKN.steps)]],ic:'<path d="M10 4c5 0 5 9 3 12l-6 0C4 12 5 4 10 4z" fill="#6fb7d6"/><path d="M7 19.500h6c.5 5-6 5-6 0z" fill="#6fb7d6"/><path d="M22 9c5 0 5 8 3 11h-6c-3-4-2-11 3-11z" fill="#6fb7d6"/><path d="M19 23.500h6c.5 5-6 5-6 0z" fill="#6fb7d6"/>'},
 wind:{n:'More stamina',at:8,stats:[['Stamina cost',x(PKN.wind)]],ic:'<path d="M15 4v11c0 4-1 11-6 11-7 0-5-13 0-17 3-2 4 1 4 5" fill="#ff8f8f"/><path d="M17 4v11c0 4 1 11 6 11 7 0 5-13 0-17-3-2-4 1-4 5" fill="#ff8f8f"/>'},
 medic:{n:'Quick healing',at:11,stats:[['Healing speed',pc(PKN.medic)],['Health',pc(PKN.mheal)]],ic:'<path d="M12 5h8v7h7v8h-7v7h-8v-7H5v-8h7z" fill="#e0452f"/>'},
 dash:{n:'Long dash',at:14,stats:[['Dash',pc(PKN.dash)],['Dash cost',x(PKN.dcost)]],ic:'<path d="M12 5l12 11-12 11 3-11z" fill="#ffd23f"/><path d="M3 9h5M2 16h7M3 23h5"/>'},
 pocket:{n:'Bigger pockets',at:17,stats:[['Items',pc(PKN.pocket)]],ic:'<path d="M6 11h20v14c0 3-20 3-20 0z" fill="#a8682f"/><path d="M6 11c0-6 20-6 20 0l-1 5H7z" fill="#c98a4a"/><path d="M14 16h4v4h-4z" fill="#ffd23f"/>'},
 scav:{n:'More ammunition',at:20,stats:[['Rounds found',pc(PKN.scav)]],ic:'<path d="M4 27V13c0-3 1-5 3-7 2 2 3 4 3 7v14zM13 27V13c0-3 1-5 3-7 2 2 3 4 3 7v14zM22 27V13c0-3 1-5 3-7 2 2 3 4 3 7v14z" fill="#ffb52e"/><path d="M4 21h6M13 21h6M22 21h6"/>'},
 ko:{n:'Health per knockout',at:24,stats:[['Knockout','+'+PKN.ko+' health'],['Mini boss','+'+PKN.kobig]],ic:'<path d="M16 27C2 18 4 6 10 6c4 0 6 4 6 4s2-4 6-4c6 0 8 12-6 21z" fill="#e0452f"/><path d="M16 12l-3 5h6l-3 5" stroke="#fff"/>'}};
const beat=()=>{let n=ARMS.st().b||0;for(const k in profile.beat||{})n+=profile.beat[k]||0;return n;};
ARMS.pOpen=k=>{const p=ARMS.P[k];return!!p&&(CREATIVE||(p.boss?beat()>=p.boss:ARMS.sum()>=p.at));};
ARMS.pWhy=k=>{const p=ARMS.P[k];return p.boss?'Beat a boss':`Weapon levels ${Math.min(p.at,ARMS.sum())} / ${p.at}`;};
/* ---- the clocks ---- */
const RE={reload:1,empty:1,rs:1,ro:1,re:1},FI={fire:1,last:1,fan:1,fanin:1};
ARMS.gunT=g=>{const k=g.kind;if(!k||g.own===false)return 1;let v=1;if(RE[k]){if(ARMS.perk('reload'))v=PKN.reload;}else if(k==='draw'||k==='away'){if(ARMS.perk('swap'))v=PKN.swap;}else if(FI[k]&&ARMS.perk('rate'))v=PKN.rate;return ARMS.gmul?v*(ARMS.gmul(g.id,k)||1):v;};
ARMS.gunCool=id=>(ARMS.perk('rate')?PKN.rate:1)*(ARMS.gmul?ARMS.gmul(id,'fire')||1:1);
ARMS.spd=(W,A)=>(ARMS.perk('rate')?PKN.blow:1)*(ARMS.blow?ARMS.blow(W,A):1);
ARMS.draw=()=>ARMS.perk('swap')?PKN.swap:1;
/* ---- the body ---- */
{const n0=needNotice;needNotice=function(){return n0()*(ARMS.perk('steps')?PKN.steps:1);};
 const s0=staUse;staUse=function(v){return s0(v*(ARMS.perk('wind')?PKN.wind:1)*(ARMS.light||1));};
 const u0=useTick;let mend=0;useTick=function(dt){if(!VIT.use||!ARMS.perk('medic'))return u0(dt);mend=1;try{return u0(dt*PKN.medic);}finally{mend=0;}};
 const h0=heal;heal=function(n){return h0(mend?Math.round(n*PKN.mheal):n);};
 const D0=DSH.D,C0=DSH.COST,g0=DSH.go;DSH.go=()=>{const on=ARMS.perk('dash');DSH.D=on?D0*PKN.dash:D0;DSH.COST=on?C0*PKN.dcost:C0;return g0();};}
/* the War Zone's own: generals and the wanted ones */{const c0=PW.count;PW.count=(w,k,n)=>{const r=c0(w,k,n);if(w==='sparta'&&(k==='gens'||k==='bounty'))safe(()=>ARMS.boss(1));return r;};}
/* more of each thing that isn't one of a kind: of the class being filled, else the one on the screen */
{const c0=clasCap;clasCap=function(k){const n=c0(k);if(n<2)return n;const C=ARMS.ctx||clasL().L[clasL().s];return C&&C.p&&C.p.includes('pocket')&&ARMS.pOpen('pocket')?Math.ceil(n*PKN.pocket):n;};}
ARMS.onKill=n=>{if(n>=8&&ARMS.perk('ko')&&fp&&!VIT.down&&hpNow()<hpMax())heal(n>=150?PKN.kobig:PKN.ko);};
/* a boss is beaten: what he took along is back. Never more than he took */
ARMS.onBoss=()=>{if(!ARMS.perk('boss'))return;const c=profile.clOn,r=profile.res,L=[];for(const k in c.got){if(!clasItem(k))continue;const w=(c.b0[k]||0)+c.got[k];if((r[k]||0)<w){r[k]=w;L.push(k);}}if(!L.length)return;hotSig='';hotSync();renderHot();ARMS.say(ARMS.svg(ARMS.P.boss.ic),'Items back',`<span class="bk">${L.map(k=>ICON[k]||'').join('')}</span>`);try{sample('foley-wood-slide',{g:.3,rate:1.4});sample('ck-clink',{g:.35,rate:1.1,at:.1});}catch(e){}};
/* he lands with his guns loaded: out of the rounds he took along (what is in a magazine is his when he is home again: profile.guns) */
{const b0=clasBegin;clasBegin=function(to,C){b0(to,C);const c=profile.clOn;if(c)safe(()=>{for(const k of c.w){if(!k||!GUN.L[k])continue;const D=GUN.def(k),a=GUN.AMMO[D.ammo][0],G=profile.guns||(profile.guns={}),n=G[k]&&G[k].n||0,m=c.cr?Math.max(0,D.mag-n):Math.max(0,Math.min(D.mag-n,profile.res[a]||0));if(!m)continue;if(!c.cr)profile.res[a]-=m;G[k]={...G[k],n:n+m};if(GUN.S.id===k)GUN.S.n=n+m;}});};}
document.head.insertAdjacentHTML('beforeend','<style>#armUp u{text-decoration:none;margin-right:10px}#armUp .bk{display:flex;gap:6px}#armUp .bk img,#armUp .bk svg{width:30px;height:30px;object-fit:contain}</style>');
}
