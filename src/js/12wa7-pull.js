/* ---------- pulling a wall, a lot or lowered tiles bigger and smaller (the user's wish) ----------
   Select a wall and pull it (its middle handle, or the wall itself): the walls that meet it stretch or shorten with it, so do floors, the storeys above and the roof's edge; walls and things in the way are pushed along, what finds no room goes to
   the storage. An end handle on a corner pulls the wall standing there; a free end makes the wall longer or shorter. Shift + pull on an outside wall pulls out a new room (the old way). Diagonal and curved walls only slide (05, 12wa3); those that end on the wall you pull go along with it (corners).
   A lot's side works the same: made smaller, the house on it is pushed in. A click on a raised or lowered tile selects all the tiles of that height that touch (PULL.lv), with an arrow on each side; a second click selects the lot.
   How: while you pull, the real thing is shown. The state's maps (walls, doors, windows, floors, items, lots) are kept (`S0`) and every step works on fresh ones; records are never changed in place, only replaced. W = one step: {lot, F, cr ₵ back,
   st what goes to the storage, why it can't, run the wall after it, kv keys of things that moved}. When you let go (pullEnd) the last step becomes one undo step: materials by matSwap (05b), the rest here. */
var PULL={on:null,lv:null};
{
const E=1e-3,near=(a,b)=>Math.abs(a-b)<E,KS=['walls','doors','windows','floors','items','lots'],D_=r=>ITEM_BY[r.type]||{},tl=(ax,n,q)=>ax?[q,n]:[n,q];
const SAY={lot:'The lot ends here',above:'The storey above is in the way',support:'Walls up here need a wall or a floor below them',size:'No smaller than this',room:'No room there',big:'As big as it goes'};
const keep=()=>Object.fromEntries(KS.map(k=>[k,state[k]||{}])),fresh=S=>{for(const k of KS)state[k]={...S[k]};roomCache=new Map();},back=S=>{for(const k of KS)state[k]=S[k];roomCache=new Map();};
const frame=()=>{LF.clear();for(const[id,r]of Object.entries(state.lots))LF.set(id,prepLot(r));};
/* ---- things ---- */
function out(W,k){const r=state.items[k];if(!r)return;for(const t of topsOn(k,r)){W.st.push(state.items[t]);delete state.items[t];}delete state.items[k];if(r.type==='roof'||D_(r).nostash)return;W.cr+=sofaExtra(r);W.st.push(r);}
const slid=(W,r,dx,dy)=>{const n={...r};if(n.gx==null){const rx=Math.sign(dx)*Math.ceil(Math.abs(dx)-E),ry=Math.sign(dy)*Math.ceil(Math.abs(dy)-E);n.i+=rx;n.j+=ry;return n;}n.gx=Math.round((n.gx+dx)*1e6)/1e6;n.gy=Math.round((n.gy+dy)*1e6)/1e6;[n.i,n.j]=tileOf(W.F,[n.gx,n.gy]);return n;};
const fine=(W,k,n)=>{if(n.i<0||n.j<0||n.i>=W.F.w||n.j>=W.F.h)return false;const nk=itemKeyFor(n);if(nk!==k&&state.items[nk])return false;return D_(n).wall?!hangWhy(n,k):lotFits(W.F,n,k).ok;};
function place(W,k,n,dx,dy){const r=state.items[k],T_=topsOn(k,r).map(t=>[t,state.items[t]]);delete state.items[k];for(const[t]of T_)delete state.items[t];const nk=itemKeyFor(n);state.items[nk]=n;W.kv.push([k,nk]);const rx=n.gx!=null?n.gx-r.gx:n.i-r.i,ry=n.gx!=null?n.gy-r.gy:n.j-r.j;for(const[t,q]of T_){const m=slid(W,q,rx,ry);state.items[t===k+'|t'?nk+'|t':itemKeyFor(m)]=m;W.kv.push([t,nk+'|t']);}W.ok.add(n);return nk;}
/* the nearest free spot: first along the way it's pushed, then a little to the sides, then the storage */
function shove(W,k,ax,s,d){const r=state.items[k];if(!r)return;for(const q of[0,1/3,-1/3,2/3,-2/3,1,-1])for(const x of[0,1/3,2/3,1,4/3,5/3,2]){const a=s*(d+x),n=ax?slid(W,r,q,a):slid(W,r,a,q);if(fine(W,k,n))return place(W,k,n);}out(W,k);}
const loose=r=>r.y||r.type==='roof'||r.type==='steps'||D_(r).pipe||D_(r).wall||D_(r).city||r.type==='fwline'||r.path;
/* everything standing between `from` and `to` along the way s (over a..b across it) is pushed on past `to`, and pushes what it meets */
function plough(W,l,ax,s,from,to,a,b){const L=[];for(const[k,r]of Object.entries(state.items)){if(r.lot!==W.lot||(r.l||0)!==l||loose(r))continue;const f=footRect(r),n0=ax?f.y0:f.x0,n1=ax?f.y1:f.x1;L.push({k,r,n:s>0?n0:-n1,f:s>0?n1:-n0,a:ax?f.x0:f.y0,b:ax?f.x1:f.y1,o:!!D_(r).over,d:0});}
  const F0=s*from,T0=s*to,M=[],side=(p,q)=>p.a<q.b-E&&p.b>q.a+E,up=v=>Math.ceil(v*6-1e-3)/6;L.sort((p,q)=>p.n-q.n);
  for(const o of L){let d=0;if(o.f>F0+E&&o.n<T0-E&&o.b>a+E&&o.a<b-E)d=T0-o.n;for(const m of M)if(!o.o&&!m.o&&side(o,m)&&o.n>=m.f-E)d=Math.max(d,m.f+m.d-o.n);if(d>E){o.d=up(d);M.push(o);}}
  /* a chair pushed under its table stays under it */for(let n=0;n<2;n++)for(const o of L)for(const m of L)if(o!==m&&m.d>o.d&&!o.o&&!m.o&&side(o,m)&&o.n<m.f-E&&m.n<o.f-E){if(!o.d)M.push(o);o.d=m.d;}
  M.sort((p,q)=>q.f-p.f);for(const o of M)shove(W,o.k,ax,s,o.d);}
/* what doesn't fit any more where it is, although it did before: on by itself, else into the storage */
function settle(W,S0,F0,ax,s,far=0){const L=[],m={...state},was=(r,k)=>{const S=state.items;for(const q of KS)state[q]=S0[q];const c=LF.get(W.lot);LF.set(W.lot,F0);let ok;try{ok=D_(r).wall?!hangWhy(r,k):lotFits(F0,r,k).ok;}finally{for(const q of KS)state[q]=m[q];LF.set(W.lot,c);}return ok;};
  for(const[k,r]of Object.entries(state.items)){if(r.lot!==W.lot||r.y||r.type==='roof'||r.type==='steps'||W.ok.has(r)||D_(r).city)continue;if(D_(r).wall?!hangWhy(r,k):lotFits(W.F,r,k).ok)continue;if(S0.items[k]===r&&!was(r,k))continue;L.push(k);}
  for(const k of L){const r=state.items[k];if(!r)continue;if(D_(r).pipe||r.path||r.type==='fwline'){out(W,k);continue;}let done=0;const w=D_(r).wall,N=w?Math.ceil(far*3)+6:7;
    for(let n=1;n<=N&&!done;n++)for(const[dx,dy]of w?[tl(ax,s,0),tl(ax,-s,0)]:[tl(ax,s,0),tl(ax,-s,0),tl(ax,0,1),tl(ax,0,-1)]){const q=slid(W,r,dx*n/3,dy*n/3);if(fine(W,k,q)){place(W,k,q);done=1;break;}}if(!done)out(W,k);}
  /* a thing upstairs whose floor went */}
/* ---- walls ---- */
const openOut=(W,k)=>{for(const m of['doors','windows'])if(state[m][k]){const d=state[m][k];if(d.bp)W.bp.push(d.bp);else W.st.push({type:d.type,_d:1});delete state[m][k];}};
function wallGone(W,k){const w=state.walls[k];if(!w)return;openOut(W,k);if(w.bp)W.bp.push(w.bp);else if(w.pw===2)W.cr+=wallCost([w]);delete state.walls[k];}
function wallMore(W,like,g){const n={...like,...g};for(const k of['a','b','bp','pw','fr'])delete n[k];if(g.a>0)n.a=g.a;if(g.b<6)n.b=g.b;const k=segKey(n);if(state.walls[k])return;W.cr-=wallCost([wallMark(n)]);state.walls[k]=n;}
const perp=(W,ax,l,q,m)=>{const[i,j]=tl(ax,m,q);return{lot:W.lot,i,j,d:ax?1:0,l};};
/* its door or window goes n pieces further along the same wall, if there's a free piece */
function openOn(W,g,ax,s,n){const k=segKey(g);for(const m of['doors','windows']){const d=state[m][k];if(!d)continue;for(const x of[n,...Array.from({length:n+2},(_,i)=>i+1)]){const h={...g};h[ax?'j':'i']+=s*x;const t=segKey(h),w=state.walls[t];if(!w||wallPart(w)||w.h&&!isFence(w)||W.no&&W.no.has(t)||state.doors[t]||state.windows[t])continue;delete state[m][k];state[m][t]=d;if(m==='doors'&&doorSpanBroken(w,t,d)){delete state[m][t];state[m][k]=d;continue;}break;}}openOut(W,k);}
/* the strip takes over the floor of the tiles behind the wall */
function floorOn(W,l,ax,s,from,to,A,B){const bt=s>0?from-1:from;for(let q=A;q<B;q++){const src=['','|c'].map(c=>{const[i,j]=tl(ax,bt,q);return i<0||j<0?null:state.floors[fk(W.lot,i,j,l)+c];});for(let n=0;n<Math.abs(to-from);n++){const[i,j]=tl(ax,s>0?from+n:from-1-n,q);if(i<0||j<0||i>=W.F.w||j>=W.F.h)continue;['','|c'].forEach((c,x)=>{const k=fk(W.lot,i,j,l)+c,o=state.floors[k],p=src[x];
    if(o&&p&&o.style===p.style)return;if(o){W.cr+=o.pd||0;delete state.floors[k];}if(p){const f={...p,i,j};delete f.bp;floorMark(f);W.cr-=f.pd||0;state.floors[k]=f;}});}}}
/* a roof whose edge lies over the wall follows it */
function roofOn(W,l,ax,from,to,a,b){for(const[k,r]of Object.entries(state.items)){if(r.type!=='roof'||r.lot!==W.lot||(r.l||0)!==l||r.tw||W.ok.has(r))continue;const f=footRect(r),e0=ax?f.y0:f.x0,e1=ax?f.y1:f.x1,q0=ax?f.x0:f.y0,q1=ax?f.x1:f.y1,ov=Math.min(b,q1)-Math.max(a,q0);if(ov<.6*Math.min(b-a,q1-q0))continue;const lo=Math.abs(e0-from)<.3,hi=Math.abs(e1-from)<.3;if(!lo&&!hi)continue;roofTo(W,k,ax,lo?to:e0,lo?e1:to);}}
function roofTo(W,k,ax,e0,e1){const r=state.items[k];delete state.items[k];if(e1-e0<.9)return;const n={...r},odd=Math.round(r.rot||0)&1,sz=(ax?!odd:odd)?'rd':'rw',std=roofDims({...r,ht:undefined}).ht,auto=r.ht==null||Math.abs(r.ht-std)<.03;n[sz]=e1-e0;n[ax?'gy':'gx']=(e0+e1)/2;[n.i,n.j]=tileOf(W.F,[n.gx,n.gy]);if(auto){delete n.ht;n.ht=roofDims(n).ht;}delete n.trim;while(state.items[itemKeyFor(n)])n.uid=(n.uid||'')+'b';state.items[itemKeyFor(n)]=n;W.ok.add(n);W.rf.push(n);}
/* cut and round corners: the diagonal and curved walls that end on the wall r go along with it, and so do those that hang on them. Each: [key, its free end] */
function corners(W,r,ax){const L=[],seen=new Set(),l=r.l||0,pts=[];for(let q=Math.ceil(r.a-E);q<=r.b+E;q++)pts.push([r.line,q]);const C=Object.entries(state.walls).filter(([,w])=>w.lot===W.lot&&(w.l||0)===l&&w.d>1);if(!C.length)return L;
  while(pts.length){const[m,q]=pts.pop();for(const[k,w]of C){if(seen.has(k))continue;const e=[0,1].map(t=>{const p=wallP(w,t);return ax?[p[1],p[0]]:p;}),n=e.findIndex(p=>Math.abs(p[0]-m)<.01&&Math.abs(p[1]-q)<.01);if(n<0)continue;seen.add(k);const f=e[1-n].map(v=>Math.abs(v-Math.round(v))<.01?Math.round(v):v);L.push([k,f]);if(Math.abs(f[0]-r.line)>.01)pts.push(f);}}return L;}
/* the straight wall r goes to line `to` */
function moveRun(W,r,to,dep=0){if(W.why||r.cv||r.d>1)return;const ax=r.d===1?0:1,s=Math.sign(to-r.line),F=W.F,from=r.line,l=r.l||0;if(!s)return;if(to<0||to>(ax?F.h:F.w)||dep>30){W.why='lot';return;}
  const A=Math.floor(r.a+E),B=Math.ceil(r.b-E);
  /* walls it meets go on in front of it */
  for(let n=to;s*(n-from)>0;n-=s)for(let q=A;q<B;q++){const k=segKey(runSeg(r,n,q));if(state.walls[k]){moveRun(W,wallRun(k),to+s,dep+1);if(W.why)return;}}
  const UP=[];if(l+1<=maxLv())for(let q=A;q<B;q++){const k=segKey({...runSeg(r,from,q),l:l+1});if(!state.walls[k])continue;const u=wallRun(k);if(u.a<r.a-E||u.b>r.b+E){W.why='above';return;}if(!UP.some(x=>x.a===u.a))UP.push(u);}
  const S=runSegs(r),K=new Set(S.map(segKey)),shut=S.some(g=>{const w=state.walls[segKey(g)];return w&&wallShut(w);}),HG=[];
  const CO_=corners(W,r,ax);for(const[k]of CO_)K.add(k);for(const[k,it]of Object.entries(state.items))if(it.lot===W.lot&&(it.l||0)===l&&D_(it).wall&&(CO_.length||wallTurn(it)%1===0)){const L=hangLie(it);if(K.has(L.key(Math.floor(L.m))))HG.push(k);}
  const P=[];for(let q=Math.ceil(r.a-E);q<=r.b+E;q++){const be=perp(W,ax,l,q,s>0?from-1:from),ah=perp(W,ax,l,q,s>0?from:from-1),x=state.walls[segKey(be)],y=state.walls[segKey(ah)];if(!!x!==!!y)P.push([q,x&&{...x},from]);}
  for(const[,[f,q]]of CO_){if(Math.abs(f-from)<.01||f%1||q%1)continue;const x=state.walls[segKey(perp(W,ax,l,q,s>0?f-1:f))],y=state.walls[segKey(perp(W,ax,l,q,s>0?f:f-1))];if(!!x===!!y)continue;if(!x)for(let n=1;n<Math.abs(to-from);n++)if(!state.walls[segKey(perp(W,ax,l,q,s>0?f+n:f-1-n))]){W.why='size';return;}P.push([q,x&&{...x},f]);}
  const N=S.map(g=>{const k=segKey(g),q=runSeg(r,to,r.d===1?g.j:g.i),o={k,n:segKey({...q,l}),w:{...state.walls[k],i:q.i,j:q.j},d:state.doors[k],v:state.windows[k]};delete state.walls[k];delete state.doors[k];delete state.windows[k];return o;});for(const[k]of CO_){const w={...state.walls[k]};w[ax?'j':'i']+=to-from;N.push({k,n:segKey(w),w,d:state.doors[k],v:state.windows[k]});delete state.walls[k];delete state.doors[k];delete state.windows[k];}
  for(const o of N){state.walls[o.n]=o.w;if(o.d)state.doors[o.n]=o.d;if(o.v)state.windows[o.n]=o.v;}
  const n=Math.abs(to-from),step=(x,f)=>s>0?f+x:f-1-x;
  W.no=new Set(P.flatMap(([q,like,f])=>like?[]:Array.from({length:n},(_,x)=>segKey(perp(W,ax,l,q,step(x,f))))));for(const[q,like,f]of P)for(let x=0;x<n;x++){const g=perp(W,ax,l,q,step(x,f));if(like)wallMore(W,like,g);else{const w=state.walls[segKey(g)];if(!w)break;openOn(W,g,ax,s,n);wallGone(W,segKey(g));}}
  const A1=Math.min(A,...CO_.map(c=>Math.floor(c[1][1]+E))),B1=Math.max(B,...CO_.map(c=>Math.ceil(c[1][1]-E)));if(shut){floorOn(W,l,ax,s,from,to,A1,B1);if(!UP.length&&l+1<=maxLv())floorOn(W,l+1,ax,s,from,to,A1,B1);}
  roofOn(W,l+1,ax,from,to,r.a,r.b);W.lv.add(l);W.far=Math.max(W.far,n);
  for(const k of HG){const it=state.items[k];if(!it)continue;const q=slid(W,it,...tl(ax,to-from,0));if(state.items[itemKeyFor(q)])out(W,k);else place(W,k,q);}
  W.pl.push([l,ax,s,from,to,r.a,r.b]);if(!UP.length&&shut)W.pl.push([l+1,ax,s,from,to,r.a,r.b]);
  if(!dep)W.run={...r,line:to};for(const u of UP)moveRun(W,u,to,dep+1);}
/* a free end: longer or shorter; the storeys above that end at the same place go with it */
function endRun(W,r,a,b){const F=W.F,ax=r.d===1?0:1,l=r.l||0,S=runSegs(r,r.line,a,b);if(!S.every(q=>edgeEnds(q).every(([x,y])=>x>=0&&y>=0&&x<=F.w&&y<=F.h))){W.why='lot';return;}const O=runSegs(r),like=state.walls[segKey(O[0])],old=new Set(O.map(segKey)),now=new Set(S.map(segKey)),at0=!near(b,r.b),UP=[];
  for(const g of S)if(!old.has(segKey(g))&&state.walls[segKey(g)]){W.why='room';return;}
  if(l+1<=maxLv()&&(at0?b<r.b:a>r.a)){const k=segKey({...runSeg(r,r.line,at0?Math.ceil(r.b-E)-1:Math.floor(r.a+E)),l:l+1});if(state.walls[k]){const u=wallRun(k);UP.push(u);}}
  W.no=new Set(O.map(segKey).filter(k=>!now.has(k)));const way=at0?Math.sign(b-r.b):Math.sign(a-r.a),al=1-ax,n=Math.ceil(Math.abs(at0?b-r.b:a-r.a));for(const g of O){const k=segKey(g);if(now.has(k))continue;if(!wallPart(state.walls[k]))openOn(W,g,al,way,n);wallGone(W,k);}
  for(const g of S){const k=segKey(g);if(state.walls[k]){const w={...state.walls[k]};wallCutTo(w,g);state.walls[k]=w;}else wallMore(W,like,g);}
  W.lv.add(l);W.far=Math.max(W.far,n);if(!W.run)W.run={...r,a,b};W.end=[al,way];for(const u of UP)if(at0?u.b>b:u.a<a){if(at0&&u.a>=b-E||!at0&&u.b<=a+E)for(const g of runSegs(u))wallGone(W,segKey(g));else endRun(W,u,at0?u.a:a,at0?b:u.b);}}
/* the wall standing at the end of r where the two make a corner, or null */
function corner(r,end){if(r.d>1||r.cv)return null;const e=end==='start'?r.a:r.b;if(e%1)return null;const ax=r.d===1?0:1,W={lot:r.lot},x=perp(W,ax,r.l,e,r.line-1),y=perp(W,ax,r.l,e,r.line),a=state.walls[segKey(x)],b=state.walls[segKey(y)];if(!!a===!!b)return null;const u=wallRun(segKey(a||b));if(u.h!==r.h||!near(u.a,r.line)&&!near(u.b,r.line))return null;return u;}
const bare=()=>{let n=0;for(const w of Object.values(state.walls))if(w.l&&!supported(w))n++;return n;};
/* the rest of a step, once the walls stand */
function finish(W,S0,F0,ax,s){for(const[k]of Object.entries(state.windows))if(!state.walls[k])openOut(W,k);for(const[k,d]of Object.entries(state.doors)){const w=state.walls[k];if(!w||w.h&&!isFence(w)||doorSpanBroken(w,k,d)){const v=state.windows[k];delete state.windows[k];openOut(W,k);if(v)state.windows[k]=v;}}
  for(const p of W.pl)plough(W,...p);settle(W,S0,F0,ax,s,W.far);roomCache=new Map();for(const l of W.lv)autoRoof([W.lot],l);for(const n of W.rf){const k=itemKeyFor(n);if(state.items[k]===n){const q=roofTrim({...n});state.items[k]=q;}}roomCache=new Map();}
const begin_=lot=>({lot,F:LF.get(lot),cr:0,st:[],bp:[],kv:[],why:'',far:0,lv:new Set(),pl:[],rf:[],ok:new WeakSet()});
/* ---- a lot's side ---- */
function lotStep(W,S0,side,k){const id=W.lot,L=S0.lots[id],X=SIDES[side],ax=X.ax==='ex'?0:1,F0=W.F,R2=resized(id,side,k),rec={...L,...R2.rec};if(rec.w<1||rec.h<1){W.why='size';return;}if(Math.max(rec.w,rec.h)>maxSide()){W.why='big';return;}const dim=ax?L.h:L.w;
  if(k<0){const s=-X.s,to=X.s>0?dim+k:-k,past=v=>s*(v-to)<-E;
    for(let l=0;l<=maxLv();l++)for(let g=0;g<60;g++){let b=null,bd=0;for(const w of Object.values(state.walls))if(w.lot===id&&(w.l||0)===l&&w.d===(ax?0:1)){const n=ax?w.j:w.i;if(past(n)&&Math.abs(n-to)>bd){bd=Math.abs(n-to);b=w;}}if(!b)break;moveRun(W,wallRun(segKey({...b,l:b.l||0})),to);if(W.why)return;}
    for(const[q,w]of Object.entries(state.walls))if(w.lot===id&&edgeEnds(w).some(p=>past(p[ax])))wallGone(W,q);
    for(const[q,f]of Object.entries(state.floors))if(f.lot===id&&past((ax?f.j:f.i)+.5)){W.cr+=f.pd||0;delete state.floors[q];}
    for(const[q,r]of Object.entries(state.items))if(r.type==='roof'&&r.lot===id){const f=footRect(r),a=ax?f.y0:f.x0,b=ax?f.y1:f.x1;if(X.s>0?b>to+E:a<to-E)roofTo(W,q,ax,X.s>0?a:to,X.s>0?to:b);}
    for(let l=0;l<=maxLv()+1;l++)W.pl.push([l,ax,s,X.s>0?dim+9:-9,to,-9,99]);finish(W,S0,F0,ax,s);
    for(const[q,r]of Object.entries(state.items))if(r.lot===id&&!r.y&&r.type!=='roof'&&state.items[q]){const f=footRect(r);if(past(s>0?(ax?f.y0:f.x0):(ax?f.y1:f.x1)))out(W,q);}
    if(rec.hs){rec.hs={...rec.hs};for(const q in rec.hs)if(past(+q.split(',')[ax]+.5))delete rec.hs[q];if(!Object.keys(rec.hs).length)delete rec.hs;}if(rec.wt){rec.wt={...rec.wt};for(const q in rec.wt)if(past(+q.split(',')[ax]+.5))delete rec.wt[q];if(!Object.keys(rec.wt).length)delete rec.wt;}if(rec.rm)rec.rm=rec.rm.filter(m=>!past(ax?m.y:m.x)||m.n||m.d||m.h).map(m=>past(ax?m.y:m.x)?{...m,[ax?'y':'x']:to+s*.5}:m);}
  const di=R2.di,dj=R2.dj;if(di||dj)renum(W,rec,di,dj);const nn=rec.w*rec.h-L.w*L.h,ps=L.ps||0;const b=Math.min(ps,Math.max(0,-nn*LOT_STONE));if(ps-b)rec.ps=ps-b;else delete rec.ps;W.cr-=(nn+b/LOT_STONE)*LOT_TILE;
  state.lots[id]=rec;const F=prepLot(rec);LF.set(id,F);W.F=F;
  if(k>0){for(const[q,r]of Object.entries(state.items))if(!r.lot&&insideLot(F,new V3(...r.p),radOf(r.type)*.8)){if(isWild(r)||natGives(r))NTA.put(q,r);else if(!r.y&&!D_(r).city&&!D_(r).nostash&&r.type!=='wreck'&&r.type!=='rkpark'&&!r.bp)aside(W,q,F,ax,X.s);}if(lotWhy(rec,id)){W.say=lotWhy(rec,id);W.why='room';}}}
/* a thing out in the open steps aside for the lot */
function aside(W,k,F,ax,s){const r=state.items[k],c=lotLocal(F,new V3(...r.p).normalize()),R_=radRec(r);if(c)for(let n=1;n<=8;n++){const X=(ax?0:s*(F.w*T/2+R_+.1*n*n/4)),Z=(ax?s*(F.h*T/2+R_+.1*n*n/4):0),p=lp(F,(ax?c.X:X)/T+F.w/2,(ax?Z:c.Z)/T+F.h/2,0).normalize();if(!r.y&&!insideLot(F,p,R_*.8)&&freeOk(p,R_,k,true)&&waterDist(p)>R_){const o={...r,p:p.toArray()};if(o.f){const f=new V3(...o.f);f.addScaledVector(p,-f.dot(p)).normalize();o.f=f.toArray();}for(const t of topsOn(k,r))state.items[t]={...state.items[t],p:o.p};state.items[k]=o;return;}}out(W,k);}
/* everything on the lot counted from its new corner */
function renum(W,L,di,dj){const id=W.lot,M={walls:{},doors:{},windows:{},floors:{},items:{}},S=state;for(const[k,w]of Object.entries(S.walls)){if(w.lot!==id){M.walls[k]=w;for(const m of['doors','windows'])if(S[m][k])M[m][k]=S[m][k];continue;}const n={...w,i:w.i+di,j:w.j+dj},nk=wk(id,n.i,n.j,n.d,n.l);M.walls[nk]=n;for(const m of['doors','windows'])if(S[m][k])M[m][nk]=S[m][k];}
  for(const[k,f]of Object.entries(S.floors)){if(f.lot!==id){M.floors[k]=f;continue;}const n={...f,i:f.i+di,j:f.j+dj};M.floors[fk(id,n.i,n.j,n.l)+(k.endsWith('|c')?'|c':'')]=n;}
  for(const[k,it]of Object.entries(S.items)){if(it.lot!==id){M.items[k]=it;continue;}const n={...it,i:it.i+di,j:it.j+dj};if(n.gx!=null){n.gx+=di;n.gy+=dj;}let nk=itemKeyFor(n);M.items[nk]=n;W.kv.push([k,nk]);}
  Object.assign(S,M);const mv=o=>{const n={};for(const k in o){const[i,j]=k.split(',').map(Number);n[(i+di)+','+(j+dj)]=o[k];}return n;};if(L.hs)L.hs=mv(L.hs);if(L.wt)L.wt=mv(L.wt);if(L.rm)L.rm=L.rm.map(m=>({...m,x:m.x+di,y:m.y+dj}));}
/* ---- raised and lowered tiles ---- */
const region=(lot,i,j)=>{const L=state.lots[lot],F=LF.get(lot),h=lvAt(lot,i,j);if(!F||!h)return null;const w=!!(L.wt&&L.wt[i+','+j]),S=new Set([i+','+j]),q=[[i,j]];while(q.length){const[a,b]=q.pop();for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=a+u,y=b+v,k=x+','+y;if(S.has(k)||x<0||y<0||x>=F.w||y>=F.h||lvAt(lot,x,y)!==h||!!(L.wt&&L.wt[k])!==w)continue;S.add(k);q.push([x,y]);}}
  const C=[...S].map(k=>k.split(',').map(Number)),X=C.map(c=>c[0]),Y=C.map(c=>c[1]);return{lot,S,C,h,w,x0:Math.min(...X),x1:Math.max(...X)+1,y0:Math.min(...Y),y1:Math.max(...Y)+1};};
function lvStep(W,S0,G,side,k){const id=W.lot,X=SIDES[side],ax=X.ax==='ex'?0:1,s=X.s,L={...S0.lots[id]},hs0={...L.hs},hs={...L.hs},wt={...(L.wt||{})},F=W.F,lane=new Map();for(const c of G.C){const q=c[1-ax],n=c[ax];if(!lane.has(q)||s*(n-lane.get(q))>0)lane.set(q,n);}if(-k>=(ax?G.y1-G.y0:G.x1-G.x0)){W.why='size';return;}
  const moved=[];let door=0;for(const[q,n]of lane){const K=x=>tl(ax,x,q).join();let d=0;if(k>0)for(let x=1;x<=k;x++){const[i,j]=tl(ax,n+s*x,q);if(i<0||j<0||i>=F.w||j>=F.h)break;if(lvNearDoor(id,i,j)){door++;break;}hs[i+','+j]=G.h;if(G.w)wt[i+','+j]=1;else delete wt[i+','+j];d=x;}
    else{const o=n+s,[oi,oj]=tl(ax,o,q),in_=oi>=0&&oj>=0&&oi<F.w&&oj<F.h,h=in_?hs0[K(o)]||0:0,w=in_&&L.wt&&L.wt[K(o)];for(let x=0;x<-k;x++){const c=K(n-s*x);if(!G.S.has(c))break;if(h)hs[c]=h;else delete hs[c];if(w)wt[c]=1;else delete wt[c];d=-x-1;}}moved.push([q,n,d]);}
  if(!moved.some(m=>m[2])){W.why=door?'door':'lot';return;}if(Object.keys(hs).length)L.hs=hs;else delete L.hs;if(Object.keys(wt).length)L.wt=wt;else delete L.wt;poolSync(L);for(const[q,r]of Object.entries(state.items))if(r.lot===id&&r.path)state.items[q]={...r};state.lots[id]=L;W.F=prepLot(L);LF.set(id,W.F);
  /* steps at that edge go with it, those that lead nowhere any more go */for(const[q,r]of Object.entries(state.items)){if(r.lot!==id||r.type!=='steps'||r.l)continue;const m=moved.find(m=>m[0]===(ax?r.i:r.j)&&(m[1]===(ax?r.j:r.i)||m[1]+s===(ax?r.j:r.i)));if(m&&m[2]){const n=slid(W,r,...tl(ax,s*m[2],0)),nk=itemKeyFor(n);if(n.i>=0&&n.j>=0&&n.i<F.w&&n.j<F.h&&!state.items[nk]&&stepRise(n)>=.1){delete state.items[q];state.items[nk]=n;continue;}}if(stepRise(r)<.1)delete state.items[q];}
  beltsLevel(id,hs0);const d=Math.sign(k)*s;settle(W,S0,LF0(S0,id),ax,d,Math.abs(k));
  W.box=[ax?0:s*moved[0][2],0];}
const LF0=(S,id)=>prepLot(S.lots[id]);
/* ---- one drag ---- */
function start(o){PULL.on={S0:keep(),F0:LF.get(o.lot),lot:o.lot,k:0,want:0,W:null,...o};return PULL.on;}
/* what's drawn follows the state: walls and floors by houseRedo, things by record, lots when they changed */
function draw(P,was){const lots=was.lots[P.lot]!==state.lots[P.lot];if(lots){rebuild();return;}for(const[k,o]of[...objs.items])if(state.items[k]!==was.items[k])removeObj('items',k);for(const[k,r]of Object.entries(state.items))if(!objs.items.has(k)&&ITEM_BY[r.type]&&(!r.lot||LF.has(r.lot)))addObj('items',k,r);houseRedo();}
/* P.go(W, S0, k) does step k; if it can't, the nearest smaller one that can */
function step(P,want){if(want===P.want)return;P.want=want;const was=keep();let W=null,why='';for(let k=want,n=0;k&&n<(P.once?1:40);k-=Math.sign(k),n++){fresh(P.S0);frame();const b=bare();W=begin_(P.lot);try{P.go(W,P.S0,k);}catch(e){console.error('pull',e);W.why='room';}if(!W.why&&bare()>b)W.why='support';if(!W.why){W.k=k;break;}why=why||W.say||SAY[W.why]||(W.why==='door'?'Tiles beside a door stay level':'No room there');W=null;}
  if(!W){back(P.S0);frame();}P.W=W;P.why=why;draw(P,was);}
function tag(P){const W=P.W,n=W?W.st.length:0,a=[P.say?P.say(W):''];if(W){const A=matIn(P.S0),B=matIn(state);for(const k in A)if(B[k]>A[k]&&!CREATIVE)a.push(`${B[k]-A[k]} ${k}`);if(W.cr<0&&!crFree())a.push('₵'+fmt(-W.cr));if(n)a.push(`${n} to storage`);}if(P.why)a.push(P.why);const t=a.filter(Boolean).join(' · ');P.no=!!W&&(Object.entries(matIn(state)).some(([k,v])=>v-matIn(P.S0)[k]>matHave(k))||W.cr<0&&!crFree()&&state.credits+W.cr<0);walTag(t,P.no||P.why);}
function end(P){PULL.on=null;walTag();const W=P.W;if(!W)return null;const N=keep();back(P.S0);frame();if(W.cr<0&&!crFree()&&state.credits+W.cr<0){draw2(P,N);toast(`That costs ₵${fmt(-W.cr)}`);return null;}
  if(!matSwap({walls:P.S0.walls,lots:P.S0.lots},{walls:N.walls,lots:N.lots})){draw2(P,N);return null;}
  begin();changed();const C=[];for(const[k,nk]of chain(W.kv))if(k!==nk&&FAC.nodes.has(k)){const c=facLift(k);if(c)C.push([nk,c]);}for(const k of KS)state[k]=N[k];frame();for(const[k,c]of C)if(state.items[k])facCarry(k,c);FAC.dirty=true;roomCache=new Map();
  if(W.cr)state.credits+=W.cr;for(const b of W.bp)bpRefund(b);for(const r of W.st){if(r._d)stash(r.type);else if(r.bp)bpRefund(r.bp);else{cropStash(r);stash(r.type,beltUnits(r),r);}}commit();renderTray();if(W.st.length)toast(`${W.st.length} thing${W.st.length>1?'s':''} went to your storage`,true);return W;}
const draw2=(P,N)=>{const was=N;draw(P,was);};
/* a → b and later b → c is a → c */
const chain=L=>{const at=new Map(),o=new Map();for(const[a,b]of L){const f=at.get(a)??a;at.delete(a);at.set(b,f);o.set(f,b);}return[...o];};
/* ---- walls by hand (the calls 06 makes) ---- */
{const p0=showWallRunPlan,a0=applyWallRun;
 showWallRunPlan=d=>{const r=d.r;if(r.cv||r.d>1||d.mode==='box'&&d.e?.shiftKey)return p0(d);if(d.mode==='box')d.mode='move';const g=gridAt(r.lot);if(!g)return;let P=PULL.on;
   if(!P){const c=d.mode!=='move'?corner(r,d.mode):null,u=c||r;P=start({lot:r.lot,r:u});if(c||d.mode==='move'){P.t=()=>Math.round(runOff(u,gridAt(r.lot)||g)-runOff(u,d.g0));P.go=(W,S,k)=>{moveRun(W,u,u.line+k);if(W.why)return;finish(W,S,P.F0,u.d===1?0:1,Math.sign(k));};}
     else{const n=WSZ.len,st=d.mode==='start';P.t=()=>{const p=wszSnap(runPar(r,gridAt(r.lot)||g));return Math.round((st?Math.min(p,r.b-1/n)-r.a:Math.max(p,r.a+1/n)-r.b)*n);};P.go=(W,S,k)=>{endRun(W,r,st?r.a+k/n:r.a,st?r.b:r.b+k/n);if(!W.why)finish(W,S,P.F0,...(W.end||[0,1]));};P.say=W=>GRIP.m((W&&W.run?W.run.b-W.run.a:r.b-r.a)*T)+" long";}}
   const k=P.t();if(k!==P.want){const l0=(P.W?.run||P.r).line;step(P,k);const r1=P.W?.run||P.r;if(r1.line!==l0&&r1.d<2)GRIP.glide(runSegs(r1).map(q=>objs.walls.get(segKey(q))),g.F,r1.d===1?l0-r1.line:0,r1.d===1?0:l0-r1.line);if(P.W?.run){const q=runSegs(P.W.run)[0];d.key=segKey(q);}else d.key=null;}tag(P);};
 applyWallRun=d=>{const P=PULL.on;if(!P)return a0(d);const W=end(P),k=d.key;d.plan=W&&k&&state.walls[k]?{segs:[state.walls[k]],bad:''}:null;};}
/* ---- lots and tiles by hand ---- */
resizePreview=()=>{const d=drag;let P=PULL.on;const F=P?P.F0:LF.get(d.lot),S=SIDES[d.side],ax=S.ax==='ex'?0:1,h=d.lv?PULL.lv.h:0,q=rayLot(F,h);if(!q)return;const v=q[ax]/3;
  if(!P){const G=d.lv?PULL.lv:null,e=G?(ax?(S.s>0?G.y1:G.y0):(S.s>0?G.x1:G.x0)):S.s>0?(ax?F.h:F.w):0;P=start({lot:d.lot,e,G,go:G?(W,S0,k)=>lvStep(W,S0,G,d.side,k):(W,S0,k)=>lotStep(W,S0,d.side,k),say:G?W=>'':()=>{const L=state.lots[d.lot];return`${L.w} × ${L.h}`;}});}
  const k=Math.round((v-P.e)*S.s);if(!isFinite(k))return;P.last=k;if(k!==P.want){const t=performance.now();/* a step at most every 70 ms; the last one is made up for, also when the mouse stands still or lets go */if(P.at&&t-P.at<70){clearTimeout(P.tm);P.tm=setTimeout(()=>{if(PULL.on===P&&drag===d)resizePreview();},75);return tag(P);}step(P,k);P.at=performance.now();if(d.lv)lvAfter(P,d);else if(selLot)showArrows();}tag(P);};
function lvAfter(P,d){const G=P.G,k=P.W?P.W.k:0,S=SIDES[d.side],ax=S.ax==='ex'?0:1;const c=k<0?G.C.find(c=>state.lots[P.lot].hs?.[c]===G.h&&lvAt(P.lot,...c)===G.h)||G.C.find(c=>lvAt(P.lot,...c)===G.h):G.C[0];PULL.lv=c?region(P.lot,...c)||G:G;lvArrows();}
applyResize=(id,side,k)=>{const P=PULL.on;if(!P)return;const lv=P.G;clearTimeout(P.tm);if(P.last!=null&&P.last!==P.want){step(P,P.last);if(lv)lvAfter(P,{side});}end(P);if(lv){const c=PULL.lv&&PULL.lv.C.find(c=>lvAt(id,...c)===lv.h);PULL.lv=c?region(id,...c):null;lvArrows();}else if(selLot)showArrows();};
/* ---- choosing raised or lowered tiles ---- */
function lvAim(){if(lvl)return null;let b=null;for(const[lot,F]of LF){if(!F.hs||storeBlocks(lot))continue;for(const h of new Set(Object.values(F.hs))){const q=rayLot(F,h);if(!q)continue;const i=Math.floor(q[0]/3),j=Math.floor(q[1]/3);if(i<0||j<0||i>=F.w||j>=F.h||lvAt(lot,i,j)!==h||!h)continue;if(!b||h>b.h)b={lot,i,j,h};}}return b;}
const edge=new THREE.MeshBasicMaterial({color:new THREE.Color(0x7ff6ff).multiplyScalar(1.5),depthTest:false,transparent:true,opacity:.9});
function lvArrows(){arrows.clear();const G=PULL.lv,F=G&&LF.get(G.lot);if(!F){PULL.lv=null;return;}
  const bar=(a,b)=>{const p=lp(F,...a,G.h+.06),q=lp(F,...b,G.h+.06),m=new THREE.Mesh(BOX,edge),d=q.clone().sub(p),n=d.length();m.scale.set(.09,n+.09,.09);m.position.copy(p).add(q).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());m.renderOrder=3;arrows.add(m);};
  for(const[i,j]of G.C)for(const[u,v,a,b]of[[0,-1,[i,j],[i+1,j]],[0,1,[i,j+1],[i+1,j+1]],[-1,0,[i,j],[i,j+1]],[1,0,[i+1,j],[i+1,j+1]]])if(!G.S.has((i+u)+','+(j+v)))bar(a,b);
  for(const[side,S]of Object.entries(SIDES)){const X=S.ax==='ex',v=X?(S.s>0?G.x1:G.x0):S.s>0?G.y1:G.y0,L=G.C.filter(c=>X?(S.s>0?c[0]+1:c[0])===v:(S.s>0?c[1]+1:c[1])===v).map(c=>c[X?1:0]).sort((a,b)=>a-b),m=L[L.length>>1]+(L.length%2?.5:0),Y=Math.max(G.h,0)+.3,at=X?[v,m]:[m,v],up=lotUp(F,...at,Y),o=F[S.ax].clone().multiplyScalar(S.s);o.addScaledVector(up,-o.dot(up)).normalize();
    const g=new THREE.Group();g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(o,up,new V3().crossVectors(o,up)));g.position.copy(lp(F,...at,Y)).addScaledVector(o,.75);bx(g,.7,.12,.26,arrowMat,-.1,0,0);const c=new THREE.Mesh(CONE,arrowMat);c.scale.set(.32,.5,.32);c.rotation.z=-Math.PI/2;c.position.x=.45;g.add(c);g.userData.side=side;g.traverse(m=>m.renderOrder=3);arrows.add(g);}}
/* a click on the ground of a lot: true when it chose tiles */
PULL.click=()=>{const a=lvAim(),G=PULL.lv;if(!a||G&&G.lot===a.lot&&G.S.has(a.i+','+a.j)){return false;}deselectLot();deselectWall();closePop();PULL.lv=region(a.lot,a.i,a.j);lvArrows();return true;};
{const d0=deselectLot;deselectLot=function(){PULL.lv=null;return d0();};const s0=selectLot;selectLot=function(id){PULL.lv=null;return s0(id);};
 /* a lot drawn anew keeps the tiles' frame */const r0=rebuild;rebuild=function(){const r=r0.apply(this,arguments);if(PULL.lv&&!PULL.on){const c=PULL.lv.C.find(c=>lvAt(PULL.lv.lot,...c)===PULL.lv.h);PULL.lv=c&&state.lots[PULL.lv.lot]?region(PULL.lv.lot,...c):null;lvArrows();}return r;};}
/* put back as it was: Esc, leaving build mode */
PULL.stop=()=>{const P=PULL.on;if(!P)return;PULL.on=null;walTag();const N=keep();back(P.S0);frame();draw(P,N);};
PULL.kit={slid,out,finish,wallMore,wallGone,settle,near,step,tag,start,keep};PULL.move=moveRun;PULL.region=region;PULL.go=(o,k)=>{const P=start(o);step(P,k);return P;};PULL.end=end;PULL.mk={wall:(key)=>{const r=wallRun(key),P={lot:r.lot,r};P.go=(W,S,k)=>{moveRun(W,r,r.line+k);if(!W.why)finish(W,S,PULL.on.F0,r.d===1?0:1,Math.sign(k));};return P;},lot:(id,side)=>({lot:id,go:(W,S,k)=>lotStep(W,S,side,k)}),lv:(lot,i,j,side)=>{const G=region(lot,i,j);return{lot,G,go:(W,S,k)=>lvStep(W,S,G,side,k)};}};
}
