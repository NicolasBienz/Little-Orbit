/* ---------- how tall a storey is, chosen on its wall ----------
   Select a wall, Customize on: the row "Floor height" in the wall's panel (walPan, 12wa2) makes that whole storey of the lot 3 (the default), 4 or 5 m tall: every full wall of it, and everything above it goes up or down along.
   Kept in the lot: fh = {storey: index into STH} (04: SH, LY, lvOf, UPH). Free, like the walls.
   Lamps and plants on the ceiling, pillars, stairs, chimneys and pipes that go up follow; what hangs on a wall stays under its top, strip lights under the ceiling go along. A storey can't come down on something too tall for it. */
{
const ico=k=>{const t=[10,6,2][k];return`<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M3 ${t}h16v${20-t}H3Z" fill="#ffd23f" stroke="#0c0b12" stroke-width="2" stroke-linejoin="round"/><path d="M8.5 20v-6h5v6" fill="#7a5230" stroke="#0c0b12" stroke-width="1.6"/></svg>`;};
window.sthRow=w=>{const l=w.l||0,k0=state.lots[w.lot]?.fh?.[l]|0;return`<div class="wpr sth"><b>Floor height</b><span>${STH.map((m,k)=>`<button data-w="sth:${k}" class="${k===k0?'on':''}" aria-pressed="${k===k0}">${ico(k)}${m} m</button>`).join('')}</span></div>`;};
/* what stands or hangs on the storey that wouldn't fit under h */
const tooTall=(lot,l,rec)=>{const F0=LF.get(lot),L0=state.lots[lot];state.lots[lot]=rec;LF.set(lot,prepLot(rec));try{for(const r of Object.values(state.items)){if(r.lot!==lot||(r.l||0)!==l||r.bp||r.y||ITEM_BY[r.type]?.ceil||r.type==='roof')continue;const d=ITEM_BY[r.type];if(!d||!SIZE_OPT[r.type]||!d.sty||(r.sz||1)<=1)continue;if(!headOk(r,r.sz))return d.name;}}finally{state.lots[lot]=L0;LF.set(lot,F0);}return'';};
window.storeyHigh=(k,key=selWall&&selWall.key)=>{const w=key&&state.walls[key];if(!w||storeBlocks(w.lot))return;const l=w.l||0,L=state.lots[w.lot],k0=L.fh?.[l]|0;if(k===k0)return;
  const fh={...(L.fh||{})};if(k)fh[l]=k;else delete fh[l];const rec={...L};if(Object.keys(fh).length)rec.fh=fh;else delete rec.fh;
  if(k<k0){const t=tooTall(w.lot,l,rec);if(t)return toast(`${t} is too tall for that`);}
  /* strip lights right under the ceiling go along with it, upright ones from floor to ceiling get longer or shorter */
  const here=r=>r.lot===w.lot&&(r.l||0)===l,strips=()=>Object.entries(state.items).filter(([,r])=>here(r)&&LST.wall.has(r.type)),up=new Set(),full=new Set();for(const[q,r]of strips()){const[a,b]=hangLim(r),h=r.hy||0;if(b-h<.05){up.add(q);if(h-a<.05)full.add(q);}}
  begin();changed();state.lots[w.lot]=rec;LF.set(w.lot,prepLot(rec));for(const[q,r]of Object.entries(state.items))if(here(r)&&(r.hy||up.has(q))){const n={...r};if(full.has(q))delete n.ln;const[a,b]=hangLim(n);n.hy=up.has(q)&&!full.has(q)?b:Math.max(a,Math.min(b,r.hy||0));if(n.hy!==r.hy)state.items[q]=n;}
  for(const[q,r]of strips()){const k=itemKeyFor(r);if(k!==q&&!state.items[k]){delete state.items[q];state.items[k]=r;if(up.delete(q))up.add(k);}}
  rebuild();for(const q of up)if(state.items[q])LST.refit(q);commit();if(selWall){selectWall(key);walPan();}cue('place');return true;};
}
