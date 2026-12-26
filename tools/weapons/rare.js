/* a player who comes with a knight's sword; every star metal and rare weapon is written down with the minute and what gave it */
(()=>{window.TOD=window.TOD||12;window.RARE=[];const t0=()=>window.MAN?MAN.t/60:0;let on=false,last=0,why='';
const l0=lootCard;lootCard=function(t,o,x){why=String(t);return l0.apply(this,arguments);};
const tick=()=>{if(!window.MAN)return;if(!on){on=true;profile.res.ksword=1;profile.hot[0]='ksword';/* not hotSel: with a sword already in hand the player stood still */last=profile.res.starmetal||0;if(window.NOG)MAN.noguns=1;MAN.ev.push('has a sword, '+last+' star metal, hp '+hpMax());}
const n=profile.res.starmetal||0;if(n!==last){MAN.ev.push(`${t0().toFixed(1)}m STAR METAL ${last} → ${n} after ${why}`);last=n;}
for(const i of WPN.ids)if(profile.res[i]>0&&!(RARE.includes(i))){RARE.push(i);MAN.ev.push(`${t0().toFixed(1)}m WEAPON ${i} after ${why}`);}};
const f0=frame;frame=function(){const r=f0.apply(this,arguments);try{tick();}catch(e){MAN&&MAN.ev.push('ERR '+e.message);}return r;};return'rare ready';})()
