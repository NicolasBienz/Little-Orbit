/* ---------- wild things step aside for a big statue ----------
   The user's wish: trees, bushes and rocks don't stop a statue from growing (or from being put down big): they disappear while it stands on them, and when it's moved, made smaller, sold or put away they're back exactly as they were.
   Kept in the world: state.tuck = {key: the thing's record}. natAside() looks who has to go and who can come back; every commit asks it (so undo, moving and destroying work by themselves), and the size slider while it's dragged.
   natGive(skip) (asked by freeOk and freeBlocker, 04 and 05): wild things don't count as being in the way. ---------- */
var NTA={grow:0},natGive=()=>NTA.grow>0;
var natAside;
{
const nat=r=>!r.lot&&!r.bp&&ITEM_BY[r.type]?.cat==='wild'&&!!r.p,big=r=>!r.bp&&!r.y&&(r.sz||1)>1&&STATUES.has(r.type),_d=new V3(),_e=new V3();
const spot=r=>{let d;if(r.lot){const F=LF.get(r.lot);if(!F)return null;const c=itemC(r);d=lp(F,c[0],c[1],0).normalize();}else d=new V3(...r.p).normalize();return{d,r:styRad(r)*r.sz};};
const on=(S,r)=>{_d.fromArray(r.p).normalize();for(const s of S)if(s.d.distanceTo(_d)*R<s.r+radRec(r)-.05)return true;return false;};
natAside=function(){if(!state||!state.items)return;const S=[];for(const k in state.items){const r=state.items[k];if(big(r)){const s=spot(r);if(s)S.push(s);}}
  if(!S.length&&!state.tuck)return;const T=state.tuck||{};let n=0;
  if(S.length)for(const k in state.items){const r=state.items[k];if(nat(r)&&on(S,r)){T[k]=r;delete state.items[k];removeObj('items',k);n++;}}
  for(const k in T){const r=T[k];if(state.items[k]||!ITEM_BY[r.type]){delete T[k];continue;}if(S.length&&on(S,r))continue;/* somebody may have built there meanwhile: it waits until that's gone too */_e.fromArray(r.p).normalize();if(!clear(_e,r))continue;delete T[k];state.items[k]=r;addObj('items',k,r);n++;}
  if(Object.keys(T).length)state.tuck=T;else delete state.tuck;return n;};
/* nothing built stands there now (other wild things may be as near as they were) */
const clear=(d,r)=>{for(const k in state.items){const q=state.items[k];if(q.lot||q.y||!q.p||nat(q)||ITEM_BY[q.type]?.over)continue;if(d.distanceTo(_d.fromArray(q.p).normalize())*R<radRec(r)*.8+radRec(q)-.05)return false;}for(const F of LF.values())if(insideLot(F,d,radRec(r)*.8))return false;return true;};
const g0=freeOkSz;freeOkSz=function(key,rec){NTA.grow+=STATUES.has(rec.type)?1:0;try{return g0.apply(this,arguments);}finally{NTA.grow-=STATUES.has(rec.type)?1:0;}};
const c0=commit;commit=function(){try{natAside();}catch(e){console.error('natAside',e);}return c0.apply(this,arguments);};
}
