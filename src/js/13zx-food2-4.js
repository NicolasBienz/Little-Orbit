/* ---------- the 24 new dishes in the rest of the game (13zx-food2-4) ----------
   Their buffs (FOOD2.B, 12v3z) do something new: sta (Steak & potatoes) what costs stamina costs less, air (Seafood chowder) a longer breath, regen (Turkey curry) health a second also in a fight, need (Cheesecake) how fast the needs
   fall, xp (Strawberry tart). As numbers under the recipe: buffStat; what a guest pays for them: dishBuff. At a guest's table: drinks, desserts; in the player's own diner a drink comes with fewer meals than on Bolon (FOOD2.with), so it takes about what it did. */
{
const{kind}=FOOD2,P=FOOD2.P;
{const s0=staUse;staUse=function(v){return s0(v*buffMul('sta'));};
 const o0=oxTick,A0=OX_LUNG;oxTick=function(dt){const a=profile?A0*buffMul('air'):A0;if(a!==OX_LUNG){OX_LUNG=a;OX.l=Math.min(OX.l,a);OX.hud=0;}return o0(dt);};
 const x0=xpGain;xpGain=function(n){const m=n>0&&profile&&!CREATIVE?buffMul('xp'):1;if(m!==1){const v=n*m;n=Math.floor(v)+(Math.random()<v%1?1:0);}return x0(n);};
 let on=1;const n0=needAdd;needAdd=function(k,v){return n0(k,v<0&&on!==1?v*on:v);};const t0=needTick;needTick=function(dt){on=profile?buffMul('need'):1;try{return t0(dt);}finally{on=1;}};
 const h0=hpTick;hpTick=function(dt){h0(dt);if(!profile||!state||!fp||VIT.down||needBusy())return;const T=buffTimed();for(const id in T)if(T[id]>0&&BUFFS[id]&&BUFFS[id].regen&&hpNow()<hpMax())profile.hp=Math.min(hpMax(),hpNow()+BUFFS[id].regen*dt);};}
{const b0=buffStat;buffStat=function(id){const B=BUFFS[id],L=b0(id);if(!B)return L;const X=[];if(B.sta)X.push(statP(B.sta)+' stamina use');if(B.air)X.push(statP(B.air)+' breath');if(B.regen)X.push('+'+B.regen+' health/s');if(B.need)X.push(statP(B.need)+' needs');if(B.xp)X.push(statP(B.xp)+' XP');if(!X.length)return L;return[(L.length?L[0].split(' · ')[0]+', ':'')+X.join(', ')+' · '+statT(B.t)];};
 const d0=dishBuff;dishBuff=id=>{const B=BUFFS[P[id]&&P[id].buff];return d0(id)+(B?((1-(B.sta||1))*150+((B.air||1)-1)*75+(B.regen||0)*130+(1-(B.need||1))*60+((B.xp||1)-1)*400)*Math.pow(B.t/240,.4):0);};}
{const o0=RSP.own;RSP.own=id=>{const r=o0(id);if(r&&P[id]){r.kind=kind[id]||'dish';if(FOOD2.st[id]==='counter')r.st='cold';if(kind[id]==='drink')r.secs=4;}return r;};}
/* .62 of the guests want a drink with it (13n5c): here every second one of those */FOOD2.with=.4;{const w0=rsWant;rsWant=function(V,N){const w=w0(V,N);return V===RSL.V&&w.length>1&&P[w[1]]&&kind[w[1]]==='drink'&&Math.random()>FOOD2.with?w.slice(0,1):w;};}
{const w0=rslWorth;rslWorth=id=>kind[id]==='drink'?Math.round(w0(id)*.62/5)*5:w0(id);}
}
