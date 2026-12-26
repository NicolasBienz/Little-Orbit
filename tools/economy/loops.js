/* LOOPS(): is there money for nothing? What everything costs where it's cheapest to buy (planets' shops at their lowest, the city, the Armory) against the most it ever sells for; then every recipe made of bought materials. A recipe with work (WKB) may bring the work's worth and no more.
   sh tools/items/r.sh file tools/economy/loops.js, then eval 'LOOPS()' : [] is right */
window.LOOPS=()=>{const bad=[],buy={},put=(k,p,w)=>{if(p>0&&!(buy[k]&&buy[k][0]<=p))buy[k]=[p,w];},was=MSH.si;
 for(const w in PW.W)for(const q of PW.W[w].shop?.buy||[]){const k=q.k||q.res;if(k&&q.p>0)put(k,q.p/(q.n||1),w);}
 try{MSHOPS.forEach((S,i)=>{MSH.si=i;for(const k of S.res)put(k,mshopResPrice(k),'city');});}finally{MSH.si=was;}
 for(const id in GUN.L)if(GUN.L[id].price)put(id,GUN.L[id].price,'Armory');for(const k in GUN.AMMO){const a=GUN.AMMO[k];put(a[0],a[4]*2/(a[2]*4),'Armory');}
 const sell=k=>Math.max(shpBuys(k)?itemWorth(k)*SPZ.w(k):0,ecoTop(k));
 for(const k in buy)if(sell(k)>buy[k][0]+1e-6)bad.push(`${k}: bought for ${buy[k][0]} (${buy[k][1]}), sold for ${sell(k)}`);
 for(const r of RECIPES){let c=0;for(const k in r.need){if(!buy[k]){c=1/0;break;}c+=buy[k][0]*r.need[k];}const v=sell(r.id)*(r.n||1);if(!(c<1/0)||v<=c)continue;const t=(WKB[r.id]||0)/60,most=1000;if((v-c)>t*most*1.05)bad.push(`${r.id}: ${Math.round(c)} of bought materials makes ${Math.round(v)} in ${t.toFixed(1)} min`);}
 /* made in no time out of what he dug: hardly more than what's in it */
 for(const r of RECIPES)if(!WKB[r.id]&&(r.sec==='guns'||r.sec==='weapons')){let m=0;for(const k in r.need)m+=itemWorth(k)*r.need[k];const v=itemWorth(r.id)*(r.n||1);if(v>m*1.2+30)bad.push(`${r.id}: ${Math.round(m)} of materials, worth ${Math.round(v)}, no work`);}
 return bad;};'LOOPS'
