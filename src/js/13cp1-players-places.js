/* ---------- the other players' places in the city: how they get there (13cp1; the plans themselves are 13cp1b to 13cp1f) ----------
   Real walls, floors, doors, windows, roofs and furniture of the game stand in state.walls/floors/items/doors/windows like everybody's, but only of the places near you, and they are never saved:
   · NPL.PL[id] = K => ... is a player's plan, written with the kit K (below) in tiles of his own lot: x to the right, y from the back (0) to the street (h). NPL.plan(p) turns it into records once, on demand (NPL.plan.why tells what doesn't fit: NPLFIT() in tests).
   · tick: a place is put in from IN m on (its records at once, its objects a few ms a frame, asked for on the graphics card first), taken out again from OUT m on. What you land beside stands there already (rebuild).
   · from farther than that (you only see it from the air) stands NPL.mass: a coloured block of walls and roofs, one draw a place.
   · walking, 13cp1g joins what stands still of every place, near by too; 13cp1f lights its front without a lamp.
   · state.items & co get a hidden toJSON that leaves these records out: saves, undo steps and signatures never see them. After undo, redo and rebuild they are put back (attach). storeCheck compares without them, and puts back what somebody changed on them.
   · K.x(fn) = more of a place's own look (sign with his shop's name, awnings, bunting), drawn with the small kit Q into one mesh.
   NPL.on1(id) = its place stands complete · NPL.G = the group all of it hangs in. */
{
const KIND=['walls','floors','items','doors','windows'],IN=62,OUT=84,MS=3;
NPL.PL=NPL.PL||{};NPL.live=new Map();const G=NPL.G=new THREE.Group();G.name='players';
const plans=new Map(),GOODS=NPL.GOODS=new Set(['shshelf','shtable','mgstall','bgfruit','xvend']);/* what shows his goods: fid 'npl|player|number' (13cp3) */
/* what hangs on their weapon racks and stands in their cabinets: [weapons, guns], always the same ones, as good as his level */const ARMS=new Set(['wpnrack','wpnstand','gunrack','gcabinet']);
NPL.arms=(p,n)=>{const r=NPL.rnd(p,'arms'+n),take=(A,m)=>{const S=A.sort((a,b)=>itemWorth(a)-itemWorth(b)),L=S.slice(0,Math.max(6,Math.ceil(S.length*Math.min(1,.4+p.lv/40)))),o=[];while(o.length<m&&L.length)o.push(L.splice(Math.floor(r()*L.length),1)[0]);return o;};return[take(Object.keys(WPN.W).filter(k=>!GUN.L[k]&&(p.st==='armour')===/^sh[a-z]/.test(k)&&!/shuriken|gloves/.test(k)),5),take(Object.keys(GUN.L),10)];};
/* ================= the kit the plans are written with ================= */
NPL.kit=(p,lot,L)=>{const ox=Math.floor((L.w-p.w)/2),oy=L.h-p.h,R={walls:{},floors:{},items:{},doors:{},windows:{}},inn=new Set(),X=[],spots=[],F0={w:L.w,h:L.h};
 const q=v=>Math.round(v*1e4)/1e4,K={p,lot,R,inn,X,ox,oy,w:p.w,h:p.h,spots,roofs:[]};
 K.wall=(i,j,d,l,style,o)=>{const r={lot,i:i+ox,j:j+oy,d,l,style,...o};R.walls[wk(lot,r.i,r.j,d,l)]=r;return r;};
 /* a straight run of wall, from corner to corner (also a slanting one) */
 K.line=(x0,y0,x1,y1,l,style,o)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));if(x0===x1)for(let j=Math.min(y0,y1);j<Math.max(y0,y1);j++)K.wall(x0,j,1,l,style,o);else if(y0===y1)for(let i=Math.min(x0,x1);i<Math.max(x0,x1);i++)K.wall(i,y0,0,l,style,o);
  else{if(x0>x1)[x0,y0,x1,y1]=[x1,y1,x0,y0];const up=y1<y0;for(let k=0;k<n;k++)K.wall(x0+k,up?y0-k:y0+k,up?3:2,l,style,o);}};
 K.box=(x0,y0,x1,y1,l,style,o={})=>{K.line(x0,y0,x1,y0,l,o.n||style);K.line(x0,y1,x1,y1,l,o.s||style);K.line(x0,y0,x0,y1,l,o.w||style);K.line(x1,y0,x1,y1,l,o.e||style);};
 K.floor=(x0,y0,x1,y1,l,style,but)=>{for(let i=x0;i<x1;i++)for(let j=y0;j<y1;j++)if(!but||!but(i,j))R.floors[fk(lot,i+ox,j+oy,l)]={lot,i:i+ox,j:j+oy,l,style};};
 /* grass on the bare lot, under everything else (13cp1a draws it) */K.lawn=(x0,y0,x1,y1,col)=>X.push(Q=>Q.lawn(x0,y0,x1,y1,col));
 K.no=(i,j,d,l)=>{delete R.walls[wk(lot,i+ox,j+oy,d,l)];};
 K.door=(i,j,d,l,type,o)=>{R.doors[wk(lot,i+ox,j+oy,d,l)]={type,...o};};
 K.win=(i,j,d,l,type,o)=>{const k=wk(lot,i+ox,j+oy,d,l);if(R.walls[k]&&!R.doors[k])R.windows[k]={type,...o};};
 K.wins=(x0,x1,y,l,type,o)=>{for(let i=x0;i<x1;i++)K.win(i,y,0,l,type,o);};K.winsY=(y0,y1,x,l,type,o)=>{for(let j=y0;j<y1;j++)K.win(x,j,1,l,type,o);};
 K.roof=(x0,y0,x1,y1,l,shape,mat,o={})=>{const w=x1-x0,h=y1-y0,rot=o.rot??(w>=h?1:0),r={type:'roof',lot,l,gx:(x0+x1)/2+ox,gy:(y0+y1)/2+oy,rot,rw:rot%2?h:w,rd:rot%2?w:h,shape,mat};r.i=Math.min(L.w-1,Math.floor(r.gx));r.j=Math.min(L.h-1,Math.floor(r.gy));Object.assign(r,o);r.rot=rot;const u=roofDims(r);r.ht=u.ht;r.cv=u.cv;r.ov=u.ov;R.items[itemKeyFor(r)]=r;K.roofs.push([x0,y0,x1,y1,l]);return r;};
 /* a thing with its middle at x, y (tiles). rot 0 faces the street, 1 right, 2 back, 3 left. st its style, o the rest of the record */
 const rec=(type,x,y,rot,st,o={})=>{const{l=0,lk,...e}=o,r={type,lot,l,gx:q(x+ox),gy:q(y+oy),rot:rot||0,...e};if(ARMS.has(type)){const L=NPL.arms(p,K.an=(K.an||0)+1);if(type==='gunrack'||type==='gcabinet')r.npg=L[1];else{r.npw=1;r.wp={...L[0]};}}if(GOODS.has(type))r.fid='npl|'+p.id+'|'+(K.sn=(K.sn||0)+1);r.i=cl(Math.floor(r.gx),0,L.w-1);r.j=cl(Math.floor(r.gy),0,L.h-1);if(ITEM_BY[type]?.sty&&(st||lk))r.lk={...(st?{s:st}:{}),...lk};return r;};
 const add=r=>{const k=itemKeyFor(r);R.items[k]=r;r.npk=k;return r;};
 K.put=(type,x,y,rot,st,o)=>{return add(rec(type,x,y,rot,st,o));};
 /* with its back against the wall of a room [x0, y0, x1, y1]: side n (faces the street), w (faces right), s, e; t = where along that wall (tiles from its left or back end), gap = metres from the wall */
 K.at=(type,room,side,t,st,o={})=>{const{gap=.12,...e}=o,rot={n:0,w:1,s:2,e:3}[side],r=rec(type,0,0,rot,st,e),b=footBox(r),back=(-b.z0+gap)/T,mid=(b.x0+b.x1)/2/T;let x,y;if(side==='n'){x=room[0]+t-mid;y=room[1]+back;}else if(side==='s'){x=room[0]+t+mid;y=room[3]-back;}else if(side==='w'){x=room[0]+back;y=room[1]+t+mid;}else{x=room[2]-back;y=room[1]+t-mid;}return add(rec(type,x,y,rot,st,e));};
 /* hung on the wall line (side as above) at t; hy = metres higher or lower */
 K.hang=(type,room,side,t,st,o={})=>{const rot={n:0,w:1,s:2,e:3}[side],x=side==='w'?room[0]+.5:side==='e'?room[2]-.5:room[0]+t,y=side==='n'?room[1]+.5:side==='s'?room[3]-.5:room[1]+t;return add(rec(type,x,y,rot,st,o));};
 /* on top of a table or a desk */
 K.top=(type,on,st,o={})=>{const r=rec(type,0,0,o.rot??on.rot,st,{y:1,l:on.l,...o});r.gx=on.gx;r.gy=on.gy;r.i=on.i;r.j=on.j;R.items[on.npk+'|t']=r;r.npk=on.npk+'|t';return r;};
 K.lamp=(x,y,st,o={})=>K.put('clight',x,y,0,st,o);
 /* a table with n chairs round it (r 1: turned a quarter), each a seat for a guest */
 K.dine=(x,y,ts,cs,n=4,o={})=>{const r=o.r||0,l=o.l||0,t=K.put('table',x,y,r,ts,{l}),tb=footBox(t),cb=footBox({type:'chair',lk:{s:cs},rot:0}),D=(Math.max(tb.z1,-tb.z0)+cb.z1+.02)/T,W=(Math.max(tb.x1,-tb.x0)+cb.z1+.02)/T,s=Math.max(.17,(cb.x1-cb.x0)/2/T+.02),P=n===1?[[0,D,2]]:n===2?[[0,-D,0],[0,D,2]]:n===3?[[-s,-D,0],[s,-D,0],[0,D,2]]:W/D<1.3?[[0,-D,0],[0,D,2],[-W,0,1],[W,0,3]]:[[-s,-D,0],[s,-D,0],[-s,D,2],[s,D,2]];
  for(const[a,b,q]of P){const X=r%2?x+b:x+a,Y=r%2?y+a:y+b,Q=r%2?(q+1)%4:q;K.put('chair',X,Y,Q,cs,{l});K.spot('sit',X,Y,Q,l,{tx:x+K.ox,ty:y+K.oy});}if(o.top)K.top(o.top,t,o.ts);return t;};
 /* a till with somebody behind it: x, y, r = where its customers stand */
 K.till=(x,y,r,st,o={})=>{const t=K.put('shtill',x,y,r,st,o),s=Math.sin(r*Math.PI/2),c=Math.cos(r*Math.PI/2),l=o.l||0;K.spot('till',x-s*.42,y-c*.42,r,l);K.spot('ask',x+s*.45,y+c*.45,(r+2)%4,l);return t;};
 K.many=(L)=>{for(const a of L)K.put(...a);};
 K.x=f=>X.push(f);
 /* where people stand or sit: k what they do there, x, y (tiles), r which way they look (as rot), l storey */
 K.spot=(k,x,y,r=0,l=0,o)=>{spots.push({k,x:x+ox,y:y+oy,r,l,...o});};
 return K;};
NPL.plan=p=>{const lot=NPL.lotOf(p.id),L=lot&&state.lots[lot];if(!L||!NPL.PL[p.id])return null;const c=plans.get(p.id);if(c&&c.lot===lot&&c.L.w===L.w&&c.L.h===L.h&&(L.fh||0)===(c.fh||0))return c;
 const K=NPL.kit(p,lot,L);NPL.PL[p.id](K);
 /* what stands under a roof or a ceiling: only drawn from near by */const roofed=(r)=>{const x=r.gx-K.ox,y=r.gy-K.oy;if(K.R.floors[fk(lot,Math.floor(r.gx),Math.floor(r.gy),(r.l||0)+1)])return true;return K.roofs.some(q=>q[4]===(r.l||0)+1&&x>q[0]&&x<q[2]&&y>q[1]&&y<q[3]);};
 for(const k in K.R.items){const r=K.R.items[k];delete r.npk;if(r.type!=='roof'&&roofed(r))K.inn.add(k);}
 const P={p,lot,L:{w:L.w,h:L.h},fh:L.fh,R:K.R,inn:K.inn,X:K.X,spots:K.spots,ox:K.ox,oy:K.oy,at:K.at_||{}};plans.set(p.id,P);return P;};
/* the same, a few ms a frame: true once it's there (13pc) */NPL.soon=(p,ms)=>footSlice(()=>NPL.plan(p),ms,p);
/* the ones that stand there when you land (nearest first), for the city st */NPL.first=st=>{const la=new V3(...(st.landing.p||st.landing)).normalize();return NPL.L.map(p=>{const l=NPL.lotOf(p.id,st);return[p,l?new V3(...st.lots[l].c).normalize().angleTo(la)*(st.size||20)/2:1e9];}).filter(q=>q[1]<56).sort((x,y)=>x[1]-y[1]).slice(0,3).map(q=>q[0]);};
/* what of a plan stands where it can't (tests): in a wall, in another thing, off the lot, in front of a door. By the real sizes, not by the squares of the grid */
const rect=r=>{const b=footBox(r),t=(r.rot||0)*Math.PI/2,c=Math.round(Math.cos(t)*1e6)/1e6,s=Math.round(Math.sin(t)*1e6)/1e6,X=[],Y=[];for(const[x,z]of[[b.x0,b.z0],[b.x1,b.z1],[b.x0,b.z1],[b.x1,b.z0]]){X.push(r.gx*T+x*c+z*s);Y.push(r.gy*T-x*s+z*c);}return[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)];};
NPL.rect=rect;NPL.fit=id=>{const O=NPL.live.get(id);if(!O)return'not here';const F=LF.get(O.lot),R0=O.P.R,out=[],L=[],hit=(a,b,e)=>a[0]<b[2]-e&&b[0]<a[2]-e&&a[1]<b[3]-e&&b[1]<a[3]-e,W=[];
 for(const k in R0.walls){const w=R0.walls[k],D=WALL_DIR[w.d];if(w.d<2)W.push([w.l||0,[w.i*T-(w.d?.07:0),w.j*T-(w.d?0:.07),(w.i+D[0])*T+(w.d?.07:0),(w.j+D[1])*T+(w.d?0:.07)],k]);const d=R0.doors[k];if(d){const q=(DOOR_BY[d.type].w||1)/2,m=[(w.i+(w.d?0:.5))*T,(w.j+(w.d?.5:0))*T];L.push([w.l||0,w.d?[m[0]-.55,m[1]-q+.1,m[0]+.55,m[1]+q-.1]:[m[0]-q+.1,m[1]-.55,m[0]+q-.1,m[1]+.55],'the way through '+d.type,1]);}}
 for(const k in R0.items){const r=R0.items[k],nm=`${r.type} ${(r.gx-O.P.ox).toFixed(2)},${(r.gy-O.P.oy).toFixed(2)} l${r.l||0} r${r.rot}`;if(!ITEM_BY[r.type]){out.push(nm+': no such thing');continue;}if(r.type==='roof'||r.y||ITEM_BY[r.type].ceil||r.type==='clight'||r.type==='cspot')continue;const S=ITEM_BY[r.type].sty;if(r.lk&&S&&!S.styles.some(s=>s.id===r.lk.s))out.push(nm+': no style '+r.lk.s);if(ITEM_BY[r.type].wall){const w=hangWhy(r,k);if(w)out.push(nm+': '+w);continue;}
  const q=rect(r);if(q[0]<-.02||q[1]<-.02||q[2]>F.w*T+.02||q[3]>F.h*T+.02)out.push(nm+': off the lot');for(const[l,w,n]of W)if(l===(r.l||0)&&!R0.doors[n]&&hit(q,w,.02))out.push(nm+': wall '+n);for(const[l,o,n,d]of L)if(l===(r.l||0)&&hit(q,o,d?.0:.03))out.push(nm+': '+n);L.push([r.l||0,q,nm]);}
 for(const k in R0.doors)if(!DOOR_BY[R0.doors[k].type]||!R0.walls[k])out.push('door '+k);for(const k in R0.windows)if(!WIN_BY[R0.windows[k].type])out.push('window '+k);for(const k in R0.walls)if(!WALL_BY[R0.walls[k].style])out.push('wall '+R0.walls[k].style);for(const k in R0.floors)if(!FLOOR_BY[R0.floors[k].style])out.push('floor '+R0.floors[k].style);return[...new Set(out)].join('\n');};
/* ================= in the world, not in the save ================= */
const npLot=(st,lot)=>{const L=st.lots&&st.lots[lot];return!!(L&&L.npc&&L.owner==='npc');};
const strip=st=>{for(const k of KIND){const o=st[k];if(!o)continue;for(const q in o)if(npLot(st,k==='items'?o[q].lot:q.slice(0,q.indexOf('|'))))delete o[q];}};
const hush=st=>{for(const k of KIND){const o=st[k]||(st[k]={});if(Object.prototype.hasOwnProperty.call(o,'toJSON'))continue;Object.defineProperty(o,'toJSON',{enumerable:false,configurable:true,writable:true,value(){const r={};for(const q in this){const v=this[q];if(!npLot(st,k==='items'?v&&v.lot:q.slice(0,q.indexOf('|'))))r[q]=v;}return r;}});}};
/* building XP counts what stands here (12zs): these don't */
const xpb=n=>{if(typeof XPB==='object'&&XPB.st===state)XPB.n+=n;};
const attach=()=>{hush(state);let n=0;for(const[id,O]of[...NPL.live]){if(!npLot(state,O.lot)){drop(id,O);continue;}for(const k of KIND)for(const q in O.P.R[k])if(state[k][q]!==O.P.R[k][q]){if(!state[k][q]&&k!=='doors'&&k!=='windows')n++;state[k][q]=O.P.R[k][q];}}xpb(n);};
/* some records of ours are missing or changed: by a step back, or by somebody's tool */
const hurt=()=>{for(const O of NPL.live.values())for(const k of KIND)for(const q in O.P.R[k])if(state[k][q]!==O.P.R[k][q])return true;return false;};
const put=(id,O)=>{let n=0;for(const k of KIND)for(const q in O.P.R[k]){state[k][q]=O.P.R[k][q];if(k!=='doors'&&k!=='windows')n++;}xpb(n);};
const queue=O=>{O.q=[];for(const k of['walls','floors','items'])for(const q in O.P.R[k])O.q.push([k,q]);O.q.sort((a,b)=>(O.P.inn.has(a[1])?1:0)-(O.P.inn.has(b[1])?1:0));O.ph='load';O.X&&O.X.removeFromParent();O.X=null;};
const drop=(id,O)=>{let n=0;for(const k of KIND)for(const q in O.P.R[k]){if(state===O.st&&state[k]&&state[k][q]===O.P.R[k][q]){delete state[k][q];if(k!=='doors'&&k!=='windows'){n++;removeObj(k,q);}}else if(O.st&&O.st[k]&&O.st[k][q]===O.P.R[k][q])delete O.st[k][q];}
 if(state===O.st)xpb(-n);if(O.X){O.X.removeFromParent();O.X.traverse(m=>{if(m.isMesh)m.geometry.dispose();});O.X=null;}NPL.live.delete(id);if(O.mass)O.mass.visible=true;for(const f of NPL.gone)try{f(id,O);}catch(e){console.error(e);}};
NPL.gone=[];NPL.came=[];NPL.on1=id=>{const O=NPL.live.get(id);return!!O&&O.ph==='on';};
NPL.standing=()=>{const o=[];for(const O of NPL.live.values())if(O.ph==='on')o.push(O.lot);return o;};NPL.innOf=lot=>{for(const O of NPL.live.values())if(O.lot===lot)return O.P.inn;return null;};
const start=(p)=>{let P=null;try{P=NPL.plan(p);}catch(e){console.error('player place',p.id,e);NPL.PL[p.id]=null;}if(!P)return null;const O={P,lot:P.lot,st:state,p,q:[],ph:'load'};NPL.live.set(p.id,O);put(p.id,O);return O;};
const _c=new V3(),far=p=>{const l=NPL.lotOf(p.id);if(!l)return 1e9;const L=state.lots[l];return _c.set(...L.c).normalize().multiplyScalar(R).distanceTo(NPL.eye())-Math.hypot(L.w,L.h)*T/2;};
NPL.eye=()=>fp&&!flight?_e.copy(fp.p).multiplyScalar(R+(fp.y||0)+1.6):_e.copy(camera.position);const _e=new V3();
/* the extras: one mesh */
const extras=O=>{if(!O.P.X.length)return;const F=LF.get(O.lot);if(!F)return;const Q=NPL.pen(F,O.P);for(const f of O.P.X)f(Q);O.X=Q.done();O.X.name='npl '+O.p.id;G.add(O.X);gpuAsk(O.X);};
let st0=null,cur=null,wait=0;
const reset=()=>{for(const[id,O]of[...NPL.live])drop(id,O);plans.clear();cur=null;st0=state;for(const m of masses.values()){m.removeFromParent();m.geometry.dispose();}masses.clear();mq=null;};
const here1=()=>storeHere()&&!!state.npl&&!NPL.off;
{const r0=rebuild;rebuild=function(...a){let L=[];if(state&&NPL.live.size&&(!here1()||[...NPL.live.values()].some(O=>O.st!==state))){if(!here1())reset();else for(const O of NPL.live.values())O.st=state;}
  if(here1()){if(st0!==state&&!NPL.live.size){st0=state;strip(state);hush(state);/* what stands round the landing is built with the rest of the planet */for(const p of NPL.first(state)){const O=start(p);if(O){queue(O);L.push(O);}}}else attach();}
  const r=r0.apply(this,a);return r;};}
{const h0=houseSwap;houseSwap=function(o){if(here1()&&NPL.live.size){for(const O of NPL.live.values())O.st=state;attach();}return h0.apply(this,arguments);};}
{const s0=storeCheck;storeCheck=function(){if(!here1()||!NPL.live.size)return s0();
  if(!storeBypass&&undoStack.length>storeLen&&hurt()){let prev;try{prev=JSON.parse(undoStack[undoStack.length-1]);}catch(e){}if(prev){Object.assign(state,prev,{visit:state.visit});undoStack.pop();storeLen=undoStack.length;rebuild();toast('This is another player’s place');return false;}}
  const full={};for(const k of KIND){full[k]=state[k];state[k]=state[k].toJSON?state[k].toJSON():state[k];}let ok=false;const mine=KIND.map(k=>state[k]);try{ok=s0();}finally{KIND.forEach((k,i)=>{if(state[k]===mine[i])state[k]=full[k];});}return ok;};}
/* ================= a little a frame ================= */
NPL.ticks=[];NPL.tickAll=dt=>{NPL.tick(dt);if(here1())for(const f of NPL.ticks)try{f(dt);}catch(e){if(!f.bad){f.bad=1;console.error('players',e);}}};
NPL.tick=dt=>{if(G.parent!==scene)scene.add(G);if(!here1()){if(NPL.live.size||masses.size)reset();G.visible=false;return;}G.visible=true;
 if(st0!==state&&!NPL.live.size){st0=state;strip(state);hush(state);}for(const k of KIND)if(!Object.prototype.hasOwnProperty.call(state[k],'toJSON')){for(const O of NPL.live.values())O.st=state;attach();break;}
 massTick();if(LND.on||LND.q.length||flight)return;
 if((wait-=dt)<0){wait=.3;let best=null,bd=IN;for(const p of NPL.L){const O=NPL.live.get(p.id),d=far(p);if(O){O.d=d;if(d>OUT){drop(p.id,O);if(cur===O)cur=null;}}else if(d<bd&&NPL.PL[p.id]){bd=d;best=p;}}
  if(!cur){for(const O of NPL.live.values())if(O.ph==='load'){cur=O;if(!O.q.length)queue(O);break;}if(!cur&&best){if(!NPL.soon(best))wait=0;else{cur=start(best);if(cur)queue(cur);}}}}
 if(cur){const t=performance.now(),ms=cur.d<25?MS*2:MS;let skip=0;while(performance.now()-t<ms){const e=cur.q.shift();if(!e){/* its roofs are cut first (13zx-roofs3): the light on them (13cp1f) takes their shape */if(roofBusy(cur.lot))break;/* the signs one frame, the light the next */if(!cur.ex){cur.ex=1;try{extras(cur);}catch(x){console.error('player place',cur.p.id,x);}break;}cur.ex=0;cur.ph='on';const m=masses.get(cur.p.id);if(m)m.visible=false;cur.mass=m;for(const f of NPL.came)try{f(cur.p.id,cur);}catch(x){console.error(x);}cur=null;break;}
   const[k,q]=e,r=cur.P.R[k][q];if(objs[k].has(q)||state[k][q]!==r)continue;if(k==='items'&&!styReady(r,1)&&skip<4){cur.q.push(e);skip++;styWork(2);continue;}
   try{addObj(k,q,r);}catch(x){console.warn('player place',cur.p.id,q,x);}const o=objs[k].get(q);if(o)gpuAsk(o,true);}}};
/* ================= from the air: one coloured block a place ================= */
const masses=new Map();let mq=null;const MM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0});
const massOf=p=>{const P=NPL.plan(p);if(!P)return null;const F=LF.get(P.lot);if(!F)return null;const pos=[],nor=[],col=[],C=new THREE.Color(),a=new V3(),b=new V3(),c=new V3(),n=new V3(),tri=(x,y,z,k)=>{lp(F,...x,a);lp(F,...y,b);lp(F,...z,c);n.subVectors(b,a).cross(new V3().subVectors(c,a));if(n.lengthSq()<1e-9)return;n.normalize();for(const v of[a,b,c]){pos.push(v.x,v.y,v.z);nor.push(n.x,n.y,n.z);col.push(k.r,k.g,k.b);}},quad=(x,y,z,w,k)=>{tri(x,y,z,k);tri(x,z,w,k);tri(x,z,y,k);tri(x,w,z,k);};
 const H=l=>LY(F,l)-.05;for(const k in P.R.walls){const r=P.R.walls[k];if(isFence(r)||r.d>1&&r.d!==2&&r.d!==3)continue;const D=WALL_DIR[r.d],x=[r.i,r.j],y=[r.i+D[0],r.j+D[1]],hue=NPL.hue(r.style);C.set(hue);const l=r.l||0;quad([...x,H(l)],[...y,H(l)],[...y,H(l+1)],[...x,H(l+1)],C);}
 for(const k in P.R.items){const r=P.R.items[k];if(r.type!=='roof')continue;const u=roofDims(r),y=H(r.l),t=y+u.ht,hw=r.rw/2,hd=r.rd/2,s=r.rot%2,w=(a,b,h)=>s?[r.gx+b,r.gy+a,h]:[r.gx+a,r.gy+b,h];C.set(r.color||(ROOF_MATS.find(m=>m.id===r.mat)||{}).c||0x6a5a50);const ring=u.s.ring||u.s.flat?1:0;if(ring){const z=u.s.flat?1:.12;for(const[a,b]of[[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]])quad(w(a[0]*hw,a[1]*hd,y),w(b[0]*hw,b[1]*hd,y),w(b[0]*hw*z,b[1]*hd*z,t),w(a[0]*hw*z,a[1]*hd*z,t),C);if(u.s.flat)quad(w(-hw,-hd,t),w(hw,-hd,t),w(hw,hd,t),w(-hw,hd,t),C);}
  else{quad(w(-hw,-hd,y),w(-hw,hd,y),w(0,hd,t),w(0,-hd,t),C);quad(w(hw,-hd,y),w(hw,hd,y),w(0,hd,t),w(0,-hd,t),C);C.set(NPL.hue(null));tri(w(-hw,hd,y),w(hw,hd,y),w(0,hd,t),C);tri(w(-hw,-hd,y),w(hw,-hd,y),w(0,-hd,t),C);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeBoundingSphere();const m=new THREE.Mesh(g,MM);m.matrixAutoUpdate=false;m.receiveShadow=true;return m;};
/* about what colour a wall is from afar */
const HUE={};for(const[c,L]of[[0xb0563e,'wbrik nbrick'],[0xe8e4da,'wbrkw wlabo wgapp nplaster wclou wship wmarb wterz'],[0x6b7680,'wrivt wslat wstat chrome wcurt wtile'],[0x8a8478,'stone wfield wcast wconc wmaze wrune'],[0xa06a3c,'log plank wplnk wbarn wtimb wrecl wshin wpanl wslts wstab wbamb tudor npanel'],[0xd8a26a,'wadob wspar wpatc'],[0x3a6a78,'wcorr wcont wpipe'],[0x9a5a34,'wcort wgear wmine'],[0x4e8a48,'wmoss wroot wfield2'],[0xf08ab0,'wcand wtoyb magenta'],[0x5a4a8a,'wneon wbook wcrys wstgl wwaxx'],[0xe8b090,'wcora wbolo'],[0xe8c040,'hazard wcomi']])for(const k of L.split(' '))HUE[k]=c;
NPL.hue=s=>s?HUE[s]??0xb8a890:0xcabfae;
const _n=new V3();const massTick=()=>{if(!mq&&masses.size<NPL.L.length)mq=NPL.L.filter(p=>!masses.has(p.id)&&NPL.lotOf(p.id)&&NPL.PL[p.id]);/* on foot nothing under the horizon is made or drawn: all of it only when you're up high */
 const E=NPL.eye(),h=Math.max(0,E.length()-R),see=Math.sqrt(2*R*h+h*h)+Math.sqrt(2*R*11);if(mq&&mq.length&&(h>5||mq.t>3))if(NPL.soon(mq[0])){const p=mq.shift();let m=null;try{m=massOf(p);}catch(e){console.warn('player mass',p.id,e);}if(m){masses.set(p.id,m);G.add(m);const O=NPL.live.get(p.id);if(O){O.mass=m;}}}
 for(const[id,m]of masses){const O=NPL.live.get(id);m.visible=(!O||O.ph!=='on')&&m.geometry.boundingSphere.center.distanceTo(E)<see+10;}};
}
