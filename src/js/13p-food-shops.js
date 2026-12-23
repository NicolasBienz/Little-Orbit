/* ---------- where the ingredients are sold ----------
   The neon city's shops (13c) stock some, at galactic prices. La Crocante, the shop on Bolon, sells what grows on a fried plantain planet for much less: E at its
   shelves (or at a till) opens the same shop window, MSHOPS.bolon (kept beside the list, so the city's counters don't use it) */
{const by=n=>MSHOPS.find(s=>s.n===n);by("Pip's Farm Market").res.push('ftomato','fonion','fbasil','fcheese','fbeef','fpepp','favocado','fbeans');by('Neon Wares').res.push('frice','fnori','fnaruto','fsoy','fspring');}
MSHOPS.bolon={n:'La Crocante',i:'🧺',c:'#ffd84a',greet:'¡Bienvenido! Everything fresh this morning.',res:['fplantain','fcheese','fpork','fprawn','flime','fcilan','fonion','ftomato','favocado','fcoffee'],items:[],mul:6,who:'Pilar'};
{for(const k in FOOD_ING){if(FOOD_SRC[k])continue;const b=MSHOPS.bolon.res.includes(k),s=MSHOPS.find(S=>S.res.includes(k));FOOD_SRC[k]=b?s?'buy: Bolon or neon city':'buy: Bolon':s?'buy: neon city, '+s.n:'';}
 const p0=mshopResPrice;mshopResPrice=function(k){const S=MSHOPS[MSH.si];return S&&S.mul&&!$('mshop')?.hidden?Math.round(itemWorth(k)*S.mul):p0(k);};
 const r0=mshopRender;mshopRender=function(){r0();const S=MSHOPS[MSH.si],n=$('mshop').querySelector('.mshNote');if(S.who)$('mshG').textContent=`${S.who}: “${S.greet}”`;if(n)n.hidden=!S.items.length;};
 const b0=bolReach;bolReach=function(){const q=b0();if(q||!BOL.spots||!BOL.spots.store||!fp||BOL.carry||BOL.ride)return q;const o=bolFrame('store').o;if(fp.p.dot(o)<Math.cos(26/BOL_R))return q;const me=fp.p.clone().multiplyScalar(R+fp.y);let d=2.3;let s=null;for(const x of BOL.spots.store)if(x.k==='shelf'||x.k==='till'){const e=x.p.distanceTo(me);if(e<d){d=e;s=x;}}return s?{k:'grocery',t:'La Crocante',s:'Buy ingredients'}:q;};
 const u0=bolUse;bolUse=function(){const q=bolReach();if(q&&q.k==='grocery'){mshopOpen('bolon');try{sample('props-shop-bell',{g:.3});}catch(e){}return true;}return u0();};}
