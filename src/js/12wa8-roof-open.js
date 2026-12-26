/* ---------- a room under a roof is open up to the roof (the user's rule: a roof makes no floor or ceiling, and only the roof itself limits how tall things are) ----------
   Closing a room puts floor tiles over it (autoRoof, 05). Under a roof those are in nobody's way until something tall stands there: they counted as a ceiling at 3 m. roofOpen(lots, l) takes the tiles of storey l away that lie under a roof of that storey and that nobody uses:
   plain oak, not laid by hand (`hd`, finishDrag), no wall, thing or stairs on that storey over this roof's ground, nothing hanging from them. It runs when a room is closed, when a roof is built and when a thing is made taller. A flat roof keeps them. */
var roofOpen=(lots,l)=>{if(!l)return 0;let n=0;const S=new Set(lots),A=Object.values(state.items);for(const r of A){if(r.type!=='roof'||!S.has(r.lot)||(r.l||0)!==l||(ROOF_BY[r.shape]||{}).flat)continue;const f=footRect(r),e=.05,T_=[];
    for(const[k,t]of Object.entries(state.floors))if(t.lot===r.lot&&(t.l||0)===l&&t.i+.5>f.x0&&t.i+.5<f.x1&&t.j+.5>f.y0&&t.j+.5<f.y1)T_.push([k,t]);if(!T_.length)continue;
    if(T_.some(([,t])=>t.hd||t.style!=='oak'))continue;const in_=q=>q[0]>f.x0+e&&q[0]<f.x1-e&&q[1]>f.y0+e&&q[1]<f.y1-e;
    if(Object.values(state.walls).some(w=>w.lot===r.lot&&(w.l||0)===l&&in_(wallP(w,.5))))continue;
    if(A.some(q=>{if(q===r||q.lot!==r.lot||q.type==='roof')return false;const d=ITEM_BY[q.type]||{},m=q.l||0;return(m===l||m===l-1&&(d.stairs||d.ceil||q.type==='clight'))&&in_(itemC(q));}))continue;
    for(const[k]of T_){delete state.floors[k];n++;}}
  if(n)roomCache=new Map();return n;};
{const a0=autoRoof;autoRoof=function(lots,l,only){const n=a0(lots,l,only);return Math.max(0,n-roofOpen(lots,l+1));};}
