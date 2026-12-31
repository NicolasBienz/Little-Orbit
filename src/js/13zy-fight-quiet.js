/* ---------- news wait until a fight is over ----------
   inFight(): in the last 6 s he was hurt or hit an enemy, or a boss's bar is up. Meanwhile "New in your Diary" (12t) and won achievements (12i) wait; after it they come one after the other, as always. */
var inFight;
{let at=-1e9,iv=0;const q=[],mark=()=>{at=performance.now();};
 inFight=()=>!!fp&&(performance.now()-at<6000||document.body.classList.contains('bossOn'));
 {const h0=hurt;hurt=function(){const r=h0.apply(this,arguments);if(r)mark();return r;};}
 {const w0=WPN.hurt;WPN.hurt=function(){mark();return w0.apply(this,arguments);};}
 const next=()=>{if(!q.length){clearInterval(iv);iv=0;return;}if(inFight()||$('toast').classList.contains('show'))return;t0(...q.shift());};
 const t0=toast;toast=function(s){if(typeof s==='string'&&s.includes('New in your Diary')&&(q.length||inFight())){if(q.length<6)q.push([...arguments]);if(!iv)iv=setInterval(next,500);return;}return t0.apply(this,arguments);};
 const a0=achNext;achNext=function(){if(ACHQ.length&&!ACH_ON&&inFight())return;return a0();};}
