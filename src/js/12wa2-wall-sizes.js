/* ---------- half and third walls (the user's wish: walls can be 1/2 or 1/3 the size of a normal one) ----------
   Chosen in the wall tool's panel (#walPan: how high, how long the steps are) and, for a wall that stands, in the same panel while it's selected. What it means is kept on the wall itself (04): w.h 2 or 3 = half or a third as high,
   w.a / w.b = which sixths of its square it runs from and to. So saves, copies, blueprints and undo carry it along by themselves, and everything that asks wallP, wallLen, wallLocal, wallH and wallTop follows.
   A low wall: you see, shoot and jump over it and can stand on it; it closes no room, holds no wall above it and takes no doors. One piece a square: drawing on makes a short piece longer. */
var WSZ={h:1,len:1};
const wszSnap=v=>Math.round(v*WSZ.len)/WSZ.len,wszKey=()=>WSZ.h+'/'+WSZ.len,wszOn=s=>WSZ.h>1&&!isFence({style:wallStyle})?{...s,h:WSZ.h}:s;
/* the spot on the squares' lines nearest the mouse: where two cross, or with short steps also between, along a line. drag: the other end of a wall */
function wallPt(P,drag){const F=P.F,n=WSZ.len,a=cl(P.gi,0,F.w),b=cl(P.gj,0,F.h);if(drag)return[wszSnap(a),wszSnap(b)];const A=[wszSnap(a),Math.round(b)],B=[Math.round(a),wszSnap(b)];return n===1||Math.hypot(A[0]-a,A[1]-b)<=Math.hypot(B[0]-a,B[1]-b)?A:B;}
/* a piece gets the length of s */
function wallCutTo(w,s){for(const k of['a','b'])if(s[k]!=null)w[k]=s[k];else delete w[k];return w;}
/* piece o as it will be with n drawn over it (longer, another height), null: they don't touch, or a wall stands on it */
function wallJoin(o,n){const a=Math.min(o.a||0,n.a||0),b=Math.max(o.b??6,n.b??6);if(Math.max(o.a||0,n.a||0)>Math.min(o.b??6,n.b??6))return null;const r={...o};delete r.a;delete r.b;delete r.h;if(a>0)r.a=a;if(b<6)r.b=b;if(n.h){if(state.walls[wk(o.lot,o.i,o.j,o.d,(o.l||0)+1)])return null;r.h=n.h;}return r;}
const wallSame=(o,r)=>o.style===r.style&&(o.h||1)===(r.h||1)&&(o.a||0)===(r.a||0)&&(o.b??6)===(r.b??6);
/* a drag of the wall tool is let go: new pieces, and those already there get the new style, height and length (their doors stay) */
function wallBuild(d){const N=[],O=[];let no=0,gap=0;for(const s of wallPath(d)){const n={...wszOn(s),style:wallStyle},o=wallRec(s);if(!o){if(supported(n))N.push(n);else no++;continue;}const r=wallJoin(o,n);if(!r){gap++;continue;}r.style=wallStyle;if(!wallSame(o,r))O.push([wk(o.lot,o.i,o.j,o.d,o.l),o,r]);}
  if(no)toast('Upper walls need a wall or floor on the level below');else if(gap&&!N.length&&!O.length)toast(WSZ.h>1?'There is a wall on top of this one':'There is a short piece of wall in the way');if(!N.length&&!O.length)return;
  const swap=O.filter(q=>q[1].style!==wallStyle),need=wallStyle==='log'?(N.length+swap.length)*LOG_WOOD:0;if(need>matHave('wood')){toast(`${wallsTxt(N.length+swap.length)} need ${need} wood · you have ${matHave('wood')}`);return;}
  begin();changed();for(const q of swap)if(q[1].style==='log')wallBack(q[1]);if(N.length)wallsPay(N);if(swap.length)wallsPay(swap.map(q=>q[2]));for(const n of N){n.bp=bpNew('walls',n);state.walls[wk(n.lot,n.i,n.j,n.d,n.l)]=n;}for(const[k,,r]of O)state.walls[k]=r;
  const f=autoRoof([d.lot],lvl);doorsFix();rebuild();commit();toast(N.length?`${N.length} wall${N.length>1?'s':''} built`+(f?` · room closed: ${f} floor tile${f>1?'s':''} added on top`:''):`${O.length} wall${O.length>1?'s':''} ${swap.length?'replaced':'changed'}`,true);}
/* the wall that's selected gets another height */
function wallHigh(h){if(!selWall)return;const r=wallRun(selWall.key),K=runSegs(r).map(segKey);if((r.h||1)===h||isFence(state.walls[K[0]]))return;if(h>1&&K.some(k=>{const w=state.walls[k];return state.walls[wk(w.lot,w.i,w.j,w.d,(w.l||0)+1)];}))return toast('There is a wall on top of this one');
  begin();changed();const lost=h>1&&K.some(k=>state.doors[k]);for(const k of K){const w=state.walls[k];if(h>1)w.h=h;else delete w.h;}if(lost)doorsFix();if(h===1)autoRoof([r.lot],r.l);rebuild();commit();selectWall(K[0]);walPan();}
/* ---- the panel ---- */
function walPan(){let el=$('walPan');const w=!fp&&tool==='pick'&&selWall?state.walls[selWall.key]:null,on=!fp&&(tool==='wall'?!isFence({style:wallStyle}):!!w&&!isFence(w));if(!on){if(el&&el.classList.contains('on')){el.classList.remove('on');el._k='';}return;}
  if(!el){el=document.createElement('section');el.id='walPan';el.setAttribute('aria-label','Wall size');$('dock').parentNode.appendChild(el);el.addEventListener('pointerdown',e=>e.stopPropagation());el.addEventListener('click',e=>{const b=e.target.closest('button[data-w]');if(!b)return;const[k,v]=b.dataset.w.split(':');if(k==='h'&&selWall&&tool!=='wall')wallHigh(+v);else{WSZ[k]=+v;hoverKey='~';if(tool==='wall')updateHover();}walPan();});}
  const h=w?w.h||1:WSZ.h,k=h+'/'+WSZ.len+(w?'s':'');if(el._k===k&&el.classList.contains('on'))return;el._k=k;const row=(t,k,cur)=>`<div class="wpr"><b>${t}</b><span>${[[1,'Full'],[2,'1/2'],[3,'1/3']].map(([v,n])=>`<button data-w="${k}:${v}" class="${cur===v?'on':''}" aria-pressed="${cur===v}"><i class="${k}${v}"></i>${n}</button>`).join('')}</span></div>`;
  el.innerHTML=row('Height','h',h)+row('Length','len',WSZ.len);el.classList.add('on');}
{const r0=renderTray;renderTray=function(){const r=r0.apply(this,arguments);try{walPan();}catch(e){console.error('walPan',e);}return r;};
 const s0=selectWall;selectWall=function(){s0.apply(this,arguments);walPan();};const d0=deselectWall;deselectWall=function(){d0.apply(this,arguments);walPan();};const t0=setTool;setTool=function(){const r=t0.apply(this,arguments);walPan();return r;};}
