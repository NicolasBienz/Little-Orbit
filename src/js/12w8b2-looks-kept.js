/* ---------- what a thing keeps when it isn't standing where it was (12w8b's looks) ----------
   In the storage: state.storage only counts how many there are of each type; state.stLk[type] = [{lk, sz, color, fin, hw}, ...] is how those that didn't look the usual way looked,
   the oldest first (never more than there are; the rest look the usual way). The Storage tab has a card for each look (`lookCards`); picking one sets STY.take = {t type, o its look (null: you chose
   another in the panel), use which one leaves the storage}, and the next one you put down is that one (`lookOut`). Both are in `state`, so undo and redo bring them back.
   On a table: what stands on a thing (key + '|t', or out in the open within its reach) goes with it when it's moved or turned (`topsCarry`) and to the storage when it's sold or put away (`topsDrop`) */
const LOOK_F=['lk','sz','color','fin','hw','cu','led'];
function lookOf(rec){const o={};for(const f of LOOK_F)if(rec[f]!=null&&!(f==='sz'&&rec.sz===1))o[f]=rec[f];return Object.keys(o).length?o:null;}
const lookEq=(a,b)=>LOOK_F.every(f=>JSON.stringify(a&&a[f]||null)===JSON.stringify(b&&b[f]||null));
/* one goes in */
function lookStash(rec){const o=lookOf(rec);if(!o||rec.dna)return;state.stLk={...(state.stLk||{}),[rec.type]:[...lookList(rec.type,stored(rec.type)-1),JSON.parse(JSON.stringify(o))]};}
/* the looks there are of a type (n: how many there are of it) */
function lookList(t,n=stored(t)){const L=state.stLk&&state.stLk[t]||[];return n>0?L.slice(-n):[];}
/* [{o look or null, n}] : one card each */
function lookCards(t){const L=lookList(t),n=stored(t)-L.length,out=n>0?[{o:null,n}]:[];for(const o of L){const c=out.find(q=>lookEq(q.o,o));if(c)c.n++;else out.push({o,n:1});}return out;}
/* one like o left (state.storage has already counted it out) */
function lookGone(t,o){const n=stored(t),L=lookList(t,n+1),i=o?L.findIndex(q=>lookEq(q,o)):-1;if(i>=0)L.splice(i,1);const K=n>0?L.slice(-n):[],S={...(state.stLk||{})};if(K.length)S[t]=K;else delete S[t];if(Object.keys(S).length)state.stLk=S;else delete state.stLk;}
/* the one from the storage that's in your hand */
const lookTake=t=>STY.take&&STY.take.t===t&&!moving&&stored(t)>0?STY.take:null;
const lookSz=t=>lookTake(t)?.use?.sz||1;
/* how the thing in your hand will look, for things without styles */
function lookHand(t){const k=lookTake(t),o={};if(k&&k.use)for(const f of['color','fin','hw','cu'])if(k.use[f]!=null)o[f]=k.use[f];return o;}
/* it's put down (rec already has its style): the rest of its look, and it's out of the storage */
function lookOut(rec){const t=rec.type,k=STY.take&&STY.take.t===t?STY.take:null,u=k&&k.use;if(u){if(u.sz)rec.sz=u.sz;if(k.o)for(const f of['color','fin','hw','cu'])if(u[f]!=null&&!(f==='color'&&rec.lk))rec[f]=u[f];}
  lookGone(t,k?u:lookList(t,stored(t)+1).find(o=>lookEq({lk:o.lk},{lk:rec.lk}))||null);
  if(k){const C=lookCards(t),n=C.find(c=>lookEq(c.o,u))||C[0];STY.take=n?{t,o:n.o||{},use:n.o}:null;}}

/* what stands on the thing at key */
function topsOn(key,rec){if(rec.y||!styTopOf(rec))return[];return Object.keys(state.items).filter(k=>{const it=state.items[k];return it.y&&k!==key&&(rec.lot?k===key+'|t':!it.lot&&new V3(...it.p).distanceTo(new V3(...rec.p))*R<radOf(rec.type)*.8);});}
function topsDrop(L){for(const k of L){const it=state.items[k];if(!it)continue;stash(it.type,1,it);delete state.items[k];removeObj('items',k);toast(`The ${ITEM_BY[it.type].name.toLowerCase()} on it went to your storage`,true);}}
/* L (from topsOn, before) stands on what was old and is now rec at key: the same spot on it, turned as much as it was */
function topsCarry(L,old,key,rec){for(const k of L){const it=state.items[k];if(!it)continue;delete state.items[k];removeObj('items',k);const m={...it};for(const f of['lot','l','i','j','gx','gy','p','f'])delete m[f];
    const top=styTopOf(rec);if(top)m.y=top;if(rec.lot){for(const f of['lot','l','i','j','gx','gy'])if(rec[f]!=null)m[f]=rec[f];if(old.lot)m.rot=(((it.rot||0)+(rec.rot||0)-(old.rot||0))%4+4)%4;else m.rot=rec.rot||0;}
    else{m.p=[...rec.p];m.f=[...(rec.f||basisAt(new V3(...rec.p).normalize())[0].toArray())];delete m.rot;
      if(!old.lot&&it.f&&old.f){/* it faced this far from the way the table did */const u0=new V3(...old.p).normalize(),a=Math.atan2(new V3().crossVectors(new V3(...old.f),new V3(...it.f)).dot(u0),new V3(...old.f).dot(new V3(...it.f)));m.f=new V3(...m.f).applyAxisAngle(new V3(...rec.p).normalize(),a).toArray();}}
    const nk=rec.lot?key+'|t':old.lot?'f'+Date.now().toString(36)+Math.random().toString(36).slice(2,5):k;state.items[nk]=m;addObj('items',nk,m);}}
