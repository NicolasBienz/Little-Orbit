/* ---------- the other players of the Corner Store's city (13cp0; plan and who does what: tools/worlds/store/players/PLAN.md) ----------
   The user's wish (27 Dec): people who simulate real players. Each has his own way of playing, his own lot with what he built on it (restaurant, hotel, zoo, or a shop for one way of playing), his own character and rocket. Only in the city ('store').
   NPL.L = the players: {id, nm, st how he plays, k what he runs ('shop'|'restaurant'|'hotel'|'zoo'|'park'), sh the name over his door, lv level 1..30 (what he can make, how fine his shelves are), m how dear he is, [w, h] the lot his plan (13cp1b...) is drawn for: as wide and as deep or bigger, never turned; over 10 tiles = one of the big one-floor lots (13cb), of which three always stay for you, on [hour, length] of his day in UTC, c his colour}.
   Everything about them follows from the clock and their id, so it is the same after a reload and for everybody: NPL.on(p, t) is he online · NPL.rnd(p, salt) → a random row that is always the same one · NPL.win(p, minutes) the number of the time window he is in (his next delivery).
   Lots: st.npl = {player id: lot id} in the city's save, given out once, the nearest to the landing first, never one that is yours, one for a commission or one of the builder's district. A lot of theirs has .npc = player id and .owner = 'npc': storeBuy, storeMine and storeCheck leave it alone.
   Prices: NPL.price(p, k). A thing's worth (itemWorth, 13zz9: materials + the work it takes at the rank that can make it) times how dear he is. Always more than anybody in the game pays for it, so nobody earns by carrying things from one shop to the next; far below the eight keepers (ten times), who stay for whoever finds no player selling it.
   13cp1 what they built · 13cp2 how they look, their rockets, their day · 13cp3 the shops · 13cp4 restaurants, hotels, zoos and the park with you as the guest. */
var NPL={V:1,L:[
 {id:'orla',nm:'OreOrla',st:'mining',k:'shop',sh:'Orla’s Ore',lv:24,m:1.25,w:6,h:6,on:[6,14],c:'#e8b84a'},
 {id:'grit',nm:'Grit77',st:'mining',k:'shop',sh:'Grit & Gems',lv:13,m:1.18,w:5,h:5,on:[17,12],c:'#7fd0e8'},
 {id:'vex',nm:'Vexblade',st:'melee',k:'shop',sh:'The Sharp End',lv:22,m:1.35,w:6,h:6,on:[13,13],c:'#d8403a'},
 {id:'boom',nm:'BoomBettina',st:'guns',k:'shop',sh:'Bettina’s Big Bangs',lv:27,m:1.45,w:7,h:7,on:[9,13],c:'#f08030'},
 {id:'tank',nm:'TinTank',st:'armour',k:'shop',sh:'Tin Tank Armour',lv:18,m:1.3,w:5,h:5,on:[20,12],c:'#9aa8b8'},
 {id:'moss',nm:'Mossy_Wick',st:'magic',k:'shop',sh:'Wick’s Potions',lv:21,m:1.3,w:5,h:5,on:[15,14],c:'#a77bf0'},
 {id:'fizz',nm:'FizzWhizz',st:'magic',k:'shop',sh:'Fizz & Phials',lv:9,m:1.15,w:4,h:5,on:[3,12],c:'#55d8b0'},
 {id:'turn',nm:'TurnipTom',st:'farm',k:'shop',sh:'Tom’s Patch',lv:16,m:1.15,w:6,h:6,on:[5,13],c:'#f0c040'},
 {id:'clover',nm:'CloverKay',st:'farm',k:'shop',sh:'Kay’s Pantry',lv:25,m:1.3,w:5,h:6,on:[12,13],c:'#6fc85a'},
 {id:'cog',nm:'CogDaddy',st:'factory',k:'shop',sh:'Cog Yard',lv:26,m:1.3,w:7,h:7,on:[7,14],c:'#e0873a'},
 {id:'volt',nm:'Voltina',st:'electro',k:'shop',sh:'Voltina’s Parts',lv:20,m:1.4,w:5,h:5,on:[18,13],c:'#ffe04a'},
 {id:'gizmo',nm:'GizmoJo',st:'tools',k:'shop',sh:'Jo’s Gadgets',lv:23,m:1.35,w:5,h:5,on:[11,12],c:'#19d0ff'},
 {id:'plum',nm:'PlumbBob',st:'house',k:'shop',sh:'Bob’s Better Homes',lv:19,m:1.3,w:7,h:7,on:[8,13],c:'#c87850'},
 {id:'fern',nm:'FernGully9',st:'garden',k:'shop',sh:'Fern & Fountain',lv:15,m:1.2,w:6,h:6,on:[14,13],c:'#4fae62'},
 {id:'dabs',nm:'DabsMcFrame',st:'art',k:'shop',sh:'Dabs Gallery',lv:17,m:1.4,w:5,h:6,on:[16,13],c:'#ff6ab0'},
 {id:'coral',nm:'CoralCarl',st:'sea',k:'shop',sh:'Carl’s Catch',lv:20,m:1.25,w:5,h:5,on:[4,13],c:'#3aa0e0'},
 {id:'nood',nm:'NoodleKnight',st:'chef',k:'restaurant',sh:'The Noodle Knight',lv:22,m:1.25,w:7,h:7,on:[10,14],c:'#e84a3a'},
 {id:'mamma',nm:'MammaMeteor',st:'chef',k:'restaurant',sh:'Meteor Pizza',lv:28,m:1.45,w:8,h:8,on:[16,14],c:'#48a860'},
 {id:'syrup',nm:'SirSyrup',st:'chef',k:'restaurant',sh:'Sir Syrup’s Breakfast',lv:11,m:1.15,w:6,h:6,on:[4,14],c:'#f0a050'},
 {id:'snooze',nm:'SnoozeSue',st:'host',k:'hotel',sh:'The Long Snooze',lv:23,m:1.3,w:8,h:8,on:[0,15],c:'#6a78d8'},
 {id:'baron',nm:'BaronBnB',st:'host',k:'hotel',sh:'Baron’s Rooms',lv:12,m:1.15,w:6,h:6,on:[12,14],c:'#b08a5a'},
 {id:'zed',nm:'ZooZed',st:'zoo',k:'zoo',sh:'Zed’s Zoo',lv:25,m:1.3,w:12,h:12,on:[7,14],c:'#88c048'},
 {id:'wool',nm:'WoollyWanda',st:'zoo',k:'zoo',sh:'Wanda’s Pets',lv:14,m:1.15,w:7,h:7,on:[15,13],c:'#e8a0c0'},
 {id:'loop',nm:'LoopyLu',st:'park',k:'park',sh:'Loopyland',lv:27,m:1.35,w:14,h:14,on:[11,14],c:'#ff4a8a'}]};
{
NPL.by={};for(const p of NPL.L)NPL.by[p.id]=p;
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;};
NPL.rnd=(p,salt='')=>{let a=hash(p.id+'|'+salt);return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
/* online: his hours of the day, a little earlier or later from day to day, with one break */
NPL.on=(p,t=Date.now())=>{const H=36e5,D=24*H;for(const d of[0,-1]){const day=Math.floor(t/D)+d,r=NPL.rnd(p,'day'+day),a=day*D+(p.on[0]+r()*1.5-.75)*H,L=(p.on[1]+r()*2-1)*H,b=a+L*(.35+r()*.3),bl=(.4+r()*.7)*H;if(t>=a&&t<a+L&&!(t>=b&&t<b+bl))return true;}return false;};
NPL.win=(p,min)=>Math.floor((Date.now()/6e4+NPL.rnd(p,'win')()*min)/min);
/* one of k with this player, ₵ (0: nobody can say what it is worth) */
NPL.price=(p,k)=>{const w=itemWorth(k);if(!(w>0))return 0;const day=Math.floor(Date.now()/864e5),r=NPL.rnd(p,k+day)()*.12-.06;/* a little up and down from day to day */
 const G=MCF_GOODS[k];return Math.max(1,Math.ceil(Math.max(w*(p.m+r),w*1.08,ecoTop(k)*1.02,G&&G.tier?G.w*2.44:0)));};
/* ================= the lots ================= */
const mine=(st,id,L)=>L.owner==='you'||L.ncb||L.com;
NPL.lotOf=(id,st=state)=>{const l=st&&st.npl&&st.npl[id];return l&&st.lots[l]&&st.lots[l].npc===id?l:null;};
NPL.at=lot=>{const L=state&&state.lots&&state.lots[lot];return L&&L.npc?NPL.by[L.npc]||null:null;};
/* give everybody a lot (once; whoever has none yet gets one later). The big ones choose first, each the nearest that is big enough and not much too big */
NPL.give=st=>{if(!st||!st.lots)return st;const N=st.npl=st.npl||{};let n=0;for(const id in N){const L=st.lots[N[id]];if(!NPL.by[id]||!L||L.npc!==id||mine(st,N[id],L)){if(L&&L.npc===id&&L.owner==='npc'){delete L.npc;delete L.owner;}delete N[id];n++;}}
 const la=st.landing&&(st.landing.p||st.landing),at=new V3(...(Array.isArray(la)?la:[0,0,1])).normalize(),RR=(st.size||STORE_SIZE)/2,free=Object.entries(st.lots).filter(([id,L])=>L.sale&&!L.owner&&!mine(st,id,L)).map(([id,L])=>({id,L,d:new V3(...L.c).normalize().angleTo(at)*RR}));
 /* the big one-floor lots (13cb) are only for the zoo and the park, and three of them always stay out of it */let bigN=Math.max(0,Object.values(st.lots).filter(L=>L.one&&!L.npc).length-3);
 for(const p of NPL.L.filter(p=>!N[p.id]).sort((a,b)=>b.w*b.h-a.w*a.h)){let best=null,bs=1e9;const wantBig=p.w>10||p.h>10;if(wantBig&&bigN<1)continue;for(const q of free){if(q.used||!!q.L.one!==wantBig||q.L.w<p.w||q.L.h<p.h)continue;
   const s=q.d+(q.L.w*q.L.h-p.w*p.h)*(wantBig?9:6);if(s<bs){bs=s;best=q;}}
  if(!best)continue;best.used=1;if(wantBig)bigN--;const L=best.L;L.npc=p.id;L.owner='npc';delete L.sale;N[p.id]=best.id;for(const k in st.items){const x=st.items[k];if(x.type==='csale'&&x.sale===best.id)delete st.items[k];}n++;}
 NPL.gave=n;return st;};
{const s0=storeState;storeState=function(...a){const st=s0(...a);try{const n0=JSON.stringify(st&&st.npl||0);NPL.give(st);if(st&&JSON.stringify(st.npl||0)!==n0)STORE.set(SKEY,st);}catch(e){console.warn('players: lots',e);}return st;};}
}
