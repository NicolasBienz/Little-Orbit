/* ---------- build mode: copying what stands on a part of a lot (13zy) ----------
   Copy area (Structure) over a part of a lot, not over a lot's middle: the things in the box are chosen, a machine with its loaders, belts and boxes, a set table (selContents gives them as .cell = {lot, keys}). Copy puts them into your hand as one piece,
   set up as they are (recipes, what a loader brings), and it stays there like a copied single thing (12w8d): every click puts one down for its real price, R or a right click turns it a quarter, Esc puts it away. One step back takes the whole piece away again.
   CELL.C = {it: records with gx, gy counted from the piece's corner, w, h in small squares, cr, pt: what one costs}. The tool is called 'cell' (05 cellHover, 06 cellPut and R).
   Left out: what hangs on walls, pipes, stairs, bridges, and what can't be copied one by one either (copyWhy). A belt is turned by turning its points, so it lies there as if it had been drawn. Mecharis is one big lot: there the box always takes the things, never the lot. */
var CELL={C:null,G:[],k:'',gs:''};
{COPY_NO.push('gid');/* an Intake's own overland belt (13r5b): the copy gets one of its own */
 const KEEP=new Set(['rot','y','hy','l','gx','gy','bid']),ends=()=>['wu','dt',...COPY_NO.filter(k=>!KEEP.has(k))];
 const ok=rec=>{const d=ITEM_BY[rec.type];return!!d&&!rec.bp&&!d.wall&&!d.pipe&&!d.stairs&&!d.bridge&&!d.roof&&copyWhy('items',rec,d)!=='x';};
 /* the things of one lot's storey whose middle lies in the box */
 function within(S,lot){const F=LF.get(lot),L=[],R0=[];if(!F)return null;const p=new V3();for(const[k,rec]of Object.entries(state.items)){if(rec.lot!==lot||(rec.l||0)!==lvl||!ok(rec))continue;const f=footRect(rec);lp(F,(f.x0+f.x1)/2,(f.y0+f.y1)/2,LY(F,lvl),p);if(selIn(S,p))(rec.y?R0:L).push([k,f]);}
  /* what stands on a table comes along with the table only */for(const[k,f]of R0){const x=(f.x0+f.x1)/2,y=(f.y0+f.y1)/2;if(L.some(q=>x>q[1].x0&&x<q[1].x1&&y>q[1].y0&&y<q[1].y1))L.push([k,f]);}return L.length?{lot,keys:L.map(q=>q[0])}:null;}
 {const s0=selContents;selContents=function(S){const C=s0(S),mc=typeof MCFW!=='undefined'?MCFW.L:'';C.lots=C.lots.filter(id=>id!==mc);if(C.lots.length)return C;let b=null;for(const id of Object.keys(state.lots)){const q=within(S,id);if(q&&(!b||q.keys.length>b.keys.length))b=q;}if(b)C.cell=b;return C;};}
 const nm=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
 /* the line while the box is drawn, and what the little window says */CELL.say=C=>`${nm(C.cell.keys.length,'thing')} on the lot`+(C.items.length?` · ${C.items.length} outside`:'');
 CELL.cost=c=>{if(CREATIVE)return'free';return[c.cr&&`₵${fmt(c.cr)}`,...Object.entries(c.pt).map(([k,n])=>needTxt({[k]:n}))].filter(Boolean).join(' and ')||'free';};
 function make(q){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const it=[],no=new Set(),pt={};let cr=0;for(const k of q.keys){const rec=state.items[k],d=ITEM_BY[rec.type],f=footRect(rec),c=itemC(rec);if(copyWhy('items',rec,d)==='locked'){no.add(d.name);continue;}x0=Math.min(x0,f.x0);x1=Math.max(x1,f.x1);y0=Math.min(y0,f.y0);y1=Math.max(y1,f.y1);
   const n=JSON.parse(JSON.stringify(rec));for(const g of ends())delete n[g];n.gx=c[0];n.gy=c[1];delete n.lot;delete n.i;delete n.j;it.push(n);cr+=copyCost('items',rec,d);for(const p in d.parts||{})pt[p]=(pt[p]||0)+d.parts[p];}
  if(!it.length)return{no:[...no]};const X=Math.floor(x0*3+.02)/3,Y=Math.floor(y0*3+.02)/3;for(const n of it){n.gx-=X;n.gy-=Y;}return{it,w:Math.ceil((x1-X)*3-.02),h:Math.ceil((y1-Y)*3-.02),cr,pt,no:[...no]};}
 const r6=v=>Math.round(v*1e6)/1e6,r4=v=>Math.round(v*1e4)/1e4;
 /* a quarter turn: (x, y) → (y, −x), as facLot turns */
 CELL.turn=(dir=1)=>{const C=CELL.C;if(!C)return;for(let i=0;i<(dir>0?1:3);i++){const w=C.w/3;for(const n of C.it){[n.gx,n.gy]=[n.gy,w-n.gx];const p=n.path;if(p&&!(n.rot%4)){n.rot=0;p.P=p.P.map(([x,y,h,g])=>g==null?[r4(y),r4(-x),h]:[r4(y),r4(-x),h,((g-90)%360+360)%360]);for(const e of['a','b'])if(p[e])p[e]=[r4(p[e][1]),r4(-p[e][0])];}else n.rot=(((n.rot||0)+1)%4+4)%4;}[C.w,C.h]=[C.h,C.w];}C.r=(C.r||0)+1;CELL.k='';hoverKey='~';};
 const drop=()=>{CELL.G=[];CELL.k='';};
 CELL.take=q=>{const C=make(q);if(C.no.length)toast(`Not unlocked yet: ${C.no.slice(0,3).join(', ')}`);if(!C.it){return false;}CELL.C=C;setTool('look');setTool('cell');drop();toast(`${nm(C.it.length,'thing')} copied · ${CELL.cost(C)} each · Esc puts it away`,true);return true;};
 /* where they'd stand with the piece's corner at small square (ox, oy) of a lot */
 const put=(P,ox,oy)=>CELL.C.it.map(n=>{const m=JSON.parse(JSON.stringify(n));m.lot=P.lot;m.l=lvl;m.gx=r6(n.gx+ox/3);m.gy=r6(n.gy+oy/3);[m.i,m.j]=tileOf(P.F,[m.gx,m.gy]);return m;});
 const lay=(F,L)=>{L.forEach((m,i)=>{const o=CELL.G[i],c=itemC(m);if(o)frameOnLot(o,F,c[0],c[1],lotY(m)+.01+(m.y||0),m.rot||0);});};
 cellHover=function(){hl.visible=marker.visible=foot.visible=false;const C=CELL.C,P=C&&pickLot();if(!P){hideAll();hover=null;drop();if(!C)setTool('pick');else setHint();return;}
  const F=P.F,ox=cl(Math.round(P.gi*3-C.w/2),0,Math.max(0,F.w*3-C.w)),oy=cl(Math.round(P.gj*3-C.h/2),0,Math.max(0,F.h*3-C.h)),k=[P.lot,ox,oy,lvl,C.w,C.h,Math.floor(state.credits||0),undoStack.length].join();if(k===CELL.k&&hoverKey==='cell')return;CELL.k=k;hoverKey='cell';
  const L=put(P,ox,oy);let bad='',why='';if(C.w>F.w*3||C.h>F.h*3){bad='room';why='It has to fit on the lot';}else if(storeBlocks(P.lot)){bad='room';why='You can only build on your own lot';}
  else for(const m of L){if(m.y)continue;const f=lotFits(F,m,null,STATUES.has(m.type)?{edge:false}:{});if(!f.ok){bad='room';why=f.say||(f.why==='edge'?'It has to fit on the lot':/yet$/.test(f.why)?f.why[0].toUpperCase()+f.why.slice(1):`No room there · ${f.why} is in the way`);break;}const d=ITEM_BY[m.type];if(d.ceil&&!hangsFrom(P.lot,m.gx,m.gy,lvl)||d.ground&&lvl>0||lvl>=maxLv()){bad='room';why='Not on this storey';break;}}
  if(!bad&&!CREATIVE&&((state.credits||0)<C.cr||Object.keys(C.pt).some(p=>matHave(p)<C.pt[p]))){bad='money';why=`You need ${CELL.cost(C)}`;}
  /* the things themselves follow the mouse; made anew only when red comes or goes, or it was turned */const s=bad+C.w+','+C.h+(C.r||0);if(CELL.gs!==s||!CELL.G.length||ghost.children[0]!==CELL.G[0]){CELL.gs=s;clearGhost();CELL.G=L.map(m=>{const o=ghostReal(ITEM_BY[m.type].make(m),!!bad);ghost.add(o);return o;});}lay(F,L);
  hover={cell:L,bad,why,F};setHint(bad?why:`Click to put it down · ${CELL.cost(C)} · R turns it`);};
 cellPut=function(){CELL.k='';cellHover();const h=hover,C=CELL.C;if(!h||!h.cell)return;if(h.bad)return toast(h.why);begin();changed();if(!CREATIVE){state.credits-=C.cr;for(const p in C.pt)matAdd(p,-C.pt[p]);}
  const now=Date.now(),old=new Map();for(const m of h.cell){if(m.bid){/* the pieces of one cut belt stay one */const o=m.path&&m.path.o;m.bid=btNew();if(o){if(!old.has(o))old.set(o,btNew());m.path.o=old.get(o);}}const d=ITEM_BY[m.type];if(d.grow)m.t0=now;if(SEED_T[m.type])dnaOf(m);const k=itemKeyFor(m);state.items[k]=m;addObj('items',k,m);}
  clearGhost();drop();hoverKey='~';if(typeof FAC!=='undefined')FAC.dirty=true;commit();renderTray();mcfTap();};
 const mcfTap=()=>{try{sample('mechanical-latch-heavy',{g:.45,rate:.9});sample('impact-light-soft',{g:.4,at:.05});}catch(e){}};
 {const t0=setTool;setTool=function(t){if(t!=='cell'&&tool==='cell'){drop();CELL.C=null;}return t0(t);};}}
var cellHover,cellPut;
