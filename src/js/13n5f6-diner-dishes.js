/* ---------- the player's diner: dishes that get better, the dish of the day (13n5f6) ----------
   What makes it last: every dish has a rank by how many of it were sold (S.sold, here and from afar): bronze, silver, gold at DR_AT. A rank brings more tips on that dish (DR_TIP), never a higher price: what a dish costs follows its Food level and its ingredients (the user's rule, rslWorth).
   S.day.hot = the dish of the day: one of those he can cook, another one than the day before, from three dishes on. Some guests wish for it (N.wk, as other wishes), tips on it are half as much again, and it counts for a goal (S.hotN).
   RSL.rank(id,S) 0..3 · RSL.goldN(S) how many are golden · RSL.hot(S) id or null · RSL.dishTip(S,ids) what tips are multiplied by · RSL.dishRow(id,S) for the menu in 13n5f3. Goals: GO in 13n5f5. Test: tools/restaurant/lot/dishes.js */
{const DR_AT=[20,80,250],DR_TIP=[0,.1,.2,.35],DR_N=['','Bronze','Silver','Gold'],DR_C=['','#d98a4c','#d5dbe6','#ffd84a'],HOT_TIP=.5;
const rk=n=>n>=DR_AT[2]?3:n>=DR_AT[1]?2:n>=DR_AT[0]?1:0;
const medal=k=>`<svg viewBox="0 0 32 32" aria-hidden="true"><g stroke="#14112b" stroke-width="2.6" stroke-linejoin="round"><path d="M9 4h14l-4 11h-6z" fill="#e4574a"/><circle cx="16" cy="20" r="9.500" fill="${DR_C[k]}"/></g></svg>`;
RSL.rank=(id,S=rslSave())=>rk(S.sold&&S.sold[id]||0);
RSL.goldN=S=>Object.keys(S.sold||{}).filter(id=>PLATES[id]&&rk(S.sold[id])>2).length;
RSL.hot=(S=rslSave())=>{const D=S.day;if(D.hot&&PLATES[D.hot])return D.hot;const L=rslMenuAll().filter(id=>!S.yest||id!==S.yest.hot);if(L.length<3)return null;return D.hot=L[Math.random()*L.length|0];};
RSL.dishTip=(S,ids)=>{const L=ids.filter(id=>PLATES[id]);if(!L.length)return 1;const h=S.day.hot;let k=0;for(const id of L)k+=1+DR_TIP[RSL.rank(id,S)]+(id===h?HOT_TIP:0);return k/L.length;};
RSL.dishRow=(id,S)=>{const n=S.sold&&S.sold[id]||0,k=rk(n),a=k?DR_AT[k-1]:0,b=DR_AT[k],hot=RSL.hot(S)===id;return{medal:k?`<s class="rsMd" title="${DR_N[k]}: tips +${DR_TIP[k]*100}%">${medal(k)}</s>`:'',hot:hot?`<u class="rsHt" title="Tips +${HOT_TIP*100}%">Today</u>`:'',bar:`<em class="rsJ" title="${b?`${n} of ${b} sold`:`${n} sold`}"><u style="width:${b?((n-a)/(b-a)*100).toFixed(0):100}%;background:${DR_C[Math.min(3,k+1)]}"></u></em>`};};
/* sold: a rank more? */
const s0=RSL.sold;RSL.sold=(S,ids)=>{const L=ids.filter(id=>PLATES[id]),was=L.map(id=>RSL.rank(id,S));s0(S,ids);for(const id of L)if(id===S.day.hot)S.hotN=(S.hotN||0)+1;L.forEach((id,i)=>{const k=RSL.rank(id,S);if(k<=was[i]||L.indexOf(id)!==i)return;if(RSL.on)RSL.say({t:DR_N[k]+' dish',n:PLATES[id].n,rows:[['Tips','+'+DR_TIP[k]*100+'%']],ic:ICON[id]||medal(k),big:k>2});else toast(`Restaurant: ${PLATES[id].n} is a ${DR_N[k].toLowerCase()} dish now`,true);});};
const b0=RSL.bye;RSL.bye=(V,G,S)=>{const k=RSL.dishTip(S,G.want||[]);b0(V,G,S);const s=G.seat;if(s&&s.tip)s.tip=Math.round(s.tip*k);};
/* who has no wish of their own may wish for it */
const g0=RSL.dressGuest;RSL.dressGuest=(N,o)=>{const r=g0(N,o);if(!N.wk&&!N.reg&&!N.ev&&Math.random()<.24){const h=RSL.hot();if(h)N.wk=h;}return r;};
}
