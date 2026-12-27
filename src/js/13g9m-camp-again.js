/* ---------- once more at the furnace (13g9m) ----------
   When a pour is done and there's ore for another, a moment later the choice comes up by itself: the same bars first, up to two other kinds, or done (Escape, a click beside it). He mustn't have walked away meanwhile.
   (The other shortcut, selling all but what the contracts need, is D.shop.keep in 12zw and 13g9.) */
{const s0=mcSmelt,n0=()=>PW.n('mining','pours');
 const ask=k=>{const r=PW.rank('mining'),L=Object.keys(MC_BARS).filter(q=>(CREATIVE||MC_BARS[q].r<=r)&&mcFit(q)>0).sort((a,b)=>(b===k)-(a===k)||mcW(b)-mcW(a)).slice(0,3),s=mcSpot('quench');
  if(!L.length||!MC.on||!fp||MCG.on||dlg||mousePanel()||flight||!s||!s.p||fp.p.clone().multiplyScalar(R+fp.y).distanceTo(s.p)>7)return;
  const F=q=>Object.entries(MC_BARS[q].from).map(([o,m])=>`${CREATIVE?m*mcFit(q):m*mcFit(q)+' / '+(profile.res[o]||0)} ${RESN[o]||o}`);
  PW.pick({t:'Furnace',esc:1,cards:[...L.map(q=>({n:`${q===k?'Again: ':''}${mcFit(q)} ${PW.many(mcFit(q),RESN[q])}`,ic:q,rows:F(q)})),{n:'Done',ic:'ok'}]},i=>{const q=L[i];if(q&&mcFit(q)>0)mcSmelt(q,mcFit(q));});};
 mcSmelt=function(k,n){const c=n0();s0(k,n);const G=MCG.on;if(!G||!G.done||G.agn)return;G.agn=1;const d0=G.done;G.done=r=>{d0(r);if(n0()>c)setTimeout(()=>ask(k),1300);};};}
